/* 巧算加减法 · 讲解视频分镜 v1（2026-12-07，method 三招；对照学而思 1 级第 9 讲好方法 4～6、第 19 讲好方法 4～6）
 * 开场直接进题（不提上一课、结尾不预告）。
 * 引入：7 + 9 + 13：从左往右 16 + 13 难；先算 7 + 13 = 20，再加 9 = 29。
 * 第一招 凑整先加：12 + 9 + 8 → 12 + 8 = 20，20 + 9 = 29；你来试 6 + 7 + 14 → 6 + 14 = 20，+ 7 = 27。
 * 第二招 同尾先减（冲突：全是减，没有好朋友）：27 − 9 − 17 → 27 − 17 = 10，10 − 9 = 1；你来试 15 − 8 − 5 → 10 − 8 = 2。
 * 第三招 带着符号搬家（冲突：3 − 10 不够减）：3 − 10 + 17 → 3 + 17 − 10 = 10；19 + 5 − 9 → 19 − 9 + 5 = 15；
 *   你来试 4 − 9 + 16 → 4 + 16 − 9 = 11。
 * 挑战：1 + 3 + 6 + 7 + 4 + 9 → (1 + 9) + (3 + 7) + (6 + 4) = 30（第 19 讲巅峰）。
 * 拓展：1 + 2 + … + 9 = ？（45，讲解页 think）。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'

  function lbl(x, y, s, color, at, o) {
    o = o || {}
    return { t: 'txt', id: o.id, x: x, y: y, s: s, size: o.size || 40, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, glow2: o.glow2, rot: o.rot, move: o.move, overlapOk: o.overlapOk }
  }
  function fill(id, at, val) { return { t: 'fill', id: id, at: at, val: val } }
  function svg(x0, y0, w, h, html, at, o) {
    o = o || {}
    return { t: 'svg', id: o.id, x: x0 + w / 2, y: y0 + h / 2, w: w, h: h, html: html, at: at, out: o.out, glow: o.glow, anim: o.anim, dim: o.dim, overlapOk: true }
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
    var html = '<path d="M8 8L72 72M72 8L8 72" stroke="' + RED + '" stroke-width="10" stroke-linecap="round"/>'
    return svg(x - 40, y - 40, 80, 80, html, at, { anim: 'pop', out: (o || {}).out })
  }
  function expr(cx, y, tk, at, o) {
    o = o || {}
    var size = o.size || 90, adv = []
    tk.forEach(function (t) {
      var s = String(t)
      adv.push(/\d/.test(s) ? size * 0.58 * s.length + size * 0.1 : size * 0.85)
    })
    var W = adv.reduce(function (a, b) { return a + b }, 0)
    var x = cx - W / 2, xs = [], els = []
    tk.forEach(function (t, i) {
      var c = x + adv[i] / 2
      xs.push(c)
      els.push({ t: 'txt', x: c, y: y, s: String(t), size: size, font: 'num', color: (o.colors && o.colors[i]) || o.color || INK, at: Array.isArray(at[0]) ? at[i] : at, out: o.out, glow: o.glow && o.glow[i], move: o.moves && o.moves[i], overlapOk: true })
      x += adv[i]
    })
    return { els: els, x: xs, adv: adv, size: size, y: y }
  }
  /* 第 i、j 个记号上面搭小桥，桥上写整十 */
  function bridge(E, i, j, val, color, at, o) {
    o = o || {}
    var x1 = E.x[i], x2 = E.x[j], yb = E.y - E.size * 0.55, yt = yb - 40
    return [
      { t: 'seg', x1: x1, y1: yb, x2: x1, y2: yt, color: color, sw: 5, at: at, out: o.out },
      { t: 'seg', x1: x1, y1: yt, x2: x2, y2: yt, color: color, sw: 5, at: at, out: o.out },
      { t: 'seg', x1: x2, y1: yt, x2: x2, y2: yb, color: color, sw: 5, at: at, out: o.out },
      lbl((x1 + x2) / 2, yt - 34, String(val), color, at, { font: 'num', size: E.size * 0.6, out: o.out })
    ]
  }

  /* 把一座桥整体抬高 d（两条竖线只拉长上端） */
  function lift(b, d) {
    b.forEach(function (e) {
      if (e.t !== 'seg') { e.y -= d; return }
      if (e.y1 === e.y2) { e.y1 -= d; e.y2 -= d } else if (e.y1 < e.y2) e.y1 -= d; else e.y2 -= d
    })
  }

  var S = []

  /* ---------- 0 开场 ---------- */
  S.push({
    tag: null,
    beats: [
      { sub: '小朋友，你好！', say: '小朋友，你好！', pitch: '+5Hz' },
      { sub: '今天，我们来学巧算：算得又快又对！', say: '今天，我们来学巧算：算得又快又对！' }
    ],
    els: [
      { t: 'txt', x: 960, y: 220, s: '奥数 · 数与计算', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 350, s: '巧算加减法', size: 130, at: [0, 0.2] }
    ].concat(expr(960, 640, [7, '+', 9, '+', 13], [1, '巧算']).els)
  })

  /* ---------- 1 引入：7 + 9 + 13 ---------- */
  var E1 = expr(960, 400, [7, '+', 9, '+', 13], [0, '七加九'], { glow: [[2, '七和十三'], null, null, null, [2, '七和十三']] })
  S.push({
    tag: '先想一想',
    beats: [
      { sub: '7 + 9 + 13，从左往右：7 + 9 = 16，16 + 13……', say: '七加九加十三。从左往右：七加九，等于十六；十六加十三……' },
      { sub: '有点难！', say: '有点难！', pitch: '+5Hz' },
      { sub: '换个顺序：7 和 13，个位合起来是 10，', say: '换个顺序：七和十三，个位合起来是十，' },
      { sub: '先算 7 + 13 = 20，再加 9：**29**！整十最好算。', say: '先算七加十三，等于二十，再加九：二十九！整十最好算。', pause: 1 }
    ],
    els: E1.els.concat([
      lbl(960, 560, '16 + 13 = ？', ORANGE, [0, '十六加十三'], { font: 'num', size: 56, out: [2, 0] }),
      { t: 'mess', x: 1300, y: 560, at: [1, '难'], out: [2, 0] }
    ]).concat(bridge(E1, 0, 4, 20, RED, [3, '等于二十'])).concat([
      lbl(960, 600, '20 + 9 = 29', RED, [3, '再加九'], { font: 'num', size: 64 })
    ])
  })

  /* ---------- 2 知识地图：三招 ---------- */
  var MX = [400, 960, 1520]
  var SIT = ['全是加', '全是减', '有加有减，被隔开']
  var MV = ['① 凑整先加', '② 同尾先减', '③ 带着符号搬家']
  var MA = [[0, '全是加'], [0, '全是减'], [0, '隔开']]
  var MB = [[1, '凑整'], [1, '同尾'], [1, '搬家']]
  function mapEls(at, lit) {
    var e = [node(960, 210, 400, '巧算加减法', INK, at, { size: 46 })]
    MX.forEach(function (x, k) { e.push({ t: 'seg', x1: 960, y1: 252, x2: x, y2: 360, color: GREY, sw: 5, at: lit ? at : MA[k] }) })
    MX.forEach(function (x, k) { e.push(node(x, 405, 440, SIT[k], k === 0 ? BLUE : k === 1 ? GREEN : RED, lit ? at : MA[k], { size: 38 })) })
    MX.forEach(function (x, k) { e.push({ t: 'varrow', x: x, y1: 452, y2: 540, color: GREY, at: lit ? at : MB[k] }) })
    MX.forEach(function (x, k) { e.push(node(x, 595, 440, MV[k], k === 0 ? BLUE : k === 1 ? GREEN : RED, lit ? at : MB[k], { size: 40 })) })
    return e
  }
  S.push({
    tag: '今天学什么',
    beats: [
      { sub: '全是加？全是减？有加有减，还被隔开了？', say: '全是加？全是减？有加有减，还被隔开了？' },
      { sub: '三招：凑整先加、同尾先减、带着符号搬家！', say: '三招：凑整先加、同尾先减、带着符号搬家！' }
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 第一招：12 + 9 + 8 ---------- */
  var E3 = expr(960, 380, [12, '+', 9, '+', 8], [0, '十二'], { glow: [[1, '二和八'], null, null, null, [1, '二和八']] })
  S.push({
    tag: '第一招 | 凑整先加',
    beats: [
      { sub: '第一招：凑整先加。12 + 9 + 8，', say: '第一招：凑整先加。十二加九加八，' },
      { sub: '看个位：2 和 8 合起来是 10，是一对好朋友数！', say: '看个位：二和八，合起来是十，是一对好朋友数！' },
      { sub: '搭座小桥，先算 12 + 8 = 20，', say: '搭一座小桥，先算十二加八，等于二十，' },
      { sub: '再加 9：**29**！', say: '再加九：二十九！', pause: 1 }
    ],
    els: E3.els.concat(bridge(E3, 0, 4, 20, RED, [2, '小桥'])).concat([
      lbl(960, 600, '20 + 9 = 29', RED, [3, '再加九'], { font: 'num', size: 64 }),
      { t: 'stamp', x: 1450, y: 600, s: '29', color: RED, size: 70, rot: -6, at: [3, '二十九'] }
    ])
  })

  /* ---------- 4 第一招 · 你来试：6 + 7 + 14 ---------- */
  var E4 = expr(820, 400, [6, '+', 7, '+', 14, '='], [0, '六加七'])
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      { sub: '你来试：6 + 7 + 14，怎么巧算？想一想。', say: '你来试：六加七加十四，怎么巧算？想一想。', rate: '-6%', pause: 5 },
      { sub: '6 和 14 是好朋友：6 + 14 = 20，再加 7：**27**！', say: '六和十四是好朋友：六加十四，等于二十，再加七：二十七！', pause: 1 }
    ],
    els: E4.els.concat([
      { t: 'slot', id: 'q4', x: 1440, y: 400, size: 170, at: [0, '怎么巧算'] },
      { t: 'think', x: 960, y: 790, at: [0, '想一想', 0.5], from: 5, pulse: 'q4' }
    ]).concat(bridge(E4, 0, 4, 20, RED, [1, '等于二十'])).concat([fill('q4', [1, '二十七'], '27')])
  })

  /* ---------- 5 第二招：27 − 9 − 17 ---------- */
  var E5 = expr(960, 400, [27, '−', 9, '−', 17], [0, '二十七'], { glow: [[2, '都是七'], null, null, null, [2, '都是七']] })
  S.push({
    tag: '第二招 | 同尾先减',
    beats: [
      { sub: '27 − 9 − 17，全是减，没有好朋友数了！', say: '二十七减九减十七，全是减，没有好朋友数了！', pitch: '+5Hz' },
      { sub: '第二招：同尾先减。', say: '第二招：同尾先减。' },
      { sub: '27 和 17，个位都是 7，叫同尾数。', say: '二十七和十七，个位都是七，叫同尾数。' },
      { sub: '先算 27 − 17 = 10，减成整十，', say: '先算二十七减十七，等于十，减成整十，' },
      { sub: '再算 10 − 9 = **1**！', say: '再算十减九，等于一！', pause: 1 }
    ],
    els: E5.els.concat(bridge(E5, 0, 4, 10, GREEN, [3, '等于十'])).concat([
      lbl(960, 620, '10 − 9 = 1', RED, [4, '十减九'], { font: 'num', size: 64 }),
      { t: 'stamp', x: 1450, y: 620, s: '1', color: RED, size: 72, rot: -6, at: [4, '等于一'] }
    ])
  })

  /* ---------- 6 第二招 · 你来试：15 − 8 − 5 ---------- */
  var E6 = expr(820, 400, [15, '−', 8, '−', 5, '='], [0, '十五'])
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      { sub: '你来试：15 − 8 − 5，怎么巧算？想一想。', say: '你来试：十五减八减五，怎么巧算？想一想。', rate: '-6%', pause: 5 },
      { sub: '15 和 5 同尾：15 − 5 = 10，10 − 8 = **2**！', say: '十五和五同尾：十五减五，等于十；十减八，等于二！', pause: 1 }
    ],
    els: E6.els.concat([
      { t: 'slot', id: 'q6', x: 1440, y: 400, size: 170, at: [0, '怎么巧算'] },
      { t: 'think', x: 960, y: 790, at: [0, '想一想', 0.5], from: 5, pulse: 'q6' }
    ]).concat(bridge(E6, 0, 4, 10, GREEN, [1, '等于十'])).concat([fill('q6', [1, '等于二'], '2')])
  })

  /* ---------- 7 第三招：3 − 10 + 17 → 3 + 17 − 10 ---------- */
  var E7 = expr(960, 280, [3, '−', 10, '+', 17], [0, '三减十'], { size: 84 })
  /* 第二行：3 + 17 − 10，「+ 17」从上一行滑下来 */
  var row2 = [3, '+', 17, '−', 10]
  var E7b = expr(960, 560, row2, [3, '搬到'], { size: 84, colors: [INK, RED, RED, INK, INK] })
  E7b.els[1].move = [[3, '搬到', 0.5], E7.x[3] - E7b.x[1], 280 - 560]
  E7b.els[2].move = [[3, '搬到', 0.5], E7.x[4] - E7b.x[2], 280 - 560]
  S.push({
    tag: '第三招 | 带着符号搬家',
    beats: [
      { sub: '3 − 10 + 17，从左往右：3 − 10，不够减！', say: '三减十加十七。从左往右：三减十，不够减！', pitch: '+5Hz' },
      { sub: '第三招：带着符号搬家。', say: '第三招：带着符号搬家。' },
      { sub: '数和它前面的符号是一家，要一起搬：', say: '数和它前面的符号是一家，要一起搬：' },
      { sub: '把「+ 17」搬到 3 后面：3 + 17 − 10。', say: '把加十七，搬到三的后面：三加十七减十。' },
      { sub: '3 和 17 是好朋友：20 − 10 = **10**！', say: '三和十七是好朋友，先加成二十；二十减十，等于十！', pause: 1 }
    ],
    els: E7.els.concat([
      { t: 'band', x: (E7.x[0] + E7.x[2]) / 2, y: 280, w: E7.x[2] - E7.x[0] + 120, h: 120, at: [0, '不够减'], out: [1, 0], color: 'rgba(217,68,58,0.15)' },
      cross(E7.x[2] + 110, 200, [0, '不够减'], { out: [1, 0] }),
      { t: 'band', x: (E7.x[3] + E7.x[4]) / 2, y: 280, w: E7.x[4] - E7.x[3] + 110, h: 120, at: [2, '一家'], color: 'rgba(224,154,43,0.22)' }
    ]).concat(E7b.els.map(function (e, i) { if (i !== 1 && i !== 2) e.at = [3, '三加十七']; return e }))
      .concat(bridge(E7b, 0, 2, 20, RED, [4, '二十'])).concat([
        lbl(960, 760, '20 − 10 = 10', RED, [4, '二十减十'], { font: 'num', size: 60 })
      ])
  })

  /* ---------- 8 第三招 · 小心：19 + 5 − 9 ---------- */
  var E8 = expr(960, 360, [19, '+', 5, '−', 9], [0, '十九'], { glow: [null, null, null, [1, '减九'], [1, '减九']] })
  S.push({
    tag: '第三招 | 小心',
    beats: [
      { sub: '再看 19 + 5 − 9：19 和 9 同尾。', say: '再看十九加五减九：十九和九同尾。' },
      { sub: '搬的是「− 9」，减号要跟着走：19 − 9 + 5。', say: '搬的是减九，减号要跟着一起走：十九减九加五。' },
      { sub: '19 − 9 = 10，10 + 5 = **15**！', say: '十九减九，等于十；十加五，等于十五！', pause: 0.6 },
      { sub: '小心：只搬 9 不搬减号，就算成加 9 了。', say: '小心：只搬九，不搬减号，就算成加九了。', pause: 0.4 }
    ],
    els: E8.els.concat(bridge(E8, 0, 4, 10, GREEN, [2, '等于十'])).concat([
      lbl(960, 560, '19 − 9 + 5 = 15', RED, [2, '十加五'], { font: 'num', size: 62 }),
      lbl(960, 690, '19 + 9 + 5 ✗', ORANGE, [3, '算成'], { font: 'num', size: 52 })
    ])
  })

  /* ---------- 9 第三招 · 你来试：4 − 9 + 16 ---------- */
  var E9 = expr(820, 400, [4, '−', 9, '+', 16, '='], [0, '四减九'])
  S.push({
    tag: '第三招 | 你来试',
    beats: [
      { sub: '你来试：4 − 9 + 16，怎么巧算？想一想。', say: '你来试：四减九加十六，怎么巧算？想一想。', rate: '-6%', pause: 5 },
      { sub: '「+ 16」搬到 4 后面：4 + 16 = 20，20 − 9 = **11**！', say: '把加十六搬到四后面：四加十六，等于二十；二十减九，等于十一！', pause: 1 }
    ],
    els: E9.els.concat([
      { t: 'slot', id: 'q9', x: 1440, y: 400, size: 170, at: [0, '怎么巧算'] },
      { t: 'think', x: 960, y: 790, at: [0, '想一想', 0.5], from: 5, pulse: 'q9' }
    ]).concat(bridge(E9, 0, 4, 20, RED, [1, '等于二十'])).concat([fill('q9', [1, '十一'], '11')])
  })

  /* ---------- 10 挑战：1 + 3 + 6 + 7 + 4 + 9 ---------- */
  var E10 = expr(820, 420, [1, '+', 3, '+', 6, '+', 7, '+', 4, '+', 9, '='], [0, '一加三'], { size: 76 })
  var b1 = bridge(E10, 0, 10, 10, RED, [2, '一和九']), b2 = bridge(E10, 2, 6, 10, BLUE, [2, '三和七']), b3 = bridge(E10, 4, 8, 10, GREEN, [2, '六和四'])
  /* 三座桥高低错开 */
  lift(b1, 70)
  lift(b2, 35)
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      { sub: '挑战：1 + 3 + 6 + 7 + 4 + 9 = ？', say: '挑战：一加三加六加七加四加九，等于几？', rate: '-6%' },
      { sub: '这次用哪一招？想一想。', say: '这次，用哪一招？想一想。', pause: 5 },
      { sub: '全是加，第一招！1 和 9、3 和 7、6 和 4，三对好朋友，', say: '全是加，用第一招！一和九、三和七、六和四，三对好朋友，' },
      { sub: '三个 10：10 + 10 + 10 = **30**！', say: '三个十：十加十加十，等于三十！', pause: 1 }
    ],
    els: E10.els.concat([
      { t: 'slot', id: 'q10', x: 1610, y: 420, size: 150, at: [0, '等于几'] },
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q10' }
    ]).concat(b1).concat(b2).concat(b3).concat([
      lbl(820, 600, '10 + 10 + 10 = 30', RED, [3, '十加十'], { font: 'num', size: 56 }),
      fill('q10', [3, '三十'], '30')
    ])
  })

  /* ---------- 11 口诀 ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      { sub: '记住这句口诀：', say: '记住这句口诀：' },
      { sub: '加法凑整找朋友，减法同尾先减掉；', say: '加法凑整找朋友，减法同尾先减掉；', rate: '-15%' },
      { sub: '隔开了就带着符号搬个家，凑成整十最好算。', say: '隔开了就带着符号搬个家，凑成整十最好算。', rate: '-15%' }
    ],
    els: [
      { t: 'paper', x: 960, y: 470, w: 1600, h: 420, at: 0 },
      { t: 'chant', x: 960, y: 390, s: '加法凑整找朋友，减法同尾先减掉；', color: BLUE, size: 58, at: 1 },
      { t: 'chant', x: 960, y: 560, s: '隔开了就带着符号搬个家，凑成整十最好算。', color: RED, size: 54, at: 2 }
    ]
  })

  /* ---------- 12 结尾 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      { sub: '今天学会了三招：凑整先加、同尾先减、带着符号搬家。', say: '今天学会了三招：凑整先加、同尾先减、带着符号搬家。' },
      { sub: '想一想：1 + 2 + 3 + … + 9，一直加到 9，等于几？', say: '想一想：一加二加三，一直加到九，等于几？', rate: '-6%', pause: 1 },
      { sub: '快去练习纸上试试吧！', say: '快去练习纸上，试试吧！' }
    ],
    els: mapEls(0, true).concat(MX.map(function (x) { return { t: 'check', x: x + 250, y: 590, at: 0, sfx: false } })).concat([
      lbl(960, 760, '1 + 2 + 3 + … + 9 = ？', RED, [1, '想一想'], { font: 'num', size: 60, out: [2, 0] }),
      { t: 'tape', x: 960, y: 790, s: '去练习纸上试试吧！', size: 50, at: [2, '练习纸'] }
    ])
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    var sits = e.slice(4, 7), moves = e.slice(10, 13)
    moves.forEach(function (m, k) {
      if (k === n - 1) m.glow = [0, 0.5]
      if (k >= n) { m.dim = 0; sits[k].dim = 0 }
    })
    for (var k = 0; k < n; k++) e.push({ t: 'check', x: MX[k] + 250, y: 590, at: k === n - 1 ? [0, 0.5] : 0, sfx: k === n - 1 ? undefined : false })
    var say = ['第一招学会了！', '第二招也学会了！', '三招都学会了！来个挑战！'][n - 1]
    return { tag: '巧算加减法 | 学到哪了', beats: [{ sub: say, say: say, pitch: '+5Hz', pause: 0.3 }], els: e }
  }
  /* 0 开场 1 引入 2 地图 3 第一招 4 你来试 | 5 第二招 6 你来试 | 7 第三招 8 小心 9 你来试 | 10 挑战 11 口诀 12 结尾 */
  S.splice(10, 0, mapScene(3))
  S.splice(7, 0, mapScene(2))
  S.splice(5, 0, mapScene(1))

  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 数与计算 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 280, s: '巧算加减法', size: 130, at: 0 },
      { t: 'txt', x: 960, y: 430, s: '先凑出整十！', size: 58, color: RED, font: 'kl', at: 0 }
    ].concat((function () { var E = expr(960, 680, [7, '+', 9, '+', 13], 0); return E.els.concat(bridge(E, 0, 4, 20, RED, 0)) })()).concat([
      { t: 'txt', x: 960, y: 960, s: '凑整先加 · 同尾先减 · 带着符号搬家', size: 50, color: GREEN, font: 'kl', at: 0 }
    ])
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
