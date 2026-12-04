/* B20 图形计数：按大小分类 · 讲解视频分镜 v1（L1 补充第二十课，课型 trap：一个方法 + 两个陷阱）
 * 开场直接进题（不提上一课、结尾不预告）。
 * 引入：田字格里有几个正方形？4 个吗？大的也是 → 5 个。
 * 知识地图：方法 按大小分类；陷阱一 倒过来的也算；陷阱二 中号会叠在一起。
 * 方法：2×3 方格，小 6 + 田字 2 = 8；你来试 2×4：8 + 3 = 11。
 * 陷阱一：边长 2 的三角形，小三角形是 3 个吗？中间倒着的也是 → 4，加大的 1 → 5；你来试（再接两块）：小 6 + 中 1 = 7。
 * 陷阱二：3×3 方格的田字只有 1 个吗？挪一格又一个 → 4；一共 9 + 4 + 1 = 14；你来试 3×4 的田字：6 个。
 * 挑战：4×2 上面中间叠一个田字：小 12、田字 5（跨上下的那个最容易漏）= 17。
 * 口诀 → 地图 → 想一想（4×4 一共几个正方形：30）→ 去练习纸。答案都用题库 js/aoshu-topic-shutu2.js 的枚举核过。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'
  var HL = 'rgba(246,196,70,0.45)', HLB = 'rgba(63,127,196,0.25)', HLR = 'rgba(217,68,58,0.22)', HLG = 'rgba(61,154,92,0.25)'

  function lbl(x, y, s, color, at, o) {
    o = o || {}
    return { t: 'txt', id: o.id, x: x, y: y, s: s, size: o.size || 40, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, glow2: o.glow2, overlapOk: true }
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
  function flowArrow(x, y1, y2, at) { return { t: 'varrow', x: x, y1: y1, y2: y2, color: GREY, at: at } }
  function f(x) { return Math.round(x * 10) / 10 }

  /* ---------- 方格：左上 (x, y)，每格 c，cells = [[列, 行], …] ---------- */
  function G(x, y, c, cells) { return { x: x, y: y, c: c, cells: cells } }
  function rectCells(w, h) { var o = []; for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) o.push([x, y]); return o }
  function gridEl(g, at, o) {
    o = o || {}
    var W = 0, H = 0
    g.cells.forEach(function (p) { W = Math.max(W, p[0] + 1); H = Math.max(H, p[1] + 1) })
    var html = g.cells.map(function (p) { return '<rect x="' + (6 + p[0] * g.c) + '" y="' + (6 + p[1] * g.c) + '" width="' + g.c + '" height="' + g.c + '" fill="#fffaf0" stroke="' + INK + '" stroke-width="8"/>' }).join('')
    return svg(g.x - 6, g.y - 6, W * g.c + 12, H * g.c + 12, html, at, { anim: o.anim || 'pop', glow: o.glow })
  }
  /* 一个 s×s 的正方形框（列 i、行 j），半透明底 + 粗框 */
  function sqBox(g, i, j, s, color, at, o) {
    o = o || {}
    var pad = o.pad === undefined ? 10 : o.pad
    var w = s * g.c - 2 * pad
    var html = '<rect x="4" y="4" width="' + w + '" height="' + w + '" rx="6" fill="' + color + '" stroke="' + (o.stroke || 'none') + '" stroke-width="6"' + (o.dash ? ' stroke-dasharray="18 10"' : '') + '/>'
    return svg(g.x + i * g.c + pad - 4, g.y + j * g.c + pad - 4, w + 8, w + 8, html, at, { anim: 'fade', out: o.out })
  }

  /* ---------- 三角形格：U(a,b) 正着、D(a,b) 倒着；屏幕 X = x0 + (x + y/2)·L，Y = y0 − y·L·√3/2 ---------- */
  var R3 = Math.sqrt(3) / 2
  function TP(t, x, y) { return [t.x0 + (x + y / 2) * t.L, t.y0 - y * t.L * R3] }
  function triVerts(k) {
    var a = +k.slice(1).split('.')[0], b = +k.slice(1).split('.')[1]
    return k[0] === 'U' ? [[a, b], [a + 1, b], [a, b + 1]] : [[a + 1, b], [a, b + 1], [a + 1, b + 1]]
  }
  function polyEl(pts, at, o) {
    o = o || {}
    var xs = pts.map(function (p) { return p[0] }), ys = pts.map(function (p) { return p[1] })
    var x0 = Math.min.apply(null, xs) - 8, y0 = Math.min.apply(null, ys) - 8
    var w = Math.max.apply(null, xs) - x0 + 8, h = Math.max.apply(null, ys) - y0 + 8
    var html = '<polygon points="' + pts.map(function (p) { return f(p[0] - x0) + ',' + f(p[1] - y0) }).join(' ') + '" fill="' + (o.fill || 'none') + '" stroke="' + (o.stroke || INK) + '" stroke-width="' + (o.sw === undefined ? 8 : o.sw) + '" stroke-linejoin="round"/>'
    return svg(x0, y0, w, h, html, at, { anim: o.anim || 'fade', glow: o.glow, out: o.out })
  }
  function triGrid(t, keys, at) {
    return keys.map(function (k) { return polyEl(triVerts(k).map(function (v) { return TP(t, v[0], v[1]) }), at, { fill: '#fffaf0', anim: 'pop' }) })
  }
  function triFill(t, k, color, at, o) { return polyEl(triVerts(k).map(function (v) { return TP(t, v[0], v[1]) }), at, { fill: color, sw: 0, out: o && o.out }) }
  function bigUp(t, i, j, s, color, at, o) { return polyEl([TP(t, i, j), TP(t, i + s, j), TP(t, i, j + s)], at, { fill: color, sw: 0, out: o && o.out }) }

  var S = []

  /* ---------- 0 开场 ---------- */
  S.push({
    tag: null,
    beats: [
      { sub: '小朋友，你好！', say: '小朋友，你好！', pitch: '+5Hz' },
      { sub: '今天学数图形的好办法：按大小分类！', say: '今天学数图形的好办法：按大小分类！', tts: '今天学蜀图形的好办法：按大小分类！' }
    ],
    els: [
      { t: 'txt', x: 960, y: 200, s: '奥数 · L1 补充 · B20', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 330, s: '图形计数：按大小分类', size: 96, at: [0, 0.2] },
      gridEl(G(840, 470, 120, rectCells(2, 2)), [1, '大小'])
    ]
  })

  /* ---------- 1 先想一想：田字格 ---------- */
  var g1 = G(560, 260, 200, rectCells(2, 2))
  S.push({
    tag: '先想一想',
    beats: [
      { sub: '田字格里，有几个正方形？', say: '田字格里，有几个正方形？', rate: '-6%' },
      { sub: '4 个吗？', say: '四个吗？', rate: '-6%', pitch: '+5Hz', pause: 0.6 },
      { sub: '还有一个大的！4 个小正方形拼起来，也是正方形。', say: '还有一个大的！四个小正方形拼起来，也是正方形。' },
      { sub: '一共 **5** 个！', say: '一共五个！', pitch: '+5Hz', pause: 0.8 }
    ],
    els: [
      gridEl(g1, 0),
      sqBox(g1, 0, 0, 1, HLB, [1, '四个'], { out: [2, 0] }), sqBox(g1, 1, 0, 1, HLB, [1, '四个', 0.2], { out: [2, 0] }),
      sqBox(g1, 0, 1, 1, HLB, [1, '四个', 0.4], { out: [2, 0] }), sqBox(g1, 1, 1, 1, HLB, [1, '四个', 0.6], { out: [2, 0] }),
      sqBox(g1, 0, 0, 2, 'none', [2, '大的'], { stroke: RED, pad: 4 }),
      { t: 'stamp', x: 1400, y: 480, s: '4 + 1 = 5', color: RED, size: 72, rot: -4, at: [3, '五个'] }
    ]
  })

  /* ---------- 2 知识地图（一个方法 + 两个陷阱） ---------- */
  var MX = [420, 960, 1500]
  function mapEls(at, lit) {
    return [
      node(960, 200, 360, '按大小数图形', INK, at, { size: 50 }),
      { t: 'seg', x1: 960, y1: 245, x2: MX[0], y2: 340, color: GREY, sw: 5, at: lit ? at : [0, '方法'] },
      { t: 'seg', x1: 960, y1: 245, x2: MX[1], y2: 340, color: GREY, sw: 5, at: lit ? at : [1, '陷阱一'] },
      { t: 'seg', x1: 960, y1: 245, x2: MX[2], y2: 340, color: GREY, sw: 5, at: lit ? at : [2, '陷阱二'] },
      node(MX[0], 385, 300, '方法', ORANGE, lit ? at : [0, '方法'], { size: 44 }),
      node(MX[1], 385, 300, '陷阱一', RED, lit ? at : [1, '陷阱一'], { size: 44 }),
      node(MX[2], 385, 300, '陷阱二', RED, lit ? at : [2, '陷阱二'], { size: 44 }),
      flowArrow(MX[0], 430, 520, lit ? at : [0, '按大小']),
      flowArrow(MX[1], 430, 520, lit ? at : [1, '倒过来']),
      flowArrow(MX[2], 430, 520, lit ? at : [2, '叠在一起']),
      node(MX[0], 575, 400, '按大小分类', ORANGE, lit ? at : [0, '按大小'], { size: 44 }),
      node(MX[1], 575, 420, '倒过来的也算', RED, lit ? at : [1, '倒过来'], { size: 44 }),
      node(MX[2], 575, 440, '中号会叠在一起', RED, lit ? at : [2, '叠在一起'], { size: 44 })
    ]
  }
  S.push({
    tag: '今天学什么',
    beats: [
      { sub: '今天学一个方法：按大小分类。', say: '今天学一个方法：按大小分类。' },
      { sub: '还有两个陷阱。陷阱一：倒过来的也算；', say: '还有两个陷阱。陷阱一：倒过来的也算；' },
      { sub: '陷阱二：中号的会叠在一起。', say: '陷阱二：中号的会叠在一起。', pause: 0.4 }
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 方法：2×3 方格 ---------- */
  var g3 = G(400, 300, 170, rectCells(3, 2))
  S.push({
    tag: '方法 | 按大小分类',
    beats: [
      { sub: '方法：按大小分类，一种大小数一遍。', say: '方法：按大小分类，一种大小数一遍。', tts: '方法：按大小分类，一种大小蜀一遍。' },
      { sub: '先数小的：一格一个，6 个；', say: '先数小的：一格一个，六个；', tts: '先蜀小的：一格一个，六个；' },
      { sub: '再数中的：4 格拼成的田字，', say: '再数中的：四格拼成的田字，', tts: '再蜀中的：四格拼成的田字，' },
      { sub: '左边 1 个、右边 1 个，2 个；', say: '左边一个、右边一个，两个；' },
      { sub: '6 + 2 = **8** 个！', say: '六加二，等于八个！', pitch: '+5Hz', pause: 0.8 }
    ],
    els: [gridEl(g3, 0)].concat(rectCells(3, 2).map(function (p, i) { return sqBox(g3, p[0], p[1], 1, HLB, [1, '一格', 0.15 * i], { out: [2, 0] }) })).concat([
      sqBox(g3, 0, 0, 2, HLR, [3, '左边'], { stroke: RED, out: [3, '右边'] }),
      sqBox(g3, 1, 0, 2, HLR, [3, '右边'], { stroke: RED, out: [4, 0] }),
      lbl(1450, 330, '小：6 个', BLUE, [1, '六个'], { size: 52 }),
      lbl(1450, 430, '中：2 个', RED, [3, '两个'], { size: 52 }),
      { t: 'stamp', x: 1450, y: 580, s: '6 + 2 = 8', color: RED, size: 64, rot: -3, at: [4, '等于'] }
    ])
  })

  /* ---------- 4 方法 · 你来试：2×4 ---------- */
  var g4 = G(300, 300, 150, rectCells(4, 2))
  S.push({
    tag: '方法 | 你来试',
    beats: [
      { sub: '你来试：这里有几个正方形？', say: '你来试：这里有几个正方形？', rate: '-6%' },
      { sub: '想一想。', say: '想一想。', pause: 5 },
      { sub: '小的 8 个，田字 3 个：8 + 3 = **11** 个！', say: '小的八个，田字三个：八加三，等于十一个！', pause: 1 }
    ],
    els: [gridEl(g4, [0, 0.2]),
      sqBox(g4, 0, 0, 2, HLR, [2, '田字'], { stroke: RED, out: [2, '田字', 0.5] }),
      sqBox(g4, 1, 0, 2, HLR, [2, '田字', 0.5], { stroke: RED, out: [2, '田字', 1.0] }),
      sqBox(g4, 2, 0, 2, HLR, [2, '田字', 1.0], { stroke: RED }),
      { t: 'slot', id: 'q4', x: 1500, y: 400, size: 220, at: [0, '几个'] },
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q4' },
      fill('q4', [2, '等于'], '11')
    ]
  })

  /* ---------- 6 陷阱一：倒过来的也算 ---------- */
  var t6 = { x0: 560, y0: 700, L: 320 }
  var K6 = ['U0.0', 'U1.0', 'U0.1', 'D0.0']
  S.push({
    tag: '陷阱一 | 倒过来的也算',
    beats: [
      { sub: '这个大三角形里，小三角形有几个？3 个吗？', say: '这个大三角形里，小三角形有几个？三个吗？', rate: '-6%' },
      { sub: '不对！中间倒着的那个，也是三角形！', say: '不对！中间倒着的那个，也是三角形！', pitch: '+8Hz' },
      { sub: '小的：正着 3 个，倒着 1 个，4 个；', say: '小的：正着三个，倒着一个，四个；' },
      { sub: '大的 1 个：4 + 1 = **5** 个！', say: '大的一个：四加一，等于五个！', pitch: '+5Hz', pause: 0.8 }
    ],
    els: triGrid(t6, K6, 0).concat([
      triFill(t6, 'U0.0', HLB, [0, '三个吗'], { out: [1, 0] }), triFill(t6, 'U1.0', HLB, [0, '三个吗', 0.2], { out: [1, 0] }), triFill(t6, 'U0.1', HLB, [0, '三个吗', 0.4], { out: [1, 0] }),
      triFill(t6, 'D0.0', HLR, [1, '倒着'], { out: [3, 0] }),
      bigUp(t6, 0, 0, 2, HLG, [3, '大的'], {}),
      lbl(1450, 330, '小：3 + 1 = 4', BLUE, [2, '四个'], { size: 50 }),
      lbl(1450, 430, '大：1', GREEN, [3, '大的'], { size: 50 }),
      { t: 'stamp', x: 1450, y: 580, s: '4 + 1 = 5', color: RED, size: 64, rot: -3, at: [3, '等于'] }
    ])
  })

  /* ---------- 7 陷阱一 · 你来试 ---------- */
  var t7 = { x0: 300, y0: 660, L: 250 }
  var K7 = ['U0.0', 'U1.0', 'U0.1', 'D0.0', 'U2.0', 'D1.0']
  S.push({
    tag: '陷阱一 | 你来试',
    beats: [
      { sub: '你来试：这里一共有几个三角形？', say: '你来试：这里一共有几个三角形？', rate: '-6%' },
      { sub: '想一想。', say: '想一想。', pause: 5 },
      { sub: '小的：正着 4 个、倒着 2 个；大的 1 个：**7** 个！', say: '小的：正着四个、倒着两个；大的一个：一共七个！', pause: 1 }
    ],
    els: triGrid(t7, K7, [0, 0.2]).concat([
      triFill(t7, 'D0.0', HLR, [2, '倒着']), triFill(t7, 'D1.0', HLR, [2, '倒着']),
      { t: 'slot', id: 'q7', x: 1500, y: 400, size: 220, at: [0, '几个'] },
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q7' },
      fill('q7', [2, '七个'], '7')
    ])
  })

  /* ---------- 9 陷阱二：中号会叠在一起 ---------- */
  var g9 = G(420, 190, 160, rectCells(3, 3))
  S.push({
    tag: '陷阱二 | 中号会叠在一起',
    beats: [
      { sub: '3 行 3 列，田字有几个？1 个吗？', say: '三行三列，田字有几个？一个吗？', rate: '-6%' },
      { sub: '不对！田字往右挪一格，又是一个；', say: '不对！田字往右挪一格，又是一个；', pitch: '+8Hz' },
      { sub: '往下挪一行，再挪一格：一共 **4** 个，叠在一起！', say: '往下挪一行，再挪一格：一共四个，叠在一起！' },
      { sub: '小 9 个、中 4 个、大 1 个：一共 14 个正方形。', say: '小九个、中四个、大一个：一共十四个正方形。', pause: 0.8 }
    ],
    els: [gridEl(g9, 0),
      sqBox(g9, 0, 0, 2, HLR, [0, '一个吗'], { stroke: RED, out: [1, '又是'] }),
      sqBox(g9, 1, 0, 2, HLR, [1, '挪一格'], { stroke: RED, out: [2, '往下'] }),
      sqBox(g9, 0, 1, 2, HLR, [2, '往下'], { stroke: RED, out: [2, '再挪'] }),
      sqBox(g9, 1, 1, 2, HLR, [2, '再挪'], { stroke: RED, out: [3, 0] }),
      lbl(1450, 300, '中：4 个', RED, [2, '四个'], { size: 52 }),
      lbl(1450, 400, '9 + 4 + 1 = 14', INK, [3, '十四'], { size: 52 }),
      sqBox(g9, 0, 0, 3, 'none', [3, '大一个'], { stroke: GREEN, pad: 4 })
    ]
  })

  /* ---------- 10 陷阱二 · 你来试：3×4 的田字 ---------- */
  var g10 = G(300, 240, 140, rectCells(4, 3))
  S.push({
    tag: '陷阱二 | 你来试',
    beats: [
      { sub: '你来试：3 行 4 列，田字有几个？', say: '你来试：三行四列，田字有几个？', rate: '-6%' },
      { sub: '想一想。', say: '想一想。', pause: 5 },
      { sub: '第一行能放 3 个，往下挪一行又 3 个：**6** 个！', say: '第一行能放三个，往下挪一行又三个：一共六个！', pause: 1 }
    ],
    els: [gridEl(g10, [0, 0.2]),
      sqBox(g10, 0, 0, 2, HLR, [2, '能放'], { stroke: RED, out: [2, '三个', 0.3] }), sqBox(g10, 1, 0, 2, HLR, [2, '三个'], { stroke: RED, out: [2, '往下'] }), sqBox(g10, 2, 0, 2, HLR, [2, '三个', 0.3], { stroke: RED, out: [2, '往下'] }),
      sqBox(g10, 0, 1, 2, HLB, [2, '又三个'], { stroke: BLUE, out: [2, '六个'] }), sqBox(g10, 2, 1, 2, HLB, [2, '又三个', 0.3], { stroke: BLUE }),
      { t: 'slot', id: 'q10', x: 1500, y: 400, size: 220, at: [0, '几个'] },
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q10' },
      fill('q10', [2, '六个'], '6')
    ]
  })

  /* ---------- 12 挑战 ---------- */
  var C12 = rectCells(4, 2).map(function (p) { return [p[0], p[1] + 2] }).concat([[1, 0], [2, 0], [1, 1], [2, 1]])
  var g12 = G(380, 130, 130, C12)
  S.push({
    tag: '挑战 | 一共几个正方形？',
    beats: [
      { sub: '挑战：这个图形里，一共有几个正方形？', say: '挑战：这个图形里，一共有几个正方形？', rate: '-6%' },
      { sub: '按大小分类，想一想。', say: '按大小分类，想一想。', rate: '-6%', pause: 5 },
      { sub: '小的 12 个；田字：下面 3 个，上面 1 个，', say: '小的十二个；田字：下面三个，上面一个，' },
      { sub: '还有跨在中间的 1 个！12 + 5 = **17** 个！', say: '还有跨在中间的一个！十二加五，等于十七个！', pitch: '+5Hz', pause: 1 }
    ],
    els: [gridEl(g12, [0, 0.2]),
      sqBox(g12, 0, 2, 2, HLB, [2, '下面'], { stroke: BLUE, out: [3, 0] }), sqBox(g12, 1, 2, 2, HLB, [2, '下面', 0.4], { stroke: BLUE, out: [3, 0] }), sqBox(g12, 2, 2, 2, HLB, [2, '下面', 0.8], { stroke: BLUE, out: [3, 0] }),
      sqBox(g12, 1, 0, 2, HLG, [2, '上面'], { stroke: GREEN, out: [3, 0] }),
      sqBox(g12, 1, 1, 2, HLR, [3, '跨在中间'], { stroke: RED }),
      { t: 'slot', id: 'q12', x: 1500, y: 360, size: 220, at: [0, '几个'] },
      { t: 'think', x: 1250, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q12' },
      fill('q12', [3, '十七'], '17')
    ]
  })

  /* ---------- 13 口诀 ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      { sub: '记住口诀：大大小小按类数，先数小的再数大；', say: '记住口诀：大大小小按类数，先数小的再数大；', tts: '记住口诀：大大小小按类蜀，先蜀小的再蜀大；', rate: '-10%' },
      { sub: '倒着的三角也要数，田字挪一格又一个，', say: '倒着的三角也要数，田字挪一格又一个，', tts: '倒着的三角也要蜀，田字挪一格又一个，', rate: '-10%' },
      { sub: '最大的那个别忘了。', say: '最大的那个别忘了。', rate: '-10%' }
    ],
    els: [
      { t: 'paper', x: 960, y: 470, w: 1700, h: 520, at: 0 },
      { t: 'chant', x: 960, y: 320, s: '大大小小按类数，先数小的再数大；', color: ORANGE, size: 52, at: [0, '大大小小'] },
      { t: 'chant', x: 960, y: 460, s: '倒着的三角也要数，田字挪一格又一个，', color: RED, size: 52, at: 1 },
      { t: 'chant', x: 960, y: 600, s: '最大的那个别忘了。', color: GREEN, size: 52, at: 2 }
    ]
  })

  /* ---------- 14 结尾 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      { sub: '方法学会了，两个陷阱也躲过了！', say: '方法学会了，两个陷阱也躲过了！' },
      { sub: '想一想：4 行 4 列的方格，一共有几个正方形？', say: '想一想：四行四列的方格，一共有几个正方形？', rate: '-6%', pause: 1.5 },
      { sub: '快去练习纸上试试吧！', say: '快去练习纸上，试试吧！' }
    ],
    els: mapEls(0, true).concat([
      { t: 'check', x: MX[0] + 236, y: 575, at: 0, sfx: false },
      { t: 'check', x: MX[1] + 246, y: 575, at: 0, sfx: false },
      { t: 'check', x: MX[2] + 256, y: 575, at: 0, sfx: false },
      lbl(960, 760, '4 行 4 列的方格，一共有几个正方形？', RED, [1, '想一想'], { size: 50, out: [2, 0] }),
      { t: 'tape', x: 960, y: 790, s: '去练习纸上试试吧！', size: 50, at: [2, '练习纸'] }
    ])
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    var nodes = e.slice(10, 13)
    var off = [236, 246, 256]
    nodes.forEach(function (m, k) {
      if (k === n - 1) m.glow = [0, 0.6]
      if (k >= n) m.dim = 0
    })
    for (var k = 0; k < n; k++) e.push({ t: 'check', x: MX[k] + off[k], y: 575, at: k === n - 1 ? [0, 0.6] : 0, sfx: k === n - 1 ? undefined : false })
    var say = ['方法学会了！可是有两个地方最容易掉坑。', '陷阱一躲过了！再看陷阱二。', '两个陷阱都躲过了！来个挑战！'][n - 1]
    return { tag: '今天学什么 | 学到哪了', beats: [{ sub: say, say: say, pitch: '+5Hz', pause: 0.4 }], els: e }
  }
  /* 0 开场 1 引入 2 地图 3 方法 4 你来试1 | 5 陷阱一 6 你来试2 | 7 陷阱二 8 你来试3 | 9 挑战 10 口诀 11 结尾 */
  S.splice(9, 0, mapScene(3))
  S.splice(7, 0, mapScene(2))
  S.splice(5, 0, mapScene(1))

  var gc = G(260, 520, 120, rectCells(3, 3))
  var tc = { x0: 1060, y0: 900, L: 200 }
  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · L1 补充 · B20 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 270, s: '图形计数：按大小分类', size: 100, at: 0 },
      { t: 'txt', x: 960, y: 410, s: '先数小的再数大，倒着的、叠着的都要数', size: 52, color: RED, font: 'kl', at: 0 },
      gridEl(gc, 0),
      sqBox(gc, 1, 1, 2, HLR, 0, { stroke: RED })
    ].concat(triGrid(tc, ['U0.0', 'U1.0', 'U2.0', 'U0.1', 'U1.1', 'U0.2', 'D0.0', 'D1.0', 'D0.1'], 0)).concat([
      triFill(tc, 'D0.0', HLR, 0), triFill(tc, 'D1.0', HLR, 0), triFill(tc, 'D0.1', HLR, 0)
    ])
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
