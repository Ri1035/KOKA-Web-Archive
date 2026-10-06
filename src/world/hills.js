/**
 * hills.js — 远景低矮平缓山丘
 *
 * - 低面数半球（球体压扁）+ 顶点色渐变，与地形边缘抬升自然接续
 * - 不参与阴影与描边，主要靠距离雾做柔和虚化（避免远景抢戏）
 * - 颜色随昼夜系统一起变暗/变暖
 */
import * as THREE from 'three';
import { makeToonMaterial } from '../render/toonMaterial.js';

function makeRng(seed = 4242) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

export function createHills(opt = {}) {
  const rng = makeRng(opt.seed ?? 4242);
  const group = new THREE.Group();
  group.name = 'hills';

  const specs = [
    { a: 0.35, r: 96, w: 34, h: 11, c: 0x9fb79a },
    { a: 0.95, r: 108, w: 40, h: 9, c: 0x94ae9a },
    { a: 1.75, r: 92, w: 30, h: 12, c: 0xa3b8a0 },
    { a: 2.6, r: 110, w: 44, h: 8, c: 0x8fa899 },
    { a: 3.5, r: 100, w: 32, h: 10, c: 0x9cb19c },
    { a: 4.4, r: 104, w: 38, h: 9, c: 0x96ab9a },
    { a: 5.3, r: 94, w: 28, h: 12, c: 0xa6bba2 },
  ];

  const hills = [];
  for (const s of specs) {
    const geo = new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    // 顶点色：底部偏深（与地面衔接），顶部偏浅
    const p = geo.attributes.position;
    const colors = new Float32Array(p.count * 3);
    const base = new THREE.Color(s.c);
    const top = new THREE.Color(s.c).offsetHSL(0.01, -0.04, 0.09);
    const c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const t = Math.max(Math.min(p.getY(i), 1), 0);
      c.copy(base).lerp(top, t * 0.85);
      colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = makeToonMaterial(0xffffff, { vertexColors: true });
    const mesh = new THREE.Mesh(geo, mat);
    const ang = s.a;
    mesh.position.set(Math.cos(ang) * s.r, -s.h * 0.45, Math.sin(ang) * s.r);
    mesh.scale.set(s.w, s.h, s.w * (0.7 + rng() * 0.5));
    mesh.rotation.y = rng() * Math.PI;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.userData.toonOutline = false;     // 远山不描边，交给雾虚化
    group.add(mesh);
    hills.push(mesh);
  }

  return {
    group,
    hills,
    update() { /* 静态，漂移由雾与相机呈现 */ },
  };
}
