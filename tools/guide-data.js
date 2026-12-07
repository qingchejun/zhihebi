/**
 * 玩法攻略里火柴、密码两块的图和例子（tools/guides.py 调用，输出 JSON 到 stdout）。
 *
 * 全部用游戏自己的代码算出来、画出来，不手抄：
 *   火柴「变身图」：按 js/huochai-core.js 的七段表 SEG 现算（拿走 / 添上 / 自己挪一根能变成哪个数），
 *     火柴画法用 js/huochai-render.js 的 symsSVG（和卷面、答案页同一套：拿走的打 ×，添上的垫灰底）。
 *   火柴例题：必须在本档题池里（池里的题都只有一个答案），改对后的算式由 solutions() 算。
 *   密码例子：用 js/mima-core.js 的 solve() 重推一遍，推理步骤就是答案页的原话；
 *     还要用 enumerate() 核一遍只有一个答案。
 * 任何一条对不上就报错退出——guides.py 生成和 --check 都会因此失败，提交钩子会拦下来。
 *
 * 用法：node tools/guide-data.js '<json>'，json = { huochai: { L1: '9+4=5', … }, mima: { L1: {code, rows:[[g,a,b],…]}, … } }
 */
'use strict'
global.window = global
require('../js/render.js')
require('../js/huochai-core.js')
require('../js/huochai-render.js')
require('../js/mima-core.js')
var H = window.SumSum.huochai
var HR = window.SumSum.huochaiRender
var M = window.SumSum.mima

function fail(msg) {
  process.stderr.write('guide-data: ' + msg + '\n')
  process.exit(1)
}
function esc(t) {
  return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] })
}
function norm(s) { return s.split('').sort().join('') }
var DIGIT_OF = {}
H.SEG.forEach(function (s, d) { DIGIT_OF[norm(s)] = d })
var SLOTS = 'abcdefg'

/* ---------- 火柴：一个数字动一根能变成什么 ---------- */
function changes() {
  var take = [], add = [], move = []
  H.SEG.forEach(function (segs, d) {
    segs.split('').forEach(function (s) {
      var rest = segs.replace(s, '')
      if (DIGIT_OF[norm(rest)] !== undefined) take.push({ from: d, to: DIGIT_OF[norm(rest)], removed: s })
      SLOTS.split('').forEach(function (t) {
        if (t === s || rest.indexOf(t) >= 0) return
        var k = norm(rest + t)
        if (DIGIT_OF[k] !== undefined) move.push({ from: d, to: DIGIT_OF[k], removed: s, added: t })
      })
    })
    SLOTS.split('').forEach(function (t) {
      if (segs.indexOf(t) >= 0) return
      var k = norm(segs + t)
      if (DIGIT_OF[k] !== undefined) add.push({ from: d, to: DIGIT_OF[k], added: t })
    })
  })
  function by(a, b) { return a.from - b.from || a.to - b.to }
  return { take: take.sort(by), add: add.sort(by), move: move.sort(by) }
}

function cell(sym, opts, from, to) {
  return '<span class="gd-hc-cell">' + HR.symsSVG([sym], Object.assign({ scale: 0.9 }, opts)) +
    '<em>' + esc(from) + ' → ' + esc(to) + '</em></span>'
}

function changeFig(kind, list) {
  var cells = list.map(function (c) {
    var opts = {}
    if (c.removed) opts.removed = { i: 0, seg: c.removed }
    if (c.added) opts.added = { i: 0, seg: c.added }
    return cell({ t: 'd', segs: H.SEG[c.from] }, opts, c.from, c.to)
  })
  /* 加减号：加号拿走竖的变减号；减号添一根竖的变加号 */
  if (kind === 'take') cells.push(cell({ t: 'op', segs: 'hv' }, { removed: { i: 0, seg: 'v' } }, '+', '−'))
  if (kind === 'add') cells.push(cell({ t: 'op', segs: 'h' }, { added: { i: 0, seg: 'v' } }, '−', '+'))
  return '<div class="gd-hc">' + cells.join('') + '</div>'
}

