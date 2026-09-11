import { sqliteTable, text, integer, real, index, uniqueIndex } from 'drizzle-orm/sqlite-core'

export const warehouses = sqliteTable('warehouses', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  code: text('code').notNull().unique(),
  address: text('address'),
  createdAt: integer('created_at').notNull().default(0),
  updatedAt: integer('updated_at').notNull().default(0),
})

export const locations = sqliteTable('locations', {
  id: text('id').primaryKey(),
  warehouseId: text('warehouse_id').notNull().references(() => warehouses.id),
  code: text('code').notNull(),
  zone: text('zone'),
  shelf: text('shelf'),
  level: text('level'),
  position: text('position'),
  capacity: integer('capacity').default(0),
  createdAt: integer('created_at').notNull().default(0),
  updatedAt: integer('updated_at').notNull().default(0),
})

export const products = sqliteTable('products', {
  id: text('id').primaryKey(),
  sku: text('sku').notNull().unique(),
  name: text('name').notNull(),
  barcode: text('barcode'),
  category: text('category'),
  unit: text('unit').default('个'),
  spec: text('spec'),
  imageUrl: text('image_url'),
  createdAt: integer('created_at').notNull().default(0),
  updatedAt: integer('updated_at').notNull().default(0),
})

export const inventory = sqliteTable('inventory', {
  id: text('id').primaryKey(),
  productId: text('product_id').notNull().references(() => products.id),
  locationId: text('location_id').notNull().references(() => locations.id),
  warehouseId: text('warehouse_id').notNull().references(() => warehouses.id),
  quantity: integer('quantity').notNull().default(0),
  batchNo: text('batch_no'),
  status: text('status').notNull().default('available'),
  createdAt: integer('created_at').notNull().default(0),
  updatedAt: integer('updated_at').notNull().default(0),
})

export const inboundOrders = sqliteTable('inbound_orders', {
  id: text('id').primaryKey(),
  orderNo: text('order_no').notNull().unique(),
  warehouseId: text('warehouse_id').notNull().references(() => warehouses.id),
  productId: text('product_id').notNull().references(() => products.id),
  quantity: integer('quantity').notNull(),
  locationId: text('location_id').references(() => locations.id),
  status: text('status').notNull().default('pending'),
  operator: text('operator'),
  remark: text('remark'),
  createdAt: integer('created_at').notNull().default(0),
  updatedAt: integer('updated_at').notNull().default(0),
})

export const outboundOrders = sqliteTable('outbound_orders', {
  id: text('id').primaryKey(),
  orderNo: text('order_no').notNull().unique(),
  warehouseId: text('warehouse_id').notNull().references(() => warehouses.id),
  productId: text('product_id').notNull().references(() => products.id),
  quantity: integer('quantity').notNull(),
  locationId: text('location_id').references(() => locations.id),
  status: text('status').notNull().default('pending'),
  operator: text('operator'),
  remark: text('remark'),
  createdAt: integer('created_at').notNull().default(0),
  updatedAt: integer('updated_at').notNull().default(0),
})

// ============ 吊牌货架（仓库找货） ============

// 业务层级：部门 → 小店 → 货架

// 部门
export const departments = sqliteTable('departments', {
  id: text('id').primaryKey(),
  name: text('name').notNull().unique(),
  createdAt: integer('created_at').notNull().default(0),
  updatedAt: integer('updated_at').notNull().default(0),
})

// 小店：隶属于部门
export const shops = sqliteTable('shops', {
  id: text('id').primaryKey(),
  departmentId: text('department_id').notNull().references(() => departments.id),
  name: text('name').notNull(),
  createdAt: integer('created_at').notNull().default(0),
  updatedAt: integer('updated_at').notNull().default(0),
})

