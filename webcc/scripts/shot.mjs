// 截图检查：node scripts/shot.mjs [view ...]
// 用本机 Chrome（puppeteer-core）打开 file:// 页面，按视角截图到 shots/
import puppeteer from 'puppeteer-core';
import { mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'shots');
mkdirSync(OUT, { recursive: true });
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);

const args = process.argv.slice(2);
const views = args.filter((a) => !a.startsWith('--'));
const W = 1600, H = 976;
const list = views.length ? views : ['main', 'water', 'orb', 'gaze', 'entry', 'top'];
const extra = (args.find((a) => a.startsWith('--q=')) || '').slice(4);

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader',
    '--allow-file-access-from-files', `--window-size=${W},${H}`],
});
const page = await browser.newPage();
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.text()); });
page.on('pageerror', (e) => console.log('[pageerror]', e.message));

for (const v of list) {
  const [view, hud] = v.split(':');
  const url = pathToFileURL(join(ROOT, 'index.html')).href + `?view=${view}&tour=0&t=14${extra ? '&' + extra : ''}`;
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__chaldeas, { timeout: 60000 });
  if (hud === 'nohud') await page.evaluate(() => document.body.classList.add('no-hud'));
  await new Promise((r) => setTimeout(r, 2600));
  const file = join(OUT, `${view}${hud ? '_' + hud : ''}.png`);
  await page.screenshot({ path: file });
  const fps = await page.evaluate(() => document.getElementById('fps').textContent);
  console.log('SHOT', file, 'fps', fps);
}
await browser.close();
