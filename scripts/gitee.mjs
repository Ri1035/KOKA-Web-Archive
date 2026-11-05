#!/usr/bin/env node
/* ============================================================
   GITEE · 拉取 Gitee 账号的公开项目，合并进 data/entries.json
   ------------------------------------------------------------
   令牌只从环境变量读取，不写入任何文件：
     GITEE_TOKEN=xxx GITEE_USER=Ri1035 node scripts/gitee.mjs

   行为：
     - 调 GET /api/v5/users/{user}/repos 拉公开项目（串行、单次请求）
     - 覆盖 entries 中 source="gitee" 的旧条目，GitHub 条目保持不变
     - 只更新 entries.json，探活/生成 projects.json 交给 detect.mjs
   ============================================================ */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const ENTRIES = join(ROOT, "data/entries.json");

const TOKEN = process.env.GITEE_TOKEN;
const USER = process.env.GITEE_USER || "Ri1035";
const UA = "vibeshowcase-sync/1.0";

if (!TOKEN) {
  console.error("缺少 GITEE_TOKEN 环境变量（Gitee 私人令牌），已跳过 Gitee 同步。");
  process.exit(1);
}

const url = `https://gitee.com/api/v5/users/${encodeURIComponent(USER)}/repos?type=all&sort=updated&per_page=100&access_token=${encodeURIComponent(TOKEN)}`;
const res = await fetch(url, { headers: { "User-Agent": UA } });
if (!res.ok) {
  console.error(`Gitee 接口 HTTP ${res.status}：${(await res.text()).slice(0, 200)}`);
  process.exit(1);
}
const repos = await res.json();
if (!Array.isArray(repos)) {
  console.error("Gitee 返回结构异常，已中止。");
  process.exit(1);
}

const items = repos
  .filter((r) => !r.private)
  .map((r) => ({
    ghUrl: (r.html_url || "").replace(/\.git$/, ""),
    cfUrl: "",
    title: r.name,
    desc: r.description || "",
    tags: (r.topics && r.topics.length ? r.topics : (r.language ? [r.language] : [])).slice(0, 3),
    source: "gitee",
    private: false,
    updatedAt: r.updated_at || "",
  }));

const raw = existsSync(ENTRIES) ? JSON.parse(readFileSync(ENTRIES, "utf8")) : { projects: [] };
const kept = (raw.projects || []).filter((e) => (e.source || "github") !== "gitee");
writeFileSync(ENTRIES, JSON.stringify({ ...raw, projects: [...kept, ...items] }, null, 2) + "\n", "utf8");

console.log(`gitee: ${items.length} 个公开项目已写入 entries.json（GitHub 条目 ${kept.length} 条保留）`);
console.log("下一步：node scripts/detect.mjs 生成 data/projects.json");
