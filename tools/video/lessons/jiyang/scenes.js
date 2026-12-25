/* 图形找规律：几样一起变 · 讲解视频分镜（2026-12-25，method 两招，招名和口诀照讲解页）
 * 先想一想：一排陀螺图，箭头、点、颜色三样一起变，眼睛都花了。
 * 第一招 拆成几样，一样一样看：箭头上右下（左）、点 1 2 3（4）、白灰白（灰）；四个选项一样一样对，错一样就划掉；
 *   你来试 箭头每次半个直角、点每次少 1、外框圆方三角轮着来（③）；四格一起转，盯住黑圆，再单看箭头自己；
 *   九宫格娃娃头：每行每样三种各一个，缺方脸、笑嘴、圈圈眼。
 * 第二招 挪位置，走一圈（冲突：东西没变，只是搬了家）：金木水火土，最后一个挪到最前面，挪 5 次回来，第 6 行 = 第 1 行，第 8 行 = 第 3 行；
 *   你来试 春夏秋冬，第一个挪到最后，第 8 行 = 第 4 行（冬春夏秋）；中间不动：一二三四五只有四个搬家，第 5 行 = 第 1 行。
 * 挑战：四格逆时针走、箭头自己顺时针转（②）；鼠牛虎兔龙第 12 行 = 第 2 行。拓展：lesson.think，只问不答。
 * 本课自己的画法：top() 陀螺图（only 只画箭头 / 点 / 外框）、four() 四格图（cells 只画某几样）、face() 娃娃头（only 只画一样）、opts() 四个选项带叉和红框、tiles() 一行字牌（from 从上一行滑过来）。 */
