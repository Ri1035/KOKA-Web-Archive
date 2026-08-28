// 电商平台适配器注册表（v4.0）
// 新增平台：实现 PlatformAdapter 接口 + registerAdapter() 注册一行即可
import type { PlatformConfig, PlatformInventoryItem, PlatformId } from './types'
import { taobaoAdapter } from './taobao'
import { pddAdapter } from './pdd'
import { douyinAdapter } from './douyin'

export interface PlatformAdapter {
  platform: PlatformId
  name: string
  // 拉取平台库存（ctx.tags 为系统吊牌快照，供 mock 模式生成可匹配的伪数据）
  fetchInventory(cfg: PlatformConfig, ctx?: { tags?: { code: string; platformCode: string | null; stock: number }[] }): Promise<PlatformInventoryItem[]>
  // 推送单条库存到平台
  pushInventory(cfg: PlatformConfig, platformCode: string, qty: number): Promise<void>
}

const registry = new Map<string, PlatformAdapter>()

export function registerAdapter(adapter: PlatformAdapter) {
  registry.set(adapter.platform, adapter)
}

export function getAdapter(platform: string): PlatformAdapter | null {
  return registry.get(platform) || null
}

export function listAdapters(): PlatformAdapter[] {
  return [...registry.values()]
}

// 注册三大平台
registerAdapter(taobaoAdapter)
registerAdapter(pddAdapter)
registerAdapter(douyinAdapter)
