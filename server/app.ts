import { Hono } from 'hono'
import { warehouses, locations, products, inventory, inboundOrders, outboundOrders, racks, tagSeries, departments, shops, rackShops } from './db/schema'
import { createDb } from './db'
import { eq, like, and, sql } from 'drizzle-orm'

type Bindings = {
  DB: D1Database
  MEDIA: R2Bucket
}

const app = new Hono<{ Bindings: Bindings }>()

function genId() {
  return crypto.randomUUID()
}

function now() {
  return Date.now()
}

// ============ Warehouses ============
app.get('/api/warehouses', async (c) => {
  const db = createDb(c.env.DB)
  const rows = await db.select().from(warehouses).all()
  return c.json(rows)
})

app.post('/api/warehouses', async (c) => {
  const body = await c.req.json()
  const id = genId()
  const ts = now()
  const db = createDb(c.env.DB)
  await db.insert(warehouses).values({
    id,
    name: body.name,
    code: body.code,
    address: body.address || '',
    createdAt: ts,
    updatedAt: ts,
  })
  const row = await db.select().from(warehouses).where(eq(warehouses.id, id)).get()
  return c.json(row, 201)
})

app.put('/api/warehouses/:id', async (c) => {
  const id = c.req.param('id')
  const body = await c.req.json()
  const db = createDb(c.env.DB)
  await db.update(warehouses).set({ ...body, updatedAt: now() }).where(eq(warehouses.id, id))
  const row = await db.select().from(warehouses).where(eq(warehouses.id, id)).get()
  return c.json(row)
})

app.delete('/api/warehouses/:id', async (c) => {
  const id = c.req.param('id')
  const db = createDb(c.env.DB)
  await db.delete(warehouses).where(eq(warehouses.id, id))
  return c.json({ success: true })
})

// ============ Locations ============
app.get('/api/locations', async (c) => {
  const db = createDb(c.env.DB)
  const warehouseId = c.req.query('warehouseId')
  if (warehouseId) {
    const rows = await db.select().from(locations).where(eq(locations.warehouseId, warehouseId)).all()
    return c.json(rows)
  }
  const rows = await db.select().from(locations).all()
  return c.json(rows)
})

app.post('/api/locations', async (c) => {
  const body = await c.req.json()
  const id = genId()
  const ts = now()
  const db = createDb(c.env.DB)
  await db.insert(locations).values({
    id,
    warehouseId: body.warehouseId,
    code: body.code,
    zone: body.zone || '',
    shelf: body.shelf || '',
    level: body.level || '',
    position: body.position || '',
    capacity: body.capacity || 0,
    createdAt: ts,
    updatedAt: ts,
  })
  const row = await db.select().from(locations).where(eq(locations.id, id)).get()
  return c.json(row, 201)
})

app.put('/api/locations/:id', async (c) => {
  const id = c.req.param('id')
  const body = await c.req.json()
  const db = createDb(c.env.DB)
  await db.update(locations).set({ ...body, updatedAt: now() }).where(eq(locations.id, id))
  const row = await db.select().from(locations).where(eq(locations.id, id)).get()
  return c.json(row)
})

app.delete('/api/locations/:id', async (c) => {
  const id = c.req.param('id')
  const db = createDb(c.env.DB)
  await db.delete(locations).where(eq(locations.id, id))
  return c.json({ success: true })
})

// ============ Products ============
app.get('/api/products', async (c) => {
  const db = createDb(c.env.DB)
  const keyword = c.req.query('keyword')
  if (keyword) {
    const rows = await db.select().from(products)
      .where(like(products.name, `%${keyword}%`)).all()
    return c.json(rows)
  }
  const rows = await db.select().from(products).all()
  return c.json(rows)
})

app.post('/api/products', async (c) => {
  const body = await c.req.json()
  const id = genId()
  const ts = now()
  const db = createDb(c.env.DB)
  await db.insert(products).values({
    id,
    sku: body.sku,
    name: body.name,
    barcode: body.barcode || '',
    category: body.category || '',
    unit: body.unit || '个',
    spec: body.spec || '',
    imageUrl: body.imageUrl || '',
    createdAt: ts,
    updatedAt: ts,
  })
  const row = await db.select().from(products).where(eq(products.id, id)).get()
  return c.json(row, 201)
})

