/* 火柴棒游戏 · 讲解视频分镜（2026-12-24 重做，method 两招，招名和口诀照讲解页；tri / squ 归第一招，compare 归第二招）
 * 先想一想：摆第二个三角形又拿 3 根，要这么多吗？共用一根，只添 2 根。
 * 第一招 头一个整摆：4 个三角形 3 + 2 + 2 + 2 = 9；4 个正方形 4 + 3 + 3 + 3 = 13（小心只添 3 次）；你来试 6 个三角形 13 根；
 *   接着摆（已有 3 个，再摆 2 个添 4 根，不是 3 + 2）；倒过来问：11 根摆 5 个三角形，12 根也是 5 个；你来试 16 根摆 5 个正方形。
 * 第二招 挨着省一根（冲突：两边都算太麻烦）：4 个三角形 3 处挨着，多用 3 根（12 − 9 = 3）；你来试 5 个正方形多用 4 根；倒过来问：省 5 根是 6 个。
 * 挑战：有 8 根，想摆 5 个三角形，还差 3 根（第一招）；一排正方形省了 6 根，是 7 个（第二招）。拓展：lesson.think，只问不答。
 * tri() / squ() 连着摆一排（后面添的火柴是蓝杆），inT() / inS() 图形里写数，dotsT() / dotsS() 挨着的地方标号，loose() 一堆散的火柴。
 * 公用 helper 和 fendui 一样，来自 paidui。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'

  /* 一句：say 里字后面加 ^ 或 ~ 定读音，逐字写明；字幕和锚点不受影响 */
  var RD = { '数^': '蜀', '数~': '树', '行^': '航', '划^': '画', '差^': '岔', '挨^': '哀', '倒^': '到', '几^': '挤' }
  function B(sub, say, o) {
    var b = { sub: sub, say: say.replace(/[\^~]/g, '') }
    var t = say.replace(/.[\^~]/g, function (m) { if (!RD[m]) throw new Error('没有读音记号 ' + m); return RD[m] })
    if (t !== b.say) b.tts = t
    for (var k in o || {}) b[k] = o[k]
    return b
  }
  /* 手写体里的阿拉伯数字换成 Num 字体（0 不会看成方块） */
  function N(s) { return s.replace(/\d+/g, '<span style="font-family:Num;font-weight:600">$&</span>') }
  function add(at, dt) {
    if (!Array.isArray(at)) return [at, dt]
    if (typeof at[1] === 'string') return [at[0], at[1], (at[2] || 0) + dt]
    return [at[0], (at[1] || 0) + dt]
  }
  function lbl(x, y, s, color, at, o) {
    o = o || {}
    var f = o.font || 'kl'
    return { t: 'txt', id: o.id, x: x, y: y, s: f === 'kl' ? N(s) : s, size: o.size || 44, font: f, color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, glow2: o.glow2, dim: o.dim, overlapOk: true, move: o.move }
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
      '<text x="' + w / 2 + '" y="' + (h / 2 + fs * 0.36) + '" font-family="KL" font-size="' + fs + '" text-anchor="middle" fill="' + INK + '">' + text.replace(/\d+/g, '<tspan font-family="Num" font-weight="600">$&</tspan>') + '</text>'
    var e = svg(cx - w / 2, cy - h / 2, w, h, html, at, { out: o.out, glow: o.glow, anim: 'pop', dim: o.dim })
    e.overlapOk = !!o.overlapOk
    return e
  }
  function flowArrow(x, y1, y2, at) { return { t: 'varrow', x: x, y1: y1, y2: y2, color: GREY, at: at } }
  function line2(x1, y1, x2, y2, at) { return { t: 'seg', x1: x1, y1: y1, x2: x2, y2: y2, color: GREY, sw: 5, at: at } }
  function harrow(x1, x2, y, color, at, o) { return { t: 'harrow', x1: x1, x2: x2, y: y - 15, color: color, at: at, out: o && o.out } }
  /* 红色手画的叉，s = 边长 */
  function cross(x, y, at, s, o) {
    s = s || 80
    var html = '<g transform="scale(' + s / 80 + ')"><path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M12 12 L68 68 M68 12 L12 68" fill="none" stroke="' + RED + '" stroke-width="10" stroke-linecap="round"/></g>'
    return svg(x - s / 2, y - s / 2, s, s, html, at, { draw: true, dur: 0.35, out: (o || {}).out })
  }
  function stamp(x, y, s, at, o) { return { t: 'stamp', x: x, y: y, s: N(s), color: (o && o.color) || RED, size: (o && o.size) || 56, rot: -4, at: at, out: o && o.out } }
  function check(x, y, at, o) { return { t: 'check', x: x, y: y, at: at, sfx: o && o.sfx, out: o && o.out } }
  function brace(x1, x2, y, label, color, at, o) { return { t: 'brace', x: (x1 + x2) / 2, y: y, w: x2 - x1, label: N(label), color: color, at: at, out: o && o.out } }
  function slot(id, x, y, at, size) { return { t: 'slot', id: id, x: x, y: y, size: size || 120, at: at } }
  function think(id, at) { return { t: 'think', x: 960, y: 790, at: at, from: 5, pulse: id } }
  function item(k, x, y, size, at, o) { o = o || {}; return { t: 'item', k: k, x: x, y: y, size: size, at: at, out: o.out, glow: o.glow, move: o.move, overlapOk: true } }

  /* 知识地图（两枝）：M = { name, w, sit, mov, kw, kw2 } */
  var MX = [540, 1380], MC = [BLUE, RED]
  function mapEls(M, at, lit) {
    var e = [node(960, 230, M.w, M.name, INK, at, { size: 52 })], sits = [], movs = []
    for (var i = 0; i < 2; i++) {
      var a = lit ? at : M.kw[i], b = lit ? at : M.kw2[i]
      e.push(line2(960 + (i ? 60 : -60), 275, MX[i], 377, a))
      var sn = node(MX[i], 422, 720, M.sit[i], MC[i], a, { size: 50 }); sits.push(sn); e.push(sn)
      e.push(flowArrow(MX[i], 470, 560, b))
      var mn = node(MX[i], 612, 560, M.mov[i], MC[i], b, { size: 54 }); movs.push(mn); e.push(mn)
    }
    e.sits = sits; e.movs = movs
    return e
  }
  function mapScene(M, n, sub, say) {
    var e = mapEls(M, 0, true)
    e.movs.forEach(function (m, k) {
      if (k === n - 1) m.glow = [0, '学会', 0.3]
      if (k >= n) { m.dim = 0; e.sits[k].dim = 0 }
    })
    for (var k = 0; k < n; k++) e.push(check(MX[k] + 215, 705, k === n - 1 ? [0, '学会', 0.3] : 0, { sfx: k === n - 1 ? undefined : false }))
    return { tag: M.name + ' | 学到哪了', beats: [B(sub, say, { pitch: '+5Hz', pause: 0.4 })], els: e }
  }
  var Q = { rate: '-6%' }, Q5 = { rate: '-6%', pause: 5 }, UP = { pitch: '+5Hz' }, OK = { pitch: '+5Hz', pause: 1 }
  /* 题目：左上小图标 + 两行字 */
  function ask(k, s1, at1, s2, at2) { return [item(k, 330, 250, 110, [0, 0.2]), lbl(1000, 220, s1, INK, at1, { size: 54 }), lbl(1000, 295, s2, RED, at2, { size: 52 })] }
  function cat() { return Array.prototype.concat.apply([], arguments) }
  var S = []

  /* ---------- 火柴 ---------- */
  var ADDW = '#a9cdf0' // 后面添的火柴：蓝杆
  function orient(a, b) {
    if (Math.abs(a[1] - b[1]) < 1) return a[0] < b[0] ? [a, b] : [b, a]
    return a[1] > b[1] ? [a, b] : [b, a]
  }
  /* 画 E 里的火柴：f(k, j) 第 k 个图形第 j 根的时刻；o.from 从第几个起是蓝杆（默认 1），o.sh(j) 第 j 处共用那根亮的时刻 */
  function draw(E, f, o) {
    o = o || {}
    var c = {}
    return E.map(function (e) {
      var j = c[e.k] = c[e.k] === undefined ? 0 : c[e.k] + 1, ab = orient(e.a, e.b)
      return { t: 'match', x1: ab[0][0], y1: ab[0][1], x2: ab[1][0], y2: ab[1][1], wood: !o.plain && e.k >= (o.from || 1) ? ADDW : undefined, at: f(e.k, j), out: o.out, glow: e.sh && o.sh ? o.sh(e.sh) : undefined, overlapOk: true }
    })
  }
  /* 连排三角形：顶点交替在下、上两排，x0 左下角，B 底边 y，L 边长 */
  function triP(n, x0, b, L) { var p = []; for (var i = 0; i <= n + 1; i++) p.push(i % 2 ? [x0 + i * L / 2, b - L * 0.866] : [x0 + i * L / 2, b]); return p }
  function tri(n, x0, b, L, f, o) {
    var p = triP(n, x0, b, L), E = [{ a: p[0], b: p[2], k: 0 }, { a: p[0], b: p[1], k: 0 }, { a: p[1], b: p[2], k: 0, sh: n > 1 ? 1 : 0 }]
    for (var i = 1; i < n; i++) E.push({ a: p[i], b: p[i + 2], k: i }, { a: p[i + 1], b: p[i + 2], k: i, sh: i < n - 1 ? i + 1 : 0 })
    return draw(E, f, o)
  }
  function squ(n, x0, top, s, f, o) {
    var E = []
    for (var k = 0; k < n; k++) {
      var l = x0 + k * s, r = l + s
      if (!k) E.push({ a: [l, top + s], b: [l, top], k: 0 })
      E.push({ a: [l, top], b: [r, top], k: k }, { a: [l, top + s], b: [r, top + s], k: k }, { a: [r, top + s], b: [r, top], k: k, sh: k < n - 1 ? k + 1 : 0 })
    }
    return draw(E, f, o)
  }
  function inT(txts, x0, b, L, f, o) { o = o || {}; return txts.map(function (s, k) { return num(x0 + (k + 1) * L / 2, b - L * 0.866 * (k % 2 ? 0.66 : 0.31), s, o.color || (k ? BLUE : GREEN), f(k), o.size || L * 0.24, { out: o.out, glow: o.glow && o.glow(k) }) }) }
  function inS(txts, x0, top, s, f, o) { o = o || {}; return txts.map(function (t, k) { return num(x0 + (k + 0.5) * s, top + s / 2, t, o.color || (k ? BLUE : GREEN), f(k), o.size || s * 0.32, { out: o.out }) }) }
  /* 挨着的地方：红圈标号 */
  function mark(x, y, s, at) { return svg(x - 25, y - 25, 50, 50, '<circle cx="25" cy="25" r="21" fill="#fffaf0" stroke="' + RED + '" stroke-width="4"/><text x="25" y="36" font-family="Num" font-weight="600" font-size="31" text-anchor="middle" fill="' + RED + '">' + s + '</text>', at, { anim: 'pop' }) }
  function dotsT(n, x0, b, L, f) { var p = triP(n, x0, b, L), e = []; for (var j = 1; j < n; j++) e.push(mark((p[j][0] + p[j + 1][0]) / 2, b - L * 0.433, j, f(j))); return e }
  function dotsS(n, x0, top, s, f) { var e = []; for (var j = 1; j < n; j++) e.push(mark(x0 + j * s, top + s / 2, j, f(j))); return e }
  function loose(n, x, y, g, len, at, o) { var e = []; o = o || {}; for (var i = 0; i < n; i++) e.push({ t: 'match', x1: x + i * g, y1: y + len, x2: x + i * g, y2: y, wood: o.wood && o.wood(i), at: add(at, i * 0.04), out: o.out, glow: o.glow && o.glow(i), overlapOk: true }); return e }
  function seq(at, k, d, d2) { return function (i, j) { return add(at, (i - (k || 0)) * (d || 0.3) + (j || 0) * (d2 || 0.08)) } }

  var M = {
    name: '火柴棒游戏', w: 420,
    sit: ['连着摆一排，问要几根', '分开摆，问多用几根'],
    mov: ['① 头一个整摆', '② 挨着省一根'],
    kw: [[0, 0.2], [1, 0]], kw2: [[0, '头一个'], [1, '着省']]
  }

  /* 0 开场 */
  S.push({
    tag: null,
    beats: [B('小朋友，你好！', '小朋友，你好！', UP), B('今天，我们来玩火柴棒游戏！', '今天，我们来玩火柴棒游戏！')],
    els: cat([
      { t: 'txt', x: 960, y: 230, s: '奥数 · 线与图形', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 370, s: '火柴棒游戏', size: 130, at: [0, 0.2] }
    ], tri(4, 710, 745, 200, seq([0, 0.6], 0, 0.3, 0.1), { plain: true }))
  })

  /* 1 先想一想 */
  S.push({
    tag: '先想一想',
    beats: [
      B('小明用 3 根火柴，摆了一个三角形。', '小明用三根火柴，摆了一个三角形。'),
      B('要挨着摆第二个，他又拿了 3 根。', '要挨^着摆第二个，他又拿了三根。'),
      B('要这么多吗？', '要这么多吗？', { rate: '-6%', pause: 1 }),
      B('不用！共用一根，只要添 2 根。', '不用！两个三角形，共用一根，只要添两根。', { pitch: '+5Hz', pause: 0.6 })
    ],
    els: cat([item('kid0', 370, 440, 170, [0, 0.2]), lbl(370, 555, '小明', BLUE, [0, 0.2])],
      tri(2, 640, 600, 280, function (k, j) { return k ? [3, '只要', 0.2 + j * 0.3] : [0, 0.4 + j * 0.3] }, { sh: function () { return [3, '共用'] } }),
      loose(3, 1300, 350, 70, 190, [1, '又拿'], { out: [3, '只要'] }), [
      lbl(1370, 620, '又拿 3 根？', GREY, [1, '又拿'], { size: 56, out: [3, 0] }),
      lbl(780, 690, '3 根', GREEN, [0, '三根'], { size: 54 }), lbl(1090, 300, '共用一根', RED, [3, '共用'], { size: 50, out: [3, '只要'] }), lbl(930, 290, '添 2 根', BLUE, [3, '只要', 0.2], { size: 54 }),
      stamp(1420, 480, '只添 2 根', [3, '两根'], { size: 68 }), lbl(960, 810, '连着摆一排，要几根火柴？', RED, [3, '两根', 0.4], { size: 58 })
    ])
  })

  /* 2 地图 */
  S.push({
    tag: '今天学什么',
    beats: [
      B('连着摆一排，问要几根：头一个整摆；', '连着摆一排，问要几根，用第一招：头一个整摆；'),
      B('分开摆，问多用几根：挨着省一根。', '分开摆，问多用几根，用第二招：挨^着省一根。', { pause: 0.4 })
    ],
    els: mapEls(M, 0, false)
  })

  /* 3 第一招 */
  var K3 = [[1, 0], [2, '第二个'], [2, '第三个'], [2, '第四个']]
  S.push({
    tag: '第一招 | 头一个整摆',
    beats: [
      B('第一招：头一个整个摆，后面的靠着添。', '第一招：头一个，整个摆，后面的，靠着添。'),
      B('4 个三角形，头一个，整个摆，3 根；', '摆四个三角形。头一个，要三根；'),
      B('第二个靠着它，添 2 根；第三个、第四个也是。', '第二个靠着它，只添两根；第三个，添两根；第四个，添两根。'),
      B('3 + 2 + 2 + 2 = 9，一共 9 根！', '三加二，加二，加二，等于九，一共九根！', OK)
    ],
    els: cat([lbl(960, 225, '4 个三角形连着摆，要几根火柴？', INK, [0, 0.2], { size: 56 })],
      tri(4, 560, 590, 320, function (k, j) { return add(K3[k], j * 0.22) }),
      inT(['3', '+2', '+2', '+2'], 560, 590, 320, function (k) { return add(K3[k], 0.6) }), [
      num(850, 740, '3 + 2 + 2 + 2 = 9', RED, [3, '三加'], 84), stamp(1500, 740, '一共 9 根', [3, '一共'], { size: 66 })
    ])
  })

  /* 4 正方形，小心 */
  S.push({
    tag: '第一招 | 正方形',
    beats: [
      B('4 个正方形连着摆呢？', '四个正方形，连着摆呢？', Q),
      B('头一个 4 根，后面每个，只添 3 根。', '头一个四根，后面的，每个只添三根。'),
      B('4 + 3 + 3 + 3 = 13 根！', '四加三，加三，加三，等于十三根！', UP),
      B('小心！摆 4 个，只添 3 次，头一个不用添。', '小心！摆四个，只添三次，因为头一个，是整个摆的。', { pause: 0.8 })
    ],
    els: cat([lbl(960, 225, '4 个正方形连着摆，要几根火柴？', INK, [0, 0.2], { size: 56 })],
      squ(4, 520, 310, 220, function (k, j) { return k ? [1, '每个', (k - 1) * 0.5 + j * 0.15] : [1, j * 0.2] }),
      inS(['4', '+3', '+3', '+3'], 520, 310, 220, function (k) { return k ? [1, '每个', (k - 1) * 0.5 + 0.4] : [1, 0.8] }), [
      num(850, 690, '4 + 3 + 3 + 3 = 13', RED, [2, '四加'], 80), stamp(1500, 690, '一共 13 根', [2, '十三'], { size: 60 }),
      brace(740, 1400, 588, '', BLUE, [3, '只添']), lbl(960, 815, '摆 4 个，只添 3 次', BLUE, [3, '只添'], { size: 60 })
    ])
  })

  /* 5 你来试 */
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('你来试：6 个三角形连着摆，', '你来试：六个三角形，连着摆，', Q),
      B('一共要几根火柴？', '一共，要几根火柴？', Q5),
      B('头一个 3 根，后面 5 个，每个添 2 根：', '头一个三根，后面还有五个，每个添两根：'),
      B('3 + 2 + 2 + 2 + 2 + 2 = 13，13 根！', '三加五个二，等于十三，一共十三根！', OK)
    ],
    els: cat([lbl(960, 220, '6 个三角形连着摆', INK, [0, 0.2], { size: 56 }), lbl(960, 295, '一共要几根火柴？', RED, [1, 0], { size: 52 })],
      tri(6, 390, 580, 240, seq([0, 0.4], 0, 0.25, 0.06), { plain: true, out: [2, 0] }), tri(6, 390, 580, 240, function () { return [2, 0] }),
      inT(['3', '+2', '+2', '+2', '+2', '+2'], 390, 580, 240, function (k) { return k ? [2, '每个', (k - 1) * 0.25] : [2, '三根'] }), [
      slot('a5', 1560, 470, [1, '几根']), think('a5', [1, '几根', 0.6]),
      num(790, 740, '3 + 2 + 2 + 2 + 2 + 2 = 13', RED, [3, 0], 72), fill('a5', [3, '一共'], '13'), stamp(1560, 640, '一共 13 根', [3, '一共', 0.5])
    ])
  })

  /* 6 接着摆 */
  S.push({
    tag: '第一招 | 接着摆',
    beats: [
      B('换个问法：已经摆好 3 个三角形，', '换个问法：小红已经摆好了三个三角形，', Q),
      B('接着再摆 2 个，还要添几根？', '接着再摆两个，还要添几根？', { rate: '-6%', pause: 0.6 }),
      B('是 3 + 2 吗？不对！头一个早就摆好了，', '是三加二吗？不对！头一个，早就摆好了，', UP),
      B('新摆的都靠着前一个，每个只添 2 根：', '新摆的，都靠着前一个，每个只添两根：'),
      B('2 + 2 = 4，还要添 4 根！', '二加二，等于四，还要添四根！', OK)
    ],
    els: cat([lbl(960, 225, '摆好了 3 个三角形，再摆 2 个，添几根？', INK, [0, 0.2], { size: 56 })],
      tri(5, 540, 560, 270, function (k, j) { return k < 3 ? [0, 0.4 + k * 0.3 + j * 0.08] : [3, '只添', (k - 3) * 0.6 + j * 0.25] }, { from: 3 }),
      inT(['', '', '', '+2', '+2'], 540, 560, 270, function (k) { return k < 3 ? 0 : [3, '只添', (k - 3) * 0.6 + 0.4] }).slice(3), [
      brace(540, 1060, 630, '早就摆好了', GREEN, [2, '早就']),
      num(500, 780, '3 + 2 = 5', GREY, [2, 0], 68), cross(720, 780, [2, '不对'], 80),
      num(1030, 780, '2 + 2 = 4', RED, [4, 0], 80), stamp(1480, 780, '还要添 4 根', [4, '还要'], { size: 62 })
    ])
  })

  /* 7 倒过来问 */
  function w7(i) { return i < 3 ? undefined : ADDW }
  S.push({
    tag: '第一招 | 倒过来问',
    beats: [
      B('倒过来问：11 根火柴，连着摆三角形，', '倒^过来问：十一根火柴，连着摆三角形，', Q),
      B('能摆几个？', '能摆几个？', { rate: '-6%', pause: 0.6 }),
      B('头一个用 3 根，还剩 11 − 3 = 8 根；', '头一个用三根，十一减三，还剩八根；'),
      B('8 根里，每 2 根摆一个，能摆 4 个；', '这八根，每两根摆一个，能摆四个；'),
      B('加上头一个，4 + 1 = 5，能摆 5 个！', '别忘了加上头一个：四加一，等于五，能摆五个！', OK),
      B('要是 12 根？剩 1 根不够摆，还是 5 个。', '要是十二根呢？多出一根，不够再摆一个，还是五个。', { pause: 0.6 })
    ],
    els: cat([lbl(960, 215, '11 根火柴，连着摆三角形，能摆几个？', INK, [0, 0.2], { size: 56 })],
      loose(11, 230, 310, 46, 130, [0, 0.4]), loose(11, 230, 310, 46, 130, [2, '还剩'], { wood: w7 }).slice(3), [
      brace(212, 340, 505, '头一个', GREEN, [2, '三根']), brace(354, 704, 505, '还剩 8 根', BLUE, [2, '还剩']),
    ], tri(5, 900, 510, 250, function (k, j) { return k ? [3, '每两', (k - 1) * 0.45 + j * 0.15] : [2, '三根', j * 0.2] }),
      inT(['1', '2', '3', '4', '5'], 900, 510, 250, function (k) { return k ? [3, '每两', (k - 1) * 0.45 + 0.3] : [2, '三根', 0.6] }, { color: INK }), [
      num(480, 640, '11 − 3 = 8', INK, [2, '十一'], 64), num(1010, 640, '4 + 1 = 5', RED, [4, '四加'], 72), stamp(1440, 640, '能摆 5 个', [4, '能摆'], { size: 62 }),
      lbl(720, 795, '12 根：剩 1 根，不够再摆', ORANGE, [5, '多出'], { size: 56 }), lbl(1420, 795, '还是 5 个', RED, [5, '还是'], { size: 60 })
    ])
  })

  /* 8 你来试 dao */
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('你来试：16 根火柴，连着摆正方形，正好用完，', '你来试：十六根火柴，连着摆正方形，正好用完，', Q),
      B('能摆几个？', '能摆几个？', Q5),
      B('头一个用 4 根，还剩 16 − 4 = 12 根；', '头一个用四根，十六减四，还剩十二根；'),
      B('每 3 根摆一个，12 根能摆 4 个；', '每三根摆一个，十二根，能摆四个；'),
      B('加上头一个，一共 5 个！', '加上头一个，一共五个！', OK)
    ],
    els: cat([lbl(960, 220, '16 根火柴，连着摆正方形，正好用完', INK, [0, 0.2], { size: 56 }), lbl(960, 295, '能摆几个？', RED, [1, 0], { size: 52 })],
      loose(16, 420, 420, 66, 170, [0, 0.4], { out: [2, 0] }),
      squ(5, 330, 380, 200, function (k, j) { return k ? [3, '每三', (k - 1) * 0.5 + j * 0.12] : [2, '四根', j * 0.15] }),
      inS(['1', '2', '3', '4', '5'], 330, 380, 200, function (k) { return k ? [3, '每三', (k - 1) * 0.5 + 0.3] : [2, '四根', 0.5] }, { color: INK }), [
      slot('a8', 1560, 480, [1, '几个']), think('a8', [1, '几个', 0.6]), fill('a8', [4, '一共'], '5'), stamp(1560, 650, '能摆 5 个', [4, '一共', 0.5]),
      num(560, 690, '16 − 4 = 12', INK, [2, '十六'], 64), num(1100, 690, '4 + 1 = 5', RED, [4, 0], 72),
      lbl(830, 800, '别忘了头一个！', ORANGE, [4, '头一个'], { size: 56 })
    ])
  })

  S.push(mapScene(M, 1, '第一招学会了！要是跟分开摆比呢？', '第一招学会了！要是，跟分开摆，比一比呢？'))

  /* 10 冲突 */
  function apart(n, x0, b, L, gap, f, o) { var e = []; for (var i = 0; i < n; i++) e = e.concat(tri(1, x0 + i * (L + gap), b, L, (function (i) { return function (k, j) { return add(f(i), j * 0.08) } })(i), o)); return e }
  S.push({
    tag: '第二招 | 太麻烦了',
    beats: [
      B('4 个三角形，一个一个分开摆，', '四个三角形，一个一个分开摆，', Q),
      B('比连着摆，要多用几根？', '比连着摆，要多用几根？', { rate: '-6%', pause: 0.5 }),
      B('两边都算出来，再减？太麻烦啦！', '两边都算出来，再减？太麻烦啦！', { pitch: '+5Hz', pause: 0.5 })
    ],
    els: cat([lbl(960, 225, '分开摆，比连着摆多用几根？', INK, [0, 0.2], { size: 56 }), lbl(380, 380, '分开摆', BLUE, [0, 0.4], { size: 52 }), lbl(380, 620, '连着摆', GREEN, [1, 0], { size: 52 })],
      apart(4, 560, 460, 180, 50, function (i) { return [0, 0.6 + i * 0.35] }, { plain: true }), tri(4, 560, 700, 180, seq([1, 0.2], 0, 0.25, 0.06), { plain: true }), [
      num(1580, 385, '3 + 3 + 3 + 3', GREY, [2, 0], 50), num(1290, 625, '3 + 2 + 2 + 2', GREY, [2, 0.4], 50),
      stamp(1590, 525, '太麻烦！', [2, '太麻烦'], { color: ORANGE, size: 66 })
    ])
  })

  /* 11 第二招 */
  S.push({
    tag: '第二招 | 挨着省一根',
    beats: [
      B('第二招：看有几处挨着，挨着一处就省一根。', '第二招：看有几处挨^着，挨^着一处，就省一根。'),
      B('数一数：1 处，2 处，3 处。', '数^一数^：一处，两处，三处。'),
      B('省了 3 根，所以分开摆，多用 3 根！', '省了三根，所以，分开摆，多用三根！', OK),
      B('验一验：12 − 9 = 3，对了！', '验一验：分开十二根，连着九根，十二减九，正好三根！', { pause: 0.4 }),
      B('小心！4 个只有 3 处挨着，个数比处数多 1。', '小心！四个三角形，只有三处挨^着，个数~，比处数~多一。', { pause: 0.5 })
    ],
    els: cat([lbl(960, 225, '看有几处挨着，挨着一处省一根', RED, [0, 0.2], { size: 56 })],
      tri(4, 420, 560, 290, function (k) { return [0, 0.4 + k * 0.2] }, { plain: true, sh: function (j) { return [1, ['一处', '两处', '三处'][j - 1]] } }), dotsT(4, 420, 560, 290, function (j) { return [1, ['一处', '两处', '三处'][j - 1]] }), [
      lbl(1440, 370, '3 处挨着，省 3 根', RED, [2, 0], { size: 56 }), stamp(1440, 500, '多用 3 根', [2, '多用'], { size: 68 }),
      num(780, 690, '12 − 9 = 3', GREEN, [3, '十二减'], 76), check(1040, 685, [3, '正好']),
      lbl(960, 815, '4 个三角形，3 处挨着：个数比处数多 1', ORANGE, [4, '只有'], { size: 56 })
    ])
  })

  /* 12 你来试 */
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('你来试：5 个正方形，分开摆，', '你来试：五个正方形，分开摆，', Q),
      B('比连着摆，要多用几根？', '比连着摆，要多用几根？', Q5),
      B('连着摆，有 4 处挨着，省了 4 根。', '连着摆，有四处挨^着，省了四根。'),
      B('所以，分开摆多用 4 根！', '所以，分开摆，多用四根！', OK)
    ],
    els: cat([lbl(960, 220, '5 个正方形，分开摆比连着摆', INK, [0, 0.2], { size: 56 }), lbl(960, 295, '要多用几根？', RED, [1, 0], { size: 52 })],
      squ(5, 330, 400, 200, seq([0, 0.4], 0, 0.25, 0.06), { plain: true, sh: function (j) { return [2, '四处', (j - 1) * 0.35] } }), dotsS(5, 330, 400, 200, function (j) { return [2, '四处', (j - 1) * 0.35] }), [
      slot('a12', 1560, 500, [1, '几根']), think('a12', [1, '几根', 0.6]), fill('a12', [3, '多用'], '4'), stamp(1560, 670, '多用 4 根', [3, '多用', 0.5]),
      lbl(830, 720, '4 处挨着，省 4 根', RED, [2, '省了'], { size: 62 })
    ])
  })

  /* 13 第二招倒过来 */
  S.push({
    tag: '第二招 | 倒过来问',
    beats: [
      B('倒过来问：连着摆一排三角形，省了 5 根，', '倒^过来问：连着摆一排三角形，比分开摆，省了五根，', Q),
      B('这一排有几个？', '这一排，有几个？', { rate: '-6%', pause: 0.6 }),
      B('省了 5 根，就有 5 处挨着；', '省了五根，就有五处挨^着；'),
      B('个数比处数多 1：5 + 1 = 6，是 6 个！', '个数~，比处数~多一：五加一，等于六，有六个！', OK)
    ],
    els: cat([lbl(960, 225, '连着摆一排三角形，省了 5 根，有几个？', INK, [0, 0.2], { size: 56 }),
      num(1130, 440, '……', GREY, [0, 1.2], 80, { out: [2, 0] })], tri(2, 640, 540, 240, seq([0, 0.5], 0, 0.3, 0.08), { plain: true, out: [2, 0] }),
      tri(6, 540, 540, 240, seq([2, 0], 0, 0.12, 0.03), { plain: true }), dotsT(6, 540, 540, 240, function (j) { return [2, '五处', (j - 1) * 0.25] }), [
      lbl(960, 630, '省 5 根，就是 5 处挨着', RED, [2, '五处'], { size: 56 }),
      num(780, 770, '5 + 1 = 6', RED, [3, '五加'], 84), stamp(1330, 770, '有 6 个', [3, '有六'], { size: 68 })
    ])
  })

  S.push(mapScene(M, 2, '两招都学会了！来个挑战！', '两招都学会了！来个挑战！'))

  /* 15 挑战一：cha */
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('挑战一：小明有 8 根火柴，', '挑战一：小明有八根火柴，', Q),
      B('想连着摆 5 个三角形，还差几根？', '想连着摆五个三角形，还差^几根？', Q5),
      B('用第一招，先算一共要几根：', '用第一招，先算一共要几根：'),
      B('3 + 2 + 2 + 2 + 2 = 11 根；', '三加四个二，等于十一，要十一根；'),
      B('11 − 8 = 3，还差 3 根！', '十一减八，等于三，还差^三根！', OK)
    ],
    els: cat([item('kid0', 330, 250, 110, [0, 0.2]), lbl(1000, 220, '小明有 8 根火柴，想连着摆 5 个三角形', INK, [0, 0.2], { size: 54 }), lbl(1000, 295, '还差几根？', RED, [1, '几根'], { size: 52 })],
      loose(8, 480, 400, 80, 200, [0, 0.4], { out: [2, 0] }),
      tri(5, 400, 590, 250, function (k, j) { return k ? [3, '四个二', (k - 1) * 0.3 + j * 0.1] : [3, 0.1 * j] }), inT(['3', '+2', '+2', '+2', '+2'], 400, 590, 250, function (k) { return k ? [3, '四个二', (k - 1) * 0.3 + 0.2] : [3, 0.4] }), [
      node(780, 440, 420, '① 头一个整摆', BLUE, [2, '第一招'], { size: 48, out: [3, 0] }),
      slot('a15', 1560, 480, [1, '几根']), think('a15', [1, '几根', 0.6]), fill('a15', [4, '三根'], '3'), stamp(1560, 650, '还差 3 根', [4, '三根', 0.5]),
      num(780, 700, '3 + 2 + 2 + 2 + 2 = 11', INK, [3, '等于'], 64), num(780, 815, '11 − 8 = 3', RED, [4, 0], 80)
    ])
  })

  /* 16 挑战二：sheng */
  S.push({
    tag: '挑战 | 省了几根',
    beats: [
      B('挑战二：连着摆一排正方形，', '挑战二：连着摆一排正方形，', Q),
      B('比分开摆省了 6 根，这一排有几个？', '比分开摆，省了六根，这一排，有几个？', Q5),
      B('用第二招：省 6 根，就是 6 处挨着。', '用第二招：省了六根，就是有六处挨^着。'),
      B('处数加 1，就是个数：', '处数~加一，就是个数~：'),
      B('6 + 1 = 7，这一排有 7 个！', '六加一，等于七，这一排，有七个！', OK)
    ],
    els: cat([lbl(960, 220, '连着摆一排正方形，比分开摆省了 6 根', INK, [0, 0.2], { size: 56 }), lbl(960, 295, '这一排有几个？', RED, [1, '几个'], { size: 52 }),
      num(1010, 480, '……', GREY, [0, 1.2], 80, { out: [2, 0] })], squ(2, 560, 390, 180, seq([0, 0.5], 0, 0.3, 0.08), { plain: true, out: [2, 0] }),
      squ(7, 270, 400, 150, seq([2, '六处'], 0, 0.15, 0.03), { plain: true }), dotsS(7, 270, 400, 150, function (j) { return [2, '六处', 0.5 + (j - 1) * 0.2] }), [
      slot('a16', 1570, 480, [1, '几个']), think('a16', [1, '几个', 0.6]), fill('a16', [4, '七个'], '7'), stamp(1570, 650, '有 7 个', [4, '七个', 0.5]),
      num(790, 670, '6 + 1 = 7', RED, [4, 0], 84), lbl(790, 800, '处数 + 1 = 个数', BLUE, [3, 0], { size: 58 }),
      node(1380, 835, 420, '② 挨着省一根', RED, [2, '第二招'], { size: 46 })
    ])
  })

  /* 17 口诀 */
  S.push({
    tag: '记住口诀',
    beats: [
      B('头一个整个摆，后面靠着添；', '口诀：头一个，整个摆，后面，靠着添；', { rate: '-15%' }),
      B('共用那一根，就是省下的。', '共用，那一根，就是，省下的。', { rate: '-15%', pause: 0.6 })
    ],
    els: [
      { t: 'paper', x: 960, y: 480, w: 1300, h: 420, at: 0 },
      { t: 'chant', x: 960, y: 400, s: '头一个整个摆，后面靠着添；', color: BLUE, size: 76, at: [0, '头一个'] },
      { t: 'chant', x: 960, y: 570, s: '共用那一根，就是省下的。', color: RED, size: 76, at: 1 }
    ]
  })

  /* 18 结尾 */
  S.push({
    tag: '今天学会了',
    beats: [
      B('想一想：先摆 1 个正方形，再接着摆 4 个三角形，', '想一想：先摆一个正方形，后面，接着连摆四个三角形，', Q),
      B('一共要用几根火柴？', '一共，要用几根火柴？', { rate: '-6%', pause: 1 }),
      B('快去练习纸上试试吧！', '快去练习纸上，试试吧！')
    ],
    els: cat(mapEls(M, 0, true), MX.map(function (x) { return check(x + 215, 705, 0, { sfx: false }) }), [
      lbl(960, 775, '先摆 1 个正方形，后面接着连摆 4 个三角形', BLUE, [0, 0.4], { size: 50, out: [2, 0] }),
      lbl(960, 860, '相邻的都共用一根，一共要用几根火柴？', INK, [1, 0], { size: 50, out: [2, 0] }),
      { t: 'tape', x: 960, y: 835, s: '快去练习纸上试试吧！', size: 50, at: [2, 0.1] }
    ])
  })

  /* 封面 */
  S.cover = {
    tag: null,
    els: cat([
      { t: 'txt', x: 960, y: 105, s: '奥数 · 线与图形 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 280, s: '火柴棒游戏', size: 150, at: 0 },
      { t: 'txt', x: 960, y: 430, s: '头一个整摆 · 挨着省一根', size: 60, color: RED, font: 'kl', at: 0 },
      lbl(960, 855, '摆 4 个三角形，要几根？', BLUE, 0, { size: 66 })
    ], tri(4, 610, 765, 280, function () { return 0 }))
  }
  S.cover.els.forEach(function (e) { e.at = 0 })
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
