import { useState, useEffect, useCallback } from 'react'
import { api } from '../lib/api'
import type { QuickFilter } from '../lib/types'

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

const IMPORT_GUIDE: Record<string, { header: string[]; example: string }> = {
  'tag-series': {
    header: ['编码', '俗名', '套张数', '部门', '小店', '货架', '层', '槽位', '占位图', '图片URL'],
    example: 'QC001;QC002,绿地款;春日款,2,上面,HC,A,1,1,🏷️,',
  },
  departments: {
    header: ['部门'],
    example: '女装部',
  },
  shops: {
    header: ['部门', '小店'],
    example: '上面,HC',
  },
  racks: {
    header: ['货架名称', '层数', '每层套数'],
    example: 'D,5,4',
  },
}

type ImportType = 'tag-series' | 'departments' | 'shops' | 'racks'

export default function DataTools() {
  const [filters, setFilters] = useState<QuickFilter[]>([])
  const [importType, setImportType] = useState<ImportType>('tag-series')
  const [result, setResult] = useState<{ success: number; skipped: number; errors: string[] } | null>(null)
  const [isAdmin, setIsAdmin] = useState(() => (localStorage.getItem('box_wms_user') || '').includes('"role":"admin"'))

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

  const doExport = async (type: ImportType) => {
    try {
      const csv = await api.exportCsv(type)
      download(csv, `${type}-${new Date().toISOString().slice(0, 10)}.csv`)
    } catch (e) {
      alert('导出失败：' + (e as Error).message)
    }
  }

  const handleImportFile = async (file: File) => {
    const text = await file.text()
    const all = parseCSV(text)
    // 跳过表头（第一行与指南表头相似则跳过）
    const rows = all.slice(1)
    setResult(null)
    try {
      const res = await api.importCsv(importType, rows)
      setResult({ success: res.success, skipped: res.skipped, errors: res.errors })
      loadFilters()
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
      <p className="text-gray-500 text-sm mb-6">批量导入 / 导出（CSV，Excel 可打开）· 快捷筛选管理</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 导出 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <h3 className="font-semibold text-gray-800 mb-4">📤 批量导出</h3>
          <div className="grid grid-cols-2 gap-3">
            <button onClick={() => doExport('tag-series')} className="px-4 py-2.5 bg-blue-50 border border-blue-200 text-blue-700 rounded-lg text-sm hover:bg-blue-100">导出吊牌</button>
            <button onClick={() => doExport('departments')} className="px-4 py-2.5 bg-violet-50 border border-violet-200 text-violet-700 rounded-lg text-sm hover:bg-violet-100">导出部门</button>
            <button onClick={() => doExport('shops')} className="px-4 py-2.5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg text-sm hover:bg-emerald-100">导出小店</button>
            <button onClick={() => doExport('racks')} className="px-4 py-2.5 bg-amber-50 border border-amber-200 text-amber-700 rounded-lg text-sm hover:bg-amber-100">导出货架</button>
          </div>
          <p className="text-[11px] text-gray-400 mt-3">吊牌导出含编码（多值保留分号）、俗名、张数、部门、小店、货架、层、槽位等完整字段</p>
        </div>

        {/* 导入 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <h3 className="font-semibold text-gray-800 mb-4">📥 批量导入</h3>
          <div className="mb-4">
            <label className="block text-sm text-gray-600 mb-1">导入类型</label>
            <select
              value={importType}
              onChange={e => setImportType(e.target.value as ImportType)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:border-blue-500"
            >
              <option value="tag-series">吊牌（编码/俗名支持 ; 分号多值）</option>
              <option value="departments">部门</option>
              <option value="shops">小店</option>
              <option value="racks">货架</option>
            </select>
          </div>
          <div className="bg-gray-50 rounded-lg p-3 mb-4 text-xs text-gray-500">
            <p className="font-medium text-gray-700 mb-1">表头：{IMPORT_GUIDE[importType].header.join(' , ')}</p>
            <p className="font-mono">示例：{IMPORT_GUIDE[importType].example}</p>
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
              <p className="text-emerald-600">✅ 成功 {result.success} 条 · 跳过 {result.skipped} 条</p>
              {result.errors.length > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-2 max-h-40 overflow-y-auto text-amber-700 space-y-1">
                  {result.errors.slice(0, 30).map((e, i) => <p key={i}>{e}</p>)}
                  {result.errors.length > 30 && <p>...等 {result.errors.length} 条</p>}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 快捷筛选管理 */}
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
