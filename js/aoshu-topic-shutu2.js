/**
 * 知识点「B20 图形计数：按大小分类」（L1 补充，对照学而思 1 级第 11 讲好方法 5、6，拆题笔记 docs/xes-1ji/11-平面图形计数初步.md）。
 * 课的类型：trap。方法「按大小分类」（先数小的，再数中的、大的，加起来）；
 * 陷阱一「倒过来的也算」（三角形格里倒着的三角形）；陷阱二「中号会叠在一起」（田字一个挨一个、互相叠着）。
 * 变式：①数正方形（方格拼成的图形）②数三角形（小三角形拼成的图形）③数田字（只数 4 格拼成的正方形）。
 * 答案用程序枚举（每种大小、每个位置，看要的小格是不是都在图里）算，和孩子的分类数法分开。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var SW = 1.8
  var SIZE_NAME = ['小', '中', '大', '特大']

  function f2(x) { return Math.round(x * 100) / 100 }
  function svgOpen(w, h, cls, k) {
    k = k || 1.6
    return '<svg' + (cls ? ' class="' + cls + '"' : '') + ' viewBox="0 0 ' + f2(w) + ' ' + f2(h) + '" width="' + f2(w * k) + '" height="' + f2(h * k) + '">'
  }

  /* ---------------- 方格：cells = { 'x.y': 1 } ---------------- */

  function has(C, x, y) { return !!C[x + '.' + y] }
  function cellsList(C) { return Object.keys(C).map(function (k) { return k.split('.').map(Number) }) }
  /* 边长 s 的正方形有几个（每个位置的 s×s 格都在图里） */
  function squaresOf(C, s) {
    var out = []
    cellsList(C).forEach(function (p) {
      for (var dx = 0; dx < s; dx++) for (var dy = 0; dy < s; dy++) if (!has(C, p[0] + dx, p[1] + dy)) return
      out.push(p)
    })
    return out
  }
  function sqCounts(C) {
    var r = []
    for (var s = 1; s <= 4; s++) { var n = squaresOf(C, s).length; if (!n) break; r.push(n) }
    return r
  }
  function connected(C) {
    var L = cellsList(C)
    if (!L.length) return false
    var seen = {}, st = [L[0]]
    seen[L[0].join('.')] = 1
    while (st.length) {
      var p = st.pop()
      ;[[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var k = (p[0] + d[0]) + '.' + (p[1] + d[1])
        if (C[k] && !seen[k]) { seen[k] = 1; st.push([p[0] + d[0], p[1] + d[1]]) }
      })
    }
    return Object.keys(seen).length === L.length
  }
  function norm(C) {
    var L = cellsList(C)
    var mx = Math.min.apply(null, L.map(function (p) { return p[0] })), my = Math.min.apply(null, L.map(function (p) { return p[1] }))
    var o = {}
    L.forEach(function (p) { o[(p[0] - mx) + '.' + (p[1] - my)] = 1 })
    return o
  }
  function ckey(C) { return Object.keys(C).sort().join('_') }

  /*
   * 出题用的方格图：
   *  入门：整块长方形 2×2、2×3、2×4；提高：3×3、3×4、2×5，或两个田字连在一起；挑战：一块大的上面再叠几格（练 15 那样）、4×4 缺角。
   */
  function rectC(w, h) { var o = {}; for (var x = 0; x < w; x++) for (var y = 0; y < h; y++) o[x + '.' + y] = 1; return o }
  /* 往外随机接 n 个小格（挨着已有的格） */
  function attach(C, n) {
    for (var t = 0; t < 40 && n > 0; t++) {
      var p = U.pick(cellsList(C)), dv = U.pick([[1, 0], [-1, 0], [0, 1], [0, -1]])
      var k = (p[0] + dv[0]) + '.' + (p[1] + dv[1])
      if (C[k]) continue
      C[k] = 1
      n--
    }
    return norm(C)
  }
  function gridShape(d) {
    if (d === 'L1') {
      /* 一个田字（或 2×3、3×2 长方形），外面再接 0～2 格 */
      var base = U.pick([rectC(2, 2), rectC(2, 2), rectC(3, 2), rectC(2, 3)])
      var C1 = attach(base, U.randInt(0, 2))
      return squaresOf(C1, 3).length ? null : C1
    }
    if (d === 'L2') {
      var t = U.randInt(0, 3)
      var B2
      if (t === 0) B2 = rectC(3, 3)
      else if (t === 1) B2 = U.rand() < 0.5 ? rectC(2, 4) : rectC(4, 2)
      else if (t === 2) B2 = U.rand() < 0.5 ? rectC(2, 5) : rectC(5, 2)
      else {
        /* 两块拼在一起：一块 2×2 和一块 2×3，错开一点 */
        B2 = rectC(2, 2)
        var off = U.randInt(0, 1)
        for (var x = 0; x < 3; x++) for (var y = 0; y < 2; y++) B2[(x + 2) + '.' + (y + off)] = 1
      }
      return attach(B2, U.randInt(0, 2))
    }
    /* 挑战：底下一块 a×2 或 a×3，上面叠一块 2×2 或 2×3（随机位置），或者 4×4 去掉一两个角 */
    if (U.rand() < 0.35) {
      var G = rectC(4, 4)
      var corners = U.shuffled(['0.0', '3.0', '0.3', '3.3']).slice(0, U.randInt(1, 2))
      corners.forEach(function (k) { delete G[k] })
      return G
    }
    var a = U.randInt(4, 5), bh = U.randInt(2, 3)
    var B = {}
    for (var xx = 0; xx < a; xx++) for (var yy = 0; yy < bh; yy++) B[xx + '.' + (yy + 3)] = 1
    var tw = U.randInt(2, 3), th = U.randInt(2, 3), tx = U.randInt(0, a - tw)
    for (var x2 = 0; x2 < tw; x2++) for (var y2 = 0; y2 < th; y2++) B[(x2 + tx) + '.' + (3 - th + y2)] = 1
    return norm(B)
  }

  var CS = 14
  function gridSVG(C, opt) {
    opt = opt || {}
    var L = cellsList(C)
    var W = (Math.max.apply(null, L.map(function (p) { return p[0] })) + 1) * CS + 8
    var H = (Math.max.apply(null, L.map(function (p) { return p[1] })) + 1) * CS + 8
    var p = []
    if (opt.hl) opt.hl.forEach(function (q) { p.push('<rect x="' + (4 + q[0] * CS + 2) + '" y="' + (4 + q[1] * CS + 2) + '" width="' + (q[2] * CS - 4) + '" height="' + (q[2] * CS - 4) + '" fill="none" stroke="#000" stroke-width="1.2" stroke-dasharray="2.5 2"/>') })
    L.forEach(function (q) { p.push('<rect class="cell" data-x="' + q[0] + '" data-y="' + q[1] + '" x="' + (4 + q[0] * CS) + '" y="' + (4 + q[1] * CS) + '" width="' + CS + '" height="' + CS + '" fill="none" stroke="#000" stroke-width="' + SW + '"/>') })
    return svgOpen(W, H, opt.cls === undefined ? 'fig-big fig-mid' : opt.cls, opt.k || 2.2) + p.join('') + '</svg>'
  }

  function sizeWords(cnt, unit) {
    return cnt.map(function (n, i) { return SIZE_NAME[i] + '的（' + (i + 1) + '×' + (i + 1) + ' 格）' + n + ' 个' }).join('，')
  }

  function genZheng(s) {
    var d = s.difficulty || 'L1'
    var C = gridShape(d)
    if (!C || !connected(C)) return null
    var cnt = sqCounts(C)
    if (cnt.length < 2) return null
    var ans = cnt.reduce(function (a, b) { return a + b }, 0)
    if (d === 'L3' && cnt.length < 3 && ans < 15) return null
    var stem = '数一数，下图中一共有几个正方形？'
    var big = cnt.length - 1
    return {
      topic: 'shutu2',
      variant: 'zheng',
      stem: stem,
      stemHTML: stem + '<div>' + gridSVG(C) + '</div>',
      answer: ans,
      unit: '个',
      ansLabel: '答：一共有',
      ansSuffix: '个正方形。',
      workLabel: '分类数',
      solution: [
        { tag: '想一想', text: '按大小分类：先数一格的小正方形，再数 4 格拼成的（田字），再数 9 格拼成的……最后加起来。' },
        { tag: '数一数', text: sizeWords(cnt) + '。' },
        { tag: '算一算', text: cnt.join(' + ') + ' = ' + ans + '（个）。' },
        { tag: '小心陷阱', text: big >= 1 ? '田字会叠在一起：一个田字往右（往下）挪一格又是一个，每个位置都要数。' : '整个图形如果是正方形，也要数上。' },
        { tag: '答', text: '一共有 ' + ans + ' 个正方形。' }
      ],
      key: 'zh:' + d + ':' + ckey(C)
    }
  }

  function genTian(s) {
    var d = s.difficulty || 'L1'
    var C = d === 'L1' ? attach(U.pick([rectC(3, 2), rectC(2, 3), rectC(4, 2), rectC(2, 4)]), U.randInt(0, 1)) : d === 'L2' ? attach(U.pick([rectC(3, 3), rectC(3, 4), rectC(4, 3), rectC(4, 4)]), U.randInt(0, 2)) : gridShape('L3')
    if (!C || !connected(C)) return null
    var pos = squaresOf(C, 2)
    if (pos.length < 2) return null
    if (d === 'L3' && pos.length < 4) return null
    var ans = pos.length
    var stem = '下图中，4 个小正方形拼成的「田」字形正方形一共有几个？'
    return {
      topic: 'shutu2',
      variant: 'tian',
      stem: stem,
      stemHTML: stem + '<div>' + gridSVG(C) + '</div>',
      diagramHTML: '<div class="sol-diagram">' + gridSVG(C, { cls: '', k: 1.2, hl: pos.map(function (p) { return [p[0], p[1], 2] }) }).replace('<svg', '<svg style="max-height:24mm;width:auto"') + '<div class="dot-note">虚线框是每一个田字（会叠在一起）。</div></div>',
      answer: ans,
      unit: '个',
      ansLabel: '答：一共有',
      ansSuffix: '个。',
      workLabel: '挪一挪',
      solution: [
        { tag: '想一想', text: '田字从左上角开始，一格一格往右挪，挪到头再往下一行从左挪，能放下就数一个。' },
        { tag: '挪一挪', text: '一共能放 ' + ans + ' 个位置（见图，虚线框）。' },
        { tag: '小心陷阱', text: '田字会叠在一起，不是只数分开的几块：挪一格就是一个新的。' },
        { tag: '答', text: '一共有 ' + ans + ' 个。' }
      ],
      key: 'ti:' + d + ':' + ckey(C)
    }
  }

  /* ---------------- 三角形格 ---------------- */

  /*
   * 坐标：格点 (x, y)，屏幕上 X = x + y / 2，Y = −y·√3/2。小三角形：
   *   正着的 U(a, b)：顶点 (a, b) (a+1, b) (a, b+1)；倒着的 D(a, b)：顶点 (a+1, b) (a, b+1) (a+1, b+1)。
   * 边长 s 的正三角形（左下角 (i, j)）里有 U(a,b)：a≥i、b≥j、a+b+1 ≤ i+j+s；D(a,b)：a≥i、b≥j、a+b+2 ≤ i+j+s。
   * 边长 s 的倒三角形（顶点 (i+s, j) (i, j+s) (i+s, j+s)）里有 U(a,b)：a<i+s、b<j+s、a+b ≥ i+j+s；D(a,b)：a+1≤i+s、b+1≤j+s、a+b+1 ≥ i+j+s。
   */
  function tkey(t, a, b) { return t + a + '.' + b }
  function upCells(i, j, s) {
    var o = []
    for (var a = i; a < i + s; a++) for (var b = j; b < j + s; b++) {
      if (a + b + 1 <= i + j + s) o.push(tkey('U', a, b))
      if (a + b + 2 <= i + j + s) o.push(tkey('D', a, b))
    }
    return o
  }
  function downCells(i, j, s) {
    var o = []
    for (var a = i; a < i + s; a++) for (var b = j; b < j + s; b++) {
      if (a + b >= i + j + s) o.push(tkey('U', a, b))
      if (a + b + 1 >= i + j + s) o.push(tkey('D', a, b))
    }
    return o
  }
  /* 返回 [[小正, 小倒], [中正, 中倒], …] */
  function triCounts(T) {
    var ks = Object.keys(T)
    var res = []
    for (var s = 1; s <= 4; s++) {
      var up = 0, dn = 0
      for (var i = -6; i <= 6; i++) for (var j = -6; j <= 6; j++) {
        if (upCells(i, j, s).every(function (k) { return T[k] })) up++
        if (downCells(i, j, s).every(function (k) { return T[k] })) dn++
      }
      if (!up && !dn) break
      res.push([up, dn])
    }
    return res
  }
  function bigTri(s) { var o = {}; upCells(0, 0, s).forEach(function (k) { o[k] = 1 }); return o }
  function triShape(d) {
    if (d === 'L1') {
      /* 边长 2 的三角形，外面再接 0～2 个小三角形 */
      return triAttach(bigTri(2), U.randInt(0, 2))
    }
    if (d === 'L2') {
      /* 边长 3 的三角形里去掉一两个角上的小三角形，或者两个边长 2 的拼在一起 */
      var t = U.randInt(0, 2)
      if (t === 0) {
        var B = bigTri(3)
        U.shuffled(['U0.0', 'U2.0', 'U0.2']).slice(0, U.randInt(1, 2)).forEach(function (k) { delete B[k] })
        return triAttach(B, U.randInt(0, 1))
      }
      if (t === 1) { var P = bigTri(2); upCells(2, 0, 2).forEach(function (k) { P[k] = 1 }); P['D1.0'] = 1; P['D1.1'] = 1; return triAttach(P, U.randInt(0, 1)) }
      var Q = bigTri(2); upCells(0, 2, 2).forEach(function (k) { Q[k] = 1 }); Q['D0.1'] = 1; return triAttach(Q, U.randInt(0, 1))
    }
    /* 挑战：边长 3 的三角形，外面再接一两个小三角形（可能去掉一个角） */
    var R = bigTri(3)
    if (U.rand() < 0.4) delete R[U.pick(['U0.0', 'U2.0', 'U0.2'])]
    return triAttach(R, U.randInt(1, 2))
  }
  function triAttach(R, add) {
    for (var t2 = 0; t2 < 30 && add > 0; t2++) {
      var k = U.pick(Object.keys(R))
      var nb = triNbrs(k).filter(function (q) { return !R[q] })
      if (!nb.length) continue
      R[U.pick(nb)] = 1
      add--
    }
    return R
  }
  function triNbrs(k) {
    var t = k[0], ab = k.slice(1).split('.').map(Number), a = ab[0], b = ab[1]
    return t === 'U' ? [tkey('D', a, b), tkey('D', a - 1, b), tkey('D', a, b - 1)] : [tkey('U', a, b), tkey('U', a + 1, b), tkey('U', a, b + 1)]
  }
  var TS = 22
  function triSVG(T, opt) {
    opt = opt || {}
    var pts = []
    var polys = Object.keys(T).map(function (k) {
      var t = k[0], ab = k.slice(1).split('.').map(Number), a = ab[0], b = ab[1]
      var V = t === 'U' ? [[a, b], [a + 1, b], [a, b + 1]] : [[a + 1, b], [a, b + 1], [a + 1, b + 1]]
      var S = V.map(function (v) { return [(v[0] + v[1] / 2) * TS, -v[1] * TS * Math.sqrt(3) / 2] })
      S.forEach(function (q) { pts.push(q) })
      return { k: k, S: S }
    })
    var x0 = Math.min.apply(null, pts.map(function (q) { return q[0] })) - 4, y0 = Math.min.apply(null, pts.map(function (q) { return q[1] })) - 4
    var W = Math.max.apply(null, pts.map(function (q) { return q[0] })) - x0 + 4, H = Math.max.apply(null, pts.map(function (q) { return q[1] })) - y0 + 4
    var p = polys.map(function (o) {
      return '<polygon class="tc" data-k="' + o.k + '" points="' + o.S.map(function (q) { return f2(q[0] - x0) + ',' + f2(q[1] - y0) }).join(' ') + '" fill="none" stroke="#000" stroke-width="' + SW + '" stroke-linejoin="round"/>'
    })
    return svgOpen(W, H, opt.cls === undefined ? 'fig-big fig-mid' : opt.cls, opt.k || 1.8) + p.join('') + '</svg>'
  }
  function tkeyAll(T) { return Object.keys(T).sort().join('_') }

  function genSanjiao(s) {
    var d = s.difficulty || 'L1'
    var T = triShape(d)
    var cnt = triCounts(T)
    if (cnt.length < 2) return null
    var per = cnt.map(function (c) { return c[0] + c[1] })
    var ans = per.reduce(function (a, b) { return a + b }, 0)
    var words = cnt.map(function (c, i) {
      return SIZE_NAME[i] + '的 ' + (c[0] + c[1]) + ' 个' + (c[1] ? '（正着 ' + c[0] + ' 个，倒着 ' + c[1] + ' 个）' : '')
    }).join('，')
    var stem = '数一数，下图中一共有几个三角形？'
    return {
      topic: 'shutu2',
      variant: 'sanjiao',
      stem: stem,
      stemHTML: stem + '<div>' + triSVG(T) + '</div>',
      answer: ans,
      unit: '个',
      ansLabel: '答：一共有',
      ansSuffix: '个三角形。',
      workLabel: '分类数',
      solution: [
        { tag: '想一想', text: '按大小分类：先数最小的三角形，再数 4 个小三角形拼成的中三角形，再数大的；正着的、倒着的都要数。' },
        { tag: '数一数', text: words + '。' },
        { tag: '算一算', text: per.join(' + ') + ' = ' + ans + '（个）。' },
        { tag: '小心陷阱', text: '倒过来的小三角形也是三角形，别漏掉；最大的那个也要数。' },
        { tag: '答', text: '一共有 ' + ans + ' 个三角形。' }
      ],
      key: 'sj:' + d + ':' + tkeyAll(T)
    }
  }

  /* ---------------- 讲解页插图 ---------------- */

  var HOOK_FIG = gridSVG(rectC(2, 2), { cls: '', k: 2.2 })
  var M_FIG = gridSVG(rectC(3, 3), { cls: '', k: 1.6, hl: [[0, 0, 2], [0, 0, 3]] })
  var T1_FIG = triSVG(bigTri(2), { cls: '', k: 2 })
  var T2_FIG = gridSVG(rectC(3, 2), { cls: '', k: 1.8, hl: [[0, 0, 2], [1, 0, 2]] })

  var TOPIC = {
    id: 'shutu2',
    no: 'B20',
    stage: 'L1B',
    name: '图形计数：按大小分类',
    lesson: {
      v2: true,
      type: 'trap',
      think: { q: '4 行 4 列的方格里，一共有几个正方形？', a: '小的 16 个，田字（2×2）9 个，3×3 的 4 个，最大的 1 个：16 + 9 + 4 + 1 = 30（个）。' },
      title: '按大小分类 · 方法讲解',
      goal: '数正方形、三角形时按大小分类：先数小的，再数中的、大的，加起来；倒着的、叠着的都不漏。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '田字格里有几个正方形？4 个吗？',
            '4 个小格拼起来的大正方形，也是正方形！一共 5 个。'
          ],
          figHTML: HOOK_FIG
        },
        {
          kind: 'know',
          heading: '先认识',
          cards: [
            { title: '大的套着小的', text: '几个小正方形（小三角形）拼起来，又是一个大一点的正方形（三角形）。大大小小都要数。', figHTML: M_FIG }
          ]
        },
        {
          kind: 'move',
          name: '按大小分类',
          tip: '一种大小数一遍，最后加起来。',
          steps: [
            '先数最小的：数一数有几格（几块）。',
            '再数中的：4 格拼成的田字有几个；再数大的……',
            '把每一类加起来。'
          ],
          pitfall: '最大的那个（整个图形）也要数。',
          figHTML: M_FIG,
          variants: ['zheng']
        },
        {
          kind: 'move',
          role: 'trap',
          name: '倒过来的也算',
          tip: '三角形格里，倒着的小三角形也是三角形。',
          steps: [
            '数小三角形：正着的数一遍，倒着的再数一遍。',
            '中的、大的也看看有没有倒着的。'
          ],
          pitfall: '边长 2 的三角形里，中间那个倒着的小三角形最容易漏。',
          figHTML: T1_FIG,
          variants: ['sanjiao']
        },
        {
          kind: 'move',
          role: 'trap',
          name: '中号会叠在一起',
          tip: '田字不是只数分开的几块，挪一格又是一个。',
          steps: [
            '田字从左上角放起，一格一格往右挪。',
            '一行挪完往下挪一行，能放下就数一个。'
          ],
          pitfall: '3 行 3 列里田字有 4 个，不是 1 个。',
          figHTML: T2_FIG,
          variants: ['tian']
        },
        {
          kind: 'pick',
          rows: [
            ['方格拼成的图形，数正方形', '按大小分类', ['zheng']],
            ['小三角形拼成的图形', '倒过来的也算', ['sanjiao']],
            ['只数田字（中号的）', '中号会叠在一起', ['tian']]
          ]
        },
        { kind: 'chant', chant: '大大小小按类数，先数小的再数大；倒着的三角也要数，田字挪一格又一个，最大的那个别忘了。' }
      ]
    },
    variants: [
      {
        id: 'zheng',
        setting: 'vSt2Zheng',
        label: '数正方形',
        idea: '按大小分类：一格的小正方形、四格的田字、九格的大正方形各数一遍，最后加起来。',
        gen: genZheng
      },
      {
        id: 'sanjiao',
        setting: 'vSt2Sanjiao',
        label: '数三角形',
        idea: '先数最小的三角形（正着的、倒着的都数），再数四块拼成的中三角形和最大的，加起来。',
        gen: genSanjiao
      },
      {
        id: 'tian',
        setting: 'vSt2Tian',
        label: '数田字',
        idea: '田字从左上角放起，一格一格往右、往下挪，能放下就数一个；田字会互相叠着，别只数分开的。',
        gen: genTian
      }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '图形计数练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    },
    _test: { sqCounts: sqCounts, triCounts: triCounts, gridSVG: gridSVG, triSVG: triSVG, bigTri: bigTri, rectC: rectC, squaresOf: squaresOf }
  }

  root.SumSum.aoshu.topics.shutu2 = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
