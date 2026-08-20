"use client";

import { useEffect, useRef } from "react";
import familyData from "./family_data.json";
import type { FamilyKey } from "./FamilyMascot";

/* ============================================================
 * KOKA 家族粒子扩散系统
 * ------------------------------------------------------------
 * 8 位家族成员从屏幕中心持续生成，向外扩散、旋转、缩放淡出，
 * 到达边缘后回收，循环不断。基于 Canvas 2D + Sprite 预渲染，
 * 桌面/移动端自适应，不遮挡页面内容（pointer-events-none）。
 * ============================================================ */

/** 可调参数配置 */
export interface FamilyParticlesConfig {
  /** 成员生成间隔（ms），越小越快 */
  spawnInterval: number;
  /** 成员数量上限（桌面端） */
  maxParticles: number;
  /** 移动端成员数量上限 */
  maxParticlesMobile: number;
  /** 扩散速度范围 [min, max] px/s */
  speedRange: [number, number];
  /** 单成员存活时长范围 [min, max] ms */
  lifeRange: [number, number];
  /** 旋转速度范围 [min, max] rad/s */
  rotSpeedRange: [number, number];
  /** 成员基准尺寸占画布短边的比例范围 [min, max] */
  sizeRatio: [number, number];
  /** 出生位置距中心的最大偏移 px */
  spawnJitter: number;
  /** 出生透明度（1 为不透明，随扩散渐隐） */
  startAlpha: number;
  /** 边缘回收余量 px */
  edgeMargin: number;
  /** 慢速漂移幅度（正弦漂移 px） */
  driftAmplitude: number;
  /** 是否启用旋转 */
  rotate: boolean;
  /** 是否启用缩放淡出 */
  zoomFade: boolean;
}

/** 默认参数（可直接修改，或通过 props 传入覆盖） */
export const FAMILY_PARTICLES_CONFIG: FamilyParticlesConfig = {
  spawnInterval: 320,
  maxParticles: 34,
  maxParticlesMobile: 18,
  speedRange: [36, 110],
  lifeRange: [4200, 7800],
  rotSpeedRange: [-0.9, 0.9],
  sizeRatio: [0.055, 0.13],
  spawnJitter: 26,
  startAlpha: 0.82,
  edgeMargin: 90,
  driftAmplitude: 14,
  rotate: true,
  zoomFade: true,
};

/** 每位成员的代表色（糖果色系） */
const MEMBER_COLORS: Record<FamilyKey, string> = {
  koka: "#ff8fab",
  bingwang: "#6cb6f0",
  xiaosen: "#6bc5a0",
  zhuangzhuang: "#f7d84e",
  kaixinguo: "#ff9f6e",
  qi: "#d4537e",
  jing: "#a98fd8",
  fantexi: "#f09595",
};

const MEMBER_KEYS = Object.keys(familyData) as FamilyKey[];

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  rotSpeed: number;
  size: number; // 绘制宽度（px）
  height: number; // 绘制高度（px，按 viewBox 比例）
  born: number;
  life: number;
  driftSeed: number;
  spriteIdx: number;
}

/** 生成成员 Sprite（SVG data URL → Image） */
function buildSprite(key: FamilyKey, color: string): Promise<HTMLImageElement> {
  const data = familyData[key];
  const paths = data.paths
    .map((p) => `<path d="${p}" fill="${color}"/>`)
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${data.viewBox}"><g>${paths}</g></svg>`;
  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`sprite load failed: ${key}`));
    img.src = url;
  });
}

interface FamilyParticlesProps {
  config?: Partial<FamilyParticlesConfig>;
  className?: string;
}

