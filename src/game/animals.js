/**
 * animals.js — 动物系统（B3）
 *
 * 两种动物，都用程序化几何（不依赖外部素材）：
 *   - 母鸡：院子里溜达，被玩家靠近会停下歪头，喂食后进入"下蛋"冷却，
 *           下蛋期间头顶冒出鸡蛋提示，是本关的高价值额外采集物。
 *   - 鸟群：随机从天际飞过的雁阵，纯视觉，增加生气。
 *
 * 性能：全部走 InstancedMesh 或共享几何的低面数网格，不新增光照。
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { makeToonMaterial } from '../render/toonMaterial.js';

function makeRng(seed) {
  let s = seed;
  return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
}

/* ============================== 母鸡 ============================== */

/** 单只鸡的几何（身体 + 头 + 冠 + 喙 + 尾羽 + 腿），朝向 +X */
function buildChicken() {
  const body = mergeGeometries([
    // 躯干：略扁的球
    (() => { const g = new THREE.SphereGeometry(0.14, 10, 8); g.scale(1.25, 1, 1); return g; })(),
    // 翅膀：两片压扁的球
    (() => { const g = new THREE.SphereGeometry(0.08, 6, 5); g.scale(0.5, 1.1, 0.9); g.translate(0, 0.02, 0.11); return g; })(),
    (() => { const g = new THREE.SphereGeometry(0.08, 6, 5); g.scale(0.5, 1.1, 0.9); g.translate(0, 0.02, -0.11); return g; })(),
    // 尾羽：3 片朝后翘
    (() => { const g = new THREE.SphereGeometry(0.07, 5, 4); g.scale(0.4, 1.3, 0.5); g.rotateZ(0.6); g.translate(-0.15, 0.11, 0); return g; })(),
  ], false);
  body.translate(0, 0.20, 0);
  body.computeVertexNormals();

  const head = mergeGeometries([
    // 头
    (() => { const g = new THREE.SphereGeometry(0.075, 8, 6); g.translate(0.15, 0.34, 0); return g; })(),
    // 鸡冠：3 个小球
    (() => { const g = new THREE.SphereGeometry(0.035, 5, 4); g.translate(0.13, 0.41, 0); return g; })(),
    (() => { const g = new THREE.SphereGeometry(0.028, 5, 4); g.translate(0.17, 0.415, 0); return g; })(),
    (() => { const g = new THREE.SphereGeometry(0.03, 5, 4); g.translate(0.11, 0.405, 0); return g; })(),
    // 喙：朝前的锥
    (() => { const g = new THREE.ConeGeometry(0.035, 0.09, 5); g.rotateZ(-Math.PI / 2); g.translate(0.23, 0.33, 0); return g; })(),
    // 肉垂
    (() => { const g = new THREE.SphereGeometry(0.028, 5, 4); g.translate(0.2, 0.28, 0); return g; })(),
  ], false);
  head.computeVertexNormals();

  const legs = mergeGeometries([
    (() => { const g = new THREE.CylinderGeometry(0.016, 0.016, 0.14, 4); g.translate(0.02, 0.07, 0.05); return g; })(),
    (() => { const g = new THREE.CylinderGeometry(0.016, 0.016, 0.14, 4); g.translate(0.02, 0.07, -0.05); return g; })(),
    // 脚爪
    (() => { const g = new THREE.BoxGeometry(0.08, 0.02, 0.06); g.translate(0.05, 0.01, 0.05); return g; })(),
    (() => { const g = new THREE.BoxGeometry(0.08, 0.02, 0.06); g.translate(0.05, 0.01, -0.05); return g; })(),
  ], false);
  legs.computeVertexNormals();

  return { body, head, legs };
}

/**
 * 动物层
 * @param {object} ctx { scene, height, distToRiver, cabin:{x,z,r} }
 * @param {object} opt { chickenCount, birdCount, seed }
 */
