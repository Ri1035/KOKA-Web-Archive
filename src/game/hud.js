/**
 * hud.js — 游戏界面（原生 DOM，无框架依赖）
 *
 * 组成：
 *   左上  进度卡：关卡名 / 倒计时 / 连击徽章 / 目标进度 / 道具槽 / 累计分
 *   左下  版本徽章：版本号 + 更新日期（并提供「导出日志」入口）
 *   右下  时间面板（由 timePanel.js 提供，昼夜系统驱动）
 *   底部  交互提示（按 E 采集 / 交付 / 拾取道具）
 *   中央  结算面板：基础分 / 连击 / 时间 / 完美奖励 / 三星评级 + 下一关 / 重玩
 *   全屏  开局与暂停面板（含操作说明与版本号）
 */
import './hud.css';
import { itemLabel, ITEM_COLOR } from './collectibles.js';
import { POWERUPS } from './powerups.js';
import { versionLabel } from '../core/version.js';

const hex = (c) => '#' + c.toString(16).padStart(6, '0');

export function createHUD(opt = {}) {
  const container = opt.container || document.body;

  /* ---------------- 进度卡 ---------------- */
  const card = document.createElement('div');
  card.className = 'game-hud';
  card.innerHTML = `
    <div class="game-hud__top">
      <span class="game-hud__level">第 1 关</span>
      <span class="game-hud__score">0</span>
    </div>
    <div class="game-hud__name">—</div>
    <div class="game-hud__meta">
      <span class="game-hud__timer">⏳ 0:00</span>
      <span class="game-hud__combo" hidden>连击 ×1</span>
    </div>
    <div class="game-hud__chips"></div>
    <div class="game-hud__slots"></div>
  `;
  container.appendChild(card);
  const levelEl = card.querySelector('.game-hud__level');
  const scoreEl = card.querySelector('.game-hud__score');
  const nameEl = card.querySelector('.game-hud__name');
  const timerEl = card.querySelector('.game-hud__timer');
  const comboEl = card.querySelector('.game-hud__combo');
  const chipsEl = card.querySelector('.game-hud__chips');
  const slotsEl = card.querySelector('.game-hud__slots');

  /* ---------------- 版本 + 日志 ---------------- */
  const version = document.createElement('div');
  version.className = 'game-version';
  version.innerHTML = `<span>${versionLabel()}</span><button type="button" class="game-version__btn">导出日志</button>`;
  container.appendChild(version);
  const logBtn = version.querySelector('.game-version__btn');
  logBtn.addEventListener('click', (e) => { e.stopPropagation(); opt.onExportLog?.(); });

  /* ---------------- 交互提示 ---------------- */
  const prompt = document.createElement('div');
  prompt.className = 'game-prompt';
  container.appendChild(prompt);

  /* ---------------- 飘字 / 提示条 ---------------- */
  const floats = document.createElement('div');
  floats.className = 'game-floats';
  container.appendChild(floats);
  const toast = document.createElement('div');
  toast.className = 'game-toast';
  container.appendChild(toast);
  let toastTimer = 0;

  /* ---------------- 结算面板 ---------------- */
  const settle = document.createElement('div');
  settle.className = 'game-settle';
  settle.innerHTML = `
    <div class="game-settle__card">
      <div class="game-settle__stars">☆☆☆</div>
      <div class="game-settle__title">—</div>
      <div class="game-settle__rows"></div>
      <div class="game-settle__total">0</div>
      <div class="game-settle__btns">
        <button type="button" class="game-settle__btn game-settle__btn--ghost" data-act="retry">重玩本关</button>
        <button type="button" class="game-settle__btn" data-act="next">下一关</button>
      </div>
    </div>
  `;
  container.appendChild(settle);
  const sStars = settle.querySelector('.game-settle__stars');
  const sTitle = settle.querySelector('.game-settle__title');
  const sRows = settle.querySelector('.game-settle__rows');
  const sTotal = settle.querySelector('.game-settle__total');
  settle.addEventListener('click', (e) => {
    const act = e.target?.dataset?.act;
    if (act === 'next') opt.onNext?.();
    if (act === 'retry') opt.onRetry?.();
  });

  /* ---------------- 开局 / 暂停面板 ---------------- */
  const start = document.createElement('div');
  start.className = 'game-start';
  start.innerHTML = `
    <div class="game-start__card">
      <div class="game-start__title">田园小景 · 采集之旅</div>
      <div class="game-start__sub">接单 → 采集 → 送回木屋门口的木箱</div>
      <div class="game-start__keys">
        <b>W A S D</b><span>移动（也可用方向键）</span>
        <b>Shift</b><span>疾跑</span>
        <b>空格</b><span>跳跃</span>
        <b>E</b><span>采集 / 交付</span>
        <b>鼠标拖拽</b><span>环绕视角</span>
        <b>滚轮</b><span>拉近拉远</span>
        <b>Esc</b><span>暂停</span>
      </div>
      <div class="game-start__go">点击画面或按任意键开始</div>
      <div class="game-start__ver">${versionLabel()}</div>
    </div>
  `;
  container.appendChild(start);
  const startCard = start.querySelector('.game-start__card');
  const startTitle = start.querySelector('.game-start__title');
  const startGo = start.querySelector('.game-start__go');

  /* ---------------- 渲染 ---------------- */
  let chipEls = {};
  let lastCombo = 1;
  let lastTimerText = '';
  let lastScore = -1;

  function renderLevel(levelIndex, level) {
    levelEl.textContent = `第 ${levelIndex + 1} 关`;
    nameEl.textContent = level.name;
    chipsEl.innerHTML = '';
    chipEls = {};
    for (const [type, need] of Object.entries(level.need)) {
      const chip = document.createElement('span');
      chip.className = 'game-hud__chip';
      chip.innerHTML = `<i class="game-hud__dot" style="background:${hex(ITEM_COLOR[type] || 0xcccccc)}"></i>
        <span>${itemLabel(type)}</span><b>0/${need}</b>`;
      chipsEl.appendChild(chip);
      chipEls[type] = chip;
    }
    slotsEl.innerHTML = '';
  }

  /** 每帧调用；内部做了「值没变就不写 DOM」的节流，避免每帧重排 */
  function update(state) {
    // 关卡目标进度
    for (const [type] of Object.entries(chipEls)) {
      const p = state.progress[type] || 0;
      const n = state.need[type] || 0;
      const el = chipEls[type];
      const txt = `${p}/${n}`;
      if (el.lastTxt !== txt) {
        el.querySelector('b').textContent = txt;
        el.classList.toggle('is-done', p >= n);
        el.lastTxt = txt;
      }
    }
    // 倒计时（只在显示文本变化时写）
    const remain = Math.max(0, Math.ceil(state.timeLeft));
    const mm = Math.floor(remain / 60), ss = remain % 60;
    const ttxt = `${mm}:${String(ss).padStart(2, '0')}`;
    if (ttxt !== lastTimerText) {
      timerEl.textContent = `⏳ ${ttxt}`;
      timerEl.classList.toggle('is-urgent', state.timeLeft < 30 && state.timeLeft > 0);
      lastTimerText = ttxt;
    }
    // 连击
    if (state.combo !== lastCombo) {
      comboEl.hidden = state.combo <= 1;
      comboEl.textContent = `连击 ×${state.combo}`;
      comboEl.classList.toggle('is-hot', state.combo >= 3);
      lastCombo = state.combo;
    }
    comboEl.style.setProperty('--p', `${Math.round((state.comboProgress || 0) * 100)}%`);
    // 分数
    if (state.score !== lastScore) {
      scoreEl.textContent = String(state.score);
      lastScore = state.score;
    }
    // 道具槽（只在变化时重绘）
    const sig = Object.entries(state.powerups || {}).filter(([, v]) => v > 0).map(([k, v]) => `${k}${Math.ceil(v)}`).join('|');
    if (slotsEl.lastSig !== sig) {
      slotsEl.innerHTML = '';
      for (const [k, v] of Object.entries(state.powerups || {})) {
        if (v <= 0) continue;
        const cfg = POWERUPS[k];
        if (!cfg) continue;
        const slot = document.createElement('span');
        slot.className = 'game-hud__slot';
        slot.style.setProperty('--c', hex(cfg.color));
        slot.innerHTML = `<i></i><b>${cfg.name}</b><em>${Math.ceil(v)}s</em>`;
        slot.title = cfg.desc;
        slotsEl.appendChild(slot);
      }
      slotsEl.lastSig = sig;
    }
  }

  function setPrompt(text) {
    if (!text) { prompt.classList.remove('is-on'); return; }
    prompt.innerHTML = `<kbd>E</kbd>${text}`;
    prompt.classList.add('is-on');
  }

  function floatText(text, color = '#fff6df') {
    const el = document.createElement('div');
    el.className = 'game-float';
    el.textContent = text;
    el.style.color = color;
    el.style.left = (window.innerWidth * 0.5 + (Math.random() - 0.5) * 90) + 'px';
    el.style.top = (window.innerHeight * 0.52 + (Math.random() - 0.5) * 40) + 'px';
    floats.appendChild(el);
    setTimeout(() => el.remove(), 1100);
  }

  function showToast(text, ms = 2000) {
    toast.textContent = text;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-on'), ms);
  }

  function showSettle(r) {
    sStars.textContent = '★★★'.slice(0, r.stars) + '☆☆☆'.slice(0, 3 - r.stars);
    sTitle.textContent = r.failed ? '时间到了…' : (r.perfect ? '完美通关！' : '交付完成');
    const rows = [
      ['采集基础分', r.base],
      ['连击加成', r.comboBonus],
      ['剩余时间', r.timeBonus],
      ['完美通关奖励', r.perfectBonus],
    ];
    sRows.innerHTML = rows
      .filter(([, v]) => v !== 0)
      .map(([k, v]) => `<div><span>${k}</span><b>+${v}</b></div>`)
      .join('');
    sTotal.textContent = `${r.total} 分`;
    settle.classList.add('is-on');
    opt.onExportLog && settle.querySelector('.game-settle__ver') ;
  }

  function hideSettle() { settle.classList.remove('is-on'); }

  function showStart(paused = false) {
    startCard.classList.toggle('is-paused', paused);
    startTitle.textContent = paused ? '已暂停' : '田园小景 · 采集之旅';
    startGo.textContent = paused ? '点击画面或按任意键继续' : '点击画面或按任意键开始';
    start.classList.add('is-on');
  }

  function hideStart() { start.classList.remove('is-on'); }

  const onStartClick = () => opt.onStart?.();
  start.addEventListener('pointerdown', onStartClick);
  // 点击结算面板外部不关闭（必须点按钮），避免误操作

  return {
    el: card,
    renderLevel, update, setPrompt, floatText, showToast, showSettle, hideSettle, showStart, hideStart,
    get startOverlay() { return start; },
    get settleOverlay() { return settle; },
    dispose() {
      start.removeEventListener('pointerdown', onStartClick);
      for (const el of [card, version, prompt, floats, toast, settle, start]) el.remove();
    },
  };
}