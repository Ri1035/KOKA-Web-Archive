/**
 * rocks.js — 程序化岩石 / 石堆
 *
 * 根因记录（这轮排查最花时间的一处）：
 * 复用 Kenney Mini Forest 的 rocks-low / rocks-high / stones 三个 GLB 时出现两个问题：
 *   1) **贴图色与物体不符**：colormap.png 是一张"多模型共用的调色板"，UV 直接指向色块。
 *      stones.glb 的 UV 落在 (0.969, 0.86) 处，采样出来是 #d47f59 —— **橙红色**，
 *      所以"石块"渲染出来是一堆红三角；rocks-*.glb 落在 #7d7b98 —— **紫蓝灰**，
 *      所以"岩石"渲染出来是一排紫碑。命名与画面完全对不上。
 *   2) **造型是立方体**：rocks-high 的原始造型接近一个方块堆，放大到 0.75~1.25 后
 *      更像"纪念碑"，不像河岸卵石。
 * 修复：不再复用这三个 GLB，改为程序化生成三种岩石 —— 圆润扁石 / 竖立尖石 / 碎石堆。
 * 好处：形状可控（不会出现立方体）、颜色自定（与场景暖调统一）、
 *      顶点色直接烘进几何，单一材质即可，画质与观感都上一档。
 *
 * 顶点色方案：三档灰褐（暗部/中间/亮部）按法线朝上程度烘焙，
 * 配合三渲二材质的分级光照，得到干净的手绘岩石质感。
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { makeToonMaterial } from '../render/toonMaterial.js';

/** 确定性随机 */
function makeRng(seed) {
  let s = seed;
  return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
}

/** 把颜色烘进顶点色（按法线朝上程度分三档） */
function bakeVertexColor(geo, base, opts = {}) {
  const { darkMul = 0.72, midMul = 0.9, topMul = 1.08, jitter = 0.06 } = opts;
  const pos = geo.attributes.position;
  const nrm = geo.attributes.normal;
  const col = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const ny = nrm ? nrm.getY(i) : 0;
    // -1 ~ 1 → 0 ~ 1
    const t = ny * 0.5 + 0.5;
    const k = t < 0.45 ? darkMul + (t / 0.45) * (midMul - darkMul)
      : midMul + ((t - 0.45) / 0.55) * (topMul - midMul);
    c.copy(base).multiplyScalar(k);
    // 轻微逐顶点抖动，避免完全均匀的死板
    const j = 1 + (Math.sin(i * 12.9898) * 43758.5453 % 1) * jitter;
    col[i * 3] = c.r * j;
    col[i * 3 + 1] = c.g * j;
    col[i * 3 + 2] = c.b * j;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return geo;
}

/**
 * 圆润扁石：大扁球压扁 + 顶部略收，顶面朝上面积大 → 视觉上是"河边大石头"
 */
function buildBoulder(rng) {
  const g = new THREE.IcosahedronGeometry(1, 2);   // detail 2 → 圆润
  const pos = g.attributes.position;
  // 逐顶点扰动 + 压扁，得到不规则但圆润的卵石
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const n = 0.82 + rng() * 0.3;
    pos.setXYZ(i, x * n * 1.25, y * n * 0.62, z * n * 1.15);
  }
  g.computeVertexNormals();
  return g;
}

/**
 * 竖立尖石：拉高的多面体，顶端收窄 → 视觉上是"河岸露头的大石"
 */
function buildMonolith(rng) {
  const g = new THREE.CylinderGeometry(0.42, 1.0, 1, 6, 3);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const t = (y + 0.5);                        // 0~1
    const n = 0.86 + rng() * 0.26;
    // 上窄下宽，并把底部略收（像被土埋住）
    const taper = 1 - Math.pow(t, 1.6) * 0.45;
    pos.setXYZ(i, pos.getX(i) * n * taper, y + 0.5, pos.getZ(i) * n * taper);
  }
  g.computeVertexNormals();
  return g;
}

/**
 * 碎石堆：3~5 块大小不一的小石头叠在一起
 */
function buildPile(rng) {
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
  const merged = mergeGeometries(parts, false);
  parts.forEach((g) => g.dispose());
  merged.computeVertexNormals();
  return merged;
}

