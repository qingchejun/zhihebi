/* 一下 24 数的拆分 · 讲解视频分镜 v1（2026-12-23，method 三招；拆题笔记 docs/xes-2ji/24-数的拆分.md）
 * 先想一想：7 个皮球放进 3 个一样的篮子，每个都要放，几种（第三招揭晓：4 种）。
 * 第一招 从 1 开始按顺序拆：5 全部拆法 6 种；你来试 8 拆成 3 个：5 种。
 * 第二招 去掉或挑出：6 拆成 3 个对比两个说法（不完全相同 2 种、完全不相同 1 种）；6 拆成几个不完全相同 10 − 3 = 7 种；你来试 9 拆成 3 个完全不相同：3 种。
 * 第三招 分东西：7 拆成 3 个 4 种；10 个桃子分 3 份、每份至少 2 个：4 种；你来试 9 个苹果 3 盘、每盘至少 2 个：3 种。
 * 挑战：10 个皮球 3 个篮子，都要放、个数都不一样：4 种。拓展 = 讲解页 think（只问不答）。答案都用题库 _test.parts 核过。
 * 画法：ex() 算式 + 下面一组一组彩色圆点；pot() 篮子 / 盘子里放几个；deal() 先放好再分剩下的。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420', PURPLE = '#8a5cc4', PAPER = '#fffaf0'
  /* 配音读音：字后面加记号定读音（say、关键词里都不带记号）；没有记号的「数」一律读 shù */
  var MARK = { '数^': '蜀', '只': '直', '只~': '支', '转^': '赚', '重^': '虫' }
  function rd(s) {
    s = s.replace(/[\u4e00-\u9fa5][\^~]/g, function (m) { if (!MARK[m]) throw new Error('没登记的读音记号 ' + m + ' ' + s); return MARK[m] })
    return s.replace(/数/g, '树').replace(/圈/g, '悛')
  }
  function B(sub, say, o) {
    var clean = say.replace(/[\^~]/g, ''), b = { sub: sub, say: clean }
    if (o) Object.keys(o).forEach(function (k) { b[k] = o[k] })
    if (rd(say) !== clean) b.tts = rd(say)
    return b
  }
  function add(at, dt) {
    if (!Array.isArray(at)) return [at, dt]
    if (typeof at[1] === 'string') return [at[0], at[1], (at[2] || 0) + dt]
    return [at[0], (at[1] || 0) + dt]
  }
  function dig(s) { return /</.test(s) ? s : s.replace(/\d+/g, function (n) { return '<span style="font-family:Num;font-weight:600">' + n + '</span>' }) }
  function lbl(x, y, s, color, at, o) {
    o = o || {}
    if (!o.font) s = dig(s)
    return { t: 'txt', id: o.id, x: x, y: y, s: s, size: o.size || 52, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, glow2: o.glow2, dim: o.dim, overlapOk: o.overlapOk, move: o.move, sfx: o.sfx }
  }
  function num(x, y, s, color, at, size, o) { o = o || {}; o.font = 'num'; o.size = size || 58; return lbl(x, y, s, color, at, o) }
  function svg(cx, cy, w, h, html, at, o) {
    o = o || {}
    return { t: 'svg', id: o.id, x: cx, y: cy, w: w, h: h, html: html, at: at, out: o.out, outDur: o.outDur, draw: o.draw, dur: o.dur, glow: o.glow, glow2: o.glow2, anim: o.anim, dim: o.dim, overlapOk: true, move: o.move }
  }
  function node(cx, cy, w, text, color, at, o) {
    o = o || {}
    var fs = o.size || 46, h = fs + 34
    return svg(cx, cy, w, h, '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="14" fill="' + PAPER + '" stroke="' + color + '" stroke-width="4"/>' +
      '<text x="' + w / 2 + '" y="' + (h / 2 + fs * 0.36) + '" font-family="KL" font-size="' + fs + '" text-anchor="middle" fill="' + INK + '">' + text.replace(/\d+/g, '<tspan font-family="Num" font-weight="600">$&</tspan>') + '</text>', at, { out: o.out, glow: o.glow, anim: 'pop', dim: o.dim })
  }
  function item(k, x, y, size, at, o) {
    o = o || {}
    return { t: 'item', k: k, x: x, y: y, size: size, at: at, out: o.out, outDur: o.outDur, move: o.move, glow: o.glow, glow2: o.glow2, dim: o.dim, anim: o.anim, overlapOk: true }
  }
  function cross(x, y, at, o) {
    o = o || {}
    var s = o.size || 60
    return svg(x, y, s, s, '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M' + s * 0.14 + ' ' + s * 0.14 + 'L' + s * 0.86 + ' ' + s * 0.86 + 'M' + s * 0.86 + ' ' + s * 0.14 + 'L' + s * 0.14 + ' ' + s * 0.86 + '" fill="none" stroke="' + RED + '" stroke-width="' + s * 0.13 + '" stroke-linecap="round"/>', at, { draw: true, dur: 0.35, out: o.out })
  }
  function check(x, y, at, o) { return { t: 'check', x: x, y: y, at: at, out: o && o.out, sfx: o && o.sfx, overlapOk: true } }
  function stamp(x, y, s, at, o) { return { t: 'stamp', x: x, y: y, s: dig(s), color: RED, size: (o && o.size) || 58, rot: -4, at: at, out: o && o.out } }
  function slot(id, x, y, at, o) { return { t: 'slot', id: id, x: x, y: y, size: (o && o.size) || 130, at: at, out: o && o.out } }
  function fill(id, at, val) { return { t: 'fill', id: id, at: at, val: val } }
  function think(at, id) { return { t: 'think', x: 960, y: 790, at: at, from: 5, pulse: id } }
  function line(x1, y1, x2, y2, at, o) { o = o || {}; return { t: 'seg', x1: x1, y1: y1, x2: x2, y2: y2, color: o.color || GREY, sw: o.sw || 5, at: at, out: o.out, dashed: o.dashed } }
  var UP = { pitch: '+5Hz' }, ASK = { rate: '-6%' }, HIT = { pitch: '+5Hz', pause: 1 }, Q5 = { rate: '-6%', pause: 5 }
  var S = []
  var DC = [BLUE, ORANGE, GREEN, RED, PURPLE, GREY]
  function dots(p, cx, cy, r, at, o) {
    var g = r * 2.3, gap = r * 1.6, n = p.reduce(function (a, b) { return a + b }, 0), w = n * g + (p.length - 1) * gap, x = 0, h = ''
    p.forEach(function (k, i) { for (var j = 0; j < k; j++) { h += '<circle cx="' + (x + g / 2) + '" cy="' + (r + 3) + '" r="' + r + '" fill="' + DC[i % 6] + '" stroke="' + INK + '" stroke-width="2.5"/>'; x += g } x += gap })
    return svg(cx, cy, w, r * 2 + 6, h, at, o)
  }
  /* 一条拆法：算式，下面一组一组的圆点 */
  function ex(p, cx, y, at, o) {
    o = o || {}
    var e = [num(cx, y, p.join(' + '), o.color || INK, at, o.size || 54, { glow: o.glow, dim: o.dim, out: o.out })]
    if (!o.bare) e.push(dots(p, cx, y + (o.size || 54) * 0.5 + (o.r || 10) + 11, o.r || 10, at, { dim: o.dim, out: o.out }))
    return e
  }
  /* 一样的东西排一排 */
  function row(k, n, cx, y, size, g, at, o) { var e = []; for (var i = 0; i < n; i++) e.push(item(k, cx + (i - (n - 1) / 2) * g, y, size, add(at, i * 0.05), o)); return e }
  var BASKET = function (w) { var h = w * 0.62; return '<path d="M4 6 L' + (w - 4) + ' 6 L' + w * 0.84 + ' ' + (h - 4) + ' L' + w * 0.16 + ' ' + (h - 4) + ' Z" fill="#e9c98f" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/><path d="M' + w * 0.1 + ' ' + h * 0.38 + ' L' + w * 0.9 + ' ' + h * 0.38 + ' M' + w * 0.14 + ' ' + h * 0.68 + ' L' + w * 0.86 + ' ' + h * 0.68 + '" stroke="#b98a45" stroke-width="4"/>' }
  function basket(cx, y, w, at, o) { return svg(cx, y, w, w * 0.62, BASKET(w), at, o) }
  /* 小篮子一组：p 每个篮子几个球，球叠在篮子口上，每排 2 个 */
  function baskets(p, cx, y, w, g, at) {
    var e = [], s = w * 0.42
    p.forEach(function (k, i) {
      var x = cx + (i - (p.length - 1) / 2) * g
      for (var j = 0; j < k; j++) { var rowN = Math.floor(j / 2), last = j === k - 1 && k % 2; e.push(item('ballR', last ? x : x + (j % 2 ? 1 : -1) * s * 0.5, y - w * 0.4 - rowN * s * 0.86, s, at)) }
      e.push(basket(x, y, w, at))
    })
    return e
  }

  S.push({
    tag: null,
    beats: [
      B('小朋友，你好！', '小朋友，你好！', UP),
      B('今天学数的拆分！', '今天我们来学，数的拆分！'),
      B('比如 5，能拆成 2 + 3，还能怎么拆？', '比如五，能拆成二加三，还能怎么拆？', { pause: 0.4 })
    ],
    els: [
      { t: 'txt', x: 960, y: 210, s: '奥数 · 计数与枚举', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 350, s: '数的拆分', size: 116, at: [0, 0.2] },
      num(960, 720, '5 = 2 + 3', INK, [2, '二加三'], 84)
    ].concat([0, 1, 2, 3, 4].map(function (i) { return item(i < 2 ? 'ballB' : 'ballY', 960 + (i - 2) * 120 + (i < 2 ? -50 : 50), 570, 100, [1, i * 0.1], { move: [[2, '二加三'], i < 2 ? 50 : -50, 0] }) }))
  })

  S.push({
    tag: '先想一想',
    beats: [
      B('7 个一样的皮球，放进 3 个一样的篮子，', '七个一样的皮球，放进三个一样的篮子，', ASK),
      B('每个篮子都要放，有几种放法？', '每个篮子都要放，有几种放法？', { rate: '-6%', pause: 0.6 }),
      B('放 1、1、5，行；放 1、2、4，也行……', '放一个，一个，五个，行；放一个，两个，四个，也行……'),
      B('东找一个，西找一个，准会漏！', '东找一个，西找一个，准会漏！', UP)
    ],
    els: row('ballR', 7, 960, 280, 96, 108, [0, 0.2]).concat([640, 960, 1280].map(function (x, i) { return basket(x, 460, 210, [0, '三个', i * 0.12]) }), [
      lbl(960, 595, '每个都要放，有几种放法？', RED, [1, 0], { size: 58 }),
      num(620, 715, '1 + 1 + 5', INK, [2, '一个'], 62), num(1300, 715, '1 + 2 + 4', INK, [2, '两个', -0.5], 62),
      stamp(960, 830, '怎么找才不漏？', [3, '准会'], { size: 60 })
    ])
  })

  var MX = [370, 960, 1550], MC = [BLUE, RED, GREEN]
  var SIT = ['拆成几个数', '有要求地拆', '分东西'], MOV = ['① 从 1 开始按顺序拆', '② 去掉或挑出', '③ 至少几个先放好']
  function mapEls(at, lit) {
    var e = [node(960, 230, 380, '数的拆分', INK, at, { size: 50 })], sits = [], movs = [], kw = [[0, '第一招'], [1, '第二招'], [2, '第三招']]
    MX.forEach(function (x, i) {
      var a = lit ? at : [i, 0], b = lit ? at : kw[i]
      e.push(line(960, 273, x, 377, a))
      sits.push(node(x, 420, 500, SIT[i], MC[i], a)); e.push(sits[i])
      e.push({ t: 'varrow', x: x, y1: 466, y2: 556, color: GREY, at: b })
      movs.push(node(x, 605, 540, MOV[i], MC[i], b)); e.push(movs[i])
    })
    e.sits = sits; e.movs = movs
    return e
  }
  S.push({
    tag: '今天学什么',
    beats: [
      B('拆成几个数：第一招，从 1 开始按顺序拆；', '拆成几个数，第一招，从一开始，按顺序拆；'),
      B('有要求地拆：第二招，去掉，或者挑出来；', '有要求地拆，第二招，去掉或者挑出来；'),
      B('分东西：第三招，至少几个先放好。', '分东西，第三招，至少几个先放好。', { pause: 0.4 })
    ],
    els: mapEls(0, false)
  })

  /* ---------- 第一招 ---------- */
  var RY = [370, 490, 610, 730], LX = 300, EX = [700, 1080]
  S.push({
    tag: '第一招 | 从 1 开始按顺序拆',
    beats: [
      B('把 5 拆成几个数相加，有几种拆法？0 不算。', '第一招：把五拆成几个数相加，有几种拆法？零不算。', ASK),
      B('先拆成 2 个数，从 1 开始：1 + 4，2 + 3；', '先拆成两个数，从一开始：一加四，二加三；'),
      B('3 + 2 呢？和 2 + 3 是同一种，不算！', '三加二呢？和二加三，是同一种，不算！', UP),
      B('所以后面的数，不比前面的小。', '所以后面的数，不比前面的小。', { pause: 0.3 }),
      B('拆成 3 个数：1 + 1 + 3，1 + 2 + 2；', '拆成三个数：一加一加三，一加二加二；'),
      B('拆成 4 个数：1 + 1 + 1 + 2；', '拆成四个数：一加一加一加二；'),
      B('拆成 5 个数：全是 1，拆不动了！', '拆成五个数：全是一，拆不动了！'),
      B('2 + 2 + 1 + 1 = 6，一共 **6** 种！', '二加二加一加一，一共六种！', HIT)
    ],
    els: [
      lbl(960, 255, '把 5 拆成几个数相加，有几种？', INK, [0, 0.2], { size: 58 }),
      lbl(LX, RY[0] + 14, '拆成 2 个', BLUE, [1, 0], { size: 48 }), lbl(LX, RY[1] + 14, '拆成 3 个', BLUE, [4, 0], { size: 48 }),
      lbl(LX, RY[2] + 14, '拆成 4 个', BLUE, [5, 0], { size: 48 }), lbl(LX, RY[3] + 14, '拆成 5 个', BLUE, [6, 0], { size: 48 }),
      cross(1560, RY[0] + 6, [2, '不算']),
      { t: 'note', x: 1600, y: 560, s: '后面的数<br>不比前面小', color: RED, at: [3, '后面'] },
      num(780, 850, '2 + 2 + 1 + 1 = 6', RED, [7, 0], 62), stamp(1320, 846, '一共 6 种', [7, '六种'])
    ].concat(ex([1, 4], EX[0], RY[0], [1, '一加四']), ex([2, 3], EX[1], RY[0], [1, '二加三']), ex([3, 2], 1430, RY[0], [2, 0], { color: GREY, dim: [2, '不算'] }),
      ex([1, 1, 3], EX[0], RY[1], [4, '一加一']), ex([1, 2, 2], EX[1], RY[1], [4, '一加二']), ex([1, 1, 1, 2], EX[0] + 40, RY[2], [5, '一加一']), ex([1, 1, 1, 1, 1], EX[0] + 80, RY[3], [6, '全是']))
  })
  var TY = [430, 560, 690], TX = [600, 920, 1240]
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('你来试：把 8 拆成 3 个数相加，', '你来试：把八拆成三个数相加，', ASK),
      B('有几种不同的拆法？', '有几种不同的拆法？', Q5),
      B('1 开头：1 + 1 + 6，1 + 2 + 5，1 + 3 + 4；', '一开头的：一加一加六，一加二加五，一加三加四；'),
      B('2 开头：2 + 2 + 4，2 + 3 + 3；', '二开头的：二加二加四，二加三加三；'),
      B('3 开头：3 + 3 + 3 = 9，比 8 大了，停！', '三开头的：三个三，就是九，比八大了，停！'),
      B('3 + 2 = 5，一共 **5** 种！', '三加二，一共五种！', HIT)
    ],
    els: [
      lbl(860, 260, '把 8 拆成 3 个数相加，有几种？', INK, [0, '把八'], { size: 58 }),
      slot('q4', 1650, 480, [1, 0]), think([1, '拆法', 0.5], 'q4'),
      lbl(260, TY[0] + 14, '1 开头', BLUE, [2, 0], { size: 48 }), lbl(260, TY[1] + 14, '2 开头', BLUE, [3, 0], { size: 48 }), lbl(260, TY[2] + 14, '3 开头', BLUE, [4, 0], { size: 48 }),
      num(TX[0] + 60, TY[2] + 10, '3 + 3 + 3 = 9', GREY, [4, '三个三'], 54), stamp(TX[1] + 110, TY[2] + 10, '停！', [4, '停']),
      num(1650, 620, '3 + 2 = 5', RED, [5, 0], 56), fill('q4', [5, '五种'], '5')
    ].concat(row('ballR', 8, 860, 345, 62, 74, [0, '把八']), ex([1, 1, 6], TX[0], TY[0], [2, '一加一']), ex([1, 2, 5], TX[1], TY[0], [2, '一加二']), ex([1, 3, 4], TX[2], TY[0], [2, '一加三']), ex([2, 2, 4], TX[0], TY[1], [3, '二加二']), ex([2, 3, 3], TX[1], TY[1], [3, '二加三']))
  })

  /* ---------- 第二招 ---------- */
  var CX = [740, 1090, 1440]
  S.push({
    tag: '第二招 | 去掉或挑出',
    beats: [
      B('第二招：去掉，或者挑出来！', '第二招：去掉，或者挑出来！', UP),
      B('6 拆成 3 个数：1 + 1 + 4，1 + 2 + 3，2 + 2 + 2。', '六拆成三个数，有三种：一加一加四，一加二加三，二加二加二。'),
      B('要「不完全相同」：只要不是全一样，就行。', '要是说，不完全相同，只要不是全都一样，就行。'),
      B('2 + 2 + 2 全一样，去掉！', '二加二加二，全都一样，去掉！'),
      B('1 + 1 + 4，有两个一样，也可以！剩 **2** 种。', '一加一加四，有两个一样，也可以！剩下两种。', { pause: 0.4 }),
      B('要「完全不相同」：每个数都不一样！', '要是说，完全不相同，那每个数都要不一样！', UP),
      B('只有 1 + 2 + 3，挑出来，**1** 种！', '只有，一加二加三，挑出来，一种！', HIT)
    ],
    els: [
      lbl(960, 235, '6 拆成 3 个数', INK, [0, 0.2], { size: 56 }),
      line(180, 460, 1780, 460, [2, 0], { sw: 4 }), line(180, 640, 1780, 640, [5, 0], { sw: 4 }),
      lbl(370, 525, '不完全相同', BLUE, [2, '不完全'], { size: 58 }), lbl(370, 590, '不是全一样就行', GREY, [2, '只要'], { size: 40 }),
      lbl(370, 710, '完全不相同', RED, [5, '完全'], { size: 58 }), lbl(370, 775, '每个数都不一样', GREY, [5, '每个'], { size: 40 }),
      cross(CX[2], 550, [3, '去掉'], { size: 84 }), check(CX[0], 550, [4, '也可以']), check(CX[1], 550, [4, '也可以', 0.35]),
      cross(CX[0], 735, [5, '都要'], { size: 84 }), cross(CX[2], 735, [5, '都要', 0.35], { size: 84 }), check(CX[1], 735, [6, '挑出']),
      stamp(1690, 550, '2 种', [4, '两种']), stamp(1690, 735, '1 种', [6, '一种'])
    ].concat(ex([1, 1, 4], CX[0], 335, [1, '一加一'], { size: 60, r: 13, glow: [4, 0] }), ex([1, 2, 3], CX[1], 335, [1, '一加二'], { size: 60, r: 13, glow: [6, '一加二'] }), ex([2, 2, 2], CX[2], 335, [1, '二加二'], { size: 60, r: 13, glow: [3, 0] }))
  })
  var QY = [345, 435, 525, 615, 705], QX = [660, 1000, 1340]
  function b7(p, x, i, at, o) { o = o || {}; o.bare = true; o.size = 52; return ex(p, x, QY[i], at, o) }
  S.push({
    tag: '第二招 | 全一样的去掉',
    beats: [
      B('把 6 拆成几个不完全相同的数，有几种拆法？', '把六拆成几个不完全相同的数，有几种拆法？', ASK),
      B('先全部列出来：拆成 2 个，3 种；3 个，3 种；', '先全部列出来：拆成两个，有三种；拆成三个，也是三种；'),
      B('4 个，2 种；5 个、6 个，各 1 种。一共 10 种。', '拆成四个，两种；拆成五个，六个，各一种，一共十种。'),
      B('全一样的去掉：3 + 3，2 + 2 + 2，还有 6 个 1！', '再把全都一样的去掉：三加三，二加二加二，还有六个一！', UP),
      B('10 − 3 = 7，一共 **7** 种！', '十减三，等于七，一共七种！', HIT)
    ],
    els: [lbl(960, 245, '6 拆成几个「不完全相同」的数', INK, [0, '把六'], { size: 56 })].concat(
      ['拆成 2 个', '拆成 3 个', '拆成 4 个', '拆成 5 个', '拆成 6 个'].map(function (s, i) { return lbl(290, QY[i], s, BLUE, i < 2 ? [1, i ? '拆成三' : '拆成两'] : [2, ['拆成四', '拆成五', '六个'][i - 2]], { size: 46 }) }),
      ['3 种', '3 种', '2 种', '1 种', '1 种'].map(function (s, i) { return lbl(1690, QY[i], s, GREY, i < 2 ? [1, i ? '三种#2' : '三种'] : [2, ['两种', '各一', '各一'][i - 2], i === 4 ? 0.2 : 0], { size: 46 }) }),
      b7([1, 5], QX[0], 0, [1, '拆成两']), b7([2, 4], QX[1], 0, [1, '拆成两', 0.3]), b7([3, 3], QX[2], 0, [1, '拆成两', 0.6], { dim: [3, '三加三', 0.5] }),
      b7([1, 1, 4], QX[0], 1, [1, '拆成三']), b7([1, 2, 3], QX[1], 1, [1, '拆成三', 0.3]), b7([2, 2, 2], QX[2], 1, [1, '拆成三', 0.6], { dim: [3, '二加二', 0.5] }),
      b7([1, 1, 1, 3], QX[0] + 40, 2, [2, '拆成四']), b7([1, 1, 2, 2], QX[1] + 80, 2, [2, '拆成四', 0.3]), b7([1, 1, 1, 1, 2], QX[0] + 80, 3, [2, '拆成五']), b7([1, 1, 1, 1, 1, 1], QX[0] + 120, 4, [2, '六个'], { dim: [3, '六个', 0.5] }),
      [cross(QX[2] + 130, QY[0], [3, '三加三']), cross(QX[2] + 165, QY[1], [3, '二加二']), cross(1100, QY[4], [3, '六个']),
        num(800, 830, '10 − 3 = 7', RED, [4, 0], 66), stamp(1240, 826, '一共 7 种', [4, '七种'])])
  })
  var VX = [540, 850, 1160, 1470]
  function v8(p, i, r, at, o) { o = o || {}; o.size = 50; o.r = 9; return ex(p, VX[i], TY[r], at, o) }
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('你来试：把 9 拆成 3 个完全不相同的数，', '你来试：把九拆成三个完全不相同的数，', ASK),
      B('有几种不同的拆法？', '有几种不同的拆法？', Q5),
      B('先按顺序全部列出来，有 7 种；', '先按顺序全部列出来，有七种；'),
      B('有两个一样、三个一样的，都不要；', '有两个一样的，三个一样的，都不要；'),
      B('挑出 1 + 2 + 6，1 + 3 + 5，2 + 3 + 4，', '挑出，一加二加六，一加三加五，二加三加四，'),
      B('一共 **3** 种！', '一共三种！', HIT)
    ],
    els: [
      lbl(860, 260, '把 9 拆成 3 个「完全不相同」的数', INK, [0, 0.2], { size: 56 }),
      slot('q8', 1745, 295, [1, 0]), think([1, '拆法', 0.5], 'q8'),
      lbl(260, TY[0] + 14, '1 开头', BLUE, [2, 0], { size: 48 }), lbl(260, TY[1] + 14, '2 开头', BLUE, [2, 0.6], { size: 48 }), lbl(260, TY[2] + 14, '3 开头', BLUE, [2, 1.2], { size: 48 }),
      cross(VX[0] + 134, TY[0], [3, '两个'], { size: 46 }), cross(VX[3] + 134, TY[0], [3, '两个', 0.2], { size: 46 }), cross(VX[0] + 134, TY[1], [3, '两个', 0.4], { size: 46 }), cross(VX[0] + 134, TY[2], [3, '三个'], { size: 46 }),
      stamp(1500, 690, '挑出 3 种', [5, '三种']), fill('q8', [5, '三种'], '3')
    ].concat(row('ballR', 9, 860, 345, 62, 74, [0, '把九']),
      v8([1, 1, 7], 0, 0, [2, '全部'], { dim: [3, '两个'] }), v8([1, 2, 6], 1, 0, [2, '全部', 0.15], { glow: [4, '一加二'] }), v8([1, 3, 5], 2, 0, [2, '全部', 0.3], { glow: [4, '一加三'] }), v8([1, 4, 4], 3, 0, [2, '全部', 0.45], { dim: [3, '两个', 0.2] }),
      v8([2, 2, 5], 0, 1, [2, '全部', 0.6], { dim: [3, '两个', 0.4] }), v8([2, 3, 4], 1, 1, [2, '全部', 0.75], { glow: [4, '二加三'] }), v8([3, 3, 3], 0, 2, [2, '全部', 0.9], { dim: [3, '三个'] }))
  })

  /* ---------- 第三招 ---------- */
  var HX = [330, 750, 1170, 1590], HP = [[1, 1, 5], [1, 2, 4], [1, 3, 3], [2, 2, 3]]
  S.push({
    tag: '第三招 | 分东西就是拆数',
    beats: [
      B('第三招：分东西，就是拆数！', '第三招：分东西，就是拆数！', UP),
      B('7 个皮球，放进 3 个篮子，每个都要放。', '开头那道题：七个皮球，放进三个篮子，每个都要放。'),
      B('球一样，篮子也一样，只看每个篮子有几个，', '球一样，篮子也一样，只看每个篮子有几个，'),
      B('就是把 7 拆成 3 个数！', '就是把七拆成三个数！', { pause: 0.3 }),
      B('1 + 1 + 5，1 + 2 + 4，1 + 3 + 3，2 + 2 + 3，', '一加一加五，一加二加四，一加三加三，二加二加三，'),
      B('一共 **4** 种！', '一共四种！', HIT)
    ],
    els: row('ballR', 7, 520, 290, 80, 90, [0, 0.2], { glow: [1, '七个'] }).concat([1130, 1330, 1530].map(function (x, i) { return basket(x, 300, 160, [0, 0.6 + i * 0.1]) }), [
      lbl(960, 425, '7 拆成 3 个数', RED, [3, '把七'], { size: 62 }), stamp(960, 840, '一共 4 种', [5, 0], { size: 64 })
    ], HP.reduce(function (a, p, i) {
      var at = [4, ['一加一', '一加二', '一加三', '二加二'][i]]
      return a.concat([num(HX[i], 520, p.join(' + '), BLUE, at, 58)], baskets(p, HX[i], 730, 104, 118, at))
    }, []))
  })
  /* 先放好至少的，再分剩下的：n 个东西分 3 份，每份先放 2 个 */
  function deal(k, n, plates, q, a0, a1) {
    var px = [260, 500, 740], e = [], g = 72, x0 = 500 - (n - 1) / 2 * g
    px.forEach(function (x, i) { e.push(plates ? item('plate', x, 625, 230, add(a0, 0.3 + i * 0.1)) : svg(x, 610, 210, 130, '<ellipse cx="105" cy="65" rx="100" ry="60" fill="#fffaf0" stroke="' + INK + '" stroke-width="4" stroke-dasharray="12 9"/>', add(a0, 0.3 + i * 0.1), { anim: 'pop' })) })
    for (var i = 0; i < n; i++) {
      var x = x0 + i * g
      if (i < 6) {
        var tx = px[Math.floor(i / 2)] + (i % 2 ? 42 : -42), ty = plates ? 600 : 610, t = add(a1, i * 0.12)
        e.push(item(k, x, 400, 72, add(a0, i * 0.04), { out: t, outDur: 0.01 }), item(k, tx, ty, 78, t, { anim: 'none', move: [t, x - tx, 400 - ty] }))
      } else e.push(item(k, x, 400, 72, add(a0, i * 0.04), { glow: q }))
    }
    return e
  }
  function rest(y, l, r, a, b) { return [num(1190, y, l, ORANGE, a, 54), { t: 'harrow', x1: 1330, x2: 1420, y: y - 15, color: GREY, at: b }, num(1600, y, r, BLUE, b, 58)] }
  S.push({
    tag: '第三招 | 至少几个先放好',
    beats: [
      B('10 个桃子分成 3 份，每份至少 2 个，几种分法？', '十个一样的桃子，分成三份，每份至少两个，有几种分法？', ASK),
      B('每份先放好 2 个，还剩 4 个！', '每份先放好两个，还剩四个！', UP),
      B('4 个全给一份：2 + 2 + 6；', '四个全给一份：二加二加六；'),
      B('4 分成 1 和 3：2 + 3 + 5；', '四分成一和三：二加三加五；'),
      B('分成 2 和 2：2 + 4 + 4；', '分成二和二：二加四加四；'),
      B('分成 1、1、2：3 + 3 + 4。一共 **4** 种！', '分成一，一，二：三加三加四。一共四种！', HIT)
    ],
    els: [lbl(960, 255, '10 个桃子分成 3 份，每份至少 2 个，有几种？', INK, [0, 0.2], { size: 54 }), lbl(500, 760, '每份先放 2 个', RED, [1, '先放'], { size: 52 }),
      lbl(1190, 370, '剩下 4 个', ORANGE, [1, '还剩'], { size: 48 }), lbl(1600, 370, '每份几个', BLUE, [2, '二加'], { size: 48 }), stamp(1400, 850, '一共 4 种', [5, '四种'])]
      .concat(deal('peach', 10, false, [1, '还剩'], [0, 0.2], [1, '先放']), rest(460, '4', '2 + 2 + 6', [2, 0], [2, '二加']), rest(555, '1 + 3', '2 + 3 + 5', [3, '一和'], [3, '二加']), rest(650, '2 + 2', '2 + 4 + 4', [4, '二和'], [4, '二加']), rest(745, '1 + 1 + 2', '3 + 3 + 4', [5, '一，'], [5, '三加']))
  })
  S.push({
    tag: '第三招 | 你来试',
    beats: [
      B('你来试：9 个苹果，放进 3 个一样的盘子，', '你来试：九个一样的苹果，放进三个一样的盘子，', ASK),
      B('每盘至少 2 个，有几种放法？', '每盘至少两个，有几种放法？', Q5),
      B('每盘先放 2 个，还剩 3 个；', '每盘先放两个，还剩三个；'),
      B('全给一盘，2 + 2 + 5；分成 1 和 2，2 + 3 + 4；', '全给一盘，二加二加五；分成一和二，二加三加四；'),
      B('每盘 1 个，3 + 3 + 3。一共 **3** 种！', '每盘一个，三加三加三。一共三种！', HIT)
    ],
    els: [lbl(860, 255, '9 个苹果放进 3 个一样的盘子，每盘至少 2 个', INK, [0, 0.2], { size: 50 }), slot('q12', 1700, 330, [1, '几种']), think([1, '放法', 0.5], 'q12'),
      lbl(1190, 400, '剩下 3 个', ORANGE, [2, '还剩'], { size: 48 }), stamp(1400, 830, '一共 3 种', [4, '三种']), fill('q12', [4, '三种'], '3')]
      .concat(deal('apple', 9, true, [2, '还剩'], [0, 0.2], [2, '先放']), rest(500, '3', '2 + 2 + 5', [3, 0], [3, '二加']), rest(605, '1 + 2', '2 + 3 + 4', [3, '一和'], [3, '二加三']), rest(710, '1 + 1 + 1', '3 + 3 + 3', [4, 0], [4, '三加']))
  })

  /* ---------- 挑战 ---------- */
  var ZX = [380, 760, 1140, 1520]
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('10 个皮球，放进 3 个一样的篮子，每个都要放，', '十个一样的皮球，放进三个一样的篮子，每个都要放，', ASK),
      B('而且个数都不一样。有几种？用哪一招？', '而且个数都不一样。有几种放法？这次用哪一招？', Q5),
      B('先用第三招：把 10 拆成 3 个数；', '先用第三招：把十拆成三个数；'),
      B('再用第二招：挑出每个数都不一样的。', '再用第二招：挑出每个数都不一样的。'),
      B('1 + 2 + 7，1 + 3 + 6，1 + 4 + 5，2 + 3 + 5，', '一加二加七，一加三加六，一加四加五，二加三加五，'),
      B('一共 **4** 种！', '一共四种！', HIT)
    ],
    els: row('ballR', 10, 700, 270, 76, 84, [0, 0.2]).concat([1240, 1370, 1500].map(function (x) { return basket(x, 280, 116, [0, '三个']) }), [
      lbl(560, 385, '① 每个篮子都要放', INK, [0, '每个都'], { size: 52 }), lbl(1140, 385, '② 个数都不一样', RED, [1, '个数'], { size: 52 }),
      slot('q14', 1700, 330, [1, '几种']), think([1, '哪一招', 0.5], 'q14'),
      node(560, 500, 560, '第三招：10 拆成 3 个数', GREEN, [2, '第三招'], { size: 44 }), node(1200, 500, 560, '第二招：挑每个数不一样的', RED, [3, '第二招'], { size: 44 }),
      stamp(960, 820, '一共 4 种', [5, 0], { size: 64 }), fill('q14', [5, '四种'], '4')
    ], ex([1, 2, 7], ZX[0], 640, [4, 0], { r: 11 }), ex([1, 3, 6], ZX[1], 640, [4, '一加三'], { r: 11 }), ex([1, 4, 5], ZX[2], 640, [4, '一加四'], { r: 11 }), ex([2, 3, 5], ZX[3], 640, [4, '二加三'], { r: 11 }))
  })

  S.push({
    tag: '记住口诀',
    beats: [
      B('拆数先看拆成几，从一开始往上排；', '口诀：拆数，先看拆成几个，从一，开始往上排；', { rate: '-15%' }),
      B('后面不比前面小，不重不漏数清楚；', '后面，不比前面小，不重^不漏，数^清楚；', { rate: '-15%' }),
      B('条件不同去或挑，至少几个先放好。', '条件不同，去掉或挑出，至少几个，先放好。', { rate: '-15%', pause: 0.6 })
    ],
    els: [
      { t: 'paper', x: 960, y: 490, w: 1500, h: 560, at: 0 },
      { t: 'chant', x: 960, y: 340, s: '拆数先看拆成几，从一开始往上排；', color: BLUE, size: 68, at: [0, '拆数'] },
      { t: 'chant', x: 960, y: 490, s: '后面不比前面小，不重不漏数清楚；', color: RED, size: 68, at: 1 },
      { t: 'chant', x: 960, y: 640, s: '条件不同去或挑，至少几个先放好。', color: GREEN, size: 68, at: 2 }
    ]
  })
  S.push({
    tag: '今天学会了',
    beats: [
      B('三招都学会了！', '三招都学会了！', UP),
      B('想一想：11 颗一样的核桃，分成 3 堆，', '想一想：十一颗一样的核桃，分成三堆，', ASK),
      B('每堆至少 2 颗，而且个数都不一样，', '每堆至少两颗，而且个数都不一样，', ASK),
      B('有几种分法？', '有几种分法？', { rate: '-6%', pause: 1 }),
      B('快去练习纸上试试吧！', '快去练习纸上试试吧！')
    ],
    els: mapEls(0, true).map(function (e) { e.out = [1, 0]; return e }).concat(
      MX.map(function (x) { return check(x + 220, 690, 0, { sfx: false, out: [1, 0] }) }),
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (i) { return svg(960 + (i - 5) * 104, 330, 88, 88, '<circle cx="46" cy="47" r="38" fill="rgba(60,40,20,0.16)"/><circle cx="44" cy="44" r="38" fill="#c99257" stroke="' + INK + '" stroke-width="4"/><path d="M44 6 Q36 26 46 44 Q54 62 44 82 M22 26 Q30 34 24 46 Q20 56 28 66 M66 26 Q58 36 65 46 Q70 58 60 68" fill="none" stroke="#8a5a2a" stroke-width="4" stroke-linecap="round"/>', [1, '十一', i * 0.05], { anim: 'pop' }) }),
      [lbl(960, 455, '分成 3 堆', INK, [1, '分成'], { size: 60 }), lbl(640, 560, '每堆至少 2 颗', BLUE, [2, '至少'], { size: 58 }), lbl(1280, 560, '个数都不一样', RED, [2, '个数'], { size: 58 }), lbl(960, 670, '有几种分法？', INK, [3, 0], { size: 64 }),
        { t: 'tape', x: 960, y: 810, s: '快去练习纸上试试吧！', size: 56, at: [4, 0] }])
  })
  function mapScene(n) {
    var e = mapEls(0, true)
    e.movs.forEach(function (m, k) { if (k === n - 1) m.glow = [0, '学会', 0.3]; if (k >= n) { m.dim = 0; e.sits[k].dim = 0 } })
    for (var k = 0; k < n; k++) e.push(check(MX[k] + 220, 690, k === n - 1 ? [0, '学会', 0.3] : 0, { sfx: k === n - 1 ? undefined : false }))
    var t = [
      ['第一招学会了！可要是说，不能都一样呢？', '第一招学会了！可要是说，不能都一样呢？'],
      ['第二招也学会了！要是分的是皮球、桃子呢？', '第二招也学会了！要是分的是皮球、桃子呢？'],
      ['三招都学会了！来个挑战！', '三招都学会了！来个挑战！']
    ][n - 1]
    return { tag: '数的拆分 | 学到哪了', beats: [B(t[0], t[1], { pitch: '+5Hz', pause: 0.4 })], els: e }
  }
  /* 0 开场 1 想一想 2 地图 3 一 4 试 | 5 二 6 二 7 试 | 8 三 9 三 10 试 | 11 挑战 12 口诀 13 结尾 */
  S.splice(11, 0, mapScene(3))
  S.splice(8, 0, mapScene(2))
  S.splice(5, 0, mapScene(1))

  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 计数与枚举 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 265, s: '数的拆分', size: 124, at: 0 },
      { t: 'txt', x: 960, y: 405, s: '按顺序拆 · 去掉或挑出 · 先放好再分', size: 56, color: RED, font: 'kl', at: 0 },
      lbl(960, 865, '7 个皮球放进 3 个篮子，有几种放法？', BLUE, 0, { size: 54 })
    ].concat(HP.reduce(function (a, p, i) { return a.concat([num(HX[i], 520, p.join(' + '), INK, 0, 60)], baskets(p, HX[i], 740, 108, 122, 0)) }, []))
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
