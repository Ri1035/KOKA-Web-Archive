/**
 * fence.js — 程序化木栅栏
 *
 * 根因记录：
 * Kenney Mini Forest 的 fence.glb 名字叫 fence，实际造型是「两个鼓形木桩 + 一根弯曲横杆」
 * （尺寸 1.096 × 0.4 × 0.246），它的 UV 指向 colormap 的橙棕色块，所以渲染出来是橙红色。
 * 这与"木栅栏"的直觉完全不符：
 *   - 远看院子里散落着一堆橙红木桶，一度被当成"插了一地的木桩"；
 *   - 放大后能看出每段是「桶 + 桶 + 弧形杆」，段与段之间还带弧形连接件，
 *     但无论怎么调缩放与段距都读不出"栅栏"该有的连续横栏结构。
 * 因此弃用该 GLB，改为程序化生成真正的尖桩横栏栅栏：
 *   - 尖顶圆桩（顶端收成锥形，底部埋入土里）
 *   - 两道贯穿所有桩的横梁
 *   - 每段自带桩 + 横梁的一小截，拼起来即可连续成栏
 *
 * 几何按「一段」为单位生成（段宽可配置），段段紧贴排布 → 天然连续。
 * 顶点色烘焙三档木色，靠法线朝上程度区分明暗。
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { makeToonMaterial } from '../render/toonMaterial.js';

/** 确定性随机 */
function makeRng(seed) {
  let s = seed;
  return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
}

/** 顶点色烘焙（按法线朝上程度分档 + 轻微抖动） */
function bake(geo, color, opts = {}) {
  const { dark = 0.74, mid = 0.92, top = 1.06, jitter = 0.05 } = opts;
  const pos = geo.attributes.position;
  const nrm = geo.attributes.normal;
  const col = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const t = (nrm ? nrm.getY(i) : 0) * 0.5 + 0.5;
    const k = t < 0.45 ? dark + (t / 0.45) * (mid - dark)
      : mid + ((t - 0.45) / 0.55) * (top - mid);
    c.copy(color).multiplyScalar(k);
    const j = 1 + ((Math.sin(i * 78.233) * 43758.5453) % 1) * jitter;
    col[i * 3] = c.r * j;
    col[i * 3 + 1] = c.g * j;
    col[i * 3 + 2] = c.b * j;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return geo;
}

/**
 * 生成一段栅栏（局部坐标：X 为长度方向，底面 y=0，中心在 x=0）
 * @param {number} span 这一段的跨度（米）
 * @param {number} postH 立桩高度
 * @param {function} rng
 */
function buildFenceSegment(span, postH, rng) {
  const parts = [];
  const POST_R = 0.052;                 // 桩半径
  const RAIL_T = 0.038;                  // 横梁半厚
  const postXs = [-span / 2, span / 2];  // 每段两端各一根桩

  for (const px of postXs) {
    // 桩身：下粗上细的圆柱，底部略埋
    const post = new THREE.CylinderGeometry(POST_R * 0.86, POST_R, postH, 7);
    post.translate(px, postH / 2 - 0.04, 0);
    parts.push(post);
    // 尖顶：圆锥，藏在桩顶
    const cap = new THREE.ConeGeometry(POST_R * 0.9, POST_R * 2.1, 7);
    cap.translate(px, postH - 0.03, 0);
    parts.push(cap);
  }

  // 两道横梁，贯穿整段
  for (const ry of [postH * 0.30, postH * 0.68]) {
    const rail = new THREE.BoxGeometry(span + POST_R * 1.2, RAIL_T * 2, RAIL_T * 1.15);
    rail.translate(0, ry, 0);
    parts.push(rail);
  }

  // 一道斜撑（只在部分段加，让栅栏有变化）
  if (rng() > 0.45) {
    const brace = new THREE.BoxGeometry(Math.hypot(span, postH * 0.34), RAIL_T * 1.5, RAIL_T);
    const ang = Math.atan2(postH * 0.34, span);
    brace.rotateZ(ang);
    brace.translate(0, postH * 0.49, -RAIL_T * 0.4);
    parts.push(brace);
  }

  const merged = mergeGeometries(parts, false);
  parts.forEach((g) => g.dispose());
  merged.computeVertexNormals();
  return merged;
}

/**
 * 生成栅栏层
 * @param {object} ctx { height }
 * @param {object} opt { segmentSpan, postH, seed, rows }
 */
export function createFence(ctx, opt = {}) {
  const { height } = ctx;
  const rng = makeRng(opt.seed ?? 31415);

  const group = new THREE.Group();
  group.name = 'fence';

  const SEG = opt.segmentSpan ?? 0.82;      // 每段跨度
  const POST_H = opt.postH ?? 0.62;         // 桩高（略高于角色腰部）
  // 木色从地形调色板取（与木屋 matWoodDark 同源）；无 palette 时退回兜底色
  const palette = typeof ctx.palette === 'function' ? ctx.palette() : null;
  const WOOD = palette
    ? palette.wood[2].clone()
    : new THREE.Color(0xc09a6a);

  const mat = makeToonMaterial(0xffffff, { vertexColors: true });

  // 3 个变体（随机桩径微差），每变体一个 InstancedMesh
  const variants = [];
  for (let v = 0; v < 3; v++) {
    const g = buildFenceSegment(SEG, POST_H, rng);
    bake(g, WOOD.clone().offsetHSL(0, 0, (v - 1) * 0.03));
    variants.push(g);
  }

  const rows = opt.rows || [];
  const perRow = rows.map((r) => {
    const len = Math.hypot(r.x1 - r.x0, r.z1 - r.z0);
    return Math.max(2, Math.round(len / SEG)) + 1;
  });
  const maxCount = Math.max(1, ...perRow);

  const inst = variants.map((g) => {
    const im = new THREE.InstancedMesh(g, mat, maxCount);
    im.castShadow = true;
    im.receiveShadow = true;
    im.frustumCulled = false;
    group.add(im);
    return im;
  });

  const m4 = new THREE.Matrix4();
  const pos = new THREE.Vector3();
  const q = new THREE.Quaternion();
  const scl = new THREE.Vector3(1, 1, 1);
  const euler = new THREE.Euler();
  const counts = [0, 0, 0];
  let total = 0;

  rows.forEach((r, ri) => {
    const dx = r.x1 - r.x0, dz = r.z1 - r.z0;
    const len = Math.hypot(dx, dz);
    const n = perRow[ri];
    const step = len / (n - 1);
    const ry = Math.atan2(dx, dz);          // 局部 +X 对齐这一行的走向
    for (let i = 0; i < n; i++) {
      const t = (i * step) / len;
      const x = r.x0 + dx * t;
      const z = r.z0 + dz * t;
      // 沿走向做 ±2.5° 的轻微摇摆，避免像塑料尺一样笔直
      const jitterRot = (rng() - 0.5) * 0.09;
      const h = height(x, z);
      pos.set(x, h - 0.03, z);
      euler.set(0, ry + jitterRot, 0);
      q.setFromEuler(euler);
      m4.compose(pos, q, scl);
      const vi = Math.floor(rng() * variants.length);
      inst[vi].setMatrixAt(counts[vi], m4);
      counts[vi]++;
      total++;
    }
  });

  for (let v = 0; v < inst.length; v++) {
    inst[v].count = counts[v];
    inst[v].instanceMatrix.needsUpdate = true;
  }

  return {
    group,
    stats: { segments: total, span: SEG, postH: POST_H },
    update() { /* 静态散布 */ },
  };
}