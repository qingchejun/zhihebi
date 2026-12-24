/**
 * 知识点「四则混合运算」（二年级上 03，对照学而思秘籍 3 级第 3 讲例 6 和旧课；拆题笔记 docs/l2/二上-03-四则混合运算.md）。旧课翻新，id 不变。
 * method 三招：先乘除后加减（order）；有括号先算括号（paren、compare 括号有没有不一样）；乘了又除先抵消（di）。
 * 算式先存成一串记号，stepsOf 一步一步算（括号 → 乘除 → 加减，同级从左往右），解析、答案都从它来；
 * 每一步都得是整数、不小于 0，乘除都在口诀里。独立自检 tools/check-aoshu-gen.js 的 checkSize。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('size', v, o) }

  /* ---------- 算式：记号数组，数字是数，别的是 + − × ÷ ( ) ---------- */
  function parse(str) { return (str.match(/\d+|[+−×÷()]/g) || []).map(function (t) { return /\d/.test(t) ? Number(t) : t }) }
  function show(t) { return t.join(' ').replace(/\( /g, '(').replace(/ \)/g, ')') }
  function calc(a, op, b) { return op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : a / b }

  /* 下一步该算哪儿：返回运算符的位置和理由 */
  function nextOp(t) {
    var lo = 0, hi = t.length, close = t.indexOf(')')
    if (close >= 0) { hi = close; lo = t.lastIndexOf('(', close) + 1 }
    var first = -1
    for (var i = lo; i < hi; i++) {
      if (t[i] === '×' || t[i] === '÷') return { at: i, par: close >= 0 }
      if ((t[i] === '+' || t[i] === '−') && first < 0) first = i
    }
    return { at: first, par: close >= 0 }
  }
  /* 一步一步算到底；table = true 时乘除要在口诀里。不合适返回 null */
  function stepsOf(str, table) {
    var t = parse(str), out = []
    while (t.length > 1) {
      var n = nextOp(t), i = n.at, a = t[i - 1], op = t[i], b = t[i + 1], r = calc(a, op, b)
      if (typeof a !== 'number' || typeof b !== 'number' || r < 0 || r % 1) return null
      if (table && (op === '×' ? a > 9 || b > 9 : op === '÷' ? b > 9 || r > 9 || b < 2 : r > 100)) return null
      t.splice(i - 1, 3, r)
      if (n.par && t[i - 2] === '(' && t[i] === ')') t.splice(i - 2, 3, r)
      out.push({ a: a, op: op, b: b, r: r, par: n.par, left: show(t) })
    }
    return { ans: t[0], steps: out }
  }
  function fill(tpl, lo, hi) {
    /* 模板里 a b c… 换成随机数：小写在口诀范围，大写 A 是大一点的数 */
    return tpl.replace(/[a-zA-Z]/g, function (c) { return c >= 'a' ? R(lo, hi) : R(12, 80) })
  }
  function lines(st) {
    return st.steps.map(function (x, i) {
      return ['第 ' + (i + 1) + ' 步', x.a + ' ' + x.op + ' ' + x.b + ' = ' + x.r + (i < st.steps.length - 1 ? '，算式变成 ' + x.left : '') + '。']
    })
  }

  var ORDER = { L1: ['A + b × c', 'A − b × c', 'a × b + c', 'a × b − c'], L2: ['A + b × c', 'A − b × c', 'A + D ÷ c', 'A − D ÷ c', 'D ÷ a + b × c', 'a × b − c × d', 'a × b + c × d'], L3: ['A − b × c + d', 'a × b + D ÷ c', 'a × b − D ÷ c', 'A + b × c − d × e', 'A − a × b − c × d', 'D ÷ a × b + c', 'A − D ÷ a × b'] }
  var PAREN = { L1: ['(A − B) × c', '(a + b) × c', 'A − (b + c)'], L2: ['(a + b) × c', '(A − B) × c', '(A + B) ÷ c', '(A − B) ÷ c', 'a × (B − C)', 'A ÷ (b + c)'], L3: ['(a + b) × (C − D)', '(A − B) ÷ (c + d)', '(A − b × c) ÷ d', 'A − (b + c) × d', '(a × b + C) ÷ d', 'a × (B − c × d)'] }

  function genOrder(s) {
    var d = s.difficulty, tpl = U.pick(ORDER[d]), str = fill(tpl, 2, d === 'L1' ? 5 : 9), st = stepsOf(str, true)
    if (!st || st.ans < 2 || st.steps.some(function (x) { return x.r === 0 || x.a === x.b && x.op === '÷' })) return null
    var t = parse(str), naive = t[0]
    for (var i = 1; i < t.length; i += 2) naive = calc(naive, t[i], t[i + 1])
    var sol = [['想一想', '没有括号，先找乘和除，先算它们；加减往后放。']].concat(lines(st))
    if (naive !== st.ans && naive > 0 && naive <= 100 && naive % 1 === 0) sol.push(['小心陷阱', '要是从左往右一路算，会得 ' + naive + '，那就错了。'])
    return mk('order', { stem: '算一算：' + str, ans: st.ans, label: '得数是', work: '先算', sol: sol, key: str, theme: tpl })
  }
  function genParen(s) {
    var d = s.difficulty, tpl = U.pick(PAREN[d]), str = fill(tpl, 2, d === 'L1' ? 5 : 9), st = stepsOf(str, true)
    if (!st || st.ans < 2 || st.steps.some(function (x) { return x.r < 2 })) return null
    if (d === 'L1' && st.ans > 50) return null
    var sol = [['想一想', '看到括号，先算括号里面的' + (/\([^)]*×/.test(str) ? '；括号里面也是先乘除、后加减' : '') + '。']].concat(lines(st))
    var no = stepsOf(str.replace(/[()]/g, ''), false)
    if (no && no.ans !== st.ans) sol.push(['小心陷阱', '去掉括号再算，会得 ' + no.ans + '，和有括号不一样，括号不能丢。'])
    return mk('paren', { stem: '算一算：' + str, ans: st.ans, label: '得数是', work: '先算', sol: sol, key: str, theme: tpl })
  }

  /* 数和符号都一样，只差一个括号，比大小；有时括号加了也不变 */
  var CMP = [['a + b × c', '(a + b) × c'], ['a × b + c', 'a × (b + c)'], ['a × B − c', 'a × (B − c)'], ['A − b + c', 'A − (b + c)'], ['A − b − c', 'A − (b − c)'], ['a × b + c', '(a × b) + c'], ['A + b − c', 'A + (b − c)'], ['A + D ÷ c', '(A + D) ÷ c'],
    ['A − b × c + d', 'A − (b × c + d)'], ['a + b × c − d', '(a + b) × c − d'], ['a × b − c + d', 'a × (b − c) + d'], ['A − b × c − d', 'A − (b × c − d)']]
  var CMPL1 = [0, 1, 3, 5, 6]
  function genCompare(s) {
    var d = s.difficulty, k = d === 'L1' ? U.pick(CMPL1) : d === 'L2' ? R(0, 7) : R(5, CMP.length - 1), p = CMP[k], hi = d === 'L1' ? 5 : 9, map = {}
    function put(tpl) { return tpl.replace(/[a-zA-Z]/g, function (c) { if (!map[c]) map[c] = c >= 'a' ? R(2, hi) : c === 'B' ? R(3, 9) : R(12, 50); return map[c] }) }
    var L = put(p[0]), Q = put(p[1])
    if (U.rand() < 0.5) { var z = L; L = Q; Q = z }
    var x = stepsOf(L, true), y = stepsOf(Q, true)
    if (!x || !y) return null
    var sign = x.ans > y.ans ? '>' : x.ans < y.ans ? '<' : '='
    function one(e, r) { return e + '：' + r.steps.map(function (w) { return w.a + ' ' + w.op + ' ' + w.b + ' = ' + w.r }).join('，') }
    return mk('compare', {
      stem: '在 ○ 里填「>」「<」或「=」：　' + L + ' ○ ' + Q, ans: sign, label: '○ 里填', work: '算一算',
      sol: [
        ['想一想', '两边的数一样，只有括号不一样。各自按规矩算：有括号先算括号，没括号先乘除后加减。'],
        ['左边', one(L, x) + '。'], ['右边', one(Q, y) + '。'],
        ['比一比', x.ans + ' ' + sign + ' ' + y.ans + (sign === '=' ? '。这个括号加了也不改变先后，所以一样大。' : '。')]
      ], last: '○ 里填「' + sign + '」。', key: L + '|' + Q, theme: sign
    })
  }

  /* ---------- 抵消 ---------- */
  function genDi(s) {
    var d = s.difficulty, md = d === 'L1' ? U.rand() < 0.5 : U.rand() < 0.65, nP = d === 'L1' ? 1 : d === 'L2' ? U.pick([1, 2]) : 2
    var ps = []
    for (var i = 0; i < nP; i++) { var v = md ? R(2, 9) : R(d === 'L1' ? 6 : 13, d === 'L1' ? 19 : 49); if (ps.indexOf(v) >= 0) return null; ps.push(v) }
    /* 留下来的部分 */
    var base, rest = [], ans
    if (md) {
      if (d === 'L1') { base = R(3, 9); ans = base }
      else { var x = R(2, 9), y = R(2, 9), z = R(2, 9); if (z === x) return null; base = x * y; rest = [['÷', y]]; ans = x; if (d === 'L3' || U.rand() < 0.5) { rest.push(['×', z]); ans = x * z } }
    } else {
      base = R(d === 'L1' ? 10 : 30, d === 'L1' ? 30 : 90); ans = base
      if (d !== 'L1') { var w = R(3, 20); rest = [U.rand() < 0.5 ? ['+', w] : ['−', w]]; ans = calc(base, rest[0][0], w); if (rest.length && ps.indexOf(w) >= 0) return null }
    }
    if (rest.some(function (r) { return ps.indexOf(r[1]) >= 0 })) return null
    var ops = md ? ['×', '÷'] : ['+', '−']
    var seq = rest.slice()
    ps.forEach(function (p) {
      var first = U.pick(ops), second = first === ops[0] ? ops[1] : ops[0]
      var i1 = R(0, seq.length); seq.splice(i1, 0, [first, p])
      var i2 = R(i1 + 1, seq.length); seq.splice(i2, 0, [second, p])
    })
    /* 从左往右每一步都要是整数、不小于 0；抵消的两个不能全挨在一起（挑战） */
    var c = base
    for (i = 0; i < seq.length; i++) { c = calc(c, seq[i][0], seq[i][1]); if (c < 0 || c % 1 || c > 1000) return null }
    if (c !== ans || ans < 2) return null
    var str = base + seq.map(function (q) { return ' ' + q[0] + ' ' + q[1] }).join('')
    if (d === 'L3' && ps.every(function (p) { return new RegExp('[×÷+−] ' + p + ' [×÷+−] ' + p + '( |$)').test(str) })) return null
    var kept = base + rest.map(function (q) { return ' ' + q[0] + ' ' + q[1] }).join('')
    var how = ps.map(function (p) { var a = str.indexOf(ops[0] + ' ' + p), b = str.indexOf(ops[1] + ' ' + p); return a < b ? ops[0] + ' ' + p + ' 和 ' + ops[1] + ' ' + p : ops[1] + ' ' + p + ' 和 ' + ops[0] + ' ' + p })
    return mk('di', {
      stem: '怎么算最快？　' + str, ans: ans, label: '得数是', work: '划一划',
      sol: [
        ['想一想', '一路上' + (md ? '只有乘和除。乘一个数，再除以同一个数' : '只有加和减。加一个数，再减去同一个数') + '，等于没变，可以一起划掉。'],
        ['划一划', how.join('；') + '，都抵消了。'],
        ['算一算', '剩下 ' + kept + (rest.length ? ' = ' + ans : '') + '。'],
        ['小心陷阱', '划的时候连前面的符号一起划，剩下的数还带着自己前面的符号。']
      ], key: str, theme: md ? 'md' : 'as'
    })
  }

  var TOPIC = {
    id: 'size',
    no: '04',
    stage: 'L2A',
    name: '四则混合运算',
    lesson: {
      v2: true,
      type: 'method',
      title: '四则混合运算 · 方法讲解',
      goal: '算式里加减乘除都有时，知道先算哪一步；会把「乘了又除、加了又减」的数先划掉。',
      think: {
        q: '6 + 6 × 6 − 6 ÷ 6 等于几？',
        a: '41。先算乘和除：6 × 6 = 36，6 ÷ 6 = 1；再算 6 + 36 − 1 = 41。'
      },
      sections: [
        {
          kind: 'hook',
          paras: ['一盒彩笔 5 支，买了 3 盒，手里还有 4 支。一共几支？写成 4 + 5 × 3。', '从左往右算，4 + 5 = 9，9 × 3 = 27，对吗？3 盒是 5 × 3 = 15 支，再加 4 支是 19 支。所以要先算乘！'],
          figHTML: U.rowsSVG([['手里', 'oooo'], ['3 盒', '(ooooo)(ooooo)(ooooo)']])
        },
        {
          kind: 'move',
          name: '先乘除，后加减',
          tip: '没有括号时，乘和除先算，加和减后算。',
          steps: ['在乘号、除号下面画一条线，先算它们。', '把得数写下来，别的数和符号照抄。', '只剩加减了，从左往右算。'],
          pitfall: '20 − 3 × 4，不能先算 20 − 3。先 3 × 4 = 12，再 20 − 12 = 8。',
          variants: ['order']
        },
        {
          kind: 'move',
          name: '有括号，先算括号',
          tip: '括号就是「请先算我」。',
          steps: ['先找括号，把括号里面算完。', '用得数代替整个括号。', '剩下的还是先乘除、后加减。'],
          pitfall: '4 + 5 × 3 = 19，(4 + 5) × 3 = 27。数一样、符号一样，有没有括号，得数能差很多。',
          variants: ['paren', 'compare']
        },
        {
          kind: 'move',
          name: '乘了又除，先抵消',
          tip: '乘 7 又除以 7，等于没动，先划掉。加 7 又减 7 也一样。',
          steps: ['看一看：是不是只有乘除，或者只有加减？', '找一样的数：一个乘、一个除，连符号一起划掉。', '把剩下的算出来。'],
          pitfall: '两个都是乘、两个都是除，不能抵消，要一个乘、一个除才行。',
          variants: ['di']
        },
        {
          kind: 'pick',
          rows: [
            ['有加减，也有乘除，没有括号', '先乘除，后加减', ['order']],
            ['有括号', '有括号，先算括号', ['paren', 'compare']],
            ['只有乘除（或只有加减），有一样的数', '乘了又除，先抵消', ['di']]
          ]
        },
        { kind: 'chant', chant: '有括号，先括号；没括号，先乘除；乘了又除等于没动，划掉它们最轻松。' }
      ]
    },
    variants: [
      { id: 'order', setting: 'vSzOrder', label: '先乘除后加减', idea: '没有括号的算式，先把乘和除算出来，再从左往右算加和减。', gen: U.retry(genOrder) },
      { id: 'paren', setting: 'vSzParen', label: '带括号', idea: '先把括号里面算完，用得数代替整个括号，剩下的还是先乘除、后加减。', gen: U.retry(genParen) },
      { id: 'compare', setting: 'vSzCompare', label: '只差一个括号，比大小', idea: '数和符号都一样，括号会改变先算哪一步，两边各自按规矩算出来再比。', lessonOk: function (q) { return q.theme !== '=' }, gen: U.retry(genCompare) },
      { id: 'di', setting: 'vSzDi', label: '抵消', idea: '只有乘除，或者只有加减时，乘一个数又除以它、加一个数又减掉它，都等于没变，先划掉。', gen: U.retry(genDi) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '四则混合运算练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  TOPIC._test = { stepsOf: stepsOf, parse: parse, show: show }
  root.SumSum.aoshu.topics.size = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
