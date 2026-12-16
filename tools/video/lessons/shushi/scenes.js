/* 一下 01 竖式加减和改错 · 讲解视频分镜 v1（method，三招；拆题笔记 docs/xes-2ji/01-突破加减法算式.md）
 * 开场直接进题（不提上一课、结尾不预告）。
 * 先想一想（讲解页 hook）：19 + 12 横着算要分开想 → 上下摆好就是竖式；悬念：个位 9 + 2 = 11，只有一格怎么写？
 * 知识地图：加法个位满十 → ① 满十进一；减法个位不够减 → ② 借一当十；给了算好的竖式 → ③ 找错改错。
 * 第一招：19 + 12 = 31（揭晓悬念，标小 1）；小心（讲解页 pitfall）47 + 38 忘了小 1 写成 75，对的 85；
 *   十位又满十：68 + 57 = 125；你来试（jia L2 两位加一位）48 + 6 = 54，6 写在个位下面。
 * 第二招（冲突：减法不够减，进位用不上）：52 − 18 = 34（不能倒过来 8 − 2）；你来试（jian L2 整十数去减）50 − 23 = 27。
 * 第三招（冲突：不让你算，给了错的结果）：42 + 19 = 51 → 61 忘了进位；常见的错：52 − 18 = 44 忘借位、
 *   47 − 26 = 73 看错符号、63 − 17 = 54 个位倒着减；你来试（gai）73 − 28 = 55 → 45 忘了借位。
 * 挑战（zhao L3 两个算错）：36 + 28 = 64 ✓、91 − 35 = 66 ✗(56 忘借位)、76 + 59 = 135 ✓（十位又满十）、45 + 38 = 73 ✗(83 忘进位)。
 * 数都用 js/aoshu-topic-shushi.js 的 _test.calc 和 makeWrong 的错法公式核过。
 * 口诀（讲解页原文）→ 地图全亮 → 拓展想一想（lesson.think，只问不答）→ 去练习纸。
 * 读音：全片的「数」都是名词（数位、得数、减数、两个数）→ rd() 换「树」；「借一当十」晓晓本来读 dāng（tone.py 量过），加 polyOk。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'

  /* 读音：名词「数」→ 树；含「数」的句子自动带 tts */
  function rd(s) { return s.replace(/数/g, '树') }
  function B(sub, say, o) {
    var b = { sub: sub, say: say }
    if (o) Object.keys(o).forEach(function (k) { b[k] = o[k] })
    if (/数/.test(say)) b.tts = rd(say)
    if (/当十/.test(say)) b.polyOk = true /* 「借一当十」晓晓读 dāng（tone.py 量过是平调） */
    return b
  }

  function lbl(x, y, s, color, at, o) {
    o = o || {}
    return { t: 'txt', id: o.id, x: x, y: y, s: s, size: o.size || 40, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, glow2: o.glow2, dim: o.dim, overlapOk: o.overlapOk, move: o.move }
  }
  function fill(id, at, val) { return { t: 'fill', id: id, at: at, val: val } }
  function svg(x0, y0, w, h, html, at, o) {
    o = o || {}
    return { t: 'svg', x: x0 + w / 2, y: y0 + h / 2, w: w, h: h, html: html, at: at, out: o.out, draw: o.draw, dur: o.dur, glow: o.glow, anim: o.anim, dim: o.dim, overlapOk: o.overlapOk }
  }
  function node(cx, cy, w, text, color, at, o) {
    o = o || {}
    var fs = o.size || 40
    var h = fs + 34
    var html = '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="14" fill="#fffaf0" stroke="' + color + '" stroke-width="4"/>' +
      '<text x="' + w / 2 + '" y="' + (h / 2 + fs * 0.36) + '" font-family="KL" font-size="' + fs + '" text-anchor="middle" fill="' + INK + '">' + text + '</text>'
    return svg(cx - w / 2, cy - h / 2, w, h, html, at, { out: o.out, glow: o.glow, anim: 'pop', dim: o.dim })
  }
  function flowArrow(x, y1, y2, at, o) { return { t: 'varrow', x: x, y1: y1, y2: y2, color: GREY, at: at, out: (o || {}).out } }
  function line2(x1, y1, x2, y2, at, o) { return { t: 'seg', x1: x1, y1: y1, x2: x2, y2: y2, color: GREY, sw: 5, at: at, out: (o || {}).out } }
  function cross(x, y, at, o) {
    var html = '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M12 12 L68 68 M68 12 L12 68" fill="none" stroke="' + RED + '" stroke-width="10" stroke-linecap="round"/>'
    return svg(x - 40, y - 40, 80, 80, html, at, { draw: true, dur: 0.4, out: (o || {}).out })
  }
  function stamp(x, y, s, at, o) { return { t: 'stamp', x: x, y: y, s: s, color: (o && o.color) || RED, size: (o && o.size) || 56, rot: -5, at: at, out: o && o.out } }

  /* ===== 竖式 =====
   * X 个位列中心，Y 第一行中心；k 缩放。a、b 两行按数位右对齐；o.res 整行得数（o.resAt 出现）。
   * 数字 id：p + 'a' / 'b' / 'r' + 列号（0 个位、1 十位、2 百位）。 */
  function SS(X, Y, a, b, op, o) {
    o = o || {}
    var k = o.k || 1, CW = 120 * k, RH = 130 * k, FS = Math.round(110 * k)
    var cols = o.cols || 2, p = o.p || ''
    var y0 = Y, y1 = Y + RH, lineY = Y + RH + 66 * k, y2 = Y + 2 * RH + 36 * k
    var S = { X: X, k: k, CW: CW, y0: y0, y1: y1, y2: y2, lineY: lineY, p: p, cols: cols, els: [] }
    S.cx = function (c) { return X - c * CW }
    S.id = function (row, c) { return p + row + c }
    function digits(n, row, y, at, color) {
      var s = String(n)
      s.split('').forEach(function (d, i) {
        var c = s.length - 1 - i
        S.els.push({ t: 'txt', id: p + row + c, x: S.cx(c), y: y, s: d, size: FS, font: 'num', color: color || INK, at: at, overlapOk: true })
      })
    }
    if (o.hdr) {
      var names = ['个位', '十位', '百位']
      for (var c = 0; c < cols; c++) S.els.push(lbl(S.cx(c), Y - 115 * k, names[c], [BLUE, RED, GREY][c], o.hdrAt != null ? o.hdrAt : o.at, { size: Math.round(36 * k), font: 'kai', overlapOk: true }))
    }
    if (a != null) digits(a, 'a', y0, o.at)
    if (b != null) digits(b, 'b', y1, o.bAt != null ? o.bAt : o.at)
    S.els.push({ t: 'txt', id: p + 'op', x: X - cols * CW, y: y1, s: op === '+' ? '+' : '−', size: FS, font: 'num', color: INK, at: o.bAt != null ? o.bAt : o.at, overlapOk: true })
    S.els.push({ t: 'seg', x1: X - cols * CW - 55 * k, y1: lineY, x2: X + 65 * k, y2: lineY, color: INK, sw: Math.max(4, Math.round(7 * k)), at: o.lineAt != null ? o.lineAt : o.at })
    if (o.res != null) digits(o.res, 'r', y2, o.resAt != null ? o.resAt : o.at, o.resColor)
    return S
  }
  /* 得数的一位 */
  function rdig(S, c, d, at, o) {
    o = o || {}
    return { t: 'txt', id: o.id || S.p + 'r' + c, x: S.cx(c), y: S.y2, s: String(d), size: Math.round(110 * S.k), font: 'num', color: o.color || BLUE, at: at, out: o.out, glow: o.glow, overlapOk: true }
  }
  /* 进位的小 1：写在第二行这一列数字的右下角 */
  function carry(S, c, at, o) {
    o = o || {}
    return { t: 'txt', x: S.cx(c) + 50 * S.k, y: S.y1 + 46 * S.k, s: '1', size: Math.round(52 * S.k), font: 'num', color: RED, at: at, glow: o.glow, out: o.out, overlapOk: true }
  }
  /* 借位点：第一行十位数字头上 */
  function bdot(S, at, o) {
    o = o || {}
    var r = 12 * S.k
    return svg(S.cx(1) - r - 4, S.y0 - 64 * S.k - r - 4, 2 * r + 8, 2 * r + 8, '<circle cx="' + (r + 4) + '" cy="' + (r + 4) + '" r="' + r + '" fill="' + RED + '"/>', at, { glow: o.glow, overlapOk: true, anim: 'pop' })
  }
  function band(S, c, color, at, out) {
    return { t: 'band', x: S.cx(c), y: (S.y0 + S.y2) / 2, w: 112 * S.k, h: S.y2 - S.y0 + 130 * S.k, color: color, at: at, out: out }
  }
  function ringAt(S, row, c, at, o) {
    o = o || {}
    var y = row === 'a' ? S.y0 : row === 'b' ? S.y1 : S.y2
    return { t: 'ring', x: S.cx(c), y: y, r: o.r || 64 * S.k, color: o.color, at: at, out: o.out }
  }
  var ONES = 'rgba(63,127,196,0.14)', TENS = 'rgba(217,68,58,0.12)'

  var S = []

  /* ---------- 0 开场 ---------- */
  var s0 = SS(1050, 540, 47, 38, '+', { k: 0.62, at: [1, '竖式'], res: 85, resAt: [1, '改错'], resColor: BLUE })
  S.push({
    tag: null,
    beats: [
      B('小朋友，你好！', '小朋友，你好！', { pitch: '+5Hz' }),
      B('今天，我们来学竖式加减和改错！', '今天，我们来学竖式加减和改错！')
    ],
    els: [
      { t: 'txt', x: 960, y: 230, s: '奥数 · 数与计算', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 370, s: '竖式加减和改错', size: 110, at: [0, 0.2] }
    ].concat(s0.els).concat([carry(s0, 1, [1, '改错'])])
  })

  /* ---------- 1 先想一想：19 + 12 ---------- */
  var s1 = SS(1480, 330, 19, 12, '+', { at: [3, '上下摆好'], hdr: true })
  S.push({
    tag: '先想一想',
    beats: [
      B('19 + 12 等于几？横着算，要分开想：', '十九加十二，等于几？横着算，要分开想：', { rate: '-6%' }),
      B('个位 9 + 2 = 11，十位 10 + 10 = 20，', '个位，九加二，等于十一；十位，十加十，等于二十；'),
      B('合起来是 31。', '合起来是三十一。'),
      B('上下摆好，个位对个位、十位对十位：竖式！', '把两个数上下摆好，个位对个位，十位对十位，这就是竖式！'),
      B('可个位 9 + 2 = 11，只有一格，怎么写？', '可是个位九加二，等于十一，只有一格，怎么写？', { pitch: '+5Hz', pause: 0.6 })
    ],
    els: [
      lbl(500, 260, '19 + 12 = ？', INK, [0, '十九加十二'], { size: 76, font: 'num' }),
      lbl(500, 390, '个位：9 + 2 = 11', BLUE, [1, '九加二'], { size: 50 }),
      lbl(500, 480, '十位：10 + 10 = 20', RED, [1, '十加十'], { size: 50 }),
      lbl(500, 580, '11 + 20 = 31', INK, [2, '合起来'], { size: 56, font: 'num' }),
      band(s1, 0, ONES, [3, '个位对个位'], [4, 0]),
      band(s1, 1, TENS, [3, '十位对十位'], [4, 0])
    ].concat(s1.els).concat([
      stamp(1150, 300, '竖式', [3, '就是竖式'], { color: BLUE }),
      lbl(s1.cx(0) - 30, s1.y2, '11 ？', RED, [4, '等于十一'], { size: 96, font: 'num', glow: [4, '只有一格'] }),
      stamp(1440, 790, '怎么写？', [4, '怎么写'], { color: ORANGE })
    ])
  })

  /* ---------- 2 知识地图 ---------- */
  var MX = [370, 960, 1550]
  var SIT = ['加法，个位满十', '减法，个位不够减', '给了算好的竖式']
  var MOV = ['① 满十进一', '② 借一当十', '③ 找错改错']
  var MC = [BLUE, RED, GREEN]
  function mapEls(at, lit) {
    var e = [node(960, 215, 440, '竖式加减和改错', INK, at, { size: 48 })]
    var sits = [], movs = []
    var kw = [[0, '加法'], [1, '减法'], [2, '给了']]
    for (var i = 0; i < 3; i++) {
      var a = lit ? at : kw[i]
      e.push(line2(960, 257, MX[i], 365, a))
      var sn = node(MX[i], 405, 470, SIT[i], MC[i], a, { size: 40 }); sits.push(sn); e.push(sn)
      e.push(flowArrow(MX[i], 450, 540, lit ? at : [kw[i][0], kw[i][1], 0.8]))
      var mn = node(MX[i], 590, 400, MOV[i], MC[i], lit ? at : [kw[i][0], kw[i][1], 0.8], { size: 44 }); movs.push(mn); e.push(mn)
    }
    e.sits = sits; e.movs = movs
    return e
  }
  S.push({
    tag: '今天学什么',
    beats: [
      B('竖式题有三种情况：加法，个位满十；', '竖式题，有三种情况：加法，个位满十；'),
      B('减法，个位不够减；', '减法，个位不够减；'),
      B('还有，给了算好的竖式，要找错。', '还有，给了算好的竖式，要找错。'),
      B('每种一招，我们一招一招来学！', '每种一招，我们一招一招来学！', { pause: 0.4 })
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 第一招：满十进一（19 + 12，揭晓悬念） ---------- */
  var s3 = SS(520, 320, 19, 12, '+', { at: [0, '十九加十二'], hdr: true })
  var FX = 1430
  S.push({
    tag: '第一招 | 满十进一',
    beats: [
      B('第一招：满十进一。还是 19 + 12。', '第一招，满十进一。还是十九加十二。'),
      B('数位对齐，从个位加起：9 + 2 = 11。', '数位对齐，从个位加起：九加二，等于十一。'),
      B('满十了！个位只写 1，在十位右下角标个小 1。', '满十了！个位只写一，把一个十送到十位，在右下角标个小一。', { pitch: '+5Hz' }),
      B('再加十位：1 + 1，再加上小 1，等于 3。', '再加十位：一加一，再加上小一，等于三。'),
      B('19 + 12 = 31，和横着算的一样！', '十九加十二，等于三十一，和横着算的一样！', { pause: 1 })
    ],
    els: [
      lbl(960, 200, '第一招：满十进一', BLUE, [0, '第一招'], { size: 40 }),
      band(s3, 0, ONES, [1, '个位加起'], [3, 0]),
      band(s3, 1, TENS, [3, '再加十位'], [4, 0])
    ].concat(s3.els).concat([
      rdig(s3, 0, 1, [2, '只写一'], { glow: [2, '只写一', 0.2] }),
      carry(s3, 1, [2, '送到十位'], { glow: [2, '标个小一'] }),
      rdig(s3, 1, 3, [3, '等于三']),
      stamp(520, 790, '= 31', [4, '三十一']),
      /* 判断小流程 */
      node(FX, 240, 280, '个位相加', BLUE, [1, '个位加起']),
      flowArrow(FX, 279, 340, [2, '满十了']),
      node(FX, 380, 280, '满十了吗？', INK, [2, '满十了']),
      line2(FX - 60, 419, FX - 170, 480, [2, '满十了', 0.4]),
      line2(FX + 60, 419, FX + 170, 480, [2, '满十了', 0.4]),
      node(FX - 200, 520, 280, '没满：直接写', GREY, [2, '满十了', 0.4], { size: 34 }),
      node(FX + 180, 520, 300, '满了：写个位', RED, [2, '只写一'], { size: 34, glow: [2, '只写一', 0.2] }),
      lbl(FX + 180, 590, '进 1，标小 1', RED, [2, '标个小一'], { size: 36 }),
      line2(FX - 200, 558, FX - 40, 650, [3, 0]),
      line2(FX + 180, 615, FX + 40, 650, [3, 0]),
      node(FX, 690, 400, '加十位，带上小 1', BLUE, [3, '再加十位'], { size: 38 })
    ])
  })

  /* ---------- 4 第一招 小心：忘了小 1；十位又满十 ---------- */
  var s4a = SS(560, 330, 47, 38, '+', { at: [0, '四十七'], hdr: true, p: 'L' })
  var s4b = SS(1520, 330, 68, 57, '+', { at: [3, '六十八'], hdr: true, cols: 3, p: 'R' })
  S.push({
    tag: '第一招 | 小心',
    beats: [
      B('小心！47 + 38：个位 7 + 8 = 15，写 5 进 1。', '小心！四十七加三十八：个位七加八，十五，写五进一。'),
      B('十位只算 4 + 3 = 7？就错成 75 了！', '十位只算四加三，等于七？忘了小一，就错成七十五了！', { pitch: '+8Hz' }),
      B('十位 4 + 3 + 1 = 8，得 85。', '十位四加三加一，等于八，得八十五。', { pause: 0.6 }),
      B('十位又满十呢？68 + 57：个位写 5 进 1；', '十位又满十呢？六十八加五十七：个位八加七，十五，写五进一；'),
      B('十位 6 + 5 + 1 = 12，写 2，向百位进 1：125！', '十位六加五加一，十二，又满十！写二，向百位进一，得一百二十五！', { pitch: '+5Hz', pause: 1 })
    ],
    els: [
      line2(1000, 200, 1000, 860, [3, 0])
    ].concat(s4a.els).concat([
      rdig(s4a, 0, 5, [0, '写五进一']),
      carry(s4a, 1, [0, '进一', 0.3], { glow: [1, '小一'] }),
      rdig(s4a, 1, 7, [1, '等于七'], { color: GREY, out: [2, 0], id: 'Lw' }),
      cross(s4a.cx(1) - 95, s4a.y2, [1, '七十五'], { out: [2, 0] }),
      lbl(560, 700, '忘了小 1 → 75', RED, [1, '七十五'], { size: 44, out: [2, 0] }),
      rdig(s4a, 1, 8, [2, '等于八']),
      lbl(560, 700, '4 + 3 + 1 = 8', BLUE, [2, '四加三加一'], { size: 44 }),
      stamp(560, 800, '= 85', [2, '八十五'])
    ]).concat(s4b.els).concat([
      rdig(s4b, 0, 5, [3, '写五进一']),
      carry(s4b, 1, [3, '进一', 0.3]),
      lbl(1520, 700, '十位：6 + 5 + 1 = 12', RED, [4, '十二'], { size: 44 }),
      rdig(s4b, 1, 2, [4, '写二']),
      carry(s4b, 2, [4, '百位进一'], { glow: [4, '百位进一', 0.2] }),
      rdig(s4b, 2, 1, [4, '一百二十五']),
      stamp(1520, 800, '= 125', [4, '一百二十五', 0.3])
    ])
  })

  /* ---------- 5 第一招 你来试：48 + 6 ---------- */
  var s5 = SS(600, 320, 48, null, '+', { at: [0, '四十八'], hdr: true, bAt: [2, '六是'] })
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('你来试：48 + 6，用竖式算。', '你来试：四十八加六，用竖式算。', { rate: '-6%' }),
      B('想一想。', '想一想。', { pause: 5 }),
      B('6 是一位数，要写在个位下面，和 8 对齐！', '六是一位数，要写在个位下面，和八对齐！', { pitch: '+5Hz' }),
      B('个位 8 + 6 = 14，写 4 进 1；十位 4 + 1 = 5。', '个位八加六，等于十四，写四，进一；十位四加一，等于五。'),
      B('48 + 6 = 54！', '四十八加六，等于五十四！', { pause: 1 })
    ],
    els: s5.els.concat([
      { t: 'txt', id: 'b0', x: s5.cx(0), y: s5.y1, s: '6', size: 110, font: 'num', color: INK, at: [2, '六是'], move: [[2, '和八对齐'], -120, 0], glow: [2, '和八对齐', 0.5], overlapOk: true },
      rdig(s5, 0, 4, [3, '写四']),
      carry(s5, 1, [3, '进一']),
      rdig(s5, 1, 5, [3, '等于五']),
      { t: 'slot', id: 'q5', x: 1440, y: 420, size: 170, at: [0, '用竖式'] },
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q5' },
      fill('q5', [4, '五十四'], '54'),
      stamp(1440, 640, '答：54', [4, '五十四', 0.3])
    ])
  })

  /* ---------- 6 第二招：借一当十（52 − 18） ---------- */
  var s6 = SS(520, 320, 52, 18, '−', { at: [0, '五十二'], hdr: true })
  S.push({
    tag: '第二招 | 借一当十',
    beats: [
      B('52 − 18：个位 2 减 8，不够减！', '五十二减十八：个位，二减八，不够减！', { pitch: '+5Hz' }),
      B('满十进一用不上了。第二招：借一当十。', '满十进一，用不上了。第二招：借一当十。'),
      B('小心：不能倒过来，用 8 − 2！', '小心：不能倒过来，用八减二！', { pitch: '+5Hz' }),
      B('向十位借 1 当 10，在十位头上点借位点。', '向十位借一，一个十就是十个一；在十位头上，点个借位点。'),
      B('个位：12 − 8 = 4。', '个位，十二减八，等于四。'),
      B('十位被借走了 1：5 − 1 − 1 = 3。', '十位被借走了一：五减一，再减一，等于三。'),
      B('52 − 18 = 34！', '五十二减十八，等于三十四！', { pause: 1 })
    ],
    els: [
      lbl(960, 200, '第二招：借一当十', RED, [1, '第二招'], { size: 40 }),
      band(s6, 0, ONES, [0, '二减八'], [5, 0]),
      band(s6, 1, TENS, [5, '被借走'], [6, 0])
    ].concat(s6.els).concat([
      lbl(520, 700, '2 − 8，不够减！', RED, [0, '不够减'], { size: 46, out: [3, 0] }),
      lbl(520, 790, '不能倒过来：8 − 2', GREY, [2, '倒过来'], { size: 42, out: [3, 0] }),
      cross(780, 790, [2, '八减二'], { out: [3, 0] }),
      bdot(s6, [3, '借位点'], { glow: [3, '借位点', 0.2] }),
      lbl(520, 700, '个位：12 − 8 = 4', BLUE, [4, '十二减八'], { size: 44 }),
      rdig(s6, 0, 4, [4, '等于四']),
      lbl(520, 790, '十位：5 − 1 − 1 = 3', RED, [5, '五减一'], { size: 44 }),
      rdig(s6, 1, 3, [5, '等于三']),
      /* 判断小流程 */
      node(FX, 250, 320, '个位够减吗？', INK, [0, '不够减']),
      line2(FX - 60, 289, FX - 170, 350, [0, '不够减', 0.4]),
      line2(FX + 60, 289, FX + 170, 350, [0, '不够减', 0.4]),
      node(FX - 200, 390, 280, '够：直接减', GREY, [0, '不够减', 0.4], { size: 34 }),
      node(FX + 180, 390, 340, '不够：借 1 当 10', RED, [3, '向十位借一'], { size: 34, glow: [3, '十个一'] }),
      lbl(FX + 180, 460, '点借位点', RED, [3, '借位点'], { size: 36 }),
      line2(FX - 200, 428, FX - 40, 545, [5, 0]),
      line2(FX + 180, 485, FX + 40, 545, [5, 0]),
      node(FX, 585, 420, '十位先减借走的 1', BLUE, [5, '被借走'], { size: 38 }),
      stamp(FX, 760, '答：34', [6, '三十四'])
    ])
  })

  /* ---------- 7 第二招 你来试：50 − 23 ---------- */
  var s7 = SS(600, 320, 50, 23, '−', { at: [0, '五十'], hdr: true })
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('你来试：50 − 23，用竖式算。', '你来试：五十减二十三，用竖式算。', { rate: '-6%' }),
      B('想一想。', '想一想。', { pause: 5 }),
      B('个位 0 减 3，不够减，也要借！', '个位，零减三，不够减，也要借！', { pitch: '+5Hz' }),
      B('借 1 当 10：10 − 3 = 7，十位 5 − 1 − 2 = 2。', '借一当十：十减三，等于七；十位五减一，再减二，等于二。'),
      B('50 − 23 = 27！', '五十减二十三，等于二十七！', { pause: 1 })
    ],
    els: s7.els.concat([
      { t: 'slot', id: 'q7', x: 1440, y: 420, size: 170, at: [0, '用竖式'] },
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q7' },
      lbl(600, 700, '0 − 3 不够减，别倒过来！', RED, [2, '也要借'], { size: 42 }),
      bdot(s7, [3, '借一'], { glow: [3, '借一', 0.2] }),
      rdig(s7, 0, 7, [3, '等于七']),
      rdig(s7, 1, 2, [3, '等于二']),
      fill('q7', [4, '二十七'], '27'),
      stamp(1440, 640, '答：27', [4, '二十七', 0.3])
    ])
  })

  /* ---------- 8 第三招：找错改错（42 + 19 = 51） ---------- */
  var s8a = SS(470, 330, 42, 19, '+', { at: [0, '四十二'], res: 51, p: 'L', resColor: INK })
  var s8b = SS(1050, 330, 42, 19, '+', { at: [2, '重新算'], p: 'R' })
  var GX = 1620
  S.push({
    tag: '第三招 | 找错改错',
    beats: [
      B('小明算的：42 + 19 = 51。对不对？', '小明算的：四十二加十九，等于五十一。对不对？', { rate: '-6%' }),
      B('光看得数，看不出错在哪。', '光看得数，看不出错在哪。'),
      B('第三招：找错改错。先自己重新算一遍：', '第三招：找错改错。先自己重新算一遍：'),
      B('个位 2 + 9 = 11 写 1 进 1，十位 4 + 1 + 1 = 6。', '个位二加九，等于十一，写一，进一；十位四加一，再加一，等于六。'),
      B('对比：个位一样，十位 6 和 5 不一样，忘了进位！', '一位一位对比：个位一样；十位六和五不一样，少了一，就是忘了进位！', { pitch: '+5Hz' }),
      B('改正：42 + 19 = 61！', '改正：四十二加十九，等于六十一！', { pause: 1 })
    ],
    els: [
      lbl(760, 200, '第三招：找错改错', GREEN, [2, '第三招'], { size: 40 }),
      lbl(470, 235, '小明写的', GREY, [0, '小明'], { size: 36, font: 'kai' }),
      lbl(1050, 235, '重新算', BLUE, [2, '重新算'], { size: 36, font: 'kai' })
    ].concat(s8a.els.map(function (e) { if (e.id === 'Lr0') e.glow = [4, '个位一样']; return e })).concat(s8b.els).concat([
      { t: 'txt', x: 760, y: 330, s: '？', size: 80, font: 'kl', color: ORANGE, at: [0, '对不对'], out: [2, 0] },
      rdig(s8b, 0, 1, [3, '写一'], { glow: [4, '个位一样'] }),
      carry(s8b, 1, [3, '进一']),
      rdig(s8b, 1, 6, [3, '等于六']),
      ringAt(s8a, 'r', 1, [4, '不一样']),
      ringAt(s8b, 'r', 1, [4, '不一样']),
      lbl(760, 720, '十位少了 1 → 忘了进位', RED, [4, '忘了进位'], { size: 44 }),
      stamp(1050, 810, '改正：61', [5, '六十一']),
      /* 判断小流程（竖排四步） */
      node(GX, 250, 290, '① 重新算', GREEN, [2, '重新算'], { size: 36 }),
      flowArrow(GX, 288, 335, [4, '对比']),
      node(GX, 375, 290, '② 一位一位比', GREEN, [4, '对比'], { size: 36 }),
      flowArrow(GX, 413, 460, [4, '忘了进位']),
      node(GX, 500, 290, '③ 找出错因', GREEN, [4, '忘了进位'], { size: 36 }),
      flowArrow(GX, 538, 585, [5, '改正']),
      node(GX, 625, 290, '④ 改正', GREEN, [5, '改正'], { size: 36 })
    ])
  })

  /* ---------- 9 第三招：常见的错 ---------- */
  var CX = [380, 960, 1540]
  var WR = [[52, 18, '−', 44], [47, 26, '−', 73], [63, 17, '−', 54]]
  var e9 = [], m9 = []
  WR.forEach(function (w, i) {
    var at = [i + 1, ['五十二', '四十七', '六十三'][i]]
    var s = SS(CX[i] + 70, 270, w[0], w[1], w[2], { k: 0.62, at: at, res: w[3], p: 'w' + i, resColor: INK })
    m9.push(s)
    e9 = e9.concat(s.els)
  })
  S.push({
    tag: '第三招 | 常见的错',
    beats: [
      B('算错的竖式，常见的还有这几种：', '算错的竖式，常见的还有这几种：'),
      B('52 − 18 写成 44：十位多了 1，忘了借位。', '五十二减十八，写成四十四：十位多了一，是忘了借位。'),
      B('47 − 26 写成 73：把减法看成加法了！', '四十七减二十六，写成七十三：把减法，看成加法了！', { pitch: '+5Hz' }),
      B('63 − 17 写成 54：个位倒过来用 7 − 3 了！', '六十三减十七，写成五十四：个位不够减，倒过来用七减三了！'),
      B('找到错在哪，再改对：34、21、46。', '找到错在哪，再改对：三十四，二十一，四十六。', { pause: 0.8 })
    ],
    els: e9.concat([
      ringAt(m9[0], 'r', 1, [1, '十位多了'], { r: 42 }),
      lbl(CX[0], 540, '忘了借位', RED, [1, '忘了借位'], { size: 48 }),
      lbl(CX[0], 620, '十位多了 1', GREY, [1, '十位多了'], { size: 38 }),
      lbl(CX[1], 540, '看错符号', RED, [2, '看成加法'], { size: 48 }),
      lbl(CX[1], 620, '减法当成加法', GREY, [2, '看成加法'], { size: 38 }),
      ringAt(m9[2], 'r', 0, [3, '倒过来'], { r: 42 }),
      lbl(CX[2], 540, '个位倒着减', RED, [3, '倒过来'], { size: 48 }),
      lbl(CX[2], 620, '7 − 3 倒过来了', GREY, [3, '七减三'], { size: 38 }),
      stamp(CX[0], 750, '改正：34', [4, '三十四'], { size: 48 }),
      stamp(CX[1], 750, '改正：21', [4, '二十一'], { size: 48 }),
      stamp(CX[2], 750, '改正：46', [4, '四十六'], { size: 48 })
    ])
  })

  /* ---------- 10 第三招 你来试：73 − 28 = 55 ---------- */
  var s10a = SS(470, 330, 73, 28, '−', { at: [0, '七十三'], res: 55, p: 'L', resColor: INK })
  var s10b = SS(1150, 330, 73, 28, '−', { at: [2, '重新算'], p: 'R' })
  S.push({
    tag: '第三招 | 你来试',
    beats: [
      B('你来试：73 − 28 = 55。改正后是多少？', '你来试：七十三减二十八，等于五十五。错在哪？改正后是多少？', { rate: '-6%' }),
      B('想一想。', '想一想。', { pause: 5 }),
      B('重新算：个位借 1 当 10，13 − 8 = 5；', '重新算：个位借一当十，十三减八，五；'),
      B('十位 7 − 1 − 2 = 4。十位多了 1，忘了借位！', '十位七减一减二，四。十位多了一，忘了借位！', { pitch: '+5Hz' }),
      B('改正：73 − 28 = 45！', '改正：七十三减二十八，等于四十五！', { pause: 1 })
    ],
    els: [
      lbl(470, 230, '原来写的', GREY, [0, '你来试'], { size: 36, font: 'kai' }),
      lbl(1150, 230, '重新算', BLUE, [2, '重新算'], { size: 36, font: 'kai' })
    ].concat(s10a.els).concat(s10b.els).concat([
      { t: 'slot', id: 'q10', x: 1660, y: 420, size: 170, at: [0, '改正后'] },
      lbl(1660, 300, '改正后', GREY, [0, '改正后'], { size: 36 }),
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q10' },
      bdot(s10b, [2, '借一'], { glow: [2, '借一', 0.2] }),
      rdig(s10b, 0, 5, [2, '减八，五']),
      rdig(s10b, 1, 4, [3, '减二，四']),
      ringAt(s10a, 'r', 1, [3, '十位多了']),
      ringAt(s10b, 'r', 1, [3, '十位多了']),
      lbl(760, 720, '十位多了 1 → 忘了借位', RED, [3, '忘了借位'], { size: 44 }),
      fill('q10', [4, '四十五'], '45'),
      stamp(1660, 640, '答：45', [4, '四十五', 0.3])
    ])
  })

  /* ---------- 11 挑战：4 个竖式，2 个算错 ---------- */
  var KX = [290, 730, 1170, 1610]
  var CH = [[36, 28, '+', 64], [91, 35, '−', 66], [76, 59, '+', 135], [45, 38, '+', 73]]
  var e11 = [], m11 = []
  CH.forEach(function (w, i) {
    var s = SS(KX[i] + 104, 300, w[0], w[1], w[2], { k: 0.6, at: [0, '四个', 0.15 * i], res: w[3], p: 'c' + i, cols: 3, resColor: INK })
    m11.push(s)
    e11 = e11.concat(s.els)
    e11.push(lbl(KX[i], 225, ['①', '②', '③', '④'][i], GREY, [0, '四个', 0.15 * i], { size: 44, font: 'kai' }))
  })
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('挑战：这 4 个竖式里，有 2 个算错了。', '挑战：这四个竖式里，有两个算错了。', { rate: '-6%' }),
      B('是哪两个？这次用哪一招？', '是哪两个？这次，用哪一招？', { rate: '-6%', pause: 5 }),
      B('第三招，找错改错：一个一个重新算。', '用第三招，找错改错：一个一个重新算。'),
      B('① 36 + 28 = 64，对！', '第一个，六十四，对！'),
      B('② 91 − 35 是 56，写成了 66，忘了借位！', '第二个，应该是五十六，写成了六十六，忘了借位！', { pitch: '+5Hz' }),
      B('③ 十位 7 + 5 + 1 = 13，进到百位：135，对！', '第三个，十位七加五加一，十三，进到百位，一百三十五，对！'),
      B('④ 45 + 38 是 83，写成了 73，忘了进位！', '第四个，应该是八十三，写成了七十三，忘了进位！', { pitch: '+5Hz' }),
      B('算错的是 ② 和 ④！', '算错的，是第二个和第四个！', { pause: 1 })
    ],
    els: e11.concat([
      { t: 'think', x: 960, y: 790, at: [1, '哪一招', 0.4], from: 5 },
      lbl(960, 640, '找错改错：一个一个重新算', GREEN, [2, '找错改错'], { size: 44, out: [7, 0] }),
      { t: 'check', x: KX[0], y: 545, at: [3, '对'] },
      ringAt(m11[1], 'r', 1, [4, '写成了'], { r: 40 }),
      lbl(KX[1], 545, '应是 56', RED, [4, '五十六'], { size: 42 }),
      { t: 'check', x: KX[2], y: 545, at: [5, '对'] },
      ringAt(m11[3], 'r', 1, [6, '写成了'], { r: 40 }),
      lbl(KX[3], 545, '应是 83', RED, [6, '八十三'], { size: 42 }),
      stamp(960, 780, '答：② ④', [7, '第二个和第四个'], { size: 64 })
    ])
  })

  /* ---------- 12 口诀（讲解页原文） ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      B('记住这句口诀：', '记住这句口诀：'),
      B('数位对齐个位起，满十进一标小 1；', '数位对齐个位起，满十进一标小一；', { rate: '-15%' }),
      B('不够减时借一当十，借位点上别忘记；', '不够减时借一当十，借位点上别忘记；', { rate: '-15%' }),
      B('算错的竖式重新算，一位一位比出错。', '算错的竖式重新算，一位一位比出错。', { rate: '-15%' })
    ],
    els: [
      { t: 'paper', x: 960, y: 490, w: 1560, h: 520, at: 0 },
      { t: 'chant', x: 960, y: 350, s: '数位对齐个位起，满十进一标小 1；', color: BLUE, size: 58, at: 1 },
      { t: 'chant', x: 960, y: 490, s: '不够减时借一当十，借位点上别忘记；', color: RED, size: 58, at: 2 },
      { t: 'chant', x: 960, y: 630, s: '算错的竖式重新算，一位一位比出错。', color: GREEN, size: 58, at: 3 }
    ]
  })

  /* ---------- 13 结尾：地图全亮 + 拓展想一想（lesson.think，只问不答） ---------- */
  var e13 = mapEls(0, true)
  var ck13 = MX.map(function (x) { return { t: 'check', x: x + 230, y: 590, at: 0, sfx: false } })
  S.push({
    tag: '今天学会了',
    beats: [
      B('今天学会了三招：满十进一、借一当十、找错改错！', '今天学会了三招：满十进一，借一当十，找错改错！', { pitch: '+5Hz' }),
      B('想一想：小红算减法，忘了借位，得到 46。', '想一想：小红算一道两位数减法，忘了借位，得到四十六。', { rate: '-6%' }),
      B('减数是 18，被减数是多少？', '减数是十八，被减数是多少？', { rate: '-6%', pause: 0.8 }),
      B('快去练习纸上试试吧！', '快去练习纸上，试试吧！')
    ],
    els: e13.concat(ck13).concat([
      lbl(960, 720, '小红算两位数减法，忘了借位，得到 46。', GREY, [1, '小红'], { size: 44, out: [3, 0] }),
      lbl(960, 800, '减数是 18，被减数是多少？', RED, [2, '被减数'], { size: 48, out: [3, 0] }),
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
    for (var k = 0; k < n; k++) e.push({ t: 'check', x: MX[k] + 230, y: 590, at: k === n - 1 ? [0, '学会', 0.3] : 0, sfx: k === n - 1 ? undefined : false })
    var say = [
      '第一招学会了！可要是减法，个位不够减呢？',
      '两招学会了！可要是给你一个算错的竖式呢？',
      '三招都学会了！来个挑战！'
    ][n - 1]
    return { tag: '竖式加减和改错 | 学到哪了', beats: [B(say, say, { pitch: '+5Hz', pause: 0.4 })], els: e }
  }
  /* 0 开场 1 先想一想 2 地图 3 第一招 4 小心 5 你来试 | 6 第二招 7 你来试 | 8 第三招 9 常见的错 10 你来试 | 11 挑战 12 口诀 13 结尾 */
  S.splice(11, 0, mapScene(3))
  S.splice(8, 0, mapScene(2))
  S.splice(6, 0, mapScene(1))

  /* 封面 */
  var cv1 = SS(820, 520, 47, 38, '+', { k: 0.8, at: 0, res: 85, resColor: BLUE, p: 'A' })
  var cv2 = SS(1440, 520, 42, 19, '+', { k: 0.8, at: 0, res: 51, resColor: INK, p: 'B' })
  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 数与计算 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 270, s: '竖式加减和改错', size: 110, at: 0 },
      { t: 'txt', x: 960, y: 405, s: '满十进一 · 借一当十 · 找错改错', size: 56, color: RED, font: 'kl', at: 0 }
    ].concat(cv1.els).concat([carry(cv1, 1, 0)]).concat(cv2.els).concat([
      ringAt(cv2, 'r', 1, 0, { r: 52 }),
      { t: 'txt', x: 1640, y: cv2.y2, s: '→ 61', size: 70, font: 'num', color: RED, at: 0 }
    ])
  }

  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
