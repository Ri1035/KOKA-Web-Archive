/* ============================================================
 * 动效演示库（独立于原始表格数据，渲染层按术语名挂载）
 * key 为归一化术语名：小写、去除空白与标点符号，保留中英文与数字
 *
 * 播放器协议（内联运行，非 iframe）：
 *   title  标题
 *   art    归属文章 id（首页聚合深链用，默认“第一部分：视觉与Motion”）
 *   hint   可选，操作提示
 *   body   注入固定画布的 DOM
 *   css    作用域样式，用 %S% 代表画布根 [data-d="<id>"]；@keyframes 用 k-<id> 前缀
 *   mount(box, canvas)  可选，首次注入后绑定交互
 *   play/pause/replay(box, canvas) 可选；不提供则用纯 CSS 的 playing/paused 类切换
 *
 * 约定：未播放（就绪）态元素处于“可见的静止/终态”；加 .playing 后动画才运行，
 *       .paused 由全局规则把动画 play-state 置为 paused。
 * ============================================================ */
(function () {
  "use strict";

  function norm(s) {
    return String(s == null ? "" : s)
      .toLowerCase()
      .replace(/[\s\p{P}\p{S}]/gu, "");
  }

  var ART_DEFAULT = "C0uId6Qluos9AKxH2KDcX0ywnWb";

  /* ---------------- 动效演示 ---------------- */
  var DEMOS = {

    fadein: {
      title: "淡入 Fade In",
      hint: "元素透明度由 0 到 1",
      body: '<div class="blk">淡入内容块 · Fade In</div>',
      css:
        "%S%{display:grid;place-items:center}" +
        "%S% .blk{padding:24px 34px;border-radius:14px;background:#fff;border:1px solid #e7dfd2;" +
        "box-shadow:0 12px 30px -18px rgba(60,45,20,.45);font-weight:600;color:#5d554b;opacity:1}" +
        "%S%.playing .blk{animation:k-fadein .9s ease both}" +
        "@keyframes k-fadein{from{opacity:0}to{opacity:1}}"
    },

    slideup: {
      title: "上滑进入 Slide Up",
      hint: "自下而上滑入并淡入，常用于底部弹层",
      body: '<div class="sheet"><span class="grab"></span><span class="ln w70"></span><span class="ln w90"></span><span class="ln w55"></span></div>',
      css:
        "%S%{display:grid;place-items:center}" +
        "%S% .sheet{width:250px;background:#fffdf9;border:1px solid #e7dfd2;border-radius:18px 18px 14px 14px;" +
        "padding:16px 20px 22px;box-shadow:0 -10px 34px -18px rgba(60,45,20,.4);opacity:1;transform:none}" +
        "%S% .grab{display:block;width:42px;height:4px;border-radius:2px;background:#e0d6c4;margin:0 auto 16px}" +
        "%S% .ln{display:block;height:12px;border-radius:6px;background:#ece3d4;margin:12px 0}" +
        "%S% .w70{width:70%}%S% .w90{width:90%}%S% .w55{width:55%}" +
        "%S%.playing .sheet{animation:k-slideup .55s cubic-bezier(.2,.8,.25,1) both}" +
        "@keyframes k-slideup{from{opacity:0;transform:translateY(46px)}to{opacity:1;transform:none}}"
    },

    spring: {
      title: "弹性进场 Spring In",
      hint: "带轻微过冲的弹性缩放，触感更像真实物体",
      body: '<div class="pop"><span class="chk">✓</span> 已完成</div>',
      css:
        "%S%{display:grid;place-items:center}" +
        "%S% .pop{display:inline-flex;align-items:center;gap:10px;padding:16px 28px;border-radius:14px;" +
        "background:#3f6f5b;color:#fff;font-weight:700;font-size:16px;box-shadow:0 16px 32px -16px rgba(63,111,91,.7)}" +
        "%S% .chk{display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.22)}" +
        "%S%.playing .pop{animation:k-spring .6s cubic-bezier(.34,1.56,.64,1) both}" +
        "@keyframes k-spring{0%{opacity:0;transform:scale(.85) translateY(12px)}70%{transform:scale(1.04)}100%{opacity:1;transform:none}}"
    },

    stagger: {
      title: "错峰进场 Stagger Reveal",
      hint: "一组元素按顺序逐个进场，引导视线自上而下",
      body: '<div class="col"><div class="item">列表项 01</div><div class="item">列表项 02</div><div class="item">列表项 03</div><div class="item">列表项 04</div><div class="item">列表项 05</div></div>',
      css:
        "%S%{display:grid;place-items:center}" +
        "%S% .col{width:260px}" +
        "%S% .item{background:#fffdf9;border:1px solid #e7dfd2;border-radius:12px;padding:13px 16px;margin:8px 0;" +
        "box-shadow:0 8px 22px -16px rgba(60,45,20,.4);color:#5d554b;font-size:14px;opacity:1;transform:none}" +
        "%S%.playing .item{animation:k-stg .5s cubic-bezier(.2,.8,.25,1) both}" +
        "%S%.playing .item:nth-child(1){animation-delay:0ms}" +
        "%S%.playing .item:nth-child(2){animation-delay:90ms}" +
        "%S%.playing .item:nth-child(3){animation-delay:180ms}" +
        "%S%.playing .item:nth-child(4){animation-delay:270ms}" +
        "%S%.playing .item:nth-child(5){animation-delay:360ms}" +
        "@keyframes k-stg{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}"
    },

    pagetransition: {
      title: "页面过渡 Page Transition",
      hint: "视图切换时交叉淡入淡出，避免白屏闪烁",
      body: '<div class="stage"><div class="pg a">页面 A</div><div class="pg b">页面 B</div></div>',
      css:
        "%S%{display:grid;place-items:center}" +
        "%S% .stage{position:relative;width:240px;height:150px}" +
        "%S% .pg{position:absolute;inset:0;display:grid;place-items:center;border-radius:14px;font-weight:700;font-size:18px}" +
        "%S% .a{background:#e7dfd2;color:#5d554b;opacity:1}" +
        "%S% .b{background:#3f6f5b;color:#fff;opacity:0}" +
        "%S%.playing .a{animation:k-pout .5s ease forwards}" +
        "%S%.playing .b{animation:k-pin .5s .15s ease forwards}" +
        "@keyframes k-pout{to{opacity:0}}@keyframes k-pin{to{opacity:1}}"
    },

    magnetic: {
      title: "磁吸按钮 Magnetic Button",
      hint: "播放后在按钮附近移动鼠标，按钮会吸附光标",
      body: '<button class="mag" type="button"><span class="dot"></span>把鼠标靠近我</button>',
      css:
        "%S%{display:grid;place-items:center}" +
        "%S% .mag{display:inline-flex;align-items:center;gap:8px;padding:15px 30px;border:0;border-radius:14px;" +
        "background:#c0573a;color:#fff;font-size:16px;font-weight:600;cursor:pointer;" +
        "box-shadow:0 12px 26px -12px rgba(192,87,58,.7);transition:transform .18s cubic-bezier(.2,.8,.25,1),box-shadow .18s;will-change:transform}" +
        "%S%.playing .mag:hover{box-shadow:0 18px 34px -12px rgba(192,87,58,.85)}" +
        "%S% .dot{width:7px;height:7px;border-radius:50%;background:#fff}",
      mount: function (box, cv) {
        var b = cv.querySelector(".mag");
        cv.addEventListener("mousemove", function (e) {
          if (!cv.classList.contains("playing")) return;
          var r = b.getBoundingClientRect();
          b.style.transform = "translate(" + ((e.clientX - (r.left + r.width / 2)) * 0.35) + "px," +
            ((e.clientY - (r.top + r.height / 2)) * 0.35) + "px)";
        });
        b.addEventListener("mouseleave", function () { b.style.transform = ""; });
        cv._magBtn = b;
      },
      play: function (box, cv) { cv.classList.add("playing"); },
      pause: function (box, cv) {
        cv.classList.remove("playing");
        if (cv._magBtn) cv._magBtn.style.transform = "";
      },
      replay: function (box, cv) {
        cv.classList.add("playing");
        if (cv._magBtn && cv._magBtn.animate) {
          cv._magBtn.animate([{ transform: "scale(.9)" }, { transform: "scale(1)" }], { duration: 280, easing: "ease-out" });
        }
      }
    },

    hoverlift: {
      title: "悬停上浮 Hover Lift",
      hint: "播放后把鼠标悬停在卡片上",
      body: '<div class="hcard"><h4>可点击卡片</h4><p>悬停上浮 · 阴影加深</p></div>',
      css:
        "%S%{display:grid;place-items:center}" +
        "%S% .hcard{width:230px;background:#fffdf9;border:1px solid #e7dfd2;border-radius:16px;padding:20px 22px;" +
        "box-shadow:0 10px 26px -18px rgba(60,45,20,.4);transition:transform .18s ease,box-shadow .18s ease}" +
        "%S% .hcard h4{margin:0 0 6px;font-size:15px;color:#3c352b}" +
        "%S% .hcard p{margin:0;font-size:13px;color:#8b8175}" +
        "%S%.playing .hcard:hover{transform:translateY(-6px);box-shadow:0 26px 42px -20px rgba(20,20,20,.32)}"
    },

    ripple: {
      title: "点击涟漪 Ripple",
      hint: "播放后连续点击按钮，涟漪从触点扩散",
      body: '<button class="rbtn" type="button">连续点击任意位置</button>',
      css:
        "%S%{display:grid;place-items:center}" +
        "%S% .rbtn{position:relative;overflow:hidden;padding:14px 30px;border:0;border-radius:12px;" +
        "background:#3f6f5b;color:#fff;font-size:16px;cursor:pointer}" +
        "%S% .ripple{position:absolute;border-radius:50%;background:rgba(255,255,255,.55);transform:scale(0);" +
        "animation:k-rip .62s linear;pointer-events:none}" +
        "@keyframes k-rip{to{transform:scale(4);opacity:0}}",
      mount: function (box, cv) {
        var b = cv.querySelector(".rbtn");
        b.addEventListener("click", function (e) {
          if (!cv.classList.contains("playing")) return;
          var r = b.getBoundingClientRect(), size = Math.max(r.width, r.height);
          var s = document.createElement("span");
          s.className = "ripple";
          s.style.width = s.style.height = size + "px";
          s.style.left = (e.clientX - r.left - size / 2) + "px";
          s.style.top = (e.clientY - r.top - size / 2) + "px";
          b.appendChild(s);
          setTimeout(function () { s.remove(); }, 650);
        });
      },
      play: function (box, cv) { cv.classList.add("playing"); },
      pause: function (box, cv) { cv.classList.remove("playing"); },
      replay: function (box, cv) { cv.classList.add("playing"); }
    },

    loadingbtn: {
      title: "加载按钮 Loading Button",
      hint: "点击提交后原地转为加载态并禁用，防止重复提交",
      body: '<button class="lb" type="button"><span class="spin"></span>提交中…</button>',
      css:
        "%S%{display:grid;place-items:center}" +
        "%S% .lb{display:inline-flex;align-items:center;gap:9px;padding:13px 26px;border:0;border-radius:12px;" +
        "background:#5d554b;color:#fff;font-size:15px;font-weight:600;cursor:default}" +
        "%S% .spin{width:15px;height:15px;border:2px solid rgba(255,255,255,.4);border-top-color:#fff;border-radius:50%;display:inline-block}" +
        "%S%.playing .spin{animation:k-spin .8s linear infinite}" +
        "@keyframes k-spin{to{transform:rotate(360deg)}}"
    },

    skeleton: {
      title: "骨架屏 Skeleton",
      hint: "数据未到时先勾勒版式并播放微光扫描",
      body: '<div class="scard"><div class="row"><span class="sk av"></span><span class="col2"><span class="sk w60"></span><span class="sk w40"></span></span></div><span class="sk w90"></span><span class="sk w90"></span><span class="sk w70"></span></div>',
      css:
        "%S%{display:grid;place-items:center}" +
        "%S% .scard{width:280px;background:#fffdf9;border:1px solid #e7dfd2;border-radius:16px;padding:18px;" +
        "box-shadow:0 10px 30px -18px rgba(60,45,20,.35)}" +
        "%S% .row{display:flex;gap:12px;align-items:center;margin-bottom:12px}" +
        "%S% .col2{flex:1}" +
        "%S% .sk{display:block;height:13px;border-radius:7px;margin:11px 0;background:#ece4d5}" +
        "%S% .sk.av{width:44px;height:44px;border-radius:50%;margin:0;flex:0 0 44px}" +
        "%S% .w40{width:40%}%S% .w60{width:60%}%S% .w70{width:70%}%S% .w90{width:90%}" +
        "%S%.playing .sk{background:linear-gradient(90deg,#ece4d5 25%,#f7f1e6 37%,#ece4d5 63%);" +
        "background-size:400% 100%;animation:k-sh 1.3s ease infinite}" +
        "@keyframes k-sh{0%{background-position:100% 0}100%{background-position:-100% 0}}"
    },

    toast: {
      title: "轻提示 Toast",
      hint: "播放自动弹出，也可点击按钮触发；短暂浮现后自动消失",
      body: '<div class="tbtns"><button data-m="保存成功" type="button">成功提示</button><button data-m="网络异常，请重试" type="button">错误提示</button></div><div class="thost"></div>',
      css:
        "%S%{display:grid;place-items:center;overflow:hidden}" +
        "%S% .tbtns{display:flex;gap:10px}" +
        "%S% .tbtns button{padding:10px 18px;border:1px solid #d8ccb8;background:#fffdf9;border-radius:11px;" +
        "cursor:pointer;font-size:14px;color:#3f6f5b}" +
        "%S% .thost{position:absolute;top:14px;left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:8px;z-index:2}" +
        "%S% .toast{background:#2b2620;color:#fff;padding:10px 16px;border-radius:11px;font-size:13.5px;" +
        "box-shadow:0 14px 30px -12px rgba(0,0,0,.5);max-width:86%;text-align:center}" +
        "%S% .toast.in{animation:k-tin .28s cubic-bezier(.2,.9,.3,1.2) both}" +
        "%S% .toast.out{animation:k-tout .25s ease forwards}" +
        "@keyframes k-tin{from{opacity:0;transform:translateY(-14px) scale(.96)}to{opacity:1;transform:none}}" +
        "@keyframes k-tout{to{opacity:0;transform:translateY(-10px)}}",
      mount: function (box, cv) {
        var host = cv.querySelector(".thost");
        cv._showToast = function (msg) {
          var t = document.createElement("div");
          t.className = "toast in";
          t.textContent = msg;
          host.appendChild(t);
          setTimeout(function () { t.classList.add("out"); setTimeout(function () { t.remove(); }, 250); }, 1700);
        };
        [].slice.call(cv.querySelectorAll("button[data-m]")).forEach(function (b) {
          b.addEventListener("click", function () {
            if (cv.classList.contains("playing")) cv._showToast(b.dataset.m);
          });
        });
      },
      play: function (box, cv) {
        cv.classList.add("playing");
        if (!cv._toastOnce) { cv._toastOnce = 1; setTimeout(function () { cv._showToast("操作成功"); }, 120); }
      },
      pause: function (box, cv) { cv.classList.remove("playing"); cv.querySelector(".thost").innerHTML = ""; },
      replay: function (box, cv) {
        cv.classList.add("playing");
        cv.querySelector(".thost").innerHTML = "";
        cv._showToast("这是一条轻提示");
      }
    },

    snackbar: {
      title: "底部提示条 Snackbar",
      hint: "固定底部、可带“撤销”操作，适合需要补救的操作",
      body: '<button class="del" type="button">删除一条记录</button><div class="bar"><span>已删除 1 条记录</span><button type="button">撤销</button></div>',
      css:
        "%S%{display:grid;place-items:center;overflow:hidden}" +
        "%S% .del{padding:11px 20px;border:1px solid #d8ccb8;background:#fffdf9;border-radius:11px;cursor:pointer;font-size:14px;color:#a4462f}" +
        "%S% .bar{position:absolute;left:14px;right:14px;bottom:14px;display:flex;align-items:center;justify-content:space-between;" +
        "gap:10px;background:#2b2620;color:#fff;padding:12px 16px;border-radius:12px;font-size:13.5px;" +
        "box-shadow:0 14px 30px -12px rgba(0,0,0,.5);transform:translateY(170%)}" +
        "%S% .bar button{border:0;background:none;color:#f0b48a;font-weight:700;font-size:13.5px;cursor:pointer}" +
        "%S%.playing .bar{animation:k-snack .4s cubic-bezier(.2,.8,.25,1) forwards}" +
        "@keyframes k-snack{to{transform:none}}"
    },

    tooltip: {
      title: "工具提示 Tooltip",
      hint: "播放后悬停图标按钮，出现文字说明",
      body: '<button class="tip" data-tip="加入收藏夹" type="button">★</button>',
      css:
        "%S%{display:grid;place-items:center}" +
        "%S% .tip{position:relative;width:52px;height:52px;border-radius:14px;border:1px solid #d8ccb8;background:#fffdf9;" +
        "font-size:20px;color:#5d554b;cursor:pointer}" +
        "%S% .tip::after{content:attr(data-tip);position:absolute;bottom:calc(100% + 10px);left:50%;transform:translateX(-50%) translateY(4px);" +
        "background:#2b2620;color:#fff;font-size:12px;padding:5px 9px;border-radius:7px;white-space:nowrap;opacity:0;" +
        "pointer-events:none;transition:opacity .15s,transform .15s}" +
        "%S%.playing .tip:hover::after{opacity:1;transform:translateX(-50%) translateY(0)}"
    },

    fadeout: {
      title: "淡出 Fade Out",
      hint: "元素透明度由 1 降到 0，退出完成后再移除",
      body: '<div class="blk">淡出内容块 · Fade Out</div>',
      css:
        "%S%{display:grid;place-items:center}" +
        "%S% .blk{padding:24px 34px;border-radius:14px;background:#fff;border:1px solid #e7dfd2;" +
        "box-shadow:0 12px 30px -18px rgba(60,45,20,.45);font-weight:600;color:#5d554b;opacity:1}" +
        "%S%.playing .blk{animation:k-fadeout 1s ease forwards}" +
        "@keyframes k-fadeout{from{opacity:1}to{opacity:0}}"
    },

    slidedown: {
      title: "下滑进入 Slide Down",
      hint: "自上方向下滑入并淡入，常用于顶部提示条",
      body: '<div class="bar"><span class="bdot"></span>新消息已送达，点击查看</div>',
      css:
        "%S%{display:grid;place-items:start center;padding-top:8px}" +
        "%S% .bar{display:inline-flex;align-items:center;gap:9px;padding:12px 20px;border-radius:12px;" +
        "background:#fffdf9;border:1px solid #e7dfd2;box-shadow:0 12px 26px -16px rgba(60,45,20,.4);" +
        "font-size:14px;color:#5d554b;opacity:1;transform:none}" +
        "%S% .bdot{width:8px;height:8px;border-radius:50%;background:#3f6f5b}" +
        "%S%.playing .bar{animation:k-sdown .55s cubic-bezier(.2,.8,.25,1) both}" +
        "@keyframes k-sdown{from{opacity:0;transform:translateY(-40px)}to{opacity:1;transform:none}}"
    },

    slideleft: {
      title: "左侧滑入 Slide Left",
      hint: "自左侧滑入并淡入，常用于抽屉、详情面板",
      body: '<div class="panel"><span class="pl w80"></span><span class="pl w95"></span><span class="pl w60"></span><span class="pl w85"></span></div>',
      css:
        "%S%{display:grid;place-items:center}" +
        "%S% .panel{width:210px;background:#fffdf9;border:1px solid #e7dfd2;border-radius:14px;padding:16px 18px;" +
        "box-shadow:0 12px 28px -16px rgba(60,45,20,.4);opacity:1;transform:none}" +
        "%S% .pl{display:block;height:11px;border-radius:6px;background:#ece3d4;margin:12px 0}" +
        "%S% .w60{width:60%}%S% .w80{width:80%}%S% .w85{width:85%}%S% .w95{width:95%}" +
        "%S%.playing .panel{animation:k-sleft .55s cubic-bezier(.2,.8,.25,1) both}" +
        "@keyframes k-sleft{from{opacity:0;transform:translateX(-60px)}to{opacity:1;transform:none}}"
    },

    slideright: {
      title: "右侧滑入 Slide Right",
      hint: "自右侧滑入并淡入，常用于右侧抽屉、操作反馈",
      body: '<div class="card2"><span class="av"></span><span class="meta"><span class="pl w70"></span><span class="pl w45"></span></span></div>',
      css:
        "%S%{display:grid;place-items:center}" +
        "%S% .card2{display:flex;align-items:center;gap:13px;width:250px;background:#fffdf9;border:1px solid #e7dfd2;" +
        "border-radius:14px;padding:14px 16px;box-shadow:0 12px 28px -16px rgba(60,45,20,.4);opacity:1;transform:none}" +
        "%S% .av{width:42px;height:42px;border-radius:50%;flex:0 0 42px;background:#e2d8c6}" +
        "%S% .meta{flex:1}" +
        "%S% .pl{display:block;height:11px;border-radius:6px;background:#ece3d4;margin:9px 0}" +
        "%S% .w45{width:45%}%S% .w70{width:70%}" +
        "%S%.playing .card2{animation:k-sright .55s cubic-bezier(.2,.8,.25,1) both}" +
        "@keyframes k-sright{from{opacity:0;transform:translateX(60px)}to{opacity:1;transform:none}}"
    },

    scalein: {
      title: "缩放进入 Scale In",
      hint: "从小到大缩放入场，配合淡入聚焦注意力",
      body: '<div class="sq"><span class="chk">✓</span></div>',
      css:
        "%S%{display:grid;place-items:center}" +
        "%S% .sq{width:96px;height:96px;border-radius:24px;display:grid;place-items:center;" +
        "background:#3f6f5b;color:#fff;font-size:34px;box-shadow:0 20px 40px -18px rgba(63,111,91,.7);transform:none;opacity:1}" +
        "%S%.playing .sq{animation:k-scalein .55s cubic-bezier(.2,.8,.25,1) both}" +
        "@keyframes k-scalein{from{opacity:0;transform:scale(.72)}to{opacity:1;transform:scale(1)}}"
    },

    scaleout: {
      title: "缩放退出 Scale Out",
      hint: "从当前状态缩小并淡出，用于元素离场",
      body: '<div class="sq2"><span class="x">×</span></div>',
      css:
        "%S%{display:grid;place-items:center}" +
        "%S% .sq2{width:96px;height:96px;border-radius:24px;display:grid;place-items:center;" +
        "background:#c0573a;color:#fff;font-size:34px;box-shadow:0 20px 40px -18px rgba(192,87,58,.6);opacity:1;transform:none}" +
        "%S%.playing .sq2{animation:k-scaleout .6s ease forwards}" +
        "@keyframes k-scaleout{from{opacity:1;transform:scale(1)}to{opacity:0;transform:scale(.72)}}"
    },

    maskreveal: {
      title: "遮罩揭示 Mask Reveal",
      hint: "遮罩横向滑开，逐渐露出下方内容",
      body: '<div class="mv"><span class="mvtxt">MASK REVEAL</span><i class="mask"></i></div>',
      css:
        "%S%{display:grid;place-items:center}" +
        "%S% .mv{position:relative;width:250px;height:120px;border-radius:16px;overflow:hidden;" +
        "display:grid;place-items:center;background:linear-gradient(135deg,#3f6f5b,#5d8a74)}" +
        "%S% .mvtxt{color:#fff;font-weight:800;letter-spacing:3px;font-size:18px}" +
        "%S% .mask{position:absolute;inset:0;background:#2b2620;transform:translateX(-100%)}" +
        "%S%.playing .mask{animation:k-mask .9s cubic-bezier(.65,0,.35,1) forwards}" +
        "@keyframes k-mask{from{transform:translateX(0)}to{transform:translateX(-100%)}}"
    },

    scrollprogress: {
      title: "阅读进度 Scroll Progress",
      hint: "滚动下方区域，顶部进度条随阅读位置增长",
      body: '<div class="sp"><div class="spbar"><i></i></div><div class="spscr"></div></div>',
      css:
        "%S%{display:grid;place-items:center}" +
        "%S% .sp{width:280px}" +
        "%S% .spbar{height:5px;border-radius:3px;background:#e7dfd2;overflow:hidden;margin-bottom:10px}" +
        "%S% .spbar i{display:block;height:100%;width:0;border-radius:3px;background:#3f6f5b}" +
        "%S% .spscr{height:196px;overflow-y:auto;border:1px solid #e7dfd2;border-radius:12px;background:#fffdf9;padding:12px 14px}" +
        "%S% .spscr p{margin:0 0 12px;font-size:13px;line-height:1.7;color:#6b6358}",
      mount: function (box, cv) {
        var scr = cv.querySelector(".spscr"), bar = cv.querySelector(".spbar i");
        var lines = ["向下滚动阅读正文，观察顶部进度条的变化。",
          "进度条把不可见的阅读位置变成了可见的百分比，长文章尤其常用。",
          "它通常固定在页面最顶部，随 scroll 实时更新，宽度等于已滚动比例。",
          "实现上只需要监听滚动事件，用 scrollTop 除以可滚动距离即可。",
          "注意在滚动监听里做节流，避免频繁触发带来的性能开销。",
          "到达底部时进度条填满，回到顶部时归零。",
          "这类微反馈不打断阅读，却能给用户明确的位置感与完成预期。",
          "你也可以把同样的思路用在分步表单或轮播指示上。",
          "继续滚动，直到进度条被完全填满。",
          "—— 演示内容结束 ——"];
        scr.innerHTML = lines.map(function (t) { return "<p>" + t + "</p>"; }).join("");
        function paint() {
          var max = scr.scrollHeight - scr.clientHeight;
          bar.style.width = (max > 0 ? (scr.scrollTop / max) * 100 : 0) + "%";
        }
        scr.addEventListener("scroll", paint);
        cv._sp = { scr: scr, bar: bar, raf: null, paint: paint };
        paint();
      },
      play: function (box, cv) {
        var st = cv._sp;
        cv.classList.remove("paused");
        cv.classList.add("playing");
        if (st.raf) cancelAnimationFrame(st.raf);
        function tick() {
          if (!cv.classList.contains("playing") || cv.classList.contains("paused")) { st.raf = null; return; }
          var max = st.scr.scrollHeight - st.scr.clientHeight;
          if (st.scr.scrollTop < max - .5) { st.scr.scrollTop = Math.min(max, st.scr.scrollTop + 1.1); st.paint(); st.raf = requestAnimationFrame(tick); }
          else { st.raf = null; }
        }
        st.raf = requestAnimationFrame(tick);
      },
      pause: function (box, cv) {
        cv.classList.add("paused");
        if (cv._sp.raf) { cancelAnimationFrame(cv._sp.raf); cv._sp.raf = null; }
      },
      replay: function (box, cv) {
        var st = cv._sp;
        cv.classList.remove("paused");
        if (st.raf) cancelAnimationFrame(st.raf);
        st.scr.scrollTop = 0; st.paint();
        cv.classList.add("playing");
        (function tick() {
          if (!cv.classList.contains("playing") || cv.classList.contains("paused")) { st.raf = null; return; }
          var max = st.scr.scrollHeight - st.scr.clientHeight;
          if (st.scr.scrollTop < max - .5) { st.scr.scrollTop = Math.min(max, st.scr.scrollTop + 1.1); st.paint(); st.raf = requestAnimationFrame(tick); }
          else { st.raf = null; }
        })();
      }
    }
  };

  /* ---------------- 术语 → 演示 ---------------- */
  var CASES = {};
  function add(term, demoId) { CASES[norm(term)] = { demo: demoId }; }

  add("淡入 Fade In", "fadein");
  add("上滑进入 Slide Up", "slideup");
  add("Spring In", "spring");
  add("Stagger Reveal", "stagger");
  add("Page Transition", "pagetransition");
  add("Magnetic Button", "magnetic");
  add("Hover Lift", "hoverlift");
  add("Ripple", "ripple");
  add("Loading Button", "loadingbtn");
  add("Skeleton", "skeleton");
  add("Toast", "toast");
  add("Snackbar", "snackbar");
  add("Tooltip", "tooltip");
  add("淡出 Fade Out", "fadeout");
  add("下滑进入 Slide Down", "slidedown");
  add("左侧滑入 Slide Left", "slideleft");
  add("右侧滑入 Slide Right", "slideright");
  add("缩放进入 Scale In", "scalein");
  add("缩放退出 Scale Out", "scaleout");
  add("Mask Reveal", "maskreveal");
  add("Scroll Progress", "scrollprogress");

  Object.keys(DEMOS).forEach(function (k) { if (!DEMOS[k].art) DEMOS[k].art = ART_DEFAULT; });

  window.KB_CASE_NORM = norm;
  window.KB_CASES = CASES;
  window.KB_DEMOS = DEMOS;
  window.KB_DEMO_LIST = Object.keys(DEMOS).map(function (k) {
    return { id: k, title: DEMOS[k].title, art: DEMOS[k].art };
  });
})();
