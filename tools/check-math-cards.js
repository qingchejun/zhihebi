'use strict'
/*
 * 数学知识点闪卡（js/math-cards.js）：
 *   1. 每张卡字段齐全、id 不重、单元真实存在；
 *   2. 不超纲：按教材出的每道口算题（kousuan-tags 逐单元抽题），错了以后带出的卡都是这个单元为止教过的；
 *   3. 用错题当例子的卡：100 以内全部加减题逐道生成，背面答案对，「方法」里每个等式都算得对；
 *   4. 挑卡：错题卡在前（最多半页）、本单元的卡都在、不重复、不超过一页、复习的只用学过的；
 *   5. 纸样：数学卡能出页、角上写教材和单元。
 * node tools/check-math-cards.js
 */
require('../js/kousuan-tags.js')
require('../js/math-cards.js')
require('../js/pinyin-flash.js')
/* 知识点卡做了哪几册以孩子档案的 READY.cards 为准（2026-11-30：二年级口算先做，卡片暑假补） */
require('../js/profile.js')
const CARD_BOOKS = globalThis.SumSum.profile.READY.cards
const S = globalThis.SumSum
const MC = S.mathCards
const KT = S.kousuanTags
const F = S.pinyinFlash

let pass = 0
const bad = []
function ok(name, cond, info) {
  if (cond) pass++
  else bad.push(name + (info === undefined ? '' : '：' + JSON.stringify(info)))
}

// 1. 字段
const ids = new Set()
for (const c of MC.CARDS) {
  ok(c.id + '：id 不重', !ids.has(c.id))
  ids.add(c.id)
  ok(c.id + '：至少在一本书里', c.at.length >= 1)
  for (const s of c.at) {
    const [b, u] = s.split(':')
    ok(c.id + '：单元 ' + s + ' 存在', !!KT.BOOKS[b] && Number(u) >= 0 && Number(u) < KT.BOOKS[b].units.length)
  }
  ok(c.id + '：正面有大字和问题', !!(c.front.big && c.front.ask))
  ok(c.id + '：问题以问号或句号结尾', /[？?。]$/.test(c.front.ask), c.front.ask)
  ok(c.id + '：背面有答案', !!c.back.big)
  ok(c.id + '：背面至少两行说明', ['rhyme', 'words', 'how', 'pitfall'].filter(k => c.back[k]).length >= 2)
}
for (const b of CARD_BOOKS) {
  ok(b + '：全套至少 10 张', MC.bookCards(b).length >= 10, MC.bookCards(b).length)
  KT.BOOKS[b].units.forEach((u, i) => {
    if (u[1].length) ok(b + ' ' + u[0] + '：有算式的单元有卡', MC.unitCards(b, i).length >= 1)
  })
}
ok('免费的一上前两个单元有卡', MC.unitCards('rj1a', 1).length >= 2 && MC.unitCards('bsd1a', 1).length >= 2)

// 2. 不超纲：按教材每个单元抽的题 → 错了带出的卡在这个单元为止教过
for (const b of CARD_BOOKS) {
  KT.BOOKS[b].units.forEach((u, i) => {
    for (const tag of u[1]) {
      const qs = KT.generate({ weights: { [tag]: 1 }, count: 200, seed: 7 }).questions || []
      let none = 0
      const beyond = new Set()
      for (const q of qs) {
        const id = MC.skillOf(q.key, b)
        if (!id) { none++; continue }
        if (!MC.learned(MC.BY_ID[id], b, i)) beyond.add(q.key + '→' + id)
      }
      ok(b + ' ' + tag + '：抽到了题', qs.length > 0)
      ok(b + ' ' + tag + '：每道题都有对应的卡', none === 0, none)
      ok(b + ' ' + tag + '：带出的卡不超纲', beyond.size === 0, [...beyond].slice(0, 5))
    }
  })
}
ok('表内乘除有卡、两位数乘法没有', MC.skillOf('6 × 7') === 'kj6' && MC.skillOf('7 × 6') === 'kj6' && MC.skillOf('3 × 8') === 'kj34' &&
  MC.skillOf('1 × 7') === 'mul-meaning' && MC.skillOf('42 ÷ 6') === 'div-kj' && MC.skillOf('12 × 3') === null)
