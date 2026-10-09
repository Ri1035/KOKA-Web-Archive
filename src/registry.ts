import type { ComponentManifest, Registry } from './types';
import registryJson from './antd-source/index.json';

export const registry = registryJson as unknown as Registry;

// 各组件清单（仅元数据，体积小，构建期内联）
const manifestModules = import.meta.glob('./antd-source/*/component.json', {
  eager: true,
  import: 'default',
}) as Record<string, ComponentManifest>;

const manifestByComponent = Object.fromEntries(
  Object.entries(manifestModules).map(([key, value]) => [key.split('/')[2], value]),
);

export function getComponentManifest(name: string): ComponentManifest | null {
  return manifestByComponent[name] ?? null;
}

// 官方分组展示顺序
export const GROUP_ORDER = ['通用', '布局', '导航', '数据录入', '数据展示', '反馈', '其他'];

export function shortCommit(commit: string): string {
  return commit.slice(0, 12);
}
