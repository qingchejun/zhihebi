/* 一下 19 剪拼和七巧板 · 讲解视频分镜 v1（concept，三样；对照学而思 2 级第 3 讲好方法 4～6、练习 4、8、15）
 * 先想一想（讲解页 hook）：平行四边形剪一刀能拼成长方形吗？悬念，到「拼长方形」揭晓。
 * 认识七巧板 7 块 → 地图：① 比大小 ② 数三角 ③ 拼长方形
 * ① 小三角形当尺子：1、2、2、2、4；一整副 16。你来试（qq L2）①③⑥ = 4 + 2 + 2 = 8。
 * ② 4 格 + 2 个半格 = 10（san L2）。你来试 5 格 + 1 个半格 = 11。
 * ③ 四块选两块（pin，题库 pairTiles 核过只有一对）：5、7、7、6 格 → ①③；你来试 → ②④。
 *   剪一刀（jian）：底 5 高 3 → 长 5 宽 3；你来试底 4 高 3 → 长 4 宽 3。
 * 挑战（qq L3 拿走）：16 − 4 − 2 = 10。口诀（讲解页原文）→ 地图全亮 → 想一想（lesson.think）→ 去练习纸。
 * B() 的 say 里「数^ 数~ 行^ 长^ 当^ 量^」是读音记号。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420', PAPER = '#fffaf0'

  /* 一句：say 里「字^」「字~」是读音记号（配音换成同音字，字幕和锚点不受影响） */
  var RD = { '数^': '蜀', '数~': '树', '行^': '航', '长^': '常', '量^': '良', '当^': '荡', '露^': '漏', '几^': '挤', '只^': '直', '转^': '赚' }
  function B(sub, say, o) {
    say = say || sub
    var b = { sub: sub, say: say.replace(/[\^~]/g, '') }
    var t = say.replace(/.[\^~]/g, function (m) { if (!RD[m]) throw new Error('没有读音记号 ' + m); return RD[m] })
    if (t !== b.say) b.tts = t.replace(/圈/g, '悛')
    for (var k in o || {}) b[k] = o[k]
    return b
  }
  function lbl(x, y, s, color, at, o) {
    o = o || {}
    return { t: 'txt', x: x, y: y, s: s, size: o.size || 44, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, glow2: o.glow2, overlapOk: true }
  }
  function svg(x0, y0, w, h, html, at, o) {
    o = o || {}
    return { t: 'svg', x: x0 + w / 2, y: y0 + h / 2, w: w, h: h, html: html, at: at, out: o.out, outDur: o.outDur, glow: o.glow, glow2: o.glow2, anim: o.anim, dim: o.dim, draw: o.draw, dur: o.dur, move: o.move, overlapOk: true }
  }
  function node(cx, cy, w, text, color, at, o) {
    o = o || {}
    var fs = o.size || 42, h = fs + 34
    var html = '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="14" fill="' + PAPER + '" stroke="' + color + '" stroke-width="4"/>' +
      '<text x="' + w / 2 + '" y="' + (h / 2 + fs * 0.36) + '" font-family="KL" font-size="' + fs + '" text-anchor="middle" fill="' + INK + '">' + text + '</text>'
    return svg(cx - w / 2, cy - h / 2, w, h, html, at, { out: o.out, glow: o.glow, anim: 'pop', dim: o.dim })
  }
  function cross(x, y, at, o) {
    o = o || {}
    var s = o.size || 90
    return svg(x - s / 2, y - s / 2, s, s, '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M8 8 L' + (s - 8) + ' ' + (s - 8) + ' M' + (s - 8) + ' 8 L8 ' + (s - 8) + '" fill="none" stroke="' + RED + '" stroke-width="10" stroke-linecap="round"/>', at, { draw: true, dur: 0.4, out: o.out })
  }
  function think(x, y, at) { return { t: 'think', x: x, y: y, at: at, from: 5 } }
  function N0(s) { return s.replace(/[0-9]+/g, '<span style="font-family:Num;font-weight:700">$&</span>') } /* 手写体的 0 像方块，数字换 Num */
  /* 数字底下垫个小圆，压在线条上也看得清 */
  function badge(x, y, v, color, at, r) {
    r = r || 40
    return svg(x - r, y - r, 2 * r, 2 * r, '<circle cx="' + r + '" cy="' + r + '" r="' + (r - 3) + '" fill="' + PAPER + '" stroke="' + color + '" stroke-width="4"/><text x="' + r + '" y="' + (r + r * 0.42) + '" font-family="Num" font-weight="700" font-size="' + r * 1.2 + '" text-anchor="middle" fill="' + color + '">' + v + '</text>', at, { anim: 'pop' })
  }
  function stamp(x, y, s, at, size) { return { t: 'stamp', x: x, y: y, s: N0(s), color: RED, size: size || 60, rot: -4, at: at } }
  function f1(v) { return Math.round(v * 10) / 10 }
  /* 知识地图：M = { root, x:[], sit:[], mv:[], co:[], w1, w2, a1:[锚点], a2:[锚点] } */
  function mapEls(M, lit) {
    var e = [node(960, 210, M.rw || 480, M.root, INK, 0, { size: 46 })]
    M.x.forEach(function (x, k) { e.push({ t: 'seg', x1: 960, y1: 252, x2: x, y2: 360, color: GREY, sw: 5, at: lit ? 0 : M.a1[k] }) })
    M.x.forEach(function (x, k) { e.push(node(x, 405, M.w1, M.sit[k], M.co[k], lit ? 0 : M.a1[k], { size: 38 })) })
    M.x.forEach(function (x, k) { e.push({ t: 'varrow', x: x, y1: 450, y2: 540, color: GREY, at: lit ? 0 : M.a2[k] }) })
    M.x.forEach(function (x, k) { e.push(node(x, 595, M.w2, M.mv[k], M.co[k], lit ? 0 : M.a2[k], { size: 44 })) })
    return e
  }
  function mapScene(M, n, say) {
    var e = mapEls(M, true), L = M.x.length
    var sits = e.slice(1 + L, 1 + 2 * L), mv = e.slice(1 + 3 * L)
    mv.forEach(function (m, k) { if (k === n - 1) m.glow = [0, 0.5]; if (k >= n) { m.dim = 0; sits[k].dim = 0 } })
    for (var k = 0; k < n; k++) e.push({ t: 'check', x: M.x[k], y: 700, at: k === n - 1 ? [0, 0.5] : 0, sfx: k === n - 1 ? undefined : false })
    return { tag: M.root + ' | 学到哪了', beats: [B(say.replace(/[\^~]/g, ''), say, { pitch: '+5Hz', pause: 0.4 })], els: e }
  }
  var S = []
  /* ---------- 图形：pts 用格子坐标，(X, Y) 是坐标 (0,0) 在画面上的位置，s 每格多大 ---------- */
  function shape(pts, X, Y, s, fill, at, o) {
    o = o || {}
    var xs = pts.map(function (p) { return X + p[0] * s }), ys = pts.map(function (p) { return Y + p[1] * s })
    var x0 = Math.min.apply(null, xs) - 6, y0 = Math.min.apply(null, ys) - 6, w = Math.max.apply(null, xs) - x0 + 6, h = Math.max.apply(null, ys) - y0 + 6
    var html = '<polygon points="' + xs.map(function (x, i) { return f1(x - x0) + ',' + f1(ys[i] - y0) }).join(' ') + '" fill="' + fill + '" stroke="' + (o.color || INK) + '" stroke-width="' + (o.sw || 6) + '" stroke-linejoin="round"/>'
    if (o.label) {
      var cx = xs.reduce(function (a, b) { return a + b }, 0) / xs.length - x0, cy = ys.reduce(function (a, b) { return a + b }, 0) / ys.length - y0
      html += '<text x="' + f1(cx) + '" y="' + f1(cy + 17) + '" font-family="' + (o.lf || 'Kai') + '" font-weight="' + (o.lf ? 700 : 400) + '" font-size="' + (o.ls || 50) + '" text-anchor="middle" fill="' + (o.lc || INK) + '">' + o.label + '</text>'
    }
    return svg(x0, y0, w, h, html, at, { out: o.out, outDur: o.outDur, glow: o.glow, glow2: o.glow2, anim: o.anim || 'pop', move: o.move, dim: o.dim })
  }
  function cutLine(a, b, X, Y, s, at, o) {
    o = o || {}
    return { t: 'seg', x1: X + a[0] * s, y1: Y + a[1] * s, x2: X + b[0] * s, y2: Y + b[1] * s, color: o.color || RED, sw: o.sw || 6, dashed: o.dashed, at: at, out: o.out, overlapOk: true }
  }
  var CI = ['①', '②', '③', '④', '⑤', '⑥', '⑦']
  var CB = '#a9c8ea', CO1 = '#f6cf8a', CG = '#bfe0b4', CP = '#f3b9b2', CV = '#d5c3ec'
  /* 七巧板（和题库 TAN 同一份坐标） */
  var TAN = [
    { a: 4, c: CB, p: [[0, 0], [4, 0], [2, 2]] }, { a: 4, c: CB, p: [[0, 0], [2, 2], [0, 4]] },
    { a: 2, c: CG, p: [[4, 4], [2, 4], [4, 2]] }, { a: 1, c: CO1, p: [[2, 2], [3, 3], [1, 3]] },
    { a: 1, c: CO1, p: [[4, 0], [4, 2], [3, 1]] }, { a: 2, c: CP, p: [[2, 2], [3, 1], [4, 2], [3, 3]] },
    { a: 2, c: CV, p: [[0, 4], [1, 3], [3, 3], [2, 4]] }
  ]
  /* fn(i) → { at, glow, … } */
  function tan(X, Y, s, fn) {
    return TAN.map(function (t, i) { var o = fn(i) || {}; return shape(t.p, X, Y, s, o.fill || t.c, o.at === undefined ? 0 : o.at, { label: o.label === undefined ? CI[i] : o.label, glow: o.glow, glow2: o.glow2, dim: o.dim, out: o.out, ls: o.ls, move: o.move, anim: o.anim }) })
  }
  function tanVal(X, Y, s, i, at) {
    var t = TAN[i].p, cx = t.reduce(function (a, p) { return a + p[0] }, 0) / t.length, cy = t.reduce(function (a, p) { return a + p[1] }, 0) / t.length
    return lbl(X + cx * s, Y + cy * s, String(TAN[i].a), RED, at, { size: 64, font: 'num' })
  }
  /* 方格拼块：'###/#.#' */
  function cellsOf(str) { var a = []; str.split('/').forEach(function (r, y) { r.split('').forEach(function (c, x) { if (c === '#') a.push([x, y]) }) }); return a }
  function block(str, X, Y, s, fill, at, o) {
    o = o || {}
    var cs = cellsOf(str), W = Math.max.apply(null, cs.map(function (c) { return c[0] })) + 1, H = Math.max.apply(null, cs.map(function (c) { return c[1] })) + 1
    var html = cs.map(function (c) { return '<rect x="' + (4 + c[0] * s) + '" y="' + (4 + c[1] * s) + '" width="' + s + '" height="' + s + '" fill="' + fill + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' }).join('')
    return svg(X - 4, Y - 4, W * s + 8, H * s + 8, html, at, { out: o.out, glow: o.glow, glow2: o.glow2, anim: o.anim || 'pop', move: o.move, dim: o.dim })
  }
  /* 高亮几格（红虚线框） */
  function mark(X, Y, w, h, at, o) {
    return svg(X, Y, w, h, '<rect x="5" y="5" width="' + (w - 10) + '" height="' + (h - 10) + '" rx="6" fill="rgba(217,68,58,0.14)" stroke="' + RED + '" stroke-width="7" stroke-dasharray="14 9"/>', at, { anim: 'pop', out: (o || {}).out, glow: (o || {}).glow })
  }
  function grid(X, Y, s, W, H, at) {
    var d = ''
    for (var x = 0; x <= W; x++) d += 'M' + (2 + x * s) + ' 2V' + (2 + H * s)
    for (var y = 0; y <= H; y++) d += 'M2 ' + (2 + y * s) + 'H' + (2 + W * s)
    return svg(X - 2, Y - 2, W * s + 4, H * s + 4, '<rect x="2" y="2" width="' + W * s + '" height="' + H * s + '" fill="' + PAPER + '"/><path d="' + d + '" stroke="#b9ad9c" stroke-width="3" fill="none"/>', at)
  }
  function shiftP(p, dx) { return p.map(function (q) { return [q[0] + dx, q[1]] }) }
  /* 小三角形（和题库 sanTris 一样）：每格两个，半格一个 */
  function cellTris(c) {
    var x = c[0], y = c[1]
    return (x + y) % 2 === 0 ? [[[x, y], [x + 1, y], [x + 1, y + 1]], [[x, y], [x + 1, y + 1], [x, y + 1]]] : [[[x + 1, y], [x + 1, y + 1], [x, y + 1]], [[x, y], [x + 1, y], [x, y + 1]]]
  }

  /* 0 开场 */
  S.push({
    tag: null,
    beats: [B('小朋友，你好！', '', { pitch: '+5Hz' }), B('今天，我们来玩剪拼和七巧板！')],
    els: [
      { t: 'txt', x: 960, y: 200, s: '奥数 · 线与图形', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 330, s: '剪拼和七巧板', size: 112, at: [0, 0.2] }
    ].concat(tan(760, 460, 100, function (i) { return { label: '', at: [1, '剪拼', i * 0.14] } }))
  })

  /* 1 先想一想（悬念，到「拼长方形」揭晓） */
  var PL = [[2, 0], [7, 0], [5, 3], [0, 3]]
  S.push({
    tag: '先想一想',
    beats: [
      B('一个平行四边形，斜斜的。'),
      B('只剪一刀，再拼一拼，能变成长方形吗？', '', { rate: '-6%', pause: 0.8 }),
      B('先猜一猜，等会儿揭晓！', '', { pitch: '+5Hz', pause: 0.3 })
    ],
    els: [
      shape(PL, 230, 330, 100, CB, [0, '平行']), lbl(580, 700, '平行四边形', INK, [0, '平行'], { size: 50 }),
      lbl(1060, 480, '→', GREY, [1, '拼一拼'], { size: 90, font: 'num' }),
      svg(1180, 330, 500, 300, '<rect x="5" y="5" width="490" height="290" rx="4" fill="rgba(255,255,255,0.4)" stroke="' + RED + '" stroke-width="7" stroke-dasharray="20 13"/>', [1, '长方形']),
      lbl(1430, 480, '?', RED, [1, '长方形'], { size: 130, font: 'num', glow: [2, '猜一猜'] }),
      lbl(1430, 700, '长方形', INK, [1, '长方形'], { size: 50 })
    ]
  })

  /* 2 认识七巧板 */
  var TX = 240, TY = 210, TS = 150
  S.push({
    tag: '先认识 | 七巧板',
    beats: [
      B('这是七巧板：一个正方形，分成了 7 块。', '这是七巧板：一个正方形，分成了七块。'),
      B('大三角形 2 块，中三角形 1 块，小三角形 2 块；', '大三角形两块，中三角形一块，小三角形两块；'),
      B('还有正方形 1 块，平行四边形 1 块。', '还有正方形一块，平行四边形一块。'),
      B('5 块三角形，加 1 加 1，一共 7 块！', '五块三角形，加一加一，一共七块！', { pause: 0.5 })
    ],
    els: tan(TX, TY, TS, function (i) {
      return { at: [0, '分成', i * 0.1], glow: i < 2 ? [1, '大三角'] : i === 2 ? [1, '中三角'] : i < 5 ? [1, '小三角'] : i === 5 ? [2, '正方形'] : [2, '平行'] }
    }).concat([
      lbl(1350, 260, '大三角形　2 块', BLUE, [1, '大三角'], { size: 52 }),
      lbl(1350, 350, '中三角形　1 块', GREEN, [1, '中三角'], { size: 52 }),
      lbl(1350, 440, '小三角形　2 块', '#b9781a', [1, '小三角'], { size: 52 }),
      lbl(1350, 530, '正方形　1 块', '#c4574c', [2, '正方形'], { size: 52 }),
      lbl(1350, 620, '平行四边形　1 块', '#7d5fb0', [2, '平行'], { size: 52 }),
      lbl(1350, 750, N0('5 + 1 + 1 = 7 块'), RED, [3, '加一'], { size: 60 })
    ])
  })

  /* 3 知识地图 */
  var M = {
    root: '剪拼和七巧板', rw: 480, x: [380, 960, 1540], w1: 520, w2: 480, co: [BLUE, ORANGE, GREEN],
    sit: ['七巧板谁大谁小', '由几个小三角形拼成', '怎样拼成长方形'], mv: ['① 比大小', '② 数三角', '③ 拼长方形'],
    a1: [[0, '谁大'], [1, '几个'], [2, '怎样']], a2: [[0, '比大小'], [1, '小三角形', 0.8], [2, '长方形', 0.5]]
  }
  S.push({
    tag: '今天学什么',
    beats: [B('今天学三样。① 七巧板谁大谁小，比大小；', '今天学三样。七巧板的几块，谁大谁小，比大小；'), B('② 数一数，图形里有几个小三角形；', '数^一数^，图形里有几个小三角形；'), B('③ 怎样拼成长方形。', '还有，怎样拼成长方形。', { pause: 0.4 })],
    els: mapEls(M, false)
  })

  /* 4 比大小：小三角形当尺子（U = 小三角形的直角边） */
  var U = 140, BY = 560, X4 = [220, 440, 800, 1020, 1380]
  var N4 = ['小三角形', '中三角形', '正方形', '平行四边形', '大三角形'], C4 = [220 + 70, 440 + 140, 800 + 70, 1020 + 140, 1380 + 140]
  var K4 = [[1, '中三角'], [2, '正方形'], [3, '平行']]
  var D4 = [[1, '两个'], [2, '剪开'], [3, '两个']]
  S.push({
    tag: '比大小 | 小三角形当尺子',
    beats: [
      B('谁大谁小？拿小三角形当尺子，量一量！', '谁大谁小？拿小三角形当^尺子，量^一量^！'),
      B('中三角形，能分成 2 个小三角形。', '中三角形，能分成两个小三角形。'),
      B('正方形斜着剪开，也是 2 个。', '正方形，斜着剪开，也是两个。'),
      B('平行四边形，还是 2 个。', '平行四边形，还是两个。'),
      B('小心！样子不一样，可是一样大！', '小心！样子不一样，可是，一样大！', { pitch: '+8Hz' }),
      B('大三角形呢？能分成 4 个小三角形。', '大三角形呢？能分成四个小三角形。'),
      B('记住：小的是 1，这三块都是 2，大的是 4。', '记住：小的是一，这三块都是二，大的是四。', { pause: 0.5 })
    ],
    els: [
      shape([[0, 0], [0, 1], [1, 1]], X4[0], BY - U, U, CO1, [0, '小三角'], { glow: [6, '小的'] }),
      shape([[0, 1], [2, 1], [1, 0]], X4[1], BY - U, U, CG, K4[0], {}),
      shape([[0, 0], [1, 0], [1, 1], [0, 1]], X4[2], BY - U, U, CP, K4[1], {}),
      shape([[0, 1], [1, 0], [2, 0], [1, 1]], X4[3], BY - U, U, CV, K4[2], {}),
      shape([[0, 0], [0, 2], [2, 2]], X4[4], BY - 2 * U, U, CB, [5, '大三角'], {}),
      cutLine([1, 0], [1, 1], X4[1], BY - U, U, D4[0]), cutLine([0, 0], [1, 1], X4[2], BY - U, U, D4[1]), cutLine([1, 0], [1, 1], X4[3], BY - U, U, D4[2]),
      cutLine([0, 1], [1, 1], X4[4], BY - 2 * U, U, [5, '四个']), cutLine([1, 1], [1, 2], X4[4], BY - 2 * U, U, [5, '四个', 0.2]), cutLine([0, 1], [1, 2], X4[4], BY - 2 * U, U, [5, '四个', 0.4])
    ].concat(N4.map(function (n, i) { return lbl(C4[i], 630, n, INK, i === 0 ? [0, '小三角'] : i === 4 ? [5, '大三角'] : K4[i - 1], { size: 40 }) }))
      .concat([1, 2, 2, 2, 4].map(function (v, i) { return lbl(C4[i], 720, String(v), RED, i === 0 ? [0, '尺子'] : i === 4 ? [5, '四个', 0.6] : D4[i - 1].concat([0.4]), { size: 84, font: 'num', glow: i === 0 ? [6, '小的'] : i === 4 ? [6, '大的'] : [6, '三块'], glow2: i > 0 && i < 4 ? [4, '一样大'] : undefined }) }))
      .concat([{ t: 'note', x: 870, y: 270, s: '样子不同，一样大！', color: RED, at: [4, '一样大'] }])
  })

  /* 5 一整副 = 16 */
  S.push({
    tag: '比大小 | 一整副',
    beats: [
      B('一整副七巧板，和几个小三角形一样大？', '', { rate: '-6%' }),
      B('两个大的：4 + 4 = 8。', '两个大的：四加四，等于八。'),
      B('三块算 2 的：2 + 2 + 2 = 6。', '三块算二的：二加二加二，等于六。'),
      B('两个小的：1 + 1 = 2。', '两个小的：一加一，等于二。'),
      B('8 + 6 + 2 = 16，一共 **16** 个！', '八加六加二，一共十六个！', { pause: 1 })
    ],
    els: tan(TX, TY, TS, function (i) { return { label: '', glow: i < 2 ? [1, '大的'] : i === 3 || i === 4 ? [3, '小的'] : [2, '三块'] } }).concat([
      tanVal(TX, TY, TS, 0, [1, '大的']), tanVal(TX, TY, TS, 1, [1, '大的']), tanVal(TX, TY, TS, 2, [2, '三块']), tanVal(TX, TY, TS, 5, [2, '三块']), tanVal(TX, TY, TS, 6, [2, '三块']), tanVal(TX, TY, TS, 3, [3, '小的']), tanVal(TX, TY, TS, 4, [3, '小的']),
      lbl(1350, 300, '4 + 4 = 8', BLUE, [1, '四加四'], { size: 60, font: 'num' }),
      lbl(1350, 410, '2 + 2 + 2 = 6', GREEN, [2, '二加二'], { size: 60, font: 'num' }),
      lbl(1350, 520, '1 + 1 = 2', '#b9781a', [3, '一加一'], { size: 60, font: 'num' }),
      lbl(1350, 630, '8 + 6 + 2 = 16', INK, [4, '八加六'], { size: 60, font: 'num' }),
      stamp(1350, 760, '一整副 16 个', [4, '十六'])
    ])
  })

  /* 6 你来试：①③⑥ = 4 + 2 + 2 = 8 */
  S.push({
    tag: '比大小 | 你来试',
    beats: [
      B('你来试：①、③、⑥ 拼成一个图形，', '你来试：一号、三号、六号，拼成一个图形，', { rate: '-6%' }),
      B('和几个小三角形一样大？', '和几个小三角形一样大？', { rate: '-6%', pause: 5 }),
      B('① 是大三角形，算 4；', '一号是大三角形，算四；'),
      B('③ 中三角形、⑥ 正方形，各算 2。', '三号中三角形，六号正方形，各算二。'),
      B('4 + 2 + 2 = 8，**8** 个！', '四加二加二，等于八个！', { pause: 1 })
    ],
    els: tan(TX, TY, TS, function (i) { return [0, 2, 5].indexOf(i) < 0 ? { fill: PAPER } : { glow: i === 0 ? [0, '一号'] : i === 2 ? [0, '三号'] : [0, '六号'], glow2: i === 0 ? [2, 0] : i === 2 ? [3, '三号'] : [3, '六号'] } }).concat([
      lbl(1350, 270, '① ③ ⑥ 合起来', INK, [0, '拼成'], { size: 56 }),
      lbl(1350, 360, '= 几个小三角形？', INK, [1, '几个'], { size: 56 }),
      think(1350, 640, [1, '一样大', 0.6]),
      lbl(1350, 520, '4 + 2 + 2 = 8', RED, [4, '四加二'], { size: 70, font: 'num' }),
      stamp(1350, 690, '8 个', [4, '八个'], 70)
    ])
  })

  /* 7 数小三角形：4 格 + 2 个半格 = 10 */
  var CS = [[0, 0], [1, 0], [2, 0], [1, 1]], HV = [[[3, 0], [3, 1], [4, 1]], [[1, 0], [2, 0], [1, -1]]]
  var QX = 260, QY = 400, QS = 180
  var e7 = []
  CS.forEach(function (c, i) {
    cellTris(c).forEach(function (t) { e7.push(shape(t, QX, QY, QS, PAPER, 0, { anim: 'fade' })) })
  })
  HV.forEach(function (t) { e7.push(shape(t, QX, QY, QS, PAPER, 0, { anim: 'fade' })) })
  CS.forEach(function (c, i) {
    cellTris(c).forEach(function (t, k) { e7.push(shape(t, QX, QY, QS, k ? '#cfe0f2' : CB, i === 0 ? [2, '小正方形'] : [3, '四个', i * 0.25])) })
    e7.push(badge(QX + (c[0] + 0.5) * QS, QY + (c[1] + 0.5) * QS, 2, RED, i === 0 ? [2, '两个'] : [3, '四个', i * 0.25 + 0.15]))
  })
  HV.forEach(function (t, i) {
    e7.push(shape(t, QX, QY, QS, CO1, [4, '半格', i * 0.3], { glow: [4, '一个'] }))
    e7.push(lbl(QX + (i ? 1.32 : 3.32) * QS, QY + (i ? -0.32 : 0.68) * QS, '1', RED, [4, '一个', i * 0.3], { size: 60, font: 'num' }))
  })
  S.push({
    tag: '数三角 | 一格一格数',
    beats: [
      B('这个图形，由几个小三角形拼成？', '', { rate: '-6%' }),
      B('一个一个数，容易数乱！', '一个一个数^，容易数^乱！', { pitch: '+8Hz' }),
      B('看！一个小正方形，就是 2 个小三角形。', '看！一个小正方形，就是两个小三角形。'),
      B('4 个小正方形：2 + 2 + 2 + 2 = 8 个。', '四个小正方形：二加二加二加二，等于八个。'),
      B('边上突出来的半格，各是 1 个，有 2 个。', '边上突出来的半格，各是一个，有两个。'),
      B('8 + 2 = 10，一共 **10** 个！', '八加二，一共十个！', { pause: 1 })
    ],
    els: e7.concat([
      lbl(1440, 330, '小正方形：2 个', BLUE, [2, '两个'], { size: 52 }),
      lbl(1440, 420, '2 + 2 + 2 + 2 = 8', BLUE, [3, '二加二'], { size: 56, font: 'num' }),
      lbl(1440, 530, '突出的半格：1 个', '#b9781a', [4, '一个'], { size: 52 }),
      lbl(1440, 640, '8 + 2 = 10', INK, [5, '八加二'], { size: 64, font: 'num' }),
      stamp(1440, 770, '10 个', [5, '十个'], 66)
    ])
  })

  /* 8 你来试：5 格 + 1 个半格 = 11 */
  var C8 = [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2]], H8 = [[0, 0], [0, 1], [-1, 0]]
  var RX = 420, RY = 240, RS = 175, e8 = []
  C8.forEach(function (c) { cellTris(c).forEach(function (t) { e8.push(shape(t, RX, RY, RS, PAPER, 0, { anim: 'fade' })) }) })
  e8.push(shape(H8, RX, RY, RS, PAPER, 0, { anim: 'fade' }))
  C8.forEach(function (c, i) {
    cellTris(c).forEach(function (t, k) { e8.push(shape(t, RX, RY, RS, k ? '#cfe0f2' : CB, [1, '五个', i * 0.2])) })
    e8.push(badge(RX + (c[0] + 0.5) * RS, RY + (c[1] + 0.5) * RS, 2, RED, [1, '五个', i * 0.2 + 0.1]))
  })
  e8.push(shape(H8, RX, RY, RS, CO1, [2, '半格'])); e8.push(lbl(RX - 0.32 * RS, RY + 0.32 * RS, '1', RED, [2, '半格', 0.2], { size: 58, font: 'num' }))
  S.push({
    tag: '数三角 | 你来试',
    beats: [
      B('你来试：由几个小三角形拼成？', '你来试：这个图形，由几个小三角形拼成？', { rate: '-6%', pause: 5 }),
      B('5 个小正方形，每个 2 个，是 10 个；', '五个小正方形，每个是两个，一共十个；'),
      B('再加突出的半格，1 个：', '再加突出的半格，一个：'),
      B('10 + 1 = 11，**11** 个！', '十加一，等于十一个！', { pause: 1 })
    ],
    els: e8.concat([
      lbl(1400, 300, '几个小三角形？', INK, [0, '几个'], { size: 58 }),
      think(1400, 560, [0, '拼成', 0.6]),
      lbl(1400, 420, '2 + 2 + 2 + 2 + 2 = 10', BLUE, [1, '每个'], { size: 54, font: 'num' }),
      lbl(1400, 530, '10 + 1 = 11', INK, [3, '十加一'], { size: 64, font: 'num' }),
      stamp(1400, 680, '11 个', [3, '十一个'], 70)
    ])
  })

  /* 9 拼长方形：四块选两块（pairTiles 核过只有 ①③） */
  var P9 = ['#../###/#..', '###/.##/##.', '###/..#/###', '.##/###/#..'], C9 = [CB, PAPER, CO1, PAPER] /* 选中的两块到揭晓时才上色，别提前露答案 */
  var X9 = [230, 620, 1010, 1400], Y9 = 215, S9 = 62, FX = 330, FY = 590, FS = 76
  S.push({
    tag: '拼长方形 | 凸凹对上',
    beats: [
      B('选两块拼成长方形，可以转、可以翻。', '四块里选两块，拼成长方形，可以转^，可以翻。'),
      B('先数格子：5 格、7 格、7 格、6 格。', '先数^格子：五格，七格，七格，六格。'),
      B('④ 的 6 格，加 5、加 7，都排不成，划掉！', '四号是六格，加五是十一，加七是十三，都排不成长方形，划掉！'),
      B('5 + 7 = 12 格，能排成 3 行 4 列。', '五加七，十二格，能排成三行^四列。'),
      B('再看凸凹：① 凸出来 2 格。', '再看凸凹：一号，凸出来两格。'),
      B('② 的缺口只有 1 格，塞不进去！', '二号的缺口，只有一格，塞不进去！'),
      B('③ 的缺口正好 2 格，对上了：选 **①③**！', '三号的缺口，正好两格，对上了：选一号和三号！', { pause: 1 })
    ],
    els: P9.map(function (p, i) { return block(p, X9[i], Y9, S9, PAPER, [0, 0.2 + i * 0.12]) })
      .concat([block(P9[0], X9[0], Y9, S9, C9[0], [4, '一号'], { anim: 'fade', glow: [6, '一号'] }), block(P9[2], X9[2], Y9, S9, C9[2], [6, '缺口'], { anim: 'fade', glow: [6, '三号#2'] })])
      .concat(P9.map(function (p, i) { return lbl(X9[i] - 45, Y9 + 90, CI[i], INK, [0, 0.2 + i * 0.12], { size: 52, font: 'kai' }) }))
      .concat(['5 格', '7 格', '7 格', '6 格'].map(function (s, i) { return lbl(X9[i] + 93, Y9 + 235, s, BLUE, [1, ['五格', '七格', '七格#2', '六格'][i]], { size: 46 }) }))
      .concat([
        cross(X9[3] + 195, Y9 + 235, [2, '划掉'], { size: 64 }),
        lbl(1290, 545, '6 + 5 = 11，6 + 7 = 13　✗', GREY, [2, '加五'], { size: 42 }),
        lbl(1290, 612, '7 + 7 = 14：2 行放不下　✗', GREY, [3, 0], { size: 42 }),
        lbl(1290, 685, '5 + 7 = 12：3 行 4 列　✓', GREEN, [3, '十二格'], { size: 46 }),
        svg(FX - 4, FY - 4, 4 * FS + 8, 3 * FS + 8, '<rect x="4" y="4" width="' + 4 * FS + '" height="' + 3 * FS + '" fill="rgba(255,255,255,0.4)" stroke="' + GREY + '" stroke-width="5" stroke-dasharray="14 10"/>', [3, '三行']),
        mark(X9[0] + S9, Y9 + S9, 2 * S9, S9, [4, '凸出来']),
        mark(X9[1], Y9 + S9, S9, S9, [5, '缺口']),
        cross(X9[1] + 195, Y9 + 235, [5, '塞不'], { size: 64 }),
        mark(X9[2], Y9 + S9, 2 * S9, S9, [6, '缺口']),
        block(P9[0], FX, FY, FS, CB, [6, '正好'], { move: [[6, '正好'], X9[0] - FX, Y9 - FY] }),
        /* ③ 往右错一格：左边那一列给 ① 的长条 */
        block(P9[2], FX + FS, FY, FS, CO1, [6, '对上'], { move: [[6, '对上'], X9[2] - FX - FS, Y9 - FY] }),
        stamp(1290, 800, '选 ①③', [6, '选一号'])
      ])
  })

  /* 10 你来试：② ④（pairTiles 核过） */
  var P10 = ['##/##', '###/#.#', '##/##/#.', '###/.#.'], HX = 410, HY = 570, HS = 80
  S.push({
    tag: '拼长方形 | 你来试',
    beats: [
      B('你来试：哪两块能拼成长方形？正方形也算。', '你来试：哪两块，能拼成长方形？正方形也算。', { rate: '-6%', pause: 5 }),
      B('④ 凸出来 1 格，② 的缺口正好 1 格，', '四号凸出来一格，二号的缺口，正好也是一格，'),
      B('4 + 5 = 9，拼成 3 行 3 列：选 **②④**！', '四格加五格是九格，正好拼成三行^三列：选二号和四号！', { pause: 1 })
    ],
    els: P10.map(function (p, i) { return block(p, X9[i], Y9, 66, PAPER, [0, 0.2 + i * 0.1]) })
      .concat([block(P10[3], X9[3], Y9, 66, CB, [1, 0], { anim: 'fade', glow: [2, '四号'] }), block(P10[1], X9[1], Y9, 66, CO1, [1, '二号'], { anim: 'fade', glow: [2, '二号'] })])
      .concat(P10.map(function (p, i) { return lbl(X9[i] - 45, Y9 + 66, CI[i], INK, [0, 0.2 + i * 0.1], { size: 52, font: 'kai' }) }))
      .concat([
        lbl(960, 500, '选两块拼成长方形（可以转、可以翻）', GREY, [0, '哪两块'], { size: 44, out: [1, 0] }),
        think(960, 690, [0, '也算', 0.6]),
        mark(X9[3] + 66, Y9 + 66, 66, 66, [1, '凸出来']), mark(X9[1] + 66, Y9 + 66, 66, 66, [1, '缺口']),
        block('###/.#.', HX, HY, HS, CB, [2, '拼成'], { move: [[2, '拼成'], X9[3] - HX, Y9 - HY] }),
        block('#.#/###', HX, HY + HS, HS, CO1, [2, '三列'], { move: [[2, '三列'], X9[1] - HX, Y9 - HY - HS] }),
        lbl(1250, 600, '4 + 5 = 9：3 行 3 列', GREEN, [2, '九格'], { size: 48 }),
        stamp(1250, 750, '选 ②④', [2, '选二号'], 64)
      ])
  })

  /* 11 剪一刀（揭晓开头的悬念）：底 5 高 3，错开 2 格 */
  var GX = 330, GY = 290, GS = 125
  var TRI = [[2, 0], [2, 3], [0, 3]], REST = [[2, 0], [7, 0], [5, 3], [2, 3]]
  S.push({
    tag: '拼长方形 | 剪一刀',
    beats: [
      B('还记得开头的平行四边形吗？'),
      B('长方形的四个角，都是直角，', '想一想，长方形的四个角，都是直角。'),
      B('那就从顶点竖着往下剪一刀，剪出直角！', '那就从顶点，竖着往下剪一刀，剪出直角！'),
      B('剪下来的三角形，挪到另一头，'),
      B('斜边对斜边，拼成长方形了！', '斜边对斜边，拼成长方形了！', { pitch: '+8Hz' }),
      B('底边 5 格，长就是 5 格；高 3 格，宽就是 3 格。', '底边五格，长^就是五格；高三格，宽就是三格。', { pause: 0.8 })
    ],
    els: [
      grid(GX, GY, GS, 7, 3, 0),
      shape(PL, GX, GY, GS, CB, 0, { out: [2, '剪一刀'], outDur: 0.01, glow: [0, '平行'] }),
      shape(REST, GX, GY, GS, CB, [2, '剪一刀'], { anim: 'none' }),
      shape(TRI, GX, GY, GS, CO1, [2, '剪一刀'], { anim: 'none', out: [3, '挪到'], outDur: 0.01 }),
      cutLine([2, -0.3], [2, 3.3], GX, GY, GS, [2, '竖着'], { sw: 9, out: [3, '挪到'] }),
      shape(shiftP(TRI, 5), GX, GY, GS, CO1, [3, '挪到'], { anim: 'none', move: [[3, '挪到'], -5 * GS, 0] }),
      svg(GX + 2 * GS, GY + 3 * GS - 40, 40, 40, '<path d="M0 6 H34 V40" fill="none" stroke="' + RED + '" stroke-width="6"/>', [2, '直角']),
      svg(GX + 2 * GS - 4, GY - 4, 5 * GS + 8, 3 * GS + 8, '<rect class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" x="4" y="4" width="' + 5 * GS + '" height="' + 3 * GS + '" fill="none" stroke="' + RED + '" stroke-width="9"/>', [4, '长方形'], { draw: true, dur: 1 }),
      lbl(GX + 4.5 * GS, 725, '长 5 格', RED, [5, '五格#2'], { size: 54 }),
      lbl(GX + 7 * GS + 120, GY + 1.5 * GS, '宽 3 格', RED, [5, '三格#2'], { size: 54 }),
      svg(1450, 330, 250, 170, '<rect x="5" y="5" width="240" height="160" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="6"/><path d="M5 33H33V5M217 5V33H245M245 137H217V165M33 165V137H5" fill="none" stroke="' + RED + '" stroke-width="6"/>', [1, '长方形'], { glow: [1, '四个角'], out: [5, 0] }),
      lbl(1575, 550, '四个角都是直角', RED, [1, '四个角'], { size: 42, out: [5, 0] }),
      { t: 'note', x: 1530, y: 760, s: '先剪出直角，再挪过去', color: RED, at: [4, '斜边'] }
    ]
  })

  /* 12 你来试：底 4 高 3，往右斜 2 格 */
  var PR = [[0, 0], [4, 0], [6, 3], [2, 3]], TR2 = [[0, 0], [2, 0], [2, 3]], RE2 = [[2, 0], [4, 0], [6, 3], [2, 3]]
  var KX = 200, KY = 250, KS = 140
  S.push({
    tag: '拼长方形 | 剪一刀你来试',
    beats: [
      B('你来试：剪一刀，拼成长方形，', '你来试：把它剪一刀，拼成长方形，', { rate: '-6%' }),
      B('长几格？宽几格？', '长^几格？宽几格？', { rate: '-6%', pause: 5 }),
      B('竖着剪一刀，三角形挪到右边，'),
      B('**长 4 格，宽 3 格**！', '长^四格，宽三格！', { pause: 1 })
    ],
    els: [
      grid(KX, KY, KS, 6, 3, 0),
      shape(PR, KX, KY, KS, CB, 0, { out: [2, '剪一刀'], outDur: 0.01 }),
      shape(RE2, KX, KY, KS, CB, [2, '剪一刀'], { anim: 'none' }),
      shape(TR2, KX, KY, KS, CO1, [2, '剪一刀'], { anim: 'none', out: [2, '挪到'], outDur: 0.01 }),
      cutLine([2, -0.25], [2, 3.25], KX, KY, KS, [2, '竖着'], { sw: 9, out: [2, '挪到'] }),
      shape(shiftP(TR2, 4), KX, KY, KS, CO1, [2, '挪到'], { anim: 'none', move: [[2, '挪到'], -4 * KS, 0] }),
      svg(KX + 2 * KS - 4, KY - 4, 4 * KS + 8, 3 * KS + 8, '<rect x="4" y="4" width="' + 4 * KS + '" height="' + 3 * KS + '" fill="none" stroke="' + RED + '" stroke-width="9"/>', [3, 0]),
      lbl(1450, 300, '剪一刀，拼成长方形', INK, [0, '剪一刀'], { size: 48 }),
      lbl(1450, 390, '长几格？宽几格？', INK, [1, 0], { size: 54 }),
      think(1450, 620, [1, '宽几格', 0.7]),
      stamp(1450, 590, '长 4 格，宽 3 格', [3, '四格'], 58)
    ]
  })

  /* 13 挑战：一整副拿走 ②⑦ → 16 − 6 = 10 */
  S.push({
    tag: '挑战 | 这次用哪一个？',
    beats: [
      B('挑战：一整副七巧板，拿走 ② 和 ⑦，', '挑战：一整副七巧板，拿走二号和七号，', { rate: '-6%' }),
      B('剩下的，和几个小三角形一样大？', '剩下的几块，和几个小三角形一样大？', { rate: '-6%', pause: 5 }),
      B('用比大小：一整副是 16 个。', '用比大小：一整副，是十六个。'),
      B('② 是 4，⑦ 是 2，拿走了 6 个。', '二号是四，七号是二，拿走了六个。'),
      B('16 − 6 = 10，还剩 **10** 个！', '十六减六，还剩十个！', { pause: 1 })
    ],
    els: tan(TX, TY, TS, function (i) { return i === 1 || i === 6 ? { out: [0, i === 1 ? '二号' : '七号', 0.6] } : {} })
      .concat([1, 6].map(function (i) { return shape(TAN[i].p, TX, TY, TS, 'rgba(255,255,255,0.35)', [0, i === 1 ? '二号' : '七号', 0.7], { label: CI[i], color: '#b9ad9c', lc: GREY, anim: 'fade', glow: [3, i === 1 ? '二号' : '七号'] }) }))
      .concat([
        lbl(1350, 260, '一整副，拿走 ② 和 ⑦', INK, [0, '拿走'], { size: 50 }),
        lbl(1350, 345, '剩下 = 几个小三角形？', INK, [1, '几个'], { size: 50 }),
        think(1350, 620, [1, '一样大', 0.6]),
        lbl(1350, 470, '一整副：16', BLUE, [2, '十六'], { size: 54 }),
        lbl(1350, 565, '拿走：4 + 2 = 6', '#b9781a', [3, '二号'], { size: 54 }),
        lbl(1350, 660, '16 − 6 = 10', INK, [4, '十六减'], { size: 64, font: 'num' }),
        stamp(1350, 785, '剩 10 个', [4, '十个'], 62)
      ])
  })

  /* 14 口诀（讲解页原文） */
  S.push({
    tag: '记住口诀',
    beats: [
      B('记住这句口诀：'),
      B('七巧板七块要记牢，五个三角一方一斜；', '', { rate: '-15%' }),
      B('小三角形当尺子，一二四来比大小；', '小三角形当^尺子，一二四来比大小；', { rate: '-15%' }),
      B('拼长方形找直角，凸凹对上才拼好。', '', { rate: '-15%' })
    ],
    els: [
      { t: 'paper', x: 960, y: 480, w: 1500, h: 500, at: 0 },
      { t: 'chant', x: 960, y: 340, s: '七巧板七块要记牢，五个三角一方一斜；', color: RED, size: 60, at: 1 },
      { t: 'chant', x: 960, y: 480, s: '小三角形当尺子，一二四来比大小；', color: BLUE, size: 60, at: 2 },
      { t: 'chant', x: 960, y: 620, s: '拼长方形找直角，凸凹对上才拼好。', color: GREEN, size: 60, at: 3 }
    ]
  })

  /* 15 结尾 + 想一想（lesson.think：4 块，只问不答） */
  var WX = 560, WY = 330, WS = 95, D = 2.828
  S.push({
    tag: '今天学会了',
    beats: [
      B('比大小、数三角、拼长方形，都学会了！', '比大小、数^三角、拼长方形，都学会了！', { pitch: '+5Hz' }),
      B('想一想：两个大三角形，拼成一个正方形，', '想一想：七巧板里的两个大三角形，拼成一个正方形，', { rate: '-6%' }),
      B('和几块 ⑥ 号正方形一样大？', '和几块六号正方形一样大？', { rate: '-6%', pause: 1.2 }),
      B('快去练习纸上试试吧！', '快去练习纸上，试试吧！')
    ],
    els: mapEls(M, true).concat(M.x.map(function (x) { return { t: 'check', x: x, y: 700, at: 0, sfx: false } })).map(function (e) { e.out = [1, 0]; return e }).concat([
      shape([[0, 0], [D, 0], [0, D]], WX, WY, WS, CB, [1, '两个'], { label: '①', out: [3, 0] }),
      shape([[D, 0], [D, D], [0, D]], WX, WY, WS, CB, [1, '拼成'], { label: '②', out: [3, 0], move: [[1, '拼成'], 90, 90] }),
      lbl(1000, 465, '=', INK, [2, 0], { size: 90, font: 'num', out: [3, 0] }),
      lbl(1100, 465, '?', RED, [2, '几块'], { size: 110, font: 'num', out: [3, 0] }),
      lbl(1180, 465, '个', INK, [2, '几块'], { size: 60, out: [3, 0] }),
      shape([[0, 0], [1.414, 0], [1.414, 1.414], [0, 1.414]], 1240, 398, WS, CP, [2, '六号'], { label: '⑥', out: [3, 0] }),
      { t: 'tape', x: 960, y: 560, s: '快去练习纸上试试吧！', size: 60, at: [3, '练习纸'] }
    ])
  })

  /* 过场：2 认识 3 地图 4 5 6 比大小 | 7 8 数三角 | 9 10 11 12 拼长方形 | 13 挑战 */
  S.splice(13, 0, mapScene(M, 3, '三样都学会了！来个挑战！'))
  S.splice(9, 0, mapScene(M, 2, '数^三角学会了！最后，来拼长方形！'))
  S.splice(7, 0, mapScene(M, 1, '比大小学会了！再来数^一数^三角形！'))

  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 线与图形 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 270, s: '剪拼和七巧板', size: 120, at: 0 },
      { t: 'txt', x: 960, y: 410, s: '小三角形当尺子，谁大谁小量一量', size: 56, color: RED, font: 'kl', at: 0 }
    ].concat(tan(300, 490, 95, function () { return {} })).concat([
      shape(REST, 900, 540, 95, CB, 0), shape(TRI, 860, 540, 95, CO1, 0),
      { t: 'txt', x: 1230, y: 900, s: '比大小 · 数三角 · 拼长方形', size: 50, color: GREEN, font: 'kl', at: 0 }
    ])
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
