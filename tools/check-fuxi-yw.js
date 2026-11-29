/* 语文复习卷（js/fuxi-yw.js）校验：分值 100、字表和课本对得上、拼音个数、加一笔、各种种子都能出卷 */
require('../js/pinyin-syllables.js')
require('../js/shizi-rj-data.js')
require('../js/shizi-xie-data.js')
require('../js/fuxi-yw.js')
const S = globalThis.SumSum
const Y = S.fuxiYw
const _ = Y._
let pass = 0
let fail = 0
function ok(cond, msg) { if (cond) pass++; else { fail++; console.log('✗ ' + msg) } }

/* 1. 识字表、写字表和课本数据（shizi-rj-data / shizi-xie-data）一致 */
const rj = S.shiziRjData.BOOKS.rj1a
for (let u = 1; u <= 8; u++) {
  const book = rj.units[u - 1].lessons.map(l => l[2]).join('')
  const mine = _.SHI[u].map(c => c.ch).join('')
  ok(book === mine, '识字表第 ' + u + ' 单元和课本不一致：' + mine + ' / ' + book)
}
const X = S.shiziXieData.CHARS
const xieBook = rj.xie.map(x => x[1]).join('')
const xieMine = [1, 2, 3, 4, 5, 6, 7, 8].map(u => _.XIE[u].map(c => c.ch).join('')).join('')
ok(xieBook === xieMine, '写字表（全册）和课本不一致：' + xieMine + ' / ' + xieBook)
for (let u = 1; u <= 8; u++) _.XIE[u].forEach(c => {
  ok(X[c.ch] && X[c.ch].py === c.py, c.ch + ' 拼音和写字数据不一致')
  ok(X[c.ch] && X[c.ch].n.join('、') === c.strokes.join('、'), c.ch + ' 笔画和写字数据不一致')
})

/* 2. 加一笔：笔画数正好多一，两个字都在写字数据里 */
_.ADD1.forEach(([a, b]) => ok(X[a] && X[b] && X[b].n.length === X[a].n.length + 1, '加一笔 ' + a + '→' + b + ' 笔画数不对'))

/* 3. 短文：拼音个数 = 汉字个数 */
_.READ.forEach(r => r.paras.forEach(([t, py]) => {
  const n = (t.match(/[一-鿿]/g) || []).length
  ok(n === py.split(' ').length, r.title + ' 拼音个数不对：' + n + ' 字 / ' + py.split(' ').length)
}))
/* 4. 词语拼音个数 */
_.WORDS.forEach(w => { const p = w.split(' '); ok(p[0].length === p.length - 1, '词 ' + w + ' 拼音个数不对') })

/* 5. 标调、拆音节 */
ok(_.markPy('liu', 2) === 'liú', 'liu 标调'); ok(_.markPy('hui', 4) === 'huì', 'hui 标调')
ok(_.markPy('xue', 3) === 'xuě', 'xue 标调'); ok(_.markPy('gou', 3) === 'gǒu', 'gou 标调')
ok(JSON.stringify(_.splitPy('xue')) === JSON.stringify({ ini: 'x', med: '', fin: 'üe' }), 'xue 拆成 x + üe')
ok(_.splitPy('huo').med === 'u', 'huo 是三拼'); ok(_.splitPy('yun').whole, 'yun 是整体认读')
ok(_.pyUnit('xiao') === 4 && _.pyUnit('hua') === 3 && _.pyUnit('ma') === 2, '音节学到的单元')

