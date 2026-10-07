/**
 * main.js — 应用入口：装配渲染 / 场景 / 昼夜 / UI，并驱动主循环
 *
 * 模块划分：
 *   core/   渲染器、相机、主循环
 *   render/ 卡通材质、描边、后处理
 *   sky/    天空穹顶、昼夜系统
 *   world/  地形、小河、木屋、植被、云、远山
 *   ui/     时间调节面板
 */
import * as THREE from 'three';

import { createRenderer } from './core/renderer.js';
import { createCamera } from './core/camera.js';
import { createLoop } from './core/loop.js';

import { createPostFX } from './render/postfx.js';
import { attachOutlines, outlineFog, updateOutlineTime } from './render/outline.js';
import { toonUniforms } from './render/toonMaterial.js';

import { createSky } from './sky/skyDome.js';
import { createDayNight } from './sky/dayNight.js';

import { createTerrain, riverCurve, riverWaterHeight } from './world/terrain.js';
import { createRiver } from './world/river.js';
import { createCabin } from './world/cabin.js';
import { createVegetation } from './world/vegetation.js';
import { createClouds } from './world/clouds.js';
import { createHills } from './world/hills.js';
import { mergeStatic } from './render/optimize.js';
import { createGame } from './game/index.js';
import { createLogger } from './core/logger.js';
import { VERSION, versionLabel } from './core/version.js';
import { loadReusableModels, createReusableLayer } from './world/reuse.js';

import { createTimePanel } from './ui/timePanel.js';

/* ------------------------------------------------------------------ *
 * 渲染器 / 场景
 * ------------------------------------------------------------------ */
const app = document.getElementById('app') || document.body;
const rendererCtx = createRenderer(app);
const { renderer, preset } = rendererCtx;

const runtime = {};   // 运行时对象登记处（素材层、统计等）

// ---- 运行日志（debug / info / warn / error 四级）----
const LOG_LEVEL = new URLSearchParams(location.search).get('log') || 'info';
const logger = createLogger({ level: LOG_LEVEL, console: true });
window.__logDump = (n = 200) => logger.tail(n);
window.__logDownload = () => logger.download();
logger.info('boot', '应用启动', { version: versionLabel(), level: LOG_LEVEL, tier: rendererCtx.tier.level, gpu: rendererCtx.tier.name.slice(0, 80) });

const scene = new THREE.Scene();
// 距离雾：远景柔和虚化（颜色与浓度由昼夜系统逐帧写入）
scene.fog = new THREE.FogExp2(0xdfeaf2, 0.011);

/* ------------------------------------------------------------------ *
 * 地形（先构建：它提供高度函数，其他物体都“站”在上面）
 * ------------------------------------------------------------------ */
const terrain = createTerrain({ size: 168, seg: 96 });
terrain.mesh.userData.noMerge = true;   // 地形单独保留（便于后续做地形交互）
scene.add(terrain.mesh);

const CABIN_POS = { x: -4.6, z: -7.6, rotY: 0.16 };

/* ------------------------------------------------------------------ *
 * 天空与光照
 * ------------------------------------------------------------------ */
const sky = createSky({ radius: 480 });
sky.mesh.userData.noMerge = true;   // 天空自有着色器，不合并
scene.add(sky.mesh);

const hemi = new THREE.HemisphereLight(0xcfe4f2, 0x7d9a63, 0.85);
scene.add(hemi);

const sun = new THREE.DirectionalLight(0xfffaf0, 2.4);
sun.castShadow = true;
sun.shadow.mapSize.set(preset.shadow, preset.shadow);
sun.shadow.camera.left = -34;
sun.shadow.camera.right = 34;
sun.shadow.camera.top = 34;
sun.shadow.camera.bottom = -34;
sun.shadow.camera.near = 1;
sun.shadow.camera.far = 240;
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.bias = -0.0006;
sun.shadow.normalBias = 0.028;
scene.add(sun);
scene.add(sun.target);

/* ------------------------------------------------------------------ *
 * 相机（含地面碰撞限制）
 * ------------------------------------------------------------------ */
const cam = createCamera(renderer, { terrainHeight: terrain.height });

/* ------------------------------------------------------------------ *
 * 世界内容
 * ------------------------------------------------------------------ */
