import { Hono } from 'hono'
import { warehouses, locations, products, inventory, inboundOrders, outboundOrders, racks, tagSeries, departments, shops, rackShops, users, operationLogs, stockMovements, stocktakes, stocktakeItems, quickFilters, settings, tagPlatformStock, platformAuth, syncJobs, syncBatches } from './db/schema'
import { createDb } from './db'
import { logOp, now } from './db/log'
import { eq, like, and, sql } from 'drizzle-orm'
import { getAdapter, listAdapters } from './platforms'
import { loadPlatformConfigs, savePlatformConfigs, fetchDiff, applyDiff, pushAllMapped, pushStock, countMapped } from './platforms/sync'
import type { PlatformConfig } from './platforms/types'
import { listAuth, saveCredentials, buildAuthorizeUrl, handleCallback, OAUTH_GUIDE } from './platforms/auth'
import { getPlatformStockView, setBuffer } from './platforms/stock'
import { listJobs, jobStats, retryJob, processPendingJobs } from './platforms/queue'
import { receiveOrder, allocateOrder, listOrders, getOrderDetail, markPicked, cancelOrder, pickingList } from './platforms/orders'

type Bindings = {
  DB: D1Database
  MEDIA: R2Bucket
}

type UserRow = typeof users.$inferSelect

const app = new Hono<{ Bindings: Bindings; Variables: { user: UserRow } }>()

function genId() {
  return crypto.randomUUID()
}

// 白名单挑字段（防止 mass assignment：客户端不可通过请求体篡改 id / createdAt / 外键等敏感列）
function pickFields(body: Record<string, unknown>, keys: string[]): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const k of keys) if (body[k] !== undefined) out[k] = body[k]
  return out
}

// ============ 认证 / 鉴权 ============

// 密码哈希（v4.4：随机盐 + SHA-256，格式 sha256$<salt>$<hash>）
// 兼容旧的无盐格式 sha256:<hash>，旧账号首次登录成功时自动升级为新格式
async function hashPassword(password: string, salt?: string) {
  const s = salt || crypto.randomUUID().replace(/-/g, '').slice(0, 16)
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s + password))
  const hex = [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('')
  return `sha256$${s}$${hex}`
}

// 校验密码（返回 matched 与是否需要升级哈希）
async function verifyPassword(password: string, stored: string): Promise<{ matched: boolean; needsUpgrade: boolean }> {
  if (stored.startsWith('sha256$')) {
    const [, s, hex] = stored.split('$')
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s + password))
    const calc = [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('')
    return { matched: calc === hex, needsUpgrade: false }
  }
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(password))
  const legacy = 'sha256:' + [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('')
  return { matched: legacy === stored, needsUpgrade: true }
}

async function getAuthUser(c: { env: Bindings }): Promise<UserRow | null> {
  const auth = c.req.header('Authorization')
  if (!auth || !auth.startsWith('Bearer ')) return null
  const token = auth.slice(7)
  if (!token) return null
  const db = createDb(c.env.DB)
  return (await db.select().from(users).where(eq(users.sessionToken, token)).get()) || null
}

// 鉴权中间件：账号功能开启时强制登录，写操作需管理员；停用时免登录放行
app.use('/api/*', async (c, next) => {
  if (c.req.path === '/api/auth/login' || c.req.path === '/api/auth/init-admin') return next()
  // 账号开关：仅 GET 免登录（前端启动时判断是否显示登录页）；POST 改开关必须走下面鉴权 + 管理员校验
  if (c.req.path === '/api/settings/auth' && c.req.method === 'GET') return next()
  // v4.3：平台订单 Webhook 由平台服务器调用，不经用户登录态（处理器内强制共享密钥校验）
  if (c.req.path.startsWith('/api/platforms/') && c.req.path.endsWith('/webhook')) return next()
  const db = createDb(c.env.DB)
  const authSetting = await db.select().from(settings).where(eq(settings.key, 'auth_enabled')).get()
  const authEnabled = authSetting?.value === '1'
  // 账号功能停用：免登录模式，全员管理员权限
  if (!authEnabled) {
    c.set('user', {
      id: 'system', username: 'guest', passwordHash: '', displayName: '访客',
      role: 'admin', sessionToken: null, createdAt: 0, updatedAt: 0,
    })
    return next()
  }
  const user = await getAuthUser(c)
  if (!user) return c.json({ error: '未登录或登录已过期' }, 401)
  c.set('user', user)
  const method = c.req.method
  if ((method === 'POST' || method === 'PUT' || method === 'DELETE') && user.role !== 'admin') {
    // v4.4：配货员可执行的写操作白名单（配货完成是配货员的核心动作）
    const pickerAllowed = method === 'POST' && /^\/api\/orders\/[^/]+\/pick$/.test(c.req.path)
    if (!pickerAllowed) return c.json({ error: '权限不足：仅管理员可执行该操作' }, 403)
  }
  return next()
})

// 账号功能开关（设置页读写；auth_enabled 默认停用）
app.get('/api/settings/auth', async (c) => {
  const db = createDb(c.env.DB)
  const s = await db.select().from(settings).where(eq(settings.key, 'auth_enabled')).get()
  return c.json({ authEnabled: s?.value === '1' })
})

app.post('/api/settings/auth', async (c) => {
  const body = await c.req.json()
  const db = createDb(c.env.DB)
  const enabled = !!body.authEnabled
  const before = await db.select().from(settings).where(eq(settings.key, 'auth_enabled')).get()
  await db.insert(settings).values({ key: 'auth_enabled', value: enabled ? '1' : '0', updatedAt: now() })
    .onConflictDoUpdate({ target: settings.key, set: { value: enabled ? '1' : '0', updatedAt: now() } })
  // 日志：管理员开关切换（变更前后内容）
  const user = c.get('user')
  if (user && user.id !== 'system') {
    await logOp(db, {
      userId: user.id, username: user.username, action: 'update', targetType: 'settings',
      targetId: 'auth_enabled', targetCode: 'auth_enabled',
      detail: JSON.stringify({ before: before?.value === '1', after: enabled }), createdAt: now(),
    })
  }
  return c.json({ authEnabled: enabled })
})

app.post('/api/auth/login', async (c) => {
  const body = await c.req.json()
  const db = createDb(c.env.DB)
  const user = await db.select().from(users).where(eq(users.username, body.username)).get()
  if (!user) return c.json({ error: '用户名或密码错误' }, 401)
  const { matched, needsUpgrade } = await verifyPassword(String(body.password || ''), user.passwordHash)
  if (!matched) return c.json({ error: '用户名或密码错误' }, 401)
  const token = crypto.randomUUID().replace(/-/g, '') + crypto.randomUUID().replace(/-/g, '')
  // 旧无盐哈希 → 登录成功时顺手升级为加盐哈希
  await db.update(users)
    .set(needsUpgrade
      ? { sessionToken: token, passwordHash: await hashPassword(String(body.password || '')), updatedAt: now() }
      : { sessionToken: token, updatedAt: now() })
    .where(eq(users.id, user.id))
  // 日志：登录
  await logOp(db, {
    userId: user.id, username: user.username, action: 'login', targetType: 'auth',
    targetId: user.id, targetCode: user.username, detail: JSON.stringify({ role: user.role }), createdAt: now(),
  })
  return c.json({
    id: user.id,
    username: user.username,
    displayName: user.displayName,
    role: user.role,
    token,
  })
})

app.post('/api/auth/logout', async (c) => {
  const user = c.get('user')
  if (user) {
    const db = createDb(c.env.DB)
    await db.update(users).set({ sessionToken: null, updatedAt: now() }).where(eq(users.id, user.id))
    // 日志：登出
    await logOp(db, {
      userId: user.id, username: user.username, action: 'login', targetType: 'auth',
      targetId: user.id, targetCode: user.username, detail: JSON.stringify({ event: 'logout' }), createdAt: now(),
    })
  }
  return c.json({ success: true })
})

app.get('/api/auth/me', async (c) => {
  const user = c.get('user')
  return c.json({
    id: user.id,
    username: user.username,
    displayName: user.displayName,
    role: user.role,
  })
})

// 创建初始管理员：**仅在系统尚无任何用户时允许**（防止匿名创建管理员账号提权）
app.post('/api/auth/init-admin', async (c) => {
  const body = await c.req.json()
  const db = createDb(c.env.DB)
  const anyUser = await db.select({ id: users.id }).from(users).limit(1).get()
  if (anyUser) {
    return c.json({ error: '系统已存在用户账号，初始化接口已关闭；请用管理员账号在「用户管理」中新增账号' }, 403)
  }
  const username = String(body.username || 'admin').trim()
  const password = String(body.password || '').trim()
  if (!username) return c.json({ error: '用户名不能为空' }, 400)
  if (password.length < 6) return c.json({ error: '密码至少 6 位（禁止默认弱口令）' }, 400)
  const ts = now()
  await db.insert(users).values({
    id: genId(),
    username,
    passwordHash: await hashPassword(password),
    displayName: String(body.displayName || '管理员').trim() || '管理员',
    role: 'admin',
    createdAt: ts,
    updatedAt: ts,
  })
  await logOp(db, {
    username, action: 'create', targetType: 'auth', targetId: username, targetCode: username,
    detail: JSON.stringify({ role: 'admin', initAdmin: true }), createdAt: ts,
  })
  return c.json({ success: true, message: '初始管理员已创建' }, 201)
})

// ============ v4.4 用户管理（仅管理员）============

// 用户列表（不含密码哈希）
app.get('/api/users', async (c) => {
  const user = c.get('user')
  if (user.role !== 'admin') return c.json({ error: '权限不足：仅管理员可查看用户' }, 403)
  const db = createDb(c.env.DB)
  return c.json(await db.select({
    id: users.id, username: users.username, displayName: users.displayName,
    role: users.role, createdAt: users.createdAt, updatedAt: users.updatedAt,
  }).from(users).all())
})

// 新增用户（配货员 / 管理员）
app.post('/api/users', async (c) => {
  const user = c.get('user')
  if (user.role !== 'admin') return c.json({ error: '权限不足：仅管理员可新增用户' }, 403)
  const body = await c.req.json()
  const username = String(body.username || '').trim()
  const password = String(body.password || '')
  const displayName = String(body.displayName || '').trim() || username
  const role = body.role === 'admin' ? 'admin' : 'picker'
  if (!/^[A-Za-z0-9_.-]{2,32}$/.test(username)) return c.json({ error: '用户名需 2-32 位字母/数字/下划线/点/横线' }, 400)
  if (password.length < 6) return c.json({ error: '密码至少 6 位' }, 400)
  const db = createDb(c.env.DB)
  const exists = await db.select().from(users).where(eq(users.username, username)).get()
  if (exists) return c.json({ error: '用户名已存在' }, 400)
  const ts = now()
  const id = genId()
  await db.insert(users).values({
    id, username, passwordHash: await hashPassword(password), displayName, role, createdAt: ts, updatedAt: ts,
  })
  await logOp(db, {
    userId: user.id, username: user.username, action: 'create', targetType: 'user',
    targetId: id, targetCode: username, detail: JSON.stringify({ role, displayName }), createdAt: ts,
  })
  return c.json({ success: true, id }, 201)
})

