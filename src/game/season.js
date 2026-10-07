/**
 * season.js — 季节系统
 *
 * 四季循环：每 3 个游戏日进一季（春 → 夏 → 秋 → 冬 → 春…），一年 12 天。
 * 季节影响三件事：
 *   1. 植被配色（草色 / 花色 / 树叶色）
 *   2. 可采集物种类（冬天花谢只剩木柴石块；秋天多蘑菇）
 *   3. 天气（每季有各自的天气权重）
 *
 * 设计要点：季节是**纯数据 + 纯函数**，不直接依赖 three.js，
 * 这样 level 生成、UI 显示、渲染三处都能共用同一份真相。
 */

export const SEASONS = ['spring', 'summer', 'autumn', 'winter'];

export const SEASON_INFO = {
  spring: {
    key: 'spring', name: '春', full: '春天', icon: '🌸',
    desc: '万物复苏，野花盛开',
    // 草色：嫩绿偏亮
    grass: [0xa8cf8a, 0x8fbf78],
    grassDry: 0xc8cf9a,
    // 花色偏粉紫
    flowerTints: [0xf6a8c0, 0xc9b6f2, 0xfff0a8, 0xa8d8f0],
    // 本季可采集物（第一项为"当季主打"，会在关卡里加权）
    forage: ['flower', 'flower', 'mushroom', 'wood', 'stone'],
    // 天气权重
    weather: { clear: 0.6, rain: 0.3, cloud: 0.1 },
  },
  summer: {
    key: 'summer', name: '夏', full: '夏天', icon: '☀️',
    desc: '草木葱郁，蘑菇在林荫下冒头',
    grass: [0x8fc46a, 0x76ab52],
    grassDry: 0xbfc478,
    flowerTints: [0xf8c8a0, 0xfff0a8, 0xf6a8c0, 0xffffff],
    forage: ['mushroom', 'mushroom', 'flower', 'wood', 'stone'],
    weather: { clear: 0.75, rain: 0.15, cloud: 0.1 },
  },
  autumn: {
    key: 'autumn', name: '秋', full: '秋天', icon: '🍂',
    desc: '落叶铺满小径，浆果与菌菇丰收',
    grass: [0xd4b06a, 0xb8924e],
    grassDry: 0xd8bd7e,
    flowerTints: [0xf6a8c0, 0xf8c8a0, 0xc9b6f2, 0xfff0a8],
    forage: ['mushroom', 'mushroom', 'wood', 'stone', 'flower'],
    weather: { clear: 0.45, rain: 0.25, cloud: 0.3 },
  },
  winter: {
    key: 'winter', name: '冬', full: '冬天', icon: '❄️',
    desc: '花期已过，只剩木柴与石头可捡',
    grass: [0xb8bcb4, 0x9aa096],
    grassDry: 0xc4c8c0,
    flowerTints: [0xdfe4e8, 0xe8e4e4, 0xd0d4dc],
    // 冬天花没了 —— 这会直接影响关卡目标生成
    forage: ['wood', 'wood', 'stone', 'stone'],
    weather: { clear: 0.3, rain: 0.15, cloud: 0.25, snow: 0.3 },
  },
};

export const WEATHER_INFO = {
  clear: { key: 'clear', name: '晴', icon: '☀️', speedPenalty: 0, forageBonus: 1.0 },
  cloud: { key: 'cloud', name: '多云', icon: '☁️', speedPenalty: 0, forageBonus: 1.0 },
  rain: { key: 'rain', name: '雨', icon: '🌧️', speedPenalty: 0.12, forageBonus: 0.85 },
  snow: { key: 'snow', name: '雪', icon: '🌨️', speedPenalty: 0.18, forageBonus: 0.7 },
};

/** 季节名反查（未知 key回退到春） */
export function seasonOf(index) {
  return SEASONS[((index % 4) + 4) % 4];
}

export function createSeason(opt = {}) {
  const daysPerSeason = opt.daysPerSeason ?? 3;
  let day = opt.startDay ?? 1;

  /** 确定性随机：同一天永远得到同一天气 */
  function rngForDay(d) {
    let s = (d * 2654435761) % 4294967296;
    return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
  }

  /** 按权重挑天气 */
  function pickWeather(info, d) {
    const rng = rngForDay(d);
    const r = rng();
    let acc = 0;
    const entries = Object.entries(info.weather);
    for (const [k, w] of entries) {
      acc += w;
      if (r <= acc) return k;
    }
    return entries[entries.length - 1][0];
  }

  function current() {
    const idx = Math.floor((day - 1) / daysPerSeason);
    const key = seasonOf(idx);
    const info = SEASON_INFO[key];
    const wKey = pickWeather(info, day);
    return {
      ...info,
      day,                    // 游戏内第几天（外部按天取客户/天气时要用）
      dayInSeason: ((day - 1) % daysPerSeason) + 1,
      year: Math.floor((day - 1) / (daysPerSeason * 4)) + 1,
      weather: WEATHER_INFO[wKey],
      /** 当季可采集物（去重） */
      forage: [...new Set(info.forage)],
    };
  }

  return {
    get day() { return day; },
    get daysPerSeason() { return daysPerSeason; },
    current,
    /** 推进到下一天 */
    nextDay() { day++; return current(); },
    /** 跳到指定天（存档/调试用） */
    setDay(d) { day = Math.max(1, Math.floor(d)); return current(); },
    /**
     * 按当季调整关卡目标
     * @param {object} need 原目标，如 { flower: 2, mushroom: 2 }
     * @param {function} fallback 当某物不可得时的替代（取当季次优）
     */
      adaptNeed(need, fallback) {
      const s = current();
      const allowed = new Set(s.forage);
      const out = {};
      for (const [type, n] of Object.entries(need || {})) {
        if (allowed.has(type)) {
          out[type] = n;
        } else if (fallback) {
          const sub = fallback(type, s);
          if (sub) out[sub] = (out[sub] || 0) + n;
        }
      }
      // 全部被替换掉时，至少给一个当季能采的
      if (Object.keys(out).length === 0) {
        const pick = s.forage[0];
        out[pick] = 1;
      }
      return out;
    },
  };
}
