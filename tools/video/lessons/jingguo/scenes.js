/* 一下 18 时间的计算：经过多长时间 · 讲解视频分镜 v1（method，两招；钟面、时间条 helper 抄 shijian）
 * 开场直接进题（不提上一课、结尾不预告）。
 * 先想一想（讲解页 hook）：电影 2:00 开场 4:45 结束 → 2 时 45 分，用减法；悬念：10:00 − 8:45，分不够减怎么办？
 * 知识地图：知道开始和结束 → ① 结束减开始；中间有一段不算 → ② 分段算再加
 * 第一招：考试 8:45～10:00（jian L2）= 1 时 15 分（借 1 时当 60 分，揭晓悬念）。
 *   小心（讲解页 pitfall）：10:05 − 9:50 不是 55 分，是 15 分。
 *   你来试（zhong L2）：小熊出门 2:40、到家 4:15 → 1 时 35 分。
 * 第二招（冲突：最后减最前把课间也算进去了）：两节课 8:20～8:55、9:05～9:40（duan:ke L1）→ 35 + 35 = 1 时 10 分。
 *   你来试（duan:xue）：7:30～11:30、2:00～4:30 → 6 时 30 分。
 * 挑战（duan:kao）：8:00～8:30、8:40～9:20、9:30～10:20 → 30 + 40 + 50 = 120 分（后两场要借位）。
 * 口诀（讲解页原文）→ 地图全亮 → 拓展想一想（lesson.think 倒着算开始，只问不答）→ 去练习纸。 */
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
  /* 时间条：一段一段的彩色长条（X0 起，每分 px 像素） */
  function bars(X0, px, Y) {
    return {
      x: function (m) { return X0 + m * px },
      bar: function (m1, m2, color, at) {
        var w = (m2 - m1) * px
        return svg(X0 + m1 * px, Y - 30, w, 60, '<rect x="2" y="2" width="' + (w - 4) + '" height="56" rx="10" fill="' + color + '" opacity="0.85" stroke="' + INK + '" stroke-width="4"/>', at, { anim: 'wipe' })
      }
    }
  }
  var CLS = '#a9c8ea', REST = '#d8d2c8'

  var S = []

  /* 0 开场 */
  S.push({
    tag: null,
    beats: [
      { sub: '小朋友，你好！', say: '小朋友，你好！', pitch: '+5Hz' },
      { sub: '今天，我们来学时间的计算：经过多长时间！', say: '今天，我们来学时间的计算：经过多长时间！' }
    ],
    els: [
      { t: 'txt', x: 960, y: 230, s: '奥数 · 认识钟表', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 370, s: '时间的计算：经过多长时间', size: 96, at: [0, 0.2] },
      clock(960, 650, 320, [2, 0], [1, '时间的计算'], { turn: [[[1, '经过'], 4, 45, 2.2]] })
    ]
  })

  /* 1 先想一想：2:00 → 4:45 用减法；悬念 10:00 − 8:45 */
  S.push({
    tag: '先想一想',
    beats: [
      { sub: '电影下午 2:00 开场，4:45 结束。', say: '电影下午两点开场，四点四十五结束。', rate: '-6%' },
      { sub: '电影放映了多长时间？', say: '电影放映了多长时间？', rate: '-6%' },
      { sub: '从开始到结束，经过多久，用减法：结束减开始！', say: '从开始到结束，经过多久，用减法：结束减开始！' },
      { sub: '4 时 45 分 − 2 时 = 2 时 45 分。', say: '四时四十五分，减两时，等于两时四十五分。' },
      { sub: '可 10:00 减 8:45，分不够减，怎么办？', say: '可十点减八点四十五，分不够减，怎么办？', pitch: '+5Hz', pause: 0.6 }
    ],
    els: [
      clock(360, 450, 340, [2, 0], [0, '两点'], { glow: [0, '开场'], out: [4, 0] }),
      clock(860, 450, 340, [4, 45], [0, '四点四十五'], { glow: [0, '结束'], out: [4, 0] }),
      { t: 'harrow', x1: 545, x2: 675, y: 450, color: GREY, at: [1, 0], out: [4, 0] },
      lbl(360, 660, '开场 2:00', BLUE, [0, '两点'], { size: 44, out: [4, 0] }),
      lbl(860, 660, '结束 4:45', BLUE, [0, '四点四十五'], { size: 44, out: [4, 0] }),
      lbl(1450, 300, '经过多久？', INK, [1, '多长时间'], { size: 56, out: [4, 0] }),
      lbl(1450, 420, '结束 − 开始', GREEN, [2, '结束减开始'], { size: 60, glow: [2, '结束减开始', 0.3], out: [4, 0] }),
      lbl(1450, 540, '4 时 45 分 − 2 时', BLUE, [3, '减两时'], { size: 46, out: [4, 0] }),
      lbl(1450, 630, '= 2 时 45 分', RED, [3, '等于'], { size: 52, out: [4, 0] }),
      /* 悬念 */
      clock(420, 480, 340, [8, 45], [4, '八点四十五']),
      clock(900, 480, 340, [10, 0], [4, '十点']),
      lbl(1450, 330, '10:00 − 8:45', INK, [4, '十点'], { size: 64, font: 'num' }),
      lbl(1450, 470, '0 分 − 45 分 ？', RED, [4, '不够减'], { size: 60 }),
      { t: 'stamp', x: 1450, y: 680, s: '怎么办？', color: ORANGE, size: 60, rot: -6, at: [4, '怎么办'] }
    ]
  })

  /* 2 知识地图 */
  var MX = [600, 1320]
  function mapEls(at, lit) {
    return [
      node(960, 210, 400, '经过多长时间', INK, at, { size: 50 }),
      line2(960, 252, MX[0], 360, lit ? at : [0, '知道']),
      line2(960, 252, MX[1], 360, lit ? at : [0, '中间']),
      node(MX[0], 405, 520, '知道开始和结束', BLUE, lit ? at : [0, '知道'], { size: 42 }),
      node(MX[1], 405, 560, '中间有一段不算', GREEN, lit ? at : [0, '中间'], { size: 42 }),
      flowArrow(MX[0], 452, 540, lit ? at : [1, 0.3]),
      flowArrow(MX[1], 452, 540, lit ? at : [1, 0.8]),
      node(MX[0], 595, 420, '① 结束减开始', BLUE, lit ? at : [1, 0.3], { size: 44, glow: lit ? [0, '结束减开始'] : undefined }),
      node(MX[1], 595, 420, '② 分段算再加', GREEN, lit ? at : [1, 0.8], { size: 44, glow: lit ? [0, '分段算'] : undefined })
    ]
  }
  S.push({
    tag: '今天学什么',
    beats: [
      { sub: '经过多长时间的题，有两种：', say: '经过多长时间的题，有两种：知道开始和结束；还有，中间有一段不算。' },
      { sub: '每种一招，我们一招一招来学！', say: '每种一招，我们一招一招来学！' }
    ],
    els: mapEls(0, false)
  })

  /* 3 第一招：考试 8:45～10:00 = 1 时 15 分 */
  var FX = 1520
  S.push({
    tag: '第一招 | 结束减开始',
    beats: [
      { sub: '第一招：结束减开始。考试 8:45 开始，10:00 交卷。', say: '第一招：结束减开始。考试八点四十五开始，十点交卷。' },
      { sub: '考试用了多长时间？时减时，分减分。', say: '考试用了多长时间？时减时，分减分。', rate: '-6%' },
      { sub: '先分减分：0 分减 45 分，不够减！', say: '先分减分：零分减四十五分，不够减！', pitch: '+5Hz' },
      { sub: '向时借 1，1 时就是 60 分：写成 9 时 60 分。', say: '向时借一，一时就是六十分：十点写成九时六十分。' },
      { sub: '60 − 45 = 15 分，9 − 8 = 1 时。', say: '六十减四十五，十五分；九减八，一时。' },
      { sub: '考试用了 **1 时 15 分**！', say: '考试用了一时十五分！', pause: 1 }
    ],
    els: [
      lbl(420, 200, '第一招：结束减开始', BLUE, [0, 0], { size: 44 }),
      clock(260, 400, 230, [8, 45], [0, '八点四十五'], { glow: [0, '开始'] }),
      clock(260, 700, 230, [10, 0], [0, '十点'], { glow: [0, '交卷'] }),
      lbl(260, 545, '开始 8:45', GREY, [0, '八点四十五'], { size: 34 }),
      lbl(260, 850, '交卷 10:00', GREY, [0, '十点'], { size: 34 }),
      lbl(820, 300, '10 时 0 分 − 8 时 45 分', INK, [1, '时减时'], { size: 44, out: [3, '写成'] }),
      lbl(820, 300, '9 时 60 分 − 8 时 45 分', INK, [3, '写成'], { size: 44, glow: [3, '九时六十分', 0.2] }),
      lbl(820, 400, '分：0 − 45，不够减！', RED, [2, '不够减'], { size: 42 }),
      lbl(820, 500, '借 1 时 = 60 分', RED, [3, '就是六十分'], { size: 46, glow: [3, '就是六十分', 0.2] }),
      lbl(820, 600, '分：60 − 45 = 15', BLUE, [4, '十五分'], { size: 44 }),
      lbl(820, 690, '时：9 − 8 = 1', BLUE, [4, '一时'], { size: 44 }),
      { t: 'stamp', x: 820, y: 800, s: '1 时 15 分', color: RED, size: 60, rot: -5, at: [5, '一时十五分'] },
      /* 判断小流程 */
      node(FX, 250, 280, '分减分', BLUE, [1, '分减分'], { size: 40 }),
      flowArrow(FX, 288, 345, [2, '不够减']),
      node(FX, 385, 280, '够减吗？', INK, [2, '不够减'], { size: 40 }),
      line2(FX - 60, 423, FX - 160, 480, [2, '不够减', 0.4]),
      line2(FX + 60, 423, FX + 160, 480, [2, '不够减', 0.4]),
      node(FX - 190, 520, 240, '够：直接减', GREY, [2, '不够减', 0.4], { size: 34 }),
      node(FX + 160, 520, 330, '不够：借 1 时', RED, [3, '借一'], { size: 34, glow: [3, '六十分', 0.2] }),
      lbl(FX + 160, 590, '当 60 分', RED, [3, '六十分'], { size: 34 }),
      line2(FX - 190, 558, FX - 40, 650, [4, 0]),
      line2(FX + 160, 615, FX + 40, 650, [4, 0]),
      node(FX, 690, 280, '时减时', BLUE, [4, '九减八'], { size: 40 })
    ]
  })

  /* 4 第一招 小心：10:05 − 9:50 不是 55 分 */
  S.push({
    tag: '第一招 | 小心',
    beats: [
      { sub: '小心！9:50 到 10:05，经过多久？', say: '小心！九点五十到十点零五，经过多久？', rate: '-6%' },
      { sub: '有人算成 105 − 50 = 55 分。对吗？', say: '有人算成一百零五减五十，五十五分。对吗？' },
      { sub: '不对！借来的 1 时是 60 分，不是 100 分！', say: '不对！借来的一时，是六十分，不是一百分！', pitch: '+8Hz' },
      { sub: '5 + 60 = 65 分，65 − 50 = 15 分。', say: '五加六十，六十五分；六十五减五十，十五分。' },
      { sub: '验一验：9:50 再过 15 分，正好 10:05！', say: '验一验：九点五十再过十五分，正好十点零五！', pause: 1 }
    ],
    els: [
      clock(480, 500, 420, [9, 50], [0, '九点五十'], { turn: [[[4, '再过十五分'], 10, 5, 1.6]], glow: [4, '正好', 0.3] }),
      lbl(1300, 220, '10:05 − 9:50', INK, [0, '十点零五'], { size: 60, font: 'num' }),
      lbl(1180, 340, '105 − 50 = 55 分', GREY, [1, '一百零五'], { size: 46 }),
      { t: 'stamp', x: 1580, y: 340, s: '不对！', color: RED, size: 54, rot: -8, at: [2, '不对'] },
      lbl(1300, 460, '借 1 时 = 60 分，不是 100 分', RED, [2, '是六十分'], { size: 44, glow: [2, '不是一百分'] }),
      lbl(1300, 570, '5 + 60 = 65 分', BLUE, [3, '六十五分'], { size: 46 }),
      lbl(1300, 660, '65 − 50 = 15 分', BLUE, [3, '十五分'], { size: 46 }),
      { t: 'stamp', x: 1300, y: 790, s: '15 分', color: RED, size: 64, rot: -6, at: [4, '正好'] }
    ]
  })

  /* 5 第一招 你来试：看钟面 2:40 → 4:15 = 1 时 35 分 */
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      { sub: '你来试：小熊出门和到家，经过了多长时间？', say: '你来试：小熊出门和到家，经过了多长时间？', rate: '-6%' },
      { sub: '想一想。', say: '想一想。', pause: 5 },
      { sub: '先读钟：出门 2:40，到家 4:15。', say: '先读钟：出门两点四十，到家四点十五。' },
      { sub: '15 不够减 40，借 1 时：75 − 40 = 35 分。', say: '十五不够减四十，借一时：七十五减四十，三十五分。' },
      { sub: '3 − 2 = 1 时，经过了 **1 时 35 分**！', say: '三减二，一时。经过了一时三十五分！', pause: 1 }
    ],
    els: [
      lbl(410, 240, '出门', INK, [0, '出门'], { size: 44 }),
      lbl(990, 240, '到家', INK, [0, '到家'], { size: 44 }),
      clock(410, 450, 320, [2, 40], [0, '出门'], { glow: [2, '两点四十'] }),
      clock(990, 450, 320, [4, 15], [0, '到家'], { glow: [2, '四点十五'] }),
      { t: 'harrow', x1: 600, x2: 800, y: 450, color: GREY, at: [0, '到家'] },
      { t: 'slot', id: 'q5', x: 1520, y: 400, size: 250, at: [0, '多长时间'] },
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q5' },
      lbl(410, 650, '2:40', RED, [2, '两点四十'], { size: 52, font: 'num' }),
      lbl(990, 650, '4:15', RED, [2, '四点十五'], { size: 52, font: 'num' }),
      lbl(1520, 590, '3 时 75 分 − 2 时 40 分', BLUE, [3, '借一时'], { size: 36 }),
      lbl(1520, 660, '分：75 − 40 = 35', BLUE, [3, '三十五分'], { size: 38 }),
      fill('q5', [4, '一时三十五分'], '<span style="font-size:31%">1 时 35 分</span>'),
      { t: 'stamp', x: 1520, y: 800, s: '答：1 时 35 分', color: RED, size: 50, rot: -6, at: [4, '经过了', 0.6] }
    ]
  })

  /* 6 第二招：两节课 8:20～8:55、9:05～9:40 → 1 时 10 分 */
  var B6 = bars(260, 1400 / 80, 430)
  S.push({
    tag: '第二招 | 分段算再加',
    beats: [
      { sub: '第一节课 8:20～8:55，第二节课 9:05～9:40。', say: '第一节课，八点二十到八点五十五；第二节课，九点零五到九点四十。', rate: '-6%' },
      { sub: '两节课一共上了多长时间？', say: '两节课，一共上了多长时间？', rate: '-6%' },
      { sub: '用 9:40 减 8:20，是 1 时 20 分？不对！', say: '直接用九点四十减八点二十，一时二十分？不对！', pitch: '+5Hz' },
      { sub: '中间课间那 10 分，不是上课，也算进去了！', say: '中间课间那十分钟，不是上课，也被算进去了！' },
      { sub: '第二招：分段算再加。一节一节减：', say: '第二招：分段算再加。一节一节减：' },
      { sub: '8:55 − 8:20 = 35 分，9:40 − 9:05 也是 35 分。', say: '八点五十五减八点二十，三十五分；九点四十减九点零五，也是三十五分。' },
      { sub: '35 + 35 = 70 分，满 60 进 1：**1 时 10 分**！', say: '三十五加三十五，七十分，满六十进一：一时十分！', pause: 1 }
    ],
    els: [
      lbl(960, 210, '两节课一共上了多长时间？', GREY, [0, 0.2], { size: 44 }),
      B6.bar(0, 35, CLS, [0, '八点二十']),
      B6.bar(35, 45, REST, [0, '第二节课']),
      B6.bar(45, 80, CLS, [0, '九点零五']),
      lbl(B6.x(17.5), 430, '第一节', INK, [0, '八点二十'], { size: 34, overlapOk: true }),
      lbl(B6.x(62.5), 430, '第二节', INK, [0, '九点零五'], { size: 34, overlapOk: true }),
      lbl(B6.x(0), 515, '8:20', RED, [0, '八点二十'], { size: 38, font: 'num' }),
      lbl(B6.x(35) - 30, 515, '8:55', RED, [0, '八点五十五'], { size: 38, font: 'num' }),
      lbl(B6.x(45) + 30, 515, '9:05', RED, [0, '九点零五'], { size: 38, font: 'num' }),
      lbl(B6.x(80), 515, '9:40', RED, [0, '九点四十'], { size: 38, font: 'num' }),
      /* 错的做法 */
      lbl(860, 630, '9:40 − 8:20 = 1 时 20 分', GREY, [2, '一时二十分'], { size: 46, out: [4, 0] }),
      { t: 'stamp', x: 1450, y: 630, s: '不对！', color: RED, size: 56, rot: -8, at: [2, '不对'], out: [4, 0] },
      lbl(B6.x(40), 340, '课间 10 分不算', ORANGE, [3, '课间'], { size: 36, glow: [3, '也被算进去'] }),
      /* 分段 */
      lbl(B6.x(17.5), 340, '35 分', BLUE, [5, '三十五分'], { size: 44 }),
      lbl(B6.x(62.5), 340, '35 分', BLUE, [5, '也是'], { size: 44 }),
      lbl(860, 640, '35 + 35 = 70 分 = 1 时 10 分', RED, [6, '七十分'], { size: 46 }),
      { t: 'stamp', x: 1580, y: 640, s: '1 时 10 分', color: RED, size: 54, rot: -6, at: [6, '一时十分'] },
      /* 判断小流程（横排） */
      node(420, 790, 340, '① 一段一段分开', GREEN, [4, '分段算'], { size: 36 }),
      node(960, 790, 380, '② 每段结束减开始', GREEN, [4, '一节一节减'], { size: 36 }),
      node(1500, 790, 300, '③ 加起来', GREEN, [6, 0], { size: 36 }),
      { t: 'harrow', x1: 600, x2: 760, y: 790, color: GREY, at: [4, '一节一节减'] },
      { t: 'harrow', x1: 1160, x2: 1340, y: 790, color: GREY, at: [6, 0] }
    ]
  })

  /* 7 第二招 你来试：7:30～11:30、2:00～4:30 → 6 时 30 分 */
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      { sub: '你来试：牛牛上午 7:30 到学校，11:30 回家吃饭；', say: '你来试：牛牛上午七点三十到学校，十一点三十回家吃饭；', rate: '-6%' },
      { sub: '下午 2:00 到学校，4:30 放学。一天在学校多久？', say: '下午两点到学校，四点三十放学。一天在学校多久？', rate: '-6%' },
      { sub: '想一想。', say: '想一想。', pause: 5 },
      { sub: '中午回家不算。上午：11:30 − 7:30 = 4 时。', say: '中午回家不算，分两段。上午，十一点三十减七点三十，四时。' },
      { sub: '下午：4:30 − 2:00 = 2 时 30 分。', say: '下午，四点三十减两点，两时三十分。' },
      { sub: '加起来：一天在学校 **6 时 30 分**！', say: '加起来，一天在学校六时三十分！', pause: 1 }
    ],
    els: [
      lbl(160, 300, '上午', BLUE, [0, '上午'], { size: 44 }),
      lbl(490, 300, '7:30 → 11:30', INK, [0, '十一点三十'], { size: 48, font: 'num' }),
      lbl(490, 390, '中午回家', GREY, [0, '回家吃饭'], { size: 38, dim: [3, '不算'] }),
      lbl(160, 480, '下午', GREEN, [1, '下午'], { size: 44 }),
      lbl(490, 480, '2:00 → 4:30', INK, [1, '四点三十'], { size: 48, font: 'num' }),
      lbl(780, 390, '不算', ORANGE, [3, '不算'], { size: 40 }),
      lbl(860, 300, '= 4 时', BLUE, [3, '四时'], { size: 48 }),
      lbl(900, 480, '= 2 时 30 分', BLUE, [4, '两时三十分'], { size: 48 }),
      lbl(560, 620, '4 时 + 2 时 30 分 = 6 时 30 分', RED, [5, '加起来'], { size: 44 }),
      { t: 'slot', id: 'q7', x: 1520, y: 400, size: 250, at: [1, '多久'] },
      { t: 'think', x: 960, y: 790, at: [2, '想一想', 0.5], from: 5, pulse: 'q7' },
      fill('q7', [5, '六时三十分'], '<span style="font-size:31%">6 时 30 分</span>'),
      { t: 'stamp', x: 1520, y: 800, s: '答：6 时 30 分', color: RED, size: 50, rot: -6, at: [5, '六时三十分', 0.5] }
    ]
  })

  /* 8 挑战：三场考试，答卷一共多少分 → 120 分 */
  var B8 = bars(260, 10, 470)
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      { sub: '挑战：考试 8:00～8:30、8:40～9:20、9:30～10:20。', say: '挑战：三场考试，八点到八点三十，八点四十到九点二十，九点三十到十点二十。', rate: '-6%' },
      { sub: '中间是休息。答卷一共多少分？这次用哪一招？', say: '中间是休息。答卷一共多少分？这次，用哪一招？', rate: '-6%', pause: 5 },
      { sub: '中间有休息不算，用第二招：分段算再加。', say: '中间有休息不算，用第二招：分段算再加。' },
      { sub: '第一场 30 分；第二场借 1 时：80 − 40 = 40 分；', say: '第一场三十分；第二场借一时，八十减四十，四十分；' },
      { sub: '第三场借 1 时：80 − 30 = 50 分。', say: '第三场借一时，八十减三十，五十分。' },
      { sub: '30 + 40 + 50 = **120 分**！', say: '三十加四十加五十，一共一百二十分！', pause: 1 }
    ],
    els: [
      lbl(960, 210, '挑战：三场考试，中间是休息', GREY, [0, 0.2], { size: 44 }),
      lbl(960, 290, '答卷一共多少分？', INK, [1, 0], { size: 48, out: [2, 0] }),
      { t: 'think', x: 960, y: 790, at: [1, '哪一招', 0.6], from: 5 },
      lbl(960, 290, '有休息不算 → 第二招：分段算再加', GREEN, [2, '第二招'], { size: 42 }),
      B8.bar(0, 30, CLS, [0, '八点三十']),
      B8.bar(30, 40, REST, [0, '八点四十']),
      B8.bar(40, 80, CLS, [0, '九点二十']),
      B8.bar(80, 90, REST, [0, '九点三十']),
      B8.bar(90, 140, CLS, [0, '十点二十']),
      lbl(B8.x(0), 560, '8:00', RED, [0, '八点到'], { size: 38, font: 'num' }),
      lbl(B8.x(30) - 28, 560, '8:30', RED, [0, '八点三十'], { size: 38, font: 'num' }),
      lbl(B8.x(40) + 28, 560, '8:40', RED, [0, '八点四十'], { size: 38, font: 'num' }),
      lbl(B8.x(80) - 28, 560, '9:20', RED, [0, '九点二十'], { size: 38, font: 'num' }),
      lbl(B8.x(90) + 28, 560, '9:30', RED, [0, '九点三十'], { size: 38, font: 'num' }),
      lbl(B8.x(140), 560, '10:20', RED, [0, '十点二十'], { size: 38, font: 'num' }),
      lbl(B8.x(15), 390, '30 分', BLUE, [3, '三十分'], { size: 42 }),
      lbl(B8.x(60), 390, '40 分', BLUE, [3, '四十分'], { size: 42 }),
      lbl(B8.x(115), 390, '50 分', BLUE, [4, '五十分'], { size: 42 }),
      lbl(B8.x(35), 390, '休', GREY, [2, '休息'], { size: 32 }),
      lbl(B8.x(85), 390, '休', GREY, [2, '休息'], { size: 32 }),
      lbl(B8.x(60), 650, '9:20 − 8:40：8 时 80 分 − 8 时 40 分', BLUE, [3, '借一时'], { size: 32, out: [4, 0] }),
      lbl(B8.x(115) - 120, 650, '10:20 − 9:30：9 时 80 分 − 9 时 30 分', BLUE, [4, '借一时'], { size: 32 }),
      lbl(860, 740, '30 + 40 + 50 = 120 分', RED, [5, '一共'], { size: 48 }),
      { t: 'stamp', x: 1500, y: 800, s: '答：120 分', color: RED, size: 56, rot: -6, at: [5, '一百二十分', 0.3] }
    ]
  })

  /* 9 口诀（讲解页原文） */
  S.push({
    tag: '记住口诀',
    beats: [
      { sub: '记住这句口诀：', say: '记住这句口诀：' },
      { sub: '经过多久用减法，结束减去开始时；', say: '经过多久用减法，结束减去开始时；', rate: '-15%' },
      { sub: '分不够减借一时，一时就是六十分；', say: '分不够减借一时，一时就是六十分；', rate: '-15%' },
      { sub: '中间断开分段算，段段加起是总和。', say: '中间断开分段算，段段加起是总和。', rate: '-15%' }
    ],
    els: [
      { t: 'paper', x: 960, y: 480, w: 1500, h: 500, at: 0 },
      { t: 'chant', x: 960, y: 340, s: '经过多久用减法，结束减去开始时；', color: RED, size: 60, at: 1 },
      { t: 'chant', x: 960, y: 480, s: '分不够减借一时，一时就是六十分；', color: BLUE, size: 60, at: 2 },
      { t: 'chant', x: 960, y: 620, s: '中间断开分段算，段段加起是总和。', color: GREEN, size: 60, at: 3 }
    ]
  })

  /* 10 结尾：知识地图 + 拓展想一想（lesson.think，只问不答） */
  var e10 = mapEls(0, true).concat([
    lbl(960, 720, '电影放映了 2 时 15 分，下午 4:50 结束', GREY, [1, '电影'], { size: 42, out: [3, 0] }),
    lbl(960, 800, '电影是几时几分开始的？', RED, [2, '几时几分'], { size: 46, out: [3, 0] }),
    { t: 'tape', x: 960, y: 780, s: '快去练习纸上试试吧！', size: 50, at: [3, '练习纸'] }
  ])
  S.push({
    tag: '今天学会了',
    beats: [
      { sub: '今天学会了两招：结束减开始，分段算再加。', say: '今天学会了两招：结束减开始，和分段算再加。' },
      { sub: '想一想：电影放映了 2 时 15 分，下午 4:50 结束。', say: '想一想：一部电影放映了两时十五分，下午四点五十结束。', rate: '-6%' },
      { sub: '电影是几时几分开始的？', say: '电影是几时几分开始的？', rate: '-6%', pause: 0.8 },
      { sub: '快去练习纸上试试吧！', say: '快去练习纸上，试试吧！' }
    ],
    els: e10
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
    var W = [420, 420]
    for (var k = 0; k < n; k++) e.push({ t: 'check', x: MX[k] + W[k] / 2 + 50, y: 590, at: k === n - 1 ? [0, '学会', 0.3] : 0, sfx: k === n - 1 ? undefined : false })
    var say = ['第一招学会了！还有一招。', '两招都学会了！来个挑战！'][n - 1]
    return { tag: '经过多长时间 | 学到哪了', beats: [{ sub: say, say: say, pitch: '+5Hz', pause: 0.4 }], els: e }
  }
  S.splice(8, 0, mapScene(2))
  S.splice(6, 0, mapScene(1))

  /* 封面 */
  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 认识钟表 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 270, s: '时间的计算：经过多长时间', size: 96, at: 0 },
      { t: 'txt', x: 960, y: 410, s: '分不够减，借 1 时当 60 分', size: 58, color: RED, font: 'kl', at: 0 },
      clock(620, 660, 330, [8, 45], 0),
      { t: 'txt', x: 960, y: 660, s: '→ ? →', size: 64, color: BLUE, font: 'kl', at: 0 },
      clock(1300, 660, 330, [10, 0], 0),
      { t: 'txt', x: 960, y: 900, s: '结束减开始 · 分段算再加', size: 50, color: GREEN, font: 'kl', at: 0 }
    ]
  }

  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
