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
import { createRocks } from './world/rocks.js';
import { createFence } from './world/fence.js';

import { createTimePanel } from './ui/timePanel.js';
import './ui/ui-tokens.css';   // 设计令牌：hud.css / timePanel.css 共用同一套圆角/阴影/间距

/* ------------------------------------------------------------------ *
 * 运行日志（debug / info / warn / error 四级）
 * 必须早于 step()：step() 内部会写日志，而它第一次调用发生在模块顶部的同步代码里，
 * 若 logger 声明在后面会触发 TDZ（Cannot access 'x' before initialization）。
 * ------------------------------------------------------------------ */
const LOG_LEVEL = new URLSearchParams(location.search).get('log') || 'info';
const logger = createLogger({ level: LOG_LEVEL, console: true });
window.__logDump = (n = 200) => logger.tail(n);
window.__logDownload = () => logger.download();

/* ------------------------------------------------------------------ *
 * 加载进度（驱动 index.html 里的加载层）
 * ------------------------------------------------------------------ */
const loading = window.__loading || {
  set() {}, fail() {}, done() {},
};
const STEPS = {
  renderer: [12, '正在准备渲染器…'],
  terrain: [26, '正在生成地形…'],
  sky: [38, '正在铺开天空…'],
  world: [52, '正在搭建木屋与小河…'],
  vegetation: [66, '正在种下草木…'],
  models: [80, '正在载入 3D 素材…'],
  merge: [90, '正在优化绘制批次…'],
  game: [97, '正在准备游戏…'],
  ready: [100, '准备就绪'],
};
function step(name) {
  const [pct, text] = STEPS[name] || [50, '加载中…'];
  loading.set(pct, text);
  logger.debug('boot', `进度 ${pct}% · ${text}`);
  // 模块顶层是同步执行的，浏览器不会在两次 step 之间重绘，
  // 于是进度条会"卡在某个数字不动"。强制读一次布局属性即可让浏览器
  // 有机会把新进度刷到屏幕上（不改变任何视觉，只是触发同步布局）。
  void document.body.offsetHeight;
}

/* ------------------------------------------------------------------ *
 * 渲染器 / 场景
 * ------------------------------------------------------------------ */
step('renderer');
const app = document.getElementById('app') || document.body;
const rendererCtx = createRenderer(app);
const { renderer, preset } = rendererCtx;

const runtime = {};   // 运行时对象登记处（素材层、统计等）
let rocksLayer = null;   // 程序化岩石层（见 src/world/rocks.js）
let fenceLayer = null;   // 程序化栅栏层（见 src/world/fence.js）

logger.info('boot', '应用启动', {
  version: versionLabel(),
  level: LOG_LEVEL,
  tier: rendererCtx.tier.level,
  gpu: rendererCtx.tier.name.slice(0, 80),
});

const scene = new THREE.Scene();
// 距离雾：远景柔和虚化（颜色与浓度由昼夜系统逐帧写入）
scene.fog = new THREE.FogExp2(0xdfeaf2, 0.011);

/* ------------------------------------------------------------------ *
 * 地形（先构建：它提供高度函数，其他物体都“站”在上面）
 * ------------------------------------------------------------------ */
step('terrain');
const terrain = createTerrain({ size: 168, seg: 96 });
terrain.mesh.userData.noMerge = true;   // 地形单独保留（便于后续做地形交互）
scene.add(terrain.mesh);

const CABIN_POS = { x: -4.6, z: -7.6, rotY: 0.16 };

/* ------------------------------------------------------------------ *
 * 天空与光照
 * ------------------------------------------------------------------ */
step('sky');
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
step('world');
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
// 诊断钩子：在 mergeStatic 把构件合并之前，保留一份构件清单快照。
// 合并之后所有静态构件会变成几个大网格，就无法再逐个定位穿模了。
window.__cabinDebug = () => cabin.debugParts();

