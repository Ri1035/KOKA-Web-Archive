// 电商订单接收与 FIFO 分配引擎 — v4.3（迭代 B）
// 规则（用户已确认）：
//   1) 一套吊牌套 ↔ 一个 SKU（用 platformCode 匹配，回退吊牌 code = 平台商家编码）
//   2) 系统实物库存为唯一权威；分配即扣减系统库存，随后推送平台同步
//   3) 出库/分配按【入库时间 FIFO】：先扣最早入库的那一套，扣完顺延
//   4) 支持部分分配：库存不足时能扣多少扣多少，并标记 shortage 供人工处理
import { and, eq, inArray, desc, gte } from 'drizzle-orm'
import * as schema from '../db/schema'
import { genId, logOp, now, type Db } from '../db/log'
import { effectivePlatformCode } from './code'
import { pushStock } from './sync'

export interface IncomingOrderItem {
  sku: string
  title?: string
  qty: number
}

export interface IncomingOrder {
  platformOrderNo: string
  shopId?: string
  buyerNick?: string
  buyerRemark?: string
  payAmount?: number
  paidAt?: number
  items: IncomingOrderItem[]
  raw?: unknown
}

export interface AllocPiece {
  tagId: string
  code: string
  name: string
  rackName: string | null
  level: number
  slot: number
  qty: number
  inboundAt: number
}

// 入库时间（FIFO 排序依据）：优先该吊牌最早的 inbound 台账时间，回退创建时间
export async function inboundTimes(db: Db, tagIds: string[]): Promise<Map<string, number>> {
  const m = new Map<string, number>()
  if (tagIds.length === 0) return m
  const rows = await db.select().from(schema.stockMovements)
    .where(and(
      eq(schema.stockMovements.type, 'inbound'),
      inArray(schema.stockMovements.tagSeriesId, tagIds),
    )).all()
  for (const r of rows) {
    const prev = m.get(r.tagSeriesId)
    if (prev == null || r.createdAt < prev) m.set(r.tagSeriesId, r.createdAt)
  }
  return m
}

// 接收订单（幂等：同平台同订单号已存在则视为重复，直接返回已有订单）
export async function receiveOrder(
  db: Db, platform: string, order: IncomingOrder,
  opts?: { operator?: string; operatorId?: string | null },
): Promise<{ orderId: string; duplicated: boolean; itemCount: number }> {
  const ts = now()
  const platformOrderNo = String(order.platformOrderNo || '').trim()
  if (!platformOrderNo) throw new Error('缺少平台订单号')
  const items = (order.items || []).filter(i => i && i.sku)
  if (items.length === 0) throw new Error('订单无有效明细')

  const existing = await db.select().from(schema.platformOrders)
    .where(and(
      eq(schema.platformOrders.platform, platform),
      eq(schema.platformOrders.platformOrderNo, platformOrderNo),
    )).get()
  if (existing) return { orderId: existing.id, duplicated: true, itemCount: 0 }

  const orderId = genId()
  const totalQty = items.reduce((s, i) => s + Math.max(1, Number(i.qty) || 1), 0)
  await db.insert(schema.platformOrders).values({
    id: orderId, platform, shopId: order.shopId || '', platformOrderNo,
    status: 'pending', buyerNick: order.buyerNick || '', buyerRemark: order.buyerRemark || '',
    totalQty, allocatedQty: 0,
    payAmount: order.payAmount != null ? Number(order.payAmount) : null,
    paidAt: order.paidAt ?? null,
    rawPayload: order.raw ? JSON.stringify(order.raw) : null,
    receivedAt: ts, operator: opts?.operator || 'system',
    createdAt: ts, updatedAt: ts,
  })
  for (const it of items) {
    await db.insert(schema.platformOrderItems).values({
      id: genId(), orderId, sku: String(it.sku).trim(), title: it.title || '',
      qty: Math.max(1, Number(it.qty) || 1), allocQty: 0, allocStatus: 'pending',
      createdAt: ts,
    })
  }
  await logOp(db, {
    userId: opts?.operatorId || null, username: opts?.operator || 'system', action: 'create',
    targetType: 'platform_order', targetId: orderId, targetCode: platformOrderNo,
    detail: JSON.stringify({ platform, totalQty, items: items.length, source: opts?.operatorId ? 'manual' : 'webhook' }),
    createdAt: ts,
  })
  return { orderId, duplicated: false, itemCount: items.length }
}

