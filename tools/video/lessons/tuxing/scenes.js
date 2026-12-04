/* 09 图形找规律 · 讲解视频分镜（新版，对标 08 数列找规律）
 * 约定：at / out / dim / glow 用 beat 序号或 [beat, 秒]。
 * 字幕用 ○□△●▲ 字符，与练习纸题干一致；配音念成文字。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b'

  /* 一排图形：kinds 里 'slot' 是待填的虚线框；返回 { els, xs } */
  function row(kinds, o) {
    var n = kinds.length, gap = o.gap || 140, y = o.y || 420, size = o.size || 100
    var x0 = (o.cx || 960) - (n - 1) * gap / 2, els = [], xs = []
    kinds.forEach(function (k, i) {
      var x = x0 + i * gap; xs.push(x)
      var at = Array.isArray(o.at) ? [o.at[0], o.at[1] + i * (o.step || 0.25)] : [o.at, i * (o.step || 0.25)]
      var e = { t: k === 'slot' ? 'slot' : 'shp', id: (o.pre || 's') + i, k: k, x: x, y: y, size: size, at: at }
      if (o.out !== undefined) e.out = o.out
      if (o.dim !== undefined) e.dim = o.dim
      els.push(e)
    })
    return { els: els, xs: xs }
  }
  /* 数量递增的几组：counts = [2,4,6]，最后加一个 slot；返回 { els, cx: 各组中心 } */
  function groups(k, counts, o) {
    var size = o.size || 62, ig = o.ig || 70, gg = o.gg || 120, y = o.y || 400
    var widths = counts.map(function (c) { return (c - 1) * ig + size })
    widths.push(110)
    var total = widths.reduce(function (a, b) { return a + b }, 0) + gg * counts.length
    var x = 960 - total / 2, els = [], cx = []
    counts.forEach(function (c, gi) {
      var gx = x + widths[gi] / 2; cx.push(gx)
      for (var j = 0; j < c; j++) {
        els.push({ t: 'shp', k: k, x: x + size / 2 + j * ig, y: y, size: size,
          at: [o.at, o.instant ? 0.1 : gi * 0.9 + j * 0.08], out: o.out })
      }
      x += widths[gi] + gg
    })
    cx.push(x + 55)
    els.push({ t: 'slot', id: o.slotId || 'g', x: x + 55, y: y, size: 110, at: [o.at, o.instant ? 0.1 : counts.length * 0.9], out: o.out })
    return { els: els, cx: cx }
  }
  /* 圈一圈：圈住 xs[a..b] */
  function loop(xs, a, b, y, at, o) {
    o = o || {}
    var w = xs[b] - xs[a] + (o.pad || 140)
    return { t: 'loop', x: (xs[a] + xs[b]) / 2, y: y, w: w, h: o.h || 170, color: o.color || RED, dashed: !!o.dashed, at: at, out: o.out }
  }
  function lbl(x, y, s, color, at, o) {
    o = o || {}
    return { t: 'txt', x: x, y: y, s: s, size: o.size || 40, font: o.font || 'kai', color: color || GREY, at: at, out: o.out, anim: o.anim }
  }
  function fill(id, at, val) { return { t: 'fill', id: id, at: at, val: val } }

  var S = []

  /* 0 开场 */
  var r0 = row(['ci', 'tri', 'sq', 'ci', 'tri', 'sq'], { y: 720, gap: 150, size: 86, at: [1, 0.2], step: 0.18 })
  S.push({
    tag: null,
    beats: [
      { sub: '小朋友，你好！', say: '小朋友，你好！' },
      { sub: '今天，轮到图形来排队啦！', say: '今天，轮到图形来排队啦！' }
    ],
    els: [
      { t: 'txt', x: 960, y: 290, s: '奥数 · 找规律', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 430, s: '图形找规律', size: 130, at: [0, 0.2] }
    ].concat(r0.els.map(function (e) { e.at = [1, e.at[1]]; return e }))
  })

  /* 1 引入：○△○△○△○（　） */
  var r1 = row(['ci', 'tri', 'ci', 'tri', 'ci', 'tri', 'ci', 'slot'], { y: 400, gap: 150, at: 0, step: 0.3 })
  S.push({
    tag: '图形找规律',
    beats: [
      { sub: '看，一串图形宝宝，排好了队。', say: '看，一串图形宝宝，排好了队。' },
      { sub: '○、△、○、△……走到最后，有个位置空着。', say: '圆圈、三角形、圆圈、三角形……走到最后，有个位置空着。' },
      { sub: '空着的地方，该画什么呢？', say: '空着的地方，该画什么呢？' },
      { sub: '图形按一个顺序，一遍一遍重复，里面就藏着规律。', say: '图形按一个顺序，一遍一遍地重复，里面就藏着规律。' },
      { sub: '找到规律，就知道下一个该画什么。', say: '找到规律，就知道下一个该画什么。' },
      { sub: '今天，教你两招。', say: '今天，教你两招。' }
    ],
    els: r1.els.map(function (e) { if (e.id === 's7') { e.at = [1, 2.6]; e.glow = 2 } e.out = 5; return e })
      .concat([
        { t: 'brace', x: 885, y: 530, w: 1000, label: '按顺序一遍一遍重复 → 规律', color: GREY, at: 3, out: 5 },
        { t: 'card', x: 760, y: 470, title: '第一招', sub: '圈一圈', color: BLUE, at: [5, 0.3] },
        { t: 'card', x: 1160, y: 470, title: '第二招', sub: '数一数', color: RED, at: [5, 0.6] }
      ])
  })

  /* 2 第一招：几个一组圈一圈。○□△○□△○□（　） */
  var K2 = ['ci', 'sq', 'tri', 'ci', 'sq', 'tri', 'ci', 'sq', 'slot']
  var r2 = row(K2, { y: 430, gap: 150, at: 1, step: 0.32 })
  var X2 = r2.xs
  S.push({
    tag: '第一招 | 圈一圈',
    beats: [
      { sub: '第一招：几个一组，圈一圈。', say: '第一招：几个一组，圈一圈。' },
      { sub: '看这道题：○□△○□△○□，括号里画什么？', say: '看这道题：圆圈、方块、三角形，圆圈、方块、三角形，圆圈、方块。括号里画什么？' },
      { sub: '从头看：○、□、△，接着又是 ○ 了！', say: '从头看：圆圈、方块、三角形，接着，又是圆圈了！' },
      { sub: '原来，○□△ 三个一组，一遍一遍地重复。', say: '原来，圆圈、方块、三角形，三个一组，一遍一遍地重复。' },
      { sub: '我们一组一组，圈起来。', say: '我们一组一组，圈起来。' },
      { sub: '圈了两组，最后还剩两个零头：○、□。', say: '圈了两组，最后还剩两个零头：圆圈、方块。' },
      { sub: '组里的第 3 个是 △，括号里画 △！', say: '组里的第三个是三角形，括号里，画三角形！' },
      { sub: '验一验：每一组都是 ○□△，顺序全对！', say: '验一验：每一组，都是圆圈、方块、三角形，顺序全对！' }
    ],
    els: [{ t: 'big', x: 960, y: 470, title: '第一招', sub: '几个一组圈一圈', color: BLUE, at: 0, out: 1 }]
      .concat(r2.els.map(function (e, i) {
        if (i < 3) e.glow = [2, 0.5 + i * 0.6]
        if (i === 3) e.glow = [2, 2.9]
        return e
      }))
      .concat([
        { t: 'ring', x: X2[3], y: 430, r: 78, color: RED, at: [2, 2.9], out: 3 },
        { t: 'note', x: 1600, y: 170, s: '○□△ 三个一组', color: RED, at: [3, 1.2] },
        loop(X2, 0, 2, 430, [4, 0.3]),
        loop(X2, 3, 5, 430, [4, 1.0]),
        loop(X2, 6, 8, 430, [5, 0.4], { color: GREEN, dashed: true }),
        lbl(X2[6], 560, '1', GREEN, [5, 2.2], { font: 'num', size: 44 }),
        lbl(X2[7], 560, '2', GREEN, [5, 2.6], { font: 'num', size: 44 }),
        lbl(X2[8], 560, '第 3 个', RED, [6, 0.2], { font: 'kl', size: 38 }),
        lbl(1000, 700, '零头 ○□，接着画第 3 个：△', GREY, [6, 0.6], { font: 'kai', size: 50, out: 7 }),
        fill('s8', [6, 2.2], 'tri'),
        { t: 'check', x: (X2[0] + X2[2]) / 2, y: 290, at: [7, 2.6] },
        { t: 'check', x: (X2[3] + X2[5]) / 2, y: 290, at: [7, 3.0] },
        { t: 'check', x: (X2[6] + X2[8]) / 2, y: 290, at: [7, 3.4] },
        lbl(1000, 700, '○□△ ｜ ○□△ ｜ ○□△', BLUE, 7, { font: 'kai', size: 56 })
      ])
  })

  /* 3 冲突：△△ △△△△ △△△△△△（　） —— 圈不出来 */
  var g3 = groups('tri', [2, 4, 6], { at: 1, y: 420, slotId: 'g3' })
  S.push({
    tag: '第一招 | 圈一圈',
    beats: [
      { sub: '可是有时候，圈也圈不出来。', say: '可是有时候，圈也圈不出来。' },
      { sub: '比如这道：△△，△△△△，△△△△△△，下一组画几个？', say: '比如这道：两个三角形，四个三角形，六个三角形。下一组，画几个？' },
      { sub: '想圈一圈？每一组都不一样，根本没有重复！', say: '想圈一圈？每一组都不一样，根本没有重复！' },
      { sub: '乱糟糟的！', say: '乱糟糟的！' }
    ],
    els: g3.els.concat([
      { t: 'loop', x: g3.cx[0], y: 420, w: 200, h: 140, color: GREY, dashed: true, at: [2, 0.6], out: [2, 2.6] },
      { t: 'loop', x: g3.cx[1], y: 420, w: 340, h: 140, color: GREY, dashed: true, at: [2, 1.2], out: [2, 2.6] },
      { t: 'stamp', x: 960, y: 640, s: '圈不出重复？', color: ORANGE, size: 56, rot: -5, at: [2, 2.4] },
      { t: 'mess', x: 1560, y: 230, at: 3 }
    ])
  })

  /* 4 第二招：数一数，每组多几个（同一题） */
  var g4 = groups('tri', [2, 4, 6], { at: 1, instant: true, y: 360, slotId: 'g4' })
  var C4 = g4.cx, PX = [760, 900, 1040, 1180], PY = 640
  S.push({
    tag: '第二招 | 数一数',
    beats: [
      { sub: '别急，用第二招：数一数，每组多几个。', say: '别急，用第二招：数一数，每组多几个。' },
      { sub: '一组一组地数：2 个，4 个，6 个。', say: '一组一组地数：两个，四个，六个。' },
      { sub: '咦，2、4、6——这不就是我们学过的数列吗？', say: '咦，二、四、六，这不就是我们学过的数列吗？' },
      { sub: '相邻比一比：每次多 2，每组都比前一组多 2 个。', say: '相邻比一比：每次多二。每组，都比前一组多两个。' },
      { sub: '下一组：6 + 2 = 8，画 8 个 △。', say: '下一组：六加二，等于八，画八个三角形。' },
      { sub: '验一验：8 − 2 = 6，正好是第三组的个数，对啦！', say: '验一验：八减二，等于六，正好是第三组的个数，对啦！' }
    ],
    els: [{ t: 'big', x: 960, y: 470, title: '第二招', sub: '数一数，每组多几个', color: RED, at: 0, out: 1 }]
      .concat(g4.els)
      .concat([
        { t: 'badge', x: C4[0], y: 470, s: '2', color: BLUE, at: [1, 1.4] },
        { t: 'badge', x: C4[1], y: 470, s: '4', color: BLUE, at: [1, 2.2] },
        { t: 'badge', x: C4[2], y: 470, s: '6', color: BLUE, at: [1, 3.0] },
        { t: 'pebble', id: 'p0', x: PX[0], y: PY, s: '2', at: [2, 0.4], out: 4 },
        { t: 'pebble', id: 'p1', x: PX[1], y: PY, s: '4', at: [2, 0.6], out: 4 },
        { t: 'pebble', id: 'p2', x: PX[2], y: PY, s: '6', at: [2, 0.8], out: 4 },
        { t: 'pebble', id: 'p3', x: PX[3], y: PY, s: '?', q: true, at: [2, 1.0], out: 4 },
        { t: 'note', x: 1600, y: 170, s: '学过：数列', color: BLUE, at: [2, 2.0] },
        { t: 'arc', x1: PX[0], x2: PX[1], y: PY - 60, s: '+2', color: RED, at: [3, 1.6], out: 4 },
        { t: 'arc', x1: PX[1], x2: PX[2], y: PY - 60, s: '+2', color: RED, at: [3, 2.2], out: 4 },
        { t: 'arc', x1: C4[0], x2: C4[1], y: 260, s: '+2', color: RED, at: [3, 3.4] },
        { t: 'arc', x1: C4[1], x2: C4[2], y: 260, s: '+2', color: RED, at: [3, 3.8] },
        { t: 'arc', x1: C4[2], x2: C4[3], y: 260, s: '+2', color: RED, dashed: true, at: [4, 0.2] },
        { t: 'txt', x: 960, y: 560, s: '6 + 2 = 8', size: 64, font: 'num', color: RED, at: [4, 0.6], out: 5 },
        fill('g4', [4, 1.6], '8'),
        lbl(960 - 4 * 70 - 150, 690, '下一组', GREY, [4, 2.0], { font: 'kl', size: 40 })
      ])
      .concat((function () {
        var a = []
        for (var j = 0; j < 8; j++) a.push({ t: 'shp', k: 'tri', x: 960 - 3.5 * 80 + j * 80, y: 690, size: 62, at: [4, 2.2 + j * 0.16] })
        return a
      })())
      .concat([
        { t: 'txt', x: 960, y: 830, s: '8 − 2 = 6', size: 60, font: 'num', color: GREEN, at: [5, 1.0] },
        { t: 'check', x: 1150, y: 825, at: [5, 3.0] }
      ])
  })

  /* 5 口诀 */
  S.push({
    tag: '记住口诀',
    beats: [
      { sub: '记住这两句口诀：', say: '记住这两句口诀：' },
      { sub: '几个一组圈一圈，', say: '几个一组，圈一圈，' },
      { sub: '圈到最后看零头。', say: '圈到最后，看零头。' },
      { sub: '要是圈不出重复，', say: '要是圈不出重复，' },
      { sub: '就数一数，每组多几个。', say: '就数一数，每组多几个。' }
    ],
    els: [
      { t: 'paper', x: 960, y: 470, w: 1000, h: 500, at: 0 },
      { t: 'chant', x: 960, y: 360, s: '几个一组圈一圈，', color: BLUE, at: 1 },
      { t: 'chant', x: 960, y: 470, s: '圈到最后看零头。', color: BLUE, at: 2 },
      { t: 'chant', x: 960, y: 600, s: '圈不出？数一数每组多几个', color: RED, size: 48, at: 3 }
    ]
  })

  /* 6 小挑战 1：●●▲●●▲●●▲（　） */
  var K6 = ['dot', 'dot', 'btri', 'dot', 'dot', 'btri', 'dot', 'dot', 'btri', 'slot']
  var r6 = row(K6, { y: 420, gap: 140, size: 92, at: 1, step: 0.28 })
  var X6 = r6.xs
  S.push({
    tag: '小挑战 | 第 1 题',
    beats: [
      { sub: '小挑战，第一题：', say: '小挑战，第一题：' },
      { sub: '●●▲●●▲●●▲，括号里画什么？', say: '黑圆、黑圆、黑三角，黑圆、黑圆、黑三角，黑圆、黑圆、黑三角。括号里，画什么？' },
      { sub: '想一想。', say: '想一想。', pause: 4 },
      { sub: '几个一组？●●▲，三个一组。圈一圈！', say: '几个一组？黑圆、黑圆、黑三角，三个一组。圈一圈！' },
      { sub: '正好圈完三组，一个零头也没有。', say: '正好圈完三组，一个零头也没有。' },
      { sub: '那就从头开始新的一组：第 1 个，画 ●！', say: '那就从头开始，新的一组：第一个，画黑圆！' },
      { sub: '验一验：新的一组，又是从 ● 开头，对啦！', say: '验一验：新的一组，又是从黑圆开头，对啦！' }
    ],
    els: r6.els.concat([
      { t: 'think', x: 960, y: 700, at: 2, out: 3, from: 3, small: true },
      loop(X6, 0, 2, 420, [3, 3.0]),
      loop(X6, 3, 5, 420, [3, 3.4]),
      loop(X6, 6, 8, 420, [3, 3.8]),
      { t: 'note', x: 1600, y: 170, s: '●●▲ 三个一组', color: RED, at: [3, 1.6] },
      lbl(960, 640, '零头：0 个', GREY, [4, 1.0], { font: 'kl', size: 50, out: 6 }),
      { t: 'loop', x: X6[9] + 70, y: 420, w: 300, h: 170, color: GREEN, dashed: true, at: [5, 0.6] },
      lbl(X6[9], 560, '第 1 个', GREEN, [5, 1.2], { font: 'kl', size: 38 }),
      fill('s9', [5, 2.6], 'dot'),
      { t: 'check', x: X6[9], y: 290, at: [6, 2.6] }
    ])
  })

  /* 7 小挑战 2：□，□□□，□□□□□，（　） */
  var g7 = groups('sq', [1, 3, 5], { at: 0, y: 380, slotId: 'g7' })
  var C7 = g7.cx
  S.push({
    tag: '小挑战 | 第 2 题',
    beats: [
      { sub: '第二题：□，□□□，□□□□□，下一组画几个？', say: '第二题：一个方块，三个方块，五个方块。下一组，画几个？' },
      { sub: '这次，用哪一招呢？', say: '这次，用哪一招呢？', pause: 4 },
      { sub: '圈不出重复，就数一数：1 个，3 个，5 个。', say: '圈不出重复，就数一数：一个，三个，五个。' },
      { sub: '每组多 2 个：5 + 2 = 7，下一组画 7 个 □。', say: '每组多两个：五加二，等于七，下一组画七个方块。' },
      { sub: '验一验：7 − 2 = 5，对啦！', say: '验一验：七减二，等于五，对啦！' }
    ],
    els: g7.els.concat([
      { t: 'think', x: 960, y: 680, at: 1, out: 2, from: 3, small: true },
      { t: 'badge', x: C7[0], y: 490, s: '1', color: BLUE, at: [2, 2.2] },
      { t: 'badge', x: C7[1], y: 490, s: '3', color: BLUE, at: [2, 2.9] },
      { t: 'badge', x: C7[2], y: 490, s: '5', color: BLUE, at: [2, 3.6] },
      { t: 'arc', x1: C7[0], x2: C7[1], y: 250, s: '+2', color: RED, at: [3, 0.3] },
      { t: 'arc', x1: C7[1], x2: C7[2], y: 250, s: '+2', color: RED, at: [3, 0.7] },
      { t: 'arc', x1: C7[2], x2: C7[3], y: 250, s: '+2', color: RED, dashed: true, at: [3, 1.1] },
      fill('g7', [3, 2.4], '7'),
      lbl(960 - 3 * 80 - 150, 650, '下一组', GREY, [3, 3.0], { font: 'kl', size: 40 })
    ]).concat((function () {
      var a = []
      for (var j = 0; j < 7; j++) a.push({ t: 'shp', k: 'sq', x: 960 - 3 * 80 + j * 80, y: 650, size: 60, at: [3, 3.2 + j * 0.16] })
      return a
    })()).concat([
      { t: 'txt', x: 960, y: 800, s: '7 − 2 = 5', size: 60, font: 'num', color: GREEN, at: [4, 0.6] },
      { t: 'check', x: 1150, y: 795, at: [4, 2.0] }
    ])
  })

  /* 8 结尾 */
  S.push({
    tag: '今天学会了',
    beats: [
      { sub: '今天，我们学会了两招：', say: '今天，我们学会了两招：' },
      { sub: '几个一组圈一圈，数一数每组多几个。', say: '几个一组圈一圈；数一数，每组多几个。' },
      { sub: '快去练习纸上试试吧！', say: '快去练习纸上，试试吧！' }
    ],
    els: [
      { t: 'card', x: 760, y: 440, title: '第一招', sub: '圈一圈', color: BLUE, at: 0, glow: [1, 0] },
      { t: 'card', x: 1160, y: 440, title: '第二招', sub: '数一数', color: RED, at: [0, 0.3], glow: [1, 1.8] },
      { t: 'tape', x: 960, y: 680, s: '去练习纸上试试吧！', size: 50, at: 2 }
    ]
  })

  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
