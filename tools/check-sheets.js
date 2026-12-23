/**
 * 纸记录（扫码登记）校验脚本。用法：node tools/check-sheets.js
 *
 * 压住：纸号稳定、60 天清理、按错题自动定档、待打分列表（只练习四板块、2 天内、按板块）与历史、
 * 全对 / 点错题提交、拼音提交换算、口算按错题调整下一张、奥数作用与撤回。游戏 2026-11-27 起不打分。
 */
'use strict'

require('../js/sheets-core.js')
var C = globalThis.SumSum.sheetsCore

var problems = []
function check(cond, msg) {
  if (!cond) problems.push(msg)
}
var DAY = 86400000
var NOW = Date.UTC(2026, 10, 23, 12)

function rec(id, module, date, at, extra) {
  var r = C.newRecord({ id: id, module: module, title: id, date: date, units: [{ key: 'all', label: '整张' }], items: [] }, at)
  return Object.assign(r, extra || {})
}

/* ---------- 纸号 ---------- */
var a = C.makeId('kousuan|seed=1|2026-11-23')
var b = C.makeId('kousuan|seed=2|2026-11-23')
check(a === C.makeId('kousuan|seed=1|2026-11-23'), 'makeId 不稳定')
check(/^[23456789abcdefghjkmnpqrstuvwxyz]{6}$/.test(a), 'makeId 格式 ' + a)
check(a !== b, 'makeId 撞了')
check(C.keyOf(a) === 'sumsum:sheet:v1:' + a, 'keyOf')
check(C.validId(a) && !C.validId('ABC') && !C.validId('../x'), 'validId')

/* ---------- 定档 ---------- */
check(C.levelFromWrong(20, 0) === 'good', '全对=会了')
check(C.levelFromWrong(20, 1) === 'good', '错1=会了')
check(C.levelFromWrong(20, 2) === 'ok', '错2=一般')
check(C.levelFromWrong(20, 9) === 'ok', '错9/20=一般')
check(C.levelFromWrong(20, 10) === 'bad', '错一半=不会')
check(C.levelFromWrong(2, 1) === 'ok', '两题错一题=一般')

/* ---------- 清理 ---------- */
var old = rec('aaaaaa', 'kousuan', '2026-09-01', NOW - 70 * DAY)
var oldRated = rec('bbbbbb', 'kousuan', '2026-09-01', NOW - 70 * DAY, {
  rating: { all: { level: 'ok', auto: false, at: NOW - 5 * DAY } }
})
var fresh = rec('cccccc', 'kousuan', '2026-11-23', NOW)
var st = C.staleKeys([
  { key: C.keyOf('aaaaaa'), value: JSON.stringify(old) },
  { key: C.keyOf('bbbbbb'), value: JSON.stringify(oldRated) },
  { key: C.keyOf('cccccc'), value: JSON.stringify(fresh) },
  { key: C.keyOf('dddddd'), value: '坏了' },
  { key: 'sumsum:shizi:v1', value: '{}' }
], NOW)
check(st.length === 2 && st.indexOf(C.keyOf('aaaaaa')) >= 0 && st.indexOf(C.keyOf('dddddd')) >= 0, '清理键不对 ' + st)
check(C.lastTouched(oldRated) === NOW - 5 * DAY, 'lastTouched')

/* ---------- 待打分 / 历史 ---------- */
var y = rec('y00000', 'kousuan', '2026-11-22', NOW - DAY)
var d2 = rec('z00000', 'kousuan', '2026-11-21', NOW - 2 * DAY)
var game = rec('g00000', 'huochai', '2026-11-23', NOW)
var rated = rec('r00000', 'kousuan', '2026-11-23', NOW, { rating: { all: { level: 'good', auto: false, at: NOW } } })
var done = rec('s00000', 'shizi', '2026-11-23', NOW, { done: true })
var szPend = rec('s00001', 'shizi', '2026-11-23', NOW - 10)
var skipped = rec('k00000', 'kousuan', '2026-11-23', NOW, { done: true, skipped: true })
var all5 = [y, d2, game, rated, fresh, done, szPend, skipped]
var p = C.pending(all5, '2026-11-23')
check(p.map(function (r) { return r.id }).join() === 'cccccc,s00001,y00000', '待打分列表不对 ' + p.map(function (r) { return r.id }))
check(C.pending(all5, '2026-11-23', 'shizi').map(function (r) { return r.id }).join() === 's00001', '按板块过滤')
check(C.pending(all5, '2026-11-23', 'huochai').length === 0, '游戏不进待打分')
check(C.prevDate('2026-03-01') === '2026-02-28', 'prevDate 跨月')
var hist = C.history(all5, 'kousuan')
check(hist.length === 5 && hist[hist.length - 1].id === 'z00000', '历史含打过分和超过 2 天的 ' + hist.map(function (r) { return r.id }))
/* 识字：考过的卷重新打印（2026-12-23） */
var szA = rec('szaaaa', 'shizi', '2026-11-21', NOW - 2 * 86400000, { done: true, doneAt: NOW - 2 * 86400000 + 5000, wrong: ['甲'], ref: { kind: 'daily', d: '2026-11-23' }, items: [{ key: '甲' }, { key: '乙' }] })
var szB = Object.assign({}, szA, { id: 'szbbbb', date: '2026-11-23', printedAt: NOW, done: undefined, doneAt: undefined, wrong: null })
var szC = Object.assign({}, szB, { id: 'szcccc', printedAt: szA.printedAt + 1000 })
check(!C.isDone(C.shiziDone(szB, [szA, szB])) && C.resultText(C.shiziDone(szB, [szA, szB])) === '没打分', '识字：打过分之后又重新打印的，算没打分')
check(C.resultText(C.shiziDone(szC, [szA, szC])) === '错 1 题', '识字：打分之前就印了两张的，另一张跟着显示错题，不显示全对')
check(C.resultText(C.shiziDone(szA, [szA, szB])) === '错 1 题', '识字：原来那张的分不变')
check(C.resultText(rated) === '全对' && C.resultText(y) === '没打分' && C.resultText(skipped) === '没打分', 'resultText')
check(C.resultText(rec('w', 'kousuan', '2026-11-23', NOW, { rating: { all: { level: 'ok', at: NOW } }, wrong: ['a', 'b'] })) === '错 2 题', 'resultText 错题')
check(!C.isPractice('shudu') && C.isPractice('pinyin'), 'isPractice')