ok('乘法口诀：一十、得', MC.BY_ID.kj2.make(MC.parse('2 × 5')).back.rhyme === '二五一十。' && MC.BY_ID.kj34.make(MC.parse('3 × 3')).back.rhyme === '三三得九。' &&
  MC.BY_ID.kj9.make(MC.parse('9 × 9')).back.rhyme === '九九八十一。' && MC.BY_ID.kj6.make(MC.parse('7 × 6')).back.rhyme === '六七四十二。')
ok('除法想口诀', MC.BY_ID['div-kj'].make(MC.parse('42 ÷ 6')).back.rhyme === '六七四十二，所以 42 ÷ 6 = 7。')
/* 表内乘除：全部 81 道乘法、81 道除法都能用孩子的题当例子，答案对 */
const mdBad = []
for (let a = 1; a <= 9; a++) for (let b = 1; b <= 9; b++) {
  for (const key of [a + ' × ' + b, (a * b) + ' ÷ ' + a]) {
    const c = MC.BY_ID[MC.skillOf(key)]
    const m = c && c.make ? c.make(MC.parse(key)) : null
    const want = key.includes('×') ? a * b : b
    if (c && c.id === 'mul-meaning') continue
    if (!m || m.back.big !== String(want) || /undefined|NaN/.test(JSON.stringify(m))) mdBad.push(key)
  }
}
ok('表内乘除的例子都对', mdBad.length === 0, mdBad.slice(0, 5))
/* 二下：有余数的除法、万以内加减（2026-11-30）——逐题生成例子，答案对、方法里的等式都算得对 */
const bigBad = []
for (let b = 2; b <= 9; b++) for (let k = 1; k <= 9; k++) for (let r = 1; r < b; r++) {
  const key = (b * k + r) + ' ÷ ' + b
  const m = MC.skillOf(key) === 'div-rem' && MC.BY_ID['div-rem'].make(MC.parse(key))
  if (!m || m.back.big !== k + '……' + r || /undefined|NaN/.test(JSON.stringify(m))) bigBad.push(key)
  else checkHow(key, m.back.how, true)
}
for (let a = 101; a <= 999; a += 7) for (let b = 11; b <= 899; b += 13) {
  for (const key of [a + ' + ' + b, a + ' − ' + b]) {
    const q = MC.parse(key)
    if (!q || q.ans > 1000) continue
    const id = MC.skillOf(key)
    const m = MC.BY_ID[id] && MC.BY_ID[id].make && MC.BY_ID[id].make(q)
    if (!['add3', 'sub3', 'h100'].includes(id) || !m || m.back.big !== String(q.ans) || /undefined|NaN/.test(JSON.stringify(m))) bigBad.push(key + '→' + id)
    else checkHow(key, m.back.how, id !== 'h100')
  }
}
for (const key of ['360 + 400', '340 − 90', '700 − 400', '730 + 500']) {
  const m = MC.skillOf(key) === 'h100' && MC.BY_ID.h100.make(MC.parse(key))
  if (!m || m.back.big !== String(MC.parse(key).ans)) bigBad.push(key)
}
ok('二下：余数除法、三位数加减、整百整十的例子都对', bigBad.length === 0, bigBad.slice(0, 5))
ok('二下：三位数竖式一位一位写出进位退位', MC.BY_ID.sub3.make(MC.parse('402 − 89')).back.how === '个位 12 − 9 = 3；十位（退了 1）9 − 8 = 1；百位（退了 1）3 − 0 = 3' &&
  MC.BY_ID.add3.make(MC.parse('146 + 547')).back.how === '个位 6 + 7 = 13，写 3 进 1；十位 4 + 4 + 1 = 9；百位 1 + 5 = 6')
