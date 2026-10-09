# 更新日志

版本号采用 `v主.次`、逢 10 进 1（见 AGENTS.md）。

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
