#!/usr/bin/env node
/**
 * gen-changelog.mjs — 由 src/core/version.js 生成 CHANGELOG.md
 *
 * 版本信息只在 src/core/version.js 维护一处，避免文档与代码不同步。
 * 用法： npm run changelog
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const mod = await import(pathToFileURL(join(root, 'src/core/version.js')).href);
const { VERSION, CHANGELOG } = mod;

const lines = [
  '# 更新记录',
  '',
  '> 本文件由 `npm run changelog` 从 `src/core/version.js` 自动生成，请勿手工编辑。',
  '> 版本号遵循 [语义化版本 SemVer](https://semver.org/lang/zh-CN/)：',
  '> MAJOR = 不兼容的框架/玩法改动；MINOR = 向后兼容的新玩法/新内容；PATCH = 修复与性能优化。',
  '',
  `当前版本：**${VERSION.semver}**（${VERSION.releasedAt}）· ${VERSION.codename}`,
  '',
  `${VERSION.summary}`,
  '',
];

for (const r of CHANGELOG) {
  lines.push(`## ${r.version} — ${r.date}`, '');
  for (const c of r.changes) lines.push(`- ${c}`);
  lines.push('');
}

writeFileSync(join(root, 'CHANGELOG.md'), lines.join('\n'), 'utf8');
console.log(`CHANGELOG.md 已生成（${CHANGELOG.length} 个版本，当前 ${VERSION.semver}）`);