// 货架：多组货架组成，每架可配层数与每层套数；多个小店可共用（通过 rack_shops 关联）
// v3.1：x/z/width/depth 为 3D 地图坐标与尺寸（数据与仓库找货同源同步）
// v3.2：coordsSet 标记坐标是否已设置（0=未设置，3D 加载时自动排布；1=已保存）
export const racks = sqliteTable('racks', {
  id: text('id').primaryKey(),
  name: text('name').notNull().unique(),
  levels: integer('levels').notNull().default(5),
  capacity: integer('capacity').notNull().default(4),
  x: real('x').notNull().default(0),      // 3D X 坐标
  z: real('z').notNull().default(0),      // 3D Z 坐标
  width: real('width'),                    // 3D 宽度（沿 X；空则按槽位数自动计算）
  depth: real('depth'),                    // 3D 深度（沿 Z）
  coordsSet: integer('coords_set').notNull().default(0), // 3D 坐标是否已设置
  createdAt: integer('created_at').notNull().default(0),
  updatedAt: integer('updated_at').notNull().default(0),
})

// 货架-小店共用关系（多对多）
export const rackShops = sqliteTable('rack_shops', {
  id: text('id').primaryKey(),
  rackId: text('rack_id').notNull().references(() => racks.id),
  shopId: text('shop_id').notNull().references(() => shops.id),
  createdAt: integer('created_at').notNull().default(0),
})

// 吊牌系列：一套 = 一个系列，常规 2 张，少数 1/3/4 张；归属于某部门下的小店
// 末尾字段为电商平台接入预留（库存检测反馈）+ v2.0 二维码/状态
export const tagSeries = sqliteTable('tag_series', {
  id: text('id').primaryKey(),
  code: text('code').notNull().unique(),
  name: text('name').notNull(),
  cardCount: integer('card_count').notNull().default(2),
  departmentId: text('department_id').notNull().references(() => departments.id),
  shopId: text('shop_id').notNull().references(() => shops.id),
  rackId: text('rack_id').notNull().references(() => racks.id),
  level: integer('level').notNull(),
  slot: integer('slot').notNull(),
  emoji: text('emoji').default('🏷️'),
  imageUrl: text('image_url'),
  // v2.0：二维码定位 token + 库存状态
  qrToken: text('qr_token').unique(),
  status: text('status').notNull().default('in_stock'), // in_stock（在架）/ out_of_stock（已出库）
  stock: integer('stock').notNull().default(0),        // v3.1 系统库存数量（吊牌套 stock 字段）
  // ==== 电商平台预留字段 ====
  platformCode: text('platform_code'),          // 电商平台商品编码（预留）
  stockStatus: text('stock_status').default(''), // 平台库存状态：in_stock / out_of_stock / unknown
  stockQty: integer('stock_qty'),                // 平台库存数量（预留）
  syncStatus: text('sync_status').default(''),   // 同步状态：pending / synced / failed
  lastSyncAt: integer('last_sync_at'),           // 最后同步时间（毫秒）
  createdAt: integer('created_at').notNull().default(0),
  updatedAt: integer('updated_at').notNull().default(0),
})

// ============ v2.0：权限 / 台账 / 盘点 ============

// 用户：RBAC 角色（admin 管理员 / picker 配货员）
export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  username: text('username').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  displayName: text('display_name').notNull(),
  role: text('role').notNull().default('picker'),
  sessionToken: text('session_token'),
  createdAt: integer('created_at').notNull().default(0),
  updatedAt: integer('updated_at').notNull().default(0),
})

// 操作日志：新增/编辑/删除/移动/出入库/导入导出等自动记录
export const operationLogs = sqliteTable('operation_logs', {
  id: text('id').primaryKey(),
  userId: text('user_id'),
  username: text('username').notNull().default('system'),
  action: text('action').notNull(), // create/update/delete/move/inbound/outbound/transfer/import/export/login/stocktake
  targetType: text('target_type').notNull(), // tag_series/rack/department/shop/stocktake
  targetId: text('target_id'),
  targetCode: text('target_code'),
  detail: text('detail'), // JSON 变更内容
  createdAt: integer('created_at').notNull().default(0),
})

