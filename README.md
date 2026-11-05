# 作品集中台 · vibecoding 创意工坊

> 汇聚所有 vibecoding Web 应用的一站式展示站：填入 GitHub / Gitee 仓库链接与部署链接，自动检测部署状态并智能展示，整站皮肤可随时切换。

![JavaScript](https://img.shields.io/badge/-JavaScript-f7df1e?logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/-HTML5-e34f26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/-CSS3-1572b6?logo=css3&logoColor=white)
![Cloudflare Pages](https://img.shields.io/badge/Cloudflare%20Pages-在线体验-F38020?logo=cloudflare&logoColor=white)

## ✨ 项目简介

vibeshowcase 是一个作品集中台站点。录入作品的 GitHub / Gitee 地址与（可选的）线上部署地址后，系统自动探活部署状态：已部署则提供在线预览入口，未部署则提供仓库源码入口。站点支持纯静态数据文件运行，也可对接 Cloudflare D1 + Worker 后端实现网页端录入管理，视觉由设计令牌驱动，多套皮肤一键切换。

## 🚀 特性亮点

| 维度 | 说明 |
| --- | --- |
| 三段展示 | 按「已上线 → GitHub 仓库 → Gitee 项目」排序；空段不渲染，分组标题带条数 |
| 多来源聚合 | GitHub 与 Gitee 项目统一收录，支持来源筛选，卡片带来源标识、状态徽章与直达链接 |
| 分页浏览 | 作品每页 9 条展示，含页码导航 |
| 手动录入 + 自动检测 | 填写 GitHub 链接 / 部署链接 / 描述后，自动探活部署状态 |
| 智能入口 | 已部署 → 在线预览；未部署 → GitHub 图标跳转源码 |
| 多套皮肤 | 设计令牌（CSS 变量）驱动，顶栏一键换肤，选择本地记忆 |
| 数据适配器 | 优先后端 API，失败自动回退本地数据文件，不白屏 |
| 纯静态工作流 | 本地数据文件 + 自动探测脚本即可运行，无需后端 |

## 📖 快速开始

纯静态方式本地预览：

```bash
cp config/entries.example.json data/entries.json   # 填入作品的 gh / cf 链接与描述
node scripts/detect.mjs                            # 自动检测部署状态，生成 data/projects.json
python3 -m http.server 8080                        # 浏览器打开 http://127.0.0.1:8080
```

适合集中展示自己的前端小作品：先维护一份本地作品清单，再自动生成带探活状态的展示页。

## 🌐 在线体验

| 入口 | 地址 |
| --- | --- |
| 在线体验 | https://vibeshowcase.pages.dev |
| 源码仓库 | https://github.com/Ri1035/vibeshowcase |

## 🧰 技术栈

- 原生 HTML / CSS / JavaScript
- Cloudflare Pages 静态托管
- 可选后端：Cloudflare D1 + Worker（存储层抽象，前端自动回退本地数据）

## 📁 项目结构

| 路径 | 说明 |
| --- | --- |
| `config/entries.example.json` | 作品录入模板（gh / cf 链接与描述） |
| `data/` | 本地作品数据（由探测脚本生成） |
| `scripts/detect.mjs` | 部署状态自动探测脚本 |
| `scripts/gitee.mjs` | 拉取 Gitee 公开项目并合并进 entries（令牌只读环境变量 `GITEE_TOKEN`） |

Gitee 同步（令牌不落盘、不写入仓库）：

```bash
GITEE_TOKEN=xxx node scripts/gitee.mjs   # 或写入本地 .env，再执行 node scripts/refresh.mjs
node scripts/detect.mjs
```

> 后端数据结构与网页端录入管理的详细实现见源码，本文不做展开。

## 修改记录

> 说明：修改记录仅记录文档维护变更，不计入版本更新。

| 日期 | 修改内容 |
| --- | --- |
| 2026-10-05 | README 精简为项目介绍，补充 topics 标签 |
| 2026-10-05 | README 美化丰富：补充在线体验与参考来源，完善使用说明 |