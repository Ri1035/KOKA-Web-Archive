"use client";

import familyData from "./family_data.json";

export type FamilyKey = keyof typeof familyData;interface FamilyMascotProps {
  member: FamilyKey;
  className?: string;
  fill?: string;
  stroke?: string;
}

/**
 * KOKA 家族公仔通用组件
 * member 取值: koka | bingwang | xiaosen | zhuangzhuang | kaixinguo | qi | jing | fantexi
 * 路径数据来自 family_data.json（由桌面 KOKA 目录素材提取）
 */
export default function FamilyMascot({
  member,
  className,
  fill = "currentColor",
  stroke = "none",
}: FamilyMascotProps) {
  const data = familyData[member];
  if (!data) return null;

  return (
    <svg
      viewBox={data.viewBox}
      className={className}
      role="img"
      aria-label={data.name}
    >
      <g>
        {data.paths.map((d, i) => (
          <path key={i} d={d} fill={fill} stroke={stroke} />
        ))}
      </g>
    </svg>
  );
}

