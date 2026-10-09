import React from 'react';

interface Props {
  /** 要渲染并标注语义结构的目标组件 */
  component: React.ComponentType<Record<string, unknown>>;
  /** 目标组件名（仅用于标注） */
  componentName?: string;
  /** 其余属性原样透传给目标组件 */
  [key: string]: unknown;
}

/**
 * 官方仓库内部组件 .dumi/theme/common/SelectSemanticTemplate 的最小替代实现：
 * 用于 Select 类（AutoComplete / Select / Cascader / TreeSelect 等）语义结构演示，
 * 直接渲染传入的目标组件并透传属性。仅用于 _semantic 演示，不修改官方 demo 源码。
 */
const SelectSemanticTemplate: React.FC<Props> = ({
  component: Comp,
  componentName: _componentName,
  ...rest
}) => (
  <div>
    <Comp {...rest} />
  </div>
);

export default SelectSemanticTemplate;
