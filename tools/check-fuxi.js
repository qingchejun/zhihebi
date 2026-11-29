/* 复习卷出题（js/fuxi-core.js）：范围按版本单元走、答案算得对、同种子同一张、错题混进来、总分。node tools/check-fuxi.js */
'use strict'
require('../js/fuxi-core.js')
const F = globalThis.SumSum.fuxi
let ok = 0, bad = 0
function check(name, cond, extra) {
  if (cond) { ok++; console.log('✓', name) } else { bad++; console.log('✗', name, extra === undefined ? '' : JSON.stringify(extra)) }
}
const ev = s => { /* 「3 + 4 − 2」这样的算式求值 */
  const t = String(s).replace(/=.*$/, '').trim().split(' ')
  let v = Number(t[0])
  for (let i = 1; i < t.length; i += 2) v = t[i] === '+' ? v + Number(t[i + 1]) : v - Number(t[i + 1])
  return v
}
const nums = s => (String(s).match(/\d+/g) || []).map(Number)

const s3 = F.scopeOf('bsd1a', 3)
check('北师大一上考到第三单元：认数到 10、加减到 5、有分类、有位置、没连加连减', s3.countMax === 10 && s3.calcMax === 5 && s3.sort && s3.position && !s3.chain, s3)
const s4 = F.scopeOf('bsd1a', 4)
check('考到第四单元：加减到 10、有连加连减', s4.calcMax === 10 && s4.chain, s4)
check('北师大期中默认考到第三单元', F.scopeOf('bsd1a').upTo === 3)
check('人教一上考到第二单元：加减到 10、没有分类', F.scopeOf('rj1a', 2).calcMax === 10 && !F.scopeOf('rj1a', 2).sort)
check('考到第一单元（只认数）：不出加减', F.scopeOf('bsd1a', 1).calcMax === 0)

/* 一道口算在不在范围里：10 以内加减；考到 11～20 加十几加减几（不进位不退位）；考到进位加法加两个一位数相加 */
function calcOk(sc, a, op, b) {
  const ans = op === '+' ? a + b : a - b
  if (ans < 0) return false
  if (Math.max(a, b, ans) <= sc.calcMax) return true
  if (sc.carry && op === '+' && a <= 9 && b <= 9) return true
  if (sc.teen && a >= 10 && a <= 19 && ans <= 20) return op === '+' ? (a === 10 || (a % 10) + b <= 9) : (b === a - 10 || b <= a % 10)
  return false
}
const CASES = [['bsd1a', 3, 'mid'], ['bsd1a', 4, 'mid'], ['bsd1a', 1, 'mid'], ['bsd1a', 2, 'mid'], ['rj1a', 2, 'mid'], ['rj1a', 1, 'mid'],
  ['bsd1a', 5, 'final'], ['bsd1a', 2, 'final'], ['rj1a', 6, 'final'], ['rj1a', 4, 'final'], ['rj1a', 3, 'final'], ['rj1a', 1, 'final']]
