import { useState } from 'react';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type LocaleMap = Record<string, any>;

/**
 * 官方仓库内部 hook .dumi/hooks/useLocale 的最小替代实现：
 * 依据浏览器语言在 cn / en 文案间选择，与官方 hook 返回结构一致（[locale]）。
 */
export default function useLocale<T extends LocaleMap>(locales: T): [T[keyof T]] {
  const isZh =
    typeof navigator !== 'undefined' &&
    navigator.language.toLowerCase().startsWith('zh');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [locale] = useState<any>(isZh ? locales.cn : (locales.en ?? locales.cn));
  return [locale];
}
