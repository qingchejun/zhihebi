/* 一下 27 付钱的方法：有几种付法 · 讲解视频分镜 v1（2026-12-23，method 三招；拆题笔记 docs/xes-2ji/27-付钱有几种付法.md）
 * 第一招 画表格有序列；第二招 花光了买了什么（凑整 / 全买再减）；第三招 最多买几个，一个一个加到超。
 * 画法：table() 表头是钱、一行一种付法；shop() 一样东西加价钱牌；ladder() 一个一个往上加的价钱。 */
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
  var NAME = '付法'
  var IK = 'stroke="#2b2420" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"'
  var FD = {
    '鸡腿': '<circle cx="86" cy="76" r="8" fill="#fffaf0" ' + IK + '/><circle cx="77" cy="86" r="8" fill="#fffaf0" ' + IK + '/><path d="M54 62 L62 54 L84 76 L77 84Z" fill="#fffaf0" ' + IK + '/><circle cx="81" cy="80" r="6" fill="#fffaf0"/><path d="M20 22 C34 6 62 12 68 34 C72 52 66 66 56 68 C36 70 16 58 14 42 C13 34 15 27 20 22Z" fill="#d98a45" ' + IK + '/><path d="M26 30 C32 22 42 20 50 24" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.4"/>',
    '热狗': '<rect x="10" y="34" width="80" height="40" rx="20" fill="#e9bd78" ' + IK + '/><rect x="4" y="42" width="92" height="20" rx="10" fill="#d9604a" ' + IK + '/><path d="M14 52 Q22 44 30 52 T46 52 T62 52 T78 52 T88 50" fill="none" stroke="#f7d64a" stroke-width="5" stroke-linecap="round"/>',
    '薯条': '<path d="M28 50 L24 14 L36 14 L38 50 M40 50 L40 8 L51 8 L51 50 M54 50 L56 12 L67 12 L64 50 M66 50 L72 20 L82 22 L74 50" fill="#f7d64a" ' + IK + '/><path d="M18 42 Q50 58 82 42 L74 94 L26 94Z" fill="#e8574a" ' + IK + '/><circle cx="50" cy="72" r="9" fill="#fffaf0" opacity="0.85"/>',
    '糖葫芦': '<path d="M50 6 L50 98" stroke="#b98a45" stroke-width="6" stroke-linecap="round"/><circle cx="50" cy="22" r="14" fill="#d9443a" ' + IK + '/><circle cx="50" cy="46" r="14" fill="#d9443a" ' + IK + '/><circle cx="50" cy="70" r="14" fill="#d9443a" ' + IK + '/><path d="M42 17 l4 -4 M42 41 l4 -4 M42 65 l4 -4" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.7"/>',
    '面包': '<path d="M18 46 C6 40 10 18 30 18 L70 18 C90 18 94 40 82 46 L82 82 Q82 88 76 88 L24 88 Q18 88 18 82Z" fill="#e2a964" ' + IK + '/><path d="M28 44 C20 38 24 28 34 28 L66 28 C76 28 80 38 72 44 L72 78 L28 78Z" fill="#f8e2b8"/>',
    '酸奶': '<path d="M24 30 L76 30 L70 92 L30 92Z" fill="#fffaf0" ' + IK + '/><rect x="20" y="20" width="60" height="12" rx="4" fill="#5b95d6" ' + IK + '/><path d="M27 50 L73 50 L71 72 L29 72Z" fill="#f29bb0"/><circle cx="50" cy="61" r="7" fill="#d9443a"/>',
    '冰激凌': '<path d="M30 50 L50 96 L70 50Z" fill="#e2a964" ' + IK + '/><path d="M38 52 L56 82 M62 52 L44 82" stroke="#b97d45" stroke-width="3"/><path d="M24 50 C14 20 40 6 50 8 C62 6 86 20 76 50 Q70 58 62 50 Q56 58 50 50 Q44 58 38 50 Q30 58 24 50Z" fill="#f9c2cf" ' + IK + '/><path d="M36 24 Q40 18 46 17" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.7"/>',
    '本子': '<rect x="18" y="10" width="66" height="82" rx="6" fill="#8fcf9a" ' + IK + '/><path d="M12 24 h14 M12 40 h14 M12 56 h14 M12 72 h14" ' + IK + '/><rect x="38" y="26" width="34" height="18" rx="3" fill="#fffaf0"/>'
  }
  function food(k, x, y, s, at, o) { return k === '饮料' ? item('bottle', x, y, s, at, o) : svg(x, y, s, s, '<g transform="scale(' + s / 100 + ')">' + FD[k] + '</g>', at, Object.assign({ anim: 'pop' }, o || {})) }
  /* 一样东西：图、名字、价钱 */
  function good(k, p, x, y, at, o) { o = o || {}; return [food(k, x, y, o.s || 130, at, { glow: o.glow, dim: o.dim }), lbl(x, y + 95, k, INK, at, { size: 40, dim: o.dim }), lbl(x, y + 150, p, RED, at, { size: 46, dim: o.dim, glow: o.glow2 })] }
  /* 表格：表头画钱，cols = [面额]，X = 每列中线；row(第几行, [数], [锚点]) */
  function tableHead(vals, X, y, at, o) {
    var e = vals.map(function (v, i) { return o.st ? stampP(v, 1, X[i], y, 84, at) : pileC(v, 1, X[i], y, 140, at) })
    return e.concat(line(X[0] - 100, y + 50, X[X.length - 1] + 100, y + 50, at, { color: INK, sw: 4 }), X.slice(1).map(function (x, i) { var m = (x + X[i]) / 2; return line(m, y - 40, m, o.y2, at, { color: '#c9bda8', sw: 3 }) }))
  }
  function row(ns, X, y, ats, o) { o = o || {}; return ns.map(function (n, i) { return num(X[i], y, String(n), n === 0 ? GREY : INK, Array.isArray(ats[0]) ? ats[i] : ats, 48, { dim: o.dim }) }) }
  /* 邮票：锯齿边小方块 */
  function stampP(v, k, cx, y, w, at, o) {
    var d = w * 1.1, W = w + (k - 1) * d, h = '', c = { 8: '#f2b8a0', 6: '#a9d3ae', 5: '#d2b9e6', 2: '#abc9ea', 1: '#f3dc9a' }[v]
    for (var i = 0; i < k; i++) h += '<rect x="' + (i * d + 3) + '" y="3" width="' + (w - 6) + '" height="' + (w * 1.1 - 6) + '" fill="#fffaf0" stroke="' + INK + '" stroke-width="5" stroke-dasharray="7 5"/><rect x="' + (i * d + 12) + '" y="12" width="' + (w - 24) + '" height="' + (w * 1.1 - 24) + '" fill="' + c + '"/><text x="' + (i * d + w / 2) + '" y="' + w * 0.71 + '" font-family="Num" font-weight="700" font-size="' + w * 0.42 + '" text-anchor="middle" fill="' + INK + '">' + v + '<tspan font-family="Kai" font-weight="400" font-size="' + w * 0.26 + '">角</tspan></text>'
    return svg(cx, y, W, w * 1.1, h, at, Object.assign({ anim: 'pop' }, o || {}))
  }

  S.push({ tag: null,
    beats: [B('小朋友，你好！', UP), B('今天学付钱的方法：有几种付法！', '今天我们来学付钱的方法：有几种付法！'), B('怎么找，才能一种也不漏？', { pause: 0.4 })],
    els: title('生活中的数学', '付钱的方法：有几种付法').concat([goods('bag', 460, 660, 220, [1, 0.5]), pileC(500, 1, 860, 580, 190, [2, 0]), pileC(200, 4, 1300, 580, 190, [2, 0.2]), pileC(100, 8, 1190, 740, 190, [2, 0.4])]) })

  function hand(y, w, a) { return [pile(500, 1, 640, y, w, a[0]), pile(200, 4, 900, y, w, a[1]), pile(100, 8, 640, y + 130, w, a[2])] }
  S.push({ tag: '先想一想',
    beats: [B('书包 80 元，田田有 1 张 50 元，', '一个书包八十元，田田有一张五十元，', ASK), B('4 张 20 元，8 张 10 元，', '四张二十元，八张十元，', ASK), B('不找钱，有几种付法？', { rate: '-6%', pause: 0.6 }), B('东凑一种，西凑一种，准会漏！', { pitch: '+5Hz', pause: 0.4 })],
    els: [goods('bag', 330, 330, 180, [0, 0.2]), priceTag(330, 480, '80 元', [0, '八十'], { w: 230 })].concat(hand(320, 190, [[0, '一张'], [1, 0], [1, '八张']]), [
      lbl(960, 580, '不找钱，有几种付法？', RED, [2, 0], { size: 62 }), num(560, 720, '50 + 20 + 10', INK, [3, 0], 56), num(1360, 720, '20 + 20 + 20 + 20', INK, [3, '西凑'], 56), stamp(960, 830, '怎么找才不漏？', [3, '准会'])]) })

  var M = { x: [370, 960, 1550], w: 540, top: '付钱的问题', sit: ['有几种付法', '花光了，买了什么', '最多买几个'], mov: ['① 画表格，有序列', '② 凑整，或全买再减', '③ 一个一个往上加'] }
  S.push({ tag: '今天学什么', beats: [B('有几种付法：第一招，画表格，有序列；'), B('钱花光了，买了什么：第二招，凑整；', '钱花光了，买了什么：第二招，凑整，或者全买再减；'), B('最多买几个：第三招，一个一个往上加。', { pause: 0.4 })], els: mapEls(M, 0, false) })

  var X = [260, 480, 700], Y0 = 385, DY = 68, RW = [[1, 1, 1], [1, 0, 3], [0, 4, 0], [0, 3, 2], [0, 2, 4], [0, 1, 6], [0, 0, 8]]
  function ry(i) { return Y0 + i * DY }
  var A2 = ['四张', '三张', '两张', '一张', '零张'], A3 = ['零张', '两张', '四张', '六张', '八张']
  S.push({ tag: '第一招 | 画表格，有序列',
    beats: [
      B('第一招：画表格，有序列！', UP),
      B('先定 50 元：用 1 张，还剩 30 元；', '先定五十元：用一张，还剩三十元；'),
      B('20 元用 1 张，10 元补 1 张；', '二十元用一张，十元补一张；'),
      B('20 元不用，10 元补 3 张。', '二十元不用，十元补三张。'),
      B('50 元不用：20 元从多到少，4、3、2、1、0；', '五十元不用了：二十元从多到少，四张，三张，两张，一张，零张；'),
      B('10 元来补齐：0、2、4、6、8 张。', '十元来补齐：零张，两张，四张，六张，八张。'),
      B('2 + 5 = 7，一共 **7** 种付法！', '二加五，等于七，一共七种付法！', HIT)],
    els: tableHead([500, 200, 100], X, 285, [0, '画表格'], { y2: 830 }).concat(
      row(RW[0], X, ry(0), [[1, '一张'], [2, '一张'], [2, '一张#2']]), row(RW[1], X, ry(1), [[3, 0], [3, '不用'], [3, '三张']]),
      [2, 3, 4, 5, 6].reduce(function (a, r) { return a.concat(row(RW[r], X, ry(r), [[4, 0], [4, A2[r - 2]], [5, A3[r - 2]]])) }, []), [
      goods('bag', 1050, 260, 130, [0, 0.2]), priceTag(1260, 260, '80 元', [0, 0.2], { w: 230 }),
      lbl(1100, 418, '50 元用 1 张，还剩 30 元', BLUE, [1, '还剩'], { size: 46 }), svg(830, 419, 24, 120, '<path d="M4 4 Q14 4 14 20 L14 48 Q14 60 22 60 Q14 60 14 72 L14 100 Q14 116 4 116" fill="none" stroke="' + BLUE + '" stroke-width="4"/>', [1, '还剩']),
      lbl(1100, 657, '50 元不用，要付 80 元', ORANGE, [4, 0], { size: 46 }), svg(830, 657, 24, 330, '<path d="M4 4 Q14 4 14 20 L14 150 Q14 165 22 165 Q14 165 14 180 L14 310 Q14 326 4 326" fill="none" stroke="' + ORANGE + '" stroke-width="4"/>', [4, 0]),
      { t: 'note', x: 1610, y: 420, s: '大的先定<br>从多到少', color: RED, at: [4, '从多'] }, num(1630, 610, '2 + 5 = 7', INK, [6, 0], 66), stamp(1630, 740, '一共 7 种', [6, '七种'], { size: 62 })]) })

  S.push({ tag: '第一招 | 手里够不够',
    beats: [B('小心：要是 10 元只有 5 张呢？', '小心：要是十元，只有五张呢？', UP), B('要 6 张、要 8 张的，手里不够，划掉！', '要六张的，要八张的，手里不够，划掉！'), B('7 − 2 = 5，就只有 **5** 种了！', '七减二，等于五，就只有五种了！', HIT)],
    els: tableHead([500, 200, 100], X, 285, 0, { y2: 830 }).concat(RW.reduce(function (a, r, i) { return a.concat(row(r, X, ry(i), [0, 0.2], { dim: i > 4 ? [1, i === 5 ? '六张' : '八张', 0.4] : undefined })) }, []), [
      cross(830, ry(5), [1, '六张', 0.2]), cross(830, ry(6), [1, '八张', 0.2]), pileC(100, 5, 1330, 330, 220, [0, '只有']), lbl(1330, 450, '10 元只有 5 张', RED, [0, '只有'], { size: 58 }), num(1330, 610, '7 − 2 = 5', INK, [2, 0], 68), stamp(1330, 750, '只有 5 种', [2, '五种'], { size: 62 })]) })

  var TX = [420, 640, 860], TR = [583, 650, 717, 784]
  S.push({ tag: '第一招 | 你来试',
    beats: [
      B('你来试：寄信要贴 1 元 2 角的邮票，', '你来试：寄信，要贴一元两角的邮票，', ASK),
      B('有 2 张 6 角，5 张 2 角，2 张 1 角，', '有两张六角，五张两角，两张一角，', ASK),
      B('正好贴够，有几种贴法？', Q5),
      B('就是 12 角。6 角用 2 张，正好；', '就是十二角。六角用两张，正好；'),
      B('6 角用 1 张：2 角补 3 张，', '六角用一张：两角补三张，'),
      B('或者 2 角补 2 张，1 角补 2 张；', '或者，两角补两张，一角补两张；'),
      B('6 角不用：2 角 5 张，1 角 2 张。', '六角不用：两角五张，一角两张。'),
      B('一共 **4** 种！', '一共四种！', HIT)],
    els: [lbl(900, 235, '贴 1 元 2 角，正好贴够，有几种贴法？', INK, [0, 0.2], { size: 54 }),
      stampP(6, 2, 420, 360, 100, [1, 0]), stampP(2, 5, 890, 360, 100, [1, '五张']), stampP(1, 2, 1360, 360, 100, [1, '两张#2']), slot('q5', 1700, 380, [2, 0]), think([2, '贴法', 0.5], 'q5')].concat(
      tableHead([6, 2, 1], TX, 480, [3, 0], { y2: 810, st: true }), row([2, 0, 0], TX, TR[0], [[3, '两张'], [3, '正好'], [3, '正好']]), row([1, 3, 0], TX, TR[1], [[4, '一张'], [4, '三张'], [4, '三张', 0.3]]), row([1, 2, 2], TX, TR[2], [[5, 0], [5, '两张'], [5, '两张#2']]), row([0, 5, 2], TX, TR[3], [[6, '不用'], [6, '五张'], [6, '两张']]), [
      lbl(1310, TR[0], '12 角，正好', BLUE, [3, '正好'], { size: 44 }), lbl(1310, 683, '还差 6 角，用小的补', ORANGE, [4, '一张'], { size: 44 }), lbl(1310, TR[3], '10 角 + 2 角', GREEN, [6, '两张'], { size: 44 }), stamp(1690, 600, '一共 4 种', [7, 0.1], { size: 58 }), fill('q5', [7, '四种'], '4')]) })

  S.push(mapScene(M, 1, '付法会数了！要是钱花光了，买了什么呢？'))
  S[S.length - 1].beats[0] = B('付法会找了！要是钱花光了，买了什么呢？', { pitch: '+5Hz', pause: 0.4 })

  var GX = [300, 620, 940, 1260]
  S.push({ tag: '第二招 | 凑整',
    beats: [
      B('第二招：先凑整！', UP),
      B('牛牛和阿普有 20 元，正好花光，', '牛牛和阿普有二十元，正好花光，', ASK),
      B('每种最多买一份，买了哪几样？', ASK),
      B('鸡腿和饮料都有 5 角，合起来，正好 12 元；', '鸡腿和饮料，都有五角，合起来，正好十二元；'),
      B('还差 8 元，热狗正好 8 元！', '还差^八元，热狗正好八元！'),
      B('12 + 8 = 20，买了鸡腿、饮料和热狗！', '十二加八，等于二十，买了鸡腿，饮料，和热狗！', HIT)],
    els: [].concat(good('鸡腿', '8 元 5 角', GX[0], 270, [0, 0.2], { glow: [3, '鸡腿'], glow2: [3, '五角'] }), good('饮料', '3 元 5 角', GX[1], 270, [0, 0.3], { glow: [3, '饮料'], glow2: [3, '五角'] }), good('薯条', '6 元', GX[2], 270, [0, 0.4]), good('热狗', '8 元', GX[3], 270, [0, 0.5], { glow: [4, '热狗'], glow2: [4, '正好'] }), [
      lbl(1630, 270, '20 元', RED, [1, '二十'], { size: 76 }), lbl(1630, 350, '正好花光', INK, [1, '正好'], { size: 48 }), lbl(1630, 420, '每种最多一份', GREY, [2, 0], { size: 42 }),
      lbl(800, 560, '8 元 5 角 + 3 元 5 角 = 12 元', BLUE, [3, '合起来'], { size: 60 }), lbl(800, 670, '20 元 − 12 元 = 8 元', ORANGE, [4, 0], { size: 60 }), lbl(800, 800, '12 元 + 8 元 = 20 元', INK, [5, 0], { size: 62 }),
      check(GX[0] + 95, 210, [5, '鸡腿']), check(GX[1] + 95, 210, [5, '饮料']), check(GX[3] + 95, 210, [5, '热狗'])]) })
  S.push({ tag: '第二招 | 全买再减',
    beats: [
      B('还有一个办法：假设全都买！', UP),
      B('全都买要 26 元，比 20 元多出 6 元；', '全都买，要二十六元，比二十元，多出六元；'),
      B('薯条正好 6 元，没买的，就是它！', '薯条正好六元，没买的，就是它！'),
      B('去掉薯条，剩下的都买了，答案一样！', HIT)],
    els: [].concat(good('鸡腿', '8 元 5 角', GX[0], 270, 0), good('饮料', '3 元 5 角', GX[1], 270, 0), good('薯条', '6 元', GX[2], 270, 0, { glow: [2, 0], glow2: [2, '六元'], dim: [3, 0] }), good('热狗', '8 元', GX[3], 270, 0), [
      lbl(1630, 270, '20 元', RED, 0, { size: 76 }), lbl(1630, 350, '正好花光', INK, 0, { size: 48 }), svg(780, 335, 1290, 330, '<rect x="4" y="4" width="1282" height="322" rx="26" fill="none" stroke="' + BLUE + '" stroke-width="5" stroke-dasharray="16 11"/>', [0, '全都'], { out: [3, 0] }),
      lbl(800, 580, '全都买：26 元', BLUE, [1, 0], { size: 62 }), lbl(800, 690, '26 元 − 20 元 = 6 元', ORANGE, [1, '多出'], { size: 62 }), cross(GX[2], 270, [2, '没买'], { size: 130 }), stamp(1400, 690, '没买薯条', [2, '就是'], { size: 58 }),
      check(GX[0] + 95, 210, [3, '剩下']), check(GX[1] + 95, 210, [3, '剩下', 0.2]), check(GX[3] + 95, 210, [3, '剩下', 0.4]), lbl(800, 810, '买了：鸡腿、饮料、热狗', INK, [3, '剩下'], { size: 62 })]) })
  S.push({ tag: '第二招 | 你来试',
    beats: [
      B('你来试：有 17 元，正好花光，', '你来试：有十七元，正好花光，', ASK),
      B('每种最多买一份，买了哪几样？', Q5),
      B('全都买：3 + 5 + 6 + 9 = 23 元；', '全都买：三加五加六加九，二十三元；'),
      B('23 − 17 = 6，多出 6 元；', '二十三减十七，多出六元；'),
      B('酸奶正好 6 元，没买酸奶！', '酸奶正好六元，没买酸奶！'),
      B('买了糖葫芦、面包和冰激凌！', '买了糖葫芦，面包，和冰激凌！', HIT)],
    els: [].concat(good('糖葫芦', '3 元', GX[0], 270, [0, 0.2]), good('面包', '5 元', GX[1], 270, [0, 0.3]), good('酸奶', '6 元', GX[2], 270, [0, 0.4], { glow: [4, 0], glow2: [4, '六元'], dim: [5, 0] }), good('冰激凌', '9 元', GX[3], 270, [0, 0.5]), [
      lbl(1630, 270, '17 元', RED, [0, '十七'], { size: 76 }), lbl(1630, 350, '正好花光', INK, [0, '正好'], { size: 48 }), lbl(1630, 420, '每种最多一份', GREY, [1, 0], { size: 42 }), lbl(800, 540, '买了哪几样？', RED, [1, '哪几样'], { size: 60, out: [2, 0] }), think([1, '哪几样', 0.6]),
      lbl(800, 580, '全都买：3 + 5 + 6 + 9 = 23 元', BLUE, [2, 0.3], { size: 60 }), lbl(800, 690, '23 元 − 17 元 = 6 元', ORANGE, [3, 0], { size: 60 }), cross(GX[2], 270, [4, '没买'], { size: 130 }), stamp(1400, 690, '没买酸奶', [4, '没买'], { size: 58 }),
      check(GX[0] + 95, 210, [5, '糖葫芦']), check(GX[1] + 95, 210, [5, '面包']), check(GX[3] + 95, 210, [5, '冰激凌']), lbl(800, 815, '3 + 5 + 9 = 17 元', INK, [5, 0], { size: 62 })]) })

  S.push(mapScene(M, 2, '两招都会了！要是一样东西，想多买几个呢？'))

  /* 一个一个往上加：每一格 图 + 第几个 + 一共多少钱 */
  function ladder(k, n, unit, ps, xs, y, ats, bad, size) {
    return ps.reduce(function (a, p, i) {
      var over = i === ps.length - 1
      a.push(food(k, xs[i], y, size || 120, ats[i], { dim: over ? bad : undefined }), lbl(xs[i], y + 95, (i + 1) + ' ' + unit, GREY, ats[i], { size: 42 }), lbl(xs[i], y + 160, p, over ? RED : INK, ats[i], { size: 50, glow: i === ps.length - 2 ? add(bad, 0.6) : undefined }))
      if (i) a.push({ t: 'harrow', x1: (xs[i - 1] + xs[i]) / 2 - 34, x2: (xs[i - 1] + xs[i]) / 2 + 34, y: y - 15, color: ORANGE, at: ats[i] })
      return a
    }, [])
  }
  var LX = [260, 610, 960, 1310, 1660]
  S.push({ tag: '第三招 | 一个一个往上加',
    beats: [
      B('第三招：一个一个往上加！', UP),
      B('一本笔记本 2 元 4 角，拿 10 元，', '一本笔记本，两元四角。拿十元，', ASK),
      B('最多买几本？找回多少钱？', ASK),
      B('1 本 2 元 4 角，2 本 4 元 8 角，', '一本，两元四角，两本，四元八角，'),
      B('3 本 7 元 2 角，4 本 9 元 6 角，', '三本，七元两角，四本，九元六角，'),
      B('5 本 12 元，超过 10 元了，停！退回一本！', '五本，十二元，超过十元了，停！退回一本！', UP),
      B('最多买 **4** 本！', '最多买四本！'),
      B('10 元减 9 元 6 角，找回 **4** 角！', '十元，减九元六角，找回四角！', HIT)],
    els: [lbl(960, 250, '一本 2 元 4 角，拿 10 元，最多买几本？', INK, [1, 0], { size: 58 }), food('本子', 720, 520, 260, [0, 0.2], { out: [3, 0], glow: [1, 0] }), pile(100, 1, 1010, 520, 300, [1, '十元'], { out: [3, 0] })].concat(ladder('本子', 5, '本', ['2 元 4 角', '4 元 8 角', '7 元 2 角', '9 元 6 角', '12 元'], LX, 420, [[3, 0.2], [3, '两本'], [4, 0], [4, '四本'], [5, 0]], [5, '退回']), [
      cross(LX[4], 420, [5, '停'], { size: 120 }), stamp(620, 760, '最多买 4 本', [6, 0], { size: 58 }), lbl(1300, 720, '10 元 − 9 元 6 角', INK, [7, 0], { size: 56 }), lbl(1300, 810, '找回 4 角', RED, [7, '找回'], { size: 64 })]) })
  var LX6 = [220, 516, 812, 1108, 1404, 1700]
  S.push({ tag: '第三招 | 你来试',
    beats: [
      B('你来试：冰激凌一个 3 元 5 角，', '你来试：冰激凌，一个三元五角，', ASK),
      B('拿 20 元，最多买几个？找回多少钱？', '拿二十元，最多买几个？找回多少钱？', Q5),
      B('3 元 5 角，7 元，10 元 5 角，14 元，', '三元五角，七元，十元五角，十四元，'),
      B('17 元 5 角，21 元。超过了，退回一个！', '十七元五角，二十一元。超过了，退回一个！'),
      B('最多买 **5** 个，找回 **2** 元 **5** 角！', '最多买五个，二十元减十七元五角，找回两元五角！', HIT)],
    els: [lbl(960, 250, '一个 3 元 5 角，拿 20 元，最多买几个？找回多少？', INK, [0, 0.2], { size: 54 }), food('冰激凌', 960, 460, 200, [0, 0.3], { out: [2, 0] }), think([1, '多少钱', 0.5])].concat(ladder('冰激凌', 6, '个', ['3 元 5 角', '7 元', '10 元 5 角', '14 元', '17 元 5 角', '21 元'], LX6, 420, [[2, 0.2], [2, '七元'], [2, '十元'], [2, '十四'], [3, 0], [3, '二十一']], [3, '退回']), [
      cross(LX6[5], 420, [3, '超过'], { size: 120 }), stamp(560, 760, '最多买 5 个', [4, 0], { size: 58 }), lbl(1280, 720, '20 元 − 17 元 5 角', INK, [4, '二十元'], { size: 56 }), lbl(1280, 810, '找回 2 元 5 角', RED, [4, '找回'], { size: 64 })]) })

  S.push(mapScene(M, 3, '三招都学会了！来个挑战！'))

  var CX = [560, 800], CR = [590, 655, 720, 785]
  S.push({ tag: '挑战 | 这次用哪一招？',
    beats: [
      B('小燕有 3 张 10 元，5 张 5 元，', '小燕有三张十元，五张五元，', ASK),
      B('买 30 元的东西，不找钱，有几种付法？', '买三十元的东西，不找钱，有几种付法？', Q5),
      B('有几种付法，画表格！先定 10 元：', '有几种付法，画表格！先定十元：'),
      B('用 3 张，正好；用 2 张，补 2 张 5 元；', '用三张，正好；用两张，补两张五元；'),
      B('用 1 张，补 4 张；不用 10 元，要补 6 张，', '用一张，补四张；不用十元，要补六张，'),
      B('可 5 元只有 5 张，不行！一共 **3** 种！', '可是五元，只有五张，不行！一共三种！', HIT)],
    els: [pile(100, 3, 260, 300, 210, [0, 0.2]), pile(50, 5, 860, 300, 210, [0, '五张'], { glow: [5, '五张'] }), lbl(890, 412, '付 30 元，不找钱，有几种付法？', RED, [1, 0], { size: 58 }), slot('q14', 1700, 360, [1, '几种']), think([1, '付法', 0.5], 'q14')].concat(
      tableHead([100, 50], CX, 490, [2, '画表格'], { y2: 815 }), row([3, 0], CX, CR[0], [[3, '三张'], [3, '正好']]), row([2, 2], CX, CR[1], [[3, '两张'], [3, '两张#2']]), row([1, 4], CX, CR[2], [[4, '一张'], [4, '四张']]), row([0, 6], CX, CR[3], [[4, '不用'], [4, '六张']], { dim: [5, '不行', 0.3] }), [
      cross(960, CR[3], [5, '不行']), lbl(1200, CR[3], '5 元只有 5 张', GREY, [5, 0], { size: 44 }), stamp(1450, 640, '一共 3 种', [5, '一共'], { size: 64 }), fill('q14', [5, '三种'], '3')]) })

  S.push(chantScene([['几种付法画表格，大的先定从多到少；', '口诀：几种付法，画表格，大的先定，从多到少；'], ['花光的钱凑整数，全买再减找没买；', '花光的钱，凑整数，全买再减，找没买；'], ['最多买几加到超，剩下的钱找回来。', '最多买几个，加到超，剩下的钱，找回来。']]))

  var EG = [['cup', '杯子', '6 元 5 角'], ['shoe', '鞋', '25 元'], ['calc', '计算器', '11 元'], ['brush', '牙刷', '7 元 5 角'], ['lamp', '台灯', '35 元'], ['pen', '笔', '3 元 8 角']]
  S.push({ tag: '今天学会了',
    beats: [B('三招都学会了！', UP), B('想一想：田田拿 50 元去超市，正好花光，', '想一想：田田拿五十元去超市，正好花光，', ASK), B('每样最多买一件，买了下面哪几样？', { rate: '-6%', pause: 1.5 }), B('快去练习纸上试试吧！')],
    els: mapEls(M, 0, true).map(function (e) { e.out = [1, 0]; return e }).concat(M.x.map(function (x) { return check(x + 200, 700, 0, { sfx: false, out: [1, 0] }) }), [
      lbl(880, 250, '50 元，正好花光，买了哪几样？', RED, [1, 0.3], { size: 62 })], EG.reduce(function (a, g, i) {
        var x = 460 + (i % 3) * 500, y = 430 + Math.floor(i / 3) * 230, at = [1, 0.5 + i * 0.15]
        return a.concat(svg(x, y, 420, 180, '<rect x="4" y="4" width="412" height="172" rx="20" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="4"/>', at, { anim: 'pop' }), lbl(x, y - 32, g[1], INK, at, { size: 56 }), lbl(x, y + 42, g[2], RED, at, { size: 56 }))
      }, []), [lbl(960, 855, '每样最多买一件', GREY, [2, 0], { size: 48 })]) })

  S.cover = { tag: null, els: [
    { t: 'txt', x: 960, y: 130, s: '奥数 · 生活中的数学 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
    { t: 'tape', x: 960, y: 270, s: '付钱的方法：有几种付法', size: 104, at: 0 },
    { t: 'txt', x: 960, y: 410, s: '画表格 · 凑整再减 · 一个一个加', size: 58, color: RED, font: 'kl', at: 0 },
    goods('bag', 360, 610, 230, 0), priceTag(360, 775, '80 元', 0, { w: 240 }), pile(500, 1, 660, 560, 200, 0), pile(200, 4, 930, 560, 200, 0), pile(100, 8, 660, 710, 200, 0),
    lbl(1010, 865, '不找钱，有几种付法？', BLUE, 0, { size: 58 })] }
  S.forEach(function (s) { if (s.tag) s.tag = s.tag.replace(/^课 /, NAME + ' ') })
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
