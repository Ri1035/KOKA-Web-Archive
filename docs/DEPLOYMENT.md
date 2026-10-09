# DEPLOYMENT — Cloudflare Pages 部署说明

产物为纯静态文件，托管于 Cloudflare Pages，源码由 GitHub 管理。构建在平台侧或本地均可完成，无需服务端。

## 0. 当前部署

- Pages 项目：`antd-button-mirror`，生产分支 `main`。
- 生产地址：<https://antd-button-mirror.pages.dev/>
- 源码仓库：<https://github.com/Ri1035/antd-button-mirror>
- 当前发布：v1.0，首次部署经 Wrangler 直传 `dist` 完成（见 `logs/deploy.log`）；后续可在控制台接入 Git 集成实现合入 main 自动发布。

## 1. 构建约定

| 配置项 | 值 |
| --- | --- |
| 框架预设 | None（静态） |
| 构建命令 | `npm run build` |
| 输出目录 | `dist` |
| Node 版本 | `22` |
| 依赖安装 | `npm install`（含 lockfile） |

运行站点不依赖任何环境变量；环境变量仅在「推送 / 部署」的管理动作中使用，不写进仓库。

## 2. 方式 A：Git 集成（推荐，合入 main 自动发布）

一次性接入（涉及 Cloudflare 与 GitHub 之间的账号授权，需在控制台完成）：

1. 登录 Cloudflare Dashboard → Workers & Pages → 创建 → Pages → 连接 Git。
2. 授权并选择 GitHub 仓库 `antd-button-mirror`。
3. 生产分支设为 `main`，按上表填写构建命令、输出目录、Node 版本。
4. 保存并部署；此后每次合入 `main` 自动构建发布，版本 tag（如 `v1.0`）保留在 GitHub。

## 3. 方式 B：Wrangler 直传（无需连接 Git，立即上线）

在本地或 CI 中使用 API Token 直接上传 `dist`。Token 与 Account ID 只通过环境变量提供：

```bash
export CLOUDFLARE_API_TOKEN=xxx      # 在 shell/CI 的安全环境中注入，不写入文件
export CLOUDFLARE_ACCOUNT_ID=xxx     # 可由 token 调用 /accounts 接口取得
npm run build
npx wrangler pages deploy dist \
  --project-name=antd-button-mirror \
  --branch=main \
  --commit-dirty=true
```

- 首次执行若项目不存在，Wrangler 会按当前账号创建 Pages 项目。
- 预览地址形如 `https://<branch>.<project>.<account>.pages.dev`，生产别名在项目首次部署后生成。
- 也可用接口创建项目：`POST https://api.cloudflare.com/client/v4/accounts/<account_id>/pages/projects`。

## 4. 凭据与安全

- `CLOUDFLARE_API_TOKEN` 仅授予 Pages 编辑权限所需最小范围；`GITHUB_TOKEN` 仅用于推送。
- 凭据一律环境变量注入，禁止写入代码、配置、日志、提交，也不写入 `.git/config`。
- 凭据一旦在聊天、截图或日志中暴露，用完应及时在对应平台轮换。

## 5. 发布后验证

1. 打开 Pages 域名，确认站点 200 可访问、标题正确。
2. 确认演示栅格渲染 16 张卡片，控制台无错误。
3. 抽查「查看代码 / 复制」与至少一个含特殊依赖的演示（波纹、语义样式）。
4. 自定义域名（如需要）在 Pages 项目 → Custom domains 中绑定并按提示配置 DNS。

## 6. 常见问题

- **构建 Node 版本不符**：在 Pages 环境变量设置 `NODE_VERSION=22`。
- **页面空白 / 资源 404**：确认输出目录为 `dist`，且站点部署在域名根路径（当前资源使用根相对路径）。
- **Wrangler 鉴权失败**：检查 token 权限、account id 与环境变量是否在当前 shell 生效。
- **演示缺少样式**：确认 `antd/dist/reset.css` 已在入口引入且构建未报错。
