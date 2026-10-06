/**
 * game/index.js — 游戏总控（框架入口）
 *
 * 架构（各模块职责单一，便于继续扩展）：
 *   input.js        输入抽象（键盘语义 → 游戏意图）
 *   player.js       玩家：移动/跳跃/涉水 + 蒙皮动画状态机
 *   followCamera.js 第三人称跟随相机（复用 OrbitControls 轨道）
 *   collectibles.js 可采集物：生成/拾取/回收
 *   quest.js        任务：目标 → 采集 → 交付 → 推进（数据驱动）
 *   gameDay.js      游戏内时间推进（驱动既有昼夜系统）
 *   hud.js          游戏 HUD（进度卡/提示/飘字/开局面板）
 *   save.js         localStorage 存档
 *
 * 状态机：title（开局面板）→ playing → paused（失焦/Esc）→ playing
 *
 * 对外接口：createGame(ctx) → { update(dt), setClock(t), pause(), resume(), dispose() }
 */
import * as THREE from 'three';
import { createInput } from './input.js';
import { createPlayer } from './player.js';
import { createFollowCamera } from './followCamera.js';
import { createCollectibles, itemLabel } from './collectibles.js';
import { createQuest } from './quest.js';
import { createGameDay } from './gameDay.js';
import { createHUD } from './hud.js';
import { loadSave, writeSave } from './save.js';
import { makeToonMaterial } from '../render/toonMaterial.js';

