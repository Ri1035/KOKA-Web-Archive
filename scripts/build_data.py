#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把飞书文档 markdown + sheet csv 构建成网站用 data.json"""
import csv, glob, html, io, json, os, re

BASE = os.path.dirname(os.path.abspath(__file__))
DOCS = os.path.join(BASE, "docs")
SHEETS = os.path.join(BASE, "sheets")

img_map = json.load(open(os.path.join(BASE, "image_map.json")))

# ---------- 流程/架构图：用 Mermaid 在网页内重绘（原图移除） ----------
MERMAID = {
    # 合同审核：多 Agent 流水线
    "OMo1bPbY1olFMixZ9xWcgXQpnyb": """flowchart TD
  A["合同输入（文本 / 文件）"] --> B["Document Agent<br/>结构解析：OCR、章节拆分、条款结构化"]
  B --> C["Clause Agent<br/>条款拆解：类型 / 实体 / 上下文关系"]
  C --> D["Risk Agent<br/>风险判断：行业规则、企业规则、风险等级"]
  C --> E["Benchmark Agent<br/>标准对比：标准模板、历史合同、行业常见条款"]
  D --> F["Report Agent<br/>输出报告：风险清单、解释、修改建议"]
  E --> F""",
    # 订餐 PRD：正常下单流程
    "SUxfbHkDQoy8tqx7r6NcoV04nYb": """flowchart LR
  A["首页查看午餐菜单"] --> B["选择菜品"] --> C["加入购物车"] --> D["提交订单"] --> E["支付成功"] --> F["商家接单"] --> G["备餐 / 出餐"] --> H["配送中或待自取"] --> I["订单完成"]""",
    # 订餐 PRD：取消退款分支
    "CuBTbqPCAofRuxxedgmcH2Rln4f": """flowchart TD
  S["用户发起取消"] --> D{"当前状态"}
  D -->|待支付| A1["直接关闭订单"]
  D -->|已支付待接单| A2["自动取消并退款"]
  A2 --> R["退款完成"]
  D -->|已出餐| A3["默认不允许线上取消"]
  D -->|已接单备餐中| A4["进入审核"]
  A4 --> Q{"商家同意？"}
  Q -->|是| R
  Q -->|否| A5["取消失败并提示"]""",
    # 订餐产品方案：核心业务流程
    "YCqFb1DazoqdVsxX0uJc6R2on9c": """flowchart LR
  A["进入首页"] --> B["选择午餐餐次"] --> C["浏览菜单"] --> D2["选择菜品和规格"] --> E["加入购物车"] --> F["提交订单"] --> G["支付"] --> P{"支付成功？"}
  P -->|否| X["支付失败"]
  P -->|是| H["商家接单"] --> I["备餐 / 出餐"] --> W{"履约方式"}
  W -->|配送| J["配送中"] --> K["完成订单"]
  W -->|自取| L["待自取"] --> K""",
    # 订餐产品方案：异常流程
    "YomgbRqEDo1hG0xgesUcBhUinSh": """flowchart TD
  S["提交订单"] --> D{"校验是否异常"}
  D -->|库存不足| E1["提示库存不足并刷新库存"]
  D -->|菜品售罄| E2["标记售罄并阻止下单"]
  D -->|超过截单时间| E3["禁止下单并提示下个餐次"]
  D -->|支付失败| E4["保留订单待支付"]
  D -->|商家拒单| E5["订单关闭并发起退款"]
  D -->|用户取消| E6["按节点判断是否允许取消"]
  D -->|退款失败| E7["进入人工处理队列"]""",
    # 订餐产品方案：三端信息架构
    "RwEhbpvvaoHC4axHLvLcrF18npg": """flowchart TD
  R["订餐系统"] --> A["员工端"]
  R --> B["商家端"]
  R --> C["管理后台"]
  A --> A1["首页 / 菜单"]
  A --> A2["菜品详情"]
  A --> A3["购物车"]
  A --> A4["提交订单"]
  A --> A5["支付结果"]
  A --> A6["订单列表"]
  A --> A7["订单详情"]
  B --> B1["新订单"]
  B --> B2["备餐管理"]
  B --> B3["退款处理"]
  B --> B4["菜单库存"]
  C --> C1["餐次配置"]
  C --> C2["菜单配置"]
  C --> C3["订单查询"]""",
    # 智能校园：本体自动构建五阶段
    "NiRJbUDzjo6wFux4G5Ec99Kxnib": """flowchart TD
  SRC["数据源：DDL / Text / Query"] --> S1["Stage 1 数据准备<br/>质量评分 → DDL 补全 → ID Mapping → 文档解析 → 空值过滤"]
  S1 --> S2["Stage 2 概念抽取<br/>RDB 路径抽取 + 文本路径抽取 → 四步概念合并 → 粒度决策"]
  S2 --> S3["Stage 3 概念层次构建<br/>Hearst Pattern + LLM 归纳 → 关系类型区分 → 环检测消环"]
  S3 --> S4["Stage 4 关系 / 属性构建<br/>三元组抽取 → 属性 vs 关系决策 → 外键过滤 → M:N 再化 → 归一化"]
  S4 --> S5["Stage 5 公理 / 规则层<br/>domain / range 推断 → LLM 公理生成 → NL2SWRL → 风险分级 → 一致性检查"]
  S5 --> OUT["Ontology JSON 输出"]""",
    # AI Agent：核心循环
    "L5u5b5tWkoheYqx4gcPcvo0Tnte": """flowchart TD
  U["1. 用户输入"] --> T["2. LLM 思考"]
  T --> D{"3. LLM 决策：回复或调用工具"}
  D -->|直接回复| R["回复用户"]
  D -->|需要工具| E["4. 执行工具：搜索 / 计算器 / API 调用"]
  E --> G["获取结果"]
  G --> F["5. 结果回传给 LLM"]
  F --> T""",
}

