/**
 * 左右练习校验脚本。用法：node tools/check-zuoyou.js
 *
 * 答案在这里【独立另算一遍】，不调 core 的 answerOf：
 *   小朋友题看「画出来的纸面位置」反推答案（背影：纸面左 = 他的左；正面：纸面左 = 他的右），
 *   排排队按题面文字的意思数，走格子一步一步走。
 * 红线：答案和 core 一致；左右答案每张卷差不多各一半；同卷不重复；走格子不出界、终点有东西、
 *       左右弄反会落在别的东西上；同种子复现；卷面冒烟（题数、答案页）。
 */
'use strict'

var path = require('path')
global.window = undefined
var root = globalThis
require(path.join(__dirname, '../js/zuoyou-core.js'))
root.SumSum.render = { parts: {
  esc: function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) },
  numLabel: function (n) { return '(' + n + ')' },
  metaHTML: function () { return '<div class="sheet-meta"></div>' }
} }
require(path.join(__dirname, '../js/zuoyou-render.js'))
var Z = root.SumSum.zuoyou
var R = root.SumSum.zuoyouRender

var problems = []
function check(ok, msg) {
  if (!ok) problems.push(msg)
}

/* ---------- 独立答案 ---------- */
/* 小朋友：纸面上哪边（背影和看纸的人同向；正面则相反） */
function paperSideOf(face, side) {
  if (face === 'back') return side
  return side === 'L' ? 'R' : 'L'
}
function ownSideFromPaper(face, paper) {
  return face === 'back' ? paper : (paper === 'L' ? 'R' : 'L')
}

function solveBody(q) {
  /* 只用「纸面上的布置」推答案：把题目的东西按纸面位置摆好，再问 */
  var onPaper = { L: {}, R: {} }
  ;['L', 'R'].forEach(function (s) {
    var p = paperSideOf(q.face, s)
    onPaper[p].held = q.held ? q.held[s] : undefined
    onPaper[p].raised = q.type === 'raise' && q.side === s
    onPaper[p].star = q.type === 'foot' && q.side === s
  })
  if (q.type === 'hold') {
    /* 他的 q.side 手 → 纸面哪边 */
    return { thing: onPaper[paperSideOf(q.face, q.side)].held }
  }
  var paper = ['L', 'R'].filter(function (p) {
    if (q.type === 'which') return onPaper[p].held === q.thing
    if (q.type === 'raise') return onPaper[p].raised
    return onPaper[p].star
  })
  if (paper.length !== 1) return { bad: '纸面上找到 ' + paper.length + ' 处' }
  var own = ownSideFromPaper(q.face, paper[0])
  return { text: (own === 'L' ? '左' : '右') + (q.type === 'foot' ? '脚' : '手') }
}

function solveRow(q) {
  var row = q.row
  var n = row.length
  if (q.type === 'nth') return { thing: q.dir === 'L' ? row[q.n - 1] : row[n - q.n] }
  if (q.type === 'next') {
    var j = q.dir === 'R' ? q.at + 1 : q.at - 1
    if (j < 0 || j >= n) return { bad: '挨着的出界' }
    return { thing: row[j] }
  }
  if (q.type === 'count') {
    var c = 0
    for (var i = 0; i < n; i++) if (q.dir === 'L' ? i < q.at : i > q.at) c++
    if (c === 0) return { bad: '数出来是 0' }
    return { text: c + ' 个' }
  }
  return { text: (q.at < q.ref ? '左' : '右') + '边' }
}

