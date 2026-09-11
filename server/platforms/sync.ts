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

// 读取平台配置
// v4.4：**凭据以 platform_auth 表为唯一来源**（settings 只存启用状态与显示名），
//       并兼容旧数据：settings 里残留的 appKey/appSecret 首次读取时自动回填到 platform_auth
export async function loadPlatformConfigs(db: Db): Promise<PlatformConfig[]> {
  const s = await db.select().from(schema.settings).where(eq(schema.settings.key, 'platform_configs')).get()
  let arr: PlatformConfig[] = []
  if (s?.value) { try { arr = JSON.parse(s.value) as PlatformConfig[] } catch { arr = [] } }
  const auths = await db.select().from(schema.platformAuth).all()
  const defaults = defaultConfigs()
  const ts = now()
  for (const d of defaults) {
    const found = arr.find(x => x.platform === d.platform)
    if (found) {
      d.enabled = !!found.enabled
      if (found.name) d.name = found.name
      if (found.lastSyncAt != null) d.lastSyncAt = found.lastSyncAt
    }
    const a = auths.find(x => x.platform === d.platform)
    const legacyKey = found?.appKey || ''
    const legacySecret = found?.appSecret || ''
    if ((!a?.appKey && !a?.appSecret) && (legacyKey || legacySecret)) {
      // 兼容迁移：旧版本密钥存在 settings JSON 中 → 回填到 platform_auth（单次生效）
      await db.insert(schema.platformAuth).values({
        id: genId(), platform: d.platform, shopId: '', shopName: found?.name || d.name,
        appKey: legacyKey, appSecret: legacySecret, status: 'unauthorized', createdAt: ts, updatedAt: ts,
      }).onConflictDoNothing()
      d.appKey = legacyKey
      d.appSecret = legacySecret
    } else {
      if (a?.appKey) d.appKey = a.appKey
      if (a?.appSecret) d.appSecret = a.appSecret
    }
  }
  return defaults
}

// 保存平台配置：**只持久化非敏感字段**（密钥唯一存放于 platform_auth 表，避免双写冲突）
export async function savePlatformConfigs(db: Db, configs: PlatformConfig[]) {
  const safe = configs.map(c => ({
    platform: c.platform, enabled: !!c.enabled, name: c.name,
    appKey: '', appSecret: '', lastSyncAt: c.lastSyncAt ?? null,
  }))
  const value = JSON.stringify(safe)
  await db.insert(schema.settings).values({ key: 'platform_configs', value, updatedAt: now() })
    .onConflictDoUpdate({ target: schema.settings.key, set: { value, updatedAt: now() } })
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
