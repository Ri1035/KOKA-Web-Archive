import { useState, useEffect } from 'react'
import { api } from '../lib/api'
import type { Warehouse } from '../lib/types'

export default function Warehouses() {
  const [items, setItems] = useState<Warehouse[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Warehouse | null>(null)
  const [form, setForm] = useState({ name: '', code: '', address: '' })

  const load = () => {
    api.getWarehouses().then(setItems).finally(() => setLoading(false))
  }

  useEffect(load, [])

  const submit = async () => {
    if (editing) {
      await api.updateWarehouse(editing.id, form)
    } else {
      await api.createWarehouse(form)
    }
    setShowForm(false)
    setEditing(null)
    setForm({ name: '', code: '', address: '' })
    load()
  }

  const remove = async (id: string) => {
    if (!confirm('确认删除此仓库？')) return
    await api.deleteWarehouse(id)
    load()
  }

  const edit = (w: Warehouse) => {
    setEditing(w)
    setForm({ name: w.name, code: w.code, address: w.address })
    setShowForm(true)
  }

  if (loading) return <div className="p-8 text-gray-500">加载中...</div>

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">仓库管理</h2>
          <p className="text-gray-500 text-sm mt-1">管理仓库基本信息</p>
        </div>
        <button
          onClick={() => { setEditing(null); setForm({ name: '', code: '', address: '' }); setShowForm(true) }}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
        >
          + 新增仓库
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">仓库名称</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">编码</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">地址</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">创建时间</th>
              <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {items.length === 0 ? (
              <tr><td colSpan={5} className="text-center py-12 text-gray-400">暂无数据</td></tr>
            ) : items.map(w => (
              <tr key={w.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm text-gray-800">{w.name}</td>
                <td className="px-6 py-4 text-sm text-gray-600 font-mono">{w.code}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{w.address || '-'}</td>
                <td className="px-6 py-4 text-sm text-gray-400">{new Date(w.createdAt).toLocaleDateString('zh-CN')}</td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => edit(w)} className="text-blue-600 hover:underline text-sm mr-3">编辑</button>
                  <button onClick={() => remove(w.id)} className="text-red-500 hover:underline text-sm">删除</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-96 shadow-xl">
            <h3 className="text-lg font-semibold mb-4">{editing ? '编辑仓库' : '新增仓库'}</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">仓库名称 *</label>
                <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">仓库编码 *</label>
                <input value={form.code} onChange={e => setForm({ ...form, code: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 font-mono" />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">地址</label>
                <input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })}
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
