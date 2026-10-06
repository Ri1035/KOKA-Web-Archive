/**
 * loop.js — 主循环与生命周期管理
 *
 * - 统一 delta 计算（并做上限截断，避免切标签页回来后动画瞬移）
 * - 页面不可见时暂停渲染（省电、避免无意义开销）
 * - 提供 updater 注册表与 dispose 钩子，便于模块化拆分与释放资源
 */
import * as THREE from 'three';

export function createLoop(opt = {}) {
  const clock = new THREE.Clock();
  const updaters = new Set();
  const disposers = new Set();
  let rafId = 0;
  let running = false;
  let elapsed = 0;
  let fps = 0;
  let frames = 0;
  let acc = 0;

  const maxDelta = opt.maxDelta ?? 0.05;

  function add(fn) { updaters.add(fn); return () => updaters.delete(fn); }
  function onDispose(fn) { disposers.add(fn); return () => disposers.delete(fn); }

  function tick() {
    rafId = requestAnimationFrame(tick);
    if (document.hidden) return;

    const dt = Math.min(clock.getDelta(), maxDelta);
    elapsed += dt;

    frames++; acc += dt;
    if (acc >= 0.5) { fps = frames / acc; frames = 0; acc = 0; }

    for (const fn of updaters) fn(dt, elapsed);
  }

  return {
    get fps() { return fps; },
    get elapsed() { return elapsed; },
    add,
    onDispose,
    start() {
      if (running) return;
      running = true;
      clock.getDelta();
      tick();
    },
    stop() {
      running = false;
      cancelAnimationFrame(rafId);
    },
    dispose() {
      this.stop();
      for (const fn of disposers) { try { fn(); } catch (e) { console.warn(e); } }
      disposers.clear();
      updaters.clear();
    },
  };
}