export function createAnimals(ctx, opt = {}) {
  const { scene, height, distToRiver } = ctx;
  const rng = makeRng(opt.seed ?? 60712);

  const group = new THREE.Group();
  group.name = 'animals';
  scene.add(group);

  const matBody = makeToonMaterial(0xfaf3e6);
  matBody.side = THREE.DoubleSide;
  const matComb = makeToonMaterial(0xe8564a);
  const matLeg = makeToonMaterial(0xd8a848);
  const matBird = makeToonMaterial(0xdfe4ea, { side: THREE.DoubleSide });

  /* ---------------- 母鸡 ---------------- */
  const CHICKENS = opt.chickenCount ?? 3;
  const cg = buildChicken();
  const chickens = [];
  const EGG_CD = 22;                    // 下蛋冷却（秒）

  for (let i = 0; i < CHICKENS; i++) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(cg.body, matBody);
    const head = new THREE.Mesh(cg.head, matBody);
    const legs = new THREE.Mesh(cg.legs, matLeg);
    // 冠与喙单独用红色（简化：整个头用 body 色，冠用红色小球）
    const comb = new THREE.Mesh(
      mergeGeometries([
        (() => { const g = new THREE.SphereGeometry(0.035, 5, 4); g.translate(0.13, 0.41, 0); return g; })(),
        (() => { const g = new THREE.SphereGeometry(0.028, 5, 4); g.translate(0.17, 0.415, 0); return g; })(),
        (() => { const g = new THREE.SphereGeometry(0.03, 5, 4); g.translate(0.11, 0.405, 0); return g; })(),
      ], false), matComb,
    );
    comb.geometry.computeVertexNormals();
    body.castShadow = head.castShadow = legs.castShadow = true;
    g.add(body, head, legs, comb);

    // 蛋（喂食后出现）
    const egg = new THREE.Mesh(
      new THREE.SphereGeometry(0.05, 8, 6),
      makeToonMaterial(0xfff4e0),
    );
    egg.scale.set(1, 1.28, 1);
    egg.position.set(-0.12, 0.06, 0);
    egg.visible = false;
    egg.castShadow = true;
    g.add(egg);

    // 找一块平地。
    // 根因记录：原来半径取 2~7，但木屋避让圈r=4.2 —— 生成的点**必然落在圈内**，
    // 于是每帧避让逻辑都判定"非法"→ 位置被锁死，鸡站在原地一动不动（调试时
    // 三只鸡距木屋中心 2.40/ 2.22 / 3.52，全在4.2 以内）。
    // 现在半径从「避让半径 + 1.5」起算，保证出生就在圈外。
    const avoidR = (ctx.cabin?.r ?? 4.2);
    let x = 0, z = 0, ok = false;
    for (let t = 0; t < 40 && !ok; t++) {
      const a = rng() * Math.PI * 2;
      const r = avoidR + 1.5 + rng() * 5;
      x = (ctx.cabin?.x ?? 0) + Math.cos(a) * r;
      z = (ctx.cabin?.z ?? 0) + Math.sin(a) * r;
      if (distToRiver(x, z) > 2) ok = true;
    }
    const y = height(x, z);
    g.position.set(x, y, z);
    group.add(g);

    // 初始就给一个随机方向与行走状态（否则 vel 为 0，鸡会一直站在原地）
    const a0 = rng() * Math.PI * 2;
    chickens.push({
      g, egg, body, head, legs, comb,
      vel: new THREE.Vector3(Math.cos(a0), 0, Math.sin(a0)),
      yaw: a0,
      state: 'walk',           // walk | pause | eat | lay
      timer: 1 + rng() * 3,    // 还要走多久
      eggTimer: 0,             // >0 表示有蛋可捡
      layTimer: 4 + rng() * EGG_CD,   // 首次下蛋的倒计时（错开每只鸡）
      bob: rng() * 6.28,
    });
  }

  /* ---------------- 鸟群（雁阵，纯视觉） ---------------- */
  const BIRDS = opt.birdCount ?? 12;
  const birdGeo = mergeGeometries([
    (() => { const g = new THREE.SphereGeometry(0.16, 5, 4); g.scale(2.4, 0.7, 0.8); return g; })(),
    (() => { const g = new THREE.SphereGeometry(0.1, 4, 3); g.translate(0.34, 0.02, 0); return g; })(),
  ], false);
  birdGeo.computeVertexNormals();

  const birds = new THREE.InstancedMesh(birdGeo, matBird, BIRDS);
  birds.frustumCulled = false;
  birds.castShadow = false;
  group.add(birds);

  // 一"群" = 一个 V 字编队，整体平移
  const flock = {
    t: rng() * 10,
    speed: 4.2,
    dir: new THREE.Vector3(0.86, 0, 0.5).normalize(),
    origin: new THREE.Vector3(-40, 22, -18),
  };

  /* ---------------- 交互 ---------------- */
  /** 找玩家附近最近的鸡（供 E键互动） */
  function nearestChicken(pos, maxDist = 2.0) {
    let best = null, bd = maxDist * maxDist;
    for (const c of chickens) {
      const dx = c.g.position.x - pos.x, dz = c.g.position.z - pos.z;
      const d = dx * dx + dz * dz;
      if (d < bd) { bd = d; best = c; }
    }
    return best;
  }

  /** 喂食（返回true 表示喂到了） */
  function feed(chicken) {
    if (!chicken) return false;
    if (chicken.eggTimer > 0) return false;       // 已有蛋
    if (chicken.state === 'eat') return false;
    chicken.state = 'eat';
    chicken.timer = 1.4;
    chicken.vel.set(0, 0, 0);        // 停下来啄食，别一边吃一边滑
    chicken.head.rotation.z = 0;
    // 喂食后进入下蛋倒计时（缩短一半，让玩家很快能拿到第一颗蛋）
    chicken.layTimer = Math.min(chicken.layTimer, EGG_CD * 0.5);
    return true;
  }

  /** 捡蛋（返回 true 表示捡到了） */
  function collectEgg(chicken) {
    if (!chicken || chicken.eggTimer <= 0) return false;
    chicken.eggTimer = 0;
    chicken.egg.visible = false;
    chicken.layTimer = EGG_CD;
    return true;
  }

  /* ---------------- 更新 ---------------- */
  const tmp = new THREE.Vector3();
  function update(dt, t, playerPos) {
    // --- 母鸡行为：随机走动 / 停顿 / 吃 / 下蛋 ---
    for (const c of chickens) {
      c.timer -= dt;
      c.layTimer -= dt;
      c.bob += dt * 8;

      if (c.state === 'eat') {
        // 低头啄食
        c.head.rotation.x = Math.sin(c.bob) * 0.5 - 0.4;
        if (c.timer <= 0) { c.state = 'walk'; c.timer = 1.5 + rng() * 3; c.head.rotation.x = 0; }
      } else if (c.state === 'lay') {
        c.head.rotation.x = 0.35;
        if (c.timer <= 0) { c.state = 'walk'; c.timer = 2 + rng() * 3; c.head.rotation.x = 0; }
      } else {
        c.head.rotation.x *= 0.92;
        if (c.state === 'walk') {
          // ---- 行走：沿 c.vel 前进 ----
          const sp = 0.55;
          tmp.set(c.vel.x, 0, c.vel.z);
          if (tmp.lengthSq() < 1e-6) tmp.set(1, 0, 0);     // 兜底：没有方向就先朝前
          tmp.normalize();
          const nx = c.g.position.x + tmp.x * sp * dt;
          const nz = c.g.position.z + tmp.z * sp * dt;
          // 避开河道与木屋（越界就换个方向）
          const bad = distToRiver(nx, nz) < 1.6
            || (() => {
              const cc = ctx.cabin;
              if (!cc) return false;
              const dx = nx - cc.x, dz = nz - cc.z;
              return dx * dx + dz * dz < (cc.r ?? 4) ** 2;
            })();
          if (bad) {
            c.vel.set(-tmp.z, 0, tmp.x);                   // 转向
            c.timer = Math.min(c.timer, 0.8);
          } else {
            c.g.position.x = nx;
            c.g.position.z = nz;
          }
          c.g.rotation.y = Math.atan2(tmp.x, tmp.z);
          if (c.timer <= 0) {
            c.state = 'pause';
            c.timer = 1.0 + rng() * 2.2;
            c.head.rotation.z = 0;
          }
        } else {
          // ---- 停顿：歪头看玩家 ----
          c.vel.set(0, 0, 0);
          if (playerPos) {
            const dx = playerPos.x - c.g.position.x, dz = playerPos.z - c.g.position.z;
            if (dx * dx + dz * dz < 16) {
              c.g.rotation.y = Math.atan2(dx, dz);
              c.head.rotation.z = Math.sin(t * 2.2) * 0.3;  // 歪头
            }
          }
          if (c.timer <= 0) {
            // 停顿结束 → 随机挑一个方向继续走
            c.state = 'walk';
            c.timer = 1.5 + rng() * 3.5;
            const a = rng() * Math.PI * 2;
            c.vel.set(Math.cos(a), 0, Math.sin(a));
            c.head.rotation.z = 0;
          }
        }
      }
      // 走路时的上下颠簸
      if (c.state === 'pause' || c.state === 'eat') {
        c.g.position.y = c.g.position.y;   // 静止
      }
      // 下蛋：倒计时归零 → 出现蛋
      if (c.layTimer <= 0 && c.eggTimer <= 0) {
        c.eggTimer = 12;                   // 蛋可存在 12秒，没捡会消失
        c.egg.visible = true;
        c.state = 'lay';
        c.timer = 1.0;
      }
      if (c.eggTimer > 0) {
        c.eggTimer -= dt;
        if (c.eggTimer <= 0) { c.egg.visible = false; c.eggTimer = 0; c.layTimer = EGG_CD; }
      }
      // 蛋轻微上下浮
      if (c.egg.visible) {
        c.egg.position.y = 0.06 + Math.sin(t * 3) * 0.02;
        c.egg.rotation.y = t * 1.2;
      }
      // 腿摆动（走路时）
      if (c.state === 'pause' || c.state === 'eat') c.legs.rotation.x = 0;
      else c.legs.rotation.x = Math.sin(c.bob) * 0.5;
    }

    // --- 鸟群：沿直线匀速飞过场景，到边界后从另一侧回来 ---
    flock.t += dt;
    const px = flock.origin.x + flock.dir.x * flock.t * flock.speed;
    const pz = flock.origin.z + flock.dir.z * flock.t * flock.speed;
    const py = flock.origin.y + Math.sin(flock.t * 0.6) * 1.2;
    if (px > 46) { flock.t = 0; }
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const one = new THREE.Vector3(1, 1, 1);
    const pos = new THREE.Vector3();
    const eul = new THREE.Euler();
    for (let i = 0; i < BIRDS; i++) {
      // V 字编队：前 1 只领头，后面的按左右斜排
      const rank = Math.ceil(i / 2);
      const side = (i % 2 === 0 ? 1 : -1) * rank;
      pos.set(
        px - flock.dir.x * rank * 2.2 + flock.dir.z * side * 1.9,
        py + rank * 0.28 + Math.sin(t * 6 + i) * 0.18,
        pz - flock.dir.z * rank * 2.2 - flock.dir.x * side * 1.9,
      );
      eul.set(0, Math.atan2(flock.dir.x, flock.dir.z), 0);
      q.setFromEuler(eul);
      m4.compose(pos, q, one);
      birds.setMatrixAt(i, m4);
    }
    birds.instanceMatrix.needsUpdate = true;
  }

  function dispose() {
    cg.body.dispose(); cg.head.dispose(); cg.legs.dispose();
    birdGeo.dispose();
    scene.remove(group);
  }

  return {
    group,
    chickens,
    birds,
    update,
    nearestChicken,
    feed,
    collectEgg,
    dispose,
    get chickenCount() { return chickens.length; },
  };
}