// 库存台账：入库 / 出库 / 调货 / 调整
// tagSeriesId 为普通文本（吊牌删除后仍保留台账追溯，code 留存）
export const stockMovements = sqliteTable('stock_movements', {
  id: text('id').primaryKey(),
  type: text('type').notNull(), // inbound / outbound / transfer / adjust
  tagSeriesId: text('tag_series_id').notNull(),
  code: text('code').notNull(),
  quantity: integer('quantity').notNull().default(1),
  fromLocation: text('from_location'), // JSON {rackId, level, slot}
  toLocation: text('to_location'),     // JSON {rackId, level, slot}
  operator: text('operator').notNull().default('system'),
  operatorId: text('operator_id'),
  remark: text('remark'),
  createdAt: integer('created_at').notNull().default(0),
})

// 盘点单
export const stocktakes = sqliteTable('stocktakes', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  status: text('status').notNull().default('draft'), // draft / in_progress / completed
  createdBy: text('created_by'),
  createdAt: integer('created_at').notNull().default(0),
  completedAt: integer('completed_at'),
})

// 盘点明细
export const stocktakeItems = sqliteTable('stocktake_items', {
  id: text('id').primaryKey(),
  stocktakeId: text('stocktake_id').notNull().references(() => stocktakes.id),
  tagSeriesId: text('tag_series_id').notNull(),
  code: text('code').notNull(),
  name: text('name').notNull(),
  location: text('location'), // JSON {rackId, level, slot}，null=已出库
  systemQty: integer('system_qty').notNull().default(0), // 系统数量：在架 1 / 出库 0
  actualQty: integer('actual_qty'), // 实物数量，null=未录入
  diff: integer('diff'), // 盈亏 = actual - system
  remark: text('remark'),
})

// 快捷筛选：保存常用筛选条件
export const quickFilters = sqliteTable('quick_filters', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  filters: text('filters').notNull(), // JSON {search, dept, shop}
  createdBy: text('created_by'),
  createdAt: integer('created_at').notNull().default(0),
})

// 系统设置（key-value）：账号登录开关等
export const settings = sqliteTable('settings', {
  key: text('key').primaryKey(),
  value: text('value'),
  updatedAt: integer('updated_at').notNull().default(0),
})

// ============ v4.2 电商平台对接基建（迭代 A） ============

// 平台库存分表：实物库存共享（tag_series.stock 为唯一权威），
// 每个平台各自记录一条库存（分平台独立），推送值 = max(0, 实物 - buffer)
export const tagPlatformStock = sqliteTable('tag_platform_stock', {
  id: text('id').primaryKey(),
  tagId: text('tag_id').notNull().references(() => tagSeries.id),
  platform: text('platform').notNull(),               // taobao / pdd / douyin
  shopId: text('shop_id'),                            // 平台店铺（多店铺预留）
  platformCode: text('platform_code'),                // 该平台商品/SKU 编码
  qty: integer('qty').notNull().default(0),           // 最近一次推送到平台的库存
  buffer: integer('buffer').notNull().default(0),     // 安全缓冲：推送值 = max(0, 实物 - buffer)
  syncStatus: text('sync_status').default(''),        // pending / synced / failed
  lastSyncedAt: integer('last_synced_at'),
  lastError: text('last_error'),
  createdAt: integer('created_at').notNull().default(0),
  updatedAt: integer('updated_at').notNull().default(0),
}, (t) => [
  uniqueIndex('uniq_tag_platform_shop').on(t.tagId, t.platform, t.shopId),
])

// 平台授权（OAuth token 管理）：appSecret/accessToken 仅服务端使用，接口一律掩码返回
export const platformAuth = sqliteTable('platform_auth', {
  id: text('id').primaryKey(),
  platform: text('platform').notNull(),
  shopId: text('shop_id'),
  shopName: text('shop_name'),
  appKey: text('app_key'),
  appSecret: text('app_secret'),                      // 服务端存储，不返回前端
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  expiresAt: integer('expires_at'),
  status: text('status').notNull().default('unauthorized'), // unauthorized/authorized/expired/revoked
  lastRefreshAt: integer('last_refresh_at'),
  createdAt: integer('created_at').notNull().default(0),
  updatedAt: integer('updated_at').notNull().default(0),
}, (t) => [
  uniqueIndex('uniq_auth_platform_shop').on(t.platform, t.shopId),
])