# ---------- 工具：代码块保护 ----------
def protect_code(text):
    store = []
    def _sub(m):
        store.append(m.group(0))
        return f"\x00CODE{len(store)-1}\x00"
    # 围栏代码块
    text = re.sub(r'```[\s\S]*?```', _sub, text)
    # 行内代码
    text = re.sub(r'`[^`\n]+`', _sub, text)
    return text, store

def restore_code(text, store):
    def _sub(m):
        return store[int(m.group(1))]
    return re.sub(r'\x00CODE(\d+)\x00', _sub, text)

# ---------- 广告清洗（仅第一章） ----------
def clean_ch1_ads(c):
    i = c.find("### 什么是Oinone")
    j = c.find("### FAQ")
    k = c.find("### 结尾引用块")
    if i == -1 or j == -1:
        return c
    head = c[:i]
    faq = c[j:k] if k != -1 else c[j:]
    # 删除 FAQ 中含 Oinone 的编号条目
    kept = []
    for line in faq.splitlines():
        m = re.match(r'^\s*(\d+)\)\s*(.*)$', line)
        if m and "oinone" in m.group(2).lower():
            continue
        kept.append(line)
    faq_lines = [l for l in kept]
    # 重编号
    n = 0
    out = []
    for line in faq_lines:
        m = re.match(r'^(\s*)(\d+)\)(.*)$', line)
        if m:
            n += 1
            out.append(f"{n}){m.group(3)}")
        else:
            out.append(line)
    tail = "\n".join(out).rstrip() + "\n"
    return head.rstrip() + "\n\n" + tail

# ---------- 广告清洗：FDE 绿皮书跨项目推广段（合同审核篇文末） ----------
def clean_fde(c):
    i = c.find("**二、FDE教程")
    if i != -1:
        c = c[:i].rstrip()
    return c

# ---------- 删除 B 站视频上方的标题行 ----------
def clean_video_title(c):
    return re.sub(r'(?m)^[ \t]*【【Vibe Coding】[^\n]*教程】[ \t]*\n?', '', c)

