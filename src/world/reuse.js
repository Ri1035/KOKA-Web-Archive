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

/** 需要载入的模型定义 */
const MODELS = {
  tree: { file: 'tree.glb', outline: 0.022 },
  treeHigh: { file: 'tree-high.glb', outline: 0.022 },
  plant: { file: 'plant.glb', outline: 0.014 },
  bridge: { file: 'bridge.glb', outline: 0.02 },
  patchDirt: { file: 'patch-dirt.glb', outline: 0 },
  patchGrass: { file: 'patch-grass.glb', outline: 0 },
};
// 已弃用的 GLB（各有具体根因，详见对应新模块的注释）：
//   rocks-low / rocks-high / stones → src/world/rocks.js（UV 指向紫蓝/橙红色块 → 紫碑与红三角）
//   fence                              → src/world/fence.js（造型是木桶不是栅栏）

/**
 * 各模型「成品高度」（单位，与木屋 5.5 单位高的体量相称）。
 *
 * 根因记录：此前「高/矮」两种树与「高/矮」两种岩石共用同一套缩放公式，
 * 导致 rocks-high（真实高 1.0）与 rocks-low（0.523）渲染出来一样高，
 * 命名与画面不符。这里改为按「目标成品高度 ÷ 模型原始高度」反推缩放，
 * 让名字、比例、观感三者一致。
 *
 * 原始高度取自 public/models/*.glb 的 POSITION accessor：
 *   tree 1.684 / treeHigh 2.284 / plant 0.192 / bridge 0.473
 *
 * rocks* / stones / fence 已从复用列表移除 → 见 rocks.js / fence.js（程序化生成）
 */
