/* 二年级语文复习卷（js/fuxi-yw2.js）校验：node tools/check-fuxi-yw2.js */
'use strict'
require('../js/shizi-ci-data.js')
require('../js/shizi-shi-data.js')
require('../js/shizi-xie-data.js')
const Y = require('../js/fuxi-yw2.js')
const S = globalThis.SumSum

let fails = 0
let n = 0
function ok(name, cond, extra) {
  n++
  if (!cond) { fails++; console.log('✗ ' + name + (extra !== undefined ? '  ' + JSON.stringify(extra).slice(0, 300) : '')) }
}

/* 部首查字法：除去部首的画数 = 总笔画（写字表笔画数据）− 部首笔画 */
const BS = { 宀: 3, 子: 3, 氵: 3, 亻: 2, 月: 4, 讠: 2, 车: 4, 土: 3, 广: 3, 囗: 3, 羊: 6, 页: 6, 木: 4, 扌: 3, 口: 3, 王: 4, 纟: 3, 日: 4, 女: 3, 心: 4, 彳: 3, 钅: 5, 火: 4, 犭: 3, 冫: 2, 禾: 5, 忄: 3, 贝: 4, 礻: 4, 足: 7, 衤: 5, 舟: 6, 门: 3 }
const badCha = Y.CHA.filter(c => {
  const d = S.shiziXieData.CHARS[c.ch]
  return !d || d.n.length !== BS[c.bs] + c.n || d.py !== c.py
})
ok('查字典 ' + Y.CHA.length + ' 个字：画数、拼音和写字表对得上', badCha.length === 0, badCha)

/* 课内阅读：拼音个数 = 汉字个数 */
Y.READ.forEach(r => r.paras.forEach((p, i) => {
  const han = Array.from(p[0]).filter(c => /[一-鿿]/.test(c)).length
  ok(r.title + ' 第 ' + (i + 1) + ' 段拼音个数', p[1].split(' ').length === han, [han, p[1].split(' ').length])
}))

/* 多音字：两个读音不一样、词里有这个字 */
ok('多音字词里都有那个字、两个读音不同', Y.DUO.every(d => d[1][0] !== d[2][0] && d[1][1].indexOf(d[0]) >= 0 && d[2][1].indexOf(d[0]) >= 0))

/* 形近字：字数和词数一样，每个词有一个空 */
ok('形近字每组字和词对得上', Y.XING.every(g => g[0].length === g[1].length && g[1].every(w => (w.match(/_/g) || []).length === 1)))

/* 古诗：每首都在某个单元 */
ok('古诗都落在第一到第八单元', S.shiziShiData.BOOKS.rj2a.every(p => Y.unitOf(p.at) >= 1 && Y.unitOf(p.at) <= 8))
ok('课号换单元：课文 11 在第五单元、识字 3 在第二单元、语文园地七在第七单元', Y.unitOf('课文 11') === 5 && Y.unitOf('识字 3') === 2 && Y.unitOf('语文园地七') === 7)

const bad = []
for (let seed = 1; seed <= 300; seed++) {
  for (const kind of ['mid', 'final']) {
    for (const level of ['base', 'up']) {
      const p = Y.build({ kind, level, seed })
      if (p.total !== 100) bad.push(['总分', kind, level, seed, p.total])
      const bei = p.sections.find(s => s.id === 'yw-bei')
      if (!bei || bei.score < 10 || bei.score > 20) bad.push(['背诵分', kind, level, bei && bei.score])
      p.sections.forEach(sec => sec.items.forEach(q => {
        const all = (q.stem || '') + (q.answer || '')
        if (!q.answer || /undefined|NaN|null/.test(all)) bad.push(['答案', sec.id, q.stem])
        if (kind === 'mid' && sec.id === 'yw-bei' && /夜宿山寺|江雪|敕勒歌|论语|孟子|王勃/.test(q.stem)) bad.push(['期中超范围', q.stem])
      }))
      const keys = {}
      p.sections.forEach(sec => sec.items.forEach(q => { if (keys[sec.id + q.key]) bad.push(['重复题', sec.id, q.key]); keys[sec.id + q.key] = 1 }))
    }
  }
}
ok('300 个种子 × 期中期末 × 两套：满分 100、背诵 10～20 分、期中不超范围、不重题', bad.length === 0, bad.slice(0, 5))

/* 两套一起：卷二换一篇课文 */
const one = Y.build({ kind: 'final', level: 'base', seed: 3 })
const yd1 = one.sections.find(s => s.id === 'yw-yd').pre.id
const two = Y.build({ kind: 'final', level: 'up', seed: 46, avoid: yd1 })
ok('卷二的课内阅读换一篇', two.sections.find(s => s.id === 'yw-yd').pre.id !== yd1)

const only = Y.build({ kind: 'final', seed: 5, only: ['yw-cha', 'yw-xh'] })
ok('错题练习卷只出查字典和写话', only.sections.map(s => s.id).join() === 'yw-cha,yw-xh')

console.log(fails ? '✗ 二年级语文复习卷 ' + fails + ' 条没过（共 ' + n + ' 条）' : '✓ 二年级语文复习卷全部通过（' + n + ' 条）')
process.exit(fails ? 1 : 0)
