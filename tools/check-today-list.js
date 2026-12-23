/**
 * 今天页「日常清单 + 一键打印」的规则校验（2026-12-23）。用法：node tools/check-today-list.js
 * 规则见 docs/superpowers/specs/2026-12-23-today-print-list-design.md。压住的是：
 *   清单存取、免费版只能选能打的、当天份数第二天恢复、答案开关、打印顺序（按人排、答案最后一份）；
 *   重新生成只换题不换知识点（奥数、口算、拼音），识字该复习的字原样保留；
 *   嵌入模式：板块页藏在今天页里出题时，改设置不落盘，进度照常保存。
 */
'use strict'

var mem = {}
globalThis.localStorage = {
  get length() { return Object.keys(mem).length },
  key: function (i) { return Object.keys(mem)[i] || null },
  getItem: function (k) { return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null },
  setItem: function (k, v) { mem[k] = String(v) },
  removeItem: function (k) { delete mem[k] }
}
var fs = require('fs')
var path = require('path')
require('../js/store.js')
require('../js/today-list.js')
var L = globalThis.SumSum.todayList

var bad = 0
var good = 0
function check(name, cond, got) {
  if (cond) { good++; return }
  bad++
  console.log('✗ ' + name + (got === undefined ? '' : '　实际 ' + JSON.stringify(got)))
}
function same(name, a, b) { check(name, JSON.stringify(a) === JSON.stringify(b), a) }

/* ---------- 日常清单 ---------- */
var d0 = L.read(null, false)
same('没配过：默认清单', L.active(d0), ['pinyin', 'aoshu', 'kousuan', 'migong'])
same('十样都在', d0.order.slice().sort(), ['aoshu', 'huochai', 'kousuan', 'migong', 'mima', 'pinyin', 'shizi', 'shudu', 'zhizhi', 'zuoyou'])
same('免费版默认：没有奥数综合', L.active(L.read(null, true)), ['pinyin', 'kousuan', 'migong'])
var c1 = L.toggle(d0, 'shizi', true)
check('勾上识字', L.active(c1).indexOf('shizi') >= 0 && L.active(d0).indexOf('shizi') < 0)
var c2 = L.move(c1, 'kousuan', -1)
check('往前挪一位', L.active(c2).indexOf('kousuan') === 1 && L.active(c2).indexOf('aoshu') === 2, L.active(c2))
same('第一个不能再往前', L.move(d0, d0.order[0], -1).order, d0.order)
same('存了再读一样', L.read(JSON.parse(JSON.stringify(c2)), false), c2)
var lapsed = L.read(JSON.parse(JSON.stringify(c2)), true)
check('会员到期：奥数不出、勾选还留着', L.active(lapsed).indexOf('aoshu') < 0 && lapsed.on.indexOf('aoshu') >= 0)
same('数据坏了：退回默认', L.active(L.read({ order: 'x', on: 5 }, false)), ['pinyin', 'aoshu', 'kousuan', 'migong'])
same('全部取消：清单空着，不塞回默认', L.active(L.read({ order: d0.order, on: [], ans: {} }, false)), [])
check('不认识的、重复的板块丢掉', L.read({ order: ['foo', 'pinyin', 'pinyin'], on: ['foo', 'pinyin', 'pinyin'] }, false).order.length === 10)

/* ---------- 答案开关 ---------- */
same('初始：练习印、游戏不印、识字没有', ['pinyin', 'aoshu', 'kousuan', 'shizi', 'migong', 'zhizhi'].map(function (k) { return L.ansOn(d0, k) }), [true, true, true, false, false, false])
check('识字不显示勾', !L.hasAns('shizi') && L.hasAns('migong'))
var c3 = L.setAns(L.setAns(d0, 'kousuan', false), 'migong', true)
check('单独改、记住', !L.ansOn(L.read(JSON.parse(JSON.stringify(c3)), false), 'kousuan') && L.ansOn(c3, 'migong') && L.ansOn(c3, 'pinyin'))