ok('100 以内的加减照旧（和是 100 的进位加不算三位数）', MC.skillOf('45 + 55') === 'vertical-c' && MC.skillOf('100 − 48') === 'vertical-b')
ok('凑十', MC.skillOf('9 + 4') === 'make10' && MC.skillOf('4 + 9') === 'make10')
ok('破十', MC.skillOf('13 − 9') === 'break10' && MC.skillOf('20 − 7') === 'break10')
ok('两位数退位', MC.skillOf('36 − 8') === 'sub-b' && MC.skillOf('52 − 25') === 'vertical-b')
ok('连加连减', MC.skillOf('5 + 3 − 2') === 'chain')

// 3. 用错题当例子：等式都算得对
function checkHow(name, text, needEq) {
  const eqs = String(text).match(/\d+(?:\s*[+−]\s*\d+)+\s*=\s*\d+/g) || []
  for (const e of eqs) {
    const [l, r] = e.split('=')
    const t = l.trim().split(/\s*([+−])\s*/)
    let v = Number(t[0])
    for (let i = 1; i < t.length; i += 2) v = t[i] === '+' ? v + Number(t[i + 1]) : v - Number(t[i + 1])
    if (v !== Number(r)) return ok(name + '：等式算错 ' + e, false)
  }
  if (needEq) ok(name + '：方法里有等式', eqs.length > 0, text)
  else pass++
}
const MUST = { make10: 0, break10: 0, 'add-c': 0, 'sub-b': 0, vertical: 0, 'vertical-c': 0, 'vertical-b': 0, tens: 0, 'tens-one': 0, 'add-nc': 0, teen: 0, chain: 0 }
let made = 0
const keys = []
for (let a = 0; a <= 100; a++) for (let b = 0; b <= 100; b++) {
  if (a + b <= 100) keys.push(a + ' + ' + b)
  if (a - b >= 0) keys.push(a + ' − ' + b)
}
for (const k of ['5 + 3 − 2', '10 − 3 − 2', '9 + 8 − 6', '45 + 30 − 20', '60 − 25 + 7']) keys.push(k)
const failed = []
for (const key of keys) {
  const id = MC.skillOf(key)
  if (!id) continue
  const c = MC.BY_ID[id]
  ok(key + '：对应的卡存在', !!c, id)
  if (!c || !c.make) continue
  const q = MC.parse(key)
  const m = c.make(q)
  if (!m) {
    if (id in MUST) failed.push(key + '→' + id)
    continue
  }
  made++
  if (id in MUST) MUST[id]++
  if (String(m.back.big) !== String(q.ans)) failed.push(key + ' 答案 ' + m.back.big)
  if (m.front.big !== q.tokens.join(' ') + ' = ？') failed.push(key + ' 正面 ' + m.front.big)
  checkHow(key, m.back.how, id !== 'tens' && id !== 'tens-one')
}
ok('错题例子：主要几类都换成了孩子的题', failed.length === 0, failed.slice(0, 10))
for (const id in MUST) ok(id + '：至少有一道错题能当例子', MUST[id] > 0)
ok('一共生成了很多例子', made > 3000, made)
for (const c of MC.CARDS) {
  if (c.back.how) checkHow(c.id + ' 默认例子', c.back.how, false)
}

