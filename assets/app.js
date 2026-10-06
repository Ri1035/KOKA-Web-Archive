/* Vibe Coding knowledge base — static reader */
(function () {
  "use strict";
  /* 发版时同步修改：① 本版本号  ② index.html 中 css/js 引用的 ?v= 参数 */
  const APP_VERSION = "1.10.0";
  const KB = window.KB_DATA;
  if (!KB) { document.getElementById("content").innerHTML = "<p>数据加载失败。</p>"; return; }

  /* ---------- helpers ---------- */
  const esc = (s) => String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  const escAttr = esc;
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const REDUCED_MOTION = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- flatten / index ---------- */
  const sections = KB.sections || [];
  const nodeById = new Map();
  const parentOf = new Map();
  const sectionOf = new Map();
  const pathOf = new Map();
  const flatArticles = [];

  function walk(node, section, ancestors) {
    nodeById.set(node.id, node);
    sectionOf.set(node.id, section);
    pathOf.set(node.id, ancestors.slice());
    (node.children || []).forEach(function (ch) {
      parentOf.set(ch.id, node.id);
      walk(ch, section, ancestors.concat([node]));
    });
    if (node.type === "article") flatArticles.push(node);
  }
  sections.forEach(function (sec) {
    const root = sec.tree;
    if (root) {
      nodeById.set(root.id, root);
      sectionOf.set(root.id, sec);
      pathOf.set(root.id, []);
      (root.children || []).forEach(function (ch) {
        parentOf.set(ch.id, root.id);
        walk(ch, sec, [root]);
      });
    }
  });

  /* ---------- markdown ---------- */
  const renderer = new marked.Renderer();
  renderer.code = function (obj) {
    const text = (obj && obj.text != null) ? obj.text : obj;
    const lang = (obj && obj.lang) || "";
    return '<div class="code-wrap">' +
      (lang ? '<span class="lang-tag">' + esc(lang) + "</span>" : "") +
      '<pre><code' + (lang ? ' class="language-' + escAttr(lang) + '"' : "") + ">" +
      esc(text).replace(/\n$/, "") +
      "</code></pre>" +
      '<button class="copy-btn" type="button">复制</button></div>';
  };
  renderer.codespan = function (code) {
    const text = (code && code.text != null) ? code.text : code;
    return "<code>" + esc(text) + "</code>";
  };
  marked.setOptions({ gfm: true, breaks: false, headerIds: false, mangle: false, renderer: renderer });

  function renderSheet(key) {
    const t = KB.tables && KB.tables[key];
    if (!t) return '<div class="table-wrap"><table><tbody><tr><td>（表格数据缺失：' + esc(key) + "）</td></tr></tbody></table></div>";
    const heads = t.headers || [];
    const longCol = heads.map(function (h) { return /话术|描述|提示|prompt|说明|文案|示例|内容/i.test(h || ""); });
    let h = '<div class="table-wrap"><table><thead><tr>';
    heads.forEach(function (c) { h += "<th>" + esc(c).replace(/\n/g, "<br>") + "</th>"; });
    h += "</tr></thead><tbody>";
    (t.rows || []).forEach(function (row) {
      h += "<tr>";
      row.forEach(function (cell, i) {
        const txt = cell == null ? "" : String(cell);
        const copyable = longCol[i] || txt.length >= 24;
        h += '<td' + (copyable ? ' class="copyable"' : "") + ">" +
          esc(txt).replace(/\n/g, "<br>") +
          (copyable && txt.trim() ? '<button class="copy-cell-btn" type="button">复制</button>' : "") +
          "</td>";
      });
      h += "</tr>";
      if (HAS_CASES && row && row[0] != null) {
        const cc = window.KB_CASES[window.KB_CASE_NORM(row[0])];
        if (cc) h += caseRow(cc, heads.length, row[0]);
      }
    });
    return h + "</tbody></table></div>";
  }

  /* ---------- 术语动效演示（正文内嵌，默认折叠，固定框体内联播放器） ---------- */
  const HAS_CASES = !!(window.KB_CASES && window.KB_CASE_NORM && window.KB_DEMOS);
  function caseRow(c, colspan, term) {
    const demo = (c.demo && window.KB_DEMOS[c.demo]) ? window.KB_DEMOS[c.demo] : null;
    if (!demo) return "";
    const id = c.demo;
    const panel =
      '<div class="case-panel" hidden>' +
        '<div class="demo-box" data-demo="' + escAttr(id) + '">' +
          '<div class="demo-canvas" data-d="' + escAttr(id) + '"></div>' +
          '<div class="demo-ctrl">' +
            '<button class="dc-btn dc-play" type="button"><span class="dc-ic">▶</span>播放</button>' +
            '<button class="dc-btn dc-pause" type="button" disabled><span class="dc-ic">⏸</span>暂停</button>' +
            '<button class="dc-btn dc-replay" type="button"><span class="dc-ic">↻</span>重新播放</button>' +
            (demo.hint ? '<span class="demo-hint">' + esc(demo.hint) + "</span>" : "") +
          "</div>" +
        "</div>" +
      "</div>";

    return '<tr class="case-row"><td colspan="' + colspan + '">' +
      '<div class="case-inline" data-demo="' + escAttr(id) + '">' +
      '<button class="case-toggle" type="button" aria-expanded="false">' +
      '<span class="case-bulb" aria-hidden="true">▶</span>' +
      '<span class="case-term">' + esc(String(term).trim()) + " · 动效演示</span>" +
      '<span class="case-label">可交互 Demo</span>' +
      '<svg class="case-chev" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>' +
      "</button>" + panel + "</div></td></tr>";
  }

  /* 挂载某个演示：注入作用域样式与画布 DOM，只执行一次 */
  function mountDemo(box) {
    if (box.dataset.mounted) return;
    const id = box.dataset.demo;
    const d = window.KB_DEMOS && window.KB_DEMOS[id];
    const canvas = box.querySelector(".demo-canvas");
    if (!d || !canvas) return;
    if (d.css) {
      const st = document.createElement("style");
      st.textContent = d.css.replace(/%S%/g, '[data-d="' + id + '"]');
      box.appendChild(st);
    }
    canvas.innerHTML = d.body || "";
    box.dataset.state = "ready";
    if (typeof d.mount === "function") d.mount(box, canvas);
    box.dataset.mounted = "1";
  }
  function setDemoButtons(box, state) {
    box.dataset.state = state;
    const play = box.querySelector(".dc-play"), pause = box.querySelector(".dc-pause");
    if (play) play.disabled = (state === "playing");
    if (pause) pause.disabled = (state !== "playing");
  }
  function demoPlay(box) {
    const d = window.KB_DEMOS[box.dataset.demo], cv = box.querySelector(".demo-canvas");
    if (!d || !cv) return;
    if (typeof d.play === "function") d.play(box, cv);
    else { cv.classList.remove("paused"); cv.classList.add("playing"); }
    setDemoButtons(box, "playing");
  }
  function demoPause(box) {
    const d = window.KB_DEMOS[box.dataset.demo], cv = box.querySelector(".demo-canvas");
    if (!d || !cv) return;
    if (typeof d.pause === "function") d.pause(box, cv);
    else { cv.classList.add("paused"); }
    setDemoButtons(box, "paused");
  }
  function demoReplay(box) {
    const d = window.KB_DEMOS[box.dataset.demo], cv = box.querySelector(".demo-canvas");
    if (!d || !cv) return;
    if (typeof d.replay === "function") {
      d.replay(box, cv);
    } else {
      cv.classList.remove("playing", "paused");
      void cv.offsetWidth; // 强制重排，让动画从首帧重新开始
      cv.classList.add("playing");
    }
    setDemoButtons(box, "playing");
  }

  /* 运行时计算每个动效演示实际所在的文章（按表格第一列术语匹配），供首页深链跳转 */
  const demoArt = new Map();
  if (HAS_CASES) {
    flatArticles.forEach(function (a) {
      const re = /\{\{SHEET\|([^}]+)\}\}/g;
      let m;
      while ((m = re.exec(a.content || ""))) {
        const t = KB.tables && KB.tables[m[1].trim()];
        if (t && t.rows) t.rows.forEach(function (row) {
          if (row && row[0] != null) {
            const cc = window.KB_CASES[window.KB_CASE_NORM(row[0])];
            if (cc && cc.demo && !demoArt.has(cc.demo)) demoArt.set(cc.demo, a.id);
          }
        });
      }
    });
  }
  function demoHref(id) {
    const art = demoArt.get(id) || (window.KB_DEMOS[id] && window.KB_DEMOS[id].art);
    return "#/a/" + encodeURIComponent(art) + "?demo=" + encodeURIComponent(id);
  }

  function extCard(kind, title, url) {
    const badge = kind === "figma" ? "Figma" : "演示";
    const label = kind === "figma" ? "在 Figma 中打开设计稿" : "在新窗口打开在线演示";
    return '\n\n<a class="ext-card ' + kind + '" href="' + escAttr(url) +
      '" target="_blank" rel="noopener noreferrer"><span class="ext-badge">' + badge +
      '</span><span class="ext-meta"><b>' + esc(title) + "</b><span>" + label +
      '</span></span><span class="ext-go">→</span></a>\n\n';
  }

  function prepareMarkdown(md) {
    let s = md || "";
    // mermaid diagrams
    s = s.replace(/\{\{MERMAID\|([\s\S]*?)\}\}/g, function (_, code) {
      const src = code.trim();
      return '\n\n<div class="diagram"><pre class="mermaid">' + esc(src) + "</pre></div>\n\n";
    });
    // inline tables
    s = s.replace(/\{\{SHEET\|([^}]+)\}\}/g, function (_, key) {
      return "\n\n" + renderSheet(key.trim()) + "\n\n";
    });
    // callout
    s = s.replace(/\{\{CALLOUT\|([^}]*)\}\}/g, function (_, ico) {
      return '\n\n<div class="callout"><span class="callout-ico">' + (ico || "💡") +
        '</span><div class="callout-body">\n\n';
    });
    s = s.replace(/\{\{\/CALLOUT\}\}/g, "\n\n</div></div>\n\n");
    // columns
    s = s.replace(/\{\{COLUMNS\}\}/g, "\n\n<div class=\"columns\">\n\n");
    s = s.replace(/\{\{\/COLUMNS\}\}/g, "\n\n</div>\n\n");
    s = s.replace(/\{\{COL\|([0-9.]+)\}\}/g, function (_, w) {
      return '\n\n<div class="col" style="flex-grow:' + Number(w) + ';flex-basis:0;min-width:220px">\n\n';
    });
    s = s.replace(/\{\{\/COL\}\}/g, "\n\n</div>\n\n");
    // external cards
    s = s.replace(/\{\{EMBED\|([^|]*)\|([^}]+)\}\}/g, function (_, t, u) { return extCard("figma", t.trim(), u.trim()); });
    s = s.replace(/\{\{LINK\|([^|]*)\|([^}]+)\}\}/g, function (_, t, u) { return extCard("demo", t.trim(), u.trim()); });
    // strip any leftover unknown placeholders
    s = s.replace(/\{\{[A-Z_]+[^}]*\}\}/g, "");
    return s;
  }

  function renderMarkdown(md) {
    return marked.parse(prepareMarkdown(md));
  }

  /* ---------- mermaid（按需加载，避免首屏被 3MB+ 库阻塞） ---------- */
  let mmdSeq = 0;
  let mmdPromise = null;
  function ensureMermaid() {
    if (window.mermaid) return Promise.resolve(window.mermaid);
    if (mmdPromise) return mmdPromise;
    mmdPromise = new Promise(function (resolve, reject) {
      const s = document.createElement("script");
      s.src = "assets/vendor/mermaid.min.js";
      s.async = true;
      s.onload = function () {
        if (!window.mermaid) { reject(new Error("mermaid unavailable")); return; }
        window.mermaid.initialize({
          startOnLoad: false, securityLevel: "loose", theme: "base",
          useMaxWidth: false,
          fontFamily: 'inherit',
          flowchart: { useMaxWidth: false, htmlLabels: true, curve: "basis", nodeSpacing: 42, rankSpacing: 48 },
          themeVariables: {
            primaryColor: "#f6e7e0", primaryBorderColor: "#c0573a", primaryTextColor: "#2b2620",
            lineColor: "#a99f8f", secondaryColor: "#f1e9dc", tertiaryColor: "#fffdf9",
            edgeLabelBackground: "#fffdf9", fontSize: "14px"
          }
        });
        resolve(window.mermaid);
      };
      s.onerror = function () { reject(new Error("mermaid load failed")); };
      document.head.appendChild(s);
    }).catch(function (e) { mmdPromise = null; throw e; });
    return mmdPromise;
  }

  async function renderDiagrams(container) {
    const nodes = $$("pre.mermaid", container);
    if (!nodes.length) return;
    let engine = null;
    try { engine = await ensureMermaid(); } catch (e) { engine = null; }
    for (const node of nodes) {
      const src = node.textContent.trim();
      const wrap = node.closest(".diagram");
      let ok = false;
      if (engine) {
        try { ok = await engine.parse(src); } catch (e) { ok = false; }
        if (ok) {
          try {
            const id = "mmd-" + Date.now() + "-" + mmdSeq++;
            const out = await engine.render(id, src);
            node.outerHTML = '<div class="mermaid">' + out.svg + "</div>";
            continue;
          } catch (e) { /* fall through to fallback */ }
        }
      }
      if (wrap) wrap.classList.add("is-fallback");
      node.outerHTML = '<pre class="mermaid-src">' + esc(src) + "</pre>";
    }
  }

  /* ---------- sidebar ----------
   * 项目实战板块原本 19 篇平铺，这里仅在“导航展示层”按主题归组，
   * 不改动 data 数据、正文、路由与上一篇/下一篇顺序，也不删除任何文章。 */
  const PROJECT_NAV = [
    { title: "入门教程 · 全流程", ids: ["BJZ5dSTjQo", "DDIDdfZcjo", "AlwZdts9to", "Z2Q3dh233o"] },
    { title: "Codex 与编程实战", ids: ["FNFgdrXOio", "BDTEdytP6o", "YpkSdOtZZo", "DvcPdkJDEo"] },
    { title: "完整产品项目", ids: ["KbcKdib1ao", "IUzJdHvrvo", "OigbdrzIlo", "XMjNdYULLo", "UpQwdPnkoo"] },
    { title: "Agent 项目实战", ids: ["R2lcdy0beo", "TXDEdi60Qo", "AScWdslK4o", "Kg4odASrBo", "SkhDdqAAvo"] }
  ];
  // 单独成组展示的特殊节点（页面美化原生分组；订餐系统已并入“完整产品项目”）
  const PROJECT_SOLO = ["V0mmdFj8ko"];

  function buildSidebar() {
    const nav = $("#side-nav");
    let html = "";
    sections.forEach(function (sec) {
      html += '<div class="side-section"><div class="side-section-title">' + esc(sec.name) + "</div>";
      const root = sec.tree;
      const kids = root ? root.children || [] : [];
      if (sec.id === "projects" || (root && root.id) === "projects") {
        const used = {};
        const startsWith = function (node, prefix) { return node.id && node.id.indexOf(prefix) === 0; };
        PROJECT_NAV.forEach(function (g) {
          const items = kids.filter(function (n) {
            const hit = g.ids.some(function (p) { return startsWith(n, p); });
            if (hit) used[n.id] = 1;
            return hit;
          });
          if (!items.length) return;
          html += '<div class="side-group nav-vgroup collapsed" data-group="vg-' + esc(g.title) + '">' +
            '<button class="group-head" type="button"><span class="twist">▼</span><span class="gname">' + esc(g.title) +
            '<span class="gcount">' + items.length + "</span></span></button>" +
            '<div class="group-kids">' + items.map(function (n) { return sideNode(n, { collapse: !!(n.children && n.children.length) }); }).join("") + "</div></div>";
        });
        PROJECT_SOLO.forEach(function (prefix) {
          const n = kids.find(function (x) { return startsWith(x, prefix); });
          if (n) { used[n.id] = 1; html += sideNode(n, { collapse: true }); }
        });
        // 兜底：任何未归入上述分组的文章都放入“其他实战”，保证一篇都不从导航丢失
        const rest = kids.filter(function (n) { return !used[n.id]; });
        if (rest.length) {
          html += '<div class="side-group nav-vgroup collapsed" data-group="vg-other">' +
            '<button class="group-head" type="button"><span class="twist">▼</span><span class="gname">其他实战' +
            '<span class="gcount">' + rest.length + "</span></span></button>" +
            '<div class="group-kids">' + rest.map(function (n) { return sideNode(n); }).join("") + "</div></div>";
        }
      } else {
        kids.forEach(function (n) {
          // 词典板块：多子篇父项（如“前端交互效果术语手册”）默认折叠，保持侧栏清爽
          html += sideNode(n, { collapse: !!(n.type !== "group" && n.children && n.children.length) });
        });
      }
      html += "</div>";
    });
    nav.innerHTML = html;
  }
  function sideNode(node, opts) {
    const coll = !!(opts && opts.collapse);
    if (node.type === "group") {
      let h = '<div class="side-group' + (coll ? " collapsed" : "") + '" data-group="' + node.id + '">';
      h += '<button class="group-head" type="button"><span class="twist">▼</span><span class="gname">' + esc(node.title) + "</span></button>";
      h += '<div class="group-kids">';
      (node.children || []).forEach(function (c) { h += sideNode(c, opts); });
      h += "</div></div>";
      return h;
    }
    // article 但带子文章（如“术语手册”十部分、“订餐系统”七子篇）：父篇可点，子篇可折叠列出
    if ((node.children || []).length) {
      let h = '<div class="side-parent' + (coll ? " collapsed" : "") + '">';
      h += '<div class="parent-row"><button class="p-twist" type="button" title="展开/收起">▼</button>' +
        '<a class="side-link side-link-parent" data-id="' + node.id + '" href="#/a/' + node.id + '">' + esc(node.title) + "</a></div>";
      h += '<div class="side-sub">';
      node.children.forEach(function (c) { h += sideNode(c, opts); });
      h += "</div></div>";
      return h;
    }
    return '<div class="side-leaf"><a class="side-link" data-id="' + node.id + '" href="#/a/' + node.id + '">' + esc(node.title) + "</a></div>";
  }
  function highlightSide(id) {
    $$(".side-link").forEach(function (a) { a.classList.toggle("active", a.dataset.id === id); });
    // 仅展开“包含当前文章”的分组与父篇，不改动其它折叠状态
    $$(".side-group").forEach(function (g) {
      if (g.querySelector('.side-link[data-id="' + id + '"]')) g.classList.remove("collapsed");
    });
    $$(".side-parent").forEach(function (p) {
      if (p.querySelector('.side-link[data-id="' + id + '"]')) p.classList.remove("collapsed");
    });
  }

  /* ---------- breadcrumb ---------- */
  function crumbs(node) {
    const path = pathOf.get(node.id) || [];
    let h = '<a href="#/">首页</a>';
    // path[0] 是板块根节点（名称即板块名），直接用路径避免板块名重复
    path.forEach(function (p) { h += '<span class="sep">/</span>' + esc(p.title); });
    h += '<span class="sep">/</span><span class="cur">' + esc(node.title) + "</span>";
    return h;
  }

  /* ---------- toc ---------- */
  let tocObserver = null;
  function buildTOC(articleEl) {
    const wrap = $("#toc-wrap"), toc = $("#toc"), toggleBtn = $("#tocToggleBtn");
    const heads = $$("h2, h3", articleEl).filter(function (h) { return h.textContent.trim(); });
    if (heads.length < 2) { wrap.style.display = "none"; toc.innerHTML = ""; toggleBtn.hidden = true; return; }
    wrap.style.display = "";
    toggleBtn.hidden = false;
    let h = "";
    heads.forEach(function (hd, i) {
      const id = "sec-" + i + "-" + encodeURIComponent(hd.textContent.trim().slice(0, 12));
      hd.id = id; hd.style.scrollMarginTop = "84px";
      h += '<a class="' + (hd.tagName === "H3" ? "lvl3" : "lvl2") + '" data-toc href="#/a/' +
        currentId() + '" data-target="' + id + '">' + esc(hd.textContent.trim()) + "</a>";
    });
    toc.innerHTML = h;
    $$("a[data-target]", toc).forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        const tgt = document.getElementById(a.dataset.target);
        if (tgt) tgt.scrollIntoView({ behavior: REDUCED_MOTION ? "auto" : "smooth", block: "start" });
      });
    });
    if (tocObserver) tocObserver.disconnect();
    tocObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          $$("a[data-target]", toc).forEach(function (a) {
            a.classList.toggle("active", a.dataset.target === en.target.id);
          });
        }
      });
    }, { rootMargin: "-80px 0px -70% 0px", threshold: 0 });
    heads.forEach(function (hd) { tocObserver.observe(hd); });
  }

  /* ---------- pager ---------- */
  function buildPager(node) {
    const idx = flatArticles.findIndex(function (a) { return a.id === node.id; });
    const p = flatArticles[idx - 1], n = flatArticles[idx + 1];
    const card = function (x, label, next) {
      if (!x) return '<span style="flex:1"></span>';
      return '<a class="' + (next ? "next" : "prev") + '" href="#/a/' + x.id + '">' +
        '<span class="pager-label">' + label + "</span>" +
        '<span class="pager-title">' + esc(x.title) + "</span></a>";
    };
    $("#pager").innerHTML = card(p, "← 上一篇", false) + card(n, "下一篇 →", true);
  }

  /* ---------- home ---------- */
  function countArticles(node) {
    let n = node.type === "article" ? 1 : 0;
    (node.children || []).forEach(function (c) { n += countArticles(c); });
    return n;
  }
  /* ---------- 首页：板块顺序（拖拽排序持久化） ---------- */
  const HOME_ORDER_KEY = "kb-home-order";
  function homeOrder() {
    try { const v = JSON.parse(localStorage.getItem(HOME_ORDER_KEY) || "[]"); if (Array.isArray(v)) return v; } catch (e) {}
    return null;
  }
  function saveHomeOrder(ids) {
    try { localStorage.setItem(HOME_ORDER_KEY, JSON.stringify(ids)); } catch (e) {}
  }
  function orderedSections() {
    const order = homeOrder();
    if (!order || !order.length) return sections;
    const byId = new Map(sections.map(function (s) { return [s.id, s]; }));
    const ordered = order.map(function (id) { return byId.get(id); }).filter(Boolean);
    sections.forEach(function (s) { if (ordered.indexOf(s) < 0) ordered.push(s); });
    return ordered;
  }

  function renderHome() {
    $("#breadcrumb").innerHTML = '<span class="cur">首页</span>';
    $("#toc-wrap").style.display = "none";
    $("#tocToggleBtn").hidden = true;
    $("#pager").innerHTML = "";
    let h = '<div class="home"><div class="hero"><img class="hero-logo" src="assets/img/logo.svg" alt="Vibe Coding 吉祥物" width="120" height="120" /><div class="hero-text"><h1>' + esc(KB.meta.title) + "</h1>";
    h += "<p>项目实战 + 交互设计词典：从 0 到 1 教程、AI 编程工具、完整产品项目，以及可直接复制给 AI 的动效与界面术语。</p>";
    h += '<div class="home-stats">' +
      '<div class="stat"><b>' + KB.meta.articleCount + '</b><span>篇文章</span></div>' +
      '<div class="stat"><b>' + (KB.meta.tableCount || 0) + '</b><span>个数据表</span></div>' +
      '<div class="stat"><b>' + (KB.meta.diagramCount || 0) + '</b><span>张流程图</span></div>' +
      "</div></div></div>";
    h += carouselHTML();
    h += "<div class='section-cards' id='sectionCards'>";
    orderedSections().forEach(function (sec, i) {
      const firstArticle = flatArticles.find(function (a) { return sectionOf.get(a.id) === sec; });
      const nArticles = sec.tree ? countArticles(sec.tree) : 0;
      const nGroups = (sec.id === "projects")
        ? PROJECT_NAV.length + PROJECT_SOLO.length
        : (sec.tree && sec.tree.children || []).length;
      h += '<a class="section-card" data-sec="' + escAttr(sec.id) + '" href="#/a/' + (firstArticle ? firstArticle.id : "") + '"' +
        (REDUCED_MOTION ? "" : ' draggable="true"') + ">" +
        '<span class="sc-drag" aria-hidden="true">⠿</span>' +
        '<div class="idx">板块 0' + (i + 1) + "</div><h2>" + esc(sec.name) + "</h2>" +
        "<p>" + esc(sec.subtitle || "") + "</p>" +
        '<div class="meta"><span>' + nArticles + " 篇</span><span>" + nGroups + " 个分类</span></div></a>";
    });
    h += "</div>";
    // 可交互 Demo 聚合入口（Demo 本体仍内嵌在正文术语处，这里只做直达导航）
    if (window.KB_DEMO_LIST && window.KB_DEMO_LIST.length) {
      h += '<div class="home-demos"><div class="hd-head"><h2>可交互 Demo 体验</h2>' +
        '<p>点击任一效果，直接跳转到对应术语并自动播放，可暂停、重播，无需翻找。</p></div><div class="demo-chips">';
      window.KB_DEMO_LIST.forEach(function (d) {
        h += '<a class="demo-chip" href="' + demoHref(d.id) +
          '"><span class="chip-play">▶</span>' + esc(d.title) + "</a>";
      });
      h += "</div></div>";
    }
    h += "</div>";
    $("#content").innerHTML = h;
    initCarousel();
    initCardSort();
    document.title = KB.meta.title;
    closeDrawer();
  }

  /* ---------- 首页精选导读轮播 ---------- */
  function carouselHTML() {
    const picks = [];
    const seen = new Set();
    sections.forEach(function (sec) {
      let first = null, second = null, c = 0;
      flatArticles.forEach(function (a) {
        if (sectionOf.get(a.id) !== sec) return;
        if (c === 0) first = a; else if (c === 1) second = a;
        c++;
      });
      if (first && !seen.has(first.id)) { picks.push(first); seen.add(first.id); }
      if (second && !seen.has(second.id)) { picks.push(second); seen.add(second.id); }
    });
    if (picks.length < 2) return "";
    let h = '<div class="home-carousel" id="homeCarousel">' +
      '<div class="hc-head"><h2>精选导读</h2><p>核心文章快速通道，自动轮播</p></div>' +
      '<div class="hc-viewport"><div class="hc-track">';
    picks.slice(0, 6).forEach(function (a, i) {
      const sec = sectionOf.get(a.id);
      h += '<div class="hc-card"><a href="#/a/' + escAttr(a.id) + '">' +
        '<span class="hc-no">' + (i + 1) + "</span>" +
        '<div class="hc-txt"><div class="hc-sec">' + esc(sec ? sec.name : "") + "</div>" +
        '<div class="hc-title">' + esc(a.title) + "</div>" +
        '<p class="hc-desc">' + esc(articleTeaser(a)) + "</p></div></a></div>";
    });
    h += "</div></div>" +
      '<div class="hc-nav"><div class="hc-dots">' +
      picks.slice(0, 6).map(function (_, i) { return '<button class="hc-dot' + (i === 0 ? " on" : "") + '" data-i="' + i + '" type="button" aria-label="第 ' + (i + 1) + ' 张"></button>'; }).join("") +
      '</div><button class="hc-btn" id="hcPrev" type="button" aria-label="上一张">‹</button>' +
      '<button class="hc-btn" id="hcNext" type="button" aria-label="下一张">›</button></div></div>';
    return h;
  }
  function articleTeaser(a) {
    const p = plainText(a.content);
    return p.length > 72 ? p.slice(0, 72) + "…" : p;
  }
  function initCarousel() {
    const wrap = $("#homeCarousel"); if (!wrap) return;
    const track = $(".hc-track", wrap), dots = $$(".hc-dot", wrap);
    const cards = $$(".hc-card", wrap); if (cards.length < 2) return;
    const total = cards.length;
    let idx = 0, timer = null;
    const go = function (n) {
      idx = (n + total) % total;
      track.style.transform = "translateX(-" + (idx * 100) + "%)";
      dots.forEach(function (d, i) { d.classList.toggle("on", i === idx); });
    };
    const stop = function () { if (timer) { clearInterval(timer); timer = null; } };
    const start = function () {
      stop();
      if (REDUCED_MOTION) return; // 无障碍：不自动轮播
      timer = setInterval(function () { go(idx + 1); }, 4500);
    };
    $("#hcPrev", wrap).addEventListener("click", function () { go(idx - 1); start(); });
    $("#hcNext", wrap).addEventListener("click", function () { go(idx + 1); start(); });
    dots.forEach(function (d) { d.addEventListener("click", function () { go(Number(d.dataset.i)); start(); }); });
    wrap.addEventListener("pointerenter", stop);
    wrap.addEventListener("pointerleave", start);
    go(0); // 明确初始帧
    start();
  }

  /* ---------- 首页板块卡片拖拽排序（桌面端） ---------- */
  function initCardSort() {
    const grid = $("#sectionCards"); if (!grid) return;
    if (REDUCED_MOTION || window.matchMedia("(max-width:860px)").matches) return;
    let srcEl = null;
    grid.addEventListener("dragstart", function (e) {
      const card = e.target.closest(".section-card"); if (!card) return;
      srcEl = card;
      card.classList.add("drag-src");
      grid.classList.add("dragging-on");
      e.dataTransfer.effectAllowed = "move";
      try { e.dataTransfer.setData("text/plain", card.dataset.sec); } catch (err) {}
    });
    grid.addEventListener("dragover", function (e) {
      e.preventDefault();
      const card = e.target.closest(".section-card"); if (!card || card === srcEl) return;
      const rect = card.getBoundingClientRect();
      const after = (e.clientX - rect.left) > rect.width / 2;
      $$(".section-card", grid).forEach(function (c) { c.classList.remove("drag-over"); });
      card.classList.add("drag-over");
      if (after) { if (card.nextElementSibling !== srcEl) grid.insertBefore(srcEl, card.nextElementSibling); }
      else { if (card.previousElementSibling !== srcEl) grid.insertBefore(srcEl, card); }
    });
    const done = function () {
      srcEl = null;
      grid.classList.remove("dragging-on");
      $$(".section-card", grid).forEach(function (c) { c.classList.remove("drag-src", "drag-over"); });
      saveHomeOrder($$(".section-card", grid).map(function (c) { return c.dataset.sec; }));
    };
    grid.addEventListener("dragend", done);
    grid.addEventListener("drop", function (e) { e.preventDefault(); done(); });
  }

  /* ---------- article ---------- */
  function currentId() {
    const m = location.hash.match(/^#\/a\/([^?#]+)/);
    return m ? decodeURIComponent(m[1]) : null;
  }
  // 支持 #/a/<id>?demo=<demoId> 深链：直达并自动展开、运行对应术语 Demo
  function openDemoFromHash() {
    const m = location.hash.match(/[?&]demo=([^&]+)/);
    if (!m) return;
    const demoId = decodeURIComponent(m[1]);
    const safe = demoId.replace(/[^a-zA-Z0-9_-]/g, "");
    const box = document.querySelector('.case-inline[data-demo="' + safe + '"]');
    if (!box) return;
    const tg = box.querySelector(".case-toggle");
    if (tg && tg.getAttribute("aria-expanded") !== "true") tg.click();
    setTimeout(function () {
      const rep = box.querySelector(".dc-replay");
      if (rep) rep.click();
      box.scrollIntoView({ behavior: REDUCED_MOTION ? "auto" : "smooth", block: "center" });
    }, 170);
  }
  // 若正文首个 H1 与文章标题重复（原飞书文档自带标题），渲染时去掉，避免标题显示两次
  function stripDuplicateH1(md, title) {
    const norm = s => String(s == null ? "" : s).toLowerCase().replace(/[\s\p{P}\p{S}]/gu, "");
    const m = String(md || "").match(/^\s*#\s+([^\n]+)/);
    if (m) {
      const a = norm(m[1]), b = norm(title);
      if (a && b && (a === b || a.includes(b) || b.includes(a))) {
        return md.replace(/^\s*#\s+[^\n]+\n?/, "").replace(/^\s+/, "");
      }
    }
    return md;
  }
  function renderArticle(id) {
    const node = nodeById.get(id);
    if (!node || node.type !== "article") { location.hash = "#/"; return; }
    $("#breadcrumb").innerHTML = crumbs(node);
    let h = '<div class="article-head"><h1>' + esc(node.title) + "</h1></div>";
    h += '<div class="article-body">' + renderMarkdown(stripDuplicateH1(node.content, node.title)) + "</div>";
    $("#content").innerHTML = h;
    const body = $(".article-body", $("#content"));
    buildTOC(body);
    buildPager(node);
    renderDiagrams(body);
    highlightSide(id);
    document.title = node.title + " · Vibe Coding";
    window.scrollTo({ top: 0 });
    closeDrawer();
    openDemoFromHash();
  }

  function route() {
    const id = currentId();
    if (id) renderArticle(id); else renderHome();
  }

  /* ---------- copy ---------- */
  async function copyText(txt) {
    try { await navigator.clipboard.writeText(txt); return true; }
    catch (e) {
      const ta = document.createElement("textarea");
      ta.value = txt; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
      ta.remove(); return ok;
    }
  }
  document.addEventListener("click", function (e) {
    const codeBtn = e.target.closest(".copy-btn");
    if (codeBtn) {
      const code = $("pre code", codeBtn.closest(".code-wrap"));
      copyText(code ? code.textContent : "").then(function (ok) {
        codeBtn.textContent = ok ? "已复制" : "复制失败";
        codeBtn.classList.toggle("done", ok);
        setTimeout(function () { codeBtn.textContent = "复制"; codeBtn.classList.remove("done"); }, 1400);
      });
      return;
    }
    const cellBtn = e.target.closest(".copy-cell-btn");
    if (cellBtn) {
      const td = cellBtn.closest("td");
      const txt = td ? td.textContent.replace(/\s*复制$/, "") : "";
      copyText(txt).then(function (ok) {
        cellBtn.textContent = ok ? "已复制" : "复制失败";
        setTimeout(function () { cellBtn.textContent = "复制"; }, 1200);
      });
    }
  });

  /* ---------- 术语动效演示：展开即挂载（就绪态），播放/暂停/重播控制 ---------- */
  document.addEventListener("click", function (e) {
    const tg = e.target.closest(".case-toggle");
    if (tg) {
      const box = tg.closest(".case-inline");
      const panel = box.querySelector(".case-panel");
      const open = tg.getAttribute("aria-expanded") === "true";
      tg.setAttribute("aria-expanded", String(!open));
      panel.hidden = open;
      if (!open) mountDemo(box); // 首次展开时注入，保持就绪静止态
      return;
    }
    const box = e.target.closest(".case-inline");
    if (!box || !box.querySelector(".demo-box")) return;
    if (e.target.closest(".dc-play")) { demoPlay(box); return; }
    if (e.target.closest(".dc-pause")) { demoPause(box); return; }
    if (e.target.closest(".dc-replay")) { demoReplay(box); }
  });

  /* ---------- search ---------- */
  function plainText(md) {
    return (md || "")
      .replace(/\{\{MERMAID\|[\s\S]*?\}\}/g, " ")
      .replace(/\{\{SHEET\|[^}]+\}\}/g, " 数据表 ")
      .replace(/\{\{[#\/A-Z_]+\|[^}]*\}\}/g, " ")
      .replace(/\{\{\/?[A-Z_]+\}\}/g, " ")
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/[#>*`_~|{}]/g, " ")
      .replace(/\s+/g, " ").trim();
  }
  /* 每篇文章的表格术语文本：正文所有 {{SHEET|<id>}} 对应表格的行并入搜索（127 张表 / 1053 行） */
  function sheetText(a) {
    const parts = [];
    const re = /\{\{SHEET\|([^}]+)\}\}/g;
    let m;
    while ((m = re.exec(a.content || ""))) {
      const t = KB.tables && KB.tables[m[1].trim()];
      if (t && t.rows) t.rows.forEach(function (row) {
        if (row && row.length) parts.push(row.join(" "));
      });
    }
    return parts.join(" ");
  }
  const searchIndex = flatArticles.map(function (a) {
    const sec = sectionOf.get(a.id);
    const path = pathOf.get(a.id) || [];
    return {
      id: a.id, title: a.title,
      crumb: (sec ? sec.name + " · " : "") + path.map(function (p) { return p.title; }).join(" / "),
      plain: plainText(a.content),
      tables: sheetText(a)
    };
  });
  /* Demo 名也进入搜索（KB_DEMO_LIST，49 个动效演示），命中直达深链自动播放 */
  const demoIndex = (window.KB_DEMO_LIST || []).map(function (d) {
    return { id: d.id, title: d.title, art: d.art, hint: (window.KB_DEMOS[d.id] && window.KB_DEMOS[d.id].hint) || "" };
  });
  const searchOverlay = $("#searchOverlay"), searchInput = $("#searchInput"), searchResults = $("#searchResults");
  let selIdx = 0, curResults = [];
  function openSearch() { searchOverlay.hidden = false; searchInput.value = ""; runSearch(""); setTimeout(function () { searchInput.focus(); }, 30); }
  function closeSearch() { searchOverlay.hidden = true; }
  function highlight(str, q) {
    if (!q) return esc(str.slice(0, 90));
    const i = str.toLowerCase().indexOf(q.toLowerCase());
    if (i < 0) return esc(str.slice(0, 90));
    const s = Math.max(0, i - 34);
    return (s > 0 ? "…" : "") + esc(str.slice(s, i)) + "<mark>" + esc(str.slice(i, i + q.length)) + "</mark>" + esc(str.slice(i + q.length, i + q.length + 70));
  }
  function runSearch(q) {
    q = q.trim();
    curResults = [];
    if (q) {
      const ql = q.toLowerCase();
      searchIndex.forEach(function (it) {
        const ti = it.title.toLowerCase().indexOf(ql);
        const pi = it.plain.toLowerCase().indexOf(ql);
        const di = it.tables.toLowerCase().indexOf(ql);
        if (ti >= 0 || pi >= 0 || di >= 0) {
          const kind = ti >= 0 ? "title" : (pi >= 0 ? "body" : "table");
          curResults.push({ it: it, kind: kind, pos: ti >= 0 ? ti : (pi >= 0 ? pi : di), titleHit: ti >= 0 });
        }
      });
      demoIndex.forEach(function (d) {
        const di = d.title.toLowerCase().indexOf(ql);
        if (di >= 0) curResults.push({ it: d, kind: "demo", pos: di, titleHit: true });
      });
      curResults.sort(function (a, b) { return (b.titleHit - a.titleHit) || (a.pos - b.pos); });
      curResults = curResults.slice(0, 30);
    }
    selIdx = 0;
    if (!q) {
      searchResults.innerHTML = '<div class="search-empty"><span class="se-icon">⌕</span><p>输入关键词，跨全部文章搜索标题、正文、表格术语与动效演示</p><p class="se-sub">试试「Hover」「轮播」「Codex」「骨架屏」</p></div>';
      return;
    }
    if (!curResults.length) {
      searchResults.innerHTML = '<div class="search-empty"><span class="se-icon">∅</span><p>没有找到与「' + esc(q) + '」相关的内容</p><p class="se-sub">换个关键词，或查看左侧目录浏览全站</p></div>';
      return;
    }
    searchResults.innerHTML = curResults.map(function (r, i) {
      const isDemo = r.kind === "demo";
      const badge = r.kind === "table" ? "表格" : (isDemo ? "动效演示" : "");
      const crumb = isDemo ? "可交互动效演示" : r.it.crumb;
      const snip = isDemo ? (r.it.hint || "可交互动效演示，点击直达文章并自动播放") : (r.kind === "table" ? r.it.tables : r.it.plain);
      return '<button class="search-item' + (i === selIdx ? " sel" : "") + '" data-i="' + i + '" type="button">' +
        '<div class="si-crumb">' + esc(crumb) + (badge ? ' <span class="si-badge">' + badge + "</span>" : "") + "</div>" +
        '<div class="si-title">' + highlight(r.it.title, q) + "</div>" +
        '<div class="si-snip">' + highlight(snip, q) + "</div></button>";
    }).join("");
  }
  function gotoResult(r) {
    if (r.kind === "demo") location.hash = demoHref(r.it.id);
    else location.hash = "#/a/" + r.it.id;
  }
  /* 防抖：220ms 内停止输入才触发搜索 */
  let searchTimer = null;
  searchInput.addEventListener("input", function () {
    const v = searchInput.value;
    if (searchTimer) clearTimeout(searchTimer);
    searchTimer = setTimeout(function () { runSearch(v); }, 220);
  });
  searchInput.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown") { e.preventDefault(); selIdx = Math.min(selIdx + 1, curResults.length - 1); paintSel(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); selIdx = Math.max(selIdx - 1, 0); paintSel(); }
    else if (e.key === "Enter") { const r = curResults[selIdx]; if (r) { gotoResult(r); closeSearch(); } }
    else if (e.key === "Escape") closeSearch();
  });
  searchResults.addEventListener("click", function (e) {
    const b = e.target.closest(".search-item");
    if (b) { const r = curResults[Number(b.dataset.i)]; if (r) { gotoResult(r); closeSearch(); } }
  });
  function paintSel() {
    $$(".search-item", searchResults).forEach(function (b, i) { b.classList.toggle("sel", i === selIdx); });
    const s = $(".search-item.sel", searchResults); if (s) s.scrollIntoView({ block: "nearest" });
  }
  $("#searchOpen").addEventListener("click", openSearch);
  $("#searchOpenTop").addEventListener("click", openSearch);
  $("#searchClose").addEventListener("click", closeSearch);
  searchOverlay.addEventListener("click", function (e) { if (e.target === searchOverlay) closeSearch(); });
  document.addEventListener("keydown", function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openSearch(); }
    else if (e.key === "Escape" && !searchOverlay.hidden) closeSearch();
  });

  /* ---------- sidebar：移动端抽屉 + 桌面端可收起 ---------- */
  const sidebar = $("#sidebar"), mask = $("#sidebarMask");
  function isMobile() { return window.matchMedia("(max-width:860px)").matches; }
  function closeDrawer() { sidebar.classList.remove("open"); mask.classList.remove("show"); }

  // 桌面端收起状态（持久化）
  try {
    if (localStorage.getItem("kb-side-collapsed") === "1") document.body.classList.add("side-collapsed");
    if (localStorage.getItem("kb-toc-collapsed") === "1") document.body.classList.add("toc-collapsed");
  } catch (e) {}
  function setSideCollapsed(on) {
    document.body.classList.toggle("side-collapsed", on);
    try { localStorage.setItem("kb-side-collapsed", on ? "1" : "0"); } catch (e) {}
  }
  function setTocCollapsed(on) {
    document.body.classList.toggle("toc-collapsed", on);
    try { localStorage.setItem("kb-toc-collapsed", on ? "1" : "0"); } catch (e) {}
  }

  $("#sideCollapseBtn").addEventListener("click", function () {
    if (isMobile()) { closeDrawer(); } else { setSideCollapsed(true); }
  });
  $("#menuBtn").addEventListener("click", function () {
    if (isMobile()) { sidebar.classList.add("open"); mask.classList.add("show"); }
    else { setSideCollapsed(false); }
  });
  mask.addEventListener("click", closeDrawer);
  $("#tocCollapseBtn").addEventListener("click", function () { setTocCollapsed(true); });
  $("#tocToggleBtn").addEventListener("click", function () {
    setTocCollapsed(document.body.classList.contains("toc-collapsed") ? false : true);
  });

  $("#side-nav").addEventListener("click", function (e) {
    const pt = e.target.closest(".p-twist");
    if (pt) { pt.closest(".side-parent").classList.toggle("collapsed"); return; }
    const gh = e.target.closest(".group-head");
    if (gh) { gh.closest(".side-group").classList.toggle("collapsed"); }
  });
  $("#brand").addEventListener("click", function () { location.hash = "#/"; });

  /* ---------- progress / 回到顶部 ---------- */
  const bar = $("#progress-bar");
  const backTop = $("#backTop");
  function smoothScrollTo(y) {
    window.scrollTo({ top: y, behavior: REDUCED_MOTION ? "auto" : "smooth" });
  }
  window.addEventListener("scroll", function () {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
    if (backTop) backTop.hidden = window.scrollY < 420;
    if (backTop) backTop.classList.toggle("show", window.scrollY >= 420);
  }, { passive: true });
  if (backTop) backTop.addEventListener("click", function () { smoothScrollTo(0); });

  /* ---------- boot ---------- */
  const verEl = $("#appVersion");
  if (verEl) verEl.textContent = "v" + APP_VERSION;
  buildSidebar();
  $("#side-count").textContent = KB.meta.articleCount + " 篇 · " + (KB.meta.tableCount || 0) + " 表 · " + (KB.meta.diagramCount || 0) + " 图";
  window.addEventListener("hashchange", route);
  if (!location.hash) location.hash = "#/";
  route();
})();
