# 转手 / 交接文档（HANDOVER）

本文面向**接手维护本项目的开发者（或未来的 AI 助手）**。读完应能独立：本地运行、定位代码、扩充术语动效 Demo、调整导航、发版部署、排查常见问题。

- 线上地址：`https://vibe-coding-kb.pages.dev`
- 源码仓库：GitHub 私有仓库 `Ri1035/vibe-coding-knowledge-base`（分支 `main`）
- 托管：Cloudflare Pages（项目名 `vibe-coding-kb`，生产分支 `main`）
- 当前版本：以 `assets/app.js` 顶部 `APP_VERSION` 与 `CHANGELOG.md` 为准

> 安全约定：GitHub / Cloudflare 令牌只放在本地 `.env.local`（权限 600、已 gitignore），**绝不写进代码、提交信息、文档或打包产物**。本文不含任何真实密钥。

---

## 1. 技术栈与架构

纯静态站点，**无构建步骤、无后端、无外部运行时依赖**。

- 原生 HTML / CSS / JavaScript，SPA 使用 **hash 路由**（形如 `#/a/<文章id>`、首页 `#/`）。
- Markdown 渲染：`marked`（本地托管 `assets/vendor/`）。
- 流程图：`mermaid`（本地托管，**按需动态加载**，仅在打开含图文章时注入）。
- 数据：全量内联在 `assets/data.js`，暴露为 `window.KB_DATA`。
- 动效演示：独立的 `assets/cases.js`，暴露 `window.KB_CASES / KB_CASE_NORM / KB_DEMOS / KB_DEMO_LIST`。

加载顺序（均 `defer`）：marked → data.js → cases.js → app.js。

### 目录结构

```
kb-deploy/
├── index.html            # 唯一页面骨架（侧栏/顶栏/内容区/TOC/搜索弹层）
├── assets/
│   ├── app.js            # 路由、渲染、导航编排、案例挂载、搜索、Demo、布局
│   ├── cases.js          # 术语动效演示库（新增 Demo 主要改这里）
│   ├── data.js           # 权威只读数据 window.KB_DATA（勿手改）
│   ├── style.css         # 全部样式
│   ├── vendor/           # marked.min.js、mermaid.min.js（本地化）
│   └── img/              # 吉祥物 logo/favicon/PWA 图标/manifest
├── scripts/
│   └── build_data.py     # 从源数据生成 data.js 的一次性构建脚本
├── docs/
│   ├── PLAN.md           # 项目计划与阶段进度
│   └── HANDOVER.md       # 本文档
├── CHANGELOG.md
├── package.json          # 仅在需要重打包第三方库时使用
├── .env.local            # 本地密钥（gitignore，勿提交）
└── dist/                 # 部署产物（gitignore，由 index.html + assets 复制生成）
```

---

## 2. 数据模型（`window.KB_DATA`）

```jsonc
{
  "meta": { "title": "...", "articleCount": 44, "tableCount": 127, "diagramCount": 8 },
  "sections": [
    { "id": "dict", "name": "Vibe Coding 词典", "tree": { "id", "title", "type", "children": [...] } },
    { "id": "projects", "name": "Vibe coding 项目实战", "tree": { ... } }
  ],
  "tables": {
    "<复合id>": { "headers": ["术语","效果说明","给 AI 的描述话术…","典型场景"],
                  "rows": [ ["淡入 Fade In", "...", "...", "..."] , ... ] }
  }
}
```

要点：

- 节点 `type`：`group`（纯分组）或 `article`（文章）。**注意：有些 article 同时带 children**（父篇 + 子篇），例如“前端交互效果术语手册”（10 个部分）、“订餐系统产品设计与前端实现”（7 个子篇）。
- 正文中的占位符：
  - `{{SHEET|<复合id>}}` → 内联渲染为结构化表格（127 个）。
  - `{{MERMAID|...}}` → Mermaid 流程图（8 处）。
  - `{{CALLOUT|ico}}`、`{{COLUMNS}}`、`{{EMBED|...}}`、`{{LINK|...}}` 等版式卡片。
