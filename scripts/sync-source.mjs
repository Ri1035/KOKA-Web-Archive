#!/usr/bin/env node
/**
 * 官方源码多组件同步脚本
 *
 * 从 vendor/_antd-src（ant-design 仓库 sparse checkout）把启用的组件同步到
 * src/antd-source/<component>/，每个组件生成 component.json，并汇总 index.json。
 *
 * 用法：
 *   node scripts/sync-source.mjs                 # 同步 plan 中 enabled 的组件
 *   node scripts/sync-source.mjs --enable=a,b    # 先启用组件再同步
 *
 * 收录内容保持官方原样，不就地改写；适配统一在 src/.dumi 完成。
 */
import { createHash } from 'node:crypto';
import { execSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
  appendFileSync,
} from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const VENDOR = join(ROOT, 'vendor', '_antd-src');
const COMPONENTS_SRC = join(VENDOR, 'components');
const DEST_ROOT = join(ROOT, 'src', 'antd-source');
const PLAN_FILE = join(ROOT, 'scripts', 'components.plan.json');
const LOG_FILE = join(ROOT, 'logs', 'sync.log');
const OVERLAY_DIR = join(ROOT, 'scripts', 'source-overlay');

const REPO = 'https://github.com/ant-design/ant-design';
const DOC_BASE = 'https://ant.design/components';

