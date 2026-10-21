#!/usr/bin/env node
/* ============================================================
   FAVICONS · 抓取各站点真实图标 → 存为站内静态资源
   ------------------------------------------------------------
   读取 data/projects.json 中已部署条目（有 preview/cfUrl）：
     1. 抓站点首页 HTML，解析 <link rel="*icon*"> 的 href
        （优先 SVG，其次 PNG，再次 shortcut icon）
     2. 失败则回退 /favicon.ico，再回退 Google s2 服务
     3. 保存到 assets/icons/<仓库名>.<ext>
     4. 生成 assets/icons/manifest.json（仓库名 → 图标路径）
   前端卡片优先用真实图标，加载失败回退通用 SVG 图标。

   用法：
     node scripts/favicons.mjs           # 增量（已有图标跳过）
     node scripts/favicons.mjs --force   # 全部重新抓取
   ============================================================ */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const ICON_DIR = join(ROOT, "assets/icons");
const MANIFEST = join(ICON_DIR, "manifest.json");
const PROJECTS = join(ROOT, "data/projects.json");
const TIMEOUT_MS = 8000;
const FORCE = process.argv.includes("--force");

function repoName(p) {
  const m = /github\.com\/[^/]+\/([^/]+?)(\.git)?$/.exec(p.repo || p.gh_url || "");
  return m ? m[1] : "";
}

async function fetchRes(url, as = "buffer") {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      signal: c.signal,
      redirect: "follow",
      headers: { "User-Agent": "vibeshowcase-icons/1.0", Accept: "*/*" },
    });
    if (!res.ok) return null;
    return as === "text" ? { res, body: await res.text() } : { res, body: Buffer.from(await res.arrayBuffer()) };
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

/* 从 HTML 中解析图标候选（按优先级排序） */
function parseIconLinks(html, base) {
  const out = [];
  const linkRe = /<link[^>]*rel=["'][^"']*icon[^"']*["'][^>]*>/gi;
  for (const tag of html.match(linkRe) || []) {
    const href = /href=["']([^"']+)["']/i.exec(tag)?.[1];
    if (!href || href.startsWith("data:")) continue;
    const rel = /rel=["']([^"']+)["']/i.exec(tag)?.[1] || "";
    const sizes = /sizes=["']([^"']+)["']/i.exec(tag)?.[1] || "";
    let abs;
    try { abs = new URL(href, base).href; } catch { continue; }
    const isSvg = /\.svg(\?|$)/i.test(abs) || /image\/svg/i.test(tag);
    const px = parseInt(sizes, 10) || (/apple-touch/i.test(rel) ? 180 : 32);
    out.push({ url: abs, score: (isSvg ? 300 : px) + (/shortcut/i.test(rel) ? -50 : 0) });
  }
  // 官方约定路径兜底
  try {
    const fav = new URL("/favicon.ico", base).href;
    if (!out.some((o) => o.url === fav)) out.push({ url: fav, score: 10 });
  } catch { /* ignore */ }
  return out.sort((a, b) => b.score - a.score);
}

/* 魔数嗅探：确认是真图片而非 HTML 错误页 */
function sniff(buf) {
  if (!buf || buf.length < 8) return null;
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return "png";
  if (buf[0] === 0x00 && buf[1] === 0x00 && buf[2] === 0x01 && buf[3] === 0x00) return "ico";
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  const s = buf.slice(0, 300).toString("latin1");
  if (s.startsWith("GIF8")) return "gif";
  if (s.startsWith("RIFF") && s.slice(8, 12) === "WEBP") return "webp";
  if (/<svg[\s>]/i.test(s) || s.startsWith("<?xml")) return "svg";
  return null; // 含 HTML 等非图片内容
}

async function grabIcon(siteUrl) {
  // 1) 首页 HTML 解析
  const page = await fetchRes(siteUrl, "text");
  if (page) {
    for (const cand of parseIconLinks(page.body, page.res.url || siteUrl)) {
      const dl = await fetchRes(cand.url);
      if (!dl || dl.body.length < 100) continue;
      const kind = sniff(dl.body);
      if (!kind) continue; // HTML 伪装或未知格式，跳过
      return { body: dl.body, kind, url: cand.url };
    }
  }
  // 2) Google s2 兜底
  try {
    const host = new URL(siteUrl).host;
    const dl = await fetchRes(`https://www.google.com/s2/favicons?domain=${host}&sz=128`);
    if (dl && dl.body.length > 100) {
      const kind = sniff(dl.body);
      if (kind) return { body: dl.body, kind, url: "google-s2" };
    }
  } catch { /* ignore */ }
  return null;
}

/* 最终兜底：KOKA 糖果色首字头像（保证每个已部署站点都有图标） */
function letterAvatar(name, title) {
  const palette = ["#ffb3c6", "#a8e6cf", "#d5c6f5", "#ffef9e", "#ffccb3", "#b3e0ff", "#f78fb0", "#8fd8c0"];
  const h = [...name].reduce((a, c) => a + c.charCodeAt(0), 0);
  const bg = palette[h % palette.length];
  const src = ((title || name).trim() || name).charAt(0).toUpperCase();
  const letter = src.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${bg}"/><text x="32" y="45" font-size="32" font-family="system-ui,-apple-system,'PingFang SC','Microsoft YaHei',sans-serif" font-weight="700" text-anchor="middle" fill="#5a3a2c">${letter}</text></svg>`;
}

async function main() {
  if (!existsSync(PROJECTS)) { console.error("未找到 data/projects.json，请先运行 detect"); process.exit(1); }
  const { projects } = JSON.parse(readFileSync(PROJECTS, "utf8"));
  mkdirSync(ICON_DIR, { recursive: true });
  const manifest = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, "utf8")) : {};

  let ok = 0, skip = 0, fail = 0;
  for (const p of projects) {
    if (p.status !== "deployed") continue;
    const name = repoName(p);
    if (!name) continue;
    const site = p.preview || p.cfUrl || p.homepage;
    if (!site) continue;
    if (!FORCE) {
      const existing = Object.keys(manifest).find((k) => k === name);
      if (existing && existsSync(join(ROOT, manifest[existing]))) { skip++; continue; }
    }
    let got = await grabIcon(site);
    if (got) {
      const file = `assets/icons/${name}.${got.kind}`;
      writeFileSync(join(ROOT, file), got.body);
      manifest[name] = file;
      ok++;
      console.log(`[+] ${name}: ${file} (${Math.round(got.body.length / 1024)}KB)`);
    } else {
      // 真实图标不可得 → 生成糖果色首字头像
      const file = `assets/icons/${name}.svg`;
      writeFileSync(join(ROOT, file), letterAvatar(name, p.title), "utf8");
      manifest[name] = file;
      ok++;
      console.log(`[~] ${name}: ${file}（生成首字头像）`);
    }
  }

  writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + "\n", "utf8");
  console.log(`\nmanifest.json：${Object.keys(manifest).length} 个图标（本次抓取 ${ok}，跳过 ${skip}，失败 ${fail}）`);
}

main().catch((e) => { console.error(e); process.exit(1); });
