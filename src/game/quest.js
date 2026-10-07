/**
 * quest.js — 当前关卡的目标追踪（数据来自 levels.js）
 *
 * 只负责「需要什么 / 采到多少 / 是否集齐」，不含奖励逻辑（结算在 levels.settle）。
 * 玩家点过什么、进度如何，都通过这里暴露给 HUD。
 */
export function createQuest() {
  let level = null;
  let carried = {};

  function setLevel(lv) {
    level = lv;
    carried = {};
  }

  const need = (type) => (level?.need?.[type] || 0);
  const progressOf = (type) => Math.min(carried[type] || 0, need(type));
  const isWanted = (type) => need(type) > 0 && (carried[type] || 0) < need(type);
  const missing = (type) => Math.max(0, need(type) - (carried[type] || 0));

  function add(type) {
    if (!isWanted(type)) return false;
    carried[type] = (carried[type] || 0) + 1;
    return true;
  }

  function isReady() {
    if (!level) return false;
    return Object.keys(level.need).every((t) => (carried[t] || 0) >= level.need[t]);
  }

  function totalNeed() {
    if (!level) return 0;
    return Object.values(level.need).reduce((a, b) => a + b, 0);
  }

  function totalPicked() {
    return Object.values(carried).reduce((a, b) => a + b, 0);
  }

  return {
    setLevel,
    get level() { return level; },
    get carried() { return carried; },
    need, progressOf, isWanted, missing, add, isReady, totalNeed, totalPicked,
    reset() { carried = {}; },
    toSave() { return { carried: { ...carried } }; },
    fromSave(d) { if (d?.carried) carried = { ...d.carried }; },
  };
}