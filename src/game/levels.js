/**
 * levels.js — 关卡与难度曲线
 *
 * 一关 = 一份委托（目标物品清单） + 时间预算（游戏内小时） + 难度参数。
 * 难度递增的四个旋钮：
 *   1) 目标物品数量增多
 *   2) 时间预算收紧（游戏内小时）
 *   3) 采集物刷得更远（玩家要走更多路）
 *   4) 关卡时段：第 4 关起安排在夜间，采集物光环变暗（更难发现）
 *
 * 手工关只有 5 关，之后用同一个生成器程序化产出，难度系数随关卡数持续上升（有上限，避免不可玩）。
 */

const HOUR = 1;   // 一个游戏小时

/** 手工关卡（前 5 关刻意做出「白天轻松 → 夜间紧张」的曲线） */
export const HANDCRAFTED = [
  {
    name: '清晨的第一单',
    brief: '趁太阳刚出来，采些野花和蘑菇',
    startClock: 8.0,
    timeBudget: 4.0 * HOUR,
    need: { flower: 2, mushroom: 2 },
    spawnRadius: 9,
    night: false,
    powerups: 1,
  },
  {
    name: '午后的石子',
    brief: '下午光线好，捡点石块和野花',
    startClock: 14.5,
    timeBudget: 3.5 * HOUR,
    need: { stone: 2, flower: 3 },
    spawnRadius: 11,
    night: false,
    powerups: 2,
  },
  {
    name: '黄昏的木柴',
    brief: '天快黑了，搬几捆木柴回来',
    startClock: 17.8,
    timeBudget: 3.0 * HOUR,
    need: { wood: 3, mushroom: 2 },
    spawnRadius: 12,
    night: false,
    powerups: 2,
  },
  {
    name: '夜色里的花与石',
    brief: '入夜了，光环很暗，靠眼睛找',
    startClock: 21.5,
    timeBudget: 2.8 * HOUR,
    need: { flower: 3, stone: 2 },
    spawnRadius: 12,
    night: true,
    powerups: 2,
  },
  {
    name: '深夜大丰收',
    brief: '又是一个夜晚，装满木箱',
    startClock: 22.5,
    timeBudget: 2.4 * HOUR,
    need: { flower: 2, mushroom: 2, stone: 1, wood: 1 },
    spawnRadius: 13,
    night: true,
    powerups: 3,
  },
];

const TYPES = ['flower', 'mushroom', 'wood', 'stone'];
const BASE_VALUE = { flower: 8, mushroom: 10, wood: 12, stone: 9 };   // 单件基础分

/**
 * 程序化生成关卡（手工关之后）
 * @param {number} index 0 基起；index 5 表示第 6 关
 */
export function generateLevel(index) {
  const tier = Math.min(index, 10);                   // 难度封顶，避免不可玩
  const rnd = (() => { let s = 7717 + index * 7919; return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; })();

  // 目标：种类 2~4 种、每种 1~3 个
  const kinds = 2 + Math.min(2, Math.floor(tier / 3));
  const pool = [...TYPES].sort(() => rnd() - 0.5).slice(0, kinds);
  const need = {};
  for (const t of pool) need[t] = 1 + Math.min(2, Math.floor(rnd() * (1 + tier * 0.4)));

  // 时间：随难度收紧，但不低于 2 游戏小时
  const budget = Math.max(2.0, 4.2 - tier * 0.28);
  const night = tier % 2 === 1;

  return {
    name: `第 ${index + 1} 单 · ${night ? '夜行' : '日间'}`,
    brief: night ? '夜里找东西不容易，借点光吧' : '趁天还亮，把东西凑齐',
    startClock: night ? 20.5 + (tier % 3) * 0.6 : 9.0 + (tier % 4) * 2.2,
    timeBudget: budget,
    need,
    spawnRadius: Math.min(15, 9 + tier * 0.6),
    night,
    powerups: 2 + (tier >= 3 ? 1 : 0),
    generated: true,
  };
}

/** 取某一关的定义（0 基起） */
export function getLevel(index) {
  return index < HANDCRAFTED.length ? HANDCRAFTED[index] : generateLevel(index);
}

/** 单件物品的基础分（结算面板用） */
export function itemValue(type) {
  return BASE_VALUE[type] ?? 8;
}

/** 关卡目标总件数 */
export function needCount(need) {
  return Object.values(need).reduce((a, b) => a + b, 0);
}

/**
 * 结算计算：基础分 + 连击加成 + 剩余时间加成 + 完美通关奖励 + 三星评级
 * @param {object} p { level, carried, comboMax, timeLeftSec, usedPowerup, failed }
 */
export function settle(p) {
  const base = Object.entries(p.carried || {})
    .reduce((sum, [type, n]) => sum + itemValue(type) * n, 0);

  const comboBonus = Math.round(base * (Math.max(0, (p.comboMax || 1) - 1) * 0.15));
  const timeBonus = p.failed ? 0 : Math.round(Math.max(0, p.timeLeftSec || 0) * 12);
  const perfect = !p.failed && needCount(p.level.need) > 0
    && Object.entries(p.level.need).every(([t, n]) => (p.carried[t] || 0) >= n);

  const total = base + comboBonus + timeBonus + (perfect ? 60 : 0);

  // 三星：按时完成 + 至少用过一个道具 + 连击达到 2 档
  const stars = p.failed ? 0
    : (perfect && p.usedPowerup && (p.comboMax || 1) >= 2) ? 3
      : perfect ? 2 : 1;

  return { base, comboBonus, timeBonus, perfect, perfectBonus: perfect ? 60 : 0, total, stars };
}