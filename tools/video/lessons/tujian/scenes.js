/* 图形的加减 · 讲解视频分镜 v1（2026-12-08，method 两招；对照学而思 1 级第 20 讲好方法 2、4）
 * 开场直接进题。
 * 引入：九宫格的一行 正方形 − → 半个正方形：图形也能做加减。
 * 第一招 看符号：△ − 半个△ / □ + 两个□ / ○ − ? → 半个○。你来试：◇ + / 梯形 − / □ + ? → 两个□。
 * 第二招 补回去（冲突：没有九宫格，只有一道减法）：3×3 − 竖两格 = ?，先数 9 − 2 = 7，划掉格数不对的，
 *   再把剪掉的那块补回去。你来试：2×4 − 横两格 = ?。
 * 挑战：九宫格「?」在第一列（○ + 两个○ / △ − 半个△ / ? − 半个□）→ 第一招，倒过来想，整个□。
 * 拓展：3×3 剪掉 1 格，剩下的形状有几种（讲解页 think：3 种）。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420', PAPER = '#fffaf0'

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

  /* ---------- 九宫格里的图形：整个 w / 一半 h（左半边）/ 两个 d ---------- */
  function sw(c) { return ' fill="none" stroke="' + (c || INK) + '" stroke-width="2.6" stroke-linejoin="round"' }
  var GW = {
    sq: function (c) { return '<rect x="8" y="8" width="24" height="24"' + sw(c) + '/>' },
    ci: function (c) { return '<circle cx="20" cy="20" r="13"' + sw(c) + '/>' },
    tr: function (c) { return '<path d="M20 7L33 32H7Z"' + sw(c) + '/>' },
    di: function (c) { return '<path d="M20 5L32 20L20 35L8 20Z"' + sw(c) + '/>' },
    tp: function (c) { return '<path d="M14 9H26L34 31H6Z"' + sw(c) + '/>' }
  }
  var GH = {
    sq: function (c) { return '<rect x="8" y="8" width="12" height="24"' + sw(c) + '/>' },
    ci: function (c) { return '<path d="M20 7A13 13 0 0 0 20 33Z"' + sw(c) + '/>' },
    tr: function (c) { return '<path d="M20 7V32H7Z"' + sw(c) + '/>' },
    di: function (c) { return '<path d="M20 5V35L8 20Z"' + sw(c) + '/>' },
    tp: function (c) { return '<path d="M14 9H20V31H6Z"' + sw(c) + '/>' }
  }
  function gl(g, f, c) {
    if (f === 'w') return GW[g](c)
    if (f === 'h') return GH[g](c)
    return '<g transform="translate(0 10) scale(0.5)">' + GW[g](c) + '</g><g transform="translate(20 10) scale(0.5)">' + GW[g](c) + '</g>'
  }
  function glSVG(g, f, size, c, bg) {
    return '<svg viewBox="0 0 40 40" width="' + size + '" height="' + size + '">' + (bg ? '<rect x="2" y="2" width="36" height="36" fill="' + PAPER + '"/>' : '') + gl(g, f, c) + '</svg>'
  }
  var C = 150
  function cellXY(gx, gy, r, c) { return [gx - C + c * C, gy - C + r * C] }
  /* rows: [[形状, '+'|'-'], …]；blank [r, c]（slot id） */
  function fgrid(rows, gx, gy, at, o) {
    o = o || {}
    var n = rows.length, H = n * C
    var e = [svg(gx, gy - C + (n * C) / 2 - C / 2 + C / 2 * 0, 3 * C + 8, H + 8, '<svg viewBox="0 0 ' + (3 * C + 8) + ' ' + (H + 8) + '" width="' + (3 * C + 8) + '" height="' + (H + 8) + '">' +
      '<rect x="4" y="4" width="' + 3 * C + '" height="' + H + '" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="5"/>' +
      '<path d="M' + (4 + C) + ' 4V' + (4 + H) + 'M' + (4 + 2 * C) + ' 4V' + (4 + H) + (n > 1 ? 'M4 ' + (4 + C) + 'H' + (4 + 3 * C) : '') + (n > 2 ? 'M4 ' + (4 + 2 * C) + 'H' + (4 + 3 * C) : '') + '" stroke="' + INK + '" stroke-width="3"/></svg>', at, { out: o.out })]
    /* 框的中心要对准 n 行的中心 */
    e[0].y = gy - C + (n - 1) * C / 2
    rows.forEach(function (row, r) {
      for (var c = 0; c < 3; c++) {
        var p = cellXY(gx, gy, r, c)
        var g = o.glows && o.glows[r] ? o.glows[r] : undefined
        if (o.blank && o.blank[0] === r && o.blank[1] === c) { e.push({ t: 'slot', id: o.slot, x: p[0], y: p[1], size: 120, at: at, out: o.out }); continue }
        if (c === 1) { e.push(lbl(p[0], p[1] + 4, row[1] === '+' ? '+' : '−', row[1] === '+' ? BLUE : RED, at, { size: 84, font: 'num', out: o.out, glow: g })); continue }
        var f = c === 0 ? 'w' : row[1] === '+' ? 'd' : 'h'
        e.push(svg(p[0], p[1], 130, 130, glSVG(row[0], f, 130), at, { out: o.out, glow: g }))
      }
    })
    return e
  }
  function fput(g, f, gx, gy, r, c, at) {
    var p = cellXY(gx, gy, r, c)
    return svg(p[0], p[1], 130, 130, glSVG(g, f, 130, RED, true), at, { anim: 'pop' })
  }
  /* 选项：2 行 2 列，左上角在 (x0, y0) */
  function fopts(list, x0, y0, at, o) {
    o = o || {}
    var e = []
    list.forEach(function (it, i) {
      var x = x0 + (i % 2) * 200, y = y0 + Math.floor(i / 2) * 220
      e.push(svg(x, y, 160, 160, '<svg viewBox="0 0 160 160" width="160" height="160"><rect x="3" y="3" width="154" height="154" rx="12" fill="' + PAPER + '" stroke="' + GREY + '" stroke-width="3"/></svg>', at, { out: o.out, glow: o.right === i ? o.glowAt : undefined }))
      e.push(svg(x, y, 136, 136, glSVG(it[0], it[1], 136), at, { out: o.out }))
      e.push(lbl(x, y + 108, '①②③④'[i], GREY, at, { size: 36, font: 'num', out: o.out }))
    })
    return e
  }

  /* ---------- 方格图形 ---------- */
  function bb(cells) {
    var h = 0, w = 0
    cells.forEach(function (p) { h = Math.max(h, p[0] + 1); w = Math.max(w, p[1] + 1) })
    return { h: h, w: w }
  }
  function polyHTML(cells, S, color, fillc) {
    var set = {}
    cells.forEach(function (p) { set[p[0] + ',' + p[1]] = 1 })
    var b = bb(cells), W = b.w * S + 8, H = b.h * S + 8, s = []
    cells.forEach(function (p) {
      s.push('<rect x="' + (4 + p[1] * S) + '" y="' + (4 + p[0] * S) + '" width="' + S + '" height="' + S + '" fill="' + (fillc || PAPER) + '" stroke="' + GREY + '" stroke-width="2"/>')
    })
    var d = ''
    cells.forEach(function (p) {
      var X = 4 + p[1] * S, Y = 4 + p[0] * S
      if (!set[(p[0] - 1) + ',' + p[1]]) d += 'M' + X + ' ' + Y + 'h' + S
      if (!set[(p[0] + 1) + ',' + p[1]]) d += 'M' + X + ' ' + (Y + S) + 'h' + S
      if (!set[p[0] + ',' + (p[1] - 1)]) d += 'M' + X + ' ' + Y + 'v' + S
      if (!set[p[0] + ',' + (p[1] + 1)]) d += 'M' + (X + S) + ' ' + Y + 'v' + S
    })
    s.push('<path d="' + d + '" stroke="' + (color || INK) + '" stroke-width="7" stroke-linecap="square" fill="none"/>')
    return { html: '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '">' + s.join('') + '</svg>', w: W, h: H }
  }
  /* 方格图形，中心 (cx, cy) */
  function poly(cells, cx, cy, S, at, o) {
    o = o || {}
    var p = polyHTML(cells, S, o.color, o.fill)
    return svg(cx, cy, p.w, p.h, p.html, at, o)
  }
  /* 方格图形里第 (r, c) 格的中心（图形中心在 cx, cy） */
  function cellAt(cells, cx, cy, S, r, c) {
    var b = bb(cells)
    return [cx - (b.w * S) / 2 + c * S + S / 2, cy - (b.h * S) / 2 + r * S + S / 2]
  }
  function eqRow(A, B, y, S, at, o) {
    o = o || {}
    var xs = o.xs || [460, 680, 800, 940, 1100]
    return [
      poly(A, xs[0], y, S, at),
      lbl(xs[1], y, '−', INK, at, { size: 90, font: 'num' }),
      poly(B, xs[2], y, S, at, { id: o.bid }),
      lbl(xs[3], y, '=', INK, at, { size: 90, font: 'num' }),
      { t: 'slot', id: o.slot, x: xs[4], y: y, size: 170, at: at, out: o.slotOut }
    ]
  }
  function pOpts(list, xs, y, S, at, o) {
    o = o || {}
    var e = []
    list.forEach(function (cells, i) {
      e.push(poly(cells, xs[i], y, S, at, { glow: o.right === i ? o.glowAt : undefined, out: o.out }))
      e.push(lbl(xs[i], y + (o.ly || 140), '①②③④'[i], GREY, at, { size: 40, font: 'num', out: o.out }))
    })
    return e
  }
  function rect(h, w) { var a = []; for (var r = 0; r < h; r++) for (var c = 0; c < w; c++) a.push([r, c]); return a }
  function minus(cells, cut) {
    return cells.filter(function (p) { return !cut.some(function (q) { return q[0] === p[0] && q[1] === p[1] }) })
  }

  var S = []

  /* ---------- 0 开场 ---------- */
  S.push({
    tag: null,
    beats: [
      { sub: '小朋友，你好！', say: '小朋友，你好！', pitch: '+5Hz' },
      { sub: '今天，我们来学图形的加减！', say: '今天，我们来学，图形的加减！' }
    ],
    els: [
      { t: 'txt', x: 960, y: 220, s: '奥数 · 线与图形', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 350, s: '图形的加减', size: 120, at: [0, 0.2] }
    ].concat(fgrid([['sq', '-']], 960, 680, [1, '图形']))
  })

  /* ---------- 1 引入 ---------- */
  S.push({
    tag: '先想一想',
    beats: [
      { sub: '三减二等于一，数能做加减法。', say: '三减二，等于一，数能做加减法。', tts: '三减二，等于一，树能做加减法。' },
      { sub: '图形也能！正方形碰上减号，变成了这样。', say: '图形也能！正方形碰上一个减号，变成了这样。' },
      { sub: '减号让它少了多少？少了一半！', say: '减号让它少了多少？少了一半！', pitch: '+5Hz', pause: 0.6 }
    ],
    els: [
      lbl(960, 230, '3 − 2 = 1', INK, [0, '三减二'], { size: 90, font: 'num' })
    ].concat(fgrid([['sq', '-']], 960, 560, [1, '图形也能'])).concat([
            lbl(1360, 560, '少了一半', RED, [2, '一半'], { size: 52 })
    ])
  })

  /* ---------- 2 知识地图 ---------- */
  var MX = [600, 1320], CO = [BLUE, ORANGE]
  var SIT = ['九宫格里有加号、减号', '方格图形剪掉一块']
  var MV = ['① 看符号', '② 补回去']
  var MA = [[0, '九宫格'], [0, '方格图形']]
  var MB = [[1, '看符号'], [1, '补回去']]
  function mapEls(at, lit) {
    var e = [node(960, 210, 440, '图形的加减', INK, at, { size: 46 })]
    MX.forEach(function (x, k) { e.push({ t: 'seg', x1: 960, y1: 254, x2: x, y2: 360, color: GREY, sw: 5, at: lit ? at : MA[k] }) })
    MX.forEach(function (x, k) { e.push(node(x, 405, 560, SIT[k], CO[k], lit ? at : MA[k], { size: 38 })) })
    MX.forEach(function (x, k) { e.push({ t: 'varrow', x: x, y1: 452, y2: 540, color: GREY, at: lit ? at : MB[k] }) })
    MX.forEach(function (x, k) { e.push(node(x, 595, 440, MV[k], CO[k], lit ? at : MB[k], { size: 44 })) })
    return e
  }
  S.push({
    tag: '今天学什么',
    beats: [
      { sub: '九宫格里有加号、减号？还是方格图形剪掉一块？', say: '九宫格里有加号、减号？还是方格图形剪掉一块？' },
      { sub: '两招：看符号、补回去！', say: '两招：看符号、补回去！' }
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 第一招：看符号 ---------- */
  var R3 = [['tr', '-'], ['sq', '+'], ['ci', '-']]
  var GX3 = 620, GY3 = 400
  S.push({
    tag: '第一招 | 看符号',
    beats: [
      { sub: '第一招：看符号。每行中间有个符号。', say: '第一招：看符号。九宫格每一行，中间都有个符号。' },
      { sub: '第一行：三角形，减号，只剩半个三角形。', say: '第一行：三角形，碰上减号，只剩半个三角形。' },
      { sub: '第二行：正方形，加号，变成两个正方形。', say: '第二行：正方形，碰上加号，变成了两个正方形。', tts: '第二航：正方形，碰上加号，变成了两个正方形。' },
      { sub: '减号剩一半，加号变两个！', say: '减号剩一半，加号变两个！', pitch: '+5Hz' },
      { sub: '第三行：圆，减号，就是半个圆：选 **③**！', say: '第三行：圆，碰上减号，就是半个圆：选三号！', pause: 1 }
    ],
    els: fgrid(R3, GX3, GY3, 0, { blank: [2, 2], slot: 'q3', glows: [[1, '第一行'], [2, '第二行'], [4, '第三行']] }).concat([
      { t: 'note', x: 1460, y: 160, s: '− 剩一半　+ 变两个', color: RED, at: [3, '减号剩一半'] }
    ]).concat(fopts([['ci', 'w'], ['ci', 'd'], ['ci', 'h'], ['tr', 'h']], 1260, 330, [4, '第三行'], { right: 2, glowAt: [4, '三号'] })).concat([
      fput('ci', 'h', GX3, GY3, 2, 2, [4, '半个圆'])
    ])
  })

  /* ---------- 4 第一招 · 你来试 ---------- */
  var R4 = [['di', '+'], ['tp', '-'], ['sq', '+']]
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      { sub: '你来试：问号处是哪一个？', say: '你来试：问号处，是哪一个？想一想。', rate: '-6%', pause: 5 },
      { sub: '第三行是加号，变成两个正方形：选 **②**！', say: '第三行是加号，变成两个正方形：选二号！', pause: 1 }
    ],
    els: fgrid(R4, 620, 400, [0, 0.2], { blank: [2, 2], slot: 'q4' }).concat(fopts([['sq', 'h'], ['sq', 'd'], ['sq', 'w'], ['di', 'd']], 1260, 330, [0, 0.4], { right: 1, glowAt: [1, '二号'] })).concat([
      { t: 'think', x: 1460, y: 810, at: [0, '想一想', 0.5], from: 5, pulse: 'q4', out: [1, 0] },
      fput('sq', 'd', 620, 400, 2, 2, [1, '两个正方形'])
    ])
  })

  /* ---------- 5 第二招：补回去 ---------- */
  var A5 = rect(3, 3), B5 = [[0, 0], [1, 0]]
  var R5 = minus(A5, [[0, 0], [1, 0]]).map(function (p) { return [p[0], p[1]] })
  var W5a = minus(A5, [[0, 0], [2, 2]])            /* 7 格，两个缺口分开：补不上 */
  var W5b = minus(A5, [[0, 0]])                     /* 8 格 */
  var W5c = rect(2, 3)                              /* 6 格 */
  var O5 = [W5b, R5, W5a, W5c], X5 = [400, 760, 1120, 1480], Y5 = 640, S5 = 52
  var EQ5 = eqRow(A5, B5, 270, 62, 0, { slot: 'q5' })
  /* 剪掉的那块补到 ② 上：从「−」后面滑过去 */
  var gap = cellAt(R5.concat([[0, 0]]), X5[1], Y5, S5, 0.5, 0)
  /* R5 的外框和 A5 一样是 3×3，缺口在左上两格：中心 */
  var gx = X5[1] - 1.5 * S5 + S5 / 2, gy = Y5 - 1.5 * S5 + S5
  S.push({
    tag: '第二招 | 补回去',
    beats: [
      { sub: '这道题没有九宫格，只有一道图形减法！', say: '这道题，没有九宫格，只有一道图形减法！', pitch: '+5Hz' },
      { sub: '正方形剪掉两格，剩下的是哪一个？', say: '正方形剪掉后面这两格，剩下的是哪一个？' },
      { sub: '第二招：补回去。先数格子：九格剪掉两格，剩七格。', say: '第二招：补回去。先数格子：九格，剪掉两格，剩下七格。' },
      { sub: '①是八格，④是六格，格数不对，划掉！', say: '一号是八格，四号是六格，格数不对，划掉！' },
      { sub: '②和③都是七格，把剪掉的那块补上去试试。', say: '二号和三号都是七格，把剪掉的那块，补上去试试。' },
      { sub: '③的两个缺口分开了，一块补不上。', say: '三号的两个缺口，分开了，一块补不上。' },
      { sub: '补到②上，正好拼回正方形：选 **②**！', say: '补到二号上，正好拼回正方形：选二号！', pause: 1 }
    ],
    els: EQ5.concat(pOpts(O5, X5, Y5, S5, [1, '哪一个'], { right: 1, glowAt: [6, '选二号'], ly: 120 })).concat([
      lbl(1500, 200, '9 − 2 = 7', RED, [2, '剩下七格'], { size: 60, font: 'num' }),
      cross(X5[0], Y5, [3, '划掉'], { size: 120 }), cross(X5[3], Y5, [3, '划掉'], { size: 120 }),
      { t: 'ring', x: X5[2] - S5, y: Y5 - S5, r: 34, color: RED, at: [5, '缺口'] },
      { t: 'ring', x: X5[2] + S5, y: Y5 + S5, r: 34, color: RED, at: [5, '缺口'] },
      cross(X5[2], Y5, [5, '补不上'], { size: 120 }),
      poly(B5, gx, gy, S5, [4, '补上去'], { color: RED, fill: '#ffd9d4', move: [[6, '补到'], 800 - gx, 270 - gy] }),
      { t: 'check', x: X5[1] + 110, y: Y5 - 40, at: [6, '正好'] }
    ])
  })

  /* ---------- 6 第二招 · 你来试 ---------- */
  var A6 = rect(2, 4), B6 = [[0, 0], [0, 1]]
  var R6 = [[0, 0], [0, 1], [1, 0], [1, 1], [1, 2], [1, 3]]
  var O6 = [minus(A6, [[0, 3]]), R6, minus(A6, [[0, 3], [1, 2]]), minus(A6, [[0, 3], [1, 3], [0, 2]])]
  var X6 = [400, 760, 1120, 1480], Y6 = 560
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      { sub: '你来试：剩下的是哪一个？', say: '你来试：剩下的，是哪一个？想一想。', rate: '-6%', pause: 5 },
      { sub: '八格剪掉两格剩六格，①④不对；③补不上：选 **②**！', say: '八格剪掉两格，剩六格，一号、四号格数不对；三号补不上：选二号！', pause: 1 }
    ],
    els: eqRow(A6, B6, 260, 62, [0, 0.2], { slot: 'q6', xs: [440, 690, 820, 960, 1120] }).concat(pOpts(O6, X6, Y6, 50, [0, 0.4], { right: 1, glowAt: [1, '选二号'], ly: 100 })).concat([
      { t: 'think', x: 960, y: 790, at: [0, '想一想', 0.5], from: 5, pulse: 'q6', out: [1, 0] }
    ])
  })

  /* ---------- 7 挑战：? 在第一列 ---------- */
  var R7 = [['ci', '+'], ['tr', '-'], ['sq', '-']]
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      { sub: '挑战：这次问号在最前面！', say: '挑战：这次，问号在最前面！', rate: '-6%' },
      { sub: '用哪一招？想一想。', say: '用哪一招？想一想。', pause: 5 },
      { sub: '九宫格里有加号减号，用第一招看符号。', say: '九宫格里有加号、减号，用第一招：看符号。' },
      { sub: '减号剩一半，原来就是整个正方形：选 **④**！', say: '减号剩一半，剩下的是半个正方形，原来就是一整个正方形：选四号！', pause: 1 }
    ],
    els: fgrid(R7, 620, 400, 0, { blank: [2, 0], slot: 'q7' }).concat(fopts([['sq', 'h'], ['sq', 'd'], ['tr', 'w'], ['sq', 'w']], 1260, 330, 0, { right: 3, glowAt: [3, '选四号'] })).concat([
      { t: 'think', x: 1460, y: 810, at: [1, '想一想', 0.5], from: 5, pulse: 'q7', out: [2, 0] },
      fput('sq', 'w', 620, 400, 2, 0, [3, '整个正方形'])
    ])
  })

  /* ---------- 8 口诀 ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      { sub: '记住这句口诀：', say: '记住这句口诀：' },
      { sub: '加号变两个，减号剩一半；', say: '加号变两个，减号剩一半；', rate: '-15%' },
      { sub: '图形相减先数格，补回原样就是它。', say: '图形相减先数格，补回原样就是它。', rate: '-15%' }
    ],
    els: [
      { t: 'paper', x: 960, y: 470, w: 1500, h: 420, at: 0 },
      { t: 'chant', x: 960, y: 390, s: '加号变两个，减号剩一半；', color: BLUE, size: 60, at: 1 },
      { t: 'chant', x: 960, y: 560, s: '图形相减先数格，补回原样就是它。', color: RED, size: 60, at: 2 }
    ]
  })

  /* ---------- 9 结尾 + 拓展 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      { sub: '两招：看符号、补回去。', say: '今天学会了两招：看符号、补回去。' },
      { sub: '想一想：正方形剪掉一格，剩下的形状有几种？', say: '想一想：三行三列的正方形，剪掉一格，剩下的形状，有几种不一样的？', rate: '-6%', pause: 1 },
      { sub: '快去练习纸上试试吧！', say: '快去练习纸上，试试吧！' }
    ],
    els: mapEls(0, true).map(function (e) { e.out = [1, 0]; return e }).concat([
      poly(rect(3, 3), 820, 420, 90, [1, '想一想'], { out: [2, 0] }),
      { t: 'slot', x: 1200, y: 420, size: 150, at: [1, '几种'], out: [2, 0] },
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
    return { tag: '图形的加减 | 学到哪了', beats: [{ sub: say, say: say, pitch: '+5Hz', pause: 0.3 }], els: e }
  }
  S.splice(7, 0, mapScene(2))
  S.splice(5, 0, mapScene(1))

  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 线与图形 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 280, s: '图形的加减', size: 120, at: 0 },
      { t: 'txt', x: 960, y: 430, s: '加号变两个，减号剩一半', size: 58, color: RED, font: 'kl', at: 0 }
    ].concat(fgrid([['tr', '-'], ['sq', '+']], 560, 700, 0)).concat(eqRow(A5, B5, 700, 50, 0, { xs: [1120, 1270, 1370, 1470, 1610] })).concat([
      { t: 'txt', x: 960, y: 960, s: '看符号 · 补回去', size: 50, color: GREEN, font: 'kl', at: 0 }
    ])
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
