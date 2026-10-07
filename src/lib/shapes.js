/**
 * shapes.js — 程序化几何库（C8）
 *
 * 为什么要抽这个库：这轮修bug 时新增了 rocks.js / fence.js，
 * 又在 collectibles.js 里重建了四种采集物 —— 里面散落着大量可复用的代码：
 *   - `bakeVertexColor()` 在 rocks.js 与 fence.js 各写了一份（参数还不一样）
 *   - 三个"多面体扰动让形状不规则"的循环重复了三遍
 *   - 采集物与岩石都在做「归一化到底面 y=0 + 缩放到目标高度」
 *
 * 收敛到这里，后续加新道具时直接组合，不用再抄一遍。
 *
 * 约定：
 *   - 所有 `build*` 返回的几何都以 **底面 y=0、水平居中** 为准（可直接落到地形上）
 *   - 所有几何都调用 `computeVertexNormals()`（平滑着色）
 *   - 顶点色烘焙统一走 `bakeVertexColor()`
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/* ============================ 通用工具 ============================ */

/** 确定性随机 */
export function makeRng(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
}

/**
 * 顶点色烘焙：按法线朝上程度分档，模拟手绘的明暗过渡。
 * @param {THREE.BufferGeometry} geo
 * @param {THREE.Color|number} base 基色
 * @param {object} opt dark/mid/top 三档倍率，jitter 逐顶点扰动幅度
 */
export function bakeVertexColor(geo, base, opt = {}) {
  const { dark = 0.72, mid = 0.9, top = 1.08, jitter = 0.06 } = opt;
  const color = base instanceof THREE.Color ? base : new THREE.Color(base);
  const pos = geo.attributes.position;
  const nrm = geo.attributes.normal;
  const arr = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const t = (nrm ? nrm.getY(i) : 0) * 0.5 + 0.5;
    const k = t < 0.45 ? dark + (t / 0.45) * (mid - dark)
      : mid + ((t - 0.45) / 0.55) * (top - mid);
    c.copy(color).multiplyScalar(k);
    const j = 1 + ((Math.sin(i * 78.233) * 43758.5453) % 1) * jitter;
    arr[i * 3] = c.r * j;
    arr[i * 3 + 1] = c.g * j;
    arr[i * 3 + 2] = c.b * j;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  return geo;
}

/** 归一化：底面移到 y=0、水平居中，并返回原始高度 */
export function groundIt(geo) {
  geo.computeBoundingBox();
  const bb = geo.boundingBox;
  const rawHeight = Math.max(1e-4, bb.max.y - bb.min.y);
  geo.translate(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2);
  geo.computeBoundingBox();
  return rawHeight;
}

/** 求「缩放到目标高度」的系数 */
export function scaleToHeight(geoOrRawHeight, targetHeight, rawHeight = null) {
  const raw = typeof geoOrRawHeight === 'number' ? geoOrRawHeight : rawHeight;
  return targetHeight / Math.max(1e-4, raw);
}

/**
 * 给几何做「逐顶点随机扰动」—— 这是低模看起来自然的关键。
 * 规则：顶点的每个坐标按其方向做 ±amount 的随机偏移，然后重算法线。
 * @param {THREE.BufferGeometry} geo
 * @param {number} amount 扰动幅度（相对几何尺寸的比例）
 * @param {function} rng
 */
export function jitterVertices(geo, amount, rng) {
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const k = 1 + (rng() - 0.5) * 2 * amount;
    pos.setXYZ(i, pos.getX(i) * k, pos.getY(i) * k, pos.getZ(i) * k);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/** 合并一组几何（会自动 dispose 输入） */
export function mergeAndDispose(geos) {
  if (geos.length === 1) return geos[0];
  const merged = mergeGeometries(geos, false);
  geos.forEach((g) => g.dispose());
  merged.computeVertexNormals();
  return merged;
}

/* ============================ 岩石 ============================ */

/** 圆润扁石：大扁球压扁 + 顶部略收 */
export function buildBoulder(rng, detail = 2) {
  const g = new THREE.IcosahedronGeometry(1, detail);
  jitterVertices(g, 0.15, rng);
  g.scale(1.25, 0.62, 1.15);
  g.computeVertexNormals();
  return groundIt(g) > 0 ? g : g;
}

/** 竖立尖石：拉高的多面体，顶端收窄 */
export function buildMonolith(rng, sides = 6) {
  const g = new THREE.CylinderGeometry(0.42, 1.0, 1, sides, 3);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const t = pos.getY(i) + 0.5;                    // 0~1
    const n = 0.86 + rng() * 0.26;
    const taper = 1 - Math.pow(t, 1.6) * 0.45;
    pos.setXYZ(i, pos.getX(i) * n * taper, pos.getY(i) + 0.5, pos.getZ(i) * n * taper);
  }
  pos.needsUpdate = true;
  g.computeVertexNormals();
  return groundIt(g) > 0 ? g : g;
}

