/* 图形的拼和分 · 讲解视频分镜 v1（2026-12-08，method 两招；对照学而思 1 级第 20 讲好方法 5、练习 8、9、11、13、14）
 * 开场直接进题。
 * 引入：长方形沿斜线剪成两个三角形，挪一块拼成平行四边形 —— 剪开再拼，一共多大不变。
 * 第一招 拼一拼：三组，哪组能拼成正方形（先数格子 9 格，③ 只有 8 格；② 长条放一边剩 2×3，另一块不是；① 大块放角上，另一块翻过来正好）。
 *   你来试：① 3 + 5 = 8 格；② 拐弯 4 格 + 5 格 ✓；③ 十字放中间，四个角补不上。
 * 第二招 分一分（反过来：一个分成一样的几块）：8 格分 2 块，每块 4 格，从最上面那格圈起 → 两个拐弯的。
 *   你来试：楼梯 6 格分 2 块，每块 3 格 → 拐弯的 3 格。
 * 挑战：2×4 两颗星，每块一颗 → 横着分、两个方块都不行，拐弯的 ✓（第二招）。
 * 拓展：4×4 能分成一样的 3 块吗（讲解页 think：不能）。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420', PAPER = '#fffaf0'
  var LB = 'rgba(63,127,196,0.30)', LO = 'rgba(224,154,43,0.35)'

  function lbl(x, y, s, color, at, o) {
    o = o || {}
    return { t: 'txt', id: o.id, x: x, y: y, s: s, size: o.size || 40, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, overlapOk: true }
  }
  function svg(cx, cy, w, h, html, at, o) {
    o = o || {}
    return { t: 'svg', x: cx, y: cy, w: w, h: h, html: html, at: at, out: o.out, glow: o.glow, anim: o.anim, dim: o.dim, move: o.move, overlapOk: true }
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

  /* ---------- 方格图形 ---------- */
  function bb(cells) {
    var h = 0, w = 0
    cells.forEach(function (p) { h = Math.max(h, p[0] + 1); w = Math.max(w, p[1] + 1) })
    return { h: h, w: w }
  }
  /* box：按 box 的大小画（图形不占满时，左上对齐 box 的左上） */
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
    s.push('<path d="' + d + '" stroke="' + (o.color || INK) + '" stroke-width="7" stroke-linecap="square" fill="none"/>')
    if (o.stars) o.stars.forEach(function (p) {
      s.push('<text x="' + (4 + p[1] * S + S / 2) + '" y="' + (4 + p[0] * S + S * 0.72) + '" font-size="' + S * 0.62 + '" text-anchor="middle" fill="' + ORANGE + '">★</text>')
    })
    return { html: '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '">' + s.join('') + '</svg>', w: W, h: H }
  }
  function poly(cells, cx, cy, S, at, o) {
    o = o || {}
    var p = polyHTML(cells, S, o)
    return svg(cx, cy, p.w, p.h, p.html, at, o)
  }
  /* 大图形 big（中心 cx, cy）里的一块 part 涂色（同一个坐标系） */
  function shade(big, part, cx, cy, S, fill, color, at, o) {
    o = o || {}
    var b = bb(big)
    return poly(part, cx, cy, S, at, { box: b, fill: fill, color: color, out: o.out, move: o.move, anim: o.anim || 'pop' })
  }
  function rect(h, w) { var a = []; for (var r = 0; r < h; r++) for (var c = 0; c < w; c++) a.push([r, c]); return a }
  function shift(cells, dr, dc) { return cells.map(function (p) { return [p[0] + dr, p[1] + dc] }) }

  /* 几组小块：每组一行，左边编号 */
  function groups(list, x0, y0, gapY, S, at, o) {
    o = o || {}
    var e = [], pos = []
    list.forEach(function (g, i) {
      var y = y0 + i * gapY, x = x0 + 70, row = []
      e.push(lbl(x0, y, '①②③④'[i], GREY, at, { size: 56, font: 'num', glow: o.right === i ? o.glowAt : undefined }))
      g.forEach(function (p) {
        var b = bb(p), cx = x + (b.w * S) / 2
        e.push(poly(p, cx, y, S, at, { out: o.out }))
        row.push([cx, y])
        x += b.w * S + 60
      })
      pos.push(row)
    })
    return { els: e, pos: pos }
  }

  var S = []

  /* ---------- 0 开场 ---------- */
  S.push({
    tag: null,
    beats: [
      { sub: '小朋友，你好！', say: '小朋友，你好！', pitch: '+5Hz' },
      { sub: '今天，我们来学图形的拼和分！', say: '今天，我们来学，图形的拼和分！' }
    ],
    els: [
      { t: 'txt', x: 960, y: 220, s: '奥数 · 方格游戏', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 350, s: '图形的拼和分', size: 120, at: [0, 0.2] },
      poly([[0, 0], [1, 0], [2, 0], [2, 1]], 800, 660, 70, [1, '拼']),
      poly([[0, 1], [1, 1], [2, 1], [2, 0]], 1120, 660, 70, [1, '拼']),
      lbl(960, 660, '+', INK, [1, '拼'], { size: 80, font: 'num' })
    ]
  })

  /* ---------- 1 引入：长方形剪拼成平行四边形 ---------- */
  var RW = 360, RH = 240, RX = 1080, RY = 470
  var triStyle = ' stroke="' + INK + '" stroke-width="6" stroke-linejoin="round"'
  S.push({
    tag: '先想一想',
    beats: [
      { sub: '一个长方形，沿着斜线剪开，', say: '一个长方形，沿着斜线剪开，' },
      { sub: '变成了两个三角形。', say: '变成了两个三角形。' },
      { sub: '把右上这块挪到左边一拼——平行四边形！', say: '把右上这一块，挪到左边一拼——变成了平行四边形！', pitch: '+5Hz' },
      { sub: '剪开再拼，样子变了，一共多大没变。', say: '剪开再拼，样子变了，可一共有多大，没有变。', pause: 0.6 }
    ],
    els: [
      svg(RX, RY, RW + 8, RH + 8, '<svg viewBox="-4 -4 ' + (RW + 8) + ' ' + (RH + 8) + '" width="' + (RW + 8) + '" height="' + (RH + 8) + '"><rect x="0" y="0" width="' + RW + '" height="' + RH + '" fill="' + PAPER + '"' + triStyle + '/><path d="M0 0L' + RW + ' ' + RH + '" stroke="' + RED + '" stroke-width="5" stroke-dasharray="16 10"/></svg>', [0, '长方形'], { out: [1, 0] }),
      svg(RX, RY, RW + 8, RH + 8, '<svg viewBox="-4 -4 ' + (RW + 8) + ' ' + (RH + 8) + '" width="' + (RW + 8) + '" height="' + (RH + 8) + '"><path d="M0 0L0 ' + RH + 'L' + RW + ' ' + RH + 'Z" fill="#dbe8f6"' + triStyle + '/></svg>', [1, 0]),
      svg(RX - RW, RY, RW + 8, RH + 8, '<svg viewBox="-4 -4 ' + (RW + 8) + ' ' + (RH + 8) + '" width="' + (RW + 8) + '" height="' + (RH + 8) + '"><path d="M0 0L' + RW + ' 0L' + RW + ' ' + RH + 'Z" fill="#fbe3bf"' + triStyle + '/></svg>', [1, 0], { move: [[2, '一拼'], RW, 0] }),
      lbl(RX - RW / 2, RY + RH / 2 + 70, '平行四边形', RED, [2, '平行四边形'], { size: 54 }),
      { t: 'note', x: 1560, y: 200, s: '剪开再拼，一共多大不变', color: RED, at: [3, '没有变'] }
    ]
  })

  /* ---------- 2 知识地图 ---------- */
  var MX = [600, 1320], CO = [BLUE, ORANGE]
  var SIT = ['几块拼成一个', '一个分成一样的几块']
  var MV = ['① 拼一拼', '② 分一分']
  var MA = [[0, '几块'], [0, '一个分成']]
  var MB = [[1, '拼一拼'], [1, '分一分']]
  function mapEls(at, lit) {
    var e = [node(960, 210, 480, '图形的拼和分', INK, at, { size: 46 })]
    MX.forEach(function (x, k) { e.push({ t: 'seg', x1: 960, y1: 254, x2: x, y2: 360, color: GREY, sw: 5, at: lit ? at : MA[k] }) })
    MX.forEach(function (x, k) { e.push(node(x, 405, 560, SIT[k], CO[k], lit ? at : MA[k], { size: 40 })) })
    MX.forEach(function (x, k) { e.push({ t: 'varrow', x: x, y1: 452, y2: 540, color: GREY, at: lit ? at : MB[k] }) })
    MX.forEach(function (x, k) { e.push(node(x, 595, 440, MV[k], CO[k], lit ? at : MB[k], { size: 44 })) })
    return e
  }
  S.push({
    tag: '今天学什么',
    beats: [
      { sub: '几块拼成一个？还是一个分成一样的几块？', say: '几块拼成一个？还是一个，分成一样的几块？' },
      { sub: '两招：拼一拼、分一分！', say: '两招：拼一拼、分一分！' }
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 第一招：拼一拼 ---------- */
  var L4 = [[0, 0], [1, 0], [2, 0], [2, 1]], P5 = [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0]]
  var I3 = [[0, 0], [0, 1], [0, 2]], S6 = [[0, 0], [0, 1], [1, 0], [1, 1], [1, 2], [2, 1]], O4 = [[0, 0], [0, 1], [1, 0], [1, 1]]
  var G3 = groups([[P5, L4], [I3, S6], [L4, O4]], 160, 240, 250, 52, [0, '哪一组'], { right: 0, glowAt: [6, '选一号'] })
  var FX = 1400, FY = 450, FS = 100
  /* 框里的格中心：第 (r, c) 格 */
  function fxy(r, c, h, w) { return [FX - 1.5 * FS + c * FS + (w * FS) / 2, FY - 1.5 * FS + r * FS + (h * FS) / 2] }
  var pP5 = fxy(0, 0, 3, 2), pL4 = fxy(0, 1, 3, 2)
  S.push({
    tag: '第一招 | 拼一拼',
    beats: [
      { sub: '第一招：拼一拼。哪一组的两块，能拼成正方形？', say: '第一招：拼一拼。哪一组的两块，能拼成一个正方形？' },
      { sub: '先数格子：三行三列的正方形，要九格。', say: '先数格子：三行三列的正方形，要九格。' },
      { sub: '③：四格加四格，才八格，划掉！', say: '三号：四格加四格，才八格，不够，划掉！' },
      { sub: '①和②都是九格，再摆一摆。', say: '一号和二号，都是九格，再摆一摆。' },
      { sub: '②：长条放一边，剩下的空和另一块不一样。', say: '二号：长条只能放在一边，剩下的空，是两行三列，可另一块不是这个样子，拼不成。', tts: '二号：常条只能放在一边，剩下的空，是两航三列，可另一块不是这个样子，拼不成。' },
      { sub: '①：大的那块，先放进角上，', say: '一号：大的那块，先放进角上，' },
      { sub: '剩下的空，另一块翻过来正好填满：选 **①**！', say: '剩下的空，另一块翻过来，正好填满：选一号！', pause: 1 }
    ],
    els: G3.els.concat([
      poly(rect(3, 3), FX, FY, FS, [1, '正方形'], { fill: 'rgba(255,255,255,0.4)', color: GREY }),
      lbl(FX, FY + 210, '9 格', RED, [1, '九格'], { size: 56, font: 'num' }),
      cross(G3.pos[2][1][0] + 40, G3.pos[2][0][1], [2, '划掉'], { size: 130 }),
      cross(G3.pos[1][1][0], G3.pos[1][0][1], [4, '拼不成'], { size: 130 }),
      poly(P5, pP5[0], pP5[1], FS, [5, '大的'], { fill: '#dbe8f6', color: BLUE, move: [[5, '放进'], G3.pos[0][0][0] - pP5[0], G3.pos[0][0][1] - pP5[1]] }),
      poly([[0, 1], [1, 1], [2, 1], [2, 0]], pL4[0], pL4[1], FS, [6, '另一块'], { fill: '#fbe3bf', color: ORANGE, move: [[6, '翻过来'], G3.pos[0][1][0] - pL4[0], G3.pos[0][1][1] - pL4[1]] }),
      { t: 'check', x: FX + 200, y: FY - 160, at: [6, '填满'] }
    ])
  })

  /* ---------- 4 第一招 · 你来试 ---------- */
  var L4b = [[0, 0], [0, 1], [0, 2], [1, 0]], R5 = [[0, 1], [0, 2], [1, 0], [1, 1], [1, 2]], X5 = [[0, 1], [1, 0], [1, 1], [1, 2], [2, 1]]
  var G4 = groups([[I3, P5], [L4b, R5], [L4b, X5]], 160, 240, 230, 52, [0, 0.3], { right: 1, glowAt: [1, '选二号'] })
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      { sub: '你来试：哪一组能拼成正方形？', say: '你来试：哪一组的两块，能拼成正方形？想一想。', rate: '-6%', pause: 5 },
      { sub: '①只有八格；③四个角补不上：选 **②**！', say: '一号只有八格；三号的十字占了正中间，四个角补不上：选二号！', pause: 1 }
    ],
    els: G4.els.concat([
      { t: 'think', x: 1400, y: 720, at: [0, '想一想', 0.5], from: 5, out: [1, 0] },
      shade(rect(3, 3), L4b, FX, FY - 40, FS, '#dbe8f6', BLUE, [1, '选二号']),
      shade(rect(3, 3), shift(R5, 1, 0), FX, FY - 40, FS, '#fbe3bf', ORANGE, [1, '选二号'])
    ])
  })

  /* ---------- 5 第二招：分一分 ---------- */
  var M2 = [[0, 0], [1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [2, 2], [2, 1]]
  var PA = [[0, 0], [1, 0], [2, 0], [2, 1]], PB = [[3, 0], [3, 1], [3, 2], [2, 2]]
  var MX5 = 760, MY5 = 470, MS = 95
  S.push({
    tag: '第二招 | 分一分',
    beats: [
      { sub: '反过来！一个图形，分成一样的两块，怎么分？', say: '反过来！一个图形，要分成形状、大小都一样的两块，怎么分？', pitch: '+5Hz' },
      { sub: '第二招：分一分。先数，一共八格。', say: '第二招：分一分。先数格子，一共八格。' },
      { sub: '分两块，四加四等于八，每块四格。', say: '分成两块，四加四等于八，每块四格。' },
      { sub: '从角上开始圈：最上面这格，只能连下面。', say: '从角上开始圈：最上面这一格，只能和下面的连在一起。' },
      { sub: '往下圈满四格。', say: '往下圈，圈满四格。' },
      { sub: '剩下四格，转一转，形状一样：分好了！', say: '剩下的四格，转一转，正好是一样的形状：分好了！', pause: 1 }
    ],
    els: [
      poly(M2, MX5, MY5, MS, 0),
      lbl(1380, 300, '8 格', INK, [1, '八格'], { size: 60, font: 'num' }),
      lbl(1380, 400, '4 + 4 = 8', RED, [2, '四加四'], { size: 60, font: 'num' }),
      { t: 'note', x: 1440, y: 520, s: '每块 4 格', color: RED, at: [2, '每块四格'] },
      { t: 'ring', x: MX5 - 1.5 * MS + MS / 2 - 0 * MS - MS * 0, y: MY5 - 2 * MS + MS / 2, r: 56, color: RED, at: [3, '最上面'], out: [4, 0] },
      shade(M2, PA, MX5, MY5, MS, LB, BLUE, [4, '圈满']),
      shade(M2, PB, MX5, MY5, MS, LO, ORANGE, [5, '剩下']),
      { t: 'check', x: MX5 + 250, y: MY5 - 160, at: [5, '分好了'] }
    ]
  })

  /* ---------- 6 第二招 · 你来试 ---------- */
  var ST = [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [2, 3]]
  var L3 = [[0, 0], [1, 0], [1, 1]]
  var SX = 560, SY = 400, SS = 85
  var OX = [1280, 1480, 1700], OY = 380
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      { sub: '你来试：分成一样的两块，每块是哪个形状？', say: '你来试：分成一样的两块，每块是哪个形状？想一想。', rate: '-6%', pause: 5 },
      { sub: '每块三格：③划掉，①放不进拐角，选 **②**！', say: '六格分两块，每块三格；三号是四格，划掉；一号直条放不进拐角：选二号！', pause: 1 }
    ],
    els: [
      poly(ST, SX, SY, SS, [0, 0.2]),
      poly(I3, OX[0], OY, 50, [0, 0.4]), poly(L3, OX[1], OY, 50, [0, 0.4]), poly(O4, OX[2], OY, 50, [0, 0.4]),
      lbl(OX[0], OY + 110, '①', GREY, [0, 0.4], { size: 44, font: 'num' }),
      lbl(OX[1], OY + 110, '②', GREY, [0, 0.4], { size: 44, font: 'num', glow: [1, '选二号'] }),
      lbl(OX[2], OY + 110, '③', GREY, [0, 0.4], { size: 44, font: 'num' }),
      { t: 'think', x: 960, y: 790, at: [0, '想一想', 0.5], from: 5, out: [1, 0] },
      cross(OX[2], OY, [1, '划掉'], { size: 110 }),
      shade(ST, [[0, 0], [0, 1], [1, 1]], SX, SY, SS, LB, BLUE, [1, '选二号']),
      shade(ST, [[1, 2], [2, 2], [2, 3]], SX, SY, SS, LO, ORANGE, [1, '选二号'])
    ]
  })

  /* ---------- 7 挑战：每块一颗星 ---------- */
  var R24 = rect(2, 4), STARS = [[0, 0], [0, 1]]
  var I4 = [[0, 0], [0, 1], [0, 2], [0, 3]], L4c = [[0, 0], [1, 0], [1, 1], [1, 2]], T4 = [[0, 0], [0, 1], [0, 2], [1, 1]]
  var CX = 560, CY = 400, CS = 110
  var QX = [1180, 1380, 1560, 1740], QY = 400
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      { sub: '挑战：分成一样的两块，每块正好一颗星。', say: '挑战：分成一样的两块，每块里正好有一颗星星。', rate: '-6%' },
      { sub: '用哪一招？想一想。', say: '用哪一招？想一想。', pause: 5 },
      { sub: '第二招分一分：每块四格；④怎么摆都分不完。', say: '第二招，分一分：八格分两块，每块四格；四号怎么摆都分不完。' },
      { sub: '横着分，两颗星挤在一块，不行！', say: '横着分，两颗星星挤在一块里，不行！' },
      { sub: '分成两个方块，也挤在一块，不行！', say: '分成两个方块，还是挤在一块，也不行！' },
      { sub: '用拐弯的，每块一颗星：选 **③**！', say: '用拐弯的形状，每块正好一颗星：选三号！', pause: 1 }
    ],
    els: [
      poly(R24, CX, CY, CS, 0, { stars: STARS }),
      poly(I4, QX[0], QY, 36, 0), poly(O4, QX[1], QY, 36, 0), poly(L4c, QX[2], QY, 36, 0), poly(T4, QX[3], QY, 36, 0),
      lbl(QX[0], QY + 100, '①', GREY, 0, { size: 44, font: 'num' }),
      lbl(QX[1], QY + 100, '②', GREY, 0, { size: 44, font: 'num' }),
      lbl(QX[2], QY + 100, '③', GREY, 0, { size: 44, font: 'num', glow: [5, '选三号'] }),
      lbl(QX[3], QY + 100, '④', GREY, 0, { size: 44, font: 'num' }),
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, out: [2, 0] },
      shade(R24, [[0, 0], [0, 1], [0, 2], [0, 3]], CX, CY, CS, 'rgba(217,68,58,0.22)', RED, [3, '横着'], { out: [4, 0] }),
      cross(QX[3], QY, [2, '分不完'], { size: 100 }),
      cross(QX[0], QY, [3, '不行'], { size: 100 }),
      shade(R24, [[0, 0], [0, 1], [1, 0], [1, 1]], CX, CY, CS, 'rgba(217,68,58,0.22)', RED, [4, '方块'], { out: [5, 0] }),
      cross(QX[1], QY, [4, '也不行'], { size: 100 }),
      shade(R24, [[0, 0], [1, 0], [1, 1], [1, 2]], CX, CY, CS, LB, BLUE, [5, '拐弯']),
      shade(R24, [[0, 1], [0, 2], [0, 3], [1, 3]], CX, CY, CS, LO, ORANGE, [5, '拐弯'])
    ]
  })

  /* ---------- 8 口诀 ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      { sub: '记住这句口诀：', say: '记住这句口诀：' },
      { sub: '拼图先数格，格对再摆摆；', say: '拼图先数格，格对再摆摆；', rate: '-15%' },
      { sub: '平分先算每块几格，从角上开始圈。', say: '平分先算每块几格，从角上开始圈。', rate: '-15%' }
    ],
    els: [
      { t: 'paper', x: 960, y: 470, w: 1500, h: 420, at: 0 },
      { t: 'chant', x: 960, y: 390, s: '拼图先数格，格对再摆摆；', color: BLUE, size: 60, at: 1 },
      { t: 'chant', x: 960, y: 560, s: '平分先算每块几格，从角上开始圈。', color: RED, size: 60, at: 2 }
    ]
  })

  /* ---------- 9 结尾 + 拓展 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      { sub: '两招：拼一拼、分一分。', say: '今天学会了两招：拼一拼、分一分。' },
      { sub: '想一想：这个正方形，能分成一样的 3 块吗？', say: '想一想：四行四列的正方形，能分成形状、大小都一样的三块吗？', rate: '-6%', pause: 1 },
      { sub: '快去练习纸上试试吧！', say: '快去练习纸上，试试吧！' }
    ],
    els: mapEls(0, true).map(function (e) { e.out = [1, 0]; return e }).concat([
      poly(rect(4, 4), 820, 420, 70, [1, '想一想'], { out: [2, 0] }),
      { t: 'slot', x: 1200, y: 420, size: 150, at: [1, '三块'], out: [2, 0] },
      { t: 'tape', x: 960, y: 700, s: '去练习纸上试试吧！', size: 54, at: [2, '练习纸'] }
    ])
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    var sits = e.slice(3, 5), moves = e.slice(7, 9)
    moves.forEach(function (m, k) {
      if (k === n - 1) m.glow = [0, 0.5]
      if (k >= n) { m.dim = 0; sits[k].dim = 0 }
    })
    for (var k = 0; k < n; k++) e.push({ t: 'check', x: MX[k] + 250, y: 590, at: k === n - 1 ? [0, 0.5] : 0, sfx: k === n - 1 ? undefined : false })
    var say = ['第一招学会了！还有一招。', '两招都学会了！来个挑战！'][n - 1]
    return { tag: '图形的拼和分 | 学到哪了', beats: [{ sub: say, say: say, pitch: '+5Hz', pause: 0.3 }], els: e }
  }
  S.splice(7, 0, mapScene(2))
  S.splice(5, 0, mapScene(1))

  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 方格游戏 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 280, s: '图形的拼和分', size: 120, at: 0 },
      { t: 'txt', x: 960, y: 430, s: '先数格子，再摆一摆、圈一圈', size: 58, color: RED, font: 'kl', at: 0 },
      poly(P5, 520, 700, 70, 0), poly([[0, 1], [1, 1], [2, 1], [2, 0]], 760, 700, 70, 0),
      poly(M2, 1300, 700, 65, 0),
      shade(M2, PA, 1300, 700, 65, LB, BLUE, 0), shade(M2, PB, 1300, 700, 65, LO, ORANGE, 0),
      { t: 'txt', x: 960, y: 960, s: '拼一拼 · 分一分', size: 50, color: GREEN, font: 'kl', at: 0 }
    ]
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
