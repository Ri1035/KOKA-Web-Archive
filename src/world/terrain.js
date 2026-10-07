/**
 * terrain.js — 环境地形：缓坡起伏草地 + 蜿蜒小河河谷
 *
 * 关键点：
 *  - 全程程序化（无任何贴图资源）：高度场由多组正弦叠加，低面数网格（低模）
 *  - 海拔函数 terrainHeight(x,z) 对外导出：河流、木屋、植被、相机碰撞都复用它，保证“站在地上”
 *  - 河道由一条 CatmullRom 曲线定义，沿曲线距离做平滑下切，自然形成河谷
 *  - 顶点色承担三件事：草地色块变化 / 河岸泥沙 / 烘焙软 AO（谷底与坡脚压暗），零逐帧成本
 */
import * as THREE from 'three';
import { makeToonMaterial } from '../render/toonMaterial.js';

/* ------------------------------------------------------------------ *
 * 蜿蜒小河的路径（同时供 river.js 使用）
 * ------------------------------------------------------------------ */
export const RIVER_POINTS = [
  [-30, -3.0, 26],
  [-19, -2.2, 15],
  [-11, -1.6, 8],
  [-2, -1.2, 4],
  [8, -1.0, 0.5],
  [17, -1.4, -6],
  [25, -2.4, -15],
  [33, -3.4, -25],
];

export const riverCurve = new THREE.CatmullRomCurve3(
  RIVER_POINTS.map((p) => new THREE.Vector3(p[0], 0, p[2])),
  false,
  'catmullrom',
  0.5,
);

const RIVER_SAMPLES = riverCurve.getPoints(180);

/** 点到河道中心线的最近距离（近似：按折线段求距离） */
export function distToRiver(x, z) {
  let best = Infinity;
  for (let i = 0; i < RIVER_SAMPLES.length - 1; i++) {
    const a = RIVER_SAMPLES[i], b = RIVER_SAMPLES[i + 1];
    const abx = b.x - a.x, abz = b.z - a.z;
    const apx = x - a.x, apz = z - a.z;
    const len2 = abx * abx + abz * abz;
    let t = len2 > 1e-6 ? (apx * abx + apz * abz) / len2 : 0;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const dx = apx - abx * t, dz = apz - abz * t;
    const d = Math.sqrt(dx * dx + dz * dz);
    if (d < best) best = d;
  }
  return best;
}

/* ------------------------------------------------------------------ *
 * 高度场
 * ------------------------------------------------------------------ */
export const TERRAIN_SIZE = 168;
const RIVER_BANK = 5.6;    // 河谷影响半径
const RIVER_DEPTH = 2.0;   // 下切深度

const smoothstep = (e0, e1, x) => {
  const t = Math.min(Math.max((x - e0) / (e1 - e0), 0), 1);
  return t * t * (3 - 2 * t);
};
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

/** 起伏基面（不含河道） */
function baseHeight(x, z) {
  let h = 0;
  h += 1.15 * Math.sin(x * 0.052) * Math.cos(z * 0.047);
  h += 0.72 * Math.sin(x * 0.108 + 1.3) * Math.sin(z * 0.094 - 0.6);
  h += 0.34 * Math.sin((x + z) * 0.21);
  h += 0.18 * Math.cos((x - z * 1.3) * 0.33);
  // 边缘缓缓抬高，与远景山丘自然衔接（避免出现“世界尽头”的硬边）
  const r = Math.sqrt(x * x + z * z);
  h += 3.0 * smoothstep(46, 88, r);
  return h;
}

/** 世界海拔（含河道下切） */
export function terrainHeight(x, z) {
  const base = baseHeight(x, z);
  const d = distToRiver(x, z);
  if (d > RIVER_BANK) return base;
  const f = 1 - smoothstep(0, RIVER_BANK, d);     // 河心 1 → 岸外 0
  return base - RIVER_DEPTH * f * f;              // 平方让河谷更自然
}

