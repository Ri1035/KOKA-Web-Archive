#!/usr/bin/env node
/**
 * scripts/check-gltf.mjs — GLB 导入校验（C7）
 *
 * 为什么需要这个：这轮 8 个模型 bug 里有 4 个源于「GLB 的实际内容与文件名/直觉不符」，
 * 而导入时完全没有校验，出问题要等到渲染出来才靠肉眼看截图才能发现。
 * 本脚本把这类问题提前到「导入期」暴露。
 *
 * 检查项：
 *   1. baseColorFactor 是否缺失 → GLTFLoader 会回填黑色 → 贴图×黑= 全黑
 *   2. 采样 UV 实际覆盖区域的贴图颜色 → 与文件名语义比对（岩石该是灰、栅栏该是棕）
 *   3. 包围盒长宽比 → 接近 1 且面数偏高时，可能是"方块感"造型
 *   4. 面数 / 顶点数统计
 *   5. 贴图是否为共用调色板（colormap）—— 若是，UV决定颜色，必须人工确认
 *
 * 用法：
 *   node scripts/check-gltf.mjs                # 检查全部
 *   node scripts/check-gltf.mjs --json# 输出 JSON（供 CI 消费）
 *   node scripts/check-gltf.mjs --strict       # 有警告也返回非 0
 *
 * 退出码：0 = 通过（可能有警告）；1 = 有阻塞级问题；2 = 参数/IO 错误
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MODELS_DIR = path.resolve(__dirname, '..', 'public', 'models');
const TEX_DIR = path.join(MODELS_DIR, 'Textures');

/* ============================ 语义词典 ============================ */
/**
 * 文件名 → 期望的色相范围（Hue）与饱和度特征。
 * 依据：Kenney Mini Forest 等素材包的文件命名惯例。
 * 新增素材时在这里加一行，就纳入自动校验。
 */
const EXPECT = {
  tree:      { hue: [80, 160],  sat: [0.15, 0.75], label: '树（绿）' },
  'tree-high': { hue: [80, 160], sat: [0.15, 0.75], label: '高树（绿）' },
  rocks:     { hue: [0, 70],   sat: [0.00, 0.35], label: '岩石（灰/褐，低饱和）' },
  stones:    { hue: [0, 70],   sat: [0.00, 0.35], label: '石堆（灰/褐，低饱和）' },
  fence:     { hue: [15, 60],  sat: [0.10, 0.80], label: '栅栏（木色）' },
  bridge:    { hue: [15, 60],  sat: [0.10, 0.80], label: '木桥（木色）' },
  plant:     { hue: [70, 160], sat: [0.15, 0.80], label: '草叶（绿）' },
  character: { hue: null, sat: null, label: '角色（彩色，不校验色相）' },
  // 地面斑块按前缀细分：dirt 是土色、grass 是草色
  'patch-dirt': { hue: [10, 45],  sat: [0.10, 0.75], label: '泥土斑块（土色）' },
  'patch-grass': { hue: [60, 150], sat: [0.08, 0.60], label: '草皮斑块（绿）' },
};

/* ============================ 颜色工具 ============================ */

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0, s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0));
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  return { h, s, l };
}

/** 解码 PNG（只支持 8bit RGB/RGBA，够用且无依赖） */
function decodePNG(file) {
  const buf = fs.readFileSync(file);
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error('不是 PNG：' + file);
  let p = 8, w = 0, h = 0, bitDepth = 0, colorType = 0;
  const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p);
    const type = buf.toString('ascii', p + 4, p + 8);
    const data = buf.subarray(p + 8, p + 8 + len);
    if (type === 'IHDR') {
      w = data.readUInt32BE(0); h = data.readUInt32BE(4);
      bitDepth = data[8]; colorType = data[9];
    } else if (type === 'IDAT') idat.push(data);
    else if (type === 'IEND') break;
    p += 12 + len;
  }
  if (bitDepth !== 8 || (colorType !== 2 && colorType !== 6)) {
    throw new Error(`不支持的 PNG 格式（bitDepth=${bitDepth} colorType=${colorType}）`);
  }
  const bpp = (colorType === 6 ? 4 : 3);
  const stride = w * bpp;
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const out = Buffer.alloc(h * stride);
  let pos = 0;
  for (let y = 0; y < h; y++) {
    const ft = raw[pos++];
    const line = raw.subarray(pos, pos + stride); pos += stride;
    const cur = out.subarray(y * stride, (y + 1) * stride);
    const prev = y > 0 ? out.subarray((y - 1) * stride, y * stride) : Buffer.alloc(stride);
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? cur[x - bpp] : 0;
      const b = prev[x];
      const c = x >= bpp ? prev[x - bpp] : 0;
      let v = line[x];
      if (ft === 1) v += a;
      else if (ft === 2) v += b;
      else if (ft === 3) v += ((a + b) >> 1);
      else if (ft === 4) {
        const pp = a + b - c;
        const pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c);
        v += (pa <= pb && pa <= pc) ? a : (pb <= pc ? b : c);
      }
      cur[x] = v & 0xff;
    }
  }
  return { w, h, bpp, data: out };
}

