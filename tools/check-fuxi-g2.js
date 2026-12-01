/* 二年级数学复习卷（js/fuxi-g2.js）校验：node tools/check-fuxi-g2.js */
'use strict'
const G = require('../js/fuxi-g2.js')

let fails = 0
let n = 0
function ok(name, cond, extra) {
  n++
  if (!cond) { fails++; console.log('✗ ' + name + (extra !== undefined ? '  ' + JSON.stringify(extra).slice(0, 300) : '')) }
}

ok('口诀：二三得六', G.koujue(3, 2) === '二三得六')
ok('口诀：三七二十一', G.koujue(3, 7) === '三七二十一')
ok('口诀：五五二十五', G.koujue(5, 5) === '五五二十五')
ok('口诀：九九八十一', G.koujue(9, 9) === '九九八十一')
ok('口诀：二五一十、四五二十', G.koujue(2, 5) === '二五一十' && G.koujue(5, 4) === '四五二十')

const sc5 = G.scopeOf('bsd2a', 5)
ok('期中默认考到乘法口诀（一）', G.SCOPES.bsd2a.units[G.SCOPES.bsd2a.midterm] === '第四单元 乘法口诀（一）' && sc5.mulMax === 5 && !sc5.div && !sc5.money)
const scF = G.scopeOf('bsd2a', 12)
ok('期末全册：6～9 的口诀、除法、元角都有', scF.mulMax === 9 && scF.div && scF.money && scF.dir && scF.app)

function evalCalc(stem) {
  const e = stem.replace(/ =$/, '').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-')
  return Function('return (' + e + ')')()
}

const scR = G.scopeOf('rj2a', 3)
ok('人教二上期中默认考到 1～6 的表内除法：口诀到 6、有除法、没有几倍和元角', G.SCOPES.rj2a.units[G.SCOPES.rj2a.midterm] === '第三单元 1～6 的表内除法' && scR.mulMax === 6 && scR.div && !scR.times && !scR.money && !scR.measure)
const scRF = G.scopeOf('rj2a', 8)
ok('人教二上期末全册：口诀到 9、东南西北、厘米和米、分类', scRF.mulMax === 9 && scRF.dir && scRF.measure && scRF.classify && !scRF.app && !scRF.flip)

