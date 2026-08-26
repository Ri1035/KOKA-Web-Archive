// BOX WMS v2.0 基础自测脚本
// 用法：npm run selftest
// 覆盖：搜索匹配、CSV 解析、库存计算、盈亏计算
let passed = 0
let failed = 0

function assert(name, cond) {
  if (cond) { passed++; console.log(`  ✅ ${name}`) }
  else { failed++; console.log(`  ❌ ${name}`) }
}

// ---------- 1. 搜索匹配（多值 ; 分号） ----------
console.log('\n[1] 搜索匹配（多值）')
function matchTag(tag, q) {
  const query = String(q).trim().toLowerCase()
  if (!query) return false
  const codes = (tag.code || '').split(';').map(v => v.trim().toLowerCase())
  const names = (tag.name || '').split(';').map(v => v.trim().toLowerCase())
  return codes.some(v => v.includes(query)) || names.some(v => v.includes(query))
}
const tag1 = { code: 'QC001;QC002', name: '绿地款;春日款' }
assert('搜索 QC002 命中多值', matchTag(tag1, 'QC002'))
assert('搜索 春日款 命中多值', matchTag(tag1, '春日款'))
assert('搜索 QC00 模糊命中', matchTag(tag1, 'qc00'))
assert('搜索 不存在 不命中', !matchTag(tag1, '不存在'))
assert('空查询不命中', !matchTag(tag1, ''))

// ---------- 2. CSV 解析 ----------
console.log('\n[2] CSV 解析')
function parseCSV(text) {
  const rows = []
  let row = [], cur = '', inQuote = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (inQuote) {
      if (ch === '"') {
        if (text[i + 1] === '"') { cur += '"'; i++ } else { inQuote = false }
      } else cur += ch
    } else if (ch === '"') inQuote = true
    else if (ch === ',') { row.push(cur); cur = '' }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++
      row.push(cur); cur = ''
      if (row.some(c => c.trim() !== '')) rows.push(row)
      row = []
    } else cur += ch
  }
  row.push(cur)
  if (row.some(c => c.trim() !== '')) rows.push(row)
  return rows
}
const csv = '编码,俗名\n"QC001;QC002","绿地款;春日款"\nQC003,夏日款\n'
const parsed = parseCSV(csv)
assert('解析出 3 行（含表头）', parsed.length === 3)
assert('含引号字段解析正确', parsed[1][0] === 'QC001;QC002' && parsed[1][1] === '绿地款;春日款')
assert('普通行解析正确', parsed[2][0] === 'QC003' && parsed[2][1] === '夏日款')

// ---------- 3. 库存计算（货架占用/空槽位） ----------
console.log('\n[3] 库存计算')
function rackStats(rack, tags) {
  const rackTags = tags.filter(t => t.rackId === rack.id && t.status === 'in_stock')
  const total = rack.levels * rack.capacity
  return { used: rackTags.length, total, empty: total - rackTags.length }
}
const rackA = { id: 'r1', levels: 5, capacity: 4 }
const tagsA = [
  { id: 't1', rackId: 'r1', level: 1, slot: 1, status: 'in_stock' },
  { id: 't2', rackId: 'r1', level: 1, slot: 2, status: 'in_stock' },
  { id: 't3', rackId: 'r1', level: 2, slot: 1, status: 'out_of_stock' },
]
const s = rackStats(rackA, tagsA)
assert('总容量 20', s.total === 20)
assert('在架 2（出库不计入）', s.used === 2)
assert('空槽位 18', s.empty === 18)

// ---------- 4. 盈亏计算（盘点） ----------
console.log('\n[4] 盘点盈亏')
function calcDiff(items) {
  return items.map(i => ({ ...i, diff: i.actualQty == null ? null : i.actualQty - i.systemQty }))
}
const items = [
  { code: 'A', systemQty: 1, actualQty: 1 },
  { code: 'B', systemQty: 1, actualQty: 0 },
  { code: 'C', systemQty: 0, actualQty: 1 },
  { code: 'D', systemQty: 1, actualQty: null },
]
const diffs = calcDiff(items)
assert('平 A', diffs[0].diff === 0)
assert('亏 B', diffs[1].diff === -1)
assert('盈 C', diffs[2].diff === 1)
assert('未录 D 为 null', diffs[3].diff === null)

// ---------- 5. 输入校验（去重/空值） ----------
console.log('\n[5] 输入校验')
function normalizeMulti(v) {
  const list = v.split(';').map(x => x.trim()).filter(Boolean)
  return { list, uniq: [...new Set(list)], hasDup: new Set(list).size !== list.length }
}
const n1 = normalizeMulti('QC001; QC001; ;QC002')
assert('去重后 2 个', n1.uniq.length === 2)
assert('检测到重复', n1.hasDup === true)
const n2 = normalizeMulti(';;;')
assert('全空过滤', n2.list.length === 0)

console.log(`\n========== 结果：${passed} 通过 / ${failed} 失败 ==========`)
process.exit(failed > 0 ? 1 : 0)
