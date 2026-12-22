/* 一下 09 奇数和偶数 · 讲解视频分镜 v1（method，三招；拆题笔记 docs/xes-2ji/09-奇数和偶数.md）
 * 开场直接进题（不提上一课、结尾不预告）。
 * 画法：一个数摆成一对一对的点，奇数就是「有一个落单」（红点）；落单的滑到一起又配成对，讲清为什么只数奇数。
 * 先想一想：11 + 12 + … + 19 不算能知道奇偶吗？第一招「一长串」揭晓（五个奇数 → 奇数）。
 * 第一招 数奇数的个数：5 + 4 + 3 + 7 落单的配对；25 − 8 + 13 − 11（19，奇数）；你来试 1～8 朵的 8 个筐（36，偶数）。
 * 第二招 奇偶对一对：11 个分 2 人都奇数（不能）；11 个分 3 人都奇数（3 + 3 + 5）；你来试 14 颗 3 人、2 奇 1 偶（3 + 5 + 6，能）。
 * 第三招 先找中间数：挨着三个和 15（4、5、6）；挨着三个奇数号和 21（5、7、9，不是 6、7、8）；五个数 2～6 和 20；你来试 偶数号和 24（6、8、10）。
 * 挑战：20 个苹果分 5 人都奇数（不能，第二招）。
 * 口诀（讲解页原文）→ 地图全亮 → 拓展想一想（lesson.think，只问不答）→ 去练习纸。
 * 读音：奇 → 基（jī）；名词「数」→ 树、动词 → 蜀；得数 → 德树；挨着 → 哀着。「只数」写「直蜀」（写「只蜀」会读成量词 zhī）；「分得成」→ 分的成。锚点关键词避开「奇、数、挨」。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'

  function rd(s) {
    return s.replace(/得数/g, '德树').replace(/只数/g, '直蜀').replace(/分得成/g, '分的成').replace(/数一数/g, '蜀一蜀').replace(/，数奇数/g, '，蜀奇数').replace(/别数成/g, '别蜀成')
      .replace(/数/g, '树').replace(/奇/g, '基').replace(/挨着/g, '哀着').replace(/长串/g, '常串')
  }
  function B(sub, say, o) {
    var b = { sub: sub, say: say }
    if (o) Object.keys(o).forEach(function (k) { b[k] = o[k] })
    if (rd(say) !== say) b.tts = rd(say)
    return b
  }
  /* 锚点往后推 dt 秒 */
  function add(at, dt) {
    if (!Array.isArray(at)) return [at, dt]
    if (typeof at[1] === 'string') return [at[0], at[1], (at[2] || 0) + dt]
    return [at[0], (at[1] || 0) + dt]
  }

  function lbl(x, y, s, color, at, o) {
    o = o || {}
    return { t: 'txt', id: o.id, x: x, y: y, s: s, size: o.size || 44, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, glow2: o.glow2, dim: o.dim, overlapOk: true, move: o.move }
  }
  function num(x, y, s, color, at, size, o) { o = o || {}; o.font = 'num'; o.size = size || 60; return lbl(x, y, s, color, at, o) }
  function fill(id, at, val) { return { t: 'fill', id: id, at: at, val: val } }
  function svg(x0, y0, w, h, html, at, o) {
    o = o || {}
    return { t: 'svg', id: o.id, x: x0 + w / 2, y: y0 + h / 2, w: w, h: h, html: html, at: at, out: o.out, draw: o.draw, dur: o.dur, glow: o.glow, glow2: o.glow2, anim: o.anim, dim: o.dim, overlapOk: true, move: o.move }
  }
  function node(cx, cy, w, text, color, at, o) {
    o = o || {}
    var fs = o.size || 40, h = fs + 34
    var html = '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="14" fill="#fffaf0" stroke="' + color + '" stroke-width="4"/>' +
      '<text x="' + w / 2 + '" y="' + (h / 2 + fs * 0.36) + '" font-family="KL" font-size="' + fs + '" text-anchor="middle" fill="' + INK + '">' + text.replace(/\d*0\d*/g, '<tspan font-family="Num" font-weight="600">$&</tspan>') + '</text>'
    var e = svg(cx - w / 2, cy - h / 2, w, h, html, at, { out: o.out, glow: o.glow, anim: 'pop', dim: o.dim })
    e.overlapOk = false
    return e
  }
  function flowArrow(x, y1, y2, at, o) { return { t: 'varrow', x: x, y1: y1, y2: y2, color: (o && o.color) || GREY, at: at, out: (o || {}).out } }
  function line2(x1, y1, x2, y2, at, o) { return { t: 'seg', x1: x1, y1: y1, x2: x2, y2: y2, color: (o && o.color) || GREY, sw: 5, at: at, out: (o || {}).out } }
  function cross(x, y, at, o) {
    var html = '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M12 12 L68 68 M68 12 L12 68" fill="none" stroke="' + RED + '" stroke-width="10" stroke-linecap="round"/>'
    return svg(x - 40, y - 40, 80, 80, html, at, { draw: true, dur: 0.4, out: (o || {}).out })
  }
  function stamp(x, y, s, at, o) { return { t: 'stamp', x: x, y: y, s: s, color: (o && o.color) || RED, size: (o && o.size) || 56, rot: -4, at: at, out: o && o.out } }
  function check(x, y, at, o) { return { t: 'check', x: x, y: y, at: at, sfx: o && o.sfx, out: o && o.out } }
  function brace(x1, x2, y, label, color, at, o) { return { t: 'brace', x: (x1 + x2) / 2, y: y, w: x2 - x1, label: label, color: color, at: at, out: (o || {}).out } }

  /* ===== 一排一排的物品 =====
   * L = { x0, g, s, ys: [每排的 y], k: 物品种类 }；one() 放一个在第 r 排第 c 位；
   * o.from = [锚点, r, c]：锚点之前待在 (r, c)，到时滑到自己的位置 */
  function X(L, c) { return L.x0 + c * L.g }
  function one(L, r, c, at, o) {
    o = o || {}
    var e = { t: 'item', k: o.k || (L.ks ? L.ks[r] : L.k), x: X(L, c), y: L.ys[r], size: L.s, at: at, out: o.out, glow: o.glow, glow2: o.glow2, anim: o.anim, overlapOk: true }
    if (o.from) e.move = [o.from[0], (o.from[2] - c) * L.g, L.ys[o.from[1]] - L.ys[r]]
    if (L.make) { var m = L.make(e, r); m.at = e.at; m.out = e.out; m.glow = e.glow; m.glow2 = e.glow2; m.move = e.move; m.anim = e.anim || 'pop'; m.overlapOk = true; return m }
    return e
  }
  function row(L, r, c0, n, at, o) {
    var a = []
    for (var i = 0; i < n; i++) a.push(one(L, r, c0 + i, add(at, i * 0.04), o))
    return a
  }
  /* n 个从 (r0, c0) 起滑到 (r1, c1) 起，每个晚 0.15 秒；at 出现时间，t 出发时间 */
  function fly(L, r0, c0, r1, c1, n, at, t, o) {
    var a = []
    for (var i = 0; i < n; i++) {
      var oo = {}
      Object.keys(o || {}).forEach(function (k) { oo[k] = o[k] })
      oo.from = [add(t, i * 0.15), r0, c0 + i]
      a.push(one(L, r1, c1 + i, at, oo))
    }
    return a
  }
  /* 虚线框框住第 r0..r1 排、第 c0..c1 位 */
  function dbox(L, r0, r1, c0, c1, color, at, o) {
    var p = L.s / 2 + 3, x = X(L, c0) - p, w = X(L, c1) + p - x, y = L.ys[r0] - p, h = L.ys[r1] + p - y
    return svg(x, y, w, h, '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="18" fill="none" stroke="' + color + '" stroke-width="5" stroke-dasharray="16 11"/>', at, o)
  }

  /* ===== 数摆成一对一对的点：上下两行，列距 CG；最后一列只有一个就是落单（红） ===== */
  var CG = 54, DR = 19
  function dotH(c) { return '<circle cx="24" cy="24" r="' + DR + '" fill="' + c + '" stroke="' + INK + '" stroke-width="4"/>' }
  function pairs(x, y, n, at, o) { /* n 里面配成对的那些；(x, y) = 第一列上面那个点 */
    var a = []
    for (var i = 0; i < Math.floor(n / 2); i++) {
      a.push(svg(x + i * CG - 25, y - 25, 50, 104, '<rect x="2" y="2" width="46" height="100" rx="23" fill="#e6eff8" stroke="' + BLUE + '" stroke-width="3"/>' +
        '<circle cx="25" cy="26" r="17" fill="#8db8e2" stroke="' + INK + '" stroke-width="3.5"/><circle cx="25" cy="78" r="17" fill="#8db8e2" stroke="' + INK + '" stroke-width="3.5"/>', add(at, i * 0.06), o))
    }
    return a
  }
  function dot(x, y, at, o) { o = o || {}; return svg(x - 24, y - 24, 48, 48, dotH('#ee7468'), at, { anim: o.anim || 'pop', out: o.out, glow: o.glow, glow2: o.glow2, move: o.move }) }
  function lastX(x, n) { return x + Math.floor(n / 2) * CG }
  /* 数字卡片 */
  function cd(x, y, s, at, o) {
    o = o || {}
    var w = o.w || 100, h = o.h || 104, c = o.c || INK
    return svg(x - w / 2, y - h / 2, w, h, '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="14" fill="' + (o.bg || '#fffaf0') + '" stroke="' + c + '" stroke-width="4"/><text x="' + w / 2 + '" y="' + (h / 2 + (o.fs || 58) * 0.35) + '" font-family="Num" font-weight="700" font-size="' + (o.fs || 58) + '" text-anchor="middle" fill="' + c + '">' + s + '</text>',
      at, { anim: o.anim || 'pop', out: o.out, glow: o.glow, glow2: o.glow2, dim: o.dim, move: o.move })
  }
  function odd(x, y, s, at, o) { o = o || {}; o.c = RED; o.bg = '#fbe0dc'; return cd(x, y, s, at, o) }
  function even(x, y, s, at, o) { o = o || {}; o.c = BLUE; o.bg = '#e0ecf8'; return cd(x, y, s, at, o) }
  function kl(s, p) { return '<span style="font-size:' + (p || 62) + '%;font-family:KL;font-weight:400">' + s + '</span>' }
  function kid(x, y, k, at, size) { return { t: 'item', k: k, x: x, y: y, size: size || 100, at: at, overlapOk: true } }
  var UP = { pitch: '+5Hz' }, ASK = { rate: '-6%' }
  var S = []

  /* ---------- 0 开场 ---------- */
  function strip10(y, at) {
    var a = []
    for (var i = 1; i <= 10; i++) a.push((i % 2 ? odd : even)(330 + (i - 1) * 140, y, i, add(at, i * 0.07)))
    return a
  }
  S.push({
    tag: null,
    beats: [
      B('小朋友，你好！', '小朋友，你好！', UP),
      B('今天学奇数和偶数！', '今天，我们来学，奇数和偶数！')
    ],
    els: [
      { t: 'txt', x: 960, y: 230, s: '奥数 · 数与计算', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 390, s: '奇数和偶数', size: 120, at: [0, 0.2] }
    ].concat(strip10(650, [0, 0.5]))
  })

  /* ---------- 1 先想一想 ---------- */
  function run(y, at, o) { /* 11 + 12 + … + 19 */
    var a = []
    for (var i = 0; i < 9; i++) {
      a.push(cd(360 + i * 150, y, 11 + i, add(at, i * 0.12), { dim: (o || {}).dim && i % 2 ? o.dim : undefined }))
      if (i) a.push(num(285 + i * 150, y, '+', GREY, add(at, i * 0.12), 44))
    }
    return a
  }
  S.push({
    tag: '先想一想',
    beats: [
      B('11 + 12 + 13，一直加到 19，', '十一加十二，加十三，一直加到十九，', ASK),
      B('得数是奇数还是偶数？', '得数是奇数，还是偶数？', ASK),
      B('不许算，你能知道吗？', '不许算，你能知道吗？', { pitch: '+5Hz', pause: 0.8 })
    ],
    els: run(340, [0, '十一']).concat([
      lbl(860, 560, '得数是奇数还是偶数？', RED, [1, 0], { size: 64 }),
      { t: 'slot', id: 'q1', x: 1290, y: 560, size: 130, at: [1, '还是'] },
      stamp(960, 750, '不许算！', [2, '不许'], { size: 64 })
    ])
  })

  /* ---------- 2 先认识 ---------- */
  S.push({
    tag: '先认识 | 奇数和偶数',
    beats: [
      B('两个两个配对：6 个，正好配完，是偶数；', '两个两个配对：六个，正好配完，是偶数；'),
      B('7 个，有一个落单，是奇数。', '七个，有一个落单，是奇数。'),
      B('个位是 1、3、5、7、9，就是奇数；', '看个位：一、三、五、七、九，是奇数；'),
      B('个位是 0、2、4、6、8，就是偶数。', '零、二、四、六、八，是偶数。', { pause: 0.4 })
    ],
    els: [num(470, 286, '6', BLUE, [0, '六个'], 100), lbl(1010, 286, '正好配完 → 偶数', BLUE, [0, '正好'], { size: 58 })]
      .concat(pairs(590, 260, 6, [0, '六个']))
      .concat([num(470, 456, '7', RED, [1, '七个'], 100), lbl(1010, 456, '一个落单 → 奇数', RED, [1, '落单'], { size: 58 })])
      .concat(pairs(590, 430, 7, [1, '七个'])).concat([dot(lastX(590, 7), 430, [1, '七个', 0.2], { glow: [1, '落单'] })])
      .concat([lbl(400, 650, '个位是', RED, [2, '个位'], { size: 54 }), lbl(400, 800, '个位是', BLUE, [3, 0], { size: 54 })])
      .concat(['一', '三', '五', '七', '九'].map(function (w, i) { return odd(600 + i * 140, 650, 2 * i + 1, [2, w]) }))
      .concat(['零', '二', '四', '六', '八'].map(function (w, i) { return even(600 + i * 140, 800, 2 * i, [3, w]) }))
      .concat([lbl(1390, 650, '奇数', RED, [2, '九', 0.4], { size: 64 }), lbl(1390, 800, '偶数', BLUE, [3, '八', 0.4], { size: 64 })])
  })

  /* ---------- 3 知识地图 ---------- */
  var MX = [370, 960, 1550], MC = [BLUE, RED, GREEN]
  var SIT = ['得数是奇是偶？', '能不能这样分？', '挨着的数，知道和']
  var MOV = ['① 只数奇数有几个', '② 奇偶对一对', '③ 先找中间数']
  function mapEls(at, lit) {
    var e = [node(960, 230, 420, '奇数和偶数', INK, at, { size: 50 })], sits = [], movs = []
    var kw = [[0, 0], [1, 0], [2, 0]], kw2 = [[0, '有几个'], [1, '对一对'], [2, '先找']]
    for (var i = 0; i < 3; i++) {
      var a = lit ? at : kw[i], b = lit ? at : kw2[i]
      e.push(line2(960, 273, MX[i], 377, a))
      var sn = node(MX[i], 420, 500, SIT[i], MC[i], a, { size: 46 }); sits.push(sn); e.push(sn)
      e.push(flowArrow(MX[i], 466, 556, b))
      var mn = node(MX[i], 605, 500, MOV[i], MC[i], b, { size: 46 }); movs.push(mn); e.push(mn)
    }
    e.sits = sits; e.movs = movs
    return e
  }
  S.push({
    tag: '今天学什么',
    beats: [
      B('得数是奇是偶：只数奇数有几个；', '问得数是奇是偶：只数奇数有几个；'),
      B('能不能这样分：奇偶对一对；', '问能不能分：奇偶对一对；'),
      B('挨着的数，知道和：先找中间数。', '挨着的数，知道和：先找中间数。', { pause: 0.4 })
    ],
    els: mapEls(0, false)
  })

  /* ---------- 4 第一招：为什么只数奇数 ---------- */
  var G4 = [[330, 5], [640, 4], [890, 3], [1140, 7]], GY = 270, TX4 = [700, 700, 754], TY4 = [570, 622, 570]
  function grp(i, at) {
    var x = G4[i][0], n = G4[i][1], cols = Math.ceil(n / 2), cx = x + (cols - 1) * CG / 2
    var a = pairs(x, GY, n, at)
    a.push(num(cx, GY + 135, n, n % 2 ? RED : BLUE, at, 66))
    if (i) a.push(num(x - 75, GY + 26, '+', GREY, at, 60))
    return a
  }
  function fall(gi, ti, at, t) { /* 落单的先待在自己组里，t 时滑到下面 */
    var x = lastX(G4[gi][0], G4[gi][1])
    return dot(TX4[ti], TY4[ti], at, { move: [t, x - TX4[ti], GY - TY4[ti]], glow: t })
  }
  function ghost(gi, at) { return svg(lastX(G4[gi][0], G4[gi][1]) - 24, GY - 24, 48, 48, '<circle cx="24" cy="24" r="19" fill="none" stroke="' + RED + '" stroke-width="3" stroke-dasharray="7 6"/>', at) }
  S.push({
    tag: '第一招 | 只数奇数有几个',
    beats: [
      B('第一招：只数奇数有几个！', '第一招：只数奇数有几个！', UP),
      B('加偶数，全是一对一对的，不用管；', '加上偶数，全是一对一对的，不用管；'),
      B('两个奇数，落单的凑成一对，得数是偶数！', '有两个奇数，落单的凑成一对，得数就是偶数！'),
      B('三个奇数，又有一个落单，得数是奇数！', '有三个奇数，又有一个落单，得数就是奇数！', { pause: 0.6 })
    ],
    els: grp(0, [0, 0.3]).concat(grp(1, [1, '加上'])).concat(grp(2, [2, '两个'])).concat(grp(3, [3, '三个']))
      .concat([
        fall(0, 0, [0, 0.3], [2, '落单']), fall(2, 1, [2, '两个'], [2, '落单', 0.2]), fall(3, 2, [3, '三个'], [3, '落单']),
        ghost(0, [2, '落单']), ghost(2, [2, '落单', 0.2]), ghost(3, [3, '落单']),
        lbl(560, 596, '落单的', GREY, [2, '落单'], { size: 48 }),
        svg(671, 540, 58, 112, '<rect x="3" y="3" width="52" height="106" rx="26" fill="none" stroke="' + GREEN + '" stroke-width="5"/>', [2, '一对'], { anim: 'pop' }),
        lbl(715, 500, '不用管', BLUE, [1, '不用管'], { size: 46, out: [2, '落单'] }),
        lbl(1180, 565, '又落单一个', RED, [3, '落单', 0.4], { size: 48 }),
        node(600, 780, 560, '2 个奇数 → 偶数', BLUE, [2, '就是'], { size: 52 }),
        node(1320, 780, 560, '3 个奇数 → 奇数', RED, [3, '就是'], { size: 52 })
      ])
  })

  /* ---------- 5 第一招：有减法 ---------- */
  var E5 = [[560, '25', 1], [700, '−', 0], [830, '8', 2], [960, '+', 0], [1090, '13', 1], [1230, '−', 0], [1360, '11', 1]]
  S.push({
    tag: '第一招 | 有减法呢？',
    beats: [
      B('25 − 8 + 13 − 11，有加有减呢？', '二十五减八，加十三，减十一，有加有减呢？', ASK),
      B('加奇数、减奇数，奇偶变得一样！', '加三是十，减三是四，都是偶数，加和减，变得一样！'),
      B('还是只数奇数：25、13、11，三个；', '所以，还是只数奇数：二十五、十三、十一，三个；'),
      B('得数是奇数！算出来是 19，对了！', '三个奇数，得数就是奇数！算出来是十九，对了！', { pitch: '+5Hz', pause: 0.8 })
    ],
    els: E5.map(function (q, i) { return q[2] ? cd(q[0], 280, q[1], add([0, 0.2], i * 0.2), { w: 120, h: 116, fs: 64, dim: q[2] === 2 ? [2, '还是'] : undefined }) : num(q[0], 280, q[1], INK, add([0, 0.2], i * 0.2), 66) })
      .concat([odd(560, 280, '25', [2, '二十五'], { w: 120, h: 116, fs: 64 }), odd(1090, 280, '13', [2, '十三'], { w: 120, h: 116, fs: 64 }), odd(1360, 280, '11', [2, '十一'], { w: 120, h: 116, fs: 64 })])
      .concat([
        num(700, 460, '7 + 3 = 10', INK, [1, '加三'], 68), num(1220, 460, '7 − 3 = 4', INK, [1, '减三'], 68),
        lbl(700, 550, '偶数', BLUE, [1, '都是'], { size: 50 }), lbl(1220, 550, '偶数', BLUE, [1, '都是'], { size: 50 }),
        lbl(960, 505, '一样', GREEN, [1, '一样'], { size: 50 }),
        node(560, 700, 480, '有 3 个奇数', INK, [2, '三个'], { size: 52 }), { t: 'harrow', x1: 820, x2: 960, y: 655, s: '', color: GREY, at: [3, 0] },
        stamp(1170, 700, '得数是奇数', [3, '就是'], { size: 58 }),
        num(860, 830, '25 − 8 + 13 − 11 = 19', GREY, [3, '算出来'], 56), check(1240, 825, [3, '对了'])
      ])
  })

  /* ---------- 6 第一招：一长串揭晓 ---------- */
  S.push({
    tag: '第一招 | 一长串',
    beats: [
      B('刚才那一长串，只数奇数：', '刚才那一长串，也只数奇数：'),
      B('11、13、15、17、19，五个！', '十一、十三、十五、十七、十九，五个！'),
      B('5 是奇数，得数就是奇数！', '五是奇数，得数就是奇数！', { pitch: '+5Hz', pause: 0.8 }),
      B('小心，别数成一共有九个数！', '小心，别数成一共有九个数！', { pause: 0.5 })
    ],
    els: run(340, 0, { dim: [1, 0] }).concat(['十一', '十三', '十五', '十七', '十九'].map(function (w, i) { return odd(360 + i * 300, 340, 11 + 2 * i, [1, w]) }))
      .concat(['十一', '十三', '十五', '十七', '十九'].map(function (w, i) { return num(360 + i * 300, 445, i + 1, ORANGE, [1, w, 0.15], 48) }))
      .concat([
        node(620, 590, 480, '有 5 个奇数', INK, [1, '五个'], { size: 52 }), { t: 'harrow', x1: 880, x2: 1020, y: 545, s: '', color: GREY, at: [2, 0] },
        stamp(1240, 590, '得数是奇数', [2, '就是'], { size: 60 }),
        lbl(700, 780, '小心：数奇数的个数', RED, [3, 0], { size: 54 }), lbl(1240, 780, '一共 9 个数', GREY, [3, '一共'], { size: 54, font: 'kl' }), cross(1430, 780, [3, '九个'])
      ])
  })

  /* ---------- 7 第一招：往哪边走 ---------- */
  S.push({
    tag: '第一招 | 往哪边走',
    beats: [
      B('有奇数个奇数，得数是奇数；', '数一数：有奇数个奇数，得数是奇数；'),
      B('有偶数个奇数，得数是偶数。', '有偶数个奇数，得数是偶数。', { pause: 0.5 })
    ],
    els: [
      node(960, 260, 620, '有几个奇数？', ORANGE, 0, { size: 56 }),
      line2(820, 308, 560, 406, [0, '个', 0]), line2(1100, 308, 1360, 406, [1, 0]),
      node(530, 452, 560, '1、3、5…个', RED, [0, '个', 0], { size: 52 }), node(1390, 452, 560, '2、4、6…个', BLUE, [1, 0], { size: 52 }),
      flowArrow(530, 500, 590, [0, '是']), flowArrow(1390, 500, 590, [1, '是']),
      node(530, 638, 560, '得数是奇数', RED, [0, '是'], { size: 56 }), node(1390, 638, 560, '得数是偶数', BLUE, [1, '是'], { size: 56 }),
      lbl(960, 800, '加上、减掉偶数，都不用管', GREY, [1, '是', 0.4], { size: 50 })
    ]
  })

  /* ---------- 8 第一招 你来试：8 个筐 ---------- */
  function flower(x, y, c, at, o) {
    var h = ''
    for (var i = 0; i < 5; i++) h += '<ellipse cx="22" cy="11" rx="7" ry="9" fill="' + c + '" stroke="' + INK + '" stroke-width="2.5" transform="rotate(' + i * 72 + ' 22 22)"/>'
    return svg(x - 22, y - 22, 44, 44, h + '<circle cx="22" cy="22" r="6" fill="#f7d64a" stroke="' + INK + '" stroke-width="2.5"/>', at, { anim: 'pop', glow: (o || {}).glow })
  }
  var e8 = [], W8 = ['一、', '三', '五', '七']
  for (var bi = 1; bi <= 8; bi++) {
    var bx = 330 + (bi - 1) * 180, bt = add([0, '一朵'], (bi - 1) * 0.28)
    for (var fi = 0; fi < bi; fi++) {
      var lone = bi % 2 && fi === bi - 1
      e8.push(flower(bx + (fi % 2 ? 24 : -24), 420 - Math.floor(fi / 2) * 48, lone ? '#ee7468' : '#f6b9c8', bt, lone ? { glow: [2, W8[(bi - 1) / 2]] } : null))
    }
    e8.push(svg(bx - 60, 440, 120, 74, '<path d="M4 6 H116 L102 70 H18 Z" fill="#e3b877" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/><path d="M10 26 H110 M14 46 H106" stroke="#b98a4c" stroke-width="3.5"/>', add([0, 0], bi * 0.04), { anim: 'pop' }))
    e8.push(cd(bx, 565, bi, bt, { w: 76, h: 74, fs: 46 }))
    if (bi % 2) e8.push(odd(bx, 565, bi, [2, W8[(bi - 1) / 2]], { w: 76, h: 74, fs: 46 }))
  }
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('8 个筐，放着 1 朵、2 朵，一直到 8 朵花。', '你来试：八个筐，放着一朵、两朵，一直到八朵花。', ASK),
      B('花的总数是奇数还是偶数？', '花的总数，是奇数还是偶数？', { rate: '-6%', pause: 5 }),
      B('只数奇数：1、3、5、7，四个；', '只数奇数：一、三、五、七，四个；'),
      B('4 是偶数，总数就是偶数，对了！', '四是偶数，总数就是偶数，对了！', { pitch: '+5Hz', pause: 1 })
    ],
    els: e8.concat([
      lbl(500, 700, '总数是奇数还是偶数？', RED, [1, 0], { size: 50 }),
      { t: 'slot', id: 'a8', x: 1400, y: 750, size: 140, at: [1, '还是'] },
      { t: 'think', x: 960, y: 790, at: [1, '还是', 1.1], from: 5, pulse: 'a8' },
      node(500, 800, 460, '有 4 个奇数', INK, [2, '四个'], { size: 50 }),
      fill('a8', [3, '就是'], kl('偶数')), stamp(1010, 790, '总数是偶数', [3, '对了'], { size: 54 })
    ])
  })

  /* ---------- 9 第二招：11 个分 2 人 ---------- */
  var L9 = { x0: 560, g: 84, s: 74, ys: [260, 390, 520], k: 'apple' }
  S.push({
    tag: '第二招 | 奇偶对一对',
    beats: [
      B('11 个苹果，全部分给 2 个小朋友。', '十一个苹果，全部分给两个小朋友。', ASK),
      B('每人都分到奇数个，能办到吗？', '每人都要分到奇数个，能办到吗？', { rate: '-6%', pause: 0.6 }),
      B('试一试：3 和 8，不行；5 和 6，也不行！', '试一试：三和八，不行；五和六，也不行！'),
      B('第二招：奇偶对一对！', '第二招：奇偶对一对！', UP),
      B('两个奇数加起来，一定是偶数；', '两个奇数加起来，一定是偶数；'),
      B('11 是奇数，对不上，怎么分都不行！', '十一是奇数，对不上，怎么分都不行！', { pitch: '+5Hz', pause: 1 })
    ],
    els: [kid(420, 390, 'kid0', [0, '两个']), kid(420, 520, 'kid1', [0, '两个'])]
      .concat(row(L9, 0, 0, 11, [0, '十一'], { out: [2, '三和'] }))
      .concat(fly(L9, 0, 0, 1, 0, 3, [2, '三和'], [2, '三和'], { anim: 'fade' }))
      .concat(fly(L9, 0, 3, 2, 0, 6, [2, '三和'], [2, '三和'], { anim: 'fade' }))
      .concat(fly(L9, 0, 9, 2, 6, 2, [2, '三和'], [2, '三和', 0.3], { anim: 'fade', out: [2, '五和'] }))
      .concat(fly(L9, 2, 6, 1, 3, 2, [2, '五和'], [2, '五和'], { anim: 'fade' }))
      .concat([
        lbl(860, 455, '每人都要分到奇数个', RED, [1, '每人'], { size: 54, out: [2, '三和'] }),
        num(1400, 390, '3', RED, [2, '三和', 0.3], 70, { out: [2, '五和'] }), num(1400, 520, '8', BLUE, [2, '八'], 70, { out: [2, '五和'] }), cross(1490, 520, [2, '不行'], { out: [2, '五和'] }),
        num(1400, 390, '5', RED, [2, '五和', 0.3], 70), num(1400, 520, '6', BLUE, [2, '六'], 70), cross(1490, 520, [2, '也不行']),
        node(560, 680, 660, '2 个奇数加起来 → 偶数', BLUE, [4, 0], { size: 50 }), node(1340, 680, 480, '11 → 奇数', RED, [5, 0], { size: 50 }),
        num(995, 680, '≠', RED, [5, '对不上'], 80), stamp(960, 815, '不能！怎么分都不行', [5, '怎么'], { size: 54 })
      ])
  })

  /* ---------- 10 第二招：11 个分 3 人 ---------- */
  var L10 = { x0: 560, g: 84, s: 72, ys: [250, 365, 470, 575], k: 'apple' }
  S.push({
    tag: '第二招 | 对得上呢？',
    beats: [
      B('要是分给 3 个小朋友，都是奇数个呢？', '要是分给三个小朋友，每人都是奇数个呢？', ASK),
      B('三个奇数加起来是奇数，11 也是，对上了！', '三个奇数加起来，是奇数；十一也是奇数，对上了！', UP),
      B('试着分一种：3 + 3 + 5 = 11，能办到！', '试着分一种：三加三加五，等于十一，能办到！', { pitch: '+5Hz', pause: 1 })
    ],
    els: [0, 1, 2].map(function (i) { return kid(420, L10.ys[i + 1], 'kid' + i, [0, '三个', i * 0.1], 92) })
      .concat(row(L10, 0, 0, 11, 0, { out: [2, '三加'] }))
      .concat(fly(L10, 0, 0, 1, 0, 3, [2, '三加'], [2, '三加'], { anim: 'fade' })).concat(fly(L10, 0, 3, 2, 0, 3, [2, '三加'], [2, '三加', 0.4], { anim: 'fade' })).concat(fly(L10, 0, 6, 3, 0, 5, [2, '三加'], [2, '三加', 0.8], { anim: 'fade' }))
      .concat([
        lbl(860, 470, '每人都要分到奇数个', RED, [0, '每人'], { size: 54, out: [2, '三加'] }),
        node(560, 700, 660, '3 个奇数加起来 → 奇数', RED, [1, 0], { size: 50 }), node(1340, 700, 480, '11 → 奇数', RED, [1, '十一'], { size: 50 }), check(995, 700, [1, '对上']),
        num(1390, 420, '3 + 3 + 5 = 11', INK, [2, '三加'], 66), stamp(1390, 550, '能办到', [2, '能办到'], { size: 60, color: GREEN })
      ])
  })

  /* ---------- 11 第二招：往哪边走 ---------- */
  S.push({
    tag: '第二招 | 往哪边走',
    beats: [
      B('几个奇数加起来，和总数比奇偶：', '几个奇数加起来，和总数比奇偶：'),
      B('对不上，就不能；对得上，就试着分一种。', '对不上，就不能；对得上，就试着分一种。', { pause: 0.5 })
    ],
    els: [
      node(960, 230, 860, '几个人分到奇数个 → 几个奇数相加', ORANGE, 0, { size: 48 }), flowArrow(960, 274, 344, [0, '和总']),
      node(960, 390, 640, '和总数的奇偶比一比', INK, [0, '和总'], { size: 52 }),
      line2(820, 436, 560, 530, [1, '对不上']), line2(1100, 436, 1360, 530, [1, '对得上']),
      node(530, 576, 460, '对不上', RED, [1, '对不上'], { size: 54 }), node(1390, 576, 460, '对得上', GREEN, [1, '对得上'], { size: 54 }),
      flowArrow(530, 624, 704, [1, '就不能']), flowArrow(1390, 624, 704, [1, '试着']),
      node(530, 752, 460, '不能', RED, [1, '就不能'], { size: 58 }), node(1390, 752, 520, '试着分一种', GREEN, [1, '试着'], { size: 54 })
    ]
  })

  /* ---------- 12 第二招 你来试：14 颗糖 ---------- */
  var KX = [460, 800, 1230], G12 = [[3, 392], [5, 664], [6, 1060]], e12 = [], ci = 0
  G12.forEach(function (g, gi) {
    for (var i = 0; i < g[0]; i++, ci++) {
      var sx = 414 + ci * 84, tx = g[1] + i * 68
      e12.push({ t: 'item', k: 'candy', x: sx, y: 270, size: 78, at: add([0, '十四'], ci * 0.04), out: [3, '三加'], overlapOk: true })
      e12.push({ t: 'item', k: 'candy', x: tx, y: 600, size: 66, at: [3, '三加'], anim: 'fade', move: [add([3, '三加'], gi * 0.4), sx - tx, -330], overlapOk: true })
    }
  })
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('14 颗糖，全部分给 3 个小朋友。', '你来试：十四颗糖，全部分给三个小朋友。', ASK),
      B('两人分到奇数颗，一人偶数颗，能办到吗？', '两人分到奇数颗，一人分到偶数颗，能办到吗？', { rate: '-6%', pause: 5 }),
      B('加起来是偶数，14 也是偶数，对上了！', '两个奇数，再加偶数，等于偶数；十四也是偶数，对上了！'),
      B('比如 3 + 5 + 6 = 14，能办到，对了！', '比如，三加五加六，等于十四，能办到，对了！', { pitch: '+5Hz', pause: 1 })
    ],
    els: e12.concat(KX.map(function (x, i) { return kid(x, 420, 'kid' + i, [0, '三个', i * 0.1], 104) }))
      .concat([
        lbl(KX[0], 515, '奇数颗', RED, [1, '两人'], { size: 46, glow: [2, '两个'] }), lbl(KX[1], 515, '奇数颗', RED, [1, '两人'], { size: 46, glow: [2, '两个'] }), lbl(KX[2], 515, '偶数颗', BLUE, [1, '一人'], { size: 46, glow: [2, '再加'] }),
        lbl(1560, 385, '能办到吗？', RED, [1, '能办到'], { size: 50 }),
        { t: 'slot', id: 'a12', x: 1560, y: 500, size: 130, at: [1, '能办到'] },
        { t: 'think', x: 960, y: 790, at: [1, '能办到', 1.1], from: 5, pulse: 'a12' },
        node(570, 710, 700, '奇 + 奇 + 偶 → 偶数', BLUE, [2, '等于'], { size: 50 }), node(1330, 710, 480, '14 → 偶数', BLUE, [2, '十四'], { size: 50 }), check(1005, 710, [2, '对上']),
        num(780, 830, '3 + 5 + 6 = 14', INK, [3, '三加'], 64),
        fill('a12', [3, '能办到'], kl('能', 90)), stamp(1330, 825, '能办到', [3, '对了'], { size: 54, color: GREEN })
      ])
  })

  /* ---------- 13 第三招：挨着的三个，和 15 ---------- */
  var RY = [285, 405, 525], UX = 560, UW = 320, BW = 110
  function bar(r, w, s, at, o) { /* 一样长的一截 */
    o = o || {}
    return svg(UX, RY[r] - 45, w, 90, '<rect x="3" y="3" width="' + (w - 6) + '" height="84" rx="14" fill="' + (o.bg || '#c9dcf0') + '" stroke="' + INK + '" stroke-width="4"/><text x="' + w / 2 + '" y="66" font-family="Num" font-weight="700" font-size="58" text-anchor="middle" fill="' + (o.c || RED) + '">' + s + '</text>', at, { out: o.out, anim: 'fade' })
  }
  function plus1(r, c, at, o) {
    o = o || {}
    return svg(UX + UW + c * BW + 4, RY[r] - 45, BW - 4, 90, '<rect x="3" y="3" width="' + (BW - 10) + '" height="84" rx="14" fill="#f8d590" stroke="' + INK + '" stroke-width="4"/><text x="' + (BW - 4) / 2 + '" y="62" font-family="Num" font-weight="700" font-size="48" text-anchor="middle" fill="' + INK + '">1</text>', at, { anim: o.anim || 'pop', out: o.out, move: o.move, glow: o.glow })
  }
  S.push({
    tag: '第三招 | 先找中间数',
    beats: [
      B('三个挨着的号码，加起来是 15，最小是几？', '牛牛抽到三个挨着的号码，加起来是十五，最小的是几？', { rate: '-6%', pause: 0.5 }),
      B('第三招：先找中间数！', '第三招：先找中间数！', UP),
      B('第一个比中间小 1，最后一个比中间大 1；', '第一个，比中间小一；最后一个，比中间大一；'),
      B('把多的 1 挪过去，三个就一样大！', '把多的一，挪过去，三个就一样大！', UP),
      B('都是中间数：5 + 5 + 5 = 15，中间是 5；', '都是中间数：五加五加五，等于十五，中间是五；'),
      B('前面是 4，后面是 6，最小的是 4！', '前面是四，后面是六，最小的是四！', { pitch: '+5Hz', pause: 1 })
    ],
    els: ['第一个', '中间', '最后一个'].map(function (s, i) { return lbl(400, RY[i], s, i === 1 ? RED : GREY, [0, '三个', i * 0.15], { size: 50, glow: i === 1 ? [1, '中间'] : undefined }) })
      .concat([0, 1, 2].map(function (r) { return bar(r, UW, '?', [0, '三个', r * 0.15], { out: [4, '五加'] }) }))
      .concat([
        plus1(1, 0, [0, '三个', 0.3], { out: [4, '五加'] }), plus1(2, 0, [0, '三个', 0.4], { out: [4, '五加'] }),
        plus1(2, 1, [0, '三个', 0.5], { glow: [2, '最后'], out: [3, '挪过去'] }),
        plus1(0, 0, [3, '挪过去'], { anim: 'fade', move: [[3, '挪过去'], BW, RY[2] - RY[0]], out: [4, '五加'] }),
        lbl(1080, RY[0], '小 1', BLUE, [2, '小'], { size: 50, out: [3, 0] }), lbl(1200, RY[2], '大 1', ORANGE, [2, '大'], { size: 50, out: [3, 0] }),
        lbl(1150, RY[1], '一样大！', GREEN, [3, '一样大'], { size: 54, out: [4, '五加'] }),
        lbl(1500, RY[0], '加起来是 15', INK, [0, '加起来'], { size: 54 }), lbl(1500, RY[1], '最小的是几？', RED, [0, '最小'], { size: 54 }),
        { t: 'slot', id: 'a13', x: 1500, y: RY[2] + 10, size: 130, at: [0, '最小'] }, fill('a13', [5, '最小'], '4')
      ])
      .concat([0, 1, 2].map(function (r) { return bar(r, UW + BW, '5', [4, '五加', r * 0.35], { c: INK, bg: '#fbe3ad' }) }))
      .concat([num(780, 660, '5 + 5 + 5 = 15', INK, [4, '五加'], 66), odd(780, 790, '5', [4, '中间是'], { glow: [4, '中间是'] }), cd(640, 790, '4', [5, '四'], { c: BLUE }), cd(920, 790, '6', [5, '六'], { c: BLUE }), stamp(1330, 780, '最小的是 4', [5, '最小'], { size: 58 })])
  })

  /* ---------- 14 第三招：挨着的奇数号，和 21 ---------- */
  function hop(x1, x2, y, s, c, at) { return { t: 'arc', x1: x1, x2: x2, y: y, s: s, color: c, at: at } }
  S.push({
    tag: '第三招 | 挨着的奇数号',
    beats: [
      B('三个挨着的奇数号，加起来是 21 呢？', '要是三个挨着的奇数号，加起来是二十一呢？', ASK),
      B('还是三个中间数：7 + 7 + 7，中间是 7。', '还是三个中间数：七加七加七，等于二十一，中间是七。'),
      B('小心！奇数号隔着偶数，每次差 2！', '小心！奇数号，中间隔着偶数，每个比前一个，多二！', UP),
      B('是 5、7、9，最小是 5，不是 6！', '所以，是五、七、九，最小的是五，不是六！', { pitch: '+5Hz', pause: 1 })
    ],
    els: [
      lbl(960, 250, '三个挨着的奇数号，加起来是 21', INK, [0, 0.2], { size: 58 }),
      num(960, 360, '7 + 7 + 7 = 21', INK, [1, '七加'], 72)
    ].concat([4, 5, 6, 7, 8, 9, 10].map(function (n, i) { return cd(510 + i * 150, 620, n, add([1, '中间是'], Math.abs(i - 3) * 0.08), { dim: n % 2 ? undefined : [2, '隔着'] }) }))
      .concat([odd(960, 620, 7, [1, '中间是', 0.3], { glow: [1, '中间是', 0.4], glow2: [3, '七'] }), odd(660, 620, 5, [3, '五']), odd(1260, 620, 9, [3, '九']),
        hop(680, 940, 505, '多 2', ORANGE, [2, '多二']), hop(980, 1240, 505, '多 2', ORANGE, [2, '多二', 0.3]),
        cross(810, 720, [3, '不是']), stamp(960, 815, '最小的是 5', [3, '最小'], { size: 60 })])
  })

  /* ---------- 15 第三招：五个数也一样 + 差几 ---------- */
  S.push({
    tag: '第三招 | 看差几',
    beats: [
      B('五个挨着的数，前后也抵消，是五个中间数。', '五个挨着的数，前后也抵消，和是五个中间数。'),
      B('再往两边写：看清每次差 1，还是差 2。', '再往两边写：挨着的，多一；奇数号、偶数号，多二。', { pause: 0.5 })
    ],
    els: [2, 3, 4, 5, 6].map(function (n, i) { return (n === 4 ? odd : cd)(660 + i * 150, 350, n, [0, '五个', i * 0.1], n === 4 ? { glow: [0, '中间'] } : {}) })
      .concat([
        svg(660, 200, 600, 92, '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M150 90 Q300 -10 450 90" fill="none" stroke="' + GREEN + '" stroke-width="6" stroke-linecap="round"/><path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M0 90 C90 -24 510 -24 600 90" fill="none" stroke="' + ORANGE + '" stroke-width="6" stroke-linecap="round"/>', [0, '前后'], { draw: true }), lbl(1450, 300, '抵消', GREEN, [0, '抵消'], { size: 50 }),
        num(960, 480, '4 + 4 + 4 + 4 + 4 = 20', INK, [0, '和是'], 58),
        node(530, 620, 560, '挨着的数', BLUE, [1, '往两边'], { size: 52 }), node(1390, 620, 560, '奇数号、偶数号', RED, [1, '多一', 0.7], { size: 52 }),
        flowArrow(530, 668, 728, [1, '多一']), flowArrow(1390, 668, 728, [1, '多二']),
        node(530, 776, 560, '每次差 1：4、5、6', BLUE, [1, '多一'], { size: 50 }), node(1390, 776, 560, '每次差 2：5、7、9', RED, [1, '多二'], { size: 50 })
      ])
  })

  /* ---------- 16 第三招 你来试：偶数号，和 24 ---------- */
  S.push({
    tag: '第三招 | 你来试',
    beats: [
      B('三个挨着的偶数号，加起来是 24。', '你来试：三个挨着的偶数号，加起来是二十四。', ASK),
      B('最小的号码是几？', '最小的号码是几？', { rate: '-6%', pause: 5 }),
      B('8 + 8 + 8 = 24，中间是 8；', '八加八加八，等于二十四，中间是八；'),
      B('每次差 2：6、8、10，最小是 6，对了！', '隔一个写一个：六、八、十，最小的是六，对了！', { pitch: '+5Hz', pause: 1 })
    ],
    els: [
      lbl(960, 250, '三个挨着的偶数号，加起来是 24', INK, [0, '三个'], { size: 58 }),
      cd(640, 400, '?', [0, '三个', 0.2], { w: 120, h: 124, fs: 66, c: GREY, out: [3, '六'] }), cd(800, 400, '?', [0, '三个', 0.3], { w: 120, h: 124, fs: 66, c: GREY, out: [2, '中间'] }), cd(960, 400, '?', [0, '三个', 0.4], { w: 120, h: 124, fs: 66, c: GREY, out: [3, '十'] }),
      even(800, 400, '8', [2, '中间'], { w: 120, h: 124, fs: 66 }), even(640, 400, '6', [3, '六'], { w: 120, h: 124, fs: 66 }), even(960, 400, '10', [3, '十'], { w: 120, h: 124, fs: 66 }),
      lbl(1330, 355, '最小的是几？', RED, [1, 0], { size: 50 }), { t: 'slot', id: 'a16', x: 1330, y: 470, size: 130, at: [1, '几'] },
      { t: 'think', x: 960, y: 790, at: [1, '几', 0.6], from: 5, pulse: 'a16' },
      num(800, 600, '8 + 8 + 8 = 24', INK, [2, '八加'], 70),
      fill('a16', [3, '最小'], '6'), stamp(960, 770, '最小的是 6', [3, '对了'], { size: 60 })
    ]
  })

  /* ---------- 17 挑战：20 个苹果分 5 人 ---------- */
  var L17 = { x0: 200, g: 80, s: 72, ys: [270], k: 'apple' }
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('20 个苹果，全部分给 5 个小朋友。', '二十个苹果，全部分给五个小朋友。', ASK),
      B('每人都分到奇数个，能吗？用哪一招？', '每人都分到奇数个，能办到吗？用哪一招？', { rate: '-6%', pause: 5 }),
      B('问能不能分，用第二招！', '问能不能分，用第二招！', UP),
      B('五个奇数加起来是奇数，20 是偶数，', '五个奇数加起来，是奇数；二十，是偶数；'),
      B('对不上，怎么分都不行，对了！', '对不上，怎么分都不行，对了！', { pitch: '+5Hz', pause: 1 })
    ],
    els: row(L17, 0, 0, 20, [0, '二十']).concat([0, 1, 2, 3, 4].map(function (i) { return kid(480 + i * 170, 420, 'kid' + i, [0, '五个', i * 0.1], 108) }))
      .concat([0, 1, 2, 3, 4].map(function (i) { return lbl(480 + i * 170, 520, '奇数个', RED, [1, '每人'], { size: 44, glow: [3, '五个'] }) }))
      .concat([
        lbl(1520, 385, '能办到吗？', RED, [1, '能办到'], { size: 50 }), { t: 'slot', id: 'a17', x: 1520, y: 500, size: 140, at: [1, '能办到'] },
        { t: 'think', x: 960, y: 790, at: [1, '哪一招', 0.8], from: 5, pulse: 'a17' },
        lbl(820, 610, '第二招：奇偶对一对', RED, [2, '第二招'], { size: 54 }),
        node(560, 715, 660, '5 个奇数加起来 → 奇数', RED, [3, 0], { size: 50 }), node(1340, 715, 480, '20 → 偶数', BLUE, [3, '二十'], { size: 50 }), num(995, 715, '≠', RED, [4, '对不上'], 80),
        fill('a17', [4, '怎么'], kl('不能', 62)), stamp(960, 835, '怎么分都不行', [4, '对了'], { size: 52 })
      ])
  })

  /* ---------- 18 口诀（讲解页原文） ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      B('不算得数数奇数，奇数个奇是奇数；', '口诀：不算得数，数奇数，奇数个奇，是奇数；', { rate: '-15%' }),
      B('分不分得成，奇偶对一对；', '分不分得成，奇偶，对一对；', { rate: '-15%' }),
      B('挨着三个数，和是三个中间数。', '挨着三个数，和是，三个中间数。', { rate: '-15%', pause: 0.6 })
    ],
    els: [
      { t: 'paper', x: 960, y: 500, w: 1500, h: 560, at: 0 },
      { t: 'chant', x: 960, y: 350, s: '不算得数数奇数，奇数个奇是奇数；', color: BLUE, size: 64, at: [0, '不算'] },
      { t: 'chant', x: 960, y: 500, s: '分不分得成，奇偶对一对；', color: RED, size: 64, at: 1 },
      { t: 'chant', x: 960, y: 650, s: '挨着三个数，和是三个中间数。', color: GREEN, size: 64, at: 2 }
    ]
  })

  /* ---------- 19 结尾 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      B('三招都学会了！', '三招都学会了！', UP),
      B('想一想：本子第一页写 1，第二页写 2，', '想一想：本子第一页写一，第二页写二，', ASK),
      B('从第三页起，每页都是前两页的和。', '从第三页起，每页写的，都是前两页的和。', ASK),
      B('第十页上的数，是奇数还是偶数？', '第十页上的数，是奇数还是偶数？', { rate: '-6%', pause: 1 }),
      B('快去练习纸上试试吧！', '快去练习纸上，试试吧！')
    ],
    els: mapEls(0, true).concat(MX.map(function (x) { return check(x + 225, 680, 0, { sfx: false }) })).concat([
      cd(560, 775, 1, [1, '写一'], { out: [4, 0] }), cd(690, 775, 2, [1, '写二'], { out: [4, 0] }), cd(820, 775, '1+2', [2, '前两页'], { w: 124, fs: 46, out: [4, 0] }),
      num(945, 775, '…', GREY, [2, '前两页', 0.3], 60, { out: [4, 0] }), cd(1070, 775, '?', [3, 0], { c: RED, out: [4, 0] }),
      lbl(560, 860, '第一页', GREY, [1, '第一页'], { size: 38, out: [4, 0] }), lbl(690, 860, '第二页', GREY, [1, '第二页'], { size: 38, out: [4, 0] }), lbl(820, 860, '第三页', GREY, [2, '第三页'], { size: 38, out: [4, 0] }), lbl(1070, 860, '第十页', RED, [3, 0], { size: 38, out: [4, 0] }),
      lbl(1330, 775, '奇数还是偶数？', RED, [3, '还是'], { size: 50, out: [4, 0] }),
      { t: 'tape', x: 960, y: 790, s: '快去练习纸上试试吧！', size: 50, at: [4, '练习纸'] }
    ])
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    e.movs.forEach(function (m, k) {
      if (k === n - 1) m.glow = [0, '学会', 0.3]
      if (k >= n) { m.dim = 0; e.sits[k].dim = 0 }
    })
    for (var k = 0; k < n; k++) e.push(check(MX[k] + 225, 680, k === n - 1 ? [0, '学会', 0.3] : 0, { sfx: k === n - 1 ? undefined : false }))
    var t = [
      ['第一招学会了！可要是问能不能分呢？', '第一招学会了！可要是问，能不能分呢？'],
      ['第二招学会了！可要是求号码是几呢？', '第二招学会了！可要是问，号码是几呢？'],
      ['第三招也学会了！来个挑战！', '第三招也学会了！来个挑战！']
    ][n - 1]
    return { tag: '奇数和偶数 | 学到哪了', beats: [B(t[0], t[1], { pitch: '+5Hz', pause: 0.4 })], els: e }
  }
  S.splice(17, 0, mapScene(3))
  S.splice(13, 0, mapScene(2))
  S.splice(9, 0, mapScene(1))

  /* 封面 */
  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 数与计算 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 270, s: '奇数和偶数', size: 130, at: 0 },
      { t: 'txt', x: 960, y: 420, s: '只数奇数有几个 · 奇偶对一对 · 先找中间数', size: 54, color: RED, font: 'kl', at: 0 }
    ].concat(strip10(600, 0)).concat([lbl(960, 790, '11 + 12 + … + 19，不算也知道奇偶？', BLUE, 0, { size: 56 })])
  }

  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
