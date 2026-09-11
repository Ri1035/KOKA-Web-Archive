import { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import { api } from '../lib/api'
import type { Rack, TagSeries, Department, Shop } from '../lib/types'

// 常用 emoji 占位图选项
const EMOJIS = ['🏷️', '🎀', '👗', '👕', '🧢', '👜', '🧣', '👔', '👖', '👟', '⭐', '🌸', '🦋', '🌈', '🔥']

const levelLabel = (level: number, total: number) => (level === total ? `第${level}层（地面）` : `第${level}层`)

type FormState = {
  code: string
  name: string
  cardCount: number
  departmentId: string
  shopId: string
  rackId: string
  level: number
  slot: number
  emoji: string
  imageUrl: string
  // v4.0 电商平台编码映射（JSON 多平台或单编码）
  platformCode: string
}

const emptyForm: FormState = {
  code: '', name: '', cardCount: 2,
  departmentId: '', shopId: '', rackId: '',
  level: 1, slot: 1, emoji: '🏷️', imageUrl: '', platformCode: '',
}

// 取多值（; 分隔）中的第一个值
const firstValue = (v: string) => (v || '').split(';')[0].trim()

export default function FindTag({ isAdmin = true }: { isAdmin?: boolean }) {
  const [racks, setRacks] = useState<Rack[]>([])
  const [tags, setTags] = useState<TagSeries[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [shops, setShops] = useState<Shop[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  // 搜索缓存（localStorage 持久化）
  const [search, setSearch] = useState(() => localStorage.getItem('box_wms_search') || '')
  const [filterDept, setFilterDept] = useState('')
  const [filterShop, setFilterShop] = useState('')

  useEffect(() => { localStorage.setItem('box_wms_search', search) }, [search])

  // 拖拽移动撤销
  const [lastMove, setLastMove] = useState<{ code: string; src: TagSeries; target: TagSeries | null; fromLevel: number; fromSlot: number } | null>(null)
  // 快捷筛选
  const [showSaveFilter, setShowSaveFilter] = useState(false)
  const [filterName, setFilterName] = useState('')
  const [savedFilters, setSavedFilters] = useState<any[]>([])
  useEffect(() => { api.getFilters().then(setSavedFilters).catch(() => {}) }, [])

  // 货架详情弹窗 + 嵌套吊牌弹窗
  const [selectedRack, setSelectedRack] = useState<Rack | null>(null)
  const [selectedTag, setSelectedTag] = useState<TagSeries | null>(null)

  // 拖拽调整位置
  const [draggedTag, setDraggedTag] = useState<TagSeries | null>(null)
  const [dragOver, setDragOver] = useState<{ level: number; slot: number } | null>(null)

  // 吊牌表单
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<TagSeries | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [uploading, setUploading] = useState(false)

  // 货架表单（新增/编辑）
  const [showRackForm, setShowRackForm] = useState(false)
  const [editingRack, setEditingRack] = useState<Rack | null>(null)
  const [rackForm, setRackForm] = useState({ name: '', levels: 5, capacity: 4, shopIds: [] as string[] })

  const [showDeptForm, setShowDeptForm] = useState(false)
  const [deptForm, setDeptForm] = useState({ name: '' })
  const [showShopForm, setShowShopForm] = useState(false)
  const [shopForm, setShopForm] = useState({ departmentId: '', name: '' })
  const [toast, setToast] = useState('')
  // 权限：管理员可切换管理模式；配货员仅只读
  const [adminMode, setAdminMode] = useState(isAdmin)
  const effectiveAdmin = isAdmin && adminMode

  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({})

  const load = useCallback(() => {
    Promise.all([api.getRacks(), api.getTagSeries(), api.getDepartments(), api.getShops()])
      .then(([r, t, d, s]) => { setRacks(r); setTags(t); setDepartments(d); setShops(s) })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  useEffect(load, [load])

  // 扫码定位：sessionStorage 中有 scan_tag 时自动打开对应货架并定位吊牌
  useEffect(() => {
    if (loading) return
    const token = sessionStorage.getItem('box_wms_scan_tag')
    if (!token) return
    sessionStorage.removeItem('box_wms_scan_tag')
    const t = tags.find(x => x.qrToken === token || x.id === token)
    if (!t) return
    const rack = racks.find(r => r.id === t.rackId)
    if (rack) {
      setSearch(t.code.split(';')[0])
      setSelectedRack(rack)
      setTimeout(() => {
        cardRefs.current[t.id]?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }, 250)
    }
  }, [loading, tags, racks])

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  // 部门/小店联动（表单）
  const formShops = useMemo(
    () => shops.filter(s => !form.departmentId || s.departmentId === form.departmentId),
    [shops, form.departmentId],
  )

  // 搜索匹配：编码/俗名（支持 ; 分隔多值，任一值命中即匹配）
  const matchedIds = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return new Set<string>()
    const set = new Set<string>()
    tags.forEach(t => {
      const codes = (t.code || '').split(';').map(v => v.trim().toLowerCase())
      const names = (t.name || '').split(';').map(v => v.trim().toLowerCase())
      if (codes.some(v => v.includes(q)) || names.some(v => v.includes(q))) set.add(t.id)
    })
    return set
  }, [search, tags])

  // 搜索结果预览（最多 5 条）
  const previewResults = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return []
    const list = tags.filter(t => matchedIds.has(t.id))
    return list.slice(0, 5)
  }, [search, tags, matchedIds])

  // 点击预览结果：打开对应货架详情并定位高亮
  const goToTag = (t: TagSeries) => {
    const rack = racks.find(r => r.id === t.rackId)
    if (!rack) return
    setSelectedRack(rack)
    setSelectedTag(null)
    setTimeout(() => {
      cardRefs.current[t.id]?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 150)
  }

  // 筛选匹配：部门/小店
  const isDimmed = useCallback((t: TagSeries) => {
    if (filterDept && t.departmentId !== filterDept) return true
    if (filterShop && t.shopId !== filterShop) return true
    return false
  }, [filterDept, filterShop])

  // 货架占用统计
  const rackStats = useCallback((rack: Rack) => {
    const rackTags = tags.filter(t => t.rackId === rack.id)
    const total = rack.levels * rack.capacity
    return { used: rackTags.length, total, occupied: rackTags.length > 0 }
  }, [tags])

  const rackMatchCount = useCallback((rack: Rack) =>
    tags.filter(t => t.rackId === rack.id && matchedIds.has(t.id)).length,
  [tags, matchedIds])

  const openCreate = (rack: Rack, level?: number, slot?: number) => {
    setEditing(null)
    setForm({
      ...emptyForm,
      rackId: rack.id,
      level: level || 1,
      slot: slot || 1,
      emoji: EMOJIS[Math.floor(Math.random() * EMOJIS.length)],
    })
    setShowForm(true)
  }

  const openEdit = (t: TagSeries) => {
    setEditing(t)
    setForm({
      code: t.code, name: t.name, cardCount: t.cardCount,
      departmentId: t.departmentId, shopId: t.shopId,
      rackId: t.rackId, level: t.level, slot: t.slot,
      emoji: t.emoji || '🏷️', imageUrl: t.imageUrl || '',
      platformCode: t.platformCode || '',
    })
    setShowForm(true)
  }

  const submit = async () => {
    if (!form.code || !form.name || !form.departmentId || !form.shopId || !form.rackId) {
      alert('请完整填写：编码、俗名、部门、小店、货架')
      return
    }
    // 空值校验 + 分号去重
    const codes = form.code.split(';').map(v => v.trim()).filter(Boolean)
    const names = form.name.split(';').map(v => v.trim()).filter(Boolean)
    if (codes.length === 0 || names.length === 0) {
      alert('编码 / 俗名不能为空')
      return
    }
    const uniqCodes = [...new Set(codes)]
    const uniqNames = [...new Set(names)]
    if (uniqCodes.length !== codes.length || uniqNames.length !== names.length) {
      showToast('检测到重复值，已自动去重')
    }
    // 重复系列校验（首个编码唯一）
    const firstCode = uniqCodes[0]
    const dup = tags.find(t => t.id !== editing?.id && t.code === firstCode)
    if (dup) {
      alert(`系列编码「${firstCode}」已存在（${dup.name}），请检查`)
      return
    }
    const cleaned = { ...form, code: uniqCodes.join(';'), name: uniqNames.join(';') }
    try {
      if (editing) {
        await api.updateTagSeries(editing.id, cleaned)
        showToast('已更新')
      } else {
        await api.createTagSeries(cleaned)
        showToast('已新增')
      }
      setShowForm(false)
      load()
    } catch (e) {
      alert('保存失败：' + (e as Error).message)
    }
  }

  const remove = async (t: TagSeries) => {
    if (!confirm(`确认删除 ${t.code}（${t.name}）？`)) return
    await api.deleteTagSeries(t.id)
    showToast('已删除')
    load()
  }

  const handleImageUpload = async (file: File) => {
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      alert('图片不能超过 5MB')
      return
    }
    setUploading(true)
    try {
      const { url } = await api.uploadImage(file)
      setForm({ ...form, imageUrl: url })
      showToast('图片已上传')
    } catch (e) {
      alert('上传失败：' + (e as Error).message)
    } finally {
      setUploading(false)
    }
  }

  // 货架表单
  const openCreateRack = () => {
    setEditingRack(null)
    setRackForm({ name: '', levels: 5, capacity: 4, shopIds: [] })
    setShowRackForm(true)
  }

  const openEditRack = (rack: Rack) => {
    setEditingRack(rack)
    setRackForm({
      name: rack.name,
      levels: rack.levels,
      capacity: rack.capacity,
      shopIds: (rack.shops || []).map(s => s.shopId),
    })
    setShowRackForm(true)
  }

  const submitRack = async () => {
    if (!rackForm.name) return
    if (editingRack) {
      await api.updateRack(editingRack.id, rackForm)
      showToast('货架已更新')
    } else {
      await api.createRack(rackForm)
      showToast('货架已创建')
    }
    setShowRackForm(false)
    load()
  }

  const removeRack = async (rack: Rack) => {
    const rackTags = tags.filter(t => t.rackId === rack.id)
    if (rackTags.length > 0 && !confirm(`货架「${rack.name}」上还有 ${rackTags.length} 个吊牌套，删除货架会导致这些吊牌套失效，确认删除？`)) return
    if (!confirm(`确认删除货架「${rack.name}」？`)) return
    await api.deleteRack(rack.id)
    showToast('货架已删除')
    load()
  }

  const submitDept = async () => {
    if (!deptForm.name) return
    await api.createDepartment(deptForm.name)
    setShowDeptForm(false)
    setDeptForm({ name: '' })
    load()
  }

  const submitShop = async () => {
    if (!shopForm.departmentId || !shopForm.name) {
      alert('请选择部门并填写小店名称')
      return
    }
    await api.createShop(shopForm)
    setShowShopForm(false)
    setShopForm({ departmentId: '', name: '' })
    load()
  }

  const createDefaultRacks = async () => {
    for (const name of ['A', 'B', 'C']) {
      await api.createRack({ name, capacity: 4, levels: 5 })
    }
    showToast('已创建货架 A / B / C')
    load()
  }

  // 拖拽落位：移动或交换吊牌套位置（二次确认 + 支持撤销）
  const moveTag = async (target: TagSeries | null, rack: Rack, level: number, slot: number) => {
    const src = draggedTag
    if (!src) return
    setDraggedTag(null)
    setDragOver(null)
    if (src.id === target?.id) return
    if (src.rackId === rack.id && src.level === level && src.slot === slot) return
    const msg = target
      ? `确认将 ${src.code} 移至 第${level}层 第${slot}位，并与 ${target.code} 交换位置？`
      : `确认将 ${src.code} 移至 第${level}层 第${slot}位？`
    if (!confirm(msg)) return
    try {
      if (target) {
        await api.updateTagSeries(src.id, { level, slot })
        await api.updateTagSeries(target.id, { level: src.level, slot: src.slot })
        showToast(`已交换：${src.code} ↔ ${target.code}`)
      } else {
        await api.updateTagSeries(src.id, { level, slot })
        showToast(`${src.code} 已移至 第${level}层 第${slot}位`)
      }
      // 记录撤销信息
      setLastMove({ code: src.code, src: { ...src }, target: target ? { ...target } : null, fromLevel: src.level, fromSlot: src.slot })
      load()
    } catch (e) {
      alert('移动失败：' + (e as Error).message)
    }
  }

  // 撤销上次移动
  const undoMove = async () => {
    if (!lastMove) return
    try {
      await api.updateTagSeries(lastMove.src.id, { level: lastMove.fromLevel, slot: lastMove.fromSlot })
      if (lastMove.target) {
        await api.updateTagSeries(lastMove.target.id, { level: lastMove.src.level, slot: lastMove.src.slot })
      }
      showToast(`已撤销移动：${lastMove.code}`)
      setLastMove(null)
      load()
    } catch (e) {
      alert('撤销失败：' + (e as Error).message)
    }
  }

  if (loading) return <div className="p-8 text-gray-500">加载中...</div>

  // 货架详情弹窗内的吊牌槽位渲染（支持拖拽）
  const renderSlot = (rack: Rack, t: TagSeries | null, level: number, slot: number) => {
    const isOver = dragOver?.level === level && dragOver?.slot === slot

    const dropProps = effectiveAdmin ? {
      onDragOver: (e: React.DragEvent) => { e.preventDefault(); setDragOver({ level, slot }) },
      onDragLeave: () => setDragOver(prev => (prev?.level === level && prev?.slot === slot ? null : prev)),
      onDrop: (e: React.DragEvent) => { e.preventDefault(); moveTag(t, rack, level, slot) },
    } : {}

    if (!t) {
      if (!effectiveAdmin) {
        return (
          <div
            className={`w-full min-h-[104px] rounded-lg border-2 border-dashed border-gray-100 bg-gray-50/50 flex flex-col items-center justify-center gap-1 text-gray-300 ${isOver ? 'border-blue-400 bg-blue-50' : ''}`}
            title="空位"
          >
            <span className="text-[10px]">空位</span>
          </div>
        )
      }
      return (
        <div
          {...dropProps}
          className={`relative w-full min-h-[104px] rounded-lg border-2 border-dashed transition-colors flex flex-col items-center justify-center gap-1 ${
            isOver ? 'border-blue-500 bg-blue-50 text-blue-500' : 'border-gray-200 text-gray-300 hover:border-blue-300 hover:bg-blue-50/50'
          }`}
          title="点击新增 · 或拖入吊牌至此"
        >
          <button
            onClick={() => openCreate(rack, level, slot)}
            className="w-full h-full flex flex-col items-center justify-center gap-1"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
            </svg>
            <span className="text-[10px]">空位</span>
          </button>
          {isOver && <span className="absolute bottom-1 text-[9px]">放开放置</span>}
        </div>
      )
    }

    const isMatched = matchedIds.has(t.id)
    const dimmed = isDimmed(t)
    const isDragging = draggedTag?.id === t.id

    return (
      <div
        {...dropProps}
        className={`relative w-full min-h-[104px] rounded-lg border transition-all ${
          isOver
            ? 'border-blue-500 ring-4 ring-blue-200 bg-blue-50'
            : 'border-transparent'
        }`}
        title={effectiveAdmin ? '拖拽此吊牌到其他位置' : undefined}
      >
        <div
          ref={el => { cardRefs.current[t.id] = el }}
          onClick={() => setSelectedTag(t)}
          draggable={effectiveAdmin}
          onDragStart={e => {
            e.stopPropagation()
            setDraggedTag(t)
            e.dataTransfer.effectAllowed = 'move'
          }}
          onDragEnd={() => { setDraggedTag(null); setDragOver(null) }}
          className={`w-full min-h-[104px] rounded-lg border overflow-hidden flex flex-col transition-all relative ${
            isDragging
              ? 'opacity-40 ring-2 ring-blue-400'
              : dimmed
                ? 'border-gray-100 opacity-40 hover:opacity-70'
                : isMatched
                  ? 'border-amber-400 ring-4 ring-amber-200 shadow-lg shadow-amber-100 animate-pulse cursor-pointer'
                  : 'border-gray-200 shadow-sm hover:shadow-md hover:border-blue-300'
          } ${effectiveAdmin ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'}`}
          style={isMatched ? { zIndex: 10 } : undefined}
          title={effectiveAdmin ? `拖拽调整位置 · ${t.code} · ${t.name}` : `点击查看详情：${t.code} · ${t.name}`}
        >
          <div className="h-14 bg-gradient-to-br from-slate-50 to-slate-100 relative flex items-center justify-center overflow-hidden flex-shrink-0">
            {t.imageUrl ? (
              <img
                src={t.imageUrl}
                alt={t.name}
                className="w-full h-full object-cover"
                loading="lazy"
                onError={e => {
                  const target = e.currentTarget
                  target.style.display = 'none'
                  const parent = target.parentElement
                  if (parent) {
                    const fb = document.createElement('span')
                    fb.className = 'text-2xl leading-none'
                    fb.textContent = t.emoji || '🏷️'
                    parent.appendChild(fb)
                  }
                }}
              />
            ) : (
              <span className="text-2xl leading-none">{t.emoji || '🏷️'}</span>
            )}
            <span
              className="absolute bottom-0.5 right-0.5 w-4 h-4 rounded bg-white/80 border border-gray-200 flex items-center justify-center text-[8px] text-gray-400"
              title="图片插槽（支持上传）"
            >📷</span>
          </div>
          <div className={`px-2 py-1.5 flex-1 flex flex-col justify-center ${isMatched ? 'bg-amber-50' : 'bg-white'}`}>
            <p className="font-mono text-xs font-bold text-gray-800 truncate">{t.code}</p>
            <p className="text-[11px] text-gray-500 truncate">{t.name}</p>
            <p className="text-[10px] text-blue-600 mt-0.5">{t.cardCount} 张/套</p>
            {(t.departmentName || t.shopName) && (
              <p className="text-[9px] text-gray-400 truncate mt-0.5">
                {t.departmentName || ''}{t.shopName ? ` · ${t.shopName}` : ''}
              </p>
            )}
          </div>
          {isMatched && (
            <span className="absolute -top-2 left-1/2 -translate-x-1/2 bg-amber-500 text-white text-[10px] px-2 py-0.5 rounded-full whitespace-nowrap shadow">已找到</span>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {/* 顶部工具栏 */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800">仓库找货</h2>
          <p className="text-gray-500 text-xs sm:text-sm mt-1">
            {departments.length} 个部门 · {shops.length} 个小店 · {racks.length} 组货架 · {tags.length} 个系列
            {!effectiveAdmin && <span className="ml-2 text-gray-400">· 只读模式</span>}
            {effectiveAdmin && <span className="ml-2 text-amber-600 font-medium">· 管理员模式</span>}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {isAdmin && (
            <button
              onClick={() => setAdminMode(!adminMode)}
              className={`px-3 sm:px-4 py-2 rounded-lg text-sm transition-colors ${
                adminMode
                  ? 'bg-amber-600 text-white hover:bg-amber-700'
                  : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
              title={adminMode ? '退出管理员模式，回到只读' : '进入管理员模式，显示管理操作'}
            >
              {adminMode ? '🔓 退出管理员' : '🔒 管理员'}
            </button>
          )}
          {effectiveAdmin && (
            <>
              <button onClick={() => setShowDeptForm(true)} className="px-3 sm:px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm hover:bg-gray-50">+ 部门</button>
              <button onClick={() => setShowShopForm(true)} className="px-3 sm:px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm hover:bg-gray-50">+ 小店</button>
              <button onClick={openCreateRack} className="px-3 sm:px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm hover:bg-gray-50">+ 货架</button>
              {racks.length > 0 && (
                <button onClick={() => openCreate(racks[0])} className="px-3 sm:px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">+ 吊牌套</button>
              )}
            </>
          )}
        </div>
      </div>

      {/* 搜索 + 筛选栏 */}
      <div className="mb-6 flex flex-wrap gap-3 items-start">
        <div className="relative flex-1 max-w-md">
          <svg className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') {
                e.preventDefault()
                if (previewResults.length > 0) goToTag(previewResults[0])
                else if (matchedIds.size > 0) {
                  const first = tags.find(t => matchedIds.has(t.id))
                  if (first) goToTag(first)
                }
              }
            }}
            placeholder="模糊搜索编码或俗名，支持多值命中（回车定位第一条）"
            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
          />
          {/* 搜索结果预览框：最多 5 条，仅展示第一条编号与第一条俗名 */}
          {search.trim() && previewResults.length > 0 && (
            <div className="absolute z-30 mt-1.5 w-full bg-white rounded-lg shadow-xl border border-gray-100 overflow-hidden">
              <div className="px-3 py-1.5 bg-gray-50 text-[10px] text-gray-400 flex items-center justify-between">
                <span>🔍 搜索结果</span>
                <span>{matchedIds.size} 条匹配 · 显示前 {previewResults.length} 条</span>
              </div>
              {previewResults.map(t => (
                <button
                  key={t.id}
                  onClick={() => goToTag(t)}
                  className="w-full flex items-center justify-between px-3 py-2 text-left hover:bg-blue-50 transition-colors border-t border-gray-50"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-mono font-bold text-gray-800 truncate">{firstValue(t.code)}</p>
                    <p className="text-[11px] text-gray-500 truncate">{firstValue(t.name)}</p>
                  </div>
                  <span className="text-[10px] text-gray-400 flex-shrink-0 ml-2">
                    {t.rackName ? `货架 ${t.rackName} · 第${t.level}层` : '未上架'}
                  </span>
                </button>
              ))}
            </div>
          )}
          {search.trim() && matchedIds.size > 0 && previewResults.length === 0 && (
            <div className="absolute z-30 mt-1.5 w-full bg-white rounded-lg shadow-xl border border-gray-100 px-3 py-2.5 text-sm text-gray-500">
              未找到匹配结果
            </div>
          )}
        </div>
        <select
          value={filterDept}
          onChange={e => { setFilterDept(e.target.value); setFilterShop('') }}
          className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:border-blue-500"
        >
          <option value="">全部部门</option>
          {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
        <select
          value={filterShop}
          onChange={e => setFilterShop(e.target.value)}
          className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:border-blue-500"
          disabled={!filterDept}
        >
          <option value="">全部小店</option>
          {shops.filter(s => !filterDept || s.departmentId === filterDept).map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        {(search || filterDept || filterShop) && (
          <button
            onClick={() => { setSearch(''); setFilterDept(''); setFilterShop('') }}
            className="px-3 py-2 text-sm text-gray-500 hover:text-gray-700"
          >清除筛选</button>
        )}
        {(search || filterDept || filterShop) && (
          <button
            onClick={() => setShowSaveFilter(true)}
            className="px-3 py-2 text-sm bg-blue-50 border border-blue-200 text-blue-700 rounded-lg hover:bg-blue-100"
            title="保存当前搜索/筛选为快捷选项"
          >⚡ 保存筛选</button>
        )}
        {savedFilters.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
            <span className="text-xs text-gray-400">快捷：</span>
            {savedFilters.map((f: any) => (
              <button
                key={f.id}
                onClick={() => {
                  try {
                    const cond = JSON.parse(f.filters)
                    setSearch(cond.search || '')
                    setFilterDept(cond.dept || '')
                    setFilterShop(cond.shop || '')
                  } catch { /* 忽略 */ }
                }}
                className="px-2.5 py-1 rounded-full bg-gray-100 text-gray-600 text-xs hover:bg-gray-200"
                title={f.name}
              >{f.name}</button>
            ))}
          </div>
        )}
        {search && (
          <span className={`self-center text-sm ${matchedIds.size > 0 ? 'text-amber-600' : 'text-gray-400'}`}>
            {matchedIds.size > 0 ? `匹配 ${matchedIds.size} 个系列` : '未找到匹配'}
          </span>
        )}
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-600 rounded-lg p-4 text-sm">{error}</div>
      )}

      {/* 货架卡片列表（默认收起，仅展示货架框） */}
      {racks.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-16 text-center">
          <p className="text-3xl mb-3">🗄️</p>
          <p className="text-gray-500 mb-4">还没有货架，请先创建货架</p>
          {effectiveAdmin ? (
            <button onClick={createDefaultRacks} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">
              一键创建默认货架 A / B / C
            </button>
          ) : (
            <p className="text-xs text-gray-400">请联系管理员创建货架</p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {racks.map(rack => {
            const { used, total, occupied } = rackStats(rack)
            const matchCount = rackMatchCount(rack)
            const shareShops = rack.shops || []
            return (
              <div
                key={rack.id}
                onClick={() => setSelectedRack(rack)}
                className={`bg-white rounded-xl shadow-sm border p-5 cursor-pointer transition-all hover:shadow-md ${
                  matchCount > 0 ? 'border-amber-400 ring-4 ring-amber-200' : 'border-gray-100 hover:border-blue-300'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">🗄️</span>
                    <h3 className="font-bold text-gray-800 text-lg">货架 {rack.name}</h3>
                  </div>
                  <span className="text-[10px] text-gray-400">{used}/{total} 已用</span>
                </div>
                <div className="space-y-1 text-xs text-gray-500 mb-3">
                  <p>层数：{rack.levels} 层（含地面） · 每层 {rack.capacity} 套</p>
                  <p>容量：共 {total} 个槽位 · 已放 {used} 套</p>
                  {shareShops.length > 0 && (
                    <p className="flex items-center gap-1 flex-wrap">
                      <span>共用小店：</span>
                      {shareShops.map(s => (
                        <span key={s.shopId} className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 text-[10px]">
                          {s.name || '?'}
                        </span>
                      ))}
                    </p>
                  )}
                  {shareShops.length === 0 && occupied && <p className="text-gray-400">未配置共用小店</p>}
                </div>
                {matchCount > 0 && (
                  <span className="inline-block px-2 py-1 rounded-full bg-amber-100 text-amber-700 text-xs mb-2">
                    🔍 命中 {matchCount} 个系列
                  </span>
                )}
                {effectiveAdmin && (
                  <div className="flex gap-2 mt-2 pt-3 border-t border-gray-50" onClick={e => e.stopPropagation()}>
                    <button onClick={() => openEditRack(rack)} className="flex-1 px-3 py-1.5 rounded-lg text-xs bg-blue-50 text-blue-700 hover:bg-blue-100">⚙️ 配置</button>
                    <button onClick={() => removeRack(rack)} className="flex-1 px-3 py-1.5 rounded-lg text-xs bg-red-50 text-red-600 hover:bg-red-100">🗑 删除</button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* 货架详情弹窗（点击货架框展开） */}
      {selectedRack && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-40 p-4 cursor-pointer"
          onClick={() => { setSelectedRack(null); setSelectedTag(null) }}
        >
          <div
            className="bg-white rounded-xl shadow-xl w-[calc(100%-2rem)] sm:w-full max-w-4xl max-h-[90vh] overflow-y-auto cursor-default"
            onClick={e => e.stopPropagation()}
          >
            {/* 弹窗头 */}
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between z-10">
              <div>
                <h3 className="text-xl font-bold text-gray-800">货架 {selectedRack.name} 详情</h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  {selectedRack.levels} 层 · 每层 {selectedRack.capacity} 套
                  {effectiveAdmin && <span className="ml-2 text-amber-600">· 管理员模式</span>}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {effectiveAdmin && (
                  <button
                    onClick={() => openEditRack(selectedRack)}
                    className="px-3 py-1.5 rounded-lg text-xs bg-blue-50 text-blue-700 hover:bg-blue-100"
                  >⚙️ 配置货架</button>
                )}
                <button
                  onClick={() => { setSelectedRack(null); setSelectedTag(null) }}
                  className="px-3 py-1.5 rounded-lg text-xs bg-gray-100 text-gray-600 hover:bg-gray-200"
                >✕ 收起</button>
              </div>
            </div>

            <div className="p-6">
              {/* 5 层 / 动态层数布局 */}
              <div className="space-y-4">
                {Array.from({ length: selectedRack.levels }, (_, i) => {
                  const level = selectedRack.levels - i // 顶层为 1，地面层为 levels
                  const rackTags = tags.filter(t => t.rackId === selectedRack.id && t.level === level)
                  return (
                    <div key={level} className="relative">
                      <div className="flex items-center justify-between mb-1.5 px-0.5">
                        <span className={`text-xs font-medium ${level === 1 ? 'text-amber-600' : 'text-gray-400'}`}>
                          {levelLabel(level, selectedRack.levels)}
                        </span>
                        <span className="text-[10px] text-gray-300">{rackTags.length}/{selectedRack.capacity}</span>
                      </div>
                      <div className="bg-gradient-to-b from-gray-50 to-gray-100 rounded-lg border border-gray-100 p-2">
                        <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${selectedRack.capacity}, minmax(0, 1fr))` }}>
                          {Array.from({ length: selectedRack.capacity }, (_, j) => {
                            const slot = j + 1
                            const t = tags.find(x => x.rackId === selectedRack.id && x.level === level && x.slot === slot) || null
                            return renderSlot(selectedRack, t, level, slot)
                          })}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 吊牌详情弹窗（嵌套在货架弹窗之上） */}
      {selectedTag && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 cursor-pointer"
          onClick={() => setSelectedTag(null)}
        >
          <div
            className="bg-white rounded-xl shadow-xl w-[calc(100%-2rem)] sm:w-[420px] max-h-[90vh] overflow-y-auto cursor-default"
            onClick={e => e.stopPropagation()}
          >
            <div className="h-56 sm:h-64 bg-gradient-to-br from-slate-50 to-slate-200 relative flex items-center justify-center overflow-hidden rounded-t-xl">
              {selectedTag.imageUrl ? (
                <img
                  src={selectedTag.imageUrl}
                  alt={selectedTag.name}
                  className="w-full h-full object-contain"
                  loading="lazy"
                  onError={e => {
                    // 图片加载失败 → 兜底显示 emoji
                    const target = e.currentTarget
                    target.style.display = 'none'
                    const parent = target.parentElement
                    if (parent) {
                      const fallback = document.createElement('span')
                      fallback.className = 'text-7xl'
                      fallback.textContent = selectedTag.emoji || '🏷️'
                      parent.appendChild(fallback)
                    }
                  }}
                />
              ) : (
                <span className="text-7xl">{selectedTag.emoji || '🏷️'}</span>
              )}
              <button
                onClick={() => setSelectedTag(null)}
                className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/90 shadow border border-gray-200 flex items-center justify-center text-gray-500 hover:text-gray-800"
                title="收起"
              >✕</button>
            </div>
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-800 font-mono">{selectedTag.code}</h3>
                  <p className="text-gray-500 mt-0.5">{selectedTag.name}</p>
                </div>
                <span className="px-2 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-medium">{selectedTag.cardCount} 张/套</span>
              </div>
              <div className="bg-gray-50 rounded-lg p-4 space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-gray-400">系列编码</span><span className="font-mono text-gray-800">{selectedTag.code}</span></div>
                <div className="flex justify-between"><span className="text-gray-400">业务俗名</span><span className="text-gray-800">{selectedTag.name}</span></div>
                <div className="flex justify-between"><span className="text-gray-400">套张数</span><span className="text-gray-800">{selectedTag.cardCount} 张</span></div>
                <div className="flex justify-between">
                  <span className="text-gray-400">系统库存</span>
                  <span className="text-gray-800">
                    {selectedTag.stock ?? 0} 件
                    {(Number(selectedTag.stock) || 0) > 0
                      ? <span className="ml-2 text-xs text-green-600">有货</span>
                      : <span className="ml-2 text-xs text-red-600 font-semibold">无货</span>}
                  </span>
                </div>
                <div className="flex justify-between"><span className="text-gray-400">所属部门</span><span className="text-gray-800">{selectedTag.departmentName || '-'}</span></div>
                <div className="flex justify-between"><span className="text-gray-400">所属小店</span><span className="text-gray-800">{selectedTag.shopName || '-'}</span></div>
                <div className="flex justify-between"><span className="text-gray-400">存放货架</span><span className="text-gray-800">货架 {selectedTag.rackName || '-'}</span></div>
                <div className="flex justify-between">
                  <span className="text-gray-400">层数位置</span>
                  <span className="text-gray-800">
                    {selectedTag.rackName ? levelLabel(selectedTag.level, racks.find(r => r.id === selectedTag.rackId)?.levels || 5) : ''} · 第 {selectedTag.slot} 位
                  </span>
                </div>
                <div className="flex justify-between"><span className="text-gray-400">占位图</span><span className="text-gray-800">{selectedTag.emoji || '🏷️'}</span></div>
                <div className="flex justify-between">
                  <span className="text-gray-400">图片 URL</span>
                  <span className="text-gray-800 font-mono text-xs truncate max-w-[220px]">{selectedTag.imageUrl || '（无，使用 emoji 占位）'}</span>
                </div>
                {/* 吊牌二维码：手机扫码定位 */}
                <div className="flex items-center gap-3 pt-2 mt-1 border-t border-gray-200">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(`${window.location.origin}/?tag=${selectedTag.qrToken || selectedTag.id}`)}`}
                    alt="二维码"
                    className="w-16 h-16 rounded-lg border border-gray-200 bg-white flex-shrink-0"
                    loading="lazy"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-gray-700">扫码定位吊牌</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">手机扫码后自动打开并定位到本吊牌所在货架弹窗</p>
                  </div>
                </div>
                {/* 电商平台预留信息（接入后显示） */}
                {(selectedTag.platformCode || selectedTag.stockStatus || selectedTag.stockQty != null || selectedTag.syncStatus) && (
                  <>
                    <div className="border-t border-gray-200 pt-2 mt-1 flex justify-between">
                      <span className="text-gray-400">平台编码（预留）</span>
                      <span className="text-gray-800 font-mono text-xs">{selectedTag.platformCode || '-'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">平台库存状态（预留）</span>
                      <span className="text-gray-800">
                        {selectedTag.stockStatus === 'in_stock' && <span className="text-green-600">有货</span>}
                        {selectedTag.stockStatus === 'out_of_stock' && <span className="text-red-600">缺货</span>}
                        {selectedTag.stockStatus === 'unknown' && '未知'}
                        {!selectedTag.stockStatus && '-'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">平台库存（预留）</span>
                      <span className="text-gray-800">{selectedTag.stockQty != null ? `${selectedTag.stockQty} 件` : '-'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">同步状态（预留）</span>
                      <span className="text-gray-800">
                        {selectedTag.syncStatus === 'synced' && '已同步'}
                        {selectedTag.syncStatus === 'pending' && '待同步'}
                        {selectedTag.syncStatus === 'failed' && '同步失败'}
                        {!selectedTag.syncStatus && '-'}
                      </span>
                    </div>
                  </>
                )}
              </div>
              {effectiveAdmin ? (
                <div className="flex gap-3 mt-6">
                  <button
                    onClick={() => { openEdit(selectedTag); setSelectedTag(null) }}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
                  >✎ 编辑</button>
                  <button
                    onClick={() => { remove(selectedTag); setSelectedTag(null) }}
                    className="flex-1 px-4 py-2 bg-red-50 text-red-600 border border-red-200 rounded-lg text-sm hover:bg-red-100"
                  >🗑 删除</button>
                </div>
              ) : (
                <div className="mt-6 px-4 py-3 bg-gray-50 border border-gray-100 rounded-lg text-center text-xs text-gray-400">
                  🔒 只读模式 · 如需管理请点击右上角「管理员」按钮
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 新增/编辑吊牌套弹窗 */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-[calc(100%-2rem)] sm:w-[560px] shadow-xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">{editing ? `编辑 ${editing.code}` : '新增吊牌套'}</h3>
            <div className="flex gap-4 mb-5">
              <div className="w-24 h-28 rounded-lg border border-gray-200 bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center overflow-hidden flex-shrink-0 relative">
                {form.imageUrl ? (
                  <img src={form.imageUrl} alt="预览" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-4xl">{form.emoji || '🏷️'}</span>
                )}
                {form.imageUrl && (
                  <button
                    onClick={() => setForm({ ...form, imageUrl: '' })}
                    className="absolute top-1 right-1 w-5 h-5 rounded bg-red-500 text-white text-[10px] flex items-center justify-center"
                    title="移除图片"
                  >✕</button>
                )}
              </div>
              <div className="flex-1 flex flex-col justify-center">
                <p className="text-sm text-gray-600 mb-2">{form.imageUrl ? '当前已上传图片' : '当前使用 emoji 占位'}</p>
                <div className="flex gap-2">
                  <label className={`px-3 py-2 rounded-lg text-sm border cursor-pointer ${uploading ? 'opacity-50 pointer-events-none' : 'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100'}`}>
                    {uploading ? '上传中...' : '📷 上传图片'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={e => {
                        const f = e.target.files?.[0]
                        if (f) handleImageUpload(f)
                        e.target.value = ''
                      }}
                    />
                  </label>
                </div>
                <p className="text-[11px] text-gray-400 mt-2">图片存储于对象存储（仅存 URL），单张 ≤5MB</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">系列编码 *（多个用 ; 分隔）</label>
                <input value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="如 QC001 或 QC001;QC002"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 font-mono" />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">业务俗名 *（多个用 ; 分隔）</label>
                <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="如 绿地款 或 绿地款;春日款"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">所属部门 *</label>
                <select value={form.departmentId} onChange={e => setForm({ ...form, departmentId: e.target.value, shopId: '' })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500">
                  <option value="">选择部门</option>
                  {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">所属小店 *</label>
                <select value={form.shopId} onChange={e => setForm({ ...form, shopId: e.target.value })} disabled={!form.departmentId}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 disabled:bg-gray-50 disabled:text-gray-400">
                  <option value="">选择小店</option>
                  {formShops.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">存放货架 *</label>
                <select value={form.rackId} onChange={e => setForm({ ...form, rackId: e.target.value, slot: 1 })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500">
                  <option value="">选择货架</option>
                  {racks.map(r => <option key={r.id} value={r.id}>货架 {r.name}（{r.levels}层×每层{r.capacity}套）</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">套张数 *</label>
                <select value={form.cardCount} onChange={e => setForm({ ...form, cardCount: +e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500">
                  {[1, 2, 3, 4].map(n => <option key={n} value={n}>{n} 张/套{n === 2 ? '（常规）' : ''}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">层数 *</label>
                <select value={form.level} onChange={e => setForm({ ...form, level: +e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500">
                  {(() => {
                    const lv = racks.find(r => r.id === form.rackId)?.levels || 5
                    return Array.from({ length: lv }, (_, i) => <option key={i + 1} value={i + 1}>{levelLabel(i + 1, lv)}</option>)
                  })()}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">层内位置 *</label>
                <select value={form.slot} onChange={e => setForm({ ...form, slot: +e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500">
                  {(() => {
                    const cap = racks.find(r => r.id === form.rackId)?.capacity || 4
                    return Array.from({ length: cap }, (_, i) => {
                      const s = i + 1
                      const occupied = tags.some(x => x.rackId === form.rackId && x.level === form.level && x.slot === s && x.id !== editing?.id)
                      return <option key={s} value={s}>第 {s} 位{occupied ? '（已占用）' : ''}</option>
                    })
                  })()}
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-sm text-gray-600 mb-1">占位图（emoji，无图片时显示）</label>
                <div className="flex flex-wrap gap-1">
                  {EMOJIS.map(e => (
                    <button key={e} type="button" onClick={() => setForm({ ...form, emoji: e })}
                      className={`w-9 h-9 rounded-lg text-lg flex items-center justify-center border ${form.emoji === e ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}>
                      {e}
                    </button>
                  ))}
                </div>
              </div>
              <div className="col-span-2">
                <label className="block text-sm text-gray-600 mb-1">电商平台编码映射（可选，用于库存同步）</label>
                <input value={form.platformCode} onChange={e => setForm({ ...form, platformCode: e.target.value })}
                  placeholder={'单平台：填平台SKU编码；多平台：{"taobao":"TB_001","pdd":"PDD_002"}；留空则按编码匹配平台商家编码'}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 font-mono" />
                <p className="text-[11px] text-gray-400 mt-1">对应平台商品 SKU/商品 ID；未填写时同步按「平台商家编码 = 吊牌编码」匹配</p>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={submit} className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">确定</button>
              <button onClick={() => setShowForm(false)} className="flex-1 px-4 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm hover:bg-gray-200">取消</button>
            </div>
          </div>
        </div>
      )}

      {/* 货架新增/编辑弹窗 */}
      {showRackForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-[calc(100%-2rem)] sm:w-[440px] shadow-xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">{editingRack ? `配置货架 ${editingRack.name}` : '新增货架'}</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">货架名称 *</label>
                <input value={rackForm.name} onChange={e => setRackForm({ ...rackForm, name: e.target.value })} placeholder="如 A、B、C"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-600 mb-1">货架层数（1-10）</label>
                  <input type="number" min={1} max={10} value={rackForm.levels}
                    onChange={e => setRackForm({ ...rackForm, levels: Math.max(1, Math.min(10, +e.target.value || 5)) })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500" />
                  <p className="text-[10px] text-gray-400 mt-1">默认 5 层，含地面层</p>
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">每层套数（2-6）</label>
                  <input type="number" min={2} max={6} value={rackForm.capacity}
                    onChange={e => setRackForm({ ...rackForm, capacity: Math.max(2, Math.min(6, +e.target.value || 4)) })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500" />
                  <p className="text-[10px] text-gray-400 mt-1">每层可放 3 或 4 套</p>
                </div>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">多店共用（勾选可共用此货架的小店）</label>
                <div className="max-h-44 overflow-y-auto border border-gray-200 rounded-lg p-3 space-y-2">
                  {departments.length === 0 && <p className="text-xs text-gray-400">暂无部门，请先新增部门</p>}
                  {departments.map(d => (
                    <div key={d.id}>
                      <p className="text-xs font-medium text-gray-500 mb-1">{d.name}</p>
                      <div className="flex flex-wrap gap-2 pl-2">
                        {shops.filter(s => s.departmentId === d.id).map(s => (
                          <label key={s.id} className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs cursor-pointer transition-colors ${
                            rackForm.shopIds.includes(s.id)
                              ? 'border-blue-500 bg-blue-50 text-blue-700'
                              : 'border-gray-200 text-gray-600 hover:border-gray-300'
                          }`}>
                            <input
                              type="checkbox"
                              checked={rackForm.shopIds.includes(s.id)}
                              onChange={e => {
                                const checked = e.target.checked
                                setRackForm({
                                  ...rackForm,
                                  shopIds: checked
                                    ? [...rackForm.shopIds, s.id]
                                    : rackForm.shopIds.filter(id => id !== s.id),
                                })
                              }}
                              className="accent-blue-600"
                            />
                            {s.name}
                          </label>
                        ))}
                        {shops.filter(s => s.departmentId === d.id).length === 0 && (
                          <p className="text-[10px] text-gray-400">该部门下暂无小店</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={submitRack} className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">
                {editingRack ? '保存' : '创建'}
              </button>
              <button onClick={() => setShowRackForm(false)} className="flex-1 px-4 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm hover:bg-gray-200">取消</button>
            </div>
          </div>
        </div>
      )}

      {/* 新增部门弹窗 */}
      {showDeptForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-[calc(100%-2rem)] sm:w-[340px] shadow-xl">
            <h3 className="text-lg font-semibold mb-4">新增部门</h3>
            <input value={deptForm.name} onChange={e => setDeptForm({ name: e.target.value })} placeholder="部门名称，如 女装部" autoFocus
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500" />
            <div className="flex gap-3 mt-6">
              <button onClick={submitDept} className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">创建</button>
              <button onClick={() => setShowDeptForm(false)} className="flex-1 px-4 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm hover:bg-gray-200">取消</button>
            </div>
          </div>
        </div>
      )}

      {/* 新增小店弹窗 */}
      {showShopForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-[calc(100%-2rem)] sm:w-[340px] shadow-xl">
            <h3 className="text-lg font-semibold mb-4">新增小店</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">所属部门 *</label>
                <select value={shopForm.departmentId} onChange={e => setShopForm({ ...shopForm, departmentId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500">
                  <option value="">选择部门</option>
                  {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">小店名称 *</label>
                <input value={shopForm.name} onChange={e => setShopForm({ ...shopForm, name: e.target.value })} placeholder="如 绿意小店"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500" />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={submitShop} className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">创建</button>
              <button onClick={() => setShowShopForm(false)} className="flex-1 px-4 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm hover:bg-gray-200">取消</button>
            </div>
          </div>
        </div>
      )}

      {/* 拖拽撤销提示条 */}
      {lastMove && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3 bg-gray-800 text-white text-sm px-4 py-2 rounded-lg shadow-lg z-50">
          <span>已移动 {lastMove.code}</span>
          <button onClick={undoMove} className="px-2.5 py-1 rounded bg-blue-600 text-white text-xs hover:bg-blue-700">撤销</button>
          <button onClick={() => setLastMove(null)} className="text-gray-400 hover:text-gray-200 text-xs">✕</button>
        </div>
      )}

      {/* 保存快捷筛选弹窗 */}
      {showSaveFilter && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-[calc(100%-2rem)] sm:w-[340px] shadow-xl">
            <h3 className="text-lg font-semibold mb-1">保存快捷筛选</h3>
            <p className="text-xs text-gray-400 mb-4">
              当前条件：{filterDept ? departments.find(d => d.id === filterDept)?.name : '全部部门'}
              {filterShop ? ` / ${shops.find(s => s.id === filterShop)?.name}` : ''}
              {search ? ` / "${search}"` : ''}
            </p>
            <input
              value={filterName}
              onChange={e => setFilterName(e.target.value)}
              placeholder="快捷选项名称，如：HC店的QC系列"
              autoFocus
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
            />
            <div className="flex gap-3 mt-6">
              <button
                onClick={async () => {
                  if (!filterName.trim()) return
                  await api.createFilter(filterName.trim(), { search, dept: filterDept, shop: filterShop })
                  setShowSaveFilter(false)
                  setFilterName('')
                  setSavedFilters(await api.getFilters())
                  showToast('快捷筛选已保存')
                }}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
              >保存</button>
              <button onClick={() => setShowSaveFilter(false)} className="flex-1 px-4 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm hover:bg-gray-200">取消</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-sm px-4 py-2 rounded-lg shadow-lg z-50">{toast}</div>
      )}
    </div>
  )
}
