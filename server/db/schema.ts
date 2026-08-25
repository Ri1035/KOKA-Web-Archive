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
