/**
 * reuse.js — 复用外部 CC0 低模素材（Kenney Mini Forest）
 *
 * 素材来源：https://kenney.nl/assets/mini-forest —— 许可 CC0（公共领域，可商用、免署名），
 * 随包 LICENSE 已复制到 public/models/LICENSE-Kenney-CC0.txt。
 * 已下载并随仓库分发的模型：树 ×2 / 岩石 ×2 / 石堆 / 草叶 / 木栅栏 / 小木桥 / 泥土斑块 / 草皮斑块，
 * 共 271 KB（10 个 GLB + 一张手绘色板 colormap.png），全部为低模（108~372 三角面）。
 *
 * 接入方式（保证风格统一 + 性能）：
 *   1) GLTFLoader 载入 → 取网格几何
 *   2) 材质替换为项目自己的 NPR 卡通材质（保留原色板贴图与颜色）→ 与程序化部分同款着色
 *   3) 每种模型建一个 InstancedMesh（1 个 draw call），并挂一个实例化描边（浅棕手绘线）
 *   4) 按地形高度、河道距离、木屋与小路避让做散布
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { makeToonMaterial } from '../render/toonMaterial.js';
import { getOutlineMaterial } from '../render/outline.js';

/** 需要载入的模型定义：outline 为描边宽度，olColor 为描边颜色 */
const MODELS = {
  tree: { file: 'tree.glb', outline: 0.022 },
  treeHigh: { file: 'tree-high.glb', outline: 0.022 },
  rocksLow: { file: 'rocks-low.glb', outline: 0.02 },
  rocksHigh: { file: 'rocks-high.glb', outline: 0.02 },
  stones: { file: 'stones.glb', outline: 0.016 },
  plant: { file: 'plant.glb', outline: 0.014 },
  fence: { file: 'fence.glb', outline: 0.018 },
  bridge: { file: 'bridge.glb', outline: 0.02 },
  patchDirt: { file: 'patch-dirt.glb', outline: 0 },
  patchGrass: { file: 'patch-grass.glb', outline: 0 },
};

/** 预载全部 GLB（异步并行） */
export async function loadReusableModels(baseUrl = './models/') {
  const loader = new GLTFLoader();
  const entries = await Promise.all(
    Object.entries(MODELS).map(async ([key, cfg]) => {
      const gltf = await loader.loadAsync(baseUrl + cfg.file);
      let src = null;
      gltf.scene.traverse((o) => { if (!src && o.isMesh) src = o; });
      if (!src) throw new Error('模型里没有网格: ' + cfg.file);

      const geo = src.geometry;
      geo.computeBoundingBox();
      const bb = geo.boundingBox.clone();
      // 统一到「底面在 y=0、水平居中」的局部坐标，方便直接落到地形上
      geo.translate(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2);
      geo.computeBoundingBox();
      geo.computeBoundingSphere();

      const mat = src.material;
      const texture = mat.map || null;
      if (texture) {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 8;
      }
      return [key, {
        key,
        geometry: geo,
        texture,
        color: mat.color ? mat.color.clone() : new THREE.Color(0xffffff),
        cfg,
        size: new THREE.Vector3().subVectors(bb.max, bb.min),
      }];
    }),
  );
  return Object.fromEntries(entries);
}

/** 确定性随机 */
function makeRng(seed = 77) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

/**
 * 生成复用素材层（含散布）
 * @param {object} models loadReusableModels() 的结果
 * @param {object} ctx { height, distToRiver, waterHeight, riverCurve, cabin:{x,z,r}, bridgeT }
 */
