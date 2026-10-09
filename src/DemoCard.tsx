import React, { useState } from 'react';
import { Button, Tag, message } from 'antd';
import type { DemoMeta } from './types';
import { DemoRunner } from './DemoRunner';

interface Props {
  demo: DemoMeta;
  source: Record<string, string>;
}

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

export function DemoCard({ demo, source }: Props) {
  const [showCode, setShowCode] = useState(false);
  const code = source[demo.file] ?? '';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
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
        <Button size="small" type="link" onClick={() => setShowCode((v) => !v)}>
          {showCode ? '收起代码' : '查看代码'}
        </Button>
        <Button size="small" type="link" onClick={copy}>
          复制
        </Button>
      </div>
      {showCode && (
        <pre className="demo-code">
          <code>{code}</code>
        </pre>
      )}
    </section>
  );
}
