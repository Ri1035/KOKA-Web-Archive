/* AI 助手 API — Cloudflare Pages Function + Workers AI
 * POST /api/ai  { prompt, history?, articleId? } -> SSE 流式回复（含 error 时 JSON）
 */
import { KB_INDEX } from "../kb-index.js";

const MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
const MAX_PROMPT = 2000;
const MAX_HISTORY = 10;
const MAX_ANSWER = 500; // 非推理模型，500 token 足够简洁回答

function json(data, status) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: { "content-type": "application/json; charset=utf-8", "access-control-allow-origin": "*" }
  });
}

function pickArticle(id) {
  if (!id) return null;
  const arts = KB_INDEX.articles || [];
  for (let i = 0; i < arts.length; i++) if (arts[i].id === id) return arts[i];
  return null;
}

/* 轻量上下文：只注入当前文章与相关术语，不注入整站目录，避免模型复读目录 */
function buildSystem(articleId) {
  const lines = [];
  lines.push("你是「" + (KB_INDEX.title || "Vibe Coding 知识库") + "」的内置 AI 助手，专精 Vibe Coding、前端动效、交互设计与 AI 编程。");
  lines.push("回答规则：");
  lines.push("1. 用简体中文直接回答，先说结论，再给要点；不绕弯、不客套、不重复问题。");
  lines.push("2. 默认控制在 100–300 字；用户要求详细或给出示例时再展开。");
  lines.push("3. 术语问题：给出含义 + 一句可直接复制给 AI 的提示词话术即可，代码示例保持 5–15 行。");
  lines.push("4. 知识库没有的内容，明确说「知识库暂未收录」，再给通用建议；绝不编造。");
  lines.push("5. 不要罗列与本问题无关的知识库目录或章节名。");

  const art = pickArticle(articleId);
  if (art) {
    lines.push("");
    lines.push("【用户正在阅读】《" + art.title + "》");
    if (art.terms && art.terms.length) lines.push("【本文术语】" + art.terms.slice(0, 14).join("、"));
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
    const out = await env.AI.run(MODEL, { messages, max_tokens: MAX_ANSWER, stream: true });
    // out 为 SSE ReadableStream；透传给前端（可能不是真 SSE，也透传，前端按 data: 行解析）
    return new Response(out, {
      status: 200,
      headers: {
        "content-type": "text/event-stream; charset=utf-8",
        "cache-control": "no-cache",
        "access-control-allow-origin": "*"
      }
    });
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
