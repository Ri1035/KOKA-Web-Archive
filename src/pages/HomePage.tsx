import React from 'react';
import { Tag } from 'antd';
import { registry, GROUP_ORDER, shortCommit } from '../registry';
import type { RegistryComponent } from '../types';

function ComponentCard({ comp }: { comp: RegistryComponent }) {
  return (
    <a className="comp-card" href={`#/components/${comp.name}`}>
      <div className="comp-card-head">
        <span className="comp-name-en">{comp.title}</span>
        <span className="comp-name-cn">{comp.subtitle}</span>
      </div>
      <p className="comp-desc">{comp.description}</p>
      <div className="comp-meta">
        <span>{comp.demosVisible} 个演示</span>
        <Tag bordered={false} color="blue">
          {comp.group}
        </Tag>
      </div>
    </a>
  );
}

export default function HomePage() {
  const groups = GROUP_ORDER.map((group) => ({
    group,
    items: registry.components.filter((c) => c.group === group),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="page">
      <header className="page-header">
        <h1>Ant Design 组件镜像</h1>
        <p className="lead">
          收录官方组件文档与代码演示，源码原样保留、真实可交互运行，附来源 commit 与文件校验。
        </p>
        <p className="home-stats">
          已收录 <strong>{registry.stats.components}</strong> 个组件 ·{' '}
          <strong>{registry.stats.demosVisible}</strong> 个可交互演示 ·{' '}
          <strong>{registry.stats.files}</strong> 个溯源文件
        </p>
        <p className="home-trace">
          镜像自{' '}
          <a href="https://ant.design/components/overview-cn" target="_blank" rel="noreferrer">
            ant.design
          </a>{' '}
          （commit <code className="inline-code">{shortCommit(registry.source.commit)}</code>，
          {registry.source.license} 许可），同步于 {registry.source.syncedAt.slice(0, 10)}
        </p>
      </header>

      {groups.map((g) => (
        <section key={g.group} className="comp-group">
          <h2 className="section-title">
            {g.group}
            <span className="section-count">{g.items.length} 个组件</span>
          </h2>
          <div className="comp-grid">
            {g.items.map((comp) => (
              <ComponentCard key={comp.name} comp={comp} />
            ))}
          </div>
        </section>
      ))}

      <footer className="page-footer">
        <p>
          演示源码版权归 Ant Design 团队所有，依 MIT License 收录；全站不提供官方商标授权。
        </p>
      </footer>
    </div>
  );
}
