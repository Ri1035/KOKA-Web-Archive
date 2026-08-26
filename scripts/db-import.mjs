// D1 全量导入/恢复脚本
// 用法：npm run db:import -- <sql文件路径>
import { execSync } from 'node:child_process'
import { existsSync } from 'node:fs'

const file = process.argv[2]
if (!file || !existsSync(file)) {
  console.error('❌ 请指定要导入的 SQL 文件路径，如：npm run db:import -- backup/box-wms-backup-2026-08-26.sql')
  process.exit(1)
}
const cmd = `wrangler d1 execute box-wms-db --remote --file ${file}`
console.log(`执行: ${cmd}`)
execSync(cmd, { stdio: 'inherit' })
console.log(`✅ 已导入 ${file}`)
