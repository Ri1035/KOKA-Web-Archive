import React from 'react';
import { Alert } from 'antd';
import manifest from './antd-source/manifest.json';
import type { Manifest } from './types';
import { DemoCard } from './DemoCard';

const data = manifest as unknown as Manifest;

// Vite 以原始字符串形式收录全部 demo 源码
const sourceModules = import.meta.glob('./antd-source/demo/*.tsx', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>;

const source = Object.fromEntries(
  Object.entries(sourceModules).map(([k, v]) => [
    k.replace(/^\.\/antd-source\//, ''),
    v,
  ]),
);

export default function App() {
  // 与官方页面一致：debug 演示与语义结构示意（simplify）不在常规区渲染
  const visible = data.demos.filter((d) => d.rendered && !d.simplify);

  return (
    <div className="page">
      <header className="page-header">
        <h1>
          Button<span className="subtitle">按钮</span>
        </h1>
        <p className="lead">按钮用于开始一个即时操作。</p>
        <p className="usage">
          <code className="inline-code">import {'{ Button }'} from 'antd'</code>
        </p>
        <Alert
          type="info"
          showIcon
          className="trace"
          message={
            <span>
              镜像自{' '}
              <a href={data.source.docUrl} target="_blank" rel="noreferrer">
                ant.design 官方文档
              </a>{' '}
              （commit <code className="inline-code">{data.source.commit.slice(0, 12)}</code>
              ，{data.source.license} 许可），同步于 {data.source.syncedAt}
            </span>
          }
        />
      </header>

      <h2 className="section-title">
        代码演示
        <span className="section-count">{visible.length} 个</span>
      </h2>
      <main className="demo-grid">
        {visible.map((demo) => (
          <DemoCard key={demo.id} demo={demo} source={source} />
        ))}
      </main>

      <footer className="page-footer">
        <p>
          收录演示 {data.stats.demosTotal} 个（常规展示 {data.stats.demosRendered}
          个、debug {data.stats.demosDebug} 个），源码文件 {data.stats.files} 个。
          演示源码版权归 Ant Design 团队所有，依 MIT License 收录。
        </p>
      </footer>
    </div>
  );
}