// FIFO 分配：按入库时间从最早的套开始扣减，写台账 + 扣库存 + 事件推送平台
export async function allocateOrder(
  db: Db, orderId: string, user?: { id: string; username: string } | null,
): Promise<{ orderId: string; allocatedQty: number; totalQty: number; shortage: boolean; items: { sku: string; qty: number; allocQty: number; status: string; pieces: AllocPiece[] }[] }> {
  const order = await db.select().from(schema.platformOrders).where(eq(schema.platformOrders.id, orderId)).get()
  if (!order) throw new Error('订单不存在')
  if (order.status === 'cancelled') throw new Error('订单已取消，无法分配')
  if (order.status === 'picked') throw new Error('订单已配货完成；如需重新分配请先取消订单')
  // 🔒 防重复分配（v4.4）：已扣过库存的订单必须先「取消订单」回滚，否则会二次扣减导致库存永久丢失
  if ((order.status === 'allocated' || order.status === 'shortage') && Number(order.allocatedQty) > 0) {
    throw new Error('该订单已分配过库存，请先「取消订单」回滚库存后再重新分配（防止重复扣减）')
  }
  const items = await db.select().from(schema.platformOrderItems)
    .where(eq(schema.platformOrderItems.orderId, orderId)).all()
  if (items.length === 0) throw new Error('订单无明细')

  const ts = now()
  const platform = order.platform
  const allTags = await db.select().from(schema.tagSeries).all()
  const inStock = allTags.filter(t => (!t.status || t.status === 'in_stock'))
  const reserved = new Set<string>()   // 本单内已被占用的吊牌套，避免超分
  const times = await inboundTimes(db, inStock.map(t => t.id))
  const rackRows = await db.select().from(schema.racks).all()
  const rackName = (id: string | null) => rackRows.find(r => r.id === id)?.name || null

  let allocatedTotal = 0
  let totalQty = 0
  let anyShortage = false
  const resultItems: { sku: string; qty: number; allocQty: number; status: string; pieces: AllocPiece[] }[] = []

  for (const item of items) {
    const need = Math.max(1, Number(item.qty) || 1)
    totalQty += need
    let remaining = need
    const pieces: AllocPiece[] = []

    // 候选：在架 + 有库存 + SKU 匹配（platformCode 优先，回退 code）
    const cands = inStock
      .filter(t => Number(t.stock) > 0 && !reserved.has(t.id)
        && effectivePlatformCode(t.platformCode, t.code, platform) === item.sku)
      .sort((a, b) => (times.get(a.id) ?? a.createdAt) - (times.get(b.id) ?? b.createdAt))

    for (const c of cands) {
      if (remaining <= 0) break
      const stock = Number(c.stock) || 0
      const take = Math.min(stock, remaining)
      if (take <= 0) continue
      const left = stock - take
      // 条件更新（乐观锁）：仅当库存在此刻仍充足时才扣减，防止并发/多平台同时下单导致超卖
      const updated = await db.update(schema.tagSeries)
        .set({ stock: left, updatedAt: ts })
        .where(and(eq(schema.tagSeries.id, c.id), gte(schema.tagSeries.stock, take)))
        .returning({ id: schema.tagSeries.id })
      if (updated.length === 0) continue   // 并发下库存已被其他请求改动，跳过该套改扣下一套
      // 台账：出库（订单分配扣减）
      await db.insert(schema.stockMovements).values({
        id: genId(), type: 'outbound', tagSeriesId: c.id, code: c.code, quantity: take,
        fromLocation: JSON.stringify({ rackId: c.rackId, level: c.level, slot: c.slot }),
        operator: user?.username || 'system', operatorId: user?.id || null,
        remark: `平台订单分配（${platform} ${order.platformOrderNo}）`, createdAt: ts,
      })
      reserved.add(c.id)
      remaining -= take
      allocatedTotal += take
      pieces.push({
        tagId: c.id, code: c.code, name: c.name, rackName: rackName(c.rackId),
        level: c.level, slot: c.slot, qty: take,
        inboundAt: times.get(c.id) ?? c.createdAt,
      })
      // 事件推送：库存变化 → 平台同步（聚合推送，失败自动入重试队列）
      await pushStock(db, { id: c.id, code: c.code, platformCode: c.platformCode, stock: left })
    }

    const allocQty = need - remaining
    const status = remaining > 0 ? 'shortage' : 'allocated'
    if (remaining > 0) anyShortage = true
    await db.update(schema.platformOrderItems)
      .set({ allocQty, allocStatus: status, allocDetail: pieces.length ? JSON.stringify(pieces) : null })
      .where(eq(schema.platformOrderItems.id, item.id))
    resultItems.push({ sku: item.sku, qty: need, allocQty, status, pieces })
  }

  const newStatus = anyShortage ? 'shortage' : 'allocated'
  await db.update(schema.platformOrders)
    .set({ status: newStatus, allocatedQty: allocatedTotal, allocatedAt: ts, updatedAt: ts })
    .where(eq(schema.platformOrders.id, orderId))

  await logOp(db, {
    userId: user?.id || null, username: user?.username || 'system', action: 'outbound',
    targetType: 'platform_order', targetId: orderId, targetCode: order.platformOrderNo,
    detail: JSON.stringify({ platform, totalQty, allocatedQty: allocatedTotal, shortage: anyShortage }),
    createdAt: ts,
  })
  return { orderId, allocatedQty: allocatedTotal, totalQty, shortage: anyShortage, items: resultItems }
}

