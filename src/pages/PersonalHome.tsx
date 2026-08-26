import { useState, useEffect } from 'react'
import { api } from '../lib/api'
import type { Rack, TagSeries, Department, Shop } from '../lib/types'

type Page = 'home' | 'findTag' | 'dashboard' | 'warehouses' | 'products' | 'inventory' | 'inbound' | 'outbound' | 'picking'

type Entry = {
  key: Page | 'findTag'
  label: string
  desc: string
  icon: string
  bg: string
}

const ENTRIES: Entry[] = [
  { key: 'findTag', label: '仓库找货', desc: '可视化货架，按编码/俗名快速找货', icon: '🔍', bg: 'bg-blue-50 border-blue-100 hover:border-blue-300' },
  { key: 'findTag', label: '新增吊牌套', desc: '录入新系列：编码、俗名、货架位置', icon: '🏷️', bg: 'bg-emerald-50 border-emerald-100 hover:border-emerald-300' },
  { key: 'findTag', label: '货架管理', desc: '新增货架，设置每层套数', icon: '🗄️', bg: 'bg-amber-50 border-amber-100 hover:border-amber-300' },
  { key: 'findTag', label: '部门/小店', desc: '维护部门与小店归属关系', icon: '🏢', bg: 'bg-violet-50 border-violet-100 hover:border-violet-300' },
  { key: 'dashboard', label: '总览面板', desc: '仓库经营核心指标', icon: '📊', bg: 'bg-slate-50 border-slate-100 hover:border-slate-300' },
  { key: 'picking', label: '配货工作台', desc: '处理待出库订单', icon: '📦', bg: 'bg-rose-50 border-rose-100 hover:border-rose-300' },
  { key: 'inventory', label: '库存查询', desc: '实时库存明细', icon: '🧮', bg: 'bg-cyan-50 border-cyan-100 hover:border-cyan-300' },
  { key: 'inbound', label: '入库管理', desc: '创建并完成入库单', icon: '⬇️', bg: 'bg-indigo-50 border-indigo-100 hover:border-indigo-300' },
  { key: 'outbound', label: '出库管理', desc: '创建并执行出库单', icon: '⬆️', bg: 'bg-orange-50 border-orange-100 hover:border-orange-300' },
]

export default function PersonalHome({ onNavigate }: { onNavigate: (page: Page) => void }) {
  const [departments, setDepartments] = useState<Department[]>([])
  const [shops, setShops] = useState<Shop[]>([])
  const [racks, setRacks] = useState<Rack[]>([])
  const [tags, setTags] = useState<TagSeries[]>([])
  const [loading, setLoading] = useState(true)
  const [greeting, setGreeting] = useState('')

  useEffect(() => {
    const h = new Date().getHours()
    setGreeting(h < 6 ? '夜深了' : h < 12 ? '早上好' : h < 14 ? '中午好' : h < 18 ? '下午好' : '晚上好')
    Promise.all([api.getDepartments(), api.getShops(), api.getRacks(), api.getTagSeries()])
      .then(([d, s, r, t]) => { setDepartments(d); setShops(s); setRacks(r); setTags(t) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const stats = [
    { label: '部门', value: departments.length, color: 'text-violet-600' },
    { label: '小店', value: shops.length, color: 'text-blue-600' },
    { label: '货架', value: racks.length, color: 'text-amber-600' },
    { label: '吊牌系列', value: tags.length, color: 'text-emerald-600' },
  ]

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl">
      {/* 欢迎横幅 */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-700 rounded-xl p-5 sm:p-8 mb-6 sm:mb-8 text-white shadow-lg">
        <p className="text-sm text-slate-300 mb-2">{greeting}，KOKA</p>
        <h2 className="text-2xl font-bold mb-1">BOX WMS 个人主页</h2>
        <p className="text-sm text-slate-400">常用功能一键直达 · {loading ? '加载中...' : `${departments.length} 部门 · ${shops.length} 小店 · ${racks.length} 货架 · ${tags.length} 吊牌系列`}</p>
      </div>

      {/* 统计 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(s => (
          <div key={s.label} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-sm text-gray-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* 常用功能入口 */}
      <div>
        <h3 className="font-semibold text-gray-800 mb-4">常用功能</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ENTRIES.map(e => (
            <button
              key={e.label}
              onClick={() => onNavigate(e.key as Page)}
              className={`rounded-xl border p-5 text-left transition-all hover:shadow-md group ${e.bg}`}
            >
              <div className="flex items-start gap-4">
                <span className="text-3xl leading-none">{e.icon}</span>
                <div className="min-w-0">
                  <p className="font-semibold text-gray-800 group-hover:text-blue-600 transition-colors">{e.label}</p>
                  <p className="text-xs text-gray-500 mt-1">{e.desc}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* 提示 */}
      <div className="mt-8 bg-blue-50 border border-blue-100 rounded-xl p-4 text-sm text-blue-700">
        💡 提示：吊牌套、部门、小店、货架的新增与编辑均在「仓库找货」页面完成。图片上传需启用 R2（当前为 emoji 占位）。
      </div>
    </div>
  )
}