/** 采样贴图（u,v∈[0,1]），返回 [r,g,b] */
function sampleTex(tex, u, v) {
  const x = Math.max(0, Math.min(tex.w - 1, Math.round(u * tex.w)));
  const y = Math.max(0, Math.min(tex.h - 1, Math.round(v * tex.h)));
  const i = y * tex.w * tex.bpp + x * tex.bpp;
  return [tex.data[i], tex.data[i + 1], tex.data[i + 2]];
}

/* ============================ GLB 解析 ============================ */

function parseGLB(file) {
  const buf = fs.readFileSync(file);
  if (buf.readUInt32LE(0) !== 0x46546c67) throw new Error('不是 GLB：' + file);
  const jsonLen = buf.readUInt32LE(12);
  const json = JSON.parse(buf.slice(20, 20 + jsonLen).toString('utf8'));

  let tris = 0, verts = 0, uvMin = [Infinity, Infinity], uvMax = [-Infinity, -Infinity];
  let posMin = [Infinity, Infinity, Infinity], posMax = [-Infinity, -Infinity, -Infinity];
  let meshCount = 0;
  const meshNames = [];

  for (const m of json.meshes || []) {
    meshCount++;
    if (m.name) meshNames.push(m.name);
    for (const prim of m.primitives || []) {
      const pos = json.accessors[prim.attributes.POSITION];
      const uv = prim.attributes.TEXCOORD_0 != null ? json.accessors[prim.attributes.TEXCOORD_0] : null;
      if (!pos) continue;
      verts += pos.count;
      const idx = prim.indices != null ? json.accessors[prim.indices].count : pos.count;
      tris += Math.round(idx / 3);
      if (pos.min && pos.max) {
        for (let k = 0; k < 3; k++) {
          posMin[k] = Math.min(posMin[k], pos.min[k]);
          posMax[k] = Math.max(posMax[k], pos.max[k]);
        }
      }
      if (uv && uv.min && uv.max) {
        uvMin[0] = Math.min(uvMin[0], uv.min[0]); uvMin[1] = Math.min(uvMin[1], uv.min[1]);
        uvMax[0] = Math.max(uvMax[0], uv.max[0]); uvMax[1] = Math.max(uvMax[1], uv.max[1]);
      }
    }
  }

  // 材质信息
  const mat = (json.materials && json.materials[0]) || {};
  const pbr = mat.pbrMetallicRoughness || {};
  const hasBaseFactor = Array.isArray(pbr.baseColorFactor);
  const baseColorFactor = hasBaseFactor ? pbr.baseColorFactor : null;
  const texRef = pbr.baseColorTexture || null;
  const hasTexTransform = !!(texRef && texRef.extensions && texRef.extensions.KHR_texture_transform);
  // 注意引用链：material.baseColorTexture.index → textures[i] → .source → images[j]
  // 直接取 images[baseColorTexture.index] 是错的（index 指向 textures 数组）。
  let imageName = null;
  if (texRef && texRef.index != null && json.textures) {
    const tex = json.textures[texRef.index];
    if (tex && tex.source != null && json.images) {
      const img = json.images[tex.source];
      imageName = img ? (img.name || img.uri || null) : null;
    }
  }

  return {
    file: path.basename(file),
    meshCount, meshNames, tris, verts,
    bbox: { min: posMin, max: posMax, size: posMax.map((v, i) => +(v - posMin[i]).toFixed(3)) },
    uv: { min: uvMin, max: uvMax },
    hasBaseFactor, baseColorFactor, imageName, hasTexTransform,
    isSkinned: !!(json.skins && json.skins.length),
  };
}

/* ============================ 校验 ============================ */

const args = process.argv.slice(2);
const AS_JSON = args.includes('--json');
const STRICT = args.includes('--strict');

