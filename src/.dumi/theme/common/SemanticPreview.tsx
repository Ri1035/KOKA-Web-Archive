import React from 'react';

interface Semantic {
  name: string;
  desc: string;
  version?: string;
}

interface Props {
  componentName?: string;
  semantics?: Semantic[];
  style?: React.CSSProperties;
  children: React.ReactNode;
}

/**
 * 官方仓库内部组件 .dumi/theme/common/SemanticPreview 的最小替代实现：
 * 展示被标注的组件本身，并列出语义化结构（root / icon / content）说明。
 * 仅用于本地复刻 _semantic 演示，不修改官方 demo 源码。
 */
const SemanticPreview: React.FC<Props> = ({ semantics = [], style, children }) => (
  <div>
    <div style={{ marginBottom: 16, ...style }}>{children}</div>
    <ul style={{ margin: 0, paddingLeft: 20, fontSize: 13, lineHeight: 1.8 }}>
      {semantics.map((s) => (
        <li key={s.name}>
          <code className="inline-code">{s.name}</code>
          {s.version ? `（${s.version}）` : ''}：{s.desc}
        </li>
      ))}
    </ul>
  </div>
);

export default SemanticPreview;
