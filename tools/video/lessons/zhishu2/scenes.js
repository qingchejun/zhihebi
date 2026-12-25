/* 二上 26 植树问题：四种种法 · 讲解视频分镜（2026-12-25，method 三招，招名和口诀照讲解页；拆题笔记 docs/l2/二上-26-植树四种种法.md）
 * 先想一想：20 ÷ 5 = 4 棵？种下去是 5 棵，4 是 4 段路。
 * 第一招 同一条 20 米的路四种种法：都种 5、都不种 3、一头 4、一圈 4；都种比都不种多 2 棵；你来试 两楼 24 米隔 4 米 5 棵。
 * 第二招 6 棵隔 4 米 20 米；两楼 18 米 5 棵隔 3 米；你来试 水池 8 棵隔 3 米 24 米。
 * 第三招 两边都种 20 米隔 4 米 12 棵；你来试 14 盏灯隔 5 米 30 米。
 * 挑战：24 米两边 10 面旗两头没插，隔 4 米。拓展：lesson.think，只问不答。
 * 「种」动词一律写 种^（众）；本课画法：road() 一条路带东西和彩色的段、seg() 一段、ringArc() / ringPts() 围成一圈、draw() 树旗灯楼门。 */
var SCENES = (function () {
  var H = typeof HELPERS !== 'undefined' ? HELPERS : require('./helpers.js')
  var RED = H.RED, BLUE = H.BLUE, GREEN = H.GREEN, GREY = H.GREY, ORANGE = H.ORANGE, INK = H.INK
  var B = H.B, Q = H.Q, Q5 = H.Q5, OK = H.OK, UP = H.UP, cat = H.cat, rep = H.rep, add = H.add, lbl = H.lbl, num = H.num, fill = H.fill, svg = H.svg, node = H.node
  var cross = H.cross, stamp = H.stamp, slot = H.slot, think = H.think, ask = H.ask, expr = H.expr, item = H.item
  var S = []
  var M = {
    name: '植树问题', w: 340, rows: true, fs: 46,
    sit: ['知道全长，求几棵', '知道几棵，求多长', '马路两边都种'],
    mov: ['① 先求几段，再看两头', '② 知道棵数，先变成段数', '③ 两边都种，先算一边'],
    kw: [[0, 0.2], [1, 0], [2, 0]], kw2: [[0, '先求'], [1, '先变'], [2, '先算']]
  }
  /* ---------- 路边的东西（line = 路面的 y，东西站在路面上） ---------- */
  function c(cx, cy, w, h, html, at, o) { return svg(cx - w / 2, cy - h / 2, w, h, html, at, o || { anim: 'pop' }) }
  function flat(a) { return a.reduce(function (x, y) { return x.concat(y) }, []) }
  var K = 'stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"'
  var DR = {
    tree: '<path d="M44 62 L42 99 L58 99 L56 62Z" fill="#b98a45" ' + K + '/><path d="M50 4 C66 2 78 14 76 26 C90 32 90 54 74 60 C64 70 36 70 26 60 C10 54 10 32 24 26 C22 14 34 2 50 4Z" fill="#7cc46f" ' + K + '/><path d="M34 24 C38 16 46 14 52 16" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.5"/>',
    flag: '<path d="M30 6 L30 99" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/><path d="M32 10 C48 4 60 18 84 10 L84 46 C60 54 48 40 32 46Z" fill="#e8574a" ' + K + '/>',
    lamp: '<path d="M50 34 V97 M34 98 H66" stroke="' + INK + '" stroke-width="8" stroke-linecap="round"/><circle cx="50" cy="22" r="24" fill="#ffe48a" opacity="0.6"/><path d="M36 34 L40 10 H60 L64 34 Z" fill="#f5cf4a" ' + K + '/><path d="M34 10 H66" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/>',
    bin: '<path d="M22 32 H78 L72 97 H28 Z" fill="#8fc3b0" ' + K + '/><path d="M16 30 H84" stroke="' + INK + '" stroke-width="8" stroke-linecap="round"/><path d="M42 24 H58" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/><path d="M40 46 L42 84 M60 46 L58 84" stroke="' + INK + '" stroke-width="4"/>',
    house: '<rect x="14" y="6" width="72" height="93" fill="#f0d3a0" ' + K + '/><path d="M28 20 H42 V34 H28Z M58 20 H72 V34 H58Z M28 46 H42 V60 H28Z M58 46 H72 V60 H58Z" fill="#abc9ea" ' + K.replace('5"', '4"') + '/><path d="M42 99 V74 H58 V99" fill="#b98a45" ' + K + '/>',
    door: '<path d="M8 44 L50 8 L92 44" fill="#e8a0a0" ' + K + '/><rect x="16" y="42" width="68" height="57" fill="#fff3d6" ' + K + '/><path d="M38 99 V62 H62 V99" fill="#b98a45" ' + K + '/>'
  }
  function draw(k, x, yb, s, at, o) { return c(x, yb - s / 2, s, s, '<g transform="scale(' + s / 100 + ')">' + DR[k] + '</g>', at, Object.assign({ anim: 'pop' }, o || {})) }
  function ground(x0, x1, yb, at, o) { return H.line2(x0, yb, x1, yb, at, Object.assign({ color: '#b98a45', sw: 9 }, o || {})) }
  var SG = ['#abc9ea', '#f2c48a']
  /* 路面下面第 j 段的彩条，s 是写在彩条下面的字 */
  function seg(x1, x2, yb, j, s, at, o) {
    o = o || {}
    var w = x2 - x1 - 10
    return [c((x1 + x2) / 2, yb + 24, w, 30, '<rect x="3" y="3" width="' + (w - 6) + '" height="24" rx="8" fill="' + SG[j % 2] + '" stroke="' + INK + '" stroke-width="4"/>', at, { anim: 'fade', out: o.out })].concat(s ? [lbl((x1 + x2) / 2, yb + 72, s, GREY, at, { size: o.size || 42, out: o.out, glow: o.glow })] : [])
  }
  function px(x0, g, n) { return rep(n + 1, function (i) { return x0 + i * g }) }
  /* 一条路 n 段：k 东西，miss 不放的位置，t(i) 第 i 样的时刻，sg(j) 第 j 段的时刻（不写就没有），lab 段上的字 */
  function road(X, yb, k, s, o) {
    var n = X.length - 1, e = [ground(X[0] - 30, X[n] + 30, yb, o.at)]
    X.forEach(function (x, i) { if ((o.miss || []).indexOf(i) < 0) e.push(draw(k, x, yb, s, o.t(i), { glow: o.glow && o.glow(i), out: o.out })) })
    if (o.sg) rep(n, function (j) { e = e.concat(seg(X[j], X[j + 1], yb, j, typeof o.lab === 'function' ? o.lab(j) : o.lab, o.sg(j), { glow: o.sgGlow && o.sgGlow(j), size: o.size })) })
    return e
  }
  /* 围成一圈：m 样东西在圆周上，圆心 (cx, cy) 半径 r；段画成两种颜色的弧 */
  function ringPts(m, cx, cy, r) { return rep(m, function (i) { var a = Math.PI * 2 * i / m - Math.PI / 2; return [cx + r * Math.cos(a), cy + r * Math.sin(a)] }) }
  function ringArc(m, cx, cy, r, j, at, o) {
    var a = Math.PI * 2 * j / m - Math.PI / 2, b = Math.PI * 2 * (j + 1) / m - Math.PI / 2, R0 = r + 14
    return c(cx, cy, 2 * R0, 2 * R0, '<path ' + H.AP + ' d="M' + (R0 + r * Math.cos(a)) + ' ' + (R0 + r * Math.sin(a)) + ' A' + r + ' ' + r + ' 0 0 1 ' + (R0 + r * Math.cos(b)) + ' ' + (R0 + r * Math.sin(b)) + '" fill="none" stroke="' + ((o && o.color) || ['#6fa3dc', '#e9a253'][j % 2]) + '" stroke-width="16"/>', at, { draw: true, dur: (o && o.dur) || 0.35, out: o && o.out })
  }
  function pond(cx, cy, r, at, o) { return c(cx, cy, 2 * r + 12, 2 * r + 12, '<circle cx="' + (r + 6) + '" cy="' + (r + 6) + '" r="' + r + '" fill="' + ((o && o.fill) || '#cfe4f5') + '" stroke="' + INK + '" stroke-width="5"/>' + (o && o.fill ? '' : '<path d="M' + r * 0.6 + ' ' + r * 0.9 + ' q18 -14 36 0 t36 0 M' + r * 0.9 + ' ' + r * 1.25 + ' q18 -14 36 0 t36 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>'), at) }
  /* 0 开场 */
  S.push(H.opening('生活中的数学', '植树问题：四种种法', road(px(460, 250, 4), 770, 'tree', 190, { at: [0, 0.4], t: function (i) { return [0, 0.5 + i * 0.15] } }), { size: 110, say: '今天，我们来学植树问题：四种种^法！' }))

  /* 1 先想一想 */
  var X1 = px(420, 260, 4)
  S.push({ tag: '先想一想',
    beats: [
      B('小路长 20 米，每隔 5 米种一棵树，两头都种。', '小路，长^二十米，每隔五米，种^一棵树，两头都种^。', Q),
      B('要种几棵？小明说：20 ÷ 5 = 4 棵！', '要种^几棵？小明马上说：二十除以五，等于四，四棵！'),
      B('真的吗？种一种，数一数：1、2、3、4、5！', '真的吗？种^下去，数^一数^：一，二，三，四，五！'),
      B('是 5 棵！那算出来的 4，是什么呢？', '是五棵！那，算出来的四，是什么呢？', { pitch: '+5Hz', pause: 0.6 })],
    els: cat([lbl(960, 230, '小路长 20 米，每隔 5 米种一棵，两头都种', INK, [0, 0.2], { size: 56 })], road(X1, 560, 'tree', 180, { at: [0, 0.3], t: function (i) { return [2, ['一，#2', '二，', '三，', '四，', '五！'][i]] } }), X1.map(function (x, i) { return num(x, 620, String(i + 1), RED, [2, ['一，#2', '二，', '三，', '四，', '五！'][i]], 60) }),
      [item('kid0', 560, 770, 150, [1, '小明']), lbl(960, 770, '20 ÷ 5 = 4，4 棵！', BLUE, [1, '二十'], { size: 62 }), stamp(1480, 780, '是 5 棵', [3, '五棵'], { size: 72 })]) })

  /* 2 地图 */
  S.push({ tag: '今天学什么',
    beats: [B('求几棵：先求几段，再看两头；', '知道全长^，求几棵：先求几段，再看两头；'), B('知道几棵：先变成段数；', '知道几棵：先变成段数~；'), B('两边都种：先算一边。', '马路两边都种^：先算一边。', { pause: 0.4 })],
    els: H.map(M, 0, false) })

  /* 3 第一招 */
  var X3 = px(420, 270, 4)
  S.push({ tag: '第一招 | 先求几段，再看两头',
    beats: [
      B('第一招：先求几段，再看两头。', '第一招：先求几段，再看两头。'),
      B('20 米里有几个 5 米？20 ÷ 5 = 4 段！', '二十米里，有几个五米？二十除以五，等于四，是四段路！'),
      B('再看两头：两头都种。', '再看两头：两头都种^。'),
      B('每段后面跟一棵，4 棵；', '每一段，后面跟着一棵，四棵；'),
      B('开头还多出一棵！4 + 1 = 5 棵！', '开头，还多出一棵！四加一，等于五棵！', OK),
      B('两头都种，棵数 = 段数 + 1。', '两头都种^，棵数~，就是段数~加一。', { pause: 0.4 })],
    els: cat([lbl(960, 215, '长 20 米，每隔 5 米一棵', INK, [0, 0.2], { size: 54 })], road(X3, 500, 'tree', 190, { at: [0, 0.2], t: function (i) { return i ? [3, '跟着', (i - 1) * 0.3] : [4, '开头'] }, glow: function (i) { return i ? undefined : [4, '多出'] }, sg: function (j) { return [1, '二十除', j * 0.3] }, lab: function (j) { return '第 ' + (j + 1) + ' 段' } }),
      expr('20 ÷ 5 = 4', 620, 690, 84, [1, '二十除'], { at: { 4: [1, '四，是'] }, color: { 4: BLUE } }), [lbl(880, 692, '段', BLUE, [1, '四段'], { size: 58 })], expr('4 + 1 = 5', 1230, 690, 84, [4, '四加'], { at: { 4: [4, '五棵'] }, color: { 0: BLUE, 4: RED } }), [lbl(1460, 692, '棵', RED, [4, '五棵'], { size: 58 }), stamp(960, 825, '两头都种：棵数 = 段数 + 1', [5, 0.1], { size: 62 })]) })

  /* 4 都不种、种一头 */
  var X4 = px(330, 200, 4)
  S.push({ tag: '第一招 | 两头是什么？',
    beats: [
      B('要是两头都是楼呢？紧挨着楼，不种树！', '要是，两头都是楼呢？紧挨^着楼的地方，不种^树！', UP),
      B('树只在中间：4 − 1 = 3 棵。', '树，只在中间：四减一，等于三棵。', { pause: 0.4 }),
      B('要是一头是家门口，不种；另一头要种，', '要是，一头是家门口，不种^；另一头，要种^，'),
      B('一段正好跟一棵：4 段，就是 4 棵！', '一段，正好跟着一棵：四段，就是四棵！', OK)],
    els: cat([draw('house', X4[0] - 40, 420, 190, [0, 0.2]), draw('house', X4[4] + 40, 420, 190, [0, 0.4])], road(X4, 420, 'tree', 140, { at: [0, 0.2], miss: [0, 4], t: function (i) { return [1, '中间', (i - 1) * 0.2] }, sg: function () { return [0, 0.4] } }), [draw('door', X4[0] - 20, 760, 170, [2, '家门'])], road(X4, 760, 'tree', 140, { at: [2, 0], miss: [0], t: function (i) { return [3, '跟着', (i - 1) * 0.2] }, sg: function () { return [2, 0.2] } }),
      [lbl(1520, 270, '两头都不种', INK, [0, '不'], { size: 56 }), lbl(1520, 610, '只种一头', INK, [2, '另一'], { size: 56 })], expr('4 − 1 = 3', 1520, 375, 88, [1, '四减'], { at: { 4: [1, '三棵'] }, color: { 0: BLUE, 4: RED } }), [stamp(1520, 725, '和段数一样：4 棵', [3, '四棵'], { size: 54 })]) })

  /* 5 围一圈 */
  var P5 = ringPts(4, 1010, 560, 190)
  S.push({ tag: '第一招 | 围成一圈',
    beats: [
      B('要是把路弯过来，围成一圈呢？', '要是，把这条路弯过来，围成一圈呢？'),
      B('头和尾接上了，两棵变成一棵！', '头和尾，接上了，两棵，变成了一棵！', UP),
      B('一段还是跟一棵：4 段，也是 4 棵！', '一段，还是跟着一棵：四段，也是四棵！', OK),
      B('一头、一圈，棵数都和段数一样。', '种^一头，围一圈，棵数~都和段数~一样。', { pause: 0.4 })],
    els: cat(rep(4, function (j) { return ringArc(4, 1010, 560, 190, j, [0, '围成', j * 0.3]) }), P5.map(function (p, i) { return draw('tree', p[0], p[1] + 34, 150, i ? [0, '围成', i * 0.3] : [0, '围成', 1.2], { glow: i ? undefined : [1, '一棵'] }) }),
      road(px(130, 130, 4), 420, 'tree', 100, { at: [0, 0.2], t: function () { return [0, 0.2] }, sg: function () { return [0, 0.2] } }), [lbl(130, 280, '头', RED, [1, 0], { size: 52 }), lbl(650, 280, '尾', RED, [1, 0.2], { size: 52 }), lbl(1010, 205, '头和尾接上了', RED, [1, '接上'], { size: 46 }), lbl(1540, 400, '4 段', BLUE, [2, '四段'], { size: 66 }), lbl(1540, 500, '4 棵', RED, [2, '四棵'], { size: 66 }), stamp(1540, 650, '一样多', [3, '一样'], { size: 72 })]) })

  /* 6 比一比 */
  function mini(k, x, yb) {
    var X = px(x, 95, 4), miss = { dou: [], bu: [0, 4], yi: [0] }[k]
    return road(X, yb, 'tree', 88, { at: 0, miss: miss, t: function () { return 0 } }).concat(miss.map(function (i) { return draw('house', X[i], yb, 80, 0) }))
  }
  var P6 = ringPts(4, 450, 760, 62)
  S.push({ tag: '第一招 | 四种比一比',
    beats: [
      B('四种种法，都先求段数，再看两头：', '四种种^法，都先求段数~，再看两头：'),
      B('都种，加 1；都不种，减 1；', '都种^，加一；都不种^，减一；'),
      B('一头、一圈，一样多。', '种^一头，围一圈，一样多。', { pause: 0.4 }),
      B('那都种比都不种，多几棵？多 2 棵！', '那，两头都种^，比两头都不种^，多几棵？五减三，多两棵！', OK)],
    els: cat(mini('dou', 260, 300), mini('bu', 260, 450), mini('yi', 260, 600), rep(4, function (j) { return ringArc(4, 450, 760, 62, j, 0, { dur: 0.01 }) }), P6.map(function (p) { return draw('tree', p[0], p[1] + 16, 66, 0) }),
      [['两头都种', '段数 + 1', '5 棵', [1, '加一']], ['两头都不种', '段数 − 1', '3 棵', [1, '减一']], ['只种一头', '一样多', '4 棵', [2, 0]], ['围成一圈', '一样多', '4 棵', [2, '围一']]].map(function (r, i) { var y = 262 + i * 152; return [lbl(880, y, r[0], INK, [0, 0.2 + i * 0.1], { size: 54 }), node(1240, y, 320, r[1], [RED, BLUE, GREEN, GREEN][i], r[3], { size: 54 }), lbl(1540, y, r[2], RED, r[3], { size: 58, glow: i < 2 ? [3, i ? '减三' : '五减'] : undefined })] }).reduce(function (a, b) { return a.concat(b) }, []), [stamp(1740, 335, '多 2 棵', [3, '两棵'], { size: 50 })]) })

  /* 7 你来试 */
  var X7 = px(300, 220, 6)
  S.push({ tag: '第一招 | 你来试',
    beats: [
      B('你来试：两栋楼相距 24 米，每隔 4 米种一棵，', '你来试：两栋楼，相距二十四米，在中间种^一排树，每隔四米一棵，', Q),
      B('紧挨着楼不种，要种几棵？', '紧挨^着楼的地方不种^，要种^几棵？', Q5),
      B('先求几段：24 ÷ 4 = 6 段；', '先求几段：二十四除以四，等于六段；'),
      B('两头是楼，都不种，减 1；', '再看两头：两头是楼，都不种^，要减一；'),
      B('6 − 1 = 5，种 5 棵！', '六减一，等于五，种^五棵！', OK)],
    els: cat([draw('house', X7[0] - 60, 590, 210, [0, 0.2]), draw('house', X7[6] + 60, 590, 210, [0, 0.4]), lbl(800, 235, '两栋楼相距 24 米，每隔 4 米种一棵', INK, [0, 0.2], { size: 56 }), lbl(800, 325, '紧挨着楼不种，要种几棵？', RED, [1, 0], { size: 56 }), slot('a7', 1470, 278, [1, 0], 145), think('a7', [1, '几棵', 0.4]), fill('a7', [4, '五棵'], '5'), lbl(960, 640, '相距 24 米', BLUE, [0, '二十四'], { size: 46, out: [2, 0] })],
      road(X7, 590, 'tree', 170, { at: [0, 0.3], miss: [0, 6], t: function (i) { return [4, '等于', (i - 1) * 0.15] }, sg: function (j) { return [2, '二十四', j * 0.2] }, lab: '4 米' }), expr('24 ÷ 4 = 6', 560, 790, 84, [2, '二十四'], { at: { 4: [2, '六段'] }, color: { 4: BLUE } }), [lbl(800, 792, '段', BLUE, [2, '六段'], { size: 56 })], expr('6 − 1 = 5', 1180, 790, 84, [4, 0.1], { at: { 4: [4, '于五'] }, color: { 0: BLUE, 4: RED } }), [stamp(1570, 790, '5 棵', [4, '五棵'], { size: 74 })]) })

  S.push(H.mapScene(M, 1, '第一招学会了！要是先告诉你棵数呢？', '第一招学会了！要是，先告诉你有几棵呢？'))

  /* 9 第二招：全长 */
  var X9 = px(360, 240, 5)
  S.push({ tag: '第二招 | 知道棵数，先变成段数',
    beats: [
      B('小路一边种了 6 棵树，两头都种了，', '小路的一边，种^了六棵树，两头都种^了，', Q),
      B('每两棵相距 4 米，小路长几米？', '每两棵，相距四米，小路，长^几米？', Q),
      B('第二招：先把棵数变成段数！', '第二招：先把棵数~，变成段数~！'),
      B('两头都种，段数少 1：6 − 1 = 5 段；', '两头都种^，倒^过来，要减一：六减一，等于五段；'),
      B('每段 4 米，5 段：4 × 5 = 20 米！', '每段四米，有五段：四乘五，等于二十米！', OK),
      B('小心：别用 4 × 6，那是 6 段！', '小心：别用四乘六，那就成了六段！', { pause: 0.4 })],
    els: cat([lbl(960, 225, '6 棵树，两头都种，相距 4 米，小路长几米？', INK, [0, 0.2], { size: 54 })], road(X9, 500, 'tree', 180, { at: [0, 0.2], t: function (i) { return [0, '六棵', i * 0.12] }, sg: function (j) { return j ? [3, '六减', j * 0.25] : [1, '相距'] }, lab: '4 米' }),
      expr('6 − 1 = 5', 560, 680, 84, [3, '六减'], { at: { 4: [3, '五段'] }, color: { 4: BLUE } }), [lbl(780, 682, '段', BLUE, [3, '五段'], { size: 56 })], expr('4 × 5 = 20', 1190, 680, 84, [4, '四乘'], { at: { 4: [4, '二十'] }, color: { 2: BLUE, 4: RED } }), [lbl(1460, 682, '米', RED, [4, '二十'], { size: 56 }), lbl(720, 820, '4 × 6 = 24', GREY, [5, '四乘'], { size: 64 }), cross(960, 820, [5, '那就'], 80), lbl(1290, 820, '6 是棵数，不是段数', RED, [5, '那就'], { size: 52 })]) })

  /* 10 求间隔 */
  var X10 = px(330, 210, 6)
  S.push({ tag: '第二招 | 求隔几米',
    beats: [
      B('两栋楼相距 18 米，中间种了 5 棵树，', '两栋楼，相距十八米，中间，种^了五棵树，', Q),
      B('距离都一样，每隔几米种一棵？', '相邻的距离，都一样，每隔几米，种^一棵？', Q),
      B('两头是楼，没种，段数多 1：5 + 1 = 6 段；', '两头是楼，没种^，段就多一个：五加一，等于六段；'),
      B('18 米平均分成 6 段：18 ÷ 6 = 3 米！', '十八米，平均分成六段：十八除以六，等于三米！', OK),
      B('求全长、求间隔，用的都是段数！', '求全长^，求间隔，用的都是段数~！', { pitch: '+5Hz', pause: 0.4 })],
    els: cat([draw('house', X10[0] - 55, 510, 200, [0, 0.2]), draw('house', X10[6] + 55, 510, 200, [0, 0.4]), lbl(960, 225, '相距 18 米，中间种了 5 棵，每隔几米一棵？', INK, [0, 0.2], { size: 54 })], road(X10, 510, 'tree', 160, { at: [0, 0.3], miss: [0, 6], t: function (i) { return [0, '五棵', (i - 1) * 0.12] }, sg: function (j) { return [2, '五加', j * 0.18] }, lab: function (j) { return '第 ' + (j + 1) + ' 段' }, size: 38 }),
      expr('5 + 1 = 6', 560, 690, 84, [2, '五加'], { at: { 4: [2, '六段'] }, color: { 4: BLUE } }), [lbl(780, 692, '段', BLUE, [2, '六段'], { size: 56 })], expr('18 ÷ 6 = 3', 1190, 690, 84, [3, '十八除'], { at: { 4: [3, '三米'] }, color: { 2: BLUE, 4: RED } }), [lbl(1440, 692, '米', RED, [3, '三米'], { size: 56 }), stamp(960, 825, '求全长、求间隔，都用段数', [4, '用的'], { size: 60 })]) })

  /* 11 你来试 */
  var P11 = ringPts(8, 470, 560, 210)
  S.push({ tag: '第二招 | 你来试',
    beats: [
      B('你来试：圆形水池边种了 8 棵柳树，', '你来试：圆形水池，边上一圈，种^了八棵柳树，', Q),
      B('每两棵相距 3 米，水池一圈长几米？', '每两棵，相距三米，水池一圈，长^几米？', Q5),
      B('围成一圈，段数和棵数一样，8 段；', '围成一圈，段数~和棵数~一样，八段；'),
      B('3 × 8 = 24，一圈长 24 米！', '三乘八，等于二十四，一圈，长^二十四米！', OK)],
    els: cat([pond(470, 560, 175, [0, 0.2])], rep(8, function (j) { return ringArc(8, 470, 560, 210, j, [2, '围成', j * 0.2]) }), P11.map(function (p, i) { return draw('tree', p[0], p[1] + 28, 120, [0, '八棵', i * 0.08]) }), [lbl(612, 290, '3 米', RED, [1, '三米'], { size: 48 }), lbl(1370, 260, '8 棵，每两棵相距 3 米', INK, [1, 0], { size: 56 }), lbl(1370, 345, '一圈长几米？', RED, [1, '水池'], { size: 58 }), slot('a11', 1370, 480, [1, '水池'], 180), think('a11', [1, '几米', 0.4]), fill('a11', [3, '十四，'], '24'), lbl(1370, 645, '围成一圈：8 棵，8 段', BLUE, [2, '一样'], { size: 58 })], expr('3 × 8 = 24', 1370, 770, 92, [3, 0.1], { at: { 4: [3, '十四，'] }, color: { 2: BLUE, 4: RED } })) })

  S.push(H.mapScene(M, 2, '第二招也学会了！马路两边都种呢？', '第二招也学会了！要是，马路两边都种^呢？'))

  /* 13 第三招 */
  var X13 = px(300, 215, 5)
  function two(k, s, at, t1, t2, sg, lab) {
    return cat([svg(X13[0] - 60, 420, 5 * 215 + 120, 170, '<rect x="0" y="0" width="1195" height="170" fill="#d5d2cc"/><path d="M20 85 H1180" stroke="#fffaf0" stroke-width="9" stroke-dasharray="46 32"/>', at, { anim: 'fade' })], X13.map(function (x, i) { return draw(k, x, 420, s, t1(i)) }), X13.map(function (x, i) { return draw(k, x, 590 + s * 0.98, s, t2(i)) }), sg ? rep(5, function (j) { return lbl((X13[j] + X13[j + 1]) / 2, 385, lab, BLUE, sg(j), { size: 40 }) }) : [])
  }
  S.push({ tag: '第三招 | 两边都种，先算一边',
    beats: [
      B('马路长 20 米，两边都种，每隔 4 米一棵，', '马路，长^二十米，两边都种^树，每隔四米一棵，', Q),
      B('两头都种，一共几棵？', '两头也都种^，一共要种^几棵？', Q),
      B('第三招：先算一边！', '第三招：先算一边！', UP),
      B('20 ÷ 4 = 5 段，5 + 1 = 6 棵；', '二十除以四，等于五段；五加一，等于六棵；'),
      B('另一边一模一样：6 × 2 = 12 棵！', '另一边，一模一样：六乘二，等于十二棵！', OK),
      B('加 1，每一边都要加！', '记住：加一，每一边，都要加！', { pause: 0.4 })],
    els: cat(two('tree', 145, [0, 0.2], function (i) { return [3, '六棵', i * 0.1] }, function (i) { return [4, '另一', i * 0.1] }, function (j) { return [3, '二十', j * 0.15] }, '4 米'), [lbl(960, 225, '长 20 米，两边都种，每隔 4 米一棵，两头都种', INK, [0, 0.2], { size: 52 }), lbl(1640, 330, '先算一边', RED, [2, '先算'], { size: 56 })], expr('20 ÷ 4 = 5', 1640, 440, 58, [3, 0.1], { color: { 4: BLUE } }), expr('5 + 1 = 6', 1640, 525, 58, [3, '五加'], { color: { 0: BLUE } }), expr('6 × 2 = 12', 1640, 640, 68, [4, '六乘'], { at: { 4: [4, '十二'] }, color: { 4: RED } }), [stamp(1640, 770, '12 棵', [4, '十二'], { size: 70 }), lbl(838, 850, '加 1，每一边都要加', RED, [5, '每一'], { size: 58 })]) })

  /* 14 你来试 */
  var X14 = px(330, 200, 6)
  S.push({ tag: '第三招 | 你来试',
    beats: [
      B('你来试：马路两边都装路灯，两头都装，', '你来试：马路两边，都装了路灯，两头都装了，', Q),
      B('一共 14 盏，每隔 5 米一盏，路长几米？', '一共十四盏，每隔五米一盏，马路，长^几米？', Q5),
      B('先求一边：14 ÷ 2 = 7 盏；', '先求一边：十四除以二，等于七盏；'),
      B('再变成段数：7 − 1 = 6 段；', '再变成段数~：七减一，等于六段；'),
      B('5 × 6 = 30，马路长 30 米！', '五乘六，等于三十，马路，长^三十米！', OK)],
    els: cat([lbl(700, 235, '两边都装、两头都装，一共 14 盏', INK, [0, 0.2], { size: 54 }), lbl(700, 325, '每隔 5 米一盏，马路长几米？', RED, [1, '每隔'], { size: 56 }), slot('a14', 1450, 290, [1, '马路'], 175), think('a14', [1, '几米', 0.4]), fill('a14', [4, '三十，'], '30')], [svg(260, 555, 1340, 130, '<rect x="0" y="0" width="1340" height="130" fill="#d5d2cc"/><path d="M20 65 H1320" stroke="#fffaf0" stroke-width="8" stroke-dasharray="46 32"/>', [0, 0.2], { anim: 'fade' })],
      [draw('lamp', 300, 555, 150, [0, '路灯']), draw('lamp', 1560, 555, 150, [0, '路灯', 0.2])], X14.map(function (x, i) { return i === 0 || i === 6 ? null : draw('lamp', 300 + i * 210, 555, 150, [2, '七盏', i * 0.1]) }).filter(Boolean), rep(6, function (j) { return lbl(405 + j * 210, 480, '5 米', BLUE, [3, '七减', j * 0.12], { size: 42 }) }),
      expr('14 ÷ 2 = 7', 480, 790, 76, [2, '十四'], { at: { 4: [2, '七盏'] } }), expr('7 − 1 = 6', 960, 790, 76, [3, '七减'], { at: { 4: [3, '六段'] }, color: { 4: BLUE } }), expr('5 × 6 = 30', 1440, 790, 76, [4, 0.1], { at: { 4: [4, '三十'] }, color: { 2: BLUE, 4: RED } }), [lbl(480, 862, '一边几盏', GREY, [2, 0.2], { size: 42 }), lbl(960, 862, '几段', GREY, [3, 0.2], { size: 42 }), lbl(1440, 862, '全长', GREY, [4, 0.2], { size: 42 })]) })

  S.push(H.mapScene(M, 3, '三招都学会了！来个挑战！', '三招都学会了！来个挑战！'))

  /* 16 挑战 */
  S.push({ tag: '挑战 | 这次用哪一招？',
    beats: [
      B('挑战：马路长 24 米，两边都插彩旗，', '挑战：马路，长^二十四米，两边都插彩旗，', Q),
      B('两头都没插，一共 10 面，每隔几米一面？', '两头都没插，一共十面，每隔几米，插一面？', Q5),
      B('第三招：先看一边，10 ÷ 2 = 5 面；', '先用第三招，看一边：十除以二，等于五面；'),
      B('第二招：变成段数，都没插，5 + 1 = 6 段；', '再用第二招，变成段数~：两头都没插，五加一，六段；'),
      B('24 ÷ 6 = 4，每隔 4 米插一面！', '二十四除以六，等于四，每隔四米，插一面！', OK)],
    els: cat([lbl(700, 235, '长 24 米，两边都插，两头都没插，一共 10 面', INK, [0, 0.2], { size: 50 }), lbl(700, 325, '每隔几米插一面？', RED, [1, '每隔'], { size: 58 }), slot('a16', 1500, 290, [1, '每隔'], 175), think('a16', [1, '一面', 0.4]), fill('a16', [4, '四，每'], '4'), svg(260, 555, 1340, 130, '<rect x="0" y="0" width="1340" height="130" fill="#d5d2cc"/><path d="M20 65 H1320" stroke="#fffaf0" stroke-width="8" stroke-dasharray="46 32"/>', [0, 0.2], { anim: 'fade' })],
      [1, 2, 3, 4, 5].map(function (i) { return draw('flag', 300 + i * 210 + 12, 555, 130, [2, '五面', i * 0.1]) }), [0, 6].map(function (i) { return cross(300 + i * 210, 505, [1, '没插'], 64) }), rep(6, function (j) { return lbl(405 + j * 210, 410, '第 ' + (j + 1) + ' 段', BLUE, [3, '五加', j * 0.12], { size: 40 }) }),
      expr('10 ÷ 2 = 5', 480, 790, 76, [2, '十除'], { at: { 4: [2, '五面'] } }), expr('5 + 1 = 6', 960, 790, 76, [3, '五加'], { at: { 4: [3, '六段'] }, color: { 4: BLUE } }), expr('24 ÷ 6 = 4', 1440, 790, 76, [4, 0.1], { at: { 4: [4, '四，每'] }, color: { 2: BLUE, 4: RED } }), [lbl(480, 862, '一边几面', GREY, [2, 0.2], { size: 42 }), lbl(960, 862, '几段', GREY, [3, 0.2], { size: 42 }), lbl(1440, 862, '隔几米', GREY, [4, 0.2], { size: 42 })]) })

  S.push(H.chant([['全长除以间隔长，除出来的是段数；', '全长^，除以间隔长^；除出来的，是段数~；'], ['两头都种加上一，都不种就减去一；', '两头都种^，加上一；都不种^，就减去一；'], ['一头一圈正相等。', '一头，一圈，正相等。']]))
  S.push(H.ending(M, [['想一想：水池一圈 40 米，每隔 5 米种一棵柳树，', '想一想：圆形水池，一圈四十米，每隔五米，种^一棵柳树，', '圆形水池一圈 40 米，每隔 5 米种一棵柳树'], ['每两棵中间再放 2 盆花，一共几盆花？', '每两棵柳树中间，再放两盆花，一共放几盆花？', '每两棵中间放 2 盆花，一共几盆？']]))

  S.cover = H.cover('生活中的数学', '植树问题：四种种法', '先求几段，再看两头', cat(road(px(360, 300, 4), 730, 'tree', 210, { at: 0, t: function () { return 0 }, sg: function () { return 0 }, lab: '5 米', size: 50 })))
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
