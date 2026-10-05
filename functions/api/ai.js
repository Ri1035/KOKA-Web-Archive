/* AI 助手 API — Cloudflare Pages Function + Workers AI
 * POST /api/ai  { prompt, history?, articleId? } -> { reply }
 */
import { KB_INDEX } from "../kb-index.js";

const MODEL = "@cf/zai-org/glm-4.7-flash";
const MAX_PROMPT = 2000;
const MAX_HISTORY = 10;
const MAX_ANSWER = 1500; // GLM 含推理 token，预算放宽

function json(data, status) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: { "content-type": "application/json; charset=utf-8" }
  });
}

function pickArticle(id) {
  if (!id) return null;
  const arts = KB_INDEX.articles || [];
  for (let i = 0; i < arts.length; i++) if (arts[i].id === id) return arts[i];
  return null;
}

function buildSystem(articleId) {
  const lines = [];
  lines.push("你是「" + (KB_INDEX.title || "Vibe Coding 知识库") + "」的内置 AI 助手。");
  lines.push("站点共 " + KB_INDEX.articleCount + " 篇文章，分为两大部分：Vibe Coding 词典（网页动效·前端交互·视觉设计术语话术）与 Vibe Coding 项目实战（从 0 到 1 教程与完整项目）。");
  lines.push("回答要求：");
  lines.push("1. 用简体中文，简洁、准确、口语化，先给结论再给要点。");
  lines.push("2. 术语类问题直接给出该术语在交互/动效语境下的含义、关键实现思路或话术模板，必要时给一小段可直接复制给 AI 的中文提示词示例。");
  lines.push("3. 涉及本站内容时，优先引用下列文章/术语；你无法确定的内容请明确说明，不要编造。");
  lines.push("4. 代码/样式示例保持简短（5–15 行），用 Markdown 代码块。");

  const art = pickArticle(articleId);
  if (art) {
    lines.push("");
    lines.push("【用户正在阅读】《" + art.title + "》，本文涉及的术语：");
    lines.push((art.terms && art.terms.length ? art.terms : ["（无表格术语）"]).join("、"));
  }

  lines.push("");
  lines.push("【站点文章目录】");
  (KB_INDEX.sections || []).forEach(s => {
    lines.push("· " + (s.name || ""));
    const walk = (g, d) => {
      if (!g || !g.children) return;
      g.children.forEach(c => {
        if (c.kind === "article") lines.push("  " + "  ".repeat(d) + "- " + c.title);
        else { lines.push("  " + "  ".repeat(d) + "▸ " + c.title); walk(c, d + 1); }
      });
    };
    (s.groups || []).forEach(g => { lines.push("  ▸ " + g.title); walk(g, 1); });
  });

  if (lines.join("\n").length > 12000) {
    return lines.slice(0, 30).join("\n") + "\n…（目录过长已截断）";
  }
  return lines.join("\n");
}

function validHistoryItem(h) {
  return h && (h.role === "user" || h.role === "assistant") &&
    typeof h.content === "string" && h.content.trim() &&
    h.content.length <= 4000;
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!env || !env.AI) return json({ error: "AI 服务未启用（缺少 Workers AI binding）" }, 503);

  let body;
  try { body = await request.json(); }
  catch { return json({ error: "请求格式错误" }, 400); }

  const prompt = String(body.prompt || "").trim();
  if (!prompt) return json({ error: "请输入问题" }, 400);
  if (prompt.length > MAX_PROMPT) return json({ error: "问题过长，请精简到 2000 字以内" }, 400);

  const history = Array.isArray(body.history) ? body.history.filter(validHistoryItem).slice(-MAX_HISTORY) : [];
  const articleId = typeof body.articleId === "string" ? body.articleId : "";

  const messages = [
    { role: "system", content: buildSystem(articleId) },
    ...history.map(h => ({ role: h.role, content: h.content })),
    { role: "user", content: prompt }
  ];

  try {
    const out = await env.AI.run(MODEL, { messages, max_tokens: MAX_ANSWER });
    // 兼容 chat.completion（choices[0].message.content）与旧 response 字段
    let reply = "";
    if (out && out.choices && out.choices[0] && out.choices[0].message) reply = out.choices[0].message.content;
    if (!reply && out && out.response) reply = out.response;
    if (!reply || !String(reply).trim()) reply = "抱歉，我没有得到有效回答，请换个问法再试。";
    return json({ reply: String(reply) });
  } catch (e) {
    const msg = (e && e.message) || "未知错误";
    if (/429|limit|quota|insufficient/i.test(msg)) return json({ error: "AI 服务额度不足或繁忙，请稍后再试" }, 429);
    if (/permission|auth|not found|model/i.test(msg)) return json({ error: "AI 服务配置异常：" + msg.slice(0, 120) }, 500);
    return json({ error: "AI 服务暂不可用，请稍后重试" }, 500);
  }
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: { "access-control-allow-origin": "*", "access-control-allow-methods": "POST, OPTIONS", "access-control-allow-headers": "content-type" }
  });
}
