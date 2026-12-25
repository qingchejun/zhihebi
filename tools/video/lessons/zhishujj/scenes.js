/* 二上 27 植树问题（进阶） · 讲解视频分镜（2026-12-25，method 四招，招名和口诀照讲解页；拆题笔记 docs/l2/二上-27-植树进阶.md）
 * 先想一想：正方形每边 5 棵，数出来 16 棵，不是 20。
 * 第一招 5 − 1 = 4，4 × 4 = 16；倒过来 三角形 12 盆每边 5 盆；你来试 边长 12 米隔 3 米 16 盆。
 * 第二招 24 人每排 4 人隔 2 米 10 米；5 辆卡车 6 米空 2 米 38 米；你来试 4 张纸条粘成 30 厘米叠 2 厘米，每张 9 厘米。
 * 第三招 5 棵柳树中间 3 盆 12 盆；你来试 4 栋楼相距 20 米隔 5 米 9 棵。
 * 第四招 3 米和 4 米在 12 米碰上；36 米的路 4 处；你来试 木棒 14 厘米锯 7 段。
 * 挑战：湖边一圈 6 棵树、每段 3 株月季，一共 24。拓展：lesson.think，只问不答。
 * 本课画法：road() / seg() / ringArc() / draw() 同 zhishu2；sq() 正方形边上的点、rank() 一排小朋友、truck() 卡车、strip() 纸条、spots() + nums() 路上按米数摆东西和写数。 */
