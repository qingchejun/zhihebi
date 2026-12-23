/**
 * 两台设备之间的打分和复习（2026-12-23）。用法：node tools/check-review-sync.js
 *
 * 用真的 store / sync / shizi-mark / sheets-core，各开一个独立环境当「手机」「电脑」，共用一个内存里的云端。
 * 压住：手机还没同步完就打了识字的分，电脑预出的明日卷要有刚错的字；一直开着的旧页面再打分不盖掉手机记的错字；
 * 打开页面原样存一遍设置不算改动；离开页面时没推的补推。
 */
'use strict'

var vm = require('vm')
var fs = require('fs')
var path = require('path')

var bad = 0
var good = 0
function check(name, cond, got) {
  if (cond) { good++; return }
  bad++
  console.log('✗ ' + name + (got === undefined ? '' : '　实际 ' + JSON.stringify(got)))
}

var cloud = {}
var clock = Date.parse('2026-12-01T20:00:00+08:00')
var FILES = ['store', 'sheets-core', 'shizi-data', 'shizi-rj-data', 'shizi-core', 'shizi-mark', 'sync-core', 'sync'].map(function (f) {
  return new vm.Script(fs.readFileSync(path.join(__dirname, '../js', f + '.js'), 'utf8'), { filename: f + '.js' })
})

function FakeDate() { return arguments.length ? Reflect.construct(Date, arguments) : new Date(clock) }
FakeDate.now = function () { return clock }
FakeDate.UTC = Date.UTC
FakeDate.parse = Date.parse
FakeDate.prototype = Date.prototype

function device() { return { local: {}, tab: {} } }
/* 打开一个页面：重新加载全部脚本，存储是这台设备自己的 */
function openPage(dev) {
  var win = { Date: FakeDate, console: console, URLSearchParams: URLSearchParams, TextEncoder: TextEncoder, setTimeout: setTimeout, clearTimeout: clearTimeout }
  var on = {}
  win.window = win
  win.globalThis = win
  win.reloads = 0
  win.sent = []
  win.location = { reload: function () { win.reloads++ } }
  win.addEventListener = function (t, fn) { (on[t] = on[t] || []).push(fn) }
  win.emit = function (t) { (on[t] || []).forEach(function (fn) { fn({}) }) }
  function storage(m) {
    return {
      get length() { return Object.keys(m).length },
      key: function (i) { return Object.keys(m)[i] },
      getItem: function (k) { return k in m ? m[k] : null },
      setItem: function (k, v) { m[k] = String(v) },
      removeItem: function (k) { delete m[k] }
    }
  }
  win.localStorage = storage(dev.local)
  win.sessionStorage = storage(dev.tab)
  var api = {
    pull: async function () { return { status: 200, body: { items: Object.keys(cloud).map(function (k) { return Object.assign({ key: k }, cloud[k]) }) } } },
    push: async function (items) {
      items.forEach(function (it) { if (!cloud[it.key] || cloud[it.key].updated_at < it.updated_at) cloud[it.key] = { value: it.value, updated_at: it.updated_at } })
      return { status: 200, body: {} }
    }
  }
  win.fetch = function (u, o) { win.sent.push(o); return api.push(JSON.parse(o.body).items) }
  win.SumSum = { account: { state: { loggedIn: true, email: 'a@b.co' }, request: function (p, body, f) { return p === '/api/data' ? api.pull() : f ? f(p, { body: JSON.stringify(body) }) : api.push(body.items) } } }
  vm.createContext(win)
  FILES.forEach(function (s) { s.runInContext(win) })
  win.sync = async function (ms) {
    await win.SumSum.sync.init({ api: api, debounce: ms || 1 })
    await new Promise(function (r) { setTimeout(r, 8) })
  }
  return win
}
async function visit(dev) {
  dev.tab = {} /* 新开一个标签页 */
  var w = openPage(dev)
  await w.sync()
  if (w.reloads) { w = openPage(dev); await w.sync() }
  return w
}
function settleWith(M, paper, wrong) {
  wrong.forEach(function (ch) { M.togglePick(ch) })
  M.settle(Array.from(paper.chars), paper)
}
var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms) }) }