/**
 * 生成岩石层
 * @param {object} ctx { height, distToRiver }
 * @param {object} opt { count, seed }
 */
export function createRocks(ctx, opt = {}) {
  const { height, distToRiver } = ctx;
  const rng = makeRng(opt.seed ?? 53021);

  const group = new THREE.Group();
  group.name = 'rocks';

  // 配色从地形派生：terrain.palette().rock 是"河岸泥沙 → 压暗去饱和"得到的三档，
  // 与terrain 顶点色里的 cBank 同源，因此岩石落在地面上不会出色块断层。
  // 若 ctx 没提供 palette（例如被单独复用），退回本模块的兜底色。
  const palette = typeof ctx.palette === 'function' ? ctx.palette() : null;
  const baseColors = palette
    ? palette.rock
    : [0xa9a396, 0xb8b0a2, 0x9e988c].map((c) => new THREE.Color(c));

  const kinds = [
    { name: 'boulder', build: buildBoulder, target: [0.34, 0.68], count: 13 },
    { name: 'monolith', build: buildMonolith, target: [0.55, 1.05], count: 8 },
    { name: 'pile', build: buildPile, target: [0.30, 0.55], count: 12 },
  ];

  const mat = makeToonMaterial(0xffffff, { vertexColors: true });
  const stats = {};

  for (const kind of kinds) {
    // 几何池：预生成 5 个变体，随机挑一个复用 → 保持低面数又有变化
    const variants = [];
    for (let v = 0; v < 5; v++) {
      const g = kind.build(rng);
      bakeVertexColor(g, baseColors[v % baseColors.length]);
      // 归一化到「底面 y=0」，并记录原始高度
      g.computeBoundingBox();
      const bb = g.boundingBox;
      const rawH = Math.max(1e-4, bb.max.y - bb.min.y);
      g.translate(0, -bb.min.y, 0);
      variants.push({ geo: g, rawH });
    }

    const inst = [];
    // 每种岩石生成 5 个变体，每变体一个 InstancedMesh —— 同一几何才能共享 draw call，
    // 不同变体必须各自持有（InstancedMesh 的 geometry 是唯一的）。
    for (let v = 0; v < variants.length; v++) {
      const im = new THREE.InstancedMesh(variants[v].geo, mat, kind.count);
      im.castShadow = true;
      im.receiveShadow = true;
      im.frustumCulled = false;
      group.add(im);
      inst.push(im);
    }

    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const pos = new THREE.Vector3();
    const scl = new THREE.Vector3();
    const euler = new THREE.Euler();

    // 每个变体的放置数
    const counts = new Array(variants.length).fill(0);
    let n = 0;
    for (let i = 0; i < kind.count; i++) {
      // 沿河岸分布：离河道 2.4 ~ 8.5
      let chosen = null;
      for (let k = 0; k < 30; k++) {
        const x = (rng() * 2 - 1) * 28;
        const z = (rng() * 2 - 1) * 28;
        const d = distToRiver(x, z);
        if (d > 2.4 && d < 8.5) { chosen = { x, z }; break; }
      }
      if (!chosen) continue;
      const vi = Math.floor(rng() * variants.length);
      const v = variants[vi];
      const targetH = kind.target[0] + rng() * (kind.target[1] - kind.target[0]);
      const s = targetH / v.rawH;
      pos.set(chosen.x, height(chosen.x, chosen.z) - 0.03, chosen.z);
      // 轻微倾斜，避免每块都端端正正
      euler.set((rng() - 0.5) * 0.18, rng() * Math.PI * 2, (rng() - 0.5) * 0.18);
      q.setFromEuler(euler);
      scl.set(s, s, s);
      m4.compose(pos, q, scl);
      inst[vi].setMatrixAt(counts[vi], m4);
      counts[vi]++;
      n++;
    }
    for (let v = 0; v < inst.length; v++) {
      inst[v].count = counts[v];
      inst[v].instanceMatrix.needsUpdate = true;
    }
    stats[kind.name] = n;
  }

  return {
    group,
    stats,
    update() { /* 静态散布，无需逐帧更新 */ },
  };
}