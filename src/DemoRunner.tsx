import React, { Suspense } from 'react';

// 以原始文件路径加载全部官方 demo（与 manifest 中的 file 字段对齐）
const loaders = import.meta.glob('./antd-source/demo/*.tsx') as Record<
  string,
  () => Promise<{ default: React.ComponentType }>
>;

const lazyMap: Record<string, React.ComponentType> = Object.fromEntries(
  Object.entries(loaders).map(([key, loader]) => [key, React.lazy(loader)]),
);

export function DemoRunner({ file }: { file: string }) {
  const Comp = lazyMap[`./antd-source/${file}`];
  if (!Comp) return null;
  return (
    <Suspense fallback={<div className="demo-loading">加载中…</div>}>
      <Comp />
    </Suspense>
  );
}
