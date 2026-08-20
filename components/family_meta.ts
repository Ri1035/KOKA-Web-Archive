import type { FamilyKey } from "./FamilyMascot";

/** KOKA 家族成员元信息（供服务端/客户端组件共用，勿加 "use client"） */
export const FAMILY_META: Record<
  FamilyKey,
  { name: string; en: string; role: string; desc: string }
> = {
  koka: {
    name: "KOKA",
    en: "KOKA",
    role: "家族大当家",
    desc: "软乎乎的小熊老大，把每一天都抱在怀里。",
  },
  bingwang: {
    name: "兵王",
    en: "BING WANG",
    role: "守护担当",
    desc: "气势满满的守护者，关键时刻挺身而出。",
  },
  xiaosen: {
    name: "小森",
    en: "XIAO SEN",
    role: "森林治愈师",
    desc: "来自森林的小精灵，带来清新与安宁。",
  },
  zhuangzhuang: {
    name: "庄庄",
    en: "ZHUANG ZHUANG",
    role: "元气小将",
    desc: "圆滚滚的开心果，走到哪里都有笑声。",
  },
  kaixinguo: {
    name: "开心果",
    en: "KAI XIN GUO",
    role: "快乐担当",
    desc: "招牌笑脸是它的武器，快乐会传染。",
  },
  qi: {
    name: "琪",
    en: "QI",
    role: "温柔担当",
    desc: "细腻温柔的小可爱，最懂你的心事。",
  },
  jing: {
    name: "芝麻糊",
    en: "ZHI MA HU",
    role: "暖心担当",
    desc: "像一碗甜甜的芝麻糊，暖乎乎、香喷喷，治愈每个小情绪。",
  },
  fantexi: {
    name: "饭特稀",
    en: "FAN TE XI",
    role: "干饭担当",
    desc: "热爱美食的小吃货，干饭就是战斗力。",
  },
};

/** 全部成员 key 列表 */
export const ALL_MEMBERS = Object.keys(FAMILY_META) as FamilyKey[];