# ---------- 标签转换 ----------
def conv_tags(c):
    # 1) 删除同步块引用（外部公共页头 + 广告）
    c = re.sub(r'<synced_reference[^>]*>.*?</synced_reference>', '', c, flags=re.S)
    c = re.sub(r'<synced_reference[^>]*/?>', '', c)
    # 2) 删除子页面列表（网站用自有导航树）
    c = re.sub(r'<sub-page-list[^>]*>.*?</sub-page-list>', '', c, flags=re.S)
    c = re.sub(r'<sub-page\b[^>]*/?>', '', c)
    # 3) 嵌入块
    def embed_sub(m):
        tag = m.group(0)
        hm = re.search(r'href="([^"]+)"', tag)
        href = html.unescape(hm.group(1)) if hm else ""
        if "player.bilibili.com" in href:
            return ""  # B 站视频整段删除（标题行在 clean_video_title 中一并清理）
        if "figma.com" in href:
            return f"\n\n{{{{EMBED|Figma 设计稿|{href}}}}}\n\n"
        if "19547452220" in href or href.startswith("http"):
            if "wxs.qq.com" in href or "base_tmpl" in href:
                return ""
            return f"\n\n{{{{LINK|在线演示|{href}}}}}\n\n"
        return ""
    c = re.sub(r'<readonly-block[^>]*>(?:.*?</readonly-block>)?', embed_sub, c, flags=re.S)
    # 4) callout
    c = re.sub(r'<callout(?:\s+emoji="([^"]*)")?\s*>',
               lambda m: '\n\n{{CALLOUT|' + (m.group(1) or '💡') + '}}\n', c)
    c = re.sub(r'</callout>', '\n{{/CALLOUT}}\n\n', c)
    # 5) grid / column
    c = re.sub(r'<grid\s*>', '\n\n{{COLUMNS}}\n', c)
    c = re.sub(r'</grid\s*>', '{{/COLUMNS}}\n\n', c)
    def col_open(m):
        w = re.search(r'width-ratio="([0-9.]+)"', m.group(0))
        return '{{COL|' + (w.group(1) if w else '0.5') + '}}\n'
    c = re.sub(r'<column[^>]*>', col_open, c)
    c = re.sub(r'</column\s*>', '\n{{/COL}}\n', c)
    # 6) cite 文档引用
    def cite_sub(m):
        t = re.search(r'title="([^"]*)"', m.group(0))
        return ('（相关文档：' + t.group(1) + '）') if t else ''
    c = re.sub(r'<cite\b[^>]*/?>', cite_sub, c)
    # 7) 内嵌表格
    c = re.sub(r'<sheet sheet-id="([^"]+)" token="([^"]+)"[^>]*>(?:.*?</sheet>)?',
               lambda m: '\n\n{{SHEET|%s__%s}}\n\n' % (m.group(2), m.group(1)), c, flags=re.S)
    # 8) 标题
    for n in range(6, 0, -1):
        c = re.sub(r'<%s[^>]*>' % ("h%d" % n), '\n\n' + '#' * n + ' ', c)
        c = re.sub(r'</%s>' % ("h%d" % n), '\n\n', c)
    # 9) 常见 inline / block 标签
    c = re.sub(r'<title[^>]*>.*?</title>', '', c, flags=re.S)
    c = re.sub(r'</?p[^>]*>', '\n\n', c)
    c = re.sub(r'<blockquote[^>]*>', '\n\n> ', c)
    c = re.sub(r'</blockquote>', '\n\n', c)
    c = re.sub(r'<li[^>]*>', '\n- ', c)
    c = re.sub(r'</li>', '\n', c)
    c = re.sub(r'</?[ou]l[^>]*>', '\n', c)
    c = re.sub(r'<a[^>]*href="([^"]+)"[^>]*>(.*?)</a>',
               lambda m: '[' + re.sub(r'\s+', ' ', m.group(2)).strip() + '](' + html.unescape(m.group(1)) + ')',
               c, flags=re.S)
    c = re.sub(r'</?(?:strong|b)>', '**', c)
    c = re.sub(r'</?(?:em|i)>', '*', c)
    c = re.sub(r'<code[^>]*>', '`', c)
    c = re.sub(r'</code>', '`', c)
    c = re.sub(r'<br\s*/?>', '\n', c)
    c = re.sub(r'<hr\s*/?>', '\n\n---\n\n', c)
    # 删除飞书 mermaid 图自带的 GitHub viewscreen 渲染跳转链接（图已改为网页内 Mermaid）
    c = re.sub(r'\[[^\]]*\]\(https://viewscreen\.githubusercontent\.com[^)]*\)', '', c)
    c = re.sub(r'<img[^>]*>', '', c)  # 仅清理漏网的 XML img（markdown 图片已含全部图）
    # 10) 残留未知单标签（不动代码块内，已在调用前保护）
    c = re.sub(r'</?[a-zA-Z][a-zA-Z0-9\-]*(?:\s[^>]*?)?/?>', '', c)
    return c

