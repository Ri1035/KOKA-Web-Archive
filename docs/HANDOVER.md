# 转手 / 交接文档（HANDOVER）

本文面向**接手维护本项目的开发者（或未来的 AI 助手）**。读完应能独立：本地运行、定位代码、扩充术语动效 Demo、调整导航、改 AI 助手、发版部署、排查常见问题。

- 线上地址：`https://vibe-coding-kb.pages.dev`
- 源码仓库：GitHub 私有仓库 `Ri1035/vibe-coding-knowledge-base`（分支 `main`）
- 托管：Cloudflare Pages（项目名 `vibe-coding-kb`，生产分支 `main`）
- 当前版本：以 `assets/app.js` 顶部 `APP_VERSION` 与 `CHANGELOG.md` 为准（本文撰写时 v1.9.4）
- 内容基线：**44 篇文章 / 127 张表 / 8 张 Mermaid 图**，任何改动不得破坏

> 安全约定：GitHub / Cloudflare 令牌只放在本地 `.env.local`（权限 600、已 gitignore），**绝不写进代码、提交信息、文档或打包产物**。本文不含任何真实密钥。怀疑泄露用 `grep -RInE 'ghp_|cfat_' .` 扫描并轮换令牌。

---

## 1. 技术栈与架构

纯静态站点 + 一个 Pages Function（AI 助手），**无框架、无构建步骤（除 AI 索引生成脚本）、无外部运行时依赖**。

- 原生 HTML / CSS / JavaScript，SPA 使用 **hash 路由**（形如 `#/a/<文章id>`、首页 `#/`、Demo 深链 `#/a/<id>?demo=<demoId>`）。
- Markdown 渲染：`marked`（本地托管 `assets/vendor/`）。
- 流程图：`mermaid`（本地托管，**按需动态加载**，仅在打开含图文章时注入）。
- 数据：全量内联在 `assets/data.js`，暴露为 `window.KB_DATA`。
- 动效演示：`assets/cases.js`，暴露 `window.KB_CASES / KB_CASE_NORM / KB_DEMOS / KB_DEMO_LIST`。
- AI 助手：`functions/api/ai.js`（Cloudflare Pages Function）+ Workers AI；前端 `assets/assistant.js`（独立 IIFE）。

加载顺序（均 `defer`）：marked → data.js → cases.js → app.js → assistant.js。

### 目录结构

