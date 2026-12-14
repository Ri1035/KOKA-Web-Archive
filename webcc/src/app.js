// 迦勒底亚斯 v2 · webcc 重制版
// ------------------------------------------------------------------
// 与 web/ 共用同一份模型数据（assets/model-data.js），渲染层全部重写：
//   · 墙面：按面朝向分层着色 + 球仪照明 + 数据闪烁 + 上行扫描带
//   · 水面：真实平面反射（Reflector）+ 六边形地砖 + 灵子裂纹 + 涟漪
//   · 球仪：三维噪声大陆 / 经纬网 / 云层，外壳全息网格，体积辉光
//   · 轨道环：枪灰金属 + 球仪高光 + 流动刻纹
//   · 全息板：程序化界面内容（边框 / 文本行 / 波形 / 扫描）
//   · 后期：泛光 → 体积光束 + 色差 + 暗角 + 颗粒 → ACES
//   · 镜头：开场点亮、柱坐标插值巡游、漂移
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';

// ---------------------------------------------------------------- 常量 / 状态
const params = new URLSearchParams(location.search);
const S = 2.0;
const FLOOR_R = 24.0 * S;
const ORB_CENTER = new THREE.Vector3(0, 13.5, 0);
const RING_RADIUS = { Orbit_Ring_A: 9.3, Orbit_Ring_B: 8.1, Orbit_Ring_C: 6.9 };
const LOW = params.get('q') === 'low';

const STATE = {
  time: parseFloat(params.get('t') || '0'),
  speed: 1,
  paused: false,
  autoTour: params.get('tour') !== '0',
  bloom: true,
  intro: params.get('nointro') === null,
};

// 所有材质共享的 uniform（同一对象引用，改一处全局生效）
const U = {
  uTime: { value: 0 },
  uReveal: { value: 0 },   // 开场：墙面自下而上点亮
  uPower: { value: 0 },    // 开场：球仪能量
  uOrb: { value: ORB_CENTER.clone() },
};
const common = (extra = {}) => ({ ...extra, uTime: U.uTime, uReveal: U.uReveal, uPower: U.uPower, uOrb: U.uOrb });

const animated = { rings: [], panels: [], orb: null, shell: null, particles: null };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const smooth = (k) => k * k * (3 - 2 * k);
const easeInOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const boot = (t, s, p) => window.__boot && window.__boot(t, s, p);
const frame = () => new Promise((r) => requestAnimationFrame(() => r()));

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

