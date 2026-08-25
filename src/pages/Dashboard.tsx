import { useState, useEffect } from 'react'
import { api } from '../lib/api'
import type { Stats } from '../lib/types'

type Page = 'dashboard' | 'warehouses' | 'products' | 'inventory' | 'inbound' | 'outbound' | 'picking'

export default function Dashboard({ onNavigate }: { onNavigate: (page: Page) => void }) {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.getStats().then(setStats).catch(e => setError(e.message)).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="p-8 text-gray-500">加载中...</div>
  if (error) return (
    <div className="p-8">
      <div className="text-red-500 mb-4">{error}</div>
      <p className="text-gray-400 text-sm">提示：请先初始化数据库（运行 npx wrangler d1 execute ... 创建表）</p>
    </div>
  )
  if (!stats) return null

  const cards = [
    { label: '仓库数', value: stats.warehouses, color: 'bg-blue-500', page: 'warehouses' as Page },
    { label: '商品数', value: stats.products, color: 'bg-emerald-500', page: 'products' as Page },
    { label: '库存记录', value: stats.inventoryRecords, color: 'bg-amber-500', page: 'inventory' as Page },
    { label: '总库存量', value: stats.totalQuantity, color: 'bg-purple-500', page: 'inventory' as Page },
    { label: '待入库', value: stats.pendingInbound, color: 'bg-cyan-500', page: 'inbound' as Page },
    { label: '待出库', value: stats.pendingOutbound, color: 'bg-rose-500', page: 'outbound' as Page },
  ]

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-1">总览面板</h2>
      <p className="text-gray-500 text-sm mb-6">仓库管理系统数据概览</p>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {cards.map((card) => (
          <button
            key={card.label}
            onClick={() => onNavigate(card.page)}
            className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 text-left hover:shadow-md transition-shadow"
          >
            <div className={`w-12 h-12 ${card.color} rounded-lg mb-4 flex items-center justify-center`}>
              <span className="text-white text-xl font-bold">{card.value}</span>
            </div>
            <p className="text-gray-600 text-sm">{card.label}</p>
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="font-semibold text-gray-800 mb-4">快速操作</h3>
        <div className="flex flex-wrap gap-3">
          <button onClick={() => onNavigate('inbound')} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">
            新建入库
          </button>
          <button onClick={() => onNavigate('outbound')} className="px-4 py-2 bg-rose-600 text-white rounded-lg text-sm hover:bg-rose-700">
            新建出库
          </button>
          <button onClick={() => onNavigate('picking')} className="px-4 py-2 bg-amber-600 text-white rounded-lg text-sm hover:bg-amber-700">
            配货工作台
          </button>
        </div>
      </div>
    </div>
  )
}
