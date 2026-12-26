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
 *          有余数的除法直接写 '17 ÷ 5 = 3……2'，…… 也是一个记号
 *          circ 带圆圈的填符号算式：'12 ○ 3 ○ 5 = 9'，o.ops / o.ats 逐个揭晓符号，圆圈 id 是 o.id + 0、1…，.cs 圆圈中心，其余同 expr
 * 题目     para 一行字拆成几段（数字单独一个元素），可以只亮、只划掉其中一段，带 .xs .ws（配 slash()、under()）
 * 连线图   graph(点, 边, {x, y, s}) 一笔画、过桥这类点和线的图：lines 线、dots 点、labels 字母、degs 每点几条线（单数红双数蓝）、
 *          walk 一条一条描过去、pen 铅笔（或小人）跟着走、edge 单独一条（虚线 = 要添的）、cut 去掉的叉；odds() / euler() 核对用，走法写错会报错
 * 短写法   T 右边一行字、E 右边一行算式（等号跟着前一个数出）、pic 自己画的 100×100 小图、flat 数组摊平
 * 二下加的 bars 线段图（一段一个元素）+ rbrace 右边大括号「一共」、remain 几个一圈带余下的、cyc 一轮一轮排下去、poly 图形一条边一条边描（周长）
 * 二下 15～17 加的 tiles 字牌一排（能圈、能盖色、能划掉）、jump 跳一跳的弧线、circle 小朋友围成一圈、walkTo 一样东西一步一步走
 * 二下 28～30 加的 stones 取石子（按组圈、谁拿的变谁的颜色）、winlose 从头标输赢、pails 倒水的桶（1 升一层）、pourTable 倒水记录表
 * 整场     map / mapScene 知识地图（2 枝、3 枝；4 枝时改成四行，左边情况、右边招）、chant 口诀、opening 开场、ending 结尾、cover 封面
 */