// 订单列表（支持状态 / 平台筛选）
export async function listOrders(db: Db, f?: { status?: string; platform?: string; limit?: number }) {
  const limit = Math.min(Math.max(Number(f?.limit) || 100, 1), 300)
  let rows = await db.select().from(schema.platformOrders)
    .orderBy(desc(schema.platformOrders.receivedAt)).limit(limit).all()
  if (f?.status) rows = rows.filter(r => r.status === f.status)
  if (f?.platform) rows = rows.filter(r => r.platform === f.platform)
  if (rows.length === 0) return []
  // 仅查这些订单的明细（v4.4：不再全表拉取后内存过滤）
  const items = await db.select().from(schema.platformOrderItems)
    .where(inArray(schema.platformOrderItems.orderId, rows.map(r => r.id))).all()
  return rows.map(o => {
    const its = items.filter(i => i.orderId === o.id)
    return {
      id: o.id, platform: o.platform, platformOrderNo: o.platformOrderNo,
      status: o.status, buyerNick: o.buyerNick, buyerRemark: o.buyerRemark,
      totalQty: o.totalQty, allocatedQty: o.allocatedQty,
      payAmount: o.payAmount, receivedAt: o.receivedAt, allocatedAt: o.allocatedAt, pickedAt: o.pickedAt,
      itemCount: its.length,
      shortageCount: its.filter(i => i.allocStatus === 'shortage').length,
      skus: its.map(i => ({ sku: i.sku, qty: i.qty, allocQty: i.allocQty, allocStatus: i.allocStatus })),
    }
  })
}

// 订单详情（含明细与 FIFO 货位）
export async function getOrderDetail(db: Db, orderId: string) {
  const order = await db.select().from(schema.platformOrders).where(eq(schema.platformOrders.id, orderId)).get()
  if (!order) return null
  const items = await db.select().from(schema.platformOrderItems)
    .where(eq(schema.platformOrderItems.orderId, orderId)).all()
  return {
    ...order,
    rawPayload: undefined,
    items: items.map(i => ({
      id: i.id, sku: i.sku, title: i.title, qty: i.qty, allocQty: i.allocQty,
      allocStatus: i.allocStatus,
      pieces: i.allocDetail ? JSON.parse(i.allocDetail) : [],
    })),
  }
}

