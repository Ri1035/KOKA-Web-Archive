import { useState, useEffect, useCallback } from 'react'
import { api } from '../lib/api'
import type { OperationLog } from '../lib/types'

const actionLabel: Record<string, string> = {
  create: '新增',
  update: '编辑',
  delete: '删除',
  move: '移动',
  inbound: '入库',
  outbound: '出库',
  transfer: '调货',
  import: '导入',
  export: '导出',
  login: '登录',
  stocktake: '盘点',
  sync: '库存同步',
  sync_fetch: '库存拉取',
  sync_push: '库存推送',
  snapshot: '快照',
}

const actionColor: Record<string, string> = {
  create: 'bg-emerald-50 text-emerald-700',
  update: 'bg-blue-50 text-blue-700',
  delete: 'bg-red-50 text-red-600',
  move: 'bg-violet-50 text-violet-700',
  inbound: 'bg-emerald-50 text-emerald-700',
  outbound: 'bg-red-50 text-red-600',
  transfer: 'bg-blue-50 text-blue-700',
  import: 'bg-amber-50 text-amber-700',
  export: 'bg-gray-50 text-gray-500',
  login: 'bg-gray-50 text-gray-500',
  stocktake: 'bg-cyan-50 text-cyan-700',
  sync: 'bg-indigo-50 text-indigo-700',
  sync_fetch: 'bg-indigo-50 text-indigo-700',
  sync_push: 'bg-violet-50 text-violet-700',
  snapshot: 'bg-purple-50 text-purple-700',
}

const typeLabel: Record<string, string> = {
  tag_series: '吊牌',
  rack: '货架',
  department: '部门',
  shop: '小店',
  stocktake: '盘点',
  platform: '平台',
  platform_config: '平台配置',
  snapshot: '布局快照',
  settings: '系统设置',
}

function fmtTime(ts: number) {
  const d = new Date(ts)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`
}

export default function Logs() {
  const [items, setItems] = useState<OperationLog[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(() => {
    setLoading(true)
    api.getLogs(200)
      .then(setItems)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  useEffect(load, [load])

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800">操作日志</h2>
          <p className="text-gray-500 text-sm mt-1">新增 / 编辑 / 删除 / 移动 / 出入库 / 导入导出 全留痕</p>
        </div>
        <button onClick={load} className="px-3 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">刷新</button>
      </div>

      {error && <div className="mb-6 bg-red-50 border border-red-200 text-red-600 rounded-lg p-4 text-sm">{error}</div>}

      {loading ? (
        <div className="text-gray-500">加载中...</div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-16 text-center text-gray-400">
          <p className="text-3xl mb-3">📜</p>
          <p>暂无操作日志</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left text-gray-500 text-xs">
                  <th className="px-4 py-3">时间</th>
                  <th className="px-4 py-3">操作人</th>
                  <th className="px-4 py-3">动作</th>
                  <th className="px-4 py-3">对象</th>
                  <th className="px-4 py-3">内容</th>
                </tr>
              </thead>
              <tbody>
                {items.map(log => {
                  let detail = log.detail || ''
                  try {
                    const parsed = JSON.parse(detail)
                    detail = JSON.stringify(parsed)
                  } catch { /* 保持原文 */ }
                  return (
                    <tr key={log.id} className="border-t border-gray-50">
                      <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{fmtTime(log.createdAt)}</td>
                      <td className="px-4 py-3 text-gray-700">{log.username}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs ${actionColor[log.action] || 'bg-gray-50 text-gray-500'}`}>
                          {actionLabel[log.action] || log.action}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {typeLabel[log.targetType] || log.targetType}
                        {log.targetCode && <span className="ml-2 font-mono text-xs text-gray-500">{log.targetCode}</span>}
                      </td>
                      <td className="px-4 py-3 text-gray-500 font-mono text-xs max-w-md truncate" title={detail}>{detail || '-'}</td>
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
