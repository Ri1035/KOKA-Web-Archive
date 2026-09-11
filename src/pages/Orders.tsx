import { useState, useEffect, useCallback } from 'react'
import { api, auth } from '../lib/api'
import type { PlatformOrder, PlatformOrderDetail, PickingRow } from '../lib/types'

const PLATFORM_NAMES: Record<string, string> = { taobao: '淘宝', pdd: '拼多多', douyin: '抖音' }
const STATUS: Record<string, { label: string; cls: string }> = {
  pending: { label: '待分配', cls: 'bg-gray-100 text-gray-600' },
  allocated: { label: '已分配', cls: 'bg-blue-50 text-blue-700' },
  shortage: { label: '缺货', cls: 'bg-red-50 text-red-600' },
  picked: { label: '已配货', cls: 'bg-emerald-50 text-emerald-700' },
  cancelled: { label: '已取消', cls: 'bg-gray-100 text-gray-400' },
}
const ITEM_STATUS: Record<string, { label: string; cls: string }> = {
  pending: { label: '待分配', cls: 'bg-gray-100 text-gray-600' },
  allocated: { label: '已分配', cls: 'bg-blue-50 text-blue-700' },
  shortage: { label: '缺货', cls: 'bg-red-50 text-red-600' },
  cancelled: { label: '已取消', cls: 'bg-gray-100 text-gray-400' },
}

