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
