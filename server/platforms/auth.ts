// 平台授权（OAuth token 管理）骨架 — v4.2（迭代 A）
// 说明：用户当前尚未开通各平台开放平台权限，故本轮只落地【接口 + 可视化 UI + 数据模型】，
//       真实换取 token / 刷新逻辑留 TODO，待拿到 appKey/appSecret 与授权后补齐即可，
//       前端与接口契约保持不变，无需返工。
import { and, eq, isNull, or } from 'drizzle-orm'
import * as schema from '../db/schema'
import { genId, logOp, now, type Db } from '../db/log'
import type { PlatformId } from './types'

const DEFAULT_SHOP = ''

export const PLATFORM_NAMES: Record<PlatformId, string> = {
  taobao: '淘宝', pdd: '拼多多', douyin: '抖音',
}

// 密钥掩码：仅用于接口返回，真实值不出服务端
export function maskSecret(s: string | null | undefined): string {
  if (!s) return ''
  const t = String(s)
  if (t.length <= 8) return '****'
  return `${t.slice(0, 4)}****${t.slice(-4)}`
}

export interface AuthView {
  platform: PlatformId
  name: string
  shopId: string
  shopName: string
  appKey: string
  appSecretMasked: string
  hasSecret: boolean
  accessTokenMasked: string
  hasToken: boolean
  status: string                 // unauthorized / authorized / expired / revoked
  expiresAt: number | null
  lastRefreshAt: number | null
  updatedAt: number | null
}

// 授权列表（掩码返回，绝不含明文密钥/token）
export async function listAuth(db: Db): Promise<AuthView[]> {
  const rows = await db.select().from(schema.platformAuth).all()
  return (['taobao', 'pdd', 'douyin'] as PlatformId[]).map(p => {
    const r = rows.find(x => x.platform === p && (x.shopId || DEFAULT_SHOP) === DEFAULT_SHOP)
      || rows.find(x => x.platform === p)
    return {
      platform: p,
      name: r?.shopName || PLATFORM_NAMES[p],
      shopId: r?.shopId || DEFAULT_SHOP,
      shopName: r?.shopName || '',
      appKey: r?.appKey || '',
      appSecretMasked: maskSecret(r?.appSecret),
      hasSecret: !!r?.appSecret,
      accessTokenMasked: maskSecret(r?.accessToken),
      hasToken: !!r?.accessToken,
      status: r?.status || 'unauthorized',
      expiresAt: r?.expiresAt ?? null,
      lastRefreshAt: r?.lastRefreshAt ?? null,
      updatedAt: r?.updatedAt ?? null,
    }
  })
}

// 保存应用凭据（appKey/appSecret）；appSecret 为空时保留原值（前端只回显掩码，不回传明文）
export async function saveCredentials(db: Db, p: {
  platform: PlatformId; appKey?: string; appSecret?: string; shopId?: string; shopName?: string
  user?: { id: string; username: string } | null
}) {
  const shop = p.shopId || DEFAULT_SHOP
  const ts = now()
  const existing = await db.select().from(schema.platformAuth)
    .where(and(eq(schema.platformAuth.platform, p.platform), eq(schema.platformAuth.shopId, shop))).get()

  const appKey = p.appKey !== undefined ? String(p.appKey).trim() : (existing?.appKey || '')
  const appSecret = (p.appSecret !== undefined && String(p.appSecret).trim())
    ? String(p.appSecret).trim()
    : (existing?.appSecret || '')
  const shopName = p.shopName !== undefined ? String(p.shopName).trim() : (existing?.shopName || '')

  if (existing) {
    await db.update(schema.platformAuth).set({ appKey, appSecret, shopName, updatedAt: ts })
      .where(eq(schema.platformAuth.id, existing.id))
  } else {
    await db.insert(schema.platformAuth).values({
      id: genId(), platform: p.platform, shopId: shop, shopName,
      appKey, appSecret, status: 'unauthorized', createdAt: ts, updatedAt: ts,
    })
  }
  if (p.user) {
    await logOp(db, {
      userId: p.user.id, username: p.user.username, action: 'update', targetType: 'platform_auth',
      targetId: p.platform, targetCode: PLATFORM_NAMES[p.platform],
      // 日志只记录是否变更，不记录密钥内容
      detail: JSON.stringify({ appKeySet: !!appKey, secretChanged: !!(p.appSecret && String(p.appSecret).trim()) }),
      createdAt: ts,
    })
  }
  return { platform: p.platform, appKey, hasSecret: !!appSecret, status: existing?.status || 'unauthorized' }
}