const TARGET_SIZE = {
  tree: [1.55, 2.55],       // 普通树 1.55~2.55 高
  treeHigh: [2.3, 3.6],     // 高树明显更高（矮树的 1.4~1.6 倍）
  plant: [0.30, 0.52],      // 草丛点缀
  bridge: null,             // 桥单独算
  patchDirt: null,
  patchGrass: null,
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
      // 根因记录：Kenney 这批 GLB 的 pbrMetallicRoughness.baseColorFactor **是 undefined**，
      // GLTFLoader 会把 material.color 填成默认的黑 (0,0,0)。直接拿它去做
      // `makeToonMaterial(color)` 会让「贴图 × 黑色 = 全黑」，岩石/石堆一度全渲染成黑方块。
      // 这里判断：贴图存在且原色为黑 → 一律回退到白色（由贴图决定颜色）。
      let baseColor = mat.color ? mat.color.clone() : new THREE.Color(0xffffff);
      if (baseColor.r + baseColor.g + baseColor.b < 0.02) {
        baseColor = new THREE.Color(0xffffff);
      }
      return [key, {
        key,
        geometry: geo,
        texture,
        color: baseColor,
        cfg,
        size: new THREE.Vector3().subVectors(bb.max, bb.min),
        rawHeight: Math.max(1e-4, bb.max.y - bb.min.y),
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
    let uniform = false;          // true = 严格等比（连续构件用，见下）
    return {
      /**
       * 放一个实例
       * @param {number} s 缩放
       * @param {number} tilt 倾斜扰动（0 = 保持直立）
       * @param {number} jitter 尺寸随机幅度（默认 ±6%；连续构件必须传 0）
       */
      add(px, py, pz, ry, s, tilt = 0, jitter = 0.06) {
        if (n >= count) return false;
        pos.set(px, py, pz);
        euler.set(tilt * (rng() - 0.5), ry, tilt * (rng() - 0.5));
        q.setFromEuler(euler);
        // 根因记录：旧版无论什么模型都给 ±6% 的 XZ 随机缩放。对树/石头/花这是"自然感"，
        // 但对栅栏这种连续构件，段与段宽度不一致会直接产生缺口。这里允许调用方关掉。
        const k = 1 + (uniform ? 0 : (rng() * 2 - 1) * jitter);
        scl.set(s * k, s, s * k);
        m4.compose(pos, q, scl);
        inst.setMatrixAt(n, m4);
        if (outlineInst) outlineInst.setMatrixAt(n, m4);
        n++;
        return true;
      },
      /** 之后的所有实例都严格等比（连续构件：栅栏 / 桥 / 小路） */
      lockScale(v = true) { uniform = !!v; },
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

  /** 按「成品高度区间」求缩放系数：scale = 目标高 / 模型原始高 */
  function scaleForTarget(key, model, targetHeight) {
    return targetHeight / model.rawHeight;
  }

  /* ---------------- 树木 ---------------- */
  // 高树与普通树用不同的高度区间（见 TARGET_SIZE），保证名字与画面一致
  for (const [key, [hLo, hHi]] of [['tree', TARGET_SIZE.tree], ['treeHigh', TARGET_SIZE.treeHigh]]) {
    const m = models[key];
    const layer = makeInstanced(key, 20, (mm) => makeToonMaterial(0xffffff, { map: mm.texture, color: mm.color }));
    for (let i = 0; i < 20; i++) {
      const s = pickSpot(6.5, 26, 30);
      if (!s) continue;
      const targetH = hLo + rng() * (hHi - hLo);
      layer.add(s.x, s.y - 0.05, s.z, rng() * Math.PI * 2, scaleForTarget(key, m, targetH));
    }
    layer.finish();
    stats[key] = layer.placed;
  }

  /* ---------------- 草叶点缀 ---------------- */
  {
    // 根因记录：旧代码目标高度 0.34~0.62，plant.glb 原始仅 0.192 高 → 换算出 1.8~3.2 倍，
    // 放大的"草叶簇"读起来像一丛小灌木而不是草丛点缀。收窄到 0.30~0.52（1.5~2.7 倍）。
    const m = models.plant;
    const [hLo, hHi] = TARGET_SIZE.plant;
    const layer = makeInstanced('plant', 40, (mm) => makeToonMaterial(0xffffff, { map: mm.texture, color: mm.color, side: THREE.DoubleSide }));
    for (let i = 0; i < 40; i++) {
      const s = pickSpot(2.4, 26, 26);
      if (!s) continue;
      const targetH = hLo + rng() * (hHi - hLo);
      layer.add(s.x, s.y - 0.02, s.z, rng() * Math.PI * 2, scaleForTarget('plant', m, targetH));
    }
    layer.finish();
    stats.plant = layer.placed;
  }

  /* ---------------- 木栅栏：改由 fence.js 程序化生成 ----------------
 * 根因记录：Kenney 的 fence.glb 造型是「两个鼓形木桩 + 一根弯曲横杆」，UV 指向
 * colormap 的橙棕色块，远看是"院子里散落一堆橙红木桶"，与"栅栏"完全不符。
 * 已弃用，改为尖桩横栏式程序化栅栏（见 src/world/fence.js）。
 */

  /* ---------------- 小木桥：架在小河上，桥身横跨河流 ---------------- */
  {
    const t = ctx.bridgeT ?? 0.63;
    const p = ctx.riverCurve.getPointAt(t);
    const tan = ctx.riverCurve.getTangentAt(t);

    // 朝向：bridge.glb 的长轴是 X（1.041 > 0.801 Z），要让它横跨河道。
    // add() 里 rotation.y = ry 把物体局部 +Z 转到 (sin ry, 0, cos ry)，
    // 因此要让局部 X 轴垂直于切线 → ry = 切线角 - PI/2。
    //
    // 根因记录：原代码写的是 ry + PI/2（= 切线角 + 90°），方向恰好相反，
    // 桥身与河流**平行**架在水面上而不是跨过去，看上去像一根浮在水里的长条。
    const ry = Math.atan2(tan.x, tan.z) - Math.PI / 2;

    const m = models.bridge;
    // 颜色校正：bridge.glb 的 UV 落在 colormap 的**绿色**区（实测色相 130°），
    // 直接渲染会得到一座绿色的桥。这里乘一层暖木色把它拉回"木头"的色相。
    // 保留原贴图的手绘明暗，只改色相。
    const bridgeColor = m.color.clone().lerp(new THREE.Color(0xc09a6a), 0.82);
    const layer = makeInstanced('bridge', 1, (mm) => makeToonMaterial(0xffffff, { map: mm.texture, color: bridgeColor }));

    // 高度：不能写死偏移。取桥两侧河岸的地形高度，让桥面刚好搭在岸上。
    const bridgeScale = 1.9;
    const halfSpan = m.size.x * bridgeScale * 0.5;
    const nx = -tan.z, nz = tan.x;                       // 垂直河向的单位向量
    const bankA = ctx.height(p.x + nx * halfSpan, p.z + nz * halfSpan);
    const bankB = ctx.height(p.x - nx * halfSpan, p.z - nz * halfSpan);
    const waterY = ctx.waterHeight(p.x, p.z);
    const deckY = Math.max(bankA, bankB, waterY) - 0.04;

    layer.add(p.x, deckY, p.z, ry, bridgeScale);
    layer.finish();
    stats.bridge = layer.placed;
    ctx.bridgePos = new THREE.Vector3(p.x, deckY + m.size.y * bridgeScale * 0.5, p.z);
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
    layer.lockScale(true);          // 路块等比 → 尺寸统一，才读得出是"一条路"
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
    const m = models.patchGrass;
    const base = m.color.clone().lerp(new THREE.Color(0xdfeccd), 0.8);   // 拉向草绿，避免原色偏蓝
    const layer = makeInstanced('patchGrass', 26, (mm) => makeToonMaterial(0xffffff, { map: mm.texture, color: base }));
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
