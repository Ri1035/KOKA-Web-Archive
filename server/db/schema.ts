import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core'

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
  stock: integer('stock').notNull().default(0),        // v3.1 系统库存数量（周转箱 stock 字段）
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
