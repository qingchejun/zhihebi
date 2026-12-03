/**
 * 英语单词（/yingyu）校验。用法：node tools/check-yingyu.js
 * 规则见 docs/superpowers/specs/2026-12-03-yingyu-design.md。
 * 一、词表与素材：结构、重复、图和声音文件都在。二、复习规则（js/yingyu-core.js，无 DOM）。
 */
'use strict'

var fs = require('fs')
var path = require('path')
require('../js/yingyu-data.js')
require('../js/yingyu-core.js')
var D = globalThis.SumSum.yingyuData
var C = globalThis.SumSum.yingyuCore
var ROOT = path.join(__dirname, '..')

var ok = 0, bad = 0
function check(name, cond, extra) {
  if (cond) ok++
  else { bad++; console.log('✗', name, extra === undefined ? '' : JSON.stringify(extra)) }
}

/* ---- 一、词表与素材 ---- */
var ids = D.words.map(function (w) { return w.id })
check('词 id 不重复', new Set(ids).size === ids.length)
check('课本一上 5 个单元共 71 词（书后单词表）', D.units.filter(function (u) { return /^xqh1a-/.test(u.id) })
  .reduce(function (n, u) { return n + u.words.length }, 0) === 71)
check('每个单元的词都在词表里', D.units.every(function (u) { return u.words.every(function (id) { return ids.indexOf(id) >= 0 }) }))
check('每个词都有英文、中文、例句、主题', D.words.every(function (w) { return w.en && w.zh && w.s && w.sa && w.topic }))
var missing = []
D.words.forEach(function (w) {
  if (w.pic && !fs.existsSync(path.join(ROOT, 'img/yingyu/pic', w.id + '.png'))) missing.push(w.id + '.png')
  ;[w.id, w.id + '-slow', w.sa].forEach(function (f) {
    if (!fs.existsSync(path.join(ROOT, 'img/yingyu/audio', f + '.mp3'))) missing.push(f + '.mp3')
  })
})
;['start', 'listen', 'say', 'new', 'done', 'right', 'wrong'].forEach(function (k) {
  if (!fs.existsSync(path.join(ROOT, 'img/yingyu/audio/zh-' + k + '.mp3'))) missing.push('zh-' + k + '.mp3')
})
check('图和声音文件都在', missing.length === 0, missing.slice(0, 8))
var picCount = D.words.filter(function (w) { return w.pic }).length
check('有图、没图的词都够四选一', picCount >= 4 && D.words.length - picCount >= 4)

/* ---- 二、日期 ---- */
check('加天数跨月', C.addDays('2026-12-30', 3) === '2027-01-02')
check('加天数跨闰日', C.addDays('2028-02-28', 1) === '2028-02-29')

/* ---- 三、单条记录的升降 ---- */
var T = '2026-12-03'
var r = C.grade(undefined, true, T)
check('新词小测答对 → 第 1 档、隔 3 天', r.lv === 1 && r.due === '2026-12-06' && r.first === T && !r.out, r)
r = C.grade(r, true, '2026-12-06')
check('第 1 档答对 → 第 2 档、隔 10 天', r.lv === 2 && r.due === '2026-12-16', r)
r = C.grade(r, true, '2026-12-16')
check('第 2 档答对 → 毕业（连对 3 次）', r.out === true && r.due === null && r.first === T, r)
var w = C.grade(r, false, '2027-01-05')
check('毕业后再错 → 重新进队、明天考、错次累计', !w.out && w.lv === 0 && w.due === '2027-01-06' && w.n === 1 && w.first === T, w)
var x = C.grade({ lv: 2, due: T, n: 2, first: '2026-11-01' }, false, T)
check('任何一档答错 → 回第 0 档、明天考、错次 +1', x.lv === 0 && x.due === '2026-12-04' && x.n === 3, x)
var y = C.grade(undefined, false, T)
check('新词小测答错 → 第 0 档、明天考', y.lv === 0 && y.due === '2026-12-04' && y.n === 1, y)
check('grade 不改传进来的对象', (function () { var o = { lv: 1, due: T, n: 0 }; C.grade(o, true, T); return o.lv === 1 })())

/* ---- 四、组一天 ---- */
var S = { perDay: 4, cap: 25 }
var day = C.buildDay(D, {}, S, T)
var news = day.items.filter(function (i) { return i.type === 'new' })
var quiz = day.items.filter(function (i) { return i.type === 'quiz' })
check('一个都没学过：只有 4 个新词 + 4 道小测', news.length === 4 && quiz.length === 4 && day.items.length === 8, day.items)
check('新词按课本顺序（Unit 1 开头）', news.map(function (i) { return i.id }).join() === 'hello,nice,to,meet')
check('新词先全部看完，再小测', day.items.slice(0, 4).every(function (i) { return i.type === 'new' }))
check('小测的词就是今天的新词', quiz.map(function (i) { return i.id }).sort().join() === news.map(function (i) { return i.id }).sort().join())
check('同一天组两次一模一样（冻结前也确定）', JSON.stringify(C.buildDay(D, {}, S, T)) === JSON.stringify(day))

var words = {}
;['hello', 'nice', 'to', 'meet'].forEach(function (id) { words[id] = { ting: C.grade(undefined, true, '2026-11-30') } })
words.to = { ting: C.grade(undefined, false, '2026-12-02') }
var day2 = C.buildDay(D, words, S, T)
var rev = day2.items.filter(function (i) { return i.type === 'ting' })
check('到期的复习出现在前面（hello/nice/meet 到期、to 昨天错）', rev.map(function (i) { return i.id }).sort().join() === 'hello,meet,nice,to' &&
  day2.items[0].type === 'ting', day2.items)
