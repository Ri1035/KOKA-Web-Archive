import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'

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
export const racks = sqliteTable('racks', {
  id: text('id').primaryKey(),
  name: text('name').notNull().unique(),
  levels: integer('levels').notNull().default(5),
  capacity: integer('capacity').notNull().default(4),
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
// 末尾 5 个字段为电商平台接入预留（库存检测反馈）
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
  // ==== 电商平台预留字段 ====
  platformCode: text('platform_code'),          // 电商平台商品编码（预留）
  stockStatus: text('stock_status').default(''), // 平台库存状态：in_stock / out_of_stock / unknown
  stockQty: integer('stock_qty'),                // 平台库存数量（预留）
  syncStatus: text('sync_status').default(''),   // 同步状态：pending / synced / failed
  lastSyncAt: integer('last_sync_at'),           // 最后同步时间（毫秒）
  createdAt: integer('created_at').notNull().default(0),
  updatedAt: integer('updated_at').notNull().default(0),
})
