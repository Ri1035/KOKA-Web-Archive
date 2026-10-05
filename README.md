# 作品集中台 · vibecoding 创意工坊

> 汇聚所有 vibecoding Web 应用的一站式展示站：填入 GitHub 仓库链接与部署链接，自动检测部署状态并智能展示，整站皮肤可随时切换。

## 项目简介

vibeshowcase 是一个作品集中台站点。录入作品的 GitHub 地址与（可选的）线上部署地址后，系统自动探活部署状态：已部署则提供在线预览入口，未部署则提供 GitHub 源码入口。站点支持纯静态数据文件运行，也可对接 Cloudflare D1 + Worker 后端实现网页端录入管理，视觉由设计令牌驱动，多套皮肤一键切换。

## 主要功能

- 分页浏览：作品每页 9 条展示，含页码导航
- 手动录入 + 自动检测：填写 GitHub 链接 / 部署链接 / 描述后，自动探活部署状态
- 智能入口：已部署 → 在线预览；未部署 → GitHub 图标跳转源码
- 设计令牌（CSS 变量）驱动多套皮肤，顶栏一键换肤，选择本地记忆
- 前端数据适配器：优先后端 API，失败自动回退本地数据文件，不白屏
- 支持无后端纯静态工作流（本地数据文件 + 自动探测脚本）

## 快速开始

纯静态方式本地预览：

```bash
cp config/entries.example.json data/entries.json   # 填入作品的 gh / cf 链接与描述
node scripts/detect.mjs                            # 自动检测部署状态，生成 data/projects.json
python3 -m http.server 8080                       # 浏览器打开 http://127.0.0.1:8080
```

## 技术栈

- 原生 HTML / CSS / JavaScript
- Cloudflare Pages 静态托管
- 可选后端：Cloudflare D1 + Worker（存储层抽象，前端自动回退本地数据）

## 修改记录

> 说明：修改记录仅记录文档维护变更，不计入版本更新。

| 日期 | 修改内容 |
| --- | --- |
| 2026-10-05 | README 精简为项目介绍，补充 topics 标签 |
