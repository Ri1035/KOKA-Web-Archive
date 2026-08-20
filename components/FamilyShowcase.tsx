import Reveal from "./Reveal";
import FamilyMascot from "./FamilyMascot";
import TiltCard from "./TiltCard";
import { FAMILY_META, ALL_MEMBERS } from "./family_meta";
import type { FamilyKey } from "./FamilyMascot";

const MEMBER_COLORS: Record<FamilyKey, string> = {
  koka: "text-candy-pink-deep",
  bingwang: "text-candy-blue-deep",
  xiaosen: "text-candy-mint-deep",
  zhuangzhuang: "text-candy-lemon-deep",
  kaixinguo: "text-candy-peach-deep",
  qi: "text-candy-pink-deep",
  jing: "text-candy-lavender-deep",
  fantexi: "text-candy-blue-deep",
};

const MEMBER_DECOS: Record<FamilyKey, string> = {
  koka: "bg-candy-pink/20",
  bingwang: "bg-candy-blue/20",
  xiaosen: "bg-candy-mint/20",
  zhuangzhuang: "bg-candy-lemon/30",
  kaixinguo: "bg-candy-peach/20",
  qi: "bg-candy-pink/20",
  jing: "bg-candy-lavender/20",
  fantexi: "bg-candy-blue/20",
};

const ALL_MEMBERS_KEYS = ALL_MEMBERS;

export default function FamilyShowcase() {
  return (
    <section id="family" className="relative overflow-hidden bg-cream-100 py-24 sm:py-28">
      <div className="pointer-events-none absolute -left-16 top-1/3 h-72 w-72 rounded-full bg-candy-lavender/20 blur-3xl" />
      <div className="pointer-events-none absolute right-0 bottom-16 h-64 w-64 rounded-full bg-candy-mint/20 blur-3xl" />
      <div className="mx-auto max-w-6xl px-5">
        <Reveal className="mb-16 text-center">
          <span className="mb-4 inline-block rounded-full bg-candy-lavender/25 px-4 py-1.5 text-sm font-medium text-candy-lavender-deep">
            KOKA 家族 · FAMILY
          </span>
          <h2 className="mb-4 text-3xl font-bold text-choco sm:text-4xl md:text-5xl">
            欢迎来到<span className="text-candy-lavender-deep"> KOKA 家族</span>
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-choco-soft">
            1 位大当家 + 7 位性格各异的伙伴，每位都有自己的拿手本领。
          </p>
        </Reveal>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {ALL_MEMBERS_KEYS.map((key, i) => {
            const meta = FAMILY_META[key];
            return (
              <Reveal key={key} delay={((i % 4) + 1) as 1 | 2 | 3}>
                <TiltCard className="h-full" maxTilt={6}>
                  <div
                    className={`group relative h-full overflow-hidden rounded-[2rem] bg-white/80 border border-white p-7 text-center shadow-[0_10px_30px_rgba(107,74,58,0.06)] backdrop-blur transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_20px_44px_rgba(107,74,58,0.14)]`}
                  >
                    <div
                      className={`pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full ${MEMBER_DECOS[key]} transition-transform duration-500 group-hover:scale-150`}
                    />
                    {key === "koka" && (
                      <span className="absolute left-5 top-5 rounded-full bg-candy-pink-deep px-3 py-1 text-xs font-semibold text-white">
                        大当家
                      </span>
                    )}
                    <div className="relative mb-5 mx-auto grid h-32 w-32 place-items-center" style={{ transform: "translateZ(24px)" }}>
                      <FamilyMascot
                        member={key}
                        className={`h-24 w-auto ${MEMBER_COLORS[key]} transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3`}
                      />
                    </div>
                    <h3 className="relative mb-0.5 text-lg font-bold text-choco" style={{ transform: "translateZ(14px)" }}>{meta.name}</h3>
                    <p className="relative mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-choco-soft/50" style={{ transform: "translateZ(12px)" }}>
                      {meta.role}
                    </p>
                    <p className="relative text-sm leading-relaxed text-choco-soft" style={{ transform: "translateZ(8px)" }}>{meta.desc}</p>
                  </div>
                </TiltCard>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
