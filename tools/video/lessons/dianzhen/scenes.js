/* 一下 13 巧数点阵 · 讲解视频分镜 v1（method，三招；拆题笔记 docs/xes-2ji/13-巧数点阵.md）
 * 先想一想：一堆圆点摆成三角形，一个一个数会乱 → 第一招揭晓（15 个）。
 * 第一招 分层数：1～5 排；倒梯形 7、6、5、4、3 首尾配对凑十（25）；倒着问 55 人几排（10 人）；分糖 5 人都不一样多（要 15，差 3）；你来试 1、3、5…六排（36）。
 * 第二招 斜着数：4 × 4 菱形（16）；两条斜边不一样长 5 × 3（15）；你来试 6 × 4（24）。
 * 第三招 先补再减：6 × 4 挖 2 × 2（20）；方框每边 5（20 − 4 = 16）；你来试方框每边 7（24）。
 * 挑战：6 × 6 菱形中间挖 2 × 2（36 − 4 = 32），两招一起用。
 * 画法：dots() 一组圆点一个元素（涂色 = 上面盖一份彩色的）；cap() 一排 / 一斜行 / 一条边下面垫的彩色长条。
 * 读音：动词数 → 蜀，「七个数」→ 树；空了、空出来 → 控（kòng，空心方阵保持 kōng）；斜行 → 斜航；圈 → 悛；还差 → 还岔；倒过来 → 到过来；口诀「几个几」末尾的几会读成 jī，写「挤」。 */