function fmtTime(t: number | null | undefined) {
  if (!t) return '—'
  const d = new Date(t)
  return `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

export default function Orders({ isAdmin }: { isAdmin: boolean }) {
  const [tab, setTab] = useState<'orders' | 'picking'>('orders')
  const [orders, setOrders] = useState<PlatformOrder[]>([])
  const [picking, setPicking] = useState<PickingRow[]>([])
  const [statusFilter, setStatusFilter] = useState('')
  const [platformFilter, setPlatformFilter] = useState('')
  const [detail, setDetail] = useState<PlatformOrderDetail | null>(null)
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')
  const [fetchPlatform, setFetchPlatform] = useState('taobao')

  const admin = isAdmin ?? auth.isAdmin()

  const loadOrders = useCallback(async () => {
    try {
      setOrders(await api.getOrders({ status: statusFilter || undefined, platform: platformFilter || undefined, limit: 150 }))
    } catch (e) { setMsg('读取订单失败：' + (e as Error).message) }
  }, [statusFilter, platformFilter])

  const loadPicking = useCallback(async () => {
    try { setPicking(await api.getPickingList()) }
    catch (e) { setMsg('读取待配货清单失败：' + (e as Error).message) }
  }, [])

  useEffect(() => {
    if (tab === 'orders') loadOrders()
    else loadPicking()
  }, [tab, loadOrders, loadPicking])

  const stats = {
    pending: orders.filter(o => o.status === 'pending').length,
    allocated: orders.filter(o => o.status === 'allocated').length,
    shortage: orders.filter(o => o.status === 'shortage').length,
    picked: orders.filter(o => o.status === 'picked').length,
  }

  const doFetchOrders = async () => {
    setLoading(true); setMsg('')
    try {
      const r = await api.fetchPlatformOrders(fetchPlatform)
      const alloc = r.results.filter(x => !x.duplicated).reduce((s, x) => s + x.allocated, 0)
      const shortage = r.results.filter(x => x.shortage).length
      setMsg(`拉单完成：拉取 ${r.fetched} 单，新入库 ${r.results.filter(x => !x.duplicated).length} 单，分配 ${alloc} 件${shortage ? `，缺货 ${shortage} 单` : ''}`)
      loadOrders()
    } catch (e) { setMsg('拉单失败：' + (e as Error).message) }
    setLoading(false)
  }

  const openDetail = async (id: string) => {
    try { setDetail(await api.getOrder(id)) }
    catch (e) { setMsg('读取详情失败：' + (e as Error).message) }
  }

  const doAllocate = async (id: string) => {
    setLoading(true)
    try {
      const r = await api.allocateOrder(id)
      setMsg(`分配完成：${r.allocatedQty}/${r.totalQty} 件${r.shortage ? '（存在缺货，已标记）' : ''}`)
      await loadOrders()
      if (detail?.id === id) openDetail(id)
    } catch (e) { setMsg('分配失败：' + (e as Error).message) }
    setLoading(false)
  }

  const doPick = async (id: string) => {
    setLoading(true)
    try {
      await api.pickOrder(id)
      setMsg('已标记为配货完成')
      await loadOrders()
      await loadPicking()   // v4.4：同步刷新待配货清单，避免已完成订单仍显示在清单里
      if (detail?.id === id) setDetail(null)
    } catch (e) { setMsg('操作失败：' + (e as Error).message) }
    setLoading(false)
  }

  const doCancel = async (id: string) => {
    if (!confirm('确认取消该订单？已分配的库存将回滚并同步到平台。')) return
    setLoading(true)
    try {
      const r = await api.cancelOrder(id)
      setMsg(`订单已取消，回滚库存 ${r.restoredQty} 件`)
      await loadOrders()
      if (detail?.id === id) setDetail(null)
    } catch (e) { setMsg('取消失败：' + (e as Error).message) }
    setLoading(false)
  }

  // 待配货清单：按订单聚合
  const pickingGroups = picking.reduce<Record<string, PickingRow[]>>((acc, r) => {
    (acc[r.platformOrderNo] = acc[r.platformOrderNo] || []).push(r)
    return acc
  }, {})

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex items-start justify-between mb-4 flex-wrap gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-1">平台订单</h2>
          <p className="text-gray-500 text-sm">
            收单 → 按入库时间 <span className="text-blue-600 font-medium">FIFO</span> 自动分配货位 → 扣减库存并同步平台
          </p>
        </div>
        {admin && (
          <div className="flex gap-2 items-center">
            <select value={fetchPlatform} onChange={e => setFetchPlatform(e.target.value)}
              className="px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none">
              <option value="taobao">淘宝</option>
              <option value="pdd">拼多多</option>
              <option value="douyin">抖音</option>
            </select>
            <button onClick={doFetchOrders} disabled={loading}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700 disabled:opacity-50">
              📥 拉取订单
            </button>
            <button onClick={() => (tab === 'orders' ? loadOrders() : loadPicking())} disabled={loading}
              className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm hover:bg-gray-200 disabled:opacity-50">🔄 刷新</button>
          </div>
        )}
      </div>

      {/* 统计 */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <p className="text-xs text-gray-400">待分配</p>
          <p className="text-2xl font-bold text-gray-700 mt-1">{stats.pending}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <p className="text-xs text-gray-400">已分配待配货</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">{stats.allocated}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <p className="text-xs text-gray-400">缺货待处理</p>
          <p className={`text-2xl font-bold mt-1 ${stats.shortage > 0 ? 'text-red-600' : 'text-gray-300'}`}>{stats.shortage}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <p className="text-xs text-gray-400">已配货</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{stats.picked}</p>
        </div>
      </div>

      {/* Tab */}
      <div className="flex gap-1 mb-5 border-b border-gray-200">
        <button onClick={() => setTab('orders')}
          className={`px-4 py-2 text-sm border-b-2 transition-colors ${tab === 'orders' ? 'border-blue-600 text-blue-600 font-medium' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
          订单列表
        </button>
        <button onClick={() => setTab('picking')}
          className={`px-4 py-2 text-sm border-b-2 transition-colors ${tab === 'picking' ? 'border-blue-600 text-blue-600 font-medium' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
          待配货清单
        </button>
      </div>

      {tab === 'orders' && (
        <>
          <div className="flex gap-2 mb-4 flex-wrap">
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none">
              <option value="">全部状态</option>
              <option value="pending">待分配</option>
              <option value="allocated">已分配</option>
              <option value="shortage">缺货</option>
              <option value="picked">已配货</option>
              <option value="cancelled">已取消</option>
            </select>
            <select value={platformFilter} onChange={e => setPlatformFilter(e.target.value)}
              className="px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none">
              <option value="">全部平台</option>
              <option value="taobao">淘宝</option>
              <option value="pdd">拼多多</option>
              <option value="douyin">抖音</option>
            </select>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="max-h-[560px] overflow-y-auto">
              <table className="w-full text-xs">
                <thead className="bg-gray-50 sticky top-0">
                  <tr className="text-gray-500">
                    <th className="px-3 py-2 text-left">平台订单号</th>
                    <th className="px-3 py-2 text-left">平台</th>
                    <th className="px-3 py-2 text-left">买家备注</th>
                    <th className="px-3 py-2 text-right">已分/总数</th>
                    <th className="px-3 py-2 text-left">状态</th>
                    <th className="px-3 py-2 text-left">收货时间</th>
                    <th className="px-3 py-2 text-left">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.length === 0 && (
                    <tr><td colSpan={7} className="px-3 py-10 text-center text-gray-400">
                      暂无订单{admin ? '，点击右上角「拉取订单」试试' : ''}
                    </td></tr>
                  )}
                  {orders.map(o => {
                    const st = STATUS[o.status] || { label: o.status, cls: 'bg-gray-100 text-gray-500' }
                    return (
                      <tr key={o.id} className={`border-t border-gray-50 ${o.status === 'shortage' ? 'bg-red-50/50' : ''}`}>
                        <td className="px-3 py-2 font-medium">{o.platformOrderNo}</td>
                        <td className="px-3 py-2 text-gray-500">{PLATFORM_NAMES[o.platform] || o.platform}</td>
                        <td className="px-3 py-2 text-gray-500 max-w-[200px] truncate" title={o.buyerRemark}>{o.buyerRemark || '—'}</td>
                        <td className="px-3 py-2 text-right">
                          <span className={o.allocatedQty < o.totalQty ? 'text-red-600 font-semibold' : ''}>{o.allocatedQty}</span>
                          <span className="text-gray-400">/{o.totalQty}</span>
                        </td>
                        <td className="px-3 py-2">
                          <span className={`px-1.5 py-0.5 rounded text-[10px] ${st.cls}`}>{st.label}</span>
                          {o.shortageCount > 0 && <span className="ml-1 text-[10px] text-red-500">{o.shortageCount} 项缺货</span>}
                        </td>
                        <td className="px-3 py-2 text-gray-400">{fmtTime(o.receivedAt)}</td>
                        <td className="px-3 py-2">
                          <div className="flex gap-1 flex-wrap">
                            <button onClick={() => openDetail(o.id)}
                              className="px-2 py-1 bg-gray-100 text-gray-600 rounded hover:bg-gray-200">详情</button>
                            {admin && o.status !== 'cancelled' && (
                              <button onClick={() => doAllocate(o.id)} disabled={loading}
                                className="px-2 py-1 bg-blue-50 text-blue-600 rounded hover:bg-blue-100">重新分配</button>
                            )}
                            {o.status !== 'cancelled' && o.status !== 'picked' && o.allocatedQty > 0 && (
                              <button onClick={() => doPick(o.id)} disabled={loading}
                                className="px-2 py-1 bg-emerald-50 text-emerald-700 rounded hover:bg-emerald-100">配货完成</button>
                            )}
                            {admin && o.status !== 'cancelled' && (
                              <button onClick={() => doCancel(o.id)} disabled={loading}
                                className="px-2 py-1 bg-red-50 text-red-600 rounded hover:bg-red-100">取消</button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {tab === 'picking' && (
        <div className="space-y-4">
          {Object.keys(pickingGroups).length === 0 && (
            <div className="text-sm text-gray-400 py-12 text-center bg-white rounded-xl border border-gray-100">
              暂无待配货订单
            </div>
          )}
          {Object.entries(pickingGroups).map(([orderNo, rows]) => {
            const st = STATUS[rows[0].status] || { label: rows[0].status, cls: 'bg-gray-100 text-gray-500' }
            return (
              <div key={orderNo} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-800">{orderNo}</span>
                    <span className="text-xs text-gray-400">{PLATFORM_NAMES[rows[0].platform]}</span>
                    <span className={`px-1.5 py-0.5 rounded text-[10px] ${st.cls}`}>{st.label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {rows[0].buyerRemark && <span className="text-xs text-amber-600">备注：{rows[0].buyerRemark}</span>}
                    {rows[0].status !== 'picked' && (
                      <button onClick={() => doPick(rows[0].orderId)} disabled={loading}
                        className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs hover:bg-emerald-700">配货完成</button>
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  {rows.map(r => (
                    <div key={r.sku} className="border border-gray-100 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700">{r.sku}</span>
                        <span className="text-xs text-gray-500">
                          需 {r.qty} 件 · 已分配 <span className={r.allocQty < r.qty ? 'text-red-600 font-semibold' : 'text-emerald-600'}>{r.allocQty}</span> 件
                          {r.allocStatus === 'shortage' && <span className="ml-2 text-red-600">缺货 {r.qty - r.allocQty} 件</span>}
                        </span>
                      </div>
                      {r.pieces.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {r.pieces.map(p => (
                            <span key={p.tagId + p.code} className="inline-flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs">
                              🗄 {p.rackName || '未知货架'} · 第{p.level}层 · 第{p.slot}槽
                              <span className="text-blue-500">×{p.qty}</span>
                            </span>
                          ))}
                        </div>
                      ) : <p className="text-xs text-gray-400">未分配货位</p>}
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* 订单详情弹窗 */}
      {detail && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setDetail(null)}>
          <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 sticky top-0 bg-white">
              <div>
                <h3 className="font-semibold text-gray-800">{detail.platformOrderNo}</h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  {PLATFORM_NAMES[detail.platform]} · 收货 {fmtTime(detail.receivedAt)}
                  {detail.buyerNick && ` · 买家 ${detail.buyerNick}`}
                </p>
              </div>
              <button onClick={() => setDetail(null)} className="text-gray-400 hover:text-gray-600 text-lg">✕</button>
            </div>
            <div className="p-5">
              {detail.buyerRemark && (
                <div className="mb-4 px-3 py-2 bg-amber-50 border border-amber-100 rounded-lg text-sm text-amber-700">
                  买家备注：{detail.buyerRemark}
                </div>
              )}
              <div className="flex items-center gap-3 mb-4 text-xs text-gray-500">
                <span className={`px-2 py-1 rounded ${STATUS[detail.status]?.cls}`}>{STATUS[detail.status]?.label}</span>
                <span>总计 {detail.totalQty} 件 · 已分配 {detail.allocatedQty} 件</span>
              </div>
              <div className="space-y-3">
                {detail.items.map(it => (
                  <div key={it.id} className="border border-gray-100 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700">{it.sku}</span>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-gray-500">{it.title}</span>
                        <span className={`px-1.5 py-0.5 rounded ${ITEM_STATUS[it.allocStatus]?.cls}`}>{ITEM_STATUS[it.allocStatus]?.label}</span>
                        <span className="text-gray-600">需 {it.qty} / 已分 <span className={it.allocQty < it.qty ? 'text-red-600 font-semibold' : 'text-emerald-600'}>{it.allocQty}</span></span>
                      </div>
                    </div>
                    {it.pieces.length > 0 ? (
                      <table className="w-full text-xs">
                        <thead className="text-gray-400">
                          <tr>
                            <th className="text-left py-1">吊牌编码</th>
                            <th className="text-left py-1">货位（FIFO 最早入库优先）</th>
                            <th className="text-right py-1">取货数量</th>
                          </tr>
                        </thead>
                        <tbody>
                          {it.pieces.map(p => (
                            <tr key={p.tagId} className="border-t border-gray-50">
                              <td className="py-1.5">{p.code} <span className="text-gray-400">{p.name}</span></td>
                              <td className="py-1.5 text-blue-600">{p.rackName || '未知货架'} · 第{p.level}层 · 第{p.slot}槽</td>
                              <td className="py-1.5 text-right font-medium">{p.qty}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : <p className="text-xs text-gray-400">尚未分配货位</p>}
                  </div>
                ))}
              </div>
              <div className="flex gap-2 mt-5">
                {admin && detail.status !== 'cancelled' && (
                  <button onClick={() => doAllocate(detail.id)} disabled={loading}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50">重新分配</button>
                )}
                {detail.status !== 'cancelled' && detail.status !== 'picked' && detail.allocatedQty > 0 && (
                  <button onClick={() => doPick(detail.id)} disabled={loading}
                    className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm hover:bg-emerald-700 disabled:opacity-50">标记配货完成</button>
                )}
                {admin && detail.status !== 'cancelled' && (
                  <button onClick={() => doCancel(detail.id)} disabled={loading}
                    className="px-4 py-2 bg-red-50 text-red-600 rounded-lg text-sm hover:bg-red-100 disabled:opacity-50">取消订单</button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {msg && (
        <div className="mt-4 px-4 py-3 bg-gray-50 border border-gray-100 rounded-lg text-sm text-gray-600">{msg}</div>
      )}
    </div>
  )
}