// 修改用户（显示名 / 角色 / 重置密码）
app.put('/api/users/:id', async (c) => {
  const user = c.get('user')
  if (user.role !== 'admin') return c.json({ error: '权限不足：仅管理员可修改用户' }, 403)
  const id = c.req.param('id')
  const body = await c.req.json()
  const db = createDb(c.env.DB)
  const target = await db.select().from(users).where(eq(users.id, id)).get()
  if (!target) return c.json({ error: '用户不存在' }, 404)
  const ts = now()
  const updates: Record<string, unknown> = { updatedAt: ts }
  if (body.displayName !== undefined) updates.displayName = String(body.displayName).trim() || target.displayName
  if (body.role !== undefined) {
    const role = body.role === 'admin' ? 'admin' : 'picker'
    if (target.role === 'admin' && role !== 'admin') {
      const admins = await db.select().from(users).where(eq(users.role, 'admin')).all()
      if (admins.length <= 1) return c.json({ error: '不能降级唯一的管理员账号' }, 400)
    }
    updates.role = role
  }
  let passwordReset = false
  if (body.password) {
    const pwd = String(body.password)
    if (pwd.length < 6) return c.json({ error: '密码至少 6 位' }, 400)
    updates.passwordHash = await hashPassword(pwd)
    updates.sessionToken = null   // 改密后强制该账号重新登录
    passwordReset = true
  }
  await db.update(users).set(updates).where(eq(users.id, id))
  await logOp(db, {
    userId: user.id, username: user.username, action: 'update', targetType: 'user',
    targetId: id, targetCode: target.username,
    detail: JSON.stringify({ fields: Object.keys(updates), passwordReset }), createdAt: ts,
  })
  return c.json({ success: true })
})

// 删除用户（不能删自己 / 不能删唯一管理员）
app.delete('/api/users/:id', async (c) => {
  const user = c.get('user')
  if (user.role !== 'admin') return c.json({ error: '权限不足：仅管理员可删除用户' }, 403)
  const id = c.req.param('id')
  if (id === user.id) return c.json({ error: '不能删除当前登录的账号' }, 400)
  const db = createDb(c.env.DB)
  const target = await db.select().from(users).where(eq(users.id, id)).get()
  if (!target) return c.json({ error: '用户不存在' }, 404)
  if (target.role === 'admin') {
    const admins = await db.select().from(users).where(eq(users.role, 'admin')).all()
    if (admins.length <= 1) return c.json({ error: '不能删除唯一的管理员账号' }, 400)
  }
  await db.delete(users).where(eq(users.id, id))
  await logOp(db, {
    userId: user.id, username: user.username, action: 'delete', targetType: 'user',
    targetId: id, targetCode: target.username, detail: JSON.stringify({ role: target.role }), createdAt: now(),
  })
  return c.json({ success: true })
})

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
  await db.update(warehouses).set({ ...pickFields(body, ['name', 'code', 'address']), updatedAt: now() }).where(eq(warehouses.id, id))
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
  await db.update(locations).set({ ...pickFields(body, ['code', 'zone', 'shelf', 'level', 'position', 'capacity']), updatedAt: now() }).where(eq(locations.id, id))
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
  await db.update(products).set({ ...pickFields(body, ['sku', 'name', 'barcode', 'category', 'unit', 'spec', 'imageUrl']), updatedAt: now() }).where(eq(products.id, id))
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
  const user = c.get('user')
  const body = await c.req.json()
  const name = String(body.name || '').trim()
  if (!name) return c.json({ error: '部门名称不能为空' }, 400)
  if (name.length > 50) return c.json({ error: '部门名称过长（≤50字）' }, 400)
  const id = genId()
  const ts = now()
  const db = createDb(c.env.DB)
  const dup = await db.select().from(departments).where(eq(departments.name, name)).get()
  if (dup) return c.json({ error: `部门「${name}」已存在` }, 400)
  await db.insert(departments).values({ id, name, createdAt: ts, updatedAt: ts })
  // 日志：新增部门
  await logOp(db, {
    userId: user.id, username: user.username, action: 'create', targetType: 'department',
    targetId: id, targetCode: name, detail: JSON.stringify({ name }), createdAt: ts,
  })
  const row = await db.select().from(departments).where(eq(departments.id, id)).get()
  return c.json(row, 201)
})

app.delete('/api/departments/:id', async (c) => {
  const user = c.get('user')
  const id = c.req.param('id')
  const db = createDb(c.env.DB)
  const old = await db.select().from(departments).where(eq(departments.id, id)).get()
  // 部门下有小店时禁止删除，避免脏数据
  const shopCount = await db.select({ count: sql<number>`count(*)` }).from(shops).where(eq(shops.departmentId, id)).get()
  if ((shopCount?.count || 0) > 0) return c.json({ error: `部门下仍有 ${shopCount?.count} 个小店，请先处理` }, 400)
  if (old) {
    await logOp(db, {
      userId: user.id, username: user.username, action: 'delete', targetType: 'department',
      targetId: id, targetCode: old.name, detail: JSON.stringify({ name: old.name }), createdAt: now(),
    })
  }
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
  const user = c.get('user')
  const body = await c.req.json()
  const name = String(body.name || '').trim()
  const departmentId = String(body.departmentId || '').trim()
  if (!name) return c.json({ error: '小店名称不能为空' }, 400)
  if (name.length > 50) return c.json({ error: '小店名称过长（≤50字）' }, 400)
  if (!departmentId) return c.json({ error: '请选择所属部门' }, 400)
  const id = genId()
  const ts = now()
  const db = createDb(c.env.DB)
  const dept = await db.select().from(departments).where(eq(departments.id, departmentId)).get()
  if (!dept) return c.json({ error: '所属部门不存在' }, 400)
  const dup = await db.select().from(shops).where(and(eq(shops.name, name), eq(shops.departmentId, departmentId))).get()
  if (dup) return c.json({ error: `小店「${name}」已存在` }, 400)
  await db.insert(shops).values({ id, departmentId, name, createdAt: ts, updatedAt: ts })
  // 日志：新增小店
  await logOp(db, {
    userId: user.id, username: user.username, action: 'create', targetType: 'shop',
    targetId: id, targetCode: name, detail: JSON.stringify({ name, departmentName: dept.name }), createdAt: ts,
  })
  const row = await db.select().from(shops).where(eq(shops.id, id)).get()
  return c.json(row, 201)
})

app.delete('/api/shops/:id', async (c) => {
  const user = c.get('user')
  const id = c.req.param('id')
  const db = createDb(c.env.DB)
  const old = await db.select().from(shops).where(eq(shops.id, id)).get()
  // 小店下挂有吊牌套时禁止删除，避免脏数据
  const tagCount = await db.select({ count: sql<number>`count(*)` }).from(tagSeries).where(eq(tagSeries.shopId, id)).get()
  if ((tagCount?.count || 0) > 0) return c.json({ error: `小店下仍有 ${tagCount?.count} 个吊牌套，请先处理` }, 400)
  if (old) {
    await logOp(db, {
      userId: user.id, username: user.username, action: 'delete', targetType: 'shop',
      targetId: id, targetCode: old.name, detail: JSON.stringify({ name: old.name }), createdAt: now(),
    })
  }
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
  const user = c.get('user')
  const body = await c.req.json()
  const name = String(body.name || '').trim()
  if (!name) return c.json({ error: '货架名称不能为空' }, 400)
  if (name.length > 50) return c.json({ error: '货架名称过长（≤50字）' }, 400)
  const levels = Math.max(1, Math.min(20, Number(body.levels) || 5))
  const capacity = Math.max(1, Math.min(20, Number(body.capacity) || 4))
  const id = genId()
  const ts = now()
  const db = createDb(c.env.DB)
  const dup = await db.select().from(racks).where(eq(racks.name, name)).get()
  if (dup) return c.json({ error: `货架「${name}」已存在` }, 400)
  await db.insert(racks).values({
    id,
    name,
    levels,
    capacity,
    x: Number(body.x) || 0,
    z: Number(body.z) || 0,
    width: body.width != null ? Number(body.width) : null,
    depth: body.depth != null ? Number(body.depth) : null,
    coordsSet: body.coordsSet ? 1 : 0,
    createdAt: ts,
    updatedAt: ts,
  })
  if (Array.isArray(body.shopIds) && body.shopIds.length > 0) {
    await setRackShops(db, id, body.shopIds)
  }
  // 日志：新增货架
  await logOp(db, {
    userId: user.id, username: user.username, action: 'create', targetType: 'rack',
    targetId: id, targetCode: name, detail: JSON.stringify({ name, levels, capacity, x: body.x, z: body.z }), createdAt: ts,
  })
  const rows = await racksWithShops(db, id)
  return c.json(rows[0], 201)
})

app.put('/api/racks/:id', async (c) => {
  const user = c.get('user')
  const id = c.req.param('id')
  const body = await c.req.json()
  const db = createDb(c.env.DB)
  const old = await db.select().from(racks).where(eq(racks.id, id)).get()
  if (!old) return c.json({ error: '货架不存在' }, 404)
  if (body.name !== undefined && String(body.name || '').trim() === '') return c.json({ error: '货架名称不能为空' }, 400)
  const updates: Record<string, unknown> = { updatedAt: now() }
  if (body.name !== undefined) updates.name = String(body.name).trim()
  if (body.levels !== undefined) updates.levels = Math.max(1, Math.min(20, Number(body.levels) || 1))
  if (body.capacity !== undefined) updates.capacity = Math.max(1, Math.min(20, Number(body.capacity) || 1))
  if (body.x !== undefined) updates.x = Number(body.x) || 0
  if (body.z !== undefined) updates.z = Number(body.z) || 0
  if (body.width !== undefined) updates.width = body.width != null ? Number(body.width) : null
  if (body.depth !== undefined) updates.depth = body.depth != null ? Number(body.depth) : null
  if (body.coordsSet !== undefined) updates.coordsSet = body.coordsSet ? 1 : 0
  await db.update(racks).set(updates).where(eq(racks.id, id))
  if (Array.isArray(body.shopIds)) {
    await setRackShops(db, id, body.shopIds)
  }
  // 日志：修改货架（记录变更前后内容，含 3D 拖拽坐标更新）
  const after = await db.select().from(racks).where(eq(racks.id, id)).get()
  await logOp(db, {
    userId: user.id, username: user.username, action: 'update', targetType: 'rack',
    targetId: id, targetCode: after?.name || old.name,
    detail: JSON.stringify({
      before: { name: old.name, levels: old.levels, capacity: old.capacity, x: old.x, z: old.z, coordsSet: old.coordsSet },
      after: { name: after?.name, levels: after?.levels, capacity: after?.capacity, x: after?.x, z: after?.z, coordsSet: after?.coordsSet },
    }),
  })
  const rows = await racksWithShops(db, id)
  return c.json(rows[0])
})

