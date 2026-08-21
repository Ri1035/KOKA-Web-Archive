"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import FamilyMascot from "./FamilyMascot";
import { FAMILY_META, ALL_MEMBERS } from "./family_meta";
import type { FamilyKey } from "./FamilyMascot";
import Reveal from "./Reveal";
import { Heart, Candy, Star, Cloud, Play, RotateCcw, Trophy } from "lucide-react";

/* ============================================================
 * KOKA 暖心接接乐 —— 选择角色 + 好感度养成小游戏
 * ------------------------------------------------------------
 * 玩法：60 秒内移动小篮子，接住爱心/糖果/星星加分，
 *       避开乌云扣分。得分累加为所选成员的好感度，
 *       好感度 5 级：初识 → 熟悉 → 好友 → 挚友 → 家人。
 * 数据持久化：localStorage（koka_affection_<成员key>）
 * ============================================================ */

interface GameItem {
  x: number;
  y: number;
  type: "love" | "candy" | "star" | "cloud";
  vy: number;
  size: number;
  rotation: number;
  rotSpeed: number;
}

const ITEM_DEFS = {
  love: { emoji: "💖", points: 10, weight: 40, size: 34, minVy: 90, maxVy: 160 },
  candy: { emoji: "🍬", points: 5, weight: 30, size: 30, minVy: 100, maxVy: 180 },
  star: { emoji: "⭐", points: 20, weight: 12, size: 36, minVy: 80, maxVy: 140 },
  cloud: { emoji: "☁️", points: -15, weight: 18, size: 44, minVy: 70, maxVy: 130 },
} as const;

type ItemType = keyof typeof ITEM_DEFS;

const GAME_DURATION = 60;
const CANVAS_W = 640;
const CANVAS_H = 420;
const BASKET_W = 84;
const BASKET_H = 64;
const BASKET_Y = CANVAS_H - 74;

/** 好感度等级 */
const AFFECTION_LEVELS = [
  { min: 0, name: "初识", phrase: "你好呀，我是{name}！欢迎来找我玩～", icon: "🌱" },
  { min: 100, name: "熟悉", phrase: "和你玩好开心，{name}记住你啦！", icon: "🌸" },
  { min: 300, name: "好友", phrase: "我们已经是好朋友咯！{name}超喜欢你的！", icon: "💫" },
  { min: 700, name: "挚友", phrase: "你是我最重要的人！{name}永远站你这边！", icon: "💖" },
  { min: 1500, name: "家人", phrase: "我们是一家人啦！{name}会一直陪着你的！", icon: "🏡" },
] as const;

interface AffectionState {
  [key: string]: number;
}

function loadAffection(): AffectionState {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem("koka_affection");
    return raw ? (JSON.parse(raw) as AffectionState) : {};
  } catch {
    return {};
  }
}

function saveAffection(state: AffectionState) {
  try {
    localStorage.setItem("koka_affection", JSON.stringify(state));
  } catch {
    /* ignore */
  }
}

type AffectionLevel = (typeof AFFECTION_LEVELS)[number];

function getLevel(points: number): AffectionLevel {
  let level: AffectionLevel = AFFECTION_LEVELS[0];
  for (const l of AFFECTION_LEVELS) {
    if (points >= l.min) level = l;
  }
  return level;
}

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

