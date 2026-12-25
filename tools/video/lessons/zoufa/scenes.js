/* 二上 25 走法：上楼梯和走格子 · 讲解视频分镜（2026-12-25，method 两招，招名和口诀照讲解页；拆题笔记 docs/l2/二上-25-走法.md）
 * 先想一想：5 级楼梯一种一种列，越列越多。
 * 第一招 最后一步从哪来：1、2、3、5、8；你来试 积木条接成 6 格 13 种；每步 1 或 3 级 6 级 6 种；1、2、3 级都行就加前三个；你来试 第 3 级坏了 6 级 4 种。
 * 第二招 在路口标数：3 × 2 格 10 条；缺右上角 9 条；你来试 修路 4 条；经过 C 是 3 × 2 = 6 条。
 * 挑战：2 元和 3 元游戏币投够 8 元，4 种。拓展：lesson.think，只问不答。
 * 本课画法：stairs() 木楼梯每级一格、上面写走法数；jump() 从一级跳到另一级的弧线箭头；gridG() 格子路，road() 线、mark() 路口标数、into() 从左从上来的箭头。
 * 数全由出题器 _test 的 ways()、count() 算（开头 W()、C() 照抄一份，make 前用 _test 核过）。 */
var SCENES = (function () {
  var H = typeof HELPERS !== 'undefined' ? HELPERS : require('./helpers.js')
  var RED = H.RED, BLUE = H.BLUE, GREEN = H.GREEN, GREY = H.GREY, ORANGE = H.ORANGE, INK = H.INK
  var B = H.B, Q = H.Q, Q5 = H.Q5, OK = H.OK, UP = H.UP, cat = H.cat, rep = H.rep, add = H.add, lbl = H.lbl, num = H.num, fill = H.fill, svg = H.svg, node = H.node
  var cross = H.cross, stamp = H.stamp, slot = H.slot, think = H.think, ask = H.ask, expr = H.expr, item = H.item
  var S = []
  var M = {
    name: '走法', w: 300, bw: 760,
    sit: ['上楼梯，每步几级', '走格子，走最短的路'],
    mov: ['① 最后一步从哪来', '② 在路口标数'],
    kw: [[0, 0.2], [1, 0]], kw2: [[0, '最后'], [1, '路口']]
  }
  function flat(a) { return a.reduce(function (x, y) { return x.concat(y) }, []) }
  function c(cx, cy, w, h, html, at, o) { return svg(cx - w / 2, cy - h / 2, w, h, html, at, o || { anim: 'pop' }) }
  /* ---------- 楼梯：第 i 级（1 开始）的台面中心 (T.x(i), T.y(i)) ---------- */
  function stairs(n, x0, yb, w, h, at, o) {
    o = o || {}
    var d = 'M4 ' + (n * h + 4), p = ''
    for (var i = 1; i <= n; i++) {
      var X = 4 + (i - 1) * w, Y = 4 + (n - i) * h
      p += '<rect x="' + X + '" y="' + Y + '" width="' + w + '" height="' + (i * h) + '" fill="' + (i === o.bad ? '#e2ddd3' : i % 2 ? '#f0d3a0' : '#f6e0b8') + '"/>'
      d += ' V' + Y + ' H' + (X + w)
    }
    var T = [svg(x0 - 4, yb - n * h - 4, n * w + 8, n * h + 8, p + '<path d="' + d + ' V' + (n * h + 4) + ' Z" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>', at, { anim: 'fade' })]
    T.x = function (i) { return x0 + (i - 0.5) * w }
    T.y = function (i) { return yb - i * h }
    T.lab = function (i, at, o) { return lbl(T.x(i), T.y(i) + Math.min(h * 0.5, 34) + 6, '第 ' + i + ' 级', GREY, at, Object.assign({ size: Math.min(32, w * 0.2) }, o || {})) }
    /* 台面上写走法数 */
    T.n = function (i, v, at, o) { o = o || {}; return badge(v, T.x(i), T.y(i) - (o.up || 48), at, o) }
    return T
  }
  function badge(v, x, y, at, o) {
    o = o || {}
    var r = o.r || 36, col = o.color || BLUE, s = String(v)
    return c(x, y, 2 * r + 6, 2 * r + 6, '<circle cx="' + (r + 3) + '" cy="' + (r + 3) + '" r="' + r + '" fill="' + (o.fill || '#fffaf0') + '" stroke="' + col + '" stroke-width="5"/><text x="' + (r + 3) + '" y="' + (r + 3 + r * 0.42) + '" font-family="Num" font-weight="700" font-size="' + r * (s.length > 1 ? 1.05 : 1.2) + '" text-anchor="middle" fill="' + col + '">' + s + '</text>', at, { anim: 'pop', out: o.out, glow: o.glow, glow2: o.glow2 })
  }
  /* 从 (x1,y1) 跳到 (x2,y2) 的弧线箭头，往上拱 k */
  function jump(x1, y1, x2, y2, k, color, at, o) {
    o = o || {}
    var mx = (x1 + x2) / 2, my = Math.min(y1, y2) - k, L = Math.min(x1, x2) - 20, T = my - 20, w = Math.abs(x2 - x1) + 40, h = Math.max(y1, y2) - T + 20
    var a = Math.atan2(y2 - my, x2 - mx), q = 20
    function P(t) { return (x2 - L - q * Math.cos(a + t)).toFixed(1) + ' ' + (y2 - T - q * Math.sin(a + t)).toFixed(1) }
    return svg(L, T, w, h, '<path ' + H.AP + ' d="M' + (x1 - L) + ' ' + (y1 - T) + ' Q' + (mx - L) + ' ' + (my - T) + ' ' + (x2 - L) + ' ' + (y2 - T) + ' M' + P(0.5) + ' L' + (x2 - L) + ' ' + (y2 - T) + ' L' + P(-0.5) + '" fill="none" stroke="' + color + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>', at, { draw: true, dur: 0.5, out: o.out })
  }
  function hopTo(T, i, j, color, at, o) { o = o || {}; var up = o.up || 90; return jump(T.x(i), T.y(i) - up, T.x(j) - (o.dx || 12), T.y(j) - up - 4, o.k || 70, color, at, o) }
  function W(n, st, bad) { var f = [1]; for (var i = 1; i <= n; i++) f.push(i === bad ? 0 : st.reduce(function (a, k) { return a + (i >= k ? f[i - k] : 0) }, 0)); return f }

  /* ---------- 格子路：w × h 格，左上角 (x, y)，一格 g ---------- */
  function C(w, h, no) { var f = []; for (var r = 0; r <= h; r++) { f.push([]); for (var k = 0; k <= w; k++) f[r].push(no && no[r + ',' + k] ? 0 : !r && !k ? 1 : (r ? f[r - 1][k] : 0) + (k ? f[r][k - 1] : 0)) } return f }
  function gridG(w, h, x, y, g, hole) {
    var G = { X: function (k) { return x + k * g }, Y: function (r) { return y + r * g }, w: w, h: h, f: C(w, h, hole) }
    function ok(r, k) { return !(hole && hole[r + ',' + k] === 1) }
    G.road = function (at, o) {
      var d = ''
      for (var r = 0; r <= h; r++) for (var k = 0; k <= w; k++) if (ok(r, k)) { if (k < w && ok(r, k + 1)) d += 'M' + (10 + k * g) + ' ' + (10 + r * g) + 'h' + g; if (r < h && ok(r + 1, k)) d += 'M' + (10 + k * g) + ' ' + (10 + r * g) + 'v' + g }
      return svg(x - 10, y - 10, w * g + 20, h * g + 20, '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/>', at, { anim: 'fade', out: o && o.out })
    }
    G.ends = function (at) { return [badge('A', x, y, at, { color: RED, fill: '#fde3df', r: 34 }), badge('B', x + w * g, y + h * g, at, { color: RED, fill: '#fde3df', r: 34 }), item('kid0', x - 95, y - 5, 110, at)] }
    /* 终点的 B 往右下让开，上面标数 */
    G.lets = function (at) { return [num(x - 76, y, 'A', RED, at, 60), num(x + w * g + 78, y + h * g, 'B', RED, at, 60)] }
    G.m = function (r, k, at, o) { return badge(o && o.v !== undefined ? o.v : G.f[r][k], G.X(k), G.Y(r), at, Object.assign({ r: 32 }, o || {})) }
    /* 走到 (r,k)：'l' 从左边、'u' 从上边 */
    G.into = function (r, k, d, color, at, o) {
      var len = g - 78, X = G.X(k), Y = G.Y(r)
      return d === 'l' ? svg(X - 40 - len, Y - 20, len, 40, '<path ' + H.AP + ' d="M4 20 H' + (len - 6) + ' M' + (len - 22) + ' 6 L' + (len - 5) + ' 20 L' + (len - 22) + ' 34" fill="none" stroke="' + color + '" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>', at, { draw: true, dur: 0.4, out: o && o.out })
        : svg(X - 20, Y - 40 - len, 40, len, '<path ' + H.AP + ' d="M20 4 V' + (len - 6) + ' M6 ' + (len - 22) + ' L20 ' + (len - 5) + ' L34 ' + (len - 22) + '" fill="none" stroke="' + color + '" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>', at, { draw: true, dur: 0.4, out: o && o.out })
    }
    /* 一条走法描出来：path 'RRDDR' */
    G.trace = function (path, color, at, o) {
      var px = 12, py = 12, d = 'M12 12'
      path.split('').forEach(function (q) { if (q === 'R') { px += g; d += 'h' + g } else { py += g; d += 'v' + g } })
      return svg(x - 12, y - 12, w * g + 24, h * g + 24, '<path ' + H.AP + ' d="' + d + '" fill="none" stroke="' + color + '" stroke-width="15" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>', at, { draw: true, dur: (o && o.dur) || 0.9, out: o && o.out })
    }
    return G
  }

  /* 0 开场 */
  var T0 = stairs(4, 380, 830, 120, 62, [0, 0.4]), G0 = gridG(3, 2, 1200, 590, 115)
  S.push(H.opening('计数与枚举', '上楼梯和走格子', cat(T0, [item('kid0', 440, 725, 100, [0, 0.6]), G0.road([0, 0.8])], G0.ends([0, 1])), { size: 120, sub: '今天，我们来学走法：上楼梯和走格子！', say: '今天，我们来学走法：上楼梯，和走格子！' }))

  /* 1 先想一想 */
  var T1 = stairs(5, 240, 800, 140, 80, [0, 0.2])
  S.push({ tag: '先想一想',
    beats: [
      B('楼梯有 5 级，每步上 1 级或 2 级，', '楼梯有五级，每步，上一级，或者两级，', Q),
      B('走到顶，有几种不同的走法？', '走到顶，有几种不同的走法？', Q),
      B('一种一种列：1 1 1 1 1，2 1 1 1，1 2 1 1……', '一种一种列：一、一、一、一、一，二、一、一、一，一、二、一、一。'),
      B('越列越多，容易漏！倒过来想想？', '越列越多，太容易漏了！能不能，倒^过来想一想？', { pitch: '+5Hz', pause: 0.5 })],
    els: cat(T1, [item('kid0', 190, 740, 120, [0, 0.4]), hopTo(T1, 1, 2, BLUE, [0, '一级，'], { up: 14, k: 50 }), hopTo(T1, 2, 4, RED, [0, '两级'], { up: 14, k: 70 }), lbl(1390, 260, '走到顶，有几种走法？', RED, [1, 0], { size: 62 })],
      [['1 + 1 + 1 + 1 + 1', '一、一、一、一、一'], ['2 + 1 + 1 + 1', '二、一、一、一'], ['1 + 2 + 1 + 1', '一、二、一、一#2']].map(function (p, i) { return num(1390, 390 + i * 95, p[0], INK, [2, p[1]], 70) }), [num(1390, 670, '……', GREY, [3, 0], 70), stamp(1390, 790, '容易漏！', [3, '容易'], { size: 74 })]) })

  /* 2 地图 */
  S.push({ tag: '今天学什么',
    beats: [B('上楼梯：想一想，最后一步从哪来；', '上楼梯：想一想，最后一步，从哪儿来；'), B('走格子：在路口标数。', '走格子：在路口，标上数~。', { pause: 0.4 })],
    els: H.map(M, 0, false) })

  /* 3 第一招 */
  var T3 = stairs(3, 260, 800, 230, 125, [0, 0.2])
  S.push({ tag: '第一招 | 最后一步从哪来',
    beats: [
      B('第一招：最后一步从哪来？', '第一招：最后一步，从哪儿来？'),
      B('到第 1 级，只有 1 种走法；', '走到第一级，只有一种走法；'),
      B('到第 2 级：1 1，或者一步 2，2 种；', '第二级：走两步，或者一步跨两级，两种；'),
      B('到第 3 级，最后一步从哪来？', '第三级呢？最后一步，从哪儿来？', UP),
      B('不是从第 2 级，就是从第 1 级！', '不是从第二级，就是从第一级！'),
      B('2 种加 1 种，2 + 1 = 3 种！', '所以，两种，加一种，二加一，等于三种！', OK)],
    els: cat(T3, [T3.lab(1, [0, 0.2]), T3.lab(2, [0, 0.2]), T3.lab(3, [0, 0.2]), item('kid0', 190, 735, 130, [0, 0.2]), T3.n(1, 1, [1, '一种'], { glow: [4, '第一'], glow2: [5, '加一种'] }), T3.n(2, 2, [2, '两种'], { glow: [4, '第二'], glow2: [5, '两种'] }), T3.n(3, '?', [3, '第三'], { color: RED, out: [5, '三种'] }), T3.n(3, 3, [5, '三种'], { color: RED }),
      hopTo(T3, 2, 3, BLUE, [4, '第二'], { up: 96, k: 40 }), hopTo(T3, 1, 3, ORANGE, [4, '第一'], { up: 96, k: 150, dx: 45 }),
      lbl(1400, 320, '到第 3 级，最后一步：', INK, [3, 0], { size: 58 }), lbl(1400, 430, '从第 2 级来：2 种', BLUE, [4, '第二'], { size: 58 }), lbl(1400, 530, '从第 1 级来：1 种', ORANGE, [4, '第一'], { size: 58 })], expr('2 + 1 = 3', 1400, 680, 100, [5, '二加'], { at: { 3: [5, '等于'], 4: [5, '三种'] }, color: { 0: BLUE, 2: ORANGE, 4: RED } })) })

  /* 4 标到顶 */
  var T4 = stairs(5, 200, 800, 185, 82, 0), f4 = W(5, [1, 2])
  S.push({ tag: '第一招 | 一级一级往上标',
    beats: [
      B('第 4 级：从第 3 级、第 2 级来，3 + 2 = 5；', '第四级：从第三级，第二级来，三加二，等于五；'),
      B('第 5 级：5 + 3 = 8！', '第五级：五加三，等于八！'),
      B('5 级楼梯，有 8 种走法！', '五级楼梯，一共八种走法！', OK),
      B('1、2、3、5、8，前两个加起来就是后一个。', '看，一，二，三，五，八，前两个加起来，就是后一个。', { pause: 0.5 })],
    els: cat(T4, rep(5, function (i) { return T4.lab(i + 1, 0) }), [1, 2, 3].map(function (i) { return T4.n(i, f4[i], 0, { glow: i === 3 ? [0, '第三'] : i === 2 ? [0, '第二'] : undefined }) }), [T4.n(4, 5, [0, '五；'], { color: RED }), T4.n(5, 8, [1, '八！'], { color: RED }), hopTo(T4, 3, 4, BLUE, [0, '第三'], { up: 96, k: 30, out: [1, 0] }), hopTo(T4, 2, 4, ORANGE, [0, '第二'], { up: 96, k: 100, dx: 40, out: [1, 0] }), hopTo(T4, 4, 5, BLUE, [1, '五加'], { up: 96, k: 30 }), hopTo(T4, 3, 5, ORANGE, [1, '加三'], { up: 96, k: 100, dx: 40 })],
      expr('3 + 2 = 5', 1500, 330, 88, [0, '三加'], { at: { 4: [0, '五；'] }, color: { 4: RED } }), expr('5 + 3 = 8', 1500, 460, 88, [1, '五加'], { at: { 4: [1, '八！'] }, color: { 4: RED } }), [stamp(1500, 600, '8 种走法', [2, '八种'], { size: 76 }), num(1510, 745, '1、2、3、5、8', BLUE, [3, '一，'], 66), lbl(1510, 835, '前两个加起来是后一个', GREY, [3, '前两'], { size: 48 })]) })

  /* 5 你来试 */
  function bars(L, x, y, g, h, at) { var X = x; return L.map(function (k, i) { var e = svg(X, y - h / 2, k * g, h, '<rect x="3" y="3" width="' + (k * g - 6) + '" height="' + (h - 6) + '" rx="10" fill="' + (k === 1 ? '#f3dc9a' : '#abc9ea') + '" stroke="' + INK + '" stroke-width="5"/>', add(at, i * 0.08), { anim: 'pop' }); X += k * g; return e }) }
  var f5 = W(6, [1, 2])
  S.push({ tag: '第一招 | 你来试',
    beats: [
      B('你来试：有很多 1 格长、2 格长的积木条，', '你来试：有很多一格长^，和两格长^的积木条，', Q),
      B('接成 6 格长，先后不同算不同，几种接法？', '接成六格长^，先后不同，算不同的，有几种接法？', Q5),
      B('最后一条，不是 1 格就是 2 格，一样加！', '最后一条，是一格，或两格，和上楼梯一样！'),
      B('1、2、3、5、8、13，', '标一标：一，二，三，五，八，十三。'),
      B('接成 6 格长，有 13 种！', '接成六格长^，有十三种！', OK)],
    els: cat(bars([1], 420, 270, 90, 74, [0, 0.2]), [lbl(570, 270, '1 格', INK, [0, 0.3], { size: 50 })], bars([2], 690, 270, 90, 74, [0, '两格']), [lbl(930, 270, '2 格', INK, [0, '两格'], { size: 50 })],
      bars([2, 1, 1, 2], 300, 470, 90, 74, [1, 0]), bars([1, 2, 2, 1], 300, 580, 90, 74, [1, '先后']), [lbl(1400, 290, '接成 6 格长，几种接法？', RED, [1, 0], { size: 58 }), lbl(570, 395, '先后不同，算不同的接法', GREY, [1, '先后'], { size: 48 }), slot('a5', 1400, 450, [1, '有几'], 180), think('a5', [1, '有几种接法', 1.1]), fill('a5', [4, '十三'], '13'), lbl(1400, 610, '最后一条：1 格或 2 格', BLUE, [2, 0], { size: 54 })],
      flat(rep(6, function (i) { return [badge(f5[i + 1], 410 + i * 220, 750, [3, ['一，#2', '二，', '三，', '五，', '八，', '十三'][i]], { r: 48, color: i === 5 ? RED : BLUE }), lbl(410 + i * 220, 838, (i + 1) + ' 格', GREY, [3, 0], { size: 42 })] }))) })

  /* 6 每步 1 或 3 级 */
  var T6 = stairs(6, 180, 800, 165, 70, [0, 0.2]), f6 = W(6, [1, 3])
  S.push({ tag: '第一招 | 每步 1 级或 3 级',
    beats: [
      B('小心！要是每步上 1 级或 3 级，6 级呢？', '小心！要是每步，上一级，或者三级，楼梯有六级呢？', Q),
      B('第 1 级、第 2 级，都只有 1 种；', '第一级，第二级，都只有一种；'),
      B('第 3 级：一步一步走，或一下跨 3 级，2 种；', '第三级：走三步，或者一步跨三级，两种；'),
      B('第 4 级：从前 1 级、前 3 级来，2 + 1 = 3；', '第四级：从前一级，和前三级来，二加一，等于三；'),
      B('第 5 级：3 + 1 = 4；第 6 级：4 + 2 = 6。', '第五级：三加一，等于四；第六级：四加二，等于六。'),
      B('6 种！看清每步几级，再决定加哪几个。', '一共六种！看清每步几级，再决定加哪几个。', OK),
      B('要是 1、2、3 级都行，就加前三个！', '要是一级，两级，三级都行，就加前三个！', { pause: 0.5 })],
    els: cat(T6, rep(6, function (i) { return T6.lab(i + 1, [0, 0.2]) }), [T6.n(1, 1, [1, '一种'], { glow: [3, '前三级'] }), T6.n(2, 1, [1, '一种', 0.2]), T6.n(3, 2, [2, '两种'], { glow: [3, '前一级'] }), T6.n(4, 3, [3, '三；#2'], { color: RED }), T6.n(5, 4, [4, '四；'], { color: RED }), T6.n(6, 6, [4, '等于六'], { color: RED }), hopTo(T6, 3, 4, BLUE, [3, '前一级'], { up: 94, k: 26, out: [4, 0] }), hopTo(T6, 1, 4, ORANGE, [3, '前三级'], { up: 94, k: 110, dx: 45, out: [4, 0] }), hopTo(T6, 5, 6, BLUE, [4, '四加'], { up: 94, k: 26 }), hopTo(T6, 3, 6, ORANGE, [4, '加二'], { up: 94, k: 110, dx: 45 }), lbl(1440, 260, '每步 1 级或 3 级', RED, [0, '一级'], { size: 60 })],
      expr('2 + 1 = 3', 1520, 400, 80, [3, '二加'], { color: { 0: BLUE, 2: ORANGE, 4: RED } }), expr('3 + 1 = 4', 1520, 510, 80, [4, '三加'], { color: { 0: BLUE, 2: ORANGE, 4: RED } }), expr('4 + 2 = 6', 1520, 620, 80, [4, '四加'], { color: { 0: BLUE, 2: ORANGE, 4: RED } }), [stamp(1520, 735, '6 种', [5, '六种'], { size: 70 }), lbl(1500, 845, '1、2、3 级都行：加前三个', RED, [6, 0], { size: 48 })]) })

  /* 8 你来试：坏了一级 */
  var T8 = stairs(6, 180, 690, 150, 62, [0, 0.2], { bad: 3 })
  S.push({ tag: '第一招 | 你来试',
    beats: [
      B('你来试：6 级楼梯，每步 1 级或 2 级，', '你来试：六级楼梯，每步，一级，或者两级，', Q),
      B('第 3 级坏了不能踩，有几种走法？', '第三级，坏了，不能踩，有几种走法？', Q5),
      B('坏的那级标 0，别的照样加：', '坏的那一级，标零，别的照样加：'),
      B('第 4 级 0 + 2 = 2，第 5 级 2 + 0 = 2，', '第四级，零加二，等于二；第五级，二加零，还是二；'),
      B('第 6 级 2 + 2 = 4，有 4 种！', '第六级，二加二，等于四，有四种！', OK)],
    els: cat(T8, rep(6, function (i) { return T8.lab(i + 1, [0, 0.2]) }), [cross(T8.x(3), T8.y(3) - 46, [1, '坏了'], 76, { out: [2, '标零'] }), T8.n(1, 1, [2, 0]), T8.n(2, 2, [2, 0.2]), T8.n(3, 0, [2, '标零'], { color: GREY }), T8.n(4, 2, [3, '等于二'], { color: RED }), T8.n(5, 2, [3, '还是二'], { color: RED }), T8.n(6, 4, [4, '等于四'], { color: RED }), lbl(1450, 215, '每步 1 级或 2 级', INK, [0, '一级'], { size: 52 }), lbl(1450, 295, '第 3 级不能踩，几种走法？', RED, [1, 0], { size: 56 }), slot('a8', 1450, 420, [1, 0], 165), think('a8', [1, '走法', 0.4]), fill('a8', [4, '有四种'], '4')],
      expr('0 + 2 = 2', 1450, 550, 72, [3, '零加']), expr('2 + 0 = 2', 1450, 640, 72, [3, '二加零']), expr('2 + 2 = 4', 1450, 730, 72, [4, '二加二'], { color: { 4: RED } }), [lbl(630, 790, '坏的标 0，别的照样加', GREY, [2, '标零'], { size: 54 })]) })

  S.push(H.mapScene(M, 1, '第一招学会了！走格子呢？', '第一招学会了！那，走格子呢？'))

  /* 10 第二招 */
  var G10 = gridG(3, 2, 330, 320, 230)
  S.push({ tag: '第二招 | 在路口标数',
    beats: [
      B('从 A 走到 B，走最短的路，有几条？', '从 A，走到 B，要走最短的路，一共有几条？', Q),
      B('最短的路不回头，只能往右、往下走。', '最短的路，不回头，只能往右，往下走。'),
      B('那每个路口，也只能从左边或上边来！', '那么每个路口，也只能从左边，或者上边来！', UP),
      B('第二招：在路口标数，左边 + 上边！', '第二招：在路口标数~，左边的，加上边的！', { pause: 0.5 })],
    els: cat([G10.road([0, 0.2]), G10.trace('RRDDR', BLUE, [1, '往右'], { out: [2, 0] }), G10.trace('DRRRD', ORANGE, [1, '往下', 0.4], { out: [2, 0] })], G10.ends([0, 0.3]), [badge('?', G10.X(2), G10.Y(1), [2, '每个'], { color: RED }), G10.into(1, 2, 'l', BLUE, [2, '左边']), G10.into(1, 2, 'u', ORANGE, [2, '上边']),
      lbl(1470, 330, '从 A 到 B，最短的路几条？', INK, [0, 0.4], { size: 54 }), lbl(1470, 460, '只能往右、往下', BLUE, [1, '只能'], { size: 58 }), node(1470, 640, 560, '左边的数 + 上边的数', RED, [3, '左边'], { size: 54 })]) })

  /* 11 标数 */
  S.push({ tag: '第二招 | 左边加上边',
    beats: [
      B('一直往右的，都只有 1 种，标 1；', '一直往右的，只有一种，标一；'),
      B('一直往下的，也只有 1 种，标 1。', '一直往下的，也只有一种，标一。'),
      B('这个路口：左边 1，上边 1，1 + 1 = 2；', '这个路口：左边一，上边一，一加一，等于二；'),
      B('接着标：2 + 1 = 3，3 + 1 = 4；', '接着往右标：二加一，等于三；三加一，等于四；'),
      B('下面一排：1 + 2 = 3，3 + 3 = 6，', '下面一排：一加二，等于三；三加三，等于六；'),
      B('6 + 4 = 10，从 A 到 B 有 10 条路！', '六加四，等于十！从 A 到 B，有十条路！', OK)],
    els: cat([G10.road(0)], G10.lets(0), [1, 2, 3].map(function (k) { return G10.m(0, k, [0, '标一', (k - 1) * 0.15]) }), [1, 2].map(function (r) { return G10.m(r, 0, [1, '标一', (r - 1) * 0.15]) }), [G10.m(1, 1, [2, '等于二'], { color: RED }), G10.into(1, 1, 'l', BLUE, [2, '左边'], { out: [3, 0] }), G10.into(1, 1, 'u', ORANGE, [2, '上边'], { out: [3, 0] }), G10.m(1, 2, [3, '等于三'], { color: RED }), G10.m(1, 3, [3, '等于四'], { color: RED }), G10.m(2, 1, [4, '等于三'], { color: RED }), G10.m(2, 2, [4, '等于六'], { color: RED }), G10.m(2, 3, [5, '等于十'], { color: RED, r: 42 }), G10.into(2, 3, 'l', BLUE, [5, 0]), G10.into(2, 3, 'u', ORANGE, [5, 0.2])],
      expr('1 + 1 = 2', 1480, 340, 80, [2, '一加']), expr('2 + 1 = 3', 1480, 440, 80, [3, '二加'], { out: [4, 0] }), expr('3 + 1 = 4', 1480, 540, 80, [3, '三加'], { out: [4, 0] }), expr('1 + 2 = 3', 1480, 440, 80, [4, '一加']), expr('3 + 3 = 6', 1480, 540, 80, [4, '三加']), expr('6 + 4 = 10', 1480, 640, 80, [5, '六加'], { color: { 0: BLUE, 2: ORANGE, 4: RED } }), [stamp(1480, 780, '10 条路', [5, '十条'], { size: 78 })]) })

  /* 13 缺角 */
  var h13 = { '0,3': 1 }, G13 = gridG(3, 2, 330, 320, 230, h13)
  S.push({ tag: '第二招 | 缺了一角',
    beats: [
      B('右上角缺了一块，没有路，有几条？', '要是右上角，缺了一块，没有路呢？', Q),
      B('边上照样标 1；这里 2，这里 3；', '边上，照样标一；中间，标二，标三；'),
      B('到这儿，上边没有路，不加！还是 3；', '到了这儿，上边没有路，不能加！只从左边来，还是三；', UP),
      B('下面 3、6，6 + 3 = 9，有 9 条！', '下面，标三，标六；六加三，等于九，有九条！', OK)],
    els: cat([G13.road([0, 0.2])], G13.lets([0, 0.3]), [svg(G13.X(2) + 8, G13.Y(0) - 4, 226, 226, '<rect x="4" y="4" width="216" height="216" rx="8" fill="none" stroke="' + GREY + '" stroke-width="4" stroke-dasharray="12 11"/>', [0, '缺了'], { anim: 'fade' }), lbl(G13.X(2) + 120, G13.Y(0) + 108, '没有路', GREY, [0, '没有'], { size: 46 }), G13.m(0, 1, [1, '标一']), G13.m(0, 2, [1, '标一', 0.1]), G13.m(1, 0, [1, '标一', 0.2]), G13.m(2, 0, [1, '标一', 0.3]), G13.m(1, 1, [1, '标二']), G13.m(1, 2, [1, '标三']), G13.into(1, 3, 'l', BLUE, [2, '只从']), G13.m(1, 3, [2, '还是'], { color: RED }), G13.m(2, 1, [3, '标三'], {}), G13.m(2, 2, [3, '标六'], {}), G13.m(2, 3, [3, '等于九'], { color: RED, r: 42 }),
      lbl(1480, 330, '缺了一角，几条？', INK, [0, 0.4], { size: 60 }), lbl(1480, 480, '上边没有路，不加', RED, [2, '上边'], { size: 58 })], expr('6 + 3 = 9', 1480, 630, 92, [3, '六加'], { color: { 0: BLUE, 2: ORANGE, 4: RED } }), [stamp(1480, 775, '9 条', [3, '九条'], { size: 78 })]) })

  /* 14 你来试：修路 */
  var h14 = { '1,1': 2 }, G14 = gridG(3, 2, 280, 290, 180, h14)
  S.push({ tag: '第二招 | 你来试',
    beats: [
      B('你来试：打叉的路口在修路，不能过，', '你来试：打叉的路口，在修路，不能过，', Q),
      B('从 A 到 B 最短的路，有几条？', '从 A 到 B，最短的路，有几条？', Q5),
      B('不能过的标 0，和坏楼梯一样！', '不能过的路口，标零，和坏楼梯一样！'),
      B('旁边 0 + 1 = 1，再旁边 1 + 1 = 2；', '它右边，零加一，等于一；再右边，一加一，等于二；'),
      B('下面 1 + 0 = 1，1 + 1 = 2，2 + 2 = 4 条！', '下面一排：一，二，最后，二加二，等于四条！', OK)],
    els: cat([G14.road([0, 0.2])], G14.lets([0, 0.3]), [cross(G14.X(1), G14.Y(1), [0, '打叉'], 84, { out: [2, '标零'] }), G14.m(1, 1, [2, '标零'], { color: GREY }), G14.m(0, 1, [2, 0]), G14.m(0, 2, [2, 0.1]), G14.m(0, 3, [2, 0.2]), G14.m(1, 0, [2, 0.3]), G14.m(2, 0, [2, 0.4]), G14.m(1, 2, [3, '等于一'], { color: RED }), G14.m(1, 3, [3, '等于二'], { color: RED }), G14.m(2, 1, [4, '一，#2'], { color: RED }), G14.m(2, 2, [4, '二，'], { color: RED }), G14.m(2, 3, [4, '四条'], { color: RED, r: 42 }),
      lbl(1440, 310, '最短的路，几条？', RED, [1, 0], { size: 60 }), slot('a14', 1440, 460, [1, 0], 185), think('a14', [1, '几条', 0.4]), fill('a14', [4, '四条'], '4'), lbl(1440, 640, '不能过的标 0', GREY, [2, '标零'], { size: 58 })], expr('2 + 2 = 4', 1440, 770, 88, [4, '二加'], { color: { 4: RED } })) })

  /* 15 经过 C */
  var G15 = gridG(3, 2, 330, 320, 230)
  function cn(r, k, v, at, o) { return badge(v, G15.X(k), G15.Y(r), at, Object.assign({ r: 32 }, o || {})) }
  S.push({ tag: '第二招 | 一定要经过 C',
    beats: [
      B('要是一定得经过 C 呢？', '要是，一定要经过路口 C 呢？', Q),
      B('分两段：先从 A 标到 C，2 种；', '分成两段：先从 A，标到 C，一加一，两种；'),
      B('再从 C 重新标到 B：1、1、1，2，3 种。', '再从 C，重新标到 B：一，一，一，加出二，加出三，三种。'),
      B('前面每种走法，后面都能接 3 种：', '前面每一种走法，后面，都能接三种：'),
      B('3 × 2 = 6，一共 6 条！', '三乘二，等于六，一共六条！', OK)],
    els: cat([G15.road([0, 0.2])], G15.lets([0, 0.3]), [svg(G15.X(0) - 46, G15.Y(0) - 46, 322, 322, '<rect x="4" y="4" width="314" height="314" rx="30" fill="rgba(63,127,196,0.12)" stroke="' + BLUE + '" stroke-width="4" stroke-dasharray="13 11"/>', [1, '先从'], { anim: 'fade' }), svg(G15.X(1) - 46, G15.Y(1) - 46, 552, 322, '<rect x="4" y="4" width="544" height="314" rx="30" fill="rgba(217,68,58,0.10)" stroke="' + RED + '" stroke-width="4" stroke-dasharray="13 11"/>', [2, '再从'], { anim: 'fade' }), num(G15.X(1) + 62, G15.Y(1) - 76, 'C', RED, [0, '路口'], 60), cn(1, 1, '★', [0, '路口'], { color: RED, fill: '#fde3df', out: [1, '两种'] }), cn(0, 1, 1, [1, '标到']), cn(1, 0, 1, [1, '标到', 0.2]), cn(1, 1, 2, [1, '两种'], { r: 38, fill: '#e2edf8', glow: [3, '每一'] }), cn(1, 2, 1, [2, '一，'], { color: RED }), cn(1, 3, 1, [2, '一，#2'], { color: RED }), cn(2, 1, 1, [2, '一，#3'], { color: RED }), cn(2, 2, 2, [2, '出二'], { color: RED }), cn(2, 3, 3, [2, '出三'], { color: RED, r: 38, glow: [3, '接三'] }),
      lbl(1480, 310, '一定要经过 C，几条？', INK, [0, 0.3], { size: 56 }), lbl(1480, 420, 'A 到 C：2 种', BLUE, [1, '两种'], { size: 58 }), lbl(1480, 510, 'C 到 B：3 种', RED, [2, '三种'], { size: 58 })], expr('3 × 2 = 6', 1480, 650, 92, [4, '三乘'], { at: { 3: [4, '等于'], 4: [4, '于六'] }, color: { 0: RED, 2: BLUE } }), [stamp(1480, 790, '6 条', [4, '六条'], { size: 78 })]) })

  S.push(H.mapScene(M, 2, '两招都学会了！来个挑战！', '两招都学会了！来个挑战！'))

  /* 17 挑战 */
  function coin(v, x, y, s, at) { return c(x, y, s, s, '<g transform="scale(' + s / 100 + ')"><circle cx="50" cy="50" r="45" fill="' + (v === 2 ? '#f3c95a' : '#c9ced6') + '" stroke="' + INK + '" stroke-width="5"/><circle cx="50" cy="50" r="34" fill="none" stroke="#fffaf0" stroke-width="4"/><text x="50" y="67" font-family="Num" font-weight="700" font-size="46" text-anchor="middle" fill="' + INK + '">' + v + '</text></g>', at) }
  var f17 = W(8, [2, 3])
  S.push({ tag: '挑战 | 这次用哪一招？',
    beats: [
      B('挑战：只有 2 元、3 元的游戏币，一枚一枚投，', '挑战：只有两元，和三元的游戏币，一枚一枚投，', Q),
      B('正好投够 8 元，先后不同算不同，有几种投法？', '正好投够八元，先后不同算不同，有几种投法？', Q5),
      B('用第一招：最后一枚，是 2 元或 3 元！', '用第一招：最后一枚，是两元，或三元！'),
      B('1 元投不出，标 0；2 元、3 元，各 1 种；', '一元，投不出来，标零；两元，三元，各一种；'),
      B('4 元 1 种，5 元 2 种，6 元 2 种；', '往后，加前两格和前三格：四元一种，五元两种，六元两种；'),
      B('7 元 2 + 1 = 3，8 元 2 + 2 = 4，4 种！', '七元，二加一，三种；八元，二加二，四种！', OK)],
    els: cat([coin(2, 480, 270, 120, [0, '两元']), coin(3, 640, 270, 120, [0, '三元']), lbl(1290, 235, '投够 8 元，先后不同算不同', INK, [1, 0], { size: 52 }), lbl(1080, 350, '有几种投法？', RED, [1, '有几'], { size: 60 }), slot('a17', 1490, 380, [1, '有几'], 165), think('a17', [1, '有几种投法', 1.1]), fill('a17', [5, '四种'], '4'), lbl(560, 400, '最后一枚：2 元或 3 元', BLUE, [2, '最后'], { size: 52 })],
      flat(rep(8, function (i) { var x = 260 + i * 200, at = [[3, '标零'], [3, '两元'], [3, '三元'], [4, '四元'], [4, '五元'], [4, '六元'], [5, '七元'], [5, '八元']][i]; return [lbl(x, 660, (i + 1) + ' 元', GREY, [2, 0.2 + i * 0.05], { size: 46 }), badge(f17[i + 1], x, 575, at, { r: 46, color: i === 7 ? RED : i ? BLUE : GREY })] })),
      [H.brace(260 + 4 * 200 - 50, 260 + 5 * 200 + 50, 755, '2 + 2', RED, [5, '二加二']), lbl(600, 800, '3+3+2、3+2+3、2+3+3、2+2+2+2', GREY, [5, '四种', 0.3], { size: 46 }), stamp(1590, 800, '4 种', [5, '四种'], { size: 78 })]) })

  S.push(H.chant([['最后一步哪里来，几处来的加起来；', '最后一步，哪里来；几^处来的，加起来；'], ['路口标上小数字，左边上边合起来。', '路口，标上小数~字；左边，上边，合起来。']]))
  S.push(H.ending(M, [['想一想：一段楼梯有 10 级，', '想一想：一段楼梯，有十级，', '楼梯有 10 级，每步上 1 级或 2 级'], ['每步 1 级或 2 级，有几种走法？', '每步上一级，或者两级，有几种走法？', '有几种走法？']]))

  var Tc = stairs(5, 270, 870, 130, 58, 0), Gc = gridG(3, 2, 1210, 560, 135)
  S.cover = H.cover('计数与枚举', '上楼梯和走格子', '最后一步，从哪里来？', cat(Tc, [1, 2, 3, 5, 8].map(function (v, i) { return badge(v, Tc.x(i + 1), Tc.y(i + 1) - 44, 0, { r: 34, color: i === 4 ? RED : BLUE }) }), [Gc.road(0)], Gc.lets(0), flat(rep(3, function (r) { return rep(4, function (k) { return r + k ? Gc.m(r, k, 0, { color: r === 2 && k === 3 ? RED : BLUE }) : null }) })).filter(Boolean)))
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
