import Reveal from "./Reveal";
import FamilyMascot from "./FamilyMascot";
import { Heart, Home, Users } from "lucide-react";

const STORY_POINTS = [
  {
    icon: Heart,
    title: "始于一份温柔",
    desc: "2021 年的冬天，设计师想给失眠的朋友送一份陪伴，于是画下了第一只圆滚滚的 KOKA。",
    color: "bg-candy-pink/25 text-candy-pink-deep",
  },
  {
    icon: Users,
    title: "长成一个家族",
    desc: "从一只小熊，到兵王、小森、庄庄、开心果、琪、静、饭特稀……KOKA 家族越来越热闹，陪伴的方式也越来越多。",
    color: "bg-candy-mint/25 text-candy-mint-deep",
  },
  {
    icon: Home,
    title: "治愈系世界观",
    desc: "在 KOKA 的世界里，难过会被抱抱化解，快乐会变成糖果分享，每一天都值得被认真对待。",
    color: "bg-candy-lavender/25 text-candy-lavender-deep",
  },
];

export default function Story() {
  return (
    <section id="story" className="relative overflow-hidden bg-cream-50 py-24 sm:py-28">
      <div className="mx-auto max-w-6xl px-5">
        <Reveal className="mb-16 text-center">
          <span className="mb-4 inline-block rounded-full bg-candy-mint/30 px-4 py-1.5 text-sm font-medium text-candy-mint-deep">
            品牌故事 · ABOUT
          </span>
          <h2 className="mb-4 text-3xl font-bold text-choco sm:text-4xl md:text-5xl">
            一只小熊的<span className="text-candy-pink-deep">诞生记</span>
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-choco-soft">
            KOKA 相信：柔软的拥抱，是最有力量的安慰。
          </p>
        </Reveal>

        <div className="grid items-center gap-12 md:grid-cols-2 md:gap-16">
          <Reveal className="relative order-2 md:order-1">
            <div className="absolute -inset-6 rounded-[3rem] bg-gradient-to-br from-candy-lemon/40 via-candy-pink/30 to-candy-lavender/40 -rotate-2" />
            <div className="relative rounded-[2.5rem] border border-white bg-white/80 p-10 shadow-[0_20px_50px_rgba(107,74,58,0.08)] backdrop-blur">
              <FamilyMascot member="bingwang" className="mx-auto h-64 w-auto sm:h-72 text-candy-blue-deep anim-nod drop-shadow-[0_18px_30px_rgba(108,182,240,0.35)]" />
              <span className="absolute right-10 top-8 text-2xl anim-heartbeat select-none">💙</span>
              <p className="mt-6 text-center text-sm font-medium text-choco-soft">
                “别怕，有我在呢！”
                <span className="mt-1 block text-xs text-choco-soft/60">—— 兵王 · 家族守护者</span>
              </p>
            </div>
          </Reveal>

          <div className="order-1 space-y-6 md:order-2">
            {STORY_POINTS.map((point, i) => (
              <Reveal key={point.title} delay={(i + 1) as 1 | 2 | 3}>
                <div className="group flex gap-5 rounded-3xl border border-transparent bg-white/70 p-6 transition-all hover:-translate-y-1 hover:border-candy-pink/40 hover:shadow-[0_14px_34px_rgba(255,143,171,0.18)]">
                  <div
                    className={`grid h-13 w-13 shrink-0 place-items-center rounded-2xl ${point.color}`}
                  >
                    <point.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="mb-1.5 text-lg font-semibold text-choco">{point.title}</h3>
                    <p className="leading-relaxed text-choco-soft">{point.desc}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