for (const [book, upTo, kind] of CASES) {
  for (const level of ['base', 'up']) {
    for (let seed = 1; seed <= 200; seed++) {
      const p = F.build({ book, upTo, kind, level, seed })
      const sc = p.scope
      const all = p.sections.flatMap(s => s.items).concat(p.bonus.items)
      const problems = []
      for (const s of p.sections.concat([p.bonus])) {
        for (const q of s.items) {
          if (!q.stem || q.answer === undefined || q.answer === '' || /NaN|undefined/.test(q.stem + q.answer)) problems.push(['空', q])
          if (q.kind === 'calc') {
            if (ev(q.stem) !== Number(q.answer)) problems.push(['算错', q])
            const t = q.stem.replace(/ =$/, '').split(' ')
            if (t.length === 3 && !calcOk(sc, Number(t[0]), t[1], Number(t[2]))) problems.push(['超范围', q])
            if (t.length > 3 && Math.max(...nums(q.stem), Number(q.answer)) > sc.calcMax) problems.push(['连加减超范围', q])
          }
          if (q.kind === 'cmp') {
            const [l, r] = q.stem.split(' ○ ')
            const lv = ev(l), rv = ev(r)
            if ((lv > rv ? '>' : lv < rv ? '<' : '=') !== q.answer) problems.push(['比错', q])
            for (const side of [l, r]) { const t = side.split(' '); if (t.length === 3 && !calcOk(sc, Number(t[0]), t[1], Number(t[2]))) problems.push(['比大小超范围', q]) }
          }
          if (q.kind === 'sign') {
            const n = nums(q.stem)
            if ((q.answer === '+' ? n[0] + n[1] : n[0] - n[1]) !== n[2]) problems.push(['符号错', q])
          }
          if (q.kind === 'pic' || q.kind === 'word') {
            /* 每一步算式都查（两步题「10 − 9 = 1，10 + 1 = 11」第二步超范围就是这样漏掉的） */
            const steps = [...q.answer.matchAll(/(\d+(?: [+−] \d+)+) = (\d+)/g)]
            if (!steps.length) problems.push(['列式错', q])
            for (const m of steps) {
              if (ev(m[1]) !== Number(m[2])) problems.push(['列式错', q])
              if (ev(m[1]) < 0 || ev(m[1]) > Math.max(sc.numMax, 10) || Math.max(...nums(m[1])) > Math.max(sc.numMax, 10)) problems.push(['结果超范围', q])
            }
          }
          if (q.kind === 'judge' && !/^[√×]$/.test(q.answer)) problems.push(['判断答案', q])
          if (q.kind === 'judge') {
            const m = q.stem.match(/^(\d+ [+−] \d+) = (\d+)。/)
            if (m && (ev(m[1]) === Number(m[2])) !== (q.answer === '√')) problems.push(['判断判错', q])
          }
          if (q.kind === 'clock' && !/^\d+ 时半?$/.test(q.answer)) problems.push(['钟表答案', q])
          if (q.kind === 'fill' && (q.stem.match(/\{\}/g) || []).length !== (q.blanks || 1)) problems.push(['空数不对', q])
          if (q.kind === 'fill' && Math.max(0, ...nums(q.stem), ...nums(q.answer)) > Math.max(sc.countMax, sc.numMax, 10)) problems.push(['填空超范围', q])
          if (q.kind === 'choose' && !/^[①②③④]$/.test(q.answer)) problems.push(['选择答案', q])
        }
      }
      if (problems.length) { check(book + ' ' + kind + ' ' + level + ' ' + upTo + ' 种子 ' + seed + ' 题目都对', false, problems.slice(0, 3)); break }
      const zeroCalc = (p.sections[0] && p.sections[0].items[0].kind === 'calc') ? p.sections[0].items.filter(q => / 0( |$)|^0 /.test(q.key) || q.answer === '0').length : 0
      if (zeroCalc > 2) { check(book + ' 种子 ' + seed + ' 带 0 的口算不超过 2 道', false, zeroCalc); break }
      if (sc.calcMax && p.total !== 100) { check(book + ' ' + kind + ' ' + level + ' 满分 100', false, p.total); break }
      if (seed === 200) check(book + ' ' + (kind === 'final' ? '期末' : '期中') + (level === 'up' ? '提高' : '基础') + '卷考到第 ' + upTo + ' 单元：200 张卷的答案全对、不超范围', true)
      if (seed === 1 && book === 'bsd1a' && upTo === 3 && level === 'base') {
        check('北师大期中卷满分 100 分', p.total === 100, p.total)
        const want = ['直接写得数', '填一填', '>', '+', '选一选', '看图列式', '画一画', '解决问题']
        check('大题按真卷顺序', p.sections.length === want.length && p.sections.every((s, i) => s.title.includes(want[i])), p.sections.map(s => s.title))
        check('有分一分', all.some(q => q.fig && q.fig.type === 'seq'))
      }
    }
  }
}
const fb = F.build({ book: 'bsd1a', kind: 'final', seed: 2 })
check('北师大期末默认考全册、有认钟表和判断、没有填符号', fb.scope.upTo === 5 && fb.sections.some(s => s.id === 'clock') && fb.sections.some(s => s.id === 'judge') && !fb.sections.some(s => s.id === 'sign'), fb.sections.map(s => s.id))
check('北师大期末有位置（左右第几）', fb.sections[1].items.some(q => q.stem.includes('从左往右')))
const rf = F.build({ book: 'rj1a', kind: 'final', seed: 2 })
check('人教期末考到复习与关联，口算有进位加法、没有钟表', rf.scope.upTo === 6 && rf.sections[0].items.some(q => / \+ /.test(q.key) && Number(q.answer) > 10) && !rf.sections.some(s => s.id === 'clock'))
const up = F.build({ book: 'bsd1a', kind: 'final', level: 'up', seed: 2 })
check('提高卷：标题写明、口算少一些、解决问题多一些', /（二）提高/.test(up.title) && up.sections[0].items.length < fb.sections[0].items.length && up.sections.filter(s => s.id === 'word')[0].items.length > fb.sections.filter(s => s.id === 'word')[0].items.length)
const both = F.build({ book: 'bsd1a', kind: 'final', level: 'up', seed: 9, avoid: fb.sections[0].items.map(q => q.key) })
check('卷二避开卷一的口算', !both.sections[0].items.some(q => fb.sections[0].items.some(x => x.key === q.key)))
const a = JSON.stringify(F.build({ book: 'bsd1a', seed: 7 }))
check('同一个种子出同一张', a === JSON.stringify(F.build({ book: 'bsd1a', seed: 7 })))
check('换种子换一张', a !== JSON.stringify(F.build({ book: 'bsd1a', seed: 8 })))
const pm = F.build({ book: 'bsd1a', upTo: 3, seed: 3, must: ['3 + 2', '4 − 1', '9 + 4', '2 + 2 + 1', '5 − 5'] })
const calc = pm.sections[0].items
check('错题本里的口算混进直接写得数（范围外、两步的不放）', ['3 + 2', '4 − 1', '5 − 5'].every(k => calc.some(q => q.key === k && q.review)) && !calc.some(q => q.key === '9 + 4') && calc.length >= 16, calc.map(q => q.key))
const only = F.build({ book: 'bsd1a', upTo: 3, seed: 4, only: ['fill', 'word'] })
check('错题练习卷只出点名的题型、不带附加题', only.sections.map(s => s.id).join() === 'fill,word' && !only.bonus, only.sections.map(s => s.id))
const tagged = F.build({ book: 'rj1a', upTo: 2, seed: 9 })
check('每道题带题型', tagged.sections.every(s => F.TAGS[s.id] && s.items.every(q => q.tag === s.id)))
check('人教版期中卷也是 100 分', tagged.total === 100, tagged.total)
check('未知版本返回空', F.build({ book: 'xx' }) === null)
console.log(bad ? '✗ ' + bad + ' 条没过' : '✓ 复习卷出题全部通过（' + ok + ' 条）')
process.exit(bad ? 1 : 0)