app.delete('/api/racks/:id', async (c) => {
  const user = c.get('user')
  const id = c.req.param('id')
  const db = createDb(c.env.DB)
  // 货架上有吊牌时禁止删除（保持与仓库找货数据一致）
  const hasTags = await db.select({ count: sql<number>`count(*)` }).from(tagSeries).where(eq(tagSeries.rackId, id)).get()
  if ((hasTags?.count || 0) > 0) {
    return c.json({ error: `货架下仍有 ${hasTags?.count} 个吊牌套，请先清空货架再删除` }, 400)
  }
  const old = await db.select().from(racks).where(eq(racks.id, id)).get()
  if (old) {
    await logOp(db, {
      userId: user.id, username: user.username, action: 'delete', targetType: 'rack',
      targetId: id, targetCode: old.name, detail: JSON.stringify({ name: old.name, levels: old.levels, capacity: old.capacity }), createdAt: now(),
    })
  }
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
    status: tagSeries.status,
    qrToken: tagSeries.qrToken,
    stock: tagSeries.stock,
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
  const user = c.get('user')
  const body = await c.req.json()
  // ---- 输入校验 ----
  const code = String(body.code || '').trim()
  const name = String(body.name || '').trim()
  if (!code) return c.json({ error: '系列编码不能为空' }, 400)
  if (!name) return c.json({ error: '业务俗名不能为空' }, 400)
  if (code.length > 500) return c.json({ error: '编码过长（≤500字）' }, 400)
  if (name.length > 200) return c.json({ error: '俗名过长（≤200字）' }, 400)
  const deptId = String(body.departmentId || '').trim()
  const shopId = String(body.shopId || '').trim()
  const rackId = String(body.rackId || '').trim()
  if (!deptId || !shopId || !rackId) return c.json({ error: '部门、小店、货架必选' }, 400)
  const level = Math.max(1, Math.min(20, Number(body.level) || 1))
  const slot = Math.max(1, Math.min(20, Number(body.slot) || 1))
  const cardCount = Math.max(1, Math.min(100, Number(body.cardCount) || 2))
  const id = genId()
  const ts = now()
  const db = createDb(c.env.DB)
  // 引用存在性校验，避免脏数据
  const [dept, shop, rack] = await Promise.all([
    db.select().from(departments).where(eq(departments.id, deptId)).get(),
    db.select().from(shops).where(eq(shops.id, shopId)).get(),
    db.select().from(racks).where(eq(racks.id, rackId)).get(),
  ])
  if (!dept) return c.json({ error: '所选部门不存在' }, 400)
  if (!shop) return c.json({ error: '所选小店不存在' }, 400)
  if (!rack) return c.json({ error: '所选货架不存在' }, 400)
  if (level > rack.levels) return c.json({ error: `层数超出货架最大层数（${rack.levels}）` }, 400)
  if (slot > rack.capacity) return c.json({ error: `槽位超出货架每层容量（${rack.capacity}）` }, 400)
  // 事务：吊牌 + 操作日志 + 入库台账 原子写入
  await db.batch([
    db.insert(tagSeries).values({
      id,
      code,
      name,
      cardCount,
      departmentId: deptId,
      shopId,
      rackId,
      level,
      slot,
      emoji: body.emoji || '🏷️',
      imageUrl: body.imageUrl || '',
      stock: Number(body.stock) || 0,
      qrToken: body.qrToken || genId().replace(/-/g, '').slice(0, 12),
      // 电商预留字段（可选）
      platformCode: body.platformCode || null,
      stockStatus: body.stockStatus || '',
      stockQty: body.stockQty ?? null,
      syncStatus: body.syncStatus || '',
      lastSyncAt: body.lastSyncAt ?? null,
      createdAt: ts,
      updatedAt: ts,
    }),
    db.insert(operationLogs).values({
      id: genId(), userId: user.id, username: user.username, action: 'create', targetType: 'tag_series',
      targetId: id, targetCode: code,
      detail: JSON.stringify({ name, rackId, level, slot, stock: Number(body.stock) || 0 }),
      createdAt: ts,
    }),
    db.insert(stockMovements).values({
      id: genId(), type: 'inbound', tagSeriesId: id, code, quantity: 1,
      toLocation: JSON.stringify({ rackId, level, slot }),
      operator: user.username, operatorId: user.id, remark: '新增吊牌套（入库）', createdAt: ts,
    }),
  ])
  const row = await db.select().from(tagSeries).where(eq(tagSeries.id, id)).get()
  // v4.0：新建吊牌有初始库存 → 事件推送平台（后台执行）
  if (row && (row.stock || 0) > 0) {
    c.executionCtx.waitUntil(pushStock(db, row).catch(() => {}))
  }
  return c.json(row, 201)
})

app.put('/api/tag-series/:id', async (c) => {
  const user = c.get('user')
  const id = c.req.param('id')
  const body = await c.req.json()
  const db = createDb(c.env.DB)
  const old = await db.select().from(tagSeries).where(eq(tagSeries.id, id)).get()
  if (!old) return c.json({ error: 'Not found' }, 404)
  // ---- 部分更新：仅更新传入字段（3D 拖拽只传位置，不覆盖其他字段） ----
  const updates: Record<string, unknown> = { updatedAt: now() }
  const nextCode = body.code !== undefined ? String(body.code).trim() : old.code
  if (body.code !== undefined) {
    if (!nextCode) return c.json({ error: '系列编码不能为空' }, 400)
    if (nextCode.length > 500) return c.json({ error: '编码过长（≤500字）' }, 400)
    updates.code = nextCode
  }
  if (body.name !== undefined) {
    const n = String(body.name).trim()
    if (!n) return c.json({ error: '业务俗名不能为空' }, 400)
    if (n.length > 200) return c.json({ error: '俗名过长（≤200字）' }, 400)
    updates.name = n
  }
  if (body.cardCount !== undefined) updates.cardCount = Math.max(1, Math.min(100, Number(body.cardCount) || 2))
  if (body.stock !== undefined) updates.stock = Math.max(0, Number(body.stock) || 0)
  // 位置字段：传入时校验引用与范围
  const targetRackId = body.rackId !== undefined ? String(body.rackId).trim() : old.rackId
  const targetLevel = body.level !== undefined ? Math.max(1, Math.min(20, Number(body.level) || 1)) : old.level
  const targetSlot = body.slot !== undefined ? Math.max(1, Math.min(20, Number(body.slot) || 1)) : old.slot
  if (body.rackId !== undefined) updates.rackId = targetRackId
  if (body.level !== undefined) updates.level = targetLevel
  if (body.slot !== undefined) updates.slot = targetSlot
  if (body.departmentId !== undefined) {
    const deptOk = await db.select().from(departments).where(eq(departments.id, String(body.departmentId))).get()
    if (!deptOk) return c.json({ error: '所选部门不存在' }, 400)
    updates.departmentId = body.departmentId
  }
  if (body.shopId !== undefined) {
    const shopOk = await db.select().from(shops).where(eq(shops.id, String(body.shopId))).get()
    if (!shopOk) return c.json({ error: '所选小店不存在' }, 400)
    updates.shopId = body.shopId
  }
  if (body.rackId !== undefined || body.level !== undefined || body.slot !== undefined) {
    const rack = await db.select().from(racks).where(eq(racks.id, targetRackId)).get()
    if (!rack) return c.json({ error: '所选货架不存在' }, 400)
    if (targetLevel > rack.levels) return c.json({ error: `层数超出货架最大层数（${rack.levels}）` }, 400)
    if (targetSlot > rack.capacity) return c.json({ error: `槽位超出货架每层容量（${rack.capacity}）` }, 400)
  }
  if (body.emoji !== undefined) updates.emoji = body.emoji
  if (body.imageUrl !== undefined) updates.imageUrl = body.imageUrl
  // 电商预留字段（仅在传入时更新）
  if (body.platformCode !== undefined) updates.platformCode = body.platformCode
  if (body.stockStatus !== undefined) updates.stockStatus = body.stockStatus
  if (body.stockQty !== undefined) updates.stockQty = body.stockQty
  if (body.syncStatus !== undefined) updates.syncStatus = body.syncStatus
  if (body.lastSyncAt !== undefined) updates.lastSyncAt = body.lastSyncAt
  // 位置变化 → move 日志 + 调货台账；库存变化 → adjust 台账；其余 → update 日志（同一事务写入）
  const ts = now()
  const moved = old.rackId !== targetRackId || old.level !== targetLevel || old.slot !== targetSlot
  const newStock = updates.stock !== undefined ? Number(updates.stock) : Number(old.stock)
  const stockChanged = newStock !== Number(old.stock)
  const stmts = [
    db.update(tagSeries).set(updates).where(eq(tagSeries.id, id)),
    db.insert(operationLogs).values(moved ? {
      id: genId(), userId: user.id, username: user.username, action: 'move', targetType: 'tag_series',
      targetId: id, targetCode: nextCode,
      detail: JSON.stringify({
        from: { rackId: old.rackId, level: old.level, slot: old.slot },
        to: { rackId: targetRackId, level: targetLevel, slot: targetSlot },
      }),
      createdAt: ts,
    } : {
      id: genId(), userId: user.id, username: user.username, action: 'update', targetType: 'tag_series',
      targetId: id, targetCode: nextCode,
      detail: JSON.stringify({ code: nextCode, name: updates.name ?? old.name, cardCount: updates.cardCount ?? old.cardCount, stock: updates.stock ?? old.stock }),
      createdAt: ts,
    }),
    ...(moved ? [db.insert(stockMovements).values({
      id: genId(), type: 'transfer', tagSeriesId: id, code: nextCode, quantity: 1,
      fromLocation: JSON.stringify({ rackId: old.rackId, level: old.level, slot: old.slot }),
      toLocation: JSON.stringify({ rackId: targetRackId, level: targetLevel, slot: targetSlot }),
      operator: user.username, operatorId: user.id, createdAt: ts,
    })] : []),
    // v4.4：手动改库存也写台账，保证台账与实物库存始终一致（此前只写日志、台账会漏）
    ...(stockChanged ? [db.insert(stockMovements).values({
      id: genId(), type: 'adjust', tagSeriesId: id, code: nextCode, quantity: newStock - Number(old.stock),
      toLocation: JSON.stringify({ rackId: targetRackId, level: targetLevel, slot: targetSlot }),
      operator: user.username, operatorId: user.id,
      remark: `手动修改库存（${old.stock} → ${newStock}）`, createdAt: ts,
    })] : []),
  ]
  await db.batch(stmts as never)
  const row = await db.select().from(tagSeries).where(eq(tagSeries.id, id)).get()
  // v4.0：库存数量变更 → 事件推送平台（后台执行，不阻塞主请求）
  if (body.stock !== undefined && row && row.stock !== old.stock) {
    c.executionCtx.waitUntil(pushStock(db, row).catch(() => {}))
  }
  return c.json(row)
})

