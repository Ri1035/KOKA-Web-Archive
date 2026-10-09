#!/usr/bin/env bash
# 标准化单批发版：小步提交 -> 打 tag -> 推送 GitHub -> 部署 Cloudflare Pages
# 凭据全部从环境变量读取，不写入任何文件或 git 配置：
#   GH_TOKEN / CF_TOKEN / CF_ACCOUNT
# 用法： bash scripts/release.sh <版本次号> "<feat 提交信息>"
#   例：  bash scripts/release.sh 3 "ingest layout group"
set -euo pipefail

V="$1"
FEATMSG="$2"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

if [ -z "${GH_TOKEN:-}" ] || [ -z "${CF_TOKEN:-}" ] || [ -z "${CF_ACCOUNT:-}" ]; then
  echo "缺少环境变量 GH_TOKEN / CF_TOKEN / CF_ACCOUNT" >&2
  exit 1
fi

# 1) 收录产物与依赖（若有变更）
git add src/antd-source scripts/components.plan.json package.json package-lock.json src/.dumi
git commit -q -m "feat(registry): ${FEATMSG}" || echo "无源码类变更，跳过"

# 2) 文档与日志（若有变更）
git add CHANGELOG.md TODO.md logs
git commit -q -m "chore: release v${V}" || echo "无文档类变更，跳过"

# 3) 打版本 tag（v主.次，禁止三段式）
git tag -a "v${V}" -m "v${V}"

# 4) 推送（凭据仅本次注入）
BASIC=$(printf 'x-access-token:%s' "$GH_TOKEN" | base64)
git -c http.extraHeader="Authorization: basic ${BASIC}" push origin main
git -c http.extraHeader="Authorization: basic ${BASIC}" push origin "v${V}"
unset BASIC

# 5) 部署到 Cloudflare Pages（dist 需已在发布前构建并验证）
export CLOUDFLARE_API_TOKEN="${CF_TOKEN}"
export CLOUDFLARE_ACCOUNT_ID="${CF_ACCOUNT}"
npx -y wrangler@latest pages deploy dist \
  --project-name=antd-button-mirror \
  --branch=main \
  --commit-dirty=true

echo "✅ v${V} 已推送并部署"
