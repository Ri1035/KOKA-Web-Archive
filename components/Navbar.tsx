"use client";

import { useEffect, useState } from "react";
import FamilyMascot from "./FamilyMascot";
import { Heart, Menu, X } from "lucide-react";

const NAV_LINKS = [
  { href: "#story", label: "品牌故事" },
  { href: "#series", label: "系列产品" },
  { href: "#detail", label: "成员档案" },
  { href: "#family", label: "KOKA 家族" },
  { href: "#game", label: "小游戏" },
  { href: "#contact", label: "联系我们" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-cream-50/85 backdrop-blur-xl shadow-[0_4px_30px_rgba(107,74,58,0.08)]"
          : "bg-transparent"
      }`}
    >
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5">
        <a href="#top" className="flex items-center gap-2.5">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-candy-pink shadow-[0_6px_18px_rgba(255,143,171,0.45)]">
            <FamilyMascot member="koka" className="h-7 w-auto text-white" />
          </span>
          <span className="text-xl font-bold tracking-wide text-choco">
            KOKA
            <span className="ml-1.5 text-xs font-medium text-choco-soft align-middle">
              KOKA FAMILY
            </span>
          </span>
        </a>

        <div className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="group relative text-[15px] font-medium text-choco-soft transition-colors hover:text-choco"
            >
              {link.label}
              <span className="absolute -bottom-1 left-0 h-0.5 w-0 rounded-full bg-candy-pink-deep transition-all duration-300 group-hover:w-full" />
            </a>
          ))}
        </div>

        <div className="hidden md:block">
          <a
            href="#contact"
            className="inline-flex items-center gap-2 rounded-full bg-candy-lavender-deep px-5 py-2.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(169,143,216,0.45)] transition-all hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(169,143,216,0.6)]"
          >
            <Heart className="h-4 w-4" />
            交个朋友
          </a>
        </div>

        <button
          className="grid h-10 w-10 place-items-center rounded-full bg-cream-200 md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="菜单"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {open && (
        <div className="mx-4 mb-4 rounded-3xl bg-cream-50/95 p-4 shadow-lg backdrop-blur-xl md:hidden">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="block rounded-2xl px-4 py-3 text-[15px] font-medium text-choco transition-colors hover:bg-candy-pink/20"
            >
              {link.label}
            </a>
          ))}
        </div>
      )}
    </header>
  );
}