/* ---------- 口算 ---------- */
require('../js/settings.js')
require('../js/generator.js')
var G = globalThis.SumSum.generator
var KS = globalThis.SumSum.settings
check(C.kousuanCat({ tokens: [8, '+', 5] }) === 'carry', '8+5 进位')
check(C.kousuanCat({ tokens: [13, '−', 5] }) === 'borrow', '13-5 退位')
check(C.kousuanCat({ tokens: [12, '+', 3] }) === 'plain', '12+3 不进位')
check(C.kousuanCat({ tokens: [3, '×', 4] }) === 'mul', '乘')
check(C.kousuanCat({ tokens: [12, '÷', 4] }) === 'div', '除')
check(C.kousuanCat({ tokens: [3, '+', 4, '−', 2] }) === 'mixed', '混合')

var base = Object.assign({}, KS.DEFAULTS, { mode: 'addsub', min: 0, max: 20, count: 20, carryMode: 'random', seed: 42 })
var plain = G.generate(base).questions.map(function (q) { return q.key })
var same = G.generate(Object.assign({}, base, { mustInclude: [], carryOverride: null })).questions.map(function (q) { return q.key })
check(JSON.stringify(plain) === JSON.stringify(same), '不传新参数时出题变了')
var withMust = G.generate(Object.assign({}, base, { mustInclude: ['8 + 5', '99 + 99', '13 − 5'] })).questions.map(function (q) { return q.key })
check(withMust.indexOf('8 + 5') >= 0 && withMust.indexOf('13 − 5') >= 0, '必含错题没出现 ' + withMust)
check(withMust.indexOf('99 + 99') < 0, '超范围的必含题不该出现')
check(withMust.length === 20, '必含后题量不对 ' + withMust.length)
check(new Set(withMust).size === withMust.length, '必含后出现重复题')
var mulOnly = G.generate(Object.assign({}, base, { mode: 'mul', mulMin: 1, mulMax: 9, mustInclude: ['8 + 5', '3 × 4'] })).questions.map(function (q) { return q.key })
check(mulOnly.indexOf('8 + 5') < 0 && mulOnly.indexOf('3 × 4') >= 0, '必含题要符合当前题型')
var carryQs = G.generate(Object.assign({}, base, { carryMode: 'nocarry', carryOverride: 'carryonly' })).questions
check(carryQs.every(function (q) { var c = C.kousuanCat(q); return c === 'carry' || c === 'borrow' }), '临时进位模式没生效')

var items = C.kousuanItems([{ key: '8 + 5', tokens: [8, '+', 5] }, { key: '13 − 5', tokens: [13, '−', 5] }, { key: '2 + 3', tokens: [2, '+', 3] }])
check(items.length === 3 && items[0].cat === 'carry' && items[0].label === '8 + 5 =', 'kousuanItems ' + JSON.stringify(items[0]))
var last = rec('k00001', 'kousuan', '2026-11-23', NOW, {
  items: items,
  wrong: ['8 + 5', '13 − 5', '2 + 3'],
  rating: { all: { level: 'ok', auto: true, at: NOW } }
})
var nx = C.kousuanNext(last, base)
check(nx.mustInclude.length === 3 && nx.carryOverride === 'carrymore', '口算下一张规则 ' + JSON.stringify(nx))
check(C.kousuanNext(null, base).mustInclude.length === 0 && C.kousuanNext(null, base).carryOverride === null, '没打过分就不调整')
check(C.kousuanNext(last, Object.assign({}, base, { carryMode: 'carryonly' })).carryOverride === null, 'carryonly 不再覆盖')
var bad = rec('k00002', 'kousuan', '2026-11-23', NOW, { rating: { all: { level: 'bad', at: NOW } } })
check(C.kousuanNext(bad, base).carryOverride === 'carrymore', '整张不会→多出进退位')
var good = rec('k00003', 'kousuan', '2026-11-23', NOW, { rating: { all: { level: 'good', at: NOW } } })
check(C.kousuanNext(good, base).carryOverride === null, '会了不加难')
var many = rec('k00004', 'kousuan', '2026-11-23', NOW, { items: [], wrong: ['1 + 1', '1 + 2', '1 + 3', '1 + 4', '1 + 5', '1 + 6', '1 + 7'], rating: { all: { level: 'bad', at: NOW } } })
check(C.kousuanNext(many, base).mustInclude.length === 5, '错题最多带 5 道')

var r1 = rec('k00005', 'kousuan', '2026-11-22', NOW - 1000, { ref: { preset: '10以内加减' }, rating: { all: { level: 'good', at: NOW - 1000 } } })
var r2 = rec('k00006', 'kousuan', '2026-11-23', NOW, { ref: { preset: '10以内加减' }, rating: { all: { level: 'good', at: NOW } } })
check(C.kousuanUpgrade([r2, r1], KS.PRESETS) === '20以内进退位', '升档提示')
check(C.kousuanUpgrade([r2], KS.PRESETS) === null, '一张会了不提示')
var r3 = rec('k00007', 'kousuan', '2026-11-23', NOW, { ref: { preset: '四则入门' }, rating: { all: { level: 'good', at: NOW } } })
var r4 = rec('k00008', 'kousuan', '2026-11-22', NOW - 1000, { ref: { preset: '四则入门' }, rating: { all: { level: 'good', at: NOW - 1000 } } })
check(C.kousuanUpgrade([r3, r4], KS.PRESETS) === null, '最后一档不再提示')
check(C.kousuanUpgrade([r2, r4], KS.PRESETS) === null, '两张预设不同不提示')

