/**
 * 知识点「一笔画」（二年级上 17，对照学而思秘籍 3 级第 10 讲例 1、2、6、练 3、6、9；拆题笔记 docs/l2/二上-17-一笔画.md）。旧课翻新，id 不变。
 * method 两招：数单数点，0 个或 2 个能画（can）；2 个单数点，从单数点出发（start 从哪儿开始、公园出入口；xian 谁先走完）。
 * 图 = { pts 点的位置, edges 边 }，由程序在 3 × 3、3 × 4 的点子上随机连出来（也有几个常见图形）；度数、能不能画、示范画法全从边表算，图和答案同源。
 * 图形工具 _test 给「一笔画：添线和过桥」「一笔画（进阶）」用。独立自检 tools/check-aoshu-gen.js 的 checkYibihua（从 svg 的线段重建图，真的一笔一笔走一遍）。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var AZ = 'ABCDEFGHIJKL'
  function mk(v, o) { return U.makeQ('yibihua', v, o) }

  /* ---------- 图 ---------- */
  function deg(g) { var d = g.pts.map(function () { return 0 }); g.edges.forEach(function (e) { d[e[0]]++; d[e[1]]++ }); return d }
  function odds(g) { var o = []; deg(g).forEach(function (d, i) { if (d % 2) o.push(i) }); return o }
  function connected(g) {
    var seen = {}, st = [g.edges[0][0]]
    seen[st[0]] = 1
    while (st.length) { var v = st.pop(); g.edges.forEach(function (e) { var t = e[0] === v ? e[1] : e[1] === v ? e[0] : -1; if (t >= 0 && !seen[t]) { seen[t] = 1; st.push(t) } }) }
    return deg(g).every(function (d, i) { return d > 0 && seen[i] })
  }
  /* 一笔画的走法：每条边走一次，返回点的顺序；画不成返回 null */
  function euler(g, from) {
    var o = odds(g), used = g.edges.map(function () { return 0 }), st, path = []
    if (o.length > 2) return null
    st = [from != null ? from : o.length ? o[0] : 0]
    while (st.length) {
      var v = st[st.length - 1], hit = -1
      for (var i = 0; i < g.edges.length; i++) if (!used[i] && (g.edges[i][0] === v || g.edges[i][1] === v)) { hit = i; break }
      if (hit < 0) path.push(st.pop())
      else { used[hit] = 1; st.push(g.edges[hit][0] === v ? g.edges[hit][1] : g.edges[hit][0]) }
    }
    path.reverse()
    return path.length === g.edges.length + 1 ? path : null
  }
  /* 在 r × c 的点子上随机连线：横竖都是挨着的点，每个小格最多一条斜线；去掉没连上的点、只连 1 条的点至多 1 个 */
  function randG(r, c, keep, diag) {
    var id = function (i, j) { return i * c + j }, all = [], i, j
    for (i = 0; i < r; i++) for (j = 0; j < c; j++) {
      if (j + 1 < c && U.rand() < keep) all.push([id(i, j), id(i, j + 1)])
      if (i + 1 < r && U.rand() < keep) all.push([id(i, j), id(i + 1, j)])
      if (i + 1 < r && j + 1 < c && U.rand() < diag) all.push(U.rand() < 0.5 ? [id(i, j), id(i + 1, j + 1)] : [id(i, j + 1), id(i + 1, j)])
    }
    if (!all.length) return null
    var used = {}, pts = [], map = {}
    all.forEach(function (e) { used[e[0]] = used[e[1]] = 1 })
    for (i = 0; i < r * c; i++) if (used[i]) { map[i] = pts.length; pts.push([(i % c) * 34 + 14, Math.floor(i / c) * 30 + 14]) }
    var g = { pts: pts, edges: all.map(function (e) { return [map[e[0]], map[e[1]]] }) }
    if (!connected(g) || deg(g).filter(function (d) { return d === 1 }).length > 1) return null
    return g
  }
  /* 常见图形 */
  var TPL = [
    { pts: [[18, 14], [66, 14], [18, 50], [66, 50], [18, 86], [66, 86]], edges: [[0, 1], [2, 3], [4, 5], [0, 2], [2, 4], [1, 3], [3, 5]] },
    { pts: [[48, 12], [84, 38], [70, 82], [26, 82], [12, 38]], edges: [[0, 2], [2, 4], [4, 1], [1, 3], [3, 0]] },
    { pts: [[14, 14], [78, 14], [78, 74], [14, 74], [46, 44]], edges: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [4, 2], [1, 4], [4, 3]] },
    { pts: [[14, 40], [78, 40], [78, 92], [14, 92], [46, 66], [46, 12]], edges: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [4, 2], [1, 4], [4, 3], [0, 5], [5, 1]] },
    { pts: [[14, 40], [70, 40], [70, 86], [14, 86], [42, 12]], edges: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [4, 1]] },
    { pts: [[12, 14], [12, 74], [46, 44], [80, 14], [80, 74]], edges: [[0, 2], [1, 2], [0, 1], [3, 2], [4, 2], [3, 4]] },
    { pts: [[46, 12], [12, 78], [80, 78], [46, 78]], edges: [[0, 1], [0, 2], [1, 3], [3, 2], [0, 3]] },
    { pts: [[14, 14], [48, 14], [82, 14], [14, 48], [48, 48], [82, 48], [14, 82], [48, 82], [82, 82]], edges: [[0, 1], [1, 2], [3, 4], [4, 5], [6, 7], [7, 8], [0, 3], [3, 6], [1, 4], [4, 7], [2, 5], [5, 8]] }
  ]
  function pickG(s) {
    var d = s.difficulty
    if (d === 'L1') return U.rand() < 0.35 ? U.pick(TPL.slice(0, 7)) : randG(2, R(2, 3), 0.85, 0.5)
    if (d === 'L2') return U.rand() < 0.15 ? U.pick(TPL) : randG(3, 3, 0.75, 0.35)
    return randG(3, 4, 0.72, 0.35)
  }
  /* 画图；o = { mark 单数点涂黑, extra 虚线边, who 点旁边写的字 } */
  function draw(g, cls, k, o) {
    o = o || {}
    var W = 0, H = 0, s = '', mx = 0, my = 0
    g.pts.forEach(function (p) { W = Math.max(W, p[0]); H = Math.max(H, p[1]); mx += p[0] / g.pts.length; my += p[1] / g.pts.length })
    g.edges.forEach(function (e) { var a = g.pts[e[0]], b = g.pts[e[1]]; s += '<path class="e" d="M' + a[0] + ' ' + a[1] + 'L' + b[0] + ' ' + b[1] + '" stroke="#000" stroke-width="1.7"/>' })
    ;(o.extra || []).forEach(function (e) { var a = g.pts[e[0]], b = g.pts[e[1]]; s += '<path d="M' + a[0] + ' ' + a[1] + 'Q' + ((a[0] + b[0]) / 2 + (b[1] - a[1]) * 0.18) + ' ' + ((a[1] + b[1]) / 2 - (b[0] - a[0]) * 0.18) + ' ' + b[0] + ' ' + b[1] + '" fill="none" stroke="#000" stroke-width="1.6" stroke-dasharray="4 3"/>' })
    var od = o.mark ? odds(g) : []
    g.pts.forEach(function (p, i) {
      var big = od.indexOf(i) >= 0
      s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (big ? 4.2 : 2.6) + '" fill="#000"/>'
      var x = p[0] + (p[0] > mx + 1 ? 9 : p[0] < mx - 1 ? -9 : 9), y = p[1] + (p[1] > my + 1 ? 12 : -5)
      s += '<text x="' + x + '" y="' + y + '" font-size="10.5" text-anchor="middle" stroke="#fff" stroke-width="3" paint-order="stroke">' + AZ[i] + '</text>'
    })
    return U.svgBox(W + 18, H + 16, cls, k, s)
  }
  function names(a) { return a.map(function (i) { return AZ[i] }).join('、') }
  function degSay(g) { return deg(g).map(function (d, i) { return AZ[i] + ' ' + d + ' 条' }).join('，') }
  function pathSay(p) { return p.map(function (i) { return AZ[i] }).join('→') }
  function gkey(g) { return g.edges.map(function (e) { return e.slice().sort(function (a, b) { return a - b }).map(function (i) { return AZ[i] }).join('') }).sort().join('') + '|' + g.pts.length }

  function genCan(s) {
    var g = pickG(s)
    if (!g || g.edges.length < 5) return null
    var o = odds(g), can = o.length <= 2
    /* 能画、不能画各占一半左右 */
    if (!can && U.rand() < 0.35) return null
    return mk('can', {
      theme: can ? (o.length ? 'two' : 'zero') : 'no', stem: '连着单数条线的点有几个？这个图能一笔画成吗？（笔不离纸，每条线只画一次）', fig: draw(g, 'fig-e2', 1.5), ans: o.length + ' 个；' + (can ? '能' : '不能'), fields: ['单数点有几个', '能不能'],
      sol: [
        ['数一数', '每个点连着几条线：' + degSay(g) + '。'],
        ['找单数点', o.length ? '连着单数条线的点有 ' + o.length + ' 个：' + names(o) + '。' : '每个点都连着双数条线，单数点有 0 个。'],
        ['判断', can ? '0 个或 2 个都能一笔画成。这样画：' + pathSay(euler(g)) + '。' : '多于 2 个，画不成。一笔画只有开头和结尾两个地方能是单数点。']
      ], last: '单数点有 ' + o.length + ' 个，' + (can ? '能' : '不能') + '一笔画成。', key: gkey(g)
    })
  }
  function genStart(s) {
    var g = pickG(s), form = U.pick(s.difficulty === 'L1' ? ['pen'] : ['pen', 'gate'])
    if (!g || g.edges.length < 5) return null
    var o = odds(g)
    if (o.length !== 2) return null
    var A = names(o).replace('、', ' 和 ')
    return mk('start', {
      theme: form, stem: form === 'pen' ? '这个图能一笔画成。可以从哪两个点开始画？' : '这是公园的小路图。想把每条小路都走一遍、又不重复，入口和出口应该开在哪两个点？', fig: draw(g, 'fig-e2', 1.5), ans: A, label: form === 'pen' ? '可以从' : '开在', suffix: form === 'pen' ? '开始画。' : '。', work: '数一数',
      sol: [
        ['数一数', '每个点连着几条线：' + degSay(g) + '。'],
        ['找单数点', '连着单数条线的点有 2 个：' + names(o) + '。一个当开头，另一个当结尾。'],
        ['走一走', pathSay(euler(g)) + '，每条线正好一次 ✓']
      ], key: form + gkey(g)
    })
  }
  function genXian(s) {
    var g = pickG(s), P = U.pickTwoNames()
    if (!g || g.edges.length < 5) return null
    var o = odds(g), ev = g.pts.map(function (x, i) { return i }).filter(function (i) { return o.indexOf(i) < 0 })
    if (o.length !== 2 || !ev.length) return null
    var a = U.pick(o), b = U.pick(ev), first = U.rand() < 0.5, x = first ? a : b, y = first ? b : a
    return mk('xian', {
      stem: P[0] + '从 ' + AZ[x] + ' 出发，' + P[1] + '从 ' + AZ[y] + ' 出发，都要把图里的每条路走遍，走得一样快。谁能先走完？', fig: draw(g, 'fig-e2', 1.5), ans: first ? P[0] : P[1], label: '', suffix: '先走完。', work: '数一数', last: (first ? P[0] : P[1]) + '先走完。',
      sol: [
        ['数一数', '每个点连着几条线：' + degSay(g) + '。单数点是 ' + names(o) + '。'],
        ['比一比', AZ[a] + ' 是单数点，从这里出发，每条路走一次就能走完：' + pathSay(euler(g, a)) + '。'],
        ['再看看', AZ[b] + ' 是双数点，从这里出发一定要重复走一些路，走得更远，所以慢。']
      ], key: gkey(g) + AZ[x] + AZ[y]
    })
  }

  var TOPIC = {
    id: 'yibihua',
    no: '17',
    stage: 'L2A',
    name: '一笔画',
    lesson: {
      v2: true,
      type: 'method',
      title: '一笔画 · 方法讲解',
      goal: '不用试着画，数一数每个点连着几条线，就知道能不能一笔画成、该从哪儿开始。',
      think: {
        q: '有没有图形正好只有 1 个单数点？自己画几个图数一数。',
        a: '没有。每条线有两头，所有点连的线数加起来一定是双数，单数点总是成对出现：0 个、2 个、4 个……'
      },
      sections: [
        {
          kind: 'hook',
          paras: ['笔不离开纸，每条线只画一次，能把「日」字画出来吗？「田」字呢？', '试来试去太慢了。数学家发现了一个秘密：数一数每个点连着几条线。'],
          figHTML: draw(TPL[0], 'fig-e2', 1) + draw(TPL[7], 'fig-e2', 1)
        },
        {
          kind: 'move',
          name: '数单数点，0 个或 2 个能画',
          tip: '一个点连着 1、3、5 条线，就叫单数点；连着 2、4、6 条，是双数点。',
          steps: ['在每个点旁边写上它连着几条线。', '把单数的圈出来，数有几个。', '0 个或 2 个，能一笔画成；比 2 个多，画不成。'],
          pitfall: '路过一个点，要进去一次、出来一次，用掉 2 条线，所以中间路过的点一定是双数点。',
          figHTML: draw(TPL[4], 'fig-e2', 1.1, { mark: true }),
          variants: ['can']
        },
        {
          kind: 'move',
          name: '有 2 个单数点，从单数点出发',
          tip: '单数点只能当开头和结尾。',
          steps: ['找出 2 个单数点。', '从一个单数点开始画，一定停在另一个单数点。', '单数点是 0 个时，从哪儿开始都行，最后回到开头。'],
          pitfall: '有 2 个单数点时，从双数点开始会卡住，总要剩几条线画不到。',
          variants: ['start', 'xian']
        },
        {
          kind: 'pick',
          rows: [
            ['能不能一笔画成', '数单数点，0 个或 2 个能画', ['can']],
            ['从哪儿开始、门开在哪儿、谁先走完', '有 2 个单数点，从单数点出发', ['start', 'xian']]
          ]
        },
        { kind: 'chant', chant: '数数每点几条线，单数点儿圈一圈；零个两个能画完，两个就从单数点。' }
      ]
    },
    variants: [
      { id: 'can', setting: 'vYbCan', label: '能不能一笔画成', idea: '在每个点旁边写上连着几条线，单数点是 0 个或 2 个就能一笔画成，再多就不行。', lessonOk: function (q) { return q.theme === 'two' }, gen: U.retry(genCan) },
      { id: 'start', setting: 'vYbStart', label: '从哪里开始', idea: '单数点只能当开头和结尾，找到 2 个单数点，就是开始的地方和结束的地方。', gen: U.retry(genStart) },
      { id: 'xian', setting: 'vYbXian', label: '谁先走完', idea: '从单数点出发每条路走一次就够，从双数点出发一定要重复走，所以从单数点出发的先走完。', gen: U.retry(genXian) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '一笔画练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  TOPIC._test = { deg: deg, odds: odds, connected: connected, euler: euler, randG: randG, draw: draw, names: names, degSay: degSay, pathSay: pathSay, gkey: gkey, AZ: AZ, TPL: TPL }
  root.SumSum.aoshu.topics.yibihua = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