// 标记配货完成
export async function markPicked(db: Db, orderId: string, user: { id: string; username: string }) {
  const order = await db.select().from(schema.platformOrders).where(eq(schema.platformOrders.id, orderId)).get()
  if (!order) throw new Error('订单不存在')
  const ts = now()
  await db.update(schema.platformOrders)
    .set({ status: 'picked', pickedAt: ts, operator: user.username, updatedAt: ts })
    .where(eq(schema.platformOrders.id, orderId))
  await logOp(db, {
    userId: user.id, username: user.username, action: 'stocktake', targetType: 'platform_order',
    targetId: orderId, targetCode: order.platformOrderNo,
    detail: JSON.stringify({ status: 'picked' }), createdAt: ts,
  })
  return { orderId, status: 'picked' }
}

// 取消订单（已分配则回滚库存 + 反向台账 + 推送平台）
export async function cancelOrder(db: Db, orderId: string, user: { id: string; username: string }) {
  const order = await db.select().from(schema.platformOrders).where(eq(schema.platformOrders.id, orderId)).get()
  if (!order) throw new Error('订单不存在')
  if (order.status === 'cancelled') throw new Error('订单已取消')
  const items = await db.select().from(schema.platformOrderItems)
    .where(eq(schema.platformOrderItems.orderId, orderId)).all()
  const ts = now()
  let restored = 0
  for (const it of items) {
    if (!it.allocDetail) continue
    const pieces: AllocPiece[] = JSON.parse(it.allocDetail)
    for (const p of pieces) {
      const tag = await db.select().from(schema.tagSeries).where(eq(schema.tagSeries.id, p.tagId)).get()
      if (!tag) continue
      const back = (Number(tag.stock) || 0) + p.qty
      await db.update(schema.tagSeries).set({ stock: back, updatedAt: ts }).where(eq(schema.tagSeries.id, tag.id))
      await db.insert(schema.stockMovements).values({
        id: genId(), type: 'inbound', tagSeriesId: tag.id, code: tag.code, quantity: p.qty,
        toLocation: JSON.stringify({ rackId: tag.rackId, level: tag.level, slot: tag.slot }),
        operator: user.username, operatorId: user.id,
        remark: `订单取消回滚（${order.platform} ${order.platformOrderNo}）`, createdAt: ts,
      })
      await pushStock(db, { id: tag.id, code: tag.code, platformCode: tag.platformCode, stock: back })
      restored += p.qty
    }
    await db.update(schema.platformOrderItems).set({ allocQty: 0, allocStatus: 'cancelled', allocDetail: null })
      .where(eq(schema.platformOrderItems.id, it.id))
  }
  await db.update(schema.platformOrders)
    .set({ status: 'cancelled', operator: user.username, updatedAt: ts })
    .where(eq(schema.platformOrders.id, orderId))
  await logOp(db, {
    userId: user.id, username: user.username, action: 'delete', targetType: 'platform_order',
    targetId: orderId, targetCode: order.platformOrderNo,
    detail: JSON.stringify({ restoredQty: restored }), createdAt: ts,
  })
  return { orderId, status: 'cancelled', restoredQty: restored }
}

// 待配货清单（配货员视角）：未完成订单汇总，按货位聚合同 SKU，便于按货架走位拣货
export async function pickingList(db: Db) {
  const orders = await db.select().from(schema.platformOrders).all()
  const pending = orders.filter(o => o.status === 'allocated' || o.status === 'shortage' || o.status === 'picked')
  if (pending.length === 0) return []
  const items = await db.select().from(schema.platformOrderItems)
    .where(inArray(schema.platformOrderItems.orderId, pending.map(o => o.id))).all()
  const rows: {
    orderId: string; platform: string; platformOrderNo: string; status: string
    buyerRemark: string; sku: string; qty: number; allocQty: number; allocStatus: string
    pieces: (AllocPiece & { rackName: string | null })[]
  }[] = []
  for (const o of pending) {
    for (const it of items.filter(i => i.orderId === o.id)) {
      const pieces: (AllocPiece & { rackName: string | null })[] = it.allocDetail ? JSON.parse(it.allocDetail) : []
      rows.push({
        orderId: o.id, platform: o.platform, platformOrderNo: o.platformOrderNo, status: o.status,
        buyerRemark: o.buyerRemark || '', sku: it.sku, qty: it.qty, allocQty: it.allocQty,
        allocStatus: it.allocStatus,
        pieces: pieces.map(p => ({ ...p, rackName: p.rackName ?? null })),
      })
    }
  }
  return rows
}