/* 下一张用哪次打分：打过分后又打印了新纸就不再用 */
var ra = rec('u00001', 'kousuan', '2026-11-23', NOW - 5000, { rating: { all: { level: 'bad', at: NOW - 4000 } } })
var rb = rec('u00002', 'kousuan', '2026-11-23', NOW - 3000)
check(C.lastRatedUnused([ra], 'kousuan') === ra, '打分后没打印新纸 → 用它')
check(C.lastRatedUnused([ra, rb], 'kousuan') === null, '之后打印过新纸 → 不再用')
check(C.lastRatedUnused([ra], 'aoshu') === null, '只看本板块')

/* ---------- 奥数 ---------- */
var s0 = { learned: ['a'], due: ['b'] }
var s1 = C.aoshuApply(s0, { a: 'good', b: 'good', c: 'ok', d: 'bad' }, ['e'])
check(s1.learned.slice().sort().join() === 'a,b,c', '奥数已学 ' + s1.learned)
check(s1.due.slice().sort().join() === 'c,e', '奥数待复习 ' + s1.due)
check(s0.due.join() === 'b' && s0.learned.join() === 'a', '不能改入参')
var ap = C.aoshuDiff(s0, s1)
var back = C.aoshuRevert(s1, ap)
check(back.learned.slice().sort().join() === 'a' && back.due.slice().sort().join() === 'b', '奥数撤回不对 ' + JSON.stringify(back))
/* 改档：先撤回再作用，不叠加 */
var s2 = C.aoshuApply(back, { c: 'bad' }, [])
check(s2.learned.indexOf('c') < 0 && s2.due.indexOf('c') < 0, '改成不会后 c 不该留在已学/待复习')
var sBad = C.aoshuApply({ learned: ['x'], due: [] }, { x: 'bad' }, [])
check(sBad.learned.indexOf('x') >= 0, '不会不删以前标的已学')

/* ---------- 保存打分（登记页用）：写记录 + 作用到板块存储，改档不叠加 ---------- */
function memStore(init) {
  var m = {}
  Object.keys(init || {}).forEach(function (k) { m[k] = JSON.stringify(init[k]) })
  return {
    get: function (k) { return k in m ? JSON.parse(m[k]) : null },
    getString: function (k) { return k in m ? m[k] : null },
    set: function (k, v) { m[k] = JSON.stringify(v) },
    keys: function () { return Object.keys(m) }
  }
}
var LK = 'sumsum:aoshu:learned:v1'
var DK = 'sumsum:aoshu:review-due:v1'
var st1 = memStore({})
st1.set(LK, ['old'])
var ao = rec('a00001', 'aoshu', '2026-11-23', NOW, {
  units: [{ key: 't1', label: '一' }, { key: 't2', label: '二' }],
  items: [{ key: '1', label: '第 1 题', unit: 't1' }, { key: '2', label: '第 2 题', unit: 't2' }]
})
st1.set(C.keyOf(ao.id), ao)
var saved = C.saveRating(st1, ao, { t1: { level: 'good', auto: false }, t2: { level: 'ok', auto: true } }, ['2'], NOW)
check(st1.get(LK).slice().sort().join() === 'old,t1,t2', '奥数保存后已学 ' + st1.get(LK))
check(st1.get(DK).join() === 't2', '奥数保存后待复习 ' + st1.get(DK))
check(st1.get(C.keyOf(ao.id)).rating.t1.level === 'good' && st1.get(C.keyOf(ao.id)).wrong.join() === '2', '记录里有打分与错题')
C.saveRating(st1, st1.get(C.keyOf(ao.id)), { t1: { level: 'bad' }, t2: { level: 'bad' } }, [], NOW + 1000)
check(st1.get(LK).join() === 'old', '改成不会后撤回已学 ' + st1.get(LK))
check(st1.get(DK).length === 0, '改成不会后撤回待复习 ' + st1.get(DK))

var st5 = memStore({})
var kr = rec('k00009', 'kousuan', '2026-11-23', NOW, { items: [{ key: '8 + 5', cat: 'carry' }] })
C.saveRating(st5, kr, { all: { level: 'ok', auto: true } }, ['8 + 5'], NOW)
check(st5.get(C.keyOf(kr.id)).rating.all.at === NOW && st5.keys().length === 1, '口算只写记录')

/* ---------- 提交：全对 / 点错题 ---------- */
var st7 = memStore({})
var k20 = rec('k00020', 'kousuan', '2026-11-23', NOW, { items: [] })
for (var qi = 0; qi < 20; qi++) k20.items.push({ key: 'q' + qi, label: 'q' + qi, cat: 'plain' })
var sub1 = C.submit(st7, k20, [], NOW)
check(sub1.rating.all.level === 'good' && sub1.wrong.length === 0 && C.resultText(sub1) === '全对', '全对提交 ' + JSON.stringify(sub1.rating))
var sub2 = C.submit(st7, sub1, ['q1', 'q2', 'nope'], NOW + 1)
check(sub2.rating.all.level === 'ok' && sub2.wrong.join() === 'q1,q2', '点错题提交（不认识的 key 丢掉）' + JSON.stringify(sub2))
check(C.submit(st7, sub2, k20.items.slice(0, 10).map(function (i) { return i.key }), NOW + 2).rating.all.level === 'bad', '错一半 → bad')

var st8 = memStore({})
st8.set(LK, [])
var ao2 = rec('a00002', 'aoshu', '2026-11-23', NOW, {
  units: [{ key: 't1', label: '一' }, { key: 't2', label: '二' }],
  items: [{ key: '1', unit: 't1' }, { key: '2', unit: 't1' }, { key: '3', unit: 't1' }, { key: '4', unit: 't2' }, { key: '5', unit: 't2' }]
})
C.submit(st8, ao2, ['4', '5'], NOW)
check(st8.get(LK).join() === 't1', '奥数：t1 全对标已学、t2 全错不标 ' + st8.get(LK))
check((st8.get(DK) || []).join() === 't2', '奥数：错题所在课进待复习 ' + st8.get(DK))
C.submit(st8, st8.get(C.keyOf('a00002')), [], NOW + 1)
check(st8.get(LK).slice().sort().join() === 't1,t2' && st8.get(DK).length === 0, '改成全对：撤回再作用 ' + st8.get(LK) + '|' + st8.get(DK))
check(!st8.get(C.keyOf('a00002')).skipped, '提交后不再是没做')

