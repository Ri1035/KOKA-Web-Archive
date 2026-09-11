import { useState, useEffect } from 'react'
import Dashboard from './pages/Dashboard'
import Warehouses from './pages/Warehouses'
import Products from './pages/Products'
import Inventory from './pages/Inventory'
import Inbound from './pages/Inbound'
import Outbound from './pages/Outbound'
import Picking from './pages/Picking'
import FindTag from './pages/FindTag'
import PersonalHome from './pages/PersonalHome'
import Login from './pages/Login'
import StatsDashboard from './pages/StatsDashboard'
import Ledger from './pages/Ledger'
import Stocktake from './pages/Stocktake'
import Logs from './pages/Logs'
import DataTools from './pages/DataTools'
import Settings from './pages/Settings'
import PlatformSync from './pages/PlatformSync'
import Orders from './pages/Orders'
import Users from './pages/Users'
import { auth, api } from './lib/api'
import { APP_VERSION } from './lib/version'
import type { User } from './lib/types'

// 账号登录功能开关：默认停用（无需登录直接使用，全权限）；启用后恢复登录 + RBAC
const AUTH_KEY = 'box_wms_auth_enabled'
export const isAuthEnabled = () => localStorage.getItem(AUTH_KEY) === '1'
type Page = 'home' | 'findTag' | 'orders' | 'stats' | 'ledger' | 'stocktake' | 'logs' | 'dataTools' | 'platformSync' | 'users' | 'settings'
  | 'dashboard' | 'warehouses' | 'products' | 'inventory' | 'inbound' | 'outbound' | 'picking'

