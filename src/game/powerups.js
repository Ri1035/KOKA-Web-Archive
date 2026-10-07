/**
 * powerups.js — 道具系统
 *
 * 四种道具散布在草地上，玩家走过去即自动拾取（脚下光环提示位置），带持续时间效果：
 *   hourglass 沙漏   → 时间预算 +45 游戏分钟
 *   magnet    磁铁   → 8 秒内自动吸附半径 7 内的所有未拾取采集物
 *   boots     快跑靴 → 12 秒移动速度 ×1.6
 *   lantern   提灯   → 15 秒内所有采集物光环亮度 ×2.2（夜里找东西更容易）
 *
 * 设计约束：不引入任何新光照（提灯只放大贴片光环），保持性能预算不变。
 */
import * as THREE from 'three';
import { makeToonMaterial } from '../render/toonMaterial.js';
import { softCircleTexture } from '../render/textures.js';

export const POWERUPS = {
  hourglass: { name: '沙漏', color: 0xffd76a, duration: 0, desc: '时间 +45 分钟' },
  magnet: { name: '磁铁', color: 0x7fd8ff, duration: 8, desc: '8 秒内自动吸附' },
  boots: { name: '快跑靴', color: 0x9ef29e, duration: 12, desc: '12 秒加速' },
  lantern: { name: '提灯', color: 0xffa8d8, duration: 15, desc: '15 秒增强光环' },
};

