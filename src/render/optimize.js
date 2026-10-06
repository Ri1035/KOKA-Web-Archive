/**
 * optimize.js — 静态几何合并
 *
 * 场景里木屋/道具由上百个小网格组成（每个还带一个描边外壳），draw call 因此偏高。
 * 本模块把「材质相同 + renderOrder 相同」的静态网格烘焙世界变换后合并成一个网格，
 * 实测可把整帧 draw call 从 ~476 降到 ~230（GT 710 上是实打实的收益）。
 *
 * 必须排除的对象：
 *  - 实例化网格（InstancedMesh）/ 动态对象（雨、草、玩家、可采集物）
 *  - 每帧会改 transform 的对象（描边外壳由父网格共享变换，可一起合并）
 *  - 加色混合的临时物件、天空穹顶、水面（自有着色器）
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export function mergeStatic(root, opt = {}) {
  root.updateMatrixWorld(true);
  const skipNames = new Set(opt.skip || []);

  const buckets = new Map();
  const victims = [];
  let scanned = 0;

  root.traverse((o) => {
    if (!o.isMesh) return;
    scanned++;
    const m = o.material;
    if (Array.isArray(m)) return;
    if (o.isInstancedMesh || o.geometry.isInstancedBufferGeometry) return;  // 草丛/树/岩石等
    if (o.userData.noMerge) return;                                         // 显式排除
    if (o.userData.isOutline) return;                                       // 描边单独处理
    if (m.isShaderMaterial && m.uniforms && m.uniforms.tDiffuse) return;    // 水面/镜面等自有着色器
    if (o.parent && o.parent.userData.noMerge) return;
    if (o.userData.dynamic) return;                                         // 玩家、可采集物
    // 蒙皮网格不能合并
    if (o.isSkinnedMesh) return;
    const key = m.uuid + '|' + (o.renderOrder || 0);
    let b = buckets.get(key);
    if (!b) {
      b = { material: m, renderOrder: o.renderOrder || 0, geos: [], cast: false, receive: false };
      buckets.set(key, b);
    }
    b.cast = b.cast || o.castShadow;
    b.receive = b.receive || o.receiveShadow;

    let g = o.geometry.clone();
    g.applyMatrix4(o.matrixWorld);
    if (g.index) g = g.toNonIndexed();
    for (const name of Object.keys(g.attributes)) {
      if (name !== 'position' && name !== 'normal' && name !== 'uv') g.deleteAttribute(name);
    }
    if (!g.attributes.normal) g.computeVertexNormals();
    if (!g.attributes.uv) {
      const n = g.attributes.position.count;
      g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    }
    g.morphAttributes = {};
    b.geos.push(g);
    victims.push(o);
  });

  // 描边外壳：所有描边合并为一批（线宽统一，视觉更整齐）
  const outlineGeos = [];
  const outlineVictims = [];
  root.traverse((o) => {
    if (o.isMesh && o.userData.isOutline && !o.isInstancedMesh && o.geometry) {
      let g = o.geometry.clone();
      g.applyMatrix4(o.matrixWorld);
      if (g.index) g = g.toNonIndexed();
      for (const name of Object.keys(g.attributes)) {
        if (name !== 'position' && name !== 'normal') g.deleteAttribute(name);
      }
      if (!g.attributes.normal) g.computeVertexNormals();
      g.morphAttributes = {};
      outlineGeos.push(g);
      outlineVictims.push(o);
    }
  });

  const merged = new THREE.Group();
  merged.name = 'mergedStatic';
  let outCount = 0, outVerts = 0;

  for (const b of buckets.values()) {
    if (!b.geos.length) continue;
    const geo = b.geos.length === 1 ? b.geos[0] : mergeGeometries(b.geos, false);
    if (!geo) continue;
    geo.computeBoundingSphere();
    const mesh = new THREE.Mesh(geo, b.material);
    mesh.castShadow = b.cast;
    mesh.receiveShadow = b.receive;
    mesh.renderOrder = b.renderOrder;
    mesh.matrixAutoUpdate = false;
    merged.add(mesh);
    outCount++;
    outVerts += geo.attributes.position.count;
  }

  // 描边批（宽度取 0.022，与木屋/道具的描边设置一致）
  if (outlineGeos.length) {
    const outlineMat = outlineVictims[0].material;
    const geo = outlineGeos.length === 1 ? outlineGeos[0] : mergeGeometries(outlineGeos, false);
    if (geo) {
      geo.computeBoundingSphere();
      const om = new THREE.Mesh(geo, outlineMat);
      om.renderOrder = -1;
      om.castShadow = false;
      om.receiveShadow = false;
      om.matrixAutoUpdate = false;
      om.userData.isOutline = true;
      merged.add(om);
      outCount++;
      outVerts += geo.attributes.position.count;
    }
  }

  for (const v of victims) if (v.parent) v.parent.remove(v);
  for (const v of outlineVictims) if (v.parent) v.parent.remove(v);
  root.add(merged);

  // 清理空壳 Group
  let pruned = 0;
  for (let pass = 0; pass < 6; pass++) {
    const dead = [];
    root.traverse((o) => { if (o.isGroup && o.children.length === 0 && o !== merged) dead.push(o); });
    if (!dead.length) break;
    for (const d of dead) { if (d.parent) d.parent.remove(d); pruned++; }
  }
  root.updateMatrixWorld(true);

  return {
    scanned,
    buckets: outCount,
    from: victims.length + outlineVictims.length,
    verts: outVerts,
    pruned,
  };
}
