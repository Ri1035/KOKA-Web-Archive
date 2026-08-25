# CHANGELOG

> 迭代记录与 AI 开发提示词归档。README 仅做项目整体介绍，详细迭代记录统一归档于此。

## v0.4.0 - 个人主页 + 默认数据预置（2026-08-25）

**回退节点**：`02e1682`（commit hash）

### 更新内容

1. **新增「个人主页」页面**
   - 侧边栏新增「个人主页」菜单，置于顶部并设为默认落地页（打开系统即见）
   - 页面内容：问候横幅（按时段问候）、系统统计（部门/小店/货架/吊牌系列数量）
   - 9 个常用功能快捷入口卡片：仓库找货、新增吊牌套、货架管理、部门/小店、总览面板、配货工作台、库存查询、入库管理、出库管理
   - 底部提示：吊牌/部门/小店/货架均在「仓库找货」页面管理，图片上传需启用 R2

2. **预置默认部门/小店数据**
   - 新增 `drizzle/seed_defaults.sql`（幂等，可重复执行）
   - 部门：上面（dept-shangmian）、下面（dept-xiamian）
   - 小店：HC（shop-hc，属「上面」）、QC（shop-qc，属「下面」）
   - 已通过 `wrangler d1 execute --remote --file` 执行到线上 D1

3. **全部保留，增量迭代**
   - 货架可视化、部门-小店-货架架构、图片上传 URL 逻辑、仓管面板菜单结构均未改动

### 变更文件

| 文件 | 变更 |
|------|------|
| `src/pages/PersonalHome.tsx` | 新增个人主页页面 |
| `src/App.tsx` | 侧边栏新增「个人主页」（默认页），版本号 v0.4.0 |
| `drizzle/seed_defaults.sql` | 新增默认数据预置脚本（幂等） |

### 回退方法

```bash
git reset --hard 02e1682   # 回退到本次迭代前
```

---

## v0.3.0 - 部门/小店层级 + 图片上传（2026-08-25）

**回退节点**：`d3d9bd8`（commit hash）

### 更新内容

1. **业务层级改为 部门 → 小店 → 货架**
   - 新增 `departments`（部门）、`shops`（小店）两张表
   - `tag_series` 表新增 `department_id`、`shop_id` 字段，吊牌套归属于某部门下的小店
   - 货架支持多个小店共用（同一货架不同层/槽位可放不同小店吊牌）
   - 表单、搜索、筛选、数据表同步加入部门/小店字段

2. **修复货架 UI 预览显示不全/溢出问题**
   - 卡片改为固定图片区高度 + 内容自适应（不再用 aspect-[3/4] 固定比例导致裁剪）
   - 文字 truncate 防溢出，卡片 hover 显示完整信息 title
   - 吊牌卡片新增部门/小店归属标签行

3. **补上图片导入功能（对象存储，只存 URL）**
   - 配置 Cloudflare R2 存储桶 `box-wms-media`（binding: `MEDIA`）
   - 新增 `POST /api/upload` 上传接口（≤5MB，返回 `/media/<key>` URL）
   - 新增 `functions/media/[[route]].ts` 图片访问路由（带缓存头）
   - 前端表单图片区：真实图片预览 / emoji 占位切换、上传按钮、移除图片按钮
   - `image_url` 字段为空时继续用 emoji 占位，不存二进制大图

4. **部门/小店管理**
   - 新增部门弹窗、新增小店弹窗（小店需选所属部门）
   - 顶部工具栏 + 新增部门/新增小店按钮
   - 部门/小店筛选联动，非本店吊牌灰显

### 变更文件

| 文件 | 变更 |
|------|------|
| `server/db/schema.ts` | 新增 departments、shops 表；tag_series 加 department_id/shop_id |
| `drizzle/0002_deep_george_stacy.sql` | 新迁移（重建 tag_series，因 SQLite 不支持已有表加 NOT NULL 无默认值列） |
| `server/app.ts` | 新增 /api/departments、/api/shops CRUD；tag-series 扩展；新增 /api/upload |
| `functions/media/[[route]].ts` | 新增图片访问路由 |
| `wrangler.toml` | 新增 R2 binding `MEDIA` |
| `src/lib/types.ts` | 新增 Department、Shop；TagSeries 扩展字段 |
| `src/lib/api.ts` | 新增 departments/shops/upload 方法 |
| `src/pages/FindTag.tsx` | UI 修复、部门/小店筛选与表单、图片上传、多店共用 |