step('vegetation');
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
/**
 * 视觉回归用的全局冻结开关（C-9）
 * 置 true 后：所有逐帧动画的时间源停在 0，游戏逻辑暂停，但渲染继续
 * （否则截图之间云朵/草/炊烟/角色 idle 都在动，基线就没有意义）。
 */
let frozen = false;
let frozenTime = 0;

loop.add((dt, elapsed) => {
  // 冻结时把所有动画的时间统一为一个常量，游戏逻辑整体跳过
  const adt = frozen ? 0 : dt;
  const aelapsed = frozen ? frozenTime : elapsed;

  // 昼夜（内部做阻尼插值，保证无突变跳变）
  if (!frozen) dayNight.update(dt);

  // 各类动画
  sky.uniforms.uTime.value = aelapsed;
  updateOutlineTime(aelapsed);
  river.update(adt);
  vegetation.update(adt);
  clouds.update(adt);
  hills.update(adt);
  cabin.update(adt, cam.camera);

  // ---- 游戏层 ----
  if (game && !frozen) {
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
    // 同时给 <html> 与 <body> 打标：设计令牌定义在 :root(html) 上，
    // 只切body 会导致 html 上的令牌仍是白天的值。
    document.documentElement.classList.toggle('night', isNight);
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
    step('models');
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

    // 岩石层：程序化生成（不复用 GLB —— 它们的 UV 指向 colormap 的紫蓝/橙红色块，
    // 导致"石块"渲染成红三角、"岩石"渲染成紫碑，见 src/world/rocks.js 的根因记录）
    rocksLayer = createRocks({
      height: terrain.height,
      distToRiver: terrain.distToRiver,
      palette: terrain.palette,     // 岩石色从地形顶点色派生，避免色块断层
    }, { seed: 20261007 });
    scene.add(rocksLayer.group);
    runtime.rocksStats = rocksLayer.stats;

    // 栅栏层：程序化生成（fence.glb 的造型是「木桶 + 弧形杆」，与"栅栏"不符，见 fence.js）
    fenceLayer = createFence({ height: terrain.height, palette: terrain.palette }, {
      seed: 20261008,
      rows: [
        { x0: CABIN_POS.x - 6.2, z0: CABIN_POS.z + 6.4, x1: CABIN_POS.x + 6.2, z1: CABIN_POS.z + 6.4 },
        { x0: CABIN_POS.x + 6.2, z0: CABIN_POS.z + 6.4, x1: CABIN_POS.x + 6.2, z1: CABIN_POS.z - 1.2 },
      ],
    });
    scene.add(fenceLayer.group);
    runtime.fenceStats = fenceLayer.stats;
    void fenceLayer;

    outlineCount = outlineCount0 + Object.keys(layer.stats).filter((k) => !k.startsWith('patch')).length * 2;
    console.info('[reuse] 复用素材散布统计', layer.stats);
    console.info('[rocks] 程序化岩石统计', rocksLayer.stats);

    // 静态几何合并：把木屋/道具等上百个小网格按材质合并，draw call 近乎减半
    step('merge');
    runtime.merge = mergeStatic(scene);
    console.info('[optimize] 静态几何合并', runtime.merge);

    // 创建游戏（玩家 / 采集 / 任务 / HUD）
    step('game');
    game = await createGame({
      scene, camera: cam.camera, controls: cam.controls, renderer,
      terrain, waterHeight: riverWaterHeight, distToRiver: terrain.distToRiver,
      models, dayNight, panel, cabinPos: CABIN_POS, logger,
      // B1 季节：换季时刷新植被配色
      onSeason: (s) => {
        vegetation.setSeason(s);
        logger.info('season', `场景换季：${s.full}`, { season: s.key, weather: s.weather.key });
      },
    });
    window.__game = game;
    console.info('[game] 就绪：', game.state);
    logger.info('game', '游戏框架就绪', { version: versionLabel() });
    step('ready');
  } catch (e) {
    // 素材或角色载入失败：场景本体仍可玩（纯程序化），但要留下可读的日志与状态
    logger.error('boot', '游戏资源载入失败，已退回纯程序化场景', { error: String(e && e.message || e) });
    console.warn('游戏资源载入失败，使用纯程序化场景：', e);
    loading.set(100, '已就绪（部分素材缺失）');
  }
})();

