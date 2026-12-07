/* 加减混合运算 · 讲解视频分镜 v1（2026-12-07，trap：一个方法 + 两个陷阱；对照学而思 1 级第 9 讲好方法 1～3、第 19 讲好方法 1～3）
 * 开场直接进题（不提上一课、结尾不预告）。
 * 引入：13 元买 6 元面包、3 元香肠 → 13 − 6 − 3：一次只能算两个数，13 − 6 = 7，7 − 3 = 4。
 * 方法 从左往右，两两计算：7 + 4 + 8 = 11 + 8 = 19；你来试 16 − 8 − 5 = 3。
 * 陷阱一 不能先算后面的：15 − 7 + 9 = 8 + 9 = 17（先算 7 + 9 = 16，15 − 16 不够减）；你来试 14 − 5 + 2 = 11（先算后面得 7）。
 * 陷阱二 有括号先算括号：19 − (4 + 6) = 19 − 10 = 9（从左往右会得 21）；你来试 9 − (17 − 9) + 6 = 1 + 6 = 7。
 * 挑战：12 − (5 + 7) + (6 + 6) = 0 + 12 = 12。
 * 拓展：18 − 7 + 5 和 18 − (7 + 5) 哪个大？（16 和 6，讲解页 think）。全部用出题器 evaluate 核对过。 */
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

  /* 一串算式：每个记号单独一个 txt（才能一个个亮），返回 { els, x:[每个记号中心], w } */
  function expr(cx, y, tk, at, o) {
    o = o || {}
    var size = o.size || 90, adv = []
    tk.forEach(function (t) {
      var s = String(t)
      adv.push(s === '(' || s === ')' ? size * 0.42 : /\d/.test(s) ? size * 0.58 * s.length + size * 0.1 : size * 0.85)
    })
    var W = adv.reduce(function (a, b) { return a + b }, 0)
    var x = cx - W / 2, xs = [], els = []
    tk.forEach(function (t, i) {
      var c = x + adv[i] / 2
      xs.push(c)
      els.push({ t: 'txt', x: c, y: y, s: String(t), size: size, font: 'num', color: o.color || INK, at: at, out: o.out, glow: o.glow && o.glow[i], overlapOk: true })
      x += adv[i]
    })
    return { els: els, x: xs, adv: adv, size: size }
  }
  /* 在第 i～j 个记号下面画线写结果 */
  function under(E, y, i, j, val, color, at, o) {
    o = o || {}
    var x1 = E.x[i] - E.adv[i] / 2 + 6, x2 = E.x[j] + E.adv[j] / 2 - 6, yy = y + E.size * 0.55
    return [
      { t: 'seg', x1: x1, y1: yy, x2: x2, y2: yy, color: color, sw: 5, at: at, out: o.out },
      lbl((x1 + x2) / 2, yy + E.size * 0.5, String(val), color, at, { font: 'num', size: E.size * 0.6, out: o.out })
    ]
  }

  var S = []

  /* ---------- 0 开场 ---------- */
  S.push({
    tag: null,
    beats: [
      { sub: '小朋友，你好！', say: '小朋友，你好！', pitch: '+5Hz' },
      { sub: '今天，我们来学三四个数的加减：加减混合运算！', say: '今天，我们来学三四个数的加减：加减混合运算！' }
    ],
    els: [
      { t: 'txt', x: 960, y: 220, s: '奥数 · 数与计算', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 350, s: '加减混合运算', size: 120, at: [0, 0.2] }
    ].concat(expr(960, 620, [15, '−', 7, '+', 9], [1, '三四个数']).els)
  })

  /* ---------- 1 引入：13 − 6 − 3 ---------- */
  var E1 = expr(960, 420, [13, '−', 6, '−', 3], [1, '十三减六'])
  S.push({
    tag: '先想一想',
    beats: [
      { sub: '丁丁带 13 元，买 6 元面包、3 元香肠，还剩几元？', say: '丁丁带了十三元，买了六元的面包和三元的香肠，还剩几元？', rate: '-6%' },
      { sub: '列出来：13 − 6 − 3。三个数，怎么算？', say: '列出来：十三减六减三。三个数，怎么算？', rate: '-6%' },
      { sub: '一次只能算两个数：先算 13 − 6 = 7，', say: '一次只能算两个数：先算十三减六，等于七，' },
      { sub: '再算 7 − 3 = 4，还剩 **4** 元！', say: '再算七减三，等于四，还剩四元！', pause: 1 }
    ],
    els: [
      lbl(560, 220, '面包 6 元', BLUE, [0, '面包'], { size: 50 }),
      lbl(960, 220, '香肠 3 元', BLUE, [0, '香肠'], { size: 50 }),
      lbl(1360, 220, '带了 13 元', GREEN, [0, '十三元'], { size: 50 })
    ].concat(E1.els).concat(under(E1, 420, 0, 2, 7, RED, [2, '等于七'])).concat([
      lbl(960, 720, '7 − 3 = 4', RED, [3, '七减三'], { font: 'num', size: 64 }),
      { t: 'stamp', x: 1450, y: 720, s: '剩 4 元', color: RED, size: 62, rot: -6, at: [3, '四元'] }
    ])
  })

  /* ---------- 2 知识地图 ---------- */
  var MX = [400, 960, 1520]
  var MT = ['方法：从左往右，两两计算', '陷阱一：不能先算后面的', '陷阱二：有括号先算括号']
  var MA = [[0, '一个方法'], [0, '两个陷阱'], [0, '两个陷阱', 0.3]]
  function mapEls(at, lit) {
    var e = [node(960, 210, 440, '加减混合运算', INK, at, { size: 46 })]
    MX.forEach(function (x, k) { e.push({ t: 'seg', x1: 960, y1: 252, x2: x, y2: 360, color: GREY, sw: 5, at: lit ? at : MA[k] }) })
    MX.forEach(function (x, k) { e.push(node(x, 405, 520, MT[k], k ? RED : BLUE, lit ? at : MA[k], { size: 36 })) })
    return e
  }
  S.push({
    tag: '今天学什么',
    beats: [
      { sub: '今天：一个方法，再躲开两个陷阱。', say: '今天：一个方法，再躲开两个陷阱。' },
      { sub: '先学方法：从左往右，两个两个地算！', say: '先学方法：从左往右，两个两个地算！' }
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 方法：7 + 4 + 8 ---------- */
  var E3 = expr(960, 360, [7, '+', 4, '+', 8], [0, '七加四'], { glow: [[1, '前两个'], null, [1, '前两个']] })
  S.push({
    tag: '方法 | 从左往右，两两计算',
    beats: [
      { sub: '方法：从左往右，两两计算。比如 7 + 4 + 8。', say: '方法：从左往右，两两计算。比如七加四加八。' },
      { sub: '先算前两个数：7 + 4 = 11，在下面画线写上。', say: '先算前两个数：七加四，等于十一，在下面画一条线写上。' },
      { sub: '再用 11 和下一个数算：11 + 8 = **19**！', say: '再用十一和下一个数算：十一加八，等于十九！', pause: 1 },
      { sub: '有几个数，就这样一步一步往右算。', say: '有几个数，就这样一步一步往右算。', pause: 0.4 }
    ],
    els: E3.els.concat(under(E3, 360, 0, 2, 11, RED, [1, '等于十一'])).concat([
      lbl(960, 650, '11 + 8 = 19', RED, [2, '十一加八'], { font: 'num', size: 66 }),
      { t: 'stamp', x: 1450, y: 650, s: '19', color: RED, size: 70, rot: -6, at: [2, '等于十九'] }
    ])
  })

  /* ---------- 4 方法 · 你来试：16 − 8 − 5 = 3 ---------- */
  var E4 = expr(820, 360, [16, '−', 8, '−', 5, '='], [0, '十六'])
  S.push({
    tag: '方法 | 你来试',
    beats: [
      { sub: '你来试：16 − 8 − 5 = ？想一想。', say: '你来试：十六减八减五，等于几？想一想。', rate: '-6%', pause: 5 },
      { sub: '先算 16 − 8 = 8，再算 8 − 5 = **3**！', say: '先算十六减八，等于八；再算八减五，等于三！', pause: 1 }
    ],
    els: E4.els.concat([
      { t: 'slot', id: 'q4', x: 1420, y: 360, size: 170, at: [0, '等于几'] },
      { t: 'think', x: 960, y: 790, at: [0, '想一想', 0.5], from: 5, pulse: 'q4' }
    ]).concat(under(E4, 360, 0, 2, 8, RED, [1, '等于八'])).concat([fill('q4', [1, '等于三'], '3')])
  })

  /* ---------- 5 陷阱一：15 − 7 + 9 ---------- */
  var E5 = expr(960, 330, [15, '−', 7, '+', 9], [0, '十五'], { glow: [null, null, [0, '七加九'], null, [0, '七加九']] })
  S.push({
    tag: '陷阱一 | 不能先算后面的',
    beats: [
      { sub: '陷阱一：15 − 7 + 9，有人先算后面的 7 + 9 = 16，', say: '陷阱一：十五减七加九。有人先算后面的七加九，等于十六，' },
      { sub: '15 − 16？不够减！错了。', say: '十五减十六？不够减！错了。', pitch: '+5Hz' },
      { sub: '加减混在一起，也是从左往右：先算 15 − 7 = 8，', say: '加减混在一起，也是从左往右：先算十五减七，等于八，' },
      { sub: '再算 8 + 9 = **17**！', say: '再算八加九，等于十七！', pause: 1 }
    ],
    els: E5.els.concat([
      lbl(960, 520, '7 + 9 = 16，15 − 16 ？', ORANGE, [0, '等于十六'], { font: 'num', size: 54, out: [2, 0] }),
      cross(1330, 520, [1, '错了'], { out: [2, 0] })
    ]).concat(under(E5, 330, 0, 2, 8, RED, [2, '等于八'])).concat([
      lbl(960, 650, '8 + 9 = 17', RED, [3, '八加九'], { font: 'num', size: 66 }),
      { t: 'stamp', x: 1450, y: 650, s: '17', color: RED, size: 70, rot: -6, at: [3, '十七'] }
    ])
  })

  /* ---------- 6 陷阱一 · 你来试：14 − 5 + 2 = 11 ---------- */
  var E6 = expr(820, 360, [14, '−', 5, '+', 2, '='], [0, '十四'])
  S.push({
    tag: '陷阱一 | 你来试',
    beats: [
      { sub: '你来试：14 − 5 + 2 = ？想一想。', say: '你来试：十四减五加二，等于几？想一想。', rate: '-6%', pause: 5 },
      { sub: '从左往右：14 − 5 = 9，9 + 2 = **11**！', say: '从左往右：十四减五，等于九；九加二，等于十一！', pause: 0.6 },
      { sub: '先算 5 + 2，就会错成 7。', say: '要是先算五加二，就会错成七。', pause: 0.6 }
    ],
    els: E6.els.concat([
      { t: 'slot', id: 'q6', x: 1440, y: 360, size: 170, at: [0, '等于几'] },
      { t: 'think', x: 960, y: 790, at: [0, '想一想', 0.5], from: 5, pulse: 'q6' }
    ]).concat(under(E6, 360, 0, 2, 9, RED, [1, '等于九'])).concat([
      fill('q6', [1, '十一'], '11'),
      lbl(820, 640, '14 − 7 = 7 ✗', ORANGE, [2, '错成'], { font: 'num', size: 52 })
    ])
  })

  /* ---------- 7 陷阱二：19 − (4 + 6) ---------- */
  var E7 = expr(960, 330, [19, '−', '(', 4, '+', 6, ')'], [0, '十九'], { glow: [null, null, [1, '这一块'], [1, '这一块'], [1, '这一块'], [1, '这一块'], [1, '这一块']] })
  S.push({
    tag: '陷阱二 | 有括号，先算括号',
    beats: [
      { sub: '陷阱二：19 − (4 + 6)，多了一对括号。', say: '陷阱二：十九减，括号，四加六。多了一对括号。' },
      { sub: '括号在说：这一块先算！4 + 6 = 10，', say: '括号在说：这一块先算！四加六，等于十，' },
      { sub: '再算 19 − 10 = **9**！', say: '再算十九减十，等于九！', pause: 1 },
      { sub: '从左往右算成 19 − 4 + 6 = 21，就掉坑里了。', say: '要是从左往右，算成十九减四加六，等于二十一，就掉进坑里了。', pause: 0.4 }
    ],
    els: E7.els.concat(under(E7, 330, 2, 6, 10, RED, [1, '等于十'])).concat([
      lbl(960, 640, '19 − 10 = 9', RED, [2, '十九减十'], { font: 'num', size: 66 }),
      { t: 'stamp', x: 1450, y: 640, s: '9', color: RED, size: 72, rot: -6, at: [2, '等于九'] },
      lbl(960, 790, '19 − 4 + 6 = 21 ✗', ORANGE, [3, '二十一'], { font: 'num', size: 52 })
    ])
  })

  /* ---------- 8 陷阱二 · 你来试：9 − (17 − 9) + 6 = 7 ---------- */
  var E8 = expr(800, 360, [9, '−', '(', 17, '−', 9, ')', '+', 6, '='], [0, '九减'], { size: 80 })
  S.push({
    tag: '陷阱二 | 你来试',
    beats: [
      { sub: '你来试：9 − (17 − 9) + 6 = ？想一想。', say: '你来试：九减，括号，十七减九，再加六，等于几？想一想。', rate: '-6%', pause: 5 },
      { sub: '先算括号：17 − 9 = 8；', say: '先算括号：十七减九，等于八；' },
      { sub: '再从左往右：9 − 8 = 1，1 + 6 = **7**！', say: '再从左往右：九减八，等于一；一加六，等于七！', pause: 1 }
    ],
    els: E8.els.concat([
      { t: 'slot', id: 'q8', x: 1530, y: 360, size: 170, at: [0, '等于几'] },
      { t: 'think', x: 960, y: 790, at: [0, '想一想', 0.5], from: 5, pulse: 'q8' }
    ]).concat(under(E8, 360, 2, 6, 8, RED, [1, '等于八'])).concat([
      lbl(800, 640, '9 − 8 = 1，1 + 6 = 7', RED, [2, '九减八'], { font: 'num', size: 54 }),
      fill('q8', [2, '等于七'], '7')
    ])
  })

  /* ---------- 9 挑战：12 − (5 + 7) + (6 + 6) = 12 ---------- */
  var E9 = expr(820, 330, [12, '−', '(', 5, '+', 7, ')', '+', '(', 6, '+', 6, ')', '='], [0, '十二减'], { size: 72 })
  S.push({
    tag: '挑战 | 小心哪个坑？',
    beats: [
      { sub: '挑战：12 − (5 + 7) + (6 + 6) = ？', say: '挑战：十二减，括号，五加七，再加，括号，六加六，等于几？', rate: '-6%' },
      { sub: '两对括号！小心哪个坑？想一想。', say: '两对括号！小心哪个坑？想一想。', pause: 5 },
      { sub: '两个括号先算：5 + 7 = 12，6 + 6 = 12；', say: '两个括号先算：五加七，等于十二；六加六，等于十二；' },
      { sub: '再从左往右：12 − 12 = 0，0 + 12 = **12**！', say: '再从左往右：十二减十二，等于零；零加十二，等于十二！', pause: 1 }
    ],
    els: E9.els.concat([
      { t: 'slot', id: 'q9', x: 1620, y: 330, size: 160, at: [0, '等于几'] },
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q9' }
    ]).concat(under(E9, 330, 2, 6, 12, RED, [2, '五加七'])).concat(under(E9, 330, 8, 12, 12, RED, [2, '六加六'])).concat([
      lbl(820, 620, '12 − 12 = 0，0 + 12 = 12', RED, [3, '十二减十二'], { font: 'num', size: 54 }),
      fill('q9', [3, '零加十二'], '12')
    ])
  })

  /* ---------- 10 口诀 ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      { sub: '记住这句口诀：', say: '记住这句口诀：' },
      { sub: '没有括号从左往右，两个两个往下算；', say: '没有括号从左往右，两个两个往下算；', rate: '-15%' },
      { sub: '看见括号先算它，算完再往右边走。', say: '看见括号先算它，算完再往右边走。', rate: '-15%' }
    ],
    els: [
      { t: 'paper', x: 960, y: 470, w: 1500, h: 420, at: 0 },
      { t: 'chant', x: 960, y: 390, s: '没有括号从左往右，两个两个往下算；', color: BLUE, size: 58, at: 1 },
      { t: 'chant', x: 960, y: 560, s: '看见括号先算它，算完再往右边走。', color: RED, size: 58, at: 2 }
    ]
  })

  /* ---------- 11 结尾 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      { sub: '今天学会了一个方法，躲开了两个陷阱。', say: '今天学会了一个方法，躲开了两个陷阱。' },
      { sub: '想一想：18 − 7 + 5 和 18 − (7 + 5)，哪个大？', say: '想一想：十八减七加五，和十八减括号七加五，哪个大？大多少？', rate: '-6%', pause: 1 },
      { sub: '快去练习纸上试试吧！', say: '快去练习纸上，试试吧！' }
    ],
    els: mapEls(0, true).concat(MX.map(function (x) { return { t: 'check', x: x + 250, y: 400, at: 0, sfx: false } })).concat([
      lbl(960, 640, '18 − 7 + 5　和　18 − (7 + 5)', RED, [1, '想一想'], { font: 'num', size: 60, out: [2, 0] }),
      { t: 'tape', x: 960, y: 640, s: '去练习纸上试试吧！', size: 50, at: [2, '练习纸'] }
    ])
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    var nodes = e.slice(4)
    nodes.forEach(function (m, k) {
      if (k === n - 1) m.glow = [0, 0.5]
      if (k >= n) m.dim = 0
    })
    for (var k = 0; k < n; k++) e.push({ t: 'check', x: MX[k] + 250, y: 400, at: k === n - 1 ? [0, 0.5] : 0, sfx: k === n - 1 ? undefined : false })
    var say = ['方法学会了！', '陷阱一躲开了！', '两个陷阱都躲开了！来个挑战！'][n - 1]
    return { tag: '加减混合运算 | 学到哪了', beats: [{ sub: say, say: say, pitch: '+5Hz', pause: 0.3 }], els: e }
  }
  /* 0 开场 1 引入 2 地图 3 方法 4 你来试 | 5 陷阱一 6 你来试 | 7 陷阱二 8 你来试 | 9 挑战 10 口诀 11 结尾 */
  S.splice(9, 0, mapScene(3))
  S.splice(7, 0, mapScene(2))
  S.splice(5, 0, mapScene(1))

  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 数与计算 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 280, s: '加减混合运算', size: 120, at: 0 },
      { t: 'txt', x: 960, y: 430, s: '先算哪两个？', size: 58, color: RED, font: 'kl', at: 0 }
    ].concat(expr(960, 640, [19, '−', '(', 4, '+', 6, ')'], 0).els).concat([
      { t: 'txt', x: 960, y: 960, s: '从左往右，两两计算 · 有括号先算括号', size: 50, color: GREEN, font: 'kl', at: 0 }
    ])
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
