#!/usr/bin/env bash
# 拉取/更新 ant-design 官方源码缓存（sparse checkout，仅 Button 组件与 LICENSE）
# 产物位于 vendor/_antd-src，该目录不入库；执行后再运行 npm run sync 生成收录文件
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
VENDOR="$ROOT/vendor/_antd-src"

if [ -d "$VENDOR/.git" ]; then
  echo "[fetch-vendor] 更新已有仓库..."
  git -C "$VENDOR" pull --ff-only
else
  echo "[fetch-vendor] sparse 拉取 ant-design 官方仓库..."
  mkdir -p "$ROOT/vendor"
  git clone --depth=1 --filter=blob:none --sparse \
    https://github.com/ant-design/ant-design.git "$VENDOR"
  git -C "$VENDOR" sparse-checkout set components/button LICENSE
fi

echo "[fetch-vendor] 当前 commit: $(git -C "$VENDOR" rev-parse HEAD)"
