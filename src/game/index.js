/**
 * game/index.js — 游戏总控（框架入口，v1.1.0）
 *
 * 架构（各模块职责单一，便于扩展）：
 *   input.js        输入抽象（键盘语义 → 游戏意图）
 *   player.js       玩家：移动/跳跃/涉水 + 蒙皮动画状态机 + 加速增益
 *   followCamera.js 第三人称跟随相机（复用 OrbitControls 轨道）
 *   collectibles.js 可采集物：生成/拾取/回收 + 光环亮度调节
 *   levels.js       关卡定义与难度曲线 + 结算公式
 *   quest.js        当前关卡的目标追踪
 *   powerups.js     道具（沙漏/磁铁/快跑靴/提灯）
 *   scoring.js      连击与计分
 *   gameDay.js      游戏内时钟（驱动昼夜系统，也是关卡倒计时的来源）
 *   hud.js          界面：进度卡/计时/连击/道具槽/版本徽章/结算面板
 *   save.js         localStorage 存档
 *
 * 状态机：title（开局面板） → playing → settled（结算） → playing
 *          playing ⇄ paused（Esc / 窗口失焦自动暂停）
 *
 * 对外接口：createGame(ctx) → { update, startLevel, setClock, pause, resume, dispose, ... }
 */
import * as THREE from 'three';
import { createInput } from './input.js';
import { createPlayer } from './player.js';
import { createFollowCamera } from './followCamera.js';
import { createCollectibles, itemLabel } from './collectibles.js';
import { createPowerups, POWERUPS } from './powerups.js';
import { createSeason } from './season.js';
import { createOrders, applyOrderBonus } from './orders.js';
import { createAnimals } from './animals.js';
import { createQuest } from './quest.js';
import { createScoring } from './scoring.js';
import { createGameDay } from './gameDay.js';
import { createHUD } from './hud.js';
import { loadSave, writeSave } from './save.js';
import { getLevel, settle, needCount } from './levels.js';
import { makeToonMaterial } from '../render/toonMaterial.js';
import { versionLabel } from '../core/version.js';

/** 无 logger 时的空实现（保证模块可独立测试） */
const NOOP_LOG = {
  debug() {}, info() {}, warn() {}, error() {},
  time: () => () => 0, download: () => '',
};

