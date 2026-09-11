// 同步任务队列与失败重试 — v4.2（迭代 A）
// 解决 v4.0「fire-and-forget 推送失败即永久丢失」的问题：
//   失败任务进入 sync_jobs，按指数退避自动重试，也可在同步页手动重推。
import { and, eq, lte, isNull, or, desc } from 'drizzle-orm'
import * as schema from '../db/schema'
import { genId, logOp, now, type Db } from '../db/log'
import { loadPlatformConfigs } from './sync'
import { getAdapter } from './index'

export type JobType = 'push_stock' | 'fetch_inventory' | 'fetch_orders'

// 指数退避：1m → 5m → 15m → 1h → 6h
const BACKOFF_MS = [60_000, 300_000, 900_000, 3_600_000, 21_600_000]
export function backoffMs(attempts: number) {
  return BACKOFF_MS[Math.min(Math.max(attempts - 1, 0), BACKOFF_MS.length - 1)]
}

// 入队（同平台 + 同类型 + 同 SKU 的待处理任务自动去重，避免堆积）
export async function enqueueJob(db: Db, j: {
  platform: string; jobType: JobType; tagId?: string | null; platformCode?: string | null
  payload?: unknown; maxAttempts?: number
}): Promise<{ id: string; duplicated: boolean }> {
  if (j.platformCode) {
    const dup = await db.select().from(schema.syncJobs)
      .where(and(
        eq(schema.syncJobs.platform, j.platform),
        eq(schema.syncJobs.jobType, j.jobType),
        eq(schema.syncJobs.platformCode, j.platformCode),
        eq(schema.syncJobs.status, 'pending'),
      )).get()
    if (dup) return { id: dup.id, duplicated: true }
  }
  const id = genId()
  const ts = now()
  await db.insert(schema.syncJobs).values({
    id, platform: j.platform, jobType: j.jobType,
    tagId: j.tagId || null, platformCode: j.platformCode || null,
    payload: j.payload ? JSON.stringify(j.payload) : null,
    status: 'pending', attempts: 0, maxAttempts: j.maxAttempts ?? 5,
    nextRetryAt: ts, createdAt: ts, updatedAt: ts,
  })
  return { id, duplicated: false }
}

// 执行到期的待处理任务（手动触发或由定时任务调用）
export async function processPendingJobs(db: Db, limit = 20) {
  const ts = now()
  const jobs = await db.select().from(schema.syncJobs)
    .where(and(
      eq(schema.syncJobs.status, 'pending'),
      or(isNull(schema.syncJobs.nextRetryAt), lte(schema.syncJobs.nextRetryAt, ts)),
    ))
    .orderBy(schema.syncJobs.nextRetryAt)
    .limit(limit).all()

  const configs = await loadPlatformConfigs(db)
  let success = 0
  let failed = 0
  let skipped = 0

  for (const job of jobs) {
    const cfg = configs.find(c => c.platform === job.platform)
    const adapter = getAdapter(job.platform)
    if (!cfg || !adapter) {
      skipped++
      await db.update(schema.syncJobs)
        .set({ status: 'failed', lastError: '平台未配置或适配器缺失', updatedAt: ts })
        .where(eq(schema.syncJobs.id, job.id))
      continue
    }
    try {
      if (job.jobType === 'push_stock') {
        // 按 SKU 聚合重推（复用 v4.2 聚合逻辑，fromJob=true 防止二次入队）
        const { syncPlatformStock } = await import('./stock')
        const sku = job.platformCode || (job.payload ? JSON.parse(job.payload).sku : null)
        const r = await syncPlatformStock(db, job.platform, cfg, null, {
          onlySkus: sku ? [sku] : undefined, fromJob: true,
        })
        if (r.failed > 0) throw new Error(`重推失败：${r.failedSkus.join(',') || 'unknown'}`)
      } else {
        // 订单拉取等留待迭代 B：标记为不支持（不消耗重试次数）
        skipped++
        await db.update(schema.syncJobs)
          .set({ status: 'failed', lastError: `任务类型 ${job.jobType} 待迭代 B 实现`, updatedAt: ts })
          .where(eq(schema.syncJobs.id, job.id))
        continue
      }
      success++
      await db.update(schema.syncJobs)
        .set({ status: 'success', attempts: job.attempts + 1, lastError: null, updatedAt: ts })
        .where(eq(schema.syncJobs.id, job.id))
    } catch (e) {
      failed++
      const msg = e instanceof Error ? e.message : String(e)
      const attempts = job.attempts + 1
      const exhausted = attempts >= job.maxAttempts
      await db.update(schema.syncJobs).set({
        status: exhausted ? 'failed' : 'pending',
        attempts,
        lastError: msg,
        nextRetryAt: exhausted ? null : ts + backoffMs(attempts),
        updatedAt: ts,
      }).where(eq(schema.syncJobs.id, job.id))
    }
  }

  if (jobs.length > 0) {
    await logOp(db, {
      username: 'system', action: 'sync_retry', targetType: 'platform',
      targetCode: 'jobs', detail: JSON.stringify({ picked: jobs.length, success, failed, skipped }), createdAt: ts,
    })
  }
  return { picked: jobs.length, success, failed, skipped }
}

// 任务列表（可按状态过滤）
export async function listJobs(db: Db, status?: string, limit = 100) {
  const q = db.select().from(schema.syncJobs)
  const rows = status
    ? await q.where(eq(schema.syncJobs.status, status)).orderBy(desc(schema.syncJobs.createdAt)).limit(limit).all()
    : await q.orderBy(desc(schema.syncJobs.createdAt)).limit(limit).all()
  return rows.map(r => ({
    id: r.id, platform: r.platform, jobType: r.jobType,
    platformCode: r.platformCode, tagId: r.tagId,
    status: r.status, attempts: r.attempts, maxAttempts: r.maxAttempts,
    lastError: r.lastError, nextRetryAt: r.nextRetryAt,
    createdAt: r.createdAt, updatedAt: r.updatedAt,
  }))
}

// 任务统计（同步页角标用）
export async function jobStats(db: Db) {
  const rows = await db.select().from(schema.syncJobs).all()
  return {
    pending: rows.filter(r => r.status === 'pending').length,
    failed: rows.filter(r => r.status === 'failed').length,
    success: rows.filter(r => r.status === 'success').length,
  }
}

// 手动重推单个任务
export async function retryJob(db: Db, id: string, user: { id: string; username: string }) {
  const job = await db.select().from(schema.syncJobs).where(eq(schema.syncJobs.id, id)).get()
  if (!job) throw new Error('任务不存在')
  const ts = now()
  await db.update(schema.syncJobs).set({
    status: 'pending', nextRetryAt: ts, attempts: 0, lastError: null, updatedAt: ts,
  }).where(eq(schema.syncJobs.id, id))
  await logOp(db, {
    userId: user.id, username: user.username, action: 'sync_retry', targetType: 'platform',
    targetId: id, targetCode: job.platformCode || job.platform,
    detail: JSON.stringify({ manual: true, jobType: job.jobType }), createdAt: ts,
  })
  return { id, status: 'pending' }
}
