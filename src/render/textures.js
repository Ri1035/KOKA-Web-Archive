/**
 * textures.js — 程序化材质贴图（canvas 生成，零外部位图资源）
 *
 * 为什么需要：低模 + 纯色在远景成立，但用户靠近看会显得"简陋"。
 * 用 canvas 现场生成石墙 / 屋瓦 / 木板 / 泥地四张可平铺贴图，
 * 让近景有材质信息，同时对马卡龙配色的还原更可控（不是照片纹理）。
 */
import * as THREE from 'three';

function makeCanvas(size = 256) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  return c;
}

function finish(canvas, repeat = [1, 1], aniso = 8) {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  t.repeat.set(repeat[0], repeat[1]);
  t.needsUpdate = true;
  return t;
}

/** 确定性随机，保证每次生成的贴图一致 */
function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

/** 石砌墙：不规则石块 + 灰缝 */
export function stoneTexture(repeat = [2, 2]) {
  const S = 256;
  const c = makeCanvas(S);
  const ctx = c.getContext('2d');
  const R = rng(1337);
  ctx.fillStyle = '#8d867c';
  ctx.fillRect(0, 0, S, S);
  const rows = 6;
  const rh = S / rows;
  for (let j = 0; j < rows; j++) {
    let x = -R() * 30;
    while (x < S) {
      const w = 26 + R() * 34;
      const g = 0.62 + R() * 0.34;
      const r = Math.floor(196 * g), gg = Math.floor(188 * g), b = Math.floor(176 * g);
      ctx.fillStyle = `rgb(${r},${gg},${b})`;
      const pad = 2;
      ctx.beginPath();
      ctx.roundRect(x + pad, j * rh + pad, w - pad * 2, rh - pad * 2, 3 + R() * 4);
      ctx.fill();
      // 石面颗粒
      for (let k = 0; k < 26; k++) {
        ctx.fillStyle = `rgba(255,255,255,${0.03 + R() * 0.06})`;
        ctx.fillRect(x + 3 + R() * (w - 6), j * rh + 3 + R() * (rh - 6), 1 + R() * 2, 1 + R() * 2);
      }
      for (let k = 0; k < 16; k++) {
        ctx.fillStyle = `rgba(90,84,76,${0.04 + R() * 0.08})`;
        ctx.fillRect(x + 3 + R() * (w - 6), j * rh + 3 + R() * (rh - 6), 1 + R() * 3, 1);
      }
      x += w;
    }
  }
  return finish(c, repeat);
}

/** 屋瓦：横向叠瓦 + 木瓦纹 */
export function shingleTexture(repeat = [3, 2]) {
  const S = 256;
  const c = makeCanvas(S);
  const ctx = c.getContext('2d');
  const R = rng(2468);
  ctx.fillStyle = '#a8797c';
  ctx.fillRect(0, 0, S, S);
  const rows = 8;
  const rh = S / rows;
  for (let j = 0; j < rows; j++) {
    const y = j * rh;
    const offset = (j % 2) * 16;
    for (let x = -32; x < S; x += 32) {
      const g = 0.82 + R() * 0.28;
      const r = Math.floor(198 * g), gg = Math.floor(150 * g), b = Math.floor(152 * g);
      ctx.fillStyle = `rgb(${r},${gg},${b})`;
      ctx.beginPath();
      ctx.roundRect(x + offset + 1, y + 1, 30, rh - 1, 2);
      ctx.fill();
      // 瓦片下缘阴影
      ctx.fillStyle = 'rgba(90,58,62,0.30)';
      ctx.fillRect(x + offset + 1, y + rh - 3, 30, 3);
      ctx.fillStyle = `rgba(255,255,255,${0.04 + R() * 0.05})`;
      ctx.fillRect(x + offset + 3, y + 2, 26, 2);
    }
  }
  return finish(c, repeat);
}

/** 木板：竖向木纹 + 板缝 */
export function plankTexture(repeat = [2, 2], base = '#c9a878') {
  const S = 256;
  const c = makeCanvas(S);
  const ctx = c.getContext('2d');
  const R = rng(9753);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, S, S);
  const cols = 6;
  const cw = S / cols;
  for (let i = 0; i < cols; i++) {
    const x = i * cw;
    const g = 0.92 + R() * 0.16;
    ctx.fillStyle = `rgba(${Math.floor(30 * g)},${Math.floor(20 * g)},${Math.floor(12 * g)},${0.10 + R() * 0.12})`;
    ctx.fillRect(x, 0, cw, S);
    // 木纹丝
    for (let k = 0; k < 26; k++) {
      ctx.strokeStyle = `rgba(120,88,54,${0.06 + R() * 0.12})`;
      ctx.lineWidth = 0.6 + R() * 1.2;
      ctx.beginPath();
      const yy = R() * S;
      ctx.moveTo(x + 2, yy);
      ctx.bezierCurveTo(x + cw * 0.3, yy + (R() - 0.5) * 8, x + cw * 0.7, yy + (R() - 0.5) * 8, x + cw - 2, yy + (R() - 0.5) * 6);
      ctx.stroke();
    }
    // 板缝
    ctx.fillStyle = 'rgba(92,66,42,0.45)';
    ctx.fillRect(x, 0, 2, S);
    // 木节
    if (R() > 0.6) {
      const y = R() * S;
      ctx.fillStyle = 'rgba(110,78,46,0.5)';
      ctx.beginPath();
      ctx.ellipse(x + cw * 0.5, y, 3 + R() * 3, 5 + R() * 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return finish(c, repeat);
}

/** 泥地 / 石砾小径 */
export function dirtTexture(repeat = [3, 3]) {
  const S = 256;
  const c = makeCanvas(S);
  const ctx = c.getContext('2d');
  const R = rng(555);
  ctx.fillStyle = '#b09272';
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 900; i++) {
    const g = 0.78 + R() * 0.4;
    ctx.fillStyle = `rgba(${Math.floor(160 * g)},${Math.floor(132 * g)},${Math.floor(100 * g)},${0.25 + R() * 0.4})`;
    ctx.beginPath();
    ctx.ellipse(R() * S, R() * S, 2 + R() * 7, 1.5 + R() * 5, R() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  // 小石子
  for (let i = 0; i < 120; i++) {
    ctx.fillStyle = `rgba(150,144,136,${0.3 + R() * 0.4})`;
    ctx.beginPath();
    ctx.ellipse(R() * S, R() * S, 1.5 + R() * 3, 1.2 + R() * 2.4, R() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  return finish(c, repeat);
}

/** 布艺（门垫 / 窗帘） */
export function clothTexture(repeat = [1, 1], base = '#b7a7c9') {
  const S = 128;
  const c = makeCanvas(S);
  const ctx = c.getContext('2d');
  const R = rng(31415);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, S, S);
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 10; i++) {
    ctx.beginPath(); ctx.moveTo(0, i * 13); ctx.lineTo(S, i * 13); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(i * 13, 0); ctx.lineTo(i * 13, S); ctx.stroke();
  }
  for (let i = 0; i < 300; i++) {
    ctx.fillStyle = `rgba(90,76,104,${0.03 + R() * 0.06})`;
    ctx.fillRect(R() * S, R() * S, 1 + R() * 2, 1 + R() * 2);
  }
  return finish(c, repeat);
}

/** 柔和圆片：炊烟、光晕、落影等通用（径向渐变，边缘完全透明） */
export function softCircleTexture(size = 128) {
  const c = makeCanvas(size);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.45, 'rgba(255,255,255,0.55)');
  g.addColorStop(0.75, 'rgba(255,255,255,0.14)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
