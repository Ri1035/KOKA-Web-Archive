import { useState, useEffect, useCallback } from 'react'
import { api, auth } from '../lib/api'
import type { QuickFilter } from '../lib/types'

// 单 CSV 表头（type 区分 department/shop/shelf/tag，末尾预留列方便后续拓展）
const CSV_HEADER = ['type', '部门', '小店', '货架名称', '货架层数', '每层套数', '编码', '俗名', '套张数', '层', '槽位', '占位图', '图片URL', '预留']

const TYPE_GUIDE: Record<string, { desc: string; example: string }> = {
  department: { desc: '部门（第2列：部门）', example: 'department,上面,,,,,,,,,,,' },
  shop: { desc: '小店（第2列：部门；第3列：小店）', example: 'shop,上面,HC,,,,,,,,,,' },
  shelf: { desc: '货架（第4列：名称；第5列：层数；第6列：每层套数）', example: 'shelf,,,A,5,4,,,,,,,' },
  tag: { desc: '吊牌（第2-4列：部门/小店/货架；第7-8列：编码/俗名，多值保留分号；第9-13列：张数/层/槽位/占位图/图片URL）', example: 'tag,上面,HC,A,,,QC001;QC002,绿地款;春日款,2,1,1,🏷️,' },
}

// 简单 CSV 解析（支持引号转义）
function parseCSV(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let cur = ''
  let inQuote = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (inQuote) {
      if (ch === '"') {
        if (text[i + 1] === '"') { cur += '"'; i++ } else { inQuote = false }
      } else {
        cur += ch
      }
    } else if (ch === '"') {
      inQuote = true
    } else if (ch === ',') {
      row.push(cur); cur = ''
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++
      row.push(cur); cur = ''
      if (row.some(c => c.trim() !== '')) rows.push(row)
      row = []
    } else {
      cur += ch
    }
  }
  row.push(cur)
  if (row.some(c => c.trim() !== '')) rows.push(row)
  return rows
}

type ImportResult = {
  name: string; success: number; skipped: number; errors: string[]
}

