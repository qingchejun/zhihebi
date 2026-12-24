/* 分镜公用帮手（2026-12-24 起，二年级第一课收的；一年级的老分镜各带一份，不改）。
 * 浏览器里 render.html 先载入本文件，全局名 HELPERS；node 里（make.py / lint.py / register.js）由 scenes.js 自己 require。
 * scenes.js 开头这样写：
 *   var SCENES = (function () {
 *     var H = typeof HELPERS !== 'undefined' ? HELPERS : require('./helpers.js')
 *     var B = H.B, lbl = H.lbl …
 * 只放各课都用得上的；某一课独有的画法写在那一课里。改这里不影响已经渲好的视频，但老分镜重渲时会用到新版，改动要兼容。
 *
 * 字和框   lbl 手写体字、num 数字、node 圆角框、stamp 印章、check 勾、cross 红叉、brace 大括号、slot + fill 待填框、think 倒计时、ask 题目两行
 * 线       line2、flowArrow 往下、harrow 横箭头、pill 圆角长圈、under 算式下面画线、slash 划掉
 * 东西     item、many 一排、plateOf 一盘几个、rings 几个一圈、rest 剩下的虚线圈、dots 点阵（一行或一列一个元素）、ghost 虚线空位
 * 算式     expr 一条算式每个数和符号单独一个元素（'_' 是待填框），返回数组带 .xs 各记号的中心、.x0 .x1 两头
 *          circ 带圆圈的填符号算式：'12 ○ 3 ○ 5 = 9'，o.ops / o.ats 逐个揭晓符号，圆圈 id 是 o.id + 0、1…，.cs 圆圈中心，其余同 expr
 * 题目     para 一行字拆成几段（数字单独一个元素），可以只亮、只划掉其中一段，带 .xs .ws（配 slash()、under()）
 * 整场     map / mapScene 知识地图（2 枝、3 枝；4 枝时改成四行，左边情况、右边招）、chant 口诀、opening 开场、ending 结尾、cover 封面
 */