/* ---------- 当天份数 ---------- */
var T = '2026-12-23'
var day = L.readDay(null, T)
check('平时 1 份', L.num(day, 'kousuan') === 1)
day = L.setNum(day, 'kousuan', 3)
day = L.setNum(day, 'pinyin', 0)
check('记住当天份数', L.num(L.readDay(JSON.parse(JSON.stringify(day)), T), 'kousuan') === 3 && L.num(day, 'pinyin') === 0)
check('第二天恢复成 1', L.num(L.readDay(day, '2026-12-24'), 'kousuan') === 1 && L.num(L.readDay(day, '2026-12-24'), 'pinyin') === 1)
check('0 到 6', L.num(L.setNum(day, 'kousuan', 9), 'kousuan') === 6 && L.num(L.setNum(day, 'kousuan', -2), 'kousuan') === 0)
same('0 份不打', L.using(d0, day), ['aoshu', 'kousuan', 'migong'])
var rolled = L.reroll(L.markPrinted(day, ['kousuan', 'aoshu']), 'kousuan')
check('重新生成：那一份不再算「今天已打印」，别的照旧', !rolled.printed.kousuan && rolled.printed.aoshu)
check('重新生成换种子，别的板块不变', L.seed(T, 'kid1', 'kousuan', L.rollOf(rolled, 'kousuan')) !== L.seed(T, 'kid1', 'kousuan', 0) && L.rollOf(rolled, 'migong') === 0)
check('同一天同一份：刷新不变；换天、换孩子就变', L.seed(T, 'kid1', 'migong', 0) === L.seed(T, 'kid1', 'migong', 0) &&
  L.seed(T, 'kid1', 'migong', 0) !== L.seed('2026-12-24', 'kid1', 'migong', 0) && L.seed(T, 'kid1', 'migong', 0) !== L.seed(T, 'kid2', 'migong', 0))
check('种子在设置允许的范围里', L.seed(T, 'kid1', 'migong', 0) >= 1 && L.seed(T, 'kid1', 'migong', 0) <= 999999999)

/* ---------- 打印顺序 ---------- */
var three = { d: T, n: { pinyin: 2, kousuan: 3, migong: 1 }, roll: {}, printed: {} }
var cfg = L.read({ order: d0.order, on: ['pinyin', 'kousuan', 'migong'], ans: {} }, false)
same('按人排：第 1 个孩子整套，再第 2 个、第 3 个，答案最后', L.jobs(cfg, three, function (k) { return k === 'kousuan' ? 1 : 0 }).map(function (j) { return j.ans ? j.k + '答案' : j.k + j.copy }),
  ['pinyin1', 'kousuan1', 'migong1', 'pinyin2', 'kousuan2', 'kousuan3', 'kousuan答案'])
same('没勾印答案就没有答案页', L.jobs(L.setAns(cfg, 'kousuan', false), three, function (k) { return k === 'kousuan' ? 1 : 0 }).filter(function (j) { return j.ans }), [])
check('页数：题目页乘份数，答案一份', L.pages(cfg, three, { pinyin: { work: 1, once: 0 }, kousuan: { work: 1, once: 1 }, migong: { work: 2, once: 1 } }) === 2 + 3 + 2 + 1)

