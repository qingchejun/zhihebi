/* 图形找规律（补充）· 讲解视频分镜 v1（2026-12-07，method 三招；对照学而思 1 级第 13 讲好方法 3～6）
 * 开场直接进题。
 * 引入：箭头 ↑ → ↓ ？—— 不是几个一组重复，是在转。
 * 第一招 转一转：涂黑一格 左上→右上→右下→？（顺时针）→ 左下。你来试：尖头 ∧ < ∨ ？（逆时针）→ >。
 * 第二招 缺谁填谁（冲突：九宫格里没有图在转）：○△□ / △□○ / □○？ → △。你来试 ●×◇ / ×◇● / ◇？× → ●。
 * 第三招 叠一叠（冲突：每行三个都不一样）：横+竖=十字；斜+圆；斜+横=？。你来试 圆+横 / 竖+斜 / 斜/+圆 → ？。
 * 挑战：方框里的黑点 左上→右上→右下→？ → 第一招，左下。
 * 拓展：○●●○○○●●●● 接下来 3 颗（讲解页 think）。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'

  function lbl(x, y, s, color, at, o) {
    o = o || {}
    return { t: 'txt', id: o.id, x: x, y: y, s: s, size: o.size || 40, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, overlapOk: true }
  }
  function fill(id, at, val) { return { t: 'fill', id: id, at: at, val: val } }
  function svg(cx, cy, w, h, html, at, o) {
    o = o || {}
    return { t: 'svg', x: cx, y: cy, w: w, h: h, html: html, at: at, out: o.out, glow: o.glow, anim: o.anim, dim: o.dim, move: o.move, overlapOk: true }
  }
  function node(cx, cy, w, text, color, at, o) {
    o = o || {}
    var fs = o.size || 42, h = fs + 34
    var html = '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="14" fill="#fffaf0" stroke="' + color + '" stroke-width="4"/>' +
      '<text x="' + w / 2 + '" y="' + (h / 2 + fs * 0.36) + '" font-family="KL" font-size="' + fs + '" text-anchor="middle" fill="' + INK + '">' + text + '</text>'
    var e = svg(cx, cy, w, h, html, at, { out: o.out, glow: o.glow, anim: 'pop', dim: o.dim })
    e.overlapOk = false
    return e
  }
  function cross(x, y, at, o) {
    return svg(x, y, 80, 80, '<path d="M8 8L72 72M72 8L8 72" stroke="' + RED + '" stroke-width="10" stroke-linecap="round"/>', at, { anim: 'pop', out: (o || {}).out })
  }

  /* 单个图形（40×40）转 k 步 */
  var SH = {
    arrow: '<path d="M20 4L31 17H24.5V36H15.5V17H9Z" fill="' + INK + '"/>',
    corner: '<rect x="5" y="5" width="30" height="30" fill="#fffaf0" stroke="' + INK + '" stroke-width="2"/><rect x="5" y="5" width="15" height="15" fill="' + INK + '"/><path d="M20 5V35M5 20H35" stroke="' + INK + '" stroke-width="1"/>',
    dot: '<rect x="5" y="5" width="30" height="30" fill="#fffaf0" stroke="' + INK + '" stroke-width="2"/><circle cx="12" cy="12" r="5" fill="' + RED + '"/>',
    peak: '<path d="M8 30L20 8L32 30" fill="none" stroke="' + INK + '" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/>'
  }
  function shp(shape, k, cx, cy, size, at, o) {
    o = o || {}
    var html = '<svg viewBox="0 0 40 40" width="' + size + '" height="' + size + '">' + (o.bg ? '<rect x="1" y="1" width="38" height="38" fill="#fffaf0"/>' : '') + '<g transform="rotate(' + (k * 90) + ' 20 20)">' + SH[shape] + '</g></svg>'
    return svg(cx, cy, size, size, html, at, o)
  }
  /* 一排图（最后一个是 ? 框）+ 下面一排选项 */
  function seq(shape, ks, y, at, o) {
    o = o || {}
    var n = ks.length + 1, gap = 220, x0 = 960 - gap * (n - 1) / 2, e = []
    ks.forEach(function (k, i) {
      e.push(shp(shape, k, x0 + i * gap, y, 150, Array.isArray(at[0]) ? at[i] : at, { glow: o.glows && o.glows[i], out: o.out }))
    })
    e.push({ t: 'slot', id: o.slot, x: x0 + ks.length * gap, y: y, size: 160, at: Array.isArray(at[0]) ? at[0] : at, out: o.out })
    return { els: e, qx: x0 + ks.length * gap }
  }
  function options(shape, ks, y, at, o) {
    o = o || {}
    var gap = 220, x0 = 960 - gap * 1.5, e = []
    ks.forEach(function (k, i) {
      var x = x0 + i * gap
      e.push(svg(x, y, 140, 140, '<svg viewBox="0 0 140 140" width="140" height="140"><rect x="3" y="3" width="134" height="134" rx="12" fill="#fffaf0" stroke="' + GREY + '" stroke-width="3"/></svg>', at, { out: o.out, glow: o.right === i ? o.glowAt : undefined }))
      e.push(shp(shape, k, x, y, 100, at, { out: o.out }))
      e.push(lbl(x, y + 100, '①②③④'[i], GREY, at, { size: 40, font: 'num', out: o.out }))
    })
    return e
  }

  /* 九宫格的小图形（中心 x,y，半径 r） */
  function glyph(g, x, y, r, color) {
    var c = color || INK
    if (g === 'o') return '<circle cx="' + x + '" cy="' + y + '" r="' + r * 0.85 + '" fill="none" stroke="' + c + '" stroke-width="7"/>'
    if (g === 't') return '<path d="M' + x + ' ' + (y - r) + 'L' + (x + r) + ' ' + (y + r * 0.75) + 'H' + (x - r) + 'Z" fill="none" stroke="' + c + '" stroke-width="7" stroke-linejoin="round"/>'
    if (g === 's') { var a = r * 0.78; return '<rect x="' + (x - a) + '" y="' + (y - a) + '" width="' + 2 * a + '" height="' + 2 * a + '" fill="none" stroke="' + c + '" stroke-width="7"/>' }
    if (g === 'd') return '<path d="M' + x + ' ' + (y - r) + 'L' + (x + r * 0.8) + ' ' + y + 'L' + x + ' ' + (y + r) + 'L' + (x - r * 0.8) + ' ' + y + 'Z" fill="none" stroke="' + c + '" stroke-width="7"/>'
    if (g === 'b') return '<circle cx="' + x + '" cy="' + y + '" r="' + r * 0.8 + '" fill="' + c + '"/>'
    if (g === 'x') { var b = r * 0.7; return '<path d="M' + (x - b) + ' ' + (y - b) + 'L' + (x + b) + ' ' + (y + b) + 'M' + (x + b) + ' ' + (y - b) + 'L' + (x - b) + ' ' + (y + b) + '" stroke="' + c + '" stroke-width="8"/>' }
    return ''
  }
  /* 线条叠加：1 横 2 竖 4 \ 8 / 16 圆 */
  function parts(m, C, color) {
    var a = C * 0.14, b = C * 0.86, h = C / 2, c = color || INK, s = ''
    if (m & 1) s += '<path d="M' + a + ' ' + h + 'H' + b + '" stroke="' + c + '" stroke-width="8" stroke-linecap="round"/>'
    if (m & 2) s += '<path d="M' + h + ' ' + a + 'V' + b + '" stroke="' + c + '" stroke-width="8" stroke-linecap="round"/>'
    if (m & 4) s += '<path d="M' + a + ' ' + a + 'L' + b + ' ' + b + '" stroke="' + c + '" stroke-width="8" stroke-linecap="round"/>'
    if (m & 8) s += '<path d="M' + b + ' ' + a + 'L' + a + ' ' + b + '" stroke="' + c + '" stroke-width="8" stroke-linecap="round"/>'
    if (m & 16) s += '<circle cx="' + h + '" cy="' + h + '" r="' + C * 0.22 + '" fill="none" stroke="' + c + '" stroke-width="8"/>'
    return s
  }
  var C = 150
  function cellXY(gx, gy, r, c) { return [gx - C + c * C, gy - C + r * C] }
  /* 九宫格：cells[r][c] 是 glyph 字母或线条位码；null = ?（id 为 slot） */
  function grid(cells, gx, gy, at, o) {
    o = o || {}
    var e = [svg(gx, gy, 3 * C + 8, 3 * C + 8, '<svg viewBox="0 0 ' + (3 * C + 8) + ' ' + (3 * C + 8) + '" width="' + (3 * C + 8) + '" height="' + (3 * C + 8) + '">' +
      '<rect x="4" y="4" width="' + 3 * C + '" height="' + 3 * C + '" fill="#fffaf0" stroke="' + INK + '" stroke-width="5"/>' +
      '<path d="M' + (4 + C) + ' 4V' + (4 + 3 * C) + 'M' + (4 + 2 * C) + ' 4V' + (4 + 3 * C) + 'M4 ' + (4 + C) + 'H' + (4 + 3 * C) + 'M4 ' + (4 + 2 * C) + 'H' + (4 + 3 * C) + '" stroke="' + INK + '" stroke-width="3"/></svg>', at, { out: o.out })]
    cells.forEach(function (row, r) {
      row.forEach(function (v, c) {
        var p = cellXY(gx, gy, r, c)
        if (v === null) { e.push({ t: 'slot', id: o.slot, x: p[0], y: p[1], size: 120, at: at, out: o.out }); return }
        var html = typeof v === 'number' ? parts(v, C) : glyph(v, C / 2, C / 2, C * 0.3)
        e.push(svg(p[0], p[1], C, C, '<svg viewBox="0 0 ' + C + ' ' + C + '" width="' + C + '" height="' + C + '">' + html + '</svg>', at, { out: o.out, glow: o.glows && o.glows[r] && o.glows[r][c] }))
      })
    })
    return e
  }
  /* 九宫格里某一格画上答案（盖住 slot） */
  function put(v, gx, gy, r, c, at, color) {
    var p = cellXY(gx, gy, r, c)
    var html = typeof v === 'number' ? parts(v, C, color || RED) : glyph(v, C / 2, C / 2, C * 0.3, color || RED)
    return svg(p[0], p[1], C, C, '<svg viewBox="0 0 ' + C + ' ' + C + '" width="' + C + '" height="' + C + '"><rect x="8" y="8" width="' + (C - 16) + '" height="' + (C - 16) + '" fill="#fffaf0"/>' + html + '</svg>', at, { anim: 'pop', bg: true })
  }
  /* 第 r 行第 c 列的线条复制一份，从 c 滑到第 3 列（叠一叠） */
  function slide(m, gx, gy, r, c, at, color) {
    var p = cellXY(gx, gy, r, 2), q = cellXY(gx, gy, r, c)
    return svg(p[0], p[1], C, C, '<svg viewBox="0 0 ' + C + ' ' + C + '" width="' + C + '" height="' + C + '">' + parts(m, C, color) + '</svg>', at, { move: [at, q[0] - p[0], 0] })
  }

  var S = []

  /* ---------- 0 开场 ---------- */
  S.push({
    tag: null,
    beats: [
      { sub: '小朋友，你好！', say: '小朋友，你好！', pitch: '+5Hz' },
      { sub: '今天，我们来找会转圈、会排九宫格的图形规律！', say: '今天，我们来找会转圈、会排九宫格的图形规律！' }
    ],
    els: [
      { t: 'txt', x: 960, y: 220, s: '奥数 · 找规律', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 350, s: '图形找规律（补充）', size: 110, at: [0, 0.2] }
    ].concat(seq('arrow', [0, 1, 2], 640, [1, '转圈']).els)
  })

  /* ---------- 1 引入：箭头在转 ---------- */
  var Q1 = seq('arrow', [0, 1, 2], 400, [[0, '朝上'], [0, '朝右'], [0, '朝下']], { slot: 'q1' })
  S.push({
    tag: '先想一想',
    beats: [
      { sub: '箭头朝上、朝右、朝下，下一个朝哪？', say: '箭头朝上、朝右、朝下，下一个朝哪？', rate: '-6%' },
      { sub: '它不是几个一组重复，它在转圈！', say: '它不是几个一组在重复，它在转圈！', pitch: '+5Hz' },
      { sub: '每次转同样多：下一个朝左。', say: '每次转同样多，下一个，朝左。', pause: 0.6 }
    ],
    els: Q1.els.concat([
      { t: 'arc', x1: 520, x2: 960, y: 260, color: ORANGE, s: '', at: [1, '转圈'] },
      shp('arrow', 3, Q1.qx, 400, 150, [2, '朝左'], { anim: 'pop', bg: true })
    ])
  })

  /* ---------- 2 知识地图 ---------- */
  var MX = [400, 960, 1520], CO = [BLUE, GREEN, ORANGE]
  var SIT = ['一个图形在变', '九宫格，每行同样几样', '每行三个都不一样']
  var MV = ['① 转一转', '② 缺谁填谁', '③ 叠一叠']
  var MA = [[0, '一个图形'], [0, '九宫格'], [0, '都不一样']]
  var MB = [[1, '转一转'], [1, '缺谁'], [1, '叠一叠']]
  function mapEls(at, lit) {
    var e = [node(960, 210, 500, '图形找规律（补充）', INK, at, { size: 44 })]
    MX.forEach(function (x, k) { e.push({ t: 'seg', x1: 960, y1: 252, x2: x, y2: 360, color: GREY, sw: 5, at: lit ? at : MA[k] }) })
    MX.forEach(function (x, k) { e.push(node(x, 405, 500, SIT[k], CO[k], lit ? at : MA[k], { size: 36 })) })
    MX.forEach(function (x, k) { e.push({ t: 'varrow', x: x, y1: 452, y2: 540, color: GREY, at: lit ? at : MB[k] }) })
    MX.forEach(function (x, k) { e.push(node(x, 595, 500, MV[k], CO[k], lit ? at : MB[k], { size: 40 })) })
    return e
  }
  S.push({
    tag: '今天学什么',
    beats: [
      { sub: '一个图形在变？九宫格每行同样几样？每行三个都不一样？', say: '一个图形在变？九宫格，每行同样几样？还是每行三个都不一样？' },
      { sub: '三招：转一转、缺谁填谁、叠一叠！', say: '三招：转一转、缺谁填谁、叠一叠！' }
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 第一招：转一转（顺时针） ---------- */
  var Q3 = seq('corner', [0, 1, 2], 300, 0, { slot: 'q3', glows: [[1, '左上'], [1, '右上'], [1, '右下']] })
  S.push({
    tag: '第一招 | 转一转',
    beats: [
      { sub: '第一招：转一转。看涂黑的那一格：', say: '第一招：转一转。看涂黑的那一格：' },
      { sub: '左上、右上、右下……', say: '左上、右上、右下……' },
      { sub: '每次转四分之一圈，和钟表指针走的方向一样，叫顺时针。', say: '每次转四分之一圈，和钟表指针走的方向一样，叫顺时针。' },
      { sub: '再转一次，到左下：选 **③**！', say: '再转一次，就到左下：选三号！', pause: 1 }
    ],
    els: Q3.els.concat([
      { t: 'clock', x: 1660, y: 300, size: 200, time: [3, 0], at: [2, '钟表'] },
      lbl(1660, 450, '顺时针', BLUE, [2, '顺时针'], { size: 44 })
    ]).concat(options('corner', [1, 2, 3, 0], 620, 0, { right: 2, glowAt: [3, '三号'] })).concat([
      shp('corner', 3, Q3.qx, 300, 150, [3, '左下'], { anim: 'pop', bg: true }),
      { t: 'check', x: 960 + 220 * 0.5 + 60, y: 560, at: [3, '三号'] }
    ])
  })

  /* ---------- 4 第一招 · 你来试（逆时针） ---------- */
  var Q4 = seq('peak', [0, 3, 2], 300, [0, 0.2], { slot: 'q4' })
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      { sub: '你来试：尖头朝上、朝左、朝下，下一个选几号？', say: '你来试：尖头朝上、朝左、朝下，下一个选几号？想一想。', rate: '-6%', pause: 5 },
      { sub: '这次往反方向转，叫逆时针：下一个朝右，选 **②**！', say: '这次往反方向转，叫逆时针：下一个朝右，选二号！', pause: 1 }
    ],
    els: Q4.els.concat(options('peak', [2, 1, 0, 3], 620, [0, 0.4], { right: 1, glowAt: [1, '二号'] })).concat([
      { t: 'think', x: 960, y: 820, at: [0, '想一想', 0.5], from: 5, pulse: 'q4', out: [1, 0] },
      shp('peak', 1, Q4.qx, 300, 150, [1, '朝右'], { anim: 'pop', bg: true }),
      lbl(1660, 300, '逆时针', ORANGE, [1, '逆时针'], { size: 48 })
    ])
  })

  /* ---------- 5 第二招：缺谁填谁 ---------- */
  var G5 = [['o', 't', 's'], ['t', 's', 'o'], ['s', 'o', null]]
  S.push({
    tag: '第二招 | 缺谁填谁',
    beats: [
      { sub: '再看这个九宫格：没有一个图形在转！', say: '再看这个九宫格：没有一个图形在转！', pitch: '+5Hz' },
      { sub: '第二招：缺谁填谁，横着看一行。', say: '第二招：缺谁填谁。横着看一行。' },
      { sub: '第一行：圆、三角形、正方形；第二行挪了一格。', say: '第一行：圆、三角形、正方形；第二行，还是这三样，往左挪了一格，像滑滑梯。' },
      { sub: '第三行有正方形、圆，缺 **三角形**！', say: '第三行已经有正方形、圆，缺的是三角形！' },
      { sub: '竖着看这一列，也正好缺三角形，对啦！', say: '竖着看这一列，也正好缺三角形，对啦！', pause: 0.6 }
    ],
    els: grid(G5, 700, 420, 0, { slot: 'q5', glows: [[[2, '第一行'], [2, '第一行'], [2, '第一行']], [[2, '第二行'], [2, '第二行'], [2, '第二行']], [[3, '正方形'], [3, '圆'], null]] }).concat([
      cross(1100, 260, [0, '没有'], { out: [1, 0] }),
      { t: 'band', x: 700, y: 420 + C, w: 3 * C + 20, h: C, color: 'rgba(224,154,43,0.2)', at: [3, '第三行'] },
      { t: 'band', x: 700 + C, y: 420, w: C, h: 3 * C + 20, color: 'rgba(63,127,196,0.18)', at: [4, '竖着'] },
      put('t', 700, 420, 2, 2, [3, '缺的是']),
      lbl(1400, 360, '每行都是', GREY, [2, '这三样'], { size: 42 }),
      svg(1400, 450, 360, 100, '<svg viewBox="0 0 360 100" width="360" height="100">' + glyph('o', 60, 50, 32) + glyph('t', 180, 52, 34) + glyph('s', 300, 50, 32) + '</svg>', [2, '这三样'])
    ])
  })

  /* ---------- 6 第二招 · 你来试 ---------- */
  var G6 = [['b', 'x', 'd'], ['x', 'd', 'b'], ['d', null, 'x']]
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      { sub: '你来试：问号处画什么？', say: '你来试：问号处画什么？想一想。', rate: '-6%', pause: 5 },
      { sub: '每行都是黑圆、叉、菱形；第三行缺 **黑圆**！', say: '每行都是黑圆、叉、菱形；第三行有菱形、叉，缺黑圆！', pause: 1 }
    ],
    els: grid(G6, 960, 400, [0, 0.2], { slot: 'q6' }).concat([
      { t: 'think', x: 960, y: 820, at: [0, '想一想', 0.5], from: 5, pulse: 'q6' },
      put('b', 960, 400, 2, 1, [1, '缺黑圆'])
    ])
  })

  /* ---------- 7 第三招：叠一叠 ---------- */
  var G7 = [[1, 2, 3], [4, 16, 20], [8, 1, null]]
  var GX7 = 640, GY7 = 400
  S.push({
    tag: '第三招 | 叠一叠',
    beats: [
      { sub: '这个九宫格，每行三个都不一样，缺谁填谁用不上！', say: '这个九宫格，每行三个图都不一样，缺谁填谁用不上了！', pitch: '+5Hz' },
      { sub: '第三招：叠一叠。', say: '第三招：叠一叠。' },
      { sub: '第一行：横线叠上竖线，正好是第三个！', say: '第一行：横线，叠上竖线，正好是第三个！' },
      { sub: '第二行：斜线叠上圆，也对！', say: '第二行：斜线，叠上圆，也对！' },
      { sub: '第三行：斜线叠上横线，问号就是它！', say: '第三行：斜线，叠上横线，问号就是它！', pause: 1 }
    ],
    els: grid(G7, GX7, GY7, 0, { slot: 'q7' }).concat([
      cross(1100, 220, [0, '用不上'], { out: [1, 0] }),
      slide(1, GX7, GY7, 0, 0, [2, '横线'], BLUE), slide(2, GX7, GY7, 0, 1, [2, '叠上'], RED),
      slide(4, GX7, GY7, 1, 0, [3, '斜线'], BLUE), slide(16, GX7, GY7, 1, 1, [3, '叠上'], RED),
      slide(8, GX7, GY7, 2, 0, [4, '斜线'], BLUE), slide(1, GX7, GY7, 2, 1, [4, '叠上'], RED), put(9, GX7, GY7, 2, 2, [4, '就是它']),
      lbl(1380, 300, '第 1 个 + 第 2 个', GREY, [2, '正好'], { size: 46 }),
      lbl(1380, 380, '= 第 3 个', RED, [2, '正好'], { size: 52 })
    ])
  })

  /* ---------- 8 第三招 · 你来试 ---------- */
  var G8 = [[16, 1, 17], [2, 4, 6], [8, 16, null]]
  S.push({
    tag: '第三招 | 你来试',
    beats: [
      { sub: '你来试：问号处是什么图？', say: '你来试：问号处是什么图？想一想。', rate: '-6%', pause: 5 },
      { sub: '第三行：斜线叠上圆，就是它！', say: '第三行：斜线，叠上圆，就是它！', pause: 1 }
    ],
    els: grid(G8, 960, 400, [0, 0.2], { slot: 'q8' }).concat([
      { t: 'think', x: 960, y: 820, at: [0, '想一想', 0.5], from: 5, pulse: 'q8', out: [1, 0] },
      slide(8, 960, 400, 2, 0, [1, '斜线'], BLUE), slide(16, 960, 400, 2, 1, [1, '叠上'], RED), put(24, 960, 400, 2, 2, [1, '就是它'])
    ])
  })

  /* ---------- 9 挑战 ---------- */
  var Q9 = seq('dot', [0, 1, 2], 300, 0, { slot: 'q9' })
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      { sub: '挑战：方框里的红点在走，下一个选几号？', say: '挑战：方框里的红点在走，下一个选几号？', rate: '-6%' },
      { sub: '这次用哪一招？想一想。', say: '这次，用哪一招？想一想。', pause: 5 },
      { sub: '一个图形在变，用第一招：左上、右上、右下，顺时针走，', say: '一个图形在变，用第一招转一转：左上、右上、右下，顺时针走，' },
      { sub: '下一个到左下：选 **④**！', say: '下一个到左下：选四号！', pause: 1 }
    ],
    els: Q9.els.concat(options('dot', [2, 0, 1, 3], 620, 0, { right: 3, glowAt: [3, '四号'] })).concat([
      { t: 'think', x: 960, y: 820, at: [1, '想一想', 0.5], from: 5, pulse: 'q9', out: [2, 0] },
      shp('dot', 3, Q9.qx, 300, 150, [3, '左下'], { anim: 'pop', bg: true })
    ])
  })

  /* ---------- 10 口诀 ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      { sub: '记住这句口诀：', say: '记住这句口诀：' },
      { sub: '一个图形看方向，顺着逆着转一样；', say: '一个图形看方向，顺着逆着转一样；', rate: '-15%' },
      { sub: '九宫格里横着看，缺谁填谁叠一叠。', say: '九宫格里横着看，缺谁填谁叠一叠。', rate: '-15%' }
    ],
    els: [
      { t: 'paper', x: 960, y: 470, w: 1500, h: 420, at: 0 },
      { t: 'chant', x: 960, y: 390, s: '一个图形看方向，顺着逆着转一样；', color: BLUE, size: 56, at: 1 },
      { t: 'chant', x: 960, y: 560, s: '九宫格里横着看，缺谁填谁叠一叠。', color: RED, size: 56, at: 2 }
    ]
  })

  /* ---------- 11 结尾 + 拓展：串珠 ---------- */
  var beads = 'wbbwwwbbbb'.split('')
  var BE = beads.map(function (c, i) {
    return svg(330 + i * 110, 380, 90, 90, '<svg viewBox="0 0 90 90" width="90" height="90"><circle cx="45" cy="45" r="36" fill="' + (c === 'b' ? INK : '#fffaf0') + '" stroke="' + INK + '" stroke-width="6"/></svg>', [1, '想一想', i * 0.08], { out: [2, 0] })
  })
  S.push({
    tag: '今天学会了',
    beats: [
      { sub: '三招：转一转、缺谁填谁、叠一叠。', say: '今天学会了三招：转一转、缺谁填谁、叠一叠。' },
      { sub: '想一想：照这样串下去，接下来 3 颗是什么颜色？', say: '想一想：照这样串下去，接下来三颗，是什么颜色？', rate: '-6%', pause: 1 },
      { sub: '快去练习纸上试试吧！', say: '快去练习纸上，试试吧！' }
    ],
    els: mapEls(0, true).map(function (e) { e.out = [1, 0]; return e }).concat(BE).concat([0, 1, 2].map(function (i) {
      return { t: 'slot', x: 330 + (10 + i) * 110, y: 380, size: 90, at: [1, '想一想', 0.9], out: [2, 0] }
    })).concat([
      { t: 'tape', x: 960, y: 700, s: '去练习纸上试试吧！', size: 54, at: [2, '练习纸'] }
    ])
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    var sits = e.slice(4, 7), moves = e.slice(10, 13)
    moves.forEach(function (m, k) {
      if (k === n - 1) m.glow = [0, 0.5]
      if (k >= n) { m.dim = 0; sits[k].dim = 0 }
    })
    for (var k = 0; k < n; k++) e.push({ t: 'check', x: MX[k] + 285, y: 590, at: k === n - 1 ? [0, 0.5] : 0, sfx: k === n - 1 ? undefined : false })
    var say = ['第一招学会了！', '第二招也学会了！', '三招都学会了！来个挑战！'][n - 1]
    return { tag: '图形找规律（补充） | 学到哪了', beats: [{ sub: say, say: say, pitch: '+5Hz', pause: 0.3 }], els: e }
  }
  S.splice(9, 0, mapScene(3))
  S.splice(7, 0, mapScene(2))
  S.splice(5, 0, mapScene(1))

  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 找规律 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 280, s: '图形找规律（补充）', size: 110, at: 0 },
      { t: 'txt', x: 960, y: 430, s: '会转圈的图形，九宫格', size: 58, color: RED, font: 'kl', at: 0 }
    ].concat(seq('corner', [0, 1, 2], 650, 0).els.map(function (e) { e.x -= 260; return e })).concat(
      grid([['o', 't', 's'], ['t', 's', 'o'], ['s', 'o', null]], 1500, 650, 0).map(function (e) { if (e.t === 'svg' && e.w === 3 * C + 8) { e.w *= 0.6; e.h *= 0.6; e.html = e.html.replace(/width="458" height="458"/, 'width="275" height="275"') } return e }).slice(0, 0)
    ).concat([
      { t: 'txt', x: 960, y: 960, s: '转一转 · 缺谁填谁 · 叠一叠', size: 50, color: GREEN, font: 'kl', at: 0 }
    ])
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