export default function FamilyParticles({
  config: userConfig,
  className = "",
}: FamilyParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const cfg: FamilyParticlesConfig = {
      ...FAMILY_PARTICLES_CONFIG,
      ...userConfig,
    };

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // 预渲染全部成员 Sprite
    let sprites: HTMLImageElement[] = [];
    let ratioCache: number[] = []; // 宽/高 比例

    const initSprites = async () => {
      const results = await Promise.all(
        MEMBER_KEYS.map((key) => buildSprite(key, MEMBER_COLORS[key]))
      );
      sprites = results;
      ratioCache = MEMBER_KEYS.map((key) => {
        const [w, , h] = familyData[key].viewBox.split(" ").map(Number);
        return w / h;
      });
    };

    // 状态
    let particles: Particle[] = [];
    let raf = 0;
    let last = performance.now();
    let lastSpawn = 0;
    let width = 0;
    let height = 0;
    let cx = 0;
    let cy = 0;
    let isMobile = false;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx = width / 2;
      cy = height / 2;
      isMobile = width < 640;
    };

    const spawn = (now: number) => {
      const max = isMobile ? cfg.maxParticlesMobile : cfg.maxParticles;
      if (particles.length >= max || sprites.length === 0) return;

      const angle = Math.random() * Math.PI * 2;
      const speed = cfg.speedRange[0] + Math.random() * (cfg.speedRange[1] - cfg.speedRange[0]);
      const life = cfg.lifeRange[0] + Math.random() * (cfg.lifeRange[1] - cfg.lifeRange[0]);

      // 短边为基准的尺寸
      const base = Math.min(width, height) || 400;
      const sizeRatio = cfg.sizeRatio[0] + Math.random() * (cfg.sizeRatio[1] - cfg.sizeRatio[0]);
      const size = base * sizeRatio;
      const idx = Math.floor(Math.random() * sprites.length);

      particles.push({
        x: cx + (Math.random() - 0.5) * 2 * cfg.spawnJitter,
        y: cy + (Math.random() - 0.5) * 2 * cfg.spawnJitter,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        angle: Math.random() * Math.PI * 2,
        rotSpeed:
          cfg.rotSpeedRange[0] + Math.random() * (cfg.rotSpeedRange[1] - cfg.rotSpeedRange[0]),
        size,
        height: size / (ratioCache[idx] || 0.86),
        born: now,
        life,
        driftSeed: Math.random() * Math.PI * 2,
        spriteIdx: idx,
      });
    };

    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      // 生成新成员
      if (!reduceMotion && now - lastSpawn > cfg.spawnInterval) {
        spawn(now);
        lastSpawn = now;
      }

      ctx.clearRect(0, 0, width, height);

      // 更新 + 绘制
      particles = particles.filter((p) => {
        const t = (now - p.born) / p.life; // 0 → 1
        if (t >= 1) return false;

        p.x += p.vx * dt;
        p.y += p.vy * dt;

        // 正弦漂移，形成自然流动
        if (cfg.driftAmplitude > 0) {
          p.x += Math.sin(now * 0.001 + p.driftSeed) * cfg.driftAmplitude * dt;
          p.y += Math.cos(now * 0.0008 + p.driftSeed) * cfg.driftAmplitude * 0.6 * dt;
        }
        if (cfg.rotate) p.angle += p.rotSpeed * dt;

        // 缩放淡出：越向外越小（向远处飘走的感觉）
        let scale = 1;
        if (cfg.zoomFade) scale = 1 - t * 0.55;

        // 透明度随生命周期渐隐
        const alpha = cfg.startAlpha * (1 - t * t);

        // 边缘回收
        const m = cfg.edgeMargin;
        if (p.x < -m || p.x > width + m || p.y < -m || p.y > height + m) return false;

        const sprite = sprites[p.spriteIdx];
        if (sprite) {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.globalAlpha = Math.max(alpha, 0);
          ctx.drawImage(
            sprite,
            (-p.size * scale) / 2,
            (-p.height * scale) / 2,
            p.size * scale,
            p.height * scale
          );
          ctx.restore();
        }
        return true;
      });

      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(loop);
    };

    resize();
    window.addEventListener("resize", resize);

    // 启动
    initSprites().then(() => {
      // 首个成员立即生成，避免空白等待
      spawn(performance.now());
      lastSpawn = performance.now();
      raf = requestAnimationFrame(loop);
    });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [userConfig]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
