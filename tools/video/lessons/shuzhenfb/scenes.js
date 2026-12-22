/* 一下 23 数阵图：封闭型 · 讲解视频分镜 v1（method，两招；拆题笔记 docs/xes-2ji/23-数阵图封闭型.md）
 * 先想一想：1～6 填两个大圆，每个圆和 14，中间填了 4，另一个重叠的填几（第二招揭晓：3）。
 * 第一招 角上的数算两次：1～6 三角形每边 10（30 − 21 = 9，1、3、5）；知道 1 和 3 算第三个角 5，再把中间填完；你来试 2～7 每边 13（39 − 27 = 12，角 2、6、4）；正方形 1～8 每边 12（48 − 36 = 12）。
 * 第二招 两圈重叠：28 − 21 = 7 是两个数的和，7 − 4 = 3，再填完两边；你来试 2、3、5、6、8、9 和 22（44 − 33 = 11，11 − 3 = 8）。
 * 挑战：正方形 2～9 每边 16，三个角 2、5、6，第四个角（64 − 44 = 20，填 7）。答案都用题库 _test.solutions 穷举核过。
 * 画法：tri() / sq() / ring() 坐标（位置编号同出题器），fig() 和 chips() 同「辐射型」分镜。
 * 读音：「数」全是名词，写「树」；圈 → 悛；还差 → 还岔。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'
  /* 名词「数」一律读 shù（这课没有动词「数」） */
  function rd(s) { return s.replace(/数/g, '树').replace(/圈/g, '悛').replace(/([只还])差/g, '$1岔') }
  function B(sub, say, o) {
    var b = { sub: sub, say: say }
    if (o) Object.keys(o).forEach(function (k) { b[k] = o[k] })
    if (rd(say) !== say) b.tts = rd(say)
    return b
  }
  function add(at, dt) {
    if (!Array.isArray(at)) return [at, dt]
    if (typeof at[1] === 'string') return [at[0], at[1], (at[2] || 0) + dt]
    return [at[0], (at[1] || 0) + dt]
  }
  function N(n) { return '<span style="font-family:Num;font-weight:600">' + n + '</span>' }
  function dig(s) { return /</.test(s) ? s : s.replace(/\d+/g, N) } /* 手写体里的数字换成 Num 字体 */
  function lbl(x, y, s, color, at, o) {
    o = o || {}
    if (!o.font) s = dig(s)
    return { t: 'txt', id: o.id, x: x, y: y, s: s, size: o.size || 52, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, glow2: o.glow2, dim: o.dim, overlapOk: o.overlapOk, move: o.move, sfx: o.sfx }
  }
  function num(x, y, s, color, at, size, o) { o = o || {}; o.font = 'num'; o.size = size || 62; return lbl(x, y, s, color, at, o) }
  function svg(x0, y0, w, h, html, at, o) {
    o = o || {}
    return { t: 'svg', id: o.id, x: x0 + w / 2, y: y0 + h / 2, w: w, h: h, html: html, at: at, out: o.out, draw: o.draw, dur: o.dur, glow: o.glow, glow2: o.glow2, anim: o.anim, dim: o.dim, overlapOk: true, move: o.move }
  }
  function node(cx, cy, w, text, color, at, o) {
    o = o || {}
    var fs = o.size || 40, h = fs + 34
    var html = '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="14" fill="' + (o.bg || '#fffaf0') + '" stroke="' + color + '" stroke-width="4"/>' +
      '<text x="' + w / 2 + '" y="' + (h / 2 + fs * 0.36) + '" font-family="KL" font-size="' + fs + '" text-anchor="middle" fill="' + INK + '">' + text + '</text>'
    return svg(cx - w / 2, cy - h / 2, w, h, html, at, { out: o.out, glow: o.glow, anim: 'pop', dim: o.dim })
  }
  function flowArrow(x, y1, y2, at, o) { return { t: 'varrow', x: x, y1: y1, y2: y2, color: GREY, at: at, out: (o || {}).out } }
  function line2(x1, y1, x2, y2, at, o) { return { t: 'seg', x1: x1, y1: y1, x2: x2, y2: y2, color: (o && o.color) || GREY, sw: 5, at: at, out: (o || {}).out } }
  function cross(x, y, at, o) {
    return svg(x - 40, y - 40, 80, 80, '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M12 12 L68 68 M68 12 L12 68" fill="none" stroke="' + RED + '" stroke-width="10" stroke-linecap="round"/>', at, { draw: true, dur: 0.4, out: (o || {}).out })
  }
  function stamp(x, y, s, at, o) { return { t: 'stamp', x: x, y: y, s: dig(s), color: RED, size: (o && o.size) || 58, rot: -4, at: at, out: o && o.out } }
  function check(x, y, at, o) { return { t: 'check', x: x, y: y, at: at, sfx: o && o.sfx } }
  function think(at, id) { return { t: 'think', x: 960, y: 790, at: at, from: 5, pulse: id } }
  var UP = { pitch: '+5Hz' }, ASK = { rate: '-6%' }, HIT = { pitch: '+5Hz', pause: 1 }, Q5 = { rate: '-6%', pause: 5 }
  var S = []

  /* ===== 数阵图 =====
   * g = { P: 每个圆圈的坐标, r: 圆圈半径, segs: [[起,止],…] 连线, ov: [[cx,cy,rx,ry],…] 大圆 }
   * o.hl：[[segs 或 ov 的下标, 颜色, 锚点, 退场?],…] 一条线（一个大圆）垫上颜色
   * o.v：{ 位置: [数, 锚点, 颜色?, {glow,out…}?] }；同一个位置要先后写两样，值写成数组的数组
   * o.ask：[位置, id, 锚点, 揭晓锚点?, 答案?] 红虚线圈加问号；o.hot：[[位置, 锚点, 退场?],…] 圆圈涂黄 */
  function circ(p, r, fill, stroke, dash, at, o) {
    var m = r + 8
    return svg(p[0] - m, p[1] - m, 2 * m, 2 * m, '<circle cx="' + m + '" cy="' + m + '" r="' + r + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="5"' + (dash ? ' stroke-dasharray="13 9"' : '') + '/>', at, o)
  }
  function fig(g, at, o) {
    o = o || {}
    var e = [], P = g.P, r = g.r, out = o.out
    ;(o.hl || []).forEach(function (h) {
      if (g.ov) {
        var c = g.ov[h[0]]
        e.push(svg(c[0] - c[2] - 8, c[1] - c[3] - 8, 2 * c[2] + 16, 2 * c[3] + 16, '<ellipse cx="' + (c[2] + 8) + '" cy="' + (c[3] + 8) + '" rx="' + c[2] + '" ry="' + c[3] + '" fill="' + h[1] + '" opacity="0.3"/>', h[2], { out: h[3], anim: 'fade' }))
      } else {
        var a = P[g.segs[h[0]][0]], b = P[g.segs[h[0]][1]], w = r * 2 + 34, m = w / 2 + 4
        var x0 = Math.min(a[0], b[0]) - m, y0 = Math.min(a[1], b[1]) - m
        e.push(svg(x0, y0, Math.abs(a[0] - b[0]) + 2 * m, Math.abs(a[1] - b[1]) + 2 * m, '<line x1="' + (a[0] - x0) + '" y1="' + (a[1] - y0) + '" x2="' + (b[0] - x0) + '" y2="' + (b[1] - y0) + '" stroke="' + h[1] + '" stroke-width="' + w + '" stroke-linecap="round" opacity="0.34"/>', h[2], { out: h[3], anim: 'fade' }))
      }
    })
    ;(g.segs || []).forEach(function (s) { e.push({ t: 'seg', x1: P[s[0]][0], y1: P[s[0]][1], x2: P[s[1]][0], y2: P[s[1]][1], color: INK, sw: 6, at: at, out: out }) })
    ;(g.ov || []).forEach(function (c) { e.push(svg(c[0] - c[2] - 8, c[1] - c[3] - 8, 2 * c[2] + 16, 2 * c[3] + 16, '<ellipse cx="' + (c[2] + 8) + '" cy="' + (c[3] + 8) + '" rx="' + c[2] + '" ry="' + c[3] + '" fill="none" stroke="' + INK + '" stroke-width="6"/>', at, { out: out, anim: 'fade' })) })
    P.forEach(function (p, i) { e.push(circ(p, r, '#fffdf7', INK, false, at, { out: out, anim: 'pop' })) })
    ;(o.hot || []).forEach(function (h) { e.push(circ(P[h[0]], r, '#fbe08a', INK, false, h[1], { out: h[2] || out, anim: 'fade', glow: h[1] })) })
    if (o.ask) {
      var k = o.ask, p = P[k[0]]
      e.push(circ(p, r, '#fff3ef', RED, true, k[2], { id: k[1], out: out, anim: 'fade' }))
      e.push(num(p[0], p[1], '?', RED, k[2], r * 1.15, { out: k[3] || out, overlapOk: true }))
      if (k[3]) e.push(num(p[0], p[1], k[4], RED, k[3], r * 1.1, { overlapOk: true, sfx: 'reveal', glow: add(k[3], 0.3), out: out }))
    }
    Object.keys(o.v || {}).forEach(function (i) {
      var l = o.v[i]; if (!Array.isArray(l[0])) l = [l]
      l.forEach(function (x) {
        var q = x[3] || {}, s = String(x[0])
        q.overlapOk = true; q.out = q.out || out
        e.push(/次/.test(s) ? lbl(P[i][0], P[i][1], s, x[2] || INK, x[1], (q.size = r * 0.72, q)) : num(P[i][0], P[i][1], s, x[2] || INK, x[1], r * 1.1, q))
      })
    })
    return e
  }
  /* 要填的数排一排；used：{ 数: 锚点 } 用掉就变淡；tags：{ 数: [字, 锚点, 颜色] } 卡片下面写字 */
  function chips(ns, cx, y, at, o) {
    o = o || {}
    var g = o.g || 92, sz = o.size || 92, e = []
    ns.forEach(function (n, i) {
      var x = cx + (i - (ns.length - 1) / 2) * g, c = { t: 'dcard', x: x, y: y, s: String(n), size: sz, at: add(at, i * 0.08), overlapOk: true, out: o.out }
      if (o.used && o.used[n] !== undefined) c.dim = o.used[n]
      if (o.glow && o.glow[n]) c.glow = o.glow[n]
      e.push(c)
      if (o.tags && o.tags[n]) e.push(lbl(x, y + sz / 2 + 34, o.tags[n][0], o.tags[n][2] || RED, o.tags[n][1], { size: 42, out: o.tags[n][3] }))
    })
    e.xOf = function (n) { return cx + (ns.indexOf(n) - (ns.length - 1) / 2) * g }
    return e
  }
  /* 下面画配对弧线（小配大） */
  function arcs(x1, x2, y, h, c, at, o) {
    var w = x2 - x1
    return svg(x1, y, w, h, '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M4 4 C' + w * 0.12 + ' ' + h * 1.3 + ' ' + w * 0.88 + ' ' + h * 1.3 + ' ' + (w - 4) + ' 4" fill="none" stroke="' + c + '" stroke-width="6" stroke-linecap="round"/>', at, { draw: true, out: (o || {}).out })
  }
  /* 位置编号同出题器：三角形 0 上、1 右下、2 左下，3 右边中、4 底边中、5 左边中；正方形四角 0～3 顺时针，4～7 上右下左；两圆 0、1 左，2、3 重叠，4、5 右 */
  function tri(cx, y0, w, h, r) {
    return { P: [[cx, y0], [cx + w / 2, y0 + h], [cx - w / 2, y0 + h], [cx + w / 4, y0 + h / 2], [cx, y0 + h], [cx - w / 4, y0 + h / 2]], r: r, segs: [[0, 1], [1, 2], [2, 0]] }
  }
  function sq(x0, y0, a, r) {
    return { P: [[x0, y0], [x0 + a, y0], [x0 + a, y0 + a], [x0, y0 + a], [x0 + a / 2, y0], [x0 + a, y0 + a / 2], [x0 + a / 2, y0 + a], [x0, y0 + a / 2]], r: r, segs: [[0, 1], [1, 2], [2, 3], [3, 0]] }
  }
  function ring(cx, cy, k, r) {
    var dx = 58 * k, dy = 32 * k
    return { P: [[cx - dx, cy - dy], [cx - dx, cy + dy], [cx, cy - dy], [cx, cy + dy], [cx + dx, cy - dy], [cx + dx, cy + dy]], r: r, ov: [[cx - 29 * k, cy, 47 * k, 51 * k], [cx + 29 * k, cy, 47 * k, 51 * k]] }
  }
  var T = tri(425, 270, 550, 500, 60), Q = sq(180, 290, 500, 58), O = ring(425, 540, 4.6, 58), X = 1390
  function trio(y, at, hot) {
    var e = [], H = hot ? function (a) { return { hot: a.map(function (p) { return [p, hot] }) } } : function () { return {} }
    return e.concat(fig(tri(430, y - 115, 270, 240, 34), at, H([0, 1, 2])), fig(sq(835, y - 120, 250, 34), add(at, 0.25), H([0, 1, 2, 3])), fig(ring(1490, y, 2.7, 34), add(at, 0.5), H([2, 3])))
  }

  S.push({
    tag: null,
    beats: [
      B('小朋友，你好！', '小朋友，你好！', UP),
      B('今天学数阵图：封闭型！', '今天，我们来学，数阵图，封闭型！'),
      B('线围成一圈，就叫封闭型。', '线围成一圈，就叫封闭型。')
    ],
    els: [
      { t: 'txt', x: 960, y: 210, s: '奥数 · 方格游戏', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 350, s: '数阵图：封闭型', size: 112, at: [0, 0.2] }
    ].concat(trio(670, [1, 0]))
  })

  S.push({
    tag: '先想一想',
    beats: [
      B('把 1 到 6，填进两个大圆里，', '把一到六，填进两个大圆里，', ASK),
      B('每个大圆上，四个数的和都是 14。', '每个大圆上，四个数的和，都是十四。', ASK),
      B('中间填了 4，问号里填几？', '中间填了四，问号里，填几？', { rate: '-6%', pause: 0.6 }),
      B('看！左边的圆要用它，右边的也要用它！', '看！左边的大圆，要用它，右边的大圆，也要用它！', UP)
    ],
    els: fig(O, [0, 0.2], { hl: [[0, BLUE, [1, 0], [2, 0]], [1, GREEN, [1, 0.5], [2, 0]], [0, BLUE, [3, '左边']], [1, GREEN, [3, '右边']]], v: { 2: [4, [2, '四']] }, ask: [3, 'a1', [2, '问号']] }).concat(chips([1, 2, 3, 4, 5, 6], X, 300, [0, '一到'], { g: 112, size: 104 }), [
      lbl(X, 440, '每个大圆，四个数的和是 14', INK, [1, 0], { size: 56 }), lbl(X, 550, '「?」里填几？', RED, [2, '问号'], { size: 60 }), stamp(X, 720, '两个圆都用它', [3, '也要'], { size: 62 })
    ])
  })

  var MX = [560, 1360], MC = [BLUE, RED]
  var SIT = ['三角形、正方形', '两个大圆叠一起'], MOV = ['① 角上的数算两次', '② 重叠的数算两次']
  function mapEls(at, lit) {
    var e = [node(960, 230, 460, '数阵图：封闭型', INK, at, { size: 50 })], sits = [], movs = [], kw = [[0, '角上'], [1, '重叠']]
    for (var i = 0; i < 2; i++) {
      var a = lit ? at : [i, 0], b = lit ? at : kw[i]
      e.push(line2(960, 273, MX[i], 377, a))
      var sn = node(MX[i], 420, 560, SIT[i], MC[i], a, { size: 50 }); sits.push(sn); e.push(sn)
      e.push(flowArrow(MX[i], 466, 556, b))
      var mn = node(MX[i], 605, 560, MOV[i], MC[i], b, { size: 50 }); movs.push(mn); e.push(mn)
    }
    e.sits = sits; e.movs = movs
    return e
  }
  S.push({
    tag: '今天学什么',
    beats: [
      B('三角形、正方形：角上的数，算两次；', '三角形、正方形，角上的数，算两次；'),
      B('两个大圆叠一起：重叠的数，算两次。', '两个大圆，叠在一起，重叠的数，算两次。', { pause: 0.4 })
    ],
    els: mapEls(0, false)
  })

  /* ---------- 第一招 ---------- */
  S.push({
    tag: '第一招 | 角上的数算两次',
    beats: [
      B('第一招：角上的数，算两次！', '第一招：角上的数，算两次！', UP),
      B('1 到 6 填进三角形，每条边的和都是 10。', '一到六，填进三角形，每条边的和，都是十。', ASK),
      B('三个角上的数，加起来是几？', '三个角上的数，加起来是几？', { rate: '-6%', pause: 0.4 }),
      B('三条边加起来，叫线和：10 + 10 + 10 = 30；', '三条边加起来，叫线和，十加十加十，是三十；'),
      B('六个数加起来，叫数和，是 21。', '六个数加起来，叫数和，是二十一。'),
      B('为什么多了？角上的数，两条边都用它！', '为什么多了？看角上的数，两条边，都用它！', UP),
      B('角算两次，边中间的，只算一次。', '角上，算了两次，边中间的，只算一次。'),
      B('多出来的，就是三个角：30 − 21 = 9！', '多出来的，就是三个角的和，三十减二十一，等于九！', HIT)
    ],
    els: fig(T, 0, {
      hl: [[0, BLUE, [3, '三条'], [4, 0]], [1, GREEN, [3, '三条', 0.35], [4, 0]], [2, ORANGE, [3, '三条', 0.7], [4, 0]], [0, BLUE, [5, '两条'], [6, 0]], [2, ORANGE, [5, '两条', 0.5], [6, 0]]],
      hot: [[0, [2, 0]], [1, [2, 0.15]], [2, [2, 0.3]]],
      v: { 0: ['2 次', [6, '两次'], RED], 1: ['2 次', [6, '两次', 0.1], RED], 2: ['2 次', [6, '两次', 0.2], RED], 3: ['1 次', [6, '一次'], BLUE], 4: ['1 次', [6, '一次', 0.1], BLUE], 5: ['1 次', [6, '一次', 0.2], BLUE] }
    }).concat(chips([1, 2, 3, 4, 5, 6], X, 265, [0, 0.2], { g: 112, size: 104 }), [
      lbl(X, 380, '每条边的和都是 10', INK, [1, '每条'], { size: 54 }), lbl(X, 465, '三个角的和是几？', RED, [2, 0], { size: 56 }),
      lbl(X - 390, 565, '线和', BLUE, [3, '叫'], { size: 52 }), num(X + 60, 565, '10 + 10 + 10 = 30', INK, [3, '十加'], 56),
      lbl(X - 390, 650, '数和', ORANGE, [4, '叫'], { size: 52 }), num(X + 60, 650, '1 + 2 + 3 + 4 + 5 + 6 = 21', INK, [4, 0], 50),
      num(X, 745, '30 − 21 = 9', RED, [7, '三十'], 64), stamp(X, 842, '三个角的和是 9', [7, '等于'], { size: 54 })
    ])
  })
  S.push({
    tag: '第一招 | 算第三个角',
    beats: [
      B('知道两个角，1 和 3，第三个角呢？', '要是知道两个角，一和三，第三个角呢？', ASK),
      B('三个角的和是 9：9 − 1 − 3 = 5！', '三个角的和是九：九减一，减三，等于五！', UP),
      B('角填好了，再填中间：10 − 1 − 3 = 6；', '角填好了，再填中间：十减一，减三，等于六；'),
      B('10 − 3 − 5 = 2，10 − 5 − 1 = 4；', '十减三，减五，等于二；十减五，减一，等于四；'),
      B('1 到 6 都用上了，正好！', '一到六，都用上了，正好！', HIT)
    ],
    els: fig(T, 0, {
      hl: [[0, BLUE, [2, '十减'], [3, 0]], [1, GREEN, [3, 0], [3, '十减五']], [2, ORANGE, [3, '十减五'], [4, 0]]],
      hot: [[0, 0], [1, 0]], ask: [2, 'a5', [0, '第三'], [1, '等于'], '5'],
      v: { 0: [1, [0, '一和']], 1: [3, [0, '三，第']], 3: [6, [2, '等于'], BLUE], 4: [2, [3, '等于'], GREEN], 5: [4, [3, '等于#2'], ORANGE] }
    }).concat(chips([1, 2, 3, 4, 5, 6], X, 265, [0, 0.1], { g: 112, size: 104, used: { 1: [0, '一和'], 3: [0, '三，第'], 5: [1, '等于', 0.4], 6: [2, '等于', 0.4], 2: [3, '等于', 0.4], 4: [3, '等于#2', 0.4] } }), [
      lbl(X, 385, '三个角的和是 9', INK, [1, 0], { size: 54 }), num(X, 475, '9 − 1 − 3 = 5', RED, [1, '九减'], 64),
      num(X, 580, '10 − 1 − 3 = 6', BLUE, [2, '十减'], 58), num(X, 660, '10 − 3 − 5 = 2', GREEN, [3, 0], 58), num(X, 740, '10 − 5 − 1 = 4', ORANGE, [3, '十减五'], 58), stamp(X, 842, '都填好了', [4, '正好'], { size: 54 })
    ])
  })
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('你来试：2 到 7，每条边的和都是 13，', '你来试：填二到七，每条边的和，都是十三，', ASK),
      B('两个角是 2 和 6，问号里填几？', '两个角，是二和六，问号里，填几？', Q5),
      B('线和 13 + 13 + 13 = 39，数和是 27；', '线和，三个十三，三十九，数和，是二十七；'),
      B('39 − 27 = 12，是三个角的和；', '三十九减二十七，等于十二，是三个角的和；'),
      B('12 − 2 − 6 = 4，填 4，对了！', '十二减二，减六，等于四，填四，对了！', HIT)
    ],
    els: fig(T, 0, { hot: [[0, [3, '三个']], [1, [3, '三个']]], ask: [2, 'a6', [1, '问号'], [4, '等于'], '4'], v: { 0: [2, [1, '二和']], 1: [6, [1, '六']], 3: [5, [4, '对了'], BLUE], 4: [3, [4, '对了', 0.2], GREEN], 5: [7, [4, '对了', 0.4], ORANGE] } })
      .concat(chips([2, 3, 4, 5, 6, 7], X, 265, [0, 0.2], { g: 112, size: 104 }), [
        lbl(X, 380, '每条边的和都是 13', INK, [0, '每条'], { size: 54 }), lbl(X, 465, '「?」里填几？', RED, [1, '问号'], { size: 56 }), think([1, '填几', 0.7], 'a6'),
        lbl(X - 390, 560, '线和', BLUE, [2, 0], { size: 52 }), num(X + 60, 560, '13 + 13 + 13 = 39', INK, [2, 0.2], 56),
        lbl(X - 390, 635, '数和', ORANGE, [2, '和，是二'], { size: 52 }), num(X + 60, 635, '27', INK, [2, '二十七'], 56),
        num(X - 230, 735, '39 − 27 = 12', RED, [3, 0], 54), num(X + 240, 735, '12 − 2 − 6 = 4', RED, [4, 0], 54), stamp(X, 842, '填 4', [4, '对了'], { size: 58 })
      ])
  })
  S.push({
    tag: '第一招 | 正方形也一样',
    beats: [
      B('正方形有四个角，也一样算！', '正方形，有四个角，也一样算！', UP),
      B('1 到 8，每条边的和都是 12，', '一到八，每条边的和，都是十二，', ASK),
      B('四个角上的数，加起来是几？', '四个角上的数，加起来是几？', { rate: '-6%', pause: 0.5 }),
      B('四条边：12 + 12 + 12 + 12 = 48；', '四条边加起来，四个十二，四十八；'),
      B('数和是 36，48 − 36 = 12！', '数和，是三十六，四十八减三十六，等于十二！', HIT)
    ],
    els: fig(Q, 0, {
      hl: [[0, BLUE, [3, 0], [4, 0]], [1, GREEN, [3, 0.35], [4, 0]], [2, ORANGE, [3, 0.7], [4, 0]], [3, RED, [3, 1.05], [4, 0]]],
      hot: [0, 1, 2, 3].map(function (p) { return [p, [0, '四个', p * 0.15]] }),
      v: { 0: [1, [4, '等于', 0.5], RED], 1: [3, [4, '等于', 0.6], RED], 2: [2, [4, '等于', 0.7], RED], 3: [6, [4, '等于', 0.8], RED], 4: [8, [4, '等于', 1], BLUE], 5: [7, [4, '等于', 1.05], BLUE], 6: [4, [4, '等于', 1.1], BLUE], 7: [5, [4, '等于', 1.15], BLUE] }
    }).concat(chips([1, 2, 3, 4, 5, 6, 7, 8], X, 265, [1, 0], { g: 104, size: 98 }), [
      lbl(X, 380, '每条边的和都是 12', INK, [1, '每条'], { size: 54 }), lbl(X, 465, '四个角的和是几？', RED, [2, 0], { size: 56 }),
      lbl(X - 390, 565, '线和', BLUE, [3, 0], { size: 52 }), num(X + 60, 565, '12 + 12 + 12 + 12 = 48', INK, [3, '四个'], 54),
      lbl(X - 390, 650, '数和', ORANGE, [4, 0], { size: 52 }), num(X + 60, 650, '36', INK, [4, '三十六'], 54),
      num(X, 745, '48 − 36 = 12', RED, [4, '四十八'], 64), stamp(X, 842, '四个角的和是 12', [4, '等于'], { size: 54 })
    ])
  })

  /* ---------- 第二招 ---------- */
  S.push({
    tag: '第二招 | 两圈重叠',
    beats: [
      B('第二招：重叠的数，算两次！', '第二招：重叠的数，算两次！', UP),
      B('回到开头那道题：两个圆，14 + 14 = 28；', '回到开头那道题：两个大圆，十四加十四，二十八；'),
      B('数和是 21，28 − 21 = 7。', '数和是二十一，二十八减二十一，等于七。'),
      B('问号里填 7？不对，这里没有 7！', '问号里，填七？不对！这里，没有七！', { pitch: '+10Hz', pause: 0.3 }),
      B('重叠的有两个数，7 是它们俩的和！', '重叠的，有两个数，七，是它们俩的和！'),
      B('7 − 4 = 3，问号里填 3！', '七减四，等于三，问号里，填三！', HIT)
    ],
    els: fig(O, 0, {
      hl: [[0, BLUE, [1, '两个'], [2, 0]], [1, GREEN, [1, '两个', 0.5], [2, 0]], [0, BLUE, [4, 0]], [1, GREEN, [4, 0]]],
      hot: [[2, [4, '两个']]], v: { 2: [4, [0, 0.2]] }, ask: [3, 'a9', [0, 0.2], [5, '等于'], '3']
    }).concat(chips([1, 2, 3, 4, 5, 6], X, 265, [0, 0.2], { g: 112, size: 104 }), [
      lbl(X, 380, '每个大圆的和都是 14', INK, [1, 0], { size: 54 }),
      lbl(X - 390, 475, '线和', BLUE, [1, '两个'], { size: 52 }), num(X + 60, 475, '14 + 14 = 28', INK, [1, '十四'], 56),
      lbl(X - 390, 560, '数和', ORANGE, [2, 0], { size: 52 }), num(X + 60, 560, '21', INK, [2, '二十一'], 56),
      num(X - 60, 650, '28 − 21 = 7', RED, [2, '二十八'], 62), cross(X + 235, 650, [3, '不对'], { out: [4, 0] }),
      lbl(X, 735, '7 是重叠的两个数的和', INK, [4, 0], { size: 52 }), num(X - 200, 840, '7 − 4 = 3', RED, [5, 0], 62), stamp(X + 190, 840, '填 3', [5, '填三'], { size: 58 })
    ])
  })
  S.push({
    tag: '第二招 | 再填两边',
    beats: [
      B('再填两边：14 − 7 = 7，还要凑 7；', '再填两边：十四减七，等于七，每边，还要凑七；'),
      B('一边 1 + 6，一边 2 + 5，正好！', '一边，一加六，一边，二加五，正好！', HIT)
    ],
    els: fig(O, 0, { hl: [[0, BLUE, [0, 0]], [1, GREEN, [0, 0.3]]], hot: [[2, 0], [3, 0]], v: { 2: [4, 0], 3: [3, 0], 0: [1, [1, '一加'], BLUE], 1: [6, [1, '一加', 0.3], BLUE], 4: [2, [1, '二加'], GREEN], 5: [5, [1, '二加', 0.3], GREEN] } })
      .concat(chips([1, 2, 3, 4, 5, 6], X, 265, 0, { g: 112, size: 104, used: { 3: 0, 4: 0, 1: [1, '一加'], 6: [1, '一加', 0.3], 2: [1, '二加'], 5: [1, '二加', 0.3] } }), [
        num(X, 410, '14 − 7 = 7', INK, [0, '十四'], 66), lbl(X, 510, '每边两个数，凑 7', RED, [0, '每边'], { size: 56 }),
        num(X - 210, 620, '1 + 6 = 7', BLUE, [1, '一加'], 62), num(X + 210, 620, '2 + 5 = 7', GREEN, [1, '二加'], 62), stamp(X, 770, '都填好了', [1, '正好'], { size: 60 })
      ])
  })
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('你来试：每个大圆的和都是 22，', '你来试：每个大圆的和，都是二十二，', ASK),
      B('中间填了 3，问号里填几？', '中间填了三，问号里，填几？', Q5),
      B('22 + 22 = 44，数和是 33；', '二十二加二十二，四十四，数和，是三十三；'),
      B('44 − 33 = 11，是重叠两个数的和；', '四十四减三十三，等于十一，是重叠的，两个数的和；'),
      B('11 − 3 = 8，填 8，对了！', '十一减三，等于八，填八，对了！', HIT)
    ],
    els: fig(O, 0, { hot: [[2, [3, '重叠']]], v: { 2: [3, [1, '三']], 0: [2, [4, '对了'], BLUE], 1: [9, [4, '对了'], BLUE], 4: [5, [4, '对了', 0.2], GREEN], 5: [6, [4, '对了', 0.2], GREEN] }, ask: [3, 'a12', [1, '问号'], [4, '等于'], '8'] })
      .concat(chips([2, 3, 5, 6, 8, 9], X, 265, [0, 0.2], { g: 112, size: 104 }), [
        lbl(X, 380, '每个大圆的和都是 22', INK, [0, '每个'], { size: 54 }), lbl(X, 465, '「?」里填几？', RED, [1, '问号'], { size: 56 }), think([1, '填几', 0.7], 'a12'),
        lbl(X - 390, 560, '线和', BLUE, [2, 0], { size: 52 }), num(X + 60, 560, '22 + 22 = 44', INK, [2, 0.2], 56),
        lbl(X - 390, 635, '数和', ORANGE, [2, '和，是三'], { size: 52 }), num(X + 60, 635, '33', INK, [2, '三十三'], 56),
        num(X - 220, 735, '44 − 33 = 11', RED, [3, 0], 56), num(X + 230, 735, '11 − 3 = 8', RED, [4, 0], 56), stamp(X, 842, '填 8', [4, '对了'], { size: 58 })
      ])
  })

  /* ---------- 挑战 ---------- */
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('2 到 9 填进正方形，每条边的和是 16，', '二到九，填进正方形，每条边的和，都是十六，', ASK),
      B('三个角填好了，第四个角填几？', '三个角，填好了，第四个角，填几？', ASK),
      B('这次用哪一招？', '这次，用哪一招？', Q5),
      B('第一招：角上的数，算两次！', '第一招：角上的数，算两次！', UP),
      B('线和是 64，数和是 44，', '线和，四个十六，六十四，数和，是四十四，'),
      B('64 − 44 = 20，是四个角的和；', '六十四减四十四，等于二十，是四个角的和；'),
      B('20 − 2 − 5 − 6 = 7，填 7，对了！', '二十减二，减五，减六，等于七，填七，对了！', HIT)
    ],
    els: fig(Q, 0, {
      hot: [[0, [3, '角上']], [1, [3, '角上', 0.15]], [3, [3, '角上', 0.3]]],
      v: { 0: [2, [1, 0]], 1: [5, [1, 0.15]], 3: [6, [1, 0.3]], 4: [9, [6, '对了'], BLUE], 5: [4, [6, '对了', 0.1], BLUE], 6: [3, [6, '对了', 0.2], BLUE], 7: [8, [6, '对了', 0.3], BLUE] },
      ask: [2, 'a14', [1, '第四'], [6, '等于'], '7']
    }).concat(chips([2, 3, 4, 5, 6, 7, 8, 9], X, 260, [0, 0.1], { g: 104, size: 98 }), [
      lbl(X, 370, '每条边的和都是 16', INK, [0, '每条'], { size: 54 }), lbl(X, 455, '第四个角填几？', RED, [1, '第四'], { size: 56 }), think([2, '哪一招', 0.7], 'a14'),
      lbl(X - 390, 550, '线和', BLUE, [4, 0], { size: 50 }), num(X + 60, 550, '16 + 16 + 16 + 16 = 64', INK, [4, '四个'], 52),
      lbl(X - 390, 625, '数和', ORANGE, [4, '和，是四'], { size: 50 }), num(X + 60, 625, '44', INK, [4, '四十四'], 52),
      num(X - 270, 725, '64 − 44 = 20', RED, [5, 0], 52), num(X + 225, 725, '20 − 2 − 5 − 6 = 7', RED, [6, 0], 52), stamp(X, 840, '填 7', [6, '对了'], { size: 60 })
    ])
  })

  S.push({
    tag: '记住口诀',
    beats: [
      B('封闭数阵角上看，一个数字两边算；', '口诀：封闭数阵，角上看，一个数字，两边算；', { rate: '-15%' }),
      B('线和减去数和来，多的就是重叠数。', '线和，减去数和来，多的，就是重叠数。', { rate: '-15%', pause: 0.6 })
    ],
    els: [
      { t: 'paper', x: 960, y: 480, w: 1500, h: 460, at: 0 },
      { t: 'chant', x: 960, y: 400, s: '封闭数阵角上看，一个数字两边算；', color: BLUE, size: 68, at: [0, '封闭'] },
      { t: 'chant', x: 960, y: 570, s: '线和减去数和来，多的就是重叠数。', color: RED, size: 68, at: 1 }
    ]
  })
  S.push({
    tag: '今天学会了',
    beats: [
      B('两招都学会了！', '两招都学会了！', UP),
      B('想一想：1 到 6 填进三角形，', '想一想：一到六，填进三角形，', ASK),
      B('这回，每条边的和都是 9。', '这回，每条边的和，都是九。', ASK),
      B('三个角上，应该填哪三个数？', '三个角上，应该填，哪三个数？', { rate: '-6%', pause: 1 }),
      B('快去练习纸上试试吧！', '快去练习纸上，试试吧！')
    ],
    els: mapEls(0, true).map(function (e) { e.out = [1, 0]; return e }).concat(
      MX.map(function (x) { var c = check(x + 250, 680, 0, { sfx: false }); c.out = [1, 0]; return c }),
      fig(T, [1, 0], { hot: [[0, [3, 0]], [1, [3, 0.15]], [2, [3, 0.3]]] }), chips([1, 2, 3, 4, 5, 6], X, 290, [1, '一到'], { g: 112, size: 104 }), [
        lbl(X, 440, '每条边的和都是 9', INK, [2, '每条'], { size: 58 }), lbl(X, 560, '三个角填哪三个数？', RED, [3, 0], { size: 62 }),
        { t: 'tape', x: X, y: 780, s: '快去练习纸上试试吧！', size: 56, at: [4, 0] }
      ])
  })
  function mapScene(n) {
    var e = mapEls(0, true)
    e.movs.forEach(function (m, k) { if (k === n - 1) m.glow = [0, '学会', 0.3]; if (k >= n) { m.dim = 0; e.sits[k].dim = 0 } })
    for (var k = 0; k < n; k++) e.push(check(MX[k] + 250, 680, k === n - 1 ? [0, '学会', 0.3] : 0, { sfx: k === n - 1 ? undefined : false }))
    var t = [
      ['第一招学会了！可要是两个大圆叠一起呢？', '第一招学会了！可要是，两个大圆，叠在一起呢？'],
      ['第二招也学会了！来个挑战！', '第二招也学会了！来个挑战！']
    ][n - 1]
    return { tag: '数阵图：封闭型 | 学到哪了', beats: [B(t[0], t[1], { pitch: '+5Hz', pause: 0.4 })], els: e }
  }
  S.splice(10, 0, mapScene(2))
  S.splice(7, 0, mapScene(1))

  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 方格游戏 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 265, s: '数阵图：封闭型', size: 120, at: 0 },
      { t: 'txt', x: 960, y: 405, s: '角上的数算两次 · 重叠的数算两次', size: 56, color: RED, font: 'kl', at: 0 }
    ].concat(trio(645, [0, 0], [0, 0])).concat([lbl(960, 865, '线围成一圈，角上填几？', BLUE, 0, { size: 54 })])
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
