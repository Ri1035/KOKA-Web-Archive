/**
 * skyDome.js — 卡通渐变天空穹顶
 *
 * 纯着色器实现：
 *  - 三段渐变色带（天顶 / 中段 / 地平线），颜色由昼夜系统逐帧写入
 *  - 柔和太阳光晕与卡通太阳圆盘（随太阳方向移动）
 *  - 程序化星点（按方向哈希分格生成，夜晚淡入、带轻微闪烁）—— 不使用任何贴图资源
 */
import * as THREE from 'three';

export function createSky(opt = {}) {
  const radius = opt.radius ?? 480;

  const uniforms = {
    uTop: { value: new THREE.Color(0x80c4f5) },
    uMid: { value: new THREE.Color(0xbadff8) },
    uHorizon: { value: new THREE.Color(0xe4f0f5) },
    uSunDir: { value: new THREE.Vector3(0.4, 0.8, 0.3) },
    uSunColor: { value: new THREE.Color(0xfffaf0) },
    uSunIntensity: { value: 1.0 },
    uStarOpacity: { value: 0.0 },
    uTime: { value: 0 },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: /* glsl */`
      varying vec3 vDir;
      void main(){
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */`
      uniform vec3 uTop;
      uniform vec3 uMid;
      uniform vec3 uHorizon;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform float uSunIntensity;
      uniform float uStarOpacity;
      uniform float uTime;
      varying vec3 vDir;

      float h31(vec3 p){
        return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453123);
      }

      void main(){
        vec3 d = normalize(vDir);
        float h = d.y;

        // 三段渐变：地平线 → 中段 → 天顶
        vec3 col = mix(uHorizon, uMid, smoothstep(-0.04, 0.30, h));
        col = mix(col, uTop, smoothstep(0.26, 0.78, h));

        // 地平线附近的柔和雾带（与场景雾衔接）
        col = mix(col, uHorizon, exp(-max(h, 0.0) * 9.0) * 0.55);

        // 星点：仅在夜晚可见，向上半球分布
        if (uStarOpacity > 0.001) {
          vec3 cell = floor(d * 120.0);
          float seed = h31(cell);
          float isStar = step(0.9968, seed);
          float twinkle = 0.55 + 0.45 * sin(uTime * 1.6 + seed * 90.0);
          float up = smoothstep(0.02, 0.35, h);
          col += vec3(0.92, 0.95, 1.0) * isStar * twinkle * up * uStarOpacity * 1.1;
        }

        // 太阳/月亮：柔和光晕 + 圆盘
        float sd = max(dot(d, normalize(uSunDir)), 0.0);
        float halo = pow(sd, 22.0) * 0.5 + pow(sd, 6.0) * 0.10;
        col += uSunColor * halo * uSunIntensity;
        float disc = smoothstep(0.9988, 0.9995, sd);
        col = mix(col, uSunColor * 1.15, disc * clamp(uSunIntensity * 1.2, 0.0, 1.0));

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 32, 18), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  mesh.name = 'skyDome';

  return { mesh, uniforms };
}
