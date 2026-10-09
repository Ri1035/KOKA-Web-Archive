import { theme } from 'antd';

type Token = ReturnType<typeof theme.useToken>['token'];
type UseTokenResult = [unknown, Token] & { token: Token };

/**
 * 官方 antd 内部 module components/theme/internal 的最小替代。
 * 语义演示中以 const [, token] = useToken() 形式取用 design token；
 * 基于 antd 公开的 theme.useToken 返回，并挂 .token 兼容对象式取值。
 *
 * 本文件由 scripts/sync-source.mjs 从 scripts/source-overlay 覆盖层复制到
 * src/antd-source/theme/internal.ts（该目录每次 sync 会整体重建），
 * 用于在不修改官方 demo 源码的前提下满足其相对导入。
 */
export function useToken(): UseTokenResult {
  const { token } = theme.useToken();
  const result = [null, token] as [unknown, Token];
  (result as UseTokenResult).token = token;
  return result as UseTokenResult;
}