// 首帧渲染完成后再收起加载层，避免"页面已能交互但画面还黑着"
requestAnimationFrame(() => {
  step('ready');
  loading.done();
  // 兜底：即使 __loading 因异常未定义，也把 DOM 层藏掉，避免永久遮挡
  const el = document.getElementById('loading');
  if (el) el.classList.add('is-hidden');
});

// 兜底：全局错误时把加载层切成可读的失败态（而不是永远转圈）
window.addEventListener('error', (e) => {
  if (document.getElementById('loading')?.classList.contains('is-hidden')) return;
  loading.fail(`初始化出错：${e.message}`);
});
window.addEventListener('unhandledrejection', (e) => {
  if (document.getElementById('loading')?.classList.contains('is-hidden')) return;
  loading.fail(`初始化出错：${e.reason?.message || e.reason || '未知错误'}`);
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
window.__THREE = THREE;
window.__terrainHeight = (x, z) => terrain.height(x, z);
window.__setTime = (t) => { dayNight.setTimeImmediate(t); panel.setValue(t); };
/**
 * 视觉回归：冻结/解冻场景动画（C-9）
 * 冻结后所有逐帧动画停在一个固定时间点，两次截图逐像素一致。
 */
window.__freeze = (on, fixedTime = 0) => {
  frozen = !!on;
  frozenTime = fixedTime;
  if (frozen) {
    // 顺带停掉会动的 UI（HUD 倒计时/连击/道具槽都是逐帧变化的）
    const st = document.createElement('style');
    st.id = '__frozen_css';
    st.textContent = `.game-hud,.game-version,.game-prompt,.game-floats,.game-toast,
      .time-panel,.game-start,.game-settle{display:none!important}`;
    document.head.appendChild(st);
    // 采集物 / 动物钉在固定姿态
    if (game) {
      for (const it of game.collectibles?.items || []) {
        it.group.position.y = it.baseY + 0.08;
        it.group.rotation.y = it.phase;
        it.glow = 0;
      }
      for (const c of game.animals?.chickens || []) {
        c.state = 'pause';
        c.timer = 1e9;
        c.vel.set(0, 0, 0);
        c.head.rotation.set(0, 0, 0);
        c.eggTimer = 0;
        c.egg.visible = false;
      }
    }
  } else {
    document.getElementById('__frozen_css')?.remove();
  }
  return frozen;
};
window.__isFrozen = () => frozen;
// 季节调试：强制把植被染成某个季节（B1 验证脚本用）
window.__vegSetSeason = (s) => vegetation.setSeason(s);
window.__home = () => cam.home();
/** 把相机对准某个点（截图 / 审计用）。会自动避开 OrbitControls 的 min/maxDistance。 */
window.__lookAt = (x, y, z, dist = 12, elev = 0.42, azim = 0.72) => {
  cam.controls.target.set(x, y, z);
  const d = Math.min(cam.controls.maxDistance, Math.max(cam.controls.minDistance + 0.5, dist));
  cam.camera.position.set(
    x + Math.sin(azim) * d * Math.cos(elev),
    y + Math.sin(elev) * d,
    z + Math.cos(azim) * d * Math.cos(elev),
  );
  cam.camera.lookAt(x, y, z);
  cam.controls.update();
};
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
  rocks: runtime.rocksStats || null,
  fence: runtime.fenceStats || null,
  merge: runtime.merge || null,
  game: game ? {
    state: game.state, level: game.levelIndex + 1, levelName: game.level?.name,
    score: game.scoring.total, combo: game.scoring.combo, comboMax: game.scoring.comboMax,
    carried: game.quest.carried, need: game.level?.need, timeLeft: +game.timeLeft.toFixed(1),
    powerups: game.powerups.activeTimers, clock: +game.day.clock.toFixed(2),
  } : null,
  time: dayNight.time,
});
