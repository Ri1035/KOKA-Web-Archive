import { useState, useEffect, useCallback } from 'react'
import { api, auth } from '../lib/api'
import type { ManagedUser } from '../lib/types'

function fmtDate(t: number | null | undefined) {
  if (!t) return '—'
  const d = new Date(t)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const emptyForm = { username: '', displayName: '', password: '', role: 'picker' as 'admin' | 'picker' }

export default function Users() {
  const [isAdmin] = useState(auth.isAdmin)
  const [users, setUsers] = useState<ManagedUser[]>([])
  const [form, setForm] = useState(emptyForm)
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<ManagedUser | null>(null)
  const [editForm, setEditForm] = useState({ displayName: '', role: 'picker' as 'admin' | 'picker', password: '' })
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')

  const load = useCallback(async () => {
    try { setUsers(await api.getUsers()) }
    catch (e) { setMsg('读取用户失败：' + (e as Error).message) }
  }, [])

  useEffect(() => { load() }, [load])

  const create = async () => {
    if (!form.username.trim()) { setMsg('请填写用户名'); return }
    if (form.password.length < 6) { setMsg('密码至少 6 位'); return }
    setLoading(true)
    try {
      await api.createUser({
        username: form.username.trim(), password: form.password,
        displayName: form.displayName.trim() || form.username.trim(), role: form.role,
      })
      setMsg(`已创建账号 ${form.username}（${form.role === 'admin' ? '管理员' : '配货员'}）`)
      setForm(emptyForm)
      setCreating(false)
      load()
    } catch (e) { setMsg('创建失败：' + (e as Error).message) }
    setLoading(false)
  }

  const openEdit = (u: ManagedUser) => {
    setEditing(u)
    setEditForm({ displayName: u.displayName, role: u.role, password: '' })
  }

  const saveEdit = async () => {
    if (!editing) return
    setLoading(true)
    try {
      const payload: { displayName?: string; role?: string; password?: string } = {
        displayName: editForm.displayName.trim() || editing.displayName,
        role: editForm.role,
      }
      if (editForm.password) {
        if (editForm.password.length < 6) { setMsg('密码至少 6 位'); setLoading(false); return }
        payload.password = editForm.password
      }
      await api.updateUser(editing.id, payload)
      setMsg(`已更新 ${editing.username}${editForm.password ? '（密码已重置，该账号需重新登录）' : ''}`)
      setEditing(null)
      load()
    } catch (e) { setMsg('更新失败：' + (e as Error).message) }
    setLoading(false)
  }

  const remove = async (u: ManagedUser) => {
    if (!confirm(`确认删除账号 ${u.username}（${u.displayName}）？`)) return
    setLoading(true)
    try {
      await api.deleteUser(u.id)
      setMsg(`已删除账号 ${u.username}`)
      load()
    } catch (e) { setMsg('删除失败：' + (e as Error).message) }
    setLoading(false)
  }

  if (!isAdmin) {
    return (
      <div className="p-8">
        <div className="bg-amber-50 border border-amber-200 text-amber-700 rounded-xl p-6 text-sm">
          🔒 用户管理仅管理员可用。
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex items-start justify-between mb-5 flex-wrap gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-1">用户管理</h2>
          <p className="text-gray-500 text-sm">
            管理配货员与管理员账号 · 配货员可看货/配货，管理员可配置与同步（共 {users.length} 个账号）
          </p>
        </div>
        <button onClick={() => setCreating(!creating)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">
          {creating ? '收起' : '+ 新增账号'}
        </button>
      </div>

      {creating && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-5">
          <h3 className="font-semibold text-gray-800 mb-4">新增账号</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs text-gray-400 mb-1">用户名（登录用）</label>
              <input value={form.username} onChange={e => setForm({ ...form, username: e.target.value })}
                placeholder="如 picker01"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-blue-400" />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">显示名</label>
              <input value={form.displayName} onChange={e => setForm({ ...form, displayName: e.target.value })}
                placeholder="如 张三"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-blue-400" />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">初始密码（≥6 位）</label>
              <input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-blue-400" />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">角色</label>
              <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value as 'admin' | 'picker' })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-blue-400">
                <option value="picker">配货员（找货/配货）</option>
                <option value="admin">管理员（全部权限）</option>
              </select>
            </div>
          </div>
          <button onClick={create} disabled={loading}
            className="mt-4 px-5 py-2 bg-emerald-600 text-white rounded-lg text-sm hover:bg-emerald-700 disabled:opacity-50">
            ✅ 创建账号
          </button>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr className="text-gray-500 text-xs">
              <th className="px-4 py-3 text-left">用户名</th>
              <th className="px-4 py-3 text-left">显示名</th>
              <th className="px-4 py-3 text-left">角色</th>
              <th className="px-4 py-3 text-left">创建时间</th>
              <th className="px-4 py-3 text-right">操作</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-10 text-center text-gray-400">
                暂无账号。如需启用登录功能，请先在「系统设置」开启账号登录，再回到这里创建账号。
              </td></tr>
            )}
            {users.map(u => (
              <tr key={u.id} className="border-t border-gray-50">
                <td className="px-4 py-3 font-medium">{u.username}</td>
                <td className="px-4 py-3 text-gray-600">{u.displayName}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded text-xs ${u.role === 'admin' ? 'bg-amber-50 text-amber-700' : 'bg-gray-100 text-gray-600'}`}>
                    {u.role === 'admin' ? '管理员' : '配货员'}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-400 text-xs">{fmtDate(u.createdAt)}</td>
                <td className="px-4 py-3 text-right">
                  <div className="flex gap-1 justify-end">
                    <button onClick={() => openEdit(u)}
                      className="px-2 py-1 bg-gray-100 text-gray-600 rounded hover:bg-gray-200 text-xs">编辑</button>
                    <button onClick={() => remove(u)} disabled={loading}
                      className="px-2 py-1 bg-red-50 text-red-600 rounded hover:bg-red-100 text-xs disabled:opacity-50">删除</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 编辑弹窗 */}
      {editing && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setEditing(null)}>
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h3 className="font-semibold text-gray-800">编辑账号 · {editing.username}</h3>
              <button onClick={() => setEditing(null)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <div className="p-5 space-y-3">
              <div>
                <label className="block text-xs text-gray-400 mb-1">显示名</label>
                <input value={editForm.displayName} onChange={e => setEditForm({ ...editForm, displayName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-blue-400" />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">角色</label>
                <select value={editForm.role} onChange={e => setEditForm({ ...editForm, role: e.target.value as 'admin' | 'picker' })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-blue-400">
                  <option value="picker">配货员</option>
                  <option value="admin">管理员</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">重置密码（留空 = 不修改）</label>
                <input type="password" value={editForm.password}
                  onChange={e => setEditForm({ ...editForm, password: e.target.value })}
                  placeholder="≥6 位；重置后该账号需重新登录"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-blue-400" />
              </div>
              <button onClick={saveEdit} disabled={loading}
                className="w-full py-2.5 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50">
                保存
              </button>
            </div>
          </div>
        </div>
      )}

      {msg && (
        <div className="mt-4 px-4 py-3 bg-gray-50 border border-gray-100 rounded-lg text-sm text-gray-600">{msg}</div>
      )}
    </div>
  )
}
