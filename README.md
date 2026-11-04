# BOX WMS · 仓库管理系统

> 面向中小电商团队的轻量级仓库管理系统：围绕「仓库 → 库位 → 商品 → 库存」核心链路，把入库、出库、配货全程数字化，告别 Excel 和手写单。

![React](https://img.shields.io/badge/-React-61dafb?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/-TypeScript-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/-Vite-646cff?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/-Tailwind%20CSS-38bdf8?logo=tailwindcss&logoColor=white)
![Hono](https://img.shields.io/badge/-Hono-E36002?logo=hono&logoColor=white)
![Cloudflare Pages](https://img.shields.io/badge/Cloudflare%20Pages-在线体验-F38020?logo=cloudflare&logoColor=white)

## ✨ 项目简介

BOX WMS 是一套为电商仓储场景设计的仓库管理系统。系统以库位精确管理为核心，提供从建仓、入库、配货到出库的完整单据化作业流程，出入库完成后库存自动增减，让配货员快速定位货品、完成拣货打包，管理者在数据看板实时掌握库存动态。

- 项目规范：[docs/PROJECT_SPEC.md](docs/PROJECT_SPEC.md)
- 迭代记录：[docs/CHANGELOG.md](docs/CHANGELOG.md)

## 🚀 特性亮点

| 维度 | 说明 |
| --- | --- |
| 仓库与库位管理 | 多仓库维护，库区 / 货架 / 层级三维定位库位 |
| 商品管理 | SKU、条形码、分类、规格、单位维护 |
| 库存管理 | 实时库存查询，按仓库 / 商品筛选，出入库自动增减 |
| 入库管理 | 创建入库单、选择库位，一键完成入库自动加库存 |
| 出库管理 | 创建出库单、库存校验，执行出库自动扣减 |
| 配货工作台 | 待配订单卡片流，配货员定位库位后一键配货 |
| 数据看板 | 仓库 / 商品 / 库存 / 待处理订单核心指标实时总览 |

## 📖 快速开始

```bash
npm install
npm run dev            # 本地开发
npx wrangler pages dev # 本地模拟 Cloudflare 环境
```

> 适用场景：中小电商团队用单据化作业替代 Excel 与手写单，库位精确定位、出入库后库存自动增减。

## 🌐 在线体验

| 入口 | 地址 |
| --- | --- |
| 在线体验 | https://box-wms.pages.dev |
| 源码仓库 | https://github.com/Ri1035/box-wms |

## 🧰 技术栈

- 前端：React 19 · Vite 8 · TypeScript · Tailwind CSS v4
- 后端：Hono（Cloudflare Pages Functions）
- 数据库：Cloudflare D1（SQLite）· Drizzle ORM
- 部署：Cloudflare Pages
- 许可证：私有（© 2026 KOKA）

## 修改记录

> 说明：修改记录仅记录文档维护变更，不计入版本更新。

| 日期 | 修改内容 |
| --- | --- |
| 2026-10-05 | README 精简为项目介绍，补充 topics 标签 |
| 2026-10-05 | README 美化丰富：补充在线体验与参考来源，完善使用说明 |

## 孤儿分支索引

以下分支与本仓库 `main` **无共同祖先**（unrelated histories），项目文件位于分支根目录，历史按原样保留。完整记录见 [MERGE-REPORT.md](MERGE-REPORT.md)。

| 分支 | 来源仓库 | 技术栈 | 验证结果 |
|---|---|---|---|
| `orphan/tag-pricing-calculator-vpro` | tag-pricing-calculator-vpro | 纯静态 HTML/CSS/JS | 通过（静态 200） |
| `orphan/tag-pricing-calculator` | tag-pricing-calculator | 纯静态 HTML/CSS/JS | 通过（静态 200） |
| `orphan/pdd-workbench` | pdd-workbench | 纯前端原型 HTML/CSS/JS | 通过（静态 200，入口 `app/index.html`） |
| `orphan/pdd-sku-monitor` | pdd-sku-monitor | Python + 静态前端 | 通过（静态 200，入口 `static/index.html`） |

```bash
git fetch origin && git checkout orphan/tag-pricing-calculator
```