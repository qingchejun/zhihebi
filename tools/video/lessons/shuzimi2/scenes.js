/* 数字谜（提高篇）讲解视频分镜（重做版）。约定同移多补少两期：at/out/dim 用 beat 序号或 [beat, 秒]。
 * 新元素：blot 墨水点、stick 小棒（path 用 'P' 坐标移动）、strike 划线。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', INKC = '#3a332d'
  var R1 = 380, R2 = 500, R3 = 660, LINE = 580
  var ONES_BAND = 'rgba(63,127,196,0.14)', TENS_BAND = 'rgba(217,68,58,0.12)'

  /* 竖式：a/b/c 三行 [十位, 个位]，'?' 画成方框；ids 形如 r0t / r1o */
  function column(a, b, c, o) {
    var TX = o.TX, OX = o.OX, at = o.at
    var els = [
      { t: 'txt', x: TX, y: 255, s: '十位', size: 36, color: RED, font: 'kai', at: at },
      { t: 'txt', x: OX, y: 255, s: '个位', size: 36, color: BLUE, font: 'kai', at: at },
      { t: 'txt', x: TX - 140, y: R2, s: '+', size: 96, font: 'num', at: at },
      { t: 'line', x: (TX + OX) / 2 - 40, y: LINE, w: 440, at: [at, 0.2] }
    ]
    ;[[a, R1], [b, R2], [c, R3]].forEach(function (row, ri) {
      ;[TX, OX].forEach(function (x, ci) {
        var v = row[0][ci], id = 'r' + ri + (ci === 0 ? 't' : 'o')
        if (v === '?') els.push({ t: 'sym', id: id, k: 'sq', x: x, y: row[1], size: 118, at: [at, 0.1 * ri] })
        else els.push({ t: 'txt', id: id, x: x, y: row[1], s: v, size: 110, font: 'num', at: [at, 0.1 * ri] })
      })
    })
    return els
  }
  function band(x, color, at, out) {
    return { t: 'band', x: x, y: 510, w: 150, h: 430, color: color, at: at, out: out }
  }
  /* 算一算小纸片：lines = [[文字, 颜色, at], ...] */
  function notes(x, lines, at, out) {
    var els = [{ t: 'paper', x: x, y: 470, w: 540, h: 400, at: at, out: out }]
    lines.forEach(function (l, i) {
      els.push({ t: 'txt', x: x, y: 345 + i * 84, s: l[0], size: 52, font: 'num', color: l[1], at: l[2], out: out })
    })
    return els
  }
  /* 两条符号算式：k1 三个符号、k2 两个符号，后两个与第一条后两个上下对齐 */
  function twoRows(k1, k2, s1, s2, at) {
    var Y1 = 340, Y2 = 500, X = [640, 820, 1000], els = []
    function sz(k) { return k === 'tri' ? 112 : 104 }
    els.push({ t: 'txt', x: 520, y: Y1, s: '①', size: 52, color: '#8a7f72', font: 'kai', at: at })
    k1.forEach(function (k, i) {
      els.push({ t: 'sym', id: 'a' + i, k: k, x: X[i], y: Y1, size: sz(k), at: at })
      if (i < 2) els.push({ t: 'txt', x: X[i] + 90, y: Y1, s: '+', size: 80, font: 'num', at: at })
    })
    els.push({ t: 'txt', x: 1095, y: Y1, s: '=', size: 80, font: 'num', at: at })
    els.push({ t: 'txt', x: 1200, y: Y1, s: String(s1), size: 96, font: 'num', at: at })
    var at2 = [at, 0.6]
    els.push({ t: 'txt', x: 520, y: Y2, s: '②', size: 52, color: '#8a7f72', font: 'kai', at: at2 })
    k2.forEach(function (k, i) {
      els.push({ t: 'sym', id: 'b' + i, k: k, x: X[i + 1], y: Y2, size: sz(k), at: at2 })
      if (i < 1) els.push({ t: 'txt', x: X[i + 1] + 90, y: Y2, s: '+', size: 80, font: 'num', at: at2 })
    })
    els.push({ t: 'txt', x: 1095, y: Y2, s: '=', size: 80, font: 'num', at: at2 })
    els.push({ t: 'txt', x: 1200, y: Y2, s: String(s2), size: 96, font: 'num', at: at2 })
    return els
  }
  function fill(id, at, val) { return { t: 'fill', id: id, at: at, val: val } }

  var S = []

  /* 0 开场 */
  S.push({
    tag: null,
    beats: [
      { sub: '小朋友，你好！', say: '小朋友，你好！' },
      { sub: '今天的数字谜，更难一点。', say: '今天的数字谜，更难一点。' }
    ],
    els: [
      { t: 'txt', x: 960, y: 285, s: '奥数 · 数与计算 · 提高篇', size: 40, color: '#8a7f72', font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 430, s: '数字谜', size: 140, at: [0, 0.2] },
      { t: 'stamp', x: 1330, y: 350, s: '提高篇', color: RED, size: 44, rot: -8, at: 1 },
      { t: 'sym', k: 'sq', x: 560, y: 690, size: 90, rot: -6, at: [0, 0.5] },
      { t: 'sym', k: 'ci', x: 960, y: 720, size: 86, at: [0, 0.65] },
      { t: 'sym', k: 'tri', x: 1355, y: 690, size: 100, rot: 5, at: [0, 0.8] }
    ]
  })

  /* 1 墨水故事：33 + 25 = 58 被滴了两滴墨水 */
  var D = [[560, '3'], [668, '3'], [790, '+'], [912, '2'], [1020, '5'], [1142, '='], [1264, '5'], [1350, '8']]
  var e1 = [{ t: 'paper', x: 960, y: 440, w: 1120, h: 330, at: 0, dim: 5 }]
  D.forEach(function (d, i) {
    var hide = i === 0 || i === 4
    e1.push({ t: 'txt', x: d[0], y: 440, s: d[1], size: 110, font: 'num', at: [0, 0.3 + i * 0.05], out: hide ? [1, 1.0] : undefined, dim: hide ? undefined : 5 })
  })
  e1 = e1.concat([
    { t: 'txt', x: 960, y: 220, s: '小明的作业本', size: 40, font: 'kai', color: '#8a7f72', at: 0, out: 5 },
    { t: 'blot', x: 560, y: 440, size: 150, at: [1, 0.8], out: [2, 1.2] },
    { t: 'blot', x: 1020, y: 445, size: 150, at: [1, 1.2], out: [2, 1.2] },
    { t: 'sym', k: 'sq', x: 560, y: 440, size: 112, at: [2, 1.3], dim: 5 },
    { t: 'sym', k: 'sq', x: 1020, y: 440, size: 112, at: [2, 1.3], dim: 5 },
    { t: 'stamp', x: 1330, y: 640, s: '数位谜', color: RED, size: 46, rot: -6, at: 4, out: 5 },
    { t: 'card', x: 760, y: 760, title: '第一招', sub: '个位打头阵', color: BLUE, at: [5, 0.3] },
    { t: 'card', x: 1160, y: 760, title: '第二招', sub: '划掉一样的', color: RED, at: [5, 0.6] }
  ])
  S.push({
    tag: '数字谜（提高）',
    beats: [
      { sub: '这是小明的作业本：33 + 25 = 58。', say: '这是小明的作业本：三十三加二十五，等于五十八。' },
      { sub: '糟糕！滴上了两滴墨水，正好盖住两个数字。', say: '糟糕！滴上了两滴墨水，正好盖住了两个数字。' },
      { sub: '每个墨水点下面，都藏着一个数字。我们用 □ 来表示。', say: '每个墨水点下面，都藏着一个数字。我们用方框来表示。' },
      { sub: '□3 + 2□ = 58，两个 □ 各是几呢？', say: '方框三，加上二方框，等于五十八。两个方框，各是几呢？' },
      { sub: '数字只藏住一半的谜，叫「数位谜」。', say: '数字只藏住一半的谜，叫数位谜。' },
      { sub: '今天，教你两招。', say: '今天，教你两招。' }
    ],
    els: e1
  })

  /* 2 第一招：个位打头阵（□3 + 2□ = 58，不进位） */
  var TX2 = 700, OX2 = 860
  var e2 = [{ t: 'big', x: 960, y: 470, title: '第一招', sub: '个位打头阵', color: BLUE, at: 0, out: 1 }]
    .concat(column(['?', '3'], ['2', '?'], ['5', '8'], { TX: TX2, OX: OX2, at: 1 }))
    .concat([
      band(OX2, ONES_BAND, 2, 4),
      band(TX2, TENS_BAND, 4, 6),
      fill('r1o', [3, 0.9], '5'),
      fill('r0t', [5, 0.9], '3')
    ])
    .concat(notes(1440, [
      ['3 + □ = 8', BLUE, 2], ['8 − 3 = 5', BLUE, [3, 0.4]],
      ['□ + 2 = 5', RED, 4], ['5 − 2 = 3', RED, [5, 0.4]]
    ], [2, 0.0]))
    .concat([
      { t: 'txt', x: 780, y: 800, s: '33 + 25 = 58', size: 64, font: 'num', at: 6 },
      { t: 'check', x: 1040, y: 795, at: [6, 2.4] }
    ])
  S.push({
    tag: '第一招 | 个位打头阵',
    beats: [
      { sub: '第一招：个位打头阵。', say: '第一招，个位打头阵。' },
      { sub: '把算式竖起来写：个位对个位，十位对十位。', say: '把算式竖起来写：个位对个位，十位对十位。' },
      { sub: '先看个位：3 + □ = 8。', say: '先看个位：三加方框，等于八。' },
      { sub: '8 − 3 = 5，个位的 □ 是 5。', say: '八减三，等于五，个位的方框是五。' },
      { sub: '再看十位：□ + 2 = 5。', say: '再看十位：方框加二，等于五。' },
      { sub: '5 − 2 = 3，十位的 □ 是 3。', say: '五减二，等于三，十位的方框是三。' },
      { sub: '验一验：33 + 25 = 58，对啦！', say: '验一验：三十三加二十五，等于五十八，对啦！' }
    ],
    els: e2
  })

  /* 3 满十进一：□9 + 4□ = 72，用小棒演示 */
  var TX3 = 480, OX3 = 640, SY = 450
  var e3 = column(['?', '9'], ['4', '?'], ['7', '2'], { TX: TX3, OX: OX3, at: 0 })
  e3.push(band(OX3, ONES_BAND, 1, 8))
  e3.push({ t: 'txt', x: 1290, y: 270, s: '个位：9 + □，要得 2？', size: 50, font: 'kl', color: BLUE, at: 1, out: 3 })
  e3.push({ t: 'stamp', x: 1290, y: 360, s: '9 比 2 大！', color: '#e09a2b', size: 40, rot: -5, at: 2, out: 3 })
  var bundle = []
  for (var i = 0; i < 9; i++) {
    e3.push({ t: 'item', id: 's' + i, k: 'stick', path: [[null, 'P', [1000 + i * 44, SY]]], at: [3, 0.3 + i * 0.07] })
    bundle.push('s' + i)
  }
  e3.push({ t: 'txt', x: 1176, y: SY + 95, s: '9 根', size: 40, font: 'kai', color: '#6b6158', at: [3, 1.0], out: 5 })
  e3.push({ t: 'item', id: 'n0', k: 'stickB', path: [[null, 'P', [1396, SY]]], at: [4, 1.0] })
  bundle.push('n0')
  /* 捆成一捆：10 根挤到一起，系上红绳 */
  bundle.forEach(function (id, j) {
    var e = e3.filter(function (x) { return x.id === id })[0]
    e.path.push([[5, 0.1], 'P', [1040 + j * 16, SY]])
    e.path.push([[8, 0.4], 'P', [TX3 - 72 + j * 16, LINE + 90]])
  })
  e3.push({ t: 'item', id: 'tie', k: 'tie', path: [[null, 'P', [1112, SY + 10]], [[8, 0.4], 'P', [TX3, LINE + 100]]], at: [5, 0.7] })
  e3.push({ t: 'txt', x: 1112, y: SY + 95, s: '1 捆 = 10 根', size: 40, font: 'kai', color: RED, at: [5, 0.9], out: 8 })
  e3.push({ t: 'item', id: 'n1', k: 'stickB', path: [[null, 'P', [1320, SY]]], at: [6, 0.6] })
  e3.push({ t: 'item', id: 'n2', k: 'stickB', path: [[null, 'P', [1364, SY]]], at: [6, 1.0] })
  e3.push({ t: 'txt', x: 1342, y: SY + 95, s: '2 根', size: 40, font: 'kai', color: BLUE, at: [6, 1.4] })
  e3.push({ t: 'txt', x: 1290, y: 270, s: '9 + □ = 12', size: 56, font: 'num', color: BLUE, at: [6, 2.4] })
  e3.push({ t: 'txt', x: 1290, y: 650, s: '1 + 2 = 3', size: 56, font: 'num', color: BLUE, at: 7 })
  e3.push(fill('r1o', [7, 2.0], '3'))
  e3.push({ t: 'carry', x: TX3 + 54, y: LINE - 26, at: [8, 1.2] })
  e3.push(band(TX3, TENS_BAND, 9, 11))
  e3.push({ t: 'txt', x: 1290, y: 760, s: '□ + 4 + 1 = 7　→　□ = 2', size: 52, font: 'num', color: RED, at: 9, out: 11 })
  e3.push(fill('r0t', [10, 0.8], '2'))
  e3.push({ t: 'txt', x: 1290, y: 760, s: '29 + 43 = 72', size: 60, font: 'num', at: 11 })
  e3.push({ t: 'check', x: 1550, y: 755, at: [11, 2.4] })
  /* 捆好的那一捆送到十位后淡出（进位圈接替） */
  bundle.concat(['tie']).forEach(function (id) { e3.filter(function (x) { return x.id === id })[0].out = [8, 1.3] })
  S.push({
    tag: '第一招 | 满十进一',
    beats: [
      { sub: '再看一道：□9 + 4□ = 72。', say: '再看一道：方框九，加上四方框，等于七十二。' },
      { sub: '还是个位打头阵：9 + □，个位要得 2？', say: '还是个位打头阵：九加方框，个位要得二？' },
      { sub: '可是 9 已经比 2 大了！这是怎么回事？', say: '可是，九已经比二大了！这是怎么回事？' },
      { sub: '我们拿小棒摆一摆。个位先有 9 根。', say: '我们拿小棒摆一摆。个位先有九根。' },
      { sub: '再添 1 根，正好 10 根——', say: '再添一根，正好十根——' },
      { sub: '捆成一捆！', say: '捆成一捆！' },
      { sub: '再添 2 根，个位就是 2 了。', say: '再添两根，个位就是二了。' },
      { sub: '一共添了 1 + 2 = 3 根，个位的 □ 是 3。', say: '一共添了一加二，等于三根，个位的方框是三。' },
      { sub: '捆好的这一捆，送到十位去，这就叫「满十进一」。', say: '捆好的这一捆，送到十位去，这就叫，满十进一。' },
      { sub: '十位：□ + 4，再加上进来的 1，等于 7。', say: '十位：方框加四，再加上进来的一，等于七。' },
      { sub: '7 − 1 − 4 = 2，十位的 □ 是 2。', say: '七减一，再减四，等于二，十位的方框是二。' },
      { sub: '验一验：29 + 43 = 72，对啦！', say: '验一验：二十九加四十三，等于七十二，对啦！' }
    ],
    els: e3
  })

  /* 4 第二招：划掉一样的（○+○+△=14，○+△=9） */
  var e4 = [{ t: 'big', x: 960, y: 470, title: '第二招', sub: '划掉一样的', color: RED, at: 0, out: 1 }]
    .concat(twoRows(['ci', 'ci', 'tri'], ['ci', 'tri'], 14, 9, 1))
    .concat([
      { t: 'stamp', x: 1560, y: 420, s: '都有两个符号', color: '#8a7f72', size: 36, rot: -4, at: [2, 0.6], out: 3 },
      { t: 'band', x: 910, y: 420, w: 330, h: 300, color: 'rgba(63,127,196,0.12)', at: 3, out: 5 },
      { t: 'pilltxt', x: 910, y: 610, s: '一样的', color: BLUE, at: [3, 1.6], out: 4 },
      { t: 'strike', x: 910, y: 340, w: 320, at: [4, 0.3] },
      { t: 'strike', x: 910, y: 500, w: 320, at: [4, 0.6] },
      { t: 'ring', x: 640, y: 340, r: 74, at: 5, out: 7 },
      { t: 'txt', x: 960, y: 650, s: '○ = 14 − 9 = 5', size: 64, font: 'num', color: RED, at: [5, 1.2], out: 6 },
      fill('a0', [5, 3.0], '5'), fill('a1', [5, 3.2], '5'), fill('b0', [5, 3.4], '5'),
      { t: 'txt', x: 960, y: 650, s: '5 + △ = 9　　△ = 4', size: 60, font: 'num', color: INKC, at: 6, out: 7 },
      fill('a2', [6, 3.0], '4'), fill('b1', [6, 3.0], '4'),
      { t: 'check', x: 1330, y: 340, at: [7, 2.2] },
      { t: 'check', x: 1330, y: 500, at: [7, 3.8] }
    ])
  S.push({
    tag: '第二招 | 划掉一样的',
    beats: [
      { sub: '第二招：划掉一样的。', say: '第二招，划掉一样的。' },
      { sub: '○ + ○ + △ = 14，○ + △ = 9。△ 是几？', say: '圆圈加圆圈加三角形，等于十四；圆圈加三角形，等于九。三角形是几？' },
      { sub: '两条算式都藏着两个符号，没法直接算。', say: '两条算式，都藏着两个符号，没法直接算。' },
      { sub: '上下对齐看一看：第二条的 ○ + △，第一条里也有。', say: '上下对齐看一看：第二条的圆圈加三角形，第一条里也有。' },
      { sub: '把一样的部分，划掉！', say: '把一样的部分，划掉！' },
      { sub: '剩下的：第一条多出一个 ○，和多出 14 − 9 = 5。所以 ○ 是 5。', say: '剩下的：第一条多出一个圆圈，和多出十四减九，等于五。所以，圆圈是五。' },
      { sub: '带进第二条：5 + △ = 9，△ 是 4。', say: '带进第二条：五加三角形，等于九，三角形是四。' },
      { sub: '验一验：5 + 5 + 4 = 14，5 + 4 = 9，全对！', say: '验一验：五加五加四，等于十四；五加四，等于九。全对！' }
    ],
    els: e4
  })

  /* 5 口诀（网站讲解页原文；最后一句是减法用的） */
  S.push({
    tag: '记住口诀',
    beats: [
      { sub: '记住这四句口诀：', say: '记住这四句口诀：' },
      { sub: '数位分开看，', say: '数位，分开看，' },
      { sub: '个位打头阵；', say: '个位，打头阵；' },
      { sub: '满十要进一，', say: '满十，要进一，' },
      { sub: '借一要还一。', say: '借一，要还一。' },
      { sub: '最后一句是做减法时用的，以后我们再练。', say: '最后一句，是做减法时用的，以后我们再练。' }
    ],
    els: [
      { t: 'paper', x: 960, y: 480, w: 900, h: 460, at: 0 },
      { t: 'chant', x: 760, y: 410, s: '数位分开看，', color: BLUE, at: 1 },
      { t: 'chant', x: 1165, y: 410, s: '个位打头阵；', color: BLUE, at: 2 },
      { t: 'chant', x: 760, y: 560, s: '满十要进一，', color: RED, at: 3 },
      { t: 'chant', x: 1165, y: 560, s: '借一要还一。', color: '#8a7f72', at: 4 },
      { t: 'stamp', x: 1390, y: 650, s: '减法用', color: '#8a7f72', size: 34, rot: -6, at: 5 }
    ]
  })

  /* 6 小挑战 1：□7 + 1□ = 45 */
  var TX6 = 700, OX6 = 860
  var e6 = column(['?', '7'], ['1', '?'], ['4', '5'], { TX: TX6, OX: OX6, at: 1 })
    .concat([
      { t: 'think', x: 1440, y: 470, at: 2, out: 3, from: 3, small: true },
      band(OX6, ONES_BAND, 3, 5),
      band(TX6, TENS_BAND, 5, 6),
      fill('r1o', [4, 1.4], '8'),
      { t: 'carry', x: TX6 + 54, y: LINE - 26, at: [4, 2.6] },
      fill('r0t', [5, 2.6], '2')
    ])
    .concat(notes(1440, [
      ['7 比 5 大 → 进 1', '#e09a2b', [3, 3.0]], ['7 + □ = 15　□ = 8', BLUE, 4],
      ['□ + 1 + 1 = 4', RED, 5], ['□ = 2', RED, [5, 2.6]]
    ], 3))
    .concat([
      { t: 'txt', x: 780, y: 800, s: '27 + 18 = 45', size: 64, font: 'num', at: 6 },
      { t: 'check', x: 1040, y: 795, at: [6, 2.4] }
    ])
  S.push({
    tag: '小挑战 | 第 1 题',
    beats: [
      { sub: '小挑战，第一题：', say: '小挑战，第一题：' },
      { sub: '□7 + 1□ = 45，两个 □ 各是几？', say: '方框七，加上一方框，等于四十五。两个方框，各是几？' },
      { sub: '想一想。', say: '想一想。', pause: 4 },
      { sub: '揭晓答案：个位 7 + □ 要得 5，7 比 5 大，说明满十进了 1。', say: '揭晓答案：个位，七加方框要得五，七比五大，说明满十进了一。' },
      { sub: '7 + □ = 15，个位的 □ 是 8，向十位进 1。', say: '七加方框，等于十五，个位的方框是八，向十位进一。' },
      { sub: '十位：□ + 1，再加进来的 1，等于 4，□ 是 2。', say: '十位：方框加一，再加进来的一，等于四，方框是二。' },
      { sub: '验一验：27 + 18 = 45，对啦！', say: '验一验：二十七加十八，等于四十五，对啦！' }
    ],
    els: e6
  })

  /* 7 小挑战 2：△ + △ + ○ = 13，△ + ○ = 8 */
  var e7 = twoRows(['tri', 'tri', 'ci'], ['tri', 'ci'], 13, 8, 0).concat([
    { t: 'think', x: 1500, y: 680, at: [1, 1.4], out: 2, from: 3, small: true },
    { t: 'strike', x: 910, y: 340, w: 320, at: [2, 1.6] },
    { t: 'strike', x: 910, y: 500, w: 320, at: [2, 1.9] },
    { t: 'ring', x: 640, y: 340, r: 74, at: [2, 2.6], out: 4 },
    { t: 'txt', x: 960, y: 650, s: '△ = 13 − 8 = 5', size: 64, font: 'num', color: RED, at: 3, out: 4 },
    fill('a0', [3, 2.6], '5'), fill('a1', [3, 2.8], '5'), fill('b0', [3, 3.0], '5'),
    { t: 'txt', x: 960, y: 650, s: '5 + ○ = 8　　○ = 3', size: 60, font: 'num', color: INKC, at: 4 },
    fill('a2', [4, 2.4], '3'), fill('b1', [4, 2.4], '3'),
    { t: 'check', x: 1330, y: 340, at: [5, 2.2] },
    { t: 'check', x: 1330, y: 500, at: [5, 3.6] }
  ])
  S.push({
    tag: '小挑战 | 第 2 题',
    beats: [
      { sub: '第二题：△ + △ + ○ = 13，△ + ○ = 8。○ 是几？', say: '第二题：三角形加三角形加圆圈，等于十三；三角形加圆圈，等于八。圆圈是几？' },
      { sub: '这次，用哪一招呢？', say: '这次，用哪一招呢？', pause: 4 },
      { sub: '划掉一样的：两条都有 △ + ○，划掉！', say: '划掉一样的：两条都有三角形加圆圈，划掉！' },
      { sub: '第一条多出一个 △，13 − 8 = 5，△ 是 5。', say: '第一条多出一个三角形，十三减八，等于五，三角形是五。' },
      { sub: '带进第二条：5 + ○ = 8，○ 是 3。', say: '带进第二条：五加圆圈，等于八，圆圈是三。' },
      { sub: '验一验：5 + 5 + 3 = 13，5 + 3 = 8，全对！', say: '验一验：五加五加三，等于十三；五加三，等于八。全对！' }
    ],
    els: e7
  })

  /* 8 结尾 */
  S.push({
    tag: '今天学会了',
    beats: [
      { sub: '今天，我们学会了两招：', say: '今天，我们学会了两招：' },
      { sub: '个位打头阵，划掉一样的。', say: '个位打头阵，划掉一样的。' },
      { sub: '快去练习纸上试试吧！', say: '快去练习纸上，试试吧！' }
    ],
    els: [
      { t: 'card', x: 760, y: 450, title: '第一招', sub: '个位打头阵', color: BLUE, at: 0, glow: [1, 0] },
      { t: 'card', x: 1160, y: 450, title: '第二招', sub: '划掉一样的', color: RED, at: [0, 0.3], glow: [1, 1.3] },
      { t: 'tape', x: 940, y: 690, s: '去练习纸上试试吧！', size: 46, at: 2 },
      { t: 'mag', x: 1290, y: 670, at: [2, 0.4] }
    ]
  })

  S.layout = { YA: 380, YB: 590, X0: 480, G: 92 }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