/* ---------- 拼音提交换算 ---------- */
var py = {
  units: [{ key: 'g1', phase: 'independent' }, { key: 'g2', phase: 'independent' }, { key: 'g3', phase: 'observe' },
    { key: 'g4', phase: 'check', parent: 'g1' }, { key: 'g5', phase: 'check', parent: 'g2' }],
  items: [{ key: '1', unit: 'g1' }, { key: '2', unit: 'g1' }, { key: '3', unit: 'g2' }, { key: '4', unit: 'g3' },
    { key: '5', unit: 'g3' }, { key: '6', unit: 'g4' }, { key: '7', unit: 'g5' }]
}
var pr = C.pinyinResults(py, [])
/* 2026-12-08 修：「试一试」印在纸上就算做了，点「全对」要记成 ok（原来记成没做，新内容永远进不来，拼音卡在第 3 课） */
check(pr['1'] === 'ok' && pr['3'] === 'ok' && pr['4'] === 'ok' && pr['5'] === 'ok' && pr['6'] === 'unpracticed' && pr['7'] === 'unpracticed', '拼音全对 ' + JSON.stringify(pr))
var pr2 = C.pinyinResults(py, ['2', '5'])
check(pr2['1'] === 'ok' && pr2['2'] === 'miss', '独立组点了 = miss ' + JSON.stringify(pr2))
check(pr2['6'] === 'ok' && pr2['7'] === 'unpracticed', '换题再试跟着卡住的那组 ' + JSON.stringify(pr2))
check(pr2['4'] === 'ok' && pr2['5'] === 'miss', '试一试点了错题 = miss ' + JSON.stringify(pr2))
check(C.pinyinResults(py, ['7'])['7'] === 'miss', '换题再试自己点了错题也算做过')
/* 2026-12-13 词语按字点：点了词里的某个音（键 '2.1' = 第 2 题第 2 个音），这个词算 miss，并记下是哪几个音 */
var pr3 = C.pinyinResults(py, ['2.1', '3.0', '3.1'])
check(pr3['2'] === 'miss' && pr3['3'] === 'miss' && pr3['1'] === 'ok', '点了词里的音 = 这个词 miss ' + JSON.stringify(pr3))
check(pr3['6'] === 'ok', '点了音也算这组有错题，换题再试跟着做 ' + JSON.stringify(pr3))
var syl = C.pinyinSyllables(py, ['2.1', '3.0', '3.1', '5'])
check(JSON.stringify(syl) === JSON.stringify({ '2': [1], '3': [0, 1] }), '记下错的是哪几个音 ' + JSON.stringify(syl))
check(C.wrongItemKey('2.1') === '2' && C.wrongItemKey('5') === '5', 'wrongItemKey')
check(C.resultText({ module: 'pinyin', done: true, wrong: ['2.1', '3.0', '3.1'] }) === '错 2 题', '拼音按词数错几题 ' + C.resultText({ module: 'pinyin', done: true, wrong: ['2.1', '3.0', '3.1'] }))