### API 新增

- `GET /api/departments` / `POST /api/departments` / `DELETE /api/departments/:id`
- `GET /api/shops?departmentId=` / `POST /api/shops` / `DELETE /api/shops/:id`
- `POST /api/upload`（multipart，字段名 `file`）
- `GET /media/<key>`（R2 图片访问）

### 回退方法

```bash
git reset --hard d3d9bd8   # 回退到本次迭代前
```

### 部署注意

- 部署需要先在 Cloudflare 控制台启用 R2 服务（https://dash.cloudflare.com → R2 对象存储），启用后创建 bucket：`wrangler r2 bucket create box-wms-media`
- 数据库迁移 0002 已应用（tag_series 已重建，原为空表无数据损失）

---

## v0.2.0 - 仓库找货可视化（2026-08-25）

**回退节点**：`e9dc47e`（commit hash）

**版本信息**：BOX WMS 电商仓库管理系统 · v0.2.0

### 更新内容

1. **新增「仓库找货」可视化页面**（与仓管面板平级）
   - 可视化渲染货架布局：货架 × 固定5层（含地面层） × 每层3/4套槽位
   - 吊牌系列卡片展示：系列编码（如 QC001）、业务俗名（如 绿地款）、套张数（1/2/3/4张）
   - 图片占位功能：当前使用 emoji 临时占位，UI 保留图片上传/预览插槽（📷 角标），预留 imageUrl 字段，后续接入真实图片无需改页面结构
   - 搜索能力：按系列编码、业务俗名检索，匹配卡片高亮（琥珀色边框+脉冲动画）并自动滚动定位
   - 新增/编辑吊牌套：录入编码、俗名、套张数、存放货架、层数位置、emoji 占位、预留图片字段；空槽位可直接点击新增；同位置已占用有提示
   - 货架管理：新增货架（A/B/C，每层3或4套）、删除货架、空库时一键创建默认货架

2. **侧边栏导航重构**
   - 原有全部仓管相关页面（总览/仓库/商品/库存/入库/出库/配货）收纳合并到「仓管面板」折叠菜单，默认收起
   - 新增「仓库找货」独立菜单，与仓管面板同一层级
   - 原有页面全部保留、未删除、未修改业务逻辑

3. **数据库新增 2 张表**（Drizzle schema + 迁移 `0001_outgoing_triton.sql`）
   - `racks`：货架主数据（name、capacity 每层套数）
   - `tag_series`：吊牌系列（code、name 俗名、card_count 张数、rack_id、level、slot、emoji 占位、image_url 预留）

### 变更文件

| 文件 | 变更 |
|------|------|
| `server/db/schema.ts` | 新增 racks、tag_series 表 |
| `drizzle/0001_outgoing_triton.sql` | 新迁移 |
| `server/app.ts` | 新增 /api/racks、/api/tag-series CRUD |
| `src/lib/types.ts` | 新增 Rack、TagSeries 类型 |
| `src/lib/api.ts` | 新增 racks/tag-series API 方法 |
| `src/App.tsx` | 侧边栏重构：仓管面板折叠 + 仓库找货入口 |
| `src/pages/FindTag.tsx` | 新增仓库找货页面 |

### API 新增

- `GET /api/racks` / `POST /api/racks` / `DELETE /api/racks/:id`
- `GET /api/tag-series` / `POST /api/tag-series` / `PUT /api/tag-series/:id` / `DELETE /api/tag-series/:id`

### 回退方法

```bash
git reset --hard e9dc47e   # 回退到本次迭代前（需数据库同步回滚可联系管理员）
```

---

## v0.1.0 - 初始版本（2026-08-25）

**回退节点**：`c87b090`

- 项目初始化：React 19 + Vite + Tailwind CSS v4 + Hono + Cloudflare D1 + Drizzle ORM
- 核心功能：仓库/库位/商品 CRUD、库存查询、入库、出库、配货工作台、Dashboard 统计
- 部署：Cloudflare Pages + GitHub

---

## 迭代提示词归档

> 以下为 v0.2.0 迭代的原始需求提示词全文归档，供后续回溯。

