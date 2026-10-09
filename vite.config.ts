import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    target: 'es2020',
    rollupOptions: {
      output: {
        // 仅将稳定、跨页面共享的基础库固定分包；antd 及其 rc-* 依赖交回打包器，
        // 由其按引用关系自动切分共享块，避免把整个 antd 聚成超大单文件。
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
          return undefined;
        },
      },
    },
  },
});
