/* B19 图形计数：线段、三角形和长方形 · 讲解视频分镜 v1（L1 补充第十九课，课型 method：三招，后一招在前一招不好使时出场）
 * 开场直接进题（不提上一课、结尾不预告）。
 * 引入：小火车由哪些图形拼成、各几个？（正方形 1、长方形 3、三角形 1、圆 6）
 * 知识地图：拼图 → ① 做标记、按顺序；线段 → ② 打枪法；套在一起 → ③ 编号、按块数分类。
 * ① 一种一种数、数过的打勾；你来试：小火车里的正方形（小窗户也算）= 3。
 * ② 冲突「线段叠在一起，勾打不上」→ 打枪法：A、B、C、D 3 + 2 + 1 = 6；你来试 5 个点 4 + 3 + 2 + 1 = 10。
 * ③ 冲突「三角形一个套一个」→ 编号、按块数：扇形 3 块 3 + 2 + 1 = 6；例题 L 形长方形 4 + 3 + 1 = 8（1+2+4 拐弯不算）；你来试扇形 4 块 = 10。
 * 挑战「这次用哪一招？」：A、B、C、D 一条线、D 再拐到 E：6 + 1 = 7（练 6）。
 * 口诀 → 地图 → 想一想（10 个点几条线段：45）→ 去练习纸。答案都和题库 js/aoshu-topic-shutu.js 的算法一致。 */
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
  function line2(x1, y1, x2, y2, at) { return { t: 'seg', x1: x1, y1: y1, x2: x2, y2: y2, color: GREY, sw: 5, at: at } }
  function f(x) { return Math.round(x * 10) / 10 }
  /* 任意多边形（屏幕坐标），fill 可选 */
  function poly(pts, at, o) {
    o = o || {}
    var xs = pts.map(function (p) { return p[0] }), ys = pts.map(function (p) { return p[1] })
    var x0 = Math.min.apply(null, xs) - 8, y0 = Math.min.apply(null, ys) - 8
    var w = Math.max.apply(null, xs) - x0 + 8, h = Math.max.apply(null, ys) - y0 + 8
    var html = '<polygon points="' + pts.map(function (p) { return f(p[0] - x0) + ',' + f(p[1] - y0) }).join(' ') + '" fill="' + (o.fill || 'none') + '" stroke="' + (o.stroke || INK) + '" stroke-width="' + (o.sw === undefined ? 8 : o.sw) + '" stroke-linejoin="round"/>'
    return svg(x0, y0, w, h, html, at, { anim: o.anim || 'fade', glow: o.glow, glow2: o.glow2, out: o.out })
  }
  function rect(x, y, w, h, at, o) { return poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], at, o) }
  function circ(cx, cy, r, at, o) {
    o = o || {}
    return svg(cx - r - 8, cy - r - 8, 2 * r + 16, 2 * r + 16, '<circle cx="' + (r + 8) + '" cy="' + (r + 8) + '" r="' + r + '" fill="' + (o.fill || 'none') + '" stroke="' + INK + '" stroke-width="8"/>', at, { anim: o.anim || 'fade', glow: o.glow, glow2: o.glow2, out: o.out })
  }
  function tick(x, y, at) { return { t: 'check', x: x, y: y, at: at, sfx: false, size: 60 } }
  function seg(x1, y1, x2, y2, at, o) { return { t: 'seg', x1: x1, y1: y1, x2: x2, y2: y2, color: (o && o.color) || INK, sw: (o && o.sw) || 8, at: at } }
  /* 两点之间的弧：画打枪法的连线 */
  function arc(x1, x2, y, h, color, at, o) {
    var mx = (x2 - x1) / 2 + 8, ex = x2 - x1 + 8
    if (h < 0) {
      /* 往下弯：从 y 开始，最低到 y + |h| */
      var d = -h
      var htmlD = '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M8 8 Q' + mx + ' ' + (8 + 2 * d) + ' ' + ex + ' 8" fill="none" stroke="' + color + '" stroke-width="6" stroke-linecap="round"/>'
      return svg(x1 - 8, y - 8, x2 - x1 + 16, d + 16, htmlD, at, { draw: true, dur: 0.5, out: o && o.out })
    }
    var html = '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M8 ' + (h + 8) + ' Q' + mx + ' ' + (8 - h) + ' ' + ex + ' ' + (h + 8) + '" fill="none" stroke="' + color + '" stroke-width="6" stroke-linecap="round"/>'
    return svg(x1 - 8, y - h - 8, x2 - x1 + 16, h + 16, html, at, { draw: true, dur: 0.5, out: o && o.out })
  }

  /* ---------- 小火车：每块单独一个元素，好一个个亮 ---------- */
  function train(cfg, at, o) {
    o = o || {}
    var e = []
    cfg.parts.forEach(function (p, i) {
      var a = at
      var g = o.glow && o.glow[p.k]
      if (p.k === 'rect' || p.k === 'sq') e.push(rect(p.x, p.y, p.w, p.h, a, { glow: g, anim: 'pop' }))
      if (p.k === 'tri') e.push(poly(p.pts, a, { glow: g, anim: 'pop' }))
      if (p.k === 'circ') e.push(circ(p.x, p.y, p.r, a, { glow: g, anim: 'pop' }))
      if (p.k === 'link') e.push(seg(p.x1, p.y, p.x2, p.y, a, { sw: 6 }))
    })
    return e
  }
  function center(p) {
    if (p.k === 'circ') return [p.x, p.y]
    if (p.k === 'tri') return [(p.pts[0][0] + p.pts[1][0] + p.pts[2][0]) / 3, (p.pts[0][1] + p.pts[1][1] + p.pts[2][1]) / 3 + 8]
    return [p.x + p.w / 2, p.y + p.h / 2]
  }
  /* 火车 1：长方形车头（带烟囱）、正方形车厢（三角形屋顶）、长方形车厢，6 个轮子 */
  var T1 = { parts: [
    { k: 'rect', x: 180, y: 450, w: 300, h: 170 }, { k: 'rect', x: 400, y: 350, w: 44, h: 100 },
    { k: 'link', x1: 480, x2: 520, y: 590 },
    { k: 'sq', x: 520, y: 420, w: 200, h: 200 }, { k: 'tri', pts: [[520, 410], [720, 410], [620, 300]] },
    { k: 'link', x1: 720, x2: 760, y: 590 },
    { k: 'rect', x: 760, y: 450, w: 300, h: 170 },
    { k: 'circ', x: 260, y: 660, r: 36 }, { k: 'circ', x: 400, y: 660, r: 36 },
    { k: 'circ', x: 575, y: 660, r: 36 }, { k: 'circ', x: 665, y: 660, r: 36 },
    { k: 'circ', x: 840, y: 660, r: 36 }, { k: 'circ', x: 980, y: 660, r: 36 }
  ] }
  function partsOf(cfg, k) { return cfg.parts.filter(function (p) { return p.k === k }) }

  var S = []

  /* ---------- 0 开场 ---------- */
  S.push({
    tag: null,
    beats: [
      { sub: '小朋友，你好！', say: '小朋友，你好！', pitch: '+5Hz' },
      { sub: '今天，我们来数图形！', say: '今天，我们来数图形！', tts: '今天，我们来蜀图形！' }
    ],
    els: [
      { t: 'txt', x: 960, y: 200, s: '奥数 · L1 补充 · B19', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 330, s: '图形计数：线段、三角形和长方形', size: 88, at: [0, 0.2] },
      lbl(960, 560, '不重复 · 不漏掉', RED, [1, '数图形'], { size: 64 })
    ]
  })

  /* ---------- 1 先想一想：小火车 ---------- */
  S.push({
    tag: '先想一想',
    beats: [
      { sub: '这列小火车，是由哪些图形拼成的？', say: '这列小火车，是由哪些图形拼成的？', rate: '-6%' },
      { sub: '正方形、长方形、三角形、圆，各有几个？', say: '正方形、长方形、三角形、圆，各有几个？', rate: '-6%' },
      { sub: '一下子数，很容易数重、数漏！', say: '一下子数，很容易数重、数漏！', tts: '一下子蜀，很容易蜀虫、蜀漏！', pitch: '+5Hz', pause: 0.6 }
    ],
    els: train(T1, [0, '小火车']).concat([
      lbl(1450, 330, '正方形 ？', INK, [1, '正方形'], { size: 50 }),
      lbl(1450, 420, '长方形 ？', INK, [1, '长方形'], { size: 50 }),
      lbl(1450, 510, '三角形 ？', INK, [1, '三角形'], { size: 50 }),
      lbl(1450, 600, '圆 ？', INK, [1, '圆'], { size: 50 })
    ])
  })

  /* ---------- 2 知识地图 ---------- */
  var MX = [420, 960, 1500]
  function mapEls(at, lit) {
    return [
      node(960, 210, 340, '数图形', INK, at, { size: 50 }),
      line2(960, 252, MX[0], 360, lit ? at : [0, '拼图']),
      line2(960, 252, MX[1], 360, lit ? at : [1, '线段']),
      line2(960, 252, MX[2], 360, lit ? at : [2, '套在一起']),
      node(MX[0], 405, 400, '拼图里各有几个', BLUE, lit ? at : [0, '拼图'], { size: 40 }),
      node(MX[1], 405, 400, '数线段', RED, lit ? at : [1, '线段'], { size: 40 }),
      node(MX[2], 405, 420, '大的套着小的', GREEN, lit ? at : [2, '套在一起'], { size: 40 }),
      flowArrow(MX[0], 452, 540, lit ? at : [0, '做标记']),
      flowArrow(MX[1], 452, 540, lit ? at : [1, '打枪法']),
      flowArrow(MX[2], 452, 540, lit ? at : [2, '编号']),
      node(MX[0], 595, 400, '① 做标记、按顺序', BLUE, lit ? at : [0, '做标记'], { size: 38 }),
      node(MX[1], 595, 400, '② 打枪法', RED, lit ? at : [1, '打枪法'], { size: 38 }),
      node(MX[2], 595, 440, '③ 编号、按块数分类', GREEN, lit ? at : [2, '编号'], { size: 38 })
    ]
  }
  S.push({
    tag: '今天学什么',
    beats: [
      { sub: '拼图里各有几个：第一招，做标记、按顺序；', say: '拼图里各有几个：第一招，做标记、按顺序；' },
      { sub: '数线段：第二招，打枪法；', say: '数线段：第二招，打枪法；', tts: '蜀线段：第二招，打枪法；' },
      { sub: '大的套在一起：第三招，编号、按块数分类。', say: '大的套在一起：第三招，编号、按块数分类。', tts: '大的套在一起：第三招，编号、按块树分类。' }
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 第一招：做标记、按顺序 ---------- */
  var els3 = train(T1, 0)
  var sqs = partsOf(T1, 'sq'), rcs = partsOf(T1, 'rect'), trs = partsOf(T1, 'tri'), cis = partsOf(T1, 'circ')
  sqs.forEach(function (p) { var c = center(p); els3.push(tick(c[0], c[1], [1, '正方形', 0.3])) })
  rcs.slice().sort(function (a, b) { return a.x - b.x || a.y - b.y }).forEach(function (p, i) { var c = center(p); els3.push(tick(c[0], c[1], [2, '长方形', 0.3 + 0.35 * i])) })
  trs.forEach(function (p) { var c = center(p); els3.push(tick(c[0], c[1], [3, '三角形', 0.3])) })
  cis.forEach(function (p, i) { var c = center(p); els3.push(tick(c[0], c[1], [3, '圆', 0.3 + 0.25 * i])) })
  S.push({
    tag: '第一招 | 做标记、按顺序',
    beats: [
      { sub: '第一招：一种一种地数，从左到右，数过的打个勾。', say: '第一招：一种一种地数，从左到右，数过的打个勾。', tts: '第一招：一种一种地蜀，从左到右，蜀过的打个勾。' },
      { sub: '先数正方形：1 个。', say: '先数正方形：一个。' },
      { sub: '再数长方形：车头、烟囱、车厢，3 个。', say: '再数长方形：车头、烟囱、车厢，三个。' },
      { sub: '三角形 1 个，圆 6 个。', say: '三角形一个，圆六个。' },
      { sub: '小心：正方形和长方形，要分开数！', say: '小心：正方形和长方形，要分开数！', pause: 0.6 }
    ],
    els: els3.concat([
      lbl(1450, 330, '正方形 1', BLUE, [1, '一个'], { size: 50 }),
      lbl(1450, 420, '长方形 3', BLUE, [2, '三个'], { size: 50 }),
      lbl(1450, 510, '三角形 1', BLUE, [3, '三角形'], { size: 50 }),
      lbl(1450, 600, '圆 6', BLUE, [3, '圆六个'], { size: 50 })
    ])
  })

  /* ---------- 4 第一招 · 你来试：正方形（小窗户也算） ---------- */
  var T2 = { parts: [
    { k: 'sq', x: 220, y: 400, w: 210, h: 210 }, { k: 'sq', x: 255, y: 440, w: 70, h: 70 },
    { k: 'link', x1: 430, x2: 470, y: 580 },
    { k: 'rect', x: 470, y: 450, w: 320, h: 160 },
    { k: 'link', x1: 790, x2: 830, y: 580 },
    { k: 'sq', x: 830, y: 400, w: 210, h: 210 },
    { k: 'circ', x: 280, y: 650, r: 36 }, { k: 'circ', x: 370, y: 650, r: 36 },
    { k: 'circ', x: 550, y: 650, r: 36 }, { k: 'circ', x: 710, y: 650, r: 36 },
    { k: 'circ', x: 890, y: 650, r: 36 }, { k: 'circ', x: 980, y: 650, r: 36 }
  ] }
  var els4 = train(T2, [0, 0.2])
  partsOf(T2, 'sq').forEach(function (p, i) { var c = center(p); els4.push(tick(c[0] + (i === 0 ? 60 : 0), c[1] + (i === 0 ? 50 : 0), [2, '正方形', 0.3 + 0.35 * i])) })
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      { sub: '你来试：这列小火车里，有几个正方形？', say: '你来试：这列小火车里，有几个正方形？', rate: '-6%' },
      { sub: '想一想。', say: '想一想。', pause: 5 },
      { sub: '两节正方形车厢，再加车头上的小窗户：**3** 个！', say: '两节正方形车厢，再加车头上的小窗户：三个！', pause: 1 }
    ],
    els: els4.concat([
      { t: 'slot', id: 'q4', x: 1500, y: 420, size: 220, at: [0, '几个'] },
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q4' },
      fill('q4', [2, '三个'], '3')
    ])
  })

  /* ---------- 6 第二招：打枪法 ---------- */
  var PX = [300, 620, 900, 1400], LY = 470
  var els6 = [seg(PX[0], LY, PX[3], LY, [0, 0.2])]
  PX.forEach(function (x, i) { els6.push(seg(x, LY - 22, x, LY + 22, [0, 0.2], { sw: 7 })); els6.push(lbl(x, LY + 80, 'ABCD'[i], INK, [0, 0.2], { size: 56, font: 'num' })) })
  S.push({
    tag: '第二招 | 打枪法',
    beats: [
      { sub: '数线段：长的线段包着短的，勾都打不上了！', say: '数线段：长的线段包着短的，勾都打不上了！', tts: '蜀线段：常的线段包着短的，勾都打不上了！', pitch: '+8Hz' },
      { sub: '第二招：打枪法。先固定 A：AB、AC、AD，3 条；', say: '第二招：打枪法。先固定A：AB、AC、AD，三条；', tts: '第二招：打枪法。先固定诶：诶比、诶西、诶第，三条；' },
      { sub: '再固定 B：BC、BD，2 条；', say: '再固定B：BC、BD，两条；', tts: '再固定比：比西、比第，两条；' },
      { sub: '最后固定 C：CD，1 条。', say: '最后固定C：CD，一条。', tts: '最后固定西：西第，一条。' },
      { sub: '3 + 2 + 1 = **6** 条！', say: '三加二加一，等于六条！', pitch: '+5Hz', pause: 0.8 }
    ],
    els: els6.concat([
      arc(PX[0], PX[1], LY - 30, 60, BLUE, [1, 'AB']), arc(PX[0], PX[2], LY - 30, 110, BLUE, [1, 'AC']), arc(PX[0], PX[3], LY - 30, 170, BLUE, [1, 'AD']),
      arc(PX[1], PX[2], LY + 30, -50, RED, [2, 'BC']), arc(PX[1], PX[3], LY + 30, -100, RED, [2, 'BD']),
      arc(PX[2], PX[3], LY - 30, 70, GREEN, [3, 'CD']),
      lbl(1650, 300, '3 条', BLUE, [1, '三条'], { size: 50 }),
      lbl(1650, 380, '2 条', RED, [2, '两条'], { size: 50 }),
      lbl(1650, 460, '1 条', GREEN, [3, '一条'], { size: 50 }),
      { t: 'stamp', x: 960, y: 780, s: '3 + 2 + 1 = 6 条', color: RED, size: 60, rot: -3, at: [4, '等于'] }
    ])
  })

  /* ---------- 7 第二招 · 你来试 ---------- */
  var PX7 = [260, 520, 860, 1080, 1460], LY7 = 430
  var els7 = [seg(PX7[0], LY7, PX7[4], LY7, [0, 0.2])]
  PX7.forEach(function (x, i) { els7.push(seg(x, LY7 - 22, x, LY7 + 22, [0, 0.2], { sw: 7 })); els7.push(lbl(x, LY7 + 80, 'ABCDE'[i], INK, [0, 0.2], { size: 56, font: 'num' })) })
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      { sub: '你来试：5 个点，一共几条线段？', say: '你来试：五个点，一共几条线段？', rate: '-6%' },
      { sub: '想一想。', say: '想一想。', pause: 5 },
      { sub: '4 + 3 + 2 + 1 = **10** 条！', say: '四加三加二加一，等于十条！', pause: 1 }
    ],
    els: els7.concat([
      { t: 'slot', id: 'q7', x: 1640, y: 250, size: 180, at: [0, '几条'] },
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q7' },
      lbl(960, 650, '4 + 3 + 2 + 1', BLUE, [2, '四加'], { size: 56 }),
      fill('q7', [2, '十条'], '10')
    ])
  })

  /* ---------- 9 第三招：编号、按块数（扇形三角形） ---------- */
  var AP = [720, 210], BY = 640, BX = [300, 560, 860, 1140]
  function fan(at, bx) {
    var e = [seg(bx[0], BY, bx[bx.length - 1], BY, at)]
    bx.forEach(function (x) { e.push(seg(AP[0], AP[1], x, BY, at)) })
    return e
  }
  function triHL(i, j, color, at, out) { return poly([AP, [BX[i], BY], [BX[j], BY]], at, { fill: color, sw: 0, out: out }) }
  S.push({
    tag: '第三招 | 编号、按块数分类',
    beats: [
      { sub: '数三角形：大的套着小的，没有一排点可以打枪！', say: '数三角形：大的套着小的，没有一排点可以打枪！', tts: '蜀三角形：大的套着小的，没有一排点可以打枪！', pitch: '+8Hz' },
      { sub: '第三招：给每一小块编号：1、2、3。', say: '第三招：给每一小块编号：一、二、三。' },
      { sub: '一块的：1、2、3，3 个；', say: '一块的：一、二、三，三个；' },
      { sub: '两块的：1 + 2、2 + 3，2 个；', say: '两块的：一加二、二加三，两个；' },
      { sub: '三块的：整个大三角形，1 个。3 + 2 + 1 = **6**！', say: '三块的：整个大三角形，一个。三加二加一，等于六！', pause: 0.8 }
    ],
    els: [
      triHL(0, 1, HLB, [2, '一块的'], [2, '三个', 0.8]), triHL(1, 2, HLB, [2, '二'], [2, '三个', 0.8]), triHL(2, 3, HLB, [2, '三，'], [2, '三个', 0.8]),
      triHL(0, 2, HLR, [3, '一加二'], [3, '二加三']), triHL(1, 3, HLR, [3, '二加三'], [3, '两个', 0.8]),
      triHL(0, 3, HLG, [4, '整个'], [4, '等于'])
    ].concat(fan([0, 0.2], BX)).concat([
      lbl(470, 600, '1', BLUE, [1, '一、'], { size: 52, font: 'num' }),
      lbl(720, 600, '2', BLUE, [1, '二、'], { size: 52, font: 'num' }),
      lbl(950, 600, '3', BLUE, [1, '三。'], { size: 52, font: 'num' }),
      lbl(1500, 300, '一块：3 个', BLUE, [2, '三个'], { size: 48 }),
      lbl(1500, 390, '两块：2 个', RED, [3, '两个'], { size: 48 }),
      lbl(1500, 480, '三块：1 个', GREEN, [4, '一个'], { size: 48 }),
      { t: 'stamp', x: 1500, y: 620, s: '6 个', color: RED, size: 64, rot: -3, at: [4, '等于'] }
    ])
  })

  /* ---------- 10 第三招 · 例题：L 形数长方形 ---------- */
  var R0 = 300, RY = 470, RH = 160, RW = [300, 200, 200]
  var RX = [R0, R0 + RW[0], R0 + RW[0] + RW[1], R0 + RW[0] + RW[1] + RW[2]]
  function blk(i, color, at, out) {
    if (i === 3) return rect(RX[2], RY - RH, RW[2], RH, at, { fill: color, sw: 0, out: out })
    return rect(RX[i], RY, RW[i], RH, at, { fill: color, sw: 0, out: out })
  }
  function span(i, j, color, at, out) { return rect(RX[i], RY, RX[j + 1] - RX[i], RH, at, { fill: color, sw: 0, out: out }) }
  S.push({
    tag: '第三招 | 例题',
    beats: [
      { sub: '下图中有几个长方形？先编号：1、2、3、4。', say: '下图中有几个长方形？先编号：一、二、三、四。', rate: '-6%' },
      { sub: '一块：4 个；两块：1+2、2+3、3+4，3 个；', say: '一块的：四个；两块的：一加二、二加三、三加四，三个；' },
      { sub: '三块的：1 + 2 + 3，1 个。', say: '三块的：一加二加三，一个。' },
      { sub: '小心：1 + 2 + 4 拐了弯，不是长方形！', say: '小心：一加二加四，拐了弯，不是长方形！' },
      { sub: '4 + 3 + 1 = **8** 个！', say: '四加三加一，等于八个！', pitch: '+5Hz', pause: 1 }
    ],
    els: [
      span(0, 1, HLR, [1, '一加二'], [1, '二加三']), span(1, 2, HLR, [1, '二加三'], [1, '三加四']),
      rect(RX[2], RY - RH, RW[2], 2 * RH, [1, '三加四'], { fill: HLR, sw: 0, out: [1, '三个', 0.8] }),
      span(0, 2, HLG, [2, '一加二加三'], [2, '一个', 0.8]),
      rect(R0, RY, RX[3] - R0, RH, 0, {}),
      seg(RX[1], RY, RX[1], RY + RH, 0), seg(RX[2], RY, RX[2], RY + RH, 0),
      rect(RX[2], RY - RH, RW[2], RH, 0, {}),
      lbl((RX[0] + RX[1]) / 2, RY + RH / 2 + 18, '1', BLUE, [0, '一、'], { size: 52, font: 'num' }),
      lbl((RX[1] + RX[2]) / 2, RY + RH / 2 + 18, '2', BLUE, [0, '二、'], { size: 52, font: 'num' }),
      lbl((RX[2] + RX[3]) / 2, RY + RH / 2 + 18, '3', BLUE, [0, '三、'], { size: 52, font: 'num' }),
      lbl((RX[2] + RX[3]) / 2, RY - RH / 2 + 18, '4', BLUE, [0, '四。'], { size: 52, font: 'num' }),
      lbl(1450, 300, '一块：4 个', BLUE, [1, '四个'], { size: 46 }),
      lbl(1450, 380, '两块：3 个', RED, [1, '三个'], { size: 46 }),
      lbl(1450, 460, '三块：1 个', GREEN, [2, '一个'], { size: 46 }),
      lbl(1450, 560, '1 + 2 + 4 ✗', ORANGE, [3, '拐了弯'], { size: 46 }),
      { t: 'stamp', x: 1450, y: 700, s: '8 个', color: RED, size: 64, rot: -3, at: [4, '等于'] }
    ]
  })

  /* ---------- 11 第三招 · 你来试：扇形 4 块 ---------- */
  var BX11 = [300, 480, 700, 930, 1140]
  S.push({
    tag: '第三招 | 你来试',
    beats: [
      { sub: '你来试：这个图里有几个三角形？', say: '你来试：这个图里，有几个三角形？', rate: '-6%' },
      { sub: '想一想。', say: '想一想。', pause: 5 },
      { sub: '4 块：4 + 3 + 2 + 1 = **10** 个！', say: '四块：四加三加二加一，等于十个！', pause: 1 }
    ],
    els: fan([0, 0.2], BX11).concat([
      lbl(390, 600, '1', BLUE, [2, '四块'], { size: 46, font: 'num' }), lbl(590, 600, '2', BLUE, [2, '四块'], { size: 46, font: 'num' }),
      lbl(815, 600, '3', BLUE, [2, '四块'], { size: 46, font: 'num' }), lbl(1035, 600, '4', BLUE, [2, '四块'], { size: 46, font: 'num' }),
      { t: 'slot', id: 'q11', x: 1550, y: 400, size: 220, at: [0, '几个'] },
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q11' },
      fill('q11', [2, '十个'], '10')
    ])
  })

  /* ---------- 13 挑战：拐弯的线段 ---------- */
  var PX13 = [240, 520, 760, 1060], LY13 = 520, EP = [1360, 330]
  var els13 = [seg(PX13[0], LY13, PX13[3], LY13, [0, 0.2]), seg(PX13[3], LY13, EP[0], EP[1], [0, 0.2])]
  PX13.forEach(function (x, i) { els13.push(seg(x, LY13 - 22, x, LY13 + 22, [0, 0.2], { sw: 7 })); els13.push(lbl(x, LY13 + 80, 'ABCD'[i], INK, [0, 0.2], { size: 56, font: 'num' })) })
  els13.push(lbl(EP[0] + 40, EP[1] - 20, 'E', INK, [0, 0.2], { size: 56, font: 'num' }))
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      { sub: '挑战：下图中一共有几条线段？', say: '挑战：下图中，一共有几条线段？', rate: '-6%' },
      { sub: '这次，用哪一招？', say: '这次，用哪一招？', rate: '-6%', pause: 5 },
      { sub: '打枪法：A、B、C、D 一条线，3+2+1=6 条；', say: '打枪法：A、B、C、D在一条线上，三加二加一，六条；', tts: '打枪法：诶、比、西、第在一条线上，三加二加一，六条；' },
      { sub: '拐弯的 DE 1 条。拐了弯的连不成线段：一共 **7** 条！', say: '拐弯的DE一条。拐了弯的连不成线段：一共七条！', tts: '拐弯的第衣一条。拐了弯的连不成线段：一共七条！', pitch: '+5Hz', pause: 1 }
    ],
    els: els13.concat([
      { t: 'slot', id: 'q13', x: 1640, y: 620, size: 200, at: [0, '几条'] },
      { t: 'think', x: 1250, y: 790, at: [1, '哪一招', 0.6], from: 5, pulse: 'q13' },
      lbl(650, 330, '3 + 2 + 1 = 6', BLUE, [2, '六条'], { size: 52 }),
      lbl(1290, 470, '+ 1', RED, [3, '一条'], { size: 56 }),
      fill('q13', [3, '七条'], '7')
    ])
  })

  /* ---------- 14 口诀 ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      { sub: '记住口诀：数图形，不重不漏：做标记，按顺序；', say: '记住口诀：数图形，不重不漏：做标记，按顺序；', rate: '-10%', tts: '记住口诀：蜀图形，不重不漏：做标记，按顺序；' },
      { sub: '线段打枪法，固定一头往后数；', say: '线段打枪法，固定一头往后数；', rate: '-10%', tts: '线段打枪法，固定一头往后蜀；' },
      { sub: '套在一起先编号，一块两块分类数。', say: '套在一起先编号，一块两块分类数。', rate: '-10%', tts: '套在一起先编号，一块两块分类蜀。' }
    ],
    els: [
      { t: 'paper', x: 960, y: 470, w: 1700, h: 520, at: 0 },
      { t: 'chant', x: 960, y: 320, s: '数图形，不重不漏：做标记，按顺序；', color: BLUE, size: 52, at: [0, '数图形'] },
      { t: 'chant', x: 960, y: 460, s: '线段打枪法，固定一头往后数；', color: RED, size: 52, at: 1 },
      { t: 'chant', x: 960, y: 600, s: '套在一起先编号，一块两块分类数。', color: GREEN, size: 52, at: 2 }
    ]
  })

  /* ---------- 15 结尾 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      { sub: '今天学会了三招！', say: '今天学会了三招！' },
      { sub: '想一想：一条线段上有 10 个点，一共几条线段？', say: '想一想：一条线段上有十个点，一共几条线段？', rate: '-6%', pause: 1.5 },
      { sub: '快去练习纸上试试吧！', say: '快去练习纸上，试试吧！' }
    ],
    els: mapEls(0, true).concat([
      { t: 'check', x: MX[0] + 226, y: 590, at: 0, sfx: false },
      { t: 'check', x: MX[1] + 226, y: 590, at: 0, sfx: false },
      { t: 'check', x: MX[2] + 246, y: 590, at: 0, sfx: false },
      lbl(960, 760, '一条线段上有 10 个点，一共几条线段？', RED, [1, '想一想'], { size: 50, out: [2, 0] }),
      { t: 'tape', x: 960, y: 790, s: '去练习纸上试试吧！', size: 50, at: [2, '练习纸'] }
    ])
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    var moves = e.slice(-3)
    var sits = e.slice(4, 7)
    var off = [226, 226, 246]
    moves.forEach(function (m, k) {
      if (k === n - 1) { m.at = [0, '学会']; m.glow = [0, '学会', 0.3] }
      if (k >= n) { m.dim = 0; sits[k].dim = 0 }
    })
    for (var k = 0; k < n; k++) e.push({ t: 'check', x: MX[k] + off[k], y: 590, at: k === n - 1 ? [0, '学会', 0.3] : 0, sfx: k === n - 1 ? undefined : false })
    var say = ['第一招学会了！可是，线段叠在一起怎么办？', '第二招也学会了！还剩最后一招。', '三招都学会了！来个挑战！'][n - 1]
    return { tag: '今天学什么 | 学到哪了', beats: [{ sub: say, say: say, pitch: '+5Hz', pause: 0.4 }], els: e }
  }
  /* 0 开场 1 引入 2 地图 3 第一招 4 你来试 | 5 打枪法 6 你来试 | 7 编号 8 例题 9 你来试 | 10 挑战 11 口诀 12 结尾 */
  S.splice(10, 0, mapScene(3))
  S.splice(7, 0, mapScene(2))
  S.splice(5, 0, mapScene(1))

  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · L1 补充 · B19 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 270, s: '图形计数：线段、三角形和长方形', size: 88, at: 0 },
      { t: 'txt', x: 960, y: 410, s: '线段打枪法，套在一起先编号', size: 56, color: RED, font: 'kl', at: 0 },
      seg(200, 700, 800, 700, 0), seg(200, 678, 200, 722, 0, { sw: 7 }), seg(400, 678, 400, 722, 0, { sw: 7 }), seg(560, 678, 560, 722, 0, { sw: 7 }), seg(800, 678, 800, 722, 0, { sw: 7 }),
      arc(200, 400, 660, 60, BLUE, 0), arc(200, 560, 660, 100, BLUE, 0), arc(200, 800, 660, 150, BLUE, 0),
      seg(1050, 800, 1700, 800, 0), seg(1380, 520, 1050, 800, 0), seg(1380, 520, 1260, 800, 0), seg(1380, 520, 1480, 800, 0), seg(1380, 520, 1700, 800, 0)
    ]
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