var HELPERS = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'
  var H = { RED: RED, BLUE: BLUE, GREEN: GREEN, GREY: GREY, ORANGE: ORANGE, INK: INK }

  /* 一句：say 里在字后面加 ^ 或 ~ 定读音，逐字写明；字幕和锚点不受影响。
   * 「数」一定要写明（数^ 蜀 / 数~ 树），漏了就报错；「圈」一律读 quān，不用写。 */
  var RD = {
    '数^': '蜀', '数~': '树', '行^': '航', '长^': '常', '当^': '荡', '量^': '良', '只^': '直', '只~': '支', '转^': '赚', '差^': '岔', '差~': '插',
    '划^': '画', '挨^': '哀', '倒^': '到', '几^': '挤', '空^': '崆', '空~': '控', '地^': '的', '少^': '勺', '斜^': '斜', '得^': '德', '间^': '建'
  }
  H.B = function (sub, say, o) {
    var b = { sub: sub, say: say.replace(/[\^~]/g, '') }
    if (/数(?![\^~学])/.test(say)) throw new Error('「数」没写读音：' + say)
    var t = say.replace(/.[\^~]/g, function (m) { if (!RD[m]) throw new Error('没有读音记号 ' + m); return RD[m] }).replace(/圈/g, '悛')
    if (t !== b.say) b.tts = t
    for (var k in o || {}) b[k] = o[k]
    return b
  }
  H.Q = { rate: '-6%' }; H.Q5 = { rate: '-6%', pause: 5 }; H.UP = { pitch: '+5Hz' }; H.OK = { pitch: '+5Hz', pause: 1 }

  function cat() { return Array.prototype.concat.apply([], arguments) }
  function rep(n, f) { var a = []; for (var i = 0; i < n; i++) a.push(f(i)); return a }
  /* 手写体里的阿拉伯数字换成 Num 字体（0 不会看成方块） */
  function N(s) { return String(s).replace(/<[^>]*>|\d+/g, function (m) { return m.charAt(0) === '<' ? m : '<span style="font-family:Num;font-weight:600">' + m + '</span>' }) }
  /* 锚点往后挪 dt 秒 */
  function add(at, dt) {
    if (!Array.isArray(at)) return [at, dt]
    if (typeof at[1] === 'string') return [at[0], at[1], (at[2] || 0) + dt]
    return [at[0], (at[1] || 0) + dt]
  }
  function lbl(x, y, s, color, at, o) {
    o = o || {}
    var f = o.font || 'kl'
    return { t: 'txt', id: o.id, x: x, y: y, s: f === 'kl' ? N(s) : s, size: o.size || 44, font: f, color: color || GREY, at: at, out: o.out, outDur: o.outDur, anim: o.anim, glow: o.glow, glow2: o.glow2, dim: o.dim, overlapOk: true, move: o.move }
  }
  function num(x, y, s, color, at, size, o) { var p = {}; for (var k in o || {}) p[k] = o[k]; p.font = 'num'; p.size = size || 60; return lbl(x, y, s, color, at, p) }
  function fill(id, at, val) { return { t: 'fill', id: id, at: at, val: val } }
  function svg(x0, y0, w, h, html, at, o) {
    o = o || {}
    return { t: 'svg', id: o.id, x: x0 + w / 2, y: y0 + h / 2, w: w, h: h, html: html, at: at, out: o.out, outDur: o.outDur, draw: o.draw, dur: o.dur, glow: o.glow, glow2: o.glow2, anim: o.anim, dim: o.dim, overlapOk: o.overlapOk !== false, move: o.move }
  }
  var AP = 'class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"'
  function node(cx, cy, w, text, color, at, o) {
    o = o || {}
    var fs = o.size || 40, h = fs + 34
    var html = '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="14" fill="#fffaf0" stroke="' + color + '" stroke-width="4"/>' +
      '<text x="' + w / 2 + '" y="' + (h / 2 + fs * 0.36) + '" font-family="KL" font-size="' + fs + '" text-anchor="middle" fill="' + INK + '">' + text.replace(/\d+/g, '<tspan font-family="Num" font-weight="600">$&</tspan>') + '</text>'
    return svg(cx - w / 2, cy - h / 2, w, h, html, at, { out: o.out, glow: o.glow, anim: 'pop', dim: o.dim, overlapOk: !!o.overlapOk })
  }
  function flowArrow(x, y1, y2, at, o) { return { t: 'varrow', x: x, y1: y1, y2: y2, color: (o && o.color) || GREY, at: at, out: o && o.out } }
  function line2(x1, y1, x2, y2, at, o) { return { t: 'seg', x1: x1, y1: y1, x2: x2, y2: y2, color: (o && o.color) || GREY, sw: (o && o.sw) || 5, at: at, out: o && o.out } }
  /* y 写方框中线就行（引擎的箭头线比 y 低 15，这里已经减掉） */
  function harrow(x1, x2, y, color, at, o) { return { t: 'harrow', x1: x1, x2: x2, y: y - 15, color: color, at: at, out: o && o.out } }
  /* 红色手画的叉，s = 边长；不会和乘号混 */
  function cross(x, y, at, s, o) {
    s = s || 80
    var html = '<g transform="scale(' + s / 80 + ')"><path ' + AP + ' d="M12 12 L68 68 M68 12 L12 68" fill="none" stroke="' + RED + '" stroke-width="10" stroke-linecap="round"/></g>'
    return svg(x - s / 2, y - s / 2, s, s, html, at, { draw: true, dur: 0.35, out: (o || {}).out })
  }
  function stamp(x, y, s, at, o) { return { t: 'stamp', x: x, y: y, s: N(s), color: (o && o.color) || RED, size: (o && o.size) || 60, rot: -4, at: at, out: o && o.out } }
  function check(x, y, at, o) { return { t: 'check', x: x, y: y, at: at, sfx: o && o.sfx, out: o && o.out } }
  /* 大括号线在 y 上面约 48：放在东西下面时，y 比它的下边缘低 55 左右 */
  function brace(x1, x2, y, label, color, at, o) { return { t: 'brace', x: (x1 + x2) / 2, y: y, w: x2 - x1, label: N(label), color: color, at: at, out: o && o.out } }
  function slot(id, x, y, at, size, o) { return { t: 'slot', id: id, x: x, y: y, size: size || 120, at: at, out: o && o.out } }
  function think(id, at) { return { t: 'think', x: 960, y: 790, at: at, from: 5, pulse: id } }
  /* 题目两行：第一行黑、第二行（问句）红 */
  function ask(s1, at1, s2, at2, o) { o = o || {}; return [lbl(960, 220, s1, INK, at1, { size: o.size || 56 })].concat(s2 ? [lbl(960, 298, s2, RED, at2, { size: o.size2 || 52 })] : []) }

  /* ---------- 东西 ---------- */
  function item(k, x, y, size, at, o) { o = o || {}; return { t: 'item', k: k, x: x, y: y, size: size, at: at, out: o.out, outDur: o.outDur, anim: o.anim, dim: o.dim, glow: o.glow, glow2: o.glow2, move: o.move, overlapOk: true } }
  function many(k, n, x0, y, size, g, at, o) { o = o || {}; return rep(n, function (i) { return item(k, x0 + i * g, y, size, add(at, i * (o.st === undefined ? 0.04 : o.st)), { out: o.out, glow: o.glow && o.glow(i), dim: o.dim }) }) }
  /* 从上往下看的圆盘子，里面摆 n 个；r 盘子半径。一盘是一组元素，盘子先出、东西跟着出 */
  var SPOT = { 1: [[0, 0]], 2: [[-1, 0], [1, 0]], 3: [[0, -1], [-1, 0.75], [1, 0.75]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1.25, -1], [1.25, -1], [0, 0], [-1.25, 1.05], [1.25, 1.05]], 6: [[-1.5, -0.95], [0, -0.95], [1.5, -0.95], [-1.5, 0.95], [0, 0.95], [1.5, 0.95]] }
  function dish(cx, cy, r, at, o) {
    var w = r * 2 + 16, c = r + 8
    return svg(cx - c, cy - c, w, w, '<circle cx="' + (c + 4) + '" cy="' + (c + 5) + '" r="' + r + '" fill="rgba(80,60,30,0.16)"/><circle cx="' + c + '" cy="' + c + '" r="' + r + '" fill="#fffaf0" stroke="' + INK + '" stroke-width="4.5"/><circle cx="' + c + '" cy="' + c + '" r="' + r * 0.84 + '" fill="none" stroke="#d8c3a0" stroke-width="3"/>', at, { anim: 'pop', out: o && o.out, dim: o && o.dim, glow: o && o.glow })
  }
  function spots(n, r) { var u = r * (n > 4 ? 0.38 : 0.4); return SPOT[n].map(function (p) { return [p[0] * u, p[1] * u] }) }
  function plateOf(k, n, cx, cy, r, at, o) {
    o = o || {}
    var s = o.size || r * (n > 4 ? 0.62 : 0.8)
    return [dish(cx, cy, r, at, o)].concat(spots(n, r).map(function (p, i) { return item(k, cx + p[0], cy + p[1], s, add(at, 0.1 + i * 0.03), { out: o.out, glow: o.glowIn, dim: o.dim }) }))
  }
  /* 圆角长圈，一笔画出（引擎的 loop 是椭圆，一排东西会压到两头） */
  function pill(cx, cy, w, h, color, at, dashed, o) {
    var r = Math.min(h / 2 - 4, w / 2 - 4, 58), d = 'M' + (w / 2) + ' 4 H' + (w - 4 - r) + ' A' + r + ' ' + r + ' 0 0 1 ' + (w - 4) + ' ' + (4 + r) + ' V' + (h - 4 - r) + ' A' + r + ' ' + r + ' 0 0 1 ' + (w - 4 - r) + ' ' + (h - 4) + ' H' + (4 + r) + ' A' + r + ' ' + r + ' 0 0 1 4 ' + (h - 4 - r) + ' V' + (4 + r) + ' A' + r + ' ' + r + ' 0 0 1 ' + (4 + r) + ' 4 Z'
    var p = dashed ? { anim: 'fade' } : { draw: true, dur: 0.5 }; p.out = o && o.out; p.dim = o && o.dim
    return svg(cx - w / 2, cy - h / 2, w, h, '<path ' + (dashed ? 'stroke-dasharray="16 12"' : AP) + ' d="' + d + '" fill="' + ((o && o.fill) || 'none') + '" stroke="' + color + '" stroke-width="6" stroke-linecap="round"/>', at, p)
  }
  /* 一排东西（第 i 个在 x0 + i·g）k 个一圈圈 m 圈；at(j) 第 j 圈的时刻；o.num 下面写第几圈 */
  function rings(k, m, x0, y, g, h, at, o) {
    o = o || {}
    return cat.apply(null, rep(m, function (j) {
      var cx = x0 + g * (j * k + (k - 1) / 2), c = (j + (o.c0 || 0)) % 2 ? RED : BLUE
      return [pill(cx, y, k * g - 6, h, c, at(j))].concat(o.num ? [num(cx, y + h / 2 + 38, String(j + 1), c, at(j), 46)] : [])
    }))
  }
  function rest(k, from, x0, y, g, h, at) { return pill(x0 + g * (from + (k - 1) / 2), y, k * g - 6, h, GREY, at, true) }
  /* 点阵：第一个点的中心在 (x0, y0)，间距 g。by 'row' 一行一个元素、'col' 一列一个元素；at(i) 第 i 行（列）的时刻；color 可以是函数 */
  function dots(cols, rows, x0, y0, g, r, color, at, o) {
    o = o || {}
    var by = o.by || 'row', n = by === 'row' ? rows : cols, m = by === 'row' ? cols : rows, p = r + 5
    return rep(n, function (i) {
      var c = typeof color === 'function' ? color(i) : color, w = by === 'row' ? (m - 1) * g + 2 * p : 2 * p, h = by === 'row' ? 2 * p : (m - 1) * g + 2 * p
      var html = rep(m, function (j) { return '<circle cx="' + (by === 'row' ? p + j * g : p) + '" cy="' + (by === 'row' ? p : p + j * g) + '" r="' + r + '" fill="' + c + '" stroke="' + INK + '" stroke-width="3.5"/>' }).join('')
      return svg(x0 - p + (by === 'row' ? 0 : i * g), y0 - p + (by === 'row' ? i * g : 0), w, h, html, at(i), { anim: 'fade', out: o.out, dim: o.dim, move: o.move && o.move(i) })
    })
  }
  function ghost(x, y, r, color, at, o) { return svg(x - r - 5, y - r - 5, 2 * r + 10, 2 * r + 10, '<circle cx="' + (r + 5) + '" cy="' + (r + 5) + '" r="' + r + '" fill="rgba(255,250,240,0.6)" stroke="' + color + '" stroke-width="5" stroke-dasharray="11 9"/>', at, { anim: 'pop', out: o && o.out, glow: o && o.glow }) }

  /* ---------- 算式 ---------- */
  function wid(t, size) { return t === '_' ? size * 1.35 : /^\d+$/.test(t) ? t.length * size * 0.6 : /[()]/.test(t) ? size * 0.34 : size * 0.6 }
  /* str 里 '_' 是待填框，id 用 o.id（几个框就加 0、1…）；o.at[i] 单独给第 i 个记号的时刻，o.color[i] 颜色，o.glow[i]，o.out[i] 或 o.out 整条退场 */
  function expr(str, cx, y, size, at, o) {
    o = o || {}
    var tk = str.match(/\d+|[+−×÷()=<>○_]/g), gap = size * 0.3, ws = tk.map(function (t) { return wid(t, size) })
    function g(i) { return tk[i] === '(' || tk[i + 1] === ')' ? size * 0.06 : gap }
    var W = ws.reduce(function (a, b, i) { return a + b + (i < tk.length - 1 ? g(i) : 0) }, 0), x = o.left !== undefined ? o.left : cx - W / 2, e = [], xs = [], k = 0
    e.x0 = x
    tk.forEach(function (t, i) {
      var c = x + ws[i] / 2, a = (o.at && o.at[i]) || at, out = Array.isArray(o.out) && Array.isArray(o.out[0]) ? undefined : o.out
      if (o.outs && o.outs[i] !== undefined) out = o.outs[i]
      xs.push(c)
      if (t === '_') e.push(slot((o.id || 'q') + (k++ || ''), c, y, a, size * 1.3, { out: out }))
      else e.push(num(c, y, t, (o.color && o.color[i]) || o.c || INK, a, size, { out: out, glow: o.glow && o.glow[i], glow2: o.glow2 && o.glow2[i], dim: o.dim && o.dim[i], anim: o.anim }))
      x += ws[i] + g(i)
    })
    e.x1 = cx + W / 2; if (o.left !== undefined) e.x1 = o.left + W
    e.xs = xs; e.ws = ws
    return e
  }
  /* 给算式 e 的第 i～j 个记号下面画一条线 */
  function under(e, i, j, y, color, at, o) { var a = e.xs[i] - e.ws[i] / 2 - 4, b = e.xs[j] + e.ws[j] / 2 + 4; return svg(a, y - 8, b - a, 16, '<path ' + AP + ' d="M5 9 Q' + (b - a) / 2 + ' 4 ' + (b - a - 5) + ' 8" fill="none" stroke="' + color + '" stroke-width="8" stroke-linecap="round"/>', at, { draw: true, dur: 0.45, out: o && o.out }) }
  /* 一条斜线划掉，字还看得清 */
  function slash(x, y, w, h, at, o) { return svg(x - w / 2, y - h / 2, w, h, '<path ' + AP + ' d="M6 ' + (h - 6) + ' L' + (w - 6) + ' 6" fill="none" stroke="' + ((o && o.color) || RED) + '" stroke-width="9" stroke-linecap="round"/>', at, { draw: true, dur: 0.4, out: o && o.out }) }

  /* 带圆圈的算式：○ 是空圆圈，o.ops[k] 第 k 个圆圈填的符号、o.ats[k] 揭晓时刻；圆圈 id = (o.id || 'c') + k，倒计时 pulse 用；其余同 expr */
  var OPC = { '+': BLUE, '−': RED, '×': ORANGE, '÷': GREEN }
  function circ(str, cx, y, size, at, o) {
    o = o || {}
    var tk = str.match(/\d+|[+−×÷()=○]/g), D = size * 0.92, gap = size * 0.22, k = 0, e = [], xs = [], cs = []
    var ws = tk.map(function (t) { return t === '○' ? D : wid(t, size) })
    var W = ws.reduce(function (a, b) { return a + b }, 0) + gap * (tk.length - 1), x = cx - W / 2
    e.x0 = x; e.x1 = x + W
    tk.forEach(function (t, i) {
      var c = x + ws[i] / 2, a = (o.at && o.at[i]) || at
      xs.push(c)
      if (t === '○') {
        e.push(svg(c - D / 2, y - D / 2, D, D, '<circle cx="' + D / 2 + '" cy="' + D / 2 + '" r="' + (D / 2 - 4) + '" fill="#fffdf6" stroke="' + ORANGE + '" stroke-width="5"/>', a, { id: (o.id || 'c') + k, anim: 'pop', out: o.out }))
        if (o.ats && o.ats[k] !== undefined && o.ats[k] !== null) {
          var g = svg(c - D / 2, y - D / 2, D, D, '<text x="' + D / 2 + '" y="' + (D / 2 + size * 0.27) + '" font-family="Num" font-weight="700" font-size="' + size * 0.8 + '" text-anchor="middle" fill="' + OPC[o.ops[k]] + '">' + o.ops[k] + '</text>', o.ats[k], { anim: 'pop', out: o.out })
          g.sfx = o.quiet ? false : 'reveal'; e.push(g)
        }
        cs.push(c); k++
      } else e.push(num(c, y, t, (o.color && o.color[i]) || INK, a, size, { out: o.out, glow: o.glow && o.glow[i], glow2: o.glow2 && o.glow2[i] }))
      x += ws[i] + gap
    })
    e.xs = xs; e.ws = ws; e.cs = cs
    return e
  }
  /* 一行题目：L = [字, [字, 颜色, { at, glow, glow2, dim }], …]，纯数字的段用数字字体；o.left 左对齐 */
  function para(L, cx, y, size, at, o) {
    o = o || {}
    var P = L.map(function (p) { p = typeof p === 'string' ? [p] : p.slice(); p[0] = p[0].trim(); return p })
    var ws = P.map(function (p) { return /^\d+$/.test(p[0]) ? size * ((0.6 * p[0].length - 0.2 * (p[0].match(/1/g) || []).length) * 1.08 + 0.36) : p[0].split('').reduce(function (a, c) { return a + (c === ' ' ? 0.25 : c.charCodeAt(0) < 128 ? 0.6 : 0.92) }, 0) * size })
    var W = ws.reduce(function (a, b) { return a + b }, 0), x = o.left !== undefined ? o.left : cx - W / 2, xs = []
    var e = P.map(function (p, i) {
      var c = x + ws[i] / 2, q = p[2] || {}; x += ws[i]; xs.push(c)
      return /^\d+$/.test(p[0]) ? num(c, y - size * 0.04, p[0], p[1] || INK, q.at || at, size * 1.08, { glow: q.glow, glow2: q.glow2, dim: q.dim, out: o.out }) : lbl(c, y, p[0], p[1] || INK, q.at || at, { size: size, glow: q.glow, glow2: q.glow2, dim: q.dim, out: o.out })
    })
    e.xs = xs; e.ws = ws
    return e
  }

  /* ---------- 整场 ---------- */
  /* M = { name 课名, w 课名框宽, sit [情况…], mov ['① …', …], kw [情况出现的锚点], kw2 [招出现的锚点] }，2 枝或 3 枝 */
  var MC = [BLUE, RED, GREEN], MC4 = [BLUE, RED, GREEN, ORANGE]
  function mapX(M) { return M.sit.length === 2 ? [540, 1380] : [355, 960, 1565] }
  /* 4 枝：四行，左边情况、右边招 */
  function rowY(i) { return 350 + i * 108 }
  function map4(M, at, lit) {
    var e = [node(960, 230, M.w || 420, M.name, INK, at, { size: 52 })], sits = [], movs = []
    M.sit.forEach(function (s, i) {
      var a = lit ? at : M.kw[i], b = lit ? at : M.kw2[i]
      var sn = node(490, rowY(i), 600, s, MC4[i], a, { size: 44 }); sits.push(sn); e.push(sn)
      e.push(harrow(800, 900, rowY(i), GREY, b))
      var mn = node(1290, rowY(i), 760, M.mov[i], MC4[i], b, { size: 46 }); movs.push(mn); e.push(mn)
    })
    e.sits = sits; e.movs = movs
    return e
  }
  /* 打勾的位置 */
  function ckAt(M, i) { return M.sit.length === 4 ? [1730, rowY(i)] : [mapX(M)[i] + (M.sit.length === 2 ? 215 : 0), 710] }
  function map(M, at, lit) {
    if (M.sit.length === 4) return map4(M, at, lit)
    var X = mapX(M), two = X.length === 2, bw = two ? 720 : 570, fs = two ? 50 : 42, e = [node(960, 230, M.w || 420, M.name, INK, at, { size: 52 })], sits = [], movs = []
    X.forEach(function (x, i) {
      var a = lit ? at : M.kw[i], b = lit ? at : M.kw2[i]
      e.push(line2(960 + (x - 960) * 0.1, 275, x, 377, a))
      var sn = node(x, 422, bw, M.sit[i], MC[i], a, { size: fs }); sits.push(sn); e.push(sn)
      e.push(flowArrow(x, 470, 560, b))
      var mn = node(x, 612, bw, M.mov[i], MC[i], b, { size: fs + 2 }); movs.push(mn); e.push(mn)
    })
    e.sits = sits; e.movs = movs
    return e
  }
  /* 学完第 n 招：学会的打勾，没学的变灰；say 里要有「学会」两个字 */
  function mapScene(M, n, sub, say) {
    var e = map(M, 0, true)
    e.movs.forEach(function (m, k) {
      if (k === n - 1) m.glow = [0, '学会', 0.3]
      if (k >= n) { m.dim = 0; e.sits[k].dim = 0 }
    })
    for (var k = 0; k < n; k++) e.push(check(ckAt(M, k)[0], ckAt(M, k)[1], k === n - 1 ? [0, '学会', 0.3] : 0, { sfx: k === n - 1 ? undefined : false }))
    return { tag: M.name + ' | 学到哪了', beats: [H.B(sub, say, { pitch: '+5Hz', pause: 0.4 })], els: e }
  }
  function mapDone(M) { return map(M, 0, true).concat(M.sit.map(function (x, i) { return check(ckAt(M, i)[0], ckAt(M, i)[1], 0, { sfx: false }) })) }
  function opening(theme, title, els, o) {
    o = o || {}
    return { tag: null, beats: [H.B('小朋友，你好！', '小朋友，你好！', H.UP), H.B(o.sub || '今天，我们来学' + title + '！', o.say || '今天，我们来学' + title + '！')],
      els: [{ t: 'txt', x: 960, y: 230, s: '奥数 · ' + theme, size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' }, { t: 'tape', x: 960, y: 370, s: title, size: o.size || 130, at: [0, 0.2] }].concat(els || []) }
  }
  /* 口诀：L = [[字幕, 配音], …]，2～4 句，一句一行 */
  function chant(L, o) {
    o = o || {}
    var g = L.length > 3 ? 120 : L.length === 3 ? 140 : 170, y0 = 485 - g * (L.length - 1) / 2
    return { tag: '记住口诀',
      beats: L.map(function (l, i) { return H.B(l[0], (i ? '' : '口诀：') + l[1], i === L.length - 1 ? { rate: '-15%', pause: 0.6 } : { rate: '-15%' }) }),
      els: [{ t: 'paper', x: 960, y: 480, w: o.w || 1440, h: g * L.length + 100, at: 0 }].concat(L.map(function (l, i) { return { t: 'chant', x: 960, y: y0 + i * g, s: N(l[0]), color: MC[i % 3], size: o.size || 76, at: i ? [i, 0] : [0, l[1].replace(/[\^~]/g, '').slice(0, 2)] } })) }
  }
  /* 结尾：地图全亮 + 想一想（只问不答，qs = [[字幕, 配音, 画面上写的], …]）+ 快去练习纸上试试吧 */
  function ending(M, qs) {
    var n = qs.length
    return { tag: '今天学会了',
      beats: qs.map(function (q, i) { return H.B(q[0], q[1], i === n - 1 ? { rate: '-6%', pause: 1 } : H.Q) }).concat([H.B('快去练习纸上试试吧！', '快去练习纸上，试试吧！')]),
      els: mapDone(M).concat(qs.filter(function (q) { return q[2] }).map(function (q, i, a) { return lbl(960, a.length === 1 ? 830 : 800 + i * 72, q[2], i === a.length - 1 ? RED : INK, [qs.indexOf(q), 0.1], { size: 50, out: [n, 0] }) }), [{ t: 'tape', x: 960, y: 835, s: '快去练习纸上试试吧！', size: 50, at: [n, 0.1] }]) }
  }
  function cover(theme, title, sub, els) {
    var c = { tag: null, els: [{ t: 'txt', x: 960, y: 105, s: '奥数 · ' + theme + ' · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 }, { t: 'tape', x: 960, y: 280, s: title, size: 150, at: 0 }, { t: 'txt', x: 960, y: 430, s: sub, size: 64, color: RED, font: 'kl', at: 0 }].concat(els) }
    c.els.forEach(function (e) { e.at = 0; delete e.out; delete e.dim; delete e.glow; delete e.move })
    return c
  }

  var all = { cat: cat, rep: rep, N: N, add: add, lbl: lbl, num: num, fill: fill, svg: svg, AP: AP, node: node, flowArrow: flowArrow, line2: line2, harrow: harrow, cross: cross, stamp: stamp, check: check, brace: brace, slot: slot, think: think, ask: ask,
    item: item, many: many, dish: dish, spots: spots, plateOf: plateOf, pill: pill, rings: rings, rest: rest, dots: dots, ghost: ghost, expr: expr, circ: circ, para: para, under: under, slash: slash, map: map, mapScene: mapScene, mapDone: mapDone, opening: opening, chant: chant, ending: ending, cover: cover }
  for (var k in all) H[k] = all[k]
  return H
})()
if (typeof module !== 'undefined') module.exports = HELPERS
