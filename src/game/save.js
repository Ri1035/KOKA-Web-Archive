/**
 * save.js — 极简存档（localStorage）
 *
 * 只存玩法进度（分数 / 天数 / 阶段 / 已采集计数），不存场景状态。
 * 读写都做了 try/catch：隐私模式或禁用存储时静默降级，不影响游戏运行。
 */
const KEY = 'pastoral-scene:save:v1';

export function loadSave() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object') return null;
    return {
      score: Number(data.score) || 0,
      day: Number(data.day) || 1,
      stage: Number(data.stage) || 0,
      clock: typeof data.clock === 'number' ? data.clock : 8.5,
      best: Number(data.best) || 0,
    };
  } catch (e) {
    return null;
  }
}

export function writeSave(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
    return true;
  } catch (e) {
    return false;
  }
}

export function clearSave() {
  try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
}
