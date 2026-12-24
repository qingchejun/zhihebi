/**
 * 知识点「折纸和剪纸（进阶）」（二年级上 22，对照学而思大白本二年级第 9 讲 6～8、10；拆题笔记 docs/l2/二上-22-折纸和剪纸进阶.md）。
 * method 三招：一层一层展开、照镜子（zhan，看图选）；先数几层（ceng 层数和折痕、jian 剪几刀成几段）；沿折痕翻回去（zimu，看图选）。
 * 剪纸图：每个方格分成上右下左 4 个小三角，剪掉的是小三角的集合，展开就是照折痕翻转（TOPIC._test）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkZhezhijj。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var CIRC = ['①', '②', '③', '④']
  function mk(v, o) { return U.makeQ('zhezhijj', v, o) }

  /* ---------- 剪纸 ---------- */
  var N = 6 /* 整张纸 6 × 6 格；小三角写成 "r,c,k"，k = 0 上 1 右 2 下 3 左 */
  function flipLR(t, w) { return [t[0], w - 1 - t[1], t[2] % 2 ? 4 - t[2] : t[2]] }
  function flipUD(t, h) { return [h - 1 - t[0], t[1], t[2] % 2 ? t[2] : 2 - t[2]] }
  function uniq(ts) { var h = {}; return ts.filter(function (t) { var k = t.join(); if (h[k]) return false; h[k] = 1; return true }) }
  function key(ts) { return ts.map(function (t) { return t.join('') }).sort().join('.') }
  /* 折好的一层（左边一半，或左上四分之一）展开成整张 */
  function open(ts, folds) {
    var a = folds > 1 ? ts.concat(ts.map(function (t) { return flipUD(t, N) })) : ts
    return uniq(a.concat(a.map(function (t) { return flipLR(t, N) })))
  }
  /* 画一张纸 w × h 格，剪掉 cut；folds 画折痕（虚线）的边 */
  function paper(w, h, cut, g, x0, y0, o) {
    o = o || {}
    var gone = {}, d = '', e = '', black = ''
    cut.forEach(function (t) { gone[t.join()] = 1 })
    function P(r, c, k) { var x = x0 + c * g, y = y0 + r * g, m = [x + g / 2, y + g / 2], q = [[x, y], [x + g, y], [x + g, y + g], [x, y + g]]; return [q[k], q[(k + 1) % 4], m] }
    function line(a, b) { return 'M' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + 'L' + b[0].toFixed(1) + ' ' + b[1].toFixed(1) }
    var D = [[-1, 0], [0, 1], [1, 0], [0, -1]]
    for (var r = 0; r < h; r++) for (var c = 0; c < w; c++) for (var k = 0; k < 4; k++) {
      var me = gone[[r, c, k].join()], p = P(r, c, k), r2 = r + D[k][0], c2 = c + D[k][1], out = r2 < 0 || c2 < 0 || r2 >= h || c2 >= w
      if (me) black += '<path class="cut" d="M' + p.map(function (z) { return z[0].toFixed(1) + ' ' + z[1].toFixed(1) }).join('L') + 'Z" fill="' + (o.show ? '#222' : '#fff') + '" stroke="' + (o.show ? '#222' : '#fff') + '" stroke-width="0.6"/>'
      if (out ? !me || o.show : !!gone[[r2, c2, (k + 2) % 4].join()] !== !!me && k < 2 && !o.show) e += line(p[0], p[1])
      if (!o.show && !!gone[[r, c, (k + 1) % 4].join()] !== !!me) e += line(p[1], p[2])
    }
    var s = '<rect x="' + x0 + '" y="' + y0 + '" width="' + w * g + '" height="' + h * g + '" fill="' + (o.show ? '#fff' : '#ddd') + '"/>' + black + '<path d="' + e + '" fill="none" stroke="#000" stroke-width="1.4" stroke-linecap="round"/>'
    ;(o.dash || []).forEach(function (l) { d += 'M' + (x0 + l[0] * g) + ' ' + (y0 + l[1] * g) + 'L' + (x0 + l[2] * g) + ' ' + (y0 + l[3] * g) })
    return s + (d ? '<path d="' + d + '" fill="none" stroke="#000" stroke-width="1.2" stroke-dasharray="4 3"/>' : '')
  }
  /* 折好的纸上随便剪一刀（w × h 格）：靠折痕、靠外边、角上、中间的洞 */
  function snip(w, h) {
    var r = R(0, h - 1), c = R(0, w - 1), kind = U.pick(['cell', 'tri', 'tri', 'corner', 'corner', 'two'])
    if (kind === 'cell') return [0, 1, 2, 3].map(function (k) { return [r, c, k] })
    if (kind === 'tri') { /* 只靠边 */
      var es = []; if (r === 0) es.push(0); if (c === w - 1) es.push(1); if (r === h - 1) es.push(2); if (c === 0) es.push(3)
      return es.length ? [[r, c, U.pick(es)]] : null
    }
    if (kind === 'corner') { var q = U.pick([[0, 0, 3, 0], [0, w - 1, 0, 1], [h - 1, w - 1, 1, 2], [h - 1, 0, 2, 3]]); return [[q[0], q[1], q[2]], [q[0], q[1], q[3]]] }
    if (h > 1 && r < h - 1) return [0, 1, 2, 3].map(function (k) { return [r, c, k] }).concat([0, 1, 2, 3].map(function (k) { return [r + 1, c, k] }))
    return null
  }
  function genZhan(s) {
    var d = s.difficulty, folds = d === 'L1' ? 1 : d === 'L2' ? U.pick([1, 2]) : 2, m = d === 'L1' ? 1 : d === 'L2' ? 3 - folds : 2, w = N / 2, h = folds > 1 ? N / 2 : N, cut = [], i, near = 0
    for (i = 0; i < m; i++) { var t = snip(w, h); if (!t) return null; cut = cut.concat(t) }
    if (uniq(cut).length !== cut.length || cut.length > 12) return null
    /* 两处剪口不能挨着（挨着看不清） */
    if (m === 2) { var cells = uniq(cut.map(function (t) { return [t[0], t[1]] })); if (cells.some(function (a, i) { return cells.some(function (b, j) { return j > i && Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1 && cut.length < 9 }) })) return null }
    var A = open(cut, folds), ka = key(A), seen = {}, os = [A]
    seen[ka] = 1
    function put(ts) { var k = key(ts); if (!seen[k]) { seen[k] = 1; bad.push(ts) } }
    var bad = [], inLR = cut.map(function (t) { return flipLR(t, w) }), inUD = cut.map(function (t) { return flipUD(t, h) })
    put(open(inLR, folds)) /* 折痕和开口弄反了 */
    put(uniq(cut.concat(cut.map(function (t) { return [t[0], t[1] + w, t[2]] })).concat(folds > 1 ? cut.concat(cut.map(function (t) { return [t[0], t[1] + w, t[2]] })).map(function (t) { return [t[0] + h, t[1], t[2]] }) : []))) /* 平移，没照镜子 */
    if (folds > 1) { put(open(cut, 1)); put(open(inUD, 2)); put(uniq(cut.concat(cut.map(function (t) { return flipUD(t, N) })))) } else { put(open(inUD, 1)); put(cut) }
    if (bad.length < 3) return null
    os = U.shuffled(os.concat(U.shuffled(bad).slice(0, 3)))
    var no = CIRC[os.indexOf(A)], g = 9, W = N * g, y = 4, s1 = ''
    /* 上一行：折的过程 */
    s1 += paper(N, N, [], g, 4, y, { show: 1, dash: [[3, 0, 3, N]] }) + arrow(4 + W * 0.75, y + 14, 4 + W * 0.25, y + 14)
    var x = 4 + W + 26
    s1 += txt(x - 13, y + W / 2 + 5, '→')
    if (folds > 1) { s1 += paper(3, N, [], g, x, y, { show: 1, dash: [[0, 3, 3, 3]] }) + arrow(x + 13, y + W * 0.78, x + 13, y + W * 0.24); x += W / 2 + 26; s1 += txt(x - 13, y + W / 2 + 5, '→') }
    s1 += paper(w, h, cut, g, x, y, { show: 1 })
    var y2 = y + W + 12
    os.forEach(function (o, i) { s1 += txt(i * (W + 26) + 8, y2 + 13, CIRC[i]) + paper(N, N, o, g, i * (W + 26) + 18, y2) })
    var half = open(cut, 1), dg = 8, ds = paper(w, h, cut, dg, 2, 2), dx = w * dg + 24
    if (folds > 1) { ds += txt(dx - 11, 28, '→') + paper(3, N, uniq(cut.concat(cut.map(function (t) { return flipUD(t, N) }))), dg, dx, 2, { dash: [[0, 3, 3, 3]] }); dx += 3 * dg + 22 }
    ds += txt(dx - 11, 28, '→') + paper(N, N, A, dg, dx, 2, { dash: folds > 1 ? [[3, 0, 3, N], [0, 3, N, 3]] : [[3, 0, 3, N]] })
    return mk('zhan', {
      theme: folds + '', stem: '一张正方形纸，' + (folds > 1 ? '先从右往左对折，再从下往上对折' : '从右往左对折一次') + '，剪掉涂黑的地方。展开以后是哪一个？', fig: U.svgBox(4 * (W + 26), y2 + W + 4, 'fig-e3', 1.45, s1), ans: no, label: '是', work: '画一画',
      sol: [
        ['想一想', '折痕像一面镜子，展开以后，折痕两边一模一样、方向相反。'],
        ['第 1 步', folds > 1 ? '先往下翻开：上面剪掉的，照镜子画到下面。' : '往右翻开：左边剪掉的，照镜子画到右边。'],
        folds > 1 ? ['第 2 步', '再往右翻开：左边剪掉的，照镜子画到右边。一共 4 层，每处都剪了 4 次。'] : ['第 2 步', '靠近折痕的，展开后靠近中间；离折痕远的，展开后在两边。'],
        ['第 3 步', '和 ' + no + ' 一样。']
      ], dia: U.svgBox(dx + W, W + 2, 'fig-e2', 1.3, ds), key: folds + ':' + key(cut) + ':' + os.map(key).join('/')
    })
  }
  function txt(x, y, t) { return '<text x="' + x + '" y="' + y + '" font-size="13" text-anchor="middle">' + t + '</text>' }
  function arrow(x1, y1, x2, y2) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = ''
    ;[2.6, -2.6].forEach(function (z) { h += 'M' + x2 + ' ' + y2 + 'L' + (x2 + 5 * Math.cos(a + z)).toFixed(1) + ' ' + (y2 + 5 * Math.sin(a + z)).toFixed(1) })
    return '<path d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + h + '" fill="none" stroke="#000" stroke-width="1.2"/>'
  }

  /* ---------- 对折几次 ---------- */
  function pow(n) { return Math.pow(2, n) }
  function chain(n) { var r = [1]; for (var i = 0; i < n; i++) r.push(r[i] * 2); return r }
  function steps(n) { return '每对折一次，层数就变成 2 个原来那么多：' + chain(n).slice(1).map(function (x, i) { return i ? x / 2 + ' + ' + x / 2 + ' = ' + x : '1 + 1 = 2' }).join('，') + '，' + n + ' 次后是 ' + pow(n) + ' 层。' }
  function genCeng(s) {
    var d = s.difficulty, form = U.pick(d === 'L1' ? ['ceng', 'chang', 'chang'] : d === 'L2' ? ['hen', 'chang', 'dao', 'hou'] : ['hen', 'daohen', 'yuan', 'hou']), n = d === 'L1' ? R(1, 3) : d === 'L2' ? R(2, 4) : R(3, 5), P = pow(n), p, th = U.pick(['纸条', '绳子', '彩带']), w = th === '绳子' ? '一根绳子' : '一条' + th
    if (form === 'ceng') return mk('ceng', { theme: form, stem: w + '，一次一次地对折。对折 ' + (n + 1) + ' 次以后，一共有几层？', ans: P * 2, unit: '层', label: '一共有', suffix: '层。', sol: [['第 1 步', steps(n + 1)], ['小心陷阱', '不是每次多 2 层，是每一层都变成 2 层。']], key: form + ':' + (n + 1) })
    if (form === 'chang') { p = R(2, d === 'L1' ? 9 : 6); if (P * p > 80) return null; return mk('ceng', { theme: form, stem: w + '长 ' + P * p + ' 厘米，对折 ' + n + ' 次以后，长几厘米？', ans: p, unit: '厘米', label: '长', suffix: '厘米。', sol: [['想一想', '每对折一次，长短就变成一半。'], ['算一算', chain(n).slice(1).map(function (x, i) { return '第 ' + (i + 1) + ' 次：' + P * p / chain(n)[i] + ' ÷ 2 = ' + P * p / x }).join('；') + '（厘米）。']], key: form + ':' + n + ',' + p }) }
    if (form === 'yuan') { p = R(2, 9); if (P * p > 100) return null; return mk('ceng', { theme: form, stem: w + '对折 ' + n + ' 次以后，长 ' + p + ' 厘米。原来长几厘米？', ans: P * p, unit: '厘米', label: '原来长', suffix: '厘米。', sol: [['想一想', '倒着想：打开一次，长短就加上一个自己。'], ['算一算', chain(n).slice(1).map(function (x) { return p * x / 2 + ' + ' + p * x / 2 + ' = ' + p * x }).join('，') + '（厘米）。']], key: form + ':' + n + ',' + p }) }
    if (form === 'hen') return mk('ceng', { theme: form, stem: '一张长纸条，' + U.pick(['一直朝同一个方向', '每次都从右往左']) + '对折 ' + n + ' 次，再打开。纸条上有几条折痕？', ans: P - 1, unit: '条', label: '有', suffix: '条折痕。', sol: [['第 1 步', steps(n)], ['第 2 步', '打开以后，折痕把纸条分成 ' + P + ' 段。'], ['第 3 步', P + ' 段中间有 ' + P + ' − 1 = ' + (P - 1) + '（条）折痕。'], ['小心陷阱', '最两头是纸边，不是折痕。']], key: form + ':' + n })
    if (form === 'daohen') return mk('ceng', { theme: form, stem: '一张长纸条，一次一次对折以后打开，上面有 ' + (P - 1) + ' 条折痕。一共对折了几次？', ans: n, unit: '次', label: '对折了', suffix: '次。', sol: [['第 1 步', (P - 1) + ' 条折痕把纸条分成 ' + (P - 1) + ' + 1 = ' + P + '（段），就是 ' + P + ' 层。'], ['第 2 步', steps(n)], ['第 3 步', '对折了 ' + n + ' 次。']], key: form + ':' + n })
    if (form === 'dao') return mk('ceng', { theme: form, stem: w + '，对折几次以后，正好有 ' + P + ' 层？', ans: n, unit: '次', label: '对折', suffix: '次。', sol: [['第 1 步', steps(n)], ['第 2 步', '要对折 ' + n + ' 次。']], key: form + ':' + n })
    /* hou：先对折 n 次再打开一次 / 几张纸叠着折 */
    p = R(2, d === 'L2' ? 5 : 6); if (p * P > 100) return null
    return mk('ceng', { theme: form, stem: p + ' 张纸叠在一起，对折 ' + n + ' 次以后，一共有几层？', ans: p * P, unit: '层', label: '一共有', suffix: '层。', sol: [['第 1 步', '开始就有 ' + p + ' 层。每对折一次，层数加上一个自己。'], ['第 2 步', chain(n).slice(1).map(function (x) { return p * x / 2 + ' + ' + p * x / 2 + ' = ' + p * x }).join('，') + '（层）。']], key: form + ':' + n + ',' + p })
  }
  function genJian(s) {
    var d = s.difficulty, n = d === 'L1' ? R(1, 2) : d === 'L2' ? R(1, 3) : R(2, 4), m = d === 'L1' ? R(1, 4) : d === 'L2' ? R(1, 4) : R(1, 5), P = pow(n), e = m * P + 1, back = d === 'L3' && U.rand() < 0.5
    if (e > 70 || m === 1 && d !== 'L1' && n < 2) return null
    var g = 0, th = U.pick(['绳子', '彩带', '铁丝']), W = 120, sv = '', i, pw = n > 3 ? 4 : 6
    /* 图：叠成 P 层的绳子，竖着 m 刀 */
    for (i = 0; i < P; i++) sv += '<path d="M6 ' + (12 + i * pw) + 'H' + W + '" stroke="#000" stroke-width="1.3"/>'
    for (i = 0; i < P - 1; i++) { var side = i % 2 ? 6 : W; sv += '<path d="M' + side + ' ' + (12 + i * pw) + 'a' + pw / 2 + ' ' + pw / 2 + ' 0 0 ' + (i % 2 ? 0 : 1) + ' 0 ' + pw + '" fill="none" stroke="#000" stroke-width="1.3"/>' }
    for (i = 1; i <= m; i++) sv += '<path class="k" d="M' + (6 + (W - 6) * i / (m + 1)).toFixed(1) + ' 4V' + (20 + (P - 1) * pw) + '" stroke="#000" stroke-width="1.4" stroke-dasharray="3 2"/>'
    var dia = U.svgBox(W + 8, 24 + (P - 1) * pw, 'fig-e2', 1.2, sv), one = '一刀下去，' + P + ' 层都断了，就是剪断 ' + P + ' 处'
    if (back) return mk('jian', {
      theme: 'dao', stem: '一根' + th + '对折 ' + n + ' 次，折好以后剪了几刀（不剪在折的地方），打开一共有 ' + e + ' 段。剪了几刀？', ans: m, unit: '刀', label: '剪了', suffix: '刀。',
      sol: [['第 1 步', e + ' 段是剪断 ' + e + ' − 1 = ' + m * P + '（处）。'], ['第 2 步', '对折 ' + n + ' 次有 ' + P + ' 层，' + one + '。'], ['第 3 步', m * P + ' ÷ ' + P + ' = ' + m + '（刀）。']], dia: dia, key: 'dao:' + n + ',' + m
    })
    return mk('jian', {
      theme: 'zheng', stem: '一根' + th + '对折 ' + n + ' 次，' + (m === 1 ? '从中间剪 1 刀' : '折好以后剪 ' + m + ' 刀（不剪在折的地方）') + '，打开一共有几段？', ans: e, unit: '段', label: '一共有', suffix: '段。',
      sol: [['第 1 步', '对折 ' + n + ' 次有 ' + P + ' 层。'], ['第 2 步', one + (m > 1 ? '。' + m + ' 刀剪断 ' + (P > 9 ? new Array(m + 1).join(' + ' + P).slice(3) : P + ' × ' + m) + ' = ' + P * m + '（处）' : '') + '。'], ['第 3 步', '剪断 1 处是 2 段，段数比剪断的地方多 1：' + P * m + ' + 1 = ' + e + '（段）。']], dia: dia, key: 'zheng:' + n + ',' + m
    })
  }

  /* ---------- 折字母 ---------- */
  var L = {
    C: ['####', '#...', '#...', '#...', '####'], E: ['####', '#...', '####', '#...', '####'], F: ['####', '#...', '###.', '#...', '#...'], H: ['#..#', '#..#', '####', '#..#', '#..#'],
    L: ['#...', '#...', '#...', '#...', '####'], O: ['####', '#..#', '#..#', '#..#', '####'], P: ['####', '#..#', '####', '#...', '#...'], T: ['#####', '..#..', '..#..', '..#..', '..#..'],
    U: ['#..#', '#..#', '#..#', '#..#', '####'], J: ['...#', '...#', '...#', '#..#', '####'], Z: ['####', '...#', '####', '#...', '####'], A: ['####', '#..#', '####', '#..#', '#..#'], I: ['###', '.#.', '.#.', '.#.', '###']
  }
  function cells(ch) { var o = []; L[ch].forEach(function (r, i) { r.split('').forEach(function (x, j) { if (x === '#') o.push([i, j]) }) }); return o }
  /* 折：ax 'r' 右边折到左边、'l' 左边折到右边、'u' 下面折到上面、'd' 上面折到下面；at = 折痕在第 at 格后面。返回 {格子: 层数} */
  function fold(cs, ax, at) {
    var m = {}, moved = 0
    cs.forEach(function (c) {
      var r = c[0], q = c[1], v = ax === 'r' || ax === 'l' ? q : r, go = ax === 'r' || ax === 'u' ? v >= at : v < at
      if (go) { moved++; v = 2 * at - 1 - v; if (ax === 'r' || ax === 'l') q = v; else r = v }
      m[r + ',' + q] = (m[r + ',' + q] || 0) + 1
    })
    return moved && moved < cs.length ? m : null
  }
  function nf(m) { /* 平移到左上角 */
    var ks = Object.keys(m).map(function (k) { return k.split(',').map(Number).concat(m[k]) }), a = Math.min.apply(null, ks.map(function (k) { return k[0] })), b = Math.min.apply(null, ks.map(function (k) { return k[1] }))
    return ks.map(function (k) { return [k[0] - a, k[1] - b, k[2]] }).sort(function (x, y) { return x[0] - y[0] || x[1] - y[1] })
  }
  function eight(ks) {
    var out = [], a = ks
    for (var i = 0; i < 8; i++) { var m = {}; a.forEach(function (c) { m[c[0] + ',' + c[1]] = c[2] }); out.push(nf(m).join(' ')); a = a.map(function (c) { return [c[1], -c[0], c[2]] }); if (i === 3) a = a.map(function (c) { return [c[0], -c[1], c[2]] }) }
    return out
  }
  var ALL = null
  function allFolds() {
    if (ALL) return ALL
    ALL = {}
    Object.keys(L).forEach(function (ch) {
      ALL[ch] = []
      ;['r', 'l', 'u', 'd'].forEach(function (ax) {
        var len = ax === 'r' || ax === 'l' ? L[ch][0].length : L[ch].length
        for (var at = 1; at < len; at++) { var m = fold(cells(ch), ax, at); if (m) { var f = nf(m); ALL[ch].push({ ax: ax, at: at, m: f, all: eight(f), two: f.some(function (c) { return c[2] > 1 }) }) } }
      })
    })
    return ALL
  }
  function drawLetter(ks, g, x, y) {
    var h = {}, s = '', d = ''
    ks.forEach(function (c) { h[c[0] + ',' + c[1]] = 1 })
    ks.forEach(function (c) {
      var X = x + c[1] * g, Y = y + c[0] * g
      s += '<rect class="' + (c[2] > 1 ? 'c2' : 'c1') + '" x="' + X + '" y="' + Y + '" width="' + g + '" height="' + g + '" fill="' + (c[2] > 1 ? '#8a8a8a' : '#e6e6e6') + '"/>'
      if (!h[(c[0] - 1) + ',' + c[1]]) d += 'M' + X + ' ' + Y + 'h' + g
      if (!h[(c[0] + 1) + ',' + c[1]]) d += 'M' + X + ' ' + (Y + g) + 'h' + g
      if (!h[c[0] + ',' + (c[1] - 1)]) d += 'M' + X + ' ' + Y + 'v' + g
      if (!h[c[0] + ',' + (c[1] + 1)]) d += 'M' + (X + g) + ' ' + Y + 'v' + g
    })
    return s + '<path d="' + d + '" fill="none" stroke="#000" stroke-width="1.4" stroke-linecap="square"/>'
  }
  var HOW = { r: '右边往左折', l: '左边往右折', u: '下面往上折', d: '上面往下折' }
  function genZimu(s) {
    var d = s.difficulty, F = allFolds(), ch = U.pick(Object.keys(L)), f = U.pick(F[ch]), code = f.m.join(' ')
    if (d === 'L1' ? !f.two : false) return null
    var bad = U.shuffled(Object.keys(L).filter(function (x) { return x !== ch && F[x].every(function (q) { return q.all.indexOf(code) < 0 }) }))
    if (d !== 'L1') bad.sort(function (a, b) { return Math.abs(cells(a).length - cells(ch).length) - Math.abs(cells(b).length - cells(ch).length) })
    if (bad.length < 3) return null
    /* L3：折好以后再转一下 */
    var turn = d === 'L3' ? R(1, 3) : 0, m = f.m
    for (var i = 0; i < turn; i++) { var q = {}; m.forEach(function (c) { q[c[1] + ',' + (-c[0])] = c[2] }); m = nf(q) }
    var os = U.shuffled([ch].concat(bad.slice(0, 3))), no = CIRC[os.indexOf(ch)], g = 9, sv = drawLetter(m, g, 4, 6) + txt(66, 34, '是')
    os.forEach(function (o, j) { sv += txt(90 + j * 68, 20, CIRC[j]) + drawLetter(cells(o).map(function (c) { return [c[0], c[1], 1] }), g, 100 + j * 68, 6) })
    var one = f.m.filter(function (c) { return c[2] < 2 }).length, two = f.m.length - one
    return mk('zimu', {
      stem: '一张剪成字母形状的纸，折一次变成左边的样子' + (turn ? '，还转了方向' : '') + (two ? '（深色的地方是两层）' : '') + '。原来是哪个字母？', fig: U.svgBox(376, 56, 'fig-e2', 1.35, sv), ans: no, label: '是', work: '数格子',
      sol: [
        ['第 1 步', two ? '浅色 ' + one + ' 格是一层，深色 ' + two + ' 格是两层，打开一共 ' + one + ' + ' + two + ' + ' + two + ' = ' + (one + two * 2) + '（格）。' : '没有叠在一起的地方，打开还是 ' + one + ' 格。'],
        ['第 2 步', '找格子数一样的字母，再试一试从哪儿折。'],
        ['第 3 步', no + ' 的字母，把' + HOW[f.ax] + '，就是' + (turn ? '左边的样子（再转一转）' : '左边的样子') + '。']
      ], dia: U.svgBox(130, 56, 'fig-e1', 1.2, drawLetter(cells(ch).map(function (c) { return [c[0], c[1], 1] }), g, 4, 6) + foldLine(ch, f, g) + txt(62, 34, '→') + drawLetter(f.m, g, 78, 6)), key: d + ':' + m.join(' ') + ':' + os.join('')
    })
  }
  function foldLine(ch, f, g) { var w = L[ch][0].length * g, h = L[ch].length * g, p = f.at * g; return '<path d="' + (f.ax === 'r' || f.ax === 'l' ? 'M' + (4 + p) + ' 1V' + (h + 11) : 'M0 ' + (6 + p) + 'H' + (w + 9)) + '" stroke="#000" stroke-width="1.3" stroke-dasharray="4 2"/>' }

  function hookFig() {
    var c = [[2, 2, 0], [2, 2, 1], [2, 2, 2], [2, 2, 3]]
    return U.svgBox(150, 62, 'fig-e2', 1.3, paper(N, N, [], 9, 2, 4, { show: 1, dash: [[3, 0, 3, N], [0, 3, N, 3]] }) + txt(74, 36, '→') + paper(3, 3, c, 9, 90, 18, { show: 1 }))
  }
  function moveFig() {
    var c = [[0, 0, 0], [0, 0, 3], [1, 2, 1]], h = uniq(c.concat(c.map(function (t) { return flipUD(t, N) })))
    return U.svgBox(150, 60, 'fig-e2', 1.2, paper(3, 3, c, 8, 2, 2) + txt(38, 30, '→') + paper(3, N, h, 8, 50, 2, { dash: [[0, 3, 3, 3]] }) + txt(86, 30, '→') + paper(N, N, open(c, 2), 8, 98, 2, { dash: [[3, 0, 3, N], [0, 3, N, 3]] }))
  }

  var TOPIC = {
    id: 'zhezhijj',
    no: '22',
    stage: 'L2A',
    adv: true,
    name: '折纸和剪纸（进阶）',
    lesson: {
      v2: true,
      type: 'method',
      title: '折纸和剪纸（进阶） · 方法讲解',
      goal: '会想出剪一刀以后展开的样子；对折几次，会算有几层、几条折痕、剪成几段。',
      think: {
        q: '一根绳子对折 3 次，从中间剪 2 刀，一共有几段？',
        a: '17 段。对折 3 次有 8 层，一刀断 8 处，两刀断 8 × 2 = 16 处，16 + 1 = 17（段）。'
      },
      sections: [
        {
          kind: 'hook',
          paras: ['「轴对称图形」学过：对折以后两边能完全重合。', '这次换一换：先折两次，在角上剪掉一小块，展开以后有几个洞？你先猜，再真的剪一剪。'],
          figHTML: hookFig()
        },
        {
          kind: 'move',
          name: '一层一层展开，像照镜子',
          tip: '折痕就是镜子，倒着一次一次打开。',
          steps: ['最后折的，最先打开。', '剪掉的地方，照着折痕画出镜子里的样子。', '再打开一次，再照一次。靠近折痕的，会跑到中间来。'],
          pitfall: '不是搬过去，是翻过去，左右的方向要反过来。',
          figHTML: moveFig(),
          variants: ['zhan']
        },
        {
          kind: 'move',
          name: '先数几层',
          tip: '对折一次，每一层都变成两层：2、4、8、16……',
          steps: ['从 1 层开始，每折一次加上一个自己。', '折痕比段数少 1：8 段中间有 7 条折痕。', '剪一刀，几层就断几处；段数比断的地方多 1。'],
          pitfall: '对折 3 次不是 6 层，是 2、4、8，一共 8 层。',
          variants: ['ceng', 'jian']
        },
        {
          kind: 'move',
          name: '数格子，翻回去',
          tip: '两层的地方，打开以后要算两次。',
          steps: ['一层的格子算一次，两层的格子算两次，先算原来有几格。', '找格子数一样的字母。', '在心里沿一条边翻开，看能不能对上。'],
          pitfall: '折好以后还可能转了方向，头歪一歪再看。',
          variants: ['zimu']
        },
        {
          kind: 'pick',
          rows: [
            ['折好剪一刀，问展开的样子', '一层一层展开，像照镜子', ['zhan']],
            ['问对折几次有几层、几条折痕、剪成几段', '先数几层', ['ceng', 'jian']],
            ['给折好的样子，问原来是什么', '数格子，翻回去', ['zimu']]
          ]
        },
        { kind: 'chant', chant: '折痕当成小镜子，倒着打开照一照；一层变两层，二四八十六；一刀断几处，段数再加一。' }
      ]
    },
    variants: [
      { id: 'zhan', setting: 'vZzjZhan', label: '展开是哪一个', idea: '折痕像镜子，最后折的最先打开，剪掉的地方照着折痕翻过去画，一次一次打开。', gen: U.retry(genZhan) },
      { id: 'ceng', setting: 'vZzjCeng', label: '几层、几条折痕', idea: '每对折一次，每层都变成两层，从 1 开始一次次加上自己；折痕比段数少 1。', gen: U.retry(genCeng) },
      { id: 'jian', setting: 'vZzjJian', label: '剪成几段', idea: '先算有几层，一刀断几层就是断几处，断的地方加 1 就是段数。', gen: U.retry(genJian) },
      { id: 'zimu', setting: 'vZzjZimu', label: '折起来的字母', idea: '两层的格子算两次，算出原来有几格，再找一样多的字母，沿折痕翻开对一对。', gen: U.retry(genZimu) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '折纸和剪纸（进阶）练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  TOPIC._test = { open: open, paper: paper, cells: cells, fold: fold, drawLetter: drawLetter }
  root.SumSum.aoshu.topics.zhezhijj = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
