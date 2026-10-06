/**
 * river.js — 蜿蜒小河
 *
 * 水体表现：
 *  - 沿地形曲线生成一条带宽度的带状网格（低面数）
 *  - 自写着色器：多层正弦波做“持续缓慢流动的波纹”，波纹同时扰动明暗，形成柔和的流动高光带
 *  - 简易天空反射：按视线方向与法线的菲涅尔近似，把天空色调（由昼夜系统逐帧写入）混入水面
 *  - 岸边一圈更浅的“浅滩色”，让水陆衔接自然
 */
import * as THREE from 'three';
import { riverCurve, terrainHeight, riverWaterHeight, distToRiver } from './terrain.js';

export function createRiver(opt = {}) {
  const segments = opt.segments ?? 200;     // 沿河分段
  const across = opt.across ?? 6;           // 横向分段（低模）
  const halfWidth = opt.halfWidth ?? 3.1;

  // ---- 沿曲线采样，构建带状网格 ----
  const positions = [];
  const uvs = [];
  const indices = [];
  const normals = [];

  const up = new THREE.Vector3(0, 1, 0);
  const tangent = new THREE.Vector3();
  const side = new THREE.Vector3();
  const p = new THREE.Vector3();

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    riverCurve.getPointAt(t, p);
    riverCurve.getTangentAt(t, tangent);
    side.crossVectors(up, tangent).normalize();

    // 河宽随位置柔和变化（蜿蜒处略宽）
    const widthScale = 0.78 + 0.32 * Math.sin(t * Math.PI * 2.4 + 0.7);

    for (let j = 0; j <= across; j++) {
      const u = j / across;                       // 0..1 横向
      const off = (u - 0.5) * 2 * halfWidth * widthScale;
      const x = p.x + side.x * off;
      const z = p.z + side.z * off;

      // 水面高度：中心略高、两侧贴近岸边（视觉上像有厚度的水）
      const waterY = riverWaterHeight(p.x, p.z) - Math.pow(Math.abs(u - 0.5) * 2, 2.2) * 0.16;

      positions.push(x, waterY, z);
      uvs.push(u, t * 14.0);                      // v 方向拉长 → 波纹沿河流方向重复
      normals.push(0, 1, 0);
    }
  }

  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < across; j++) {
      const a = i * (across + 1) + j;
      const b = a + 1;
      const c = a + (across + 1);
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setIndex(indices);
  geo.computeBoundingSphere();

  const uniforms = {
    uTime: { value: 0 },
    uDeep: { value: new THREE.Color(0x6fb6d8) },     // 深水色
    uShallow: { value: new THREE.Color(0xbfe4ea) },  // 浅水色
    uSkyTop: { value: new THREE.Color(0x80c4f5) },   // 天空色（由昼夜系统写入）
    uSkyHorizon: { value: new THREE.Color(0xe4f0f5) },
    uSunDir: { value: new THREE.Vector3(0.4, 0.8, 0.3) },
    uSunPower: { value: 1.0 },
    uLightGain: { value: 1.0 },
    uFogColor: { value: new THREE.Color(0xe2f0f8) },
    uFogDensity: { value: 0.01 },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    fog: false,
    vertexShader: /* glsl */`
      varying vec2 vUv;
      varying vec3 vWPos;
      varying float vDepth;
      void main(){
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWPos = wp.xyz;
        vec4 mv = viewMatrix * wp;
        vDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */`
      uniform float uTime;
      uniform vec3 uDeep;
      uniform vec3 uShallow;
      uniform vec3 uSkyTop;
      uniform vec3 uSkyHorizon;
      uniform vec3 uSunDir;
      uniform float uSunPower;
      uniform float uLightGain;
      uniform vec3 uFogColor;
      uniform float uFogDensity;
      varying vec2 vUv;
      varying vec3 vWPos;
      varying float vDepth;

      // 三层不同频率/方向的正弦波，叠加成“缓慢流动”的波纹
      float ripple(vec2 uv, float t){
        float w = 0.0;
        w += sin(uv.x * 9.0  + uv.y * 2.2 + t * 0.55) * 0.50;
        w += sin(uv.x * -5.4 + uv.y * 5.1 + t * 0.82) * 0.32;
        w += sin(uv.x * 17.0 - uv.y * 3.4 + t * 1.15) * 0.18;
        return w;
      }

      void main(){
        float t = uTime;
        float r1 = ripple(vUv, t);
        float r2 = ripple(vUv * 1.7 + vec2(0.31, 0.12), t * 1.25);

        // 水面法线的简化扰动（用于反射与明暗）
        vec3 n = normalize(vec3(r1 * 0.055, 1.0, r2 * 0.045));

        // 菲涅尔近似：正视偏深水，掠射偏天空（柔和的“天空反射”）
        vec3 viewDir = normalize(cameraPosition - vWPos);
        float fres = pow(1.0 - clamp(dot(viewDir, n), 0.0, 1.0), 2.6);

        vec3 waterCol = mix(uDeep, uShallow, 0.35 + 0.35 * r1 * 0.5 + 0.3);
        vec3 skyCol = mix(uSkyHorizon, uSkyTop, 0.55);
        vec3 col = mix(waterCol, skyCol, clamp(fres * 0.95, 0.0, 0.66));

        // 流动的光带（不追求镜面高光，只是柔和的亮带，符合哑光卡通）
        float band = smoothstep(0.28, 0.95, r1 * 0.5 + 0.5) * 0.24;
        band += smoothstep(0.50, 1.0, r2 * 0.5 + 0.5) * 0.15;
        col += vec3(band) * clamp(uSunPower * 0.55, 0.05, 1.0);

        // 岸边浅滩泛白
        float edge = smoothstep(0.34, 0.5, abs(vUv.x - 0.5));
        col = mix(col, mix(uShallow, uSkyHorizon, 0.5), edge * 0.45);

        // 整体亮度增益（昼夜联动）
        col *= uLightGain;

        // 距离雾
        float fogF = 1.0 - exp(-uFogDensity * uFogDensity * vDepth * vDepth);
        col = mix(col, uFogColor, clamp(fogF, 0.0, 1.0));

        gl_FragColor = vec4(col, 0.96);
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, material);
  mesh.name = 'river';
  mesh.renderOrder = 1;
  mesh.receiveShadow = false;
  mesh.userData.toonOutline = false;

  /** 昼夜系统调用：写入天空色调与太阳强度 */
  function setSkyTint(horizon, mid, sunPower, sunDir) {
    uniforms.uSkyHorizon.value.copy(horizon);
    uniforms.uSkyTop.value.copy(mid);
    uniforms.uSunPower.value = sunPower;
    if (sunDir) uniforms.uSunDir.value.copy(sunDir);

    // 水的明度严格跟随天空亮度：夜晚自动压暗（避免夜里水面比天空还亮）
    const lum = 0.2126 * (horizon.r + mid.r) * 0.5
              + 0.7152 * (horizon.g + mid.g) * 0.5
              + 0.0722 * (horizon.b + mid.b) * 0.5;
    uniforms.uLightGain.value = Math.min(1.0, Math.max(0.14, lum * 8.0));

    // 水色偏青蓝，但整体仍受上面的亮度增益控制
    uniforms.uDeep.value.setHex(0x4f9cc6);
    uniforms.uShallow.value.setHex(0xa6dbe8);
  }

  function setFog(color, density) {
    uniforms.uFogColor.value.copy(color);
    uniforms.uFogDensity.value = density;
  }

  function update(dt) {
    uniforms.uTime.value += dt;
  }

  return { mesh, uniforms, setSkyTint, setFog, update, halfWidth };
}
