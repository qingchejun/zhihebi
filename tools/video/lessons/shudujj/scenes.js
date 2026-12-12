/* 数独（进阶）· 讲解视频分镜 v1（2026-12-12，method 四招；对照学而思大白本一年级第 6 讲 数独，招式从案例篇视频板书总结）
 * 先想一想：四盘变了样的数独（拐弯宫、加法框、看楼、大小号），「数独」那一课的三招还够不够？
 * 第一招 认准每一组：四宫拐弯宫，★（第 3 行第 2 列）只看行、列剩 1、2、3；它在的那块有 2、3 → 1。
 *   你来试（对角线）：2000/4300/0000/3401，★ 第 3 行第 3 格，宫里有 1，对角线有 2、3、1 → 4（题库 zu L1 种子 2）。
 * 第二招 拆和数（冲突：格子里几乎没有数）：4200/3100/0400/0000，框 [7,11]=3 → 1 + 2，★ 那一行有 1 → 2；小心：和 4 是 1 + 3（题库 jiafa L1 种子 1）。
 *   你来试：3 格和 6 → 1 + 2 + 3，★ 那一列有 2、1 → 3（题库 jiafa L2 种子 1）。
 * 第三招 看楼层（冲突：一个数也没有）：一排 2、1、4、3 层，从左看见 2 栋；看见 1 栋 → 最近是 4，看见 4 栋 → 1234；
 *   例题 边上 T1232 B2123 L1332 R4122，解 4321/2134/1243/3412（countSol 唯一）。你来试：一行左看见 1 栋、右看见 2 栋、第 3 格是 1 → ★ = 2。
 * 第四招 顺着大小号数（冲突：只有大于小于号）：★ > □ > □ → ★ 至少 3，★ 那一行有 4 → 3（题库 budeng L1 种子 2）。
 *   你来试：★ < 3 → 最多 2，★ 那一行有 1 → 2（题库 budeng L1 种子 4）。
 * 挑战「这次用哪一招？」：五宫拐弯宫，★ 那块只空 ★ 一格，已经有 5、4、1、2 → 3（题库 zu L2 种子 12）。
 * 拓展：四宫一行 1 + 2 + 3 + 4 = 10，框占 3 格和 6，剩下那格 4（讲解页 think，只问不答）。
 * 所有盘都用出题器 js/aoshu-topic-shudujj.js 的 _test（countSol、kidSolve）核过，答案唯一。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420', PURPLE = '#8a5cc4'
  var HL = 'rgba(246,196,70,0.45)', HLB = 'rgba(63,127,196,0.24)', HLR = 'rgba(217,68,58,0.20)', HLG = 'rgba(61,154,92,0.24)'
  var REG = ['rgba(246,196,70,0.32)', 'rgba(63,127,196,0.20)', 'rgba(61,154,92,0.22)', 'rgba(217,68,58,0.16)', 'rgba(138,92,196,0.18)']

  /* 配音读音：数独、几个数、和数 读 shù（树）；数一数、顺着数 读 shǔ（蜀）；行列的行读 háng（航） */
  function rd(s) {
    return s.replace(/数一数/g, '蜀一蜀').replace(/顺着数/g, '顺着蜀').replace(/大小号数/g, '大小号蜀').replace(/数/g, '树')
      .replace(/不行/g, '不#').replace(/行/g, '航').replace(/不#/g, '不行')
  }
  function B(sub, say, o) {
    o = o || {}
    var b = { sub: sub, say: say }
    if (/数|行/.test(say)) b.tts = rd(say)
    if (o.tts) b.tts = o.tts
    ;['pause', 'rate', 'pitch', 'polyOk'].forEach(function (k) { if (o[k] !== undefined) b[k] = o[k] })
    return b
  }

  function lbl(x, y, s, color, at, o) {
    o = o || {}
    return { t: 'txt', id: o.id, x: x, y: y, s: s, size: o.size || 40, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, glow2: o.glow2, dim: o.dim, overlapOk: true }
  }
  function fill(id, at, val) { return { t: 'fill', id: id, at: at, val: val } }
  function svg(x0, y0, w, h, html, at, o) {
    o = o || {}
    return { t: 'svg', id: o.id, x: x0 + w / 2, y: y0 + h / 2, w: w, h: h, html: html, at: at, out: o.out, glow: o.glow, glow2: o.glow2, anim: o.anim, dim: o.dim, draw: o.draw, dur: o.dur, move: o.move, overlapOk: true }
  }
  function node(cx, cy, w, text, color, at, o) {
    o = o || {}
    var fs = o.size || 42, h = fs + 34
    var html = '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="14" fill="#fffaf0" stroke="' + color + '" stroke-width="4"/>' +
      '<text x="' + w / 2 + '" y="' + (h / 2 + fs * 0.36) + '" font-family="KL" font-size="' + fs + '" text-anchor="middle" fill="' + INK + '">' + text + '</text>'
    var e = svg(cx - w / 2, cy - h / 2, w, h, html, at, { out: o.out, glow: o.glow, anim: 'pop', dim: o.dim })
    e.overlapOk = false
    return e
  }
  function cross(x, y, at, o) {
    var r = (o && o.r) || 45
    var html = '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M' + (r * 0.23) + ' ' + (r * 0.23) + ' L' + (r * 1.77) + ' ' + (r * 1.77) + ' M' + (r * 1.77) + ' ' + (r * 0.23) + ' L' + (r * 0.23) + ' ' + (r * 1.77) + '" fill="none" stroke="' + RED + '" stroke-width="9" stroke-linecap="round"/>'
    return svg(x - r, y - r, 2 * r, 2 * r, html, at, { draw: true, dur: 0.4, out: (o || {}).out })
  }

  /* ---------- 盘：左上角 (x, y)，n 列 m 行，每格 c ---------- */
  function G(x, y, c, n, m) { return { x: x, y: y, c: c, n: n, m: m || n } }
  function cx(g, i) { return g.x + (i % g.n + 0.5) * g.c }
  function cy(g, i) { return g.y + (Math.floor(i / g.n) + 0.5) * g.c }
  /* o: { regions（每格块号）, box: [bh, bw], diag, cages: [{cells, sum}], ineq: [[小, 大]] } */
  function board(g, o, at, out) {
    o = o || {}
    var c = g.c, n = g.n, m = g.m, P = 6
    var reg = o.regions
    if (o.box) { reg = []; for (var i = 0; i < n * m; i++) reg.push(Math.floor(Math.floor(i / n) / o.box[0]) * (n / o.box[1]) + Math.floor((i % n) / o.box[1])) }
    var thin = [], thick = []
    for (var r = 0; r < m; r++) for (var k = 0; k < n; k++) {
      var j = r * n + k, x = P + k * c, y = P + r * c
      if (k < n - 1) ((reg && reg[j] !== reg[j + 1]) ? thick : thin).push('M' + (x + c) + ' ' + y + ' L' + (x + c) + ' ' + (y + c))
      if (r < m - 1) ((reg && reg[j] !== reg[j + n]) ? thick : thin).push('M' + x + ' ' + (y + c) + ' L' + (x + c) + ' ' + (y + c))
    }
    var p = ['<path d="' + thin.join(' ') + '" stroke="#b9ad9c" stroke-width="3" stroke-dasharray="10 8" fill="none"/>']
    if (thick.length) p.push('<path d="' + thick.join(' ') + '" stroke="' + INK + '" stroke-width="7" fill="none"/>')
    if (o.diag) p.push('<path d="M' + P + ' ' + P + ' L' + (P + n * c) + ' ' + (P + m * c) + ' M' + (P + n * c) + ' ' + P + ' L' + P + ' ' + (P + m * c) + '" stroke="' + PURPLE + '" stroke-width="4" opacity="0.55" fill="none"/>')
    p.push('<rect x="' + P + '" y="' + P + '" width="' + n * c + '" height="' + m * c + '" fill="none" stroke="' + INK + '" stroke-width="8"/>')
    if (o.cages) o.cages.forEach(function (cg) {
      var d = c * 0.09, segs = []
      cg.cells.forEach(function (i2) {
        var has = function (q) { return cg.cells.indexOf(q) >= 0 }
        var r2 = Math.floor(i2 / n), k2 = i2 % n, x0 = P + k2 * c, y0 = P + r2 * c
        var up = r2 > 0 && has(i2 - n), dn = r2 < m - 1 && has(i2 + n), lf = k2 > 0 && has(i2 - 1), rt = k2 < n - 1 && has(i2 + 1)
        var xa = x0 + (lf ? 0 : d), xb = x0 + c - (rt ? 0 : d), ya = y0 + (up ? 0 : d), yb = y0 + c - (dn ? 0 : d)
        if (!up) segs.push('M' + xa + ' ' + (y0 + d) + ' L' + xb + ' ' + (y0 + d))
        if (!dn) segs.push('M' + xa + ' ' + (y0 + c - d) + ' L' + xb + ' ' + (y0 + c - d))
        if (!lf) segs.push('M' + (x0 + d) + ' ' + ya + ' L' + (x0 + d) + ' ' + yb)
        if (!rt) segs.push('M' + (x0 + c - d) + ' ' + ya + ' L' + (x0 + c - d) + ' ' + yb)
      })
      p.push('<path d="' + segs.join(' ') + '" stroke="' + BLUE + '" stroke-width="3.5" stroke-dasharray="9 6" fill="none"/>')
      var tl = Math.min.apply(null, cg.cells)
      p.push('<text x="' + (P + (tl % n) * c + c * 0.14) + '" y="' + (P + Math.floor(tl / n) * c + c * 0.33) + '" font-family="Num" font-weight="600" font-size="' + Math.round(c * 0.24) + '" fill="' + BLUE + '">' + cg.sum + '</text>')
    })
    if (o.ineq) o.ineq.forEach(function (pr) {
      var a = pr[0], b = pr[1]
      var ax = P + (a % n + 0.5) * c, ay = P + (Math.floor(a / n) + 0.5) * c, bx = P + (b % n + 0.5) * c, by = P + (Math.floor(b / n) + 0.5) * c
      var mx = (ax + bx) / 2, my = (ay + by) / 2, dx = Math.sign(bx - ax), dy = Math.sign(by - ay), s = c * 0.11
      p.push('<circle cx="' + mx + '" cy="' + my + '" r="' + (s * 1.7) + '" fill="#f7f2e7"/>')
      p.push('<path d="M' + (mx + dx * s - dy * s * 1.15) + ' ' + (my + dy * s + dx * s * 1.15) + ' L' + (mx - dx * s) + ' ' + (my - dy * s) + ' L' + (mx + dx * s + dy * s * 1.15) + ' ' + (my + dy * s - dx * s * 1.15) + '" stroke="' + INK + '" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')
    })
    return svg(g.x - P, g.y - P, n * c + 2 * P, m * c + 2 * P, p.join(''), at, { out: out, anim: 'fade' })
  }
  function shade(g, cells, color, at, o) {
    o = o || {}
    var h = cells.map(function (i) { return '<rect x="' + (i % g.n) * g.c + '" y="' + Math.floor(i / g.n) * g.c + '" width="' + g.c + '" height="' + g.c + '" fill="' + color + '"/>' }).join('')
    return svg(g.x, g.y, g.n * g.c, g.m * g.c, h, at, { out: o.out, anim: 'fade', glow: o.glow })
  }
  function num(g, i, v, color, at, o) {
    o = o || {}
    return { t: 'txt', id: o.id, x: cx(g, i) + (o.dx || 0), y: cy(g, i) + (o.dy || 0), s: String(v), size: o.size || Math.round(g.c * 0.56), font: 'num', color: color || INK, at: at, out: o.out, glow: o.glow, glow2: o.glow2, overlapOk: true }
  }
  function nums(g, p, at, o, skip) {
    var e = []
    p.forEach(function (v, i) { if (v && !(skip && skip.indexOf(i) >= 0)) e.push(num(g, i, v, INK, at, o)) })
    return e
  }
  function digits(s) { return s.split('').map(Number) }
  function star(g, i, at, o) { o = o || {}; return { t: 'txt', x: cx(g, i) + (o.dx || 0), y: cy(g, i) + (o.dy || 0), s: '★', size: Math.round(g.c * 0.48), font: 'kl', color: ORANGE, at: at, out: o.out, glow: o.glow, overlapOk: true } }
  function slot(g, i, id, at, o) { o = o || {}; return { t: 'slot', id: id, x: cx(g, i) + (o.dx || 0), y: cy(g, i) + (o.dy || 0), size: Math.round(g.c * 0.74), at: at } }
  function rowCells(g, r) { var a = []; for (var k = 0; k < g.n; k++) a.push(r * g.n + k); return a }
  function colCells(g, k) { var a = []; for (var r = 0; r < g.m; r++) a.push(r * g.n + k); return a }
  /* 看楼：边上的数，sides = { T, B, L, R }，0 = 没有 */
  function skyLbls(g, sky, at, glow) {
    var e = [], d = g.c * 0.5
    ;['T', 'B', 'L', 'R'].forEach(function (s) {
      (sky[s] || []).forEach(function (v, k) {
        if (!v) return
        var x = s === 'L' ? g.x - d : s === 'R' ? g.x + g.n * g.c + d : g.x + (k + 0.5) * g.c
        var y = s === 'T' ? g.y - d : s === 'B' ? g.y + g.m * g.c + d : g.y + (k + 0.5) * g.c
        e.push({ t: 'txt', x: x, y: y, s: String(v), size: Math.round(g.c * 0.42), font: 'num', color: BLUE, at: at, glow: glow && glow[s + k], overlapOk: true })
      })
    })
    return e
  }
  /* 1～n 排一排，念到哪个划掉哪个 */
  function candRow(x0, y, dx, n, crosses, keep, size) {
    var e = []
    for (var v = 1; v <= n; v++) {
      e.push(lbl(x0 + (v - 1) * dx, y, String(v), INK, crosses.base, { size: size || 72, font: 'num', glow: v === keep[0] ? keep[1] : undefined }))
      if (crosses[v]) e.push(cross(x0 + (v - 1) * dx, y, crosses[v], { r: 36 }))
    }
    return e
  }
  /* 一栋楼：x 中心，底 y，层数 h */
  function bldg(x, base, h, at, o) {
    o = o || {}
    var W = 120, F = 84, H = h * F
    var win = ''
    for (var f = 0; f < h; f++) win += '<rect x="22" y="' + (H - f * F - 58) + '" width="28" height="30" rx="4" fill="#fff6d8" stroke="' + INK + '" stroke-width="3"/><rect x="70" y="' + (H - f * F - 58) + '" width="28" height="30" rx="4" fill="#fff6d8" stroke="' + INK + '" stroke-width="3"/>'
    var html = '<rect x="4" y="4" width="' + (W - 8) + '" height="' + (H - 4) + '" rx="6" fill="' + (o.fill || '#cfe0f2') + '" stroke="' + INK + '" stroke-width="5"/>' + win +
      '<text x="' + W / 2 + '" y="' + (H + 50) + '" font-family="Num" font-weight="600" font-size="40" text-anchor="middle" fill="' + INK + '">' + h + ' 层</text>'
    return svg(x - W / 2, base - H, W, H + 60, html, at, { glow: o.glow, dim: o.dim })
  }
  function eye(x, y, at) {
    var html = '<path d="M6 40 Q50 0 94 40 Q50 80 6 40 Z" fill="#fffaf0" stroke="' + INK + '" stroke-width="5"/><circle cx="50" cy="40" r="15" fill="' + INK + '"/><circle cx="55" cy="35" r="5" fill="#fff"/>'
    return svg(x - 50, y - 40, 100, 80, html, at)
  }

  var S = []

  /* ---------- 0 开场 ---------- */
  S.push({
    tag: null,
    beats: [
      B('小朋友，你好！', '小朋友，你好！', { pitch: '+5Hz' }),
      B('今天学数独的进阶：规则变了样的数独。', '今天学数独的进阶：规则变了样的数独。')
    ],
    els: [
      { t: 'txt', x: 960, y: 200, s: '奥数 · 方格游戏 · 进阶', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 340, s: '数独（进阶）', size: 116, at: [0, 0.2] },
      lbl(960, 560, '拐弯的宫 · 加法框 · 看楼 · 大小号', GREY, [1, '规则'], { size: 52 })
    ]
  })

  /* ---------- 1 先想一想：四盘变了样的数独 ---------- */
  var JIG4 = [0, 0, 0, 1, 2, 0, 1, 1, 2, 2, 3, 1, 2, 3, 3, 3]
  var h1 = G(110, 330, 70, 4), h2 = G(560, 330, 70, 4), h3 = G(1040, 330, 70, 4), h4 = G(1480, 330, 70, 4)
  S.push({
    tag: '先想一想',
    beats: [
      B('「数独」那课学过：缺几填几、宫排除、唯一余数。', '「数独」那一课学过三招：缺几填几、宫排除、唯一余数。'),
      B('可是你看：这一盘，宫拐弯了；', '可是你看：这一盘，宫拐弯了；'),
      B('这一盘，格子里几乎没数，只有虚线框；', '这一盘，格子里几乎没有数，只有虚线框；'),
      B('这一盘，边上写着数；这一盘，有大于小于号。', '这一盘，边上写着数；这一盘，格子之间有大于小于号。'),
      B('规则变了，还会填吗？', '规则变了，还会填吗？', { pitch: '+8Hz', pause: 0.6 })
    ],
    els: [
      shade(h1, [0, 1, 2, 5], REG[0], [1, '拐弯'], { glow: [1, '拐弯'] }),
      board(h1, { regions: JIG4 }, 0),
      board(h2, { box: [2, 2], cages: [{ cells: [0, 1], sum: 3 }, { cells: [6, 7], sum: 7 }, { cells: [9, 13], sum: 4 }] }, 0),
      board(h3, {}, 0),
      board(h4, { ineq: [[0, 1], [1, 2], [2, 3], [9, 5]] }, 0),
      lbl(h2.x + 140, 270, '虚线框', BLUE, [2, '虚线框'], { size: 40 }),
      lbl(h4.x + 140, 270, '&lt; &gt;', INK, [3, '大于小于号'], { size: 44, font: 'num' })
    ].concat(skyLbls(h3, { T: [1, 2, 3, 2], L: [1, 3, 3, 2] }, 0, { T0: [3, '边上'], L0: [3, '边上'] })).concat([
      { t: 'stamp', x: 960, y: 690, s: '规则变了！', color: RED, size: 64, rot: -3, at: [4, '规则变了'] }
    ])
  })

  /* ---------- 2 地图 ---------- */
  var MX = [270, 720, 1170, 1620]
  var SIT = ['宫拐弯 · 对角线', '加法框', '边上写着几栋', '格子间有 &lt; &gt;']
  var MV = ['① 认准每一组', '② 拆和数', '③ 看楼层', '④ 顺着大小号数']
  var MC = [ORANGE, BLUE, GREEN, RED]
  var MA = [[0, '拐了弯'], [1, '加法框'], [2, '看见几栋'], [3, '大于小于号']]
  var MB = [[0, '认准'], [1, '拆和数'], [2, '看楼层'], [3, '顺着']]
  function mapEls(at, lit) {
    var e = [node(960, 210, 440, '变了样的数独', INK, at, { size: 44 })]
    MX.forEach(function (x, k) { e.push({ t: 'seg', x1: 960, y1: 250, x2: x, y2: 360, color: GREY, sw: 5, at: lit ? at : MA[k] }) })
    MX.forEach(function (x, k) { e.push(node(x, 405, 410, SIT[k], MC[k], lit ? at : MA[k], { size: 38 })) })
    MX.forEach(function (x, k) { e.push({ t: 'varrow', x: x, y1: 452, y2: 540, color: GREY, at: lit ? at : MB[k] }) })
    MX.forEach(function (x, k) { e.push(node(x, 595, 410, MV[k], MC[k], lit ? at : MB[k], { size: 34 })) })
    return e
  }
  S.push({
    tag: '今天学什么',
    beats: [
      B('宫拐了弯、多了对角线：第一招，认准每一组；', '宫拐了弯、多了对角线：第一招，认准每一组；'),
      B('有加法框：第二招，拆和数；', '有加法框：第二招，拆和数；'),
      B('边上写着看见几栋楼：第三招，看楼层；', '边上写着看见几栋楼：第三招，看楼层；'),
      B('有大于小于号：第四招，顺着大小号数。', '有大于小于号：第四招，顺着大小号数。', { pause: 0.4 })
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 第一招：认准每一组（拐弯的宫） ---------- */
  var g3 = G(200, 200, 125, 4)
  var P3 = [0, 0, 0, 0, 2, 0, 0, 4, 0, 0, 0, 0, 3, 4, 0, 1]
  var RG = [[0, 1, 2, 5], [3, 6, 7, 11], [4, 8, 9, 12], [10, 13, 14, 15]]
  S.push({
    tag: '第一招 | 认准每一组',
    beats: [
      B('这盘四宫数独，宫拐弯了！', '这盘四宫数独，宫拐弯了！', { pitch: '+5Hz' }),
      B('顺着粗线描一描：每一块都是一个宫，4 格一组。', '先顺着粗线描一描：每一块都是一个宫，四格一组。'),
      B('★ 在哪几组？第 3 行、第 2 列，', '星星在哪几组？第三行、第二列，'),
      B('还有它在的这块拐弯的宫。', '还有它在的这块拐弯的宫。'),
      B('只看行和列：列里有 4，还剩 1、2、3，定不下来。', '只看行和列：列里有四，还剩一、二、三，定不下来。'),
      B('再看它的宫：有 2，有 3，划掉！', '再看它的宫：有二，有三，划掉！'),
      B('只剩 1！★ 填 1！', '只剩一！星星填一！', { pitch: '+5Hz', pause: 0.8 })
    ],
    els: [
      shade(g3, RG[0], REG[0], [1, '描一描'], { out: [2, '星星'] }),
      shade(g3, RG[1], REG[1], [1, '每一块'], { out: [2, '星星'] }),
      shade(g3, RG[2], REG[2], [1, '一个宫'], { out: [2, '星星'] }),
      shade(g3, RG[3], REG[3], [1, '四格'], { out: [2, '星星'] }),
      shade(g3, rowCells(g3, 2), HL, [2, '第三行'], { out: [6, '只剩'] }),
      shade(g3, colCells(g3, 1), HLB, [2, '第二列'], { out: [6, '只剩'] }),
      shade(g3, RG[2], HLR, [3, '拐弯的宫'], { glow: [5, '它的宫'] }),
      board(g3, { regions: JIG4 }, 0)
    ].concat(nums(g3, P3, 0, null, [13])).concat([
      num(g3, 13, 4, INK, 0, { glow: [4, '列里有四'] }),
      star(g3, 9, 0, { out: [6, '只剩'] }),
      num(g3, 9, 1, RED, [6, '只剩'], { glow: [6, '填一'] }),
      lbl(1380, 260, '★ 在：行、列、它的宫', INK, [2, '哪几组'], { size: 46 })
    ]).concat(candRow(1200, 460, 120, 4, { base: [4, '只看'], 4: [4, '列里有四'], 2: [5, '有二'], 3: [5, '有三'] }, [1, [6, '只剩']])).concat([
      lbl(1380, 600, '列有 4；它的宫有 2、3', GREY, [5, '划掉'], { size: 42 }),
      { t: 'stamp', x: 1380, y: 730, s: '★ = 1', color: RED, size: 72, rot: -4, at: [6, '填一'] }
    ])
  })

  /* ---------- 4 第一招 · 你来试（对角线） ---------- */
  var g4 = G(200, 200, 125, 4)
  var P4 = digits('2000430000003401')
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('有的数独画着两条对角线：对角线也是一组！', '有的数独画着两条对角线：对角线也是一组！'),
      B('你来试：★ 填几？', '你来试：星星填几？', { rate: '-6%' }),
      B('想一想。', '想一想。', { pause: 5 }),
      B('★ 在这条对角线上：已经有 2、3、1。', '星星在这条对角线上：已经有二、三、一。'),
      B('只剩 4！★ 填 4！', '只剩四！星星填四！', { pause: 1 })
    ],
    els: [
      shade(g4, [0, 5, 10, 15], 'rgba(138,92,196,0.20)', [0, '对角线'], { glow: [3, '对角线上'] }),
      board(g4, { box: [2, 2], diag: true }, 0)
    ].concat(nums(g4, P4, 0)).concat([
      slot(g4, 10, 'q4', [1, '你来试']),
      { t: 'think', x: 960, y: 790, at: [2, '想一想', 0.3], from: 5, pulse: 'q4' },
      fill('q4', [4, '填四'], '4'),
      lbl(1400, 300, '对角线：1～4 各一个', PURPLE, [0, '也是一组'], { size: 46 }),
      lbl(1400, 450, '对角线有 2、3、1', PURPLE, [3, '已经有'], { size: 46 }),
      { t: 'stamp', x: 1400, y: 600, s: '只剩 4', color: RED, size: 64, rot: -3, at: [4, '只剩'] }
    ])
  })

  /* ---------- 6 第二招：拆和数 ---------- */
  var g6 = G(200, 200, 125, 4)
  var P6 = digits('4200310004000000')
  var C6 = [{ cells: [14, 15], sum: 6 }, { cells: [6, 10], sum: 7 }, { cells: [7, 11], sum: 3 }, { cells: [12, 13], sum: 4 }]
  S.push({
    tag: '第二招 | 拆和数',
    beats: [
      B('这一盘只给了几个数，多的是虚线框。', '这一盘只给了几个数，多的是虚线框。'),
      B('框角上的数，是框里几个数加起来的和。', '框角上的数，是框里几个数加起来的和。'),
      B('★ 在和是 3 的框里：两个不同的数加起来是 3，', '星星在和是三的框里：两个不同的数，加起来是三，'),
      B('只能是 1 加 2！★ 是 1 或者 2。', '只能是一加二！星星是一，或者二。', { pitch: '+5Hz' }),
      B('再看 ★ 这一行：已经有 1，划掉。', '再看星星这一行：已经有一，划掉。'),
      B('★ 填 2！只有一种拆法的框，先下手。', '星星填二！只有一种拆法的框，先下手。', { pause: 0.6 }),
      B('小心：框里不重复，和是 4 的两格是 1 加 3。', '小心：框里的数不重复。和是四的两格，是一加三，不是二加二。', { pause: 0.6 })
    ],
    els: [
      shade(g6, [7, 11], HLR, [2, '和是三'], { out: [6, '小心'] }),
      shade(g6, rowCells(g6, 1), HL, [4, '这一行'], { out: [6, '小心'] }),
      shade(g6, [12, 13], HLB, [6, '和是四']),
      board(g6, { box: [2, 2], cages: C6 }, 0)
    ].concat(nums(g6, P6, 0, null, [5])).concat([
      num(g6, 5, 1, INK, 0, { glow: [4, '已经有一'] }),
      star(g6, 7, 0, { out: [5, '填二'], dx: 8, dy: 8 }),
      num(g6, 7, 2, RED, [5, '填二'], { glow: [5, '填二'], dy: 6 }),
      lbl(1380, 260, '框角上的数 = 框里的和', BLUE, [1, '框角'], { size: 44 }),
      lbl(1380, 380, '3 = 1 + 2', RED, [3, '一加二'], { size: 64, font: 'num' }),
      lbl(1380, 480, '★ 是 1 或 2', INK, [3, '或者'], { size: 48 }),
      lbl(1380, 580, '行里有 1 → ★ = 2', GREEN, [4, '划掉'], { size: 48, out: [6, '小心'] }),
      lbl(1380, 580, '4 = 1 + 3 ✓', GREEN, [6, '一加三'], { size: 52 }),
      lbl(1380, 680, '4 = 2 + 2 ✗', RED, [6, '二加二'], { size: 52 })
    ])
  })

  /* ---------- 7 第二招 · 你来试 ---------- */
  var g7 = G(200, 200, 125, 4)
  var P7 = digits('2010100000000000')
  var C7 = [{ cells: [12, 13, 14], sum: 6 }, { cells: [8, 9], sum: 6 }, { cells: [3, 6, 7], sum: 9 }, { cells: [10, 11], sum: 4 }]
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('你来试：★ 填几？', '你来试：星星填几？', { rate: '-6%' }),
      B('想一想。', '想一想。', { pause: 5 }),
      B('★ 的框有 3 格，和是 6：只能 1 加 2 加 3。', '星星的框有三格，和是六：只能是一加二加三。'),
      B('★ 这一列已经有 2 和 1，划掉。', '星星这一列，已经有二和一，划掉。'),
      B('★ 填 3！', '星星填三！', { pause: 1 })
    ],
    els: [
      shade(g7, [12, 13, 14], HLR, [2, '框有']),
      shade(g7, colCells(g7, 0), HLB, [3, '这一列']),
      board(g7, { box: [2, 2], cages: C7 }, 0)
    ].concat(nums(g7, P7, 0)).concat([
      slot(g7, 12, 'q7', 0, { dx: 8, dy: 8 }),
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.3], from: 5, pulse: 'q7' },
      fill('q7', [4, '填三'], '3'),
      lbl(1400, 330, '6 = 1 + 2 + 3', RED, [2, '一加二加三'], { size: 60, font: 'num' }),
      lbl(1400, 460, '列里有 2、1', BLUE, [3, '二和一'], { size: 50 }),
      { t: 'stamp', x: 1400, y: 600, s: '★ = 3', color: RED, size: 64, rot: -3, at: [4, '填三'] }
    ])
  })

  /* ---------- 9 第三招：看楼层（先认识） ---------- */
  var BX = [620, 790, 960, 1130], BH = [2, 1, 4, 3]
  S.push({
    tag: '第三招 | 看楼层',
    beats: [
      B('这一盘，格子里一个数也没有！每一格是一栋楼，', '这一盘，格子里一个数也没有！每一格是一栋楼，'),
      B('每行、每列，1 层到 4 层的楼各一栋。', '每行、每列，一层到四层的楼各一栋。'),
      B('站在左边看：2 层的看得见，1 层的被挡住了；', '站在左边看：二层的看得见，一层的被它挡住了；'),
      B('4 层的看得见，3 层的又被挡住了。', '四层的看得见，三层的又被挡住了。'),
      B('一共看见 2 栋。边上的数，就是看得见几栋。', '一共看见两栋。边上的数，就是从那边看过去，看得见几栋。', { pause: 0.6 })
    ],
    els: [
      board(G(1430, 480, 68, 4), {}, 0),
      eye(380, 560, [2, '左边']),
      { t: 'seg', x1: 440, y1: 545, x2: 900, y2: 364, color: ORANGE, sw: 5, at: [3, '四层'] }
    ].concat(BX.map(function (x, k) {
      var vis = BH[k] === 2 || BH[k] === 4
      return bldg(x, 700, BH[k], [0, '一栋楼', 0.15 * k], { glow: vis ? (BH[k] === 2 ? [2, '看得见'] : [3, '四层']) : undefined, dim: vis ? undefined : (BH[k] === 1 ? [2, '挡住'] : [3, '又被']) })
    })).concat([
      lbl(1566, 370, '看见 2 栋', RED, [4, '一共'], { size: 64 }),
      lbl(270, 380, '2', BLUE, [4, '边上'], { size: 90, font: 'num', glow: [4, '看得见几栋'] })
    ]).concat(skyLbls(G(1430, 480, 68, 4), { T: [1, 2, 3, 2], L: [1, 3, 3, 2] }, 0))
  })

  /* ---------- 10 第三招：两条规则先下手 ---------- */
  var g10 = G(330, 270, 105, 4)
  var SOL10 = digits('4321213412433412')
  var SK10 = { T: [1, 2, 3, 2], B: [2, 1, 2, 3], L: [1, 3, 3, 2], R: [4, 1, 2, 2] }
  var rest10 = []
  SOL10.forEach(function (v, i) { if ([0, 1, 2, 3, 7, 13].indexOf(i) < 0) rest10.push(num(g10, i, v, GREEN, [3, '按每行', 0.08 * rest10.length])) })
  S.push({
    tag: '第三招 | 看楼层',
    beats: [
      B('两条规则先下手。', '两条规则先下手。'),
      B('看见 1 栋：最近的那栋最高，挡住了后面，是 4 层！', '看见一栋：最近的那栋最高，把后面全挡住了，是四层！'),
      B('看见 4 栋：一栋也没被挡住，从近到远 1、2、3、4。', '看见四栋：一栋也没被挡住，从近到远，一、二、三、四。'),
      B('剩下的，按每行每列 1 到 4 不重复往下填。', '剩下的，按每行每列，一到四不重复，往下填。'),
      B('填完数一数：第 2 行从左边看，看见 3 栋，对上了！', '填完数一数：第二行从左边看，二、三、四，看见三栋，对上了！', { pause: 0.6 })
    ],
    els: [
      shade(g10, rowCells(g10, 1), HL, [4, '第二行']),
      board(g10, {}, 0)
    ].concat(skyLbls(g10, SK10, 0, { T0: [1, '看见一栋'], B1: [1, '最高'], L0: [1, '看见一栋'], R1: [1, '最高'], R0: [2, '看见四栋'], L1: [4, '看见三栋'] })).concat([
      num(g10, 0, 4, RED, [1, '四层']),
      num(g10, 7, 4, RED, [1, '四层', 0.15]),
      num(g10, 13, 4, RED, [1, '四层', 0.3]),
      num(g10, 3, 1, BLUE, [2, '一、']),
      num(g10, 2, 2, BLUE, [2, '二、']),
      num(g10, 1, 3, BLUE, [2, '三、'])
    ]).concat(rest10).concat([
      lbl(1380, 300, '看见 1 栋 → 最近的是 4', RED, [1, '看见一栋'], { size: 48 }),
      lbl(1380, 420, '看见 4 栋 → 1 2 3 4', BLUE, [2, '看见四栋'], { size: 48 }),
      lbl(1380, 560, '第 2 行：2 1 3 4', INK, [4, '第二行'], { size: 48 }),
      lbl(1380, 650, '看见 2、3、4 → 3 栋 ✓', GREEN, [4, '看见三栋'], { size: 46 })
    ])
  })

  /* ---------- 11 第三招 · 你来试：一行 ---------- */
  var g11 = G(500, 330, 140, 4, 1)
  S.push({
    tag: '第三招 | 你来试',
    beats: [
      B('你来试：左边看见 1 栋，右边看见 2 栋。', '你来试：一行四栋楼。左边看见一栋，右边看见两栋。', { rate: '-6%' }),
      B('★ 是几层？', '星星是几层？', { rate: '-6%' }),
      B('想一想。', '想一想。', { pause: 5 }),
      B('左边看见 1 栋：第一栋是 4 层。', '左边看见一栋：第一栋是四层。'),
      B('右边看见 2 栋：最右边那栋，和 4 层那栋。', '右边看见两栋：就是最右边那栋，和四层那栋。'),
      B('★ 要被挡住，最右边那栋比它高：是 3，★ 是 2！', '星星要被挡住，最右边那栋就比它高：是三。星星是二！', { pause: 1 })
    ],
    els: [
      board(g11, {}, 0),
      num(g11, 2, 1, INK, 0),
      lbl(g11.x - 70, g11.y + 70, '1', BLUE, 0, { size: 64, font: 'num', glow: [3, '左边'] }),
      lbl(g11.x + 4 * 140 + 70, g11.y + 70, '2', BLUE, 0, { size: 64, font: 'num', glow: [4, '右边'] }),
      slot(g11, 1, 'q11', [1, '几层']),
      { t: 'think', x: 960, y: 790, at: [2, '想一想', 0.3], from: 5, pulse: 'q11' },
      num(g11, 0, 4, RED, [3, '四层']),
      num(g11, 3, 3, GREEN, [5, '是三']),
      fill('q11', [5, '星星是二'], '2'),
      lbl(960, 600, '看见的：最右边那栋 + 4 层那栋', GREY, [4, '最右边'], { size: 44 })
    ]
  })

  /* ---------- 13 第四招：顺着大小号数 ---------- */
  var g13 = G(200, 200, 125, 4)
  var P13 = digits('0004004003003000')
  var I13 = [[1, 0], [1, 2], [5, 9], [11, 7], [9, 13], [10, 9], [10, 14], [15, 11], [12, 13]]
  S.push({
    tag: '第四招 | 顺着大小号数',
    beats: [
      B('这一盘，格子之间有大于小于号。尖头朝着小的那格。', '这一盘，格子之间有大于小于号。尖头，朝着小的那格。'),
      B('★ 比下面这格大，这格又比再下面一格大：', '星星比下面这格大，这格，又比再下面一格大：'),
      B('一串 3 格，一格比一格小。最下面至少是 1，', '一串三格，一格比一格小。最下面那格，至少是一，'),
      B('中间至少是 2，★ 至少是 3！', '中间至少是二，星星至少是三！', { pitch: '+5Hz' }),
      B('★ 这一行已经有 4，划掉 4。★ 填 3！', '星星这一行，已经有四，划掉四。星星填三！', { pause: 0.6 }),
      B('小心看清尖头：尖头那边小，开口那边大。', '小心看清尖头：尖头那边小，开口那边大。', { pause: 0.5 })
    ],
    els: [
      shade(g13, [7, 11, 15], HLR, [1, '下面']),
      shade(g13, rowCells(g13, 1), HL, [4, '这一行'], { out: [5, '小心'] }),
      board(g13, { ineq: I13 }, 0)
    ].concat(nums(g13, P13, 0, null, [6])).concat([
      num(g13, 6, 4, INK, 0, { glow: [4, '已经有四'] }),
      star(g13, 7, 0, { out: [4, '填三'] }),
      num(g13, 7, 3, RED, [4, '填三'], { glow: [4, '填三'] }),
      lbl(860, cy(g13, 15), '至少 1', GREY, [2, '至少是一'], { size: 40 }),
      lbl(860, cy(g13, 11), '至少 2', GREY, [3, '中间'], { size: 40 }),
      lbl(860, cy(g13, 7), '至少 3', RED, [3, '星星至少'], { size: 40 }),
      lbl(1440, 300, '★ > □ > □', INK, [2, '一串'], { size: 64, font: 'num' }),
      lbl(1440, 430, '★ 至少是 3', RED, [3, '星星至少'], { size: 52 }),
      lbl(1440, 540, '行里有 4 → ★ = 3', GREEN, [4, '划掉'], { size: 50 }),
      lbl(1440, 680, '尖头那边小', BLUE, [5, '尖头那边'], { size: 50 })
    ])
  })

  /* ---------- 14 第四招 · 你来试 ---------- */
  var g14 = G(200, 200, 125, 4)
  var P14 = digits('0000100001300004')
  var I14 = [[1, 5], [3, 2], [6, 10], [11, 7], [9, 13], [9, 10], [13, 12]]
  S.push({
    tag: '第四招 | 你来试',
    beats: [
      B('你来试：★ 填几？', '你来试：星星填几？', { rate: '-6%' }),
      B('想一想。', '想一想。', { pause: 5 }),
      B('★ 比下面的 3 小，最多是 2。', '星星比下面的三小，最多是二。'),
      B('★ 这一行已经有 1，★ 填 2！', '星星这一行已经有一，星星填二！', { pause: 1 })
    ],
    els: [
      shade(g14, [6, 10], HLR, [2, '比下面']),
      shade(g14, rowCells(g14, 1), HL, [3, '这一行']),
      board(g14, { ineq: I14 }, 0)
    ].concat(nums(g14, P14, 0)).concat([
      slot(g14, 6, 'q14', 0),
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.3], from: 5, pulse: 'q14' },
      fill('q14', [3, '星星填二'], '2'),
      lbl(1400, 330, '★ &lt; 3 → 最多是 2', RED, [2, '最多'], { size: 50 }),
      lbl(1400, 460, '行里有 1', BLUE, [3, '已经有一'], { size: 50 }),
      { t: 'stamp', x: 1400, y: 600, s: '★ = 2', color: RED, size: 64, rot: -3, at: [3, '星星填二'] }
    ])
  })

  /* ---------- 16 挑战：五宫拐弯宫 ---------- */
  var g16 = G(200, 200, 100, 5)
  var R16 = digits('0011100122031223344233444')
  var P16 = digits('0354150200420000000000000')
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('挑战：五宫数独，宫拐了弯。★ 填几？用哪一招？', '挑战：五宫数独，宫拐了弯。星星填几？这次用哪一招？', { rate: '-6%', pause: 5 }),
      B('第一招，认准每一组：描出 ★ 在的这块宫。', '第一招，认准每一组：描出星星在的这块拐弯的宫。'),
      B('这块宫只空 ★ 一格，已经有 5、4、1、2，', '这块宫只空星星一格，已经有五、四、一、二，'),
      B('缺 3！★ 填 3！', '缺三！星星填三！', { pitch: '+5Hz', pause: 1 })
    ],
    els: [
      shade(g16, [2, 3, 4, 7, 12], HLR, [1, '描出'], { glow: [2, '这块宫'] }),
      board(g16, { regions: R16 }, 0)
    ].concat(nums(g16, P16, 0)).concat([
      slot(g16, 12, 'q16', 0),
      { t: 'think', x: 960, y: 790, at: [0, '哪一招', 0.4], from: 5, pulse: 'q16' },
      fill('q16', [3, '缺三'], '3'),
      lbl(1400, 330, '第一招：认准每一组', ORANGE, [1, '第一招'], { size: 50 }),
      lbl(1400, 460, '这块有 5、4、1、2', INK, [2, '已经有'], { size: 50 }),
      { t: 'stamp', x: 1400, y: 610, s: '缺 3', color: RED, size: 64, rot: -3, at: [3, '缺三'] }
    ])
  })

  /* ---------- 17 口诀 ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      B('规则变了先认组，拐弯对角都是组；', '记住口诀：规则变了先认组，拐弯对角都是组；', { rate: '-12%' }),
      B('加法框，拆一拆，只有一种先下手；', '加法框，拆一拆，只有一种先下手；', { rate: '-12%' }),
      B('看见一栋最高在前，看见四栋一二三四；', '看见一栋最高在前，看见四栋一二三四；', { rate: '-12%' }),
      B('大小号，顺着数，至少最多夹住它。', '大小号，顺着数，至少最多夹住它。', { rate: '-12%' })
    ],
    els: [
      { t: 'paper', x: 960, y: 460, w: 1640, h: 600, at: 0 },
      { t: 'chant', x: 960, y: 290, s: '规则变了先认组，拐弯对角都是组；', color: ORANGE, size: 54, at: [0, '规则'] },
      { t: 'chant', x: 960, y: 410, s: '加法框，拆一拆，只有一种先下手；', color: BLUE, size: 54, at: 1 },
      { t: 'chant', x: 960, y: 530, s: '看见一栋最高在前，看见四栋一二三四；', color: GREEN, size: 54, at: 2 },
      { t: 'chant', x: 960, y: 650, s: '大小号，顺着数，至少最多夹住它。', color: RED, size: 54, at: 3 }
    ]
  })

  /* ---------- 18 结尾 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      B('四招都学会了！', '四招都学会了！', { pitch: '+5Hz' }),
      B('想一想：四宫一行里，一个框占了 3 格，和是 6，', '想一想：四宫数独的一行里，有个框占了三格，和是六，', { rate: '-6%' }),
      B('这一行剩下的那一格，填几？', '这一行剩下的那一格，填几？', { rate: '-6%', pause: 1.5 }),
      B('快去练习纸上试试吧！', '快去练习纸上，试试吧！')
    ],
    els: mapEls(0, true).concat(MX.map(function (x) { return { t: 'check', x: x + 180, y: 595, at: 0, sfx: false } })).concat([
      lbl(960, 730, '一行里框占 3 格、和是 6，剩下那格填几？', RED, [1, '想一想'], { size: 48, out: [3, 0] }),
      { t: 'tape', x: 960, y: 740, s: '去练习纸上试试吧！', size: 50, at: [3, '练习纸'] }
    ])
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    var sits = e.slice(5, 9), moves = e.slice(13, 17)
    moves.forEach(function (m, k) {
      if (k === n - 1) m.glow = [0, 0.5]
      if (k >= n) { m.dim = 0; sits[k].dim = 0 }
    })
    for (var k = 0; k < n; k++) e.push({ t: 'check', x: MX[k] + 180, y: 595, at: k === n - 1 ? [0, 0.5] : 0, sfx: k === n - 1 ? undefined : false })
    var say = ['第一招学会了！可要是格子里几乎没有数呢？', '第二招也学会了！要是一个数也没有呢？', '第三招也学会了！最后，格子之间的大于小于号。', '四招都学会了！来个挑战！'][n - 1]
    return { tag: '今天学什么 | 学到哪了', beats: [B(say, say, { pitch: '+5Hz', pause: 0.3 })], els: e }
  }
  /* 0 开场 1 先想一想 2 地图 3 第一招 4 你来试 | 5 第二招 6 你来试 | 7 楼 8 看楼层 9 你来试 | 10 第四招 11 你来试 | 12 挑战 13 口诀 14 结尾 */
  S.splice(12, 0, mapScene(4))
  S.splice(10, 0, mapScene(3))
  S.splice(7, 0, mapScene(2))
  S.splice(5, 0, mapScene(1))

  var gC = G(220, 330, 105, 4)
  S.cover = {
    tag: null,
    els: [
      lbl(960, 130, '奥数 · 方格游戏 · 进阶', GREY, 0, { font: 'kai', size: 44 }),
      { t: 'tape', x: 1250, y: 330, s: '数独（进阶）', size: 104, at: 0 },
      lbl(1250, 510, '拐弯宫 · 加法框 · 看楼 · 大小号', RED, 0, { size: 48 }),
      shade(gC, RG[2], HLR, 0),
      board(gC, { regions: JIG4 }, 0)
    ].concat(nums(gC, P3, 0)).concat([star(gC, 9, 0)])
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
