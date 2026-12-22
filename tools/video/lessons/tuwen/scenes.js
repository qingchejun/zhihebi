/* 一下 05 图文代换 · 讲解视频分镜 v1（2026-12-22，method 三招；拆题笔记 docs/xes-2ji/05-图文代换.md）
 * 开场直接进题（不提上一课、结尾不预告）。
 * 先想一想：● = ▲ + ▲，● + ▲ = 12，先算哪条？两条都有两种图形 —— 第二招揭晓（▲ = 4，● = 8）。
 * 第一招 先算只有一种图形的：▲ + ★ = 10，▲ + ▲ + ▲ = 9 → 3、7；
 *   看清楚 ■ + ■ − ■ = 6 抵消；小心 12 − ● − ● = 2（两个一共 10，● = 5）；
 *   你来试 ★ − ◆ = 5，◆ + ◆ + 4 = 10 → ★ = 8。
 * 第二招 换成同一种（冲突：每条都有两种图形）：开头那道；小心 ● − ▲ = 8（剩一个 ▲，8、16）；
 *   一层一层换 ■ = ▲ + ▲，▲ = ★ + ★，■ + ★ = 15 → 3、6、12；你来试 ◆ = ★ + ★ + ★，◆ + ★ = 20 → ◆ = 15。
 * 第三招 一长一短打包（冲突：没有「一个换几个」）：● + ● + ▲ = 14，▲ + ● + ● + ▲ = 18 → 4、5（讲义例 5 的数）；
 *   打包两次 12、17、23 → ● 5、▲ 3、★ 4；你来试 ■ + ■ + ★ = 16，■ + ★ + ■ + ★ = 22 → ■ = 5（顺序打乱）。
 * 挑战：★ + ▲ = 11，● = ▲ + ▲，● + ▲ = 15 → 第二招 + 代进去，★ = 6。
 * 拓展：lesson.think（只问不答）。
 * 读音：「数」全是名词 → 树；「长」全是长短 → 常；不说「少」「得」。
 * 帮手：eq() 一条算式，图形、符号、数各是一个元素，可以单个亮、变淡、从别处滑过来。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420', PURPLE = '#8a5cc4'
  var SHC = { '★': ORANGE, '●': BLUE, '▲': GREEN, '■': PURPLE, '◆': RED }

  function B(sub, say, o) {
    var b = { sub: sub, say: say }
    if (o) Object.keys(o).forEach(function (k) { b[k] = o[k] })
    if (/[数长]/.test(say)) b.tts = say.replace(/数/g, '树').replace(/长/g, '常')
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
  function lbl(x, y, s, color, at, o) {
    o = o || {}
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
      '<text x="' + w / 2 + '" y="' + (h / 2 + fs * 0.36) + '" font-family="KL" font-size="' + fs + '" text-anchor="middle" fill="' + INK + '">' + text + '</text>'
    var e = svgc(cx, cy, w, h, html, at, { out: o.out, glow: o.glow, anim: 'pop', dim: o.dim })
    e.overlapOk = false
    return e
  }
  function cross(x, y, at, o) {
    return svgc(x, y, 80, 80, '<path d="M8 8L72 72M72 8L8 72" stroke="' + RED + '" stroke-width="10" stroke-linecap="round"/>', at, { anim: 'pop', out: (o || {}).out })
  }
  function think(id, at) { return { t: 'think', x: 960, y: 790, at: at, from: 5, pulse: id } }
  function stamp(x, y, s, at, o) { return { t: 'stamp', x: x, y: y, s: s, color: (o && o.color) || RED, size: (o && o.size) || 60, rot: -6, at: at } }
  function check(x, y, at, sfx) { return { t: 'check', x: x, y: y, at: at, sfx: sfx } }

  function shapeHTML(c, s) {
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

  var S = []

  /* ---------- 0 开场 ---------- */
  S.push({
    tag: null,
    beats: [
      B('小朋友，你好！', '小朋友，你好！', { pitch: '+5Hz' }),
      B('今天学图文代换：算式里藏着图形！', '今天，我们来学图文代换：算式里，藏着图形！')
    ],
    els: [
      { t: 'txt', x: 960, y: 230, s: '奥数 · 数与计算', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 370, s: '图文代换', size: 120, at: [0, 0.2] }
    ].concat(eq(960 - 2 * 114.4, 640, '● + ▲ = 12', [1, '算式里'], { s: 130, k: { 0: { glow: [1, '图形'] }, 2: { glow: [1, '图形', 0.2] } } }))
  })

  /* ---------- 1 先想一想 ---------- */
  var x1 = 700
  S.push({
    tag: '先想一想',
    beats: [
      B('每个图形，都代表一个数。', '每个图形，都代表一个数。'),
      B('相同的图形，代表相同的数。', '相同的图形，代表相同的数。'),
      B('● 和 ▲，各代表几？', '圆和三角，各代表几？', { rate: '-6%' }),
      B('每条都有两种图形，先算哪条呢？', '每一条，都有两种图形，先算哪条呢？', { pitch: '+6Hz', pause: 0.5 })
    ],
    els: eq(x1, 280, '● = ▲ + ▲', 0, { s: 110, k: { 0: { glow: [2, '圆'] }, 2: { glow: [1, '相同'], glow2: [2, '三角'] }, 4: { glow: [1, '相同', 0.2] } } })
      .concat(eq(x1, 450, '● + ▲ = 12', [0, 0.4], { s: 110, k: { 0: { glow: [2, '圆'] }, 2: { glow: [1, '相同', 0.4], glow2: [2, '三角'] } } }))
      .concat([
        lbl(760, 640, '● = ？', RED, [2, '圆'], { size: 72 }),
        lbl(1160, 640, '▲ = ？', RED, [2, '三角'], { size: 72 }),
        lbl(960, 790, '先算哪条？', ORANGE, [3, '先算'], { size: 60 })
      ])
  })

  /* ---------- 2 知识地图 ---------- */
  var MX = [370, 960, 1550], MC = [BLUE, RED, GREEN]
  var SIT = ['有一条只有一种图形', '一个能换几个', '一条长，一条短']
  var MOV = ['① 先算这一条', '② 换成同一种', '③ 打包']
  function mapEls(at, lit) {
    var e = [node(960, 230, 380, '图文代换', INK, at, { size: 50 })], sits = [], movs = []
    var kw = [[0, '有一条'], [1, '一个能'], [2, '一条']], kw2 = [[0, '先算'], [1, '换成'], [2, '打包']]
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
      B('有一条只有一种图形：先算这一条；', '有一条，只有一种图形：先算这一条；'),
      B('一个能换几个：换成同一种；', '一个能换几个：换成同一种；'),
      B('一条长，一条短：打包！', '一条长，一条短：打包！', { pause: 0.4 })
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 第一招 ---------- */
  var xL = 260
  S.push({
    tag: '第一招 | 先算只有一种图形的',
    beats: [
      B('第一招：先算只有一种图形的。', '第一招：先算只有一种图形的。'),
      B('上面有三角和星星；下面这条，全是 ▲！', '上面有三角和星星；下面这条，全是三角！'),
      B('3 个 ▲ 是 9：3 + 3 + 3，▲ = **3**。', '三个三角是九：三加三加三，三角等于三。'),
      B('代进去：把上面的 ▲ 换成 3。', '代进去：把上面的三角，换成三。'),
      B('3 加 ★ 等于 10，★ = **7**！', '三加星星，等于十，星星等于七！', { pause: 1 })
    ],
    els: eq(xL, 290, '▲ + ★ = 10', 0, { k: { 0: { glow: [1, '三角'] }, 2: { glow: [1, '星星'] } } })
      .concat(eq(xL, 440, '▲ + ▲ + ▲ = 9', 0, { k: { 0: { glow: [1, '全是'] }, 2: { glow: [1, '全是', 0.15] }, 4: { glow: [1, '全是', 0.3] } } }))
      .concat([dbox(xL, 0, 4, 440, RED, [1, '全是'])])
      .concat([
        w(400, '3 + 3 + 3 = 9', BLUE, [2, '三加三']),
        w(490, '▲ = 3', RED, [2, '三角等于'], { size: 70 })
      ])
      .concat(eq(xL, 650, '3 + ★ = 10', [3, '上面'], { k: { 0: { at: [3, '换成'], color: RED, move: [[3, '换成'], 1290, -160] }, 1: { move: [[3, '上面', 0.2], 0, -360] }, 2: { move: [[3, '上面', 0.2], 0, -360], glow: [4, '星星'] }, 3: { move: [[3, '上面', 0.2], 0, -360] }, 4: { move: [[3, '上面', 0.2], 0, -360] } } }))
      .concat([
        w(650, '★ = 10 − 3 = 7', RED, [4, '星星等于']),
        stamp(RX, 790, '★ = 7', [4, '七'])
      ])
  })

  /* ---------- 4 第一招 · 看清楚 ---------- */
  S.push({
    tag: '第一招 | 看清楚',
    beats: [
      B('■ 加 ■ 减 ■：加了又减，抵消掉！', '方块加方块，减方块：加了又减，抵消掉！'),
      B('只剩一个 ■：■ = **6**！', '只剩一个方块：方块等于六！'),
      B('小心：12 减 ● 减 ● 等于 2，● 是 10 吗？', '小心：十二减圆减圆，等于二。圆是十吗？', { rate: '-6%' }),
      B('不对！减掉的 10，是两个 ● 一共的！', '不对！减掉的十，是两个圆一共的！', { pitch: '+8Hz' }),
      B('5 + 5 = 10，● = **5**。', '五加五等于十，圆等于五。', { pause: 0.8 })
    ],
    els: eq(xL, 290, '■ + ■ − ■ = 6', 0, { k: { 0: { glow: [1, '一个方块'] }, 1: { dim: [0, '抵消'] }, 2: { glow: [0, '加了'], dim: [0, '抵消'] }, 3: { dim: [0, '抵消'] }, 4: { glow: [0, '又减'], dim: [0, '抵消'] } } })
      .concat([
        dbox(xL, 1, 4, 290, ORANGE, [0, '抵消'], { op: true }),
        lbl(P(xL, 2.5, 88), 390, '抵消', ORANGE, [0, '抵消'], { size: 48 }),
        w(290, '■ = 6', RED, [1, '方块等于'], { size: 70 })
      ])
      .concat(eq(xL, 580, '12 − ● − ● = 2', [2, '十二'], { k: { 2: { glow: [3, '两个圆'] }, 4: { glow: [3, '两个圆', 0.2] } } }))
      .concat([
        w(520, '● = 10 ？', GREY, [2, '圆是十'], { size: 62 }),
        cross(1690, 520, [3, '不对']),
        w(640, '● + ● = 10', BLUE, [3, '两个圆'], { size: 62 }),
        w(760, '● = 5', RED, [4, '圆等于'], { size: 70 })
      ])
  })

  /* ---------- 5 第一招 · 你来试 ---------- */
  function ask(id, c, at) { /* 右边：图形 = 待填框 */
    return [svgc(RX - 170, 330, 110, 110, shapeHTML(c, 110), at, { anim: 'pop' }), w(330, '=', INK, at, { x: RX - 50, size: 76 }), { t: 'slot', id: id, x: RX + 90, y: 330, size: 160, at: at }]
  }
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('你来试：★ 代表几？想一想。', '你来试：星星代表几？想一想。', { rate: '-6%', pause: 5 }),
      B('先算下面：两个 ◆ 是 6，◆ = 3；', '先算下面这条：两个菱形，是六，菱形等于三；'),
      B('代进去：★ 减 3 等于 5，★ = 5 + 3 = **8**！', '代进去：星星减三等于五，五加三，星星等于八！', { pause: 1 })
    ],
    els: eq(xL, 290, '★ − ◆ = 5', 0, { k: { 0: { glow: [0, '星星'] } } })
      .concat(eq(xL, 440, '◆ + ◆ + 4 = 10', 0, { k: { 0: { glow: [1, '两个菱形'] }, 2: { glow: [1, '两个菱形', 0.2] } } }))
      .concat(ask('q5', '★', 0)).concat([
        think('q5', [0, '想一想', 0.5]),
        w(600, '◆ + ◆ = 10 − 4 = 6，◆ = 3', BLUE, [1, '是六'], { x: 640, size: 54 }),
        w(710, '★ − 3 = 5，5 + 3 = 8', RED, [2, '星星减'], { x: 640, size: 54 }),
        fill('q5', [2, '八'], '8')
      ])
  })

  /* ---------- 6 第二招 ---------- */
  var T6 = [2, '换成两个']
  S.push({
    tag: '第二招 | 换成同一种',
    beats: [
      B('开头那两条，每条都有两种图形，算不了！', '开头那两条，每条都有两种图形，算不了！', { pitch: '+6Hz' }),
      B('第二招：换成同一种。1 个 ● 等于 2 个 ▲，', '第二招：换成同一种。一个圆，等于两个三角，'),
      B('就把下面的 ●，换成 2 个 ▲！', '就把下面的圆，换成两个三角！'),
      B('全是 ▲ 了！3 个 ▲ 是 12，▲ = **4**。', '全是三角了！三个三角是十二，三角等于四。'),
      B('● 是 2 个 ▲：4 + 4 = **8**！', '圆是两个三角：四加四，等于八！', { pause: 1 })
    ],
    els: eq(xL, 280, '● = ▲ + ▲', 0, { k: { 0: { glow: [1, '一个圆'] }, 2: { glow: [1, '两个三角'] }, 4: { glow: [1, '两个三角', 0.2] } } })
      .concat(eq(xL, 420, '● + ▲ = 12', 0, { k: { 0: { glow: [2, '下面的圆'] } } }))
      .concat(eq(xL, 640, '▲ + ▲ + ▲ = 12', add(T6, 0.7), { k: {
        0: { at: T6, move: [add(T6, 0.2), 2 * 77.44, -360] }, 1: { at: T6, move: [add(T6, 0.2), 2 * 77.44, -360] }, 2: { at: T6, move: [add(T6, 0.2), 2 * 77.44, -360] },
        3: { move: [add(T6, 0.8), -2 * 77.44, -220] }, 4: { move: [add(T6, 0.8), -2 * 77.44, -220] }, 5: { move: [add(T6, 0.8), -2 * 77.44, -220] }, 6: { move: [add(T6, 0.8), -2 * 77.44, -220] } } }))
      .concat([
        dbox(xL, 0, 2, 640, BLUE, add(T6, 1)),
        lbl(P(xL, 1, 88), 750, '● 换来的', BLUE, add(T6, 1), { size: 42 }),
        w(400, '4 + 4 + 4 = 12', BLUE, [3, '三个三角']),
        w(490, '▲ = 4', RED, [3, '三角等于'], { size: 70 }),
        w(640, '● = 4 + 4 = 8', RED, [4, '四加四']),
        stamp(RX, 790, '● = 8', [4, '八'])
      ])
  })

  /* ---------- 7 第二招 · 小心（减） ---------- */
  var T7 = [1, '换成两个']
  S.push({
    tag: '第二招 | 小心',
    beats: [
      B('小心，这回是减：● 减 ▲ 等于 8。', '小心，这回是减：圆减三角，等于八。'),
      B('● 换成 2 个 ▲，减掉 1 个，只剩 1 个 ▲！', '圆换成两个三角，减掉一个，只剩一个三角！'),
      B('▲ = **8**，● = 8 + 8 = **16**！', '三角等于八，圆是八加八，等于十六！', { pause: 0.8 })
    ],
    els: eq(xL, 280, '● = ▲ + ▲', 0)
      .concat(eq(xL, 420, '● − ▲ = 8', 0, { k: { 0: { glow: [1, '圆'] }, 1: { glow: [0, '减'] } } }))
      .concat(eq(xL, 640, '▲ + ▲ − ▲ = 8', add(T7, 0.5), { k: {
        0: { at: T7, move: [add(T7, 0.2), 2 * 77.44, -360], glow: [1, '只剩'] }, 1: { at: T7, move: [add(T7, 0.2), 2 * 77.44, -360], dim: [1, '减掉', 0.5] }, 2: { at: T7, move: [add(T7, 0.2), 2 * 77.44, -360], dim: [1, '减掉', 0.5] },
        3: { move: [add(T7, 0.6), -2 * 77.44, -220], dim: [1, '减掉', 0.5] }, 4: { move: [add(T7, 0.6), -2 * 77.44, -220], dim: [1, '减掉', 0.5] }, 5: { move: [add(T7, 0.6), -2 * 77.44, -220] }, 6: { move: [add(T7, 0.6), -2 * 77.44, -220] } } }))
      .concat([
        w(420, '▲ = 8', RED, [2, '三角等于'], { size: 70 }),
        w(640, '● = 8 + 8 = 16', RED, [2, '八加八'])
      ])
  })

  /* ---------- 8 第二招 · 一层一层换 ---------- */
  var T8a = [1, '两个三角'], T8b = [2, '两个星星'], s8 = 78, d8 = s8 * 0.88
  S.push({
    tag: '第二招 | 一层一层换',
    beats: [
      B('三种图形呢？一层一层换！', '三种图形呢？一层一层换！', { pitch: '+5Hz' }),
      B('先把 ■ 换成 2 个 ▲；', '先把方块，换成两个三角；'),
      B('每个 ▲，再换成 2 个 ★：一共 4 个 ★！', '每个三角，再换成两个星星：四个星星！'),
      B('加上原来 1 个，5 个 ★ 是 15，★ = **3**。', '加上原来的一个，五个星星是十五，星星等于三。'),
      B('▲ = 3 + 3 = **6**，■ = 6 + 6 = **12**！', '三角是三加三，六；方块是六加六，十二！', { pause: 0.8 })
    ],
    els: eq(xL, 230, '■ = ▲ + ▲', 0, { s: s8, k: { 0: { glow: [1, '方块'] } } })
      .concat(eq(780, 230, '▲ = ★ + ★', 0, { s: s8, k: { 0: { glow: [2, '每个三角'] } } }))
      .concat(eq(xL, 360, '■ + ★ = 15', 0, { s: s8, k: { 0: { glow: [1, '方块'] }, 2: { glow: [3, '原来'] } } }))
      .concat(eq(xL, 500, '▲ + ▲ + ★ = 15', add(T8a, 0.4), { s: s8, k: { 0: { at: T8a, move: [add(T8a, 0.2), 2 * d8, -270], glow: [2, '每个三角'] }, 1: { at: T8a, move: [add(T8a, 0.2), 2 * d8, -270] }, 2: { at: T8a, move: [add(T8a, 0.2), 2 * d8, -270], glow: [2, '每个三角', 0.2] } } }))
      .concat(eq(xL, 660, '★ + ★ + ★ + ★ + ★ = 15', add(T8b, 0.5), { s: s8, k: {
        0: { at: T8b, move: [add(T8b, 0.1), 0, -160] }, 1: { at: T8b }, 2: { at: T8b, move: [add(T8b, 0.1), -2 * d8, -160] },
        4: { at: add(T8b, 0.2), move: [add(T8b, 0.4), -2 * d8, -160] }, 6: { at: add(T8b, 0.2), move: [add(T8b, 0.4), -4 * d8, -160] }, 8: { glow: [3, '原来'] } } }))
      .concat([
        dbox(xL, 0, 2, 660, GREEN, add(T8b, 0.8), { s: s8 }), dbox(xL, 4, 6, 660, GREEN, add(T8b, 1), { s: s8 }),
        w(500, '★ = 3', RED, [3, '星星等于'], { size: 68, x: 1500 }),
        w(620, '▲ = 3 + 3 = 6', RED, [4, '三加三'], { x: 1500, size: 58 }),
        w(730, '■ = 6 + 6 = 12', RED, [4, '六加六'], { x: 1500, size: 58 })
      ])
  })

  /* ---------- 9 第二招 · 你来试 ---------- */
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('你来试：◆ 代表几？想一想。', '你来试：菱形代表几？想一想。', { rate: '-6%', pause: 5 }),
      B('◆ 换成 3 个 ★：4 个 ★ 是 20，★ = 5。', '菱形换成三个星星：四个星星是二十，星星等于五。'),
      B('别停！问的是 ◆：5 + 5 + 5 = **15**！', '别停！问的是菱形：五加五加五，等于十五！', { pause: 1 })
    ],
    els: eq(xL, 290, '◆ = ★ + ★ + ★', 0, { k: { 0: { glow: [0, '菱形'] } } })
      .concat(eq(xL, 440, '◆ + ★ = 20', 0, { k: { 0: { glow: [1, '菱形'] } } }))
      .concat(ask('q9', '◆', 0)).concat([
        think('q9', [0, '想一想', 0.5]),
        w(600, '★ + ★ + ★ + ★ = 20，★ = 5', BLUE, [1, '四个星星'], { x: 640, size: 54 }),
        w(710, '◆ = 5 + 5 + 5 = 15', RED, [2, '五加五'], { x: 640, size: 58 }),
        fill('q9', [2, '十五'], '15')
      ])
  })

  /* ---------- 10 第三招 ---------- */
  var xT = 260, d = 77.44, T10 = [2, '换成十四']
  S.push({
    tag: '第三招 | 一长一短打包',
    beats: [
      B('这两条，没说 1 个能换几个，换不了！', '这两条，没说一个能换几个，换不了！', { pitch: '+6Hz' }),
      B('第三招：打包。长的里面，藏着整条短的！', '第三招：打包。长的里面，藏着整条短的！'),
      B('把它打个包，换成 14。', '把它打个包，换成十四。'),
      B('▲ 加 14 等于 18，▲ = **4**！', '三角加十四，是十八，三角等于四！'),
      B('代回短的：2 个 ● 是 14 − 4 = 10，● = **5**！', '代回短的：两个圆，是十四减四，十，圆等于五！', { pause: 1 })
    ],
    els: eq(xT + 2 * d, 280, '● + ● + ▲ = 14', 0, { k: { 0: { glow: [4, '两个圆'] }, 2: { glow: [4, '两个圆', 0.2] }, 6: { glow: [2, '换成十四'] } } })
      .concat(eq(xT, 430, '▲ + ● + ● + ▲ = 18', 0, { k: { 0: { glow: [3, '三角'] } } }))
      .concat([
        dbox(xT + 2 * d, 0, 4, 280, RED, [1, '短的！']),
        dbox(xT, 2, 6, 430, RED, [1, '藏着'])
      ])
      .concat(eq(xT, 640, '▲ +', T10, { k: { 0: { move: [add(T10, 0.2), 0, -210] }, 1: { move: [add(T10, 0.2), 0, -210] } } }))
      .concat([
        svgc(P(xT, 4, 88), 640, 5.2 * d, 114, '<rect x="4" y="4" width="' + (5.2 * d - 8) + '" height="106" rx="20" fill="#fdeceb" stroke="' + RED + '" stroke-width="6"/><text x="' + 2.6 * d + '" y="84" font-family="Num" font-weight="700" font-size="78" text-anchor="middle" fill="' + RED + '">14</text>', T10, { anim: 'pop', move: [add(T10, 0.2), 0, -210] }),
        w(634, '=', INK, add(T10, 0.2), { x: P(xT, 7, 88), size: 62 }), w(634, '18', INK, add(T10, 0.2), { x: P(xT, 8, 88), size: 76 }),
        w(430, '▲ = 18 − 14 = 4', RED, [3, '三角等于'], { x: 1450, size: 58 }),
        w(560, '● + ● = 14 − 4 = 10', BLUE, [4, '十四减四'], { x: 1450, size: 54 }),
        stamp(1450, 700, '● = 5', [4, '五'])
      ])
  })

  /* ---------- 11 第三招 · 打包两次 ---------- */
  S.push({
    tag: '第三招 | 打包两次',
    beats: [
      B('三条算式，一条比一条长：打包两次！', '三条算式，一条比一条长：打包两次！', { pitch: '+5Hz' }),
      B('第二条多 1 个 ●：17 − 12，● = **5**。', '第二条，多一个圆：十七减十二，圆等于五。'),
      B('第三条再多 2 个 ▲：23 − 17 = 6。', '第三条，再多两个三角：二十三减十七，等于六。'),
      B('小心：6 是 2 个 ▲ 的，▲ = **3**！', '小心：六是两个三角的，一个三角是三！'),
      B('代回第一条：★ = 12 − 5 − 3 = **4**！', '代回第一条：十二减五，再减三，星星等于四！', { pause: 0.8 })
    ],
    els: eq(200, 280, '★ + ● + ▲ = 12', 0, { s: 80, k: { 0: { glow: [4, '第一条'] } } })
      .concat(eq(200, 440, '★ + ● + ▲ + ● = 17', 0, { s: 80, k: { 6: { glow: [1, '一个圆'] } } }))
      .concat(eq(200, 600, '★ + ● + ▲ + ● + ▲ + ▲ = 23', 0, { s: 80, k: { 8: { glow: [2, '两个三角'], glow2: [3, '两个三角'] }, 10: { glow: [2, '两个三角', 0.2], glow2: [3, '两个三角', 0.2] } } }))
      .concat([
        dbox(200, 0, 4, 280, RED, [1, 0.2], { s: 80, out: [4, 0] }), dbox(200, 0, 4, 440, RED, [1, 0.4], { s: 80, out: [2, 0] }),
        dbox(200, 0, 6, 440, BLUE, [2, 0.2], { s: 80, out: [4, 0] }), dbox(200, 0, 6, 600, BLUE, [2, 0.4], { s: 80, out: [4, 0] }),
        w(290, '● = 17 − 12 = 5', RED, [1, '十七减'], { x: 1520, size: 56 }),
        w(430, '▲ + ▲ = 23 − 17 = 6', BLUE, [2, '二十三'], { x: 1520, size: 52 }),
        w(540, '▲ = 3', RED, [3, '一个三角'], { x: 1520, size: 66 }),
        w(740, '★ = 12 − 5 − 3 = 4', RED, [4, '十二减五'], { x: 960, size: 66 })
      ])
  })

  /* ---------- 12 第三招 · 你来试 ---------- */
  S.push({
    tag: '第三招 | 你来试',
    beats: [
      B('你来试：■ 代表几？想一想。', '你来试：方块代表几？想一想。', { rate: '-6%', pause: 5 }),
      B('顺序变了，也能打包：多 1 个 ★，★ = 6。', '顺序变了，也能打包：多一个星星，星星等于六。'),
      B('2 个 ■ 是 16 − 6 = 10，■ = **5**！', '两个方块，是十六减六，十，方块等于五！', { pause: 1 })
    ],
    els: eq(xL, 290, '■ + ■ + ★ = 16', 0, { k: { 0: { glow: [1, '打包'], glow2: [2, '两个方块'] }, 2: { glow: [1, '打包'], glow2: [2, '两个方块'] }, 4: { glow: [1, '打包'] } } })
      .concat(eq(xL, 440, '■ + ★ + ■ + ★ = 22', 0, { k: { 0: { glow: [1, '打包', 0.3] }, 2: { glow: [1, '打包', 0.3] }, 4: { glow: [1, '打包', 0.3] } } }))
      .concat([dbox(xL, 0, 4, 440, RED, [1, '打包', 0.3])])
      .concat(ask('q12', '■', 0)).concat([
        think('q12', [0, '想一想', 0.5]),
        w(600, '★ = 22 − 16 = 6', BLUE, [1, '星星等于'], { x: 640, size: 56 }),
        w(710, '■ + ■ = 16 − 6 = 10，■ = 5', RED, [2, '十六减'], { x: 640, size: 54 }),
        fill('q12', [2, '五'], '5')
      ])
  })

  /* ---------- 13 挑战 ---------- */
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('挑战：★ 代表几？用哪一招？想一想。', '挑战：星星代表几？这次，用哪一招？想一想。', { rate: '-6%', pause: 5 }),
      B('每条都有两种图形；1 个 ● 能换 2 个 ▲！', '每条都有两种图形；可是，一个圆，能换两个三角！'),
      B('第二招：第三条变成 3 个 ▲，▲ = 5。', '用第二招：第三条变成三个三角，三角等于五。'),
      B('再代进第一条：★ = 11 − 5 = **6**！', '再代进第一条：十一减五，星星等于六！', { pause: 1 })
    ],
    els: eq(xL, 240, '★ + ▲ = 11', 0, { k: { 0: { glow: [0, '星星'] }, 2: { glow: [3, '第一条'] } } })
      .concat(eq(xL, 370, '● = ▲ + ▲', 0, { k: { 0: { glow: [1, '一个圆'] }, 2: { glow: [1, '两个三角'] }, 4: { glow: [1, '两个三角', 0.2] } } }))
      .concat(eq(xL, 500, '● + ▲ = 15', 0, { k: { 0: { glow: [2, '第三条'] } } }))
      .concat(ask('q13', '★', 0)).concat([
        think('q13', [0, '想一想', 0.5]),
        w(640, '▲ + ▲ + ▲ = 15，▲ = 5', BLUE, [2, '三个三角'], { x: 640, size: 54 }),
        w(750, '★ = 11 − 5 = 6', RED, [3, '十一减'], { x: 640, size: 60 }),
        fill('q13', [3, '六'], '6')
      ])
  })

  /* ---------- 14 口诀 ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      B('记住口诀：', '记住口诀：'),
      B('先找一种图形算，几个相加看清楚，', '先找一种图形算，几个相加看清楚，', { rate: '-15%' }),
      B('加了又减抵消掉；', '加了又减抵消掉；', { rate: '-15%' }),
      B('一个换几个，换成同一种；', '一个换几个，换成同一种；', { rate: '-15%' }),
      B('一长一短，短的打包带进长。', '一长一短，短的打包带进长。', { rate: '-15%' })
    ],
    els: [
      { t: 'paper', x: 960, y: 490, w: 1500, h: 620, at: 0 },
      { t: 'chant', x: 960, y: 280, s: '先找一种图形算，几个相加看清楚，', color: BLUE, size: 56, at: 1 },
      { t: 'chant', x: 960, y: 410, s: '加了又减抵消掉；', color: BLUE, size: 56, at: 2 },
      { t: 'chant', x: 960, y: 550, s: '一个换几个，换成同一种；', color: RED, size: 56, at: 3 },
      { t: 'chant', x: 960, y: 690, s: '一长一短，短的打包带进长。', color: GREEN, size: 56, at: 4 }
    ]
  })

  /* ---------- 15 结尾 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      B('先算一种的、换成同一种、打包，都学会了！', '先算一种的，换成同一种，打包，都学会了！'),
      B('想一想：★、▲、■ 各代表几？', '想一想：看这三条，星星、三角、方块，各代表几？', { rate: '-6%', pause: 1.5 }),
      B('快去练习纸上试试吧！', '快去练习纸上，试试吧！')
    ],
    els: mapEls(0, true).map(function (e) { e.out = [1, 0]; return e })
      .concat(MX.map(function (x) { var c = check(x + 235, 600, 0, false); c.out = [1, 0]; return c }))
      .concat(eq(960 - 4 * 88, 270, '★ + ★ + ★ + ■ = 35', [1, '三条'], { s: 100 }))
      .concat(eq(960 - 4 * 88, 410, '■ = ▲ + ▲', [1, '三条', 0.3], { s: 100 }))
      .concat(eq(960 - 4 * 88, 550, '▲ = ★ + ★', [1, '三条', 0.6], { s: 100 }))
      .concat([{ t: 'tape', x: 960, y: 760, s: '去练习纸上试试吧！', size: 54, at: [2, '练习纸'] }])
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
  S.splice(13, 0, mapScene(3))
  S.splice(10, 0, mapScene(2))
  S.splice(6, 0, mapScene(1))

  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 数与计算 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 290, s: '图文代换', size: 130, at: 0 }
    ].concat(eq(960 - 2 * 105.6, 500, '● = ▲ + ▲', 0, { s: 120 })).concat(eq(960 - 2 * 105.6, 660, '● + ▲ = 12', 0, { s: 120 })).concat([
      { t: 'txt', x: 960, y: 830, s: '图形各代表几？', size: 62, color: RED, font: 'kl', at: 0 },
      { t: 'txt', x: 960, y: 950, s: '先算一种的 · 换成同一种 · 打包', size: 50, color: GREEN, font: 'kl', at: 0 }
    ])
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
