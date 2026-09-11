// 平台编码解析工具 — v4.2（从 sync.ts 抽出，供 stock.ts / sync.ts 共用，避免循环依赖）
// v4.4：引入 __default 通用编码键——
//   单值字符串 = 通用编码（所有平台通用，实际场景中商家编码通常多平台一致）
//   JSON = 分平台映射，可含 __default 作为回退；写入第二个平台时不会丢失旧值

const DEFAULT_KEY = '__default'

// 解析吊牌 platformCode：优先该平台专属编码 → 再回退通用编码（__default）→ 单值本身视为通用
export function parsePlatformCode(raw: string | null | undefined, platform: string): string | null {
  if (!raw) return null
  const t = raw.trim()
  if (!t) return null
  if (t.startsWith('{')) {
    try {
      const obj = JSON.parse(t) as Record<string, unknown>
      const v = obj[platform]
      if (v != null && String(v).trim()) return String(v).trim()
      const d = obj[DEFAULT_KEY]
      if (d != null && String(d).trim()) return String(d).trim()
      return null
    } catch { return null }
  }
  return t // 单值：通用编码
}

// 构造 platformCode（多平台合并写入）
// 修复：此前 existing 为单值字符串时直接丢弃，导致「先填淘宝编码、再加拼多多编码」会丢失淘宝映射
export function buildPlatformCode(existing: string | null | undefined, platform: string, code: string | null): string {
  const obj: Record<string, string> = {}
  let legacy = ''
  if (existing) {
    const t = existing.trim()
    if (t.startsWith('{')) {
      try { Object.assign(obj, JSON.parse(t)) } catch { /* 忽略脏数据 */ }
      legacy = String(obj[DEFAULT_KEY] || '')
      delete obj[DEFAULT_KEY]
    } else {
      legacy = t   // 旧单值 → 作为通用编码保留
    }
  }
  const c = code && code.trim() ? code.trim() : ''
  if (legacy) {
    // 通用编码与目标编码一致时只保留通用键，避免冗余
    if (c && c !== legacy) obj[platform] = c
    obj[DEFAULT_KEY] = legacy
  } else if (c) {
    obj[platform] = c
  }
  const keys = Object.keys(obj)
  if (keys.length === 0) return ''
  if (keys.length === 1 && keys[0] === DEFAULT_KEY) return obj[DEFAULT_KEY]   // 仅通用值 → 仍存单值（向后兼容）
  return JSON.stringify(obj)
}

// 取该吊牌在某平台的生效编码：优先 platformCode 映射，回退吊牌 code（平台商家编码）
export function effectivePlatformCode(platformCode: string | null | undefined, code: string, platform: string): string {
  return parsePlatformCode(platformCode, platform) || code
}

// 是否配置了「该平台的显式映射」（用于区分真实映射与商家编码回退）
export function hasExplicitMapping(platformCode: string | null | undefined, platform: string): boolean {
  if (!platformCode) return false
  const t = platformCode.trim()
  if (!t) return false
  if (!t.startsWith('{')) return true          // 单值 = 通用编码，视为已配置
  try {
    const obj = JSON.parse(t) as Record<string, unknown>
    const v = obj[platform]
    return v != null && String(v).trim() !== ''
  } catch { return false }
}
