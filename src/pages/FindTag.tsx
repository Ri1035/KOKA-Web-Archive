import { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import { api } from '../lib/api'
import type { Rack, TagSeries } from '../lib/types'

const LEVELS = 5 // 固定 5 层（含地面层）

// 常用 emoji 占位图选项
const EMOJIS = ['🏷️', '🎀', '👗', '👕', '🧢', '👜', '🧣', '👔', '👖', '👟', '⭐', '🌸', '🦋', '🌈', '🔥']

const levelLabel = (level: number) => (level === LEVELS ? `第${level}层（地面）` : `第${level}层`)

export default function FindTag() {
  const [racks, setRacks] = useState<Rack[]>([])
  const [tags, setTags] = useState<TagSeries[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<TagSeries | null>(null)
  const [form, setForm] = useState({ code: '', name: '', cardCount: 2, rackId: '', level: 1, slot: 1, emoji: '🏷️', imageUrl: '' })
  const [showRackForm, setShowRackForm] = useState(false)
  const [rackForm, setRackForm] = useState({ name: '', capacity: 4 })
  const [toast, setToast] = useState('')

  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({})

  const load = useCallback(() => {
    Promise.all([api.getRacks(), api.getTagSeries()])
      .then(([r, t]) => { setRacks(r); setTags(t) })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  useEffect(load, [load])

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  // 搜索匹配
  const matchedIds = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return new Set<string>()
    const set = new Set<string>()
    tags.forEach(t => {
      if (t.code.toLowerCase().includes(q) || t.name.toLowerCase().includes(q)) set.add(t.id)
    })
    return set
  }, [search, tags])

  const hasMatch = matchedIds.size > 0

  const locateFirstMatch = () => {
    if (matchedIds.size === 0) return
    const firstId = tags.find(t => matchedIds.has(t.id))?.id
    if (firstId && cardRefs.current[firstId]) {
      cardRefs.current[firstId]!.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }

  useEffect(() => {
    if (hasMatch) locateFirstMatch()
  }, [search])

  const openCreate = (rackId?: string, level?: number, slot?: number) => {
    setEditing(null)
    const r = racks[0]
    setForm({
      code: '',
      name: '',
      cardCount: 2,
      rackId: rackId || r?.id || '',
      level: level || 1,
      slot: slot || 1,
      emoji: EMOJIS[Math.floor(Math.random() * EMOJIS.length)],
      imageUrl: '',
    })
    setShowForm(true)
  }

  const openEdit = (t: TagSeries) => {
    setEditing(t)
    setForm({
      code: t.code,
      name: t.name,
      cardCount: t.cardCount,
      rackId: t.rackId,
      level: t.level,
      slot: t.slot,
      emoji: t.emoji || '🏷️',
      imageUrl: t.imageUrl || '',
    })
    setShowForm(true)
  }

  const submit = async () => {
    if (!form.code || !form.name || !form.rackId) {
      alert('请填写编码、俗名并选择货架')
      return
    }
    if (editing) {
      await api.updateTagSeries(editing.id, form)
      showToast('已更新')
    } else {
      await api.createTagSeries(form)
      showToast('已新增')
    }
    setShowForm(false)
    load()
  }

  const remove = async (t: TagSeries) => {
    if (!confirm(`确认删除 ${t.code}（${t.name}）？`)) return
    await api.deleteTagSeries(t.id)
    showToast('已删除')
    load()
  }

  const submitRack = async () => {
    if (!rackForm.name) return
    await api.createRack(rackForm)
    setShowRackForm(false)
    setRackForm({ name: '', capacity: 4 })
    load()
  }

  const removeRack = async (r: Rack) => {
    if (!confirm(`确认删除货架「${r.name}」？货架下的吊牌套需先移走。`)) return
    await api.deleteRack(r.id)
    showToast('货架已删除')
    load()
  }

  const createDefaultRacks = async () => {
    for (const name of ['A', 'B', 'C']) {
      await api.createRack({ name, capacity: 4 })
    }
    showToast('已创建货架 A / B / C')
    load()
  }

  if (loading) return <div className="p-8 text-gray-500">加载中...</div>

  // 当前货架的槽位可用性
  const slotOccupied = (rackId: string, level: number, slot: number, excludeId?: string) =>
    tags.some(t => t.rackId === rackId && t.level === level && t.slot === slot && t.id !== excludeId)

  const renderTagCard = (t: TagSeries | null, rackId: string, level: number, slot: number) => {
    const isMatched = t ? matchedIds.has(t.id) : false

    if (!t) {
      return (
        <button
          onClick={() => openCreate(rackId, level, slot)}
          className="w-full aspect-[3/4] rounded-lg border-2 border-dashed border-gray-200 hover:border-blue-400 hover:bg-blue-50/50 transition-colors flex flex-col items-center justify-center gap-1 text-gray-300 hover:text-blue-500 group"
          title="点击新增吊牌套"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
          </svg>
          <span className="text-[10px]">空位</span>
        </button>
      )
    }

    return (
      <div
        ref={el => { cardRefs.current[t.id] = el }}
        className={`w-full aspect-[3/4] rounded-lg border overflow-hidden flex flex-col transition-all relative ${
          isMatched
            ? 'border-amber-400 ring-4 ring-amber-200 shadow-lg shadow-amber-100 animate-pulse'
            : 'border-gray-200 shadow-sm hover:shadow-md'
        }`}
        style={isMatched ? { zIndex: 10 } : undefined}
      >
        {/* 图片占位区：emoji 占位，预留图片插槽 */}
        <div className="flex-1 bg-gradient-to-br from-slate-50 to-slate-100 relative flex items-center justify-center overflow-hidden">
          {t.imageUrl ? (
            <img src={t.imageUrl} alt={t.name} className="w-full h-full object-cover" />
          ) : (
            <span className="text-3xl">{t.emoji || '🏷️'}</span>
          )}
          {/* 图片上传插槽角标（预留，后续接入真实上传） */}
          <span
            className="absolute bottom-1 right-1 w-5 h-5 rounded-md bg-white/80 border border-gray-200 flex items-center justify-center text-[10px] text-gray-400"
            title="图片上传插槽（预留）"
          >
            📷
          </span>
        </div>
        {/* 信息区 */}
        <div className={`px-2 py-1.5 ${isMatched ? 'bg-amber-50' : 'bg-white'}`}>
          <p className="font-mono text-xs font-bold text-gray-800 truncate">{t.code}</p>
          <p className="text-[11px] text-gray-500 truncate">{t.name}</p>
          <p className="text-[10px] text-blue-600 mt-0.5">{t.cardCount} 张/套</p>
        </div>
        {/* 操作 */}
        <div className={`absolute top-1 right-1 flex gap-1 opacity-0 hover:opacity-100 transition-opacity`}>
          <button
            onClick={() => openEdit(t)}
            className="w-6 h-6 rounded bg-blue-500 text-white text-xs flex items-center justify-center shadow"
            title="编辑"
          >✎</button>
          <button
            onClick={() => remove(t)}
            className="w-6 h-6 rounded bg-red-500 text-white text-xs flex items-center justify-center shadow"
            title="删除"
          >✕</button>
        </div>
        {isMatched && (
          <span className="absolute -top-2 left-1/2 -translate-x-1/2 bg-amber-500 text-white text-[10px] px-2 py-0.5 rounded-full whitespace-nowrap shadow">
            已找到
          </span>
        )}
      </div>
    )
  }

  return (
    <div className="p-8">
      {/* 顶部工具栏 */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">仓库找货</h2>
          <p className="text-gray-500 text-sm mt-1">吊牌货架可视化 · 共 {racks.length} 组货架 · {tags.length} 个系列</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowRackForm(true)}
            className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm hover:bg-gray-50"
          >
            + 新增货架
          </button>
          <button
            onClick={() => openCreate()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
          >
            + 新增吊牌套
          </button>
        </div>
      </div>

      {/* 搜索栏 */}
      <div className="mb-6 flex gap-3">
        <div className="relative flex-1 max-w-md">
          <svg className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="搜索系列编码或俗名，如：QC001 / 绿地款"
            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
          />
        </div>
        {search && (
          <button onClick={() => setSearch('')} className="px-3 py-2 text-sm text-gray-500 hover:text-gray-700">
            清除
          </button>
        )}
        {search && (
          <span className={`self-center text-sm ${hasMatch ? 'text-amber-600' : 'text-gray-400'}`}>
            {hasMatch ? `匹配 ${matchedIds.size} 个系列` : '未找到匹配'}
          </span>
        )}
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-600 rounded-lg p-4 text-sm">{error}</div>
      )}

      {/* 货架可视化 */}
      {racks.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-16 text-center">
          <p className="text-3xl mb-3">🗄️</p>
          <p className="text-gray-500 mb-4">还没有货架，请先创建货架</p>
          <button
            onClick={createDefaultRacks}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
          >
            一键创建默认货架 A / B / C
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <div className="flex gap-6 min-w-max">
            {racks.map(rack => (
              <div key={rack.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 w-56 flex-shrink-0">
                {/* 货架头 */}
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-bold text-gray-800 text-lg">货架 {rack.name}</h3>
                    <p className="text-xs text-gray-400">每层 {rack.capacity} 套 · {LEVELS} 层</p>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => setShowRackForm(true)}
                      className="w-6 h-6 rounded text-xs text-gray-400 hover:text-gray-600"
                      title="新增货架"
                    >＋</button>
                    <button
                      onClick={() => removeRack(rack)}
                      className="w-6 h-6 rounded text-xs text-gray-400 hover:text-red-500"
                      title="删除货架"
                    >✕</button>
                  </div>
                </div>

                {/* 5 层 */}
                <div className="space-y-3">
                  {Array.from({ length: LEVELS }, (_, i) => {
                    const level = i + 1
                    const rackTags = tags.filter(t => t.rackId === rack.id && t.level === level)
                    return (
                      <div key={level} className="relative">
                        {/* 层标签 */}
                        <div className="flex items-center justify-between mb-1 px-0.5">
                          <span className={`text-[10px] font-medium ${level === LEVELS ? 'text-amber-600' : 'text-gray-400'}`}>
                            {levelLabel(level)}
                          </span>
                          <span className="text-[10px] text-gray-300">{rackTags.length}/{rack.capacity}</span>
                        </div>
                        {/* 层主体 */}
                        <div className="bg-gradient-to-b from-gray-50 to-gray-100 rounded-lg border border-gray-100 p-1.5">
                          <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${rack.capacity}, minmax(0, 1fr))` }}>
                            {Array.from({ length: rack.capacity }, (_, j) => {
                              const slot = j + 1
                              const t = tags.find(x => x.rackId === rack.id && x.level === level && x.slot === slot) || null
                              return renderTagCard(t, rack.id, level, slot)
                            })}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 新增/编辑吊牌套弹窗 */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-[520px] shadow-xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">{editing ? `编辑 ${editing.code}` : '新增吊牌套'}</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">系列编码 *</label>
                <input
                  value={form.code}
                  onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })}
                  placeholder="如 QC001"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">业务俗名 *</label>
                <input
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="如 绿地款"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">套张数 *</label>
                <select
                  value={form.cardCount}
                  onChange={e => setForm({ ...form, cardCount: +e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                >
                  {[1, 2, 3, 4].map(n => <option key={n} value={n}>{n} 张/套{n === 2 ? '（常规）' : ''}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">存放货架 *</label>
                <select
                  value={form.rackId}
                  onChange={e => setForm({ ...form, rackId: e.target.value, slot: 1 })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                >
                  <option value="">选择货架</option>
                  {racks.map(r => <option key={r.id} value={r.id}>货架 {r.name}（每层{r.capacity}套）</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">层数 *</label>
                <select
                  value={form.level}
                  onChange={e => setForm({ ...form, level: +e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                >
                  {Array.from({ length: LEVELS }, (_, i) => (
                    <option key={i + 1} value={i + 1}>{levelLabel(i + 1)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">层内位置 *</label>
                <select
                  value={form.slot}
                  onChange={e => setForm({ ...form, slot: +e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                >
                  {(() => {
                    const cap = racks.find(r => r.id === form.rackId)?.capacity || 4
                    return Array.from({ length: cap }, (_, i) => (
                      <option key={i + 1} value={i + 1}>
                        第 {i + 1} 位{slotOccupied(form.rackId, form.level, i + 1, editing?.id) ? '（已占用）' : ''}
                      </option>
                    ))
                  })()}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">占位图（emoji）</label>
                <div className="flex flex-wrap gap-1">
                  {EMOJIS.map(e => (
                    <button
                      key={e}
                      type="button"
                      onClick={() => setForm({ ...form, emoji: e })}
                      className={`w-9 h-9 rounded-lg text-lg flex items-center justify-center border ${
                        form.emoji === e ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >{e}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">图片 URL（预留）</label>
                <input
                  value={form.imageUrl}
                  onChange={e => setForm({ ...form, imageUrl: e.target.value })}
                  placeholder="后续接入真实图片后填写"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={submit} className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">确定</button>
              <button onClick={() => setShowForm(false)} className="flex-1 px-4 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm hover:bg-gray-200">取消</button>
            </div>
          </div>
        </div>
      )}

      {/* 新增货架弹窗 */}
      {showRackForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-[360px] shadow-xl">
            <h3 className="text-lg font-semibold mb-4">新增货架</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">货架名称 *</label>
                <input
                  value={rackForm.name}
                  onChange={e => setRackForm({ ...rackForm, name: e.target.value })}
                  placeholder="如 A、B、C"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">每层套数（3 或 4）</label>
                <select
                  value={rackForm.capacity}
                  onChange={e => setRackForm({ ...rackForm, capacity: +e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                >
                  <option value={4}>4 套/层</option>
                  <option value={3}>3 套/层</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={submitRack} className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">创建</button>
              <button onClick={() => setShowRackForm(false)} className="flex-1 px-4 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm hover:bg-gray-200">取消</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-sm px-4 py-2 rounded-lg shadow-lg z-50">
          {toast}
        </div>
      )}
    </div>
  )
}
