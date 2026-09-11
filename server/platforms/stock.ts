// 平台库存聚合与推送 — v4.2（迭代 A）
// 规则（用户已确认）：
//   1) 实物库存 tag_series.stock 为唯一权威；平台库存分平台各自记录
//   2) 一套吊牌套 ↔ 一个 SKU；同 SKU 多套时聚合求和后推送（修 v4.0 互相覆盖缺陷）
//   3) 推送值 = max(0, 实物合计 - 该 SKU 缓冲值)
import { eq, and, inArray } from 'drizzle-orm'
import * as schema from '../db/schema'
import { genId, logOp, now, type Db } from '../db/log'
import { getAdapter } from './index'
import { effectivePlatformCode } from './code'
import type { PlatformConfig } from './types'

// 平台库存行统一使用空字符串代替 NULL 的 shopId：
// SQLite 唯一索引对 NULL 视为互不相等，会重复插入，故统一 ''
const DEFAULT_SHOP = ''

export interface SkuGroup {
  sku: string                       // 平台侧 SKU / 商家编码
  total: number                     // 实物库存合计
  buffer: number                    // 缓冲值（同 SKU 多套取最大值）
  pushQty: number                   // 实际推送值 = max(0, total - buffer)
  tags: { id: string; code: string; stock: number }[]
}

// 按 SKU 聚合：同 SKU 多套 → 求和
export function groupBySku(
  tags: { id: string; code: string; stock: number; platformCode: string | null }[],
  platform: string,
  buffers: Map<string, number>,
): SkuGroup[] {
  const map = new Map<string, SkuGroup>()
  for (const t of tags) {
    const sku = effectivePlatformCode(t.platformCode, t.code, platform)
    if (!sku) continue
    let g = map.get(sku)
    if (!g) {
      g = { sku, total: 0, buffer: 0, pushQty: 0, tags: [] }
      map.set(sku, g)
    }
    g.total += Number(t.stock) || 0
    // 同 SKU 多套的缓冲取最大值（任一成员不超卖即整体不超卖）
    g.buffer = Math.max(g.buffer, buffers.get(t.id) || 0)
    g.tags.push({ id: t.id, code: t.code, stock: Number(t.stock) || 0 })
  }
  for (const g of map.values()) g.pushQty = Math.max(0, g.total - g.buffer)
  return [...map.values()]
}

// 读取某平台下各吊牌套的缓冲值（tagId → buffer）
async function loadBuffers(db: Db, platform: string): Promise<Map<string, number>> {
  const rows = await db.select().from(schema.tagPlatformStock)
    .where(eq(schema.tagPlatformStock.platform, platform)).all()
  const m = new Map<string, number>()
  for (const r of rows) m.set(r.tagId, Math.max(m.get(r.tagId) || 0, r.buffer || 0))
  return m
}

// 写入/更新某吊牌套在某平台的库存记录
// qty 传 null 表示「保留原值」（用于推送失败时只更新状态与错误，不覆盖平台当前值）
export async function upsertPlatformStock(db: Db, p: {
  tagId: string; platform: string; platformCode: string; qty: number | null
  syncStatus: string; lastError?: string | null; shopId?: string
}) {
  const ts = now()
  const shop = p.shopId ?? DEFAULT_SHOP
  const existing = await db.select().from(schema.tagPlatformStock)
    .where(and(
      eq(schema.tagPlatformStock.tagId, p.tagId),
      eq(schema.tagPlatformStock.platform, p.platform),
      eq(schema.tagPlatformStock.shopId, shop),
    )).get()
  if (existing) {
    await db.update(schema.tagPlatformStock).set({
      platformCode: p.platformCode,
      ...(p.qty != null ? { qty: p.qty } : {}),   // 保留原 qty，避免失败时把平台库存写成 0 误导对账
      syncStatus: p.syncStatus,
      lastError: p.lastError ?? null, lastSyncedAt: ts, updatedAt: ts,
    }).where(eq(schema.tagPlatformStock.id, existing.id))
  } else {
    await db.insert(schema.tagPlatformStock).values({
      id: genId(), tagId: p.tagId, platform: p.platform, shopId: shop,
      platformCode: p.platformCode, qty: p.qty ?? 0, buffer: 0, syncStatus: p.syncStatus,
      lastError: p.lastError ?? null, lastSyncedAt: ts, createdAt: ts, updatedAt: ts,
    })
  }
}

// 记录同步批次（供对账与历史页）
export async function recordBatch(db: Db, b: {
  platform: string; action: string; total: number; success: number; failed: number
  detail?: unknown; operator?: string; operatorId?: string
}) {
  await db.insert(schema.syncBatches).values({
    id: genId(), platform: b.platform, action: b.action,
    totalCount: b.total, successCount: b.success, failedCount: b.failed,
    detail: b.detail ? JSON.stringify(b.detail) : null,
    operator: b.operator || 'system', operatorId: b.operatorId || null, createdAt: now(),
  })
}

