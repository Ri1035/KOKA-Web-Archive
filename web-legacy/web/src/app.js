// 迦勒底亚斯 v2 · 会动的网页
// 模型数据来自 assets/model-data.js（由 scripts/build.mjs 从 Blender 导出生成）；
// 材质按名字在此重建。three.js 由 esbuild 打包进 dist/app.js。
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

// ---------------------------------------------------------------- 状态
const params = new URLSearchParams(location.search);
const S = 2.0;                       // 场地倍率，与 build_scene.py 保持一致
const FLOOR_R = 24.0 * S;
// three 是 Y-up：Blender 的 (x, y, z) → three 的 (x, z, -y)。球心高度 13.5 m。
const ORB_CENTER = new THREE.Vector3(0, 13.5, 0);
const RING_CENTER = new THREE.Vector3(0, 14.9, 0);
const STATE = {
  time: 0,
  speed: 1,
  paused: false,
  autoTour: true,
  tourT: 0,
  quality: params.get('q') || 'high',
  bloom: true,
};
const animated = { rings: [], panels: [], orb: null, shell: null, halo: null, clock: null };

// ---------------------------------------------------------------- 工具
function b2t(v) { return new THREE.Vector3(v[0], v[2], -v[1]); }   // Blender → three
function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }

function b64ToBuf(b64) {
  const s = atob(b64);
  const u = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  return u.buffer;
}
function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

// ---------------------------------------------------------------- 材质
const GLSL_NOISE = /* glsl */`
vec3 hash3(vec2 p){
  vec3 p3 = fract(vec3(p.xyx) * vec3(.1031,.1030,.0973));
  p3 += dot(p3, p3.yxz + 33.33);
  return fract((p3.xxy + p3.yzz) * p3.zyx);
}
float hash21(vec2 p){
  vec3 p3 = fract(vec3(p.xyx) * .1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
// 返回 (到最近边缘距离, 细胞随机值)
vec2 voronoiEdge(vec2 x){
  vec2 n = floor(x), f = fract(x);
  vec2 mg, mr;
  float md = 8.0;
  for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){
    vec2 g = vec2(float(i), float(j));
    vec2 o = hash3(n + g).xy;
    vec2 r = g + o - f;
    float d = dot(r, r);
    if(d < md){ md = d; mr = r; mg = g; }
  }
  md = 8.0;
  for(int j=-2;j<=2;j++) for(int i=-2;i<=2;i++){
    vec2 g = mg + vec2(float(i), float(j));
    vec2 o = hash3(n + g).xy;
    vec2 r = g + o - f;
    if(dot(mr - r, mr - r) > 0.00001) md = min(md, dot(0.5 * (mr + r), normalize(r - mr)));
  }
  return vec2(md, hash21(n + mg));
}
float vnoise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f*f*(3.0-2.0*f);
  float a = hash21(i), b = hash21(i+vec2(1,0)), c = hash21(i+vec2(0,1)), d = hash21(i+vec2(1,1));
  return mix(mix(a,b,f.x), mix(c,d,f.x), f.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for(int i=0;i<4;i++){ v += a * vnoise(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return v;
}
`;

