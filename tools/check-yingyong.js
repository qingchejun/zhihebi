/* 二年级应用题专项（js/yingyong.js）校验：node tools/check-yingyong.js */
'use strict'
const Y = require('../js/yingyong.js')
require('../js/kousuan-tags.js')
const KT = globalThis.SumSum.kousuanTags
let fails = 0
let n = 0
function ok(name, cond, extra) {
  n++
  if (!cond) { fails++; console.log('✗ ' + name + (extra !== undefined ? '  ' + JSON.stringify(extra).slice(0, 400) : '')) }
}

/* 单元名和口算那份一字不差（「学到」两边说的是同一个单元） */
for (const b of Object.keys(Y.SCOPES)) {
  ok(b + ' 单元名同口算', JSON.stringify(Y.SCOPES[b].units.slice(1)) === JSON.stringify(KT.BOOKS[b].units.map(u => u[0])))
  Object.keys(Y.SCOPES[b].at).forEach(t => ok(b + ' 题型存在 ' + t, !!Y.TYPES[t]))
}
Object.keys(Y.TYPES).forEach(t => ok('题型有课本用到 ' + t, Object.keys(Y.SCOPES).some(b => Y.SCOPES[b].at[t] != null)))

const calc = e => Function('return (' + e.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-') + ')')()
const bad = {}
const flag = (k, v) => { (bad[k] = bad[k] || []).push(v) }

/* 逐个式子算一遍；再看题里的数、口诀范围、答句 */
function checkItem(it, sc, where) {
  const all = [it.stem, it.answer, it.say, it.tip].join(' ')
  if (/undefined|NaN|null|\{|\}/.test(all)) flag('有空值', [where, all])
  if (!/？$/.test(it.stem)) flag('题目不是问句结尾', it.stem)
  if (!/。$/.test(it.say)) flag('答句没有句号', it.say)
  if (it.answer.length > 80) flag('算式太长', it.answer)
  const steps = it.answer.split('，').filter(s => /=/.test(s) && !/^1 米/.test(s))
  if (!steps.length) flag('没有算式', it.answer)
  let last = null
  steps.forEach(s => {
    const m = /^([\d\s+−×÷]+) = (\d+)(?:（.+?）)?(?:……(\d+)（.+?）)?$/.exec(s)
    if (!m) return flag('式子看不懂', s)
    const l = m[1].trim()
    const v = calc(l)
    if (m[3]) {
      const d = /^(\d+) ÷ (\d+)$/.exec(l)
      if (!d || +d[2] * +m[2] + +m[3] !== +d[1] || +m[3] >= +d[2]) flag('余数不对', s)
      if (!sc.types.includes('yy-rem')) flag('没学有余数就出了', [where, s])
    } else if (v !== +m[2]) flag('得数不对', s)
    if (v < 0) flag('负数', s)
    const nums = l.match(/\d+/g).map(Number)
    if (!sc.big && nums.concat(+m[2]).some(x => x > 100)) flag('超过 100', [where, s])
    if (nums.concat(+m[2]).some(x => x > 1500)) flag('太大', s)
    /* 连加连减中间也不能出负数 */
    let run = null
    l.split(' ').forEach((t, i, a) => { if (i === 0) run = +t; else if (i % 2 === 0 && /[+−]/.test(a[i - 1]) && !/[×÷]/.test(l)) { run += a[i - 1] === '+' ? +t : -t; if (run < 0) flag('中间负数', s) } })
    let k
    if ((k = /(\d+) × (\d+)/.exec(l)) && (Math.min(+k[1], +k[2]) > sc.mul || Math.max(+k[1], +k[2]) > sc.other)) flag('口诀超范围', [where, s])
    if ((k = /(\d+) ÷ (\d+)/.exec(l))) {
      if (!sc.div) flag('没学除法就出了', [where, s])
      if (Math.min(+k[2], +m[2]) > sc.mul || Math.max(+k[2], +m[2]) > 9) flag('除法超口诀', [where, s])
    }
    last = +m[2]
  })
  /* 第一步用到的数都在题里（或是 1 米换的 100） */
  const first = steps[0] && steps[0].split(' = ')[0].match(/\d+/g)
  const inStem = it.stem.match(/\d+/g) || []
  ;(first || []).forEach(x => { if (!inStem.includes(x) && !(x === '100' && /1 米/.test(it.stem)) && !(x === '7' && /星期/.test(it.stem)) && it.unit !== 'yy-cycle') flag('算式里的数题里没有', [it.stem, it.answer]) })
  /* 答句里的数是算出来的（够不够、什么颜色这类没有数） */
  if (!['yy-cycle'].includes(it.unit)) (it.say.match(/\d+/g) || []).forEach(x => { if (!(it.answer.match(/\d+/g) || []).includes(x)) flag('答句的数对不上', [it.answer, it.say]) })
}

