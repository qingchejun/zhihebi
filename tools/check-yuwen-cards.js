'use strict'
/*
 * 二年级语文知识点闪卡（js/yuwen-cards.js）：
 *   1. 每张卡字段齐全、id 不重、单元 1～8、每个单元都有卡；
 *   2. 正面问题以问号或句号结尾；大字不太长（纸上放得下）；
 *   3. 写字表里的字：卡上用到的生字不超出这一册（看拼音那种题不在这里，这里只查古诗是不是课本古诗）；
 *   4. 挑卡：本单元在前、不重复、不超过一页、复习的只用前面单元（下册也复习上册）；
 *   5. 纸样：能出页，角上写课本和单元，背面有「记住」。
 * node tools/check-yuwen-cards.js
 */
require('../js/yuwen-cards.js')
require('../js/pinyin-flash.js')
require('../js/shizi-shi-data.js')
const S = globalThis.SumSum
const Y = S.yuwenCards
const F = S.pinyinFlash

let pass = 0
const bad = []
function ok(name, cond, info) {
  if (cond) pass++
  else bad.push(name + (info === undefined ? '' : '：' + JSON.stringify(info)))
}

// 1、2. 字段
const ids = new Set()
for (const c of Y.CARDS) {
  ok(c.id + '：id 不重', !ids.has(c.id))
  ids.add(c.id)
  ok(c.id + '：课本、单元对', !!Y.BOOKS[c.book] && c.unit >= 1 && c.unit <= 8)
  ok(c.id + '：正面有大字和问题', !!(c.front.big && c.front.ask))
  ok(c.id + '：问题以问号或句号结尾', /[？。]$/.test(c.front.ask), c.front.ask)
  ok(c.id + '：背面有答案', !!c.back.big)
  ok(c.id + '：背面至少两行', ['key', 'words', 'pitfall'].filter(k => c.back[k]).length >= 2)
  ok(c.id + '：正面大字不超过 22 个字', [...c.front.big].length <= 22, c.front.big)
  const vals = Object.values(c.front).concat(Object.values(c.back)).join('')
  ok(c.id + '：没有半角标点', !/[,?!;:]/.test(vals), vals.match(/.{0,6}[,?!;:].{0,6}/g))
}
for (const b of Object.keys(Y.BOOKS)) {
  for (let u = 1; u <= 8; u++) ok(b + ' 第 ' + u + ' 单元有卡', Y.unitCards(b, u).length >= 3, Y.unitCards(b, u).length)
  ok(b + '：全套至少 30 张', Y.bookCards(b).length >= 30)
}

// 3. 古诗卡：上下句都能在课本古诗（js/shizi-shi-data.js）里找到（课文古诗）；日积月累的诗不在那张表里，跳过
const SHI = S.shiziShiData
const poemText = JSON.stringify(SHI || {})
for (const c of Y.CARDS.filter(c => /^古诗 · /.test(c.title))) {
  const lines = (c.front.big + c.back.big).replace(/[，。]/g, '|').split('|').filter(Boolean)
  ok(c.id + '：古诗句子和课本古诗表一致', lines.every(l => poemText.includes(l)), lines.filter(l => !poemText.includes(l)))
}

// 4. 挑卡
for (const b of Object.keys(Y.BOOKS)) {
  for (let u = 1; u <= 8; u++) {
    for (const per of [4, 6]) {
      const p = Y.pick(b, u, '2026-12-01', per)
      const name = b + ' 第 ' + u + ' 单元 一页 ' + per
      const avail = Y.CARDS.filter(c => (c.book === b && c.unit <= u) || (b === 'rj2b' && c.book === 'rj2a')).length
      ok(name + '：凑满一页（不够时有几张放几张）', p.length === Math.min(per, avail))
      ok(name + '：不重复', new Set(p.map(x => x.card.id)).size === p.length)
      const nUnit = Math.min(per, Y.unitCards(b, u).length)
      ok(name + '：本单元的卡在前', p.slice(0, nUnit).every(x => x.why === 'unit' && x.card.unit === u))
      ok(name + '：复习的只用前面学过的', p.filter(x => x.why === 'review').every(x => {
        const c = Y.BY_ID[x.card.id]
        return (c.book === b && c.unit < u) || (b === 'rj2b' && c.book === 'rj2a')
      }))
    }
  }
}
ok('二下第一单元也复习二上', Y.pick('rj2b', 1, '2026-12-01', 6).some(x => Y.BY_ID[x.card.id].book === 'rj2a') || Y.unitCards('rj2b', 1).length >= 6)
ok('二上第一单元不够一页时只放本单元（没有前面的）', Y.pick('rj2a', 1, '2026-12-01', 6).every(x => x.why === 'unit'))
ok('隔天复习的卡会换', JSON.stringify(Y.pick('rj2a', 8, '2026-12-01', 6)) !== JSON.stringify(Y.pick('rj2a', 8, '2026-12-02', 6)) ||
  JSON.stringify(Y.pick('rj2a', 8, '2026-12-01', 6)) !== JSON.stringify(Y.pick('rj2a', 8, '2026-12-03', 6)))

// 5. 纸样
const html = F.sheets(Y.bookCards('rj2a').map(Y.resolve), { size: 'm', title: '语文闪卡' })
ok('二上全套能出页', html.length === Math.ceil(Y.bookCards('rj2a').length / 6))
ok('角上写课本和单元', html[0].includes('统编二上 · 第一单元 · '))
ok('背面有「记住」行', html.join('').includes('<b>记住</b>'))

console.log(pass + ' 项通过' + (bad.length ? '，' + bad.length + ' 项不通过：' : ''))
bad.slice(0, 40).forEach(b => console.log('  ✗ ' + b))
process.exit(bad.length ? 1 : 0)
