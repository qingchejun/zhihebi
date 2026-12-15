/* 一下 17 时间的计算：再过多久 · 讲解视频分镜 v1（method，两招；钟面 helper 抄 zhongbiao2）
 * 开场直接进题（不提上一课、结尾不预告）。
 * 先想一想：每隔 6 分发一辆车，8:00 → 8:06 → 8:12；悬念：8:50 再过 15 分，是 8:65 吗？
 * 知识地图：告诉了过多久 → ① 时加时、分加分；一排钟问下一个 → ② 钟面找规律
 * 第一招：8:50 + 15 分 = 9:05（揭晓悬念）；发车：每隔 20 分，第一辆 7:50，第三辆 8:30（小心：不是加 3 次）。
 *   你来试：一节课 40 分，8:35 上课 → 9:15 下课（出题器 jia:ke L2 能出）。
 * 第二招（冲突：这回没说过多久）：2:30、4:00、5:30、? → 每次 1 时 30 分 → 7:00（讲解页 steps 原题）。
 *   小心：4:45 不是 5:45（讲解页 pitfall）。你来试：1:15、2:00、2:45、? → 3:30（gui L2：gap 45）。
 * 挑战：8:00 上第一节，每节 40 分，课间 10 分，第二节几时下课 → 9:30（jie 题型的两节版）。
 * 口诀（讲解页原文）→ 地图全亮 → 拓展想一想（lesson.think 手表快慢，只问不答）→ 去练习纸。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'

  function lbl(x, y, s, color, at, o) {
    o = o || {}
    return { t: 'txt', id: o.id, x: x, y: y, s: s, size: o.size || 40, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, glow2: o.glow2, dim: o.dim, overlapOk: o.overlapOk, move: o.move }
  }
  function fill(id, at, val) { return { t: 'fill', id: id, at: at, val: val } }
  function svg(x0, y0, w, h, html, at, o) {
    o = o || {}
    return { t: 'svg', x: x0 + w / 2, y: y0 + h / 2, w: w, h: h, html: html, at: at, out: o.out, draw: o.draw, dur: o.dur, glow: o.glow, anim: o.anim, dim: o.dim }
  }
  function node(cx, cy, w, text, color, at, o) {
    o = o || {}
    var fs = o.size || 42
    var h = fs + 34
    var html = '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="14" fill="#fffaf0" stroke="' + color + '" stroke-width="4"/>' +
      '<text x="' + w / 2 + '" y="' + (h / 2 + fs * 0.36) + '" font-family="KL" font-size="' + fs + '" text-anchor="middle" fill="' + INK + '">' + text + '</text>'
    return svg(cx - w / 2, cy - h / 2, w, h, html, at, { out: o.out, glow: o.glow, anim: 'pop', dim: o.dim })
  }
  function flowArrow(x, y1, y2, at, o) {
    return { t: 'varrow', x: x, y1: y1, y2: y2, color: GREY, at: at, out: (o || {}).out }
  }
  function line2(x1, y1, x2, y2, at, o) {
    return { t: 'seg', x1: x1, y1: y1, x2: x2, y2: y2, color: GREY, sw: 5, at: at, out: (o || {}).out }
  }
  function clock(x, y, size, time, at, o) {
    o = o || {}
    return { t: 'clock', id: o.id, x: x, y: y, size: size, time: time, turn: o.turn, mAt: o.mAt, hAt: o.hAt, glowNums: o.glowNums,
      sweep: o.sweep, outer: o.outer, ticks: o.ticks,
      at: at, out: o.out, glow: o.glow, glow2: o.glow2, dim: o.dim, overlapOk: o.overlapOk }
  }
  function digi(x, y, s, at, o) {
    o = o || {}
    var w = o.w || 240, h = o.h || 110
    var html = '<rect x="4" y="4" width="' + (w - 8) + '" height="' + (h - 8) + '" rx="18" fill="#3a332d" stroke="' + INK + '" stroke-width="5"/>' +
      '<text x="' + w / 2 + '" y="' + (h / 2 + h * 0.2) + '" font-family="Num" font-weight="700" font-size="' + h * 0.56 + '" text-anchor="middle" fill="#ffe08a">' + s + '</text>'
    return svg(x - w / 2, y - h / 2, w, h, html, at, { out: o.out, glow: o.glow, anim: 'pop' })
  }
  function arc(x1, x2, y, s, color, at, o) {
    return { t: 'arc', x1: x1, x2: x2, y: y, s: s, color: color, at: at, out: (o || {}).out }
  }

  var S = []

  /* 0 开场 */
  S.push({
    tag: null,
    beats: [
      { sub: '小朋友，你好！', say: '小朋友，你好！', pitch: '+5Hz' },
      { sub: '今天，我们来学时间的计算：再过多久！', say: '今天，我们来学时间的计算：再过多久！' }
    ],
    els: [
      { t: 'txt', x: 960, y: 230, s: '奥数 · 认识钟表', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 370, s: '时间的计算：再过多久', size: 100, at: [0, 0.2] },
      clock(960, 650, 320, [8, 0], [1, '时间的计算'], { turn: [[[1, '再过多久'], 8, 30, 2]] })
    ]
  })

  /* 1 先想一想：每隔 6 分发一辆 → 悬念 8:65？ */
  var RY = [300, 470, 640]
  var e1 = [
    clock(520, 470, 420, [8, 0], [0, 0.3], { turn: [[[2, '八点零六'], 8, 6, 1.2], [[2, '八点十二'], 8, 12, 1.2]], out: [3, 0] }),
    lbl(1720, 385, '+6 分', RED, [2, '八点零六'], { size: 42, out: [3, 0] }),
    lbl(1720, 555, '+6 分', RED, [2, '八点十二'], { size: 42, out: [3, 0] }),
    lbl(1000, 740, '再过多久，就往后加！', GREEN, [2, '往后加'], { size: 50, out: [3, 0] }),
    /* 悬念 */
    clock(560, 480, 420, [8, 50], [3, 0.3]),
    lbl(1100, 330, '8:50 再过 15 分', INK, [3, '再过十五分'], { size: 56 }),
    lbl(1100, 500, '8:65 ？', RED, [3, '六十五'], { size: 120, font: 'num' }),
    { t: 'stamp', x: 1500, y: 700, s: '对吗？', color: ORANGE, size: 60, rot: -6, at: [3, '吗'] }
  ]
  ;['第一辆', '第二辆', '第三辆'].forEach(function (n, i) {
    e1.push(lbl(1180, RY[i], n, INK, [i === 0 ? 0 : 1, i === 0 ? '第一辆' : n], { size: 46, out: [3, 0] }))
  })
  e1.push(digi(1480, RY[0], '8:00', [0, '八点'], { out: [3, 0] }))
  e1.push({ t: 'slot', id: 'q1a', x: 1480, y: RY[1], size: 170, at: [1, '第二辆'], out: [3, 0] })
  e1.push({ t: 'slot', id: 'q1b', x: 1480, y: RY[2], size: 170, at: [1, '第三辆'], out: [3, 0] })
  e1.push(fill('q1a', [2, '八点零六'], '<span style="font-size:62%">8:06</span>'))
  e1.push(fill('q1b', [2, '八点十二'], '<span style="font-size:62%">8:12</span>'))
  S.push({
    tag: '先想一想',
    beats: [
      { sub: '公交车每隔 6 分钟发一辆，第一辆 8:00 发车。', say: '公交车每隔六分钟发一辆，第一辆八点发车。', rate: '-6%' },
      { sub: '第二辆、第三辆，几时几分发车？', say: '第二辆、第三辆，几时几分发车？', rate: '-6%' },
      { sub: '再过 6 分是 8:06，再过 6 分是 8:12：往后加！', say: '再过六分，八点零六；再过六分，八点十二：就是往后加！' },
      { sub: '可 8:50 再过 15 分，是 8:65 吗？', say: '可八点五十再过十五分，是八点六十五吗？', pitch: '+5Hz', pause: 0.6 }
    ],
    els: e1
  })

  /* 2 知识地图 */
  var MX = [600, 1320]
  function mapEls(at, lit) {
    return [
      node(960, 210, 340, '再过多久', INK, at, { size: 50 }),
      line2(960, 252, MX[0], 360, lit ? at : [0, '告诉了']),
      line2(960, 252, MX[1], 360, lit ? at : [0, '一排钟']),
      node(MX[0], 405, 520, '告诉了过多久', BLUE, lit ? at : [0, '告诉了'], { size: 42 }),
      node(MX[1], 405, 520, '一排钟，问下一个', GREEN, lit ? at : [0, '一排钟'], { size: 42 }),
      flowArrow(MX[0], 452, 540, lit ? at : [1, 0.3]),
      flowArrow(MX[1], 452, 540, lit ? at : [1, 0.8]),
      node(MX[0], 595, 480, '① 时加时、分加分', BLUE, lit ? at : [1, 0.3], { size: 44, glow: lit ? [0, '时加时'] : undefined }),
      node(MX[1], 595, 420, '② 钟面找规律', GREEN, lit ? at : [1, 0.8], { size: 44, glow: lit ? [0, '找规律'] : undefined })
    ]
  }
  S.push({
    tag: '今天学什么',
    beats: [
      { sub: '再过多久的题，有两种：', say: '再过多久的题，有两种：告诉了过多久，和一排钟问下一个。' },
      { sub: '每种一招，我们一招一招来学！', say: '每种一招，我们一招一招来学！' }
    ],
    els: mapEls(0, false)
  })

  /* 3 第一招：8:50 + 15 分 = 9:05 */
  S.push({
    tag: '第一招 | 时加时、分加分',
    beats: [
      { sub: '第一招：时加时、分加分。8:50 再过 15 分。', say: '第一招：时加时、分加分。八点五十，再过十五分。' },
      { sub: '先分加分：50 + 15 = 65 分。', say: '先分加分：五十加十五，等于六十五分。' },
      { sub: '满 60 了！60 分就是 1 时，进到时上。', say: '满六十了！六十分就是一时，进到时上。', pitch: '+5Hz' },
      { sub: '剩 5 分；时加上进的 1：8 + 1 = 9。', say: '剩五分；时加上进的一，八加一，等于九。' },
      { sub: '是 **9:05**，可不是 8:65！', say: '是九点零五，可不是八点六十五！', pause: 1 }
    ],
    els: [
      lbl(420, 190, '第一招：时加时、分加分', BLUE, [0, 0], { size: 44 }),
      clock(400, 500, 380, [8, 50], [0, 0.3], { turn: [[[4, '九点零五'], 9, 5, 1.5]], glow: [4, '九点零五', 0.4] }),
      lbl(880, 300, '8:50 + 15 分', INK, [0, '再过十五分'], { size: 52 }),
      lbl(880, 400, '分：50 + 15 = 65', BLUE, [1, '等于'], { size: 48 }),
      lbl(880, 500, '65 分 = 1 时 5 分', RED, [2, '就是一时'], { size: 48, glow: [2, '进到时上'] }),
      lbl(880, 600, '时：8 + 1 = 9', BLUE, [3, '八加一'], { size: 48 }),
      digi(880, 730, '9:05', [4, '九点零五']),
      { t: 'stamp', x: 1500, y: 790, s: '不是 8:65！', color: RED, size: 58, rot: -6, at: [4, '可不是'] },
      /* 判断小流程 */
      node(1500, 230, 300, '分加分', BLUE, [1, '先分加分'], { size: 40 }),
      flowArrow(1500, 268, 330, [2, '满六十']),
      node(1500, 370, 320, '满 60 了吗？', INK, [2, '满六十'], { size: 40 }),
      line2(1440, 408, 1340, 465, [2, '满六十', 0.5]),
      line2(1560, 408, 1660, 465, [2, '就是一时']),
      node(1330, 505, 250, '没满：照写', GREY, [2, '满六十', 0.5], { size: 34 }),
      node(1660, 505, 300, '满了：进 1 时', RED, [2, '就是一时'], { size: 34, glow: [2, '进到时上', 0.3] }),
      line2(1330, 543, 1460, 600, [3, '时']),
      line2(1660, 543, 1540, 600, [3, '时']),
      node(1500, 640, 300, '时加时', BLUE, [3, '时'], { size: 40 })
    ]
  })

  /* 4 第一招：发车，第三辆不是加 3 次 */
  var BX = [480, 960, 1440]
  var e4 = [
    lbl(960, 200, '每隔 20 分发一辆，第三辆几时几分？', GREY, [0, 0.2], { size: 44 }),
    digi(BX[0], 430, '7:50', [0, '七点五十']),
    { t: 'slot', id: 'q4a', x: BX[1], y: 430, size: 170, at: [1, 0.2] },
    { t: 'slot', id: 'q4b', x: BX[2], y: 430, size: 170, at: [1, 0.3] },
    arc(BX[0] + 40, BX[1] - 40, 300, '+20 分', RED, [2, '加一次']),
    arc(BX[1] + 40, BX[2] - 40, 300, '+20 分', RED, [2, '再加一次']),
    { t: 'stamp', x: 1500, y: 700, s: '不是加 3 次！', color: ORANGE, size: 52, rot: -5, at: [2, '不是'], out: [3, 0] },
    lbl(960, 615, '50 + 20 = 70 分，进 1 → 8:10', BLUE, [3, '七十分'], { size: 44 }),
    lbl(960, 690, '10 + 20 = 30 分 → 8:30', BLUE, [4, '八点三十'], { size: 44 }),
    clock(400, 740, 220, [7, 50], [3, 0], { turn: [[[3, '八点十分'], 8, 10, 1.2], [[4, '八点三十'], 8, 30, 1.2]] }),
    fill('q4a', [3, '八点十分'], '<span style="font-size:62%">8:10</span>'),
    fill('q4b', [4, '八点三十'], '<span style="font-size:62%">8:30</span>'),
    { t: 'stamp', x: 1500, y: 790, s: '第三辆 8:30', color: RED, size: 54, rot: -6, at: [4, '第三辆', 0.3] }
  ]
  ;['第一辆', '第二辆', '第三辆'].forEach(function (n, i) { e4.push(lbl(BX[i], 545, n, INK, [i === 0 ? 0 : 1, 0.2 + i * 0.1], { size: 40 })) })
  S.push({
    tag: '第一招 | 发车',
    beats: [
      { sub: '再来：每隔 20 分钟发一辆，第一辆 7:50。', say: '再来：每隔二十分钟发一辆，第一辆七点五十。', rate: '-6%' },
      { sub: '第三辆几时几分发车？', say: '第三辆，几时几分发车？', rate: '-6%' },
      { sub: '小心！第一到第二加一次，第二到第三再加一次。', say: '小心！不是加三次：第一到第二，加一次；第二到第三，再加一次。' },
      { sub: '7:50 + 20 分 = 70 分，进 1，是 8:10。', say: '七点五十加二十分，七十分，进一，八点十分。' },
      { sub: '再加 20 分，第三辆 **8:30** 发车！', say: '再加二十分，第三辆八点三十发车！', pause: 1 }
    ],
    els: e4
  })

  /* 5 第一招 你来试：8:35 上课，一节 40 分 → 9:15 */
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      { sub: '你来试：一节课 40 分，8:35 上课，几时几分下课？', say: '你来试：一节课四十分，八点三十五上课，几时几分下课？', rate: '-6%' },
      { sub: '想一想。', say: '想一想。', pause: 5 },
      { sub: '35 + 40 = 75 分，满 60 进 1，剩 15 分。', say: '三十五加四十，七十五分，进一，剩十五分。' },
      { sub: '8 + 1 = 9，**9:15** 下课！', say: '八加一是九，九点十五下课！', pause: 1 }
    ],
    els: [
      lbl(960, 200, '你来试：8:35 上课，一节课 40 分', GREY, [0, 0.2], { size: 46 }),
      clock(520, 480, 400, [8, 35], [0, 0.3], { turn: [[[3, '九点十五'], 9, 15, 1.5]] }),
      { t: 'slot', id: 'q5', x: 1400, y: 430, size: 230, at: [0, 0.6] },
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q5' },
      lbl(1400, 610, '35 + 40 = 75 分', BLUE, [2, '七十五分'], { size: 44 }),
      lbl(1400, 680, '= 1 时 15 分', RED, [2, '剩十五分'], { size: 44 }),
      fill('q5', [3, '九点十五'], '<span style="font-size:44%">9:15</span>'),
      { t: 'stamp', x: 1500, y: 800, s: '答：9:15', color: RED, size: 54, rot: -6, at: [3, '下课', 0.2] }
    ]
  })

  /* 6 第二招：2:30、4:00、5:30、? → 7:00 */
  var CX = [330, 720, 1110, 1500], CY = 450
  var e6 = [
    clock(CX[0], CY, 280, [2, 30], [0, 0.3], { glow: [2, '两点三十'] }),
    clock(CX[1], CY, 280, [4, 0], [0, 0.4], { glow: [2, '四点'] }),
    clock(CX[2], CY, 280, [5, 30], [0, 0.5], { glow: [2, '五点三十'] }),
    clock(CX[3], CY, 280, [7, 0], [0, 0.6], { mAt: [5, '七点整'], hAt: [5, '七点整'], glow: [5, '七点整', 0.5] }),
    lbl(CX[3], CY, '?', RED, [0, 0.6], { size: 110, font: 'num', out: [5, '七点整'], overlapOk: true }),
    lbl(CX[0], 635, '2:30', RED, [2, '两点三十'], { size: 52, font: 'num' }),
    lbl(CX[1], 635, '4:00', RED, [2, '四点'], { size: 52, font: 'num' }),
    lbl(CX[2], 635, '5:30', RED, [2, '五点三十'], { size: 52, font: 'num' }),
    lbl(CX[3], 635, '7:00', RED, [5, '七点整'], { size: 52, font: 'num' }),
    arc(CX[0] + 40, CX[1] - 40, 250, '+1 时 30 分', BLUE, [3, '一共']),
    arc(CX[1] + 40, CX[2] - 40, 250, '+1 时 30 分', BLUE, [4, '也是']),
    arc(CX[2] + 40, CX[3] - 40, 250, '+1 时 30 分', RED, [5, '再加']),
    lbl(525, 705, '2:30 → 3:00 → 4:00', GREY, [3, '三十分'], { size: 34, out: [4, 0] }),
    /* 判断小流程（横排） */
    node(420, 790, 340, '① 读出每个钟', GREEN, [1, '读出来'], { size: 38 }),
    node(960, 790, 380, '② 每次多多少', GREEN, [3, 0], { size: 38 }),
    node(1500, 790, 340, '③ 照着往后加', GREEN, [5, 0], { size: 38 }),
    { t: 'harrow', x1: 600, x2: 760, y: 790, color: GREY, at: [3, 0] },
    { t: 'harrow', x1: 1160, x2: 1320, y: 790, color: GREY, at: [5, 0] }
  ]
  S.push({
    tag: '第二招 | 钟面找规律',
    beats: [
      { sub: '这回没说再过多久，只给了一排钟！', say: '这回没说再过多久，只给了一排钟！', pitch: '+5Hz' },
      { sub: '第二招：钟面找规律。先一个一个读出来：', say: '第二招：钟面找规律。先一个一个读出来：' },
      { sub: '2:30、4:00、5:30。', say: '两点三十、四点、五点三十。' },
      { sub: '2:30 到 3:00 是 30 分，再到 4:00 是 1 时。', say: '两点三十到三点，三十分；再到四点，一时；一共一时三十分。' },
      { sub: '4:00 到 5:30，也是 1 时 30 分！规律找到了！', say: '四点到五点三十，也是一时三十分！规律找到了！', pitch: '+5Hz' },
      { sub: '5:30 再加 1 时 30 分：60 分进 1，**7:00**！', say: '五点三十，再加一时三十分：六十分进一，七点整！', pause: 1 }
    ],
    els: e6
  })

  /* 7 第二招 小心：4:45 不是 5:45 */
  S.push({
    tag: '第二招 | 小心',
    beats: [
      { sub: '小心！钟要读对。这个钟是几时几分？', say: '小心！钟要读对。这个钟，是几时几分？', rate: '-4%' },
      { sub: '分针指着 9，是 45 分。', say: '分针指着九，是四十五分。' },
      { sub: '时针快到 5 了，可还没到，还是 4 时！', say: '时针快到五了，可还没到，还是四时！' },
      { sub: '是 4:45，不是 5:45！', say: '是四点四十五，不是五点四十五！', pause: 0.8 }
    ],
    els: [
      clock(600, 490, 460, [4, 45], [0, 0.3], { glow: [1, '九'], glow2: [2, '快到五'], sweep: [[[1, '四十五分'], 45, 1.2]] }),
      lbl(1300, 270, '分针指 9：45 分', BLUE, [1, '九'], { size: 46 }),
      lbl(1300, 380, '时针快到 5，没到：4 时', RED, [2, '快到五'], { size: 46 }),
      digi(1300, 530, '4:45', [3, '四点四十五'], { w: 300, h: 140 }),
      { t: 'stamp', x: 1300, y: 740, s: '不是 5:45！', color: RED, size: 60, rot: -6, at: [3, '不是'] }
    ]
  })

  /* 8 第二招 你来试：1:15、2:00、2:45、? → 3:30 */
  var DX = [330, 720, 1110, 1500], DY = 440
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      { sub: '你来试：第四个钟是几时几分？', say: '你来试：第四个钟，是几时几分？', rate: '-6%' },
      { sub: '想一想。', say: '想一想。', pause: 5 },
      { sub: '1:15、2:00、2:45，每次多 45 分。', say: '一点十五、两点、两点四十五，每次多四十五分。' },
      { sub: '2:45 + 45 分 = 90 分，进 1，是 **3:30**！', say: '两点四十五再加四十五分，九十分，进一，三点三十！', pause: 1 }
    ],
    els: [
      lbl(960, 200, '你来试：第四个钟是几时几分？', GREY, [0, 0.2], { size: 46, out: [2, 0] }),
      clock(DX[0], DY, 260, [1, 15], [0, 0.3], { glow: [2, '一点十五'] }),
      clock(DX[1], DY, 260, [2, 0], [0, 0.4], { glow: [2, '两点'] }),
      clock(DX[2], DY, 260, [2, 45], [0, 0.5], { glow: [2, '两点四十五'] }),
      clock(DX[3], DY, 260, [3, 30], [0, 0.6], { mAt: [3, '三点三十'], hAt: [3, '三点三十'], glow: [3, '三点三十', 0.5] }),
      lbl(DX[3], DY, '?', RED, [0, 0.6], { size: 100, font: 'num', out: [3, '三点三十'], overlapOk: true }),
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5 },
      lbl(DX[0], 615, '1:15', RED, [2, '一点十五'], { size: 50, font: 'num' }),
      lbl(DX[1], 615, '2:00', RED, [2, '两点'], { size: 50, font: 'num' }),
      lbl(DX[2], 615, '2:45', RED, [2, '两点四十五'], { size: 50, font: 'num' }),
      lbl(DX[3], 615, '3:30', RED, [3, '三点三十'], { size: 50, font: 'num' }),
      arc(DX[0] + 40, DX[1] - 40, 245, '+45 分', BLUE, [2, '每次多']),
      arc(DX[1] + 40, DX[2] - 40, 245, '+45 分', BLUE, [2, '每次多', 0.3]),
      arc(DX[2] + 40, DX[3] - 40, 245, '+45 分', RED, [3, '再加']),
      { t: 'stamp', x: 1500, y: 820, s: '答：3:30', color: RED, size: 54, rot: -6, at: [3, '三点三十', 0.4] }
    ]
  })

  /* 9 挑战：8:00 上第一节，每节 40 分，课间 10 分 → 第二节 9:30 下课 */
  var X0 = 260, PX = 1400 / 90
  function tx(m) { return X0 + m * PX }
  function segBar(m1, m2, color, at) {
    var w = (m2 - m1) * PX
    return svg(tx(m1), 470, w, 60, '<rect x="2" y="2" width="' + (w - 4) + '" height="56" rx="10" fill="' + color + '" opacity="0.85" stroke="' + INK + '" stroke-width="4"/>', at, { anim: 'wipe' })
  }
  var e9 = [
    lbl(960, 210, '挑战：8:00 上第一节，每节 40 分，课间 10 分', GREY, [0, 0.2], { size: 42 }),
    lbl(960, 290, '第二节几时几分下课？', INK, [1, 0], { size: 48 }),
    { t: 'think', x: 960, y: 790, at: [1, '哪一招', 0.6], from: 5 },
    lbl(960, 380, '告诉了过多久 → 第一招，一段一段往后加', BLUE, [2, '第一招'], { size: 40 }),
    segBar(0, 40, '#a9c8ea', [3, '八点加']),
    segBar(40, 50, '#f2cf86', [3, '再加十分']),
    segBar(50, 90, '#a9c8ea', [4, '再加四十分']),
    lbl(tx(20), 500, '第一节 40 分', INK, [3, '八点加', 0.3], { size: 32, overlapOk: true }),
    lbl(tx(70), 500, '第二节 40 分', INK, [4, '再加四十分', 0.3], { size: 32, overlapOk: true }),
    lbl(tx(45), 440, '课间 10', ORANGE, [3, '再加十分', 0.3], { size: 30 }),
    lbl(tx(0), 580, '8:00', RED, [3, '八点加'], { size: 42, font: 'num' }),
    lbl(tx(40) - 40, 580, '8:40', RED, [3, '八点四十'], { size: 42, font: 'num' }),
    lbl(tx(50) + 40, 580, '8:50', RED, [3, '八点五十'], { size: 42, font: 'num' }),
    lbl(tx(90), 580, '9:30', RED, [4, '九点三十'], { size: 42, font: 'num', glow: [4, '九点三十', 0.3] }),
    lbl(960, 670, '50 + 40 = 90 分，满 60 进 1 → 9:30', BLUE, [4, '九十分'], { size: 42 }),
    { t: 'stamp', x: 1500, y: 800, s: '答：9:30', color: RED, size: 56, rot: -6, at: [4, '下课', 0.3] }
  ]
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      { sub: '挑战：8:00 上第一节课，每节 40 分，课间 10 分。', say: '挑战：八点上第一节课，每节四十分，课间十分。', rate: '-6%' },
      { sub: '第二节课几时几分下课？这次用哪一招？', say: '第二节课，几时几分下课？这次，用哪一招？', rate: '-6%', pause: 5 },
      { sub: '告诉了过多久，用第一招，一段一段往后加。', say: '告诉了过多久，用第一招，一段一段往后加。' },
      { sub: '8:00 + 40 分 = 8:40，再加 10 分是 8:50。', say: '八点加四十分，八点四十下课；再加十分，八点五十上课。' },
      { sub: '8:50 + 40 分 = 90 分，进 1，**9:30** 下课！', say: '八点五十再加四十分，九十分，进一，九点三十下课！', pause: 1 }
    ],
    els: e9
  })

  /* 10 口诀（讲解页原文） */
  S.push({
    tag: '记住口诀',
    beats: [
      { sub: '记住这句口诀：', say: '记住这句口诀：' },
      { sub: '再过多久用加法，时加时来分加分；', say: '再过多久用加法，时加时来，分加分；', rate: '-15%' },
      { sub: '分满 60 进 1 时，一排钟面找规律。', say: '分满六十进一时，一排钟面找规律。', rate: '-15%' }
    ],
    els: [
      { t: 'paper', x: 960, y: 470, w: 1500, h: 400, at: 0 },
      { t: 'chant', x: 960, y: 400, s: '再过多久用加法，时加时来分加分；', color: RED, size: 62, at: 1 },
      { t: 'chant', x: 960, y: 550, s: '分满 60 进 1 时，一排钟面找规律。', color: BLUE, size: 62, at: 2 }
    ]
  })

  /* 11 结尾：知识地图 + 拓展想一想（lesson.think，只问不答） */
  var e11 = mapEls(0, true).concat([
    lbl(960, 720, '爸爸的表：比标准时间慢 5 分', GREY, [1, '爸爸的手表'], { size: 42, out: [3, 0] }),
    lbl(960, 800, '田田的表：比爸爸的快 5 分，准不准？', RED, [2, '田田的'], { size: 42, out: [3, 0] }),
    { t: 'tape', x: 960, y: 780, s: '快去练习纸上试试吧！', size: 50, at: [3, '练习纸'] }
  ])
  S.push({
    tag: '今天学会了',
    beats: [
      { sub: '今天学会了两招：时加时、分加分，钟面找规律。', say: '今天学会了两招：时加时分加分，和钟面找规律。' },
      { sub: '想一想：爸爸的手表比标准时间慢 5 分，', say: '想一想：爸爸的手表，比标准时间慢五分，', rate: '-6%' },
      { sub: '田田的手表比爸爸的快 5 分。田田的表准不准？', say: '田田的手表，又比爸爸的快五分。田田的表，准不准？', rate: '-6%', pause: 0.8 },
      { sub: '快去练习纸上试试吧！', say: '快去练习纸上，试试吧！' }
    ],
    els: e11
  })

  /* 讲完一招点亮知识地图的一枝 */
  function mapScene(n) {
    var e = mapEls(0, true)
    var moves = e.slice(-2)
    var sits = e.slice(3, 5)
    moves.forEach(function (m, k) {
      m.glow = undefined
      if (k === n - 1) { m.at = [0, '学会']; m.glow = [0, '学会', 0.3] }
      if (k >= n) { m.dim = 0; sits[k].dim = 0 }
    })
    var W = [480, 420]
    for (var k = 0; k < n; k++) e.push({ t: 'check', x: MX[k] + W[k] / 2 + 50, y: 590, at: k === n - 1 ? [0, '学会', 0.3] : 0, sfx: k === n - 1 ? undefined : false })
    var say = ['第一招学会了！还有一招。', '两招都学会了！来个挑战！'][n - 1]
    return { tag: '再过多久 | 学到哪了', beats: [{ sub: say, say: say, pitch: '+5Hz', pause: 0.4 }], els: e }
  }
  S.splice(9, 0, mapScene(2))
  S.splice(6, 0, mapScene(1))

  /* 封面 */
  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 认识钟表 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 270, s: '时间的计算：再过多久', size: 104, at: 0 },
      { t: 'txt', x: 960, y: 410, s: '分满 60 进 1 时', size: 58, color: RED, font: 'kl', at: 0 },
      clock(620, 660, 330, [8, 50], 0),
      { t: 'txt', x: 960, y: 660, s: '+15 分 →', size: 64, color: BLUE, font: 'kl', at: 0 },
      clock(1300, 660, 330, [9, 5], 0),
      { t: 'txt', x: 960, y: 900, s: '时加时、分加分 · 钟面找规律', size: 50, color: GREEN, font: 'kl', at: 0 }
    ]
  }

  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