// ---------------------------------------------------------------- GLSL 公共块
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
float hash31(vec3 p){
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}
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
float vnoise3(vec3 p){
  vec3 i = floor(p), f = fract(p);
  f = f*f*(3.0-2.0*f);
  float n000 = hash31(i),               n100 = hash31(i+vec3(1,0,0));
  float n010 = hash31(i+vec3(0,1,0)),   n110 = hash31(i+vec3(1,1,0));
  float n001 = hash31(i+vec3(0,0,1)),   n101 = hash31(i+vec3(1,0,1));
  float n011 = hash31(i+vec3(0,1,1)),   n111 = hash31(i+vec3(1,1,1));
  return mix(mix(mix(n000,n100,f.x), mix(n010,n110,f.x), f.y),
             mix(mix(n001,n101,f.x), mix(n011,n111,f.x), f.y), f.z);
}
float fbm3(vec3 p){
  float v = 0.0, a = 0.5;
  for(int i=0;i<5;i++){ v += a * vnoise3(p); p = p * 2.02 + vec3(11.3, 7.1, 3.7); a *= 0.5; }
  return v;
}
`;

// 球仪点光源 + 距离雾，所有场景材质共用
const GLSL_COMMON = /* glsl */`
uniform float uTime; uniform float uReveal; uniform float uPower; uniform vec3 uOrb;
vec3 orbLight(vec3 P, vec3 N){
  vec3 L = uOrb - P;
  float d2 = dot(L, L);
  L *= inversesqrt(d2);
  float ndl = max(dot(N, L), 0.0);
  return vec3(0.30, 0.72, 1.0) * ndl * (90.0 / (90.0 + d2)) * uPower;
}
vec3 haze(vec3 col, vec3 P){
  float d = length(cameraPosition - P);
  float f = 1.0 - exp(-d * 0.0065);
  vec3 hz = mix(vec3(0.003, 0.016, 0.08), vec3(0.008, 0.045, 0.17), smoothstep(0.0, 40.0, P.y));
  return mix(col, hz, f * 0.4);
}
`;

const VS_WORLD = /* glsl */`
  varying vec2 vUv; varying vec3 vW; varying vec3 vN;
  void main(){
    vUv = uv;
    vec4 w = modelMatrix * vec4(position, 1.0);
    vW = w.xyz;
    vN = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;

const FS_HEAD = (extra = '') => `${extra}\n${GLSL_NOISE}\n${GLSL_COMMON}\nvarying vec2 vUv; varying vec3 vW; varying vec3 vN;\n`;

// ---------------------------------------------------------------- 材质
// 墙面板条：UV.x = 每块随机亮度，UV.y = 世界高度 + 每块随机相位
function matSlat(stripeFreq) {
  return new THREE.ShaderMaterial({
    uniforms: common({ uFreq: { value: stripeFreq } }),
    vertexShader: VS_WORLD,
    fragmentShader: FS_HEAD('uniform float uFreq;') + /* glsl */`
      void main(){
        vec3 N = normalize(vN);
        vec2 rad = normalize(vW.xz + 1e-4);
        float inward = -dot(N.xz, rad);
        float u = vUv.x;
        float phase = floor((vUv.y - vW.y) * 128.0 + 0.5);
        float id = hash21(vec2(floor(u * 40.0 + 0.5), phase));
        float y = vW.y;

        // 条纹：亮板 + 暗缝，板的上沿有一道高光唇边
        float f = fract(vUv.y * uFreq);
        float plank = smoothstep(0.0, 0.03, f) * (1.0 - smoothstep(0.56, 0.6, f));
        float grad = mix(0.35, 1.0, smoothstep(0.02, 0.58, f));
        float lip = smoothstep(0.50, 0.57, f) * (1.0 - smoothstep(0.57, 0.6, f));
        float val = 0.34 + 0.66 * u;
        float lum = plank * grad * val;

        vec3 cDark = vec3(0.001, 0.004, 0.026);
        vec3 cMid  = vec3(0.015, 0.130, 0.580);
        vec3 cHi   = vec3(0.140, 0.540, 1.000);
        vec3 front = mix(cDark, cMid, smoothstep(0.0, 0.48, lum));
        front = mix(front, cHi, smoothstep(0.42, 1.0, lum));
        front += vec3(0.36, 0.82, 1.0) * lip * val * 0.44;

        float isTop = smoothstep(0.6, 0.9, N.y);
        float isBot = smoothstep(0.6, 0.9, -N.y);
        float isFront = smoothstep(0.5, 0.85, inward);
        vec3 side = front * 0.15 + cDark;
        vec3 top = mix(vec3(0.015, 0.10, 0.42), vec3(0.14, 0.52, 0.96), val) * 0.84;
        vec3 col = mix(side, front, isFront);
        col = mix(col, top, isTop);
        col = mix(col, cDark * 0.4, isBot);

        // 垂直分布：底部留出深邃暗带衬托圆台与水面，中段明亮，顶部收拢
        float hmask = smoothstep(1.8, 10.5, y) * (1.0 - 0.38 * smoothstep(44.0, 76.0, y));
        col *= 0.06 + 0.94 * hmask;

        // 球仪照明（板面越亮反应越强）
        col += orbLight(vW, N) * (0.14 + 0.86 * lum) * 0.95;

        // 轻微灵子呼吸脉动与缓慢上行扫描（量化块 ID 避免像素噪点）
        float blink = step(0.955, id) * smoothstep(0.4, 1.0, sin(uTime * (0.6 + id * 1.6) + id * 50.0));
        col += vec3(0.24, 0.72, 1.0) * blink * plank * 0.18;
        float sy = mod(uTime * 4.5, 130.0) - 25.0;
        float scan = exp(-pow((y - sy) / 1.8, 2.0));
        col += vec3(0.16, 0.56, 1.0) * scan * (0.08 + 0.55 * plank) * isFront * 0.24;

        // 开场点亮
        float fy = uReveal * 105.0 - 12.0;
        float lit = 1.0 - smoothstep(fy - 7.0, fy, y);
        float edge = exp(-pow((y - fy + 3.5) / 1.6, 2.0)) * step(0.001, uReveal) * (1.0 - step(0.999, uReveal));
        col = col * mix(0.03, 1.0, lit) + vec3(0.4, 0.9, 1.0) * edge * 1.6 * (0.3 + 0.7 * isFront);

        gl_FragColor = vec4(haze(col, vW), 1.0);
      }`,
  });
}

function matWallDark() {
  return new THREE.ShaderMaterial({
    uniforms: common(),
    vertexShader: VS_WORLD,
    fragmentShader: FS_HEAD() + /* glsl */`
      void main(){
        vec3 N = normalize(vN);
        float ang = atan(vW.z, vW.x);
        float rib = 1.0 - smoothstep(0.0, 0.03, abs(fract(ang * 36.0 / 6.2831853) - 0.5));
        float band = 1.0 - smoothstep(0.0, 0.04, abs(fract(vW.y * 0.12) - 0.5));
        vec3 col = vec3(0.002, 0.007, 0.032) * (0.85 + 0.3 * smoothstep(0.0, 55.0, vW.y));
        col += vec3(0.005, 0.020, 0.085) * max(rib * 0.45, band * 0.3);
        col += orbLight(vW, N) * 0.08;
        col *= mix(0.2, 1.0, smoothstep(0.0, 0.5, uReveal));
        gl_FragColor = vec4(haze(col, vW), 1.0);
      }`,
  });
}

function matGlow(color, gain) {
  return new THREE.ShaderMaterial({
    uniforms: common({ uColor: { value: color }, uGain: { value: gain } }),
    vertexShader: VS_WORLD,
    fragmentShader: FS_HEAD('uniform vec3 uColor; uniform float uGain;') + /* glsl */`
      void main(){
        float pulse = 0.82 + 0.18 * sin(uTime * 1.6 - length(vW.xz) * 0.12);
        vec3 col = uColor * uGain * pulse * smoothstep(0.15, 0.55, uReveal);
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
}

// 圆台 / 地缘：扇区缝 + 环缝，顶面受球仪照亮，侧面竖向渐变，假环境反射
function matPanelMetal() {
  return new THREE.ShaderMaterial({
    uniforms: common(),
    vertexShader: VS_WORLD,
    fragmentShader: FS_HEAD() + /* glsl */`
      void main(){
        vec3 N = normalize(vN);
        vec3 V = normalize(cameraPosition - vW);
        float r = length(vW.xz);
        float ang = atan(vW.z, vW.x);
        float sect = fract(ang * 24.0 / 6.2831853);
        float arc = min(sect, 1.0 - sect) * 6.2831853 * r / 24.0;
        float seamA = 1.0 - smoothstep(0.02, 0.07, arc);
        float fr = fract(r / 1.6);
        float seamR = 1.0 - smoothstep(0.02, 0.07, min(fr, 1.0 - fr) * 1.6);
        float isTop = smoothstep(0.5, 0.8, N.y);

        float seamFade = smoothstep(2.4, 4.2, r);
        vec3 topC = vec3(0.08, 0.34, 0.76) * (0.58 + 0.12 * hash21(vec2(floor(ang * 24.0 / 6.2831853), floor(r / 1.6))));
        topC *= 1.0 - 0.58 * max(seamA, seamR) * seamFade;
        float wave = exp(-pow((r - mod(uTime * 4.0, 34.0)) / 1.3, 2.0));
        topC += vec3(0.25, 0.80, 1.0) * seamR * seamFade * wave * 0.85;

        vec3 sideC = vec3(0.025, 0.12, 0.38) * (0.35 + 0.85 * smoothstep(0.0, 1.8, vW.y));
        sideC *= 1.0 - 0.55 * seamA;
        vec3 col = mix(sideC, topC, isTop);

        col += orbLight(vW, N) * 0.72;
        vec3 R = reflect(-V, N);
        float fres = pow(1.0 - max(dot(N, V), 0.0), 3.6);
        vec3 env = vec3(0.10, 0.42, 0.96) * smoothstep(-0.15, 0.45, R.y) * (0.55 + 0.45 * step(0.45, fract(R.y * 16.0)));
        col += env * (0.08 + fres * 0.9);
        col *= mix(0.05, 1.0, smoothstep(0.1, 0.5, uReveal));
        gl_FragColor = vec4(haze(col, vW), 1.0);
      }`,
  });
}

// 中央圆台中心光井：深邃光学暗井 + 内环刻度 + 外圈亮青光环
function matDaisCore() {
  return new THREE.ShaderMaterial({
    uniforms: common(),
    vertexShader: VS_WORLD,
    fragmentShader: FS_HEAD() + /* glsl */`
      void main(){
        float r = length(vW.xz);
        float ang = atan(vW.z, vW.x);
        float well = smoothstep(2.15, 2.35, r);
        float rim = smoothstep(2.20, 2.36, r) * (1.0 - smoothstep(2.75, 2.95, r));
        float innerRing = 1.0 - smoothstep(0.02, 0.06, abs(r - 1.35));
        float tick = step(0.45, fract(ang * 12.0 / 6.2831853 + uTime * 0.08)) * (1.0 - smoothstep(0.025, 0.06, abs(r - 1.75)));
        vec3 pit = vec3(0.001, 0.008, 0.040) + vec3(0.06, 0.38, 0.90) * (innerRing * 0.40 + tick * 0.22);
        vec3 ring = vec3(0.24, 0.84, 1.0) * 1.45 * (0.88 + 0.12 * sin(uTime * 1.5));
        vec3 col = mix(pit, ring, max(well * 0.25, rim));
        col *= smoothstep(0.15, 0.55, uReveal);
        gl_FragColor = vec4(haze(col, vW), 1.0);
      }`,
  });
}

// 步道：分格面板 + 地面徽纹 + 朝圆台流动的光脉 + 球仪倒影
function matWalkway(emblem) {
  return new THREE.ShaderMaterial({
    uniforms: common({
      uEmblem: { value: emblem },
      uHasEmblem: { value: emblem ? 1 : 0 },
      uEmblemRect: { value: new THREE.Vector4(0, 26.2, 2.85, 3.80) },   // cx, cz, 半宽(x), 半长(z)
    }),
    vertexShader: VS_WORLD,
    fragmentShader: FS_HEAD('uniform sampler2D uEmblem; uniform float uHasEmblem; uniform vec4 uEmblemRect;') + /* glsl */`
      void main(){
        vec3 N = normalize(vN);
        vec3 V = normalize(cameraPosition - vW);
        vec2 p = vW.xz;
        float isTop = smoothstep(0.5, 0.8, N.y);
        float fz = fract(p.y / 3.2);
        float seamZ = 1.0 - smoothstep(0.015, 0.05, min(fz, 1.0 - fz) * 3.2);
        float seamX = 1.0 - smoothstep(0.015, 0.05, abs(abs(p.x) - 1.3));
        float pid = hash21(vec2(floor(p.y / 3.2), step(1.3, abs(p.x)) + sign(p.x)));
        vec3 col = vec3(0.05, 0.25, 0.68) * (0.85 + 0.22 * pid);
        col *= 0.65 + 0.55 * smoothstep(46.0, 18.0, p.y);
        col *= 1.0 - 0.55 * max(seamZ, seamX);

        // 光脉
        float k = fract(p.y * 0.035 + uTime * 0.16);
        col += vec3(0.15, 0.55, 1.0) * exp(-pow((k - 0.5) * 16.0, 2.0)) * 0.22 * (1.0 - step(1.3, abs(p.x)));

        // 球仪在拉丝金属步道上的柔和纵向高光倒影（消除硬圆盘边缘）
        vec3 R = reflect(-V, N);
        float tHit = (uOrb.y - vW.y) / max(R.y, 0.05);
        vec3 hit = vW + R * tHit;
        vec2 dh = (hit.xz - uOrb.xz) * vec2(1.0, 0.38);
        float specRefl = exp(-dot(dh, dh) * 0.085) * smoothstep(0.02, 0.22, R.y) * smoothstep(25.0, 16.0, abs(p.y - 25.0) * 0.45);
        col += vec3(0.18, 0.72, 1.0) * specRefl * 0.42 * uPower;
        float fres = pow(1.0 - max(dot(N, V), 0.0), 4.0);
        col += vec3(0.06, 0.28, 0.8) * fres * 0.5;

        // 徽纹
        if(uHasEmblem > 0.5){
          vec2 e = (p - uEmblemRect.xy) / uEmblemRect.zw;
          if(abs(e.x) < 1.0 && abs(e.y) < 1.0){
            float a = texture2D(uEmblem, vec2(0.5 - e.y * 0.5, 0.5 + e.x * 0.5)).a;
            col = mix(col, vec3(0.004, 0.02, 0.10), a * 0.85 * isTop);
            col += vec3(0.2, 0.7, 1.0) * a * isTop * 0.05 * (1.0 + sin(uTime * 1.3));
          }
        }
        vec3 sideC = vec3(0.02, 0.08, 0.26);
        col = mix(sideC, col, isTop);
        col += orbLight(vW, N) * 0.35;
        col *= mix(0.05, 1.0, smoothstep(0.1, 0.5, uReveal));
        gl_FragColor = vec4(haze(col, vW), 1.0);
      }`,
  });
}

function matCurb(color) {
  return new THREE.ShaderMaterial({
    uniforms: common({ uColor: { value: color } }),
    vertexShader: VS_WORLD,
    fragmentShader: FS_HEAD('uniform vec3 uColor;') + /* glsl */`
      void main(){
        vec3 N = normalize(vN);
        vec3 V = normalize(cameraPosition - vW);
        float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);
        vec3 col = uColor * (0.7 + 0.5 * smoothstep(0.3, 0.9, N.y));
        col += orbLight(vW, N) * 0.18 + vec3(0.05, 0.3, 0.9) * fres * 0.22;
        col *= mix(0.1, 1.0, smoothstep(0.1, 0.5, uReveal));
        gl_FragColor = vec4(haze(col, vW), 1.0);
      }`,
  });
}

// 水面：Reflector 提供真实平面反射贴图（tDiffuse / textureMatrix）
function floorShader() {
  return {
    name: 'ChaldeasWater',
    uniforms: {
      color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null },
      uRadius: { value: FLOOR_R },
      uTime: { value: 0 }, uReveal: { value: 0 }, uPower: { value: 0 }, uOrb: { value: ORB_CENTER.clone() },
    },
    vertexShader: /* glsl */`
      uniform mat4 textureMatrix;
      varying vec4 vRuv; varying vec3 vW;
      void main(){
        vRuv = textureMatrix * vec4(position, 1.0);
        vec4 w = modelMatrix * vec4(position, 1.0);
        vW = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uRadius;
      varying vec4 vRuv; varying vec3 vW;
      ${GLSL_NOISE}
      ${GLSL_COMMON}
      float hgt(vec2 p){
        return vnoise(p * 0.42 + vec2(uTime * 0.11, uTime * 0.05))
             + 0.5 * vnoise(p * 1.05 - vec2(uTime * 0.08, -uTime * 0.13));
      }
      vec4 hexCell(vec2 p){
        const vec2 s = vec2(1.0, 1.7320508);
        vec4 hC = floor(vec4(p, p - vec2(0.5, 1.0)) / s.xyxy) + 0.5;
        vec4 h = vec4(p - hC.xy * s, p - (hC.zw + 0.5) * s);
        vec4 c = dot(h.xy, h.xy) < dot(h.zw, h.zw) ? vec4(h.xy, hC.xy) : vec4(h.zw, hC.zw + 0.5);
        vec2 a = abs(c.xy);
        return vec4(0.5 - max(dot(a, s * 0.5), a.x), c.zw, c.y);
      }
      void main(){
        vec2 p = vW.xz;
        float r = length(p);

        // 水面法线
        float e = 0.2;
        float h0 = hgt(p), hx = hgt(p + vec2(e, 0.0)), hz = hgt(p + vec2(0.0, e));
        vec3 N = normalize(vec3(-(hx - h0) / e * 0.10, 1.0, -(hz - h0) / e * 0.10));
        vec3 V = normalize(cameraPosition - vW);
        float F = 0.06 + 0.94 * pow(1.0 - max(dot(N, V), 0.0), 5.0);

        // 平面反射（法线扰动，俯视时自动减弱扰动以免产生条状畸变）
        float ndv = max(dot(N, V), 0.0);
        vec4 ruv = vRuv;
        ruv.xy += N.xz * ruv.w * mix(0.09, 0.025, ndv * ndv);
        vec3 refl = texture2DProj(tDiffuse, ruv).rgb;

        // 六边形地砖：深邃钴蓝底色 + 清晰镶边
        vec4 hc = hexCell(p / 4.4);
        float cid = hash21(hc.yz);
        float tileLine = 1.0 - smoothstep(0.0, 0.032, hc.x);
        float seam = 1.0 - smoothstep(0.0, 0.012, hc.x);
        vec3 deep = vec3(0.002, 0.014, 0.095);
        vec3 shallow = vec3(0.010, 0.080, 0.36);
        vec3 base = mix(deep, shallow, 0.22 + 0.58 * cid * smoothstep(-0.7, 0.6, hc.w * (cid > 0.5 ? 1.0 : -1.0)));
        base *= 1.0 - 0.68 * tileLine;
        base += vec3(0.06, 0.30, 0.72) * seam * 0.24;

        // 灵子裂纹：域扭曲 Voronoi 边缘，亮白青核 + 幽蓝电光晕
        float ang = uTime * 0.03;
        mat2 rot = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
        vec2 q = rot * p * 0.13;
        vec2 warp = vec2(fbm(q * 1.3 + uTime * 0.04), fbm(q * 1.3 + 7.7 - uTime * 0.035)) - 0.5;
        vec2 v = voronoiEdge(q + warp * 0.6);
        float crack = 1.0 - smoothstep(0.0, 0.015, v.x);
        float crackGlow = 1.0 - smoothstep(0.0, 0.17, v.x);
        float patchM = smoothstep(0.47, 0.71, fbm(q * 0.8 + vec2(uTime * 0.025, -uTime * 0.02)));
        float flick = 0.72 + 0.28 * sin(uTime * 2.1 + v.y * 40.0);
        vec3 crackCol = (vec3(0.75, 0.96, 1.0) * crack * 1.75 + vec3(0.05, 0.36, 1.0) * crackGlow * 0.26) * patchM * flick;

        // 圆台外缘向外扩散的涟漪
        float rr = mod(uTime * 4.5, 30.0);
        float ripple = exp(-pow((r - 22.6 - rr) / 1.4, 2.0)) * (1.0 - rr / 30.0);

        vec3 ol = orbLight(vW, vec3(0.0, 1.0, 0.0));
        vec3 col = base * (1.0 + ol * 1.25);
        col = col * (1.0 - F * 0.42) + refl * (0.28 + 0.58 * F);
        col += crackCol + vec3(0.18, 0.65, 1.0) * ripple * 0.22;
        col *= 1.0 - smoothstep(uRadius - 5.0, uRadius, r) * 0.65;
        col *= mix(0.04, 1.0, smoothstep(0.1, 0.45, uReveal));
        gl_FragColor = vec4(haze(col, vW), 1.0);
      }`,
  };
}

// 轨道环：枪灰金属，朝球一侧受光，环面中线有流动刻纹
function matRing(radius, seed) {
  return new THREE.ShaderMaterial({
    uniforms: common({ uR: { value: radius }, uSeed: { value: seed } }),
    vertexShader: /* glsl */`
      varying vec3 vObj; varying vec3 vW; varying vec3 vN; varying vec3 vNo;
      void main(){
        vObj = position; vNo = normal;
        vec4 w = modelMatrix * vec4(position, 1.0);
        vW = w.xyz;
        vN = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: `uniform float uR; uniform float uSeed;
      varying vec3 vObj; varying vec3 vW; varying vec3 vN; varying vec3 vNo;
      ${GLSL_NOISE}
      ${GLSL_COMMON}
      void main(){
        vec3 N = normalize(vN);
        vec3 V = normalize(cameraPosition - vW);
        vec3 Lv = uOrb - vW;
        float dist = length(Lv);
        vec3 L = Lv / dist;
        float ndl = max(dot(N, L), 0.0);
        vec3 H = normalize(L + V);
        float spec = pow(max(dot(N, H), 0.0), 70.0);
        float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);
        vec3 R = reflect(-V, N);
        vec3 env = vec3(0.06, 0.26, 0.75) * smoothstep(-0.3, 0.5, R.y) * (0.5 + 0.5 * step(0.45, fract(R.y * 12.0 + R.x * 2.0)));

        vec3 col = vec3(0.005, 0.009, 0.024);
        col += vec3(0.04, 0.26, 0.95) * ndl * (6.0 / dist) * 0.24 * uPower;
        col += vec3(0.48, 0.86, 1.0) * spec * 0.75 * uPower;
        col += env * (0.04 + 0.34 * fres);
        col += vec3(0.03, 0.22, 0.88) * fres * 0.22;

        // 精密加工微刻线：保留深沉黑色金属轮廓，仅在近景可见极细青色刻度线
        float r = length(vObj.xz);
        float flatFace = smoothstep(0.7, 0.9, abs(vNo.y));
        float rimFace = 1.0 - smoothstep(0.3, 0.6, abs(vNo.y));
        float groove = flatFace * (1.0 - smoothstep(0.012, 0.024, abs(r - uR))) * 0.55;
        groove += flatFace * (1.0 - smoothstep(0.005, 0.011, abs(abs(r - uR) - 0.30))) * 0.25;
        groove += rimFace * step(uR, r) * (1.0 - smoothstep(0.009, 0.018, abs(vObj.y))) * 0.4;
        float a = atan(vObj.z, vObj.x) / 6.2831853 + 0.5;
        float s = a * 96.0 + uTime * (0.35 + uSeed * 0.2);
        float cell = floor(s);
        float on = step(0.42, hash21(vec2(cell, uSeed))) * smoothstep(0.0, 0.08, fract(s)) * (1.0 - smoothstep(0.65, 0.75, fract(s)));
        float pulse = 0.6 + 0.4 * sin(a * 6.2831853 * 2.0 - uTime * 0.9 + uSeed);
        col += vec3(0.14, 0.62, 1.0) * groove * (0.15 + 0.85 * on) * pulse * 0.24 * uPower;

        gl_FragColor = vec4(haze(col, vW), 1.0);
      }`,
  });
}

// 球仪内核：深湛海蓝 + 清晰荧光大陆与海岸线 + 经纬网 + 青色焦核（不白爆）
function matOrbCore() {
  return new THREE.ShaderMaterial({
    uniforms: common(),
    vertexShader: /* glsl */`
      varying vec3 vObj; varying vec3 vNv; varying vec3 vV;
      void main(){
        vObj = position; vNv = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `varying vec3 vObj; varying vec3 vNv; varying vec3 vV;
      ${GLSL_NOISE}
      ${GLSL_COMMON}
      void main(){
        vec3 n = normalize(vObj);
        vec3 nv = normalize(vNv);
        vec3 vv = normalize(vV);
        float facing = clamp(dot(nv, vv), 0.0, 1.0);
        // 域扭曲大陆地形，形成清晰的板块与极区轮廓
        vec3 w = vec3(fbm3(n * 1.7 + 1.4), fbm3(n * 1.7 + 5.2), fbm3(n * 1.7 + 9.1)) - 0.5;
        float land = fbm3(n * 2.1 + w * 0.55 + 3.1);
        float cont = smoothstep(0.49, 0.535, land);
        float coast = 1.0 - smoothstep(0.0, 0.018, abs(land - 0.51));
        float cloud = smoothstep(0.58, 0.82, fbm3(n * 3.8 + vec3(uTime * 0.018, 0.0, uTime * 0.014)));
        vec3 ocean = mix(vec3(0.004, 0.12, 0.70), vec3(0.015, 0.46, 0.98), pow(facing, 1.25));
        vec3 col = mix(ocean, vec3(0.22, 0.82, 1.0), cont * 0.85);
        col += vec3(0.68, 0.96, 1.0) * coast * 0.62;
        col = mix(col, vec3(0.70, 0.95, 1.0), cloud * 0.22);
        float lat = asin(clamp(n.y, -1.0, 1.0)) * 57.2958;
        float lon = atan(n.z, n.x) * 57.2958;
        float grid = max(1.0 - smoothstep(0.0, 0.45, abs(mod(lat + 7.5, 15.0) - 7.5)),
                         1.0 - smoothstep(0.0, 0.45, abs(mod(lon + 7.5, 15.0) - 7.5)));
        col += vec3(0.14, 0.68, 1.0) * grid * 0.14;
        // 中心电青聚光 + 左上玻璃高光 + 清晰球面边缘轮廓
        col *= 0.40 + 0.70 * pow(facing, 1.3);
        col += vec3(0.03, 0.56, 1.0) * pow(facing, 2.8) * 0.58;
        float glint = pow(max(dot(nv, normalize(vec3(-0.48, 0.52, 0.70))), 0.0), 18.0);
        col += vec3(0.70, 0.96, 1.0) * glint * 0.48;
        col += vec3(0.10, 0.58, 1.0) * pow(1.0 - facing, 2.8) * 0.85;
        float breath = 1.0 + 0.08 * sin(uTime * 1.1);
        gl_FragColor = vec4(col * 0.98 * breath * uPower, 1.0);
      }`,
  });
}

// 球仪外壳：只在边缘形成玻璃态光晕与稀疏经纬线，避免中心发白糊住大陆
function matOrbShell() {
  return new THREE.ShaderMaterial({
    uniforms: common(),
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */`
      varying vec3 vObj; varying vec3 vNv; varying vec3 vV;
      void main(){
        vObj = position; vNv = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `varying vec3 vObj; varying vec3 vNv; varying vec3 vV;
      ${GLSL_NOISE}
      ${GLSL_COMMON}
      void main(){
        vec3 n = normalize(vObj);
        float facing = clamp(dot(normalize(vNv), normalize(vV)), 0.0, 1.0);
        float rim = pow(1.0 - facing, 3.0);
        float wisp = smoothstep(0.55, 0.82, fbm3(n * 2.4 + vec3(0.0, uTime * 0.05, uTime * 0.03)));
        float lat = asin(clamp(n.y, -1.0, 1.0)) * 57.2958;
        float lon = atan(n.z, n.x) * 57.2958;
        float g = max(1.0 - smoothstep(0.0, 0.30, abs(mod(lat + 10.0, 20.0) - 10.0)),
                      1.0 - smoothstep(0.0, 0.30, abs(mod(lon + 15.0, 30.0) - 15.0)));
        float a = rim * 0.68 + wisp * 0.14 * (0.15 + 0.85 * rim) + g * 0.15 * (0.2 + 0.8 * (1.0 - facing));
        gl_FragColor = vec4(vec3(0.06, 0.48, 1.0) * a * uPower, 1.0);
      }`,
  });
}

function matOrbHalo() {
  return new THREE.ShaderMaterial({
    uniforms: common(),
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */`
      varying vec3 vNv; varying vec3 vV;
      void main(){
        vNv = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform float uPower; uniform float uTime;
      varying vec3 vNv; varying vec3 vV;
      void main(){
        float facing = clamp(dot(normalize(vNv), normalize(vV)), 0.0, 1.0);
        float corona = pow(facing, 2.2) * (1.0 - smoothstep(0.62, 0.92, facing));
        float a = corona * 0.24 * (1.0 + 0.08 * sin(uTime * 1.1));
        gl_FragColor = vec4(vec3(0.08, 0.48, 1.0) * a * uPower, 1.0);
      }`,
  });
}

// 全息板：半透青蓝全息玻璃（避免加色过曝）+ 刻度边框 + 环弧 + 波形
function matHolo(seed) {
  return new THREE.ShaderMaterial({
    uniforms: common({ uSeed: { value: seed } }),
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: VS_WORLD,
    fragmentShader: FS_HEAD('uniform float uSeed;') + /* glsl */`
      void main(){
        vec2 uv = vUv;
        float ex = min(uv.x, 1.0 - uv.x) * 0.65, ey = min(uv.y, 1.0 - uv.y);
        float e = min(ex, ey);
        float frame = 1.0 - smoothstep(0.005, 0.011, e);
        float inner = 1.0 - smoothstep(0.0, 0.003, abs(e - 0.030));
        float corner = step(ex, 0.09) * step(ey, 0.09) * (1.0 - smoothstep(0.012, 0.020, e));
        float header = step(0.87, uv.y) * step(uv.y, 0.915) * step(0.09, uv.x) * step(uv.x, 0.52);
        float tag = step(0.87, uv.y) * step(uv.y, 0.915) * step(0.80, uv.x) * step(uv.x, 0.91) * (0.4 + 0.6 * step(0.5, fract(uTime * 0.8 + uSeed)));

        float rowsArea = step(0.22, uv.y) * step(uv.y, 0.80) * step(0.09, uv.x) * step(uv.x, 0.91);
        float rh = 0.048;
        float ri = floor(uv.y / rh), rf = fract(uv.y / rh);
        float live = step(0.72, hash21(vec2(ri, uSeed + 3.0)));
        float tick = floor(uTime * 2.5 + hash21(vec2(ri, 9.0)) * 10.0) * live;
        float len = 0.2 + 0.7 * hash21(vec2(ri + tick, uSeed));
        float ch = floor(uv.x * 36.0);
        float glyph = step(0.28, hash21(vec2(ch, ri * 7.0 + uSeed + tick)));
        float text = rowsArea * step(uv.x, 0.09 + len * 0.82) * step(0.32, rf) * step(rf, 0.64)
                   * glyph * step(0.20, fract(uv.x * 36.0));

        float wy = 0.12 + 0.032 * sin(uv.x * 22.0 + uTime * 2.2 + uSeed * 3.0) * sin(uv.x * 5.0 - uTime * 0.7);
        float wave = (1.0 - smoothstep(0.0, 0.006, abs(uv.y - wy))) * step(0.09, uv.x) * step(uv.x, 0.91);
        float scan = exp(-pow((uv.y - fract(uTime * 0.22 + uSeed * 0.37)) * 30.0, 2.0));
        float fill = 0.08 + 0.07 * uv.y;
        float lum = fill + frame * 0.85 + corner * 0.95 + inner * 0.24 + header * 0.5 + tag * 0.55
                  + text * 0.45 + wave * 0.68 + scan * 0.22;
        float flick = 1.0 - 0.45 * step(0.985, hash21(vec2(floor(uTime * 12.0), uSeed)));
        lum *= flick * smoothstep(0.55, 0.9, uReveal);
        gl_FragColor = vec4(vec3(0.18, 0.76, 1.0) * lum * 0.78, 1.0);
      }`,
  });
}

// ---------------------------------------------------------------- 附加元素
// 球仪外圈大气光晕：在球体之后绘制，环绕球缘而非糊在球面上
function makeGlowSprite() {
  const geo = new THREE.PlaneGeometry(1, 1);
  const mat = new THREE.ShaderMaterial({
    uniforms: common({ uSize: { value: 24.0 } }),
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */`
      uniform float uSize; varying vec2 vUv;
      void main(){
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        mv.xy += position.xy * uSize;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform float uPower; uniform float uTime; varying vec2 vUv;
      void main(){
        float d = length(vUv * 2.0 - 1.0);
        float halo = exp(-d * 3.8) * 0.28 * smoothstep(0.10, 0.28, d);
        float g = halo * smoothstep(1.0, 0.65, d) * (1.0 + 0.06 * sin(uTime * 1.1));
        gl_FragColor = vec4(vec3(0.06, 0.42, 1.0) * g * uPower, 1.0);
      }`,
  });
  const m = new THREE.Mesh(geo, mat);
  m.position.copy(ORB_CENTER);
  m.renderOrder = 3;
  m.frustumCulled = false;
  return m;
}

// 生成 Ω 形开口外圈圆台与内缘光带（在中央通道处断开并与步道平滑衔接）
function buildOpenDais(coll, matPanel, matGlowMat) {
  const INNER = 8.5 * S, OUTER = 11.2 * S, HW = 1.95 * S;
  const PROF = [
    [INNER, 0.0], [INNER, 0.28 * S], [INNER + 0.35 * S, 0.46 * S],
    [OUTER - 0.9 * S, 0.46 * S], [OUTER - 0.6 * S, 0.85 * S],
    [OUTER, 0.85 * S], [OUTER, 0.0],
  ];
  const SEG = 192;
  const pos = [], nor = [], uv = [], idx = [];
  const pushTri = (a, b, c, n) => {
    const base = pos.length / 3;
    pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    nor.push(n[0], n[1], n[2], n[0], n[1], n[2], n[0], n[1], n[2]);
    uv.push(0, 0, 1, 0, 1, 1);
    idx.push(base, base + 1, base + 2);
  };
  const ptAt = (r, y, th) => [r * Math.sin(th), y, r * Math.cos(th)];

  for (let pi = 0; pi < PROF.length; pi++) {
    const [r0, y0] = PROF[pi], [r1, y1] = PROF[(pi + 1) % PROF.length];
    const t0Start = Math.asin(HW / r0), t0End = Math.PI * 2 - t0Start;
    const t1Start = Math.asin(HW / r1), t1End = Math.PI * 2 - t1Start;
    const dr = r1 - r0, dy = y1 - y0;
    for (let si = 0; si < SEG; si++) {
      const k0 = si / SEG, k1 = (si + 1) / SEG;
      const a00 = t0Start + (t0End - t0Start) * k0, a01 = t0Start + (t0End - t0Start) * k1;
      const a10 = t1Start + (t1End - t1Start) * k0, a11 = t1Start + (t1End - t1Start) * k1;
      const p00 = ptAt(r0, y0, a00), p01 = ptAt(r0, y0, a01);
      const p10 = ptAt(r1, y1, a10), p11 = ptAt(r1, y1, a11);
      const tm = (a00 + a01 + a10 + a11) * 0.25;
      // T_p = (dr*sin, dy, dr*cos), T_theta = (cos, 0, -sin) -> T_p x T_theta
      const nx = -dy * Math.sin(tm), ny = dr, nz = -dy * Math.cos(tm);
      const nl = Math.hypot(nx, ny, nz) || 1;
      const n = [nx / nl, ny / nl, nz / nl];
      pushTri(p00, p10, p11, n);
      pushTri(p00, p11, p01, n);
    }
  }
  // 两个截断面封口（x = +HW 法线朝 -X，x = -HW 法线朝 +X）
  const capTris = [[0, 1, 2], [0, 2, 3], [0, 3, 6], [3, 4, 5], [3, 5, 6]];
  for (const side of [1, -1]) {
    const pts = PROF.map(([r, y]) => [side * HW, y, Math.sqrt(r * r - HW * HW)]);
    const n = [-side, 0, 0];
    for (const [i, j, k] of capTris) {
      if (side > 0) pushTri(pts[i], pts[k], pts[j], n);
      else pushTri(pts[i], pts[j], pts[k], n);
    }
  }
  const daisGeo = new THREE.BufferGeometry();
  daisGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  daisGeo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  daisGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  daisGeo.setIndex(idx);
  const daisMesh = new THREE.Mesh(daisGeo, matPanel);
  daisMesh.name = 'Dais_Outer';
  coll.add(daisMesh);

  // 内缘发光唇边（同样在通道处断开）
  const gPos = [], gNor = [], gUv = [], gIdx = [];
  const gr0 = INNER + 0.03 * S, gy0 = 0.29 * S;
  const gr1 = INNER + 0.20 * S, gy1 = 0.47 * S;
  const gt0Start = Math.asin(HW / gr0), gt0End = Math.PI * 2 - gt0Start;
  const gt1Start = Math.asin(HW / gr1), gt1End = Math.PI * 2 - gt1Start;
  for (let si = 0; si < SEG; si++) {
    const k0 = si / SEG, k1 = (si + 1) / SEG;
    const p00 = ptAt(gr0, gy0, gt0Start + (gt0End - gt0Start) * k0);
    const p01 = ptAt(gr0, gy0, gt0Start + (gt0End - gt0Start) * k1);
    const p10 = ptAt(gr1, gy1, gt1Start + (gt1End - gt1Start) * k0);
    const p11 = ptAt(gr1, gy1, gt1Start + (gt1End - gt1Start) * k1);
    const base = gPos.length / 3;
    gPos.push(...p00, ...p10, ...p11, ...p01);
    gNor.push(0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0);
    gUv.push(0, 0, 1, 0, 1, 1, 0, 1);
    gIdx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  const glowGeo = new THREE.BufferGeometry();
  glowGeo.setAttribute('position', new THREE.Float32BufferAttribute(gPos, 3));
  glowGeo.setAttribute('normal', new THREE.Float32BufferAttribute(gNor, 3));
  glowGeo.setAttribute('uv', new THREE.Float32BufferAttribute(gUv, 2));
  glowGeo.setIndex(gIdx);
  const glowMesh = new THREE.Mesh(glowGeo, matGlowMat);
  glowMesh.name = 'Dais_Outer_Glow';
  coll.add(glowMesh);

  // 步道向内延伸至内缘与水面交界（z = 16.55..22.4）+ 栏杆衔接段 + 两侧光带延长
  const zIn = Math.sqrt(INNER * INNER - HW * HW);
  const extLen = 22.4 - zIn;
  const ext = new THREE.Mesh(new THREE.BoxGeometry(HW * 2, 0.16 * S, extLen), matsRef.walk);
  ext.position.set(0, 0.08 * S, (zIn + 22.4) / 2);
  coll.add(ext);
  const frontStrip = new THREE.Mesh(new THREE.BoxGeometry(HW * 2, 0.03 * S, 0.07 * S), matGlowMat);
  frontStrip.position.set(0, 0.175 * S, zIn + 0.04);
  coll.add(frontStrip);
  for (const side of [-1, 1]) {
    const curbExt = new THREE.Mesh(new THREE.BoxGeometry(0.56 * S, 0.66 * S, 1.2), matsRef.curb);
    curbExt.position.set(side * (HW + 0.28 * S), 0.33 * S, 22.0);
    coll.add(curbExt);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.07 * S, 0.03 * S, extLen), matGlowMat);
    strip.position.set(side * (HW - 0.05 * S), 0.175 * S, (zIn + 22.4) / 2);
    coll.add(strip);
  }
}
const matsRef = {};

// 中央圆台上方漂浮的 6 块微型全息视窗（呼应原画圆台环绕UI）
function addDaisMiniPanels(coll) {
  const specs = [
    [-145, 3.8, 2.55, 1.15, 0.68, 0.18],
    [-95,  4.3, 2.95, 1.05, 0.62, 0.14],
    [-42,  3.5, 2.50, 0.98, 0.58, 0.20],
    [38,   3.7, 2.68, 1.08, 0.64, 0.16],
    [98,   4.2, 2.85, 1.00, 0.60, 0.15],
    [148,  3.6, 2.48, 1.12, 0.66, 0.18],
  ];
  specs.forEach(([deg, r, y, w, h, tilt], idx) => {
    const a = deg * Math.PI / 180;
    const g = new THREE.Group();
    g.position.set(Math.sin(a) * r, y, Math.cos(a) * r);
    g.lookAt(0, y + 0.8, 0);
    g.rotateX(-tilt);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), matHolo(10.5 + idx * 1.9));
    m.renderOrder = 9;
    g.add(m);
    coll.add(g);
    animated.panels.push({ group: g, baseY: y, phase: 2.1 + idx * 1.1, amp: 0.09 });
  });
}

