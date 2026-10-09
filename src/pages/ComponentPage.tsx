import React, { useEffect, useState } from 'react';
import { Alert, Empty, Spin } from 'antd';
import { loadComponentManifest, registry, shortCommit } from '../registry';
import type { ComponentManifest } from '../types';
import { DemoCard } from '../DemoCard';

export default function ComponentPage({ name }: { name: string }) {
  const [manifest, setManifest] = useState<ComponentManifest | null | undefined>(undefined);

  useEffect(() => {
    let active = true;
    setManifest(undefined);
    loadComponentManifest(name).then((m) => {
      if (active) setManifest(m);
    });
    return () => {
      active = false;
    };
  }, [name]);

  if (manifest === undefined) {
    return (
      <div className="page" style={{ textAlign: 'center', paddingTop: 160 }}>
        <Spin size="large" />
      </div>
    );
  }

  if (manifest === null) {
    return (
      <div className="page">
        <Empty description={`组件 ${name} 尚未收录`} style={{ marginTop: 120 }} />
      </div>
    );
  }

  const visible = manifest.demos.filter((d) => d.visible);

  return (
    <div className="page">
      <a className="back-link" href="#/">
        ← 返回组件总览
      </a>
      <header className="page-header">
        <h1>
          {manifest.meta.title}
          <span className="subtitle">{manifest.meta.subtitle}</span>
        </h1>
        <p className="lead">{manifest.meta.description}</p>
        <Alert
          type="info"
          showIcon
          className="trace"
          message={
            <span>
              镜像自{' '}
              <a href={manifest.docUrl} target="_blank" rel="noreferrer">
                ant.design 官方文档
              </a>{' '}
              （commit{' '}
              <code className="inline-code">{shortCommit(registry.source.commit)}</code>
              ，MIT 许可）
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
          <DemoCard key={demo.id} demo={demo} />
        ))}
      </main>

      <footer className="page-footer">
        <p>
          {manifest.name}：收录演示 {manifest.stats.demosTotal} 个（常规展示{' '}
          {manifest.stats.demosVisible} 个、debug {manifest.stats.demosDebug} 个），溯源文件{' '}
          {manifest.stats.files} 个。演示源码版权归 Ant Design 团队所有，依 MIT License 收录。
        </p>
      </footer>
    </div>
  );
}