export async function createGame(ctx) {
  const {
    scene, camera, controls, terrain, waterHeight, distToRiver, models,
    dayNight, panel, cabinPos,
  } = ctx;
  const log = ctx.logger || NOOP_LOG;

  const input = createInput();
  const follow = createFollowCamera(controls, camera, { minDistance: 7, maxDistance: 34 });

  /* ---------------- 交付木箱 ---------------- */
  const crate = new THREE.Group();
  const crateMat = makeToonMaterial(0xc79a6a);
  const crateBody = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.5, 0.56), crateMat);
  crateBody.position.y = 0.25;
  crateBody.castShadow = true; crateBody.receiveShadow = true;
  crate.add(crateBody);
  for (const dx of [-0.28, 0.28]) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.52, 0.58), makeToonMaterial(0x8a6a46));
    band.position.set(dx, 0.25, 0);
    crate.add(band);
  }
  const crateLid = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.06, 0.62), makeToonMaterial(0xa8825c));
  crateLid.position.set(0, 0.53, -0.18);
  crateLid.rotation.x = -0.5;
  crateLid.castShadow = true;
  crate.add(crateLid);
  const crateRing = new THREE.Mesh(
    new THREE.RingGeometry(0.55, 0.78, 24),
    new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }),
  );
  crateRing.rotation.x = -Math.PI / 2;
  crateRing.position.y = 0.03;
  crateRing.renderOrder = 4;
  crate.add(crateRing);

  const furniture = new THREE.Group();
  furniture.add(crate);
  furniture.position.set(cabinPos.x + 1.9, terrain.height(cabinPos.x + 1.9, cabinPos.z + 4.1), cabinPos.z + 4.1);
  furniture.rotation.y = -0.5;
  furniture.userData.noMerge = true;
  scene.add(furniture);
  const crateWorld = new THREE.Vector3();
  crate.getWorldPosition(crateWorld);

  /* ---------------- 状态 ---------------- */
  const save = loadSave();
  let levelIndex = 0;
  let level = getLevel(0);
  let timeLeft = 0;                 // 关卡剩余时间（真实秒）
  let usedPowerup = false;
  let stateName = 'title';           // title | playing | paused | settled
  let elapsed = 0;
  let lastPrompt = null;
  let lastSeasonKey = '';      // 用于只在换季时回调onSeason
  let order = null;             // 本关订单（B2）
  let bonusCarried = 0;         // 额外委托已交付数量
  let eggCount = 0;              // 本局捡到的鸡蛋数（B3）

  // 磁铁参数：吸引半径大于拾取半径 → 玩家能看到东西被"吸过来"，而不是凭空消失
  const MAGNET_RADIUS = 11;
  const MAGNET_PICKUP = 1.6;

  /* ---------------- 子系统 ---------------- */
  const hud = createHUD({
    onStart: () => startOrResume(),
    onNext: () => { hud.hideSettle(); startLevel(levelIndex + 1); },
    onRetry: () => { hud.hideSettle(); startLevel(levelIndex); },
    onExportLog: () => {
      log.download?.();
      hud.showToast('日志已导出到下载目录', 1800);
    },
  });
  hud.showStart(false);

  const collectibles = createCollectibles({ scene, height: terrain.height, distToRiver, models });
  const powerups = createPowerups({ scene, height: terrain.height, distToRiver });
  // 季节系统：每 3 个游戏日进一季，影响可采集物与天气（B1）
  const season = createSeason({ daysPerSeason: 3 });
  // 订单系统：每天一位 NPC 上单，影响报酬倍率（B2）
  const orders = createOrders({});
  // 动物：母鸡（可喂食/捡蛋）+ 鸟群（B3）
  const animals = createAnimals({
    scene,
    height: terrain.height,
    distToRiver,
    cabin: { x: cabinPos.x, z: cabinPos.z, r: 3.4 },
  }, { seed: 20261009 });
  const quest = createQuest();
  const scoring = createScoring({});
  const day = createGameDay({
    startClock: level.startClock,
    dayCount: save ? save.day : 1,
    dayLengthSec: 300,                     // 一个游戏日 = 5 分钟真实时间
    onNewDay: (d) => {
      // 季节推进（B1）：每跨一天进一季，季节变化时给明确提示
      const before = season.current().key;
      const sNext = season.nextDay();
      if (sNext.key !== before) {
        hud.showToast(`${sNext.icon} ${sNext.full}来了 · ${sNext.desc}`, 3200);
        log.info('season', `进入${sNext.full}`, { season: sNext.key, weather: sNext.weather.key, day: sNext.day });
      } else {
        hud.showToast(`第 ${d} 天 · ${sNext.icon} ${sNext.full} ${sNext.weather.icon}${sNext.weather.name}`, 2400);
      }
      persist();
    },
  });

  const playerT0 = log.time('game.player.load');
  const player = await createPlayer({
    scene,
    height: terrain.height,
    waterHeight,
    distToRiver,
    url: './models/character.glb',
    spawn: new THREE.Vector3(cabinPos.x + 2.2, 0, cabinPos.z + 8.5),
  });
  playerT0({ level: 1 });
  follow.snap(player.position);

  const center = { x: cabinPos.x, z: cabinPos.z + 2 };

  /* ---------------- 关卡流程 ---------------- */
  function startLevel(i) {
    const t0 = log.time('level.start');
    levelIndex = i;
    level = getLevel(i);

    // ---- 季节适配目标（B1）----
    // 冬天天谢了，level.need 里的 flower 就采不到 —— 这里按当季可采集物做替换，
    // 否则玩家会遇到"这一关根本不可能完成"的死局。
    const s = season.current();
    const adjusted = season.adaptNeed(level.need, (type, si) => {
      // 替换策略：取当季列表里第一个"与原物不同"的类型
      const alt = si.forage.find((t) => t !== type);
      return alt || null;
    });
    const needChanged = Object.keys(adjusted).length !== Object.keys(level.need).length
      || Object.entries(adjusted).some(([k, v]) => level.need[k] !== v);
    if (needChanged) level = { ...level, need: adjusted, seasonAdapted: true };

    quest.setLevel(level);
    scoring.resetLevel();
    usedPowerup = false;
    // 天气影响时间预算：雨天/雪天更紧（与"采集效率更低"形成双向平衡）
    const wPenalty = s.weather.speedPenalty || 0;
    timeLeft = (level.timeBudget / day.hoursPerSecond) * (1 - wPenalty);   // 游戏内小时 → 真实秒
    day.setClock(level.startClock);
    collectibles.spawnRound(level.need, center, level.spawnRadius);
    collectibles.setHaloDim(level.night ? 0.5 : 1);
    powerups.spawn(level.powerups || 2, center, i + 1);
    powerups.setHaloDim(level.night ? 0.7 : 1);
    // ---- 订单（B2）：谁要、报酬倍率、额外委托 ----
    order = orders.makeOrder(i, season.current().day, level.need, s.forage);
    bonusCarried = 0;                      // 额外委托已交付数量

    hud.renderLevel(i, level);
    hud.setOrder(order);
    hud.hideSettle();
    hud.setPrompt(null);
    lastPrompt = null;
    stateName = 'playing';
    hud.hideStart();
    day.start();
    follow.setEnabled(true);
    log.info('level', `第 ${i + 1} 关开始：${level.name}`, {
      need: level.need,
      total: needCount(level.need),
      timeBudgetHour: level.timeBudget,
      realSeconds: +timeLeft.toFixed(1),
      spawnRadius: level.spawnRadius,
      season: s.key, weather: s.weather.key, seasonAdapted: !!level.seasonAdapted,
      night: !!level.night,
      items: collectibles.count,
      powerups: powerups.count,
    });
    t0({ level: i + 1, items: collectibles.count });
  }

  function finishLevel(failed) {
    const r0 = settle({
      level,
      carried: quest.carried,
      comboMax: scoring.comboMax,
      timeLeftSec: Math.max(0, timeLeft),
      usedPowerup,
      failed,
    });
    // 订单加成（B2）：报酬倍率放大基础分与连击分，额外委托每个 +25
    const r = applyOrderBonus(r0, order, bonusCarried);
    r.customer = order?.customer || null;
    scoring.addTotal(r.total);
    hud.showSettle(r);
    hud.setPrompt(null);
    lastPrompt = null;
    stateName = 'settled';
    day.pause();
    persist();
    log[failed ? 'warn' : 'info']('settle', failed ? '时间到，结算' : '交付完成，结算', {
      level: levelIndex + 1,
      stars: r.stars,
      total: r.total,
      base: r.base,
      comboMax: scoring.comboMax,
      usedPowerup,
      score: scoring.total,
    });
  }

  function persist() {
    writeSave({
      score: scoring.total,
      day: day.day,
      stage: levelIndex,
      clock: day.clock,
      best: Math.max(save ? save.best : 0, scoring.total),
    });
  }

  function startOrResume() {
    if (stateName === 'title') {
      hud.hideStart();
      startLevel(save ? Math.min(save.stage || 0, 3) : 0);
      if (save && save.score > 0) hud.showToast(`已读取存档：${save.score} 分`, 2200);
    } else if (stateName === 'paused') {
      stateName = 'playing';
      hud.hideStart();
      day.start();
      log.info('game', '继续游戏', { level: levelIndex + 1 });
    }
  }

  function pause() {
    if (stateName !== 'playing') return;
    stateName = 'paused';
    day.pause();
    hud.showStart(true);
    log.info('game', '游戏暂停', { level: levelIndex + 1, timeLeft: +timeLeft.toFixed(1) });
  }

  window.addEventListener('blur', pause);
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Escape') {
      if (stateName === 'playing') pause();
      else if (stateName === 'paused') startOrResume();
    }
    if (stateName === 'title' && e.code !== 'Tab') startOrResume();
  });

  /* ---------------- 采集 ---------------- */
  function collectItem(item) {
    if (!quest.add(item.type)) return false;
    collectibles.take(item);
    const combo = scoring.addItem();
    hud.floatText(`+1 ${itemLabel(item.type)}${combo > 1 ? ` ×${combo}` : ''}`);
    hud.update({ progress: quest.carried, need: quest.level?.need || {} });
    log.info('pickup', `采集 ${itemLabel(item.type)}`, {
      level: levelIndex + 1, combo, picked: quest.totalPicked(), need: needCount(quest.level.need),
    });
    if (quest.isReady()) hud.showToast('全部采齐！送回木屋门口的木箱', 2600);
    return true;
  }

  function missingText() {
    const parts = [];
    for (const [type] of Object.entries(quest.level?.need || {})) {
      const miss = quest.missing(type);
      if (miss > 0) parts.push(`${itemLabel(type)}×${miss}`);
    }
    return parts.join(' ') || '东西';
  }

  /* ---------------- 主更新 ---------------- */
  const tmp = new THREE.Vector3();

  function update(dt) {
    elapsed += dt;
    input.update();

    if (stateName !== 'playing') {
      // 非游戏状态下也让角色保持呼吸动画，并冻结时钟
      player.update(dt * 0.35, { move: { x: 0, z: 0 }, run: false, jump: false, jumpPressed: false }, camera);
      if (stateName === 'settled' || stateName === 'paused') day.pause();
      input.endFrame();
      return;
    }

    // 关卡倒计时
    timeLeft -= dt;
    if (timeLeft <= 0) {
      timeLeft = 0;
      finishLevel(true);
      input.endFrame();
      return;
    }

    day.update(dt, dayNight);                 // 时间自动流逝，驱动昼夜系统
    scoring.update(dt);
    powerups.update(dt, elapsed);
    // 天气影响移动：雨天/雪天略微迟滞（B1）
    const weatherMul = 1 - (season.current().weather.speedPenalty || 0) * 0.6;
    player.setBoost((powerups.hasBoots() ? 1.6 : 1) * weatherMul);
    player.update(dt, input.state, camera);
    follow.update(dt, player.position);
    // 提灯：把光环增益同步给采集物（setHaloBoost 必须在 update 之前，否则本帧光环用旧值）
    collectibles.setHaloBoost(powerups.haloBoost());
    collectibles.update(
      dt, elapsed,
      player.position, powerups.hasMagnet() ? MAGNET_RADIUS : 0,
      player.position, quest.isWanted,          // 传入玩家位置与目标判定 → 拾取高亮
    );

    // ---- 动物（B3）：母鸡走动 / 下蛋 / 鸟群飞过 ----
    animals.update(dt, elapsed, player.position);

    // ---- 道具：走近即拾取 ----
    const pu = powerups.nearest(player.position, 1.8);
    if (pu) {
      const cfg = POWERUPS[pu.kind];
      powerups.take(pu);
      powerups.activate(pu.kind);
      usedPowerup = true;
      if (pu.kind === 'hourglass') {
        timeLeft += 45 / 60 / day.hoursPerSecond;     // +45 游戏分钟
        hud.showToast('沙漏：时间 +45 分钟', 1800);
      } else {
        hud.showToast(`${cfg.name}：${cfg.desc}`, 1800);
      }
      hud.floatText(cfg.name, '#' + cfg.color.toString(16).padStart(6, '0'));
      log.info('powerup', `拾取道具 ${cfg.name}`, { level: levelIndex + 1 });
    }

    // ---- 磁铁：把吸附半径内的采集物拉向玩家 ----
    // 吸附本身在collectibles.update 里做（位移可见），这里只负责进圈即收
    if (powerups.hasMagnet()) {
      let grabbed = 0;
      for (const it of collectibles.items.slice()) {
        if (it.pos.distanceTo(player.position) < MAGNET_PICKUP) {
          if (collectItem(it)) grabbed++;
        }
      }
      if (grabbed) hud.floatText(`磁铁 ×${grabbed}`);
    }

    // ---- 交互：采集 / 交付 ----
    const nearChicken = animals.nearestChicken(player.position, 2.0);
    const near = collectibles.nearest(player.position, 2.4);
    tmp.subVectors(crateWorld, player.position);
    const nearCrate = Math.hypot(tmp.x, tmp.z) < 2.3;

    let prompt = null;
    let action = null;
    if (near) {
      if (quest.isWanted(near.type)) {
        prompt = `采集 ${itemLabel(near.type)}`;
        action = () => {
          player.faceTo(near.pos.x, near.pos.z);
          if (!player.playPickup()) return;
          collectItem(near);
        };
      } else {
        prompt = `${itemLabel(near.type)}（本关不需要）`;
      }
    } else if (nearChicken) {
      // 鸡/蛋的交互优先（比采集物更"活"，玩家凑过去多半是想摸它）
      if (nearChicken.eggTimer > 0) {
        prompt = '捡鸡蛋';
        action = () => {
          if (animals.collectEgg(nearChicken)) {
            hud.floatText('鸡蛋 +30', '#fff0b0');
            hud.showToast('捡到一枚新鲜鸡蛋', 1600);
            eggCount++;
          }
        };
      } else {
        prompt = '喂食';
        action = () => {
          if (animals.feed(nearChicken)) {
            hud.floatText('喂食', '#ffe0a0');
            hud.showToast('母鸡很满足，过会儿会下蛋', 1800);
          }
        };
      }
    } else if (nearCrate) {
      if (quest.isReady()) {
        prompt = '交付收获';
        action = () => {
          player.faceTo(crateWorld.x, crateWorld.z);
          if (!player.playPickup()) return;
          finishLevel(false);
        };
      } else {
        prompt = `还差 ${missingText()}`;
      }
    }
    if (prompt !== lastPrompt) { hud.setPrompt(prompt); lastPrompt = prompt; }
    if (action && input.consume('interact')) action();

    // ---- 木箱光圈（集齐时呼吸提示） ----
    const want = quest.isReady() ? 0.55 + Math.sin(elapsed * 3) * 0.18 : 0;
    crateRing.material.opacity += (want - crateRing.material.opacity) * Math.min(1, dt * 6);

    // ---- 季节（B1）：同步 HUD 与植被配色 ----
    if (ctx.onSeason) {
      const sNow = season.current();
      if (sNow.key !== lastSeasonKey) {
        lastSeasonKey = sNow.key;
        ctx.onSeason(sNow);
      }
      hud.setSeason(sNow);
    }

    // ---- HUD（内部只写变化的部分，避免每帧重排） ----
    const sc = scoring.getState();
    hud.update({
      progress: quest.carried,
      need: quest.level?.need || {},
      timeLeft,
      combo: sc.combo,
      comboProgress: sc.progress,
      score: scoring.total,
      powerups: powerups.activeTimers,
      dt,                // 分数补间需要真实 dt
    });

    input.endFrame();
  }

  log.info('game', '游戏框架就绪', {
    version: versionLabel(),
    level: levelIndex + 1,
    restoredScore: save ? save.score : 0,
  });

  return {
    update,
    get state() { return stateName; },
    get player() { return player; },
    get quest() { return quest; },
    get scoring() { return scoring; },
    get powerups() { return powerups; },
    get season() { return season; },
    get animals() { return animals; },
    get order() { return order; },
    get collectibles() { return collectibles; },
    get day() { return day; },
    get levelIndex() { return levelIndex; },
    get level() { return level; },
    get timeLeft() { return timeLeft; },
    hud,
    setClock(t) { day.setClock(t); },
    pause,
    resume: startOrResume,
    start: startOrResume,
    startLevel,
    finishLevel,
    addTime(sec) { timeLeft += sec; },
    dispose() {
      input.dispose();
      player.dispose();
      collectibles.clear();
      powerups.dispose();
      scene.remove(furniture);
      hud.dispose();
    },
  };
}