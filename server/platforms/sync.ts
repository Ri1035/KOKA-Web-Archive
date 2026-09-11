// 电商库存同步引擎 — v4.0 / v4.2 改造
// 双向同步：手动拉取对账（fetch→diff→apply）+ 系统库存变更事件推送（pushStock）
// v4.2：推送改为【按 SKU 聚合】后推送（同 SKU 多套求和，修互相覆盖缺陷），失败入重试队列
import { eq } from 'drizzle-orm'
import * as schema from '../db/schema'
import { logOp, now, genId, type Db } from '../db/log'
import { getAdapter, listAdapters } from './index'
import { parsePlatformCode, buildPlatformCode, effectivePlatformCode } from './code'
import type { PlatformConfig, PlatformId, SyncDiffItem } from './types'

// 兼容旧引用：编码工具已迁至 ./code
export { parsePlatformCode, buildPlatformCode }

// 默认平台配置（三个平台初始均为关闭）
export function defaultConfigs(): PlatformConfig[] {
  return (['taobao', 'pdd', 'douyin'] as PlatformId[]).map(p => ({
    platform: p, enabled: false, name: p === 'taobao' ? '淘宝' : p === 'pdd' ? '拼多多' : '抖音',
    appKey: '', appSecret: '', lastSyncAt: null,
  }))
}

// 读取平台配置（settings 表 key=platform_configs）
export async function loadPlatformConfigs(db: Db): Promise<PlatformConfig[]> {
  const s = await db.select().from(schema.settings).where(eq(schema.settings.key, 'platform_configs')).get()
  if (!s || !s.value) return defaultConfigs()
  try {
    const arr = JSON.parse(s.value)
    // 与默认配置合并，保证三平台都存在
    const defaults = defaultConfigs()
    for (const d of defaults) {
      const found = arr.find((x: PlatformConfig) => x.platform === d.platform)
      if (found) d.enabled = !!found.enabled
      if (found?.appKey) d.appKey = found.appKey
      if (found?.appSecret) d.appSecret = found.appSecret
      if (found?.name) d.name = found.name
      if (found?.lastSyncAt != null) d.lastSyncAt = found.lastSyncAt
    }
    return defaults
  } catch { return defaultConfigs() }
}

// 保存平台配置
export async function savePlatformConfigs(db: Db, configs: PlatformConfig[]) {
  await db.insert(schema.settings).values({ key: 'platform_configs', value: JSON.stringify(configs), updatedAt: now() })
    .onConflictDoUpdate({ target: schema.settings.key, set: { value: JSON.stringify(configs), updatedAt: now() } })
}

// ============ 拉取 → 匹配 → 差异 ============
// tags: 系统吊牌快照（含 code/platformCode/stock）
export async function fetchDiff(
  db: Db, platform: string, cfg: PlatformConfig,
  tags: { id: string; code: string; name: string; platformCode: string | null; stock: number }[],
): Promise<SyncDiffItem[]> {
  const adapter = getAdapter(platform)
  if (!adapter) throw new Error(`未知平台：${platform}`)
  // 拉取平台库存
  const items = await adapter.fetchInventory(cfg, {
    tags: tags.map(t => ({ code: t.code, platformCode: t.platformCode, stock: t.stock })),
  })
  // 建立平台编码 → 平台条目 映射
  const byCode = new Map<string, { qty: number; status: string }>()
  for (const it of items) byCode.set(it.platformCode, { qty: it.qty, status: it.status })

  const diffs: SyncDiffItem[] = []
  for (const t of tags) {
    // 1) 优先 platformCode 映射精确匹配
    const mapped = parsePlatformCode(t.platformCode, platform)
    let matched: { qty: number; status: string } | undefined = mapped ? byCode.get(mapped) : undefined
    let matchType: SyncDiffItem['matchType'] = 'unmatched'
    let usedCode = mapped || ''
    if (matched) {
      matchType = 'platformCode'
    } else {
      // 2) 回退按吊牌 code（平台商家编码）匹配
      const byCodeHit = byCode.get(t.code)
      if (byCodeHit) { matched = byCodeHit; matchType = 'code'; usedCode = t.code }
    }
    const platformQty = matched ? matched.qty : 0
    diffs.push({
      tagId: t.id,
      code: t.code,
      name: t.name,
      platformCode: usedCode,
      platformQty,
      platformStatus: matched ? matched.status : 'unknown',
      localStock: t.stock,
      diff: matched ? platformQty - t.stock : 0,
      matchType,
    })
  }
  return diffs
}

