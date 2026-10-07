/**
 * cabin.js — 田园小木屋（升级版）
 *
 * 相比初版补充：石板基座 + 散石 / 木板墙（程序化木纹贴图）/ 叠瓦屋顶（瓦片贴图 + 屋脊压条 + 屋檐压条）/
 * 转角立柱 / 百叶窗 + 窗台花箱 + 半掩窗帘 / 木门五金（门框·合页·门把·门灯）/ 门廊（栏杆 + 台阶 + 地垫）/
 * 石砌烟囱 + 炊烟 / 院内道具：柴垛、水井、菜园畦。
 *
 * 性能：重复构件（木板、原木、散石）合并几何；只有主要体块参与描边。
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { makeToonMaterial, makeGlowMaterial } from '../render/toonMaterial.js';
import {
  stoneTexture, shingleTexture, plankTexture, dirtTexture, clothTexture, softCircleTexture,
} from '../render/textures.js';

/** 复制贴图并单独设置平铺次数（Texture.clone 共享图像数据，不额外占显存） */
function tile(baseTex, rx, ry) {
  const t = baseTex.clone();
  t.needsUpdate = true;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  return t;
}

export function createCabin(opt = {}) {
  const terrainHeight = opt.height || (() => 0);
  const pos = opt.position || new THREE.Vector3(-4.6, 0, -7.6);
  const rotY = opt.rotationY ?? 0.16;

  const group = new THREE.Group();
  group.name = 'cabin';
  group.position.set(pos.x, terrainHeight(pos.x, pos.z), pos.z);
  group.rotation.y = rotY;
  group.scale.setScalar(opt.scale ?? 1.3);

  /* ---------------- 程序化贴图 ---------------- */
  const texStone = stoneTexture([2, 2]);
  const texStoneChimney = tile(texStone, 1.5, 3);
  const texPlank = plankTexture([2, 1], '#d3b184');
  const texShingle = shingleTexture([5, 2]);
  const texShingleEdge = tile(texShingle, 3, 1);
  const texDirt = dirtTexture([2, 2]);
  const texCloth = clothTexture([1, 1]);
  const texPuff = softCircleTexture();

  /* ---------------- 材质 ---------------- */
  const matWood = makeToonMaterial(0xffffff, { map: texPlank, color: 0xf2dcbd });
  const matWoodDark = makeToonMaterial(0xffffff, { map: texPlank, color: 0xbb9066 });
  const matStone = makeToonMaterial(0xffffff, { map: texStone, color: 0xe8e2d8 });
  const matStoneChimney = makeToonMaterial(0xffffff, { map: texStoneChimney, color: 0xded8ce });
  const matRoof = makeToonMaterial(0xffffff, { map: texShingle, color: 0xe6b6b6 });
  const matRoofEdge = makeToonMaterial(0xffffff, { map: texShingleEdge, color: 0xcc9a9a });
  const matFrame = makeToonMaterial(0xeaf2e8);
  const matShutter = makeToonMaterial(0x9dc4b4);
  const matSoil = makeToonMaterial(0xffffff, { map: texDirt, color: 0xb99a78 });
  const matLeaf = makeToonMaterial(0x8fc47a);
  const matMetal = makeToonMaterial(0x9aa2a8);
  const matWindow = makeGlowMaterial(0xffca7a);
  const matCurtain = makeToonMaterial(0xffffff, { map: texCloth, color: 0xd8c8e4, side: THREE.DoubleSide });
  const matMat = makeToonMaterial(0xffffff, { map: texCloth, color: 0xc4b0d8 });

  const W = 4.6, D = 3.9, H = 2.5;
  const PLANKS = 7;
  const wallBaseY = 0.56;
  const POST_HALF = 0.13;              // 转角立柱半宽（四角收口用，墙体板端收在这里）

  /* ---------------- 石板基座 + 散石 ---------------- */
  const foundation = new THREE.Mesh(new THREE.BoxGeometry(W + 0.8, 0.8, D + 0.8), matStone);
  foundation.position.y = 0.1;
  foundation.castShadow = true;
  foundation.receiveShadow = true;
  foundation.userData.toonOutline = true;
  foundation.userData.outlineOpt = { width: 0.02, color: 0xa98a72 };
  group.add(foundation);

  /* ---------------- 基座周边散石 ----------------
   * 根因记录：旧版把散石按**圆形**排布（半径 W/2+0.44 与 D/2+0.44 各用各的），
   * 但基座是**矩形**（W+0.8 × D+0.8）。两者对不上——矩形四角是"缺角"的，
   * 圆形环在角上的石头必然落在基座之外、悬在半空（实测散石包围盒5.79×5.01
   * 比基座 5.40×4.70 大一圈）。
   * 修法：沿矩形四条边均匀排布，每颗石头都坐在基座顶面上。
   */
  const stoneGeos = [];
  {
    const bw = (W + 0.8) / 2;          // 基座半宽
    const bd = (D + 0.8) / 2;          // 基座半深
    const perSide = 7;                 // 每条边的石头数
    let idx = 0;
    const pushStone = (x, z, seed) => {
      const g = new THREE.IcosahedronGeometry(0.12 + (seed % 4) * 0.02, 0);
      g.scale(1.1, 0.72, 0.9);
      g.translate(x, -0.02, z);        // 坐在基座顶面
      stoneGeos.push(g);
      idx++;
    };
    // 沿矩形四条边均匀排布，每边 perSide 颗（角上不重复）
    for (let s = 0; s < 4; s++) {
      for (let k = 0; k < perSide; k++) {
        // t ∈ (0,1)，两端各留半格避免与邻边石头重叠
        const t = (k + 0.5) / perSide;
        let x, z;
        if (s === 0) { x = -bw + t * bw * 2; z = bd; }             // 前
        else if (s === 1) { x = bw; z = bd - t * bd * 2; }        // 右
        else if (s === 2) { x = bw - t * bw * 2; z = -bd; }       // 后
        else { x = -bw; z = -bd + t * bd * 2; }                   // 左
        pushStone(x, z, idx);
      }
    }
  }
  const stoneRing = new THREE.Mesh(mergeGeometries(stoneGeos, false), matStone);
  stoneRing.castShadow = true;
  stoneRing.receiveShadow = true;
  group.add(stoneRing);
  stoneGeos.forEach((g) => g.dispose());

  const floorSlab = new THREE.Mesh(new THREE.BoxGeometry(W + 0.3, 0.18, D + 0.3), matWoodDark);
  floorSlab.position.y = 0.52;
  floorSlab.receiveShadow = true;
  group.add(floorSlab);

  /* ---------------- 木板墙 ---------------- */
  const plankGeos = [];
  const plankH = (H - 0.2) / PLANKS;
  /**
   * 放一块墙板。
   *
   * 根因记录（本轮修的穿模 bug）：旧实现是
   *   const g = new THREE.BoxGeometry(rotY ? 0.13 : len, h, rotY ? len : 0.13);
   *   g.applyMatrix4(makeRotationY(rotY));   // ← 这一次旋转是多余的
   * 几何体在rotY 分支里**已经**是"X 向 0.13 薄、Z 向 len 长"的正确朝向
   * （沿 Z 铺一堵墙），随后又整体绕 Y 转 90°，等于把长边从 Z 甩到了 X。
   * 于是侧墙变成 X 向 3.9 长，平移到 x=±2.3 后跨度达±4.25，
   * 而室内只有 ±2.3 —— 一堵墙直接横穿房间内部，在屋里看到一块插进来的木板。
   *
   * 修法：去掉那次旋转。只用 rotY 作为"沿哪个轴铺"的开关，不再同时改变几何朝向。
   */
  const pushPlank = (len, x, y, z, alongZ) => {
    // alongZ=true → 沿 Z 铺（侧墙，X 向薄）；false → 沿 X 铺（前后墙，Z 向薄）
    const g = alongZ
      ? new THREE.BoxGeometry(0.13, plankH * 0.92, len)
      : new THREE.BoxGeometry(len, plankH * 0.92, 0.13);
    g.translate(x, y, z);
    plankGeos.push(g);
  };
  for (let i = 0; i < PLANKS; i++) {
    const y = wallBaseY + plankH * (i + 0.5);
    const inset = (i % 2) * 0.02;
    // 前后墙：沿 X 铺，贴在 z = ±D/2
    pushPlank(W, 0, y, D / 2 - inset, false);
    pushPlank(W, 0, y, -D / 2 + inset, false);
    // 侧墙：沿 Z 铺，贴在 x = ±W/2。
    // 长度收进角柱内侧（POST_HALF = 0.13），让四角由角柱收口，
    // 避免板端从角柱外侧穿出来。
    pushPlank(D - POST_HALF * 2, W / 2 - inset, y, 0, true);
    pushPlank(D - POST_HALF * 2, -W / 2 + inset, y, 0, true);
  }
  const planks = new THREE.Mesh(mergeGeometries(plankGeos, false), matWood);
  planks.castShadow = true;
  planks.receiveShadow = true;
  planks.userData.toonOutline = true;
  planks.userData.outlineOpt = { width: 0.022, color: 0xa98a72 };
  group.add(planks);
  plankGeos.forEach((g) => g.dispose());

  for (const [cx, cz] of [[W / 2, D / 2], [-W / 2, D / 2], [W / 2, -D / 2], [-W / 2, -D / 2]]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(POST_HALF * 2, H + 0.12, POST_HALF * 2), matWoodDark);
    post.position.set(cx, wallBaseY + (H + 0.12) / 2 - 0.1, cz);
    post.castShadow = true;
    group.add(post);
  }

  /* ---------------- 山墙 ---------------- */
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-W / 2 - 0.05, 0);
  gableShape.lineTo(W / 2 + 0.05, 0);
  gableShape.lineTo(0, 1.15);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.22, bevelEnabled: false });
  gableGeo.translate(0, 0, -0.11);
  const gableY = wallBaseY + plankH * PLANKS - 0.06;
  for (const z of [D / 2 - 0.11, -D / 2 + 0.11]) {
    const gable = new THREE.Mesh(gableGeo, matWood);
    gable.position.set(0, gableY, z);
    gable.castShadow = true;
    gable.userData.toonOutline = true;
    gable.userData.outlineOpt = { width: 0.022, color: 0xa98a72 };
    group.add(gable);
  }

  /* ---------------- 叠瓦屋顶 ---------------- */
  const roofLen = W + 1.05;
  const slopeLen = Math.sqrt((D / 2 + 0.5) ** 2 + 1.5 ** 2);
  const roofAngle = Math.atan2(1.5, D / 2 + 0.5);
  const roofGeo = new THREE.BoxGeometry(roofLen, 0.18, slopeLen);
  for (const s of [1, -1]) {
    const roof = new THREE.Mesh(roofGeo, matRoof);
    roof.position.set(0, gableY + 0.74, s * (D / 4 + 0.25));
    roof.rotation.x = s * roofAngle;
    roof.castShadow = true;
    roof.receiveShadow = true;
    roof.userData.toonOutline = true;
    roof.userData.outlineOpt = { width: 0.024, color: 0xa98a72 };
    group.add(roof);
    // 屋檐压条
    const eave = new THREE.Mesh(new THREE.BoxGeometry(roofLen + 0.14, 0.14, 0.22), matRoofEdge);
    eave.position.set(0, gableY + 0.74 - Math.sin(roofAngle) * slopeLen * 0.5, s * (D / 4 + 0.25 + Math.cos(roofAngle) * slopeLen * 0.5));
    eave.rotation.x = s * roofAngle;
    eave.castShadow = true;
    group.add(eave);
  }
  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, roofLen, 8), matRoofEdge);
  ridge.rotation.z = Math.PI / 2;
  ridge.position.set(0, gableY + 1.5, 0);
  ridge.castShadow = true;
  group.add(ridge);

  /* ---------------- 石砌烟囱 + 炊烟 ---------------- */
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.5, 0.7), matStoneChimney);
  chimney.position.set(-1.35, gableY + 1.4, -0.55);
  chimney.castShadow = true;
  chimney.userData.toonOutline = true;
  chimney.userData.outlineOpt = { width: 0.022, color: 0xa98a72 };
  group.add(chimney);
  const chimneyCap = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.16, 0.92), matStone);
  chimneyCap.position.set(-1.35, gableY + 2.72, -0.55);
  chimneyCap.castShadow = true;
  group.add(chimneyCap);

  const smoke = new THREE.Group();
  smoke.position.set(-1.35, gableY + 2.85, -0.55);
  const smokePuffs = [];
  for (let i = 0; i < 7; i++) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(0.6, 0.6),
      new THREE.MeshBasicMaterial({ map: texPuff, transparent: true, opacity: 0.3, depthWrite: false, color: 0xf4efe8 }),
    );
    m.userData.phase = i / 7;
    m.userData.noMerge = true;         // 炊烟逐帧动画，不能并入静态几何
    smokePuffs.push(m);
    smoke.add(m);
  }
  group.add(smoke);

  /* ---------------- 木门（含五金） ---------------- */
  const doorW = 0.95, doorH = 1.68;
  const doorGroup = new THREE.Group();
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.24, doorH + 0.18, 0.12), matWoodDark);
  doorFrame.position.set(0, doorH / 2, 0.02);
  doorFrame.castShadow = true;
  doorFrame.userData.toonOutline = true;
  doorFrame.userData.outlineOpt = { width: 0.02, color: 0x9a7a62 };
  doorGroup.add(doorFrame);
  const door = new THREE.Mesh(new THREE.BoxGeometry(doorW, doorH, 0.09), matWood);
  door.position.set(0, doorH / 2, 0.08);
  door.castShadow = true;
  doorGroup.add(door);
  for (const y of [0.32, doorH - 0.32]) {
    const h = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.04), matMetal);
    h.position.set(-doorW / 2 + 0.14, y, 0.14);
    doorGroup.add(h);
  }
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), matMetal);
  knob.position.set(doorW / 2 - 0.14, doorH * 0.5, 0.15);
  doorGroup.add(knob);
  const doorWin = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.5), matWindow.clone());
  doorWin.position.set(0, doorH - 0.42, 0.14);
  doorGroup.add(doorWin);
  doorGroup.position.set(-0.35, 0.56, D / 2 + 0.06);
  group.add(doorGroup);

  /* ---------------- 2 扇发光窗 ---------------- */
  const windowPanes = [doorWin];
  const winSpecs = [
    { x: 1.15, y: 1.6, w: 0.95, h: 0.85, flowerBox: true },
    { x: -1.65, y: 1.66, w: 0.66, h: 0.66, flowerBox: false },
  ];

  winSpecs.forEach((spec) => {
    const win = new THREE.Group();

    const frame = new THREE.Mesh(new THREE.BoxGeometry(spec.w + 0.2, spec.h + 0.2, 0.1), matFrame);
    frame.castShadow = true;
    frame.userData.toonOutline = true;
    frame.userData.outlineOpt = { width: 0.018, color: 0x8fa89e };
    win.add(frame);

    const recess = new THREE.Mesh(new THREE.BoxGeometry(spec.w, spec.h, 0.18), makeToonMaterial(0x6a6558));
    recess.position.z = -0.05;
    win.add(recess);

    const pane = new THREE.Mesh(new THREE.PlaneGeometry(spec.w - 0.04, spec.h - 0.04), matWindow.clone());
    pane.position.z = 0.055;
    win.add(pane);
    windowPanes.push(pane);

    const barV = new THREE.Mesh(new THREE.BoxGeometry(0.05, spec.h, 0.05), matFrame);
    barV.position.z = 0.08;
    win.add(barV);
    const barH = new THREE.Mesh(new THREE.BoxGeometry(spec.w, 0.05, 0.05), matFrame);
    barH.position.z = 0.08;
    win.add(barH);

    const curtain = new THREE.Mesh(new THREE.PlaneGeometry(spec.w * 0.5, spec.h * 0.92), matCurtain);
    curtain.position.set(-spec.w * 0.22, 0, 0.02);
    win.add(curtain);

    const sill = new THREE.Mesh(new THREE.BoxGeometry(spec.w + 0.34, 0.09, 0.24), matWoodDark);
    sill.position.set(0, -(spec.h / 2 + 0.14), 0.06);
    sill.castShadow = true;
    win.add(sill);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(spec.w + 0.26, 0.11, 0.2), matFrame);
    lintel.position.set(0, spec.h / 2 + 0.15, 0.05);
    lintel.castShadow = true;
    win.add(lintel);

    // 百叶窗
    for (const s of [-1, 1]) {
      const shutter = new THREE.Mesh(new THREE.BoxGeometry(spec.w * 0.52, spec.h * 0.98, 0.06), matShutter);
      shutter.position.set(s * (spec.w / 2 + spec.w * 0.28), 0, 0.14);
      shutter.rotation.y = s * 0.3;
      shutter.castShadow = true;
      shutter.userData.toonOutline = true;
      shutter.userData.outlineOpt = { width: 0.016, color: 0x7fa294 };
      win.add(shutter);
      for (let k = 0; k < 4; k++) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(spec.w * 0.46, 0.035, 0.02), matFrame);
        slat.position.set(s * (spec.w / 2 + spec.w * 0.28), -(spec.h * 0.3) + k * (spec.h * 0.2), 0.18);
        slat.rotation.y = s * 0.3;
        win.add(slat);
      }
    }

    // 窗台花箱
    if (spec.flowerBox) {
      const box = new THREE.Mesh(new THREE.BoxGeometry(spec.w + 0.12, 0.24, 0.26), matWoodDark);
      box.position.set(0, -(spec.h / 2 + 0.33), 0.16);
      box.castShadow = true;
      box.userData.toonOutline = true;
      box.userData.outlineOpt = { width: 0.016, color: 0x9a7a62 };
      win.add(box);
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 5), matLeaf);
      leaf.scale.set(4.4, 0.6, 1);
      leaf.position.set(0, -(spec.h / 2 + 0.22), 0.16);
      win.add(leaf);
      for (let i = 0; i < 5; i++) {
        const petals = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 5), makeToonMaterial([0xf6a8c0, 0xfff0a8, 0xc9b6f2][i % 3]));
        petals.position.set(-spec.w * 0.4 + i * (spec.w * 0.2), -(spec.h / 2 + 0.15), 0.2);
        win.add(petals);
      }
    }

    win.position.set(spec.x, spec.y, D / 2 + 0.06);
    group.add(win);
  });

  /* ---------------- 室内暖光 + 门灯 ---------------- */
  const windowLight = new THREE.PointLight(0xffb86a, 0, 16, 2);
  windowLight.position.set(0.2, 1.5, 0.2);
  group.add(windowLight);

  const lampArm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.3), matMetal);
  lampArm.position.set(-1.08, 2.12, D / 2 + 0.16);
  group.add(lampArm);
  const lampBody = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, 0.22, 6), matMetal);
  lampBody.position.set(-1.08, 1.96, D / 2 + 0.3);
  group.add(lampBody);
  const lampGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.145, 0.2, 6), matWindow.clone());
  lampGlow.position.set(-1.08, 1.96, D / 2 + 0.3);
  group.add(lampGlow);
  windowPanes.push(lampGlow);

  /* ---------------- 门廊 ---------------- */
  const porchY = 0.5;
  const porch = new THREE.Group();
  for (const px of [-0.12, 1.32]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 1.32, 8), matWoodDark);
    post.position.set(px, porchY + 0.66, D / 2 + 1.0);
    post.castShadow = true;
    post.userData.toonOutline = true;
    post.userData.outlineOpt = { width: 0.018, color: 0x9a7a62 };
    porch.add(post);
  }
  for (const y of [0.28, 0.62]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.07, 0.07), matWoodDark);
    rail.position.set(0.6, porchY + y, D / 2 + 1.0);
    rail.castShadow = true;
    porch.add(rail);
  }
  for (let i = 0; i < 5; i++) {
    const bal = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.62, 0.05), matWoodDark);
    bal.position.set(-0.12 + i * 0.36, porchY + 0.42, D / 2 + 1.0);
    porch.add(bal);
  }
  const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.12, 1.2), matRoofEdge);
  porchRoof.position.set(0.62, porchY + 1.34, D / 2 + 0.92);
  porchRoof.rotation.x = 0.1;
  porchRoof.castShadow = true;
  porchRoof.userData.toonOutline = true;
  porchRoof.userData.outlineOpt = { width: 0.02, color: 0xa98a72 };
  porch.add(porchRoof);
  const step = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.22, 0.44), matStone);
  step.position.set(0.62, 0.36, D / 2 + 0.52);
  step.castShadow = true;
  step.receiveShadow = true;
  porch.add(step);
  const matSquare = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.62), matMat);
  matSquare.rotation.x = -Math.PI / 2;
  matSquare.position.set(0.62, 0.472, D / 2 + 0.64);
  porch.add(matSquare);
  group.add(porch);

  /* ---------------- 柴垛 ---------------- */
  const logGeos = [];
  for (let row = 0; row < 4; row++) {
    const count = 5 - Math.floor(row / 2);
    for (let i = 0; i < count; i++) {
      const r = 0.1 + (i % 3) * 0.012;
      const g = new THREE.CylinderGeometry(r, r, 1.1, 7);
      g.rotateZ(Math.PI / 2);
      g.translate(0, 0.12 + row * 0.21, (i - (count - 1) / 2) * 0.22);
      logGeos.push(g);
    }
  }
  const woodpile = new THREE.Mesh(mergeGeometries(logGeos, false), matWoodDark);
  woodpile.castShadow = true;
  woodpile.receiveShadow = true;
  woodpile.position.set(W / 2 + 1.5, 0.04, D / 2 - 1.0);
  woodpile.rotation.y = -0.4;
  woodpile.userData.toonOutline = true;
  woodpile.userData.outlineOpt = { width: 0.02, color: 0x9a7a62 };
  group.add(woodpile);
  logGeos.forEach((g) => g.dispose());

  /* ---------------- 水井 ---------------- */
  const well = new THREE.Group();
  const wellRingMat = matStone.clone();
  wellRingMat.side = THREE.DoubleSide;
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 0.7, 12, 1, true), wellRingMat);
  ring.position.y = 0.35;
  ring.castShadow = true;
  ring.receiveShadow = true;
  well.add(ring);
  const cap = new THREE.Mesh(new THREE.TorusGeometry(0.57, 0.06, 6, 16), matStone);
  cap.rotation.x = Math.PI / 2;
  cap.position.y = 0.7;
  well.add(cap);
  for (const s of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.15, 0.1), matWoodDark);
    post.position.set(s * 0.46, 1.22, 0);
    post.castShadow = true;
    well.add(post);
  }
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.05, 8), matWoodDark);
  beam.rotation.z = Math.PI / 2;
  beam.position.y = 1.72;
  well.add(beam);
  const wellRoof = new THREE.Mesh(new THREE.ConeGeometry(0.86, 0.44, 8), matRoofEdge);
  wellRoof.position.y = 2.0;
  wellRoof.castShadow = true;
  well.add(wellRoof);
  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.2, 8), matWoodDark);
  bucket.position.set(0.14, 1.36, 0);
  well.add(bucket);
  well.position.set(-W / 2 - 2.4, 0.04, D / 2 + 0.7);
  group.add(well);

  /* ---------------- 菜园畦 ---------------- */
  // 根因记录：旧版每株苗是一个 SphereGeometry(0.09) 缩放成 (1, 1.6, 1)，
  // 渲染出来是一根橙色木桩（材质 matLeaf 是绿的，但菜园整体被大量橙色实体占据，
  // 实际读起来像"插了一院子胡萝卜"）。这里改成「叶片簇 + 短茎」的真正幼苗造型，
  // 并让每株高度/朝向有差异，避免复制粘贴感。
  const garden = new THREE.Group();
  const matSproutStem = makeToonMaterial(0x6fa85a);
  const leafGeos = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const tilt = 0.52 + (i % 3) * 0.14;             // 外倾角度逐片变化
    const len = 0.17 + (i % 2) * 0.045;
    const g = new THREE.SphereGeometry(0.05, 6, 4);
    g.scale(1.0, 0.30, 2.3);                        // 压扁成叶片
    g.rotateX(tilt);
    g.rotateY(a);
    g.translate(Math.cos(a) * 0.055, len * 0.52, Math.sin(a) * 0.055);
    leafGeos.push(g);
  }
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.6;
    const g = new THREE.SphereGeometry(0.045, 6, 4);
    g.scale(1.0, 0.28, 2.0);
    g.rotateX(0.95);
    g.rotateY(a);
    g.translate(Math.cos(a) * 0.04, 0.24, Math.sin(a) * 0.04);
    leafGeos.push(g);
  }
  const leavesGeo = mergeGeometries(leafGeos, false);
  leafGeos.forEach((g) => g.dispose());

  for (let row = 0; row < 3; row++) {
    const bed = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.16, 0.5), matSoil);
    bed.position.set(0, 0.08, row * 0.64);
    bed.receiveShadow = true;
    garden.add(bed);
    // 畦边木条，让"菜园"读起来是翻过土的苗床
    for (const s of [-1, 1]) {
      const edge = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.09, 0.05), matWoodDark);
      edge.position.set(0, 0.15, row * 0.64 + s * 0.25);
      edge.castShadow = true;
      garden.add(edge);
    }
    for (let k = 0; k < 5; k++) {
      const x = -0.95 + k * 0.48;
      // 短茎
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.022, 0.08, 5), matSproutStem);
      stalk.position.set(x, 0.19, row * 0.64);
      garden.add(stalk);
      // 叶簇（逐株缩放/转向，避免 15 株完全一致）
      const leaves = new THREE.Mesh(leavesGeo, matLeaf);
      leaves.position.set(x, 0.21, row * 0.64);
      leaves.rotation.y = k * 1.7 + row * 0.9;
      leaves.scale.setScalar(0.82 + ((k * 7 + row * 3) % 5) * 0.09);
      leaves.castShadow = true;
      garden.add(leaves);
    }
  }
  garden.position.set(W / 2 + 0.3, 0.04, -D / 2 - 0.9);
  garden.rotation.y = 0.2;
  group.add(garden);

  /* ---------------- 逐帧：炊烟 ---------------- */
  let time = 0;
  const camDir = new THREE.Vector3();
  function update(dt, camera) {
    time += dt;
    for (const p of smokePuffs) {
      const t = (time * 0.24 + p.userData.phase) % 1;
      p.position.set(
        Math.sin(t * 5.0 + p.userData.phase * 6.2) * 0.3 + t * 0.7,
        t * 3.6,
        Math.cos(t * 4.0 + p.userData.phase * 5.1) * 0.22 + t * 0.35,
      );
      const s = 0.55 + t * 2.4;
      p.scale.set(s, s, s);
      p.material.opacity = 0.3 * Math.sin(Math.min(t, 1) * Math.PI);
      if (camera) p.lookAt(camera.position);   // 面向相机（billboard）
    }
    void camDir;
  }

  /**
   * 构建完成后立即对构件做一次快照。
   * 必须在 mergeStatic 之前拍：合并之后所有静态构件会变成几个大网格，
   * 就再也定位不到"是哪一块在穿模"了。
   */
  const partSnapshot = (() => {
    const out = [];
    group.updateMatrixWorld(true);
    group.traverse((o) => {
      if (!o.isMesh) return;
      o.geometry.computeBoundingBox();
      const lb = o.geometry.boundingBox;
      // 世界包围盒（已含 group 的位移/旋转/缩放）
      const wb = new THREE.Box3().setFromObject(o);
      out.push({
        type: o.geometry.type,
        color: o.material?.color ? '#' + o.material.color.getHexString() : '-',
        localPos: o.position.toArray().map((n) => +n.toFixed(3)),
        // 木屋局部坐标下的最终包围盒（把 group 变换算进去后）
        box: {
          min: [+lb.min.x.toFixed(3), +lb.min.y.toFixed(3), +lb.min.z.toFixed(3)],
          max: [+lb.max.x.toFixed(3), +lb.max.y.toFixed(3), +lb.max.z.toFixed(3)],
        },
        worldMin: wb.min.toArray().map((n) => +n.toFixed(2)),
        worldMax: wb.max.toArray().map((n) => +n.toFixed(2)),
        parent: o.parent === group ? 'cabin' : 'sub',
      });
    });
    return out;
  })();

  return {
    group,
    windowPanes,
    windowLight,
    update,
    /** 诊断用：构件快照（在构造时就已拍好，与 merge 无关） */
    debugParts() {
      return { W, D, H, PLANKS, wallBaseY, parts: partSnapshot };
    },
    /** 昼夜系统调用：窗户 + 门灯亮度 */
    setWindowGlow(strength) {
      const k = 0.42 + strength * 0.78;
      for (const p of windowPanes) p.material.color.setRGB(k, k * 0.79, k * 0.47);
      windowLight.intensity = strength * 11.0;
    },
  };
}
