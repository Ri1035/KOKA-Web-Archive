import React, { useState } from 'react';
import { Button, Tag, message } from 'antd';
import type { DemoMeta } from './types';
import { DemoRunner, getDemoSource } from './DemoRunner';

/** 将 markdown 中的 `inline code` 渲染为 <code> */
function renderInlineCode(text: string) {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, i) =>
    part.startsWith('`') && part.endsWith('`') ? (
      <code key={i} className="inline-code">
        {part.slice(1, -1)}
      </code>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    ),
  );
}

export function DemoCard({ demo }: { demo: DemoMeta }) {
  const [showCode, setShowCode] = useState(false);
  const [code, setCode] = useState<string | null>(null);

  const ensureCode = async () => {
    if (code === null) setCode(await getDemoSource(demo.file));
  };

  const toggleCode = async () => {
    if (!showCode) await ensureCode();
    setShowCode((v) => !v);
  };

  const copy = async () => {
    const text = code ?? (await getDemoSource(demo.file));
    try {
      await navigator.clipboard.writeText(text);
      message.success('源码已复制');
    } catch {
      message.error('复制失败');
    }
  };

  return (
    <section className="demo-card" id={demo.id}>
      <div className="demo-head">
        <h3>{demo.title}</h3>
        {demo.version && <Tag color="blue">{demo.version} 新增</Tag>}
      </div>
      {demo.description && (
        <p className="demo-desc">{renderInlineCode(demo.description)}</p>
      )}
      <div className="demo-preview">
        <DemoRunner file={demo.file} />
      </div>
      <div className="demo-actions">
        <Button size="small" type="link" onClick={toggleCode}>
          {showCode ? '收起代码' : '查看代码'}
        </Button>
        <Button size="small" type="link" onClick={copy}>
          复制
        </Button>
      </div>
      {showCode && (
        <pre className="demo-code">
          <code>{code ?? '加载中…'}</code>
        </pre>
      )}
    </section>
  );
}
