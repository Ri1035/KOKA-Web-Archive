#!/usr/bin/env node
/**
 * 官方源码同步脚本
 * 从 vendor/_antd-src（ant-design 仓库 sparse checkout）同步 Button 组件
 * 中文文档与全部 demo 源码到 src/antd-source，并生成 manifest 与同步日志。
 *
 * 用法：npm run sync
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
const SRC = join(ROOT, 'vendor', '_antd-src');
const BUTTON_DIR = join(SRC, 'components', 'button');
const DEST = join(ROOT, 'src', 'antd-source');
const LOG_FILE = join(ROOT, 'logs', 'sync.log');

const REPO = 'https://github.com/ant-design/ant-design';
const DOC_URL = 'https://ant.design/components/button-cn';

function sha256(file) {
  return createHash('sha256').update(readFileSync(file)).digest('hex');
}

function nowIso() {
  return new Date().toISOString();
}

function log(line) {
  const entry = `[${new Date().toISOString()}] ${line}`;
  console.log(entry);
  appendFileSync(LOG_FILE, `${entry}\n`);
}

function extractZhDesc(mdPath) {
  if (!existsSync(mdPath)) return '';
  const raw = readFileSync(mdPath, 'utf8');
  const zh = raw.match(/##\s*zh-CN\s*([\s\S]*?)(?=\n##\s|$)/);
  return (zh ? zh[1] : raw).trim();
}

function main() {
  if (!existsSync(BUTTON_DIR)) {
    throw new Error(`未找到 ${BUTTON_DIR}，请先执行 sparse checkout 拉取官方仓库`);
  }
  mkdirSync(dirname(LOG_FILE), { recursive: true });

  const commit = execSync('git rev-parse HEAD', { cwd: SRC }).toString().trim();
  const syncedAt = nowIso();

  // 重置目标目录，保证与官方源码一致
  rmSync(DEST, { recursive: true, force: true });
  mkdirSync(join(DEST, 'demo'), { recursive: true });
  mkdirSync(join(DEST, 'docs'), { recursive: true });

  const files = {};
  function copy(srcAbs, destRel) {
    const destAbs = join(DEST, destRel);
    mkdirSync(dirname(destAbs), { recursive: true });
    cpSync(srcAbs, destAbs);
    files[destRel] = sha256(srcAbs);
  }

  // 中文文档与 LICENSE（MIT 合规：保留许可声明）
  copy(join(BUTTON_DIR, 'index.zh-CN.md'), join('docs', 'index.zh-CN.md'));
  copy(join(SRC, 'LICENSE'), 'LICENSE');

  // 全部 demo 源码与说明（含 debug demo，源码全量收录，渲染与否由 manifest 决定）
  const demoSrcDir = join(BUTTON_DIR, 'demo');
  for (const name of readdirSync(demoSrcDir)) {
    if (/\.(tsx|md)$/.test(name)) {
      copy(join(demoSrcDir, name), join('demo', name));
    }
  }

  // 解析文档中的 demo 展示顺序、标题、版本与显隐
  const docRaw = readFileSync(join(BUTTON_DIR, 'index.zh-CN.md'), 'utf8');
  const codeTag =
    /<code\s+src="\.\/demo\/([^"]+?)"([^>]*)>([\s\S]*?)<\/code>/g;
  const demos = [];
  let m;
  while ((m = codeTag.exec(docRaw)) !== null) {
    const rawFile = m[1];
    const attrs = m[2] || '';
    const file = rawFile.endsWith('.tsx') ? rawFile : `${rawFile}.tsx`;
    const id = file.replace(/\.tsx$/, '');
    const versionMatch = attrs.match(/version="([^"]+)"/);
    const debug = /\bdebug\b/.test(attrs);
    const simplify = /\bsimplify\b/.test(attrs);
    const mdPath = join(demoSrcDir, `${id}.md`);
    demos.push({
      id,
      file: `demo/${file}`,
      title: (m[3] || '').trim(),
      version: versionMatch ? versionMatch[1] : null,
      debug,
      simplify,
      rendered: !debug,
      description: extractZhDesc(mdPath),
    });
  }

  const manifest = {
    source: {
      repo: REPO,
      docUrl: DOC_URL,
      path: 'components/button',
      commit,
      syncedAt,
      license: 'MIT',
    },
    stats: {
      demosTotal: demos.length,
      demosRendered: demos.filter((d) => d.rendered && !d.simplify).length,
      demosDebug: demos.filter((d) => d.debug).length,
      files: Object.keys(files).length,
    },
    demos,
    files,
  };
  writeFileSync(
    join(DEST, 'manifest.json'),
    `${JSON.stringify(manifest, null, 2)}\n`,
  );

  log(
    `sync ok commit=${commit.slice(0, 12)} files=${manifest.stats.files} ` +
      `demos=${manifest.stats.demosTotal} rendered=${manifest.stats.demosRendered} ` +
      `debug=${manifest.stats.demosDebug}`,
  );
}

main();
