# MEMORY.md - 项目长期记忆

## 项目信息

- **项目名称**：BOX WMS - 仓库管理系统
- **用户**：KOKA（GitHub 用户名：Ri1035）
- **产品定位**：中小电商仓库管理系统，面向配货员的工作流工具
- **阶段规划**：
  - 第一阶段（已完成）：仓库建设、库存管理、入库/出库、配货工作台
  - 第二阶段（待开发）：对接电商平台（订单同步、库存实时同步）

## 技术栈约定

- 前端：React 19 + Vite + TypeScript + Tailwind CSS v4
- 后端：Hono（Cloudflare Pages Functions，catch-all `[[route]]`）
- 数据库：Cloudflare D1 (SQLite) + Drizzle ORM
- 数据库绑定名：`DB`（wrangler.toml 中 [[d1_databases]]）
- 部署：Cloudflare Pages（`wrangler pages deploy dist --project-name box-wms`）
- 迁移：`npx drizzle-kit generate` → `wrangler d1 migrations apply box-wms-db --remote`

## 关键地址

- GitHub: https://github.com/Ri1035/box-wms
- 线上: https://box-wms.pages.dev
- CF 账户: koka2996978242@outlook.com (Account ID: f1b789793774805c136bd7dfc86febd4)

## 开发注意事项

- WorkBuddy 沙箱中 `vite build` 清空 dist 会失败，需先 `rm -rf dist` 或用 dangerouslyDisableSandbox
- npm install 的 safe-delete 警告可忽略（不影响安装结果）
- 数据模型：warehouses / locations / products / inventory / inbound_orders / outbound_orders