// ============ 确认覆盖（apply） ============
export async function applyDiff(
  db: Db, platform: string, user: { id: string; username: string },
  items: { tagId: string; qty: number; status?: string }[],
): Promise<number> {
  const ts = now()
  let applied = 0
  for (const it of items) {
    const old = await db.select().from(schema.tagSeries).where(eq(schema.tagSeries.id, it.tagId)).get()
    if (!old) continue
    const qty = Math.max(0, Number(it.qty) || 0)
    await db.update(schema.tagSeries).set({
      stock: qty,
      stockQty: qty,
      stockStatus: it.status || (qty > 0 ? 'in_stock' : 'out_of_stock'),
      syncStatus: 'synced',
      lastSyncAt: ts,
      updatedAt: ts,
    }).where(eq(schema.tagSeries.id, it.tagId))
    // 日志：同步覆盖（变更前后）
    await logOp(db, {
      userId: user.id, username: user.username, action: 'sync', targetType: 'tag_series',
      targetId: old.id, targetCode: old.code,
      detail: JSON.stringify({ platform, before: { stock: old.stock }, after: { stock: qty } }), createdAt: ts,
    })
    // 台账：库存调整
    await db.insert(schema.stockMovements).values({
      id: genId(), type: 'adjust', tagSeriesId: old.id, code: old.code, quantity: qty - old.stock,
      toLocation: JSON.stringify({ rackId: old.rackId, level: old.level, slot: old.slot }),
      operator: user.username, operatorId: user.id,
      remark: `平台库存同步覆盖（${platform}）`, createdAt: ts,
    })
    // v4.2：同步更新分平台库存记录（平台侧值 = 本次覆盖值）
    const { upsertPlatformStock } = await import('./stock')
    await upsertPlatformStock(db, {
      tagId: old.id, platform,
      platformCode: effectivePlatformCode(old.platformCode, old.code, platform),
      qty, syncStatus: 'synced',
    })
    applied++
  }
  // v4.2：记录同步批次（供对账与历史页）
  const { recordBatch } = await import('./stock')
  await recordBatch(db, {
    platform, action: 'apply', total: items.length, success: applied, failed: items.length - applied,
    detail: { applied }, operator: user.username, operatorId: user.id,
  })
  return applied
}

// ============ 手动推送全部已映射吊牌（v4.2：按 SKU 聚合推送） ============
export async function pushAllMapped(
  db: Db, platform: string, cfg: PlatformConfig, user: { id: string; username: string },
): Promise<{ pushed: number; failed: number }> {
  const { syncPlatformStock } = await import('./stock')
  const r = await syncPlatformStock(db, platform, cfg, user)
  return { pushed: r.success, failed: r.failed }
}

// ============ 事件推送（系统库存变更后自动推送平台） ============
// 由 app.ts 以 waitUntil 调用（fire-and-forget，异常不阻断主请求）
// v4.2：改为按 SKU 聚合推送（同 SKU 多套求和），失败自动进入重试队列
export async function pushStock(db: Db, tag: { id: string; code: string; platformCode: string | null; stock: number }) {
  const configs = await loadPlatformConfigs(db)
  const ts = now()
  for (const cfg of configs) {
    if (!cfg.enabled) continue
    const adapter = getAdapter(cfg.platform)
    if (!adapter) continue
    const sku = effectivePlatformCode(tag.platformCode, tag.code, cfg.platform)
    try {
      // fromJob=true：由本函数统一处理失败入队，避免 stock.ts 内部重复入队
      const { syncPlatformStock } = await import('./stock')
      const r = await syncPlatformStock(db, cfg.platform, cfg, null, {
        onlySkus: [sku], fromJob: true, recordBatch: false,
      })
      if (r.failed > 0) throw new Error(`推送失败：${r.failedSkus.join(',') || 'unknown'}`)
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e)
      await db.update(schema.tagSeries).set({ syncStatus: 'failed', lastSyncAt: ts, updatedAt: ts })
        .where(eq(schema.tagSeries.id, tag.id))
      // 入重试队列（指数退避自动重试）
      const { enqueueJob } = await import('./queue')
      await enqueueJob(db, {
        platform: cfg.platform, jobType: 'push_stock', tagId: tag.id, platformCode: sku,
        payload: { sku, code: tag.code, reason: msg },
      })
      await logOp(db, {
        username: 'system', action: 'sync_push', targetType: 'platform',
        targetCode: cfg.platform, detail: JSON.stringify({ tagCode: tag.code, event: 'auto_push_failed', error: msg, queued: true }),
        createdAt: ts,
      })
    }
  }
}

// 平台列表辅助：mappedCount（已配置映射或商家编码可匹配的吊牌数）
export function countMapped(tags: { platformCode: string | null; code: string }[], platform: string): number {
  return tags.filter(t => parsePlatformCode(t.platformCode, platform) || t.code).length
}

// 平台名称辅助
export function platformName(p: string): string {
  return listAdapters().find(a => a.platform === p)?.name || p
}
