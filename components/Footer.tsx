import Reveal from "./Reveal";
import FamilyMascot from "./FamilyMascot";
import { Mail, MapPin, MessageCircle, Send, Sparkles } from "lucide-react";

export default function Footer() {
  return (
    <footer id="contact" className="relative overflow-hidden bg-cream-100 pt-24">
      {/* 波浪顶部 */}
      <div className="pointer-events-none absolute -top-1 left-0 right-0 rotate-180">
        <svg viewBox="0 0 1440 72" className="h-12 w-full sm:h-16" preserveAspectRatio="none">
          <path d="M0,40 C240,72 480,8 720,24 C960,40 1200,72 1440,40 L1440,72 L0,72 Z" fill="#d5c6f5" opacity="0.35" />
          <path d="M0,56 C280,24 560,72 840,48 C1120,24 1280,64 1440,48 L1440,72 L0,72 Z" fill="#ffb3c6" opacity="0.3" />
        </svg>
      </div>

      <div className="mx-auto max-w-6xl px-5">
        {/* CTA 卡片 */}
        <Reveal className="relative mb-20">
          <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-candy-lavender-deep via-candy-pink-deep to-candy-mint-deep p-10 text-center shadow-[0_24px_60px_rgba(169,143,216,0.4)] sm:p-14">
            <div className="pointer-events-none absolute -left-10 -top-10 h-40 w-40 rounded-full bg-white/15 blur-xl" />
            <div className="pointer-events-none absolute -bottom-12 -right-8 h-48 w-48 rounded-full bg-white/10 blur-xl" />
            <FamilyMascot member="koka" className="mx-auto mb-6 h-28 w-auto anim-bounce-soft text-white/95 drop-shadow-[0_14px_24px_rgba(0,0,0,0.15)]" />
            <h2 className="mb-3 text-3xl font-bold text-white sm:text-4xl">
              把 KOKA 家族带回家
            </h2>
            <p className="mx-auto mb-8 max-w-xl text-base text-white/85 sm:text-lg">
              想让 KOKA 和它的伙伴们出现在你的生活里？联系我们聊聊定制、合作与联名。
            </p>
            <a
              href="mailto:hello@koka.family"
              className="inline-flex items-center gap-2.5 rounded-full bg-white px-8 py-4 text-base font-bold text-candy-pink-deep shadow-lg transition-all hover:-translate-y-1 hover:shadow-2xl"
            >
              <Send className="h-5 w-5" />
              hello@koka.family
            </a>
          </div>
        </Reveal>

        {/* 底部链接 */}
        <div className="grid gap-10 border-t border-choco/10 py-14 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-candy-pink shadow-[0_6px_18px_rgba(255,143,171,0.45)]">
                <FamilyMascot member="koka" className="h-7 w-auto text-white" />
              </span>
              <span className="text-xl font-bold text-choco">KOKA 家族</span>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-choco-soft">
              一只相信拥抱力量的治愈系小熊，和它 7 位性格各异的伙伴。把每一天都抱在怀里，把每一份温柔都传递给你。
            </p>
            <div className="mt-5 flex gap-3">
              {[
                { icon: MessageCircle, label: "微信" },
                { icon: Sparkles, label: "小红书" },
                { icon: Send, label: "微博" },
              ].map((s) => (
                <span
                  key={s.label}
                  className="grid h-11 w-11 cursor-pointer place-items-center rounded-full border border-choco/10 bg-white text-choco-soft transition-all hover:-translate-y-0.5 hover:bg-candy-pink hover:text-white"
                  title={s.label}
                >
                  <s.icon className="h-5 w-5" />
                </span>
              ))}
            </div>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-choco">快速导航</h4>
            <ul className="space-y-2.5 text-sm text-choco-soft">
              {[
                ["#story", "品牌故事"],
                ["#series", "系列产品"],
                ["#detail", "成员档案"],
                ["#family", "KOKA 家族"],
                ["#game", "迷你游戏"],
              ].map(([href, label]) => (
                <li key={href}>
                  <a href={href} className="transition-colors hover:text-candy-pink-deep">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-choco">联系我们</h4>
            <ul className="space-y-3 text-sm text-choco-soft">
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-candy-pink-deep" />
                hello@koka.family
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-candy-mint-deep" />
                KOKA 糖果星球 4 号街区
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-choco/10 py-6 text-center text-xs text-choco-soft/70">
          © {new Date().getFullYear()} KOKA FAMILY · 把每一天都抱在怀里 🧸
        </div>
      </div>
    </footer>
  );
}
