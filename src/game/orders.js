/**
 * orders.js — NPC 订单系统（B2）
 *
 * 每天会有一位 NPC 上门下单。不同客户有：
 *   - 不同的偏好物品（偏好物品报酬倍率更高）
 *   - 不同的报酬倍率
 *   - 不同的性格台词
 *
 * 设计目标：让每一关除了"目标清单"之外还有点变化，
 * 让玩家产生"这一单要采什么"的判断，而不只是照着清单跑腿。
 *
 * 与 level 的关系：level 提供**要什么**（数量），
 * 订单提供**谁要、为什么、给多少**（报酬倍率 + 偏好 + 台词）。
 */

export const CUSTOMERS = [
  {
    id: 'baker', name: '面包师 阿麦', icon: '🥖',
    line: '炉子还热着，就差你这一单。',
    prefers: 'wood',
    payMul: 1.30,
    // 额外愿意付钱收购的额外数量
    bonusQty: 1,
  },
  {
    id: 'florist', name: '花匠 小荠', icon: '💐',
    line: '今天要扎一束花，别挑太艳的。',
    prefers: 'flower',
    payMul: 1.35,
    bonusQty: 2,
  },
  {
    id: 'chef', name: '厨师 老徐', icon: '🍲',
    line: '好食材自己会说话。',
    prefers: 'mushroom',
    payMul: 1.40,
    bonusQty: 1,
  },
  {
    id: 'mason', name: '石匠 老陈', icon: '🪨',
    line: '院墙塌了一角，别拿草来糊弄我。',
    prefers: 'stone',
    payMul: 1.32,
    bonusQty: 2,
  },
  {
    id: 'child', name: '小豆子', icon: '🧒',
    line: '我要花！我要花！',
    prefers: 'flower',
    payMul: 0.92,          // 小孩给的钱少，但额外要求多
    bonusQty: 3,
  },
  {
    id: 'innkeeper', name: '客栈老板娘', icon: '🏮',
    line: '客人要过夜，柴火备足。',
    prefers: 'wood',
    payMul: 1.45,
    bonusQty: 2,
  },
  {
    id: 'herbalist', name: '采药人 白氏', icon: '🌿',
    line: '山里的东西，不值钱但救命。',
    prefers: 'mushroom',
    payMul: 1.25,
    bonusQty: 1,
  },
  {
    id: 'wandering', name: '行脚商贩', icon: '🐴',
    line: '走南闯北什么都收，价格好商量。',
    prefers: null,          // 无偏好
    payMul: 1.10,
    bonusQty: 3,
  },
];

const ITEM_LABEL = { flower: '野花', mushroom: '蘑菇', wood: '木柴', stone: '石块' };

export function createOrders(opt = {}) {
  const customers = opt.customers || CUSTOMERS;

  /** 按天确定性取客户（同一天永远是同一位客人） */
  function customerForDay(day) {
    // 注意：day * 2654435761 在 JS 里会超出 32 位，% 之后再取模保证落在数组范围内
    const h = Math.abs(Math.floor(day * 2654435761) % 4294967296);
    return customers[h % customers.length];
  }

  /**
   * 生成第 i 关的订单
   * @param {number} i 关卡序号（0基起）
   * @param {number} gameDay 游戏内第几天
   * @param {object} need 本关目标（原始，未做季节适配）
   * @param {string[]} available 当季可采集物
   */
  function makeOrder(i, gameDay, need, available) {
    const c = customerForDay(gameDay);
    const items = Object.entries(need || {});
    if (items.length === 0) {
      return { customer: c, items: [], bonus: null, multiplier: c.payMul, line: '今天没什么要采的。' };
    }

    // 偏好物品在清单里 → 本单主打，报酬额外加成
    const main = c.prefers && need[c.prefers] > 0
      ? c.prefers
      : items[0][0];

    // 额外委托：偏好物品 +bonusQty（当季采得到才加）
    let bonus = null;
    if (c.prefers && available.includes(c.prefers)) {
      const already = need[c.prefers] || 0;
      bonus = { type: c.prefers, qty: c.bonusQty, label: ITEM_LABEL[c.prefers] };
      // 报酬：基础 + 偏好加成 + 额外委托奖励
      return {
        customer: c,
        main,
        items,
        bonus,
        multiplier: c.payMul + 0.15,
        line: c.line,
        preferBonus: true,
      };
    }

    return {
      customer: c,
      main,
      items,
      bonus: null,
      multiplier: c.payMul,
      line: c.line,
      preferBonus: false,
    };
  }

  return {
    makeOrder,
    customerForDay,
    get customers() { return customers; },
  };
}

/**
 * 把订单纳入结算（levels.js 的 settle 之外的额外加分）
 * @param {object} settleResult settle() 的返回值
 * @param {object} order 本关订单
 * @param {number} bonusPicked 额外委托实际交付数量
 */
export function applyOrderBonus(settleResult, order, bonusPicked) {
  if (!order) return settleResult;
  const itemsTotal = order.items.reduce((a, [, n]) => a + n, 0);
  // 基础分按倍率放大
  const scaled = {
    ...settleResult,
    base: Math.round(settleResult.base * (order.multiplier || 1)),
  };
  scaled.comboBonus = Math.round(settleResult.comboBonus * (order.multiplier || 1));

  if (order.bonus && bonusPicked > 0) {
    scaled.bonusScore = bonusPicked * 25;    // 每个额外委托 25 分
    scaled.total += scaled.bonusScore;
  }
  void itemsTotal;
  return scaled;
}
