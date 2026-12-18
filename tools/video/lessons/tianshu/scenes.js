/* 一下 02 括号里填几 · 讲解视频分镜 v1（method，三招；拆题笔记 docs/xes-2ji/02-巧填算符初步.md）
 * 开场直接进题（不提上一课、结尾不预告）。
 * 先想一想：7 + (　) = 16 一个一个试（5 小了、8 还小、9 对了）；悬念：(　) − 6 − 5 = 5 一个一个试太慢（第一招倒着想揭晓）。
 * 知识地图：有等号只填一个数 → ① 加减互逆；有 > 或 < → ② 不等号先当等号；几个数填进方框 → ③ 凑成和相等。
 * 第一招：7 + (　) = 16 → 16 − 7 = 9（点子图）+ 三条互逆；能算的先算 17 − (　) = 15 − 8 → 10；
 *   倒着想 (　) − 6 − 5 = 5 → 16（揭晓悬念）；你来试（hu L2）18 − (　) − 6 = 4 + 5 → 3。
 * 第二招（冲突：能填的数不止一个，倒推推不出）：11 − (　) > 4 最大填 6（数轴，小心不是 8）；
 *   15 < 12 + (　) 最小填 4；你来试（bu L2）(　) − 8 < 11 + 9 最大填 27。
 * 第三招（冲突：四个数四个框，一个一个试太多）：6、7、8、9，等号后面 8 → □ + □ = □ + □，6 + 9 = 7 + 8，减号后面 7；
 *   你来试（he L2）6、8、15、17，等号后面 15 → 减号后面 8。
 * 挑战（三题各用哪一招）：30 − (　) = 13 + 5 → 12；17 − 9 + (　) > 15 + 3 − 7 最小 4；
 *   从 3、5、6、9、11 挑 4 个，等号后面 9 → 减号后面 5（6 用不上）。
 * 数都用 js/aoshu-topic-tianshu.js 的 _test.evalE（试 0～200）和 _test.fills 核过，见 _check.js。
 * 口诀（讲解页原文）→ 地图全亮 → 拓展想一想（lesson.think，只问不答）→ 去练习纸。
 * 读音：「数」全是名词（加数、减数、被减数、能填的数）→ 树；减法的「差」chā → 插；「当成」「先当等号」dàng → 荡（rd()）。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'

  function rd(s) { return s.replace(/数/g, '树').replace(/差/g, '插').replace(/当/g, '荡') }
  function B(sub, say, o) {
    var b = { sub: sub, say: say }
    if (o) Object.keys(o).forEach(function (k) { b[k] = o[k] })
    if (/[数差当]/.test(say)) b.tts = rd(say)
    return b
  }

  function lbl(x, y, s, color, at, o) {
    o = o || {}
    return { t: 'txt', id: o.id, x: x, y: y, s: s, size: o.size || 44, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, glow2: o.glow2, dim: o.dim, overlapOk: true, move: o.move }
  }
  function fill(id, at, val) { return { t: 'fill', id: id, at: at, val: val } }
  function svg(x0, y0, w, h, html, at, o) {
    o = o || {}
    return { t: 'svg', id: o.id, x: x0 + w / 2, y: y0 + h / 2, w: w, h: h, html: html, at: at, out: o.out, draw: o.draw, dur: o.dur, glow: o.glow, anim: o.anim, dim: o.dim, overlapOk: true, move: o.move }
  }
  function node(cx, cy, w, text, color, at, o) {
    o = o || {}
    var fs = o.size || 40
    var h = fs + 34
    var html = '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="14" fill="#fffaf0" stroke="' + color + '" stroke-width="4"/>' +
      '<text x="' + w / 2 + '" y="' + (h / 2 + fs * 0.36) + '" font-family="KL" font-size="' + fs + '" text-anchor="middle" fill="' + INK + '">' + text + '</text>'
    var e = svg(cx - w / 2, cy - h / 2, w, h, html, at, { out: o.out, glow: o.glow, anim: 'pop', dim: o.dim })
    e.overlapOk = false
    return e
  }
  function flowArrow(x, y1, y2, at, o) { return { t: 'varrow', x: x, y1: y1, y2: y2, color: (o && o.color) || GREY, at: at, out: (o || {}).out } }
  function harrow(x1, x2, y, s, color, at, o) { return { t: 'harrow', x1: x1, x2: x2, y: y, s: s || '', color: color || GREY, at: at, out: (o || {}).out } }
  function line2(x1, y1, x2, y2, at, o) { return { t: 'seg', x1: x1, y1: y1, x2: x2, y2: y2, color: (o && o.color) || GREY, sw: 5, at: at, out: (o || {}).out } }
  function cross(x, y, at, o) {
    var html = '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M12 12 L68 68 M68 12 L12 68" fill="none" stroke="' + RED + '" stroke-width="10" stroke-linecap="round"/>'
    return svg(x - 40, y - 40, 80, 80, html, at, { draw: true, dur: 0.4, out: (o || {}).out })
  }
  function stamp(x, y, s, at, o) { return { t: 'stamp', x: x, y: y, s: s, color: (o && o.color) || RED, size: (o && o.size) || 56, rot: -5, at: at, out: o && o.out } }
  function check(x, y, at, o) { return { t: 'check', x: x, y: y, at: at, sfx: o && o.sfx, out: o && o.out } }

  /* ===== 算式：一个记号一个元素 =====
   * toks：数字 / 运算符串；'()' = 括号空（两个括号 + 中间待填框 slot，id = o.slot）；'B' / 'B:色' = 方框 □。
   * 返回 { els, xs（每个记号中心 x）, w }。o.ats[i] 单个记号的出现时间，o.colors[i] 颜色。 */
  function EQ(cx, y, toks, at, o) {
    o = o || {}
    var S = o.size || 80
    var ws = toks.map(function (t) {
      if (t === '()') return 1.75 * S
      if (t[0] === 'B') return 0.95 * S
      if (/^[0-9]+$/.test(t)) return 0.56 * S * t.length
      return 0.62 * S
    })
    var gap = 0.26 * S
    var W = ws.reduce(function (a, b) { return a + b }, 0) + gap * (toks.length - 1)
    var x = cx - W / 2, xs = [], els = [], boxes = []
    toks.forEach(function (t, i) {
      var c = x + ws[i] / 2
      xs.push(c)
      var a = o.ats && o.ats[i] != null ? o.ats[i] : at
      var col = (o.colors && o.colors[i]) || INK
      if (t === '()') {
        els.push({ t: 'txt', x: c - 0.68 * S, y: y, s: '(', size: S, font: 'num', color: col, at: a, overlapOk: true })
        els.push({ t: 'slot', id: o.slot, x: c, y: y, size: Math.round(0.95 * S), at: a })
        els.push({ t: 'txt', x: c + 0.68 * S, y: y, s: ')', size: S, font: 'num', color: col, at: a, overlapOk: true })
      } else if (t[0] === 'B') {
        var bc = t.split(':')[1] || GREY, bs = Math.round(0.86 * S)
        var bx = svg(c - bs / 2, y - bs / 2, bs, bs, '<rect x="4" y="4" width="' + (bs - 8) + '" height="' + (bs - 8) + '" rx="8" fill="#fffdf6" stroke="' + bc + '" stroke-width="6"/>', a, { glow: o.glows && o.glows[i] })
        els.push(bx); boxes.push({ x: c, y: y, el: bx })
      } else {
        els.push({ t: 'txt', id: o.p ? o.p + i : undefined, x: c, y: y, s: t, size: S, font: 'num', color: col, at: a, overlapOk: true, glow: o.glows && o.glows[i] })
      }
      x += ws[i] + gap
    })
    return { els: els, xs: xs, w: W, boxes: boxes }
  }
  /* 方框里写数 */
  function inBox(x, y, s, color, at, size) { return { t: 'txt', x: x, y: y, s: s, size: size || 64, font: 'num', color: color || BLUE, at: at, overlapOk: true } }

  /* ===== 数轴：x0 起，0～n，每格 step ===== */
  function NL(x0, y, n, step, at) {
    var w = n * step + 40
    var p = '<line x1="10" y1="30" x2="' + (w - 6) + '" y2="30" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M' + (w - 22) + ' 18 L' + (w - 4) + ' 30 L' + (w - 22) + ' 42" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>'
    for (var k = 0; k <= n; k++) p += '<line x1="' + (20 + k * step) + '" y1="16" x2="' + (20 + k * step) + '" y2="44" stroke="' + INK + '" stroke-width="4"/>'
    var els = [svg(x0 - 20, y - 30, w, 60, p, at)]
    for (var j = 0; j <= n; j++) els.push(lbl(x0 + j * step, y + 58, String(j), GREY, at, { size: 36, font: 'num', id: 'nl' + j }))
    return { els: els, x: function (k) { return x0 + k * step } }
  }
  /* 数轴上一段涂色 */
  function seg(nl, a, b, y, color, at, o) {
    var x1 = nl.x(a) - 14, x2 = nl.x(b) + 14
    return svg(x1, y - 16, x2 - x1, 32, '<rect x="0" y="0" width="' + (x2 - x1) + '" height="32" rx="16" fill="' + color + '" opacity="0.55"/>', at, { anim: 'wipe', out: o && o.out })
  }
  function dot(x, y, r, color, at, o) {
    return svg(x - r - 4, y - r - 4, 2 * r + 8, 2 * r + 8, '<circle cx="' + (r + 4) + '" cy="' + (r + 4) + '" r="' + r + '" fill="' + color + '"/>', at, { glow: o && o.glow, anim: 'pop' })
  }
  /* 数字卡片一排 */
  function cards(cx, y, ns, at, o) {
    o = o || {}
    var step = o.step || 130, x0 = cx - (ns.length - 1) * step / 2
    return ns.map(function (n, i) { return { t: 'dcard', x: x0 + i * step, y: y, s: String(n), size: o.size || 110, color: (o.colors && o.colors[i]) || INK, at: Array.isArray(at) && Array.isArray(at[0]) ? at[i] : at, glow: o.glows && o.glows[i], dim: o.dims && o.dims[i] } })
  }

  var S = []

  /* ---------- 0 开场 ---------- */
  var e0 = EQ(960, 620, ['7', '+', '()', '=', '16'], [1, '括号里填几'], { slot: 'q0', size: 90 })
  S.push({
    tag: null,
    beats: [
      B('小朋友，你好！', '小朋友，你好！', { pitch: '+5Hz' }),
      B('今天，我们来学括号里填几！', '今天，我们来学括号里填几！')
    ],
    els: [
      { t: 'txt', x: 960, y: 230, s: '奥数 · 数与计算', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 370, s: '括号里填几', size: 110, at: [0, 0.2] }
    ].concat(e0.els)
  })

  /* ---------- 1 先想一想：一个一个试 ---------- */
  var e1 = EQ(520, 290, ['7', '+', '()', '=', '16'], [0, '七加括号'], { slot: 'q1', size: 84 })
  var e1b = EQ(1430, 330, ['()', '−', '6', '−', '5', '=', '5'], [3, '括号减六'], { slot: 'q1b', size: 72 })
  S.push({
    tag: '先想一想',
    beats: [
      B('7 + (　) = 16，括号里填几？', '七加括号，等于十六，括号里填几？', { rate: '-6%' }),
      B('一个一个试：填 5，7 + 5 = 12，小了；', '一个一个试：填五，七加五，等于十二，小了；'),
      B('填 9，7 + 9 = 16，对了！', '填九，七加九，等于十六，对了！', { pitch: '+5Hz' }),
      B('可要是 (　) − 6 − 5 = 5 呢？', '可要是，括号减六，再减五，等于五呢？', { rate: '-6%' }),
      B('一个一个试，太慢了！有更快的办法吗？', '一个一个试，太慢了！有更快的办法吗？', { pitch: '+5Hz', pause: 0.6 })
    ],
    els: e1.els.concat([
      lbl(520, 430, '填 5：7 + 5 = 12，小了', GREY, [1, '填五'], { size: 46 }),
      lbl(520, 540, '填 9：7 + 9 = 16', BLUE, [2, '填九'], { size: 46 }),
      check(800, 535, [2, '对了']),
      fill('q1', [2, '对了'], '9'),
      line2(1000, 200, 1000, 760, [3, 0])
    ]).concat(e1b.els).concat([
      lbl(1430, 480, '填 1？填 2？……', GREY, [4, '一个一个试'], { size: 46 }),
      stamp(1430, 620, '太慢了！', [4, '太慢了'], { color: ORANGE }),
      lbl(1430, 760, '更快的办法？', RED, [4, '更快'], { size: 50 })
    ])
  })

  /* ---------- 2 知识地图 ---------- */
  var MX = [370, 960, 1550]
  var SIT = ['有 =，只填一个数', '有 > 或 <', '几个数填进 □']
  var MOV = ['① 加减互逆', '② 不等号先当等号', '③ 凑成和相等']
  var MC = [BLUE, RED, GREEN]
  function mapEls(at, lit) {
    var e = [node(960, 215, 400, '括号里填几', INK, at, { size: 48 })]
    var sits = [], movs = []
    var kw = [[0, '有等号'], [1, '大于号'], [2, '方框']]
    for (var i = 0; i < 3; i++) {
      var a = lit ? at : kw[i]
      e.push(line2(960, 257, MX[i], 365, a))
      var sn = node(MX[i], 405, 440, SIT[i], MC[i], a, { size: 40 }); sits.push(sn); e.push(sn)
      e.push(flowArrow(MX[i], 450, 540, lit ? at : [kw[i][0], kw[i][1], 0.8]))
      var mn = node(MX[i], 590, 460, MOV[i], MC[i], lit ? at : [kw[i][0], kw[i][1], 0.8], { size: 42 }); movs.push(mn); e.push(mn)
    }
    e.sits = sits; e.movs = movs
    return e
  }
  S.push({
    tag: '今天学什么',
    beats: [
      B('括号里填几，有三种情况：有等号，只填一个数；', '括号里填几，有三种情况：有等号，只填一个数；'),
      B('有大于号、小于号；', '有大于号、小于号；'),
      B('还有，几个数一起填进方框。', '还有，几个数一起填进方框。'),
      B('每种一招，我们一招一招来学！', '每种一招，我们一招一招来学！', { pause: 0.4 })
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 第一招：加减互逆（7 + (　) = 16） ---------- */
  var e3 = EQ(540, 260, ['7', '+', '()', '=', '16'], [0, '还是'], { slot: 'q3', size: 80 })
  var dots3 = ''
  for (var d = 0; d < 16; d++) dots3 += '<circle cx="' + (24 + d * 50) + '" cy="24" r="19" fill="' + (d < 7 ? BLUE : ORANGE) + '"/>'
  var dots7 = '', dots9 = ''
  for (var d2 = 0; d2 < 16; d2++) (d2 < 7 ? (dots7 += '<circle cx="' + (24 + d2 * 50) + '" cy="24" r="19" fill="' + BLUE + '"/>') : (dots9 += '<circle cx="' + (24 + d2 * 50) + '" cy="24" r="19" fill="' + ORANGE + '"/>'))
  var TX = 1480
  S.push({
    tag: '第一招 | 加减互逆',
    beats: [
      B('第一招：加减互逆。还是 7 + (　) = 16。', '第一招，加减互逆。还是七加括号，等于十六。'),
      B('加法和减法，是反过来的。', '加法和减法，是反过来的。'),
      B('7 和括号里的数合起来，是 16；', '七和括号里的数，合起来是十六；'),
      B('16 去掉 7，剩下的就是它：16 − 7 = 9。', '十六去掉七，剩下的就是它：十六减七，等于九。'),
      B('验一验：7 + 9 = 16，对了！', '验一验：七加九，等于十六，对了！', { pause: 0.6 }),
      B('不知道加数：和 − 另一个加数；', '不知道加数，就用和，减另一个加数；'),
      B('被减数：差 + 减数；减数：被减数 − 差。', '不知道被减数，用差加减数；不知道减数，用被减数减差。', { pause: 1 })
    ],
    els: [
      lbl(960, 200, '第一招：加减互逆', BLUE, [0, '第一招'], { size: 40 })
    ].concat(e3.els).concat([
      svg(140, 406, 800, 48, dots7, [2, '七和'], { anim: 'fade' }),
      svg(140, 406, 800, 48, dots9, [2, '合起来'], { anim: 'fade', glow: [3, '剩下的'] }),
      lbl(314, 370, '7', BLUE, [2, '七和'], { size: 50, font: 'num' }),
      lbl(714, 370, '？', ORANGE, [2, '合起来'], { size: 50, out: [3, '等于九'] }),
      lbl(714, 370, '9', ORANGE, [3, '等于九'], { size: 50, font: 'num' }),
      { t: 'brace', x: 540, y: 490, w: 800, label: '16', color: GREY, at: [2, '十六'] },
      lbl(540, 620, '16 − 7 = 9', BLUE, [3, '十六减七'], { size: 64, font: 'num' }),
      fill('q3', [3, '等于九'], '9'),
      stamp(540, 760, '7 + 9 = 16 ✓', [4, '对了']),
      /* 判断：括号里是谁 */
      node(TX, 250, 380, '(　) 是谁？', INK, [5, '不知道'], { size: 40 }),
      node(TX - 210, 390, 260, '是加数', BLUE, [5, '加数'], { size: 38 }),
      harrow(TX - 70, TX + 20, 390, '', GREY, [5, '和']),
      lbl(TX + 190, 390, '和 − 另一个加数', BLUE, [5, '和'], { size: 40 }),
      node(TX - 210, 520, 260, '是被减数', RED, [6, '被减数'], { size: 38 }),
      harrow(TX - 70, TX + 20, 520, '', GREY, [6, '差加']),
      lbl(TX + 190, 520, '差 + 减数', RED, [6, '差加'], { size: 40 }),
      node(TX - 210, 650, 260, '是减数', GREEN, [6, '不知道减数'], { size: 38 }),
      harrow(TX - 70, TX + 20, 650, '', GREY, [6, '被减数减差']),
      lbl(TX + 190, 650, '被减数 − 差', GREEN, [6, '被减数减差'], { size: 40 })
    ])
  })

  /* ---------- 4 第一招：能算的先算（17 − (　) = 15 − 8） ---------- */
  var e4 = EQ(960, 290, ['17', '−', '()', '=', '15', '−', '8'], [0, '十七'], { slot: 'q4', size: 84, glows: { 4: [1, '右边'], 5: [1, '右边'], 6: [1, '右边'] } })
  var e4b = EQ(960, 520, ['17', '−', '()', '=', '7'], [2, '变成'], { slot: 'q4b', size: 84, colors: { 4: BLUE } })
  var bx4 = (e4.xs[4] + e4.xs[6]) / 2
  S.push({
    tag: '第一招 | 能算的先算',
    beats: [
      B('17 − (　) = 15 − 8，括号里填几？', '十七减括号，等于十五减八，括号里填几？', { rate: '-6%' }),
      B('右边能算，先算出来：15 − 8 = 7。', '右边能算，先算出来：十五减八，等于七。'),
      B('式子变成 17 − (　) = 7。', '式子就变成：十七减括号，等于七。'),
      B('括号是减数：被减数 − 差，17 − 7 = 10。', '括号是减数：被减数减差，十七减七，等于十。'),
      B('验一验：17 − 10 = 7，对了！', '验一验：十七减十，等于七，对了！', { pause: 1 })
    ],
    els: e4.els.concat([
      { t: 'brace', x: bx4, y: 350, w: e4.xs[6] - e4.xs[4] + 110, label: '= 7', color: BLUE, at: [1, '等于七'] }
    ]).concat(e4b.els).concat([
      lbl(960, 660, '被减数 − 差：17 − 7 = 10', GREEN, [3, '被减数减差'], { size: 52 }),
      fill('q4b', [3, '等于十'], '10'),
      fill('q4', [3, '等于十', 0.3], '10'),
      stamp(960, 790, '17 − 10 = 7 ✓', [4, '对了'])
    ])
  })

  /* ---------- 5 第一招：倒着想（(　) − 6 − 5 = 5，揭晓悬念） ---------- */
  var e5 = EQ(960, 270, ['()', '−', '6', '−', '5', '=', '5'], [0, '回到'], { slot: 'q5', size: 80 })
  var CX5 = [480, 960, 1440], CY5 = 470
  S.push({
    tag: '第一招 | 倒着想',
    beats: [
      B('回到刚才那道：(　) − 6 − 5 = 5。', '回到刚才那道：括号减六，再减五，等于五。'),
      B('从最后一步倒着想：最后减了 5，等于 5，', '从最后一步倒着想：最后减了五，等于五，'),
      B('减之前就是 5 + 5 = 10。', '减之前，就是五加五，等于十。'),
      B('再倒一步：减了 6 等于 10，减之前是 10 + 6 = 16。', '再倒一步：减了六，等于十；减之前，是十加六，等于十六。'),
      B('减了就加回来：括号里填 16！', '减了就加回来：括号里填十六！', { pitch: '+5Hz' }),
      B('验一验：16 − 6 − 5 = 5，对了！', '验一验：十六减六，再减五，等于五，对了！', { pause: 1 })
    ],
    els: e5.els.concat([
      { t: 'slot', id: 'q5b', x: CX5[0], y: CY5, size: 110, at: [1, '倒着想'] },
      lbl(CX5[2], CY5, '5', INK, [1, '倒着想'], { size: 90, font: 'num' }),
      harrow(CX5[0] + 90, CX5[1] - 90, CY5 - 60, '− 6', GREY, [1, '倒着想']),
      harrow(CX5[1] + 90, CX5[2] - 90, CY5 - 60, '− 5', GREY, [1, '倒着想']),
      harrow(CX5[2] - 90, CX5[1] + 90, CY5 + 40, '+ 5', RED, [1, '最后减了']),
      lbl(CX5[1], CY5, '10', BLUE, [2, '等于十'], { size: 90, font: 'num' }),
      lbl(CX5[1], CY5 + 150, '5 + 5 = 10', BLUE, [2, '五加五'], { size: 46, font: 'num' }),
      harrow(CX5[1] - 90, CX5[0] + 90, CY5 + 40, '+ 6', RED, [3, '再倒一步']),
      lbl(CX5[0], CY5 + 150, '10 + 6 = 16', BLUE, [3, '十加六'], { size: 46, font: 'num' }),
      fill('q5b', [3, '等于十六'], '16'),
      fill('q5', [4, '十六'], '16'),
      lbl(960, 740, '加了几就减回去，减了几就加回来', GREEN, [4, '加回来'], { size: 46 }),
      stamp(960, 830, '16 − 6 − 5 = 5 ✓', [5, '对了'], { size: 50 })
    ])
  })

  /* ---------- 6 第一招 你来试：18 − (　) − 6 = 4 + 5 ---------- */
  var e6 = EQ(960, 290, ['18', '−', '()', '−', '6', '=', '4', '+', '5'], [0, '你来试'], { slot: 'q6', size: 84 })
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('你来试：18 − (　) − 6 = 4 + 5。', '你来试：十八减括号，再减六，等于四加五。', { rate: '-6%' }),
      B('想一想。', '想一想。', { pause: 5 }),
      B('先算右边：4 + 5 = 9；倒着想：9 + 6 = 15。', '先算右边：四加五，等于九；再倒着想：最后减了六，前面就是九加六，等于十五。'),
      B('18 − (　) = 15，括号是减数：18 − 15 = 3。', '十八减括号，等于十五，括号是减数：十八减十五，等于三。'),
      B('验一验：18 − 3 − 6 = 9，对了！', '验一验：十八减三减六，等于九，对了！', { pause: 1 })
    ],
    els: e6.els.concat([
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q6' },
      lbl(960, 420, '先算右边：4 + 5 = 9', GREY, [2, '先算'], { size: 46 }),
      lbl(960, 510, '倒着想：9 + 6 = 15', RED, [2, '九加六'], { size: 46 }),
      lbl(960, 600, '减数：18 − 15 = 3', GREEN, [3, '十八减十五'], { size: 46 }),
      fill('q6', [3, '等于三'], '3'),
      stamp(960, 740, '18 − 3 − 6 = 9 ✓', [4, '对了'])
    ])
  })

  /* ---------- 7 第二招：不等号先当等号（11 − (　) > 4） ---------- */
  var e7 = EQ(540, 280, ['11', '−', '()', '>', '4'], [0, '十一'], { slot: 'q7', size: 84 })
  var nl7 = NL(130, 560, 11, 74, [4, '再想'])
  var FX = 1450
  S.push({
    tag: '第二招 | 不等号先当等号',
    beats: [
      B('11 − (　) > 4，括号里最大能填几？', '十一减括号，大于四，括号里最大能填几？', { rate: '-6%' }),
      B('填 1 可以，填 2 也可以……能填的数不止一个！', '填一，可以；填二，也可以……能填的数，不止一个！', { pitch: '+5Hz' }),
      B('直接倒着推，推不出来。第二招：不等号先当等号。', '直接倒着推，推不出来了。第二招：不等号，先当等号。'),
      B('先当成 =：11 − (　) = 4，括号是 7。', '先把大于号当成等号：十一减括号，等于四，括号是七。'),
      B('再想：减去的越多，剩下的越小。', '再想：减去的越多，剩下的越小。'),
      B('要比 4 大，括号就要比 7 小：最大填 6！', '要比四大，括号就要比七小：最大填六！', { pitch: '+5Hz' }),
      B('小心，不是 8！11 − 8 = 3，比 4 小了。', '小心，不是八！十一减八，等于三，比四小了。', { pitch: '+5Hz', pause: 1 })
    ],
    els: [
      lbl(960, 200, '第二招：不等号先当等号', RED, [2, '第二招'], { size: 40 })
    ].concat(e7.els).concat([
      lbl(540, 410, '填 1 ✓  填 2 ✓  填 3 ✓ ……', GREY, [1, '填一'], { size: 46, out: [3, 0] }),
      lbl(540, 410, '当成 =：11 − 7 = 4', ORANGE, [3, '当成等号'], { size: 50 })
    ]).concat(nl7.els).concat([
      { t: 'ring', x: nl7.x(7), y: 618, r: 34, color: ORANGE, at: [3, '括号是七'] },
      seg(nl7, 0, 6, 560, GREEN, [5, '最大填六']),
      lbl(nl7.x(3), 500, '能填', GREEN, [5, '最大填六'], { size: 40 }),
      dot(nl7.x(6), 560, 16, GREEN, [5, '最大填六'], { glow: [5, '最大填六', 0.2] }),
      cross(nl7.x(8), 618, [6, '不是八']),
      stamp(540, 790, '最大填 6', [5, '最大填六', 0.4]),
      fill('q7', [5, '最大填六', 0.4], '6'),
      /* 判断小流程 */
      node(FX, 250, 360, '有 > 或 <', RED, [2, '不等号'], { size: 38 }),
      flowArrow(FX, 290, 345, [3, 0]),
      node(FX, 385, 520, '先当成 =，求出那个数', ORANGE, [3, '当成等号'], { size: 36 }),
      flowArrow(FX, 424, 480, [4, 0]),
      node(FX, 520, 520, '(　) 变大，式子怎么变？', INK, [4, '再想'], { size: 36, glow: [4, '越小'] }),
      flowArrow(FX, 559, 615, [5, 0]),
      node(FX, 655, 520, '往对的一边挪一个', GREEN, [5, '要比四大'], { size: 36, glow: [5, '最大填六'] })
    ])
  })

  /* ---------- 8 第二招：往大挪（15 < 12 + (　)，最小） ---------- */
  var e8 = EQ(540, 280, ['15', '<', '12', '+', '()'], [0, '再看'], { slot: 'q8', size: 84 })
  var nl8 = NL(150, 540, 8, 92, [1, '当成等号'])
  S.push({
    tag: '第二招 | 往大挪一个',
    beats: [
      B('再看这道：15 < 12 + (　)，最小能填几？', '再看这道：十五，小于十二加括号，最小能填几？', { rate: '-6%' }),
      B('先当成 =：12 + (　) = 15，括号是 3。', '先当成等号：十二加括号，等于十五，括号是三。'),
      B('加上的越大，式子越大，要比 15 大：最小填 4！', '加上的越大，式子就越大；要比十五大，最小填四！', { pitch: '+5Hz', pause: 0.6 }),
      B('加数、被减数变大，式子变大；减数变大，变小。', '记住：加数、被减数变大，式子变大；减数变大，式子变小。', { pause: 1 })
    ],
    els: e8.els.concat([
      lbl(540, 410, '当成 =：12 + 3 = 15', ORANGE, [1, '当成等号'], { size: 50 })
    ]).concat(nl8.els).concat([
      { t: 'ring', x: nl8.x(3), y: 598, r: 34, color: ORANGE, at: [1, '括号是三'] },
      seg(nl8, 4, 8, 540, GREEN, [2, '最小填四']),
      dot(nl8.x(4), 540, 16, GREEN, [2, '最小填四'], { glow: [2, '最小填四', 0.2] }),
      lbl(nl8.x(6), 480, '能填 →', GREEN, [2, '最小填四'], { size: 40 }),
      fill('q8', [2, '最小填四'], '4'),
      stamp(540, 780, '最小填 4', [2, '最小填四', 0.4]),
      node(1460, 330, 600, '加数变大 → 式子变大', BLUE, [3, '加数'], { size: 36 }),
      node(1460, 450, 600, '被减数变大 → 式子变大', BLUE, [3, '被减数'], { size: 36 }),
      node(1460, 600, 600, '减数变大 → 式子变小', RED, [3, '减数变大'], { size: 36 })
    ])
  })

  /* ---------- 9 第二招 你来试：(　) − 8 < 11 + 9 ---------- */
  var e9 = EQ(960, 290, ['()', '−', '8', '<', '11', '+', '9'], [0, '你来试'], { slot: 'q9', size: 84 })
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('你来试：(　) − 8 < 11 + 9，最大能填几？', '你来试：括号减八，小于十一加九，括号里最大能填几？', { rate: '-6%' }),
      B('想一想。', '想一想。', { pause: 5 }),
      B('先算右边：11 + 9 = 20。当成 =：(　) − 8 = 20，', '先算右边：十一加九，等于二十。当成等号：括号减八，等于二十；'),
      B('括号是被减数：20 + 8 = 28。', '括号是被减数：二十加八，等于二十八。'),
      B('被减数越大，式子越大；要比 20 小，就得比 28 小：', '被减数越大，式子越大；要比二十小，括号就要比二十八小：'),
      B('最大填 27！27 − 8 = 19，比 20 小。', '最大填二十七！二十七减八，等于十九，比二十小。', { pitch: '+5Hz', pause: 1 })
    ],
    els: e9.els.concat([
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q9' },
      lbl(960, 420, '先算右边：11 + 9 = 20', GREY, [2, '先算'], { size: 46 }),
      lbl(960, 510, '当成 =：20 + 8 = 28', ORANGE, [3, '二十加八'], { size: 46 }),
      lbl(960, 600, '被减数变大 → 式子变大，往小挪一个', RED, [4, '被减数越大'], { size: 44 }),
      fill('q9', [5, '最大填'], '27'),
      stamp(960, 740, '最大填 27', [5, '最大填', 0.3])
    ])
  })

  /* ---------- 10 第三招：凑成和相等（6、7、8、9，等号后面 8） ---------- */
  var e10 = EQ(560, 420, ['B:' + BLUE, '+', 'B:' + BLUE, '−', 'B:' + ORANGE, '=', '8'], [0, '填进'], { size: 90, colors: { 6: ORANGE } })
  var e10b = EQ(560, 620, ['B:' + BLUE, '+', 'B:' + BLUE, '=', 'B:' + ORANGE, '+', 'B:' + ORANGE], [3, '变成加'], { size: 80 })
  var c10 = cards(560, 250, [6, 7, 8, 9], [0, '六、七'], { size: 100, step: 120 })
  S.push({
    tag: '第三招 | 凑成和相等',
    beats: [
      B('把 6、7、8、9 填进 □ + □ − □ = □，', '把六、七、八、九，填进这四个方框，每个用一次。', { rate: '-6%' }),
      B('等号后面是 8，减号后面填几？', '等号后面是八，减号后面填几？', { rate: '-6%' }),
      B('一个一个试，填法太多了！第三招：凑成和相等。', '一个一个试，填法太多了！第三招：凑成和相等。', { pitch: '+5Hz' }),
      B('减掉的数挪到右边变成加：□ + □ = □ + □！', '把减掉的数，挪到右边变成加：两组的和，一样大！', { pitch: '+5Hz' }),
      B('找和一样大的两组：6 + 9 = 15，7 + 8 = 15。', '找和一样大的两组：六加九，十五；七加八，也是十五。'),
      B('减号后面和等号后面是一组：8 和 7 一组，', '减号后面和等号后面，是一组：八和七，一组；'),
      B('减号后面填 7！6 + 9 − 7 = 8，对了！', '减号后面填七！六加九减七，等于八，对了！', { pause: 1 })
    ],
    els: [
      lbl(1450, 200, '第三招：凑成和相等', GREEN, [2, '第三招'], { size: 40 })
    ].concat(c10).concat(e10.els).concat([
      harrow(e10.xs[4], e10.xs[6] - 40, 520, '挪过去', ORANGE, [3, '挪到']),
    ]).concat(e10b.els).concat([
      lbl(1450, 330, '6 + 9 = 15', BLUE, [4, '六加九'], { size: 64, font: 'num' }),
      lbl(1450, 440, '7 + 8 = 15', ORANGE, [4, '七加八'], { size: 64, font: 'num' }),
      lbl(1450, 560, '8 和 7 一组', ORANGE, [5, '八和七'], { size: 50 }),
      inBox(e10.xs[0], 420, '6', BLUE, [6, '六加九'], 66),
      inBox(e10.xs[2], 420, '9', BLUE, [6, '六加九'], 66),
      inBox(e10.xs[4], 420, '7', ORANGE, [6, '填七'], 66),
      stamp(1450, 720, '减号后面填 7', [6, '填七', 0.3])
    ])
  })

  /* ---------- 11 第三招 你来试：6、8、15、17，等号后面 15 ---------- */
  var e11 = EQ(960, 430, ['B:' + GREY, '+', 'B:' + GREY, '−', '()', '=', '15'], [0, '填进'], { size: 86, slot: 'q11' })
  S.push({
    tag: '第三招 | 你来试',
    beats: [
      B('你来试：6、8、15、17 填进 □ + □ − □ = □，', '你来试：六、八、十五、十七，填进这四个方框；', { rate: '-6%' }),
      B('等号后面已经填了 15，减号后面填几？', '等号后面已经填了十五，减号后面填几？', { rate: '-6%' }),
      B('想一想。', '想一想。', { pause: 5 }),
      B('找和一样大的两组：6 + 17 = 23，8 + 15 = 23。', '找和一样大的两组：六加十七，二十三；八加十五，也是二十三。'),
      B('15 和 8 一组，减号后面填 8。', '十五和八一组，减号后面填八。'),
      B('验一验：6 + 17 − 8 = 15，对了！', '验一验：六加十七减八，等于十五，对了！', { pause: 1 })
    ],
    els: cards(960, 250, [6, 8, 15, 17], [0, '六、八'], { size: 100, step: 140 }).concat(e11.els).concat([
      { t: 'think', x: 960, y: 790, at: [2, '想一想', 0.5], from: 5, pulse: 'q11' },
      lbl(560, 600, '6 + 17 = 23', BLUE, [3, '六加十七'], { size: 60, font: 'num' }),
      lbl(1360, 600, '8 + 15 = 23', ORANGE, [3, '八加十五'], { size: 60, font: 'num' }),
      inBox(e11.xs[0], 430, '6', BLUE, [5, '验一验'], 60),
      inBox(e11.xs[2], 430, '17', BLUE, [5, '验一验'], 52),
      fill('q11', [4, '填八'], '8'),
      stamp(960, 760, '6 + 17 − 8 = 15 ✓', [5, '对了'])
    ])
  })

  /* ---------- 12 挑战：三道题各用哪一招 ---------- */
  var KY = [270, 410, 550]
  var c1 = EQ(760, KY[0], ['30', '−', '()', '=', '13', '+', '5'], [0, '三道题'], { slot: 'k1', size: 62 })
  var c2 = EQ(760, KY[1], ['17', '−', '9', '+', '()', '>', '15', '+', '3', '−', '7'], [0, '三道题', 0.15], { slot: 'k2', size: 62 })
  var c3 = EQ(760, KY[2], ['B:' + GREY, '+', 'B:' + GREY, '−', '()', '=', '9'], [0, '三道题', 0.3], { slot: 'k3', size: 62 })
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('挑战：三道题，各用哪一招？', '挑战：三道题，各用哪一招？', { rate: '-6%' }),
      B('第二道问最小，第三道从五个数里挑四个。', '第二道问最小能填几；第三道，从五个数里挑四个。', { rate: '-6%', pause: 5 }),
      B('① 有等号，加减互逆：右边 18，30 − 18 = 12。', '第一道，有等号，加减互逆：右边是十八，三十减十八，等于十二。'),
      B('② 先当等号：8 + (　) = 11，是 3，最小填 4。', '第二道，先当等号：八加括号等于十一，是三；加的越多越大，最小填四。'),
      B('③ 凑成和相等：3 + 11 = 5 + 9，6 用不上；', '第三道，凑成和相等：三加十一，等于五加九，六用不上；'),
      B('9 和 5 一组，减号后面填 5！', '九和五一组，减号后面填五！', { pitch: '+5Hz', pause: 1 })
    ],
    els: [
      lbl(170, KY[0], '①', GREY, [0, '三道题'], { size: 50, font: 'kai' }),
      lbl(170, KY[1], '②', GREY, [0, '三道题', 0.15], { size: 50, font: 'kai' }),
      lbl(170, KY[2], '③', GREY, [0, '三道题', 0.3], { size: 50, font: 'kai' }),
      lbl(1560, KY[1], '最小填几？', GREY, [0, '三道题', 0.15], { size: 40 }),
      lbl(1560, KY[2] - 10, '3、5、6、9、11', GREY, [0, '三道题', 0.3], { size: 40, font: 'num' }),
      lbl(1560, KY[2] + 40, '挑 4 个', GREY, [0, '三道题', 0.3], { size: 34 })
    ].concat(c1.els).concat(c2.els).concat(c3.els).concat([
      { t: 'think', x: 960, y: 790, at: [1, '挑四个', 0.4], from: 5 },
      lbl(1560, KY[0], '加减互逆', BLUE, [2, '加减互逆'], { size: 44 }),
      fill('k1', [2, '等于十二'], '12'),
      lbl(1560, KY[1] + 50, '先当等号', RED, [3, '先当等号'], { size: 40 }),
      fill('k2', [3, '最小填四'], '4'),
      lbl(760, 690, '3 + 11 = 5 + 9 = 14', GREEN, [4, '三加十一'], { size: 50, font: 'num' }),
      inBox(c3.xs[0], KY[2], '3', GREEN, [5, '减号后面'], 46),
      inBox(c3.xs[2], KY[2], '11', GREEN, [5, '减号后面'], 40),
      fill('k3', [5, '填五'], '5'),
      stamp(1500, 760, '12 · 4 · 5', [5, '填五', 0.3], { size: 60 })
    ])
  })

  /* ---------- 13 口诀（讲解页原文） ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      B('记住这句口诀：', '记住这句口诀：'),
      B('能算先算，倒着去想，加了减回减了加；', '能算先算，倒着去想，加了减回，减了加；', { rate: '-15%' }),
      B('不等号先当等号，再往大小挪一挪；', '不等号先当等号，再往大小挪一挪；', { rate: '-15%' }),
      B('□ + □ − □ = □，和相等的找两组。', '方框加方框，减方框，等于方框，和相等的，找两组。', { rate: '-15%' })
    ],
    els: [
      { t: 'paper', x: 960, y: 490, w: 1560, h: 520, at: 0 },
      { t: 'chant', x: 960, y: 350, s: '能算先算，倒着去想，加了减回减了加；', color: BLUE, size: 58, at: 1 },
      { t: 'chant', x: 960, y: 490, s: '不等号先当等号，再往大小挪一挪；', color: RED, size: 58, at: 2 },
      { t: 'chant', x: 960, y: 630, s: '□ + □ − □ = □，和相等的找两组。', color: GREEN, size: 58, at: 3 }
    ]
  })

  /* ---------- 14 结尾：地图全亮 + 拓展想一想（lesson.think，只问不答） ---------- */
  var e14 = mapEls(0, true)
  var ck14 = MX.map(function (x) { return check(x + 250, 590, 0, { sfx: false }) })
  S.push({
    tag: '今天学会了',
    beats: [
      B('三招：加减互逆、不等号先当等号、凑成和相等！', '今天学会了三招：加减互逆，不等号先当等号，凑成和相等！', { pitch: '+5Hz' }),
      B('想一想：13 − (　) > (　) + 5，', '想一想：十三减括号，大于括号加五，', { rate: '-6%' }),
      B('两个括号里填同一个数，最大能填几？', '两个括号里，填同一个数，最大能填几？', { rate: '-6%', pause: 0.8 }),
      B('快去练习纸上试试吧！', '快去练习纸上，试试吧！')
    ],
    els: e14.concat(ck14).concat([
      lbl(960, 730, '13 − (　) > (　) + 5', RED, [1, '十三'], { size: 60, font: 'num', out: [3, 0] }),
      lbl(960, 820, '两个 (　) 填同一个数，最大能填几？', GREY, [2, '同一个'], { size: 44, out: [3, 0] }),
      { t: 'tape', x: 960, y: 780, s: '快去练习纸上试试吧！', size: 50, at: [3, '练习纸'] }
    ])
  })

  /* 讲完一招点亮知识地图的一枝 */
  function mapScene(n) {
    var e = mapEls(0, true)
    e.movs.forEach(function (m, k) {
      if (k === n - 1) { m.at = [0, '学会']; m.glow = [0, '学会', 0.3] }
      if (k >= n) { m.dim = 0; e.sits[k].dim = 0 }
    })
    for (var k = 0; k < n; k++) e.push(check(MX[k] + 250, 590, k === n - 1 ? [0, '学会', 0.3] : 0, { sfx: k === n - 1 ? undefined : false }))
    var say = [
      '第一招学会了！可要是中间不是等号，是大于号、小于号呢？',
      '两招学会了！可要是给你四个数，一起填进方框呢？',
      '三招都学会了！来个挑战！'
    ][n - 1]
    var sub = [
      '第一招学会了！可要是中间是大于号、小于号呢？',
      '两招学会了！可要是四个数一起填进方框呢？',
      '三招都学会了！来个挑战！'
    ][n - 1]
    return { tag: '括号里填几 | 学到哪了', beats: [B(sub, say, { pitch: '+5Hz', pause: 0.4 })], els: e }
  }
  /* 0 开场 1 先想一想 2 地图 3 加减互逆 4 先算 5 倒着想 6 你来试 | 7 第二招 8 往大挪 9 你来试 | 10 第三招 11 你来试 | 12 挑战 13 口诀 14 结尾 */
  S.splice(12, 0, mapScene(3))
  S.splice(10, 0, mapScene(2))
  S.splice(7, 0, mapScene(1))

  /* 封面 */
  var cv1 = EQ(560, 560, ['17', '−', '()', '=', '15', '−', '8'], 0, { slot: 'v1', size: 76 })
  var cv2 = EQ(1380, 560, ['11', '−', '()', '>', '4'], 0, { slot: 'v2', size: 76 })
  var cv3 = EQ(960, 740, ['6', '+', '9', '−', '7', '=', '8'], 0, { size: 76, colors: { 0: BLUE, 2: BLUE, 4: ORANGE, 6: ORANGE } })
  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 数与计算 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 270, s: '括号里填几', size: 110, at: 0 },
      { t: 'txt', x: 960, y: 405, s: '加减互逆 · 不等号先当等号 · 凑成和相等', size: 52, color: RED, font: 'kl', at: 0 }
    ].concat(cv1.els).concat(cv2.els).concat(cv3.els).concat([fill('v1', 0, '10'), fill('v2', 0, '6')])
  }

  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
