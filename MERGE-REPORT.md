# MERGE-REPORT

本文件记录以**孤儿分支（unrelated histories）**形式增量整合进 `Ri1035/vibeshowcase` 的各独立项目信息与安全审计结果。

- **整合日期**：2026-12-16
- **目标总仓**：`https://github.com/Ri1035/vibeshowcase`（公开仓库，保留原有全部源仓库不删除）
- **默认主分支**：`main`（纯索引导航文档）
- **线上服务分支**：`master`（`https://vibeshowcase.pages.dev` 生产分支保持不变；Cloudflare Pages 非生产分支预览构建已关闭）

## 分支明细与历史基线

| 目标分支 | 来源仓库 | 来源基准提交 | 推送提交数 | 工作流与安全处理 |
| --- | --- | --- | --- | --- |
| `master` | `Ri1035/vibeshowcase` | `44c5079` | 19 | 保留原提交历史未作改写，零工作流文件 |
| `orphan/antd-button-mirror` | `Ri1035/antd-button-mirror` | `9aeee06` | 35 | 原样保留完整历史，零工作流文件 |
| `orphan/chaldeas` | `Ri1035/chaldeas` | `1487246` | 4 | 原样保留完整历史，零工作流文件 |
| `orphan/koka-family-website` | `Ri1035/koka-family-website` | `8f4387d` | 10 | 原样保留完整历史，零工作流文件 |
| `orphan/box-wms` | `Ri1035/box-wms` (`main`) | `21af70e` → 清洗后 `a64690b` | 63 | 保留业务提交与原有 `MERGE-REPORT.md`，剥离 `.github/workflows/config-audit.yml` 并跳过 `chore/*` 分支 |
| `orphan/vibe-coding-knowledge-base` | `Ri1035/vibe-coding-knowledge-base` (`main`) | 截取 `f696a91` | 22 | 截取至受异常 `ci: add config audit` 污染前的干净提交 `f696a91`，含零 `.github` 文件 |
| `orphan/pastoral-scene` | `Ri1035/pastoral-scene` (`main`) | 截取 `7d94bb3` | 13 | 截取至受异常 `.ci-lmm17e.sh` / `config-audit.yml` 污染前的干净提交 `7d94bb3` |

> 注：以上分支间互无共同祖先；`box-wms` 本身内部原有的 `orphan/*`（`pdd-sku-monitor` 等 4 条子分支）仍保存在未删除的原仓库 `Ri1035/box-wms` 中。

## 切换命令

```bash
git fetch origin
git switch orphan/<项目名>
```
