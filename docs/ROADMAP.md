# ROADMAP — 全组件分阶段复刻路线

数据来源：ant-design 官方仓库当前 `components/*/index.zh-CN.md`（frontmatter 官方分组）与各组件 demo 目录，由 `scripts/sync-source.mjs` 探查生成；机器可读清单见 `scripts/components.plan.json`。

- 官方组件总数（有效）：**72**（已剔除 `overview` 总览页与 `_util` 内部工具目录）。
- 常规（可渲染）演示总量：约 **848**；含 debug 的 code 演示约 **1143**。
- 收录原则：源码全部原样收录；常规演示真实可交互渲染；`debug`/`simplify` 仅收录源码、默认不渲染，与官方一致。
- 版本规范：`v主.次`，逢 10 进 1。每批构建 + 浏览器验证 + 小步提交 + 打 tag + 更新 CHANGELOG/TODO/日志。

## 阶段总览

| 版本 | 范围 | 组件数 | 内容 |
| --- | --- | --- | --- |
| v1.0 | 已发布 | 1 | Button（单组件可溯源镜像） |
| v1.1 | 架构 | 1 迁移 | 多组件收录管线 + 组件索引首页 + 详情页路由，Button 迁移到新结构 |
| v1.2 | 通用 | 3 | FloatButton、Icon、Typography |
| v1.3 | 布局 | 7 | Divider、Flex、Grid、Layout、Masonry、Space、Splitter |
| v1.4 | 导航 | 7 | Anchor、Breadcrumb、Dropdown、Menu、Pagination、Steps、Tabs |
| v1.5 | 数据录入·上 | 9 | AutoComplete、Checkbox、ColorPicker、Input、InputNumber、Radio、Rate、Slider、Switch |
| v1.6 | 数据录入·下 | 9 | Cascader、DatePicker、Form、Mentions、Select、TimePicker、Transfer、TreeSelect、Upload |
| v1.7 | 数据展示·上 | 11 | Avatar、Badge、Calendar、Card、Carousel、Collapse、Descriptions、Empty、Image、List、Listy |
| v1.8 | 数据展示·下 | 10 | Popover、QRCode、Segmented、Statistic、Table、Tag、Timeline、Tooltip、Tour、Tree |
| v1.9 | 反馈 | 11 | Alert、Drawer、Message、Modal、Notification、Popconfirm、Progress、Result、Skeleton、Spin、Watermark |
| v2.0 | 其他·收尾 | 4 | Affix、App、BorderBeam、ConfigProvider，整站回归与总览 |

## 每批标准流程（Definition of Done）

1. `components.plan.json` 启用本批组件，运行 `npm run sync` 收录源码并生成清单。
2. 安装本批引入的第三方依赖（仅收录 demo 真实 import 的包）。
3. 按需在 `src/.dumi/` 增补官方内部模块的零侵入 shim，**不改 demo 源码**。
4. `npm run build`（含 `tsc --noEmit`）通过、零警告。
5. 浏览器实机抽查：每个新组件详情页可打开、演示渲染、控制台无错误。
6. 个别因官方内部资源/实验能力暂时无法运行的 demo，标记为 `blocked` 并在本版 CHANGELOG 与日志中如实记录，不计入「可渲染」数；不伪造通过。
7. 更新 CHANGELOG、TODO、`logs/`，小步提交并打对应 tag，推送后在 Cloudflare Pages 验证。

## 已知技术风险

- **内部模块依赖**：部分 demo 引用官方 `.dumi` 内部组件（如预览器、图标展台），需逐个提供 shim，复杂者可能降级为只收录源码。
- **重组件**：Table、Form、Upload、Tour、DatePicker 等 demo 数量多、依赖重（dnd-kit、dayjs、img-crop、虚拟列表等），验证成本高。
- **静态资源**：少量 demo 引用图片等资源，收录时需随 demo 目录一并拷贝并校验路径。
- **实验组件**：`listy`、`masonry`、`border-beam` 等较新组件可能依赖未稳定能力，以实际构建为准。
