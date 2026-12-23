/**
 * 知识点「剪拼和七巧板」（一年级下 19，对照学而思秘籍 2 级第 3 讲好方法 4～6、练习 4、8、15；拆题笔记 docs/xes-2ji/19-剪拼和七巧板.md）。
 * concept 概念课：认识七巧板的七块和它们的大小关系；数一个图形由几个同样的小三角形拼成；从几块里挑两块拼成长方形。
 *   qq：七巧板（5 个三角形、1 个正方形、1 个平行四边形）；按「几个小三角形一样大」比大小：小三角形 1，中三角形、正方形、平行四边形 2，大三角形 4，一整副 16。
 *   san：方格里每格沿对角线分成两个小三角形，边上还可能多出半格，数一共几个小三角形。
 *   pin：四块方格拼块，只有两块能拼成长方形（可以转、可以翻），选出来。
 *   jian：剪一刀再拼成长方形 / 正方形（画图作答，def: false）：平行四边形；提高、挑战还有两腰一样斜的梯形（2026-12-23 补，视频里没有）。
 * 答案程序算：qq 按块的面积；san 数画出来的三角形；pin 用拼块穷举所有摆法确认只有一对能拼。key 带全部参数，自检另算。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var CI = ['①', '②', '③', '④', '⑤', '⑥', '⑦']

  function retry(f, n) {
    return function (s) {
      for (var i = 0; i < (n || 300); i++) { var x = f(s); if (x) return x }
      return null
    }
  }

  /* ---------- 七巧板：边长 4 的正方形，面积按小三角形算 ---------- */
  var TAN = [
    { k: '大三角形', a: 4, p: [[0, 0], [4, 0], [2, 2]] },
    { k: '大三角形', a: 4, p: [[0, 0], [2, 2], [0, 4]] },
    { k: '中三角形', a: 2, p: [[4, 4], [2, 4], [4, 2]] },
    { k: '小三角形', a: 1, p: [[2, 2], [3, 3], [1, 3]] },
    { k: '小三角形', a: 1, p: [[4, 0], [4, 2], [3, 1]] },
    { k: '正方形', a: 2, p: [[2, 2], [3, 1], [4, 2], [3, 3]] },
    { k: '平行四边形', a: 2, p: [[0, 4], [1, 3], [3, 3], [2, 4]] }
  ]
  function tanSVG(cls) {
    var S = 30, P = 4, W = 4 * S + 2 * P
    var o = ['<svg class="' + (cls || 'fig-qq') + '" viewBox="0 0 ' + W + ' ' + W + '" width="' + W * 1.5 + '" height="' + W * 1.5 + '">']
    TAN.forEach(function (t, i) {
      o.push('<polygon points="' + t.p.map(function (q) { return (P + q[0] * S) + ',' + (P + q[1] * S) }).join(' ') + '" fill="#fff" stroke="#000" stroke-width="1.6"/>')
      var cx = t.p.reduce(function (s2, q) { return s2 + q[0] }, 0) / t.p.length, cy = t.p.reduce(function (s2, q) { return s2 + q[1] }, 0) / t.p.length
      o.push('<text x="' + (P + cx * S) + '" y="' + (P + cy * S + 5) + '" font-size="13" text-anchor="middle">' + CI[i] + '</text>')
    })
    o.push('</svg>')
    return o.join('')
  }
  function area(poly) { var s = 0; for (var i = 0; i < poly.length; i++) { var a = poly[i], b = poly[(i + 1) % poly.length]; s += a[0] * b[1] - b[0] * a[1] } return Math.abs(s) / 2 }

  /* ================= ① 七巧板比大小 ================= */
  function genQq(s) {
    var d = s.difficulty || 'L1'
    var q, ans, sol, key, pick
    if (d === 'L1') {
      var f = U.pick(['dasan', 'kuai', 'zhengfang', 'zhong', 'ping', 'quan', 'liangda', 'dazheng'])
      if (f === 'kuai') { q = '七巧板一共有几块是三角形？'; ans = 5; sol = '①②是大三角形，③是中三角形，④⑤是小三角形，一共 5 块三角形。' }
      else if (f === 'dasan') { q = '一个大三角形（①）和几个小三角形（④）一样大？'; ans = 4; sol = '大三角形可以分成 4 个小三角形，所以和 4 个小三角形一样大。' }
      else if (f === 'zhengfang') { q = '正方形（⑥）和几个小三角形（④）一样大？'; ans = 2; sol = '正方形沿对角线剪开是 2 个小三角形。' }
      else if (f === 'ping') { q = '平行四边形（⑦）和几个小三角形（④）一样大？'; ans = 2; sol = '平行四边形沿短的对角线剪开是 2 个小三角形。' }
      else if (f === 'liangda') { q = '两个大三角形（①②）合起来和几个小三角形一样大？'; ans = 8; sol = '一个大三角形是 4 个小三角形，两个是 4 + 4 = 8 个。' }
      else if (f === 'dazheng') { q = '一个大三角形（①）和几块正方形（⑥）一样大？'; ans = 2; sol = '大三角形是 4 个小三角形，正方形是 2 个小三角形，4 里有 2 个 2。' }
      else if (f === 'quan') { q = '七巧板一共有几块？'; ans = 7; sol = '5 个三角形、1 个正方形、1 个平行四边形，5 + 1 + 1 = 7 块。' }
      else { q = '中三角形（③）和几个小三角形（④）一样大？'; ans = 2; sol = '中三角形可以分成 2 个小三角形。' }
      key = 'qq:' + f
    } else if (d === 'L2') {
      var n = R(2, 3)
      pick = U.shuffled([0, 1, 2, 3, 4, 5, 6]).slice(0, n).sort()
      ans = pick.reduce(function (s2, i) { return s2 + TAN[i].a }, 0)
      q = '用七巧板里的 ' + pick.map(function (i) { return CI[i] }).join('、') + ' 拼成一个图形，这个图形和几个小三角形一样大？'
      sol = '小三角形算 1，中三角形、正方形、平行四边形各算 2，大三角形算 4：' + pick.map(function (i) { return CI[i] + TAN[i].k + ' ' + TAN[i].a }).join('，') + '；' + pick.map(function (i) { return TAN[i].a }).join(' + ') + ' = ' + ans + '。'
      key = 'qq:sum:' + pick.join('')
    } else {
      var f3 = U.pick(['qu', 'bi'])
      if (f3 === 'qu') {
        pick = U.shuffled([0, 1, 2, 3, 4, 5, 6]).slice(0, R(2, 3)).sort()
        var rm = pick.reduce(function (s2, i) { return s2 + TAN[i].a }, 0)
        ans = 16 - rm
        q = '一整副七巧板拿走 ' + pick.map(function (i) { return CI[i] }).join('、') + '，剩下的几块合起来和几个小三角形一样大？'
        sol = '一整副七巧板和 16 个小三角形一样大（4 + 4 + 2 + 1 + 1 + 2 + 2）。拿走的是 ' + pick.map(function (i) { return TAN[i].a }).join(' + ') + ' = ' + rm + '，剩下 16 − ' + rm + ' = ' + ans + '。'
        key = 'qq:qu:' + pick.join('')
      } else {
        /* 几块合起来和几个中三角形一样大 */
        pick = U.shuffled([0, 1, 2, 3, 4, 5, 6]).slice(0, R(2, 4)).sort()
        var tot = pick.reduce(function (s2, i) { return s2 + TAN[i].a }, 0)
        if (tot % 2) return null
        ans = tot / 2
        q = '七巧板里的 ' + pick.map(function (i) { return CI[i] }).join('、') + ' 合起来，和几个中三角形（③）一样大？'
        sol = '先都换成小三角形：' + pick.map(function (i) { return TAN[i].a }).join(' + ') + ' = ' + tot + ' 个小三角形；一个中三角形是 2 个小三角形，' + tot + ' 里有 ' + ans + ' 个 2。'
        key = 'qq:bi:' + pick.join('')
      }
    }
    return {
      topic: 'jianpin', variant: 'qq', stem: q, stemHTML: q + '<div>' + tanSVG() + '</div>', answer: ans, unit: '个', ansLabel: '答：', ansSuffix: d === 'L1' && /几块/.test(q) ? '块。' : '个。',
      solution: [{ tag: '想一想', text: '七巧板 7 块：5 个三角形（2 大、1 中、2 小）、1 个正方形、1 个平行四边形。' }, { tag: '比一比', text: sol }, { tag: '答', text: ans + '。' }],
      key: key
    }
  }

  /* ================= ② 数小三角形 ================= */
  /* 方格拼块：cells [[x, y]]，halves [[x, y, side]]（贴在格子外边的半格：side 0 上 1 右 2 下 3 左） */
  function growCells(k) {
    var cells = [[0, 0]], has = { '0,0': 1 }, g = 0
    while (cells.length < k && g++ < 200) {
      var c = U.pick(cells), dir = U.pick([[1, 0], [-1, 0], [0, 1], [0, -1]]), n = [c[0] + dir[0], c[1] + dir[1]]
      if (has[n]) continue
      has[n] = 1; cells.push(n)
    }
    var mx = Math.min.apply(null, cells.map(function (c) { return c[0] })), my = Math.min.apply(null, cells.map(function (c) { return c[1] }))
    return cells.map(function (c) { return [c[0] - mx, c[1] - my] })
  }
  function sanTris(cells, halves) {
    /* 每格两个三角形（对角线方向随格子），半格一个三角形 */
    var tris = []
    cells.forEach(function (c, i) {
      var x = c[0], y = c[1]
      if ((x + y) % 2 === 0) { tris.push([[x, y], [x + 1, y], [x + 1, y + 1]]); tris.push([[x, y], [x + 1, y + 1], [x, y + 1]]) }
      else { tris.push([[x + 1, y], [x + 1, y + 1], [x, y + 1]]); tris.push([[x, y], [x + 1, y], [x, y + 1]]) }
    })
    halves.forEach(function (h) {
      var x = h[0], y = h[1]
      if (h[2] === 0) tris.push([[x, y], [x + 1, y], [x, y - 1]])
      if (h[2] === 1) tris.push([[x + 1, y], [x + 1, y + 1], [x + 2, y + 1]])
      if (h[2] === 2) tris.push([[x, y + 1], [x + 1, y + 1], [x + 1, y + 2]])
      if (h[2] === 3) tris.push([[x, y], [x, y + 1], [x - 1, y]])
    })
    return tris
  }
  function trisSVG(tris) {
    var xs = [], ys = []
    tris.forEach(function (t) { t.forEach(function (p) { xs.push(p[0]); ys.push(p[1]) }) })
    var x0 = Math.min.apply(null, xs), y0 = Math.min.apply(null, ys), S = 26, P = 4
    var W = (Math.max.apply(null, xs) - x0) * S + 2 * P, H = (Math.max.apply(null, ys) - y0) * S + 2 * P
    var o = ['<svg class="fig-sjx" viewBox="0 0 ' + W + ' ' + H + '" width="' + W * 1.5 + '" height="' + H * 1.5 + '">']
    tris.forEach(function (t) { o.push('<polygon points="' + t.map(function (p) { return (P + (p[0] - x0) * S) + ',' + (P + (p[1] - y0) * S) }).join(' ') + '" fill="#fff" stroke="#000" stroke-width="1.4" stroke-linejoin="round"/>') })
    o.push('</svg>')
    return o.join('')
  }
  function genSan(s) {
    var d = s.difficulty || 'L1'
    var k = d === 'L1' ? R(2, 4) : d === 'L2' ? R(3, 5) : R(4, 7)
    var cells = growCells(k)
    if (cells.length !== k) return null
    var has = {}; cells.forEach(function (c) { has[c] = 1 })
    var halves = []
    var nh = d === 'L1' ? 0 : d === 'L2' ? R(1, 2) : R(2, 4)
    var cand = []
    cells.forEach(function (c) {
      ;[[0, -1, 0], [1, 0, 1], [0, 1, 2], [-1, 0, 3]].forEach(function (dd) { if (!has[[c[0] + dd[0], c[1] + dd[1]]]) cand.push([c[0], c[1], dd[2]]) })
    })
    cand = U.shuffled(cand)
    /* 半格之间不能叠在一起：占用的外侧格子不同 */
    var used = {}
    for (var i = 0; i < cand.length && halves.length < nh; i++) {
      var h = cand[i], out = h[2] === 0 ? [h[0], h[1] - 1] : h[2] === 1 ? [h[0] + 1, h[1]] : h[2] === 2 ? [h[0], h[1] + 1] : [h[0] - 1, h[1]]
      if (used[out]) continue
      used[out] = 1; halves.push(h)
    }
    if (halves.length !== nh) return null
    var tris = sanTris(cells, halves)
    var ans = tris.length
    var q = '下面的图形是由几个同样大小的小三角形拼成的？'
    return {
      topic: 'jianpin', variant: 'san', stem: q, stemHTML: q + '<div>' + trisSVG(tris) + '</div>', answer: ans, unit: '个', ansLabel: '答：', ansSuffix: '个。',
      solution: [
        { tag: '想一想', text: '一格一格数：每个小正方形被对角线分成 2 个小三角形' + (nh ? '，边上突出的半格各是 1 个' : '') + '。' },
        { tag: '数一数', text: k + ' 个小正方形是 ' + Array(k + 1).join('2 + ').replace(/ \+ $/, '') + ' = ' + 2 * k + ' 个' + (nh ? '，再加 ' + nh + ' 个半格：' + 2 * k + ' + ' + nh + ' = ' + ans + ' 个' : '') + '。' },
        { tag: '答', text: ans + ' 个。' }
      ],
      key: 'san:' + cells.map(function (c) { return c.join('.') }).join('_') + ':' + (halves.map(function (h) { return h.join('.') }).join('_') || '-')
    }
  }

  /* ================= ③ 哪两块拼成长方形 ================= */
  function norm(cs) {
    var mx = Math.min.apply(null, cs.map(function (c) { return c[0] })), my = Math.min.apply(null, cs.map(function (c) { return c[1] }))
    return cs.map(function (c) { return [c[0] - mx, c[1] - my] }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1] })
  }
  function syms(cs) {
    var out = [], seen = {}
    for (var f = 0; f < 2; f++) for (var r = 0; r < 4; r++) {
      var t = cs.map(function (c) { var x = f ? -c[0] : c[0], y = c[1]; for (var k = 0; k < r; k++) { var tmp = x; x = -y; y = tmp } return [x, y] })
      var n = norm(t), k2 = JSON.stringify(n)
      if (!seen[k2]) { seen[k2] = 1; out.push(n) }
    }
    return out
  }
  function canon(cs) { return syms(cs).map(function (x) { return JSON.stringify(x) }).sort()[0] }
  /* 两块能不能拼成一个长方形（不重叠、正好铺满） */
  function pairTiles(A, B) {
    var n = A.length + B.length
    for (var w = 1; w <= n; w++) {
      if (n % w) continue
      var h = n / w
      var okA = syms(A), okB = syms(B)
      for (var i = 0; i < okA.length; i++) for (var dx = 0; dx < w; dx++) for (var dy = 0; dy < h; dy++) {
        var occ = {}, fit = true
        okA[i].forEach(function (c) { var x = c[0] + dx, y = c[1] + dy; if (x >= w || y >= h || occ[x + ',' + y]) fit = false; occ[x + ',' + y] = 1 })
        if (!fit) continue
        for (var j = 0; j < okB.length; j++) for (var ex = 0; ex < w; ex++) for (var ey = 0; ey < h; ey++) {
          var good = true
          okB[j].forEach(function (c) { var x = c[0] + ex, y = c[1] + ey; if (x >= w || y >= h || occ[x + ',' + y]) good = false })
          if (good) return true
        }
      }
    }
    return false
  }
  function connected(cs) {
    var has = {}; cs.forEach(function (c) { has[c] = 1 })
    var seen = {}, st = [cs[0]]; seen[cs[0]] = 1
    while (st.length) { var c = st.pop();[[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (dd) { var n = [c[0] + dd[0], c[1] + dd[1]]; if (has[n] && !seen[n]) { seen[n] = 1; st.push(n) } }) }
    return Object.keys(seen).length === cs.length
  }
  function piecesSVG(ps) {
    var S = 16, gap = 18, P = 4, x = P, o = [], H = 0
    ps.forEach(function (cs) { var h = Math.max.apply(null, cs.map(function (c) { return c[1] })) + 1; H = Math.max(H, h) })
    var body = []
    ps.forEach(function (cs, i) {
      var w = Math.max.apply(null, cs.map(function (c) { return c[0] })) + 1
      body.push('<text x="' + (x + w * S / 2) + '" y="' + (P + H * S + 16) + '" font-size="13" text-anchor="middle">' + CI[i] + '</text>')
      cs.forEach(function (c) { body.push('<rect x="' + (x + c[0] * S) + '" y="' + (P + c[1] * S) + '" width="' + S + '" height="' + S + '" fill="#fff" stroke="#000" stroke-width="1.4"/>') })
      x += w * S + gap
    })
    var W = x - gap + P, HH = P + H * S + 22
    o.push('<svg class="fig-pin" viewBox="0 0 ' + W + ' ' + HH + '" width="' + W * 1.5 + '" height="' + HH * 1.5 + '">')
    return o.concat(body).concat(['</svg>']).join('')
  }
  function genPin(s) {
    var d = s.difficulty || 'L1'
    var w = d === 'L1' ? R(3, 4) : R(3, 5), h = d === 'L1' ? 2 : R(2, 3)
    /* 每行一刀：左边给 A，右边给 B；保证都连通、不是长方形本身 */
    var cut = []; for (var y = 0; y < h; y++) cut.push(R(1, w - 1))
    var A = [], B = []
    for (var y2 = 0; y2 < h; y2++) for (var x = 0; x < w; x++) (x < cut[y2] ? A : B).push([x, y2])
    if (!connected(A) || !connected(B)) return null
    if (cut.every(function (c) { return c === cut[0] }) && d !== 'L1') return null
    if (canon(A) === canon(B) && U.rand() < 0.5) return null
    /* 干扰块：和 A 或 B 一样多格、形状不同 */
    var dist = [], g = 0
    while (dist.length < 2 && g++ < 200) {
      var base = U.pick([A, B]).map(function (c) { return c.slice() })
      /* 挪动一格 */
      var i = R(0, base.length - 1), rem = base.splice(i, 1)[0]
      var has = {}; base.forEach(function (c) { has[c] = 1 })
      var nb = []
      base.forEach(function (c) { [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (dd) { var n = [c[0] + dd[0], c[1] + dd[1]]; if (!has[n] && !(n[0] === rem[0] && n[1] === rem[1])) nb.push(n) }) })
      if (!nb.length) continue
      base.push(U.pick(nb))
      if (!connected(base)) continue
      var cb = canon(base)
      if (cb === canon(A) || cb === canon(B) || dist.some(function (x2) { return canon(x2) === cb })) continue
      dist.push(norm(base))
    }
    if (dist.length < 2) return null
    var ps = U.shuffled([norm(A), norm(B), dist[0], dist[1]])
    /* 每块随机转一转 */
    ps = ps.map(function (p) { return U.pick(syms(p)) })
    var good = []
    for (var a = 0; a < 4; a++) for (var b = a + 1; b < 4; b++) if (pairTiles(ps[a], ps[b])) good.push([a, b])
    if (good.length !== 1) return null
    var ans = CI[good[0][0]] + CI[good[0][1]]
    var q = '从下面四块里选两块拼成一个长方形（可以转动、翻过来），选哪两块？'
    var keyP = ps.map(function (p) { return p.map(function (c) { return c.join('.') }).join('_') }).join('|')
    return {
      topic: 'jianpin', variant: 'pin', stem: q, stemHTML: q + '<div>' + piecesSVG(ps) + '</div>', answer: ans, unit: '', ansLabel: '答：选', ansSuffix: '。',
      ansFields: ['选'],
      solution: [
        { tag: '想一想', text: '先数格子：两块加起来的格数要能排成长方形；再看缺口，一块凸出来的地方正好补另一块凹进去的地方。' },
        { tag: '拼一拼', text: CI[good[0][0]] + '有 ' + ps[good[0][0]].length + ' 格、' + CI[good[0][1]] + '有 ' + ps[good[0][1]].length + ' 格，转一转正好拼成 ' + h + ' 行 ' + w + ' 列的长方形；别的两块怎么摆都拼不严。' },
        { tag: '答', text: ans + '。' }
      ],
      diagramHTML: '<div class="sol-diagram">' + rectSVG(w, h, cut) + '</div>',
      key: 'pin:' + keyP + ':' + ans
    }
  }
  function rectSVG(w, h, cut) {
    var S = 16, P = 4, o = ['<svg class="fig-pin" viewBox="0 0 ' + (w * S + 2 * P) + ' ' + (h * S + 2 * P) + '" width="' + (w * S + 2 * P) * 1.5 + '" height="' + (h * S + 2 * P) * 1.5 + '">']
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) o.push('<rect x="' + (P + x * S) + '" y="' + (P + y * S) + '" width="' + S + '" height="' + S + '" fill="' + (x < cut[y] ? '#ddd' : '#fff') + '" stroke="#000" stroke-width="1"/>')
    o.push('</svg>')
    return o.join('')
  }

  /* ================= ④ 剪一刀拼成长方形（画图作答，def: false） ================= */
  function gridPoly(pts, W, H, extra, cls) {
    var S = 16, P = 4, o = ['<svg class="' + (cls || 'fig-jp') + '" viewBox="0 0 ' + (W * S + 2 * P) + ' ' + (H * S + 2 * P) + '" width="' + (W * S + 2 * P) * 1.5 + '" height="' + (H * S + 2 * P) * 1.5 + '">']
    for (var x = 0; x <= W; x++) o.push('<line x1="' + (P + x * S) + '" y1="' + P + '" x2="' + (P + x * S) + '" y2="' + (P + H * S) + '" stroke="#aaa" stroke-width="0.6"/>')
    for (var y = 0; y <= H; y++) o.push('<line x1="' + P + '" y1="' + (P + y * S) + '" x2="' + (P + W * S) + '" y2="' + (P + y * S) + '" stroke="#aaa" stroke-width="0.6"/>')
    o.push('<polygon points="' + pts.map(function (q) { return (P + q[0] * S) + ',' + (P + q[1] * S) }).join(' ') + '" fill="none" stroke="#000" stroke-width="1.8"/>')
    ;(extra || []).forEach(function (e) { o.push(e.replace(/X\((\d+)\)/g, function (_, v) { return P + v * S }).replace(/Y\((\d+)\)/g, function (_, v) { return P + v * S })) })
    o.push('</svg>')
    return o.join('')
  }
  /* 梯形：上底 a、下底 a + 2k、高 h，两边一样斜。沿顶点那条竖格线剪下一个三角形（底 k、高 h），翻过来补到另一头，拼成 a + k 长、h 宽 */
  function genTi(d) {
    var up = U.rand() < 0.5 /* 短边在上 */
    var k = R(1, 3), a = R(1, 5), h = R(2, 5), w = a + k
    if (d === 'L3' ? w !== h : w <= h) return null
    var B = a + 2 * k
    if (B > 9) return null
    var pts = up ? [[k, 0], [k + a, 0], [B, h], [0, h]] : [[0, 0], [B, 0], [k + a, h], [k, h]]
    var shape = d === 'L3' ? '正方形' : '长方形'
    var q = '在格子图上，把这个梯形沿着竖的格子线剪一刀，再拼成一个' + shape + '（剪下来的可以转、可以翻过来）。画出剪的那一刀，再写出拼成的图形长几格、宽几格。'
    var cut = '<line x1="X(' + k + ')" y1="Y(0)" x2="X(' + k + ')" y2="Y(' + h + ')" stroke="#000" stroke-width="1.4" stroke-dasharray="4 3"/>'
    /* 拼好以后，剪下的三角形在右头：斜的虚线是接缝 */
    var seam = up
      ? '<line x1="X(' + a + ')" y1="Y(0)" x2="X(' + w + ')" y2="Y(' + h + ')" stroke="#000" stroke-width="1.4" stroke-dasharray="4 3"/>'
      : '<line x1="X(' + w + ')" y1="Y(0)" x2="X(' + a + ')" y2="Y(' + h + ')" stroke="#000" stroke-width="1.4" stroke-dasharray="4 3"/>'
    return {
      topic: 'jianpin', variant: 'jian', stem: q, stemHTML: q + '<div>' + gridPoly(pts, B, h) + '</div>',
      diagramHTML: '<div class="sol-diagram">' + gridPoly(pts, B, h, [cut]) + ' → ' + gridPoly([[0, 0], [w, 0], [w, h], [0, h]], w, h, [seam]) + '</div>',
      answer: w + ' ' + h, unit: '', ansLabel: '答：', ansSuffix: '', ansFields: ['长几格', '宽几格'], workLabel: '画一画', theme: 'ti',
      solution: [
        { tag: '想一想', text: '梯形左右两边一样斜。从短边的一个顶点沿竖格子线剪一刀，剪出一个直角三角形。' },
        { tag: '拼一拼', text: '把剪下的三角形翻过来，挪到另一头，斜边对上斜边，正好补成' + shape + '：短边 ' + a + ' 格，再加上三角形的 ' + k + ' 格，' + a + ' + ' + k + ' = ' + w + '，长 ' + w + ' 格；宽还是 ' + h + ' 格。' },
        { tag: '验一验', text: '剪下的也可以是另一头那个，或者从正中间剪开，拼成的都是长 ' + w + ' 格、宽 ' + h + ' 格。' },
        { tag: '答', text: '长 ' + w + ' 格，宽 ' + h + ' 格。' }
      ],
      key: 'jian:' + (up ? 'T' : 'D') + ':' + w + ':' + h + ':' + k
    }
  }
  function genJian(s) {
    var d = s.difficulty || 'L1'
    if (d !== 'L1' && U.rand() < 0.5) {
      for (var t = 0; t < 60; t++) { var ti = genTi(d); if (ti) return ti }
    }
    var w = d === 'L3' ? R(2, 4) : R(3, 6), h = d === 'L3' ? w : R(2, 4), k = R(1, Math.min(3, w - 1))
    if (d !== 'L3' && w <= h) return null /* 拼成的要是长方形，「长」要比「宽」长 */
    var left = U.rand() < 0.5
    /* 平行四边形：上边往右（或往左）错开 k 格 */
    var pts = left ? [[k, 0], [k + w, 0], [w, h], [0, h]] : [[0, 0], [w, 0], [w + k, h], [k, h]]
    var W = w + k, H = h
    var q = '在格子图上，把这个平行四边形剪一刀，再拼成一个' + (d === 'L3' ? '正方形' : '长方形') + '。画出剪的那一刀，再写出拼成的图形长几格、宽几格。'
    /* 从一个顶点沿竖格线剪到对边 */
    var cut = '<line x1="X(' + k + ')" y1="Y(0)" x2="X(' + k + ')" y2="Y(' + h + ')" stroke="#000" stroke-width="1.4" stroke-dasharray="4 3"/>'
    var after = gridPoly([[0, 0], [w, 0], [w, h], [0, h]], w, h, [], 'fig-jp')
    return {
      topic: 'jianpin', variant: 'jian', stem: q, stemHTML: q + '<div>' + gridPoly(pts, W, H) + '</div>',
      diagramHTML: '<div class="sol-diagram">' + gridPoly(pts, W, H, [cut]) + ' → ' + after + '</div>',
      answer: w + ' ' + h, unit: '', ansLabel: '答：', ansSuffix: '', ansFields: ['长几格', '宽几格'], workLabel: '画一画',
      solution: [
        { tag: '想一想', text: '长方形四个角都是直角。从平行四边形的一个顶点竖直往下（沿格线）剪一刀，剪出一个直角三角形。' },
        { tag: '拼一拼', text: '把剪下的三角形挪到另一头，斜边对上斜边，正好拼成长 ' + w + ' 格、宽 ' + h + ' 格的' + (w === h ? '正方形' : '长方形') + '（底边多长，长方形就多长）。' },
        { tag: '答', text: '长 ' + w + ' 格，宽 ' + h + ' 格。' }
      ],
      key: 'jian:' + (left ? 'L' : 'R') + ':' + w + ':' + h + ':' + k
    }
  }

  var TOPIC = {
    id: 'jianpin',
    no: '19',
    stage: 'L1B',
    name: '剪拼和七巧板',
    lesson: {
      v2: true,
      type: 'concept',
      think: { q: '用七巧板里的两个大三角形（①②）拼成一个正方形，这个正方形和几块正方形（⑥）一样大？', a: '4 块。两个大三角形是 4 + 4 = 8 个小三角形，一块正方形是 2 个小三角形，8 里有 4 个 2。' },
      title: '剪拼和七巧板 · 方法讲解',
      goal: '认识七巧板的七块和它们一样大的关系；数一个图形由几个小三角形拼成；从几块里挑出能拼成长方形的两块。剪一刀再拼：长方形、正方形四个角都是直角，竖着剪出直角再挪过去。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '一个平行四边形，剪一刀再拼一拼，能变成长方形吗？',
            '长方形四个角都是直角。从顶点竖直往下剪一刀，剪下一个直角三角形，挪到另一头，正好补成长方形。'
          ]
        },
        {
          kind: 'know',
          heading: '先认识',
          cards: [
            { title: '七巧板', text: '一个正方形分成 7 块：2 个大三角形、1 个中三角形、2 个小三角形、1 个正方形、1 个平行四边形。', figHTML: tanSVG() },
            { title: '比大小', text: '用小三角形当尺子：小三角形 1 个，中三角形、正方形、平行四边形都是 2 个，大三角形 4 个，一整副 16 个。' }
          ]
        },
        {
          kind: 'move',
          name: '七巧板比大小',
          tip: '都换成「几个小三角形」再比、再加。',
          steps: ['认出是哪一块。', '换成小三角形的个数：1、2 或 4。', '加起来，或者看里面有几个 2、几个 4。'],
          pitfall: '正方形、平行四边形、中三角形形状不同，可是一样大，都是 2 个小三角形。',
          variants: ['qq']
        },
        {
          kind: 'move',
          name: '数小三角形',
          tip: '一格一格数：一个小正方形是 2 个小三角形，突出来的半格是 1 个。',
          steps: ['先数有几个完整的小正方形。', '每个算 2 个。', '再加上边上的半格。'],
          pitfall: '别一个一个乱数：先按格子数，再加半格，不会漏也不会重。',
          variants: ['san']
        },
        {
          kind: 'move',
          name: '两块拼成长方形',
          tip: '凸出来的地方要正好补进凹下去的地方；可以转、可以翻。',
          steps: ['先数格子：两块合起来的格数要能排成几行几列。', '找一块的凸起和另一块的缺口，大小要一样。', '在纸上转一转、翻一翻，拼严了才算。'],
          pitfall: '格数对了还不够，缺口的形状要对得上。剪一刀拼长方形也一样：先剪出直角，再把剪下的那块挪过去补上；梯形剪下的三角形要翻过来再补。',
          variants: ['pin', 'jian']
        },
        {
          kind: 'pick',
          rows: [
            ['七巧板的几块合起来多大', '七巧板比大小', ['qq']],
            ['由几个小三角形拼成', '数小三角形', ['san']],
            ['选两块拼长方形', '两块拼成长方形', ['pin']],
            ['剪一刀拼成长方形', '两块拼成长方形', ['jian']]
          ]
        },
        { kind: 'chant', chant: '七巧板七块要记牢，五个三角一方一斜；小三角形当尺子，一二四来比大小；拼长方形找直角，凸凹对上才拼好。' }
      ]
    },
    variants: [
      { id: 'qq', setting: 'vJpQq', label: '七巧板比大小', idea: '都换成几个小三角形：小 1，中、正方形、平行四边形 2，大 4，一整副 16。', gen: retry(genQq) },
      { id: 'san', setting: 'vJpSan', label: '几个小三角形拼成', idea: '一个小正方形是 2 个小三角形，突出的半格是 1 个。', gen: retry(genSan) },
      { id: 'jian', setting: 'vJpJian', label: '剪一刀拼长方形（画图）', idea: '从顶点沿格线竖直剪一刀，剪下的直角三角形挪到另一头，斜边对斜边；平行四边形直接挪，梯形翻过来再补。', def: false, gen: retry(genJian) },
      { id: 'pin', setting: 'vJpPin', label: '两块拼长方形', idea: '格数能排成长方形，凸起正好补缺口；可以转、可以翻。', gen: retry(genPin, 500) }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '剪拼和七巧板练习'
    }
  }

  TOPIC._test = { TAN: TAN, area: area, pairTiles: pairTiles }
  root.SumSum.aoshu.topics.jianpin = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