// 4. 挑卡
const wrong = [
  { key: '13 − 9', at: 3 }, { key: '14 − 6', at: 2 }, { key: '9 + 4', at: 1 }, { key: '8 + 5', at: 5 },
  { key: '6 × 7', at: 4 }, { key: '5 + 3 − 2', at: 6 }
]
const wc = MC.wrongCards(wrong)
ok('错题归卡：错得多的在前', wc[0].n === 2 && wc[1].n === 2 && wc[2].n === 1 && wc[2].id === 'chain', wc)
ok('错题归卡：例子用最近一次错的', wc.find(w => w.id === 'make10').q.tokens.join(' ') === '8 + 5')
for (const b of CARD_BOOKS) {
  KT.BOOKS[b].units.forEach((u, i) => {
    for (const per of [4, 6]) {
      const p = MC.pick({ book: b, unit: i, wrong, today: '2026-11-28', per })
      const name = b + ' 单元 ' + i + ' 一页 ' + per
      ok(name + '：不超过一页', p.length <= per)
      ok(name + '：不重复', new Set(p.map(x => x.card.id)).size === p.length)
      const firstNonWrong = p.findIndex(x => x.why !== 'wrong')
      const wrongs = p.filter(x => x.why === 'wrong').length
      ok(name + '：错题卡最多先放半页', !MC.unitCards(b, i).length || firstNonWrong === -1 || firstNonWrong <= Math.ceil(per / 2))
      ok(name + '：有错题就有错题卡', wrongs >= 1)
      const unitIds = MC.unitCards(b, i).map(c => c.id)
      const want = Math.min(unitIds.length, per - Math.min(wrongs, Math.ceil(per / 2)))
      ok(name + '：本单元的卡放进来了', p.filter(x => unitIds.includes(x.card.id)).length >= want)
      ok(name + '：复习的只用学过的', p.filter(x => x.why === 'review').every(x => MC.learned(MC.BY_ID[x.card.id], b, i)))
    }
    const p0 = MC.pick({ book: b, unit: i, wrong: [], today: '2026-11-28', per: 6 })
    ok(b + ' 单元 ' + i + '：没错题时一张不超纲', p0.every(x => MC.learned(MC.BY_ID[x.card.id], b, i)))
  })
}
const r1b = MC.pick({ book: 'rj1b', unit: 1, wrong: [{ key: '13 − 9', at: 1 }], today: '2026-11-28', per: 6 })
ok('错题卡用孩子的题当例子', r1b[0].card.id === 'break10' && r1b[0].card.from === '13 − 9' && r1b[0].card.front.big === '13 − 9 = ？')
/* 2026-12-01 站长看到：二年级的孩子带着一年级的错题，挑出了「5 的分与合」「十几加减几」 */
const g2w = [{ key: '6 + 13', at: 5 }, { key: '5 − 3', at: 4 }, { key: '20 − 1', at: 3 }, { key: '7 × 8', at: 2 }, { key: '38 + 5', at: 1 }]
const g2 = MC.pick({ book: 'bsd2a', unit: 5, wrong: g2w, today: '2026-12-01', per: 4 }).map(x => x.why + ':' + x.card.id)
ok('二年级：一年级才练的题型不挑卡、还没学的口诀不挑卡，二年级还在练的照挑', !g2.includes('wrong:teen') && !g2.includes('wrong:split5') && !g2.includes('wrong:kj7') &&
  g2.includes('wrong:break10') && g2.includes('wrong:add-c') && g2.includes('unit:directions'), g2)
ok('一年级不受影响：一上的错题照样挑', MC.pick({ book: 'bsd1b', unit: 2, wrong: g2w, today: '2026-12-01', per: 6 }).some(x => x.card.id === 'split5'))
ok('一下也复习一上的卡', r1b.some(x => x.why === 'review' && MC.placeIn(MC.BY_ID[x.card.id], 'rj1b').book === 'rj1a'))
ok('卡角写教材和单元', MC.tagOf(MC.BY_ID.make10, 'rj1a') === '人教一上 · 第五单元 · 凑十法', MC.tagOf(MC.BY_ID.make10, 'rj1a'))
ok('北师大一下的凑十在第一单元', MC.tagOf(MC.BY_ID.make10, 'bsd1b') === '北师大一下 · 第一单元 · 凑十法')
ok('别的教材的卡只写名字', MC.tagOf(MC.BY_ID['add-c'], 'bsd1b') === '两位数加一位数（进位）')
// 人教二年级（2026-12-01）：口诀按大的乘数归卡；乘加乘减有卡；角上写人教二上
ok('人教二上：3 × 5 → 1～5 的口诀，4 × 6 → 6 的口诀，2 × 8 → 8 的口诀，56 ÷ 7 → 7～9 求商，18 ÷ 3 → 用口诀求商',
  MC.skillOf('3 × 5', 'rj2a') === 'rj-kj15' && MC.skillOf('4 × 6', 'rj2a') === 'rj-kj6' && MC.skillOf('2 × 8', 'rj2a') === 'kj8' &&
  MC.skillOf('56 ÷ 7', 'rj2a') === 'rj-div9' && MC.skillOf('18 ÷ 3', 'rj2a') === 'div-kj')
