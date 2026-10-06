import { defineConfig } from 'vite';

/**
 * 构建配置
 * - base: './'  → 产物使用相对路径，部署到 Cloudflare Pages（或任意子路径）都不会 404
 * - manualChunks: 把 three 单独拆包，业务代码更新时用户不必重新下载三方库
 * - target es2020: 现代浏览器原生 ESM，无需额外 polyfill
 */
export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    target: 'es2020',
    sourcemap: false,
    cssCodeSplit: false,
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        manualChunks: { three: ['three'] },
      },
    },
  },
  server: {
    port: 5173,
    open: true,
  },
  preview: {
    port: 4173,
  },
});