app.put('/api/products/:id', async (c) => {
  const id = c.req.param('id')
  const body = await c.req.json()
  const db = createDb(c.env.DB)
  await db.update(products).set({ ...body, updatedAt: now() }).where(eq(products.id, id))
  const row = await db.select().from(products).where(eq(products.id, id)).get()
  return c.json(row)
})

app.delete('/api/products/:id', async (c) => {
  const id = c.req.param('id')
  const db = createDb(c.env.DB)
  await db.delete(products).where(eq(products.id, id))
  return c.json({ success: true })
})

// ============ Inventory ============
app.get('/api/inventory', async (c) => {
  const db = createDb(c.env.DB)
  const warehouseId = c.req.query('warehouseId')
  const productId = c.req.query('productId')

  const conditions = []
  if (warehouseId) conditions.push(eq(inventory.warehouseId, warehouseId))
  if (productId) conditions.push(eq(inventory.productId, productId))

  const query = db.select({
    id: inventory.id,
    productId: inventory.productId,
    locationId: inventory.locationId,
    warehouseId: inventory.warehouseId,
    quantity: inventory.quantity,
    batchNo: inventory.batchNo,
    status: inventory.status,
    productName: products.name,
    productSku: products.sku,
    locationCode: locations.code,
    warehouseName: warehouses.name,
  })
    .from(inventory)
    .leftJoin(products, eq(inventory.productId, products.id))
    .leftJoin(locations, eq(inventory.locationId, locations.id))
    .leftJoin(warehouses, eq(inventory.warehouseId, warehouses.id))

  const rows = conditions.length > 0
    ? await query.where(and(...conditions)).all()
    : await query.all()

  return c.json(rows)
})

// ============ Inbound Orders ============
app.get('/api/inbound', async (c) => {
  const db = createDb(c.env.DB)
  const rows = await db.select({
    id: inboundOrders.id,
    orderNo: inboundOrders.orderNo,
    warehouseId: inboundOrders.warehouseId,
    productId: inboundOrders.productId,
    quantity: inboundOrders.quantity,
    locationId: inboundOrders.locationId,
    status: inboundOrders.status,
    operator: inboundOrders.operator,
    remark: inboundOrders.remark,
    createdAt: inboundOrders.createdAt,
    productName: products.name,
    productSku: products.sku,
    warehouseName: warehouses.name,
    locationCode: locations.code,
  })
    .from(inboundOrders)
    .leftJoin(products, eq(inboundOrders.productId, products.id))
    .leftJoin(warehouses, eq(inboundOrders.warehouseId, warehouses.id))
    .leftJoin(locations, eq(inboundOrders.locationId, locations.id))
    .all()
  return c.json(rows)
})

app.post('/api/inbound', async (c) => {
  const body = await c.req.json()
  const id = genId()
  const ts = now()
  const db = createDb(c.env.DB)

  const orderNo = `IN-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${ts.toString().slice(-6)}`

  await db.insert(inboundOrders).values({
    id,
    orderNo,
    warehouseId: body.warehouseId,
    productId: body.productId,
    quantity: body.quantity,
    locationId: body.locationId || null,
    status: 'pending',
    operator: body.operator || '',
    remark: body.remark || '',
    createdAt: ts,
    updatedAt: ts,
  })

  // If complete immediately, update inventory
  if (body.complete && body.locationId) {
    await updateInventory(db, body.productId, body.locationId, body.warehouseId, body.quantity, 'add')
    await db.update(inboundOrders).set({ status: 'completed', updatedAt: now() }).where(eq(inboundOrders.id, id))
  }

  const row = await db.select().from(inboundOrders).where(eq(inboundOrders.id, id)).get()
  return c.json(row, 201)
})

app.put('/api/inbound/:id/complete', async (c) => {
  const id = c.req.param('id')
  const body = await c.req.json()
  const db = createDb(c.env.DB)

  const order = await db.select().from(inboundOrders).where(eq(inboundOrders.id, id)).get()
  if (!order) return c.json({ error: 'Order not found' }, 404)
  if (order.status === 'completed') return c.json({ error: 'Already completed' }, 400)

  const locationId = body.locationId || order.locationId
  if (!locationId) return c.json({ error: 'Location required' }, 400)

  await updateInventory(db, order.productId, locationId, order.warehouseId, order.quantity, 'add')
  await db.update(inboundOrders).set({ status: 'completed', locationId, updatedAt: now() }).where(eq(inboundOrders.id, id))

  return c.json({ success: true })
})

