import { useState, useEffect } from 'react'
import { api } from '../lib/api'
import type { InventoryItem, Warehouse } from '../lib/types'

export default function Inventory() {
  const [items, setItems] = useState<InventoryItem[]>([])
  const [warehouses, setWarehouses] = useState<Warehouse[]>([])
  const [loading, setLoading] = useState(true)
  const [whFilter, setWhFilter] = useState('')

  const load = () => {
    Promise.all([
      api.getInventory(whFilter || undefined),
      api.getWarehouses(),
    ]).then(([inv, whs]) => {
      setItems(inv)
      setWarehouses(whs)
    }).finally(() => setLoading(false))
  }

  useEffect(load, [whFilter])

  if (loading) return <div className="p-8 text-gray-500">加载中...</div>

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">库存查询</h2>
          <p className="text-gray-500 text-sm mt-1">查看各仓库实时库存</p>
        </div>
        <select
          value={whFilter}
          onChange={e => setWhFilter(e.target.value)}
          className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
        >
          <option value="">全部仓库</option>
          {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">SKU</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">商品名称</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">仓库</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">库位</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">数量</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">状态</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {items.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-12 text-gray-400">暂无库存数据</td></tr>
            ) : items.map(item => (
              <tr key={item.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm font-mono text-gray-700">{item.productSku}</td>
                <td className="px-6 py-4 text-sm text-gray-800">{item.productName}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{item.warehouseName || '-'}</td>
                <td className="px-6 py-4 text-sm text-gray-600 font-mono">{item.locationCode || '-'}</td>
                <td className="px-6 py-4 text-sm text-gray-800 font-semibold">{item.quantity}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs ${item.status === 'available' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                    {item.status === 'available' ? '可用' : '锁定'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