export default function DataTools() {
  const [filters, setFilters] = useState<QuickFilter[]>([])
  const [result, setResult] = useState<{
    success: number; skipped: number; unknown: number; totalErrors: number
    results: ImportResult[]; errors: string[]
  } | null>(null)
  const [isAdmin, setIsAdmin] = useState(auth.isAdmin)

  const loadFilters = useCallback(() => {
    api.getFilters().then(setFilters).catch(() => {})
  }, [])

  useEffect(loadFilters, [loadFilters])

  const download = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }

  // 导出全部：单 CSV（type 区分四类，按 部门→小店→货架→吊牌 顺序）
  const doExport = async () => {
    try {
      const csv = await api.exportAll()
      download(csv, `box-wms-all-${new Date().toISOString().slice(0, 10)}.csv`)
    } catch (e) {
      alert('导出失败：' + (e as Error).message)
    }
  }

  // 导入单 CSV：按 type 分组由后端按顺序处理
  const handleImportFile = async (file: File) => {
    const text = await file.text()
    const all = parseCSV(text)
    // 跳过表头（首列 type 且含中文表头则跳过）
    let rows = all
    if (rows.length > 0 && (rows[0][0] || '').trim().toLowerCase() === 'type') rows = rows.slice(1)
    setResult(null)
    try {
      const res = await api.importAll(rows)
      setResult({
        success: res.success, skipped: res.skipped, unknown: res.unknown, totalErrors: res.totalErrors,
        results: res.results, errors: res.errors,
      })
    } catch (e) {
      alert('导入失败：' + (e as Error).message)
    }
  }

  if (!isAdmin) {
    return (
      <div className="p-8">
        <div className="bg-amber-50 border border-amber-200 text-amber-700 rounded-xl p-6 text-sm">
          🔒 数据管理（导入导出）仅管理员可用，请以管理员身份登录。
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-1">数据管理</h2>
      <p className="text-gray-500 text-sm mb-6">单 CSV 文件导入 / 导出（type 区分四类数据）· 快捷筛选管理</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 导出 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <h3 className="font-semibold text-gray-800 mb-4">📤 导出（单文件）</h3>
          <button
            onClick={doExport}
            className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
          >
            导出全部数据（部门 → 小店 → 货架 → 吊牌）
          </button>
          <p className="text-[11px] text-gray-400 mt-3">
            生成单个 CSV 文件，每行首列为 type（department / shop / shelf / tag），
            吊牌多值编码、俗名保留分号格式。
          </p>
        </div>

        {/* 导入 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <h3 className="font-semibold text-gray-800 mb-4">📥 导入（单文件）</h3>
          <div className="bg-gray-50 rounded-lg p-3 mb-4 text-xs text-gray-500 space-y-1.5">
            <p className="font-medium text-gray-700 mb-1.5">表头（14 列，末尾「预留」列方便后续拓展）：</p>
            <p className="font-mono break-all">{CSV_HEADER.join(',')}</p>
            <div className="space-y-1">
              {(['department', 'shop', 'shelf', 'tag'] as const).map(t => (
                <p key={t} className="flex items-start gap-2">
                  <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 font-mono text-[10px] flex-shrink-0">{t}</span>
                  <span className="text-gray-500">{TYPE_GUIDE[t].desc}</span>
                </p>
              ))}
            </div>
            <p className="text-[10px] text-gray-400 mt-1">处理顺序：部门 → 小店 → 货架 → 吊牌（自动按依赖关系排序）</p>
          </div>
          <label className="flex items-center justify-center px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 cursor-pointer">
            📁 选择 CSV 文件导入
            <input
              type="file" accept=".csv,text/csv"
              className="hidden"
              onChange={e => {
                const f = e.target.files?.[0]
                if (f) handleImportFile(f)
                e.target.value = ''
              }}
            />
          </label>
          {result && (
            <div className="mt-4 text-xs space-y-2">
              <p className="text-emerald-600">
                ✅ 成功 {result.success} 条 · 跳过 {result.skipped} 条
                {result.unknown > 0 && <span className="text-amber-600"> · 未知类型 {result.unknown} 条</span>}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {result.results.map(r => (
                  <span key={r.name} className="px-2 py-1 rounded bg-gray-50 border border-gray-100 text-gray-600">
                    {r.name}：{r.success} 成功 / {r.skipped} 跳过
                  </span>
                ))}
              </div>
              {result.errors.length > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-2 max-h-40 overflow-y-auto text-amber-700 space-y-1">
                  {result.errors.slice(0, 30).map((e, i) => <p key={i}>{e}</p>)}
                  {result.errors.length > 30 && <p>...等 {result.totalErrors} 条</p>}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 快捷筛选管理（保留） */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mt-6">
        <h3 className="font-semibold text-gray-800 mb-4">⚡ 快捷筛选管理</h3>
        {filters.length === 0 ? (
          <p className="text-sm text-gray-400">暂无保存的快捷筛选（在「仓库找货」搜索后点击「保存筛选」）</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {filters.map(f => {
              let label = f.filters
              try {
                const parsed = JSON.parse(f.filters)
                label = [parsed.dept && '部门', parsed.shop && '小店', parsed.search && `"${parsed.search}"`].filter(Boolean).join(' + ') || '全部'
              } catch { /* 原文 */ }
              return (
                <span key={f.id} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-50 border border-blue-100 text-blue-700 text-sm">
                  <span className="font-medium">{f.name}</span>
                  <span className="text-[11px] text-blue-400">{label}</span>
                  <button
                    onClick={async () => { await api.deleteFilter(f.id); loadFilters() }}
                    className="text-blue-400 hover:text-red-500"
                  >✕</button>
                </span>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
