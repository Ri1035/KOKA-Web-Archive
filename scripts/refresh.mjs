#!/usr/bin/env node
/* ============================================================
   REFRESH · 一键全量同步（GitHub 仓库 → entries → detect → build）
   ------------------------------------------------------------
   流程：
     1. 读取 .env（GITHUB_TOKEN / CLOUDFLARE_API_TOKEN / CLOUDFLARE_ACCOUNT_ID）
     2. 拉取 GitHub 全部仓库（含私有，排除 fork 与展示站自身）
     3. 拉取 Cloudflare Pages 项目列表
     4. 与 data/entries.json 对比：
        - 新仓库自动追加（title=仓库名, desc=GitHub 描述, tags=topics/language）
        - 已有条目若缺 cfUrl，尝试按名称/前缀/homepage 匹配 CF Pages 补齐
     5. 依次执行 detect.mjs（探活生成 projects.json）与 build.mjs（版本数据）

   用法：node scripts/refresh.mjs
   ============================================================ */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { execSync } from "node:child_process";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const ENTRIES = join(ROOT, "data/entries.json");
const UA = "vibeshowcase-sync/1.0";

/* ---------- 加载 .env ---------- */
const envText = readFileSync(join(ROOT, ".env"), "utf8");
for (const line of envText.split("\n")) {
  const m = /^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.+?)\s*$/.exec(line);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
}
const GH_TOKEN = process.env.GITHUB_TOKEN;
const CF_TOKEN = process.env.CLOUDFLARE_API_TOKEN;
const CF_ACCOUNT = process.env.CLOUDFLARE_ACCOUNT_ID;
if (!GH_TOKEN) { console.error("缺少 GITHUB_TOKEN"); process.exit(1); }

const ghHeaders = { Authorization: `Bearer ${GH_TOKEN}`, "User-Agent": UA };
const SELF_REPO = "vibeshowcase"; // 展示站自身不收录

async function ghJson(url) {
  const res = await fetch(url, { headers: ghHeaders });
  const j = await res.json();
  if (!res.ok) throw new Error(`GitHub ${url} -> HTTP ${res.status}: ${j.message || ""}`);
  return j;
}

/* ---------- 拉取全部仓库（分页，含私有） ---------- */
async function fetchAllRepos() {
  const all = [];
  for (let page = 1; ; page++) {
    const j = await ghJson(`https://api.github.com/user/repos?per_page=100&page=${page}&type=all&sort=updated`);
    if (!Array.isArray(j)) throw new Error("GitHub 返回异常");
    all.push(...j);
    if (j.length < 100) break;
  }
  return all.filter((r) => !r.fork && r.name.toLowerCase() !== SELF_REPO);
}

/* ---------- 拉取 CF Pages 项目 ---------- */
async function fetchCfProjects() {
  if (!CF_TOKEN || !CF_ACCOUNT) return [];
  const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT}/pages/projects`, {
    headers: { Authorization: `Bearer ${CF_TOKEN}` },
  });
  const j = await res.json();
  if (!j.success) { console.warn("[cf] 读取 Pages 项目失败：", JSON.stringify(j.errors || [])); return []; }
  return (j.result || []).map((p) => ({
    name: p.name,
    url: p.subdomain ? `https://${p.subdomain}` : (p.domains && p.domains[0] ? `https://${p.domains[0]}` : ""),
  }));
}

/* ---------- CF 项目名 ↔ 仓库名 匹配 ---------- */
function matchCf(repoName, repoHomepage, cfProjects) {
  const name = repoName.toLowerCase();
  for (const c of cfProjects) {
    if (c.name.toLowerCase() === name) return c.url;
  }
  // 前缀匹配（videokit ↔ videokit-clone）
  for (const c of cfProjects) {
    const cn = c.name.toLowerCase();
    if (cn.length >= 5 && (name.startsWith(cn) || cn.startsWith(name))) return c.url;
  }
  // homepage 指向该 pages.dev 子域
  if (repoHomepage) {
    for (const c of cfProjects) {
      if (repoHomepage.includes(c.name.toLowerCase())) return c.url;
    }
  }
  return "";
}

/* ---------- 描述清洗（GitHub 乱码兜底） ---------- */
function cleanDesc(d) {
  if (!d) return "";
  return (d.match(/\?/g) || []).length > d.length * 0.3 ? "" : d.trim();
}

async function main() {
  console.log("== refresh 开始 ==");
  const [repos, cfProjects] = await Promise.all([fetchAllRepos(), fetchCfProjects()]);
  console.log(`[gh] ${repos.length} 个仓库（排除 fork 与 ${SELF_REPO}）`);
  console.log(`[cf] ${cfProjects.length} 个 Pages 项目`);

  const raw = existsSync(ENTRIES) ? JSON.parse(readFileSync(ENTRIES, "utf8")) : { projects: [] };
  const entries = raw.projects || [];
  const known = new Set(entries.map((e) => (e.ghUrl || "").replace(/\/$/, "").toLowerCase()));

  let added = 0, cfFilled = 0;
  for (const r of repos) {
    const ghUrl = r.html_url.replace(/\/$/, "");
    if (known.has(ghUrl.toLowerCase())) continue;
    const cfUrl = matchCf(r.name, r.homepage || "", cfProjects);
    entries.push({
      ghUrl,
      cfUrl,
      title: r.name,
      desc: cleanDesc(r.description),
      tags: (r.topics && r.topics.length ? r.topics.slice(0, 3) : (r.language ? [r.language] : [])).slice(0, 3),
    });
    added++;
    console.log(`[+] 新增: ${r.name}${cfUrl ? " -> " + cfUrl : " (无 CF 部署)"}`);
  }

  // 已有条目补 cfUrl
  for (const e of entries) {
    if (e.cfUrl) continue;
    const name = (e.ghUrl || "").split("/").pop() || "";
    const cfUrl = matchCf(name, e.homepage || e.cfUrl || "", cfProjects);
    if (cfUrl) { e.cfUrl = cfUrl; cfFilled++; console.log(`[~] ${e.title || name} 补充 cfUrl: ${cfUrl}`); }
  }

  writeFileSync(ENTRIES, JSON.stringify({ ...raw, projects: entries }, null, 2) + "\n", "utf8");
  console.log(`\nentries.json：共 ${entries.length} 条（新增 ${added}，补 cfUrl ${cfFilled}）`);

  // Gitee 同步（可选：.env 中提供 GITEE_TOKEN 才会执行）
  if (process.env.GITEE_TOKEN) {
    console.log("\n== gitee（同步 Gitee 公开项目） ==");
    execSync("node scripts/gitee.mjs", { cwd: ROOT, stdio: "inherit" });
  } else {
    console.log("\n[gitee] 未配置 GITEE_TOKEN，跳过 Gitee 同步。");
  }

  // 依次执行 detect + build + favicons
  console.log("\n== detect（探活生成 projects.json） ==");
  execSync("node scripts/detect.mjs", { cwd: ROOT, stdio: "inherit" });
  console.log("\n== build（生成 version.json） ==");
  execSync("node scripts/build.mjs", { cwd: ROOT, stdio: "inherit" });
  console.log("\n== favicons（站点图标静态化） ==");
  execSync("node scripts/favicons.mjs", { cwd: ROOT, stdio: "inherit" });
  console.log("\n== refresh 完成 ==");
  console.log("后续手动步骤：git add/commit/push → npx wrangler pages deploy . --project-name vibeshowcase");
}

main().catch((e) => { console.error(e); process.exit(1); });