/** 猜一个文件的语义 key */
function semanticOf(filename) {
  const base = filename.replace(/\.glb$/i, '').toLowerCase();
  if (/tree/.test(base)) return 'tree';
  if (/rock/.test(base)) return 'rocks';
  if (/stone/.test(base)) return 'stones';
  if (/fence/.test(base)) return 'fence';
  if (/bridge/.test(base)) return 'bridge';
  if (/plant|grass|leaf/.test(base)) return 'plant';
  // 斑块要区分 dirt / grass，否则泥土会被按草色期望误判
  if (/patch.*dirt|dirt.*patch/.test(base)) return 'patch-dirt';
  if (/patch.*grass|grass.*patch/.test(base)) return 'patch-grass';
  if (/patch/.test(base)) return 'patch-dirt';
  if (/char|hero|person/.test(base)) return 'character';
  return null;
}

function checkOne(file, texCache) {
  const info = parseGLB(file);
  const issues = [];   // { level: 'error'|'warn', code, msg }
  const sem = semanticOf(info.file);
  const exp = sem ? EXPECT[sem] : null;

  // 1) baseColorFactor 缺失
  if (!info.hasBaseFactor) {
    issues.push({
      level: 'error', code: 'NO_BASE_COLOR',
      msg: '缺少 pbrMetallicRoughness.baseColorFactor —— GLTFLoader 会回填黑色(0,0,0)，'
        + '若直接拿 material.color 去做 color，贴图×黑 会让整个模型渲染成全黑。'
        + '修复：代码里判断 r+g+b<0.02 时回退到白色。',
    });
  }

  // 2) UV 覆盖区域的实际颜色
  let texSample = null;
  if (info.imageName && info.uv.min[0] < Infinity) {
    // imageName 可能是 "colormap"（name）也可能是 "Textures/colormap.png"（uri）
    let texFile = path.join(TEX_DIR, info.imageName);
    if (!fs.existsSync(texFile)) texFile = path.join(MODELS_DIR, info.imageName);
    if (!fs.existsSync(texFile) && !path.extname(info.imageName)) {
      texFile = path.join(TEX_DIR, info.imageName + '.png');
    }
    if (fs.existsSync(texFile) && exp && exp.hue) {
      try {
        if (!texCache.has(texFile)) texCache.set(texFile, decodePNG(texFile));
        const tex = texCache.get(texFile);
        // 在 UV 包围盒四角 + 中心采样
        const pts = [];
        for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1], [0.5, 0.5]]) {
          const uu = info.uv.min[0] + (info.uv.max[0] - info.uv.min[0]) * u;
          const vv = info.uv.min[1] + (info.uv.max[1] - info.uv.min[1]) * v;
          pts.push({ u: +uu.toFixed(3), v: +vv.toFixed(3), rgb: sampleTex(tex, uu, vv) });
        }
        const avg = pts.map((pt) => rgbToHsl(...pt.rgb));
        const meanH = avg.reduce((a, x) => a + x.h, 0) / avg.length;
        const meanS = avg.reduce((a, x) => a + x.s, 0) / avg.length;
        texSample = { pts, meanH: +meanH.toFixed(1), meanS: +meanS.toFixed(2) };

        // 色相是否落在期望范围
        const inHue = meanH >= exp.hue[0] && meanH <= exp.hue[1];
        if (!inHue) {
          issues.push({
            level: 'error', code: 'HUE_MISMATCH',
            msg: `贴图色相${Math.round(meanH)}° 与文件名语义「${exp.label}」期望 ${exp.hue[0]}~${exp.hue[1]}° 不符。`
              + `UV 落在 colormap 的其它色块上 → 渲染出来的颜色是「另一件物体」的颜色。`
              + `实测色相 ${Math.round(meanH)}°，饱和度 ${meanS.toFixed(2)}。`,
          });
        } else if (meanS > exp.sat[1]) {
          issues.push({
            level: 'warn', code: 'SAT_TOO_HIGH',
            msg: `饱和度 ${meanS.toFixed(2)} 超过「${exp.label}」期望上限 ${exp.sat[1]}，可能过艳。`,
          });
        }
      } catch (e) {
        issues.push({ level: 'warn', code: 'TEX_DECODE_FAIL', msg: `贴图解码失败：${e.message}` });
      }
    }
  }

  // 3) 包围盒长宽比 —— 立方体感
  const [sx, sy, sz] = info.bbox.size;
  const minSide = Math.min(sx, sy, sz) || 1e-6;
  const maxSide = Math.max(sx, sy, sz) || 1e-6;
  const ratio = maxSide / minSide;
  const looksCubical = ratio < 1.35 && info.tris > 150;
  if (looksCubical) {
    issues.push({
      level: 'warn', code: 'CUBICAL_SHAPE',
      msg: `包围盒长宽比 ${ratio.toFixed(2)}（接近立方）且面数 ${info.tris} → `
        + `渲染出来可能像"方块/纪念碑"而不是自然物体，考虑程序化重建或重新选素材。`,
    });
  }

  // 4) 面数
  if (info.tris > 1200) {
    issues.push({ level: 'warn', code: 'HIGH_POLY', msg: `面数 ${info.tris} 偏高，考虑减面或改用 InstancedMesh。` });
  }
  if (info.tris === 0) {
    issues.push({ level: 'error', code: 'NO_TRIS', msg: '面数为 0 —— 模型可能是空的。' });
  }

  // 5) 贴图为共用调色板
  if (info.hasTexTransform) {
    issues.push({
      level: 'info', code: 'SHARED_PALETTE',
      msg: `使用了 KHR_texture_transform —— 贴图很可能是多模型共用的调色板（${info.imageName}），`
        + `此时「贴图里取到 UV 指向的那块颜色」= 「最终渲染的颜色」，必须逐个确认。`,
    });
  }

  const errors = issues.filter((i) => i.level === 'error');
  const warns = issues.filter((i) => i.level === 'warn');
  return { ...info, semantic: sem, expected: exp, texSample, issues, errors, warns };
}