export function createPowerups(ctx) {
  const { scene, height, distToRiver } = ctx;
  const group = new THREE.Group();
  group.name = 'powerups';
  scene.add(group);

  const haloTex = softCircleTexture();
  const items = [];
  let haloDim = 1;
  const active = {};       // key -> 剩余秒数
  for (const k of Object.keys(POWERUPS)) active[k] = 0;

  function rngFactory(seed) {
    let s = seed;
    return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
  }

  /* ---------------- 模型（全部程序化，几何极简） ---------------- */
  function buildModel(kind) {
    const g = new THREE.Group();
    const cfg = POWERUPS[kind];
    const glowMat = makeToonMaterial(0xffffff);
    glowMat.color.setHex(cfg.color);

    if (kind === 'hourglass') {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.05, 10), makeToonMaterial(0xbf8f5a));
      cap.position.y = 0.2; g.add(cap);
      const cap2 = cap.clone(); cap2.position.y = -0.2; g.add(cap2);
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.34, 10), makeToonMaterial(0xdff0ff));
      g.add(glass);
      const sand = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.14, 8), makeToonMaterial(0xffd76a));
      sand.position.y = 0.08; sand.rotation.x = Math.PI; g.add(sand);
    } else if (kind === 'magnet') {
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.05, 7, 14, Math.PI), makeToonMaterial(0xe8515a));
      arc.position.y = 0.14; g.add(arc);
      for (const s of [-1, 1]) {
        const tip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.08), makeToonMaterial(0xf0f0f0));
        tip.position.set(s * 0.14, 0.06, 0); g.add(tip);
      }
    } else if (kind === 'boots') {
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 0.16), makeToonMaterial(0xc98a5a));
      sole.position.y = 0.05; g.add(sole);
      const upper = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.14), makeToonMaterial(0xc98a5a));
      upper.position.set(-0.06, 0.14, 0); g.add(upper);
      const wing = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), makeToonMaterial(0xfff0a8));
      wing.position.set(0.1, 0.16, 0); g.add(wing);
    } else {
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.2, 8), makeToonMaterial(0xd8c8a8));
      body.position.y = 0.14; g.add(body);
      const glassBall = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), makeToonMaterial(0xffd8a0));
      glassBall.position.y = 0.3; g.add(glassBall);
      const flame = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), glowMat);
      flame.position.y = 0.31; g.add(flame);
    }
    g.traverse((o) => { if (o.isMesh) o.castShadow = false; });
    return g;
  }

  /* ---------------- 生成 ---------------- */
  /**
   * 生成道具。
   * 种类分配用「洗牌后的循环池」而不是固定顺序 —— 否则每关都按
   * hourglass→magnet→boots→lantern 发牌，道具数少的关卡永远拿不到靠后的种类。
   * @param {number} count 生成个数
   * @param {{x:number,z:number}} center 玩家附近中心点
   * @param {number} seed 关卡种子
   */
  function spawn(count, center, seed = 1) {
    clear();
    const rng = rngFactory(seed * 131 + 17);
    // 洗牌牌堆：抽空后重新洗，保证 count > 4 时四种道具分布均匀
    let deck = [];
    const nextKind = () => {
      if (!deck.length) {
        deck = Object.keys(POWERUPS);
        for (let i = deck.length - 1; i > 0; i--) {          // Fisher-Yates
          const j = Math.floor(rng() * (i + 1));
          [deck[i], deck[j]] = [deck[j], deck[i]];
        }
      }
      return deck.pop();
    };
    for (let i = 0; i < count; i++) {
      const kind = nextKind();
      let ok = false;
      let x = 0, z = 0;
      for (let t = 0; t < 40 && !ok; t++) {
        const a = rng() * Math.PI * 2;
        const r = 4 + rng() * 13;
        x = center.x + Math.cos(a) * r;
        z = center.z + Math.sin(a) * r;
        if (distToRiver(x, z) > 3.2) ok = true;
      }
      if (!ok) continue;
      const model = buildModel(kind);
      const ring = new THREE.Mesh(
        new THREE.PlaneGeometry(1.1, 1.1),
        new THREE.MeshBasicMaterial({
          map: haloTex, color: new THREE.Color(POWERUPS[kind].color),
          transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false,
        }),
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.03;
      ring.renderOrder = 4;

      const g = new THREE.Group();
      g.add(model, ring);
      const y = height(x, z);
      g.position.set(x, y, z);
      group.add(g);
      items.push({ kind, group: g, ring, baseY: y, phase: rng() * 6.28, pos: new THREE.Vector3(x, y, z) });
    }
    return items.length;
  }

  function take(item) {
    const i = items.indexOf(item);
    if (i >= 0) items.splice(i, 1);
    group.remove(item.group);
    item.group.traverse((o) => { if (o.isMesh) { o.geometry?.dispose?.(); o.material?.dispose?.(); } });
  }

  function clear() { for (const it of items.slice()) take(it); }

  /* ---------------- 效果 ---------------- */
  function activate(kind) {
    const cfg = POWERUPS[kind];
    if (!cfg) return 0;
    if (cfg.duration > 0) active[kind] = cfg.duration;
    return cfg.duration;
  }
  const isActive = (kind) => active[kind] > 0;
  const hasMagnet = () => active.magnet > 0;
  const hasBoots = () => active.boots > 0;
  const haloBoost = () => (active.lantern > 0 ? 2.2 : 1);

  function update(dt, t) {
    for (const k of Object.keys(active)) if (active[k] > 0) active[k] = Math.max(0, active[k] - dt);
    for (const it of items) {
      it.group.position.y = it.baseY + 0.16 + Math.sin(t * 1.6 + it.phase) * 0.05;
      it.group.rotation.y = t * 0.8 + it.phase;
      it.ring.material.opacity = (0.34 + Math.sin(t * 2.6 + it.phase) * 0.14) * haloDim;
    }
  }

  function nearest(pos, maxDist = 1.7) {
    let best = null, bd = maxDist * maxDist;
    for (const it of items) {
      const dx = it.pos.x - pos.x, dz = it.pos.z - pos.z;
      const d = dx * dx + dz * dz;
      if (d < bd) { bd = d; best = it; }
    }
    return best;
  }

  function dispose() { clear(); scene.remove(group); }

  return {
    group, items, spawn, take, clear, activate, isActive, hasMagnet, hasBoots, haloBoost,
    nearest, update, dispose,
    setHaloDim(k) { haloDim = k; },
    get activeTimers() { return { ...active }; },
    get count() { return items.length; },
  };
}