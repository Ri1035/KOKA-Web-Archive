# BOX WMS 项目规范

> 本文档定义 BOX 仓库管理系统的项目规范、架构约定与开发标准。所有开发者与 AI 协作时均需遵循。

## 1. 项目概述

- **项目名称**：BOX WMS - 仓库管理系统
- **线上地址**：https://box-wms.pages.dev
- **GitHub**：https://github.com/Ri1035/box-wms（私有）
- **定位**：面向中小电商团队的轻量级仓库管理系统，覆盖入库、出库、配货全流程
- **目标用户**：仓库管理员、配货员

## 2. 产品目标

### 2.1 核心价值

1. 库位精确管理：库区/货架/层级三维定位
2. 出入库全程跟踪：单据化作业，全程可追溯
3. 库存自动增减：完成出入库自动更新库存，杜绝账实不符
4. 配货工作台：专为配货员设计的待办卡片流
5. 数据总览：Dashboard 实时呈现经营核心指标

### 2.2 阶段规划

| 阶段 | 内容 | 状态 |
|------|------|------|
| 第一阶段 | 仓库建设（仓库/库位/商品/库存/出入库/配货） | ✅ 已完成上线 |
| 第二阶段 | 电商平台对接（订单自动同步、库存实时同步） | ⏳ 规划中 |
| 第三阶段 | 数字化升级（权限、报表、预警、可视化） | ⏳ 规划中 |

## 3. 用户角色（规划）

| 角色 | 权限范围 |
|------|----------|
| 管理员 | 全部功能：仓库/库位/商品/库存/单据管理、报表、用户管理 |
| 配货员 | 配货工作台、库存查询、出入库执行（受控） |

> ⏳ 当前版本尚未实现登录与角色权限，所有人以管理员权限访问。

## 4. 功能范围

### 4.1 已上线功能

| 模块 | 功能 |
|------|------|
| 仓库管理 | 多仓库维护、仓库编码、地址 |
| 库位管理 | 库区/货架/层级定位、库位容量 |
| 商品管理 | SKU、条形码、分类、规格、单位 |
| 库存管理 | 实时库存查询、按仓库/商品筛选 |
| 入库管理 | 入库单创建、一键完成入库自动加库存 |
| 出库管理 | 出库单创建、库存校验、执行出库自动扣减 |
| 配货工作台 | 待配货订单卡片流、一键执行配货 |
| 数据看板 | 仓库/商品/库存/待处理订单统计 |
| 仓库找货 | 吊牌货架可视化（5层×槽位）、系列编码/俗名检索高亮、吊牌套增改 |

### 4.2 规划中功能

| 功能 | 说明 | 优先级 |
|------|------|--------|
| 用户登录与角色权限 | 管理员/配货员分流，操作留痕 | 高 |
| 库存预警 | 低库存提醒、安全库存阈值 | 高 |
| 出入库流水报表 | 出入库历史记录、库存变动追踪 | 中 |
| 库位可视化地图 | 仓库平面图，库位状态一目了然 | 中 |
| 打印配货单/快递面单 | 订单打印支持 | 中 |
| 电商平台对接 | 订单自动同步、库存实时同步（淘宝/抖音/拼多多等） | 高 |

## 5. 技术栈规范

| 层 | 技术 | 说明 |
|----|------|------|
| 前端 | React 19 + Vite 8 + TypeScript | SPA |
| 样式 | Tailwind CSS v4 | @tailwindcss/vite 插件 |
| 后端 | Hono | 运行于 Cloudflare Pages Functions |
| 数据库 | Cloudflare D1 (SQLite) | 绑定名 `DB` |
| ORM | Drizzle ORM | schema 定义于 `server/db/schema.ts` |
| 部署 | Cloudflare Pages + wrangler | 构建产物 `dist/` |
| 版本控制 | Git + GitHub | 主分支 `main` |

## 6. 代码结构规范

```
├── src/                  # 前端
│   ├── components/       # 布局/通用组件
│   ├── pages/            # 页面（与导航一一对应）
│   ├── lib/              # API 客户端、类型定义
│   ├── App.tsx           # 主应用（页面路由）
│   └── main.tsx          # 入口
├── server/               # 后端
│   ├── db/
│   │   ├── schema.ts     # Drizzle 数据表定义（唯一事实源）
│   │   └── index.ts      # 数据库连接
│   └── app.ts            # Hono API（所有 /api/* 路由）
├── functions/            # Cloudflare Pages Functions
│   └── api/[[route]].ts  # API 入口（catch-all，转发给 Hono）
├── docs/                 # 项目文档
├── drizzle/              # 数据库迁移文件
├── wrangler.toml         # Cloudflare 配置（D1 binding）
└── vite.config.ts        # Vite 配置
```