// ============ Outbound Orders ============
app.get('/api/outbound', async (c) => {
  const db = createDb(c.env.DB)
  const rows = await db.select({
    id: outboundOrders.id,
    orderNo: outboundOrders.orderNo,
    warehouseId: outboundOrders.warehouseId,
    productId: outboundOrders.productId,
    quantity: outboundOrders.quantity,
    locationId: outboundOrders.locationId,
    status: outboundOrders.status,
    operator: outboundOrders.operator,
    remark: outboundOrders.remark,
    createdAt: outboundOrders.createdAt,
    productName: products.name,
    productSku: products.sku,
    warehouseName: warehouses.name,
    locationCode: locations.code,
  })
    .from(outboundOrders)
    .leftJoin(products, eq(outboundOrders.productId, products.id))
    .leftJoin(warehouses, eq(outboundOrders.warehouseId, warehouses.id))
    .leftJoin(locations, eq(outboundOrders.locationId, locations.id))
    .all()
  return c.json(rows)
})

app.post('/api/outbound', async (c) => {
  const body = await c.req.json()
  const id = genId()
  const ts = now()
  const db = createDb(c.env.DB)

  const orderNo = `OUT-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${ts.toString().slice(-6)}`

  await db.insert(outboundOrders).values({
    id,
    orderNo,
    warehouseId: body.warehouseId,
    productId: body.productId,
    quantity: body.quantity,
    locationId: body.locationId || null,
    status: 'pending',
    operator: body.operator || '',
    remark: body.remark || '',
    createdAt: ts,
    updatedAt: ts,
  })

  return c.json({ id, orderNo }, 201)
})

app.put('/api/outbound/:id/pick', async (c) => {
  const id = c.req.param('id')
  const body = await c.req.json()
  const db = createDb(c.env.DB)

  const order = await db.select().from(outboundOrders).where(eq(outboundOrders.id, id)).get()
  if (!order) return c.json({ error: 'Order not found' }, 404)
  if (order.status === 'completed') return c.json({ error: 'Already completed' }, 400)

  const locationId = body.locationId || order.locationId
  if (!locationId) return c.json({ error: 'Location required' }, 400)

  // Check inventory
  const inv = await db.select().from(inventory)
    .where(and(
      eq(inventory.productId, order.productId),
      eq(inventory.locationId, locationId),
    )).get()

  if (!inv || inv.quantity < order.quantity) {
    return c.json({ error: 'Insufficient inventory' }, 400)
  }

  await updateInventory(db, order.productId, locationId, order.warehouseId, -order.quantity, 'subtract')
  await db.update(outboundOrders).set({ status: 'completed', locationId, updatedAt: now() }).where(eq(outboundOrders.id, id))

  return c.json({ success: true })
})

// ============ 部门 Departments ============
app.get('/api/departments', async (c) => {
  const db = createDb(c.env.DB)
  const rows = await db.select().from(departments).orderBy(departments.name).all()
  return c.json(rows)
})

app.post('/api/departments', async (c) => {
  const body = await c.req.json()
  const id = genId()
  const ts = now()
  const db = createDb(c.env.DB)
  await db.insert(departments).values({ id, name: body.name, createdAt: ts, updatedAt: ts })
  const row = await db.select().from(departments).where(eq(departments.id, id)).get()
  return c.json(row, 201)
})

app.delete('/api/departments/:id', async (c) => {
  const id = c.req.param('id')
  const db = createDb(c.env.DB)
  await db.delete(departments).where(eq(departments.id, id))
  return c.json({ success: true })
})

// ============ 小店 Shops ============
app.get('/api/shops', async (c) => {
  const db = createDb(c.env.DB)
  const departmentId = c.req.query('departmentId')
  const rows = await db.select({
    id: shops.id,
    departmentId: shops.departmentId,
    name: shops.name,
    createdAt: shops.createdAt,
    updatedAt: shops.updatedAt,
    departmentName: departments.name,
  })
    .from(shops)
    .leftJoin(departments, eq(shops.departmentId, departments.id))
    .where(departmentId ? eq(shops.departmentId, departmentId) : sql`1=1`)
    .orderBy(shops.name)
    .all()
  return c.json(rows)
})

app.post('/api/shops', async (c) => {
  const body = await c.req.json()
  const id = genId()
  const ts = now()
  const db = createDb(c.env.DB)
  await db.insert(shops).values({
    id,
    departmentId: body.departmentId,
    name: body.name,
    createdAt: ts,
    updatedAt: ts,
  })
  const row = await db.select().from(shops).where(eq(shops.id, id)).get()
  return c.json(row, 201)
})