/* ---------- 错题复习节奏（2026-11-29 第 2 期） ---------- */
;(function () {
  var C2 = globalThis.SumSum.sheetsCore
  var n = 0
  function rec(module, date, items, wrong) {
    n++
    return { id: 'r' + n, module: module, date: date, items: items, wrong: wrong, rating: { all: { level: 'ok', at: n } } }
  }
  var it = function (keys) { return keys.map(function (k) { return { key: k } }) }
  var r1 = rec('kousuan', '2026-12-01', it(['3+9', '2+2', '8+5']), ['3+9', '8+5'])
  var st = C2.reviewState([r1], 'kousuan')
  check(st.length === 2 && st[0].due === '2026-12-02' && st[0].stage === 1, '错题第二天到期 ' + JSON.stringify(st))
  check(C2.reviewDue([r1], 'kousuan', '2026-12-01').length === 0, '当天不复习')
  check(C2.reviewDue([r1], 'kousuan', '2026-12-02', 1).length === 1, '到期了、按上限取')
  var r2 = rec('kousuan', '2026-12-02', it(['3+9', '8+5', '1+1']), ['8+5'])
  st = C2.reviewState([r1, r2], 'kousuan')
  var s39 = st.filter(function (x) { return x.key === '3+9' })[0]
  var s85 = st.filter(function (x) { return x.key === '8+5' })[0]
  check(s39 && s39.stage === 2 && s39.due === '2026-12-05', '第二天做对：隔 3 天复查 ' + JSON.stringify(s39))
  check(s85 && s85.stage === 1 && s85.due === '2026-12-03' && s85.n === 2, '又错：从头来、错过 2 次 ' + JSON.stringify(s85))
  var early = rec('kousuan', '2026-12-03', it(['3+9']), [])
  check(C2.reviewState([r1, r2, early], 'kousuan').filter(function (x) { return x.key === '3+9' })[0].due === '2026-12-05', '没到期碰巧做对：不算复查')
  var r3 = rec('kousuan', '2026-12-05', it(['3+9']), [])
  var s3 = C2.reviewState([r1, r2, early, r3], 'kousuan').filter(function (x) { return x.key === '3+9' })[0]
  check(s3 && s3.stage === 3 && s3.due === '2027-01-04', '复查又对：过关，30 天后抽查 ' + JSON.stringify(s3))
  check(C2.reviewDue([r1, r2, early, r3], 'kousuan', '2026-12-20').indexOf('3+9') < 0, '过关后 30 天内不出')
  check(C2.reviewDue([r1, r2, early, r3], 'kousuan', '2027-01-04').indexOf('3+9') >= 0, '30 天到了抽查')
  var r4 = rec('kousuan', '2027-01-05', it(['3+9']), [])
  check(!C2.reviewState([r1, r2, early, r3, r4], 'kousuan').some(function (x) { return x.key === '3+9' }), '抽查又对：彻底过关')
  var r4w = rec('kousuan', '2027-01-05', it(['3+9']), ['3+9'])
  var s4w = C2.reviewState([r1, r2, early, r3, r4w], 'kousuan').filter(function (x) { return x.key === '3+9' })[0]
  check(s4w && s4w.stage === 1 && s4w.n === 2, '抽查错了：从头来 ' + JSON.stringify(s4w))
  /* 错题本：彻底过关的也列着，带题面、首次 / 最近错的日期 */
  var book = C2.reviewBook([r1, r2, early, r3, r4], 'kousuan')
  var b39 = book.filter(function (x) { return x.key === '3+9' })[0]
  check(b39 && b39.stage === 0 && b39.first === '2026-12-01' && b39.last === '2026-12-01' && b39.passed === '2027-01-05', '错题本：彻底过关的留着 ' + JSON.stringify(b39))
  check(book.filter(function (x) { return x.key === '8+5' })[0].n === 2, '错题本：错几次')
  /* 这道不算错：挂在最后一次错的那张纸上 */
  var mem = {}
  var fakeStore = { set: function (k, v) { mem[k] = v } }
  var c = C2.clearWrong(fakeStore, [r1, r2], 'kousuan', '8+5', 99)
  check(c && c.id === r2.id && c.cleared['8+5'] === 99 && !r2.cleared, '不算错挂在最后错的那张，不改入参')
  check(!C2.reviewState([r1, c], 'kousuan').some(function (x) { return x.key === '8+5' }), '不算错：不再复习')
  var bc = C2.reviewBook([r1, c], 'kousuan').filter(function (x) { return x.key === '8+5' })[0]
  check(bc.stage === 0 && bc.cleared, '错题本里算过关、标着不算错')
  var later = rec('kousuan', '2026-12-08', it(['8+5']), ['8+5'])
  check(C2.reviewState([r1, c, later], 'kousuan').some(function (x) { return x.key === '8+5' && x.stage === 1 }), '之后又错：重新进来')
  var u = C2.unclearWrong(fakeStore, [r1, c], 'kousuan', '8+5')
  check(u && !u.cleared['8+5'] && C2.reviewState([r1, u], 'kousuan').some(function (x) { return x.key === '8+5' }), '撤销不算错')
  check(C2.clearWrong(fakeStore, [r1], 'kousuan', '9+9', 1) === null, '没错过的不能点')
  /* 复习卷（fuxi）：口算题算进口算复习，别的题按题型算进复习卷自己的复习 */
  var fx = rec('fuxi', '2026-12-10', [
    { key: '7 + 6', unit: 'calc', ks: true, label: '7 + 6 =' },
    { key: '一2', unit: 'calc', ks: true },
    { key: '二1', unit: 'fill', label: '二、1' },
    { key: '二2', unit: 'fill', label: '二、2' },
    { key: '三1', unit: 'cmp', label: '三、1' }
  ], ['7 + 6', '二2'])
  var ksFx = C2.reviewState([fx], 'kousuan')
  check(ksFx.length === 1 && ksFx[0].key === '7 + 6' && ksFx[0].due === '2026-12-11', '复习卷的口算错题进口算复习 ' + JSON.stringify(ksFx))
  var fxSt = C2.reviewState([fx], 'fuxi')
  check(fxSt.length === 1 && fxSt[0].key === 'fill', '复习卷别的错题按题型记 ' + JSON.stringify(fxSt))
  var ksLater = rec('kousuan', '2026-12-11', it(['7 + 6']), [])
  check(C2.reviewState([fx, ksLater], 'kousuan')[0].stage === 2, '复习卷错的口算，口算纸上做对也算复习')
  var fxOk = rec('fuxi', '2026-12-11', [{ key: '二1', unit: 'fill' }], [])
  check(C2.reviewState([fx, fxOk], 'fuxi')[0].stage === 2, '复习卷题型第二天做对：进复查')
  var fxC = C2.clearWrong(fakeStore, [fx], 'kousuan', '7 + 6', 5)
  check(fxC && fxC.id === fx.id && !C2.reviewState([fxC], 'kousuan').length && C2.reviewState([fxC], 'fuxi').length === 1, '复习卷上的口算也能不算错，不影响题型')
  var fxC2 = C2.clearWrong(fakeStore, [fx], 'fuxi', 'fill', 6)
  check(fxC2 && !C2.reviewState([fxC2], 'fuxi').length, '复习卷题型不算错')
  check(C2.isPractice('fuxi') && C2.MODULE_KIND.fuxi === 'three', '复习卷能打分')
  var fxCu = { id: 'fc', module: 'fuxi', date: '2026-12-12', items: [{ key: '8 − 3', ks: true, unit: 'calc' }, { key: '二1', unit: 'fill' }], ref: { cuoti: true } }
  check(C2.cuotiToday([fxCu], 'kousuan', '2026-12-12').join() === '8 − 3' && C2.cuotiToday([fxCu], 'fuxi', '2026-12-12').join() === 'fill', '复习卷错题卷：当天出过的口算 / 题型')
  /* 错题卷当天出过的，日常纸不复习 */
  var cu = { id: 'cu', module: 'kousuan', date: '2026-12-02', items: it(['3+9']), ref: { cuoti: true } }
  check(C2.cuotiToday([cu, r1], 'kousuan', '2026-12-02').join() === '3+9', '今天错题卷上的题')
  check(C2.reviewDue([r1], 'kousuan', '2026-12-02', 9, ['3+9']).join() === '8+5', '错题卷出过的日常纸跳过')
  var unrated = { id: 'u', module: 'kousuan', date: '2026-12-02', items: it(['3+9']), wrong: null, rating: null }
  check(C2.reviewState([r1, unrated], 'kousuan')[0].stage === 1, '没打分的纸不算')
  var a1 = rec('aoshu', '2026-12-01', [{ key: '1', unit: 'coushi' }, { key: '2', unit: 'coushi' }, { key: '3', unit: 'daxiao' }], ['2'])
  var ast = C2.reviewState([a1], 'aoshu')
  check(ast.length === 1 && ast[0].key === 'coushi', '奥数按课：一课里有一道错就算这课错 ' + JSON.stringify(ast))
  check(C2.reviewQuota('kousuan', 20) === 5 && C2.reviewQuota('kousuan', 10) === 2 && C2.reviewQuota('aoshu', 5) === 3 && C2.reviewQuota('aoshu', 10) === 6 && C2.reviewQuota('aoshu', 2) === 1, '复习题上限')
  check(C2.reviewState([r1], 'aoshu').length === 0, '别的板块的纸不算')
  var old1 = rec('kousuan', '2026-11-20', it(['1+9', '2+9']), ['1+9', '2+9'])
  var fresh1 = rec('kousuan', '2026-12-09', it(['7+7']), ['7+7'])
  var got = C2.reviewDue([old1, fresh1], 'kousuan', '2026-12-10', 2)
  check(got[0] === '7+7' && got.length === 2, '昨天刚错的先占位，积压的往后排 ' + JSON.stringify(got))
})()

