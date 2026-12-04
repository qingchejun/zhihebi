/* B15 数独 · 讲解视频分镜 v2（2026-12-04 站长看了 v1 后定：变形数独、加法框都不讲，只讲普通四宫、六宫数独）
 * 课型 method：三招和数独板块「提示」同一套说法，后一招在前一招找不到时出场。
 *   ① 缺几填几：第 1 行 1 ★ 3 4 → ★ = 2；填上以后第 2 列 2 _ 1 3 又只缺 4。你来试：★ 的行空两格，看列 1、4、2 → 3。
 *   ② 宫排除（找不到只空一格的了，盯住一个数）：左下宫还没有 1；第 1 列有 1、第 4 行有 1 → 1 只能放第 3 行第 2 格。
 *      你来试：右下宫还没有 1，A、B、C、D 哪一格？（题库 gongpai L1 种子 1：B）
 *   ③ 唯一余数（宫排除也找不到，盯住一个格）：★ 的行有 4、列有 1、宫有 3 → 只剩 2。小心：只看行剩 1、2、3。
 *      你来试：A、B、C 哪一格能先填（A 填 2）。
 * 挑战「这次用哪一招？」：六宫，★ 的行有 1、5，列有 3、4，宫有 2 → 唯一余数 6（题库 yushu L3 种子 1）。
 * 所有盘都从完整解里挖出来，答案用题库的回溯核对过。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'
  var HL = 'rgba(246,196,70,0.42)', HL2 = 'rgba(63,127,196,0.20)', HL3 = 'rgba(217,68,58,0.16)', GRAYBOX = 'rgba(138,127,114,0.22)'

  function lbl(x, y, s, color, at, o) {
    o = o || {}
    return { t: 'txt', id: o.id, x: x, y: y, s: s, size: o.size || 44, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, glow2: o.glow2, overlapOk: true }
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
  function flowArrow(x, y1, y2, at, o) { return { t: 'varrow', x: x, y1: y1, y2: y2, color: GREY, at: at, out: (o || {}).out } }
  function cross(x, y, at, o) {
    o = o || {}
    var s = o.size || 70
    var html = '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M8 8 L' + (s - 8) + ' ' + (s - 8) + ' M' + (s - 8) + ' 8 L8 ' + (s - 8) + '" fill="none" stroke="' + RED + '" stroke-width="8" stroke-linecap="round"/>'
    return svg(x - s / 2, y - s / 2, s, s, html, at, { draw: true, dur: 0.4, out: o.out })
  }

  /* ---------- 盘：左上角 (x, y)，n 行 n 列，每格 c；四宫 2×2 一个宫，六宫 2 行 3 列一个宫 ---------- */
  function G(x, y, c, n) { return { x: x, y: y, c: c, n: n || 4 } }
  function cx(g, i) { return g.x + (i % g.n + 0.5) * g.c }
  function cy(g, i) { return g.y + (Math.floor(i / g.n) + 0.5) * g.c }
  function bw(g) { return g.n === 6 ? 3 : 2 }
  function board(g, at, o) {
    o = o || {}
    var c = g.c, n = g.n, W = n * c, thin = [], thick = []
    for (var a = 1; a < n; a++) {
      var x = 4 + a * c
      ;(a % bw(g) === 0 ? thick : thin).push('M' + x + ' 4 L' + x + ' ' + (4 + W))
      ;(a % 2 === 0 ? thick : thin).push('M4 ' + x + ' L' + (4 + W) + ' ' + x)
    }
    var p = ['<path d="' + thin.join(' ') + '" stroke="#b9ad9c" stroke-width="3" stroke-dasharray="10 8" fill="none"/>',
      '<path d="' + thick.join(' ') + '" stroke="' + INK + '" stroke-width="7" fill="none"/>',
      '<rect x="4" y="4" width="' + W + '" height="' + W + '" fill="none" stroke="' + INK + '" stroke-width="8"/>']
    return svg(g.x - 4, g.y - 4, W + 8, W + 8, p.join(''), at, { out: o.out, anim: 'fade' })
  }
  /* 涂底色：一串格子 */
  function shade(g, cells, color, at, o) {
    o = o || {}
    var n = g.n
    var x0 = Math.min.apply(null, cells.map(function (i) { return i % n })), y0 = Math.min.apply(null, cells.map(function (i) { return Math.floor(i / n) }))
    var x1 = Math.max.apply(null, cells.map(function (i) { return i % n })), y1 = Math.max.apply(null, cells.map(function (i) { return Math.floor(i / n) }))
    var h = cells.map(function (i) { return '<rect x="' + ((i % n - x0) * g.c) + '" y="' + ((Math.floor(i / n) - y0) * g.c) + '" width="' + g.c + '" height="' + g.c + '" fill="' + color + '"/>' }).join('')
    return svg(g.x + x0 * g.c, g.y + y0 * g.c, (x1 - x0 + 1) * g.c, (y1 - y0 + 1) * g.c, h, at, { out: o.out, anim: 'fade', glow: o.glow })
  }
  /* 一条红线划过一整行 / 一整列（宫排除：这一行 / 列已经有这个数） */
  function strike(g, kind, k, at, o) {
    o = o || {}
    var W = g.n * g.c
    var html = kind === 'row'
      ? '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M6 20 L' + (W - 6) + ' 20" stroke="' + RED + '" stroke-width="10" stroke-linecap="round" opacity="0.75"/>'
      : '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M20 6 L20 ' + (W - 6) + '" stroke="' + RED + '" stroke-width="10" stroke-linecap="round" opacity="0.75"/>'
    return kind === 'row'
      ? svg(g.x, g.y + (k + 0.5) * g.c - 20, W, 40, html, at, { draw: true, dur: 0.6, out: o.out })
      : svg(g.x + (k + 0.5) * g.c - 20, g.y, 40, W, html, at, { draw: true, dur: 0.6, out: o.out })
  }
  function num(g, i, v, color, at, o) {
    o = o || {}
    return { t: 'txt', id: o.id, x: cx(g, i), y: cy(g, i) + (o.dy || 0), s: String(v), size: o.size || Math.round(g.c * 0.58), font: 'num', color: color || INK, at: at, out: o.out, glow: o.glow, glow2: o.glow2, overlapOk: true }
  }
  function nums(g, p, at, o) {
    var e = []
    p.forEach(function (v, i) { if (v) e.push(num(g, i, v, INK, Array.isArray(at) && at.length === 3 ? [at[0], at[1], (at[2] || 0) + 0.04 * e.length] : at, o)) })
    return e
  }
  function digits(s) { return s.split('').map(Number) }
  function star(g, i, at, o) { o = o || {}; return { t: 'txt', x: cx(g, i), y: cy(g, i), s: '★', size: Math.round(g.c * 0.5), font: 'kl', color: ORANGE, at: at, out: o.out, glow: o.glow, overlapOk: true } }
  function letter(g, i, s, at, o) { o = o || {}; return { t: 'txt', x: cx(g, i), y: cy(g, i), s: s, size: Math.round(g.c * 0.46), font: 'kl', color: BLUE, at: at, out: o.out, glow: o.glow, overlapOk: true } }
  function slot(g, i, id, at) { return { t: 'slot', id: id, x: cx(g, i), y: cy(g, i), size: Math.round(g.c * 0.82), at: at } }
  function row(g, r) { var a = []; for (var k = 0; k < g.n; k++) a.push(r * g.n + k); return a }
  function col(g, k) { var a = []; for (var r = 0; r < g.n; r++) a.push(r * g.n + k); return a }
  function box(g, br, bc) { var a = []; for (var r = br * 2; r < br * 2 + 2; r++) for (var k = bc * bw(g); k < (bc + 1) * bw(g); k++) a.push(r * g.n + k); return a }
  /* 1～n 排一排，念到哪个划掉哪个 */
  function candRow(x0, y, dx, n, crosses, keep, size) {
    var e = []
    for (var v = 1; v <= n; v++) {
      e.push(lbl(x0 + (v - 1) * dx, y, String(v), INK, crosses.base, { size: size || 80, font: 'num', glow: v === keep[0] ? keep[1] : undefined }))
      if (crosses[v]) e.push(cross(x0 + (v - 1) * dx, y, crosses[v]))
    }
    return e
  }

  var S = []

  /* ---------- 0 开场 ---------- */
  S.push({
    tag: null,
    beats: [
      { sub: '小朋友，你好！', say: '小朋友，你好！', pitch: '+5Hz' },
      { sub: '今天学数独：方格里填数的推理游戏。', say: '今天学数独：在方格里填数的推理游戏。' }
    ],
    els: [
      { t: 'txt', x: 960, y: 200, s: '奥数 · L1 补充 · B15', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 330, s: '数独', size: 120, at: [0, 0.2] },
      lbl(960, 560, '四宫、六宫 · 三招找出下一格', GREY, [1, '方格'], { size: 52 })
    ]
  })

  /* ---------- 1 规则：行、列、宫 ---------- */
  var G1 = G(200, 140, 140)
  S.push({
    tag: '先认识',
    beats: [
      { sub: '四宫数独：4 行 4 列，一共 16 格。', say: '四宫数独：四行四列，一共十六格。' },
      { sub: '横着一排叫一行，竖着一排叫一列，', say: '横着一排叫一行，竖着一排叫一列，' },
      { sub: '粗线围起来的 4 格，叫一个宫。', say: '粗线围起来的四格，叫一个宫。' },
      { sub: '规则：每行、每列、每宫，1、2、3、4 各一个！', say: '规则：每行、每列、每宫里，一二三四各一个，不能重复！', pause: 0.6 }
    ],
    els: [
      board(G1, 0),
      shade(G1, row(G1, 1), HL, [1, '一行'], { out: [1, '竖着'] }),
      lbl(1180, 330, '行', ORANGE, [1, '一行'], { size: 64, out: [1, '竖着'] }),
      shade(G1, col(G1, 2), HL2, [1, '一列'], { out: [2, '粗线'] }),
      lbl(1180, 330, '列', BLUE, [1, '一列'], { size: 64, out: [2, '粗线'] }),
      shade(G1, box(G1, 1, 1), HL3, [2, '粗线'], { out: [3, '规则'] }),
      lbl(1180, 330, '宫', RED, [2, '一个宫'], { size: 64, out: [3, '规则'] })
    ].concat(nums(G1, [1, 2, 3, 4, 3, 4, 1, 2, 2, 1, 4, 3, 4, 3, 2, 1], [3, '一二三四', 0])).concat([
      node(1400, 330, 520, '每行 1～4 各一个', ORANGE, [3, '每行'], { size: 40 }),
      node(1400, 450, 520, '每列 1～4 各一个', BLUE, [3, '每列'], { size: 40 }),
      node(1400, 570, 520, '每宫 1～4 各一个', RED, [3, '每宫'], { size: 40 })
    ])
  })

  /* ---------- 2 六宫 ---------- */
  var G2 = G(200, 140, 94, 6)
  S.push({
    tag: '先认识 | 六宫数独',
    beats: [
      { sub: '六宫数独：6 行 6 列，填 1 到 6。', say: '六宫数独：六行六列，填一到六。' },
      { sub: '一个宫是 2 行 3 列的长方块。规则一样！', say: '一个宫，是两行三列的长方块。规则一样！', pause: 0.5 }
    ],
    els: [
      shade(G2, box(G2, 0, 0), HL3, [1, '一个宫'], { glow: [1, '长方块'] }),
      board(G2, 0)
    ].concat(nums(G2, [1, 2, 3, 4, 5, 6, 4, 5, 6, 1, 2, 3], [1, '一个宫', 0])).concat([
      lbl(1350, 360, '6 行 6 列，填 1～6', INK, [0, '六行'], { size: 54 }),
      lbl(1350, 480, '一个宫：2 行 3 列', RED, [1, '两行三列'], { size: 54 })
    ])
  })

  /* ---------- 3 地图 ---------- */
  var MX = [400, 960, 1520]
  function mapEls(at, lit) {
    return [
      node(960, 200, 260, '数独', INK, at, { size: 52 }),
      { t: 'seg', x1: 960, y1: 245, x2: MX[0], y2: 340, color: GREY, sw: 5, at: lit ? at : [0, '只空一格'] },
      { t: 'seg', x1: 960, y1: 245, x2: MX[1], y2: 340, color: GREY, sw: 5, at: lit ? at : [1, '一个数'] },
      { t: 'seg', x1: 960, y1: 245, x2: MX[2], y2: 340, color: GREY, sw: 5, at: lit ? at : [2, '一个格'] },
      node(MX[0], 385, 420, '只空 1 格', ORANGE, lit ? at : [0, '只空一格'], { size: 44 }),
      node(MX[1], 385, 420, '盯住一个数', BLUE, lit ? at : [1, '一个数'], { size: 44 }),
      node(MX[2], 385, 420, '盯住一个格', GREEN, lit ? at : [2, '一个格'], { size: 44 }),
      flowArrow(MX[0], 430, 520, lit ? at : [0, '缺几填几']),
      flowArrow(MX[1], 430, 520, lit ? at : [1, '宫排除']),
      flowArrow(MX[2], 430, 520, lit ? at : [2, '唯一余数']),
      node(MX[0], 575, 400, '① 缺几填几', ORANGE, lit ? at : [0, '缺几填几'], { size: 46 }),
      node(MX[1], 575, 360, '② 宫排除', BLUE, lit ? at : [1, '宫排除'], { size: 46 }),
      node(MX[2], 575, 400, '③ 唯一余数', GREEN, lit ? at : [2, '唯一余数'], { size: 46 })
    ]
  }
  S.push({
    tag: '今天学什么',
    beats: [
      { sub: '有只空一格的地方，用第一招：缺几填几。', say: '有只空一格的地方，用第一招：缺几填几。' },
      { sub: '没有？盯住一个数，用第二招：宫排除。', say: '没有？就盯住一个数，用第二招：宫排除。' },
      { sub: '还不行，盯住一个格，用第三招：唯一余数。', say: '还不行，就盯住一个格，用第三招：唯一余数。', pause: 0.4 }
    ],
    els: mapEls(0, false)
  })

  /* ---------- 4 第一招：缺几填几 ---------- */
  var G4 = G(200, 140, 140)
  S.push({
    tag: '第一招 | 缺几填几',
    beats: [
      { sub: '先找突破口：哪一行、哪一列、哪一宫给的数最多？', say: '先找突破口：哪一行、哪一列、哪一宫，给的数最多？', tts: '先找突破口：哪一航、哪一列、哪一宫，给的树最多？' },
      { sub: '第 1 行，已经有 1、3、4，只空一格。', say: '第一行，已经有一、三、四，只空一格。' },
      { sub: '1、2、3、4 里缺 2，这一格就填 2！缺几填几！', say: '一二三四里，缺二，这一格就填二！缺几，填几！', pitch: '+5Hz' },
      { sub: '填上以后，第 2 列有 2、1、3，又只缺 4！', say: '填上以后看第二列：有二、一、三，又只缺四！' },
      { sub: '填一格，常常又冒出一个只空一格的地方。', say: '填上一格，常常又冒出一个只空一格的地方。', pause: 0.6 }
    ],
    els: [
      shade(G4, row(G4, 0), HL, [1, '第一行'], { out: [3, '第二列'] }),
      shade(G4, col(G4, 1), HL2, [3, '第二列']),
      board(G4, 0)
    ].concat(nums(G4, [1, 0, 3, 4, 3, 0, 0, 2, 0, 1, 4, 0, 4, 3, 0, 0], 0)).concat([
      star(G4, 1, 0, { out: [2, '缺二'] }),
      num(G4, 1, 2, RED, [2, '缺二'], { glow: [2, '填二'] }),
      num(G4, 5, 4, RED, [3, '只缺四'], { glow: [3, '只缺四'] }),
      node(1380, 300, 560, '有只空 1 格的地方吗？', INK, [1, '第一行'], { size: 40 }),
      flowArrow(1380, 345, 420, [2, '缺二']),
      node(1380, 470, 420, '有 → 缺几填几', ORANGE, [2, '缺几'], { size: 44 }),
      lbl(1380, 620, '有 1、3、4 → 缺 2', RED, [2, '缺二'], { size: 50, out: [3, '第二列'] }),
      lbl(1380, 620, '有 2、1、3 → 缺 4', BLUE, [3, '只缺四'], { size: 50 })
    ])
  })

  /* ---------- 5 你来试 1 ---------- */
  var G5 = G(200, 140, 140)
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      { sub: '你来试：★ 这一格填几？', say: '你来试：星星这一格，填几？', rate: '-6%' },
      { sub: '想一想。', say: '想一想。', pause: 5 },
      { sub: '★ 这一行还空两格，换个方向看列：', say: '星星这一行还空两格，换个方向，看列：', tts: '星星这一航还空两格，换个方向，看列：' },
      { sub: '第 2 列有 1、4、2，缺 3，填 3！', say: '第二列有一、四、二，缺三，填三！', pause: 1 }
    ],
    els: [
      shade(G5, col(G5, 1), HL2, [2, '看列']),
      board(G5, 0)
    ].concat(nums(G5, [0, 1, 4, 0, 4, 0, 0, 1, 0, 4, 3, 0, 3, 2, 0, 0], 0)).concat([
      slot(G5, 5, 'q5', 0),
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q5' },
      fill('q5', [3, '填三'], '3'),
      lbl(1380, 400, '★ 的行空两格', GREY, [2, '空两格'], { size: 50 }),
      lbl(1380, 520, '列：1、4、2 → 缺 3', BLUE, [3, '第二列'], { size: 50 })
    ])
  })

  /* ---------- 7 第二招：宫排除 ---------- */
  var G7 = G(200, 140, 140)
  var P7 = [1, 0, 3, 0, 0, 4, 0, 0, 0, 0, 0, 3, 0, 0, 0, 1]
  S.push({
    tag: '第二招 | 宫排除',
    beats: [
      { sub: '这一盘，找不到只空一格的地方了！', say: '这一盘，找不到只空一格的地方了！', pitch: '+8Hz' },
      { sub: '换第二招：盯住一个数。左下这个宫，还没有 1。', say: '换第二招：盯住一个数。左下这个宫，还没有一。' },
      { sub: '第 1 列已经有 1，这一列的两格都不能放 1；', say: '第一列已经有一，这一列的两格，都不能放一；' },
      { sub: '第 4 行也有 1，这一格也不行。', say: '第四行也有一，这一格也不行。', tts: '第四航也有一，这一格也不行。' },
      { sub: '只剩一格！1 就填这儿！这叫宫排除。', say: '只剩一格！一就填这儿！这叫宫排除。', pitch: '+5Hz', pause: 0.8 }
    ],
    els: [
      shade(G7, box(G7, 1, 0), GRAYBOX, [1, '左下'], { glow: [1, '还没有'] }),
      board(G7, 0)
    ].concat(nums(G7, P7, 0)).concat([
      strike(G7, 'col', 0, [2, '第一列']),
      cross(cx(G7, 8), cy(G7, 8), [2, '两格'], { size: 90 }),
      cross(cx(G7, 12), cy(G7, 12), [2, '两格', 0.3], { size: 90 }),
      strike(G7, 'row', 3, [3, '第四行']),
      cross(cx(G7, 13), cy(G7, 13), [3, '这一格'], { size: 90 }),
      num(G7, 9, 1, RED, [4, '填这儿'], { glow: [4, '填这儿'] }),
      { t: 'stamp', x: 1450, y: 300, s: '没有只空 1 格的！', color: ORANGE, size: 56, rot: -4, at: [0, '找不到'], out: [1, '盯住'] },
      lbl(1420, 300, '盯住 1：宫里哪儿能放？', BLUE, [1, '盯住'], { size: 50 }),
      lbl(1420, 430, '第 1 列有 1 → 划掉', RED, [2, '第一列'], { size: 46 }),
      lbl(1420, 530, '第 4 行有 1 → 划掉', RED, [3, '第四行'], { size: 46 }),
      lbl(1420, 650, '只剩一格 → 填 1', GREEN, [4, '只剩'], { size: 50 })
    ])
  })

  /* ---------- 8 第二招 · 你来试 ---------- */
  var G8 = G(200, 140, 140)
  var els8 = [shade(G8, box(G8, 1, 1), GRAYBOX, 0), board(G8, 0)].concat(nums(G8, digits('4213030200003100'), 0))
  ;[[10, 'A'], [11, 'B'], [14, 'C'], [15, 'D']].forEach(function (p) { els8.push(letter(G8, p[0], p[1], 0, { glow: p[1] === 'B' ? [3, 'B格'] : undefined })) })
  els8 = els8.concat([
    { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5 },
    strike(G8, 'col', 2, [2, '第三列']),
    strike(G8, 'row', 3, [2, '第四行']),
    lbl(1420, 330, 'A：第 3 列有 1', RED, [2, '第三列'], { size: 46 }),
    lbl(1420, 430, 'C、D：第 4 行有 1', RED, [2, '第四行'], { size: 46 }),
    { t: 'stamp', x: 1420, y: 590, s: '1 填在 B 格', color: RED, size: 60, rot: -3, at: [3, 'B格'] }
  ])
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      { sub: '你来试：右下的宫还没有 1。1 填在哪一格？', say: '你来试：右下的宫还没有一。一，填在哪一格？', rate: '-6%' },
      { sub: '想一想。', say: '想一想。', pause: 5 },
      { sub: '第 3 列有 1，A 不行；第 4 行有 1，C、D 不行。', say: '第三列有一，A不行；第四行有一，C和D不行。', tts: '第三列有一，A不行；第四航有一，C和D不行。' },
      { sub: '只剩 B 格！1 填在 B 格。', say: '只剩B格！一，填在B格。', pause: 1 }
    ],
    els: els8
  })

  /* ---------- 10 第三招：唯一余数 ---------- */
  var G10 = G(200, 140, 140)
  var LX = 1180, LY = 600, LD = 130
  var els10 = [
    shade(G10, [4, 6, 7], HL, [2, '这一行'], { out: [4, '只剩'] }),
    shade(G10, [1, 9, 13], HL2, [2, '这一列'], { out: [4, '只剩'] }),
    shade(G10, [0], HL3, [3, '这个宫'], { out: [4, '只剩'] }),
    board(G10, 0)
  ].concat(nums(G10, [3, 0, 1, 0, 0, 0, 0, 4, 0, 0, 2, 0, 0, 1, 0, 0], 0)).concat([
    star(G10, 5, [1, 0.2], { out: [4, '只剩'] }),
    num(G10, 5, 2, RED, [4, '只剩'], { glow: [4, '填二'] }),
    { t: 'stamp', x: 1450, y: 300, s: '宫排除也找不到！', color: ORANGE, size: 56, rot: -4, at: [0, '找不到'], out: [1, '盯住'] },
    lbl(1450, 330, '盯住 ★：它能填几？', GREEN, [1, '盯住'], { size: 54 })
  ]).concat(candRow(LX, LY, LD, 4, { base: [1, '看星星'], 4: [2, '有四'], 1: [2, '有一'], 3: [3, '有三'] }, [2, [4, '只剩']]))
  els10.push(lbl(LX + 1.5 * LD, LY + 110, '行有 4，列有 1，宫有 3', GREY, [3, '有三', 0.3], { size: 42 }))
  S.push({
    tag: '第三招 | 唯一余数',
    beats: [
      { sub: '这一盘，宫排除也找不到了！', say: '这一盘，宫排除也找不到了！', pitch: '+8Hz' },
      { sub: '换第三招：盯住一个格。看 ★ 这一格能填几。', say: '换第三招：盯住一个格。看星星这一格，能填几。' },
      { sub: '这一行有 4，划掉 4；这一列有 1，划掉 1；', say: '这一行有四，划掉四；这一列有一，划掉一；', tts: '这一航有四，划掉四；这一列有一，划掉一；' },
      { sub: '这个宫里有 3，划掉 3。', say: '这个宫里有三，划掉三。' },
      { sub: '只剩 2！★ 填 2！这叫唯一余数。', say: '只剩二！星星填二！这叫唯一余数。', pitch: '+5Hz', pause: 0.8 }
    ],
    els: els10
  })

  /* ---------- 11 第三招 · 小心 ---------- */
  S.push({
    tag: '第三招 | 小心',
    beats: [
      { sub: '小心：只看行，还剩 1、2、3，定不下来。', say: '小心：只看行，还剩一、二、三，定不下来。', tts: '小心：只看航，还剩一、二、三，定不下来。' },
      { sub: '行、列、宫，三样都要看！', say: '行、列、宫，三样都要看！', tts: '航、列、宫，三样都要看！', pause: 0.6 }
    ],
    els: [
      lbl(960, 330, '只看行：1、2、3 → 定不下来', RED, [0, '只看行'], { size: 60 }),
      lbl(960, 500, '行 + 列 + 宫，都要看！', GREEN, [1, '三样'], { size: 66, glow: [1, '都要看'] })
    ]
  })

  /* ---------- 12 第三招 · 你来试：先填哪一格 ---------- */
  var G12 = G(200, 140, 140)
  var els12 = [board(G12, 0)].concat(nums(G12, [1, 0, 0, 0, 4, 0, 0, 0, 0, 4, 0, 3, 3, 1, 2, 4], 0))
  ;[[3, 'A'], [6, 'B'], [5, 'C']].forEach(function (p) { els12.push(letter(G12, p[0], p[1], 0, { glow: p[1] === 'A' ? [3, 'A格'] : undefined })) })
  els12 = els12.concat([
    { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5 },
    lbl(1400, 300, 'A：行有 1，列有 3、4 → 只剩 2', GREEN, [2, 'A'], { size: 44 }),
    lbl(1400, 400, 'B：还剩 1、3', GREY, [2, 'B'], { size: 44 }),
    lbl(1400, 480, 'C：还剩 2、3', GREY, [2, 'C'], { size: 44 }),
    { t: 'stamp', x: 1400, y: 620, s: '先填 A，填 2', color: RED, size: 60, rot: -3, at: [3, 'A格'] }
  ])
  S.push({
    tag: '第三招 | 你来试',
    beats: [
      { sub: '你来试：A、B、C 三格，哪一格现在就能填？', say: '你来试：A、B、C三格，哪一格现在就能填？', rate: '-6%' },
      { sub: '想一想。', say: '想一想。', pause: 5 },
      { sub: 'A：行有 1，列有 3、4，只剩 2。B、C 都剩两个。', say: 'A：行有一，列有三和四，只剩二。B和C都还剩两个。', tts: 'A：航有一，列有三和四，只剩二。B和C都还剩两个。' },
      { sub: '先填 A 格，填 2！', say: '先填A格，填二！', pause: 1 }
    ],
    els: els12
  })

  /* ---------- 14 挑战：六宫，这次用哪一招？ ---------- */
  var G14 = G(200, 140, 94, 6)
  var P14 = digits('010643643050036020000305002000100500')
  var ST = 31
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      { sub: '挑战：六宫数独。★ 填几？这次用哪一招？', say: '挑战：六宫数独。星星填几？这次用哪一招？', tts: '挑战：六宫树独。星星填几？这次用哪一招？', rate: '-6%', pause: 5 },
      { sub: '★ 的行、列、宫都空好几格，盯住 ★ 这一格：', say: '星星的行、列、宫都空着好几格，那就盯住星星这一格：', tts: '星星的航、列、宫都空着好几格，那就盯住星星这一格：' },
      { sub: '行有 1、5，列有 3、4，宫里有 2。', say: '行里有一和五，列里有三和四，宫里有二。', tts: '航里有一和五，列里有三和四，宫里有二。' },
      { sub: '只剩 6！第三招，唯一余数！', say: '只剩六！是第三招，唯一余数！', pitch: '+5Hz', pause: 1 }
    ],
    els: [
      shade(G14, [30, 33], HL, [2, '行里'], { out: [3, '只剩'] }),
      shade(G14, [7, 13], HL2, [2, '列里'], { out: [3, '只剩'] }),
      shade(G14, [26], HL3, [2, '宫里'], { out: [3, '只剩'] }),
      board(G14, 0)
    ].concat(nums(G14, P14, 0)).concat([
      slot(G14, ST, 'q14', 0),
      { t: 'think', x: 960, y: 790, at: [0, '哪一招', 0.5], from: 5, pulse: 'q14' },
      fill('q14', [3, '只剩六'], '6')
    ]).concat(candRow(1060, 420, 110, 6, { base: [1, '盯住'], 1: [2, '一和五'], 5: [2, '一和五', 0.3], 3: [2, '三和四'], 4: [2, '三和四', 0.3], 2: [2, '宫里有二'] }, [6, [3, '只剩']], 72)).concat([
      { t: 'stamp', x: 1340, y: 580, s: '第三招：唯一余数', color: RED, size: 56, rot: -3, at: [3, '第三招'] }
    ])
  })

  /* ---------- 15 口诀 ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      { sub: '记住口诀：数独先找突破口，已知最多先下手；', say: '记住口诀：数独先找突破口，已知最多先下手；', tts: '记住口诀：树独先找突破口，已知最多先下手；', rate: '-12%' },
      { sub: '只空一格，缺几填几；盯住一个数，看它宫里能放哪；', say: '只空一格，缺几填几；盯住一个数，看它宫里能放哪；', tts: '只空一格，缺几填几；盯住一个树，看它宫里能放哪；', rate: '-12%' },
      { sub: '盯住一个格，行列宫里划一划，剩下一个就是它。', say: '盯住一个格，行列宫里划一划，剩下一个就是它。', tts: '盯住一个格，航列宫里划一划，剩下一个就是它。', rate: '-12%' }
    ],
    els: [
      { t: 'paper', x: 960, y: 450, w: 1640, h: 520, at: 0 },
      { t: 'chant', x: 960, y: 330, s: '数独先找突破口，已知最多先下手；', color: INK, size: 58, at: [0, '数独'] },
      { t: 'chant', x: 960, y: 450, s: '只空一格，缺几填几；盯住一个数，看它宫里能放哪；', color: BLUE, size: 50, at: 1 },
      { t: 'chant', x: 960, y: 570, s: '盯住一个格，行列宫里划一划，剩下一个就是它。', color: GREEN, size: 50, at: 2 }
    ]
  })

  /* ---------- 16 结尾 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      { sub: '三招都学会了！', say: '三招都学会了！', pitch: '+5Hz' },
      { sub: '想一想：四宫一行加起来是几？六宫一行呢？', say: '想一想：四宫数独，一行四个数加起来是几？六宫数独的一行呢？', tts: '想一想：四宫树独，一航四个树加起来是几？六宫树独的一航呢？', rate: '-6%', pause: 1.5 },
      { sub: '还想玩，就去数独板块：提示用的也是这三招。', say: '还想玩，就去数独板块，卡住了点提示，用的也是这三招。', tts: '还想玩，就去树独板块，卡住了点提示，用的也是这三招。' },
      { sub: '快去练习纸上试试吧！', say: '快去练习纸上，试试吧！' }
    ],
    els: mapEls(0, true).concat([
      { t: 'check', x: MX[0] + 236, y: 575, at: 0, sfx: false },
      { t: 'check', x: MX[1] + 216, y: 575, at: 0, sfx: false },
      { t: 'check', x: MX[2] + 236, y: 575, at: 0, sfx: false },
      lbl(960, 720, '四宫一行加起来是几？六宫呢？', RED, [1, '想一想'], { size: 52, out: [3, 0] }),
      { t: 'tape', x: 960, y: 740, s: '去练习纸上试试吧！', size: 50, at: [3, '练习纸'] }
    ])
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    var nodes = e.slice(10, 13)
    var off = [236, 216, 236]
    nodes.forEach(function (m, k) {
      if (k === n - 1) m.glow = [0, 0.6]
      if (k >= n) m.dim = 0
    })
    for (var k = 0; k < n; k++) e.push({ t: 'check', x: MX[k] + off[k], y: 575, at: k === n - 1 ? [0, 0.6] : 0, sfx: k === n - 1 ? undefined : false })
    var say = ['第一招学会了！可要是找不到只空一格的呢？', '第二招也学会了！要是宫排除也找不到呢？', '三招都学会了！来个挑战！'][n - 1]
    return { tag: '数独 | 学到哪了', beats: [{ sub: say, say: say, pitch: '+5Hz', pause: 0.4 }], els: e }
  }
  /* 0 开场 1 规则 2 六宫 3 地图 4 第一招 5 你来试1 | 6 第二招 7 你来试2 | 8 第三招 9 小心 10 你来试3 | 11 挑战 12 口诀 13 结尾 */
  S.splice(11, 0, mapScene(3))
  S.splice(8, 0, mapScene(2))
  S.splice(6, 0, mapScene(1))

  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · L1 补充 · B15 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 1260, y: 330, s: '数独', size: 130, at: 0 },
      { t: 'txt', x: 1260, y: 520, s: '缺几填几 · 宫排除 · 唯一余数', size: 52, color: RED, font: 'kl', at: 0 },
      shade(G(280, 260, 130), row(G(280, 260, 130), 0), HL, 0),
      board(G(280, 260, 130), 0)
    ].concat(nums(G(280, 260, 130), [1, 0, 3, 4, 3, 4, 0, 0, 0, 1, 4, 0, 4, 0, 0, 1], 0)).concat([star(G(280, 260, 130), 1, 0)])
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