app.delete('/api/tag-series/:id', async (c) => {
  const user = c.get('user')
  const id = c.req.param('id')
  const db = createDb(c.env.DB)
  const old = await db.select().from(tagSeries).where(eq(tagSeries.id, id)).get()
  const ts = now()
  if (old) {
    // 事务：追加出库台账 + 删除吊牌（**保留历史台账**，台账无外键约束，删除后可继续溯源）
    await db.batch([
      db.insert(stockMovements).values({
        id: genId(), type: 'outbound', tagSeriesId: id, code: old.code, quantity: 1,
        fromLocation: JSON.stringify({ rackId: old.rackId, level: old.level, slot: old.slot }),
        operator: user.username, operatorId: user.id, remark: '删除吊牌套（出库）', createdAt: ts,
      }),
      db.insert(operationLogs).values({
        id: genId(), userId: user.id, username: user.username, action: 'delete', targetType: 'tag_series',
        targetId: id, targetCode: old.code, detail: JSON.stringify({ name: old.name, rackId: old.rackId, level: old.level, slot: old.slot }),
        createdAt: ts,
      }),
      db.delete(tagSeries).where(eq(tagSeries.id, id)),
    ])
  } else {
    await db.delete(tagSeries).where(eq(tagSeries.id, id))
  }
  return c.json({ success: true })
})

// ============ v4.0 电商库存同步（淘宝/拼多多/抖音） ============
// 平台列表（只读，登录即可；写操作 admin 由中间件强制）
app.get('/api/platforms', async (c) => {
  const db = createDb(c.env.DB)
  const configs = await loadPlatformConfigs(db)
  const tags = await db.select({ code: tagSeries.code, platformCode: tagSeries.platformCode }).from(tagSeries).all()
  return c.json(listAdapters().map(a => {
    const cfg = configs.find(x => x.platform === a.platform)
    return {
      platform: a.platform,
      name: cfg?.name || a.name,
      enabled: cfg?.enabled ?? false,
      hasKey: !!(cfg?.appKey && cfg?.appSecret),
      lastSyncAt: cfg?.lastSyncAt ?? null,
      mappedCount: countMapped(tags, a.platform),
    }
  }))
})

// 保存平台配置（admin）
app.post('/api/platforms/config', async (c) => {
  const user = c.get('user')
  if (user.role !== 'admin') return c.json({ error: '权限不足：仅管理员可配置' }, 403)
  const body = await c.req.json()
  const configs = (body.configs || []) as PlatformConfig[]
  for (const cfg of configs) {
    if (!['taobao', 'pdd', 'douyin'].includes(cfg.platform)) return c.json({ error: `未知平台：${cfg.platform}` }, 400)
    if (String(cfg.appKey || '').length > 200) return c.json({ error: 'appKey 过长' }, 400)
    if (String(cfg.appSecret || '').length > 500) return c.json({ error: 'appSecret 过长' }, 400)
  }
  const db = createDb(c.env.DB)
  const before = await loadPlatformConfigs(db)
  await savePlatformConfigs(db, configs)
  await logOp(db, {
    userId: user.id, username: user.username, action: 'update', targetType: 'platform_config',
    targetId: 'platform_configs', targetCode: 'platform_configs',
    detail: JSON.stringify({
      before: before.map(c => ({ platform: c.platform, enabled: c.enabled })),
      after: configs.map(c => ({ platform: c.platform, enabled: c.enabled, hasKey: !!c.appKey })),
    }),
  })
  return c.json({ success: true })
})

// 拉取平台库存 → 差异列表（admin；不落库，仅返回差异供人工确认）
app.post('/api/platforms/:platform/fetch', async (c) => {
  const user = c.get('user')
  if (user.role !== 'admin') return c.json({ error: '权限不足：仅管理员可同步' }, 403)
  const platform = c.req.param('platform')
  const db = createDb(c.env.DB)
  const configs = await loadPlatformConfigs(db)
  const cfg = configs.find(x => x.platform === platform)
  if (!cfg) return c.json({ error: `未知平台：${platform}` }, 400)
  if (!cfg.enabled) return c.json({ error: '该平台未启用，请先在配置中启用' }, 400)
  const tags = await db.select({
    id: tagSeries.id, code: tagSeries.code, name: tagSeries.name,
    platformCode: tagSeries.platformCode, stock: tagSeries.stock,
  }).from(tagSeries).all()
  const diffs = await fetchDiff(db, platform, cfg, tags)
  await logOp(db, {
    userId: user.id, username: user.username, action: 'sync_fetch', targetType: 'platform',
    targetCode: platform,
    detail: JSON.stringify({ total: diffs.length, unmatched: diffs.filter(d => d.matchType === 'unmatched').length }),
  })
  return c.json({ platform, diffs })
})

// 确认覆盖差异（admin）：平台库存回写系统吊牌 stock
app.post('/api/platforms/:platform/apply', async (c) => {
  const user = c.get('user')
  if (user.role !== 'admin') return c.json({ error: '权限不足：仅管理员可同步' }, 403)
  const platform = c.req.param('platform')
  const body = await c.req.json()
  const db = createDb(c.env.DB)
  const applied = await applyDiff(db, platform, { id: user.id, username: user.username }, body.items || [])
  return c.json({ success: true, applied })
})

// 手动推送全部已映射吊牌库存到平台（admin）
app.post('/api/platforms/:platform/push', async (c) => {
  const user = c.get('user')
  if (user.role !== 'admin') return c.json({ error: '权限不足：仅管理员可同步' }, 403)
  const platform = c.req.param('platform')
  const db = createDb(c.env.DB)
  const configs = await loadPlatformConfigs(db)
  const cfg = configs.find(x => x.platform === platform)
  if (!cfg) return c.json({ error: `未知平台：${platform}` }, 400)
  if (!cfg.enabled) return c.json({ error: '该平台未启用' }, 400)
  const result = await pushAllMapped(db, platform, cfg, { id: user.id, username: user.username })
  return c.json({ success: true, ...result })
})

// ============ v4.2 电商对接基建（迭代 A）============
// 授权管理 / 分平台库存对照 / 重试队列 / 同步历史
// 说明：OAuth 真实换取 token 逻辑待平台权限开通后补齐，当前提供接口契约 + UI 可视化

const PLATFORMS = ['taobao', 'pdd', 'douyin']

// 各平台授权接入要点（供前端可视化展示）
app.get('/api/platforms/oauth-guide', async (c) => {
  return c.json(Object.entries(OAUTH_GUIDE).map(([platform, g]) => ({ platform, ...g })))
})

// 授权列表（密钥/token 一律掩码返回）
app.get('/api/platforms/auth', async (c) => {
  const user = c.get('user')
  if (user.role !== 'admin') return c.json({ error: '权限不足：仅管理员可查看授权配置' }, 403)
  const db = createDb(c.env.DB)
  return c.json(await listAuth(db))
})

// 保存应用凭据（appKey/appSecret；secret 不回显，留空则保留原值）
app.post('/api/platforms/auth', async (c) => {
  const user = c.get('user')
  if (user.role !== 'admin') return c.json({ error: '权限不足：仅管理员可配置授权' }, 403)
  const body = await c.req.json()
  const platform = String(body.platform || '')
  if (!PLATFORMS.includes(platform)) return c.json({ error: `未知平台：${platform}` }, 400)
  if (String(body.appKey || '').length > 200) return c.json({ error: 'appKey 过长' }, 400)
  if (String(body.appSecret || '').length > 500) return c.json({ error: 'appSecret 过长' }, 400)
  const db = createDb(c.env.DB)
  const r = await saveCredentials(db, {
    platform: platform as 'taobao' | 'pdd' | 'douyin',
    appKey: body.appKey, appSecret: body.appSecret, shopId: body.shopId, shopName: body.shopName,
    user: { id: user.id, username: user.username },
  })
  return c.json({ success: true, ...r })
})

// 生成授权跳转地址（骨架：平台权限开通后实现回调换取 token）
app.post('/api/platforms/:platform/authorize', async (c) => {
  const user = c.get('user')
  if (user.role !== 'admin') return c.json({ error: '权限不足：仅管理员可授权' }, 403)
  const platform = c.req.param('platform')
  if (!PLATFORMS.includes(platform)) return c.json({ error: `未知平台：${platform}` }, 400)
  const db = createDb(c.env.DB)
  const auths = await listAuth(db)
  const a = auths.find(x => x.platform === platform)
  const origin = new URL(c.req.url).origin
  const state = genId()
  const r = buildAuthorizeUrl(
    platform as 'taobao' | 'pdd' | 'douyin',
    a?.appKey || '',
    `${origin}/api/platforms/${platform}/callback`,
    state,
  )
  await logOp(db, {
    userId: user.id, username: user.username, action: 'update', targetType: 'platform_auth',
    targetCode: platform, detail: JSON.stringify({ event: 'authorize_requested', supported: r.supported }),
  })
  return c.json(r)
})

// OAuth 回调（骨架）
app.get('/api/platforms/:platform/callback', async (c) => {
  const platform = c.req.param('platform')
  if (!PLATFORMS.includes(platform)) return c.json({ error: `未知平台：${platform}` }, 400)
  const db = createDb(c.env.DB)
  const r = await handleCallback(db, platform as 'taobao' | 'pdd' | 'douyin', c.req.query('code') || '')
  return c.json(r, r.ok ? 200 : 501)
})

// 分平台库存对照（实物库存 vs 各平台记录 + 缓冲值）
app.get('/api/platforms/:platform/stock', async (c) => {
  const platform = c.req.param('platform')
  if (!PLATFORMS.includes(platform)) return c.json({ error: `未知平台：${platform}` }, 400)
  const db = createDb(c.env.DB)
  const rows = await getPlatformStockView(db, platform)
  return c.json({
    platform,
    note: '实物库存为唯一权威；平台库存分平台记录；推送值 = 同SKU实物合计 - 缓冲值',
    rows,
  })
})

