/**
 * renderer.js — WebGL 渲染器与画质档位
 *
 * 渲染配置（对应需求）：
 *  - antialias: true（MSAA 抗锯齿）；后处理再叠加采样帧缓冲
 *  - toneMapping: NoToneMapping —— 卡通平涂不需要胶片曲线，避免马卡龙色被压灰
 *  - 阴影：软阴影（PCFSoft）由唯一一盏方向光（太阳/月亮）投射
 *  - 自适应画质：帧率不足时逐级降低像素比 → 降低 MSAA，避免低端显卡掉帧
 */
import * as THREE from 'three';

/** 简单显卡档位识别（用于设定初始画质） */
function detectTier(renderer) {
  try {
    const gl = renderer.getContext();
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const s = String(dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER) || '');
    const low = /GT ?(710|720|730|620|630|640|220)|Intel.*(HD Graphics ([2-5]\d{3}|600)|UHD Graphics (600|605))|SwiftShader|llvmpipe|Software|Mali|Adreno|PowerVR|VideoCore/i.test(s);
    const high = /RTX|Radeon RX|GTX ?(9|10|16|20|30|40)\d0|Apple M\d|Iris Xe|Vega \d/i.test(s);
    return { name: s, level: low ? 0 : (high ? 2 : 1) };
  } catch (e) {
    return { name: 'unknown', level: 1 };
  }
}

const TIER_PRESET = [
  { pr: 1.0, prMin: 0.7, samples: 0, shadow: 1024 },  // 低端
  { pr: 1.4, prMin: 0.85, samples: 2, shadow: 2048 }, // 中端
  { pr: 1.75, prMin: 1.0, samples: 4, shadow: 2048 }, // 高端
];

export function createRenderer(container) {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
    stencil: false,
  });

  const tier = detectTier(renderer);
  const preset = TIER_PRESET[tier.level];

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, preset.pr));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = tier.level === 0 ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  /* ---- 自适应画质 ---- */
  let frames = 0, acc = 0, step = 0;
  let curPixelRatio = Math.min(window.devicePixelRatio || 1, preset.pr);
  const listeners = [];

  function onQualityChange(fn) { listeners.push(fn); }

  function reportFrame(dt) {
    frames++; acc += dt;
    if (frames < 90) return;
    const fps = frames / acc;
    frames = 0; acc = 0;
    if (fps < 46) {
      if (curPixelRatio > preset.prMin + 0.01) {
        curPixelRatio = Math.max(preset.prMin, curPixelRatio - 0.25);
        renderer.setPixelRatio(curPixelRatio);
        listeners.forEach((f) => f({ type: 'pixelRatio', value: curPixelRatio, fps }));
        step = Math.max(step, 1);
      } else if (step < 2) {
        step = 2;
        listeners.forEach((f) => f({ type: 'samples', value: 0, fps }));
      } else if (step < 3) {
        step = 3;
        renderer.shadowMap.enabled = false;
        listeners.forEach((f) => f({ type: 'shadows', value: false, fps }));
      }
    } else if (fps > 58 && step > 0) {
      if (curPixelRatio < Math.min(window.devicePixelRatio || 1, preset.pr) - 0.01) {
        curPixelRatio = Math.min(preset.pr, curPixelRatio + 0.15);
        renderer.setPixelRatio(curPixelRatio);
        listeners.forEach((f) => f({ type: 'pixelRatio', value: curPixelRatio, fps }));
      }
    }
  }

  return {
    renderer,
    tier,
    preset,
    onQualityChange,
    reportFrame,
    /** 帧率采样用于自适应画质 */
    get pixelRatio() { return curPixelRatio; },
    dispose() {
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