/* 「8 → 0、6、9；9 → 3、5」这样的文字，和图同源 */
function changeText(list) {
  var m = {}
  list.forEach(function (c) { (m[c.from] = m[c.from] || []).push(c.to) })
  return Object.keys(m).map(function (d) { return d + ' 变 ' + m[d].join('、') }).join('；')
}

function parseEq(t) {
  var m = /^(\d+)([+-])(\d+)(?:([+-])(\d+))?=(\d+)$/.exec(t)
  if (!m) fail('火柴例题写法不对：' + t)
  if (m[4]) return { a: +m[1], op: m[2], b: +m[3], op2: m[4], b2: +m[5], c: +m[6] }
  return { a: +m[1], op: m[2], b: +m[3], c: +m[6] }
}

function hcExample(level, text) {
  var pool = H.poolOf(level)
  var q = null
  for (var i = 0; i < pool.length; i++) if (H.eqText(pool[i].from) === text) q = pool[i]
  if (!q) fail('火柴例题 ' + text + ' 不在 ' + level + ' 的题池里（题池里的题才保证只有一个答案）')
  var sols = H.solutions(parseEq(text), H.levelOf(level).kind)
  if (sols.length !== 1) fail('火柴例题 ' + text + ' 改对的结果不是恰好一个')
  return {
    svg: HR.figureSVG(q.from, { scale: 0.9, removed: q.edit.removed, added: q.edit.added }),
    to: H.eqText(q.to).replace(/-/g, '−')
  }
}

/* ---------- 密码：例子重推一遍 ---------- */
function mimaExample(level, ex) {
  var lv = M.levelOf(level)
  var rows = ex.rows.map(function (r) { return { g: r[0].split('').map(Number), a: r[1], b: r[2] } })
  var code = ex.code.split('').map(Number)
  rows.forEach(function (r, i) {
    var s = M.score(r.g, code)
    if (s[0] !== r.a || s[1] !== r.b) fail('密码例子 ' + level + ' 第 ' + (i + 1) + ' 行的点子和密码对不上')
    if (r.g.length !== lv.N) fail('密码例子 ' + level + ' 位数不对')
  })
  if (M.enumerate(lv.pool, lv.N, rows, 2).length !== 1) fail('密码例子 ' + level + ' 不是只有一个答案')
  var sol = M.solve(lv.pool, lv.N, rows)
  if (!sol.solved || sol.placed.join('') !== ex.code) fail('密码例子 ' + level + ' 用出题器的推法推不出来')
  var clues = rows.map(function (r, ri) {
    var fb
    if (lv.dots) {
      fb = ''
      for (var i = 0; i < r.a; i++) fb += '●'
      for (var j = 0; j < r.b; j++) fb += '○'
      fb = fb || '—'
    } else {
      fb = M.clueText(r.a, r.b)
    }
    return '<div class="gd-mima-row"><b>第 ' + (ri + 1) + ' 行</b><span>' + r.g.join('</span><span>') + '</span><em>' + esc(fb) + '</em></div>'
  }).join('')
  var steps = sol.trace.concat(['密码是 ' + code.join(' ')])
  return {
    html: '<div class="gd-mima">' + clues + '</div><ol class="gd-steps">' +
      steps.map(function (t) { return '<li>' + esc(t) + '</li>' }).join('') + '</ol>',
    trace: steps
  }
}

var input = JSON.parse(process.argv[2] || '{}')
var ch = changes()
var out = {
  huochai: {
    fig: { take: changeFig('take', ch.take), add: changeFig('add', ch.add), move: changeFig('move', ch.move) },
    text: { take: changeText(ch.take), add: changeText(ch.add), move: changeText(ch.move) },
    digits: {
      take: Array.from(new Set(ch.take.map(function (c) { return c.from }))),
      add: Array.from(new Set(ch.add.map(function (c) { return c.from }))),
      move: Array.from(new Set(ch.move.map(function (c) { return c.from })))
    },
    examples: {}
  },
  mima: {}
}
Object.keys(input.huochai || {}).forEach(function (L) { out.huochai.examples[L] = hcExample(L, input.huochai[L]) })
Object.keys(input.mima || {}).forEach(function (L) { out.mima[L] = mimaExample(L, input.mima[L]) })
process.stdout.write(JSON.stringify(out))
