/* 一下 22 数阵图：辐射型 · 讲解视频分镜 v1（method，三招；拆题笔记 docs/xes-2ji/22-数阵图辐射型.md）
 * 先想一想：2～6 填十字，和 11，先填哪个 → 中间是突破口（第二招揭晓：中间 2）。
 * 第一招 数多的线先填：1～7 三条线和 12（1、6、剩下 3 和 5）；你来试 2～8 和 13（6）。
 * 第二招 试首、中、尾：2～6 和 11（中间 2）；和变 12（中间 4），中间填 3 配不成对；你来试 1～7 和 14（中间 7）。
 * 第三招 线和减数和：2、3、5、8、9 和 16（32 − 27 = 5）；三条线多算两次 1、2、3、5、7、9、11 和 14（42 − 38 = 4 = 2 + 2）；你来试 1、5、6、7、11 和 18（6）。
 * 挑战：1、4、6、7、9、10、12 三条线和 23（69 − 49 = 20 = 10 + 10）。答案都用题库 _test.solveAll 核过，中间数唯一。
 * 画法：sun() 辐射型坐标，fig() 圆圈、连线、垫色、问号圈，chips() 要填的数（用掉变淡），arcs() 小配大。
 * 读音：「数」全是名词，写「树」；圈 → 悛；只差、还差 → 岔。 */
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
  /* 辐射型：中间 0，第 j 条线两头是 1 + 2j、2 + 2j（方向同出题器 figSVG） */
  function sun(k, cx, cy, R, r) {
    var P = [[cx, cy]], segs = []
    for (var j = 0; j < k; j++) {
      var a = Math.PI * j / k + (k === 2 ? 0 : Math.PI / 2 / k)
      P.push([Math.round(cx - Math.cos(a) * R), Math.round(cy - Math.sin(a) * R)], [Math.round(cx + Math.cos(a) * R), Math.round(cy + Math.sin(a) * R)])
      segs.push([1 + 2 * j, 2 + 2 * j])
    }
    return { P: P, r: r, segs: segs }
  }
  var G2 = sun(2, 460, 545, 248, 62), G3 = sun(3, 460, 545, 258, 60)
  function trio(y, at, o) {
    var e = []
    ;[[2, 430], [3, 960], [4, 1490]].forEach(function (a, i) { e = e.concat(fig(sun(a[0], a[1], y, 128, a[0] === 4 ? 32 : 36), add(at, i * 0.25), { hot: o ? [[0, o]] : [] })) })
    return e
  }
  var X = 1390

  S.push({
    tag: null,
    beats: [
      B('小朋友，你好！', '小朋友，你好！', UP),
      B('今天学数阵图：辐射型！', '今天，我们来学，数阵图，辐射型！'),
      B('几条线都穿过中间，像太阳一样！', '几条线，都穿过中间的圆圈，像太阳一样！')
    ],
    els: [
      { t: 'txt', x: 960, y: 210, s: '奥数 · 方格游戏', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 350, s: '数阵图：辐射型', size: 112, at: [0, 0.2] }
    ].concat(trio(670, [1, 0], [2, '中间']))
  })

  S.push({
    tag: '先想一想',
    beats: [
      B('把 2、3、4、5、6，填进五个圆圈，', '把二、三、四、五、六，填进五个圆圈，', ASK),
      B('横着、竖着，三个数的和都是 11。', '横着、竖着，三个数的和，都是十一。', ASK),
      B('先填哪个圆圈呢？', '先填哪个圆圈呢？', { rate: '-6%', pause: 0.6 }),
      B('看中间！横着要用它，竖着也要用它！', '看中间！横着要用它，竖着，也要用它！', UP),
      B('中间的数，就是突破口！', '中间的数，就是突破口！', { pitch: '+5Hz', pause: 0.5 })
    ],
    els: fig(G2, [0, 0.2], { hl: [[0, BLUE, [1, '横着'], [2, 0]], [1, GREEN, [1, '竖着'], [2, 0]], [0, BLUE, [3, '横着']], [1, GREEN, [3, '竖着']]], hot: [[0, [3, '中间']]] }).concat(chips([2, 3, 4, 5, 6], X, 300, [0, '二'], { g: 120, size: 110 }), [
      lbl(X, 450, '横着、竖着，和都是 11', INK, [1, 0], { size: 58 }), lbl(X, 560, '先填哪个？', RED, [2, 0], { size: 58 }), stamp(X, 720, '中间是突破口', [4, '突破'], { size: 64 })
    ])
  })

  var MX = [370, 960, 1550], MC = [BLUE, RED, GREEN]
  var SIT = ['已经填了几个数', '没填，数是连续的', '没填，数不连续'], MOV = ['① 数多的线先填', '② 试首、中、尾', '③ 线和减数和']
  function mapEls(at, lit) {
    var e = [node(960, 230, 460, '数阵图：辐射型', INK, at, { size: 50 })], sits = [], movs = [], kw = [[0, '多的'], [1, '试首'], [2, '线和']]
    for (var i = 0; i < 3; i++) {
      var a = lit ? at : [i, 0], b = lit ? at : kw[i]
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
      B('已经填了几个数：数多的线先填；', '已经填了几个数，就让，数多的线先填；'),
      B('一个没填，数是连续的：试首、中、尾；', '一个都没填，数是连续的，就试首、中、尾；'),
      B('数不连续：线和减数和。', '数不连续，就用，线和，减数和。', { pause: 0.4 })
    ],
    els: mapEls(0, false)
  })

  /* ---------- 第一招 ---------- */
  S.push({
    tag: '第一招 | 数多的线先填',
    beats: [
      B('第一招：数多的线先填！', '第一招：数多的线，先填！', UP),
      B('填 1 到 7，每条线的和都是 12。', '填一到七，每条线的和，都是十二。', ASK),
      B('看这条线，有 7 和 4，只差一个！', '看这条线，有七和四，只差一个！'),
      B('12 − 7 − 4 = 1，填 1！', '十二减七，减四，等于一，填一！'),
      B('这条也只差一个：12 − 2 − 4 = 6；', '这条也只差一个：十二减二，减四，等于六；'),
      B('最后一条，剩下 3 和 5，', '最后一条，剩下三和五，'),
      B('3 + 4 + 5 = 12，正好！', '三加四加五，等于十二，正好！', HIT)
    ],
    els: fig(G3, 0, {
      hl: [[0, BLUE, [2, '这条'], [4, 0]], [1, GREEN, [4, '这条'], [5, 0]], [2, ORANGE, [5, '最后']]],
      v: { 0: [4, [0, 0.3]], 1: [7, [0, 0.3]], 3: [2, [0, 0.3]], 2: [1, [3, '等于'], RED], 4: [6, [4, '等于'], RED], 5: [3, [5, '三'], RED], 6: [5, [5, '五'], RED] }
    }).concat(chips([1, 2, 3, 4, 5, 6, 7], X, 270, [0, 0.2], { g: 104, size: 98, used: { 7: [1, 0], 4: [1, 0], 2: [1, 0], 1: [3, '填一'], 6: [4, '等于', 0.4], 3: [6, 0], 5: [6, 0] } }), [
      lbl(X, 385, '每条线的和都是 12', INK, [1, '每条'], { size: 54 }),
      num(X, 495, '12 − 7 − 4 = 1', BLUE, [3, 0], 64), num(X, 595, '12 − 2 − 4 = 6', GREEN, [4, '十二'], 64), num(X, 695, '3 + 4 + 5 = 12', ORANGE, [6, 0], 64), stamp(X, 825, '都填好了', [6, '正好'])
    ])
  })
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('你来试：2 到 8，每条线的和都是 13，', '你来试：填二到八，每条线的和，都是十三，', ASK),
      B('问号里填几？', '问号里，填几？', Q5),
      B('问号这条线，有 5 和 2，只差一个；', '问号这条线，有五和二，只差一个；'),
      B('13 − 5 − 2 = 6，填 6，对了！', '十三减五，减二，等于六，填六，对了！', HIT)
    ],
    els: fig(G3, 0, { hl: [[0, BLUE, [2, 0]]], ask: [2, 'a4', [1, 0], [3, '等于'], '6'], v: { 0: [2, [0, 0.3]], 1: [5, [0, 0.3]], 4: [8, [0, 0.3]] } }).concat(chips([2, 3, 4, 5, 6, 7, 8], X, 270, [0, 0.2], { g: 104, size: 98, used: { 2: [0, 1], 5: [0, 1], 8: [0, 1], 6: [3, '填六'] } }), [
      lbl(X, 390, '每条线的和都是 13', INK, [0, '每条'], { size: 54 }), lbl(X, 485, '「?」里填几？', RED, [1, 0], { size: 58 }), think([1, '填几', 0.7], 'a4'),
      num(X, 610, '13 − 5 − 2 = 6', INK, [3, 0], 68), stamp(X, 770, '填 6', [3, '对了'], { size: 68 })
    ])
  })

  /* ---------- 第二招 ---------- */
  var C5 = { g: 124, size: 108 }
  function row5(at, o) { o = o || {}; o.g = C5.g; o.size = C5.size; return chips([2, 3, 4, 5, 6], X, 265, at, o) }
  var R5 = row5(0), x5 = R5.xOf
  S.push({
    tag: '第二招 | 试首、中、尾',
    beats: [
      B('开头那道题，一个数都没填！', '开头那道题，一个数都没填！'),
      B('第二招：连续的数，试首、中、尾！', '第二招：连续的数，试首、中、尾！', UP),
      B('中间先试第一个数，2；', '中间，先试第一个数，二；'),
      B('剩下的小配大：3 + 6 = 9，4 + 5 = 9；', '剩下的，小配大：三加六是九，四加五，也是九；'),
      B('9 + 2 = 11，正好！中间填 2！', '九加二，等于十一，正好！中间填二！', HIT)
    ],
    els: fig(G2, 0, { hot: [[0, [2, 0]]], v: { 0: [2, [2, '二'], RED], 1: [3, [3, '三加'], BLUE], 2: [6, [3, '三加', 0.3], BLUE], 3: [4, [3, '四加'], GREEN], 4: [5, [3, '四加', 0.3], GREEN] } })
      .concat(row5(0, { tags: { 2: ['首', [1, '首'], RED, [3, 0]], 4: ['中', [1, '中、'], RED, [3, 0]], 6: ['尾', [1, '尾'], RED, [3, 0]] }, used: { 2: [2, '二'] } }), [
        arcs(x5(3), x5(6), 328, 100, BLUE, [3, '三加']), arcs(x5(4), x5(5), 328, 48, GREEN, [3, '四加']),
        num(X - 210, 490, '3 + 6 = 9', BLUE, [3, '三加'], 62), num(X + 210, 490, '4 + 5 = 9', GREEN, [3, '四加'], 62),
        num(X, 605, '9 + 2 = 11', INK, [4, 0], 68), stamp(X, 755, '中间填 2', [4, '中间'], { size: 66 })
      ])
  })
  S.push({
    tag: '第二招 | 和变了怎么办',
    beats: [
      B('要是每条线的和，变成 12 呢？', '要是每条线的和，变成十二呢？', ASK),
      B('中间填 2，和是 11，小了；', '中间填二，和是十一，小了；'),
      B('试正中间的 4：2 + 6 = 8，3 + 5 = 8，', '试正中间的四：二加六是八，三加五，也是八，'),
      B('8 + 4 = 12，正好！', '八加四，等于十二，正好！', HIT),
      B('填 3 行吗？2 + 6 = 8，4 + 5 = 9，', '那填三，可以吗？二加六是八，四加五是九，'),
      B('不一样！所以只试首、中、尾。', '不一样！所以，只试首、中、尾。', { pitch: '+5Hz', pause: 0.6 })
    ],
    els: fig(G2, 0, { hot: [[0, 0]], v: {
      0: [[2, [1, '填二'], INK, { out: [2, 0] }], [4, [2, '四'], RED, { out: [4, 0] }], [3, [4, '填三'], GREY]],
      1: [[2, [2, '二加'], BLUE, { out: [4, 0] }], [2, [4, '二加'], BLUE]], 2: [[6, [2, '二加', 0.3], BLUE, { out: [4, 0] }], [6, [4, '二加', 0.3], BLUE]],
      3: [[3, [2, '三加'], GREEN, { out: [4, 0] }], [4, [4, '四加'], GREEN]], 4: [[5, [2, '三加', 0.3], GREEN, { out: [4, 0] }], [5, [4, '四加', 0.3], GREEN]] } })
      .concat(row5(0, { tags: { 2: ['首', [5, '首'], RED], 4: ['中', [5, '中、'], RED], 6: ['尾', [5, '尾'], RED] } }), [
        lbl(X, 420, '每条线的和都是 12', RED, [0, '变成'], { size: 54 }),
        num(X - 60, 510, '中间 2 → 11', GREY, [1, '十一'], 54, { font: 'num' }), lbl(X + 250, 510, '小了', GREY, [1, '小了'], { size: 50 }),
        num(X - 210, 605, '2 + 6 = 8', BLUE, [2, '二加'], 56), num(X + 210, 605, '3 + 5 = 8', GREEN, [2, '三加'], 56),
        num(X - 130, 700, '8 + 4 = 12', INK, [3, 0], 62), stamp(X + 240, 700, '中间填 4', [3, '正好'], { size: 50 }),
        num(X - 210, 815, '2 + 6 = 8', BLUE, [4, '二加'], 56), num(X + 210, 815, '4 + 5 = 9', GREEN, [4, '四加'], 56), cross(X, 815, [5, 0])
      ])
  })
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('你来试：1 到 7，每条线的和都是 14，', '你来试：填一到七，每条线的和，都是十四，', ASK),
      B('中间填几？', '中间，填几？', Q5),
      B('试 1，和是 10；试 4，和是 12，都小了；', '试一，和是十；试四，和是十二，都小了；'),
      B('试 7：1 + 6、2 + 5、3 + 4，都是 7；', '试七：一加六，二加五，三加四，都是七；'),
      B('7 + 7 = 14，中间填 7，对了！', '七加七，等于十四，中间填七，对了！', HIT)
    ],
    els: fig(G3, 0, { ask: [0, 'a8', [1, 0], [4, '等于'], '7'], v: { 1: [1, [3, '一加'], BLUE], 2: [6, [3, '一加', 0.2], BLUE], 3: [2, [3, '二加'], GREEN], 4: [5, [3, '二加', 0.2], GREEN], 5: [3, [3, '三加'], ORANGE], 6: [4, [3, '三加', 0.2], ORANGE] } })
      .concat(chips([1, 2, 3, 4, 5, 6, 7], X, 260, [0, 0.2], { g: 104, size: 98 }), [
        lbl(X, 370, '每条线的和都是 14', INK, [0, '每条'], { size: 54 }), lbl(X, 455, '中间填几？', RED, [1, 0], { size: 56 }), think([1, '填几', 0.7], 'a8'),
        num(X - 170, 555, '1 + 9 = 10', GREY, [2, '和是'], 54), lbl(X + 190, 555, '小了', GREY, [2, '都小'], { size: 48 }),
        num(X - 170, 635, '4 + 8 = 12', GREY, [2, '和是#2'], 54), lbl(X + 190, 635, '小了', GREY, [2, '都小'], { size: 48 }),
        num(X - 170, 725, '7 + 7 = 14', INK, [4, 0], 62), check(X + 190, 725, [4, '等于'], { sfx: false }), stamp(X, 840, '中间填 7', [4, '对了'])
      ])
  })

  /* ---------- 第三招 ---------- */
  S.push({
    tag: '第三招 | 线和减数和',
    beats: [
      B('2、3、5、8、9，每条线的和是 16。', '二、三、五、八、九，不连续了，每条线的和，是十六。', ASK),
      B('第三招：线和减数和！', '第三招：线和，减数和！', UP),
      B('五个数加起来，叫数和，是 27；', '五个数加起来，叫数和，是二十七；'),
      B('两条线加起来，叫线和，16 + 16 = 32。', '两条线加起来，叫线和，十六加十六，三十二。'),
      B('咦，怎么多了 5？', '咦，怎么多了五？', { pitch: '+10Hz', pause: 0.5 }),
      B('中间的数，横着算一次，竖着又算一次！', '中间的数，横着算了一次，竖着，又算了一次！'),
      B('多出来的 5，就是中间的数！', '多出来的五，就是中间的数！', HIT),
      B('2 + 5 + 9 = 16，3 + 5 + 8 = 16，对！', '二加五加九，是十六，三加五加八，也是十六！', { pause: 0.4 })
    ],
    els: fig(G2, 0, {
      hl: [[0, BLUE, [3, '两条'], [4, 0]], [1, GREEN, [3, '两条', 0.4], [4, 0]], [0, BLUE, [5, '横着'], [6, 0]], [1, GREEN, [5, '竖着'], [6, 0]]],
      hot: [[0, [5, 0]]],
      v: { 0: [['1 次', [5, '横着'], BLUE, { out: [5, '竖着'] }], ['2 次', [5, '竖着', 0.3], RED, { out: [6, '就是'] }], [5, [6, '就是'], RED, { sfx: 'reveal', glow: [6, '就是', 0.4] }]],
        1: [['1 次', [5, '横着'], BLUE, { out: [7, 0] }], [2, [7, 0], BLUE]], 2: [['1 次', [5, '横着'], BLUE, { out: [7, 0] }], [9, [7, 0.2], BLUE]],
        3: [['1 次', [5, '竖着'], GREEN, { out: [7, 0] }], [3, [7, '三加'], GREEN]], 4: [['1 次', [5, '竖着'], GREEN, { out: [7, 0] }], [8, [7, '三加', 0.2], GREEN]] }
    }).concat(chips([2, 3, 5, 8, 9], X, 265, [0, 0], { g: 124, size: 108 }), [
      lbl(X, 375, '不连续，每条线的和是 16', INK, [0, '不连'], { size: 52 }),
      lbl(X - 390, 480, '数和', ORANGE, [2, '叫'], { size: 52 }), num(X + 60, 480, '2 + 3 + 5 + 8 + 9 = 27', INK, [2, 0], 56),
      lbl(X - 390, 575, '线和', BLUE, [3, '叫'], { size: 52 }), num(X + 60, 575, '16 + 16 = 32', INK, [3, '十六'], 56),
      num(X, 685, '32 − 27 = 5', RED, [4, 0], 68), stamp(X, 825, '中间填 5', [6, '就是'], { size: 64 })
    ])
  })
  S.push({
    tag: '第三招 | 三条线',
    beats: [
      B('三条线呢？每条线的和是 14。', '三条线呢？每条线的和，是十四。', ASK),
      B('线和 14 + 14 + 14 = 42，数和是 38；', '线和，三个十四，是四十二，数和，是三十八；'),
      B('42 − 38 = 4，中间填 4？', '四十二减三十八，等于四，中间填四？', { pause: 0.4 }),
      B('不对！这些数里，没有 4！', '不对！这些数里，没有四！', UP),
      B('三条线都用中间，算三次，多算了两次！', '三条线都用中间的数，算了三次，多算了两次！'),
      B('4 是两个中间数：2 + 2 = 4，填 2！', '四，是两个中间数：二加二等于四，中间填二！', HIT)
    ],
    els: fig(G3, 0, {
      hl: [[0, BLUE, [4, '三条'], [5, 0]], [1, GREEN, [4, '三条', 0.35], [5, 0]], [2, ORANGE, [4, '三条', 0.7], [5, 0]]],
      hot: [[0, [4, 0]]],
      v: { 0: [['3 次', [4, '三次'], RED, { out: [5, '中间填'] }], [2, [5, '中间填'], RED, { sfx: 'reveal', glow: [5, '中间填', 0.4] }]], 1: [1, [5, '中间填', 0.5], BLUE], 2: [11, [5, '中间填', 0.5], BLUE], 3: [3, [5, '中间填', 0.7], GREEN], 4: [9, [5, '中间填', 0.7], GREEN], 5: [5, [5, '中间填', 0.9], ORANGE], 6: [7, [5, '中间填', 0.9], ORANGE] }
    }).concat(chips([1, 2, 3, 5, 7, 9, 11], X, 265, [0, 0.1], { g: 108, size: 100, glow: { 2: [5, '中间填'] } }), [
      lbl(X, 358, '每条线的和是 14', INK, [0, '每条'], { size: 50 }),
      lbl(X - 390, 440, '线和', BLUE, [1, 0], { size: 50 }), num(X + 60, 440, '14 + 14 + 14 = 42', INK, [1, 0.2], 54),
      lbl(X - 390, 515, '数和', ORANGE, [1, '和，是三'], { size: 50 }), num(X + 60, 515, '38', INK, [1, '三十八'], 54),
      num(X - 60, 600, '42 − 38 = 4', RED, [2, 0], 60), cross(X + 235, 600, [3, 0], { out: [4, 0] }),
      lbl(X, 685, '算了 3 次，多算了 2 次', INK, [4, '多算'], { size: 52 }), num(X, 763, '2 + 2 = 4', INK, [5, '二加'], 60), stamp(X, 848, '中间填 2', [5, '中间填'], { size: 54 })
    ])
  })
  S.push({
    tag: '第三招 | 你来试',
    beats: [
      B('你来试：每条线的和都是 18，', '你来试：一、五、六、七、十一，每条线的和，都是十八，', ASK),
      B('中间填几？', '中间，填几？', Q5),
      B('线和 18 + 18 = 36，数和是 30；', '线和，十八加十八，三十六，数和，是三十；'),
      B('36 − 30 = 6，两条线，多算一次；', '三十六减三十，等于六，两条线，只多算一次；'),
      B('中间填 6，对了！', '中间填六，对了！', HIT)
    ],
    els: fig(G2, 0, { ask: [0, 'a13', [1, 0], [4, '填六'], '6'], v: { 1: [1, [4, '对了'], BLUE], 2: [11, [4, '对了'], BLUE], 3: [5, [4, '对了', 0.2], GREEN], 4: [7, [4, '对了', 0.2], GREEN] } })
      .concat(chips([1, 5, 6, 7, 11], X, 265, [0, 0.2], { g: 124, size: 108 }), [
        lbl(X, 385, '每条线的和都是 18', INK, [0, '每条'], { size: 54 }), lbl(X, 475, '中间填几？', RED, [1, 0], { size: 58 }), think([1, '填几', 0.7], 'a13'),
        lbl(X - 340, 575, '线和', BLUE, [2, 0], { size: 52 }), num(X + 60, 575, '18 + 18 = 36', INK, [2, '十八'], 58),
        lbl(X - 340, 660, '数和', ORANGE, [2, '和，是三'], { size: 52 }), num(X + 60, 660, '30', INK, [2, '三十#2'], 58),
        num(X, 750, '36 − 30 = 6', RED, [3, 0], 64), stamp(X, 842, '中间填 6', [4, '填六'], { size: 54 })
      ])
  })

  /* ---------- 挑战 ---------- */
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('三条线，每条线的和都是 23，', '三条线，每条线的和，都是二十三，', ASK),
      B('中间填几？这次用哪一招？', '中间填几？这次，用哪一招？', Q5),
      B('数不连续，用第三招：线和减数和！', '数不连续，用第三招：线和，减数和！', UP),
      B('线和是 69，数和是 49，69 − 49 = 20；', '线和，六十九，数和，四十九，减一减，是二十；'),
      B('三条线，多算两次：10 + 10 = 20，', '三条线，多算了两次：十加十，等于二十，'),
      B('中间填 10，对了！', '中间填十，对了！', HIT)
    ],
    els: fig(G3, 0, { ask: [0, 'a15', [1, 0], [5, '填十'], '10'], v: { 1: [1, [5, '对了'], BLUE], 2: [12, [5, '对了'], BLUE], 3: [4, [5, '对了', 0.2], GREEN], 4: [9, [5, '对了', 0.2], GREEN], 5: [6, [5, '对了', 0.4], ORANGE], 6: [7, [5, '对了', 0.4], ORANGE] } })
      .concat(chips([1, 4, 6, 7, 9, 10, 12], X, 260, [0, 0.1], { g: 108, size: 100, glow: { 10: [5, '填十'] } }), [
        lbl(X, 370, '每条线的和都是 23', INK, [0, '每条'], { size: 54 }), lbl(X, 455, '中间填几？', RED, [1, 0], { size: 56 }), think([1, '哪一招', 0.7], 'a15'),
        lbl(X - 390, 550, '线和', BLUE, [3, 0], { size: 50 }), num(X + 60, 550, '23 + 23 + 23 = 69', INK, [3, 0.1], 54),
        lbl(X - 390, 625, '数和', ORANGE, [3, '和，四'], { size: 50 }), num(X + 60, 625, '49', INK, [3, '四十九'], 54),
        num(X - 230, 725, '69 − 49 = 20', RED, [3, '减一'], 56), num(X + 230, 725, '10 + 10 = 20', INK, [4, '十加'], 56), stamp(X, 840, '中间填 ' + N(10), [5, '填十'], { size: 58 })
      ])
  })

  S.push({
    tag: '记住口诀',
    beats: [
      B('辐射数阵看中间，中间每线都要算；', '口诀：辐射数阵，看中间，中间每线，都要算；', { rate: '-15%' }),
      B('数多的线先来填，连续首中尾去试；', '数多的线，先来填，连续，首中尾，去试；', { rate: '-15%' }),
      B('不连续就算一算，线和减去数和来。', '不连续，就算一算，线和，减去数和来。', { rate: '-15%', pause: 0.6 })
    ],
    els: [
      { t: 'paper', x: 960, y: 500, w: 1500, h: 560, at: 0 },
      { t: 'chant', x: 960, y: 350, s: '辐射数阵看中间，中间每线都要算；', color: BLUE, size: 66, at: [0, '辐射'] },
      { t: 'chant', x: 960, y: 500, s: '数多的线先来填，连续首中尾去试；', color: RED, size: 66, at: 1 },
      { t: 'chant', x: 960, y: 650, s: '不连续就算一算，线和减去数和来。', color: GREEN, size: 66, at: 2 }
    ]
  })
  S.push({
    tag: '今天学会了',
    beats: [
      B('三招都学会了！', '三招都学会了！', UP),
      B('想一想：1 到 9，填进九个圆圈，', '想一想：一到九，填进九个圆圈，', ASK),
      B('四条线，每条线的和都相等。', '四条线，每条线的和，都相等。', ASK),
      B('和最小能是几？这时中间填几？', '和，最小能是几？这时，中间填几？', { rate: '-6%', pause: 1 }),
      B('快去练习纸上试试吧！', '快去练习纸上，试试吧！')
    ],
    els: mapEls(0, true).slice(0, 0).concat(
      mapEls(0, true).map(function (e) { e.out = [1, 0]; return e }), MX.map(function (x) { var c = check(x + 225, 680, 0, { sfx: false }); c.out = [1, 0]; return c }),
      fig(sun(4, 460, 545, 270, 56), [1, 0], { hot: [[0, [3, '中间']]] }), chips([1, 2, 3, 4, 5, 6, 7, 8, 9], X, 290, [1, '一到'], { g: 100, size: 96 }), [
        lbl(X, 430, '四条线，每条线的和都相等', INK, [2, 0], { size: 56 }), lbl(X, 540, '和最小能是几？', RED, [3, 0], { size: 62 }), lbl(X, 640, '这时中间填几？', RED, [3, '这时'], { size: 62 }),
        { t: 'tape', x: X, y: 800, s: '快去练习纸上试试吧！', size: 56, at: [4, 0] }
      ])
  })
  function mapScene(n) {
    var e = mapEls(0, true)
    e.movs.forEach(function (m, k) { if (k === n - 1) m.glow = [0, '学会', 0.3]; if (k >= n) { m.dim = 0; e.sits[k].dim = 0 } })
    for (var k = 0; k < n; k++) e.push(check(MX[k] + 225, 680, k === n - 1 ? [0, '学会', 0.3] : 0, { sfx: k === n - 1 ? undefined : false }))
    var t = [
      ['第一招学会了！可要是一个数都没填呢？', '第一招学会了！可要是，一个数都没填呢？'],
      ['第二招学会了！可要是数不连续呢？', '第二招学会了！可要是，数不连续呢？'],
      ['第三招也学会了！来个挑战！', '第三招也学会了！来个挑战！']
    ][n - 1]
    return { tag: '数阵图：辐射型 | 学到哪了', beats: [B(t[0], t[1], { pitch: '+5Hz', pause: 0.4 })], els: e }
  }
  S.splice(11, 0, mapScene(3))
  S.splice(8, 0, mapScene(2))
  S.splice(5, 0, mapScene(1))

  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 方格游戏 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 265, s: '数阵图：辐射型', size: 120, at: 0 },
      { t: 'txt', x: 960, y: 405, s: '数多的线先填 · 试首、中、尾 · 线和减数和', size: 54, color: RED, font: 'kl', at: 0 }
    ].concat(trio(640, 0, [0, 0])).concat([lbl(960, 865, '好几条线都穿过中间，中间填几？', BLUE, 0, { size: 54 })])
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
