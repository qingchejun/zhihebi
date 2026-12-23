/* 一上 间隔问题 · 讲解视频分镜（重做，2026-12-23，method 两招，配新版讲解页）
 * 第一招 画小图，差个一（两头是谁，谁就多 1 个：锯木头、排一排、两头换了）；第二招 楼层相减（从 3 楼出发，减 1 不灵了）。
 * helper 抄自 lessons/zhishu；新画了灯笼、气球（DR），house() 的 stairs(i) 返回 false 就不画那一段。 */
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
  var NAME = '间隔问题'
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

  function kids(X, y, s, at, dt, o) { return X.map(function (x, i) { return item('kid' + (i % 6), x, y, s, add(at, i * (dt === undefined ? 0.1 : dt)), typeof o === 'function' ? o(i) : o) }) }
  function mids(X) { return X.slice(1).map(function (x, i) { return (x + X[i]) / 2 }) }
  function ringAt(x, y, r, at, o) { o = o || {}; return { t: 'ring', x: x, y: y, r: r, color: o.color || RED, at: at, out: o.out, overlapOk: true } }

  S.push({ tag: null,
    beats: [B('小朋友，你好！', UP), B('今天，我们来学间隔问题！', { pause: 0.4 })],
    els: title('生活中的数学', '间隔问题', 130).concat(logCut({ x0: 240, y: 660, w: 560, n: 4, at: [1, 0], cutAt: function (j) { return [1, '间隔', j * 0.2] } }), kids([1040, 1260, 1480, 1700], 640, 150, [1, 0.2]), [1150, 1370, 1590].map(function (x, i) { return item('flower', x, 670, 90, [1, '间隔', 0.2 + i * 0.2]) })) })

  S.push({ tag: '先想一想',
    beats: [B('小明锯木头，要锯成 3 段。', '小明锯木头，要把木头锯成三段。'), B('小明说：3 段，就要锯 3 次！', '小明说：三段，就要锯三次！'), B('真的吗？锯 1 次，2 段；锯 2 次，3 段了！', '真的吗？锯一次，两段；锯两次，就是三段了！'), B('只锯了 2 次！这是为什么？', '只锯了两次！这是为什么呢？', { pitch: '+8Hz', pause: 0.5 })],
    els: [item('kid0', 230, 440, 170, [0, 0.2]), lbl(230, 560, '小明', BLUE, [0, 0.3], { size: 46 }), lbl(1050, 260, '锯成 3 段', INK, [0, '三段'], { size: 60 }), lbl(1050, 680, '3 段，锯 3 次！', BLUE, [1, '三段'], { size: 62 }), cross(1310, 680, [3, 0], { size: 80 }), stamp(1050, 820, '只锯 2 次', [3, '两次'], { size: 62 })].concat(
      logCut({ x0: 480, y: 460, w: 1140, h: 100, n: 3, at: [0, '木头'], cutAt: function (j) { return j === 1 ? [2, '锯一'] : [2, '锯两'] }, nums: true, split: [2, '就是'] })) })

  var M = { x: [560, 1360], w: 560, top: '先看是哪一种', sit: ['锯木头、排一排', '爬楼梯'], mov: ['① 画小图，差个一', '② 楼层相减'] }
  S.push({ tag: '今天学什么', beats: [B('锯木头、排一排：第一招，画小图，差个一；', '锯木头，排一排：第一招，画小图，差^个一；'), B('爬楼梯：第二招，楼层相减。', { pause: 0.4 })], els: mapEls(M, 0, false) })

  var CN = ['一，#2', '二，', '三，', '四。']
  S.push({ tag: '第一招 | 画小图，差个一',
    beats: [
      B('第一招：画小图，差个一！', '第一招：画小图，差^个一！', UP),
      B('一根木头锯成 5 段，要锯几次？', '一根木头，锯成五段，要锯几次？', ASK),
      B('画出 5 段，数数锯口：1、2、3、4。', '画出五段，数^一数^锯口：一，二，三，四。'),
      B('看两头：两头都是「段」，锯口在中间。', '看两头：两头都是段，锯口在中间。'),
      B('两头是谁，谁就多 1 个！', '两头是谁，谁就多一个！', UP),
      B('求中间的锯口：5 − 1 = 4，锯 **4** 次！', '求中间的锯口：五减一，等于四，锯四次！', HIT)],
    els: [lbl(960, 235, '锯成 5 段，要锯几次？', INK, [1, 0], { size: 60 })].concat(
      logCut({ x0: 360, y: 450, w: 1200, h: 100, n: 5, at: [0, 0.2], cutAt: function (j) { return [2, CN[j - 1]] }, nums: true, cutGlow: function () { return [3, '锯口'] } }),
      [0, 1, 2, 3, 4].map(function (i) { return lbl(480 + i * 240, 560, '段', BLUE, [2, '五段', i * 0.08], { size: 50 }) }), [ringAt(480, 560, 46, [3, '两头']), ringAt(1440, 560, 46, [3, '两头', 0.2]),
      lbl(960, 690, '两头是谁，谁就多 1 个', RED, [4, 0], { size: 68 }), num(760, 815, '5 − 1 = 4', INK, [5, '五减'], 76), stamp(1250, 815, '锯 4 次', [5, '锯四'], { size: 64 })]) })
  S.push({ tag: '第一招 | 反过来问',
    beats: [
      B('反过来：锯了 6 次，锯成了几段？', '反过来：锯了六次，锯成了几段？', ASK),
      B('段在两头，要多 1 个：', '段在两头，要多一个：'),
      B('6 + 1 = 7，锯成了 **7** 段！', '六加一，等于七，锯成了七段！', HIT),
      B('记住：求中间的，减 1；求两头的，加 1！', '记住：求中间的，减一；求两头的，加一！', { pitch: '+5Hz', pause: 0.6 })],
    els: [lbl(960, 235, '锯了 6 次，锯成了几段？', INK, [0, 0.2], { size: 60 })].concat(
      logCut({ x0: 360, y: 440, w: 1200, h: 100, n: 7, at: [0, 0.3], cutAt: function (j) { return [0, '六次', j * 0.14] }, nums: true, split: [2, '七段'] }), [
      num(700, 660, '6 + 1 = 7', INK, [2, '六加'], 76), stamp(1220, 660, '7 段', [2, '七段'], { size: 64 }), node(620, 820, 560, '求中间的，减 1', BLUE, [3, '求中']), node(1300, 820, 560, '求两头的，加 1', RED, [3, '求两'])]) })
  S.push({ tag: '第一招 | 你来试',
    beats: [
      B('你来试：一根木头要锯成 12 段，', '你来试：一根木头，要锯成十二段，', ASK),
      B('需要锯几次？', '需要锯几次？', Q5),
      B('锯口在中间，要减 1；', '锯口在中间，要减一；'),
      B('12 − 1 = 11，锯 **11** 次！', '十二减一，等于十一，锯十一次！', HIT)],
    els: [lbl(840, 240, '锯成 12 段，需要锯几次？', INK, [0, 0.2], { size: 60 }), slot('q5', 1700, 270, [1, 0]), think([1, '几次', 0.5], 'q5')].concat(
      logCut({ x0: 240, y: 460, w: 1440, h: 100, n: 12, at: [0, '木头'], cutAt: function (j) { return [2, j * 0.09] }, nums: true }), [
      lbl(560, 660, '锯口在中间：减 1', BLUE, [2, '要减'], { size: 58 }), num(680, 800, '12 − 1 = 11', INK, [3, 0], 78), stamp(1300, 800, '锯 11 次', [3, '锯十'], { size: 64 }), fill('q5', [3, '锯十'], '11')]) })

  var K7 = xs(7, 300, 1620), F7 = mids(K7)
  S.push({ tag: '第一招 | 排一排',
    beats: [
      B('排一排也一样！7 个小朋友站一排，', '排一排，也一样！七个小朋友，站成一排，', UP),
      B('每两人之间放 1 盆花，要放几盆花？', '每两人之间，放一盆花，要放几盆花？', ASK),
      B('看两头：两头都是人，人就多 1 个；', '看两头：两头都是人，人就多一个；'),
      B('花在中间：7 − 1 = 6，放 **6** 盆！', '花在中间：七减一，等于六，放六盆！', HIT)],
    els: kids(K7, 420, 160, [0, 0.2], 0.2, function (i) { return { glow: i === 0 || i === 6 ? [2, '两头'] : undefined } }).concat([item('flower', F7[0], 450, 96, [1, '一盆'])], F7.slice(1).map(function (x, i) { return item('flower', x, 450, 96, [3, 0.1 + i * 0.15]) }), F7.map(function (x, i) { return num(x, 555, String(i + 1), RED, [3, 0.2 + i * 0.15], 48) }), [
      lbl(960, 240, '7 个人，每两人之间 1 盆花', INK, [1, 0], { size: 58 }), ringAt(K7[0], 422, 84, [2, '两头']), ringAt(K7[6], 422, 84, [2, '两头', 0.2]), lbl(960, 680, '两头是人，人多 1 个', RED, [2, '人就'], { size: 62 }), num(740, 810, '7 − 1 = 6', INK, [3, '七减'], 76), stamp(1260, 810, '6 盆花', [3, '六盆'], { size: 64 })]) })
  var K7b = xs(7, 370, 1550), G8 = [245].concat(mids(K7b), [1675])
  S.push({ tag: '第一招 | 两头换了',
    beats: [
      B('小心！要是两头，也各放 1 盆花呢？', '小心！要是两头，也各放一盆花呢？', UP),
      B('现在两头是谁？是花！', '现在，两头是谁？是花！', { pitch: '+8Hz' }),
      B('花就多 1 个：7 + 1 = 8，要 **8** 盆！', '花就多一个：七加一，等于八，要八盆！', HIT),
      B('所以，先看两头，再决定加还是减。', '所以，先看两头，再决定，加还是减。', { pause: 0.5 })],
    els: kids(K7b, 420, 150, [0, 0.1], 0).concat(G8.map(function (x, i) { return item('flower', x, 450, 92, i === 0 || i === 7 ? [0, '一盆', i ? 0.2 : 0] : [0, 0.1], { glow: i === 0 || i === 7 ? [1, '是花'] : undefined }) }), G8.map(function (x, i) { return num(x, 550, String(i + 1), RED, [2, 0.1 + i * 0.12], 46) }), [
      lbl(960, 250, '两头也各放 1 盆花，要几盆？', INK, [0, '也各'], { size: 58 }), ringAt(G8[0], 447, 60, [1, '两头']), ringAt(G8[7], 447, 60, [1, '两头', 0.2]), num(740, 670, '7 + 1 = 8', INK, [2, '七加'], 76), stamp(1260, 670, '8 盆花', [2, '八盆'], { size: 64 }), lbl(960, 820, '先看两头，再决定加还是减', RED, [3, '先看'], { size: 62 })]) })
  var L10 = xs(10, 170, 1480), A9 = mids(L10)
  S.push({ tag: '第一招 | 你来试',
    beats: [
      B('你来试：灯笼挂成一排，两头都是灯笼，', '你来试：灯笼挂成一排，两头都是灯笼，', ASK),
      B('每两个之间挂 1 个气球，用了 9 个气球，', '每两个之间，挂一个气球，用了九个气球，', ASK),
      B('一共有几个灯笼？', '一共有几个灯笼？', Q5),
      B('两头是灯笼，灯笼多 1 个：', '两头是灯笼，灯笼就多一个：'),
      B('9 + 1 = 10，有 **10** 个灯笼！', '九加一，等于十，有十个灯笼！', HIT)],
    els: [line(100, 300, 1550, 300, [0, 0.2], { color: '#b98a45', sw: 6 }), draw('lantern', L10[0], 370, 130, [0, '灯笼']), draw('lantern', L10[9], 370, 130, [0, '两头'])].concat(A9.map(function (x, i) { return draw('balloon', x, 360, 78, [1, '九个', i * 0.08]) }), L10.slice(1, 9).map(function (x, i) { return draw('lantern', x, 370, 130, [3, i * 0.12]) }), L10.map(function (x, i) { return num(x, 475, String(i + 1), RED, [4, i * 0.1], 44) }), [
      lbl(840, 570, '两头都是灯笼，每两个之间 1 个气球', INK, [1, 0], { size: 54 }), lbl(840, 655, '用了 9 个气球，有几个灯笼？', INK, [1, '用了'], { size: 54 }), slot('q8', 1720, 370, [2, 0]), think([2, '灯笼', 0.5], 'q8'), num(620, 780, '9 + 1 = 10', INK, [4, 0], 78), stamp(1320, 780, '10 个灯笼', [4, '有十'], { size: 62 }), fill('q8', [4, '有十'], '10')]) })

  S.push(mapScene(M, 1, '第一招会了！爬楼梯，也减 1 吗？', '第一招会了！爬楼梯，也减一吗？'))

  S.push({ tag: '第二招 | 减 1 不灵了',
    beats: [
      B('从 1 楼走到 4 楼：1、2、3，走 3 层。', '从一楼，走到四楼：一，二，三，走三层。'),
      B('4 − 1 = 3，减 1，对了！', '四减一，等于三，减一，对了！', { pause: 0.3 }),
      B('那从 3 楼走到 8 楼呢？也减 1，走 7 层？', '那，从三楼走到八楼呢？也减一，走七层？', ASK),
      B('数一数：1、2、3、4、5，只走了 5 层！', '数^一数^：一，二，三，四，五，只走了五层！', { pause: 0.3 }),
      B('减 1，不灵了！', '减一，不灵了！', { pitch: '+8Hz', pause: 0.6 })],
    els: house(4, 130, 860, 480, 130, [0, 0.2], { stairs: function (i) { return [0, ['一，#2', '二，', '三，'][i - 1]] }, lab: function (i) { return String(i) }, labAt: function (i) { return [0, ['一，#2', '二，', '三，'][i - 1]] }, lsize: 50 }).concat(
      house(8, 960, 880, 480, 84, [2, 0], { k: 6, stairs: function (i) { return i >= 3 && [3, ['一，#2', '二，', '三，', '四，', '五，'][i - 3]] }, lab: function (i) { return String(i - 2) }, labAt: function (i) { return [3, ['一，#2', '二，', '三，', '四，', '五，'][i - 3]] }, lsize: 50 }), [
      lbl(370, 270, '4 − 1 = 3 层', BLUE, [1, 0], { size: 58 }), check(610, 270, [1, '对了']), lbl(1690, 300, '8 − 1 = 7 层', BLUE, [2, '也减'], { size: 48 }), cross(1862, 300, [3, '只走'], { size: 64 }), lbl(1720, 480, '只走 5 层', RED, [3, '只走'], { size: 58 }), stamp(1720, 660, '不灵了！', [4, 0], { size: 58 })]) })
  S.push({ tag: '第二招 | 楼层相减',
    beats: [
      B('第二招：楼层相减！', UP),
      B('从 3 楼出发，下面的楼都不用走；', '从三楼出发，下面的楼，都不用走；'),
      B('8 − 3 = 5，走 **5** 层！', '八减三，等于五，走五层！', HIT),
      B('从几楼走到几楼，就把两个楼层减一减！', '从几楼走到几楼，就把两个楼层，减一减！', UP),
      B('从 1 楼出发，正好减 1；3 楼出发，减 3。', '从一楼出发，正好减一；从三楼出发，就减三。', { pause: 0.5 })],
    els: house(8, 200, 880, 500, 84, [0, 0.2], { k: 6, stairs: function (i) { return i >= 3 && [2, '走五', (i - 3) * 0.14] }, lab: function (i) { return String(i - 2) }, labAt: function (i) { return [2, '走五', (i - 3) * 0.14] }, lsize: 50 }).concat([
      svg(450, 796, 484, 160, '<rect width="484" height="160" fill="#8a7f72" opacity="0.35"/>', [1, '下面'], { anim: 'fade' }), item('kid0', 480, 672, 84, [1, 0]), lbl(1290, 270, '从 3 楼走到 8 楼', INK, [0, 0.4], { size: 62 }), num(1290, 410, '8 − 3 = 5', INK, [2, 0], 84), stamp(1290, 540, '走 5 层', [2, '走五'], { size: 64 }), lbl(1290, 680, '走几层 = 两个楼层相减', RED, [3, '两个'], { size: 62 }), lbl(1290, 790, '1 楼出发减 1，3 楼出发减 3', BLUE, [4, 0], { size: 54 })]) })
  S.push({ tag: '第二招 | 你来试',
    beats: [
      B('你来试：花花从 4 楼走到 11 楼，', '你来试：花花从四楼，走到十一楼，', ASK),
      B('一共要走几层楼梯？', '一共要走几层楼梯？', Q5),
      B('从 4 楼出发，不是减 1，是减 4！', '从四楼出发，不是减一，是减四！'),
      B('11 − 4 = 7，走 **7** 层！', '十一减四，等于七，走七层！', HIT)],
    els: house(11, 160, 880, 480, 62, [0, 0.2], { k: 5, stairs: function (i) { return i >= 4 && [3, '走七', (i - 4) * 0.13] }, lab: function (i) { return String(i - 3) }, labAt: function (i) { return [3, '走七', (i - 4) * 0.13] } }).concat([
      item('kid1', 340, 663, 58, [0, '花花']), lbl(1180, 300, '从 4 楼走到 11 楼，走几层？', INK, [0, '走到'], { size: 58 }), slot('q13', 1720, 300, [1, 0]), think([1, '楼梯', 0.5], 'q13'),
      lbl(1230, 470, '11 − 1', GREY, [2, '不是'], { size: 60 }), cross(1370, 470, [2, '减一'], { size: 70 }), num(1230, 620, '11 − 4 = 7', INK, [3, 0], 84), stamp(1230, 790, '走 7 层', [3, '走七'], { size: 64 }), fill('q13', [3, '走七'], '7')]) })

  S.push(mapScene(M, 2, '两招都学会了！来个挑战！'))

  var P9 = xs(9, 200, 1500)
  S.push({ tag: '挑战 | 这次用哪一招？',
    beats: [
      B('小朋友站成一排，两头都是男生，', '小朋友站成一排，两头都是男生，', ASK),
      B('每两个男生之间，站 1 个女生。', '每两个男生之间，站一个女生。', ASK),
      B('男生有 5 个，一共有几个小朋友？', '男生有五个，一共有几个小朋友？', Q5),
      B('第一招，看两头！两头是男生，', '第一招，看两头！两头是男生，', UP),
      B('女生在中间：5 − 1 = 4 个；', '女生在中间：五减一，四个；'),
      B('问的是一共：5 + 4 = 9，**9** 个小朋友！', '问的是一共：五加四，等于九，九个小朋友！', HIT)],
    els: P9.map(function (x, i) { return i % 2 ? item(['kid1', 'kid3', 'kid5', 'kid1'][(i - 1) / 2], x, 400, 140, i === 1 ? [1, '一个'] : [4, i * 0.1], { glow: i === 1 ? [4, 0] : undefined }) : item(['kid0', 'kid2', 'kid4', 'kid0', 'kid2'][i / 2], x, 400, 140, i === 0 || i === 8 ? [0, '两头', i * 0.03] : i === 2 ? [1, '两个'] : [2, '五个', i * 0.05], { glow: i === 0 || i === 8 ? [3, '两头'] : undefined }) }).concat(
      P9.map(function (x, i) { return num(x, 505, String(i + 1), i % 2 ? RED : BLUE, [5, '一共', i * 0.12], 46) }), [
      lbl(850, 240, '两头是男生，每两个男生之间 1 个女生', INK, [1, 0], { size: 56 }), lbl(850, 600, '男生 5 个，一共几个小朋友？', INK, [2, 0], { size: 58 }), slot('q15', 1720, 400, [2, '一共']), think([2, '小朋友', 0.5], 'q15'),
      num(470, 730, '5 − 1 = 4', RED, [4, '五减'], 66), lbl(690, 730, '女生', RED, [4, '五减'], { size: 54 }), num(470, 830, '5 + 4 = 9', INK, [5, '五加'], 72), stamp(1300, 780, '一共 9 个', [5, '九个'], { size: 64 }), fill('q15', [5, '九个'], '9')]) })

  S.push(chantScene([['两头是谁谁多一，画个小图就清晰；', '口诀：两头是谁，谁多一，画个小图，就清晰；'], ['从几楼走到几楼，两个楼层减一减。', '从几楼，走到几楼，两个楼层，减一减。']]))

  S.push({ tag: '今天学会了',
    beats: [B('两招都学会了！', UP), B('想一想：一根木头，先锯成 4 段，', '想一想：一根木头，先锯成四段，', ASK), B('再把每一段，都锯成 2 段，', '再把每一段，都锯成两段，', ASK), B('前后一共锯了几次？', '前后，一共锯了几次？', { rate: '-6%', pause: 1.2 }), B('快去练习纸上试试吧！')],
    els: mapEls(M, 0, true).map(function (e) { e.out = [1, 0]; return e }).concat(M.x.map(function (x) { return check(x + 200, 700, 0, { sfx: false, out: [1, 0] }) }),
      logCut({ x0: 360, y: 380, w: 1200, n: 4, at: [1, '木头'], cutAt: function (j) { return [1, '锯成', j * 0.2] } }), [lbl(960, 260, '先锯成 4 段', INK, [1, '先锯'], { size: 58 }), lbl(960, 520, '每一段再锯成 2 段', INK, [2, 0], { size: 58 })],
      logCut({ x0: 360, y: 640, w: 1200, n: 4, at: [2, 0], split: [2, 0.3], cutAt: function () { return [2, 0] } }).filter(function (e) { return e.t !== 'txt' }), [0, 1, 2, 3].map(function (k) { return { t: 'cut', x: 510 + k * 300 + (k - 1.5) * 24, y: 640, h: 140, at: [2, '锯成', k * 0.2] } }), [lbl(960, 800, '一共锯了几次？', RED, [3, '一共'], { size: 68 })]) })

  S.cover = { tag: null, els: [
    { t: 'txt', x: 960, y: 130, s: '奥数 · 生活中的数学 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
    { t: 'tape', x: 960, y: 280, s: '间隔问题', size: 150, at: 0 },
    { t: 'txt', x: 960, y: 435, s: '画小图，差个一 · 楼层相减', size: 58, color: RED, font: 'kl', at: 0 }]
    .concat(logCut({ x0: 360, y: 580, w: 1200, h: 100, n: 5, at: 0, cutAt: function () { return 0 }, nums: false }), kids(xs(6, 380, 1540), 760, 140, 0, 0), mids(xs(6, 380, 1540)).map(function (x) { return item('flower', x, 785, 84, 0) }), [lbl(960, 910, '锯成 5 段，要锯几次？', BLUE, 0, { size: 62 })]) }
  S.cover.els.forEach(function (e) { e.at = 0 })
  S.forEach(function (s) { if (s.tag) s.tag = s.tag.replace(/^课 /, NAME + ' ') })
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
