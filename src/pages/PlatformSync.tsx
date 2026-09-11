import { useState, useEffect, useCallback } from 'react'
import { api, auth } from '../lib/api'
import type {
  PlatformConfig, PlatformId, PlatformInfo, SyncDiffItem,
  PlatformAuthView, OauthGuideItem, PlatformStockRow, SyncJob, SyncJobStats, SyncBatch,
} from '../lib/types'

const PLATFORMS: PlatformId[] = ['taobao', 'pdd', 'douyin']
const PLATFORM_NAMES: Record<string, string> = { taobao: '淘宝', pdd: '拼多多', douyin: '抖音' }
const MATCH_LABEL: Record<string, string> = { platformCode: '编码映射', code: '商家编码', unmatched: '未匹配' }
const AUTH_STATUS: Record<string, { label: string; cls: string }> = {
  unauthorized: { label: '未授权', cls: 'bg-gray-100 text-gray-500' },
  authorized: { label: '已授权', cls: 'bg-emerald-50 text-emerald-700' },
  expired: { label: '已过期', cls: 'bg-amber-50 text-amber-700' },
  revoked: { label: '已撤销', cls: 'bg-red-50 text-red-600' },
}
const JOB_STATUS: Record<string, { label: string; cls: string }> = {
  pending: { label: '待重试', cls: 'bg-amber-50 text-amber-700' },
  running: { label: '执行中', cls: 'bg-blue-50 text-blue-700' },
  success: { label: '成功', cls: 'bg-emerald-50 text-emerald-700' },
  failed: { label: '已失败', cls: 'bg-red-50 text-red-600' },
}
const JOB_TYPE: Record<string, string> = { push_stock: '库存推送', fetch_inventory: '库存拉取', fetch_orders: '订单拉取' }
const ACTION_LABEL: Record<string, string> = { fetch: '拉取对账', apply: '确认覆盖', push: '推送平台' }

type Tab = 'sync' | 'stock' | 'auth' | 'jobs' | 'history'

