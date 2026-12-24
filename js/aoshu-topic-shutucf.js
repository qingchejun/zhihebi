/**
 * 知识点「图形计数：用乘法数」（二年级上 16，对照学而思秘籍 3 级第 9 讲例 1、2、6、练 1、9、16、巅峰；拆题笔记 docs/l2/二上-16-图形计数用乘法数.md）。
 * 一上讲过按大小分类一种一种加，这里用乘法。method 三招：
 *   一层几个 × 有几层（san 多层三角形）；长边几条 × 宽边几条（chang 数长方形）；挑着数，重复的减掉（star 只数含 ★ 的、die 两个大方格叠着）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkShutucf（从图上的线、格子一个一个数）。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('shutucf', v, o) }
  function C2(n) { return n * (n - 1) / 2 }
  function down(n) { var r = []; for (; n > 0; n--) r.push(n); return r } /* 3 + 2 + 1 */
  function dsum(n) { var r = down(n); return (r.length > 1 ? r.join(' + ') + ' = ' : '') + C2(n + 1) }
  function f1(x) { return +x.toFixed(1) }

  /* 三角形：底边分 n 段（n + 1 条从顶点出发的线），m 层横线 */
  function triSVG(n, m, cls, k) {
    var W = 150, H = 104, ax = W * 0.46, s = '', xs = [], i, j
    for (i = 0; i <= n; i++) xs.push(4 + (W - 8) * i / n)
    xs.forEach(function (x) { s += '<path class="ray" d="M' + ax + ' 4L' + f1(x) + ' ' + H + '"/>' })
    for (j = 1; j <= m; j++) { var t = m === 1 ? 1 : 0.42 + 0.58 * (j - 1) / (m - 1); s += '<path class="lay" d="M' + f1(ax + (xs[0] - ax) * t) + ' ' + f1(4 + (H - 4) * t) + 'L' + f1(ax + (xs[n] - ax) * t) + ' ' + f1(4 + (H - 4) * t) + '"/>' }
    return U.svgBox(W, H + 4, cls, k, '<g stroke="#000" stroke-width="1.6" fill="none">' + s + '</g>')
  }
  /* 不等宽的长方形格 */
  function rectSVG(cs, rs, cls, k) {
    var W = cs.reduce(function (a, b) { return a + b }, 0), H = rs.reduce(function (a, b) { return a + b }, 0), s = '', x = 2, y = 2
    s += '<path class="v" d="M2 2v' + H + '"/><path class="h" d="M2 2h' + W + '"/>'
    cs.forEach(function (c) { x += c; s += '<path class="v" d="M' + x + ' 2v' + H + '"/>' })
    rs.forEach(function (r) { y += r; s += '<path class="h" d="M2 ' + y + 'h' + W + '"/>' })
    return U.svgBox(W + 4, H + 4, cls, k, '<g stroke="#000" stroke-width="1.6" fill="none">' + s + '</g>')
  }
  /* 方格：cells = [[行, 列]]，star 那格画 ★，thick 里的大框加粗 */
  function cellSVG(cells, star, boxes, cls, k) {
    var g = 18, W = 0, H = 0, s = ''
    cells.forEach(function (c) {
      s += '<rect class="c" x="' + (c[1] * g + 2) + '" y="' + (c[0] * g + 2) + '" width="' + g + '" height="' + g + '" fill="#fff" stroke="#000" stroke-width="1.2"/>'
      if (star && c[0] === star[0] && c[1] === star[1]) s += '<text class="st" x="' + (c[1] * g + 11) + '" y="' + (c[0] * g + 16.5) + '" font-size="14" text-anchor="middle">★</text>'
      W = Math.max(W, c[1] * g + g); H = Math.max(H, c[0] * g + g)
    })
    ;(boxes || []).forEach(function (b) { s += '<rect x="' + (b[1] * g + 2) + '" y="' + (b[0] * g + 2) + '" width="' + b[2] * g + '" height="' + b[2] * g + '" fill="none" stroke="#000" stroke-width="2.6"/>' })
    return U.svgBox(W + 4, H + 4, cls, k, s)
  }

  function genSan(s) {
    var d = s.difficulty, n = d === 'L1' ? R(2, 4) : d === 'L2' ? R(3, 4) : R(4, 5), m = d === 'L1' ? R(2, 4) : d === 'L2' ? R(2, 5) : R(2, 5), one = C2(n + 1), ans = one * m
    if (one === 15 && m > 4 || (d === 'L1' && ans > 30)) return null
    /* 倒过来：一层有几条线、有几层，再加一条横线多几个 */
    var add = d !== 'L1' && U.rand() < 0.35
    var sol = [
      ['想一想', '每个三角形的尖都在最上面那个点。先只看一层：底边上有几条线段，就有几个三角形。'],
      ['第 1 步', '底边分成 ' + n + ' 小段，线段有 ' + dsum(n) + '（条），所以一层有 ' + one + ' 个三角形。']]
    if (add) return mk('san', {
      theme: 'add', stem: '图里已经有一些三角形。要是在中间再画一条横线（不碰到原来的横线），会多出几个三角形？', fig: triSVG(n, m, 'fig-e2', 1.5), ans: one, unit: '个', label: '会多出', suffix: '个三角形。',
      sol: sol.concat([['第 2 步', '多画一条横线，就多一层，多一层就多 ' + one + ' 个。']]), key: 'add:' + n + ',' + m
    })
    return mk('san', {
      theme: 'all', stem: '图里一共有几个三角形？', fig: triSVG(n, m, 'fig-e2', 1.5), ans: ans, unit: '个', label: '一共有', suffix: '个三角形。',
      sol: sol.concat([['第 2 步', '有 ' + m + ' 条横线，就是 ' + m + ' 层，每层都一样多：' + (one > 9 ? times(one, m) : one + ' × ' + m) + ' = ' + ans + '（个）。'], ['小心陷阱', '最上面那一层也是从顶点到横线，别漏了；横线和横线之间的四边形不算。']]), key: 'all:' + n + ',' + m
    })
  }
  /* 两位数乘一位数写成连加；乘 10 直接写 */
  function times(a, b) { if (a === 10 || b === 10) return a + ' × ' + b; var big = Math.max(a, b), sm = Math.min(a, b), r = []; if (big <= 9) return a + ' × ' + b; for (var i = 0; i < sm; i++) r.push(big); return r.join(' + ') }

  function genChang(s) {
    var d = s.difficulty, form = d === 'L1' ? 'tu' : d === 'L2' ? U.pick(['tu', 'tu', 'xian']) : U.pick(['tu', 'xian', 'fei']), c = d === 'L1' ? R(1, 5) : R(2, 5), r = d === 'L1' ? R(1, 4) : R(2, 5), a = C2(c + 1), b = C2(r + 1), i, cs = [], rs = [], q = Math.min(a, b), Q = Math.max(a, b)
    if (Q === 15 && q > 3 && q !== 10 || q === 1 && Q < 3 || (d === 'L1' && a * b > 30) || (d === 'L3' && form === 'tu' && a * b < 30)) return null
    for (i = 0; i < c; i++) cs.push(form === 'fei' ? 18 : U.pick([18, 24, 30])); for (i = 0; i < r; i++) rs.push(form === 'fei' ? 18 : U.pick([13, 17, 21]))
    var sol = [
      ['想一想', '在横的边上挑一条线段，在竖的边上挑一条线段，就围成一个长方形。' + (form === 'xian' ? c + 1 + ' 条竖线把横的边分成 ' + c + ' 小段，' + (r + 1) + ' 条横线把竖的边分成 ' + r + ' 小段。' : '')],
      ['横的边', '分成 ' + c + ' 小段，线段有 ' + dsum(c) + '（条）。'],
      ['竖的边', '分成 ' + r + ' 小段，线段有 ' + dsum(r) + '（条）。'],
      ['乘起来', times(a, b) + ' = ' + a * b + '（个）。']]
    if (form === 'fei') {
      var by = [], t = 0
      for (i = 1; i <= Math.min(c, r); i++) { by.push((c - i + 1) * (r - i + 1)); t += by[i - 1] }
      return mk('chang', {
        theme: form, stem: '每个小格都是一样的正方形。图里有几个长方形不是正方形？', fig: rectSVG(cs, rs, 'fig-e2', 1.5), ans: a * b - t, unit: '个', label: '有', suffix: '个。',
        sol: sol.concat([['数正方形', '从小到大：' + by.join(' + ') + ' = ' + t + '（个）。'], ['减一减', a * b + ' − ' + t + ' = ' + (a * b - t) + '（个）。']]), key: 'fei:' + c + ',' + r
      })
    }
    if (form === 'tu') sol.push(['小心陷阱', '数的是线段，不是小段' + (c > 1 ? '：' + c + ' 小段能连成 ' + a + ' 条线段' : '') + '，不能直接用 ' + c + ' × ' + r + '。'])
    return mk('chang', {
      theme: form, stem: form === 'tu' ? '图里一共有几个长方形？（正方形也是特殊的长方形，要算）' : '一个大长方形里画满了格子，从左到右一共有 ' + (c + 1) + ' 条竖线，从上到下一共有 ' + (r + 1) + ' 条横线（四条边也算在里面）。一共能数出几个长方形？', fig: form === 'tu' ? rectSVG(cs, rs, r > 3 ? 'fig-e3' : 'fig-e2', 1.5) : null, ans: a * b, unit: '个', label: '一共有', suffix: '个长方形。',
      sol: sol, key: form + ':' + c + ',' + r
    })
  }

  /* 含 ★ 的正方形，按大小数 */
  function starSq(n, m, r, c) { /* n 行 m 列 */
    var by = []
    for (var k = 1; k <= Math.min(n, m); k++) {
      var a = 0, b = 0, i
      for (i = 0; i + k <= n; i++) if (i <= r && r < i + k) a++
      for (i = 0; i + k <= m; i++) if (i <= c && c < i + k) b++
      by.push([k, a, b])
    }
    return by
  }
  function gridCells(n, m) { var o = []; for (var i = 0; i < n; i++) for (var j = 0; j < m; j++) o.push([i, j]); return o }
  function genStar(s) {
    var d = s.difficulty, form = d === 'L3' && U.rand() < 0.5 ? 'rect' : 'sq', n = d === 'L1' ? R(2, 3) : d === 'L2' ? R(3, 4) : form === 'rect' ? R(2, 3) : R(4, 5), m = d === 'L1' ? R(3, 4) : form === 'rect' ? R(3, 4) : d === 'L2' ? R(n, 4) : 5, r = R(0, n - 1), c = R(0, m - 1), T = 0
    if (form === 'rect') {
      var L = c + 1, Q = m - c, Up = r + 1, Dn = n - r
      T = L * Q * Up * Dn
      if (L * Q > 9 || Up * Dn > 9 || T < 6) return null
      return mk('star', {
        theme: form, stem: '图里含有 ★ 的长方形一共有几个？（正方形也算）', fig: cellSVG(gridCells(n, m), [r, c], null, 'fig-e2', 1.7), ans: T, unit: '个', label: '一共有', suffix: '个。',
        sol: [
          ['想一想', '长边上的线段要盖住 ★ 那一列，宽边上的线段要盖住 ★ 那一行。'],
          ['长边', '左头可以从 ' + L + ' 个地方开始，右头可以到 ' + Q + ' 个地方停：' + L + ' × ' + Q + ' = ' + L * Q + '（条）。'],
          ['宽边', '上头有 ' + Up + ' 个地方，下头有 ' + Dn + ' 个地方：' + Up + ' × ' + Dn + ' = ' + Up * Dn + '（条）。'],
          ['乘起来', L * Q + ' × ' + Up * Dn + ' = ' + T + '（个）。']
        ], key: 'rect:' + [n, m, r, c]
      })
    }
    var by = starSq(n, m, r, c)
    by.forEach(function (x) { T += x[1] * x[2] })
    if (T < (d === 'L1' ? 3 : 4)) return null
    return mk('star', {
      theme: form, stem: '图里含有 ★ 的正方形一共有几个？', fig: cellSVG(gridCells(n, m), [r, c], null, 'fig-e2', 1.7), ans: T, unit: '个', label: '一共有', suffix: '个。', work: '从小到大数',
      sol: [['想一想', '不含 ★ 的不要数。从小到大，一种大小一种大小地数，每种都看左右、上下能放在哪几个位置。']].concat([['数一数', by.map(function (x) { return '边长 ' + x[0] + ' 格的：左右 ' + x[2] + ' 种、上下 ' + x[1] + ' 种，' + x[2] + ' × ' + x[1] + ' = ' + x[1] * x[2] + ' 个' }).join('；') + '。'], ['加起来', by.map(function (x) { return x[1] * x[2] }).join(' + ') + ' = ' + T + '（个）。']]), key: 'sq:' + [n, m, r, c]
    })
  }
  function sq(n) { var t = 0; for (var k = 1; k <= n; k++) t += k * k; return t }
  function sqSay(n) { var r = []; for (var k = n; k; k--) r.push(k + ' × ' + k); return r.join(' + ') + ' = ' + sq(n) }
  function genDie(s) {
    var d = s.difficulty, a = d === 'L1' ? R(2, 3) : R(2, 4), b = d === 'L1' ? R(2, 4) : R(3, 4), k = R(1, Math.min(a, b) - 1), three = d === 'L3' && U.rand() < 0.5
    if (d === 'L2' && a + b < 6 || d === 'L3' && a + b < 6) return null
    if (three) { a = b = 3; k = R(1, 2) }
    var bx = [[0, 0, a], [a - k, a - k, b]]
    if (three) bx.push([a - k + b - k, a - k + b - k, 3])
    var seen = {}, cells = []
    bx.forEach(function (q) { for (var i = 0; i < q[2]; i++) for (var j = 0; j < q[2]; j++) { var z = (q[0] + i) + ',' + (q[1] + j); if (!seen[z]) { seen[z] = 1; cells.push([q[0] + i, q[1] + j]) } } })
    /* 三个连着叠时，中间那个的两处重叠不能碰在一起 */
    if (three && 2 * k > 3) return null
    var tot = sq(a) + sq(b) + (three ? sq(3) : 0), cut = sq(k) * (three ? 2 : 1), sizes = a === b ? '每个大方格' + (three ? '（一共 3 个）' : '') + '：' + sqSay(a) + '（个）。' : a + ' 格的：' + sqSay(a) + '（个）；' + b + ' 格的：' + sqSay(b) + '（个）。'
    return mk('die', {
      theme: three ? 'three' : 'two', stem: (three ? '三个' : '两个') + '大方格（粗线框）叠在一起。图里一共有几个正方形？', fig: cellSVG(cells, null, bx, 'fig-e3', 1.5), ans: tot - cut, unit: '个', label: '一共有', suffix: '个正方形。',
      sol: [
        ['想一想', '先一个一个大方格地数，叠着的地方数了两遍，再减掉一遍。'],
        ['第 1 步', sizes],
        ['第 2 步', '叠着的是 ' + k + ' × ' + k + ' 的一块' + (three ? '，有 2 处，每处' : '，') + '有 ' + (k > 1 ? sqSay(k) + '（个）。' : '1 个。')],
        ['第 3 步', (three ? [sq(3), sq(3), sq(3)].join(' + ') : sq(a) + ' + ' + sq(b)) + ' − ' + (three ? sq(k) + ' − ' + sq(k) : cut) + ' = ' + (tot - cut) + '（个）。']
      ], key: [a, b, k, three ? 3 : 2].join(',')
    })
  }

  var TOPIC = {
    id: 'shutucf',
    no: '16',
    stage: 'L2A',
    name: '图形计数：用乘法数',
    lesson: {
      v2: true,
      type: 'method',
      title: '用乘法数图形 · 方法讲解',
      goal: '图形一层一层、一行一行很整齐时，会用乘法数；只要一部分、有重复时，会挑着数、减重复。',
      think: {
        q: '一个 3 行 3 列的方格，有几个长方形（正方形也算）？其中不是正方形的有几个？',
        a: '一共 6 × 6 = 36 个，正方形有 9 + 4 + 1 = 14 个，不是正方形的有 36 − 14 = 22 个。'
      },
      sections: [
        {
          kind: 'hook',
          paras: ['一年级数三角形，底边有几条线段就有几个：3 小段是 3 + 2 + 1 = 6 个。', '现在多画了一条横线，变成两层。还要从头再数一遍吗？'],
          figHTML: triSVG(3, 2, 'fig-e2', 1.1)
        },
        {
          kind: 'move',
          name: '一层几个 × 有几层',
          tip: '每一层都一样多，数好一层就够了。',
          steps: ['只看最下面一层，底边有几条线段？', '数一数有几条横线，就是有几层。', '一层几个 × 几层。'],
          pitfall: '数线段从长到短或从左到右都行：3 小段有 3 + 2 + 1 = 6 条，不是 3 条。',
          figHTML: triSVG(2, 3, 'fig-e2', 1),
          variants: ['san']
        },
        {
          kind: 'move',
          name: '长边几条 × 宽边几条',
          tip: '长方形由长边上一条线段和宽边上一条线段围成。',
          steps: ['数长边上有几条线段。', '数宽边上有几条线段。', '两个数乘起来。'],
          pitfall: '宽边只有 1 小段时，就是 1 条，乘 1 也对。',
          figHTML: rectSVG([24, 18, 30], [15, 19], 'fig-e2', 1.1),
          variants: ['chang']
        },
        {
          kind: 'move',
          name: '挑着数，重复的减掉',
          tip: '只要一部分时，先想清楚要哪些；叠在一起时，叠着的数了两遍。',
          steps: ['含 ★ 的：从小到大，每种大小看左右、上下能放几个位置，乘起来。', '叠着的：每个大方格先各数各的。', '叠着的那块数了两遍，减掉一遍。'],
          pitfall: '边长 1 格的只有 ★ 自己那 1 个，别把旁边的也数进来。',
          figHTML: cellSVG(gridCells(3, 3), [1, 1], null, 'fig-e2', 1.2),
          variants: ['star', 'die']
        },
        {
          kind: 'pick',
          rows: [
            ['三角形里有好几条横线', '一层几个 × 有几层', ['san']],
            ['横竖线围成的格子，数长方形', '长边几条 × 宽边几条', ['chang']],
            ['只要含 ★ 的，或者大方格叠着', '挑着数，重复的减掉', ['star', 'die']]
          ]
        },
        { kind: 'chant', chant: '一层数好乘层数，长边宽边线段乘；要含星星挑位置，叠着重复减一层。' }
      ]
    },
    variants: [
      { id: 'san', setting: 'vScfSan', label: '多层三角形', idea: '每一层的三角形一样多，底边上有几条线段一层就有几个，再乘有几层。', lessonOk: function (q) { return q.theme === 'all' }, gen: U.retry(genSan) },
      { id: 'chang', setting: 'vScfChang', label: '数长方形', lessonOk: function (q) { return q.theme === 'tu' }, idea: '长边上挑一条线段、宽边上挑一条线段就围成一个长方形，两边的线段条数相乘。', gen: U.retry(genChang) },
      { id: 'star', setting: 'vScfStar', label: '含 ★ 的图形', idea: '从小到大一种一种数，每种大小看左右能放几个位置、上下能放几个位置，乘起来再相加。', lessonOk: function (q) { return q.theme === 'sq' }, gen: U.retry(genStar) },
      { id: 'die', setting: 'vScfDie', label: '叠在一起的大方格', idea: '每个大方格先各数各的，叠着的那一块数了两遍，再减掉一遍。', lessonOk: function (q) { return q.theme === 'two' }, gen: U.retry(genDie) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '用乘法数图形练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  TOPIC._test = { triSVG: triSVG, cellSVG: cellSVG }
  root.SumSum.aoshu.topics.shutucf = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
