/* Vibe Coding 知识库 AI 助手 — 悬浮聊天面板（调 /api/ai，Pages Function + Workers AI） */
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

  /* ---------- DOM ---------- */
  var root = document.createElement("div");
  root.className = "aiass";
  root.innerHTML =
    '<button class="aiass-fab" type="button" aria-label="打开 AI 助手" title="知识库 AI 助手">' +
      '<img src="assets/img/logo.svg" alt="" width="26" height="26" />' +
    "</button>" +
    '<div class="aiass-panel" hidden>' +
      '<div class="aiass-head">' +
        '<span class="aiass-title">知识库 AI 助手</span>' +
        '<button class="aiass-close" type="button" aria-label="关闭助手">×</button>' +
      "</div>" +
      '<div class="aiass-body"><div class="aiass-msgs" role="log" aria-live="polite"></div></div>' +
      '<div class="aiass-foot">' +
        '<textarea class="aiass-input" rows="1" placeholder="问问术语、实现思路或该看哪篇…（Enter 发送 / Shift+Enter 换行）"></textarea>' +
        '<button class="aiass-send" type="button">发送</button>' +
      "</div>" +
    "</div>";
  document.body.appendChild(root);

  var fab = root.querySelector(".aiass-fab");
  var panel = root.querySelector(".aiass-panel");
  var closeBtn = root.querySelector(".aiass-close");
  var msgs = root.querySelector(".aiass-msgs");
  var input = root.querySelector(".aiass-input");
  var sendBtn = root.querySelector(".aiass-send");

  var history = [];
  var busy = false;
  var introDone = false;

  var SUGGEST = [
    "什么是 Vibe Coding？",
    "Hover 有哪些常见交互写法？",
    "怎么用 AI 写一个加载动效？",
    "项目实战从哪篇开始？"
  ];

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
    sendBtn.classList.toggle("loading", v);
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
  var waitEl = null;

  function send(text) {
    var q = (typeof text === "string" ? text : input.value).trim();
    if (!q || busy) return;
    input.value = "";
    autoGrow();
    addMsg("user", mdInline(q));
    history.push({ role: "user", content: q });
    setBusy(true);

    var payload = {
      prompt: q,
      history: history.slice(-10),
      articleId: articleIdFromHash()
    };

    fetch("/api/ai", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload)
    })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (res) {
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

  function autoGrow() {
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 120) + "px";
  }

  fab.addEventListener("click", function () {
    var open = !panel.hidden;
    panel.hidden = !open;
    fab.classList.toggle("open", !open);
    document.body.classList.toggle("aiass-open", !open);
    if (!open) { showIntro(); setTimeout(function () { input.focus(); }, 60); }
  });
  closeBtn.addEventListener("click", function () {
    panel.hidden = true;
    fab.classList.remove("open");
    document.body.classList.remove("aiass-open");
  });
  sendBtn.addEventListener("click", function () { send(); });
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  });
  input.addEventListener("input", autoGrow);

  showIntro();
})();
