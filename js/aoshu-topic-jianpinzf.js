/**
 * 知识点「剪拼成正方形」（二年级上 21，对照学而思秘籍 3 级第 5 讲例 5、6、练 9、14、15，4 级第 4 讲练 8、12、17、18；拆题笔记 docs/l2/二上-21-剪拼成正方形.md）。
 * method 三招：先数格子定边长（shu）；剪一刀，挪过去补缺口（jian，看图选）；分成一样的几块，每块一套字（zi，看图选）。
 * 剪拼题：把正方形剪成两块、平移其中一块得到题目图形；每个错选项都把两块的全部转法翻法试一遍，确认真的拼不成。
 * 独立自检 tools/check-aoshu-gen.js 的 checkJianpinzf。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var CIRC = ['①', '②', '③', '④']
  function mk(v, o) { return U.makeQ('jianpinzf', v, o) }

  /* ---------- 格子块 ---------- */
  function norm(cs) {
    var r = Math.min.apply(null, cs.map(function (c) { return c[0] })), k = Math.min.apply(null, cs.map(function (c) { return c[1] }))
    return cs.map(function (c) { return [c[0] - r, c[1] - k] }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1] })
  }
  function kz(cs) { return cs.map(function (c) { return c.join() }).join(' ') }
  /* 8 种转法翻法（去重） */
  function turns(cs) {
    var out = [], seen = {}, a = cs, i
    for (i = 0; i < 8; i++) {
      var n = norm(a), k = kz(n)
      if (!seen[k]) { seen[k] = 1; out.push(n) }
      a = a.map(function (c) { return [c[1], -c[0]] })
      if (i === 3) a = a.map(function (c) { return [c[0], -c[1]] })
    }
    return out
  }
  function size(cs) { return [1 + Math.max.apply(null, cs.map(function (c) { return c[0] })), 1 + Math.max.apply(null, cs.map(function (c) { return c[1] }))] }
  function linked(cs) {
    var has = {}, st = [cs[0]], n = 0
    cs.forEach(function (c) { has[c.join()] = 1 })
    while (st.length) { var c = st.pop(), k = c.join(); if (!has[k]) continue; delete has[k]; n++; st.push([c[0] + 1, c[1]], [c[0] - 1, c[1]], [c[0], c[1] + 1], [c[0], c[1] - 1]) }
    return n === cs.length
  }
  /* 一块在 n × n 里的所有摆法，每种写成一个整数（第 i 格是 2 的 i 次方，6 × 6 也不超精度） */
  function places(cs, n) {
    var out = []
    turns(cs).forEach(function (t) {
      var z = size(t), v = 0
      if (z[0] > n || z[1] > n) return
      t.forEach(function (x) { v += Math.pow(2, x[0] * n + x[1]) })
      for (var r = 0; r + z[0] <= n; r++) for (var c = 0; c + z[1] <= n; c++) out.push(v * Math.pow(2, r * n + c))
    })
    return out
  }
  /* 两块能不能拼成 n × n */
  function fits(A, B, n) {
    var za = size(norm(A)), zb = size(norm(B)), full = Math.pow(2, n * n) - 1
    if (Math.max(za[0], za[1], zb[0], zb[1]) > n) return false
    var pb = new Set(places(B, n))
    return places(A, n).some(function (v) { return pb.has(full - v) })
  }
  function sq(n) { var o = []; for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) o.push([i, j]); return o }

  /* 画：cells，grey = 涂灰的那几格的表，字 text[格]，块边界加粗 */
  function drawCells(cs, g, x0, y0, o) {
    o = o || {}
    var id = {}, s = ''
    cs.forEach(function (c, i) { id[c.join()] = o.part ? o.part[i] : 0 })
    cs.forEach(function (c, i) {
      var x = x0 + c[1] * g, y = y0 + c[0] * g
      s += '<rect class="c" x="' + x + '" y="' + y + '" width="' + g + '" height="' + g + '" fill="' + (o.part && o.grey && o.part[i] === 1 ? '#cfcfcf' : '#fff') + '" stroke="#999" stroke-width="0.7"/>'
      if (o.text) s += '<text x="' + (x + g / 2) + '" y="' + (y + g * 0.72) + '" font-size="' + (g * 0.62).toFixed(1) + '" text-anchor="middle">' + o.text[i] + '</text>'
    })
    var d = ''
    cs.forEach(function (c) {
      var x = x0 + c[1] * g, y = y0 + c[0] * g, me = id[c.join()]
      if (id[(c[0] - 1) + ',' + c[1]] !== me) d += 'M' + x + ' ' + y + 'h' + g
      if (id[(c[0] + 1) + ',' + c[1]] !== me) d += 'M' + x + ' ' + (y + g) + 'h' + g
      if (id[c[0] + ',' + (c[1] - 1)] !== me) d += 'M' + x + ' ' + y + 'v' + g
      if (id[c[0] + ',' + (c[1] + 1)] !== me) d += 'M' + (x + g) + ' ' + y + 'v' + g
    })
    return s + '<path d="' + d + '" fill="none" stroke="#000" stroke-width="1.9" stroke-linecap="square"/>'
  }

  /* 正方形剪成两块再挪：n × n，返回 { X 拼好的格子, part, A, B } */
  function cutSquare(n, simple) {
    /* 剪法：每行左边留几格 cut[i]，相邻行差得不多，像台阶 */
    var cut = [], i, all = sq(n)
    if (simple) { var k = R(1, n - 1); for (i = 0; i < n; i++) cut.push(k) } else { var k0 = R(1, n - 1); for (i = 0; i < n; i++) { cut.push(k0); if (U.rand() < 0.6) k0 = Math.max(1, Math.min(n - 1, k0 + U.pick([-2, -1, 1, 2]))) } }
    var A = all.filter(function (c) { return c[1] < cut[c[0]] }), B = all.filter(function (c) { return c[1] >= cut[c[0]] })
    if (U.rand() < 0.5) { A = A.map(function (c) { return [c[1], c[0]] }); B = B.map(function (c) { return [c[1], c[0]] }) }
    if (!linked(A) || !linked(B) || A.length < n - 1 || B.length < n - 1) return null
    /* 把 B 平移到别处，和 A 贴着、不重叠 */
    var has = {}, spots = []
    A.forEach(function (c) { has[c.join()] = 1 })
    for (var dr = -n; dr <= n; dr++) for (var dc = -n; dc <= n; dc++) {
      if (!dr && !dc) continue
      var B2 = B.map(function (c) { return [c[0] + dr, c[1] + dc] })
      if (B2.some(function (c) { return has[c.join()] })) continue
      var touch = 0
      B2.forEach(function (c) { if (has[(c[0] + 1) + ',' + c[1]] || has[(c[0] - 1) + ',' + c[1]] || has[c[0] + ',' + (c[1] + 1)] || has[c[0] + ',' + (c[1] - 1)]) touch++ })
      if (touch >= 2) spots.push([dr, dc])
    }
    if (!spots.length) return null
    var mv = U.pick(spots), X = A.concat(B.map(function (c) { return [c[0] + mv[0], c[1] + mv[1]] })), part = X.map(function (c, j) { return j < A.length ? 0 : 1 })
    var mr = Math.min.apply(null, X.map(function (c) { return c[0] })), mc = Math.min.apply(null, X.map(function (c) { return c[1] }))
    X = X.map(function (c) { return [c[0] - mr, c[1] - mc] })
    var z = size(X)
    if (z[0] === n && z[1] === n || z[0] > n + 3 || z[1] > n + 4) return null
    return { X: X, part: part, A: A, B: B }
  }
  /* 长方形台阶剪法：w × h 剪成一样的两块拼 n × n。台阶每级宽 s 高 t：n = w − s = h + t */
  var RECT = [[9, 4, 6, 3, 2], [8, 2, 4, 4, 2], [12, 3, 6, 6, 3]]
  function rectCut(q) {
    var w = q[0], h = q[1], s = q[3], t = q[4], X = [], part = []
    /* 第 i 级（从上往下，每级 t 行）左块留 s·(级 + 1) 列 */
    for (var i = 0; i < h; i++) for (var j = 0; j < w; j++) { X.push([i, j]); part.push(j < s * (Math.floor(i / t) + 1) ? 0 : 1) }
    return { X: X, part: part, A: X.filter(function (c, k) { return !part[k] }), B: X.filter(function (c, k) { return part[k] }) }
  }
  /* 乱剪一刀：X 分成两块都连着的 */
  function badCut(X, aim) {
    var has = {}, seed = U.pick(X), grp = {}, list = [seed]
    X.forEach(function (c) { has[c.join()] = 1 })
    grp[seed.join()] = 1
    for (var t = 0; list.length < aim && t < 200; t++) {
      var c = U.pick(list), v = U.pick([[0, 1], [1, 0], [0, -1], [-1, 0]]), q = [c[0] + v[0], c[1] + v[1]], k = q.join()
      if (has[k] && !grp[k]) { grp[k] = 1; list.push(q) }
    }
    var part = X.map(function (c) { return grp[c.join()] ? 1 : 0 }), B = X.filter(function (c, i) { return part[i] }), A = X.filter(function (c, i) { return !part[i] })
    return A.length > 1 && B.length > 1 && linked(A) && linked(B) ? { part: part, A: A, B: B } : null
  }

  function genJian(s) {
    var d = s.difficulty, n = d === 'L3' ? 5 : d === 'L2' ? 4 : U.pick([3, 4]), rect = d !== 'L1' && U.rand() < 0.2 ? U.pick(d === 'L2' ? [RECT[1]] : [RECT[0], RECT[2]]) : null, c
    if (rect) { n = rect[2]; c = rectCut(rect) } else c = cutSquare(n, d === 'L1' && U.rand() < 0.5)
    if (!c) return null
    var X = c.X, os = [c], seen = {}, i
    seen[c.part.join('')] = 1; seen[c.part.map(function (x) { return 1 - x }).join('')] = 1
    for (i = 0; i < 120 && os.length < 4; i++) {
      var b = badCut(X, U.pick([c.B.length, c.A.length, Math.round(X.length / 2)])), k = b && b.part.join('')
      if (!b || seen[k] || fits(b.A, b.B, n)) continue
      seen[k] = 1; seen[b.part.map(function (x) { return 1 - x }).join('')] = 1; os.push(b)
    }
    if (os.length < 4) return null
    os = U.shuffled(os)
    var no = CIRC[os.indexOf(c)], z = size(X), g = z[1] > 9 ? 9 : 11, W = z[1] * g + 24, two = W * 4 > 330, sv = ''
    os.forEach(function (o, j) { var x = (two ? j % 2 : j) * W, y = two && j > 1 ? z[0] * g + 12 : 2; sv += '<text x="' + x + '" y="' + (y + 12) + '" font-size="13">' + CIRC[j] + '</text>' + drawCells(X, g, x + 17, y, { part: o.part, grey: 1 }) })
    /* 解析图：左边剪好的，右边拼好的 */
    var S = [], sp = []
    ;(function () { /* 拼好的样子：A 的某种转法放进去，剩下的是 B */
      var bs = {}; turns(c.B).forEach(function (t) { bs[kz(t)] = 1 })
      turns(c.A).some(function (t) {
        var q = size(t)
        for (var r = 0; r + q[0] <= n; r++) for (var e = 0; e + q[1] <= n; e++) {
          var h = {}, rest = []
          t.forEach(function (x) { h[(x[0] + r) + ',' + (x[1] + e)] = 1 })
          sq(n).forEach(function (x) { if (!h[x.join()]) rest.push(x) })
          if (bs[kz(norm(rest))]) { S = sq(n); sp = S.map(function (x) { return h[x.join()] ? 0 : 1 }); return true }
        }
      })
    })()
    var ds = drawCells(X, g, 2, 2, { part: c.part, grey: 1 }) + '<text x="' + (z[1] * g + 16) + '" y="' + (Math.max(z[0], n) * g / 2 + 6) + '" font-size="14" text-anchor="middle">→</text>' + drawCells(S, g, z[1] * g + 30, 2, { part: sp, grey: 1 })
    return mk('jian', {
      theme: rect ? 'rect' : 'bian', stem: '沿着格线剪一刀，把图形分成白、灰两块，拼成一个正方形（可以转、可以翻）。哪一种剪法能拼成？', fig: U.svgBox((two ? 2 : 4) * W, two ? 2 * z[0] * g + 16 : z[0] * g + 4, 'fig-e3', two ? 1.5 : 1.45, sv), ans: no, label: '是', work: '先数格子',
      sol: [
        ['第 1 步', '数一数一共 ' + n * n + ' 格，' + n + ' × ' + n + ' = ' + n * n + '，要拼成每边 ' + n + ' 格的正方形。'],
        ['第 2 步', (rect && rect[1] === rect[4] ? '长方形从正中间剪开，两块上下摞起来，长的变短，矮的变高。' : rect ? '长方形剪成台阶的样子，两块一样大，错开一级挪过去，长的变短，矮的变高。' : '看哪一块挪过去，正好把另一块缺的地方补上，长和宽都变成 ' + n + ' 格。') + '试一试，' + no + ' 可以。'],
        ['第 3 步', '别的剪法，两块怎么转、怎么翻都补不齐。']
      ], dia: U.svgBox((z[1] + n) * g + 34, Math.max(z[0], n) * g + 4, 'fig-e2', 1.2, ds), key: n + ':' + kz(X) + ':' + os.map(function (o) { return o.part.join('') }).join('/')
    })
  }

  /* ---------- 数格子定边长 ---------- */
  function genShu(s) {
    var d = s.difficulty, form = d === 'L1' ? 'tu' : U.pick(['tu', 'chang', 'kuai']), n
    if (form === 'chang') {
      var L = U.pick([[2, 8], [4, 9], [3, 12], [2, 18], [4, 16], [5, 20], [9, 16], [3, 27]]), A = L[0] * L[1]
      n = Math.round(Math.sqrt(A))
      if (d === 'L2' && A > 40) return null
      return mk('shu', {
        theme: form, stem: '一张方格纸，每行 ' + L[1] + ' 格，有 ' + L[0] + ' 行。沿着格线剪开，拼成一个没有空洞的正方形，正方形每边有几格？', ans: n, unit: '格', label: '每边有', suffix: '格。',
        sol: [['想一想', '剪开再拼，格子不多也不少。先数一共几格。'], ['第 1 步', (L[1] > 9 ? add(L[1], L[0]) : L[1] + ' × ' + L[0]) + ' = ' + A + '（格）。'], ['第 2 步', '哪个数自己乘自己是 ' + A + '？' + (n < 10 ? U.koujue(n, n) + '，' + n + ' × ' + n + ' = ' + A : n + ' × ' + n + ' = ' + A) + '，每边 ' + n + ' 格。']], key: 'chang:' + L.join('x')
      })
    }
    if (form === 'kuai') {
      /* 几块一样的小块拼正方形 */
      var p = R(2, 8), q = R(2, 9), a = p * q
      n = Math.round(Math.sqrt(a))
      if (n * n !== a || p === q || a < 9) return null
      return mk('shu', {
        theme: form, stem: '有 ' + q + ' 块一样的纸片，每块都是 ' + p + ' 个小方格连成的。用它们正好拼成一个大正方形，大正方形每边有几格？', ans: n, unit: '格', label: '每边有', suffix: '格。',
        sol: [['第 1 步', '一共有 ' + p + ' × ' + q + ' = ' + a + '（格）。'], ['第 2 步', '自己乘自己是 ' + a + ' 的是 ' + n + '：' + n + ' × ' + n + ' = ' + a + '，每边 ' + n + ' 格。']], key: 'kuai:' + p + ',' + q
      })
    }
    n = d === 'L1' ? R(3, 4) : d === 'L2' ? R(4, 5) : R(5, 6)
    var c = cutSquare(n, false)
    if (!c) return null
    var z = size(c.X)
    return mk('shu', {
      theme: form, stem: '把这个图形沿着格线剪开，拼成一个没有空洞的正方形，正方形每边有几格？', fig: U.svgBox(z[1] * 14 + 4, z[0] * 14 + 4, 'fig-e2', 1.5, drawCells(c.X, 14, 2, 2)), ans: n, unit: '格', label: '每边有', suffix: '格。', work: '一共几格',
      sol: [
        ['想一想', '剪开再拼，格子不多也不少。先数一共几格。'],
        ['第 1 步', '一行一行数：' + rows(c.X).join(' + ') + ' = ' + n * n + '（格）。'],
        ['第 2 步', '自己乘自己是 ' + n * n + ' 的是 ' + n + '：' + n + ' × ' + n + ' = ' + n * n + '，每边 ' + n + ' 格。'],
        ['小心陷阱', '不要看图形最长的一边有几格，要看一共几格。']
      ], key: 'tu:' + kz(norm(c.X))
    })
  }
  function add(x, k) { var r = []; for (var i = 0; i < k; i++) r.push(x); return r.length > 5 ? x + ' × ' + k : r.join(' + ') }
  function rows(X) { var m = []; X.forEach(function (c) { m[c[0]] = (m[c[0]] || 0) + 1 }); return m }

  /* ---------- 分成一样的几块，每块一套字 ---------- */
  var SHAPES = { 3: [[[0, 0], [0, 1], [0, 2]], [[0, 0], [1, 0], [1, 1]]], 4: [[[0, 0], [0, 1], [0, 2], [0, 3]], [[0, 0], [0, 1], [1, 0], [1, 1]], [[0, 0], [1, 0], [2, 0], [2, 1]], [[0, 0], [0, 1], [0, 2], [1, 1]], [[0, 0], [0, 1], [1, 1], [1, 2]]] }
  var CACHE = {}
  /* r × c 用同一种小块铺满的铺法（只用一种形状，可以转、翻），最多 60 种 */
  function tilings(r, c, k) {
    var key = r + 'x' + c + ':' + k
    if (CACHE[key]) return CACHE[key]
    var out = []
    SHAPES[k].forEach(function (sh, si) {
      var ts = turns(sh), got = 0, g = new Array(r * c).fill(-1)
      ;(function go(n) {
        if (got >= 24) return
        var at = g.indexOf(-1)
        if (at < 0) { got++; out.push({ sh: si, g: g.slice() }); return }
        var r0 = Math.floor(at / c), c0 = at % c
        ts.forEach(function (t) {
          var dc = t[0][1], ps = t.map(function (x) { return [r0 + x[0], c0 + x[1] - dc] })
          if (ps.some(function (p) { return p[0] >= r || p[1] < 0 || p[1] >= c || g[p[0] * c + p[1]] >= 0 })) return
          ps.forEach(function (p) { g[p[0] * c + p[1]] = n }); go(n + 1); ps.forEach(function (p) { g[p[0] * c + p[1]] = -1 })
        })
      })(0)
    })
    return CACHE[key] = out
  }
  var TXT = { 3: ['数一数', '爱数学', '红黄蓝', '日月星'], 4: ['学习思考', '春夏秋冬', '东南西北', '琴棋书画'] }
  function genZi(s) {
    var d = s.difficulty, conf = d === 'L1' ? U.pick([[3, 4, 3], [3, 4, 4], [3, 3, 3]]) : d === 'L2' ? U.pick([[4, 4, 4], [3, 6, 3]]) : U.pick([[4, 6, 4], [4, 4, 4], [5, 4, 4]]), r = conf[0], c = conf[1], k = conf[2], T = tilings(r, c, k)
    if (T.length < 4) return null
    var A = U.pick(T), w = U.pick(TXT[k].filter(function (x) { return new Set(x.split('')).size === k })).split(''), m = r * c / k, txt = [], i
    for (i = 0; i < m; i++) { var ws = U.shuffled(w); A.g.forEach(function (x, j) { if (x === i) txt[j] = ws.pop() }) }
    function full(t) { for (var i = 0; i < m; i++) if (new Set(txt.filter(function (x, j) { return t.g[j] === i })).size !== k) return false; return true }
    var bad = U.shuffled(T.filter(function (t) { return t !== A && !full(t) })).slice(0, 3)
    if (bad.length < 3) return null
    var os = U.shuffled([A].concat(bad)), no = CIRC[os.indexOf(A)], cells = [], g = 15, W = c * g + 22, sv = ''
    for (i = 0; i < r * c; i++) cells.push([Math.floor(i / c), i % c])
    os.forEach(function (o, j) { sv += '<text x="' + j * W + '" y="14" font-size="13">' + CIRC[j] + '</text>' + drawCells(cells, g, j * W + 16, 2, { part: o.g, text: txt }) })
    var why = os.map(function (o, j) {
      if (o === A) return ''
      for (var i = 0; i < m; i++) { var z = txt.filter(function (x, q) { return o.g[q] === i }); if (new Set(z).size !== k) return CIRC[j] + ' 有一块是「' + z.join('') + '」' }
    }).filter(Boolean)
    return mk('zi', {
      stem: '把方格纸分成形状、大小都一样的 ' + m + ' 块，每块里都要有「' + w.join('') + '」' + k + ' 个字。哪一种分法对？', fig: U.svgBox(4 * W, r * g + 4, 'fig-e3', c > 5 ? 1.35 : 1.55, sv), ans: no, label: '是', work: '每块几格',
      sol: [
        ['第 1 步', '一共 ' + c + ' × ' + r + ' = ' + r * c + '（格），分成 ' + m + ' 块，每块 ' + r * c + ' ÷ ' + m + ' = ' + k + '（格）。'],
        ['第 2 步', '一块一块读，每块 ' + k + ' 个字都不能重复、不能少。'],
        ['排除', why.join('；') + '，都不对。'],
        ['小窍门', '两个一样的字挨在一起，中间一定要剪开。']
      ], key: r + 'x' + c + ':' + txt.join('') + ':' + os.map(function (o) { return o.g.join('') }).join('/')
    })
  }

  function rectFig() {
    var q = rectCut(RECT[0]), g = 10
    var S = sq(6), sp = S.map(function (x) { return x[1] < 3 * Math.floor(x[0] / 2) ? 0 : 1 })
    return U.svgBox(180, 66, 'fig-e2', 1.2, drawCells(q.X, g, 2, 12, { part: q.part, grey: 1 }) + '<text x="103" y="36" font-size="14" text-anchor="middle">→</text>' + drawCells(S, g, 116, 2, { part: sp, grey: 1 }))
  }

  var TOPIC = {
    id: 'jianpinzf',
    no: '21',
    stage: 'L2A',
    name: '剪拼成正方形',
    lesson: {
      v2: true,
      type: 'method',
      title: '剪拼成正方形 · 方法讲解',
      goal: '先数格子，知道正方形每边几格；会看哪一刀能补齐；会把方格纸分成一样的几块。',
      think: {
        q: '一张每行 8 格、有 2 行的方格纸，剪一刀，能拼成正方形吗？怎么剪？',
        a: '能。一共 16 格，要拼成每边 4 格的。从正中间剪开，变成两块每行 4 格、2 行的，上下摞起来就行。'
      },
      sections: [
        {
          kind: 'hook',
          paras: ['一张长长的纸，每行 9 格，有 4 行。只剪一刀，能拼成一个正方形吗？', '先别急着剪。拼好的正方形有多大？一共 36 格，每边就是 6 格。长边 9 要变短，短边 4 要变长！'],
          figHTML: U.svgBox(94, 44, 'fig-e2', 1.2, drawCells(rectCut(RECT[0]).X, 10, 2, 2))
        },
        {
          kind: 'move',
          name: '先数格子，定边长',
          tip: '剪开再拼，格子一个不多、一个不少。',
          steps: ['数一数一共几格，行列整齐就用乘法。', '想口诀：几乘几正好是这个数？', '这个「几」就是正方形的边长。'],
          pitfall: '别看原来的图形有多长，拼好以后长短都变了。',
          variants: ['shu']
        },
        {
          kind: 'move',
          name: '剪一刀，挪过去补缺口',
          tip: '多出来的地方，正好补上缺的地方。',
          steps: ['比一比：哪边比边长长？哪边比边长短？', '长的那边要剪掉几格，挪到短的那边去。', '长方形常常剪成台阶，每级一样大，错开一级就拼好了。'],
          pitfall: '两块合起来格数够，不一定拼得成，还要看缺口的样子对不对得上。',
          figHTML: rectFig(),
          variants: ['jian']
        },
        {
          kind: 'move',
          name: '先算每块几格，再看字',
          tip: '分得一样大，还要每块都有一整套字。',
          steps: ['总格数 ÷ 块数，算出每块几格。', '找挨在一起的两个一样的字，中间一定要剪开。', '一块一块读，字不能重复，也不能少。'],
          pitfall: '形状一样了还不够，每一块都要检查，别只看第一块。',
          variants: ['zi']
        },
        {
          kind: 'pick',
          rows: [
            ['问拼成的正方形每边几格', '先数格子，定边长', ['shu']],
            ['问怎么剪能拼成正方形', '剪一刀，挪过去补缺口', ['jian']],
            ['分成一样的几块，每块有几个字', '先算每块几格，再看字', ['zi']]
          ]
        },
        { kind: 'chant', chant: '剪拼先把格子数，几乘几来是边长；多的剪下补缺口，分块每块字一样。' }
      ]
    },
    variants: [
      { id: 'shu', setting: 'vJzfShu', label: '每边几格', idea: '剪开再拼格子数不变，先算一共几格，再想哪个数自己乘自己正好是它。', lessonOk: function (q) { return q.theme !== 'kuai' }, gen: U.retry(genShu) },
      { id: 'jian', setting: 'vJzfJian', label: '哪种剪法能拼成', idea: '先算正方形每边几格，再看哪一块挪过去，能正好补上另一块缺的地方。', gen: U.retry(genJian) },
      { id: 'zi', setting: 'vJzfZi', label: '每块一套字', idea: '总格数除以块数算出每块几格，再一块一块读，每块的字都不能重复、不能少。', gen: U.retry(genZi) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '剪拼成正方形练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  TOPIC._test = { drawCells: drawCells, norm: norm, turns: turns }
  root.SumSum.aoshu.topics.jianpinzf = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
