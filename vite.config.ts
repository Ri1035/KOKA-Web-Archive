import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const vendorDir = fileURLToPath(new URL('./src/.dumi/vendor/', import.meta.url));

/**
 * 归一化某个 CJS 依赖的默认导出：官方 demo 写 `import X from 'pkg'`，
 * 但该包为 `exports.default = X` 且未标记 __esModule，打包器互操作会得到
 * `{ default: X }` 对象（React #130）。把外部对该裸包的导入重定向到本地
 * 归一化 shim；shim 自身（位于 src/.dumi/vendor）导入真实包，避免自引用。
 */
function cjsDefaultShim(pkg: string, shimAbsPath: string): Plugin {
  return {
    name: `cjs-default-shim-${pkg}`,
    enforce: 'pre',
    resolveId(source, importer) {
      if (source !== pkg || !importer) return null;
      if (importer.startsWith(vendorDir)) return null;
      return shimAbsPath;
    },
  };
}

const countUpShim = fileURLToPath(
  new URL('./src/.dumi/vendor/react-countup.tsx', import.meta.url),
);
const marqueeShim = fileURLToPath(
  new URL('./src/.dumi/vendor/react-fast-marquee.tsx', import.meta.url),
);

export default defineConfig({
  plugins: [
    react(),
    cjsDefaultShim('react-countup', countUpShim),
    cjsDefaultShim('react-fast-marquee', marqueeShim),
  ],
  build: {
    outDir: 'dist',
    target: 'es2020',
    rollupOptions: {
      output: {
        // 仅固定跨页面共享的稳定基础库；antd 及其 rc-* 依赖由打包器按引用关系自动切分，
        // 随各 demo 懒加载，避免人为聚合产生超大块或大量碎片。
        manualChunks(id: string) {
          if (!id.includes('node_modules')) return undefined;
          if (/[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(id)) {
            return 'react-vendor';
          }
          if (/[\\/]node_modules[\\/]@dnd-kit[\\/]/.test(id)) {
            return 'dnd-vendor';
          }
          if (/[\\/]node_modules[\\/]@ant-design[\\/]icons[\\/]/.test(id)) {
            return 'icons-vendor';
          }
          // 高频共享的 antd 运行时核心：随收录组件增多会被大量懒加载 chunk 引用，
          // 打包器倾向把它们提升进入口块；固定为独立 core 块，从入口文件移出以控制单块体积。
          if (
            /[\\/]node_modules[\\/](rc-util|classnames|@babel)[\\/]/.test(id) ||
            /[\\/]node_modules[\\/]@rc-component[\\/]util[\\/]/.test(id) ||
            /[\\/]node_modules[\\/]@ant-design[\\/]cssinjs[^\\/]*[\\/]/.test(id) ||
            /[\\/]node_modules[\\/]antd[\\/]es[\\/](_util|theme|style|config-provider)[\\/]/.test(id)
          ) {
            return 'antd-core';
          }
          return undefined;
        },
      },
    },
  },
});