/* ============================ 主流程 ============================ */

if (!fs.existsSync(MODELS_DIR)) {
  console.error(`找不到模型目录：${MODELS_DIR}`);
  process.exit(2);
}

const files = fs.readdirSync(MODELS_DIR).filter((f) => f.toLowerCase().endsWith('.glb')).sort();
const texCache = new Map();
const results = [];
for (const f of files) {
  try {
    results.push(checkOne(path.join(MODELS_DIR, f), texCache));
  } catch (e) {
    results.push({ file: f, fatal: e.message, issues: [], errors: [{ level: 'error', code: 'PARSE_FAIL', msg: e.message }], warns: [] });
  }
}

const totalErrors = results.reduce((a, r) => a + (r.errors?.length || 0), 0);
const totalWarns = results.reduce((a, r) => a + (r.warns?.length || 0), 0);

if (AS_JSON) {
  console.log(JSON.stringify({
    ok: totalErrors === 0,
    totalErrors, totalWarns,
    results: results.map((r) => ({
      file: r.file, tris: r.tris, verts: r.verts, bbox: r.bbox,
      semantic: r.semantic, issues: r.issues, texSample: r.texSample || null,
    })),
  }, null, 2));
} else {
  console.log('══════════════════════════════════════════════════════════');
  console.log(' GLB 导入校验报告');
  console.log('══════════════════════════════════════════════════════════\n');

  for (const r of results) {
    const tag = r.errors?.length ? '✗ 阻塞' : r.warns?.length ? '⚠ 警告' : '✓ 通过';
    console.log(`${tag}  ${r.file}`);
    if (r.fatal) { console.log(`      解析失败：${r.fatal}\n`); continue; }
    console.log(`      面数 ${r.tris}  顶点 ${r.verts}  包围盒 [${r.bbox.size.join(', ')}]`
      + `${r.isSkinned ? '  (蒙皮)' : ''}${r.semantic ? `  语义=${r.semantic}` : ''}`);
    if (r.texSample) {
      console.log(`      贴图实测色相 ${r.texSample.meanH}°  饱和度 ${r.texSample.meanS}`);
    }
    for (const i of r.issues || []) {
      const mark = i.level === 'error' ? '✗' : i.level === 'warn' ? '⚠' : 'ℹ';
      console.log(`      ${mark} [${i.code}] ${i.msg}`);
    }
    console.log('');
  }

  console.log('══════════════════════════════════════════════════════════');
  console.log(` 合计：${results.length} 个模型，${totalErrors} 个阻塞问题，${totalWarns} 个警告`);
  console.log('══════════════════════════════════════════════════════════');
  if (totalErrors > 0) {
    console.log('\n💡 阻塞问题的通用修法见 src/world/reuse.js 与 src/game/player.js 里的兜底判断。');
  }
}

process.exit(totalErrors > 0 || (STRICT && totalWarns > 0) ? 1 : 0);
