# 构建与部署

> 从本地构建到线上发布的完整流程。

---

## 一、环境要求

| 项 | 要求 |
| --- | --- |
| Node.js | ≥ 18（推荐 20 LTS） |
| 包管理器 | npm |
| 浏览器 | 任意现代浏览器（验证脚本需要 Edge / Chrome） |

```bash
npm install
```

---

## 二、本地构建

```bash
npm run dev          # 开发服务器 http://localhost:5173
npm run build        # 产出 dist/
npm run preview      # 预览产物 http://localhost:4173
```

### 产物结构

```
dist/
├── index.html                       # 入口（资源引用为相对路径 ./assets/...）
├── favicon.svg
└── assets/
    ├── index-*.js                   # 业务代码（约 193 KB，gzip ~66 KB）
    ├── three-*.js# three 独立分包（约 684 KB，gzip ~176 KB）
    └── style-*.css                  # 面板样式（约 28 KB，gzip ~6 KB）
```

**three 单独分包的原因**：只改场景代码时，浏览器可直接复用已缓存的 three，
无需重新下载 684 KB。

**为什么用相对路径**：`vite.config.js` 设 `base: './'`，
这样 `dist/` 丢到任意子目录（含本地 `file://` 之外的任意静态服务器）都不会 404。

---

## 三、部署方式

### 方式 A：Cloudflare Pages Git 集成（推荐）

**不需要 GitHub Actions，也不需要在仓库里配密钥。**

1. [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**
2. 选择本仓库（首次需授权 Cloudflare 访问你的 GitHub）
3. 构建配置：

| 字段 | 值 |
| --- | --- |
| Framework preset | `Vite` |
| Build command | `npm run build` |
| Build output directory | `dist` |

4. 保存后，每次 push 到 `main` 会自动构建并发布。

---

### 方式 B：GitHub Actions 自动部署（仓库已内置）

`.github/workflows/deploy.yml`：push 到 main → `npm ci` → `npm run build` → wrangler 发布。

**需要配置两个 Secret**（Settings → Secrets and variables → Actions → New repository secret）：

| Secret | 值 |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | Cloudflare API Token（权限含 `Cloudflare Pages: Edit`） |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare 账号 ID |

⚠️ **前提**：GitHub 账号需启用 Actions（Settings → Actions → General）。
部分账号会被限制，此时触发返回 `422 Actions has been disabled for this user` —— 改用方式 A 或 C。

---

### 方式 C：本地一条命令

```bash
npm run deploy:local    # = vite build + wrangler pages deploy
```

首次需登录（`npx wrangler login`），或设环境变量免交互：

```bash
CLOUDFLARE_API_TOKEN=xxx CLOUDFLARE_ACCOUNT_ID=yyy npm run deploy:local
```

> **注意**：`push.cjs` 里用了进程内 CONNECT 代理，因为本机 hosts 把
> `github.com` 指向了 `127.0.0.1`。若你的环境不需要，删掉那层代理即可。

---

### 方式 D：任意静态托管

`dist/` 是纯静态产物且全部相对路径，可直接部署到：

- Netlify / Vercel
- GitHub Pages
- 对象存储（OSS / S3）
- Nginx 任意子目录

---

## 四、CI 门禁

`.github/workflows/ci.yml` 在 **PR** 与 **push 到 main** 时触发。

```
┌─ verify ────────────────────────────┐
│ npm ci                              │
│ npm run build                       │
│ node scripts/check-gltf.mjs --json  │ → 上传 gltf-report.json
└─────────────────────────────────────┘
┌─ visual ────────────────────────────┐
│ npm ci                              │
│ npm run build                       │
│ npx playwright install chromium     │
│ node .devtools/visual-regress.cjs   │ → 上传差异热力图 + 报告
│ 有 diff 目录 → 判定失败             │
└─────────────────────────────────────┘
```

### 视觉回归的浏览器路径

CI 上没有预装 Edge/Chrome，workflow 会：

```bash
npx playwright install chromium --with-deps
# 找到路径写入 .devtools/.chromium-path
```

`visual-regress.cjs` 按此顺序查找浏览器：

1. 环境变量 `BROWSER`
2. `.devtools/.chromium-path`
3. 本机 Edge / Chrome

---

## 五、发布前检查清单

```bash
# 1. 完整验证
npm run verify        # = build + check:gltf + visual-regress

# 2. 玩法回归
node .devtools/game-check.cjs

# 3. 更新 CHANGELOG（改了版本的话）
npm run changelog

# 4. 提交
git add -A && git commit
```

### 版本发布流程

```bash
# 1. 改src/core/version.js（VERSION + CHANGELOG 两处）
# 2. 同步 package.json
npm version 1.5.0 --no-git-tag-version

# 3. 重新生成 CHANGELOG.md
npm run changelog

# 4. 构建 + 提交 + 部署
npm run build
git add -A && git commit -m "v1.5.0 ..."
git push
npm run deploy
```

> `CHANGELOG.md` 由 `version.js` 生成，**不要手改** —— 下次生成会覆盖。

---

## 六、线上验证

```bash
node .devtools/online-check.cjs
```

输出线上版本号、HUD 状态、游戏状态、draw call、fps、日志统计、错误列表。

**用户报障时的标准流程**：

1. 让用户在网址后加 `?log=debug`复现
2. 点结算面板的「导出日志」下载 `pastoral-logs-<版本>-<时间戳>.log`
3. 用 `__logDump(200)` 或读文件，文件里带版本号与时间戳

---

## 七、常见问题

**构建后打开 `dist/index.html` 空白？**
浏览器禁止 `file://` 下的 ES Module（CORS）。用 `npm run preview` 或任意静态服务器。

**push 失败 `schannel: server closed abruptly`？**
网络抖动。直接重试即可（本项目实测重试 3 次内成功）。

**`wrangler` 报 `Cannot find module 'miniflare'`？**
npx 缓存损坏。删掉缓存目录后重试：

```bash
rm -rf "$(npm config get cache)/_npx/<hash>"
npm run deploy
```

**Actions 返回 `422 Actions has been disabled`？**
GitHub 账号未启用 Actions，去 Settings → Actions → General 开启。

**部署后资源 404？**
检查 `vite.config.js` 的 `base` 必须是 `'./'`（相对路径），不能是 `'/'`。

**Cloudflare 部署成功但线上还是旧版？**
CDN 有缓存。用部署返回的 `*.pages.dev` 域名访问（那是本次部署的独立地址），
或等 1~2 分钟让主域名刷新。

---

## 八、相关文档

- [DEVELOPMENT.md](./DEVELOPMENT.md) — 开发流程与调试钩子
- [REGISTRY.md](./REGISTRY.md) — 素材登记表与接入方式
- [../TODO.md](../TODO.md) — 开发计划与进度