// 设置缓冲值（0 = 全量反映实物库存）
app.post('/api/platforms/:platform/buffer', async (c) => {
  const user = c.get('user')
  if (user.role !== 'admin') return c.json({ error: '权限不足：仅管理员可设置' }, 403)
  const platform = c.req.param('platform')
  if (!PLATFORMS.includes(platform)) return c.json({ error: `未知平台：${platform}` }, 400)
  const body = await c.req.json()
  const tagId = String(body.tagId || '')
  if (!tagId) return c.json({ error: '缺少 tagId' }, 400)
  const buffer = Number(body.buffer)
  if (!Number.isFinite(buffer) || buffer < 0 || buffer > 99999) return c.json({ error: '缓冲值非法（0~99999）' }, 400)
  const db = createDb(c.env.DB)
  const r = await setBuffer(db, tagId, platform, buffer)
  await logOp(db, {
    userId: user.id, username: user.username, action: 'update', targetType: 'platform_stock',
    targetId: tagId, targetCode: platform,
    detail: JSON.stringify({ buffer: r.buffer }), createdAt: now(),
  })
  return c.json({ success: true, ...r })
})

// 同步任务列表 + 统计
app.get('/api/platforms/jobs', async (c) => {
  const user = c.get('user')
  if (user.role !== 'admin') return c.json({ error: '权限不足：仅管理员可查看任务' }, 403)
  const db = createDb(c.env.DB)
  const status = c.req.query('status') || undefined
  const [jobs, stats] = await Promise.all([listJobs(db, status), jobStats(db)])
  return c.json({ stats, jobs })
})

// 执行到期的待处理任务（手动触发重试）
app.post('/api/platforms/jobs/run', async (c) => {
  const user = c.get('user')
  if (user.role !== 'admin') return c.json({ error: '权限不足：仅管理员可执行' }, 403)
  const db = createDb(c.env.DB)
  const r = await processPendingJobs(db, 20)
  return c.json({ ok: true, ...r })
})

// 手动重推单个任务
app.post('/api/platforms/jobs/:id/retry', async (c) => {
  const user = c.get('user')
  if (user.role !== 'admin') return c.json({ error: '权限不足：仅管理员可重推' }, 403)
  const db = createDb(c.env.DB)
  const r = await retryJob(db, c.req.param('id'), { id: user.id, username: user.username })
  return c.json({ success: true, ...r })
})

// 同步批次历史（对账追溯）
app.get('/api/platforms/batches', async (c) => {
  const user = c.get('user')
  if (user.role !== 'admin') return c.json({ error: '权限不足：仅管理员可查看' }, 403)
  const db = createDb(c.env.DB)
  const limit = Math.min(Math.max(Number(c.req.query('limit')) || 50, 1), 200)
  const rows = await db.select().from(syncBatches).orderBy(sql`created_at desc`).limit(limit).all()
  return c.json(rows)
})

// ============ v4.3 电商订单闭环（迭代 B）============
// 收单（Webhook / 手动拉单）→ FIFO 分配（按入库时间）→ 扣减库存 + 台账 + 推送平台 → 配货

// 设置 Webhook 共享密钥（admin；配置后平台回调必须携带 X-Webhook-Token）
app.post('/api/platforms/webhook-token', async (c) => {
  const user = c.get('user')
  if (user.role !== 'admin') return c.json({ error: '权限不足：仅管理员可设置' }, 403)
  const body = await c.req.json()
  const token = String(body.token || '').trim()
  const db = createDb(c.env.DB)
  await db.insert(settings).values({ key: 'platform_webhook_token', value: token, updatedAt: now() })
    .onConflictDoUpdate({ target: settings.key, set: { value: token, updatedAt: now() } })
  await logOp(db, {
    userId: user.id, username: user.username, action: 'update', targetType: 'settings',
    targetCode: 'platform_webhook_token', detail: JSON.stringify({ set: !!token }), createdAt: now(),
  })
  return c.json({ success: true, hasToken: !!token })
})

// 平台订单推送入口（Webhook）：平台服务器调用，幂等（同订单号重复推送直接忽略）
app.post('/api/platforms/:platform/webhook', async (c) => {
  const platform = c.req.param('platform')
  if (!PLATFORMS.includes(platform)) return c.json({ error: `未知平台：${platform}` }, 400)
  const db = createDb(c.env.DB)
  // 🔒 安全：Webhook 必须配置共享密钥后才能使用（未配置时直接拒绝，防止匿名伪造订单扣减真实库存）
  const secretRow = await db.select().from(settings).where(eq(settings.key, 'platform_webhook_token')).get()
  const expected = secretRow?.value || ''
  if (!expected) {
    return c.json({
      error: 'Webhook 未启用：请先在「电商库存同步 → 授权管理」设置 Webhook 密钥',
      code: 'WEBHOOK_NOT_CONFIGURED',
    }, 503)
  }
  const got = c.req.header('X-Webhook-Token') || ''
  if (got !== expected) return c.json({ error: 'Webhook 校验失败' }, 401)
  const body = await c.req.json()
  // 兼容常见报文：{ orderNo/platformOrderNo, items:[{sku, qty}] }
  const items = (body.items || body.orderItems || []).map((i: Record<string, unknown>) => ({
    sku: String(i.sku || i.platformCode || i.outerId || ''),
    title: String(i.title || ''),
    qty: Number(i.qty || i.quantity || 1) || 1,
  })).filter((i: { sku: string }) => i.sku)
  if (!items.length) return c.json({ error: '订单无有效明细（items 为空）' }, 400)
  const r = await receiveOrder(db, platform, {
    platformOrderNo: String(body.platformOrderNo || body.orderNo || body.tid || ''),
    shopId: body.shopId ? String(body.shopId) : '',
    buyerNick: body.buyerNick ? String(body.buyerNick) : '',
    buyerRemark: String(body.buyerRemark || body.buyer_message || ''),
    payAmount: body.payAmount != null ? Number(body.payAmount) : undefined,
    paidAt: body.paidAt ? Number(body.paidAt) : undefined,
    items,
    raw: body,
  })
  if (r.duplicated) return c.json({ ok: true, duplicated: true, orderId: r.orderId })
  // 自动 FIFO 分配（收单即扣减，缩短超卖窗口）
  const alloc = await allocateOrder(db, r.orderId, null)
  return c.json({ ok: true, duplicated: false, orderId: r.orderId, allocated: alloc.allocatedQty, shortage: alloc.shortage })
})

// 手动/定时拉单（admin）：调用平台适配器拉取待发货订单 → 落库 → 自动分配
app.post('/api/platforms/:platform/orders/fetch', async (c) => {
  const user = c.get('user')
  if (user.role !== 'admin') return c.json({ error: '权限不足：仅管理员可拉单' }, 403)
  const platform = c.req.param('platform')
  if (!PLATFORMS.includes(platform)) return c.json({ error: `未知平台：${platform}` }, 400)
  const db = createDb(c.env.DB)
  const configs = await loadPlatformConfigs(db)
  const cfg = configs.find(x => x.platform === platform)
  if (!cfg) return c.json({ error: `未知平台：${platform}` }, 400)
  if (!cfg.enabled) return c.json({ error: '该平台未启用，请先在配置中启用' }, 400)
  const adapter = getAdapter(platform)
  if (!adapter?.fetchOrders) return c.json({ error: '该平台适配器未实现订单拉取' }, 501)
  const tags = await db.select({ code: tagSeries.code, platformCode: tagSeries.platformCode }).from(tagSeries).all()
  const skus = tags.map(t => (t.platformCode && !t.platformCode.startsWith('{') ? t.platformCode : t.code))
  let orders: Awaited<ReturnType<NonNullable<typeof adapter.fetchOrders>>>
  try {
    orders = await adapter.fetchOrders(cfg, { skus })
  } catch (e) {
    return c.json({ error: '拉单失败：' + (e instanceof Error ? e.message : String(e)) }, 502)
  }
  const results: { orderNo: string; orderId: string; duplicated: boolean; allocated: number; shortage: boolean }[] = []
  for (const o of orders) {
    const r = await receiveOrder(db, platform, {
      platformOrderNo: o.platformOrderNo, buyerNick: o.buyerNick, buyerRemark: o.buyerRemark,
      payAmount: o.payAmount, paidAt: o.paidAt, items: o.items, raw: o,
    }, { operator: user.username, operatorId: user.id })
    if (r.duplicated) {
      results.push({ orderNo: o.platformOrderNo, orderId: r.orderId, duplicated: true, allocated: 0, shortage: false })
      continue
    }
    const alloc = await allocateOrder(db, r.orderId, { id: user.id, username: user.username })
    results.push({
      orderNo: o.platformOrderNo, orderId: r.orderId, duplicated: false,
      allocated: alloc.allocatedQty, shortage: alloc.shortage,
    })
  }
  return c.json({ platform, fetched: orders.length, results })
})

// 订单列表（管理员与配货员均可查看）
app.get('/api/orders', async (c) => {
  const db = createDb(c.env.DB)
  const rows = await listOrders(db, {
    status: c.req.query('status') || undefined,
    platform: c.req.query('platform') || undefined,
    limit: Number(c.req.query('limit') || 100),
  })
  return c.json(rows)
})

// 待配货清单（配货员视角，含 FIFO 分配到的货位）
app.get('/api/orders/picking', async (c) => {
  const db = createDb(c.env.DB)
  return c.json(await pickingList(db))
})

// 订单详情（含明细与分配货位）
app.get('/api/orders/:id', async (c) => {
  const db = createDb(c.env.DB)
  const d = await getOrderDetail(db, c.req.param('id'))
  if (!d) return c.json({ error: '订单不存在' }, 404)
  return c.json(d)
})

// 分配 / 重新分配（admin）：按入库时间 FIFO 扣减
app.post('/api/orders/:id/allocate', async (c) => {
  const user = c.get('user')
  if (user.role !== 'admin') return c.json({ error: '权限不足：仅管理员可分配' }, 403)
  const db = createDb(c.env.DB)
  try {
    const r = await allocateOrder(db, c.req.param('id'), { id: user.id, username: user.username })
    return c.json({ success: true, ...r })
  } catch (e) {
    return c.json({ error: e instanceof Error ? e.message : String(e) }, 400)
  }
})

// 标记配货完成
app.post('/api/orders/:id/pick', async (c) => {
  const user = c.get('user')
  const db = createDb(c.env.DB)
  try {
    const r = await markPicked(db, c.req.param('id'), { id: user.id, username: user.username })
    return c.json({ success: true, ...r })
  } catch (e) {
    return c.json({ error: e instanceof Error ? e.message : String(e) }, 400)
  }
})

