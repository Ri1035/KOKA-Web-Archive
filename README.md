# BOX WMS · 仓库管理系统

> 面向中小电商团队的轻量级仓库管理系统：围绕「仓库 → 库位 → 商品 → 库存」核心链路，把入库、出库、配货全程数字化，告别 Excel 和手写单。

## 项目简介

BOX WMS 是一套为电商仓储场景设计的仓库管理系统。系统以库位精确管理为核心，提供从建仓、入库、配货到出库的完整单据化作业流程，出入库完成后库存自动增减，让配货员快速定位货品、完成拣货打包，管理者在数据看板实时掌握库存动态。

- 项目规范：[docs/PROJECT_SPEC.md](docs/PROJECT_SPEC.md)
- 迭代记录：[docs/CHANGELOG.md](docs/CHANGELOG.md)

## 主要功能

- 仓库与库位管理：多仓库维护，库区/货架/层级三维定位库位
- 商品管理：SKU、条形码、分类、规格、单位维护
- 库存管理：实时库存查询，按仓库/商品筛选，出入库自动增减
- 入库管理：创建入库单、选择库位，一键完成入库自动加库存
- 出库管理：创建出库单、库存校验，执行出库自动扣减
- 配货工作台：待配订单卡片流，配货员定位库位后一键配货
- 数据看板：仓库/商品/库存/待处理订单核心指标实时总览

## 快速开始

```bash
npm install
npm run dev            # 本地开发
npx wrangler pages dev # 本地模拟 Cloudflare 环境（含 D1）
```

## 技术栈

- 前端：React 19 · Vite 8 · TypeScript · Tailwind CSS v4
- 后端：Hono（Cloudflare Pages Functions）
- 数据库：Cloudflare D1（SQLite）· Drizzle ORM
- 部署：Cloudflare Pages
- 许可证：私有（© 2026 KOKA）

## 部署 / 演示地址

https://box-wms.pages.dev

## 修改记录

> 说明：修改记录仅记录文档维护变更，不计入版本更新。

| 日期 | 修改内容 |
| --- | --- |
| 2026-10-05 | README 精简为项目介绍，补充 topics 标签 |