/* 6. 组卷：期中、期末每种卷 300 个种子，总分 100，题目不空，答案不空，读音两个选项不同 */
for (const [kind, level] of [['mid', 'base'], ['mid', 'up'], ['final', 'base'], ['final', 'up']]) {
  let bad = 0
  for (let seed = 1; seed <= 300; seed++) {
    const p = Y.build({ kind, level, seed })
    if (p.total !== 100) { bad++; if (bad < 4) console.log('  ', level, seed, '总分', p.total, p.sections.map(s => s.id + ':' + s.score).join(' ')) }
    p.sections.forEach(s => s.items.forEach(q => {
      ok(q.answer != null && String(q.answer) !== '', level + ' ' + seed + ' ' + s.id + ' 答案空')
      if (q.kind === 'pick') {
        const m = q.stem.match(/（(\S+)　(\S+)）/)
        ok(m && m[1] !== m[2], level + ' ' + seed + ' 选读音两个选项一样：' + q.stem)
        ok(m && (m[1] === q.answer || m[2] === q.answer), '选读音里没有正确答案：' + q.stem)
      }
      if (q.kind === 'tzg') ok(q.py.length === q.n, '写字题拼音个数不对 ' + q.answer)
    }))
    const n = s => (p.sections.find(x => x.id === s) || { items: [] }).items.length
    ok(n('yw-pin') === (kind === 'final' ? (level === 'up' ? 6 : 8) : (level === 'up' ? 8 : 10)), level + ' ' + seed + ' 拼音节题数 ' + n('yw-pin'))
    if (kind === 'final') {
      ok(p.scope.upTo === 8 && /期末/.test(p.title), '期末卷考全册')
      ok(['qiu', 'xue', 'yz', 'wb', 'wy', 'lb', 'hs', 'hz'].includes(p.sections.find(s => s.id === 'yw-yd').pre.id), '期末短文用下半学期的')
      ok(p.sections.find(s => s.id === 'yw-bei').items.filter(q => /^(qt|jn|xdl|yn|dyg|sgq|glyx|xxdc|ljb|zc|bwb|feng)/.test(q.key)).length >= 3, '期末背诵多半出自下半学期')
    }
    const yd = p.sections.find(s => s.id === 'yw-yd')
    ok(yd && yd.pre && yd.pre.type === 'passage', '没有短文')
  }
  ok(bad === 0, kind + ' ' + level + ' 有 ' + bad + ' 张不是 100 分')
}
/* 两套一起：卷二换短文 */
for (let seed = 1; seed <= 50; seed++) {
  const a = Y.build({ level: 'base', seed })
  const ida = a.sections.find(s => s.id === 'yw-yd').pre.id
  const b = Y.build({ level: 'up', seed: seed * 13 + 7, avoid: ida })
  ok(b.sections.find(s => s.id === 'yw-yd').pre.id !== ida, '卷二短文和卷一一样')
}
/* 错题练习卷：只出点名的题型 */
const only = Y.build({ level: 'base', seed: 5, only: ['yw-pick', 'yw-bei'] })
ok(only.sections.map(s => s.id).join() === 'yw-pick,yw-bei', '错题练习卷题型不对')

/* 内容细节：比一比三对不重字；背诵不挖「鹅，鹅，鹅」；多音字的干扰项是另一个读音 */
for (let seed = 1; seed <= 300; seed++) {
  const b = Y.build({ level: 'base', seed })
  const bi = b.sections.find(s => s.id === 'yw-bi').items.map(q => q.key).join('')
  ok(new Set(bi).size === bi.length, seed + ' 比一比重字 ' + bi)
  const u = Y.build({ level: 'up', seed })
  ;[b, u].forEach(p => p.sections.find(s => s.id === 'yw-bei').items.forEach(q => ok(q.key !== 'ye0' || q.stem.indexOf('鹅，鹅，鹅') === 0, '挖了鹅：' + q.stem)))
  u.sections.find(s => s.id === 'yw-pick').items.forEach(q => {
    if (/【数】/.test(q.stem)) ok(/shù/.test(q.stem) && /shǔ/.test(q.stem), '数的两个读音：' + q.stem)
    if (/【行】/.test(q.stem)) ok(/xíng/.test(q.stem) && /háng/.test(q.stem), '行的两个读音：' + q.stem)
  })
}
/* 复审补的：只在提高卷有的题型也能出错题练习卷；乱传 upTo 也按第四单元出；干扰读音是真有的音、不是这个字的另一个读音 */
for (const t of ['yw-fen', 'yw-shi', 'yw-cy', 'yw-kai', 'yw-pick', 'yw-fan', 'yw-jia', 'yw-suyu', 'yw-ju']) {
  const p = Y.build({ seed: 3, only: [t] })
  ok(p.sections.length === 1 && p.sections[0].items.length > 0, '错题练习卷 ' + t + ' 是空的')
}
ok(Y.build({ seed: 3, level: 'up', upTo: 2 }).total === 100 && Y.build({ seed: 3, upTo: 3 }).scope.upTo === 4, 'upTo 兜底')
const POLY_ALL = { 数: ['shǔ', 'shù', 'shuò'], 行: ['háng', 'xíng', 'héng', 'xìng', 'hàng'], 一: ['yí', 'yì', 'yī'], 地: ['de', 'dì'] }
for (let seed = 1; seed <= 1500; seed++) {
  for (const [kind, level] of [['mid', 'base'], ['mid', 'up'], ['final', 'base'], ['final', 'up']]) {
    Y.build({ kind, level, seed }).sections.find(s => s.id === 'yw-pick').items.forEach(q => {
      const m = q.stem.match(/^(.*?)（(\S+)　(\S+)）$/)
      const d = m[2] === q.answer ? m[3] : m[2]
      const pp = _.parsePy(d)
      const ch = (q.stem.match(/【(.)】/) || [0, q.stem[0]])[1]
      const isPolyPair = /数学|数一数|自行车|树成行|尾巴长|长出|喝着水|跟着|地里|顽皮地|数不清/.test(q.stem.replace(/[【】]/g, ''))
      ok(isPolyPair || _.realTone(pp.b, pp.t), '没有这个音：' + q.stem)
      ok(isPolyPair || !(POLY_ALL[ch] || []).includes(d), '干扰项是另一个读音：' + q.stem)
    })
  }
}
console.log(pass + ' / ' + (pass + fail) + ' 通过')
if (fail) process.exit(1)
