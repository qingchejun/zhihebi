/* 图形计数（进阶）· 讲解视频分镜 v1（2026-12-11，method 四招；对照学而思大白本一年级第 9 讲 图形计数，招式从案例篇视频板书总结）
 * 开场直接进题：5 行 5 列的方格一共几个正方形？田字一格一格挪，挪不过来（第一招揭晓 55）。
 * 第一招 一行几个乘几行：5×5 → 25 + 16 + 9 + 4 + 1 = 55；你来试 3 行 4 列 → 12 + 6 + 2 = 20。
 * 第二招 斜着的也要数（冲突：钉子板正着的数完了，绳子还能斜着套）：4×4 钉子 正 14 + 斜 6 = 20；你来试 3 行 4 列钉子 8 + 2 = 10。
 * 第三招 数一个，转一转（冲突：不是方格，没有行可以乘）：六角星 小尖 6 + 大 2 = 8；你来试 五角星 5 + 5 = 10。
 * 第四招 一个点一个点数（冲突：角不只在一个顶点上）：三角形从顶点画 2 条线 6 + 1 + 1 + 2 + 2 = 12；你来试 直线上一点画 2 条线 6 − 1 = 5。
 * 挑战「这次用哪一招？」：正方形和两条对角线，转一转 4 + 4 = 8。
 * 拓展：8 行 8 列的棋盘一共几个正方形（204，讲解页 think）。
 * 所有例题都用出题器 js/aoshu-topic-shutujj.js 的 _test（sqTotal、dingSquares、starClasses、figAngles）核对过。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420', PURPLE = '#8a5cc4'
  var HL = 'rgba(246,196,70,0.45)', HLB = 'rgba(63,127,196,0.28)', HLR = 'rgba(217,68,58,0.25)', HLG = 'rgba(61,154,92,0.28)'

  /* 配音读音：这一课「数」都是动词（shǔ）；「行」都是行列（háng）；「边长」的长读 cháng */
  function rd(s) {
    return s.replace(/数/g, '蜀').replace(/转一转/g, '转一赚').replace(/行/g, '杭').replace(/边长/g, '边常').replace(/重合/g, '虫合')
  }
  function B(sub, say, o) {
    o = o || {}
    var b = { sub: sub, say: say }
    if (/[数行转]|边长|重合/.test(say)) b.tts = rd(say)
    if (o.tts) b.tts = o.tts
    ;['pause', 'rate', 'pitch', 'polyOk'].forEach(function (k) { if (o[k] !== undefined) b[k] = o[k] })
    return b
  }
  function lbl(x, y, s, color, at, o) {
    o = o || {}
    return { t: 'txt', id: o.id, x: x, y: y, s: s, size: o.size || 46, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, glow2: o.glow2, dim: o.dim, overlapOk: true }
  }
  function fill(id, at, val) { return { t: 'fill', id: id, at: at, val: val } }
  function svg(x0, y0, w, h, html, at, o) {
    o = o || {}
    return { t: 'svg', id: o.id, x: x0 + w / 2, y: y0 + h / 2, w: w, h: h, html: html, at: at, out: o.out, glow: o.glow, glow2: o.glow2, anim: o.anim, dim: o.dim, draw: o.draw, dur: o.dur, move: o.move, overlapOk: true }
  }
  function node(cx, cy, w, text, color, at, o) {
    o = o || {}
    var fs = o.size || 42, h = fs + 34
    var html = '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="14" fill="#fffaf0" stroke="' + color + '" stroke-width="4"/>' +
      '<text x="' + w / 2 + '" y="' + (h / 2 + fs * 0.36) + '" font-family="KL" font-size="' + fs + '" text-anchor="middle" fill="' + INK + '">' + text + '</text>'
    var e = svg(cx - w / 2, cy - h / 2, w, h, html, at, { out: o.out, glow: o.glow, anim: 'pop', dim: o.dim })
    e.overlapOk = false
    return e
  }
  function think(id, at, x) { return { t: 'think', x: x || 960, y: 790, at: at, from: 5, pulse: id } }
  function stamp(x, y, s, at, o) { return { t: 'stamp', x: x, y: y, s: s, color: RED, size: (o && o.size) || 64, rot: -5, at: at } }
  function slot(id, x, y, at) { return { t: 'slot', id: id, x: x, y: y, size: 200, at: at } }
  function f(x) { return Math.round(x * 10) / 10 }
  function sat(at, d) {
    if (!Array.isArray(at)) return [at, d]
    if (typeof at[1] === 'string') return [at[0], at[1], (at[2] || 0) + d]
    return [at[0], (at[1] || 0) + d]
  }

  /* 多边形（屏幕坐标） */
  function polyEl(pts, at, o) {
    o = o || {}
    var xs = pts.map(function (p) { return p[0] }), ys = pts.map(function (p) { return p[1] })
    var x0 = Math.min.apply(null, xs) - 10, y0 = Math.min.apply(null, ys) - 10
    var w = Math.max.apply(null, xs) - x0 + 10, h = Math.max.apply(null, ys) - y0 + 10
    var html = '<polygon points="' + pts.map(function (p) { return f(p[0] - x0) + ',' + f(p[1] - y0) }).join(' ') + '" fill="' + (o.fill || 'none') + '" stroke="' + (o.stroke || 'none') + '" stroke-width="' + (o.sw || 7) + '" stroke-linejoin="round"' + (o.dash ? ' stroke-dasharray="16 10"' : '') + '/>'
    return svg(x0, y0, w, h, html, at, { anim: o.anim || 'fade', glow: o.glow, out: o.out })
  }

  /* ---------- 方格：左上 (x, y)，每格 c，cols × rows ---------- */
  function G(x, y, c, cols, rows) { return { x: x, y: y, c: c, cols: cols, rows: rows } }
  function gridEl(g, at, o) {
    o = o || {}
    var W = g.cols * g.c + 12, H = g.rows * g.c + 12, p = []
    p.push('<rect x="6" y="6" width="' + (W - 12) + '" height="' + (H - 12) + '" fill="#fffaf0"/>')
    for (var i = 0; i <= g.cols; i++) p.push('<line x1="' + (6 + i * g.c) + '" y1="6" x2="' + (6 + i * g.c) + '" y2="' + (H - 6) + '" stroke="' + INK + '" stroke-width="6" stroke-linecap="square"/>')
    for (var j = 0; j <= g.rows; j++) p.push('<line x1="6" y1="' + (6 + j * g.c) + '" x2="' + (W - 6) + '" y2="' + (6 + j * g.c) + '" stroke="' + INK + '" stroke-width="6" stroke-linecap="square"/>')
    return svg(g.x - 6, g.y - 6, W, H, p.join(''), at, { anim: o.anim || 'pop', glow: o.glow })
  }
  /* s×s 的正方形（列 i、行 j） */
  function sqBox(g, i, j, s, color, at, o) {
    o = o || {}
    var pad = o.pad === undefined ? 9 : o.pad
    var w = s * g.c - 2 * pad
    var html = '<rect x="4" y="4" width="' + w + '" height="' + w + '" rx="6" fill="' + color + '" stroke="' + (o.stroke || 'none') + '" stroke-width="6"' + (o.dash ? ' stroke-dasharray="18 10"' : '') + '/>'
    return svg(g.x + i * g.c + pad - 4, g.y + j * g.c + pad - 4, w + 8, w + 8, html, at, { anim: 'fade', out: o.out })
  }

  /* ---------- 钉子板：左上钉子 (x, y)，间距 d ---------- */
  function N(x, y, d, cols, rows) { return { x: x, y: y, d: d, cols: cols, rows: rows } }
  function NP(n, i, j) { return [n.x + i * n.d, n.y + j * n.d] }
  function nailsEl(n, at) {
    var W = (n.cols - 1) * n.d + 40, H = (n.rows - 1) * n.d + 40, p = []
    for (var i = 0; i < n.cols; i++) for (var j = 0; j < n.rows; j++) p.push('<circle cx="' + (20 + i * n.d) + '" cy="' + (20 + j * n.d) + '" r="13" fill="' + INK + '"/>')
    return svg(n.x - 20, n.y - 20, W, H, p.join(''), at, { anim: 'pop' })
  }
  /* 绳子围的正方形：四个钉子 [[i,j]…] */
  function rope(n, P, color, at, o) {
    o = o || {}
    return polyEl(P.map(function (q) { return NP(n, q[0], q[1]) }), at, { stroke: color, sw: 8, fill: o.fill || 'none', out: o.out, glow: o.glow, dash: o.dash })
  }
  function sqP(i, j, s) { return [[i, j], [i + s, j], [i + s, j + s], [i, j + s]] }
  /* 正框 (i, j, k) 里的第 a 个斜正方形（a = 1 … k−1） */
  function tiltP(i, j, k, a) { var b = k - a; return [[i + a, j], [i + k, j + a], [i + b, j + k], [i, j + b]] }

  /* ---------- 线段图：图坐标 (x, y) → 屏幕 (cx + x·s, cy + y·s) ---------- */
  function TF(cx, cy, s) { return function (p) { return [cx + p[0] * s, cy + p[1] * s] } }
  function figEl(segs, tf, at, o) {
    o = o || {}
    var pts = []
    segs.forEach(function (sg) { pts.push(tf(sg[0]), tf(sg[1])) })
    var x0 = Math.min.apply(null, pts.map(function (p) { return p[0] })) - 10, y0 = Math.min.apply(null, pts.map(function (p) { return p[1] })) - 10
    var w = Math.max.apply(null, pts.map(function (p) { return p[0] })) - x0 + 10, h = Math.max.apply(null, pts.map(function (p) { return p[1] })) - y0 + 10
    var html = segs.map(function (sg) {
      var a = tf(sg[0]), b = tf(sg[1])
      return '<line x1="' + f(a[0] - x0) + '" y1="' + f(a[1] - y0) + '" x2="' + f(b[0] - x0) + '" y2="' + f(b[1] - y0) + '" stroke="' + INK + '" stroke-width="' + (o.sw || 7) + '" stroke-linecap="round"/>'
    }).join('')
    return svg(x0, y0, w, h, html, at, { anim: o.anim || 'pop', glow: o.glow })
  }
  function triHL(pts, tf, color, at, o) {
    o = o || {}
    return polyEl(pts.map(tf), at, { fill: color, stroke: o.stroke, sw: 5, out: o.out, glow: o.glow })
  }
  function rot(p, k, n) { var a = 2 * Math.PI * k / n; return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)] }
  function rotT(T, k, n) { return T.map(function (p) { return rot(p, k, n) }) }
  /* 点上的小圆标（几个角） */
  function dotNum(x, y, s, color, at, o) {
    o = o || {}
    var html = '<circle cx="34" cy="34" r="29" fill="#fffaf0" stroke="' + color + '" stroke-width="5"/>' +
      '<text x="34" y="47" font-family="KL" font-size="38" text-anchor="middle" fill="' + color + '">' + s + '</text>'
    return svg(x - 34, y - 34, 68, 68, html, at, { anim: 'pop', glow: o.glow, out: o.out })
  }
  function pt(x, y, color, at, o) { return svg(x - 16, y - 16, 32, 32, '<circle cx="16" cy="16" r="12" fill="' + color + '"/>', at, { anim: 'pop', out: (o || {}).out }) }
  function cross(x, y, at, out) {
    return svg(x - 40, y - 40, 80, 80, '<path d="M10 10L70 70M70 10L10 70" stroke="' + RED + '" stroke-width="10" stroke-linecap="round"/>', at, { anim: 'pop', out: out })
  }

  /* 图（和出题器 js/aoshu-topic-shutujj.js 的 starFig、angleFig 同一套坐标） */
  var P6 = [[0, -50], [43.3, -25], [43.3, 25], [0, 50], [-43.3, 25], [-43.3, -25]]
  var HEX = [[P6[0], P6[2]], [P6[2], P6[4]], [P6[4], P6[0]], [P6[1], P6[3]], [P6[3], P6[5]], [P6[5], P6[1]]]
  var HEX_TIP = [[0, -50], [14.43, -25], [-14.43, -25]]
  var P5 = [[0, -50], [47.55, -15.45], [29.39, 40.45], [-29.39, 40.45], [-47.55, -15.45]]
  var PENT = [0, 1, 2, 3, 4].map(function (i) { return [P5[i], P5[(i + 2) % 5]] })
  var PENT_TIP = [[0, -50], [11.23, -15.45], [-11.23, -15.45]]
  var PENT_BIG = [[0, -50], [29.39, 40.45], [-18.16, 5.9]]
  var Q = [[-40, -40], [40, -40], [40, 40], [-40, 40]]
  var SQD = [[Q[0], Q[1]], [Q[1], Q[2]], [Q[2], Q[3]], [Q[3], Q[0]], [Q[0], Q[2]], [Q[1], Q[3]]]
  var TRI = [[[0, -52], [-56, 30]], [[0, -52], [56, 30]], [[-56, 30], [56, 30]], [[0, -52], [-18.67, 30]], [[0, -52], [18.67, 30]]]
  var LINE2 = [[[-60, 0], [60, 0]], [[0, 0], [-25, -43.3]], [[0, 0], [25, -43.3]]]

  var S = []

  /* ---------- 0 开场 ---------- */
  var g0 = G(820, 470, 70, 4, 4)
  S.push({
    tag: null,
    beats: [
      B('小朋友，你好！', '小朋友，你好！', { pitch: '+5Hz' }),
      B('今天学数图形的四个新招！', '今天学数图形的四个新招！')
    ],
    els: [
      lbl(960, 200, '奥数 · 线与图形 · 进阶', GREY, 0, { font: 'kai', size: 40, anim: 'fade' }),
      { t: 'tape', x: 960, y: 330, s: '图形计数（进阶）', size: 104, at: [0, 0.2] },
      gridEl(g0, [1, '数图形'])
    ]
  })

  /* ---------- 1 先想一想：5×5 方格 ---------- */
  var g1 = G(300, 230, 110, 5, 5)
  S.push({
    tag: '先想一想',
    beats: [
      B('5 行 5 列的方格，一共有几个正方形？', '五行五列的方格，一共有几个正方形？', { rate: '-6%' }),
      B('按大小分类，田字一格一格挪着数……', '按大小分类，田字一格一格，挪着数……'),
      B('挪了好多次，还容易漏！', '挪了好多次，还容易漏！', { pitch: '+8Hz' }),
      B('今天学几个更快的数法。', '今天学几个更快的数法。', { pause: 0.5 })
    ],
    els: [gridEl(g1, 0),
      sqBox(g1, 0, 0, 2, HLR, [1, '田字'], { stroke: RED, out: [1, '一格一格'] }),
      sqBox(g1, 1, 0, 2, HLR, [1, '一格一格'], { stroke: RED, out: [1, '一格一格', 0.4] }),
      sqBox(g1, 2, 0, 2, HLR, [1, '一格一格', 0.4], { stroke: RED, out: [1, '挪着'] }),
      sqBox(g1, 3, 0, 2, HLR, [1, '挪着'], { stroke: RED, out: [1, '挪着', 0.4] }),
      sqBox(g1, 0, 1, 2, HLR, [1, '挪着', 0.4], { stroke: RED, out: [2, 0] }),
      slot('q1', 1400, 420, [0, '几个']),
      lbl(1400, 640, '挪不过来！', RED, [2, '好多次'], { size: 56 })
    ]
  })

  /* ---------- 2 知识地图 ---------- */
  var MX = [270, 730, 1190, 1650]
  var SIT = ['方格好多', '钉子板', '星星图', '数角，好几个点']
  var MV = ['一行几个乘几行', '斜着的也要数', '数一个，转一转', '一个点一个点数']
  var MC = [ORANGE, BLUE, PURPLE, GREEN]
  var MA = [[0, '方格'], [0, '钉子板'], [0, '星星'], [0, '数角']]
  var MB = [[1, '一行'], [1, '斜着'], [2, '转一转'], [2, '一个点']]
  function mapEls(at, lit) {
    var e = [node(960, 200, 440, '图形计数（进阶）', INK, at, { size: 42 })]
    MX.forEach(function (x, k) { e.push({ t: 'seg', x1: 960, y1: 240, x2: x, y2: 360, color: GREY, sw: 5, at: lit ? at : MA[k] }) })
    MX.forEach(function (x, k) { e.push(node(x, 405, 400, SIT[k], MC[k], lit ? at : MA[k], { size: 38 })) })
    MX.forEach(function (x, k) { e.push({ t: 'varrow', x: x, y1: 452, y2: 540, color: GREY, at: lit ? at : MB[k] }) })
    MX.forEach(function (x, k) { e.push(node(x, 595, 420, MV[k], MC[k], lit ? at : MB[k], { size: 38 })) })
    return e
  }
  S.push({
    tag: '今天学什么',
    beats: [
      B('方格好多？钉子板？星星图？数角有好几个点？', '方格好多？钉子板？星星图？还是数角，有好几个点？'),
      B('今天四招：一行几个乘几行，斜着的也要数，', '今天四招：一行几个乘几行，斜着的也要数，'),
      B('数一个转一转，还有一个点一个点数！', '数一个转一转，还有，一个点一个点数！')
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 第一招：5×5（上） ---------- */
  var g3 = G(250, 230, 100, 5, 5)
  var RX = 1330
  S.push({
    tag: '第一招 | 一行几个乘几行',
    beats: [
      B('第一招：一行几个乘几行。', '第一招：一行几个，乘几行。'),
      B('先看最大的：5 行 5 列，最大是 5×5 的。', '先看最大的：五行五列，最大是五乘五的。'),
      B('1×1 的：一行 5 个，有 5 行，', '一乘一的：一行五个，有五行，'),
      B('5 个 5 个加：25 个。', '五个五个加：二十五个。'),
      B('2×2 的：一行能放几个？从左挪到右：', '二乘二的：一行能放几个？从左挪到右：', { rate: '-6%' }),
      B('1、2、3、4，一行 4 个！', '一、二、三、四，一行四个！', { pitch: '+5Hz' }),
      B('往下也能放 4 行：4 个 4 个加，16 个。', '往下也能放四行：四个四个加，十六个。', { pause: 0.5 })
    ],
    els: [gridEl(g3, 0),
      sqBox(g3, 0, 0, 5, 'none', [1, '最大'], { stroke: GREEN, pad: 3, out: [2, 0] }),
      sqBox(g3, 0, 0, 1, HLB, [2, '一行五个'], { out: [4, 0] }), sqBox(g3, 1, 0, 1, HLB, [2, '一行五个', 0.15], { out: [4, 0] }),
      sqBox(g3, 2, 0, 1, HLB, [2, '一行五个', 0.3], { out: [4, 0] }), sqBox(g3, 3, 0, 1, HLB, [2, '一行五个', 0.45], { out: [4, 0] }),
      sqBox(g3, 4, 0, 1, HLB, [2, '一行五个', 0.6], { out: [4, 0] }),
      lbl(RX, 300, '1×1：5 + 5 + 5 + 5 + 5 = 25', BLUE, [3, '二十五'], { size: 46 }),
      sqBox(g3, 0, 0, 2, HLR, [5, '一'], { stroke: RED, out: [5, '二'] }),
      sqBox(g3, 1, 0, 2, HLR, [5, '二'], { stroke: RED, out: [5, '三'] }),
      sqBox(g3, 2, 0, 2, HLR, [5, '三'], { stroke: RED, out: [5, '四'] }),
      sqBox(g3, 3, 0, 2, HLR, [5, '四'], { stroke: RED, out: [6, '十六'] }),
      sqBox(g3, 0, 1, 2, HLR, [6, '四行'], { stroke: RED, out: [6, '十六'] }),
      sqBox(g3, 0, 2, 2, HLR, [6, '四行', 0.3], { stroke: RED, out: [6, '十六'] }),
      sqBox(g3, 0, 3, 2, HLR, [6, '四行', 0.6], { stroke: RED, out: [6, '十六'] }),
      lbl(RX, 400, '2×2：一行 4 个', RED, [5, '一行四个'], { size: 46 }),
      lbl(RX, 480, '4 + 4 + 4 + 4 = 16', RED, [6, '十六'], { size: 46 })
    ]
  })

  /* ---------- 4 第一招：5×5（下） ---------- */
  S.push({
    tag: '第一招 | 一行几个乘几行',
    beats: [
      B('3×3 的：一行 3 个，3 行，9 个；', '三乘三的：一行三个，三行，九个；'),
      B('4×4 的：一行 2 个，2 行，4 个；最大的 1 个。', '四乘四的：一行两个，两行，四个；最大的，一个。'),
      B('25 + 16 + 9 + 4 + 1，一共 **55** 个！', '二十五加十六加九加四加一，一共五十五个！', { pitch: '+5Hz', pause: 1 }),
      B('小心：5 格宽放 2×2 的，一行是 4 个，不是 5 个。', '小心：五格宽放二乘二的，一行是四个，不是五个。', { pause: 0.4 })
    ],
    els: [gridEl(g3, 0),
      lbl(RX, 260, '1×1：25', BLUE, 0, { size: 46 }),
      lbl(RX, 340, '2×2：16', RED, 0, { size: 46 }),
      sqBox(g3, 0, 0, 3, HLG, [0, '一行三个'], { stroke: GREEN, out: [0, '一行三个', 0.4] }),
      sqBox(g3, 1, 0, 3, HLG, [0, '一行三个', 0.4], { stroke: GREEN, out: [0, '一行三个', 0.8] }),
      sqBox(g3, 2, 0, 3, HLG, [0, '一行三个', 0.8], { stroke: GREEN, out: [1, 0] }),
      lbl(RX, 420, '3×3：3 + 3 + 3 = 9', GREEN, [0, '九个'], { size: 46 }),
      sqBox(g3, 0, 0, 4, HL, [1, '一行两个'], { stroke: ORANGE, out: [1, '一行两个', 0.5] }),
      sqBox(g3, 1, 0, 4, HL, [1, '一行两个', 0.5], { stroke: ORANGE, out: [1, '最大的'] }),
      lbl(RX, 500, '4×4：2 + 2 = 4', ORANGE, [1, '四个'], { size: 46 }),
      sqBox(g3, 0, 0, 5, 'none', [1, '最大的'], { stroke: PURPLE, pad: 3 }),
      lbl(RX, 580, '5×5：1', PURPLE, [1, '最大的'], { size: 46 }),
      stamp(RX, 700, '25+16+9+4+1=55', [2, '五十五'], { size: 54 })
    ]
  })

  /* ---------- 5 第一招 · 你来试：3 行 4 列 ---------- */
  var g5 = G(260, 260, 130, 4, 3)
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('你来试：3 行 4 列的方格，一共几个正方形？', '你来试：三行四列的方格，一共几个正方形？', { rate: '-6%' }),
      B('想一想。', '想一想。', { pause: 5 }),
      B('1×1：一行 4 个，3 行，12 个；', '一乘一：一行四个，三行，十二个；'),
      B('2×2：一行 3 个，2 行，6 个；3×3：2 个。', '二乘二：一行三个，两行，六个；三乘三：两个。'),
      B('12 + 6 + 2 = **20** 个！', '十二加六加二，等于二十个！', { pause: 1 })
    ],
    els: [gridEl(g5, [0, 0.2]),
      slot('q5', 1450, 400, [0, '几个']),
      think('q5', [1, '想一想', 0.5]),
      sqBox(g5, 0, 0, 2, HLR, [3, '一行三个'], { stroke: RED, out: [3, '三乘三'] }),
      sqBox(g5, 2, 1, 2, HLR, [3, '两行'], { stroke: RED, out: [3, '三乘三'] }),
      sqBox(g5, 0, 0, 3, HLG, [3, '两个'], { stroke: GREEN, out: [3, '两个', 0.5] }),
      sqBox(g5, 1, 0, 3, HLG, [3, '两个', 0.5], { stroke: GREEN }),
      lbl(1450, 620, '12 + 6 + 2', BLUE, [4, '十二'], { size: 50 }),
      fill('q5', [4, '等于'], '20')
    ]
  })

  /* ---------- 7 第二招：钉子板（上） ---------- */
  var n7 = N(330, 270, 150, 4, 4)
  S.push({
    tag: '第二招 | 斜着的也要数',
    beats: [
      B('钉子板上有 16 个钉子，用绳子能围几个正方形？', '钉子板上有十六个钉子，用绳子，能围几个正方形？', { rate: '-6%' }),
      B('正着的，用第一招：', '正着的，用第一招：'),
      B('1 格的 9 个，2 格的 4 个，3 格的 1 个：14 个。', '一格的九个，两格的四个，三格的一个：十四个。'),
      B('完了吗？绳子还能斜着套！', '完了吗？绳子还能斜着套！', { pitch: '+8Hz', pause: 0.5 })
    ],
    els: [nailsEl(n7, 0),
      rope(n7, sqP(0, 0, 1), BLUE, [2, '一格'], { out: [2, '两格'] }),
      rope(n7, sqP(1, 1, 2), BLUE, [2, '两格'], { out: [2, '三格'] }),
      rope(n7, sqP(0, 0, 3), BLUE, [2, '三格'], { out: [3, 0] }),
      lbl(1420, 330, '正着的：9 + 4 + 1 = 14', BLUE, [2, '十四'], { size: 50 }),
      rope(n7, tiltP(0, 0, 2, 1), RED, [3, '斜着'], { glow: [3, '斜着', 0.4] }),
      lbl(1420, 470, '斜着的？', RED, [3, '斜着'], { size: 56 })
    ]
  })

  /* ---------- 8 第二招：钉子板（下） ---------- */
  S.push({
    tag: '第二招 | 斜着的也要数',
    beats: [
      B('斜着的正方形，都藏在一个正着的框里。', '斜着的正方形，都藏在一个正着的框里。'),
      B('2 格的框，藏 1 个；2 格的框有 4 个，就是 4 个。', '两格的框，藏一个；两格的框有四个，就是四个。'),
      B('3 格的框，藏 2 个：往左歪一个，往右歪一个。', '三格的框，藏两个：往左歪一个，往右歪一个。'),
      B('3 格的框只有 1 个：2 个。斜着的一共 6 个。', '三格的框只有一个：两个。斜着的一共六个。'),
      B('14 + 6，一共 **20** 个！', '十四加六，一共二十个！', { pitch: '+5Hz', pause: 1 })
    ],
    els: [nailsEl(n7, 0),
      lbl(1420, 300, '正着的：14', BLUE, 0, { size: 50 }),
      rope(n7, sqP(0, 0, 2), GREY, [0, '正着的框'], { dash: true, out: [1, '有四个'] }),
      rope(n7, tiltP(0, 0, 2, 1), RED, [0, 0.3], { out: [2, 0] }),
      rope(n7, tiltP(1, 0, 2, 1), RED, [1, '有四个'], { out: [2, 0] }),
      rope(n7, tiltP(0, 1, 2, 1), RED, [1, '有四个', 0.3], { out: [2, 0] }),
      rope(n7, tiltP(1, 1, 2, 1), RED, [1, '有四个', 0.6], { out: [2, 0] }),
      lbl(1420, 400, '2 格的框：4 个', RED, [1, '就是四个'], { size: 50 }),
      rope(n7, sqP(0, 0, 3), GREY, [2, 0], { dash: true }),
      rope(n7, tiltP(0, 0, 3, 1), RED, [2, '往左歪'], {}),
      rope(n7, tiltP(0, 0, 3, 2), PURPLE, [2, '往右歪'], {}),
      lbl(1420, 500, '3 格的框：2 个', PURPLE, [3, '两个'], { size: 50 }),
      lbl(1420, 600, '斜着的：4 + 2 = 6', RED, [3, '六个'], { size: 50 }),
      stamp(1420, 740, '14 + 6 = 20', [4, '二十'])
    ]
  })

  /* ---------- 9 第二招 · 你来试：3 行 4 列钉子 ---------- */
  var n9 = N(300, 300, 170, 4, 3)
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('你来试：3 行 4 列 12 个钉子，能围几个正方形？', '你来试：三行四列，十二个钉子，能围几个正方形？', { rate: '-6%' }),
      B('想一想。', '想一想。', { pause: 5 }),
      B('正着的：1 格的 6 个，2 格的 2 个，8 个；', '正着的：一格的六个，两格的两个，八个；'),
      B('斜的：2 格的框 2 个，各藏 1 个：8 + 2 = **10**！', '斜着的：两格的框两个，各藏一个：八加二，等于十个！', { pause: 1 })
    ],
    els: [nailsEl(n9, [0, 0.2]),
      slot('q9', 1450, 400, [0, '几个']),
      think('q9', [1, '想一想', 0.5]),
      rope(n9, sqP(0, 0, 2), BLUE, [2, '两格'], { out: [3, 0] }),
      rope(n9, sqP(1, 0, 2), BLUE, [2, '两个'], { out: [3, 0] }),
      rope(n9, tiltP(0, 0, 2, 1), RED, [3, '各藏'], {}),
      rope(n9, tiltP(2, 0, 2, 1), RED, [3, '各藏', 0.3], {}),
      lbl(1450, 620, '8 + 2', BLUE, [3, '八加二'], { size: 50 }),
      fill('q9', [3, '等于'], '10')
    ]
  })

  /* ---------- 11 第三招：六角星 ---------- */
  var tf11 = TF(600, 530, 5.4)
  S.push({
    tag: '第三招 | 数一个，转一转',
    beats: [
      B('第三招：数一个，转一转。', '第三招：数一个，转一转。'),
      B('六角星里有几个三角形？这里可没有一行一行了。', '六角星里有几个三角形？这里，可没有一行一行了。', { rate: '-6%' }),
      B('可是它转一转，样子不变！', '可是，它转一转，样子不变！', { pitch: '+5Hz' }),
      B('先找最小的：尖上这个小三角形。', '先找最小的：尖上这个小三角形。'),
      B('转一转，每个尖上都有一个：6 个。', '转一转，每个尖上都有一个：六个。'),
      B('再找大的：这个大三角形，转一转……', '再找大的：这个大三角形，转一转……'),
      B('转到倒着的那个；再转，又回来了。只有 2 个！', '转到倒着的那个；再转，又回来了。只有两个！', { pitch: '+8Hz', tts: '赚到倒着的那个；再赚，又回来了。只有两个！' }),
      B('6 + 2 = **8** 个！', '六加二，等于八个！', { pause: 1 })
    ],
    els: [figEl(HEX, tf11, [1, '六角星'])].concat([0, 1, 2, 3, 4, 5].map(function (k) {
      return triHL(rotT(HEX_TIP, k, 6), tf11, HLB, k === 0 ? [3, '小三角形'] : [4, '每个尖', 0.3 * (k - 1)], { stroke: BLUE, out: [5, 0] })
    })).concat([
      lbl(1400, 330, '转一转，样子不变', PURPLE, [2, '样子不变'], { size: 50 }),
      lbl(1400, 430, '小尖：6 个', BLUE, [4, '六个'], { size: 50 }),
      triHL([P6[0], P6[2], P6[4]], tf11, HLR, [5, '大三角形'], { stroke: RED, out: [6, '倒着'] }),
      triHL([P6[1], P6[3], P6[5]], tf11, HLR, [6, '倒着'], { stroke: RED, out: [6, '回来'] }),
      triHL([P6[0], P6[2], P6[4]], tf11, HLR, [6, '回来'], { stroke: RED }),
      lbl(1400, 530, '大的：2 个', RED, [6, '两个'], { size: 50 }),
      stamp(1400, 680, '6 + 2 = 8', [7, '等于'])
    ])
  })

  /* ---------- 12 第三招 · 你来试：五角星 ---------- */
  var tf12 = TF(600, 540, 5.6)
  S.push({
    tag: '第三招 | 你来试',
    beats: [
      B('你来试：五角星里有几个三角形？', '你来试：五角星里，有几个三角形？', { rate: '-6%' }),
      B('想一想。', '想一想。', { pause: 5 }),
      B('尖上的小三角形，转一转：5 个；', '尖上的小三角形，转一转：五个；'),
      B('两块拼成的大一点的，转一转也是 5 个：**10** 个！', '两块拼成的，大一点的，转一转也是五个：一共十个！', { pause: 1 })
    ],
    els: [figEl(PENT, tf12, [0, 0.2]),
      slot('q12', 1450, 400, [0, '几个']),
      think('q12', [1, '想一想', 0.5], 1250)
    ].concat([0, 1, 2, 3, 4].map(function (k) {
      return triHL(rotT(PENT_TIP, k, 5), tf12, HLB, [2, '小三角形', 0.25 * k], { stroke: BLUE, out: [3, 0] })
    })).concat([0, 1, 2, 3, 4].map(function (k) {
      return triHL(rotT(PENT_BIG, k, 5), tf12, HLR, [3, '转一转', 0.35 * k], { stroke: RED, out: k < 4 ? [3, '转一转', 0.35 * (k + 1)] : undefined })
    })).concat([
      lbl(1450, 620, '5 + 5', BLUE, [3, '五个'], { size: 50 }),
      fill('q12', [3, '十个'], '10')
    ])
  })

  /* ---------- 14 第四招：一个点一个点数 ---------- */
  var tf14 = TF(620, 520, 5.2)
  var TA = tf14([0, -52]), TB = tf14([-56, 30]), TC = tf14([56, 30]), TD = tf14([-18.67, 30]), TE = tf14([18.67, 30])
  S.push({
    tag: '第四招 | 一个点一个点数',
    beats: [
      B('第四招：一个点一个点数。这个图里有几个角？', '第四招：一个点一个点数。这个图里，有几个角？'),
      B('角不只在顶上！每个点都要看。', '角不只在顶上！每个点，都要看。', { pitch: '+5Hz' }),
      B('顶上的点：4 条边，打枪法：3 + 2 + 1 = 6 个。', '顶上的点：四条边，打枪法：三加二加一，六个。'),
      B('底边两头：各 1 个。', '底边两头：各一个。'),
      B('底边中间的点：3 条边，', '底边中间的点：三条边，'),
      B('左右两条拉成了一条直线，不是角！', '左右两条，拉成了一条直线，不是角！', { pitch: '+8Hz' }),
      B('只剩 2 个；两个点，4 个。', '只剩两个；两个点，四个。'),
      B('6 + 1 + 1 + 2 + 2 = **12** 个！', '六加一加一，加二加二，等于十二个！', { pause: 1 })
    ],
    els: [figEl(TRI, tf14, 0),
      pt(TA[0], TA[1], GREEN, [1, '每个点']), pt(TB[0], TB[1], GREEN, [1, '每个点', 0.15]), pt(TC[0], TC[1], GREEN, [1, '每个点', 0.3]),
      pt(TD[0], TD[1], GREEN, [1, '每个点', 0.45]), pt(TE[0], TE[1], GREEN, [1, '每个点', 0.6]),
      dotNum(TA[0] + 70, TA[1] - 10, '6', GREEN, [2, '六个']),
      dotNum(TB[0] - 50, TB[1] + 40, '1', GREEN, [3, '各一个']), dotNum(TC[0] + 50, TC[1] + 40, '1', GREEN, [3, '各一个', 0.3]),
      { t: 'seg', x1: TB[0], y1: TB[1] + 3, x2: TC[0], y2: TC[1] + 3, color: RED, sw: 12, at: [5, '直线'], out: [6, 0] },
      cross(TD[0], TD[1] + 60, [5, '不是角'], [6, 0]),
      dotNum(TD[0], TD[1] + 60, '2', GREEN, [6, '只剩']), dotNum(TE[0], TE[1] + 60, '2', GREEN, [6, '只剩', 0.3]),
      lbl(1430, 300, '顶上：3 + 2 + 1 = 6', GREEN, [2, '六个'], { size: 46 }),
      lbl(1430, 390, '两头：1 + 1', GREEN, [3, '各一个'], { size: 46 }),
      lbl(1430, 480, '中间：拉直的不算', RED, [5, '不是角'], { size: 46 }),
      lbl(1430, 570, '每个 2 个：2 + 2', GREEN, [6, '四个'], { size: 46 }),
      stamp(1430, 720, '6+1+1+2+2=12', [7, '等于'], { size: 56 })
    ]
  })

  /* ---------- 15 第四招 · 你来试：直线上一点 ---------- */
  var tf15 = TF(560, 600, 6)
  S.push({
    tag: '第四招 | 你来试',
    beats: [
      B('你来试：直线上一点，往上画了 2 条线，有几个角？', '你来试：直线上一个点，往上画了两条线。有几个角？', { rate: '-6%' }),
      B('想一想。', '想一想。', { pause: 5 }),
      B('这个点有 4 条边，打枪法：3 + 2 + 1 = 6；', '这个点有四条边，打枪法：三加二加一，六个；'),
      B('左右拉直的那一对不算：6 − 1 = **5** 个！', '左右拉直的那一对，不算：六减一，等于五个！', { pause: 1 })
    ],
    els: [figEl(LINE2, tf15, [0, 0.2]),
      slot('q15', 1450, 400, [0, '几个']),
      think('q15', [1, '想一想', 0.5]),
      { t: 'seg', x1: 200, y1: 603, x2: 920, y2: 603, color: RED, sw: 12, at: [3, '拉直'] },
      lbl(1450, 620, '6 − 1', GREEN, [3, '六减一'], { size: 50 }),
      fill('q15', [3, '等于'], '5')
    ]
  })

  /* ---------- 17 挑战：这次用哪一招？ ---------- */
  var tf17 = TF(560, 500, 5.2)
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('挑战：正方形里画两条对角线，有几个三角形？', '挑战：正方形里画两条对角线，有几个三角形？', { rate: '-6%' }),
      B('这次用哪一招？想一想。', '这次用哪一招？想一想。', { rate: '-6%', pause: 5 }),
      B('它转一转样子不变：用第三招！', '它转一转，样子不变：用第三招！', { pitch: '+5Hz' }),
      B('小三角形，转一转：4 个；', '小三角形，转一转：四个；'),
      B('两块拼成的，转一转也是 4 个：**8** 个！', '两块拼成的，转一转也是四个：一共八个！', { pause: 1 })
    ],
    els: [figEl(SQD, tf17, [0, 0.2]),
      slot('q17', 1450, 360, [0, '几个']),
      think('q17', [1, '想一想', 0.5], 1250),
      lbl(1450, 560, '数一个，转一转', PURPLE, [2, '第三招'], { size: 50 })
    ].concat([0, 1, 2, 3].map(function (k) {
      return triHL(rotT([[-40, -40], [40, -40], [0, 0]], k, 4), tf17, HLB, [3, '转一转', 0.25 * k], { stroke: BLUE, out: [4, 0] })
    })).concat([0, 1, 2, 3].map(function (k) {
      return triHL(rotT([[-40, -40], [40, -40], [40, 40]], k, 4), tf17, HLR, [4, '转一转', 0.35 * k], { stroke: RED, out: k < 3 ? [4, '转一转', 0.35 * (k + 1)] : undefined })
    })).concat([
      lbl(1450, 660, '4 + 4', BLUE, [4, '四个'], { size: 50 }),
      fill('q17', [4, '八个'], '8')
    ])
  })

  /* ---------- 18 口诀 ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      B('记住口诀：方格大，一行几个乘几行；', '记住口诀：方格大，一行几个乘几行；', { rate: '-15%' }),
      B('钉子板，斜的藏在框里头；', '钉子板，斜的藏在框里头；', { rate: '-15%' }),
      B('星星图，数一个，转一转；', '星星图，数一个，转一转；', { rate: '-15%' }),
      B('数角一个点一个点，拉直了的不算角。', '数角一个点一个点，拉直了的不算角。', { rate: '-15%' })
    ],
    els: [
      { t: 'paper', x: 960, y: 480, w: 1700, h: 600, at: 0 },
      { t: 'chant', x: 960, y: 290, s: '方格大，一行几个乘几行；', color: ORANGE, size: 54, at: [0, '方格'] },
      { t: 'chant', x: 960, y: 420, s: '钉子板，斜的藏在框里头；', color: BLUE, size: 54, at: 1 },
      { t: 'chant', x: 960, y: 550, s: '星星图，数一个，转一转；', color: PURPLE, size: 54, at: 2 },
      { t: 'chant', x: 960, y: 680, s: '数角一个点一个点，拉直了的不算角。', color: GREEN, size: 54, at: 3 }
    ]
  })

  /* ---------- 19 结尾 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      B('四招都学会了！', '四招都学会了！', { pitch: '+5Hz' }),
      B('想一想：8 行 8 列的棋盘上，一共有几个正方形？', '想一想：八行八列的棋盘上，一共有几个正方形？', { rate: '-6%', pause: 1.5 }),
      B('快去练习纸上试试吧！', '快去练习纸上，试试吧！')
    ],
    els: mapEls(0, true).concat(MX.map(function (x) { return { t: 'check', x: x + 175, y: 665, at: 0, sfx: false } })).concat([
      lbl(960, 770, '8 行 8 列的棋盘上，一共有几个正方形？', RED, [1, '想一想'], { size: 50, out: [2, 0] }),
      { t: 'tape', x: 960, y: 790, s: '去练习纸上试试吧！', size: 50, at: [2, '练习纸'] }
    ])
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    var sits = e.slice(5, 9), moves = e.slice(13, 17)
    moves.forEach(function (m, k) {
      if (k === n - 1) m.glow = [0, 0.5]
      if (k >= n) { m.dim = 0; sits[k].dim = 0 }
    })
    for (var k = 0; k < n; k++) e.push({ t: 'check', x: MX[k] + 175, y: 665, at: k === n - 1 ? [0, 0.5] : 0, sfx: k === n - 1 ? undefined : false })
    var say = ['第一招学会了！可钉子板上，还藏着别的。', '第二招也学会了！可星星图，没有格子。', '第三招也学会了！最后，数角。', '四招都学会了！来个挑战！'][n - 1]
    return { tag: '图形计数（进阶） | 学到哪了', beats: [B(say, say, { pitch: '+5Hz', pause: 0.3 })], els: e }
  }
  /* 0 开场 1 引入 2 地图 3 第一招上 4 第一招下 5 你来试 | 6 钉子上 7 钉子下 8 你来试 | 9 六角星 10 你来试 | 11 数角 12 你来试 | 13 挑战 14 口诀 15 结尾 */
  S.splice(13, 0, mapScene(4))
  S.splice(11, 0, mapScene(3))
  S.splice(9, 0, mapScene(2))
  S.splice(6, 0, mapScene(1))

  var tfc = TF(1450, 700, 3.4)
  S.cover = {
    tag: null,
    els: [
      lbl(960, 130, '奥数 · 线与图形 · 进阶', GREY, 0, { font: 'kai', size: 44 }),
      { t: 'tape', x: 960, y: 280, s: '图形计数（进阶）', size: 104, at: 0 },
      lbl(960, 430, '一行几个乘几行 · 斜着的也要数 · 数一个转一转 · 一个点一个点数', RED, 0, { size: 44 }),
      gridEl(G(300, 540, 60, 5, 5), 0),
      nailsEl(N(780, 560, 90, 4, 4), 0),
      rope(N(780, 560, 90, 4, 4), tiltP(0, 0, 3, 1), RED, 0, {}),
      figEl(HEX, tfc, 0),
      triHL(HEX_TIP, tfc, HLB, 0, { stroke: BLUE })
    ]
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