/* ---------- 交给板块页的设置 ---------- */
var ks = L.overlay('kousuan', { 'sumsum:settings:v1': { count: 60, columns: 3, paper: 'landscape', copies: 4, answerPage: false, min: 3 } }, [])
var s = ks['sumsum:settings:v1']
check('口算：每行 2 题、20 题、纵向、1 份、答案先出好，别的设置沿用', s.columns === 2 && s.count === 20 && s.paper === 'portrait' && s.copies === 1 && s.answerPage === true && s.min === 3, s)
var mg = L.overlay('migong', { 'sumsum:migong:v1': { level: 'L3', count: 2, copies: 2 } }, [])['sumsum:migong:v1']
check('游戏：难度题量沿用，份数交给清单', mg.level === 'L3' && mg.count === 2 && mg.copies === 1 && mg.answerPage === true)
var ao = L.overlay('aoshu', { 'sumsum:aoshu:v1': { reviewTopics: '', lessonPage: true, count: 8 } }, ['daxiao', 'coushi'])['sumsum:aoshu:v1']
check('奥数：没勾范围就用学过的课；讲解页不印', ao.reviewTopics === 'daxiao,coushi' && ao.lessonPage === false && ao.count === 8)
/* 暂不出题的课（2026-12-23） */
require('../js/aoshu-topics.js')
var AO = 'sumsum:aoshu:v1'
check('奥数：学过的课里去掉暂不出题的', L.overlay('aoshu', {}, ['daxiao', 'qiaosuanjj'])[AO].reviewTopics === 'daxiao')
check('奥数：范围里只勾了暂不出题的课 → 当没勾过', L.overlay('aoshu', { 'sumsum:aoshu:v1': { reviewTopics: 'qiaosuanjj' } }, ['daxiao'])[AO].reviewTopics === 'daxiao')
var pz = globalThis.SumSum.aoshu.PAUSED.splice(0)
check('奥数：名单清空后又能出', L.overlay('aoshu', {}, ['daxiao', 'qiaosuanjj'])[AO].reviewTopics === 'daxiao,qiaosuanjj')
pz.forEach(function (id) { globalThis.SumSum.aoshu.PAUSED.push(id) })
check('奥数：勾过范围照勾的', L.overlay('aoshu', { 'sumsum:aoshu:v1': { reviewTopics: 'coushi' } }, ['daxiao'])['sumsum:aoshu:v1'].reviewTopics === 'coushi')
check('奥数：一课没学过先出第 1 课，学过出综合', L.src('aoshu', { learned: [], scope: '', first: 'daxiao' }).indexOf('topic=daxiao') > 0 && L.src('aoshu', { learned: ['daxiao'], scope: '', first: 'daxiao' }).indexOf('review=true') > 0)

/* ---------- 嵌入模式的存储 ---------- */
;(function () {
  mem = { 'sumsum:migong:v1': '{"level":"L2","copies":2}', 'sumsum:kousuan:mode:v1': '{"kind":"book"}' }
  var pushed = []
  var parentStore = globalThis.SumSum.store
  var code = fs.readFileSync(path.join(__dirname, '../js/store.js'), 'utf8')
  var frame = { name: 'zhb-embed:migong', localStorage: globalThis.localStorage, __SUMSUM_PLAN: 'free' }
  frame.parent = { __SUMSUM_PLAN: 'full', SumSum: { store: { raw: Object.assign({}, parentStore.raw, { set: function (k, v) { pushed.push(k); parentStore.raw.set(k, v) } }) },
    todayEmbed: function () { return { overlay: { 'sumsum:migong:v1': { level: 'L2', copies: 1 } }, base: 7 } } } }
  new Function('window', code)(frame)
  var st = frame.SumSum.store
  check('嵌入：认得出来、带着参数', st.embed && st.embed.base === 7)
  check('嵌入：读到的是今天页给的设置', st.get('sumsum:migong:v1').copies === 1 && JSON.parse(st.getString('sumsum:migong:v1')).copies === 1)
  check('嵌入：别的设置照常读', st.get('sumsum:kousuan:mode:v1').kind === 'book')
  st.set('sumsum:migong:v1', { level: 'L4', copies: 1 })
  st.set('sumsum:kousuan:mode:v1', { kind: 'level' })
  st.remove('sumsum:kousuan:plans:v1')
  check('嵌入：改设置不落盘，页面自己看得到', JSON.parse(mem['sumsum:migong:v1']).copies === 2 && JSON.parse(mem['sumsum:kousuan:mode:v1']).kind === 'book' && st.get('sumsum:migong:v1').level === 'L4' && !pushed.length)
  st.set('sumsum:shizi:daily:v1', { papers: [1] })
  st.set('sumsum:aoshu:composite-day:v1', { date: T })
  st.set('sumsum:pinyin:sheet:v1:2026-12-23:1223-AAAA', { id: 1 })
  check('嵌入：进度（识字卷、奥数当天卷、拼音卷）真的保存', pushed.length === 3 && JSON.parse(mem['sumsum:shizi:daily:v1']).papers.length === 1, pushed)
  check('嵌入：账号版本跟今天页一致', frame.__SUMSUM_PLAN === 'full')
  var alone = { name: 'zhb-embed:migong', localStorage: globalThis.localStorage }
  alone.parent = alone
  new Function('window', code)(alone)
  check('单独打开的页面不受影响', !alone.SumSum.store.embed)
})()