check('学过的词不再当新词，接着往下学', day2.items.filter(function (i) { return i.type === 'new' }).map(function (i) { return i.id }).join() === 'you,hi,lets,play')
check('会说只考有图的、听懂到了第 1 档的词（hello）', day2.items.filter(function (i) { return i.type === 'shuo' }).map(function (i) { return i.id }).join() === 'hello', day2.items)
var lastRev = -1, firstNew = day2.items.length
day2.items.forEach(function (it, k) { if (it.type === 'ting' || it.type === 'shuo') lastRev = k; if (it.type === 'new' && k < firstNew) firstNew = k })
check('先复习、后新词', lastRev < firstNew)

var many = {}
D.words.slice(0, 30).forEach(function (w) { many[w.id] = { ting: { lv: 0, due: '2026-12-01', n: 1, first: '2026-11-20' } } })
var day3 = C.buildDay(D, many, S, T)
check('复习超过上限：只出 25 个、当天不出新词', day3.items.filter(function (i) { return i.type === 'ting' || i.type === 'shuo' }).length === 25 &&
  day3.items.filter(function (i) { return i.type === 'new' }).length === 0 && day3.onlyReview === true)
var gone = { out: true, lv: 3, due: null, n: 0 }
check('两条线都毕业的词不出现', C.buildDay(D, { hello: { ting: gone, shuo: gone } }, S, T).items
  .filter(function (i) { return i.id === 'hello' }).length === 0)
var half = C.buildDay(D, { hello: { ting: gone } }, S, T).items.filter(function (i) { return i.id === 'hello' })
check('听懂毕业、会说还没考：只出会说', half.length === 1 && half[0].type === 'shuo', half)
check('每天新词数可调（2 个）', C.buildDay(D, {}, { perDay: 2, cap: 25 }, T).items.filter(function (i) { return i.type === 'new' }).length === 2)

/* ---- 五、作答 ---- */
var st = C.answer(day, {}, 4, true, T) /* 第 5 题是第一道小测 */
var qid = day.items[4].id
check('小测答对：记录进第 1 档、指针前进', st.words[qid].ting.lv === 1 && st.day.pos === 5 && st.day.items.length === 8)
var st2 = C.answer(day, {}, 4, false, T)
check('小测答错：今天末尾再考一遍（不再记分）、记录第 0 档明天考', st2.day.items.length === 9 && st2.day.items[8].id === qid &&
  st2.day.items[8].again === true && st2.words[qid].ting.lv === 0 && st2.words[qid].ting.due === '2026-12-04')
var st3 = C.answer(st2.day, st2.words, 8, true, T)
check('再考一遍答对：不改记录（还是明天考）', st3.words[qid].ting.lv === 0 && st3.words[qid].ting.due === '2026-12-04' && st3.day.pos === 9)
var st4 = C.answer(day, {}, 0, true, T)
check('新词卡「看完」只前进、不记分', st4.day.pos === 1 && Object.keys(st4.words).length === 0)
check('answer 不改传进来的 day', day.pos === 0 && day.items.length === 8)
var shuoDay = { date: T, pos: 0, items: [{ type: 'shuo', id: 'hello' }] }
var st5 = C.answer(shuoDay, { hello: { ting: { lv: 1, due: T, n: 0, first: T } } }, 0, false, T)
check('会说答错只动会说那条线', st5.words.hello.shuo.lv === 0 && st5.words.hello.ting.lv === 1)

/* ---- 六、四个选项 ---- */
var opt = C.options(D, {}, 'hello', 'seed1')
check('有图的词：四个选项都是有图的词、含答案、不重复', opt.length === 4 && opt.indexOf('hello') >= 0 && new Set(opt).size === 4 &&
  opt.every(function (id) { return D.words.find(function (w) { return w.id === id }).pic }), opt)
var opt2 = C.options(D, {}, 'to', 'seed1')
check('没图的词：四个选项都是没图的词', opt2.length === 4 && opt2.indexOf('to') >= 0 &&
  opt2.every(function (id) { return !D.words.find(function (w) { return w.id === id }).pic }), opt2)
check('同一个种子选项一样（刷新不变脸）', C.options(D, {}, 'hello', 'seed1').join() === opt.join())
var opt3 = C.options(D, {}, 'red', 'x')
check('优先同主题（颜色配颜色）', opt3.filter(function (id) { return D.words.find(function (w) { return w.id === id }).topic === 'colour' }).length === 4, opt3)
var opt4 = C.options(D, {}, 'to', 'x')
check('没学过几个词时，干扰项挑离得近的（第一天考 to 不出 Unit 4 的 worry）', opt4.every(function (id) {
  return D.units[0].words.indexOf(id) >= 0 || D.units[1].words.indexOf(id) >= 0 }), opt4)
var spread = {}
for (var k = 0; k < 40; k++) spread[C.options(D, {}, 'red', 's' + k).indexOf('red')] = 1
check('答案位置不固定', Object.keys(spread).length >= 3)

console.log(bad ? '---- 英语单词有 ' + bad + ' 条没过（共 ' + (ok + bad) + ' 条）' : '✓ 英语单词全部通过（' + ok + ' 条）')
process.exit(bad ? 1 : 0)
