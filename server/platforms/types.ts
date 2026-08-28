// 电商平台类型与配置（v4.0 电商库存同步）
export type PlatformId = 'taobao' | 'pdd' | 'douyin'

export interface PlatformConfig {
  platform: PlatformId
  enabled: boolean
  name: string
  appKey: string
  appSecret: string
  lastSyncAt: number | null
}

// 平台库存条目（适配器拉取结果）
export interface PlatformInventoryItem {
  platformCode: string
  qty: number
  status: string // in_stock / out_of_stock / unknown
}

// 同步差异条目（fetch 后返回，不落库）
export interface SyncDiffItem {
  tagId: string
  code: string
  name: string
  platformCode: string
  platformQty: number
  platformStatus: string
  localStock: number
  diff: number
  matchType: 'platformCode' | 'code' | 'unmatched'
}