app.delete('/api/shops/:id', async (c) => {
  const id = c.req.param('id')
  const db = createDb(c.env.DB)
  await db.delete(shops).where(eq(shops.id, id))
  return c.json({ success: true })
})

// ============ 货架 Racks ============
// 获取货架列表（含共用小店）
async function racksWithShops(db: ReturnType<typeof createDb>, id?: string) {
  const rows = id
    ? await db.select().from(racks).where(eq(racks.id, id)).all()
    : await db.select().from(racks).orderBy(racks.name).all()
  const result = []
  for (const r of rows) {
    const shares = await db.select({
      id: rackShops.id,
      shopId: rackShops.shopId,
      name: shops.name,
      departmentId: shops.departmentId,
      departmentName: departments.name,
    })
      .from(rackShops)
      .leftJoin(shops, eq(rackShops.shopId, shops.id))
      .leftJoin(departments, eq(shops.departmentId, departments.id))
      .where(eq(rackShops.rackId, r.id))
      .all()
    result.push({ ...r, shops: shares })
  }
  return result
}

// 覆盖货架共用小店列表
async function setRackShops(db: ReturnType<typeof createDb>, rackId: string, shopIds: string[]) {
  await db.delete(rackShops).where(eq(rackShops.rackId, rackId))
  const ts = now()
  for (const shopId of shopIds) {
    await db.insert(rackShops).values({ id: genId(), rackId, shopId, createdAt: ts })
  }
}

app.get('/api/racks', async (c) => {
  const db = createDb(c.env.DB)
  return c.json(await racksWithShops(db))
})

app.post('/api/racks', async (c) => {
  const body = await c.req.json()
  const id = genId()
  const ts = now()
  const db = createDb(c.env.DB)
  await db.insert(racks).values({
    id,
    name: body.name,
    levels: body.levels || 5,
    capacity: body.capacity || 4,
    createdAt: ts,
    updatedAt: ts,
  })
  if (Array.isArray(body.shopIds) && body.shopIds.length > 0) {
    await setRackShops(db, id, body.shopIds)
  }
  const rows = await racksWithShops(db, id)
  return c.json(rows[0], 201)
})

app.put('/api/racks/:id', async (c) => {
  const id = c.req.param('id')
  const body = await c.req.json()
  const db = createDb(c.env.DB)
  const updates: Record<string, unknown> = { updatedAt: now() }
  if (body.name !== undefined) updates.name = body.name
  if (body.levels !== undefined) updates.levels = body.levels
  if (body.capacity !== undefined) updates.capacity = body.capacity
  await db.update(racks).set(updates).where(eq(racks.id, id))
  if (Array.isArray(body.shopIds)) {
    await setRackShops(db, id, body.shopIds)
  }
  const rows = await racksWithShops(db, id)
  return c.json(rows[0])
})

app.delete('/api/racks/:id', async (c) => {
  const id = c.req.param('id')
  const db = createDb(c.env.DB)
  await db.delete(rackShops).where(eq(rackShops.rackId, id))
  await db.delete(racks).where(eq(racks.id, id))
  return c.json({ success: true })
})

// 货架共用小店查询 / 更新
app.get('/api/racks/:id/shops', async (c) => {
  const id = c.req.param('id')
  const db = createDb(c.env.DB)
  const shares = await db.select({
    id: rackShops.id,
    shopId: rackShops.shopId,
    name: shops.name,
    departmentId: shops.departmentId,
    departmentName: departments.name,
  })
    .from(rackShops)
    .leftJoin(shops, eq(rackShops.shopId, shops.id))
    .leftJoin(departments, eq(shops.departmentId, departments.id))
    .where(eq(rackShops.rackId, id))
    .all()
  return c.json(shares)
})

app.put('/api/racks/:id/shops', async (c) => {
  const id = c.req.param('id')
  const body = await c.req.json()
  const db = createDb(c.env.DB)
  await setRackShops(db, id, Array.isArray(body.shopIds) ? body.shopIds : [])
  return c.json({ success: true })
})

