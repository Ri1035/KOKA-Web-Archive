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
  // v3.1 系统库存数量（吊牌套 stock）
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
  token?: string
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

// ============ v4.2 电商对接基建类型（迭代 A） ============

// 平台授权状态（密钥/token 均掩码返回，明文不出服务端）
export interface PlatformAuthView {
  platform: PlatformId
  name: string
  shopId: string
  shopName: string
  appKey: string
  appSecretMasked: string
  hasSecret: boolean
  accessTokenMasked: string
  hasToken: boolean
  status: string // unauthorized / authorized / expired / revoked
  expiresAt: number | null
  lastRefreshAt: number | null
  updatedAt: number | null
}

// 各平台 OAuth 接入要点（可视化展示）
export interface OauthGuideItem {
  platform: PlatformId
  authorizeUrl: string
  docs: string
  steps: string[]
}

export interface AuthorizeResult {
  supported: boolean
  url: string | null
  note: string
  docs?: string
  steps?: string[]
}

// 分平台库存对照行（实物 vs 平台）
export interface PlatformStockRow {
  tagId: string
  code: string
  name: string
  rackName: string | null
  localStock: number
  sku: string
  skuTotal: number
  buffer: number
  platformQty: number | null
  syncStatus: string
  lastSyncedAt: number | null
  lastError: string | null
}

// 同步任务（重试队列）
export interface SyncJob {
  id: string
  platform: string
  jobType: string
  platformCode: string | null
  tagId: string | null
  status: string // pending / running / success / failed
  attempts: number
  maxAttempts: number
  lastError: string | null
  nextRetryAt: number | null
  createdAt: number
  updatedAt: number
}

export interface SyncJobStats {
  pending: number
  failed: number
  success: number
}

// 同步批次历史
export interface SyncBatch {
  id: string
  platform: string
  action: string // fetch / apply / push
  totalCount: number
  successCount: number
  failedCount: number
  detail: string | null
  operator: string | null
  createdAt: number
}

// ============ v4.3 平台订单闭环类型（迭代 B） ============

export interface OrderSkuLine {
  sku: string
  qty: number
  allocQty: number
  allocStatus: string // pending / allocated / shortage / cancelled
}

export interface PlatformOrder {
  id: string
  platform: string
  platformOrderNo: string
  status: string // pending / allocated / shortage / picked / cancelled
  buyerNick: string
  buyerRemark: string
  totalQty: number
  allocatedQty: number
  payAmount: number | null
  receivedAt: number
  allocatedAt: number | null
  pickedAt: number | null
  itemCount: number
  shortageCount: number
  skus: OrderSkuLine[]
}

// FIFO 分配片段（具体到货架/层/槽位）
export interface OrderAllocPiece {
  tagId: string
  code: string
  name: string
  rackName: string | null
  level: number
  slot: number
  qty: number
  inboundAt: number
}

export interface OrderItemDetail {
  id: string
  sku: string
  title: string
  qty: number
  allocQty: number
  allocStatus: string
  pieces: OrderAllocPiece[]
}

export interface PlatformOrderDetail {
  id: string
  platform: string
  platformOrderNo: string
  status: string
  buyerNick: string
  buyerRemark: string
  totalQty: number
  allocatedQty: number
  payAmount: number | null
  receivedAt: number
  allocatedAt: number | null
  pickedAt: number | null
  items: OrderItemDetail[]
}

export interface PickingRow {
  orderId: string
  platform: string
  platformOrderNo: string
  status: string
  buyerRemark: string
  sku: string
  qty: number
  allocQty: number
  allocStatus: string
  pieces: OrderAllocPiece[]
}

export interface FetchOrdersResult {
  platform: string
  fetched: number
  results: { orderNo: string; orderId: string; duplicated: boolean; allocated: number; shortage: boolean }[]
}

// v4.4 用户管理
export interface ManagedUser {
  id: string
  username: string
  displayName: string
  role: 'admin' | 'picker'
  createdAt: number
  updatedAt: number
}

export interface DashboardData {
  totalTags: number
  inStock: number
  outOfStock: number
  totalStock?: number   // v4.4：总库存件数（实物库存合计）
  departments: { name: string; count: number }[]
  shops: { name: string; dept: string; count: number }[]
  rackWarnings: { rackId: string; rackName: string; used: number; total: number; empty: number; warn: boolean }[]
  threshold: number
}
