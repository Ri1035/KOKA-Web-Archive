/* ============================================================
 * 术语案例库（独立于原始表格数据，渲染层按术语名挂载）
 * key 为归一化术语名：小写、去除空白与标点符号，保留中英文与数字
 * 每个条目：product(真实产品案例) / note(效果解读)
 *           code{lang,text}(可复制片段) / demo(可交互演示 id，可选)
 * 演示 HTML 见 window.KB_DEMOS，均为自包含片段，运行于沙箱 iframe
 * ============================================================ */
(function () {
  "use strict";

  function norm(s) {
    return String(s == null ? "" : s)
      .toLowerCase()
      .replace(/[\s\p{P}\p{S}]/gu, "");
  }

  /* ---------------- 可交互演示（自包含 HTML） ---------------- */
  var DEMOS = {
    magnetic: {
      title: "磁吸按钮 Magnetic Button",
      html:
"<!doctype html><html><head><meta charset='utf-8'><style>" +
"body{margin:0;min-height:100vh;display:grid;place-items:center;background:#faf7f1;font-family:-apple-system,'PingFang SC',sans-serif}" +
".mag{display:inline-flex;align-items:center;gap:8px;padding:15px 30px;border:0;border-radius:14px;" +
"background:#c0573a;color:#fff;font-size:16px;font-weight:600;cursor:pointer;" +
"box-shadow:0 12px 26px -12px rgba(192,87,58,.7);transition:transform .18s cubic-bezier(.2,.8,.25,1),box-shadow .18s;will-change:transform}" +
".mag:hover{box-shadow:0 18px 34px -12px rgba(192,87,58,.8)}" +
".dot{width:7px;height:7px;border-radius:50%;background:#fff}" +
".tip{position:fixed;bottom:26px;left:0;right:0;text-align:center;color:#8b8175;font-size:13px}" +
"</style></head><body>" +
"<button class='mag' id='b'><span class='dot'></span>把鼠标靠近我</button>" +
"<div class='tip'>在按钮附近移动，按钮会向光标轻微吸附，移开后平滑回弹</div>" +
"<script>" +
"var b=document.getElementById('b'),R=26;" +
"b.addEventListener('mousemove',function(e){" +
"var r=b.getBoundingClientRect();" +
"var x=e.clientX-(r.left+r.width/2),y=e.clientY-(r.top+r.height/2);" +
"b.style.transform='translate('+(x*0.35)+'px,'+(y*0.35)+'px)';" +
"});" +
"b.addEventListener('mouseleave',function(){b.style.transform='translate(0,0)';});" +
"<\/script></body></html>"
    },

    ripple: {
      title: "点击涟漪 Ripple",
      html:
"<!doctype html><html><head><meta charset='utf-8'><style>" +
"body{margin:0;min-height:100vh;display:grid;place-items:center;background:#faf7f1;font-family:-apple-system,'PingFang SC',sans-serif}" +
".rbtn{position:relative;overflow:hidden;padding:14px 30px;border:0;border-radius:12px;background:#3f6f5b;color:#fff;font-size:16px;cursor:pointer}" +
".ripple{position:absolute;border-radius:50%;background:rgba(255,255,255,.55);transform:scale(0);animation:rip .62s linear;pointer-events:none}" +
"@keyframes rip{to{transform:scale(4);opacity:0}}" +
".tip{position:fixed;bottom:26px;width:100%;text-align:center;color:#8b8175;font-size:13px}" +
"</style></head><body>" +
"<button class='rbtn' id='b'>连续点击任意位置</button>" +
"<div class='tip'>涟漪从点击触点扩散，是 Material Design 按钮的标准触控反馈</div>" +
"<script>" +
"document.getElementById('b').addEventListener('click',function(e){" +
"var b=e.currentTarget,r=b.getBoundingClientRect(),size=Math.max(r.width,r.height);" +
"var s=document.createElement('span');s.className='ripple';" +
"s.style.width=s.style.height=size+'px';" +
"s.style.left=(e.clientX-r.left-size/2)+'px';" +
"s.style.top=(e.clientY-r.top-size/2)+'px';" +
"b.appendChild(s);setTimeout(function(){s.remove();},650);" +
"});<\/script></body></html>"
    },

    skeleton: {
      title: "骨架屏 Skeleton",
      html:
"<!doctype html><html><head><meta charset='utf-8'><style>" +
"body{margin:0;min-height:100vh;display:grid;place-items:center;background:#faf7f1;font-family:-apple-system,'PingFang SC',sans-serif}" +
".card{width:300px;background:#fffdf9;border:1px solid #e7dfd2;border-radius:16px;padding:18px;box-shadow:0 10px 30px -18px rgba(60,45,20,.35)}" +
".sk{height:14px;border-radius:7px;margin:12px 0;background:linear-gradient(90deg,#eee6d8 25%,#f7f1e6 37%,#eee6d8 63%);background-size:400% 100%;animation:sh 1.3s ease infinite}" +
".sk.w60{width:60%}.sk.w90{width:90%}.sk.w40{width:40%}.sk.avatar{width:46px;height:46px;border-radius:50%}" +
"@keyframes sh{0%{background-position:100% 0}100%{background-position:-100% 0}}" +
".row{display:flex;gap:12px;align-items:center;margin-bottom:6px}" +
".real{display:none}.real .av{width:46px;height:46px;border-radius:50%;background:#c0573a;display:grid;place-items:center;color:#fff;font-weight:700}" +
".real h4{margin:0 0 4px;font-size:15px}.real p{margin:0;color:#8b8175;font-size:13px;line-height:1.6}" +
"button{margin-top:16px;width:100%;padding:10px;border:1px solid #d8ccb8;background:#fff;border-radius:10px;cursor:pointer;color:#5d554b}" +
"</style></head><body>" +
"<div class='card' id='c'>" +
"<div id='load'><div class='sk avatar'></div><div class='sk w60'></div><div class='sk w90'></div><div class='sk w40'></div></div>" +
"<div class='real' id='real'><div class='row'><div class='av'>K</div><div><h4>Koka</h4><p>内容加载完成</p></div></div><p>骨架屏先勾勒版式，数据到达后再替换为真实内容，降低等待的焦虑感。</p></div>" +
"<button id='btn'>重新加载</button></div>" +
"<script>var l=document.getElementById('load'),r=document.getElementById('real'),btn=document.getElementById('btn');" +
"function go(){r.style.display='none';l.style.display='block';setTimeout(function(){l.style.display='none';r.style.display='block';},1300);} " +
"btn.addEventListener('click',go);setTimeout(function(){l.style.display='none';r.style.display='block';},1300);<\/script></body></html>"
    },

    toast: {
      title: "轻提示 Toast",
      html:
"<!doctype html><html><head><meta charset='utf-8'><style>" +
"body{margin:0;min-height:100vh;display:grid;place-items:center;background:#faf7f1;font-family:-apple-system,'PingFang SC',sans-serif}" +
".wrap{display:flex;gap:12px;flex-wrap:wrap;justify-content:center}" +
"button{padding:11px 20px;border:1px solid #d8ccb8;background:#fffdf9;border-radius:11px;cursor:pointer;font-size:14px;color:#3f6f5b}" +
"#host{position:fixed;top:22px;left:50%;transform:translateX(-50%);display:flex;flex-direction:column;gap:10px;z-index:9}" +
".toast{display:flex;align-items:center;gap:10px;background:#2b2620;color:#fff;padding:11px 16px;border-radius:11px;font-size:14px;" +
"box-shadow:0 14px 30px -12px rgba(0,0,0,.5);animation:tin .28s cubic-bezier(.2,.9,.3,1.2)}" +
".toast.out{animation:tout .25s ease forwards}.toast .undo{color:#f0b48a;border:0;background:none;cursor:pointer;font-size:13px}" +
"@keyframes tin{from{opacity:0;transform:translateY(-14px) scale(.96)}to{opacity:1;transform:none}}" +
"@keyframes tout{to{opacity:0;transform:translateY(-10px)}}" +
"</style></head><body><div class='wrap'>" +
"<button data-t='保存成功'>成功提示</button>" +
"<button data-t='网络异常，请重试'>错误提示</button>" +
"<button data-t='undo'>带撤销操作</button>" +
"</div><div id='host'></div>" +
"<script>var host=document.getElementById('host');" +
"function toast(msg,undo){var t=document.createElement('div');t.className='toast';" +
"t.innerHTML='<span>'+msg+'</span>'+(undo?\"<button class='undo'>撤销</button>\":'');host.appendChild(t);" +
"var close=function(){t.classList.add('out');setTimeout(function(){t.remove();},250);};" +
"var u=t.querySelector('.undo');if(u)u.onclick=function(){t.querySelector('span').textContent='已撤销';setTimeout(close,900);};" +
"setTimeout(close,2400);}" +
"document.querySelectorAll('button[data-t]').forEach(function(b){b.onclick=function(){toast(b.dataset.t==='undo'?'已删除一条记录',true);};});<\/script></body></html>"
    },

    stagger: {
      title: "错峰进场 Stagger Reveal",
      html:
"<!doctype html><html><head><meta charset='utf-8'><style>" +
"body{margin:0;min-height:100vh;display:grid;place-items:center;background:#faf7f1;font-family:-apple-system,'PingFang SC',sans-serif}" +
".box{width:280px}.item{background:#fffdf9;border:1px solid #e7dfd2;border-radius:12px;padding:14px 16px;margin:10px 0;box-shadow:0 8px 22px -16px rgba(60,45,20,.4);" +
"opacity:0;transform:translateY(16px)}.item.in{animation:up .5s cubic-bezier(.2,.8,.25,1) forwards}" +
"@keyframes up{to{opacity:1;transform:none}}" +
"button{width:100%;margin-bottom:8px;padding:11px;border:0;border-radius:11px;background:#c0573a;color:#fff;font-size:14px;cursor:pointer}" +
"</style></head><body><div class='box'>" +
"<button id='go'>重新播放进场</button>" +
"<div class='item'>列表项 01</div><div class='item'>列表项 02</div><div class='item'>列表项 03</div><div class='item'>列表项 04</div><div class='item'>列表项 05</div>" +
"</div><script>var items=[].slice.call(document.querySelectorAll('.item'));" +
"function run(){items.forEach(function(el,i){el.classList.remove('in');void el.offsetWidth;setTimeout(function(){el.classList.add('in');},i*90);});}" +
"document.getElementById('go').onclick=run;run();<\/script></body></html>"
    }
  };

  /* ---------------- 术语 → 案例 ---------------- */
  var CASES = {};
  function add(term, c) { CASES[norm(term)] = c; }

  add("淡入 Fade In", {
    product: "Linear 侧边面板、Notion 图片懒加载、YouTube 切换清晰度",
    note: "元素出现时透明度由 0 到 1，是最克制的进场方式，适合不希望打断注意力的内容更新。",
    code: { lang: "css", text:
".fade-in{opacity:0;animation:fadeIn .35s ease forwards}\n" +
"@keyframes fadeIn{to{opacity:1}}\n" +
"/* 尊重系统“减少动态效果”偏好 */\n" +
"@media (prefers-reduced-motion:reduce){.fade-in{animation:none;opacity:1}}" }
  });

  add("上滑进入 Slide Up", {
    product: "iOS 从底部弹出的 Action Sheet、移动端评论面板",
    note: "元素自下而上滑入并伴随淡入，方向暗示它“来自下方”，常用于底部弹层。",
    code: { lang: "css", text:
".slide-up{opacity:0;transform:translateY(24px);\n" +
"  animation:slideUp .32s cubic-bezier(.2,.8,.25,1) forwards}\n" +
"@keyframes slideUp{to{opacity:1;transform:none}}" }
  });

  add("Spring In", {
    product: "iOS 弹窗、Linear 命令面板、各类卡片展开",
    note: "用带过冲的弹性曲线替代线性缓动，元素轻微“弹”一下再停住，触感更像真实物体。",
    code: { lang: "css", text:
".spring-in{animation:springIn .5s cubic-bezier(.34,1.56,.64,1) both}\n" +
"@keyframes springIn{from{opacity:0;transform:scale(.9) translateY(10px)}to{opacity:1;transform:none}}" }
  });

  add("Stagger Reveal", {
    product: "Linear / Jira  issue 列表、Notion 数据库行、相册网格",
    note: "一组元素按顺序逐个错峰进场，比整体一起出现更有节奏，也引导视线从上到下浏览。",
    code: { lang: "javascript", text:
"items.forEach((el,i)=>{\n" +
"  el.classList.add('fade-in');\n" +
"  el.style.animationDelay = (i*70)+'ms'; // 每项递增约 60–100ms\n" +
"});" },
    demo: "stagger"
  });

  add("Page Transition", {
    product: "Vercel / SvelteKit 官网、新版 Chrome 文档（View Transitions）",
    note: "整页或视图切换时做交叉淡入淡出，避免白屏闪烁；现代浏览器可用原生 View Transitions API。",
    code: { lang: "javascript", text:
"// 浏览器原生视图过渡（Chrome/Edge 111+）\n" +
"function navigate(update){\n" +
"  if(!document.startViewTransition) return update();\n" +
"  document.startViewTransition(update);\n" +
"}\n" +
"/* 交叉淡入淡出 */\n" +
"::view-transition-old(root),::view-transition-new(root){animation-duration:.25s}" }
  });

  add("Magnetic Button", {
    product: "Stripe 支付 CTA、Linear 落地页主按钮、Awwwards 获奖站点",
    note: "鼠标靠近时按钮朝光标方向轻微位移并在离开时回弹，赋予主操作“可被牵引”的高级质感，强度通常取位移的 0.25–0.4 倍避免眩晕。",
    code: { lang: "javascript", text:
"btn.addEventListener('mousemove',e=>{\n" +
"  const r=btn.getBoundingClientRect();\n" +
"  const x=e.clientX-(r.left+r.width/2);\n" +
"  const y=e.clientY-(r.top+r.height/2);\n" +
"  btn.style.transform=`translate(${x*.35}px,${y*.35}px)`;\n" +
"});\n" +
"btn.addEventListener('mouseleave',()=>btn.style.transform='');" },
    demo: "magnetic"
  });

  add("Hover Lift", {
    product: "Vercel / Stripe 定价卡片、商品卡片网格",
    note: "悬停时卡片上浮几像素、阴影加深，明确表达“这是一个可点击对象”，是最常用的桌面端可点性暗示。",
    code: { lang: "css", text:
".card{transition:transform .18s ease,box-shadow .18s ease}\n" +
".card:hover{transform:translateY(-4px);\n" +
"  box-shadow:0 22px 40px -20px rgba(20,20,20,.28)}" }
  });

  add("Ripple", {
    product: "Material Design 按钮、Android 触控组件、部分后台管理系统",
    note: "从手指触点扩散一圈水波，精确告诉用户“你点在了哪里”，移动端触控反馈尤其自然。",
    code: { lang: "javascript", text:
"btn.addEventListener('click',e=>{\n" +
"  const r=btn.getBoundingClientRect(),s=Math.max(r.width,r.height);\n" +
"  const rip=document.createElement('span');\n" +
"  rip.style.cssText=`width:${s}px;height:${s}px;left:${e.clientX-r.left-s/2}px;top:${e.clientY-r.top-s/2}px`;\n" +
"  rip.className='ripple';btn.appendChild(rip);\n" +
"  rip.addEventListener('animationend',()=>rip.remove());\n" +
"});" },
    demo: "ripple"
  });

  add("Loading Button", {
    product: "GitHub 提交按钮、登录 / 支付主按钮",
    note: "点击提交后按钮原地转为加载态并禁用，防止重复提交，同时让反馈发生在用户视线所在处。",
    code: { lang: "html", text:
"<button class='btn is-loading' disabled>\n" +
"  <span class='spinner' aria-hidden='true'></span>提交中…\n" +
"</button>\n" +
"/* .spinner 用 border 做环形旋转；is-loading 时 cursor:not-allowed */" }
  });

  add("Skeleton", {
    product: "Facebook 信息流、YouTube 列表、Vercel Dashboard、飞书文档加载",
    note: "数据未到时先渲染与真实版式一致的灰色占位并播放微光扫描，让用户提前感知布局，比转圈等待更“快”。",
    code: { lang: "css", text:
".skeleton{border-radius:8px;background:linear-gradient(90deg,#eee 25%,#f5f5f5 37%,#eee 63%);\n" +
"  background-size:400% 100%;animation:shimmer 1.3s infinite}\n" +
"@keyframes shimmer{0%{background-position:100% 0}100%{background-position:-100% 0}}" },
    demo: "skeleton"
  });

  add("Toast", {
    product: "微信 / iOS 的顶部轻提示、Gmail“已保存”、GitHub 操作反馈",
    note: "短暂浮层、无需确认、自动消失，用于反馈“操作已完成”这类低风险结果，不打断当前流程。",
    code: { lang: "javascript", text:
"function toast(msg){\n" +
"  const t=document.createElement('div');\n" +
"  t.className='toast';t.textContent=msg;\n" +
"  host.appendChild(t);\n" +
"  setTimeout(()=>{t.classList.add('out');\n" +
"    setTimeout(()=>t.remove(),250);},2200);\n" +
"}" },
    demo: "toast"
  });

  add("Snackbar", {
    product: "Material Design 应用、Gmail“邮件已归档 · 撤销”",
    note: "与 Toast 类似但固定在底部、可带一个操作按钮（如“撤销”），适合需要给用户一次补救机会的操作。",
    code: { lang: "html", text:
"<div class='snackbar'>已删除一条记录" +
"<button class='snack-action'>撤销</button></div>" }
  });

  add("Tooltip", {
    product: "GitHub 图标按钮、Figma 工具栏、各类仅图标的操作",
    note: "鼠标悬停在图标按钮上时出现的小气泡文字说明，用于补充含义；要加延迟避免快速划过时闪烁，移动端通常不依赖它。",
    code: { lang: "css", text:
".tip{position:relative}\n" +
".tip::after{content:attr(data-tip);position:absolute;bottom:calc(100% + 8px);left:50%;\n" +
"  transform:translateX(-50%);background:#2b2620;color:#fff;font-size:12px;padding:4px 8px;\n" +
"  border-radius:6px;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .15s .2s}\n" +
".tip:hover::after{opacity:1}" }
  });

  window.KB_CASE_NORM = norm;
  window.KB_CASES = CASES;
  // 每个可交互 Demo 归属的文章 id（首页聚合入口深链用，新增跨文章 Demo 时在此指定）
  Object.keys(DEMOS).forEach(function (k) { if (!DEMOS[k].art) DEMOS[k].art = "C0uId6Qluos9AKxH2KDcX0ywnWb"; });
  window.KB_DEMOS = DEMOS;
  window.KB_DEMO_LIST = Object.keys(DEMOS).map(function (k) {
    return { id: k, title: DEMOS[k].title, art: DEMOS[k].art };
  });
})();