- 表格第一列通常是**术语名**，案例就是按它匹配挂载的。

---

## 3. 动效演示系统如何工作（最常维护的部分）

文件：`assets/cases.js`，渲染与播放控制在 `app.js`（`renderSheet()`、`caseRow()`、`mountDemo()`、`demoPlay/Pause/Replay()`）。

> 现状（v1.5.0 起）：术语处**只有可播放的动效 Demo**，不再有“产品案例文字 / 代码片段”，也不再用 iframe。播放器是页内固定框体（高 280px，移动端 240px），底部控制条「播放 / 暂停 / 重新播放」。

### 3.1 术语匹配

- `KB_CASE_NORM(term)`：术语转小写并去除空白与标点/符号（保留中英文数字）。
  - 例：`"淡入 Fade In"` → `"淡入fadein"`；`"Magnetic Button"` → `"magneticbutton"`。
- 渲染每个表格行后，用第一列术语归一化结果查 `KB_CASES`；命中就在该行下方插入一条**默认折叠**的“动效演示”行。
- 因此**新增演示不用改正文、不用改表**，只要保证术语归一化后一致。

### 3.2 新增一个动效演示（两步）

1. 在 `cases.js` 的 `DEMOS` 对象里加一项，字段：

```js
myeffect: {
  title: "中文名 English",          // 芯片与标题展示
  hint: "播放后……的操作提示",        // 可选，显示在控制条右侧
  body: '<div class="el">…</div>',  // 注入固定画布的 DOM（不要引外网资源）
  css:
    "%S%{display:grid;place-items:center}" +
    "%S% .el{opacity:1}" +
    "%S%.playing .el{animation:k-myeffect .6s ease both}" +
    "@keyframes k-myeffect{from{opacity:0}to{opacity:1}}",
  // 以下钩子均可选；纯 CSS 动画不写也能用（默认切 .playing/.paused）
  mount:   function (box, canvas) { /* 首次展开注入后绑定事件，只执行一次 */ },
  play:    function (box, canvas) { /* 点播放 */ },
  pause:   function (box, canvas) { /* 点暂停（需手动清状态时） */ },
  replay:  function (box, canvas) { /* 点重新播放（需自定义重启时） */ }
}
```

2. 在文件底部把它挂到术语：`add("术语名（与表格第一列一致）", "myeffect");`

作用域约定（**务必遵守，避免多个演示互相污染**）：

- CSS 里用 `%S%` 代表画布根，构建时会被替换成 `[data-d="myeffect"]`；选择器都要以它开头。
- `@keyframes` 名字统一加 `k-<id>` 前缀（如 `k-myeffect`），不要用通用名。
- **就绪态**（未播放）元素应处于“可见的静止/终态”；只有画布加了 `.playing` 后动画才运行。
- 暂停由全局规则 `.demo-canvas.paused *{animation-play-state:paused}` 统一冻结纯 CSS 动画；
  JS 驱动（如磁吸、涟漪）要在事件里判断 `canvas.classList.contains('playing')`，或在 `pause` 钩子里复位。
- 重播默认实现：移除 `.playing/.paused` → 强制重排（`void canvas.offsetWidth`）→ 再加 `.playing`。

### 3.3 首页 Demo 聚合入口与深链

- `KB_DEMO_LIST` 由 `DEMOS` 自动生成；首页渲染“可交互 Demo 体验”芯片。
- 每个演示“归属哪篇文章”由 `app.js` 在运行时扫描所有文章的表格、按术语自动匹配（`demoArt`），
  **一般不需要手填 `art`**；只有当某个演示没有挂到任何表格术语时，才回退用 `DEMOS[id].art`。
- 链接形如 `#/a/<文章id>?demo=<demoId>`，`openDemoFromHash()` 会自动展开并触发“重新播放”、滚动定位。

---

