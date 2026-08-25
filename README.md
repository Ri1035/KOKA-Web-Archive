# 📦 BOX WMS - 仓库管理系统

> 面向中小电商团队的轻量级仓库管理系统，让配货员告别 Excel 表格和手写单，从入库到出库全程数字化。

**线上地址：** https://box-wms.pages.dev

**项目规范：** [docs/PROJECT_SPEC.md](docs/PROJECT_SPEC.md)

**迭代记录：** [docs/CHANGELOG.md](docs/CHANGELOG.md)

## 项目简介

BOX WMS 是一套专为电商仓储场景设计的仓库管理系统。系统围绕「仓库 → 库位 → 商品 → 库存」的核心链路，提供入库、出库、配货的完整作业流程，帮助配货员快速定位货品、完成拣货打包，让管理者实时掌握库存动态。

### 核心价值

- **库位精确管理**：库区/货架/层级三维定位，货品在哪儿一目了然
- **出入库全程跟踪**：单据化作业，每一步都有记录可追溯
- **库存自动增减**：完成入库/出库自动更新库存，杜绝账实不符
- **配货工作台**：专为配货员设计的待办卡片流，扫码即配
- **数据总览**：Dashboard 实时呈现仓库经营核心指标

## 功能特性

| 模块 | 功能 |
|------|------|
| 仓库管理 | 多仓库维护、仓库编码、地址信息 |
| 库位管理 | 库区/货架/层级定位、库位容量 |
| 商品管理 | SKU、条形码、分类、规格、单位 |
| 库存管理 | 实时库存查询、按仓库/商品筛选 |
| 入库管理 | 入库单创建、一键完成入库自动加库存 |
| 出库管理 | 出库单创建、库存校验、执行出库自动扣减 |
| 配货工作台 | 待配货订单卡片流、一键执行配货 |
| 数据看板 | 仓库/商品/库存/待处理订单统计 |

## 技术栈

| 层 | 技术 |
|----|------|
| 前端 | React 19 · Vite 8 · TypeScript · Tailwind CSS v4 |
| 后端 | Hono（Cloudflare Pages Functions） |
| 数据库 | Cloudflare D1 (SQLite) · Drizzle ORM |
| 部署 | Cloudflare Pages · wrangler CLI |
| 版本控制 | Git · GitHub |

## 快速开始

```bash
# 1. 安装依赖
npm install

# 2. 本地开发
npm run dev

# 3. 本地模拟 Cloudflare 环境（含 D1）
npx wrangler pages dev
```

### 数据库迁移

```bash
# 生成迁移文件（修改 schema 后执行）
npm run db:generate

# 应用到本地数据库
npm run db:migrate:local

# 应用到线上数据库
npm run db:migrate:remote
```

### 部署到 Cloudflare

```bash
# 构建并部署
npm run deploy
```

## 项目结构

```
├── src/                  # 前端
│   ├── components/       # 布局组件
│   ├── pages/            # 页面（仓库/库位/商品/库存/出入库/配货）
│   ├── lib/              # API 客户端、类型定义
│   ├── App.tsx           # 主应用
│   └── main.tsx          # 入口
├── server/               # 后端
│   ├── db/
│   │   ├── schema.ts     # Drizzle 数据表定义
│   │   └── index.ts      # 数据库连接
│   └── app.ts            # Hono API 路由
├── functions/            # Cloudflare Pages Functions
│   └── api/[[route]].ts  # API 入口（catch-all）
├── drizzle/              # 数据库迁移文件
├── wrangler.toml         # Cloudflare 配置
└── vite.config.ts        # Vite 配置
```

## 数据库设计

6 张核心表：

- **warehouses** - 仓库
- **locations** - 库位（所属仓库，库区/货架/层级）
- **products** - 商品（SKU、条码、分类）
- **inventory** - 库存（商品 × 库位，数量/批次/状态）
- **inbound_orders** - 入库单
- **outbound_orders** - 出库单

## 使用流程

1. **建仓**：创建仓库 → 划分库位（库区/货架/层级）
2. **建品**：录入商品（SKU、条码）
3. **入库**：创建入库单 → 选择库位 → 完成入库自动加库存
4. **配货**：配货员在工作台领取待配订单 → 定位库位 → 执行配货自动扣库存
5. **出库**：创建出库单 → 校验库存 → 执行出库

## 路线图

- [ ] 用户登录与角色权限（管理员 / 配货员）
- [ ] 库位可视化地图
- [ ] 库存预警（低库存提醒）
- [ ] 电商平台对接（订单自动同步、库存实时同步）
- [ ] 打印配货单 / 快递面单
- [ ] 数据报表（出入库流水、库存周转）

## License

Private - © 2026 KOKA
