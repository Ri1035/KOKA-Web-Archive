// D1 全量导出脚本（备份）
// 用法：npm run db:export  → 导出到 backup/box-wms-backup-<日期>.sql
import { execSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'

const date = new Date().toISOString().slice(0, 10)
mkdirSync('backup', { recursive: true })
const file = `backup/box-wms-backup-${date}.sql`
const cmd = `wrangler d1 export box-wms-db --remote --output ${file}`
console.log(`执行: ${cmd}`)
execSync(cmd, { stdio: 'inherit' })
console.log(`✅ 已导出到 ${file}`)