export function createReusableLayer(models, ctx) {
  const group = new THREE.Group();
  group.name = 'reuse';
  const rng = makeRng(20261106);

  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const pos = new THREE.Vector3();
  const scl = new THREE.Vector3();
  const euler = new THREE.Euler();

  /** 构建一个模型的实例组（InstancedMesh + 实例化描边） */
  function makeInstanced(modelKey, count, materialFactory) {
    const m = models[modelKey];
    const mat = materialFactory(m);
    const inst = new THREE.InstancedMesh(m.geometry, mat, count);
    inst.castShadow = modelKey !== 'patchDirt' && modelKey !== 'patchGrass';
    inst.receiveShadow = true;
    inst.frustumCulled = false;
    inst.instanceMatrix.setUsage(THREE.StaticDrawUsage);
    group.add(inst);

    let outlineInst = null;
    if (m.cfg.outline > 0) {
      outlineInst = new THREE.InstancedMesh(m.geometry, getOutlineMaterial({
        width: m.cfg.outline, color: 0xbb9a80, jitter: 0.32, boil: 0.2,
      }), count);
      outlineInst.renderOrder = -1;
      outlineInst.frustumCulled = false;
      outlineInst.castShadow = false;
      outlineInst.receiveShadow = false;
      group.add(outlineInst);
    }
    let n = 0;
    return {
      add(px, py, pz, ry, s, tilt = 0) {
        if (n >= count) return false;
        pos.set(px, py, pz);
        euler.set(tilt * (rng() - 0.5), ry, tilt * (rng() - 0.5));
        q.setFromEuler(euler);
        scl.set(s * (0.94 + rng() * 0.12), s, s * (0.94 + rng() * 0.12));
        m4.compose(pos, q, scl);
        inst.setMatrixAt(n, m4);
        if (outlineInst) outlineInst.setMatrixAt(n, m4);
        n++;
        return true;
      },
      finish() {
        inst.count = n;
        inst.instanceMatrix.needsUpdate = true;
        if (outlineInst) {
          outlineInst.count = n;
          outlineInst.instanceMatrix.needsUpdate = true;
        }
      },
      get placed() { return n; },
    };
  }

  /** 通用避让：离河道/木屋/小路太近就跳过 */
  const CABIN = ctx.cabin || { x: -4.6, z: -7.6, r: 7.5 };
  function pickSpot(minRiver, tries = 26, range = 30, maxRiver = 999) {
    for (let i = 0; i < tries; i++) {
      const x = (rng() * 2 - 1) * range;
      const z = (rng() * 2 - 1) * range;
      const d = ctx.distToRiver(x, z);
      if (d < minRiver || d > maxRiver) continue;
      const dx = x - CABIN.x, dz = z - CABIN.z;
      if (dx * dx + dz * dz < CABIN.r * CABIN.r) continue;
      return { x, z, y: ctx.height(x, z), d };
    }
    return null;
  }

  const stats = {};

  /* ---------------- 树木 ---------------- */
  for (const key of ['tree', 'treeHigh']) {
    const layer = makeInstanced(key, 20, (m) => makeToonMaterial(0xffffff, { map: m.texture, color: m.color }));
    for (let i = 0; i < 20; i++) {
      const s = pickSpot(6.5, 26, 30);
      if (!s) continue;
      layer.add(s.x, s.y - 0.12, s.z, rng() * Math.PI * 2, 1.35 + rng() * 0.85);
    }
    layer.finish();
    stats[key] = layer.placed;
  }

  /* ---------------- 岩石 / 石堆（河岸带状分布） ---------------- */
  const ROCK_SCALE = { rocksLow: [0.30, 0.46], rocksHigh: [0.30, 0.46], stones: [0.40, 0.68] };
  for (const [key, lo, hi] of [['rocksLow', 2.6, 8.0], ['rocksHigh', 2.6, 8.0], ['stones', 3.0, 9.0]]) {
    const layer = makeInstanced(key, 15, (m) => makeToonMaterial(0xffffff, { map: m.texture, color: m.color }));
    const [s0, s1] = ROCK_SCALE[key];
    for (let i = 0; i < 15; i++) {
      const s = pickSpot(lo, 30, 26, hi);
      if (!s) continue;
      layer.add(s.x, s.y - 0.04, s.z, rng() * Math.PI * 2, s0 + rng() * (s1 - s0), 0.14);
    }
    layer.finish();
    stats[key] = layer.placed;
  }

  /* ---------------- 草叶点缀 ---------------- */
  {
    const layer = makeInstanced('plant', 40, (m) => makeToonMaterial(0xffffff, { map: m.texture, color: m.color, side: THREE.DoubleSide }));
    for (let i = 0; i < 40; i++) {
      const s = pickSpot(2.4, 26, 26);
      if (!s) continue;
      layer.add(s.x, s.y - 0.02, s.z, rng() * Math.PI * 2, 0.5 + rng() * 0.45);
    }
    layer.finish();
    stats.plant = layer.placed;
  }

  /* ---------------- 木栅栏：木屋前院 L 形围栏 ---------------- */
  {
    const postCount = 26;
    const layer = makeInstanced('fence', postCount, (m) => makeToonMaterial(0xffffff, { map: m.texture, color: m.color }));
    // 以木屋为参考，围出前院（两条边）
    const bx = CABIN.x, bz = CABIN.z;
    const seg = 1.35;
    const rows = [
      { x0: bx - 6.2, z0: bz + 6.4, x1: bx + 6.2, z1: bz + 6.4 },   // 前边
      { x0: bx + 6.2, z0: bz + 6.4, x1: bx + 6.2, z1: bz - 1.2 },   // 右边
    ];
    for (const r of rows) {
      const dx = r.x1 - r.x0, dz = r.z1 - r.z0;
      const len = Math.hypot(dx, dz);
      const n = Math.max(2, Math.round(len / seg));
      const ry = Math.atan2(dx, dz);
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const x = r.x0 + dx * t, z = r.z0 + dz * t;
        layer.add(x, ctx.height(x, z) - 0.05, z, ry, 1.0);
      }
    }
    layer.finish();
    stats.fence = layer.placed;
  }

  /* ---------------- 小木桥：架在小河上，朝向与河流切线一致 ---------------- */
  {
    const t = ctx.bridgeT ?? 0.63;
    const p = ctx.riverCurve.getPointAt(t);
    const tan = ctx.riverCurve.getTangentAt(t);
    const ry = Math.atan2(tan.x, tan.z);          // 桥的走向与河流一致
    const layer = makeInstanced('bridge', 1, (m) => makeToonMaterial(0xffffff, { map: m.texture, color: m.color }));
    const waterY = ctx.waterHeight(p.x, p.z);
    layer.add(p.x, waterY + 0.72, p.z, ry + Math.PI / 2, 1.75);
    layer.finish();
    stats.bridge = layer.placed;
    ctx.bridgePos = new THREE.Vector3(p.x, waterY + 0.55, p.z);
  }

  /* ---------------- 泥土小路：从桥头通向木屋门口 ---------------- */
  {
    const path = [];
    const from = ctx.bridgePos || new THREE.Vector3();
    const to = new THREE.Vector3(CABIN.x, 0, CABIN.z);
    // 用二次贝塞尔生成一条微弯的小路
    const mid = new THREE.Vector3().addVectors(from, to).multiplyScalar(0.5);
    mid.x += 3.2; mid.z -= 2.4;
    const curve = new THREE.QuadraticBezierCurve3(from.clone(), mid, to.clone());
    const N = 16;
    const layer = makeInstanced('patchDirt', N + 10, (m) => makeToonMaterial(0xffffff, { map: m.texture, color: new THREE.Color(0xd9c6a6) }));
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const p = curve.getPointAt(t);
      const tn = curve.getTangentAt(t);
      path.push({ x: p.x, z: p.z });
      layer.add(p.x, ctx.height(p.x, p.z) + 0.02, p.z, Math.atan2(tn.x, tn.z), 0.9 + rng() * 0.25);
    }
    // 木屋门前的一小块空地
    for (let i = 0; i < 8; i++) {
      const a = rng() * Math.PI * 2, r = 1.2 + rng() * 2.6;
      const x = CABIN.x + Math.cos(a) * r, z = CABIN.z + Math.sin(a) * r;
      layer.add(x, ctx.height(x, z) + 0.02, z, rng() * Math.PI, 0.85 + rng() * 0.3);
    }
    layer.finish();
    stats.path = layer.placed;
    ctx.pathPoints = path;
  }

  /* ---------------- 草皮斑块：打散地面色块，减少单调 ---------------- */
  {
    const layer = makeInstanced('patchGrass', 26, (m) => makeToonMaterial(0xffffff, { map: m.texture, color: new THREE.Color(0xdfeccd) }));
    for (let i = 0; i < 26; i++) {
      const s = pickSpot(3.4, 20, 26);
      if (!s) continue;
      layer.add(s.x, ctx.height(s.x, s.z) + 0.015, s.z, rng() * Math.PI * 2, 0.9 + rng() * 0.5);
    }
    layer.finish();
    stats.patchGrass = layer.placed;
  }

  return {
    group,
    stats,
    update() { /* 静态散布，无需逐帧更新 */ },
  };
}