const river = createRiver({ segments: 200, across: 6, halfWidth: 3.1 });
river.mesh.userData.noMerge = true;   // 水面自有着色器（逐帧波纹）
scene.add(river.mesh);

const cabin = createCabin({
  height: terrain.height,
  position: new THREE.Vector3(CABIN_POS.x, 0, CABIN_POS.z),
  rotationY: CABIN_POS.rotY,
  scale: 1.3,
});
scene.add(cabin.group);

const vegetation = createVegetation({
  height: terrain.height,
  distToRiver: terrain.distToRiver,
  cabin: { x: CABIN_POS.x, z: CABIN_POS.z, r: 4.6 },
});
scene.add(vegetation.group);

const clouds = createClouds({ count: 9, area: 88 });
scene.add(clouds.group);

const hills = createHills();
scene.add(hills.group);

/* ------------------------------------------------------------------ *
 * 手绘描边：为所有标记 toonOutline 的网格挂反向外壳
 * ------------------------------------------------------------------ */
const outlineCount0 = attachOutlines(scene);
let outlineCount = outlineCount0;   // 之后会加上复用素材的实例化描边

/* ------------------------------------------------------------------ *
 * 后处理（MSAA 采样 + 轻量合成调色；无 Bloom/SSAO 等重型 pass）
 * ------------------------------------------------------------------ */
const postfx = createPostFX(renderer, scene, cam.camera, { samples: preset.samples });
rendererCtx.onQualityChange((e) => {
  if (e.type === 'pixelRatio') postfx.setSize(window.innerWidth, window.innerHeight);
  if (e.type === 'samples') postfx.setSamples(0);
  logger.warn('perf', '画质自动降级', { type: e.type, value: e.value, fps: +e.fps.toFixed(1) });
});

/* ------------------------------------------------------------------ *
 * 昼夜系统（联动天空/光照/雾/云/窗光/水面/后期色调）
 * ------------------------------------------------------------------ */
const dayNight = createDayNight({
  scene,
  sky: sky.uniforms,
  sun,
  hemi,
  water: river,
  clouds,
  cabin,
  composite: postfx.composite,
  outlineFog,
  toonUniforms,
  vegetation,
});
dayNight.setTimeImmediate(9.5);

/* ------------------------------------------------------------------ *
 * UI：右下角时间面板
 * ------------------------------------------------------------------ */
const panel = createTimePanel({
  initial: dayNight.time,
  onChange: (t) => { if (game) game.setClock(t); else dayNight.setTime(t); },
});

/* ------------------------------------------------------------------ *
 * 主循环
 * ------------------------------------------------------------------ */
const loop = createLoop();
renderer.shadowMap.autoUpdate = false;   // 由主循环按需触发（太阳移动时才重算）
let nightSkin = null;
const shadowAnchor = new THREE.Vector3(0, 1, 0);
const sunDir = new THREE.Vector3();
let shadowReady = false;
let shadowCooldown = 0;
let panelSync = 0;
let game = null;

loop.add((dt, elapsed) => {
  // 昼夜（内部做阻尼插值，保证无突变跳变）
  dayNight.update(dt);

  // 各类动画
  sky.uniforms.uTime.value = elapsed;
  updateOutlineTime(elapsed);
  river.update(dt);
  vegetation.update(dt);
  clouds.update(dt);
  hills.update(dt);
  cabin.update(dt, cam.camera);

  // ---- 游戏层 ----
  if (game) {
    game.update(dt);
    // 面板跟随游戏时钟：节流到 5Hz，且拖动中不抢（避免每帧写 DOM 触发重排）
    panelSync -= dt;
    if (panelSync <= 0) {
      panelSync = 0.2;
      if (!panel.dragging) panel.setValue(game.day.clock);
      else panel.setReadout(game.day.clock);
    }
  }

  // ---- 阴影按需更新 ----
  // 关键性能修复：游戏时钟一直在走，日月「位置」每帧都变，之前的阈值判定等于每帧重算阴影贴图。
  // 改为比较「方向」变化（>0.7°）并限制最多 4 次/秒，静止或慢速时几乎不重算。
  sunDir.copy(sun.position).normalize();
  shadowCooldown -= dt;
  if (shadowCooldown <= 0 && (!shadowReady || sunDir.angleTo(shadowAnchor) > 0.012)) {
    shadowAnchor.copy(sunDir);
    shadowReady = true;
    shadowCooldown = 0.25;
    renderer.shadowMap.needsUpdate = true;
  }

  cam.update();

  // UI 读数跟随“实际时间”（阻尼后的值），滑块保持用户输入
  panel.setReadout(dayNight.time);
  const isNight = dayNight.target >= 19.8 || dayNight.target < 5.2;
  if (isNight !== nightSkin) {
    nightSkin = isNight;
    document.body.classList.toggle('night', isNight);
  }

  // 画质自适应采样 + 渲染
  rendererCtx.reportFrame(dt);
  postfx.composer.render();
});