const shapes = {}
for (const book of Object.keys(Y.SCOPES)) {
  for (let u = 1; u < Y.SCOPES[book].units.length; u++) {
    const sc = Y.scopeOf(book, u)
    for (const level of ['base', 'up']) {
      for (let seed = 1; seed <= 400; seed++) {
        const p = Y.build({ book, upTo: u, level, seed })
        const items = p.sections[0].items
        if (items.length !== Y.COUNT) flag('题数', [book, u, level, items.length])
        if (new Set(items.map(i => i.stem)).size !== items.length) flag('一页有重题', items.map(i => i.stem))
        items.forEach(it => {
          if (!sc.types.includes(it.unit)) flag('超出单元', [book, u, it.unit])
          checkItem(it, sc, book + u + level)
          ;(shapes[it.unit + level] = shapes[it.unit + level] || new Set()).add(it.stem.replace(/\d+/g, '#').slice(0, 24))
        })
        /* 正在学的占一多半 */
        const nf = items.filter(i => sc.fresh.includes(i.unit)).length
        if (sc.fresh.length && nf < 3) flag('正在学的不到 3 道', [book, u, nf])
      }
      for (const type of sc.types) for (let seed = 1; seed <= 40; seed++) {
        const it = Y.build({ book, upTo: u, level, seed, type }).sections[0].items
        if (it.length !== Y.COUNT || it.some(x => x.unit !== type)) flag('单练一种', [book, u, type, it.length])
        it.forEach(x => checkItem(x, sc, book + u + level + type))
      }
    }
  }
}
Object.keys(bad).forEach(k => ok(k + '（' + bad[k].length + ' 处）', false, bad[k].slice(0, 3)))

/* 同一个种子出同一张；错过的题型先出；错题练习卷只出指定题型 */
const J = JSON.stringify
ok('同种子同一张', J(Y.build({ book: 'bsd2b', upTo: 3, seed: 9 })) === J(Y.build({ book: 'bsd2b', upTo: 3, seed: 9 })))
ok('不同种子不一样', J(Y.build({ book: 'bsd2b', upTo: 3, seed: 9 })) !== J(Y.build({ book: 'bsd2b', upTo: 3, seed: 10 })))
let must = 0
for (let s = 1; s <= 50; s++) if (Y.build({ book: 'bsd2b', upTo: 8, seed: s, must: ['yy-bei'] }).sections[0].items.some(i => i.unit === 'yy-bei')) must++
ok('错过的题型每张都有', must === 50, must)
const w = Y.build({ book: 'bsd2b', upTo: 11, seed: 3, only: ['yy-rem', 'yy-round'] })
ok('错题练习卷只出错过的', w.sections[0].items.every(i => ['yy-rem', 'yy-round'].includes(i.unit)) && /错题练习/.test(w.title))
ok('北师大第一单元不出乘除', Y.scopeOf('bsd2a', 1).types.join() === 'yy-sum,yy-cmp')
ok('人教二上没有「几倍」', !Y.scopeOf('rj2a', 8).types.includes('yy-bei'))
ok('1 月默认全册', Y.guessUnit('bsd2a', new Date(2027, 0, 5)) === 12 && Y.guessUnit('bsd2b', new Date(2027, 2, 9)) === 3)

console.log(fails ? '\n✗ 有 ' + fails + ' 项没通过' : '✓ 二年级应用题：全部通过（' + n + ' 项，' + Object.keys(Y.TYPES).length + ' 种题型）')
process.exit(fails ? 1 : 0)
