/**
 * 知识点「图形的拼和分」（对照学而思 1 级第 20 讲好方法 5、练习 8、9、11、13、14、探索知识巅峰；拆题笔记 docs/xes-1ji/20-思维游戏.md）。
 * 课型 method，两招：
 *   第一招 拼一拼：几块能不能拼成正方形 —— 先数格子（9 格、16 格），格子对了再摆一摆（pin）。
 *   第二招 分一分：把图形分成形状、大小都一样的几块 —— 先算每块几格，再从角上开始圈（fen）；
 *          每块里要正好一个 ★（fenxing，挑战，默认不出）。
 * 长方形剪拼成平行四边形是动手活动，只放讲解页「先认识」，不出题。
 * key 带全部参数，tools/check-aoshu-gen.js 的 checkPinfen 用另写的回溯独立重算。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util

  function f2(n) { return +(+n).toFixed(2) }
  var CIRC = ['①', '②', '③', '④']

  /* ---------------- 方格图形（多连方块）小工具 ---------------- */
  /* 图形 = 格子列表 [[行, 列], …]；摆的位置不同、转一转翻一翻一样，都看成同一个形状 */
  function norm(cells) {
    var r0 = Infinity, c0 = Infinity
    cells.forEach(function (p) { if (p[0] < r0) r0 = p[0]; if (p[1] < c0) c0 = p[1] })
    return cells.map(function (p) { return [p[0] - r0, p[1] - c0] }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1] })
  }
  function pkey(cells) { return norm(cells).map(function (p) { return p[0] + ',' + p[1] }).join(';') }
  function unkey(k) { return k.split(';').map(function (s) { return s.split(',').map(Number) }) }
  /* 8 种朝向（转 0/90/180/270，再翻一翻），去重 */
  function syms(cells) {
    var out = [], seen = {}
    for (var t = 0; t < 8; t++) {
      var m = cells.map(function (p) {
        var r = p[0], c = p[1]
        if (t >= 4) c = -c
        for (var i = 0; i < t % 4; i++) { var x = r; r = c; c = -x }
        return [r, c]
      })
      var k = pkey(m)
      if (!seen[k]) { seen[k] = 1; out.push(norm(m)) }
    }
    return out
  }
  /* 同一个形状（转一转、翻一翻算一样）的代表键 */
  function canon(cells) { return syms(cells).map(pkey).sort()[0] }
  function cellSet(cells) { var o = {}; cells.forEach(function (p) { o[p[0] + ',' + p[1]] = 1 }); return o }
  function connected(cells) {
    if (!cells.length) return false
    var set = cellSet(cells), seen = {}, st = [cells[0]], n = 0
    seen[cells[0][0] + ',' + cells[0][1]] = 1
    while (st.length) {
      var p = st.pop(); n++
      ;[[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var k = (p[0] + d[0]) + ',' + (p[1] + d[1])
        if (set[k] && !seen[k]) { seen[k] = 1; st.push([p[0] + d[0], p[1] + d[1]]) }
      })
    }
    return n === cells.length
  }
  function bbox(cells) {
    var n = norm(cells), h = 0, w = 0
    n.forEach(function (p) { if (p[0] + 1 > h) h = p[0] + 1; if (p[1] + 1 > w) w = p[1] + 1 })
    return { h: h, w: w }
  }
  function isRect(cells) { var b = bbox(cells); return b.h * b.w === cells.length }
  /* 挨着图形外边、还空着的格 */
  function frontier(cells) {
    var set = cellSet(cells), out = [], seen = {}
    cells.forEach(function (p) {
      ;[[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var r = p[0] + d[0], c = p[1] + d[1], k = r + ',' + c
        if (!set[k] && !seen[k]) { seen[k] = 1; out.push([r, c]) }
      })
    })
    return out
  }
  /* 随机长一个 n 格的连成一片的形状（不超过 maxH × maxW） */
  function randPoly(n, maxH, maxW) {
    for (var t = 0; t < 50; t++) {
      var cells = [[0, 0]]
      while (cells.length < n) cells.push(U.pick(frontier(cells)))
      var b = bbox(cells)
      if (b.h <= (maxH || 9) && b.w <= (maxW || 9)) return norm(cells)
    }
    return null
  }
  /*
   * 用 pieces 里的几块（每块能转、能翻）正好铺满 target，铺法有几种（数到 limit 为止）。
   * stars：可选，{ 'r,c': 1 } —— 每块里必须正好有一个 ★。
   */
  function tileCount(target, pieces, limit, stars) {
    var left = cellSet(target)
    var total = target.length
    var orients = pieces.map(syms)
    var used = pieces.map(function () { return false })
    var cnt = 0
    limit = limit || 1
    var size = pieces.reduce(function (a, p) { return a + p.length }, 0)
    if (size !== total) return 0
    function firstEmpty() {
      var best = null
      for (var k in left) {
        if (!left[k]) continue
        var p = k.split(',').map(Number)
        if (!best || p[0] < best[0] || (p[0] === best[0] && p[1] < best[1])) best = p
      }
      return best
    }
    function go(rem) {
      if (cnt >= limit) return
      if (rem === 0) { cnt++; return }
      var e = firstEmpty()
      var tried = {}
      for (var i = 0; i < pieces.length; i++) {
        if (used[i]) continue
        var ck = pkey(pieces[i])
        if (tried[ck]) continue // 一样的块只试一次
        tried[ck] = 1
        for (var j = 0; j < orients[i].length; j++) {
          var o = orients[i][j]
          var dr = e[0] - o[0][0], dc = e[1] - o[0][1]
          var ks = [], ok = true, star = 0
          for (var q = 0; q < o.length; q++) {
            var k = (o[q][0] + dr) + ',' + (o[q][1] + dc)
            if (!left[k]) { ok = false; break }
            if (stars && stars[k]) star++
            ks.push(k)
          }
          if (!ok || (stars && star !== 1)) continue
          ks.forEach(function (k) { left[k] = 0 })
          used[i] = true
          go(rem - o.length)
          used[i] = false
          ks.forEach(function (k) { left[k] = 1 })
          if (cnt >= limit) return
        }
      }
    }
    go(total)
    return cnt
  }
  /* 画一个方格图形：细线分格，外边粗线；mark: { 'r,c': '★' } 格里写字 */
  function polySVG(cells, x, y, S, mark) {
    var set = cellSet(cells), s = []
    cells.forEach(function (p) {
      s.push('<rect x="' + f2(x + p[1] * S) + '" y="' + f2(y + p[0] * S) + '" width="' + S + '" height="' + S + '" fill="none" stroke="#000" stroke-width="0.6"/>')
    })
    var d = []
    cells.forEach(function (p) {
      var X = x + p[1] * S, Y = y + p[0] * S
      if (!set[(p[0] - 1) + ',' + p[1]]) d.push('M' + f2(X) + ' ' + f2(Y) + 'h' + S)
      if (!set[(p[0] + 1) + ',' + p[1]]) d.push('M' + f2(X) + ' ' + f2(Y + S) + 'h' + S)
      if (!set[p[0] + ',' + (p[1] - 1)]) d.push('M' + f2(X) + ' ' + f2(Y) + 'v' + S)
      if (!set[p[0] + ',' + (p[1] + 1)]) d.push('M' + f2(X + S) + ' ' + f2(Y) + 'v' + S)
    })
    s.push('<path d="' + d.join('') + '" stroke="#000" stroke-width="2" stroke-linecap="square" fill="none"/>')
    if (mark) cells.forEach(function (p) {
      var m = mark[p[0] + ',' + p[1]]
      if (m) s.push('<text x="' + f2(x + p[1] * S + S / 2) + '" y="' + f2(y + p[0] * S + S * 0.72) + '" font-size="' + f2(S * 0.66) + '" text-anchor="middle">' + m + '</text>')
    })
    return s.join('')
  }
  var POLY = { norm: norm, pkey: pkey, unkey: unkey, syms: syms, canon: canon, connected: connected, bbox: bbox, isRect: isRect, frontier: frontier, randPoly: randPoly, tileCount: tileCount, polySVG: polySVG }

  /* 带分块的图：owner[i] 是第 i 格属于第几块，块和块之间画粗线；mark 格里写字 */
  function piecesSVG(cells, owner, x, y, S, mark) {
    var set = {}, s = []
    cells.forEach(function (p, i) { set[p[0] + ',' + p[1]] = owner ? owner[i] : 0 })
    cells.forEach(function (p) {
      s.push('<rect x="' + f2(x + p[1] * S) + '" y="' + f2(y + p[0] * S) + '" width="' + S + '" height="' + S + '" fill="none" stroke="#000" stroke-width="0.6"/>')
    })
    var d = []
    cells.forEach(function (p) {
      var X = x + p[1] * S, Y = y + p[0] * S, me = set[p[0] + ',' + p[1]]
      function diff(r, c) { var k = r + ',' + c; return !(k in set) || set[k] !== me }
      if (diff(p[0] - 1, p[1])) d.push('M' + f2(X) + ' ' + f2(Y) + 'h' + S)
      if (diff(p[0] + 1, p[1])) d.push('M' + f2(X) + ' ' + f2(Y + S) + 'h' + S)
      if (diff(p[0], p[1] - 1)) d.push('M' + f2(X) + ' ' + f2(Y) + 'v' + S)
      if (diff(p[0], p[1] + 1)) d.push('M' + f2(X + S) + ' ' + f2(Y) + 'v' + S)
    })
    s.push('<path d="' + d.join('') + '" stroke="#000" stroke-width="2" stroke-linecap="square" fill="none"/>')
    if (mark) cells.forEach(function (p) {
      var m = mark[p[0] + ',' + p[1]]
      if (m) s.push('<text x="' + f2(x + p[1] * S + S / 2) + '" y="' + f2(y + p[0] * S + S * 0.74) + '" font-size="' + f2(S * 0.7) + '" text-anchor="middle">' + m + '</text>')
    })
    return s.join('')
  }
  function svgWrap(W, H, body, style, cls) {
    return '<svg class="' + (cls == null ? 'fig-tj' : cls) + '"' + (style ? ' style="' + style + '"' : '') + ' viewBox="0 0 ' + f2(W) + ' ' + f2(H) + '" width="' + f2(W * 2.4) + '" height="' + f2(H * 2.4) + '">' + body + '</svg>'
  }
  function rectCells(h, w) {
    var a = []
    for (var r = 0; r < h; r++) for (var c = 0; c < w; c++) a.push([r, c])
    return a
  }
  function shift(cells, dr, dc) { return cells.map(function (p) { return [p[0] + dr, p[1] + dc] }) }
  function removeOk(cells, i) {
    var rest = cells.filter(function (_, j) { return j !== i })
    return connected(rest) ? rest : null
  }
  /* 改一改：挪一格（格数不变）/ 多一格 / 少一格 */
  function tweak(R, kind) {
    for (var t = 0; t < 40; t++) {
      if (kind === 'more') return norm(R.concat([U.pick(frontier(R))]))
      var i = U.randInt(0, R.length - 1)
      var rest = removeOk(R, i)
      if (!rest) continue
      if (kind === 'less') return norm(rest)
      var f = frontier(rest).filter(function (p) { return !(p[0] === R[i][0] && p[1] === R[i][1]) })
      if (!f.length) continue
      return norm(rest.concat([U.pick(f)]))
    }
    return null
  }
  /* 把 cells 随机切成大小为 sizes 的几块，每块连成一片：返回 owner 数组 */
  function randSplit(cells, sizes) {
    for (var t = 0; t < 200; t++) {
      var owner = cells.map(function () { return -1 })
      var idx = {}
      cells.forEach(function (p, i) { idx[p[0] + ',' + p[1]] = i })
      var ok = true
      for (var k = 0; k < sizes.length - 1 && ok; k++) {
        var free = cells.filter(function (_, i) { return owner[i] < 0 })
        var st = U.pick(free)
        var mine = [st]
        owner[idx[st[0] + ',' + st[1]]] = k
        while (mine.length < sizes[k]) {
          var f = frontier(mine).filter(function (p) { var j = idx[p[0] + ',' + p[1]]; return j != null && owner[j] < 0 })
          if (!f.length) { ok = false; break }
          var q = U.pick(f)
          owner[idx[q[0] + ',' + q[1]]] = k
          mine.push(q)
        }
        var rest = cells.filter(function (_, i) { return owner[i] < 0 })
        if (!connected(rest)) ok = false
      }
      if (!ok) continue
      owner = owner.map(function (o) { return o < 0 ? sizes.length - 1 : o })
      return owner
    }
    return null
  }
  function partsOf(cells, owner, n) {
    var out = []
    for (var k = 0; k < n; k++) out.push(norm(cells.filter(function (_, i) { return owner[i] === k })))
    return out
  }
  function groupKey(g) { return g.map(canon).sort().join('+') }

  /* ---------------- ①拼一拼：哪一组能拼成正方形 ---------------- */
  var S = 10
  function groupsSVG(groups, style) {
    /* 4 组，2 行 2 列，每组的几块隔开摆 */
    var cellW = 0, cellH = 0
    var layouts = groups.map(function (g) {
      var x = 0, h = 0
      var items = g.map(function (p) { var b = bbox(p); var it = { p: p, x: x }; x += b.w * S + 16; h = Math.max(h, b.h * S); return it })
      var w = x - 16
      cellW = Math.max(cellW, w); cellH = Math.max(cellH, h)
      return { items: items, w: w, h: h }
    })
    var gapX = 34, gapY = 18
    var parts = []
    layouts.forEach(function (L, i) {
      var cx = 20 + (i % 2) * (cellW + gapX), cy = 4 + Math.floor(i / 2) * (cellH + gapY)
      parts.push('<text x="' + (cx - 17) + '" y="' + f2(cy + 10) + '" font-size="11">' + CIRC[i] + '</text>')
      L.items.forEach(function (it) { parts.push(polySVG(it.p, cx + it.x, cy, S)) })
    })
    var W = 20 + 2 * cellW + gapX + 4, H = 4 + 2 * cellH + gapY
    return svgWrap(W, H, parts.join(''), style)
  }
  function genPin(s) {
    var d = s.difficulty || 'L1'
    var k = d === 'L1' ? 3 : d === 'L2' ? U.pick([3, 4]) : 4
    var np = d === 'L3' ? 3 : 2
    var sq = rectCells(k, k), N = k * k
    var sizes
    if (np === 2) { var a = U.randInt(k === 3 ? 3 : 5, Math.floor(N / 2)); sizes = [a, N - a] }
    else { var a1 = U.randInt(4, 6), a2 = U.randInt(4, 6); sizes = [a1, a2, N - a1 - a2]; if (sizes[2] < 3) return null }
    var owner = randSplit(sq, sizes)
    if (!owner) return null
    var right = partsOf(sq, owner, np)
    if (right.some(function (p) { return bbox(p).h > 4 || bbox(p).w > 4 })) return null
    var kinds = d === 'L1' ? ['same', 'more', 'less'] : d === 'L2' ? ['same', 'same', U.pick(['more', 'less'])] : ['same', 'same', 'same']
    var seen = {}
    seen[groupKey(right)] = 1
    var cand = []
    for (var i = 0; i < 3; i++) {
      var got = null
      for (var t = 0; t < 40 && !got; t++) {
        var j = U.randInt(0, np - 1)
        var p2 = tweak(right[j], kinds[i])
        if (!p2 || bbox(p2).h > 4 || bbox(p2).w > 4) continue
        var g = right.slice(); g[j] = p2
        if (seen[groupKey(g)]) continue
        if (tileCount(sq, g, 1) > 0) continue
        got = g
      }
      if (!got) return null
      seen[groupKey(got)] = 1
      cand.push(got)
    }
    var groups = U.shuffled([right].concat(cand))
    groups = groups.map(function (g) { return g.map(function (p) { return d === 'L1' ? norm(p) : U.pick(syms(p)) }) })
    var ans = 0
    groups.forEach(function (g, i) { if (groupKey(g) === groupKey(right)) ans = i + 1 })
    var wrong = [], same = []
    groups.forEach(function (g, i) {
      if (i + 1 === ans) return
      var n = g.reduce(function (x, p) { return x + p.length }, 0)
      ;(n === N ? same : wrong).push(CIRC[i] + '（' + g.map(function (p) { return p.length }).join(' + ') + ' = ' + n + ' 格）')
    })
    var stem = '哪一组的' + (np === 2 ? '两' : '三') + '块能拼成一个正方形？（可以转一转、翻一翻）'
    var sol = [
      { tag: '想一想', text: '拼成正方形，格子数要正好：3 行 3 列要 9 格，4 行 4 列要 16 格。先数格子，再在心里摆一摆。' },
      { tag: '数一数', text: CIRC[ans - 1] + '：' + right.map(function (p) { return p.length }).join(' + ') + ' = ' + N + ' 格，正好是 ' + k + ' 行 ' + k + ' 列' + (wrong.length ? '；' + wrong.join('、') + '，拼不成正方形。' : '。') },
      { tag: '摆一摆', text: '大的那块先放进角上，剩下的空正好' + (np === 2 ? '是另一块的形状' : '能用另外两块拼满') + '，' + CIRC[ans - 1] + ' 能拼成 ✓' + (same.length ? '；' + same.map(function (x) { return x.slice(0, 1) }).join('、') + ' 格子数也对，可怎么摆都会空出格或者多出来。' : '') },
      { tag: '答', text: '选 ' + CIRC[ans - 1] + ' 号。' }
    ]
    return {
      topic: 'pinfen',
      variant: 'pin',
      stem: stem,
      stemHTML: stem + '<div>' + groupsSVG(groups) + '</div>',
      diagramHTML: '<div class="sol-diagram">' + svgWrap(k * S + 4, k * S + 4, piecesSVG(sq, owner, 2, 2, S), 'max-height:12mm;width:auto') + '</div>',
      answer: ans,
      unit: '',
      ansLabel: '答：选',
      ansSuffix: '号。',
      workLabel: '摆一摆',
      solution: sol,
      key: 'pin:' + d + ':' + k + ':' + groups.map(function (g) { return g.map(pkey).join('+') }).join('|')
    }
  }

  /* ---------------- ②分一分：分成形状、大小都一样的几块 ---------------- */
  /* 用 k 块 P 拼一个图形（每块可转可翻，挨着前面的） */
  function buildFrom(P, k) {
    var cells = U.pick(syms(P)).map(function (p) { return p.slice() })
    var owner = cells.map(function () { return 0 })
    for (var i = 1; i < k; i++) {
      var set = {}
      cells.forEach(function (p) { set[p[0] + ',' + p[1]] = 1 })
      var fr = frontier(cells)
      var opts = []
      syms(P).forEach(function (o) {
        o.forEach(function (a) {
          fr.forEach(function (f) {
            var pl = shift(o, f[0] - a[0], f[1] - a[1])
            if (pl.every(function (p) { return !set[p[0] + ',' + p[1]] })) opts.push(pl)
          })
        })
      })
      if (!opts.length) return null
      var pl = U.pick(opts)
      pl.forEach(function (p) { cells.push(p); owner.push(i) })
    }
    var r0 = Infinity, c0 = Infinity
    cells.forEach(function (p) { r0 = Math.min(r0, p[0]); c0 = Math.min(c0, p[1]) })
    cells = cells.map(function (p) { return [p[0] - r0, p[1] - c0] })
    return { cells: cells, owner: owner }
  }
  /* 用 k 块 P 随机铺满 target（回溯，朝向顺序打乱）：{ cells, owner } */
  function randTiling(target, P, k) {
    var idx = {}, owner = target.map(function () { return -1 })
    target.forEach(function (p, i) { idx[p[0] + ',' + p[1]] = i })
    var os = U.shuffled(syms(P))
    function go(n) {
      var e = -1
      for (var i = 0; i < target.length; i++) if (owner[i] < 0) { e = i; break }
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
  function optsRowSVG(opts, x0, y0) {
    var oh = 0, parts = [], ox = x0
    opts.forEach(function (o) { oh = Math.max(oh, bbox(o).h * S) })
    opts.forEach(function (o, i) {
      var b = bbox(o)
      parts.push(polySVG(norm(o), ox, y0 + (oh - b.h * S) / 2, S))
      parts.push('<text x="' + f2(ox + b.w * S / 2) + '" y="' + f2(y0 + oh + 12) + '" font-size="10" text-anchor="middle">' + CIRC[i] + '</text>')
      ox += Math.max(b.w * S, 20) + 16
    })
    return { svg: parts.join(''), w: ox, h: oh + 16 }
  }
  function fenSVG(cells, stars, opts, style) {
    var b = bbox(cells), SS = 12
    var mark = null
    if (stars) { mark = {}; Object.keys(stars).forEach(function (k) { mark[k] = '★' }) }
    var parts = [piecesSVG(cells, null, 4, 4, SS, mark)]
    var W = b.w * SS + 8, H = b.h * SS + 8
    if (opts) {
      parts.push('<text x="4" y="' + (H + 8) + '" font-size="9">每块是：</text>')
      var row = optsRowSVG(opts, 4, H + 14)
      parts.push(row.svg)
      W = Math.max(W, row.w); H = H + 14 + row.h
    }
    return svgWrap(W, H, parts.join(''), style)
  }
  function genFen(s, withStar) {
    var d = s.difficulty || 'L1'
    var k, size
    if (withStar) { k = d === 'L1' ? 2 : d === 'L2' ? U.pick([2, 3]) : U.pick([3, 4]); size = 4 }
    else if (d === 'L1') { k = 2; size = U.pick([3, 4]) }
    else if (d === 'L2') { k = U.pick([2, 4]); size = k === 2 ? U.pick([4, 5]) : U.pick([2, 3]) }
    else { k = U.pick([3, 4]); size = U.pick([3, 4]) }
    var P = randPoly(size, 3, 3)
    if (!P) return null
    /* 每块一个 ★：图形用长方形（2×4、3×4、4×4），能铺满它的形状多，★ 才用得上 */
    var B = withStar ? randTiling(rectCells(k === 2 ? 2 : k, 4), P, k) : buildFrom(P, k)
    if (!B) return null
    var bb = bbox(B.cells)
    if (bb.h > 5 || bb.w > 5 || isRect(B.cells) && !withStar) return null
    var stars = null
    if (withStar) {
      stars = {}
      for (var i = 0; i < k; i++) {
        var mine = B.cells.filter(function (_, j) { return B.owner[j] === i })
        var c = U.pick(mine)
        stars[c[0] + ',' + c[1]] = 1
      }
    }
    var many = function (p) { var a = []; for (var i = 0; i < k; i++) a.push(p); return a }
    if (tileCount(B.cells, many(P), 1, stars) < 1) return null
    var kinds = withStar ? ['same', 'same', 'same'] : d === 'L1' ? ['same', 'more', 'less'] : d === 'L2' ? ['same', 'same', U.pick(['more', 'less'])] : ['same', 'same', 'same']
    var seen = {}
    seen[canon(P)] = 1
    var cand = [], fitsNoStar = false
    for (var t2 = 0; t2 < kinds.length; t2++) {
      var got = null
      for (var t = 0; t < 40 && !got; t++) {
        var o = kinds[t2] === 'same' ? randPoly(size, 3, 3) : tweak(P, kinds[t2])
        if (!o || o.length < 2 || bbox(o).h > 4 || bbox(o).w > 4 || seen[canon(o)]) continue
        if (o.length * k === B.cells.length && tileCount(B.cells, many(o), 1, stars) > 0) continue
        if (withStar && o.length === size && tileCount(B.cells, many(o), 1) > 0) fitsNoStar = true
        got = o
      }
      if (!got) return null
      seen[canon(got)] = 1
      cand.push(got)
    }
    if (withStar && !fitsNoStar) return null
    var opts = U.shuffled([P].concat(cand)).map(function (o) { return d === 'L1' && !withStar ? norm(o) : U.pick(syms(o)) })
    var ans = 0
    opts.forEach(function (o, i) { if (canon(o) === canon(P)) ans = i + 1 })
    var N = B.cells.length
    var adds = []
    for (var a = 0; a < k; a++) adds.push(size)
    var wrong = [], same = []
    opts.forEach(function (o, i) { if (i + 1 !== ans) (o.length === size ? same : wrong).push(CIRC[i]) })
    var stem = '把下面的图形分成形状、大小都一样的 ' + k + ' 块' + (withStar ? '，每块里正好有一个 ★' : '') + '。每块是哪个形状？'
    var sol = [
      { tag: '想一想', text: '一共 ' + N + ' 格，分成一样大的 ' + k + ' 块，每块 ' + size + ' 格（' + adds.join(' + ') + ' = ' + N + '）。' + (wrong.length ? wrong.join('、') + ' 格数不对，先划掉。' : '') },
      { tag: '分一分', text: '从角上、凸出来的那格开始圈：用 ' + CIRC[ans - 1] + ' 号的形状，正好分完' + (withStar ? '，每块一个 ★' : '') + ' ✓' },
      same.length ? { tag: '验一验', text: same.join('、') + (withStar ? ' 有的也能把格子分完，可总有一块里有两个 ★ 或者没有 ★。' : ' 也是 ' + size + ' 格，可怎么摆都分不完。') } : null,
      { tag: '答', text: '选 ' + CIRC[ans - 1] + ' 号。' }
    ].filter(Boolean)
    var mark = null
    if (stars) { mark = {}; Object.keys(stars).forEach(function (key) { mark[key] = '★' }) }
    return {
      topic: 'pinfen',
      variant: withStar ? 'fenxing' : 'fen',
      stem: stem,
      stemHTML: stem + '<div>' + fenSVG(B.cells, stars, opts) + '</div>',
      diagramHTML: '<div class="sol-diagram">' + svgWrap(bb.w * 12 + 4, bb.h * 12 + 4, piecesSVG(B.cells, B.owner, 2, 2, 12, mark), 'max-height:14mm;width:auto') + '</div>',
      answer: ans,
      unit: '',
      ansLabel: '答：选',
      ansSuffix: '号。',
      workLabel: '分一分',
      solution: sol,
      key: (withStar ? 'fenxing' : 'fen') + ':' + d + ':' + k + ':' + pkey(B.cells) + ':' + (stars ? Object.keys(stars).sort().join(';') : '') + ':' + opts.map(pkey).join('|')
    }
  }

  function retry(fn) {
    return function (s) {
      for (var t = 0; t < 40; t++) {
        var q = fn(s)
        if (q) return q
      }
      return null
    }
  }

  /* ---------------- 讲解页插图 ---------------- */
  var SL = ' fill="none" stroke="#000" stroke-width="1.6" stroke-linejoin="round"'
  /* 长方形 → 沿斜线剪成两个三角形 → 拼成平行四边形 */
  var HOOK_FIG = '<svg viewBox="0 0 230 50" width="345" height="75" style="height:13mm;width:auto">' +
    '<rect x="4" y="8" width="50" height="34"' + SL + '/><path d="M4 8L54 42" stroke="#000" stroke-width="1.2" stroke-dasharray="3 2"/>' +
    '<path d="M62 25h14m-4 -4l4 4l-4 4" stroke="#000" stroke-width="1.2" fill="none"/>' +
    '<path d="M84 8L134 42H84Z"' + SL + '/><path d="M90 8H140V42Z"' + SL + '/>' +
    '<path d="M148 25h14m-4 -4l4 4l-4 4" stroke="#000" stroke-width="1.2" fill="none"/>' +
    '<path d="M170 42L220 42L220 8Z M170 42L170 8L220 8"' + SL + '/></svg>'
  /* 长方形剪成两个直角梯形 → 平行四边形 */
  var KNOW_PAR = '<svg viewBox="0 0 170 46" width="255" height="69" style="height:11mm;width:auto">' +
    '<rect x="4" y="6" width="50" height="34"' + SL + '/><path d="M22 6L36 40" stroke="#000" stroke-width="1.2" stroke-dasharray="3 2"/>' +
    '<path d="M62 23h14m-4 -4l4 4l-4 4" stroke="#000" stroke-width="1.2" fill="none"/>' +
    '<path d="M86 40H118L104 6H86Z M86 6L100 40" ' + SL + '/>' +
    '<path d="M122 6H158L144 40H108"' + SL + '/></svg>'
  var KNOW_SQ = (function () {
    var sq = rectCells(3, 3), owner = [0, 0, 1, 0, 1, 1, 0, 1, 1]
    var parts = partsOf(sq, owner, 2)
    var body = polySVG(parts[0], 2, 2, 10) + polySVG(parts[1], 30, 2, 10) +
      '<path d="M54 17h12m-4 -4l4 4l-4 4" stroke="#000" stroke-width="1.2" fill="none"/>' + piecesSVG(sq, owner, 72, 2, 10)
    return svgWrap(106, 34, body, 'height:11mm;width:auto', '')
  })()
  var M1_FIG = groupsSVG([[[[0, 0], [1, 0], [2, 0], [2, 1]], [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0]]], [[[0, 0], [0, 1], [0, 2]], [[0, 0], [0, 1], [1, 0], [1, 1], [1, 2], [2, 1]]]], 'height:22mm;width:auto')
  var M2_FIG = (function () {
    var cells = [[0, 0], [1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [2, 2], [2, 1]]
    var owner = [0, 0, 0, 1, 1, 1, 1, 0]
    return svgWrap(40, 52, piecesSVG(cells, owner, 2, 2, 12), 'height:16mm;width:auto', '')
  })()

  var TOPIC = {
    id: 'pinfen',
    no: '46',
    stage: 'L1',
    name: '图形的拼和分',
    lesson: {
      v2: true,
      type: 'method',
      title: '图形的拼和分 · 方法讲解',
      goal: '会判断几块能不能拼成正方形；会把一个图形分成形状、大小都一样的几块。',
      think: {
        q: '一个 4 行 4 列的正方形，能分成形状、大小都一样的 3 块吗？为什么？',
        a: '不能。3 块一样大，格子数是 3 个同样的数相加：5 + 5 + 5 = 15，6 + 6 + 6 = 18，凑不出 16 格。'
      },
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: ['一个长方形沿斜线剪开，变成两个三角形；两块换个位置一拼，变成了平行四边形！剪开再拼，图形就能变样子。'],
          figHTML: HOOK_FIG
        },
        {
          kind: 'know',
          heading: '先认识',
          cards: [
            { title: '剪开再拼，格子数不变', text: '一个图形剪成几块，再拼回去，一共几格不变。3 行 3 列的正方形要 9 格，4 行 4 列要 16 格。', figHTML: KNOW_SQ },
            { title: '长方形拼成平行四边形', text: '长方形沿斜线剪成两个三角形，或者剪成两个直角梯形，换个位置拼，都能拼成平行四边形。', figHTML: KNOW_PAR }
          ]
        },
        {
          kind: 'move',
          name: '拼一拼',
          tip: '几块能不能拼成正方形：先数格子，再摆一摆。',
          steps: [
            '先数格子：几块加起来是不是 9 格、16 格。',
            '格子对了，把大的那块放进角上，看剩下的空是不是另一块的样子。',
            '每块都能转一转、翻一翻。'
          ],
          pitfall: '格子数对了也不一定拼得成，一定要摆一摆。',
          figHTML: M1_FIG,
          variants: ['pin']
        },
        {
          kind: 'move',
          name: '分一分',
          tip: '反过来，一个图形分成一样的几块：先算每块几格。',
          steps: [
            '数一共几格，分几块，每块几格（8 格分 2 块，4 + 4 = 8，每块 4 格）。',
            '从角上、凸出来的那格开始圈：它只能和旁边的格连在一起。',
            '圈好一块，剩下的照样圈；有 ★ 的，每块只能圈进一个 ★。'
          ],
          pitfall: '形状、大小都要一样；转一转、翻一翻能重合也算一样。',
          figHTML: M2_FIG,
          variants: ['fen', 'fenxing']
        },
        {
          kind: 'pick',
          heading: '用哪一招？',
          rows: [
            ['几块能不能拼成正方形', '拼一拼', ['pin']],
            ['分成形状、大小都一样的几块', '分一分', ['fen']],
            ['分成一样的几块，每块有一个 ★', '分一分', ['fenxing']]
          ]
        },
        { kind: 'chant', chant: '拼图先数格，格对再摆摆；平分先算每块几格，从角上开始圈。' }
      ]
    },
    variants: [
      {
        id: 'pin',
        setting: 'vPfPin',
        label: '能不能拼成正方形',
        idea: '先数几块加起来是不是 9 格、16 格；格子对了，大的那块放进角上，看剩下的空是不是另一块的样子。',
        gen: retry(genPin)
      },
      {
        id: 'fen',
        setting: 'vPfFen',
        label: '分成一样的几块',
        idea: '先算每块几格，划掉格数不对的；再从角上、凸出来的那格开始圈，看哪种形状正好分完。',
        gen: retry(function (s) { return genFen(s, false) })
      },
      {
        id: 'fenxing',
        setting: 'vPfStar',
        label: '分成一样的几块（每块一个 ★）',
        idea: '先算每块几格；圈的时候每块只能有一个 ★，能把格子分完但 ★ 分不匀的也不行。',
        def: false,
        gen: retry(function (s) { return genFen(s, true) })
      }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '图形的拼和分练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    },
    _test: { POLY: POLY, piecesSVG: piecesSVG, groupsSVG: groupsSVG, fenSVG: fenSVG, buildFrom: buildFrom }
  }

  root.SumSum.aoshu.topics.pinfen = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