export default function MascotGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selected, setSelected] = useState<FamilyKey>("koka");
  const [playing, setPlaying] = useState(false);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [score, setScore] = useState(0);
  const [affection, setAffection] = useState<AffectionState>({});
  const [lastGame, setLastGame] = useState<{ score: number; levelUp: boolean; from: number; to: number } | null>(null);
  const [showResult, setShowResult] = useState(false);

  // 游戏循环 refs（避免闭包过期）
  const gameRef = useRef({
    running: false,
    items: [] as GameItem[],
    basketX: CANVAS_W / 2,
    keys: { left: false, right: false },
    pointerX: null as number | null,
    lastSpawn: 0,
    spawnGap: 520,
    score: 0,
  });

  // 初始化好感度
  useEffect(() => {
    setAffection(loadAffection());
  }, []);

  const selectMember = (key: FamilyKey) => {
    setSelected(key);
    setScore(0);
    setShowResult(false);
    setLastGame(null);
  };

  const startGame = () => {
    setPlaying(true);
    setScore(0);
    setTimeLeft(GAME_DURATION);
    setShowResult(false);
    setLastGame(null);
  };

  const endGame = useCallback(
    (finalScore: number) => {
      setPlaying(false);
      const prev = affection[selected] ?? 0;
      const next = prev + finalScore;
      const updated = { ...affection, [selected]: Math.max(0, next) };
      setAffection(updated);
      saveAffection(updated);
      const levelUp = getLevel(next).min > getLevel(prev).min;
      setLastGame({ score: finalScore, levelUp, from: prev, to: next });
      setShowResult(true);
    },
    [affection, selected]
  );

  // 倒计时
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timer);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [playing]);

  // 主游戏循环
  useEffect(() => {
    if (!playing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const g = gameRef.current;
    g.running = true;
    g.items = [];
    g.basketX = CANVAS_W / 2;
    g.lastSpawn = performance.now();
    g.score = 0;
    g.spawnGap = 520;

    let raf = 0;
    let last = performance.now();

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = CANVAS_W * dpr;
    canvas.height = CANVAS_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a") g.keys.left = true;
      if (e.key === "ArrowRight" || e.key === "d") g.keys.right = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a") g.keys.left = false;
      if (e.key === "ArrowRight" || e.key === "d") g.keys.right = false;
    };
    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      g.pointerX = ((e.clientX - rect.left) / rect.width) * CANVAS_W;
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    canvas.addEventListener("pointermove", onPointerMove);

    const spawn = (now: number) => {
      if (now - g.lastSpawn < g.spawnGap) return;
      g.lastSpawn = now;
      // 难度：分数越高生成越快
      g.spawnGap = Math.max(280, 520 - g.score * 3);

      const types = Object.keys(ITEM_DEFS) as ItemType[];
      const totalWeight = types.reduce((s, t) => s + ITEM_DEFS[t].weight, 0);
      let r = Math.random() * totalWeight;
      let type: ItemType = "love";
      for (const t of types) {
        r -= ITEM_DEFS[t].weight;
        if (r <= 0) {
          type = t;
          break;
        }
      }
      const def = ITEM_DEFS[type];
      g.items.push({
        x: rand(def.size / 2, CANVAS_W - def.size / 2),
        y: -def.size,
        type,
        vy: rand(def.minVy, def.maxVy),
        size: def.size,
        rotation: rand(-0.3, 0.3),
        rotSpeed: rand(-2, 2),
      });
    };

    const loop = (now: number) => {
      if (!g.running) return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      spawn(now);

      // 移动篮子
      const speed = 420;
      if (g.keys.left) g.basketX -= speed * dt;
      if (g.keys.right) g.basketX += speed * dt;
      if (g.pointerX !== null) {
        // 平滑跟随指针
        g.basketX += (g.pointerX - g.basketX) * Math.min(1, dt * 12);
      }
      g.basketX = Math.max(BASKET_W / 2 + 6, Math.min(CANVAS_W - BASKET_W / 2 - 6, g.basketX));

      // 绘制背景
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
      grad.addColorStop(0, "#fff8f0");
      grad.addColorStop(1, "#fdf0e3");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // 装饰圆点
      ctx.globalAlpha = 0.25;
      ctx.fillStyle = "#ffb3c6";
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.arc(60 + i * 130, 40 + (i % 2) * 26, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 更新 + 绘制掉落物
      let gotHit = 0;
      g.items = g.items.filter((item) => {
        item.y += item.vy * dt;
        item.rotation += item.rotSpeed * dt;

        // 碰撞检测（篮子上方区域）
        const bx = g.basketX;
        const hit =
          item.y + item.size / 2 > BASKET_Y - 8 &&
          item.y - item.size / 2 < BASKET_Y + BASKET_H &&
          Math.abs(item.x - bx) < (BASKET_W / 2 + item.size / 3);

        if (hit) {
          gotHit += ITEM_DEFS[item.type].points;
          // 击中特效文字会通过分数显示
          return false;
        }

        // 掉出屏幕
        if (item.y - item.size > CANVAS_H) return false;

        // 绘制
        ctx.save();
        ctx.translate(item.x, item.y);
        ctx.rotate(item.rotation);
        ctx.font = `${item.size}px "Segoe UI Emoji", "Apple Color Emoji", system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(ITEM_DEFS[item.type].emoji, 0, 0);
        ctx.restore();
        return true;
      });

      if (gotHit !== 0) {
        g.score = Math.max(0, g.score + gotHit);
        setScore(g.score);
      }

      // 绘制篮子（手动圆角，兼容性更好）
      const member = FAMILY_META[selected];
      const bx = g.basketX;
      const by = BASKET_Y;
      const bw = BASKET_W;
      const bh = BASKET_H;
      const r = 14;
      ctx.save();
      ctx.shadowColor = "rgba(255,143,171,0.4)";
      ctx.shadowBlur = 16;
      ctx.fillStyle = "#ffb3c6";
      ctx.beginPath();
      ctx.moveTo(bx - bw / 2 + r, by);
      ctx.arcTo(bx + bw / 2, by, bx + bw / 2, by + bh, r);
      ctx.arcTo(bx + bw / 2, by + bh, bx - bw / 2, by + bh, r);
      ctx.arcTo(bx - bw / 2, by + bh, bx - bw / 2, by, r);
      ctx.arcTo(bx - bw / 2, by, bx + bw / 2, by, r);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = "#fff";
      ctx.font = "bold 15px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(member.name, g.basketX, BASKET_Y + BASKET_H / 2);

      // 顶部提示
      ctx.fillStyle = "rgba(107,74,58,0.45)";
      ctx.font = "12px system-ui, sans-serif";
      ctx.fillText("← → 方向键移动 · 或滑动鼠标", CANVAS_W / 2, 18);

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);

    return () => {
      g.running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      canvas.removeEventListener("pointermove", onPointerMove);
    };
  }, [playing, selected]);

  // 分数用 ref 同步给结束逻辑
  const scoreRef = useRef(0);
  useEffect(() => {
    scoreRef.current = score;
  }, [score]);

  useEffect(() => {
    if (playing && timeLeft === 0) {
      endGame(scoreRef.current);
    }
  }, [playing, timeLeft, endGame]);

  const selectedLevel = getLevel(affection[selected] ?? 0);
  const selectedMeta = FAMILY_META[selected];
  const selectedColor: Record<FamilyKey, string> = {
    koka: "text-candy-pink-deep",
    bingwang: "text-candy-blue-deep",
    xiaosen: "text-candy-mint-deep",
    zhuangzhuang: "text-candy-lemon-deep",
    kaixinguo: "text-candy-peach-deep",
    qi: "text-candy-pink-deep",
    jing: "text-candy-lavender-deep",
    fantexi: "text-candy-blue-deep",
  };

  return (
    <section id="game" className="relative overflow-hidden bg-gradient-to-b from-cream-100 to-cream-50 py-24 sm:py-28">
      <div className="pointer-events-none absolute right-10 top-24 h-64 w-64 rounded-full bg-candy-lavender/20 blur-3xl" />
      <div className="pointer-events-none absolute -left-10 bottom-16 h-72 w-72 rounded-full bg-candy-pink/15 blur-3xl" />

      <div className="mx-auto max-w-5xl px-5">
        <Reveal className="mb-12 text-center">
          <span className="mb-4 inline-block rounded-full bg-candy-blue/20 px-4 py-1.5 text-sm font-medium text-candy-blue-deep">
            迷你游戏 · MINI GAME
          </span>
          <h2 className="mb-4 text-3xl font-bold text-choco sm:text-4xl md:text-5xl">
            KOKA <span className="text-candy-pink-deep">暖心接接乐</span>
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-choco-soft">
            选一位家族成员，接住爱心和糖果增进感情，记得躲开乌云哦！
          </p>
        </Reveal>

        {/* 角色选择 */}
        <Reveal className="mb-8">
          <p className="mb-3 text-center text-sm font-semibold text-choco-soft">
            选择你的心动伙伴：
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {ALL_MEMBERS.map((key) => {
              const meta = FAMILY_META[key];
              const isActive = key === selected;
              const pts = affection[key] ?? 0;
              const lv = getLevel(pts);
              return (
                <button
                  key={key}
                  onClick={() => selectMember(key)}
                  className={`group flex flex-col items-center gap-1 rounded-3xl border-2 px-4 py-3 transition-all duration-300 ${
                    isActive
                      ? "border-candy-pink-deep bg-white shadow-[0_10px_24px_rgba(255,143,171,0.3)] -translate-y-1"
                      : "border-transparent bg-white/60 hover:bg-white hover:-translate-y-0.5"
                  }`}
                  aria-pressed={isActive}
                >
                  <FamilyMascot
                    member={key}
                    className={`h-11 w-auto ${selectedColor[key]} transition-transform group-hover:scale-110`}
                  />
                  <span className="text-sm font-bold text-choco">{meta.name}</span>
                  <span className="text-[10px] font-medium text-choco-soft/70">
                    {lv.icon} {lv.name} · {pts}点
                  </span>
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* 当前角色状态条 */}
        <Reveal className="mb-6">
          <div className="mx-auto flex max-w-xl items-center gap-4 rounded-3xl border border-white bg-white/80 p-4 shadow-[0_8px_24px_rgba(107,74,58,0.08)] backdrop-blur">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-candy-pink/15">
              <FamilyMascot member={selected} className={`h-11 w-auto ${selectedColor[selected]}`} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between">
                <p className="font-bold text-choco">
                  {selectedMeta.name}
                  <span className="ml-2 rounded-full bg-candy-lavender/20 px-2.5 py-0.5 text-xs font-semibold text-candy-lavender-deep">
                    {selectedLevel.icon} {selectedLevel.name}
                  </span>
                </p>
                <p className="text-sm font-bold text-candy-pink-deep">{affection[selected] ?? 0} 好感度</p>
              </div>
              <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-cream-200">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-candy-pink to-candy-lavender transition-all duration-500"
                  style={{
                    width: `${Math.min(100, ((affection[selected] ?? 0) / 1500) * 100)}%`,
                  }}
                />
              </div>
              <p className="mt-1.5 truncate text-xs text-choco-soft">
                {selectedLevel.phrase.replace("{name}", selectedMeta.name)}
              </p>
            </div>
          </div>
        </Reveal>

        {/* 游戏区 */}
        <Reveal>
          <div className="relative mx-auto max-w-3xl">
            {/* 顶栏 */}
            <div className="mb-3 flex items-center justify-between px-1">
              <div className="flex items-center gap-2 rounded-full bg-white px-4 py-1.5 shadow-sm">
                <Heart className="h-4 w-4 text-candy-pink-deep" />
                <span className="text-sm font-bold text-choco">{score}</span>
              </div>
              <div className="flex items-center gap-1 text-sm font-bold text-choco-soft">
                {Array.from({ length: GAME_DURATION }).map((_, i) => (
                  <span
                    key={i}
                    className={`inline-block h-1.5 w-2.5 rounded-full transition-colors ${
                      i < GAME_DURATION - timeLeft ? "bg-candy-pink-deep" : "bg-cream-200"
                    }`}
                  />
                ))}
                <span className="ml-2 tabular-nums">{timeLeft}s</span>
              </div>
            </div>

            {/* 画布 */}
            <div className="relative overflow-hidden rounded-[2rem] border-4 border-white shadow-[0_24px_60px_rgba(107,74,58,0.14)]">
              <canvas
                ref={canvasRef}
                style={{ width: "100%", height: "auto", aspectRatio: `${CANVAS_W}/${CANVAS_H}`, touchAction: "none", display: "block" }}
                className={playing ? "cursor-none" : "cursor-default"}
              />

              {/* 未开始遮罩 */}
              {!playing && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 bg-cream-50/80 backdrop-blur-sm">
                  {!showResult ? (
                    <>
                      <div className="text-5xl anim-bounce-soft">🎮</div>
                      <p className="max-w-sm px-6 text-center text-sm leading-relaxed text-choco-soft">
                        用 <b className="text-choco">← → 方向键</b> 或 <b className="text-choco">鼠标滑动</b> 移动小篮子，
                        接住 <b className="text-candy-pink-deep">💖爱心 +10</b>、<b className="text-candy-peach-deep">🍬糖果 +5</b>、<b className="text-candy-lemon-deep">⭐星星 +20</b>，
                        躲开 <b className="text-candy-blue-deep">☁️乌云 -15</b>！60 秒时间到结算。
                      </p>
                      <button
                        onClick={startGame}
                        className="inline-flex items-center gap-2 rounded-full bg-candy-pink-deep px-8 py-3.5 text-base font-bold text-white shadow-[0_12px_28px_rgba(255,143,171,0.5)] transition-all hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(255,143,171,0.65)]"
                      >
                        <Play className="h-5 w-5" />
                        开始游戏
                      </button>
                    </>
                  ) : (
                    lastGame && (
                      <div className="mx-4 flex max-w-md flex-col items-center gap-4 rounded-[2rem] bg-white/95 p-8 text-center shadow-xl">
                        <div className="text-4xl">
                          {lastGame.levelUp ? "🎉" : "💖"}
                        </div>
                        <p className="text-lg font-bold text-choco">
                          本局获得 <span className="text-candy-pink-deep">{lastGame.score}</span> 好感度！
                        </p>
                        <p className="text-sm text-choco-soft">
                          {selectedMeta.name} 的好感度：{lastGame.from} → <b className="text-choco">{lastGame.to}</b>
                        </p>
                        {lastGame.levelUp ? (
                          <p className="rounded-full bg-candy-lemon/30 px-4 py-1.5 text-sm font-bold text-choco">
                            ✨ 好感度升级啦！现在是「{getLevel(lastGame.to).name}」
                          </p>
                        ) : (
                          <p className="text-xs text-choco-soft/70">
                            距离下一级还差 {getLevel(lastGame.to).min > lastGame.to ? getLevel(lastGame.to).min - lastGame.to : "满级"} 点
                          </p>
                        )}
                        <div className="flex gap-3">
                          <button
                            onClick={startGame}
                            className="inline-flex items-center gap-2 rounded-full bg-candy-pink-deep px-6 py-3 text-sm font-bold text-white shadow-md transition-all hover:-translate-y-0.5"
                          >
                            <RotateCcw className="h-4 w-4" />
                            再来一局
                          </button>
                          <button
                            onClick={() => setShowResult(false)}
                            className="inline-flex items-center gap-2 rounded-full border-2 border-choco/15 bg-white px-6 py-3 text-sm font-bold text-choco transition-all hover:border-candy-lavender-deep/40"
                          >
                            <Trophy className="h-4 w-4 text-candy-lemon-deep" />
                            查看好感度
                          </button>
                        </div>
                      </div>
                    )
                  )}
                </div>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
