/* 一上 数字谜问题（基础篇）· 讲解视频分镜（重做，2026-12-23，method 三招，配新版讲解页）
 * 第一招 直接算：○ + 3 = 10 想加算减、□ + □ = 10 平分、□ + □ + □ = 9 从小试；
 * 第二招 求一个，带一个：○ + △ = 11 定不下来，靠 ○ + 4 = 10 先求 ○；第三招 一对一对试：△ + ○ = 8、△ − ○ = 2。
 * 你来试 △△△ = 12 → 4；□△ = 9、□□ = 8 → △ 5；△ + ○ = 9、△ − ○ = 5 → △ 7；挑战 ○△ = 12、△△△ = 15 → ○ 7。
 * 帮手：eq() 一条符号算式（c 圆 t 三角 s 方，v 揭晓、glow 亮），dots() 一排圆点。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420', PURPLE = '#8a5cc4', PAPER = '#fffaf0'
  /* 配音读音：字后面加记号定读音（say、关键词里都不带记号）；没有记号的「数」一律读 shù */
  var MARK = { '数^': '蜀', '只~': '支', '长^': '常', '差^': '岔', '少^': '勺', '种^': '众', '间^': '建', '重^': '虫', '几^': '挤', '倒^': '到', '划^': '画', '长~': '涨', '差~': '插', '粘^': '沾' }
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
  function loop(x, y, w, h, color, at, o) { return { t: 'loop', x: x, y: y, w: w, h: h, color: color, at: at, out: o && o.out } }
  function row(k, n, x0, gap, y, size, at, dt, o) { var a = []; for (var i = 0; i < n; i++) a.push(item(k, x0 + i * gap, y, size, add(at, i * (dt === undefined ? 0.08 : dt)), typeof o === 'function' ? o(i) : o)); return a }
  function varrow(x, y1, y2, color, at, o) { return { t: 'varrow', x: x, y1: y1, y2: y2, color: color, at: at, out: o && o.out } }
  var NAME = '数字谜（基础）'
  var KIND = { c: 'ci', t: 'tri', s: 'sq' }, WARM = 'rgba(232,190,95,0.34)'
  /* 一条符号算式：str = 'c + 3 = 10'；x 左端，返回元素；v = { 第几个符号: [锚点, 数] }，glow = { 第几个符号: 锚点 }，k 缩放 */
  function eqW(str, k) { return str.split(' ').reduce(function (w, s) { return w + (KIND[s] ? 126 : /\d/.test(s) ? 44 + s.length * 50 : 84) * k }, 0) }
  function eq(p, cx, y, str, at, o) {
    o = o || {}
    var k = o.k || 1, x = cx - eqW(str, k) / 2, n = 0, e = []
    str.split(' ').forEach(function (s, i) {
      var w = (KIND[s] ? 126 : /\d/.test(s) ? 44 + s.length * 50 : 84) * k, c = x + w / 2, a = add(at, i * 0.09)
      if (KIND[s]) {
        e.push({ t: 'sym', id: p + n, k: KIND[s], x: c, y: y, size: (s === 't' ? 124 : 110) * k, at: a, out: o.out, glow: o.glow && o.glow[n], overlapOk: true })
        if (o.v && o.v[n]) e.push(fill(p + n, o.v[n][0], String(o.v[n][1])))
        n++
      } else e.push(num(c, y, s === '-' ? '−' : s, INK, a, (/\d/.test(s) ? 96 : 76) * k, { out: o.out }))
      x += w
    })
    return e
  }
  /* 一排圆点（一个元素） */
  function dots(cx, y, n, color, at, o) {
    var g = 62, w = n * g, h = ''
    for (var i = 0; i < n; i++) h += '<circle cx="' + (g / 2 + i * g) + '" cy="31" r="24" fill="' + color + '" stroke="' + INK + '" stroke-width="4"/>'
    return svg(cx, y, w, 62, h, at, o)
  }
  var CB = '#8fc3ea', CR = '#f0a79c', CY = '#f3d27a'
  function hl(cx, y, w, at, out) { return { t: 'band', x: cx, y: y, w: w, h: 150, color: WARM, at: at, out: out } }
  function glass(x, y, at, o) { return svg(x, y, 190, 190, '<path d="M122 122L176 176" stroke="' + INK + '" stroke-width="26" stroke-linecap="round"/><path d="M126 126L174 174" stroke="#b9824a" stroke-width="15" stroke-linecap="round"/><circle cx="78" cy="78" r="62" fill="rgba(190,222,240,0.45)" stroke="' + INK + '" stroke-width="9"/><path d="M42 72A38 38 0 0 1 72 40" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>', at, o) }

  /* 0 开场 */
  S.push({ tag: null,
    beats: [B('小朋友，你好！', UP), B('今天，我们一起找出藏起来的数！', { pause: 0.4 })],
    els: title('数与计算 · 基础篇', '数字谜', 140).concat([
      { t: 'sym', id: 'o1', k: 'ci', x: 640, y: 640, size: 170, at: [0, 0.6] }, { t: 'sym', id: 'o2', k: 'sq', x: 960, y: 640, size: 170, at: [0, 0.8] }, { t: 'sym', id: 'o3', k: 'tri', x: 1280, y: 640, size: 190, at: [0, 1] },
      glass(1330, 700, [1, '找出'], { move: [[1, '找出'], 260, 40], anim: 'fade' })]) })

  /* 1 先想一想 */
  S.push({ tag: '先想一想',
    beats: [
      B('看，数躲进图形里了！', { pitch: '+8Hz' }),
      B('同一个图形，藏的是同一个数。'),
      B('三角形是几呢？', '三角形，是几呢？', ASK),
      B('这两条，先看哪一条？', '这两条算式，先看哪一条？', { rate: '-6%', pause: 0.8 })],
    els: eq('a', 960, 340, 'c + t = 11', [0, 0.2], { glow: { 0: [1, '同一个图'], 1: [2, '三角'] } }).concat(eq('b', 960, 540, 'c + 4 = 10', [0, 0.8], { glow: { 0: [1, '同一个图'] } }), [
      lbl(1500, 440, '同一个数', BLUE, [1, '藏的'], { size: 62, out: [2, 0] }), lbl(1500, 440, '△ 是几？', RED, [2, '三角'], { size: 66 }), lbl(960, 760, '先看哪一条？', ORANGE, [3, '先看'], { size: 78 })]) })

  /* 2 地图 */
  var M = { x: [370, 960, 1550], w: 540, top: '算式里有几种图形？', sit: ['只有一种', '有一条只有一种', '每条都有两种'], mov: ['① 直接算', '② 求一个，带一个', '③ 一对一对试'] }
  S.push({ tag: '今天学什么', beats: [
    B('只有一种图形：直接算；', '算式里，只有一种图形：第一招，直接算；'),
    B('有一条只有一种：求一个，带一个；', '有一条，只有一种：第二招，求一个，带一个；'),
    B('每条都有两种：一对一对试。', '每条都有两种：第三招，一对一对试。', { pause: 0.4 })], els: mapEls(M, 0, false) })

  /* 3 第一招：藏了 1 个 */
  S.push({ tag: '第一招 | 直接算',
    beats: [
      B('第一招：直接算！', UP),
      B('只藏了 1 个：○ + 3 = 10。', '只藏了一个：圆加三，等于十。'),
      B('想一想：几加 3，等于 10？', '想一想：几加三，等于十？', ASK),
      B('想的是加法，算的是减法。', '想的是加法，算的，是减法。'),
      B('10 − 3 = 7，圆是 7！', '十减三，等于七，圆，是七！', HIT)],
    els: [lbl(960, 215, '藏了 1 个：想加算减', BLUE, [1, 0.1], { size: 60 })].concat(eq('a', 960, 370, 'c + 3 = 10', [0, 0.3], { glow: { 0: [2, '几加'] }, v: { 0: [[4, '圆是'], 7] } }), [
      dots(960, 540, 10, CB, [2, 0.1]), dots(1177, 540, 3, '#ddd6c8', [3, '减法'], { anim: 'fade' }), cross(1115, 540, [3, '减法', 0.2], { size: 54 }), cross(1177, 540, [3, '减法', 0.35], { size: 54 }), cross(1239, 540, [3, '减法', 0.5], { size: 54 }),
      num(960, 680, '10 − 3 = 7', RED, [4, '十减'], 92), stamp(960, 825, '7 + 3 = 10', [4, '圆是', 0.6], { size: 58 })]) })

  /* 4 藏了 2 个 */
  S.push({ tag: '第一招 | 藏了两个',
    beats: [
      B('藏了 2 个：□ + □ = 10。', '藏了两个：方块加方块，等于十。'),
      B('是 4 和 6 吗？不对！', '是四和六吗？不对！', { pitch: '+8Hz' }),
      B('一样的图形，要藏一样的数。', '一样的图形，要藏一样的数。'),
      B('平分成两份：5 + 5 = 10，方块是 5！', '平分成两份：五加五，等于十，方块，是五！', HIT)],
    els: [lbl(960, 215, '藏了 2 个：平分', BLUE, [0, 0.1], { size: 60 })].concat(eq('a', 960, 370, 's + s = 10', [0, 0.2], { glow: { 0: [2, '一样'], 1: [2, '一样'] }, v: { 0: [[3, '方块'], 5], 1: [[3, '方块'], 5] } }), [
      dots(690, 560, 4, CR, [1, '四和'], { out: [2, 0] }), dots(1200, 560, 6, CB, [1, '六吗'], { out: [2, 0] }), num(690, 660, '4', GREY, [1, '四和'], 78, { out: [2, 0] }), num(1200, 660, '6', GREY, [1, '六吗'], 78, { out: [2, 0] }), cross(920, 600, [1, '不对'], { size: 130, out: [2, 0] }),
      dots(960, 560, 10, CB, [2, 0.2], { out: [3, '平分'], outDur: 0.01 }),
      dots(690, 560, 5, CR, [3, '平分'], { anim: 'none', move: [[3, '平分'], 115, 0] }), dots(1230, 560, 5, CB, [3, '平分'], { anim: 'none', move: [[3, '平分'], -115, 0] }),
      num(690, 660, '5', RED, [3, '五加'], 84), num(1230, 660, '5', BLUE, [3, '五加', 0.3], 84), stamp(960, 800, '方块是 5', [3, '方块', 0.3], { size: 62 })]) })

  /* 从小试：几行 a + a + a = b 加「不够 / 正好」 */
  function tryRow(x, y, s, word, ok, at, at2) { return [num(x, y, s, INK, at, 78), lbl(x + 470, y, word, ok ? GREEN : ORANGE, at2, { size: 62, glow: ok ? at2 : undefined })] }
  /* 5 藏了 3 个 */
  S.push({ tag: '第一招 | 藏了三个',
    beats: [
      B('藏了 3 个呢？从小往大试！', '藏了三个呢？从小往大试！', UP),
      B('2 + 2 + 2 = 6，不够；', '二加二加二，等于六，不够；'),
      B('3 + 3 + 3 = 9，正好！方块是 3！', '三加三加三，等于九，正好！方块，是三！', HIT)],
    els: [lbl(960, 215, '藏了 3 个：从小试', BLUE, [0, 0.1], { size: 60 })].concat(eq('a', 960, 370, 's + s + s = 9', [0, 0.2], { v: { 0: [[2, '方块'], 3], 1: [[2, '方块'], 3], 2: [[2, '方块'], 3] } }),
      tryRow(850, 540, '2 + 2 + 2 = 6', '不够', false, [1, 0.1], [1, '不够']), tryRow(850, 660, '3 + 3 + 3 = 9', '正好', true, [2, 0.1], [2, '正好']), [stamp(960, 810, '方块是 3', [2, '方块', 0.3], { size: 62 })]) })

  /* 6 你来试 */
  S.push({ tag: '第一招 | 你来试',
    beats: [
      B('你来试：三角形是几？', '你来试：三角形，是几^？', Q5),
      B('藏了 3 个，从小往大试。', '藏了三个，从小往大试。'),
      B('3 + 3 + 3 = 9，不够；', '三加三加三，等于九，不够；'),
      B('4 + 4 + 4 = 12，三角形是 4！', '四加四加四，等于十二，三角形，是四！', HIT)],
    els: eq('a', 960, 330, 't + t + t = 12', [0, 0.1], { v: { 0: [[3, '三角'], 4], 1: [[3, '三角'], 4], 2: [[3, '三角'], 4] } }).concat([lbl(960, 500, '△ 是几？', RED, [0, 0.4], { size: 70, out: [1, 0] }), think([0, '三角', 0.9], 'a0'), lbl(960, 460, '藏了 3 个：从小试', BLUE, [1, 0.2], { size: 58 })],
      tryRow(850, 570, '3 + 3 + 3 = 9', '不够', false, [2, 0.1], [2, '不够']), tryRow(850, 680, '4 + 4 + 4 = 12', '正好', true, [3, 0.1], [3, '十二']), [stamp(960, 820, '三角形是 4', [3, '三角', 0.3], { size: 60 })]) })

  S.push(mapScene(M, 1, '第一招会了！再看这道题。'))

  /* 8 冲突：一条里有两种 */
  S.push({ tag: '第二招 | 算不出来了',
    beats: [
      B('圆加三角形，等于 11。', '圆加三角形，等于十一。'),
      B('1 和 10？2 和 9？3 和 8？', '一和十？二和九？三和八？', ASK),
      B('好多种答案，定不下来！', '好多答案，定不下来！', { pitch: '+8Hz', pause: 0.5 }),
      B('还有一条线索：○ + 4 = 10！', '别急，还有一条线索：圆加四，等于十！', UP)],
    els: eq('a', 960, 330, 'c + t = 11', [0, 0.2]).concat([
      num(960, 480, '1 + 10', GREY, [1, 0.1], 76, { out: [3, 0] }), num(960, 580, '2 + 9', GREY, [1, '二和'], 76, { out: [3, 0] }), num(960, 680, '3 + 8', GREY, [1, '三和'], 76, { out: [3, 0] }), stamp(1450, 580, '定不下来！', [2, '定不'], { size: 64, out: [3, 0] })],
      eq('b', 960, 560, 'c + 4 = 10', [3, '圆加']), [glass(1480, 575, [3, '线索'], { anim: 'pop' })]) })

  /* 9 求一个，带一个 */
  S.push({ tag: '第二招 | 求一个，带一个',
    beats: [
      B('第二招：求一个，带一个！', UP),
      B('这条有两种图形，先放一放。', '这一条，有两种图形，先放一放。'),
      B('这条只有圆，先解它！', '这一条，只有圆，先解它！', UP),
      B('10 − 4 = 6，圆是 6。', '十减四，等于六，圆，是六。'),
      B('两个圆一样，把 6 带进第一条！', '两条里的圆，是一样的，把六，带进第一条！'),
      B('11 − 6 = 5，三角形是 5！', '六加几，等于十一？十一减六，等于五，三角形，是五！'),
      B('验一验：6 + 5 = 11，对啦！', '验一验：六加五，等于十一，对啦！', HIT)],
    els: [hl(720, 340, 720, [1, 0.1], [2, 0]), hl(720, 580, 720, [2, 0.1], [4, 0])].concat(
      eq('a', 720, 340, 'c + t = 11', 0, { v: { 0: [[4, '带进'], 6], 1: [[5, '三角'], 5] }, glow: { 0: [4, '一样'] } }), eq('b', 720, 580, 'c + 4 = 10', [0, 0.2], { v: { 0: [[3, '圆是'], 6] }, glow: { 0: [4, '一样'] } }), [
      lbl(1450, 340, '两种图形，先放一放', GREY, [1, '两种'], { size: 58, out: [4, 0] }), lbl(1450, 580, '只有一种，先解它', RED, [2, '只有'], { size: 58, out: [3, 0] }),
      num(1450, 580, '10 − 4 = 6', RED, [3, '十减'], 84), svg(476, 460, 44, 90, '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M22 86V8M6 26L22 6L38 26" fill="none" stroke="' + BLUE + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>', [4, '带进'], { draw: true, dur: 0.4, out: [5, 0] }), num(1450, 340, '11 − 6 = 5', BLUE, [5, '十一减'], 84),
      stamp(960, 780, '三角形是 5', [5, '三角', 0.3], { size: 60, out: [6, 0] }), num(900, 780, '6 + 5 = 11', GREEN, [6, '六加'], 88), check(1230, 770, [6, '对啦'])]) })

  /* 10 小心 */
  S.push({ tag: '第二招 | 小心',
    beats: [
      B('小心！别急着从第一条算。', '小心！别急着，从第一条算起。', UP),
      B('先看每条，有几种图形。', '先看每一条，有几种图形。'),
      B('只有一种的，先解！', '只有一种的，先解！', { pause: 0.7 })],
    els: [hl(720, 580, 720, [2, 0.1])].concat(eq('a', 720, 340, 't + c = 7', [0, 0.2]), eq('b', 720, 580, 'c + c = 6', [0, 0.5]), [
      lbl(720, 215, '第一条', GREY, [0, '第一'], { size: 50, out: [1, 0] }), lbl(1400, 340, '有 2 种', GREY, [1, '几种'], { size: 72 }), lbl(1400, 580, '只有 1 种', RED, [1, '几种', 0.5], { size: 72 }), check(1650, 575, [2, '先解'])]) })

  /* 11 你来试 */
  S.push({ tag: '第二招 | 你来试',
    beats: [
      B('你来试：三角形是几？', '你来试：三角形，是几^？', Q5),
      B('第二条只有方块，先解它！', '第二条，只有方块，先解它！'),
      B('4 + 4 = 8，方块是 4。', '四加四，等于八，方块，是四。'),
      B('带进第一条：4 + 5 = 9，三角形是 5！', '带进第一条：四加五，等于九，三角形，是五！', HIT)],
    els: [hl(720, 560, 720, [1, 0.1], [3, 0])].concat(eq('a', 720, 340, 's + t = 9', [0, 0.1], { v: { 0: [[3, '带进'], 4], 1: [[3, '三角'], 5] } }), eq('b', 720, 560, 's + s = 8', [0, 0.3], { v: { 0: [[2, '方块'], 4], 1: [[2, '方块'], 4] } }), [
      lbl(1430, 340, '△ 是几？', RED, [0, 0.4], { size: 74, out: [3, 0] }), think([0, '三角', 0.9], 'a1'), num(1430, 560, '4 + 4 = 8', RED, [2, 0.1], 84), num(1430, 340, '4 + 5 = 9', BLUE, [3, '四加'], 84), stamp(960, 780, '三角形是 5', [3, '三角', 0.3], { size: 62 })]) })

  S.push(mapScene(M, 2, '第二招也会了！再看这道题。'))

  /* 13 冲突：每条都有两种 */
  S.push({ tag: '第三招 | 又算不动了',
    beats: [
      B('三角形加圆是 8，减圆是 2。', '三角形加圆，等于八；三角形减圆，等于二。'),
      B('每条都有两种，没有能先解的！', '每条都有两种，没有能先解的！', { pitch: '+8Hz', pause: 0.4 }),
      B('第三招：一对一对试！', UP),
      B('看减法：三角形比圆大 2。', '看减法：三角形，比圆，大二。', { pause: 0.4 })],
    els: [hl(720, 560, 720, [3, 0.1])].concat(eq('a', 720, 340, 't + c = 8', [0, 0.2]), eq('b', 720, 560, 't - c = 2', [0, '三角#2']), [
      lbl(1430, 340, '有 2 种', GREY, [1, 0.1], { size: 68 }), lbl(1430, 560, '也有 2 种', GREY, [1, '两种'], { size: 68, out: [3, 0] }), lbl(1430, 560, '△ 比 ○ 大 2', RED, [3, '比圆'], { size: 72 }), lbl(960, 770, '一对一对试！', BLUE, [2, '一对'], { size: 80 })]) })

  /* 一对一对试的表：三列 ○ △ 加起来 */
  function pairTable(X, y0, rows, at) {
    var e = [{ t: 'sym', id: 'h1', k: 'ci', x: X, y: y0, size: 84, at: at }, { t: 'sym', id: 'h2', k: 'tri', x: X + 190, y: y0, size: 94, at: at }, lbl(X + 420, y0, '加起来', GREY, at, { size: 52 }), line(X - 80, y0 + 62, X + 700, y0 + 62, at)]
    rows.forEach(function (r, i) {
      var y = y0 + 130 + i * 112
      e.push(num(X, y, String(r[0]), INK, r[3][0], 80), num(X + 190, y, String(r[1]), INK, r[3][1], 80), num(X + 420, y, String(r[2]), r[4] ? GREEN : INK, r[3][2], 80), lbl(X + 610, y, r[4] ? '对了' : '不够', r[4] ? GREEN : ORANGE, r[3][3], { size: 58 }))
      if (r[4]) e.unshift({ t: 'band', x: X + 310, y: y, w: 790, h: 104, color: WARM, at: r[3][3] })
    })
    return e
  }
  /* 14 一对一对试 */
  S.push({ tag: '第三招 | 一对一对试',
    beats: [
      B('从小开始：圆是 1，三角形就是 3。', '从小开始试：圆是一，三角形，就是三。'),
      B('3 + 1 = 4，不够 8。', '三加一，等于四，不够八。'),
      B('圆是 2，三角形是 4，加起来 6，不够。', '圆是二，三角形是四，加起来，是六，还不够。'),
      B('圆是 3，三角形是 5，加起来 8，对了！', '圆是三，三角形是五，加起来，是八，对了！', { pitch: '+5Hz', pause: 0.4 }),
      B('再验减法：5 − 3 = 2，全对啦！', '再验减法：五减三，等于二，全对啦！', HIT)],
    els: eq('a', 480, 340, 't + c = 8', 0, { k: 0.86, v: { 0: [[3, '对了'], 5], 1: [[3, '对了'], 3] } }).concat(eq('b', 480, 540, 't - c = 2', 0, { k: 0.86, v: { 0: [[4, '五减'], 5], 1: [[4, '五减'], 3] } }), [lbl(480, 670, '△ 比 ○ 大 2', RED, 0, { size: 54 })],
      pairTable(1080, 270, [
        [1, 3, 4, [[0, '圆是'], [0, '三角'], [1, '四'], [1, '不够']]],
        [2, 4, 6, [[2, 0.1], [2, '三角'], [2, '六'], [2, '不够']]],
        [3, 5, 8, [[3, 0.1], [3, '三角'], [3, '八'], [3, '对了']], true]], [0, 0.1]), [
      check(850, 330, [3, '对了', 0.4]), check(850, 530, [4, '全对']), stamp(960, 825, '△ 是 5，○ 是 3', [4, '全对', 0.3], { size: 56 })]) })

  /* 15 你来试 */
  S.push({ tag: '第三招 | 你来试',
    beats: [
      B('你来试：三角形是几？', '你来试：三角形，是几^？', Q5),
      B('三角形比圆大 5，一对一对试。', '三角形，比圆大五，一对一对试。'),
      B('6 + 1 = 7，不够；', '圆是一，六加一，等于七，不够；'),
      B('7 + 2 = 9，对了！三角形是 7！', '圆是二，七加二，等于九，对了！三角形，是七！', HIT)],
    els: eq('a', 480, 340, 't + c = 9', [0, 0.1], { k: 0.86, v: { 0: [[3, '三角'], 7], 1: [[3, '三角'], 2] } }).concat(eq('b', 480, 540, 't - c = 5', [0, 0.3], { k: 0.86, v: { 0: [[3, '三角'], 7], 1: [[3, '三角'], 2] } }), [
      lbl(1390, 340, '△ 是几？', RED, [0, 0.4], { size: 78, out: [1, 0] }), think([0, '三角', 0.9], 'a0'), lbl(480, 670, '△ 比 ○ 大 5', RED, [1, '比圆'], { size: 54 })],
      pairTable(1080, 300, [
        [1, 6, 7, [[2, 0.1], [2, '六加'], [2, '七'], [2, '不够']]],
        [2, 7, 9, [[3, 0.1], [3, '七加'], [3, '九'], [3, '对了']], true]], [1, 0.2]), [stamp(960, 800, '三角形是 7', [3, '三角', 0.3], { size: 62 })]) })

  S.push(mapScene(M, 3, '三招都会了！来个挑战！'))

  /* 17 挑战 */
  S.push({ tag: '挑战 | 这次用哪一招？',
    beats: [
      B('挑战：圆是几？用哪一招？', '挑战：圆，是几^？用哪一招？', Q5),
      B('第二条只有三角形，用第二招！', '第二条，只有三角形，用第二招！', UP),
      B('5 + 5 + 5 = 15，三角形是 5。', '五加五加五，等于十五，三角形，是五。'),
      B('带进第一条：几加 5，等于 12？', '带进第一条：几加五，等于十二？', ASK),
      B('12 − 5 = 7，圆是 7！', '十二减五，等于七，圆，是七！', HIT)],
    els: [hl(680, 560, 860, [1, 0.1], [3, 0])].concat(eq('a', 680, 340, 'c + t = 12', [0, 0.1], { v: { 1: [[3, '带进'], 5], 0: [[4, '圆是'], 7] } }), eq('b', 680, 560, 't + t + t = 15', [0, 0.3], { v: { 0: [[2, '三角'], 5], 1: [[2, '三角'], 5], 2: [[2, '三角'], 5] } }), [
      lbl(1480, 340, '○ 是几？', RED, [0, 0.4], { size: 74, out: [4, 0] }), think([0, '哪一招', 0.6], 'a0'), lbl(1480, 560, '只有一种，先解它', BLUE, [1, '只有'], { size: 56, out: [2, 0] }), num(1480, 560, '5 + 5 + 5 = 15', BLUE, [2, 0.1], 72), num(1480, 340, '12 − 5 = 7', RED, [4, 0.1], 84), stamp(960, 780, '圆是 7', [4, '圆是', 0.3], { size: 72 })]) })

  S.push(chantScene([['一种图形直接算，求出一个带进去；', '口诀：一种图形，直接算，求出一个，带进去；'], ['条条都是两种的，一对一对从小试。', '条条都是，两种的，一对一对，从小试。']]))

  /* 结尾：lesson.think，只问不答 */
  S.push({ tag: '今天学会了',
    beats: [B('三招都学会了！', UP), B('想一想：□ + □ = △，', '想一想：方块加方块，等于三角形，', ASK), B('△ + □ = 12，各是几？', '三角形加方块，等于十二。它们，各是几^？', { rate: '-6%', pause: 1.5 }), B('快去练习纸上试试吧！')],
    els: mapEls(M, 0, true).map(function (e) { e.out = [1, 0]; return e }).concat(M.x.map(function (x) { return check(x + 200, 700, 0, { sfx: false, out: [1, 0] }) }), eq('a', 960, 360, 's + s = t', [1, 0.3]), eq('b', 960, 560, 't + s = 12', [2, 0.1]), [lbl(960, 760, '方块和三角形，各是几？', RED, [2, '它们'], { size: 72 })]) })

  S.cover = { tag: null, els: [
    { t: 'txt', x: 960, y: 130, s: '奥数 · 数与计算 · 基础篇 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
    { t: 'tape', x: 960, y: 280, s: '数字谜', size: 150, at: 0 },
    { t: 'txt', x: 960, y: 435, s: '直接算 · 求一个带一个 · 一对一对试', size: 58, color: RED, font: 'kl', at: 0 }].concat(eq('X', 900, 610, 'c + t = 11', 0), eq('Y', 900, 800, 'c + 4 = 10', 0), [glass(1420, 710, 0)]) }
  S.cover.els.forEach(function (e) { e.at = 0 })
  S.forEach(function (s) { if (s.tag) s.tag = s.tag.replace(/^课 /, NAME + ' ') })
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
