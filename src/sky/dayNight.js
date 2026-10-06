/**
 * dayNight.js — 昼夜时间调节系统（本项目核心）
 *
 * 输入：0~24 小时（滑块）
 * 输出：一整套场景参数的连续插值（天空底色、太阳位置/强度/色温、环境光、雾色、云亮度、
 *      星星亮度、木屋窗光、水面天空色调、后期色调）
 *
 * 平滑性保证：
 *  1) 参数由关键帧表定义，任意时刻用 smoothstep 在相邻关键帧之间插值 → 曲线本身连续；
 *  2) 目标时间与当前时间之间再做一次指数阻尼（damp），即使用户把滑块从 3 点猛拉到 22 点，
 *     画面也是平滑过渡而非突变跳变。
 *
 * 太阳/月亮复用同一个方向光：太阳在地平线以下时，改用其反向（月亮）方向并切换为冷色低强度，
 * 交叉时刻光强趋近 0，因此方向切换在视觉上不可见。
 */
import * as THREE from 'three';

/** 时间阶段（用于 UI 文案） */
export const PHASES = [
  { name: '凌晨', from: 0, to: 5, emoji: '🌙' },
  { name: '清晨', from: 5, to: 8, emoji: '🌅' },
  { name: '日间', from: 8, to: 18, emoji: '☀️' },
  { name: '黄昏', from: 18, to: 21, emoji: '🌇' },
  { name: '夜晚', from: 21, to: 24, emoji: '🌌' },
];

export function phaseOf(t) {
  const h = ((t % 24) + 24) % 24;
  for (const p of PHASES) if (h >= p.from && h < p.to) return p;
  return PHASES[PHASES.length - 1];
}

