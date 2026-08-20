"use client";

import { useState } from "react";
import FamilyMascot from "./FamilyMascot";
import { FAMILY_META, ALL_MEMBERS } from "./family_meta";
import type { FamilyKey } from "./FamilyMascot";
import Reveal from "./Reveal";
import { Sparkles, ChevronLeft, ChevronRight, Quote } from "lucide-react";

const MEMBER_COLORS: Record<FamilyKey, { text: string; bg: string; chip: string }> = {
  koka: { text: "text-candy-pink-deep", bg: "bg-candy-pink/15", chip: "bg-candy-pink-deep" },
  bingwang: { text: "text-candy-blue-deep", bg: "bg-candy-blue/15", chip: "bg-candy-blue-deep" },
  xiaosen: { text: "text-candy-mint-deep", bg: "bg-candy-mint/15", chip: "bg-candy-mint-deep" },
  zhuangzhuang: { text: "text-candy-lemon-deep", bg: "bg-candy-lemon/25", chip: "bg-candy-lemon-deep" },
  kaixinguo: { text: "text-candy-peach-deep", bg: "bg-candy-peach/15", chip: "bg-candy-peach-deep" },
  qi: { text: "text-candy-pink-deep", bg: "bg-candy-pink/15", chip: "bg-candy-pink-deep" },
  jing: { text: "text-candy-lavender-deep", bg: "bg-candy-lavender/15", chip: "bg-candy-lavender-deep" },
  fantexi: { text: "text-candy-blue-deep", bg: "bg-candy-blue/15", chip: "bg-candy-blue-deep" },
};

