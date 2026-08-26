import { useState, useEffect, useCallback } from 'react'
import { api } from '../lib/api'
import type { StockMovement } from '../lib/types'

const typeLabel: Record<string, string> = {
  inbound: '入库',
  outbound: '出库',
  transfer: '调货',
  adjust: '调整',
}

const typeColor: Record<string, string> = {
  inbound: 'bg-emerald-50 text-emerald-700',
  outbound: 'bg-red-50 text-red-600',
  transfer: 'bg-blue-50 text-blue-700',
  adjust: 'bg-amber-50 text-amber-700',
}

function fmtTime(ts: number) {
  const d = new Date(ts)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

function parseLoc(loc: string | null) {
  if (!loc) return null
  try { return JSON.parse(loc) } catch { return null }
}

export default function Ledger() {
  const [items, setItems] = useState<StockMovement[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [limit, setLimit] = useState(100)

  const load = useCallback(() => {
    setLoading(true)
    api.getMovements(limit)
      .then(setItems)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [limit])

  useEffect(load, [load])

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800">库存台账</h2>
          <p className="text-gray-500 text-sm mt-1">入库 · 出库 · 调货 · 操作留痕</p>
        </div>
        <div className="flex items-center gap-2">
          <select value={limit} onChange={e => setLimit(+e.target.value)} className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white">
            <option value={50}>50 条</option>
            <option value={100}>100 条</option>
            <option value={200}>200 条</option>
          </select>
          <button onClick={load} className="px-3 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">刷新</button>
        </div>
      </div>

      {error && <div className="mb-6 bg-red-50 border border-red-200 text-red-600 rounded-lg p-4 text-sm">{error}</div>}

      {loading ? (
        <div className="text-gray-500">加载中...</div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-16 text-center text-gray-400">
          <p className="text-3xl mb-3">📒</p>
          <p>暂无台账记录</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left text-gray-500 text-xs">
                  <th className="px-4 py-3">时间</th>
                  <th className="px-4 py-3">类型</th>
                  <th className="px-4 py-3">编码</th>
                  <th className="px-4 py-3">变更内容</th>
                  <th className="px-4 py-3">操作人</th>
                  <th className="px-4 py-3">备注</th>
                </tr>
              </thead>
              <tbody>
                {items.map(m => {
                  const from = parseLoc(m.fromLocation)
                  const to = parseLoc(m.toLocation)
                  return (
                    <tr key={m.id} className="border-t border-gray-50">
                      <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{fmtTime(m.createdAt)}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs ${typeColor[m.type] || 'bg-gray-50 text-gray-500'}`}>
                          {typeLabel[m.type] || m.type}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold text-gray-800">{m.code}</td>
                      <td className="px-4 py-3 text-gray-600">
                        {m.type === 'inbound' && to && `入库 → 货架 ${to.rackId?.slice(0, 4)} 第${to.level}层 第${to.slot}位`}
                        {m.type === 'outbound' && from && `从货架 ${from.rackId?.slice(0, 4)} 第${from.level}层 出库`}
                        {m.type === 'transfer' && from && to && `货架 ${from.rackId?.slice(0, 4)} ${from.level}层${from.slot}位 → 货架 ${to.rackId?.slice(0, 4)} ${to.level}层${to.slot}位`}
                        {m.type === 'adjust' && '库存调整'}
                      </td>
                      <td className="px-4 py-3 text-gray-600">{m.operator}</td>
                      <td className="px-4 py-3 text-gray-400">{m.remark || '-'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