/* ---------- 口算：复习的错题换成同类新题 ---------- */
require('../js/kousuan-tags.js')
require('../js/sheets-core.js')
;(function () {
  var KT = globalThis.SumSum.kousuanTags
  var SC = globalThis.SumSum.sheetsCore
  var keys = ['8 + 5', '13 − 6', '12 + 5', '7 × 8', '56 ÷ 7', '3 + 9 − 4', '17 ÷ 5', '46 + 27', '40 + 30']
  for (var n = 1; n <= 30; n++) {
    var out = KT.likeKeys(keys, { seed: n * 101 })
    check('口算：道数不变', out.length === keys.length)
    out.forEach(function (k, i) {
      var a = KT.mustQuestion(keys[i])
      var b = KT.mustQuestion(k)
      check('口算「' + keys[i] + '」换成同一类：' + k, !!b && k !== keys[i] && SC.kousuanCat(a) === SC.kousuanCat(b) && b.tokens.length === a.tokens.length && !a.remainder === !b.remainder)
    })
    check('口算：换出来的不重复', new Set(out).size === out.length, out)
  }
  var b20 = KT.likeKeys(['8 + 5'], { seed: 5 })[0]
  check('口算：范围也不变（20 以内还是 20 以内）', KT.mustQuestion(b20).answer <= 20 && KT.mustQuestion(b20).answer > 10, b20)
  same('口算：认不出的题原样留着', KT.likeKeys(['(3 + 4) × 2'], { seed: 5 }), ['(3 + 4) × 2'])
  same('口算：同一个种子结果一样', KT.likeKeys(keys, { seed: 9 }), KT.likeKeys(keys, { seed: 9 }))
  var W = { add20c: 1, sub20b: 1, mulT5: 1 } /* 20 道分三种，余下 2 道给谁看种子 */
  function tally(seed) {
    var c = {}
    KT.generate({ weights: W, count: 20, seed: seed, planSeed: 77 }).questions.forEach(function (q) { var x = SC.kousuanCat(q); c[x] = (c[x] || 0) + 1 })
    return JSON.stringify(Object.keys(c).sort().map(function (k) { return k + c[k] }))
  }
  check('口算：换种子，各类题的道数不变', tally(1) === tally(2) && tally(2) === tally(3), [tally(1), tally(2), tally(3)])
})()

/* ---------- 奥数：同一课同一题型换新题 ---------- */
require('../js/settings.js')
require('../js/aoshu-topics.js')
fs.readdirSync(path.join(__dirname, '../js')).filter(function (f) { return /^aoshu-topic-.*\.js$/.test(f) }).forEach(function (f) { require('../js/' + f) })
require('../js/aoshu-settings.js')
;(function () {
  var A = globalThis.SumSum.aoshu
  var set = A.settings.sanitize({ count: 5, review: true })
  var ids = A.OUTLINE.filter(function (o) { return A.topics[o.id] }).map(function (o) { return o.id })
  var changed = 0
  var total = 0
  ids.forEach(function (id, i) {
    var t = A.topics[id]
    var old = A.util.withSeed(1000 + i, function () {
      return t.variants.slice(0, 5).map(function (v) { return Object.assign({}, A.util.drawVariant(set, id, v.id, {}) || {}, { topicId: id, topicLabel: 'x ' + id, isReview: v === t.variants[0] }) })
    }).filter(function (q) { return q.key })
    var now = A.util.withSeed(5000 + i, function () { return A.util.redraw(old, set) })
    check('奥数 ' + id + '：道数、课、题型、复习标记不变', now.length === old.length && now.every(function (q, j) {
      return q.topicId === old[j].topicId && q.variant === old[j].variant && q.isReview === old[j].isReview && q.topicLabel === old[j].topicLabel
    }))
    now.forEach(function (q, j) { total++; if (q.key !== old[j].key) changed++ })
  })
  check('奥数：题真的换了（题库只有一两道的除外）', changed / total > 0.95, changed + '/' + total)
})()

