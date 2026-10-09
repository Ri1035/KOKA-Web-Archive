# TODO — 开发计划与当前进度

状态图例：✅ 已完成　🚧 进行中　⬜ 计划中。分批明细见 [`docs/ROADMAP.md`](docs/ROADMAP.md)，机器清单见 `scripts/components.plan.json`。

## v1.0 ✅ 已发布

- 单组件 Button 可溯源镜像：工程搭建、官方源码抓取管线、16 个常规演示真实可交互、dumi shim 适配、文档体系
- GitHub 仓库 `main`/`v1.0` 推送，Cloudflare Pages 上线 <https://antd-button-mirror.pages.dev/>

## v1.1 ✅ 多组件架构

- ✅ 同步管线白名单化（`components.plan.json` + `--enable`），递归收录整 demo 目录
- ✅ 分层清单：每组件 `component.json` + 根 `index.json`（来源 commit / 分组 / sha256）
- ✅ 组件索引首页 + 详情页，hash 路由；Button 迁移新结构、行为不回归
- ✅ 构建零警告、浏览器验证通过、favicon 200

## v1.2 – v2.0 🚧 分批收录（每批：收录→装依赖→shim→构建→实机验证→发版）

- ✅ v1.2 通用：FloatButton、Icon、Typography（3）
- ⬜ v1.3 布局：Divider、Flex、Grid、Layout、Masonry、Space、Splitter（7）
- ⬜ v1.4 导航：Anchor、Breadcrumb、Dropdown、Menu、Pagination、Steps、Tabs（7）
- ⬜ v1.5 数据录入·上：AutoComplete、Checkbox、ColorPicker、Input、InputNumber、Radio、Rate、Slider、Switch（9）
- ⬜ v1.6 数据录入·下：Cascader、DatePicker、Form、Mentions、Select、TimePicker、Transfer、TreeSelect、Upload（9）
- ⬜ v1.7 数据展示·上：Avatar、Badge、Calendar、Card、Carousel、Collapse、Descriptions、Empty、Image、List、Listy（11）
- ⬜ v1.8 数据展示·下：Popover、QRCode、Segmented、Statistic、Table、Tag、Timeline、Tooltip、Tour、Tree（10）
- ⬜ v1.9 反馈：Alert、Drawer、Message、Modal、Notification、Popconfirm、Progress、Result、Skeleton、Spin、Watermark（11）
- ⬜ v2.0 其他·收尾：Affix、App、BorderBeam、ConfigProvider（4）+ 整站回归

## 后续候选（未承诺）

- ⬜ 详情页补齐 API 表、Design Token 表、FAQ 与左侧锚点目录
- ⬜ 收录校验命令 `npm run verify`：比对文件 sha256 与清单、检查演示数量自洽
- ⬜ 明暗主题切换、站点搜索与跨组件导航

## 已知边界

- 全量目标 72 个组件；当前已收录 4 个（Button、FloatButton、Icon、Typography），其余按上表分版本推进。
- API 与 Token 表暂未页面化，原始中文文档已随各组件收录于 `src/antd-source/<name>/docs/`。
- 个别依赖官方内部展台/实验能力的 demo 可能降级为「只收录源码」，会在对应版本 CHANGELOG 如实标注，不伪造通过。
- Cloudflare 与 GitHub 的 Git 自动集成若需账号级授权，需在控制台一次性确认。
