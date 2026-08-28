export interface Warehouse {
  id: string
  name: string
  code: string
  address: string
  createdAt: number
  updatedAt: number
}

export interface Location {
  id: string
  warehouseId: string
  code: string
  zone: string
  shelf: string
  level: string
  position: string
  capacity: number
  createdAt: number
  updatedAt: number
}

export interface Product {
  id: string
  sku: string
  name: string
  barcode: string
  category: string
  unit: string
  spec: string
  imageUrl: string
  createdAt: number
  updatedAt: number
}

export interface InventoryItem {
  id: string
  productId: string
  locationId: string
  warehouseId: string
  quantity: number
  batchNo: string
  status: string
  productName: string
  productSku: string
  locationCode: string
  warehouseName: string
}

export interface InboundOrder {
  id: string
  orderNo: string
  warehouseId: string
  productId: string
  quantity: number
  locationId: string | null
  status: string
  operator: string
  remark: string
  createdAt: number
  productName: string
  productSku: string
  warehouseName: string
  locationCode: string
}

export interface OutboundOrder {
  id: string
  orderNo: string
  warehouseId: string
  productId: string
  quantity: number
  locationId: string | null
  status: string
  operator: string
  remark: string
  createdAt: number
  productName: string
  productSku: string
  warehouseName: string
  locationCode: string
}

export interface Stats {
  warehouses: number
  products: number
  inventoryRecords: number
  totalQuantity: number
  pendingInbound: number
  pendingOutbound: number
}

// ============ 吊牌货架（仓库找货） ============

export interface Department {
  id: string
  name: string
  createdAt: number
  updatedAt: number
}

export interface Shop {
  id: string
  departmentId: string
  name: string
  createdAt: number
  updatedAt: number
  departmentName?: string
}

export interface RackShop {
  id: string
  shopId: string
  name?: string
  departmentId?: string
  departmentName?: string
}

export interface Rack {
  id: string
  name: string
  levels: number
  capacity: number
  shops?: RackShop[]
  createdAt: number
  updatedAt: number
}

export interface TagSeries {
  id: string
  code: string
  name: string
  cardCount: number
  departmentId: string
  shopId: string
  rackId: string
  level: number
  slot: number
  emoji: string
  imageUrl: string | null
  // v2.0 二维码/库存状态
  qrToken?: string | null
  status?: string
  // v3.1 系统库存数量（周转箱 stock）
  stock?: number
  // 电商平台预留字段
  platformCode?: string | null
  stockStatus?: string
  stockQty?: number | null
  syncStatus?: string
  lastSyncAt?: number | null
  createdAt: number
  updatedAt: number
  rackName?: string
  rackCapacity?: number
  departmentName?: string
  shopName?: string
}

// ============ v2.0 类型 ============

export interface User {
  id: string
  username: string
  displayName: string
  role: 'admin' | 'picker'
}

export interface OperationLog {
  id: string
  userId: string | null
  username: string
  action: string
  targetType: string
  targetId: string | null
  targetCode: string | null
  detail: string | null
  createdAt: number
}

export interface StockMovement {
  id: string
  type: string
  tagSeriesId: string
  code: string
  quantity: number
  fromLocation: string | null
  toLocation: string | null
  operator: string
  operatorId: string | null
  remark: string | null
  createdAt: number
}

export interface Stocktake {
  id: string
  name: string
  status: string
  createdBy: string | null
  createdAt: number
  completedAt: number | null
}

export interface QuickFilter {
  id: string
  name: string
  filters: string
  createdBy: string | null
  createdAt: number
}

// ============ v4.0 电商库存同步类型 ============
export type PlatformId = 'taobao' | 'pdd' | 'douyin'

export interface PlatformInfo {
  platform: PlatformId
  name: string
  enabled: boolean
  hasKey: boolean
  lastSyncAt: number | null
  mappedCount: number
}

export interface PlatformConfig {
  platform: PlatformId
  enabled: boolean
  name: string
  appKey: string
  appSecret: string
  lastSyncAt: number | null
}

export interface SyncDiffItem {
  tagId: string
  code: string
  name: string
  platformCode: string
  platformQty: number
  platformStatus: string
  localStock: number
  diff: number
  matchType: 'platformCode' | 'code' | 'unmatched'
}

export interface DashboardData {
  totalTags: number
  inStock: number
  outOfStock: number
  departments: { name: string; count: number }[]
  shops: { name: string; dept: string; count: number }[]
  rackWarnings: { rackId: string; rackName: string; used: number; total: number; empty: number; warn: boolean }[]
  threshold: number
}
