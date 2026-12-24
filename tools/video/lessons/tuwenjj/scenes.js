/* 一下 06 图文代换（进阶）· 讲解视频分镜 v2（2026-12-24 改「先认识乘号」：每份数写前面，3 个 4 相加写 4 × 3；v1 2026-12-22，method 三招 + 乘除铺垫；拆题笔记 docs/xes-2ji/06-图文代换进阶.md）
 * 先想一想：■+■、■−■、■×■、■÷■ 四个得数加起来 16 —— 乘除没学过，先认识；第一招揭晓（■ = 3）。
 * 先认识：4 × 3 是 3 个 4 相加（每排 4 个、有 3 排；竖着看每列 3 个、有 4 列，3 × 4，也是 12）；■ × 3 = 18 → 6；6 ÷ 2、6 ÷ 6 用分苹果讲；■ ÷ ■ = 1，■ − ■ = 0；
 *   你来试 ● × 4 = 20，● + ★ = 12 → ★ = 7。
 * 第一招 先去掉 0 和 1，再从小往大试：开头那道；■ × ■ = 5 个 ■ 相加，▲ − ■ = 6 → 5、11；你来试 四个得数和 25 → 4。
 * 第二招 汉字先定范围（冲突：一个一个试太多）：春+夏+秋 = 6，五个字 19 → 春冬雪 最小 149、最大 394；
 *   你来试 红+黄+蓝 = 24，五个字 35 → 绿红 最大 69。
 * 第三招 表格一条一条推（冲突：算式变成表格）：●▲●／■▲▲／●▲■，行和 10 15 14，列和 13 12 14 → ■▲● = 743；
 *   你来试 ■●■／▲▲▲／●▲■，行和 10 6 11，列和 11 12 4 → ●■▲ = 812。
 * 挑战：东+南+西 = 6，五个字 17 → 北东南 最大 732（用过的数不能再用）。
 * 拓展：lesson.think（学真棒最小，只问不答）。题目都枚举过，答案唯一。
 * 读音：「数」全是名词 → 树；「行」全是行列 → 航；不说「少」。
 * 帮手：eq() 算式（汉字画成方牌）；tbl() 表格（行列高亮、算出来的数写在图形上）；places() 排成几位数；row9() 1～9 卡片。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420', PURPLE = '#8a5cc4'
  var SHC = { '★': ORANGE, '●': BLUE, '▲': GREEN, '■': PURPLE, '◆': RED }

  function B(sub, say, o) {
    var b = { sub: sub, say: say }
    if (o) Object.keys(o).forEach(function (k) { b[k] = o[k] })
    if (/[数行]/.test(say)) b.tts = say.replace(/得数/g, '德树').replace(/数/g, '树').replace(/行/g, '航')
    return b
  }
  function add(at, dt) {
    if (!Array.isArray(at)) return [at, dt]
    if (typeof at[1] === 'string') return [at[0], at[1], (at[2] || 0) + dt]
    return [at[0], (at[1] || 0) + dt]
  }
  function F(s) {
    return String(s).replace(/[★●▲■◆]/g, function (c) { return '<span style="color:' + SHC[c] + ';font-size:' + (c === '●' || c === '■' ? 1.35 : 1.15) + 'em;line-height:1">' + c + '</span>' })
  }
  /* KL 字体的 0 像方块，图形课里会看错：手写体文字里的数字一律换 Num 字体 */
  function N0(s) { return String(s).replace(/\d+/g, '<span style="font-family:Num;font-weight:700;font-size:.92em">$&</span>') }
  function lbl(x, y, s, color, at, o) {
    o = o || {}
    if (!o.font || o.font === 'kl') s = N0(s)
    return { t: 'txt', id: o.id, x: x, y: y, s: F(s), size: o.size || 44, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, glow2: o.glow2, dim: o.dim, move: o.move, overlapOk: true }
  }
  function fill(id, at, val) { return { t: 'fill', id: id, at: at, val: val } }
  function svgc(cx, cy, w, h, html, at, o) {
    o = o || {}
    return { t: 'svg', id: o.id, x: cx, y: cy, w: w, h: h, html: html, at: at, out: o.out, glow: o.glow, glow2: o.glow2, anim: o.anim, dim: o.dim, move: o.move, draw: o.draw, dur: o.dur, overlapOk: true }
  }
  function node(cx, cy, w, text, color, at, o) {
    o = o || {}
    var fs = o.size || 42, h = fs + 34
    var html = '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="14" fill="#fffaf0" stroke="' + color + '" stroke-width="4"/>' +
      '<text x="' + w / 2 + '" y="' + (h / 2 + fs * 0.36) + '" font-family="KL" font-size="' + fs + '" text-anchor="middle" fill="' + INK + '">' + text.replace(/\d+/g, '<tspan font-family="Num" font-weight="700">$&</tspan>') + '</text>'
    var e = svgc(cx, cy, w, h, html, at, { out: o.out, glow: o.glow, anim: 'pop', dim: o.dim })
    e.overlapOk = false
    return e
  }
  function cross(x, y, at, o) {
    return svgc(x, y, 80, 80, '<path d="M8 8L72 72M72 8L8 72" stroke="' + RED + '" stroke-width="10" stroke-linecap="round"/>', at, { anim: 'pop', out: (o || {}).out })
  }
  function think(id, at) { return { t: 'think', x: 960, y: 790, at: at, from: 5, pulse: id } }
  function stamp(x, y, s, at, o) { return { t: 'stamp', x: x, y: y, s: N0(s), color: (o && o.color) || RED, size: (o && o.size) || 60, rot: -6, at: at } }
  function check(x, y, at, sfx) { return { t: 'check', x: x, y: y, at: at, sfx: sfx } }

  function shapeHTML(c, s) {
    if (HAN[c]) return '<rect x="' + s * 0.05 + '" y="' + s * 0.05 + '" width="' + s * 0.9 + '" height="' + s * 0.9 + '" rx="' + s * 0.14 + '" fill="' + HAN[c][0] + '" stroke="' + HAN[c][1] + '" stroke-width="' + Math.max(3, s * 0.05) + '"/><text x="' + s / 2 + '" y="' + s * 0.73 + '" font-family="KL" font-size="' + s * 0.64 + '" text-anchor="middle" fill="' + INK + '">' + c + '</text>'
    var st = ' fill="' + SHC[c] + '" stroke="' + INK + '" stroke-width="' + Math.max(3, s * 0.05) + '" stroke-linejoin="round"'
    if (c === '●') return '<circle cx="' + s / 2 + '" cy="' + s / 2 + '" r="' + s * 0.42 + '"' + st + '/>'
    if (c === '■') return '<rect x="' + s * 0.12 + '" y="' + s * 0.12 + '" width="' + s * 0.76 + '" height="' + s * 0.76 + '" rx="' + s * 0.06 + '"' + st + '/>'
    if (c === '▲') return '<path d="M' + s / 2 + ' ' + s * 0.08 + ' L' + s * 0.93 + ' ' + s * 0.88 + ' L' + s * 0.07 + ' ' + s * 0.88 + ' Z"' + st + '/>'
    if (c === '◆') return '<path d="M' + s / 2 + ' ' + s * 0.05 + ' L' + s * 0.93 + ' ' + s / 2 + ' L' + s / 2 + ' ' + s * 0.95 + ' L' + s * 0.07 + ' ' + s / 2 + ' Z"' + st + '/>'
    var p = []
    for (var i = 0; i < 10; i++) {
      var r = i % 2 ? s * 0.21 : s * 0.48, a = -Math.PI / 2 + i * Math.PI / 5
      p.push((s / 2 + r * Math.cos(a)).toFixed(1) + ' ' + (s * 0.53 + r * Math.sin(a)).toFixed(1))
    }
    return '<path d="M' + p.join(' L') + ' Z"' + st + '/>'
  }

  /* 一条算式：spec 用空格隔开（'▲ + ▲ = 9'），x0 是第一个东西的中心，s 图形大小。
   * o.k = { 序号: {at, out, glow, glow2, dim, move, color} } 改单个；图形间距固定，上下几条能对齐 */
  function P(x0, i, s) { return x0 + i * s * 0.88 }
  function eq(x0, y, spec, at, o) {
    o = o || {}
    var s = o.s || 88, k = o.k || {}
    return spec.split(' ').map(function (c, i) {
      var q = k[i] || {}, x = P(x0, i, s), a = q.at !== undefined ? q.at : at
      var oo = { out: q.out || o.out, glow: q.glow || (SHC[c] ? o.glow : undefined), glow2: q.glow2, dim: q.dim || o.dim, move: q.move, anim: 'pop' }
      if (SHC[c]) return svgc(x, y, s, s, shapeHTML(c, s), a, oo)
      oo.font = 'num'; oo.size = /\d/.test(c) ? s * 0.86 : s * 0.7
      return lbl(x + (/^\d\d$/.test(c) && i ? s * 0.12 : 0), y - s * 0.07, c, q.color || INK, a, oo)
    })
  }
  /* 虚线框框住一条算式的第 i～j 个 */
  function dbox(x0, i, j, y, color, at, o) {
    var s = (o && o.s) || 88, x1 = P(x0, i, s) - s * ((o && o.op) ? 0.3 : 0.6), x2 = P(x0, j, s) + s * 0.6, w = x2 - x1, h = s + 26
    return svgc((x1 + x2) / 2, y, w, h, '<rect x="4" y="4" width="' + (w - 8) + '" height="' + (h - 8) + '" rx="20" fill="none" stroke="' + color + '" stroke-width="6" stroke-dasharray="16 11"/>', at, o)
  }
  var RX = 1430 /* 右边算一算那一列的中心 */
  function w(y, s, color, at, o) { o = o || {}; o.font = 'num'; o.size = o.size || 60; return lbl(o.x || RX, y, s, color, at, o) }

  /* 汉字方牌的颜色：前三个字一组蓝，后两个字一组橙 */
  var HAN = {}
  '春夏秋红黄蓝东南西学而思'.split('').forEach(function (c) { HAN[c] = ['#cfe0f2', BLUE] })
  '冬雪绿紫北中真棒'.split('').forEach(function (c) { HAN[c] = ['#fbe3b5', ORANGE] })
  Object.keys(HAN).forEach(function (c) { SHC[c] = HAN[c][1] })
  function card(x, y, s, at, o) { /* 数字小卡片 */
    o = o || {}
    var W = o.w || 84
    return svgc(x, y, W, W, '<rect x="3" y="3" width="' + (W - 6) + '" height="' + (W - 6) + '" rx="12" fill="' + (o.fill || '#fffaf0') + '" stroke="' + (o.stroke || INK) + '" stroke-width="4"/><text x="' + W / 2 + '" y="' + W * 0.68 + '" font-family="Num" font-weight="700" font-size="' + W * 0.58 + '" text-anchor="middle" fill="' + INK + '">' + s + '</text>', at, { out: o.out, glow: o.glow, glow2: o.glow2, dim: o.dim, anim: 'pop' })
  }
  function box(cx, cy, W, H, color, at, o) {
    return svgc(cx, cy, W, H, '<rect x="4" y="4" width="' + (W - 8) + '" height="' + (H - 8) + '" rx="20" fill="none" stroke="' + color + '" stroke-width="6" stroke-dasharray="16 11"/>', at, o)
  }
  function item(k, x, y, size, at, o) { o = o || {}; return { t: 'item', k: k, x: x, y: y, size: size, at: at, out: o.out, glow: o.glow, dim: o.dim, anim: 'pop', overlapOk: true } }

  /* 表格：g 图形字符，X0、Y0 格子左上角，C 格宽；o.val = { '▲': [锚点, '4'] } 算出来以后把数写在图形上；
   * o.hot = [['r'|'c', 序号, 锚点, 退场]] 高亮一行 / 一列（连外面的和） */
  function tbl(X0, Y0, C, g, rs, cs, at, o) {
    o = o || {}
    var n = g.length, W = n * C, e = [], h = ''
    ;(o.hot || []).forEach(function (q) {
      var r = q[0] === 'r', L = W + C * 0.95
      e.push(svgc(r ? X0 + L / 2 : X0 + (q[1] + 0.5) * C, r ? Y0 + (q[1] + 0.5) * C : Y0 + W - L / 2, r ? L : C, r ? C : L, '<rect x="2" y="2" width="' + ((r ? L : C) - 4) + '" height="' + ((r ? C : L) - 4) + '" rx="16" fill="#ffe27a" opacity="0.75"/>', q[2], { out: q[3], anim: 'fade' }))
    })
    for (var i = 0; i <= n; i++) h += '<path d="M3 ' + (3 + i * C) + 'H' + (W + 3) + 'M' + (3 + i * C) + ' 3V' + (W + 3) + '" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>'
    e.push(svgc(X0 + W / 2, Y0 + W / 2, W + 6, W + 6, h, at, { anim: 'fade' }))
    g.forEach(function (row, r) {
      row.forEach(function (c, k) {
        var x = X0 + (k + 0.5) * C, y = Y0 + (r + 0.5) * C, v = (o.val || {})[c]
        e.push(svgc(x, y, C * 0.74, C * 0.74, shapeHTML(c, C * 0.74), at, { anim: 'pop' }))
        if (v) e.push(lbl(x, y + (c === '▲' ? C * 0.045 : -2), v[1], '#fff', v[0], { font: 'num', size: C * 0.4, anim: 'pop' }))
      })
      e.push(lbl(X0 + W + C * 0.48, Y0 + (r + 0.5) * C, String(rs[r]), INK, o.rAt || at, { font: 'num', size: C * 0.46, glow: o.rGlow }))
    })
    cs.forEach(function (v, k) { e.push(lbl(X0 + (k + 0.5) * C, Y0 - C * 0.46, String(v), INK, o.cAt || at, { font: 'num', size: C * 0.46, glow: o.cGlow })) })
    return e
  }
  /* 几位数：上面数位，中间方牌 / 图形，下面写数 */
  function places(xs, y, chars, names, at, vals, o) {
    var e = []
    chars.forEach(function (c, i) {
      if (names) e.push(lbl(xs[i], y - 82, names[i], GREY, at, { size: 38 }))
      e.push(svgc(xs[i], y, 104, 104, shapeHTML(c, 104), at, { anim: 'pop' }))
      if (vals && vals[i]) e.push(lbl(xs[i], y + 104, vals[i][1], RED, vals[i][0], { font: 'num', size: 88, anim: 'pop', out: (o || {}).out }))
    })
    return e
  }

  var S = [], i, j, xL = 260

  /* ---------- 开场 ---------- */
  S.push({
    tag: null,
    beats: [
      B('小朋友，你好！', '小朋友，你好！', { pitch: '+5Hz' }),
      B('今天学图文代换进阶：图形还会乘和除！', '今天，我们来学图文代换进阶：图形，还会乘和除！')
    ],
    els: [
      { t: 'txt', x: 960, y: 230, s: '奥数 · 数与计算 · 进阶', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 370, s: '图文代换（进阶）', size: 110, at: [0, 0.2] }
    ].concat(eq(450, 640, '■ × ■', [1, '图形'], { s: 130, k: { 1: { color: RED } } })).concat(eq(1240, 640, '■ ÷ ■', [1, '图形', 0.3], { s: 130, k: { 1: { color: RED } } }))
  })

  /* ---------- 先想一想 ---------- */
  var FX = [330, 750, 1170, 1590], OPS = ['+', '−', '×', '÷']
  function four(y, at, k) { /* 四道算式排一排；k[i] = 第 i 道的选项 */
    return [].concat.apply([], FX.map(function (x, i) { var q = (k || {})[i] || {}; return eq(x - 88, y, '■ ' + OPS[i] + ' ■', add(at, i * 0.15), { s: 100, dim: q.dim, glow: q.glow, k: { 1: { color: RED } } }) }))
  }
  S.push({
    tag: '先想一想',
    beats: [
      B('看这四道算式，加减乘除都有！', '看这四道算式，加，减，乘，除，都有！'),
      B('四个得数加起来，是 16。', '四个得数加起来，是十六。'),
      B('■ 是几？', '方块是几？', { rate: '-6%', pause: 0.6 }),
      B('乘号、除号是什么意思？先认识一下！', '乘号，除号，是什么意思？我们先认识一下！', { pitch: '+6Hz' })
    ],
    els: four(340, 0, { 2: { glow: [3, '乘号'] }, 3: { glow: [3, '除号'] } }).concat([
      { t: 'brace', x: 960, y: 470, w: 1500, label: '', color: BLUE, at: [1, 0.2] },
      lbl(960, 545, '四个得数加起来 = 16', BLUE, [1, '加起来'], { size: 60 }),
      lbl(960, 720, '■ = ？', RED, 2, { size: 96, font: 'num' })
    ])
  })

  /* ---------- 先认识 × ---------- */
  var ap = []
  for (i = 0; i < 3; i++) for (j = 0; j < 4; j++) ap.push(item('apple', 330 + j * 120, 275 + i * 130, 96, [0, 0.2 + i * 0.3 + j * 0.05]))
  S.push({
    tag: '先认识 | 乘号',
    beats: [
      B('先认识乘号：3 排苹果，每排 4 个。', '先认识乘号：三排苹果，每排四个。'),
      B('3 个 4 相加，写成 4 × 3，等于 12。', '三个四相加，写成四乘三，等于十二。'),
      B('每排几个写前面，有几排写后面。', '每排几个，写在前面；有几排，写在后面。'),
      B('竖着看：每列 3 个，有 4 列，3 × 4 也是 12！', '竖着看，每列三个，有四列，写成三乘四，也是十二！'),
      B('所以，乘就是几个几相加。', '所以，乘，就是几个几相加。', { pause: 0.6 })
    ],
    els: ap.concat([0, 1, 2].map(function (r) { return box(510, 275 + r * 130, 500, 122, BLUE, [1, 0.15 + r * 0.2], { out: [3, 0] }) }))
      .concat([0, 1, 2, 3].map(function (c) { return box(330 + c * 120, 405, 114, 390, GREEN, [3, 0.3 + c * 0.2]) }))
      .concat([
        w(250, '4 + 4 + 4 = 12', BLUE, [1, '三个四'], { x: 1330 }),
        w(350, '4 × 3 = 12', BLUE, [1, '四乘三'], { x: 1330, size: 76 }),
        lbl(1330, 440, '每排 4 个，有 3 排', BLUE, [2, '每排'], { size: 48 }),
        w(550, '3 × 4 = 12', GREEN, [3, '三乘四'], { x: 1330, size: 76 }),
        lbl(1330, 640, '每列 3 个，有 4 列', GREEN, [3, '每列'], { size: 48 }),
        lbl(960, 760, '× 就是「几个几相加」', RED, [4, '几个几'], { size: 76 })
      ])
  })

  S.push({
    tag: '先认识 | 图形乘几',
    beats: [
      B('■ × 3，就是 3 个 ■ 相加。', '方块乘三，就是三个方块相加。'),
      B('加起来是 18：6 + 6 + 6，■ = **6**！', '加起来是十八：六加六加六，方块等于六！', { pause: 0.8 })
    ],
    els: eq(xL + 300, 300, '■ × 3 = 18', 0, { s: 110, k: { 0: { glow: [0, '方块'] } } })
      .concat(eq(xL + 300, 500, '■ + ■ + ■ = 18', [0, '三个方块'], { s: 110, glow: [0, '三个方块', 0.2] }))
      .concat([w(660, '6 + 6 + 6 = 18', BLUE, [1, '六加六'], { x: 860, size: 72 }), stamp(1420, 660, '■ = 6', [1, '方块等于'], { size: 72 })])
  })

  /* ---------- 先认识 ÷ ---------- */
  var dv = []
  for (i = 0; i < 6; i++) {
    dv.push(item('apple', 300 + i * 130, 270, 96, [0, 0.3 + i * 0.08]))
    dv.push(item('apple', 300 + i * 130, 590, 96, [2, i * 0.05]))
  }
  for (i = 0; i < 3; i++) { dv.push(box(365 + i * 260, 270, 246, 126, BLUE, [1, '每人两个', i * 0.25])); dv.push(item(['kid0', 'kid1', 'kid2'][i], 365 + i * 260, 395, 110, [1, '三个人', i * 0.2])) }
  S.push({
    tag: '先认识 | 除号',
    beats: [
      B('再看除号：除，就是分一分。', '再看除号：除，就是分一分。'),
      B('6 个苹果，每人 2 个，分给 3 个人。', '六个苹果，每人两个，能分给三个人。', { pause: 0.4 }),
      B('每人 6 个呢？只够 1 个人：6 ÷ 6 = **1**！', '每人六个呢？只够一个人！六除以六，等于一！', { pause: 0.8 })
    ],
    els: dv.concat([
      box(625, 590, 780, 126, RED, [2, '六个呢']),
      item('kid3', 625, 725, 120, [2, '一个人']),
      w(300, '6 ÷ 2 = 3', BLUE, [1, '三个人', 0.5], { size: 80 }),
      w(610, '6 ÷ 6 = 1', RED, [2, '六除以'], { size: 80 })
    ])
  })
  S.push({
    tag: '先认识 | 自己和自己',
    beats: [
      B('换成 ■ 也一样：■ ÷ ■ = 1。', '换成方块，也一样：方块除以方块，等于一。'),
      B('自己减自己呢？全拿走了，是 0！', '自己减自己呢？全拿走了，是零！'),
      B('小心！除自己是 1，减自己是 0！', '小心！除自己，是一；减自己，是零！', { pause: 0.6 })
    ],
    els: eq(560, 330, '■ ÷ ■ = 1', [0, 0.2], { s: 130, k: { 1: { color: RED }, 4: { color: RED, glow: [2, '是一'] } } })
      .concat(eq(560, 560, '■ − ■ = 0', [1, '自己'], { s: 130, k: { 1: { color: BLUE }, 4: { at: [1, '是零'], color: BLUE, glow: [2, '是零'] } } }))
      .concat([lbl(1400, 325, '只够分 1 份', RED, [0, '等于一'], { size: 54 }), lbl(1400, 555, '全拿走了', BLUE, [1, '全拿走'], { size: 54 }), lbl(960, 760, '除自己是 1，减自己是 0', ORANGE, [2, '除自己'], { size: 72 })])
  })

  /* ---------- 先认识 · 你来试 ---------- */
  function ask(id, c, at) {
    return [svgc(RX - 170, 330, 110, 110, shapeHTML(c, 110), at, { anim: 'pop' }), w(330, '=', INK, at, { x: RX - 50, size: 76 }), { t: 'slot', id: id, x: RX + 90, y: 330, size: 160, at: at }]
  }
  S.push({
    tag: '先认识 | 你来试',
    beats: [
      B('你来试：★ 代表几？想一想。', '你来试：星星代表几？想一想。', { rate: '-6%', pause: 5 }),
      B('4 个 ● 相加是 20，● = 5；', '四个圆相加，是二十，圆等于五；'),
      B('代进去：12 − 5，★ = **7**！', '代进去：十二减五，星星等于七！', { pause: 1 })
    ],
    els: eq(xL, 290, '● × 4 = 20', 0, { k: { 0: { glow: [1, '四个圆'] } } })
      .concat(eq(xL, 440, '● + ★ = 12', 0, { k: { 2: { glow: [0, '星星'] } } }))
      .concat(ask('qa', '★', 0)).concat([
        think('qa', [0, '想一想', 0.5]),
        w(600, '5 + 5 + 5 + 5 = 20，● = 5', BLUE, [1, '是二十'], { x: 640, size: 54 }),
        w(710, '★ = 12 − 5 = 7', RED, [2, '十二减'], { x: 640, size: 58 }),
        fill('qa', [2, '七'], '7')
      ])
  })

  /* ---------- 知识地图 ---------- */
  var MX = [370, 960, 1550], MC = [BLUE, RED, GREEN]
  var SIT = ['算式里有乘和除', '汉字代表不同的数', '表格里有行和、列和']
  var MOV = ['① 先去掉 0 和 1', '② 先定范围', '③ 一条一条推']
  function mapEls(at, lit) {
    var e = [node(960, 230, 480, '图文代换（进阶）', INK, at, { size: 50 })], sits = [], movs = []
    var kw = [[0, '算式'], [1, '汉字'], [2, '表格']], kw2 = [[0, '先去掉'], [1, '先定'], [2, '一条']]
    for (var i = 0; i < 3; i++) {
      var a = lit ? at : kw[i], b = lit ? at : kw2[i]
      e.push({ t: 'seg', x1: 960, y1: 273, x2: MX[i], y2: 377, color: GREY, sw: 5, at: a })
      var sn = node(MX[i], 420, 500, SIT[i], MC[i], a, { size: 44 }); sits.push(sn); e.push(sn)
      e.push({ t: 'varrow', x: MX[i], y1: 466, y2: 556, color: GREY, at: b })
      var mn = node(MX[i], 605, 440, MOV[i], MC[i], b, { size: 48 }); movs.push(mn); e.push(mn)
    }
    e.sits = sits; e.movs = movs
    return e
  }
  S.push({
    tag: '今天学什么',
    beats: [
      B('算式里有乘和除：先去掉 0 和 1；', '算式里，有乘和除：先去掉零和一；'),
      B('汉字代表不同的数：先定范围；', '汉字，代表不同的数：先定范围；'),
      B('表格里有行和、列和：一条一条推！', '表格里，有每一行、每一列的和：一条一条推！', { pause: 0.4 })
    ],
    els: mapEls(0, false)
  })

  /* ---------- 第一招 ---------- */
  S.push({
    tag: '第一招 | 先去掉零和一',
    beats: [
      B('第一招：先去掉 0 和 1。看开头那道题。', '第一招：先去掉零和一。看开头那道题。'),
      B('减自己是 0，除自己是 1，先拿掉！', '减自己，是零；除自己，是一，先拿掉！'),
      B('16 − 0 − 1，剩下 15。', '十六减零，再减一，剩下十五。'),
      B('就是这两道的得数，加起来是 15。', '就是这两道的得数，加起来是十五。'),
      B('从小往大试！2：4 + 4 = 8，太小了。', '从小往大试！试二：四加四，等于八，太小了。'),
      B('试 3：6 + 9，正好 15！■ = **3**！', '试三：六加九，正好十五！方块等于三！', { pause: 1 })
    ],
    els: four(260, 0, { 0: { glow: [3, '这两道'] }, 1: { glow: [1, '减自己'], dim: [2, 0] }, 2: { glow: [3, '这两道', 0.2] }, 3: { glow: [1, '除自己'], dim: [2, 0] } }).concat([
      w(375, '0', BLUE, [1, '是零'], { x: FX[1], size: 80 }),
      w(375, '1', RED, [1, '是一'], { x: FX[3], size: 80 }),
      w(500, '16 − 0 − 1 = 15', INK, [2, '十六'], { x: 960, size: 66 }),
      w(640, '试 2：2 + 2 = 4，2 × 2 = 4，4 + 4 = 8', GREY, [4, '试二'], { x: 760, size: 54 }),
      lbl(1500, 640, '太小', GREY, [4, '太小'], { size: 54 }),
      w(750, '试 3：3 + 3 = 6，3 × 3 = 9，6 + 9 = 15', RED, [5, '试三'], { x: 760, size: 54 }),
      stamp(1530, 750, '■ = 3', [5, '方块等于'], { size: 64 })
    ])
  })

  S.push({
    tag: '第一招 | 个数一样',
    beats: [
      B('再看这道：■ × ■，等于 5 个 ■ 相加。', '再看这道：方块乘方块，等于五个方块相加。'),
      B('■ × ■，就是「■ 个 ■」相加。', '方块乘方块，就是，方块个方块相加。'),
      B('右边是 5 个，个数一样，■ = **5**！', '右边，是五个，个数一样，方块等于五！'),
      B('代进去：▲ = 6 + 5 = **11**。', '代进去：三角减五等于六，三角是六加五，十一。', { pause: 0.8 })
    ],
    els: eq(xL, 290, '■ × ■ = ■ + ■ + ■ + ■ + ■', 0, { k: { 0: { glow: [1, '方块个'] }, 4: { glow: [2, '五个'] }, 6: { glow: [2, '五个', 0.1] }, 8: { glow: [2, '五个', 0.2] }, 10: { glow: [2, '五个', 0.3] }, 12: { glow: [2, '五个', 0.4] } } })
      .concat(eq(xL, 580, '▲ − ■ = 6', 0, { k: { 0: { glow: [3, '三角'] } } }))
      .concat([
        lbl(P(xL, 1, 88), 405, '■ 个 ■', PURPLE, [1, '方块个'], { size: 50 }),
        dbox(xL, 4, 12, 290, RED, [2, '右边']), lbl(P(xL, 8, 88), 405, '5 个 ■', RED, [2, '五个'], { size: 50 }),
        w(290, '■ = 5', RED, [2, '方块等于'], { x: 1560, size: 74 }),
        w(580, '▲ = 6 + 5 = 11', RED, [3, '六加五'], { x: 1200, size: 66 })
      ])
  })

  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('你来试：四个得数加起来是 25，■ 是几？', '你来试：四个得数加起来是二十五，方块是几？', { rate: '-6%', pause: 5 }),
      B('先拿掉 0 和 1，剩下 24。', '先拿掉零和一，剩下二十四。'),
      B('试 3：6 + 9 = 15，太小；', '试三：六加九，十五，太小；'),
      B('试 4：8 + 16 = 24，■ = **4**！', '试四：八加十六，正好二十四，方块等于四！', { pause: 1 })
    ],
    els: four(260, 0, { 1: { dim: [1, '拿掉'] }, 3: { dim: [1, '拿掉'] } }).concat([
      lbl(700, 400, '四个得数加起来 = 25', BLUE, 0, { size: 56 }),
      svgc(1200, 420, 100, 100, shapeHTML('■', 100), 0, { anim: 'pop' }), w(415, '=', INK, 0, { x: 1300, size: 70 }), { t: 'slot', id: 'q1', x: 1430, y: 425, size: 150, at: 0 },
      think('q1', [0, '是几', 0.4]),
      w(550, '25 − 0 − 1 = 24', INK, [1, '剩下'], { x: 700, size: 56 }),
      w(655, '试 3：6 + 9 = 15　太小', GREY, [2, '试三'], { x: 700, size: 54 }),
      w(760, '试 4：8 + 16 = 24', RED, [3, '试四'], { x: 700, size: 58 }),
      fill('q1', [3, '方块等于', 0.3], '4')
    ])
  })

  /* ---------- 第二招 ---------- */
  function row9(y, at, o) { /* 1～9 一排卡片，o[n] 单张选项 */
    var e = []
    for (var n = 1; n <= 9; n++) e.push(card(520 + (n - 1) * 110, y, n, add(at, n * 0.05), (o || {})[n]))
    return e
  }
  S.push({
    tag: '第二招 | 先定范围',
    beats: [
      B('这回是汉字！5 个字，是 5 个不同的数，', '这回是汉字！五个字，代表五个不同的数，'),
      B('都在 1～9 里。一个一个试？太多啦！', '都在一到九里面。一个一个试？太多啦！', { pitch: '+6Hz' }),
      B('第二招：先定范围。看前三个字，和是 6。', '第二招：先定范围。看前三个字，加起来是六。'),
      B('最小的三个数，1 + 2 + 3，正好是 6！', '最小的三个数，一加二加三，正好是六！'),
      B('所以春、夏、秋，只能是 1、2、3！', '所以，春，夏，秋，只能是一，二，三！', { pause: 0.5 }),
      B('和是 24 呢？那就是最大的 7、8、9！', '要是加起来是二十四呢？那就是最大的，七，八，九！', { pause: 0.5 })
    ],
    els: eq(xL, 270, '春 + 夏 + 秋 = 6', 0, { k: { 0: { glow: [2, '前三个'], glow2: [4, '春'] }, 2: { glow: [2, '前三个', 0.15], glow2: [4, '夏'] }, 4: { glow: [2, '前三个', 0.3], glow2: [4, '秋'] } } })
      .concat(eq(xL, 410, '春 + 夏 + 秋 + 冬 + 雪 = 19', 0))
      .concat(row9(590, [1, '一到九'], { 1: { glow: [3, '一加'] }, 2: { glow: [3, '二加'] }, 3: { glow: [3, '三，#2'] }, 7: { glow: [5, '七'] }, 8: { glow: [5, '八'] }, 9: { glow: [5, '九'] } }))
      .concat([
        box(630, 590, 324, 116, BLUE, [3, '最小']), box(1290, 590, 324, 116, RED, [5, '最大']),
        w(715, '1 + 2 + 3 = 6', BLUE, [3, '正好'], { x: 630, size: 54 }),
        w(715, '7 + 8 + 9 = 24', RED, [5, '最大', 0.3], { x: 1290, size: 54 }),
        lbl(1330, 265, '只能是 1、2、3', BLUE, [4, '只能'], { size: 62 })
      ])
  })

  S.push({
    tag: '第二招 | 算另外两个字',
    beats: [
      B('5 个字的和是 19，去掉前三个的 6，', '五个字加起来是十九，去掉前三个的六，'),
      B('冬 + 雪 = 13。', '冬加雪，等于十三。'),
      B('1、2、3 用掉了，剩下的数里凑 13：', '一，二，三，用掉了。在剩下的数里，凑十三：'),
      B('4 和 9、5 和 8、6 和 7，有三对！', '四和九，五和八，六和七，有三对！', { pause: 0.8 })
    ],
    els: eq(xL, 260, '春 + 夏 + 秋 + 冬 + 雪 = 19', 0, { k: { 6: { glow: [1, '冬'] }, 8: { glow: [1, '雪'] } } })
      .concat([
        dbox(xL, 0, 4, 260, BLUE, [0, '前三个']), w(355, '6', BLUE, [0, '前三个', 0.3], { x: P(xL, 2, 88), size: 64 }),
        w(400, '冬 + 雪 = 19 − 6 = 13', RED, [1, '冬'], { x: 1240, size: 62, font: 'kl' })
      ])
      .concat([['4 9', 850, 1400, 150, '四和九', RED], ['5 8', 960, 1290, 100, '五和八', ORANGE], ['6 7', 1070, 1180, 50, '六和七', GREEN]].map(function (q) {
        var W = q[2] - q[1]
        return svgc((q[1] + q[2]) / 2, 688 + q[3] / 2, W + 20, q[3] + 10, '<path class="ap" pathLength="1" d="M10 4 C10 ' + q[3] * 1.3 + ' ' + (W + 10) + ' ' + q[3] * 1.3 + ' ' + (W + 10) + ' 4" fill="none" stroke="' + q[5] + '" stroke-width="7" stroke-linecap="round"/>', [3, q[4]], { draw: true, dur: 0.5 })
      }))
      .concat(row9(630, 0, { 1: { dim: [2, '用掉'] }, 2: { dim: [2, '用掉'] }, 3: { dim: [2, '用掉'] }, 4: { glow: [3, '四和'] }, 9: { glow: [3, '四和'] }, 5: { glow: [3, '五和'] }, 8: { glow: [3, '五和'] }, 6: { glow: [3, '六和'] }, 7: { glow: [3, '六和'] } }))
  })

  var HX = [620, 800, 980], HW = ['百位', '十位', '个位']
  S.push({
    tag: '第二招 | 求最小',
    beats: [
      B('「春冬雪」这个三位数，最小是几？', '春，冬，雪，排成一个三位数，最小是几？', { rate: '-6%' }),
      B('要最小，百位先放最小的：春 = 1。', '要最小，百位先放最小的：春，等于一。'),
      B('十位也放能放的最小的：冬 = 4。', '十位，也放能放的最小的：冬，等于四。'),
      B('那雪呢？13 − 4，只能是 9：**149**！', '那雪呢？十三减四，只能是九：一百四十九！', { pause: 1 }),
      B('要最大，就从最大的放起：**394**！', '要最大，就从最大的放起：三百九十四！', { pause: 0.6 })
    ],
    els: places(HX, 350, ['春', '冬', '雪'], HW, 0, [[[1, '等于一'], '1'], [[2, '等于四'], '4'], [[3, '只能是'], '9']])
      .concat([
        lbl(1400, 280, '春：1、2、3', BLUE, [1, 0], { size: 56 }),
        lbl(1400, 380, '冬、雪：4 和 9', ORANGE, [2, 0], { size: 56 }), lbl(1455, 450, '5 和 8，6 和 7', ORANGE, [2, 0.1], { size: 56 }),
        lbl(330, 455, '最小', RED, [1, '要最小'], { size: 64 }),
        lbl(330, 640, '最大', GREEN, [4, '要最大'], { size: 64 }),
        w(640, '3', GREEN, [4, '三百'], { x: HX[0], size: 88 }), w(640, '9', GREEN, [4, '九十'], { x: HX[1], size: 88 }), w(640, '4', GREEN, [4, '四！'], { x: HX[2], size: 88 }),
        lbl(1400, 570, '雪 = 13 − 4 = 9', RED, [3, '十三减'], { size: 56 }),
        lbl(960, 780, '高位先放，一位一位定', ORANGE, [4, '最大的放起', 0.5], { size: 64 })
      ])
  })

  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('你来试：「绿红」这个两位数，最大是几？', '你来试：绿，红，排成一个两位数，最大是几？', { rate: '-6%', pause: 5 }),
      B('和是 24：红、黄、蓝是 7、8、9。', '加起来是二十四：红，黄，蓝，是七，八，九。'),
      B('绿 + 紫 = 11，剩下的数里只有 5 和 6。', '绿加紫，等于十一，剩下的数里，只有五和六。'),
      B('十位放 6，个位放 9：最大是 **69**！', '十位放六，个位放九：最大是六十九！', { pause: 1 })
    ],
    els: eq(200, 280, '红 + 黄 + 蓝 = 24', 0, { s: 84, k: { 0: { glow: [1, '红'] }, 2: { glow: [1, '黄'] }, 4: { glow: [1, '蓝'] } } })
      .concat(eq(200, 420, '红 + 黄 + 蓝 + 绿 + 紫 = 35', 0, { s: 84, k: { 6: { glow: [2, '绿'] }, 8: { glow: [2, '紫'] } } }))
      .concat(places([1290, 1420], 320, ['绿', '红'], ['十位', '个位'], 0))
      .concat([
        { t: 'slot', id: 'q2', x: 1600, y: 320, size: 160, at: 0 },
        lbl(1600, 215, '最大', RED, 0, { size: 40 }),
        lbl(560, 497, '五个字代表 1～9 里五个不同的数', GREY, 0, { size: 38 }),
        think('q2', [0, '最大是几', 0.6]),
        lbl(560, 560, '红、黄、蓝：7、8、9', BLUE, [1, '是七'], { size: 56 }),
        lbl(560, 660, '绿 + 紫 = 35 − 24 = 11', ORANGE, [2, '等于十一'], { size: 54 }),
        lbl(560, 755, '绿、紫：5 和 6', ORANGE, [2, '只有'], { size: 56 }),
        w(430, '6', RED, [3, '十位'], { x: 1290, size: 84 }), w(430, '9', RED, [3, '个位'], { x: 1420, size: 84 }),
        fill('q2', [3, '六十九'], '69')
      ])
  })

  /* ---------- 第三招 ---------- */
  var G1 = [['●', '▲', '●'], ['■', '▲', '▲'], ['●', '▲', '■']], X3 = 250, Y3 = 290, C3 = 130
  S.push({
    tag: '第三招 | 先找一种图形的',
    beats: [
      B('算式不见了，变成表格啦！', '算式不见了，变成表格啦！', { pitch: '+6Hz' }),
      B('右边的数，是这一行加起来的和；', '右边的数，是这一行加起来的和；'),
      B('上面的数，是这一列加起来的和。', '上面的数，是这一列加起来的和。'),
      B('第三招：先找只有一种图形的行或列。', '第三招：先找，只有一种图形的行，或列。'),
      B('第二列全是 ▲：3 个 ▲ 是 12，▲ = **4**！', '第二列，全是三角！三个三角是十二，三角等于四！', { pause: 0.8 })
    ],
    els: tbl(X3, Y3, C3, G1, [10, 15, 14], [13, 12, 14], 0, { rAt: [1, 0], cAt: [2, 0], hot: [['r', 0, [1, '这一行'], [2, 0]], ['c', 0, [2, '这一列'], [3, 0]], ['c', 1, [4, 0.1]]] }).concat([
      lbl(1290, 300, '右边：一行的和', BLUE, [1, '这一行'], { size: 56 }),
      lbl(1290, 390, '上面：一列的和', GREEN, [2, '这一列'], { size: 56 }),
      lbl(1290, 510, '先找只有一种图形的', ORANGE, [3, '先找'], { size: 60 }),
      w(620, '4 + 4 + 4 = 12', BLUE, [4, '三个三角'], { x: 1290 }),
      stamp(1290, 750, '▲ = 4', [4, '三角等于'], { size: 68 })
    ])
  })
  S.push({
    tag: '第三招 | 一条一条推',
    beats: [
      B('把 ▲ = 4 代进别的行，接着推。', '把三角等于四，代进别的行，接着推。'),
      B('第一行：10 − 4 = 6，这是两个 ● 的！', '第一行：十减四，等于六。小心，这是两个圆的！'),
      B('3 + 3 = 6，● = **3**。', '三加三等于六，圆等于三。'),
      B('第二行：15 − 4 − 4 = 7，■ = **7**。', '第二行：十五减四，再减四，方块等于七。'),
      B('用第三行验一验：3 + 4 + 7 = 14，对！', '用第三行验一验：三加四加七，十四，对！'),
      B('■▲● 排成三位数，就是 **743**！', '方块，三角，圆，排成三位数，就是七百四十三！', { pause: 1 })
    ],
    els: tbl(X3, Y3, C3, G1, [10, 15, 14], [13, 12, 14], 0, { val: { '▲': [[0, '代进'], '4'], '●': [[2, '圆等于'], '3'], '■': [[3, '方块等于'], '7'] }, hot: [['r', 0, [1, 0.1], [3, 0]], ['r', 1, [3, 0.1], [4, 0]], ['r', 2, [4, 0.1], [5, 0]]] }).concat([
      w(270, '● + ● = 10 − 4 = 6', BLUE, [1, '十减'], { x: 1290, size: 56 }),
      w(360, '● = 3', RED, [2, '圆等于'], { x: 1290, size: 62 }),
      w(450, '■ = 15 − 4 − 4 = 7', RED, [3, '十五'], { x: 1290, size: 58 }),
      w(540, '3 + 4 + 7 = 14', GREEN, [4, '三加四'], { x: 1290, size: 56 }), check(1560, 535, [4, '对'])
    ]).concat(places([1130, 1290, 1450], 660, ['■', '▲', '●'], null, [5, 0], [[[5, '七百'], '7'], [[5, '四十'], '4'], [[5, '三！#3'], '3']]))
  })
  var G2 = [['■', '●', '■'], ['▲', '▲', '▲'], ['●', '▲', '■']]
  S.push({
    tag: '第三招 | 你来试',
    beats: [
      B('你来试：●■▲ 排成的三位数是几？', '你来试：圆，方块，三角，排成的三位数，是几？', { rate: '-6%', pause: 5 }),
      B('第二行全是 ▲：3 个是 6，▲ = 2。', '第二行，全是三角：三个是六，三角等于二。'),
      B('第二列：12 − 2 − 2，● = 8。', '第二列：十二减二，再减二，圆等于八。'),
      B('第一行：10 − 8 = 2，两个 ■，■ = 1。', '第一行：十减八，等于二，是两个方块，方块等于一。'),
      B('按顺序排好，是 **812**！', '按顺序排好，是八百一十二！', { pause: 1 })
    ],
    els: tbl(X3, Y3, C3, G2, [10, 6, 11], [11, 12, 4], 0, { val: { '▲': [[1, '三角等于'], '2'], '●': [[2, '圆等于'], '8'], '■': [[3, '方块等于'], '1'] }, hot: [['r', 1, [1, 0.1], [2, 0]], ['c', 1, [2, 0.1], [3, 0]], ['r', 0, [3, 0.1], [4, 0]]] })
      .concat(places([1050, 1180, 1310], 320, ['●', '■', '▲'], null, 0)).concat([
        w(320, '=', INK, 0, { x: 1410, size: 70 }), { t: 'slot', id: 'q3', x: 1550, y: 320, size: 190, at: 0 },
        think('q3', [0, '是几', 0.4]),
        w(480, '▲ + ▲ + ▲ = 6，▲ = 2', GREEN, [1, '三个是六'], { x: 1300, size: 54 }),
        w(575, '● = 12 − 2 − 2 = 8', BLUE, [2, '十二减'], { x: 1300, size: 54 }),
        w(670, '■ + ■ = 10 − 8 = 2，■ = 1', PURPLE, [3, '十减'], { x: 1300, size: 54 }),
        fill('q3', [4, '八百'], '<span style="font-size:80%">812</span>')
      ])
  })

  /* ---------- 挑战 ---------- */
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('挑战：「北东南」最大是几？用哪一招？', '挑战：北，东，南，排成三位数，最大是几？用哪一招？', { rate: '-6%', pause: 5 }),
      B('第二招，先定范围：东、南、西是 1、2、3。', '用第二招，先定范围：东，南，西，是一，二，三。'),
      B('北 + 中 = 11，4 和 7、5 和 6 都行。', '北加中，等于十一：四和七，或者，五和六。'),
      B('百位放最大的 7，十位放 3；', '百位，放最大的，七；十位，放三；'),
      B('3 用过了，个位只能放 2：**732**！', '三用过了，个位，只能放二：七百三十二！', { pause: 1 })
    ],
    els: eq(200, 280, '东 + 南 + 西 = 6', 0, { s: 84, k: { 0: { glow: [1, '东'] }, 2: { glow: [1, '南'] }, 4: { glow: [1, '西'] } } })
      .concat(eq(200, 420, '东 + 南 + 西 + 北 + 中 = 17', 0, { s: 84, k: { 6: { glow: [2, '北'] }, 8: { glow: [2, '中'] } } }))
      .concat(places([1210, 1330, 1450], 320, ['北', '东', '南'], HW, 0)).concat([
        { t: 'slot', id: 'q4', x: 1640, y: 320, size: 180, at: 0 }, lbl(1640, 205, '最大', RED, 0, { size: 40 }),
        lbl(560, 497, '五个字代表 1～9 里五个不同的数', GREY, 0, { size: 38 }),
        think('q4', [0, '哪一招', 0.5]),
        lbl(560, 560, '东、南、西：1、2、3', BLUE, [1, '是一'], { size: 56 }),
        lbl(560, 660, '北 + 中 = 17 − 6 = 11', ORANGE, [2, '等于十一'], { size: 54 }),
        lbl(560, 755, '4 和 7，5 和 6', ORANGE, [2, '四和'], { size: 56 }),
        w(430, '7', RED, [3, '七；'], { x: 1210, size: 84 }), w(430, '3', RED, [3, '放三'], { x: 1330, size: 84 }), w(430, '2', RED, [4, '放二'], { x: 1450, size: 84 }),
        lbl(1330, 560, '用过的数，不能再用', GREY, [4, '用过'], { size: 54 }),
        fill('q4', [4, '七百'], '<span style="font-size:80%">732</span>')
      ])
  })

  /* ---------- 口诀 ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      B('记住口诀：', '记住口诀：'),
      B('乘是几个几相加，', '乘是几个几相加，', { rate: '-15%' }),
      B('自己减自己是 0，除自己是 1；', '自己减自己，是零；除自己，是一；', { rate: '-15%' }),
      B('三个数和是 6，只能 1、2、3；', '三个数，和是六，只能一，二，三；', { rate: '-15%' }),
      B('表格先找一种图，一行一列往下推。', '表格先找一种图，一行一列，往下推。', { rate: '-15%' })
    ],
    els: [
      { t: 'paper', x: 960, y: 490, w: 1500, h: 620, at: 0 },
      { t: 'chant', x: 960, y: 280, s: '乘是几个几相加，', color: BLUE, size: 56, at: 1 },
      { t: 'chant', x: 960, y: 410, s: '自己减自己是零，除自己是一；', color: BLUE, size: 56, at: 2 },
      { t: 'chant', x: 960, y: 550, s: '三个数和是六，只能一二三；', color: RED, size: 56, at: 3 },
      { t: 'chant', x: 960, y: 690, s: '表格先找一种图，一行一列往下推。', color: GREEN, size: 56, at: 4 }
    ]
  })

  /* ---------- 结尾 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      B('去掉 0 和 1、定范围、一条条推，都会了！', '去掉零和一，先定范围，一条一条推，都学会了！'),
      B('想一想：「学真棒」最小是几？', '想一想：学，真，棒，排成三位数，最小是几？', { rate: '-6%', pause: 1.5 }),
      B('快去练习纸上试试吧！', '快去练习纸上，试试吧！')
    ],
    els: mapEls(0, true).map(function (e) { e.out = [1, 0]; return e })
      .concat(MX.map(function (x) { var c = check(x + 235, 600, 0, false); c.out = [1, 0]; return c }))
      .concat(eq(500, 270, '学 + 而 + 思 = 6', [1, 0.3], { s: 100 }))
      .concat(eq(500, 420, '学 + 而 + 思 + 真 + 棒 = 16', [1, 0.6], { s: 100 }))
      .concat([lbl(960, 505, '五个字代表 1～9 里五个不同的数', GREY, [1, 0.6], { size: 40 }), lbl(960, 615, '「学真棒」最小是几？', RED, [1, '最小'], { size: 68 }), { t: 'tape', x: 960, y: 760, s: '去练习纸上试试吧！', size: 54, at: [2, '练习纸'] }])
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    e.movs[n - 1].glow = [0, 0.5]
    for (var k = 0; k < 3; k++) {
      if (k >= n) { e.movs[k].dim = 0; e.sits[k].dim = 0 }
      else e.push(check(MX[k] + 235, 600, k === n - 1 ? [0, 0.5] : 0, k === n - 1 ? undefined : false))
    }
    var say = ['第一招学会了！', '第二招也学会了！', '三招都学会了！来个挑战！'][n - 1]
    return { tag: '图文代换 | 学到哪了', beats: [B(say, say, { pitch: '+5Hz', pause: 0.3 })], els: e }
  }
  function at(tag) { return S.findIndex(function (s) { return s.tag && s.tag.indexOf(tag) === 0 }) }
  S.splice(at('挑战'), 0, mapScene(3))
  S.splice(at('第三招'), 0, mapScene(2))
  S.splice(at('第二招'), 0, mapScene(1))

  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 数与计算 · 进阶 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 290, s: '图文代换（进阶）', size: 120, at: 0 }
    ].concat(eq(310, 510, '■ × ■', 0, { s: 120, k: { 1: { color: RED } } })).concat(eq(310, 660, '■ ÷ ■', 0, { s: 120, k: { 1: { color: RED } } }))
      .concat(eq(690, 585, '春 + 夏 + 秋 = 6', 0, { s: 96 }))
      .concat(tbl(1400, 510, 100, [['▲', '●'], ['▲', '■']], ['?', '?'], ['8', '9'], 0)).concat([
        { t: 'txt', x: 960, y: 830, s: '图形会乘除，汉字也是数！', size: 62, color: RED, font: 'kl', at: 0 },
        { t: 'txt', x: 960, y: 950, s: '去掉零和一 · 先定范围 · 一条一条推', size: 50, color: GREEN, font: 'kl', at: 0 }
      ])
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
