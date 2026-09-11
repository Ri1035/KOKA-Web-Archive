// 淘宝（Taobao TOP）适配器 — v4.0 电商库存同步
import type { PlatformAdapter, PlatformOrderItem } from './index'
import type { PlatformConfig, PlatformInventoryItem } from './types'

// 确定性伪库存（演示用，保证同一编码结果稳定且与本地库存多产生差异）
function mockQty(code: string) {
  let h = 0
  for (const ch of code) h = (h * 31 + ch.charCodeAt(0)) % 997
  return h % 60
}

export const taobaoAdapter: PlatformAdapter = {
  platform: 'taobao',
  name: '淘宝',

  async fetchInventory(cfg: PlatformConfig, ctx): Promise<PlatformInventoryItem[]> {
    // 真实对接（未配置密钥时走 mock 演示全链路）：
    // 淘宝开放平台（TOP）需 appKey/appSecret + MD5 签名 + OAuth access_token
    // 参考接口：taobao.inventory.query（库存查询），请求格式 https://eco.taobao.com/router/rest?method=...
    if (!cfg.appKey || !cfg.appSecret) {
      const tags = ctx?.tags || []
      return tags.map(t => {
        const platformCode = t.platformCode || t.code
        const qty = mockQty(platformCode)
        return { platformCode, qty, status: qty > 0 ? 'in_stock' : 'out_of_stock' }
      })
    }
    // TODO: 调用淘宝库存查询 API（需在开放平台配置授权并换取 access_token）
    throw new Error('淘宝真实 API 接入待配置（appKey/appSecret + OAuth）')
  },

  async pushInventory(cfg: PlatformConfig, platformCode: string, qty: number) {
    if (!cfg.appKey || !cfg.appSecret) return // mock 模式静默成功
    // TODO: 调用淘宝库存更新 API（按 platformCode 推送 qty）
  },

  // v4.3 拉取待发货订单（真实实现需 taobao.trades.sold.get 等订单接口权限）
  async fetchOrders(cfg: PlatformConfig, ctx): Promise<PlatformOrderItem[]> {
    if (!cfg.appKey || !cfg.appSecret) {
      // 演示模式：基于系统现有 SKU 生成 1 个模拟订单，用于验证「收单 → FIFO 分配 → 扣库存 → 推送平台」全链路
      const skus = ctx?.skus || []
      if (!skus.length) return []
      const sku = skus[Math.floor(Math.random() * skus.length)]
      const seq = String(Date.now()).slice(-9)
      return [{
        platformOrderNo: `MOCK-TB-${seq}`,
        buyerNick: '演示买家',
        buyerRemark: '演示订单（未配置平台密钥时生成）',
        payAmount: 99.9,
        paidAt: Date.now(),
        items: [{ sku, title: '演示商品', qty: 1 }],
      }]
    }
    // TODO: 调用淘宝订单查询接口（需订单类接口权限 + access_token）
    throw new Error('淘宝真实订单拉取待平台权限开通后实现')
  },
}
