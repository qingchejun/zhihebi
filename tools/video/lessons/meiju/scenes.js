/* 一上 枚举法初步 · 讲解视频分镜（重做，2026-12-23，method 两招，配新版讲解页）
 * 第一招 排好顺序（摆两位数按十位、小心 0、可以重复用、凑钱按大硬币从多到少）；第二招 不回头（握手、选两样）。
 * row() 按十位列一行，payRow() 凑钱一行硬币，square()+pr() 四人握手和编号对。通用 helper 抄自 lessons/zhishu。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420', PURPLE = '#8a5cc4', PAPER = '#fffaf0'
  /* 配音读音：字后面加记号定读音（say、关键词里都不带记号）；没有记号的「数」一律读 shù */
  var MARK = { '数^': '蜀', '只~': '支', '长^': '常', '差^': '岔', '少^': '勺', '种^': '众', '间^': '建', '重^': '虫', '几^': '挤' }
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
  function mapScene(M, n, sub, say) { return { tag: '课 | 学到哪了', beats: [B(sub, say || sub, { pitch: '+5Hz', pause: 0.4 })], els: mapEls(M, 0, true, n) } }
  function chantScene(lines) {
    var C = [BLUE, RED, GREEN], gap = 150, y0 = 490 - (lines.length - 1) * gap / 2
    return { tag: '记住口诀', beats: lines.map(function (l, i) { return B(l[0], l[1], { rate: '-15%', pause: i === lines.length - 1 ? 0.6 : 0 }) }),
      els: [{ t: 'paper', x: 960, y: 490, w: 1560, h: 560, at: 0 }].concat(lines.map(function (l, i) { return { t: 'chant', x: 960, y: y0 + i * gap, s: l[0], color: C[i], size: 68, at: [i, i ? 0 : 0.2] } })) }
  }
  function title(theme, big, size) { return [{ t: 'txt', x: 960, y: 210, s: '奥数 · ' + theme, size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' }, { t: 'tape', x: 960, y: 340, s: big, size: size || 92, at: [0, 0.2] }] }
  var NAME = '枚举法初步'
  /* ---------- 木头 + 锯口（同 lessons/jiange 的 logCut） ---------- */
  function logCut(o) {
    var arr = [], sw = o.w / o.n, h = o.h || 90
    if (o.pipe) arr.push(svg(o.x0 + o.w / 2, o.y, o.w, h, '<rect x="3" y="3" width="' + (o.w - 6) + '" height="' + (h - 6) + '" rx="10" fill="#b9d3e6" stroke="' + INK + '" stroke-width="5"/><path d="M14 ' + h * 0.28 + ' L' + (o.w - 14) + ' ' + h * 0.28 + '" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.7"/>', o.at, { out: o.out, anim: 'pop' }))
    else arr.push({ t: 'log', x0: o.x0, y: o.y, w: o.w, h: h, ring: true, at: o.at, out: o.split || o.out })
    for (var j = 1; j < o.n; j++) {
      arr.push({ t: 'cut', x: o.x0 + j * sw, y: o.y, h: h + 50, at: o.cutAt(j), out: o.split || o.out, glow: o.cutGlow ? o.cutGlow(j) : undefined })
      if (o.nums) arr.push(num(o.x0 + j * sw, o.y - h / 2 - 58, o.nums === true ? String(j) : o.nums, RED, o.numAt ? o.numAt(j) : add(o.cutAt(j), 0.1), o.nsize || 46, { out: o.out }))
    }
    if (o.split) for (var k = 0; k < o.n; k++) {
      var dx = (k - (o.n - 1) / 2) * 24
      arr.push({ t: 'log', x0: o.x0 + k * sw + dx, y: o.y, w: sw, h: h, ring: k === o.n - 1, at: o.split, anim: 'none', move: [o.split, -dx, 0], out: o.out })
      arr.push(num(o.x0 + (k + 0.5) * sw + dx, o.y + h / 2 + 42, String(k + 1), BLUE, add(o.split, 0.4), 42, { out: o.out }))
    }
    return arr
  }
  var DR = {
    lantern: '<path d="M50 4 V18 M50 80 V97 M42 82 V94 M58 82 V94" stroke="#e09a2b" stroke-width="5" stroke-linecap="round"/><ellipse cx="50" cy="49" rx="38" ry="29" fill="#e8574a" stroke="#2b2420" stroke-width="5"/><path d="M50 21 V77 M34 24 C22 40 22 58 34 74 M66 24 C78 40 78 58 66 74" fill="none" stroke="#b8392f" stroke-width="4"/><rect x="34" y="15" width="32" height="9" rx="3" fill="#f3c95a" stroke="#2b2420" stroke-width="4"/><rect x="34" y="74" width="32" height="9" rx="3" fill="#f3c95a" stroke="#2b2420" stroke-width="4"/>',
    balloon: '<path d="M50 70 C44 80 58 86 50 97" fill="none" stroke="#2b2420" stroke-width="4" stroke-linecap="round"/><path d="M50 6 C72 6 82 24 78 40 C74 56 60 66 50 68 C40 66 26 56 22 40 C18 24 28 6 50 6Z" fill="#7fb2e5" stroke="#2b2420" stroke-width="5"/><path d="M44 75 L50 67 L56 75Z" fill="#7fb2e5" stroke="#2b2420" stroke-width="4" stroke-linejoin="round"/><path d="M34 32 C35 24 39 19 45 17" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.7"/>',
    bell: '<path d="M50 8 C50 8 50 14 50 16" stroke="#2b2420" stroke-width="6" stroke-linecap="round"/><path d="M50 14 C28 14 24 34 22 54 C21 66 16 70 12 76 L88 76 C84 70 79 66 78 54 C76 34 72 14 50 14Z" fill="#f3c95a" stroke="#2b2420" stroke-width="5" stroke-linejoin="round"/><circle cx="50" cy="84" r="8" fill="#d9774a" stroke="#2b2420" stroke-width="4"/><path d="M34 30 C31 38 30 46 30 54" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.6"/>',
    tree: '<path d="M44 62 L42 96 L58 96 L56 62Z" fill="#b98a45" stroke="#2b2420" stroke-width="4.5" stroke-linejoin="round"/><path d="M50 4 C66 2 78 14 76 26 C90 32 90 54 74 60 C64 70 36 70 26 60 C10 54 10 32 24 26 C22 14 34 2 50 4Z" fill="#7cc46f" stroke="#2b2420" stroke-width="5" stroke-linejoin="round"/><path d="M34 24 C38 16 46 14 52 16" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.5"/>',
    flag: '<path d="M30 6 L30 96" stroke="#2b2420" stroke-width="7" stroke-linecap="round"/><path d="M32 10 C48 4 60 18 84 10 L84 46 C60 54 48 40 32 46Z" fill="#e8574a" stroke="#2b2420" stroke-width="4.5" stroke-linejoin="round"/>',
    sign: '<path d="M30 56 L30 96 M70 56 L70 96" stroke="#2b2420" stroke-width="7" stroke-linecap="round"/><rect x="6" y="10" width="88" height="50" rx="6" fill="#9bbde0" stroke="#2b2420" stroke-width="5"/><path d="M20 28 L80 28 M20 42 L60 42" stroke="#fffaf0" stroke-width="6" stroke-linecap="round"/>',
    pole: '<path d="M50 4 L50 96" stroke="#2b2420" stroke-width="13" stroke-linecap="round"/><path d="M50 5 L50 95" stroke="#b98a45" stroke-width="6" stroke-linecap="round"/><path d="M26 18 L74 18 M32 32 L68 32" stroke="#2b2420" stroke-width="6" stroke-linecap="round"/>'
  }
  function draw(k, x, y, s, at, o) { return DR[k] ? svg(x, y, s, s, '<g transform="scale(' + s / 100 + ')">' + DR[k] + '</g>', at, Object.assign({ anim: 'pop' }, o || {})) : item(k, x, y, s, at, o) }
  /* 两样东西之间的间隔：弧线，上面写字 */
  function hop(x1, x2, y, s, at, o) {
    o = o || {}
    var w = x2 - x1 - 16, h = o.h || 46, fs = o.size || 42
    return svg((x1 + x2) / 2, y - h / 2, w, h, '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M4 ' + h + ' Q' + w / 2 + ' ' + -h * 0.7 + ' ' + (w - 4) + ' ' + h + '" fill="none" stroke="' + (o.color || ORANGE) + '" stroke-width="6" stroke-linecap="round"/><text x="' + w / 2 + '" y="-8" font-family="Num" font-weight="700" font-size="' + fs + '" text-anchor="middle" fill="' + (o.color || ORANGE) + '">' + s + '</text>', at, { draw: true, dur: 0.4, out: o.out, glow: o.glow })
  }
  function xs(n, x0, x1) { var a = []; for (var i = 0; i < n; i++) a.push(x0 + (x1 - x0) * i / (n - 1)); return a }
  function things(k, X, y, s, at, dt, o) { return X.map(function (x, i) { return draw(k, x, y, s, add(at, i * (dt === undefined ? 0.08 : dt)), o) }) }
  function hops(X, y, f, at, dt, o) { return X.slice(1).map(function (x, i) { return hop(X[i], x, y, typeof f === 'function' ? f(i) : f, add(at, i * (dt || 0.2)), o) }) }
  function rep(n, k) { var a = []; for (var i = 0; i < k; i++) a.push(n); return a.join(' + ') }
  function ground(x0, x1, y, at) { return line(x0, y, x1, y, at, { color: '#b98a45', sw: 8 }) }
  /* 楼房：n 层，左下角 (x0, yb)，每层高 fh；stairs(i) 第 i 段楼梯（i 楼到 i+1 楼）出现的时刻，lab(i) 楼梯右边写的字 */
  function house(n, x0, yb, w, fh, at, o) {
    var h = n * fh, H = '<rect x="4" y="4" width="' + (w - 8) + '" height="' + (h - 8) + '" fill="#fff3d6" stroke="' + INK + '" stroke-width="5"/>'
    for (var i = 1; i < n; i++) H += '<path d="M4 ' + (h - i * fh) + ' H' + (w - 4) + '" stroke="' + INK + '" stroke-width="4"/>'
    for (i = 1; i <= n; i++) H += tn(58, h - (i - 0.5) * fh + 13, String(i) + '<tspan font-family="KL" font-weight="400" font-size="28"> 楼</tspan>', 36, i === 1 ? GREY : INK)
    var e = [svg(x0 + w / 2, yb - h / 2, w, h, H, at, { anim: 'pop' })], a = x0 + 135, b = x0 + w - 30
    for (i = 1; i < n; i++) {
      if (!o.stairs(i)) continue
      var y1 = yb - (i - 1) * fh - 3, r = i % 2 === 1
      e.push({ t: 'steps', x1: r ? a : b, y1: y1, x2: r ? b : a, y2: y1 - fh + 3, k: o.k || 8, color: BLUE, sw: 5, at: o.stairs(i) })
      if (o.lab) e.push(num(x0 + w + 60, yb - (i - 0.5) * fh, o.lab(i), ORANGE, o.labAt(i), o.lsize || 42))
    }
    return e
  }

  function ringAt(x, y, r, at, o) { o = o || {}; return { t: 'ring', x: x, y: y, r: r, color: o.color || RED, at: at, out: o.out, overlapOk: true } }
  var PCOL = [BLUE, RED, GREEN, ORANGE, PURPLE]
  function mk(i) { return '<span class="mk" style="background:' + PCOL[i] + '">' + (i + 1) + '</span>' }
  function card(s, x, y, size, at, o) { o = o || {}; return { t: 'dcard', s: String(s), x: x, y: y, size: size, at: at, out: o.out, glow: o.glow, rot: o.rot, color: o.color, dim: o.dim, overlapOk: true } }
  function kid(i, x, y, s, at, o) { return item('kid' + (i % 6), x, y, s, at, o) }
  /* 按十位列一行：左边「十位是 t」，右边一个个两位数；ats = [行头锚点, 每个数的锚点…] */
  function row(y, t, us, ats, o) {
    o = o || {}
    var e = [lbl(o.x0 || 560, y, '十位是 ' + t, BLUE, ats[0], { size: 54 })]
    us.forEach(function (u, j) { e.push(num((o.x1 || 860) + j * (o.gap || 190), y, String(t) + u, INK, ats[j + 1], o.size || 78, { glow: o.glow && o.glow[String(t) + u] })) })
    return e
  }
  /* 凑钱一行：a 个大硬币（面值 v）+ b 个 1 元 */
  function payRow(y, v, a, b, atA, atB, o) {
    o = o || {}
    var e = [], x = o.x || 330, s1 = o.s1 || 86, s2 = o.s2 || 64, g1 = s1 + 8, x2 = o.x2 || 760, g2 = o.g2 || s2 + 6
    for (var i = 0; i < a; i++) e.push({ t: 'coin', v: v, x: x + i * g1, y: y, size: s1, at: add(atA, i * 0.12), overlapOk: true })
    if (!a) e.push(lbl(x + 90, y, '没有 ' + v + ' 元', GREY, atA, { size: 44 }))
    e.push(num(x2 - 75, y, '+', GREY, atB, 54))
    for (i = 0; i < b; i++) e.push({ t: 'coin', v: 1, x: x2 + i * g2, y: y, size: s2, at: add(atB, i * 0.05), overlapOk: true })
    return e
  }
  function badge(x, y, n, at) { return { t: 'badge', x: x, y: y, s: String(n), color: GREEN, at: at } }

  S.push({ tag: null,
    beats: [B('小朋友，你好！', UP), B('今天学枚举法：把所有情况一个一个列出来！', '今天，我们来学枚举法：把所有情况，一个一个列出来！', { pause: 0.4 })],
    els: title('计数与枚举', '枚举法初步', 130).concat([1, 2, 3].map(function (d, i) { return card(d, 780 + i * 180, 650, 170, [1, '所有', i * 0.25], { rot: [-4, 2, 5][i] }) })) })

  var MESS = [['12', 520, 570, '十二'], ['31', 820, 640, '三十一'], ['23', 1110, 570, '二十三'], ['12', 1400, 640, '十二#2']]
  S.push({ tag: '先想一想',
    beats: [B('1、2、3 三张卡片摆两位数，每张只用一次。', '用一、二、三，三张卡片，摆两位数，每张只用一次。'), B('小明随手摆：12、31、23、12……', '小明随手摆：十二，三十一，二十三，十二……'), B('咦，12 摆了两次！是不是还有漏掉的？', '咦，十二摆了两次！是不是，还有漏掉的？', { pitch: '+6Hz' }), B('怎样列，才能不重复、不漏掉？', '怎样列，才能不重^复，不漏掉？', { rate: '-6%', pause: 0.5 })],
    els: [1, 2, 3].map(function (d, i) { return card(d, 780 + i * 180, 330, 160, [0, 0.2 + i * 0.2], { rot: [-3, 2, 4][i] }) }).concat([kid(0, 250, 600, 160, [1, 0]), lbl(250, 720, '小明', BLUE, [1, 0.1], { size: 46 })], MESS.map(function (m) { return num(m[1], m[2], m[0], INK, [1, m[3]], 104, { glow: m[0] === '12' ? [2, '十二'] : undefined }) }), [stamp(1400, 790, '重复了！', [2, '两次'], { size: 56 }), lbl(820, 800, '漏掉了谁？', RED, [2, '漏掉'], { size: 62 })]) })

  var M = { x: [560, 1360], w: 560, top: '先看是哪一种', sit: ['摆两位数、凑钱', '握手、选两样'], mov: ['① 排好顺序', '② 不回头'] }
  S.push({ tag: '今天学什么', beats: [B('摆两位数、凑钱：第一招，排好顺序；', '摆两位数，凑钱：第一招，排好顺序；'), B('握手、选两样：第二招，不回头。', '握手，选两样：第二招，不回头。', { pause: 0.4 })], els: mapEls(M, 0, false) })

  S.push({ tag: '第一招 | 排好顺序',
    beats: [
      B('第一招：排好顺序，一组一组列！', UP),
      B('看十位，从小到大。十位是 1：12、13；', '看十位，从小到大。十位是一：十二，十三；'),
      B('十位是 2：21、23；十位是 3：31、32。', '十位是二：二十一，二十三；十位是三：三十一，三十二。'),
      B('每组 2 个，2 + 2 + 2 = 6，一共 **6** 个！', '每组两个，二加二加二，等于六，一共六个！', HIT),
      B('漏掉的 13、21、32，全找回来了！', '小明漏掉的十三，二十一，三十二，全找回来了！', { pitch: '+5Hz', pause: 0.5 })],
    els: [1, 2, 3].map(function (d, i) { return card(d, 830 + i * 130, 245, 120, [0, 0.2 + i * 0.1]) }).concat(
      row(400, 1, [2, 3], [[1, '十位是'], [1, '十二'], [1, '十三']], { glow: { 13: [4, '十三'] } }), row(520, 2, [1, 3], [[2, 0], [2, '二十一'], [2, '二十三']], { glow: { 21: [4, '二十一'] } }), row(640, 3, [1, 2], [[2, '十位是三'], [2, '三十一'], [2, '三十二']], { glow: { 32: [4, '三十二'] } }),
      [0, 1, 2].map(function (i) { return badge(1270, 400 + i * 120, 2, [3, '每组', i * 0.2]) }), [num(760, 800, '2 + 2 + 2 = 6', INK, [3, '二加'], 72), stamp(1300, 800, '一共 6 个', [3, '一共'], { size: 62 })]) })
  S.push({ tag: '第一招 | 小心零',
    beats: [
      B('小心！卡片换成 0、2、5，0 能放十位吗？', '小心！卡片换成零，二，五，零，能放在十位吗？', { pitch: '+5Hz', pause: 0.5 }),
      B('不能！05，不是两位数。', '不能！零五，不是两位数。'),
      B('十位是 2：20、25；十位是 5：50、52；', '十位是二：二十，二十五；十位是五：五十，五十二；'),
      B('2 + 2 = 4，只有 **4** 个！', '二加二，等于四，只有四个！', HIT)],
    els: [0, 2, 5].map(function (d, i) { return card(d, 830 + i * 130, 250, 130, [0, '零，', i * 0.35]) }).concat([lbl(560, 420, '十位是 0', GREY, [0, '能放'], { size: 54 }), num(860, 420, '05', GREY, [1, '零五'], 78), cross(1020, 420, [1, '不是'], { size: 80 }), lbl(1300, 420, '不是两位数', RED, [1, '不是'], { size: 54 })],
      row(545, 2, [0, 5], [[2, 0], [2, '二十，'], [2, '二十五']]), row(670, 5, [0, 2], [[2, '十位是五'], [2, '五十，#2'], [2, '五十二']]), [num(760, 815, '2 + 2 = 4', INK, [3, 0], 72), stamp(1260, 815, '只有 4 个', [3, '只有'], { size: 62 })]) })
  S.push({ tag: '第一招 | 你来试',
    beats: [
      B('你来试：用 1、4、7 摆两位数，', '你来试：用一，四，七，摆两位数，', ASK),
      B('同一个数字，可以重复用，', '同一个数字，可以重^复用，', ASK),
      B('能摆出几个不同的两位数？', '能摆出几个不同的两位数？', Q5),
      B('可以重复用，11 也算！11、14、17；', '可以重^复用，十一也算！十一，十四，十七；'),
      B('十位是 4、是 7，也各有 3 个；', '十位是四，是七，也各有三个；'),
      B('3 + 3 + 3 = 9，一共 **9** 个！', '三加三加三，等于九，一共九个！', HIT)],
    els: [1, 4, 7].map(function (d, i) { return card(d, 520 + i * 130, 255, 130, [0, 0.2 + i * 0.2]) }).concat([lbl(1190, 215, '数字可以重复用', BLUE, [1, 0], { size: 56 }), lbl(1190, 305, '能摆出几个两位数？', INK, [2, 0], { size: 56 }), slot('q6', 1700, 300, [2, 0]), think([2, '两位数', 0.5], 'q6')],
      row(420, 1, [1, 4, 7], [[3, '十一'], [3, '十一'], [3, '十四'], [3, '十七']], {}), row(540, 4, [1, 4, 7], [[4, 0], [4, 0.2], [4, 0.4], [4, 0.6]]), row(660, 7, [1, 4, 7], [[4, '是七'], [4, '是七', 0.2], [4, '是七', 0.4], [4, '是七', 0.6]]),
      [num(760, 815, '3 + 3 + 3 = 9', INK, [5, 0], 72), stamp(1300, 815, '一共 9 个', [5, '一共'], { size: 62 }), fill('q6', [5, '一共'], '9')]) })
  var CY = [330, 435, 540, 645]
  S.push({ tag: '第一招 | 凑钱',
    beats: [
      B('凑钱也能排顺序！用 2 元和 1 元的硬币，', '凑钱，也能排顺序！用两元和一元的硬币，', UP),
      B('凑出 7 元，有几种不同的凑法？', '凑出七元，有几种不同的凑法？', ASK),
      B('先看大的：2 元，从最多的开始列。', '先看大的：两元，从最多的开始列。'),
      B('3 个 2 元，配 1 个 1 元；', '三个两元，配一个一元；'),
      B('2 个 2 元，配 3 个；1 个 2 元，配 5 个；', '两个两元，配三个；一个两元，配五个；'),
      B('别忘了 0 个 2 元，全用 1 元，7 个！', '别忘了，零个两元，全用一元，七个！', { pitch: '+5Hz' }),
      B('列了 4 行，就是 **4** 种！', '一共列了四行，就是四种！', HIT)],
    els: [lbl(960, 225, '用 2 元和 1 元凑出 7 元，有几种凑法？', INK, [0, 0.2], { size: 58 })].concat(
      payRow(CY[0], 2, 3, 1, [3, 0], [3, '配一']), payRow(CY[1], 2, 2, 3, [4, 0], [4, '配三']), payRow(CY[2], 2, 1, 5, [4, '一个两'], [4, '配五']), payRow(CY[3], 2, 0, 7, [5, '零个'], [5, '全用']),
      ['6 + 1 = 7', '4 + 3 = 7', '2 + 5 = 7', '0 + 7 = 7'].map(function (s, i) { return num(1480, CY[i], s, GREEN, [[3, '配一', 0.4], [4, '配三', 0.4], [4, '配五', 0.5], [5, '七个']][i], 50) }), [0, 1, 2, 3].map(function (i) { return badge(210, CY[i], i + 1, [6, '列了', i * 0.2]) }), [
      { t: 'varrow', x: 1760, y1: 320, y2: 650, color: ORANGE, at: [2, '最多'] }, lbl(1760, 270, '2 元从多到少', ORANGE, [2, '最多'], { size: 40 }), stamp(960, 800, '4 种凑法', [6, '四种'], { size: 66 })]) })
  S.push({ tag: '第一招 | 你来试',
    beats: [
      B('你来试：用 5 元和 1 元的硬币凑出 13 元，', '你来试：用五元和一元的硬币，凑出十三元，', ASK),
      B('有几种不同的凑法？', '有几种不同的凑法？', Q5),
      B('5 元最多用 2 个，配 3 个 1 元；', '五元，最多用两个，配三个一元；'),
      B('1 个 5 元，配 8 个；0 个 5 元，配 13 个；', '一个五元，配八个；零个五元，配十三个；'),
      B('列了 3 行，一共 **3** 种！', '列了三行，一共三种！', HIT)],
    els: [lbl(840, 240, '用 5 元和 1 元凑出 13 元，有几种凑法？', INK, [0, 0.2], { size: 58 }), slot('q8', 1720, 270, [1, 0]), think([1, '凑法', 0.5], 'q8')].concat(
      payRow(400, 5, 2, 3, [2, '最多'], [2, '配三'], { x2: 660, g2: 72 }), payRow(520, 5, 1, 8, [3, 0], [3, '配八'], { x2: 660, g2: 72 }), payRow(640, 5, 0, 13, [3, '零个'], [3, '配十'], { x2: 660, g2: 72 }), ['10 + 3', '5 + 8', '0 + 13'].map(function (s, i) { return num(1720, 400 + i * 120, s, GREEN, [[2, '配三', 0.4], [3, '配八', 0.5], [3, '配十', 0.7]][i], 50) }), [0, 1, 2].map(function (i) { return badge(210, 400 + i * 120, i + 1, [4, i * 0.2]) }), [stamp(960, 805, '3 种凑法', [4, '三种'], { size: 66 }), fill('q8', [4, '三种'], '3')]) })

  S.push(mapScene(M, 1, '第一招会了！握手，也能这样列吗？'))

  var SQ = [[470, 330], [790, 330], [790, 640], [470, 640]]
  function square(at, dt) {
    var a = []
    SQ.forEach(function (p, i) { a.push(kid(i, p[0], p[1], 130, add(at, i * dt)), lbl(p[0] + (i === 0 || i === 3 ? -105 : 105), p[1], mk(i), PCOL[i], add(at, i * dt), { size: 58, font: 'kai' })) })
    return a
  }
  function pr(a, b, x, y, at, o) { return lbl(x, y, mk(a) + ' ' + mk(b), INK, at, Object.assign({ size: 62, font: 'kai' }, o || {})) }
  var PX = [1140, 1360, 1580]
  S.push({ tag: '第二招 | 重复了！',
    beats: [
      B('4 个小朋友，每两人握一次手，一共几次？', '四个小朋友，每两人握一次手，一共握几次？', ASK),
      B('① 和别人握：①②、①③、①④；', '一号和别人握：一二，一三，一四；'),
      B('② 和别人握：②①、②③、②④……', '二号和别人握：二一，二三，二四……'),
      B('等等！②① 就是 ①②，同一次！重复了！', '等等！二一，就是一二，是同一次！重^复了！', { pitch: '+8Hz', pause: 0.6 })],
    els: square([0, 0.2], 0.12).concat([pr(0, 1, PX[0], 330, [1, '一二'], { glow: [3, '就是'] }), pr(0, 2, PX[1], 330, [1, '一三']), pr(0, 3, PX[2], 330, [1, '一四']), pr(1, 0, PX[0], 480, [2, '二一'], { glow: [3, '二一'] }), pr(1, 2, PX[1], 480, [2, '二三']), pr(1, 3, PX[2], 480, [2, '二四']), ringAt(PX[0], 330, 88, [3, '就是']), ringAt(PX[0], 480, 88, [3, '二一']), stamp(1360, 660, '重复了！', [3, '重复'], { size: 66 })]) })
  var LN = [[0, 1, [1, '一二']], [0, 2, [1, '一三']], [0, 3, [1, '一四']], [1, 2, [2, '二三']], [1, 3, [2, '二四']], [2, 3, [3, '三四']]]
  S.push({ tag: '第二招 | 不回头',
    beats: [
      B('第二招：不回头！每个人只和后面的握。', '第二招：不回头！每个人，只和后面的握。', UP),
      B('① 和后面的握：①②、①③、①④，3 次；', '一号和后面的握：一二，一三，一四，三次；'),
      B('② 不回头，只握 ②③、②④，2 次；', '二号不回头，只握二三，二四，两次；'),
      B('③ 只握 ③④，1 次；④ 后面没人了。', '三号只握三四，一次；四号后面，没人了。'),
      B('3 + 2 + 1 = 6，一共 **6** 次！', '三加二加一，等于六，一共六次！', HIT),
      B('数数连线，正好 6 条！', '数^一数^连线，正好六条！', { pause: 0.5 })],
    els: LN.map(function (l, k) { return line(SQ[l[0]][0], SQ[l[0]][1], SQ[l[1]][0], SQ[l[1]][1], l[2], { color: PCOL[l[0]], sw: 8 }) }).map(function (e, k) { e.glow = [5, '连线', k * 0.16]; return e }).concat(square([0, 0.1], 0.06), LN.map(function (l) { return pr(l[0], l[1], PX[l[1] - 1], 310 + l[0] * 130, l[2]) }), [badge(1750, 310, 3, [1, '三次']), badge(1750, 440, 2, [2, '两次']), badge(1750, 570, 1, [3, '一次']), num(1080, 780, '3 + 2 + 1 = 6', INK, [4, 0], 72), stamp(1600, 780, '一共 6 次', [4, '一共'], { size: 60 })]) })
  var FR = ['apple', 'pear', 'peach', 'orange', 'melon'], FX = xs(5, 300, 1420), FT = [[3, '苹果'], [4, '梨配'], [4, '桃子'], [5, 0]]
  S.push({ tag: '第二招 | 你来试',
    beats: [
      B('你来试：苹果、梨、桃子、橘子、西瓜，', '你来试：苹果，梨，桃子，橘子，西瓜，', ASK),
      B('5 种水果，要选 2 种，有几种选法？', '五种水果，要选两种，有几种选法？', Q5),
      B('苹果配梨，梨配苹果，是同一种，不回头！', '苹果配梨，梨配苹果，是同一种，不回头！'),
      B('苹果和后面的配，4 种；', '苹果和后面的配，四种；'),
      B('梨配后面的，3 种；桃子，2 种；', '梨配后面的，三种；桃子，两种；'),
      B('橘子只配西瓜，1 种；', '橘子只配西瓜，一种；'),
      B('4 + 3 + 2 + 1 = 10，一共 **10** 种！', '四加三加二加一，等于十，一共十种！', HIT)],
    els: FX.map(function (x, i) { return item(FR[i], x, 270, 120, [0, ['苹果', '梨，', '桃子', '橘子', '西瓜'][i]]) }).concat(FX.map(function (x, i) { return lbl(x + 84, 220, mk(i), INK, [0, ['苹果', '梨，', '桃子', '橘子', '西瓜'][i]], { size: 44, font: 'kai' }) }), [slot('q11', 1720, 280, [1, 0]), lbl(860, 385, '选 2 种，有几种选法？', INK, [1, 0], { size: 54 }), think([1, '选法', 0.5], 'q11')],
      [0, 1, 2, 3].reduce(function (a, i) {
        var y = 475 + i * 78, n = 0
        for (var j = i + 1; j < 5; j++) { a.push(item(FR[i], 330 + n * 230, y, 62, add(FT[i], n * 0.15)), item(FR[j], 402 + n * 230, y, 62, add(FT[i], n * 0.15))); n++ }
        a.push(num(1330, y, String(n), GREEN, add(FT[i], 0.5), 58), lbl(1390, y, '种', GREEN, add(FT[i], 0.5), { size: 44 }))
        return a
      }, []), [num(760, 830, '4 + 3 + 2 + 1 = 10', INK, [6, 0], 66), stamp(1560, 800, '一共 10 种', [6, '一共'], { size: 58 }), fill('q11', [6, '一共'], '10')]) })

  S.push(mapScene(M, 2, '两招都学会了！来个挑战！'))

  S.push({ tag: '挑战 | 这次用哪一招？',
    beats: [
      B('四张卡片：1、2、3、4。', '四张卡片：一，二，三，四。', ASK),
      B('摆两位数，每张只用一次，能摆几个？', '摆两位数，每张只用一次，能摆几个？', ASK),
      B('选 2 张送给朋友，有几种选法？', '选两张，送给朋友，有几种选法？', Q5),
      B('摆数时，12 和 21 不一样，用第一招：', '摆两位数，十二和二十一，不一样，用第一招：'),
      B('每组 3 个，3 + 3 + 3 + 3 = 12，**12** 个！', '每组三个，三加三加三加三，等于十二，十二个！', { pause: 0.7 }),
      B('送人时，1 和 2、2 和 1 是一样的，', '送给朋友，一和二，二和一，是一样的，'),
      B('第二招，不回头：3 + 2 + 1 = 6，**6** 种！', '用第二招，不回头：三加二加一，等于六，六种！', HIT)],
    els: [1, 2, 3, 4].map(function (d, i) { return card(d, 765 + i * 130, 240, 120, [0, ['一，', '二，', '三，', '四。#2'][i]]) }).concat([
      line(960, 340, 960, 690, [1, 0], { color: '#cfc4b3', sw: 5 }), lbl(490, 370, '摆两位数，每张只用一次', INK, [1, 0], { size: 54 }), lbl(1430, 370, '选 2 张送人，几种选法？', INK, [2, 0], { size: 54 }), slot('q13a', 490, 500, [1, '几个']), slot('q13b', 1430, 500, [2, '选法']), think([2, '选法', 0.5], 'q13b'),
      num(370, 620, '12', INK, [3, '十二'], 64), num(610, 620, '21', INK, [3, '二十一'], 64), num(490, 620, '≠', RED, [3, '不一'], 64), num(470, 730, '3 + 3 + 3 + 3 = 12', INK, [4, '三加'], 56), stamp(470, 835, '12 个', [4, '十二个'], { size: 54 }), fill('q13a', [4, '十二个'], '12'),
      lbl(1270, 620, '1 和 2', INK, [5, '一和'], { size: 60 }), lbl(1590, 620, '2 和 1', INK, [5, '二和'], { size: 60 }), num(1430, 620, '=', GREEN, [5, '一样'], 64), num(1430, 730, '3 + 2 + 1 = 6', INK, [6, '三加'], 56), stamp(1430, 835, '6 种', [6, '六种'], { size: 54 }), fill('q13b', [6, '六种'], '6')]) })

  S.push(chantScene([['定好顺序列一列，不重不漏数一数；', '口诀：定好顺序，列一列，不重^不漏，数^一数^；'], ['两个两个来配对，只找后面不回头。', '两个两个，来配对，只找后面，不回头。']]))

  S.push({ tag: '今天学会了',
    beats: [B('两招都学会了！', UP), B('想一想：用 5 元、2 元和 1 元的硬币，', '想一想：用五元，两元，和一元的硬币，', ASK), B('凑出 10 元，有几种不同的凑法？', '凑出十元，有几种不同的凑法？', { rate: '-6%', pause: 1.2 }), B('快去练习纸上试试吧！')],
    els: mapEls(M, 0, true).map(function (e) { e.out = [1, 0]; return e }).concat(M.x.map(function (x) { return check(x + 200, 700, 0, { sfx: false, out: [1, 0] }) }), [5, 2, 1].map(function (v, i) { return { t: 'coin', v: v, x: 660 + i * 300, y: 400, size: [200, 180, 160][i], at: [1, ['五元', '两元', '一元'][i]] } }), [lbl(960, 620, '凑出 10 元，有几种凑法？', RED, [2, 0], { size: 72 }), lbl(960, 760, '每种硬币都有很多个，可以不用', GREY, [2, '不同'], { size: 48 })]) })

  S.cover = { tag: null, els: [
    { t: 'txt', x: 960, y: 130, s: '奥数 · 计数与枚举 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
    { t: 'tape', x: 960, y: 280, s: '枚举法初步', size: 150, at: 0 },
    { t: 'txt', x: 960, y: 435, s: '排好顺序 · 不回头', size: 60, color: RED, font: 'kl', at: 0 },
    card('1', 330, 680, 220, 0, { rot: -6 }), card('2', 530, 680, 220, 0, { rot: 3 }), card('3', 730, 680, 220, 0, { rot: -2 }),
    { t: 'coin', v: 5, x: 960, y: 640, size: 150, at: 0 }, { t: 'coin', v: 2, x: 1080, y: 740, size: 130, at: 0 },
    line(1300, 600, 1600, 600, 0, { color: BLUE, sw: 8 }), line(1300, 600, 1450, 760, 0, { color: BLUE, sw: 8 }), line(1600, 600, 1450, 760, 0, { color: RED, sw: 8 }), kid(0, 1300, 600, 130, 0), kid(1, 1600, 600, 130, 0), kid(2, 1450, 760, 130, 0),
    lbl(960, 910, '1、2、3 摆两位数，能摆几个？', BLUE, 0, { size: 62 })] }
  S.cover.els.forEach(function (e) { e.at = 0 })
  S.forEach(function (s) { if (s.tag) s.tag = s.tag.replace(/^课 /, NAME + ' ') })
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
