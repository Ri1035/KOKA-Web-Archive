/**
 * gameDay.js — 游戏内时间推进
 *
 * 玩法与昼夜系统的桥梁：
 *   - 内部维护一个 0~24 的游戏时钟，按 dayLength（一个游戏日对应多少秒真实时间）自动前进
 *   - 每帧把时钟交给昼夜系统 setTime()，于是天空/光照/雾/窗光/水色全部自动联动
 *   - 玩家拖动右下角滑块时调用 setClock()，等于「时间旅行」，之后继续自动流逝
 *   - 支持暂停（开局面板、失焦时）
 */

export function createGameDay(opt = {}) {
  const dayLengthSec = opt.dayLengthSec ?? 300;    // 一个游戏日 = 5 分钟真实时间
  const hoursPerSecond = 24 / dayLengthSec;

  let clock = opt.startClock ?? 8.5;
  let running = false;
  let dayCount = opt.dayCount ?? 1;
  let onNewDay = opt.onNewDay || null;
  let lastHour = Math.floor(clock);

  function update(dt, dayNight) {
    if (!running) { if (dayNight) dayNight.setTime(clock); return; }
    clock += hoursPerSecond * dt;
    if (clock >= 24) {
      clock -= 24;
      dayCount++;
      onNewDay?.(dayCount);
    }
    // 整点事件（供任务系统使用，例如「到了晚上」）
    const hour = Math.floor(clock);
    if (hour !== lastHour) {
      lastHour = hour;
      opt.onHour?.(hour);
    }
    if (dayNight) dayNight.setTime(clock);
  }

  return {
    get clock() { return clock; },
    get day() { return dayCount; },
    get running() { return running; },
    get hoursPerSecond() { return hoursPerSecond; },
    update,                       // ← 对外暴露（早期版本漏了，导致 playing 状态下每帧抛错）
    start() { running = true; },
    pause() { running = false; },
    /** 滑块/外部设置时间 */
    setClock(t) {
      clock = ((t % 24) + 24) % 24;
      lastHour = Math.floor(clock);
    },
    setDay(d) { dayCount = d; },
    toSave() { return { clock, day: dayCount }; },
  };
}