;(async function () {
  var pc = device()
  var phone = device()

  /* 1. 连续 4 天：电脑出卷，手机打分（每天 3 个没认出），当晚电脑再打开，看到的下一张要含这 3 个 */
  for (var day = 1; day <= 4; day++) {
    clock += 60000
    var w = await visit(pc)
    w.SumSum.shiziMark.ensurePaper()
    await wait(8)
    clock += 60000
    await visit(phone)
    var p = openPage(phone) /* 网络慢：又打开一次，还没同步完就开始打分 */
    var M = p.SumSum.shiziMark
    var paper = M.paperAt(M.paperCount() - 1)
    var wrong = Array.from(paper.chars).slice(4, 7)
    settleWith(M, paper, wrong)
    await p.sync()
    clock += 60000
    w = await visit(pc)
    var next = w.SumSum.shiziMark.ensurePaper()
    var hit = wrong.filter(function (ch) { return next.chars.indexOf(ch) >= 0 }).length
    check('第 ' + day + ' 天：当晚电脑预出的下一张含刚错的 3 个字', next.d > paper.d && !next.settled && hit === 3, { hit: hit, d: next.d, was: paper.d })
    await wait(8)
    clock += 86400000 - 180000
  }

  /* 2. 撤销后别的设备不再看到那笔 */
  p = await visit(phone)
  M = p.SumSum.shiziMark
  settleWith(M, M.ensurePaper(), [])
  M.undoSettle()
  await wait(8)
  check('撤销：云端写空值', cloud['sumsum:shizi:undo:v1'].value === 'null' && !M.canUndo())

  /* 3. 旧页面一直开着，手机记的错字同步进来（没刷新）后，旧页面再打分不能盖掉 */
  w = await visit(pc)
  var old = w.SumSum.shiziMark
  clock += 60000
  p = await visit(phone)
  ;['窗', '牢', '升'].forEach(function (ch) { p.SumSum.shiziMark.togglePick(ch) })
  p.SumSum.shiziMark.settle(['窗', '牢', '升'])
  await wait(8)
  clock += 60000
  await w.SumSum.sync.pullMissing()
  old.togglePick('龘')
  old.settle(['龘'])
  await wait(8)
  var marks = JSON.parse(cloud['sumsum:shizi:wrong:v3'].value)
  check('旧页面打分不盖掉手机刚记的错字', ['窗', '牢', '升', '龘'].every(function (ch) { return marks[ch] && !marks[ch].out }), Object.keys(marks).slice(-6))
  check('旧页面能撤销自己这笔，手机记的还在', (old.undoSettle(), old.has('窗') && !old.has('龘')))

  /* 4. 自动刷新：一分钟最多 5 次，过一分钟又可以 */
  cloud['sumsum:x:v1'] = { value: '1', updated_at: clock + 1 }
  var t = device()
  w = openPage(t); await w.sync()
  check('拉到新数据 → 刷新', w.reloads === 1)
  var n = 1
  for (var i = 2; i < 12; i++) {
    cloud['sumsum:x:v1'] = { value: String(i), updated_at: clock + i }
    w = openPage(t); await w.sync()
    n += w.reloads
  }
  check('一直有新数据也不会没完没了地刷：一分钟最多 5 次', n === 5, n)
  clock += 61000
  cloud['sumsum:x:v1'] = { value: '99', updated_at: clock }
  w = openPage(t); await w.sync()
  check('同一个标签页过一分钟又能刷', w.reloads === 1)

  /* 5. 打开页面把旧设置原样存一遍，不盖掉手机刚改的 */
  w = await visit(pc)
  var KEY = 'sumsum:aoshu:v1'
  w.SumSum.store.set(KEY, { reviewTopics: 'a,b' })
  clock += 1000
  w.SumSum.store.set(KEY, { reviewTopics: 'a,b', count: 5 })
  await wait(8)
  clock += 60000
  p = await visit(phone)
  p.SumSum.sheetsCore.scopeAdd(p.SumSum.store, ['n'])
  await wait(8)
  clock += 60000
  w = openPage(pc)
  w.SumSum.store.set(KEY, { reviewTopics: 'a,b', count: 5 }) /* 奥数页一打开就会存 */
  await w.sync()
  check('原样存一遍不算改动，手机加的课留着', JSON.parse(cloud[KEY].value).reviewTopics === 'a,b,n' && w.SumSum.store.get(KEY).reviewTopics === 'a,b,n', cloud[KEY])

  /* 6. 防抖还没到就离开页面：补推，带 keepalive，不超过浏览器上限 */
  p = openPage(phone)
  await p.sync(60000)
  p.SumSum.store.set('sumsum:big:v1', 1)
  clock += 1000
  p.SumSum.store.set('sumsum:big:v1', '字'.repeat(30000))
  clock += 1000
  p.SumSum.store.set(KEY, { reviewTopics: 'a,b,n,m' })
  p.emit('pagehide')
  await wait(8)
  check('离开页面时补推', p.sent.length === 1 && p.sent[0].keepalive === true && JSON.parse(cloud[KEY].value).reviewTopics === 'a,b,n,m', p.sent.length)
  check('放不下的大条目不带（下次打开再推）', Buffer.byteLength(p.sent[0].body) < 64 * 1024 && p.sent[0].body.indexOf('sumsum:big') < 0)

  console.log((bad ? '✗ ' + bad + ' 处不对，' : '✓ 两台设备打分和复习 ') + good + ' 项通过')
  process.exit(bad ? 1 : 0)
})().catch(function (e) { console.error(e); process.exit(1) })
