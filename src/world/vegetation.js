/**
 * vegetation.js — 植被：低矮草丛 / 小野花 / 圆润卵石
 *
 * 全部使用 InstancedMesh（3 个 draw call 搞定整片植被）：
 *  - 草丛：3 片交叉叶片，顶点着色器注入「微风摆动」（按实例世界坐标取相位，根部固定）
 *  - 野花：茎 + 花瓣 + 花心合并为一个几何体，逐实例随机染色
 *  - 卵石：低面数二十面体（20 面），沿河岸散布
 * 散布规则：避开河道水面、避开木屋地基。
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { makeToonMaterial } from '../render/toonMaterial.js';

/** 风参数（昼夜系统/主循环只需推进 uTime） */
export const windUniforms = {
  uTime: { value: 0 },
  uWind: { value: 0.18 },
};

/** 确定性随机（保证每次刷新植被分布一致，便于迭代对比） */
function makeRng(seed = 20261006) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

/** 给卡通材质注入风摆（仅草丛使用） */
function injectWind(material) {
  const prevCompile = material.onBeforeCompile;
  material.customProgramCacheKey = () => 'npr-toon-wind';
  material.onBeforeCompile = (shader) => {
    if (prevCompile) prevCompile(shader);
    shader.uniforms.uTime = windUniforms.uTime;
    shader.uniforms.uWind = windUniforms.uWind;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        uniform float uTime;
        uniform float uWind;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        {
          float hh = max(position.y, 0.0);
          float phase = instanceMatrix[3].x * 0.8 + instanceMatrix[3].z * 0.6;
          float sway = sin(uTime * 1.25 + phase) * 0.5 + sin(uTime * 2.6 + phase * 1.7) * 0.18;
          transformed.x += sway * uWind * hh * 1.6;
          transformed.z += sway * uWind * hh * 0.9;
        }`);
  };
  return material;
}

export function createVegetation(opt = {}) {
  const height = opt.height || (() => 0);
  const distToRiver = opt.distToRiver || (() => 99);
  const rng = makeRng(opt.seed ?? 20261006);

  const group = new THREE.Group();
  group.name = 'vegetation';

  const RANGE = opt.range ?? 34;            // 植被铺开半径
  const CABIN = opt.cabin || { x: -5.2, z: -8.5, r: 4.2 };

  /** 取一个可用位置（避开河道与木屋） */
  function pickSpot(minRiver = 2.6, tries = 24) {
    for (let i = 0; i < tries; i++) {
      const x = (rng() * 2 - 1) * RANGE;
      const z = (rng() * 2 - 1) * RANGE;
      if (distToRiver(x, z) < minRiver) continue;
      const dx = x - CABIN.x, dz = z - CABIN.z;
      if (dx * dx + dz * dz < CABIN.r * CABIN.r) continue;
      return { x, z, y: height(x, z) };
    }
    return null;
  }

  /* ---------------- 草丛 ---------------- */
  // 根因记录：旧版每片叶子是一张 PlaneGeometry(0.34, 0.30, 1, 2)，从侧面/背面看是
  // 一张空白卡片，且顶端是方的（被矩形裁切），远看像绿色小方块。
  // 这里改成「上窄下宽 + 尖端收拢 + 轻微扭转」的自定义叶片条，段数也提到 3。
  const bladeGeos = [];
  const BLADES = 5;                     // 4 → 5，单株更饱满
  const SEG_Y = 3;                     // 纵向分段，制造自然的弯曲
  for (let i = 0; i < BLADES; i++) {
    const a = (i / BLADES) * Math.PI * 2 + 0.4;
    const g = new THREE.PlaneGeometry(1, 1, 1, SEG_Y);
    const pos = g.attributes.position;
    for (let v = 0; v < pos.count; v++) {
      const y01 = pos.getY(v) + 0.5;             // 0=底 1=顶
      // 宽度沿高度收窄：底部 0.055，顶部尖到 0
      const halfW = 0.055 * (1 - Math.pow(y01, 1.6));
      pos.setX(v, pos.getX(v) * halfW * 2);
      pos.setY(v, y01 * 0.34);                    // 高度 0.34
      // 轻微前倾 + 扭转，避免所有叶片共面
      pos.setZ(v, pos.getZ(v) + y01 * y01 * 0.055);
    }
    g.computeVertexNormals();
    g.applyMatrix4(new THREE.Matrix4().makeRotationZ(Math.cos(a) * 0.1));
    g.applyMatrix4(new THREE.Matrix4().makeRotationY(a));
    bladeGeos.push(g);
  }
  const grassGeo = mergeGeometries(bladeGeos, false);
  bladeGeos.forEach((g) => g.dispose());

  // 草丛用平涂材质：卡通草不需要明暗面，否则远看是深色小方块；亮度由昼夜系统直接写入
  const grassMat = injectWind(new THREE.MeshBasicMaterial({ color: 0xa9cf8d, side: THREE.DoubleSide, fog: true }));
  const GRASS_BASE = new THREE.Color(0xa9cf8d);
  const currentGrass = GRASS_BASE.clone();   // 当前季节下的草色基准（setSeason 会改它）
  const grassCount = opt.grassCount ?? 1600;
  const grass = new THREE.InstancedMesh(grassGeo, grassMat, grassCount);
  grass.castShadow = false;
  grass.receiveShadow = true;

  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const scl = new THREE.Vector3();
  const pos = new THREE.Vector3();
  const col = new THREE.Color();
  // 记录每株草的随机扰动（setSeason 重染色时要复用，否则每次换季分布会变）
  const grassHue = new Float32Array(grassCount);
  let placed = 0;
  for (let i = 0; i < grassCount; i++) {
    const spot = pickSpot(2.5);
    if (!spot) continue;
    const s = 0.55 + rng() * 0.55;
    pos.set(spot.x, spot.y - 0.02, spot.z);
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rng() * Math.PI * 2);
    scl.set(s * (0.85 + rng() * 0.3), s, s * (0.85 + rng() * 0.3));
    m4.compose(pos, q, scl);
    grass.setMatrixAt(placed, m4);
    // 草色微变化（手绘感）
    const h = rng();
    grassHue[placed] = h;
    col.setHSL(0.235 + (h - 0.5) * 0.045, 0.30 + h * 0.12, 0.72 + (h - 0.5) * 0.10);
    grass.setColorAt(placed, col);
    placed++;
  }
  grass.count = placed;
  grass.instanceMatrix.needsUpdate = true;
  if (grass.instanceColor) grass.instanceColor.needsUpdate = true;
  grass.frustumCulled = false;
  group.add(grass);

  /* ---------------- 野花 ---------------- */
  const flowerParts = [];
  // 茎：轻微弯曲的锥形柱（比直圆柱自然）
  const stem = new THREE.CylinderGeometry(0.014, 0.022, 0.34, 5, 2);
  {
    const p = stem.attributes.position;
    for (let v = 0; v < p.count; v++) {
      const y01 = (p.getY(v) + 0.17) / 0.34;
      p.setZ(v, p.getZ(v) + Math.sin(y01 * Math.PI * 0.5) * 0.035);   // 上端轻微外倾
    }
    stem.computeVertexNormals();
    stem.translate(0, 0.17, 0);
  }
  flowerParts.push(stem);
  // 花托（花萼）：倒锥，遮住茎与花瓣的接缝
  const calyx = new THREE.CylinderGeometry(0.028, 0.012, 0.05, 6);
  calyx.translate(0, 0.348, 0);
  flowerParts.push(calyx);
  // 花心：略扁的球，顶面凸起
  const center = new THREE.SphereGeometry(0.038, 8, 6);
  center.scale(1, 0.72, 1);
  center.translate(0, 0.382, 0);
  flowerParts.push(center);
  // 5 片花瓣：改用带弧度的薄片（Sphere 压扁在侧光下像圆饼，不像花瓣）
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const p = new THREE.SphereGeometry(0.062, 7, 5, 0, Math.PI * 2, 0, Math.PI * 0.5);
    p.scale(1.0, 0.30, 0.55);
    // 沿半径方向压扁 → 成为"花瓣片"，并向外下方倾斜
    p.rotateX(Math.PI * 0.5);
    p.rotateZ(Math.PI * 0.22);
    p.translate(Math.cos(a) * 0.072, 0.378, Math.sin(a) * 0.072);
    flowerParts.push(p);
  }
  const flowerGeo = mergeGeometries(flowerParts, false);
  flowerParts.forEach((g) => g.dispose());

  const flowerMat = makeToonMaterial(0xffffff);
  const flowerCount = opt.flowerCount ?? 80;
  const flowers = new THREE.InstancedMesh(flowerGeo, flowerMat, flowerCount);
  flowers.castShadow = false;
  flowers.receiveShadow = false;
  const PETALS = [
    0xf6a8c0, 0xfff0a8, 0xc9b6f2, 0xa8d8f0, 0xf8c8a0, 0xffffff, 0xf2b6d8,
  ];
  let fPlaced = 0;
  for (let i = 0; i < flowerCount; i++) {
    const spot = pickSpot(3.0);
    if (!spot) continue;
    const s = 0.8 + rng() * 0.6;
    pos.set(spot.x, spot.y, spot.z);
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rng() * Math.PI * 2);
    scl.set(s, s * (0.9 + rng() * 0.35), s);
    m4.compose(pos, q, scl);
    flowers.setMatrixAt(fPlaced, m4);
    col.setHex(PETALS[Math.floor(rng() * PETALS.length)]).offsetHSL(0, -0.06, 0.02);
    flowers.setColorAt(fPlaced, col);
    fPlaced++;
  }
  flowers.count = fPlaced;
  flowers.instanceMatrix.needsUpdate = true;
  if (flowers.instanceColor) flowers.instanceColor.needsUpdate = true;
  flowers.frustumCulled = false;
  group.add(flowers);

  /* ---------------- 卵石 ---------------- */
  // detail: 0（20 面）在近景是明显的多面体棱块 → 提到 1（80 面）并做平滑着色，
  // 配合顶点法线插值得到圆润的鹅卵石观感；远处看面数差异不可辨。
  const pebbleGeo = new THREE.IcosahedronGeometry(0.18, 1);
  pebbleGeo.computeVertexNormals();
  const pebbleMat = makeToonMaterial(0xc4bcb0);
  const pebbleCount = opt.pebbleCount ?? 110;
  const pebbles = new THREE.InstancedMesh(pebbleGeo, pebbleMat, pebbleCount);
  pebbles.castShadow = true;
  pebbles.receiveShadow = true;
  let pPlaced = 0;
  for (let i = 0; i < pebbleCount; i++) {
    // 沿河岸分布：距离河道 2.8 ~ 6.0
    let chosen = null;
    for (let k = 0; k < 24; k++) {
      const x = (rng() * 2 - 1) * 30;
      const z = (rng() * 2 - 1) * 30;
      const d = distToRiver(x, z);
      if (d > 2.7 && d < 6.2) { chosen = { x, z, y: height(x, z) }; break; }
    }
    if (!chosen) continue;
    const s = 0.55 + rng() * 0.85;
    pos.set(chosen.x, chosen.y + 0.04 * s, chosen.z);
    q.setFromEuler(new THREE.Euler(rng() * 0.8, rng() * Math.PI * 2, rng() * 0.8));
    scl.set(s, s * (0.5 + rng() * 0.35), s * (0.85 + rng() * 0.4));
    m4.compose(pos, q, scl);
    pebbles.setMatrixAt(pPlaced, m4);
    col.setHSL(0.09, 0.08 + rng() * 0.06, 0.66 + (rng() - 0.5) * 0.14);
    pebbles.setColorAt(pPlaced, col);
    pPlaced++;
  }
  pebbles.count = pPlaced;
  pebbles.instanceMatrix.needsUpdate = true;
  if (pebbles.instanceColor) pebbles.instanceColor.needsUpdate = true;
  pebbles.frustumCulled = false;
  group.add(pebbles);

  return {
    group,
    update(dt) {
      windUniforms.uTime.value += dt;
    },
    /** 昼夜系统调用：草丛/花朵的平涂亮度跟随环境光与太阳强度 */
    setLightLevel(ambColor, ambI, lightColor, lightI) {
      const k = Math.min(1.25, Math.max(0.16, ambI * 0.92 + lightI * 0.22));
      grassMat.color.copy(currentGrass).multiply(ambColor).multiplyScalar(k * 1.55);
    },
    /** 微风强度（黄昏/夜晚可略降） */
    setWind(w) { windUniforms.uWind.value = w; },

    /**
     * 按季节重新染色（B1）
     * 草与花都是 InstancedMesh + instanceColor，染色的正确做法是**重写所有实例色**，
     * 而不是改 material.color（后者会被 instanceColor 乘掉）。
     * @param {object} season season.current() 的返回值
     */
    setSeason(season) {
      if (!season) return;
      // season.js 是"纯数据、不依赖 three"的模块，grass 存的是十六进制数字。
      // 这里必须先转成 Color 才能参与 lerp —— 直接把数字传进 Color.lerp 会得到 NaN。
      const gA = new THREE.Color(season.grass[0]);
      const gB = new THREE.Color(season.grass[1]);
      const tints = (season.flowerTints || []).map((h) => new THREE.Color(h));

      // 草：保留每株原有的明度与色相扰动，只换基础色相
      for (let i = 0; i < grass.count; i++) {
        const t = grassHue[i];                       // 0~1 的原始扰动
        col.setHSL(
          0.235 + (t - 0.5) * 0.045,
          0.30 + t * 0.12,
          0.72 + (t - 0.5) * 0.10,
        );
        // 向季节基色插值（保留一部分个体差异，避免整片死板）
        col.lerp(t < 0.5 ? gA : gB, 0.72);
        grass.setColorAt(i, col);
      }
      if (grass.instanceColor) grass.instanceColor.needsUpdate = true;

      // 花：换成当季花色
      if (tints.length) {
        for (let i = 0; i < flowers.count; i++) {
          col.copy(tints[i % tints.length]).offsetHSL(0, -0.06, 0.02);
          flowers.setColorAt(i, col);
        }
        if (flowers.instanceColor) flowers.instanceColor.needsUpdate = true;
      }

      // 草的平涂材质基准色（供 setLightLevel 做昼夜亮度调制）
      currentGrass.copy(gA).lerp(gB, 0.4);
    },
    meshes: { grass, flowers, pebbles },
  };
}