export async function createGame(ctx) {
  const {
    scene, camera, controls, terrain, waterHeight, distToRiver, models,
    dayNight, panel, cabinPos, onReady,
  } = ctx;

  const input = createInput();
  const follow = createFollowCamera(controls, camera, { minDistance: 7, maxDistance: 34 });

  /* ---------------- 交付木箱（放在木屋门廊前） ---------------- */
  const crate = new THREE.Group();
  const crateMat = makeToonMaterial(0xc79a6a);
  const crateBody = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.5, 0.56), crateMat);
  crateBody.position.y = 0.25;
  crateBody.castShadow = true;
  crateBody.receiveShadow = true;
  crate.add(crateBody);
  for (const dx of [-0.28, 0.28]) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.52, 0.58), makeToonMaterial(0x8a6a46));
    band.position.set(dx, 0.25, 0);
    crate.add(band);
  }
  const crateLid = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.06, 0.62), makeToonMaterial(0xa8825c));
  crateLid.position.set(0, 0.53, -0.18);
  crateLid.rotation.x = -0.5;
  crateLid.castShadow = true;
  crate.add(crateLid);
  // 可交付时的高亮光圈
  const crateRing = new THREE.Mesh(
    new THREE.RingGeometry(0.55, 0.78, 24),
    new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }),
  );
  crateRing.rotation.x = -Math.PI / 2;
  crateRing.position.y = 0.03;
  crateRing.renderOrder = 4;
  crate.add(crateRing);

  const furniture = new THREE.Group();
  furniture.add(crate);
  furniture.position.set(cabinPos.x + 1.9, terrain.height(cabinPos.x + 1.9, cabinPos.z + 4.1), cabinPos.z + 4.1);
  furniture.rotation.y = -0.5;
  furniture.userData.noMerge = true;
  scene.add(furniture);
  const crateWorld = new THREE.Vector3();
  crate.getWorldPosition(crateWorld);

  /* ---------------- 子系统 ---------------- */
  const hud = createHUD({ onStart: () => startOrResume() });
  const collectibles = createCollectibles({ scene, height: terrain.height, distToRiver, models });

  const save = loadSave();
  const quest = createQuest({
    score: save ? save.score : 0,
    onStageChange: () => {
      syncStage();
      hud.showToast('新的一单：' + quest.stage.title, 2200);
    },
  });
  if (save) {
    quest.fromSave({ index: save.stage, score: save.score, carried: {}, completedRounds: 0 });
  }

  const day = createGameDay({
    startClock: save && typeof save.clock === 'number' ? save.clock : 8.5,
    dayCount: save ? save.day : 1,
    dayLengthSec: 300,                     // 一个游戏日 = 5 分钟真实时间
    onNewDay: (d) => {
      hud.showToast(`第 ${d} 天开始了`, 2400);
      persist();
    },
  });

  /* ---------------- 玩家 ---------------- */
  const player = await createPlayer({
    scene,
    height: terrain.height,
    waterHeight,
    distToRiver,
    url: './models/character.glb',
    spawn: new THREE.Vector3(cabinPos.x + 2.2, 0, cabinPos.z + 8.5),
  });
  follow.snap(player.position);

  /* ---------------- 状态 ---------------- */
  let stateName = 'title';        // title | playing | paused
  hud.showStart(false);          // 开局面板（含操作说明）
  let elapsed = 0;
  let lastPrompt = null;

  function syncStage() {
    hud.renderStage(quest, day.day);
    hud.updateProgress(quest);
    collectibles.spawnRound(quest.stage.need, { x: cabinPos.x, z: cabinPos.z + 2 }, 11);
    persist();
  }

  function persist() {
    writeSave({
      score: quest.score,
      day: day.day,
      stage: quest.index,
      clock: day.clock,
      best: Math.max(save ? save.best : 0, quest.score),
    });
  }

  function startOrResume() {
    if (stateName === 'title') {
      stateName = 'playing';
      hud.hideStart();
      hud.showToast('开始收集吧！', 1600);
      if (save && save.score > 0) hud.showToast(`已读取上次进度：${save.score} 分`, 2200);
      syncStage();
    } else if (stateName === 'paused') {
      stateName = 'playing';
      hud.hideStart();
    }
    day.start();
    follow.setEnabled(true);
  }

  function pause() {
    if (stateName !== 'playing') return;
    stateName = 'paused';
    day.pause();
    hud.showStart(true);
  }

  {
    window.addEventListener('blur', pause);
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape') {
        if (stateName === 'playing') pause();
        else if (stateName === 'paused') startOrResume();
      }
      if (stateName === 'title' && e.code !== 'Tab') startOrResume();
    });
  }

  /* ---------------- 主更新 ---------------- */
  const tmp = new THREE.Vector3();

  function update(dt) {
    elapsed += dt;
    input.update();

    if (stateName !== 'playing') {
      // 暂停/开场时也让角色保持呼吸动画
      player.update(dt * 0.35, { move: { x: 0, z: 0 }, run: false, jump: false, jumpPressed: false }, camera);
      input.endFrame();
      return;
    }

    day.update(dt, dayNight);
    player.update(dt, input.state, camera);
    follow.update(dt, player.position);
    collectibles.update(dt, elapsed);

    // ---- 交互检测 ----
    const near = collectibles.nearest(player.position, 2.4);
    tmp.subVectors(crateWorld, player.position);
    const nearCrate = Math.hypot(tmp.x, tmp.z) < 2.3;

    let prompt = null;
    let action = null;

    if (near) {
      if (quest.isWanted(near.type)) {
        prompt = `采集 ${itemLabel(near.type)}`;
        action = () => {
          player.faceTo(near.pos.x, near.pos.z);
          if (!player.playPickup()) return;
          quest.add(near.type);
          collectibles.take(near);
          hud.updateProgress(quest);
          hud.floatText(`+1 ${itemLabel(near.type)}`);
          if (quest.ready) {
            hud.showToast('全部采齐！送回木屋门口的木箱', 2600);
            persist();
          }
        };
      } else {
        prompt = `${itemLabel(near.type)}（本轮不需要）`;
      }
    } else if (nearCrate) {
      if (quest.ready) {
        prompt = '交付收获';
        action = () => {
          player.faceTo(crateWorld.x, crateWorld.z);
          if (!player.playPickup()) return;
          const reward = quest.deliver();
          hud.floatText(`+${reward} 分`, '#ffe6a8');
          hud.showToast(`交付完成 +${reward} 分（时间推进 1 小时）`, 2400);
          day.setClock(day.clock + 1);
          persist();
        };
      } else {
        prompt = '还差一些东西…';
      }
    }

    if (prompt !== lastPrompt) {
      hud.setPrompt(prompt);
      lastPrompt = prompt;
    }
    if (action && input.consume('interact')) action();

    // 木箱光圈随“可交付”状态呼吸
    const want = quest.ready ? 0.55 + Math.sin(elapsed * 3) * 0.18 : 0;
    crateRing.material.opacity += (want - crateRing.material.opacity) * Math.min(1, dt * 6);

    input.endFrame();
  }

  return {
    update,
    get state() { return stateName; },
    get player() { return player; },
    get quest() { return quest; },
    get day() { return day; },
    setClock(t) { day.setClock(t); },
    pause,
    resume: startOrResume,
    start: startOrResume,
    /** 面板/UI 同步所需的只读数据 */
    hud,
    dispose() {
      input.dispose();
      player.dispose();
      collectibles.clear();
      scene.remove(furniture);
      hud.dispose();
    },
    onReady,
  };
}