```
kb-deploy/
├── index.html              # 唯一页面骨架（侧栏/顶栏/内容区/TOC/搜索弹层/回顶按钮）
├── assets/
│   ├── app.js              # 路由、渲染、导航编排、搜索(防抖)、轮播、拖拽排序、Demo、回顶、ReducedMotion
│   ├── assistant.js        # AI 助手悬浮窗（拖拽/折叠/隐藏/流式渲染）
│   ├── cases.js            # 术语动效演示库（新增 Demo 主要改这里）
│   ├── data.js             # 权威只读数据 window.KB_DATA（勿手改，见 §9）
│   ├── style.css           # 全部样式（含 v1.9 AI 助手段、v1.9.4 体验优化段）
│   ├── vendor/             # marked.min.js、mermaid.min.js（本地化）
│   └── img/                # 吉祥物 logo/favicon/PWA 图标/manifest
├── functions/
│   ├── api/ai.js           # AI 助手 Pages Function（Llama-3.3-70b-fp8-fast，SSE 流式）
│   └── kb-index.js         # AI 知识索引（自动生成，勿手改；改正文后重跑）
├── scripts/
│   ├── build_data.py       # 从源数据生成 data.js 的一次性构建脚本（源数据在仓库外 ../vibe-site/）
│   └── build_kb_index.js   # 从 data.js 生成 functions/kb-index.js（改正文后必须重跑）
├── docs/
│   ├── PLAN.md             # 项目计划与阶段进度
│   └── HANDOVER.md         # 本文档
├── CHANGELOG.md            # 语义化版本日志（每个版本必须记录）
├── README.md               # 只做项目介绍，不放核心信息
├── package.json            # 仅重打包第三方库时使用
├── wrangler.toml           # Pages 配置：[ai] binding = "AI"（wrangler 4 语法）
├── .env.local              # 本地密钥（gitignore，勿提交）
└── dist/                   # 部署产物（gitignore，由 index.html + assets + docs 复制生成）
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

- 节点 `type`：`group`（纯分组）或 `article`（文章）。**注意：有些 article 同时带 children**（父篇 + 子篇），例如"前端交互效果术语手册"（10 个部分）、"订餐系统产品设计与前端实现"（7 个子篇）。
- 正文中的占位符：
  - `{{SHEET|<复合id>}}` → 内联渲染为结构化表格（127 个）。
  - `{{MERMAID|...}}` → Mermaid 流程图（8 处）。
  - `{{CALLOUT|ico}}`、`{{COLUMNS}}`、`{{EMBED|...}}`、`{{LINK|...}}` 等版式卡片。
- 表格第一列通常是**术语名**，动效 Demo 按它匹配挂载。

---

## 3. 动效演示系统如何工作（最常维护的部分）

文件：`assets/cases.js`，渲染与播放控制在 `app.js`（`renderSheet()`、`caseRow()`、`mountDemo()`、`demoPlay/Pause/Replay()`）。

> 现状（v1.5.0 起）：术语处**只有可播放的动效 Demo**，不再有"产品案例文字 / 代码片段"，也不再用 iframe。播放器是页内固定框体（高 280px，移动端 240px），底部控制条「播放 / 暂停 / 重新播放」。**用户明确不要"产品案例"，要的是可展开窗口 + 加载动效 + 固定框体 + 播放/暂停/重播按钮。**

### 3.1 术语匹配

- `KB_CASE_NORM(term)`：术语转小写并去除空白与标点/符号（保留中英文数字）。
  - 例：`"淡入 Fade In"` → `"淡入fadein"`；`"Magnetic Button"` → `"magneticbutton"`。
- 渲染每个表格行后，用第一列术语归一化结果查 `KB_CASES`；命中就在该行下方插入一条**默认折叠**的"动效演示"行。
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
- **就绪态**（未播放）元素应处于"可见的静止/终态"；只有画布加了 `.playing` 后动画才运行。
- 暂停由全局规则 `.demo-canvas.paused *{animation-play-state:paused}` 统一冻结纯 CSS 动画；JS 驱动（如磁吸、涟漪）要在事件里判断 `canvas.classList.contains('playing')`，或在 `pause` 钩子里复位。
- 重播默认实现：移除 `.playing/.paused` → 强制重排（`void canvas.offsetWidth`）→ 再加 `.playing`。

### 3.3 首页 Demo 聚合入口与深链

- `KB_DEMO_LIST` 由 `DEMOS` 自动生成；首页渲染"可交互 Demo 体验"芯片。
- 每个演示"归属哪篇文章"由 `app.js` 运行时扫描所有文章的表格、按术语自动匹配（`demoArt`），一般不需要手填 `art`；只有当某个演示没有挂到任何表格术语时才回退用 `DEMOS[id].art`。
- 链接形如 `#/a/<文章id>?demo=<demoId>`，`openDemoFromHash()` 会自动展开并触发"重新播放"、滚动定位。

---

## 4. 导航编排（信息架构）

- **词典板块**：按原始树渲染。`sideNode()` 已支持"父篇 + 子篇"层级（带独立折叠箭头）。
- **v1.9.2 已重排章节顺序**（直接在 `assets/data.js` 的树里调整 children 顺序，44/127/8 零变动）：
  - 词典：`Vibe Coding 视觉词典`（上/下篇）→ `Vibe Coding 网页动效词典`（上/中/下）→ `前端交互效果术语手册`（10 部分，总纲）。
  - 项目实战：`入门教程 · 全流程` → `Codex 与编程实战` → `完整产品项目`（含订餐系统，不再单列）→ `页面美化专题` → `Agent 项目实战`。
  - **多子篇父项（术语手册、订餐系统）默认折叠**：`app.js` 中 `sideNode(n, { collapse: ... })` 逻辑控制。
- 项目实战的导航展示层另有 `PROJECT_NAV / PROJECT_SOLO` 常量（按 id 前缀匹配归组 + 兜底"其他实战"），调整分组只改这两个常量。
- 上一篇/下一篇、首页板块卡片、搜索、AI 索引均按重排后的树顺序自动跟随。

---

## 5. 布局、版本号与体验特性（v1.9.x）

