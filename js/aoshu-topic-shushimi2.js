/**
 * 知识点「竖式数字谜：黄金三角」（三年级上 10，对照学而思秘籍 5 级第 3 讲例 1～3，练 1～8、17；思维课程第 4 讲；拆题笔记 docs/l3/三上-10-竖式数字谜：黄金三角.md）。
 * method 三招：首位连着定，1、0、9（jin）；减法倒过来看成加法（jian）；三个数相加，可能进 2（san）。
 * 每一道都能从右往左一位一位推出来（cols 推不出来的不出），答案只有一个。独立自检 tools/check-aoshu-gen.js 的 checkShushimi2。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util, V = root.SumSum.aoshu.topics.chengshushi.tools
  var R = U.randInt
  var ID = 'shushimi2'

  /*
   * 一位一位推：adds 几个加数的样子（□ 是空），sum 和的样子，must[i] = 从右数第 i 位要向前进几（不知道就空着）。
   * 每一位都只有一种填法才行，返回 { steps, adds, sum }，不然 null。
   */
  function cols(adds, sum, must) {
    var L = sum.length, ci = 0, steps = [], fa = adds.map(function () { return '' }), fs = ''
    for (var i = 0; i < L; i++) {
      var ds = adds.map(function (a) { return i < a.length ? a[a.length - 1 - i] : null }), c = sum[L - 1 - i], hid = [], ok = []
      ds.forEach(function (d, k) { if (d === '□') hid.push(k) })
      var tot = Math.pow(10, hid.length)
      for (var t = 0; t < tot; t++) {
        var v = ds.map(function (d) { return d == null ? 0 : +d }), x = t
        hid.forEach(function (k) { v[k] = x % 10; x = Math.floor(x / 10) })
        if (v.some(function (z, k) { return z === 0 && adds[k].length - 1 === i })) continue
        var s = v.reduce(function (p, q) { return p + q }, ci)
        if (c !== '□' && s % 10 !== +c) continue
        if (i === L - 1 && (s > 9 || s === 0)) continue
        if (must && must[i] != null && Math.floor(s / 10) !== must[i]) continue
        ok.push([v, s])
      }
      if (ok.length !== 1) return null
      var w = ok[0][0], S = ok[0][1], co = Math.floor(S / 10), live = [], show = []
      ds.forEach(function (d, k) { if (d != null) { live.push(w[k]); show.push(d) } })
      var pre = V.WEI[i], carry = ci ? '，加上进来的 ' + ci : '', e = live.concat(ci ? [ci] : []).join(' + '), es = show.concat(ci ? [ci] : []).join(' + ')
      if (hid.length || c === '□') {
        var tx
        if (!hid.length) tx = (live.length + (ci ? 1 : 0) > 1 ? e + ' = ' + S : '进上来的就是 ' + S) + '，写 ' + S % 10
        else if (hid.length === 1 && c !== '□') tx = live.length + (ci ? 1 : 0) > 1 ? es + ' 的末位要是 ' + c + '，□ 填 ' + w[hid[0]] + '：' + e + ' = ' + S : '照着写 ' + w[hid[0]]
        else tx = (must && must[i] ? '这一位要向前进 ' + must[i] + '，' : '') + '试一试，只有 ' + e + ' = ' + S + ' 行'
        steps.push([pre, tx + (co ? '，进 ' + co : '') + '。'])
      }
      ds.forEach(function (d, k) { if (d != null) fa[k] = w[k] + fa[k] })
      fs = S % 10 + fs
      ci = co
    }
    return ci ? null : { steps: steps, adds: fa.map(Number), sum: +fs }
  }

  function draw(rows, cls, k, label) { /* rows：[['', '□3'], ['+', '9□4'], '-', ['', '…']] */
    var L = Math.max.apply(null, rows.map(function (r) { return r === '-' ? 0 : r[1].length })) + 1
    return V.gridSVG([{ label: label, rows: rows.map(function (r) { return r === '-' ? { l: [0, L] } : { s: (r[0] || ' ') + V.pad(r[1], L - 1) } }) }], cls, k)
  }
  /* 按位遮：per[p] = 从右数第 p 位遮几格；force 为真的一定遮；free(i) 为假的那一行不挑（连着的竖式里上半边用） */
  function hide(ns, per, force, only) {
    var m = ns.map(function (x) { return String(x).split('') })
    m.forEach(function (r, i) { r.forEach(function (c, j) { if (force && force(i, r.length - 1 - j)) r[j] = '□' }) })
    per.forEach(function (n, p) {
      var cs = []
      m.forEach(function (r, i) { var j = r.length - 1 - p; if (j >= 0 && r[j] !== '□' && (!only || only.indexOf(i) >= 0)) cs.push([i, j]) })
      while (n-- > 0 && cs.length) { var z = cs.splice(R(0, cs.length - 1), 1)[0]; m[z[0]][z[1]] = '□' }
    })
    return m.map(function (r) { return r.join('') })
  }
  /* 挑战档：十位遮两格还推得出来，要靠「一定进 1」，十位只有这几种 */
  function pair(L) {
    if (L !== 'L3') return [R(12, 99), R(901, 999)]
    var t = U.pick([[9, 9], [9, 0], [9, 1], [1, 9]])
    return [t[0] * 10 + R(1, 9), 900 + t[1] * 10 + R(1, 9)]
  }
  function out(v, th, pat, full, rowsOf, sol, key) {
    var sum = 0, n = 0
    pat.forEach(function (p, i) { p.split('').forEach(function (c, j) { if (c === '□') { sum += +String(full[i])[j]; n++ } }) })
    var rp = rowsOf(pat), rf = rowsOf(full.map(String)), big = rp.length > 5
    return U.makeQ(ID, v, {
      theme: th, stem: '在 □ 里填上数字，让竖式成立。这 ' + n + ' 个 □ 里的数字加起来是多少？', fig: draw(rp, 'fig-vq ' + (big ? 'fig-r6' : 'fig-r5'), big ? 0.95 : 1.05),
      ans: sum, label: '加起来是', work: '在竖式里填', sol: sol, dia: draw(rf, 'fig-vs', 0.78), key: th + ':' + pat.join('|') + (key ? ':' + key : '')
    })
  }

  var GOLD = [['看千位', '两位数加三位数，得到四位数，千位是进上来的，一定是 1。'], ['看百位', '最多是 99 + 999 = 1098，和的百位只能是 0，三位数的百位只能是 9。']]
  function genJin(s) {
    var L = s.difficulty, ab = pair(L), a = ab[0], b = ab[1], c = a + b
    if (c < 1000 || a % 10 === 0) return null
    /* 首位的 1、0、9 都遮住，剩下 6 格再遮几格 */
    var pat = hide([a, b, c], L === 'L1' ? U.pick([[1, 0], [0, 1]]) : L === 'L2' ? [1, 1] : [1, 2], function (i, p) { return i === 1 && p === 2 || i === 2 && p > 1 })
    var g = [pat[0], '9' + pat[1].slice(1)], r = cols(g, '10' + pat[2].slice(2), [null, 1, 1, 0])
    if (!r || r.sum !== c) return null
    return out('jin', 'jin', pat, [a, b, c], function (x) { return [['', x[0]], ['+', x[1]], '-', ['', x[2]]] }, GOLD.concat(r.steps, [['验一验', a + ' + ' + b + ' = ' + c + ' ✓']]))
  }
  function genJian(s) {
    var L = s.difficulty, lian = L === 'L3' && U.rand() < 0.6, ab = pair(lian ? 'L2' : L), d = ab[0], b = ab[1], c = b + d
    if (c < 1000 || c > 1098) return null
    if (lian) { /* 连着两个竖式：a + b1 = c，c − b = d */
      var a = R(12, 99), b1 = c - a
      if (b1 > 999 || b1 < 902 || a % 10 === 0 || a === d) return null
      var pat = hide([a, b1, c, b, d], [1, 1], function (i, p) { return (i === 1 || i === 3) && p === 2 || i === 2 && p > 1 }, [2, 3, 4])
      pat = hide(pat, [1, 1], null, [0, 1])
      var dn = cols([pat[4], '9' + pat[3].slice(1)], '10' + pat[2].slice(2), [null, 1, 1, 0])
      if (!dn || dn.sum !== c) return null
      var up = cols([pat[0], '9' + pat[1].slice(1)], String(c), [null, 1, 1, 0])
      if (!up) return null
      return out('jian', 'lian', pat, [a, b1, c, b, d], function (x) { return [['', x[0]], ['+', x[1]], '-', ['', x[2]], ['−', x[3]], '-', ['', x[4]]] },
        [['先定首位', '两位数加三位数得四位数，中间的数是 10 开头，两个三位数都是 9 开头。'], ['先看下面', '倒过来看：最下面的差 + 减数 = 中间的四位数。']].concat(dn.steps, [['再看上面', '中间的数是 ' + c + ' 了，看上面的加法。']], up.steps, [['验一验', a + ' + ' + b1 + ' = ' + c + '，' + c + ' − ' + b + ' = ' + d + ' ✓']]))
    }
    var p2 = hide([c, b, d], L === 'L1' ? U.pick([[1, 0], [0, 1]]) : L === 'L2' ? [1, 1] : [1, 2], function (i, p) { return i === 1 && p === 2 || i === 0 && p > 1 })
    var r = cols([p2[2], '9' + p2[1].slice(1)], '10' + p2[0].slice(2), [null, 1, 1, 0])
    if (!r || r.sum !== c) return null
    return out('jian', 'jian', p2, [c, b, d], function (x) { return [['', x[0]], ['−', x[1]], '-', ['', x[2]]] },
      [['倒过来看', '差 + 减数 = 被减数，变成加法：' + (d > 9 ? '两位' : '一位') + '数加三位数得四位数。'], ['定首位', '被减数是 10 开头，减数是 9 开头。']].concat(r.steps, [['验一验', c + ' − ' + b + ' = ' + d + ' ✓']]))
  }
  function genSan(s) {
    var L = s.difficulty, len = L === 'L1' ? [2, 2, 2] : L === 'L2' ? U.pick([[3, 2, 2], [2, 2, 2], [3, 3, 2]]) : U.pick([[3, 3, 3], [3, 3, 2]])
    var a = len.map(function (n) { return n === 2 ? R(12, 99) : R(102, 989) }), c = a[0] + a[1] + a[2], ds = 0
    /* 至少有一位进 2 */
    var ci = 0, two = false
    for (var i = 0; i < 3; i++) { ds = a.reduce(function (x, y) { return x + Math.floor(y / Math.pow(10, i)) % 10 }, ci); ci = Math.floor(ds / 10); if (ci === 2) two = true }
    if (!two) return null
    var pat = hide(a.concat([c]), L === 'L1' ? U.pick([[1, 1, 0], [1, 0, 1], [0, 1, 1]]) : [1, 1, 1, 1], null)
    if (!/□/.test(pat[0] + pat[1] + pat[2])) return null
    var r = cols(pat.slice(0, 3), pat[3], null)
    if (!r || r.sum !== c) return null
    return out('san', 'san', pat, a.concat([c]), function (x) { return [['', x[0]], ['', x[1]], ['+', x[2]], '-', ['', x[3]]] },
      [['先提醒', '三个数加起来，最多 27，加上进位最多 29，可能进 1，也可能进 2。']].concat(r.steps, [['验一验', a.join(' + ') + ' = ' + c + ' ✓']]))
  }

  var EX = [['', '79'], ['+', '974'], '-', ['', '1053']], EXB = [['', '□9'], ['+', '□7□'], '-', ['', '□□5□']]
  var TOPIC = {
    id: ID,
    no: '10',
    stage: 'L3A',
    name: '竖式数字谜：黄金三角',
    tools: { cols: cols, draw: draw, hide: hide },
    lesson: {
      v2: true,
      type: 'method',
      title: '黄金三角 · 方法讲解',
      goal: '看到「两位加三位得四位」，马上知道首位是 1、0、9；会把减法倒过来看成加法；三个数相加，会想到可能进 2。',
      think: { q: '□□ + □□□ = □□□□，三位数的十位能不能是 0？', a: '能，不过两位数一定要很大。比如 99 + 901 = 1000。三位数十位是 0，两位数十位就要是 9，个位还要进 1，才能满十。' },
      sections: [
        { kind: 'hook', paras: ['一个两位数，加一个三位数，得到一个四位数。你能猜出几个数字？', '三位数最大 999，两位数最大 99，加起来最多 1098。所以和一定是 10 开头，三位数一定是 9 开头。', '还没开始算，三个数字已经出来了。它们在竖式里正好站成一个三角，叫黄金三角。'], figHTML: draw(EXB, 'fig-vs', 1.05) },
        { kind: 'move', name: '首位连着定：1、0、9', tip: '两位数加三位数得四位数，首位三个数字是固定的。', steps: ['和的千位是进上来的，一定是 1。', '和的百位是 0，三位数的百位是 9。', '再从个位开始，一位一位往左推。'], pitfall: '百位的 9 要靠十位进上来的 1 才变成 10。所以十位相加一定满十，这也是线索。', figHTML: draw(EX, 'fig-vs', 1), variants: ['jin'] },
        { kind: 'move', name: '减法倒过来看成加法', tip: '差 + 减数 = 被减数，减法谜也是加法谜。', steps: ['从下往上看：差加减数，等于被减数。', '四位数减三位数，差是两位数，也是黄金三角。', '两个竖式连在一起，中间的数两边都要用，先推线索多的那一边。'], pitfall: '减法里，1、0 在最上面的被减数，9 在减数，别写反。', figHTML: draw([['', '1081'], ['−', '984'], '-', ['', '97']], 'fig-vs', 1), variants: ['jian'] },
        { kind: 'move', name: '三个数相加，可能进 2', tip: '两个数加，最多进 1；三个数加，可能进 2。', steps: ['从个位开始，三个数字加起来看末位。', '超过 20 就进 2。', '进位写小一点放在前一位，别忘了加。'], pitfall: '末位要是 4，和可能是 4、14、24，看哪个够得着。', figHTML: draw([['', '68'], ['', '79'], ['+', '87'], '-', ['', '234']], 'fig-vs', 1), variants: ['san'] },
        { kind: 'pick', rows: [['两位加三位得四位', '首位连着定：1、0、9', ['jin']], ['减法竖式，或者两个竖式连着', '减法倒过来看成加法', ['jian']], ['三个数加在一起', '三个数相加，可能进 2', ['san']]] },
        { kind: 'chant', chant: '两位三位得四位，首位一〇九站好；减法倒着看，三个相加进二也别忘。' }
      ]
    },
    variants: [
      { id: 'jin', setting: 'vSsm2Jin', label: '黄金三角', idea: '两位数加三位数得四位数，和是 10 开头，三位数是 9 开头，再从个位往左推。', gen: U.retry(genJin) },
      { id: 'jian', setting: 'vSsm2Jian', label: '减法倒着看', idea: '差加减数等于被减数，把减法竖式从下往上看，就变成加法。', lessonOk: function (q) { return q.theme === 'jian' }, gen: U.retry(genJian) },
      { id: 'san', setting: 'vSsm2San', label: '三个数相加', idea: '三个数字加起来可能满二十，要向前一位进 2，看末位再决定。', gen: U.retry(genSan) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '黄金三角练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics[ID] = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