function fmtTime(t: number | null | undefined) {
  if (!t) return '—'
  const d = new Date(t)
  return `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

export default function PlatformSync() {
  const [isAdmin] = useState(auth.isAdmin)
  const [tab, setTab] = useState<Tab>('sync')
  const [platforms, setPlatforms] = useState<PlatformInfo[]>([])
  const [configs, setConfigs] = useState<PlatformConfig[]>([])
  const [active, setActive] = useState<PlatformId>('taobao')
  const [diffs, setDiffs] = useState<SyncDiffItem[] | null>(null)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')

  // v4.2 新增数据
  const [stockRows, setStockRows] = useState<PlatformStockRow[]>([])
  const [auths, setAuths] = useState<PlatformAuthView[]>([])
  const [guides, setGuides] = useState<OauthGuideItem[]>([])
  const [credEdit, setCredEdit] = useState<{ appKey: string; appSecret: string; shopName: string }>({ appKey: '', appSecret: '', shopName: '' })
  const [webhookToken, setWebhookToken] = useState('')
  const [jobs, setJobs] = useState<SyncJob[]>([])
  const [jobStats, setJobStats] = useState<SyncJobStats>({ pending: 0, failed: 0, success: 0 })
  const [jobFilter, setJobFilter] = useState('')
  const [batches, setBatches] = useState<SyncBatch[]>([])

  const loadPlatforms = useCallback(async () => {
    try {
      const plist = await api.getPlatforms()
      setPlatforms(plist)
      setConfigs(prev => {
        const base = prev.length ? prev : PLATFORMS.map(p => ({ platform: p, enabled: false, name: PLATFORM_NAMES[p], appKey: '', appSecret: '', lastSyncAt: null }))
        return base.map(c => {
          const info = plist.find(x => x.platform === c.platform)
          return { ...c, enabled: info?.enabled ?? c.enabled, name: info?.name || c.name, lastSyncAt: info?.lastSyncAt ?? null }
        })
      })
    } catch { /* 忽略 */ }
  }, [])

  const loadAuth = useCallback(async () => {
    try {
      const [a, g] = await Promise.all([api.getPlatformAuth(), api.getOauthGuide()])
      setAuths(a)
      setGuides(g)
    } catch (e) { setMsg('读取授权信息失败：' + (e as Error).message) }
  }, [])

  const loadStock = useCallback(async (p: PlatformId) => {
    try {
      const r = await api.getPlatformStock(p)
      setStockRows(r.rows)
    } catch (e) { setMsg('读取库存对照失败：' + (e as Error).message) }
  }, [])

  const loadJobs = useCallback(async () => {
    try {
      const r = await api.getSyncJobs(jobFilter || undefined)
      setJobs(r.jobs)
      setJobStats(r.stats)
    } catch (e) { setMsg('读取任务失败：' + (e as Error).message) }
  }, [jobFilter])

  const loadBatches = useCallback(async () => {
    try { setBatches(await api.getSyncBatches(80)) }
    catch (e) { setMsg('读取同步历史失败：' + (e as Error).message) }
  }, [])

  useEffect(() => { loadPlatforms() }, [loadPlatforms])

  // 切 Tab 按需加载
  useEffect(() => {
    if (tab === 'stock') loadStock(active)
    if (tab === 'auth' && auths.length === 0) loadAuth()
    if (tab === 'jobs') loadJobs()
    if (tab === 'history') loadBatches()
  }, [tab, active, auths.length, loadStock, loadAuth, loadJobs, loadBatches])

  const syncAuthEdit = (p: PlatformId) => {
    const a = auths.find(x => x.platform === p)
    setCredEdit({ appKey: a?.appKey || '', appSecret: '', shopName: a?.shopName || '' })
  }

  const saveConfig = async () => {
    setLoading(true)
    try {
      await api.savePlatformConfig(configs)
      setMsg('平台配置已保存')
      loadPlatforms()
    } catch (e) { setMsg('保存失败：' + (e as Error).message) }
    setLoading(false)
  }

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

  const doPush = async () => {
    if (!confirm('确认将系统库存按 SKU 聚合推送到该平台？')) return
    setLoading(true)
    try {
      const res = await api.pushPlatformStock(active)
      setMsg(`推送完成：成功 ${res.pushed} 个 SKU，失败 ${res.failed}`)
      if (tab === 'stock') loadStock(active)
    } catch (e) { setMsg('推送失败：' + (e as Error).message) }
    setLoading(false)
  }

  const saveCred = async () => {
    setLoading(true)
    try {
      await api.savePlatformAuth({ platform: active, ...credEdit })
      setMsg(`${PLATFORM_NAMES[active]} 凭据已保存（密钥仅在服务端存储，界面只显示掩码）`)
      setCredEdit({ appKey: '', appSecret: '', shopName: '' })
      loadAuth()
    } catch (e) { setMsg('保存凭据失败：' + (e as Error).message) }
    setLoading(false)
  }

  // v4.4：Webhook 密钥（平台推送订单时的校验凭据）
  const saveWebhookToken = async () => {
    setLoading(true)
    try {
      const r = await api.setWebhookToken(webhookToken.trim())
      setMsg(r.hasToken
        ? 'Webhook 密钥已保存：平台推送订单需携带请求头 X-Webhook-Token'
        : 'Webhook 密钥已清除：订单 Webhook 接口将拒绝所有请求')
      setWebhookToken('')
    } catch (e) { setMsg('保存密钥失败：' + (e as Error).message) }
    setLoading(false)
  }

  const doAuthorize = async () => {
    setLoading(true)
    try {
      const r = await api.authorizePlatform(active)
      if (r.url) {
        setMsg(`${r.note}｜授权地址：${r.url}`)
      } else {
        setMsg(r.note)
      }
    } catch (e) { setMsg('获取授权地址失败：' + (e as Error).message) }
    setLoading(false)
  }

  const saveBuffer = async (tagId: string, buffer: number) => {
    try {
      await api.setPlatformBuffer(active, tagId, buffer)
      setStockRows(prev => prev.map(r => r.tagId === tagId ? { ...r, buffer } : r))
      setMsg(`缓冲值已保存：推送值 = 同 SKU 实物合计 − ${buffer}`)
    } catch (e) { setMsg('保存缓冲值失败：' + (e as Error).message) }
  }

  const runJobs = async () => {
    setLoading(true)
    try {
      const r = await api.runSyncJobs()
      setMsg(`已处理 ${r.picked} 个任务：成功 ${r.success}，失败 ${r.failed}，跳过 ${r.skipped}`)
      loadJobs()
    } catch (e) { setMsg('执行任务失败：' + (e as Error).message) }
    setLoading(false)
  }

  const retryOne = async (id: string) => {
    try {
      await api.retrySyncJob(id)
      setMsg('已重置为待重试，点击「执行待处理任务」立即重推')
      loadJobs()
    } catch (e) { setMsg('重推失败：' + (e as Error).message) }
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
  const activeAuth = auths.find(a => a.platform === active)
  const activeGuide = guides.find(g => g.platform === active)
  const enabledCount = configs.filter(c => c.enabled).length

  if (!isAdmin) {
    return (
      <div className="p-8">
        <div className="bg-amber-50 border border-amber-200 text-amber-700 rounded-xl p-6 text-sm">
          🔒 电商库存同步（拉取/覆盖/推送）仅管理员可用。
        </div>
      </div>
    )
  }

  const TABS: { key: Tab; label: string; badge?: number }[] = [
    { key: 'sync', label: '同步操作' },
    { key: 'stock', label: '库存对照' },
    { key: 'auth', label: '授权管理' },
    { key: 'jobs', label: '失败任务', badge: jobStats.pending + jobStats.failed },
    { key: 'history', label: '同步历史' },
  ]

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-1">电商库存同步</h2>
      <p className="text-gray-500 text-sm mb-4">
        淘宝 / 拼多多 / 抖音 · 实物库存为唯一权威，平台库存分平台记录（管理员操作）
        {enabledCount > 0 && <span className="ml-2 text-emerald-600">已启用 {enabledCount} 个平台</span>}
      </p>

      {/* 平台选择 */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {PLATFORMS.map(p => {
          const info = platforms.find(x => x.platform === p)
          const enabled = configs.find(c => c.platform === p)?.enabled
          const a = auths.find(x => x.platform === p)
          return (
            <button
              key={p}
              onClick={() => { setActive(p); setDiffs(null); setSelected(new Set()); syncAuthEdit(p) }}
              className={`px-4 py-2 rounded-lg text-sm border transition-colors ${
                active === p ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
              }`}
            >
              {PLATFORM_NAMES[p]}
              {enabled ? ' 🟢' : ''}
              <span className={`ml-1.5 text-xs ${active === p ? 'text-blue-100' : info?.mappedCount ? 'text-emerald-600' : 'text-gray-400'}`}>
                {info?.mappedCount || 0} 映射
              </span>
              {a && a.status === 'authorized' && (
                <span className={`ml-1.5 text-[10px] px-1 rounded ${active === p ? 'bg-blue-500 text-white' : 'bg-emerald-50 text-emerald-600'}`}>已授权</span>
              )}
            </button>
          )
        })}
      </div>

      {/* 功能 Tab */}
      <div className="flex gap-1 mb-5 border-b border-gray-200 overflow-x-auto">
        {TABS.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 text-sm whitespace-nowrap border-b-2 transition-colors ${
              tab === t.key ? 'border-blue-600 text-blue-600 font-medium' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.label}
            {t.badge ? <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-700 text-[10px]">{t.badge}</span> : null}
          </button>
        ))}
      </div>

      {/* ============ Tab：同步操作 ============ */}
      {tab === 'sync' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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
                <button onClick={saveConfig} disabled={loading}
                  className="w-full py-2.5 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50">
                  💾 保存配置
                </button>
                <p className="text-[11px] text-gray-400">
                  AppKey / AppSecret 已移至「授权管理」页统一维护（密钥仅服务端存储，界面不回显明文）。
                </p>
              </div>
            ))}
          </div>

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
      )}

      {/* ============ Tab：库存对照 ============ */}
      {tab === 'stock' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-start justify-between mb-4 flex-wrap gap-3">
            <div>
              <h3 className="font-semibold text-gray-800">⚖️ {PLATFORM_NAMES[active]} 库存对照</h3>
              <p className="text-xs text-gray-400 mt-1">
                实物库存为唯一权威；同 SKU 多套自动求和；推送值 = 同 SKU 实物合计 − 缓冲值（缓冲 0 = 全量反映实物）
              </p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => loadStock(active)} disabled={loading}
                className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm hover:bg-gray-200 disabled:opacity-50">
                🔄 刷新
              </button>
              <button onClick={doPush} disabled={loading}
                className="px-4 py-2 bg-violet-600 text-white rounded-lg text-sm hover:bg-violet-700 disabled:opacity-50">
                🚀 推送全部映射吊牌
              </button>
            </div>
          </div>
          <div className="max-h-[520px] overflow-y-auto border border-gray-100 rounded-lg">
            <table className="w-full text-xs">
              <thead className="bg-gray-50 sticky top-0">
                <tr className="text-gray-500">
                  <th className="px-3 py-2 text-left">编码</th>
                  <th className="px-3 py-2 text-left">俗名</th>
                  <th className="px-3 py-2 text-left">平台 SKU</th>
                  <th className="px-3 py-2 text-right">实物库存</th>
                  <th className="px-3 py-2 text-right">同 SKU 合计</th>
                  <th className="px-3 py-2 text-right">缓冲值</th>
                  <th className="px-3 py-2 text-right">平台当前</th>
                  <th className="px-3 py-2 text-left">状态</th>
                  <th className="px-3 py-2 text-left">最后同步</th>
                </tr>
              </thead>
              <tbody>
                {stockRows.length === 0 && (
                  <tr><td colSpan={9} className="px-3 py-8 text-center text-gray-400">暂无数据（先在「仓库找货」新增吊牌套）</td></tr>
                )}
                {stockRows.map(r => (
                  <tr key={r.tagId} className="border-t border-gray-50 hover:bg-gray-50/60">
                    <td className="px-3 py-2 font-medium">{r.code}</td>
                    <td className="px-3 py-2 text-gray-500">{r.name}</td>
                    <td className="px-3 py-2 text-gray-400">{r.sku || '—'}</td>
                    <td className="px-3 py-2 text-right">{r.localStock}</td>
                    <td className="px-3 py-2 text-right text-gray-500">{r.skuTotal}</td>
                    <td className="px-3 py-2 text-right">
                      <input
                        type="number" min={0} defaultValue={r.buffer}
                        onBlur={e => {
                          const v = Number(e.target.value)
                          if (v !== r.buffer) saveBuffer(r.tagId, v)
                        }}
                        className="w-16 px-2 py-1 border border-gray-200 rounded text-right outline-none focus:border-blue-400"
                      />
                    </td>
                    <td className="px-3 py-2 text-right">{r.platformQty ?? '—'}</td>
                    <td className="px-3 py-2">
                      <span className={`px-1.5 py-0.5 rounded text-[10px] ${
                        r.syncStatus === 'synced' ? 'bg-emerald-50 text-emerald-700'
                          : r.syncStatus === 'failed' ? 'bg-red-50 text-red-600'
                          : 'bg-gray-100 text-gray-500'
                      }`}>
                        {r.syncStatus === 'synced' ? '已同步' : r.syncStatus === 'failed' ? '失败' : r.syncStatus || '未同步'}
                      </span>
                      {r.lastError && <span className="ml-1 text-[10px] text-red-500" title={r.lastError}>⚠</span>}
                    </td>
                    <td className="px-3 py-2 text-gray-400">{fmtTime(r.lastSyncedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ============ Tab：授权管理 ============ */}
      {tab === 'auth' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <h3 className="font-semibold text-gray-800 mb-4">🔐 {PLATFORM_NAMES[active]} 平台授权</h3>
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-gray-600">授权状态</span>
              <span className={`px-2 py-1 rounded text-xs ${AUTH_STATUS[activeAuth?.status || 'unauthorized']?.cls}`}>
                {AUTH_STATUS[activeAuth?.status || 'unauthorized']?.label}
              </span>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-gray-400 mb-1">店铺名称（可选）</label>
                <input value={credEdit.shopName} onChange={e => setCredEdit({ ...credEdit, shopName: e.target.value })}
                  placeholder="例如：BOX 官方旗舰店"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-blue-400" />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">AppKey / Client ID</label>
                <input value={credEdit.appKey} onChange={e => setCredEdit({ ...credEdit, appKey: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-blue-400" />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">AppSecret（留空 = 保留原值）</label>
                <input type="password" value={credEdit.appSecret} onChange={e => setCredEdit({ ...credEdit, appSecret: e.target.value })}
                  placeholder={activeAuth?.hasSecret ? `已保存：${activeAuth.appSecretMasked}` : '未设置'}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-blue-400" />
              </div>
              {activeAuth?.hasToken && (
                <p className="text-[11px] text-gray-400">
                  AccessToken：{activeAuth.accessTokenMasked} · 到期 {fmtTime(activeAuth.expiresAt)}
                </p>
              )}
              <div className="flex gap-2">
                <button onClick={saveCred} disabled={loading}
                  className="flex-1 py-2.5 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50">
                  💾 保存凭据
                </button>
                <button onClick={doAuthorize} disabled={loading}
                  className="flex-1 py-2.5 bg-emerald-600 text-white rounded-lg text-sm hover:bg-emerald-700 disabled:opacity-50">
                  🔗 前往授权
                </button>
              </div>
              <p className="text-[11px] text-gray-400">
                密钥仅存服务端（接口一律掩码返回）；授权链路已预留接口，待平台开放平台权限开通后即可对接。
              </p>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 lg:col-span-2">
            <h3 className="font-semibold text-gray-800 mb-3">📖 接入指引（待权限开通后按此对接）</h3>
            <div className="bg-amber-50 border border-amber-100 rounded-lg p-3 text-xs text-amber-700 mb-4">
              当前为骨架阶段：接口契约与界面已就绪，真实 token 换取/刷新逻辑留待拿到平台权限后补齐（不影响后续开发返工）。
            </div>
            {activeGuide ? (
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-700 font-medium">{PLATFORM_NAMES[active]} 开放平台</p>
                  <p className="text-xs text-gray-500 mt-1">{activeGuide.docs}</p>
                  <p className="text-xs text-gray-400 mt-1 break-all">授权入口：{activeGuide.authorizeUrl}</p>
                </div>
                <ol className="space-y-2">
                  {activeGuide.steps.map((s, i) => (
                    <li key={i} className="flex gap-3 text-sm text-gray-600">
                      <span className="w-5 h-5 flex-shrink-0 rounded-full bg-blue-50 text-blue-600 text-xs flex items-center justify-center">{i + 1}</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ) : <p className="text-sm text-gray-400">加载中…</p>}

            <div className="mt-5 pt-4 border-t border-gray-100">
              <h4 className="text-sm font-medium text-gray-700 mb-1">Webhook 密钥（平台订单回调）</h4>
              <p className="text-xs text-gray-400 mb-2">
                配置后，平台推送订单必须携带请求头 <code className="px-1 bg-gray-100 rounded">X-Webhook-Token</code>；
                <span className="text-amber-600">未配置密钥时订单 Webhook 接口会拒绝一切请求</span>（防伪造订单扣库存）。
              </p>
              <div className="flex gap-2">
                <input
                  type="password" value={webhookToken} onChange={e => setWebhookToken(e.target.value)}
                  placeholder="设置或更新密钥（留空并保存 = 清除）"
                  className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-blue-400"
                />
                <button onClick={saveWebhookToken} disabled={loading}
                  className="px-4 py-2 bg-gray-800 text-white rounded-lg text-sm hover:bg-gray-900 disabled:opacity-50">
                  保存密钥
                </button>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-gray-100">
              <h4 className="text-sm font-medium text-gray-700 mb-2">三平台凭据概览</h4>
              <table className="w-full text-xs">
                <thead className="text-gray-400">
                  <tr>
                    <th className="py-2 text-left">平台</th>
                    <th className="py-2 text-left">AppKey</th>
                    <th className="py-2 text-left">AppSecret</th>
                    <th className="py-2 text-left">状态</th>
                  </tr>
                </thead>
                <tbody>
                  {auths.map(a => (
                    <tr key={a.platform} className="border-t border-gray-50">
                      <td className="py-2">{PLATFORM_NAMES[a.platform]}</td>
                      <td className="py-2 text-gray-500">{a.appKey || '未设置'}</td>
                      <td className="py-2 text-gray-500">{a.hasSecret ? a.appSecretMasked : '未设置'}</td>
                      <td className="py-2">
                        <span className={`px-1.5 py-0.5 rounded text-[10px] ${AUTH_STATUS[a.status]?.cls}`}>{AUTH_STATUS[a.status]?.label}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ============ Tab：失败任务 ============ */}
      {tab === 'jobs' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <div>
              <h3 className="font-semibold text-gray-800">🔁 同步任务与重试</h3>
              <p className="text-xs text-gray-400 mt-1">
                推送失败自动入队并按指数退避重试（1m→5m→15m→1h→6h，最多 5 次）；可在此手动重推
              </p>
            </div>
            <div className="flex gap-2 items-center">
              <select value={jobFilter} onChange={e => setJobFilter(e.target.value)}
                className="px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none">
                <option value="">全部状态</option>
                <option value="pending">待重试</option>
                <option value="failed">已失败</option>
                <option value="success">成功</option>
              </select>
              <button onClick={runJobs} disabled={loading}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50">
                ▶️ 执行待处理任务
              </button>
            </div>
          </div>

          <div className="flex gap-4 mb-4 text-xs">
            <span className="px-3 py-1.5 rounded-lg bg-amber-50 text-amber-700">待重试 {jobStats.pending}</span>
            <span className="px-3 py-1.5 rounded-lg bg-red-50 text-red-600">已失败 {jobStats.failed}</span>
            <span className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700">成功 {jobStats.success}</span>
          </div>

          <div className="max-h-[460px] overflow-y-auto border border-gray-100 rounded-lg">
            <table className="w-full text-xs">
              <thead className="bg-gray-50 sticky top-0">
                <tr className="text-gray-500">
                  <th className="px-3 py-2 text-left">平台</th>
                  <th className="px-3 py-2 text-left">类型</th>
                  <th className="px-3 py-2 text-left">SKU</th>
                  <th className="px-3 py-2 text-left">状态</th>
                  <th className="px-3 py-2 text-left">重试</th>
                  <th className="px-3 py-2 text-left">最后错误</th>
                  <th className="px-3 py-2 text-left">下次重试</th>
                  <th className="px-3 py-2 text-left">操作</th>
                </tr>
              </thead>
              <tbody>
                {jobs.length === 0 && (
                  <tr><td colSpan={8} className="px-3 py-8 text-center text-gray-400">暂无任务</td></tr>
                )}
                {jobs.map(j => (
                  <tr key={j.id} className="border-t border-gray-50">
                    <td className="px-3 py-2">{PLATFORM_NAMES[j.platform] || j.platform}</td>
                    <td className="px-3 py-2 text-gray-500">{JOB_TYPE[j.jobType] || j.jobType}</td>
                    <td className="px-3 py-2 text-gray-500">{j.platformCode || '—'}</td>
                    <td className="px-3 py-2">
                      <span className={`px-1.5 py-0.5 rounded text-[10px] ${JOB_STATUS[j.status]?.cls}`}>{JOB_STATUS[j.status]?.label || j.status}</span>
                    </td>
                    <td className="px-3 py-2 text-gray-400">{j.attempts}/{j.maxAttempts}</td>
                    <td className="px-3 py-2 text-red-500 max-w-[220px] truncate" title={j.lastError || ''}>{j.lastError || '—'}</td>
                    <td className="px-3 py-2 text-gray-400">{fmtTime(j.nextRetryAt)}</td>
                    <td className="px-3 py-2">
                      <button onClick={() => retryOne(j.id)}
                        className="px-2 py-1 bg-gray-100 text-gray-600 rounded hover:bg-gray-200">重推</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ============ Tab：同步历史 ============ */}
      {tab === 'history' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-gray-800">🕘 同步批次历史</h3>
              <p className="text-xs text-gray-400 mt-1">每次拉取对账 / 确认覆盖 / 推送平台都会记录批次，供追溯核对</p>
            </div>
            <button onClick={loadBatches} disabled={loading}
              className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm hover:bg-gray-200 disabled:opacity-50">🔄 刷新</button>
          </div>
          <div className="max-h-[520px] overflow-y-auto border border-gray-100 rounded-lg">
            <table className="w-full text-xs">
              <thead className="bg-gray-50 sticky top-0">
                <tr className="text-gray-500">
                  <th className="px-3 py-2 text-left">时间</th>
                  <th className="px-3 py-2 text-left">平台</th>
                  <th className="px-3 py-2 text-left">动作</th>
                  <th className="px-3 py-2 text-right">总数</th>
                  <th className="px-3 py-2 text-right">成功</th>
                  <th className="px-3 py-2 text-right">失败</th>
                  <th className="px-3 py-2 text-left">操作人</th>
                </tr>
              </thead>
              <tbody>
                {batches.length === 0 && (
                  <tr><td colSpan={7} className="px-3 py-8 text-center text-gray-400">暂无同步记录</td></tr>
                )}
                {batches.map(b => (
                  <tr key={b.id} className="border-t border-gray-50">
                    <td className="px-3 py-2 text-gray-500">{fmtTime(b.createdAt)}</td>
                    <td className="px-3 py-2">{PLATFORM_NAMES[b.platform] || b.platform}</td>
                    <td className="px-3 py-2">{ACTION_LABEL[b.action] || b.action}</td>
                    <td className="px-3 py-2 text-right">{b.totalCount}</td>
                    <td className="px-3 py-2 text-right text-emerald-600">{b.successCount}</td>
                    <td className={`px-3 py-2 text-right ${b.failedCount > 0 ? 'text-red-600 font-semibold' : 'text-gray-400'}`}>{b.failedCount}</td>
                    <td className="px-3 py-2 text-gray-500">{b.operator || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {msg && (
        <div className="mt-4 px-4 py-3 bg-gray-50 border border-gray-100 rounded-lg text-sm text-gray-600 break-all">💬 {msg}</div>
      )}
    </div>
  )
}