## 7. 数据库规范

当前 6 张表，全部定义于 `server/db/schema.ts`：

| 表 | 用途 | 关键字段 |
|----|------|----------|
| warehouses | 仓库 | id, name, code(唯一), address |
| locations | 库位 | id, warehouse_id, code, zone, shelf, level, capacity |
| products | 商品 | id, sku(唯一), name, barcode, category, unit, spec |
| inventory | 库存 | id, product_id, location_id, warehouse_id, quantity, batch_no, status |
| inbound_orders | 入库单 | id, order_no(唯一), warehouse_id, product_id, quantity, location_id, status |
| outbound_orders | 出库单 | id, order_no(唯一), warehouse_id, product_id, quantity, location_id, status |
| racks | 吊牌货架 | id, name(唯一), capacity(每层套数) |
| tag_series | 吊牌系列 | id, code(唯一), name(俗名), card_count, rack_id, level, slot, emoji, image_url |

### 规范

- 主键统一使用 `crypto.randomUUID()` 生成的 UUID
- 时间戳使用 Unix 毫秒（`Date.now()`），字段为 `created_at` / `updated_at`
- 状态字段：`status`，入库/出库单为 `pending` / `completed`（出库另有 `picking` 预留）
- 库存变动必须走 `updateInventory` 辅助函数，保持事务性

## 8. API 规范

- 前缀：`/api`
- 资源命名：小写复数（`/api/warehouses`、`/api/locations`、`/api/products`、`/api/inventory`、`/api/inbound`、`/api/outbound`、`/api/stats`）
- REST 风格：GET 查询 / POST 创建 / PUT 更新 / DELETE 删除
- 错误返回：`{ "error": "message" }`，配 HTTP 状态码（400/404）
- 成功创建：HTTP 201
- 所有路由定义在 `server/app.ts`，前端通过 `src/lib/api.ts` 统一封装调用

## 9. 开发流程规范

```bash
# 1. 拉取最新代码
git pull origin main

# 2. 安装依赖（新增依赖时）
npm install

# 3. 本地开发
npm run dev                  # 前端热更新（Vite）

# 4. 本地模拟 CF 环境（含 D1 本地库）
npx wrangler pages dev       # 本地启动，含 Functions + D1

# 5. 修改数据库 schema 后
npm run db:generate          # drizzle-kit 生成迁移
npm run db:migrate:local     # 应用到本地 D1
npm run db:migrate:remote    # 应用到线上 D1
```

### 提交规范

- 提交信息用中文或英文简洁描述：`feat: xxx` / `fix: xxx` / `docs: xxx` / `chore: xxx`
- 功能开发完成后再提交，不提交半成品

## 10. 部署规范

```bash
# 构建 + 部署（生产环境）
npm run deploy
```

- 部署命令 = `vite build` + `wrangler pages deploy dist --project-name box-wms`
- Pages 项目名：`box-wms`，生产分支：`main`
- D1 数据库：`box-wms-db`，绑定名 `DB`
- ⚠️ 注意：Windows 沙箱环境下 `vite build` 清空 `dist/` 会失败，需先 `rm -rf dist` 或关闭沙箱

## 11. 环境与凭证

- Cloudflare API token：每次命令通过环境变量 `CLOUDFLARE_API_TOKEN` 传入
- GitHub 凭证：存放在本地 git remote URL
- **禁止**将 token / 密钥写入仓库文件（`.dev.vars` 已 gitignore）

## 12. 路线图（Roadmap）

- [ ] 用户登录与角色权限（管理员 / 配货员）
- [ ] 库存预警（低库存提醒、安全库存阈值）
- [ ] 出入库流水报表
- [ ] 库位可视化地图
- [ ] 打印配货单 / 快递面单
- [ ] 电商平台对接（订单自动同步、库存实时同步）
- [ ] 数据报表（出入库流水、库存周转）

---

*规范版本：v0.2 · 更新日期：2026-08-25*
