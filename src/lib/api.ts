import type { Warehouse, Location, Product, InventoryItem, InboundOrder, OutboundOrder, Stats, Rack, TagSeries, Department, Shop, RackShop } from './types'

const BASE = '/api'

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${url}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options?.headers },
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }))
    throw new Error(err.error || `HTTP ${res.status}`)
  }
  return res.json()
}

export const api = {
  // Warehouses
  getWarehouses: () => request<Warehouse[]>('/warehouses'),
  createWarehouse: (data: Partial<Warehouse>) =>
    request<Warehouse>('/warehouses', { method: 'POST', body: JSON.stringify(data) }),
  updateWarehouse: (id: string, data: Partial<Warehouse>) =>
    request<Warehouse>(`/warehouses/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteWarehouse: (id: string) =>
    request<{ success: boolean }>(`/warehouses/${id}`, { method: 'DELETE' }),

  // Locations
  getLocations: (warehouseId?: string) =>
    request<Location[]>(`/locations${warehouseId ? `?warehouseId=${warehouseId}` : ''}`),
  createLocation: (data: Partial<Location>) =>
    request<Location>('/locations', { method: 'POST', body: JSON.stringify(data) }),
  updateLocation: (id: string, data: Partial<Location>) =>
    request<Location>(`/locations/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteLocation: (id: string) =>
    request<{ success: boolean }>(`/locations/${id}`, { method: 'DELETE' }),

  // Products
  getProducts: (keyword?: string) =>
    request<Product[]>(`/products${keyword ? `?keyword=${encodeURIComponent(keyword)}` : ''}`),
  createProduct: (data: Partial<Product>) =>
    request<Product>('/products', { method: 'POST', body: JSON.stringify(data) }),
  updateProduct: (id: string, data: Partial<Product>) =>
    request<Product>(`/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteProduct: (id: string) =>
    request<{ success: boolean }>(`/products/${id}`, { method: 'DELETE' }),

  // Inventory
  getInventory: (warehouseId?: string, productId?: string) => {
    const params = new URLSearchParams()
    if (warehouseId) params.set('warehouseId', warehouseId)
    if (productId) params.set('productId', productId)
    const q = params.toString()
    return request<InventoryItem[]>(`/inventory${q ? `?${q}` : ''}`)
  },

  // Inbound
  getInbound: () => request<InboundOrder[]>('/inbound'),
  createInbound: (data: { warehouseId: string; productId: string; quantity: number; locationId?: string; operator?: string; remark?: string; complete?: boolean }) =>
    request<InboundOrder>('/inbound', { method: 'POST', body: JSON.stringify(data) }),
  completeInbound: (id: string, locationId: string) =>
    request<{ success: boolean }>(`/inbound/${id}/complete`, { method: 'PUT', body: JSON.stringify({ locationId }) }),

  // Outbound
  getOutbound: () => request<OutboundOrder[]>('/outbound'),
  createOutbound: (data: { warehouseId: string; productId: string; quantity: number; locationId?: string; operator?: string; remark?: string }) =>
    request<{ id: string; orderNo: string }>('/outbound', { method: 'POST', body: JSON.stringify(data) }),
  pickOutbound: (id: string, locationId: string) =>
    request<{ success: boolean }>(`/outbound/${id}/pick`, { method: 'PUT', body: JSON.stringify({ locationId }) }),

  // Stats
  getStats: () => request<Stats>('/stats'),

  // Departments（部门）
  getDepartments: () => request<Department[]>('/departments'),
  createDepartment: (name: string) =>
    request<Department>('/departments', { method: 'POST', body: JSON.stringify({ name }) }),
  deleteDepartment: (id: string) =>
    request<{ success: boolean }>(`/departments/${id}`, { method: 'DELETE' }),

  // Shops（小店）
  getShops: (departmentId?: string) =>
    request<Shop[]>(`/shops${departmentId ? `?departmentId=${departmentId}` : ''}`),
  createShop: (data: { departmentId: string; name: string }) =>
    request<Shop>('/shops', { method: 'POST', body: JSON.stringify(data) }),
  deleteShop: (id: string) =>
    request<{ success: boolean }>(`/shops/${id}`, { method: 'DELETE' }),

  // Racks（货架）
  getRacks: () => request<Rack[]>('/racks'),
  createRack: (data: { name: string; levels?: number; capacity?: number; shopIds?: string[] }) =>
    request<Rack>('/racks', { method: 'POST', body: JSON.stringify(data) }),
  updateRack: (id: string, data: { name?: string; levels?: number; capacity?: number; shopIds?: string[] }) =>
    request<Rack>(`/racks/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteRack: (id: string) =>
    request<{ success: boolean }>(`/racks/${id}`, { method: 'DELETE' }),
  getRackShops: (id: string) => request<RackShop[]>(`/racks/${id}/shops`),
  setRackShops: (id: string, shopIds: string[]) =>
    request<{ success: boolean }>(`/racks/${id}/shops`, { method: 'PUT', body: JSON.stringify({ shopIds }) }),

  // Tag Series（吊牌系列）
  getTagSeries: () => request<TagSeries[]>('/tag-series'),
  createTagSeries: (data: Partial<TagSeries>) =>
    request<TagSeries>('/tag-series', { method: 'POST', body: JSON.stringify(data) }),
  updateTagSeries: (id: string, data: Partial<TagSeries>) =>
    request<TagSeries>(`/tag-series/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteTagSeries: (id: string) =>
    request<{ success: boolean }>(`/tag-series/${id}`, { method: 'DELETE' }),

  // Upload（图片上传）
  uploadImage: async (file: File) => {
    const fd = new FormData()
    fd.append('file', file)
    const res = await fetch('/api/upload', { method: 'POST', body: fd })
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Upload failed' }))
      throw new Error(err.error || '上传失败')
    }
    return res.json() as Promise<{ url: string }>
  },
}
