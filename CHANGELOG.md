# 更新日志

版本号采用 `v主.次`、逢 10 进 1（见 AGENTS.md）。

## v2.0 — 2026-10-09（其他·收官，全量完成）

### 新增
- 收录其他组 4 个组件：Affix、App、BorderBeam（实验组件）、ConfigProvider
- 新增第三方依赖 `@ant-design/cssinjs`

### 里程碑
- 全量 72 个有效组件收录完成（官方 74 个 Components 目录中剔除总览 `overview` 与内部 `_util`）
- 累计可交互演示 848 个、溯源文件 2286 个；自 v1.0 起共 10 个版本（v1.0→v2.0，逢 10 进 1）

### 验证
- 构建零警告；4 个组件详情页实测全部渲染、0 错误卡片、0 空预览、控制台干净
- 整站回归：首页 72 个组件入口齐全；跨版本抽查 Button（v1.0）、Select、Form 全部正常，确认懒加载、分包与 CJS shim 等架构改动未影响早期组件

## v1.9 — 2026-10-09（反馈）

### 新增
- 收录反馈组 11 个组件：Alert、Drawer、Message、Modal、Notification、Popconfirm、Progress、Result、Skeleton、Spin、Watermark
- 新增第三方依赖 `react-draggable`、`react-fast-marquee`

### 修复 / 性能
- 修复 Alert「轮播的公告」演示的 React #130：`react-fast-marquee` 默认导出互操作得到对象，通过 CJS 默认导出归一化 shim 处理；Modal 使用的 `react-draggable` 实测无此问题
- 将随收录增长被大量懒加载 chunk 共享的 antd 运行时核心固定为独立 `antd-core` 块，index 由约 531kB 降至约 409kB（antd-core 约 471kB），保持构建零警告

### 收录统计
- 组件累计 68 个；新增常规演示 119 个，累计可交互演示 829 个、溯源文件 2230 个

### 验证
- 构建零警告；11 个组件详情页逐一实测全部渲染、0 错误卡片、0 空预览、控制台干净（含命令式 Message/Notification 与浮层 Modal/Drawer/Popconfirm）

## v1.8 — 2026-10-09（数据展示·下）

### 新增
- 收录数据展示组后 10 个组件：Popover、QRCode、Segmented、Statistic、Table、Tag、Timeline、Tooltip、Tour、Tree
- 新增第三方依赖 `motion`、`react-countup`、`react-highlight-words`（开发依赖 `@types/node`、`@types/react-highlight-words`）

### 修复 / 健壮性
- 新增 `DemoErrorBoundary`：单个官方演示渲染抛错时只在该卡片内提示，不再冒泡导致整页白屏，并在控制台保留原始错误堆栈
- 修复 Statistic「动画数字」演示的 React #130：`react-countup` 为未标记 `__esModule` 的 CJS，默认导入被解析成对象；通过仅 Vite 生效的别名 shim（`src/.dumi/vendor/react-countup.tsx`）归一化默认导出，TypeScript 仍用包自带类型，且不改动官方 demo
- `SemanticPreviewInjectionProps` 增加 `classNames`，覆盖 Timeline 语义演示

### 收录统计
- 组件累计 57 个；新增常规演示 131 个，累计可交互演示 710 个、溯源文件 1923 个

### 验证
- 构建零警告；10 个组件详情页逐一实测全部渲染、0 错误卡片、0 空预览、控制台干净（含重组件 Table 42 个演示）

## v1.7 — 2026-10-09（数据展示·上）

### 新增
- 收录数据展示组前 11 个组件：Avatar、Badge、Calendar、Card、Carousel、Collapse、Descriptions、Empty、Image、List、Listy（实验组件）
- 新增第三方依赖 `lunar-typescript`、`@rc-component/image`、`@rc-component/util`、`@rc-component/virtual-list`、`react-infinite-scroll-component`

### 工程
- Collapse 语义演示相对引用 antd 内部 `theme/internal`；因 `src/antd-source/` 每次收录会整体重建，新增 `scripts/source-overlay/` 覆盖层，由 `sync-source.mjs` 在重建后把 `theme/internal` 的 `useToken` shim 复制到真实相对路径（并计入溯源文件数），全程不改官方 demo
- 清理 tsconfig 中已失效的根 `.dumi` include（适配层位于 `src/.dumi`）

### 收录统计
- 组件累计 47 个；新增常规演示 103 个，累计可交互演示 579 个、溯源文件 1566 个

### 验证
- 构建零警告；11 个组件详情页逐一实测全部渲染、0 占位、0 空预览、控制台干净（含实验组件 Listy）

## v1.6 — 2026-10-09（数据录入·下）

### 新增
- 收录数据录入组后 9 个组件：Cascader、DatePicker、Form、Mentions、Select、TimePicker、Transfer、TreeSelect、Upload
- 新增第三方依赖 `antd-img-crop`、`@dnd-kit/modifiers`、`lodash`、`@rc-component/mentions`（开发依赖 `@types/lodash`）
- 新增 shim `TreeSelectSemanticTemplate`（TreeSelect 语义演示）

### 性能
- 各组件 `component.json` 清单由全量 eager 内联改为进入详情页时按组件异步加载，主块不再随收录组件数量增长
- 主块由约 610kB 降至约 336kB，消除随收录规模复现的 chunk 体积警告；antd 交回打包器自动按引用切分

### 收录统计
- 组件累计 36 个；新增常规演示 181 个，累计可交互演示 476 个、溯源文件 1283 个

### 验证
- 构建零警告；9 个组件详情页逐一实测全部渲染、0 占位、0 空预览、控制台干净；首页 36 个组件入口正常

## v1.5 — 2026-10-09（数据录入·上）