loop.start();

/* ------------------------------------------------------------------ *
 * 异步载入复用的 CC0 低模素材（Kenney Mini Forest）并散布
 * 不阻塞首帧：场景先出画，素材就位后自然补上；同时更新描边统计
 * ------------------------------------------------------------------ */
(async () => {
  try {
    const models = await loadReusableModels('./models/');
    const layer = createReusableLayer(models, {
      height: terrain.height,
      distToRiver: terrain.distToRiver,
      waterHeight: riverWaterHeight,
      riverCurve,
      cabin: { x: CABIN_POS.x, z: CABIN_POS.z, r: 7.8 },
      bridgeT: 0.62,
    });
    scene.add(layer.group);
    runtime.reuse = layer;
    runtime.reuseStats = layer.stats;
    outlineCount = outlineCount0 + Object.keys(layer.stats).filter((k) => !k.startsWith('patch')).length * 2;
    console.info('[reuse] 复用素材散布统计', layer.stats);

    // 静态几何合并：把木屋/道具等上百个小网格按材质合并，draw call 近乎减半
    runtime.merge = mergeStatic(scene);
    console.info('[optimize] 静态几何合并', runtime.merge);

    // 创建游戏（玩家 / 采集 / 任务 / HUD）
    game = await createGame({
      scene, camera: cam.camera, controls: cam.controls, renderer,
      terrain, waterHeight: riverWaterHeight, distToRiver: terrain.distToRiver,
      models, dayNight, panel, cabinPos: CABIN_POS, logger,
    });
    window.__game = game;
    console.info('[game] 就绪：', game.state);
    logger.info('game', '游戏框架就绪', { version: versionLabel() });
  } catch (e) {
    console.warn('复用素材载入失败，使用纯程序化场景：', e);
  }
})();

// 首帧结束后隐藏加载层
requestAnimationFrame(() => {
  const el = document.getElementById('loading');
  if (el) el.classList.add('is-hidden');
});

// 页面卸载时释放资源，避免内存泄漏（WebGL 上下文 / 监听器）
window.addEventListener('beforeunload', () => {
  loop.dispose();
  postfx.dispose();
  scene.traverse((o) => {
    if (o.isMesh) {
      o.geometry?.dispose?.();
      const m = o.material;
      if (Array.isArray(m)) m.forEach((x) => x.dispose?.());
      else m?.dispose?.();
    }
  });
  rendererCtx.dispose();
});

/* ------------------------------------------------------------------ *
 * 调试钩子（无 UI 影响，便于自动化截图与排查）
 * ------------------------------------------------------------------ */
window.__scene = scene;
window.__renderer = renderer;
window.__camera = cam.camera;
window.__setTime = (t) => { dayNight.setTimeImmediate(t); panel.setValue(t); };
window.__home = () => cam.home();
window.__game = null;   // 由 boot 阶段写入
window.__stats = () => ({
  fps: loop.fps,
  drawCalls: renderer.info.render.calls,
  triangles: renderer.info.render.triangles,
  programs: renderer.info.programs?.length ?? -1,
  pixelRatio: rendererCtx.pixelRatio,
  tier: rendererCtx.tier,
  outlines: outlineCount,
  version: VERSION.semver + ' (' + VERSION.releasedAt + ')',
  log: logger.stats(),
  reuse: runtime.reuseStats || null,
  merge: runtime.merge || null,
  game: game ? {
    state: game.state, level: game.levelIndex + 1, levelName: game.level?.name,
    score: game.scoring.total, combo: game.scoring.combo, comboMax: game.scoring.comboMax,
    carried: game.quest.carried, need: game.level?.need, timeLeft: +game.timeLeft.toFixed(1),
    powerups: game.powerups.activeTimers, clock: +game.day.clock.toFixed(2),
  } : null,
  time: dayNight.time,
});
