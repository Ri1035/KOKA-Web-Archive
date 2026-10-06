/* Vibe Coding 知识库 AI 助手 — 吉祥物悬浮窗（可拖拽 / 可折叠 / 可隐藏，调 /api/ai，Pages Function + Workers AI） */
(function () {
  "use strict";
  if (!window.KB_DATA) return;

  var esc = function (s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  };

  /* ---------- 轻量 Markdown（代码块 / 加粗 / 行内码 / 换行） ---------- */
  function mdInline(s) {
    s = esc(s);
    s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/\*([^*]+)\*/g, "<em>$1</em>");
    return s;
  }
  function md(s) {
    var blocks = [];
    s = s.replace(/```([\s\S]*?)```/g, function (_, code) {
      blocks.push("<pre><code>" + esc(code.replace(/^\n/, "")) + "</code></pre>");
      return "\u0000BLK\u0000";
    });
    var paras = s.split(/\n{2,}/).map(function (p) {
      p = p.trim();
      if (!p) return "";
      if (/^[-*]\s+/.test(p)) {
        var items = p.split(/\n/).map(function (li) { return "<li>" + mdInline(li.replace(/^[-*]\s+/, "")) + "</li>"; });
        return "<ul>" + items.join("") + "</ul>";
      }
      if (/^\d+\.\s+/.test(p)) {
        var oitems = p.split(/\n/).map(function (li) { return "<li>" + mdInline(li.replace(/^\d+\.\s+/, "")) + "</li>"; });
        return "<ol>" + oitems.join("") + "</ol>";
      }
      return "<p>" + mdInline(p).replace(/\n/g, "<br>") + "</p>";
    });
    var out = paras.join("");
    if (blocks.length) {
      var i = 0;
      out = out.replace(/\u0000BLK\u0000/g, function () { return blocks[i++]; });
    }
    return out;
  }

  var SUGGEST = [
    "什么是 Vibe Coding？",
    "Hover 有哪些常见交互写法？",
    "怎么用 AI 写一个加载动效？",
    "项目实战从哪篇开始？"
  ];

  /* ---------- 状态 ---------- */
  var history = [];
  var busy = false;
  var introDone = false;
  var waitEl = null;
  var POS_KEY = "kb-ai-pos";
  var HIDDEN_KEY = "kb-ai-hidden";

  var FAB_W = 56, FAB_H = 56, EDGE = 22;

  /* ---------- DOM ---------- */
  var root = document.createElement("div");
  root.className = "aiass";
  root.innerHTML =
    '<button class="aiass-fab" type="button" aria-label="打开 AI 助手" title="知识库 AI 助手（可拖动）">' +
      '<img src="assets/img/logo.svg" alt="" width="26" height="26" />' +
    "</button>";
  document.body.appendChild(root);

  var panel = document.createElement("div");
  panel.className = "aiass-panel";
  panel.hidden = true;
  panel.innerHTML =
    '<div class="aiass-head">' +
      '<span class="aiass-title">知识库 AI 助手</span>' +
      '<span class="aiass-head-btns">' +
        '<button class="aiass-min" type="button" aria-label="折叠助手" title="折叠（最小化）">−</button>' +
        '<button class="aiass-hide" type="button" aria-label="隐藏助手" title="隐藏（点侧边栏吉祥物解锁）">×</button>' +
      "</span>" +
    "</div>" +
    '<div class="aiass-body"><div class="aiass-msgs" role="log" aria-live="polite"></div></div>' +
    '<div class="aiass-foot">' +
      '<textarea class="aiass-input" rows="1" placeholder="问问术语、实现思路或该看哪篇…（Enter 发送 / Shift+Enter 换行）"></textarea>' +
      '<button class="aiass-send" type="button">发送</button>' +
    "</div>";
  document.body.appendChild(panel);

  var fab = root.querySelector(".aiass-fab");
  var minBtn = panel.querySelector(".aiass-min");
  var hideBtn = panel.querySelector(".aiass-hide");
  var msgs = panel.querySelector(".aiass-msgs");
  var input = panel.querySelector(".aiass-input");
  var sendBtn = panel.querySelector(".aiass-send");

  /* ---------- 位置（拖拽 + 持久化） ---------- */
  function defaultPos() {
    var vw = window.innerWidth, vh = window.innerHeight;
    return { x: Math.max(EDGE, vw - FAB_W - EDGE), y: Math.max(EDGE, vh - FAB_H - EDGE) };
  }
  function clampPos(p) {
    var vw = window.innerWidth, vh = window.innerHeight;
    return {
      x: Math.max(EDGE, Math.min(vw - FAB_W - EDGE, p.x)),
      y: Math.max(EDGE, Math.min(vh - FAB_H - EDGE, p.y))
    };
  }
  function loadPos() {
    try {
      var v = JSON.parse(localStorage.getItem(POS_KEY) || "");
      if (v && typeof v.x === "number" && typeof v.y === "number") return clampPos(v);
    } catch (e) {}
    return defaultPos();
  }
  function savePos(p) {
    try { localStorage.setItem(POS_KEY, JSON.stringify({ x: p.x, y: p.y })); } catch (e) {}
  }
  function applyPos(p) {
    root.style.left = p.x + "px";
    root.style.top = p.y + "px";
  }

  var pos = loadPos();
  applyPos(pos);

  /* 拖拽（区分点击与拖动：> 6px 视为拖动） */
  var drag = null;
  var wasDrag = false;        // 拖拽结束标记（拖拽后抑制 click）
  var fabHandled = false;     // 手势标志：pointerup 已开合时，同一手势的迟到 click 不再重复开合
  function fabToggle() {
    togglePanel();
  }
  fab.addEventListener("pointerdown", function (e) {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    fabHandled = false; // 新手势开始，重置同手势标志
    drag = { sx: e.clientX, sy: e.clientY, ox: pos.x, oy: pos.y, moved: false, id: e.pointerId };
    fab.setPointerCapture(e.pointerId);
    document.body.classList.add("aiass-dragging");
  });
  fab.addEventListener("pointermove", function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    if (!drag.moved && Math.hypot(dx, dy) < 6) return;
    drag.moved = true;
    pos = clampPos({ x: drag.ox + dx, y: drag.oy + dy });
    applyPos(pos);
  });
  function dragEnd(e) {
    if (!drag) return;
    if (e.type === "pointerup" && e.pointerId !== drag.id) return;
    var wasMoved = drag.moved;
    wasDrag = wasMoved;
    savePos(pos);
    document.body.classList.remove("aiass-dragging");
    drag = null;
    if (!wasMoved) { fabHandled = true; fabToggle(); } // 未拖动 = 点击，开合；同一手势的迟到 click 由标志抑制
  }
  fab.addEventListener("pointerup", dragEnd);
  fab.addEventListener("pointercancel", dragEnd);
  /* click 兜底：触控板 / 触摸 / 部分浏览器只派发 click 时也能开合（手势标志抑制双触发，勿删） */
  fab.addEventListener("click", function (e) {
    if (wasDrag) { wasDrag = false; return; } // 拖拽后的 click 忽略
    if (fabHandled) { fabHandled = false; return; } // 同一次 pointerup+click 只开合一次
    fabToggle();
  });

  /* ---------- 面板开合 / 折叠 / 隐藏 ---------- */
  function placePanel() {
    var pw = panel.offsetWidth, ph = panel.offsetHeight;
    var vw = window.innerWidth, vh = window.innerHeight;
    var fr = root.getBoundingClientRect();
    // 候选：球右侧 → 左侧 → 上方 → 下方；第一个不与球重叠且完整落在视口内的位置
    var cands = [
      { left: fr.right + 8, top: fr.top },
      { left: fr.left - pw - 8, top: fr.top },
      { left: fr.left, top: fr.top - ph - 8 },
      { left: fr.left, top: fr.bottom + 8 }
    ];
    var picked = null;
    for (var i = 0; i < cands.length; i++) {
      var c = cands[i];
      c.left = Math.max(EDGE, Math.min(vw - pw - EDGE, c.left));
      c.top = Math.max(EDGE, Math.min(vh - ph - EDGE, c.top));
      var noOverlap = c.left + pw <= fr.left - 8 || c.left >= fr.right + 8 ||
                      c.top + ph <= fr.top - 8 || c.top >= fr.bottom + 8;
      if (noOverlap) { picked = c; break; }
    }
    if (!picked) picked = { left: EDGE, top: EDGE }; // 兜底：放视口左上角，保证悬浮球永不被面板盖住
    panel.style.left = picked.left + "px";
    panel.style.top = picked.top + "px";
    panel.style.right = "auto";
    panel.style.bottom = "auto";
  }
  function openPanel() {
    if (!panel.hidden) return;
    panel.hidden = false;
    placePanel();
    document.body.classList.add("aiass-open");
    showIntro();
    setTimeout(function () { input.focus(); }, 60);
  }
  function collapsePanel() {
    if (panel.hidden) return;
    panel.hidden = true;
    document.body.classList.remove("aiass-open");
  }
  function togglePanel() {
    if (panel.hidden) openPanel(); else collapsePanel();
  }
  /* 点击面板与悬浮球之外的区域 = 收回面板 */
  document.addEventListener("pointerdown", function (e) {
    if (panel.hidden) return;
    if (root.contains(e.target) || panel.contains(e.target)) return;
    collapsePanel();
  }, true);

  /* ---------- 隐藏 / 解锁（点侧边栏首页吉祥物） ---------- */
  function isHidden() {
    return root.classList.contains("aiass-hidden");
  }
  function doHide() {
    collapsePanel();
    root.classList.add("aiass-hidden");
    lockBrand(true);
    try { localStorage.setItem(HIDDEN_KEY, "1"); } catch (e) {}
  }
  function doUnhide() {
    root.classList.remove("aiass-hidden");
    lockBrand(false);
    try { localStorage.removeItem(HIDDEN_KEY); } catch (e) {}
  }
  function lockBrand(locked) {
    var brand = document.querySelector("#brand");
    if (!brand) return;
    if (locked) {
      brand.classList.add("aiass-locked");
      brand.setAttribute("aria-label", "AI 助手已隐藏，点击解锁");
    } else {
      brand.classList.remove("aiass-locked");
      brand.removeAttribute("aria-label");
    }
  }
  /* 锁定状态下点击首页吉祥物 = 解锁（拦截默认跳转） */
  document.addEventListener("click", function (e) {
    if (!isHidden()) return;
    var t = e.target;
    while (t && t !== document) {
      if (t.classList && t.classList.contains("brand-mark")) {
        e.preventDefault();
        e.stopPropagation();
        doUnhide();
        openPanel();
        return;
      }
      t = t.parentNode;
    }
  }, true);

  /* ---------- 消息 ---------- */
  function articleIdFromHash() {
    var m = (location.hash || "").match(/#\/a\/([^?#]+)/);
    return m ? decodeURIComponent(m[1]) : "";
  }
  function addMsg(role, html) {
    var el = document.createElement("div");
    el.className = "aiass-msg " + role;
    el.innerHTML = html;
    msgs.appendChild(el);
    msgs.scrollTop = msgs.scrollHeight;
    return el;
  }
  function showIntro() {
    if (introDone) return;
    introDone = true;
    var wrap = document.createElement("div");
    wrap.className = "aiass-intro";
    wrap.innerHTML = "<p>你好，我是这个知识库的 AI 助手。可以问我：</p>";
    var chips = document.createElement("div");
    chips.className = "aiass-chips";
    SUGGEST.forEach(function (q) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "aiass-chip";
      b.textContent = q;
      b.addEventListener("click", function () { send(q); });
      chips.appendChild(b);
    });
    wrap.appendChild(chips);
    msgs.appendChild(wrap);
  }
  function setBusy(v) {
    busy = v;
    sendBtn.disabled = v;
    input.disabled = v;
    if (v) {
      var el = document.createElement("div");
      el.className = "aiass-msg assistant aiass-wait";
      el.innerHTML = '<span class="aiass-dots"><i></i><i></i><i></i></span> 正在思考…';
      msgs.appendChild(el);
      msgs.scrollTop = msgs.scrollHeight;
      waitEl = el;
    } else if (waitEl) {
      waitEl.remove();
      waitEl = null;
    }
  }
  /* 解析 SSE 行：data: {...} 或 data: [DONE]，返回 content 增量 */
  function parseSseLine(line, acc) {
    var t = line.trim();
    if (!t || t.indexOf("data:") !== 0) return "";
    var payload = t.slice(5).trim();
    if (payload === "[DONE]") return "";
    try {
      var j = JSON.parse(payload);
      var delta = j.choices && j.choices[0] && j.choices[0].delta;
      if (delta && typeof delta.content === "string") return delta.content;
      if (typeof j.response === "string") return j.response;
    } catch (e) {}
    return "";
  }

  function send(text) {
    var q = (typeof text === "string" ? text : input.value).trim();
    if (!q || busy) return;
    input.value = "";
    autoGrow();
    addMsg("user", mdInline(q));
    history.push({ role: "user", content: q });
    setBusy(true);
    var payload = { prompt: q, history: history.slice(-10), articleId: articleIdFromHash() };

    fetch("/api/ai", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload)
    })
      .then(function (r) {
        var ct = (r.headers.get("content-type") || "").toLowerCase();
        if (r.ok && ct.indexOf("text/event-stream") >= 0 && r.body) return streamReply(r);
        return r.json().then(function (d) { return { ok: r.ok, d: d }; });
      })
      .then(function (res) {
        if (res && res.streamed) return; // 流式已完成
        if (res.ok && res.d && res.d.reply) {
          history.push({ role: "assistant", content: res.d.reply });
          history = history.slice(-20);
          addMsg("assistant", md(res.d.reply));
        } else {
          addMsg("assistant", '<p class="aiass-err">' + esc((res.d && res.d.error) || "出错了，请稍后再试。") + "</p>");
        }
      })
      .catch(function () {
        addMsg("assistant", '<p class="aiass-err">网络异常，请检查连接后重试。</p>');
      })
      .then(function () { setBusy(false); });
  }

  /* 流式回复：逐块解析 SSE 并增量渲染，体验接近打字机 */
  function streamReply(resp) {
    var reader = resp.body.getReader();
    var dec = new TextDecoder();
    var acc = "";
    var full = "";
    if (waitEl) { waitEl.remove(); waitEl = null; } // 移除“正在思考”占位
    var msgEl = addMsg("assistant", "");
    var render = function () {
      msgEl.innerHTML = full ? md(full) : '<span class="aiass-dots"><i></i><i></i><i></i></span>';
      msgs.scrollTop = msgs.scrollHeight;
    };
    var pump = function () {
      return reader.read().then(function (r) {
        if (r.done) return Promise.resolve();
        acc += dec.decode(r.value, { stream: true });
        var idx;
        while ((idx = acc.indexOf("\n")) >= 0) {
          var line = acc.slice(0, idx);
          acc = acc.slice(idx + 1);
          full += parseSseLine(line);
        }
        render();
        return pump();
      });
    };
    return pump().then(function () {
      var finalText = full.trim();
      if (finalText) {
        history.push({ role: "assistant", content: finalText });
        history = history.slice(-20);
        msgEl.innerHTML = md(finalText);
        msgs.scrollTop = msgs.scrollHeight;
      } else {
        msgEl.innerHTML = '<p class="aiass-err">回答为空，请换个问法。</p>';
      }
      return { streamed: true };
    });
  }
  function autoGrow() {
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 120) + "px";
  }

  /* ---------- 事件 ---------- */
  minBtn.addEventListener("click", collapsePanel);
  hideBtn.addEventListener("click", doHide);
  sendBtn.addEventListener("click", function () { send(); });
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  });
  input.addEventListener("input", autoGrow);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") collapsePanel();
  });
  window.addEventListener("resize", function () {
    pos = clampPos(pos);
    applyPos(pos);
    if (!panel.hidden) placePanel();
  });

  /* ---------- 启动 ---------- */
  applyPos(loadPos());
  if (localStorage.getItem(HIDDEN_KEY) === "1") { doHide(); } else { doUnhide(); }
  showIntro();
})();
