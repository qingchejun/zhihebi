/**
 * 知识点「巧求面积」（三年级上 28，对照学而思 5 级第 9 讲例 1～3、大白本第 7 讲 7；拆题笔记 docs/l3/三上-28-巧求面积.md）。
 * method 三招：分成几块、补成一块（fen）；叠在一起，减掉重叠的（die）；小路搬到边上（lu）。
 * 画图工具 board 挂在 TOPIC.tools，进阶课 mianjijj 也用。独立自检 tools/check-aoshu-gen.js 的 checkMianji2（从图上量）。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var ID = 'mianji2'
  function mk(v, th, o) { o.theme = th; o.key = th + ':' + o.key; return U.makeQ(ID, v, o) }
  function n2(x) { return Math.round(x * 100) / 100 }

  /* 按比例画的板子：W × H 是真实长度；poly 画多边形，dim 在一条边旁边标数（side：u d l r） */
  function board(W, H, mw, mh) {
    var k = Math.min((mw || 165) / W, (mh || 88) / H), s = '', B = {
      k: k,
      poly: function (P, fill, dash) { s += '<polygon data-k="' + k.toFixed(5) + '" points="' + P.map(function (p) { return n2(20 + p[0] * k) + ',' + n2(16 + p[1] * k) }).join(' ') + '" fill="' + (fill || '#fff') + '" stroke="#111" stroke-width="1.6"' + (dash ? ' stroke-dasharray="4 3"' : '') + '/>'; return B },
      box: function (x, y, w, h, fill, dash) { return B.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, dash) },
      line: function (x1, y1, x2, y2) { s += '<line x1="' + n2(20 + x1 * k) + '" y1="' + n2(16 + y1 * k) + '" x2="' + n2(20 + x2 * k) + '" y2="' + n2(16 + y2 * k) + '" stroke="#111" stroke-width="1.2" stroke-dasharray="4 3"/>'; return B },
      txt: function (x, y, t) { s += '<text x="' + n2(20 + x * k) + '" y="' + n2(20 + y * k) + '" font-size="11" text-anchor="middle">' + t + '</text>'; return B },
      dim: function (x1, y1, x2, y2, side, t) {
        var x = 20 + (x1 + x2) / 2 * k, y = 16 + (y1 + y2) / 2 * k, v = side === 'l' || side === 'r'
        if (t == null) t = Math.abs(x2 - x1) + Math.abs(y2 - y1)
        s += '<text class="dim" x="' + n2(x + (side === 'l' ? -3 : side === 'r' ? 3 : 0)) + '" y="' + n2(y + (v ? 4 : side === 'u' ? -4 : 11)) + '" font-size="11" text-anchor="' + (side === 'l' ? 'end' : side === 'r' ? 'start' : 'middle') + '">' + t + '</text>'; return B
      },
      svg: function (cls) { return U.svgBox(Math.ceil(W * k) + 40, Math.ceil(H * k) + 32, cls || 'fig-e3', 1.5, s) }
    }
    return B
  }

  var ASK = '图里的长度单位都是厘米，相邻的边都互相垂直。这个图形的面积是多少平方厘米？'
  function x(a, b) { return a + ' × ' + b + ' = ' + a * b }
  function figL(W, H, w, h, fx, fy, cut) { /* 缺角在右上；fx、fy 左右、上下翻 */
    var B = board(W, H), X = function (p) { return fx ? W - p : p }, Y = function (p) { return fy ? H - p : p }
    B.poly([[X(0), Y(0)], [X(W - w), Y(0)], [X(W - w), Y(h)], [X(W), Y(h)], [X(W), Y(H)], [X(0), Y(H)]])
    if (cut) B.line(X(0), Y(h), X(W - w), Y(h))
    return B.dim(0, Y(H), W, Y(H), fy ? 'u' : 'd').dim(X(0), 0, X(0), H, fx ? 'r' : 'l').dim(X(W - w), Y(h), X(W), Y(h), fy ? 'd' : 'u').dim(X(W - w), Y(0), X(W - w), Y(h), fx ? 'l' : 'r').svg()
  }
  function figAo(W, H, x0, w, h, fy) {
    var B = board(W, H), Y = function (p) { return fy ? H - p : p }
    B.poly([[0, Y(0)], [x0, Y(0)], [x0, Y(h)], [x0 + w, Y(h)], [x0 + w, Y(0)], [W, Y(0)], [W, Y(H)], [0, Y(H)]])
    return B.dim(0, Y(H), W, Y(H), fy ? 'u' : 'd').dim(0, 0, 0, H, 'l').dim(x0, Y(h), x0 + w, Y(h), fy ? 'd' : 'u').dim(x0, Y(0), x0, Y(h), 'r').svg()
  }
  function genFen(s) {
    var L = s.difficulty, W = R(8, L === 'L1' ? 14 : 24), H = R(6, L === 'L1' ? 10 : 16), w, h, f = U.pick(L === 'L1' ? ['L'] : L === 'L2' ? ['ao', 'T', 'dong', 'L'] : ['tai', 'shi', 'ao']), fx = R(0, 1), fy = R(0, 1), A, sol, fig, y, t
    if (H > W) return null
    if (f === 'L') {
      w = R(3, W - 3); h = R(3, H - 3); A = W * H - w * h
      fig = figL(W, H, w, h, fx, fy)
      sol = [['分成两块', '横着切一刀，分成一大一小两个长方形。'], ['第一块', '长 ' + W + ' 厘米，宽 ' + H + ' − ' + h + ' = ' + (H - h) + '（厘米），面积 ' + x(W, H - h) + '（平方厘米）。'], ['第二块', '一边长 ' + W + ' − ' + w + ' = ' + (W - w) + '（厘米），另一边 ' + h + ' 厘米，面积 ' + x(W - w, h) + '（平方厘米）。'], ['合起来', W * (H - h) + ' + ' + (W - w) * h + ' = ' + A + '（平方厘米）。'], ['换个办法', '补成大长方形再减：' + W + ' × ' + H + ' − ' + w + ' × ' + h + ' = ' + A + '。']]
      t = [W, H, w, h, fx, fy]
    } else if (f === 'ao') {
      w = R(3, W - 5); h = R(3, H - 2); y = R(2, W - w - 2); A = W * H - w * h; fig = figAo(W, H, y, w, h, fy)
      sol = [['补成一块', '把缺口补上，就是一个长 ' + W + ' 厘米、宽 ' + H + ' 厘米的长方形：' + x(W, H) + '（平方厘米）。'], ['减掉补的', '缺口面积 ' + x(w, h) + '（平方厘米）。'], ['算一算', W * H + ' − ' + w * h + ' = ' + A + '（平方厘米）。']]
      t = [W, H, w, h, y, fy]
    } else if (f === 'T') {
      w = R(3, W - 5); h = R(3, H - 3); y = R(2, W - w - 2); A = W * h + w * (H - h)
      var B = board(W, H), Y = function (p) { return fy ? H - p : p }
      B.poly([[0, Y(0)], [W, Y(0)], [W, Y(h)], [y + w, Y(h)], [y + w, Y(H)], [y, Y(H)], [y, Y(h)], [0, Y(h)]])
      fig = B.dim(0, Y(0), W, Y(0), fy ? 'd' : 'u').dim(0, Y(0), 0, Y(h), 'l').dim(y, Y(H), y + w, Y(H), fy ? 'u' : 'd').dim(y + w, Y(h), y + w, Y(H), 'r').svg()
      sol = [['分成两块', '长 ' + W + '、宽 ' + h + ' 的一块，和 ' + w + ' 乘 ' + (H - h) + ' 的一块。'], ['各算各的', x(W, h) + '，' + x(w, H - h) + '（平方厘米）。'], ['合起来', W * h + ' + ' + w * (H - h) + ' = ' + A + '（平方厘米）。']]
      t = [W, H, w, h, y, fy]
    } else if (f === 'dong') {
      w = R(3, W - 4); h = R(2, H - 4); if (w <= h) return null; A = W * H - w * h
      var x0 = (W - w) / 2, y0 = (H - h) / 2
      fig = board(W, H).box(0, 0, W, H, '#ddd').box(x0, y0, w, h).dim(0, H, W, H, 'd').dim(0, 0, 0, H, 'l').dim(x0, y0, x0 + w, y0, 'd').dim(x0 + w, y0, x0 + w, y0 + h, 'l').svg()
      return mk('fen', f, { stem: '一张长方形纸，中间剪掉一个小长方形（白色的）。图里的长度单位都是厘米，剩下的涂灰部分面积是多少平方厘米？', fig: fig, ans: A, label: '面积是', suffix: '平方厘米。', sol: [['看成一整块', x(W, H) + '（平方厘米）。'], ['减掉剪去的', x(w, h) + '（平方厘米）。'], ['算一算', W * H + ' − ' + w * h + ' = ' + A + '（平方厘米）。']], key: [W, H, w, h].join() })
    } else if (f === 'tai') { /* 两级台阶：三条竖条 */
      var a = R(3, 8), b = R(3, 8), c = R(3, 8), h1 = R(2, 5), h2 = R(2, 5), h3 = R(2, 5); W = a + b + c; H = h1 + h2 + h3; if (H > W) return null
      A = a * H + b * (h2 + h3) + c * h3
      var D = board(W, H), X = function (p) { return fx ? W - p : p }
      D.poly([[X(0), 0], [X(a), 0], [X(a), h1], [X(a + b), h1], [X(a + b), h1 + h2], [X(W), h1 + h2], [X(W), H], [X(0), H]])
      fig = D.dim(X(0), 0, X(a), 0, 'u').dim(X(a), h1, X(a + b), h1, 'u').dim(X(a + b), h1 + h2, X(W), h1 + h2, 'u').dim(X(a), 0, X(a), h1, fx ? 'l' : 'r').dim(X(a + b), h1, X(a + b), h1 + h2, fx ? 'l' : 'r').dim(X(W), h1 + h2, X(W), H, fx ? 'l' : 'r').svg()
      sol = [['竖着分三块', '一块比一块矮，高分别是 ' + h1 + ' + ' + h2 + ' + ' + h3 + ' = ' + H + '、' + h2 + ' + ' + h3 + ' = ' + (h2 + h3) + ' 和 ' + h3 + '（厘米）。'], ['各算各的', x(a, H) + '，' + x(b, h2 + h3) + '，' + x(c, h3) + '（平方厘米）。'], ['合起来', a * H + ' + ' + b * (h2 + h3) + ' + ' + c * h3 + ' = ' + A + '（平方厘米）。']]
      t = [a, b, c, h1, h2, h3, fx]
    } else { /* 十字形：四个角一样 */
      w = R(2, 5); h = R(2, 4); if (W - 2 * w < 3 || H - 2 * h < 3) return null; A = W * H - 4 * w * h
      var E = board(W, H)
      E.poly([[w, 0], [W - w, 0], [W - w, h], [W, h], [W, H - h], [W - w, H - h], [W - w, H], [w, H], [w, H - h], [0, H - h], [0, h], [w, h]])
      fig = E.line(0, 0, w, 0).line(0, 0, 0, h).dim(0, 0, w, 0, 'u').dim(0, 0, 0, h, 'l').dim(0, H, W, H, 'd', '全长 ' + W).svg('fig-e3')
      return mk('fen', f, { stem: '一张长 ' + W + ' 厘米、宽 ' + H + ' 厘米的长方形纸，四个角各剪掉一个一样的小长方形，剩下一个十字形（看图，单位：厘米）。十字形的面积是多少平方厘米？', fig: fig, ans: A, label: '面积是', suffix: '平方厘米。', sol: [['补成一块', x(W, H) + '（平方厘米）。'], ['减掉四个角', '一个角 ' + x(w, h) + '，四个角 ' + x(w * h, 4) + '（平方厘米）。'], ['算一算', W * H + ' − ' + 4 * w * h + ' = ' + A + '（平方厘米）。']], key: [W, H, w, h].join() })
    }
    return mk('fen', f, { stem: ASK, fig: fig, ans: A, label: '面积是', suffix: '平方厘米。', sol: sol, key: t.join() })
  }

  function genDie(s) {
    var L = s.difficulty, m = L === 'L1' ? 12 : 20, a = R(5, m), b = R(4, a), c = R(5, m), d = R(4, m), shi = L !== 'L1' && R(0, 1), p, q, fig, W, H
    if (a === b || c === d) return null
    if (shi) { /* 两条纸条十字交叉：横条 a×b，竖条宽 d 高 c */
      if (b + 3 > c || d + 3 > a || b > 8 || d > 8) return null
      p = d; q = b; W = a; H = c
      var x1 = R(1, a - d - 1), y1 = R(1, c - b - 1)
      fig = board(W, H).box(0, y1, a, b).box(x1, 0, d, c).line(x1, y1, x1 + d, y1).line(x1, y1 + b, x1 + d, y1 + b).dim(0, y1 + b, x1, y1 + b, 'd', '').dim(0, y1, 0, y1 + b, 'l').dim(x1, c, x1 + d, c, 'd').svg('fig-e3')
    } else {
      p = R(2, Math.min(a, c) - 2); q = R(2, Math.min(b, d) - 2); if (p < 2 || q < 2 || p === q) return null
      W = a + c - p; H = b + d - q
      if (W > 34 || H > 30) return null
      fig = board(W, H).box(0, 0, a, b).box(a - p, b - q, c, d).box(a - p, b - q, p, q, '#ccc', true).dim(0, 0, a, 0, 'u').dim(0, 0, 0, b, 'l').dim(a - p, H, W, H, 'd').dim(W, b - q, W, H, 'r').svg('fig-e3')
    }
    var A1 = a * b, A2 = shi ? c * d : c * d, o = p * q, T = A1 + A2 - o
    if (L === 'L3' && R(0, 1) || o < 4 && L !== 'L1') { if (L !== 'L3') return null
      return mk('die', 'dao', { stem: '两块长方形布，一块长 ' + Math.max(a, b) + ' 分米、宽 ' + Math.min(a, b) + ' 分米，另一块长 ' + Math.max(c, d) + ' 分米、宽 ' + Math.min(c, d) + ' 分米。叠在一起，一共盖住 ' + T + ' 平方分米的桌面（看图，单位：分米）。重叠的面积是多少平方分米？', fig: fig, ans: o, label: '重叠的面积是', suffix: '平方分米。', sol: [['两块各多大', x(Math.max(a, b), Math.min(a, b)) + '，' + x(Math.max(c, d), Math.min(c, d)) + '（平方分米）。'], ['不重叠时', A1 + ' + ' + A2 + ' = ' + (A1 + A2) + '（平方分米）。'], ['少掉的就是重叠', A1 + A2 + ' − ' + T + ' = ' + o + '（平方分米）。']], key: [a, b, c, d, p, q, shi].join() })
    }
    return mk('die', shi ? 'shi' : 'jiao', { stem: '两块长方形布，一块长 ' + Math.max(a, b) + ' 分米、宽 ' + Math.min(a, b) + ' 分米，另一块长 ' + Math.max(c, d) + ' 分米、宽 ' + Math.min(c, d) + ' 分米。' + (shi ? '横竖交叉放在桌上（看图，单位：分米）。' : L === 'L1' ? '叠在一起放在桌上（看图，单位：分米），重叠的面积是 ' + o + ' 平方分米。' : '叠在一起放在桌上（看图，单位：分米），重叠的那块长 ' + Math.max(p, q) + ' 分米、宽 ' + Math.min(p, q) + ' 分米。') + '一共盖住多少平方分米的桌面？', fig: fig, ans: T, label: '一共盖住', suffix: '平方分米。', sol: [['两块各多大', x(Math.max(a, b), Math.min(a, b)) + '，' + x(Math.max(c, d), Math.min(c, d)) + '（平方分米）。']].concat(L === 'L1' && !shi ? [] : [['重叠的', (shi ? '重叠的那块，两边就是两条布的宽：' : '') + x(Math.max(p, q), Math.min(p, q)) + '（平方分米）。']]).concat([['加起来，减重叠', '重叠的算了两遍，减掉一遍：' + A1 + ' + ' + A2 + ' − ' + o + ' = ' + T + '（平方分米）。']]), key: [a, b, c, d, p, q, shi].join() })
  }

  function figLu(W, H, r, V, Hn, wan) { /* V：竖路的左边位置；Hn：横路的上边位置；wan 竖路是弯的 */
    var B = board(W, H).box(0, 0, W, H), d = 0
    V.forEach(function (v) {
      if (wan) { d = Math.min(W / 6, 4); B.poly([[v, 0], [v + r, 0], [v + r + d, H / 2], [v + r, H], [v, H], [v + d, H / 2]], '#ccc') } else B.box(v, 0, r, H, '#ccc')
    })
    Hn.forEach(function (h) { B.box(0, h, W, r, '#ccc') })
    B.dim(0, H, W, H, 'd').dim(0, 0, 0, H, 'l')
    if (V.length) B.dim(V[0], 0, V[0] + r, 0, 'u'); if (Hn.length) B.dim(W, Hn[0], W, Hn[0] + r, 'r')
    return B.svg('fig-e3')
  }
  function genLu(s) {
    var L = s.difficulty, W = R(12, L === 'L1' ? 20 : 40), H = R(8, L === 'L1' ? 14 : 26), r = R(1, L === 'L1' ? 2 : 3), f = U.pick(L === 'L1' ? ['shu', 'heng'] : L === 'L2' ? ['shi', 'shi', 'wan'] : ['duo', 'duo', 'wan2', 'qiulu', 'dao']), nv = 1, nh = 1, i
    if (H >= W) return null
    if (f === 'shu' || f === 'wan') nh = 0; if (f === 'heng') nv = 0; if (f === 'duo') { nv = 2; nh = R(1, 2) } if (f === 'wan2') { nv = 2; nh = 0 }
    var V = [], Hn = [], wan = /wan/.test(f)
    for (i = 0; i < nv; i++) V.push(Math.round((i + 1) * W / (nv + 1)) - r + (nv === 1 ? R(-2, 2) : 0) - (wan ? 1 : 0))
    for (i = 0; i < nh; i++) Hn.push(Math.round((i + 1) * H / (nh + 1)) - r + (nh === 1 ? R(-1, 1) : 0))
    var W2 = W - nv * r, H2 = H - nh * r, G = W2 * H2, road = W * H - G
    if (W2 < 5 || H2 < 5) return null
    var fig = figLu(W, H, r, V, Hn, wan), how = f === 'shu' ? '一条竖的小路' : f === 'heng' ? '一条横的小路' : f === 'wan' ? '一条弯弯的小路' : f === 'wan2' ? '两条一样的弯弯的小路' : nv + nh === 2 ? '一横一竖两条小路' : nh + ' 条横的、' + nv + ' 条竖的小路'
    var st = '一块长方形草地，长 ' + W + ' 米、宽 ' + H + ' 米，中间有' + how + '（涂灰的），' + (wan ? '横着量，每处都宽 ' + r + ' 米' : '宽' + (nv + nh === 1 ? '' : '都') + '是 ' + r + ' 米') + '。', key = [W, H, r, nv, nh, V, Hn].join()
    var ban = ['搬到边上', wan ? '把左边的草地往右推，和右边的草地正好拼上，小路就没有了。' : '把小路都搬到边上，草地拼成一个长方形。'], bian = []
    bian.push(nv ? '长 ' + W + ' − ' + (nv > 1 ? r + ' × ' + nv : r) + ' = ' + W2 + '（米）' : '长还是 ' + W + ' 米'); bian.push(nh ? '宽 ' + H + ' − ' + (nh > 1 ? r + ' × ' + nh : r) + ' = ' + H2 + '（米）' : '宽还是 ' + H + ' 米')
    if (f === 'dao') return mk('lu', f, { stem: st + '小路把草地分成了几块，把这些草地拼起来，拼成的长方形周长是多少米？', fig: fig, ans: 2 * (W2 + H2), label: '周长是', suffix: '米。', sol: [ban, ['新的长和宽', bian.join('，') + '。'], ['求周长', W2 + ' × 2 + ' + H2 + ' × 2 = ' + 2 * (W2 + H2) + '（米）。']], key: key })
    var sol = [ban, ['新的长和宽', bian.join('，') + '。'], ['草地面积', x(W2, H2) + '（平方米）。']]
    if (f === 'qiulu') return mk('lu', f, { stem: st + '小路的面积是多少平方米？', fig: fig, ans: road, label: '面积是', suffix: '平方米。', sol: sol.concat([['小路面积', '整块地 ' + x(W, H) + '，' + W * H + ' − ' + G + ' = ' + road + '（平方米）。']]), key: key })
    return mk('lu', f, { stem: st + '草地的面积是多少平方米？', fig: fig, ans: G, label: '草地的面积是', suffix: '平方米。', sol: sol, key: key })
  }

  var TOPIC = {
    id: ID,
    no: '28',
    stage: 'L3A',
    name: '巧求面积',
    lesson: {
      v2: true,
      type: 'method',
      title: '巧求面积 · 方法讲解',
      goal: '图形不是长方形，会分一分、补一补、减重叠、搬一搬，变成长方形再算。',
      think: { q: '三张一样的长方形纸，长 6、宽 2，竖着并排放，再用一张同样的纸横着压在最上面，正好横跨三张。盖住的面积是多少？', a: '36。横着的长 6，正好盖住竖着的三张，每张 2 × 2 = 4，全叠在里面了。所以只有三张竖的：6 × 2 × 3 = 36。' },
      sections: [
        { kind: 'hook', paras: ['长方形的面积是长 × 宽。这个图形缺了一个角，怎么算？', '可以分成两块长方形，也可以把缺的角补上再减掉。'], figHTML: figL(12, 8, 5, 3, 0, 0, true) },
        { kind: 'move', name: '分成几块，或者补成一块', tip: '缺一个角：分成两块加，补成一块减，答案一样。', steps: ['先找直直的一刀，能分成几个长方形。', '缺口在中间，补上更快：大的 − 补的。', '图上没标的边，用长的减短的求出来。'], pitfall: '分好以后，每一块的长和宽都要重新看，别直接抄大图的数。', figHTML: figAo(12, 8, 4, 5, 4, 0), variants: ['fen'] },
        { kind: 'move', name: '叠在一起，减掉重叠的', tip: '重叠的地方，算第一块时算了，算第二块时又算了一遍。', steps: ['两块的面积先加起来。', '找重叠那块的长和宽，算出面积。', '减掉一遍重叠的。'], pitfall: '重叠的只减一遍，减两遍那块就没有了。', figHTML: board(15, 9).box(0, 0, 9, 6).box(6, 3, 9, 6).box(6, 3, 3, 3, '#ccc', true).svg(), variants: ['die'] },
        { kind: 'move', name: '小路搬到边上', tip: '小路在中间还是在边上，草地一样大。', steps: ['把竖的小路推到最右边，横的推到最下面。', '草地的长少了几个路宽，宽少了几个路宽。', '新的长 × 新的宽，就是草地。'], pitfall: '求小路的面积别把两条路直接加：十字路口会算两遍。', figHTML: figLu(16, 10, 2, [6], [4]), variants: ['lu'] },
        { kind: 'pick', rows: [['缺角、缺口、挖掉一块', '分成几块，或者补成一块', ['fen']], ['两块布、两张纸叠着', '叠在一起，减掉重叠的', ['die']], ['草地里有小路', '小路搬到边上', ['lu']]] },
        { kind: 'chant', chant: '缺了就补，歪了就分；重叠只减一遍，小路推到边上去。' }
      ]
    },
    variants: [
      { id: 'fen', setting: 'vMj2Fen', label: '分一分补一补', idea: '切成几个长方形加起来，或者把缺口补上，再减掉补的。', lessonOk: function (q) { return /^(L|ao|tai)$/.test(q.theme) }, gen: U.retry(genFen) },
      { id: 'die', setting: 'vMj2Die', label: '重叠', idea: '两块加起来，重叠的地方算了两遍，要减掉一遍。', lessonOk: function (q) { return q.theme !== 'dao' }, gen: U.retry(genDie) },
      { id: 'lu', setting: 'vMj2Lu', label: '草地里的小路', idea: '把小路推到边上，剩下的草地正好拼成一个长方形。', lessonOk: function (q) { return !/^(dao|qiulu)$/.test(q.theme) }, gen: U.retry(genLu) }
    ],
    tools: { board: board },
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '巧求面积 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics[ID] = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