# ---------- 图片处理：流程图重绘为 Mermaid，其余原图全部移除 ----------
def conv_images(c):
    def _sub(m):
        alt, url = m.group(1), m.group(2)
        tk = re.search(r'feishu\.cn/file/([A-Za-z0-9]+)', url)
        if tk:
            tok = tk.group(1)
            if tok in MERMAID:
                return '\n\n{{MERMAID|%s}}\n\n' % MERMAID[tok].strip()
            return ''  # 其余截图/配图一律移除，节省版面并去除图内作者账号、AI 水印
        return m.group(0)
    return re.sub(r'!\[([^\]]*)\]\((https?://[^)]+)\)', _sub, c)

def normalize(c):
    c = html.unescape_noop if False else c
    # 合并 3+ 换行/空行
    c = re.sub(r'[ \t]+\n', '\n', c)
    c = re.sub(r'\n{3,}', '\n\n', c)
    return c.strip()

def transform(tok, c):
    if tok == "BJZ5dSTjQoJjTAxF6MucxbDGnzb":
        c = clean_ch1_ads(c)
    c = clean_fde(c)
    c = clean_video_title(c)
    c, store = protect_code(c)
    c = conv_tags(c)
    c = restore_code(c, store)      # 标签转换不动代码块
    c = conv_images(c)              # 图片链接在代码块外，安全
    return normalize(c)

# ---------- 表格 CSV ----------
tables = {}
for fp in glob.glob(os.path.join(SHEETS, "*.json")):
    key = os.path.basename(fp)[:-5]
    d = json.load(open(fp))
    raw = d["data"].get("csv", "") or ""
    rows = [r for r in csv.reader(io.StringIO(raw)) if any(x.strip() for x in r)]
    if not rows:
        continue
    headers = rows[0]
    body = rows[1:]
    tables[key] = {"headers": headers, "rows": body}

# ---------- 目录树 ----------
import csv as _csv
manifest = []
with open(os.path.join(BASE, "manifest.tsv")) as f:
    for r in _csv.DictReader(f, delimiter="\t"):
        manifest.append(r)

# parent 映射
parent_map = {}
# projects
order1 = [r for r in manifest if r["section"] == "projects" and r["level"] == "1"]
for idx, r in enumerate(order1):
    t = r["obj_token"]
    if t == "UpQwdPnkoo9riox1hNLcV5ewnqf":
        kids = ["GM2jd2PlGo27Z0x4WshctePgnv1","Y1lIdaAHYoPTfvxu1Uscdz1Pnr8","HLPjdgYGhoyJyzxb9QvcbfLqn2e",
                "MizCdWvaGoIJIRx46QncDhspncf","IlG9dtVZ2oLgQqxvFqMc35M7n7b","T7vSd86AJo4SctxSA2qcyM1en1b",
                "FwtFda0L1oseSdxWyJJcEsADnqc"]
        for k in kids: parent_map[k] = t
    elif t == "V0mmdFj8ko7VGnxSHzOc6YiZnC5":
        for k in ["QLEFdB73Rofk38xuTIMcDZrXn8N","Q7CcdNLAdow82OxFoZZclnFInGg","H29WdzIZaofnWBxdaomcDeRnnqg"]:
            parent_map[k] = t
# dict
parent_map["J67Gdb8enobAHMxGpsuc5h0ynZg"] = "JYzQdxC4Kod913xJYjecdfA6nOf"
parent_map["F9L9dpijZo7vAixsjGycxJ68ngc"] = "JYzQdxC4Kod913xJYjecdfA6nOf"
parent_map["P2DVdywHQoHUMoxrIgfcTsCAnNd"] = "JYzQdxC4Kod913xJYjecdfA6nOf"
for k in ["C0uId6Qluos9AKxH2KDcX0ywnWb","IeKKdwel4oBBWLxeN9Sc7Pz1ngb","Vsoydm9HiotgxoxMj3QclBmPnMd",
          "CokIdW9aGoKPwWxUUyxcH6Tincc","VeB0dpWdiorTFnxX6vpcqRq0nfh","Q7XcdV9zaoHzhzxBKsocgqgVnYg",
          "U3h2diUr9ohxFrxwhNlcMaWznSc","WdT1do26MoblbLxKkNYcms6Hnyg","Q0qbdDKNXoxfKoxXrILctlXknac",
          "YckadLgxZohojJxHNJ9cMlGrnvb"]:
    parent_map[k] = "VlQKdaXzvokZchxYuwOcJ7vAnGc"
