/**
 * cabin.js — 田园小木屋
 *
 * 构成：石砌地基 / 原木墙体（水平圆木，几何合并为单网格）/ 人字坡屋顶 / 石烟囱 /
 *      木门 / 2 扇窗户（夜晚发光 + 室内暖黄点光源）/ 门廊与台阶
 *
 * 性能：
 *  - 重复的原木、屋瓦用 BufferGeometryUtils.mergeGeometries 合并 → 大幅减少 draw call
 *  - 只有主要体块参与描边（userData.toonOutline = true），细节不描边，保证轮廓干净
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { makeToonMaterial, makeGlowMaterial } from '../render/toonMaterial.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

export function createCabin(opt = {}) {
  const terrainHeight = opt.height || (() => 0);
  const pos = opt.position || new THREE.Vector3(-5.2, 0, -8.5);
  const rotY = opt.rotationY ?? 0.42;

  const group = new THREE.Group();
  group.name = 'cabin';
  group.position.set(pos.x, terrainHeight(pos.x, pos.z), pos.z);
  group.rotation.y = rotY;
  group.scale.setScalar(opt.scale ?? 1);

  /* ---------------- 材质（低饱和马卡龙色） ---------------- */
  const matWood = makeToonMaterial(0xd9bb92);        // 原木
  const matWoodDark = makeToonMaterial(0xbf9a72);    // 深色木（门/柱）
  const matRoof = makeToonMaterial(0xc79a9a);        // 屋顶（藕粉）
  const matRoofEdge = makeToonMaterial(0xb5878c);
  const matStone = makeToonMaterial(0xc9c2b6);       // 石砌
  const matStoneDark = makeToonMaterial(0xaea79c);
  const matFrame = makeToonMaterial(0xa8c4b8);       // 窗框（薄荷）
  const matWindow = makeGlowMaterial(0xffca7a);      // 窗玻璃（昼夜驱动）

  const W = 4.6, D = 3.9, H = 2.5;                   // 墙体尺寸
  const LOG_R = 0.19;

  /* ---------------- 地基 ---------------- */
  const foundation = new THREE.Mesh(new THREE.BoxGeometry(W + 0.7, 0.75, D + 0.7), matStoneDark);
  foundation.position.y = 0.1;
  foundation.castShadow = true;
  foundation.receiveShadow = true;
  foundation.userData.toonOutline = true;
  foundation.userData.outlineOpt = { width: 0.02, color: 0xa98a72 };
  group.add(foundation);

  const floorSlab = new THREE.Mesh(new THREE.BoxGeometry(W + 0.3, 0.18, D + 0.3), matWood);
  floorSlab.position.y = 0.5;
  floorSlab.receiveShadow = true;
  group.add(floorSlab);

  /* ---------------- 原木墙体（合并为单网格） ---------------- */
  const logGeos = [];
  const logsPerWall = 6;
  const logSpacing = (H - 0.2) / logsPerWall;
  const wallBaseY = 0.56;

  function pushLog(len, x, y, z, rotZ = 0, rotY = 0) {
    const g = new THREE.CylinderGeometry(LOG_R, LOG_R, len, 7, 1, false);
    const m = new THREE.Matrix4();
    m.makeRotationZ(Math.PI / 2 + rotZ);
    g.applyMatrix4(m);
    const m2 = new THREE.Matrix4().makeRotationY(rotY);
    g.applyMatrix4(m2);
    g.translate(x, y, z);
    logGeos.push(g);
  }

  for (let i = 0; i < logsPerWall; i++) {
    const y = wallBaseY + LOG_R + i * logSpacing;
    // 前后墙（沿 X）
    pushLog(W, 0, y, D / 2);
    pushLog(W, 0, y, -D / 2);
    // 左右墙（沿 Z）
    pushLog(D, W / 2, y, 0, 0, Math.PI / 2);
    pushLog(D, -W / 2, y, 0, 0, Math.PI / 2);
  }
  const logsGeo = mergeGeometries(logGeos, false);
  logsGeo.computeVertexNormals();
  const logs = new THREE.Mesh(logsGeo, matWood);
  logs.castShadow = true;
  logs.receiveShadow = true;
  logs.userData.toonOutline = true;
  logs.userData.outlineOpt = { width: 0.02, color: 0xa98a72 };
  group.add(logs);
  logGeos.forEach((g) => g.dispose());

  /* ---------------- 山墙（三角） ---------------- */
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-W / 2 - 0.05, 0);
  gableShape.lineTo(W / 2 + 0.05, 0);
  gableShape.lineTo(0, 1.15);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.22, bevelEnabled: false });
  gableGeo.translate(0, 0, -0.11);
  const gableY = wallBaseY + LOG_R + logsPerWall * logSpacing - 0.06;

  for (const z of [D / 2 - 0.11, -D / 2 + 0.11]) {
    const gable = new THREE.Mesh(gableGeo, matWood);
    gable.position.set(0, gableY, z);
    gable.castShadow = true;
    gable.userData.toonOutline = true;
    gable.userData.outlineOpt = { width: 0.02, color: 0xa98a72 };
    group.add(gable);
  }

  /* ---------------- 屋顶 ---------------- */
  const roofLen = W + 1.05;
  const slopeLen = Math.sqrt((D / 2 + 0.5) ** 2 + 1.5 ** 2);
  const roofAngle = Math.atan2(1.5, D / 2 + 0.5);
  const roofGeo = new THREE.BoxGeometry(roofLen, 0.16, slopeLen);

  for (const s of [1, -1]) {
    const roof = new THREE.Mesh(roofGeo, matRoof);
    roof.position.set(0, gableY + 0.74, s * (D / 4 + 0.25));
    roof.rotation.x = s * roofAngle;
    roof.castShadow = true;
    roof.receiveShadow = true;
    roof.userData.toonOutline = true;
    roof.userData.outlineOpt = { width: 0.022, color: 0xa98a72 };
    group.add(roof);
  }
  // 屋脊
  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, roofLen, 7), matRoofEdge);
  ridge.rotation.z = Math.PI / 2;
  ridge.position.set(0, gableY + 1.5, 0);
  ridge.castShadow = true;
  group.add(ridge);

  /* ---------------- 烟囱 ---------------- */
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.66, 2.35, 0.66), matStone);
  chimney.position.set(-1.35, gableY + 1.35, -0.55);
  chimney.castShadow = true;
  chimney.userData.toonOutline = true;
  chimney.userData.outlineOpt = { width: 0.02, color: 0xa98a72 };
  group.add(chimney);
  const chimneyCap = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.14, 0.86), matStoneDark);
  chimneyCap.position.set(-1.35, gableY + 2.55, -0.55);
  chimneyCap.castShadow = true;
  group.add(chimneyCap);

  /* ---------------- 门 ---------------- */
  const doorW = 0.92, doorH = 1.62;
  const doorGroup = new THREE.Group();
  const door = new THREE.Mesh(new THREE.BoxGeometry(doorW, doorH, 0.1), matWoodDark);
  door.position.set(0, doorH / 2, 0);
  door.castShadow = true;
  door.userData.toonOutline = true;
  door.userData.outlineOpt = { width: 0.02, color: 0x9a7a62 };
  doorGroup.add(door);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), makeToonMaterial(0xe0c9a0));
  knob.position.set(doorW / 2 - 0.16, doorH * 0.52, 0.08);
  doorGroup.add(knob);
  doorGroup.position.set(-0.35, 0.56, D / 2 + 0.06);
  group.add(doorGroup);

  /* ---------------- 2 扇发光窗户 ---------------- */
  const windowPanes = [];
  const winSpecs = [
    { x: 1.15, y: 1.55, w: 0.92, h: 0.82 },   // 正面右侧
    { x: -1.6, y: 1.62, w: 0.62, h: 0.62 },   // 正面左侧（小圆窗感）
  ];

  winSpecs.forEach((spec, idx) => {
    const win = new THREE.Group();

    // 窗框
    const frame = new THREE.Mesh(new THREE.BoxGeometry(spec.w + 0.18, spec.h + 0.18, 0.09), matFrame);
    frame.castShadow = true;
    frame.userData.toonOutline = true;
    frame.userData.outlineOpt = { width: 0.018, color: 0x8fa89e };
    win.add(frame);

    // 内凹的暗部（让窗有厚度）
    const recess = new THREE.Mesh(
      new THREE.BoxGeometry(spec.w, spec.h, 0.16),
      makeToonMaterial(0x6f6a5e),
    );
    recess.position.z = -0.04;
    win.add(recess);

    // 发光玻璃（昼夜系统驱动颜色 → 亮度）
    const paneMat = matWindow.clone();
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(spec.w - 0.04, spec.h - 0.04), paneMat);
    pane.position.z = 0.06;
    win.add(pane);
    windowPanes.push(pane);

    // 十字窗棂
    const barV = new THREE.Mesh(new THREE.BoxGeometry(0.05, spec.h, 0.05), matFrame);
    barV.position.z = 0.085;
    win.add(barV);
    const barH = new THREE.Mesh(new THREE.BoxGeometry(spec.w, 0.05, 0.05), matFrame);
    barH.position.z = 0.085;
    win.add(barH);

    // 窗台 / 窗楣
    const sill = new THREE.Mesh(new THREE.BoxGeometry(spec.w + 0.3, 0.08, 0.22), matWoodDark);
    sill.position.set(0, -(spec.h / 2 + 0.13), 0.06);
    sill.castShadow = true;
    win.add(sill);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(spec.w + 0.24, 0.1, 0.18), matFrame);
    lintel.position.set(0, spec.h / 2 + 0.14, 0.05);
    lintel.castShadow = true;
    win.add(lintel);

    win.position.set(spec.x, spec.y, D / 2 + 0.06);
    group.add(win);
    idx; // 保留索引以便未来扩展
  });

  /* ---------------- 室内暖光（夜晚点亮） ---------------- */
  const windowLight = new THREE.PointLight(0xffb86a, 0, 14, 2);
  windowLight.position.set(0.2, 1.5, 0.2);
  windowLight.castShadow = false;
  group.add(windowLight);

  /* ---------------- 门廊与台阶 ---------------- */
  const porchY = 0.5;
  for (const px of [-0.12, 1.32]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 1.32, 7), matWoodDark);
    post.position.set(px, porchY + 0.66, D / 2 + 1.0);
    post.castShadow = true;
    post.userData.toonOutline = true;
    post.userData.outlineOpt = { width: 0.018, color: 0x9a7a62 };
    group.add(post);
  }
  const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.12, 1.18), matRoofEdge);
  porchRoof.position.set(0.62, porchY + 1.32, D / 2 + 0.92);
  porchRoof.rotation.x = 0.1;
  porchRoof.castShadow = true;
  porchRoof.userData.toonOutline = true;
  porchRoof.userData.outlineOpt = { width: 0.02, color: 0xa98a72 };
  group.add(porchRoof);
  const step = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.22, 0.42), matStoneDark);
  step.position.set(0.65, 0.36, D / 2 + 0.5);
  step.receiveShadow = true;
  step.castShadow = true;
  group.add(step);

  /* ---------------- 窗光衰减（供夜空反射用） ---------------- */
  function update(/* dt */) { /* 由昼夜系统直接写入材质与点光 */ }

  return {
    group,
    windowPanes,
    windowLight,
    update,
    /** 昼夜系统调用 */
    setWindowGlow(strength) {
      for (const p of windowPanes) p.material.color.setRGB(1.0 * (0.4 + strength * 0.6), 0.79 * (0.4 + strength * 0.6), 0.48 * (0.4 + strength * 0.6));
      windowLight.intensity = strength * 9.0;
    },
  };
}