// 各平台 OAuth 接入要点（可视化 UI 直接展示，拿到权限后按此实现）
export const OAUTH_GUIDE: Record<PlatformId, { authorizeUrl: string; docs: string; steps: string[] }> = {
  taobao: {
    authorizeUrl: 'https://oauth.taobao.com/authorize',
    docs: '淘宝开放平台 TOP · 需创建应用并申请 taobao.inventory / 订单类接口权限',
    steps: ['创建应用获取 appKey/appSecret', '配置 OAuth 回调地址', '引导店铺授权换取 access_token', 'token 有效期约 1 年，到期前刷新'],
  },
  pdd: {
    authorizeUrl: 'https://mai.pinduoduo.com/oauth/authorize',
    docs: '拼多多开放平台 · 需商家授权（access_token 有效期短，需 refresh_token 续期）',
    steps: ['创建应用获取 client_id/client_secret', '配置回调地址', '店铺授权换 access_token', '用 refresh_token 定时续期'],
  },
  douyin: {
    authorizeUrl: 'https://open.douyin.com/platform/oauth/connect',
    docs: '抖音开放平台（抖店）· 需申请电商类目能力',
    steps: ['创建应用获取 appKey/appSecret', '配置回调白名单', '店铺授权换 access_token/refresh_token', '按 expires_in 定时刷新'],
  },
}

// 生成授权跳转地址（骨架：真实实现需追加签名参数与 state 校验）
export function buildAuthorizeUrl(platform: PlatformId, appKey: string, redirectUri: string, state: string) {
  const guide = OAUTH_GUIDE[platform]
  if (!appKey) {
    return { supported: false, url: null as string | null, note: '请先填写 AppKey / 应用凭据', docs: guide.docs }
  }
  const url = `${guide.authorizeUrl}?client_id=${encodeURIComponent(appKey)}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&state=${encodeURIComponent(state)}`
  return {
    supported: false,   // 待平台权限开通后置 true
    url,
    note: '授权链路已预留：当前未开通平台开放平台权限，回调换取 token 逻辑待实现',
    docs: guide.docs,
    steps: guide.steps,
  }
}

// 回调换取 token（骨架，待权限到位后实现）
export async function handleCallback(db: Db, platform: PlatformId, code: string) {
  const ts = now()
  await logOp(db, {
    username: 'system', action: 'update', targetType: 'platform_auth', targetCode: platform,
    detail: JSON.stringify({ event: 'oauth_callback_received', hasCode: !!code, implemented: false }), createdAt: ts,
  })
  return {
    ok: false,
    implemented: false,
    message: 'OAuth 回调已预留（骨架）：平台权限开通后在此实现 code → access_token 换取与落库',
  }
}

// 读取某平台可用 token（供适配器调用真实 API 时使用，仅服务端）
export async function getAccessToken(db: Db, platform: PlatformId, shopId = ''): Promise<string | null> {
  const rows = await db.select().from(schema.platformAuth)
    .where(eq(schema.platformAuth.platform, platform)).all()
  const row = rows.find(r => (r.shopId || '') === shopId && !!r.accessToken) || rows.find(r => !!r.accessToken)
  return row?.accessToken || null
}

// 刷新即将过期的 token（骨架：真实实现按各平台要求调用刷新接口）
export async function refreshTokenIfNeeded(db: Db, platform: PlatformId, shopId = '') {
  const rows = await db.select().from(schema.platformAuth)
    .where(eq(schema.platformAuth.platform, platform)).all()
  const r = rows.find(x => (x.shopId || '') === shopId && !!x.refreshToken) || rows.find(x => !!x.refreshToken)
  if (!r?.refreshToken || !r.expiresAt) return { refreshed: false, reason: 'no_refresh_token' }
  if (r.expiresAt > now() + 3_600_000) return { refreshed: false, reason: 'not_expiring_soon' }
  // TODO: 按平台调用刷新接口，成功后更新 accessToken / expiresAt / status
  return { refreshed: false, reason: 'not_implemented' }
}