## 4. 导航编排（信息架构整理在哪里改）

- **词典板块**：按原始树渲染。`sideNode()` 已支持“父篇 + 子篇”层级（带独立折叠箭头），因此术语手册十部分、订餐七子篇都可达。
- **项目实战板块**：原始 19 篇平铺，`app.js` 用两个常量在**导航展示层**归组（不动数据）：
  - `PROJECT_NAV`：主题分组数组（标题 + 文章 id 前缀列表，使用**前缀匹配**，兼容完整 token）。
  - `PROJECT_SOLO`：单独成组的专题（订餐系统、页面美化）。
  - **兜底逻辑**：任何没被覆盖的文章自动进入“其他实战”分组，确保 44 篇一篇都不从导航消失。
- 当前分组：入门教程·全流程 / Codex 与编程实战 / 完整产品项目 / Agent 项目实战（默认折叠）；订餐系统专题、页面美化专题（可折叠）。
- 想调整分组：只改 `PROJECT_NAV / PROJECT_SOLO` 里的标题与 id 前缀即可，文章会自动归类。

---

## 5. 布局与版本号

- 左右栏收起：`body.side-collapsed`、`body.toc-collapsed`；状态存 `localStorage`（`kb-side-collapsed` / `kb-toc-collapsed`）。
- 内容宽度随收起档位改变（CSS 变量 `--layout-w / --content-w`）。
- 版本号：只改 `app.js` 顶部 `APP_VERSION`，侧边栏徽标 `#appVersion` 自动渲染。

---

## 6. 本地运行

```bash
cd kb-deploy
python3 -m http.server 8099 --bind 127.0.0.1
# 打开 http://127.0.0.1:8099/
```

改静态资源后若浏览器缓存，用查询串强刷：`index.html?z=任意值`。正式发版靠 `index.html` 上的 `?v=x.y.z`。

---

## 7. 发布流程（Cloudflare Pages + GitHub）

前置：本地 `.env.local`（勿提交）内含：

```
GIT_AUTHOR_EMAIL=本人邮箱
GITHUB_TOKEN=你的GitHub令牌
CLOUDFLARE_TOKEN=你的Cloudflare令牌
```

1. 改版本号三处（`APP_VERSION`、`index.html` 的 `?v=`、`CHANGELOG.md`）。
2. 本地校验与手测：
   ```bash
   node --check assets/app.js && node --check assets/cases.js
   ```
3. 生成纯静态产物：
   ```bash
   rm -rf dist && mkdir dist && cp index.html dist/ && cp -r assets dist/
   ```
4. 部署到 Pages 生产分支：
   ```bash
   set -a; . ./.env.local; set +a
   CLOUDFLARE_API_TOKEN="$CLOUDFLARE_TOKEN" \
   CLOUDFLARE_ACCOUNT_ID=<账户id> \
   npx wrangler pages deploy dist --project-name=vibe-coding-kb \
     --branch=main --commit-dirty=true
   ```
5. 小步提交并推送（remote 使用不含 token 的干净 URL，推送时临时带 token）：
   ```bash
   git add -A && git commit -m "feat(...): ..."
   git push "https://<用GITHUB_TOKEN临时拼接>@github.com/Ri1035/vibe-coding-knowledge-base.git" main
   ```
6. 线上强刷复验（含 `?v=` 资源、案例、Demo 深链、44 篇可达）。

> Git 提交者邮箱必须是本人已验证主邮箱（禁止 noreply）。首次配置：`git config user.email <本人邮箱>`。

---

## 8. 常见问题排查

