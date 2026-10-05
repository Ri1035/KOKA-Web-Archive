# KOKA FAMILY · 品牌展示官网

> 奶油糖果风单页品牌官网：8 位家族成员 IP、粒子扩散背景、3D 倾斜卡片与鼠标视差动效。

## 项目简介

KOKA FAMILY 是一个奶油糖果风格的品牌展示单页官网，围绕 KOKA 家族 8 位 IP 成员展开，涵盖 Hero 首屏、品牌故事、系列产品、成员档案与全员展示等板块，整体氛围温暖治愈、动效细腻。

## 主要功能

- Hero 首屏家族粒子扩散背景：8 位成员从中心持续向外扩散（Canvas，参数可调）
- 全站鼠标跟随糖果光斑
- 系列 / 家族卡片 3D 立体倾斜 + 高光跟随
- Hero 公仔鼠标视差、顶部滚动进度条
- 8 位成员档案可点击并左右键切换详情

## 快速开始

```bash
npm install
npx next dev -p 3000
# 打开 http://localhost:3000
```

构建生产版本（输出到 `out/`）：

```bash
npx next build
```

## 技术栈

- Next.js 15 + React 19 + TypeScript
- Tailwind CSS v4
- Canvas 粒子、CSS 动效

## 部署 / 演示地址

- 线上站点（腾讯云 EdgeOne）：https://koka-family-website-eha7dqwo.edgeone.cool

## 修改记录

> 说明：修改记录仅记录文档维护变更，不计入版本更新。

| 日期 | 修改内容 |
| --- | --- |
| 2026-10-05 | README 精简为项目介绍，补充 topics 标签 |
