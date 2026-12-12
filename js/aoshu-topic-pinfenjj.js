/**
 * 知识点「图形的拼和分（进阶）」（L1 进阶，对照学而思大白本一年级第 10 讲 图形剪切与分割；拆题笔记 docs/dabaiben-1/10-图形剪切与分割.md）。
 *
 * 普通课「图形的拼和分」（pinfen）讲了：拼正方形先数格子再摆、分成一样的几块先算每块几格从角上圈、每块一个 ★。
 * 这一课只讲它没讲的。method，四招：
 *   第一招 每块的和一样：格子里有数，每块一个字母，每块的数加起来一样 —— 先凑出每块的和，再圈（hefen）。
 *   第二招 格子不够分，切成小格：5 格分 4 块分不匀 —— 每格切成 4 个小格，再算每块几小格（xiaoge）。
 *   第三招 用最小的那块量：图里没有格子，大小三角形拼在一起 —— 大的切成和阴影一样的小三角形，数一共几个（sanjiao）。
 *   第四招 最多剪几个：从一张纸上剪长方形 —— 先按格子数最多几个，再摆一摆，横竖混着放（jianchang）。
 *
 * 方格图形的工具（norm、syms、canon、tileCount、piecesSVG…）借普通课 pinfen 的 _test（pinfen 先载入）。
 * 答案全部用程序算：
 *   hefen：枚举所有「形状一样、每块一个字母、和一样」的分法，正好一种才出；只看字母和形状的分法要不止一种（和真的用上了）。
 *   xiaoge：选项一个一个用回溯铺满切小格以后的图，正好一个能铺满。
 *   sanjiao：按面积算（小三角形是 1 格的一半），每块写出等于几个阴影。
 *   jianchang：回溯求真正最多能放几个，要等于「按格子数最多几个」才出；提高、挑战要横竖混着放才放得满。
 * key 带全部参数，tools/check-aoshu-gen.js 的 checkPinfenjj 另写一套从 key 重算。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util

  function f2(x) { return Math.round(x * 100) / 100 }
  function P() { return root.SumSum.aoshu.topics.pinfen._test.POLY }
  function PSVG() { return root.SumSum.aoshu.topics.pinfen._test.piecesSVG }
  function retry(f, n) {
    return function (s) {
      for (var i = 0; i < (n || 60); i++) { var x = f(s); if (x) return x }
      return null
    }
  }
  function svgOpen(w, h, cls, k, style) {
    return '<svg' + (cls ? ' class="' + cls + '"' : '') + (style ? ' style="' + style + '"' : '') + ' viewBox="0 0 ' + f2(w) + ' ' + f2(h) + '" width="' + f2(w * (k || 2.4)) + '" height="' + f2(h * (k || 2.4)) + '">'
  }
  function txt(x, y, s, size, extra) {
    return '<text x="' + f2(x) + '" y="' + f2(y) + '" font-size="' + (size || 10) + '" text-anchor="middle"' + (extra || '') + '>' + s + '</text>'
  }
  function addUp(a) { return a.join(' + ') }
  function rep(n, k) { var a = []; for (var i = 0; i < k; i++) a.push(n); return a }
  var CIRC = ['①', '②', '③', '④']
  var LET = ['A', 'B', 'C', 'D']
  var CN = ['零', '一', '两', '三', '四', '五', '六']

  function ck(p) { return p[0] + ',' + p[1] }
  /* 快的「同一个形状」代表键（转一转、翻一翻算一样），只在本文件里比较用，和 pinfen 的 canon 不通用 */
  var TR = [[1, 0, 0, 1], [0, 1, -1, 0], [-1, 0, 0, -1], [0, -1, 1, 0], [1, 0, 0, -1], [0, 1, 1, 0], [-1, 0, 0, 1], [0, -1, -1, 0]]
  function fcanon(cells) {
    var best = null
    for (var t = 0; t < 8; t++) {
      var m = TR[t], r0 = Infinity, c0 = Infinity, a = new Array(cells.length)
      for (var i = 0; i < cells.length; i++) {
        var r = m[0] * cells[i][0] + m[1] * cells[i][1], c = m[2] * cells[i][0] + m[3] * cells[i][1]
        a[i] = [r, c]
        if (r < r0) r0 = r
        if (c < c0) c0 = c
      }
      var v = a.map(function (q) { return (q[0] - r0) * 64 + (q[1] - c0) }).sort(function (x, y) { return x - y }).join('.')
      if (best === null || v < best) best = v
    }
    return best
  }
  function keyOf(cells) { return cells.map(ck).sort().join(';') }

  /*
   * 格子用编号、格子组用位掩码（最多 30 格）：枚举连成一片的格子组要快，单出一种题型 10 道也不卡。
   * board(cells) → { idx, nbr }，nbr[i] 是第 i 格四周格子的掩码。
   */
  function board(cells) {
    var idx = {}
    cells.forEach(function (p, i) { idx[ck(p)] = i })
    var nbr = cells.map(function (p) {
      var m = 0
      ;[[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var j = idx[(p[0] + d[0]) + ',' + (p[1] + d[1])]
        if (j != null) m |= 1 << j
      })
      return m
    })
    return { idx: idx, nbr: nbr, n: cells.length }
  }
  function bitsOf(mask, n) { var o = []; for (var i = 0; i < n; i++) if (mask & (1 << i)) o.push(i); return o }
  /* free 里和 seed 连着、正好 m 格的所有格子组（掩码） */
  function connMasks(B, seed, free, m) {
    var out = [], seen = new Set()
    function go(mask, size) {
      if (seen.has(mask)) return
      seen.add(mask)
      if (size === m) { out.push(mask); return }
      var near = 0
      for (var i = 0; i < B.n; i++) if (mask & (1 << i)) near |= B.nbr[i]
      near &= free & ~mask
      for (var j = 0; j < B.n; j++) if (near & (1 << j)) go(mask | (1 << j), size + 1)
    }
    go(1 << seed, 1)
    return out
  }
  /* 兼容：在 allowed（{ 'r,c': 1 }）里和 seed 连着的 m 格（格子列表） */
  function connSubsets(seed, allowed, m) {
    var cells = Object.keys(allowed).filter(function (k) { return allowed[k] }).map(function (k) { return k.split(',').map(Number) })
    if (!allowed[ck(seed)]) cells.push(seed)
    var B = board(cells)
    return connMasks(B, B.idx[ck(seed)], (1 << cells.length) - 1, m).map(function (mk) { return bitsOf(mk, cells.length).map(function (i) { return cells[i] }) })
  }

  /*
   * 把 cells 分成 k 块、每块 m 格、形状都一样（转一转翻一翻算一样）的分法，
   * accept(块) 不通过的不要；数到 limit 为止。返回 owner 数组的列表（第几块按从上到下、从左到右先碰到的顺序）。
   */
  function partitions(cells, k, m, accept, limit) {
    var PL = P()
    var order = cells.map(function (p, i) { return i }).sort(function (a, b) { return cells[a][0] - cells[b][0] || cells[a][1] - cells[b][1] })
    var B = board(cells)
    var out = [], canonOf = new Map(), okOf = new Map()
    limit = limit || 2
    var full = cells.length >= 31 ? -1 : (1 << cells.length) - 1
    function canonM(mk) {
      if (!canonOf.has(mk)) canonOf.set(mk, fcanon(bitsOf(mk, B.n).map(function (i) { return cells[i] })))
      return canonOf.get(mk)
    }
    function okM(mk) {
      if (!accept) return true
      if (!okOf.has(mk)) okOf.set(mk, !!accept(bitsOf(mk, B.n).map(function (i) { return cells[i] })))
      return okOf.get(mk)
    }
    var blocks = []
    function go(free, shape) {
      if (out.length >= limit) return
      if (!free) {
        if (blocks.length === k) {
          var owner = cells.map(function () { return -1 })
          blocks.forEach(function (mk, n) { bitsOf(mk, B.n).forEach(function (i) { owner[i] = n }) })
          out.push(owner)
        }
        return
      }
      if (blocks.length >= k) return
      var e = -1
      for (var t = 0; t < order.length; t++) if (free & (1 << order[t])) { e = order[t]; break }
      var subs = connMasks(B, e, free, m)
      for (var j = 0; j < subs.length && out.length < limit; j++) {
        var mk = subs[j]
        if (!okM(mk)) continue
        var c = canonM(mk)
        if (shape && c !== shape) continue
        blocks.push(mk)
        go(free & ~mk, shape || c)
        blocks.pop()
      }
    }
    go(full, null)
    return out
  }

  /* ================= ① 每块的和一样（hefen） ================= */
  var HS = 12
  /* 带数、带字母的方格图；owner 有就画分块粗线 */
  function heSVG(cells, owner, labels, cls, k, style) {
    var PL = P(), bb = PL.bbox(cells)
    var W = bb.w * HS + 4, H = bb.h * HS + 4
    var body = PSVG()(cells, owner, 2, 2, HS, null)
    cells.forEach(function (p) {
      var v = labels[ck(p)]
      if (v == null) return
      var isL = typeof v === 'string'
      body += txt(2 + p[1] * HS + HS / 2, 2 + p[0] * HS + HS * 0.72, v, isL ? 7.6 : (String(v).length > 1 ? 6.6 : 7.6), isL ? ' font-weight="bold"' : '')
    })
    return svgOpen(W, H, cls == null ? 'fig-pfj' : cls, k || 2.4, style) + body + '</svg>'
  }
  /* 用 k 块 P 随手拼一个图形（每块挨着前面的，随机试位置，不枚举全部摆法） */
  function quickBuild(Pc, k) {
    var PL = P(), os = PL.syms(Pc)
    var cells = U.pick(os).map(function (p) { return p.slice() }), owner = cells.map(function () { return 0 })
    var set = {}
    cells.forEach(function (p) { set[ck(p)] = 1 })
    for (var i = 1; i < k; i++) {
      var fr = PL.frontier(cells), placed = null
      for (var t = 0; t < 40 && !placed; t++) {
        var o = U.pick(os), a = U.pick(o), f = U.pick(fr)
        var pl = o.map(function (p) { return [p[0] - a[0] + f[0], p[1] - a[1] + f[1]] })
        if (pl.every(function (p) { return !set[ck(p)] })) placed = pl
      }
      if (!placed) return null
      placed.forEach(function (p) { cells.push(p); owner.push(i); set[ck(p)] = 1 })
    }
    var r0 = Infinity, c0 = Infinity
    cells.forEach(function (p) { r0 = Math.min(r0, p[0]); c0 = Math.min(c0, p[1]) })
    return { cells: cells.map(function (p) { return [p[0] - r0, p[1] - c0] }), owner: owner }
  }
  /* 把 total 拆成 n 个 lo～hi 的数 */
  function randSplitSum(total, n, lo, hi) {
    for (var t = 0; t < 60; t++) {
      var a = [], left = total
      for (var i = 0; i < n - 1; i++) {
        var rest = n - 1 - i
        var mn = Math.max(lo, left - rest * hi), mx = Math.min(hi, left - rest * lo)
        if (mn > mx) break
        var v = U.randInt(mn, mx)
        a.push(v); left -= v
      }
      if (a.length === n - 1 && left >= lo && left <= hi) { a.push(left); return U.shuffled(a) }
    }
    return null
  }
  function heLevel(d) {
    if (d === 'L1') return { k: 2, m: 4, sum: [9, 15] }
    if (d === 'L2') return { k: 3, m: U.pick([4, 4, 5]), sum: [10, 18] }
    return { k: U.pick([3, 4]), m: 5, sum: [14, 22] }
  }
  function genHefen(s) {
    var PL = P()
    var d = s.difficulty || 'L1'
    var L = heLevel(d)
    if (d === 'L3' && L.k === 4) L.m = 4
    var k = L.k, m = L.m
    var shapeP = PL.randPoly(m, 3, 3)
    if (!shapeP) return null
    var B = quickBuild(shapeP, k)
    if (!B) return null
    var bb = PL.bbox(B.cells)
    if (bb.h > 5 || bb.w > 6 || bb.h < 2) return null
    var cells = B.cells
    var S = U.randInt(L.sum[0], L.sum[1])
    var labels = {}
    var letters = U.shuffled(LET.slice(0, k))
    for (var i = 0; i < k; i++) {
      var mine = cells.filter(function (_, j) { return B.owner[j] === i })
      var lc = U.pick(mine)
      labels[ck(lc)] = letters[i]
      var nums = randSplitSum(S, m - 1, 1, 9)
      if (!nums) return null
      var t = 0
      mine.forEach(function (p) { if (p !== lc) labels[ck(p)] = nums[t++] })
    }
    function oneLetter(Sc) { return Sc.filter(function (p) { return typeof labels[ck(p)] === 'string' }).length === 1 }
    function sumOf(Sc) { return Sc.reduce(function (a, p) { var v = labels[ck(p)]; return a + (typeof v === 'number' ? v : 0) }, 0) }
    var full = partitions(cells, k, m, function (Sc) { return oneLetter(Sc) && sumOf(Sc) === S }, 2)
    if (full.length !== 1) return null
    var loose = partitions(cells, k, m, oneLetter, 2)
    if (loose.length < 2) return null // 不看和也只有一种分法：和没用上
    var owner = full[0]
    /* 问哪个字母那一块里最大的数 */
    var askL = U.pick(letters)
    var askBlock = -1
    cells.forEach(function (p, j) { if (labels[ck(p)] === askL) askBlock = owner[j] })
    var blockNums = cells.filter(function (_, j) { return owner[j] === askBlock }).map(function (p) { return labels[ck(p)] }).filter(function (v) { return typeof v === 'number' })
    var ans = Math.max.apply(null, blockNums)
    /* 最大的数在那一块里只出现一次，避免「最大」说不清 */
    if (blockNums.filter(function (v) { return v === ans }).length > 1) return null
    var allNums = cells.map(function (p) { return labels[ck(p)] }).filter(function (v) { return typeof v === 'number' })
    var total = allNums.reduce(function (a, b) { return a + b }, 0)
    /* 解析：每块写出来 */
    var blocks = []
    for (var b = 0; b < k; b++) {
      var bc = cells.filter(function (_, j) { return owner[j] === b })
      var lt = '', ns = []
      bc.forEach(function (p) { var v = labels[ck(p)]; if (typeof v === 'string') lt = v; else ns.push(v) })
      blocks.push({ lt: lt, ns: ns })
    }
    blocks.sort(function (x, y) { return x.lt < y.lt ? -1 : 1 })
    var stem = '把下面的图分成形状、大小都一样的 ' + k + ' 块，每块有一个字母，每块里的数加起来一样大。和 ' + askL + ' 在同一块的数里，最大的是几？'
    var sol = [
      { tag: '想一想', text: '一共 ' + cells.length + ' 格，分 ' + k + ' 块，每块 ' + m + ' 格（一个字母、' + (m - 1) + ' 个数）。所有的数加起来是 ' + total + '，' + k + ' 块一样大：' + addUp(rep(S, k)) + ' = ' + total + '，每块的和是 ' + S + '。' },
      { tag: '圈一圈', text: '从角上开始，一块圈 ' + m + ' 格、凑 ' + S + '：' + blocks.map(function (x) { return x.lt + ' 块 ' + addUp(x.ns) + ' = ' + S }).join('；') + ' ✓' },
      { tag: '小心', text: '只看字母和形状，能分的不止一种；要和也对上才行。' },
      { tag: '答', text: '和 ' + askL + ' 同一块的数是 ' + blockNums.join('、') + '，最大的是 ' + ans + '。' }
    ]
    return {
      topic: 'pinfenjj',
      variant: 'hefen',
      stem: stem,
      stemHTML: stem + '<div>' + heSVG(cells, null, labels) + '</div>',
      diagramHTML: '<div class="sol-diagram">' + heSVG(cells, owner, labels, '', 2.4, 'max-height:16mm;width:auto') + '</div>',
      answer: ans,
      unit: '',
      ansLabel: '答：最大的是',
      ansSuffix: '。',
      workLabel: '算一算',
      solution: sol,
      key: 'hefen:' + d + ':' + k + ':' + m + ':' + S + ':' + cells.map(function (p) { return ck(p) + '=' + labels[ck(p)] }).join(';') + ':' + askL
    }
  }

  /* ================= ② 切成小格（xiaoge） ================= */
  var XS = 12
  function refine(cells) {
    var out = []
    cells.forEach(function (p) {
      for (var a = 0; a < 2; a++) for (var b = 0; b < 2; b++) out.push([p[0] * 2 + a, p[1] * 2 + b])
    })
    return out
  }
  /* 能把切小格以后的图分成 k 块一样的、每块 m 小格的所有形状（canon） */
  var XG_CACHE = {}, XG_TILE = {}
  function xgShapes(cells, k) {
    var PL = P()
    var ck0 = PL.canon(cells) + '/' + k
    if (XG_CACHE[ck0]) return XG_CACHE[ck0].map(function (c) { return xgMap(cells, c) })
    var R = refine(cells), m = R.length / k
    var B = board(R)
    var first = 0
    R.forEach(function (p, i) { if (p[0] < R[first][0] || (p[0] === R[first][0] && p[1] < R[first][1])) first = i })
    var seen = {}, ok = []
    connMasks(B, first, (1 << R.length) - 1, m).forEach(function (mk) {
      var c = PL.canon(bitsOf(mk, R.length).map(function (i) { return R[i] }))
      if (seen[c]) return
      seen[c] = 1
      if (PL.tileCount(R, rep(PL.unkey(c), k), 1) > 0) ok.push(c)
    })
    XG_CACHE[ck0] = ok
    return ok
  }
  /* 形状的代表键和原图怎么摆无关，缓存直接用 */
  function xgMap(cells, c) { return c }
  /* 用 k 块 o 能不能铺满切小格以后的 cells（缓存） */
  function xgTiles(cells, o, k) {
    var PL = P()
    var key = PL.pkey(cells) + '/' + PL.canon(o) + '/' + k
    if (!(key in XG_TILE)) XG_TILE[key] = PL.tileCount(refine(cells), rep(o, k), 1) > 0
    return XG_TILE[key]
  }
  /* 原图（大格，可选画切小格的虚线）+ 下面一排选项（小格大小） */
  function xgSVG(cells, opts, dashed, cls, k, style) {
    var PL = P(), bb = PL.bbox(cells)
    var W = bb.w * XS + 4, H = bb.h * XS + 4
    var body = PL.polySVG(cells, 2, 2, XS)
    if (dashed) {
      var dd = []
      cells.forEach(function (p) {
        var X = 2 + p[1] * XS, Y = 2 + p[0] * XS
        dd.push('M' + f2(X + XS / 2) + ' ' + f2(Y) + 'v' + XS + 'M' + f2(X) + ' ' + f2(Y + XS / 2) + 'h' + XS)
      })
      body += '<path d="' + dd.join('') + '" stroke="#000" stroke-width="0.5" stroke-dasharray="1.5 1.2" fill="none"/>'
    }
    if (opts) {
      var s2 = XS / 2, ox = 4, oh = 0
      opts.forEach(function (o) { oh = Math.max(oh, PL.bbox(o).h * s2) })
      var y0 = H + 6
      body += '<text x="2" y="' + f2(y0) + '" font-size="7">每块是（一小格是大格的四分之一）：</text>'
      y0 += 5
      opts.forEach(function (o, i) {
        var b = PL.bbox(o)
        body += PL.polySVG(PL.norm(o), ox, y0 + (oh - b.h * s2) / 2, s2)
        body += txt(ox + b.w * s2 / 2, y0 + oh + 9, CIRC[i], 8)
        ox += Math.max(b.w * s2, 14) + 12
      })
      W = Math.max(W, ox, 4 + 19 * 7)
      H = y0 + oh + 12
    }
    return svgOpen(W, H, cls == null ? 'fig-pfj' : cls, k || 2.4, style) + body + '</svg>'
  }
  function xgLevel(d) {
    if (d === 'L1') return { n: U.pick([3, 5]), k: 4 }
    if (d === 'L2') return { n: 5, k: 4 }
    return { n: U.pick([5, 7]), k: 4 }
  }
  function genXiaoge(s) {
    var PL = P()
    var d = s.difficulty || 'L1'
    var L = xgLevel(d)
    var n = L.n, k = L.k
    var cells = PL.randPoly(n, 3, 3)
    if (!cells) return null
    var R = refine(cells), m = R.length / k
    var good = xgShapes(cells, k)
    if (!good.length) return null
    var right = PL.unkey(U.pick(good))
    var seen = {}
    good.forEach(function (c) { seen[c] = 1 })
    /* 错的选项：入门两个小格数不对、一个对；提高一个不对；挑战都对但铺不满 */
    var kinds = d === 'L1' ? ['same', 'wrongN', 'wrongN'] : d === 'L2' ? ['same', 'same', 'wrongN'] : ['same', 'same', 'same']
    var cand = []
    for (var i = 0; i < kinds.length; i++) {
      var got = null
      for (var t = 0; t < 90 && !got; t++) {
        var size = m
        if (d === 'L1' && kinds[i] === 'same' && t >= 60) kinds[i] = 'wrongN' // 一样大的都能铺满（三格的只有两种），换成格数不对的
        if (kinds[i] === 'wrongN') size = U.pick([m - 1, m + 1, n].filter(function (x) { return x >= 2 && x !== m }))
        var o = PL.randPoly(size, size > 6 ? 4 : 3, size > 6 ? 4 : 3)
        if (!o) continue
        var c = PL.canon(o)
        if (seen[c]) continue
        if (size === m && xgTiles(cells, o, k)) continue
        got = o
        seen[c] = 1
      }
      if (!got) return null
      cand.push(got)
    }
    var opts = U.shuffled([right].concat(cand)).map(function (o) { return d === 'L1' ? PL.norm(o) : U.pick(PL.syms(o)) })
    var ans = 0
    opts.forEach(function (o, i) { if (PL.canon(o) === PL.canon(right)) ans = i + 1 })
    /* 解析图：切小格后的分法 */
    var til = root.SumSum.aoshu.topics.pinfen._test
    var tiling = null
    for (var tt = 0; tt < 8 && !tiling; tt++) tiling = randTilingR(R, right, k)
    if (!tiling) return null
    var wrong = [], same = []
    opts.forEach(function (o, i) { if (i + 1 !== ans) (o.length === m ? same : wrong).push(CIRC[i]) })
    var addN = addUp(rep(4, n))
    var stem = '把下面的图形分成形状、大小都一样的 ' + k + ' 块（可以不沿着格子线分）。每块是哪个形状？'
    var sol = [
      { tag: '想一想', text: n + ' 格分 ' + k + ' 块分不匀。每格切成 4 个小格：' + addN + ' = ' + R.length + ' 小格，' + addUp(rep(m, k)) + ' = ' + R.length + '，每块 ' + m + ' 小格。' + (wrong.length ? wrong.join('、') + ' 小格数不对，先划掉。' : '') },
      { tag: '分一分', text: '在切好的小格上，从角上开始圈：用 ' + CIRC[ans - 1] + ' 号的形状正好分完 ✓' },
      same.length ? { tag: '验一验', text: same.join('、') + ' 也是 ' + m + ' 小格，可怎么摆都分不完。' } : null,
      { tag: '答', text: '选 ' + CIRC[ans - 1] + ' 号。' }
    ].filter(Boolean)
    var bb = PL.bbox(R)
    var diag = svgOpen(bb.w * XS / 2 + 4, bb.h * XS / 2 + 4, '', 2.4, 'max-height:14mm;width:auto') + PSVG()(tiling.cells, tiling.owner, 2, 2, XS / 2) + '</svg>'
    return {
      topic: 'pinfenjj',
      variant: 'xiaoge',
      stem: stem,
      stemHTML: stem + '<div>' + xgSVG(cells, opts, false) + '</div>',
      diagramHTML: '<div class="sol-diagram">' + diag + '</div>',
      answer: ans,
      unit: '',
      ansLabel: '答：选',
      ansSuffix: '号。',
      workLabel: '算一算',
      solution: sol,
      key: 'xiaoge:' + d + ':' + k + ':' + PL.pkey(cells) + ':' + opts.map(PL.pkey).join('|')
    }
  }
  /* 用 k 块 piece 随机铺满 target：{ cells, owner } */
  function randTilingR(target, piece, k) {
    var PL = P()
    var idx = {}, owner = target.map(function () { return -1 })
    target.forEach(function (p, i) { idx[ck(p)] = i })
    var order = target.map(function (p, i) { return i }).sort(function (a, b) { return target[a][0] - target[b][0] || target[a][1] - target[b][1] })
    var os = U.shuffled(PL.syms(piece))
    function go(n) {
      var e = -1
      for (var t = 0; t < order.length; t++) if (owner[order[t]] < 0) { e = order[t]; break }
      if (e < 0) return n === k
      if (n >= k) return false
      for (var j = 0; j < os.length; j++) {
        var o = os[j], dr = target[e][0] - o[0][0], dc = target[e][1] - o[0][1]
        var ids = o.map(function (p) { return idx[(p[0] + dr) + ',' + (p[1] + dc)] })
        if (ids.some(function (x) { return x == null || owner[x] >= 0 })) continue
        ids.forEach(function (x) { owner[x] = n })
        if (go(n + 1)) return true
        ids.forEach(function (x) { owner[x] = -1 })
      }
      return false
    }
    return go(0) ? { cells: target.map(function (p) { return p.slice() }), owner: owner } : null
  }

  /* ================= ③ 用最小的那块量（sanjiao） ================= */
  /*
   * 块：{ t: 'tri', p: [直角顶点, B, C] } 等腰直角三角形；{ t: 'sq', p: [4 个顶点顺序] } 正方形。坐标是整数，1 = 阴影小三角形的直角边。
   * 一块等于几个阴影 = 面积 × 2。
   */
  function area(pts) {
    var a = 0
    for (var i = 0; i < pts.length; i++) { var p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1] }
    return Math.abs(a) / 2
  }
  function units(pc) { return Math.round(area(pc.p) * 2) }
  function mid(a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }
  function isInt(p) { return p.every(function (v) { return v === Math.round(v) }) }
  function splits(pc) {
    var o = [], p = pc.p
    if (pc.t === 'tri') {
      var A = p[0], B = p[1], C = p[2], M = mid(B, C), mAB = mid(A, B), mAC = mid(A, C)
      o.push([{ t: 'tri', p: [M, A, B] }, { t: 'tri', p: [M, A, C] }])
      o.push([{ t: 'tri', p: [A, mAB, mAC] }, { t: 'tri', p: [mAB, B, M] }, { t: 'tri', p: [mAC, M, C] }, { t: 'tri', p: [M, mAB, mAC] }])
      o.push([{ t: 'sq', p: [A, mAB, M, mAC] }, { t: 'tri', p: [mAB, B, M] }, { t: 'tri', p: [mAC, M, C] }])
    } else {
      var a = p[0], b = p[1], c = p[2], dd = p[3], O = mid(a, c)
      o.push([{ t: 'tri', p: [b, a, c] }, { t: 'tri', p: [dd, a, c] }])
      o.push([{ t: 'tri', p: [a, b, dd] }, { t: 'tri', p: [c, b, dd] }])
      o.push([{ t: 'tri', p: [O, a, b] }, { t: 'tri', p: [O, b, c] }, { t: 'tri', p: [O, c, dd] }, { t: 'tri', p: [O, dd, a] }])
      var m1 = mid(a, b), m2 = mid(b, c), m3 = mid(c, dd), m4 = mid(dd, a)
      o.push([{ t: 'sq', p: [a, m1, O, m4] }, { t: 'sq', p: [m1, b, m2, O] }, { t: 'sq', p: [O, m2, c, m3] }, { t: 'sq', p: [m4, O, m3, dd] }])
    }
    /* 顶点都在格点上、每块至少一个阴影大 */
    return o.filter(function (ch) { return ch.every(function (x) { return x.p.every(isInt) && units(x) >= 1 }) })
  }
  function sjLevel(d) {
    if (d === 'L1') return { roots: [{ t: 'sq', s: 2 }, { t: 'row', w: 2 }], add: [2, 3] }
    if (d === 'L2') return { roots: [{ t: 'tri', s: 4 }, { t: 'row', w: 2 }, { t: 'row', w: 3 }], add: [3, 4] }
    return { roots: [{ t: 'sq', s: 4 }, { t: 'row', w: 3 }, { t: 'ell' }], add: [4, 5] }
  }
  function sq2(x, y) { return { t: 'sq', p: [[x, y], [x + 2, y], [x + 2, y + 2], [x, y + 2]] } }
  function rootPieces(r) {
    var s = r.s
    if (r.t === 'sq') return [{ t: 'sq', p: [[0, 0], [s, 0], [s, s], [0, s]] }]
    if (r.t === 'tri') return [{ t: 'tri', p: [[0, s], [0, 0], [s, s]] }]
    /* 一排 w 个边长 2 的正方形；ell：三个正方形拐个弯 */
    if (r.t === 'row') { var o = []; for (var i = 0; i < r.w; i++) o.push(sq2(i * 2, 0)); return o }
    return [sq2(0, 0), sq2(0, 2), sq2(2, 2)]
  }
  function pcKey(pc) { return pc.t + '(' + pc.p.map(function (q) { return q.join(',') }).join(' ') + ')' }
  function genSanjiao(s) {
    var d = s.difficulty || 'L1'
    var L = sjLevel(d)
    var r = U.pick(L.roots)
    var pcs = rootPieces(r)
    var target = pcs.length + U.randInt(L.add[0], L.add[1])
    L.n = [target, target + 1]
    for (var t = 0; t < 30 && (pcs.length < target || !pcs.some(function (pc) { return units(pc) === 1 })); t++) {
      var cand = pcs.map(function (pc, i) { return i }).filter(function (i) { return splits(pcs[i]).length })
      if (!cand.length) break
      /* 大的先切 */
      cand.sort(function (a, b) { return units(pcs[b]) - units(pcs[a]) })
      var i = U.rand() < 0.65 ? cand[0] : U.pick(cand)
      var opts = splits(pcs[i])
      var ch = U.pick(opts)
      if (pcs.length - 1 + ch.length > L.n[1]) continue
      pcs.splice.apply(pcs, [i, 1].concat(ch))
    }
    if (pcs.length < L.n[0]) return null
    var tiny = pcs.filter(function (pc) { return pc.t === 'tri' && units(pc) === 1 })
    if (!tiny.length) return null
    /* 至少一块比阴影大，且大的块不能都一样大 */
    var us = pcs.map(units)
    var kinds = {}
    us.forEach(function (u) { kinds[u] = 1 })
    if (Object.keys(kinds).length < (d === 'L1' ? 2 : 3)) return null
    var total = us.reduce(function (a, b) { return a + b }, 0)
    var shade = pcs.indexOf(U.pick(tiny))
    /* 整体转一转、翻一翻 */
    var W = Math.max.apply(null, [].concat.apply([], pcs.map(function (pc) { return pc.p.map(function (q) { return q[0] }) })))
    var H = Math.max.apply(null, [].concat.apply([], pcs.map(function (pc) { return pc.p.map(function (q) { return q[1] }) })))
    var rot = U.randInt(0, 3), flip = U.rand() < 0.5
    pcs = pcs.map(function (pc) {
      return { t: pc.t, p: pc.p.map(function (q) {
        var x = q[0], y = q[1], w = W, h = H
        if (flip) x = w - x
        for (var i = 0; i < rot; i++) { var nx = h - y, ny = x; x = nx; y = ny; var tw = w; w = h; h = tw }
        return [x, y]
      }) }
    })
    var stem = '下面的图形是由几块拼成的。如果只用阴影那样的小三角形来拼这个图形，至少要几个？'
    var groups = {}, gorder = []
    pcs.forEach(function (pc, i) {
      if (i === shade) return
      var g = (pc.t === 'sq' ? '正方形' : '三角形') + '|' + units(pc)
      if (!groups[g]) { groups[g] = 0; gorder.push(g) }
      groups[g]++
    })
    gorder.sort(function (a, b) { return +b.split('|')[1] - +a.split('|')[1] })
    var CNN = ['', '一', '两', '三', '四', '五', '六']
    var measured = gorder.map(function (g) {
      var nm = g.split('|')[0], u = g.split('|')[1], c = groups[g]
      return c > 1 ? CNN[c] + '块' + nm + '，每块 = ' + u + ' 个' : '一块' + nm + ' = ' + u + ' 个'
    })
    var big = pcs.filter(function (pc, i) { return i !== shade }).map(units).sort(function (a, b) { return b - a })
    var sol = [
      { tag: '想一想', text: '用阴影小三角形当尺子：每一块切成和它一样大的小三角形。正方形沿对角线切开是 2 个；大三角形从中间切开，一块变两块，再接着切。' },
      { tag: '量一量', text: measured.join('；') + '；阴影 1 个。' },
      { tag: '算一算', text: addUp([1].concat(big)) + ' = ' + total + '（个）' },
      { tag: '答', text: '至少要 ' + total + ' 个。' }
    ]
    return {
      topic: 'pinfenjj',
      variant: 'sanjiao',
      stem: stem,
      stemHTML: stem + '<div>' + sjSVG(pcs, shade, false) + '</div>',
      diagramHTML: '<div class="sol-diagram">' + sjSVG(pcs, shade, true, '', 'max-height:16mm;width:auto') + '</div>',
      answer: total,
      unit: '个',
      ansLabel: '答：至少要',
      ansSuffix: '个。',
      workLabel: '算一算',
      solution: sol,
      key: 'sanjiao:' + d + ':' + shade + ':' + pcs.map(pcKey).join('|')
    }
  }
  /* 画拼图：nums 为真时每块写上等于几个阴影 */
  function sjSVG(pcs, shade, nums, cls, style, unit) {
    unit = unit || 14
    var xs = [], ys = []
    pcs.forEach(function (pc) { pc.p.forEach(function (q) { xs.push(q[0]); ys.push(q[1]) }) })
    var x0 = Math.min.apply(null, xs), y0 = Math.min.apply(null, ys)
    var W = (Math.max.apply(null, xs) - x0) * unit + 6, H = (Math.max.apply(null, ys) - y0) * unit + 6
    var body = ''
    function X(q) { return f2(3 + (q[0] - x0) * unit) + ' ' + f2(3 + (q[1] - y0) * unit) }
    pcs.forEach(function (pc, i) {
      body += '<path d="M' + pc.p.map(X).join('L') + 'Z" fill="' + (i === shade ? '#b5b5b5' : '#fff') + '" stroke="#000" stroke-width="1.3" stroke-linejoin="round"/>'
    })
    if (nums) pcs.forEach(function (pc, i) {
      var cx = 0, cy = 0
      pc.p.forEach(function (q) { cx += q[0]; cy += q[1] })
      cx /= pc.p.length; cy /= pc.p.length
      var u = units(pc)
      body += txt(3 + (cx - x0) * unit, 3 + (cy - y0) * unit + 3.2, u, u > 9 ? 8 : 9, ' font-weight="bold"')
    })
    return svgOpen(W, H, cls == null ? 'fig-pfj' : cls, 2.4, style) + body + '</svg>'
  }

  /* ================= ④ 最多剪几个（jianchang） ================= */
  /* 在 W×H 格的纸上最多放几个 a×b 的长方形（可横可竖，沿格子线），回溯求真正的最多 */
  function maxPack(W, H, a, b, want) {
    var N = W * H, used = new Array(N).fill(false), best = 0, bestLay = null, cur = []
    var area = a * b
    var orients = a === b ? [[a, b]] : [[a, b], [b, a]]
    function go(pos, cnt, free) {
      if (cnt + Math.floor(free / area) <= best) return
      while (pos < N && used[pos]) pos++
      if (pos >= N) { if (cnt > best) { best = cnt; bestLay = cur.slice() } return }
      var r = Math.floor(pos / W), c = pos % W
      for (var o = 0; o < orients.length; o++) {
        var h = orients[o][0], w = orients[o][1]
        if (r + h > H || c + w > W) continue
        var ok = true
        for (var i = 0; i < h && ok; i++) for (var j = 0; j < w; j++) if (used[(r + i) * W + c + j]) { ok = false; break }
        if (!ok) continue
        for (i = 0; i < h; i++) for (j = 0; j < w; j++) used[(r + i) * W + c + j] = true
        cur.push([r, c, h, w])
        go(pos + 1, cnt + 1, free - area)
        cur.pop()
        for (i = 0; i < h; i++) for (j = 0; j < w; j++) used[(r + i) * W + c + j] = false
        if (want && best >= want) return
      }
      used[pos] = true // 这格不用
      go(pos + 1, cnt, free - 1)
      used[pos] = false
    }
    go(0, 0, N)
    return { best: best, lay: bestLay }
  }
  /* 只朝一个方向整整齐齐排，最多几个 */
  function oneWay(W, H, a, b) {
    return Math.max(Math.floor(W / b) * Math.floor(H / a), Math.floor(W / a) * Math.floor(H / b))
  }
  function jcLevel(d) {
    if (d === 'L1') return { W: [3, 6], pcs: [[1, 2], [1, 3], [2, 3]], mix: false }
    if (d === 'L2') return { W: [4, 7], pcs: [[1, 2], [1, 3], [2, 3], [1, 4]], mix: true }
    return { W: [5, 8], pcs: [[1, 3], [2, 3], [1, 4], [2, 5]], mix: true }
  }
  function genJianchang(s) {
    var d = s.difficulty || 'L1'
    var L = jcLevel(d)
    var pc = U.pick(L.pcs), a = pc[0], b = pc[1]
    var sq = d !== 'L1' && U.rand() < 0.6
    var W = U.randInt(L.W[0], L.W[1]), H = sq ? W : U.randInt(L.W[0], L.W[1])
    if (W < b && H < b) return null
    var g = U.pick(d === 'L1' ? [1, 2] : [1, 2, 2])
    if (g === 1 && (W > 10 || H > 10)) return null
    var bound = Math.floor(W * H / (a * b))
    var one = oneWay(W, H, a, b)
    if (L.mix ? one >= bound : one < bound) return null
    if (bound < 3) return null
    var res = maxPack(W, H, a, b, bound)
    if (res.best !== bound) return null
    var cmW = W * g, cmH = H * g, ca = a * g, cb = b * g
    var stem = '从一张长 ' + cmW + ' 厘米、宽 ' + cmH + ' 厘米的长方形纸上，最多能剪下几个长 ' + cb + ' 厘米、宽 ' + ca + ' 厘米的小长方形？'
    if (W === H) stem = '从一张边长 ' + cmW + ' 厘米的正方形纸上，最多能剪下几个长 ' + cb + ' 厘米、宽 ' + ca + ' 厘米的小长方形？'
    var rows = rep(W, H)
    var sol = [
      { tag: '想一想', text: '按 ' + g + ' 厘米画格子：纸是 ' + H + ' 行、每行 ' + W + ' 格，' + addUp(rows) + ' = ' + W * H + ' 格；一个小长方形占 ' + a + ' 行 ' + b + ' 格，是 ' + (a * b) + ' 格。' },
      { tag: '数一数', text: '每 ' + (a * b) + ' 格剪一个：' + addUp(rep(a * b, bound)) + ' = ' + (a * b * bound) + (W * H - a * b * bound ? '，还剩 ' + (W * H - a * b * bound) + ' 格不够再剪一个' : '，正好剪完') + '，最多 ' + bound + ' 个。' },
      { tag: '摆一摆', text: L.mix ? '全都横着（或全都竖着）排只能剪 ' + one + ' 个；有的横着、有的竖着混着摆，就能剪 ' + bound + ' 个 ✓（看答案图）' : '一排一排整整齐齐排，正好剪 ' + bound + ' 个 ✓' },
      { tag: '答', text: '最多能剪 ' + bound + ' 个。' }
    ]
    return {
      topic: 'pinfenjj',
      variant: 'jianchang',
      stem: stem,
      stemHTML: stem + '<div>' + jcSVG(W, H, g, null) + '</div>',
      diagramHTML: '<div class="sol-diagram">' + jcSVG(W, H, g, res.lay, '', 'max-height:16mm;width:auto') + '</div>',
      answer: bound,
      unit: '个',
      ansLabel: '答：最多能剪',
      ansSuffix: '个。',
      workLabel: '算一算',
      solution: sol,
      key: 'jianchang:' + d + ':' + W + ':' + H + ':' + a + ':' + b + ':' + g
    }
  }
  /* 纸：题目里只画外框、标边长；答案图画格子和摆法（每块浅灰相间） */
  function jcSVG(W, H, g, lay, cls, style) {
    var S = Math.min(10, 64 / Math.max(W, H))
    var w = W * S, h = H * S
    var body = ''
    if (lay) {
      lay.forEach(function (r, i) {
        body += '<rect x="' + f2(14 + r[1] * S) + '" y="' + f2(4 + r[0] * S) + '" width="' + f2(r[3] * S) + '" height="' + f2(r[2] * S) + '" fill="' + (i % 2 ? '#d8d8d8' : '#fff') + '" stroke="#000" stroke-width="1.4"/>'
      })
      var gl = []
      for (var i = 1; i < W; i++) gl.push('M' + f2(14 + i * S) + ' 4v' + f2(h))
      for (i = 1; i < H; i++) gl.push('M14 ' + f2(4 + i * S) + 'h' + f2(w))
      body = '<path d="' + gl.join('') + '" stroke="#999" stroke-width="0.4" fill="none"/>' + body
    }
    body += '<rect x="14" y="4" width="' + f2(w) + '" height="' + f2(h) + '" fill="none" stroke="#000" stroke-width="1.6"/>'
    body += txt(14 + w / 2, h + 14, W * g + ' 厘米', 8)
    body += '<text x="10" y="' + f2(4 + h / 2 + 3) + '" font-size="8" text-anchor="end">' + (W === H ? '' : H * g + '') + '</text>'
    if (W !== H) body += txt(6, 4 + h / 2 + 12, '厘米', 6)
    return svgOpen(w + 18, h + 18, cls == null ? 'fig-pfj' : cls, 2.4, style) + body + '</svg>'
  }

  /* ---------------- 讲解页插图（固定的，不随机） ---------------- */
  function lazy(f) { var v = null; return function () { return v || (v = f()) } }
  /* 第一招：2 行 4 列，A、B 各一块，每块和 12（只看字母，上下两行也能分；和对不上） */
  var M1_CELLS = [[0, 0], [0, 1], [0, 2], [0, 3], [1, 0], [1, 1], [1, 2], [1, 3]]
  var M1_LAB = { '0,0': 2, '0,1': 8, '0,2': 'B', '0,3': 6, '1,0': 'A', '1,1': 2, '1,2': 3, '1,3': 3 }
  var M1_OWN = [0, 0, 1, 1, 0, 0, 1, 1]
  var M1_FIG = lazy(function () {
    return heSVG(M1_CELLS, null, M1_LAB, '', 2.4, 'height:12mm;width:auto') + ' ' + heSVG(M1_CELLS, M1_OWN, M1_LAB, '', 2.4, 'height:12mm;width:auto')
  })
  /* 第二招：5 格的 T 分成一样的 4 块 —— 切小格，每块 5 小格 */
  var T5 = [[0, 0], [0, 1], [0, 2], [1, 1], [2, 1]]
  var T5_TIL = { cells: [[0, 0], [0, 1], [1, 0], [1, 1], [0, 2], [0, 3], [1, 2], [1, 3], [0, 4], [0, 5], [1, 4], [1, 5], [2, 2], [2, 3], [3, 2], [3, 3], [4, 2], [4, 3], [5, 2], [5, 3]], owner: [0, 0, 0, 0, 0, 1, 2, 2, 1, 1, 1, 1, 2, 2, 2, 3, 3, 3, 3, 3] }
  var HOOK_FIG = lazy(function () { return xgSVG(T5, null, false, '', 2.4, 'height:14mm;width:auto') })
  var M2_FIG = lazy(function () {
    return xgSVG(T5, null, true, '', 2.4, 'height:14mm;width:auto') + ' ' +
      svgOpen(3 * XS + 4, 3 * XS + 4, '', 2.4, 'height:14mm;width:auto') + PSVG()(T5_TIL.cells, T5_TIL.owner, 2, 2, XS / 2) + '</svg>'
  })
  /* 第三招：正方形 = 大三角形 + 小正方形 + 两个小三角形 */
  var M3_PCS = [
    { t: 'tri', p: [[0, 2], [0, 0], [2, 2]] },
    { t: 'sq', p: [[2, 0], [1, 0], [1, 1], [2, 1]] },
    { t: 'tri', p: [[1, 0], [0, 0], [1, 1]] },
    { t: 'tri', p: [[2, 1], [1, 1], [2, 2]] }
  ]
  var M3_FIG = lazy(function () {
    return sjSVG(M3_PCS, 2, false, '', 'height:14mm;width:auto', 18) + ' ' + sjSVG(M3_PCS, 2, true, '', 'height:14mm;width:auto', 18)
  })
  /* 第四招：边长 10 厘米的正方形剪 4×2 厘米的长方形：两边横着各 5 个，中间竖着 2 个，一共 12 个 */
  var M4_LAY = [[0, 0, 1, 2], [1, 0, 1, 2], [2, 0, 1, 2], [3, 0, 1, 2], [4, 0, 1, 2], [0, 3, 1, 2], [1, 3, 1, 2], [2, 3, 1, 2], [3, 3, 1, 2], [4, 3, 1, 2], [0, 2, 2, 1], [2, 2, 2, 1]]
  var M4_FIG = lazy(function () { return jcSVG(5, 5, 2, M4_LAY, '', 'height:16mm;width:auto') })

  var TOPIC = {
    id: 'pinfenjj',
    no: '47',
    stage: 'L1',
    name: '图形的拼和分（进阶）',
    lesson: {
      v2: true,
      type: 'method',
      title: '图形的拼和分（进阶）· 方法讲解',
      goal: '分图形时还要管数：先凑每块的和；格子分不匀就切成小格；没有格子用阴影小三角形当尺子量；从纸上剪长方形先数格子再横竖混着摆。',
      think: {
        q: '一个 3 行 3 列的正方形，要分成形状、大小都一样的 4 块。每格切成 4 个小格，每块是几小格？可以怎么分？',
        a: '9 格切成 4 + 4 + 4 + 4 + 4 + 4 + 4 + 4 + 4 = 36 小格，9 + 9 + 9 + 9 = 36，每块 9 小格：横竖各从正中间切一刀，分成 4 个一样的小正方形。'
      },
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '「图形的拼和分」那一课学过：拼正方形先数格子，分成一样的几块先算每块几格，从角上开始圈。',
            '可是左边这个图只有 5 格，要分成形状、大小都一样的 4 块，5 格怎么分 4 块？格子里写着数的、没有格子的三角形拼图、从纸上剪长方形，又该怎么办？'
          ],
          figHTML: HOOK_FIG()
        },
        {
          kind: 'move',
          name: '每块的和一样',
          tip: '格子里有数、每块一个字母，还要每块的数加起来一样大：先凑出每块的和。',
          steps: [
            '算每块几格：一共几格，分几块。',
            '把所有的数加起来，凑成几个一样的数（10 + 10 + 10 = 30），每块的和就是 10。',
            '从角上开始圈，每块一个字母、和正好对上；对不上就换一种圈法。'
          ],
          pitfall: '只看字母和形状，往往能分好几种，和对得上的才是答案。',
          figHTML: M1_FIG(),
          variants: ['hefen']
        },
        {
          kind: 'move',
          name: '切成小格再分',
          tip: '格子数分不匀（5 格分 4 块）：每格切成 4 个小格，就分得匀了。',
          steps: [
            '每格切成 4 个小格：5 格是 4 + 4 + 4 + 4 + 4 = 20 小格。',
            '算每块几小格：5 + 5 + 5 + 5 = 20，每块 5 小格。',
            '在小格上从角上开始圈，划掉小格数不对的形状。'
          ],
          pitfall: '切小格以后，选项里的形状也是按小格画的，别拿大格去比。',
          figHTML: M2_FIG(),
          variants: ['xiaoge']
        },
        {
          kind: 'move',
          name: '用小三角形量',
          tip: '图里没有格子，大大小小的三角形、正方形拼在一起：拿阴影小三角形当尺子量。',
          steps: [
            '正方形沿对角线切开，是 2 个三角形。',
            '大三角形从直角往斜边中间切一刀，一块变两块；不够小就接着切，切到和阴影一样大。',
            '每块写上等于几个阴影，再加起来。'
          ],
          pitfall: '大三角形的边长是小的 2 倍，大小可不是 2 倍：要切成 4 个小的。',
          figHTML: M3_FIG(),
          variants: ['sanjiao']
        },
        {
          kind: 'move',
          name: '最多剪几个',
          tip: '从一张纸上剪小长方形：先按格子数，最多能剪几个；再摆一摆，横竖混着放。',
          steps: [
            '按小长方形的宽画格子，数纸有几格、一个小长方形占几格。',
            '几格几格地减，最多剪几个，剩下的不够一个就不算。',
            '摆一摆：全横着放不下那么多时，横着排完，剩下的一条竖着排。'
          ],
          pitfall: '只朝一个方向排，常常会少剪几个。',
          figHTML: M4_FIG(),
          variants: ['jianchang']
        },
        {
          kind: 'pick',
          rows: [
            ['格子里有数，每块和一样', '每块的和一样', ['hefen']],
            ['格子数分不匀（5 格分 4 块）', '切成小格再分', ['xiaoge']],
            ['没有格子，问几个阴影小三角形', '用小三角形量', ['sanjiao']],
            ['从纸上最多剪几个长方形', '最多剪几个', ['jianchang']]
          ]
        },
        { kind: 'chant', chant: '格里有数先凑和；分不匀，切小格；没格子，小三角当尺子量；剪长方，先数格，横竖混着摆。' }
      ]
    },
    variants: [
      { id: 'hefen', setting: 'vPfjHe', label: '每块的和一样', idea: '先把所有的数加起来，凑成几个一样的数，就是每块的和；再从角上开始圈，每块一个字母、和对上。', gen: retry(genHefen, 80) },
      { id: 'xiaoge', setting: 'vPfjXiao', label: '切成小格再分', idea: '格子数分不匀，就把每格切成 4 个小格，再算每块几小格；划掉小格数不对的，在小格上圈一圈。', gen: retry(genXiaoge, 80) },
      { id: 'sanjiao', setting: 'vPfjSj', label: '用小三角形量', idea: '用阴影小三角形当尺子：正方形是 2 个，大三角形从中间切开一块变两块，每块量出等于几个，再加起来。', gen: retry(genSanjiao, 80) },
      { id: 'jianchang', setting: 'vPfjJian', label: '最多剪几个', idea: '按格子数一数纸有几格、小长方形几格，最多剪几个；再摆一摆，横着排完剩下的竖着排。', gen: retry(genJianchang, 120) }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '图形的拼和分（进阶）· ' + U.DIFF_LABEL[s.difficulty || 'L1']
    }
  }
  TOPIC._test = {
    connSubsets: connSubsets, partitions: partitions, refine: refine, xgShapes: xgShapes, randTilingR: randTilingR,
    splits: splits, units: units, area: area, maxPack: maxPack, oneWay: oneWay,
    heSVG: heSVG, xgSVG: xgSVG, sjSVG: sjSVG, jcSVG: jcSVG
  }
  root.SumSum.aoshu.topics.pinfenjj = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