/* ---------- 奥数按课 + 题型复习（2026-12-02 综合复习卷） ---------- */
;(function () {
  var C4 = globalThis.SumSum.sheetsCore
  var V = C4.AOSHU_V
  var n = 0
  function sheet(date, items, wrong, extra) {
    n++
    return Object.assign({ id: 'v' + n, module: 'aoshu', date: date, items: items, wrong: wrong, rating: wrong ? { all: { level: 'ok', at: n } } : null }, extra || {})
  }
  var s1 = sheet('2026-12-01', [{ key: '1', unit: 'cd', v: 'both' }, { key: '2', unit: 'cd', v: 'paper' }, { key: '3', unit: 'pd', v: 'line' }], ['2'])
  var st = C4.reviewState([s1], V)
  check(st.length === 1 && st[0].key === 'cd:paper', '按题型：只有错的那种题型进复习 ' + JSON.stringify(st))
  check(C4.reviewState([s1], 'aoshu')[0].key === 'cd', '错题本照旧按课')
  var s2 = sheet('2026-12-02', [{ key: '1', unit: 'cd', v: 'paper' }], [])
  check(C4.reviewState([s1, s2], V)[0].stage === 2, '同题型第二天做对：进复查')
  var s2b = sheet('2026-12-02', [{ key: '1', unit: 'cd', v: 'both' }], [])
  check(C4.reviewState([s1, s2b], V)[0].stage === 1, '别的题型做对不算这一种的复查')
  /* 12-02 以前的老纸没记题型：整课一条，这一课任一题型做对都能推进 */
  var old = sheet('2026-11-30', [{ key: '1', unit: 'jg' }], ['1'])
  check(C4.reviewState([old], V)[0].key === 'jg', '老纸按整课')
  var okNew = sheet('2026-12-01', [{ key: '1', unit: 'jg', v: 'tree' }], [])
  var lst = C4.reviewState([old, okNew], V)
  check(lst.length === 1 && lst[0].key === 'jg' && lst[0].stage === 2, '新纸做对推进老的整课记录 ' + JSON.stringify(lst))
  var badNew = sheet('2026-12-01', [{ key: '1', unit: 'jg', v: 'tree' }], ['1'])
  lst = C4.reviewState([old, badNew], V)
  check(lst.length === 1 && lst[0].key === 'jg:tree', '新纸做错：换成按题型那条 ' + JSON.stringify(lst))
  /* 错题本按课点「不算错」，这课各题型一起清 */
  var cl = Object.assign({}, s1, { cleared: { cd: 1 } })
  check(C4.reviewState([cl], V).length === 0, '不算错：题型记录一起清')
  check(C4.reviewDue([s1], V, '2026-12-02').join() === 'cd:paper', '第二天到期')
  /* 上纸日期：打印没打分也算，今天的不算 */
  var printed = sheet('2026-12-03', [{ key: '1', unit: 'pd', v: 'line' }], null)
  var today = sheet('2026-12-04', [{ key: '1', unit: 'xx', v: 'a' }], null)
  var seen = C4.aoshuSeen([s1, printed, today], '2026-12-04')
  check(seen.last['pd:line'] === '2026-12-03' && seen.last.pd === '2026-12-03', '打印没打分也算上过纸')
  check(!seen.last.xx && seen.first.xx === '2026-12-04', '今天印的不算 last，但算 first')
  check(seen.first.cd === '2026-12-01', '最早上纸')
})()