- 左右栏收起：`body.side-collapsed`、`body.toc-collapsed`；状态存 `localStorage`（`kb-side-collapsed` / `kb-toc-collapsed`）。内容宽度随收起档位改变（CSS 变量 `--layout-w / --content-w`）。
- 版本号三处同步：`assets/app.js` 顶部 `APP_VERSION`、`index.html` 所有 `?v=x.y.z`、`CHANGELOG.md`。
- **v1.9.4 体验特性**（都在 `app.js` + `style.css` 末尾）：
  - 首页板块卡片**拖拽排序**（HTML5 DnD，`kb-home-order` 持久化；移动端/reduced-motion 禁用）。
  - 首页**精选导读轮播**（`carouselHTML/initCarousel`，6 篇，自动 4.5s、左右键+圆点、悬停暂停、reduced-motion 不自动）。
  - 搜索 **220ms 防抖**（`searchTimer`）。
  - **回到顶部**按钮（`#backTop`，滚动 >420px 显示）。
  - 首屏**骨架屏**（`index.html` 的 `.boot-loading` 静态骨架，JS 渲染后自动替换）。
  - 搜索**空状态**引导（带图标 + 改词建议）。
  - **Reduced Motion**：`REDUCED_MOTION` 常量（`prefers-reduced-motion`）驱动轮播/拖拽/平滑滚动降级；CSS 末尾有全局 `@media (prefers-reduced-motion: reduce)`。

---

## 6. 本地运行

```bash
cd kb-deploy
python3 -m http.server 8099 --bind 127.0.0.1
# 打开 http://127.0.0.1:8099/
```

改静态资源后若浏览器缓存，用查询串强刷：`index.html?z=任意值`。正式发版靠 `index.html` 上的 `?v=x.y.z`。

AI 接口本地调试（需要 Cloudflare 凭证）：`npx wrangler pages dev dist --port 8788`；若报 `Network connection lost`，通常是本地代理环境变量干扰 miniflare，不代表线上问题，**以线上验证为准**。

---

## 7. 发布流程（Cloudflare Pages + GitHub）

前置：本地 `.env.local`（勿提交）内含：

```
GITHUB_TOKEN=<GitHub令牌>
CLOUDFLARE_TOKEN=<Cloudflare令牌>
```

完整流水线（每次发版照此执行）：

```bash
cd kb-deploy
# 1. 若改过正文/数据/章节顺序：重跑 AI 索引并核对基线
node scripts/build_kb_index.js
node -e "…基线核验：文章44/表127/图8…"   # 见 §9 命令

# 2. 改版本号三处（APP_VERSION / index.html ?v= / CHANGELOG.md）

# 3. 语法校验
node --check assets/app.js && node --check assets/cases.js && node --check assets/assistant.js && node --check functions/api/ai.js && node --check scripts/build_kb_index.js

# 4. 生成纯静态产物（dist 含 docs）
rm -rf dist && mkdir dist && cp index.html dist/ && cp -r assets dist && mkdir -p dist/docs && cp docs/PLAN.md docs/HANDOVER.md dist/docs/

# 5. 部署到 Pages 生产分支
set -a; . ./.env.local; set +a
CLOUDFLARE_API_TOKEN="$CLOUDFLARE_TOKEN" \
CLOUDFLARE_ACCOUNT_ID="f1b789793774805c136bd7dfc86febd4" \
npx wrangler pages deploy dist --project-name=vibe-coding-kb --branch=main --commit-dirty=true
# 部署返回形如 https://<hash>.vibe-coding-kb.pages.dev 的预览域名，做线上验证

# 6. 提交并推送（提交者邮箱必须是本人主邮箱 koka2996978242@outlook.com，禁止 noreply）
git add -A && git commit -m "feat(...): ..."
git push "https://x-access-token:${GITHUB_TOKEN}@github.com/Ri1035/vibe-coding-knowledge-base.git" main
# push 前先 fetch 对比，若远端领先需先 rebase
```

> Git 提交者邮箱：`git config user.email koka2996978242@outlook.com`；提交后核验 `git log -1 --pretty='%ae'`，并用 GitHub `GET /user/emails` 确认该邮箱在已验证列表中。

---

## 8. AI 助手（v1.9.x 现状）

