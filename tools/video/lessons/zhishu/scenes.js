/* 一下 28 间隔问题：敲钟和植树 · 讲解视频分镜 v1（2026-12-23，method 三招；拆题笔记 docs/xes-2ji/28-间隔问题敲钟和植树.md）
 * 第一招 时间花在刀上；第二招 时间花在间隔上（敲钟、爬楼）；第三招 植树，间隔比棵数少 1。没学乘除，一律写成几个几相加。
 * 画法：logCut() 木头和锯口；hops() 一排东西加间隔弧线；house() 楼房和楼梯。 */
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
  var NAME = '敲钟和植树'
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
      var y1 = yb - (i - 1) * fh - 3, r = i % 2 === 1
      e.push({ t: 'steps', x1: r ? a : b, y1: y1, x2: r ? b : a, y2: y1 - fh + 3, k: o.k || 8, color: BLUE, sw: 5, at: o.stairs(i) })
      if (o.lab) e.push(num(x0 + w + 60, yb - (i - 0.5) * fh, o.lab(i), ORANGE, o.labAt(i), 42))
    }
    return e
  }

  S.push({ tag: null,
    beats: [B('小朋友，你好！', UP), B('今天学间隔问题：敲钟和植树！', '今天我们来学间隔问题：敲钟和植树！', { pause: 0.4 })],
    els: title('生活中的数学', '间隔问题：敲钟和植树').concat(things('bell', xs(3, 420, 820), 640, 150, [1, '敲钟'], 0.2), things('tree', xs(4, 1060, 1600), 640, 170, [1, '植树'], 0.12)) })

  S.push({ tag: '先想一想',
    beats: [B('时钟敲 2 下，要 2 秒。', '时钟敲两下，要两秒。', ASK), B('照这样，敲 7 下要几秒？', '照这样，敲七下，要几秒？', { rate: '-6%', pause: 0.6 }), B('小明说：2 下 2 秒，7 下就是 7 秒！', '小明说：两下两秒，七下就是七秒！'), B('真的吗？先想想，时间花在哪里！', { pitch: '+5Hz', pause: 0.4 })],
    els: [{ t: 'clock', x: 300, y: 330, size: 250, time: [2, 0], at: [0, 0.2] }, lbl(1050, 330, '敲 2 下，要 2 秒', INK, [0, '要两秒'], { size: 62 })].concat(things('bell', [620, 720], 330, 100, [0, '两下'], 0.5), things('bell', xs(7, 260, 1040), 570, 120, [1, '七下'], 0.12), [
      lbl(1390, 570, '要几秒？', RED, [1, '几秒'], { size: 66 }), item('kid0', 560, 770, 150, [2, 0]), lbl(850, 770, '7 秒！', BLUE, [2, '七秒'], { size: 66 }), stamp(1290, 780, '时间花在哪里？', [3, '时间'], { size: 60 })]) })

  var M = { x: [370, 960, 1550], w: 540, top: '先看花在哪里', sit: ['锯木头、截水管', '敲钟、爬楼', '植树、插旗'], mov: ['① 时间花在刀上', '② 时间花在间隔上', '③ 间隔 = 棵数 − 1'] }
  S.push({ tag: '今天学什么', beats: [B('锯木头：第一招，时间花在刀上；'), B('敲钟、爬楼：第二招，时间花在间隔上；', '敲钟，爬楼：第二招，时间花在间隔上；'), B('植树、插旗：第三招，间隔 = 棵数 − 1。', '植树，插旗：第三招，间隔，等于棵数减一。', { pause: 0.4 })], els: mapEls(M, 0, false) })

  var CN = ['一，', '二，', '三，', '四，']
  S.push({ tag: '第一招 | 时间花在刀上',
    beats: [
      B('第一招：时间花在刀上！', UP),
      B('一根木头锯成 5 段，要 8 分钟，', '一根木头，锯成五段，要八分钟，', ASK),
      B('照这样，锯成 7 段要几分钟？', '照这样，锯成七段，要几分钟？', ASK),
      B('锯几次？1、2、3、4，锯 4 次，就有 5 段！', '锯了几次？一，二，三，四，锯四次，就有五段！'),
      B('锯的次数，就是段数 − 1。', '锯的次数，就是段数减一。', { pause: 0.3 }),
      B('4 次用 8 分钟：2 + 2 + 2 + 2 = 8，', '四次用八分钟：二加二加二加二，等于八，'),
      B('锯一次，要 **2** 分钟！', '锯一次，要两分钟！', HIT)],
    els: [lbl(960, 245, '锯成 5 段要 8 分钟，锯成 7 段要几分钟？', INK, [1, 0], { size: 56 })].concat(
      logCut({ x0: 360, y: 440, w: 1200, n: 5, at: [0, 0.2], cutAt: function (j) { return [3, CN[j - 1]] }, nums: true, split: [3, '就有'] }), [
      lbl(960, 610, '次数 = 段数 − 1', RED, [4, '次数'], { size: 64 }), num(760, 720, '2 + 2 + 2 + 2 = 8', INK, [5, '二加'], 66), lbl(1090, 722, '分钟', INK, [5, '等于'], { size: 52 }), stamp(960, 840, '锯一次 2 分钟', [6, 0], { size: 58 })]) })
  S.push({ tag: '第一招 | 几个几相加',
    beats: [
      B('锯成 7 段，要锯 7 − 1 = 6 次；', '锯成七段，要锯七减一，六次；'),
      B('6 个 2 相加，一共 **12** 分钟！', '六个二相加，一共十二分钟！', HIT),
      B('小心：7 段不是锯 7 次！', '小心：七段，不是锯七次！', UP),
      B('最后那一刀，一下子就多出 2 段。', '最后那一刀，一下子锯出两段。', { pause: 0.5 })],
    els: logCut({ x0: 360, y: 420, w: 1200, n: 7, at: 0, cutAt: function (j) { return [0, '要锯', j * 0.16] }, nums: '2', numAt: function (j) { return [1, j * 0.16] }, nsize: 52, cutGlow: function (j) { return j === 6 ? [3, 0] : undefined } }).concat([
      lbl(960, 240, '锯成 7 段：7 − 1 = 6 次', RED, [0, '七减'], { size: 60 }), num(860, 610, rep(2, 6) + ' = 12', INK, [1, '相加'], 66), stamp(1490, 610, '12 分钟', [1, '十二'], { size: 58 }),
      num(780, 770, rep(2, 7), GREY, [2, 0], 56), cross(1180, 770, [2, '不是'], { size: 80 }), lbl(1470, 770, '不是锯 7 次', GREY, [2, '不是'], { size: 48 })]) })
  S.push({ tag: '第一招 | 你来试',
    beats: [
      B('你来试：一根水管截成 3 段，工钱 6 元，', '你来试：一根水管，截成三段，工钱六元，', ASK),
      B('照这样，截成 6 段要付多少元？', '照这样，截成六段，要付多少元？', Q5),
      B('3 段截 2 次，3 + 3 = 6，截一次 3 元；', '三段截两次，三加三等于六，截一次三元；'),
      B('6 段截 5 次，5 个 3 相加，**15** 元！', '六段截五次，五个三相加，十五元！', HIT)],
    els: [lbl(840, 240, '截成 3 段付 6 元，截成 6 段付多少元？', INK, [0, 0.2], { size: 56 }), slot('q5', 1700, 300, [1, 0]), think([1, '多少元', 0.5], 'q5')].concat(
      logCut({ x0: 160, y: 420, w: 900, n: 3, h: 70, pipe: true, at: [0, '水管'], cutAt: function (j) { return [2, '截两', j * 0.25] }, nums: '3', numAt: function (j) { return [2, '三加', j * 0.2] } }), logCut({ x0: 160, y: 620, w: 900, n: 6, h: 70, pipe: true, at: [1, '截成'], cutAt: function (j) { return [3, '截五', j * 0.15] }, nums: '3', numAt: function (j) { return [3, '五个', j * 0.12] } }), [
      lbl(1390, 385, '2 次：3 + 3 = 6', BLUE, [2, '三加'], { size: 52 }), lbl(1390, 460, '截一次 3 元', BLUE, [2, '截一'], { size: 52 }), lbl(1390, 620, '6 − 1 = 5 次', RED, [3, 0], { size: 52 }),
      num(860, 800, rep(3, 5) + ' = 15', INK, [3, '相加'], 66), stamp(1440, 800, '15 元', [3, '十五'], { size: 60 }), fill('q5', [3, '十五'], '15')]) })

  S.push(mapScene(M, 1, '锯木头会了！可敲钟没有刀，时间花在哪里？'))

  var B7 = xs(7, 300, 1620)
  S.push({ tag: '第二招 | 敲钟：时间花在间隔上',
    beats: [
      B('第二招：时间花在间隔上！', UP),
      B('敲 2 下，中间只有 1 个间隔，', '敲两下，中间，只有一个间隔，'),
      B('2 秒，就花在这个间隔上！', '两秒，就花在这个间隔上！', { pause: 0.3 }),
      B('敲 7 下，有几个间隔？7 − 1 = 6 个！', '敲七下，有几个间隔？七减一，六个！'),
      B('6 个 2 相加，是 **12** 秒，不是 7 秒！', '六个二相加，是十二秒，不是七秒！', HIT)],
    els: things('bell', [760, 1040], 330, 130, [0, 0.2], 0.4).concat([hop(760, 1040, 260, '2 秒', [1, '一个'], { glow: [2, 0] }), lbl(1420, 330, '敲 2 下，1 个间隔', BLUE, [1, '只有'], { size: 50 })], things('bell', B7, 610, 120, [3, 0], 0.16), hops(B7, 545, '2 秒', [3, '六个'], 0.15), [
      lbl(560, 740, '间隔 = 下数 − 1', RED, [3, '七减'], { size: 58 }), num(700, 840, rep(2, 6) + ' = 12', INK, [4, '相加'], 62), stamp(1450, 790, '12 秒', [4, '十二'], { size: 64 })]) })
  S.push({ tag: '第二招 | 爬楼：1 楼不用爬',
    beats: [
      B('爬楼也一样！花花家住 4 楼，', '爬楼也一样！花花家住四楼，'),
      B('每层有 8 级台阶，走到家要走几级？', '每层楼有八级台阶，从一楼走到家，要走几级？', ASK),
      B('1 楼不用爬！1 楼到 4 楼，只走 3 层；', '一楼不用爬！一楼到四楼，只走三层；', UP),
      B('8 + 8 + 8 = 24，一共 **24** 级！', '八加八加八，一共二十四级！', HIT)],
    els: house(4, 200, 860, 560, 150, [0, 0.2], { stairs: function (i) { return [2, '只走', (i - 1) * 0.3] }, lab: function () { return '8 级' }, labAt: function (i) { return [3, (i - 1) * 0.3] } }).concat([
      item('kid1', 610, 335, 120, [0, '花花']), lbl(1370, 290, '每层 8 级台阶，走几级？', INK, [1, 0], { size: 56 }), lbl(1370, 450, '1 楼不用爬：4 − 1 = 3 层', RED, [2, 0], { size: 56 }), num(1370, 600, '8 + 8 + 8 = 24', INK, [3, 0], 68), stamp(1370, 760, '24 级', [3, '二十四'], { size: 64 })]) })
  S.push({ tag: '第二招 | 你来试',
    beats: [
      B('你来试：牛牛从 1 楼走到 4 楼，要 6 分钟，', '你来试：牛牛从一楼走到四楼，要六分钟，', ASK),
      B('照这样，从 1 楼走到 8 楼要几分钟？', '照这样，从一楼走到八楼，要几分钟？', Q5),
      B('1 楼到 4 楼爬 3 层，2 + 2 + 2 = 6，', '一楼到四楼，爬三层，二加二加二，等于六，'),
      B('爬一层 2 分钟；', '爬一层，要两分钟；'),
      B('到 8 楼爬 7 层，7 个 2 相加，**14** 分钟！', '到八楼，爬七层，七个二相加，十四分钟！', HIT)],
    els: house(8, 160, 880, 480, 84, [0, 0.2], { k: 6, stairs: function (i) { return i < 4 ? [2, '爬三', (i - 1) * 0.2] : [4, '爬七', (i - 4) * 0.12] }, lab: function () { return '2' }, labAt: function (i) { return i < 4 ? [2, '二加', (i - 1) * 0.3] : [4, '七个', (i - 4) * 0.1] } }).concat([
      lbl(1230, 250, '1 楼到 4 楼：6 分钟', INK, [0, '四楼'], { size: 56 }), lbl(1230, 345, '1 楼到 8 楼：几分钟？', INK, [1, 0], { size: 56 }), slot('q9', 1730, 300, [1, '几分']), think([1, '几分钟', 0.5], 'q9'),
      lbl(1230, 470, '4 − 1 = 3 层：2 + 2 + 2 = 6', BLUE, [2, '爬三'], { size: 54 }), lbl(1230, 550, '爬一层 2 分钟', BLUE, [3, 0], { size: 54 }), lbl(1230, 660, '8 − 1 = 7 层', RED, [4, 0], { size: 54 }), num(1230, 750, rep(2, 7) + ' = 14', INK, [4, '七个'], 56), stamp(1230, 850, '14 分钟', [4, '十四'], { size: 54 }), fill('q9', [4, '十四'], '14')]) })

  S.push(mapScene(M, 2, '敲钟、爬楼也会了！植树、插旗呢？'))

  var T8 = xs(8, 220, 1700)
  S.push({ tag: '第三招 | 植树：放在间隔里',
    beats: [
      B('第三招：植树！8 棵树，两头都有，', '第三招：植树！八棵树，两头都有，', UP),
      B('每两棵之间放 1 盆花，要几盆？', '每两棵之间，放一盆花，要几盆？', ASK),
      B('花放在间隔里，间隔 = 棵数 − 1；', '花放在间隔里。间隔，等于棵数减一；'),
      B('8 − 1 = 7，要 **7** 盆！', '八减一，等于七，要七盆！', HIT)],
    els: [ground(130, 1790, 520, [0, 0.2])].concat(things('tree', T8, 420, 190, [0, 0.3], 0.1), [draw('flower', T8[0] + 106, 465, 90, [1, '一盆'])], T8.slice(1, 7).map(function (x, i) { return draw('flower', x + 106, 465, 90, [2, i * 0.2]) }), hops(T8, 310, function (i) { return String(i + 1) }, [2, '间隔里'], 0.2, { color: RED }), [
      lbl(700, 680, '间隔 = 棵数 − 1', RED, [2, '等于'], { size: 66 }), num(700, 800, '8 − 1 = 7', INK, [3, 0], 72), stamp(1330, 750, '要 7 盆', [3, '七盆'], { size: 66 })]) })
  var F6 = xs(6, 310, 1610)
  S.push({ tag: '第三招 | 求全长',
    beats: [
      B('小路从头到尾，插了 6 面旗，', '小路从头到尾，插了六面旗，'),
      B('每两面相距 5 米，小路长多少米？', '每两面相距五米，小路长^多少米？', ASK),
      B('6 面旗，5 个间隔，每个间隔 5 米；', '六面旗，五个间隔，每个间隔五米；'),
      B('5 个 5 相加，长 **25** 米！', '五个五相加，长^二十五米！', HIT)],
    els: [ground(300, 1620, 520, [0, 0.2])].concat(things('flag', F6.map(function (x) { return x + 30 }), 440, 150, [0, 0.3], 0.15), [hop(F6[0], F6[1], 340, '5 米', [1, '相距'])], hops(F6.slice(1), 340, '5 米', [2, '五个'], 0.25), [{ t: 'brace', x: 960, y: 600, w: 1300, label: '小路长多少米？', color: BLUE, at: [1, '小路'] },
      lbl(960, 710, '6 − 1 = 5 个间隔', RED, [2, '五个'], { size: 58 }), num(800, 815, rep(5, 5) + ' = 25', INK, [3, 0], 68), stamp(1440, 810, '长 25 米', [3, '二十五'], { size: 62 })]) })
  var P6 = xs(6, 260, 1660)
  S.push({ tag: '第三招 | 两头是谁？',
    beats: [
      B('小心：每个广告牌两边，都有一根电线杆，', '小心：每个广告牌的两边，都有一根电线杆，', UP),
      B('两个牌之间只有一根。5 个牌，几根杆？', '两个牌之间，只有一根。五个牌，有几根电线杆？', ASK),
      B('这回，两头都是电线杆！', UP),
      B('中间 4 根，加两头 2 根，一共 **6** 根！', '中间四根，加两头两根，一共六根！', { pause: 0.7 }),
      B('两头是谁，谁就多 1 个！', '两头是谁，谁就多一个！', HIT)],
    els: [ground(180, 1740, 530, [0, 0.2]), lbl(960, 235, '5 个广告牌，几根电线杆？', INK, [1, 0], { size: 56 })].concat(things('sign', P6.slice(0, 5).map(function (x) { return x + 140 }), 450, 160, [0, 0.3], 0.12), P6.map(function (x, i) { return draw('pole', x, 420, 220, [0, '电线杆', i * 0.12], { glow: i === 0 || i === 5 ? [2, '两头'] : [3, 0], glow2: i === 0 || i === 5 ? [3, '两头'] : undefined }) }), P6.map(function (x, i) { return num(x, 580, String(i + 1), i === 0 || i === 5 ? RED : BLUE, i === 0 ? [3, '两头'] : i === 5 ? [3, '两头', 0.3] : [3, (i - 1) * 0.2], 46) }), [
      num(620, 700, '4 + 2 = 6', INK, [3, '一共'], 72), stamp(1220, 700, '一共 6 根', [3, '六根'], { size: 60 }), lbl(960, 835, '两头是谁，谁就多 1 个', RED, [4, 0], { size: 66 })]) })
  var G8 = xs(8, 200, 1480)
  S.push({ tag: '第三招 | 你来试',
    beats: [
      B('你来试：桥上从头到尾，竖着 8 块广告牌，', '你来试：桥上从头到尾，竖着八块广告牌，', ASK),
      B('每两块之间插 3 面彩旗，一共几面彩旗？', '每两块之间，插三面彩旗，一共有几面彩旗？', Q5),
      B('两头都是广告牌，间隔有 8 − 1 = 7 个；', '两头都是广告牌，间隔，有八减一，七个；'),
      B('7 个 3 相加，一共 **21** 面！', '七个三相加，一共二十一面！', HIT)],
    els: [ground(110, 1570, 440, [0, 0.2])].concat(things('sign', G8, 390, 100, [0, 0.3], 0.1), [0, 1, 2].map(function (j) { return draw('flag', G8[0] + 88 + (j - 1) * 30, 415, 46, [1, '三面', j * 0.1]) }), G8.slice(1, 7).reduce(function (a, x, i) { return a.concat([0, 1, 2].map(function (j) { return draw('flag', x + 88 + (j - 1) * 30, 415, 46, [3, 0.1 + i * 0.12]) })) }, []), hops(G8, 300, function () { return '3' }, [2, '七个', -0.4], 0.15, { color: RED }), [
      slot('q14', 1720, 340, [1, '一共']), lbl(860, 545, '两头都是广告牌，每两块之间 3 面彩旗，一共几面？', INK, [1, 0], { size: 52 }), think([1, '几面', 0.5], 'q14'),
      lbl(860, 660, '8 − 1 = 7 个间隔', RED, [2, '七个'], { size: 60 }), num(760, 790, rep(3, 7) + ' = 21', INK, [3, 0], 62), stamp(1450, 785, '21 面', [3, '二十一'], { size: 64 }), fill('q14', [3, '二十一'], '21')]) })

  S.push(mapScene(M, 3, '三招都学会了！来个挑战！'))

  var N9 = xs(9, 180, 1500)
  S.push({ tag: '挑战 | 这次用哪一招？',
    beats: [
      B('路边有一排树，每两棵之间一样远。', '路边有一排树，每两棵之间，一样远。', ASK),
      B('小明从第 1 棵跑到第 4 棵，用了 6 秒，', '小明从第一棵，跑到第四棵，用了六秒，', ASK),
      B('照这样，从第 1 棵跑到第 9 棵要几秒？', '照这样，从第一棵，跑到第九棵，要几秒？', Q5),
      B('时间花在间隔上！第 1 棵到第 4 棵，', '时间花在间隔上！第一棵到第四棵，'),
      B('3 个间隔，2 + 2 + 2 = 6，一个 2 秒；', '三个间隔，二加二加二，等于六，一个两秒；'),
      B('第 1 棵到第 9 棵，9 − 1 = 8 个间隔；', '第一棵到第九棵，九减一，八个间隔；'),
      B('8 个 2 相加，**16** 秒！', '八个二相加，十六秒！', HIT)],
    els: [ground(100, 1580, 480, [0, 0.2])].concat(things('tree', N9, 395, 150, [0, 0.3], 0.08), N9.map(function (x, i) { return num(x, 520, String(i + 1), GREY, [0, 0.5 + i * 0.08], 40, { glow: i === 3 ? [1, '第四'] : i === 8 ? [2, '第九'] : undefined }) }), hops(N9.slice(0, 4), 305, '2', [4, 0], 0.25, { color: BLUE }), hops(N9.slice(3), 305, '2', [5, '八个'], 0.12, { color: RED }), [
      item('kid0', N9[0] - 2, 610, 110, [1, 0]), lbl(560, 610, '第 1 棵 → 第 4 棵：6 秒', BLUE, [1, '第四'], { size: 46 }), lbl(1220, 610, '第 1 棵 → 第 9 棵：几秒？', RED, [2, 0], { size: 46 }), slot('q16', 1720, 390, [2, '几秒']), think([2, '几秒', 0.5], 'q16'),
      lbl(500, 720, '3 个间隔：2 + 2 + 2 = 6', BLUE, [4, '二加'], { size: 48 }), lbl(1220, 720, '9 − 1 = 8 个间隔', RED, [5, '九减'], { size: 48 }), num(760, 830, rep(2, 8) + ' = 16', INK, [6, 0], 58), stamp(1440, 826, '16 秒', [6, '十六'], { size: 60 }), fill('q16', [6, '十六'], '16')]) })

  S.push(chantScene([['锯木花在刀口上，敲钟爬楼在间隔；', '口诀：锯木，花在刀口上，敲钟爬楼，在间隔；'], ['段数下数减去一，先求一份再相加；', '段数，下数，减去一，先求一份，再相加；'], ['两头有树间隔少，间距相加是全长。', '两头有树，间^隔少，间^距相加，是全长^。']]))

  S.push({ tag: '今天学会了',
    beats: [B('三招都学会了！', UP), B('想一想：时钟 6 点敲 6 下，10 秒敲完。', '想一想：时钟，六点敲六下，十秒敲完。', ASK), B('10 点敲 10 下，几秒敲完？', '十点敲十下，几秒敲完？', { rate: '-6%', pause: 1.2 }), B('快去练习纸上试试吧！')],
    els: mapEls(M, 0, true).map(function (e) { e.out = [1, 0]; return e }).concat(M.x.map(function (x) { return check(x + 200, 700, 0, { sfx: false, out: [1, 0] }) }), [
      { t: 'clock', x: 560, y: 430, size: 380, time: [6, 0], at: [1, 0.3] }, { t: 'clock', x: 1360, y: 430, size: 380, time: [10, 0], at: [2, 0] },
      lbl(560, 700, '6 点敲 6 下', INK, [1, '六点'], { size: 58 }), lbl(560, 790, '10 秒敲完', BLUE, [1, '十秒'], { size: 58 }), lbl(1360, 700, '10 点敲 10 下', INK, [2, 0], { size: 58 }), lbl(1360, 790, '几秒敲完？', RED, [2, '几秒'], { size: 62 })]) })

  S.cover = { tag: null, els: [
    { t: 'txt', x: 960, y: 130, s: '奥数 · 生活中的数学 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
    { t: 'tape', x: 960, y: 265, s: '间隔问题：敲钟和植树', size: 108, at: 0 },
    { t: 'txt', x: 960, y: 400, s: '花在刀上 · 花在间隔上 · 间隔少 1', size: 58, color: RED, font: 'kl', at: 0 }, ground(280, 1640, 790, 0)]
    .concat(things('bell', xs(7, 420, 1500), 560, 130, 0, 0), things('tree', xs(7, 420, 1500), 710, 150, 0, 0), [lbl(960, 860, '敲 2 下要 2 秒，敲 7 下要几秒？', BLUE, 0, { size: 58 })]) }
  /* 封面用不到出场时刻 */
  S.cover.els.forEach(function (e) { e.at = 0 })
  S.forEach(function (s) { if (s.tag) s.tag = s.tag.replace(/^课 /, NAME + ' ') })
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
