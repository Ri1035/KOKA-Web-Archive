// 构建脚本：多文件站点，不内联成单个 html。
//
// 产物：
//   index.html            页面骨架（引用下面的脚本）
//   dist/app.js           渲染与动效（esbuild 打包，含 three.js）
//   assets/model-data.js  模型清单 + 二进制（base64）与徽纹贴图
//
// 为什么数据用 .js 而不是 .json/.bin：
//   file:// 下浏览器会拦截 fetch() 和 ES 模块，经典 <script> 不受影响，
//   所以双击 index.html 就能打开，不需要本地服务器。
//
// 用法：node scripts/build.mjs
// 依赖：esbuild
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const ASSETS = join(ROOT, 'assets');
mkdirSync(DIST, { recursive: true });

// 1) 打包 app.js（含 three.js）为经典脚本
await build({
  entryPoints: [join(ROOT, 'src', 'app.js')],
  bundle: true,
  format: 'iife',
  minify: true,
  target: ['es2020'],
  outfile: join(DIST, 'app.js'),
  legalComments: 'none',
  logLevel: 'warning',
});

// 2) 生成数据脚本：清单 JSON 原样内嵌，二进制与贴图转 base64
const manifest = readFileSync(join(ASSETS, 'model.json'), 'utf-8');
const modelBin = readFileSync(join(ASSETS, 'model.bin'));
const emblem = readFileSync(join(ASSETS, 'emblem.png'));

const dataJs = `// 由 scripts/build.mjs 生成，请勿手改
// 数据源：assets/model.json + assets/model.bin + assets/emblem.png
window.__CHALDEAS_DATA = {
  manifest: ${manifest},
  modelB64: "${modelBin.toString('base64')}",
  emblemB64: "data:image/png;base64,${emblem.toString('base64')}"
};
`;
writeFileSync(join(ASSETS, 'model-data.js'), dataJs);

const mb = (p) => (statSync(p).size / 1048576).toFixed(2) + ' MB';
console.log('BUILT dist/app.js          ', mb(join(DIST, 'app.js')));
console.log('BUILT assets/model-data.js ', mb(join(ASSETS, 'model-data.js')));