export default function MemberDetail() {
  const [active, setActive] = useState<FamilyKey>("koka");
  const [leaving, setLeaving] = useState(false);

  const meta = FAMILY_META[active];
  const color = MEMBER_COLORS[active];
  const idx = ALL_MEMBERS.indexOf(active);

  const switchTo = (key: FamilyKey) => {
    if (key === active || leaving) return;
    setLeaving(true);
    setTimeout(() => {
      setActive(key);
      setLeaving(false);
    }, 260);
  };

  const next = () => switchTo(ALL_MEMBERS[(idx + 1) % ALL_MEMBERS.length]);
  const prev = () => switchTo(ALL_MEMBERS[(idx - 1 + ALL_MEMBERS.length) % ALL_MEMBERS.length]);

  return (
    <section id="detail" className="relative overflow-hidden bg-gradient-to-b from-cream-50 to-cream-100 py-24 sm:py-28">
      <div className="pointer-events-none absolute left-1/4 top-16 h-64 w-64 rounded-full bg-candy-pink/15 blur-3xl" />
      <div className="pointer-events-none absolute right-1/5 bottom-20 h-72 w-72 rounded-full bg-candy-mint/15 blur-3xl" />

      <div className="mx-auto max-w-6xl px-5">
        <Reveal className="mb-14 text-center">
          <span className="mb-4 inline-block rounded-full bg-candy-peach/25 px-4 py-1.5 text-sm font-medium text-candy-peach-deep">
            成员档案 · PROFILE
          </span>
          <h2 className="mb-4 text-3xl font-bold text-choco sm:text-4xl md:text-5xl">
            每位成员，都有<span className="text-candy-peach-deep">独家档案</span>
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-choco-soft">
            点击头像切换，看看你最喜欢的那位是什么性格。
          </p>
        </Reveal>

        <Reveal>
          <div className="grid gap-8 lg:grid-cols-[280px_1fr] lg:gap-10">
            {/* 成员选择列表 */}
            <div className="flex flex-row flex-wrap justify-center gap-3 lg:flex-col lg:justify-start">
              {ALL_MEMBERS.map((key) => {
                const m = FAMILY_META[key];
                const c = MEMBER_COLORS[key];
                const isActive = key === active;
                return (
                  <button
                    key={key}
                    onClick={() => switchTo(key)}
                    className={`group relative flex w-[72px] shrink-0 flex-col items-center gap-1.5 rounded-3xl px-2 py-3 transition-all duration-300 lg:w-full lg:flex-row lg:gap-3 lg:px-4 ${
                      isActive
                        ? `${c.bg} shadow-[0_10px_24px_rgba(107,74,58,0.12)] scale-[1.03]`
                        : "bg-white/60 hover:bg-white hover:-translate-y-0.5"
                    }`}
                    aria-pressed={isActive}
                  >
                    <span
                      className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl transition-transform duration-300 group-hover:scale-110 ${
                        isActive ? "scale-105" : ""
                      }`}
                    >
                      <FamilyMascot member={key} className={`h-9 w-auto ${c.text}`} />
                    </span>
                    <span
                      className={`text-sm font-semibold transition-colors ${
                        isActive ? "text-choco" : "text-choco-soft"
                      }`}
                    >
                      {m.name}
                    </span>
                    {isActive && (
                      <span className="absolute -right-1 top-1/2 hidden h-2 w-2 -translate-y-1/2 rounded-full bg-candy-pink-deep lg:block" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* 详情卡片 */}
            <div className="relative">
              <div
                key={active}
                className={`relative overflow-hidden rounded-[2.5rem] bg-white/85 border border-white p-8 shadow-[0_24px_60px_rgba(107,74,58,0.1)] backdrop-blur transition-all duration-300 sm:p-10 ${
                  leaving ? "scale-[0.98] opacity-0" : "scale-100 opacity-100"
                }`}
              >
                {/* 装饰大圆 */}
                <div className={`pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full ${color.bg} transition-transform duration-700`} />
                <div className="pointer-events-none absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-candy-lemon/15" />

                <div className="relative grid gap-8 md:grid-cols-[240px_1fr] md:gap-10">
                  {/* 成员头像 */}
                  <div className="flex flex-col items-center">
                    <div className={`relative grid h-48 w-48 place-items-center rounded-[2rem] ${color.bg}`}>
                      <FamilyMascot
                        member={active}
                        className={`h-36 w-auto ${color.text} anim-float drop-shadow-[0_16px_24px_rgba(107,74,58,0.18)]`}
                      />
                      <span className="absolute -right-2 top-2 text-2xl anim-bounce-soft">✦</span>
                    </div>
                    <span className={`mt-4 rounded-full ${color.chip} px-4 py-1.5 text-xs font-semibold text-white`}>
                      {meta.role}
                    </span>
                  </div>

                  {/* 详情内容 */}
                  <div>
                    <div className="mb-1 flex items-baseline gap-3">
                      <h3 className="text-3xl font-bold text-choco">{meta.name}</h3>
                      <span className="text-xs font-semibold uppercase tracking-[0.25em] text-choco-soft/50">
                        {meta.en}
                      </span>
                    </div>
                    <p className="mb-4 text-base text-choco-soft">{meta.desc}</p>

                    {/* 口头禅 */}
                    <div className="mb-5 flex items-start gap-3 rounded-2xl bg-cream-100 p-4">
                      <Quote className={`mt-0.5 h-5 w-5 shrink-0 ${color.text}`} />
                      <p className="text-[15px] font-medium italic text-choco">
                        “{meta.phrase}”
                      </p>
                    </div>

                    {/* 性格标签 */}
                    <div className="mb-6 flex flex-wrap gap-2">
                      {meta.tags.map((tag) => (
                        <span
                          key={tag}
                          className={`rounded-full ${color.bg} ${color.text} px-3.5 py-1 text-xs font-semibold`}
                        >
                          # {tag}
                        </span>
                      ))}
                    </div>

                    <p className="mb-4 leading-relaxed text-choco-soft">{meta.bio}</p>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-2xl border border-choco/10 bg-white/70 p-4">
                        <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-choco-soft/60">
                          小故事
                        </p>
                        <p className="text-sm leading-relaxed text-choco-soft">{meta.story}</p>
                      </div>
                      <div className="rounded-2xl border border-choco/10 bg-white/70 p-4">
                        <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-choco-soft/60">
                          幸运物
                        </p>
                        <p className="flex items-center gap-2 text-sm font-medium text-choco">
                          <Sparkles className={`h-4 w-4 ${color.text}`} />
                          {meta.lucky}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 切换按钮 */}
              <div className="mt-6 flex items-center justify-between">
                <span className="text-xs font-medium text-choco-soft/70">
                  {idx + 1} / {ALL_MEMBERS.length} · {meta.name}
                </span>
                <div className="flex gap-3">
                  <button
                    onClick={prev}
                    className="grid h-12 w-12 place-items-center rounded-full border border-choco/10 bg-white text-choco transition-all hover:-translate-y-0.5 hover:bg-candy-pink hover:text-white"
                    aria-label="上一个成员"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    onClick={next}
                    className="grid h-12 w-12 place-items-center rounded-full border border-choco/10 bg-white text-choco transition-all hover:-translate-y-0.5 hover:bg-candy-pink hover:text-white"
                    aria-label="下一个成员"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
