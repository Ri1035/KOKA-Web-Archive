import { useState, useEffect } from 'react'
import { api } from '../lib/api'
import type { OutboundOrder } from '../lib/types'

export default function Picking() {
  const [orders, setOrders] = useState<OutboundOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'pending' | 'completed' | 'all'>('pending')

  const load = () => {
    api.getOutbound().then(all => {
      setOrders(all)
    }).finally(() => setLoading(false))
  }

  useEffect(load, [])

  const pending = orders.filter(o => o.status === 'pending')
  const completed = orders.filter(o => o.status === 'completed')
  const displayed = filter === 'pending' ? pending : filter === 'completed' ? completed : orders

  const pick = async (id: string, locationId: string) => {
    try {
      await api.pickOutbound(id, locationId)
      load()
    } catch (e) {
      alert('配货失败: ' + (e as Error).message)
    }
  }

  if (loading) return <div className="p-8 text-gray-500">加载中...</div>

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">配货工作台</h2>
          <p className="text-gray-500 text-sm mt-1">处理待出库订单，执行配货操作</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setFilter('pending')} className={`px-4 py-2 rounded-lg text-sm ${filter === 'pending' ? 'bg-amber-600 text-white' : 'bg-white text-gray-600 border border-gray-200'}`}>
            待配货 ({pending.length})
          </button>
          <button onClick={() => setFilter('completed')} className={`px-4 py-2 rounded-lg text-sm ${filter === 'completed' ? 'bg-green-600 text-white' : 'bg-white text-gray-600 border border-gray-200'}`}>
            已完成 ({completed.length})
          </button>
          <button onClick={() => setFilter('all')} className={`px-4 py-2 rounded-lg text-sm ${filter === 'all' ? 'bg-gray-700 text-white' : 'bg-white text-gray-600 border border-gray-200'}`}>
            全部
          </button>
        </div>
      </div>

      {displayed.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-16 text-center text-gray-400">
          {filter === 'pending' ? '没有待配货的订单' : '暂无数据'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayed.map(o => (
            <div key={o.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-mono text-xs text-gray-400">{o.orderNo}</p>
                  <h3 className="font-semibold text-gray-800 mt-1">{o.productName}</h3>
                  <p className="text-sm text-gray-500">{o.productSku}</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs ${
                  o.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                }`}>
                  {o.status === 'completed' ? '已完成' : '待配货'}
                </span>
              </div>
              <div className="space-y-1 text-sm text-gray-600 border-t border-gray-50 pt-3">
                <div className="flex justify-between">
                  <span className="text-gray-400">仓库</span>
                  <span>{o.warehouseName || '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">库位</span>
                  <span className="font-mono">{o.locationCode || '未指定'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">数量</span>
                  <span className="font-semibold text-gray-800">{o.quantity}</span>
                </div>
              </div>
              {o.status === 'pending' && (
                <button
                  onClick={() => {
                    const locId = prompt('请输入配货库位 ID：', o.locationId || '')
                    if (locId) pick(o.id, locId)
                  }}
                  className="w-full mt-4 px-4 py-2 bg-amber-600 text-white rounded-lg text-sm hover:bg-amber-700"
                >
                  执行配货
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
