/**
 * player.js — 玩家角色
 *
 * 素材：Kenney Mini Forest 自带的骨骼角色 character.glb（CC0，574 三角面，32 个动画）。
 * 能力：
 *   - 移动（步行/疾跑）、跳跃与重力、贴地行走、深水阻挡 + 浅水减速
 *   - 动画状态机：idle / walk / sprint / jump / fall / pick-up 一次性动作
 *   - 材质统一为本项目 NPR 卡通材质（保留原色板）
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { makeToonMaterial } from '../render/toonMaterial.js';

const WALK_SPEED = 3.4;
const RUN_SPEED = 6.4;
const ACCEL = 22;
const DECEL = 18;
const TURN_SPEED = 12;
const GRAVITY = -22;
const JUMP_V = 7.2;
const WATER_DEPTH_BLOCK = 0.62;     // 超过这个水深不可通行
const WATER_SLOW = 0.42;

export async function createPlayer(opt) {
  const { scene, height, waterHeight, distToRiver } = opt;
  const spawn = opt.spawn || new THREE.Vector3(-2.5, 0, 4.5);

  const loader = new GLTFLoader();
  const gltf = await loader.loadAsync(opt.url || './models/character.glb');
  const root = gltf.scene;
  root.name = 'player';

  // 材质统一（蒙皮网格的用法与普通材质一致；这里关闭「法线染色」以规避蒙皮前后的法线差异）
  //
  // 根因记录：character.glb 的 baseColorFactor 同样是 undefined，GLTFLoader 会给出
  // 默认黑色 material.color；拿它当 color 会让角色变成纯黑剪影。一律回退到白色。
  const materials = new Map();
  root.traverse((o) => {
    if (!o.isMesh && !o.isSkinnedMesh) return;
    const src = o.material;
    const key = src.uuid;
    if (!materials.has(key)) {
      const tex = src.map || null;
      if (tex) { tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; }
      let baseColor = src.color ? src.color.clone() : new THREE.Color(0xffffff);
      if (baseColor.r + baseColor.g + baseColor.b < 0.02) baseColor = new THREE.Color(0xffffff);
      materials.set(key, makeToonMaterial(0xffffff, {
        map: tex,
        color: baseColor,
        skinNormalShade: false,
      }));
    }
    o.material = materials.get(key);
    o.castShadow = true;
    o.receiveShadow = false;
    o.frustumCulled = false;       // 蒙皮网格包围盒不随骨骼更新，避免被误剔除
  });

  // 归一化：让脚底落在 y=0，并把身高缩放到写实比例
  //
  // 根因记录：character.glb 原始只有 0.82 单位高，而木屋高 5.5 单位 ——
  // 直接放进场景等于角色只有真实比例的 1/3.7，看上去"只有躯干没有腿"。
  // 这里统一到 TARGET_HEIGHT（成年人 1.72 单位，与木屋 5.5 单位高的体量相称）。
  const bbox = new THREE.Box3().setFromObject(root);
  const rawHeight = Math.max(1e-4, bbox.max.y - bbox.min.y);
  const TARGET_HEIGHT = 1.72;
  const scaleFix = TARGET_HEIGHT / rawHeight;
  const baseY = -bbox.min.y * scaleFix;   // 缩放后把脚底重新对齐到 y=0
  const visual = new THREE.Group();
  visual.add(root);
  root.position.y = baseY;
  root.scale.setScalar(scaleFix);
  scene.add(visual);

  // 动画
  const mixer = new THREE.AnimationMixer(root);
  const actions = {};
  for (const clip of gltf.animations) {
    const a = mixer.clipAction(clip);
    a.enabled = true;
    actions[clip.name] = a;
  }
  const pick = (...names) => names.map((n) => actions[n]).find(Boolean) || null;

  const clip = {
    idle: pick('idle', 'static'),
    walk: pick('walk', 'idle'),
    run: pick('sprint', 'walk', 'idle'),
    jump: pick('jump', 'fall'),
    fall: pick('fall', 'jump'),
    pickup: pick('pick-up', 'interact-right', 'interact-left'),
  };
  for (const a of Object.values(clip)) if (a) { a.setLoop(THREE.LoopRepeat, Infinity); a.clampWhenFinished = false; }

  let current = null;
  let locked = 0;               // 一次性动作的锁定时间
  function play(action, fade = 0.18, once = false) {
    if (!action || action === current) return;
    if (current) current.fadeOut(fade);
    action.reset();
    action.setEffectiveWeight(1);
    if (once) { action.setLoop(THREE.LoopOnce, 1); action.clampWhenFinished = true; }
    else { action.setLoop(THREE.LoopRepeat, Infinity); }
    action.fadeIn(fade).play();
    current = action;
  }
  play(clip.idle, 0.001);

  /* ---------------- 状态 ---------------- */
  const state = {
    pos: new THREE.Vector3(spawn.x, height(spawn.x, spawn.z), spawn.z),
    vel: new THREE.Vector3(),
    yaw: Math.PI,
    onGround: true,
    speed: 0,
    boost: 1,                 // 由道具（快跑靴）设置
    inWater: false,
    busy: false,
  };
  visual.position.copy(state.pos);

  const camFwd = new THREE.Vector3();
  const camRight = new THREE.Vector3();
  const wish = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const tmp = new THREE.Vector3();

  /** 一次性动作（采集/交付） */
  function playOnce(name, duration = 0.75) {
    if (locked > 0) return false;
    const a = clip[name];
    if (!a) return false;
    play(a, 0.12, true);
    locked = duration;
    state.busy = true;
    return true;
  }

  function update(dt, input, camera) {
    if (locked > 0) {
      locked -= dt;
      if (locked <= 0) { state.busy = false; play(clip.idle, 0.2); }
    }
    mixer.update(dt);

    // ---- 输入 → 世界方向（相对相机水平朝向）----
    camera.getWorldDirection(camFwd);
    camFwd.y = 0;
    if (camFwd.lengthSq() < 1e-6) camFwd.set(0, 0, -1);
    camFwd.normalize();
    camRight.crossVectors(camFwd, up).normalize().negate();

    wish.set(0, 0, 0);
    if (!state.busy) {
      wish.addScaledVector(camFwd, -input.move.z);
      wish.addScaledVector(camRight, input.move.x);
      if (wish.lengthSq() > 1e-6) wish.normalize();
    }

    // ---- 水平运动 ----
    const targetSpeed = wish.lengthSq() > 0 ? (input.run ? RUN_SPEED : WALK_SPEED) * (state.boost || 1) : 0;
    const accel = targetSpeed > state.speed ? ACCEL : DECEL;
    state.speed = THREE.MathUtils.damp(state.speed, targetSpeed, accel * 0.12, dt);

    tmp.copy(wish).multiplyScalar(state.speed * dt);

    // 深水阻挡：水面比脚下高太多就不给过
    const nx = state.pos.x + tmp.x;
    const nz = state.pos.z + tmp.z;
    const groundNext = height(nx, nz);
    const waterNext = waterHeight(nx, nz);
    const wading = groundNext < waterNext;
    const depth = wading ? waterNext - groundNext : 0;
    let scale = 1;
    if (depth > WATER_DEPTH_BLOCK) scale = 0;            // 深水：挡住
    else if (depth > 0.06) scale = WATER_SLOW;           // 浅水：趟水减速
    state.inWater = depth > 0.06;

    state.pos.x += tmp.x * scale;
    state.pos.z += tmp.z * scale;

    // ---- 垂直：重力 + 跳跃 ----
    if (state.onGround && input.jumpPressed && !state.busy) {
      state.vel.y = JUMP_V;
      state.onGround = false;
    }
    state.vel.y += GRAVITY * dt;
    state.pos.y += state.vel.y * dt;
    const gh = height(state.pos.x, state.pos.z);
    if (state.pos.y <= gh) {
      state.pos.y = gh;
      state.vel.y = 0;
      state.onGround = true;
    }

    // ---- 朝向 ----
    if (wish.lengthSq() > 1e-6) {
      const want = Math.atan2(wish.x, wish.z);
      let d = want - state.yaw;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      state.yaw += d * Math.min(1, TURN_SPEED * dt);
    }
    visual.position.copy(state.pos);
    visual.rotation.y = state.yaw;

    // ---- 动画状态机 ----
    if (locked <= 0) {
      if (!state.onGround) play(state.vel.y > 0 ? clip.jump : clip.fall, 0.12);
      else if (state.speed > RUN_SPEED * 0.72) play(clip.run, 0.16);
      else if (state.speed > 0.35) play(clip.walk, 0.16);
      else play(clip.idle, 0.22);
    }

    // 趟水时压一点身高，表现"涉水"（偏移随角色身高缩放，保证不同体型一致）
    visual.position.y = state.pos.y - (state.inWater ? TARGET_HEIGHT * 0.07 : 0);
  }

  return {
    visual,
    state,
    update,
    /** 角色身高（单位），其他系统按它做比例换算 */
    get height() { return TARGET_HEIGHT; },
    /** 移动速度倍率（快跑靴等道具） */
    setBoost(v) { state.boost = v || 1; },
    get boost() { return state.boost; },
    playPickup() { return playOnce('pickup', 0.7); },
    /** 交互动画的朝向：面向目标点 */
    faceTo(x, z) {
      const want = Math.atan2(x - state.pos.x, z - state.pos.z);
      let d = want - state.yaw;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      state.yaw += d;
      visual.rotation.y = state.yaw;
    },
    get position() { return state.pos; },
    teleport(x, z) {
      state.pos.set(x, height(x, z), z);
      state.vel.set(0, 0, 0);
      visual.position.copy(state.pos);
    },
    dispose() {
      scene.remove(visual);
      mixer.stopAllAction();
      root.traverse((o) => { if (o.isMesh) o.geometry?.dispose?.(); });
      void distToRiver;
    },
  };
}
