/**
 * 知识点「枚举（进阶）」（L1 进阶，对照学而思大白本一年级第 5 讲 简单枚举；拆题笔记 docs/dabaiben-1/05-简单枚举.md）。
 *
 * 普通课「枚举法初步」（meiju）讲了：排好顺序一组一组列（凑钱按大硬币个数、摆两位数按十位）、
 * 不回头只和后面的配（握手）。这一课只讲它没讲的。method，四招：
 *   第一招 从小到大写：取几张卡片凑一个和 —— 按最小的那张分类，每张都比前一张大；最小的几张加起来超了就停（kapian）。
 *   第二招 按位数分类：上升数、下降数有两位、三位、四位 —— 一类一类列，每类从小到大；0 的位置要小心（shengjiang）。
 *   第三招 画树形图：一天接一天，后一天去哪要看前一天 —— 第一步写在根上，后面每步分叉，数末梢（lvxing）。
 *   第四招 边画边打叉：谁不能排第几 —— 树形图从第 1 个位置排起，不合条件的枝打叉、不往下画，走不通的也打叉（paidui）。
 * 答案全部用程序穷举：kapian 枚举所有取法；shengjiang 枚举所有数字排列再挑单调的；
 * lvxing 枚举所有安排；paidui 枚举所有排法。key 带全部参数，tools/check-aoshu-gen.js 的 checkMeijujj 另写一套从 key 重算。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util

  function f2(x) { return Math.round(x * 100) / 100 }
  function retry(f, n) {
    return function (s) {
      for (var i = 0; i < (n || 60); i++) { var x = f(s); if (x) return x }
      return null
    }
  }
  function lazy(f) { var v = null; return function () { return v || (v = f()) } }
  function svgOpen(w, h, cls, k, style) {
    return '<svg' + (cls ? ' class="' + cls + '"' : '') + (style ? ' style="' + style + '"' : '') + ' viewBox="0 0 ' + f2(w) + ' ' + f2(h) + '" width="' + f2(w * (k || 2.4)) + '" height="' + f2(h * (k || 2.4)) + '">'
  }
  function txt(x, y, s, size, extra) {
    return '<text x="' + f2(x) + '" y="' + f2(y) + '" font-size="' + (size || 9) + '" text-anchor="middle"' + (extra || '') + '>' + s + '</text>'
  }
  function addUp(a) { return a.join(' + ') }
  var CN = ['零', '一', '两', '三', '四', '五', '六', '七', '八', '九']
  var PEOPLE = ['甲', '乙', '丙', '丁']
  var PLACES = ['A', 'B', 'C', 'D']

  /* ================= 画图工具 ================= */
  /* 一排数字卡片 */
  function cardsSVG(nums, cls, k, style) {
    var W = 10, H = 13, G = 3
    var w = nums.length * (W + G) - G + 4
    var body = ''
    nums.forEach(function (n, i) {
      var x = 2 + i * (W + G)
      body += '<rect x="' + x + '" y="2" width="' + W + '" height="' + H + '" rx="1.2" fill="#fff" stroke="#000" stroke-width="0.9"/>'
      body += txt(x + W / 2, 2 + H / 2 + 3.3, n, 9.5)
    })
    return svgOpen(w, H + 4, cls == null ? 'fig-mjk' : cls, k || 2.4, style) + body + '</svg>'
  }
  /* 打勾、打叉（画的，不靠字体） */
  function tick(x, y) {
    return '<path d="M' + f2(x - 2.6) + ' ' + f2(y) + 'l2 2.4l3.8 -5" fill="none" stroke="#000" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/>'
  }
  function cross(x, y) {
    return '<path d="M' + f2(x - 2.4) + ' ' + f2(y - 2.4) + 'l4.8 4.8M' + f2(x + 2.4) + ' ' + f2(y - 2.4) + 'l-4.8 4.8" stroke="#000" stroke-width="1.2" stroke-linecap="round"/>'
  }
  /*
   * 树形图（从左往右长）：nodes = [{ t: '甲', kids: [...], mark: 'x' | 'ok' }]，一个森林。
   * heads 是每一列上面的小标题（「第 1 天」…）。打叉的节点不再往下画。
   */
  function leafCount(n) { return n.kids && n.kids.length ? n.kids.reduce(function (a, c) { return a + leafCount(c) }, 0) : 1 }
  /* 森林按末梢数分成几列并排（每列最多 maxRows 行），省得一棵树又细又长 */
  function splitCols(forest, maxRows) {
    var cols = [[]], rows = 0
    forest.forEach(function (n) {
      var c = leafCount(n)
      if (rows && rows + c > maxRows) { cols.push([]); rows = 0 }
      cols[cols.length - 1].push(n)
      rows += c
    })
    return cols
  }
  function treeSVG(forest, heads, cls, k, style, maxRows) {
    var RH = 11, CW = 22, top = heads ? 14 : 4
    var cols = splitCols(forest, maxRows || 99)
    var body = '', ox = 0, Hmax = 0, rowsMax = 0
    cols.forEach(function (col) {
      var rows = 0, maxD = 0
      function place(n, d) {
        maxD = Math.max(maxD, d)
        if (n.kids && n.kids.length) {
          n.kids.forEach(function (c) { place(c, d + 1) })
          n.y = (n.kids[0].y + n.kids[n.kids.length - 1].y) / 2
        } else {
          n.y = top + rows * RH + RH / 2
          rows++
        }
        n.x = ox + 8 + d * CW
      }
      col.forEach(function (n) { place(n, 0) })
      function draw(n) {
        ;(n.kids || []).forEach(function (c) {
          body += '<path d="M' + f2(n.x + 5) + ' ' + f2(n.y) + 'L' + f2(c.x - 5) + ' ' + f2(c.y) + '" stroke="#000" stroke-width="0.7" fill="none"/>'
          draw(c)
        })
        body += txt(n.x, n.y + 3.2, n.t, 9)
        if (n.mark === 'x') body += cross(n.x + 9, n.y)
        if (n.mark === 'ok') body += tick(n.x + 9, n.y)
      }
      col.forEach(draw)
      if (heads) heads.forEach(function (h, i) { if (i <= maxD) body += txt(ox + 8 + i * CW, 8, h, 7, ' fill="#444"') })
      ox += 8 + maxD * CW + 20
      rowsMax = Math.max(rowsMax, rows)
    })
    var W = ox - 4, H = top + rowsMax * RH + 2
    return svgOpen(W, H, cls == null ? 'fig-mjt' : cls, k || 2.4, style) + body + '</svg>'
  }
  /* 解析里的树形图：一行约 3.6mm */
  function treeDiagram(forest, heads, maxRows) {
    var rows = Math.max.apply(null, splitCols(forest, maxRows).map(function (c) { return c.reduce(function (a, n) { return a + leafCount(n) }, 0) }))
    return '<div class="sol-diagram">' + treeSVG(forest, heads, '', 2.4, 'height:' + f2(5 + rows * 3.6) + 'mm;width:auto', maxRows) + '</div>'
  }
  /* 几行字（讲解页小图用） */
  function linesSVG(lines, cls, style) {
    var H = lines.length * 12 + 4, W = 0
    var body = ''
    lines.forEach(function (l, i) {
      W = Math.max(W, l.w)
      body += '<text x="3" y="' + (12 * i + 12) + '" font-size="9">' + l.s + '</text>'
      if (l.mark === 'x') body += cross(l.w - 2, 12 * i + 9)
      if (l.mark === 'ok') body += tick(l.w - 2, 12 * i + 9)
    })
    return svgOpen(W + 4, H, cls == null ? 'fig-mjb' : cls, 2.4, style) + body + '</svg>'
  }

  /* ================= ① 取卡片凑和（kapian） ================= */
  /* 1～N 里取 k 张、和是 S 的所有取法（每组从小到大） */
  function combos(N, k, S) {
    var out = []
    function go(start, left, sum, cur) {
      if (left === 0) { if (sum === S) out.push(cur.slice()); return }
      for (var v = start; v <= N; v++) {
        if (sum + v > S) break
        cur.push(v); go(v + 1, left - 1, sum + v, cur); cur.pop()
      }
    }
    go(1, k, 0, [])
    return out
  }
  function kaLevel(d) {
    if (d === 'L1') return { k: 3, N: [6, 9], cnt: [2, 4] }
    if (d === 'L2') return { k: 3, N: [7, 9], cnt: [4, 7] }
    return U.rand() < 0.5 ? { k: 3, N: [8, 9], cnt: [7, 10] } : { k: 4, N: [8, 9], cnt: [3, 6] }
  }
  function sumRange(a, k) { var s = 0; for (var i = 0; i < k; i++) s += a + i; return s }
  function genKapian(s) {
    var d = s.difficulty || 'L1'
    var L = kaLevel(d), k = L.k
    var N = U.randInt(L.N[0], L.N[1])
    var lo = sumRange(1, k), hi = sumRange(N - k + 1, k)
    var S = U.randInt(lo + 2, hi - 2)
    var all = combos(N, k, S)
    if (all.length < L.cnt[0] || all.length > L.cnt[1]) return null
    var cards = []
    for (var i = 1; i <= N; i++) cards.push(i)
    /* 解析：按最小的那张分类 */
    var rows = [], counts = []
    for (var a = 1; a <= N; a++) {
      var low = sumRange(a, k)
      if (low > S) { rows.push('最小是 ' + a + '：' + addUp(cardsFrom(a, k)) + ' = ' + low + '，已经比 ' + S + ' 大，后面都不行，停'); break }
      var mine = all.filter(function (c) { return c[0] === a })
      if (mine.length) {
        rows.push('最小是 ' + a + '：' + mine.map(function (c) { return addUp(c) }).join('、') + '（' + mine.length + ' 种）')
        counts.push(mine.length)
      } else {
        var top = [a]
        for (var j = N - k + 2; j <= N; j++) top.push(j)
        var mx = top.reduce(function (x, y) { return x + y }, 0)
        rows.push('最小是 ' + a + '：最大只能凑到 ' + addUp(top) + ' = ' + mx + '，不够 ' + S)
      }
    }
    var ans = all.length
    var stem = '有 ' + N + ' 张卡片，上面分别写着 1～' + N + '。从中取出 ' + k + ' 张，使这 ' + k + ' 张卡片上的数加起来是 ' + S + '。有几种不同的取法？'
    return {
      topic: 'meijujj',
      variant: 'kapian',
      stem: stem,
      stemHTML: stem + '<div>' + cardsSVG(cards) + '</div>',
      answer: ans,
      unit: '种',
      ansLabel: '答：一共有',
      ansSuffix: '种取法。',
      workLabel: '列一列',
      solution: [
        { tag: '想一想', text: '按最小的那张分类：最小是 1、是 2……每一种里，后一张都比前一张大，这样 ' + addUp(all[0]) + ' 和 ' + addUp(all[0].slice().reverse()) + ' 就不会写两遍。' },
        { tag: '列一列', text: rows.join('；') + '。' },
        { tag: '数一数', text: (counts.length > 1 ? addUp(counts) + ' = ' + ans : '一共 ' + ans) + '（种）。' },
        { tag: '验一验', text: '每一种加起来都是 ' + S + '，用的卡片都不超过 ' + N + ' ✓' },
        { tag: '答', text: '一共有 ' + ans + ' 种不同的取法。' }
      ],
      key: 'kapian:' + N + ':' + k + ':' + S
    }
  }
  function cardsFrom(a, k) { var r = []; for (var i = 0; i < k; i++) r.push(a + i); return r }

  /* ================= ② 上升数、下降数（shengjiang） ================= */
  /* 用 digits 摆上升数（up）或下降数，位数在 lens 里 */
  function monoNums(digits, up, lens) {
    var ds = digits.slice().sort(function (a, b) { return a - b })
    var out = []
    var n = ds.length
    for (var mask = 1; mask < (1 << n); mask++) {
      var pick = []
      for (var i = 0; i < n; i++) if (mask & (1 << i)) pick.push(ds[i])
      if (lens.indexOf(pick.length) < 0) continue
      if (!up) pick.reverse()
      if (pick[0] === 0) continue
      out.push(pick.join(''))
    }
    out.sort(function (a, b) { return a.length - b.length || (+a) - (+b) })
    return out
  }
  function sjLevel(d) {
    if (d === 'L1') return U.pick([{ m: 3, lens: 'all' }, { m: 4, lens: 2 }, { m: 4, lens: 3 }])
    if (d === 'L2') return U.pick([{ m: 4, lens: 'all' }, { m: 4, lens: 'all' }, { m: 5, lens: 2 }, { m: 5, lens: 3 }])
    return U.pick([{ m: 5, lens: 'all' }, { m: 5, lens: 'all' }, { m: 5, lens: 3 }, { m: 5, lens: 4 }])
  }
  var LEN_CN = { 2: '两位', 3: '三位', 4: '四位', 5: '五位' }
  function genShengjiang(s) {
    var d = s.difficulty || 'L1'
    var L = sjLevel(d)
    var up = U.rand() < 0.5
    var zero = U.rand() < 0.4
    var pool = [1, 2, 3, 4, 5, 6, 7, 8, 9]
    var digits = []
    for (var i = 0; i < (zero ? L.m - 1 : L.m); i++) digits.push(pool.splice(U.randInt(0, pool.length - 1), 1)[0])
    if (zero) digits.push(0)
    digits.sort(function (a, b) { return a - b })
    var lens = []
    if (L.lens === 'all') { for (var l = 2; l <= L.m; l++) lens.push(l) } else lens.push(L.lens)
    var nums = monoNums(digits, up, lens)
    var ans = nums.length
    if (ans < 2) return null
    if (d === 'L1' && ans > 8) return null
    var name = up ? '上升数' : '下降数'
    var defn = up
      ? '像 12、135、1349 这样，从左往右一个数字比一个数字大的数，叫「上升数」（至少两位）。'
      : '像 21、654、8532 这样，从左往右一个数字比一个数字小的数，叫「下降数」（至少两位）。'
    var ask = L.lens === 'all' ? '能摆出几个' + name + '？' : '能摆出几个' + LEN_CN[L.lens] + '的' + name + '？'
    var stem = defn + '用数字卡片 ' + digits.join('、') + ' 摆' + name + '（每张卡片最多用一次），' + ask
    var groups = lens.map(function (ln) {
      var g = nums.filter(function (x) { return x.length === ln })
      return { ln: ln, g: g }
    })
    var think = '按位数分类：' + lens.map(function (ln) { return LEN_CN[ln] }).join('、') + '一类一类列；每类里从小到大写，' + (up ? '数字一个比一个大' : '数字一个比一个小') + '，挑好几张卡片，摆法就只有一种。'
    var sol = [{ tag: '想一想', text: think }]
    if (zero) {
      sol.push(up
        ? { tag: '小心陷阱', text: '0 最小，在上升数里只能打头——0 打头的不算（像 035 其实是 35），所以 0 用不上。' }
        : { tag: '小心陷阱', text: '0 最小，在下降数里只能放在最后：' + nums.filter(function (x) { return /0$/.test(x) }).slice(0, 2).join('、') + ' 这些都算，别漏了。' })
    }
    sol.push({ tag: '列一列', text: groups.map(function (g) { return LEN_CN[g.ln] + '：' + (g.g.length ? g.g.join('、') : '没有') + '（' + g.g.length + ' 个）' }).join('；') + '。' })
    if (groups.length > 1) sol.push({ tag: '数一数', text: addUp(groups.map(function (g) { return g.g.length })) + ' = ' + ans + '（个）。' })
    sol.push({ tag: '答', text: '能摆出 ' + ans + ' 个' + (L.lens === 'all' ? '' : LEN_CN[L.lens] + '的') + name + '。' })
    return {
      topic: 'meijujj',
      variant: 'shengjiang',
      stem: stem,
      stemHTML: stem + '<div>' + cardsSVG(digits) + '</div>',
      answer: ans,
      unit: '个',
      ansLabel: '答：能摆出',
      ansSuffix: '个' + name + '。',
      workLabel: '列一列',
      solution: sol,
      key: 'shengjiang:' + (up ? 'up' : 'down') + ':' + digits.join(',') + ':' + (L.lens === 'all' ? 'all' : L.lens)
    }
  }

  /* ================= ③ 旅行安排（lvxing） ================= */
  /* cfg：d 天、p 个地方、first 第一天去 A、lastNot 最后一天不去 A、all 每个地方都要去 */
  function trips(cfg) {
    var out = []
    function ok(seq) {
      if (cfg.lastNot && seq[seq.length - 1] === 0) return false
      if (cfg.all) { for (var q = 0; q < cfg.p; q++) if (seq.indexOf(q) < 0) return false }
      return true
    }
    function go(seq) {
      if (seq.length === cfg.d) { out.push({ seq: seq.slice(), ok: ok(seq) }); return }
      for (var q = 0; q < cfg.p; q++) {
        if (seq.length === 0 && cfg.first && q !== 0) continue
        if (seq.length && seq[seq.length - 1] === q) continue
        seq.push(q); go(seq); seq.pop()
      }
    }
    go([])
    return out
  }
  var LX_CFG = {
    L1: [{ d: 3, p: 3, first: true }, { d: 3, p: 4, first: true }, { d: 3, p: 3, first: false, all: true }],
    L2: [{ d: 3, p: 3, first: false }, { d: 4, p: 3, first: true }, { d: 3, p: 4, first: true }],
    L3: [{ d: 4, p: 3, first: true, lastNot: true }, { d: 4, p: 3, first: true, all: true }, { d: 4, p: 3, first: true }, { d: 3, p: 3, first: false }]
  }
  function seqStr(seq) { return seq.map(function (q) { return PLACES[q] }).join('') }
  /* 把所有安排做成树形图；cond 为真时，最后一层标 ✓ / × */
  function tripTree(list, cond) {
    var forest = []
    list.forEach(function (it) {
      var lvl = forest
      it.seq.forEach(function (q, i) {
        var n = null
        for (var j = 0; j < lvl.length; j++) if (lvl[j].q === q) n = lvl[j]
        if (!n) { n = { q: q, t: PLACES[q], kids: [] }; lvl.push(n) }
        if (i === it.seq.length - 1 && cond) n.mark = it.ok ? 'ok' : 'x'
        lvl = n.kids
      })
    })
    return forest
  }
  /* 走路线：legs = 每一段有几条路，direct = 起点直接到终点有几条路 */
  var ROAD_LAB = [['a', 'b', 'c', 'd'], ['1', '2', '3', '4'], ['①', '②', '③', '④']]
  var DIRECT_LAB = ['x', 'y']
  var SPOTS = [['家', '公园', '学校'], ['家', '公园', '书店', '学校']]
  function routeList(legs, direct) {
    var out = []
    function go(i, cur) {
      if (i === legs.length) { out.push(cur.slice()); return }
      for (var r = 0; r < legs[i]; r++) { cur.push(r); go(i + 1, cur); cur.pop() }
    }
    go(0, [])
    for (var x = 0; x < direct; x++) out.push(['d' + x])
    return out
  }
  function routeTree(legs, direct) {
    function grow(i) {
      var kids = []
      for (var r = 0; r < legs[i]; r++) {
        var n = { t: ROAD_LAB[i][r], kids: i + 1 < legs.length ? grow(i + 1) : [] }
        if (i + 1 === legs.length) n.mark = 'ok'
        kids.push(n)
      }
      return kids
    }
    var f = grow(0)
    for (var x = 0; x < direct; x++) f.push({ t: DIRECT_LAB[x], kids: [], mark: 'ok' })
    return f
  }
  function routeSVG(legs, direct, names, cls, style) {
    var BW = 24, GAP = 46, Y = 22
    var body = '', xs = []
    names.forEach(function (nm, i) { xs.push(4 + i * (BW + GAP)) })
    legs.forEach(function (k, i) {
      var x1 = xs[i] + BW, x2 = xs[i + 1]
      for (var r = 0; r < k; r++) {
        var off = (r - (k - 1) / 2) * 13
        var cy = Y + off * 2
        body += '<path d="M' + x1 + ' ' + Y + 'Q' + f2((x1 + x2) / 2) + ' ' + f2(cy) + ' ' + x2 + ' ' + Y + '" fill="none" stroke="#000" stroke-width="0.8"/>'
        body += '<rect x="' + f2((x1 + x2) / 2 - 3.6) + '" y="' + f2(Y + off - 4) + '" width="7.2" height="8" fill="#fff"/>'
        body += txt((x1 + x2) / 2, Y + off + 2.8, ROAD_LAB[i][r], 7.5)
      }
    })
    var H = Y + 30
    for (var x = 0; x < direct; x++) {
      var x1 = xs[0] + BW / 2, x2 = xs[xs.length - 1] + BW / 2
      var cy = Y + 44 + x * 18
      body += '<path d="M' + x1 + ' ' + (Y + 5) + 'Q' + f2((x1 + x2) / 2) + ' ' + cy + ' ' + x2 + ' ' + (Y + 5) + '" fill="none" stroke="#000" stroke-width="0.8" stroke-dasharray="' + (x ? '2.5 1.5' : 'none') + '"/>'
      var my = (Y + 5 + cy) / 2
      body += '<rect x="' + f2((x1 + x2) / 2 - 3.6) + '" y="' + f2(my - 4.5) + '" width="7.2" height="8" fill="#fff"/>'
      body += txt((x1 + x2) / 2, my + 2.3, DIRECT_LAB[x], 7.5)
      H = Math.max(H, my + 8)
    }
    names.forEach(function (nm, i) {
      body += '<rect x="' + xs[i] + '" y="' + (Y - 6) + '" width="' + BW + '" height="12" rx="2" fill="#fff" stroke="#000" stroke-width="1"/>'
      body += txt(xs[i] + BW / 2, Y + 3, nm, 8)
    })
    var W = xs[xs.length - 1] + BW + 4
    return svgOpen(W, H, cls == null ? 'fig-mjr' : cls, 2.4, style) + body + '</svg>'
  }
  var RT_LV = {
    L1: function () { return { legs: [U.randInt(2, 4), U.randInt(2, 3)], direct: 0 } },
    L2: function () {
      if (U.rand() < 0.6) return { legs: [U.randInt(2, 4), U.randInt(2, 4)], direct: 0 }
      return { legs: U.shuffled([2, 2, U.pick([2, 3])]), direct: 0 }
    },
    L3: function () {
      if (U.rand() < 0.5) return { legs: [U.randInt(2, 4), U.randInt(2, 4)], direct: U.randInt(1, 2) }
      return { legs: U.shuffled([2, 2, U.pick([2, 3])]), direct: U.randInt(1, 2) }
    }
  }
  function genRoute(s) {
    var d = s.difficulty || 'L1'
    var R = (RT_LV[d] || RT_LV.L1)()
    var legs = R.legs, direct = R.direct
    var list = routeList(legs, direct)
    var ans = list.length
    if (ans > 14 || ans < 4) return null
    var names = SPOTS[legs.length - 2]
    var segs = legs.map(function (k, i) { return names[i] + '到' + names[i + 1] + '有 ' + k + ' 条路' })
    var stem = '看图，' + segs.join('，') + (direct ? '，' + names[0] + '还有 ' + direct + ' 条路直接通到' + names[names.length - 1] : '') + '。从' + names[0] + '去' + names[names.length - 1] + '（不走回头路），一共有几种不同的走法？'
    /* 解析：先按第 1 段走哪条分类 */
    var after = 1
    for (var i = 1; i < legs.length; i++) after *= legs[i]
    var per = []
    for (var r = 0; r < legs[0]; r++) per.push(after)
    var think = '一段接一段，画树形图：第 1 段的 ' + legs[0] + ' 条路写在最左边，每条后面接着分叉。'
    var tail
    if (legs.length === 3) {
      tail = '第 1 段走 a 路到' + names[1] + '以后：' + names[1] + '到' + names[2] + '有 ' + legs[1] + ' 条，每条后面又分 ' + legs[2] + ' 叉，' + addUp(Array(legs[1]).fill(legs[2])) + ' = ' + after + '（种）；第 1 段走别的路也一样，各 ' + after + ' 种'
    } else {
      tail = '第 1 段走 a 路到' + names[1] + '以后，后面有 ' + legs[1] + ' 条路，就是 ' + legs[1] + ' 种；第 1 段走别的路也一样，各 ' + legs[1] + ' 种'
    }
    var sum = addUp(per) + ' = ' + (after * legs[0])
    var sol = [
      { tag: '想一想', text: think + (direct ? '直接通过去的路自己算一类。' : '') },
      { tag: '画一画', text: tail + '。' },
      { tag: '数一数', text: '经过' + names[1] + '的：' + sum + '（种）' + (direct ? '；再加上直接走的 ' + direct + ' 条：' + (after * legs[0]) + ' + ' + direct + ' = ' + ans + '（种）' : '') + '。' },
      { tag: '答', text: '一共有 ' + ans + ' 种不同的走法。' }
    ]
    var heads = legs.map(function (_, i) { return '第 ' + (i + 1) + ' 段' })
    return {
      topic: 'meijujj',
      variant: 'lvxing',
      stem: stem,
      stemHTML: stem + '<div>' + routeSVG(legs, direct, names) + '</div>',
      answer: ans,
      unit: '种',
      ansLabel: '答：一共有',
      ansSuffix: '种走法。',
      workLabel: '画一画',
      diagramHTML: treeDiagram(routeTree(legs, direct), heads, 6),
      solution: sol,
      key: 'route:' + legs.join(',') + ':' + direct
    }
  }
  function dayHeads(d) { var h = []; for (var i = 1; i <= d; i++) h.push('第 ' + i + ' 天'); return h }
  function genLvxing(s) {
    if (U.rand() < 0.5) return genRoute(s)
    var d = s.difficulty || 'L1'
    var cfg = U.pick(LX_CFG[d] || LX_CFG.L1)
    var list = trips(cfg)
    var good = list.filter(function (x) { return x.ok })
    var ans = good.length
    var who = U.pickTwoNames()[0]
    var pls = PLACES.slice(0, cfg.p).join('、')
    var cond = cfg.lastNot || cfg.all
    var stem = who + '打算用 ' + cfg.d + ' 天去 ' + pls + ' ' + CN[cfg.p] + '个地方玩，每天去一个地方，相邻两天不能去同一个地方' +
      (cfg.all ? '，' + CN[cfg.p] + '个地方都要去到' : '（不一定每个地方都去）') + '。' +
      (cfg.first ? '第 1 天去 A' + (cfg.lastNot ? '，最后一天不去 A' : '') + '，' : '') + '一共有几种不同的安排方法？'
    /* 按第 2 天（不固定第 1 天时按第 1 天）分组数 */
    var gi = cfg.first ? 1 : 0
    var groups = []
    for (var q = 0; q < cfg.p; q++) {
      var g = good.filter(function (x) { return x.seq[gi] === q })
      if (g.length) groups.push({ q: q, g: g })
    }
    var sol = [
      { tag: '想一想', text: '后一天去哪要看前一天，一行一行列容易乱：画树形图。' + (cfg.first ? '第 1 天的 A 写在最左边，' : '第 1 天 ' + pls + ' 都能去，写成 ' + cfg.p + ' 棵树，') + '往后每天分叉，只画和前一天不一样的地方。' },
      { tag: '画一画', text: '树形图的末梢从上往下读：' + list.map(function (x) { return seqStr(x.seq) + (cond ? (x.ok ? ' ✓' : ' ×') : '') }).join('、') + '。' + (cond ? (cfg.lastNot ? '最后一天是 A 的打叉。' : '没有' + CN[cfg.p] + '个地方都去到的打叉。') : '') },
      { tag: '数一数', text: '第 ' + (gi + 1) + ' 天去 ' + groups.map(function (x) { return PLACES[x.q] + ' 的 ' + x.g.length + ' 种' }).join('，') + '：' + (groups.length > 1 ? addUp(groups.map(function (x) { return x.g.length })) + ' = ' + ans : ans) + '（种）。' },
      { tag: '答', text: '一共有 ' + ans + ' 种不同的安排方法。' }
    ]
    return {
      topic: 'meijujj',
      variant: 'lvxing',
      stem: stem,
      answer: ans,
      unit: '种',
      ansLabel: '答：一共有',
      ansSuffix: '种安排方法。',
      workLabel: '画一画',
      diagramHTML: treeDiagram(tripTree(list, cond), dayHeads(cfg.d), 6),
      solution: sol,
      key: 'lvxing:' + cfg.d + ':' + cfg.p + ':' + (cfg.first ? 'f' : '') + (cfg.lastNot ? 'l' : '') + (cfg.all ? 'a' : '')
    }
  }

  /* ================= ④ 排队有条件（paidui） ================= */
  /* ban[i] = 第 i 个人不能排的位置（0 起）列表 */
  function perms(n) {
    var out = []
    function go(cur, used) {
      if (cur.length === n) { out.push(cur.slice()); return }
      for (var i = 0; i < n; i++) if (!used[i]) { used[i] = 1; cur.push(i); go(cur, used); cur.pop(); used[i] = 0 }
    }
    go([], [])
    return out
  }
  function banned(ban, who, j) { return ban[who].indexOf(j) >= 0 }
  /* 排法：pos[j] = 第 j 个位置上是谁 */
  function lineups(n, ban) {
    return perms(n).filter(function (pos) {
      return pos.every(function (who, j) { return !banned(ban, who, j) })
    })
  }
  /* 边画边打叉的树：从第 1 个位置排起 */
  function pruneTree(n, ban) {
    function grow(pos, used) {
      var j = pos.length
      var kids = []
      for (var i = 0; i < n; i++) {
        if (used[i]) continue
        var node = { t: PEOPLE[i], kids: [] }
        if (banned(ban, i, j)) node.mark = 'x'
        else if (j === n - 1) node.mark = 'ok'
        else {
          used[i] = 1; pos.push(i)
          node.kids = grow(pos, used)
          pos.pop(); used[i] = 0
        }
        kids.push(node)
      }
      return kids
    }
    return grow([], [])
  }
  var PD_LV = { L1: { n: 3, r: [1, 3], cnt: [2, 4] }, L2: { n: 4, r: [2, 3], cnt: [8, 16] }, L3: { n: 4, r: [3, 4], cnt: [6, 13] } }
  function banText(ban, n) {
    var parts = []
    for (var i = 0; i < n; i++) {
      if (!ban[i].length) continue
      var ps = ban[i].slice().sort()
      parts.push(PEOPLE[i] + '不排在第 ' + ps.map(function (x) { return x + 1 }).join(' 个，也不排在第 ') + ' 个')
    }
    return parts
  }
  function genPaidui(s) {
    var d = s.difficulty || 'L1'
    var L = PD_LV[d] || PD_LV.L1
    var n = L.n, r = U.randInt(L.r[0], L.r[1])
    var ban = []
    for (var i = 0; i < n; i++) ban.push([])
    var own = U.rand() < 0.4
    if (own) {
      U.shuffled(PEOPLE.slice(0, n).map(function (_, i) { return i })).slice(0, r).forEach(function (w) { ban[w].push(w) })
    } else {
      var tries = 0
      for (var c = 0; c < r && tries < 50; tries++) {
        var w = U.randInt(0, n - 1), j = U.randInt(0, n - 1)
        if (ban[w].indexOf(j) >= 0 || ban[w].length >= 2) continue
        ban[w].push(j); c++
      }
      if (c < r) return null
    }
    ban.forEach(function (b) { b.sort() })
    var good = lineups(n, ban)
    var ans = good.length
    if (ans < L.cnt[0] || ans > L.cnt[1]) return null
    var rules = banText(ban, n)
    var stem = PEOPLE.slice(0, n).join('、') + ' ' + n + ' 名同学从左到右排成一行。' + rules.join('；') + '。一共有几种不同的排法？'
    var groups = []
    for (var p = 0; p < n; p++) groups.push({ p: p, g: good.filter(function (x) { return x[0] === p }) })
    function line(x) { return x.map(function (i) { return PEOPLE[i] }).join('') }
    var live = groups.filter(function (x) { return !banned(ban, x.p, 0) })
    var sol = [
      { tag: '想一想', text: '画树形图，从第 1 个位置排起：谁不能站这一个，就在他上面打叉，不往下画；排到后面没人能站、或者正好站错的那一枝，也打叉。' },
      { tag: '列一列', text: groups.map(function (x) {
        if (banned(ban, x.p, 0)) return '第 1 个排' + PEOPLE[x.p] + ' ×（' + PEOPLE[x.p] + '不排第 1 个）'
        return '第 1 个排' + PEOPLE[x.p] + '：' + (x.g.length ? x.g.map(line).join('、') : '后面都走不通 ×') + '（' + x.g.length + ' 种）'
      }).join('；') + '。' },
      { tag: '数一数', text: (live.length > 1 ? addUp(live.map(function (x) { return x.g.length })) + ' = ' + ans : ans) + '（种）。' },
      { tag: '验一验', text: '每一种都对着条件看一遍：' + rules.join('，').replace(/不排在/g, '都没排在') + ' ✓' },
      { tag: '答', text: '一共有 ' + ans + ' 种不同的排法。' }
    ]
    var q = {
      topic: 'meijujj',
      variant: 'paidui',
      stem: stem,
      answer: ans,
      unit: '种',
      ansLabel: '答：一共有',
      ansSuffix: '种排法。',
      workLabel: '画一画',
      solution: sol,
      key: 'paidui:' + n + ':' + ban.map(function (b) { return b.join('') }).join(',')
    }
    if (n === 3) {
      q.diagramHTML = treeDiagram(pruneTree(n, ban), ['第 1 个', '第 2 个', '第 3 个'], 6)
    }
    return q
  }

  /* ================= 拓展想一想：青蛙跳回 A ================= */
  function frog(p, jumps) {
    var c = 0
    function go(at, left) {
      if (left === 0) { if (at === 0) c++; return }
      for (var q = 0; q < p; q++) if (q !== at) go(q, left - 1)
    }
    go(0, jumps)
    return c
  }

  /* ================= 讲解页的图 ================= */
  var HOOK_FIG = lazy(function () { return cardsSVG([1, 2, 3, 4, 5, 6, 7, 8], '', 2.4, 'height:9mm;width:auto') })
  /* 第一招：1～8 取 3 张和是 9 */
  var M1_FIG = lazy(function () {
    return linesSVG([
      { s: '最小是 1：1 2 6，1 3 5', w: 112 },
      { s: '最小是 2：2 3 4', w: 80 },
      { s: '最小是 3：3 4 5 = 12', w: 104, mark: 'x' }
    ], '', 'height:15mm;width:auto')
  })
  /* 第二招：1、2、3、4 的上升数 */
  var M2_FIG = lazy(function () {
    var cols = [['两位', ['12', '13', '14', '23', '24', '34']], ['三位', ['123', '124', '134', '234']], ['四位', ['1234']]]
    var body = ''
    cols.forEach(function (c, i) {
      var x = 4 + i * 30
      body += txt(x + 12, 10, c[0], 8.5, ' font-weight="700"')
      c[1].forEach(function (v, j) { body += txt(x + 12, 22 + j * 10, v, 8.5) })
      body += txt(x + 12, 88, c[1].length + ' 个', 8, ' fill="#444"')
      if (i) body += '<path d="M' + (x - 1) + ' 3v86" stroke="#000" stroke-width="0.5" stroke-dasharray="1.5 1.2"/>'
    })
    return svgOpen(96, 92, '', 2.4, 'height:26mm;width:auto') + body + '</svg>'
  })
  /* 第三招：3 天，第 1 天去 A */
  var M3_FIG = lazy(function () {
    return treeSVG(tripTree(trips({ d: 3, p: 3, first: true }), false), dayHeads(3), '', 2.4, 'height:22mm;width:auto')
  })
  /* 第四招：甲不排第 1 个、乙不排第 2 个、丙不排第 3 个 */
  var M4_FIG = lazy(function () {
    return treeSVG(pruneTree(3, [[0], [1], [2]]), ['第 1 个', '第 2 个', '第 3 个'], '', 2.4, 'height:27mm;width:auto')
  })

  var TOPIC = {
    id: 'meijujj',
    no: '50',
    stage: 'L1',
    name: '枚举（进阶）',
    lesson: {
      v2: true,
      type: 'method',
      title: '枚举（进阶）· 方法讲解',
      goal: '题目绕起来也能不重不漏：取卡片凑和从小到大写；上升数按位数分类；一步接一步的画树形图；有条件的边画边打叉。',
      think: {
        q: '一只青蛙在 A、B、C 三片荷叶之间跳，每次跳到另一片荷叶上。从 A 起跳，跳 4 次正好回到 A，有几种跳法？',
        a: '画树形图：第 1 跳去 B 或 C，往后每跳分两叉；第 4 跳要回到 A，所以第 3 跳不能落在 A。ABABA、ABACA、ABCBA、ACABA、ACACA、ACBCA，一共 6 种。'
      },
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '「枚举法初步」那一课学过：排好顺序一组一组列，不回头只和后面的配。',
            '可是：从 1～8 里取 3 张卡片凑成 9；上升数有两位、三位、四位；三天旅行第二天去哪要看第一天；排队时有人不能站某个位置……又该怎么列才不重不漏？'
          ],
          figHTML: HOOK_FIG()
        },
        {
          kind: 'move',
          name: '从小到大写',
          tip: '取几张卡片凑一个和：按最小的那张分类，每张都比前一张大。',
          steps: [
            '最小是 1：第二张从 2 开始试，第三张比第二张大，凑够和就记下。',
            '最小是 2、是 3……一类一类往下列。',
            '最小的几张加起来已经超过和了，后面都不行，停。'
          ],
          pitfall: '1 + 2 + 6 和 2 + 6 + 1 是同一种取法：只写从小到大的那一种。',
          figHTML: M1_FIG(),
          variants: ['kapian']
        },
        {
          kind: 'move',
          name: '按位数分类',
          tip: '上升数、下降数可以是两位、三位、四位：先按位数分类，一类一类列。',
          steps: [
            '分成两位、三位、四位……几类。',
            '每类里挑几张卡片，按从小到大（下降数从大到小）摆，摆法只有一种。',
            '每类按从小到大写完，再把几类的个数加起来。'
          ],
          pitfall: '0 最小：上升数里 0 只能打头，用不上；下降数里 0 只能放最后，10、40 都算。',
          figHTML: M2_FIG(),
          variants: ['shengjiang']
        },
        {
          kind: 'move',
          name: '画树形图',
          tip: '一天接一天、一段接一段，后一步怎么走要看前一步：画树形图，第一步写在最左边，往后每步分叉。',
          steps: [
            '第 1 天去的地方（第 1 段的几条路）写在最左边。',
            '往右分叉：第 2 天能去哪就画几根树枝，和前一天一样的不画。',
            '一直画到最后一天，数一数末梢有几个，就是几种。'
          ],
          pitfall: '每一枝都要画到最后一天；数的时候只数末梢，别把中间的也数进去。',
          figHTML: M3_FIG(),
          variants: ['lvxing']
        },
        {
          kind: 'move',
          name: '边画边打叉',
          tip: '谁不能排第几个：树形图从第 1 个位置排起，不行的马上打叉。',
          steps: [
            '第 1 个位置：谁不能站，就在他上面打叉，这一枝不往下画。',
            '接着排第 2 个、第 3 个，每一步都看一看条件。',
            '排到后面没人能站的那一枝也打叉；最后数打勾的。'
          ],
          pitfall: '画到最后一个人，他正好站在不能站的位置——这一枝也要打叉，别数进去。',
          figHTML: M4_FIG(),
          variants: ['paidui']
        },
        {
          kind: 'pick',
          rows: [
            ['取几张卡片，加起来是几', '从小到大写', ['kapian']],
            ['上升数、下降数', '按位数分类', ['shengjiang']],
            ['一步接一步（几天去哪、几段路）', '画树形图', ['lvxing']],
            ['谁不能排第几个', '边画边打叉', ['paidui']]
          ]
        },
        { kind: 'chant', chant: '取卡片，从小到大写；上升数，按位数分类；一步接一步，画棵树；有条件，边画边打叉。' }
      ]
    },
    variants: [
      { id: 'kapian', setting: 'vMjjKa', label: '取卡片凑和', idea: '按最小的那张分类，每张都比前一张大地往后写；最小的几张加起来已经超了，就停。', gen: retry(genKapian, 80) },
      { id: 'shengjiang', setting: 'vMjjSj', label: '上升数和下降数', idea: '按位数分类，两位、三位、四位一类一类列，每类从小到大写；上升数用不上 0，下降数的 0 只能放最后。', gen: retry(genShengjiang, 80) },
      { id: 'lvxing', setting: 'vMjjLx', label: '一步接一步（旅行、走路线）', idea: '画树形图：第一步写在最左边，往后每步分叉（只画能走的）；数末梢有几个，直接通过去的路另算一类加上。', gen: retry(genLvxing, 20) },
      { id: 'paidui', setting: 'vMjjPd', label: '排队有条件', idea: '从第 1 个位置排起画树形图，谁不能站这儿就打叉、不往下画；走不通的那枝也打叉，数打勾的。', gen: retry(genPaidui, 120) }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '枚举（进阶）· ' + U.DIFF_LABEL[s.difficulty || 'L1']
    }
  }
  TOPIC._test = {
    combos: combos, monoNums: monoNums, trips: trips, lineups: lineups, pruneTree: pruneTree, frog: frog,
    cardsSVG: cardsSVG, treeSVG: treeSVG, tripTree: tripTree, routeList: routeList, routeSVG: routeSVG
  }
  root.SumSum.aoshu.topics.meijujj = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
