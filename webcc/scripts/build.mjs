// 构建：esbuild 把 src/app.js（含 three.js）打成经典脚本 dist/app.js
// 模型数据 assets/model-data.js 直接沿用 web/ 的产物，双击 index.html 即可打开。
// 用法：node scripts/build.mjs   （依赖：npm i）
import { build } from 'esbuild';
import { statSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
mkdirSync(join(ROOT, 'dist'), { recursive: true });
await build({
  entryPoints: [join(ROOT, 'src', 'app.js')],
  bundle: true,
  format: 'iife',
  minify: true,
  target: ['es2020'],
  outfile: join(ROOT, 'dist', 'app.js'),
  legalComments: 'none',
  logLevel: 'warning',
});
console.log('BUILT dist/app.js', (statSync(join(ROOT, 'dist', 'app.js')).size / 1048576).toFixed(2) + ' MB');
