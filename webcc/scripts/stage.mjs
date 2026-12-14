// 生成 Cloudflare Pages 上传目录 dist-site/：
// 只包含运行所需文件（index.html / assets / dist），不带 node_modules、shots、源码脚本。
// 用法：npm run stage  然后 npx wrangler pages deploy dist-site --project-name chaldeas --branch main
import { copyFileSync, mkdirSync, readdirSync, rmSync, statSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'dist-site');

function copyDir(src, dst) {
  mkdirSync(dst, { recursive: true });
  for (const name of readdirSync(src)) {
    const from = join(src, name);
    const to = join(dst, name);
    if (statSync(from).isDirectory()) copyDir(from, to);
    else copyFileSync(from, to);
  }
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

for (const item of ['index.html', 'assets', 'dist']) {
  const from = join(ROOT, item);
  if (!existsSync(from)) throw new Error(`缺少 ${item}，请先执行 npm run build`);
  if (statSync(from).isDirectory()) copyDir(from, join(OUT, item));
  else copyFileSync(from, join(OUT, item));
}

console.log('STAGED dist-site/');
