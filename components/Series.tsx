import Reveal from "./Reveal";
import FamilyMascot from "./FamilyMascot";
import TiltCard from "./TiltCard";
import type { FamilyKey } from "./FamilyMascot";

const SERIES: {
  name: string;
  en: string;
  desc: string;
  tag: string;
  member: FamilyKey;
  bg: string;
  border: string;
  shadow: string;
  mascot: string;
  chip: string;
}[] = [
  {
    name: "开心果系列",
    en: "HAPPY",
    desc: "手感软糯的毛绒公仔，抱在怀里就舍不得放开。",
    tag: "人气爆款",
    member: "kaixinguo",
    bg: "bg-candy-pink/15",
    border: "hover:border-candy-pink-deep/50",
    shadow: "hover:shadow-[0_18px_44px_rgba(255,143,171,0.35)]",
    mascot: "text-candy-pink-deep",
    chip: "bg-candy-pink-deep",
  },
  {
    name: "小森系列",
    en: "FOREST",
    desc: "会点头的桌面摆件，办公学习时的治愈小搭子。",
    tag: "新晋热门",
    member: "xiaosen",
    bg: "bg-candy-mint/15",
    border: "hover:border-candy-mint-deep/50",
    shadow: "hover:shadow-[0_18px_44px_rgba(107,196,160,0.35)]",
    mascot: "text-candy-mint-deep",
    chip: "bg-candy-mint-deep",
  },
  {
    name: "庄庄系列",
    en: "VITALITY",
    desc: "迷你挂件与盲盒，把 KOKA 家族装进口袋随身带。",
    tag: "收藏之选",
    member: "zhuangzhuang",
    bg: "bg-candy-lavender/15",
    border: "hover:border-candy-lavender-deep/50",
    shadow: "hover:shadow-[0_18px_44px_rgba(169,143,216,0.35)]",
    mascot: "text-candy-lavender-deep",
    chip: "bg-candy-lavender-deep",
  },
];

export default function Series() {
  return (
    <section id="series" className="relative overflow-hidden bg-gradient-to-b from-cream-100 to-cream-50 py-24 sm:py-28">
      <div className="pointer-events-none absolute right-0 top-20 h-64 w-64 rounded-full bg-candy-lemon/20 blur-3xl" />
      <div className="mx-auto max-w-6xl px-5">
        <Reveal className="mb-16 text-center">
          <span className="mb-4 inline-block rounded-full bg-candy-pink/25 px-4 py-1.5 text-sm font-medium text-candy-pink-deep">
            系列产品 · SERIES
          </span>
          <h2 className="mb-4 text-3xl font-bold text-choco sm:text-4xl md:text-5xl">
            KOKA 家族的<span className="text-candy-mint-deep">快乐系列</span>
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-choco-soft">
            每个系列都有不同的陪伴方式，总有一位适合你。
          </p>
        </Reveal>

        <div className="grid gap-8 md:grid-cols-3">
          {SERIES.map((item, i) => (
            <Reveal key={item.name} delay={(i + 1) as 1 | 2 | 3}>
              <TiltCard className="h-full">
                <div
                  className={`group relative flex h-full flex-col items-center rounded-[2.5rem] ${item.bg} border-2 border-transparent p-8 text-center transition-all duration-300 hover:-translate-y-2 ${item.border} ${item.shadow}`}
                >
                  <span
                    className={`absolute right-5 top-5 rounded-full ${item.chip} px-3 py-1 text-xs font-semibold text-white`}
                  >
                    {item.tag}
                  </span>
                  <div className="mb-6 grid h-44 w-44 place-items-center" style={{ transform: "translateZ(28px)" }}>
                    <FamilyMascot
                      member={item.member}
                      className={`h-36 w-auto ${item.mascot} transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3 drop-shadow-[0_16px_26px_rgba(107,74,58,0.18)]`}
                    />
                  </div>
                  <h3 className="mb-1 text-2xl font-bold text-choco" style={{ transform: "translateZ(18px)" }}>{item.name}</h3>
                  <p className="mb-1 text-xs font-semibold uppercase tracking-[0.25em] text-choco-soft/50" style={{ transform: "translateZ(14px)" }}>
                    {item.en}
                  </p>
                  <p className="mt-3 leading-relaxed text-choco-soft" style={{ transform: "translateZ(10px)" }}>{item.desc}</p>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-choco opacity-0 transition-all duration-300 group-hover:opacity-100" style={{ transform: "translateZ(16px)" }}>
                    去看看 <span aria-hidden>→</span>
                  </span>
                </div>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
