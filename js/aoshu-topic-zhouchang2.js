/**
 * 知识点「巧求周长」（二年级下 20，对照学而思秘籍 4 级第 7 讲例 4～6，练 10～17、巅峰；拆题笔记 docs/l2/二下-20-巧求周长.md）。
 * method 两招：平移成长方形，凹进去的多两条（ping）；拼一次少两条边，剪一刀多两条边（pin、jian）。画图借「周长」那课的 poly。
 * 独立自检 tools/check-aoshu-gen.js 的 checkZhouchang2。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('zhouchang2', v, o) }
  var G = root.SumSum.aoshu.topics.zhouchang._test
  function X(a, b) { return a + ' × ' + b + ' = ' + a * b }
  function D(a, b) { return a + ' ÷ ' + b + ' = ' + a / b }
  /* 从左上角顺时针走一圈的台阶形；ws 每级多宽，hs 每级多高，flip 左右翻过来 */
  function stairs(ws, hs, flip) { var p = [[0, 0]], x = 0, y = 0, i; ws.forEach(function (w, j) { x += w; p.push([x, y]); y += hs[j]; p.push([x, y]) }); p.push([0, y]); if (flip) { var W = x; p = p.map(function (q) { return [W - q[0], q[1]] }).reverse() } return p }
  /* 上面有几个缺口（tops：每一段 [宽, 高低]，0 是最高） */
  function notch(tops, H) { var p = [], x = 0; tops.forEach(function (t) { p.push([x, t[1]]); x += t[0]; p.push([x, t[1]]) }); p.push([x, H], [0, H]); return p }
  /* 标总长、总宽，再标几条指定的边 */
  function show(p, W, H, more, lw, lh) {
    var L = p.map(function (a, i) { var b = p[(i + 1) % p.length], k = a.join() + '>' + b.join(); if (more && more[k]) return more[k]; if (a[1] === b[1] && Math.abs(a[0] - b[0]) === W && a[1] === H) return lw == null ? W : lw; if (a[0] === b[0] && Math.abs(a[1] - b[1]) === H) return lh == null ? H : lh; return '' })
    return G.poly(p, L, { h: 58, w: 120 })
  }
  function parts(n, lo, hi) { var o = []; for (var i = 0; i < n; i++) o.push(R(lo, hi)); return o }
  function sum(a) { return a.reduce(function (x, y) { return x + y }, 0) }

  function genPing(s) {
    var d = s.difficulty, f = U.pick(d === 'L1' ? ['tai', 'tai', 'tu'] : d === 'L2' ? ['ao', 'tai', 'ao', 'tu'] : ['ao2', 'ao', 'dao', 'dao']), W, H, p, n, P
    if (f === 'tai' || f === 'dao') {
      n = R(2, d === 'L1' ? 3 : 5); var ws = parts(n, 2, 5), hs = parts(n, 1, 4); W = sum(ws); H = sum(hs); if (W < H * 0.8 || W > 3.5 * H) return null
      p = stairs(ws, hs, U.rand() < 0.5); P = 2 * (W + H)
      if (f === 'dao') { var aw = U.rand() < 0.5; return mk('ping', { theme: f, stem: '这个台阶形的周长是 ' + P + ' 厘米。标「？」的边长几厘米？', fig: show(p, W, H, null, aw ? '？' : W, aw ? H : '？'), ans: aw ? W : H, unit: '厘米', label: '长', suffix: '厘米。', sol: [['平移', '把台阶的横边都推到最上面，竖边都推到最外面，就变成一个长方形，周长不变。'], ['第 1 步', '周长的一半：' + D(P, 2) + '（厘米）。'], ['第 2 步', (W + H) + ' − ' + (aw ? H : W) + ' = ' + (aw ? W : H) + '（厘米）。']], key: f + ':' + ws + '|' + hs + aw }) }
      return mk('ping', { theme: f, stem: '这个图形每个角都是直角。它的周长是几厘米？（图上的数都是厘米）', fig: show(p, W, H), ans: P, unit: '厘米', label: '周长是', suffix: '厘米。', sol: [['平移', '把横着的短边都推到最上面，合起来是 ' + W + '；竖着的短边都推到最外面，合起来是 ' + H + '。'], ['变一变', '变成长 ' + Math.max(W, H) + '、宽 ' + Math.min(W, H) + ' 的长方形，周长一点没变。'], ['列算式', '(' + W + ' + ' + H + ') × 2 = ' + P + '（厘米）。'], ['小心陷阱', '缺了一块，周长并没有变短。']], dia: G.rect(W, H, W, H, { h: 34, cls: 'fig-e1' }), key: f + ':' + ws + '|' + hs })
    }
    if (f === 'tu') { /* 凸字形：平移后也是长方形 */
      var a = R(2, 5), b = R(2, 6), c = R(2, 5), u = R(1, 4), v = R(2, 5); W = a + b + c; H = u + v; if (W > 3.5 * H) return null
      p = [[a, 0], [a + b, 0], [a + b, u], [W, u], [W, H], [0, H], [0, u], [a, u]]; P = 2 * (W + H)
      var m = {}; m[[a, 0].join() + '>' + [a + b, 0].join()] = ''
      var L = ['', u, '', v, W, '', '', '']
      return mk('ping', { theme: f, stem: '这个「凸」字形每个角都是直角，左右一样高。它的周长是几厘米？（图上的数都是厘米）', fig: G.poly(p, L, { h: 58, w: 120 }), ans: P, unit: '厘米', label: '周长是', suffix: '厘米。', sol: [['平移', '把两边的横边往上推，和中间的横边连起来，正好是 ' + W + '；竖边往外推，一边是 ' + u + ' + ' + v + ' = ' + H + '。'], ['列算式', '(' + W + ' + ' + H + ') × 2 = ' + P + '（厘米）。']], dia: G.rect(W, H, W, H, { h: 34, cls: 'fig-e1' }), key: f + ':' + [a, b, c, u, v] })
    }
    /* 凹字形：缺口深 e，多两条 */
    var two = f === 'ao2', e = R(1, 5), e2 = R(1, 5), k = two ? 5 : 3, w = parts(k, 2, 4); W = sum(w); H = Math.max(e, two ? e2 : 0) + R(2, 5); if (W > 3.5 * H || W < H * 0.8) return null
    var tops = w.map(function (x, i) { return [x, i % 2 ? (i === 1 ? e : e2) : 0] })
    p = notch(tops, H); P = 2 * (W + H) + 2 * e + (two ? 2 * e2 : 0)
    var L2 = p.map(function () { return '' }); L2[1] = e; if (two) L2[5] = e2; L2[p.length - 2] = W; L2[p.length - 1] = H
    return mk('ping', { theme: f, stem: '这个图形每个角都是直角。它的周长是几厘米？（图上的数都是厘米）', fig: G.poly(p, L2, { h: 62, w: 125 }), ans: P, unit: '厘米', label: '周长是', suffix: '厘米。', sol: [['平移', '缺口底下的横边往上推，把上面补平，变成长方形：(' + W + ' + ' + H + ') × 2 = ' + 2 * (W + H) + '（厘米）。'], ['别漏了', '缺口两边的竖边推不走，每个缺口多出 2 条：' + (two ? e + ' + ' + e + ' + ' + e2 + ' + ' + e2 + ' = ' + 2 * (e + e2) : e + ' + ' + e + ' = ' + 2 * e) + '（厘米）。'], ['加起来', 2 * (W + H) + ' + ' + (P - 2 * (W + H)) + ' = ' + P + '（厘米）。']], key: f + ':' + [w, H, e, two ? e2 : ''] })
  }

  function grid(r, c, a, la, dash) { return G.rect(c, r, '', '', { w: 130, h: r > 1 ? 52 : 34, cls: 'fig-e1', ex: function (T) { var s = '', i, p, q; for (i = 1; i < c; i++) { p = T([i, 0]); q = T([i, r]); s += '<path class="ge" d="M' + p.join(' ') + 'V' + q[1] + '" stroke="#000" stroke-width="1"' + (dash ? ' stroke-dasharray="3 2"' : '') + '/>' } for (i = 1; i < r; i++) { p = T([0, i]); q = T([c, i]); s += '<path class="ge" d="M' + p.join(' ') + 'H' + q[0] + '" stroke="#000" stroke-width="1"' + (dash ? ' stroke-dasharray="3 2"' : '') + '/>' } if (la != null) { p = T([0.5, 0]); s += '<text x="' + p[0] + '" y="' + (p[1] - 4) + '" font-size="11" text-anchor="middle">' + la + '</text>' } return s } }) }
  function genPin(s) {
    var d = s.difficulty, f = U.pick(d === 'L1' ? ['pai', 'pai'] : d === 'L2' ? ['pai', 'chang', 'shao', 'kuai'] : ['dao', 'dao', 'kuai', 'shao']), a = R(2, d === 'L1' ? 6 : 9), n = d === 'L1' ? R(2, 4) : R(3, 7), P = 2 * (n * a + a)
    if (f === 'pai') return mk('pin', { theme: f, stem: '把 ' + n + ' 个边长 ' + a + ' 厘米的正方形拼成一排，成为一个长方形。这个长方形的周长是几厘米？', fig: grid(1, n, a, a), ans: P, unit: '厘米', label: '周长是', suffix: '厘米。', sol: [['看长和宽', '长是 ' + n + ' 个 ' + a + '：' + X(a, n) + '（厘米），宽是 ' + a + ' 厘米。'], ['列算式', '(' + n * a + ' + ' + a + ') × 2 = ' + P + '（厘米）。'], ['另一种想法', n + ' 个正方形一共 ' + X(4 * a, n) + '（厘米）。拼 ' + (n - 1) + ' 次，每次藏进去 2 条边，少 ' + 2 * (n - 1) + ' 条：' + 4 * a * n + ' − ' + 2 * (n - 1) * a + ' = ' + P + '（厘米）。']], key: f + ':' + a + ',' + n })
    if (f === 'shao') return mk('pin', { theme: f, stem: '把 ' + n + ' 个边长 ' + a + ' 厘米的正方形拼成一排。拼成的长方形，周长比这 ' + n + ' 个正方形的周长加起来少几厘米？', fig: grid(1, n, a, a), ans: 2 * (n - 1) * a, unit: '厘米', label: '少', suffix: '厘米。', sol: [['想一想', '拼一次，挨在一起的 2 条边就藏到里面去了。'], ['数一数', n + ' 个拼一排，要拼 ' + n + ' − 1 = ' + (n - 1) + '（次），藏进去 ' + X(2, n - 1) + '（条）边。'], ['列算式', X(a, 2 * (n - 1)) + '（厘米）。'], ['小心陷阱', '拼的次数比正方形的个数少 1。']], key: f + ':' + a + ',' + n })
    if (f === 'chang') { var b = R(2, 8), l = b + R(1, 8), long = U.rand() < 0.5, W = long ? l : 2 * l, H = long ? 2 * b : b; return mk('pin', { theme: f, stem: '两个一样的长方形，长 ' + l + ' 厘米，宽 ' + b + ' 厘米。把它们' + (long ? '长边' : '短边') + '对' + (long ? '长边' : '短边') + '拼成一个大长方形（或正方形），周长是几厘米？', ans: 2 * (W + H), unit: '厘米', label: '周长是', suffix: '厘米。', sol: [['画一画', '挨着的是' + (long ? '长' : '宽') + '，藏进去 2 条' + (long ? '长' : '宽') + '。'], ['看新的边', '一边是 ' + W + ' 厘米，另一边是 ' + H + ' 厘米。'], ['列算式', '(' + W + ' + ' + H + ') × 2 = ' + 2 * (W + H) + '（厘米）。']], dia: G.poly([[0, 0], [W, 0], [W, H], [0, H]], [W, H], { h: 40, cls: 'fig-e1', ex: function (T) { var p = long ? T([0, b]) : T([l, 0]), q = long ? T([W, b]) : T([l, H]); return '<path d="M' + p.join(' ') + 'L' + q.join(' ') + '" stroke="#000" stroke-width="1" stroke-dasharray="3 2"/>' } }), key: f + ':' + [l, b, long] }) }
    if (f === 'kuai') { var r = 2, c = R(2, 5); if (d === 'L3') r = R(2, 3); if (r > c) return null; P = 2 * (r + c) * a; return mk('pin', { theme: f, stem: r * c + ' 个边长 ' + a + ' 厘米的正方形，拼成 ' + r + ' 行、每行 ' + c + ' 个的' + (r === c ? '大正方形' : '长方形') + '。它的周长是几厘米？', fig: grid(r, c, a, a), ans: P, unit: '厘米', label: '周长是', suffix: '厘米。', sol: [['看长和宽', '一边是 ' + X(a, c) + '（厘米），另一边是 ' + X(a, r) + '（厘米）。'], ['列算式', '(' + a * c + ' + ' + a * r + ') × 2 = ' + P + '（厘米）。'], ['小心陷阱', '里面的线都藏起来了，只看最外面一圈。']], key: f + ':' + [a, r, c] }) }
    var u = 2 * (n + 1), as = U.rand() < 0.5
    return mk('pin', { theme: f, stem: as ? n + ' 个一样的正方形拼成一排，成为一个长方形，周长是 ' + P + ' 厘米。每个正方形的边长是几厘米？' : n + ' 个一样的正方形拼成一排，成为一个长方形，周长是 ' + P + ' 厘米。一个正方形的周长是几厘米？', fig: grid(1, n, a), ans: as ? a : 4 * a, unit: '厘米', label: as ? '边长是' : '一个正方形的周长是', suffix: '厘米。', sol: [['数边', '外面一圈，上面 ' + n + ' 条、下面 ' + n + ' 条、两头各 1 条，一共 ' + n + ' + ' + n + ' + 2 = ' + u + '（条）一样长的边。'], ['求一条', D(P, u) + '（厘米）。']].concat(as ? [] : [['求周长', X(a, 4) + '（厘米）。']]), key: f + ':' + [a, n, as] })
  }

  function genJian(s) {
    var d = s.difficulty, f = U.pick(d === 'L1' ? ['duo', 'duo'] : d === 'L2' ? ['duo', 'he', 'tiao'] : ['zheng', 'zheng', 'tiao', 'he']), b = R(2, d === 'L1' ? 9 : 15), a = b + R(2, 15), w = U.rand() < 0.6, c = w ? b : a
    function cut(k, dir) { return G.poly([[0, 0], [a, 0], [a, b], [0, b]], [a, b], { h: 42, cls: 'fig-e1', ex: function (T) { var s = '', i, p, q; for (i = 1; i < k; i++) { p = dir ? T([a * i / k, 0]) : T([0, b * i / k]); q = dir ? T([a * i / k, b]) : T([a, b * i / k]); s += '<path d="M' + p.join(' ') + 'L' + q.join(' ') + '" stroke="#000" stroke-width="1.2" stroke-dasharray="4 2.5"/>' } return s } }) }
    if (f === 'duo') return mk('jian', { theme: f, stem: '一张长方形纸，长 ' + a + ' 厘米，宽 ' + b + ' 厘米。照图上的虚线剪成两张，两张纸的周长加起来，比原来多几厘米？', fig: cut(2, w), ans: 2 * c, unit: '厘米', label: '多', suffix: '厘米。', sol: [['想一想', '剪一刀，左右两张都多出一条新的边，一共多 2 条。'], ['看刀口', '刀口和' + (w ? '宽' : '长') + '一样长，是 ' + c + ' 厘米。'], ['列算式', X(c, 2) + '（厘米）。']], key: f + ':' + [a, b, w] })
    if (f === 'he') { var P = 2 * (a + b); return mk('jian', { theme: f, stem: '一张长方形纸，长 ' + a + ' 厘米，宽 ' + b + ' 厘米。照图上的虚线剪成两张，这两张纸的周长加起来是几厘米？', fig: cut(2, w), ans: P + 2 * c, unit: '厘米', label: '加起来是', suffix: '厘米。', sol: [['第 1 步', '原来的周长：(' + a + ' + ' + b + ') × 2 = ' + P + '（厘米）。'], ['第 2 步', '剪一刀多 2 条边，每条 ' + c + ' 厘米：' + X(c, 2) + '（厘米）。'], ['第 3 步', P + ' + ' + 2 * c + ' = ' + (P + 2 * c) + '（厘米）。']], key: f + ':' + [a, b, w] }) }
    var k = R(3, d === 'L2' ? 4 : 6)
    if (f === 'tiao') { if (a % k || b > 9) return null; return mk('jian', { theme: f, stem: '一张长方形纸，长 ' + a + ' 厘米，宽 ' + b + ' 厘米。沿着宽的方向剪，剪成 ' + k + ' 张一样的小长方形，周长一共比原来多几厘米？', fig: cut(k, true), ans: 2 * (k - 1) * b, unit: '厘米', label: '一共多', suffix: '厘米。', sol: [['数刀数', '剪成 ' + k + ' 张，要剪 ' + k + ' − 1 = ' + (k - 1) + '（刀）。'], ['数边', '每刀多 2 条，一共多 ' + X(2, k - 1) + '（条），每条 ' + b + ' 厘米。'], ['列算式', X(b, 2 * (k - 1)) + '（厘米）。'], ['小心陷阱', '剪成 ' + k + ' 张，不是剪 ' + k + ' 刀。']], key: f + ':' + [a, b, k] }) }
    /* 剪成 k 个一样的正方形，周长一共多了几 */
    k = R(2, 5); var e = R(2, 12), more = 2 * (k - 1) * e, q = U.rand() < 0.5
    return mk('jian', { theme: f, stem: '一张长方形纸，正好剪成 ' + k + ' 个一样的正方形，周长一共比原来多了 ' + more + ' 厘米。' + (q ? '每个正方形的边长是几厘米？' : '原来长方形的周长是几厘米？'), fig: grid(1, k, e, null, true), ans: q ? e : 2 * (k + 1) * e, unit: '厘米', label: q ? '边长是' : '周长是', suffix: '厘米。', sol: [['数刀数', '剪成 ' + k + ' 个，剪了 ' + (k - 1) + ' 刀，多出 ' + X(2, k - 1) + '（条）边。'], ['求边长', D(more, 2 * (k - 1)) + '（厘米）。']].concat(q ? [] : [['求周长', '原来长 ' + X(e, k) + '（厘米），宽 ' + e + ' 厘米：(' + e * k + ' + ' + e + ') × 2 = ' + 2 * (k + 1) * e + '（厘米）。']]), key: f + ':' + [k, e, q] })
  }

  var TOPIC = {
    id: 'zhouchang2',
    no: '20',
    stage: 'L2B',
    name: '巧求周长',
    lesson: {
      v2: true,
      type: 'method',
      title: '巧求周长 · 方法讲解',
      goal: '会把台阶形、凹字形平移成长方形算周长；知道拼一次少两条边、剪一刀多两条边。',
      think: { q: '从一张正方形纸的边上（不是角上）剪掉一个小正方形，剩下的纸，周长比原来长还是短？', a: '长。缺口底下的边可以推上去补平，缺口两边多出来 2 条小边，周长多了 2 条小正方形的边长。从角上剪，周长不变。' },
      sections: [
        { kind: 'hook', paras: ['一张长方形纸，角上剪掉一块，纸变小了。周长也变短了吗？', '把缺口的两条边往外推一推，看看能不能推回原来的长方形。'], figHTML: show(stairs([5, 3], [2, 3]), 8, 5) },
        { kind: 'move', name: '平移成长方形', tip: '横边往上推，竖边往外推，长短都不变。', steps: ['横着的短边都推到最上面，合起来就是长。', '竖着的短边都推到最外面，合起来就是宽。', '中间有缺口的，缺口两边的竖边推不走，再加 2 条。'], pitfall: '角上缺一块，周长不变；边上缺一块，周长多 2 条。', figHTML: G.poly(notch([[3, 0], [5, 2], [3, 0]], 5), ['', '多', '', '多', '', '', '', ''], { h: 46, cls: 'fig-e2' }), variants: ['ping'] },
        { kind: 'move', name: '拼一次少两条，剪一刀多两条', tip: '挨在一起的边，藏到里面就不算周长了。', steps: ['拼：每拼一次，少 2 条挨着的边。', '剪：每剪一刀，多 2 条刀口那么长的边。', '几个拼一排，拼的次数 = 个数 − 1；剪成几张，刀数 = 张数 − 1。'], pitfall: '少的（多的）是 2 条，不是 1 条。', figHTML: grid(1, 3), variants: ['pin', 'jian'] },
        { kind: 'pick', rows: [['台阶形、凸字形、有缺口的图形', '平移成长方形', ['ping']], ['几个图形拼起来，或者剪开', '拼一次少两条，剪一刀多两条', ['pin', 'jian']]] },
        { kind: 'chant', chant: '台阶推一推，变成长方形；缺口在边上，再加两条边；拼起少两条，剪开多两条。' }
      ]
    },
    variants: [
      { id: 'ping', setting: 'vZc2Ping', label: '平移成长方形', idea: '横边往上推、竖边往外推，变成长方形；边上有缺口的再加两条竖边。', gen: U.retry(genPing) },
      { id: 'pin', setting: 'vZc2Pin', label: '拼起来', idea: '每拼一次，挨着的两条边就藏到里面，一排几个就拼几减一次。', gen: U.retry(genPin) },
      { id: 'jian', setting: 'vZc2Jian', label: '剪开来', idea: '每剪一刀，两边各多出一条刀口那么长的边，一共多两条。', gen: U.retry(genJian) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '巧求周长练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  TOPIC._test = { stairs: stairs, notch: notch, grid: grid }
  root.SumSum.aoshu.topics.zhouchang2 = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
