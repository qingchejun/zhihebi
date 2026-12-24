/**
 * 知识点「走法：上楼梯和走格子」（二年级上 25，对照学而思秘籍 3 级第 7 讲例 3、5、练 7、11、13、17，4 级第 5 讲例 4、5、练 10～12；拆题笔记 docs/l2/二上-25-走法.md）。
 * method 两招：最后一步从哪来（lou）；在路口标数（ge）。答案按一格一格加出来；自检真的把每条路走一遍。
 * 独立自检 tools/check-aoshu-gen.js 的 checkZoufa。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('zoufa', v, o) }

  /* 到第 0..n 级各有几种；bad 是不能踩的那一级 */
  function ways(n, st, bad) {
    var f = [1]
    for (var i = 1; i <= n; i++) f.push(i === bad ? 0 : st.reduce(function (a, k) { return a + (i >= k ? f[i - k] : 0) }, 0))
    return f
  }
  function genLou(s) {
    var d = s.difficulty, st = d === 'L1' ? [1, 2] : d === 'L2' ? U.pick([[1, 2], [1, 3]]) : U.pick([[1, 2, 3], [1, 2], [1, 3], [2, 3]]), n = d === 'L1' ? R(3, 6) : d === 'L2' ? R(5, 8) : st.length > 2 ? R(4, 7) : R(7, 10), bad = d !== 'L1' && st[0] === 1 && U.rand() < (d === 'L2' ? 0.3 : 0.45) ? R(2, n - 2) : 0
    var f = ways(n, st, bad), a = f[n], ctx = U.pick(bad ? ['lou', 'shi'] : ['lou', 'shi', 'mu', 'qian'])
    if (a < 2 || a > 90) return null
    var K = st.length > 2 ? '1 级、2 级或 3 级' : st.join(' 级或 ') + ' 级', T = {
      lou: ['一段楼梯有 ' + n + ' 级。每步上 ' + K + (bad ? '，第 ' + bad + ' 级坏了不能踩' : '') + '。走到最上面，有几种不同的走法？', '级', '走法', '走'],
      shi: ['小青蛙要跳过 ' + (n - 1) + ' 块排成一排的石头到对岸，一次往前 ' + K.replace(/级/g, '格') + '（岸算最后一格，一共 ' + n + ' 格）' + (bad ? '，第 ' + bad + ' 块石头是滑的，不能踩' : '') + '。有几种不同的跳法？', '格', '跳法', '跳'],
      mu: ['有很多 ' + (st.length > 2 ? '1 格、2 格和 3 格' : st.join(' 格和 ') + ' 格') + '长的积木条，要接成一排正好 ' + n + ' 格长。先后顺序不同算不同的接法，有几种接法？', '格', '接法', '接'],
      qian: ['有很多张 ' + (st.length > 2 ? '1 元、2 元和 3 元' : st.join(' 元和 ') + ' 元') + '的游戏币，一张一张往机器里投，正好投够 ' + n + ' 元。先后顺序不同算不同的投法，有几种投法？', '元', '投法', '投']
    }[ctx]
    if (ctx === 'qian') T[0] = T[0].replace('很多张', '很多枚').replace('一张一张', '一枚一枚')
    var back = st.map(function (k) { return '前 ' + k + ' ' + T[1] })
    var base = []
    for (var i = 1; i <= n; i++) {
      var ps = st.filter(function (k) { return i >= k })
      base.push('第 ' + i + ' ' + T[1] + '：' + (i === bad ? '不能踩，0' : (ps.length > 1 ? ps.map(function (k) { return f[i - k] }).join(' + ') + ' = ' : '') + f[i]))
    }
    var sv = '', y0 = 10 + n * 7
    for (i = 1; i <= n; i++) { var x = 6 + (i - 1) * 24, y = y0 - i * 7 + 14; sv += '<path d="M' + x + ' ' + (y + 7) + 'V' + y + 'H' + (x + 24) + '" fill="none" stroke="#000" stroke-width="1.5"/><text x="' + (x + 12) + '" y="' + (y - 3) + '" font-size="11" text-anchor="middle">' + (i === bad ? '✕' : f[i]) + '</text>' }
    return mk('lou', {
      theme: bad ? 'huai' : st.join(''), stem: T[0], ans: a, unit: '种', label: '有', suffix: '种' + T[2] + '。', work: '一级一级标',
      sol: [
        ['想一想', '最后一步从哪来？只能从' + back.join('或') + '来。所以到这里的' + T[2] + '，就是' + (st.length > 2 ? '这三个数' : '那两个数') + '加起来。'],
        ['从头标', base.join('；') + '。'],
        ['答案', '标到第 ' + n + ' ' + T[1] + '，是 ' + a + ' 种。'],
        bad ? ['小心陷阱', '不能踩的地方标 0，后面照样加。'] : st[0] === 1 && st[1] === 2 && st.length < 3 ? ['看一看', '这串数前两个加起来是后一个，就是兔子数列。'] : ['小心陷阱', '开头几' + T[1] + '不够退那么多步，少加一个。']
      ], dia: U.svgBox(n * 24 + 14, y0 + 16, 'fig-e2', 1.15, sv), key: ctx + ':' + n + ':' + st.join('') + ':' + bad
    })
  }

  /* 格子路：w × h 格，点 (r,c)；hole 是没有路的点，stop 是不能过的路口，via 必须经过的点 */
  function count(w, h, hole, stop) {
    var f = []
    for (var r = 0; r <= h; r++) {
      f.push([])
      for (var c = 0; c <= w; c++) {
        if (stop && stop[0] === r && stop[1] === c || cut(r, c)) { f[r].push(0); continue }
        if (!r && !c) { f[0].push(1); continue }
        f[r].push((r ? f[r - 1][c] : 0) + (c ? f[r][c - 1] : 0))
      }
    }
    function cut(r, c) { return hole ? hole[r + ',' + c] : false }
    return f
  }
  /* 缺角：去掉右上角 a × b 格（或左下角），角里的点没有路 */
  function corner(w, h, a, b, tr) {
    var o = {}
    for (var r = 0; r <= h; r++) for (var c = 0; c <= w; c++) if (tr ? c > w - a && r < b : c < a && r > h - b) o[r + ',' + c] = 1
    return o
  }
  function genGe(s) {
    var d = s.difficulty, w = R(d === 'L1' ? 1 : 2, d === 'L3' ? 5 : 4), h = R(d === 'L1' ? 1 : 2, d === 'L3' ? 4 : 3), form = U.pick(d === 'L1' ? ['zheng', 'jiao'] : d === 'L2' ? ['jiao', 'jiao', 'ting', 'zheng'] : ['jiao', 'ting', 'guo', 'guo']), hole = null, stop = null, via = null, f, a, k = ''
    if (w * h < 2 || w === 1 && h === 1) return null
    if (form === 'jiao') {
      if (w < 2 || h < 2) return null
      var p = R(1, w - 1), q = R(1, h - 1), tr = U.rand() < 0.5
      if (p * q > 4) return null
      hole = corner(w, h, p, q, tr); k = [p, q, tr ? 1 : 0].join()
    }
    if (form === 'ting') { stop = [R(0, h), R(0, w)]; if (stop[0] + stop[1] === 0 || stop[0] + stop[1] === w + h || (stop[0] === 0 || stop[0] === h) && (stop[1] === 0 || stop[1] === w)) return null; k = stop.join() }
    f = count(w, h, hole, stop); a = f[h][w]
    if (form === 'guo') {
      via = [R(0, h), R(0, w)]
      var g2 = count(w - via[1], h - via[0]), x1 = f[via[0]][via[1]], x2 = g2[h - via[0]][w - via[1]]
      if (x1 < 2 || x2 < 2 || x1 * x2 > 81 || x1 > 9 && x2 > 9) return null
      a = x1 * x2; k = via.join()
    }
    if (a < 2 || a > (d === 'L1' ? 10 : 60)) return null
    var g = 22
    function pt(r, c) { return !(hole && hole[r + ',' + c]) }
    function draw(num) {
      var s = '', o = 14
      for (var r = 0; r <= h; r++) for (var c = 0; c <= w; c++) if (pt(r, c)) {
        if (c < w && pt(r, c + 1)) s += '<path class="e" d="M' + (o + c * g) + ' ' + (o + r * g) + 'h' + g + '" stroke="#000" stroke-width="1.5"/>'
        if (r < h && pt(r + 1, c)) s += '<path class="e" d="M' + (o + c * g) + ' ' + (o + r * g) + 'v' + g + '" stroke="#000" stroke-width="1.5"/>'
      }
      if (num) for (r = 0; r <= h; r++) for (c = 0; c <= w; c++) if (num[r] && num[r][c]) s += '<text x="' + (o + c * g - 3) + '" y="' + (o + r * g - 3) + '" font-size="9.5" text-anchor="end">' + num[r][c] + '</text>'
      if (stop) { var X = o + stop[1] * g, Y = o + stop[0] * g; s += '<path class="stop" d="M' + (X - 5) + ' ' + (Y - 5) + 'l10 10m0 -10l-10 10" stroke="#000" stroke-width="2.4"/>' }
      if (via) s += '<circle class="via" cx="' + (o + via[1] * g) + '" cy="' + (o + via[0] * g) + '" r="4.5" fill="#000"/><text x="' + (o + via[1] * g + 6) + '" y="' + (o + via[0] * g - 5) + '" font-size="11">C</text>'
      s += '<circle cx="' + o + '" cy="' + o + '" r="3" fill="#000"/><circle cx="' + (o + w * g) + '" cy="' + (o + h * g) + '" r="3" fill="#000"/><text x="4" y="' + (num ? 24 : 11) + '" font-size="12" text-anchor="middle"' + (num ? ' opacity="0"' : '') + '>A</text><text x="' + (o + w * g + 9) + '" y="' + (o + h * g + 11) + '" font-size="12" text-anchor="middle">B</text>'
      return s
    }
    var F = f.map(function (r) { return r.slice() }), sol = [['想一想', '最短的路只能往右、往下走，不回头。每个路口，只能从左边或上边来。']]
    if (via) {
      F = f.map(function (r, i) { return r.map(function (x, j) { return i <= via[0] && j <= via[1] ? x : 0 }) })
      sol.push(['第 1 步', '先标从 A 到 C：左边的数 + 上边的数，标到 C 是 ' + x1 + ' 种。'], ['第 2 步', '再从 C 重新标到 B，是 ' + x2 + ' 种。'], ['第 3 步', '前面每种走法，后面都能接 ' + x2 + ' 种：' + x2 + ' × ' + x1 + ' = ' + a + '（种）。'])
    } else {
      sol.push(['第 1 步', '在路口标上到这里有几种走法。' + (form === 'ting' ? '不能走的路口标 0。' : '最上面一排和最左边一排，都只有 1 种。')], ['第 2 步', '别的路口：左边的数 + 上边的数' + (form === 'jiao' ? '，没有路的那边不加' : '') + '。'], ['第 3 步', '一个一个标到 B：' + (f[h][w - 1] && f[h - 1][w] ? f[h][w - 1] + ' + ' + f[h - 1][w] + ' = ' : '') + a + '（种）。'])
    }
    return mk('ge', {
      theme: form, stem: '从 A 走到 B，沿着线走，要走最短的路' + (stop ? '，打 ✕ 的路口在修路，不能过' : via ? '，还要经过 C' : '') + '。有几条不同的路？', fig: U.svgBox(w * g + 34, h * g + 30, 'fig-e3', 1.55, draw()), ans: a, unit: '条', label: '有', suffix: '条。', work: '标数',
      sol: sol, dia: U.svgBox(w * g + 34, h * g + 30, 'fig-e2', 1.2, draw(F)), key: form + ':' + w + 'x' + h + ':' + k
    })
  }

  function moveFig() {
    var f = count(3, 2), o = 14, g = 24, s = ''
    for (var r = 0; r <= 2; r++) for (var c = 0; c <= 3; c++) {
      if (c < 3) s += '<path d="M' + (o + c * g) + ' ' + (o + r * g) + 'h' + g + '" stroke="#000" stroke-width="1.4"/>'
      if (r < 2) s += '<path d="M' + (o + c * g) + ' ' + (o + r * g) + 'v' + g + '" stroke="#000" stroke-width="1.4"/>'
      s += '<text x="' + (o + c * g - 3) + '" y="' + (o + r * g - 3) + '" font-size="10" text-anchor="end">' + (r + c ? f[r][c] : 'A') + '</text>'
    }
    return U.svgBox(100, 74, 'fig-e2', 1.2, s + '<text x="92" y="74" font-size="11">B</text>')
  }
  function stairFig() {
    var s = '', f = ways(5, [1, 2])
    for (var i = 1; i <= 5; i++) { var x = 4 + (i - 1) * 24, y = 62 - i * 9; s += '<path d="M' + x + ' ' + (y + 9) + 'V' + y + 'H' + (x + 24) + '" fill="none" stroke="#000" stroke-width="1.5"/><text x="' + (x + 12) + '" y="' + (y - 3) + '" font-size="11" text-anchor="middle">' + f[i] + '</text>' }
    return U.svgBox(130, 66, 'fig-e2', 1.15, s)
  }

  var TOPIC = {
    id: 'zoufa',
    no: '25',
    stage: 'L2A',
    name: '走法：上楼梯和走格子',
    lesson: {
      v2: true,
      type: 'method',
      title: '上楼梯和走格子 · 方法讲解',
      goal: '会想「最后一步从哪来」，一级一级标数，算出上楼梯和走格子有几种走法。',
      think: {
        q: '一段楼梯有 10 级，每步上 1 级或 2 级，有几种走法？',
        a: '89 种。1、2、3、5、8、13、21、34、55、89，前两个加起来是后一个，标到第 10 级。'
      },
      sections: [
        {
          kind: 'hook',
          paras: ['楼梯有 5 级，每步上 1 级或 2 级，有几种走法？', '一种一种列：1 1 1 1 1、2 1 1 1、1 2 1 1……越列越多，容易漏。倒过来想：最后一步从哪一级上来的？只能从第 4 级或第 3 级！']
        },
        {
          kind: 'move',
          name: '最后一步从哪来',
          tip: '到这里的走法 = 能一步过来的那几级，走法加起来。',
          steps: ['第 1 级、第 2 级先自己数出来，写在上面。', '每步 1 或 2 级：第 3 级 = 前 1 级的数 + 前 2 级的数。', '一级一级往上标，标到顶就是答案。'],
          pitfall: '每步 1 或 3 级时，要加前 1 级和前 3 级，不是前两个。',
          figHTML: stairFig(),
          variants: ['lou']
        },
        {
          kind: 'move',
          name: '在路口标数',
          tip: '走最短的路，每个路口只能从左边或上边来。',
          steps: ['一直往右的、一直往下的，都只有 1 种，标 1。', '别的路口：左边的数 + 上边的数。', '不能过的路口标 0；要经过 C，就先走到 C，再从 C 重新标。'],
          pitfall: '缺了一角，没有路的那边不能加。',
          figHTML: moveFig(),
          variants: ['ge']
        },
        {
          kind: 'pick',
          rows: [
            ['每步能走 1 级或 2 级，问几种走法', '最后一步从哪来', ['lou']],
            ['沿着格子线走最短的路，问几条', '在路口标数', ['ge']]
          ]
        },
        { kind: 'chant', chant: '最后一步哪里来，几处来的加起来；路口标上小数字，左边上边合起来。' }
      ]
    },
    variants: [
      { id: 'lou', setting: 'vZfLou', label: '上楼梯', idea: '最后一步只能从前 1 级或前 2 级来，把那两级的走法加起来，从第 1 级往上一级一级标。', lessonOk: function (q) { return /^\d+$/.test(q.theme) && q.stem.indexOf('楼梯') >= 0 }, gen: U.retry(genLou) },
      { id: 'ge', setting: 'vZfGe', label: '走格子', idea: '每个路口只能从左边或上边来，标上左边的数加上边的数，一直标到终点。', gen: U.retry(genGe) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '上楼梯和走格子练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  TOPIC._test = { ways: ways, count: count }
  root.SumSum.aoshu.topics.zoufa = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
