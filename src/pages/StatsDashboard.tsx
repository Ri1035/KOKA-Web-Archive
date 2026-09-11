import { useState, useEffect, useCallback } from 'react'
import { api } from '../lib/api'
import type { DashboardData } from '../lib/types'

export default function StatsDashboard() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [threshold, setThreshold] = useState(5)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(() => {
    setLoading(true)
    api.getDashboard(threshold)
      .then(setData)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [threshold])

  useEffect(load, [load])

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800">数据看板</h2>
          <p className="text-gray-500 text-sm mt-1">吊牌总览 · 部门/小店分布 · 库存预警</p>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-500">预警阈值（空槽位 ≥）</label>
          <input
            type="number" min={1} max={50}
            value={threshold}
            onChange={e => setThreshold(Math.max(1, +e.target.value || 5))}
            className="w-20 px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
          />
          <button onClick={load} className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">刷新</button>
        </div>
      </div>

      {error && <div className="mb-6 bg-red-50 border border-red-200 text-red-600 rounded-lg p-4 text-sm">{error}</div>}

      {loading ? (
        <div className="text-gray-500">加载中...</div>
      ) : data && (
        <div className="space-y-6">
          {/* 核心指标 */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <p className="text-3xl font-bold text-gray-800">{data.totalTags}</p>
              <p className="text-sm text-gray-500 mt-1">总吊牌套数</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <p className="text-3xl font-bold text-emerald-600">{data.inStock}</p>
              <p className="text-sm text-gray-500 mt-1">在架（物理在货架上）</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <p className="text-3xl font-bold text-blue-600">{data.totalStock ?? '—'}</p>
              <p className="text-sm text-gray-500 mt-1">库存总件数</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <p className="text-3xl font-bold text-red-500">{data.outOfStock}</p>
              <p className="text-sm text-gray-500 mt-1">缺货（库存为 0）</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <p className="text-3xl font-bold text-amber-600">{data.rackWarnings.length}</p>
              <p className="text-sm text-gray-500 mt-1">预警货架</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 部门分布 */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <h3 className="font-semibold text-gray-800 mb-4">按部门统计</h3>
              {data.departments.length === 0 ? (
                <p className="text-sm text-gray-400">暂无数据</p>
              ) : (
                <div className="space-y-3">
                  {data.departments.map(d => {
                    const pct = data.totalTags ? Math.round(d.count / data.totalTags * 100) : 0
                    return (
                      <div key={d.name}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-700">{d.name}</span>
                          <span className="text-gray-500">{d.count} 套 · {pct}%</span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full bg-blue-500 rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* 小店分布 */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <h3 className="font-semibold text-gray-800 mb-4">按小店统计</h3>
              {data.shops.length === 0 ? (
                <p className="text-sm text-gray-400">暂无数据</p>
              ) : (
                <div className="space-y-2 max-h-72 overflow-y-auto">
                  {data.shops.map(s => (
                    <div key={s.name} className="flex items-center justify-between text-sm px-3 py-2 bg-gray-50 rounded-lg">
                      <span className="text-gray-700">{s.name}<span className="text-gray-400 text-xs ml-2">{s.dept}</span></span>
                      <span className="text-gray-500 font-medium">{s.count} 套</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 库存预警 */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <h3 className="font-semibold text-gray-800 mb-4">🟡 库存预警（空槽位 ≥ {data.threshold}）</h3>
            {data.rackWarnings.length === 0 ? (
              <p className="text-sm text-gray-400">所有货架均在正常范围</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {data.rackWarnings.map(w => (
                  <div key={w.rackId} className="border border-amber-200 bg-amber-50 rounded-lg p-3">
                    <p className="font-semibold text-amber-800">货架 {w.rackName}</p>
                    <p className="text-sm text-amber-700 mt-1">已用 {w.used} / {w.total} · 空 {w.empty} 槽位</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