/* ---------- 口算薄弱题型、兄弟题、瘦身（2026-11-29 第 3 期） ---------- */
;(function () {
  var C3 = globalThis.SumSum.sheetsCore
  var n = 0
  function sheet(date, items, wrong) {
    n++
    return { id: 'w' + n, module: 'kousuan', date: date, items: items, wrong: wrong, rating: { all: { level: 'ok', at: n } } }
  }
  var items = []
  for (var i = 0; i < 10; i++) items.push({ key: 'b' + i, cat: 'borrow' })
  for (i = 0; i < 10; i++) items.push({ key: 'p' + i, cat: 'plain' })
  var s1 = sheet('2026-12-01', items, ['b1', 'b2', 'b3', 'b4'])
  var st = C3.kousuanCatStats([s1], '2026-12-05')
  check(st.total === 20 && st.cats[0].cat === 'borrow' && st.cats[0].rate === 0.4, '题型错误率 ' + JSON.stringify(st.cats))
  check(C3.kousuanWeak([s1], '2026-12-05').join() === 'borrow', '退位减算薄弱')
  check(C3.kousuanWeak([s1], '2026-12-20').length === 0, '超过 14 天不算')
  var s2 = sheet('2026-12-01', items, ['b1', 'p1'])
  check(C3.kousuanWeak([s2], '2026-12-05').length === 0, '错得少、和整体差不多不算薄弱')
  function qq(a, op, b) { return { tokens: [a, op, b], key: a + ' ' + op + ' ' + b } }
  var qs = [qq(3, '+', 4), qq(2, '+', 2), qq(5, '+', 1), qq(6, '+', 3), qq(1, '+', 1), qq(4, '+', 4), qq(7, '+', 2), qq(8, '+', 1), qq(5, '+', 4), qq(3, '+', 3)]
  var pool = [qq(12, '−', 5), qq(13, '−', 6), qq(15, '−', 7), qq(11, '−', 2)]
  var out = C3.boostWeak(qs, pool, ['borrow'], ['3 + 3'])
  var nb = out.filter(function (q) { return C3.kousuanCat(q) === 'borrow' }).length
  check(out.length === 10 && nb === 3 && out[9].key === '3 + 3', '加练补到三成、复习题不换 ' + out.map(function (q) { return q.key }))
  check(C3.boostWeak(qs, pool, [], []) === qs, '没有薄弱不动')
  check(C3.siblings('3 + 9').join('|') === '9 + 3|12 − 9|12 − 3', '加法兄弟题 ' + C3.siblings('3 + 9'))
  check(C3.siblings('12 − 9').join('|') === '12 − 3|9 + 3|3 + 9', '减法兄弟题 ' + C3.siblings('12 − 9'))
  check(C3.siblings('4 + 4').join('|') === '8 − 4', '相同的去重 ' + C3.siblings('4 + 4'))
  check(C3.siblings('6 × 3').join('|') === '3 × 6|18 ÷ 3|18 ÷ 6', '乘法兄弟题')
  check(C3.siblings('1 + 2 + 3').length === 0, '两步的不出')
  /* 保留与瘦身 */
  var DAY = 86400000
  var now = 500 * DAY
  var ratedOld = { id: 'ro', module: 'kousuan', date: 'x', printedAt: now - 100 * DAY, items: [{ key: '1 + 1', label: '1 + 1 =', cat: 'plain' }, { key: '3 + 9', label: '3 + 9 =', cat: 'carry' }], wrong: ['3 + 9'], rating: { all: { level: 'ok', at: now - 100 * DAY } }, units: [{ key: 'all', label: '整张' }], ref: { preset: 'x' } }
  var unratedOld = { id: 'uo', module: 'kousuan', printedAt: now - 61 * DAY, rating: null }
  var ratedAncient = { id: 'ra', module: 'kousuan', printedAt: now - 401 * DAY, rating: { all: { level: 'ok', at: now - 401 * DAY } } }
  var ents = [ratedOld, unratedOld, ratedAncient].map(function (r) { return { key: C3.keyOf(r.id), value: JSON.stringify(r) } })
  var stale = C3.staleKeys(ents, now)
  check(stale.length === 2 && stale.indexOf(C3.keyOf('ro')) < 0, '打过分的留 400 天、没打分的 60 天 ' + stale)
  var sl = C3.slim(ratedOld, now)
  check(sl && sl.slim && !sl.items[0].label && sl.items[0].cat === 'plain' && sl.items[1].label === '3 + 9 =' && sl.units[0].label === '整张' && sl.ref.preset === 'x' && !ratedOld.slim && ratedOld.items[0].label, '瘦身：对的题去题面、错的留着、别的字段不动、不改入参 ' + JSON.stringify(sl))
  check(C3.slim(sl, now) === null && C3.slim(Object.assign({}, ratedOld, { printedAt: now, rating: { all: { at: now } } }), now) === null, '已瘦过、没满 60 天不瘦')
  check(JSON.stringify(C3.reviewBook([sl], 'kousuan')) === JSON.stringify(C3.reviewBook([ratedOld], 'kousuan')), '瘦身前后错题本一样')
})()

