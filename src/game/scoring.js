/**
 * scoring.js — 计分与连击
 *
 * 连击（combo）：连续采集不断档就叠加倍率，5 秒内没有新采集则重置。
 *   每采集 3 件 +1 档，上限 ×3（对应 levels.js 结算里的 combo 加成）。
 * 累计分与关卡结算在 levels.js 的 settle() 计算，这里只维护连击与累计分。
 */
const COMBO_WINDOW = 5.0;    // 秒
const COMBO_STEP = 3;        // 每 3 件 +1 档
const COMBO_MAX = 3;

export function createScoring(opt = {}) {
  const onChange = opt.onChange || (() => {});

  let total = 0;          // 跨关卡累计
  let combo = 1;
  let picked = 0;         // 当前连击段内已采集件数
  let timer = 0;          // 距上次采集的秒数
  let comboMax = 1;       // 本关最高档
  let levelPicked = 0;    // 本关采集总数

  function addItem() {
    picked++;
    levelPicked++;
    timer = COMBO_WINDOW;
    if (picked % COMBO_STEP === 0 && combo < COMBO_MAX) combo++;
    if (combo > comboMax) comboMax = combo;
    onChange(getState());
    return combo;
  }

  function update(dt) {
    if (timer > 0) {
      timer = Math.max(0, timer - dt);
      if (timer === 0 && combo !== 1) {
        // 断连：立刻回到 ×1
        combo = 1;
        picked = 0;
        onChange(getState());
      }
    }
  }

  function resetLevel() {
    combo = 1; picked = 0; timer = 0; comboMax = 1; levelPicked = 0;
    onChange(getState());
  }

  function addTotal(points) { total += points; }

  function getState() {
    return {
      total, combo, comboMax, levelPicked, picked,
      timer: +timer.toFixed(2),
      multiplier: combo,
      progress: Math.min(1, timer / COMBO_WINDOW),
    };
  }

  return {
    addItem, update, resetLevel, addTotal, getState,
    get total() { return total; },
    get comboMax() { return comboMax; },
    get combo() { return combo; },
    get levelPicked() { return levelPicked; },
    COMBO_WINDOW, COMBO_STEP, COMBO_MAX,
  };
}