// 墙面板条：UV.x = 每块随机亮度，UV.y = 高度方向 → 固定周期亮带
function matSlat(stripeFreq) {
  const m = new THREE.ShaderMaterial({
    uniforms: { uFreq: { value: stripeFreq }, uGain: { value: 1.0 } },
    vertexShader: /* glsl */`
      varying vec2 vUv; varying vec3 vN;
      void main(){ vUv = uv; vN = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */`
      uniform float uFreq; uniform float uGain;
      varying vec2 vUv; varying vec3 vN;
      void main(){
        float f = fract(vUv.y * uFreq);
        float band = clamp(1.0 - f / 0.52, 0.0, 1.0);
        band = pow(band, 0.55);
        float lum = clamp((vUv.x + 0.3) * band, 0.0, 1.0);
        vec3 dark = vec3(0.002, 0.010, 0.075);
        vec3 bright = vec3(0.14, 0.46, 1.0);
        vec3 col = mix(dark, bright, lum) * 1.05 * uGain;
        float facing = clamp(dot(normalize(vN), vec3(0.0, 0.0, 1.0)), 0.0, 1.0);
        col *= 0.55 + 0.45 * facing;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  return m;
}

// 水面：Voronoi 裂纹发光 + 细胞深浅 + 流动；带对墙面/球体的解析反射
function matFloor(emblem) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uRadius: { value: FLOOR_R },
      uOrb: { value: ORB_CENTER.clone() },
      uOrbR: { value: 2.35 },
      uEmblem: { value: emblem },
      uHasEmblem: { value: emblem ? 1 : 0 },
      uEmblemRect: { value: new THREE.Vector4(0, 17.4 * S, 2.3 * S, 1.73 * S) }, // cx, cz, hw, hh
    },
    vertexShader: /* glsl */`
      uniform float uTime; uniform float uRadius;
      varying vec3 vWorld;
      void main(){
        vec3 p = position;
        float r = length(p.xz);
        // 几何起伏：环形波 + 噪声
        float wave = sin(r * 0.55 - uTime * 1.1) * 0.07 + sin(r * 0.23 + uTime * 0.6) * 0.05;
        p.y += wave * smoothstep(0.0, 6.0, r) * (1.0 - smoothstep(uRadius - 8.0, uRadius, r));
        vec4 w = modelMatrix * vec4(p, 1.0);
        vWorld = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */`
      uniform float uTime; uniform float uRadius;
      uniform vec3 uOrb; uniform float uOrbR;
      uniform sampler2D uEmblem; uniform float uHasEmblem;
      uniform vec4 uEmblemRect;
      varying vec3 vWorld;
      ${GLSL_NOISE}
      void main(){
        vec2 p = vWorld.xz;
        float r = length(p);
        // 旋流：坐标场绕圆台缓慢旋转 + 时间推进（4D 噪声的近似）
        float ang = uTime * 0.042;
        mat2 rot = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
        vec2 q = rot * p * 0.21;
        vec2 v = voronoiEdge(q + fbm(q * 0.8 + uTime * 0.05) * 0.35);
        float crack = smoothstep(0.05, 0.0, v.x);
        float patchMask = smoothstep(0.4, 0.72, fbm(q * 0.9 + uTime * 0.03));
        float crackLum = crack * patchMask;
        float haze = smoothstep(0.42, 0.78, fbm(q * 0.7 - uTime * 0.04));
        vec3 base = mix(vec3(0.004, 0.016, 0.16), vec3(0.010, 0.10, 0.42), haze);
        base = mix(base, vec3(0.0, 0.008, 0.09), v.y * 0.5);
        vec3 emis = mix(vec3(0.0, 0.012, 0.07), vec3(0.4, 0.92, 1.0), crackLum);
        float pulse = 1.0 + 0.18 * sin(uTime * 1.4);
        vec3 col = base + emis * crackLum * 1.5 * pulse + haze * 0.05;

        // 解析反射：视线在水面上的反射方向，对球体与环墙做简化求交
        vec3 V = normalize(cameraPosition - vWorld);
        vec3 N = normalize(vec3(
          -0.06 * cos(r * 0.55 - uTime * 1.1), 1.0,
          -0.06 * cos(r * 0.55 - uTime * 1.1)));
        vec3 R = reflect(-V, N);
        float fres = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 3.0);
        // 球体反射
        vec3 oc = uOrb - vWorld;
        float b = dot(oc, R);
        float c = dot(oc, oc) - uOrbR * uOrbR;
        float disc = b * b - c;
        vec3 refl = vec3(0.0);
        if(disc > 0.0 && b > 0.0){
          float t = b - sqrt(disc);
          vec3 hit = vWorld + R * t;
          float d = clamp(1.0 - length(hit - uOrb) / uOrbR, 0.0, 1.0);
          refl += vec3(0.2, 0.85, 1.0) * (0.25 + 0.9 * d);
        }
        // 环墙反射：反射方向与墙面圆柱求交，取该高度的条纹亮度
        float a = dot(R.xz, R.xz);
        if(a > 0.0001){
          float tt = (-dot(vWorld.xz, R.xz) + sqrt(dot(vWorld.xz, R.xz) * dot(vWorld.xz, R.xz)
                        - a * (dot(vWorld.xz, vWorld.xz) - uRadius * uRadius))) / a;
          vec3 hp = vWorld + R * tt;
          float band = pow(clamp(1.0 - fract(hp.y * 0.8) / 0.52, 0.0, 1.0), 0.55);
          refl += vec3(0.10, 0.36, 0.95) * band * 0.42;
        }
        col += refl * (0.06 + 0.28 * fres);

        // 徽纹
        if(uHasEmblem > 0.5){
          vec2 e = (p - uEmblemRect.xy) / uEmblemRect.zw;
          if(abs(e.x) < 1.0 && abs(e.y) < 1.0){
            float al = texture2D(uEmblem, e * 0.5 + 0.5).a;
            col = mix(col, vec3(0.0, 0.012, 0.07), al * 0.85);
          }
        }
        // 边缘压暗，融入外壳
        col *= 1.0 - smoothstep(uRadius - 6.0, uRadius, r) * 0.75;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
}

function matOrbCore() {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uGain: { value: 1.0 } },
    vertexShader: /* glsl */`
      varying vec3 vObj; varying vec3 vN; varying vec3 vV;
      void main(){
        vObj = position; vN = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform float uTime; uniform float uGain;
      varying vec3 vObj; varying vec3 vN; varying vec3 vV;
      ${GLSL_NOISE}
      void main(){
        vec3 n = normalize(vObj);
        vec2 uv = vec2(atan(n.z, n.x) * 0.9, n.y * 1.6);
        float swirl = fbm(uv * 1.4 + vec2(uTime * 0.05, -uTime * 0.03));
        float swirl2 = fbm(uv * 2.6 - vec2(uTime * 0.04, uTime * 0.06) + swirl);
        float facing = clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0);
        float lum = pow(facing, 0.9) * (0.4 + 0.6 * smoothstep(0.3, 0.72, swirl2));
        vec3 col = mix(vec3(0.0, 0.02, 0.30), vec3(0.20, 0.82, 1.0), clamp(lum, 0.0, 1.0));
        float breath = 1.0 + 0.16 * sin(uTime * 1.1);
        gl_FragColor = vec4(col * 1.9 * breath * uGain, 1.0);
      }`,
  });
}