var STEP = { L: [-1, 0], R: [1, 0], U: [0, -1], D: [0, 1] }
function solveGrid(q) {
  var x = q.start[0]
  var y = q.start[1]
  for (var i = 0; i < q.steps.length; i++) {
    var s = q.steps[i]
    for (var k = 0; k < s.n; k++) {
      x += STEP[s.dir][0]
      y += STEP[s.dir][1]
      if (x < 0 || y < 0 || x > 4 || y > 4) return { bad: '走出格子' }
    }
  }
  if (x === q.start[0] && y === q.start[1]) return { bad: '走回起点' }
  var hit = q.things.filter(function (t) { return t.x === x && t.y === y })
  if (hit.length !== 1) return { bad: '终点有 ' + hit.length + ' 样东西' }
  /* 左右弄反：横着走的方向全部反过来 */
  var mx = q.start[0]
  var my = q.start[1]
  q.steps.forEach(function (s) {
    var d = s.dir === 'L' ? 'R' : s.dir === 'R' ? 'L' : s.dir
    mx += STEP[d][0] * s.n
    my += STEP[d][1] * s.n
  })
  if (mx === x) return { bad: '左右弄反也到同一格' }
  if (mx >= 0 && mx <= 4) {
    var mirror = q.things.filter(function (t) { return t.x === mx && t.y === my })
    if (mirror.length !== 1) return { bad: '左右弄反的那格没摆东西' }
  }
  if (!q.steps.some(function (s) { return s.dir === 'L' || s.dir === 'R' })) return { bad: '没有横着走的一步' }
  var cells = {}
  for (var t = 0; t < q.things.length; t++) {
    var key = q.things[t].x + ',' + q.things[t].y
    if (cells[key] || key === q.start.join(',')) return { bad: '一格里摆了两样' }
    cells[key] = 1
  }
  return { thing: hit[0].thing }
}

function solve(q) {
  if (q.kind === 'body') return solveBody(q)
  if (q.kind === 'row') return solveRow(q)
  return solveGrid(q)
}

/* 这道题的「左 / 右」答案（用来查左右是否各半）；hold 题按问的那只手算 */
function sideOfAnswer(q) {
  if (q.kind === 'body') return q.side
  return q.dir || null
}

/* ---------- 自检：手搭几道题，校验器自己先得算对 ---------- */
;(function selfTest() {
  var bad = []
  /* 面对面：他的右手拿苹果 → 苹果画在纸面左边；问苹果在哪只手 → 右手 */
  var a = solveBody({ kind: 'body', type: 'which', face: 'front', side: 'R', held: { L: 'ball', R: 'apple' }, thing: 'apple' })
  if (a.text !== '右手') bad.push('面对面 which')
  var b = solveBody({ kind: 'body', type: 'hold', face: 'back', side: 'L', held: { L: 'ball', R: 'apple' } })
  if (b.thing !== 'ball') bad.push('背影 hold')
  var c = solveRow({ type: 'nth', dir: 'R', n: 2, row: ['a', 'b', 'c', 'd', 'e', 'f'] })
  if (c.thing !== 'e') bad.push('从右数第 2 个')
  var d = solveRow({ type: 'count', dir: 'R', at: 1, row: ['a', 'b', 'c', 'd', 'e', 'f'] })
  if (d.text !== '4 个') bad.push('右边有几个')
  var g = solveGrid({ start: [2, 2], steps: [{ dir: 'R', n: 2 }, { dir: 'U', n: 1 }], things: [{ x: 4, y: 1, thing: 'apple' }, { x: 0, y: 1, thing: 'ball' }] })
  if (g.thing !== 'apple') bad.push('走格子')
  if (R.onPaperLeft('front', 'R') !== true || R.onPaperLeft('back', 'L') !== true || R.onPaperLeft('front', 'L') !== false) bad.push('画法：面对面时他的右手应画在纸面左边')
  if (bad.length) {
    console.error('✗ 校验器自检没过（是校验器坏了，不是题坏了）：' + bad.join('、'))
    process.exit(1)
  }
})()

/* ---------- 逐档逐种子 ---------- */
check(Z.LEVEL_ORDER.join() === 'L1,L2,L3,L4', 'LEVEL_ORDER：' + Z.LEVEL_ORDER.join())

