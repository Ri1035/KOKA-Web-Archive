/**
 * hud.js — 游戏 HUD（原生 DOM，无框架依赖）
 *
 * 组成：左上进度卡（天数 / 当前目标 / 采集进度 / 积分）、底部交互提示、
 *       屏上飘字、顶部提示条、开局面板（含操作说明与暂停继续）。
 * 样式见 hud.css，风格延续场景的橡皮手绘 + 半透明卡通。
 */
import './hud.css';
import { itemLabel, ITEM_COLOR } from './collectibles.js';

const hex = (c) => '#' + c.toString(16).padStart(6, '0');

export function createHUD(opt = {}) {
  const container = opt.container || document.body;

  /* ---------------- 进度卡 ---------------- */
  const card = document.createElement('div');
  card.className = 'game-hud';
  card.innerHTML = `
    <div class="game-hud__top">
      <span class="game-hud__day">第 <b>1</b> 天</span>
      <span class="game-hud__score">0</span>
    </div>
    <div class="game-hud__title">—</div>
    <div class="game-hud__chips"></div>
  `;
  container.appendChild(card);
  const dayEl = card.querySelector('.game-hud__day b');
  const scoreEl = card.querySelector('.game-hud__score');
  const titleEl = card.querySelector('.game-hud__title');
  const chipsEl = card.querySelector('.game-hud__chips');

  /* ---------------- 交互提示 ---------------- */
  const prompt = document.createElement('div');
  prompt.className = 'game-prompt';
  container.appendChild(prompt);

  /* ---------------- 飘字层 ---------------- */
  const floats = document.createElement('div');
  floats.className = 'game-floats';
  container.appendChild(floats);

  /* ---------------- 顶部提示条 ---------------- */
  const toast = document.createElement('div');
  toast.className = 'game-toast';
  container.appendChild(toast);
  let toastTimer = 0;

  /* ---------------- 开局面板 ---------------- */
  const start = document.createElement('div');
  start.className = 'game-start';
  start.innerHTML = `
    <div class="game-start__card">
      <div class="game-start__title">田园小景 · 采集之旅</div>
      <div class="game-start__sub">帮木屋主人收集田园里的东西，装满门口的木箱</div>
      <div class="game-start__keys">
        <b>W A S D</b><span>移动（也可用方向键）</span>
        <b>Shift</b><span>疾跑</span>
        <b>空格</b><span>跳跃</span>
        <b>E</b><span>采集 / 交付</span>
        <b>鼠标拖拽</b><span>环绕视角</span>
        <b>滚轮</b><span>拉近拉远</span>
      </div>
      <div class="game-start__go">点击画面或按任意键开始</div>
    </div>
  `;
  container.appendChild(start);
  const startCard = start.querySelector('.game-start__card');
  const startGo = start.querySelector('.game-start__go');

  let chipEls = {};

  function renderStage(quest, day) {
    dayEl.textContent = String(day);
    scoreEl.textContent = String(quest.score);
    titleEl.textContent = quest.stage.title;
    chipsEl.innerHTML = '';
    chipEls = {};
    for (const [type, need] of Object.entries(quest.stage.need)) {
      const chip = document.createElement('span');
      chip.className = 'game-hud__chip';
      chip.innerHTML = `<i class="game-hud__dot" style="background:${hex(ITEM_COLOR[type] || 0xcccccc)}"></i>
        <span>${itemLabel(type)}</span><b>0/${need}</b>`;
      chipsEl.appendChild(chip);
      chipEls[type] = chip;
    }
  }

  function updateProgress(quest) {
    for (const [type, need] of Object.entries(quest.stage.need)) {
      const chip = chipEls[type];
      if (!chip) continue;
      const got = quest.progressOf(type);
      chip.querySelector('b').textContent = `${got}/${need}`;
      chip.classList.toggle('is-done', got >= need);
    }
    scoreEl.textContent = String(quest.score);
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

  function showStart(paused = false) {
    startCard.classList.toggle('is-paused', paused);
    start.querySelector('.game-start__title').textContent = paused ? '已暂停' : '田园小景 · 采集之旅';
    startGo.textContent = paused ? '点击画面或按任意键继续' : '点击画面或按任意键开始';
    start.classList.add('is-on');
  }

  function hideStart() { start.classList.remove('is-on'); }

  const onStartClick = () => opt.onStart?.();
  start.addEventListener('pointerdown', onStartClick);

  return {
    el: card,
    renderStage, updateProgress, setPrompt, floatText, showToast, showStart, hideStart,
    get startOverlay() { return start; },
    dispose() {
      start.removeEventListener('pointerdown', onStartClick);
      card.remove(); prompt.remove(); floats.remove(); toast.remove(); start.remove();
    },
  };
}
