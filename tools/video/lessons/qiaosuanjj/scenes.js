/* 巧算加减法（进阶）· 讲解视频分镜 v1（2026-12-08，method 四招；对照学而思大白本一年级第 1 讲 加减巧算，招式从例题篇视频板书总结）
 * 开场直接进题；引入一句带过「巧算加减法」那一课。
 * 引入：345 + 779 + 655 → 345 + 655 = 1000，+ 779 = 1779。
 * 第一招 凑整百整千：3514 − 795 − 205 = 3514 − (795 + 205) = 2514；你来试 1137 + 569 − 237 → 1137 − 237 = 900，+ 569 = 1469。
 * 第二招 看成整数再找补（冲突：没有能凑整的一对）：998 + 97 + 9 + 996 → 2110 − 10 = 2100；小心 1000 − 463 = 999 − 463 + 1 = 537；
 *   你来试 2345 − 998 = 2345 − 1000 + 2 = 1347。
 * 第三招 去括号（冲突：同尾数被括号关住）：738 − (238 − 59) = 738 − 238 + 59 = 559；小心忘了变号 441；你来试 1469 − (669 + 35) = 765。
 * 第四招 分组配对（冲突：一百个数）：100 − 99 + … + 2 − 1 = 50；首尾配对 1 + 4 + … + 25 = 117；金字塔 1 + … + 5 + … + 1 = 25；
 *   你来试 20 − 19 + … + 2 − 1 = 10。
 * 挑战：8257 + 438 + 742 + 5944 + 6561 + 54 → 8999 + 6999 + 5998 → 22000 − 4 = 21996（大白本第 10 题，第一招配对 + 第二招找补）。
 * 拓展：100 + 99 − 98 − 97 + … + 4 + 3 − 2 − 1 = ？（100，讲解页 think）。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420', PURPLE = '#8a5cc4'

  /* 数读成中文（配音用） */
  function cn(n) {
    var D = '零一二三四五六七八九'
    if (n < 10) return D[n]
    if (n < 20) return '十' + (n % 10 ? D[n % 10] : '')
    function under10k(x, lead) {
      var u = ['千', '百', '十', ''], v = [1000, 100, 10, 1], s = '', zero = false, started = false
      for (var i = 0; i < 4; i++) {
        var d = Math.floor(x / v[i]) % 10
        if (d) {
          if (zero && started) s += '零'
          s += (d === 2 && i === 0 && !started && lead ? '两' : D[d]) + u[i]
          zero = false; started = true
        } else if (started) zero = true
      }
      return s
    }
    if (n < 10000) return under10k(n, true)
    var w = Math.floor(n / 10000), r = n % 10000
    return (w === 2 ? '两' : under10k(w, true)) + '万' + (r ? (r < 1000 ? '零' : '') + under10k(r, false) : '')
  }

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
      adv.push(/\d/.test(s) ? size * 0.58 * s.length + size * 0.1 : /[()]/.test(s) ? size * 0.45 : size * 0.85)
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
  /* 第 i、j 个记号上面搭小桥，桥上写字 */
  function bridge(E, i, j, val, color, at, o) {
    o = o || {}
    var x1 = E.x[i], x2 = E.x[j], yb = E.y - E.size * 0.55, yt = yb - 40
    if (i === j) { x1 -= 30; x2 += 30 }
    return [
      { t: 'seg', x1: x1, y1: yb, x2: x1, y2: yt, color: color, sw: 5, at: at, out: o.out },
      { t: 'seg', x1: x1, y1: yt, x2: x2, y2: yt, color: color, sw: 5, at: at, out: o.out },
      { t: 'seg', x1: x2, y1: yt, x2: x2, y2: yb, color: color, sw: 5, at: at, out: o.out },
      lbl((x1 + x2) / 2, yt - 30, String(val), color, at, { font: o.font || 'num', size: o.size || E.size * 0.55, out: o.out })
    ]
  }
  function lift(b, d) {
    b.forEach(function (e) {
      if (e.t !== 'seg') { e.y -= d; return }
      if (e.y1 === e.y2) { e.y1 -= d; e.y2 -= d } else if (e.y1 < e.y2) e.y1 -= d; else e.y2 -= d
    })
    return b
  }
  /* 两个记号下面垫一条彩色底（一组） */
  function under(E, i, j, color, at, o) {
    o = o || {}
    var x1 = E.x[i] - E.adv[i] / 2, x2 = E.x[j] + E.adv[j] / 2
    return { t: 'band', x: (x1 + x2) / 2, y: E.y, w: x2 - x1 + 10, h: E.size * 1.15, at: at, out: o.out, color: color }
  }
  function think(id, at) { return { t: 'think', x: 960, y: 790, at: at, from: 5, pulse: id } }

  var S = []

  /* ---------- 0 开场 ---------- */
  S.push({
    tag: null,
    beats: [
      { sub: '小朋友，你好！', say: '小朋友，你好！', pitch: '+5Hz' },
      { sub: '今天学巧算的进阶：数更大，算式更长！', say: '今天学巧算的进阶：数更大，算式更长！', tts: '今天学巧算的进阶：树更大，算式更常！' }
    ],
    els: [
      { t: 'txt', x: 960, y: 220, s: '奥数 · 数与计算 · 进阶', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 350, s: '巧算加减法（进阶）', size: 110, at: [0, 0.2] }
    ].concat(expr(960, 640, [3514, '−', 795, '−', 205], [1, '更大']).els)
  })

  /* ---------- 1 引入：345 + 779 + 655 ---------- */
  var E1 = expr(960, 400, [345, '+', 779, '+', 655], [0, cn(345)], { glow: [[2, '四十五'], null, null, null, [2, '五十五']] })
  S.push({
    tag: '先想一想',
    beats: [
      { sub: '345 + 779 + 655，从左往右算，好难！', say: '三百四十五加七百七十九加六百五十五。从左往右算，好难！' },
      { sub: '还记得吗？巧算，先凑整！', say: '还记得吗？巧算，先凑整！' },
      { sub: '看后两位：45 + 55 = 100，', say: '看后两位：四十五加五十五，等于一百，' },
      { sub: '345 + 655 正好是 1000！', say: '三百四十五加六百五十五，正好是一千！', pitch: '+5Hz' },
      { sub: '再加 779：**1779**！', say: '再加七百七十九：一千七百七十九！', pause: 1 }
    ],
    els: E1.els.concat([
      { t: 'mess', x: 1400, y: 560, at: [0, '好难'], out: [1, 0] }
    ]).concat(bridge(E1, 0, 4, 1000, RED, [3, '正好是一千'])).concat([
      lbl(960, 600, '1000 + 779 = 1779', RED, [4, '再加'], { font: 'num', size: 64 }),
      { t: 'stamp', x: 1500, y: 600, s: '1779', color: RED, size: 64, rot: -6, at: [4, '一千七百七十九'] }
    ])
  })

  /* ---------- 2 知识地图：四招 ---------- */
  var MX = [270, 730, 1190, 1650]
  var SIT = ['能凑整', '差一点', '有括号', '长长一串']
  var MV = ['① 凑整百整千', '② 看成整数找补', '③ 去括号', '④ 分组配对']
  var MC = [BLUE, GREEN, RED, PURPLE]
  var MA = [[0, '凑整'], [0, '一点'], [0, '括号'], [0, '一串']]
  var MB = [[1, '凑整百'], [1, '找补'], [1, '去括号'], [1, '分组']]
  function mapEls(at, lit) {
    var e = [node(960, 200, 460, '巧算加减法（进阶）', INK, at, { size: 42 })]
    MX.forEach(function (x, k) { e.push({ t: 'seg', x1: 960, y1: 240, x2: x, y2: 360, color: GREY, sw: 5, at: lit ? at : MA[k] }) })
    MX.forEach(function (x, k) { e.push(node(x, 405, 400, SIT[k], MC[k], lit ? at : MA[k], { size: 38 })) })
    MX.forEach(function (x, k) { e.push({ t: 'varrow', x: x, y1: 452, y2: 540, color: GREY, at: lit ? at : MB[k] }) })
    MX.forEach(function (x, k) { e.push(node(x, 595, 420, MV[k], MC[k], lit ? at : MB[k], { size: 36 })) })
    return e
  }
  S.push({
    tag: '今天学什么',
    beats: [
      { sub: '能凑整？差一点？有括号？还是长长一串？', say: '能凑整？差一点？有括号？还是长长一串？', tts: '能凑整？岔一点？有括号？还是常常一串？' },
      { sub: '今天四招：凑整百、找补、去括号、分组配对！', say: '今天四招：凑整百整千、看成整数再找补、去括号、分组配对！', tts: '今天四招：凑整百整千、看成整树再找补、去括号、分组配对！' }
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 第一招：3514 − 795 − 205 ---------- */
  var E3 = expr(960, 360, [3514, '−', 795, '−', 205], [0, cn(3514)], { glow: [null, null, [2, cn(795)], null, [2, cn(205)]] })
  S.push({
    tag: '第一招 | 凑整百整千',
    beats: [
      { sub: '第一招：凑整百整千。3514 − 795 − 205，', say: '第一招：凑整百整千。三千五百一十四，减七百九十五，减二百零五，' },
      { sub: '连着减两个数，就是一共减去它们的和。', say: '连着减两个数，就是一共减去它们的和。', tts: '连着减两个树，就是一共减去它们的和。' },
      { sub: '795 + 205 = 1000，凑成整千！', say: '七百九十五加二百零五，等于一千，凑成整千！' },
      { sub: '3514 − 1000 = **2514**！', say: '三千五百一十四减一千：两千五百一十四！', pause: 1 }
    ],
    els: E3.els.concat(bridge(E3, 2, 4, '一共减 1000', GREEN, [2, '等于一千'], { font: 'kl', size: 46 })).concat([
      lbl(960, 540, '3514 − (795 + 205)', BLUE, [1, '一共减去'], { font: 'num', size: 62 }),
      lbl(960, 670, '3514 − 1000 = 2514', RED, [3, '减一千'], { font: 'num', size: 64 }),
      { t: 'stamp', x: 1530, y: 670, s: '2514', color: RED, size: 62, rot: -6, at: [3, '两千五百一十四'] }
    ])
  })

  /* ---------- 4 第一招 · 你来试：1137 + 569 − 237 ---------- */
  var E4 = expr(800, 400, [1137, '+', 569, '−', 237, '='], [0, cn(1137)], { glow: [[1, '后面一样'], null, null, null, [1, '后面一样']] })
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      { sub: '你来试：1137 + 569 − 237，想一想。', say: '你来试：一千一百三十七，加五百六十九，减二百三十七。想一想。', rate: '-6%', pause: 5 },
      { sub: '1137 和 237，后面一样，是同尾数，', say: '一千一百三十七和二百三十七，后面一样，是同尾数，', tts: '一千一百三十七和二百三十七，后面一样，是同尾树，' },
      { sub: '带着减号搬过来：1137 − 237 = 900，', say: '带着减号搬过来：一千一百三十七减二百三十七，等于九百，' },
      { sub: '900 + 569 = **1469**！', say: '九百加五百六十九：一千四百六十九！', pause: 1 }
    ],
    els: E4.els.concat([
      { t: 'slot', id: 'q4', x: 1500, y: 400, size: 170, at: [0, '想一想'] },
      think('q4', [0, '想一想', 0.5])
    ]).concat(bridge(E4, 0, 4, 900, GREEN, [2, '等于九百'])).concat([
      lbl(800, 580, '900 + 569 = 1469', RED, [3, '九百加'], { font: 'num', size: 60 }),
      fill('q4', [3, '一千四百六十九'], '1469')
    ])
  })

  /* ---------- 5 第二招：998 + 97 + 9 + 996 ---------- */
  var E5 = expr(960, 340, [998, '+', 97, '+', 9, '+', 996], [0, cn(998)], { size: 96 })
  var BASE = [[0, '1000', '多 2'], [2, '100', '多 3'], [4, '10', '多 1'], [6, '1000', '多 4']]
  var said5 = ['一千', '一百', '十', '一千#2']
  S.push({
    tag: '第二招 | 看成整数再找补',
    beats: [
      { sub: '998 + 97 + 9 + 996，', say: '九百九十八，加九十七，加九，加九百九十六。' },
      { sub: '找不到能凑整的一对了！', say: '找不到能凑整的一对了！', pitch: '+8Hz' },
      { sub: '第二招：看成整数再找补。', say: '第二招：看成整数再找补。', tts: '第二招：看成整树再找补。' },
      { sub: '每个数都差一点：看成 1000、100、10、1000，', say: '每个数都差一点，就看成一千、一百、十、一千，', tts: '每个树都岔一点，就看成一千、一百、十、一千，' },
      { sub: '1000 + 100 + 10 + 1000 = 2110。', say: '加起来，是两千一百一十。' },
      { sub: '可是多加了：2 + 3 + 1 + 4 = 10，', say: '可是，多加了：二加三加一加四，一共十，' },
      { sub: '要减回来：2110 − 10 = **2100**！', say: '要减回来：两千一百一十减十，等于两千一百！', pause: 1 }
    ],
    els: E5.els.concat([
      cross(1560, 250, [1, '找不到'], { out: [2, 0] })
    ]).concat(BASE.map(function (b, k) {
      return lbl(E5.x[b[0]], 210, b[1], BLUE, [3, said5[k]], { font: 'num', size: 54 })
    })).concat(BASE.map(function (b, k) {
      return lbl(E5.x[b[0]], 450, b[2], ORANGE, [5, ['二', '三', '加一', '加四'][k]], { size: 42 })
    })).concat([
      lbl(960, 590, '1000 + 100 + 10 + 1000 = 2110', BLUE, [4, '加起来'], { font: 'num', size: 56 }),
      lbl(960, 700, '2110 − 10 = 2100', RED, [6, '要减回来'], { font: 'num', size: 62 }),
      { t: 'stamp', x: 1500, y: 700, s: '2100', color: RED, size: 60, rot: -6, at: [6, '等于两千一百'] }
    ])
  })

  /* ---------- 6 第二招 · 小心：1000 − 463 ---------- */
  var E6 = expr(960, 330, [1000, '−', 463], [0, '一千减'], { size: 96 })
  S.push({
    tag: '第二招 | 小心',
    beats: [
      { sub: '1000 − 463，每一位都要借位，容易错！', say: '一千减四百六十三，每一位都要借位，容易错！' },
      { sub: '把 1000 看成 999 + 1：', say: '把一千，看成九百九十九加一：' },
      { sub: '999 − 463 = 536，每一位都够减！', say: '九百九十九减四百六十三，等于五百三十六，每一位都够减！' },
      { sub: '再把 1 加上：536 + 1 = **537**！', say: '再把那个一加上：五百三十六加一，等于五百三十七！', pause: 1 }
    ],
    els: E6.els.concat([
      { t: 'mess', x: 1350, y: 330, at: [0, '容易错'], out: [1, 0] },
      lbl(E6.x[0], 450, '999 + 1', BLUE, [1, '九百九十九加一'], { font: 'num', size: 54 }),
      lbl(960, 580, '999 − 463 = 536', GREEN, [2, '等于五百三十六'], { font: 'num', size: 62 }),
      lbl(960, 700, '536 + 1 = 537', RED, [3, '五百三十六加一'], { font: 'num', size: 62 }),
      { t: 'stamp', x: 1420, y: 700, s: '537', color: RED, size: 62, rot: -6, at: [3, '五百三十七'] }
    ])
  })

  /* ---------- 7 第二招 · 你来试：2345 − 998 ---------- */
  var E7 = expr(800, 400, [2345, '−', 998, '='], [0, '你来试'])
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      { sub: '你来试：2345 − 998，想一想。', say: '你来试：两千三百四十五减九百九十八。想一想。', rate: '-6%', pause: 5 },
      { sub: '减 998 看成减 1000，多减了 2，', say: '减九百九十八，看成减一千，多减了二，' },
      { sub: '减法反过来：多减了，要加回来！', say: '减法反过来：多减了，要加回来！', pitch: '+5Hz' },
      { sub: '2345 − 1000 + 2 = **1347**！', say: '两千三百四十五减一千，再加二：一千三百四十七！', pause: 1 }
    ],
    els: E7.els.concat([
      { t: 'slot', id: 'q7', x: 1440, y: 400, size: 170, at: [0, '想一想'] },
      think('q7', [0, '想一想', 0.5]),
      lbl(E7.x[2], 270, '1000', BLUE, [1, '看成减一千'], { font: 'num', size: 54 }),
      lbl(E7.x[2], 520, '多减 2', ORANGE, [1, '多减了二'], { size: 44 }),
      lbl(800, 640, '2345 − 1000 + 2 = 1347', RED, [3, '再加二'], { font: 'num', size: 58 }),
      fill('q7', [3, '一千三百四十七'], '1347')
    ])
  })

  /* ---------- 8 第三招：738 − (238 − 59) ---------- */
  var E8 = expr(960, 290, [738, '−', '(', 238, '−', 59, ')'], [0, cn(738)], { size: 90, glow: [[0, '同尾'], null, null, [0, '同尾'], null, null, null] })
  var E8b = expr(960, 540, [738, '−', 238, '+', 59], [4, cn(738) + '减'], { size: 90, colors: [INK, INK, INK, RED, INK] })
  S.push({
    tag: '第三招 | 去括号',
    beats: [
      { sub: '738 − (238 − 59)：738 和 238 同尾，', say: '七百三十八，减，括号里二百三十八减五十九。七百三十八和二百三十八同尾，' },
      { sub: '可是 238 被括号关住了！', say: '可是，二百三十八被括号关住了！', pitch: '+8Hz' },
      { sub: '第三招：去括号。', say: '第三招：去括号。' },
      { sub: '括号前面是减号：去掉括号，里面的减变加！', say: '括号前面是减号：去掉括号，里面的减，要变成加！' },
      { sub: '738 − 238 + 59，', say: '七百三十八减二百三十八加五十九，' },
      { sub: '738 − 238 = 500，500 + 59 = **559**！', say: '七百三十八减二百三十八，等于五百；五百加五十九，等于五百五十九！', pause: 1 }
    ],
    els: E8.els.concat([
      { t: 'band', x: (E8.x[2] + E8.x[6]) / 2, y: 290, w: E8.x[6] - E8.x[2] + 60, h: 120, at: [1, '括号'], color: 'rgba(217,68,58,0.15)' },
      lbl(E8.x[4], 180, '− 变 +', RED, [3, '变成加'], { size: 46 })
    ]).concat(E8b.els).concat(bridge(E8b, 0, 2, 500, GREEN, [5, '等于五百'])).concat([
      lbl(960, 710, '500 + 59 = 559', RED, [5, '五百加'], { font: 'num', size: 62 }),
      { t: 'stamp', x: 1450, y: 710, s: '559', color: RED, size: 62, rot: -6, at: [5, '五百五十九'] }
    ])
  })

  /* ---------- 9 第三招 · 小心 ---------- */
  S.push({
    tag: '第三招 | 小心',
    beats: [
      { sub: '小心：忘了变号，就算成 500 − 59 了，错！', say: '小心：忘了变号，就算成五百减五十九了，错！' },
      { sub: '括号前是加号，去掉括号照抄，不用变。', say: '括号前面是加号，去掉括号，照抄就行，不用变。' }
    ],
    els: [
      lbl(960, 300, '738 − (238 − 59)', INK, 0, { font: 'num', size: 80 }),
      lbl(960, 450, '738 − 238 − 59 = 441', ORANGE, [0, '算成'], { font: 'num', size: 62 }),
      cross(1380, 450, [0, '错']),
      lbl(960, 620, '500 + (80 − 30) = 500 + 80 − 30', BLUE, [1, '加号'], { font: 'num', size: 56 }),
      lbl(960, 720, '照抄', BLUE, [1, '照抄'], { size: 50 })
    ]
  })

  /* ---------- 10 第三招 · 你来试：1469 − (669 + 35) ---------- */
  var E10 = expr(780, 400, [1469, '−', '(', 669, '+', 35, ')', '='], [0, '你来试'], { size: 84 })
  S.push({
    tag: '第三招 | 你来试',
    beats: [
      { sub: '你来试：1469 − (669 + 35)，想一想。', say: '你来试：一千四百六十九，减，括号里六百六十九加三十五。想一想。', rate: '-6%', pause: 5 },
      { sub: '去括号，加变减：1469 − 669 − 35，', say: '去括号，加变减：一千四百六十九减六百六十九减三十五，' },
      { sub: '1469 − 669 = 800，800 − 35 = **765**！', say: '一千四百六十九减六百六十九，等于八百；八百减三十五，等于七百六十五！', pause: 1 }
    ],
    els: E10.els.concat([
      { t: 'slot', id: 'q10', x: 1500, y: 400, size: 170, at: [0, '想一想'] },
      think('q10', [0, '想一想', 0.5]),
      lbl(780, 560, '1469 − 669 − 35', BLUE, [1, '加变减'], { font: 'num', size: 60 }),
      lbl(780, 670, '800 − 35 = 765', RED, [2, '八百减'], { font: 'num', size: 60 }),
      fill('q10', [2, '七百六十五'], '765')
    ])
  })

  /* ---------- 11 第四招：100 − 99 + 98 − 97 + … + 2 − 1 ---------- */
  var T11 = [100, '−', 99, '+', 98, '−', 97, '+', '…', '+', 2, '−', 1]
  var E11 = expr(960, 330, T11, [0, '一百减'], { size: 84 })
  S.push({
    tag: '第四招 | 分组配对',
    beats: [
      { sub: '100 − 99 + 98 − 97……一直到 2 − 1，', say: '一百减九十九，加九十八减九十七……一直到二减一，' },
      { sub: '一百个数！一对一对凑，太慢了！', say: '一百个数！一对一对凑，太慢了！', tts: '一百个树！一对一对凑，太慢了！', pitch: '+8Hz' },
      { sub: '第四招：分组配对。两个一组：', say: '第四招：分组配对。两个一组：' },
      { sub: '100 − 99 = 1，98 − 97 = 1……每组都是 1！', say: '一百减九十九，等于一；九十八减九十七，也等于一……每组都是一！' },
      { sub: '100 个数，两个一组，正好 50 组，', say: '一百个数，两个一组，正好五十组，', tts: '一百个树，两个一组，正好五十组，' },
      { sub: '50 个 1，就是 **50**！', say: '五十个一，就是五十！', pause: 1 }
    ],
    els: E11.els.concat([
      under(E11, 0, 2, 'rgba(63,127,196,0.18)', [3, '等于一']),
      under(E11, 4, 6, 'rgba(61,154,92,0.18)', [3, '也等于一']),
      under(E11, 10, 12, 'rgba(138,92,196,0.18)', [3, '每组']),
      lbl((E11.x[0] + E11.x[2]) / 2, 450, '1', BLUE, [3, '等于一'], { font: 'num', size: 56 }),
      lbl((E11.x[4] + E11.x[6]) / 2, 450, '1', GREEN, [3, '也等于一'], { font: 'num', size: 56 }),
      lbl((E11.x[10] + E11.x[12]) / 2, 450, '1', PURPLE, [3, '每组'], { font: 'num', size: 56 }),
      lbl(960, 590, '100 个数 → 50 组', BLUE, [4, '五十组'], { size: 54 }),
      lbl(960, 700, '50 个 1 = 50', RED, [5, '五十个一'], { font: 'num', size: 62 }),
      { t: 'stamp', x: 1400, y: 700, s: '50', color: RED, size: 66, rot: -6, at: [5, '就是五十'] }
    ])
  })

  /* ---------- 12 第四招 · 首尾配对：1 + 4 + … + 25 ---------- */
  var T12 = [1, '+', 4, '+', 7, '+', 10, '+', 13, '+', 16, '+', 19, '+', 22, '+', 25]
  var E12 = expr(960, 520, T12, [0, '一加四'], { size: 72, glow: [null, null, null, null, null, null, null, null, [3, '十三'], null, null, null, null, null, null, null, null] })
  var bb = [[0, 16, BLUE, [1, '等于二十六']], [2, 14, GREEN, [2, '也是']], [4, 12, ORANGE, [3, '一共四对']], [6, 10, PURPLE, [3, '一共四对', 0.3]]]
  var B12 = []
  bb.forEach(function (b, k) { B12 = B12.concat(lift(bridge(E12, b[0], b[1], 26, b[2], b[3], { size: 40 }), (3 - k) * 52)) })
  S.push({
    tag: '第四招 | 首尾配对',
    beats: [
      { sub: '1 + 4 + 7……一直加到 25，每个数都多 3。', say: '一加四加七，一直加到二十五，每个数都比前一个多三。', tts: '一加四加七，一直加到二十五，每个树都比前一个多三。' },
      { sub: '第一个配最后一个：1 + 25 = 26，', say: '第一个配最后一个：一加二十五，等于二十六，' },
      { sub: '第二个配倒数第二个：4 + 22，也是 26！', say: '第二个配倒数第二个：四加二十二，也是二十六！', tts: '第二个配倒蜀第二个：四加二十二，也是二十六！' },
      { sub: '一共四对，中间还剩一个 13。', say: '一共四对，中间还剩一个十三。' },
      { sub: '4 个 26 是 104，再加 13：**117**！', say: '四个二十六，是一百零四，再加十三：一百一十七！', pause: 1 }
    ],
    els: E12.els.concat(B12).concat([
      lbl(960, 690, '26 + 26 + 26 + 26 + 13 = 117', RED, [4, '四个二十六'], { font: 'num', size: 56 }),
      { t: 'stamp', x: 1620, y: 690, s: '117', color: RED, size: 58, rot: -6, at: [4, '一百一十七'] }
    ])
  })

  /* ---------- 13 第四招 · 金字塔：1 + 2 + 3 + 4 + 5 + 4 + 3 + 2 + 1 ---------- */
  var T13 = [1, '+', 2, '+', 3, '+', 4, '+', 5, '+', 4, '+', 3, '+', 2, '+', 1]
  var E13 = expr(960, 250, T13, [0, 0.2], { size: 72, glow: [null, null, null, null, null, null, null, null, [0, '中间最大'], null, null, null, null, null, null, null, null] })
  var CX = [600, 760, 920, 1080]
  var top13 = [1, 2, 3, 4], bot13 = [4, 3, 2, 1]
  var A13 = [[1, '左边的一'], [2, '二和三'], [2, '每一对', 0], [2, '每一对', 0.4]]
  S.push({
    tag: '第四招 | 金字塔',
    beats: [
      { sub: '像一座金字塔，中间最大是 5。', say: '再看这一串，像一座金字塔，中间最大是五。' },
      { sub: '错开配对：左边的 1 和右边的 4，凑成 5；', say: '错开配对：左边的一，和右边的四，凑成五；' },
      { sub: '2 和 3，也是 5……每一对都是 5！', say: '二和三，也是五……每一对都是五！' },
      { sub: '4 对，再加中间的 5，一共 5 个 5：**25**！', say: '四对，再加中间的五，一共五个五：二十五！', pause: 1 }
    ],
    els: E13.els.concat(top13.map(function (v, k) {
      return lbl(CX[k], 420, String(v), BLUE, A13[k], { font: 'num', size: 70 })
    })).concat(bot13.map(function (v, k) {
      return lbl(CX[k], 510, String(v), GREEN, A13[k], { font: 'num', size: 70 })
    })).concat([{ t: 'seg', x1: 540, y1: 560, x2: 1140, y2: 560, color: GREY, sw: 4, at: [1, '凑成五'] }]).concat(CX.map(function (x, k) {
      return lbl(x, 620, '5', RED, A13[k][0] === 1 ? [1, '凑成五'] : [2, '每一对', 0.2 + k * 0.15], { font: 'num', size: 70 })
    })).concat([
      lbl(1260, 620, '+ 5', RED, [3, '中间的五'], { font: 'num', size: 70 }),
      lbl(960, 740, '5 个 5 = 25', RED, [3, '五个五'], { font: 'num', size: 60 }),
      { t: 'stamp', x: 1450, y: 740, s: '25', color: RED, size: 62, rot: -6, at: [3, '二十五'] }
    ])
  })

  /* ---------- 14 第四招 · 你来试：20 − 19 + … + 2 − 1 ---------- */
  var E14 = expr(800, 400, [20, '−', 19, '+', 18, '−', 17, '+', '…', '+', 2, '−', 1, '='], [0, '你来试'], { size: 74 })
  S.push({
    tag: '第四招 | 你来试',
    beats: [
      { sub: '你来试：这一串等于几？想一想。', say: '你来试：二十减十九，加十八减十七，一直到二减一，等于几？想一想。', rate: '-6%', pause: 5 },
      { sub: '两个一组，每组是 1；20 个数，10 组：**10**！', say: '两个一组，每组是一；二十个数，十组：十！', tts: '两个一组，每组是一；二十个树，十组：十！', pause: 1 }
    ],
    els: E14.els.concat([
      { t: 'slot', id: 'q14', x: 1560, y: 400, size: 160, at: [0, '等于几'] },
      think('q14', [0, '想一想', 0.5]),
      under(E14, 0, 2, 'rgba(63,127,196,0.18)', [1, '两个一组']),
      under(E14, 4, 6, 'rgba(61,154,92,0.18)', [1, '每组']),
      under(E14, 10, 12, 'rgba(138,92,196,0.18)', [1, '每组']),
      lbl(800, 580, '10 个 1 = 10', RED, [1, '十组'], { font: 'num', size: 60 }),
      fill('q14', [1, '十组：十', 0.3], '10')
    ])
  })

  /* ---------- 15 挑战：8257 + 438 + 742 + 5944 + 6561 + 54 ---------- */
  var T15 = [8257, '+', 438, '+', 742, '+', 5944, '+', 6561, '+', 54, '=']
  var E15 = expr(840, 380, T15, [0, '挑战'], { size: 68 })
  var c1 = bridge(E15, 0, 4, 8999, BLUE, [2, '八千九百九十九'], { size: 40 })
  /* 中间那对搭在下面，免得和两边的桥交叉 */
  var c2 = bridge(E15, 2, 8, 6999, GREEN, [3, '六千九百九十九'], { size: 40 })
  c2.forEach(function (e) {
    if (e.t === 'seg') { e.y1 = 2 * E15.y - e.y1 - 20; e.y2 = 2 * E15.y - e.y2 - 20 } else e.y = 2 * E15.y - e.y - 10
  })
  var c3 = bridge(E15, 6, 10, 5998, ORANGE, [3, '五千九百九十八'], { size: 40 })
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      { sub: '挑战：这六个数加起来，等于几？', say: '挑战：这六个数加起来，等于几？', tts: '挑战：这六个树加起来，等于几？', rate: '-6%' },
      { sub: '这次用哪一招？想一想。', say: '这次，用哪一招？想一想。', pause: 5 },
      { sub: '先配对：8257 + 742 = 8999，', say: '先用第一招配对：八千二百五十七加七百四十二，等于八千九百九十九，' },
      { sub: '438 + 6561 = 6999，5944 + 54 = 5998，', say: '四百三十八加六千五百六十一，等于六千九百九十九；五千九百四十四加五十四，等于五千九百九十八，' },
      { sub: '咦，都差一点就是整千！再用第二招：', say: '咦，都差一点就是整千！再用第二招：', tts: '咦，都岔一点就是整千！再用第二招：', pitch: '+5Hz' },
      { sub: '9000 + 7000 + 6000 = 22000，', say: '九千加七千加六千，等于两万两千，' },
      { sub: '多加了 1 + 1 + 2 = 4：**21996**！', say: '多加了一加一加二，一共四，减掉：两万一千九百九十六！', pause: 1 }
    ],
    els: E15.els.concat([
      { t: 'slot', id: 'q15', x: 1670, y: 380, size: 180, at: [0, '等于几'] },
      think('q15', [1, '想一想', 0.5])
    ]).concat(c1).concat(c2).concat(c3).concat([
      lbl(840, 600, '9000 + 7000 + 6000 = 22000', BLUE, [5, '九千加'], { font: 'num', size: 54 }),
      lbl(840, 700, '22000 − 4 = 21996', RED, [6, '减掉'], { font: 'num', size: 58 }),
      fill('q15', [6, '两万一千九百九十六'], '<span style="font-size:46%">21996</span>')
    ])
  })

  /* ---------- 16 口诀 ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      { sub: '记住这句口诀：', say: '记住这句口诀：' },
      { sub: '先找一对凑整百，差一点就看成整，多了减回少了加；', say: '先找一对凑整百，差一点就看成整，多了减回少了加；', tts: '先找一对凑整百，岔一点就看成整，多了减回少了加；', rate: '-15%' },
      { sub: '减号带括号要变号，长长一串分组配。', say: '减号带括号要变号，长长一串分组配。', tts: '减号带括号要变号，常常一串分组配。', rate: '-15%' }
    ],
    els: [
      { t: 'paper', x: 960, y: 470, w: 1700, h: 440, at: 0 },
      { t: 'chant', x: 960, y: 390, s: '先找一对凑整百，差一点就看成整，多了减回少了加；', color: BLUE, size: 50, at: 1 },
      { t: 'chant', x: 960, y: 560, s: '减号带括号要变号，长长一串分组配。', color: RED, size: 56, at: 2 }
    ]
  })

  /* ---------- 17 结尾 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      { sub: '今天学会了四招，数再大也不怕！', say: '今天学会了四招，数再大也不怕！', tts: '今天学会了四招，树再大也不怕！' },
      { sub: '想一想：100 + 99 − 98 − 97 + … − 2 − 1 = ？', say: '想一想：一百加九十九，减九十八减九十七，再加九十六加九十五……一直到减二减一，等于几？', rate: '-6%', pause: 1 },
      { sub: '快去练习纸上试试吧！', say: '快去练习纸上，试试吧！' }
    ],
    els: mapEls(0, true).concat(MX.map(function (x) { return { t: 'check', x: x + 175, y: 665, at: 0, sfx: false } })).concat([
      lbl(960, 770, '100 + 99 − 98 − 97 + 96 + 95 − … − 2 − 1 = ？', RED, [1, '想一想'], { font: 'num', size: 50, out: [2, 0] }),
      { t: 'tape', x: 960, y: 790, s: '去练习纸上试试吧！', size: 50, at: [2, '练习纸'] }
    ])
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    var sits = e.slice(5, 9), moves = e.slice(13, 17)
    moves.forEach(function (m, k) {
      if (k === n - 1) m.glow = [0, 0.5]
      if (k >= n) { m.dim = 0; sits[k].dim = 0 }
    })
    for (var k = 0; k < n; k++) e.push({ t: 'check', x: MX[k] + 175, y: 665, at: k === n - 1 ? [0, 0.5] : 0, sfx: k === n - 1 ? undefined : false })
    var say = ['第一招学会了！还有三招。', '第二招也学会了！', '第三招也学会了！', '四招都学会了！来个挑战！'][n - 1]
    return { tag: '巧算加减法（进阶） | 学到哪了', beats: [{ sub: say, say: say, pitch: '+5Hz', pause: 0.3 }], els: e }
  }
  /* 0 开场 1 引入 2 地图 3 第一招 4 你来试 | 5 第二招 6 小心 7 你来试 | 8 第三招 9 小心 10 你来试 | 11 第四招 12 首尾 13 金字塔 14 你来试 | 15 挑战 16 口诀 17 结尾 */
  S.splice(15, 0, mapScene(4))
  S.splice(11, 0, mapScene(3))
  S.splice(8, 0, mapScene(2))
  S.splice(5, 0, mapScene(1))

  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 数与计算 · 进阶', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 280, s: '巧算加减法（进阶）', size: 110, at: 0 },
      { t: 'txt', x: 960, y: 430, s: '数再大也不怕！', size: 58, color: RED, font: 'kl', at: 0 }
    ].concat((function () { var E = expr(960, 680, [345, '+', 779, '+', 655], 0); return E.els.concat(bridge(E, 0, 4, 1000, RED, 0)) })()).concat([
      { t: 'txt', x: 960, y: 960, s: '凑整百整千 · 看成整数再找补 · 去括号 · 分组配对', size: 46, color: GREEN, font: 'kl', at: 0 }
    ])
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
