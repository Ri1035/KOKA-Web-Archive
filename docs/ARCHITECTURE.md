# ARCHITECTURE — 架构、目录结构与数据组织

## 1. 总体架构

纯前端单页应用（SPA），无后端。核心是一条「抓取 → 同步收录 → 构建时装载 → 运行时渲染」的单向数据流。

```
官方仓库 (GitHub, MIT)
   │  git sparse checkout（仅组件目录 + LICENSE）
   ▼
vendor/_antd-src/            # 抓取缓存，不入库，可随时重建
   │  scripts/sync-source.mjs
   ▼
src/antd-source/             # 收录产物（入库）：demo 源码 / 中文文档 / LICENSE / manifest.json
   │  Vite import.meta.glob（懒加载 chunk + ?raw 源码）
   ▼
React 页面（App → DemoCard → DemoRunner）→ dist 静态产物
```

## 2. 目录结构

```
.
├── AGENTS.md                 # 协作与开发规范
├── README.md                 # 项目简介 / 技术栈 / 快速开始
├── DESIGN.md                 # 视觉与交互规范
├── CHANGELOG.md              # 版本记录
├── TODO.md                   # 计划与进度
├── docs/                     # 核心专档（本目录）
├── scripts/
│   ├── fetch-vendor.sh       # sparse 抓取/更新官方仓库到 vendor/
│   └── sync-source.mjs       # 同步收录并生成 manifest.json 与同步日志
├── src/
│   ├── main.tsx              # 入口，挂载 antd reset 样式与全局样式
│   ├── App.tsx               # 页面装配：溯源信息 + 演示栅格 + 页脚
│   ├── DemoCard.tsx          # 单个演示：标题/版本/说明/预览/源码/复制
│   ├── DemoRunner.tsx        # 按官方原始文件路径 React.lazy 装载演示
│   ├── types.ts              # Manifest 类型定义
│   ├── app.css               # 页面样式（遵循 DESIGN.md）
│   └── antd-source/          # 收录产物
│       ├── manifest.json     # 来源、统计、演示元信息、文件 sha256
│       ├── LICENSE           # 上游 MIT 许可证
│       ├── docs/             # 组件中文原始文档
│       └── demo/             # 全部演示源码（*.tsx）与说明（*.md）
├── .dumi/                    # 上游 dumi 内部模块的本地适配层（shim）
│   ├── hooks/useLocale.ts
│   └── theme/common/SemanticPreview.tsx
├── logs/                     # sync.log / build.log（过程留痕）
├── index.html
├── vite.config.ts
└── tsconfig.json
```

## 3. 数据组织：manifest.json

由同步脚本生成，是收录内容的唯一事实来源，字段：

- `source`：`repo`、`docUrl`、`path`、`commit`、`syncedAt`、`license`。
- `stats`：`demosTotal`、`demosRendered`、`demosDebug`、`files`。
- `demos[]`：每个演示的 `id`、`file`、`title`、`version`、`debug`、`simplify`、`rendered`、`description`。
- `files`：收录相对路径 → sha256，用于核对文件是否被改动。

页面渲染顺序与显隐完全由 manifest 决定，与官方文档中的 `<code>` 标签顺序及 `debug`/`simplify` 标记保持一致。

## 4. 装载机制

- `DemoRunner.tsx` 使用 `import.meta.glob('./antd-source/demo/*.tsx')` 得到懒加载器，按 manifest 的 `file` 字段映射，经 `React.lazy + Suspense` 渲染；每个演示在构建期被拆为独立 chunk。
- `App.tsx` 以 `query: '?raw'` 方式 glob 同批文件，得到原始源码字符串用于查看与复制。
- 演示中的相对导入路径（如 `../../../.dumi/...`）在构建期通过根目录 `.dumi/` 适配层解析。

## 5. 适配层原则

- 上游演示文件**保持原样**，不就地修改其 import 或实现。
- 仅对官方仓库的内部模块提供等价 shim，并集中放在 `.dumi/`，接口签名与官方一致。
- 上游新增第三方依赖时，在 `package.json` 中显式声明，不用隐式 CDN。

## 6. 可扩展性

多组件化时，将 `antd-source` 扩展为按组件名分目录（如 `antd-source/button/`、`antd-source/input/`），同步脚本接收组件名参数，页面增加组件索引与动态路由；这些在单组件阶段不提前落地。
