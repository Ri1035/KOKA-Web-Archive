import { useState, useEffect } from 'react'
import { api } from '../lib/api'
import type { OutboundOrder, Warehouse, Product, Location } from '../lib/types'

export default function Outbound() {
  const [orders, setOrders] = useState<OutboundOrder[]>([])
  const [warehouses, setWarehouses] = useState<Warehouse[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [locations, setLocations] = useState<Location[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ warehouseId: '', productId: '', quantity: 0, locationId: '', operator: '', remark: '' })

  const load = () => {
    Promise.all([
      api.getOutbound(),
      api.getWarehouses(),
      api.getProducts(),
    ]).then(([ords, whs, prods]) => {
      setOrders(ords)
      setWarehouses(whs)
      setProducts(prods)
    }).finally(() => setLoading(false))
  }

  useEffect(load, [])

  useEffect(() => {
    if (form.warehouseId) {
      api.getLocations(form.warehouseId).then(setLocations)
    } else {
      setLocations([])
    }
  }, [form.warehouseId])

  const submit = async () => {
    await api.createOutbound(form)
    setShowForm(false)
    setForm({ warehouseId: '', productId: '', quantity: 0, locationId: '', operator: '', remark: '' })
    load()
  }

  const pick = async (id: string, locationId: string) => {
    try {
      await api.pickOutbound(id, locationId)
      load()
    } catch (e) {
      alert('出库失败: ' + (e as Error).message)
    }
  }

  if (loading) return <div className="p-8 text-gray-500">加载中...</div>

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">出库管理</h2>
          <p className="text-gray-500 text-sm mt-1">创建和管理出库订单</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="px-4 py-2 bg-rose-600 text-white rounded-lg text-sm hover:bg-rose-700"
        >
          + 新建出库
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">单号</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">商品</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">仓库</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">库位</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">数量</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">状态</th>
              <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {orders.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-12 text-gray-400">暂无出库单</td></tr>
            ) : orders.map(o => (
              <tr key={o.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm font-mono text-gray-700">{o.orderNo}</td>
                <td className="px-6 py-4 text-sm text-gray-800">{o.productName} ({o.productSku})</td>
                <td className="px-6 py-4 text-sm text-gray-600">{o.warehouseName || '-'}</td>
                <td className="px-6 py-4 text-sm text-gray-600 font-mono">{o.locationCode || '-'}</td>
                <td className="px-6 py-4 text-sm text-gray-800 font-semibold">{o.quantity}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    o.status === 'completed' ? 'bg-green-100 text-green-700' :
                    o.status === 'picking' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {o.status === 'completed' ? '已完成' : o.status === 'picking' ? '配货中' : '待出库'}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  {o.status === 'pending' && (
                    <button
                      onClick={() => {
                        const locId = prompt('请输入出库库位 ID：', o.locationId || '')
                        if (locId) pick(o.id, locId)
                      }}
                      className="text-rose-600 hover:underline text-sm"
                    >
                      执行出库
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-[480px] shadow-xl">
            <h3 className="text-lg font-semibold mb-4">新建出库单</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">出库仓库 *</label>
                <select value={form.warehouseId} onChange={e => setForm({ ...form, warehouseId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500">
                  <option value="">选择仓库</option>
                  {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">商品 *</label>
                <select value={form.productId} onChange={e => setForm({ ...form, productId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500">
                  <option value="">选择商品</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">出库数量 *</label>
                <input type="number" value={form.quantity} onChange={e => setForm({ ...form, quantity: +e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">指定库位</label>
                <select value={form.locationId} onChange={e => setForm({ ...form, locationId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500">
                  <option value="">不指定</option>
                  {locations.map(l => <option key={l.id} value={l.id}>{l.code} - {l.zone} {l.shelf}/{l.level}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">操作人</label>
                <input value={form.operator} onChange={e => setForm({ ...form, operator: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">备注</label>
                <input value={form.remark} onChange={e => setForm({ ...form, remark: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500" />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={submit} className="flex-1 px-4 py-2 bg-rose-600 text-white rounded-lg text-sm hover:bg-rose-700">确定</button>
              <button onClick={() => setShowForm(false)} className="flex-1 px-4 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm hover:bg-gray-200">取消</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
