/**
 * 奥数综合复习卷排题（planComposite，2026-12-02 站长定）校验。用法：node tools/check-aoshu-plan.js
 *
 * 每 5 道：① 到期错题（按课 + 题型）最多 3 道 ② 新学的课 1 道 ③ 其余最久没上纸的题型先出，
 * 等复查的往后；勾选范围外的不出；同一课尽量不挨着。
 */
'use strict'

globalThis.window = globalThis
require('../js/aoshu-topics.js')
var U = globalThis.SumSum.aoshu.util

var failed = 0
function check(ok, msg) {
  if (!ok) {
    failed++
    console.error('✗ ' + msg)
  }
}

function units(spec) {
  var out = []
  Object.keys(spec).forEach(function (t) {
    spec[t].forEach(function (v) { out.push({ topic: t, variant: v }) })
  })
  return out
}
function run(o, seed) {
  return U.withSeed(seed || 1, function () { return U.planComposite(o) })
}
function keys(plan, kind) {
  return plan.filter(function (x) { return !kind || x.kind === kind }).map(function (x) { return x.topic + ':' + x.variant })
}

var scope = units({ a: ['x', 'y', 'z'], b: ['x', 'y'], c: ['x', 'y', 'z'], d: ['x'], e: ['x', 'y'], f: ['x', 'y'] })

/* 到期错题优先、最多 3 道 */
var p = run({ units: scope, due: ['a:y', 'c:z', 'b:x', 'e:y'], count: 5 })
check(p.length === 5, '题量 ' + p.length)
check(keys(p, 'review').sort().join() === 'a:y,b:x,c:z', '到期的前 3 个进卷 ' + keys(p, 'review'))
/* 今天刚到期的排在前面由 reviewDue 保证；这里按给的顺序取 */
p = run({ units: scope, due: ['e:y', 'a:y'], count: 5 })
check(keys(p, 'review').sort().join() === 'a:y,e:y', '不足 3 个全进')

/* 范围外的错题不出（去掉的课 / 题型），勾回来再出 */
p = run({ units: units({ a: ['x', 'z'], b: ['x', 'y'] }), due: ['a:y', 'c:z'], count: 5 })
check(keys(p, 'review').length === 0, '范围外的错题不出 ' + keys(p, 'review'))

/* 老纸整课一条：挑这课里最久没上纸的题型 */
p = run({ units: scope, due: ['c'], last: { 'c:x': '2026-12-01', 'c:y': '2026-11-20', 'c:z': '2026-11-28' }, count: 5 })
check(keys(p, 'review').join() === 'c:y', '整课到期挑最久没练的题型 ' + keys(p, 'review'))

/* 新学的课：每 5 道 1 道；已有它的复习题就不再加 */
p = run({ units: scope, newest: 'f', count: 5 })
check(keys(p, 'new').length === 1 && p.filter(function (x) { return x.topic === 'f' }).length === 1, '新课 1 道 ' + keys(p))
p = run({ units: scope, newest: 'f', due: ['f:y'], count: 5 })
check(keys(p, 'new').length === 0 && p.filter(function (x) { return x.topic === 'f' }).length === 1, '新课已有复习题不再加')
p = run({ units: scope, newest: 'f', count: 10 })
check(keys(p, 'new').length === 2, '10 道新课 2 道')

/* 轮换：最久没上纸的先出（从没上过的最先），等复查的往后 */
var last = {}
scope.forEach(function (u) { last[u.topic + ':' + u.variant] = '2026-12-01' })
last['d:x'] = '2026-11-01'
last['b:y'] = '2026-11-05'
p = run({ units: scope, last: last, count: 2 })
check(keys(p).sort().join() === 'b:y,d:x', '最久没练的先出 ' + keys(p))
p = run({ units: scope, last: last, waiting: ['d:x'], count: 2 })
check(keys(p).indexOf('d:x') < 0 && keys(p).indexOf('b:y') >= 0, '等复查的往后 ' + keys(p))
p = run({ units: scope, last: last, waiting: ['d'], count: 2 })
check(keys(p).indexOf('d:x') < 0, '老纸整课在等复查也往后')

/* 每 5 道里同一课尽量只出一次（范围够大时） */
for (var seed = 1; seed < 40; seed++) {
  p = run({ units: scope, count: 5 }, seed)
  var ts = p.map(function (x) { return x.topic })
  check(new Set(ts).size === 5, '5 道 5 课 seed=' + seed + ' ' + ts)
}

/* 范围比题量小：从头再轮，不缺题、同一课不挨着 */
var small = units({ a: ['x', 'y'], b: ['x'] })
for (seed = 1; seed < 40; seed++) {
  p = run({ units: small, count: 5 }, seed)
  check(p.length === 5, '小范围也出满')
  var adj = 0
  for (var i = 1; i < p.length; i++) if (p[i].topic === p[i - 1].topic) adj++
  check(adj <= 1, '同一课尽量不挨着 seed=' + seed + ' ' + keys(p))
}

/* 种子相同结果相同 */
check(JSON.stringify(run({ units: scope, due: ['a:y'], newest: 'f', count: 10 }, 7)) ===
  JSON.stringify(run({ units: scope, due: ['a:y'], newest: 'f', count: 10 }, 7)), '可复现')

/* 暂不出题的课（2026-12-23）：不提示挑战它，接着看后面的；名单清空就恢复 */
var A = globalThis.SumSum.aoshu
check(A.isPaused('qiaosuanjj') && !A.isPaused('qiaosuan'), '暂不出题的只有巧算加减法（进阶）')
var at = A.OUTLINE.map(function (o) { return o.id }).indexOf('qiaosuanjj')
var learned = {}
A.OUTLINE.forEach(function (o, i) { if (i < at || (!o.adv && o.stage === 'L1')) learned[o.id] = 1 })
var has = function (id) { return !!learned[id] }
var adv = A.advReady(has)
check(adv && adv.id !== 'qiaosuanjj', '跳过它，提示后面的进阶课 ' + JSON.stringify(adv))
var keep = A.PAUSED.splice(0)
check(A.advReady(has).id === 'qiaosuanjj', '名单清空后又提示它')
keep.forEach(function (id) { A.PAUSED.push(id) })

/* 空范围 */
check(run({ units: [], count: 5 }).length === 0, '空范围')

if (failed) {
  console.error(failed + ' 项不通过')
  process.exit(1)
}
console.log('✓ 奥数综合复习卷排题通过')