var SCENES = (function () {
  function rd(s) {
    return s.replace(/七个数/g, '七个树').replace(/个数都/g, '个树都').replace(/数/g, '蜀').replace(/空(?!心)/g, '控').replace(/斜行/g, '斜航')
      .replace(/几个几/g, '几个挤').replace(/圈/g, '悛').replace(/还差/g, '还岔').replace(/倒过来/g, '到过来')
  }
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'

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
    var html = '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="14" fill="' + (o.bg || '#fffaf0') + '" stroke="' + color + '" stroke-width="4"/>' +
      '<text x="' + w / 2 + '" y="' + (h / 2 + fs * 0.36) + '" font-family="KL" font-size="' + fs + '" text-anchor="middle" fill="' + (o.ink || INK) + '">' + text.replace(/\d*0\d*/g, '<tspan font-family="Num" font-weight="600">$&</tspan>') + '</text>'
    var e = svg(cx - w / 2, cy - h / 2, w, h, html, at, { out: o.out, glow: o.glow, glow2: o.glow2, anim: o.anim || 'pop', dim: o.dim, move: o.move })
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
  function slot(id, x, y, size, at) { return { t: 'slot', id: id, x: x, y: y, size: size, at: at } }
  function think(at, id) { return { t: 'think', x: 960, y: 790, at: at, from: 5, pulse: id } }
  var UP = { pitch: '+5Hz' }, ASK = { rate: '-6%' }, HIT = { pitch: '+5Hz', pause: 1 }
  var S = []
  var P = ['#8db8e2', '#f2a59b', '#a9d6a0', '#f5cf7a', '#c9b3e6', '#f6b3cf'], PL = '#e9dfcb'

  /* ===== 圆点 ===== pts 用格坐标，(x0, y0) = 格 (0,0) 的位置，g 格距，r 半径 */
  function dots(pts, x0, y0, g, r, c, at, o) {
    o = o || {}
    var xs = pts.map(function (p) { return p[0] * g }), ys = pts.map(function (p) { return p[1] * g }), m = r + 6
    var ax = Math.min.apply(null, xs) - m, ay = Math.min.apply(null, ys) - m, w = Math.max.apply(null, xs) + m - ax, h = Math.max.apply(null, ys) + m - ay
    var html = pts.map(function (p) {
      return '<circle cx="' + (p[0] * g - ax) + '" cy="' + (p[1] * g - ay) + '" r="' + r + '" fill="' + (o.ghost ? 'rgba(255,255,255,0.35)' : c) + '" stroke="' + (o.ghost ? c : INK) + '" stroke-width="' + Math.max(3, r * 0.15) + '"' + (o.ghost ? ' stroke-dasharray="9 7"' : '') + '/>'
    }).join('')
    return svg(x0 + ax, y0 + ay, w, h, html, at, { out: o.out, glow: o.glow, anim: o.anim || 'fade', move: o.move, dim: o.dim })
  }
  /* 每排 rows[i] 个、居中的第 i 排 */
  function rp(rows, i) {
    var mx = Math.max.apply(null, rows), a = []
    for (var j = 0; j < rows[i]; j++) a.push([(mx - rows[i]) / 2 + j, i])
    return a
  }
  function all(rows) { return rows.reduce(function (a, _, i) { return a.concat(rp(rows, i)) }, []) }
  /* 斜放的方块（同出题器 slant）：第 j 斜行，每斜行 m 个、一共 n 斜行 */
  function sr(m, n, j) { var a = []; for (var i = 0; i < m; i++) a.push([i - j + n - 1, i + j]); return a }
  function sall(m, n, skip) { var a = []; for (var j = 0; j < n; j++) for (var i = 0; i < m; i++) if (!skip || !skip(i, j)) a.push([i - j + n - 1, i + j]); return a }
  function grid(w, h, keep) { var a = []; for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) if (!keep || keep(x, y)) a.push([x, y]); return a }
  function frame(n) { return grid(n, n, function (x, y) { return !x || !y || x === n - 1 || y === n - 1 }) }
  /* 从格 a 到格 b 垫一条彩色长条 */
  function cap(a, b, x0, y0, g, w, c, at, o) {
    o = o || {}
    var X1 = x0 + a[0] * g, Y1 = y0 + a[1] * g, X2 = x0 + b[0] * g, Y2 = y0 + b[1] * g, m = w / 2 + 6
    var ax = Math.min(X1, X2) - m, ay = Math.min(Y1, Y2) - m, W = Math.abs(X2 - X1) + 2 * m, H = Math.abs(Y2 - Y1) + 2 * m
    var d = 'x1="' + (X1 - ax) + '" y1="' + (Y1 - ay) + '" x2="' + (X2 - ax) + '" y2="' + (Y2 - ay) + '" stroke-linecap="round"'
    return svg(ax, ay, W, H, '<g opacity="' + (o.op || 0.62) + '"><line ' + d + ' stroke="' + c + '" stroke-width="' + w + '"/></g>', at, { out: o.out, anim: 'fade', glow: o.glow })
  }
  /* 算式上方的配对弧线，s 写在弧顶 */
  function link(x1, x2, y, h, c, s, at) {
    var w = x2 - x1
    return [svg(x1, y - h, w, h, '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M4 ' + h + ' C' + w * 0.15 + ' ' + (-h * 0.3) + ' ' + w * 0.85 + ' ' + (-h * 0.3) + ' ' + (w - 4) + ' ' + h + '" fill="none" stroke="' + c + '" stroke-width="6" stroke-linecap="round"/>', at, { draw: true }),
      num((x1 + x2) / 2, y - h - 32, s, c, add(at, 0.35), 50)]
  }

  /* ---------- 0 开场 ---------- */
  function trio(y, at) {
    return [dots(all([1, 2, 3, 4, 5]), 400, y, 62, 23, P[0], at), dots(sall(4, 4), 838, y - 4, 42, 21, P[1], add(at, 0.25)), dots(frame(5), 1272, y, 62, 23, P[2], add(at, 0.5))]
  }
  S.push({
    tag: null,
    beats: [
      B('小朋友，你好！', '小朋友，你好！', UP),
      B('今天学巧数点阵！', '今天，我们来学，巧数点阵！')
    ],
    els: [
      { t: 'txt', x: 960, y: 230, s: '奥数 · 找规律', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 390, s: '巧数点阵', size: 120, at: [0, 0.2] }
    ].concat(trio(570, [0, 0.5]))
  })

  /* ---------- 1 先想一想 ---------- */
  var T5 = [1, 2, 3, 4, 5]
  S.push({
    tag: '先想一想',
    beats: [
      B('一堆圆点，摆成三角形，一共有几个？', '一堆圆点，摆成三角形，一共有几个？', ASK),
      B('一个一个数，数着数着，就乱了！', '一个一个数，数着数着，就乱了！'),
      B('有没有又快又准的办法？', '有没有，又快又准的办法？', { pitch: '+5Hz', pause: 0.6 })
    ],
    els: [dots(all(T5), 430, 290, 96, 36, P[0], [0, 0.2])]
      .concat(all(T5).slice(0, 11).map(function (p, i) { return num(430 + p[0] * 96, 290 + p[1] * 96, i < 9 ? i + 1 : '?', i < 9 ? INK : RED, [1, '一个', i * 0.2], 42) }))
      .concat([
        lbl(1330, 330, '一共有几个？', RED, [0, '一共'], { size: 64 }),
        { t: 'mess', x: 1330, y: 490, at: [1, '乱了'] }, lbl(1330, 610, '数到哪了？', GREY, [1, '乱了'], { size: 52 }),
        stamp(1330, 760, '又快又准？', [2, '又快'], { size: 60 })
      ])
  })

  /* ---------- 2 知识地图 ---------- */
  var MX = [370, 960, 1550], MC = [BLUE, RED, GREEN]
  var SIT = ['一排比一排多几个', '摆成菱形', '中间空了一块']
  var MOV = ['① 分层数', '② 斜着数', '③ 先补再减']
  function mapEls(at, lit) {
    var e = [node(960, 230, 420, '巧数点阵', INK, at, { size: 50 })], sits = [], movs = []
    var kw2 = [[0, '分层'], [1, '斜着'], [2, '先补']]
    for (var i = 0; i < 3; i++) {
      var a = lit ? at : [i, 0], b = lit ? at : kw2[i]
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
      B('先看怎么排：每排多几个，分层数；', '先看怎么排：每排多几个，就分层数；'),
      B('摆成菱形，斜着数；', '摆成菱形，就斜着数；'),
      B('中间空了一块，先补再减。', '中间空了一块，就先补再减。', { pause: 0.4 })
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 第一招：1～5 ---------- */
  var KW5 = ['一个', '两个', '三个', '四个', '五个']
  S.push({
    tag: '第一招 | 分层数',
    beats: [
      B('第一招：分层数！', '第一招：分层数！', UP),
      B('一排一排数：1 个、2 个、3 个、4 个、5 个；', '一排一排数：一个、两个、三个、四个、五个；'),
      B('每排多 1 个，列成加法；', '每排多一个，列成加法；'),
      B('1 + 4 是 5，2 + 3 也是 5，', '一加四是五，二加三也是五，'),
      B('三个 5，一共 15 个！', '五加五加五，一共十五个！', HIT)
    ],
    els: [dots(all(T5), 360, 270, 88, 33, PL, 0)]
      .concat(T5.map(function (n, i) { return dots(rp(T5, i), 360, 270, 88, 33, P[i], [1, KW5[i]]) }))
      .concat(T5.map(function (n, i) { return num(860, 270 + i * 88, n, INK, [1, KW5[i]], 60) }))
      .concat([0, 1, 2, 3].map(function (i) { return lbl(955, 314 + i * 88, '多 1', ORANGE, [2, '多一', i * 0.12], { size: 36 }) }))
      .concat([
        num(1400, 290, '1 + 2 + 3 + 4 + 5', INK, [2, '列成'], 66),
        num(1240, 440, '1 + 4 = 5', BLUE, [3, '一加四'], 58), num(1560, 440, '2 + 3 = 5', GREEN, [3, '二加三'], 58),
        num(1400, 570, '5 + 5 + 5 = 15', INK, [4, '五加'], 66), stamp(1400, 730, '一共 15 个', [4, '一共'], { size: 62 })
      ])
  })

  /* ---------- 4 第一招：倒梯形，首尾配对 ---------- */
  var R7 = [7, 6, 5, 4, 3], KW7 = ['七个', '六个', '五个', '四个', '三个']
  var e4 = [dots(all(R7), 230, 270, 78, 29, PL, 0)]
  R7.forEach(function (n, i) {
    e4.push(dots(rp(R7, i), 230, 270, 78, 29, P[i], [0, KW7[i]]), num(800, 270 + i * 78, n, INK, [0, KW7[i]], 54))
    e4.push(num(1040 + i * 130, 470, n, INK, [1, i * 0.08], 68)); if (i) e4.push(num(975 + i * 130, 470, '+', GREY, [1, 0], 54))
  })
  S.push({
    tag: '第一招 | 首尾配对',
    beats: [
      B('倒过来放，每排少 1 个，也一样数：', '倒过来放也一样：七个、六个、五个、四个、三个；'),
      B('加的时候，首尾配对！', '加的时候，首尾配对！', UP),
      B('7 + 3 是 10，6 + 4 是 10，', '七加三是十，六加四是十，'),
      B('再加中间的 5，一共 25 个！', '再加中间的五，一共二十五个！', HIT)
    ],
    els: e4.concat(link(1040, 1560, 425, 150, BLUE, '10', [2, '七加'])).concat(link(1170, 1430, 425, 62, GREEN, '10', [2, '六加']))
      .concat([num(1300, 610, '10 + 10 + 5 = 25', INK, [3, '再加'], 66), stamp(1300, 750, '一共 25 个', [3, '一共'], { size: 62 })])
  })

  /* ---------- 5 第一招：倒着问 ---------- */
  var T10 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], acc = 0, e5 = []
  T10.forEach(function (n, i) {
    acc += n
    e5.push(dots(rp(T10, i), 260, 240, 50, 18, i === 9 ? P[1] : P[0], i ? [2, '一排', i * 0.33] : [0, '第一排']), num(850, 240 + i * 50, acc, i === 9 ? RED : GREY, [2, '一排', i * 0.33], i === 9 ? 46 : 38))
  })
  S.push({
    tag: '第一招 | 倒着问',
    beats: [
      B('55 个人站队，第一排 1 人，每排多 1 人。', '五十五个人站队，第一排一个人，以后每排多一个人。', ASK),
      B('最后一排，站了几个人？', '最后一排，站了几个人？', { rate: '-6%', pause: 0.5 }),
      B('从 1 开始，一排一排加，加到 55 就停；', '从一开始，一排一排加，加到五十五，就停；'),
      B('正好 10 排，最后一排 10 个人！', '正好十排，最后一排，就是十个人！', HIT)
    ],
    els: e5.concat([
      lbl(1390, 260, '一共 55 人', INK, [0, 0.2], { size: 56 }), lbl(1390, 345, '第一排 1 人，每排多 1 人', INK, [0, '第一排'], { size: 50 }),
      lbl(1390, 440, '最后一排几个人？', RED, [1, 0], { size: 56 }), slot('a5', 1390, 560, 130, [1, '几个']),
      fill('a5', [3, '就是'], '10'), stamp(1390, 740, '最后一排 <span style="font-family:Num;font-weight:600">10</span> 人', [3, '就是', 0.4], { size: 58 })
    ])
  })

  /* ---------- 6 第一招：分糖 ---------- */
  var e6 = [], cnt = 0
  for (var k6 = 0; k6 < 5; k6++) {
    e6.push({ t: 'item', k: 'kid' + k6, x: 330 + k6 * 150, y: 700, size: 116, at: [0, '五个', k6 * 0.1], overlapOk: true })
    for (var c6 = 0; c6 <= k6; c6++) {
      cnt++
      var at6 = [2, KW5[k6].replace('个', '颗'), c6 * 0.08]
      e6.push(cnt <= 12 ? { t: 'item', k: 'candy', x: 330 + k6 * 150, y: 590 - c6 * 66, size: 72, at: at6, overlapOk: true }
        : svg(330 + k6 * 150 - 34, 590 - c6 * 66 - 30, 68, 60, '<ellipse cx="34" cy="30" rx="29" ry="24" fill="rgba(255,255,255,0.4)" stroke="' + RED + '" stroke-width="4" stroke-dasharray="9 7"/>', at6, { anim: 'pop', glow: [3, '还差'] }))
    }
    e6.push(num(330 + k6 * 150, 795, k6 + 1, BLUE, [2, KW5[k6].replace('个', '颗')], 48))
  }
  for (var t6 = 0; t6 < 12; t6++) e6.push({ t: 'item', k: 'candy', x: 300 + t6 * 60, y: 480, size: 62, at: [0, 0.2 + t6 * 0.05], out: [2, 0], overlapOk: true })
  S.push({
    tag: '第一招 | 分糖也能用',
    beats: [
      B('12 颗糖，分给 5 个小朋友，', '十二颗糖，分给五个小朋友，', ASK),
      B('每人都要有，个数都不一样，够吗？', '每人都要有，个数都不一样，够吗？', { rate: '-6%', pause: 0.5 }),
      B('最省的分法：1 颗、2 颗、3 颗、4 颗、5 颗；', '最省的分法：一颗、两颗、三颗、四颗、五颗；'),
      B('加起来要 15 颗，不够，还差 3 颗！', '加起来，要十五颗，不够，还差三颗！', HIT)
    ],
    els: e6.concat([
      lbl(1400, 280, '一共 12 颗糖', INK, [0, 0.2], { size: 56 }), lbl(1400, 370, '每人都有，个数都不一样', RED, [1, 0], { size: 50 }),
      num(1400, 500, '1 + 2 + 3 + 4 + 5 = 15', INK, [3, '加起来'], 58), num(1400, 600, '15 − 12 = 3', INK, [3, '不够'], 58), stamp(1400, 740, '还差 3 颗', [3, '还差'], { size: 62 })
    ])
  })

  /* ---------- 7 第一招 你来试：豆子 ---------- */
  var OD = [1, 3, 5, 7, 9, 11]
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('用豆子摆图形，第一排摆 1 颗，', '你来试：用豆子摆图形，第一排摆一颗，', ASK),
      B('以后每排多 2 颗，摆 6 排，一共几颗？', '以后每排多两颗，摆六排，一共几颗？', { rate: '-6%', pause: 5 }),
      B('写出来：1、3、5、7、9、11；', '一排一排写：一、三、五、七、九、十一；'),
      B('1 + 9 是 10，3 + 7 是 10，5 + 11 是 16；', '一加九是十，三加七是十，五加十一，是十六；'),
      B('一共 36 颗，对了！', '一共三十六颗，对了！', HIT)
    ],
    els: OD.map(function (n, i) { return dots(rp(OD, i), 210, 240, 56, 21, i < 2 ? '#d9a066' : P[i % 6 === 0 ? 0 : i - 1], i === 0 ? [0, '第一排'] : i === 1 ? [1, '每排'] : [2, ['', '', '五、', '七、', '九、', '十一'][i]]) })
      .concat(OD.map(function (n, i) { return num(850, 240 + i * 56, n, INK, [2, ['一、', '三、', '五、', '七、', '九、', '十一'][i]], 46) }))
      .concat([lbl(490, 400, '……', GREY, [1, '每排', 0.4], { size: 60, out: [2, 0] }),
        lbl(1400, 240, '第一排 1 颗', INK, [0, '第一排'], { size: 52 }), lbl(1400, 320, '每排多 2 颗，摆 6 排', INK, [1, 0], { size: 52 }), lbl(1400, 405, '一共几颗？', RED, [1, '一共'], { size: 52 }),
        slot('a7', 1400, 525, 140, [1, '几颗']), think([1, '几颗', 0.7], 'a7'),
        num(360, 700, '1 + 9 = 10', BLUE, [3, '一加九'], 54), num(760, 700, '3 + 7 = 10', GREEN, [3, '三加七'], 54), num(1180, 700, '5 + 11 = 16', ORANGE, [3, '五加'], 54),
        num(640, 820, '10 + 10 + 16 = 36', INK, [4, 0], 64), fill('a7', [4, '三十六'], '36'), stamp(1330, 815, '一共 36 颗', [4, '对了'], { size: 58 })])
  })

  /* ---------- 8 第二招：菱形 ---------- */
  var D4 = [330, 240, 66, 26], RW = [1, 2, 3, 4, 3, 2, 1], KR = ['一个', '两个', '三个', '四个', '三个#2', '两个#2', '一个#2']
  function srow(m, n, D, at, step, o) { /* 斜行一条一条垫颜色，尾巴上写几个 */
    var a = []
    for (var j = 0; j < n; j++) {
      var p = sr(m, n, j), t = add(at, j * step)
      a.push(cap(p[0], p[m - 1], D[0], D[1], D[2], D[3] * 2 + 16, P[j % 6], t))
    }
    return a
  }
  function stail(m, n, D, at, step) {
    var a = []
    for (var j = 0; j < n; j++) { var p = sr(m, n, j)[m - 1]; a.push(num(D[0] + (p[0] + 0.95) * D[2], D[1] + (p[1] + 0.95) * D[2], m, RED, add(at, j * step), Math.min(50, D[2] * 0.85))) }
    return a
  }
  S.push({
    tag: '第二招 | 斜着数',
    beats: [
      B('一排一排数：1、2、3、4、3、2、1，', '一排一排数：一个、两个、三个、四个，三个、两个、一个，'),
      B('要加七个数，太麻烦了！', '要加七个数，太麻烦了！', { pause: 0.4 }),
      B('第二招：斜着数！', '第二招：斜着数！', UP),
      B('顺着斜边看，每一斜行，都是 4 个；', '顺着斜边看，每一斜行，都是四个；'),
      B('一共 4 斜行：4 + 4 + 4 + 4 = 16！', '一共四斜行：四加四加四加四，等于十六！', HIT)
    ],
    els: srow(4, 4, D4, [3, '每一'], 0.4).concat([dots(sall(4, 4), D4[0], D4[1], D4[2], D4[3], P[0], 0)])
      .concat(RW.map(function (n, i) { return num(850, 240 + i * 66, n, GREY, [0, KR[i]], 50, { out: [2, 0] }) }))
      .concat(stail(4, 4, D4, [3, '都是'], 0.3))
      .concat([
        num(1390, 300, '1 + 2 + 3 + 4 + 3 + 2 + 1', GREY, [1, 0], 50, { dim: [2, 0] }), lbl(1390, 385, '太麻烦了！', RED, [1, '太麻烦'], { size: 50, out: [2, 0] }),
        lbl(1390, 420, '每斜行 4 个', RED, [3, '都是'], { size: 54 }), lbl(1390, 500, '一共 4 斜行', BLUE, [4, 0], { size: 54 }),
        num(1390, 610, '4 + 4 + 4 + 4 = 16', INK, [4, '四加'], 66), stamp(1390, 750, '一共 16 个', [4, '等于'], { size: 62 })
      ])
  })

  /* ---------- 9 第二招：两条斜边不一样长 ---------- */
  S.push({
    tag: '第二招 | 斜边不一样长',
    beats: [
      B('两条斜边不一样长，也能斜着数。', '两条斜边不一样，也能斜着数。'),
      B('看这条斜边：每一斜行 5 个；', '看这条斜边：每一斜行，五个；'),
      B('再看那条斜边：一共 3 斜行；', '再看那条斜边：一共，三斜行；'),
      B('5 + 5 + 5 = 15 个！', '五加五加五，等于十五个！', HIT)
    ],
    els: [cap([2, 0], [6, 4], D4[0], D4[1], D4[2], 68, P[1], [1, '这条'], { out: [3, 0] }), cap([2, 0], [0, 2], D4[0], D4[1], D4[2], 68, P[3], [2, '那条'], { out: [3, 0] })]
      .concat(srow(5, 3, D4, [3, 0], 0.45)).concat([dots(sall(5, 3), D4[0], D4[1], D4[2], D4[3], P[0], 0),
        num(330 + 4.9 * 66, 240 + 1.1 * 66, 5, RED, [1, '五个'], 64), num(330 + 0.1 * 66, 240 + 0.1 * 66, 3, ORANGE, [2, '三斜'], 64),
        lbl(1390, 300, '每斜行 5 个', RED, [1, '五个'], { size: 56 }), lbl(1390, 395, '一共 3 斜行', ORANGE, [2, '三斜'], { size: 56 }),
        num(1390, 520, '5 + 5 + 5 = 15', INK, [3, 0], 68), stamp(1390, 680, '一共 15 个', [3, '等于'], { size: 62 })])
  })

  /* ---------- 10 第二招 你来试：6 × 4 ---------- */
  var D6 = [360, 230, 52, 21]
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('数一数，一共有几个圆点？', '你来试：数一数，一共有几个圆点？', { rate: '-6%', pause: 5 }),
      B('斜着数：每斜行 6 个，一共 4 斜行；', '斜着数：每一斜行，六个，一共四斜行；'),
      B('6 + 6 + 6 + 6 = 24 个，对了！', '六加六加六加六，等于二十四个，对了！', HIT)
    ],
    els: srow(6, 4, D6, [1, '每一'], 0.4).concat([dots(sall(6, 4), D6[0], D6[1], D6[2], D6[3], P[0], [0, 0.1])]).concat(stail(6, 4, D6, [1, '六个'], 0.3))
      .concat([
        lbl(1390, 270, '一共有几个圆点？', RED, [0, '一共'], { size: 56 }), slot('a10', 1390, 400, 140, [0, '几个']), think([0, '圆点', 0.7], 'a10'),
        lbl(1390, 545, '每斜行 6 个，4 斜行', BLUE, [1, '六个'], { size: 52 }), num(1390, 650, '6 + 6 + 6 + 6 = 24', INK, [2, 0], 64),
        fill('a10', [2, '等于'], '24'), stamp(1390, 785, '一共 24 个', [2, '对了'], { size: 60 })
      ])
  })

  /* ---------- 11 第三招：挖掉一块 ---------- */
  var G6 = [320, 300, 92, 34]
  function hole(x, y) { return x >= 2 && x <= 3 && y >= 1 && y <= 2 }
  S.push({
    tag: '第三招 | 先补再减',
    beats: [
      B('中间空了一块，一排一排不整齐，怎么办？', '中间空了一块，一排一排，不整齐了，怎么办？', ASK),
      B('第三招：先补再减！', '第三招：先补再减！', UP),
      B('先补满：每排 6 个，4 排，', '先补满：每排六个，一共四排，'),
      B('6 + 6 + 6 + 6 = 24；', '六加六加六加六，等于二十四；'),
      B('再减去空出来的 4 个，24 − 4 = 20！', '再减去，空出来的四个，二十四减四，等于二十！', HIT)
    ],
    els: [0, 1, 2, 3].map(function (y) { return cap([0, y], [5, y], G6[0], G6[1], G6[2], 82, P[y], [3, y * 0.4], { out: [4, 0] }) })
      .concat([
        dots(grid(6, 4, function (x, y) { return !hole(x, y) }), G6[0], G6[1], G6[2], G6[3], P[0], 0),
        dots(grid(6, 4, hole), G6[0], G6[1], G6[2], G6[3], RED, [0, 0.4], { ghost: true, glow: [0, 1] }),
        dots(grid(6, 4, hole), G6[0], G6[1], G6[2], G6[3], P[3], [2, '补满'], { anim: 'pop', out: [4, '空出来'] }),
        lbl(550, 690, '空了 4 个', RED, [4, '空出来'], { size: 52 }),
        lbl(1390, 280, '先补满', ORANGE, [2, '补满'], { size: 56 }), lbl(1390, 365, '每排 6 个，4 排', INK, [2, '每排'], { size: 52 }), num(1390, 460, '6 + 6 + 6 + 6 = 24', INK, [3, 0], 64),
        lbl(1390, 575, '再减去空的', RED, [4, '再减'], { size: 56 }), num(1390, 665, '24 − 4 = 20', INK, [4, '二十四'], 64), stamp(1390, 795, '一共 <span style="font-family:Num;font-weight:600">20</span> 个', [4, '等于'], { size: 60 })
      ])
  })

  /* ---------- 12 第三招：方框 ---------- */
  function sides(n, D, w, at, step, o) {
    var m = n - 1
    return [[[0, 0], [m, 0]], [[m, 0], [m, m]], [[0, m], [m, m]], [[0, 0], [0, m]]].map(function (s, i) { return cap(s[0], s[1], D[0], D[1], D[2], w, P[i], add(at, i * step), o) })
  }
  function corners(n) { return [[0, 0], [n - 1, 0], [0, n - 1], [n - 1, n - 1]] }
  var K5 = [330, 270, 96, 32]
  /* 绕一圈编号 */
  function loopPts(n) { var a = [], i; for (i = 0; i < n; i++) a.push([i, 0]); for (i = 1; i < n; i++) a.push([n - 1, i]); for (i = n - 2; i >= 0; i--) a.push([i, n - 1]); for (i = n - 2; i > 0; i--) a.push([0, i]); return a }
  S.push({
    tag: '第三招 | 一圈方框',
    beats: [
      B('只有一圈，每边 5 个，一共几个？', '只有一圈方框，每边五个，一共几个？', ASK),
      B('5 + 5 + 5 + 5 = 20，对吗？不对！', '五加五加五加五，等于二十，对吗？不对！'),
      B('绕着数一圈，才 16 个，多算了！', '绕着数一圈，才十六个，多算了！'),
      B('看四个角，两条边都有它，算了两次！', '看四个角，两条边都有它，算了两次！', UP),
      B('减掉多算的 4 个，20 − 4 = 16！', '减掉多算的四个，二十减四，等于十六！', HIT)
    ],
    els: sides(5, K5, 82, [1, 0], 0.5).concat([dots(frame(5), K5[0], K5[1], K5[2], K5[3], P[0], 0)])
      .concat(loopPts(5).map(function (p, i) { return num(K5[0] + p[0] * K5[2], K5[1] + p[1] * K5[2], i + 1, INK, [2, 0.1 + i * 0.13], 36, { out: [3, 0] }) }))
      .concat([dots(corners(5), K5[0], K5[1], K5[2], K5[3], '#ee7468', [3, '四个'])])
      .concat(corners(5).map(function (p, i) { return num(K5[0] + p[0] * K5[2], K5[1] + p[1] * K5[2], '2', '#fff', [3, '两次', i * 0.08], 42) }))
      .concat([
        lbl(1390, 260, '每边 5 个', INK, [0, '每边'], { size: 56 }), num(1390, 370, '5 + 5 + 5 + 5 = 20', INK, [1, 0], 64), cross(1730, 370, [1, '不对']),
        lbl(1390, 470, '4 个角，都算了两次', RED, [3, '四个'], { size: 54 }), num(1390, 590, '20 − 4 = 16', INK, [4, '二十'], 68), stamp(1390, 740, '一共 16 个', [4, '等于'], { size: 62 })
      ])
  })

  /* ---------- 13 第三招：往哪边走 ---------- */
  S.push({
    tag: '第三招 | 往哪边走',
    beats: [
      B('空一块：补满，减空的；', '中间空一块：先补满，再减空出来的；'),
      B('只有一圈：四条边加起来，减 4 个角。', '只有一圈：四条边加起来，减四个角。', { pause: 0.5 })
    ],
    els: [
      node(960, 230, 460, '中间空了', ORANGE, 0, { size: 54 }),
      line2(840, 276, 540, 330, [0, '空一块']), line2(1080, 276, 1380, 330, [1, 0]),
      dots(grid(5, 4, function (x, y) { return !(x > 0 && x < 4 && y > 0 && y < 3 && x < 3) }), 418, 376, 56, 20, P[0], [0, '空一块']), dots(frame(4), 1306, 376, 56, 20, P[1], [1, 0]),
      flowArrow(530, 580, 660, [0, '补满']), flowArrow(1390, 580, 660, [1, '四条']),
      node(530, 715, 600, '补满 − 空的', BLUE, [0, '补满'], { size: 54 }), node(1390, 715, 600, '四条边相加 − 4 个角', RED, [1, '四条'], { size: 54 })
    ]
  })

  /* ---------- 14 第三招 你来试：方框每边 7 ---------- */
  var K7 = [350, 235, 66, 24]
  S.push({
    tag: '第三招 | 你来试',
    beats: [
      B('一圈方框，每边 7 个，一共几个？', '你来试：一圈方框，每边七个，一共几个？', { rate: '-6%', pause: 5 }),
      B('四条边加起来：7 + 7 + 7 + 7 = 28；', '四条边加起来：七加七加七加七，二十八；'),
      B('减去 4 个角，28 − 4 = 24，对了！', '减去四个角，二十八减四，二十四，对了！', HIT)
    ],
    els: sides(7, K7, 60, [1, '七加'], 0.45).concat([dots(frame(7), K7[0], K7[1], K7[2], K7[3], P[0], [0, 0.1]), dots(corners(7), K7[0], K7[1], K7[2], K7[3], '#ee7468', [2, '四个'], { glow: [2, '四个'] }),
      lbl(1390, 250, '每边 7 个，一共几个？', RED, [0, '每边'], { size: 54 }), slot('a14', 1390, 380, 140, [0, '几个']), think([0, '几个', 0.8], 'a14'),
      num(1390, 530, '7 + 7 + 7 + 7 = 28', INK, [1, '七加'], 64), num(1390, 640, '28 − 4 = 24', INK, [2, '二十八'], 64), fill('a14', [2, '二十四'], '24'), stamp(1390, 780, '一共 24 个', [2, '对了'], { size: 60 })])
  })

  /* ---------- 15 挑战 ---------- */
  var DC = [330, 220, 44, 18]
  function ch(i, j) { return i >= 2 && i <= 3 && j >= 2 && j <= 3 }
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('菱形中间，还空了一块，一共几个？', '这个菱形，中间还空了一块，一共几个圆点？', ASK),
      B('这次用哪一招？', '这次用哪一招？', { rate: '-6%', pause: 5 }),
      B('两招一起用！先补满，再斜着数：', '两招一起用！先补满，再斜着数：', UP),
      B('每斜行 6 个，6 斜行，六个 6 是 36；', '每斜行六个，一共六斜行，六个六加起来，三十六；'),
      B('减去空的 4 个，36 − 4 = 32，对了！', '减去空出来的四个，三十六减四，三十二，对了！', HIT)
    ],
    els: srow(6, 6, DC, [3, 0], 0.4).concat([
      dots(sall(6, 6, ch), DC[0], DC[1], DC[2], DC[3], P[0], [0, 0.1]),
      dots(sall(6, 6, function (i, j) { return !ch(i, j) }), DC[0], DC[1], DC[2], DC[3], RED, [0, '空了'], { ghost: true }),
      dots(sall(6, 6, function (i, j) { return !ch(i, j) }), DC[0], DC[1], DC[2], DC[3], P[3], [2, '补满'], { anim: 'pop', out: [4, 0] }),
      lbl(1390, 245, '一共几个圆点？', RED, [0, '一共'], { size: 56 }), slot('a15', 1390, 370, 140, [0, '几个']), think([1, '哪一招', 0.7], 'a15'),
      lbl(1390, 490, '先补满，再斜着数', ORANGE, [2, '先补'], { size: 52 }), num(1390, 580, '6 + 6 + 6 + 6 + 6 + 6 = 36', INK, [3, '六个#2'], 54), num(1390, 675, '36 − 4 = 32', INK, [4, '三十六'], 62),
      fill('a15', [4, '三十二'], '32'), stamp(1390, 800, '一共 32 个', [4, '对了'], { size: 58 })
    ])
  })

  /* ---------- 16 口诀（讲解页原文） ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      B('圆点多了别乱数，先看图形怎么排；', '口诀：圆点多了，别乱数，先看图形，怎么排；', { rate: '-15%' }),
      B('一层一层列加法，菱形斜着几个几；', '一层一层，列加法，菱形斜着，几个几；', { rate: '-15%' }),
      B('中间空了补再减，方框四角别多算。', '中间空了，补再减，方框四角，别多算。', { rate: '-15%', pause: 0.6 })
    ],
    els: [
      { t: 'paper', x: 960, y: 500, w: 1500, h: 560, at: 0 },
      { t: 'chant', x: 960, y: 350, s: '圆点多了别乱数，先看图形怎么排；', color: BLUE, size: 66, at: [0, '圆点'] },
      { t: 'chant', x: 960, y: 500, s: '一层一层列加法，菱形斜着几个几；', color: RED, size: 66, at: 1 },
      { t: 'chant', x: 960, y: 650, s: '中间空了补再减，方框四角别多算。', color: GREEN, size: 66, at: 2 }
    ]
  })

  /* ---------- 17 结尾 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      B('三招都学会了！', '三招都学会了！', UP),
      B('想一想：同学们站成空心方阵，', '想一想：同学们站成一个空心方阵，', ASK),
      B('最外面一圈，每边 10 人，里面还有一圈。', '最外面一圈，每边十个人，里面还有一圈。', ASK),
      B('这个方阵，一共有多少人？', '这个方阵，一共有多少人？', { rate: '-6%', pause: 1 }),
      B('快去练习纸上试试吧！', '快去练习纸上，试试吧！')
    ],
    els: mapEls(0, true).concat(MX.map(function (x) { return check(x + 225, 680, 0, { sfx: false }) })).concat([
      dots(frame(10), 640, 735, 16, 6, P[0], [1, '空心'], { out: [4, 0] }), dots(frame(8), 656, 751, 16, 6, P[1], [2, '里面'], { out: [4, 0] }),
      lbl(1130, 755, '外圈每边 <span style="font-family:Num;font-weight:600">10</span> 人，里面还有一圈', INK, [2, 0], { size: 48, out: [4, 0] }), lbl(1130, 835, '一共有多少人？', RED, [3, '一共'], { size: 52, out: [4, 0] }),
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
      ['第一招学会了！可要是摆成菱形呢？', '第一招学会了！可要是，摆成菱形呢？'],
      ['第二招学会了！可要是中间空了呢？', '第二招学会了！可要是，中间空了一块呢？'],
      ['第三招也学会了！来个挑战！', '第三招也学会了！来个挑战！']
    ][n - 1]
    return { tag: '巧数点阵 | 学到哪了', beats: [B(t[0], t[1], { pitch: '+5Hz', pause: 0.4 })], els: e }
  }
  S.splice(15, 0, mapScene(3))
  S.splice(11, 0, mapScene(2))
  S.splice(8, 0, mapScene(1))

  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 找规律 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 270, s: '巧数点阵', size: 130, at: 0 },
      { t: 'txt', x: 960, y: 420, s: '分层数 · 斜着数 · 先补再减', size: 56, color: RED, font: 'kl', at: 0 }
    ].concat(trio(510, 0)).concat([lbl(960, 855, '不一个一个数，怎么数得又快又准？', BLUE, 0, { size: 54 })])
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
