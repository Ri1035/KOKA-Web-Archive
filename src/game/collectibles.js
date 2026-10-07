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
import {
  makeRng, buildMushroomParts, buildWoodBundleParts,
  buildFlowerParts, buildPebbleParts, assembleByMaterial,
} from '../lib/shapes.js';
import { softCircleTexture } from '../render/textures.js';

export const ITEM_TYPES = ['flower', 'mushroom', 'wood', 'stone'];

const LABEL = { flower: '野花', mushroom: '蘑菇', wood: '木柴', stone: '石块' };
const COLOR = { flower: 0xffd76a, mushroom: 0xff9a7a, wood: 0xffb86a, stone: 0xa8d8ff };

// 拾取高亮用的两个颜色（避免每帧new Color）
const HIGHLIGHT_COLOR = new THREE.Color(0xfff0a0);   // 靠近目标：暖金
const BASE_COLOR = new THREE.Color(0xffffff);       // 常态：白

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
  const matGills = makeToonMaterial(0xf6d9cf);
  const matWood = makeToonMaterial(0xb98a5a);
  const matBark = makeToonMaterial(0x8a6242);
  const matWoodCut = makeToonMaterial(0xd9b489);

  /**
   * 组装一个采集物模型：几何来自 src/lib/shapes.js，按材质分组后合并。
   * 命名与内容严格对应（flower=野花 / mushroom=蘑菇 / wood=木柴 / stone=石块）
   */
  function buildItemMesh(type) {
    /** 把 shapes.js 的「几何 + part」列表配上材质后合并成一个 Group */
    const assemble = (parts, matByPart) => {
      const entries = [];
      for (const p of parts) {
        const m = matByPart[p.part];
        if (m) entries.push({ g: p.g, m });
      }
      return assembleByMaterial(entries);
    };

    if (type === 'mushroom') {
      return assemble(buildMushroomParts(1), {
        stem: matStem, gills: matGills, cap: matCap,
      });
    }
    if (type === 'wood') {
      return assemble(buildWoodBundleParts(), {
        wood: matWood, cut: matWoodCut, rope: matBark,
      });
    }
    if (type === 'flower') {
      // 野花：程序化「细茎 + 花萼 + 花心 + 5 片花瓣」。
      // 根因记录：原用 plant.glb（colormap 里是绿色），缩放后读起来是一团绿草而不是花，
      // 且与场景里的 vegetation 野花撞脸。这里单独做，且放大 1.5 倍以区分可采集目标。
      return assemble(buildFlowerParts(1.5), {
        stem: makeToonMaterial(0x74a85e),
        core: makeToonMaterial(0xffe9a8),
        petal: makeToonMaterial(0xf7a8c4),
      });
    }
    // 石块：程序化圆润卵石 + 两颗伴生小石。
    // 根因记录：原用 stones.glb，它的 UV 落在 colormap 的 #d47f59（橙红）色块上，
    // 渲染出来是一颗颗红三角，与"石块"这个命名完全不符。改为程序化多面卵石。
    return assemble(buildPebbleParts(), {
      stone: makeToonMaterial(0xb9b2a6),
      stone2: makeToonMaterial(0xa8a196),
    });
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
  let phaseRng = makeRng(9107);      // 固定种子：避免每次刷新采集物姿态都不同

  function add(type, x, z) {
    const g = new THREE.Group();
    const mesh = buildItemMesh(type);
    g.add(mesh);
    const ring = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.85), haloMat.clone());
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.03;
    ring.renderOrder = 4;
    g.add(ring);
    const y = height(x, z);
    g.position.set(x, y, z);
    // 朝向随机（石块/野花不必正对镜头，柴捆横躺着更自然）
    g.rotation.y = phaseRng() * Math.PI * 2;
    group.add(g);
    const item = {
      type, group: g, baseY: y, phase: phaseRng() * Math.PI * 2,
      pos: new THREE.Vector3(x, y, z),
    };
    items.push(item);
    item.glow = 0;      // 拾取高亮强度（0=常态，>0 靠近目标，<0 非目标）
    item.near = 0;      // 距玩家的归一化距离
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
   * 逐帧更新：上下浮动、自转、光环呼吸、拾取高亮、磁铁吸附
   * @param {number} dt
   * @param {number} t  已运行时长
   * @param {THREE.Vector3} [magnetPos] 磁铁中心（玩家位置）
   * @param {number} [magnetRadius] 0 表示不吸附
   * @param {THREE.Vector3} [playerPos] 玩家位置（用于拾取高亮）
   * @param {function} [isWanted] (type) => boolean 该类型是否是本关目标
   */
  function update(dt, t, magnetPos, magnetRadius = 0, playerPos, isWanted) {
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

      // ---- 拾取高亮（A-2）----
      // 目标物品在玩家 3.2m 内时：光环变亮、轻微上浮、缓慢自转加快
      // 非目标物品压暗，让玩家一眼看出"这个不要"
      let glow = 0;
      if (playerPos) {
        const d = Math.hypot(playerPos.x - it.pos.x, playerPos.z - it.pos.z);
        it.near = d < 3.2 ? Math.max(0, 1 - d / 3.2) : 0;
        glow = isWanted && !isWanted(it.type) ? -0.55 : it.near;
      } else {
        it.near = 0;
        glow = 0;
      }
      // 平滑过渡，避免高亮"啪"地跳变
      it.glow = (it.glow ?? 0) + (glow - (it.glow ?? 0)) * Math.min(1, dt * 7);

      const bob = Math.sin(t * 1.8 + it.phase) * 0.055;
      // 靠近时额外上浮 0~0.09，手感上像是"被吸引"
      it.group.position.y = it.baseY + 0.08 + bob + Math.max(0, it.glow) * 0.09;
      it.group.rotation.y = t * (0.6 + Math.max(0, it.glow) * 0.9) + it.phase;
      // 被磁铁吸住时略微放大，作为"正在被拿"的状态反馈
      const s = 1 + Math.max(0, it.glow) * 0.06;
      it.group.scale.setScalar(s);

      const ring = it.group.children[1];
      if (ring) {
        // 目标且靠近 → 变亮；非目标 → 压暗到 0.45
        const base = (0.36 + Math.sin(t * 2.4 + it.phase) * 0.16);
        const k = 1 + Math.max(0, it.glow) * 1.35;
        ring.material.opacity = Math.max(0.05, base * haloDim * haloBoost * k + Math.min(0, it.glow) * 0.3);
        // 高亮时光环染成暖色，与"可拾取"语义一致
        if (ring.material.color) {
          if (it.glow >= 0) ring.material.color.lerp(HIGHLIGHT_COLOR, Math.min(0.6, it.glow * 0.6));
          else ring.material.color.lerp(BASE_COLOR, Math.min(0.5, -it.glow));
        }
      }
    }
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