// 全平台库存同步（按 SKU 聚合推送）
// opts.onlySkus：仅推送指定 SKU（供重试任务复用）
export async function syncPlatformStock(
  db: Db, platform: string, cfg: PlatformConfig,
  user: { id: string; username: string } | null,
  opts?: { onlySkus?: string[]; fromJob?: boolean; recordBatch?: boolean },
): Promise<{ total: number; success: number; failed: number; failedSkus: string[] }> {
  const adapter = getAdapter(platform)
  if (!adapter) throw new Error(`未知平台：${platform}`)
  const tags = await db.select().from(schema.tagSeries).all()
  const buffers = await loadBuffers(db, platform)
  let groups = groupBySku(tags, platform, buffers)
  if (opts?.onlySkus?.length) groups = groups.filter(g => opts.onlySkus!.includes(g.sku))

  const ts = now()
  let success = 0
  let failed = 0
  const failedSkus: string[] = []

  for (const g of groups) {
    try {
      await adapter.pushInventory(cfg, g.sku, g.pushQty)
      // 该 SKU 下所有套统一标记已同步
      await db.update(schema.tagSeries)
        .set({ syncStatus: 'synced', stockQty: g.pushQty, lastSyncAt: ts, updatedAt: ts })
        .where(inArray(schema.tagSeries.id, g.tags.map(t => t.id)))
      for (const t of g.tags) {
        await upsertPlatformStock(db, {
          tagId: t.id, platform, platformCode: g.sku, qty: g.pushQty, syncStatus: 'synced',
        })
      }
      success++
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e)
      failed++
      failedSkus.push(g.sku)
      await db.update(schema.tagSeries)
        .set({ syncStatus: 'failed', lastSyncAt: ts, updatedAt: ts })
        .where(inArray(schema.tagSeries.id, g.tags.map(t => t.id)))
      for (const t of g.tags) {
        // 失败仅更新状态与错误，保留上次成功推送的平台库存值（不写 0）
        await upsertPlatformStock(db, {
          tagId: t.id, platform, platformCode: g.sku, qty: null, syncStatus: 'failed', lastError: msg,
        })
      }
      // 失败入重试队列（由 job 触发的重试不再二次入队，避免循环）
      if (!opts?.fromJob) {
        const { enqueueJob } = await import('./queue')
        await enqueueJob(db, {
          platform, jobType: 'push_stock', platformCode: g.sku,
          payload: { sku: g.sku, reason: msg },
        })
      }
    }
  }

  const detail = { skus: groups.length, failedSkus: failedSkus.slice(0, 20) }
  // 事件推送等高频场景可关闭批次记录，避免噪音
  if (opts?.recordBatch !== false) {
    await recordBatch(db, {
      platform, action: 'push', total: groups.length, success, failed, detail,
      operator: user?.username, operatorId: user?.id,
    })
  }
  if (user) {
    await logOp(db, {
      userId: user.id, username: user.username, action: 'sync_push', targetType: 'platform',
      targetCode: platform, detail: JSON.stringify(detail), createdAt: ts,
    })
  }
  return { total: groups.length, success, failed, failedSkus }
}

// 分平台库存对照视图：实物库存 vs 各平台记录
export async function getPlatformStockView(db: Db, platform: string) {
  const tags = await db.select().from(schema.tagSeries).all()
  const rows = await db.select().from(schema.tagPlatformStock)
    .where(eq(schema.tagPlatformStock.platform, platform)).all()
  const byTag = new Map(rows.map(r => [r.tagId, r]))
  const buffers = new Map(rows.map(r => [r.tagId, r.buffer || 0]))
  const groups = groupBySku(tags, platform, buffers)
  const groupBySkuMap = new Map(groups.map(g => [g.sku, g]))
  return tags.map(t => {
    const sku = effectivePlatformCode(t.platformCode, t.code, platform)
    const g = groupBySkuMap.get(sku)
    const r = byTag.get(t.id)
    return {
      tagId: t.id,
      code: t.code,
      name: t.name,
      rackName: null as string | null,
      localStock: Number(t.stock) || 0,
      sku,
      skuTotal: g ? g.total : Number(t.stock) || 0,   // 同 SKU 合计
      buffer: r?.buffer ?? 0,
      platformQty: r?.qty ?? null,                    // 最近一次推送到平台的值
      syncStatus: r?.syncStatus || t.syncStatus || '',
      lastSyncedAt: r?.lastSyncedAt ?? t.lastSyncAt ?? null,
      lastError: r?.lastError ?? null,
    }
  })
}

// 设置某吊牌套在某平台的缓冲值（0 = 全量反映实物）
export async function setBuffer(db: Db, tagId: string, platform: string, buffer: number) {
  const b = Math.max(0, Math.floor(Number(buffer) || 0))
  const ts = now()
  const existing = await db.select().from(schema.tagPlatformStock)
    .where(and(
      eq(schema.tagPlatformStock.tagId, tagId),
      eq(schema.tagPlatformStock.platform, platform),
      eq(schema.tagPlatformStock.shopId, DEFAULT_SHOP),
    )).get()
  if (existing) {
    await db.update(schema.tagPlatformStock).set({ buffer: b, updatedAt: ts })
      .where(eq(schema.tagPlatformStock.id, existing.id))
    return { created: false, buffer: b }
  }
  const tag = await db.select().from(schema.tagSeries).where(eq(schema.tagSeries.id, tagId)).get()
  if (!tag) throw new Error('吊牌套不存在')
  await db.insert(schema.tagPlatformStock).values({
    id: genId(), tagId, platform, shopId: DEFAULT_SHOP,
    platformCode: effectivePlatformCode(tag.platformCode, tag.code, platform),
    qty: 0, buffer: b, syncStatus: 'pending', createdAt: ts, updatedAt: ts,
  })
  return { created: true, buffer: b }
}