parent_map["DFHqdKEXDoeSokxqtFXcnL0dnzg"] = "Tf88dhkoroFFhjx919TcQ3FNnph"
parent_map["X9HwdbMZ3oowPgxOkZMcXYRMnkf"] = "Tf88dhkoroFFhjx919TcQ3FNnph"

nodes = {}
sort_counter = {}
for r in manifest:
    tok = r["obj_token"]
    fp = os.path.join(DOCS, tok + ".json")
    raw = ""
    if os.path.exists(fp):
        raw = json.load(open(fp))["data"]["document"].get("content", "") or ""
    content = transform(tok, raw)
    level = int(r["level"])
    sec = r["section"]
    sort_counter[sec] = sort_counter.get(sec, 0)
    if level == 0:
        parent = None
    elif level == 1:
        parent = {"projects":"N8FbdadlpoNDnWxPwnycdwkbnKh","dict":"WfeadBZxToyhZxxYMWzcaBGYnLc"}[sec]
    else:
        parent = parent_map.get(tok)
    is_group = len(re.sub(r'^#\s+.+$', '', content, flags=re.M).strip()) < 30
    if level == 0:
        is_group = True
        content = ""  # 栏目首页由网站根据子页面树自动生成
    nodes[tok] = {
        "id": tok,
        "title": r["title"],
        "section": sec,
        "level": level,
        "parent": parent,
        "order": int(r["order"]),
        "type": "group" if is_group else "article",
        "content": content,
        "charCount": len(content),
    }

# 嵌套成树
def build_tree(section):
    roots = [n for n in nodes.values() if n["section"]==section and n["level"]==0]
    def attach(parent_id):
        kids = sorted([n for n in nodes.values() if n["parent"]==parent_id], key=lambda x: x["order"])
        out=[]
        for k in kids:
            d = {kk:v for kk,v in k.items() if kk not in ("section",)}
            d["children"] = attach(k["id"])
            out.append(d)
        return out
    top = []
    for r0 in roots:
        d = {kk:v for kk,v in r0.items() if kk not in ("section",)}
        d["children"] = attach(r0["id"])
        top.append(d)
    return top[0]

_allc = "\n".join(n["content"] for n in nodes.values())
_img_kept = len(re.findall(r'\{\{IMG\|', _allc))
_diagram = len(re.findall(r'\{\{MERMAID\|', _allc))

data = {
    "meta": {
        "title": "Vibe Coding 实战与交互设计知识库",
        "source": "由两个飞书知识库（Vibe coding项目实战 / Vibe Coding 词典）全量迁移",
        "articleCount": sum(1 for n in nodes.values() if n["type"]=="article"),
        "groupCount": sum(1 for n in nodes.values() if n["type"]=="group"),
        "tableCount": len(tables),
        "imageCount": _img_kept,
        "diagramCount": _diagram,
    },
    "sections": [
        {"id":"dict","name":"Vibe Coding 词典",
         "subtitle":"网页动效 · 前端交互 · 视觉设计：可直接复制给 AI 的术语话术手册",
         "tree": build_tree("dict")},
        {"id":"projects","name":"Vibe coding 项目实战",
         "subtitle":"从 0 到 1 教程、AI 编程工具与 19 个完整产品项目实战",
         "tree": build_tree("projects")},
    ],
    "tables": tables,
}

outp = os.path.join(BASE, "data.json")
json.dump(data, open(outp, "w"), ensure_ascii=False)

# 报告
print("nodes:", len(nodes), "articles:", data["meta"]["articleCount"],
      "groups:", data["meta"]["groupCount"], "tables:", len(tables),
      "images kept:", _img_kept, "mermaid diagrams:", _diagram)
print("data.json size:", os.path.getsize(outp), "bytes")
miss = set(re.findall(r'IMG-MISSING\|([^|]+)\|', json.dumps(data, ensure_ascii=False)))
print("missing images:", miss)
# 校验：所有 mermaid 占位成对、内部无 }} 破坏符
bad = [t for t in MERMAID if '}}' in MERMAID[t]]
print("mermaid syntax risk tokens:", bad)
# 校验 sheet 占位都有表格
placeholders = set(re.findall(r'\{\{SHEET\|([^}]+)\}\}', json.dumps(data, ensure_ascii=False)))
print("sheet placeholders:", len(placeholders), "without data:", placeholders - set(tables))
# FDE 广告残留校验
print("FDE residue:", "FDEGreenBook" in json.dumps(data, ensure_ascii=False))
