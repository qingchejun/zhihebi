/* 趣味陷阱题（补充）· 讲解视频分镜 v1（2026-12-07，trap：一个方法 + 三个陷阱；对照学而思 1 级第 7 讲好方法 1、第 18 讲好方法 1、2）
 * 开场直接进题（不提上一课、结尾不预告）。
 * 引入：屋里 10 盏灯，关了 3 盏还剩几盏？10 − 3 = 7？不对，关了的灯还在：10 盏。
 * 方法 数清楚有谁：12 人玩老鹰捉小鸡，老鹰、鸡妈妈都不是小鸡 → 12 − 1 − 1 = 10（who:eagle,12 = 10）。
 *   你来试：老师带 5 个男生、13 个女生看电影 → 5 + 13 + 1 = 19 张（who:teacher,5,13 = 19）。
 * 陷阱一 别忘了自己：碰杯 9 次 → 10 人（self:clink,9）；你来试：进门看见 20 人 → 21（self:see,20）。
 * 陷阱二 一起做时间不变：4 人一起唱 4 分钟 → 每人 4 分钟；你来试：1 人吃 1 块蛋糕 2 分钟，3 人同时各吃 1 块 → 2 分钟。
 * 陷阱三 先看再算：12 苹果 + 8 梨，拿 5 个过去 → 还是 20（看数字不用算的彩纸题 def:false，视频不讲）。
 *   你来试：两棵树共 20 只鸟，6 只飞过去 → 20。
 * 挑战：车上 18 人有司机和售票员，下去 5 个乘客 → 18 − 1 − 1 − 5 = 11（who:bus,18,5 = 11）。
 * 拓展：车上 20 人有司机售票员，下 5 上 3，乘客几人？（16，讲解页 think）。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'

  function stagger(at, d) {
    if (!Array.isArray(at)) return [at, d]
    if (typeof at[1] === 'string') return [at[0], at[1], (at[2] || 0) + d]
    return [at[0], (at[1] || 0) + d]
  }
  function lbl(x, y, s, color, at, o) {
    o = o || {}
    return { t: 'txt', id: o.id, x: x, y: y, s: s, size: o.size || 40, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, glow2: o.glow2, rot: o.rot, move: o.move, overlapOk: o.overlapOk }
  }
  function fill(id, at, val) { return { t: 'fill', id: id, at: at, val: val } }
  function item(k, x, y, size, at, o) {
    o = o || {}
    return { t: 'item', k: k, x: x, y: y, size: size, at: at, out: o.out, glow: o.glow, move: o.move, overlapOk: true }
  }
  function svg(x0, y0, w, h, html, at, o) {
    o = o || {}
    return { t: 'svg', id: o.id, x: x0 + w / 2, y: y0 + h / 2, w: w, h: h, html: html, at: at, out: o.out, glow: o.glow, anim: o.anim, dim: o.dim, move: o.move, overlapOk: true }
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
  function cross(x, y, at, o) {
    o = o || {}
    var k = o.k || 1
    var html = '<path d="M8 8L72 72M72 8L8 72" stroke="' + RED + '" stroke-width="10" stroke-linecap="round"/>'
    return svg(x - 40 * k, y - 40 * k, 80 * k, 80 * k, '<g transform="scale(' + k + ')">' + html + '</g>', at, { anim: 'pop', out: o.out })
  }
  function kid(i, x, y, size, at, o) { return item('kid' + (i % 6), x, y, size, at, o) }

  /* 一盏灯：on 亮（黄色 + 光芒），off 关 */
  function lamp(cx, cy, on, at, o) {
    o = o || {}
    var html = '<path d="M40 0V26" stroke="' + INK + '" stroke-width="4"/>' +
      '<path d="M18 52Q18 26 40 26Q62 26 62 52Z" fill="' + (on ? '#f6c945' : '#fffaf0') + '" stroke="' + INK + '" stroke-width="4"/>' +
      (on ? '<path d="M40 64V78M14 60L6 70M66 60L74 70" stroke="#e0a400" stroke-width="5" stroke-linecap="round"/>' : '')
    return svg(cx - 40, cy - 40, 80, 80, html, at, { anim: 'pop', out: o.out, glow: o.glow })
  }
  /* 筐：梯形 + 里面写字 */
  function basket(cx, cy, s, at, o) {
    o = o || {}
    var html = '<path d="M6 10H274L246 130H34Z" fill="#f3e2c0" stroke="' + INK + '" stroke-width="5"/><path d="M20 50H260M28 90H252" stroke="#c9a46a" stroke-width="4"/>' +
      '<text x="140" y="86" font-family="KL" font-size="44" text-anchor="middle" fill="' + INK + '">' + s + '</text>'
    return svg(cx - 196, cy - 98, 392, 196, '<g transform="scale(1.4)">' + html + '</g>', at, { anim: 'pop', out: o.out, glow: o.glow })
  }
  /* 时间条：表示某人唱歌的时间段 */
  function bar(x0, y, w, color, at, o) {
    o = o || {}
    return svg(x0, y - 18, w, 36, '<rect x="2" y="2" width="' + (w - 4) + '" height="32" rx="10" fill="' + color + '" opacity="0.75"/>', at, { anim: 'fade', out: o.out })
  }

  var S = []

  /* ---------- 0 开场 ---------- */
  S.push({
    tag: null,
    beats: [
      { sub: '小朋友，你好！', say: '小朋友，你好！', pitch: '+5Hz' },
      { sub: '今天，再找几种题里藏着的小陷阱！', say: '今天，再找几种题里藏着的小陷阱！' }
    ],
    els: [
      { t: 'txt', x: 960, y: 220, s: '奥数 · 生活中的数学', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 350, s: '趣味陷阱题（补充）', size: 110, at: [0, 0.2] },
      lbl(960, 600, '读两遍，再动笔', RED, [1, '陷阱'], { size: 60 })
    ]
  })

  /* ---------- 1 引入：10 盏灯关了 3 盏 ---------- */
  var e1 = []
  for (var i = 0; i < 10; i++) {
    var lx = 330 + i * 140
    if (i < 7) e1.push(lamp(lx, 300, true, [0, '十盏', 0.06 * i]))
    else {
      e1.push(lamp(lx, 300, true, [0, '十盏', 0.06 * i], { out: [0, '关了'] }))
      e1.push(lamp(lx, 300, false, [0, '关了'], { glow: [2, '还挂在'] }))
    }
  }
  e1.push(lbl(960, 480, '10 − 3 = 7 ？', ORANGE, [1, '十减三'], { size: 64, font: 'num' }))
  e1.push(cross(1200, 480, [2, '不对'], { k: 1 }))
  e1.push({ t: 'stamp', x: 960, y: 650, s: '还是 10 盏', color: RED, size: 66, rot: -6, at: [3, '还是十盏'] })
  e1.push(lbl(960, 800, '题里藏着陷阱：读两遍再算', BLUE, [4, '读两遍'], { size: 54 }))
  S.push({
    tag: '先想一想',
    beats: [
      { sub: '屋里有 10 盏灯，关了 3 盏，还剩几盏灯？', say: '屋里有十盏灯，关了三盏，还剩几盏灯？', rate: '-6%' },
      { sub: '10 − 3 = 7 盏？', say: '十减三，等于七盏？', rate: '-6%' },
      { sub: '不对！关了的灯，还挂在屋里呢。', say: '不对！关了的灯，还挂在屋里呢。', pitch: '+5Hz' },
      { sub: '还是 **10** 盏！', say: '还是十盏！', pitch: '+5Hz', pause: 1 },
      { sub: '题里藏着陷阱，读两遍，再算。', say: '题里藏着陷阱，读两遍，再算。', pause: 0.5 }
    ],
    els: e1
  })

  /* ---------- 2 知识地图：一个方法 + 三个陷阱 ---------- */
  var MX = [285, 735, 1185, 1635]
  var MT = ['方法：数清楚有谁', '陷阱一：别忘了自己', '陷阱二：一起做', '陷阱三：先看再算']
  var MA = [[0, '一个方法'], [0, '三个陷阱'], [0, '三个陷阱', 0.25], [0, '三个陷阱', 0.5]]
  function mapEls(at, lit) {
    var e = [node(960, 210, 460, '趣味陷阱题（补充）', INK, at, { size: 44 })]
    MX.forEach(function (x, k) { e.push({ t: 'seg', x1: 960, y1: 252, x2: x, y2: 360, color: GREY, sw: 5, at: lit ? at : MA[k] }) })
    MX.forEach(function (x, k) { e.push(node(x, 405, 420, MT[k], k ? RED : BLUE, lit ? at : MA[k], { size: 36 })) })
    return e
  }
  S.push({
    tag: '今天学什么',
    beats: [
      { sub: '今天：一个方法，再躲开三个陷阱。', say: '今天：一个方法，再躲开三个陷阱。' },
      { sub: '先学方法，再一个一个看陷阱！', say: '先学方法，再一个一个看陷阱！' }
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 方法：老鹰捉小鸡 ---------- */
  var e3 = []
  for (var k3 = 0; k3 < 12; k3++) e3.push(kid(k3, 300 + k3 * 120, 330, 110, [0, '十二个', 0.05 * k3]))
  e3.push({ t: 'band', x: 300, y: 330, w: 120, h: 170, at: [1, '当老鹰'], color: 'rgba(217,68,58,0.18)' })
  e3.push({ t: 'band', x: 420, y: 330, w: 120, h: 170, at: [1, '当鸡妈妈'], color: 'rgba(217,68,58,0.18)' })
  e3.push(lbl(300, 450, '老鹰', RED, [1, '当老鹰'], { size: 40 }))
  e3.push(lbl(420, 450, '鸡妈妈', RED, [1, '当鸡妈妈'], { size: 40 }))
  e3.push(cross(300, 330, [2, '老鹰不是']))
  e3.push(cross(420, 330, [2, '鸡妈妈也不是']))
  e3.push(lbl(1020, 450, '小鸡', GREEN, [1, '其他人'], { size: 40 }))
  e3.push(lbl(960, 620, '12 − 1 − 1 = 10', INK, [3, '十二减'], { font: 'num', size: 62 }))
  e3.push({ t: 'stamp', x: 1450, y: 620, s: '10 只小鸡', color: RED, size: 60, rot: -6, at: [3, '十只'] })
  e3.push(lbl(960, 790, '只减老鹰？12 − 1 = 11 ✗', ORANGE, [4, '只减'], { size: 50 }))
  S.push({
    tag: '方法 | 数清楚有谁',
    beats: [
      { sub: '方法：数清楚有谁。12 个小朋友玩老鹰捉小鸡，', say: '方法：数清楚有谁。十二个小朋友，玩老鹰捉小鸡，' },
      { sub: '一个当老鹰，一个当鸡妈妈，其他人当小鸡。几只小鸡？', say: '一个当老鹰，一个当鸡妈妈，其他人当小鸡。有几只小鸡？', rate: '-6%' },
      { sub: '老鹰不是小鸡，鸡妈妈也不是小鸡，', say: '老鹰不是小鸡，鸡妈妈也不是小鸡，' },
      { sub: '两个都减掉：12 − 1 − 1 = **10** 只！', say: '两个都减掉：十二减一减一，等于十只！', pause: 1 },
      { sub: '小心：只减老鹰，就把鸡妈妈算成小鸡了。', say: '小心：只减老鹰，就把鸡妈妈也算成小鸡了。', pause: 0.5 }
    ],
    els: e3
  })

  /* ---------- 4 方法 · 你来试：老师带 5 男 13 女 → 19 ---------- */
  S.push({
    tag: '方法 | 你来试',
    beats: [
      { sub: '你来试：老师带 5 个男生、13 个女生去看电影，', say: '你来试：老师带五个男生、十三个女生去看电影，', rate: '-6%' },
      { sub: '每人一张票，要买几张？想一想。', say: '每人一张票，要买几张票？想一想。', rate: '-6%', pause: 5 },
      { sub: '老师也要一张票！5 + 13 + 1 = **19** 张！', say: '老师也要一张票！五加十三加一，等于十九张！', pause: 1 }
    ],
    els: [
      kid(4, 420, 330, 150, [0, '男生']), lbl(420, 470, '男生 5', BLUE, [0, '男生'], { size: 44 }),
      kid(3, 720, 330, 150, [0, '女生']), lbl(720, 470, '女生 13', RED, [0, '女生'], { size: 44 }),
      kid(0, 1020, 330, 150, [2, '老师也要'], { glow: [2, '老师也要'] }), lbl(1020, 470, '老师 1', GREEN, [2, '老师也要'], { size: 44 }),
      { t: 'slot', id: 'q4', x: 1500, y: 360, size: 200, at: [1, '几张'] },
      lbl(1500, 505, '张', GREY, [1, '几张'], { size: 48 }),
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q4' },
      lbl(720, 620, '5 + 13 + 1 = 19', RED, [2, '五加'], { font: 'num', size: 58 }),
      fill('q4', [2, '十九张'], '19')
    ]
  })

  /* ---------- 5 陷阱一：碰杯 9 次 ---------- */
  var e5 = [kid(2, 960, 430, 150, [0, '乐乐'], { glow: [3, '自己也在'] })]
  e5.push({ t: 'band', x: 960, y: 430, w: 170, h: 200, at: [3, '自己也在'] })
  e5.push(lbl(960, 560, '乐乐', GREY, [0, '乐乐'], { size: 40 }))
  for (var k5 = 0; k5 < 9; k5++) {
    var ang = Math.PI * (0.08 + 0.84 * k5 / 8)
    var kx = 960 - Math.cos(ang) * 600, ky = 430 - Math.sin(ang) * 260
    e5.push({ t: 'seg', x1: 960, y1: 430, x2: kx, y2: ky, color: '#d6cbb8', sw: 4, at: [1, '碰了九次', 0.18 * k5] })
    e5.push(kid(k5 + 3, kx, ky, 100, [0, '每个人', 0.05 * k5]))
    e5.push(lbl(kx, ky - 72, String(k5 + 1), BLUE, [1, '碰了九次', 0.18 * k5], { size: 36, font: 'num' }))
  }
  e5.push(lbl(1500, 650, '9 个？', ORANGE, [2, '九个'], { size: 56, out: [3, '自己也在'] }))
  e5.push(lbl(960, 690, '9 + 1 = 10', RED, [4, '九加一'], { font: 'num', size: 62 }))
  e5.push({ t: 'stamp', x: 1450, y: 690, s: '10 人', color: RED, size: 64, rot: -6, at: [4, '十个人'] })
  S.push({
    tag: '陷阱一 | 别忘了自己',
    beats: [
      { sub: '陷阱一：乐乐参加聚会，和每个人都碰了一次杯，', say: '陷阱一：乐乐参加聚会，和每个人都碰了一次杯，' },
      { sub: '一共碰了 9 次。聚会一共有几个人？', say: '一共碰了九次。聚会一共有几个人？', rate: '-6%' },
      { sub: '9 个？碰了 9 次，是 9 个别人。', say: '九个？碰了九次，是九个别人。' },
      { sub: '乐乐自己也在聚会上！', say: '乐乐自己也在聚会上！', pitch: '+5Hz' },
      { sub: '9 + 1 = **10** 个人！', say: '九加一，等于十个人！', pause: 1 }
    ],
    els: e5
  })

  /* ---------- 6 陷阱一 · 你来试：进门看见 20 人 → 21 ---------- */
  var door = '<rect x="4" y="4" width="152" height="252" rx="6" fill="#f3e2c0" stroke="' + INK + '" stroke-width="5"/><circle cx="128" cy="140" r="9" fill="' + INK + '"/>'
  S.push({
    tag: '陷阱一 | 你来试',
    beats: [
      { sub: '你来试：小明走进教室，看见里面有 20 个小朋友。', say: '你来试：小明走进教室，看见里面有二十个小朋友。', rate: '-6%' },
      { sub: '现在教室里一共几个小朋友？想一想。', say: '现在教室里，一共有几个小朋友？想一想。', rate: '-6%', pause: 5 },
      { sub: '看见的 20 个是别人，加上小明自己：**21** 个！', say: '看见的二十个是别人，加上小明自己：二十一个！', pause: 1 }
    ],
    els: [
      svg(300, 230, 160, 260, door, [0, '走进']),
      kid(0, 520, 380, 150, [0, '走进'], { move: [[0, '走进'], -200, 0], glow: [2, '自己'] }),
      svg(700, 230, 560, 260, '<rect x="4" y="4" width="552" height="252" rx="20" fill="#fffaf0" stroke="' + INK + '" stroke-width="5"/><text x="280" y="150" font-family="KL" font-size="64" text-anchor="middle" fill="' + BLUE + '">20 个小朋友</text>', [0, '二十个']),
      { t: 'slot', id: 'q6', x: 1560, y: 360, size: 200, at: [1, '几个'] },
      lbl(1560, 505, '个', GREY, [1, '几个'], { size: 48 }),
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q6' },
      lbl(900, 600, '20 + 1 = 21', RED, [2, '加上'], { font: 'num', size: 58 }),
      fill('q6', [2, '二十一个'], '21')
    ]
  })

  /* ---------- 7 陷阱二：4 人一起唱 4 分钟 ---------- */
  var e7 = [], BX = 520, BW = 900
  for (var k7 = 0; k7 < 4; k7++) {
    var y7 = 230 + k7 * 120
    e7.push(kid(k7, 380, y7, 100, [0, '四个', 0.08 * k7]))
    e7.push(bar(BX + k7 * BW / 4, y7, BW / 4, ORANGE, [1, '一分钟', 0.2 * k7], { out: [2, '同时'] }))
    e7.push(bar(BX, y7, BW, GREEN, [2, '同时', 0.1 * k7]))
  }
  e7.push(lbl(BX + BW / 2, 720, '0 ———— 4 分钟 ———→', GREY, [0, '用了四分钟'], { size: 40 }))
  e7.push(lbl(1650, 300, '一个接一个？', ORANGE, [1, '一分钟'], { size: 44, out: [2, '同时'] }))
  e7.push(cross(1650, 400, [2, '不对']))
  e7.push(lbl(1650, 520, '一起唱！', GREEN, [2, '同时'], { size: 52 }))
  e7.push({ t: 'stamp', x: 1650, y: 650, s: '4 分钟', color: RED, size: 64, rot: -6, at: [3, '四分钟'] })
  S.push({
    tag: '陷阱二 | 一起做，时间不变',
    beats: [
      { sub: '陷阱二：4 个小朋友一起唱一首歌，用了 4 分钟。', say: '陷阱二：四个小朋友一起唱一首歌，用了四分钟。' },
      { sub: '每人唱了几分钟？1 分钟？', say: '每人唱了几分钟？一分钟？', rate: '-6%' },
      { sub: '不对！大家是同时唱的，不是一个接一个。', say: '不对！大家是同时唱的，不是一个接一个。', pitch: '+5Hz' },
      { sub: '每人都唱满了 **4** 分钟！', say: '每人都唱满了四分钟！', pause: 1 }
    ],
    els: e7
  })

  /* ---------- 8 陷阱二 · 你来试：3 人同时吃蛋糕 → 2 分钟 ---------- */
  var e8 = []
  for (var k8 = 0; k8 < 3; k8++) {
    e8.push(kid(k8 + 2, 420 + k8 * 220, 300, 120, [1, '三个', 0.1 * k8]))
    e8.push(item('plate', 420 + k8 * 220, 440, 130, [1, '各吃', 0.1 * k8]))
  }
  e8.push(lbl(640, 160, '1 个人吃 1 块：2 分钟', BLUE, [0, '两分钟'], { size: 46 }))
  e8.push({ t: 'slot', id: 'q8', x: 1500, y: 360, size: 200, at: [1, '几分钟'] })
  e8.push(lbl(1500, 505, '分钟', GREY, [1, '几分钟'], { size: 48 }))
  e8.push({ t: 'think', x: 960, y: 790, at: [2, '想一想', 0.5], from: 5, pulse: 'q8' })
  e8.push(lbl(640, 600, '同时吃，谁也不等谁', GREEN, [3, '同时'], { size: 50 }))
  e8.push(fill('q8', [3, '两分钟'], '2'))
  S.push({
    tag: '陷阱二 | 你来试',
    beats: [
      { sub: '你来试：1 个小朋友吃 1 块蛋糕要 2 分钟。', say: '你来试：一个小朋友吃一块蛋糕，要两分钟。', rate: '-6%' },
      { sub: '3 个小朋友同时开始，各吃 1 块，要几分钟？', say: '三个小朋友同时开始，各吃一块，要几分钟？', rate: '-6%' },
      { sub: '想一想。', say: '想一想。', pause: 5 },
      { sub: '大家同时吃，还是 **2** 分钟就吃完了！', say: '大家同时吃，还是两分钟，就吃完了！', pause: 1 }
    ],
    els: e8
  })

  /* ---------- 9 陷阱三：拿来拿去，总数不变；数字换了位置 ---------- */
  var e9 = [
    basket(520, 300, '12 个', [0, '十二个'], { out: [1, '拿五个'] }),
    basket(1100, 300, '8 个', [0, '八个'], { out: [1, '拿五个'] }),
    basket(520, 300, '7 个', [1, '拿五个']),
    basket(1100, 300, '13 个', [1, '拿五个']),
    { t: 'harrow', x1: 730, x2: 890, y: 200, color: ORANGE, s: '拿 5 个', at: [1, '拿五个'] },
    lbl(520, 440, '苹果筐', GREY, [0, '十二个'], { size: 40 }), lbl(1100, 440, '梨筐', GREY, [0, '八个'], { size: 40 }),
    lbl(810, 560, '12 + 8 = 20　→　7 + 13 = 20', RED, [3, '还是'], { size: 52, font: 'num' }),
    { t: 'stamp', x: 1500, y: 560, s: '20 个', color: RED, size: 62, rot: -6, at: [3, '二十个'] }
  ]
  S.push({
    tag: '陷阱三 | 先看再算',
    beats: [
      { sub: '陷阱三：一筐 12 个苹果，一筐 8 个梨。', say: '陷阱三：一筐十二个苹果，一筐八个梨。' },
      { sub: '从苹果筐拿 5 个放进梨筐，两筐一共几个水果？', say: '从苹果筐拿五个，放进梨筐，两筐一共有几个水果？', rate: '-6%' },
      { sub: '先减 5 再加 5？不用算！水果只是换了地方。', say: '先减五再加五？不用算！水果只是换了地方。', pitch: '+5Hz' },
      { sub: '还是 12 + 8 = **20** 个！', say: '还是十二加八，等于二十个！', pause: 1 },
      { sub: '先看一看，有时候不用算。', say: '先看一看，有时候不用算。', pause: 0.4 }
    ],
    els: e9
  })

  /* ---------- 10 陷阱三 · 你来试：小鸟 20 只 ---------- */
  var e10 = [
    svg(330, 230, 260, 300, '<rect x="110" y="150" width="40" height="150" fill="#a0764a"/><circle cx="130" cy="110" r="105" fill="#9fd09a" stroke="' + INK + '" stroke-width="5"/>', [0, '两棵树']),
    svg(980, 230, 260, 300, '<rect x="110" y="150" width="40" height="150" fill="#a0764a"/><circle cx="130" cy="110" r="105" fill="#9fd09a" stroke="' + INK + '" stroke-width="5"/>', [0, '两棵树', 0.15]),
    { t: 'harrow', x1: 620, x2: 950, y: 260, color: ORANGE, s: '飞过去 6 只', at: [0, '飞到'] },
    lbl(785, 590, '一共 20 只', BLUE, [0, '二十只'], { size: 50 }),
    { t: 'slot', id: 'q10', x: 1560, y: 360, size: 200, at: [1, '几只'] },
    lbl(1560, 505, '只', GREY, [1, '几只'], { size: 48 }),
    { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q10' },
    lbl(785, 680, '还在两棵树上：还是 20', RED, [2, '还在'], { size: 50 }),
    fill('q10', [2, '二十只'], '20')
  ]
  S.push({
    tag: '陷阱三 | 你来试',
    beats: [
      { sub: '你来试：两棵树上共 20 只鸟，6 只飞到另一棵上。', say: '你来试：两棵树上共二十只鸟，六只飞到了另一棵树上。', rate: '-6%' },
      { sub: '现在两棵树上一共几只？想一想。', say: '现在两棵树上，一共有几只？想一想。', rate: '-6%', pause: 5 },
      { sub: '小鸟还在两棵树上，还是 **20** 只！', say: '小鸟还在两棵树上，还是二十只！', pause: 1 }
    ],
    els: e10
  })

  /* ---------- 11 挑战：公交车 18 人 ---------- */
  var bus = '<rect x="6" y="20" width="708" height="220" rx="30" fill="#f6c945" stroke="' + INK + '" stroke-width="6"/>'
  for (var w = 0; w < 5; w++) bus += '<rect x="' + (40 + w * 130) + '" y="50" width="100" height="80" rx="10" fill="#e8f4fb" stroke="' + INK + '" stroke-width="4"/>'
  bus += '<circle cx="140" cy="250" r="34" fill="' + INK + '"/><circle cx="580" cy="250" r="34" fill="' + INK + '"/>'
  S.push({
    tag: '挑战 | 小心哪个坑？',
    beats: [
      { sub: '挑战：公交车上一共 18 个人，有司机和售票员。', say: '挑战：公交车上一共十八个人，有司机和售票员。', rate: '-6%' },
      { sub: '到站下去 5 个乘客，车上还有几个乘客？', say: '到站下去五个乘客，车上还有几个乘客？', rate: '-6%' },
      { sub: '小心哪个坑？想一想。', say: '小心哪个坑？想一想。', pause: 5 },
      { sub: '司机和售票员不是乘客，先减掉：18 − 1 − 1 = 16，', say: '司机和售票员不是乘客，先减掉：十八减一减一，等于十六，' },
      { sub: '再减下车的 5 个：16 − 5 = **11** 个！', say: '再减下车的五个：十六减五，等于十一个！', pause: 1 }
    ],
    els: [
      svg(260, 150, 720, 300, bus, [0, '公交车']),
      lbl(620, 220 + 280, '18 人（有司机、售票员）', BLUE, [0, '十八个人'], { size: 44 }),
      { t: 'slot', id: 'q11', x: 1500, y: 330, size: 200, at: [1, '几个乘客'] },
      lbl(1500, 475, '个乘客', GREY, [1, '几个乘客'], { size: 44 }),
      { t: 'think', x: 960, y: 790, at: [2, '想一想', 0.5], from: 5, pulse: 'q11' },
      lbl(620, 600, '18 − 1 − 1 − 5 = 11', RED, [3, '十八减'], { font: 'num', size: 58 }),
      fill('q11', [4, '十一个'], '11')
    ]
  })

  /* ---------- 12 口诀 ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      { sub: '记住这句口诀：', say: '记住这句口诀：' },
      { sub: '先数清楚有几人，别忘自己和老师；', say: '先数清楚有几人，别忘自己和老师；', rate: '-15%', tts: '先蜀清楚有几人，别忘自己和老师；' },
      { sub: '一起做的不用分，搬来搬去总不变。', say: '一起做的不用分，搬来搬去总不变。', rate: '-15%' }
    ],
    els: [
      { t: 'paper', x: 960, y: 470, w: 1500, h: 420, at: 0 },
      { t: 'chant', x: 960, y: 390, s: '先数清楚有几人，别忘自己和老师；', color: BLUE, size: 60, at: 1 },
      { t: 'chant', x: 960, y: 560, s: '一起做的不用分，搬来搬去总不变。', color: RED, size: 60, at: 2 }
    ]
  })

  /* ---------- 13 结尾 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      { sub: '今天学会了一个方法，躲开了三个陷阱。', say: '今天学会了一个方法，躲开了三个陷阱。' },
      { sub: '想一想：车上 20 人含司机售票员，下 5 上 3，几个乘客？', say: '想一想：车上二十个人，有司机和售票员，下去五个，又上来三个，现在有几个乘客？', rate: '-6%', pause: 1 },
      { sub: '快去练习纸上试试吧！', say: '快去练习纸上，试试吧！' }
    ],
    els: mapEls(0, true).concat(MX.map(function (x) { return { t: 'check', x: x + 200, y: 400, at: 0, sfx: false } })).concat([
      lbl(960, 640, '车上 20 人，下 5 上 3：几个乘客？', RED, [1, '想一想'], { size: 52, out: [2, 0] }),
      { t: 'tape', x: 960, y: 640, s: '去练习纸上试试吧！', size: 50, at: [2, '练习纸'] }
    ])
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    var nodes = e.slice(5)
    nodes.forEach(function (m, k) {
      if (k === n - 1) m.glow = [0, 0.5]
      if (k >= n) m.dim = 0
    })
    for (var k = 0; k < n; k++) e.push({ t: 'check', x: MX[k] + 200, y: 400, at: k === n - 1 ? [0, 0.5] : 0, sfx: k === n - 1 ? undefined : false })
    var say = ['方法学会了！', '陷阱一躲开了！', '陷阱二躲开了！', '都躲开了！来个挑战！'][n - 1]
    return { tag: '趣味陷阱题（补充） | 学到哪了', beats: [{ sub: say, say: say.replace('学会了', '学会了'), pitch: '+5Hz', pause: 0.3 }], els: e }
  }
  /* 0 开场 1 引入 2 地图 3 方法 4 你来试 | 5 陷阱一 6 你来试 | 7 陷阱二 8 你来试 | 9 陷阱三 10 你来试 | 11 挑战 12 口诀 13 结尾 */
  S.splice(11, 0, mapScene(4))
  S.splice(9, 0, mapScene(3))
  S.splice(7, 0, mapScene(2))
  S.splice(5, 0, mapScene(1))

  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 生活中的数学 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 280, s: '趣味陷阱题（补充）', size: 110, at: 0 },
      { t: 'txt', x: 960, y: 430, s: '关了 3 盏灯，还剩几盏？', size: 58, color: RED, font: 'kl', at: 0 }
    ].concat([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { return lamp(330 + i * 140, 640, i < 7, 0) })).concat([
      { t: 'txt', x: 960, y: 960, s: '数清楚有谁 · 别忘了自己 · 一起做 · 先看再算', size: 46, color: GREEN, font: 'kl', at: 0 }
    ])
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