/* 2026-12-23：积压、奥数按题型算过关、新课自动进综合卷 */
;(function () {
  var day = function (n) { return C.addDays('2026-11-01', n) }
  function paper(id, module, date, items, wrong) {
    var at = Date.parse(date + 'T12:00:00Z')
    var r = C.newRecord({ id: id, module: module, title: id, date: date, units: [], items: items }, at)
    r.rating = { all: { level: 'ok', at: at } }
    r.wrong = wrong
    return r
  }
  check(C.reviewQuota('kousuan', 20) === 5 && C.reviewQuota('kousuan', 20, 10) === 5 && C.reviewQuota('kousuan', 20, 11) === 8 && C.reviewQuota('aoshu', 5) === 3, '名额：10 道以内 5 道，超过放 8 道')

  /* 12 道旧账 + 6 道昨天新错：前 8 道 = 5 道新的 + 3 道最旧的 */
  var recs = []
  for (var i = 0; i < 12; i++) recs.push(paper('old' + i, 'kousuan', day(i), [{ key: 'o' + i }], ['o' + i]))
  recs.push(paper('new', 'kousuan', day(20), [0, 1, 2, 3, 4, 5].map(function (x) { return { key: 'n' + x } }), ['n0', 'n1', 'n2', 'n3', 'n4', 'n5']))
  var due = C.kousuanDue(recs, day(21), 20, [])
  check(due.length === 18 && due.slice(0, 8).filter(function (k) { return k[0] === 'n' }).length === 5 && due.slice(5, 8).join() === 'o0,o1,o2', '积压：3 道留给等得最久的 ' + due)
  var few = recs.slice(-1)
  check(C.kousuanDue(few, day(21), 20, []).join() === C.reviewDue(few, 'kousuan', day(21), 99).join(), '没积压：和原来一样')

  /* 60 天积压模拟：每天新错 n 道，纸上按名额出、都做对 */
  function backlog(n, old) {
    var rs = []
    for (var d = 0; d < 60; d++) {
      var t = day(d)
      var list = old ? C.reviewDue(rs, 'kousuan', t, 60) : C.kousuanDue(rs, t, 20, [])
      var out = list.slice(0, old ? 5 : C.reviewQuota('kousuan', 20, list.length))
      var bad = []
      for (var j = 0; j < n; j++) bad.push('q' + d + '_' + j)
      rs.push(paper('p' + d, 'kousuan', t, out.concat(bad).map(function (k) { return { key: k } }), bad))
    }
    var late = C.reviewState(rs, 'kousuan').filter(function (s) { return s.due < day(59) })
    return { n: late.length, wait: late.length ? late[0].due : '' }
  }
  var sim = [2, 4, 6].map(function (n) { return [n, backlog(n, true).n, backlog(n, false).n] })
  if (process.env.SIM) console.log('60 天后过期没出的（每天新错, 原来, 现在）', JSON.stringify(sim))
  check(sim.every(function (x) { return x[2] < x[1] }), '新规则积压更少 ' + JSON.stringify(sim))
  check(sim[0][2] <= 12, '每天新错 2 道：压得住 ' + JSON.stringify(sim[0]))

  /* 奥数按课 + 题型：both 错了没复习，another 做对两次，不能抵 */
  var as = [paper('a1', 'aoshu', day(0), [{ key: '1', unit: 'c', v: 'x' }, { key: '2', unit: 'c', v: 'y' }], ['1', '2']),
    paper('a2', 'aoshu', day(1), [{ key: '1', unit: 'c', v: 'y' }], []),
    paper('a3', 'aoshu', day(5), [{ key: '1', unit: 'c', v: 'y' }], [])]
  var b = C.reviewBook(as, 'aoshu')
  check(b.length === 1 && b[0].stage === 1 && b[0].due === day(1) && b[0].open.length === 1 && b[0].open[0].key === 'c:x' && !b[0].passed, '还有题型没过关，这课不算过关 ' + JSON.stringify(b))
  as.push(paper('a4', 'aoshu', day(6), [{ key: '1', unit: 'c', v: 'x' }], []), paper('a5', 'aoshu', day(10), [{ key: '1', unit: 'c', v: 'x' }], []))
  b = C.reviewBook(as, 'aoshu')
  check(b[0].stage === 3 && b[0].passed === day(10), '题型都过关了才算 ' + JSON.stringify(b))

  /* 新学的课自动进综合卷 */
  var SET = 'sumsum:aoshu:v1'
  var DAYK = 'sumsum:aoshu:composite-day:v1'
  var m = {}
  var st = { get: function (k) { return k in m ? JSON.parse(m[k]) : null }, set: function (k, v) { m[k] = JSON.stringify(v) } }
  var scope = function () { return st.get(SET).reviewTopics }
  function lesson(id) {
    return C.newRecord({ id: 'l' + id, module: 'aoshu', title: id, date: day(0), units: [{ key: id }], items: [1, 2, 3, 4, 5].map(function (x) { return { key: String(x), unit: id } }) }, 1)
  }
  var sig = JSON.stringify(['L1', 5, 'a,b', ''])
  st.set(SET, { reviewTopics: 'a,b', count: 5 })
  st.set(DAYK, { date: day(0), sig: sig, questions: [1] })
  var r1 = C.submit(st, lesson('n'), [], 10)
  check(scope() === 'a,b,n' && st.get(SET).count === 5, '学会了自动进范围 ' + scope())
  check(C.compositeMatch(st.get(DAYK), JSON.stringify(['L1', 5, 'n,a,b', ''])), '当天定死的卷不跟着换')
  check(!C.compositeMatch(st.get(DAYK), JSON.stringify(['L1', 5, 'a,n', ''])) && !C.compositeMatch(st.get(DAYK), JSON.stringify(['L2', 5, 'a,b,n', ''])), '亲手改范围、改难度照样换')
  var r2 = C.submit(st, r1, ['1', '2', '3', '4'], 20)
  check(scope() === 'a,b', '改分成没学会：拿出来 ' + scope())
  var r3 = C.submit(st, r2, [], 30)
  check(scope() === 'a,b,n', '再改回学会：又加上')
  st.set(SET, { reviewTopics: 'a,b' })
  C.submit(st, r3, ['1'], 40)
  check(scope() === 'a,b', '亲手去掉以后改分：不加回来 ' + scope())
  C.submit(st, Object.assign(lesson('n'), { id: 'l2' }), [], 50)
  check(scope() === 'a,b', '亲手去掉以后再打一张：不加回来')
  st.set(SET, { reviewTopics: '' })
  C.submit(st, lesson('z'), [], 60)
  check(scope() === '', '没勾过范围的不动')
})()

/* 出题器 mustMax：放得进的错题最多放几道，放不进的（超出范围）不占名额 */
;(function () {
  require('../js/generator.js')
  var G = globalThis.SumSum.generator
  var r = G.generate({ mode: 'addsub', min: 0, max: 20, count: 20, seed: 7, carryMode: 'random', noDuplicates: true,
    mustInclude: ['38 + 21', '9 + 4', '8 + 5', '7 + 6'], mustMax: 2 })
  var keys = r.questions.map(function (q) { return q.key })
  check(keys.indexOf('9 + 4') >= 0 && keys.indexOf('8 + 5') >= 0 && keys.indexOf('7 + 6') < 0 && keys.indexOf('38 + 21') < 0 && r.questions.length === 20,
    'mustMax：超范围的不占名额，最多放 2 道 ' + JSON.stringify(keys))
})()

/* ---------- 二维码 ---------- */
globalThis.qrcode = require('../js/vendor/qrcode.js')
require('../js/sheets.js')
var Q = globalThis.SumSum.sheets
var svg1 = Q.qrSvg('https://example.test/mark?id=abc234')
check(/^<svg[^>]*viewBox="0 0 \d+ \d+"/.test(svg1) && svg1.indexOf('<path') > 0, '二维码 SVG 格式 ' + svg1.slice(0, 80))
check(svg1 === Q.qrSvg('https://example.test/mark?id=abc234'), '同一网址二维码要相同')
check(svg1 !== Q.qrSvg('https://example.test/mark?id=abc235'), '不同网址二维码要不同')
check(Q.today(new Date(2026, 0, 5)) === '2026-01-05', 'today 补零')

if (problems.length) {
  console.log('✗ ' + problems.length + ' 处不对：\n  ' + problems.join('\n  '))
  process.exit(1)
}
console.log('✓ sheets 校验通过')
