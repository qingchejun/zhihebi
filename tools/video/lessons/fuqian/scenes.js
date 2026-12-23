/* 一下 26 付钱的方法：怎样最简便 · 讲解视频分镜 v1（2026-12-23，method 两招；拆题笔记 docs/xes-2ji/26-付钱怎样最简便.md）
 * 第一招 元加元、角加角，满 10 角换 1 元；第二招 从大面额付起（钱随便用 / 只有手里这些）。挑战：没有 1 元，用 2 枚 5 角补。
 * 画法：pile(面额角, 几张, 左边 x, 中线 y, 宽) 一叠钱，每张露出左半边的面额；priceTag() 价钱牌；goods() 书、书包、彩笔。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420', PURPLE = '#8a5cc4', PAPER = '#fffaf0'
  /* 配音读音：字后面加记号定读音（say、关键词里都不带记号）；没有记号的「数」一律读 shù */
  var MARK = { '数^': '蜀', '只~': '支', '重^': '虫', '长^': '常', '差^': '岔', '少^': '勺', '几^': '挤', '种^': '众', '间^': '建' }
  function rd(s) {
    s = s.replace(/[\u4e00-\u9fa5][\^~]/g, function (m) { if (!MARK[m]) throw new Error('没登记的读音记号 ' + m + ' ' + s); return MARK[m] })
    return s.replace(/数/g, '树').replace(/圈/g, '悛')
  }
  function B(sub, say, o) {
    if (typeof say !== 'string') { o = say; say = sub }
    var clean = say.replace(/[\^~]/g, ''), b = { sub: sub.replace(/[\^~]/g, ''), say: clean }
    if (o) Object.keys(o).forEach(function (k) { b[k] = o[k] })
    if (rd(say) !== clean) b.tts = rd(say)
    return b
  }
  function add(at, dt) {
    if (!Array.isArray(at)) return [at, dt]
    if (typeof at[1] === 'string') return [at[0], at[1], (at[2] || 0) + dt]
    return [at[0], (at[1] || 0) + dt]
  }
  function dig(s) { return /</.test(s) ? s : s.replace(/\d+/g, function (n) { return '<span style="font-family:Num;font-weight:600">' + n + '</span>' }) }
  function lbl(x, y, s, color, at, o) {
    o = o || {}
    if (!o.font) s = dig(s)
    return { t: 'txt', id: o.id, x: x, y: y, s: s, size: o.size || 52, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, glow2: o.glow2, dim: o.dim, overlapOk: o.overlapOk, move: o.move, sfx: o.sfx }
  }
  function num(x, y, s, color, at, size, o) { o = o || {}; o.font = 'num'; o.size = size || 58; return lbl(x, y, s, color, at, o) }
  function svg(cx, cy, w, h, html, at, o) {
    o = o || {}
    return { t: 'svg', id: o.id, x: cx, y: cy, w: w, h: h, html: html, at: at, out: o.out, outDur: o.outDur, draw: o.draw, dur: o.dur, glow: o.glow, glow2: o.glow2, anim: o.anim, dim: o.dim, overlapOk: true, move: o.move }
  }
  function node(cx, cy, w, text, color, at, o) {
    o = o || {}
    var fs = o.size || 46, h = fs + 34
    return svg(cx, cy, w, h, '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="14" fill="' + PAPER + '" stroke="' + color + '" stroke-width="4"/>' +
      '<text x="' + w / 2 + '" y="' + (h / 2 + fs * 0.36) + '" font-family="KL" font-size="' + fs + '" text-anchor="middle" fill="' + INK + '">' + text.replace(/\d+/g, '<tspan font-family="Num" font-weight="600">$&</tspan>') + '</text>', at, { out: o.out, glow: o.glow, anim: 'pop', dim: o.dim })
  }
  function item(k, x, y, size, at, o) {
    o = o || {}
    return { t: 'item', k: k, x: x, y: y, size: size, at: at, out: o.out, outDur: o.outDur, move: o.move, glow: o.glow, glow2: o.glow2, dim: o.dim, anim: o.anim, overlapOk: true }
  }
  function cross(x, y, at, o) {
    o = o || {}
    var s = o.size || 60
    return svg(x, y, s, s, '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M' + s * 0.14 + ' ' + s * 0.14 + 'L' + s * 0.86 + ' ' + s * 0.86 + 'M' + s * 0.86 + ' ' + s * 0.14 + 'L' + s * 0.14 + ' ' + s * 0.86 + '" fill="none" stroke="' + RED + '" stroke-width="' + s * 0.13 + '" stroke-linecap="round"/>', at, { draw: true, dur: 0.35, out: o.out })
  }
  function check(x, y, at, o) { return { t: 'check', x: x, y: y, at: at, out: o && o.out, sfx: o && o.sfx, overlapOk: true } }
  function stamp(x, y, s, at, o) { return { t: 'stamp', x: x, y: y, s: dig(s), color: RED, size: (o && o.size) || 58, rot: -4, at: at, out: o && o.out } }
  function slot(id, x, y, at, o) { return { t: 'slot', id: id, x: x, y: y, size: (o && o.size) || 130, at: at, out: o && o.out } }
  function fill(id, at, val) { return { t: 'fill', id: id, at: at, val: val } }
  function small(s) { return '<span style="font-size:31%;line-height:1.35;text-align:center;font-family:KL;font-weight:400">' + s.replace(/\d+/g, '<span style="font-family:Num;font-weight:700">$&</span>') + '</span>' }
  function think(at, id) { return { t: 'think', x: 960, y: 790, at: at, from: 5, pulse: id } }
  function line(x1, y1, x2, y2, at, o) { o = o || {}; return { t: 'seg', x1: x1, y1: y1, x2: x2, y2: y2, color: o.color || GREY, sw: o.sw || 5, at: at, out: o.out, dashed: o.dashed } }
  function tn(x, y, s, size, color, o) { return '<text x="' + x + '" y="' + y + '" font-family="' + ((o && o.kl) ? 'KL' : 'Num') + '" font-weight="' + ((o && o.kl) ? 400 : 700) + '" font-size="' + size + '" text-anchor="' + ((o && o.a) || 'middle') + '" fill="' + (color || INK) + '">' + s + '</text>' }
  var UP = { pitch: '+5Hz' }, ASK = { rate: '-6%' }, HIT = { pitch: '+5Hz', pause: 1 }, Q5 = { rate: '-6%', pause: 5 }
  var S = []

  /* 知识地图：M = { x, w, top, sit, mov, say }；学会的打勾、没学的变淡 */
  function mapEls(M, at, lit, n) {
    var MC = [BLUE, RED, GREEN], e = [node(960, 230, 460, M.top, INK, at, { size: 50 })], kw = ['第一招', '第二招', '第三招']
    M.x.forEach(function (x, i) {
      var a = lit ? at : [i, i ? 0 : 0.2], b = lit ? at : [i, kw[i]], d = n !== undefined && i >= n ? [0, 0.3] : undefined
      e.push(line(960, 273, x, 377, a), node(x, 420, M.w, M.sit[i], MC[i], a, { size: 44 }), { t: 'varrow', x: x, y1: 466, y2: 556, color: GREY, at: b }, node(x, 605, M.w, M.mov[i], MC[i], b, { dim: d, size: 44 }))
      if (n !== undefined && i < n) e.push(check(x + 200, 700, [0, 0.3 + i * 0.25]))
    })
    return e
  }
  function mapScene(M, n, sub) { return { tag: '课 | 学到哪了', beats: [B(sub, { pitch: '+5Hz', pause: 0.4 })], els: mapEls(M, 0, true, n) } }
  function chantScene(lines) {
    var C = [BLUE, RED, GREEN], gap = 150, y0 = 490 - (lines.length - 1) * gap / 2
    return { tag: '记住口诀', beats: lines.map(function (l, i) { return B(l[0], l[1], { rate: '-15%', pause: i === lines.length - 1 ? 0.6 : 0 }) }),
      els: [{ t: 'paper', x: 960, y: 490, w: 1560, h: 560, at: 0 }].concat(lines.map(function (l, i) { return { t: 'chant', x: 960, y: y0 + i * gap, s: l[0], color: C[i], size: 68, at: [i, i ? 0 : 0.2] } })) }
  }
  function title(theme, big, size) { return [{ t: 'txt', x: 960, y: 210, s: '奥数 · ' + theme, size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' }, { t: 'tape', x: 960, y: 340, s: big, size: size || 92, at: [0, 0.2] }] }
  /* ---------- 钱：自己画的示意纸币、硬币（不照真币的图案） ---------- v 一律按角写：500 = 50 元，5 = 5 角 */
  var NC = { 500: '#a9d3ae', 200: '#e6c79c', 100: '#abc9ea', 50: '#d2b9e6', 10: '#d6dd9c' }
  function isC(v) { return v < 10 }
  function one(v, x, y, w) {
    if (isC(v)) {
      var r = w / 2
      return '<circle cx="' + (x + r + 3) + '" cy="' + (y + r + 4) + '" r="' + (r - 2) + '" fill="rgba(80,60,30,0.16)"/><circle cx="' + (x + r) + '" cy="' + (y + r) + '" r="' + (r - 2) + '" fill="' + (v === 5 ? '#f3d27c' : '#e4e4dc') + '" stroke="' + INK + '" stroke-width="4"/><circle cx="' + (x + r) + '" cy="' + (y + r) + '" r="' + (r - 9) + '" fill="none" stroke="' + INK + '" stroke-width="2" stroke-dasharray="5 5" opacity="0.35"/>' +
        '<text x="' + (x + r) + '" y="' + (y + r + w * 0.15) + '" text-anchor="middle" fill="' + INK + '" font-family="Num" font-weight="700" font-size="' + w * 0.44 + '">' + v + '<tspan font-family="Kai" font-weight="400" font-size="' + w * 0.27 + '">角</tspan></text>'
    }
    var h = w * 0.52
    return '<rect x="' + (x + 5) + '" y="' + (y + 6) + '" width="' + (w - 4) + '" height="' + (h - 4) + '" rx="8" fill="rgba(80,60,30,0.16)"/><rect x="' + (x + 2) + '" y="' + (y + 2) + '" width="' + (w - 4) + '" height="' + (h - 4) + '" rx="8" fill="' + NC[v] + '" stroke="' + INK + '" stroke-width="4"/>' +
      '<circle cx="' + (x + w * 0.79) + '" cy="' + (y + h / 2) + '" r="' + h * 0.27 + '" fill="#fffaf0" opacity="0.75"/><path d="M' + (x + w * 0.79 - h * 0.13) + ' ' + (y + h * 0.5) + ' h' + h * 0.26 + ' M' + (x + w * 0.79) + ' ' + (y + h * 0.37) + ' v' + h * 0.26 + '" stroke="' + INK + '" stroke-width="3" opacity="0.35"/>' +
      '<text x="' + (x + w * 0.31) + '" y="' + (y + h * 0.5 + w * 0.1) + '" text-anchor="middle" fill="' + INK + '" font-family="Num" font-weight="700" font-size="' + w * 0.25 + '">' + v / 10 + '<tspan font-family="Kai" font-weight="400" font-size="' + w * 0.15 + '">元</tspan></text>'
  }
  /* k 张一样的排成一叠：每张露出左半边的面额；x0 = 左边，y = 中线 */
  function pw(v, k, w) { var u = isC(v) ? w * 0.52 : w, d = isC(v) ? u * 1.06 : u * 0.6; return { u: u, d: d, W: u + (k - 1) * d, h: isC(v) ? u : u * 0.52 } }
  function pile(v, k, x0, y, w, at, o) {
    var p = pw(v, k, w), h = ''
    for (var i = 0; i < k; i++) h += one(v, i * p.d, 0, p.u)
    return svg(x0 + p.W / 2, y, p.W, p.h, h, at, Object.assign({ anim: 'pop' }, o || {}))
  }
  function pileC(v, k, cx, y, w, at, o) { return pile(v, k, cx - pw(v, k, w).W / 2, y, w, at, o) }
  function priceTag(x, y, s, at, o) {
    var w = (o && o.w) || 300
    return svg(x, y, w, 90, '<path d="M4 45 L38 5 L' + (w - 8) + ' 5 Q' + (w - 4) + ' 5 ' + (w - 4) + ' 12 L' + (w - 4) + ' 78 Q' + (w - 4) + ' 85 ' + (w - 10) + ' 85 L38 85 Z" fill="#fff3d6" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/><circle cx="36" cy="45" r="7" fill="#f2ecdf" stroke="' + INK + '" stroke-width="3"/>' +
      '<text x="' + (w / 2 + 18) + '" y="61" font-family="KL" font-size="46" text-anchor="middle" fill="' + RED + '">' + s.replace(/\d+/g, '<tspan font-family="Num" font-weight="700">$&</tspan>') + '</text>', at, Object.assign({ anim: 'pop' }, o || {}))
  }
  function goods(k, x, y, s, at, o) {
    var h = { book: '<path d="M18 14 L78 10 Q84 10 84 16 L84 84 Q84 90 78 90 L20 92 Q14 92 14 86 L14 20 Q14 14 18 14Z" fill="#7fb2e5" stroke="#2b2420" stroke-width="5"/><path d="M26 14 L26 91" stroke="#2b2420" stroke-width="4"/><rect x="38" y="28" width="34" height="20" rx="3" fill="#fffaf0" stroke="#2b2420" stroke-width="3"/>',
      bag: '<path d="M36 20 Q36 6 50 6 Q64 6 64 20" fill="none" stroke="#2b2420" stroke-width="6"/><path d="M18 90 L18 42 Q18 18 50 18 Q82 18 82 42 L82 90 Q82 94 78 94 L22 94 Q18 94 18 90Z" fill="#f0956a" stroke="#2b2420" stroke-width="5"/><rect x="29" y="56" width="42" height="28" rx="6" fill="#f7c9a8" stroke="#2b2420" stroke-width="4"/><path d="M29 66 L71 66" stroke="#2b2420" stroke-width="3"/>',
      pens: '<path d="M22 48 L22 20 L28 8 L34 20 L34 48Z" fill="#e8574a" stroke="#2b2420" stroke-width="4"/><path d="M36 48 L36 20 L42 8 L48 20 L48 48Z" fill="#f5cf4a" stroke="#2b2420" stroke-width="4"/><path d="M50 48 L50 20 L56 8 L62 20 L62 48Z" fill="#6cc072" stroke="#2b2420" stroke-width="4"/><path d="M64 48 L64 20 L70 8 L76 20 L76 48Z" fill="#5b95d6" stroke="#2b2420" stroke-width="4"/><rect x="14" y="44" width="70" height="48" rx="6" fill="#fff3d6" stroke="#2b2420" stroke-width="5"/>' }[k]
    return svg(x, y, s, s, '<g transform="scale(' + s / 100 + ')">' + h + '</g>', at, Object.assign({ anim: 'pop' }, o || {}))
  }
  var NAME = '付钱'
  S.push({ tag: null,
    beats: [B('小朋友，你好！', UP), B('今天学付钱的方法：怎样最简便！', '今天我们来学付钱的方法：怎样最简便！'), B('一大把零钱，和几张大钱，你用哪种付？', { pause: 0.4 })],
    els: title('生活中的数学', '付钱的方法：怎样最简便').concat([pileC(10, 6, 560, 610, 170, [2, 0]), pileC(1, 5, 560, 740, 170, [2, 0.3]), pileC(50, 1, 1220, 640, 200, [2, '几张']), pileC(10, 1, 1440, 640, 200, [2, '几张', 0.15]), pileC(5, 1, 1620, 640, 200, [2, '几张', 0.3])]) })

  S.push({ tag: '先想一想',
    beats: [
      B('一瓶果汁 6 元 5 角，', '一瓶果汁，六元五角。', ASK),
      B('小明付 6 张 1 元，5 枚 1 角；', '小明付六张一元，五枚一角；'),
      B('小红付 1 张 5 元，1 张 1 元，1 枚 5 角。', '小红付一张五元，一张一元，一枚五角。'),
      B('钱一样多，哪种更简便？', { rate: '-6%', pause: 0.8 }),
      B('数一数：小明 11 张，小红才 3 张！', '数^一数^：小明用了十一张，小红才用三张！', UP),
      B('张数越少，越简便！', HIT)],
    els: [item('bottle', 790, 245, 130, [0, 0.2]), priceTag(1040, 245, '6 元 5 角', [0, 0.2]),
      item('kid0', 200, 440, 150, [1, 0]), lbl(200, 545, '小明', INK, [1, 0], { size: 44 }), pile(10, 6, 330, 440, 170, [1, '六张']), pile(1, 5, 1040, 440, 165, [1, '五枚']),
      item('kid1', 200, 670, 150, [2, 0]), lbl(200, 775, '小红', INK, [2, 0], { size: 44 }), pile(50, 1, 330, 670, 170, [2, '一张']), pile(10, 1, 540, 670, 170, [2, '一张#2']), pile(5, 1, 750, 670, 170, [2, '一枚']),
      lbl(1700, 445, '11 张（枚）', BLUE, [4, '十一'], { size: 56 }), lbl(1700, 675, '3 张（枚）', RED, [4, '用三张'], { size: 56, glow: [5, 0] }), stamp(1150, 820, '张数越少越简便', [5, 0])] })

  var M = { x: [500, 1420], w: 620, top: '付钱怎样最简便', sit: ['算：一共多少钱', '付：最少用几张'], mov: ['① 元加元，角加角', '② 从大面额付起'] }
  S.push({ tag: '今天学什么', beats: [B('算一共多少钱：第一招，元加元，角加角；'), B('要付得最简便：第二招，从大面额付起。', '想付钱最简便：第二招，从大面额付起。', { pause: 0.4 })], els: mapEls(M, 0, false) })

  S.push({ tag: '第一招 | 1 元等于 10 角',
    beats: [B('第一招：元加元，角加角！', UP), B('先记住：1 元等于 10 角！', '先记住：一元等于十角！', { pause: 0.3 }), B('1 张 1 元，能换 10 枚 1 角；', '一张一元，能换十枚一角；'), B('也能换 2 枚 5 角。', '也能换两枚五角。', { pause: 0.4 })],
    els: [lbl(960, 290, '1 元 = 10 角', RED, [0, 0.2], { size: 100, glow: [1, '一元'] }), pile(10, 1, 330, 520, 260, [1, '一元']), lbl(700, 520, '=', INK, [2, '能换'], { size: 90 }), pile(1, 10, 780, 520, 170, [2, '十枚']),
      lbl(700, 700, '=', INK, [3, 0], { size: 90 }), pile(5, 2, 780, 700, 200, [3, '两枚'])] })

  S.push({ tag: '第一招 | 元加元，角加角',
    beats: [
      B('3 张 5 元，2 张 1 元，3 枚 5 角，4 枚 1 角，', '三张五元，两张一元，三枚五角，四枚一角，', ASK),
      B('一共是多少钱？', ASK),
      B('元加元：15 元加 2 元，17 元；', '元加元：十五元加两元，十七元；'),
      B('角加角：15 角加 4 角，19 角。', '角加角：十五角加四角，十九角。'),
      B('写 17 元 19 角？不行！角满 10，要换成元！', '写十七元十九角？不行！角满了十，要换成元！', UP),
      B('19 角，就是 1 元 9 角，', '十九角，就是一元九角，'),
      B('17 元加 1 元 9 角，一共 **18** 元 **9** 角！', '十七元加一元九角，一共十八元九角！', HIT)],
    els: [pile(50, 3, 160, 280, 200, [0, 0.2], { glow: [2, '十五'] }), pile(10, 2, 640, 280, 200, [0, '两张'], { glow: [2, '两元'] }), pile(5, 3, 1030, 280, 190, [0, '三枚'], { glow: [3, '十五'] }), pile(1, 4, 1390, 280, 190, [0, '四枚'], { glow: [3, '四角'] }),
      lbl(530, 445, '15 元 + 2 元 = 17 元', BLUE, [2, '十五'], { size: 60 }), lbl(1390, 445, '15 角 + 4 角 = 19 角', ORANGE, [3, '十五'], { size: 60 }),
      lbl(800, 580, '17 元 19 角', GREY, [4, 0], { size: 60 }), cross(1040, 580, [4, '不行']),
      lbl(1390, 580, '19 角 = 1 元 9 角', RED, [5, 0], { size: 60 }), lbl(860, 730, '17 元 + 1 元 9 角 = 18 元 9 角', INK, [6, 0], { size: 66 }), stamp(1540, 760, '18 元 9 角', [6, '十八元'], { size: 60 })] })

  S.push({ tag: '第一招 | 你来试',
    beats: [
      B('你来试：2 张 10 元，3 张 1 元，', '你来试：两张十元，三张一元，', ASK),
      B('2 枚 5 角，3 枚 1 角，一共多少钱？', '两枚五角，三枚一角，一共是多少钱？', Q5),
      B('元加元：20 元加 3 元，23 元；', '元加元：二十元加三元，二十三元；'),
      B('角加角：10 角加 3 角，13 角，是 1 元 3 角；', '角加角：十角加三角，十三角，是一元三角；'),
      B('一共 **24** 元 **3** 角！', '一共二十四元三角！', HIT)],
    els: [pile(100, 2, 140, 310, 200, [0, 0.2]), pile(10, 3, 540, 310, 200, [0, '三张']), pile(5, 2, 1030, 310, 190, [1, 0]), pile(1, 3, 1290, 310, 190, [1, '三枚']),
      lbl(300, 410, '2 张 10 元', GREY, [0, 0.2], { size: 40 }), lbl(750, 410, '3 张 1 元', GREY, [0, '三张'], { size: 40 }), lbl(1130, 410, '2 枚 5 角', GREY, [1, 0], { size: 40 }), lbl(1445, 410, '3 枚 1 角', GREY, [1, '三枚'], { size: 40 }),
      slot('q5', 1720, 550, [1, '一共'], { size: 240 }), think([1, '多少钱', 0.5], 'q5'),
      lbl(800, 540, '20 元 + 3 元 = 23 元', BLUE, [2, 0], { size: 62 }), lbl(800, 660, '10 角 + 3 角 = 13 角 = 1 元 3 角', ORANGE, [3, 0], { size: 62 }), lbl(800, 800, '23 元 + 1 元 3 角 = 24 元 3 角', RED, [4, 0], { size: 66 }), fill('q5', [4, '二十四'], small('24 元<br>3 角'))] })

  S.push(mapScene(M, 1, '会算钱了！可付钱的时候，怎样张数最少？'))

  var LY = [300, 385, 470, 555, 640, 725, 810], LV = [500, 200, 100, 50, 10, 5, 1]
  function used(i, k, at, left, at2) { return [pile(LV[i], k, 620, LY[i], 140, at), lbl(1190, LY[i], left, left === '正好！' ? RED : INK, at2 || add(at, 0.8), { size: 46 })] }
  S.push({ tag: '第二招 | 从大面额付起',
    beats: [
      B('一本书 48 元 6 角，钱随便用，最少付几张？', '一本书四十八元六角，钱随便用，最少付几张？', ASK),
      B('第二招：从大面额付起！', UP),
      B('50 元太大了，不找钱，不能用；', '五十元太大了，不找钱，不能用；'),
      B('20 元付 2 张，还剩 8 元 6 角；', '二十元付两张，还剩八元六角；'),
      B('10 元大了，5 元付 1 张，还剩 3 元 6 角；', '十元大了，五元付一张，还剩三元六角；'),
      B('1 元付 3 张，5 角 1 枚，1 角 1 枚，正好！', '一元付三张，五角一枚，一角一枚，正好！'),
      B('2 + 1 + 3 + 1 + 1 = 8，最少 **8** 张！', '二加一加三加一加一，等于八，最少八张！', HIT)],
    els: LV.map(function (v, i) { return pileC(v, 1, 380, LY[i], 140, [0, '随便', i * 0.06], { glow: [[2, '五十'], [3, '二十'], [4, '十元'], [4, '五元'], [5, '一元'], [5, '五角'], [5, '一角']][i] }) }).concat([
      goods('book', 1500, 245, 130, [0, 0.2]), priceTag(1720, 245, '48 元 6 角', [0, 0.2], { w: 280 }),
      lbl(380, 220, '从大到小', GREY, [1, '大面额'], { size: 40 }), { t: 'varrow', x: 240, y1: 290, y2: 820, color: ORANGE, at: [1, '大面额'] }, lbl(1190, 220, '还剩', GREY, [3, '还剩'], { size: 40 }),
      lbl(700, LY[0], '太大', GREY, [2, '太大'], { size: 46 }), cross(790, LY[0], [2, '不能']), lbl(700, LY[2], '太大', GREY, [4, '大了'], { size: 46 }), cross(790, LY[2], [4, '大了', 0.3])],
      used(1, 2, [3, '两张'], '8 元 6 角', [3, '八元']), used(3, 1, [4, '一张'], '3 元 6 角', [4, '三元']), used(4, 3, [5, '三张'], '6 角'), used(5, 1, [5, '一枚'], '1 角'), used(6, 1, [5, '一枚#2'], '正好！', [5, '正好']),
      [num(1600, 520, '2 + 1 + 3 + 1 + 1', INK, [6, 0], 52), num(1600, 600, '= 8', INK, [6, '等于'], 60), stamp(1600, 730, '最少 8 张（枚）', [6, '最少'], { size: 50 })]) })

  S.push({ tag: '第二招 | 你来试',
    beats: [
      B('你来试：一个皮球 72 元 5 角，', '你来试：一个皮球，七十二元五角，', ASK),
      B('钱随便用，不找钱，最少付几张？', Q5),
      B('先付 1 张 50 元，再付 1 张 20 元；', '先付一张五十元，再付一张二十元；'),
      B('还剩 2 元 5 角：2 张 1 元，1 枚 5 角；', '还剩两元五角：两张一元，一枚五角；'),
      B('1 + 1 + 2 + 1 = 5，最少 **5** 张！', '一加一加二加一，等于五，最少五张！', HIT)],
    els: [item('ballR', 560, 260, 130, [0, 0.2]), priceTag(800, 260, '72 元 5 角', [0, 0.2]), lbl(1240, 260, '不找钱，最少付几张？', RED, [1, '不找钱'], { size: 52 }),
      lbl(200, 420, '钱随便用', GREY, [1, 0], { size: 44 })].concat(LV.map(function (v, i) { return pileC(v, 1, 410 + i * 170, 420, 145, [1, i * 0.06]) }), [
      slot('q8', 1700, 440, [1, '最少']), think([1, '几张', 0.5], 'q8'),
      pile(500, 1, 260, 610, 220, [2, '一张']), pile(200, 1, 560, 610, 220, [2, '一张#2']), pile(10, 2, 860, 610, 220, [3, '两张']), pile(5, 1, 1290, 610, 220, [3, '一枚']),
      num(860, 770, '1 + 1 + 2 + 1 = 5', INK, [4, 0], 66), stamp(1450, 770, '最少 5 张（枚）', [4, '最少'], { size: 54 }), fill('q8', [4, '五张'], '5')]) })

  S.push({ tag: '第二招 | 只有手里这些钱',
    beats: [
      B('要是手里只有这些钱呢？', UP),
      B('1 张 50 元，3 张 20 元，5 张 10 元，', '一张五十元，三张二十元，五张十元，'),
      B('买 100 元的书包，不找钱，最少用几张？', '买一百元的书包，不找钱，最少用几张？', ASK),
      B('还是先用大的！50 元只有 1 张，用上！', '还是先用大的！五十元只有一张，用上！'),
      B('还差 50 元，用小一点的补：2 张 20 元，', '还差^五十元，用小一点的补：两张二十元，'),
      B('再补 1 张 10 元，正好 100 元！', '再补一张十元，正好一百元！'),
      B('1 + 2 + 1 = 4，最少 **4** 张！', '一加二加一，等于四，最少四张！', HIT)],
    els: [goods('bag', 800, 255, 140, [2, 0]), priceTag(1030, 255, '100 元', [2, 0], { w: 240 }), lbl(1430, 255, '不找钱，最少几张？', RED, [2, '不找'], { size: 48 }),
      lbl(400, 300, '手里的钱', BLUE, [0, 0.2], { size: 52 }), line(960, 370, 960, 760, [3, 0], { dashed: true, sw: 4 }), lbl(1330, 375, '付出去', RED, [3, 0], { size: 50 }),
      pile(500, 1, 170, 420, 190, [0, 0.5], { glow: [1, 0], dim: [3, '用上'] }), pile(200, 3, 170, 560, 190, [0, 0.7], { glow: [1, '三张'] }), pile(100, 5, 170, 700, 190, [0, 0.9], { glow: [1, '五张'] }),
      pile(500, 1, 1090, 470, 190, [3, '用上'], { anim: 'none', move: [[3, '用上'], -920, -50] }), pile(200, 2, 1090, 600, 190, [4, '两张'], { anim: 'none', move: [[4, '两张'], -920, -40] }), pile(100, 1, 1090, 730, 190, [5, '一张'], { anim: 'none', move: [[5, '一张'], -920, -30] }),
      lbl(1620, 470, '还差 50 元', ORANGE, [4, 0], { size: 48 }), lbl(1620, 600, '还差 10 元', ORANGE, [4, '两张', 0.9], { size: 48 }), lbl(1620, 730, '正好！', GREEN, [5, '正好'], { size: 52 }),
      num(700, 845, '1 + 2 + 1 = 4', INK, [6, 0], 62), stamp(1140, 845, '最少 4 张', [6, '最少'], { size: 54 })] })

  S.push({ tag: '第二招 | 你来试',
    beats: [
      B('你来试：有 2 张 20 元，3 张 10 元，', '你来试：有两张二十元，三张十元，', ASK),
      B('4 张 5 元，5 张 1 元，', '四张五元，五张一元，', ASK),
      B('买 63 元的彩笔，不找钱，最少用几张？', '买六十三元的彩笔，不找钱，最少用几张？', Q5),
      B('2 张 20 元都用上，还差 23 元；', '两张二十元都用上，还差^二十三元；'),
      B('再用 2 张 10 元，3 张 1 元，正好！', '再用两张十元，三张一元，正好！'),
      B('2 + 2 + 3 = 7，最少 **7** 张！', '二加二加三，等于七，最少七张！', HIT)],
    els: [pile(200, 2, 90, 280, 170, [0, 0.2], { glow: [3, 0] }), pile(100, 3, 400, 280, 170, [0, '三张'], { glow: [4, '两张'] }), pile(50, 4, 800, 280, 170, [1, 0]), pile(10, 5, 1300, 280, 170, [1, '五张']),
      lbl(222, 370, '2 张', GREY, [0, 0.2], { size: 40 }), lbl(580, 370, '3 张', GREY, [0, '三张'], { size: 40 }), lbl(1028, 370, '4 张', GREY, [1, 0], { size: 40 }), lbl(1575, 370, '5 张', GREY, [1, '五张'], { size: 40 }),
      goods('pens', 500, 500, 130, [2, 0]), priceTag(710, 500, '63 元', [2, 0], { w: 220 }), lbl(1130, 500, '不找钱，最少用几张？', RED, [2, '不找'], { size: 50 }),
      slot('q10', 1640, 520, [2, '最少']), think([2, '几张', 0.5], 'q10'),
      pile(200, 2, 220, 670, 200, [3, '用上']), pile(100, 2, 640, 670, 200, [4, '两张']), pile(10, 3, 1060, 670, 200, [4, '三张']), lbl(1680, 670, '还差 23 元', ORANGE, [3, '还差'], { size: 48, out: [4, '正好'] }), lbl(1640, 670, '正好！', GREEN, [4, '正好', 0.3], { size: 54 }),
      num(760, 820, '2 + 2 + 3 = 7', INK, [5, 0], 66), stamp(1250, 820, '最少 7 张', [5, '最少'], { size: 56 }), fill('q10', [5, '七张'], '7')] })

  S.push(mapScene(M, 2, '两招都学会了！来个挑战！'))

  S.push({ tag: '挑战 | 这次用哪一招？',
    beats: [
      B('有 1 张 20 元，2 张 10 元，', '小冬有一张二十元，两张十元，', ASK),
      B('2 张 5 元，还有 4 枚 5 角，', '两张五元，还有四枚五角，', ASK),
      B('买 36 元的书，不找钱，最少用几张？', '买三十六元的书，不找钱，最少用几张？', Q5),
      B('从大面额付起：20 元，10 元，5 元，各 1 张，', '从大面额付起：二十元，十元，五元，各一张，'),
      B('35 元了，还差 1 元。可是没有 1 元的！', '三十五元了，还差^一元。可是没有一元的！', UP),
      B('1 元等于 10 角，用 2 枚 5 角，正好！', '一元等于十角，用两枚五角，正好！'),
      B('1 + 1 + 1 + 2 = 5，最少 **5** 张！', '一加一加一加二，等于五，最少五张！', HIT)],
    els: [pile(200, 1, 170, 280, 190, [0, 0.2], { glow: [3, '二十'] }), pile(100, 2, 480, 280, 190, [0, '两张'], { glow: [3, '十元，'] }), pile(50, 2, 890, 280, 190, [1, 0], { glow: [3, '五元'] }), pile(5, 4, 1300, 280, 190, [1, '四枚'], { glow: [5, '两枚'] }),
      lbl(265, 370, '1 张', GREY, [0, 0.2], { size: 40 }), lbl(628, 370, '2 张', GREY, [0, '两张'], { size: 40 }), lbl(1038, 370, '2 张', GREY, [1, 0], { size: 40 }), lbl(1506, 370, '4 枚', GREY, [1, '四枚'], { size: 40 }),
      goods('book', 500, 500, 120, [2, 0]), priceTag(710, 500, '36 元', [2, 0], { w: 220 }), lbl(1130, 500, '不找钱，最少用几张？', RED, [2, '不找'], { size: 50 }),
      slot('q12', 1640, 520, [2, '最少']), think([2, '几张', 0.5], 'q12'),
      pile(200, 1, 260, 670, 190, [3, '二十']), pile(100, 1, 510, 670, 190, [3, '十元，']), pile(50, 1, 760, 670, 190, [3, '五元']), lbl(1210, 670, '还差 1 元', ORANGE, [4, '还差'], { size: 52, out: [5, '两枚'] }), pile(5, 2, 1050, 670, 200, [5, '两枚']), lbl(1430, 670, '= 1 元', RED, [5, '两枚', 0.3], { size: 54 }), 
      num(740, 820, '1 + 1 + 1 + 2 = 5', INK, [6, 0], 66), stamp(1340, 820, '最少 5 张（枚）', [6, '最少'], { size: 54 }), fill('q12', [6, '五张'], '5')] })

  S.push(chantScene([['一元等于十角钱，元加元来角加角；', '口诀：一元，等于十角钱，元加元来，角加角；'], ['付钱简便张数少，先拿大的再拿小。', '付钱简便，张数少，先拿大的，再拿小。']]))

  S.push({ tag: '今天学会了',
    beats: [B('两招都学会了！', UP), B('想一想：小云有 1 张 50 元，4 张 20 元，', '想一想：小云有一张五十元，四张二十元，', ASK), B('还有 8 张 10 元。', '还有八张十元。', ASK), B('买 80 元的书包，不找钱，最少要用几张？', '买八十元的书包，不找钱，最少要用几张？', { rate: '-6%', pause: 1 }), B('快去练习纸上试试吧！')],
    els: mapEls(M, 0, true).map(function (e) { e.out = [1, 0]; return e }).concat(M.x.map(function (x) { return check(x + 200, 700, 0, { sfx: false, out: [1, 0] }) }), [
      pile(500, 1, 260, 330, 210, [1, 0.3]), pile(200, 4, 700, 330, 210, [1, '四张']), pile(100, 8, 440, 490, 210, [2, 0]),
      goods('bag', 560, 690, 170, [3, 0]), priceTag(810, 690, '80 元', [3, 0], { w: 230 }), lbl(1290, 690, '不找钱，最少要用几张？', RED, [3, '不找'], { size: 58 })]) })

  S.cover = { tag: null, els: [
    { t: 'txt', x: 960, y: 130, s: '奥数 · 生活中的数学 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
    { t: 'tape', x: 960, y: 270, s: '付钱的方法：怎样最简便', size: 104, at: 0 },
    { t: 'txt', x: 960, y: 410, s: '元加元，角加角 · 从大面额付起', size: 58, color: RED, font: 'kl', at: 0 },
    pile(10, 6, 180, 560, 185, 0), pile(1, 5, 180, 710, 185, 0), lbl(1010, 630, '还是', INK, 0, { size: 60 }), pile(50, 1, 1120, 630, 220, 0), pile(10, 1, 1370, 630, 220, 0), pile(5, 1, 1620, 630, 220, 0),
    lbl(960, 865, '6 元 5 角，怎样付最简便？', BLUE, 0, { size: 58 })] }
  S.forEach(function (s) { if (s.tag) s.tag = s.tag.replace(/^课 /, NAME + ' ') })
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
