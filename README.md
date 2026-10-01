# Vibe Coding 实战与交互设计知识库

一个纯静态、无后端的中文知识库阅读网站，内容内联打包，可直接部署到任意静态托管平台。

> 开发文档见 [`docs/PLAN.md`](docs/PLAN.md)（阶段计划与进度）和 [`docs/HANDOVER.md`](docs/HANDOVER.md)（架构、如何扩充案例与 Demo、发布流程）。

## 内容

- **Vibe Coding 词典**：网页动效、前端交互、视觉设计术语与可直接使用的话术手册（含大量结构化数据表）。
- **Vibe coding 项目实战**：从 0 到 1 教程、AI 编程工具介绍与多个完整产品项目复盘。
- 共 44 篇文章、5 个分类、127 个结构化数据表、8 张流程图。

## 功能

- 三级目录树、面包屑、文章大纲（TOC）与上一篇/下一篇
- 跨全部文章的全局搜索（`Ctrl/⌘ + K`）
- 结构化表格内联渲染，长文本一键复制
- **术语案例内嵌**：术语行下方可展开真实产品案例、可复制代码片段
- **可交互 Demo**：默认折叠的沙箱运行器，首页提供聚合入口与深链直达
- 流程图使用 Mermaid 在页面内矢量渲染
- 代码块自动换行、一键复制
- 提示块、多栏布局、外链卡片
- 阅读进度条、移动端抽屉式导航与响应式布局

## 目录结构

```
.
├── index.html          # 入口页面
├── assets/
│   ├── data.js         # 全量内联数据（window.KB_DATA）
│   ├── app.js          # 路由、渲染、搜索与交互
│   ├── style.css       # 样式
│   └── vendor/         # 前端依赖（marked、mermaid，本地化托管）
└── scripts/            # 数据构建脚本（从源数据生成 assets/data.js）
```

## 本地预览

```bash
# 任意静态服务器即可
python3 -m http.server 8080
# 打开 http://127.0.0.1:8080
```

本项目为纯静态站点，无需安装依赖或构建步骤即可运行；`package.json` 仅在需要重新打包第三方库时使用。

## 部署

可直接将仓库根目录（或构建产物目录）发布到 Cloudflare Pages、GitHub Pages、Vercel、Netlify 等任意静态托管平台：

- 构建命令：无
- 输出目录：根目录（或 `dist`）

## 技术栈

原生 HTML / CSS / JavaScript，SPA 采用 hash 路由；Markdown 使用 marked，流程图使用 Mermaid，均本地化加载，无外部运行时依赖。
