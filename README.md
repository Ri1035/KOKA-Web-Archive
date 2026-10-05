# Vibe Coding 实战与交互设计知识库

> 纯静态、无后端的中文知识库阅读站：Vibe Coding 词典、网页动效与交互设计术语手册、AI 编程项目实战复盘，可直接部署到任意静态托管平台。

![JavaScript](https://img.shields.io/badge/-JavaScript-f7df1e?logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/-HTML5-e34f26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/-CSS3-1572b6?logo=css3&logoColor=white)
![Cloudflare Pages](https://img.shields.io/badge/Cloudflare%20Pages-在线体验-F38020?logo=cloudflare&logoColor=white)

## ✨ 项目简介

这是一个内联打包、零运行时依赖的静态知识库站点，面向对 AI 辅助编程（Vibe Coding）、网页动效与交互设计感兴趣的开发者。内容以结构化文章 + 数据表 + 可交互演示的形式组织，支持全文搜索、大纲导航与术语动效在线试玩。

## 🚀 特性亮点

| 维度 | 说明 |
| --- | --- |
| Vibe Coding 词典 | 网页动效、前端交互、视觉设计术语与可直接使用的话术手册 |
| 项目实战 | 从 0 到 1 教程、AI 编程工具介绍与多个完整产品项目复盘 |
| 内容规模 | 共 44 篇文章、5 个分类、127 个结构化数据表、8 张流程图 |
| 站点导航 | 三级目录树、面包屑、文章大纲（TOC）与上一篇 / 下一篇导航 |
| 全局搜索 | 跨全部文章的全文搜索（Ctrl / ⌘ + K） |
| 交互演示 | 术语行下方可展开可交互动效 Demo，支持播放 / 暂停 / 重播 |
| 细节体验 | Mermaid 流程图矢量渲染、代码块一键复制、阅读进度条、移动端响应式 |

## 📖 快速开始

```bash
python3 -m http.server 8080
# 浏览器打开 http://127.0.0.1:8080
```

纯静态站点，无需安装依赖或构建步骤即可运行。

## 🌐 在线体验

| 入口 | 地址 |
| --- | --- |
| 在线体验 | https://vibe-coding-kb.pages.dev |
| 源码仓库 | https://github.com/Ri1035/vibe-coding-knowledge-base |

## 🧰 技术栈

- 原生 HTML / CSS / JavaScript（hash 路由 SPA）
- Markdown 渲染（marked）与流程图（Mermaid），均本地化加载
- 无外部运行时依赖，可发布到 Cloudflare Pages / GitHub Pages / Vercel 等任意静态托管平台

## 修改记录

> 说明：修改记录仅记录文档维护变更，不计入版本更新。

| 日期 | 修改内容 |
| --- | --- |
| 2026-10-05 | README 精简为项目介绍，补充 topics 标签 |
| 2026-10-05 | README 美化丰富：补充在线体验与参考来源，完善使用说明 |
