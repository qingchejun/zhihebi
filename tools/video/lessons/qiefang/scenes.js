/* B16 切方块 · 讲解视频分镜 v1（2026-12-04，课型 trap：一个方法 + 两个陷阱）
 * 规则：方格切成几个长方形（正方形也算），每块正好一个数，数是几这块就几格。
 * 方法 先切数大的：4×4，8 在第 2 行第 1 格，4、4 在右边。8 横着放会包住 4，只能竖着放左边两列；
 *   下面的 4 横条被 8 挡住、竖条包住上面的 4 → 只剩 2 行 2 列；上面的 4 正好剩 4 格。
 *   你来试：0000/0060/0800/0002，★ 在第 4 行第 2 格 → 8 只能竖着放左边两列，★ 在 8 里（题库 qie L1 种子 3）。
 * 陷阱一 一块里只能有一个数：4 在左上角、2 在右上角，4 横着放一排把 2 包进去 → 不行。
 *   你来试：8000/0000/6000/0002，哪个数只有一种切法？8（竖着会包住 6，只能横着放上两行）（题库 xian L1 种子 1）。
 * 陷阱二 形状要想全：左上角的 4 不只有田字，还有横条、竖条 → 3 种。
 *   你来试：0000/0060/0800/0002 圈出 6 → 2 行 3 列两种 + 3 行 2 列一种 = 3 种。
 * 挑战：0800/0000/0302/3000，★ 在第 4 行第 3 格 → 8 横着放上两行，下面两个 3 各一横条，2 竖条 → ★ 在 3 里（题库 qie L2 种子 2）。
 * 每盘切法都用题库的枚举核对过只有一种。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'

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
    var s = o.size || 90
    var html = '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M8 8 L' + (s - 8) + ' ' + (s - 8) + ' M' + (s - 8) + ' 8 L8 ' + (s - 8) + '" fill="none" stroke="' + RED + '" stroke-width="10" stroke-linecap="round"/>'
    return svg(x - s / 2, y - s / 2, s, s, html, at, { draw: true, dur: 0.4, out: o.out })
  }

  /* ---------- 盘：左上角 (x, y)，R 行 C 列，每格 c ---------- */
  function G(x, y, c, R, C) { return { x: x, y: y, c: c, R: R || 4, C: C || 4 } }
  function cx(g, i) { return g.x + (i % g.C + 0.5) * g.c }
  function cy(g, i) { return g.y + (Math.floor(i / g.C) + 0.5) * g.c }
  function board(g, at, o) {
    o = o || {}
    var c = g.c, W = g.C * c, H = g.R * c, d = []
    for (var a = 1; a < g.C; a++) d.push('M' + (4 + a * c) + ' 4 L' + (4 + a * c) + ' ' + (4 + H))
    for (var b = 1; b < g.R; b++) d.push('M4 ' + (4 + b * c) + ' L' + (4 + W) + ' ' + (4 + b * c))
    var html = '<path d="' + d.join(' ') + '" stroke="#b9ad9c" stroke-width="3" stroke-dasharray="10 8" fill="none"/>' +
      '<rect x="4" y="4" width="' + W + '" height="' + H + '" fill="none" stroke="' + INK + '" stroke-width="8"/>'
    return svg(g.x - 4, g.y - 4, W + 8, H + 8, html, at, { out: o.out, anim: 'fade' })
  }
  /* 一块长方形：(r0, c0) 起 h 行 w 列；ok = 粗实线 + 浅底，bad = 红虚线 */
  function blk(g, r0, c0, h, w, color, at, o) {
    o = o || {}
    var W = w * g.c, H = h * g.c
    var bad = o.bad
    var html = '<rect x="6" y="6" width="' + (W - 12) + '" height="' + (H - 12) + '" rx="10" fill="' + (o.fill || (bad ? 'rgba(217,68,58,0.10)' : 'rgba(246,196,70,0.28)')) + '" stroke="' + color + '" stroke-width="' + (bad ? 7 : 9) + '"' + (bad ? ' stroke-dasharray="18 12"' : '') + '/>'
    return svg(g.x + c0 * g.c, g.y + r0 * g.c, W, H, html, at, { out: o.out, anim: 'fade', glow: o.glow })
  }
  function num(g, i, v, color, at, o) {
    o = o || {}
    return { t: 'txt', id: o.id, x: cx(g, i), y: cy(g, i), s: String(v), size: o.size || Math.round(g.c * 0.58), font: 'num', color: color || INK, at: at, out: o.out, glow: o.glow, glow2: o.glow2, overlapOk: true }
  }
  function nums(g, p, at) {
    var e = []
    p.forEach(function (v, i) { if (v) e.push(num(g, i, v, INK, at)) })
    return e
  }
  function star(g, i, at, o) { o = o || {}; return { t: 'txt', x: cx(g, i), y: cy(g, i), s: '★', size: Math.round(g.c * 0.5), font: 'kl', color: ORANGE, at: at, out: o.out, glow: o.glow, overlapOk: true } }
  function ring(g, i, at) {
    var r = g.c * 0.42
    return svg(cx(g, i) - r - 6, cy(g, i) - r - 6, 2 * r + 12, 2 * r + 12, '<circle cx="' + (r + 6) + '" cy="' + (r + 6) + '" r="' + r + '" fill="none" stroke="' + BLUE + '" stroke-width="6"/>', at)
  }
  function digits(s) { return s.split('').map(Number) }

  var S = []

  /* ---------- 0 开场 ---------- */
  S.push({
    tag: null,
    beats: [
      { sub: '小朋友，你好！', say: '小朋友，你好！', pitch: '+5Hz' },
      { sub: '今天玩切方块：把方格切成一块一块的长方形。', say: '今天玩切方块：把方格切成一块一块的长方形。' }
    ],
    els: [
      { t: 'txt', x: 960, y: 200, s: '奥数 · L1 补充 · B16', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 330, s: '切方块', size: 120, at: [0, 0.2] },
      lbl(960, 560, '数是几，这一块就有几格', GREY, [1, '方格'], { size: 52 })
    ]
  })

  /* ---------- 1 规则 ---------- */
  var G1 = G(200, 140, 140)
  var P1 = digits('0000800400000004')
  S.push({
    tag: '规则',
    beats: [
      { sub: '规则：每块是长方形，正方形也算。', say: '规则：每一块都是长方形，正方形也算。' },
      { sub: '每块里正好有一个数，数是几，这块就有几格。', say: '每块里正好有一个数，数是几，这一块就有几格。' },
      { sub: '8 + 4 + 4 = 16，正好是 16 个格子。', say: '八加四加四，等于十六，正好是十六个格子。', pause: 0.5 }
    ],
    els: [board(G1, 0)].concat(nums(G1, P1, 0)).concat([
      blk(G1, 2, 2, 2, 2, GREEN, [1, '这一块'], { out: [2, '八加四'] }),
      lbl(1400, 300, '每块：长方形', INK, [0, '长方形'], { size: 52 }),
      lbl(1400, 410, '每块：正好一个数', INK, [1, '一个数'], { size: 52 }),
      lbl(1400, 520, '数是几，就几格', RED, [1, '数是几'], { size: 52 }),
      lbl(1400, 650, '8 + 4 + 4 = 16', BLUE, [2, '八加四'], { size: 60, font: 'num' })
    ])
  })

  /* ---------- 2 地图 ---------- */
  var MX = [400, 960, 1520]
  function mapEls(at, lit) {
    return [
      node(960, 200, 300, '切方块', INK, at, { size: 52 }),
      { t: 'seg', x1: 960, y1: 245, x2: MX[0], y2: 340, color: GREY, sw: 5, at: lit ? at : [0, '先切'] },
      { t: 'seg', x1: 960, y1: 245, x2: MX[1], y2: 340, color: GREY, sw: 5, at: lit ? at : [1, '陷阱一'] },
      { t: 'seg', x1: 960, y1: 245, x2: MX[2], y2: 340, color: GREY, sw: 5, at: lit ? at : [2, '陷阱二'] },
      node(MX[0], 385, 300, '方法', ORANGE, lit ? at : [0, '先切'], { size: 44 }),
      node(MX[1], 385, 300, '陷阱一', RED, lit ? at : [1, '陷阱一'], { size: 44 }),
      node(MX[2], 385, 300, '陷阱二', RED, lit ? at : [2, '陷阱二'], { size: 44 }),
      flowArrow(MX[0], 430, 520, lit ? at : [0, '数大的']),
      flowArrow(MX[1], 430, 520, lit ? at : [1, '一个数']),
      flowArrow(MX[2], 430, 520, lit ? at : [2, '想全']),
      node(MX[0], 575, 400, '先切数大的', ORANGE, lit ? at : [0, '数大的'], { size: 44 }),
      node(MX[1], 575, 460, '一块只能一个数', RED, lit ? at : [1, '一个数'], { size: 44 }),
      node(MX[2], 575, 400, '形状要想全', RED, lit ? at : [2, '想全'], { size: 44 })
    ]
  }
  S.push({
    tag: '今天学什么',
    beats: [
      { sub: '今天学一个方法：先切数大的。', say: '今天学一个方法：先切数大的。' },
      { sub: '还有两个陷阱。陷阱一：一块里只能有一个数。', say: '还有两个陷阱。陷阱一：一块里只能有一个数。' },
      { sub: '陷阱二：形状要想全。', say: '陷阱二：形状要想全。', pause: 0.4 }
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 方法：先切数大的 ---------- */
  var G3 = G(200, 140, 140)
  S.push({
    tag: '方法 | 先切数大的',
    beats: [
      { sub: '数越大，能放的地方越少，所以先切 8。', say: '数越大，能放的地方越少，所以先切八。' },
      { sub: '8 格可以横着放：2 行 4 列。', say: '八格可以横着放：两行四列。', tts: '八格可以横着放：两杭四列。' },
      { sub: '不行！把 4 也包进去了。', say: '不行！把四也包进去了。', pitch: '+8Hz' },
      { sub: '竖着放：4 行 2 列，左边两列正好！', say: '那就竖着放：四行两列，左边两列，正好！', tts: '那就竖着放：四杭两列，左边两列，正好！' },
      { sub: '下面的 4：横条被 8 挡住，竖条包住上面的 4，', say: '下面的四：横条被八挡住了，竖条又包住上面的四，' },
      { sub: '只能切成 2 行 2 列。剩下 4 格，正好给上面的 4！', say: '只能切成两行两列。剩下四格，正好给上面的四！', tts: '只能切成两杭两列。剩下四格，正好给上面的四！', pause: 0.8 }
    ],
    els: [board(G3, 0)].concat(nums(G3, P1, 0)).concat([
      blk(G3, 0, 0, 2, 4, RED, [1, '横着'], { bad: true, out: [3, '竖着'] }),
      cross(cx(G3, 7), cy(G3, 7), [2, '不行'], { out: [3, '竖着'] }),
      blk(G3, 0, 0, 4, 2, GREEN, [3, '竖着'], { glow: [3, '正好'] }),
      blk(G3, 2, 2, 2, 2, GREEN, [5, '两行两列'], { glow: [5, '两行两列'] }),
      blk(G3, 0, 2, 2, 2, GREEN, [5, '剩下']),
      lbl(1380, 300, '先切 8：8 格怎么放？', ORANGE, [0, '先切'], { size: 50 }),
      lbl(1380, 420, '横着：包住 4 ✗', RED, [2, '不行'], { size: 50 }),
      lbl(1380, 520, '竖着：左边两列 ✓', GREEN, [3, '正好'], { size: 50 }),
      lbl(1380, 640, '再切 4、4', BLUE, [4, '下面'], { size: 50 })
    ])
  })

  /* ---------- 4 方法 · 你来试 ---------- */
  var G4 = G(200, 140, 140)
  var P4 = digits('0000006008000002')
  S.push({
    tag: '方法 | 你来试',
    beats: [
      { sub: '你来试：★ 在数字几的那一块里？', say: '你来试：星星在数字几的那一块里？', rate: '-6%' },
      { sub: '想一想。', say: '想一想。', pause: 5 },
      { sub: '先切 8：横着会包住 6 或 2，竖着靠右包住 6。', say: '先切八：横着放会包住六或者二，竖着靠右又包住六，' },
      { sub: '只能竖着放在左边两列。', say: '只能竖着，放在左边两列。' },
      { sub: '★ 就在 8 那一块里！', say: '星星，就在八那一块里！', pause: 1 }
    ],
    els: [board(G4, 0)].concat(nums(G4, P4, 0)).concat([
      star(G4, 13, 0),
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5 },
      blk(G4, 0, 0, 4, 2, GREEN, [3, '竖着'], { glow: [4, '八那'] }),
      blk(G4, 0, 2, 3, 2, BLUE, [4, '八那'], { fill: 'rgba(63,127,196,0.10)' }),
      blk(G4, 3, 2, 1, 2, BLUE, [4, '八那'], { fill: 'rgba(63,127,196,0.10)' }),
      lbl(1380, 380, '8 别的放法：包住 6 或 2 ✗', RED, [2, '横着'], { size: 44 }),
      lbl(1380, 480, '8 竖着：左边两列 ✓', GREEN, [3, '左边'], { size: 46 }),
      { t: 'stamp', x: 1380, y: 620, s: '★ 在 8 里', color: RED, size: 64, rot: -3, at: [4, '八那'] }
    ])
  })

  /* ---------- 6 陷阱一：一块里只能有一个数 ---------- */
  var G6 = G(200, 140, 140)
  var P6 = digits('4002000000000000')
  S.push({
    tag: '陷阱一 | 一块里只能有一个数',
    beats: [
      { sub: '左上角的 4，横着放一排，行不行？', say: '左上角的四，横着放一排，行不行？' },
      { sub: '不行！把 2 也包进去了。', say: '不行！把二也包进去了。', pitch: '+8Hz' },
      { sub: '一块里只能有一个数，包住别的数的放法要划掉。', say: '一块里只能有一个数，包住了别的数的放法，要划掉。', pause: 0.6 }
    ],
    els: [board(G6, 0)].concat(nums(G6, P6, 0)).concat([
      blk(G6, 0, 0, 1, 4, RED, [0, '横着'], { bad: true }),
      cross(cx(G6, 3), cy(G6, 3), [1, '不行']),
      { t: 'stamp', x: 1400, y: 360, s: '包住了 2！', color: RED, size: 64, rot: -4, at: [1, '包进去'] },
      lbl(1400, 540, '一块里只能有一个数', RED, [2, '一块里'], { size: 54, glow: [2, '划掉'] })
    ])
  })

  /* ---------- 7 陷阱一 · 你来试 ---------- */
  var G7 = G(200, 140, 140)
  var P7 = digits('8000000060000002')
  S.push({
    tag: '陷阱一 | 你来试',
    beats: [
      { sub: '你来试：哪个数只有一种切法？', say: '你来试：哪个数，只有一种切法？', rate: '-6%' },
      { sub: '想一想。', say: '想一想。', pause: 5 },
      { sub: '8 竖着放会包住 6，划掉；只能横着放上面两行。', say: '八竖着放，会包住六，划掉；只能横着放在上面两行。' },
      { sub: '只有一种切法的是 8！先切它。', say: '只有一种切法的，是八！先切它。', pause: 1 }
    ],
    els: [board(G7, 0)].concat(nums(G7, P7, 0)).concat([
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5 },
      blk(G7, 0, 0, 4, 2, RED, [2, '竖着'], { bad: true, out: [2, '横着'] }),
      cross(cx(G7, 8), cy(G7, 8), [2, '包住'], { out: [2, '横着'] }),
      blk(G7, 0, 0, 2, 4, GREEN, [2, '横着'], { glow: [3, '是八'] }),
      lbl(1380, 380, '竖着：包住 6 ✗', RED, [2, '包住'], { size: 50 }),
      lbl(1380, 480, '横着：上面两行 ✓', GREEN, [2, '横着'], { size: 50 }),
      { t: 'stamp', x: 1380, y: 620, s: '只有一种：8', color: RED, size: 60, rot: -3, at: [3, '是八'] }
    ])
  })

  /* ---------- 9 陷阱二：形状要想全 ---------- */
  var G9 = G(200, 140, 140)
  var P9 = digits('4000000000000000')
  S.push({
    tag: '陷阱二 | 形状要想全',
    beats: [
      { sub: '左上角的 4，有几种切法？只有田字一种吗？', say: '左上角的四，有几种切法？只有田字一种吗？' },
      { sub: '不对！田字是一种，', say: '不对！田字是一种，', pitch: '+8Hz' },
      { sub: '横着一条是一种，竖着一条也是一种。', say: '横着一条是一种，竖着一条，也是一种。' },
      { sub: '一共 3 种！形状要想全：横条、竖条、方块。', say: '一共三种！形状要想全：横条、竖条、方块。', pause: 0.6 }
    ],
    els: [board(G9, 0)].concat(nums(G9, P9, 0)).concat([
      blk(G9, 0, 0, 2, 2, GREEN, [1, '田字'], { out: [2, '横着'] }),
      blk(G9, 0, 0, 1, 4, ORANGE, [2, '横着'], { fill: 'rgba(224,154,43,0.18)', out: [2, '竖着'] }),
      blk(G9, 0, 0, 4, 1, BLUE, [2, '竖着'], { fill: 'rgba(63,127,196,0.16)', out: [3, '三种'] }),
      lbl(1380, 300, '① 田字（2 行 2 列）', GREEN, [1, '田字'], { size: 48 }),
      lbl(1380, 400, '② 横条', ORANGE, [2, '横着'], { size: 48 }),
      lbl(1380, 500, '③ 竖条', BLUE, [2, '竖着'], { size: 48 }),
      { t: 'stamp', x: 1380, y: 630, s: '一共 3 种', color: RED, size: 64, rot: -3, at: [3, '三种'] }
    ])
  })

  /* ---------- 10 陷阱二 · 你来试 ---------- */
  var G10 = G(200, 140, 140)
  S.push({
    tag: '陷阱二 | 你来试',
    beats: [
      { sub: '你来试：圆圈里的 6，有几种切法？', say: '你来试：圆圈里的六，有几种切法？', rate: '-6%' },
      { sub: '想一想。', say: '想一想。', pause: 5 },
      { sub: '2 行 3 列：上面两行，左边一种、右边一种；', say: '两行三列：放在上面两行，靠左一种，靠右一种；', tts: '两杭三列：放在上面两杭，靠左一种，靠右一种；' },
      { sub: '3 行 2 列：右边两列一种。别的会包住 8 或 2。', say: '三行两列：右边两列，一种。别的放法，会包住八或者二。', tts: '三杭两列：右边两列，一种。别的放法，会包住八或者二。' },
      { sub: '一共 3 种！', say: '一共三种！', pitch: '+5Hz', pause: 1 }
    ],
    els: [board(G10, 0)].concat(nums(G10, P4, 0)).concat([
      ring(G10, 6, 0),
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5 },
      blk(G10, 0, 0, 2, 3, GREEN, [2, '靠左'], { out: [2, '靠右'] }),
      blk(G10, 0, 1, 2, 3, ORANGE, [2, '靠右'], { fill: 'rgba(224,154,43,0.18)', out: [3, '三行两列'] }),
      blk(G10, 0, 2, 3, 2, BLUE, [3, '三行两列'], { fill: 'rgba(63,127,196,0.16)', out: [4, '三种'] }),
      lbl(1380, 330, '2 行 3 列：2 种', GREEN, [2, '两行三列'], { size: 50 }),
      lbl(1380, 440, '3 行 2 列：1 种', BLUE, [3, '三行两列'], { size: 50 }),
      { t: 'stamp', x: 1380, y: 600, s: '一共 3 种', color: RED, size: 64, rot: -3, at: [4, '三种'] }
    ])
  })

  /* ---------- 12 挑战 ---------- */
  var G12 = G(200, 140, 140)
  var P12 = digits('0800000003023000')
  S.push({
    tag: '挑战 | 整盘切',
    beats: [
      { sub: '挑战：切好以后，★ 在数字几的那一块里？', say: '挑战：切好以后，星星在数字几的那一块里？', rate: '-6%', pause: 5 },
      { sub: '先切 8：竖着放会包住 3，只能横着放上面两行。', say: '先切八：竖着放会包住三，只能横着放在上面两行。' },
      { sub: '下面两个 3，只能各切一条横条；2 竖着放右下角。', say: '下面两个三，只能各切一条横条；二就竖着放在右下角。' },
      { sub: '★ 在下面那个 3 里！', say: '星星，在下面那个三里！', pitch: '+5Hz', pause: 1 }
    ],
    els: [board(G12, 0)].concat(nums(G12, P12, 0)).concat([
      star(G12, 14, 0),
      { t: 'think', x: 960, y: 790, at: [0, '那一块', 0.5], from: 5 },
      blk(G12, 0, 0, 2, 4, GREEN, [1, '横着']),
      blk(G12, 2, 0, 1, 3, ORANGE, [2, '两个三'], { fill: 'rgba(224,154,43,0.16)' }),
      blk(G12, 3, 0, 1, 3, ORANGE, [2, '横条'], { fill: 'rgba(224,154,43,0.16)', glow: [3, '三里'] }),
      blk(G12, 2, 3, 2, 1, BLUE, [2, '右下角'], { fill: 'rgba(63,127,196,0.12)' }),
      lbl(1380, 330, '8：横着放上面两行', GREEN, [1, '横着'], { size: 48 }),
      lbl(1380, 430, '3、3：横条；2：竖着', BLUE, [2, '横条'], { size: 48 }),
      { t: 'stamp', x: 1380, y: 590, s: '★ 在 3 里', color: RED, size: 64, rot: -3, at: [3, '三里'] }
    ])
  })

  /* ---------- 13 口诀 ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      { sub: '记住口诀：数是几，围几格；先切大的和边角；', say: '记住口诀：数是几，围几格；先切大的和边角；', rate: '-12%' },
      { sub: '一块只能一个数，形状要想全。', say: '一块只能一个数，形状要想全。', rate: '-12%' }
    ],
    els: [
      { t: 'paper', x: 960, y: 450, w: 1500, h: 440, at: 0 },
      { t: 'chant', x: 960, y: 380, s: '数是几，围几格；先切大的和边角；', color: INK, size: 60, at: [0, '数是几'] },
      { t: 'chant', x: 960, y: 520, s: '一块只能一个数，形状要想全。', color: RED, size: 60, at: 1 }
    ]
  })

  /* ---------- 14 结尾 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      { sub: '一个方法、两个陷阱，都学会了！', say: '一个方法、两个陷阱，都学会了！', pitch: '+5Hz' },
      { sub: '想一想：4 行 4 列，所有的数加起来是几？', say: '想一想：四行四列的方格切方块，所有的数加起来，一定是几？', tts: '想一想：四杭四列的方格切方块，所有的数加起来，一定是几？', rate: '-6%', pause: 1.5 },
      { sub: '快去练习纸上试试吧！', say: '快去练习纸上，试试吧！' }
    ],
    els: mapEls(0, true).concat([
      { t: 'check', x: MX[0] + 236, y: 575, at: 0, sfx: false },
      { t: 'check', x: MX[1] + 266, y: 575, at: 0, sfx: false },
      { t: 'check', x: MX[2] + 236, y: 575, at: 0, sfx: false },
      lbl(960, 720, '4 行 4 列：所有的数加起来是几？', RED, [1, '想一想'], { size: 52, out: [2, 0] }),
      { t: 'tape', x: 960, y: 740, s: '去练习纸上试试吧！', size: 50, at: [2, '练习纸'] }
    ])
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    var nodes = e.slice(10, 13)
    var off = [236, 266, 236]
    nodes.forEach(function (m, k) {
      if (k === n - 1) m.glow = [0, 0.6]
      if (k >= n) m.dim = 0
    })
    for (var k = 0; k < n; k++) e.push({ t: 'check', x: MX[k] + off[k], y: 575, at: k === n - 1 ? [0, 0.6] : 0, sfx: k === n - 1 ? undefined : false })
    var say = ['方法学会了！可是有两个地方最容易掉坑。', '陷阱一躲过了！再看陷阱二。', '两个陷阱都躲过了！来个挑战！'][n - 1]
    return { tag: '切方块 | 学到哪了', beats: [{ sub: say, say: say, pitch: '+5Hz', pause: 0.4 }], els: e }
  }
  /* 0 开场 1 规则 2 地图 3 方法 4 你来试1 | 5 陷阱一 6 你来试2 | 7 陷阱二 8 你来试3 | 9 挑战 10 口诀 11 结尾 */
  S.splice(9, 0, mapScene(3))
  S.splice(7, 0, mapScene(2))
  S.splice(5, 0, mapScene(1))

  var GC = G(280, 260, 130)
  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · L1 补充 · B16 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 1260, y: 330, s: '切方块', size: 130, at: 0 },
      { t: 'txt', x: 1260, y: 520, s: '先切数大的 · 两个陷阱', size: 52, color: RED, font: 'kl', at: 0 },
      board(GC, 0),
      blk(GC, 0, 0, 4, 2, GREEN, 0),
      blk(GC, 2, 2, 2, 2, GREEN, 0),
      blk(GC, 0, 2, 2, 2, GREEN, 0)
    ].concat(nums(GC, P1, 0))
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