/* ---------- 拼音：同一课换词 ---------- */
require('../js/pinyin-syllables.js')
require('../js/pinyin-words.js')
require('../js/pinyin-data.js')
require('../js/pinyin-core.js')
;(function () {
  var P = globalThis.SumSum.pinyin
  var first = P.daily('2026-12-01', [], {}, { id: '1201-AAAA' })
  var sheets = [first]
  var marks = {}
  var kinds = {}
  var swapped = 0
  var words = 0
  for (var i = 1; i < 45; i++) {
    var prev = sheets[sheets.length - 1]
    if (prev) {
      marks[prev.id] = {}
      prev.groups.forEach(function (g) { g.items.forEach(function (it, j) { marks[prev.id][it.id] = { result: (i + j) % 4 ? 'ok' : 'miss' } }) })
    }
    var date = P.addDays('2026-12-01', i)
    var sheet = P.daily(date, sheets, marks, { id: 'S' + i })
    if (!sheet) continue
    sheets.push(sheet)
    kinds[sheet.plan.stage] = 1
    var before = JSON.stringify(sheet)
    var now = P.redraw(sheet, i, 'N' + i)
    check('拼音：不改原卷、换了卷号', JSON.stringify(sheet) === before && now.id === 'N' + i && now.date === sheet.date)
    same('拼音：安排、分组、教学卡不变', [now.plan, now.title, now.cards, now.groups.map(function (g) { return [g.id, g.label, g.items.length, g.review] })],
      [sheet.plan, sheet.title, sheet.cards, sheet.groups.map(function (g) { return [g.id, g.label, g.items.length, g.review] })])
    now.groups.forEach(function (g, gi) {
      g.items.forEach(function (it, j) {
        var o = sheet.groups[gi].items[j]
        check('拼音：题号、类型、课不变', it.id === o.id && it.kind === o.kind && it.lesson === o.lesson, [o, it])
        if (o.kind === 'word') { words++; if (it.text !== o.text) swapped++; check('拼音：换的是有答案的真词', !!it.answer && it.pool === o.pool) }
        if (g.review && o.kind !== 'word' && o.kind !== 'tone') check('拼音：该复习的字母原样保留', it.text === o.text)
      })
    })
    var texts = now.groups.flatMap(function (g) { return g.items.map(function (it) { return it.text }) })
    check('拼音：一张卷里不重复', new Set(texts).size === new Set(sheet.groups.flatMap(function (g) { return g.items.map(function (it) { return it.text }) })).size, texts)
  }
  check('拼音：走过了摸底、重学、难点', kinds.placement && kinds.lesson && kinds.hard, kinds)
  check('拼音：词大多换得掉', swapped / words > 0.8, swapped + '/' + words)
})()

