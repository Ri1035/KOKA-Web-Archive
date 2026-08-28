// 抖音电商（抖店开放平台）适配器 — v4.0 电商库存同步
import type { PlatformAdapter } from './index'
import type { PlatformConfig, PlatformInventoryItem } from './types'

function mockQty(code: string) {
  let h = 0
  for (const ch of code) h = (h * 31 + ch.charCodeAt(0)) % 997
  return (h * 13 + 9) % 60   // 与淘宝/拼多多 mock 错开
}

export const douyinAdapter: PlatformAdapter = {
  platform: 'douyin',
  name: '抖音',

  async fetchInventory(cfg: PlatformConfig, ctx): Promise<PlatformInventoryItem[]> {
    // 真实对接：抖店开放平台需 app_key/app_secret + 签名（sha256）+ 授权 access_token
    // 参考接口：product.skuStock（SKU 库存查询/更新）
    if (!cfg.appKey || !cfg.appSecret) {
      const tags = ctx?.tags || []
      return tags.map(t => {
        const platformCode = t.platformCode || t.code
        const qty = mockQty(platformCode)
        return { platformCode, qty, status: qty > 0 ? 'in_stock' : 'out_of_stock' }
      })
    }
    // TODO: 调用抖店开放平台库存接口
    throw new Error('抖音真实 API 接入待配置（app_key/app_secret）')
  },

  async pushInventory(cfg: PlatformConfig, platformCode: string, qty: number) {
    if (!cfg.appKey || !cfg.appSecret) return // mock 模式静默成功
    // TODO: 调用抖店 SKU 库存更新 API
  },
}
