# antd-button-mirror

[Ant Design](https://ant.design/) Button 按钮组件官方文档与代码演示的**可溯源镜像复刻**。
演示源码直接取自 ant-design 开源仓库（MIT License），不做改写，通过 Vite 单页工程真实运行。

- 线上原页：https://ant.design/components/button-cn
- 源码来源：https://github.com/ant-design/ant-design · `components/button`
- 收录基准 commit：`699e5b8b1a6a811e35f0cc1426c7f593b1f51a2a`

## 收录范围

| 项目 | 数量 | 说明 |
| --- | --- | --- |
| 常规演示 | 16 | 与官方页面一致，真实可交互，可查看/复制源码 |
| debug 演示 | 6 | 源码全量收录，默认不渲染（与官方 `debug` 标记一致） |
| 语义结构示意 | 1 | `simplify`，仅收录源码 |
| 溯源文件 | 47 | 全部 demo 源码、中文文档、LICENSE，含 sha256 清单 |

完整清单见 [`src/antd-source/manifest.json`](src/antd-source/manifest.json)。

## 技术栈

Vite 8 · React 19 · TypeScript · antd 6.6.5 · @ant-design/icons · antd-style ·
react-icons · @ant-design/happy-work-theme。

## 快速开始

```bash
npm install
npm run dev       # 本地开发
npm run build     # 类型检查 + 生产构建，产物 dist/
npm run preview   # 预览构建产物
```

## 目录结构

```
.
├── scripts/
│   ├── fetch-vendor.sh    # sparse 拉取官方仓库到 vendor/（不入库，可重建）
│   └── sync-source.mjs    # 同步源码 → src/antd-source，生成 manifest 与日志
├── src/
│   ├── antd-source/       # 收录产物（入库）：demo 源码、中文文档、LICENSE、manifest.json
│   ├── App.tsx            # 演示页：卡片栅格、溯源信息
│   ├── DemoCard.tsx       # 单张演示卡：实时预览 + 查看/复制源码
│   ├── DemoRunner.tsx     # React.lazy 按原始文件路径加载官方 demo
│   └── types.ts
├── .dumi/                 # 官方 dumi 内部模块的零侵入 shim（不改 demo 源码）
├── logs/                  # 同步日志 sync.log、构建/验证日志 build.log
└── dist/                  # 构建产物
```

## 更新官方源码

```bash
npm run sync:all   # = 拉取/更新官方仓库 + 重新同步并生成 manifest
```

每次同步会：
1. sparse checkout / 更新官方 `components/button` 与 LICENSE；
2. 计算每个收录文件的 sha256；
3. 解析中文文档，记录每个 demo 的标题、版本、显隐与中文说明；
4. 写入 `src/antd-source/manifest.json` 与 `logs/sync.log`。

> `vendor/` 为可重建的抓取缓存，已加入 `.gitignore`；收录产物以 `src/antd-source/` 为准。

## 部署（Cloudflare Pages）

| 配置项 | 值 |
| --- | --- |
| 构建命令 | `npm run build` |
| 输出目录 | `dist` |
| Node 版本 | 22 |

合入 `main` 后自动发布；无需环境变量。

## 许可与归属

演示与文档源码版权归 Ant Design 团队所有，依据其
[MIT License](src/antd-source/LICENSE) 收录，并在页面与 manifest 中保留来源 commit。
本工程自身代码不包含任何第三方商标授权。