// ============ 吊牌系列 Tag Series ============
app.get('/api/tag-series', async (c) => {
  const db = createDb(c.env.DB)
  const rows = await db.select({
    id: tagSeries.id,
    code: tagSeries.code,
    name: tagSeries.name,
    cardCount: tagSeries.cardCount,
    departmentId: tagSeries.departmentId,
    shopId: tagSeries.shopId,
    rackId: tagSeries.rackId,
    level: tagSeries.level,
    slot: tagSeries.slot,
    emoji: tagSeries.emoji,
    imageUrl: tagSeries.imageUrl,
    platformCode: tagSeries.platformCode,
    stockStatus: tagSeries.stockStatus,
    stockQty: tagSeries.stockQty,
    syncStatus: tagSeries.syncStatus,
    lastSyncAt: tagSeries.lastSyncAt,
    createdAt: tagSeries.createdAt,
    updatedAt: tagSeries.updatedAt,
    rackName: racks.name,
    rackCapacity: racks.capacity,
    departmentName: departments.name,
    shopName: shops.name,
  })
    .from(tagSeries)
    .leftJoin(racks, eq(tagSeries.rackId, racks.id))
    .leftJoin(departments, eq(tagSeries.departmentId, departments.id))
    .leftJoin(shops, eq(tagSeries.shopId, shops.id))
    .orderBy(tagSeries.code)
    .all()
  return c.json(rows)
})

app.post('/api/tag-series', async (c) => {
  const body = await c.req.json()
  const id = genId()
  const ts = now()
  const db = createDb(c.env.DB)
  await db.insert(tagSeries).values({
    id,
    code: body.code,
    name: body.name,
    cardCount: body.cardCount || 2,
    departmentId: body.departmentId,
    shopId: body.shopId,
    rackId: body.rackId,
    level: body.level,
    slot: body.slot,
    emoji: body.emoji || '🏷️',
    imageUrl: body.imageUrl || '',
    // 电商预留字段（可选）
    platformCode: body.platformCode || null,
    stockStatus: body.stockStatus || '',
    stockQty: body.stockQty ?? null,
    syncStatus: body.syncStatus || '',
    lastSyncAt: body.lastSyncAt ?? null,
    createdAt: ts,
    updatedAt: ts,
  })
  const row = await db.select().from(tagSeries).where(eq(tagSeries.id, id)).get()
  return c.json(row, 201)
})

app.put('/api/tag-series/:id', async (c) => {
  const id = c.req.param('id')
  const body = await c.req.json()
  const db = createDb(c.env.DB)
  const updates: Record<string, unknown> = {
    code: body.code,
    name: body.name,
    cardCount: body.cardCount,
    departmentId: body.departmentId,
    shopId: body.shopId,
    rackId: body.rackId,
    level: body.level,
    slot: body.slot,
    emoji: body.emoji,
    imageUrl: body.imageUrl,
    updatedAt: now(),
  }
  // 电商预留字段（仅在传入时更新）
  if (body.platformCode !== undefined) updates.platformCode = body.platformCode
  if (body.stockStatus !== undefined) updates.stockStatus = body.stockStatus
  if (body.stockQty !== undefined) updates.stockQty = body.stockQty
  if (body.syncStatus !== undefined) updates.syncStatus = body.syncStatus
  if (body.lastSyncAt !== undefined) updates.lastSyncAt = body.lastSyncAt
  await db.update(tagSeries).set(updates).where(eq(tagSeries.id, id))
  const row = await db.select().from(tagSeries).where(eq(tagSeries.id, id)).get()
  return c.json(row)
})

app.delete('/api/tag-series/:id', async (c) => {
  const id = c.req.param('id')
  const db = createDb(c.env.DB)
  await db.delete(tagSeries).where(eq(tagSeries.id, id))
  return c.json({ success: true })
})

// ============ 电商平台接入预留 ============
// 库存检测反馈：电商平台接入后由平台侧回调/同步（当前为预留占位，返回提示）
app.post('/api/tag-series/:id/stock-sync', async (c) => {
  const id = c.req.param('id')
  const body = await c.req.json()
  const db = createDb(c.env.DB)
  const row = await db.select().from(tagSeries).where(eq(tagSeries.id, id)).get()
  if (!row) return c.json({ error: 'Not found' }, 404)
  // 预留：接收 { stockStatus, stockQty, platformCode, syncedAt } 写入预留字段
  const updates: Record<string, unknown> = { syncStatus: 'synced', lastSyncAt: now(), updatedAt: now() }
  if (body.stockStatus !== undefined) updates.stockStatus = body.stockStatus
  if (body.stockQty !== undefined) updates.stockQty = body.stockQty
  if (body.platformCode !== undefined) updates.platformCode = body.platformCode
  await db.update(tagSeries).set(updates).where(eq(tagSeries.id, id))
  const updated = await db.select().from(tagSeries).where(eq(tagSeries.id, id)).get()
  return c.json({
    reserved: true,
    message: '电商平台接入预留接口，当前仅写入预留字段',
    data: {
      platformCode: updated?.platformCode || null,
      stockStatus: updated?.stockStatus || '',
      stockQty: updated?.stockQty ?? null,
      syncStatus: updated?.syncStatus || '',
      lastSyncAt: updated?.lastSyncAt ?? null,
    },
  })
})

