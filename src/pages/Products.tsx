import { useState, useEffect } from 'react'
import { api } from '../lib/api'
import type { Product } from '../lib/types'

export default function Products() {
  const [items, setItems] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [keyword, setKeyword] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)
  const [form, setForm] = useState({ sku: '', name: '', barcode: '', category: '', unit: '个', spec: '' })

  const load = () => {
    api.getProducts(keyword || undefined).then(setItems).finally(() => setLoading(false))
  }

  useEffect(load, [keyword])

  const submit = async () => {
    if (editing) {
      await api.updateProduct(editing.id, form)
    } else {
      await api.createProduct(form)
    }
    setShowForm(false)
    setEditing(null)
    setForm({ sku: '', name: '', barcode: '', category: '', unit: '个', spec: '' })
    load()
  }

  const remove = async (id: string) => {
    if (!confirm('确认删除此商品？')) return
    await api.deleteProduct(id)
    load()
  }

  const edit = (p: Product) => {
    setEditing(p)
    setForm({ sku: p.sku, name: p.name, barcode: p.barcode, category: p.category, unit: p.unit, spec: p.spec })
    setShowForm(true)
  }

  if (loading) return <div className="p-8 text-gray-500">加载中...</div>

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">商品管理</h2>
          <p className="text-gray-500 text-sm mt-1">管理商品 SKU 信息</p>
        </div>
        <button
          onClick={() => { setEditing(null); setForm({ sku: '', name: '', barcode: '', category: '', unit: '个', spec: '' }); setShowForm(true) }}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
        >
          + 新增商品
        </button>
      </div>

      <div className="mb-4">
        <input
          value={keyword}
          onChange={e => setKeyword(e.target.value)}
          placeholder="搜索商品名称..."
          className="px-4 py-2 border border-gray-200 rounded-lg text-sm w-64 focus:outline-none focus:border-blue-500"
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">SKU</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">商品名称</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">条形码</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">分类</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">规格</th>
              <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {items.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-12 text-gray-400">暂无数据</td></tr>
            ) : items.map(p => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm font-mono text-gray-700">{p.sku}</td>
                <td className="px-6 py-4 text-sm text-gray-800">{p.name}</td>
                <td className="px-6 py-4 text-sm text-gray-600 font-mono">{p.barcode || '-'}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{p.category || '-'}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{p.spec || '-'}</td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => edit(p)} className="text-blue-600 hover:underline text-sm mr-3">编辑</button>
                  <button onClick={() => remove(p.id)} className="text-red-500 hover:underline text-sm">删除</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-[480px] shadow-xl">
            <h3 className="text-lg font-semibold mb-4">{editing ? '编辑商品' : '新增商品'}</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">SKU 编码 *</label>
                <input value={form.sku} onChange={e => setForm({ ...form, sku: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 font-mono" />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">商品名称 *</label>
                <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">条形码</label>
                <input value={form.barcode} onChange={e => setForm({ ...form, barcode: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 font-mono" />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">分类</label>
                <input value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">单位</label>
                <input value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">规格</label>
                <input value={form.spec} onChange={e => setForm({ ...form, spec: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500" />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={submit} className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">确定</button>
              <button onClick={() => setShowForm(false)} className="flex-1 px-4 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm hover:bg-gray-200">取消</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
