/**
 * input.js — 输入抽象层
 *
 * 只负责「把物理输入翻译成游戏语义」，不关心任何玩法逻辑：
 *   移动向量 move{x,z}（WASD / 方向键，已归一化）
 *   修饰键 run(Shift) / jump(Space)
 *   交互 interact（E / 空格长按之外的独立键）—— 边沿触发，由 consume() 取走
 *   任意键按下任意键（用于「点击/按键开始」）
 *
 * 相机（旋转/缩放/平移）仍交给 OrbitControls，不在此模块处理。
 */

const MOVE_KEYS = {
  KeyW: [0, -1], ArrowUp: [0, -1],
  KeyS: [0, 1], ArrowDown: [0, 1],
  KeyA: [-1, 0], ArrowLeft: [-1, 0],
  KeyD: [1, 0], ArrowRight: [1, 0],
};

export function createInput(target = window) {
  const down = new Set();
  const pressedOnce = new Set();
  const state = {
    move: { x: 0, z: 0 },
    run: false,
    jump: false,
    jumpPressed: false,
    interact: false,
  };

  function onKeyDown(e) {
    // 面板输入（滑块）时不劫持按键
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    if (!down.has(e.code)) pressedOnce.add(e.code);
    down.add(e.code);
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  }
  function onKeyUp(e) {
    down.delete(e.code);
  }
  function onBlur() {
    down.clear();
  }

  target.addEventListener('keydown', onKeyDown, { passive: false });
  target.addEventListener('keyup', onKeyUp);
  target.addEventListener('blur', onBlur);

  /** 每帧开头更新语义状态（在游戏逻辑读取前调用） */
  function update() {
    let x = 0, z = 0;
    for (const code of down) {
      const v = MOVE_KEYS[code];
      if (v) { x += v[0]; z += v[1]; }
    }
    const len = Math.hypot(x, z);
    state.move.x = len > 0 ? x / len : 0;
    state.move.z = len > 0 ? z / len : 0;
    state.run = down.has('ShiftLeft') || down.has('ShiftRight');
    state.jump = down.has('Space');
    state.jumpPressed = pressedOnce.has('Space');
    state.interact = pressedOnce.has('KeyE') || pressedOnce.has('Enter') || pressedOnce.has('KeyF');
    state.anyPressed = pressedOnce.size > 0;
  }

  /** 帧末清理边沿标记 */
  function endFrame() {
    pressedOnce.clear();
  }

  /** 取走一次性事件（避免同一帧被多个系统重复响应） */
  function consume(name) {
    if (!state[name]) return false;
    state[name] = false;
    return true;
  }

  function dispose() {
    target.removeEventListener('keydown', onKeyDown);
    target.removeEventListener('keyup', onKeyUp);
    target.removeEventListener('blur', onBlur);
  }

  return { state, update, endFrame, consume, dispose };
}
