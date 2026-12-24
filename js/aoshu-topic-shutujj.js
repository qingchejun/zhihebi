/**
 * 知识点「图形计数（进阶）」（对照学而思大白本一年级第 9 讲 图形计数；拆题笔记 docs/dabaiben-1/09-图形计数.md）。
 * 普通课「图形计数：线段、三角形和长方形」讲了做标记、打枪法、编号按块数；「图形计数：按大小分类」讲了先小后大、
 * 倒着的也算、田字挪一格。这一课只讲它们没讲的。method，四招：
 *   第一招 一行几个乘几行：大方格里数正方形，每种大小看一行能放几个、能放几行。题型 fang。
 *   第二招 斜着的也要数：钉子板上围正方形，正着的数完，再数藏在正框里的斜正方形。题型 ding。
 *   第三招 数一个，转一转：五角星、六角星这种转一转样子不变的图，每种样子数一个再转一转。题型 xing、xian。
 *     xian 数线段：一条直线一条直线看，上面有几个点就打枪法，点数一样的直线放一起算（2026-12-23 补，第 6 题第二问，视频里没有）。
 *   第四招 一个点一个点数：图里有好几个顶点，每个点打枪法配对，拉成直线的不算角。题型 jiao。
 * 答案全部用程序算：正方形按每个位置、每个方向枚举；三角形和角用通用的「线段图」算法（合并共线线段、求交点，
 * 三点两两在同一条画出的线上就是三角形；每个点的射线两两配对、不共线就是角）。
 * tools/check-aoshu-gen.js 的 checkShutujj 另写一套从 key 重算。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var SW = 1.8
  var EPS = 1e-6

  function f2(x) { return Math.round(x * 100) / 100 }
  function svgOpen(w, h, cls, k, style) {
    k = k || 1.6
    return '<svg' + (cls ? ' class="' + cls + '"' : '') + (style ? ' style="' + style + '"' : '') + ' viewBox="0 0 ' + f2(w) + ' ' + f2(h) + '" width="' + f2(w * k) + '" height="' + f2(h * k) + '">'
  }
  function C2(n) { return n * (n - 1) / 2 }
  function retry(f) {
    return function (s) {
      for (var i = 0; i < 60; i++) { var x = f(s); if (x) return x }
      return null
    }
  }
  /* 「5 + 5 + 5 + 5 = 20」 */
  function rep(a, n) {
    if (n === 1) return String(a)
    var p = []
    for (var i = 0; i < n; i++) p.push(a)
    return p.join(' + ') + ' = ' + a * n
  }

  /* ================= 第一招：大方格里的正方形 ================= */

  /* cols 列、rows 行的方格里，边长 k 的正方形：一行 cols−k+1 个，rows−k+1 行 */
  function sqBySize(cols, rows) {
    var out = []
    for (var k = 1; k <= Math.min(cols, rows); k++) out.push({ k: k, per: cols - k + 1, rows: rows - k + 1, n: (cols - k + 1) * (rows - k + 1) })
    return out
  }
  function sqTotal(cols, rows) { return sqBySize(cols, rows).reduce(function (a, b) { return a + b.n }, 0) }

  var GC = 12
  function gridSVG(cols, rows, opt) {
    opt = opt || {}
    var W = cols * GC + 8, H = rows * GC + 8
    var p = []
    ;(opt.hl || []).forEach(function (q) {
      p.push('<rect x="' + (4 + q[0] * GC + 1.6) + '" y="' + (4 + q[1] * GC + 1.6) + '" width="' + (q[2] * GC - 3.2) + '" height="' + (q[2] * GC - 3.2) + '" fill="' + (q[3] || 'none') + '" stroke="#000" stroke-width="1.1" stroke-dasharray="2.5 2"/>')
    })
    for (var x = 0; x <= cols; x++) p.push('<line class="gl" x1="' + (4 + x * GC) + '" y1="4" x2="' + (4 + x * GC) + '" y2="' + (4 + rows * GC) + '" stroke="#000" stroke-width="1.3" stroke-linecap="square"/>')
    for (var y = 0; y <= rows; y++) p.push('<line class="gl" x1="4" y1="' + (4 + y * GC) + '" x2="' + (4 + cols * GC) + '" y2="' + (4 + y * GC) + '" stroke="#000" stroke-width="1.3" stroke-linecap="square"/>')
    return svgOpen(W, H, opt.cls === undefined ? 'fig-stj' : opt.cls, opt.k || 2.2, opt.style) + p.join('') + '</svg>'
  }

  var FANG = {
    L1: [[3, 3], [4, 3], [5, 3], [4, 4], [5, 2]],
    L2: [[5, 4], [5, 5], [6, 3], [6, 4]],
    L3: [[6, 5], [6, 6], [7, 5], [7, 4]]
  }
  function sizeLine(o) {
    var nm = o.k + '×' + o.k + ' 的'
    if (o.n === 1) return nm + '：最大的那个，1 个'
    if (o.rows === 1) return nm + '：只能放 1 行，一行 ' + o.per + ' 个'
    if (o.per === 1) return nm + '：一行只能放 1 个，能放 ' + o.rows + ' 行，' + o.n + ' 个'
    return nm + '：一行 ' + o.per + ' 个，能放 ' + o.rows + ' 行，' + rep(o.per, o.rows)
  }
  function genFang(s) {
    var d = s.difficulty || 'L1'
    var cr = U.pick(FANG[d])
    if (U.rand() < 0.5 && cr[0] !== cr[1]) cr = [cr[1], cr[0]]
    var cols = cr[0], rows = cr[1]
    var L = sqBySize(cols, rows)
    var ans = sqTotal(cols, rows)
    var stem = '数一数，下面的方格里一共有几个正方形？'
    return {
      topic: 'shutujj',
      variant: 'fang',
      stem: stem,
      stemHTML: stem + '<div>' + gridSVG(cols, rows) + '</div>',
      answer: ans,
      unit: '个',
      ansLabel: '答：一共有',
      ansSuffix: '个正方形。',
      workLabel: '分大小算',
      solution: [
        { tag: '想一想', text: rows + ' 行 ' + cols + ' 列，正方形最大是 ' + Math.min(cols, rows) + '×' + Math.min(cols, rows) + ' 的。每种大小，看一行能放几个、能放几行。' },
        { tag: '算一算', text: L.map(sizeLine).join('；') + '。' },
        { tag: '加起来', text: L.map(function (o) { return o.n }).join(' + ') + ' = ' + ans + '（个）。' },
        { tag: '小心陷阱', text: '一行能放几个不是看格数：' + cols + ' 格宽放 2×2 的，是 ' + (cols - 1) + ' 个（挪一格一个）。' },
        { tag: '答', text: '一共有 ' + ans + ' 个正方形。' }
      ],
      key: 'fa:' + cols + 'x' + rows
    }
  }

  /* ================= 第二招：钉子板（斜着的正方形） ================= */

  /* cols × rows 个钉子：所有正方形，边的方向 (a, b)，a ≥ 1、b ≥ 0（b = 0 是正着的） */
  function dingSquares(cols, rows) {
    var out = []
    for (var x = 0; x < cols; x++) for (var y = 0; y < rows; y++) {
      for (var a = 1; a < cols; a++) for (var b = 0; b < rows; b++) {
        var P = [[x, y], [x + a, y + b], [x + a - b, y + b + a], [x - b, y + a]]
        if (P.every(function (p) { return p[0] >= 0 && p[0] < cols && p[1] >= 0 && p[1] < rows })) out.push({ a: a, b: b, P: P })
      }
    }
    return out
  }
  /* 孩子的算法：正的按大小；斜的按外面那个正框（边长 k 格）分，每个框里藏 k − 1 个 */
  function dingPlan(cols, rows) {
    var straight = sqBySize(cols - 1, rows - 1)
    var tilt = straight.filter(function (o) { return o.k >= 2 }).map(function (o) { return { k: o.k, boxes: o.n, n: o.n * (o.k - 1) } })
    var sN = straight.reduce(function (a, b) { return a + b.n }, 0)
    var tN = tilt.reduce(function (a, b) { return a + b.n }, 0)
    return { straight: straight, tilt: tilt, sN: sN, tN: tN, total: sN + tN }
  }
  var DC = 12
  function dingSVG(cols, rows, opt) {
    opt = opt || {}
    var W = (cols - 1) * DC + 10, H = (rows - 1) * DC + 10
    var X = function (x) { return 5 + x * DC }
    var p = []
    ;(opt.boxes || []).forEach(function (b) {
      p.push('<rect x="' + X(b[0]) + '" y="' + X(b[1]) + '" width="' + b[2] * DC + '" height="' + b[2] * DC + '" fill="none" stroke="#000" stroke-width="0.9" stroke-dasharray="2.5 2"/>')
    })
    ;(opt.sq || []).forEach(function (P) {
      p.push('<polygon points="' + P.map(function (q) { return X(q[0]) + ',' + X(q[1]) }).join(' ') + '" fill="none" stroke="#000" stroke-width="1.6" stroke-linejoin="round"/>')
    })
    for (var x = 0; x < cols; x++) for (var y = 0; y < rows; y++) p.push('<circle class="nail" cx="' + X(x) + '" cy="' + X(y) + '" r="1.9" fill="#000"/>')
    return svgOpen(W, H, opt.cls === undefined ? 'fig-stj' : opt.cls, opt.k || 2.6, opt.style) + p.join('') + '</svg>'
  }
  /* 解析图：每种正框画一个，里面的斜正方形都画上 */
  function dingDiagram(cols, rows, plan) {
    var figs = plan.tilt.map(function (t) {
      var sq = []
      for (var a = 1; a < t.k; a++) { var b = t.k - a; sq.push([[a, 0], [t.k, a], [b, t.k], [0, b]]) }
      return '<span style="display:inline-block;margin-right:3mm;text-align:center">' +
        dingSVG(cols, rows, { cls: '', k: 1, style: 'height:17mm;width:auto', boxes: [[0, 0, t.k]], sq: sq }) +
        '<br>' + t.k + ' 格的框藏 ' + (t.k - 1) + ' 个</span>'
    })
    return '<div class="sol-diagram">' + figs.join('') + '</div>'
  }
  var DING = { L1: [[3, 3], [4, 3]], L2: [[4, 4], [5, 3], [5, 4]], L3: [[5, 5], [6, 4], [6, 5]] }
  function genDing(s) {
    var d = s.difficulty || 'L1'
    var cr = U.pick(DING[d])
    if (U.rand() < 0.5 && cr[0] !== cr[1]) cr = [cr[1], cr[0]]
    var cols = cr[0], rows = cr[1]
    var plan = dingPlan(cols, rows)
    var ans = dingSquares(cols, rows).length
    if (ans !== plan.total) return null
    var head = '钉子板上有 ' + (cols * rows) + ' 个钉子（如下图），相邻两个钉子离得一样远。用绳子套住 4 个钉子围成正方形，'
    /* 只问正着的 / 只问斜着的（2026-12-24 补题量） */
    var part = U.pick(d === 'L1' ? ['all', 'up', 'tilt'] : ['all', 'tilt'])
    if (part === 'tilt' && plan.tN < 2) return null
    if (part !== 'all') {
      var up = part === 'up', n1 = up ? plan.sN : plan.tN, w1 = up ? '正着的' : '斜着的'
      var line = up
        ? plan.straight.map(function (o) { return o.k + ' 格的 ' + o.n + ' 个' }).join('，') + (plan.straight.length > 1 ? '，' + plan.straight.map(function (o) { return o.n }).join(' + ') + ' = ' + n1 : '') + '（个）。'
        : plan.tilt.map(function (t) { return t.k + ' 格的框 ' + t.boxes + ' 个，每个藏 ' + (t.k - 1) + ' 个：' + rep(t.boxes, t.k - 1) }).join('；') + (plan.tilt.length > 1 ? '；' + plan.tilt.map(function (t) { return t.n }).join(' + ') + ' = ' + n1 : '') + '（个）。'
      var stem1 = head + w1 + '（边' + (up ? '是横的、竖的' : '是斜的') + '）能围出几个？'
      return {
        topic: 'shutujj', variant: 'ding', theme: part, stem: stem1,
        stemHTML: stem1 + '<div>' + dingSVG(cols, rows) + '</div>',
        diagramHTML: up ? undefined : dingDiagram(cols, rows, plan),
        answer: n1, unit: '个', ansLabel: '答：' + w1 + '能围', ansSuffix: '个。', workLabel: '列算式',
        solution: [
          { tag: '想一想', text: up ? '正着的正方形，每种大小看一行能放几个、能放几行。' : '斜正方形都藏在一个正着的框里：2 格的框藏 1 个，3 格的框藏 2 个，4 格的框藏 3 个。先数框，再数框里藏的。' },
          { tag: '数一数', text: line },
          { tag: '小心陷阱', text: up ? '格子比钉子少 1：一排 ' + cols + ' 个钉子，中间只有 ' + (cols - 1) + ' 格。' : '框和框会叠在一起，挪一格就是另一个框，别漏。' },
          { tag: '答', text: w1 + '能围 ' + n1 + ' 个。' }
        ],
        key: 'di:' + cols + 'x' + rows + ':' + part
      }
    }
    var stem = head + '一共能围出几个不同的正方形？'
    return {
      theme: 'all',
      topic: 'shutujj',
      variant: 'ding',
      stem: stem,
      stemHTML: stem + '<div>' + dingSVG(cols, rows) + '</div>',
      diagramHTML: dingDiagram(cols, rows, plan),
      answer: ans,
      unit: '个',
      ansLabel: '答：一共能围',
      ansSuffix: '个正方形。',
      workLabel: '正的 + 斜的',
      solution: [
        { tag: '想一想', text: '先数正着的（一行几个乘几行），再数斜着的：斜正方形都藏在一个正着的框里，2 格的框藏 1 个，3 格的框藏 2 个，4 格的框藏 3 个。' },
        { tag: '正着的', text: plan.straight.map(function (o) { return o.k + ' 格的 ' + o.n + ' 个' }).join('，') + '，' + (plan.straight.length > 1 ? plan.straight.map(function (o) { return o.n }).join(' + ') + ' = ' : '') + plan.sN + '（个）。' },
        { tag: '斜着的', text: plan.tilt.map(function (t) { return t.k + ' 格的框 ' + t.boxes + ' 个，每个藏 ' + (t.k - 1) + ' 个：' + rep(t.boxes, t.k - 1) }).join('；') + (plan.tilt.length > 1 ? '；' + plan.tilt.map(function (t) { return t.n }).join(' + ') + ' = ' + plan.tN : '') + '（个）。' },
        { tag: '加起来', text: plan.sN + ' + ' + plan.tN + ' = ' + ans + '（个）。' },
        { tag: '答', text: '一共能围 ' + ans + ' 个正方形。' }
      ],
      key: 'di:' + cols + 'x' + rows
    }
  }

  /* ================= 线段图：三角形、角 ================= */

  /* 合并共线、相连的线段 */
  function mergeSegs(segs) {
    var L = segs.map(function (s) { return [s[0].slice(), s[1].slice()] })
    var changed = true
    while (changed) {
      changed = false
      for (var i = 0; i < L.length && !changed; i++) {
        for (var j = i + 1; j < L.length && !changed; j++) {
          var a = L[i][0], b = L[i][1], c = L[j][0], d = L[j][1]
          var len = Math.hypot(b[0] - a[0], b[1] - a[1])
          var ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len
          var off = function (p) { return Math.abs((p[0] - a[0]) * uy - (p[1] - a[1]) * ux) }
          if (off(c) > EPS * 10 || off(d) > EPS * 10) continue
          var pr = function (p) { return (p[0] - a[0]) * ux + (p[1] - a[1]) * uy }
          var t2 = pr(c), t3 = pr(d), lo2 = Math.min(t2, t3), hi2 = Math.max(t2, t3)
          if (lo2 > len + EPS || hi2 < -EPS) continue
          var lo = Math.min(0, lo2), hi = Math.max(len, hi2)
          L[i] = [[a[0] + ux * lo, a[1] + uy * lo], [a[0] + ux * hi, a[1] + uy * hi]]
          L.splice(j, 1)
          changed = true
        }
      }
    }
    return L
  }
  function cross(a, b, c, d) {
    var r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]]
    var den = r[0] * s[1] - r[1] * s[0]
    if (Math.abs(den) < EPS) return null
    var t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den
    var u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den
    if (t < -EPS || t > 1 + EPS || u < -EPS || u > 1 + EPS) return null
    return [a[0] + t * r[0], a[1] + t * r[1]]
  }
  /* 图：L 合并后的线，P 所有点（端点 + 交点），on[l][点号] = 点在线 l 上的位置 */
  function buildFig(segs) {
    var L = mergeSegs(segs)
    var P = []
    function add(p) {
      for (var i = 0; i < P.length; i++) if (Math.hypot(P[i][0] - p[0], P[i][1] - p[1]) < 1e-5) return
      P.push(p)
    }
    L.forEach(function (s) { add(s[0]); add(s[1]) })
    for (var i = 0; i < L.length; i++) for (var j = i + 1; j < L.length; j++) { var x = cross(L[i][0], L[i][1], L[j][0], L[j][1]); if (x) add(x) }
    var on = L.map(function (s) {
      var len = Math.hypot(s[1][0] - s[0][0], s[1][1] - s[0][1])
      var ux = (s[1][0] - s[0][0]) / len, uy = (s[1][1] - s[0][1]) / len
      var m = {}
      P.forEach(function (p, k) {
        var t = (p[0] - s[0][0]) * ux + (p[1] - s[0][1]) * uy
        var dd = Math.abs((p[0] - s[0][0]) * uy - (p[1] - s[0][1]) * ux)
        if (dd < 1e-5 && t > -1e-5 && t < len + 1e-5) m[k] = t
      })
      return { m: m, len: len, u: [ux, uy] }
    })
    return { L: L, P: P, on: on }
  }
  function lineOf(G, i, j) {
    for (var l = 0; l < G.L.length; l++) if ((i in G.on[l].m) && (j in G.on[l].m)) return l
    return -1
  }
  function figTriangles(G) {
    var n = G.P.length, out = []
    for (var i = 0; i < n; i++) for (var j = i + 1; j < n; j++) {
      var a = lineOf(G, i, j)
      if (a < 0) continue
      for (var k = j + 1; k < n; k++) {
        var b = lineOf(G, i, k), c = lineOf(G, j, k)
        if (b < 0 || c < 0 || a === b || a === c || b === c) continue
        out.push([i, j, k])
      }
    }
    return out
  }
  /* 每个点：几条边（射线）r、几对拉成直线 s；角 = r 条两两配对 − s */
  function pointRays(G) {
    return G.P.map(function (p, k) {
      var r = 0, s = 0
      G.on.forEach(function (o) {
        if (!(k in o.m)) return
        var t = o.m[k], back = t > 1e-5, fwd = t < o.len - 1e-5
        r += (back ? 1 : 0) + (fwd ? 1 : 0)
        if (back && fwd) s++
      })
      return { r: r, s: s, n: C2(r) - s }
    })
  }
  function figAngles(G) { return pointRays(G).reduce(function (a, b) { return a + b.n }, 0) }

  /* ================= 第三招：星形图里的三角形 ================= */

  function poly(n, r, rot) {
    var o = []
    for (var i = 0; i < n; i++) { var a = rot + 2 * Math.PI * i / n; o.push([r * Math.cos(a), r * Math.sin(a)]) }
    return o
  }
  function cyc(V) { return V.map(function (v, i) { return [v, V[(i + 1) % V.length]] }) }
  var UP = -Math.PI / 2
  function starFig(name) {
    var P5 = poly(5, 50, UP), P6 = poly(6, 50, UP), P3 = poly(3, 50, UP)
    var Q = [[-40, -40], [40, -40], [40, 40], [-40, 40]]
    var T1 = [P6[0], P6[2], P6[4]], T2 = [P6[1], P6[3], P6[5]]
    var pentagram = [0, 1, 2, 3, 4].map(function (i) { return [P5[i], P5[(i + 2) % 5]] })
    var hexagram = cyc(T1).concat(cyc(T2))
    var sqDiag = cyc(Q).concat([[Q[0], Q[2]], [Q[1], Q[3]]])
    var dia = cyc([[0, -40], [40, 0], [0, 40], [-40, 0]])
    var F = {
      sqdiag: { n: 4, name: '正方形和两条对角线', segs: sqDiag },
      wujiao: { n: 5, name: '五角星', segs: pentagram },
      liujiao: { n: 6, name: '六角星', segs: hexagram },
      liubian: { n: 6, name: '六边形和三条对角线', segs: cyc(P6).concat([[P6[0], P6[3]], [P6[1], P6[4]], [P6[2], P6[5]]]) },
      sanxin: { n: 3, name: '三角形和中心连线', segs: cyc(P3).concat(P3.map(function (v) { return [[0, 0], v] })) },
      mizi: { n: 4, name: '米字格', segs: sqDiag.concat([[[0, -40], [0, 40]], [[-40, 0], [40, 0]]]) },
      sqling: { n: 4, name: '正方形、菱形和对角线', segs: sqDiag.concat(dia) },
      liujiao3: { n: 3, name: '六角星和三条中心线', segs: hexagram.concat([0, 2, 4].map(function (i) { return [[0, 0], P6[i]] })) },
      sanzhong: { n: 3, name: '三角形和三条中线', segs: cyc(P3).concat(P3.map(function (v, i) { var a = P3[(i + 1) % 3], b = P3[(i + 2) % 3]; return [v, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]] })) },
      wubian: { n: 5, name: '五边形和五角星', segs: pentagram.concat(cyc(P5)) },
      liubianx: { n: 6, name: '六边形和六角星', segs: hexagram.concat(cyc(P6)) },
      wujiaox: { n: 5, name: '五角星和中心连线', segs: pentagram.concat(P5.map(function (v) { return [[0, 0], v] })) }
    }
    return F[name]
  }
  var XING = { L1: ['sqdiag', 'wujiao', 'liujiao', 'liubian', 'sanxin'], L2: ['mizi', 'sqling', 'liujiao3', 'sanzhong'], L3: ['wubian', 'liubianx', 'wujiaox'] }

  function rot(p, k, n) {
    var a = 2 * Math.PI * k / n
    return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)]
  }
  function triKey(pts) {
    return pts.map(function (p) { return Math.round(p[0] * 100) + ',' + Math.round(p[1] * 100) }).sort().join('|')
  }
  function area(pts) {
    return Math.abs((pts[1][0] - pts[0][0]) * (pts[2][1] - pts[0][1]) - (pts[2][0] - pts[0][0]) * (pts[1][1] - pts[0][1])) / 2
  }
  /* 转一转分类：每类 { rep: 三个点, n: 几个 }，按面积从小到大 */
  function starClasses(name) {
    var F = starFig(name)
    var G = buildFig(F.segs)
    var T = figTriangles(G).map(function (t) { return t.map(function (i) { return G.P[i] }) })
    var all = {}
    T.forEach(function (pts) { all[triKey(pts)] = pts })
    var seen = {}, cls = []
    T.forEach(function (pts) {
      var k0 = triKey(pts)
      if (seen[k0]) return
      var orbit = {}
      for (var r = 0; r < F.n; r++) {
        var q = pts.map(function (p) { return rot(p, r, F.n) })
        var kk = triKey(q)
        if (all[kk]) orbit[kk] = 1
      }
      Object.keys(orbit).forEach(function (k) { seen[k] = 1 })
      cls.push({ rep: pts, n: Object.keys(orbit).length, area: area(pts) })
    })
    cls.sort(function (a, b) { return a.area - b.area || a.n - b.n })
    return { F: F, G: G, total: T.length, cls: cls }
  }
  function starSVG(F, opt) {
    opt = opt || {}
    var pad = 6, R = 52
    var X = function (p) { return f2(p[0] + R + pad) + ',' + f2(p[1] + R + pad) }
    var p = []
    if (opt.fill) p.push('<polygon points="' + opt.fill.map(X).join(' ') + '" fill="#c8c8c8" stroke="none"/>')
    F.segs.forEach(function (s) {
      var a = X(s[0]).split(','), b = X(s[1]).split(',')
      p.push('<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" stroke="#000" stroke-width="' + (opt.sw || 1.6) + '" stroke-linecap="round"/>')
    })
    ;(opt.dots || []).forEach(function (q) { var c = X(q).split(','); p.push('<circle cx="' + c[0] + '" cy="' + c[1] + '" r="3" fill="#000"/>') })
    if (opt.fill) p.push('<polygon points="' + opt.fill.map(X).join(' ') + '" fill="none" stroke="#000" stroke-width="' + ((opt.sw || 1.6) * 2.2) + '" stroke-linejoin="round"/>')
    var W = 2 * (R + pad)
    return svgOpen(W, W, opt.cls === undefined ? 'fig-stj' : opt.cls, opt.k || 1.3, opt.style) + p.join('') + '</svg>'
  }
  function starDiagram(SC) {
    var figs = SC.cls.map(function (c, i) {
      return '<span style="display:inline-block;margin:0 2mm 1mm 0;text-align:center">' +
        starSVG(SC.F, { cls: '', k: 0.6, sw: 2.2, fill: c.rep, style: 'height:19mm;width:auto' }) + '<br>' + (i + 1) + '：' + c.n + ' 个</span>'
    })
    return '<div class="sol-diagram">' + figs.join('') + '<div class="dot-note">涂灰的是每种样子的一个，转一转就是数字那么多个。</div></div>'
  }
  /* 三条边的长短（×10 取整，从短到长）：一样就能重合（转一转或翻一翻） */
  function sidesOf(p) {
    return [[0, 1], [1, 2], [0, 2]].map(function (e) { return Math.round(10 * Math.hypot(p[e[0]][0] - p[e[1]][0], p[e[0]][1] - p[e[1]][1])) }).sort(function (a, b) { return a - b })
  }
  /* 只数一种样子：涂灰一个，问和它一样大的一共几个（2026-12-24 补题量） */
  function genXingOne(nm, SC) {
    var c = U.pick(SC.cls), key = sidesOf(c.rep).join('-')
    var same = SC.cls.filter(function (x) { return sidesOf(x.rep).join('-') === key })
    var n = same.reduce(function (a, b) { return a + b.n }, 0)
    if (n < 2) return null
    var stem = '下图中涂灰的是一个三角形。形状、大小和它一样的三角形，连它自己一共有几个？'
    return {
      topic: 'shutujj', variant: 'xing', theme: 'one', stem: stem,
      stemHTML: stem + '<div>' + starSVG(SC.F, { fill: c.rep }) + '</div>',
      answer: n, unit: '个', ansLabel: '答：一共有', ansSuffix: '个。', workLabel: '转一转',
      solution: [
        { tag: '想一想', text: '这个图转一转（转 ' + SC.F.n + ' 下）样子不变。盯住涂灰的三角形，转一下就到下一个，转到哪儿数到哪儿。' },
        { tag: '数一数', text: same.length > 1 ? '涂灰的转一转有 ' + c.n + ' 个；翻个面也能重合的还有 ' + same.filter(function (x) { return x !== c }).map(function (x) { return x.n }).join('、') + ' 个：' + same.map(function (x) { return x.n }).join(' + ') + ' = ' + n + '（个）。' : '转一圈，一共 ' + n + ' 个。' },
        { tag: '小心陷阱', text: n < SC.F.n ? '转不到 ' + SC.F.n + ' 下就和前面的重合了，别重复数。' : '只数和涂灰的一样大的，更大、更小的不算。' },
        { tag: '答', text: '一共有 ' + n + ' 个。' }
      ],
      key: 'xi:' + nm + ':' + key
    }
  }
  function genXing(s) {
    var d = s.difficulty || 'L1'
    var nm = U.pick(XING[d])
    var SC = starClasses(nm)
    var ans = SC.total
    var sum = SC.cls.reduce(function (a, b) { return a + b.n }, 0)
    if (sum !== ans) return null
    if (U.rand() < 0.5) return genXingOne(nm, SC)
    var one = SC.cls.filter(function (c) { return c.n < SC.F.n })
    var stem = '数一数，下图中一共有几个三角形？'
    return {
      topic: 'shutujj',
      variant: 'xing',
      stem: stem,
      stemHTML: stem + '<div>' + starSVG(SC.F) + '</div>',
      diagramHTML: starDiagram(SC),
      answer: ans,
      unit: '个',
      ansLabel: '答：一共有',
      ansSuffix: '个三角形。',
      workLabel: '分样子数',
      solution: [
        { tag: '想一想', text: '这个图转一转（转 ' + SC.F.n + ' 下）样子不变。按样子分类，从小到大，每种样子先找一个，再转一转数有几个。' },
        { tag: '数一数', text: '一共 ' + SC.cls.length + ' 种样子（见图）：' + SC.cls.map(function (c, i) { return '第 ' + (i + 1) + ' 种 ' + c.n + ' 个' }).join('，') + '。' },
        { tag: '加起来', text: SC.cls.map(function (c) { return c.n }).join(' + ') + ' = ' + ans + '（个）。' },
        { tag: '小心陷阱', text: one.length ? '有的三角形转一转会和自己（或另一个）重合，只有 ' + one.map(function (c) { return c.n }).join('、') + ' 个，别当成 ' + SC.F.n + ' 个。' : '大的三角形是好几块拼成的，样子换了，要单独算一种。' },
        { tag: '答', text: '一共有 ' + ans + ' 个三角形。' }
      ],
      key: 'xi:' + nm
    }
  }

  /* 数线段：每条直线（合并后的）上有几个点，点数一样的归一类 */
  var XIAN = { L1: ['sanxin', 'sqdiag', 'liubian', 'tri1', 'tri2', 'tri3', 'trih0', 'trih1'], L2: ['mizi', 'wujiao', 'liujiao', 'sanzhong', 'tri3', 'tri4', 'trih1', 'trih2'], L3: ['wubian', 'liubianx', 'sqling', 'liujiao3', 'mizi', 'trih2', 'trih3', 'trih4'] }
  /* 数线段的图：星形图，加上「从一个角画几条线」的三角形（tri2 = 画 2 条，trih2 = 再横一条） */
  function xianFig(nm) {
    var m = /^(trih?)(\d)$/.exec(nm)
    return m ? { segs: angleFig(m[1], +m[2]) } : starFig(nm)
  }
  function linePlan(G) {
    var by = {}
    G.on.forEach(function (o) { var k = Object.keys(o.m).length; by[k] = (by[k] || 0) + 1 })
    return Object.keys(by).map(Number).sort(function (a, b) { return a - b }).map(function (k) { return { pts: k, lines: by[k], per: C2(k), n: by[k] * C2(k) } })
  }
  function gun(k) { var a = []; for (var m = k - 1; m >= 1; m--) a.push(m); return a.join(' + ') + (a.length > 1 ? ' = ' + C2(k) : '') }
  function genXian(s) {
    var d = s.difficulty || 'L1'
    var nm = U.pick(XIAN[d])
    var F = xianFig(nm), G = buildFig(F.segs), plan = linePlan(G)
    var ans = plan.reduce(function (a, b) { return a + b.n }, 0)
    var lines = G.L.length
    var stem = '数一数，下图中一共有几条线段？'
    return {
      topic: 'shutujj',
      variant: 'xian',
      stem: stem,
      stemHTML: stem + '<div>' + starSVG(F) + '</div>',
      diagramHTML: '<div class="sol-diagram">' + starSVG(F, { cls: '', k: 0.8, dots: G.P, style: 'height:26mm;width:auto' }) + '<div class="dot-note">黑点是线的两头，和线与线碰在一起的地方。</div></div>',
      answer: ans,
      unit: '条',
      ansLabel: '答：一共有',
      ansSuffix: '条线段。',
      workLabel: '一条一条看',
      solution: [
        { tag: '想一想', text: '这个图是 ' + lines + ' 条直直的线画成的。一条一条看：线上有几个点，就用打枪法数；点数一样的线放在一起算。' },
        { tag: '数一数', text: plan.map(function (g) {
          return '有 ' + g.pts + ' 个点的线 ' + g.lines + ' 条，' + (g.lines > 1 ? '每条上' : '上面') + (g.pts === 2 ? '只有 1 条线段' : '有 ' + gun(g.pts) + '（条）线段') + (g.lines > 1 ? '，' + rep(g.per, g.lines) : '')
        }).join('；') + '。' },
        { tag: '加起来', text: plan.length > 1 ? plan.map(function (g) { return g.n }).join(' + ') + ' = ' + ans + '（条）。' : '一共 ' + ans + ' 条。' },
        { tag: '小心陷阱', text: '线段要直：拐了弯的两段不能连成一条。一条线被别的线碰到几次，就多几个点，长的、短的都要数。' },
        { tag: '答', text: '一共有 ' + ans + ' 条线段。' }
      ],
      key: 'xd:' + nm
    }
  }

  /* ================= 第四招：一个点一个点数角 ================= */

  /*
   * 题型：
   *   line k：一条直线上一点，往上画 k 条线；
   *   tri k：三角形，从顶上的点往底边画 k 条线；
   *   trih k：在 tri k 上再画一条横线（和底边一样平），穿过所有的线。
   */
  function angleFig(kind, k, jit) {
    jit = jit || []
    var segs = []
    if (kind === 'line') {
      segs.push([[-60, 0], [60, 0]])
      for (var i = 1; i <= k; i++) {
        var a = Math.PI * (i + (jit[i] || 0)) / (k + 1)
        segs.push([[0, 0], [-50 * Math.cos(a), -50 * Math.sin(a)]])
      }
      return segs
    }
    var A = [0, -52], B = [-56, 30], C = [56, 30]
    segs.push([A, B], [A, C], [B, C])
    for (var j = 1; j <= k; j++) segs.push([A, [-56 + 112 * (j + (jit[j] || 0)) / (k + 1), 30]])
    if (kind === 'trih') {
      var y = -2, t = (y + 52) / 82
      segs.push([[-56 * t, y], [56 * t, y]])
    }
    return segs
  }
  var JIAO = {
    L1: [['line', 2], ['line', 3], ['tri', 1], ['tri', 2], ['trih', 0]],
    L2: [['line', 4], ['line', 5], ['tri', 2], ['tri', 3], ['trih', 1]],
    L3: [['trih', 1], ['trih', 2], ['trih', 3], ['tri', 4], ['tri', 5], ['line', 5]]
  }
  function angleSVG(segs, opt) {
    opt = opt || {}
    var pts = []
    segs.forEach(function (s) { pts.push(s[0], s[1]) })
    var x0 = Math.min.apply(null, pts.map(function (p) { return p[0] })) - 8, y0 = Math.min.apply(null, pts.map(function (p) { return p[1] })) - 8
    var W = Math.max.apply(null, pts.map(function (p) { return p[0] })) - x0 + 8, H = Math.max.apply(null, pts.map(function (p) { return p[1] })) - y0 + 8
    var p = segs.map(function (s) {
      return '<line x1="' + f2(s[0][0] - x0) + '" y1="' + f2(s[0][1] - y0) + '" x2="' + f2(s[1][0] - x0) + '" y2="' + f2(s[1][1] - y0) + '" stroke="#000" stroke-width="' + (opt.sw || 1.6) + '" stroke-linecap="round"/>'
    })
    ;(opt.labels || []).forEach(function (q) {
      p.push('<circle cx="' + f2(q[0] - x0) + '" cy="' + f2(q[1] - y0) + '" r="5.5" fill="#fff" stroke="#000" stroke-width="0.8"/>' +
        '<text x="' + f2(q[0] - x0) + '" y="' + f2(q[1] - y0 + 3) + '" font-size="8" text-anchor="middle">' + q[2] + '</text>')
    })
    return svgOpen(W, H, opt.cls === undefined ? 'fig-stj' : opt.cls, opt.k || 1.2, opt.style) + p.join('') + '</svg>'
  }
  /* 孩子的分法：同样的点归一类 */
  function anglePlan(G) {
    var R = pointRays(G)
    var groups = {}
    R.forEach(function (o, k) {
      if (o.n <= 0) return
      var key = o.r + '.' + o.s
      ;(groups[key] = groups[key] || { r: o.r, s: o.s, n: o.n, pts: [] }).pts.push(k)
    })
    var L = Object.keys(groups).map(function (k) { return groups[k] })
    L.sort(function (a, b) { return b.r - a.r || a.s - b.s })
    return { R: R, groups: L }
  }
  function groupText(g) {
    var many = g.pts.length > 1
    var head
    if (g.r === 2) head = '两条边的角落'
    else if (g.r === 4 && g.s === 2) head = '十字交叉的点'
    else if (g.r === 3 && g.s === 1) head = '丁字形的点（三条边，两条拉成直线）'
    else head = (g.s ? '直线上的点' : '顶上的点') + '（' + g.r + ' 条边' + (g.s ? '，左右两条拉成直线' : '') + '）'
    var how = g.r === 2 ? '1 个' : g.r === 4 && g.s === 2 ? '4 个' : g.r === 3 && g.s === 1 ? '2 个' :
      '打枪法 ' + (function () { var a = []; for (var m = g.r - 1; m >= 1; m--) a.push(m); return a.join(' + ') + ' = ' + C2(g.r) })() + (g.s ? '，拉直的 ' + g.s + ' 个不算，' + C2(g.r) + ' − ' + g.s + ' = ' + g.n : '') + ' 个'
    return head + (many ? '有 ' + g.pts.length + ' 个，每个 ' : '：') + how + (many ? '，共 ' + rep(g.n, g.pts.length) : '')
  }
  /* 只问一个点（2026-12-24 补题量）：三角形顶上的点画成黑点，打枪法数一次 */
  var TOPS = { L1: [1, 2, 3], L2: [3, 4], L3: [4, 5] }
  function genJiaoTop(d) {
    var k = U.pick(TOPS[d]), jit = []
    for (var i = 0; i <= 5; i++) jit.push((U.rand() - 0.5) * 0.36)
    var segs = angleFig('tri', k, jit), r = k + 2, n = C2(r)
    var a = []
    for (var m = r - 1; m >= 1; m--) a.push(m)
    var stem = '下图中画了黑点的那个顶点上，一共有几个角？'
    return {
      topic: 'shutujj', variant: 'jiao', theme: 'top', stem: stem,
      stemHTML: stem + '<div>' + angleSVG(segs).replace('</svg>', topDot(segs) + '</svg>') + '</div>',
      answer: n, unit: '个', ansLabel: '答：一共有', ansSuffix: '个角。', workLabel: '打枪法',
      solution: [
        { tag: '想一想', text: '从这个点出去的有 ' + r + ' 条边。每条边和后面的每一条配成一个角，用打枪法。' },
        { tag: '数一数', text: a.join(' + ') + ' = ' + n + '（个）。' },
        { tag: '小心陷阱', text: '不只是挨着的两条边：隔着中间的线，两条边也夹成一个大一点的角。' },
        { tag: '答', text: '一共有 ' + n + ' 个角。' }
      ],
      key: 'ji:top' + k
    }
  }
  /* 顶点在图里的位置：和 angleSVG 一样往左、往上各留 8 */
  function topDot(segs) {
    var xs = [], ys = []
    segs.forEach(function (s) { xs.push(s[0][0], s[1][0]); ys.push(s[0][1], s[1][1]) })
    return '<circle class="top" cx="' + f2(segs[0][0][0] - Math.min.apply(null, xs) + 8) + '" cy="' + f2(segs[0][0][1] - Math.min.apply(null, ys) + 8) + '" r="3.6" fill="#000"/>'
  }
  function genJiao(s) {
    var d = s.difficulty || 'L1'
    if (U.rand() < 0.35) return genJiaoTop(d)
    var t = U.pick(JIAO[d])
    var jit = []
    for (var i = 0; i <= 5; i++) jit.push((U.rand() - 0.5) * 0.36)
    var segs = angleFig(t[0], t[1], jit)
    var G = buildFig(segs)
    var ans = figAngles(G)
    var plan = anglePlan(G)
    var labels = []
    plan.R.forEach(function (o, k) { if (o.n > 0) labels.push([G.P[k][0], G.P[k][1], o.n]) })
    var stem = '数一数，下图中一共有几个角？'
    return {
      topic: 'shutujj',
      variant: 'jiao',
      stem: stem,
      stemHTML: stem + '<div>' + angleSVG(segs) + '</div>',
      diagramHTML: '<div class="sol-diagram">' + angleSVG(segs, { cls: '', k: 0.8, labels: labels, style: 'height:24mm;width:auto' }) + '<div class="dot-note">圈里的数是这个点上有几个角。</div></div>',
      answer: ans,
      unit: '个',
      ansLabel: '答：一共有',
      ansSuffix: '个角。',
      workLabel: '每个点数',
      solution: [
        { tag: '想一想', text: '角不只在一个点上。把所有的点（顶点、线和线碰在一起的点）一个一个看：几条边，打枪法配对，拉成一条直线的两条边不算角。' },
        { tag: '数一数', text: plan.groups.map(groupText).join('；') + '。' },
        { tag: '加起来', text: plan.groups.length > 1 ? plan.groups.map(function (g) { return g.n * g.pts.length }).join(' + ') + ' = ' + ans + '（个）。' : '只有这一个点有角，一共 ' + ans + ' 个。' },
        { tag: '小心陷阱', text: t[0] === 'line' ? '直线左右两边拉成一条直线，不是角，要减掉。' : '底边上的点也有角：左边一个、右边一个（拉直的那对不算）。' },
        { tag: '答', text: '一共有 ' + ans + ' 个角。' }
      ],
      key: 'ji:' + t[0] + t[1]
    }
  }

  /* ================= 讲解页 ================= */

  var LF = 'max-height:26mm;width:auto;max-width:100%'
  var HOOK_FIG = gridSVG(5, 5, { cls: '', k: 1.3, style: LF })
  var M1_FIG = gridSVG(5, 5, { cls: '', k: 1.3, style: LF, hl: [[0, 0, 2], [1, 0, 2], [2, 0, 2], [3, 0, 2]] })
  var M2_FIG = dingSVG(4, 4, { cls: '', k: 1.6, style: LF, boxes: [[0, 0, 3]], sq: [[[1, 0], [3, 1], [2, 3], [0, 2]], [[2, 0], [3, 2], [1, 3], [0, 1]]] })
  var SC6 = starClasses('liujiao')
  var M3_FIG = starSVG(SC6.F, { cls: '', k: 0.9, style: LF, fill: SC6.cls[0].rep, sw: 1.8 })
  var J_SEGS = angleFig('tri', 2)
  var J_G = buildFig(J_SEGS)
  var J_LAB = []
  pointRays(J_G).forEach(function (o, k) { if (o.n > 0) J_LAB.push([J_G.P[k][0], J_G.P[k][1], o.n]) })
  var M4_FIG = angleSVG(J_SEGS, { cls: '', k: 1, labels: J_LAB, style: LF })

  var TOPIC = {
    id: 'shutujj',
    no: '32',
    stage: 'L1',
    name: '图形计数（进阶）',
    lesson: {
      v2: true,
      type: 'method',
      think: { q: '国际象棋的棋盘是 8 行 8 列的方格。棋盘上一共有几个正方形？', a: '一行几个乘几行：1×1 的 64 个，2×2 的 49 个，3×3 的 36 个……最大的 1 个：64 + 49 + 36 + 25 + 16 + 9 + 4 + 1 = 204（个）。' },
      title: '图形计数（进阶）· 方法讲解',
      goal: '大方格按「一行几个乘几行」数正方形；钉子板上斜着的正方形也要数；转一转样子不变的图，每种样子数一个再转一转；数线段一条线一条线看；数角一个点一个点数。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '「图形计数：按大小分类」那一课学过：先数小的，再数大的，田字挪一格又一个。',
            '下面是 5 行 5 列的方格。一个一个挪着数，要挪好多次，很容易漏。有没有更快的数法？'
          ],
          figHTML: HOOK_FIG
        },
        {
          kind: 'move',
          name: '一行几个乘几行',
          tip: '格子多的时候，每种大小不用一个个挪：看一行能放几个、能放几行。',
          steps: [
            '先看最大能放多大：5 行 5 列，最大是 5×5 的。',
            '每种大小：一行能放几个（宽几格，减去边长，再加 1），能放几行。2×2 的：一行 4 个，能放 4 行，4 + 4 + 4 + 4 = 16。',
            '各种大小加起来：25 + 16 + 9 + 4 + 1 = 55。'
          ],
          pitfall: '一行能放几个不是看格数：5 格宽放 2×2 的，是 4 个，不是 5 个。',
          figHTML: M1_FIG,
          variants: ['fang']
        },
        {
          kind: 'move',
          name: '斜着的也要数',
          tip: '钉子板上，绳子还能斜着围正方形。斜的都藏在一个正着的框里。',
          steps: [
            '正着的先用第一招数完。',
            '再数斜着的：2 格的框里藏 1 个，3 格的框里藏 2 个，4 格的框里藏 3 个。',
            '数一数每种框有几个，斜的加起来，再和正着的加起来。4×4 个钉子：正的 9 + 4 + 1 = 14，斜的 4 + 2 = 6，一共 20 个。'
          ],
          pitfall: '斜正方形的边比格子长，它也是正方形；四个角都要套在钉子上。',
          figHTML: M2_FIG,
          variants: ['ding']
        },
        {
          kind: 'move',
          name: '数一个，转一转',
          tip: '五角星、六角星这种图，转一转样子不变：每种样子数一个，再转一转。',
          steps: [
            '从最小的三角形开始，找一种样子，描出来。',
            '把图转一转（五角星转 5 下，六角星转 6 下），每个尖上都有一个这样的：数出几个。',
            '换下一种样子，一直到最大的，最后加起来。六角星：小尖 6 个，大三角形 2 个，一共 8 个。',
            '数线段也找一样的：看每条直直的线上有几个点，打枪法数一条，再看这样的线有几条。五角星 5 条线，每条 4 个点，3 + 2 + 1 = 6，6 + 6 + 6 + 6 + 6 = 30 条。'
          ],
          pitfall: '中间的大三角形转一转会和别的重合：六角星的大三角形只有 2 个，不是 6 个。',
          figHTML: M3_FIG,
          variants: ['xing', 'xian']
        },
        {
          kind: 'move',
          name: '一个点一个点数',
          tip: '图里的角不只在一个顶点上：每个点都要看一看。',
          steps: [
            '找出所有的点：三角形的顶点、线和线碰在一起的点。',
            '每个点数有几条边，用打枪法配对。',
            '两条边拉成一条直线的，不是角，减掉。底边上的点：左一个、右一个，2 个。最后加起来。'
          ],
          pitfall: '十字交叉的点有 4 个角；直线上的点，左右拉直的那一对不算。',
          figHTML: M4_FIG,
          variants: ['jiao']
        },
        {
          kind: 'pick',
          rows: [
            ['好多行好多列的方格，数正方形', '一行几个乘几行', ['fang']],
            ['钉子板（点阵）上围正方形', '斜着的也要数', ['ding']],
            ['星星、米字这种转一转样子不变的图', '数一个，转一转', ['xing']],
            ['数图里一共有几条线段', '数一个，转一转', ['xian']],
            ['数角，图里有好几个点', '一个点一个点数', ['jiao']]
          ]
        },
        { kind: 'chant', chant: '方格大，一行几个乘几行；钉子板，斜的藏在框里头；星星图，数一个，转一转；数角一个点一个点，拉直了的不算角。' }
      ]
    },
    variants: [
      { id: 'fang', setting: 'vStjFang', label: '大方格数正方形', idea: '每种大小的正方形：一行能放几个（宽 − 边长 + 1）、能放几行，几个几个加起来；各种大小再加起来。', gen: retry(genFang) },
      { id: 'ding', setting: 'vStjDing', label: '钉子板围正方形', idea: '正着的按一行几个乘几行数；斜着的藏在正框里：2 格的框 1 个、3 格的框 2 个、4 格的框 3 个，再加起来。', lessonOk: function (q) { return q.theme === 'all' }, gen: retry(genDing) },
      { id: 'xing', setting: 'vStjXing', label: '星形图数三角形', idea: '图转一转样子不变：按样子分类，每种样子数一个，再转一转数出几个；转一转会重合的只数一次。', lessonOk: function (q) { return q.theme !== 'one' }, gen: retry(genXing) },
      { id: 'xian', setting: 'vStjXian', label: '图里数线段', idea: '一条线一条线看：线上有几个点就打枪法数；点数一样的线数一条，再看有几条，几个几个加起来。', gen: retry(genXian) },
      { id: 'jiao', setting: 'vStjJiao', label: '数角（好几个点）', idea: '一个点一个点看：几条边就打枪法配对，拉成直线的两条边不算角；底边上的点 2 个、十字交叉 4 个。', lessonOk: function (q) { return q.theme !== 'top' }, gen: retry(genJiao) }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '图形计数（进阶）练习'
    }
  }

  TOPIC._test = {
    sqBySize: sqBySize, sqTotal: sqTotal, gridSVG: gridSVG, dingSquares: dingSquares, dingPlan: dingPlan, dingSVG: dingSVG,
    buildFig: buildFig, figTriangles: figTriangles, figAngles: figAngles, pointRays: pointRays, starFig: starFig, xianFig: xianFig, starClasses: starClasses,
    starSVG: starSVG, angleFig: angleFig, angleSVG: angleSVG, anglePlan: anglePlan, FANG: FANG, DING: DING, XING: XING, XIAN: XIAN, JIAO: JIAO
  }
  root.SumSum.aoshu.topics.shutujj = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
