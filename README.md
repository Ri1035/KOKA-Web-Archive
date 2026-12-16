<div align="center">

# KOKA Web Archive · `vibeshowcase`

**多项目独立分支集合总仓 · 共存 7 个完整项目历史，彼此独立、互不合并冲突**

[作品集中台（`master`）](https://vibeshowcase.pages.dev) · [仓库分支列表](https://github.com/Ri1035/vibeshowcase/branches) · [并库校验报告](MERGE-REPORT.md)

</div>

---

> [!NOTE]
> **仓库结构说明**：本分支（`main`）仅作为总目录与导航说明页使用；原 **vibeshowcase 作品集中台** 代码保留在 [`master`](https://github.com/Ri1035/vibeshowcase/tree/master) 分支（持续驱动 [https://vibeshowcase.pages.dev](https://vibeshowcase.pages.dev)），其余 6 个项目的完整源码与独立提交历史分别保存在各自 `orphan/*` 孤儿分支中。所有原独立 GitHub 仓库均未删除。

## 分支一览

点击「分支」列可直接在 GitHub 网页端浏览对应项目的完整文件与提交记录：

| 分支 | 项目名称 | 原仓库 | 核心技术栈 | 在线地址 | 提交数 / HEAD |
| --- | --- | --- | --- | --- | --- |
| [`master`](https://github.com/Ri1035/vibeshowcase/tree/master) | **vibeshowcase**（作品集中台） | `Ri1035/vibeshowcase` | 原生 HTML / CSS / JS · Cloudflare Pages · D1 / Worker | [vibeshowcase.pages.dev](https://vibeshowcase.pages.dev) | 19 · `44c5079` |
| [`orphan/antd-button-mirror`](https://github.com/Ri1035/vibeshowcase/tree/orphan/antd-button-mirror) | **antd-button-mirror**（Button 镜像站） | `Ri1035/antd-button-mirror` | React 19 · TypeScript · Vite 8 · Ant Design 6 | [antd-button-mirror.pages.dev](https://antd-button-mirror.pages.dev/) | 35 · `9aeee06` |
| [`orphan/chaldeas`](https://github.com/Ri1035/vibeshowcase/tree/orphan/chaldeas) | **CHALDEAS**（迦勒底亚斯中央观测室） | `Ri1035/chaldeas` | Blender 程序化场景 · Three.js 实时 Web 展示 | [chaldeas.pages.dev](https://chaldeas.pages.dev) | 4 · `1487246` |
| [`orphan/koka-family-website`](https://github.com/Ri1035/vibeshowcase/tree/orphan/koka-family-website) | **KOKA FAMILY**（品牌展示官网） | `Ri1035/koka-family-website` | Next.js · React · TypeScript · Tailwind CSS | [koka-family-website](https://koka-family-website-eha7dqwo.edgeone.cool) | 10 · `8f4387d` |
| [`orphan/box-wms`](https://github.com/Ri1035/vibeshowcase/tree/orphan/box-wms) | **BOX WMS**（轻量级仓库管理系统） | `Ri1035/box-wms` | React 19 · Vite 8 · TypeScript · Hono · Drizzle ORM · D1 | [box-wms.pages.dev](https://box-wms.pages.dev) | 63 · `a64690b` |
| [`orphan/vibe-coding-knowledge-base`](https://github.com/Ri1035/vibeshowcase/tree/orphan/vibe-coding-knowledge-base) | **Vibe Coding 知识库** | `Ri1035/vibe-coding-knowledge-base` | 静态知识站 · Marked · Mermaid · Cloudflare Workers AI | [vibe-coding-kb.pages.dev](https://vibe-coding-kb.pages.dev) | 22 · `f696a91` |
| [`orphan/pastoral-scene`](https://github.com/Ri1035/vibeshowcase/tree/orphan/pastoral-scene) | **田园小景**（3D 田园采集游戏） | `Ri1035/pastoral-scene` | Three.js 0.169 · Vite | [pastoral-scene.pages.dev](https://pastoral-scene.pages.dev) | 13 · `7d94bb3` |

## 仓库拓扑关系

各分支互不共享 Git 祖先（`orphan` 孤儿分支），可在同一仓库中完整存放互不兼容的目录结构与历史记录：

```mermaid
flowchart TB
  MAIN["main\n总索引与导航文档（默认主分支）"]
  MASTER["master\nvibeshowcase 原作品集中台（生产部署中）"]
  B1["orphan/antd-button-mirror\nAnt Design 6 Button 镜像收录站"]
  B2["orphan/chaldeas\nBlender + Three.js 迦勒底亚斯"]
  B3["orphan/koka-family-website\nNext.js 奶油糖果风品牌官网"]
  B4["orphan/box-wms\nReact + Hono + D1 仓库管理系统"]
  B5["orphan/vibe-coding-knowledge-base\nVibe Coding 交互与实战知识库"]
  B6["orphan/pastoral-scene\nThree.js 三渲二田园采集游戏"]

  MAIN -. "索引指向" .-> MASTER
  MAIN -. "索引指向" .-> B1
  MAIN -. "索引指向" .-> B2
  MAIN -. "索引指向" .-> B3
  MAIN -. "索引指向" .-> B4
  MAIN -. "索引指向" .-> B5
  MAIN -. "索引指向" .-> B6
```

## 快速切换与本地查看

```bash
# 拉取全部分支
git clone https://github.com/Ri1035/vibeshowcase.git
cd vibeshowcase
git fetch --all

# 查看所有远程分支
git branch -r

# 切换到任意一个项目分支查看或本地运行
git switch orphan/chaldeas
git switch orphan/pastoral-scene
git switch master            # 切回 vibeshowcase 作品集中台

# 返回索引主分支
git switch main
```

也可以直接通过 Git Worktree 同时在多个本地目录检出不同项目，互不影响：

```bash
git worktree add ../pastoral-scene orphan/pastoral-scene
git worktree add ../koka-family-website orphan/koka-family-website
```

## 安全与清洗记录

- 在将各仓库历史并入公开总仓前，已完成安全与体积审计；所有旁支均确认不含 `.env`、个人凭据或大于 GitHub 单文件限制的文件。
- 原 `box-wms`、`vibe-coding-knowledge-base` 与 `pastoral-scene` 在十月中下旬曾混入第三方异常 `.github/workflows/config-audit.yml`、`chore/*` 等冗余/异常 CI 提交。并入本仓的对应分支已剔除上述异常工作流与后续污染提交，详细截断节点见 [MERGE-REPORT.md](MERGE-REPORT.md)。
- Cloudflare Pages 项目 `vibeshowcase` 已关闭非 `master` 分支的自动预览构建，确保向本仓增量推送旁支时不会误触发冗余站点构建。

---

<div align="center">

© 2026 [KOKA](https://github.com/Ri1035) · [查看完整并库校验报告](MERGE-REPORT.md)

</div>
