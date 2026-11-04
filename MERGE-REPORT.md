# MERGE-REPORT

本文件记录并入本仓库的**孤儿分支**（unrelated histories）：每条分支与 `main` 无共同祖先，各分支之间也互不共享历史。项目文件位于分支根目录，历史按原样保留（作者、提交时间、原始 message 均未改动）。

生成时间：2026-11-04
合并方式：`git fetch <源仓库> <默认分支>` → `git push origin <sha>:refs/heads/orphan/<名称>`（未 squash、未 rebase、未改写任何提交）。

## 分支清单

| 分支 | 来源仓库 | 源默认分支 | 分支 HEAD | 历史条数（分支/源） | 技术栈 | 验证结果 |
|---|---|---|---|---|---|---|
| `orphan/tag-pricing-calculator-vpro` | `tag-pricing-calculator-vpro` | `main` | `a24bda9` | 5 / 5 | 纯静态 HTML/CSS/JS | 通过：根目录 `index.html`，静态服务 HTTP 200（30,795 B） |
| `orphan/tag-pricing-calculator` | `tag-pricing-calculator` | `main` | `c7f1146` | 48 / 48 | 纯静态 HTML/CSS/JS | 通过：根目录 `index.html`，静态服务 HTTP 200（49,474 B） |
| `orphan/pdd-workbench` | `pdd-workbench` | `main` | `69ba7af` | 7 / 7 | 纯前端原型 HTML/CSS/JS | 通过：入口 `app/index.html`，静态服务 HTTP 200（2,386 B） |
| `orphan/pdd-sku-monitor` | `pdd-sku-monitor` | `main` | `93b5e1d` | 6 / 6 | Python + 静态前端 | 通过：入口 `static/index.html`，静态服务 HTTP 200（3,905 B） |

## 验证说明

- 每条分支均从远端 `git ls-remote` 取 HEAD sha，再以 `git clone --branch <分支> --single-branch` 全新检出验证，不依赖本地缓存。
- `git rev-list --count HEAD` 与源仓库对应默认分支条数逐一比对，全部一致。
- 6 个项目均无 `package.json`，因此 `npm install` / `npm run build` 不适用，统一采用静态校验（本地起静态服务取 HTTP 200）。
- `orphan/pdd-workbench` 与 `orphan/pdd-sku-monitor` 的网页入口不在仓库根目录（分别为 `app/index.html`、`static/index.html`），属原项目结构，未做改动。

## 使用方式

```bash
git fetch origin
git checkout orphan/tag-pricing-calculator        # 切到任意一条孤儿分支
```

各分支内容各自独立，不共享依赖，也不参与 `main` 的构建。
