// 拼多多（拼多多开放平台）适配器 — v4.0 电商库存同步
import type { PlatformAdapter } from './index'
import type { PlatformConfig, PlatformInventoryItem } from './types'

function mockQty(code: string) {
  let h = 0
  for (const ch of code) h = (h * 31 + ch.charCodeAt(0)) % 997
  return (h * 7 + 5) % 60   // 与淘宝 mock 错开，产生不同差异
}

export const pddAdapter: PlatformAdapter = {
  platform: 'pdd',
  name: '拼多多',

  async fetchInventory(cfg: PlatformConfig, ctx): Promise<PlatformInventoryItem[]> {
    // 真实对接：拼多多开放平台需 client_id/client_secret + 签名（md5）
    // 参考接口：pdd.goods.quantity.update（商品库存更新）、库存查询相关接口
    if (!cfg.appKey || !cfg.appSecret) {
      const tags = ctx?.tags || []
      return tags.map(t => {
        const platformCode = t.platformCode || t.code
        const qty = mockQty(platformCode)
        return { platformCode, qty, status: qty > 0 ? 'in_stock' : 'out_of_stock' }
      })
    }
    // TODO: 调用拼多多开放平台库存接口
    throw new Error('拼多多真实 API 接入待配置（client_id/client_secret）')
  },

  async pushInventory(cfg: PlatformConfig, platformCode: string, qty: number) {
    if (!cfg.appKey || !cfg.appSecret) return // mock 模式静默成功
    // TODO: 调用拼多多库存更新 API
  },
}
