/**
 * postfx.js — 轻量后处理管线
 *
 * 设计原则：**控制后处理开销**。这里只有两步：
 *  1) 主渲染（RenderPass，带 MSAA 采样帧缓冲 → 抗锯齿）
 *  2) 合成调色（轻微暗角 + 饱和度/对比微调，等价于“软 AO”观感上的柔和压暗）
 * 不使用 Bloom / SSAO 等重型 pass —— 卡通场景不需要发光溢出，
 * 真正的环境遮蔽通过顶点色烘焙（见 terrain.js / cabin.js 的 ao 计算）实现，零逐帧成本。
 */
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

/** 合成调色（在 OutputPass 之前，工作在线性空间） */
const CompositeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uVignette: { value: 0.42 },
    uSaturation: { value: 1.04 },
    uContrast: { value: 1.02 },
    uTint: { value: new THREE.Color(0xffffff) },
  },
  vertexShader: /* glsl */`
    varying vec2 vUv;
    void main(){
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse;
    uniform float uVignette;
    uniform float uSaturation;
    uniform float uContrast;
    uniform vec3 uTint;
    varying vec2 vUv;

    void main(){
      vec3 col = texture2D(tDiffuse, vUv).rgb;

      // 对比 / 饱和（保持马卡龙低饱和观感，仅微调）
      col = (col - 0.5) * uContrast + 0.5;
      float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(l), col, uSaturation);

      // 昼夜色调
      col *= uTint;

      // 柔和暗角：等效于画面边缘的“软 AO”观感压暗
      vec2 d = vUv - 0.5;
      col *= clamp(1.0 - dot(d, d) * uVignette, 0.0, 1.0);

      gl_FragColor = vec4(max(col, 0.0), 1.0);
    }
  `,
};

/**
 * @param {THREE.WebGLRenderer} renderer
 * @param {THREE.Scene} scene
 * @param {THREE.Camera} camera
 * @param {object} opt { samples: MSAA 采样数 }
 */
export function createPostFX(renderer, scene, camera, opt = {}) {
  const size = renderer.getDrawingBufferSize(new THREE.Vector2());
  const samples = opt.samples ?? 4;

  const rt = new THREE.WebGLRenderTarget(size.x, size.y, {
    type: THREE.HalfFloatType,
    samples,
  });

  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));

  const composite = new ShaderPass(CompositeShader);
  composer.addPass(composite);
  composer.addPass(new OutputPass());

  return {
    composer,
    composite,
    samples,
    setSize(w, h) { composer.setSize(w, h); },
    setSamples(n) {
      // 低端机降采样时同步降低 MSAA（重建渲染目标）
      if (rt.samples === n) return;
      rt.samples = n;
      rt.dispose();
    },
    dispose() {
      composer.dispose?.();
      rt.dispose();
    },
  };
}