| 现象 | 原因 / 处理 |
| --- | --- |
| 线上看不到新功能 / Demo | 多为缓存。确认 `index.html` 的 `?v=` 已升版并强刷；用 `curl -I .../app.js?v=x` 确认 200 |
| 某篇文章在左导航消失 | 检查是否误删了导航兜底；项目实战分组用 id **前缀**匹配；核对唯一链接数应为 44 |
| 演示没出现在某术语下 | 归一化没对上。控制台用 `KB_CASE_NORM('术语')` 查看 key，与 `CASES` 的键比对 |
| Demo 不显示 / 样式串台 | 选择器必须以 `%S%`（画布根）开头，关键帧用 `k-<id>` 前缀；不要引用外网资源；展开才挂载，检查 `mount` 是否报错 |
| Mermaid 不显示 | 打开的是含图文章才会加载 vendor；解析失败会降级为代码块（检查源语法） |
| 怀疑密钥泄露 | `grep -RInE 'ghp_|cfat_' . # 令牌特征前缀扫描`；并到对应平台轮换令牌 |

---

## 9. 内容来源与再生成（备查）

- 源数据与抓取产物在仓库外的 `../vibe-site/`（`data.json`、`docs/`、`sheets/`、`build_data.py` 等）。
- `scripts/build_data.py` 负责把源数据转成站点使用的 `assets/data.js`。一般维护**不需要重跑**；仅当飞书原文更新、需要重新同步时才使用，重跑后必须重新核对第 3 节内容基线，并重新执行广告/水印清理。

### 9.1 v1.6.0 内容补正的实际做法（重要）

- `build_data.py` 的产物是 `vibe-site/data.json`；站点用的 `assets/data.js` 是在其外面包一层
  `window.KB_DATA = <json>`（见 `vibe-site/patch_content.py` 末尾同款写法）。**改正文后两步都要做**：改 `data.json` → 重新生成 `data.js` 拷到 `kb-deploy/assets/`。
- v1.6.0 的 4 篇空壳实战文补写、空白分栏清理由一次性脚本 `vibe-site/patch_content.py` 完成（改前备份为 `data.json.bak_v15`）。后续若再补正文，优先直接编辑 `data.json` 对应节点 `content`，再重生成 `data.js`。
- **标题去重在渲染层，不在数据里**：`app.js` 的 `stripDuplicateH1(md, title)` 会在正文首个 H1 与文章标题归一化相同时剥离它，解决 25 篇标题重复。不要为了去标题去改 `data.json`。
- 补写实战文时链接一律用 `{{LINK|文案|URL}}` 占位、流程图用 `{{MERMAID|…}}`，与全站渲染约定一致；新正文不要再写与标题相同的一级标题（页面已统一注入 H1）。
- 每次改完数据核对：文章 44（词典 16 + 实战 28）、表 127、Mermaid 8、正文无原始 `img/video/iframe`。

---

## 10. v1.9.0 AI 助手（Pages Function + Workers AI）

- 前端 `assets/assistant.js`（index.html 引用，独立 IIFE，不侵入 app.js）；样式在 `style.css` 末尾「v1.9 AI 助手」段。
- 后端 `functions/api/ai.js`：`POST /api/ai`，body `{prompt, history?, articleId?}` → `{reply}`；system prompt 由 `functions/kb-index.js`（自动生成）拼装；模型 `@cf/zai-org/glm-4.7-flash`（原 `qwen1.5-14b-chat-awq` 已于 2025-10 弃用）。
- **生成索引**：`node scripts/build_kb_index.js`（从 `assets/data.js` 提取文章标题 + 表格术语，产物 `functions/kb-index.js`）。改过正文/数据后重跑。
- **部署注意**：`wrangler.toml` 用 wrangler 4 语法 `[ai] binding = "AI"`（不是 `[[ai]]`）；`wrangler pages deploy dist` 会自动打包 `functions/`。线上验证 `/api/ai`：`curl -X POST https://vibe-coding-kb.pages.dev/api/ai -H 'content-type: application/json' -d '{"prompt":"hi"}'`。
- **本地 dev**：`npx wrangler pages dev dist --port 8788`；若出现 `Network connection lost`，通常是本地代理环境变量干扰 miniflare，不代表线上问题，以线上验证为准。
- Workers AI 免费额度：每日 10k neurons，超额返回 429（前端已给友好提示）。
