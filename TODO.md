# TODO — 开发计划与当前进度

状态图例：✅ 已完成　🚧 进行中　⬜ 计划中

## v1.0（当前版本）

- ✅ 搭建 Vite + React 19 + antd 6 单页工程，`npm run build` 产出 `dist`
- ✅ 建立官方源码抓取管线：sparse checkout `components/button` + 一键同步脚本
- ✅ 收录 Button 全部 23 个演示源码、中文文档与 LICENSE，生成 sha256 溯源清单
- ✅ 16 个常规演示真实可交互渲染，支持查看源码与复制；debug 演示按官方策略隐藏
- ✅ 官方 dumi 内部依赖（SemanticPreview / useLocale）以独立 shim 适配，演示源码零改动
- ✅ 浏览器实机验证：16 卡片、129 个按钮、0 控制台错误
- ✅ 文档体系：AGENTS / README / DESIGN / CHANGELOG / TODO + docs 七份专档
- ✅ GitHub 仓库创建与 `main`、`v1.0` 推送（[Ri1035/antd-button-mirror](https://github.com/Ri1035/antd-button-mirror)）
- ✅ Cloudflare Pages 项目创建与部署上线（<https://antd-button-mirror.pages.dev/>）

## 后续候选（未承诺，按价值排序）

- ⬜ 组件索引首页：展示已收录组件卡片，点击进入组件详情页
- ⬜ 多组件收录能力：将同步脚本参数化（组件名入参），沉淀 Input、Select 等更多组件
- ⬜ 详情页补齐 API 表、Design Token 表、FAQ 与左侧锚点目录（对齐官方页面完整结构）
- ⬜ 明暗主题切换
- ⬜ manifest 校验命令（`npm run verify`）：比对文件 sha256 与收录清单
- ⬜ 站点搜索与组件间导航

## 已知边界

- 当前仅收录 Button 一个组件，定位为单组件可溯源镜像，不代表完整组件库文档。
- API 与 Token 表本期未做页面化呈现，原始中文文档已收录于 `src/antd-source/docs/`。
- Cloudflare 与 GitHub 的 Git 自动集成若需账号级第三方授权，需在控制台一次性确认。