// v2.0 新菜单（独立）
// 个人主页折叠菜单：收纳 v2 功能页 + 欢迎页
const personalNavItems: { key: Page; label: string; icon: string; adminOnly?: boolean }[] = [
  { key: 'home', label: '个人主页', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
  { key: 'stats', label: '数据看板', icon: 'M4 19V5M4 19h16M8 16l4-4 3 3 5-6' },
  { key: 'ledger', label: '库存台账', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 14l2 2 4-4' },
  { key: 'stocktake', label: '盘点管理', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 12h6M9 16h6', adminOnly: true },
  { key: 'logs', label: '操作日志', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
  { key: 'dataTools', label: '数据管理', icon: 'M4 7v10c0 1.1.9 2 2 2h12a2 2 0 002-2V7a2 2 0 00-2-2H6a2 2 0 00-2 2zm4-4v4m8-4v4M4 11h16', adminOnly: true },
  { key: 'platformSync', label: '电商库存同步', icon: 'M13 2L3 14h9l-1 8 10-12h-9l1-8z', adminOnly: true },
  { key: 'users', label: '用户管理', icon: 'M17 20h5v-2a3 3 0 00-5.36-1.86M17 20H7m10 0v-2c0-.66-.13-1.3-.36-1.86m0 0A5 5 0 007 14.14M7 20H2v-2a3 3 0 015.36-1.86M7 20v-2c0-.66.13-1.3.36-1.86m0 0a5 5 0 019.28 0M15 7a3 3 0 11-6 0 3 3 0 016 0z', adminOnly: true },
  { key: 'settings', label: '系统设置', icon: 'M10.3 4.3l1.2-1.2a1 1 0 011.4 0l1.2 1.2a1 1 0 001.3.1l1.6-1.1a1 1 0 011.4.4l.6 1.6a1 1 0 00.9.6l1.7.1a1 1 0 011 .9l-.1 1.7a1 1 0 00.6.9l1.6.6a1 1 0 01.4 1.4l-1.1 1.6a1 1 0 00.1 1.3l1.2 1.2a1 1 0 010 1.4l-1.2 1.2a1 1 0 00-.1 1.3l1.1 1.6a1 1 0 01-.4 1.4l-1.6.6a1 1 0 00-.6.9l-.1 1.7a1 1 0 01-1 .9l-1.7-.1a1 1 0 00-.9.6l-.6 1.6a1 1 0 01-1.4.4l-1.6-1.1a1 1 0 00-1.3.1l-1.2 1.2a1 1 0 01-1.4 0l-1.2-1.2a1 1 0 00-1.3-.1l-1.6 1.1a1 1 0 01-1.4-.4l-.6-1.6a1 1 0 00-.9-.6l-1.7-.1a1 1 0 01-1-.9l.1-1.7a1 1 0 00-.6-.9l-1.6-.6a1 1 0 01-.4-1.4l1.1-1.6a1 1 0 00-.1-1.3l-1.2-1.2a1 1 0 010-1.4l1.2-1.2a1 1 0 00.1-1.3L3.2 7.2a1 1 0 01.4-1.4l1.6-.6a1 1 0 00.6-.9l.1-1.7a1 1 0 01.9-.9l1.7.1a1 1 0 00.9-.6l.6-1.6a1 1 0 011.4-.4l1.6 1.1a1 1 0 001.3-.1zM15 12a3 3 0 11-6 0 3 3 0 016 0z', adminOnly: true },
]

// 仓管面板：收纳原有仓管相关页面
const warehouseNavItems: { key: Page; label: string; icon: string }[] = [
  { key: 'dashboard', label: '总览面板', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
  { key: 'warehouses', label: '仓库管理', icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5' },
  { key: 'products', label: '商品管理', icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4' },
  { key: 'inventory', label: '库存查询', icon: 'M4 6a2 2 0 012-2h12a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V6z M4 10h16 M4 14h16 M10 6v12' },
  { key: 'inbound', label: '入库管理', icon: 'M7 16l-4-4m0 0l4-4m-4 4h18 M17 8l4 4m0 0l-4 4m4-4H7' },
  { key: 'outbound', label: '出库管理', icon: 'M17 8l4 4m0 0l-4 4m4-4H3 M7 16l-4-4m0 0l4-4' },
  { key: 'picking', label: '配货工作台', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2 M9 5a2 2 0 022-2h2a2 2 0 012 2 M9 5a2 2 0 002 2h2a2 2 0 002-2 M9 12l2 2 4-4' },
]

function App() {
  const [user, setUser] = useState<User | null>(auth.getUser())
  const [page, setPage] = useState<Page>('findTag')
  const [personalOpen, setPersonalOpen] = useState(false)
  const [warehouseOpen, setWarehouseOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  // 账号登录功能开关：默认停用（无需登录直接使用，全权限）；启用后恢复登录 + RBAC
  const [authEnabled, setAuthEnabled] = useState(isAuthEnabled())
  const isAdmin = authEnabled ? user?.role === 'admin' : true

  // 挂载时从后端同步账号功能开关（Settings 页切换后保持一致）
  useEffect(() => {
    api.getAuthSetting().then(r => {
      localStorage.setItem(AUTH_KEY, r.authEnabled ? '1' : '')
      setAuthEnabled(r.authEnabled)
    }).catch(() => {})
  }, [])

  // 扫码定位：解析 ?tag= 参数存入 sessionStorage，供仓库找货页面定位
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const tag = params.get('tag')
    if (tag) {
      sessionStorage.setItem('box_wms_scan_tag', tag)
      window.history.replaceState({}, '', window.location.pathname)
    }
  }, [])

  // v4.4：任何接口返回 401（登录过期/被踢下线）时重置登录态，避免界面卡在错误状态
  useEffect(() => {
    const onUnauthorized = () => { setUser(null); setAuthEnabled(true) }
    window.addEventListener('boxwms:unauthorized', onUnauthorized)
    return () => window.removeEventListener('boxwms:unauthorized', onUnauthorized)
  }, [])

  const navigate = (p: Page) => {
    setPage(p)
    setMobileOpen(false)
  }

  const handleLogout = async () => {
    try { await api.logout() } catch { /* 忽略 */ }
    auth.clear()
    setUser(null)
    setPage('findTag')
  }

  // 启用账号功能且未登录 → 登录页；停用时无需登录直接进入
  if (authEnabled && !user) {
    return <Login onLogin={(u) => setUser(u as User)} />
  }

  const NavButton = ({ item }: { item: { key: Page; label: string; icon: string } }) => (
    <button
      key={item.key}
      onClick={() => navigate(item.key)}
      className={`w-full flex items-center gap-3 px-6 py-3 text-sm transition-colors ${
        page === item.key
          ? 'bg-blue-600 text-white border-r-2 border-blue-400'
          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
      }`}
    >
      <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={item.icon} />
      </svg>
      <span>{item.label}</span>
    </button>
  )

  const SidebarContent = (
    <>
      <div className="px-6 py-5 border-b border-slate-700">
        <h1 className="text-lg font-bold tracking-wide">BOX WMS</h1>
        <p className="text-xs text-slate-400 mt-0.5">仓库管理系统</p>
      </div>
      <nav className="flex-1 py-2 overflow-y-auto">
        {/* 仓库找货：系统主页，导航最顶部 */}
        <NavButton item={{ key: 'findTag', label: '仓库找货', icon: 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7' }} />

        {/* 平台订单：收单 → FIFO 分配 → 配货（管理员可拉单/分配，配货员可查看配货） */}
        <NavButton item={{ key: 'orders', label: '平台订单', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4' }} />

        {/* 3D仓库地图：独立页面（importmap + Three.js，新窗口打开；管理员带 edit=1 启用编辑） */}
        <button
          onClick={() => window.open(isAdmin ? '/warehouse3d.html?edit=1' : '/warehouse3d.html', '_blank')}
          className="w-full flex items-center gap-3 px-6 py-3 text-sm text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
          title="打开 3D 仓库地图（独立页面）"
        >
          <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 7.5l-9-4.5-9 4.5v9l9 4.5 9-4.5v-9zM3.3 7.8L12 12m0 0l8.7-4.2M12 12v9.5" />
          </svg>
          <span>3D仓库地图</span>
        </button>

        {/* 报价系统：外部工具（新窗口打开，不显示链接） */}
        <button
          onClick={() => window.open('https://tag-pricing-calculator-v5.pages.dev/', '_blank')}
          className="w-full flex items-center gap-3 px-6 py-3 text-sm text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
          title="打开报价系统（外部工具）"
        >
          <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 7h6m-6 4h6m-6 4h4m7 6v-8.5a1.5 1.5 0 00-1.5-1.5H13m-2-6V3m0 0H4a1 1 0 00-1 1v16a1 1 0 001 1h16a1 1 0 001-1V8a2 2 0 00-2-2h-5m-6-2v6m0 0H4" />
          </svg>
          <span>报价系统</span>
        </button>

        {/* 个人主页：折叠子菜单（收纳 v2 功能页） */}
        <button
          onClick={() => setPersonalOpen(!personalOpen)}
          className={`w-full flex items-center justify-between px-6 py-3 text-sm transition-colors ${
            personalOpen ? 'bg-slate-800 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <span className="flex items-center gap-3">
            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            <span>个人主页</span>
          </span>
          <svg
            className={`w-4 h-4 transition-transform ${personalOpen ? 'rotate-180' : ''}`}
            fill="none" stroke="currentColor" viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {personalOpen && (
          <div className="bg-slate-800/60">
            {personalNavItems.filter(i => !i.adminOnly || isAdmin).map(item => (
              <button
                key={item.key}
                onClick={() => navigate(item.key)}
                className={`w-full flex items-center gap-3 pl-14 pr-6 py-2.5 text-sm transition-colors ${
                  page === item.key
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={item.icon} />
                </svg>
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        )}

        {/* 仓管面板：折叠菜单，默认收起 */}
        <button
          onClick={() => setWarehouseOpen(!warehouseOpen)}
          className={`w-full flex items-center justify-between px-6 py-3 text-sm transition-colors ${
            warehouseOpen ? 'bg-slate-800 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <span className="flex items-center gap-3">
            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            <span>仓管面板</span>
          </span>
          <svg
            className={`w-4 h-4 transition-transform ${warehouseOpen ? 'rotate-180' : ''}`}
            fill="none" stroke="currentColor" viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {warehouseOpen && (
          <div className="bg-slate-800/60">
            {warehouseNavItems.map((item) => (
              <button
                key={item.key}
                onClick={() => navigate(item.key)}
                className={`w-full flex items-center gap-3 pl-14 pr-6 py-2.5 text-sm transition-colors ${
                  page === item.key
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={item.icon} />
                </svg>
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        )}
      </nav>
      <div className="px-6 py-4 border-t border-slate-700 space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-xs text-slate-400">
            {authEnabled && user ? user.displayName : '免登录模式'}
            <span className={`ml-1.5 px-1.5 py-0.5 rounded text-[10px] ${isAdmin ? 'bg-amber-600/80' : 'bg-slate-600'}`}>
              {isAdmin ? '管理员' : '配货员'}
            </span>
          </p>
          {authEnabled && user ? (
            <button onClick={handleLogout} className="text-[11px] text-slate-500 hover:text-red-400">退出</button>
          ) : (
            <button onClick={() => navigate('settings')} className="text-[11px] text-slate-500 hover:text-blue-400">设置</button>
          )}
        </div>
        <p className="text-xs text-slate-500">{APP_VERSION} · Cloudflare</p>
      </div>
    </>
  )

  return (
    <div className="flex h-screen bg-gray-50">
      {/* 移动端顶栏 */}
      <div className="md:hidden fixed top-0 inset-x-0 z-40 bg-slate-900 text-white flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <button onClick={() => setMobileOpen(true)} className="p-1.5 rounded hover:bg-slate-800" title="打开菜单">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <h1 className="font-bold">BOX WMS</h1>
        </div>
        <span className="text-xs text-slate-400">{authEnabled && user ? user.displayName : '免登录模式'}</span>
      </div>

      {/* 移动端抽屉遮罩 */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 bg-black/50 z-40" onClick={() => setMobileOpen(false)} />
      )}

      {/* 侧边栏：桌面常显，移动端抽屉 */}
      <aside className={`
        w-60 bg-slate-900 text-white flex flex-col flex-shrink-0
        fixed md:static inset-y-0 left-0 z-50 md:z-auto
        transform transition-transform duration-200
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        pt-14 md:pt-0
      `}>
        {SidebarContent}
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto pt-14 md:pt-0">
        {page === 'home' && <PersonalHome onNavigate={navigate} />}
        {page === 'findTag' && <FindTag isAdmin={isAdmin} />}
        {page === 'stats' && <StatsDashboard />}
        {page === 'ledger' && <Ledger />}
        {page === 'stocktake' && <Stocktake />}
        {page === 'logs' && <Logs />}
        {page === 'dataTools' && <DataTools />}
        {page === 'platformSync' && <PlatformSync />}
        {page === 'orders' && <Orders isAdmin={isAdmin} />}
        {page === 'users' && <Users />}
        {page === 'settings' && <Settings />}
        {page === 'dashboard' && <Dashboard onNavigate={navigate} />}
        {page === 'warehouses' && <Warehouses />}
        {page === 'products' && <Products />}
        {page === 'inventory' && <Inventory />}
        {page === 'inbound' && <Inbound />}
        {page === 'outbound' && <Outbound />}
        {page === 'picking' && <Picking />}
      </main>
    </div>
  )
}

export default App