var SCENES = (function () {
  var H = typeof HELPERS !== 'undefined' ? HELPERS : require('./helpers.js')
  var RED = H.RED, BLUE = H.BLUE, GREEN = H.GREEN, GREY = H.GREY, ORANGE = H.ORANGE, INK = H.INK
  var B = H.B, Q = H.Q, Q5 = H.Q5, OK = H.OK, UP = H.UP, cat = H.cat, rep = H.rep, add = H.add, lbl = H.lbl, num = H.num, fill = H.fill, svg = H.svg, node = H.node
  var cross = H.cross, stamp = H.stamp, slot = H.slot, think = H.think, expr = H.expr, item = H.item
  var S = []
  var M = {
    name: '植树问题（进阶）', w: 480, rows: true, fs: 46,
    sit: ['沿着边种，角上都有', '队伍、纸条有多长', '每两棵中间再放', '两种间隔碰一起'],
    mov: ['① 角上的树只算一次', '② 先求几排，再求多长', '③ 一层一层算', '④ 两样都列出来，找一样的'],
    kw: [[0, 0.2], [1, 0], [2, 0], [3, 0]], kw2: [[0, '角上'], [1, '先求'], [2, '一层'], [3, '两样']]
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
  /* 正方形四条边上的点：每边 n 棵，左上角 (x, y)，边长 L；顺时针，从左上角起 */
  function sq(n, x, y, L) {
    var g = L / (n - 1), P = []
    ;[[0, 0, 1, 0], [L, 0, 0, 1], [L, L, -1, 0], [0, L, 0, -1]].forEach(function (d) { for (var i = 0; i < n - 1; i++) P.push([x + d[0] + d[2] * i * g, y + d[1] + d[3] * i * g]) })
    return P
  }
  function box(x, y, w, h, at, o) { return svg(x - 5, y - 5, w + 10, h + 10, '<rect x="5" y="5" width="' + w + '" height="' + h + '" fill="' + ((o && o.fill) || '#e6eed2') + '" stroke="#b98a45" stroke-width="8"/>', at, { anim: 'fade', out: o && o.out }) }
  function pot(x, yb, s, at, o) { return item('flower', x, yb - s * 0.46, s, at, o) }
  var CC = ['#3f7fc4', '#d9443a', '#3d9a5c', '#e09a2b']
  /* 一排小朋友（竖着站 k 个），x 是这一排的位置 */
  function rank(k, x, y, g, color, at, o) {
    return c(x, y, g, k * g, rep(k, function (i) { var X = g / 2, Y = (i + 0.5) * g; return '<path d="M' + (X - g * 0.33) + ' ' + (Y + g * 0.44) + ' C' + (X - g * 0.33) + ' ' + (Y + g * 0.1) + ' ' + (X + g * 0.33) + ' ' + (Y + g * 0.1) + ' ' + (X + g * 0.33) + ' ' + (Y + g * 0.44) + 'Z" fill="' + color + '" stroke="' + INK + '" stroke-width="3.5"/><circle cx="' + X + '" cy="' + (Y - g * 0.12) + '" r="' + g * 0.24 + '" fill="#f8dcbc" stroke="' + INK + '" stroke-width="3.5"/>' }).join(''), at, Object.assign({ anim: 'pop' }, o || {}))
  }
  function truck(x, yb, w, at) { return c(x, yb - w * 0.3, w, w * 0.6, '<g transform="scale(' + w / 100 + ')"><rect x="4" y="6" width="60" height="38" rx="4" fill="#abc9ea" stroke="' + INK + '" stroke-width="3.5"/><path d="M64 18 H82 L96 32 V44 H64 Z" fill="#f2b8a0" stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round"/><circle cx="22" cy="47" r="9" fill="#fffaf0" stroke="' + INK + '" stroke-width="4"/><circle cx="78" cy="47" r="9" fill="#fffaf0" stroke="' + INK + '" stroke-width="4"/></g>', at) }
  /* 路上的位置：0 米在 x0，一米 u；东西在 A 里的米数上 */
  function spots(A, x0, u, k, yb, s, at, o) { return A.map(function (m, i) { return draw(k, x0 + m * u, yb, s, at(i, m), { glow: o && o.glow && o.glow(m) }) }) }
  function nums(A, x0, u, y, color, at, o) { return A.map(function (m, i) { return num(x0 + m * u, y, String(m), color, at(i, m), (o && o.size) || 48, { glow: o && o.glow && o.glow(m) }) }) }
  function mult(a, L) { var r = []; for (var x = 0; x <= L; x += a) r.push(x); return r }

  /* 0 开场 */
  S.push(H.opening('生活中的数学 · 进阶', '植树问题（进阶）', cat([box(805, 520, 310, 310, [0, 0.3])], sq(5, 805, 520, 310).map(function (p, i) { return draw('tree', p[0], p[1] + 32, 70, [0, 0.4 + i * 0.05]) })), { size: 120, say: '今天，我们来学植树问题的进阶！', sub: '今天，我们来学植树问题（进阶）！' }))

  /* 1 先想一想 */
  var P1 = sq(5, 420, 330, 430)
  S.push({ tag: '先想一想',
    beats: [
      B('正方形操场，每边 5 棵树，四个角都有。', '正方形操场，每边都有五棵树，四个角上，都种^了。', Q),
      B('一共几棵？有人说：5 × 4 = 20 棵！', '一共有几棵？有人说：五乘四，二十棵！'),
      B('数一数：1、2、3……只有 16 棵！', '真的吗？围着操场，数^一圈：一，二，三，一直数^到，十六棵！', { pitch: '+5Hz' }),
      B('多算的 4 棵，跑到哪儿去了？', '多算的四棵，跑到哪儿去了呢？', { pitch: '+5Hz', pause: 0.5 })],
    els: cat([box(420, 330, 430, 430, [0, 0.2])], P1.map(function (p, i) { return draw('tree', p[0], p[1] + 44, 96, [0, 0.4 + i * 0.05]) }), P1.map(function (p, i) { var out = p[1] === 330 ? [0, -72] : p[0] === 850 ? [70, 0] : p[1] === 760 ? [0, 74] : [-70, 0]; return num(p[0] + out[0], p[1] + out[1], String(i + 1), RED, i < 3 ? [2, ['一，#2', '二，', '三，'][i]] : [2, '一直', (i - 3) * 0.09], 42) }),
      [lbl(1380, 330, '每边 5 棵，四个角都有', INK, [0, '每边'], { size: 58 }), lbl(1380, 470, '5 × 4 = 20 棵？', BLUE, [1, '五乘'], { size: 66 }), stamp(1380, 620, '只有 16 棵', [2, '十六'], { size: 74 }), lbl(1380, 780, '多算的 4 棵在哪儿？', RED, [3, 0], { size: 58 })]) })

  /* 2 地图 */
  S.push({ tag: '今天学什么',
    beats: [B('沿着边种：角上的树只算一次；', '沿着边种^：角上的树，只算一次；'), B('问队伍、纸条多长：先求几排，再求多长；', '问队伍，纸条有多长^：先求几排，再求多长^；'), B('每两棵中间再放：一层一层算；', '每两棵中间，再放东西：一层一层算；'), B('两种间隔：都列出来，找一样的。', '两种间隔，碰到一起：两样都列出来，找一样的。', { pause: 0.4 })],
    els: H.map(M, 0, false) })

  /* 3 第一招 */
  var P3 = sq(5, 330, 300, 460)
  S.push({ tag: '第一招 | 角上的树只算一次',
    beats: [
      B('看这个角：上边数了它，右边也数了它！', '看这个角：上面这条边，数^了它，右边这条边，也数^了它！'),
      B('四个角，每个角都多算了一次！', '四个角，每个角，都多算了一次！', UP),
      B('第一招：角上的树只算一次。', '第一招：角上的树，只算一次。'),
      B('每边从这个角开始，不管下一个角：', '每条边，从这个角开始，不管下一个角：'),
      B('5 − 1 = 4，每边只管 4 棵；', '五减一，每边，只管四棵；'),
      B('4 × 4 = 16，一共 16 棵！', '四乘四，等于十六，一共十六棵！', OK)],
    els: cat([box(330, 300, 460, 460, [0, 0.1])], P3.map(function (p, i) { return draw('tree', p[0], p[1] + 46, 100, [0, 0.1], { glow: i === 4 ? [0, '这个'] : i % 4 === 0 ? [1, '每个'] : undefined }) }), [H.pill(560, 300, 590, 130, CC[0], [0, '上面'], false, { out: [2, 0] }), H.pill(790, 530, 130, 590, CC[1], [0, '右边'], false, { out: [2, 0] })],
      [[P3[0], P3[3], 0], [P3[4], P3[7], 1], [P3[8], P3[11], 2], [P3[12], P3[15], 3]].map(function (q, i) { var a = q[0], b = q[1]; return H.pill((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.abs(a[0] - b[0]) + 112, Math.abs(a[1] - b[1]) + 112, CC[i], i ? [5, 0.15 + i * 0.25] : [3, '开始']) }),
      [lbl(1370, 300, '每个角，两条边都数了它', RED, [1, 0], { size: 56 })], expr('5 − 1 = 4', 1370, 440, 92, [4, 0.1], { at: { 4: [4, '四棵'] }, color: { 4: BLUE } }), expr('4 × 4 = 16', 1370, 580, 92, [5, 0.1], { at: { 3: [5, '等于'], 4: [5, '十六'] }, color: { 0: BLUE, 4: RED } }), [stamp(1370, 740, '一共 16 棵', [5, '十六棵'], { size: 76 })]) })

  /* 4 倒过来 */
  var T4 = [[560, 270], [840, 750], [280, 750]], P4 = []
  T4.forEach(function (a, i) { var b = T4[(i + 1) % 3]; for (var j = 0; j < 4; j++) P4.push([a[0] + (b[0] - a[0]) * j / 4, a[1] + (b[1] - a[1]) * j / 4]) })
  S.push({ tag: '第一招 | 倒过来求每边',
    beats: [
      B('倒过来：三角形花坛一圈摆了 12 盆花，', '倒^过来：三角形花坛，一圈摆了十二盆花，', Q),
      B('三个角上都有，每边一样多，每边几盆？', '三个角上都有，每边一样多，每边有几盆？', Q),
      B('先分给 3 条边：12 ÷ 3 = 4 盆；', '先平均分给三条边：十二除以三，等于四盆；'),
      B('这样每边少一个角，要加回来：', '可是，每条边，都少了一头的角，要加回来：'),
      B('4 + 1 = 5，每边 5 盆！', '四加一，等于五，每边有五盆！', OK)],
    els: cat([svg(270, 262, 580, 498, '<path d="M290 8 L570 488 L10 488 Z" fill="#e6eed2" stroke="#b98a45" stroke-width="8" stroke-linejoin="round"/>', [0, 0.2], { anim: 'fade' })], P4.map(function (p, i) { return pot(p[0], p[1] + 42, 92, [0, '十二', i * 0.05]) }), [0, 1, 2].map(function (i) { var a = P4[i * 4], b = P4[i * 4 + 3], w = 670 * 0.75 + 60, an = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; if (i === 1) return H.pill((a[0] + b[0]) / 2, 750, 530, 112, CC[1], [2, '三条', 0.25]); return c((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 560, 560, '<rect x="' + (280 - 265) + '" y="' + (280 - 56) + '" width="530" height="112" rx="54" fill="none" stroke="' + CC[i] + '" stroke-width="6" transform="rotate(' + an + ' 280 280)"/>', [2, '三条', i * 0.25], { anim: 'fade' }) }),
      [lbl(1370, 260, '一圈 12 盆，角上都有', INK, [0, '一圈'], { size: 58 }), lbl(1370, 350, '每边几盆？', RED, [1, '每边有'], { size: 60 }), lbl(1370, 600, '两头的角都要数上', RED, [3, '加回'], { size: 54 })], expr('12 ÷ 3 = 4', 1370, 490, 92, [2, '十二'], { at: { 4: [2, '四盆'] }, color: { 4: BLUE } }), expr('4 + 1 = 5', 1370, 710, 92, [4, 0.1], { at: { 4: [4, '于五'] }, color: { 0: BLUE, 4: RED } }), [stamp(1370, 835, '每边 5 盆', [4, '五盆'], { size: 66 })]) })

  /* 5 你来试 */
  var P5 = sq(5, 260, 330, 430)
  S.push({ tag: '第一招 | 你来试',
    beats: [
      B('你来试：正方形花坛每条边长 12 米，', '你来试：正方形花坛，每条边，长^十二米，', Q),
      B('每隔 3 米摆一盆花，角上都摆，一共几盆？', '沿着边，每隔三米，摆一盆花，角上都摆，一共几盆？', Q5),
      B('一条边：12 ÷ 3 = 4 段；', '一条边：十二除以三，等于四段；'),
      B('四条边：4 × 4 = 16 段；', '四条边：四乘四，等于十六段；'),
      B('围成一圈，段数和盆数一样，16 盆！', '围成一圈，盆数~和段数~一样，十六盆！', OK)],
    els: cat([box(260, 330, 430, 430, [0, 0.2]), lbl(475, 240, '12 米', BLUE, [0, '十二'], { size: 56 }), pot(260, 372, 92, [1, '三米']), pot(367.5, 372, 92, [1, '三米', 0.3]), lbl(1360, 240, '每隔 3 米一盆，角上都摆', INK, [1, 0], { size: 56 }), lbl(1360, 325, '一共几盆？', RED, [1, '一共'], { size: 58 }), slot('a5', 1360, 455, [1, '一共'], 175), think('a5', [1, '几盆', 0.4]), fill('a5', [4, '十六盆'], '16')], P5.slice(2).map(function (p, i) { return pot(p[0], p[1] + 42, 92, i < 3 ? [2, '四段', i * 0.12] : [3, '十六', (i - 3) * 0.07]) }),
      expr('12 ÷ 3 = 4', 1360, 620, 82, [2, '十二'], { at: { 4: [2, '四段'] }, color: { 4: BLUE } }), expr('4 × 4 = 16', 1360, 725, 82, [3, '四乘'], { at: { 4: [3, '十六'] }, color: { 0: BLUE } }), [stamp(1360, 840, '16 段，16 盆', [4, '一样'], { size: 60 })]) })

  S.push(H.mapScene(M, 1, '第一招学会了！队伍有多长呢？', '第一招学会了！那，队伍有多长^呢？'))

  /* 7 第二招：队伍 */
  var X7 = px(300, 250, 5)
  S.push({ tag: '第二招 | 先求几排，再求多长',
    beats: [
      B('24 个小朋友排队，每排 4 人，', '二十四个小朋友，排队去春游，每排四人，', Q),
      B('前后两排相距 2 米，队伍长几米？', '前后两排，相距两米，队伍，长^几米？', Q),
      B('第二招：先求几排，再求多长！', '第二招：先求几排，再求多长^！'),
      B('24 ÷ 4 = 6 排，中间有 6 − 1 = 5 段；', '二十四除以四，等于六排；六排中间，有五段空~；'),
      B('2 × 5 = 10，队伍长 10 米！', '二乘五，等于十，队伍，长^十米！', OK)],
    els: cat([lbl(960, 225, '24 人排队，每排 4 人，前后两排相距 2 米，长几米？', INK, [0, 0.2], { size: 50 })], X7.map(function (x, i) { return rank(4, x, 420, 74, ['#abc9ea', '#f2b8a0'][i % 2], [0, '二十四', 0.3 + i * 0.12]) }), rep(5, function (j) { return seg(X7[j], X7[j + 1], 575, j, '2 米', j ? [3, '五段', j * 0.15] : [1, '两米']) }).reduce(function (a, b) { return a.concat(b) }, []),
      expr('24 ÷ 4 = 6', 380, 760, 76, [3, '二十四'], { at: { 4: [3, '六排；'] } }), expr('6 − 1 = 5', 890, 760, 76, [3, '六排中'], { at: { 4: [3, '五段'] }, color: { 4: BLUE } }), expr('2 × 5 = 10', 1390, 760, 76, [4, 0.1], { at: { 4: [4, '于十'] }, color: { 2: BLUE, 4: RED } }), [lbl(380, 845, '几排', GREY, [3, 0.3], { size: 46 }), lbl(890, 845, '几段空', GREY, [3, '五段'], { size: 46 }), lbl(1390, 845, '队伍多长', GREY, [4, 0.3], { size: 46 }), stamp(1720, 760, '10 米', [4, '十米'], { size: 62 })]) })

  /* 8 卡车 */
  var W8 = 27, L8 = rep(5, function (i) { return 424 + i * (6 * W8 + 2 * W8) * 1.24 })
  S.push({ tag: '第二招 | 自己也有长度',
    beats: [
      B('要是排的是卡车呢？5 辆，每辆长 6 米，', '要是，排队的是卡车呢？五辆车，每辆，长^六米，', Q),
      B('两辆之间空 2 米，从头到尾长几米？', '两辆之间，空~两米，从头到尾，长^几米？', Q),
      B('车自己也有长度：6 × 5 = 30 米；', '小心！车自己，也有长^度：六乘五，等于三十米；', UP),
      B('中间 4 段空：2 × 4 = 8 米；', '中间，有四段空~：二乘四，等于八米；'),
      B('30 + 8 = 38 米，两样都要算！', '三十加八，三十八米，两样，都要算！', OK)],
    els: cat([ground(270, 1650, 480, [0, 0.2])], L8.map(function (x, i) { return truck(x, 477, 200, [0, '五辆', i * 0.1]) }), L8.map(function (x, i) { return c(x, 520, 200, 30, '<rect x="3" y="3" width="194" height="24" rx="8" fill="' + SG[0] + '" stroke="' + INK + '" stroke-width="4"/>', i ? [2, '六乘', i * 0.12] : [0, '六米'], { anim: 'fade' }) }), L8.map(function (x, i) { return lbl(x, 570, '6 米', BLUE, i ? [2, '六乘', i * 0.12] : [0, '六米'], { size: 44 }) }), rep(4, function (j) { var m = (L8[j] + L8[j + 1]) / 2; return [c(m, 520, 60, 30, '<rect x="3" y="3" width="54" height="24" rx="8" fill="' + SG[1] + '" stroke="' + INK + '" stroke-width="4"/>', j ? [3, '四段', j * 0.15] : [1, '两米'], { anim: 'fade' }), lbl(m, 620, '2 米', RED, j ? [3, '四段', j * 0.15] : [1, '两米'], { size: 44 })] }).reduce(function (a, b) { return a.concat(b) }, []),
      [lbl(960, 240, '5 辆卡车，从头到尾长几米？', INK, [0, 0.2], { size: 58 })], expr('6 × 5 = 30', 400, 740, 76, [2, '六乘'], { at: { 4: [2, '三十'] }, color: { 4: BLUE } }), expr('2 × 4 = 8', 900, 740, 76, [3, '二乘'], { at: { 4: [3, '八米'] }, color: { 4: RED } }), expr('30 + 8 = 38', 1420, 740, 76, [4, 0.1], { at: { 4: [4, '三十八'] }, color: { 0: BLUE, 2: RED } }), [lbl(400, 825, '车的长', BLUE, [2, '六乘'], { size: 46 }), lbl(900, 825, '空的长', RED, [3, '二乘'], { size: 46 }), lbl(1420, 825, '两样都要算', GREY, [4, '两样'], { size: 46 })]) })

  /* 9 纸条 */
  function strip(x, y, w, color, at, o) { return c(x + w / 2, y, w, 90, '<rect x="3" y="3" width="' + (w - 6) + '" height="84" rx="6" fill="' + color + '" fill-opacity="0.82" stroke="' + INK + '" stroke-width="5"/>', at, o || { anim: 'pop' }) }
  var U9 = 44
  S.push({ tag: '第二招 | 你来试',
    beats: [
      B('你来试：4 张一样长的纸条粘成一条，30 厘米，', '你来试：四张一样长^的纸条，粘成一条，长^三十厘米，', Q),
      B('每个接头叠 2 厘米，每张长几厘米？', '每个接头，叠在一起两厘米，每张纸条，长^几厘米？', Q5),
      B('4 张，中间有 3 个接头，', '四张纸条，中间，有三个接头，'),
      B('叠掉了 2 × 3 = 6 厘米；', '一共叠掉了，二乘三，六厘米；'),
      B('没粘以前：30 + 6 = 36 厘米；', '没粘以前，一共长^：三十加六，三十六厘米；'),
      B('36 ÷ 4 = 9，每张长 9 厘米！', '三十六除以四，等于九，每张，长^九厘米！', OK)],
    els: cat(rep(4, function (i) { return strip(300 + i * 7 * U9, 370, 9 * U9, ['#abc9ea', '#f3dc9a', '#a9d3ae', '#f2b8a0'][i], [0, '四张', i * 0.15]) }), [lbl(800, 215, '4 张纸条粘成一条，每张长几厘米？', INK, [0, 0.2], { size: 56 }), slot('a9', 1600, 225, [1, '每张'], 130), lbl(960, 610, '每个接头叠 2 厘米', RED, [1, '接头'], { size: 52, out: [3, 0] }), think('a9', [1, '几厘米', 0.5]), fill('a9', [5, '于九'], '9'), { t: 'brace', x: 300 + 15 * U9, y: 500, w: 30 * U9, label: H.N('30 厘米'), color: BLUE, at: [0, '三十'] }],
      rep(3, function (i) { var x = 300 + (i + 1) * 7 * U9; return [c(x + U9, 370, 2 * U9, 100, '<rect x="4" y="4" width="' + (2 * U9 - 8) + '" height="92" fill="rgba(217,68,58,0.25)" stroke="' + RED + '" stroke-width="6" stroke-dasharray="10 7"/>', [1, '接头', i * 0.15], { anim: 'pop' }), lbl(x + U9, 295, '2', RED, [1, '两厘', i * 0.15], { size: 46, glow: [2, '三个', i * 0.2] })] }).reduce(function (a, b) { return a.concat(b) }, []),
      expr('2 × 3 = 6', 420, 660, 80, [3, '二乘'], { at: { 4: [3, '六厘'] }, color: { 4: RED } }), expr('30 + 6 = 36', 960, 660, 80, [4, '三十加'], { at: { 4: [4, '三十六'] }, color: { 2: RED } }), expr('36 ÷ 4 = 9', 1500, 660, 80, [5, 0.1], { at: { 4: [5, '于九'] }, color: { 4: RED } }), [lbl(420, 750, '叠掉的', RED, [3, '叠掉'], { size: 48 }), lbl(960, 750, '没粘以前', BLUE, [4, 0], { size: 48 }), lbl(1500, 750, '一张的长', GREY, [5, 0.3], { size: 48 }), stamp(960, 835, '每张 9 厘米', [5, '九厘'], { size: 64 })]) })

  S.push(H.mapScene(M, 2, '第二招也学会了！中间再放东西呢？', '第二招也学会了！要是，中间再放东西呢？'))

  /* 12 第三招 */
  var X12 = px(300, 330, 4)
  S.push({ tag: '第三招 | 一层一层算',
    beats: [
      B('路边 5 棵柳树，两头都有，', '路边，有五棵柳树，两头都有，', Q),
      B('每两棵中间摆 3 盆花，一共几盆花？', '每两棵中间，再摆三盆花，一共要摆几盆？', Q),
      B('第三招：一层一层算！', '第三招：一层一层算！', UP),
      B('先看树：5 棵树，5 − 1 = 4 段；', '第一层，看树：五棵树，五减一，等于四段；'),
      B('再看花：每段 3 盆，3 × 4 = 12 盆！', '第二层，看花：每段三盆，三乘四，等于十二盆！', OK)],
    els: cat([lbl(960, 225, '5 棵柳树，每两棵中间摆 3 盆花，几盆花？', INK, [0, 0.2], { size: 54 }), ground(240, 1680, 500, [0, 0.2])], X12.map(function (x, i) { return draw('tree', x, 500, 190, [0, '五棵', i * 0.12]) }), rep(4, function (j) { return rep(3, function (k) { return pot(X12[j] + 95 + k * 70, 500, 72, j ? [4, '三盆', (j * 3 + k) * 0.07] : [1, '三盆', k * 0.12]) }) }).reduce(function (a, b) { return a.concat(b) }, []), rep(4, function (j) { return seg(X12[j], X12[j + 1], 505, j, '第 ' + (j + 1) + ' 段', [3, '五减', j * 0.2]) }).reduce(function (a, b) { return a.concat(b) }, []),
      expr('5 − 1 = 4', 480, 700, 84, [3, '五减'], { at: { 4: [3, '四段'] }, color: { 4: BLUE } }), [lbl(710, 702, '段', BLUE, [3, '四段'], { size: 56 })], expr('3 × 4 = 12', 1090, 700, 84, [4, '三乘'], { at: { 4: [4, '十二'] }, color: { 2: BLUE, 4: RED } }), [stamp(1560, 700, '12 盆', [4, '十二'], { size: 72 })]) })

  /* 13 你来试 */
  var X13 = [330, 750, 1170, 1590]
  S.push({ tag: '第三招 | 你来试',
    beats: [
      B('你来试：4 栋楼，相邻两栋相距 20 米，', '你来试：一排四栋楼，相邻两栋，相距二十米，', Q),
      B('中间每隔 5 米种一棵，一共种几棵？', '楼中间种^树，每隔五米一棵，紧挨^着楼不种^，一共种^几棵？', Q5),
      B('先看两栋中间：20 ÷ 5 = 4 段，', '先看两栋楼中间：二十除以五，等于四段；'),
      B('两头是楼，4 − 1 = 3 棵；', '两头是楼，不种^，四减一，三棵；'),
      B('再看楼：4 − 1 = 3 处，3 × 3 = 9 棵！', '再看楼：四栋楼，中间有三处；三乘三，等于九棵！', OK)],
    els: cat([lbl(720, 235, '4 栋楼，相邻相距 20 米，每隔 5 米一棵', INK, [0, 0.2], { size: 52 }), lbl(720, 320, '紧挨着楼不种，一共种几棵？', RED, [1, '紧'], { size: 54 }), slot('a13', 1440, 285, [1, '一共'], 170), think('a13', [1, '几棵', 0.4]), fill('a13', [4, '九棵'], '9'), ground(230, 1690, 590, [0, 0.2])], X13.map(function (x, i) { return draw('house', x, 590, 180, [0, '四栋', i * 0.12]) }), [lbl(540, 635, '20 米', BLUE, [0, '二十'], { size: 46, out: [2, 0] })], rep(3, function (j) { return rep(3, function (k) { return draw('tree', X13[j] + 210 + (k - 1) * 85, 590, 106, j ? [4, '三处', j * 0.25 + k * 0.06] : [3, '三棵', k * 0.12]) }) }).reduce(function (a, b) { return a.concat(b) }, []), rep(3, function (j) { return H.brace(X13[j] + 80, X13[j + 1] - 80, 655, j ? '3 棵' : '3 棵', RED, j ? [4, '三处', j * 0.25] : [3, '三棵']) }),
      expr('20 ÷ 5 = 4', 400, 790, 76, [2, '二十'], { at: { 4: [2, '四段'] }, color: { 4: BLUE } }), expr('4 − 1 = 3', 930, 790, 76, [3, '四减'], { at: { 4: [3, '三棵'] }, color: { 0: BLUE } }), expr('3 × 3 = 9', 1460, 790, 76, [4, '三乘'], { at: { 4: [4, '九棵'] }, color: { 4: RED } }), [lbl(400, 865, '一处几段', GREY, [2, 0.3], { size: 44 }), lbl(930, 865, '一处几棵', GREY, [3, 0.3], { size: 44 }), lbl(1460, 865, '3 处一共几棵', GREY, [4, '三乘'], { size: 44 })]) })

  S.push(H.mapScene(M, 3, '第三招也学会了！还有最后一招！', '第三招也学会了！还有最后一招！'))

  /* 15 第四招 */
  var u15 = 115, x15 = 270, A15 = [3, 6, 9, 12], B15 = [4, 8, 12]
  S.push({ tag: '第四招 | 两样都列出来，找一样的',
    beats: [
      B('路灯每隔 3 米一盏，垃圾桶每隔 4 米一个，', '从路口开始，路灯，每隔三米一盏，垃圾桶，每隔四米一个，', Q),
      B('路口两样都有，至少几米后又在一起？', '路口，两样都有。再走几米，两样，又在同一处？', Q),
      B('第四招：两样都列出来，找一样的！', '第四招：两样，都列出来，找一样的！'),
      B('路灯：3、6、9、12；', '路灯：三，六，九，十二；'),
      B('垃圾桶：4、8、12；', '垃圾桶：四，八，十二；'),
      B('都有 12，12 米的地方碰上了！', '两边都有十二，十二米的地方，碰上了！', OK)],
    els: cat([lbl(960, 205, '路灯每隔 3 米一盏，垃圾桶每隔 4 米一个', INK, [0, 0.4], { size: 50 }), lbl(960, 283, '再走几米，两样又在同一处？', RED, [1, '再走'], { size: 54 }), ground(200, 1720, 480, [0, 0.2]), draw('lamp', x15, 477, 150, [0, '路灯']), draw('bin', x15, 590, 90, [0, '垃圾']), lbl(x15 - 120, 480, '路口', GREY, [0, '路口'], { size: 42 })], spots(A15, x15, u15, 'lamp', 477, 150, function (i) { return [3, ['三，', '六，', '九，', '十二'][i]] }, { glow: function (m) { return m === 12 ? [5, '碰上'] : undefined } }), spots(B15, x15, u15, 'bin', 590, 90, function (i) { return [4, ['四，', '八，', '十二'][i]] }, { glow: function (m) { return m === 12 ? [5, '碰上'] : undefined } }),
      [lbl(290, 690, '路灯', ORANGE, [2, 0], { size: 56 }), lbl(290, 790, '垃圾桶', GREEN, [2, 0.2], { size: 56 })], nums(A15, x15, u15, 690, INK, function (i) { return [3, ['三，', '六，', '九，', '十二'][i]] }, { size: 66 }), nums(B15, x15, u15, 790, INK, function (i) { return [4, ['四，', '八，', '十二'][i]] }, { size: 66 }), [H.pill(x15 + 12 * u15, 740, 140, 210, RED, [5, '都有']), stamp(960, 840, '12 米', [5, '十二米'], { size: 58 })].map(function (e) { return e })) })

  /* 16 几处 */
  var u16 = 38, x16 = 270
  S.push({ tag: '第四招 | 以后每隔几米碰一次',
    beats: [
      B('要是路长 36 米，一共有几处在一起？', '要是，这条路，长^三十六米，一共有几处，两样在一起？', Q),
      B('第一次又碰上是 12 米，以后每隔 12 米一次：', '十二米碰上，以后，每隔十二米，就碰一次：'),
      B('12、24、36；', '十二，二十四，三十六；'),
      B('别忘了开头的 0！一共 4 处！', '别忘了，开头那一处！零米，也在一起，一共四处！', OK),
      B('问几面旗不用动，也是找这些地方！', '要是，问几面旗不用动，也是找这些地方！', { pause: 0.4 })],
    els: cat([lbl(960, 230, '路长 36 米，有几处两样在一起？', INK, [0, 0.2], { size: 58 }), ground(230, 270 + 36 * u16 + 40, 480, [0, 0.2])], spots(mult(3, 36), x16, u16, 'lamp', 477, 104, function (i) { return [0, 0.3 + i * 0.05] }), spots(mult(4, 36), x16, u16, 'bin', 562, 64, function (i) { return [0, 0.4 + i * 0.05] }), [12, 24, 36, 0].map(function (m, i) { var at = i < 3 ? [2, ['十二，', '二十四', '三十六'][i]] : [3, '开头']; return [H.pill(x16 + m * u16, 470, 104, 226, RED, at), num(x16 + m * u16, 640, String(m), RED, at, 66)] }).reduce(function (a, b) { return a.concat(b) }, []),
      rep(3, function (j) { return H.brace(x16 + j * 12 * u16 + 50, x16 + (j + 1) * 12 * u16 - 50, 735, '12 米', BLUE, [1, '每隔', j * 0.2]) }), [stamp(960, 835, '一共 4 处', [3, '四处'], { size: 72 })]) })

  /* 17 木棒 */
  var u17 = 96, x17 = 290, A17 = [3, 6, 9, 12], B17 = [4, 8, 12]
  S.push({ tag: '第四招 | 你来试',
    beats: [
      B('你来试：木棒长 14 厘米，每隔 3 厘米画记号，', '你来试：一根木棒，长^十四厘米，从左边起，每隔三厘米，画一个记号，', Q),
      B('再每隔 4 厘米画一个。照记号锯开，几段？', '再每隔四厘米，画一个。照着记号锯开，能锯成几段？', Q5),
      B('3、6、9、12，4 个；4、8、12，3 个；', '三，六，九，十二，四个；四，八，十二，三个；'),
      B('12 画了两次，只算一个：4 + 3 − 1 = 6；', '十二，画了两次，只算一个：四加三减一，等于六个记号；'),
      B('锯 6 处，6 + 1 = 7 段！', '锯六处，六加一，等于七段！', OK)],
    els: cat([lbl(780, 220, '木棒长 14 厘米，从左边起画记号，照记号锯成几段？', INK, [0, 0.2], { size: 50 }), lbl(560, 660, '每隔 3 厘米画一次', BLUE, [0, '每隔'], { size: 54, out: [2, 0] }), lbl(1330, 660, '每隔 4 厘米画一次', RED, [1, '每隔'], { size: 54, out: [2, 0] }), slot('a17', 1640, 235, [1, '几段'], 140), think('a17', [1, '几段', 0.4]), fill('a17', [4, '七段'], '7'), svg(x17, 390, 14 * u17, 100, '<rect x="3" y="3" width="' + (14 * u17 - 6) + '" height="94" rx="16" fill="#e8c48a" stroke="' + INK + '" stroke-width="5"/><path d="M40 34 C300 24 600 44 1300 32 M60 66 C400 74 800 58 1290 68" fill="none" stroke="#c99f5c" stroke-width="4"/>', [0, 0.2], { anim: 'pop' })],
      A17.map(function (m, i) { var at = [2, ['三，', '六，', '九，', '十二'][i]]; return [H.line2(x17 + m * u17, 372, x17 + m * u17, 440, at, { color: BLUE, sw: 9 }), num(x17 + m * u17, 330, String(m), BLUE, at, 56, { glow: m === 12 ? [3, '两次'] : undefined })] }).reduce(function (a, b) { return a.concat(b) }, []), B17.map(function (m, i) { var at = [2, ['四，#2', '八，', '十二#2'][i]]; return [H.line2(x17 + m * u17, 440, x17 + m * u17, 508, at, { color: RED, sw: 9 }), num(x17 + m * u17, 552, String(m), RED, at, 56, { glow: m === 12 ? [3, '两次'] : undefined })] }).reduce(function (a, b) { return a.concat(b) }, []), [H.pill(x17 + 12 * u17, 440, 120, 310, ORANGE, [3, '两次'])],
      [lbl(480, 650, '4 个', BLUE, [2, '四个'], { size: 56 }), lbl(700, 650, '3 个', RED, [2, '三个'], { size: 56 }), lbl(1330, 655, '画重的，只算一个', ORANGE, [3, '只算'], { size: 56 })], expr('4 + 3 − 1 = 6', 580, 790, 84, [3, '四加'], { at: { 5: [3, '等于'], 6: [3, '六个'] }, color: { 0: BLUE, 2: RED, 4: ORANGE } }), expr('6 + 1 = 7', 1220, 790, 84, [4, '六加'], { at: { 4: [4, '七段'] }, color: { 4: RED } }), [stamp(1600, 790, '7 段', [4, '七段'], { size: 72 })]) })

  S.push(H.mapScene(M, 4, '四招都学会了！来个挑战！', '四招都学会了！来个挑战！'))

  /* 20 挑战 */
  var P20 = ringPts(6, 480, 560, 225)
  S.push({ tag: '挑战 | 这次用哪一招？',
    beats: [
      B('挑战：圆形湖边一圈有 6 棵柳树，', '挑战：圆形湖边，一圈有六棵柳树，', Q),
      B('每两棵中间种 3 株月季，树和花一共多少？', '每两棵中间，种^三株月季，柳树和月季，一共有多少？', Q5),
      B('第三招，一层一层算！一圈，6 棵有 6 段；', '用第三招，一层一层算！围成一圈，六棵树，有六段；'),
      B('月季：3 × 6 = 18 株；', '月季：三乘六，等于十八株；'),
      B('别忘了加上树：18 + 6 = 24！', '别忘了，加上树：十八加六，一共二十四！', OK)],
    els: cat([pond(480, 560, 165, [0, 0.2])], rep(6, function (j) { return ringArc(6, 480, 560, 225, j, [2, '有六段', j * 0.2]) }), P20.map(function (p, i) { return draw('tree', p[0], p[1] + 40, 126, [0, '六棵', i * 0.1]) }), rep(6, function (j) { return rep(3, function (k) { var a = Math.PI * 2 * (j + 0.3 + k * 0.2) / 6 - Math.PI / 2; return pot(480 + 225 * Math.cos(a), 560 + 225 * Math.sin(a) + 26, 48, j ? [3, '三乘', (j * 3 + k) * 0.05] : [1, '三株', k * 0.12]) }) }).reduce(function (a, b) { return a.concat(b) }, []),
      [lbl(1370, 240, '6 棵树，每两棵中间 3 株月季', INK, [1, 0], { size: 54 }), lbl(1370, 325, '树和花一共多少？', RED, [1, '一共'], { size: 58 }), slot('a20', 1370, 460, [1, '一共'], 175), think('a20', [1, '多少', 0.4]), fill('a20', [4, '二十四'], '24'), lbl(1370, 625, '围成一圈：6 棵，6 段', BLUE, [2, '有六'], { size: 56 })], expr('3 × 6 = 18', 1370, 730, 80, [3, '三乘'], { at: { 4: [3, '十八'] }, color: { 2: BLUE } }), expr('18 + 6 = 24', 1370, 840, 80, [4, '十八加'], { at: { 4: [4, '二十四'] }, color: { 4: RED } })) })

  S.push(H.chant([['角上只算一次数，每边减一再相乘；', '角上，只算一次数~；每边减一，再相乘；'], ['先求段数再求长，两样间隔列出来，', '先求段数~，再求长^；两样间隔，列出来，'], ['一样的数碰上了。', '一样的数~，碰上了。']]))
  S.push(H.ending(M, [['想一想：正方形操场每边 17 棵树，角上都有，', '想一想：正方形操场，每边十七棵树，四个角都有，', '正方形操场每边 17 棵树，四个角都有'], ['每两棵中间放 1 个垃圾桶，放几个？', '每两棵树中间，再放一个垃圾桶，一共放几个？', '每两棵中间放 1 个垃圾桶，一共几个？']]))

  S.cover = H.cover('生活中的数学 · 进阶', '植树问题（进阶）', '角上的树，只算一次', cat([box(770, 545, 380, 380, 0)], sq(5, 770, 545, 380).map(function (p) { return draw('tree', p[0], p[1] + 38, 86, 0) }), [lbl(960, 735, '一共几棵？', RED, 0, { size: 50 }), lbl(1430, 735, '每边 5 棵', INK, 0, { size: 64 })]))
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