ok('北师大照旧按小的乘数：2 × 8 → 2 的口诀', MC.skillOf('2 × 8', 'bsd2a') === 'kj2' && MC.skillOf('2 × 8') === 'kj2')
ok('乘加乘减：3 × 4 − 1 → 乘加、乘减卡，答案 11', MC.skillOf('3 × 4 − 1', 'rj2a') === 'mul-add' && MC.parse('3 × 4 − 1').ans === 11 && MC.parse('5 + 3 × 2') === null)
ok('人教二上：乘加乘减卡在第二单元，角上写人教二上', MC.tagOf(MC.BY_ID['mul-add'], 'rj2a') === '人教二上 · 第二单元 · 乘加、乘减')
ok('人教二上第二单元没有 7～9 的口诀卡、没有几倍', MC.unitCards('rj2a', 1).every(c => !/[789] 的乘法口诀|倍/.test(c.title + JSON.stringify(c.front) + JSON.stringify(c.back))))
ok('人教二上没有几倍的卡，二下第二单元才有', !MC.bookCards('rj2a').some(c => /倍/.test(c.title)) && MC.unitCards('rj2b', 2).some(c => c.id === 'times'))
{
  const wr = [{ key: '7 × 8', at: 3 }, { key: '3 × 4 + 2', at: 2 }]
  const pr = MC.pick({ book: 'rj2a', unit: 6, wrong: wr, today: '2026-12-01', per: 6 })
  const w8 = pr.find(x => x.card.id === 'kj8')
  ok('人教错题 7 × 8 带出 8 的口诀卡、用错题当例子', w8 && w8.why === 'wrong' && w8.card.back.big === '56', pr.map(x => x.why + ':' + x.card.id))
  ok('人教错题 3 × 4 + 2 带出乘加、乘减卡', pr.some(x => x.card.id === 'mul-add' && x.why === 'wrong'))
}
ok('北师大二上：进位加在第一单元、口诀在第四单元', MC.tagOf(MC.BY_ID['add-c'], 'bsd2a') === '北师大二上 · 第一单元 · 两位数加一位数（进位）' && MC.tagOf(MC.BY_ID.kj5, 'bsd2a') === '北师大二上 · 第四单元 · 5 的乘法口诀')
ok('隔天复习的卡会换', JSON.stringify(MC.pick({ book: 'rj1b', unit: 6, wrong: [], today: '2026-11-28', per: 6 }).map(x => x.card.id)) !==
  JSON.stringify(MC.pick({ book: 'rj1b', unit: 6, wrong: [], today: '2026-11-29', per: 6 }).map(x => x.card.id)) ||
  JSON.stringify(MC.pick({ book: 'rj1b', unit: 6, wrong: [], today: '2026-11-28', per: 6 }).map(x => x.card.id)) !==
  JSON.stringify(MC.pick({ book: 'rj1b', unit: 6, wrong: [], today: '2026-11-30', per: 6 }).map(x => x.card.id)))

// 5. 纸样
const html = F.sheets(MC.bookCards('rj1a'), { size: 'm', kind: 'math', title: '数学闪卡' })
ok('人教一上全套能出页', html.length === Math.ceil(MC.bookCards('rj1a').length / 6))
ok('数学纸带 is-math', html[0].includes('is-math'))
ok('角上写教材单元', html[0].includes('人教一上 · '))
ok('背面有「方法」行', html.join('').includes('<b>方法</b>'))

console.log(pass + ' 项通过' + (bad.length ? '，' + bad.length + ' 项不通过：' : ''))
bad.slice(0, 40).forEach(b => console.log('  ✗ ' + b))
process.exit(bad.length ? 1 : 0)
