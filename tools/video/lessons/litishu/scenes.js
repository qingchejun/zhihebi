/* 一下 20 立体图形计数 · 讲解视频分镜 v1（method，两招；对照学而思 2 级第 8 讲好方法 1、例 1、练习 1～3）
 * 先想一想（讲解页 hook）：[[3,2],[1,0]] 看得见 5 块，挪开前面一块，里面还藏着 1 块 → 6 块。
 * 地图：好几层的一大堆 → ① 分层数；一摞一摞高高低低 → ② 按列数。
 * ① [[3,2,1],[2,1,0]] 1 + 3 + 5 = 9；小心：最下层看得见 3 块、其实 5 块；你来试（ceng L2）[[3,3,1],[2,1,1]] = 11。
 * ② 一排 [[4,3,1,1]] = 9；两排 [[4,3,2],[2,2,1]] = 9 + 5 = 14；你来试（lie L3）[[3,3,2],[2,1,1]] = 12；
 *   从上往下看（fu）：同一堆写层数 = 14；你来试 [[3,1,2],[0,4,1]] = 11。
 * 挑战一：[[3,2,2],[2,2,1],[1,1,0]] 两招都数 1 + 5 + 8 = 7 + 5 + 2 = 14；挑战二（fu L3 补成长方体）18 − 10 = 8。
 * 口诀（讲解页原文）→ 地图全亮 → 想一想（lesson.think 4 层塔）→ 去练习纸。块数都用题库 _test 的 sum、layers 核过。
 * B() 的 say 里「数^ 数~」是读音记号。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420', PAPER = '#fffaf0'

  /* 一句：say 里「字^」「字~」是读音记号（配音换成同音字，字幕和锚点不受影响） */
  var RD = { '数^': '蜀', '数~': '树', '行^': '航', '长^': '常', '量^': '良', '当^': '荡', '露^': '漏', '几^': '挤', '只^': '直', '转^': '赚' }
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

  /* 0 开场 */
  S.push({
    tag: null,
    beats: [B('小朋友，你好！', '', { pitch: '+5Hz' }), B('今天，我们来数一数立体图形！', '今天，我们来学，立体图形计数~！')],
    els: [
      { t: 'txt', x: 960, y: 200, s: '奥数 · 对称与空间', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 330, s: '立体图形计数', size: 112, at: [0, 0.2] }
    ].concat([0, 1, 2].map(function (z) { return stack([[3, 2, 1], [2, 1, 0], [1, 0, 0]], 960, 700, 90, [1, '立体', z * 0.35], { keep: layer(0, z), move: [[1, '立体', z * 0.35], 0, -120] }) }))
  })

  /* 1 先想一想：[[3,2],[1,0]] 看得见 5 块，藏着 1 块 */
  var H1 = [[3, 2], [1, 0]], AX = 640, AY = 590, AS = 130
  function hid(x, y, z) { return x === 0 && y === 0 && z === 0 ? PR : null }
  var V1 = [[[0, 0, 2], 't'], [[0, 0, 1], 'l'], [[1, 0, 1], 't'], [[1, 0, 0], 'l'], [[0, 1, 0], 't']]
  var FS1 = [-1.5 * C3 * AS, 0.75 * AS]
  S.push({
    tag: '先想一想',
    beats: [
      B('墙角堆着小方块，一共有几块？', '', { rate: '-6%' }),
      B('看得见的，数一数：1、2、3、4、5。', '看得见的，数^一数^：一、二、三、四、五。'),
      B('真的只有 5 块吗？', '真的，只有五块吗？', { rate: '-6%', pause: 0.8 }),
      B('不对！把前面这块挪开，里面还藏着一块！', '不对！把前面这块挪开，里面还藏着一块！', { pitch: '+8Hz' }),
      B('上面有一块，下面一定有一块托着它。', '上面有一块，下面一定有一块，托着它。'),
      B('看不见的也要算：一共 **6** 块！', '看不见的也要算：一共六块！', { pause: 0.8 })
    ],
    els: [
      stack(H1, AX, AY, AS, 0, { out: [3, '挪开'], outDur: 0.01 }),
      stack([[3, 2]], AX, AY, AS, [3, '挪开'], { anim: 'none', col: hid, glow: [3, '藏着'], glow2: [4, '托着'] }),
      cubes([[0, 1, 0]], AX + FS1[0], AY + FS1[1], AS, [3, '挪开'], { anim: 'none', move: [[3, '挪开'], -FS1[0], -FS1[1]] })
    ].concat(V1.map(function (v, i) { return onFace(AX, AY, AS, v[0], v[1], i + 1, BLUE, [1, ['一、', '二', '三', '四', '五'][i]], { out: [3, 0] }) })).concat([
      lbl(1340, 330, '看得见：5 块', BLUE, [1, '五'], { size: 58 }),
      lbl(1340, 440, '藏着：1 块', RED, [3, '藏着'], { size: 58 }),
      { t: 'note', x: 1340, y: 580, s: '上面一块，下面一定有一块托着', color: RED, at: [4, '下面'] },
      stamp(1340, 740, '一共 6 块', [5, '六块'], 66)
    ])
  })

  /* 2 知识地图 */
  var M = {
    root: '立体图形计数', rw: 480, x: [560, 1360], w1: 620, w2: 480, co: [BLUE, ORANGE],
    sit: ['堆成好几层的一大堆', '一摞一摞，高高低低'], mv: ['① 分层数', '② 按列数'],
    a1: [[0, '好几层'], [1, '高高低低']], a2: [[0, '分层'], [1, '按列']]
  }
  S.push({
    tag: '今天学什么',
    beats: [B('怎样不漏？堆成好几层的，分层数；', '怎样数^才不漏？堆成好几层的，分层数^；'), B('一摞一摞、高高低低的，按列数。', '一摞一摞，高高低低的，按列数^。', { pause: 0.4 })],
    els: mapEls(M, false)
  })

  /* 3 第一招：[[3,2,1],[2,1,0]] 1 + 3 + 5 = 9 */
  var H3 = [[3, 2, 1], [2, 1, 0]], BX = 440, BYY = 520, BS = 110
  function zc(z, k) { return function (x, y, q) { return q === z ? k : null } }
  S.push({
    tag: '第一招 | 分层数',
    beats: [
      B('第一招：分层数。从最上面，一层一层往下数。', '第一招：分层数^。从最上面开始，一层一层往下数^。'),
      B('第 1 层：1 块。', '第一层，一块。'),
      B('第 2 层：上面压着 1 块，加外面 2 块，是 3 块。', '第二层：被压着的一块，加上外面的两块，是三块。'),
      B('第 3 层：上面压着 3 块，加外面 2 块，是 5 块。', '第三层：被压着的三块，加上外面的两块，是五块。'),
      B('1 + 3 + 5 = 9，一共 **9** 块！', '一加三加五，一共九块！', { pause: 1 })
    ],
    els: [
      stack(H3, BX, BYY, BS, 0),
      stack(H3, BX, BYY, BS, [1, '第一层'], { col: zc(2, PG), out: [2, 0.2] }), stack(H3, BX, BYY, BS, [2, 0], { col: zc(1, PG), out: [3, 0.2] }), stack(H3, BX, BYY, BS, [3, 0], { col: zc(0, PG), out: [4, 0.2] })
    ].concat(layersEls(H3, 1080, 250, 74, 190, [[1, '第一层'], [2, '第二层'], [3, '第三层']], ['第 1 层：1 块', '第 2 层：1 + 2 = 3 块', '第 3 层：3 + 2 = 5 块'], 1550)).concat([
      lbl(1150, 818, '橙色：上面压着方块', '#b9781a', [2, '压着'], { size: 40 }), lbl(1150, 872, '蓝色：上面没有方块', BLUE, [2, '外面'], { size: 40 }),
      stamp(1590, 790, '1 + 3 + 5 = 9', [4, '九块'], 60)
    ])
  })

  /* 4 小心：最下面一层看得见的只有 3 块 */
  var CX4 = 560, CY4 = 540, CS4 = 120
  S.push({
    tag: '第一招 | 小心',
    beats: [
      B('小心！最下面一层，只数看得见的，行不行？', '小心！最下面一层，只^数^看得见的，可以吗？', { rate: '-6%' }),
      B('看得见的，只有 3 块。', '看得见的，只有三块。'),
      B('不对！搬开上面的，下面藏着 2 块！', '不对！搬开上面的，下面还藏着两块！', { pitch: '+8Hz' }),
      B('上面压着几块，下面至少就有几块。', '上面压着几块，下面至少，就有几块。', { pause: 0.8 })
    ],
    els: [
      stack(H3, CX4, CY4, CS4, 0, { out: [2, '搬开'], outDur: 0.01 }),
      stack(H3, CX4, CY4, CS4, [2, '搬开'], { anim: 'none', keep: layer(0, 0), col: function (x, y) { return y === 0 && x < 2 ? PR : null }, glow: [2, '藏着'] }),
      cubes(cubesOf(H3, function (x, y, z) { return z > 0 }), CX4, CY4 - 60, CS4, [2, '搬开'], { anim: 'none', move: [[2, '搬开'], 0, 60], out: [2, '搬开', 0.7], outDur: 0.5 }),
      onFace(CX4, CY4, CS4, [0, 1, 0], 'l', 1, BLUE, [1, '三块'], { out: [2, 0] }), onFace(CX4, CY4, CS4, [1, 1, 0], 'l', 2, BLUE, [1, '三块', 0.25], { out: [2, 0] }), onFace(CX4, CY4, CS4, [2, 0, 0], 'l', 3, BLUE, [1, '三块', 0.5], { out: [2, 0] }),
      lbl(1380, 330, '看得见：3 块', BLUE, [1, '三块'], { size: 58 }),
      lbl(1380, 440, '藏着：2 块', RED, [2, '两块'], { size: 58 }),
      lbl(1380, 550, '其实有 5 块', INK, [2, '两块', 0.5], { size: 58 }),
      { t: 'note', x: 1380, y: 700, s: '上面压着几块，下面至少有几块', color: RED, at: [3, '下面'] }
    ]
  })

  /* 5 你来试：[[3,3,1],[2,1,1]] 2 + 3 + 6 = 11 */
  var H5 = [[3, 3, 1], [2, 1, 1]]
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('你来试：靠墙角堆的，一共几块？', '你来试：靠着墙角堆的小方块，一共几块？', { rate: '-6%', pause: 5 }),
      B('第 1 层 2 块；', '第一层，两块；'),
      B('第 2 层：压着 2 块，加外面 1 块，是 3 块；', '第二层：被压着的两块，加外面一块，是三块；'),
      B('第 3 层：压着 3 块，加外面 3 块，是 6 块。', '第三层：被压着的三块，加外面三块，是六块。'),
      B('2 + 3 + 6 = 11，**11** 块！', '二加三加六，等于十一块！', { pause: 1 })
    ],
    els: [
      stack(H5, BX, BYY, BS, 0),
      lbl(1400, 300, '一共几块？', INK, [0, '一共'], { size: 60, out: [1, 0] }),
      lbl(1400, 380, '看不见的地方，下面都垫着小方块', GREY, [0, '一共'], { size: 40, out: [1, 0] }),
      think(1400, 600, [0, '几块', 0.6])
    ].concat(layersEls(H5, 1080, 250, 74, 190, [[1, '第一层'], [2, '第二层'], [3, '第三层']], ['第 1 层：2 块', '第 2 层：2 + 1 = 3 块', '第 3 层：3 + 3 = 6 块'], 1550)).concat([
      stamp(1500, 810, '2 + 3 + 6 = 11', [4, '十一'], 60)
    ])
  })

  /* 6 第二招：一排 [[4,3,1,1]] = 9 */
  var H6 = [[4, 3, 1, 1]], DX = 330, DY = 625, DS = 95
  var K6 = [[2, '四块'], [2, '三块'], [2, '一块'], [2, '一块#2']]
  function xc(k) { return function (x) { return x === k ? PO : null } }
  S.push({
    tag: '第二招 | 按列数',
    beats: [
      B('这一排，分层数要数 4 层，有没有更快的？', '这一排，分层数^，要数^四层，有没有更快的办法？'),
      B('第二招：按列数。竖着看，一摞一摞数。', '第二招：按列数^。竖着看，一摞一摞数^。'),
      B('这几摞是：4 块、3 块、1 块、1 块。', '这几摞是：四块，三块，一块，一块。'),
      B('4 + 3 + 1 + 1 = 9，一共 **9** 块！', '四加三加一加一，一共九块！', { pause: 1 })
    ],
    els: [stack(H6, DX, DY, DS, 0)].concat([0, 1, 2, 3].map(function (k) { return stack(H6, DX, DY, DS, K6[k], { col: xc(k), out: k < 3 ? K6[k + 1] : [3, 0] }) }))
      .concat([0, 1, 2, 3].map(function (k) { var p = pt(DX, DY, DS, k + 0.5, 0.5, H6[0][k]); return badge(p[0], p[1] - 62, H6[0][k], RED, [K6[k][0], K6[k][1], 0.1], 42) }))
      .concat([
        { t: 'note', x: 1350, y: 350, s: '一摞几层高，就是几块', color: RED, at: [1, '一摞'] },
        lbl(1350, 540, '4 + 3 + 1 + 1 = 9', INK, [3, '四加三'], { size: 68, font: 'num' }),
        stamp(1350, 700, '9 块', [3, '九块'], 70)
      ])
  })

  /* 7 两排：[[4,3,2],[2,2,1]] 9 + 5 = 14 */
  var H7 = [[4, 3, 2], [2, 2, 1]], EX = 560, EY = 572, ES = 95, SL = [-1.7 * C3 * ES, 0.85 * ES]
  function back(x, y) { return y === 0 } function front(x, y) { return y === 1 }
  function cB(x, y) { return y === 0 ? PB : null } function cF(x, y) { return y === 1 ? PO : null }
  S.push({
    tag: '第二招 | 有两排',
    beats: [
      B('有两排怎么办？先数后排，再数前排。', '有两排，怎么办？先数^后排，再数^前排。'),
      B('小心！后排的下半截，被前排挡住了。', '小心！后排的下半截，被前排挡住了。', { pitch: '+5Hz' }),
      B('前排挪开看：后排还是从地上数起。', '把前排挪开看：后排，还是要从地上数^起。'),
      B('后排：4 + 3 + 2 = 9。', '后排：四加三加二，等于九。'),
      B('前排：2 + 2 + 1 = 5。', '前排：二加二加一，等于五。'),
      B('9 + 5 = 14，一共 **14** 块！', '九加五，一共十四块！', { pause: 1 })
    ],
    els: [
      stack(H7, EX, EY, ES, 0, { keep: back }), stack(H7, EX, EY, ES, [0, '后排'], { keep: back, col: cB }),
      stack(H7, EX, EY, ES, 0, { keep: front, out: [2, '挪开'], outDur: 0.01 }), stack(H7, EX, EY, ES, [0, '前排'], { keep: front, col: cF, out: [2, '挪开'], outDur: 0.01 }),
      stack(H7, EX + SL[0], EY + SL[1], ES, [2, '挪开'], { keep: front, col: cF, anim: 'none', move: [[2, '挪开'], -SL[0], -SL[1]] })
    ].concat([0, 1, 2].map(function (k) { return onFace(EX, EY, ES, [k, 0, H7[0][k] - 1], 't', H7[0][k], RED, [3, ['四', '三', '二'][k]]) }))
      .concat([0, 1, 2].map(function (k) { return onFace(EX + SL[0], EY + SL[1], ES, [k, 1, H7[1][k] - 1], 't', H7[1][k], RED, [4, ['二', '二#2', '一'][k]]) }))
      .concat([
        lbl(1370, 330, '后排：4 + 3 + 2 = 9', BLUE, [3, '四加三'], { size: 54 }),
        lbl(1370, 440, '前排：2 + 2 + 1 = 5', '#b9781a', [4, '二加二'], { size: 54 }),
        lbl(1370, 560, '9 + 5 = 14', INK, [5, '九加五'], { size: 68, font: 'num' }),
        stamp(1370, 710, '14 块', [5, '十四'], 70)
      ])
  })

  /* 8 你来试：[[3,3,2],[2,1,1]] 8 + 4 = 12 */
  var H8 = [[3, 3, 2], [2, 1, 1]], GX = 520, GY = 540, GS = 120
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('你来试：按列数，一共几块？', '你来试：按列数^，一共几块？', { rate: '-6%', pause: 5 }),
      B('后排：3 + 3 + 2 = 8；', '后排：三加三加二，等于八；'),
      B('前排：2 + 1 + 1 = 4。', '前排：二加一加一，等于四。'),
      B('8 + 4 = 12，**12** 块！', '八加四，等于十二块！', { pause: 1 })
    ],
    els: [
      stack(H8, GX, GY, GS, 0),
      stack(H8, GX, GY, GS, [1, '后排'], { col: cB, out: [2, 0.3] }), stack(H8, GX, GY, GS, [2, '前排'], { col: function (x, y) { return y ? PO : PB } }),
      lbl(1370, 300, '一共几块？', INK, [0, '一共'], { size: 60 }),
      think(1370, 560, [0, '几块', 0.6])
    ].concat([0, 1, 2].map(function (k) { return onFace(GX, GY, GS, [k, 0, H8[0][k] - 1], 't', H8[0][k], RED, [1, ['三', '三#2', '二'][k], 0.1]) }))
      .concat([0, 1, 2].map(function (k) { return onFace(GX, GY, GS, [k, 1, H8[1][k] - 1], 't', H8[1][k], RED, [2, ['二', '一', '一#2'][k], 0.1]) }))
      .concat([
        lbl(1370, 420, '后排：3 + 3 + 2 = 8', BLUE, [1, '三加三'], { size: 54 }),
        lbl(1370, 520, '前排：2 + 1 + 1 = 4', '#b9781a', [2, '二加一'], { size: 54 }),
        lbl(1370, 630, '8 + 4 = 12', INK, [3, '八加四'], { size: 68, font: 'num' }),
        stamp(1370, 770, '12 块', [3, '十二'], 70)
      ])
  })

  /* 9 从上往下看：同一堆 [[4,3,2],[2,2,1]]，每格写层数 */
  S.push({
    tag: '第二招 | 从上往下看',
    beats: [
      B('还有个好帮手：从上往下看。', '还有一个好帮手：从上往下看。'),
      B('每一摞是一格，格子里写上有几层。', '每一摞，是一格，格子里写上，有几层。'),
      B('每格的数，就是这一摞的块数。', '每格的数~，就是这一摞有几块。'),
      B('都加起来，还是 **14** 块！', '都加起来，还是十四块！', { pause: 0.8 })
    ],
    els: [
      stack(H7, 480, 590, 100, 0, { col: function (x, y) { return y ? PO : PB } }),
      lbl(860, 480, '→', GREY, [0, '从上'], { size: 90, font: 'num' }),
      top([[1, 1, 1], [0, 0, 0]], 1090, 330, 140, [1, '一格'], { fill: PB[1], blank: true }), top([[0, 0, 0], [1, 1, 1]], 1090, 330, 140, [1, '一格'], { fill: PO[1], blank: true }),
      lbl(1300, 270, '从上往下看', GREY, [0, '从上'], { size: 44 }),
      lbl(1590, 400, '后排', BLUE, [1, '一格'], { size: 42 }), lbl(1590, 540, '前排', '#b9781a', [1, '一格'], { size: 42 })
    ].concat([].concat(H7[0], H7[1]).map(function (n, i) { return lbl(1160 + (i % 3) * 140, 400 + Math.floor(i / 3) * 140, String(n), INK, [1, '有几层', i * 0.18], { size: 80, font: 'num', glow: [2, '每格', i * 0.12] }) }))
      .concat([0, 1, 2].map(function (k) { return onFace(480, 590, 100, [k, 0, H7[0][k] - 1], 't', H7[0][k], RED, [1, '有几层', k * 0.18]) }))
      .concat([0, 1, 2].map(function (k) { return onFace(480, 590, 100, [k, 1, H7[1][k] - 1], 't', H7[1][k], RED, [1, '有几层', 0.54 + k * 0.18]) }))
      .concat([lbl(1300, 720, '4 + 3 + 2 + 2 + 2 + 1 = 14', RED, [3, '加起来'], { size: 60, font: 'num' })])
  })

  /* 10 你来试（fu L2）：[[3,1,2],[0,4,1]] = 11 */
  S.push({
    tag: '第二招 | 从上看你来试',
    beats: [
      B('你来试：从上往下看，格子里写着有几层。', '你来试：从上往下看，格子里写着，有几层。', { rate: '-6%' }),
      B('一共有几块？', '一共有几块？', { rate: '-6%', pause: 5 }),
      B('每格都加起来：3 + 1 + 2 = 6，4 + 1 = 5，', '每格都加起来：三加一加二，是六，四加一，是五，'),
      B('6 + 5 = 11，**11** 块！', '六加五，等于十一块！', { pause: 1 })
    ],
    els: [
      top([[3, 1, 2], [0, 4, 1]], 320, 300, 180, 0),
      lbl(590, 740, '格子里的数 = 这一摞有几层', GREY, [0, '格子'], { size: 42 }),
      lbl(1370, 320, '一共几块？', INK, [1, 0], { size: 60 }),
      think(1370, 580, [1, '几块', 0.6]),
      lbl(1370, 450, '3 + 1 + 2 = 6', BLUE, [2, '三加一'], { size: 60, font: 'num' }),
      lbl(1370, 550, '4 + 1 = 5', '#b9781a', [2, '四加一'], { size: 60, font: 'num' }),
      lbl(1370, 650, '6 + 5 = 11', INK, [3, '六加五'], { size: 64, font: 'num' }),
      stamp(1370, 780, '11 块', [3, '十一'], 66)
    ]
  })

  /* 11 挑战一：[[3,2,2],[2,2,1],[1,1,0]] 两招都数，互相检查 = 14 */
  var H11 = [[3, 2, 2], [2, 2, 1], [1, 1, 0]]
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('挑战：三排小方块，一共几块？用哪一招？', '挑战：三排小方块，一共几块？这次，用哪一招？', { rate: '-6%', pause: 5 }),
      B('两招都可以！分层数：1 + 5 + 8 = 14。', '两招都可以！分层数^：一加五加八，等于十四。'),
      B('按列数：后排 7，中间 5，前排 2，也是 14！', '按列数^：后排七，中间五，前排二，也是十四！'),
      B('两招对上了，答案就是 **14** 块！', '两招对上了，答案就是十四块！', { pitch: '+5Hz', pause: 1 })
    ],
    els: [
      stack(H11, 560, 520, 115, 0),
      stack(H11, 560, 520, 115, [1, '分层'], { col: function (x, y, z) { return [PB, PO, PG][z] }, out: [2, 0.2] }),
      stack(H11, 560, 520, 115, [2, '按列'], { col: function (x, y) { return [PB, PO, PG][y] } }),
      lbl(1370, 290, '一共几块？用哪一招？', INK, [0, '一共'], { size: 52 }),
      think(1370, 560, [0, '哪一招', 0.6]),
      lbl(1370, 420, '分层数：1 + 5 + 8 = 14', BLUE, [1, '一加五'], { size: 52 }),
      lbl(1370, 530, '按列数：7 + 5 + 2 = 14', '#b9781a', [2, '后排'], { size: 52 }),
      stamp(1370, 700, '14 块', [3, '十四'], 72)
    ].concat(cubesOf(H11, function (x, y, z) { return z === H11[y][x] - 1 }).map(function (c) { return onFace(560, 520, 115, c, 't', c[2] + 1, RED, [2, ['后排', '中间', '前排'][c[1]]]) }))
  })

  /* 12 挑战二（fu L3 补成长方体）：[[3,2,1],[2,1,1]] = 10，18 − 10 = 8 */
  var H12 = [[3, 2, 1], [2, 1, 1]], F12 = [[3, 3, 3], [3, 3, 3]]
  S.push({
    tag: '挑战 | 还要添几块',
    beats: [
      B('再来：把这堆补成 2 排、每排 3 摞，', '再来一个：把这堆补成两排，每排三摞，', { rate: '-6%' }),
      B('每摞都是 3 层，还要添几块？', '每摞都是三层，还要添几块？', { rate: '-6%', pause: 5 }),
      B('补好以后：6 摞，每摞 3 块，一共 18 块。', '补好以后，有六摞，每摞三块，一共十八块。'),
      B('现在有：3 + 2 + 1 + 2 + 1 + 1 = 10 块。', '现在有：三加二加一，加二加一加一，是十块。'),
      B('18 − 10 = 8，还要添 **8** 块！', '十八减十，还要添八块！', { pause: 1 })
    ],
    els: [
      stack(H12, 350, 560, 95, 0),
      top(H12, 660, 420, 95, 0), lbl(803, 375, '从上往下看', GREY, 0, { size: 36 }),
      /* 补好的样子（蓝色是添上去的）：先画原来的，再画添的，前后遮挡按整堆画 */
      stack(F12, 350, 560, 95, [2, '补好'], { col: function (x, y, z) { return z >= H12[y][x] ? PB : null } }),
      lbl(1400, 270, '补成 2 排，每排 3 摞，每摞 3 层', INK, [0, '补成'], { size: 46 }),
      lbl(1400, 350, '还要添几块？', INK, [1, '还要'], { size: 54 }),
      think(1400, 600, [1, '几块', 0.6]),
      lbl(1400, 465, N0('补好：3+3+3+3+3+3 = 18'), BLUE, [2, '每摞'], { size: 48 }),
      lbl(1400, 560, N0('现有：3+2+1+2+1+1 = 10'), '#b9781a', [3, '三加二'], { size: 48 }),
      lbl(1400, 660, '18 − 10 = 8', INK, [4, '十八减'], { size: 66, font: 'num' }),
      stamp(1400, 790, '添 8 块', [4, '八块'], 66)
    ]
  })

  /* 13 口诀（讲解页原文） */
  S.push({
    tag: '记住口诀',
    beats: [
      B('记住这句口诀：'),
      B('立体图形数方块，看不见的也要算；', '立体图形数^方块，看不见的也要算；', { rate: '-15%' }),
      B('上面一块下面托，一层一层往下数，', '上面一块下面托，一层一层往下数^，', { rate: '-15%' }),
      B('一摞一摞加起来。', '', { rate: '-15%' })
    ],
    els: [
      { t: 'paper', x: 960, y: 480, w: 1500, h: 500, at: 0 },
      { t: 'chant', x: 960, y: 340, s: '立体图形数方块，看不见的也要算；', color: RED, size: 60, at: 1 },
      { t: 'chant', x: 960, y: 480, s: '上面一块下面托，一层一层往下数，', color: BLUE, size: 60, at: 2 },
      { t: 'chant', x: 960, y: 620, s: '一摞一摞加起来。', color: GREEN, size: 60, at: 3 }
    ]
  })

  /* 14 结尾 + 想一想（lesson.think：1 + 3 + 6 + 10 = 20，只问不答） */
  var HT = [[4, 3, 2, 1], [3, 2, 1, 0], [2, 1, 0, 0], [1, 0, 0, 0]]
  S.push({
    tag: '今天学会了',
    beats: [
      B('今天学会了两招：分层数、按列数！', '今天学会了两招：分层数^，按列数^！', { pitch: '+5Hz' }),
      B('想一想：4 层的塔，上面三层是 1、3、6 块，', '想一想：四层的塔，上面三层，是一块、三块、六块，', { rate: '-6%' }),
      B('每层都比上一层多一排，一共几块？', '往下，每层都比上一层多一排，这座塔，一共几块？', { rate: '-6%', pause: 1.2 }),
      B('快去练习纸上试试吧！', '快去练习纸上，试试吧！')
    ],
    els: mapEls(M, true).concat(M.x.map(function (x) { return { t: 'check', x: x, y: 700, at: 0, sfx: false } })).map(function (e) { e.out = [1, 0]; return e }).concat([
      stack(HT, 620, 540, 82, [1, 0], { col: function (x, y, z) { return z === 0 ? null : [0, PG, PO, PB][z] }, out: [3, 0] }),
      lbl(1300, 270, '第 1 层：1 块', BLUE, [1, '一块'], { size: 50, out: [3, 0] }),
      lbl(1300, 360, '第 2 层：3 块', '#b9781a', [1, '三块'], { size: 50, out: [3, 0] }),
      lbl(1300, 450, '第 3 层：6 块', GREEN, [1, '六块'], { size: 50, out: [3, 0] }),
      lbl(1300, 540, '第 4 层：? 块', INK, [2, '每层'], { size: 50, out: [3, 0] }),
      lbl(1300, 670, '一共几块？', RED, [2, '一共'], { size: 64, out: [3, 0] }),
      { t: 'tape', x: 960, y: 560, s: '快去练习纸上试试吧！', size: 60, at: [3, '练习纸'] }
    ])
  })

  /* 过场：3 4 5 第一招 | 6 7 8 9 10 第二招 | 11 12 挑战 */
  S.splice(11, 0, mapScene(M, 2, '两招都学会了！来个挑战！'))
  S.splice(6, 0, mapScene(M, 1, '第一招学会了！还有一招。'))

  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 对称与空间 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 270, s: '立体图形计数', size: 120, at: 0 },
      { t: 'txt', x: 960, y: 410, s: '看不见的小方块，也要算！', size: 60, color: RED, font: 'kl', at: 0 },
      stack(H3, 560, 715, 84, 0),
      stack(H3, 1330, 715, 84, 0, { col: function (x, y, z) { return [PB, PO, PG][z] } }),
      lbl(960, 690, '?', RED, 0, { size: 150, font: 'num' }),
      { t: 'txt', x: 960, y: 950, s: '分层数 · 按列数', size: 50, color: GREEN, font: 'kl', at: 0 }
    ]
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