var HELPERS = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'
  var H = { RED: RED, BLUE: BLUE, GREEN: GREEN, GREY: GREY, ORANGE: ORANGE, INK: INK }

  /* 一句：say 里在字后面加 ^ 或 ~ 定读音，逐字写明；字幕和锚点不受影响。
   * 「数」一定要写明（数^ 蜀 / 数~ 树），漏了就报错；「圈」一律读 quān，不用写。 */
  var RD = {
    '数^': '蜀', '数~': '树', '行^': '航', '长^': '常', '当^': '荡', '量^': '良', '只^': '直', '只~': '支', '转^': '赚', '差^': '岔', '差~': '插',
    '划^': '画', '挨^': '哀', '倒^': '到', '几^': '挤', '空^': '崆', '空~': '控', '地^': '的', '少^': '勺', '斜^': '斜', '得^': '德', '间^': '建',
    '种^': '众', '称^': '撑', '重^': '众', '重~': '虫', '场^': '厂'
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
  /* 手写体里的阿拉伯数字、大写字母换成 Num 字体（0 不会看成方块，C、D 不会变形） */
  function N(s) { return String(s).replace(/<[^>]*>|\d+|[A-Z]+/g, function (m) { return m.charAt(0) === '<' ? m : '<span style="font-family:Num;font-weight:600">' + m + '</span>' }) }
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
      '<text x="' + w / 2 + '" y="' + (h / 2 + fs * 0.36) + '" font-family="KL" font-size="' + fs + '" text-anchor="middle" fill="' + INK + '">' + text.replace(/\d+|[A-Z]+/g, '<tspan font-family="Num" font-weight="600">$&</tspan>') + '</text>'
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
  function wid(t, size) { return t === '……' ? size * 0.95 : t === '_' ? size * 1.35 : /^\d+$/.test(t) ? t.length * size * 0.6 : /[()]/.test(t) ? size * 0.34 : size * 0.6 }
  /* str 里 '_' 是待填框，id 用 o.id（几个框就加 0、1…）；o.at[i] 单独给第 i 个记号的时刻，o.color[i] 颜色，o.glow[i]，o.out[i] 或 o.out 整条退场 */
  function expr(str, cx, y, size, at, o) {
    o = o || {}
    var tk = str.match(/\d+|……|[+−×÷()=<>○_]/g), gap = size * 0.3, ws = tk.map(function (t) { return wid(t, size) })
    function g(i) { return tk[i] === '(' || tk[i + 1] === ')' ? size * 0.06 : gap }
    var W = ws.reduce(function (a, b, i) { return a + b + (i < tk.length - 1 ? g(i) : 0) }, 0), x = o.left !== undefined ? o.left : cx - W / 2, e = [], xs = [], k = 0
    e.x0 = x
    tk.forEach(function (t, i) {
      var c = x + ws[i] / 2, a = (o.at && o.at[i]) || at, out = Array.isArray(o.out) && Array.isArray(o.out[0]) ? undefined : o.out
      if (o.outs && o.outs[i] !== undefined) out = o.outs[i]
      xs.push(c)
      if (t === '_') e.push(slot((o.id || 'q') + (k++ || ''), c, y, a, size * 1.3, { out: out }))
      else if (t === '……') e.push(svg(c - size * 0.48, y - 10, size * 0.96, 24, rep(6, function (d) { return '<circle cx="' + size * (0.08 + d * 0.16) + '" cy="12" r="' + size * 0.045 + '" fill="' + ((o.color && o.color[i]) || o.c || INK) + '"/>' }).join(''), a, { out: out, anim: 'fade' }))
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

  /* ---------- 点和线连成的图（一笔画、过桥）---------- */
  /* pts = [[列, 行], …]，edges = [[a, b, 弯多少 px?], …]；o = { x, y 第 (0,0) 点的位置, s 一格多宽, sy 一格多高, names, lab: { 点: [dx, dy] } }
   * 走法 vs 写点的编号 [0, 1, 4, …]，一条边只能用一次，写错报错。step 每条几秒 */
  var PEN = '<path d="M4 76 L14 48 L58 4 L76 22 L32 66 Z" fill="#f3d27a" stroke="#2b2420" stroke-width="4.5" stroke-linejoin="round"/><path d="M4 76 L14 48 L32 66 Z" fill="#f7e8c8" stroke="#2b2420" stroke-width="4" stroke-linejoin="round"/><path d="M4 76 L8 65 L15 72 Z" fill="#2b2420"/><path d="M48 14 L66 32" stroke="#2b2420" stroke-width="4"/>'
  function graph(pts, edges, o) {
    o = o || {}
    var P = pts.map(function (p) { return [o.x + p[0] * o.s, o.y + p[1] * (o.sy || o.s)] }), names = o.names || 'ABCDEFGHIJKLMNOP'.split(''), G = { P: P, edges: edges }
    var mx = P.reduce(function (a, p) { return a + p[0] / P.length }, 0), my = P.reduce(function (a, p) { return a + p[1] / P.length }, 0)
    function ctl(e) { var a = P[e[0]], b = P[e[1]], L = Math.sqrt(Math.pow(b[0] - a[0], 2) + Math.pow(b[1] - a[1], 2)) || 1, c = 2 * (e[2] || 0); return [(a[0] + b[0]) / 2 - (b[1] - a[1]) / L * c, (a[1] + b[1]) / 2 + (b[0] - a[0]) / L * c] }
    function dOf(e, from, X, Y) { var a = P[from === e[1] ? e[1] : e[0]], b = P[from === e[1] ? e[0] : e[1]], c = ctl(e); return 'M' + (a[0] - X) + ' ' + (a[1] - Y) + ' Q' + (c[0] - X) + ' ' + (c[1] - Y) + ' ' + (b[0] - X) + ' ' + (b[1] - Y) }
    function bb(es) { var xs = [], ys = []; es.forEach(function (e) { [P[e[0]], P[e[1]], ctl(e)].forEach(function (p) { xs.push(p[0]); ys.push(p[1]) }) }); var x = Math.min.apply(null, xs) - 14, y = Math.min.apply(null, ys) - 14; return [x, y, Math.max.apply(null, xs) + 14 - x, Math.max.apply(null, ys) + 14 - y] }
    /* 所有的线一个元素；q.skip = [边的编号] 不画 */
    G.lines = function (at, q) { q = q || {}; var es = edges.filter(function (e, k) { return (q.skip || []).indexOf(k) < 0 }), b = bb(es); return svg(b[0], b[1], b[2], b[3], es.map(function (e) { return '<path d="' + dOf(e, e[0], b[0], b[1]) + '" fill="none" stroke="' + (q.color || INK) + '" stroke-width="' + (q.sw || 8) + '" stroke-linecap="round"/>' }).join(''), at, { anim: 'fade', out: q.out, dim: q.dim }) }
    /* 单独一条：e 是边的编号，或者 [a, b, 弯]；q.dash 虚线（要添的），默认一笔画出 */
    G.edge = function (e, color, at, q) {
      q = q || {}; e = typeof e === 'number' ? edges[e] : e
      var b = bb([e])
      return svg(b[0], b[1], b[2], b[3], '<path ' + (q.dash ? 'stroke-dasharray="16 13"' : AP) + ' d="' + dOf(e, q.from === undefined ? e[0] : q.from, b[0], b[1]) + '" fill="none" stroke="' + color + '" stroke-width="' + (q.sw || 13) + '" stroke-linecap="round"/>', at, q.dash ? { anim: 'fade', out: q.out, glow: q.glow } : { draw: true, dur: q.dur || 0.45, out: q.out, dim: q.dim, outDur: q.outDur })
    }
    /* 自己画每条线（桥、马路）：f(d, 边的编号) 返回 html，pad 留多宽的边 */
    G.paths = function (es, pad, f, at, q) { es = es || edges.map(function (e, k) { return k }); var b = bb(es.map(function (k) { return edges[k] })), X = b[0] - pad, Y = b[1] - pad; return svg(X, Y, b[2] + 2 * pad, b[3] + 2 * pad, es.map(function (k) { return f(dOf(edges[k], edges[k][0], X, Y), k) }).join(''), at, q || { anim: 'fade' }) }
    G.dots = function (at, q) { q = q || {}; var r = q.r || 12; return P.map(function (p) { return svg(p[0] - r, p[1] - r, 2 * r, 2 * r, '<circle cx="' + r + '" cy="' + r + '" r="' + r + '" fill="' + INK + '"/>', at, { anim: 'fade', out: q.out }) }) }
    G.labels = function (at, q) { q = q || {}; return P.map(function (p, i) { var d = (o.lab || {})[i] || [p[0] > mx + 1 ? 48 : p[0] < mx - 1 ? -48 : 44, p[1] > my + 1 ? 44 : -44]; return num(p[0] + d[0], p[1] + d[1], names[i], GREY, at, q.size || 44, { out: q.out }) }) }
    G.deg = P.map(function (p, i) { return edges.reduce(function (a, e) { return a + (e[0] === i) + (e[1] === i) }, 0) })
    G.odds = function () { return G.deg.map(function (d, i) { return d % 2 ? i : -1 }).filter(function (i) { return i >= 0 }) }
    /* 点上写它连着几条线；q.n 换个数（添、去以后） */
    G.badge = function (i, at, q) {
      q = q || {}; var n = q.n === undefined ? G.deg[i] : q.n, c = q.color || (n % 2 ? RED : BLUE), r = q.r || 31
      return svg(P[i][0] - r - 3, P[i][1] - r - 3, 2 * r + 6, 2 * r + 6, '<circle cx="' + (r + 3) + '" cy="' + (r + 3) + '" r="' + r + '" fill="' + (n % 2 ? '#fde3df' : '#e2edf8') + '" stroke="' + c + '" stroke-width="5"/><text x="' + (r + 3) + '" y="' + (r + 3 + r * 0.46) + '" font-family="Num" font-weight="700" font-size="' + r * 1.3 + '" text-anchor="middle" fill="' + c + '">' + n + '</text>', at, { anim: 'pop', out: q.out, glow: q.glow, glow2: q.glow2, dim: q.dim })
    }
    /* 每个点依次写数；q.step 间隔秒，q.odd 单数点再亮一次的时刻，q.only 只写这几个点 */
    G.degs = function (at, q) { q = q || {}; var k = 0; return P.map(function (p, i) { return q.only && q.only.indexOf(i) < 0 ? null : G.badge(i, add(at, (k++) * (q.step === undefined ? 0.2 : q.step)), { out: q.out, r: q.r, glow: q.odd && G.deg[i] % 2 ? q.odd : undefined }) }).filter(Boolean) }
    function trail(vs) { var used = {}; return vs.slice(1).map(function (b, k) { var a = vs[k], hit = -1; edges.forEach(function (e, j) { if (hit < 0 && !used[j] && ((e[0] === a && e[1] === b) || (e[1] === a && e[0] === b))) hit = j }); if (hit < 0) throw new Error('走法第 ' + (k + 1) + ' 步没有线：' + names[a] + names[b]); used[hit] = 1; return hit }) }
    G.trail = trail
    G.walk = function (vs, at, step, color, q) { q = q || {}; return trail(vs).map(function (j, k) { return G.edge(j, color, add(at, k * step), { from: vs[k], dur: step, sw: q.sw, out: q.out }) }) }
    /* 铅笔跟着走；q.k 换成物品（kid0、自己的 q.html），q.show 走之前先在起点出现的时刻，q.out 最后退场 */
    G.pen = function (vs, at, step, q) {
      q = q || {}; var sz = q.size || (q.k ? 96 : 80)
      function one(i, t, end, mv) {
        var p = P[i], ox = q.k || q.html ? 0 : sz / 2, oy = q.k ? -sz * 0.35 : q.html ? 0 : -sz / 2, m = { out: end, outDur: 0.01, anim: 'none', move: mv }
        return q.k ? item(q.k, p[0] + ox, p[1] + oy, sz, t, m) : svg(p[0] + ox - sz / 2, p[1] + oy - sz / 2, sz, sz, q.html || PEN, t, m)
      }
      var e = q.show === undefined ? [] : [one(vs[0], q.show, at)]
      vs.slice(1).forEach(function (b, k) { var a = vs[k]; e.push(one(b, add(at, k * step), k === vs.length - 2 ? q.out : add(at, (k + 1) * step), [add(at, k * step), P[a][0] - P[b][0], P[a][1] - P[b][1]])) })
      return e
    }
    /* 一笔画的走法（点的编号）；画不成返回 null */
    G.euler = function (from) {
      var od = G.odds(), used = {}, path = [], st = [from !== undefined ? from : od.length ? od[0] : 0]
      if (od.length > 2) return null
      while (st.length) { var v = st[st.length - 1], hit = -1; edges.forEach(function (e, j) { if (hit < 0 && !used[j] && (e[0] === v || e[1] === v)) hit = j }); if (hit < 0) path.push(st.pop()); else { used[hit] = 1; st.push(edges[hit][0] === v ? edges[hit][1] : edges[hit][0]) } }
      path.reverse(); if (path.length !== edges.length + 1) return null
      trail(path); return path
    }
    G.all = function (at, q) { return [G.lines(at, q)].concat(G.dots(at, q), G.labels(at, q)) }
    G.mid = function (e) { e = typeof e === 'number' ? edges[e] : e; var a = P[e[0]], b = P[e[1]], c = ctl(e); return [(a[0] + b[0] + 2 * c[0]) / 4, (a[1] + b[1] + 2 * c[1]) / 4] }
    G.cut = function (e, at, q) { var m = G.mid(e); return cross(m[0], m[1], at, (q && q.s) || 70, q) }
    return G
  }

  /* ---------- 二年级下加的（2026-12-25）：短写法、线段图、余数圈组、一轮一轮、描边 ---------- */
  function flat(a) { return a.reduce(function (x, y) { return x.concat(y) }, []) }
  /* 右边写字的短写法：T(y, 字, 颜色, 锚点, 字号, { x })，默认 x = 1370 */
  function T(y, s, color, at, size, o) { o = o || {}; var p = { size: size || 56 }; for (var k in o) if (k !== 'x') p[k] = o[k]; return lbl(o.x || 1370, y, s, color, at, p) }
  /* 右边一行算式的短写法：E(算式, y, 锚点, 得数的锚点, { x, size, at: {第几个记号: 锚点}, color, out, id })。
   * 得数默认红色；at 里给了前一个数更晚的时刻时，等号跟着它一起出（不然会先看到「1 + 10    =」） */
  function E(str, y, at, last, o) {
    o = o || {}
    var n = str.match(/\d+|……|[+−×÷()=<>○_]/g).length, a = {}, c = {}, k
    c[n - 1] = RED
    for (k in o.at || {}) a[k] = o.at[k]
    for (k in o.color || {}) c[k] = o.color[k]
    if (last && a[n - 1] === undefined) a[n - 1] = last
    if (a[n - 3] !== undefined && a[n - 2] === undefined) a[n - 2] = a[n - 3]
    return expr(str, o.x || 1370, y, o.size || 84, at, { at: a, color: c, out: o.out, id: o.id, glow: o.glow })
  }
  /* 自己画的 100 × 100 小图：pic(html, x, y, 多大, at, o) */
  function pic(html, x, y, s, at, o) { var p = { anim: 'pop' }; for (var k in o || {}) p[k] = o[k]; return svg(x - s / 2, y - s / 2, s, s, '<g transform="scale(' + s / 100 + ')">' + html + '</g>', at, p) }

  /* 线段图：rows = [{ name, color, s: [[多长, 写什么, 样子, 锚点], …], at }, …]，长短按比例。
   * o = { x 条的左边, y 第一条的中线, u 1 份多宽, h 条多高 64, g 两条相隔 130, ns 名字字号 }
   * 样子：不写 = 这一行的颜色，'x' 灰，'d' 虚线（要减掉、要添上的），或直接写颜色。一段一个元素，能一段一段出、单独亮（第 5 项 { glow, out, move, dim }）。
   * 返回数组，另有 .seg[i][j] = { x0, x1, cx, y }（配 brace()、under()、cut()）、.y[i]、.x0、.end(i) */
  function bars(rows, at, o) {
    var e = [], h = o.h || 64, g = o.g || 130, PAL = ['#abc9ea', '#f5cf7a', '#a9d6a0', '#f2b8a0']
    e.seg = []; e.y = []; e.x0 = o.x
    rows.forEach(function (r, i) {
      var y = o.y + i * g, x = o.x, a0 = r.at === undefined ? at : r.at, S = []
      e.y.push(y)
      if (r.name) e.push(lbl(o.x - 24 - String(r.name).length * (o.ns || 50) * 0.5, y, r.name, r.nc || INK, a0, { size: o.ns || 50, out: r.out }))
      r.s.forEach(function (q) {
        var w = q[0] * o.u, d = q[2] === 'd', c = q[2] === 'x' ? '#ddd5c6' : d || !q[2] ? r.color || PAL[i % 4] : q[2], a = q[3] === undefined ? a0 : q[3], z = q[4] || {}
        var tx = q[1] === undefined ? '' : String(q[1]), fs = Math.min(42, (w - 12) / Math.max(1, tx.replace(/[\x00-\x7f]/g, '').length + tx.replace(/[^\x00-\x7f]/g, '').length * 0.6))
        e.push(svg(x, y - h / 2, w, h, '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="7" fill="' + (d ? 'rgba(255,250,240,0.5)' : c) + '" stroke="' + (d ? RED : INK) + '" stroke-width="' + (d ? 5 : 4) + '"' + (d ? ' stroke-dasharray="13 9"' : '') + '/>' +
          (tx ? '<text x="' + w / 2 + '" y="' + (h / 2 + fs * 0.36) + '" text-anchor="middle" font-family="KL" font-size="' + fs + '" fill="' + (d ? RED : INK) + '">' + tx.replace(/\d+/g, '<tspan font-family="Num" font-weight="600">$&</tspan>') + '</text>' : ''), a, { anim: d ? 'fade' : 'pop', out: z.out || r.out, glow: z.glow, glow2: z.glow2, dim: z.dim, move: z.move }))
        S.push({ x0: x, x1: x + w, cx: x + w / 2, y: y }); x += w
      })
      e.seg.push(S)
    })
    e.end = function (i) { return e.seg[i][e.seg[i].length - 1].x1 }
    return e
  }
  /* 线段图右边的大括号：从 y1 到 y2（两条的中线），右边写「一共 60」 */
  function rbrace(x, y1, y2, s, color, at, o) {
    var h = y2 - y1 + 60, sz = (o && o.size) || 52, n = String(s).replace(/[\x00-\x7f]/g, '').length + String(s).replace(/[^\x00-\x7f]/g, '').length * 0.6
    return [svg(x, y1 - 30, 40, h, '<path ' + AP + ' d="M4 4 Q18 4 18 20 V' + (h / 2 - 14) + ' Q18 ' + h / 2 + ' 34 ' + h / 2 + ' Q18 ' + h / 2 + ' 18 ' + (h / 2 + 14) + ' V' + (h - 20) + ' Q18 ' + (h - 4) + ' 4 ' + (h - 4) + '" fill="none" stroke="' + color + '" stroke-width="6" stroke-linecap="round"/>', at, { draw: true, dur: 0.5, out: o && o.out }),
      lbl(x + 56 + n * sz / 2, (y1 + y2) / 2, s, color, at, { size: sz, out: o && o.out })]
  }
  /* 有余数的分组：n 个东西每 k 个一圈，摆成几行（o.per 一行几圈），剩下的单独放最后、灰虚线圈。
   * f(x, y, i, at) 画第 i 个（不写就画圆点）；at 东西出来的时刻，cat(j) 第 j 圈的时刻，rat 剩下那圈的时刻。o = { x, y 第一个的中心, g 间距, gg 圈和圈多隔多少, dy 行距, per, num 圈下写第几组 }
   * 返回数组带 .groups、.left（剩几个）、.at(i) 第 i 个的位置 */
  function remain(n, k, o) {
    var g = o.g || 70, gg = o.gg === undefined ? 34 : o.gg, per = o.per || 4, dy = o.dy || g * (o.num ? 2.3 : 1.75), q = Math.floor(n / k), r = n % k, e = []
    function pos(i) { var j = Math.floor(i / k); return [o.x + (j % per) * (k * g + gg) + (i % k) * g, o.y + Math.floor(j / per) * dy] }
    for (var i = 0; i < n; i++) {
      var p = pos(i), a = add(o.at, i * (o.st === undefined ? 0.03 : o.st))
      e.push(o.f ? o.f(p[0], p[1], i, a) : svg(p[0] - g * 0.36, p[1] - g * 0.36, g * 0.72, g * 0.72, '<circle cx="' + g * 0.36 + '" cy="' + g * 0.36 + '" r="' + g * 0.32 + '" fill="' + (i >= q * k ? '#ddd5c6' : '#abc9ea') + '" stroke="' + INK + '" stroke-width="3.5"/>', a, { anim: 'pop', out: o.out }))
    }
    for (var j = 0; j < q && o.cat; j++) { var a1 = pos(j * k), c = j % 2 ? RED : BLUE; e.push(pill(a1[0] + (k - 1) * g / 2, a1[1], k * g + 14, g * 1.3, c, o.cat(j), false, { out: o.out })); if (o.num) e.push(num(a1[0] + (k - 1) * g / 2, a1[1] + g * 0.65 + 28, String(j + 1), c, o.cat(j), 40, { out: o.out })) }
    if (r && o.rat !== undefined) { var b = pos(q * k); e.push(pill(b[0] + (r - 1) * g / 2, b[1], r * g + 14, g * 1.3, GREY, o.rat, true, { out: o.out })) }
    e.groups = q; e.left = r; e.at = pos
    return e
  }
  /* 一轮一轮排下去：seq 一轮的样子（'红红黄' 或数组），n 个；颜色字见 HUE，别的字直接写在圆里。o = { x, y, g, per 一行几个, dy, at, st, num 下面写第几个, cat(j) 圈第 j 轮, glow: { 第几个(从 1): 锚点 } } */
  var HUE = { '红': '#e8574a', '黄': '#f5cf4a', '蓝': '#5b95d6', '绿': '#6cc072', '白': '#fffaf0', '紫': '#b79be0', '橙': '#f0a04b', '粉': '#f6b3cf', '黑': '#4a423c' }
  function cyc(seq, n, o) {
    var L = typeof seq === 'string' ? seq.split('') : seq, m = L.length, g = o.g || 84, per = o.per || n, dy = o.dy || g * (o.num ? 2.05 : 1.7), d = g * 0.82, e = []
    function pos(i) { return [o.x + (i % per) * g, o.y + Math.floor(i / per) * dy] }
    for (var i = 0; i < n; i++) {
      var p = pos(i), s = L[i % m], a = add(o.at, i * (o.st === undefined ? 0.05 : o.st))
      e.push(svg(p[0] - d / 2, p[1] - d / 2, d, d, '<circle cx="' + d / 2 + '" cy="' + d / 2 + '" r="' + (d / 2 - 4) + '" fill="' + (HUE[s] || '#fffaf0') + '" stroke="' + INK + '" stroke-width="4"/>' + (HUE[s] ? '' : '<text x="' + d / 2 + '" y="' + (d / 2 + d * 0.17) + '" text-anchor="middle" font-family="' + (/^\d+$/.test(s) ? 'Num' : 'KL') + '" font-size="' + d * 0.48 + '" fill="' + INK + '">' + s + '</text>'), a, { anim: 'pop', out: o.out, glow: o.glow && o.glow[i + 1] }))
      if (o.num) e.push(num(p[0], p[1] + d / 2 + (o.cat ? 34 : 22), String(i + 1), GREY, a, 32, { out: o.out }))
    }
    /* 一轮跨两行时圈成两段 */
    if (o.cat) for (var j = 0; j * m < n; j++) {
      var full = (j + 1) * m <= n, to = Math.min(n, (j + 1) * m) - 1, from = j * m
      while (from <= to) { var end = Math.min(to, (Math.floor(from / per) + 1) * per - 1), A = pos(from), Z = pos(end); e.push(pill((A[0] + Z[0]) / 2, A[1], Z[0] - A[0] + g - 4, g * 1.12, full ? (j % 2 ? RED : BLUE) : GREY, o.cat(j), !full, { out: o.out })); from = end + 1 }
    }
    e.at = pos
    return e
  }
  /* 图形的边一条一条描：P = [[x, y], …] 实际坐标，围成一圈。.face(at) 涂底和细边；.side(i, 颜色, at, {字, dur, out}) 描第 i 条、外面写长度；.all(颜色, at, 每条秒) 绕一圈；.mark(i, 字, 颜色, at) 只写长度 */
  function poly(P, o) {
    o = o || {}
    var n = P.length, G = { P: P }, cx = 0, cy = 0, area = 0
    P.forEach(function (p, i) { var q = P[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; cx += p[0] / n; cy += p[1] / n })
    var xs = P.map(function (p) { return p[0] }), ys = P.map(function (p) { return p[1] }), X = Math.min.apply(null, xs) - 12, Y = Math.min.apply(null, ys) - 12, W = Math.max.apply(null, xs) + 12 - X, Hh = Math.max.apply(null, ys) + 12 - Y
    G.face = function (at, q) { q = q || {}; return svg(X, Y, W, Hh, '<path d="M' + P.map(function (p) { return (p[0] - X) + ' ' + (p[1] - Y) }).join(' L') + ' Z" fill="' + (q.fill || '#fdf0cf') + '" stroke="' + (q.stroke || INK) + '" stroke-width="' + (q.sw || 5) + '" stroke-linejoin="round"/>', at, { anim: 'fade', out: q.out, move: q.move }) }
    G.mark = function (i, s, color, at, q) { q = q || {}; var a = P[i], b = P[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.sqrt(dx * dx + dy * dy), k = (area > 0 ? 1 : -1) * (q.in ? -1 : 1), sz = q.size || 46, tw = (String(s).replace(/[\x00-\x7f]/g, '').length + String(s).replace(/[^\x00-\x7f]/g, '').length * 0.6) * sz, off = q.off || sz * 0.5 + 12 + Math.abs(dy / l) * Math.max(0, tw / 2 - sz * 0.5 + 6); return lbl((a[0] + b[0]) / 2 + dy / l * off * k, (a[1] + b[1]) / 2 - dx / l * off * k, s, color, at, { size: q.size || 46, out: q.out, glow: q.glow }) }
    G.side = function (i, color, at, q) {
      q = q || {}; var a = P[i], b = P[(i + 1) % n], x = Math.min(a[0], b[0]) - 12, y = Math.min(a[1], b[1]) - 12
      var e = [svg(x, y, Math.abs(a[0] - b[0]) + 24, Math.abs(a[1] - b[1]) + 24, '<path ' + AP + ' d="M' + (a[0] - x) + ' ' + (a[1] - y) + ' L' + (b[0] - x) + ' ' + (b[1] - y) + '" fill="none" stroke="' + color + '" stroke-width="' + (q.sw || 13) + '" stroke-linecap="round"/>', at, { draw: true, dur: q.dur || 0.45, out: q.out, move: q.move })]
      return q.s ? e.concat([G.mark(i, q.s, color, at, q)]) : e
    }
    G.all = function (color, at, step, q) { return flat(P.map(function (p, i) { var z = {}; for (var k in q || {}) z[k] = q[k]; z.dur = step || 0.45; return G.side(i, color, add(at, i * z.dur), z) })) }
    return G
  }

  /* ---------- 二下 15～17 加的（2026-12-26）：字牌一排、跳一跳的弧线、围成一圈、传来传去 ---------- */
  /* 字牌一排：L = 数或字的数组（'三四五' 也行），一张一个元素。o = { x, y 第一张中心, g 间距, per 一行几张, dy, at, st,
   *   ats: { 第几张(从 0): 锚点 } 单独晚出, num(i) 下面写什么, nats 那行字单独的锚点, nd, ns, nc, fill(s, i) 底色, glow / dim / outs: { i: 锚点 }, out, more 后面写…… }
   * 返回数组带 .pos(i)、.ring(i, j, 颜色, at, 虚线, {out}) 圈一段（同一行）、.over(i, 底色, at, {out}) 上面盖一张彩色的、.cut(i, at) 斜线划掉、.box(i, 颜色, at) 圈住一张 */
  function tiles(L, o) {
    L = typeof L === 'string' ? L.split('') : L
    var g = o.g || 100, w = g * 0.88, per = o.per || L.length, dy = o.dy || g * 1.3, e = []
    function pos(i) { return [o.x + (i % per) * g, o.y + Math.floor(i / per) * dy] }
    function face(s, fl) {
      s = String(s); var n = /^[\x00-\x7f]+$/.test(s), fs = n ? (s.length > 2 ? 40 : 54) : s.length > 1 ? 42 : 56
      return '<rect x="5" y="5" width="90" height="90" rx="13" fill="' + fl + '" stroke="' + INK + '" stroke-width="4"/><text x="50" y="' + (50 + fs * 0.35) + '" text-anchor="middle" font-family="' + (n ? 'Num' : 'KL') + '" font-weight="' + (n ? 700 : 400) + '" font-size="' + fs + '" fill="' + INK + '">' + s + '</text>'
    }
    L.forEach(function (s, i) {
      var p = pos(i), a = (o.ats && o.ats[i]) || add(o.at, i * (o.st === undefined ? 0.04 : o.st)), q = (o.outs && o.outs[i]) || o.out
      e.push(pic(face(s, o.fill ? o.fill(s, i) : '#fffaf0'), p[0], p[1], w, a, { out: q, glow: o.glow && o.glow[i], dim: o.dim && o.dim[i] }))
      if (o.num && o.num(i) !== undefined) { var t = String(o.num(i)); e.push(lbl(p[0], p[1] + w / 2 + (o.nd || 30), t, o.nc || GREY, (o.nats && o.nats[i]) || a, { font: /^[\x00-\x7f]+$/.test(t) ? 'num' : 'kl', size: o.ns || 38, out: q })) }
    })
    if (o.more) { var z = pos(L.length - 1); e.push(num(z[0] + g, z[1], '……', INK, add(o.at, L.length * 0.04), 60, { out: o.out })) }
    e.pos = pos
    e.ring = function (i, j, c, at, dash, q) { var A = pos(i), Z = pos(j); return pill((A[0] + Z[0]) / 2, A[1], Z[0] - A[0] + g * 0.99, g * (o.rh || 1.12), c, at, dash, q) }
    e.over = function (i, fl, at, q) { var p = pos(i), r = { overlapOk: true }; for (var k in q || {}) r[k] = q[k]; return pic(face(L[i], fl), p[0], p[1], w, at, r) }
    e.box = function (i, c, at, q) { return e.ring(i, i, c, at, false, q) }
    e.cut = function (i, at, q) { var p = pos(i); return slash(p[0], p[1], w * 0.95, w * 0.95, at, q) }
    return e
  }
  /* 从 x1 跳到 x2（往左往右都行）：y 起落的高度，h 弧顶多高，上面写 s */
  function jump(x1, x2, y, s, color, at, o) {
    o = o || {}
    var h = o.h || 56, X = Math.min(x1, x2) - 20, W = Math.abs(x2 - x1) + 40, a = x1 - X, b = x2 - X, H0 = h + 26, d = x2 > x1 ? 1 : -1
    var e = [svg(X, y - H0, W, H0 + 8, '<path ' + AP + ' d="M' + a + ' ' + H0 + ' Q' + (a + b) / 2 + ' ' + (H0 - 2 * h) + ' ' + b + ' ' + H0 + '" fill="none" stroke="' + color + '" stroke-width="6" stroke-linecap="round"/><path d="M' + (b - 16 * d) + ' ' + (H0 - 12) + ' L' + b + ' ' + H0 + ' L' + (b + 5 * d) + ' ' + (H0 - 20) + '" fill="none" stroke="' + color + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>', at, { draw: true, dur: o.dur || 0.45, out: o.out })]
    return s === undefined || s === '' ? e : e.concat([lbl((x1 + x2) / 2, y - h - 28, s, color, at, { size: o.size || 42, out: o.out })])
  }
  /* n 个小朋友围成一圈，1 号在正上方，顺时针编号；号码写在外面。返回数组带 .p(号) 小朋友的位置、.inn(号, 半径) 圈里靠近他的位置、.cut(号, at) 退出（划掉）、.hi(号, at) 号码变红 */
  function circle(n, cx, cy, r, at, o) {
    o = o || {}
    var sz = o.size || 104, e = [], R = r + sz * 0.5 + 34
    function P(k, q) { var t = (k - 1) / n * Math.PI * 2 - Math.PI / 2; return [cx + q * Math.cos(t), cy + q * Math.sin(t)] }
    function bad(k, c, fl, a, q) { var p = P(k, R); return pic('<circle cx="50" cy="50" r="42" fill="' + fl + '" stroke="' + c + '" stroke-width="7"/><text x="50" y="69" text-anchor="middle" font-family="Num" font-weight="700" font-size="52" fill="' + INK + '">' + k + '</text>', p[0], p[1], 62, a, q) }
    for (var k = 1; k <= n; k++) { var p = P(k, r), t = add(at, (k - 1) * 0.06); e.push(item('kid' + (k - 1) % 6, p[0], p[1], sz, t, { dim: o.dim && o.dim[k] })); e.push(bad(k, INK, '#fffaf0', t, { dim: o.dim && o.dim[k] })) }
    e.p = function (k) { return P(k, r) }
    e.inn = function (k, q) { return P(k, q) }
    e.hi = function (k, a, c, q) { return bad(k, c || RED, c === GREEN ? '#dff0de' : '#fde3df', a, q) }
    e.cut = function (k, a) { var p = P(k, r); return cross(p[0], p[1], a, sz * 0.78) }
    return e
  }
  /* 一样东西按 path = [[x, y], …] 一步一步走，ats[k] 是走第 k + 1 步的时刻（每步 0.7 秒内滑到，间隔别小于 0.5）；show 先在起点出现 */
  function walkTo(html, sz, path, show, ats, o) {
    return path.map(function (p, k) {
      var m = { anim: k ? 'none' : 'pop', out: k < path.length - 1 ? ats[k] : (o || {}).out, outDur: k < path.length - 1 ? 0.01 : undefined }
      if (k) m.move = [ats[k - 1], path[k - 1][0] - p[0], path[k - 1][1] - p[1]]
      return pic(html, p[0], p[1], sz, k ? ats[k - 1] : show, m)
    })
  }

  /* ---------- 二下 28～30 加的（2026-12-26）：取石子、标输赢、倒水的桶、倒水记录表 ---------- */
  /* 取石子（必胜策略）：n 个小棒 / 石子排成几行，谁拿的变成谁的颜色（你红、他蓝）。
   * o = { x, y 第一个的中心, g 间距, size, kind 'bang' 小棒 | 'shi' 石子, at, st,
   *   k 每组几个（不写就不分组）, gg 组和组多隔多少, first 最前面单独几个（先拿的余数）, per 一行几组（不分组时一行几个）, dy 行距,
   *   takes: [[几个, '你' | '他', 锚点], …] 从头依次拿, names: true 拿走的下面写「他 2」, gone: true 拿走的变成虚线空位（不写就留着变颜色）,
   *   tail: 锚点 最后一个变成灰虚线（留给对方的）, out }
   * 返回数组带 .pos(i)、.pill(i, j, 颜色, at, 虚线, {out}) 圈第 i～j 个（同一行）、.group(j, at) 圈第 j 组、.groups 几组、.over(i, 颜色, at) 单独盖一个 */
  var WHO = { '你': ['#ee8a7f', RED], '他': ['#8dbbe8', BLUE] }
  function stoneHTML(kind, fl, dash) {
    var st = ' fill="' + (dash ? 'rgba(255,250,240,0.4)' : fl) + '" stroke="' + (dash ? GREY : INK) + '" stroke-width="' + (dash ? 4 : 4.5) + '"' + (dash ? ' stroke-dasharray="9 7"' : '')
    return kind === 'shi' ? '<path d="M14 56 C12 32 34 18 56 21 C78 24 90 40 87 58 C84 76 66 82 46 80 C28 79 16 72 14 56 Z"' + st + '/>' + (dash ? '' : '<ellipse cx="38" cy="38" rx="11" ry="6" fill="#fff" opacity="0.6" transform="rotate(-20 38 38)"/>')
      : '<rect x="37" y="6" width="26" height="88" rx="11"' + st + '/>' + (dash ? '' : '<path d="M46 18 V66" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.55"/>')
  }
  function stones(n, o) {
    var kind = o.kind || 'bang', sz = o.size || 92, g = o.g || (kind === 'bang' ? sz * 0.44 : sz * 0.92), k = o.k, f = o.first || 0, gg = o.gg === undefined ? g * 0.7 : o.gg, per = o.per || (k ? 99 : n), dy = o.dy || sz * 1.6, e = [], when = {}
    var base = kind === 'bang' ? '#f0d9a8' : '#ddd5c6'
    function pos(i) {
      if (!k) return [o.x + (i % per) * g, o.y + Math.floor(i / per) * dy]
      if (i < f) return [o.x + i * g, o.y]
      var q = i - f, j = Math.floor(q / k)
      return [o.x + (f ? f * g + gg : 0) + (j % per) * (k * g + gg) + (q % k) * g, o.y + Math.floor(j / per) * dy]
    }
    var c = 0, own = []
    ;(o.takes || []).forEach(function (t) { for (var i = 0; i < t[0]; i++) { if (c + i >= n) throw new Error('取石子：拿多了'); when[c + i] = [add(t[2], i * 0.13), t[1]] } own.push([c, c + t[0] - 1, t]); c += t[0] })
    for (var i = 0; i < n; i++) {
      var p = pos(i), w = when[i], last = o.tail && i === n - 1
      e.push(pic(stoneHTML(kind, base), p[0], p[1], sz, add(o.at, i * (o.st === undefined ? 0.03 : o.st)), { out: w && o.gone ? w[0] : last ? o.tail : o.out }))
      if (last) e.push(pic(stoneHTML(kind, base, true), p[0], p[1], sz, o.tail, { anim: 'fade', out: o.out }))
      if (w) e.push(pic(stoneHTML(kind, WHO[w[1]][0], o.gone), p[0], p[1], sz, w[0], { anim: o.gone ? 'fade' : 'pop', out: o.out }))
    }
    if (o.names) own.forEach(function (r) { var A = pos(r[0]), Z = pos(r[1]); if (A[1] !== Z[1]) Z = A; e.push(lbl((A[0] + Z[0]) / 2, A[1] + sz * 0.5 + (o.nd || 34), r[2][1] + ' ' + r[2][0], WHO[r[2][1]][1], r[2][2], { size: o.ns || 42, out: o.out })) })
    e.pos = pos; e.groups = k ? Math.floor((n - f) / k) : 0
    e.pill = function (i, j, col, at, dash, q) { var A = pos(i), Z = pos(j); return pill((A[0] + Z[0]) / 2, A[1], Z[0] - A[0] + g + gg * 0.5, sz * 1.16, col, at, dash, q) }
    e.group = function (j, at, q) { return e.pill(f + j * k, f + j * k + k - 1, (q && q.color) || (j % 2 ? ORANGE : GREEN), at, false, q) }
    e.over = function (i, fl, at, q) { var p = pos(i); return pic(stoneHTML(kind, fl), p[0], p[1], sz, at, q) }
    return e
  }
  /* 从头标输赢：S = 每次能拿的几个数；上面一格写还剩几个，下面一格标「赢 / 输」（轮到拿的那个人）。
   * o = { x, y 第一格上半的中心, g 一格宽, h 一格高, at 数字出来的时刻, mark(i) 第 i 个标记的锚点（不写就不标）, lose 拿最后一个算输, n0 从几开始 }
   * 返回数组带 .W[i] 能赢的拿法、.L 标「输」的几个数、.x(i)、.box(i, 颜色, at) 圈一列、.hop(i, 拿几个, 颜色, at, {h}) 从 i 跳到剩下的那格 */
  function winlose(n, S, o) {
    var W = [o.lose ? [0] : []], i, g = o.g || 120, h = o.h || 84, n0 = o.n0 || 1, e = []
    for (i = 1; i <= n; i++) W.push(S.filter(function (k) { return k <= i && !W[i - k].length }))
    function X(i) { return o.x + (i - n0) * g }
    function cell(i, y, s, fl, col, f, at, q) { q = q || {}; return svg(X(i) - g / 2, y - h / 2, g, h, '<rect x="2" y="2" width="' + (g - 4) + '" height="' + (h - 4) + '" fill="' + fl + '" stroke="' + INK + '" stroke-width="4"/><text x="' + g / 2 + '" y="' + (h / 2 + f[1] * 0.36) + '" text-anchor="middle" font-family="' + f[0] + '" font-weight="' + (f[0] === 'Num' ? 700 : 400) + '" font-size="' + f[1] + '" fill="' + col + '">' + s + '</text>', at, { anim: 'pop', out: q.out }) }
    for (i = n0; i <= n; i++) {
      e.push(cell(i, o.y, String(i), '#fffaf0', INK, ['Num', h * 0.6], add(o.at, (i - n0) * 0.04), o))
      e.push(cell(i, o.y + h - 4, '', '#fffaf0', INK, ['KL', 10], add(o.at, (i - n0) * 0.04), o))
      var m = o.mark && o.mark(i)
      if (m) e.push(cell(i, o.y + h - 4, W[i].length ? '赢' : '输', W[i].length ? '#dff0de' : '#fbd3cd', W[i].length ? GREEN : RED, ['KL', h * 0.64], m, o))
    }
    e.W = W; e.L = []; for (i = 1; i <= n; i++) if (!W[i].length) e.L.push(i)
    e.x = X
    e.box = function (i, c, at, q) { return svg(X(i) - g / 2 - 6, o.y - h / 2 - 6, g + 12, 2 * h + 8, '<rect x="5" y="5" width="' + (g + 2) + '" height="' + (2 * h - 2) + '" rx="10" fill="none" stroke="' + c + '" stroke-width="8"/>', at, { anim: 'pop', out: q && q.out }) }
    e.hop = function (i, k, c, at, q) { q = q || {}; return jump(X(i), i - k ? X(i - k) : X(1) - g, o.y - h / 2 - 4, q.s === undefined ? '拿 ' + k : q.s, c, at, { h: q.h || 40 + k * 14, out: q.out, size: q.size }) }
    return e
  }
  /* 倒水的桶：caps = 每个桶能装几升，steps = [[锚点, [各有几升]], …]，1 升一层，水一层一层涨、一层一层退，上面写现在几升。
   * o = { x: [各桶中心], yb 桶底的 y, u 一升多高, w 桶宽, at, z0 开始各有几升, oil 画成油, names: ['大桶', …] 下面写「大桶 5 升」, labels 整个换成别的字, nonum 不写现在几升, out } */
  function pails(caps, steps, o) {
    var e = [], u = o.u || 40, w = o.w || 190, z = o.z0 || caps.map(function () { return 0 }), S = [[o.at, z]].concat(steps), fl = o.oil ? '#f3cf72' : '#9fd0ee', ln = o.oil ? '#d9aa3c' : '#6fb0da'
    caps.forEach(function (c, i) {
      var x = o.x[i], top = o.yb - c * u
      for (var j = 0; j < c; j++) {
        var on = null
        for (var s = 0; s <= S.length; s++) {
          var has = s < S.length && S[s][1][i] > j
          if (has && !on) on = add(S[s][0], (j - (s ? S[s - 1][1][i] : 0)) * 0.09)
          if (!has && on) { e.push(svg(x - w / 2 + 6, o.yb - (j + 1) * u - 1, w - 12, u + 2, '<rect width="' + (w - 12) + '" height="' + (u + 2) + '" fill="' + fl + '"/><path d="M0 2 H' + (w - 12) + '" stroke="' + ln + '" stroke-width="3"/>', on, { anim: 'fade', out: s < S.length ? add(S[s][0], (S[s - 1][1][i] - 1 - j) * 0.09) : o.out, outDur: 0.15 })); on = null }
        }
      }
      e.push(svg(x - w / 2 - 8, top - 26, w + 16, c * u + 40, '<path d="M8 22 V' + (c * u + 28) + ' Q8 ' + (c * u + 34) + ' 16 ' + (c * u + 34) + ' H' + w + ' Q' + (w + 8) + ' ' + (c * u + 34) + ' ' + (w + 8) + ' ' + (c * u + 28) + ' V22" fill="none" stroke="' + INK + '" stroke-width="7" stroke-linejoin="round"/><path d="M2 22 H14 M' + (w + 2) + ' 22 H' + (w + 14) + '" stroke="' + INK + '" stroke-width="9" stroke-linecap="round"/>', o.at, { anim: 'fade', out: o.out }))
      e.push(lbl(x, o.yb + 46, (o.labels || [])[i] || ((o.names || [])[i] ? o.names[i] + ' ' : '') + c + ' 升', GREY, o.at, { size: o.ls || 44, out: o.out }))
      if (!o.nonum) for (var q = 0; q < S.length; q++) {
        if (q && S[q][1][i] === S[q - 1][1][i]) continue
        var nx = null; for (var r = q + 1; r < S.length; r++) if (S[r][1][i] !== S[q][1][i]) { nx = S[r][0]; break }
        if (S[q][1][i] || q) e.push(num(x, top - 58, String(S[q][1][i]), S[q][1][i] ? (o.oil ? '#b8801c' : BLUE) : GREY, S[q][0], 66, { out: nx || o.out, outDur: 0.1 }))
      }
    })
    e.top = function (i) { return o.yb - caps[i] * u }
    return e
  }
  /* 倒水记录表：一行一个桶，一列一步。cols = [[各有几升], …]；o = { x, y 左上角, nw 名字宽, c 一格宽, h 行高, at 空表的时刻, ats: [每列的锚点], show 画几列空格（要比用得到的多，正好几列等于露答案）, color, out }
   * 返回数组带 .p(行, 列) 格子中心、.hi(行, 列, 颜色, at) 圈一格 */
  function pourTable(names, cols, o) {
    var nw = o.nw || 170, c = o.c || 88, h = o.h || 76, N0 = o.show || cols.length, R = names.length + 1, e = [], s = ''
    function rc(x, y, w, fl) { s += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fl + '" stroke="' + INK + '" stroke-width="3.5"/>' }
    for (var r = 0; r < R; r++) { rc(3, 3 + r * h, nw, '#f3e6c8'); s += '<text x="' + (3 + nw / 2) + '" y="' + (3 + r * h + h / 2 + h * 0.19) + '" text-anchor="middle" font-family="KL" font-size="' + h * 0.52 + '" fill="' + INK + '">' + (r ? names[r - 1] : '第几步').replace(/\d+/g, '<tspan font-family="Num" font-weight="600">$&</tspan>') + '</text>'; for (var i = 0; i < N0; i++) { rc(3 + nw + i * c, 3 + r * h, c, r ? '#fffdf6' : '#f3e6c8'); if (!r) s += '<text x="' + (3 + nw + (i + 0.5) * c) + '" y="' + (3 + h / 2 + h * 0.19) + '" text-anchor="middle" font-family="Num" font-weight="600" font-size="' + h * 0.52 + '" fill="' + GREY + '">' + (i + 1) + '</text>' } }
    e.push(svg(o.x, o.y, nw + N0 * c + 6, R * h + 6, s, o.at, { anim: 'fade', out: o.out }))
    e.p = function (r, i) { return [o.x + 3 + nw + (i + 0.5) * c, o.y + 3 + (r + 1.5) * h] }
    cols.forEach(function (z, i) { z.forEach(function (v, r) { var p = e.p(r, i); if (o.ats[i]) e.push(num(p[0], p[1], String(v), v ? (o.color || BLUE) : GREY, o.ats[i], h * 0.66, { out: o.out })) }) })
    e.hi = function (r, i, col, at, q) { var p = e.p(r, i); return svg(p[0] - c / 2 - 5, p[1] - h / 2 - 5, c + 10, h + 10, '<rect x="5" y="5" width="' + c + '" height="' + h + '" rx="8" fill="none" stroke="' + col + '" stroke-width="8"/>', at, { anim: 'pop', out: q && q.out }) }
    return e
  }

  /* ---------- 整场 ---------- */
  /* M = { name 课名, w 课名框宽, sit [情况…], mov ['① …', …], kw [情况出现的锚点], kw2 [招出现的锚点] }，2 枝或 3 枝 */
  var MC = [BLUE, RED, GREEN], MC4 = [BLUE, RED, GREEN, ORANGE]
  function mapX(M) { return M.sit.length === 2 ? [540, 1380] : [355, 960, 1565] }
  /* 4 枝：四行，左边情况、右边招。M.rows = true 时 3 枝也这样排（招名太长用）；M.fs 招名字号、M.bw 两枝时的框宽 */
  function isRows(M) { return M.rows || M.sit.length === 4 }
  function rowY(i) { return 350 + i * 108 }
  function map4(M, at, lit) {
    var e = [node(960, 230, M.w || 420, M.name, INK, at, { size: 52 })], sits = [], movs = []
    M.sit.forEach(function (s, i) {
      var a = lit ? at : M.kw[i], b = lit ? at : M.kw2[i]
      var sn = node(490, rowY(i), 600, s, MC4[i], a, { size: 44 }); sits.push(sn); e.push(sn)
      e.push(harrow(800, 900, rowY(i), GREY, b))
      var mn = node(1290, rowY(i), 760, M.mov[i], MC4[i], b, { size: M.fs || 46 }); movs.push(mn); e.push(mn)
    })
    e.sits = sits; e.movs = movs
    return e
  }
  /* 打勾的位置 */
  function ckAt(M, i) { return isRows(M) ? [1730, rowY(i)] : [mapX(M)[i] + (M.sit.length === 2 ? 215 : 0), 710] }
  function map(M, at, lit) {
    if (isRows(M)) return map4(M, at, lit)
    var X = mapX(M), two = X.length === 2, bw = two ? M.bw || 720 : 570, fs = two ? 50 : 42, e = [node(960, 230, M.w || 420, M.name, INK, at, { size: 52 })], sits = [], movs = []
    X.forEach(function (x, i) {
      var a = lit ? at : M.kw[i], b = lit ? at : M.kw2[i]
      e.push(line2(960 + (x - 960) * 0.1, 275, x, 377, a))
      var sn = node(x, 422, bw, M.sit[i], MC[i], a, { size: fs }); sits.push(sn); e.push(sn)
      e.push(flowArrow(x, 470, 560, b))
      var mn = node(x, 612, bw, M.mov[i], MC[i], b, { size: M.fs || fs + 2 }); movs.push(mn); e.push(mn)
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

  var all = { stones: stones, winlose: winlose, pails: pails, pourTable: pourTable, tiles: tiles, jump: jump, circle: circle, walkTo: walkTo, flat: flat, T: T, E: E, pic: pic, bars: bars, rbrace: rbrace, remain: remain, cyc: cyc, poly: poly, cat: cat, rep: rep, N: N, add: add, lbl: lbl, num: num, fill: fill, svg: svg, AP: AP, node: node, flowArrow: flowArrow, line2: line2, harrow: harrow, cross: cross, stamp: stamp, check: check, brace: brace, slot: slot, think: think, ask: ask,
    item: item, many: many, dish: dish, spots: spots, plateOf: plateOf, pill: pill, rings: rings, rest: rest, dots: dots, ghost: ghost, expr: expr, circ: circ, para: para, under: under, slash: slash, graph: graph, map: map, mapScene: mapScene, mapDone: mapDone, opening: opening, chant: chant, ending: ending, cover: cover }
  for (var k in all) H[k] = all[k]
  return H
})()
if (typeof module !== 'undefined') module.exports = HELPERS