let bad = []
const RANGES = { bsd2a: [1, 3, 4, 5, 7, 9, 10, 12], rj2a: [1, 2, 3, 4, 5, 7, 8] }
for (const book of Object.keys(RANGES)) {
for (let seed = 1; seed <= 300; seed++) {
  for (const kind of ['mid', 'final']) {
    for (const level of ['base', 'up']) {
      for (const upTo of RANGES[book]) {
        const p = G.build({ book, kind, level, seed, upTo })
        const sc = p.scope
        if (p.total !== 100) bad.push(['总分', p.total, kind, level, upTo])
        p.sections.forEach(sec => sec.items.forEach(q => {
          const all = q.stem + ' ' + (q.answer || '') + ' ' + (q.opts || []).join(' ')
          if (q.answer == null || /NaN|undefined|null/.test(all)) bad.push(['空答案', sec.id, q.stem])
          if (sec.id === 'calc') {
            const v = evalCalc(q.stem)
            if (String(v) !== q.answer || v < 0 || !Number.isInteger(v)) bad.push(['口算答案', q.stem, q.answer])
            if (/÷/.test(q.stem) && !sc.div) bad.push(['没学除法就出了除法', upTo, q.stem])
            const m = /(\d+) × (\d+)/.exec(q.stem)
            if (m && Math.min(+m[1], +m[2]) > sc.mulMax) bad.push(['口诀超范围', upTo, q.stem])
            if (/[+−]/.test(q.stem) && v > 100) bad.push(['超过 100', q.stem])
            if (m && !sc.kjFull && Math.max(+m[1], +m[2]) > sc.mulMax) bad.push(['人教：另一个乘数超过学过的口诀', upTo, q.stem])
            const d = /(\d+) ÷ (\d+)/.exec(q.stem)
            if (d && !sc.kjFull && (+d[2] > sc.mulMax || +d[1] / +d[2] > sc.mulMax)) bad.push(['人教：除法超过学过的口诀', upTo, q.stem])
          }
          if (sec.id === 'shu') {
            const v = evalCalc(q.stem)
            if (String(v) !== q.answer || v < 0 || v > 100) bad.push(['竖式答案', q.stem, q.answer])
          }
          if (sec.id === 'fill' || q.kind === 'fill') {
            const holes = (q.stem.match(/\{\}/g) || []).length
            if (holes !== (q.blanks || 1)) bad.push(['空数对不上', q.stem, q.blanks])
            if (/÷/.test(q.stem) && !sc.div) bad.push(['填空里没学除法就出了除法', upTo, q.stem])
            const mm = /(\d) × \[\] < (\d+)，\[\] 里最大能填/.exec(q.stem)
            if (mm && Number(q.answer) !== Math.floor((+mm[2] - 1) / +mm[1])) bad.push(['最大能填几', q.stem, q.answer])
          }
          if (sec.id === 'cmp') {
            if (!/^[><=]$/.test(q.answer)) bad.push(['比大小答案', q.stem, q.answer])
          }
          if (sec.id === 'choose') {
            if (!q.opts.some(o => o.indexOf(q.answer) === 0)) bad.push(['选择答案不在选项里', q.stem])
            if ((q.stem.match(/\{\}/g) || []).length !== 1) bad.push(['选择题括号', q.stem])
          }
          if (/……/.test(all)) bad.push(['出现了余数', q.stem])
          if (!sc.times && /倍/.test(all)) bad.push(['没学几倍就出了几倍', book, upTo, q.stem])
          if (!sc.money && /\d 元|\d 角/.test(all)) bad.push(['没学元角就出了元角', book, upTo, q.stem])
          if (!sc.mulMax && /×|÷/.test(q.stem)) bad.push(['没学乘法就出了乘除', book, upTo, q.stem])
          if (q.fig && q.fig.type === 'seg' && !(q.fig.cm >= 3 && q.fig.cm <= 9 && String(q.answer) === q.fig.cm + ' 厘米')) bad.push(['线段', q.fig])
        }))
        const judge = p.sections.filter(s => s.id === 'judge')[0]
        if (level === 'up' && judge) bad.push(['提高卷不出判断'])
        if (judge) {
          const yes = judge.items.filter(q => q.answer === '√').length
          if (yes === 0 || yes === judge.items.length) bad.push(['判断全对或全错', upTo])
        }
        if (!p.sections.some(s => s.id === 'shu')) bad.push(['没有竖式'])
        if (sc.measure && !p.sections.some(s => s.id === 'draw')) bad.push(['学了测量没有量一量'])
        if (!p.bonus || p.bonus.items.length !== 2) bad.push(['附加题'])
      }
    }
  }
}
}
ok('北师大、人教二上 × 300 个种子 × 期中期末 × 两套 × 各范围：满分 100、答案都对、不超范围', bad.length === 0, bad.slice(0, 5))
const mr = G.build({ book: 'rj2a', kind: 'mid', seed: 5, must: ['7 × 8', '3 × 6', '18 ÷ 3', '3 × 9'] })
const kr = mr.sections[0].items.filter(q => q.review).map(q => q.key)
ok('人教期中：3 × 6、18 ÷ 3 混进来，7 × 8、3 × 9 超范围不放', kr.indexOf('3 × 6') >= 0 && kr.indexOf('18 ÷ 3') >= 0 && kr.indexOf('7 × 8') < 0 && kr.indexOf('3 × 9') < 0, kr)

/* 同一个种子出同一张；不同种子不一样 */
const a1 = JSON.stringify(G.build({ book: 'bsd2a', kind: 'final', seed: 42 }))
const a2 = JSON.stringify(G.build({ book: 'bsd2a', kind: 'final', seed: 42 }))
const a3 = JSON.stringify(G.build({ book: 'bsd2a', kind: 'final', seed: 43 }))
ok('同种子同卷、换种子换卷', a1 === a2 && a1 !== a3)

/* 两套一起：卷二避开卷一的口算 */
const one = G.build({ book: 'bsd2a', kind: 'final', seed: 9, level: 'base' })
const keys = one.sections[0].items.map(q => q.key)
const two = G.build({ book: 'bsd2a', kind: 'final', seed: 9 * 13 + 7, level: 'up', avoid: keys })
ok('卷二的口算不和卷一重复', two.sections[0].items.every(q => keys.indexOf(q.key) < 0) && two.total === 100)

/* 错题本的口算：范围内的混进来，超范围的不放 */
const m = G.build({ book: 'bsd2a', kind: 'mid', seed: 5, must: ['7 × 8', '3 × 4', '36 ÷ 4'] })
const ks = m.sections[0].items.filter(q => q.review).map(q => q.key)
ok('期中：3 × 4 混进来，7 × 8 和除法超范围不放', ks.indexOf('3 × 4') >= 0 && ks.indexOf('7 × 8') < 0 && ks.indexOf('36 ÷ 4') < 0, ks)

/* 错题练习卷只出那几种 */
const only = G.build({ book: 'bsd2a', kind: 'final', seed: 5, only: ['shu', 'word'] })
ok('错题练习卷只出列竖式和解决问题、没有附加题', only.sections.map(s => s.id).join() === 'shu,word' && !only.bonus)

console.log(fails ? '✗ 二年级数学复习卷 ' + fails + ' 条没过（共 ' + n + ' 条）' : '✓ 二年级数学复习卷全部通过（' + n + ' 条）')
process.exit(fails ? 1 : 0)
