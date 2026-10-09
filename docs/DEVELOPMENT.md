# DEVELOPMENT — 开发与组件发布流程

## 1. 环境要求

- Node.js 22+（与部署环境一致）、npm 10+、git 2.3+。
- 无需任何密钥即可完成本地开发、构建与收录更新。

## 2. 常用命令

| 命令 | 作用 |
| --- | --- |
| `npm install` | 安装依赖 |
| `npm run dev` | 启动本地开发服务器 |
| `npm run build` | 类型检查 + 生产构建，产物 `dist/` |
| `npm run preview` | 本地预览构建产物 |
| `npm run fetch:vendor` | sparse 抓取/更新官方仓库到 `vendor/` |
| `npm run sync` | 由 `vendor/` 同步生成 `src/antd-source/` 与 manifest、日志 |
| `npm run sync:all` | 抓取更新 + 同步，一步完成跟版 |
| `npm run sync:refresh` | 直接对已抓取仓库 `pull` 后同步 |

## 3. 日常开发流程

1. 新建分支或在工作区小步修改；一次只解决一个问题。
2. 改完运行 `npm run build`，确认 `tsc --noEmit` 与打包通过。
3. 涉及页面改动时 `npm run preview` 并做浏览器验证：渲染数量、控制台错误、关键交互。
4. 更新 `CHANGELOG.md`、`TODO.md`，必要时更新 `logs/build.log`。
5. 按逻辑拆成小步 commit，最后在版本节点打 tag。

## 4. 更新上游组件（跟版）流程

1. `npm run sync:all`：脚本抓取官方最新 `components/button`，计算 sha256，重建 `src/antd-source/` 并生成 manifest，同时写入 `logs/sync.log`。
2. 若上游引入新依赖或新的内部模块引用：
   - 新第三方依赖 → 安装并写入 `package.json`；
   - 新内部模块 → 在 `.dumi/` 增补等价 shim，**不改演示源码**。
3. `npm run build` + 浏览器验证全部演示可渲染、无报错。
4. 在 CHANGELOG 记录来源 commit 变化与影响范围。

## 5. 收录新增组件（未来）

1. 将同步脚本参数化，接收组件名；收录目录按组件名隔离。
2. 为该组件补充页面/路由与索引卡片。
3. 每个组件独立生成 manifest，并在索引页汇总统计。
4. 未完成多组件改造前，不手动堆放第二个组件目录。

## 6. 提交与发布

- 提交信息采用约定式格式：`feat:` / `fix:` / `docs:` / `style:` / `refactor:` / `chore:`。
- 提交作者邮箱固定为 `koka299697824514@outlook.com`。
- 版本号遵循 `v主.次`、逢 10 进 1（见 AGENTS.md）；在版本节点 `git tag vX.Y`。
- 凭据只通过环境变量在推送命令中临时注入，remote 保持不含密钥的干净 URL。
- 推送 `main` 与 tag 后由 Cloudflare Pages 发布，详见 `DEPLOYMENT.md`。

## 7. 完成定义（DoD）

- 指定范围全部完成且无任务外改动。
- 构建/类型检查通过，页面实机验证无关键错误。
- CHANGELOG、TODO、logs 已更新并随代码提交。
- 无密钥硬编码、无 AI 水印、收录来源可追溯。