function matOrbShell(alpha, tint) {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uAlpha: { value: alpha }, uTint: { value: tint } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    side: THREE.FrontSide,
    vertexShader: /* glsl */`
      varying vec3 vObj; varying vec3 vN; varying vec3 vV;
      void main(){
        vObj = position; vN = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform float uTime; uniform float uAlpha; uniform vec3 uTint;
      varying vec3 vObj; varying vec3 vN; varying vec3 vV;
      ${GLSL_NOISE}
      void main(){
        vec3 n = normalize(vObj);
        vec2 uv = vec2(atan(n.z, n.x) * 1.2, n.y * 2.0);
        float cloud = smoothstep(0.45, 0.75, fbm(uv * 1.8 + uTime * 0.06));
        float rim = pow(1.0 - clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0), 1.6);
        float a = cloud * (0.25 + 0.75 * rim) * uAlpha;
        gl_FragColor = vec4(uTint * a * 1.0, a);
      }`,
  });
}

function matHolo() {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uGain: { value: 1.0 } },
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: /* glsl */`
      varying vec2 vUv;
      void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */`
      uniform float uTime; uniform float uGain;
      varying vec2 vUv;
      void main(){
        float scan = mix(1.0, 0.6, step(0.5, fract(vUv.y * 22.0 - uTime * 0.6)));
        float ex = min(vUv.x, 1.0 - vUv.x), ey = min(vUv.y, 1.0 - vUv.y);
        float edge = mix(1.7, 1.0, smoothstep(0.0, 0.07, min(ex, ey)));
        float lum = scan * edge;
        vec3 col = vec3(0.3, 0.88, 1.0) * lum * 1.5 * uGain;
        gl_FragColor = vec4(col, clamp(lum * 0.6, 0.0, 1.0));
      }`,
  });
}

function matPanelMetal() {
  return new THREE.ShaderMaterial({
    vertexShader: /* glsl */`
      varying vec3 vObj; varying vec3 vN; varying vec3 vV;
      void main(){
        vObj = position; vN = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      varying vec3 vObj; varying vec3 vN; varying vec3 vV;
      void main(){
        // 扇区分缝 + 环缝（Blender 里按 XY 平面算，这里是 XZ）
        float ang = atan(vObj.z, vObj.x);
        float sect = fract(ang * 6.0 / 3.14159265);
        float seamA = smoothstep(0.47, 0.5, abs(sect - 0.5));
        float rad = length(vObj.xz);
        float ring = fract(rad * 0.3);
        float seamR = smoothstep(0.46, 0.5, abs(ring - 0.5));
        float seam = max(seamA, seamR);
        vec3 base = mix(vec3(0.10, 0.36, 0.78), vec3(0.008, 0.03, 0.16), seam);
        vec3 emis = mix(vec3(0.08, 0.4, 0.9), vec3(0.0, 0.04, 0.25), seam) * 0.3;
        float fres = pow(1.0 - clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0), 2.5);
        vec3 col = base * 0.45 + emis * 0.6 + vec3(0.1, 0.4, 0.9) * fres * 0.3;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
}