### 新增
- 收录数据录入组前 9 个组件：AutoComplete、Checkbox、ColorPicker、Input、InputNumber、Radio、Rate、Slider、Switch
- 新增第三方依赖 `@ant-design/colors`、`clsx`、`runes2`
- 新增 shim `SelectSemanticTemplate`（Select 类语义演示）；`SemanticPreview` Props 增加索引签名，兼容各组件语义演示的扩展开关

### 收录统计
- 组件累计 27 个；新增常规演示 102 个，累计可交互演示 295 个、溯源文件 827 个

### 验证
- 构建零警告；9 个组件详情页逐一实测全部渲染、0 占位、0 空预览、控制台干净

## v1.4 — 2026-10-09（导航）

### 新增
- 收录导航组 7 个组件：Anchor、Breadcrumb、Dropdown、Menu、Pagination、Steps、Tabs
- 新增第三方依赖 `@dnd-kit/sortable`、`react-sticky-box`
- 增强 `SemanticPreview` shim：导出 `SemanticPreviewInjectionProps` 类型、支持 `itemsAPI`，覆盖 Steps 语义结构演示

### 性能
- demo 源码改为展开「查看代码」时按需异步加载（`?raw` 不再 eager 内联），主包不再随收录量膨胀
- 通过 `manualChunks` 固定拆分 react / dnd-kit / icons 基础库，antd 交回打包器自动分块；主块由约 660kB 降至约 275kB，消除 chunk 体积警告

### 收录统计
- 组件累计 18 个；新增常规演示 87 个，累计可交互演示 193 个、溯源文件 530 个

### 验证
- 构建零警告；7 个组件详情页逐一实测全部渲染、0 占位、0 空预览、控制台干净；异步查看源码回归正常

## v1.3 — 2026-10-09（布局）

### 新增
- 收录布局组 7 个组件：Divider、Flex、Grid、Layout、Masonry、Space、Splitter
- 无需新增第三方依赖（仅使用 antd 内部模块与既有 antd-style）

### 收录统计
- 组件累计 11 个；新增常规演示 61 个，累计可交互演示 106 个、溯源文件 284 个

### 验证
- 构建零警告；7 个组件详情页逐一实测：演示全部渲染、0 懒加载占位、0 空预览、0 网络 404

## v1.2 — 2026-10-09（通用）

### 新增
- 收录通用组 3 个组件：FloatButton 悬浮按钮、Icon 图标、Typography 排版
- 新增第三方依赖 `@dnd-kit/core`、`@dnd-kit/utilities`（仅官方演示真实引用）
- 增强 `SemanticPreview` shim：支持 `style` 属性，使语义结构类演示通过类型检查

### 收录统计
- 组件累计 4 个；新增常规演示 29 个（FloatButton 14、Icon 5、Typography 10），累计可交互演示 45 个、溯源文件 123 个

### 验证
- 构建零警告；三个新组件详情页逐一实测：演示全部渲染、懒加载占位全部消除、无 404、控制台干净；首页组件数更新为 4

## v1.1 — 2026-10-09

面向全组件收录的架构版本，Button 的页面行为对 v1.0 不产生回归。

### 新增
- 同步管线多组件化：`scripts/sync-source.mjs` 改为由 `scripts/components.plan.json` 白名单驱动，支持 `--enable=a,b`；递归收录整个 `demo/` 目录（含共享源码、子目录、静态资源）
- 收录清单分层：每组件生成 `component.json`（演示元信息 + 文件 sha256），根 `index.json` 汇总来源 commit、分组与全局统计
- 新增全量分批计划 `scripts/components.plan.json`（72 个有效组件 / 10 个版本）与 `docs/ROADMAP.md` 分阶段路线
- 站点多组件化：新增组件索引首页（按官方分组展示）与组件详情页，采用免刷新配置的 hash 路由（`#/`、`#/components/<name>`）
- demo 装载 glob 升级为 `*/demo/**/*.tsx`，兼容嵌套 `index.tsx` 与多级 demo 目录；dumi 适配层迁至 `src/.dumi` 以匹配新目录深度
- 新增站点 favicon，消除 favicon 404

### 变更
- Button 从单组件结构迁移到 `src/antd-source/button/`，渲染与交互保持一致（16 个常规演示）

### 验证
- 构建与类型检查通过、零警告；浏览器实测首页与详情页路由往返正常，详情页 16 演示 / 129 按钮 / 0 空预览 / 0 控制台错误，favicon 200

## v1.0 — 2026-10-09

### 新增
- 基于 Vite 8 + React 19 + antd 6.6.5 搭建单页收录工程，构建命令 `npm run build`、产物目录 `dist`
- 从 ant-design 官方仓库（commit `699e5b8b1a6a`，MIT）同步 Button 组件中文文档与全部 demo 源码，共 47 个溯源文件、23 个演示
- 常规展示 16 个演示（与官方 Button 文档页一致），全部真实可交互，支持查看源码与一键复制
- 6 个 debug 演示与 1 个语义结构示意源码全量收录、默认不渲染，与官方显隐策略一致
- 新增 `scripts/sync-source.mjs`：一键同步官方源码、计算文件 sha256、生成 `manifest.json` 溯源清单并写入 `logs/sync.log`
- 提供官方 dumi 内部模块（`SemanticPreview`、`useLocale`）的零侵入 shim，demo 源码保持官方原样
- 建立完整文档体系：`AGENTS.md`、`DESIGN.md`、`TODO.md` 与 `docs/` 下定位、架构、组件规范、页面结构、开发流程、收录机制、部署七份专档，README 精简为项目简介

### 验证
- TypeScript 类型检查、生产构建通过；浏览器实机渲染 16 卡片、129 个按钮、控制台 0 错误
