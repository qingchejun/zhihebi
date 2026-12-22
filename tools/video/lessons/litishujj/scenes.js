/* 一下 21 立体图形计数（进阶）· 讲解视频分镜 v1（method，三招；拆题笔记 docs/xes-2ji/21-立体图形计数进阶.md，对照大白本一年级第 8 讲 2～4 题）
 * 先想一想：3 级台阶堆拉开成一片一片，每片完全一样（留到第一招揭晓 18）。
 * ① 先数一片（tai）：[3,2,1]×3 片 6+6+6=18；小心垫了平台 [4,3,2]×3 片 从 2 加起 9+9+9=27；你来试 [5,4,3]×2 片 12+12=24。
 * ② 一层层找规律（jiao）：每片都不一样，第一招失灵；4 层小塔 1+3+6+10=20；方塔 1+4+9=14；你来试 5 层小塔拿走上面 2 层 6+10+15=31。
 * ③ 一共减已有（bu）：27−11=16；你来试 27−16=11。挑战（②+③）：3 层小塔补成大正方体 27−10=17。
 * 口诀（讲解页原文）→ 地图全亮 → 想一想（lesson.think，只问不答）→ 去练习纸。块数都用题库 litishu._test 的 sum 核过。
 * 画法：stack() 等抄自 lessons/litishu；pull() 把台阶一片一片拉开，flat() 摊平的一层（新多出来的一排橙色），wire() 大正方体虚线框。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420', PAPER = '#fffaf0'

  /* 一句：say 里「字^」「字~」是读音记号（配音换成同音字，字幕和锚点不受影响） */
  var RD = { '数^': '蜀', '数~': '树', '行^': '航', '长^': '常', '量^': '良', '当^': '荡', '露^': '漏', '几^': '挤', '只^': '直', '转^': '赚', '差^': '岔' }
  function B(sub, say, o) {
    say = say || sub
    var b = { sub: sub, say: say.replace(/[\^~]/g, '') }
    var t = say.replace(/.[\^~]/g, function (m) { if (!RD[m]) throw new Error('没有读音记号 ' + m); return RD[m] })
    if (t !== b.say) b.tts = t.replace(/圈/g, '悛')
    for (var k in o || {}) b[k] = o[k]
    return b
  }
  function lbl(x, y, s, color, at, o) {
    o = o || {}
    return { t: 'txt', x: x, y: y, s: s, size: o.size || 44, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, glow2: o.glow2, overlapOk: true }
  }
  function svg(x0, y0, w, h, html, at, o) {
    o = o || {}
    return { t: 'svg', x: x0 + w / 2, y: y0 + h / 2, w: w, h: h, html: html, at: at, out: o.out, outDur: o.outDur, glow: o.glow, glow2: o.glow2, anim: o.anim, dim: o.dim, draw: o.draw, dur: o.dur, move: o.move, overlapOk: true }
  }
  function node(cx, cy, w, text, color, at, o) {
    o = o || {}
    var fs = o.size || 42, h = fs + 34
    var html = '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="14" fill="' + PAPER + '" stroke="' + color + '" stroke-width="4"/>' +
      '<text x="' + w / 2 + '" y="' + (h / 2 + fs * 0.36) + '" font-family="KL" font-size="' + fs + '" text-anchor="middle" fill="' + INK + '">' + text + '</text>'
    return svg(cx - w / 2, cy - h / 2, w, h, html, at, { out: o.out, glow: o.glow, anim: 'pop', dim: o.dim })
  }
  function cross(x, y, at, o) {
    o = o || {}
    var s = o.size || 90
    return svg(x - s / 2, y - s / 2, s, s, '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M8 8 L' + (s - 8) + ' ' + (s - 8) + ' M' + (s - 8) + ' 8 L8 ' + (s - 8) + '" fill="none" stroke="' + RED + '" stroke-width="10" stroke-linecap="round"/>', at, { draw: true, dur: 0.4, out: o.out })
  }
  function think(x, y, at) { return { t: 'think', x: x, y: y, at: at, from: 5 } }
  function N0(s) { return s.replace(/[0-9]+/g, '<span style="font-family:Num;font-weight:700">$&</span>') } /* 手写体的 0 像方块，数字换 Num */
  /* 数字底下垫个小圆，压在线条上也看得清 */
  function badge(x, y, v, color, at, r) {
    r = r || 40
    return svg(x - r, y - r, 2 * r, 2 * r, '<circle cx="' + r + '" cy="' + r + '" r="' + (r - 3) + '" fill="' + PAPER + '" stroke="' + color + '" stroke-width="4"/><text x="' + r + '" y="' + (r + r * 0.42) + '" font-family="Num" font-weight="700" font-size="' + r * 1.2 + '" text-anchor="middle" fill="' + color + '">' + v + '</text>', at, { anim: 'pop' })
  }
  function stamp(x, y, s, at, size) { return { t: 'stamp', x: x, y: y, s: N0(s), color: RED, size: size || 60, rot: -4, at: at } }
  function f1(v) { return Math.round(v * 10) / 10 }
  /* 知识地图：M = { root, x:[], sit:[], mv:[], co:[], w1, w2, a1:[锚点], a2:[锚点] } */
  function mapEls(M, lit) {
    var e = [node(960, 210, M.rw || 480, M.root, INK, 0, { size: 46 })]
    M.x.forEach(function (x, k) { e.push({ t: 'seg', x1: 960, y1: 252, x2: x, y2: 360, color: GREY, sw: 5, at: lit ? 0 : M.a1[k] }) })
    M.x.forEach(function (x, k) { e.push(node(x, 405, M.w1, M.sit[k], M.co[k], lit ? 0 : M.a1[k], { size: 38 })) })
    M.x.forEach(function (x, k) { e.push({ t: 'varrow', x: x, y1: 450, y2: 540, color: GREY, at: lit ? 0 : M.a2[k] }) })
    M.x.forEach(function (x, k) { e.push(node(x, 595, M.w2, M.mv[k], M.co[k], lit ? 0 : M.a2[k], { size: 44 })) })
    return e
  }
  function mapScene(M, n, say) {
    var e = mapEls(M, true), L = M.x.length
    var sits = e.slice(1 + L, 1 + 2 * L), mv = e.slice(1 + 3 * L)
    mv.forEach(function (m, k) { if (k === n - 1) m.glow = [0, 0.5]; if (k >= n) { m.dim = 0; sits[k].dim = 0 } })
    for (var k = 0; k < n; k++) e.push({ t: 'check', x: M.x[k], y: 700, at: k === n - 1 ? [0, 0.5] : 0, sfx: k === n - 1 ? undefined : false })
    return { tag: M.root + ' | 学到哪了', beats: [B(say.replace(/[\^~]/g, ''), say, { pitch: '+5Hz', pause: 0.4 })], els: e }
  }
  var S = []
  /* ---------- 斜着看的小方块堆（和题库 stackSVG 同一种画法）：h[y][x] 是这一摞的高度 ----------
   * (OX, OY) 是墙角（坐标 0,0,0）在画面上的位置；同一个墙角画出来的几份能严丝合缝叠在一起 */
  var C3 = Math.cos(Math.PI / 6)
  var P0 = ['#fffaf0', '#ddd2bd', '#b8a98d'], PB = ['#dbe8f6', '#a9c8ea', '#7fa8d3'], PO = ['#fde6bd', '#f3c678', '#d99f43'], PG = ['#dff0d8', '#b2d9a5', '#84b775'], PR = ['#f9d0ca', '#ec958b', '#cf6459']
  function pt(OX, OY, s, x, y, z) { return [OX + (x - y) * C3 * s, OY + (x + y) * 0.5 * s - z * s] }
  function cubesOf(h, keep) {
    var a = []
    h.forEach(function (r, y) { r.forEach(function (n, x) { for (var z = 0; z < n; z++) if (!keep || keep(x, y, z)) a.push([x, y, z]) }) })
    return a.sort(function (p, q) { return (p[0] + p[1] + p[2]) - (q[0] + q[1] + q[2]) || p[2] - q[2] })
  }
  function cubes(list, OX, OY, s, at, o) {
    o = o || {}
    var F = []
    list.forEach(function (c) {
      var x = c[0], y = c[1], z = c[2], k = (o.col && o.col(x, y, z)) || P0
      function q(a, b, d) { return pt(OX, OY, s, x + a, y + b, z + d) }
      F.push([k[0], [q(0, 0, 1), q(1, 0, 1), q(1, 1, 1), q(0, 1, 1)]])
      F.push([k[1], [q(0, 1, 0), q(1, 1, 0), q(1, 1, 1), q(0, 1, 1)]])
      F.push([k[2], [q(1, 0, 0), q(1, 1, 0), q(1, 1, 1), q(1, 0, 1)]])
    })
    var xs = [], ys = []
    F.forEach(function (f) { f[1].forEach(function (p) { xs.push(p[0]); ys.push(p[1]) }) })
    var x0 = Math.min.apply(null, xs) - 5, y0 = Math.min.apply(null, ys) - 5, w = Math.max.apply(null, xs) - x0 + 5, hh = Math.max.apply(null, ys) - y0 + 5
    return svg(x0, y0, w, hh, F.map(function (f) { return '<polygon points="' + f[1].map(function (p) { return f1(p[0] - x0) + ',' + f1(p[1] - y0) }).join(' ') + '" fill="' + f[0] + '" stroke="' + INK + '" stroke-width="' + (o.sw || 4.5) + '" stroke-linejoin="round"/>' }).join(''), at,
      { out: o.out, outDur: o.outDur, glow: o.glow, glow2: o.glow2, anim: o.anim || 'fade', move: o.move, dim: o.dim })
  }
  function stack(h, OX, OY, s, at, o) { return cubes(cubesOf(h, (o || {}).keep), OX, OY, s, at, o) }
  /* 某一面的中心：f = 't' 上 'l' 左 'r' 右 */
  function face(OX, OY, s, c, f) { return f === 't' ? pt(OX, OY, s, c[0] + 0.5, c[1] + 0.5, c[2] + 1) : f === 'l' ? pt(OX, OY, s, c[0] + 0.5, c[1] + 1, c[2] + 0.5) : pt(OX, OY, s, c[0] + 1, c[1] + 0.5, c[2] + 0.5) }
  function onFace(OX, OY, s, c, f, v, color, at, o) { var p = face(OX, OY, s, c, f); return lbl(p[0], p[1], String(v), color, at, { size: (o || {}).size || s * 0.55, font: 'num', out: (o || {}).out, glow: (o || {}).glow }) }
  /* 从上往下看：每格写层数，0 不画 */
  function top(g, X, Y, s, at, o) {
    o = o || {}
    var html = ''
    g.forEach(function (r, y) { r.forEach(function (n, x) {
      if (!n) return
      html += '<rect x="' + (4 + x * s) + '" y="' + (4 + y * s) + '" width="' + s + '" height="' + s + '" fill="' + (o.fill || PAPER) + '" stroke="' + INK + '" stroke-width="5"/>'
      if (!o.blank) html += '<text x="' + (4 + x * s + s / 2) + '" y="' + (4 + y * s + s * 0.7) + '" font-family="Num" font-weight="700" font-size="' + s * 0.58 + '" text-anchor="middle" fill="' + INK + '">' + n + '</text>'
    }) })
    return svg(X - 4, Y - 4, g[0].length * s + 8, g.length * s + 8, html, at, { out: o.out, anim: o.anim || 'pop', glow: o.glow })
  }
  function layer(h, z) { return function (x, y, k) { return k === z } }
  /* 右边一层一层拆开：每层里上面压着方块的是橙色、露出来的是蓝色；at = 每层的锚点（从上往下） */
  function layersEls(h, X, Y, s, gap, ats, txt, tx) {
    var H = h[0][0], e = []
    for (var i = 0; i < H; i++) (function (i) {
      var z = H - 1 - i
      e.push(cubes(cubesOf(h, layer(h, z)).map(function (c) { return [c[0], c[1], 0] }), X, Y + i * gap, s, ats[i], { sw: 4, col: function (x, y) { return h[y][x] > z + 1 ? PO : PB }, move: [ats[i], -260, 0] }))
      e.push(lbl(tx, Y + i * gap + 10, txt[i], INK, ats[i].length > 2 ? ats[i] : [ats[i][0], ats[i][1], 0.4], { size: 46 }))
    })(i)
    return e
  }

  /* ---------- 这一课的帮手 ---------- */
  function rows(r, k) { var a = []; for (var i = 0; i < k; i++) a.push(r); return a }
  function tri(n) { var h = []; for (var y = 0; y < n; y++) { var r = []; for (var x = 0; x < n; x++) r.push(Math.max(0, n - x - y)); h.push(r) } return h }
  function sq(n) { var h = []; for (var y = 0; y < n; y++) { var r = []; for (var x = 0; x < n; x++) r.push(n - Math.max(x, y)); h.push(r) } return h }
  var CY = [PB, PG, PO, PR], CZ = [PR, PG, PO, PB], BROWN = '#b9781a'
  function byY(x, y) { return CY[y] }
  function onlyY(y0, c) { return function (x, y) { return y === y0 ? c : null } }
  function slice(y0) { return function (x, y) { return y === y0 } }
  /* 把第 y 片沿着往后的方向拉开 g*y 块的距离：从合拢的位置滑出去 */
  function pull(h, OX, OY, s, g, at, col) {
    return h.map(function (r, y) { var dx = -g * y * C3 * s, dy = g * y * 0.5 * s; return stack(h, OX + dx, OY + dy, s, at, { keep: slice(y), anim: 'none', move: [at, -dx, -dy], col: col }) })
  }
  /* 摊平的一层：小塔 x + y < n，方塔 n×n；比上一层新多出来的橙色 */
  function flat(kind, n, X, Y, s, at) {
    var L = []
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (kind === 'sq' || x + y < n) L.push([x, y, 0])
    L.sort(function (p, q) { return p[0] + p[1] - q[0] - q[1] })
    return cubes(L, X, Y, s, at, { sw: 3.5, move: [at, -240, 0], col: function (x, y) { return kind === 'sq' ? PB : x + y === n - 1 ? PO : PB } })
  }
  /* n×n×n 大正方体的虚线框：back 是墙角那三条，front 是前面的边（盖在方块上面） */
  function wire(n, OX, OY, s, part, at, o) {
    var P = function (x, y, z) { return pt(OX, OY, s, x, y, z) }
    var E = part === 'back' ? [[[0, 0, 0], [n, 0, 0]], [[0, 0, 0], [0, n, 0]], [[0, 0, 0], [0, 0, n]]]
      : [[[n, 0, 0], [n, n, 0]], [[0, n, 0], [n, n, 0]], [[n, 0, 0], [n, 0, n]], [[0, n, 0], [0, n, n]], [[n, n, 0], [n, n, n]], [[0, 0, n], [n, 0, n]], [[0, 0, n], [0, n, n]], [[n, 0, n], [n, n, n]], [[0, n, n], [n, n, n]]]
    var x0 = OX - n * C3 * s - 6, y0 = OY - n * s - 6
    return svg(x0, y0, 2 * n * C3 * s + 12, 2 * n * s + 12, E.map(function (e) { var a = P.apply(null, e[0]), b = P.apply(null, e[1]); return '<line x1="' + f1(a[0] - x0) + '" y1="' + f1(a[1] - y0) + '" x2="' + f1(b[0] - x0) + '" y2="' + f1(b[1] - y0) + '" stroke="' + BLUE + '" stroke-width="4.5" stroke-dasharray="14 10" stroke-linecap="round"' + (part === 'front' && e[1].join() === [n, n, n].join() ? ' opacity="0.45"' : '') + '/>' }).join(''), at, { anim: 'fade', out: (o || {}).out })
  }
  function num(x, y, s, color, at, size, o) { o = o || {}; return lbl(x, y, s, color, at, { size: size || 60, font: 'num', glow: o.glow, out: o.out }) }
  /* 每一摞最上面写几层 */
  function tops(h, OX, OY, s, ats) {
    var e = []
    h.forEach(function (r, y) { r.forEach(function (n, x) { if (n) e.push(onFace(OX, OY, s, [x, y, n - 1], 't', n, RED, ats[y])) }) })
    return e
  }
  var UP = { pitch: '+5Hz' }, HIT = { pause: 1 }, ASK = { rate: '-6%' }, TRY = { rate: '-6%', pause: 5 }

  /* 0 开场 */
  var T3 = rows([3, 2, 1], 3)
  S.push({
    tag: null,
    beats: [B('小朋友，你好！', '', UP), B('今天，我们来数更大的方块堆！', '今天，我们来数^一数^，更大的方块堆！')],
    els: [
      { t: 'txt', x: 960, y: 200, s: '奥数 · 对称与空间 · 进阶', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 330, s: '立体图形计数（进阶）', size: 100, at: [0, 0.2] }
    ].concat([0, 1, 2].map(function (y) { var a = [1, '更大', y * 0.35]; return stack(T3, 960, 675, 72, a, { keep: slice(y), col: byY, move: [a, -200, 115] }) }))
  })

  /* 1 先想一想 */
  S.push({
    tag: '先想一想',
    beats: [
      B('一堆台阶，一共有几块？', '', ASK),
      B('一块一块数，又慢又乱，还有藏着的！', '一块一块数^，又慢又乱，里面还有藏着的！'),
      B('换个办法：把它一片一片拉开。', '换个办法：把它一片一片，拉开。'),
      B('看！每一片都完全一样！', '', { pitch: '+8Hz', pause: 0.6 })
    ],
    els: [stack(T3, 700, 500, 100, 0, { out: [2, '拉开'], outDur: 0.01 })]
      .concat(pull(T3, 700, 500, 100, 0.9, [2, '拉开'], byY))
      .concat([
        lbl(1380, 330, '一共有几块？', INK, [0, '一共'], { size: 62 }),
        lbl(1380, 440, '一块一块数，容易乱', GREY, [1, '又慢'], { size: 48 }),
        { t: 'note', x: 1380, y: 600, s: '每一片都完全一样！', color: RED, at: [3, '每一片'] }
      ])
  })

  /* 2 知识地图 */
  var M = {
    root: '立体图形计数（进阶）', rw: 600, x: [360, 960, 1560], w1: 540, w2: 480, co: [BLUE, ORANGE, GREEN],
    sit: ['一级一级的台阶', '墙角堆的塔', '还差几块补成大正方体'], mv: ['① 先数一片', '② 一层层找规律', '③ 一共减已有'],
    a1: [[0, '台阶'], [1, '墙角'], [2, '补成']], a2: [[0, '先数'], [1, '找规律'], [2, '一共']]
  }
  S.push({
    tag: '今天学什么',
    beats: [B('一级一级的台阶，先数一片；', '一级一级的台阶，先数^一片；'), B('墙角堆的塔，一层一层找规律；', '墙角堆的塔，一层一层，找规律；'), B('补成大正方体，一共减已有。', '要补成大正方体，用一共，减去已有的。', { pause: 0.4 })],
    els: mapEls(M, false)
  })

  /* 3 第一招：[3,2,1] × 3 片 = 18 */
  var AX = 520, AY = 535, AS = 108
  S.push({
    tag: '第一招 | 先数一片',
    beats: [
      B('第一招：先数一片。从侧面看，是台阶。', '第一招：先数^一片。从侧面看，是一级一级的台阶。'),
      B('这一片：1 + 2 + 3 = 6 块。', '这一片：一加二加三，是六块。'),
      B('有几片？看最上面一级，有几块长。', '一共有几片？看最上面这一级，有几块长^。'),
      B('1、2、3，有 3 片，每片都是 6 块。', '一，二，三，有三片，每片都是六块。'),
      B('6 + 6 + 6 = 18，一共 **18** 块！', '六加六加六，一共十八块！', HIT)
    ],
    els: [
      stack(T3, AX, AY, AS, 0), stack(T3, AX, AY, AS, [0, '侧面'], { col: onlyY(2, PO) }),
      stack(T3, AX, AY, AS, [3, '一，'], { col: function (x, y) { return y === 2 ? PO : null } }),
      stack(T3, AX, AY, AS, [3, '二'], { col: function (x, y) { return y ? CY[y] : null } }),
      stack(T3, AX, AY, AS, [3, '三'], { col: byY })
    ].concat([[2, '一加'], [1, '二加'], [0, '三，']].map(function (q) { return onFace(AX, AY, AS, [q[0], 2, 2 - q[0]], 'l', 3 - q[0], RED, [1, q[1]]) }))
      .concat([[2, '一，'], [1, '二'], [0, '三']].map(function (q, i) { return onFace(AX, AY, AS, [0, q[0], 2], 't', i + 1, BLUE, [3, q[1]]) }))
      .concat([
        num(1360, 310, '1 + 2 + 3 = 6', BROWN, [1, '一加'], 66), lbl(1700, 310, '一片', BROWN, [1, '六块'], { size: 46 }),
        { t: 'note', x: 1400, y: 460, s: '最上面一级几块长，就是几片', color: RED, at: [2, '最上面'] },
        num(1360, 610, '6 + 6 + 6 = 18', INK, [4, '六加六'], 70), lbl(1700, 610, '3 片', BLUE, [3, '三片'], { size: 46 }),
        stamp(1400, 770, '18 块', [4, '十八'], 72)
      ])
  })

  /* 4 小心：下面垫着平台 [4,3,2] × 3 片 = 27 */
  var P4 = rows([4, 3, 2], 3), BX = 520, BY = 605, BS = 94
  S.push({
    tag: '第一招 | 小心',
    beats: [
      B('小心！这一片，还是 1 + 2 + 3 吗？', '小心！这堆台阶的一片，还是一加二加三吗？', ASK),
      B('不对！最矮的一级，就有 2 块！', '不对！最矮的这一级，就有两块！', { pitch: '+8Hz' }),
      B('最矮几块，就从几加起：2 + 3 + 4 = 9。', '最矮的有几块，就从几加起：二加三加四，等于九。'),
      B('有 3 片：9 + 9 + 9 = 27，**27** 块！', '有三片：九加九加九，一共二十七块！', HIT)
    ],
    els: [
      stack(P4, BX, BY, BS, 0), stack(P4, BX, BY, BS, [0, '一片'], { col: onlyY(2, PO) }),
      stack(P4, BX, BY, BS, [1, '最矮'], { col: function (x, y) { return y === 2 ? (x === 2 ? PR : PO) : null }, out: [3, 0] }),
      stack(P4, BX, BY, BS, [3, '三片'], { col: byY }),
      num(1370, 310, '1 + 2 + 3 ?', GREY, [0, '一加二'], 66), cross(1640, 310, [1, '不对']),
      { t: 'note', x: 1390, y: 450, s: '最矮有几块，就从几加起', color: RED, at: [2, '最矮'] },
      num(1370, 580, '2 + 3 + 4 = 9', BROWN, [2, '二加三'], 66),
      num(1370, 680, '9 + 9 + 9 = 27', INK, [3, '九加九'], 66),
      stamp(1390, 810, '27 块', [3, '二十七'], 68)
    ].concat([[2, [1, '两块'], 2], [1, [2, '三加'], 3], [0, [2, '四，'], 4]].map(function (q) { return onFace(BX, BY, BS, [q[0], 2, q[2] - 1], 'l', q[2], INK, q[1]) }))
  })

  /* 5 你来试 [5,4,3] × 2 片 = 24 */
  var P5 = rows([5, 4, 3], 2), DX = 480, DY = 645, DS = 88
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('你来试：这堆台阶，一共几块？', '', TRY),
      B('最矮的一级 3 块：3 + 4 + 5 = 12；', '最矮的一级，是三块：三加四加五，等于十二；'),
      B('有 2 片：12 + 12 = 24，**24** 块！', '有两片：十二加十二，等于二十四块！', HIT)
    ],
    els: [
      stack(P5, DX, DY, DS, 0), stack(P5, DX, DY, DS, [1, '最矮'], { col: onlyY(1, PO) }), stack(P5, DX, DY, DS, [2, '两片'], { col: function (x, y) { return y ? PO : PB } }),
      lbl(1370, 300, '一共几块？', INK, [0, '一共'], { size: 62 }), lbl(1370, 385, '看不见的地方，下面都垫着小方块', GREY, [0, '一共'], { size: 40 }),
      think(1370, 600, [0, '几块', 0.6]),
      num(1370, 520, '3 + 4 + 5 = 12', BROWN, [1, '三加四'], 66), num(1370, 630, '12 + 12 = 24', INK, [2, '十二加'], 66),
      stamp(1370, 775, '24 块', [2, '二十四'], 70)
    ].concat([[2, '三加'], [1, '四加'], [0, '五，']].map(function (q, i) { return onFace(DX, DY, DS, [q[0], 1, 2 + i], 'l', 3 + i, RED, [1, q[1]]) }))
  })

  /* 6 第二招：4 层小塔 1 + 3 + 6 + 10 = 20 */
  var H4 = tri(4), EX = 420, EY = 622, ES = 90
  function upto(z0) { return function (x, y, z) { return z === z0 ? CZ[z] : null } }
  var A6 = [[2, '第一层'], [2, '第二层'], [3, '第三层'], [4, '第四层']], Y6 = [215, 325, 480, 670], T6 = ['1', '1 + 2 = 3', '3 + 3 = 6', '6 + 4 = 10']
  S.push({
    tag: '第二招 | 一层层找规律',
    beats: [
      B('墙角的塔，每一片都不一样！第一招不灵了！', '墙角的塔，每一片都不一样！第一招，不灵了！', UP),
      B('第二招：从最上面，一层一层找规律。', '第二招：从最上面开始，一层一层，找规律。'),
      B('第 1 层 1 块；第 2 层多一排 2 块，是 3 块。', '第一层，一块；第二层，多了一排，两块，是三块。'),
      B('第 3 层，再多一排 3 块，是 6 块。', '第三层，再多一排，三块，是六块。'),
      B('第 4 层，再多一排 4 块，是 10 块。', '第四层，再多一排，四块，是十块。'),
      B('看出来了吗？第几层，就多几块！', '看出来了吗？第几层，就比上一层，多几块！', UP),
      B('1 + 3 + 6 + 10 = 20，一共 **20** 块！', '一加三加六加十，一共二十块！', HIT)
    ],
    els: [
      stack(H4, EX, EY, ES, 0), stack(H4, EX, EY, ES, [0, '每一片'], { col: byY, out: [1, 0.2] })
    ].concat([0, 1, 2, 3].map(function (i) { return stack(H4, EX, EY, ES, A6[i], { col: function (x, y, z) { return z >= 3 - i ? CZ[z] : null } }) }))
      .concat([0, 1, 2, 3].map(function (i) { return flat('tri', i + 1, 1010, Y6[i] + 20, 46, A6[i]) }))
      .concat([0, 1, 2, 3].map(function (i) { var a = A6[i]; return lbl(1290, Y6[i] + 45, '第 ' + (i + 1) + ' 层', GREY, a, { size: 42 }) }))
      .concat([0, 1, 2, 3].map(function (i) { var k = [[2, '一块'], [2, '两块'], [3, '三块'], [4, '四块']][i]; return num(1560, Y6[i] + 45, T6[i], INK, k, 56, { glow: [6, ['一加', '三加', '六加', '十，'][i]] }) }))
      .concat([
        lbl(420, 205, '橙色：新多出来的一排', BROWN, [2, '多了'], { size: 40, out: [5, 0] }),
        { t: 'note', x: 440, y: 205, s: '第几层，就多几块', color: RED, at: [5, '第几层'] },
        stamp(1490, 835, '1 + 3 + 6 + 10 = 20', [6, '二十'], 52)
      ])
  })

  /* 7 方塔 1 + 4 + 9 = 14 */
  var Q3 = sq(3), A7 = [[1, '第一层'], [1, '第二层'], [2, '第三层']], Y7 = [235, 385, 580]
  S.push({
    tag: '第二招 | 方塔',
    beats: [
      B('还有一种方塔，每层都是正方形。', '还有一种方塔，每一层，都是正方形。'),
      B('第 1 层 1 块；第 2 层 2 行 2 列，4 块；', '第一层，一块；第二层，两行^两列，四块；'),
      B('第 3 层，3 行 3 列，9 块。', '第三层，三行^三列，九块。'),
      B('第几层就是几行几列：1 + 4 + 9 = **14**！', '第几层，就是几行^几列。一加四加九，一共十四块！', HIT)
    ],
    els: [stack(Q3, 440, 545, 108, 0)]
      .concat([0, 1, 2].map(function (i) { return stack(Q3, 440, 545, 108, A7[i], { col: function (x, y, z) { return z >= 2 - i ? CZ[z + 1] : null } }) }))
      .concat([0, 1, 2].map(function (i) { return flat('sq', i + 1, 1030, Y7[i], 60, A7[i]) }))
      .concat([0, 1, 2].map(function (i) { return lbl(1330, Y7[i] + 40, '第 ' + (i + 1) + ' 层', GREY, A7[i], { size: 44 }) }))
      .concat([0, 1, 2].map(function (i) { return num(1580, Y7[i] + 40, ['1', '2 + 2 = 4', '3 + 3 + 3 = 9'][i], INK, [[1, '一块'], [1, '四块'], [2, '九块']][i], 54) }))
      .concat([stamp(1480, 815, '1 + 4 + 9 = 14', [3, '十四'], 56)])
  })

  /* 8 你来试：5 层小塔拿走最上面 2 层 → 6 + 10 + 15 = 31 */
  var H5 = tri(5), GX = 480, GY = 612, GS = 80
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('你来试：5 层的塔，拿走最上面 2 层，', '你来试：五层的塔，拿走最上面的两层，', ASK),
      B('还剩几块？', '', TRY),
      B('剩下第 3 层 6 块，第 4 层 10 块，', '剩下的：第三层，六块；第四层，十块；'),
      B('第 5 层，10 + 5 = 15 块。', '第五层，十加五，是十五块。'),
      B('6 + 10 + 15 = 31，还剩 **31** 块！', '六加十加十五，还剩三十一块！', HIT)
    ],
    els: [
      stack(H5, GX, GY, GS, 0, { out: [2, 0], outDur: 0.01 }),
      stack(H5, GX, GY, GS, [2, 0], { anim: 'none', keep: function (x, y, z) { return z < 3 } }),
      stack(H5, GX, GY - 60, GS, [2, 0], { anim: 'none', keep: function (x, y, z) { return z >= 3 }, move: [[2, 0], 0, 60], out: [2, 0.7], outDur: 0.5 })
    ].concat([2, 1, 0].map(function (z, i) { return stack(H5, GX, GY, GS, [[2, '第三层'], [2, '第四层'], [3, '第五层']][i], { keep: function (a, b, c) { return c < 3 }, col: function (a, b, c) { return c >= z ? [PO, PG, PB][c] : null } }) }))
      .concat([
        lbl(1370, 290, '5 层的塔，拿走最上面 2 层', RED, [0, '拿走'], { size: 54 }), lbl(1370, 380, '还剩几块？', INK, [1, 0], { size: 62 }),
        think(1370, 610, [1, '几块', 0.6]),
        lbl(1370, 480, N0('第 3 层：6 块'), BLUE, [2, '第三层'], { size: 50 }), lbl(1370, 560, N0('第 4 层：10 块'), GREEN, [2, '第四层'], { size: 50 }), lbl(1370, 640, N0('第 5 层：10 + 5 = 15 块'), BROWN, [3, '第五层'], { size: 50 }),
        stamp(1370, 790, '6 + 10 + 15 = 31', [4, '三十一'], 60)
      ])
  })

  /* 9 第三招：[[3,2,1],[2,2,0],[1,0,0]] = 11，27 − 11 = 16 */
  var K9 = [[3, 2, 1], [2, 2, 0], [1, 0, 0]], FULL = rows([3, 3, 3], 3), WX = 480, WY = 545, WS = 106
  function gap(h) { return function (x, y, z) { return z >= h[y][x] ? PB : null } }
  S.push({
    tag: '第三招 | 一共减已有',
    beats: [
      B('要补成大正方体：每层 3 行 3 列，有 3 层，', '要补成一个大正方体：每层三行^三列，一共三层，'),
      B('还差几块？', '还差^几块？', ASK),
      B('缺的地方，一块一块数，太容易错了！', '缺的地方，一块一块数^，太容易错了！'),
      B('第三招：先算一共的，再减去已有的。', '第三招：先算一共的，再减去，已经有的。'),
      B('一共：每层 9 块，9 + 9 + 9 = 27 块。', '一共：每层九块，三层，九加九加九，是二十七块。'),
      B('已有：6 + 4 + 1 = 11，垫在下面的也算。', '已经有：后排六，中间四，前排一，是十一块。垫在下面的，也要算。'),
      B('27 − 11 = 16，还差 **16** 块！', '二十七减十一，还差^十六块！', HIT)
    ],
    els: [
      wire(3, WX, WY, WS, 'back', [0, '大正方体']), stack(K9, WX, WY, WS, 0)
    ].concat([0, 1, 2].map(function (i) { return stack(FULL, WX, WY, WS, [4, ['每层', '九加', '九加#2'][i]], { keep: function (x, y, z) { return z <= i }, col: function (x, y, z) { return [PB, PO, PG][z] }, out: [5, 0] }) }))
      .concat([
        stack(K9, WX, WY, WS, [5, '后排'], { col: byY, out: [6, '还差'] }),
        stack(FULL, WX, WY, WS, [6, '还差'], { col: gap(K9) }),
        wire(3, WX, WY, WS, 'front', [0, '大正方体'], { out: [6, '还差'] })
      ]).concat(tops(K9, WX, WY, WS, [[5, '后排'], [5, '中间'], [5, '前排']]).map(function (e) { e.out = [6, 0]; return e }))
      .concat([
        lbl(1380, 260, '大正方体：每层 3 行 3 列，有 3 层', INK, [0, '每层'], { size: 46 }), lbl(1380, 345, '还差几块？', RED, [1, 0], { size: 60 }),
        { t: 'note', x: 1380, y: 465, s: '还差的 = 一共的 − 已有的', color: RED, at: [3, '先算'] },
        lbl(1380, 585, N0('一共：9 + 9 + 9 = 27'), BLUE, [4, '九加'], { size: 54 }), lbl(1380, 675, N0('已有：6 + 4 + 1 = 11'), BROWN, [5, '后排'], { size: 54 }),
        stamp(1380, 805, '27 − 11 = 16', [6, '十六'], 64)
      ])
  })

  /* 10 你来试：[[3,3,2],[3,1,1],[2,1,0]] = 16，27 − 16 = 11 */
  var K10 = [[3, 3, 2], [3, 1, 1], [2, 1, 0]]
  S.push({
    tag: '第三招 | 你来试',
    beats: [
      B('你来试：补成同样的大正方体，还差几块？', '你来试：补成同样的大正方体，还差^几块？', TRY),
      B('一共，还是 27 块；', '一共，还是二十七块；'),
      B('已有：8 + 5 + 3 = 16 块；', '已经有：后排八，中间五，前排三，是十六块；'),
      B('27 − 16 = 11，还差 **11** 块！', '二十七减十六，还差^十一块！', HIT)
    ],
    els: [
      wire(3, WX, WY, WS, 'back', 0), stack(K10, WX, WY, WS, 0),
      stack(K10, WX, WY, WS, [2, '后排'], { col: byY, out: [3, '还差'] }),
      stack(FULL, WX, WY, WS, [3, '还差'], { col: gap(K10) }), wire(3, WX, WY, WS, 'front', 0, { out: [3, '还差'] }),
      lbl(1380, 270, '补成：每层 3 行 3 列，有 3 层', INK, [0, '补成'], { size: 46 }), lbl(1380, 360, '还差几块？', RED, [0, '还差'], { size: 62 }),
      think(1380, 600, [0, '几块', 0.6]),
      lbl(1380, 490, N0('一共：9 + 9 + 9 = 27'), BLUE, [1, '二十七'], { size: 54 }), lbl(1380, 590, N0('已有：8 + 5 + 3 = 16'), BROWN, [2, '后排'], { size: 54 }),
      stamp(1380, 745, '27 − 16 = 11', [3, '十一'], 66)
    ].concat(tops(K10, WX, WY, WS, [[2, '后排'], [2, '中间'], [2, '前排']]).map(function (e) { e.out = [3, 0]; return e }))
  })

  /* 11 挑战：3 层小塔补成大正方体，② + ③：27 − 10 = 17 */
  var H3 = tri(3)
  S.push({
    tag: '挑战 | 这次用哪几招？',
    beats: [
      B('挑战：3 层的小塔，补成大正方体，', '挑战：三层的小塔，也补成三行^三列三层的大正方体，', ASK),
      B('还差几块？要用哪几招？', '还差^几块？这次，要用哪几招？', TRY),
      B('先用第二招，数小塔：1 + 3 + 6 = 10 块；', '先用第二招，数^小塔：一加三加六，是十块；'),
      B('再用第三招，一共减已有：', '再用第三招，一共的，减去已有的：'),
      B('27 − 10 = 17，还差 **17** 块！', '二十七减十，还差^十七块！', HIT)
    ],
    els: [
      wire(3, WX, WY, WS, 'back', [0, '补成']), stack(H3, WX, WY, WS, 0),
      stack(H3, WX, WY, WS, [2, '一加'], { col: function (x, y, z) { return [PO, PG, PB][z] }, out: [4, '还差'] }),
      stack(FULL, WX, WY, WS, [4, '还差'], { col: gap(H3) }), wire(3, WX, WY, WS, 'front', [0, '补成'], { out: [4, '还差'] }),
      lbl(1380, 270, '补成：每层 3 行 3 列，有 3 层', INK, [0, '补成'], { size: 46 }), lbl(1380, 360, '还差几块？用哪几招？', RED, [1, 0], { size: 56 }),
      think(1380, 600, [1, '哪几招', 0.6]),
      lbl(1380, 490, N0('② 小塔：1 + 3 + 6 = 10'), BROWN, [2, '一加'], { size: 54 }), lbl(1380, 590, N0('③ 一共 27，减去已有 10'), GREEN, [3, '一共'], { size: 54 }),
      stamp(1380, 745, '27 − 10 = 17', [4, '十七'], 66)
    ]
  })

  /* 12 口诀（讲解页原文） */
  S.push({
    tag: '记住口诀',
    beats: [
      B('记住这句口诀：'),
      B('台阶先数一片来，片数连加就出来；', '台阶先数^一片来，片数~连加，就出来；', { rate: '-15%' }),
      B('墙角小塔一三六十，', '墙角小塔，一、三、六、十，', { rate: '-15%' }),
      B('补成大块一共减已有。', '补成大块，一共减已有。', { rate: '-15%' })
    ],
    els: [
      { t: 'paper', x: 960, y: 480, w: 1500, h: 500, at: 0 },
      { t: 'chant', x: 960, y: 340, s: '台阶先数一片来，片数连加就出来；', color: RED, size: 60, at: 1 },
      { t: 'chant', x: 960, y: 480, s: '墙角小塔一三六十，', color: BLUE, size: 60, at: 2 },
      { t: 'chant', x: 960, y: 620, s: '补成大块一共减已有。', color: GREEN, size: 60, at: 3 }
    ]
  })

  /* 13 结尾 + 想一想（lesson.think，只问不答；答案 125 − 35 = 90） */
  S.push({
    tag: '今天学会了',
    beats: [
      B('今天学会了三招！', '', UP),
      B('想一想：5 层的小塔，补成大正方体，', '想一想：墙角堆一个五层的小塔，要把它，补成大正方体，', ASK),
      B('每层 5 行 5 列，有 5 层，还差多少块？', '每层五行^五列，一共五层，还差^多少块？', { rate: '-6%', pause: 1.2 }),
      B('快去练习纸上试试吧！', '快去练习纸上，试试吧！')
    ],
    els: mapEls(M, true).concat(M.x.map(function (x) { return { t: 'check', x: x, y: 700, at: 0, sfx: false } })).map(function (e) { e.out = [1, 0]; return e }).concat([
      wire(5, 560, 540, 66, 'back', [1, '补成'], { out: [3, 0] }),
      stack(tri(5), 560, 540, 66, [1, 0], { out: [3, 0] }),
      wire(5, 560, 540, 66, 'front', [1, '补成'], { out: [3, 0] }),
      lbl(1340, 330, '5 层的小塔', BROWN, [1, '五层'], { size: 56, out: [3, 0] }),
      lbl(1340, 440, '补成：每层 5 行 5 列，有 5 层', INK, [2, '每层'], { size: 48, out: [3, 0] }),
      lbl(1340, 570, '还差多少块？', RED, [2, '还差'], { size: 64, out: [3, 0] }),
      { t: 'tape', x: 960, y: 560, s: '快去练习纸上试试吧！', size: 60, at: [3, '练习纸'] }
    ])
  })

  /* 过场：3 4 5 第一招 | 6 7 8 第二招 | 9 10 第三招 | 11 挑战 */
  S.splice(11, 0, mapScene(M, 3, '三招都学会了！来个挑战！'))
  S.splice(9, 0, mapScene(M, 2, '第二招也学会了！还有最后一招。'))
  S.splice(6, 0, mapScene(M, 1, '第一招学会了！墙角的塔，怎么数^呢？'))

  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 对称与空间 · 进阶 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 270, s: '立体图形计数（进阶）', size: 108, at: 0 },
      { t: 'txt', x: 960, y: 410, s: '台阶、塔、大正方体，怎么数最快？', size: 58, color: RED, font: 'kl', at: 0 },
      stack(T3, 430, 690, 66, 0, { col: byY }),
      stack(H4, 960, 720, 60, 0, { col: function (x, y, z) { return CZ[z] } }),
      wire(3, 1490, 690, 66, 'back', 0), stack(K9, 1490, 690, 66, 0), wire(3, 1490, 690, 66, 'front', 0),
      { t: 'txt', x: 960, y: 955, s: '先数一片 · 一层层找规律 · 一共减已有', size: 50, color: GREEN, font: 'kl', at: 0 }
    ]
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
