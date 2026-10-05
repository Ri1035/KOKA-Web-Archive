/* 从 assets/data.js 生成精简知识索引，供 AI 助手（Pages Function）做轻量 RAG。
 * 用法：node scripts/build_kb_index.js
 * 产物：functions/kb-index.js（ESM export const KB_INDEX = {...}）
 */
"use strict";
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const dataSrc = fs.readFileSync(path.join(ROOT, "assets", "data.js"), "utf8");

// 提取 window.KB_DATA = {...}; 里的对象
const m = dataSrc.match(/window\.KB_DATA\s*=\s*(\{[\s\S]*\})\s*;?\s*$/);
if (!m) { console.error("无法解析 data.js"); process.exit(1); }
const KB = eval("(" + m[1] + ")");

const flatArticles = [];
(function walk(n) {
  if (!n) return;
  if (n.content != null) flatArticles.push(n);
  (n.children || []).forEach(walk);
})(KB.sections && KB.sections.map(s => s.tree) && { children: KB.sections.map(s => s.tree) });

// 每个文章：标题 + 从 SHEET 占位反查表格术语（与 app.js demoArt 同逻辑）
const MAX_TERMS_PER_ARTICLE = 60;
const articles = flatArticles.map(a => {
  const terms = [];
  const seen = new Set();
  const re = /\{\{SHEET\|([^}]+)\}\}/g;
  let mm;
  while ((mm = re.exec(a.content || ""))) {
    const t = KB.tables && KB.tables[mm[1].trim()];
    if (t && t.rows) t.rows.forEach(r => {
      if (r && r[0] != null && String(r[0]).trim()) {
        const k = String(r[0]).trim();
        if (!seen.has(k) && terms.length < MAX_TERMS_PER_ARTICLE) { seen.add(k); terms.push(k); }
      }
    });
  }
  return { id: a.id, title: a.title || "", terms };
}).filter(a => a.title);

// 章节结构（组 -> 文章标题），供助手引导浏览
function groupShape(n) {
  return {
    title: n.title || "",
    kind: n.type || (n.children ? "group" : "article"),
    children: (n.children || []).map(groupShape).filter(x => x.title)
  };
}
const sections = (KB.sections || []).map(s => ({
  name: s.name,
  groups: (s.tree && s.tree.children || []).map(groupShape)
}));

const KB_INDEX = {
  title: KB.meta && KB.meta.title || "",
  articleCount: KB.meta && KB.meta.articleCount || articles.length,
  groupCount: KB.meta && KB.meta.groupCount || 0,
  sections,
  articles
};

const out = "/* 自动生成：node scripts/build_kb_index.js — 请勿手改 */\nexport const KB_INDEX = " + JSON.stringify(KB_INDEX) + ";\n";
fs.writeFileSync(path.join(ROOT, "functions", "kb-index.js"), out);
console.log("articles:", articles.length, "| bytes:", Buffer.byteLength(out));