export function formatClock(t) {
  const h = ((t % 24) + 24) % 24;
  const hh = Math.floor(h);
  const mm = Math.floor((h - hh) * 60);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

/* ------------------------------------------------------------------ *
 * 关键帧表 —— 越密越细腻；24 与 0 必须一致（首尾闭合）
 * ------------------------------------------------------------------ */
const K = [
  { t: 0.0,  sky: [0x0a1230, 0x121c44, 0x1e2c58], amb: [0x2f3d68, 0.46], light: [0x9fb4e6, 0.30], fog: [0x18223f, 0.017], cloud: 0.50, star: 0.95, win: 1.00, tint: 0xc8d4f2 },
  { t: 2.0,  sky: [0x0b1334, 0x141e48, 0x202e5c], amb: [0x31406e, 0.46], light: [0x9fb4e6, 0.28], fog: [0x1a2442, 0.017], cloud: 0.51, star: 0.92, win: 1.00, tint: 0xcad6f4 },
  { t: 4.0,  sky: [0x142148, 0x2a3a68, 0x46507e], amb: [0x3f4d7a, 0.52], light: [0xa8b8e2, 0.36], fog: [0x2a3352, 0.018], cloud: 0.58, star: 0.70, win: 0.98, tint: 0xd6dcf2 },
  { t: 5.0,  sky: [0x2b3c74, 0x6a7aa8, 0xbe94a8], amb: [0x5f6590, 0.62], light: [0xffc79a, 0.85], fog: [0x93a0b8, 0.020], cloud: 0.72, star: 0.42, win: 0.86, tint: 0xf0dcd8 },
  { t: 6.0,  sky: [0x4a72a8, 0x9ecbdc, 0xf0b4a2], amb: [0x93a2bc, 0.74], light: [0xffcf9e, 1.60], fog: [0xccd4dc, 0.019], cloud: 0.86, star: 0.12, win: 0.58, tint: 0xffe6da },
  { t: 7.0,  sky: [0x62a6de, 0xa8d4ea, 0xf6d8b4], amb: [0xb0c4d8, 0.80], light: [0xffdda6, 2.10], fog: [0xd2e0e8, 0.012], cloud: 0.94, star: 0.00, win: 0.28, tint: 0xfff0e0 },
  { t: 8.0,  sky: [0x6fbcf0, 0xa4d4f0, 0xcfe6f2], amb: [0xc2d8ea, 0.84], light: [0xfff0d6, 2.40], fog: [0xd4e6f0, 0.0075], cloud: 0.98, star: 0.00, win: 0.10, tint: 0xffffff },
  { t: 10.0, sky: [0x6fc0f4, 0xa8d8f4, 0xcce4f0], amb: [0xc8dcee, 0.88], light: [0xfff6e6, 2.60], fog: [0xd8e8f2, 0.0065], cloud: 1.00, star: 0.00, win: 0.00, tint: 0xffffff },
  { t: 12.0, sky: [0x74c4f6, 0xacdaf6, 0xcae4f0], amb: [0xcce0f0, 0.90], light: [0xfffaf0, 2.65], fog: [0xdceaf4, 0.0060], cloud: 1.00, star: 0.00, win: 0.00, tint: 0xffffff },
  { t: 14.0, sky: [0x72c0f2, 0xa8d6f2, 0xd0e6ee], amb: [0xcadcee, 0.88], light: [0xfff4e0, 2.55], fog: [0xd8e8f2, 0.0065], cloud: 1.00, star: 0.00, win: 0.00, tint: 0xfffaf2 },
  { t: 16.0, sky: [0x6ab4ea, 0xa2d0ec, 0xe4dfd8], amb: [0xc4d4e4, 0.82], light: [0xffeccf, 2.25], fog: [0xdce1e6, 0.0090], cloud: 0.96, star: 0.00, win: 0.05, tint: 0xfff4e6 },
  { t: 17.5, sky: [0x5f92d4, 0xa8b4d8, 0xf0c8a8], amb: [0xc0b4c8, 0.78], light: [0xffd9a8, 1.80], fog: [0xdcc8c8, 0.0110], cloud: 0.90, star: 0.00, win: 0.18, tint: 0xffe8d4 },
  { t: 18.5, sky: [0x5566ac, 0xd8a08e, 0xf8c188], amb: [0xc2a4a8, 0.72], light: [0xff9f68, 1.50], fog: [0xdca896, 0.0130], cloud: 0.84, star: 0.05, win: 0.38, tint: 0xffd8be },
  { t: 19.5, sky: [0x3a4390, 0x96689a, 0xe89a82], amb: [0xa88a9e, 0.64], light: [0xff8558, 1.05], fog: [0xb08a96, 0.0135], cloud: 0.76, star: 0.18, win: 0.62, tint: 0xf2d0c8 },
  { t: 20.5, sky: [0x222a66, 0x584a86, 0xac6e8c], amb: [0x6f5f92, 0.54], light: [0xb08cd8, 0.62], fog: [0x6a5a88, 0.0160], cloud: 0.68, star: 0.42, win: 0.82, tint: 0xdcc6e0 },
  { t: 21.5, sky: [0x121a48, 0x1c2756, 0x2c3a68], amb: [0x3d4c7e, 0.48], light: [0xa8c0f0, 0.46], fog: [0x1e2a4e, 0.0170], cloud: 0.56, star: 0.80, win: 0.96, tint: 0xc9d5f2 },
  { t: 23.0, sky: [0x0b1334, 0x141e48, 0x202e5c], amb: [0x31406e, 0.46], light: [0x9fb4e6, 0.34], fog: [0x1a2442, 0.0170], cloud: 0.52, star: 0.92, win: 1.00, tint: 0xcad6f4 },
  { t: 24.0, sky: [0x0a1230, 0x121c44, 0x1e2c58], amb: [0x2f3d68, 0.46], light: [0x9fb4e6, 0.30], fog: [0x18223f, 0.017], cloud: 0.50, star: 0.95, win: 1.00, tint: 0xc8d4f2 },
];

// 预解析颜色，避免每帧 new
const KEYS = K.map((k) => ({
  t: k.t,
  sky: k.sky.map((c) => new THREE.Color(c)),
  amb: [new THREE.Color(k.amb[0]), k.amb[1]],
  light: [new THREE.Color(k.light[0]), k.light[1]],
  fog: [new THREE.Color(k.fog[0]), k.fog[1]],
  cloud: k.cloud, star: k.star, win: k.win,
  tint: new THREE.Color(k.tint),
}));

const smoothstep = (x) => x * x * (3 - 2 * x);
const lerp = (a, b, k) => a + (b - a) * k;

/**
 * @param {object} refs { scene, sun, hemi, sky, water, clouds, windowLight, windowPane }
 */
export function createDayNight(refs) {
  const scratch = {
    sky: [new THREE.Color(), new THREE.Color(), new THREE.Color()],
    amb: new THREE.Color(), ambI: 0,
    light: new THREE.Color(), lightI: 0,
    fog: new THREE.Color(), fogD: 0,
    cloud: 0, star: 0, win: 0, tint: new THREE.Color(),
  };

  let target = 9.5;
  let current = 9.5;

  /** 在某时刻采样整套参数（对关键帧做 smoothstep 插值） */
  function sample(t) {
    const h = ((t % 24) + 24) % 24;
    let i = 0;
    while (i < KEYS.length - 2 && KEYS[i + 1].t <= h) i++;
    const a = KEYS[i], b = KEYS[i + 1];
    const span = Math.max(b.t - a.t, 1e-4);
    const k = smoothstep(Math.min(Math.max((h - a.t) / span, 0), 1));

    for (let c = 0; c < 3; c++) scratch.sky[c].lerpColors(a.sky[c], b.sky[c], k);
    scratch.amb.lerpColors(a.amb[0], b.amb[0], k);
    scratch.ambI = lerp(a.amb[1], b.amb[1], k);
    scratch.light.lerpColors(a.light[0], b.light[0], k);
    scratch.lightI = lerp(a.light[1], b.light[1], k);
    scratch.fog.lerpColors(a.fog[0], b.fog[0], k);
    scratch.fogD = lerp(a.fog[1], b.fog[1], k);
    scratch.cloud = lerp(a.cloud, b.cloud, k);
    scratch.star = lerp(a.star, b.star, k);
    scratch.win = lerp(a.win, b.win, k);
    scratch.tint.lerpColors(a.tint, b.tint, k);
    return scratch;
  }

  /** 太阳/月亮方向（复用同一盏平行光） */
  function celestial(t) {
    const h = ((t % 24) + 24) % 24;
    const phase = (h - 6) / 12;                       // 6:00 → 0，18:00 → 1
    const elevSun = Math.sin(phase * Math.PI) * 62;   // 度
    const azi = 88 + phase * 184;                     // 东 → 南 → 西
    const isDay = elevSun >= 0;
    const elev = isDay ? elevSun : -elevSun;          // 夜里用月亮（对侧）
    const azimuth = isDay ? azi : azi + 180;
    const rad = Math.PI / 180;
    const y = Math.sin(elev * rad);
    const r = Math.cos(elev * rad);
    return {
      isDay,
      dir: new THREE.Vector3(Math.sin(azimuth * rad) * r, y, Math.cos(azimuth * rad) * r).normalize(),
      elev,
      // 日出/日落前后光强自然衰减（避免地平线以下的“鬼光”）
      horizonFade: Math.min(1, Math.max(0, Math.abs(elev) / 8)),
    };
  }

  /** 把参数写入场景 */
  function apply(s, sunInfo) {
    const { sky, sun, hemi, water, clouds, scene } = refs;
    // 卡通材质的手绘暗部染色方向与太阳一致
    if (refs.toonUniforms) refs.toonUniforms.uSunDir.value.copy(sunInfo.dir);

    // 天空
    if (sky) {
      sky.uTop.value.copy(s.sky[0]);
      sky.uMid.value.copy(s.sky[1]);
      sky.uHorizon.value.copy(s.sky[2]);
      sky.uSunDir.value.copy(sunInfo.dir);
      sky.uSunColor.value.copy(s.light);
      sky.uSunIntensity.value = Math.min(1, s.lightI / 2.0);
      sky.uStarOpacity.value = s.star;
    }

    // 环境光（半球光：天空色 + 草地反照）
    if (hemi) {
      hemi.color.copy(s.amb);
      hemi.intensity = s.ambI * 1.35;   // 抬亮环境光：卡通材质背光面需要足够底光
      hemi.groundColor.set(0x9cb47c).lerp(new THREE.Color(0x33406a), 1 - Math.min(1, s.ambI / 0.8));
    }

    // 太阳 / 月亮
    if (sun) {
      sun.color.copy(s.light);
      sun.intensity = s.lightI * (0.35 + 0.65 * sunInfo.horizonFade) * 0.86;
      const d = 60;
      sun.position.set(sunInfo.dir.x * d, Math.max(sunInfo.dir.y * d, 2.0), sunInfo.dir.z * d);
      sun.target.position.set(0, 0, 0);
      sun.target.updateMatrixWorld();
    }

    // 雾（场景 + 描边）
    if (scene && scene.fog) {
      scene.fog.color.copy(s.fog);
      scene.fog.density = s.fogD;
    }
    if (refs.outlineFog) {
      refs.outlineFog.color.value.copy(s.fog);
      refs.outlineFog.density.value = s.fogD;
    }

    // 云亮度
    if (clouds) clouds.setBrightness(s.cloud, s.light);

    // 小河：拾取天空色调
    if (water) water.setSkyTint(s.sky[2], s.sky[1], s.lightI, sunInfo.dir);

    // 木屋窗户 + 室内暖光（夜晚点亮）
    if (refs.cabin) refs.cabin.setWindowGlow(s.win);

    // 植被平涂亮度（草是 MeshBasicMaterial，需要外部给亮度）
    if (refs.vegetation) refs.vegetation.setLightLevel(s.amb, s.ambI, s.light, s.lightI);

    // 后期色调
    if (refs.composite) refs.composite.uniforms.uTint.value.copy(s.tint);
  }

  function applyCurrent() {
    const s = sample(current);
    apply(s, celestial(current));
  }

  return {
    get time() { return current; },
    get target() { return target; },
    /** 设置时间（滑块调用）：只改目标值，由 update 阻尼逼近 */
    setTime(t) {
      target = ((t % 24) + 24) % 24;
      // 跨 24/0 时选择更短的插值路径，避免“倒着绕一圈”
      if (Math.abs(target - current) > 12) current += (target - current > 0 ? 24 : -24);
    },
    setTimeImmediate(t) {
      target = current = ((t % 24) + 24) % 24;
      applyCurrent();
    },
    update(dt) {
      const diff = target - current;
      if (Math.abs(diff) > 1e-4) {
        // 指数阻尼：无论拖动多快都平滑过渡
        current += diff * (1 - Math.exp(-6.0 * dt));
      } else {
        current = target;
      }
      applyCurrent();
    },
    phase() { return phaseOf(target); },
    clock() { return formatClock(target); },
    get sunInfo() { return celestial(current); },
  };
}
