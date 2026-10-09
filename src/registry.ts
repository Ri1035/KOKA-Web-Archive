import type { ComponentManifest, Registry } from './types';
import registryJson from './antd-source/index.json';

export const registry = registryJson as unknown as Registry;

// 各组件清单体积较大（含 demo 元数据与说明），按组件异步加载，避免全量内联进主包。
// 详情页在渲染时才取对应 chunk。
const manifestModules = import.meta.glob('./antd-source/*/component.json', {
  import: 'default',
}) as Record<string, () => Promise<ComponentManifest>>;

export function loadComponentManifest(name: string): Promise<ComponentManifest | null> {
  const loader = manifestModules[`./antd-source/${name}/component.json`];
  return loader ? loader() : Promise.resolve(null);
}

// 官方分组展示顺序
export const GROUP_ORDER = ['通用', '布局', '导航', '数据录入', '数据展示', '反馈', '其他'];

export function shortCommit(commit: string): string {
  return commit.slice(0, 12);
}
