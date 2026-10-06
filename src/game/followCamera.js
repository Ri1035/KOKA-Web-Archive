/**
 * followCamera.js — 第三人称跟随相机
 *
 * 复用 OrbitControls 作为「轨道骨架」（拖拽旋转 / 滚轮缩放 / 右键平移全部保留），
 * 只把它的目标点平滑地跟随玩家：玩家移动时镜头自然跟随，鼠标仍可自由环视。
 */
import * as THREE from 'three';

export function createFollowCamera(controls, camera, opt = {}) {
  const smooth = opt.smooth ?? 7.0;          // 跟随阻尼
  const heightOffset = opt.heightOffset ?? 1.05;
  const desired = new THREE.Vector3();
  const lookAhead = new THREE.Vector3(0, 0, 0);
  let enabled = false;

  // 游戏模式下的相机距离限制（比自由观察时更近，便于操控）
  const gameMin = opt.minDistance ?? 7;
  const gameMax = opt.maxDistance ?? 34;

  function update(dt, playerPos) {
    if (!enabled) return;
    desired.copy(playerPos).setY(playerPos.y + heightOffset).add(lookAhead);
    const k = 1 - Math.exp(-smooth * dt);
    controls.target.lerp(desired, k);
    controls.update();
  }

  return {
    get enabled() { return enabled; },
    setEnabled(v) {
      enabled = v;
      if (v) {
        controls.autoRotate = false;
        controls.minDistance = gameMin;
        controls.maxDistance = gameMax;
      }
    },
    /** 视角前置量（朝玩家移动方向轻微前移，观感更舒服） */
    setLookAhead(x, z) { lookAhead.set(x, 0, z); },
    update,
    /** 立刻把镜头对准玩家（切场景/开局用） */
    snap(playerPos) {
      controls.target.copy(playerPos).setY(playerPos.y + heightOffset);
      controls.update();
    },
  };
}