var SCENES = (function () {
  var H = typeof HELPERS !== 'undefined' ? HELPERS : require('./helpers.js')
  var RED = H.RED, BLUE = H.BLUE, GREEN = H.GREEN, GREY = H.GREY, ORANGE = H.ORANGE, INK = H.INK
  var B = H.B, Q = H.Q, Q5 = H.Q5, UP = H.UP, OK = H.OK, cat = H.cat, rep = H.rep, add = H.add, lbl = H.lbl, num = H.num, svg = H.svg, node = H.node
  var harrow = H.harrow, cross = H.cross, stamp = H.stamp, check = H.check, slot = H.slot, think = H.think, pill = H.pill
  var S = []
  var M = {
    name: '几样一起变', w: 440,
    sit: ['好几样都在变', '东西没变，位置在变'],
    mov: ['① 拆成几样，一样一样看', '② 挪位置，走一圈'],
    kw: [[0, 0.2], [1, 0]], kw2: [[0, '拆成'], [1, '挪位置']]
  }

  /* ---------- 陀螺图 f = [方向 0～7, 点数, 外框 0 圆 1 方 2 三角, 颜色 0 白 1 灰] ---------- */
  function top(f, cx, cy, s, at, o) {
    o = o || {}
    var only = o.only, h = '', c = s / 2, sw = Math.max(4, s * 0.033), F = 'fill="' + (f[3] ? '#b3aa9d' : '#fffdf6') + '" stroke="' + INK + '" stroke-width="' + sw + '" stroke-linejoin="round"/>'
    if (!only || only === 'frame') {
      if (f[2] === 0) h += '<circle cx="' + c + '" cy="' + c + '" r="' + s * 0.42 + '" ' + F
      if (f[2] === 1) h += '<rect x="' + s * 0.1 + '" y="' + s * 0.1 + '" width="' + s * 0.8 + '" height="' + s * 0.8 + '" rx="6" ' + F
      if (f[2] === 2) h += '<path d="M' + c + ' ' + s * 0.03 + ' L' + s * 0.98 + ' ' + s * 0.88 + ' H' + s * 0.02 + ' Z" ' + F
    }
    var oy = f[2] === 2 && !only ? s * 0.1 : 0, k = f[2] === 2 && !only ? 0.8 : 1
    if (!only || only === 'arrow') h += '<g transform="translate(' + c + ' ' + (c + oy) + ') rotate(' + f[0] * 45 + ') scale(' + s / 100 * k + ')"><path d="M0 26 V-26 M-15 -10 L0 -28 L15 -10" fill="none" stroke="' + RED + '" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></g>'
    if (!only || only === 'dots') for (var i = 0; i < f[1]; i++) h += '<circle cx="' + (c + (i - (f[1] - 1) / 2) * s * 0.17) + '" cy="' + (only ? c : s * 1.09) + '" r="' + s * 0.065 + '" fill="' + BLUE + '" stroke="' + INK + '" stroke-width="2.5"/>'
    var H1 = only ? s : s * 1.2
    return [svg(cx - c, cy - c, s, H1, h, at, { anim: o.anim || 'pop', out: o.out, outDur: o.outDur, glow: o.glow, glow2: o.glow2 })]
  }

  /* ---------- 四格图 f = [左上, 右上, 右下, 左下, 箭头方向]：1 白圆 2 黑圆 3 叉 4 箭头 ---------- */
  var CP = [[0.27, 0.27], [0.73, 0.27], [0.73, 0.73], [0.27, 0.73]]
  function frame4(cx, cy, s, at, o) { return svg(cx - s / 2, cy - s / 2, s, s, '<rect x="4" y="4" width="' + (s - 8) + '" height="' + (s - 8) + '" rx="8" fill="#fffdf6" stroke="' + INK + '" stroke-width="5"/><path d="M' + s / 2 + ' 4 V' + (s - 4) + ' M4 ' + s / 2 + ' H' + (s - 4) + '" stroke="' + INK + '" stroke-width="3.5"/>', at, { anim: 'pop', out: o && o.out }) }
  function mark4(c, dir, x, y, s, at, o) {
    var r = s * 0.13, w = s * 0.4, m = w / 2, h
    if (c === 1 || c === 2) h = '<circle cx="' + m + '" cy="' + m + '" r="' + r + '" fill="' + (c === 2 ? INK : '#fff') + '" stroke="' + INK + '" stroke-width="5"/>'
    if (c === 3) h = '<path d="M' + (m - r * 0.8) + ' ' + (m - r * 0.8) + ' L' + (m + r * 0.8) + ' ' + (m + r * 0.8) + ' M' + (m + r * 0.8) + ' ' + (m - r * 0.8) + ' L' + (m - r * 0.8) + ' ' + (m + r * 0.8) + '" stroke="' + BLUE + '" stroke-width="' + s * 0.045 + '" stroke-linecap="round"/>'
    if (c === 4) h = '<g transform="translate(' + m + ' ' + m + ') rotate(' + dir * 90 + ') scale(' + s / 250 + ')"><path d="M0 34 V-34 M-19 -13 L0 -36 L19 -13" fill="none" stroke="' + RED + '" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></g>'
    return svg(x - m, y - m, w, w, h, at, o)
  }
  /* o.cells = { 记号: 锚点 } 只画这几样；o.gl = { 记号: 锚点 } 念到时亮 */
  function four(f, cx, cy, s, at, o) {
    o = o || {}
    var e = o.noFrame ? [] : [frame4(cx, cy, s, at, o)]
    for (var i = 0; i < 4; i++) if (f[i] && (!o.cells || o.cells[f[i]] !== undefined)) e.push(mark4(f[i], f[4], cx + (CP[i][0] - 0.5) * s, cy + (CP[i][1] - 0.5) * s, s, o.cells ? o.cells[f[i]] : at, { anim: 'pop', out: o.out, glow: o.gl && o.gl[f[i]], glow2: o.gl2 && o.gl2[f[i]] }))
    return e
  }

  /* ---------- 娃娃头 f = [脸 0 圆 1 方 2 尖, 嘴 0 笑 1 平 2 圆, 眼 0 点 1 圈 2 横, 头发 0 没有 1 三根 2 一片] ---------- */
  function face(f, cx, cy, s, at, o) {
    o = o || {}
    var k = s / 44, only = o.only, X = 22, Y = 26, h = '', st = ' fill="#fdebcb" stroke="' + INK + '" stroke-width="1.5" stroke-linejoin="round"/>'
    if (only === undefined || only === 0) h += f[0] === 0 ? '<circle cx="22" cy="26" r="15"' + st : f[0] === 1 ? '<rect x="8" y="12" width="28" height="28" rx="2"' + st : '<path d="M6 13 H38 L22 43 Z"' + st
    var tp = f[0] === 2 && only === undefined, my = Y + (tp ? 4 : 7), ey = Y - (tp ? 6 : 4)
    if (only === undefined || only === 1) h += f[1] === 0 ? '<path d="M16 ' + (my - 2) + ' q6 7 12 0" fill="none" stroke="' + RED + '" stroke-width="2.4" stroke-linecap="round"/>' : f[1] === 1 ? '<path d="M17 ' + my + ' h10" stroke="' + RED + '" stroke-width="2.4" stroke-linecap="round"/>' : '<circle cx="22" cy="' + my + '" r="3.3" fill="' + RED + '" stroke="' + INK + '" stroke-width="0.8"/>'
    if (only === undefined || only === 2) [-5.5, 5.5].forEach(function (d) { h += f[2] === 0 ? '<circle cx="' + (22 + d) + '" cy="' + ey + '" r="2" fill="' + INK + '"/>' : f[2] === 1 ? '<circle cx="' + (22 + d) + '" cy="' + ey + '" r="3.2" fill="#fff" stroke="' + INK + '" stroke-width="1.5"/>' : '<path d="M' + (22 + d - 3) + ' ' + ey + ' h6" stroke="' + INK + '" stroke-width="2.2" stroke-linecap="round"/>' })
    var t = f[0] === 0 ? 11 : f[0] === 1 ? 12 : 13
    if (only === undefined || only === 3) {
      if (f[3] === 1) h += '<path d="M16 ' + (t + 1) + ' l-3 -7 M22 ' + t + ' v-8 M28 ' + (t + 1) + ' l3 -7" stroke="' + INK + '" stroke-width="1.9" stroke-linecap="round"/>'
      if (f[3] === 2) h += '<path d="M10 ' + (t + 3) + ' q12 -15 24 0 z" fill="#6b4a2e" stroke="' + INK + '" stroke-width="1.2"/>'
    }
    var vb = only === 1 ? '10 25 24 16' : only === 2 ? '10 14 24 16' : only === 3 ? '6 0 32 18' : '0 0 44 48', w = s, hh = only ? s * (only === 3 ? 0.56 : 0.667) : s * 48 / 44
    return [svg(cx - w / 2, cy - hh / 2, w, hh, '<svg viewBox="' + vb + '" width="' + w + '" height="' + hh + '">' + h + '</svg>', at, { anim: 'pop', out: o.out, glow: o.glow })]
  }

  /* 选项：os 四个图，pos 四个中心；bad = { 第几个(0 起): 锚点 }，good = [第几个, 锚点]；wh 红框大小 */
  function badge(n, x, y, at) { return svg(x - 27, y - 27, 54, 54, '<circle cx="27" cy="27" r="24" fill="#fffaf0" stroke="' + INK + '" stroke-width="4"/><text x="27" y="39" font-family="Num" font-weight="700" font-size="34" text-anchor="middle" fill="' + INK + '">' + n + '</text>', at, { anim: 'pop' }) }
  function opts(draw, os, pos, s, at, bad, good, wh, dy) {
    var e = []
    pos.forEach(function (p, i) {
      e = e.concat([badge(i + 1, p[0] - s / 2 - 42, p[1] + (dy || 0), at)], draw(os[i], p[0], p[1], s, at, {}))
      if (bad[i]) e.push(cross(p[0] + s / 2 + 34, p[1] - s / 2 + 20, bad[i], 74))
    })
    var g = pos[good[0]]
    e.push(H.pill(g[0] - 25, g[1] + (dy || 0), wh[0], wh[1], RED, good[1]), check(g[0] + s / 2 + 45, g[1] - s / 2 + 12, good[1]))
    return e
  }

  /* 一行字牌：L = { x0, g, s }；o.from = 每张牌从上一行第几格滑过来（锚点就是 at）；o.hot = { 第几张: 颜色 } */
  function tiles(chs, L, y, at, o) {
    o = o || {}
    return chs.split('').map(function (c, j) {
      var s = L.s, col = (o.hot && o.hot[j]) || '#fffdf6'
      return svg(L.x0 + j * L.g - s / 2, y - s / 2, s, s, '<rect x="7" y="8" width="' + (s - 10) + '" height="' + (s - 10) + '" rx="10" fill="rgba(80,60,30,0.16)"/><rect x="3" y="3" width="' + (s - 10) + '" height="' + (s - 10) + '" rx="10" fill="' + col + '" stroke="' + INK + '" stroke-width="4"/><text x="' + (s / 2 - 2) + '" y="' + s * 0.68 + '" font-family="KL" font-size="' + s * 0.58 + '" text-anchor="middle" fill="' + INK + '">' + c + '</text>',
        o.from ? at : add(at, j * 0.06), { anim: o.from ? 'fade' : 'pop', move: o.from ? [add(at, 0.25), (o.from[j] - j) * L.g, -(o.dy || 130)] : undefined, glow: o.glow && o.glow[j], glow2: o.glow2 && o.glow2[j], out: o.out })
    })
  }
  function rowL(n, x, y, at, o) { return lbl(x, y, '第 ' + n + ' 行', (o && o.c) || GREY, at, { size: (o && o.size) || 46, glow: o && o.glow }) }
  var END5 = [4, 0, 1, 2, 3], FRONT4 = [1, 2, 3, 0], YEL = '#f8dc8c'

  /* 0 开场 */
  var F1 = [[0, 1, 0, 0], [2, 2, 0, 1], [4, 3, 0, 0], [6, 4, 0, 1]]
  S.push(H.opening('找规律', '图形找规律：几样一起变', cat(top(F1[0], 640, 650, 190, [0, 0.4]), top(F1[1], 960, 650, 190, [0, 0.6]), top(F1[2], 1280, 650, 190, [0, 0.8])), { sub: '今天，来看图形里几样东西一起变！', say: '今天，我们来看，图形里，几样东西一起变！', size: 104 }))

  /* 1 先想一想 */
  var X1 = [420, 780, 1140, 1500]
  S.push({
    tag: '先想一想',
    beats: [
      B('看这排图：箭头在转，点在变多，颜色也在换！', '看这一排图：箭头在转^，点在变多，颜色也在换！'),
      B('一眼看过去，眼睛都花了！', '一眼看过去，眼睛都花了！', UP),
      B('下一个，是什么样子呢？', '下一个，是什么样子呢？', { rate: '-6%', pause: 0.8 }),
      B('别急！要是只盯着箭头看呢？', '别急！要是，先盯着箭头看，会怎么样？', { pitch: '+5Hz', pause: 0.5 })
    ],
    els: cat(top(F1[0], X1[0], 390, 240, [0, 0.2], { glow: [3, '箭头'] }), top(F1[1], X1[1], 390, 240, [0, 0.4], { glow: [3, '箭头', 0.2] }), top(F1[2], X1[2], 390, 240, [0, 0.6], { glow: [3, '箭头', 0.4] }), [slot('a1', X1[3], 390, [0, 0.8], 230),
      node(530, 680, 340, '箭头在转', RED, [0, '箭头'], { size: 54 }), node(960, 680, 340, '点在变多', BLUE, [0, '点在'], { size: 54 }), node(1390, 680, 340, '颜色在换', GREY, [0, '颜色'], { size: 54 }),
      { t: 'mess', x: 700, y: 820, at: [1, '眼睛'], out: [3, 0], overlapOk: true }, lbl(1010, 820, '眼睛都花了！', ORANGE, [1, '眼睛'], { size: 64, out: [3, 0] }), lbl(960, 820, '一次只看一样，行不行？', RED, [3, '先盯着'], { size: 64 })])
  })

  /* 2 地图 */
  S.push({
    tag: '今天学什么',
    beats: [
      B('好几样都在变：拆成几样，一样一样看；', '好几样都在变：就拆成几样，一样一样看；'),
      B('东西没变、位置在变：挪位置，走一圈。', '东西没变，位置在变：就看它挪位置，走一圈。', { pause: 0.4 })
    ],
    els: H.map(M, 0, false)
  })

  /* 3 第一招 */
  var X3 = [600, 880, 1160, 1480], RY = [500, 630, 760]
  S.push({
    tag: '第一招 | 拆成几样，一样一样看',
    beats: [
      B('第一招：拆成几样，一样一样看。', '第一招：拆成几样，一样一样看。'),
      B('先只看箭头：朝上，朝右，朝下，', '先看箭头，别的都不管：朝上，朝右，朝下，'),
      B('每次转一个直角，下一个朝左！', '每次转^一个直角，下一个，朝左！', UP),
      B('再看点：1 个、2 个、3 个，下一个 4 个！', '再看点：一个，两个，三个，下一个，四个！'),
      B('再看颜色：白、灰、白，下一个是灰的！', '再看颜色：白，灰，白，下一个，是灰的！'),
      B('合起来：箭头朝左、4 个点、灰色！', '合起来：箭头朝左，四个点，灰色的！', OK)
    ],
    els: cat.apply(null, [0, 1, 2].map(function (i) {
      return cat(top(F1[i], X3[i], 280, 160, [0, 0.2 + i * 0.12]), top(F1[i], X3[i], RY[0], 110, [1, ['朝上', '朝右', '朝下'][i]], { only: 'arrow' }), top(F1[i], X3[i], RY[1], 150, [3, ['一个', '两个', '三个'][i]], { only: 'dots' }), top(F1[i], X3[i], RY[2], 100, [4, ['白，', '灰，', '白，#2'][i]], { only: 'frame' }))
    })).concat([slot('a3', X3[3], 285, [0, 0.6], 170, { out: [5, '灰色'] })], top(F1[3], X3[3], 280, 160, [5, '灰色']), top(F1[3], X3[3], RY[0], 110, [2, '朝左'], { only: 'arrow', glow: [5, '朝左'] }), top(F1[3], X3[3], RY[1], 150, [3, '四个'], { only: 'dots', glow: [5, '四个'] }), top(F1[3], X3[3], RY[2], 100, [4, '是灰'], { only: 'frame', glow: [5, '灰色'] }),
      [node(330, RY[0], 230, '箭头', RED, [1, '箭头'], { size: 50 }), node(330, RY[1], 230, '点', BLUE, [3, '点'], { size: 50 }), node(330, RY[2], 230, '颜色', GREY, [4, '颜色'], { size: 50 }), check(1660, 280, [5, '灰色', 0.2])],
      RY.map(function (y, i) { return harrow(1245, 1385, y, GREY, [[2, '下一个'], [3, '下一个'], [4, '下一个']][i]) }))
  })

  /* 4 选一选 */
  var O4 = [[6, 3, 0, 1], [2, 4, 0, 1], [6, 4, 0, 0], [6, 4, 0, 1]], P4 = [[390, 600], [790, 600], [1190, 600], [1590, 600]]
  S.push({
    tag: '第一招 | 每一样都要对',
    beats: [
      B('四个里面选哪个？也是一样一样对。', '四个里面，选哪个？也是，一样一样对。'),
      B('箭头要朝左：2 号划掉；点要 4 个：1 号划掉；', '箭头要朝左：二号划^掉；点要四个：一号划^掉；'),
      B('颜色要灰：3 号是白的，划掉；', '颜色要灰：三号是白的，划^掉；'),
      B('只有 4 号，每一样都对！', '剩下的四号，每一样都对！', OK)
    ],
    els: cat(top(F1[0], 480, 290, 150, 0), top(F1[1], 760, 290, 150, 0), top(F1[2], 1040, 290, 150, 0), [slot('a4', 1330, 290, 0, 160)], opts(top, O4, P4, 180, [0, 0.3], { 1: [1, '划'], 0: [1, '划掉#2'], 2: [2, '划'] }, [3, [3, '四号']], [330, 270], 15),
      [lbl(960, 830, '箭头：朝左', RED, [1, 0], { size: 58, out: [1, '点要'] }), lbl(960, 830, '点：4 个', BLUE, [1, '点要'], { size: 58, out: [2, 0] }), lbl(960, 830, '颜色：灰', INK, [2, 0], { size: 58, out: [3, 0] }), lbl(960, 830, '错一样都不行，每一样都要对！', RED, [3, '每一样'], { size: 58 })])
  })

  /* 5 你来试 */
  var F5 = [[0, 5, 0, 0], [1, 4, 1, 0], [2, 3, 2, 0], [3, 2, 0, 0]], O5 = [[4, 1, 2, 0], [3, 1, 1, 0], [4, 1, 1, 0], [4, 2, 1, 0]], P5 = [[390, 570], [790, 570], [1190, 570], [1590, 570]]
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('你来试：箭头、点、外框，三样一起变！', '你来试：箭头，点，外框，三样一起变！', Q),
      B('问号是哪一个？', '问号，是哪一个？', Q5),
      B('箭头每次转半个直角，该朝下：2 号划掉；', '箭头，每次转^半个直角，该朝下了：二号划^掉；'),
      B('点每次少 1 个，剩 1 个：4 号划掉；', '点，每次去掉一个，剩一个：四号划^掉；'),
      B('外框圆、方、三角轮着来，该方的了：3 号！', '外框，圆，方，三角，轮着来，圆的后面是方的：选三号！', OK)
    ],
    els: cat.apply(null, F5.map(function (f, i) { return top(f, 400 + i * 270, 280, 150, [0, 0.2 + i * 0.1]) })).concat([slot('a5', 1490, 290, [0, 0.6], 160), think('a5', [1, '哪一个', 0.3])], opts(top, O5, P5, 160, [1, 0], { 1: [2, '划'], 3: [3, '划'], 0: [4, '方的'] }, [2, [4, '三号']], [310, 245], 12),
      [node(470, 810, 420, '箭头：朝下', RED, [2, '该朝下'], { size: 52 }), node(960, 810, 420, '点：1 个', BLUE, [3, '剩一个'], { size: 52 }), node(1450, 810, 420, '外框：正方形', INK, [4, '方的'], { size: 52 })])
  })

  /* 6 四格 */
  var F6 = [[4, 2, 3, 0, 0], [0, 4, 2, 3, 1], [3, 0, 4, 2, 2], [2, 3, 0, 4, 3]], X6 = [400, 770, 1140, 1520]
  S.push({
    tag: '第一招 | 四格一起转',
    beats: [
      B('再看这排图：四个格子里，东西都在跑！', '再看这排图：四个格子里，东西都在跑！'),
      B('盯住黑圆：右上，右下，左下，', '盯住一样，看黑圆：在右上，右下，左下，'),
      B('每次走一格，下一个，到左上！', '每次走一格，下一个，到左上！', UP),
      B('叉也跟着走：下一个，在右上。', '叉也跟着走，下一个，在右上；箭头，走到左下。'),
      B('再单看箭头：朝上，朝右，朝下，朝左！', '还没完！再单看箭头自己：朝上，朝右，朝下，下一个，朝左！', OK)
    ],
    els: cat.apply(null, [0, 1, 2].map(function (i) { return four(F6[i], X6[i], 400, 270, [0, 0.2 + i * 0.12], { gl: { 2: [1, ['右上', '右下', '左下'][i]], 3: [3, '叉', i * 0.2], 4: [4, ['朝上', '朝右', '朝下'][i]] } }) })).concat([frame4(X6[3], 400, 270, [0, 0.6]), num(X6[3], 400, '?', RED, [0, 0.7], 130, { out: [2, '到左'] })],
      four([2, 0, 0, 0, 0], X6[3], 400, 270, 0, { noFrame: true, cells: { 2: [2, '左上'] } }), four([0, 3, 0, 0, 0], X6[3], 400, 270, 0, { noFrame: true, cells: { 3: [3, '右上'] } }),
      [lbl(X6[3] - 62, 462, '箭头', RED, [3, '左下'], { size: 40, out: [4, '朝左'] })], four([0, 0, 0, 4, 3], X6[3], 400, 270, 0, { noFrame: true, cells: { 4: [4, '朝左'] } }),
      [0, 1, 2].map(function (i) { return harrow(X6[i] + 145, X6[i + 1] - 145, 400, GREY, [2, '每次']) }),
      [node(560, 640, 640, '黑圆：顺时针走一格', INK, [2, '每次'], { size: 52 }), node(1360, 640, 640, '箭头：顺时针转直角', RED, [4, '朝左'], { size: 52 }), lbl(960, 790, '先看走到哪一格，再看箭头朝哪儿', ORANGE, [4, '朝左', 0.4], { size: 58 })])
  })

  /* 8 娃娃头 */
  function gridFaces(g, at0, X0, Y0, d, s, t) {
    var e = []
    g.forEach(function (f, i) { var x = X0 + (i % 3) * d, y = Y0 + Math.floor(i / 3) * d; if (i !== at0) e = e.concat(face(f, x, y, s, add(t, i * 0.06))) })
    return e
  }
  function G8(i, j) { return [(i + j) % 3, (i + 2 * j) % 3, (1 + 2 * i + j) % 3, 0] }
  var g8 = rep(9, function (n) { return G8(Math.floor(n / 3), n % 3) }), R8 = [330, 520, 710], L8 = [['脸', 0, 1], ['嘴', 1, 0], ['眼睛', 2, 1]], T8 = [['尖脸', '圆脸', '方脸'], ['圆嘴', '平嘴', '笑嘴'], ['横线', '点点', '圈圈']]
  S.push({
    tag: '第一招 | 九宫格娃娃头',
    beats: [
      B('九个娃娃头，脸、嘴、眼睛都在变！', '九个娃娃头，脸，嘴，眼睛，都在变！'),
      B('横着看，每一样，都是三种各一个。', '横着看，每一行^里，每一样，都是三种，各一个。'),
      B('看最后一行的脸：尖脸、圆脸，缺方脸！', '看最后一行^。脸：有尖脸，圆脸，缺方脸！'),
      B('嘴：圆嘴、平嘴，缺笑嘴！', '嘴：有圆嘴，平嘴，缺笑嘴！'),
      B('眼睛：横线眼、点点眼，缺圈圈眼！', '眼睛：有横线眼，点点眼，缺圈圈眼！'),
      B('拼起来！再竖着看一列，也对！', '拼起来，就是它！再竖着看一列，也对！', OK)
    ],
    els: gridFaces(g8, 8, 330, 300, 190, 165, [0, 0.2]).concat([slot('a8', 710, 685, [0, 0.8], 150, { out: [5, '就是'] })], face(g8[8], 710, 680, 165, [5, '就是']),
      [H.pill(520, 305, 600, 188, BLUE, [1, '每一行'], true, { out: [2, 0] }), H.pill(520, 495, 600, 188, BLUE, [1, '每一行', 0.3], true, { out: [2, 0] }), H.pill(520, 685, 600, 188, RED, [2, '最后'])],
      [svg(612, 205, 196, 580, '<rect x="5" y="5" width="186" height="570" rx="40" fill="none" stroke="' + GREEN + '" stroke-width="6" stroke-dasharray="16 12"/>', [5, '竖着'], { anim: 'fade' })],
      cat.apply(null, L8.map(function (l, r) {
        var b = 2 + r, y = R8[r] - 15, k = l[1], sz = k === 0 ? 125 : 150
        return [node(1000, y, 190, l[0], [INK, RED, BLUE][r], [b, r ? 0 : '脸'], { size: 50 })].concat(face(g8[6], 1200, y, sz, [b, T8[r][0]], { only: k }), face(g8[7], 1390, y, sz, [b, T8[r][1]], { only: k }), [harrow(1480, 1570, y, GREY, [b, '缺'])], face(g8[8], 1670, y, sz, [b, T8[r][2]], { only: k, glow: [5, '拼起来'] }))
      })), [check(715, 838, [5, '也对'])])
  })

  S.push(H.mapScene(M, 1, '第一招学会了！东西没变，只是搬了家呢？', '第一招学会了！要是，东西都没变，只是搬了家呢？'))

  /* 11 第二招 */
  var L11 = { x0: 660, g: 150, s: 132 }
  S.push({
    tag: '第二招 | 挪位置，走一圈',
    beats: [
      B('第二招：挪位置。上下两行比一比，', '第二招：挪位置，走一圈。上下两行^，比一比，'),
      B('谁搬了家？最后的「土」，挪到了最前面！', '谁搬了家？最后的土，挪到了最前面！', UP),
      B('别的呢？一起往后退一格。', '别的呢？一起，往后退一格。'),
      B('再挪一次：「火」也到了最前面！', '再挪一次：这回，轮到火，到最前面！', { pause: 0.6 })
    ],
    els: cat(tiles('金木水火土', L11, 300, [0, 0.2], { glow: { 4: [1, '土'] } }), tiles('土金木水火', L11, 480, [0, '上下'], { glow: { 0: [1, '最前'], 1: [2, '一起'], 2: [2, '一起'], 3: [2, '一起'], 4: [2, '一起'] }, glow2: { 4: [3, '火'] } }),
      tiles('火土金木水', L11, 660, [3, 0.2], { from: END5, dy: 180, hot: { 0: YEL } }), [rowL(1, 440, 300, [0, 0.2]), rowL(2, 440, 480, [0, '上下']), rowL(3, 440, 660, [3, 0.2]),
      svg(1180, 262, 180, 130, '', [1, 0], {}), node(1610, 390, 420, '最后的，挪到最前', RED, [1, '挪到'], { size: 44 }), node(1610, 560, 420, '别的，退一格', BLUE, [2, '一起'], { size: 44 })])
  })
  S[S.length - 1].els = S[S.length - 1].els.filter(function (e) { return !(e.t === 'svg' && e.html === '') })

  /* 12 转一圈 */
  var W12 = ['金木水火土', '土金木水火', '火土金木水', '水火土金木', '木水火土金', '金木水火土'], L12 = { x0: 430, g: 102, s: 92 }
  function Y12(i) { return 245 + i * 114 }
  S.push({
    tag: '第二招 | 挪几次转一圈',
    beats: [
      B('接着挪：第 4 行，第 5 行，第 6 行……', '接着挪：第四行^，第五行^，第六行^。'),
      B('咦，又变回「金木水火土」了！', '咦，又变回，金木水火土了！', UP),
      B('5 个字，挪 5 次，正好转一圈！', '五个字，挪五次，正好转^一圈！'),
      B('小心：第 1 行还没挪，挪 5 次是第 6 行！', '小心！第一行^还没挪，挪五次，是第六行^，不是第五行^！', { pitch: '+5Hz', pause: 0.5 }),
      B('第 8 行呢？去掉一圈 5 行，和第 3 行一样！', '那，第八行^呢？去掉一圈，五行^，就和第三行^，一模一样！', OK)
    ],
    els: cat.apply(null, W12.map(function (w, i) {
      var a = i < 3 ? 0 : [0, ['第四', '第五', '第六'][i - 3]]
      return tiles(w, L12, Y12(i), i < 3 ? [0, 0.1] : a, i < 3 ? { glow: i === 2 ? rep(5, function () { return [4, '第三'] }) : i === 0 ? rep(5, function () { return [1, '金木'] }) : {} } : { from: END5, dy: 114, glow: i === 5 ? rep(5, function () { return [1, '金木'] }) : {} }).concat([rowL(i + 1, 240, Y12(i), i < 3 ? [0, 0.1] : a, { size: 42 })])
    })).concat([H.pill(634, Y12(0), 540, 112, RED, [1, '变回']), H.pill(634, Y12(5), 540, 112, RED, [1, '变回']), lbl(1380, 260, '5 个字，挪 5 次，转一圈', RED, [2, '五个'], { size: 60 }), node(1380, 400, 760, '第 1 行 = 第 6 行 = 第 11 行', RED, [2, '正好'], { size: 52 }),
      lbl(1380, 530, '挪 1 次是第 2 行，挪 5 次是第 6 行', ORANGE, [3, '挪五次'], { size: 48 }), num(1380, 660, '8 − 5 = 3', BLUE, [4, '去掉'], 100), node(1380, 790, 640, '第 8 行 = 第 3 行', BLUE, [4, '一模'], { size: 56 }), H.pill(634, Y12(2), 540, 112, BLUE, [4, '第三'])])
  })

  /* 13 你来试 */
  var W13 = ['春夏秋冬', '夏秋冬春', '秋冬春夏', '冬春夏秋'], L13 = { x0: 380, g: 122, s: 110 }
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('你来试：这次，是第一个挪到最后面。', '你来试：看清楚，这次，是第一个，挪到最后面。', Q),
      B('第 8 行是什么？', '照这样挪下去，第八行^，是什么？', Q5),
      B('4 个字，挪 4 次转一圈，每 4 行一样；', '四个字，挪四次，转^一圈，每四行^一样；'),
      B('8 − 4 = 4，第 8 行和第 4 行一样！', '八减四，等于四，第八行^，和第四行^一样！'),
      B('写到第 4 行就行：冬春夏秋！', '写到第四行^，就行了：冬，春，夏，秋！', OK)
    ],
    els: cat.apply(null, [0, 1, 2].map(function (i) { return tiles(W13[i], L13, 270 + i * 135, [0, 0.2 + i * 0.2], { glow: { 0: i === 0 ? [0, '第一个'] : undefined, 3: i === 1 ? [0, '最后面'] : undefined } }).concat([rowL(i + 1, 210, 270 + i * 135, [0, 0.2 + i * 0.2], { size: 42 })]) })).concat(
      tiles(W13[3], L13, 675, [4, 0.1], { from: FRONT4, dy: 135 }), [rowL(4, 210, 675, [4, 0.1], { size: 42 }), lbl(1080, 470, '第 8 行', RED, [1, '第八'], { size: 56 }), think('a13', [1, '是什么', 0.3])],
      rep(4, function (i) { return slot('a13' + (i || ''), 1290 + i * 135, 470, [1, '第八', i * 0.06], 120) }), rep(4, function (i) { return H.fill('a13' + (i || ''), [4, ['冬', '春', '夏', '秋'][i]], '<span style="font-family:KL">' + '冬春夏秋'[i] + '</span>') }),
      [lbl(1410, 280, '第一个，挪到最后面', INK, [0, '第一个'], { size: 56 }), lbl(1410, 640, '4 个字，每 4 行转一圈', RED, [2, '四个'], { size: 54 }), num(1410, 780, '8 − 4 = 4', BLUE, [3, '八减'], 96)])
  })

  /* 14 中间不动 */
  var W14 = ['一二三四五', '五一三二四', '四五三一二', '二四三五一', '一二三四五'], L14 = { x0: 430, g: 118, s: 106 }
  function Y14(i) { return 260 + i * 134 }
  S.push({
    tag: '第二招 | 有一个不动',
    beats: [
      B('还有一种：里面有一个，一直不动！', '还有一种：里面有一个，一直不动！'),
      B('中间的「三」没动，只有旁边 4 个在搬家。', '看，中间的三，没动，旁边四个，在搬家。', UP),
      B('那挪几次转一圈？4 个搬家，就挪 4 次！', '那，挪几次，转^一圈呢？四个搬家，就挪四次！'),
      B('第 5 行就和第 1 行一样，不是第 6 行！', '所以，第五行^，就和第一行^一样，不是第六行^！', OK)
    ],
    els: cat.apply(null, W14.map(function (w, i) { var a = i < 3 ? [0, 0.1 + i * 0.15] : [2, '四个', (i - 3) * 0.7]; return tiles(w, L14, Y14(i), a, { from: i < 3 ? null : [4, 0, 2, 1, 3], dy: 134, hot: { 2: YEL }, glow: i === 0 || i === 4 ? rep(5, function () { return [3, '第一'] }) : {} }).concat([rowL(i + 1, 230, Y14(i), a, { size: 42 })]) })).concat([
      svg(600, 190, 132, 680, '<rect x="5" y="5" width="122" height="670" rx="30" fill="none" stroke="' + ORANGE + '" stroke-width="6" stroke-dasharray="16 12"/>', [2, '就挪四', 1.2], { anim: 'fade' }),
      lbl(1420, 300, '中间的不动', ORANGE, [1, '没动'], { size: 60 }), lbl(1420, 430, '4 个搬家 → 挪 4 次转一圈', RED, [2, '四个'], { size: 56 }), node(1420, 590, 560, '第 1 行 = 第 5 行', RED, [3, '第一'], { size: 60 }), lbl(1370, 740, '第 6 行', GREY, [3, '不是'], { size: 56 }), cross(1530, 740, [3, '第六'], 80)])
  })

  S.push(H.mapScene(M, 2, '两招都学会了！来个挑战！', '两招都学会了！来个挑战！'))

  /* 挑战一 四格 */
  var F7 = [[4, 2, 3, 0, 0], [2, 3, 0, 4, 1], [3, 0, 4, 2, 2]], O7 = [[0, 4, 2, 3, 1], [0, 4, 2, 3, 3], [0, 4, 3, 2, 3], [2, 3, 0, 4, 3]], P7 = [[400, 580], [790, 580], [1180, 580], [1570, 580]]
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('挑战！问号是哪一个？用哪一招？', '挑战！问号，是哪一个？用哪一招？', Q5),
      B('第一招！黑圆：右上、左上、左下，该到右下了；', '第一招！先看黑圆：右上，左上，左下，该到右下了；'),
      B('3 号、4 号都不对，划掉；', '三号，四号，都不对，划^掉；'),
      B('箭头：朝上、朝右、朝下，该朝左：2 号！', '箭头，朝上，朝右，朝下，该朝左了：选二号！', OK)
    ],
    els: cat.apply(null, F7.map(function (f, i) { return four(f, 480 + i * 300, 300, 200, [0, 0.2 + i * 0.12], { gl: { 2: [1, ['右上', '左上', '左下'][i]], 4: [3, ['朝上', '朝右', '朝下'][i]] } }) })).concat([slot('a7', 1400, 300, [0, 0.6], 190), think('a7', [0, '哪一招', 0.4])], opts(four, O7, P7, 180, [0, 0.8], { 2: [2, '三号'], 3: [2, '四号'], 0: [3, '该朝左'] }, [1, [3, '二号']], [320, 230]),
      [node(560, 800, 600, '黑圆：逆时针走一格', INK, [1, '右下'], { size: 52 }), node(1360, 800, 600, '箭头：顺时针转直角', RED, [3, '该朝左'], { size: 52 }), lbl(960, 880, '两样转的方向，可以不一样！', ORANGE, [3, '二号'], { size: 44 })])
  })

  /* 17 挑战二 */
  var W17 = ['鼠牛虎兔龙', '龙鼠牛虎兔', '兔龙鼠牛虎'], L17 = { x0: 330, g: 106, s: 96 }
  S.push({
    tag: '挑战 | 挪到第 12 行',
    beats: [
      B('再来一个：第 12 行是什么？', '再来一个：照这样挪下去，第十二行^，是什么？', Q5),
      B('第二招！最后一个挪到最前，5 次转一圈；', '用第二招！最后一个，挪到最前面，五个字，五行^一圈；'),
      B('12 − 5 = 7，7 − 5 = 2，去掉两圈；', '十二减五，是七，再减五，是二，去掉了两圈；'),
      B('和第 2 行一样：龙鼠牛虎兔！', '和第二行^一样：龙，鼠，牛，虎，兔！', OK)
    ],
    els: cat.apply(null, W17.map(function (w, i) { return tiles(w, L17, 280 + i * 130, [0, 0.2 + i * 0.15], { glow: i === 1 ? rep(5, function (j) { return [3, '龙鼠牛虎兔'[j]] }) : {} }).concat([rowL(i + 1, 180, 280 + i * 130, [0, 0.2 + i * 0.15], { size: 40 })]) })).concat(
      [lbl(1010, 410, '第 12 行', RED, [0, '第十二'], { size: 56 }), think('a17', [0, '是什么', 0.3])], rep(5, function (i) { return slot('a17' + (i || ''), 1210 + i * 126, 410, [0, '第十二', i * 0.05], 112) }), rep(5, function (i) { return H.fill('a17' + (i || ''), [3, '龙鼠牛虎兔'[i]], '<span style="font-family:KL">' + '龙鼠牛虎兔'[i] + '</span>') }),
      [lbl(1440, 270, '5 个字，每 5 行转一圈', RED, [1, '五个'], { size: 54 }), num(960, 660, '12 − 5 = 7', BLUE, [2, 0], 100), num(1500, 660, '7 − 5 = 2', BLUE, [2, '再减'], 100), node(960, 810, 640, '第 12 行 = 第 2 行', RED, [3, 0], { size: 58 }), H.pill(542, 410, 550, 118, RED, [3, 0])])
  })

  S.push(H.chant([['几样一起变，', '几^样一起变，'], ['拆开单独看；', '拆开，单独看；'], ['谁在搬新家，', '谁在，搬新家，'], ['几次转一圈。', '几次，转^一圈。']]))
  S.push(H.ending(M, [
    ['想一想：5 个字，每次把最后一个挪到最前面，', '想一想：五个字，每次把最后一个，挪到最前面，', '5 个字，每次把最后一个挪到最前面，'],
    ['第 1 行和第几行完全一样？不止一行哦！', '第一行^，和第几行^，完全一样？不止一行^哦！', '第 1 行和第几行完全一样？']]))

  S.cover = H.cover('找规律', '图形找规律：几样一起变', '拆开来，一样一样看', cat(top(F1[0], 480, 640, 210, 0), top(F1[1], 800, 640, 210, 0), top(F1[2], 1120, 640, 210, 0), [slot('ac', 1440, 640, 0, 210)]))
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