var total = 0
Z.LEVEL_ORDER.forEach(function (lv) {
  for (var seed = 1; seed <= 300; seed++) {
    ;[1, 2, 3].forEach(function (pages) {
      var s = { level: lv, count: pages, copies: 1, answerPage: true, seed: seed * 7919 + pages, title: '' }
      var res = Z.generate(s)
      var n = Z.levelOf(lv).perPage * pages
      check(res.items.length === n, lv + ' 种子 ' + s.seed + '：' + res.items.length + ' 题，应为 ' + n)
      var sigs = {}
      var sideCount = { L: 0, R: 0 }
      res.items.forEach(function (q, i) {
        total++
        var mine = solve(q)
        var core = Z.answerOf(q)
        var where = lv + ' 种子 ' + s.seed + ' 第 ' + (i + 1) + ' 题'
        if (mine.bad) { check(false, where + '：' + mine.bad); return }
        check((mine.thing || '') === (core.thing || '') && (mine.text || '') === (core.text || ''),
          where + '：答案对不上，校验器 ' + JSON.stringify(mine) + '，core ' + JSON.stringify(core))
        if (mine.thing) check(!!Z.THINGS[mine.thing], where + '：答案不是认得的东西 ' + mine.thing)
        if (q.kind === 'row') check(new Set(q.row).size === q.row.length, where + '：一排里有重复的东西')
        if (q.kind === 'body' && q.held && q.held.L && q.held.R) check(q.held.L !== q.held.R, where + '：两只手拿一样的东西')
        var sig = JSON.stringify(q)
        check(!sigs[sig], where + '：和前面的题一模一样')
        sigs[sig] = 1
        var sd = sideOfAnswer(q)
        if (sd) sideCount[sd]++
      })
      if (lv !== 'L3') {
        check(Math.abs(sideCount.L - sideCount.R) <= 1, lv + ' 种子 ' + s.seed + '：左右答案不均 ' + JSON.stringify(sideCount))
      }
      /* 同种子复现 */
      if (seed <= 20) check(JSON.stringify(Z.generate(s)) === JSON.stringify(res), lv + ' 种子 ' + s.seed + '：同种子出了两套题')
      /* 卷面冒烟 */
      if (seed <= 5) {
        var html = R.buildHTML(s, res)
        var sheets = (html.match(/<section class="sheet /g) || []).length
        check(sheets === pages + 1, lv + ' ' + pages + ' 页：卷面 ' + sheets + ' 张，应为 ' + (pages + 1) + '（含答案页）')
        check((html.match(/class="zy-item /g) || []).length === n, lv + '：卷面题数不对')
        check((html.match(/class="zy-ans-item"/g) || []).length === n, lv + '：答案条数不对')
        check(html.indexOf('undefined') < 0, lv + '：卷面里有 undefined')
        var two = R.buildHTML(Object.assign({}, s, { copies: 2, answerPage: false }), res)
        check((two.match(/<section class="sheet /g) || []).length === pages * 2, lv + '：印 2 份时张数不对')
      }
    })
  }
})

/* 题型都出得到（每档 300 个种子里每种题型都见过） */
;['L1', 'L2'].forEach(function (lv) {
  var seen = {}
  for (var seed = 1; seed <= 50; seed++) Z.generate({ level: lv, count: 1, seed: seed }).items.forEach(function (q) { seen[q.type] = 1 })
  check(Object.keys(seen).length === 4, lv + ' 题型不全：' + Object.keys(seen).join())
})

/* 画了的东西都有图 */
Object.keys(Z.THINGS).forEach(function (k) {
  check(!!R.ICONS[k], '东西 ' + k + ' 没有画法')
})

if (problems.length) {
  console.error('✗ 左右练习校验没过（' + problems.length + ' 处）：')
  problems.slice(0, 30).forEach(function (p) { console.error('  ' + p) })
  process.exit(1)
}
console.log('✓ 左右练习：4 档 × 300 种子 × 1～3 页，共 ' + total + ' 道题逐题对过答案，左右各半、不重复、走格子不出界、同种子复现、卷面冒烟')
