import React, { Suspense } from 'react';

const BASE = './antd-source';

// 懒加载：每个 demo 入口在构建期拆为独立 chunk（覆盖多级 demo 目录与嵌套 index.tsx）
const loaders = import.meta.glob('./antd-source/*/demo/**/*.tsx') as Record<
  string,
  () => Promise<{ default: React.ComponentType }>
>;

const lazyMap: Record<string, React.ComponentType> = Object.fromEntries(
  Object.entries(loaders).map(([key, loader]) => [key, React.lazy(loader)]),
);

// 原始源码：用于查看/复制（eager，?raw）
const rawModules = import.meta.glob('./antd-source/*/demo/**/*.tsx', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>;

export function getDemoSource(file: string): string {
  return rawModules[`${BASE}/${file}`] ?? '';
}

export function DemoRunner({ file }: { file: string }) {
  const Comp = lazyMap[`${BASE}/${file}`];
  if (!Comp) return null;
  return (
    <Suspense fallback={<div className="demo-loading">加载中…</div>}>
      <Comp />
    </Suspense>
  );
}
