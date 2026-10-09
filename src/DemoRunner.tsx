import React, { Suspense } from 'react';
import { DemoErrorBoundary } from './DemoErrorBoundary';

const BASE = './antd-source';

// 懒加载：每个 demo 入口在构建期拆为独立 chunk（覆盖多级 demo 目录与嵌套 index.tsx）
const loaders = import.meta.glob('./antd-source/*/demo/**/*.tsx') as Record<
  string,
  () => Promise<{ default: React.ComponentType }>
>;

const lazyMap: Record<string, React.ComponentType> = Object.fromEntries(
  Object.entries(loaders).map(([key, loader]) => [key, React.lazy(loader)]),
);

// 原始源码：查看/复制时按需异步读取，避免全部内联进主包
const rawLoaders = import.meta.glob('./antd-source/*/demo/**/*.tsx', {
  query: '?raw',
  import: 'default',
}) as Record<string, () => Promise<string>>;

export async function getDemoSource(file: string): Promise<string> {
  const loader = rawLoaders[`${BASE}/${file}`];
  return loader ? loader() : '';
}

export function DemoRunner({ file }: { file: string }) {
  const Comp = lazyMap[`${BASE}/${file}`];
  if (!Comp) return null;
  return (
    <Suspense fallback={<div className="demo-loading">加载中…</div>}>
      <DemoErrorBoundary>
        <Comp />
      </DemoErrorBoundary>
    </Suspense>
  );
}
