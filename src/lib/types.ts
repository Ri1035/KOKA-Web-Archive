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