// 悬浮灵子：缓慢上升 + 绕中轴旋转的光点
function makeParticles(count) {
  const seeds = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    seeds[i * 4 + 0] = 3 + 41 * Math.sqrt(Math.random());
    seeds[i * 4 + 1] = Math.random() * Math.PI * 2;
    seeds[i * 4 + 2] = Math.random() * 64;
    seeds[i * 4 + 3] = Math.random();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 4));
  const mat = new THREE.ShaderMaterial({
    uniforms: common({ uPx: { value: 1 } }),
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */`
      uniform float uTime; uniform float uPx; uniform float uReveal;
      attribute vec4 aSeed;
      varying float vA;
      void main(){
        float h = 64.0;
        float y = mod(aSeed.z + uTime * (0.25 + aSeed.w * 0.5), h);
        float a = aSeed.y + uTime * (0.02 + 0.03 * aSeed.w) * (20.0 / (aSeed.x + 5.0));
        vec3 p = vec3(cos(a) * aSeed.x, y, sin(a) * aSeed.x);
        vec4 mv = viewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (1.0 + aSeed.w * 2.4) * uPx * (40.0 / max(-mv.z, 1.0));
        float tw = 0.5 + 0.5 * sin(uTime * (1.0 + aSeed.w * 3.0) + aSeed.w * 40.0);
        vA = tw * smoothstep(0.0, 4.0, y) * smoothstep(h, h - 12.0, y) * smoothstep(0.4, 0.9, uReveal);
      }`,
    fragmentShader: /* glsl */`
      varying float vA;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        gl_FragColor = vec4(vec3(0.35, 0.80, 1.0) * a * a * vA * 1.1, 1.0);
      }`,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  pts.renderOrder = 8;
  return pts;
}

// ---------------------------------------------------------------- 构建场景
async function build(scene, reflScale) {
  const DATA = window.__CHALDEAS_DATA;
  if (!DATA) throw new Error('缺少 assets/model-data.js');
  const manifest = DATA.manifest;
  const bin = b64ToBuf(DATA.modelB64);
  const emblemImg = await loadImage(DATA.emblemB64);
  const emblem = emblemImg ? new THREE.Texture(emblemImg) : null;
  if (emblem) {
    emblem.needsUpdate = true; emblem.flipY = false;
    emblem.anisotropy = 8; emblem.generateMipmaps = true;
    emblem.minFilter = THREE.LinearMipmapLinearFilter;
  }
  boot('解码几何数据', 'OK', 38);
  await frame();

  const stripeFreq = manifest.meta.stripeFreq || 0.8;
  const mats = {
    MAT_Wall_Slat: matSlat(stripeFreq),
    MAT_Wall_Dark: matWallDark(),
    MAT_Panel_Metal: matPanelMetal(),
    MAT_Glow_Cyan: matGlow(new THREE.Vector3(0.26, 0.84, 1.0), 1.55),
    MAT_Walkway: matWalkway(emblem),
    MAT_Curb: matCurb(new THREE.Vector3(0.014, 0.048, 0.18)),
    MAT_Door_Frame: matCurb(new THREE.Vector3(0.012, 0.05, 0.20)),
    MAT_Orb_Core: matOrbCore(),
    MAT_Orb_Shell: matOrbShell(),
    MAT_Orb_Halo: matOrbHalo(),
  };
  matsRef.walk = mats.MAT_Walkway;
  matsRef.curb = mats.MAT_Curb;

  const root = new THREE.Group();
  root.name = 'ChaldeasV2';
  scene.add(root);

  const BASIS = new THREE.Matrix4().set(1, 0, 0, 0, 0, 0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 1);
  const BASIS_INV = BASIS.clone().invert();
  const toThree = (m) => new THREE.Matrix4().multiplyMatrices(BASIS, new THREE.Matrix4().set(
    m[0][0], m[0][1], m[0][2], m[0][3], m[1][0], m[1][1], m[1][2], m[1][3],
    m[2][0], m[2][1], m[2][2], m[2][3], m[3][0], m[3][1], m[3][2], m[3][3])).multiply(BASIS_INV);

  let ringSeed = 0, panelSeed = 0;
  for (const o of manifest.objects) {
    // 徽纹改由步道绘制；高光片改由球体着色器渲染；外环圆台改建 Ω 形开口圆台
    if (o.name === 'Floor_Emblem' || o.name === 'CHALDEAS_Highlight'
        || o.name === 'Dais_Outer' || o.name === 'Dais_Outer_Glow') continue;
    const pos = new Float32Array(bin, o.pos, o.vertexCount * 3);
    const nor = new Float32Array(bin, o.nor, o.vertexCount * 3);
    const uv = new Float32Array(bin, o.uv, o.vertexCount * 2);
    const idx = new Uint32Array(bin, o.idx, o.indexCount);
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

    let mat = mats[o.material];
    if (o.name === 'Dais_Core') {
      const pit = new THREE.Mesh(new THREE.CircleGeometry(2.9, 64), matDaisCore());
      pit.rotation.x = -Math.PI / 2;
      pit.position.y = 1.93;
      pit.name = 'Dais_Core';
      root.add(pit);
      continue;
    }
    if (o.material === 'MAT_Ring_Dark') mat = matRing(RING_RADIUS[o.name] || 8.0, ringSeed++ * 1.7 + 0.3);
    if (o.material === 'MAT_Holo') mat = matHolo(panelSeed++ * 1.37 + 0.41);
    if (!mat) mat = matCurb(new THREE.Vector3(0.05, 0.08, 0.15));
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = o.name;
    const M = toThree(o.matrix);

    if (o.name.startsWith('Orbit_Ring')) {
      const g = new THREE.Group();
      g.applyMatrix4(M);
      g.add(mesh);
      root.add(g);
      animated.rings.push({ group: g, mesh });
      continue;
    }
    if (o.name.startsWith('CHALDEAS_')) {
      const g = new THREE.Group();
      g.applyMatrix4(M);
      g.add(mesh);
      root.add(g);
      if (o.name === 'CHALDEAS_Core') { animated.orb = mesh; mesh.renderOrder = 4; }
      if (o.name === 'CHALDEAS_Shell') { animated.shell = mesh; mesh.renderOrder = 5; }
      if (o.name === 'CHALDEAS_Halo') mesh.renderOrder = 2;
      continue;
    }
    if (o.name.startsWith('HoloDisplay')) {
      const box = new THREE.Box3().setFromBufferAttribute(geo.attributes.position);
      const c = box.getCenter(new THREE.Vector3());
      geo.translate(-c.x, -c.y, -c.z);
      const g = new THREE.Group();
      g.position.copy(c);
      g.add(mesh);
      mesh.renderOrder = 9;
      root.add(g);
      animated.panels.push({ group: g, baseY: c.y, phase: animated.panels.length * 1.3, baseRot: g.rotation.y, amp: 0.22 });
      continue;
    }
    root.add(mesh);
  }
  buildOpenDais(root, mats.MAT_Panel_Metal, mats.MAT_Glow_Cyan);
  addDaisMiniPanels(root);
  boot('重建材质与灵子回路', 'OK', 58);
  await frame();

  // 水面：真实平面反射
  const floorGeo = new THREE.CircleGeometry(FLOOR_R, 128);
  const floor = new Reflector(floorGeo, {
    shader: floorShader(),
    textureWidth: Math.round(window.innerWidth * reflScale),
    textureHeight: Math.round(window.innerHeight * reflScale),
    clipBias: 0.003,
    multisample: LOW ? 0 : 4,
  });
  floor.rotation.x = -Math.PI / 2;
  floor.name = 'Chamber_Floor';
  const fu = floor.material.uniforms;
  fu.uTime = U.uTime; fu.uReveal = U.uReveal; fu.uPower = U.uPower; fu.uOrb = U.uOrb;
  root.add(floor);

  root.add(makeGlowSprite());
  animated.particles = makeParticles(LOW ? 500 : 1400);
  root.add(animated.particles);

  return { root, mats, floor };
}

// ---------------------------------------------------------------- 后期：光束 + 色差 + 暗角 + 颗粒
const FinalShader = {
  uniforms: {
    tDiffuse: { value: null },
    uLight: { value: new THREE.Vector2(0.5, 0.5) },
    uLightVis: { value: 0 },
    uRays: { value: 1 },
    uTime: { value: 0 },
    uRes: { value: new THREE.Vector2(1, 1) },
    uFade: { value: 1 },
  },
  vertexShader: /* glsl */`
    varying vec2 vUv;
    void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse; uniform vec2 uLight; uniform float uLightVis; uniform float uRays;
    uniform float uTime; uniform vec2 uRes; uniform float uFade;
    varying vec2 vUv;
    float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
    void main(){
      vec2 uv = vUv;
      vec2 d = uv - 0.5;
      float r2 = dot(d, d);
      vec2 ca = d * r2 * 0.014;
      vec3 col = vec3(texture2D(tDiffuse, uv - ca).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv + ca).b);

      if(uRays > 0.0 && uLightVis > 0.0){
        vec2 stp = (uv - uLight) / 48.0 * 0.92;
        vec2 c = uv - stp * h12(uv * uRes + fract(uTime) * 61.0);
        float decay = 1.0;
        vec3 acc = vec3(0.0);
        for(int i = 0; i < 48; i++){
          c -= stp;
          float radMask = exp(-dot(c - uLight, c - uLight) * 14.0);
          vec3 s = max(texture2D(tDiffuse, c).rgb - 1.05, 0.0) * radMask;
          acc += s * decay;
          decay *= 0.955;
        }
        col += acc * 0.016 * uRays * uLightVis * vec3(0.35, 0.78, 1.0);
      }
      float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col += vec3(0.0012, 0.004, 0.014) * (1.0 - smoothstep(0.0, 0.15, l));
      float vig = smoothstep(1.2, 0.35, length(d * vec2(uRes.x / uRes.y, 1.0) * 0.9));
      col *= mix(0.4, 1.0, vig);
      col += (h12(uv * uRes + fract(uTime * 7.3) * 100.0) - 0.5) * 0.016 * (0.35 + l);
      col *= 1.0 - uFade;
      gl_FragColor = vec4(col, 1.0);
    }`,
};

// ---------------------------------------------------------------- 镜头
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const PRESETS = {
  main:  { pos: V3(0, 5.6, 42.5),     target: V3(0, 6.8, 0),    zh: '主视', en: 'Main hall',       desc: '中央通道正视 · 球仪悬浮于圆台上方七米' },
  water: { pos: V3(-23, 3.6, 31),     target: V3(2, 4.2, -2),   zh: '水面', en: 'Spiritron water', desc: '灵子水面 · 光脉沿裂隙流动，倒映整座观测室' },
  orb:   { pos: V3(-9.8, 14.0, 17.8), target: ORB_CENTER.clone(),zh: '球仪', en: 'Chaldeas',        desc: '近未来观测透镜 · 地球环境模型与三重轨道环' },
  gaze:  { pos: V3(11.0, 2.2, 13.5),  target: V3(0, 16.5, 0),   zh: '仰望', en: 'Zenith',          desc: '自圆台仰望 · 阶梯碗形墙向穹顶收拢' },
  entry: { pos: V3(0, 15.0, 96.0),    target: V3(0, 11.5, 0),   zh: '入口', en: 'Gate',            desc: '中央管制室入口 · 步道穿过门洞直抵圆台' },
  top:   { pos: V3(0, 96, 1.5),       target: V3(0, 0, 0),      zh: '俯视', en: 'Overview',        desc: '俯瞰观测室 · 圆台、步道与六边形水面' },
};
const ORDER = ['main', 'water', 'orb', 'gaze', 'entry', 'top'];
const TOUR_SEG = 13.0, TOUR_TRANS = 4.8, DRIFT = 0.016;
const INTRO = { pos: V3(-36, 58, 78), target: V3(0, 16, 0), dur: 7.0 };

function cyl(v) { return { r: Math.hypot(v.x, v.z), a: Math.atan2(v.x, v.z), y: v.y }; }
function lerpCam(from, to, s, out) {
  const A = cyl(from), B = cyl(to);
  let da = B.a - A.a;
  da = ((da + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  const r = A.r + (B.r - A.r) * s, a = A.a + da * s;
  const lift = Math.sin(Math.PI * s) * Math.min(6, from.distanceTo(to) * 0.06);   // 中途略抬高，避免穿过轨道环
  out.set(Math.sin(a) * r, A.y + (B.y - A.y) * s + lift, Math.cos(a) * r);
  return out;
}
function drifted(p, k, out) {
  const off = p.pos.clone().sub(p.target).applyAxisAngle(V3(0, 1, 0), k);
  return out.copy(p.target).add(off);
}

// ---------------------------------------------------------------- 主程序
async function main() {
  const canvas = document.getElementById('view');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  const PR = LOW ? 1 : Math.min(window.devicePixelRatio || 1, 1.75);
  renderer.setPixelRatio(PR);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.90;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x01040f);

  const camera = new THREE.PerspectiveCamera(63, window.innerWidth / window.innerHeight, 0.1, 600);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.maxPolarAngle = Math.PI * 0.85;
  controls.minDistance = 4;
  controls.maxDistance = 170;
  controls.rotateSpeed = 0.6;
  controls.zoomSpeed = 0.8;

  boot('初始化渲染管线', 'OK', 24);
  await frame();
  const reflScale = (LOW ? 0.35 : 0.6) * PR;
  const built = await build(scene, reflScale);

  // 后期合成
  const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: LOW ? 0 : 4 });
  const composer = new EffectComposer(renderer, rt);
  composer.setPixelRatio(PR);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.38, 0.45, 0.92);
  composer.addPass(bloom);
  const finalPass = new ShaderPass(FinalShader);
  composer.addPass(finalPass);
  composer.addPass(new OutputPass());
  const FU = finalPass.uniforms;

  // ---- 初始镜头
  const startView = params.get('view');
  if (startView && PRESETS[startView]) {
    camera.position.copy(PRESETS[startView].pos);
    controls.target.copy(PRESETS[startView].target);
    STATE.intro = false;
  } else if (STATE.intro) {
    camera.position.copy(INTRO.pos);
    controls.target.copy(INTRO.target);
  } else {
    camera.position.copy(PRESETS.main.pos);
    controls.target.copy(PRESETS.main.target);
  }
  controls.update();

  // ---- UI
  const $ = (id) => document.getElementById(id);
  const viewsEl = $('views');
  const viewBtns = {};
  ORDER.forEach((key, i) => {
    const b = document.createElement('button');
    b.className = 'view';
    b.dataset.preset = key;
    b.innerHTML = `<span class="n">0${i + 1}</span><span class="l">${PRESETS[key].zh}</span><i class="prog"></i>`;
    b.addEventListener('click', () => flyTo(key));
    viewsEl.appendChild(b);
    viewBtns[key] = b;
  });

  let current = null;
  let capTimer = 0;
  function setActive(key) {
    if (key === current) return;
    current = key;
    Object.entries(viewBtns).forEach(([k, b]) => {
      b.classList.toggle('on', k === key);
      if (k !== key) b.querySelector('.prog').style.width = '0';
    });
    const cap = $('caption');
    cap.classList.add('swap');
    clearTimeout(capTimer);
    capTimer = setTimeout(() => {
      const p = PRESETS[key];
      $('capNo').textContent = `0${ORDER.indexOf(key) + 1} / 0${ORDER.length}`;
      $('capZh').textContent = p.zh;
      $('capEn').textContent = p.en;
      $('capDesc').textContent = p.desc;
      cap.classList.remove('swap');
    }, 420);
  }

  // 镜头动画（手动切换 / 开场）
  let camAnim = null;
  function animateCamera(toPos, toTarget, dur, onDone) {
    camAnim = { t: 0, dur, fromPos: camera.position.clone(), fromTarget: controls.target.clone(),
      toPos: toPos.clone(), toTarget: toTarget.clone(), onDone };
  }
  // 巡游
  const tour = { idx: 0, local: 0, fromPos: new THREE.Vector3(), fromTarget: new THREE.Vector3() };
  function startTour(fromCurrentView) {
    STATE.autoTour = true;
    $('tour').classList.add('on');
    camAnim = null;
    const k = ORDER.indexOf(current);
    tour.idx = fromCurrentView && k >= 0 ? k : 0;
    tour.local = fromCurrentView ? 0 : TOUR_TRANS;
    tour.fromPos.copy(camera.position);
    tour.fromTarget.copy(controls.target);
  }
  function stopTour() {
    STATE.autoTour = false;
    $('tour').classList.remove('on');
    Object.values(viewBtns).forEach((b) => (b.querySelector('.prog').style.width = '0'));
  }
  function flyTo(key) {
    const p = PRESETS[key];
    if (!p) return;
    stopTour();
    STATE.intro = false;
    animateCamera(p.pos, p.target, 2.6);
    setActive(key);
  }

  $('tour').addEventListener('click', () => (STATE.autoTour ? stopTour() : startTour(true)));
  const pauseBtn = $('pause');
  function togglePause() {
    STATE.paused = !STATE.paused;
    pauseBtn.classList.toggle('on', STATE.paused);
    pauseBtn.querySelector('svg').innerHTML = STATE.paused
      ? '<path d="M8 6.5v11l9-5.5z"/>' : '<path d="M9 6.5v11M15 6.5v11"/>';
    pauseBtn.querySelector('.tip').firstChild.textContent = STATE.paused ? '继续时间' : '暂停时间';
  }
  pauseBtn.addEventListener('click', togglePause);
  function toggleBloom() {
    STATE.bloom = !STATE.bloom;
    $('bloom').classList.toggle('on', STATE.bloom);
    bloom.enabled = STATE.bloom;
    FU.uRays.value = STATE.bloom ? 1 : 0;
  }
  $('bloom').addEventListener('click', toggleBloom);
  const speed = $('speed');
  const setSpeedUI = () => {
    $('speedVal').textContent = STATE.speed.toFixed(1) + '×';
    speed.style.setProperty('--p', (STATE.speed / 3 * 100) + '%');
  };
  speed.addEventListener('input', () => { STATE.speed = parseFloat(speed.value); setSpeedUI(); });
  setSpeedUI();
  const toggleHud = () => document.body.classList.toggle('no-hud');
  $('toggleHud').addEventListener('click', toggleHud);
  $('restore').addEventListener('click', toggleHud);
  const toggleFull = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.().catch(() => {});
  };
  $('full').addEventListener('click', toggleFull);
  controls.addEventListener('start', () => {
    if (STATE.autoTour) stopTour();
    camAnim = null;
    STATE.intro = false;
  });
  window.addEventListener('keydown', (e) => {
    if (e.target && e.target.tagName === 'INPUT' && e.target.type !== 'range') return;
    const k = e.key.toLowerCase();
    if (k >= '1' && k <= String(ORDER.length)) flyTo(ORDER[+k - 1]);
    else if (k === ' ') { e.preventDefault(); togglePause(); }
    else if (k === 't') STATE.autoTour ? stopTour() : startTour(true);
    else if (k === 'b') toggleBloom();
    else if (k === 'h') toggleHud();
    else if (k === 'f') toggleFull();
    else if (k === 'r') flyTo(current || 'main');
  });

  // ---- 尺寸
  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.fov = w >= h ? 63 : 82;
    camera.updateProjectionMatrix();
    built.floor.getRenderTarget().setSize(Math.round(w * reflScale), Math.round(h * reflScale));
    FU.uRes.value.set(w * PR, h * PR);
    animated.particles.material.uniforms.uPx.value = PR * h / 900;
  }
  window.addEventListener('resize', resize);
  resize();

  boot('编译着色器', '…', 76);
  await frame();
  renderer.compile(scene, camera);
  composer.render(0);
  boot('编译着色器', 'OK', 92);
  await frame();
  boot('观测透镜 CHALDEAS 就绪', 'OK', 100);
  await new Promise((r) => setTimeout(r, 450));

  // ---- 开场
  let introT = STATE.intro ? 0 : 99;
  if (!STATE.intro) { U.uReveal.value = 1; U.uPower.value = 1; FU.uFade.value = 0; }
  if (STATE.intro) {
    animateCamera(PRESETS.main.pos, PRESETS.main.target, INTRO.dur, () => {
      STATE.intro = false;
      if (STATE.autoTour) startTour(false);
    });
  } else if (STATE.autoTour) {
    setActive(startView && PRESETS[startView] ? startView : 'main');
    startTour(!!startView);
    tour.local = TOUR_TRANS;
  }
  setActive(startView && PRESETS[startView] ? startView : 'main');

  // ---- HUD 读数
  const fpsEl = $('fps'), clockEl = $('clock'), foundEl = $('found'), foundBar = $('foundBar');
  const azEl = $('az'), elEl = $('el'), ticksEl = $('ticks');
  const tmpV = new THREE.Vector3(), tmpP = new THREE.Vector3(), tmpT = new THREE.Vector3();
  let frames = 0, fpsT = 0, hudT = 0;

  const clock = new THREE.Clock();
  function tick() {
    requestAnimationFrame(tick);
    const rawDt = clock.getDelta();
    const dt = Math.min(rawDt, 0.1);
    if (!STATE.paused) STATE.time += dt * STATE.speed;
    const t = STATE.time;
    U.uTime.value = t;

    // 开场进度（与时间暂停无关）
    if (introT < 99) {
      introT += dt;
      U.uReveal.value = smooth(clamp(introT / 5.2, 0, 1));
      U.uPower.value = smooth(clamp((introT - 1.6) / 3.0, 0, 1));
      FU.uFade.value = 1 - smooth(clamp(introT / 1.6, 0, 1));
      if (introT > 8) introT = 99;
    }

    // 动画
    animated.rings.forEach((r, i) => r.mesh.rotation.set(0, t * [0.16, -0.11, 0.21][i % 3], 0));
    if (animated.orb) animated.orb.rotation.y = t * 0.12;
    if (animated.shell) animated.shell.rotation.y = -t * 0.07;
    animated.panels.forEach((p) => {
      p.group.position.y = p.baseY + (p.amp || 0.22) * Math.sin(t * 0.9 + p.phase);
    });

    // 镜头
    if (STATE.autoTour && !camAnim) {
      tour.local += dt;
      if (tour.local >= TOUR_SEG) {
        tour.local -= TOUR_SEG;
        tour.idx = (tour.idx + 1) % ORDER.length;
        tour.fromPos.copy(camera.position);
        tour.fromTarget.copy(controls.target);
      }
      const key = ORDER[tour.idx];
      const p = PRESETS[key];
      const holdK = Math.max(0, tour.local - TOUR_TRANS) * DRIFT;
      drifted(p, holdK, tmpP);
      if (tour.local < TOUR_TRANS) {
        const s = easeInOut(tour.local / TOUR_TRANS);
        lerpCam(tour.fromPos, tmpP, s, camera.position);
        controls.target.lerpVectors(tour.fromTarget, p.target, s);
      } else {
        camera.position.copy(tmpP);
        controls.target.copy(p.target);
      }
      setActive(key);
      viewBtns[key].querySelector('.prog').style.width = (tour.local / TOUR_SEG * 100).toFixed(1) + '%';
    } else if (camAnim) {
      camAnim.t += dt / camAnim.dur;
      const k = clamp(camAnim.t, 0, 1);
      const s = easeInOut(k);
      lerpCam(camAnim.fromPos, camAnim.toPos, s, camera.position);
      controls.target.lerpVectors(camAnim.fromTarget, camAnim.toTarget, s);
      if (k >= 1) { const done = camAnim.onDone; camAnim = null; done && done(); }
    }
    controls.update();
    if (camera.position.y < 0.85) camera.position.y = 0.85;

    // 体积光束光源位置
    tmpV.copy(ORB_CENTER).project(camera);
    const behind = tmpV.z > 1;
    FU.uLight.value.set(tmpV.x * 0.5 + 0.5, tmpV.y * 0.5 + 0.5);
    FU.uLightVis.value = behind ? 0 : (1 - smooth(clamp((Math.max(Math.abs(tmpV.x), Math.abs(tmpV.y)) - 0.7) / 0.8, 0, 1))) * U.uPower.value;
    FU.uTime.value = t + performance.now() * 0.001;

    composer.render(dt);

    // HUD
    frames++; fpsT += rawDt; hudT += rawDt;
    if (fpsT > 0.5) { fpsEl.textContent = Math.round(frames / fpsT); frames = 0; fpsT = 0; }
    if (hudT > 0.1) {
      hudT = 0;
      camera.getWorldDirection(tmpT);
      const az = ((Math.atan2(-tmpT.x, -tmpT.z) * 180 / Math.PI) + 360) % 360;
      const el = Math.asin(clamp(tmpT.y, -1, 1)) * 180 / Math.PI;
      azEl.textContent = az.toFixed(1).padStart(5, '0') + '°';
      elEl.textContent = (el >= 0 ? '+' : '−') + Math.abs(el).toFixed(1).padStart(4, '0') + '°';
      ticksEl.style.transform = `translateX(${-((az * 5) % 50)}px)`;
      const f = 0.9812 + 0.0061 * Math.sin(t * 0.37) + 0.0023 * Math.sin(t * 1.9);
      foundEl.textContent = f.toFixed(4);
      foundBar.style.width = (f * 100).toFixed(1) + '%';
      const d = new Date();
      clockEl.textContent = [d.getHours(), d.getMinutes(), d.getSeconds()].map((x) => String(x).padStart(2, '0')).join(':');
    }
  }

  document.body.classList.add('ready');
  window.__chaldeas = { scene, camera, renderer, controls, STATE, U, PRESETS, flyTo, composer, bloom, FU };
  tick();
}

main().catch((err) => {
  console.error(err);
  boot('加载失败：' + (err && err.message ? err.message : err), 'ERR');
});