【项目信息】 项目：BOX WMS 电商仓库管理系统 当前版本：v0.1.0 技术栈：React19 + Vite + TypeScript + Tailwind CSS v4 + Hono + Cloudflare D1 + Drizzle ORM 环境说明：当前为 GitHub + Cloudflare 测试环境，后期整体迁移商用云服务 规则优先级：用户指令 > 全部默认规范约束 文档规范：README.md仅做项目整体介绍，迭代记录、AI开发提示词统一归档至 /docs/CHANGELOG.md

【本次迭代需求】 现状：现有网站全部功能可用，全部原有页面保留不动。 1、原有全部仓管相关页面，统一收纳合并到同一个菜单目录，菜单名称：**仓管面板**；该菜单设置为点击展开折叠模式，默认收起，现阶段暂时不常用。 2、在侧边导航，和【仓管面板】同一层级，新建独立页面菜单，页面命名：**仓库找货**。 3、开发【仓库找货】可视化页面，业务背景：本仓库存放服装吊牌现货。 业务实体规则： - 仓库由多组货架组成；单个货架固定从上至下一共5层（包含地面层，合计5层） - 货架每一层可以存放3套 或者4套吊牌 - 吊牌是以「套」为单位：一套=一个系列； ✦ 常规一套是2张吊牌； ✦ 少数：单张一套、3张一套、4张一套； - 每个吊牌系列拥有电商编码序列名，例如 QC001、QC002‑1； - 同时存在业务俗名，例：QC001 俗名为「绿地款」； - 实际工作只看编码很难找货，需要可视化货架视图。 页面功能要求： 1. 可视化渲染货架布局，展示货架、5层分层，每层展示对应套数位置； 2. 每一个吊牌系列条目需要展示：系列编码(如QC001)、业务俗名、这套吊牌的张数（1/2/3/4张）； 3. 图片处理：现阶段图片文件体积大不存入数据库，**实现图片预览占位功能**； - 当前先用emoji作为临时占位图； - UI上完整保留图片上传/预览插槽，后续可以直接填入真实图片，不需要改动页面结构； 4. 增加搜索能力：支持按系列编码、业务俗名检索，检索后定位高亮对应货架+层位； 5. 可以新增/编辑吊牌套数据：录入编码、俗名、套张数、选择存放货架、存放层数位置、预留图片字段； 6. UI风格延续项目现有后台极简商务风格，整体适配电脑端； 7. 数据库：新增对应数据表存储吊牌货架位置信息，遵循现有Drizzle写法；无特殊指令尽量向前兼容； 8. 原有全部仓管面板内的旧业务逻辑、页面、接口完整保留，不删除、不修改原有业务能力。

【强制迭代约束】 1. 增量迭代，不删除现有功能，原有全部页面收纳进【仓管面板】折叠菜单； 2. 侧边栏新增【仓库找货】和仓管面板平级； 3. 图片模块只做占位+预留上传预览UI，不做大图存储；临时使用emoji充当预览； 4. 完成后更新 /docs/CHANGELOG.md，归档本整条提示词，记录版本、更新内容、回退节点。

【输出要求】 1. 输出增量修改代码，给出数据表drizzle schema； 2. 给出Git提交信息； 3. 输出本次迭代日志片段，用于写入CHANGELOG.md； 4. 本地可以正常构建，Cloudflare Pages可以正常部署运行。

---

## v0.3.0 迭代提示词归档

> 以下为 v0.3.0 迭代的原始需求提示词全文归档，供后续回溯。

修复仓库找货页面：1、解决货架UI预览显示不全溢出问题；2、补上图片导入功能，保留图片url字段，不存二进制大图，url为空继续用emoji占位；3、业务层级改为部门‑小店‑货架，货架支持多个小店共用；4、表单、搜索、数据表同步加上部门、小店相关字段；原有全部逻辑、仓管面板菜单结构不变，增量迭代。完成更新CHANGELOG归档本条提示词，输出增量代码、drizzle schema、git提交信息。

---

## v0.4.0 迭代提示词归档

> 以下为 v0.4.0 迭代的原始需求提示词全文归档，供后续回溯。

检查仓库然后，迭代仓库找货页面：1.预置默认部门：上面、下面；预置默认小店：HC、QC；2.新增个人主页页面，放入常用功能入口；原有货架、部门‑小店‑货架架构、图片导入url逻辑、仓管面板菜单全部保留，增量迭代。更新CHANGELOG归档本条提示词，输出增量代码、schema、git提交信息。
