"use client";

import { useEffect, useRef, useState } from "react";
import Reveal from "./Reveal";

interface StatItem {
  value: number;
  suffix: string;
  label: string;
}

const STATS: StatItem[] = [
  { value: 500, suffix: "万+", label: "次温暖拥抱" },
  { value: 36, suffix: "款", label: "KOKA 家族成员" },
  { value: 120, suffix: "万+", label: "粉丝的软萌陪伴" },
  { value: 98, suffix: "%", label: "收到后的会心一笑" },
];

function CountUp({ target, suffix, start }: { target: number; suffix: string; start: boolean }) {
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!start) return;
    const duration = 1600;
    const t0 = performance.now();
    let raf: number;
    const tick = (now: number) => {
      const p = Math.min((now - t0) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [start, target]);

  return (
    <span>
      {val}
      {suffix}
    </span>
  );
}

function useInView() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setInView(true);
            io.disconnect();
          }
        });
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return { ref, inView };
}

export default function Stats() {
  const { ref, inView } = useInView();

  return (
    <section id="stats" className="relative overflow-hidden py-24 sm:py-28">
      {/* 糖果渐变横幅背景 */}
      <div className="absolute inset-0 bg-gradient-to-r from-candy-pink via-candy-lavender to-candy-mint opacity-90" />
      <div className="pointer-events-none absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_20%_30%,white_3px,transparent_3px),radial-gradient(circle_at_80%_70%,white_3px,transparent_3px)] [background-size:60px_60px]" />

      <div ref={ref} className="relative z-10 mx-auto max-w-6xl px-5">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {STATS.map((stat, i) => (
            <div
              key={stat.label}
              className="text-center text-white"
              style={{ opacity: inView ? 1 : 0, transform: inView ? "none" : "translateY(20px)", transition: `all 0.7s ease ${i * 0.1}s` }}
            >
              <p className="mb-2 text-4xl font-bold sm:text-5xl">
                <CountUp target={stat.value} suffix={stat.suffix} start={inView} />
              </p>
              <p className="text-sm font-medium text-white/90 sm:text-base">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