- **前端** `assets/assistant.js`（index.html 末尾引用，独立 IIFE，不侵入 app.js）。功能：
  - 吉祥物悬浮球：**拖拽**（>6px 视为拖动，位置存 `kb-ai-pos`）、**折叠**（− 按钮 / 点球 / Esc / 点面板外任意处）、**隐藏**（×，存 `kb-ai-hidden`，点侧边栏首页吉祥物解锁）。
  - **开合双通道**：`pointerup`（区分拖拽）+ **`click` 兜底**（`viaPointer`/`wasDrag` 防双触发）——这是 v1.9.4 修复"无法最小化"的关键，不要删。
  - 面板定位 `placePanel()`：候选右/左/上/下，**自动避让悬浮球**，保证球始终可点。
  - **流式渲染** `streamReply()`：fetch `/api/ai` → 按 `data:` 行解析 SSE → `choices[0].delta.content` 增量渲染（兼容非流式 JSON `reply`）。
- **后端** `functions/api/ai.js`：`POST /api/ai`，body `{prompt, history?, articleId?}`。
  - 模型：`@cf/meta/llama-3.3-70b-instruct-fp8-fast`（非推理、快；**不要换回 GLM-4.7-flash**——那是推理模型又慢又绕）。
  - **流式**：`env.AI.run(MODEL, { messages, max_tokens: 500, stream: true })` → SSE 透传（`text/event-stream`）。
  - **system prompt 精简**：只注入"当前阅读文章标题 + 本文前 14 个表格术语 + 回答规则（先结论、100–300 字、不绕弯、未收录直说、不罗列目录）"。**严禁把整站目录注入**——模型会复读目录、答非所问（v1.9.3 实测结论）。
  - 错误分支：429 额度不足 / 配置异常 / 网络异常，前端有友好提示。
- **知识索引** `functions/kb-index.js`：由 `node scripts/build_kb_index.js` 从 `assets/data.js` 生成（ESM：`export const KB_INDEX = {...}`）。**改正文/章节后必须重跑**，产物随 `functions/` 一起被 `wrangler pages deploy` 自动打包。
- **wrangler.toml**：`[ai] binding = "AI"`（wrangler 4 语法，不是 `[[ai]]`）。
- Workers AI 免费额度：每日 10k neurons；Llama-3.3-70b 单请求约 1–13 neurons（问答约 3–13），正常个人使用够用；超额返回 429。

---

## 9. 内容来源与再生成（备查）

- 源数据与抓取产物在仓库外 `../vibe-site/`（`data.json`、`docs/`、`sheets/`、`build_data.py`、`patch_content.py` 等）。
- 站点用的 `assets/data.js` = `window.KB_DATA = <json>`（由 `vibe-site` 侧脚本包一层）。**改正文两步都要做**：改 `vibe-site/data.json` → 重新生成 `data.js` 拷到 `kb-deploy/assets/`。
- 标题去重在渲染层：`app.js` 的 `stripDuplicateH1(md, title)` 会在正文首个 H1 与文章标题归一化相同时剥离。**不要为了去标题去改数据**。
- 补写正文约定：链接用 `{{LINK|文案|URL}}`、流程图用 `{{MERMAID|…}}`、表格用 `{{SHEET|<id>}}`；新正文不要再写与标题相同的一级标题（页面已统一注入 H1）。
- **内容基线核验命令**（每次改数据后跑）：

```bash
node -e "
const fs=require('fs');
const src=fs.readFileSync('assets/data.js','utf8');
const d=JSON.parse(src.slice(src.indexOf('{'),src.lastIndexOf('}')+1));
let arts=0,t=0,m=0,img=0,vid=0,ifr=0;
function walk(n){ if(n.type==='article')arts++; const c=n.content||'';
  t+=(c.match(/\{\{SHEET\|/g)||[]).length; m+=(c.match(/\{\{MERMAID\|/g)||[]).length;
  img+=(c.match(/<img\b/g)||[]).length; vid+=(c.match(/<video\b/g)||[]).length; ifr+=(c.match(/<iframe\b/g)||[]).length;
  (n.children||[]).forEach(walk); }
d.sections.forEach(s=>walk(s.tree));
console.log({文章:arts,表格:t,Mermaid:m,img,vid,ifr});
// 期望：{文章:44,表格:127,Mermaid:8,img:0,vid:0,ifr:0}
"
```

- 与 git 上一版本比对文章 id 集合（防丢失/新增）：
  `git show HEAD:assets/data.js` 提取 id 集合与本版比对，应完全一致。

---

## 10. 常见问题排查

