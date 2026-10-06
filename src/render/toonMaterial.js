/**
 * toonMaterial.js — 二渲二（NPR）卡通材质工厂
 *
 * 设计要点：
 * 1. 基于 three 的 MeshToonMaterial：保留其阴影 / 雾 / 顶点色能力，用 2~3 段 gradientMap 做「二分光影」。
 * 2. 通过 onBeforeCompile 注入「橡皮手绘质感」：
 *    - 程序化纸纹颗粒（无任何贴图资源，纯程序生成）
 *    - 明暗交界处的轻微「铅笔线」压暗
 *    - 暗部偏冷 / 亮部偏暖的微染色，避免死板的纯色块
 * 3. 全部材质哑光：MeshToonMaterial 本身不含高光项，等于天然无镜面反光。
 */
import * as THREE from 'three';

/** 全场景共享的渐变贴图（3 段：暗 / 中间 / 亮） */
let gradientMap = null;
export function getGradientMap() {
  if (gradientMap) return gradientMap;
  // 三档卡通分级：暗部抬亮（150/255≈0.59），避免背光面变成"灰蓝黑块"
  const steps = new Uint8Array([150, 205, 255]);
  gradientMap = new THREE.DataTexture(steps, steps.length, 1, THREE.RedFormat);
  gradientMap.minFilter = THREE.NearestFilter;
  gradientMap.magFilter = THREE.NearestFilter;
  gradientMap.generateMipmaps = false;
  gradientMap.needsUpdate = true;
  return gradientMap;
}

/** 昼夜系统会持续更新这组「手绘着色」参数 */
export const toonUniforms = {
  uSunDir: { value: new THREE.Vector3(0.4, 0.8, 0.3) },
  uGrain: { value: 0.075 },        // 纸纹颗粒强度
  uGrainScale: { value: 5.5 },     // 颗粒频率（世界坐标）
  uEdgeWidth: { value: 0.13 },     // 明暗交界带宽度
  uEdgeDark: { value: 0.16 },      // 交界处压暗量
  uShadowTint: { value: new THREE.Color(0.86, 0.9, 1.02) }, // 暗部染色
  uHighlightTint: { value: new THREE.Color(1.02, 1.0, 0.96) },
  uNormalShade: { value: 1.0 },      // 0 = 关闭基于法线的染色（蒙皮网格用）
};

const GRAIN_GLSL = /* glsl */`
  float handHash(vec3 p){
    return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453123);
  }
  // 低频纸纹：两个尺度叠加，模拟橡皮擦/蜡笔在纸上的颗粒
  float paperGrain(vec3 wp, float scale){
    float a = handHash(floor(wp * scale));
    float b = handHash(floor(wp * scale * 3.1) + 11.7);
    return mix(a, b, 0.35);
  }
`;

/**
 * 创建卡通材质
 * @param {number|THREE.Color} color 基础色（低饱和马卡龙色）
 * @param {object} opt { map, vertexColors, side, transparent, opacity, emissive, emissiveIntensity, flatShading }
 */
export function makeToonMaterial(color, opt = {}) {
  const mat = new THREE.MeshToonMaterial({
    color,
    gradientMap: getGradientMap(),
    ...opt,
  });

  // 关闭镜面/环境反射相关能力（MeshToonMaterial 本就没有，这里显式声明意图）
  mat.userData.npr = true;

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uSunDir = toonUniforms.uSunDir;
    shader.uniforms.uGrain = toonUniforms.uGrain;
    shader.uniforms.uGrainScale = toonUniforms.uGrainScale;
    shader.uniforms.uEdgeWidth = toonUniforms.uEdgeWidth;
    shader.uniforms.uEdgeDark = toonUniforms.uEdgeDark;
    shader.uniforms.uShadowTint = toonUniforms.uShadowTint;
    shader.uniforms.uHighlightTint = toonUniforms.uHighlightTint;
    shader.uniforms.uNormalShade = { value: opt.skinNormalShade === false ? 0 : 1 };

    // ---- 顶点：传递世界坐标与世界法线 ----
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         varying vec3 vHandWPos;
         varying vec3 vHandWNormal;`
      )
      .replace(
        '#include <beginnormal_vertex>',
        `#include <beginnormal_vertex>
         vHandWNormal = normalize(mat3(modelMatrix) * objectNormal);`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         vHandWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
      );

    // ---- 片元：纸纹颗粒 + 交界线 + 明暗染色 ----
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         varying vec3 vHandWPos;
         varying vec3 vHandWNormal;
         uniform vec3 uSunDir;
         uniform float uGrain;
         uniform float uGrainScale;
         uniform float uEdgeWidth;
         uniform float uEdgeDark;
         uniform vec3 uShadowTint;
         uniform vec3 uHighlightTint;
         uniform float uNormalShade;
         ${GRAIN_GLSL}`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
         {
           // 1) 纸纹颗粒（亮度微扰，肉眼像铅笔/蜡笔在纸面上的颗粒）
           float g = paperGrain(vHandWPos, uGrainScale);
           diffuseColor.rgb *= 1.0 + (g - 0.5) * uGrain * 2.0;

           // 2) 依据单向光方向做二分判定，用于染色与交界线
           float ndl = dot(normalize(vHandWNormal), normalize(uSunDir));
           float lit = mix(1.0, smoothstep(0.0, 0.06, ndl), uNormalShade);
           diffuseColor.rgb *= mix(uShadowTint, uHighlightTint, lit);

           // 3) 明暗交界处的轻微“铅笔线”
           float edge = (1.0 - smoothstep(0.0, uEdgeWidth, abs(ndl))) * uNormalShade;
           diffuseColor.rgb *= 1.0 - edge * uEdgeDark;
         }`
      );
  };

  // 让 three 为每种「注入过的材质」单独编译（不同 map/vertexColors 参数组合）
  mat.customProgramCacheKey = () => 'npr-toon';
  return mat;
}

/** 自发光材质（窗户玻璃、灯罩）：同样哑光，但亮度由昼夜系统驱动 */
export function makeGlowMaterial(color = 0xffd9a0) {
  return new THREE.MeshBasicMaterial({ color, toneMapped: false });
}
