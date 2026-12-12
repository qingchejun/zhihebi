/* 图形的拼和分（进阶）· 讲解视频分镜 v1（2026-12-12，method 四招；对照学而思大白本一年级第 10 讲 图形剪切与分割，招式从案例篇视频板书总结）
 * 先想一想：格子里有数、5 格分 4 块、没有格子的拼图、从纸上剪长方形 —— 「图形的拼和分」那一课的招还够不够？
 * 第一招 每块的和一样：2 行 4 列（2 8 B 6 / A 2 3 3），数加起来 24，每块 12；上下切 16 和 8 不行，左右两个方块 12、12 ✓，
 *   和 A 同一块最大 8（讲解页 M1 图，partitions 核过唯一）。
 *   你来试：十字形 4 行（题库 hefen L1 种子 5）：和 18，每块 9，上下两个 T，和 A 同一块最大 6。
 * 第二招 切成小格再分（冲突：5 格分 4 块分不匀）：T 形 5 格，每格切 4 小格 = 20，每块 5 小格，四块一样的 P 形（xgShapes 只有这一种）。
 *   你来试：L 形 3 格分 4 块：12 小格、每块 3 小格，① 两小格、③ 四小格划掉，选 ② 小 L（xgShapes 只有这一种）。
 * 第三招 用小三角形量（冲突：图里没有格子）：边长 2 的正方形 = 大三角形 4 + 小正方形 2 + 小三角形 1 + 1 = 8（讲解页 M3 图）。
 *   你来试：两个正方形拼的长方形，左边整块 8，右边 4 + 2 + 1 + 1 = 8，一共 16。
 * 第四招 最多剪几个（反过来：从纸上剪）：边长 10 厘米剪 4×2 厘米：按 2 厘米画格子 25 格，每个 2 格，最多 12；
 *   全横着 10 个，空出的一条竖着放 2 个 = 12（maxPack 核过 12）。你来试：7×5 厘米剪 3×1 厘米：35 格最多 11；横着 10 个 + 竖着 1 个 = 11（maxPack 核过）。
 * 挑战「这次用哪一招？」：直角边 4 的大三角形，四块一样大的三角形各 4 个（右下那块：小正方形 2 + 小三角形 1 + 1），一共 16。
 * 拓展：3 行 3 列分成一样的 4 块，每块几小格？（讲解页 think，只问不答） */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420', PAPER = '#fffaf0', PURPLE = '#8a5cc4'
  var LB = 'rgba(63,127,196,0.30)', LO = 'rgba(224,154,43,0.35)', LG = 'rgba(61,154,92,0.30)', LP = 'rgba(138,92,196,0.26)', LR = 'rgba(217,68,58,0.22)'
  var SHD = '#b9b2a6'

  /* 配音读音：名词「数」读 shù（树），数一数、数格子读 shǔ（蜀）；行列的行读 háng（航）；量读 liáng（良）；当尺子读 dàng（荡） */
  function rd(s) {
    return s.replace(/数一数/g, '蜀一蜀').replace(/数格子/g, '蜀格子').replace(/地数/g, '地蜀').replace(/数格/g, '蜀格')
      .replace(/数/g, '树').replace(/不行/g, '不#').replace(/行/g, '航').replace(/不#/g, '不行')
      .replace(/量/g, '良').replace(/当尺子/g, '荡尺子').replace(/长(?!方)/g, '常')
  }
  function B(sub, say, o) {
    o = o || {}
    var b = { sub: sub, say: say }
    if (/[数行量当长]/.test(say)) b.tts = rd(say)
    if (o.tts) b.tts = o.tts
    ;['pause', 'rate', 'pitch', 'polyOk'].forEach(function (k) { if (o[k] !== undefined) b[k] = o[k] })
    return b
  }

  function lbl(x, y, s, color, at, o) {
    o = o || {}
    return { t: 'txt', id: o.id, x: x, y: y, s: s, size: o.size || 40, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, glow2: o.glow2, dim: o.dim, overlapOk: true }
  }
  /* svg：中心 (cx, cy) */
  function svg(cx, cy, w, h, html, at, o) {
    o = o || {}
    return { t: 'svg', id: o.id, x: cx, y: cy, w: w, h: h, html: html, at: at, out: o.out, glow: o.glow, glow2: o.glow2, anim: o.anim, dim: o.dim, draw: o.draw, dur: o.dur, move: o.move, overlapOk: true }
  }
  function node(cx, cy, w, text, color, at, o) {
    o = o || {}
    var fs = o.size || 42, h = fs + 34
    var html = '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="14" fill="' + PAPER + '" stroke="' + color + '" stroke-width="4"/>' +
      '<text x="' + w / 2 + '" y="' + (h / 2 + fs * 0.36) + '" font-family="KL" font-size="' + fs + '" text-anchor="middle" fill="' + INK + '">' + text + '</text>'
    var e = svg(cx, cy, w, h, html, at, { out: o.out, glow: o.glow, anim: 'pop', dim: o.dim })
    e.overlapOk = false
    return e
  }
  function cross(x, y, at, o) {
    o = o || {}
    var s = o.size || 80
    return svg(x, y, s, s, '<svg viewBox="0 0 80 80" width="' + s + '" height="' + s + '"><path d="M8 8L72 72M72 8L8 72" stroke="' + RED + '" stroke-width="10" stroke-linecap="round"/></svg>', at, { anim: 'pop', out: o.out })
  }

  /* ---------- 方格图形（格子列表 [行, 列]） ---------- */
  function bb(cells) {
    var h = 0, w = 0
    cells.forEach(function (p) { h = Math.max(h, p[0] + 1); w = Math.max(w, p[1] + 1) })
    return { h: h, w: w }
  }
  /* o.box：按 box 的大小画（小块和大图对齐用）；o.fill 涂色块（不画细格线）；o.thin 细格线颜色 */
  function polyHTML(cells, S, o) {
    o = o || {}
    var set = {}
    cells.forEach(function (p) { set[p[0] + ',' + p[1]] = 1 })
    var b = o.box || bb(cells), W = b.w * S + 8, H = b.h * S + 8, s = []
    cells.forEach(function (p) {
      s.push('<rect x="' + (4 + p[1] * S) + '" y="' + (4 + p[0] * S) + '" width="' + S + '" height="' + S + '" fill="' + (o.fill || PAPER) + '" stroke="' + (o.fill ? 'none' : GREY) + '" stroke-width="2"/>')
    })
    var d = ''
    cells.forEach(function (p) {
      var X = 4 + p[1] * S, Y = 4 + p[0] * S
      if (!set[(p[0] - 1) + ',' + p[1]]) d += 'M' + X + ' ' + Y + 'h' + S
      if (!set[(p[0] + 1) + ',' + p[1]]) d += 'M' + X + ' ' + (Y + S) + 'h' + S
      if (!set[p[0] + ',' + (p[1] - 1)]) d += 'M' + X + ' ' + Y + 'v' + S
      if (!set[p[0] + ',' + (p[1] + 1)]) d += 'M' + (X + S) + ' ' + Y + 'v' + S
    })
    s.push('<path d="' + d + '" stroke="' + (o.color || INK) + '" stroke-width="' + (o.sw || 7) + '" stroke-linecap="square" fill="none"/>')
    return { html: '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '">' + s.join('') + '</svg>', w: W, h: H }
  }
  function poly(cells, cx, cy, S, at, o) {
    o = o || {}
    var p = polyHTML(cells, S, o)
    return svg(cx, cy, p.w, p.h, p.html, at, o)
  }
  /* 大图 big（中心 cx, cy、每格 S）里的一块 part 涂色；small：part 是切小格以后的坐标 */
  function shade(big, part, cx, cy, S, fill, color, at, o) {
    o = o || {}
    var b = bb(big)
    if (o.small) return poly(part, cx, cy, S / 2, at, { box: { h: b.h * 2, w: b.w * 2 }, fill: fill, color: color, sw: 5, out: o.out, anim: o.anim || 'pop' })
    return poly(part, cx, cy, S, at, { box: b, fill: fill, color: color, out: o.out, move: o.move, anim: o.anim || 'pop' })
  }
  /* 切小格的虚线，一笔画出 */
  function halves(cells, cx, cy, S, at, o) {
    o = o || {}
    var b = bb(cells), W = b.w * S + 8, H = b.h * S + 8, d = ''
    cells.forEach(function (p) {
      var X = 4 + p[1] * S, Y = 4 + p[0] * S
      d += 'M' + (X + S / 2) + ' ' + Y + 'v' + S + 'M' + X + ' ' + (Y + S / 2) + 'h' + S
    })
    return svg(cx, cy, W, H, '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="' + d + '" stroke="' + RED + '" stroke-width="3.5" fill="none"/>' +
      '', at, { draw: true, dur: o.dur || 1.2, out: o.out })
  }
  /* 格子中心 */
  function cellXY(cells, cx, cy, S, r, c) {
    var b = bb(cells)
    return [cx - (b.w * S + 8) / 2 + 4 + (c + 0.5) * S, cy - (b.h * S + 8) / 2 + 4 + (r + 0.5) * S]
  }
  /* 格子里的数、字母：labs { 'r,c': 值 }，每个单独一个元素（好亮） */
  function labels(cells, cx, cy, S, labs, at, o) {
    o = o || {}
    var e = []
    Object.keys(labs).forEach(function (k) {
      var p = k.split(',').map(Number), xy = cellXY(cells, cx, cy, S, p[0], p[1]), v = labs[k], isL = /[A-D]/.test(v)
      e.push({ t: 'txt', id: o.prefix ? o.prefix + k.replace(',', '_') : undefined, x: xy[0], y: xy[1], s: String(v), size: Math.round(S * (isL ? 0.5 : 0.56)), font: 'num', color: isL ? PURPLE : INK, at: at, glow: o.glow && o.glow[k], glow2: o.glow2 && o.glow2[k], overlapOk: true })
    })
    return e
  }

  /* ---------- 三角形拼图（坐标 [x, y]，1 = 阴影小三角形的直角边） ---------- */
  function figBox(pcs) {
    var xs = [], ys = []
    pcs.forEach(function (pc) { pc.forEach(function (q) { xs.push(q[0]); ys.push(q[1]) }) })
    return { x0: Math.min.apply(null, xs), y0: Math.min.apply(null, ys), w: Math.max.apply(null, xs) - Math.min.apply(null, xs), h: Math.max.apply(null, ys) - Math.min.apply(null, ys) }
  }
  /* 整张拼图：pcs 是多边形列表，shade 是阴影那块的序号 */
  function triFig(pcs, shadeI, cx, cy, U, at, o) {
    o = o || {}
    var b = figBox(pcs), W = b.w * U + 12, H = b.h * U + 12
    var html = pcs.map(function (pc, i) {
      return '<path d="M' + pc.map(function (q) { return (6 + (q[0] - b.x0) * U) + ' ' + (6 + (q[1] - b.y0) * U) }).join('L') + 'Z" fill="' + (i === shadeI ? SHD : PAPER) + '" stroke="' + INK + '" stroke-width="6" stroke-linejoin="round"/>'
    }).join('')
    return svg(cx, cy, W, H, html, at, o)
  }
  /* 同一坐标系里的一块涂色（盖在拼图上） */
  function triPiece(pcs, pc, cx, cy, U, fill, at, o) {
    o = o || {}
    var b = figBox(pcs), W = b.w * U + 12, H = b.h * U + 12
    var html = '<path d="M' + pc.map(function (q) { return (6 + (q[0] - b.x0) * U) + ' ' + (6 + (q[1] - b.y0) * U) }).join('L') + 'Z" fill="' + fill + '" stroke="' + (o.stroke || 'none') + '" stroke-width="6" stroke-linejoin="round"/>'
    return svg(cx, cy, W, H, html, at, { out: o.out, anim: 'fade', glow: o.glow })
  }
  /* 切一刀的虚线（一笔画出） */
  function cutLine(pcs, a, z, cx, cy, U, at, o) {
    o = o || {}
    var b = figBox(pcs), W = b.w * U + 12, H = b.h * U + 12
    var d = 'M' + (6 + (a[0] - b.x0) * U) + ' ' + (6 + (a[1] - b.y0) * U) + 'L' + (6 + (z[0] - b.x0) * U) + ' ' + (6 + (z[1] - b.y0) * U)
    return svg(cx, cy, W, H, '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="' + d + '" stroke="' + RED + '" stroke-width="5" stroke-linecap="round" fill="none"/>', at, { draw: true, dur: o.dur || 0.5, out: o.out })
  }
  /* 一块中间写「等于几个」 */
  function pcNum(pcs, pc, v, cx, cy, U, at, o) {
    o = o || {}
    var b = figBox(pcs), W = b.w * U + 12, H = b.h * U + 12
    var mx = 0, my = 0
    pc.forEach(function (q) { mx += q[0]; my += q[1] })
    mx /= pc.length; my /= pc.length
    return lbl(cx - W / 2 + 6 + (mx - b.x0) * U + (o.dx || 0), cy - H / 2 + 6 + (my - b.y0) * U + (o.dy || 0), String(v), o.color || RED, at, { size: o.size || 52, font: 'num', glow: o.glow })
  }

  /* ---------- 纸和剪下来的长方形 ---------- */
  /* 纸 W×H 格，每格 S；lay：[[行, 列, 高, 宽], …] */
  function paper(cx, cy, W, H, S, at, o) {
    o = o || {}
    var html = '<rect x="4" y="4" width="' + W * S + '" height="' + H * S + '" fill="#fff" stroke="' + INK + '" stroke-width="7"/>'
    return svg(cx, cy, W * S + 8, H * S + 8, html, at, o)
  }
  function paperGrid(cx, cy, W, H, S, at, o) {
    var d = ''
    for (var i = 1; i < W; i++) d += 'M' + (4 + i * S) + ' 4v' + H * S
    for (i = 1; i < H; i++) d += 'M4 ' + (4 + i * S) + 'h' + W * S
    return svg(cx, cy, W * S + 8, H * S + 8, '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="' + d + '" stroke="#b9ad9c" stroke-width="3" fill="none"/>', at, { draw: true, dur: 1, out: (o || {}).out })
  }
  function piece(cx, cy, W, H, S, r, at, fill, o) {
    o = o || {}
    var x0 = cx - (W * S + 8) / 2 + 4, y0 = cy - (H * S + 8) / 2 + 4
    var w = r[3] * S, h = r[2] * S
    var html = '<rect x="5" y="5" width="' + (w - 10) + '" height="' + (h - 10) + '" rx="8" fill="' + fill + '" stroke="' + (o.stroke || BLUE) + '" stroke-width="5"/>'
    return svg(x0 + r[1] * S + w / 2, y0 + r[0] * S + h / 2, w, h, html, at, { anim: 'pop', out: o.out })
  }

  var S = []

  /* ---------- 0 开场 ---------- */
  S.push({
    tag: null,
    beats: [
      B('小朋友，你好！', '小朋友，你好！', { pitch: '+5Hz' }),
      B('今天学图形的拼和分的进阶：分的时候，还要管数！', '今天学图形的拼和分的进阶：分的时候，还要管数！')
    ],
    els: [
      { t: 'txt', x: 960, y: 200, s: '奥数 · 方格游戏 · 进阶', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 340, s: '图形的拼和分（进阶）', size: 104, at: [0, 0.2] },
      lbl(960, 560, '凑和 · 切小格 · 小三角形量 · 最多剪几个', GREY, [1, '进阶'], { size: 50 })
    ]
  })

  /* ---------- 1 先想一想：四个图 ---------- */
  var M1 = [[0, 0], [0, 1], [0, 2], [0, 3], [1, 0], [1, 1], [1, 2], [1, 3]]
  var M1L = { '0,0': 2, '0,1': 8, '0,2': 'B', '0,3': 6, '1,0': 'A', '1,1': 2, '1,2': 3, '1,3': 3 }
  var T5 = [[0, 0], [0, 1], [0, 2], [1, 1], [2, 1]]
  var SQ8 = [[[0, 2], [0, 0], [2, 2]], [[2, 0], [1, 0], [1, 1], [2, 1]], [[1, 0], [0, 0], [1, 1]], [[2, 1], [1, 1], [2, 2]]]
  S.push({
    tag: '先想一想',
    beats: [
      B('「图形的拼和分」那课学过：先数格子，再分一分。', '「图形的拼和分」那一课学过：先数格子，再分一分。'),
      B('可是你看：这个图，格子里写着数；', '可是你看：这个图，格子里写着数；'),
      B('这个图，只有 5 格，要分成一样的 4 块；', '这个图，只有五格，要分成一样的四块；'),
      B('这个图，根本没有格子；这张纸，要剪长方形。', '这个图，根本没有格子；还有这张纸，要从上面剪长方形。'),
      B('这些，又该怎么分？', '这些，又该怎么分？', { pitch: '+8Hz', pause: 0.6 })
    ],
    els: [
      poly(M1, 300, 420, 62, [1, '写着']),
    ].concat(labels(M1, 300, 420, 62, M1L, [1, '写着'])).concat([
      poly(T5, 760, 420, 74, [2, '五格']),
      lbl(760, 610, '5 格分 4 块？', RED, [2, '四块'], { size: 44 }),
      triFig(SQ8, 2, 1200, 420, 110, [3, '没有格子']),
      paper(1620, 420, 5, 5, 50, [3, '这张纸']),
      piece(1620, 420, 5, 5, 50, [0, 0, 1, 2], [3, '剪长方形'], LB, { stroke: BLUE }),
      lbl(1620, 610, '剪长方形', BLUE, [3, '剪长方形'], { size: 44 }),
      { t: 'stamp', x: 960, y: 760, s: '怎么分？', color: RED, size: 64, rot: -3, at: [4, '怎么分'] }
    ])
  })

  /* ---------- 2 地图 ---------- */
  var MX = [270, 720, 1170, 1620]
  var SIT = ['格子里有数', '格子分不匀', '没有格子', '从纸上剪']
  var MV = ['① 每块的和一样', '② 切成小格再分', '③ 用小三角形量', '④ 最多剪几个']
  var MC = [PURPLE, RED, GREEN, BLUE]
  var MA = [[0, '格子里'], [1, '分不匀'], [2, '没有格子'], [3, '从纸上']]
  var MB = [[0, '第一招'], [1, '第二招'], [2, '第三招'], [3, '第四招']]
  function mapEls(at, lit) {
    var e = [node(960, 210, 520, '图形的拼和分（进阶）', INK, at, { size: 42 })]
    MX.forEach(function (x, k) { e.push({ t: 'seg', x1: 960, y1: 250, x2: x, y2: 360, color: GREY, sw: 5, at: lit ? at : MA[k] }) })
    MX.forEach(function (x, k) { e.push(node(x, 405, 410, SIT[k], MC[k], lit ? at : MA[k], { size: 38 })) })
    MX.forEach(function (x, k) { e.push({ t: 'varrow', x: x, y1: 452, y2: 540, color: GREY, at: lit ? at : MB[k] }) })
    MX.forEach(function (x, k) { e.push(node(x, 595, 410, MV[k], MC[k], lit ? at : MB[k], { size: 34 })) })
    return e
  }
  S.push({
    tag: '今天学什么',
    beats: [
      B('格子里有数：第一招，每块的和一样；', '格子里有数：第一招，每块的和一样；'),
      B('格子分不匀：第二招，切成小格再分；', '格子分不匀：第二招，切成小格再分；'),
      B('没有格子：第三招，用小三角形量；', '没有格子：第三招，用小三角形量；'),
      B('从纸上剪：第四招，最多剪几个。', '从纸上剪：第四招，最多剪几个。', { pause: 0.4 })
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 第一招：每块的和一样 ---------- */
  var g3 = { cx: 520, cy: 430, S: 130 }
  var M1top = [[0, 0], [0, 1], [0, 2], [0, 3]], M1bot = [[1, 0], [1, 1], [1, 2], [1, 3]]
  var M1L1 = [[0, 0], [0, 1], [1, 0], [1, 1]], M1R1 = [[0, 2], [0, 3], [1, 2], [1, 3]]
  S.push({
    tag: '第一招 | 每块的和一样',
    beats: [
      B('第一招：每块的和一样。分成形状、大小一样的两块，', '第一招：每块的和一样。把它分成形状、大小都一样的两块，'),
      B('每块一个字母，每块的数加起来一样大。', '每块有一个字母，每块里的数加起来一样大。'),
      B('先算：8 格分 2 块，每块 4 格。', '先算：八格分两块，每块四格。'),
      B('再把所有的数加起来：一共 24，', '再把所有的数加起来：二加八加六加二加三加三，一共二十四，'),
      B('两块一样大：12 + 12 = 24，每块的和是 12。', '两块一样大：十二加十二，二十四，每块的和是十二。'),
      B('只看字母：上下一切，也是一块一个字母，', '只看字母：上下一切，也是一块一个字母，'),
      B('可上面 2 + 8 + 6 = 16，下面才 8，不一样，不行！', '可上面二加八加六，十六；下面二加三加三，才八，不一样，不行！'),
      B('左右两个方块：2 + 8 + 2 = 12，6 + 3 + 3 = 12！', '换成左右两个方块：二加八加二，十二；六加三加三，也是十二，对上了！', { pitch: '+5Hz' }),
      B('和 A 同一块的数里，最大的是 **8**！', '和A同一块的数里，最大的是八！', { pause: 1 })
    ],
    els: [
      poly(M1, g3.cx, g3.cy, g3.S, 0),
      shade(M1, M1top, g3.cx, g3.cy, g3.S, LR, RED, [5, '上下'], { out: [7, 0] }),
      shade(M1, M1bot, g3.cx, g3.cy, g3.S, 'rgba(138,127,114,0.18)', GREY, [5, '上下'], { out: [7, 0] }),
      shade(M1, M1L1, g3.cx, g3.cy, g3.S, LB, BLUE, [7, '左右']),
      shade(M1, M1R1, g3.cx, g3.cy, g3.S, LO, ORANGE, [7, '左右'])
    ].concat(labels(M1, g3.cx, g3.cy, g3.S, M1L, 0, { glow: { '1,0': [1, '字母'], '0,2': [1, '字母'], '0,1': [8, '最大'] } })).concat([
      lbl(1380, 270, '8 格 → 每块 4 格', INK, [2, '每块四格'], { size: 50 }),
      lbl(1380, 370, '2+8+6+2+3+3 = 24', INK, [3, '二十四'], { size: 50, font: 'num' }),
      lbl(1380, 470, '12 + 12 = 24', RED, [4, '十二加十二'], { size: 54, font: 'num' }),
      { t: 'note', x: 1420, y: 580, s: '每块的和 12', color: RED, at: [4, '每块的和'] },
      lbl(g3.cx, 650, '16 ≠ 8', RED, [6, '不一样'], { size: 56, font: 'num', out: [7, 0] }),
      cross(g3.cx + 330, g3.cy, [6, '不行'], { size: 120, out: [7, 0] }),
      lbl(g3.cx, 650, '12 = 12', GREEN, [7, '对上了'], { size: 56, font: 'num' }),
      { t: 'check', x: g3.cx + 330, y: g3.cy - 60, at: [7, '对上了'] }
    ])
  })

  /* ---------- 4 第一招 · 你来试（题库 hefen L1 种子 5） ---------- */
  var Y4 = [[0, 1], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2], [3, 1]]
  var Y4L = { '0,1': 1, '1,0': 1, '1,1': 7, '1,2': 'B', '2,0': 1, '2,1': 6, '2,2': 2, '3,1': 'A' }
  var g4 = { cx: 520, cy: 470, S: 110 }
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('你来试：分成一样的两块，每块一个字母、和一样。', '你来试：分成一样的两块，每块一个字母，和也一样。', { rate: '-6%' }),
      B('和 A 同一块的数里，最大的是几？', '和A同一块的数里，最大的是几？想一想。', { rate: '-6%', pause: 5 }),
      B('数加起来是 18，9 + 9，每块的和是 9；', '所有的数加起来是十八，九加九，每块的和是九；'),
      B('上面 1 + 1 + 7 = 9，下面 1 + 6 + 2 = 9，', '上面这块：一加一加七，九；下面这块：一加六加二，也是九，'),
      B('和 A 同一块，最大的是 **6**！', '和A同一块，最大的是六！', { pause: 1 })
    ],
    els: [
      poly(Y4, g4.cx, g4.cy, g4.S, [0, 0.2]),
      shade(Y4, [[0, 1], [1, 0], [1, 1], [1, 2]], g4.cx, g4.cy, g4.S, LB, BLUE, [3, '上面']),
      shade(Y4, [[2, 0], [2, 1], [2, 2], [3, 1]], g4.cx, g4.cy, g4.S, LO, ORANGE, [3, '下面'])
    ].concat(labels(Y4, g4.cx, g4.cy, g4.S, Y4L, [0, 0.2], { glow: { '2,1': [4, '最大'] } })).concat([
      { t: 'slot', id: 'q4', x: 1400, y: 300, size: 130, at: [1, '最大'] },
      lbl(1400, 190, '最大的是', GREY, [1, '最大'], { size: 40 }),
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.4], from: 5, pulse: 'q4', out: [2, 0] },
      lbl(1400, 470, '18 = 9 + 9', RED, [2, '九加九'], { size: 54, font: 'num' }),
      lbl(1400, 580, '1+1+7 = 9', BLUE, [3, '上面'], { size: 48, font: 'num' }),
      lbl(1400, 670, '1+6+2 = 9', ORANGE, [3, '下面'], { size: 48, font: 'num' }),
      { t: 'fill', id: 'q4', at: [4, '六'], val: '6' }
    ])
  })

  /* ---------- 5 第二招：切成小格再分 ---------- */
  var g5 = { cx: 560, cy: 470, S: 130 }
  var T5P = [
    [[0, 0], [0, 1], [1, 0], [1, 1], [0, 2]],
    [[0, 3], [0, 4], [0, 5], [1, 4], [1, 5]],
    [[1, 2], [1, 3], [2, 2], [2, 3], [3, 2]],
    [[3, 3], [4, 2], [4, 3], [5, 2], [5, 3]]
  ]
  var PF = [LB, LO, LG, LP], PC = [BLUE, ORANGE, GREEN, PURPLE]
  S.push({
    tag: '第二招 | 切成小格再分',
    beats: [
      B('这个图只有 5 格，要分成形状、大小一样的 4 块。', '这个图只有五格，要分成形状、大小都一样的四块。'),
      B('一块一格，还多出一格：5 格分 4 块，分不匀！', '一块一格，还多出一格：五格分四块，分不匀！', { pitch: '+5Hz' }),
      B('第二招：切成小格再分。每格切成 4 个小格，', '第二招：切成小格再分。每一格，都切成四个小格，'),
      B('4 + 4 + 4 + 4 + 4 = 20，一共 20 小格。', '四加四加四加四加四，二十，一共二十小格。'),
      B('5 + 5 + 5 + 5 = 20，每块 5 小格。', '五加五加五加五，二十，每块五小格。'),
      B('从左上角开始圈：5 个小格，', '从左上角开始圈：圈五个小格，'),
      B('照着一样的形状，再圈三块：分好了！', '照着一样的形状，再圈三块：分好了！', { pitch: '+5Hz', pause: 1 })
    ],
    els: [
      poly(T5, g5.cx, g5.cy, g5.S, 0),
      { t: 'stamp', x: 1380, y: 300, s: '分不匀！', color: RED, size: 60, rot: -3, at: [1, '分不匀'], out: [2, 0] },
      halves(T5, g5.cx, g5.cy, g5.S, [2, '四个小格']),
      lbl(1380, 330, '1 格 = 4 小格', RED, [2, '四个小格'], { size: 52 }),
      lbl(1380, 440, '4+4+4+4+4 = 20', INK, [3, '二十'], { size: 52, font: 'num' }),
      lbl(1380, 550, '5+5+5+5 = 20', RED, [4, '每块'], { size: 52, font: 'num' }),
      { t: 'note', x: 1420, y: 660, s: '每块 5 小格', color: RED, at: [4, '每块五小格'] },
      shade(T5, T5P[0], g5.cx, g5.cy, g5.S, PF[0], PC[0], [5, '圈五个'], { small: true }),
      shade(T5, T5P[1], g5.cx, g5.cy, g5.S, PF[1], PC[1], [6, '再圈'], { small: true }),
      shade(T5, T5P[2], g5.cx, g5.cy, g5.S, PF[2], PC[2], [6, '三块'], { small: true }),
      shade(T5, T5P[3], g5.cx, g5.cy, g5.S, PF[3], PC[3], [6, '三块', 0.4], { small: true }),
      { t: 'check', x: g5.cx + 300, y: g5.cy - 160, at: [6, '分好了'] }
    ]
  })


  /* ---------- 6 第二招 · 你来试：L 形 3 格分 4 块 ---------- */
  var L3 = [[0, 0], [1, 0], [1, 1]]
  var L3P = [[[0, 0], [0, 1], [1, 0]], [[1, 1], [2, 1], [2, 2]], [[2, 0], [3, 0], [3, 1]], [[2, 3], [3, 2], [3, 3]]]
  var g6 = { cx: 480, cy: 450, S: 150 }
  var OX6 = [1220, 1450, 1680], OY6 = 400, OS = 75
  var OPT6 = [[[0, 0], [0, 1]], [[0, 0], [1, 0], [1, 1]], [[0, 0], [0, 1], [1, 0], [1, 1]]]
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('你来试：3 格分成一样的 4 块，每块是哪个形状？', '你来试：三格，分成形状、大小都一样的四块，每块是哪个形状？想一想。', { rate: '-6%', pause: 5 }),
      B('切小格：12 小格，每块 3 小格；', '切成小格：四加四加四，十二小格，三加三加三加三，每块三小格；'),
      B('①两小格、③四小格，划掉；选 **②**！', '一号两小格、三号四小格，划掉；选二号！', { pause: 1 })
    ],
    els: [
      poly(L3, g6.cx, g6.cy, g6.S, [0, 0.2]),
      lbl(1450, 230, '每块是：', GREY, [0, 0.4], { size: 40 }),
      poly(OPT6[0], OX6[0], OY6, OS, [0, 0.4], { sw: 5 }), poly(OPT6[1], OX6[1], OY6, OS, [0, 0.4], { sw: 5 }), poly(OPT6[2], OX6[2], OY6, OS, [0, 0.4], { sw: 5 }),
      lbl(OX6[0], OY6 + 130, '①', GREY, [0, 0.4], { size: 48, font: 'num' }),
      lbl(OX6[1], OY6 + 130, '②', GREY, [0, 0.4], { size: 48, font: 'num', glow: [2, '选二号'] }),
      lbl(OX6[2], OY6 + 130, '③', GREY, [0, 0.4], { size: 48, font: 'num' }),
      { t: 'think', x: 960, y: 790, at: [0, '想一想', 0.4], from: 5, out: [1, 0] },
      halves(L3, g6.cx, g6.cy, g6.S, [1, '切成小格']),
      lbl(1450, 640, '12 = 3 + 3 + 3 + 3', RED, [1, '每块三小格'], { size: 48, font: 'num' }),
      cross(OX6[0], OY6, [2, '划掉'], { size: 110 }),
      cross(OX6[2], OY6, [2, '划掉'], { size: 110 })
    ].concat(L3P.map(function (p, i) { return shade(L3, p, g6.cx, g6.cy, g6.S, PF[i], PC[i], [2, '选二号', i * 0.15], { small: true }) }))
  })

  /* ---------- 7 第三招：用小三角形量 ---------- */
  var g7 = { cx: 560, cy: 470, U: 170 }
  var SQ8tri = SQ8[0], SQ8sq = SQ8[1], SQ8a = SQ8[2], SQ8b = SQ8[3]
  S.push({
    tag: '第三招 | 用小三角形量',
    beats: [
      B('这个正方形，是 4 块拼成的。', '这个正方形，是四块拼成的。'),
      B('只用阴影这样的小三角形来拼，至少要几个？', '如果只用阴影这样的小三角形来拼，至少要几个？', { rate: '-6%' }),
      B('第三招：用小三角形量。每块都切成阴影那么大。', '第三招：用小三角形量。把每一块，都切成和阴影一样大。'),
      B('这块和阴影一样大，是 1 个；', '这一块，和阴影一样大，是一个；'),
      B('小正方形，沿对角线一切，是 2 个；', '小正方形，沿着对角线一切，是两个；'),
      B('大三角形，从直角往斜边中间切一刀，一块变两块，', '大三角形，从直角往斜边的中间切一刀，一块变两块，'),
      B('每块再切一刀，一共 4 个！', '每块再切一刀，一共四个！', { pitch: '+5Hz' }),
      B('小心：边长是 2 倍，可要切成 4 个！', '小心：大三角形的边，是小的两倍，可大小要切成四个！'),
      B('1 + 1 + 2 + 4 = 8，至少要 **8** 个！', '一加一加二加四，等于八，至少要八个！', { pause: 1 })
    ],
    els: [
      triFig(SQ8, 2, g7.cx, g7.cy, g7.U, 0),
      pcNum(SQ8, SQ8a, '1', g7.cx, g7.cy, g7.U, [0, 0.4], { color: INK, size: 46, dx: 12, dy: -10 }),
      pcNum(SQ8, SQ8b, '1', g7.cx, g7.cy, g7.U, [3, '一个'], { dx: 12, dy: -10 }),
      cutLine(SQ8, [2, 0], [1, 1], g7.cx, g7.cy, g7.U, [4, '一切']),
      pcNum(SQ8, SQ8sq, '2', g7.cx, g7.cy, g7.U, [4, '两个']),
      cutLine(SQ8, [0, 2], [1, 1], g7.cx, g7.cy, g7.U, [5, '切一刀']),
      cutLine(SQ8, [1, 1], [0, 1], g7.cx, g7.cy, g7.U, [6, '再切']),
      cutLine(SQ8, [1, 1], [1, 2], g7.cx, g7.cy, g7.U, [6, '再切', 0.3]),
      pcNum(SQ8, SQ8tri, '4', g7.cx, g7.cy, g7.U, [6, '四个'], { size: 64, dx: -30, dy: 30, glow: [7, '四个'] }),
      lbl(1380, 300, '阴影 = 1 个', INK, [1, '阴影'], { size: 50 }),
      lbl(1380, 410, '正方形 = 2 个', INK, [4, '两个'], { size: 50 }),
      lbl(1380, 520, '大三角形 = 4 个', RED, [6, '四个'], { size: 50 }),
      { t: 'note', x: 1420, y: 630, s: '边 2 倍，大小 4 倍', color: RED, at: [7, '小心'] },
      lbl(960, 790, '1 + 1 + 2 + 4 = 8', RED, [8, '等于八'], { size: 60, font: 'num' })
    ]
  })

  /* ---------- 8 第三招 · 你来试：两个正方形拼的长方形 ---------- */
  var R16 = [
    [[0, 0], [2, 0], [2, 2], [0, 2]],
    [[4, 0], [2, 0], [4, 2]],
    [[2, 2], [2, 1], [3, 1], [3, 2]],
    [[2, 1], [2, 0], [3, 1]],
    [[3, 2], [3, 1], [4, 2]]
  ]
  var g8 = { cx: 560, cy: 420, U: 140 }
  S.push({
    tag: '第三招 | 你来试',
    beats: [
      B('你来试：只用阴影小三角形拼，至少要几个？', '你来试：只用阴影这样的小三角形来拼，至少要几个？想一想。', { rate: '-6%', pause: 5 }),
      B('右边：4 + 2 + 1 + 1，合起来 8 个；', '右边：大三角形四个，小正方形两个，小三角形一个、一个，合起来八个；'),
      B('左边正方形和右边一样大，也是 8 个：8 + 8 = **16**！', '左边的正方形，和右边一样大，也是八个：八加八，十六！', { pause: 1 })
    ],
    els: [
      triFig(R16, 3, g8.cx, g8.cy, g8.U, [0, 0.2]),
      { t: 'slot', id: 'q8', x: 1400, y: 330, size: 130, at: [0, '至少'] },
      lbl(1400, 220, '至少要几个？', GREY, [0, '至少'], { size: 40 }),
      { t: 'think', x: 960, y: 790, at: [0, '想一想', 0.4], from: 5, pulse: 'q8', out: [1, 0] },
      pcNum(R16, R16[1], '4', g8.cx, g8.cy, g8.U, [1, '大三角形'], { dx: 20, dy: -20 }),
      pcNum(R16, R16[2], '2', g8.cx, g8.cy, g8.U, [1, '小正方形']),
      pcNum(R16, R16[4], '1', g8.cx, g8.cy, g8.U, [1, '小三角形'], { size: 42, dx: 10, dy: 8 }),
      pcNum(R16, R16[3], '1', g8.cx, g8.cy, g8.U, [1, '小三角形'], { size: 42, color: INK, dx: -8, dy: -6 }),
      triPiece(R16, R16[0], g8.cx, g8.cy, g8.U, LB, [2, '左边'], { stroke: BLUE }),
      pcNum(R16, R16[0], '8', g8.cx, g8.cy, g8.U, [2, '也是八个'], { size: 72 }),
      lbl(g8.cx, 700, '8 + 8 = 16', RED, [2, '十六'], { size: 60, font: 'num' }),
      { t: 'fill', id: 'q8', at: [2, '十六'], val: '16' }
    ]
  })

  /* ---------- 9 第四招：最多剪几个 ---------- */
  var g9 = { cx: 520, cy: 470, W: 5, H: 5, S: 100 }
  var LAY9 = [[0, 0, 1, 2], [0, 2, 1, 2], [1, 0, 1, 2], [1, 2, 1, 2], [2, 0, 1, 2], [2, 2, 1, 2], [3, 0, 1, 2], [3, 2, 1, 2], [4, 0, 1, 2], [4, 2, 1, 2]]
  S.push({
    tag: '第四招 | 最多剪几个',
    beats: [
      B('第四招：最多剪几个。边长 10 厘米的正方形纸，', '第四招：最多剪几个。一张边长十厘米的正方形纸，'),
      B('最多能剪几个长 4 厘米、宽 2 厘米的小长方形？', '最多能剪下几个，长四厘米、宽二厘米的小长方形？', { rate: '-6%' }),
      B('按 2 厘米画格子：5 行，每行 5 格，', '按二厘米画格子：五行，每行五格，'),
      B('5+5+5+5+5 = 25 格；一个小长方形占 2 格。', '五加五加五加五加五，二十五格；一个小长方形，占两格。'),
      B('2 格 2 格地数：最多 12 个，还剩 1 格。', '两格两格地数：十二个是二十四格，还剩一格，不够了，最多十二个。'),
      B('摆一摆：全横着放，每行只能放 2 个，一共 10 个，', '摆一摆：全都横着放，每行只能放两个，一共十个，'),
      B('右边空出一条！', '右边空出了一条！', { pitch: '+5Hz' }),
      B('这一条竖着放 2 个：10 + 2 = **12**！', '空出的这一条，竖着放两个：十加二，十二！', { pause: 1 })
    ],
    els: [
      paper(g9.cx, g9.cy, g9.W, g9.H, g9.S, 0),
      lbl(g9.cx, g9.cy + 300, '10 厘米', INK, 0, { size: 40 }),
      paperGrid(g9.cx, g9.cy, g9.W, g9.H, g9.S, [2, '画格子']),
      lbl(1380, 260, '4 厘米 × 2 厘米', BLUE, [1, '小长方形'], { size: 48 }),
      lbl(1380, 370, '5+5+5+5+5 = 25', INK, [3, '二十五格'], { size: 50, font: 'num' }),
      lbl(1380, 470, '每个 2 格 → 最多 12 个', RED, [4, '最多十二个'], { size: 48 }),
      lbl(1380, 600, '横着：10 个', INK, [5, '一共十个'], { size: 48 }),
      lbl(1380, 700, '10 + 2 = 12', RED, [7, '十加二'], { size: 56, font: 'num' })
    ].concat(LAY9.map(function (r, i) { return piece(g9.cx, g9.cy, g9.W, g9.H, g9.S, r, [5, '横着', i * 0.12], i % 2 ? LO : LB, { stroke: i % 2 ? ORANGE : BLUE }) })).concat([
      poly([[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], g9.cx + 2 * g9.S, g9.cy, g9.S, [6, '空出'], { fill: 'rgba(217,68,58,0.16)', color: RED, sw: 5, out: [7, 0], anim: 'pop' }),
      piece(g9.cx, g9.cy, g9.W, g9.H, g9.S, [0, 4, 2, 1], [7, '竖着'], LG, { stroke: GREEN }),
      piece(g9.cx, g9.cy, g9.W, g9.H, g9.S, [2, 4, 2, 1], [7, '竖着', 0.2], LG, { stroke: GREEN }),
      { t: 'check', x: g9.cx + 330, y: g9.cy - 220, at: [7, '十二'] }
    ])
  })

  /* ---------- 10 第四招 · 你来试：7×5 厘米剪 3×1 厘米 ---------- */
  var g10 = { cx: 520, cy: 430, W: 7, H: 5, S: 80 }
  var LAY10 = [[0, 0, 1, 3], [0, 3, 1, 3], [1, 0, 1, 3], [1, 3, 1, 3], [2, 0, 1, 3], [2, 3, 1, 3], [3, 0, 1, 3], [3, 3, 1, 3], [4, 0, 1, 3], [4, 3, 1, 3]]
  S.push({
    tag: '第四招 | 你来试',
    beats: [
      B('你来试：最多剪几个长 3、宽 1 厘米的？', '你来试：长七厘米、宽五厘米的纸，最多能剪几个，长三厘米、宽一厘米的小长方形？想一想。', { rate: '-6%', pause: 5 }),
      B('35 格，3 格 3 格地数：最多 11 个；', '按一厘米画格子，三十五格，三格三格地数：十一个是三十三格，最多十一个；'),
      B('横着 10 个，右边竖着再放 1 个：**11**！', '横着放，每行两个，一共十个；右边空的一条，竖着再放一个：十一！', { pause: 1 })
    ],
    els: [
      paper(g10.cx, g10.cy, g10.W, g10.H, g10.S, [0, 0.2]),
      lbl(g10.cx, g10.cy + 245, '7 厘米', INK, [0, 0.2], { size: 40 }),
      lbl(g10.cx - 340, g10.cy, '5 厘米', INK, [0, 0.2], { size: 36 }),
      { t: 'slot', id: 'q10', x: 1420, y: 330, size: 130, at: [0, '最多'] },
      lbl(1420, 220, '最多剪几个？', GREY, [0, '最多'], { size: 40 }),
      { t: 'think', x: 960, y: 790, at: [0, '想一想', 0.4], from: 5, pulse: 'q10', out: [1, 0] },
      paperGrid(g10.cx, g10.cy, g10.W, g10.H, g10.S, [1, '画格子']),
      lbl(1420, 480, '35 格，最多 11 个', RED, [1, '最多十一个'], { size: 48 }),
      lbl(1420, 590, '10 + 1 = 11', RED, [2, '十一'], { size: 54, font: 'num' })
    ].concat(LAY10.map(function (r, i) { return piece(g10.cx, g10.cy, g10.W, g10.H, g10.S, r, [2, '横着', i * 0.08], i % 2 ? LO : LB, { stroke: i % 2 ? ORANGE : BLUE }) })).concat([
      piece(g10.cx, g10.cy, g10.W, g10.H, g10.S, [0, 6, 3, 1], [2, '竖着'], LG, { stroke: GREEN }),
      { t: 'fill', id: 'q10', at: [2, '十一'], val: '11' }
    ])
  })

  /* ---------- 11 挑战：大三角形 ---------- */
  var BT = [
    [[0, 4], [0, 2], [2, 4]],
    [[0, 2], [0, 0], [2, 2]],
    [[2, 2], [0, 2], [2, 4]],
    [[2, 4], [2, 3], [3, 3], [3, 4]],
    [[2, 3], [2, 2], [3, 3]],
    [[3, 4], [3, 3], [4, 4]]
  ]
  var g11 = { cx: 560, cy: 450, U: 115 }
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('挑战：至少要几个阴影小三角形？用哪一招？', '挑战：这个大三角形，只用阴影小三角形来拼，至少要几个？这次用哪一招？', { rate: '-6%', pause: 5 }),
      B('第三招：这三块和刚才的大三角形一样，各 4 个；', '第三招，用小三角形量：这三块三角形，和刚才的大三角形一样大，各是四个；'),
      B('右下角：2 + 1 + 1，也是 4 个。', '右下角这一块：小正方形两个，小三角形一个、一个，也是四个。'),
      B('4 + 4 + 4 + 4 = **16**！', '四加四加四加四，十六！', { pitch: '+5Hz', pause: 1 })
    ],
    els: [
      triFig(BT, 5, g11.cx, g11.cy, g11.U, 0),
      { t: 'slot', id: 'q11', x: 1420, y: 330, size: 130, at: [0, '至少'] },
      lbl(1420, 220, '至少要几个？', GREY, [0, '至少'], { size: 40 }),
      { t: 'think', x: 960, y: 790, at: [0, '哪一招', 0.4], from: 5, pulse: 'q11', out: [1, 0] },
      lbl(1420, 480, '第三招：用小三角形量', GREEN, [1, '第三招'], { size: 46 }),
      triPiece(BT, BT[0], g11.cx, g11.cy, g11.U, LB, [1, '这三块'], { stroke: BLUE }),
      triPiece(BT, BT[1], g11.cx, g11.cy, g11.U, LB, [1, '这三块'], { stroke: BLUE }),
      triPiece(BT, BT[2], g11.cx, g11.cy, g11.U, LB, [1, '这三块'], { stroke: BLUE }),
      pcNum(BT, BT[0], '4', g11.cx, g11.cy, g11.U, [1, '各是四个'], { dx: -14, dy: 16 }),
      pcNum(BT, BT[1], '4', g11.cx, g11.cy, g11.U, [1, '各是四个'], { dx: -14, dy: 16 }),
      pcNum(BT, BT[2], '4', g11.cx, g11.cy, g11.U, [1, '各是四个'], { dx: 14, dy: -16 }),
      triPiece(BT, [[2, 4], [2, 2], [4, 4]], g11.cx, g11.cy, g11.U, LO, [2, '右下角'], { stroke: ORANGE }),
      pcNum(BT, BT[3], '2', g11.cx, g11.cy, g11.U, [2, '两个'], { size: 40 }),
      lbl(1420, 600, '4 + 4 + 4 + 4 = 16', RED, [3, '十六'], { size: 54, font: 'num' }),
      { t: 'fill', id: 'q11', at: [3, '十六'], val: '16' }
    ]
  })

  /* ---------- 12 口诀 ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      B('格里有数先凑和；', '记住口诀：格里有数先凑和；', { rate: '-12%' }),
      B('分不匀，切小格；', '分不匀，切小格；', { rate: '-12%' }),
      B('没格子，小三角形当尺子量；', '没格子，小三角形当尺子量；', { rate: '-12%' }),
      B('剪长方形，先数格，横竖混着摆。', '剪长方形，先数格，横竖混着摆。', { rate: '-12%' })
    ],
    els: [
      { t: 'paper', x: 960, y: 460, w: 1500, h: 600, at: 0 },
      { t: 'chant', x: 960, y: 290, s: '格里有数先凑和；', color: PURPLE, size: 58, at: [0, '格里'] },
      { t: 'chant', x: 960, y: 410, s: '分不匀，切小格；', color: RED, size: 58, at: 1 },
      { t: 'chant', x: 960, y: 530, s: '没格子，小三角形当尺子量；', color: GREEN, size: 58, at: 2 },
      { t: 'chant', x: 960, y: 650, s: '剪长方形，先数格，横竖混着摆。', color: BLUE, size: 58, at: 3 }
    ]
  })

  /* ---------- 13 结尾 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      B('四招都学会了！', '四招都学会了！', { pitch: '+5Hz' }),
      B('想一想：3 行 3 列的正方形，分成一样的 4 块，', '想一想：三行三列的正方形，要分成形状、大小都一样的四块，', { rate: '-6%' }),
      B('每块是几小格？可以怎么分？', '每块是几个小格？可以怎么分？', { rate: '-6%', pause: 1.5 }),
      B('快去练习纸上试试吧！', '快去练习纸上，试试吧！')
    ],
    els: mapEls(0, true).map(function (e) { e.out = [1, 0]; return e }).concat([
      poly([[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]], 760, 440, 100, [1, '想一想'], { out: [3, 0] }),
      { t: 'slot', x: 1180, y: 440, size: 150, at: [2, '几个小格'], out: [3, 0] },
      { t: 'tape', x: 960, y: 700, s: '去练习纸上试试吧！', size: 54, at: [3, '练习纸'] }
    ])
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    var sits = e.slice(5, 9), moves = e.slice(13, 17)
    moves.forEach(function (m, k) {
      if (k === n - 1) m.glow = [0, 0.5]
      if (k >= n) { m.dim = 0; sits[k].dim = 0 }
    })
    for (var k = 0; k < n; k++) e.push({ t: 'check', x: MX[k] + 180, y: 595, at: k === n - 1 ? [0, 0.5] : 0, sfx: k === n - 1 ? undefined : false })
    var say = ['第一招学会了！可要是格子数本身就分不匀呢？', '第二招也学会了！要是图里根本没有格子呢？', '第三招也学会了！最后，反过来，从一张纸上剪。', '四招都学会了！来个挑战！'][n - 1]
    return { tag: '今天学什么 | 学到哪了', beats: [B(say, say, { pitch: '+5Hz', pause: 0.3 })], els: e }
  }
  /* 0 开场 1 先想一想 2 地图 3 第一招 4 你来试 | 5 第二招 6 你来试 | 7 第三招 8 你来试 | 9 第四招 10 你来试 | 11 挑战 12 口诀 13 结尾 */
  S.splice(11, 0, mapScene(4))
  S.splice(9, 0, mapScene(3))
  S.splice(7, 0, mapScene(2))
  S.splice(5, 0, mapScene(1))

  S.cover = {
    tag: null,
    els: [
      lbl(960, 130, '奥数 · 方格游戏 · 进阶', GREY, 0, { font: 'kai', size: 44 }),
      { t: 'tape', x: 1230, y: 330, s: '图形的拼和分（进阶）', size: 88, at: 0 },
      lbl(1230, 500, '凑和 · 切小格 · 小三角形量 · 最多剪几个', RED, 0, { size: 42 }),
      poly(T5, 420, 560, 130, 0),
      shade(T5, T5P[0], 420, 560, 130, PF[0], PC[0], 0, { small: true }),
      shade(T5, T5P[1], 420, 560, 130, PF[1], PC[1], 0, { small: true }),
      shade(T5, T5P[2], 420, 560, 130, PF[2], PC[2], 0, { small: true }),
      shade(T5, T5P[3], 420, 560, 130, PF[3], PC[3], 0, { small: true }),
      triFig(SQ8, 2, 1230, 760, 120, 0)
    ]
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
