import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MouseGlow from "@/components/MouseGlow";
import ScrollProgress from "@/components/ScrollProgress";

export const metadata: Metadata = {
  title: "KOKA · 把每一天都抱在怀里",
  description:
    "KOKA 是一只相信拥抱力量的治愈系小熊。软乎乎、暖洋洋，和它的家族伙伴们一起，把温柔与快乐装进每一次拥抱。系列产品、吉祥物 IP 与品牌故事一站直达。",
  icons: {
    icon: "/icon.svg",
  },
  openGraph: {
    title: "KOKA · 把每一天都抱在怀里",
    description: "一只相信拥抱力量的治愈系小熊，和它的伙伴们陪你度过每个软萌日常。",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>
        <ScrollProgress />
        <MouseGlow />
        <Navbar />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
