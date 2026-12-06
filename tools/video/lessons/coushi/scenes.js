/* 02 凑十、平十和破十 · 讲解视频分镜 v1（2026-12-05，课型 method：三招）
 * 引入：9 + 6，十格盒里 9 个只差 1 个，拿 1 个过去 → 10 和 5 → 15。
 * 地图：加法一招（凑十）+ 减法两招（破十、平十），都是「先到 10，再算剩下的」。
 * 先认识：10 的好朋友（1 和 9 …… 5 和 5）、分一分（6 分成 1 和 5）；你来试 7 的好朋友 → 3。
 * 第一招 凑十：9 + 6 → 6 分成 1 和 5 → 10 + 5 = 15。你来试 8 + 5 = 13。
 * 第二招 破十（冲突：减法个位不够减，凑十用不上）：15 − 9 → 15 分成 10 和 5 → 10 − 9 = 1，1 + 5 = 6。你来试 14 − 8 = 6。
 * 第三招 平十（冲突：13 − 4 用破十要先减再加，绕一圈）：4 分成 3 和 1 → 13 − 3 = 10，10 − 1 = 9。你来试 12 − 4 = 8。
 * 用哪一招：加法 → 凑十；减 9、8 大数 → 破十；减数只比个位多一点 → 平十（和讲解页「用哪一招」、出题器范围一致）。
 * 挑战：7 + 5 = 12（凑十）、16 − 9 = 7（破十）、15 − 7 = 8（平十）。想一想：38 + 5、43 − 5（只问不答）。
 * 读音：「差几」读 chà，句子用 tts 写成「岔」；「减数」名词读 shù，tts 写成「减树」。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'

  function lbl(x, y, s, color, at, o) {
    o = o || {}
    return { t: 'txt', id: o.id, x: x, y: y, s: s, size: o.size || 44, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, glow2: o.glow2, overlapOk: true }
  }
  function num(x, y, s, color, at, o) {
    o = o || {}
    o.font = 'num'; o.size = o.size || 96
    return lbl(x, y, s, color || INK, at, o)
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
  function seg(x1, y1, x2, y2, at, color, o) {
    o = o || {}
    return { t: 'seg', x1: x1, y1: y1, x2: x2, y2: y2, color: color || GREY, sw: o.sw || 6, at: at, out: o.out }
  }
  function harrow(x1, x2, y, at, color) { return { t: 'harrow', x1: x1, x2: x2, y: y, color: color || GREY, at: at } }
  function cross(x, y, at, o) {
    var html = '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M14 14 L106 106 M106 14 L14 106" fill="none" stroke="' + RED + '" stroke-width="11" stroke-linecap="round"/>'
    return svg(x - 60, y - 60, 120, 120, html, at, { draw: true, dur: 0.5, out: (o || {}).out })
  }
  /* 分一分：从 (x, y) 往下分叉，两块写在 (x ± 70, y + 110) */
  function split(x, y, a, b, color, at, atB, o) {
    o = o || {}
    return [
      seg(x, y, x - 60, y + 66, at, color),
      seg(x, y, x + 60, y + 66, at, color),
      num(x - 70, y + 112, a, color, at, { size: 80, glow: o.glowA, glow2: o.glowA2 }),
      num(x + 70, y + 112, b, color, atB || at, { size: 80, glow: o.glowB, glow2: o.glowB2 })
    ]
  }

  /* ---------- 十格盒 ---------- */
  var C = 110
  function frame(x0, y0, at) {
    var h = ''
    for (var i = 0; i < 10; i++) h += '<rect x="' + (4 + (i % 5) * C) + '" y="' + (4 + Math.floor(i / 5) * C) + '" width="' + C + '" height="' + C + '" fill="#fffaf0" stroke="' + INK + '" stroke-width="4"/>'
    return svg(x0 - 4, y0 - 4, 5 * C + 8, 2 * C + 8, h, at, { anim: 'fade' })
  }
  function dot(cx, cy, color, at, o) {
    o = o || {}
    return svg(cx - 40, cy - 40, 80, 80, '<circle cx="40" cy="40" r="36" fill="' + color + '"/>', at, { anim: 'pop', move: o.move, glow: o.glow })
  }
  function cell(x0, y0, i) { return [x0 + (i % 5) * C + C / 2, y0 + Math.floor(i / 5) * C + C / 2] }

  var S = []

  /* ---------- 0 开场 ---------- */
  S.push({
    tag: null,
    beats: [
      { sub: '小朋友，你好！', say: '小朋友，你好！', pitch: '+5Hz' },
      { sub: '今天学凑十、平十和破十：不掰手指，也能算得快。', say: '今天学凑十、平十和破十：不掰手指，也能算得快。' }
    ],
    els: [
      { t: 'txt', x: 960, y: 200, s: '奥数 · 数与计算', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 330, s: '凑十、平十和破十', size: 104, at: [0, 0.2] },
      lbl(960, 560, '不掰手指，也能算得快', GREY, [1, '不掰手指'], { size: 54 })
    ]
  })

  /* ---------- 1 引入：9 + 6 ---------- */
  var AX = 220, AY = 300, BX = 1150, BY = 300
  var els1 = [
    num(760, 180, '9 + 6 =', INK, [0, 0.2], { size: 90 }),
    { t: 'slot', id: 'q1', x: 1010, y: 180, size: 130, at: [0, 0.3] },
    frame(AX, AY, [2, '看']), frame(BX, BY, [0, 0.4]),
    lbl(AX + 2.5 * C, AY + 2 * C + 60, '9 个', BLUE, [2, '九个'], { size: 48, out: [3, '一盒十个'] }),
    lbl(BX + 2.5 * C, BY + 2 * C + 60, '6 个', RED, [0, 0.4], { size: 48, out: [3, '拿一个'] }),
    lbl(BX + 2.5 * C, BY + 2 * C + 60, '还剩 5 个', RED, [3, '还剩'], { size: 48 })
  ]
  for (var i = 0; i < 9; i++) { var p = cell(AX, AY, i); els1.push(dot(p[0], p[1], BLUE, [2, '九个', i * 0.05])) }
  var empty = cell(AX, AY, 9)
  els1.push(svg(empty[0] - 40, empty[1] - 40, 80, 80, '<circle cx="40" cy="40" r="34" fill="none" stroke="' + RED + '" stroke-width="5" stroke-dasharray="10 8"/>', [2, '只差一个'], { anim: 'pop', glow: [2, '只差一个'] }))
  for (var j = 0; j < 6; j++) {
    var q = cell(BX, BY, j)
    if (j === 0) els1.push(dot(empty[0], empty[1], RED, [0, 0.4], { move: [[3, '拿一个'], q[0] - empty[0], q[1] - empty[1]] }))
    else els1.push(dot(q[0], q[1], RED, [0, 0.4 + j * 0.05]))
  }
  els1.push(lbl(AX + 2.5 * C, AY + 2 * C + 60, '满 10 个！', GREEN, [3, '一盒十个'], { size: 48 }))
  els1.push(fill('q1', [4, '十五'], '15'))
  els1.push({ t: 'stamp', x: 960, y: 760, s: '10 + 5 = 15', color: RED, size: 64, rot: -3, at: [4, '一眼'] })
  S.push({
    tag: '先想一想',
    beats: [
      { sub: '9 + 6 等于几？', say: '九加六，等于几？', rate: '-6%' },
      { sub: '掰手指要掰 6 下，又慢，又容易数错。', say: '掰手指，要掰六下，又慢，又容易数错。' },
      { sub: '看：9 个只差 1 个，就装满 10 个！', say: '看：九个只差一个，就装满十个！', pitch: '+5Hz' },
      { sub: '拿 1 个过去：一盒 10 个，还剩 5 个。', say: '拿一个过去：一盒十个，还剩五个。' },
      { sub: '10 加 5，就是 15！一眼就看出来！', say: '十加五，就是十五！一眼就看出来！', pitch: '+5Hz', pause: 0.8 }
    ],
    els: els1
  })

  /* ---------- 2 地图：三招 ---------- */
  var MX = [400, 960, 1520]
  function mapEls(at, lit) {
    return [
      node(960, 200, 560, '凑十、平十和破十', INK, at, { size: 50 }),
      seg(960, 242, MX[0], 360, lit ? at : [0, '加法一招'], GREY, { sw: 5 }),
      seg(960, 242, MX[1], 360, lit ? at : [0, '减法两招'], GREY, { sw: 5 }),
      seg(960, 242, MX[2], 360, lit ? at : [0, '减法两招', 0.3], GREY, { sw: 5 }),
      node(MX[0], 405, 400, '加法：凑十法', BLUE, lit ? at : [0, '加法一招'], { size: 44 }),
      node(MX[1], 405, 400, '减法：破十法', RED, lit ? at : [0, '减法两招'], { size: 44 }),
      node(MX[2], 405, 400, '减法：平十法', ORANGE, lit ? at : [0, '减法两招', 0.3], { size: 44 })
    ]
  }
  S.push({
    tag: '今天学什么',
    beats: [
      { sub: '今天学三招：加法一招，减法两招。', say: '今天学三招：加法一招，减法两招。' },
      { sub: '三招都是一个想法：先到 10，再算剩下的！', say: '三招都是一个想法：先到十，再算剩下的！', pause: 0.5 }
    ],
    els: mapEls(0, false).concat([
      lbl(960, 640, '先到 10，再算剩下的', RED, [1, '先到十'], { size: 64, glow: [1, '先到十'] })
    ])
  })

  /* ---------- 3 先认识：10 的好朋友、分一分 ---------- */
  var PX = [360, 660, 960, 1260, 1560]
  var PK = ['一和九', '二和八', '三和七', '四和六', '五和五']
  var PS = ['1 和 9', '2 和 8', '3 和 7', '4 和 6', '5 和 5']
  var els3 = [lbl(960, 170, '10 的好朋友：合起来是 10', INK, [0, '十的好朋友'], { size: 56 })]
  PX.forEach(function (x, k) {
    els3.push(node(x, 320, 240, PS[k], k % 2 ? RED : BLUE, [1, PK[k]], { size: 52 }))
  })
  els3.push(num(960, 500, '6', INK, [2, '分一分'], { size: 90 }))
  els3 = els3.concat(split(960, 550, '1', '5', ORANGE, [2, '一和五']))
  S.push({
    tag: '先认识',
    beats: [
      { sub: '先认识：10 的好朋友，合起来是 10 的两个数。', say: '先认识：十的好朋友，就是合起来是十的两个数。', tts: '先认识：十的好朋友，就是合起来是十的两个树。' },
      { sub: '1 和 9，2 和 8，3 和 7，4 和 6，5 和 5。', say: '一和九，二和八，三和七，四和六，五和五。', rate: '-6%' },
      { sub: '还要会分一分：6 可以分成 1 和 5。', say: '还要会分一分：六，可以分成一和五。', pause: 0.6 }
    ],
    els: els3
  })

  /* ---------- 4 你来试：好朋友 ---------- */
  S.push({
    tag: '先认识 | 你来试',
    beats: [
      { sub: '你来试：7 的好朋友是几？', say: '你来试：七的好朋友是几？', rate: '-6%' },
      { sub: '想一想。', say: '想一想。', pause: 5 },
      { sub: '7 和 3，合起来是 10。是 3！', say: '七和三，合起来是十。是三！', pause: 1 }
    ],
    els: [
      num(760, 400, '7 + □ = 10', INK, [0, '七的好朋友'], { size: 96 }),
      num(760, 540, '7 + 3 = 10', GREEN, [2, '七和三'], { size: 80 }),
      { t: 'slot', id: 'q4', x: 1560, y: 400, size: 200, at: [0, '是几'] },
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q4' },
      fill('q4', [2, '是三'], '3')
    ]
  })

  /* ---------- 5 第一招：凑十法 9 + 6 ---------- */
  /* 算式一排：数在 y = 340；被拆的数下面分叉；两步算式写在右边 */
  var EY = 330
  S.push({
    tag: '第一招 | 凑十法',
    beats: [
      { sub: '第一招：凑十法。加法，就先凑成 10。', say: '第一招：凑十法。做加法，就先凑成十。' },
      { sub: '9 + 6：9 差几到 10？差 1。', say: '九加六：九，差几到十？差一。', tts: '九加六：九，岔几到十？岔一。' },
      { sub: '那就把 6 分成 1 和 5。', say: '那就把六，分成一和五。' },
      { sub: '9 + 1 = 10，凑成 10！', say: '九加一，等于十，凑成十！', pitch: '+5Hz' },
      { sub: '10 再加剩下的 5，等于 15！', say: '十，再加剩下的五，等于十五！', pause: 1 },
      { sub: '小心：凑成 10 别停下，还有剩下的 5！', say: '小心：凑成十，别停下，还有剩下的五！', pitch: '+5Hz', pause: 0.8 }
    ],
    els: [
      node(1240, 150, 300, '第一招', BLUE, [0, '第一招'], { size: 44 }),
      lbl(1500, 150, '凑十法', BLUE, [0, '凑十法'], { size: 56 }),
      num(300, EY, '9', BLUE, [1, '九加六'], { glow: [1, '差几到十'], glow2: [3, '九加一'] }),
      num(420, EY, '+', INK, [1, '九加六']),
      num(540, EY, '6', INK, [1, '九加六']),
      num(660, EY, '=', INK, [1, '九加六']),
      { t: 'slot', id: 'q5', x: 820, y: EY, size: 150, at: [1, '九加六'] }
    ].concat(split(540, EY + 60, '1', '5', ORANGE, [2, '一和五'], null, { glowA: [3, '九加一'], glowB: [4, '剩下的五'], glowB2: [5, '剩下的五'] }), [
      num(1380, 330, '9 + 1 = 10', BLUE, [3, '九加一'], { size: 80 }),
      num(1380, 460, '10 + 5 = 15', RED, [4, '再加'], { size: 80 }),
      fill('q5', [4, '十五'], '15'),
      { t: 'stamp', x: 1380, y: 620, s: '答：9 + 6 = 15', color: RED, size: 60, rot: -3, at: [4, '十五'] },
      lbl(700, 700, '别停在 10，还有剩下的 5', RED, [5, '小心'], { size: 52 })
    ])
  })

  /* ---------- 6 你来试：8 + 5 ---------- */
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      { sub: '你来试：8 + 5 等于几？', say: '你来试：八加五，等于几？', rate: '-6%' },
      { sub: '想一想。', say: '想一想。', pause: 5 },
      { sub: '8 差 2，5 分成 2 和 3。10 + 3 = 13！', say: '八差二，五分成二和三。十加三，十三！', tts: '八岔二，五分成二和三。十加三，十三！', pause: 1 }
    ],
    els: [
      num(760, 360, '8 + 5', INK, [0, '八加五'], { size: 110 }),
      num(760, 520, '8 + 2 = 10　10 + 3 = 13', GREEN, [2, '八差二'], { size: 60 }),
      { t: 'slot', id: 'q6', x: 1560, y: 400, size: 200, at: [0, '等于几'] },
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q6' },
      fill('q6', [2, '十三'], '13')
    ]
  })

  /* ---------- 7 第二招：破十法 15 − 9 ---------- */
  S.push({
    tag: '第二招 | 破十法',
    beats: [
      { sub: '减法呢？15 − 9：个位 5 减 9，不够减！', say: '减法呢？十五减九：个位五减九，不够减！', pitch: '+5Hz' },
      { sub: '凑十用不上了。第二招：破十法！', say: '凑十用不上了。第二招：破十法！' },
      { sub: '把 15 分成 10 和 5。', say: '把十五，分成十和五。' },
      { sub: '先拿 10 去减 9：10 − 9 = 1。', say: '先拿十去减九：十减九，等于一。' },
      { sub: '1 再和剩下的 5 合起来：1 + 5 = 6！', say: '一，再和剩下的五合起来：一加五，等于六！', pause: 1 },
      { sub: '小心：减完别忘了，加上剩下的 5！', say: '小心：减完别忘了，加上剩下的五！', pitch: '+5Hz', pause: 0.8 }
    ],
    els: [
      num(300, EY, '15', INK, [0, '十五减九']),
      num(440, EY, '−', INK, [0, '十五减九']),
      num(560, EY, '9', RED, [0, '十五减九'], { glow: [3, '去减九'] }),
      num(680, EY, '=', INK, [0, '十五减九']),
      { t: 'slot', id: 'q7', x: 840, y: EY, size: 150, at: [0, '十五减九'] },
      lbl(1380, 330, '5 − 9 不够减！', RED, [0, '不够减'], { size: 56, out: [1, '破十法'] }),
      cross(1660, 330, [0, '不够减'], { out: [1, '破十法'] }),
      node(1240, 150, 300, '第二招', RED, [1, '第二招'], { size: 44 }),
      lbl(1500, 150, '破十法', RED, [1, '破十法'], { size: 56 })
    ].concat(split(300, EY + 60, '10', '5', ORANGE, [2, '十和五'], null, { glowA: [3, '先拿十'], glowB: [4, '剩下的五'], glowB2: [5, '剩下的五'] }), [
      num(1380, 330, '10 − 9 = 1', BLUE, [3, '十减九'], { size: 80 }),
      num(1380, 460, '1 + 5 = 6', RED, [4, '一加五'], { size: 80 }),
      fill('q7', [4, '等于六'], '6'),
      { t: 'stamp', x: 1380, y: 620, s: '答：15 − 9 = 6', color: RED, size: 60, rot: -3, at: [4, '等于六'] },
      lbl(700, 700, '减完还要加上剩下的 5', RED, [5, '小心'], { size: 52 })
    ])
  })

  /* ---------- 8 你来试：14 − 8 ---------- */
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      { sub: '你来试：14 − 8 等于几？', say: '你来试：十四减八，等于几？', rate: '-6%' },
      { sub: '想一想。', say: '想一想。', pause: 5 },
      { sub: '14 分成 10 和 4：10 − 8 = 2，2 + 4 = 6！', say: '十四分成十和四：十减八得二，二加四，等于六！', pause: 1 }
    ],
    els: [
      num(760, 360, '14 − 8', INK, [0, '十四减八'], { size: 110 }),
      num(760, 520, '10 − 8 = 2　2 + 4 = 6', GREEN, [2, '十四分成'], { size: 60 }),
      { t: 'slot', id: 'q8', x: 1560, y: 400, size: 200, at: [0, '等于几'] },
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q8' },
      fill('q8', [2, '等于六'], '6')
    ]
  })

  /* ---------- 9 第三招：平十法 13 − 4 ---------- */
  S.push({
    tag: '第三招 | 平十法',
    beats: [
      { sub: '再看 13 − 4。用破十：10 − 4 = 6，6 + 3 = 9。', say: '再看十三减四。用破十：十减四得六，六加三得九。' },
      { sub: '先减再加，绕了一圈。有更顺的办法吗？', say: '先减再加，绕了一圈。有没有更顺的办法？', rate: '-6%' },
      { sub: '第三招：平十法。13 先减 3，正好退到 10。', say: '第三招：平十法。十三先减三，正好退到十。', pitch: '+5Hz' },
      { sub: '所以把 4 分成 3 和 1：13 − 3 = 10，', say: '所以把四，分成三和一：十三减三，等于十；' },
      { sub: '10 再减 1，等于 9！两步都是减。', say: '十，再减一，等于九！两步都是减。', pause: 1 },
      { sub: '小心：第二步是减 1，不是加 1！', say: '小心：第二步是减一，不是加一！', pitch: '+5Hz', pause: 0.8 }
    ],
    els: [
      num(300, EY, '13', INK, [0, '十三减四'], { glow: [2, '十三先减三'] }),
      num(440, EY, '−', INK, [0, '十三减四']),
      num(560, EY, '4', ORANGE, [0, '十三减四']),
      num(680, EY, '=', INK, [0, '十三减四']),
      { t: 'slot', id: 'q9', x: 840, y: EY, size: 150, at: [0, '十三减四'] },
      num(1380, 330, '10 − 4 = 6　6 + 3 = 9', GREY, [0, '用破十'], { size: 60, out: [2, '第三招'] }),
      lbl(1380, 460, '先减再加，绕了一圈', GREY, [1, '绕了一圈'], { size: 50, out: [2, '第三招'] }),
      node(1240, 150, 300, '第三招', ORANGE, [2, '第三招'], { size: 44 }),
      lbl(1500, 150, '平十法', ORANGE, [2, '平十法'], { size: 56 })
    ].concat(split(560, EY + 60, '3', '1', ORANGE, [3, '三和一'], null, { glowA: [3, '十三减三'], glowB: [4, '再减一'], glowB2: [5, '减一'] }), [
      num(1380, 330, '13 − 3 = 10', BLUE, [3, '十三减三'], { size: 80 }),
      num(1380, 460, '10 − 1 = 9', RED, [4, '再减一'], { size: 80 }),
      fill('q9', [4, '等于九'], '9'),
      { t: 'stamp', x: 1380, y: 620, s: '答：13 − 4 = 9', color: RED, size: 60, rot: -3, at: [4, '两步'] },
      lbl(700, 700, '第二步是减，不是加', RED, [5, '小心'], { size: 52 })
    ])
  })

  /* ---------- 10 你来试：12 − 4 ---------- */
  S.push({
    tag: '第三招 | 你来试',
    beats: [
      { sub: '你来试：12 − 4，用平十法。', say: '你来试：十二减四，用平十法。', rate: '-6%' },
      { sub: '想一想。', say: '想一想。', pause: 5 },
      { sub: '4 分成 2 和 2：12 − 2 = 10，10 − 2 = 8！', say: '四分成二和二：十二减二得十，十减二，等于八！', pause: 1 }
    ],
    els: [
      num(760, 360, '12 − 4', INK, [0, '十二减四'], { size: 110 }),
      num(760, 520, '12 − 2 = 10　10 − 2 = 8', GREEN, [2, '四分成'], { size: 60 }),
      { t: 'slot', id: 'q10', x: 1560, y: 400, size: 200, at: [0, '平十法'] },
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q10' },
      fill('q10', [2, '等于八'], '8')
    ]
  })

  /* ---------- 11 用哪一招：判断流程 ---------- */
  S.push({
    tag: '用哪一招',
    beats: [
      { sub: '遇到题，先看是加法还是减法。', say: '遇到题，先看：是加法，还是减法。' },
      { sub: '加法，个位加起来超过 10：凑十法。', say: '加法，个位加起来超过十：用凑十法。' },
      { sub: '减法，减 9、8 这样的大数：破十法。', say: '减法，减九、减八这样的大数：用破十法。', tts: '减法，减九、减八这样的大树：用破十法。' },
      { sub: '减数只比个位多一点点：平十法。', say: '减数只比个位多一点点：用平十法。', tts: '减树只比个位多一点点：用平十法。', pause: 0.8 }
    ],
    els: [
      node(960, 150, 300, '看题目', INK, [0, '先看'], { size: 46 }),
      seg(900, 192, 480, 290, [0, '加法'], GREY, { sw: 5 }),
      seg(1020, 192, 1360, 290, [0, '减法'], GREY, { sw: 5 }),
      node(480, 330, 300, '加法', BLUE, [0, '加法'], { size: 46 }),
      node(1360, 330, 460, '减法，个位不够减', RED, [0, '减法'], { size: 42 }),
      seg(480, 372, 480, 560, [1, '凑十法'], BLUE, { sw: 5 }),
      node(480, 600, 340, '凑十法', BLUE, [1, '凑十法'], { size: 50 }),
      lbl(640, 470, '个位凑过 10', GREY, [1, '超过十'], { size: 38 }),
      seg(1300, 372, 1080, 560, [2, '大数'], RED, { sw: 5 }),
      seg(1420, 372, 1640, 560, [3, '多一点点'], ORANGE, { sw: 5 }),
      lbl(1000, 470, '减 9、8 大数', GREY, [2, '大数'], { size: 38 }),
      lbl(1680, 470, '只多一点点', GREY, [3, '多一点点'], { size: 38 }),
      node(1080, 600, 300, '破十法', RED, [2, '用破十法'], { size: 50 }),
      node(1640, 600, 300, '平十法', ORANGE, [3, '用平十法'], { size: 50 })
    ]
  })

  /* ---------- 12 挑战：三道各用哪一招 ---------- */
  var CY = [230, 370, 510]
  S.push({
    tag: '挑战 | 用哪一招？',
    beats: [
      { sub: '挑战：这三道题，各用哪一招？', say: '挑战：这三道题，各用哪一招？算出来是几？', rate: '-6%', pause: 5 },
      { sub: '7 + 5 是加法：凑十，等于 12。', say: '七加五，是加法：凑十，等于十二。' },
      { sub: '16 − 9 减的是 9：破十，等于 7。', say: '十六减九，减的是九：破十，等于七。' },
      { sub: '15 − 7，7 只比 5 多 2：平十，等于 8！', say: '十五减七，七只比五多二：平十，等于八！', pitch: '+5Hz', pause: 1 }
    ],
    els: [
      num(420, CY[0], '7 + 5 =', INK, [0, '挑战'], { size: 80 }),
      num(420, CY[1], '16 − 9 =', INK, [0, '挑战', 0.2], { size: 80 }),
      num(420, CY[2], '15 − 7 =', INK, [0, '挑战', 0.4], { size: 80 }),
      { t: 'slot', id: 'c1', x: 700, y: CY[0], size: 110, at: [0, '挑战'] },
      { t: 'slot', id: 'c2', x: 700, y: CY[1], size: 110, at: [0, '挑战', 0.2] },
      { t: 'slot', id: 'c3', x: 700, y: CY[2], size: 110, at: [0, '挑战', 0.4] },
      { t: 'think', x: 960, y: 790, at: [0, '几', 0.4], from: 5, pulse: 'c3' },
      node(1000, CY[0], 220, '凑十法', BLUE, [1, '凑十'], { size: 40 }),
      num(1430, CY[0], '7 + 3 = 10　10 + 2 = 12', GREY, [1, '凑十'], { size: 46 }),
      fill('c1', [1, '十二'], '12'),
      node(1000, CY[1], 220, '破十法', RED, [2, '破十'], { size: 40 }),
      num(1430, CY[1], '10 − 9 = 1　1 + 6 = 7', GREY, [2, '破十'], { size: 46 }),
      fill('c2', [2, '七'], '7'),
      node(1000, CY[2], 220, '平十法', ORANGE, [3, '平十'], { size: 40 }),
      num(1430, CY[2], '15 − 5 = 10　10 − 2 = 8', GREY, [3, '平十'], { size: 46 }),
      fill('c3', [3, '八'], '8'),
      { t: 'check', x: 1760, y: CY[0], at: [1, '十二'] },
      { t: 'check', x: 1760, y: CY[1], at: [2, '七'] },
      { t: 'check', x: 1760, y: CY[2], at: [3, '八'] }
    ]
  })

  /* ---------- 13 口诀 ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      { sub: '记住口诀：加法凑成十，减法破十或平十；', say: '记住口诀：加法凑成十，减法破十或平十；', rate: '-10%' },
      { sub: '先到十，再算剩。', say: '先到十，再算剩。', rate: '-12%' }
    ],
    els: [
      { t: 'paper', x: 960, y: 450, w: 1500, h: 400, at: 0 },
      { t: 'chant', x: 960, y: 380, s: '加法凑成十，减法破十或平十；', color: BLUE, size: 64, at: [0, '加法'] },
      { t: 'chant', x: 960, y: 520, s: '先到十，再算剩。', color: RED, size: 64, at: 1 }
    ]
  })

  /* ---------- 14 结尾 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      { sub: '今天学会了三招：凑十、破十和平十！', say: '今天学会了三招：凑十、破十，和平十！' },
      { sub: '想一想：38 + 5，43 − 5，你会算吗？', say: '想一想：三十八加五，四十三减五，你会算吗？', rate: '-6%', pause: 1.5 },
      { sub: '快去练习纸上试试吧！', say: '快去练习纸上，试试吧！' }
    ],
    els: mapEls(0, true).concat([
      { t: 'check', x: MX[0] + 246, y: 405, at: 0, sfx: false },
      { t: 'check', x: MX[1] + 246, y: 405, at: 0, sfx: false },
      { t: 'check', x: MX[2] + 246, y: 405, at: 0, sfx: false },
      num(960, 620, '38 + 5 = ?　　43 − 5 = ?', RED, [1, '想一想'], { size: 70, out: [2, 0] }),
      { t: 'tape', x: 960, y: 760, s: '去练习纸上试试吧！', size: 50, at: [2, '练习纸'] }
    ])
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    var nodes = e.slice(4, 7)
    nodes.forEach(function (m, k) {
      if (k === n - 1) { m.glow = [0, 0.6] }
      if (k >= n) m.dim = 0
    })
    for (var k = 0; k < n; k++) e.push({ t: 'check', x: MX[k] + 246, y: 405, at: k === n - 1 ? [0, 0.6] : 0, sfx: k === n - 1 ? undefined : false })
    var say = ['第一招学会了！可是，减法怎么办？', '第二招学会了！还有最后一招。', '三招都学会了！遇到题，用哪一招？'][n - 1]
    return { tag: '凑十、平十和破十 | 学到哪了', beats: [{ sub: say, say: say, pitch: '+5Hz', pause: 0.4 }], els: e }
  }
  /* 0 开场 1 引入 2 地图 3 先认识 4 你来试 5 凑十 6 你来试 | 7 破十 8 你来试 | 9 平十 10 你来试 | 11 用哪一招 12 挑战 13 口诀 14 结尾 */
  S.splice(11, 0, mapScene(3))
  S.splice(9, 0, mapScene(2))
  S.splice(7, 0, mapScene(1))

  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 140, s: '奥数 · 数与计算 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 290, s: '凑十、平十和破十', size: 110, at: 0 },
      { t: 'txt', x: 960, y: 440, s: '先到十，再算剩', size: 60, color: RED, font: 'kl', at: 0 },
      num(620, 620, '9', BLUE, 0, { size: 100 }),
      num(740, 620, '+', INK, 0, { size: 100 }),
      num(860, 620, '6', INK, 0, { size: 100 }),
      num(980, 620, '=', INK, 0, { size: 100 }),
      num(1120, 620, '15', RED, 0, { size: 100 })
    ].concat(split(860, 680, '1', '5', ORANGE, 0))
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
