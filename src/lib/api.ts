import type { Warehouse, Location, Product, InventoryItem, InboundOrder, OutboundOrder, Stats, Rack, TagSeries, Department, Shop, RackShop, User, OperationLog, StockMovement, Stocktake, QuickFilter, DashboardData, PlatformInfo, PlatformConfig, SyncDiffItem, PlatformAuthView, OauthGuideItem, AuthorizeResult, PlatformStockRow, SyncJob, SyncJobStats, SyncBatch, PlatformOrder, PlatformOrderDetail, PickingRow, FetchOrdersResult, ManagedUser } from './types'

const BASE = '/api'

// 认证 token 管理（localStorage 持久化）
const AUTH_ENABLED_KEY = 'box_wms_auth_enabled'

export const auth = {
  // 账号登录功能开关：默认停用；启用需在系统设置中打开
  isAuthEnabled: () => localStorage.getItem(AUTH_ENABLED_KEY) === '1',
  setAuthEnabled: (on: boolean) => localStorage.setItem(AUTH_ENABLED_KEY, on ? '1' : ''),
  getToken: () => localStorage.getItem('box_wms_token') || '',
  getUser: (): User | null => {
    const raw = localStorage.getItem('box_wms_user')
    if (!raw) return null
    try { return JSON.parse(raw) } catch { return null }
  },
  // 当前是否具备管理员权限（账号功能停用时全员管理员）
  isAdmin: () => {
    if (!auth.isAuthEnabled()) return true
    return auth.getUser()?.role === 'admin'
  },
  setAuth(token: string, user: User) {
    localStorage.setItem('box_wms_token', token)
    localStorage.setItem('box_wms_user', JSON.stringify(user))
  },
  clear() {
    localStorage.removeItem('box_wms_token')
    localStorage.removeItem('box_wms_user')
  },
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(auth.getToken() ? { Authorization: `Bearer ${auth.getToken()}` } : {}),
      ...options?.headers,
    },
  })
  if (!res.ok) {
    // 401 未登录 → 清除本地登录态，并通知应用层重置（v4.4：避免界面卡在 401 状态）
    if (res.status === 401) {
      auth.clear()
      try { window.dispatchEvent(new CustomEvent('boxwms:unauthorized')) } catch { /* 忽略 */ }
    }
    const err = await res.json().catch(() => ({ error: 'Request failed' }))
    throw new Error(err.error || `HTTP ${res.status}`)
  }
  // 导出接口返回 CSV 文本
  const ct = res.headers.get('content-type') || ''
  if (ct.includes('text/csv')) return (await res.text()) as unknown as T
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
    const res = await fetch('/api/upload', {
      method: 'POST',
      body: fd,
      headers: auth.getToken() ? { Authorization: `Bearer ${auth.getToken()}` } : {},
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Upload failed' }))
      throw new Error(err.error || '上传失败')
    }
    return res.json() as Promise<{ url: string }>
  },

  // ============ v2.0 认证 ============
  login: (username: string, password: string) =>
    request<{ id: string; username: string; displayName: string; role: 'admin' | 'picker'; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  logout: () =>
    request<{ success: boolean }>('/auth/logout', { method: 'POST', body: '{}' }),
  me: () => request<User>('/auth/me'),

  // ============ v2.0 操作日志 ============
  getLogs: (limit = 100) => request<OperationLog[]>(`/logs?limit=${limit}`),

  // ============ v2.0 库存台账 ============
  getMovements: (limit = 100) => request<StockMovement[]>(`/movements?limit=${limit}`),

  // ============ v2.0 数据看板 ============
  getDashboard: (threshold = 5) => request<DashboardData>(`/dashboard?threshold=${threshold}`),

  // ============ v2.0 快捷筛选 ============
  getFilters: () => request<QuickFilter[]>('/filters'),
  createFilter: (name: string, filters: Record<string, string>) =>
    request<QuickFilter>('/filters', { method: 'POST', body: JSON.stringify({ name, filters }) }),
  deleteFilter: (id: string) =>
    request<{ success: boolean }>(`/filters/${id}`, { method: 'DELETE' }),

  // ============ v2.0 盘点 ============
  getStocktakes: () => request<Stocktake[]>('/stocktakes'),
  createStocktake: (name: string) =>
    request<{ id: string; name: string; itemCount: number }>('/stocktakes', { method: 'POST', body: JSON.stringify({ name }) }),
  getStocktake: (id: string) => request<Stocktake & { items: any[] }>(`/stocktakes/${id}`),
  updateStocktakeItems: (id: string, records: { itemId: string; actualQty: number }[]) =>
    request<{ success: boolean }>(`/stocktakes/${id}/items`, { method: 'PUT', body: JSON.stringify({ records }) }),
  completeStocktake: (id: string) =>
    request<any>(`/stocktakes/${id}/complete`, { method: 'POST', body: '{}' }),

  // ============ v2.0 批量导出/导入 ============
  exportCsv: (type: 'tag-series' | 'departments' | 'shops' | 'racks') =>
    request<string>(`/export/${type}`),
  importCsv: (type: 'tag-series' | 'departments' | 'shops' | 'racks', rows: string[][]) =>
    request<{ success: number; skipped: number; errors: string[]; totalErrors: number }>(`/import/${type}`, {
      method: 'POST',
      body: JSON.stringify({ rows }),
    }),

  // ============ v2.2 单 CSV 导入导出（type 区分四类） ============
  exportAll: () => request<string>('/export'),
  importAll: (rows: string[][]) =>
    request<{
      total: number; success: number; skipped: number; unknown: number; totalErrors: number
      results: { name: string; success: number; skipped: number; errors: string[] }[]
      errors: string[]
    }>('/import', { method: 'POST', body: JSON.stringify({ rows }) }),

  // ============ v2.0 系统设置 ============
  getAuthSetting: () => request<{ authEnabled: boolean }>('/settings/auth'),
  setAuthSetting: (authEnabled: boolean) =>
    request<{ authEnabled: boolean }>('/settings/auth', { method: 'POST', body: JSON.stringify({ authEnabled }) }),

  // ============ v4.0 电商库存同步（淘宝/拼多多/抖音） ============
  getPlatforms: () => request<PlatformInfo[]>('/platforms'),
  savePlatformConfig: (configs: PlatformConfig[]) =>
    request<{ success: boolean }>('/platforms/config', { method: 'POST', body: JSON.stringify({ configs }) }),
  fetchPlatformStock: (platform: string) =>
    request<{ platform: string; diffs: SyncDiffItem[] }>(`/platforms/${platform}/fetch`, { method: 'POST' }),
  applyPlatformSync: (platform: string, items: { tagId: string; qty: number; status?: string }[]) =>
    request<{ success: boolean; applied: number }>(`/platforms/${platform}/apply`, { method: 'POST', body: JSON.stringify({ items }) }),
  pushPlatformStock: (platform: string) =>
    request<{ success: boolean; pushed: number; failed: number }>(`/platforms/${platform}/push`, { method: 'POST' }),

  // ============ v4.2 电商对接基建（迭代 A） ============
  // 授权管理（密钥掩码返回，明文不回显）
  getPlatformAuth: () => request<PlatformAuthView[]>('/platforms/auth'),
  savePlatformAuth: (data: { platform: string; appKey?: string; appSecret?: string; shopId?: string; shopName?: string }) =>
    request<{ success: boolean }>('/platforms/auth', { method: 'POST', body: JSON.stringify(data) }),
  getOauthGuide: () => request<OauthGuideItem[]>('/platforms/oauth-guide'),
  authorizePlatform: (platform: string) =>
    request<AuthorizeResult>(`/platforms/${platform}/authorize`, { method: 'POST' }),
  // 分平台库存对照 + 缓冲值
  getPlatformStock: (platform: string) =>
    request<{ platform: string; note: string; rows: PlatformStockRow[] }>(`/platforms/${platform}/stock`),
  setPlatformBuffer: (platform: string, tagId: string, buffer: number) =>
    request<{ success: boolean; buffer: number }>(`/platforms/${platform}/buffer`, {
      method: 'POST', body: JSON.stringify({ tagId, buffer }),
    }),
  // 重试队列
  getSyncJobs: (status?: string) =>
    request<{ stats: SyncJobStats; jobs: SyncJob[] }>(`/platforms/jobs${status ? `?status=${status}` : ''}`),
  runSyncJobs: () =>
    request<{ ok: boolean; picked: number; success: number; failed: number; skipped: number }>('/platforms/jobs/run', { method: 'POST' }),
  retrySyncJob: (id: string) =>
    request<{ success: boolean; id: string; status: string }>(`/platforms/jobs/${id}/retry`, { method: 'POST' }),
  // 同步批次历史
  getSyncBatches: (limit = 50) => request<SyncBatch[]>(`/platforms/batches?limit=${limit}`),

  // ============ v4.3 平台订单闭环（迭代 B） ============
  fetchPlatformOrders: (platform: string) =>
    request<FetchOrdersResult>(`/platforms/${platform}/orders/fetch`, { method: 'POST' }),
  setWebhookToken: (token: string) =>
    request<{ success: boolean; hasToken: boolean }>('/platforms/webhook-token', { method: 'POST', body: JSON.stringify({ token }) }),
  getOrders: (params?: { status?: string; platform?: string; limit?: number }) => {
    const q = new URLSearchParams()
    if (params?.status) q.set('status', params.status)
    if (params?.platform) q.set('platform', params.platform)
    if (params?.limit) q.set('limit', String(params.limit))
    const qs = q.toString()
    return request<PlatformOrder[]>(`/orders${qs ? `?${qs}` : ''}`)
  },
  getOrder: (id: string) => request<PlatformOrderDetail>(`/orders/${id}`),
  allocateOrder: (id: string) =>
    request<{ success: boolean; allocatedQty: number; totalQty: number; shortage: boolean }>(`/orders/${id}/allocate`, { method: 'POST' }),
  pickOrder: (id: string) => request<{ success: boolean; status: string }>(`/orders/${id}/pick`, { method: 'POST' }),
  cancelOrder: (id: string) =>
    request<{ success: boolean; status: string; restoredQty: number }>(`/orders/${id}/cancel`, { method: 'POST' }),
  getPickingList: () => request<PickingRow[]>('/orders/picking'),

  // ============ v4.4 用户管理（仅管理员） ============
  getUsers: () => request<ManagedUser[]>('/users'),
  createUser: (data: { username: string; password: string; displayName?: string; role?: string }) =>
    request<{ success: boolean; id: string }>('/users', { method: 'POST', body: JSON.stringify(data) }),
  updateUser: (id: string, data: { displayName?: string; role?: string; password?: string }) =>
    request<{ success: boolean }>(`/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteUser: (id: string) => request<{ success: boolean }>(`/users/${id}`, { method: 'DELETE' }),
}
