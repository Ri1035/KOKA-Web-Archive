/**
 * collectibles.js — 可采集物系统
 *
 * 每轮在木屋周边的草地上刷出若干采集物（野花 / 蘑菇 / 木柴 / 石块），
 * 玩家靠近后可由交互系统拾取；拾取即从场景移除。
 *
 * 设计要点：
 *   - 复用已载入的 CC0 模型（植物 / 石堆）作为部分采集物，其余用程序化几何（蘑菇、柴捆）
 *   - 每个采集物脚下带一圈柔和光环 → 夜晚也看得见（不引入点光源，零光照开销）
 *   - 生成位置避开河道深水、木屋地基与出生点
 */
import * as THREE from 'three';
import { makeToonMaterial } from '../render/toonMaterial.js';
import { softCircleTexture } from '../render/textures.js';

export const ITEM_TYPES = ['flower', 'mushroom', 'wood', 'stone'];

const LABEL = { flower: '野花', mushroom: '蘑菇', wood: '木柴', stone: '石块' };
const COLOR = { flower: 0xffd76a, mushroom: 0xff9a7a, wood: 0xffb86a, stone: 0xa8d8ff };

export function itemLabel(type) { return LABEL[type] || type; }

export function createCollectibles(ctx) {
  const { scene, height, distToRiver, models } = ctx;
  const group = new THREE.Group();
  group.name = 'collectibles';
  scene.add(group);

  const halo = softCircleTexture();
  const haloMat = new THREE.MeshBasicMaterial({
    map: halo, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55,
  });

  // 程序化物件（蘑菇 / 柴捆）
  const matStem = makeToonMaterial(0xf0e6d2);
  const matCap = makeToonMaterial(0xe8736a);
  const matWood = makeToonMaterial(0xb98a5a);

  function buildMesh(type) {
    if (type === 'mushroom') {
      const g = new THREE.Group();
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.2, 7), matStem);
      stem.position.y = 0.1;
      stem.castShadow = true;
      g.add(stem);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.55), matCap);
      cap.scale.y = 0.85;
      cap.position.y = 0.19;
      cap.castShadow = true;
      g.add(cap);
      return g;
    }
    if (type === 'wood') {
      const g = new THREE.Group();
      for (let i = 0; i < 3; i++) {
        const log = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.42, 6), matWood);
        log.rotation.z = Math.PI / 2;
        log.position.set(0, 0.06 + (i % 2) * 0.1, (i - 1) * 0.13);
        log.castShadow = true;
        g.add(log);
      }
      return g;
    }
    const src = type === 'flower' ? models.plant : models.stones;
    const mesh = new THREE.Mesh(src.geometry, makeToonMaterial(0xffffff, { map: src.texture, color: src.color }));
    mesh.castShadow = true;
    mesh.receiveShadow = false;
    const s = type === 'flower' ? 1.5 : 0.55;
    mesh.scale.setScalar(s);
    const wrap = new THREE.Group();
    wrap.add(mesh);
    return wrap;
  }

  /* ---------------- 生成 ---------------- */
  function makeRng(seed) {
    let s = seed;
    return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
  }

  /**
   * 生成一轮采集物
   * @param {object} need 形如 { flower: 2, mushroom: 2 } —— 每类数量
   * @param {object} center 生成中心（木屋附近）
   */
  function spawnRound(need, center, radius = 16) {
    clear();
    const entries = typeof need === 'object' ? Object.entries(need) : [];
    // 注意：种子必须是数字（早期版本用字符串拼接导致 rng 返回 NaN，采集物坐标全变 NaN）
    const rng = makeRng(1000 + Math.round(center.x * 100) + entries.length * 37);
    for (const [type, count] of entries) {
      // 每类多刷 1 个作为容错，避免“最后一个找不到”
      for (let i = 0; i < count + 1; i++) {
        let tries = 0;
        while (tries < 30) {
          tries++;
          const a = rng() * Math.PI * 2;
          const r = 5 + rng() * radius;
          const x = center.x + Math.cos(a) * r;
          const z = center.z + Math.sin(a) * r;
          if (distToRiver(x, z) < 3.4) continue;
          if (Math.hypot(x - center.x, z - center.z) < 5) continue;
          add(type, x, z);
          break;
        }
      }
    }
    return items.length;
  }

  const items = [];
  let haloDim = 1;      // 夜间关卡压暗
  let haloBoost = 1;    // 提灯等增益

  function add(type, x, z) {
    const g = new THREE.Group();
    const mesh = buildMesh(type);
    g.add(mesh);
    const ring = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.85), haloMat.clone());
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.03;
    ring.renderOrder = 4;
    g.add(ring);
    const y = height(x, z);
    g.position.set(x, y, z);
    group.add(g);
    const item = {
      type, group: g, baseY: y, phase: Math.random() * Math.PI * 2,
      pos: new THREE.Vector3(x, y, z),
    };
    items.push(item);
    return item;
  }

  function take(item) {
    const i = items.indexOf(item);
    if (i >= 0) items.splice(i, 1);
    group.remove(item.group);
    item.group.traverse((o) => { if (o.isMesh) o.material?.dispose?.(); });
    item.group.clear();
  }

  function clear() {
    for (const it of items.slice()) take(it);
  }

  /**
   * 逐帧更新：上下浮动、自转、光环呼吸，可选磁铁吸附位移
   * @param {number} dt
   * @param {number} t  已运行时长
   * @param {THREE.Vector3} [magnetPos] 磁铁中心（玩家位置）
   * @param {number} [magnetRadius] 0 表示不吸附
   */
  function update(dt, t, magnetPos, magnetRadius = 0) {
    const pulling = magnetRadius > 0 && magnetPos;
    for (const it of items) {
      // 磁铁：朝玩家加速靠近（带阻尼，看起来像被吸住而不是瞬移）
      if (pulling) {
        const dx = magnetPos.x - it.pos.x;
        const dz = magnetPos.z - it.pos.z;
        const d = Math.hypot(dx, dz);
        if (d < magnetRadius && d > 0.001) {
          const speed = Math.min(7 + (magnetRadius - d) * 1.6, 18);
          const step = speed * dt;
          const nx = it.pos.x + (dx / d) * step;
          const nz = it.pos.z + (dz / d) * step;
          it.baseY = height(nx, nz);
          it.pos.set(nx, it.baseY, nz);
          it.group.position.x = nx;
          it.group.position.z = nz;
        }
      }
      const bob = Math.sin(t * 1.8 + it.phase) * 0.055;
      it.group.position.y = it.baseY + 0.08 + bob;
      it.group.rotation.y = t * 0.6 + it.phase;
      const ring = it.group.children[1];
      if (ring) ring.material.opacity = (0.36 + Math.sin(t * 2.4 + it.phase) * 0.16) * haloDim * haloBoost;
    }
    // 光环材质是共享的，逐帧改透明度会互相覆盖 → 用整体呼吸代替
  }

  /** 找最近的采集物 */
  function nearest(pos, maxDist = 2.2) {
    let best = null, bestD = maxDist * maxDist;
    for (const it of items) {
      const dx = it.pos.x - pos.x, dz = it.pos.z - pos.z;
      const d = dx * dx + dz * dz;
      if (d < bestD) { bestD = d; best = it; }
    }
    return best;
  }

  return {
    group, items, spawnRound, add, take, clear, update, nearest,
    setHaloDim(k) { haloDim = k; },
    setHaloBoost(k) { haloBoost = k; },
    get count() { return items.length; },
  };
}

export const ITEM_COLOR = COLOR;
