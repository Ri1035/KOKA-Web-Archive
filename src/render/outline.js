/**
 * outline.js — 手绘外轮廓描边（反向外壳 / inverted hull）
 *
 * 为什么用反向外壳而不是后处理边缘检测：
 * 后处理（深度+法线）会把物体内部的转折边也画出来，而需求是「仅外轮廓描边，内部线条不描边」。
 * 反向外壳天然只在外轮廓可见（内部被前向面遮挡），且描边宽度可控。
 *
 * 手绘感来源：
 * - 按顶点世界坐标哈希做「微小随机抖动」，让线宽不完全均匀
 * - 叠加一层很慢的“线条沸腾”(boil)，模拟逐帧重绘的手绘动画
 * - 描边颜色为浅棕，并随距离雾柔和淡出
 */
import * as THREE from 'three';

/** 昼夜系统会同步这组雾参数，保证描边与场景一起虚化 */
export const outlineFog = {
  color: { value: new THREE.Color(0xbcd6f0) },
  density: { value: 0.012 },
};

const outlineCache = new Map();

/**
 * @param {object} opt { width, color, jitter, boil, screenSpace }
 */
export function getOutlineMaterial(opt = {}) {
  const width = opt.width ?? 0.03;
  const color = opt.color ?? 0xbb9a80;      // 浅棕（更浅，避免粗黑硬轮廓）
  const jitter = opt.jitter ?? 0.35;
  const boil = opt.boil ?? 0.25;
  const key = `${width}|${color}|${jitter}|${boil}`;
  if (outlineCache.has(key)) return outlineCache.get(key);

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uWidth: { value: width },
      uColor: { value: new THREE.Color(color) },
      uJitter: { value: jitter },
      uBoil: { value: boil },
      uTime: { value: 0 },
      uFogColor: outlineFog.color,
      uFogDensity: outlineFog.density,
    },
    vertexShader: /* glsl */`
      uniform float uWidth;
      uniform float uJitter;
      uniform float uBoil;
      uniform float uTime;
      varying float vDepth;

      float h31(vec3 p){
        return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453123);
      }

      void main(){
        // 实例化支持：InstancedMesh 时把实例矩阵并入位置/法线
        #ifdef USE_INSTANCING
          vec4 localPos = instanceMatrix * vec4(position, 1.0);
          vec3 localNormal = mat3(instanceMatrix) * normal;
          vec3 seedPos = position + instanceMatrix[3].xyz;
        #else
          vec4 localPos = vec4(position, 1.0);
          vec3 localNormal = normal;
          vec3 seedPos = position;
        #endif
        vec3 n = normalize(normalMatrix * localNormal);
        vec4 mv = modelViewMatrix * localPos;

        // 屏幕宽度近似恒定：世界宽度随视距线性放大
        float viewZ = max(-mv.z, 0.001);
        float w = uWidth * max(viewZ * 0.055, 0.55);

        // 手绘抖动：基础抖动（固定）+ 极慢的线宽沸腾
        float j = h31(floor(seedPos * 23.0)) - 0.5;
        float b = h31(vec3(floor(uTime * 3.0), floor(seedPos.x * 17.0), floor(seedPos.y * 17.0))) - 0.5;
        w *= 1.0 + j * uJitter + b * uBoil * 0.35;

        mv.xyz += n * w;
        vDepth = viewZ;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */`
      uniform vec3 uColor;
      uniform vec3 uFogColor;
      uniform float uFogDensity;
      varying float vDepth;
      void main(){
        float f = 1.0 - exp(-uFogDensity * uFogDensity * vDepth * vDepth);
        gl_FragColor = vec4(mix(uColor, uFogColor, clamp(f, 0.0, 1.0)), 1.0);
      }
    `,
    side: THREE.BackSide,
  });
  mat.userData.isOutline = true;
  outlineCache.set(key, mat);
  return mat;
}

/**
 * 给网格挂一个描边外壳（几何共享，不额外占显存）
 * @returns {THREE.Mesh} 描边网格
 */
export function attachOutline(mesh, opt = {}) {
  const outline = new THREE.Mesh(mesh.geometry, getOutlineMaterial(opt));
  outline.renderOrder = -1;
  outline.castShadow = false;
  outline.receiveShadow = false;
  outline.frustumCulled = false;
  outline.userData.isOutline = true;
  outline.userData.skipOutline = true;
  outline.raycast = () => {};
  mesh.add(outline);
  return outline;
}

/** 推进所有描边材质的时间（手绘线条的缓慢“沸腾”） */
export function updateOutlineTime(t) {
  for (const m of outlineCache.values()) m.uniforms.uTime.value = t;
}

/** 遍历整棵树，为所有标记了 userData.toonOutline 的网格挂描边 */
export function attachOutlines(root) {
  const targets = [];
  root.traverse((o) => {
    if (o.isMesh && o.userData.toonOutline && !o.userData.isOutline) targets.push(o);
  });
  targets.forEach((m) => attachOutline(m, m.userData.outlineOpt || {}));
  return targets.length;
}