/** 水面高度（沿河心取，保证水面平顺） */
export function riverWaterHeight(x, z) {
  return baseHeight(x, z) - RIVER_DEPTH * 0.52;
}

/* ------------------------------------------------------------------ *
 * 网格构建
 * ------------------------------------------------------------------ */
export function createTerrain(opt = {}) {
  const size = opt.size ?? TERRAIN_SIZE;
  const seg = opt.seg ?? 96;
  const geo = new THREE.PlaneGeometry(size, size, seg, seg);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const cGrassA = new THREE.Color(0xa8cf8a);  // 浅草绿
  const cGrassB = new THREE.Color(0x8fbf78);  // 深一点的草绿
  const cDry = new THREE.Color(0xc8cf9a);     // 干草黄（坡地）
  const cBank = new THREE.Color(0xcfb894);    // 河岸泥沙
  const cShade = new THREE.Color(0x6f8f63);   // 阴影草色

  /* ---------------------------------------------------------------- *
   * 场景配色出口
   * 岩石 / 栅栏等程序化模型要放在地面上时，颜色应该从"它脚下那块地面"
   * 派生，而不是各自拍脑袋选色 —— 否则会出现明显的色块断层。
   * rocks.js / fence.js 通过 createPalette() 拿这里的基准色。
   * ---------------------------------------------------------------- */
  function createPalette() {
    return {
      grass: [cGrassA.clone(), cGrassB.clone()],
      dry: cDry.clone(),
      bank: cBank.clone(),          // 河岸泥沙 —— 岩石的主基调
      shade: cShade.clone(),
      // 岩石三档：从河岸泥沙出发，压暗 + 去饱和，得到"石头"感
      rock: [
        cBank.clone().lerp(new THREE.Color(0x6e6a62), 0.42),   // 暗部
        cBank.clone().lerp(new THREE.Color(0x8e887e), 0.30),   // 中间
        cBank.clone().lerp(new THREE.Color(0xb0a898), 0.16),   // 亮部
      ],
      // 木质：与木屋的 matWoodDark（0xbb9066）同源
      wood: [
        new THREE.Color(0x8a6242),
        new THREE.Color(0xa87d52),
        new THREE.Color(0xc09a6a),
      ],
    };
  }
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const base = baseHeight(x, z);
    const d = distToRiver(x, z);
    const f = d > RIVER_BANK ? 0 : 1 - smoothstep(0, RIVER_BANK, d);
    const h = base - RIVER_DEPTH * f * f;
    pos.setY(i, h);

    // ---- 顶点色 ----
    // 1) 草地基色：低频哈希做手绘色块
    const n = Math.sin(x * 0.19 + Math.cos(z * 0.13) * 2.0) * 0.5 + 0.5;
    tmp.copy(cGrassA).lerp(cGrassB, n);
    // 2) 高一点的地方偏干黄（坡顶受光）
    tmp.lerp(cDry, smoothstep(1.4, 3.4, h) * 0.45);
    // 3) 河岸泥沙
    tmp.lerp(cBank, smoothstep(0.25, 0.95, f));
    // 4) 烘焙软 AO：谷底 / 河岸内侧压暗（廉价且稳定的环境遮蔽）
    const ao = 1 - f * 0.42 - smoothstep(1.2, 3.2, h) * 0.05;
    tmp.multiplyScalar(clamp(ao, 0.55, 1));
    // 5) 细微颗粒（手绘纸感）
    const g = (Math.sin(x * 3.1) * Math.cos(z * 2.7)) * 0.5 + 0.5;
    tmp.lerp(cShade, g * 0.06);

    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  geo.computeBoundingSphere();

  const mat = makeToonMaterial(0xffffff, { vertexColors: true });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.name = 'terrain';
  mesh.userData.toonOutline = false;   // 地面不描边（避免大范围轮廓线）

  return {
    mesh,
    size,
    height: terrainHeight,
    waterHeight: riverWaterHeight,
    distToRiver,
    baseHeight,
    palette: createPalette,   // 供 rocks.js / fence.js 取色（见上方注释）
  };
}