/* ---------- 识字：该复习的字留着，其余换新 ---------- */
require('../js/shizi-data.js')
require('../js/shizi-rj-data.js')
require('../js/shizi-core.js')
;(function () {
  var Z = globalThis.SumSum.shizi
  function fresh(seed) {
    mem = seed || {}
    delete require.cache[require.resolve('../js/shizi-mark.js')]
    require('../js/shizi-mark.js')
    var M = globalThis.SumSum.shiziMark
    M.setToday(function () { return T })
    return M
  }
  function arr(x) { return Array.from(x) }
  ;[['hongen', 0, 'rand'], ['rj1b', 5, 'seq'], ['rj1b', 5, 'rand']].forEach(function (b) {
    Z.useBook(b[0], b[1], b[2])
    var pool = Z.pool().slice(0, 3).map(function (x) { return x.ch || x })
    var w = {}
    pool.forEach(function (ch) { w[ch] = { add: '2026-12-20', n: 1, k: 0, due: '2026-12-21' } })
    var M = fresh({ 'sumsum:shizi:wrong:v3': JSON.stringify(w) })
    var p = Object.assign({}, M.ensurePaper())
    check('识字 ' + b + '：先有错字在卷上', p.wrong.length === 3, p)
    var q = M.regenPaper()
    var name = '识字 ' + b.join('/') + ' 重新生成'
    check(name + '：该复习的字都在', arr(p.wrong).every(function (ch) { return q.chars.indexOf(ch) >= 0 }) && q.wrong === p.wrong)
    check(name + '：其余的字换新、数量不变', arr(q.chars).length === arr(p.chars).length && arr(q.chars).filter(function (ch) { return p.chars.indexOf(ch) >= 0 }).length === 3, [p.chars, q.chars])
    check(name + '：还是今天那一张，没多出一张', q.d === p.d && M.paperCount() === 1 && JSON.parse(mem['sumsum:shizi:daily:v1']).papers[0].chars === q.chars)
    if (b[2] === 'seq') {
      M.regenPaper()
      check(name + '：课本顺序的进度不往前跳', M.paperAt(0).seq.next === 0, M.paperAt(0).seq)
    }
  })
  Z.useBook('hongen', 0, 'rand')
  /* 今天该看哪张：旧卷打印过没打分 → 留着；没打印过 → 换成今天的 */
  function old() { return { 'sumsum:shizi:daily:v1': JSON.stringify({ papers: [{ d: '2026-12-20', chars: '一二三', wrong: '', settled: false }] }) } }
  var M1 = fresh(old())
  check('旧卷打印过没打分：还是它', M1.todayPaper(function () { return true }).d === '2026-12-20')
  var M2 = fresh(old())
  var np = M2.todayPaper(function () { return false })
  check('旧卷没打印过：直接出今天的', np.d === T && M2.paperCount() === 1, np)
  var M3 = fresh({ 'sumsum:shizi:daily:v1': JSON.stringify({ papers: [{ d: T, chars: '一二三', wrong: '', settled: true }] }) })
  check('今天的打过分了：还显示今天这张，不提前出明天的', M3.todayPaper(function () { return true }).d === T && M3.paperCount() === 1)
  check('打过分的不能重新生成', M3.regenPaper() === null)
  /* 2026-12-23 站长遇到的：卷面日期早排了两天，写着今天日期的那张其实前天就考过了，不能再拿出来 */
  function ahead(on) { return { 'sumsum:shizi:daily:v1': JSON.stringify({ papers: [
    { d: T, chars: '一二三', wrong: '', settled: true }, { d: Z.addDays(T, 1), chars: '四五六', wrong: '', settled: true, on: on }] }) } }
  var no = function () { return false }
  var M4 = fresh(ahead(Z.addDays(T, -1)))
  var n4 = M4.todayPaper(no)
  check('日期写着今天、其实早考过的卷：出新的一张', n4.d === Z.addDays(T, 2) && !n4.settled && M4.paperCount() === 3, n4)
  check('再打开还是这张新的', M4.todayPaper(no).chars === n4.chars && M4.paperCount() === 3)
  M4.settle(arr(n4.chars), M4.paperAt(2))
  M4.ensurePaper()
  check('新的这张打完分：今天还显示它', M4.todayPaper(no).chars === n4.chars && M4.todayPaper(no).settled)
  var M5 = fresh(ahead(Z.addDays(T, -1)))
  var printedOld = function (p, day) { return day === T && p.d === T }
  check('旧卷今天已经重新打印了：就用它，不再多出一张', M5.todayPaper(printedOld).d === T && M5.paperCount() === 2)
  M5.settle(arr('一二三'), M5.paperAt(0))
  check('重印的旧卷今天打完分：今天页认得', M5.paperAt(0).on === T && M5.todayPaper(no).d === T && M5.paperCount() === 2)
})()

console.log((bad ? '✗ ' + bad + ' 处不对，' : '✓ ') + good + ' 项通过')
process.exit(bad ? 1 : 0)