| 现象 | 原因 / 处理 |
| --- | --- |
| 线上看不到新功能 / Demo | 多为缓存。确认 `index.html` 的 `?v=` 已升版并强刷；`curl -I .../app.js?v=x` 确认 200 |
| 某篇文章在左导航消失 | 检查导航兜底是否被误删；项目实战分组用 id **前缀**匹配；核对唯一链接数应为 44 |
| 演示没出现在某术语下 | 归一化没对上。控制台用 `KB_CASE_NORM('术语')` 查看 key，与 `CASES` 的键比对 |
| Demo 不显示 / 样式串台 | 选择器必须以 `%S%`（画布根）开头，关键帧用 `k-<id>` 前缀；不要引用外网资源；展开才挂载，检查 `mount` 是否报错 |
| Mermaid 不显示 | 打开含图文章才会加载 vendor；解析失败降级为代码块（检查源语法） |
| AI 助手点了没反应 / 收不回 | 检查 `assistant.js` 的 click 兜底是否被删；面板是否遮住球（`placePanel` 避让逻辑） |
| AI 回答慢 / 复读目录 | 模型被换成推理模型，或 system prompt 又注入了整站目录；恢复 Llama-3.3-70b-fp8-fast + 精简 prompt |
| `/api/ai` 返回 429 | Workers AI 额度不足（10k neurons/日），稍后再试或换更小模型 |
| `wrangler pages deploy` fetch failed | 网络/代理波动，重试即可 |
| 怀疑密钥泄露 | `grep -RInE 'ghp_|cfat_' .` 扫描；到对应平台轮换令牌 |

---

## 11. 版本历史（v1.9.x 主线）

- **v1.9.0** AI 助手第一版：Pages Function + Workers AI（GLM-4.7-flash），内置知识索引轻量 RAG。
- **v1.9.1** 吉祥物悬浮窗：拖拽（位置记忆）/ 折叠 / 隐藏（点侧边栏吉祥物解锁），Esc 折叠。
- **v1.9.2** 章节顺序重排（见 §4），多子篇父项默认折叠，内容零改动（44/127/8 核验）。
- **v1.9.3** AI 提速：Llama-3.3-70b-fp8-fast + SSE 流式（首字 ~1s）+ system prompt 去目录注入；面板避让悬浮球、点外部收回。
- **v1.9.4** 体验优化六件套（拖拽排序 / 精选导读轮播 / 搜索防抖 / 回到顶部 / 骨架屏与空状态 / Reduced Motion）+ 悬浮球 click 兜底（修"无法最小化"）。

更早版本见 `CHANGELOG.md`。

---

## 12. 当前待办 / 下一步建议（接手后优先级参考）

**高价值（建议先做）**
1. **搜索命中表格术语**：目前搜索索引（`app.js` 的 `searchIndex`）只索引文章正文 `plainText(a.content)`，`{{SHEET|...}}` 会被替换成"数据表"字样——**词典 127 张表格里的术语词条搜不到**。建议把表格 rows 并入搜索索引，并让搜索可命中 Demo 名（`KB_DEMO_LIST`）。
2. **AI 回答标注来源**：回答后附"依据《某篇 / 某术语表》"，后端已能拿到命中文章，实现简单、可信度提升明显。
3. **继续上次阅读**：记住最后阅读的文章 id（`localStorage`），回访自动定位/侧栏高亮。

**中等价值**
4. PWA 离线缓存 + 可安装（`site.webmanifest` 已存在，缺 Service Worker）。
5. 暗色模式（当前只有暖色浅色主题）。
6. GitHub Actions 自动部署（push main → 自动 wrangler deploy），省去手动步骤。

**锦上添花**
7. AI 面板术语快捷 chips（跟随当前文章）、回答"重新生成"、复制当前页链接、按 PLAN 阶段 5 继续补术语 Demo（当前 49 个）。

**用户硬性要求（必须遵守）**
- 去除一切 AI 水印 / agent 水印（页面、代码、注释不留"由 AI 生成"类标识与署名）。
- 密钥走环境变量，绝不硬编码 / 提交 / 进打包产物。
- 提交者邮箱必须是 koka2996978242@outlook.com（已验证邮箱）。
- 版本语义化、小步提交、CHANGELOG 必更；README 只做项目介绍。
- 内容基线 44/127/8 不可破坏；正文与章节顺序改动需核验后提交。