// 取消订单（admin）：已分配部分回滚库存并推送平台
app.post('/api/orders/:id/cancel', async (c) => {
  const user = c.get('user')
  if (user.role !== 'admin') return c.json({ error: '权限不足：仅管理员可取消' }, 403)
  const db = createDb(c.env.DB)
  try {
    const r = await cancelOrder(db, c.req.param('id'), { id: user.id, username: user.username })
    return c.json({ success: true, ...r })
  } catch (e) {
    return c.json({ error: e instanceof Error ? e.message : String(e) }, 400)
  }
})

// ============ 电商平台接入预留（stub 兼容增强） ============
// 库存检测反馈：电商平台接入后由平台侧回调/同步；升级为真实联动（覆盖本地库存 + 台账 + 日志）
app.post('/api/tag-series/:id/stock-sync', async (c) => {
  const user = c.get('user')
  const id = c.req.param('id')
  const body = await c.req.json()
  const db = createDb(c.env.DB)
  const row = await db.select().from(tagSeries).where(eq(tagSeries.id, id)).get()
  if (!row) return c.json({ error: 'Not found' }, 404)
  // 平台侧同步：写入预留字段 + 覆盖本地库存（平台为准）
  if (body.platformCode !== undefined) {
    await db.update(tagSeries).set({ platformCode: body.platformCode, updatedAt: now() }).where(eq(tagSeries.id, id))
  }
  if (body.stockQty !== undefined) {
    await applyDiff(db, body.platform || 'platform', { id: user.id, username: user.username }, [
      { tagId: id, qty: body.stockQty, status: body.stockStatus || (Number(body.stockQty) > 0 ? 'in_stock' : 'out_of_stock') },
    ])
  }
  const updated = await db.select().from(tagSeries).where(eq(tagSeries.id, id)).get()
  return c.json({
    reserved: true,
    message: '电商平台库存同步（单条）',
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

// ============ v2.0 操作日志 ============
app.get('/api/logs', async (c) => {
  const db = createDb(c.env.DB)
  const limit = Math.min(Math.max(Number(c.req.query('limit')) || 100, 1), 500)
  const rows = await db.select().from(operationLogs).orderBy(sql`created_at desc`).limit(limit).all()
  return c.json(rows)
})

// ============ v2.0 库存台账 ============
app.get('/api/movements', async (c) => {
  const db = createDb(c.env.DB)
  const limit = Math.min(Math.max(Number(c.req.query('limit')) || 100, 1), 500)
  const rows = await db.select().from(stockMovements).orderBy(sql`created_at desc`).limit(limit).all()
  return c.json(rows)
})

// ============ v2.0 数据看板 ============
app.get('/api/dashboard', async (c) => {
  const db = createDb(c.env.DB)
  const threshold = Math.max(1, Number(c.req.query('threshold') || 5))
  const tags = await db.select({
    id: tagSeries.id, code: tagSeries.code, name: tagSeries.name,
    departmentId: tagSeries.departmentId, shopId: tagSeries.shopId,
    rackId: tagSeries.rackId, level: tagSeries.level, slot: tagSeries.slot,
    status: tagSeries.status,
    stock: tagSeries.stock,   // v4.4：缺货/总库存按 stock 统计，必须带出该字段（否则全按 0 计）
    departmentName: departments.name, shopName: shops.name,
  })
    .from(tagSeries)
    .leftJoin(departments, eq(tagSeries.departmentId, departments.id))
    .leftJoin(shops, eq(tagSeries.shopId, shops.id))
    .all()

  const total = tags.length
  const inStock = tags.filter(t => t.status === 'in_stock').length
  // v4.4：缺货改为按「库存为 0」统计。
  // 此前用 status 判断，而 status 表示「物理是否在货架上」（仅删除/出库时变更），
  // 导致看板"缺货"长期恒为 0；库存与在架状态是两个独立概念，缺货应以库存为准。
  const outOfStock = tags.filter(t => (Number(t.stock) || 0) <= 0).length
  const totalStock = tags.reduce((s, t) => s + (Number(t.stock) || 0), 0)

  // 部门分组
  const deptMap = new Map<string, { name: string; count: number }>()
  tags.forEach(t => {
    const key = t.departmentName || '未分组'
    if (!deptMap.has(key)) deptMap.set(key, { name: key, count: 0 })
    deptMap.get(key)!.count++
  })

  // 小店分组
  const shopMap = new Map<string, { name: string; dept: string; count: number }>()
  tags.forEach(t => {
    const key = t.shopName || '未分组'
    if (!shopMap.has(key)) shopMap.set(key, { name: key, dept: t.departmentName || '', count: 0 })
    shopMap.get(key)!.count++
  })

  // 库存预警：货架占用率低于阈值（空槽位过多）或按店维度统计
  const racksAll = await db.select().from(racks).all()
  const rackWarnings = racksAll.map(rack => {
    const rackTags = tags.filter(t => t.rackId === rack.id)
    const totalSlots = rack.levels * rack.capacity
    const used = rackTags.filter(t => t.status === 'in_stock').length
    const emptySlots = totalSlots - used
    return {
      rackId: rack.id,
      rackName: rack.name,
      used,
      total: totalSlots,
      empty: emptySlots,
      warn: emptySlots >= threshold,
    }
  }).filter(r => r.warn)

  return c.json({
    totalTags: total,
    inStock,
    outOfStock,
    totalStock,
    departments: [...deptMap.values()].sort((a, b) => b.count - a.count),
    shops: [...shopMap.values()].sort((a, b) => b.count - a.count),
    rackWarnings,
    threshold,
  })
})

// ============ v2.0 快捷筛选 ============
app.get('/api/filters', async (c) => {
  const user = c.get('user')
  const db = createDb(c.env.DB)
  const rows = await db.select().from(quickFilters)
    .where(and(eq(quickFilters.createdBy, user.id), sql`1=1`))
    .orderBy(quickFilters.createdAt)
    .all()
  return c.json(rows)
})

app.post('/api/filters', async (c) => {
  const user = c.get('user')
  const body = await c.req.json()
  const db = createDb(c.env.DB)
  const id = genId()
  await db.insert(quickFilters).values({
    id,
    name: body.name,
    filters: JSON.stringify(body.filters || {}),
    createdBy: user.id,
    createdAt: now(),
  })
  const row = await db.select().from(quickFilters).where(eq(quickFilters.id, id)).get()
  return c.json(row, 201)
})

app.delete('/api/filters/:id', async (c) => {
  const user = c.get('user')
  const id = c.req.param('id')
  const db = createDb(c.env.DB)
  const row = await db.select().from(quickFilters).where(eq(quickFilters.id, id)).get()
  if (!row) return c.json({ error: '筛选不存在' }, 404)
  // 权限：只能删自己创建的快捷筛选（管理员可删任意）
  if (row.createdBy && row.createdBy !== user.id && user.role !== 'admin') {
    return c.json({ error: '权限不足：只能删除自己创建的筛选' }, 403)
  }
  await db.delete(quickFilters).where(eq(quickFilters.id, id))
  return c.json({ success: true })
})

// ============ v3.1 3D 仓库配置（仓库尺寸/货物尺寸，存 settings 表） ============
app.get('/api/warehouse-config', async (c) => {
  const db = createDb(c.env.DB)
  const get = async (key: string, def: number) => {
    const s = await db.select().from(settings).where(eq(settings.key, key)).get()
    return s ? Number(s.value) : def
  }
  return c.json({
    width: await get('warehouse_width', 90),
    depth: await get('warehouse_depth', 60),
    boxW: await get('box_w', 1.5),
    boxH: await get('box_h', 0.6),
    boxD: await get('box_d', 1.5),
    levelH: await get('box_level_h', 1.8),
  })
})

app.post('/api/warehouse-config', async (c) => {
  const user = c.get('user')
  if (user.role !== 'admin') return c.json({ error: '权限不足：仅管理员可配置' }, 403)
  const body = await c.req.json()
  const db = createDb(c.env.DB)
  const set = async (key: string, val: unknown) => {
    await db.insert(settings).values({ key, value: String(val), updatedAt: now() })
      .onConflictDoUpdate({ target: settings.key, set: { value: String(val), updatedAt: now() } })
  }
  if (body.width != null) await set('warehouse_width', body.width)
  if (body.depth != null) await set('warehouse_depth', body.depth)
  if (body.boxW != null) await set('box_w', body.boxW)
  if (body.boxH != null) await set('box_h', body.boxH)
  if (body.boxD != null) await set('box_d', body.boxD)
  if (body.levelH != null) await set('box_level_h', body.levelH)
  await logOp(db, {
    userId: user.id, username: user.username, action: 'update', targetType: 'rack',
    detail: JSON.stringify({ config: body }),
  })
  return c.json({ success: true })
})

// ============ v3.1 3D 布局快照（存 settings 表，可保存多套布局方案） ============
app.get('/api/snapshots', async (c) => {
  const db = createDb(c.env.DB)
  const s = await db.select().from(settings).where(eq(settings.key, 'snapshots')).get()
  try { return c.json(s ? JSON.parse(s.value) : []) } catch { return c.json([]) }
})

app.post('/api/snapshots', async (c) => {
  const user = c.get('user')
  if (user.role !== 'admin') return c.json({ error: '权限不足：仅管理员可操作' }, 403)
  const body = await c.req.json()
  const db = createDb(c.env.DB)
  const s = await db.select().from(settings).where(eq(settings.key, 'snapshots')).get()
  let list: any[] = []
  try { list = s ? JSON.parse(s.value) : [] } catch { list = [] }
  const name = String(body.name || '').trim().slice(0, 50) || `方案 ${list.length + 1}`
  const item = {
    id: genId().replace(/-/g, '').slice(0, 10),
    name,
    data: body.data || {},
    createdAt: now(),
  }
  list.unshift(item)
  await db.insert(settings).values({ key: 'snapshots', value: JSON.stringify(list), updatedAt: now() })
    .onConflictDoUpdate({ target: settings.key, set: { value: JSON.stringify(list), updatedAt: now() } })
  // 日志：布局快照保存
  await logOp(db, {
    userId: user.id, username: user.username, action: 'snapshot', targetType: 'snapshot',
    targetId: item.id, targetCode: name,
    detail: JSON.stringify({ racks: (body.data?.racks || []).length, config: body.data?.config || {} }), createdAt: now(),
  })
  return c.json(item, 201)
})

app.delete('/api/snapshots/:id', async (c) => {
  const user = c.get('user')
  if (user.role !== 'admin') return c.json({ error: '权限不足：仅管理员可操作' }, 403)
  const id = c.req.param('id')
  const db = createDb(c.env.DB)
  const s = await db.select().from(settings).where(eq(settings.key, 'snapshots')).get()
  let list: any[] = []
  try { list = s ? JSON.parse(s.value) : [] } catch { list = [] }
  const target = list.find(x => x.id === id)
  list = list.filter(x => x.id !== id)
  await db.insert(settings).values({ key: 'snapshots', value: JSON.stringify(list), updatedAt: now() })
    .onConflictDoUpdate({ target: settings.key, set: { value: JSON.stringify(list), updatedAt: now() } })
  // 日志：删除快照
  if (target) {
    await logOp(db, {
      userId: user.id, username: user.username, action: 'delete', targetType: 'snapshot',
      targetId: id, targetCode: target.name || id, detail: JSON.stringify({ name: target.name }), createdAt: now(),
    })
  }
  return c.json({ success: true })
})

// ============ v2.0 批量导出（CSV） ============
function csvEscape(v: string | number | null | undefined) {
  if (v == null) return ''
  const s = String(v)
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

app.get('/api/export/:type', async (c) => {
  const user = c.get('user')
  if (user.role !== 'admin') return c.json({ error: '权限不足：仅管理员可导出' }, 403)
  const type = c.req.param('type')
  const db = createDb(c.env.DB)
  let header = ''
  let rows: (string | number | null | undefined)[][] = []

  if (type === 'tag-series') {
    header = '编码,俗名,套张数,部门,小店,货架,层,槽位,占位图,图片URL\n'
    const tags = await db.select({
      id: tagSeries.id, code: tagSeries.code, name: tagSeries.name, cardCount: tagSeries.cardCount,
      level: tagSeries.level, slot: tagSeries.slot, emoji: tagSeries.emoji, imageUrl: tagSeries.imageUrl,
      departmentName: departments.name, shopName: shops.name, rackName: racks.name,
    })
      .from(tagSeries)
      .leftJoin(departments, eq(tagSeries.departmentId, departments.id))
      .leftJoin(shops, eq(tagSeries.shopId, shops.id))
      .leftJoin(racks, eq(tagSeries.rackId, racks.id))
      .all()
    rows = tags.map(t => [t.code, t.name, t.cardCount, t.departmentName || '', t.shopName || '', t.rackName || '', t.level, t.slot, t.emoji || '', t.imageUrl || ''])
  } else if (type === 'departments') {
    header = '部门\n'
    const list = await db.select().from(departments).orderBy(departments.name).all()
    rows = list.map(d => [d.name])
  } else if (type === 'shops') {
    header = '部门,小店\n'
    const list = await db.select({
      name: shops.name, departmentName: departments.name,
    })
      .from(shops)
      .leftJoin(departments, eq(shops.departmentId, departments.id))
      .orderBy(shops.name)
      .all()
    rows = list.map(s => [s.departmentName || '', s.name])
  } else if (type === 'racks') {
    header = '货架名称,层数,每层套数\n'
    const list = await db.select().from(racks).orderBy(racks.name).all()
    rows = list.map(r => [r.name, r.levels, r.capacity])
  } else {
    return c.json({ error: '未知导出类型' }, 400)
  }

  const csv = header + rows.map(r => r.map(csvEscape).join(',')).join('\n')
  const filename = `${type}-${new Date().toISOString().slice(0, 10)}.csv`
  // 日志：分类型导出
  await logOp(db, {
    userId: user.id, username: user.username, action: 'export', targetType: type,
    targetCode: type, detail: JSON.stringify({ rows: rows.length }), createdAt: now(),
  })
  return new Response('\uFEFF' + csv, {
    headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${filename}"` },
  })
})

// ============ v2.2 单 CSV 导出（含 type，按 部门→小店→货架→吊牌 顺序） ============
// 统一表头：type,部门,小店,货架名称,货架层数,每层套数,编码,俗名,套张数,层,槽位,占位图,图片URL,预留
const SINGLE_CSV_HEADER = 'type,部门,小店,货架名称,货架层数,每层套数,编码,俗名,套张数,层,槽位,占位图,图片URL,预留'

app.get('/api/export', async (c) => {
  const user = c.get('user')
  if (user.role !== 'admin') return c.json({ error: '权限不足：仅管理员可导出' }, 403)
  const db = createDb(c.env.DB)
  const lines: string[] = []

  // 1. 部门
  const depts = await db.select().from(departments).orderBy(departments.name).all()
  for (const d of depts) lines.push(`department,${csvEscape(d.name)},,,,,,,,,,,,`)

  // 2. 小店
  const shopList = await db.select({ name: shops.name, departmentName: departments.name })
    .from(shops).leftJoin(departments, eq(shops.departmentId, departments.id)).orderBy(shops.name).all()
  for (const s of shopList) lines.push(`shop,${csvEscape(s.departmentName || '')},${csvEscape(s.name)},,,,,,,,,,,`)

  // 3. 货架
  const rackList = await db.select().from(racks).orderBy(racks.name).all()
  for (const r of rackList) lines.push(`shelf,,,${csvEscape(r.name)},${r.levels},${r.capacity},,,,,,,,`)

  // 4. 吊牌（多值编码/俗名保留分号）
  const tagList = await db.select({
    code: tagSeries.code, name: tagSeries.name, cardCount: tagSeries.cardCount,
    level: tagSeries.level, slot: tagSeries.slot, emoji: tagSeries.emoji, imageUrl: tagSeries.imageUrl,
    departmentName: departments.name, shopName: shops.name, rackName: racks.name,
  })
    .from(tagSeries)
    .leftJoin(departments, eq(tagSeries.departmentId, departments.id))
    .leftJoin(shops, eq(tagSeries.shopId, shops.id))
    .leftJoin(racks, eq(tagSeries.rackId, racks.id))
    .orderBy(tagSeries.code)
    .all()
  for (const t of tagList) {
    lines.push(`tag,${csvEscape(t.departmentName || '')},${csvEscape(t.shopName || '')},${csvEscape(t.rackName || '')},,,${csvEscape(t.code)},${csvEscape(t.name)},${t.cardCount},${t.level},${t.slot},${csvEscape(t.emoji || '')},${csvEscape(t.imageUrl || '')},`)
  }

  const csv = SINGLE_CSV_HEADER + '\n' + lines.join('\n')
  // 日志：导出全部数据
  await logOp(db, {
    userId: user.id, username: user.username, action: 'export', targetType: 'all',
    targetCode: 'csv', detail: JSON.stringify({ lines: lines.length, types: ['department', 'shop', 'shelf', 'tag'] }), createdAt: now(),
  })
  return new Response('\uFEFF' + csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="box-wms-all-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  })
})

// ============ v2.0 批量导入 ============
app.post('/api/import/:type', async (c) => {
  const user = c.get('user')
  if (user.role !== 'admin') return c.json({ error: '权限不足：仅管理员可导入' }, 403)
  const type = c.req.param('type')
  const body = await c.req.json() // { rows: string[][] }
  const rows = Array.isArray(body.rows) ? body.rows : []
  const db = createDb(c.env.DB)
  const ts = now()
  let success = 0
  let skipped = 0
  const errors: string[] = []

  if (type === 'departments') {
    for (const r of rows) {
      const name = (r[0] || '').trim()
      if (!name) { errors.push(`部门名称为空：${JSON.stringify(r)}`); continue }
      const dup = await db.select().from(departments).where(eq(departments.name, name)).get()
      if (dup) { skipped++; errors.push(`部门「${name}」已存在，跳过`); continue }
      await db.insert(departments).values({ id: genId(), name, createdAt: ts, updatedAt: ts })
      success++
    }
  } else if (type === 'shops') {
    for (const r of rows) {
      const deptName = (r[0] || '').trim()
      const name = (r[1] || '').trim()
      if (!deptName || !name) { errors.push(`部门/小店名称为空：${JSON.stringify(r)}`); continue }
      const dept = await db.select().from(departments).where(eq(departments.name, deptName)).get()
      if (!dept) { errors.push(`部门「${deptName}」不存在，跳过小店「${name}」`); continue }
      const dup = await db.select().from(shops).where(and(eq(shops.name, name), eq(shops.departmentId, dept.id))).get()
      if (dup) { skipped++; errors.push(`小店「${name}」已存在，跳过`); continue }
      await db.insert(shops).values({ id: genId(), departmentId: dept.id, name, createdAt: ts, updatedAt: ts })
      success++
    }
  } else if (type === 'racks') {
    for (const r of rows) {
      const name = (r[0] || '').trim()
      if (!name) { errors.push(`货架名称为空：${JSON.stringify(r)}`); continue }
      const dup = await db.select().from(racks).where(eq(racks.name, name)).get()
      if (dup) { skipped++; errors.push(`货架「${name}」已存在，跳过`); continue }
      await db.insert(racks).values({
        id: genId(), name,
        levels: Number(r[1]) || 5,
        capacity: Number(r[2]) || 4,
        createdAt: ts, updatedAt: ts,
      })
      success++
    }
  } else if (type === 'tag-series') {
    for (const r of rows) {
      const code = (r[0] || '').trim()
      const name = (r[1] || '').trim()
      if (!code || !name) { errors.push(`编码/俗名为空：${JSON.stringify(r)}`); continue }
      // 分号解析（保留原样，检索时按 ; 拆分）
      const dup = await db.select().from(tagSeries).where(eq(tagSeries.code, code)).get()
      if (dup) { skipped++; errors.push(`吊牌编码「${code}」已存在，跳过`); continue }
      const deptName = (r[3] || '').trim()
      const shopName = (r[4] || '').trim()
      const rackName = (r[5] || '').trim()
      const dept = deptName ? await db.select().from(departments).where(eq(departments.name, deptName)).get() : null
      const shop = shopName ? await db.select().from(shops).where(and(eq(shops.name, shopName), dept ? eq(shops.departmentId, dept.id) : sql`1=1`)).get() : null
      const rack = rackName ? await db.select().from(racks).where(eq(racks.name, rackName)).get() : null
      if (!dept || !shop || !rack) {
        errors.push(`吊牌「${code}」：部门/小店/货架未匹配（${deptName}/${shopName}/${rackName}），跳过`)
        continue
      }
      await db.insert(tagSeries).values({
        id: genId(), code, name,
        cardCount: Number(r[2]) || 2,
        departmentId: dept.id, shopId: shop.id, rackId: rack.id,
        level: Number(r[6]) || 1, slot: Number(r[7]) || 1,
        emoji: (r[8] || '').trim() || '🏷️', imageUrl: (r[9] || '').trim(),
        qrToken: genId().replace(/-/g, '').slice(0, 12),
        createdAt: ts, updatedAt: ts,
      })
      await logOp(db, {
        userId: user.id, username: user.username, action: 'import', targetType: 'tag_series',
        targetCode: code, detail: JSON.stringify({ via: 'csv', name }),
      })
      success++
    }
  } else {
    return c.json({ error: '未知导入类型' }, 400)
  }

  await logOp(db, {
    userId: user.id, username: user.username, action: 'import', targetType: type,
    detail: JSON.stringify({ success, skipped, errors: errors.slice(0, 20) }),
  })
  return c.json({ success, skipped, errors: errors.slice(0, 50), totalErrors: errors.length })
})

// ============ v2.2 单 CSV 导入（type 区分，按 部门→小店→货架→吊牌 顺序处理） ============
app.post('/api/import', async (c) => {
  const user = c.get('user')
  if (user.role !== 'admin') return c.json({ error: '权限不足：仅管理员可导入' }, 403)
  const body = await c.req.json() // { rows: string[][] }
  const db = createDb(c.env.DB)
  const ts = now()

  // 按 type 分组（预留列不处理，仅校验列数）
  const groups: Record<string, string[][]> = { department: [], shop: [], shelf: [], tag: [] }
  let unknown = 0
  for (const r of body.rows || []) {
    const type = String(r[0] || '').trim().toLowerCase()
    if (groups[type]) groups[type].push(r)
    else unknown++
  }

  const result = (name: string) => ({ name, success: 0, skipped: 0, errors: [] as string[] })
  const departmentR = result('部门')
  const shopR = result('小店')
  const shelfR = result('货架')
  const tagR = result('吊牌')

  // 1. 部门
  for (const r of groups.department) {
    const name = String(r[1] || '').trim()
    if (!name) { departmentR.errors.push(`部门名称为空：${JSON.stringify(r)}`); continue }
    if (name.length > 50) { departmentR.errors.push(`部门「${name}」名称过长，跳过`); continue }
    const dup = await db.select().from(departments).where(eq(departments.name, name)).get()
    if (dup) { departmentR.skipped++; departmentR.errors.push(`部门「${name}」已存在，跳过`); continue }
    await db.insert(departments).values({ id: genId(), name, createdAt: ts, updatedAt: ts })
    departmentR.success++
  }

  // 2. 小店（依赖部门）
  for (const r of groups.shop) {
    const deptName = String(r[1] || '').trim()
    const name = String(r[2] || '').trim()
    if (!deptName || !name) { shopR.errors.push(`部门/小店名称为空：${JSON.stringify(r)}`); continue }
    if (deptName.length > 50 || name.length > 50) { shopR.errors.push(`小店「${name}」名称过长，跳过`); continue }
    const dept = await db.select().from(departments).where(eq(departments.name, deptName)).get()
    if (!dept) { shopR.errors.push(`部门「${deptName}」不存在，跳过小店「${name}」`); continue }
    const dup = await db.select().from(shops).where(and(eq(shops.name, name), eq(shops.departmentId, dept.id))).get()
    if (dup) { shopR.skipped++; shopR.errors.push(`小店「${name}」已存在，跳过`); continue }
    await db.insert(shops).values({ id: genId(), departmentId: dept.id, name, createdAt: ts, updatedAt: ts })
    shopR.success++
  }

  // 3. 货架
  for (const r of groups.shelf) {
    const name = String(r[3] || '').trim()
    if (!name) { shelfR.errors.push(`货架名称为空：${JSON.stringify(r)}`); continue }
    if (name.length > 50) { shelfR.errors.push(`货架「${name}」名称过长，跳过`); continue }
    const dup = await db.select().from(racks).where(eq(racks.name, name)).get()
    if (dup) { shelfR.skipped++; shelfR.errors.push(`货架「${name}」已存在，跳过`); continue }
    await db.insert(racks).values({
      id: genId(), name,
      levels: Math.max(1, Math.min(20, Number(r[4]) || 5)),
      capacity: Math.max(1, Math.min(20, Number(r[5]) || 4)),
      createdAt: ts, updatedAt: ts,
    })
    shelfR.success++
  }

  // 4. 吊牌（依赖部门/小店/货架；多值编码/俗名保留分号）
  for (const r of groups.tag) {
    const code = String(r[6] || '').trim()
    const name = String(r[7] || '').trim()
    if (!code || !name) { tagR.errors.push(`编码/俗名为空：${JSON.stringify(r)}`); continue }
    if (code.length > 500 || name.length > 200) { tagR.errors.push(`吊牌「${code}」编码/俗名过长，跳过`); continue }
    const dup = await db.select().from(tagSeries).where(eq(tagSeries.code, code)).get()
    if (dup) { tagR.skipped++; tagR.errors.push(`吊牌编码「${code}」已存在，跳过`); continue }
    const deptName = String(r[1] || '').trim()
    const shopName = String(r[2] || '').trim()
    const rackName = String(r[3] || '').trim()
    const dept = deptName ? await db.select().from(departments).where(eq(departments.name, deptName)).get() : null
    const shop = shopName ? await db.select().from(shops).where(and(eq(shops.name, shopName), dept ? eq(shops.departmentId, dept.id) : sql`1=1`)).get() : null
    const rack = rackName ? await db.select().from(racks).where(eq(racks.name, rackName)).get() : null
    if (!dept || !shop || !rack) {
      tagR.errors.push(`吊牌「${code}」：部门/小店/货架未匹配（${deptName}/${shopName}/${rackName}），跳过`)
      continue
    }
    await db.insert(tagSeries).values({
      id: genId(), code, name,
      cardCount: Number(r[8]) || 2,
      departmentId: dept.id, shopId: shop.id, rackId: rack.id,
      level: Number(r[9]) || 1, slot: Number(r[10]) || 1,
      emoji: String(r[11] || '').trim() || '🏷️',
      imageUrl: String(r[12] || '').trim(),
      qrToken: genId().replace(/-/g, '').slice(0, 12),
      createdAt: ts, updatedAt: ts,
    })
    tagR.success++
  }

  const all = [departmentR, shopR, shelfR, tagR]
  const totalSuccess = all.reduce((s, x) => s + x.success, 0)
  const totalSkipped = all.reduce((s, x) => s + x.skipped, 0)
  const totalErrors = all.reduce((s, x) => s + x.errors.length, 0) + unknown

  await logOp(db, {
    userId: user.id, username: user.username, action: 'import', targetType: 'all',
    detail: JSON.stringify({ success: totalSuccess, skipped: totalSkipped, unknown, results: all.map(r => ({ name: r.name, success: r.success, skipped: r.skipped })) }),
  })

  return c.json({
    total: totalSuccess + totalSkipped + totalErrors,
    success: totalSuccess,
    skipped: totalSkipped,
    unknown,
    results: all,
    errors: all.flatMap(r => r.errors).slice(0, 50),
    totalErrors,
  })
})

// ============ v2.0 盘点 ============
app.get('/api/stocktakes', async (c) => {
  const db = createDb(c.env.DB)
  const rows = await db.select().from(stocktakes).orderBy(sql`created_at desc`).limit(100).all()
  return c.json(rows)
})

// 生成盘点单：基于当前在架/出库吊牌
app.post('/api/stocktakes', async (c) => {
  const user = c.get('user')
  if (user.role !== 'admin') return c.json({ error: '权限不足：仅管理员可盘点' }, 403)
  const body = await c.req.json()
  const db = createDb(c.env.DB)
  const id = genId()
  const ts = now()
  await db.insert(stocktakes).values({
    id,
    name: body.name || `盘点 ${new Date().toISOString().slice(0, 10)}`,
    status: 'in_progress',
    createdBy: user.username,
    createdAt: ts,
  })
  const tags = await db.select({
    id: tagSeries.id, code: tagSeries.code, name: tagSeries.name,
    rackId: tagSeries.rackId, level: tagSeries.level, slot: tagSeries.slot,
    status: tagSeries.status,
  }).from(tagSeries).all()
  for (const t of tags) {
    await db.insert(stocktakeItems).values({
      id: genId(),
      stocktakeId: id,
      tagSeriesId: t.id,
      code: t.code,
      name: t.name,
      location: t.status === 'in_stock' ? JSON.stringify({ rackId: t.rackId, level: t.level, slot: t.slot }) : null,
      systemQty: t.status === 'in_stock' ? 1 : 0,
      actualQty: null,
      diff: null,
    })
  }
  return c.json({ id, name: body.name || '', itemCount: tags.length }, 201)
})

app.get('/api/stocktakes/:id', async (c) => {
  const id = c.req.param('id')
  const db = createDb(c.env.DB)
  const st = await db.select().from(stocktakes).where(eq(stocktakes.id, id)).get()
  if (!st) return c.json({ error: 'Not found' }, 404)
  const items = await db.select().from(stocktakeItems).where(eq(stocktakeItems.stocktakeId, id)).all()
  return c.json({ ...st, items })
})

// 录入实物数量（批量）
app.put('/api/stocktakes/:id/items', async (c) => {
  const user = c.get('user')
  if (user.role !== 'admin') return c.json({ error: '权限不足：仅管理员可操作' }, 403)
  const id = c.req.param('id')
  const body = await c.req.json() // { records: [{ itemId, actualQty }] }
  const db = createDb(c.env.DB)
  for (const rec of body.records || []) {
    const item = await db.select().from(stocktakeItems).where(eq(stocktakeItems.id, rec.itemId)).get()
    if (!item) continue
    const actual = Number(rec.actualQty) || 0
    await db.update(stocktakeItems).set({
      actualQty: actual,
      diff: actual - item.systemQty,
    }).where(eq(stocktakeItems.id, item.id))
  }
  await logOp(db, {
    userId: user.id, username: user.username, action: 'stocktake', targetType: 'stocktake',
    targetId: id, detail: JSON.stringify({ records: (body.records || []).length }),
  })
  return c.json({ success: true })
})

// 完成盘点：生成盈亏汇总
app.post('/api/stocktakes/:id/complete', async (c) => {
  const user = c.get('user')
  if (user.role !== 'admin') return c.json({ error: '权限不足：仅管理员可操作' }, 403)
  const id = c.req.param('id')
  const db = createDb(c.env.DB)
  const st = await db.select().from(stocktakes).where(eq(stocktakes.id, id)).get()
  if (!st) return c.json({ error: 'Not found' }, 404)
  const items = await db.select().from(stocktakeItems).where(eq(stocktakeItems.stocktakeId, id)).all()
  const notCounted = items.filter(i => i.actualQty == null)
  const diffRows = items.filter(i => i.actualQty != null && i.diff !== 0)
  const summary = {
    total: items.length,
    counted: items.filter(i => i.actualQty != null).length,
    notCounted: notCounted.length,
    profitLoss: diffRows.map(i => ({ code: i.code, name: i.name, systemQty: i.systemQty, actualQty: i.actualQty, diff: i.diff })),
  }
  await db.update(stocktakes).set({ status: 'completed', completedAt: now() }).where(eq(stocktakes.id, id))
  await logOp(db, {
    userId: user.id, username: user.username, action: 'stocktake', targetType: 'stocktake',
    targetId: id, detail: JSON.stringify({ status: 'completed', ...summary }),
  })
  return c.json(summary)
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
