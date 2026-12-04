/* B18 立体图形：正方体展开图 · 讲解视频分镜 v1（L1 补充第十八课，课型 method：三招，后一招在前一招不够用时出场）
 * 开场直接进题（不提上一课、结尾不预告）。
 * 引入：纸盒剪开铺平（上 / 左前右后 / 下），折回去「前」和「后」碰不到 → 正方体 3 组对面。
 * 知识地图：找对面 → ① 隔一个是对面；隔一个找不到 → ② 剩下两个是对面；能不能折 → ③ 找齐三对才能折。
 * ① 一条线上连着 3 格，两头是对面（左右、前后、上下）；小心：挨着的不是。例题 3 号 → 5 号；你来试 2 号 → 3 号。
 * ② 冲突「1 号横着竖着都没有隔一个」→ 先找两对，剩下两个是第三对：1 和 6；你来试 5 号 → 4 号。
 * ③ 田字不行；一排 5 个，中间那格有两个对面，不行；找齐三对才行。例题三张；你来试一张（某格横竖都隔一个）。
 * 挑战「这次用哪一招？」：3-3 型 1 2 3 / 4 5 6，2 号 → 5 号。口诀 → 地图 → 想一想（一排最多几个）→ 去练习纸。
 * 所有展开图的对面都用题库 js/aoshu-topic-zhengfang.js 的「真的折一折」核过。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'
  var HL = 'rgba(246,196,70,0.45)', HLB = 'rgba(63,127,196,0.22)', HLR = 'rgba(217,68,58,0.20)', HLG = 'rgba(61,154,92,0.22)'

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
  function line2(x1, y1, x2, y2, at) { return { t: 'seg', x1: x1, y1: y1, x2: x2, y2: y2, color: GREY, sw: 5, at: at } }
  function cross(x, y, at, o) {
    var html = '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M14 14 L106 106 M106 14 L14 106" fill="none" stroke="' + RED + '" stroke-width="11" stroke-linecap="round"/>'
    return svg(x - 60, y - 60, 120, 120, html, at, { draw: true, dur: 0.5, out: (o || {}).out })
  }

  /* ---------- 展开图：N = { x, y, c, cells } 左上角 (x, y)，每格 c ---------- */
  function N(x, y, c, cells) { return { x: x, y: y, c: c, cells: cells } }
  function cxy(n, i) { return [n.x + (n.cells[i][0] + 0.5) * n.c, n.y + (n.cells[i][1] + 0.5) * n.c] }
  function netEl(n, lab, at, o) {
    o = o || {}
    var w = 0, h = 0
    n.cells.forEach(function (p) { w = Math.max(w, p[0] + 1); h = Math.max(h, p[1] + 1) })
    var c = n.c, p = []
    n.cells.forEach(function (q) { p.push('<rect x="' + (6 + q[0] * c) + '" y="' + (6 + q[1] * c) + '" width="' + c + '" height="' + c + '" fill="#fffaf0" stroke="' + INK + '" stroke-width="7"/>') })
    return svg(n.x - 6, n.y - 6, w * c + 12, h * c + 12, p.join(''), at, { anim: o.anim || 'pop', glow: o.glow, glow2: o.glow2, out: o.out, dim: o.dim })
  }
  function labs(n, lab, at, o) {
    o = o || {}
    return lab.map(function (s, i) {
      var q = cxy(n, i)
      return lbl(q[0], q[1] + (o.size || n.c * 0.42) * 0.36, s, INK, at, { size: o.size || n.c * 0.42, font: o.font || (/\d/.test(s) ? 'num' : 'kl'), glow: o.glow && o.glow[i], glow2: o.glow2 && o.glow2[i] })
    })
  }
  /* 涂一串格子 */
  function shade(n, idx, color, at, o) {
    o = o || {}
    var xs = [], ys = []
    idx.forEach(function (i) { xs.push(n.cells[i][0]); ys.push(n.cells[i][1]) })
    var x0 = Math.min.apply(null, xs), y0 = Math.min.apply(null, ys), x1 = Math.max.apply(null, xs), y1 = Math.max.apply(null, ys)
    var c = n.c
    var html = idx.map(function (i) {
      return '<rect x="' + ((n.cells[i][0] - x0) * c + 4) + '" y="' + ((n.cells[i][1] - y0) * c + 4) + '" width="' + (c - 8) + '" height="' + (c - 8) + '" fill="' + color + '"/>'
    }).join('')
    return svg(n.x + x0 * c, n.y + y0 * c, (x1 - x0 + 1) * c, (y1 - y0 + 1) * c, html, at, { anim: 'fade', out: o.out })
  }
  /* 对面记号：小符号写在格子右上角 */
  function mark(n, i, s, color, at) {
    var q = cxy(n, i)
    return lbl(q[0] + n.c * 0.29, q[1] - n.c * 0.14, s, color, at, { size: n.c * 0.36 })
  }
  /* 两格之间画一道弧：两头是对面 */
  function arcLink(n, i, j, color, at, o) {
    var a = cxy(n, i), b = cxy(n, j)
    var horiz = Math.abs(a[1] - b[1]) < 1
    var bend = (o && o.bend) || n.c * 0.6
    var x0 = Math.min(a[0], b[0]) - 20, y0 = Math.min(a[1], b[1]) - 20
    var mx = (a[0] + b[0]) / 2 - x0, my = (a[1] + b[1]) / 2 - y0
    var c = horiz ? [mx, my - bend] : [mx + bend, my]
    var w = Math.abs(a[0] - b[0]) + 40 + (horiz ? 0 : bend), h = Math.abs(a[1] - b[1]) + 40
    var oy = horiz ? bend : 0
    var html = '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M' + (a[0] - x0) + ' ' + (a[1] - y0 + oy) + ' Q' + c[0] + ' ' + (c[1] + oy) + ' ' + (b[0] - x0) + ' ' + (b[1] - y0 + oy) + '" fill="none" stroke="' + color + '" stroke-width="7" stroke-linecap="round"/>'
    return svg(x0, y0 - oy, w, h + oy, html, at, { draw: true, dur: 0.6 })
  }
  /* 正方体（前、上、右三个面看得见） */
  function cubeEl(cx, cy, s, labsF, at, o) {
    var d = s * 0.42
    var html = '<polygon points="6,' + (6 + d) + ' ' + (6 + s) + ',' + (6 + d) + ' ' + (6 + s) + ',' + (6 + d + s) + ' 6,' + (6 + d + s) + '" fill="#fffaf0" stroke="' + INK + '" stroke-width="7" stroke-linejoin="round"/>' +
      '<polygon points="6,' + (6 + d) + ' ' + (6 + d) + ',6 ' + (6 + d + s) + ',6 ' + (6 + s) + ',' + (6 + d) + '" fill="#fffaf0" stroke="' + INK + '" stroke-width="7" stroke-linejoin="round"/>' +
      '<polygon points="' + (6 + s) + ',' + (6 + d) + ' ' + (6 + d + s) + ',6 ' + (6 + d + s) + ',' + (6 + s) + ' ' + (6 + s) + ',' + (6 + d + s) + '" fill="#fffaf0" stroke="' + INK + '" stroke-width="7" stroke-linejoin="round"/>' +
      '<text x="' + (6 + s / 2) + '" y="' + (6 + d + s / 2 + 18) + '" font-family="KL" font-size="52" text-anchor="middle" fill="' + INK + '">' + labsF[0] + '</text>' +
      '<text x="' + (6 + s / 2 + d / 2) + '" y="' + (6 + d / 2 + 14) + '" font-family="KL" font-size="40" text-anchor="middle" fill="' + INK + '">' + labsF[1] + '</text>' +
      '<text x="' + (6 + s + d / 2) + '" y="' + (6 + d / 2 + s / 2 + 14) + '" font-family="KL" font-size="40" text-anchor="middle" fill="' + INK + '">' + labsF[2] + '</text>'
    var W = s + d + 12
    return svg(cx - W / 2, cy - W / 2, W, W, html, at, { anim: 'pop', glow: o && o.glow })
  }

  /* 这一课用到的展开图（对面都核过，见文件头） */
  var C141 = function (top, bot) { return [[top, 0], [0, 1], [1, 1], [2, 1], [3, 1], [bot, 2]] }

  var S = []

  /* ---------- 0 开场 ---------- */
  var n0 = N(660, 470, 110, C141(1, 1))
  S.push({
    tag: null,
    beats: [
      { sub: '小朋友，你好！', say: '小朋友，你好！', pitch: '+5Hz' },
      { sub: '今天，我们来研究正方体的展开图！', say: '今天，我们来研究正方体的展开图！' }
    ],
    els: [
      { t: 'txt', x: 960, y: 200, s: '奥数 · L1 补充 · B18', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 330, s: '立体图形：正方体展开图', size: 96, at: [0, 0.2] },
      netEl(n0, null, [1, '展开图'])
    ]
  })

  /* ---------- 1 先想一想：纸盒剪开 ---------- */
  var n1 = N(260, 260, 130, C141(1, 1))
  var L1 = ['上', '左', '前', '右', '后', '下']
  S.push({
    tag: '先想一想',
    beats: [
      { sub: '一个正方体纸盒，剪开、铺平：', say: '一个正方体纸盒，剪开、铺平：' },
      { sub: '6 个正方形连在一起，就是展开图。', say: '六个正方形连在一起，就是展开图。' },
      { sub: '折回去，「前」和「后」会碰到一起吗？', say: '折回去，前和后，会碰到一起吗？', rate: '-6%' },
      { sub: '不会！前和后面对面，叫对面。', say: '不会！前和后面对面，叫对面。', pitch: '+5Hz' },
      { sub: '正方体有 3 组对面：上下、左右、前后。', say: '正方体有三组对面：上下、左右、前后。', pause: 0.6 }
    ],
    els: [
      cubeEl(1450, 420, 300, ['前', '上', '右'], [0, '纸盒'], { glow: [3, '对面'] }),
      netEl(n1, null, [0, '铺平']),
    ].concat(labs(n1, L1, [1, '展开图'], { glow: [null, null, [2, '前和后'], null, [2, '前和后'], null] })).concat([
      { t: 'harrow', x1: 1200, x2: 860, y: 440, color: GREY, at: [0, '剪开'] },
      lbl(1450, 700, '上下 · 左右 · 前后', RED, [4, '三组'], { size: 56 })
    ])
  })

  /* ---------- 2 知识地图 ---------- */
  var MX = [420, 960, 1500]
  function mapEls(at, lit) {
    return [
      node(960, 210, 420, '正方体展开图', INK, at, { size: 50 }),
      line2(960, 252, MX[0], 360, lit ? at : [0, '找对面']),
      line2(960, 252, MX[1], 360, lit ? at : [1, '找不到']),
      line2(960, 252, MX[2], 360, lit ? at : [2, '能不能']),
      node(MX[0], 405, 400, '找对面', BLUE, lit ? at : [0, '找对面'], { size: 42 }),
      node(MX[1], 405, 400, '隔一个找不到', RED, lit ? at : [1, '找不到'], { size: 42 }),
      node(MX[2], 405, 400, '能不能折？', GREEN, lit ? at : [2, '能不能'], { size: 42 }),
      flowArrow(MX[0], 452, 540, lit ? at : [0, '隔一个', 0.2]),
      flowArrow(MX[1], 452, 540, lit ? at : [1, '剩下', 0.2]),
      flowArrow(MX[2], 452, 540, lit ? at : [2, '三对', 0.2]),
      node(MX[0], 595, 400, '① 隔一个是对面', BLUE, lit ? at : [0, '隔一个', 0.2], { size: 40 }),
      node(MX[1], 595, 400, '② 剩下两个是对面', RED, lit ? at : [1, '剩下', 0.2], { size: 40 }),
      node(MX[2], 595, 420, '③ 找齐三对才能折', GREEN, lit ? at : [2, '三对', 0.2], { size: 40 })
    ]
  }
  S.push({
    tag: '今天学什么',
    beats: [
      { sub: '找对面，第一招：隔一个是对面；', say: '找对面，第一招：隔一个是对面；' },
      { sub: '隔一个找不到，第二招：剩下两个是对面；', say: '隔一个找不到，第二招：剩下两个是对面；' },
      { sub: '能不能折成正方体？第三招：找齐三对。', say: '能不能折成正方体？第三招：找齐三对。' }
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 第一招：隔一个 ---------- */
  var n3 = N(300, 230, 140, C141(1, 1))
  S.push({
    tag: '第一招 | 隔一个是对面',
    beats: [
      { sub: '第一招：一条线上连着 3 格，', say: '第一招：一条线上连着三格，' },
      { sub: '中间隔一个，两头就是对面。', say: '中间隔一个，两头就是对面。' },
      { sub: '左、前、右：左和右隔着前，是对面；', say: '左、前、右：左和右，隔着前，是对面；' },
      { sub: '前和后隔着右；上和下隔着前。', say: '前和后，隔着右；上和下，隔着前。' },
      { sub: '小心：挨着的两格，折起来是邻居，不是对面！', say: '小心：挨着的两格，折起来是邻居，不是对面！', pause: 0.6 }
    ],
    els: [
      netEl(n3, null, 0),
      shade(n3, [1, 2, 3], HLB, [2, '左、前、右'], { out: [3, 0] }),
      arcLink(n3, 1, 3, BLUE, [2, '是对面']),
      shade(n3, [2, 3, 4], HLR, [3, '前和后'], { out: [3, '上和下'] }),
      arcLink(n3, 2, 4, RED, [3, '隔着右'], { bend: 160 }),
      shade(n3, [0, 2, 5], HLG, [3, '上和下'], { out: [4, 0] }),
      arcLink(n3, 0, 5, GREEN, [3, '隔着前', 0.2])
    ].concat(labs(n3, L1, 0)).concat([
      shade(n3, [2, 3], HL, [4, '挨着'], {}),
      lbl(1440, 640, '挨着 → 邻居', ORANGE, [4, '邻居'], { size: 54 }),
      lbl(1440, 330, '一线三格，两头对面', BLUE, [1, '两头'], { size: 54 })
    ])
  })

  /* ---------- 4 第一招 · 例题 ---------- */
  var n4 = N(320, 220, 140, C141(3, 1))
  var L4 = ['1', '2', '3', '4', '5', '6']
  S.push({
    tag: '第一招 | 例题',
    beats: [
      { sub: '折成正方体，3 号和几号相对？', say: '折成正方体，三号和几号相对？', rate: '-6%' },
      { sub: '找 3 号所在的那一排：3、4、5 连着，', say: '找三号所在的那一排：三、四、五连着，' },
      { sub: '3 和 5 中间隔着 4：3 号和 **5** 号相对！', say: '三和五，中间隔着四：三号和五号相对！', pitch: '+5Hz', pause: 1 }
    ],
    els: [
      netEl(n4, null, [0, 0.2]),
      shade(n4, [2, 3, 4], HLB, [1, '三、四、五'], {})
    ].concat(labs(n4, L4, [0, 0.2], { glow: [null, null, [0, '三号'], null, [2, '五号'], null] })).concat([
      arcLink(n4, 2, 4, BLUE, [2, '隔着四']),
      { t: 'stamp', x: 1480, y: 560, s: '3 和 5 相对', color: RED, size: 64, rot: -3, at: [2, '相对'] }
    ])
  })

  /* ---------- 5 第一招 · 你来试 ---------- */
  var n5 = N(420, 160, 130, [[1, 0], [0, 1], [1, 1], [1, 2], [2, 2], [1, 3]])
  var L5 = ['6', '1', '2', '4', '5', '3']
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      { sub: '你来试：2 号和几号相对？', say: '你来试：二号和几号相对？', rate: '-6%' },
      { sub: '想一想。', say: '想一想。', pause: 5 },
      { sub: '竖着 2、4、3 连着，隔一个：**3** 号！', say: '竖着二、四、三连着，隔一个：三号！', pause: 1 }
    ],
    els: [
      netEl(n5, null, [0, 0.2]),
      shade(n5, [2, 3, 5], HLB, [2, '竖着'], {})
    ].concat(labs(n5, L5, [0, 0.2], { glow: [null, null, [0, '二号'], null, null, [2, '三号']] })).concat([
      { t: 'slot', id: 'q5', x: 1400, y: 400, size: 220, at: [0, '几号'] },
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q5' },
      fill('q5', [2, '三号'], '3')
    ])
  })

  /* ---------- 7 第二招：冲突 ---------- */
  var n7 = N(320, 220, 140, C141(3, 1))
  S.push({
    tag: '第二招 | 剩下两个是对面',
    beats: [
      { sub: '还是这张图：1 号和几号相对？', say: '还是这张图：一号和几号相对？', rate: '-6%' },
      { sub: '1 号横着、竖着，都没有隔一个的！找不到了！', say: '一号横着、竖着，都没有隔一个的！找不到了！', pitch: '+8Hz' },
      { sub: '第二招：先用隔一个，找出两对：', say: '第二招：先用隔一个，找出两对：' },
      { sub: '2 和 4，3 和 5。用掉了 4 个面，', say: '二和四，三和五。用掉了四个面，' },
      { sub: '剩下 1 和 6：它们就是第三组对面！', say: '剩下一和六：它们，就是第三组对面！', pitch: '+5Hz', pause: 1 }
    ],
    els: [
      netEl(n7, null, [0, 0.2])
    ].concat(labs(n7, L4, [0, 0.2], { glow: [[1, '一号'], null, null, null, null, [4, '一和六']] })).concat([
      lbl(1480, 300, '？', ORANGE, [1, '找不到'], { size: 120 }),
      arcLink(n7, 1, 3, BLUE, [3, '二和四']),
      mark(n7, 1, '○', BLUE, [3, '二和四']), mark(n7, 3, '○', BLUE, [3, '二和四']),
      arcLink(n7, 2, 4, RED, [3, '三和五'], { bend: 160 }),
      mark(n7, 2, '△', RED, [3, '三和五']), mark(n7, 4, '△', RED, [3, '三和五']),
      mark(n7, 0, '☆', GREEN, [4, '剩下']), mark(n7, 5, '☆', GREEN, [4, '剩下']),
      { t: 'stamp', x: 1480, y: 560, s: '1 和 6 相对', color: RED, size: 64, rot: -3, at: [4, '第三组'] }
    ])
  })

  /* ---------- 8 第二招 · 你来试 ---------- */
  var n8 = N(360, 220, 140, C141(0, 3))
  var L8 = ['5', '3', '1', '6', '2', '4']
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      { sub: '你来试：5 号和几号相对？', say: '你来试：五号和几号相对？', rate: '-6%' },
      { sub: '想一想。', say: '想一想。', pause: 5 },
      { sub: '隔一个：3 和 6，1 和 2；剩下 5 和 **4**！', say: '隔一个：三和六，一和二；剩下五和四！', pause: 1 }
    ],
    els: [
      netEl(n8, null, [0, 0.2])
    ].concat(labs(n8, L8, [0, 0.2], { glow: [[0, '五号'], null, null, null, null, [2, '五和四']] })).concat([
      mark(n8, 1, '○', BLUE, [2, '三和六']), mark(n8, 3, '○', BLUE, [2, '三和六']),
      mark(n8, 2, '△', RED, [2, '一和二']), mark(n8, 4, '△', RED, [2, '一和二']),
      mark(n8, 0, '☆', GREEN, [2, '剩下']), mark(n8, 5, '☆', GREEN, [2, '剩下']),
      { t: 'slot', id: 'q8', x: 1500, y: 400, size: 220, at: [0, '几号'] },
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q8' },
      fill('q8', [2, '五和四'], '4')
    ])
  })

  /* ---------- 10 第三招：能不能折 ---------- */
  var nT = N(180, 300, 110, [[0, 0], [1, 0], [0, 1], [1, 1], [2, 1], [3, 1]])
  var nR = N(760, 330, 90, [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [2, 1]])
  var nOK = N(1400, 250, 100, [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [0, 2]])
  S.push({
    tag: '第三招 | 找齐三对才能折',
    beats: [
      { sub: '6 个正方形连在一起，都能折成正方体吗？', say: '六个正方形连在一起，都能折成正方体吗？', rate: '-6%' },
      { sub: '有 4 格围成「田」字，折不起来！', say: '有四格围成田字，折不起来！' },
      { sub: '一排 5 格：中间那格左边隔一个、右边也隔一个，', say: '一排五格：中间那格，左边隔一个、右边也隔一个，' },
      { sub: '有两个对面，不行！', say: '有两个对面，不行！', pitch: '+5Hz' },
      { sub: '第三招：找齐 3 组对面，', say: '第三招：找齐三组对面，' },
      { sub: '每个面只有一个对面，才能折成正方体。', say: '每个面只有一个对面，才能折成正方体。', pause: 0.8 }
    ],
    els: [
      netEl(nT, null, [1, '田字']),
      shade(nT, [0, 1, 2, 3], HLR, [1, '田字'], {}),
      cross(330, 680, [1, '折不起来']),
      netEl(nR, null, [2, '一排']),
      shade(nR, [2], HL, [2, '中间'], {}),
      arcLink(nR, 0, 2, BLUE, [2, '左边']), arcLink(nR, 2, 4, RED, [2, '右边'], { bend: 100 }),
      cross(985, 680, [3, '不行']),
      netEl(nOK, null, [4, '第三招']),
      mark(nOK, 0, '☆', GREEN, [4, '三组']), mark(nOK, 5, '☆', GREEN, [4, '三组']),
      mark(nOK, 1, '○', BLUE, [4, '三组', 0.3]), mark(nOK, 3, '○', BLUE, [4, '三组', 0.3]),
      mark(nOK, 2, '△', RED, [4, '三组', 0.6]), mark(nOK, 4, '△', RED, [4, '三组', 0.6]),
      { t: 'check', x: 1600, y: 640, at: [5, '才能折'] }
    ]
  })

  /* ---------- 11 第三招 · 你来试 ---------- */
  var nB = N(380, 200, 130, [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [3, 2]])
  S.push({
    tag: '第三招 | 你来试',
    beats: [
      { sub: '你来试：这个图形能折成正方体吗？', say: '你来试：这个图形，能折成正方体吗？', rate: '-6%' },
      { sub: '想一想。', say: '想一想。', pause: 5 },
      { sub: '拐角这格：横着隔一个，竖着又隔一个，', say: '拐角这一格：横着隔一个，竖着又隔一个，' },
      { sub: '有两个对面：不能折！', say: '有两个对面：不能折！', pitch: '+5Hz', pause: 1 }
    ],
    els: [
      netEl(nB, null, [0, 0.2]),
      shade(nB, [2], HL, [2, '拐角'], {}),
      arcLink(nB, 0, 2, BLUE, [2, '横着']),
      arcLink(nB, 2, 4, RED, [2, '竖着'], { bend: 110 }),
      { t: 'slot', id: 'q11', x: 1500, y: 400, size: 220, at: [0, '能折'] },
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q11' },
      fill('q11', [3, '不能折'], '<span style="font-size:50%">不能</span>')
    ]
  })

  /* ---------- 13 挑战：3-3 型 ---------- */
  var nC = N(330, 250, 130, [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [4, 1]])
  var LC = ['1', '2', '3', '4', '5', '6']
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      { sub: '挑战：2 号和几号相对？', say: '挑战：二号和几号相对？', rate: '-6%' },
      { sub: '这次，用哪一招？', say: '这次，用哪一招？', rate: '-6%', pause: 5 },
      { sub: '2 号隔一个找不到。先找两对：1 和 3，4 和 6；', say: '二号，隔一个找不到。先找两对：一和三，四和六；' },
      { sub: '剩下 2 和 5：2 号和 **5** 号相对！', say: '剩下二和五：二号和五号相对！', pitch: '+5Hz', pause: 1 }
    ],
    els: [
      netEl(nC, null, [0, 0.2])
    ].concat(labs(nC, LC, [0, 0.2], { glow: [null, [0, '二号'], null, null, [3, '五号'], null] })).concat([
      arcLink(nC, 0, 2, BLUE, [2, '一和三']), mark(nC, 0, '○', BLUE, [2, '一和三']), mark(nC, 2, '○', BLUE, [2, '一和三']),
      arcLink(nC, 3, 5, RED, [2, '四和六']), mark(nC, 3, '△', RED, [2, '四和六']), mark(nC, 5, '△', RED, [2, '四和六']),
      mark(nC, 1, '☆', GREEN, [3, '剩下']), mark(nC, 4, '☆', GREEN, [3, '剩下']),
      { t: 'slot', id: 'q13', x: 1600, y: 330, size: 220, at: [0, '几号'] },
      { t: 'think', x: 1250, y: 790, at: [1, '哪一招', 0.6], from: 5, pulse: 'q13' },
      fill('q13', [3, '五号相对'], '5')
    ])
  })

  /* ---------- 14 口诀 ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      { sub: '记住口诀：一线三格隔一个，两头就是对面；', say: '记住口诀：一线三格隔一个，两头就是对面；', rate: '-10%' },
      { sub: '找到两对剩两个，剩下两个也对面；', say: '找到两对剩两个，剩下两个也对面；', rate: '-10%' },
      { sub: '田字不能有，一面只一对，三对找齐能折成。', say: '田字不能有，一面只一对，三对找齐能折成。', rate: '-10%' }
    ],
    els: [
      { t: 'paper', x: 960, y: 470, w: 1700, h: 520, at: 0 },
      { t: 'chant', x: 960, y: 320, s: '一线三格隔一个，两头就是对面；', color: BLUE, size: 54, at: [0, '一线'] },
      { t: 'chant', x: 960, y: 460, s: '找到两对剩两个，剩下两个也对面；', color: RED, size: 54, at: 1 },
      { t: 'chant', x: 960, y: 600, s: '田字不能有，一面只一对，三对找齐能折成。', color: GREEN, size: 50, at: 2 }
    ]
  })

  /* ---------- 15 结尾 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      { sub: '今天学会了三招！', say: '今天学会了三招！' },
      { sub: '想一想：展开图里，一排最多能有几个正方形？', say: '想一想：展开图里，一排最多能有几个正方形？', rate: '-6%', pause: 1.5 },
      { sub: '快去练习纸上试试吧！', say: '快去练习纸上，试试吧！' }
    ],
    els: mapEls(0, true).concat([
      { t: 'check', x: MX[0] + 226, y: 590, at: 0, sfx: false },
      { t: 'check', x: MX[1] + 246, y: 590, at: 0, sfx: false },
      { t: 'check', x: MX[2] + 246, y: 590, at: 0, sfx: false },
      lbl(960, 760, '展开图里，一排最多能有几个正方形？', RED, [1, '想一想'], { size: 50, out: [2, 0] }),
      { t: 'tape', x: 960, y: 790, s: '去练习纸上试试吧！', size: 50, at: [2, '练习纸'] }
    ])
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    var moves = e.slice(-3)
    var sits = e.slice(4, 7)
    var off = [226, 246, 246]
    moves.forEach(function (m, k) {
      if (k === n - 1) { m.at = [0, '学会']; m.glow = [0, '学会', 0.3] }
      if (k >= n) { m.dim = 0; sits[k].dim = 0 }
    })
    for (var k = 0; k < n; k++) e.push({ t: 'check', x: MX[k] + off[k], y: 590, at: k === n - 1 ? [0, '学会', 0.3] : 0, sfx: k === n - 1 ? undefined : false })
    var say = ['第一招学会了！可是，有时候隔一个找不到……', '第二招也学会了！还剩最后一招。', '三招都学会了！来个挑战！'][n - 1]
    return { tag: '今天学什么 | 学到哪了', beats: [{ sub: say, say: say, pitch: '+5Hz', pause: 0.4 }], els: e }
  }
  /* 0 开场 1 引入 2 地图 3 第一招 4 例题 5 你来试 | 6 第二招 7 你来试 | 8 第三招 9 你来试 | 10 挑战 11 口诀 12 结尾 */
  S.splice(10, 0, mapScene(3))
  S.splice(8, 0, mapScene(2))
  S.splice(6, 0, mapScene(1))

  var nCov = N(240, 520, 120, C141(1, 1))
  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · L1 补充 · B18 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 270, s: '立体图形：正方体展开图', size: 104, at: 0 },
      { t: 'txt', x: 960, y: 410, s: '一线三格隔一个，两头就是对面', size: 56, color: RED, font: 'kl', at: 0 },
      netEl(nCov, null, 0),
      shade(nCov, [1, 2, 3], HLB, 0, {}),
      arcLink(nCov, 1, 3, BLUE, 0)
    ].concat(labs(nCov, L1, 0)).concat([
      { t: 'harrow', x1: 800, x2: 1080, y: 700, color: GREY, at: 0 },
      cubeEl(1380, 690, 280, ['前', '上', '右'], 0)
    ])
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
