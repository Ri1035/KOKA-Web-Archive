import { operationLogs } from './schema'
import type { DrizzleD1Database } from 'drizzle-orm/d1'
import * as schema from './schema'

export type Db = DrizzleD1Database<typeof schema>

export function genId() {
  return crypto.randomUUID()
}

export function now() {
  return Date.now()
}

export interface LogEntry {
  userId?: string | null
  username: string
  action: string
  targetType: string
  targetId?: string | null
  targetCode?: string | null
  detail?: string | null
  createdAt?: number
}

// 记录操作日志（日志写入不阻断主流程）
export async function logOp(db: Db, entry: LogEntry) {
  try {
    await db.insert(operationLogs).values({
      id: genId(),
      userId: entry.userId || null,
      username: entry.username || 'system',
      action: entry.action,
      targetType: entry.targetType,
      targetId: entry.targetId || null,
      targetCode: entry.targetCode || null,
      detail: entry.detail || null,
      createdAt: entry.createdAt || now(),
    })
  } catch { /* 日志失败不影响主流程 */ }
}