function matFlat(color, gain = 1.0) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: color.clone() }, uGain: { value: gain } },
    vertexShader: /* glsl */`
      void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */`
      uniform vec3 uColor; uniform float uGain;
      void main(){ gl_FragColor = vec4(uColor * uGain, 1.0); }`,
  });
}

function matRing() {
  return new THREE.ShaderMaterial({
    vertexShader: /* glsl */`
      varying vec3 vN; varying vec3 vV;
      void main(){
        vN = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      varying vec3 vN; varying vec3 vV;
      void main(){
        float f = 1.0 - clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0);
        vec3 col = vec3(0.010, 0.016, 0.045) + vec3(0.04, 0.3, 1.0) * pow(f, 2.4) * 0.9;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
}

// ---------------------------------------------------------------- 构建场景
async function build(scene) {
  // 数据由 assets/model-data.js 以全局变量注入（file:// 下 fetch 不可用）
  const DATA = window.__CHALDEAS_DATA;
  if (!DATA) throw new Error('缺少 assets/model-data.js，请先运行 node scripts/build.mjs');
  const manifest = DATA.manifest;
  const bin = b64ToBuf(DATA.modelB64);
  const emblemImg = await loadImage(DATA.emblemB64);
  const emblem = emblemImg
    ? new THREE.Texture(emblemImg) : null;
  if (emblem) { emblem.needsUpdate = true; emblem.flipY = false; }

  const stripeFreq = manifest.meta.stripeFreq || 0.8;
  const mats = {
    MAT_Wall_Slat: matSlat(stripeFreq),
    MAT_Wall_Dark: matFlat(new THREE.Vector3(0.004, 0.014, 0.07), 1.0),
    MAT_Panel_Metal: matPanelMetal(),
    MAT_Glow_Cyan: matFlat(new THREE.Vector3(0.2, 0.8, 1.0), 1.6),
    MAT_Walkway: matFlat(new THREE.Vector3(0.05, 0.24, 0.62), 0.75),
    MAT_Curb: matFlat(new THREE.Vector3(0.008, 0.025, 0.11), 1.0),
    MAT_Door_Frame: matFlat(new THREE.Vector3(0.01, 0.05, 0.22), 1.0),
    MAT_Ring_Dark: matRing(),
    MAT_Holo: matHolo(),
    MAT_Orb_Core: matOrbCore(),
    MAT_Orb_Shell: matOrbShell(0.22, new THREE.Vector3(0.1, 0.55, 1.0)),
    MAT_Orb_Halo: matOrbShell(0.14, new THREE.Vector3(0.2, 0.7, 1.0)),
    MAT_Orb_Highlight: matFlat(new THREE.Vector3(0.9, 0.98, 1.0), 1.8),
    MAT_Emblem: matFlat(new THREE.Vector3(0.0, 0.012, 0.07), 1.0),
  };

  const root = new THREE.Group();
  root.name = 'ChaldeasV2';
  scene.add(root);

  // Blender 世界矩阵 → three 矩阵（Blender Z-up → three Y-up：x→x, z→y, -y→z）
  const BASIS = new THREE.Matrix4().set(
    1, 0, 0, 0,
    0, 0, 1, 0,
    0, -1, 0, 0,
    0, 0, 0, 1);
  const BASIS_INV = BASIS.clone().invert();
  function blenderMatrixToThree(m) {
    const src = new THREE.Matrix4().set(
      m[0][0], m[0][1], m[0][2], m[0][3],
      m[1][0], m[1][1], m[1][2], m[1][3],
      m[2][0], m[2][1], m[2][2], m[2][3],
      m[3][0], m[3][1], m[3][2], m[3][3]);
    // M_three = BASIS · M_blender · BASIS⁻¹
    return new THREE.Matrix4().multiplyMatrices(BASIS, src).multiply(BASIS_INV);
  }

  for (const o of manifest.objects) {
    const pos = new Float32Array(bin, o.pos, o.vertexCount * 3);
    const nor = new Float32Array(bin, o.nor, o.vertexCount * 3);
    const uv = new Float32Array(bin, o.uv, o.vertexCount * 2);
    const idx = new Uint32Array(bin, o.idx, o.indexCount);
    // 顶点是对象局部坐标，同样做轴向转换
    for (let i = 0; i < o.vertexCount; i++) {
      const y = pos[i * 3 + 1], z = pos[i * 3 + 2];
      pos[i * 3 + 1] = z; pos[i * 3 + 2] = -y;
      const ny = nor[i * 3 + 1], nz = nor[i * 3 + 2];
      nor[i * 3 + 1] = nz; nor[i * 3 + 2] = -ny;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    const mat = mats[o.material] || matFlat(new THREE.Vector3(0.3, 0.3, 0.3));
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = o.name;
    const M = blenderMatrixToThree(o.matrix);

    if (o.name.startsWith('Orbit_Ring')) {
      // 顶点是平躺在局部 XY 的环（Blender），姿态在矩阵里。
      // 外层 group 承载 Blender 的倾斜姿态，内层 mesh 绕自身法线自转。
      const g = new THREE.Group();
      g.applyMatrix4(M);
      g.add(mesh);
      root.add(g);
      animated.rings.push({ group: g, mesh });
      continue;
    }
    if (o.name === 'CHALDEAS_Core' || o.name === 'CHALDEAS_Shell'
        || o.name === 'CHALDEAS_Halo') {
      // 球体：顶点已是局部坐标（球心在原点），直接用矩阵平移
      const g = new THREE.Group();
      g.applyMatrix4(M);
      g.add(mesh);
      root.add(g);
      if (o.name === 'CHALDEAS_Core') animated.orb = mesh;
      if (o.name === 'CHALDEAS_Shell') animated.shell = mesh;
      if (o.name === 'CHALDEAS_Halo') animated.halo = mesh;
      continue;
    }
    if (o.name.startsWith('HoloDisplay')) {
      // 面板顶点已烘进世界坐标（矩阵是单位阵），按几何中心做浮动
      const box = new THREE.Box3().setFromBufferAttribute(geo.attributes.position);
      const c = box.getCenter(new THREE.Vector3());
      geo.translate(-c.x, -c.y, -c.z);
      const g = new THREE.Group();
      g.position.copy(c);
      g.add(mesh);
      root.add(g);
      animated.panels.push({ group: g, baseY: c.y, phase: animated.panels.length * 1.3 });
      continue;
    }
    // 其余对象：顶点是世界坐标，直接用
    root.add(mesh);
  }

  // 水面：细分圆盘（网页自建，顶点位移）
  const floorGeo = new THREE.CircleGeometry(FLOOR_R, 160, 0, Math.PI * 2);
  floorGeo.rotateX(-Math.PI / 2);
  const floorMat = matFloor(emblem);
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.name = 'Chamber_Floor';
  root.add(floor);

  // 徽纹贴片（Blender 导出的四边形用图标贴图；这里改由水面 shader 绘制，隐藏原片）
  const emblemMesh = root.getObjectByName('Floor_Emblem');
  if (emblemMesh) emblemMesh.visible = false;

  animated.floorMat = floorMat;
  animated.mats = mats;
  return { manifest, root, mats };
}

// ---------------------------------------------------------------- 相机预设
// 坐标为 three 空间（Y-up）：相机在 +Z 方向（Blender 的 -Y），朝 -Z 看。
const PRESETS = {
  main:   { pos: new THREE.Vector3(0, 2.6 * S, 19.0 * S), target: new THREE.Vector3(0, 6.5, 0) },
  entry:  { pos: new THREE.Vector3(0, 9.0 * S, 52.0 * S), target: new THREE.Vector3(0, 10.0, 0) },
  orb:    { pos: new THREE.Vector3(0, 14.5, 17.0), target: ORB_CENTER.clone() },
  top:    { pos: new THREE.Vector3(0.01, 95, 0.01), target: new THREE.Vector3(0, 0, 0) },
  water:  { pos: new THREE.Vector3(0, 2.2, 24.0), target: new THREE.Vector3(0, 0.5, 0) },
};
const TOUR = ['main', 'water', 'orb', 'entry', 'top'];

// ---------------------------------------------------------------- 主程序
async function main() {
  const canvas = document.getElementById('view');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.82;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x01030c);
  scene.fog = new THREE.FogExp2(0x01030c, 0.0018);

  const camera = new THREE.PerspectiveCamera(90, 1920 / 1170, 0.1, 600);
  camera.position.copy(PRESETS.main.pos);

  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(PRESETS.main.target);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.maxPolarAngle = Math.PI * 0.495;
  controls.minDistance = 4;
  controls.maxDistance = 160;
  controls.update();

  const built = await build(scene);

  // 后期：泛光
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1920, 1170), 0.32, 0.5, 1.0);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  // ---- UI 绑定
  const $ = (id) => document.getElementById(id);
  const setActive = (name) => {
    document.querySelectorAll('[data-preset]').forEach((b) => {
      b.classList.toggle('on', b.dataset.preset === name);
    });
  };
  const flyTo = (name) => {
    const p = PRESETS[name];
    if (!p) return;
    STATE.autoTour = false;
    document.getElementById('tour').classList.remove('on');
    animateCamera(p.pos, p.target, 1.6);
    setActive(name);
  };
  let camAnim = null;
  function animateCamera(toPos, toTarget, dur) {
    camAnim = {
      t: 0, dur,
      fromPos: camera.position.clone(), fromTarget: controls.target.clone(),
      toPos: toPos.clone(), toTarget: toTarget.clone(),
    };
  }
  document.querySelectorAll('[data-preset]').forEach((b) => {
    b.addEventListener('click', () => flyTo(b.dataset.preset));
  });
  $('tour').addEventListener('click', (e) => {
    STATE.autoTour = !STATE.autoTour;
    e.currentTarget.classList.toggle('on', STATE.autoTour);
    if (STATE.autoTour) { STATE.tourT = 0; camAnim = null; }
  });
  $('pause').addEventListener('click', (e) => {
    STATE.paused = !STATE.paused;
    e.currentTarget.classList.toggle('on', STATE.paused);
    e.currentTarget.textContent = STATE.paused ? '继续' : '暂停';
  });
  $('bloom').addEventListener('click', (e) => {
    STATE.bloom = !STATE.bloom;
    e.currentTarget.classList.toggle('on', STATE.bloom);
  });
  $('speed').addEventListener('input', (e) => {
    STATE.speed = parseFloat(e.target.value);
    $('speedVal').textContent = STATE.speed.toFixed(1) + '×';
  });
  // 界面显隐由页面上的 #toggleHud 按钮（内联 onclick）负责，这里不重复绑定
  const hudBtn = $('toggleHud');
  if (hudBtn) {
    hudBtn.addEventListener('click', () => document.body.classList.toggle('no-hud'));
  }
  canvas.addEventListener('pointerdown', () => {
    if (STATE.autoTour) {
      STATE.autoTour = false;
      $('tour').classList.remove('on');
      camAnim = null;
    }
  });

  // ---- 尺寸
  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    camera.aspect = w / h;
    // 竖屏时放宽视角，保证球仪与场地都在画面内
    camera.fov = w >= h ? 62 : 82;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  // ---- 帧循环
  const clock = new THREE.Clock();
  let frames = 0, fpsT = 0;
  function tick() {
    requestAnimationFrame(tick);
    const rawDt = clock.getDelta();
    const dt = Math.min(rawDt, 0.1);
    if (!STATE.paused) STATE.time += dt * STATE.speed;
    const t = STATE.time;

    // 水面流动
    built.mats.MAT_Floor?.uniforms && (built.mats.MAT_Floor.uniforms.uTime.value = t);
    animated.floorMat.uniforms.uTime.value = t;

    // 轨道环自转：顶点是平躺的环，绕局部 Y（three）= 环自身法线转，
    // 倾斜姿态由外层 group 的矩阵保持，环不会甩飞。
    animated.rings.forEach((r, i) => {
      const sp = [0.16, -0.11, 0.21][i % 3];
      r.mesh.rotation.set(0, t * sp, 0);
    });
    // 球体：内核自转 + 呼吸（顶点是局部坐标，绕自身竖轴转）
    if (animated.orb) animated.orb.rotation.y = t * 0.12;
    if (animated.shell) animated.shell.rotation.y = -t * 0.07;
    built.mats.MAT_Orb_Core.uniforms.uTime.value = t;
    built.mats.MAT_Orb_Shell.uniforms.uTime.value = t;
    built.mats.MAT_Orb_Halo.uniforms.uTime.value = t;
    // 全息板上下浮动
    animated.panels.forEach((p) => {
      p.group.position.y = p.baseY + 0.18 * Math.sin(t * 0.9 + p.phase);
    });
    built.mats.MAT_Holo.uniforms.uTime.value = t;

    // 自动巡游
    if (STATE.autoTour) {
      STATE.tourT += dt;
      const seg = 9.0;
      const i = Math.floor(STATE.tourT / seg) % TOUR.length;
      const k = (STATE.tourT % seg) / seg;
      const name = TOUR[i];
      const p = PRESETS[name];
      const prev = PRESETS[TOUR[(i + TOUR.length - 1) % TOUR.length]];
      const e = k < 0.25 ? 0 : (k - 0.25) / 0.75;
      const s = e * e * (3 - 2 * e);
      camera.position.lerpVectors(prev.pos, p.pos, s);
      controls.target.lerpVectors(prev.target, p.target, s);
      // 缓慢环绕
      const orbit = Math.sin(STATE.tourT * 0.13) * 0.22;
      const off = camera.position.clone().sub(controls.target);
      off.applyAxisAngle(new THREE.Vector3(0, 1, 0), orbit);
      camera.position.copy(controls.target).add(off);
      setActive(name);
    } else if (camAnim) {
      camAnim.t += dt / camAnim.dur;
      const k = clamp(camAnim.t, 0, 1);
      const s = k * k * (3 - 2 * k);
      camera.position.lerpVectors(camAnim.fromPos, camAnim.toPos, s);
      controls.target.lerpVectors(camAnim.fromTarget, camAnim.toTarget, s);
      if (k >= 1) camAnim = null;
    }
    controls.update();

    if (STATE.bloom) composer.render();
    else renderer.render(scene, camera);

    // fps 用真实帧间隔累计（dt 被 clamp 到 0.1，会让读数偏低/异常）
    frames++;
    fpsT += rawDt;
    if (fpsT > 0.5) {
      $('fps').textContent = Math.round(frames / fpsT) + ' fps';
      frames = 0; fpsT = 0;
    }
  }

  // 加载完成
  document.body.classList.add('ready');
  $('loading').style.display = 'none';
  window.__chaldeas = { scene, camera, renderer, STATE, animated, PRESETS, flyTo };
  tick();
}

main().catch((err) => {
  console.error(err);
  const el = document.getElementById('loading');
  if (el) el.textContent = '加载失败：' + (err && err.message ? err.message : err);
});
