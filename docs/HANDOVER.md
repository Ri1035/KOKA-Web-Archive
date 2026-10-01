# 转手 / 交接文档（HANDOVER）

本文面向**接手维护本项目的开发者（或未来的 AI 助手）**。读完应能独立：本地运行、定位代码、扩充术语案例与 Demo、调整导航、发版部署、排查常见问题。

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
- 案例：独立的 `assets/cases.js`，暴露 `window.KB_CASES / KB_CASE_NORM / KB_DEMOS / KB_DEMO_LIST`。

加载顺序（均 `defer`）：marked → data.js → cases.js → app.js。

### 目录结构

```
kb-deploy/
├── index.html            # 唯一页面骨架（侧栏/顶栏/内容区/TOC/搜索弹层）
├── assets/
│   ├── app.js            # 路由、渲染、导航编排、案例挂载、搜索、Demo、布局
│   ├── cases.js          # 术语案例库 + 可交互 Demo（后续主要在这里扩充）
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

## 3. 案例系统如何工作（最常维护的部分）

文件：`assets/cases.js`，渲染逻辑在 `app.js` 的 `renderSheet()` 与 `caseRow()`。

### 3.1 术语匹配

- `KB_CASE_NORM(term)`：把术语转小写并去除空白与标点/符号（保留中英文数字）。
  - 例：`"淡入 Fade In"` → `"淡入fadein"`；`"Magnetic Button"` → `"magneticbutton"`。
- 渲染每个表格行后，用第一列术语的归一化结果去 `KB_CASES` 查找；命中就在该行下方插入一条**默认折叠**的案例卡。
- 因此**新增案例不用改正文、不用改表**，只要保证 key 归一化后与术语一致。

### 3.2 新增一个“案例 + 代码”条目

在 `cases.js` 的 `CASES` 区调用：

```js
add("Hover Lift", {
  product: "Vercel / Stripe 定价卡片、商品卡片网格", // 真实产品案例
  note: "悬停时上浮几像素、阴影加深，表达可点击性。",   // 效果解读
  code: { lang: "css", text: ".card:hover{...}" }      // 可复制片段（可选）
  // demo: "hoverLift"                                  // 可选：指向 DEMOS 的 key
});
```

要求：`product` 必须是真实存在的产品/场景，不要编造；代码片段可直接运行或落地，附必要注释。

### 3.3 新增一个“可交互 Demo”

1. 在 `DEMOS` 对象中加一项，`html` 必须是**完整自包含 HTML 文档**（内联 CSS/JS，不引用外网）：

```js
hoverLift: {
  title: "悬停上浮 Hover Lift",
  art: "C0uId6Qluos9AKxH2KDcX0ywnWb", // 归属文章 id（决定首页入口跳到哪篇）
  html: "<!doctype html><html>...<\/html>"
}
```

2. 在对应术语的案例条目里写 `demo: "hoverLift"`。
3. Demo 运行在 `<iframe sandbox="allow-scripts" loading="lazy">` 中，点击“运行”才注入 `srcdoc`，默认不加载。
4. 若该 Demo 属于其它文章，务必显式写 `art`（默认归属“第一部分：视觉与Motion”）。

注意：`cases.js` 用字符串拼 HTML，脚本闭合标签要写成 `"<\/script>"`，避免提前闭合。

### 3.4 首页 Demo 聚合入口

`KB_DEMO_LIST` 由 `DEMOS` 自动生成；首页渲染“可交互 Demo 体验”芯片。链接为：

```
#/a/<art>?demo=<demoId>
```

`app.js` 的 `openDemoFromHash()` 会在文章渲染后自动展开该案例并点击运行、滚动定位。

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
| 案例没出现在某术语下 | 归一化没对上。控制台用 `KB_CASE_NORM('术语')` 查看 key，与 `CASES` 的键比对 |
| Demo 白屏 / 不运行 | `html` 必须完整文档；脚本闭合用 `<\/script>`；只允许 `allow-scripts`，不要依赖外网资源 |
| Mermaid 不显示 | 打开的是含图文章才会加载 vendor；解析失败会降级为代码块（检查源语法） |
| 怀疑密钥泄露 | `grep -RInE 'ghp_|cfat_' . # 令牌特征前缀扫描`；并到对应平台轮换令牌 |

---

## 9. 内容来源与再生成（备查）

- 源数据与抓取产物在仓库外的 `../vibe-site/`（`data.json`、`docs/`、`sheets/`、`build_data.py` 等）。
- `scripts/build_data.py` 负责把源数据转成站点使用的 `assets/data.js`。一般维护**不需要重跑**；仅当飞书原文更新、需要重新同步时才使用，重跑后必须重新核对第 3 节内容基线，并重新执行广告/水印清理。
