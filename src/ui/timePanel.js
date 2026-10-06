/**
 * timePanel.js — 右下角时间调节面板（原生 DOM，无 UI 框架依赖）
 *
 * 结构：标题【时间调节】 + 横向滑动条(0~24) + 实时读数（阶段 + 时刻）
 * 风格：半透明圆角卡通面板，样式见 timePanel.css
 * 交互：拖动即回调 onChange(hour)，由昼夜系统做平滑插值
 */
import './timePanel.css';
import { phaseOf, formatClock } from '../sky/dayNight.js';

export function createTimePanel(opt = {}) {
  const initial = opt.initial ?? 9.5;
  const container = opt.container || document.body;

  const root = document.createElement('div');
  root.className = 'time-panel';
  root.innerHTML = `
    <div class="time-panel__title">时间调节</div>
    <input class="time-panel__slider" type="range"
           min="0" max="24" step="0.05" value="${initial}"
           aria-label="时间调节（0 到 24 小时）" />
    <div class="time-panel__readout">
      <span class="time-panel__phase">
        <span class="time-panel__emoji">☀️</span>
        <span class="time-panel__phase-name">日间</span>
      </span>
      <span class="time-panel__clock">09:30</span>
    </div>
  `;
  container.appendChild(root);

  const slider = root.querySelector('.time-panel__slider');
  let dragging = false;
  slider.addEventListener('pointerdown', () => { dragging = true; });
  window.addEventListener('pointerup', () => { dragging = false; });
  const emojiEl = root.querySelector('.time-panel__emoji');
  const phaseEl = root.querySelector('.time-panel__phase-name');
  const clockEl = root.querySelector('.time-panel__clock');

  slider.addEventListener('input', () => {
    const v = parseFloat(slider.value);
    updateReadout(v);
    opt.onChange?.(v);
  });

  function updateReadout(t) {
    const p = phaseOf(t);
    emojiEl.textContent = p.emoji;
    phaseEl.textContent = p.name;
    clockEl.textContent = formatClock(t);
  }

  updateReadout(initial);

  return {
    root,
    el: root,
    /** 是否正在拖动滑块（游戏时钟同步时需要避让） */
    get dragging() { return dragging; },
    /** 只刷新读数（跟随实际时间），不动滑块 */
    setReadout(t) { updateReadout(t); },
    /** 外部（如自动播放）更新时间时同步 UI */
    setValue(t) {
      slider.value = String(t);
      updateReadout(t);
    },
    get value() { return parseFloat(slider.value); },
    dispose() { root.remove(); },
  };
}