function sha256(file) {
  return createHash('sha256').update(readFileSync(file)).digest('hex');
}
function log(line) {
  const entry = `[${new Date().toISOString()}] ${line}`;
  console.log(entry);
  appendFileSync(LOG_FILE, `${entry}\n`);
}
function walk(dir) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const abs = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(abs));
    else out.push(abs);
  }
  return out;
}
function extractZhDesc(mdPath) {
  if (!existsSync(mdPath)) return '';
  const raw = readFileSync(mdPath, 'utf8');
  const zh = raw.match(/##\s*zh-CN\s*([\s\S]*?)(?=\n##\s|$)/);
  return (zh ? zh[1] : raw).trim();
}
function parseFrontMatter(raw) {
  const m = raw.match(/^---\n([\s\S]*?)\n---/);
  const fm = m ? m[1] : '';
  const get = (k) => (fm.match(new RegExp(`^${k}:[ \\t]+(.+)$`, 'm')) || [])[1]?.trim();
  return {
    title: get('title') || '',
    subtitle: get('subtitle') || '',
    description: get('description') || '',
    cover: get('cover') || '',
  };
}

/** 规范化 code 标签 src 为真实存在的 demo 入口相对路径（相对 DEST_ROOT） */
function resolveDemoFile(component, rawSrc) {
  const id = rawSrc.replace(/^\.\//, '').replace(/^demo\//, '').replace(/\.tsx$/, '');
  const fileTsx = join(COMPONENTS_SRC, component, 'demo', `${id}.tsx`);
  const indexTsx = join(COMPONENTS_SRC, component, 'demo', id, 'index.tsx');
  if (existsSync(fileTsx)) return `${component}/demo/${id}.tsx`;
  if (existsSync(indexTsx)) return `${component}/demo/${id}/index.tsx`;
  return `${component}/demo/${id}.tsx`; // 保留逻辑路径，构建时可据此发现缺失
}

function syncComponent(component) {
  const srcDir = join(COMPONENTS_SRC, component);
  const docPath = join(srcDir, 'index.zh-CN.md');
  const demoSrcDir = join(srcDir, 'demo');
  if (!existsSync(docPath)) throw new Error(`缺少文档: ${relative(ROOT, docPath)}`);

  const destDir = join(DEST_ROOT, component);
  const files = {};
  let copiedFileCount = 0;

  // 递归收录整个 demo 目录（含共享源码、子目录与静态资源）
  if (existsSync(demoSrcDir)) {
    for (const abs of walk(demoSrcDir)) {
      const rel = relative(demoSrcDir, abs);
      const target = join(destDir, 'demo', rel);
      mkdirSync(dirname(target), { recursive: true });
      cpSync(abs, target);
      files[`${component}/demo/${rel.replaceAll('\\', '/')}`] = sha256(abs);
      copiedFileCount += 1;
    }
  }
  // 中文文档
  const docDest = join(destDir, 'docs', 'index.zh-CN.md');
  mkdirSync(dirname(docDest), { recursive: true });
  cpSync(docPath, docDest);
  files[`${component}/docs/index.zh-CN.md`] = sha256(docPath);

  // 解析文档
  const raw = readFileSync(docPath, 'utf8');
  const fm = parseFrontMatter(raw);
  const codeRe = new RegExp('<code\\s+src="(\\./demo/[^"]+)"([^>]*)>([\\s\\S]*?)</code>', 'g');
  const demos = [];
  let match;
  while ((match = codeRe.exec(raw)) !== null) {
    const attrs = match[2] || '';
    const versionMatch = attrs.match(/version="([^"]+)"/);
    const debug = /\bdebug\b/.test(attrs);
    const simplify = /\bsimplify\b/.test(attrs);
    const file = resolveDemoFile(component, match[1]);
    const id = file
      .replace(new RegExp(`^${component}/demo/`), '')
      .replace(/\.tsx$/, '')
      .replace(/\/index$/, '');
    const mdPath = join(demoSrcDir, `${id}.md`);
    demos.push({
      id,
      file,
      title: (match[3] || '').trim(),
      version: versionMatch ? versionMatch[1] : null,
      debug,
      simplify,
      rendered: !debug,
      visible: !debug && !simplify,
      description: extractZhDesc(mdPath),
    });
  }

  const manifest = {
    name: component,
    group: '',
    meta: fm,
    docUrl: `${DOC_BASE}/${component}-cn`,
    stats: {
      demosTotal: demos.length,
      demosVisible: demos.filter((d) => d.visible).length,
      demosDebug: demos.filter((d) => d.debug).length,
      files: copiedFileCount + 1,
    },
    demos,
    files,
  };
  writeFileSync(join(destDir, 'component.json'), `${JSON.stringify(manifest, null, 2)}\n`);
  return manifest;
}

function main() {
  if (!existsSync(COMPONENTS_SRC)) {
    throw new Error('未找到官方源码，请先运行 npm run fetch:vendor');
  }
  mkdirSync(dirname(LOG_FILE), { recursive: true });

  // 处理 --enable
  const enableArg = process.argv.find((a) => a.startsWith('--enable='));
  if (enableArg) {
    const names = enableArg.split('=')[1].split(',').map((s) => s.trim()).filter(Boolean);
    const plan = JSON.parse(readFileSync(PLAN_FILE, 'utf8'));
    for (const name of names) {
      const item = plan.find((p) => p.name === name);
      if (!item) throw new Error(`计划中不存在组件: ${name}`);
      item.enabled = true;
    }
    writeFileSync(PLAN_FILE, `${JSON.stringify(plan, null, 2)}\n`);
    log(`enable requested: ${names.join(', ')}`);
  }

  const plan = JSON.parse(readFileSync(PLAN_FILE, 'utf8'));
  const enabled = plan.filter((p) => p.enabled);
  const commit = execSync('git rev-parse HEAD', { cwd: VENDOR }).toString().trim();
  const syncedAt = new Date().toISOString();

  // 重建收录目录，保证与启用清单严格一致
  rmSync(DEST_ROOT, { recursive: true, force: true });
  mkdirSync(DEST_ROOT, { recursive: true });
  cpSync(join(VENDOR, 'LICENSE'), join(DEST_ROOT, 'LICENSE'));

  // 覆盖层：放置 antd 内部模块（如 theme/internal）的本地 shim，
  // 在不改动官方 demo 源码的前提下满足其相对导入；随每次重建落位。
  let overlayFileCount = 0;
  if (existsSync(OVERLAY_DIR)) {
    cpSync(OVERLAY_DIR, DEST_ROOT, { recursive: true });
    const countFiles = (dir) =>
      readdirSync(dir, { withFileTypes: true }).reduce((sum, ent) => {
        const p = join(dir, ent.name);
        return sum + (ent.isDirectory() ? countFiles(p) : 1);
      }, 0);
    overlayFileCount = countFiles(OVERLAY_DIR);
  }

  const components = [];
  let demoTotal = 0;
  let demoVisible = 0;
  let fileTotal = 1 + overlayFileCount; // LICENSE + 覆盖层 shim
  for (const item of enabled) {
    const manifest = syncComponent(item.name);
    manifest.group = item.group;
    writeFileSync(
      join(DEST_ROOT, item.name, 'component.json'),
      `${JSON.stringify(manifest, null, 2)}\n`,
    );
    components.push({
      name: item.name,
      group: item.group,
      batch: item.batch,
      version: item.version,
      title: manifest.meta.title,
      subtitle: manifest.meta.subtitle,
      description: manifest.meta.description,
      cover: manifest.meta.cover,
      docUrl: manifest.docUrl,
      demosTotal: manifest.stats.demosTotal,
      demosVisible: manifest.stats.demosVisible,
    });
    demoTotal += manifest.stats.demosTotal;
    demoVisible += manifest.stats.demosVisible;
    fileTotal += manifest.stats.files;
  }

  const index = {
    source: {
      repo: REPO,
      docBase: DOC_BASE,
      commit,
      syncedAt,
      license: 'MIT',
    },
    stats: {
      components: components.length,
      demosTotal: demoTotal,
      demosVisible: demoVisible,
      files: fileTotal,
    },
    components,
  };
  writeFileSync(join(DEST_ROOT, 'index.json'), `${JSON.stringify(index, null, 2)}\n`);

  log(
    `sync ok commit=${commit.slice(0, 12)} components=${components.length} ` +
      `demos=${demoTotal} visible=${demoVisible} files=${fileTotal} ` +
      `names=[${components.map((c) => c.name).join(',')}]`,
  );
}

main();
