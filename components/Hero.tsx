"use client";

import { useEffect, useState } from "react";
import FamilyMascot from "./FamilyMascot";
import FamilyParticles, { FAMILY_PARTICLES_CONFIG } from "./FamilyParticles";
import { Sparkles, ArrowDown } from "lucide-react";

interface Particle {
  id: number;
  left: string;
  top: string;
  size: number;
  color: string;
  duration: number;
  delay: number;
}

const COLORS = ["#ff8fab", "#a8e6cf", "#d5c6f5", "#ffef9e", "#ffccb3", "#b3e0ff"];

function makeParticles(count: number): Particle[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    top: `${Math.random() * 100}%`,
    size: 8 + Math.random() * 14,
    color: COLORS[i % COLORS.length],
    duration: 5 + Math.random() * 6,
    delay: Math.random() * 5,
  }));
}

export default function Hero() {
  const [particles] = useState<Particle[]>(() => makeParticles(26));
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    // 首屏进入即触发渐现（Reveal 依赖滚动，Hero 特殊处理）
    const el = document.getElementById("hero-inner");
    if (el) {
      requestAnimationFrame(() => el.classList.add("is-visible"));
    }

    // 鼠标视差：公仔与光晕随光标轻微移动
    const onMove = (e: MouseEvent) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      setOffset({ x: nx * 18, y: ny * 14 });
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  return (
    <section
      id="top"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-b from-cream-100 via-cream-50 to-cream-100 pt-24 pb-20"
    >
      {/* 家族成员粒子扩散背景（Canvas 高性能，中心向外发散） */}
      <FamilyParticles
        config={FAMILY_PARTICLES_CONFIG}
        className="z-0"
      />

      {/* 背景装饰大圆 */}
      <div className="pointer-events-none absolute -left-24 top-16 h-72 w-72 rounded-full bg-candy-pink/30 blur-3xl anim-glow" />
      <div className="pointer-events-none absolute -right-20 bottom-24 h-80 w-80 rounded-full bg-candy-mint/30 blur-3xl anim-glow" style={{ animationDelay: "1.2s" }} />
      <div className="pointer-events-none absolute left-1/3 top-1/4 h-56 w-56 rounded-full bg-candy-lavender/25 blur-3xl anim-glow" style={{ animationDelay: "2s" }} />

      {/* 漂浮糖果粒子 */}
      {particles.map((p) => (
        <span
          key={p.id}
          className="pointer-events-none absolute rounded-full opacity-70 anim-float-slow"
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}

      <div
        id="hero-inner"
        className="reveal relative z-10 mx-auto flex max-w-6xl flex-col items-center px-5 text-center"
      >
        {/* 徽章 */}
        <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-candy-pink-deep/30 bg-white/80 px-5 py-2 text-sm font-medium text-choco shadow-sm backdrop-blur">
          <Sparkles className="h-4 w-4 text-candy-pink-deep" />
          KOKA 家族 · 温暖陪伴你的每一天
          <Sparkles className="h-4 w-4 text-candy-mint-deep" />
        </div>

        {/* KOKA 发光登场 */}
        <div className="relative mb-10">
          <div
            className="absolute inset-0 scale-125 rounded-full bg-gradient-to-br from-candy-pink/50 via-candy-lavender/50 to-candy-mint/50 blur-2xl anim-glow"
            style={{ transform: `translate(${offset.x * -0.6}px, ${offset.y * -0.6}px)` }}
          />
          <div
            className="relative transition-transform duration-300 ease-out"
            style={{ transform: `translate(${offset.x}px, ${offset.y}px)` }}
          >
            <FamilyMascot member="koka" className="h-64 w-auto sm:h-80 md:h-96 drop-shadow-[0_24px_40px_rgba(255,143,171,0.4)] anim-float text-candy-pink-deep" />
          </div>
          {/* 头顶小星星 */}
          <span className="absolute -right-2 top-4 text-3xl anim-bounce-soft select-none">✦</span>
          <span className="absolute -left-4 top-16 text-2xl anim-bounce-soft select-none" style={{ animationDelay: "0.6s" }}>✧</span>
          <span className="absolute right-8 -bottom-2 text-2xl anim-bounce-soft select-none" style={{ animationDelay: "1.1s" }}>✦</span>
        </div>

        <h1 className="mb-6 text-5xl font-bold leading-tight tracking-tight text-choco sm:text-6xl md:text-7xl">
          把每一天
          <span className="relative mx-3 inline-block">
            <span className="relative z-10 bg-gradient-to-r from-candy-pink-deep via-candy-lavender-deep to-candy-mint-deep bg-clip-text text-transparent">
              抱在怀里
            </span>
            <span className="absolute inset-x-0 bottom-1 z-0 h-3 rounded-full bg-candy-lemon/60 -rotate-1" />
          </span>
        </h1>

        <p className="mb-10 max-w-2xl text-lg leading-relaxed text-choco-soft sm:text-xl">
          KOKA 是陪伴你成长的治愈系小熊，
          <br className="hidden sm:block" />
          和它的家族伙伴们一起，把温柔与快乐装进每一次拥抱。
        </p>

        <div className="flex flex-col items-center gap-4 sm:flex-row">
          <a
            href="#family"
            className="group inline-flex items-center gap-2.5 rounded-full bg-candy-pink-deep px-8 py-4 text-base font-semibold text-white shadow-[0_12px_28px_rgba(255,143,171,0.5)] transition-all hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(255,143,171,0.65)]"
          >
            认识 KOKA 家族
            <span className="transition-transform group-hover:translate-x-1">→</span>
          </a>
          <a
            href="#story"
            className="inline-flex items-center gap-2.5 rounded-full border-2 border-choco/15 bg-white/70 px-8 py-4 text-base font-semibold text-choco backdrop-blur transition-all hover:-translate-y-1 hover:border-candy-lavender-deep/40 hover:bg-white"
          >
            听我们的故事
          </a>
        </div>
      </div>

      {/* 底部波浪 */}
      <div className="pointer-events-none absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 96" className="h-16 w-full sm:h-24" preserveAspectRatio="none">
          <path
            d="M0,64 C240,96 480,16 720,32 C960,48 1200,96 1440,64 L1440,96 L0,96 Z"
            fill="#a8e6cf"
            opacity="0.35"
          />
          <path
            d="M0,80 C280,48 560,96 840,72 C1120,48 1280,88 1440,72 L1440,96 L0,96 Z"
            fill="#d5c6f5"
            opacity="0.4"
          />
        </svg>
      </div>

      {/* 向下提示 */}
      <a
        href="#story"
        className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2 animate-bounce text-choco-soft/70 transition-colors hover:text-choco"
        aria-label="向下滚动"
      >
        <ArrowDown className="h-6 w-6" />
      </a>
    </section>
  );
}
