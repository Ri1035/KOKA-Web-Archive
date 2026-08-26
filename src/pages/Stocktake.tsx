import { useState, useEffect, useCallback } from 'react'
import { api } from '../lib/api'
import type { Stocktake } from '../lib/types'

type StocktakeItem = {
  id: string
  tagSeriesId: string
  code: string
  name: string
  location: string | null
  systemQty: number
  actualQty: number | null
  diff: number | null
}

type StocktakeDetail = Stocktake & { items: StocktakeItem[] }

const statusLabel: Record<string, string> = {
  draft: '草稿',
  in_progress: '进行中',
  completed: '已完成',
}
const statusColor: Record<string, string> = {
  draft: 'bg-gray-50 text-gray-500',
  in_progress: 'bg-blue-50 text-blue-700',
  completed: 'bg-emerald-50 text-emerald-700',
}

export default function Stocktake() {
  const [list, setList] = useState<Stocktake[]>([])
  const [detail, setDetail] = useState<StocktakeDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [name, setName] = useState('')
  const [creating, setCreating] = useState(false)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState('')
  const [isAdmin, setIsAdmin] = useState(() => (localStorage.getItem('box_wms_user') || '').includes('"role":"admin"'))

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  const load = useCallback(() => {
    setLoading(true)
    api.getStocktakes()
      .then(setList)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  useEffect(load, [load])

  const openDetail = async (id: string) => {
    const d = await api.getStocktake(id)
    setDetail(d)
  }

  const create = async () => {
    setCreating(true)
    try {
      const res = await api.createStocktake(name.trim())
      showToast(`盘点单已生成（${res.itemCount} 项）`)
      setName('')
      load()
    } catch (e) {
      alert('生成失败：' + (e as Error).message)
    } finally {
      setCreating(false)
    }
  }

  const saveItems = async () => {
    if (!detail) return
    setSaving(true)
    try {
      const records = detail.items.map(i => ({ itemId: i.id, actualQty: i.actualQty ?? 0 }))
      await api.updateStocktakeItems(detail.id, records)
      showToast('盘点数据已保存')
      openDetail(detail.id)
    } catch (e) {
      alert('保存失败：' + (e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  const complete = async () => {
    if (!detail) return
    if (!confirm('确认完成盘点？完成后将生成盈亏记录。')) return
    try {
      const summary = await api.completeStocktake(detail.id)
      showToast(`盘点完成：盈亏 ${summary.profitLoss?.length || 0} 项`)
      setDetail(null)
      load()
    } catch (e) {
      alert('完成失败：' + (e as Error).message)
    }
  }

  if (!isAdmin) {
    return (
      <div className="p-8">
        <div className="bg-amber-50 border border-amber-200 text-amber-700 rounded-xl p-6 text-sm">
          🔒 盘点功能仅管理员可用，请以管理员身份登录。
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800">盘点管理</h2>
          <p className="text-gray-500 text-sm mt-1">生成盘点清单 · 录入实物数量 · 自动盈亏对比</p>
        </div>
        <div className="flex gap-2">
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="盘点单名称（可选）"
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 w-48"
          />
          <button onClick={create} disabled={creating} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50">
            {creating ? '生成中...' : '+ 新建盘点'}
          </button>
        </div>
      </div>

      {error && <div className="mb-6 bg-red-50 border border-red-200 text-red-600 rounded-lg p-4 text-sm">{error}</div>}

      {loading ? (
        <div className="text-gray-500">加载中...</div>
      ) : list.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-16 text-center text-gray-400">
          <p className="text-3xl mb-3">📋</p>
          <p>暂无盘点单，点击「新建盘点」生成</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left text-gray-500 text-xs">
                  <th className="px-4 py-3">名称</th>
                  <th className="px-4 py-3">状态</th>
                  <th className="px-4 py-3">创建人</th>
                  <th className="px-4 py-3">创建时间</th>
                  <th className="px-4 py-3">完成时间</th>
                  <th className="px-4 py-3">操作</th>
                </tr>
              </thead>
              <tbody>
                {list.map(st => (
                  <tr key={st.id} className="border-t border-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-800">{st.name}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs ${statusColor[st.status] || 'bg-gray-50'}`}>{statusLabel[st.status] || st.status}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{st.createdBy || '-'}</td>
                    <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{new Date(st.createdAt).toLocaleString()}</td>
                    <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{st.completedAt ? new Date(st.completedAt).toLocaleString() : '-'}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => openDetail(st.id)} className="px-3 py-1.5 rounded-lg text-xs bg-blue-50 text-blue-700 hover:bg-blue-100">
                        {st.status === 'completed' ? '查看' : '录入'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 盘点详情弹窗 */}
      {detail && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-800">{detail.name}</h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  共 {detail.items.length} 项 · 已录 {detail.items.filter(i => i.actualQty != null).length} 项
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={saveItems} disabled={saving} className="px-3 py-1.5 rounded-lg text-xs bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50">
                  {saving ? '保存中...' : '💾 保存'}
                </button>
                <button onClick={complete} className="px-3 py-1.5 rounded-lg text-xs bg-emerald-600 text-white hover:bg-emerald-700">✓ 完成盘点</button>
                <button onClick={() => setDetail(null)} className="px-3 py-1.5 rounded-lg text-xs bg-gray-100 text-gray-600 hover:bg-gray-200">✕</button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 text-left text-gray-500 text-xs">
                      <th className="px-4 py-3">编码</th>
                      <th className="px-4 py-3">俗名</th>
                      <th className="px-4 py-3">系统</th>
                      <th className="px-4 py-3">实物数量</th>
                      <th className="px-4 py-3">盈亏</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detail.items.map(item => (
                      <tr key={item.id} className="border-t border-gray-50">
                        <td className="px-4 py-3 font-mono font-semibold text-gray-800">{item.code}</td>
                        <td className="px-4 py-3 text-gray-600">{item.name}</td>
                        <td className="px-4 py-3">
                          <span className={item.systemQty > 0 ? 'text-emerald-600' : 'text-gray-400'}>
                            {item.systemQty > 0 ? '在架' : '出库'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="number" min={0} max={1}
                            value={item.actualQty ?? ''}
                            onChange={e => {
                              const val = e.target.value === '' ? null : Math.max(0, Math.min(1, +e.target.value))
                              setDetail({ ...detail, items: detail.items.map(x => x.id === item.id ? { ...x, actualQty: val, diff: val == null ? null : val - x.systemQty } : x) })
                            }}
                            placeholder="未录"
                            className="w-20 px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                          />
                        </td>
                        <td className="px-4 py-3">
                          {item.diff == null ? (
                            <span className="text-gray-300">-</span>
                          ) : item.diff === 0 ? (
                            <span className="text-emerald-600">平</span>
                          ) : (
                            <span className={`font-semibold ${item.diff > 0 ? 'text-amber-600' : 'text-red-600'}`}>
                              {item.diff > 0 ? `盈 +${item.diff}` : `亏 ${item.diff}`}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-sm px-4 py-2 rounded-lg shadow-lg z-50">{toast}</div>
      )}
    </div>
  )
}
