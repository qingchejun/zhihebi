/* 数列找规律（补充）· 讲解视频分镜 v1（2026-12-07，method 三招；对照学而思 1 级第 14 讲好方法 4、5）
 * 开场直接进题（不提上一课课号、结尾不预告）。
 * 引入：1、5、20、1、7、18、1、9、16、（ ）—— 挨着比、隔一个看都不行。
 * 第一招 隔两个看：1、1、1 / 5、7、9 / 20、18、16 → 第 10 个在第一串：1。你来试 2、10、3、4、9、6、6、8、9、（ ）→ 8。
 * 第二招 一个图里算（冲突：数在三角形里）：(9|4,5)(12|7,5)(15|6,9)(?|8,6) → 14。你来试 ? 在下面：(10|3,7)(13|6,7)(17|9,8)(15|?,4) → 11。
 * 第三招 同一个位置（冲突：图里加不出、减不对）：(5|2,4)(8|4,7)(11|6,10)(?|8,13) → 上面 5、8、11 → 14。你来试 (3|10,1)(5|8,4)(7|6,7)(9|?,10) → 4。
 * 挑战：(12|5,7)(20|11,9)(9|2,7)(?|6,8) → 第二招 14。
 * 拓展：(3|1,2)(6|2,4)(9|3,6)(?|4,?)（讲解页 think，两招一起用）。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'
  var BAND = ['rgba(63,127,196,0.18)', 'rgba(61,154,92,0.18)', 'rgba(224,154,43,0.25)']
  var GC = [BLUE, GREEN, ORANGE]

  function lbl(x, y, s, color, at, o) {
    o = o || {}
    return { t: 'txt', id: o.id, x: x, y: y, s: s, size: o.size || 40, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, glow2: o.glow2, overlapOk: true }
  }
  function fill(id, at, val) { return { t: 'fill', id: id, at: at, val: val } }
  function svg(x0, y0, w, h, html, at, o) {
    o = o || {}
    return { t: 'svg', x: x0 + w / 2, y: y0 + h / 2, w: w, h: h, html: html, at: at, out: o.out, glow: o.glow, anim: o.anim, dim: o.dim, overlapOk: true }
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

  /* 一排数：vals 里 null 是括号；返回元素和每个数的 x */
  function row(vals, y, at, o) {
    o = o || {}
    var n = vals.length, gap = o.gap || 150, x0 = 960 - gap * (n - 1) / 2, els = [], xs = []
    vals.forEach(function (v, i) {
      var x = x0 + i * gap
      xs.push(x)
      if (v === null) els.push({ t: 'slot', id: o.slot, x: x, y: y, size: 110, at: at })
      else els.push({ t: 'txt', x: x, y: y, s: String(v), size: o.size || 76, font: 'num', color: INK, at: at, glow: o.glows && o.glows[i], overlapOk: true })
      if (i < n - 1) els.push({ t: 'txt', x: x + gap / 2, y: y + 22, s: '、', size: 50, font: 'kl', color: GREY, at: at, overlapOk: true })
    })
    return { els: els, xs: xs }
  }
  /* 第 g 串（每隔两个）垫底色 + 编号 */
  function groupBands(R, y, g, at, o) {
    o = o || {}
    var e = []
    for (var i = g; i < R.xs.length; i += 3) {
      e.push({ t: 'band', x: R.xs[i], y: y, w: 116, h: 116, color: BAND[g], at: at, out: o.out })
      e.push(lbl(R.xs[i], y - 96, '第' + (i + 1) + '个', GC[g], at, { size: 28, out: o.out }))
    }
    return e
  }

  /* 三角形：(cx, cy) 是中心，S 宽；vals = [上, 左下, 右下]，null 是「?」 */
  function tri(cx, cy, S, vals, at, o) {
    o = o || {}
    var H = S * 0.88, x0 = cx - S / 2, y0 = cy - H / 2
    var html = '<path d="M50 4L96 84H4Z" fill="#fffaf0" stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path d="M22.4 52H77.6M50 52V84" stroke="' + INK + '" stroke-width="1.6" fill="none"/>'
    var e = [svg(x0, y0, S, H, '<svg viewBox="0 0 100 88" width="' + S + '" height="' + H + '">' + html + '</svg>', at, { out: o.out, dim: o.dim })]
    var pos = [[50, 40], [30, 74], [70, 74]]
    vals.forEach(function (v, k) {
      var x = x0 + pos[k][0] / 100 * S, y = y0 + pos[k][1] / 88 * H
      var fs = S * (k === 0 ? 0.2 : 0.18)
      if (v === null) {
        e.push({ t: 'txt', x: x, y: y, s: '?', size: fs * 1.15, font: 'num', color: RED, at: at, out: o.qout || o.out, overlapOk: true })
        if (o.ans !== undefined) e.push({ t: 'txt', x: x, y: y, s: String(o.ans), size: fs, font: 'num', color: RED, at: o.ansAt, anim: 'pop', overlapOk: true })
      } else e.push({ t: 'txt', x: x, y: y, s: String(v), size: fs, font: 'num', color: INK, at: at, out: o.out, glow: o.glows && o.glows[k], overlapOk: true })
    })
    return e
  }
  /* 一排 4 个三角形 */
  function tris(figs, cy, at, o) {
    o = o || {}
    var S = o.S || 290, gap = o.gap || 380, x0 = 960 - gap * 1.5, e = []
    figs.forEach(function (f, i) {
      var oo = { out: o.out, dim: o.dims && o.dims[i], glows: o.glows && o.glows[i] }
      if (f.indexOf(null) >= 0) { oo.ans = o.ans; oo.ansAt = o.ansAt; oo.qout = o.ansAt }
      e = e.concat(tri(x0 + i * gap, cy, S, f, Array.isArray(at) && Array.isArray(at[0]) ? at[i] : at, oo))
    })
    return e
  }
  function txc(i, o) { return 960 - ((o && o.gap) || 380) * 1.5 + i * ((o && o.gap) || 380) }

  var S = []

  /* ---------- 0 开场 ---------- */
  S.push({
    tag: null,
    beats: [
      { sub: '小朋友，你好！', say: '小朋友，你好！', pitch: '+5Hz' },
      { sub: '今天，我们来找藏得更深的数列规律！', say: '今天，我们来找藏得更深的数列规律！' }
    ],
    els: [
      { t: 'txt', x: 960, y: 220, s: '奥数 · 找规律', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 350, s: '数列找规律（补充）', size: 110, at: [0, 0.2] }
    ].concat(row([1, 5, 20, 1, 7, 18, 1, 9, 16, null], 640, [1, '藏得'], { size: 64, gap: 136, slot: 'q0' }).els)
  })

  /* ---------- 1 引入：挨着比、隔一个看都不行 ---------- */
  var R1 = row([1, 5, 20, 1, 7, 18, 1, 9, 16, null], 420, [0, 0.2], { slot: 'q1' })
  S.push({
    tag: '先想一想',
    beats: [
      { sub: '1、5、20、1、7、18、1、9、16，括号里填几？', say: '一、五、二十、一、七、十八、一、九、十六，括号里填几？', rate: '-6%' },
      { sub: '挨着比：一会儿大，一会儿小，看不出来。', say: '挨着比：一会儿大，一会儿小，看不出来。' },
      { sub: '隔一个看：1、20、7、16……也不对！', say: '隔一个看：一、二十、七、十六……也不对！', pitch: '+5Hz' },
      { sub: '咦，1 出现了好几次，还隔得一样远。', say: '咦，一出现了好几次，还隔得一样远。' }
    ],
    els: R1.els.concat([
      lbl(960, 580, '大、小、大、小……', ORANGE, [1, '一会儿'], { size: 48, out: [2, 0] }),
      lbl(960, 580, '1、20、7、16 ？', ORANGE, [2, '隔一个'], { font: 'num', size: 56, out: [3, 0] }),
      cross(1260, 580, [2, '不对'], { out: [3, 0] })
    ]).concat([0, 3, 6].map(function (i) { return { t: 'ring', x: R1.xs[i], y: 420, r: 62, color: RED, at: [3, '好几次', i * 0.08] } }))
  })

  /* ---------- 2 知识地图 ---------- */
  var MX = [400, 960, 1520]
  var SIT = ['一排数，隔一个也不行', '数在图形里', '图里算不出来']
  var MV = ['① 隔两个看', '② 一个图里算', '③ 同一个位置连起来']
  var MA = [[0, '一排数'], [0, '图形里'], [0, '算不出']]
  var MB = [[1, '隔两个'], [1, '图里算'], [1, '同一个位置']]
  function mapEls(at, lit) {
    var e = [node(960, 210, 520, '数列找规律（补充）', INK, at, { size: 44 })]
    MX.forEach(function (x, k) { e.push({ t: 'seg', x1: 960, y1: 252, x2: x, y2: 360, color: GREY, sw: 5, at: lit ? at : MA[k] }) })
    MX.forEach(function (x, k) { e.push(node(x, 405, 500, SIT[k], GC[k], lit ? at : MA[k], { size: 36 })) })
    MX.forEach(function (x, k) { e.push({ t: 'varrow', x: x, y1: 452, y2: 540, color: GREY, at: lit ? at : MB[k] }) })
    MX.forEach(function (x, k) { e.push(node(x, 595, 500, MV[k], GC[k], lit ? at : MB[k], { size: 38 })) })
    return e
  }
  S.push({
    tag: '今天学什么',
    beats: [
      { sub: '一排数隔一个也不行？数在图形里？图里又算不出来？', say: '一排数，隔一个看也不行？数藏在图形里？图里又算不出来？' },
      { sub: '三招：隔两个看、一个图里算、同一个位置连起来！', say: '三招：隔两个看、一个图里算一算、同一个位置连起来看！' }
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 第一招：隔两个看 ---------- */
  var R3 = row([1, 5, 20, 1, 7, 18, 1, 9, 16, null], 400, 0, { slot: 'q3' })
  S.push({
    tag: '第一招 | 隔两个看',
    beats: [
      { sub: '第一招：隔两个看。三个三个分开，变成三串。', say: '第一招：隔两个看。三个三个分开，变成三串。' },
      { sub: '第 1、4、7 个：1、1、1，一直是 1。', say: '第一、四、七个：一、一、一，一直是一。' },
      { sub: '第 2、5、8 个：5、7、9，每次加 2。', say: '第二、五、八个：五、七、九，每次加二。' },
      { sub: '第 3、6、9 个：20、18、16，每次减 2。', say: '第三、六、九个：二十、十八、十六，每次减二。' },
      { sub: '括号是第 10 个，在第一串：填 **1**！', say: '括号是第十个，排在第一串里：填一！', pause: 1 }
    ],
    els: R3.els.concat(groupBands(R3, 400, 0, [1, '第一'])).concat(groupBands(R3, 400, 1, [2, '第二'])).concat(groupBands(R3, 400, 2, [3, '第三'])).concat([
      lbl(960, 600, '1、1、1 → 1', BLUE, [1, '一直'], { font: 'num', size: 52 }),
      lbl(960, 680, '5、7、9 → +2', GREEN, [2, '加二'], { font: 'num', size: 52 }),
      lbl(960, 760, '20、18、16 → −2', ORANGE, [3, '减二'], { font: 'num', size: 52 }),
      { t: 'band', x: R3.xs[9], y: 400, w: 116, h: 116, color: BAND[0], at: [4, '第十'] },
      fill('q3', [4, '填一'], '1'),
      { t: 'stamp', x: 1560, y: 640, s: '1', color: RED, size: 72, rot: -6, at: [4, '填一'] }
    ])
  })

  /* ---------- 4 第一招 · 你来试 ---------- */
  var R4 = row([2, 10, 3, 4, 9, 6, 6, 8, 9, null], 400, [0, 0.2], { slot: 'q4' })
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      { sub: '你来试：2、10、3、4、9、6、6、8、9，括号里填几？', say: '你来试：二、十、三、四、九、六、六、八、九，括号里填几？想一想。', rate: '-6%', pause: 5 },
      { sub: '隔两个看：2、4、6，每次加 2；括号在这一串：**8**！', say: '隔两个看：第一串二、四、六，每次加二；括号就在这一串：八！', pause: 1 }
    ],
    els: R4.els.concat([
      { t: 'think', x: 960, y: 790, at: [0, '想一想', 0.5], from: 5, pulse: 'q4' }
    ]).concat(groupBands(R4, 400, 0, [1, '第一串'])).concat([
      { t: 'band', x: R4.xs[9], y: 400, w: 116, h: 116, color: BAND[0], at: [1, '这一串'] },
      fill('q4', [1, '八'], '8'),
      lbl(960, 600, '2、4、6、8 ✓', BLUE, [1, '八'], { font: 'num', size: 54 })
    ])
  })

  /* ---------- 5 第二招：一个图里算 ---------- */
  var F5 = [[9, 4, 5], [12, 7, 5], [15, 6, 9], [null, 8, 6]]
  S.push({
    tag: '第二招 | 一个图里算',
    beats: [
      { sub: '这回，数不排成一排，藏在三角形里！', say: '这回，数不排成一排了，藏在三角形里！', pitch: '+5Hz' },
      { sub: '第二招：一个图里算一算，先看一个三角形里面。', say: '第二招：一个图里算一算。先看一个三角形里面。' },
      { sub: '第一个：下面 4 + 5 = 9，正好是上面的数！', say: '第一个：下面四加五，等于九，正好是上面的数！' },
      { sub: '再验一个：7 + 5 = 12，也对！上面 = 下面两个数的和。', say: '再验一个：七加五，等于十二，也对！上面的数，是下面两个数的和。' },
      { sub: '问号：8 + 6 = **14**！', say: '问号：八加六，等于十四！', pause: 1 }
    ],
    els: tris(F5, 420, [0, '三角形'], {
      glows: [[[2, '九'], [2, '四加五'], [2, '四加五']], [[3, '十二'], [3, '七加五'], [3, '七加五']], null, [null, [4, '八加六'], [4, '八加六']]],
      ans: 14, ansAt: [4, '十四']
    }).concat([
      lbl(txc(0), 650, '4 + 5 = 9', RED, [2, '等于九'], { font: 'num', size: 46 }),
      lbl(txc(1), 650, '7 + 5 = 12', RED, [3, '等于十二'], { font: 'num', size: 46 }),
      lbl(txc(3), 650, '8 + 6 = 14', RED, [4, '十四'], { font: 'num', size: 46 }),
      { t: 'stamp', x: 1640, y: 760, s: '14', color: RED, size: 64, rot: -6, at: [4, '十四'] }
    ])
  })

  /* ---------- 6 第二招 · 你来试（? 在下面） ---------- */
  var F6 = [[10, 3, 7], [13, 6, 7], [17, 9, 8], [15, null, 4]]
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      { sub: '你来试：问号跑到下面了，填几？', say: '你来试：这次问号跑到下面了，填几？想一想。', rate: '-6%', pause: 5 },
      { sub: '上面是和：15 − 4 = **11**。验一验：11 + 4 = 15 ✓', say: '上面是两个数的和，知道和、知道一个，用减法：十五减四，等于十一！', pause: 1 }
    ],
    els: tris(F6, 400, [0, 0.2], { ans: 11, ansAt: [1, '等于十一'] }).concat([
      { t: 'slot', id: 'q6', x: 1700, y: 210, size: 110, at: [0, '填几'] },
      { t: 'think', x: 960, y: 790, at: [0, '想一想', 0.5], from: 5, pulse: 'q6' },
      lbl(txc(3), 630, '15 − 4 = 11', RED, [1, '十五减四'], { font: 'num', size: 46 }),
      fill('q6', [1, '等于十一'], '11')
    ])
  })

  /* ---------- 7 第三招：同一个位置连起来看 ---------- */
  var F7 = [[5, 2, 4], [8, 4, 7], [11, 6, 10], [null, 8, 13]]
  S.push({
    tag: '第三招 | 同一个位置',
    beats: [
      { sub: '第一个：2 + 4 = 6，不是 5；4 − 2 = 2，也不是。', say: '再看这道：第一个，二加四等于六，不是五；四减二等于二，也不是。' },
      { sub: '一个图里算不出来了！', say: '一个图里，算不出来了！', pitch: '+5Hz' },
      { sub: '第三招：把每个图同一个位置的数，连起来看。', say: '第三招：把每个图同一个位置的数，连起来看。' },
      { sub: '上面：5、8、11，每次加 3。', say: '上面的数：五、八、十一，每次加三。' },
      { sub: '问号：11 + 3 = **14**！', say: '问号：十一加三，等于十四！', pause: 1 }
    ],
    els: tris(F7, 400, 0, {
      glows: [[[3, '五、八'], [0, '二加四'], [0, '二加四']], [[3, '五、八'], null, null], [[3, '十一'], null, null], null],
      ans: 14, ansAt: [4, '十四']
    }).concat([
      cross(txc(0) + 150, 260, [1, '算不出'], { out: [2, 0] }),
      { t: 'seg', x1: txc(0), y1: 236, x2: txc(3), y2: 236, color: ORANGE, sw: 8, at: [3, '上面'] },
      lbl(960, 640, '5、8、11、14 → 每次 +3', ORANGE, [3, '加三'], { font: 'num', size: 52 }),
      { t: 'stamp', x: 1640, y: 760, s: '14', color: RED, size: 64, rot: -6, at: [4, '十四'] }
    ])
  })

  /* ---------- 8 第三招 · 你来试 ---------- */
  var F8 = [[3, 10, 1], [5, 8, 4], [7, 6, 7], [9, null, 10]]
  S.push({
    tag: '第三招 | 你来试',
    beats: [
      { sub: '你来试：问号填几？先在一个图里试试。', say: '你来试：问号填几？先在一个图里试试。想一想。', rate: '-6%', pause: 5 },
      { sub: '图里算不出；左下连起来：10、8、6，每次减 2：**4**！', say: '一个图里算不出来；把左下连起来：十、八、六，每次减二，问号是四！', pause: 1 }
    ],
    els: tris(F8, 400, [0, 0.2], { ans: 4, ansAt: [1, '是四'], glows: [[null, [1, '十、八'], null], [null, [1, '十、八'], null], [null, [1, '六'], null], null] }).concat([
      { t: 'slot', id: 'q8', x: 1700, y: 210, size: 110, at: [0, '填几'] },
      { t: 'think', x: 960, y: 790, at: [0, '想一想', 0.5], from: 5, pulse: 'q8' },
      { t: 'seg', x1: txc(0) - 60, y1: 566, x2: txc(3) - 60, y2: 566, color: BLUE, sw: 8, at: [1, '左下'] },
      lbl(960, 640, '10、8、6、4 → 每次 −2', BLUE, [1, '减二'], { font: 'num', size: 52 }),
      fill('q8', [1, '是四'], '4')
    ])
  })

  /* ---------- 9 挑战 ---------- */
  var F9 = [[12, 5, 7], [20, 11, 9], [9, 2, 7], [null, 6, 8]]
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      { sub: '挑战：问号填几？', say: '挑战：问号填几？', rate: '-6%' },
      { sub: '这次用哪一招？想一想。', say: '这次，用哪一招？想一想。', pause: 5 },
      { sub: '上面 12、20、9，连起来没规律；', say: '上面十二、二十、九，连起来没有规律；' },
      { sub: '一个图里算：5 + 7 = 12，11 + 9 = 20，第二招！', say: '一个图里算：五加七等于十二，十一加九等于二十，用第二招！' },
      { sub: '6 + 8 = **14**！', say: '六加八，等于十四！', pause: 1 }
    ],
    els: tris(F9, 400, 0, { ans: 14, ansAt: [4, '十四'], glows: [[[3, '十二'], [3, '五加七'], [3, '五加七']], [[3, '二十'], [3, '十一加九'], [3, '十一加九']], null, null] }).concat([
      { t: 'slot', id: 'q9', x: 1700, y: 210, size: 110, at: [0, '填几'] },
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q9' },
      cross(960, 640, [2, '没有规律'], { out: [3, 0] }),
      lbl(960, 640, '上面 = 下面两个数的和', RED, [3, '第二招'], { size: 50 }),
      fill('q9', [4, '十四'], '14')
    ])
  })

  /* ---------- 10 口诀 ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      { sub: '记住这句口诀：', say: '记住这句口诀：' },
      { sub: '隔一个不行隔两个；', say: '隔一个不行，隔两个；', rate: '-15%' },
      { sub: '图里先算加和减，算不出来连位置。', say: '图里先算加和减，算不出来连位置。', rate: '-15%' }
    ],
    els: [
      { t: 'paper', x: 960, y: 470, w: 1500, h: 420, at: 0 },
      { t: 'chant', x: 960, y: 390, s: '隔一个不行隔两个；', color: BLUE, size: 60, at: 1 },
      { t: 'chant', x: 960, y: 560, s: '图里先算加和减，算不出来连位置。', color: RED, size: 56, at: 2 }
    ]
  })

  /* ---------- 11 结尾 + 拓展 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      { sub: '三招：隔两个看、一个图里算、同一个位置连起来。', say: '今天学会了三招：隔两个看、一个图里算一算、同一个位置连起来看。' },
      { sub: '想一想：最后一个三角形，两个问号各填几？', say: '想一想：最后一个三角形，两个问号各填几？', rate: '-6%', pause: 1 },
      { sub: '快去练习纸上试试吧！', say: '快去练习纸上，试试吧！' }
    ],
    els: tris([[3, 1, 2], [6, 2, 4], [9, 3, 6], [null, 4, null]], 330, [1, '想一想'], { S: 230, gap: 300, out: [2, 0] }).concat([
      { t: 'tape', x: 960, y: 700, s: '去练习纸上试试吧！', size: 54, at: [2, '练习纸'] }
    ]).concat(mapEls(0, true).map(function (e) { e.out = [1, 0]; return e }))
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    var sits = e.slice(4, 7), moves = e.slice(10, 13)
    moves.forEach(function (m, k) {
      if (k === n - 1) m.glow = [0, 0.5]
      if (k >= n) { m.dim = 0; sits[k].dim = 0 }
    })
    for (var k = 0; k < n; k++) e.push({ t: 'check', x: MX[k] + 285, y: 590, at: k === n - 1 ? [0, 0.5] : 0, sfx: k === n - 1 ? undefined : false })
    var say = ['第一招学会了！', '第二招也学会了！', '三招都学会了！来个挑战！'][n - 1]
    return { tag: '数列找规律（补充） | 学到哪了', beats: [{ sub: say, say: say, pitch: '+5Hz', pause: 0.3 }], els: e }
  }
  /* 0 开场 1 引入 2 地图 3 第一招 4 你来试 | 5 第二招 6 你来试 | 7 第三招 8 你来试 | 9 挑战 10 口诀 11 结尾 */
  S.splice(9, 0, mapScene(3))
  S.splice(7, 0, mapScene(2))
  S.splice(5, 0, mapScene(1))

  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 找规律 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 280, s: '数列找规律（补充）', size: 110, at: 0 },
      { t: 'txt', x: 960, y: 430, s: '隔两个看，图里找规律', size: 58, color: RED, font: 'kl', at: 0 }
    ].concat(tris([[9, 4, 5], [12, 7, 5], [15, 6, 9], [null, 8, 6]], 680, 0, { S: 240, gap: 330 })).concat([
      { t: 'txt', x: 960, y: 960, s: '隔两个看 · 一个图里算 · 同一个位置连起来', size: 46, color: GREEN, font: 'kl', at: 0 }
    ])
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
