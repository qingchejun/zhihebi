/* 乘法计数 · 讲解视频分镜（2026-12-24，method 三招，招名和口诀照讲解页）
 * 先想一想：每排 5 个小朋友、4 排，最后一排少坐 2 个。
 * 第一招 先补满，再减掉：5 × 4 − 2；你来试中间空一块 25 − 9。
 * 第二招 横的竖的分开数：3 × 4 方格 31 根小棒；小心横棒比行数多 1 排；你来试 2 × 5 方格；找一条（17 条）；找 L 形（田字 × 4）。
 * 第三招 找相同的几块：四块一样加中间 1 个；正方形数和多几个；台阶拼成长方形取一半；你来试第 6 个；倒过来问 28 个是第几个。
 * 挑战：两个角各缺一块，第一招加第三招。拓展：lesson.think，只问不答。
 * 本课自己的画法：cells() 任意几格的圆点一组一个元素，hrow() / vcol() 一排横棒一列竖棒，paper() 方格纸 + paint() 涂几格，tri() / tri2() 台阶和倒过来的台阶。 */
var SCENES = (function () {
  var H = typeof HELPERS !== 'undefined' ? HELPERS : require('./helpers.js')
  var RED = H.RED, BLUE = H.BLUE, GREEN = H.GREEN, GREY = H.GREY, ORANGE = H.ORANGE, INK = H.INK
  var B = H.B, Q = H.Q, Q5 = H.Q5, UP = H.UP, OK = H.OK, cat = H.cat, rep = H.rep, add = H.add, lbl = H.lbl, num = H.num, fill = H.fill, svg = H.svg, node = H.node
  var flowArrow = H.flowArrow, harrow = H.harrow, line2 = H.line2, cross = H.cross, stamp = H.stamp, check = H.check, brace = H.brace, slot = H.slot, think = H.think, ask = H.ask
  var item = H.item, many = H.many, pill = H.pill, dots = H.dots, ghost = H.ghost, expr = H.expr, under = H.under, slash = H.slash
  var S = []
  var M = {
    name: '乘法计数', w: 360,
    sit: ['差几个就整齐了', '横着、竖着都有', '转着看一样，或像台阶'],
    mov: ['① 先补满，再减掉', '② 横的竖的分开数', '③ 找相同的几块'],
    kw: [[0, 0.2], [1, 0], [2, 0]], kw2: [[0, '先补满'], [1, '分开'], [2, '找相同']]
  }
  var LB = '#8fbbe8', LR = '#f0958c', LG = '#9fd3a8', LY = '#f3cf7a', TAN = '#e5dccb'
  /* 任意几格的圆点，一组一个元素：list = [[行, 列], …]，(x0, y0) 是第 0 行第 0 列的圆心 */
  function cells(list, x0, y0, g, r, color, at, o) {
    o = o || {}
    var R = list.map(function (c) { return c[0] }), C = list.map(function (c) { return c[1] }), r0 = Math.min.apply(null, R), c0 = Math.min.apply(null, C), p = r + 5
    var w = (Math.max.apply(null, C) - c0) * g + 2 * p, h = (Math.max.apply(null, R) - r0) * g + 2 * p
    return svg(x0 + c0 * g - p, y0 + r0 * g - p, w, h, list.map(function (c) { return '<circle cx="' + (p + (c[1] - c0) * g) + '" cy="' + (p + (c[0] - r0) * g) + '" r="' + r + '" fill="' + color + '" stroke="' + (o.dash ? RED : INK) + '" stroke-width="' + (o.dash ? 4 : 3.5) + '"' + (o.dash ? ' stroke-dasharray="9 7"' : '') + '/>' }).join(''), at, { anim: o.anim || 'fade', out: o.out, outDur: o.outDur, dim: o.dim, glow: o.glow, move: o.move })
  }
  /* r0～r1 行、c0～c1 列的格子 */
  function box(r0, r1, c0, c1) { var a = []; for (var i = r0; i <= r1; i++) for (var j = c0; j <= c1; j++) a.push([i, j]); return a }
  function minus(a, b) { var s = {}; b.forEach(function (c) { s[c] = 1 }); return a.filter(function (c) { return !s[c] }) }
  /* 一排横棒 / 一列竖棒：一排一个元素 */
  function hrow(i, c, x0, y0, g, color, at, o) { return svg(x0 - 8, y0 + i * g - 10, c * g + 16, 20, rep(c, function (j) { return '<path d="M' + (8 + j * g + 14) + ' 10 H' + (8 + (j + 1) * g - 14) + '" stroke="' + INK + '" stroke-width="17" stroke-linecap="round"/><path d="M' + (8 + j * g + 14) + ' 10 H' + (8 + (j + 1) * g - 14) + '" stroke="' + color + '" stroke-width="11" stroke-linecap="round"/>' }).join(''), at, o || { anim: 'fade' }) }
  function vcol(j, r, x0, y0, g, color, at, o) { return svg(x0 + j * g - 10, y0 - 8, 20, r * g + 16, rep(r, function (i) { return '<path d="M10 ' + (8 + i * g + 14) + ' V' + (8 + (i + 1) * g - 14) + '" stroke="' + INK + '" stroke-width="17" stroke-linecap="round"/><path d="M10 ' + (8 + i * g + 14) + ' V' + (8 + (i + 1) * g - 14) + '" stroke="' + color + '" stroke-width="11" stroke-linecap="round"/>' }).join(''), at, o || { anim: 'fade' }) }
  var WOOD = '#ead9b5'
  function sticks(r, c, x0, y0, g, at) { return rep(r + 1, function (i) { return hrow(i, c, x0, y0, g, WOOD, at) }).concat(rep(c + 1, function (j) { return vcol(j, r, x0, y0, g, WOOD, at) })) }
  /* 方格纸 */
  function paper(r, c, x0, y0, g, at, o) { return svg(x0 - 4, y0 - 4, c * g + 8, r * g + 8, '<rect x="4" y="4" width="' + c * g + '" height="' + r * g + '" fill="#fffaf0"/>' + rep(r + 1, function (i) { return '<path d="M2 ' + (4 + i * g) + 'H' + (c * g + 6) + '" stroke="' + INK + '" stroke-width="4"/>' }).join('') + rep(c + 1, function (j) { return '<path d="M' + (4 + j * g) + ' 2V' + (r * g + 6) + '" stroke="' + INK + '" stroke-width="4"/>' }).join(''), at, o || { anim: 'fade' }) }
  /* 方格纸上涂几格 */
  function paint(list, x0, y0, g, color, at, o) {
    var R = list.map(function (c) { return c[0] }), C = list.map(function (c) { return c[1] }), r0 = Math.min.apply(null, R), c0 = Math.min.apply(null, C)
    var p = { anim: 'fade' }; for (var k in o || {}) p[k] = o[k]
    return svg(x0 + c0 * g - 4, y0 + r0 * g - 4, (Math.max.apply(null, C) - c0 + 1) * g + 8, (Math.max.apply(null, R) - r0 + 1) * g + 8, list.map(function (c) { return '<rect x="' + (4 + (c[1] - c0) * g) + '" y="' + (4 + (c[0] - r0) * g) + '" width="' + g + '" height="' + g + '" fill="' + color + '" fill-opacity="0.85" stroke="' + INK + '" stroke-width="5"/>' }).join(''), at, p)
  }
  function tri(n) { var a = []; for (var i = 0; i < n; i++) for (var j = 0; j <= i; j++) a.push([i, j]); return a }
  function tri2(n) { var a = []; for (var i = 0; i < n; i++) for (var j = i + 1; j <= n; j++) a.push([i, j]); return a }
  /* 第 1～4 个图排一排，底边对齐在 yb */
  function seq(shape, xs, yb, g, r, color, at, o) { return cat.apply(null, xs.map(function (x, k) { return [cells(shape(k + 1), x, yb - k * g, g, r, color, add(at, k * 0.15), o), lbl(x + k * g / 2, yb + 62, '第 ' + (k + 1) + ' 个', GREY, add(at, k * 0.15), { size: 34, out: o && o.out })] })) }
  function sq(n) { return box(0, n - 1, 0, n - 1) }

  /* 0 开场 */
  S.push(H.opening('数与计算', '乘法计数', [cells(minus(box(0, 2, 0, 8), [[2, 7], [2, 8]]), 640, 590, 80, 30, LB, [0, 0.6]), cells([[2, 7], [2, 8]], 640, 590, 80, 30, 'rgba(255,250,240,0.6)', [0, 1], { dash: true })], { say: '今天，我们来学乘法计数~！' }))

  /* 1 先想一想 */
  function kids(x0, y0, g, s, at, o) { return cat.apply(null, rep(4, function (i) { return rep(i === 3 ? 3 : 5, function (j) { return item('kid' + ((i * 5 + j * 7) % 6), x0 + j * g, y0 + i * g, s, add(at, i * 0.12 + j * 0.03), o) }) })) }
  S.push({
    tag: '先想一想',
    beats: [
      B('教室里每排坐 5 个小朋友，有 4 排，', '教室里，每排坐五个小朋友，有四排，'),
      B('最后一排少坐了 2 个，一共几个小朋友？', '最后一排，少^坐了两个，一共几个小朋友？', Q),
      B('一个一个数太慢，刚学的乘法能不能帮忙？', '一个一个数^太慢了，刚学的乘法，能不能帮上忙？', { rate: '-6%', pause: 0.6 })
    ],
    els: cat(kids(330, 270, 150, 138, [0, 0.2]), [3, 4].map(function (j) { return ghost(330 + j * 150, 720, 58, RED, [1, '两个', (j - 3) * 0.2]) }), [
      lbl(1380, 330, '每排 5 个，有 4 排', INK, [0, '五个'], { size: 62 }), lbl(1380, 440, '最后一排少 2 个', RED, [1, 0.2], { size: 62 }),
      lbl(1380, 590, '一个一个数，太慢了！', ORANGE, [2, 0.2], { size: 56 }), node(1380, 740, 460, '用乘法来数？', BLUE, [2, '乘法'], { size: 60 })
    ])
  })

  /* 2 地图 */
  S.push({
    tag: '今天学什么',
    beats: [
      B('差几个就整齐了：先补满，再减掉；', '差^几个就整齐了：先补满，再减掉；'),
      B('横着、竖着都有：分开数；', '横着、竖着都有：分开数^；'),
      B('转着看都一样，或者像台阶：找相同的几块。', '转着看都一样，或者像台阶：找相同的几块。', { pause: 0.4 })
    ],
    els: H.map(M, 0, false)
  })

  /* 3 第一招 */
  S.push({
    tag: '第一招 | 先补满，再减掉',
    beats: [
      B('第一招：先补满，再减掉。', '第一招：先补满，再减掉。'),
      B('空着的 2 个座位，当它坐满了。', '空~着的两个座位，先当^它坐满了。'),
      B('每排 5 个，有 4 排：5 × 4 = 20。', '每排五个，有四排：五乘四，等于二十。'),
      B('补的 2 个不是真的有，减掉：20 − 2 = 18！', '补的两个，不是真的有，要减掉：二十减二，等于十八！', OK)
    ],
    els: cat(kids(330, 270, 150, 138, [0, 0.2]), [3, 4].map(function (j) { return ghost(330 + j * 150, 720, 58, RED, [1, '两个', (j - 3) * 0.2], { glow: [3, '两个'] }) }),
      rep(4, function (i) { return num(205, 270 + i * 150, String(i + 1), RED, [2, '四排', i * 0.12], 60) }), [
      num(1390, 330, '5 × 4 = 20', BLUE, [2, '五乘'], 120), lbl(1390, 435, '补满了，有 20 个', BLUE, [2, '五乘', 0.4], { size: 50 }),
      num(1390, 580, '20 − 2 = 18', GREEN, [3, '二十'], 120), stamp(1390, 760, '一共 18 个', [3, '十八'], { size: 70 })
    ])
  })

  /* 5 你来试：中间空一块 */
  var G5 = box(1, 3, 1, 3)
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('你来试：中间空了一块，', '你来试：中间空~了一块，', Q),
      B('一共有几个圆点？', '一共有几个圆点？', Q5),
      B('补满是 5 × 5，五五二十五；', '补满是五乘五，五五二十五；'),
      B('中间补了 3 × 3，三三得九；', '中间补了三乘三，是九个；'),
      B('25 − 9 = 16！', '二十五减九，等于十六！', OK)
    ],
    els: cat(ask('中间空了一块', [0, 0.2], '一共有几个圆点？', [1, 0]), [cells(minus(box(0, 4, 0, 4), G5), 290, 430, 92, 35, LB, [0, 0.3]), cells(G5, 290, 430, 92, 35, LR, [2, '补满']),
      lbl(1230, 500, '一共', INK, [1, 0], { size: 60 }), slot('a5', 1420, 500, [1, 0], 170), lbl(1570, 500, '个', INK, [1, 0], { size: 60 }), think('a5', [1, '几个', 0.4]), fill('a5', [4, '十六'], '16'),
      num(960, 680, '5 × 5 = 25', BLUE, [2, '五五'], 84), num(1500, 680, '3 × 3 = 9', RED, [3, '三乘'], 84), num(1230, 810, '25 − 9 = 16', GREEN, [4, 0], 100)])
  })

  S.push(H.mapScene(M, 1, '第一招学会了！可要是横着竖着都有呢？', '第一招学会了！可要是，横着竖着都有呢？'))

  /* 7 第二招：小棒 */
  var X7 = 300, Y7 = 260, G7 = 145
  S.push({
    tag: '第二招 | 横的竖的分开数',
    beats: [
      B('用小棒摆方格，一共用了几根？', '用小棒摆方格，一共用了几根？', Q),
      B('一根一根数，数乱啦！', '一根一根数^，数^乱啦！', { pitch: '+8Hz', pause: 0.3 }),
      B('第二招：横的竖的，分开数！', '第二招：横的竖的，分开数^！'),
      B('只看横的：每排 4 根，4 排，四四十六。', '只看横的：每排四根，四排，四四十六。'),
      B('只看竖的：每列 3 根，5 列，三五十五。', '只看竖的：每列三根，五列，三五十五。'),
      B('合起来，16 + 15 = 31 根！', '合起来，十六加十五，一共三十一根！', OK)
    ],
    els: cat(sticks(3, 4, X7, Y7, G7, [0, 0.2]), rep(4, function (i) { return hrow(i, 4, X7, Y7, G7, '#e8574a', [3, '四根', i * 0.25]) }), rep(4, function (i) { return num(X7 - 65, Y7 + i * G7, String(i + 1), RED, [3, '四根', i * 0.25], 54) }),
      rep(5, function (j) { return vcol(j, 3, X7, Y7, G7, '#5b95d6', [4, '三根', j * 0.22]) }), rep(5, function (j) { return num(X7 + j * G7, Y7 + 3 * G7 + 62, String(j + 1), BLUE, [4, '三根', j * 0.22], 54) }), [
      lbl(1390, 480, '一共用了几根小棒？', INK, [0, '一共'], { size: 66, out: [3, 0] }), lbl(1390, 270, '横的：每排 4 根，有 4 排', RED, [3, 0.2], { size: 50 }), num(1390, 365, '4 × 4 = 16', RED, [3, '四四'], 104),
      lbl(1390, 490, '竖的：每列 3 根，有 5 列', BLUE, [4, 0.2], { size: 50 }), num(1390, 585, '3 × 5 = 15', BLUE, [4, '三五'], 104),
      num(1390, 750, '16 + 15 = 31', GREEN, [5, '十六'], 110), check(1750, 740, [5, '三十一'])
    ])
  })

  /* 8 小心 */
  S.push({
    tag: '第二招 | 小心',
    beats: [
      B('小心！3 行格子，横棒也是 3 排吗？', '小心！三行^格子，横棒，也是三排吗？', { rate: '-6%', pause: 0.8 }),
      B('不对！1，2，3，4，头和尾都有，多 1 排！', '不对！一，二，三，四，头和尾都有，多一排！', { pitch: '+5Hz', pause: 0.6 })
    ],
    els: cat(sticks(3, 4, X7, Y7, G7, 0), rep(3, function (i) { return svg(X7 + 22, Y7 + i * G7 + 22, 4 * G7 - 44, G7 - 44, '<rect x="2" y="2" width="' + (4 * G7 - 48) + '" height="' + (G7 - 48) + '" rx="16" fill="#f3cf7a" fill-opacity="0.55"/><text x="' + (2 * G7 - 22) + '" y="' + (G7 / 2 - 6) + '" font-family="KL" font-size="46" text-anchor="middle" fill="' + INK + '">第 <tspan font-family="Num" font-weight="600">' + (i + 1) + '</tspan> 行格子</text>', [0, '三行', i * 0.25], { anim: 'fade' }) }),
      rep(4, function (i) { return hrow(i, 4, X7, Y7, G7, '#e8574a', [1, ['一，', '二', '三', '四'][i]]) }), rep(4, function (i) { return num(X7 - 65, Y7 + i * G7, String(i + 1), RED, [1, ['一，', '二', '三', '四'][i]], 60) }), [
      lbl(1390, 330, '3 行格子', ORANGE, [0, '三行'], { size: 72 }), lbl(1390, 480, '横棒 4 排', RED, [1, '四'], { size: 72 }), stamp(1390, 690, '比行数多 1', [1, '多一'], { size: 70 })
    ])
  })

  /* 9 你来试 */
  var X9 = 170, Y9 = 420, G9 = 114
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('你来试：每行 5 格，有 2 行，', '你来试：每行^五格，有两行^，', Q),
      B('一共用了几根小棒？', '一共用了几根小棒？', Q5),
      B('横的：每排 5 根，有 3 排，三五十五。', '横的：每排五根，有三排，三五十五。'),
      B('竖的：每列 2 根，有 6 列，二六十二。', '竖的：每列两根，有六列，二六十二。'),
      B('15 + 12 = 27 根！', '十五加十二，一共二十七根！', OK)
    ],
    els: cat(ask('每行 5 格，有 2 行', [0, 0.2], '一共用了几根小棒？', [1, 0]), sticks(2, 5, X9, Y9, G9, [0, 0.3]), rep(3, function (i) { return hrow(i, 5, X9, Y9, G9, '#e8574a', [2, '五根', i * 0.25]) }), rep(6, function (j) { return vcol(j, 2, X9, Y9, G9, '#5b95d6', [3, '两根', j * 0.18]) }), [
      slot('a9', 1360, 500, [1, 0], 170), lbl(1500, 500, '根', INK, [1, 0], { size: 60 }), think('a9', [1, '几根', 0.4]), fill('a9', [4, '二十七'], '27'),
      num(430, 780, '5 × 3 = 15', RED, [2, '三五'], 92), num(960, 780, '2 × 6 = 12', BLUE, [3, '二六'], 92), num(1500, 780, '15 + 12 = 27', GREEN, [4, 0], 92)
    ])
  })

  /* 10 找一条 */
  var X10 = 240, Y10 = 290, G10 = 140
  S.push({
    tag: '第二招 | 找一条',
    beats: [
      B('这样连着的 2 格，横放竖放，能找到几条？', '这样连着的两格，横着放竖着放都行，能找到几条？', Q),
      B('先看横的：1，2，3，一行有 3 条。', '先看横的：一，二，三，一行^有三条。'),
      B('挪 1 格就是新的一条。3 行，三三得九。', '挪一格，就是新的一条。有三行^，三三，是九条。'),
      B('再看竖的：一列有 2 条，4 列，二四得八。', '再看竖的：一列有两条，有四列，二四，是八条。'),
      B('9 + 8 = 17 条！', '九加八，一共十七条！', OK)
    ],
    els: cat([paper(3, 4, X10, Y10, G10, [0, 0.2]), paint([[0, 0], [0, 1]], 1080, 215, 82, LY, [0, 0.3]), paint([[0, 0], [1, 0]], 1540, 200, 82, LY, [0, '竖着放']), lbl(1160, 345, '横着放', GREY, [0, '横着放'], { size: 42 }), lbl(1420, 290, '竖着放', GREY, [0, '竖着放'], { size: 42 })],
      rep(3, function (j) { return paint([[0, j], [0, j + 1]], X10, Y10, G10, LR, [1, ['一，', '二', '三'][j]], { out: j < 2 ? [1, ['二', '三'][j]] : [2, '有三'], outDur: 0.15 }) }),
      rep(3, function (i) { return paint(box(i, i, 0, 3), X10, Y10, G10, LR, [2, '有三', i * 0.25], { out: [3, 0] }) }),
      rep(2, function (i) { return paint([[i, 0], [i + 1, 0]], X10, Y10, G10, LB, [3, i ? '有两' : '一列'], { out: i ? [3, '有四'] : [3, '有两'], outDur: 0.15 }) }),
      rep(4, function (j) { return paint(box(0, 2, j, j), X10, Y10, G10, LB, [3, '有四', j * 0.2]) }), [
      num(1390, 480, '3 × 3 = 9', RED, [2, '三三'], 104), lbl(1130, 480, '横', RED, [1, 0], { size: 60 }), num(1390, 625, '2 × 4 = 8', BLUE, [3, '二四'], 104), lbl(1130, 625, '竖', BLUE, [3, 0], { size: 60 }),
      num(1390, 790, '9 + 8 = 17', GREEN, [4, 0], 110), check(1720, 780, [4, '十七'])
    ])
  })

  /* 11 找 L 形 */
  var LX = [1010, 1220, 1430, 1640], MISS = [[0, 1], [0, 0], [1, 0], [1, 1]]
  S.push({
    tag: '第二招 | 找 L 形',
    beats: [
      B('3 格拼成的 L 形，转着放都算，有几个？', '三格拼成的拐弯形，转着放都算，能找到几个？', Q),
      B('L 形补上 1 格，就是一个「田」字！', '给它补上一格，就是一个田字！', { pitch: '+8Hz' }),
      B('少哪一格都行，1 个田字藏着 4 个 L。', '田字少^哪一格都行，一个田字里，藏着四个。'),
      B('有几个田？横着 3 个，竖着 2 个，共 6 个。', '大格子里有几个田？横着三个位置，竖着两个，三乘二，是六个。'),
      B('每个田字 4 个：4 × 6 = 24 个！', '每个田字四个，四乘六，等于二十四个！', OK)
    ],
    els: cat([paper(3, 4, X10, Y10, G10, [0, 0.2]), paint([[0, 0], [1, 0], [1, 1]], X10, Y10, G10, LY, [0, '拐弯形'], { out: [3, 0] }), paint([[0, 1]], X10, Y10, G10, LR, [1, '补上'], { out: [3, 0] })],
      cat.apply(null, LX.map(function (x, k) { return [paper(2, 2, x, 250, 78, [2, '四个', k * 0.25 - 0.9]), paint(minus(box(0, 1, 0, 1), [MISS[k]]), x, 250, 78, LY, [2, '四个', k * 0.25 - 0.9])] })), [lbl(1405, 470, '1 个田字，有 4 个 L 形', INK, [2, '藏着'], { size: 50 })],
      cat.apply(null, rep(2, function (i) { return rep(3, function (j) { var k = i * 3 + j; return paint(box(i, i + 1, j, j + 1), X10, Y10, G10, LG, [3, '横着', k * 0.42], { out: k < 5 ? [3, '横着', (k + 1) * 0.42] : undefined, outDur: 0.12 }) }) })), [
      num(1390, 600, '3 × 2 = 6', BLUE, [3, '三乘'], 104), lbl(1660, 600, '个田', BLUE, [3, '三乘'], { size: 50 }), num(1390, 770, '4 × 6 = 24', GREEN, [4, '四乘'], 116), check(1740, 760, [4, '二十四'])
    ])
  })

  S.push(H.mapScene(M, 2, '第二招学会了！可要是一行一行不一样呢？', '第二招学会了！可要是，每一行^都不一样多呢？'))

  /* 13 第三招：四块一样的 */
  var X13 = 510, Y13 = 480, G13 = 88, R13 = 34, BK = [box(-3, -1, 0, 1), box(0, 1, 1, 3), box(1, 3, -1, 0), box(-1, 0, -3, -1)], C13 = [LB, LR, LG, LY]
  S.push({
    tag: '第三招 | 找相同的几块',
    beats: [
      B('这个图乱糟糟的，一共有几个圆点？', '这个图，乱糟糟的，一共有几个圆点？', Q),
      B('第三招：找相同的几块。', '第三招：找相同的几块。'),
      B('去掉正中间 1 个，剩下 4 块一模一样！', '去掉正中间一个，剩下四块，一模一样！', { pitch: '+8Hz' }),
      B('一块是 3 × 2 = 6 个；4 块，四六二十四。', '一块是三乘二，六个；有四块，四六二十四。'),
      B('加上中间 1 个，一共 25 个！', '别忘了中间那个，再加一，一共二十五个！', OK)
    ],
    els: cat(BK.map(function (b) { return cells(b, X13, Y13, G13, R13, TAN, [0, 0.2]) }), [cells([[0, 0]], X13, Y13, G13, R13, TAN, [0, 0.2], { glow: [4, '中间'] }), ghost(X13, Y13, R13 + 10, RED, [2, '正中间'])],
      BK.map(function (b, k) { return cells(b, X13, Y13, G13, R13, C13[k], [2, '四块', k * 0.25]) }), [
      lbl(1390, 480, '一共有几个圆点？', INK, [0, '一共'], { size: 66, out: [3, 0] }), num(1390, 330, '3 × 2 = 6', BLUE, [3, '三乘'], 112), lbl(1390, 430, '一块 6 个', BLUE, [3, '六个'], { size: 50 }), num(1390, 560, '6 × 4 = 24', RED, [3, '四六'], 112), num(1390, 740, '24 + 1 = 25', GREEN, [4, '再加'], 112), check(1750, 730, [4, '二十五'])
    ])
  })

  /* 14 正方形排队 */
  var XS14 = [170, 320, 535, 815]
  S.push({
    tag: '第三招 | 正方形排队',
    beats: [
      B('照这样摆下去，第 6 个图有几个圆点？', '照这样摆下去，第六个图，有几个圆点？', Q),
      B('第 2 个图是 2 个 2，第 3 个图是 3 个 3，', '第二个图，是两个二；第三个图，是三个三；'),
      B('第 6 个图就是 6 个 6：六六三十六！', '第六个图，就是六个六：六六三十六！', { pitch: '+5Hz', pause: 0.4 }),
      B('比第 5 个多几个？36 − 25 = 11！', '比第五个图多几个？五五二十五，三十六减二十五，多十一个！', OK)
    ],
    els: cat(seq(sq, XS14, 500, 58, 22, LB, [0, 0.2]), [lbl(1080, 400, '……', GREY, [0, 1], { size: 60 }), cells(sq(5), 1290, 268, 58, 22, LB, [2, '六个', 0]), cells(minus(sq(6), sq(5)), 1290, 268, 58, 22, LB, [2, '六个', 0]), cells(minus(sq(6), sq(5)), 1290, 268, 58, 22, LR, [3, '多几']), lbl(1435, 625, '第 6 个', GREY, [2, 0], { size: 40 }),
      lbl(349, 640, '2 个 2', BLUE, [1, '两个'], { size: 44 }), lbl(593, 640, '3 个 3', BLUE, [1, '三个三'], { size: 44 }),
      num(560, 780, '6 × 6 = 36', BLUE, [2, '六六'], 112), num(1390, 780, '36 − 25 = 11', RED, [3, '三十六'], 104), check(1760, 770, [3, '十一'])])
  })

  /* 15 台阶 */
  var X15 = 260, Y15 = 330, G15 = 112, R15 = 42
  S.push({
    tag: '第三招 | 像台阶的图',
    beats: [
      B('像台阶的图，每行都不一样多，怎么数？', '像台阶的图，每行^都不一样多，怎么数^？', Q),
      B('再拿一个一样的，倒过来，拼上去！', '再拿一个一样的，倒^过来，拼上去！', { pitch: '+8Hz' }),
      B('变成长方形！每行 5 个，4 行，四五二十。', '变成长方形了！每行^五个，有四行^，四五二十。'),
      B('这是两个图，只要一半：10 个！', '这是两个图合起来的，只要一半，就是十个！', OK)
    ],
    els: cat([cells(tri(4), X15, Y15, G15, R15, LB, [0, 0.2]), cells(tri2(4), X15, Y15, G15, R15, LR, [1, '一样的'], { move: [[1, '拼上'], 300, 0], out: [3, '只要'] })], [
      lbl(1390, 480, '每行都不一样多', INK, [0, '每行'], { size: 66, out: [2, 0] }), brace(X15 - 45, X15 + 4 * G15 + 45, Y15 + 3 * G15 + 125, '每行 5 个', INK, [2, '五个'], { out: [3, '只要'] }),
      num(1390, 330, '5 × 4 = 20', INK, [2, '四五'], 116), lbl(1390, 440, '两个图合起来 20 个', INK, [2, '四五', 0.3], { size: 50 }), num(1390, 600, '10 + 10 = 20', GREY, [3, '一半'], 90), stamp(1390, 760, '一半是 10 个', [3, '十个'], { size: 70 })
    ])
  })

  /* 16 你来试 */
  var XS16 = [190, 290, 430, 610], G16 = 64
  S.push({
    tag: '第三招 | 你来试',
    beats: [
      B('你来试：照这样摆下去，', '你来试：照这样摆下去，', Q),
      B('第 6 个图有几个圆点？', '第六个图，有几个圆点？', Q5),
      B('两个拼起来：每行 7 个，有 6 行，', '两个拼起来：每行^七个，有六行^，'),
      B('六七四十二，一半就是 21 个！', '六七四十二，一半，就是二十一个！', OK)
    ],
    els: cat(ask('照这样摆下去', [0, 0.2], '第 6 个图有几个圆点？', [1, 0]), seq(tri, XS16, 600, 46, 18, LB, [0, 0.3], { out: [2, 0] }), [cells(tri(6), 240, 400, G16, 25, LB, [2, 0.2]), cells(tri2(6), 240, 400, G16, 25, LR, [2, '拼起来', 0.3], { move: [[2, '拼起来', 0.4], 180, 0] }),
      slot('a16', 1360, 500, [1, 0], 170), lbl(1500, 500, '个', INK, [1, 0], { size: 60 }), think('a16', [1, '几个', 0.4]), fill('a16', [3, '二十一'], '21'),
      num(1130, 750, '7 × 6 = 42', INK, [3, 0], 96), num(1630, 750, '21 + 21', GREEN, [3, '一半'], 84)])
  })

  /* 17 倒过来问 */
  S.push({
    tag: '第三招 | 倒过来问',
    beats: [
      B('倒过来问：第几个图，正好有 28 个？', '倒^过来问：第几个图，正好有二十八个？', Q),
      B('两个拼起来：28 + 28 = 56 个。', '两个拼起来：二十八加二十八，是五十六个。'),
      B('每行比行数多 1，想挨着的两个数：', '每行^的个数~，比行^数~多一，想挨^着的两个数~：'),
      B('七八五十六！有 7 行，是第 7 个图！', '七八五十六！有七行^，就是第七个图！', OK)
    ],
    els: cat([svg(230, 290, 440, 390, '<path d="M12 12 L12 378 L428 378 Z" fill="' + LB + '" fill-opacity="0.6" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>', [0, 0.2], { anim: 'fade', out: [1, 0] }), lbl(330, 560, '28 个', INK, [0, '二十八'], { size: 58, out: [1, 0] }),
      cells(tri(7), 240, 300, 66, 25, LB, [3, 0]), cells(tri2(7), 240, 300, 66, 25, LR, [3, 0]),
      svg(215, 275, 516, 450, '<path d="M8 8 H508 V442 H8 Z" fill="none" stroke="' + INK + '" stroke-width="5"/><path d="M8 8 H50 L466 442 H8 Z" fill="' + LB + '" fill-opacity="0.6" stroke="' + INK + '" stroke-width="4"/><path d="M50 8 H508 V442 H466 Z" fill="' + LR + '" fill-opacity="0.6"/><text x="120" y="360" font-family="Num" font-weight="600" font-size="60">28</text><text x="340" y="150" font-family="Num" font-weight="600" font-size="60">28</text>', [1, 0.1], { anim: 'fade', out: [3, 0] }), 
      lbl(1330, 480, '第几个图，有 28 个？', INK, [0, '第几'], { size: 66, out: [1, 0] }), num(1330, 320, '28 + 28 = 56', INK, [1, '二十八'], 104), expr('( _ ) × ( _ ) = 56', 1330, 500, 100, [2, '想'], { id: 'a17' }), lbl(1330, 610, '两个挨着的数', RED, [2, '两个'], { size: 50 }), fill('a17', [3, 0.1], '7'), fill('a171', [3, 0.4], '8'), stamp(1330, 760, '是第 7 个图', [3, '第七'], { size: 70 })].reduce(function (a, b) { return a.concat(b) }, []))
  })

  S.push(H.mapScene(M, 3, '三招都学会了！来个挑战！', '三招都学会了！来个挑战！'))

  /* 19 挑战 */
  var G19 = box(0, 1, 0, 2), H19 = box(3, 4, 4, 6)
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('挑战：两个角都缺了一块，', '挑战：两个角，都缺了一块，', Q),
      B('一共有几个圆点？', '一共有几个圆点？', Q5),
      B('先用第一招补满：五七三十五；', '先用第一招，补满：五七三十五；'),
      B('缺的两块一样大：每块 6 个，两块 12 个；', '缺的两块一样大：每块六个，两块十二个；'),
      B('35 − 12 = 23！', '三十五减十二，等于二十三！', OK)
    ],
    els: cat(ask('两个角都缺了一块', [0, 0.2], '一共有几个圆点？', [1, 0]), [cells(minus(minus(box(0, 4, 0, 6), G19), H19), 210, 410, 84, 32, LB, [0, 0.3]), cells(G19, 210, 410, 84, 32, 'rgba(255,250,240,0.6)', [2, '补满'], { dash: true }), cells(H19, 210, 410, 84, 32, 'rgba(255,250,240,0.6)', [2, '补满'], { dash: true }), cells(G19, 210, 410, 84, 32, LR, [3, '每块']), cells(H19, 210, 410, 84, 32, LR, [3, '两块十二']),
      slot('a19', 1360, 490, [1, 0], 170), lbl(1500, 490, '个', INK, [1, 0], { size: 60 }), think('a19', [1, '几个', 0.4]), fill('a19', [4, '二十三'], '23'),
      node(1010, 650, 360, '① 先补满', BLUE, [2, '第一招'], { size: 46 }), num(1010, 745, '7 × 5 = 35', BLUE, [2, '五七'], 78), node(1550, 650, 420, '③ 相同的两块', RED, [3, 0.2], { size: 46 }), num(1550, 745, '6 + 6 = 12', RED, [3, '两块十二'], 78), num(1280, 850, '35 − 12 = 23', GREEN, [4, 0], 88)])
  })

  S.push(H.chant([['少了几个先补齐，横竖分开数仔细；', '少了几个，先补齐；横竖分开，数^仔细；'], ['相同几块找出来，乘法一算真容易。', '相同几块，找出来；乘法一算，真容易。']]))
  S.push(H.ending(M, [['想一想：用小棒摆一行正方形，', '想一想：用小棒摆一行^正方形，', '一行正方形，一个挨一个，共用一条边'], ['一个挨一个，共用一条边，', '一个挨^一个，共用一条边，'], ['摆 6 个正方形，要几根小棒？', '摆六个正方形，要几根小棒？', '摆 6 个正方形，要几根小棒？']]))

  S.cover = H.cover('数与计算', '乘法计数', '先补满 · 分开数 · 找相同的几块', [cells(BK[0], 960, 680, 52, 21, LB, 0), cells(BK[1], 960, 680, 52, 21, LR, 0), cells(BK[2], 960, 680, 52, 21, LG, 0), cells(BK[3], 960, 680, 52, 21, LY, 0), cells([[0, 0]], 960, 680, 52, 21, TAN, 0), lbl(470, 690, '一共几个圆点？', BLUE, 0, { size: 62 }), lbl(1450, 690, '不用一个一个数！', RED, 0, { size: 62 })])
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