/** 碎石堆：3~5 块大小不一的小石头叠在一起 */
export function buildPebblePile(rng) {
  const parts = [];
  const n = 3 + Math.floor(rng() * 3);
  for (let i = 0; i < n; i++) {
    const s = 0.34 + rng() * 0.3;
    const g = new THREE.IcosahedronGeometry(s, 1);
    g.scale(1 + rng() * 0.4, 0.7 + rng() * 0.4, 1 + rng() * 0.4);
    g.rotateY(rng() * Math.PI * 2);
    g.rotateX((rng() - 0.5) * 0.5);
    g.translate((rng() - 0.5) * 0.55, s * 0.55 + i * s * 0.42, (rng() - 0.5) * 0.55);
    parts.push(g);
  }
  return mergeAndDispose(parts);
}

/* ============================ 栅栏 ============================ */

/**
 * 一段尖桩横栏栅栏（局部坐标：X 为长度方向，底面 y=0，中心在 x=0）
 * @param {number} span  段跨度
 * @param {number} postH 立桩高度
 * @param {function} rng
 */
export function buildFenceSegment(span, postH, rng) {
  const parts = [];
  const POST_R = 0.052;
  const RAIL_T = 0.038;

  for (const px of [-span / 2, span / 2]) {
    const post = new THREE.CylinderGeometry(POST_R * 0.86, POST_R, postH, 7);
    post.translate(px, postH / 2 - 0.04, 0);
    parts.push(post);
    const cap = new THREE.ConeGeometry(POST_R * 0.9, POST_R * 2.1, 7);
    cap.translate(px, postH - 0.03, 0);
    parts.push(cap);
  }
  for (const ry of [postH * 0.30, postH * 0.68]) {
    const rail = new THREE.BoxGeometry(span + POST_R * 1.2, RAIL_T * 2, RAIL_T * 1.15);
    rail.translate(0, ry, 0);
    parts.push(rail);
  }
  // 斜撑（部分段才有，让栅栏有变化）
  if (rng() > 0.45) {
    const brace = new THREE.BoxGeometry(Math.hypot(span, postH * 0.34), RAIL_T * 1.5, RAIL_T);
    brace.rotateZ(Math.atan2(postH * 0.34, span));
    brace.translate(0, postH * 0.49, -RAIL_T * 0.4);
    parts.push(brace);
  }
  return mergeAndDispose(parts);
}

/* ============================ 采集物 ============================ */

/**
 * 蘑菇：伞盖 + 菌褶 + 中空柄，三段比例按真实几何给
 * @returns {Array<{g: BufferGeometry, part: 'stem'|'gills'|'cap'}>}
 */
export function buildMushroomParts(detail = 1) {
  const D = detail;
  const stem = new THREE.CylinderGeometry(0.042, 0.062, 0.30, 8, 1, false);
  stem.translate(0, 0.15, 0);

  const gills = new THREE.SphereGeometry(0.115, 10 + D * 2, 5 + D, 0, Math.PI * 2, Math.PI * 0.52, Math.PI * 0.48);
  gills.scale(1, 0.42, 1);
  gills.translate(0, 0.298, 0);

  const cap = new THREE.SphereGeometry(0.132, 12 + D * 2, 7 + D, 0, Math.PI * 2, 0, Math.PI * 0.56);
  cap.scale(1, 0.78, 1);
  cap.translate(0, 0.302, 0);

  return [
    { g: stem, part: 'stem' },
    { g: gills, part: 'gills' },
    { g: cap, part: 'cap' },
  ];
}

/**
 * 柴捆：三根原木并排 + 两道绑绳，卧放在地面上（底面 y=0）
 * @returns {Array<{g: BufferGeometry, part: 'wood'|'cut'|'rope'}>}
 */
export function buildWoodBundleParts() {
  const parts = [];
  const RAD = 0.058;
  const LEN = 0.40;

  for (let i = 0; i < 3; i++) {
    const log = new THREE.CylinderGeometry(RAD, RAD * 0.94, LEN, 7);
    log.rotateZ(Math.PI / 2);
    log.translate(0, RAD, (i - 1) * (RAD * 1.85));
    parts.push({ g: log, part: 'wood' });
    // 两端截面（浅色木心）
    for (const s of [-1, 1]) {
      const cut = new THREE.CircleGeometry(RAD * 0.92, 7);
      cut.rotateY(s * Math.PI / 2);
      cut.translate(s * LEN * 0.5 * 0.995, RAD, (i - 1) * (RAD * 1.85));
      parts.push({ g: cut, part: 'cut' });
    }
  }
  // 捆绳
  for (const x of [-LEN * 0.22, LEN * 0.22]) {
    const rope = new THREE.TorusGeometry(RAD * 2.05, 0.013, 5, 12);
    rope.rotateY(Math.PI / 2);
    rope.translate(x, RAD * 1.05, 0);
    parts.push({ g: rope, part: 'rope' });
  }
  return parts;
}

