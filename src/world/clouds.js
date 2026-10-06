/**
 * clouds.js — 卡通软云朵
 *
 * - 每朵云由 3~5 个低面数球体合并而成（低模、圆润）
 * - 使用卡通材质 + 顶点色做"上亮下暗"的软体积感（模拟柔和体积光），不参与受光计算以外的任何开销
 * - 沿 X 轴缓慢漂移，出界后从另一侧绕回；亮度整体由昼夜系统调节
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { makeToonMaterial } from '../render/toonMaterial.js';

function makeRng(seed = 8899) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

export function createClouds(opt = {}) {
  const rng = makeRng(opt.seed ?? 8899);
  const count = opt.count ?? 9;
  const area = opt.area ?? 90;       // 分布范围（半径）
  const heightRange = [16, 30];

  const group = new THREE.Group();
  group.name = 'clouds';

  /** 生成一朵云的几何体（多球合并 + 顶点色） */
  function makeCloudGeo() {
    const puffs = 3 + Math.floor(rng() * 3);
    const geos = [];
    for (let i = 0; i < puffs; i++) {
      const r = 1.1 + rng() * 1.5;
      const g = new THREE.IcosahedronGeometry(r, 1);     // 低面数球
      g.scale(1.25 + rng() * 0.5, 0.78 + rng() * 0.25, 1.0 + rng() * 0.35);
      g.translate((i - (puffs - 1) / 2) * (r * 0.95 + rng() * 0.5), (rng() - 0.5) * 0.4, (rng() - 0.5) * 0.8);
      geos.push(g);
    }
    const merged = mergeGeometries(geos, false);
    geos.forEach((g) => g.dispose());
    merged.computeVertexNormals();

    // 顶点色：上部偏白、下部偏灰（软体积感）
    const p = merged.attributes.position;
    const colors = new Float32Array(p.count * 3);
    const top = new THREE.Color(0xffffff);
    const bottom = new THREE.Color(0xc9d2e2);
    const c = new THREE.Color();
    let minY = Infinity, maxY = -Infinity;
    for (let i = 0; i < p.count; i++) { minY = Math.min(minY, p.getY(i)); maxY = Math.max(maxY, p.getY(i)); }
    for (let i = 0; i < p.count; i++) {
      const t = (p.getY(i) - minY) / Math.max(maxY - minY, 1e-4);
      c.copy(bottom).lerp(top, t);
      colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
    }
    merged.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return merged;
  }

  const clouds = [];
  for (let i = 0; i < count; i++) {
    const geo = makeCloudGeo();
    // 每朵云独立材质（注意：material.clone() 不会复制 onBeforeCompile 注入，所以这里直接新建）
    const mat = makeToonMaterial(0xffffff, { vertexColors: true, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat);
    const ang = rng() * Math.PI * 2;
    const rad = rng() * area;
    mesh.position.set(Math.cos(ang) * rad, heightRange[0] + rng() * (heightRange[1] - heightRange[0]), Math.sin(ang) * rad);
    const s = 1.3 + rng() * 1.6;
    mesh.scale.setScalar(s);
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.userData.toonOutline = true;
    mesh.userData.noMerge = true;      // 逐帧漂移，不能并入静态几何
    mesh.userData.outlineOpt = { width: 0.05, color: 0xc4b6b0, jitter: 0.5, boil: 0.5 };
    mesh.userData.drift = 0.28 + rng() * 0.35;
    group.add(mesh);
    clouds.push(mesh);
  }

  const tint = new THREE.Color(0xffffff);

  return {
    group,
    /** 昼夜系统调用：整体亮度 + 受光色温 */
    setBrightness(brightness, lightColor) {
      tint.setRGB(0.34 + brightness * 0.66, 0.34 + brightness * 0.66, 0.36 + brightness * 0.64);
      if (lightColor) tint.lerp(lightColor, 0.18);
      for (const c of clouds) c.material.color.copy(tint);
    },
    update(dt) {
      for (const c of clouds) {
        c.position.x += c.userData.drift * dt;
        if (c.position.x > area) c.position.x = -area;
      }
    },
    clouds,
  };
}
