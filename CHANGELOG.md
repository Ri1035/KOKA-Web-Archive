# Changelog

本项目采用语义化版本（SemVer）。

## [2.5.0] - 2026-11-05
### 变更
- **展示结构改为三段**：`已上线` → `GitHub 仓库` → `Gitee 项目`，段内保持原有顺序；空段不渲染
- 分组标题显示段内条数（如「已上线 · 12」），分页时按当前页所在段重复表头
- 顶部统计口径与三段对齐：全部作品 / 已上线 / GitHub 仓库 / Gitee 项目
- 每张卡片新增部署状态徽章（已上线 / 仅源码）；已上线卡片主按钮直达线上地址，源码卡片主按钮跳仓库页
- 来源筛选（全部来源 / GitHub / Gitee）与三段结构兼容，筛选 Gitee 时不会出现空的已上线段

## [2.4.0] - 2026-11-05
### 新增
- **Gitee 数据源**：`scripts/gitee.mjs` 拉取 Gitee 公开项目（令牌只读环境变量 `GITEE_TOKEN`，不落盘），合并进 entries；`refresh.mjs` 自动串联
- **来源分组展示**：作品网格按 GitHub / Gitee 分组并显示条数，新增「全部来源 / GitHub / Gitee」来源筛选
- **Gitee 标识**：Gitee 卡片使用 Gitee 品牌图标、来源徽章与「前往 Gitee」直达按钮；私有仓库标注「私有」徽章
- 收录 Gitee 的 9 个公开项目（KOKA-MKEditor、koka-rolls、ModelLite、RiNote、CDzip、webico-skills、chaldea-splash 等）

### 变更
- **GitHub 条目对齐真实状态**：移除 19 个已删除仓库，补上 Playtest、caj2pdf、koka-eraser，共 20 条（15 公开 + 5 私有）
- **探活容错**：`detect.mjs` 遇到 DNS 解析失败/超时不再中断整批检测
- 清理 `assets/icons/manifest.json` 中已删除仓库的图标映射

## [2.3.0] - 2026-10-21
### 新增
- **站点图标静态化**：`scripts/favicons.mjs` 抓取每个已部署站点的真实 favicon（HTML 解析 link 图标 → 魔数校验拒绝伪图片 → Google s2 兜底 → 糖果色首字头像最终兜底），存为 `assets/icons/` 静态资源 + `manifest.json`
- **卡片真实图标**：作品卡片优先显示各站点真实图标，加载失败自动回退通用 SVG 图标
- **一键同步集成**：`refresh.mjs` 现在依次执行 detect → build → favicons
- 收录新仓库：koka-paper-pipeline、WordFloat（36 条：22 部署 / 14 源码）

## [2.2.0] - 2026-10-14
### 变更
- **整站换肤 · KOKA 奶油糖果主题（默认）**：奶油底色 + 糖果色系 + 巧克力棕文字 + 大圆角，风格复用自 Ri1035/koka-family-website
- **素材复用**：KOKA 家族 8 位成员公仔 SVG（`assets/koka-family.json`）与品牌图标（`assets/koka-logo.svg`，站点头像/favicon）
- **Hero 发光登场**：KOKA 公仔 + 渐变光晕 + 漂浮糖果粒子 + 顶部糖果渐变进度发丝线
- **可读性优先**：主按钮采用糖果粉底 + 巧克力深字（对比度优于白字粉底）
- 旧「趣味插画」主题保留，可随时切回；尊重系统"减少动态效果"设置

## [2.1.0] - 2026-09-22
### 变更
- **首页重构**：首页只保留 Hero、统计条与搜索框，作品卡片全部移到独立列表页 `works.html` 分页展示
- **性能优化**：预览弹窗改为二次确认加载 iframe（不自动加载重型站点，明显缓解卡顿）
- **多端适配**：新增平板/手机/超小屏断点、Safe Area、触屏 active 反馈、降级动效
- **防爬保护**：`robots.txt` + `_headers`（X-Robots-Tag: noindex）+ 页面 noindex meta，阻止搜索引擎收录
- **简化开发者主页**：移除"版本记录/变更"与"运行日志"区块（日志只保留在 GitHub 仓库）

## [2.0.0] - 2026-09-22
### 新增
- **网页管理端**：顶栏「管理」，输入密钥即可在浏览器录入/编辑/删除/发布作品，保存时自动探活判定部署状态
- **Cloudflare D1 后端（已上线）**：独立 Worker API（分页 CRUD + 管理鉴权 `ADMIN_KEY` + 发布自动检测 + `_verify` 自检端点）
- **分页浏览**：作品按每页 9 条分页展示，含页码导航
- **前端数据适配器**：优先请求 D1 API，失败自动回退本地 `data/projects.json`
- **真实数据接入**：预填 Ri1035 的 12 个真实作品（8 已部署 + 4 仅源码）到 D1 与本地数据

### 变更
- 数据来源由「构建时快照」升级为「云端 D1 为主、本地 JSON 兜底」

## [1.1.0] - 2026-09-22
### 新增
- 手动录入模式：由用户填写 GitHub 仓库链接、Cloudflare 链接、描述，进入 `data/entries.json`
- 部署自动检测脚本 `scripts/detect.mjs`：对 CF 链接探活，自动判定 `deployed` / `source`
- 卡片区分展示：**有部署 → 内嵌预览**，**无部署 → 显示 GitHub 图标并跳转仓库**
- 统一品牌图标（透明底 SVG logo）作为站点头像与 favicon
- 版本管理：`VERSION`、`package.json`、`.gitignore`、git init
- 日志机制：`scripts/log.mjs`，运行记录写入 `logs/`
- 后端地基：Cloudflare D1 worker（CRUD API + schema），为后续服务预留

### 变更
- 数据模型重心从「自动抓取多账号仓库」转向「手动维护 + 自动检测」

## [1.0.0] - 2026-09-22
- 初始版本：趣味插画主题静态展示站、主题切换系统、多账号同步脚本原型