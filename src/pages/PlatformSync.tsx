import { useState, useEffect, useCallback } from 'react'
import { api, auth } from '../lib/api'
import type { PlatformConfig, PlatformId, PlatformInfo, SyncDiffItem } from '../lib/types'

const PLATFORMS: PlatformId[] = ['taobao', 'pdd', 'douyin']
const PLATFORM_NAMES: Record<string, string> = { taobao: '淘宝', pdd: '拼多多', douyin: '抖音' }
const MATCH_LABEL: Record<string, string> = { platformCode: '编码映射', code: '商家编码', unmatched: '未匹配' }

export default function PlatformSync() {
  const [isAdmin, setIsAdmin] = useState(auth.isAdmin)
  const [platforms, setPlatforms] = useState<PlatformInfo[]>([])
  const [configs, setConfigs] = useState<PlatformConfig[]>([])
  const [active, setActive] = useState<PlatformId>('taobao')
  const [diffs, setDiffs] = useState<SyncDiffItem[] | null>(null)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')

  const load = useCallback(async () => {
    try {
      const plist = await api.getPlatforms()
      setPlatforms(plist)
      // 配置由本页默认结构维护（后端 GET /platforms 不含密钥，密钥仅前端编辑后提交）
      setConfigs(prev => {
        const base = prev.length ? prev : PLATFORMS.map(p => ({ platform: p, enabled: false, name: PLATFORM_NAMES[p], appKey: '', appSecret: '', lastSyncAt: null }))
        return base.map(c => {
          const info = plist.find(x => x.platform === c.platform)
          return { ...c, enabled: info?.enabled ?? c.enabled, name: info?.name || c.name, lastSyncAt: info?.lastSyncAt ?? null }
        })
      })
    } catch { /* 忽略 */ }
  }, [])

  useEffect(() => { load() }, [load])

  // 保存配置
  const saveConfig = async () => {
    setLoading(true)
    try {
      await api.savePlatformConfig(configs)
      setMsg('平台配置已保存')
      load()
    } catch (e) { setMsg('保存失败：' + (e as Error).message) }
    setLoading(false)
  }

  // 拉取差异
  const doFetch = async () => {
    setLoading(true); setMsg('')
    try {
      const res = await api.fetchPlatformStock(active)
      setDiffs(res.diffs)
      setSelected(new Set())
      setMsg(`拉取完成：共 ${res.diffs.length} 条，未匹配 ${res.diffs.filter(d => d.matchType === 'unmatched').length} 条`)
    } catch (e) { setMsg('拉取失败：' + (e as Error).message) }
    setLoading(false)
  }

  // 确认覆盖
  const doApply = async () => {
    if (selected.size === 0) { setMsg('请先勾选要覆盖的吊牌'); return }
    if (!confirm(`确认将所选 ${selected.size} 条的平台库存覆盖到系统库存？`)) return
    setLoading(true)
    try {
      const items = (diffs || [])
        .filter(d => selected.has(d.tagId))
        .map(d => ({ tagId: d.tagId, qty: d.platformQty, status: d.platformStatus }))
      const res = await api.applyPlatformSync(active, items)
      setMsg(`已覆盖 ${res.applied} 条，库存/台账/日志已更新`)
      setDiffs(null); setSelected(new Set())
    } catch (e) { setMsg('覆盖失败：' + (e as Error).message) }
    setLoading(false)
  }

  // 手动推送
  const doPush = async () => {
    if (!confirm('确认将系统库存推送到该平台（仅推送已映射吊牌）？')) return
    setLoading(true)
    try {
      const res = await api.pushPlatformStock(active)
      setMsg(`推送完成：成功 ${res.pushed}，失败 ${res.failed}`)
    } catch (e) { setMsg('推送失败：' + (e as Error).message) }
    setLoading(false)
  }

  const updateCfg = (platform: PlatformId, patch: Partial<PlatformConfig>) => {
    setConfigs(prev => prev.map(c => c.platform === platform ? { ...c, ...patch } : c))
  }

  const toggleSel = (tagId: string) => {
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(tagId)) next.delete(tagId); else next.add(tagId)
      return next
    })
  }
  const diffCount = (diffs || []).filter(d => d.diff !== 0 && d.matchType !== 'unmatched').length

  if (!isAdmin) {
    return (
      <div className="p-8">
        <div className="bg-amber-50 border border-amber-200 text-amber-700 rounded-xl p-6 text-sm">
          🔒 电商库存同步（拉取/覆盖/推送）仅管理员可用。
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-1">电商库存同步</h2>
      <p className="text-gray-500 text-sm mb-6">淘宝 / 拼多多 / 抖音 库存与系统吊牌库存双向联动（管理员操作）</p>

      {/* 平台选择 Tab */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {PLATFORMS.map(p => {
          const info = platforms.find(x => x.platform === p)
          const enabled = configs.find(c => c.platform === p)?.enabled
          return (
            <button
              key={p}
              onClick={() => { setActive(p); setDiffs(null); setSelected(new Set()) }}
              className={`px-4 py-2 rounded-lg text-sm border transition-colors ${
                active === p ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
              }`}
            >
              {PLATFORM_NAMES[p]}
              {enabled ? ' 🟢' : ''}
              <span className={`ml-1.5 text-xs ${active === p ? 'text-blue-100' : info?.mappedCount ? 'text-emerald-600' : 'text-gray-400'}`}>
                {info?.mappedCount || 0} 映射
              </span>
            </button>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 平台配置 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <h3 className="font-semibold text-gray-800 mb-4">🔧 {PLATFORM_NAMES[active]} 配置</h3>
          {configs.filter(c => c.platform === active).map(cfg => (
            <div key={cfg.platform} className="space-y-3">
              <label className="flex items-center justify-between text-sm text-gray-600">
                <span>启用同步</span>
                <button
                  onClick={() => updateCfg(cfg.platform, { enabled: !cfg.enabled })}
                  className={`relative w-11 h-6 rounded-full transition-colors ${cfg.enabled ? 'bg-emerald-500' : 'bg-gray-300'}`}
                >
                  <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${cfg.enabled ? 'translate-x-[22px]' : 'translate-x-0.5'}`} />
                </button>
              </label>
              <div>
                <label className="block text-xs text-gray-400 mb-1">平台名称</label>
                <input value={cfg.name} onChange={e => updateCfg(cfg.platform, { name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-blue-400" />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">AppKey（不填=演示模式）</label>
                <input value={cfg.appKey} onChange={e => updateCfg(cfg.platform, { appKey: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-blue-400" />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">AppSecret（不填=演示模式）</label>
                <input type="password" value={cfg.appSecret} onChange={e => updateCfg(cfg.platform, { appSecret: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-blue-400" />
              </div>
              <button onClick={saveConfig} disabled={loading}
                className="w-full py-2.5 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50">
                💾 保存配置
              </button>
              <p className="text-[11px] text-gray-400">演示模式：不填密钥时同步引擎返回模拟库存，可用于全流程验证；填密钥后接入真实平台 API。</p>
            </div>
          ))}
        </div>

        {/* 拉取差异 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">📥 库存对账（平台 → 系统）</h3>
            <div className="flex gap-2">
              <button onClick={doFetch} disabled={loading}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700 disabled:opacity-50">
                🔄 拉取平台库存
              </button>
              <button onClick={doApply} disabled={loading || selected.size === 0}
                className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm hover:bg-emerald-700 disabled:opacity-50">
                ✅ 确认覆盖（{selected.size}）
              </button>
            </div>
          </div>

          {!diffs ? (
            <div className="text-sm text-gray-400 py-10 text-center bg-gray-50 rounded-lg">
              点击「拉取平台库存」获取差异列表。不一致仅展示，需逐条勾选确认后才会覆盖系统库存。
            </div>
          ) : (
            <>
              <p className="text-xs text-gray-500 mb-2">
                共 {diffs.length} 条 · 有差异 {diffCount} 条 · 未匹配 {diffs.filter(d => d.matchType === 'unmatched').length} 条
                （未匹配：需在「仓库找货」编辑吊牌时填写平台编码，或确认平台商品商家编码=吊牌编码）
              </p>
              <div className="max-h-[420px] overflow-y-auto border border-gray-100 rounded-lg">
                <table className="w-full text-xs">
                  <thead className="bg-gray-50 sticky top-0">
                    <tr className="text-gray-500">
                      <th className="px-2 py-2 text-left w-8">✓</th>
                      <th className="px-2 py-2 text-left">编码</th>
                      <th className="px-2 py-2 text-left">俗名</th>
                      <th className="px-2 py-2 text-left">匹配</th>
                      <th className="px-2 py-2 text-right">平台库存</th>
                      <th className="px-2 py-2 text-right">本地库存</th>
                      <th className="px-2 py-2 text-right">差异</th>
                    </tr>
                  </thead>
                  <tbody>
                    {diffs.map(d => {
                      const noDiff = d.diff === 0 && d.matchType !== 'unmatched'
                      const unmatched = d.matchType === 'unmatched'
                      return (
                        <tr key={d.tagId}
                          className={`border-t border-gray-50 ${unmatched ? 'bg-yellow-50' : noDiff ? 'bg-emerald-50/40' : 'bg-red-50'}`}>
                          <td className="px-2 py-2">
                            {unmatched ? <span className="text-yellow-500">—</span> : (
                              <input type="checkbox" checked={selected.has(d.tagId)}
                                onChange={() => toggleSel(d.tagId)} className="accent-blue-600" />
                            )}
                          </td>
                          <td className="px-2 py-2 font-medium">{d.code}</td>
                          <td className="px-2 py-2 text-gray-500">{d.name}</td>
                          <td className="px-2 py-2">
                            <span className={`px-1.5 py-0.5 rounded text-[10px] ${
                              unmatched ? 'bg-yellow-100 text-yellow-700' : d.matchType === 'platformCode' ? 'bg-blue-50 text-blue-700' : 'bg-gray-100 text-gray-600'
                            }`}>{MATCH_LABEL[d.matchType]}</span>
                          </td>
                          <td className={`px-2 py-2 text-right ${d.diff !== 0 ? 'font-semibold text-red-600' : ''}`}>{d.platformQty}</td>
                          <td className="px-2 py-2 text-right text-gray-500">{d.localStock}</td>
                          <td className="px-2 py-2 text-right">
                            {unmatched ? <span className="text-yellow-600">未匹配</span>
                              : d.diff === 0 ? <span className="text-emerald-600">一致</span>
                              : <span className="font-semibold text-red-600">{d.diff > 0 ? '+' : ''}{d.diff}</span>}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>

      {/* 手动推送 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mt-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-gray-800">📤 手动推送（系统 → 平台）</h3>
            <p className="text-xs text-gray-400 mt-1">
              将系统吊牌库存推送到 {PLATFORM_NAMES[active]}（仅推送已映射吊牌）。系统库存变更后也会自动触发推送。
            </p>
          </div>
          <button onClick={doPush} disabled={loading}
            className="px-5 py-2 bg-violet-600 text-white rounded-lg text-sm hover:bg-violet-700 disabled:opacity-50">
            🚀 推送全部映射吊牌
          </button>
        </div>
      </div>

      {msg && (
        <div className="mt-4 px-4 py-3 bg-gray-50 border border-gray-100 rounded-lg text-sm text-gray-600">💬 {msg}</div>
      )}
    </div>
  )
}
