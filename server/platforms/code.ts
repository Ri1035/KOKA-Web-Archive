// 平台编码解析工具 — v4.2（从 sync.ts 抽出，供 stock.ts / sync.ts 共用，避免循环依赖）

// 解析吊牌 platformCode：兼容单值字符串（旧数据）或 JSON 多平台 {"taobao":"xx","pdd":"yy"}
export function parsePlatformCode(raw: string | null | undefined, platform: string): string | null {
  if (!raw) return null
  const t = raw.trim()
  if (!t) return null
  if (t.startsWith('{')) {
    try {
      const obj = JSON.parse(t)
      const v = obj[platform]
      return v != null ? String(v) : null
    } catch { return null }
  }
  return t // 单平台直接存编码（兼容旧数据）
}

// 构造 platformCode JSON（多平台合并写入）
export function buildPlatformCode(existing: string | null | undefined, platform: string, code: string | null): string {
  const obj: Record<string, string> = {}
  if (existing) {
    const t = existing.trim()
    if (t.startsWith('{')) { try { Object.assign(obj, JSON.parse(t)) } catch { /* 忽略 */ } }
  }
  if (code && code.trim()) obj[platform] = code.trim()
  const keys = Object.keys(obj)
  if (keys.length === 0) return ''
  return keys.length === 1 ? obj[keys[0]] : JSON.stringify(obj)
}

// 取该吊牌在某平台的生效编码：优先 platformCode 映射，回退吊牌 code（平台商家编码）
export function effectivePlatformCode(platformCode: string | null | undefined, code: string, platform: string): string {
  return parsePlatformCode(platformCode, platform) || code
}
