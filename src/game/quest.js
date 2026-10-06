/**
 * quest.js — 任务/目标系统（数据驱动，便于扩展）
 *
 * 玩法闭环：接单 → 在草地上采集指定物品 → 走回木屋门口的木箱交付 → 得分 + 时间推进 → 下一单。
 * 想改玩法只需改 STAGES 表（需求物品与奖励），不用动其它模块。
 */

export const STAGES = [
  { title: '采些野花与蘑菇', need: { flower: 2, mushroom: 2 }, reward: 12 },
  { title: '搬三捆木柴回来', need: { wood: 3 }, reward: 15 },
  { title: '捡石块与野花', need: { stone: 2, flower: 3 }, reward: 18 },
  { title: '大丰收：装满木箱', need: { mushroom: 3, wood: 2, stone: 2 }, reward: 24 },
  { title: '再来一轮：花与石', need: { flower: 4, stone: 3 }, reward: 28 },
];

export function createQuest(opt = {}) {
  let index = 0;
  let carried = {};          // 本轮已采集、待交付
  let score = opt.score || 0;
  let completedRounds = 0;

  function stage() { return STAGES[index % STAGES.length]; }

  function resetCarried() { carried = {}; }

  function needOf(type) {
    const n = stage().need[type] || 0;
    return n;
  }

  function progressOf(type) {
    return Math.min(carried[type] || 0, needOf(type));
  }

  /** 是否已满足全部需求（可以交付了） */
  function isReady() {
    const need = stage().need;
    for (const k of Object.keys(need)) {
      if ((carried[k] || 0) < need[k]) return false;
    }
    return true;
  }

  /** 采集物是否属于本轮需求（用于提示语） */
  function isWanted(type) {
    const n = needOf(type);
    return n > 0 && (carried[type] || 0) < n;
  }

  function add(type) {
    if (!isWanted(type)) return false;
    carried[type] = (carried[type] || 0) + 1;
    return true;
  }

  /** 交付：返回本次获得奖励，并推进到下一单 */
  function deliver() {
    if (!isReady()) return 0;
    const reward = stage().reward + Math.round(stage().reward * 0.1 * completedRounds * 0.5);
    score += reward;
    completedRounds++;
    index++;
    resetCarried();
    opt.onStageChange?.(index, stage());
    return reward;
  }

  resetCarried();

  return {
    get index() { return index; },
    get stage() { return stage(); },
    get score() { return score; },
    get carried() { return carried; },
    get round() { return completedRounds; },
    get ready() { return isReady(); },
    needOf, progressOf, isWanted, add, deliver,
    reset(resetScore = true) {
      index = 0; resetCarried(); completedRounds = 0;
      if (resetScore) score = 0;
    },
    setScore(v) { score = v; },
    toSave() { return { index, score, carried, completedRounds }; },
    fromSave(d) {
      if (!d) return;
      index = Number(d.index) || 0;
      score = Number(d.score) || 0;
      carried = d.carried && typeof d.carried === 'object' ? d.carried : {};
      completedRounds = Number(d.completedRounds) || 0;
    },
  };
}