// 同步任务队列：推送/拉取失败自动重试（指数退避），解决 fire-and-forget 丢事件
export const syncJobs = sqliteTable('sync_jobs', {
  id: text('id').primaryKey(),
  platform: text('platform').notNull(),
  jobType: text('job_type').notNull(),                // push_stock / fetch_inventory / fetch_orders
  tagId: text('tag_id'),
  platformCode: text('platform_code'),
  payload: text('payload'),                           // JSON 附加数据
  status: text('status').notNull().default('pending'), // pending / running / success / failed
  attempts: integer('attempts').notNull().default(0),
  maxAttempts: integer('max_attempts').notNull().default(5),
  lastError: text('last_error'),
  nextRetryAt: integer('next_retry_at'),
  createdAt: integer('created_at').notNull().default(0),
  updatedAt: integer('updated_at').notNull().default(0),
}, (t) => [
  index('idx_sync_jobs_status').on(t.status),
  index('idx_sync_jobs_platform').on(t.platform),
])

// 同步批次历史：每次拉取/覆盖/推送的记录，供对账与追溯
export const syncBatches = sqliteTable('sync_batches', {
  id: text('id').primaryKey(),
  platform: text('platform').notNull(),
  action: text('action').notNull(),                   // fetch / apply / push
  totalCount: integer('total_count').notNull().default(0),
  successCount: integer('success_count').notNull().default(0),
  failedCount: integer('failed_count').notNull().default(0),
  detail: text('detail'),                             // JSON 摘要
  operator: text('operator'),
  operatorId: text('operator_id'),
  createdAt: integer('created_at').notNull().default(0),
})

// ============ v4.3 电商订单闭环（迭代 B） ============

// 平台订单：Webhook 收单 / 手动拉单落库，(platform, platform_order_no) 唯一保证幂等
export const platformOrders = sqliteTable('platform_orders', {
  id: text('id').primaryKey(),
  platform: text('platform').notNull(),               // taobao / pdd / douyin
  shopId: text('shop_id'),
  platformOrderNo: text('platform_order_no').notNull(), // 平台订单号
  // pending 待分配 / allocated 已分配 / shortage 缺货待处理 / picked 已配货 / cancelled 已取消
  status: text('status').notNull().default('pending'),
  buyerNick: text('buyer_nick'),
  buyerRemark: text('buyer_remark'),
  totalQty: integer('total_qty').notNull().default(0),
  allocatedQty: integer('allocated_qty').notNull().default(0),
  payAmount: real('pay_amount'),
  paidAt: integer('paid_at'),
  rawPayload: text('raw_payload'),                    // 平台原始报文（排查用）
  receivedAt: integer('received_at').notNull().default(0),
  allocatedAt: integer('allocated_at'),
  pickedAt: integer('picked_at'),
  operator: text('operator'),
  createdAt: integer('created_at').notNull().default(0),
  updatedAt: integer('updated_at').notNull().default(0),
}, (t) => [
  uniqueIndex('uniq_platform_order').on(t.platform, t.platformOrderNo),
  index('idx_orders_status').on(t.status),
])

// 订单明细：每行一个平台 SKU；FIFO 分配结果（含货位）写入 alloc_detail
export const platformOrderItems = sqliteTable('platform_order_items', {
  id: text('id').primaryKey(),
  orderId: text('order_id').notNull().references(() => platformOrders.id),
  sku: text('sku').notNull(),                         // 平台 SKU / 商家编码
  title: text('title'),
  qty: integer('qty').notNull().default(1),           // 下单数量
  allocQty: integer('alloc_qty').notNull().default(0),// 实际分配数量
  allocStatus: text('alloc_status').notNull().default('pending'), // pending / allocated / shortage
  allocDetail: text('alloc_detail'),                  // JSON [{tagId, code, rackName, level, slot, qty, inboundAt}]
  createdAt: integer('created_at').notNull().default(0),
}, (t) => [
  index('idx_order_items_order').on(t.orderId),
])