/**
 * 野花：细茎 + 两片小叶 + 花萼 + 花心 + 5 片花瓣
 * @param {number} scale 整体放大
 * @returns {Array<{g: BufferGeometry, part: 'stem'|'core'|'petal'}>}
 */
export function buildFlowerParts(scale = 1) {
  const parts = [];
  const S = scale;

  const stem = new THREE.CylinderGeometry(0.016, 0.024, 0.40, 5, 2);
  stem.translate(0, 0.20, 0);
  parts.push({ g: stem, part: 'stem' });

  for (const s of [-1, 1]) {
    const leaf = new THREE.SphereGeometry(0.055, 6, 4);
    leaf.scale(0.35, 0.22, 1.6);
    leaf.rotateZ(s * 0.6);
    leaf.translate(s * 0.06, 0.17, 0);
    parts.push({ g: leaf, part: 'stem' });
  }

  const calyx = new THREE.CylinderGeometry(0.03, 0.014, 0.06, 6);
  calyx.translate(0, 0.42, 0);
  parts.push({ g: calyx, part: 'stem' });

  const core = new THREE.SphereGeometry(0.042, 8, 6);
  core.scale(1, 0.7, 1);
  core.translate(0, 0.455, 0);
  parts.push({ g: core, part: 'core' });

  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const p = new THREE.SphereGeometry(0.072, 8, 5, 0, Math.PI * 2, 0, Math.PI * 0.5);
    p.scale(1, 0.32, 0.6);
    p.rotateX(Math.PI / 2);
    p.rotateZ(Math.PI * 0.24);
    p.translate(Math.cos(a) * 0.082, 0.45, Math.sin(a) * 0.082);
    parts.push({ g: p, part: 'petal' });
  }

  if (S !== 1) for (const p of parts) p.g.scale(S, S, S);
  return parts;
}

/**
 * 采集石：圆润卵石 + 两颗伴生小石
 * @returns {Array<{g: BufferGeometry, part: 'stone'|'stone2'}>}
 */
export function buildPebbleParts() {
  const parts = [];
  const g = new THREE.IcosahedronGeometry(0.16, 1);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const n = 0.84 + ((i * 2654435761) % 100) / 100 * 0.26;
    pos.setXYZ(i, pos.getX(i) * n * 1.2, pos.getY(i) * n * 0.78, pos.getZ(i) * n * 1.1);
  }
  g.computeVertexNormals();
  g.translate(0, 0.12, 0);
  parts.push({ g, part: 'stone' });

  for (const [dx, dz, s] of [[0.16, 0.1, 0.6], [-0.13, -0.08, 0.45]]) {
    const s2 = new THREE.IcosahedronGeometry(0.16 * s, 1);
    s2.scale(1.2, 0.8, 1.1);
    s2.translate(dx, 0.16 * s * 0.8, dz);
    parts.push({ g: s2, part: 'stone2' });
  }
  return parts;
}

/* ============================ 组合工具 ============================ */

/**
 * 把「几何 + 材质」列表按材质分组，每个材质合并成一个网格。
 * 用途：采集物/道具都是「同材质合并 → 少 draw call」。
 * @param {Array<{g: BufferGeometry, m: THREE.Material}>} entries
 * @returns {THREE.Group}
 */
export function assembleByMaterial(entries) {
  const byMat = new Map();
  for (const e of entries) {
    if (!byMat.has(e.m)) byMat.set(e.m, []);
    byMat.get(e.m).push(e.g);
  }
  const group = new THREE.Group();
  for (const [mat, geos] of byMat) {
    const geo = mergeAndDispose(geos);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }
  return group;
}

/**
 * 为一个「多部件几何列表」快速建 InstancedMesh 组。
 * @param {Array<{g, part}>} parts
 * @param {object} matByPart { part: material } —— 同 part 的几何会合并成一个 InstancedMesh
 * @param {number} count 每个 InstancedMesh 的容量
 */
export function instanceByPart(parts, matByPart, count) {
  const byPart = new Map();
  for (const p of parts) {
    if (!matByPart[p.part]) continue;
    if (!byPart.has(p.part)) byPart.set(p.part, []);
    byPart.get(p.part).push(p.g);
  }
  const out = [];
  for (const [part, geos] of byPart) {
    const geo = mergeAndDispose(geos);
    const im = new THREE.InstancedMesh(geo, matByPart[part], count);
    im.castShadow = true;
    im.receiveShadow = true;
    im.frustumCulled = false;
    out.push({ part, inst: im });
  }
  return out;
}