// 查询预留的电商库存反馈状态
app.get('/api/tag-series/:id/stock-status', async (c) => {
  const id = c.req.param('id')
  const db = createDb(c.env.DB)
  const row = await db.select().from(tagSeries).where(eq(tagSeries.id, id)).get()
  if (!row) return c.json({ error: 'Not found' }, 404)
  return c.json({
    reserved: true,
    platformCode: row.platformCode || null,
    stockStatus: row.stockStatus || '',
    stockQty: row.stockQty ?? null,
    syncStatus: row.syncStatus || '',
    lastSyncAt: row.lastSyncAt ?? null,
  })
})

// ============ 图片上传 Upload ============
app.post('/api/upload', async (c) => {
  // R2 未启用时的占位提示（启用后自动可用）
  if (!c.env.MEDIA) {
    return c.json({ error: '图片上传功能暂未启用，需先在 Cloudflare 控制台启用 R2 对象存储' }, 503)
  }
  const body = await c.req.parseBody()
  const file = body['file']
  if (!(file instanceof File)) {
    return c.json({ error: 'No file provided' }, 400)
  }
  if (file.size > 5 * 1024 * 1024) {
    return c.json({ error: 'File too large (max 5MB)' }, 400)
  }
  const ext = (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '')
  const key = `tags/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
  await c.env.MEDIA.put(key, await file.arrayBuffer(), {
    httpMetadata: { contentType: file.type || 'application/octet-stream' },
  })
  return c.json({ url: `/media/${key}` })
})

// ============ Dashboard Stats ============
app.get('/api/stats', async (c) => {
  const db = createDb(c.env.DB)
  const whCount = await db.select({ count: sql<number>`count(*)` }).from(warehouses).get()
  const prodCount = await db.select({ count: sql<number>`count(*)` }).from(products).get()
  const invCount = await db.select({ count: sql<number>`count(*)` }).from(inventory).get()
  const totalQty = await db.select({ total: sql<number>`coalesce(sum(${inventory.quantity}), 0)` }).from(inventory).get()
  const pendingIn = await db.select({ count: sql<number>`count(*)` }).from(inboundOrders)
    .where(eq(inboundOrders.status, 'pending')).get()
  const pendingOut = await db.select({ count: sql<number>`count(*)` }).from(outboundOrders)
    .where(eq(outboundOrders.status, 'pending')).get()

  return c.json({
    warehouses: whCount?.count || 0,
    products: prodCount?.count || 0,
    inventoryRecords: invCount?.count || 0,
    totalQuantity: totalQty?.total || 0,
    pendingInbound: pendingIn?.count || 0,
    pendingOutbound: pendingOut?.count || 0,
  })
})

// ============ Helper ============
async function updateInventory(
  db: ReturnType<typeof createDb>,
  productId: string,
  locationId: string,
  warehouseId: string,
  quantity: number,
  action: 'add' | 'subtract',
) {
  const existing = await db.select().from(inventory)
    .where(and(
      eq(inventory.productId, productId),
      eq(inventory.locationId, locationId),
    )).get()

  if (existing) {
    const newQty = action === 'add' ? existing.quantity + quantity : existing.quantity - quantity
    if (newQty <= 0) {
      await db.delete(inventory).where(eq(inventory.id, existing.id))
    } else {
      await db.update(inventory).set({ quantity: newQty, updatedAt: now() }).where(eq(inventory.id, existing.id))
    }
  } else if (action === 'add') {
    const id = genId()
    const ts = now()
    await db.insert(inventory).values({
      id,
      productId,
      locationId,
      warehouseId,
      quantity,
      batchNo: '',
      status: 'available',
      createdAt: ts,
      updatedAt: ts,
    })
  }
}

export default app
