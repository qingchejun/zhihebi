/* 一上 趣味陷阱题 · 讲解视频分镜（重做，2026-12-23，trap 一个方法 + 三个陷阱，配新版讲解页）
 * 开头留悬念（8 支蜡烛吹灭 3 支），到陷阱三揭晓。
 * 方法 先圈问题、再划捣乱的数（小鸟小鸡 9 − 3 = 6；你来试 5 路公交车 10 − 4 + 3 = 9）；
 * 陷阱一 一起长大差不变（10 岁和 7 岁 → 3；你来试 12 岁和 8 岁、3 年以前 → 4）；
 * 陷阱二 分东西别忘了自己（12 ÷ 3 人 = 4；你来试 5 人每人 2 个 = 10；反例 自己没留 8 颗 2 人 = 4）；
 * 陷阱三 吹灭的留下来（3；你来试 2 + 4 = 6）；挑战 问的是烧光几支 12 − 5 = 7。拓展同讲解页 think（3 支）。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420', PURPLE = '#8a5cc4', PAPER = '#fffaf0'
  /* 配音读音：字后面加记号定读音（say、关键词里都不带记号）；没有记号的「数」一律读 shù */
  var MARK = { '数^': '蜀', '只~': '支', '长^': '常', '差^': '岔', '少^': '勺', '种^': '众', '间^': '建', '重^': '虫', '几^': '挤', '倒^': '到', '划^': '画', '长~': '涨', '差~': '插' }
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
  var NAME = '趣味陷阱题'
  function ringAt(x, y, r, at, o) { return { t: 'ring', x: x, y: y, r: r, color: RED, at: at, out: o && o.out, overlapOk: true } }
  var BIRD = '<path d="M20 58 C20 36 40 26 58 30 C62 18 82 18 86 32 L98 38 L86 44 C86 66 70 80 48 78 C32 78 20 70 20 58Z" fill="#7fb2e5" stroke="#2b2420" stroke-width="5" stroke-linejoin="round"/><path d="M22 60 L4 48 L8 68 L24 70Z" fill="#5b95d6" stroke="#2b2420" stroke-width="4.5" stroke-linejoin="round"/><path d="M36 52 C46 44 60 50 60 62 C48 70 38 64 36 52Z" fill="#5b95d6" stroke="#2b2420" stroke-width="4"/><circle cx="75" cy="33" r="4" fill="#2b2420"/><path d="M86 33 L99 38 L86 44Z" fill="#f3b63a" stroke="#2b2420" stroke-width="4" stroke-linejoin="round"/>'
  function bird(x, y, s, at, o) { return svg(x, y, s, s, '<g transform="scale(' + s / 100 + ')">' + BIRD + '</g>', at, Object.assign({ anim: 'pop' }, o || {})) }
  /* 问题上画的圈、捣乱的数上画的斜线 */
  function oval(x, y, w, h, at, o) { return svg(x, y, w, h, '<ellipse class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" cx="' + w / 2 + '" cy="' + h / 2 + '" rx="' + (w / 2 - 5) + '" ry="' + (h / 2 - 5) + '" fill="none" stroke="' + BLUE + '" stroke-width="7"/>', at, { draw: true, dur: 0.6, out: o && o.out }) }
  function slash(x, y, w, at) { return svg(x, y, w, 60, '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M6 48 L' + (w - 6) + ' 12" fill="none" stroke="' + RED + '" stroke-width="9" stroke-linecap="round"/>', at, { draw: true, dur: 0.4 }) }
  /* 一排蜡烛：前 n − m 支点着，后面吹灭的在 blow(i) 时刻换成灭的；gone 点着的烧光 */
  function candles(n, m, x0, gap, y, size, at, blow, o) {
    o = o || {}
    var a = []
    for (var i = 0; i < n; i++) {
      var x = x0 + i * gap, t = add(at, i * 0.05), j = i - (n - m)
      if (j >= 0) a.push(item('candle', x, y, size, t, { out: blow(j), outDur: 0.01 }), item('candleOut', x, y, size, blow(j), { anim: 'none', glow: o.keep }))
      else { a.push(item('candle', x, y, size, t, { out: o.gone, glow: o.litGlow })); if (o.gone) a.push(item('candleGone', x, y, size, o.gone, { anim: 'fade' })) }
    }
    return a
  }

  S.push({ tag: null,
    beats: [B('小朋友，你好！', UP), B('今天，我们来抓题目里的陷阱！', { pause: 0.4 })],
    els: title('生活中的数学', '趣味陷阱题', 130).concat([lbl(960, 590, '题目读两遍，看清再动笔', RED, [1, '我们'], { size: 64 })], row('candle', 5, 660, 150, 760, 150, [1, '题目'], 0.1)) })

  S.push({ tag: '先想一想',
    beats: [
      B('桌上点着 8 支蜡烛，风吹灭了 3 支。', '晚上，桌上点着八支蜡烛，一阵风，吹灭了三支。'),
      B('第二天早上，还剩几支？', '第二天早上，还剩几支？', ASK),
      B('8 − 3 = 5，剩 5 支？', '八减三，等于五，剩五支？', ASK),
      B('不对！掉进陷阱了！', { pitch: '+8Hz' }),
      B('为什么？等一会儿就告诉你！', '为什么呢？等一会儿，就告诉你！', { pause: 0.5 })],
    els: candles(8, 3, 435, 150, 430, 190, [0, '八支'], function (j) { return [0, '吹灭', 0.2 + j * 0.2] }).concat([lbl(960, 250, '第二天早上，还剩几支？', INK, [1, 0], { size: 64 }), num(900, 660, '8 − 3 = 5', INK, [2, 0], 88), cross(1230, 660, [3, 0], { size: 110 }), stamp(960, 820, '掉进陷阱了！', [3, '掉进'], { size: 64 })]) })

  var MX = [285, 735, 1185, 1635], MT = ['方法：圈一圈、划一划', '陷阱一：岁数', '陷阱二：分东西', '陷阱三：蜡烛']
  function map4(at, lit, n) {
    var e = [node(960, 250, 420, '趣味陷阱题', INK, at, { size: 52 })]
    MX.forEach(function (x, i) {
      var a = lit ? at : i ? [0, '三个', (i - 1) * 0.25] : [0, '一个方法']
      e.push(line(960, 295, x, 455, a), node(x, 500, 425, MT[i], i ? RED : BLUE, a, { size: 38, dim: n !== undefined && i >= n ? [0, 0.3] : undefined }))
      if (n !== undefined && i < n) e.push(check(x, 620, i === n - 1 ? [0, 0.5] : 0, { sfx: i === n - 1 ? undefined : false }))
    })
    return e
  }
  function mapAt(n, sub, say) { return { tag: '课 | 学到哪了', beats: [B(sub, say || sub, { pitch: '+5Hz', pause: 0.4 })], els: map4(0, true, n) } }
  S.push({ tag: '今天学什么', beats: [B('今天学一个方法，再躲开三个陷阱！', '今天，学一个方法，再躲开三个陷阱！', { pause: 0.5 })], els: map4(0, false) })

  var TREE = '<path d="M255 300 L245 480 L355 480 L345 300Z" fill="#b98a45" stroke="#2b2420" stroke-width="6"/><path d="M300 8 C390 0 450 50 450 100 C560 110 590 210 520 270 C470 340 130 340 80 270 C10 210 40 110 150 100 C150 50 210 0 300 8Z" fill="#a9d99b" stroke="#2b2420" stroke-width="6"/>'
  var BP = [[265, 300], [355, 285], [440, 300], [190, 380], [295, 375], [400, 375], [505, 380], [270, 455], [420, 455]]
  S.push({ tag: '方法 | 圈一圈，划一划',
    beats: [
      B('方法：先圈问题，再划捣乱的数！', '方法：先圈问题，再划^捣乱的数！', UP),
      B('树上有 9 只小鸟，树下有 4 只小鸡。', '树上，有九只~小鸟，树下，有四只~小鸡。'),
      B('飞走 3 只小鸟，树上还剩几只小鸟？', '飞走三只~小鸟，树上，还剩几只~小鸟？', ASK),
      B('先圈问题：问的是小鸟！', '先圈问题：问的是，小鸟！', UP),
      B('小鸡有几只，没关系！捣乱的，划掉！', '小鸡有几只~，没关系！它是来捣乱的，划^掉！'),
      B('9 − 3 = 6，还剩 **6** 只小鸟！', '九减三，等于六，还剩六只~小鸟！', HIT)],
    els: [svg(350, 460, 600, 490, TREE, [0, 0.2], { anim: 'fade' })].concat(BP.map(function (p, i) { return bird(p[0], p[1], 88, [1, '九', i * 0.08], { out: i === 2 || i === 6 || i === 8 ? [2, '飞走'] : undefined }) }),
      row('chick', 4, 130, 150, 790, 100, [1, '有四'], 0.1), [
      lbl(1000, 270, '树上有 9 只小鸟，', INK, [1, 0], { size: 58 }), lbl(1500, 270, '树下有 4 只小鸡。', INK, [1, '树下'], { size: 58 }), lbl(970, 400, '飞走 3 只小鸟，', INK, [2, 0], { size: 58 }), lbl(1500, 400, '树上还剩几只小鸟？', INK, [2, '还剩'], { size: 58 }),
      oval(1500, 400, 570, 110, [3, '问题']), slash(1500, 270, 440, [4, '捣乱']), num(1090, 620, '9 − 3 = 6', INK, [5, 0], 90), stamp(1540, 620, '6 只小鸟', [5, '还剩'], { size: 64 }), lbl(1250, 780, '圈问题，划捣乱的数', RED, [5, '还剩'], { size: 62 })]) })
  var BUS = '<rect x="6" y="20" width="788" height="250" rx="34" fill="#f6c945" stroke="#2b2420" stroke-width="6"/>'
  for (var w = 0; w < 5; w++) BUS += '<rect x="' + (200 + w * 116) + '" y="56" width="98" height="92" rx="10" fill="#e8f4fb" stroke="#2b2420" stroke-width="4"/>'
  BUS += '<rect x="28" y="60" width="150" height="80" rx="10" fill="#fffaf0" stroke="#2b2420" stroke-width="4"/>' + tn(103, 117, '5<tspan font-family="KL" font-weight="400" font-size="38"> 路</tspan>', 50) + '<circle cx="180" cy="274" r="40" fill="#2b2420"/><circle cx="620" cy="274" r="40" fill="#2b2420"/><circle cx="180" cy="274" r="16" fill="#e8dcc4"/><circle cx="620" cy="274" r="16" fill="#e8dcc4"/>'
  S.push({ tag: '方法 | 你来试',
    beats: [
      B('你来试：5 路公交车上有 10 个乘客，', '你来试：五路公交车上，有十个乘客，', ASK),
      B('到站下去 4 个，又上来 3 个。', '到站，下去四个，又上来三个。', ASK),
      B('现在车上有几个乘客？', '现在，车上有几个乘客？', Q5),
      B('5 路，是车的名字！捣乱的，划掉！', '五路，是车的名字！捣乱的，划^掉！', UP),
      B('10 − 4 + 3 = 9，**9** 个乘客！', '十减四，加三，等于九，九个乘客！', HIT)],
    els: [svg(520, 370, 800, 320, BUS, [0, '公交车']), lbl(1200, 270, '车上 10 个', INK, [0, '十个'], { size: 58 }), lbl(1200, 370, '下去 4 个', INK, [1, '下去'], { size: 58 }), lbl(1200, 470, '上来 3 个', INK, [1, '上来'], { size: 58 }), lbl(860, 610, '现在车上有几个乘客？', INK, [2, 0], { size: 58 }),
      slot('q4', 1650, 350, [2, '几个']), lbl(1650, 460, '个乘客', GREY, [2, '几个'], { size: 46 }), think([2, '乘客', 0.5], 'q4'), slash(223, 310, 170, [3, '捣乱']), num(640, 780, '10 − 4 + 3 = 9', INK, [4, 0], 82), stamp(1330, 780, '9 个乘客', [4, '九个'], { size: 64 }), fill('q4', [4, '九个'], '9')] })
  S.push(mapAt(1, '方法会了！现在，去抓陷阱！'))

  /* 岁数条：1 岁 = k 像素，x 年一格一格长出来 */
  var AX = 520, AK = 62
  function abar(y, n, color, at, s, o) { return svg(AX + n * AK / 2, y, n * AK, 90, '<rect x="3" y="3" width="' + (n * AK - 6) + '" height="84" rx="12" fill="' + color + '" stroke="#2b2420" stroke-width="5"/>' + tn(n * AK / 2, 62, s + '<tspan font-family="KL" font-weight="400" font-size="42"> 岁</tspan>', 54), at, o) }
  function grow(y, n, i, color, at) { return svg(AX + (n + i + 0.5) * AK, y, AK, 90, '<rect x="1" y="3" width="' + (AK - 4) + '" height="84" rx="8" fill="' + color + '" stroke="#2b2420" stroke-width="4"/>' + tn(AK / 2 - 1, 58, '+1', 32), at, { anim: 'pop' }) }
  var A5 = [0, 1, 2, 3, 4], KA = ['kid4', 'kid0']
  S.push({ tag: '陷阱一 | 一起长大，差不变',
    beats: [
      B('陷阱一：哥哥今年 10 岁，小明 7 岁。', '陷阱一：哥哥今年十岁，小明七岁。'),
      B('5 年以后，哥哥比小明大几岁？', '五年以后，哥哥比小明，大几岁？', ASK),
      B('哥哥 15 岁，15 − 7 = 8，大 8 岁？', '哥哥十五岁，十五减七，大八岁？', ASK),
      B('不对！哥哥长大，小明也在长大！', '不对！哥哥长大，小明，也在长大！', { pitch: '+8Hz' }),
      B('每过一年，都长 1 岁，差不变！', '每过一年，两个人，都长~一岁，差~不变！', UP),
      B('10 − 7 = 3，还是大 **3** 岁！', '十减七，等于三，还是大三岁！', HIT)],
    els: [item('kid4', 250, 370, 140, [0, '哥哥']), lbl(395, 370, '哥哥', RED, [0, '哥哥'], { size: 50 }), item('kid0', 250, 520, 125, [0, '小明']), lbl(395, 520, '小明', BLUE, [0, '小明'], { size: 50 }), abar(370, 10, '#f4b3aa', [0, '十岁'], '10'), abar(520, 7, '#aacbee', [0, '七岁'], '7'),
      lbl(960, 235, '5 年以后，哥哥比小明大几岁？', INK, [1, 0], { size: 60 }), num(760, 690, '15 − 7 = 8', GREY, [2, '减七'], 72, { out: [4, 0] }), cross(1020, 690, [3, 0], { size: 90, out: [4, 0] }), num(760, 690, '10 − 7 = 3', INK, [5, 0], 84), stamp(1300, 690, '还是大 3 岁', [5, '还是'], { size: 62 }), lbl(960, 835, '「5 年以后」是来捣乱的', RED, [5, '还是'], { size: 58 })].concat(
      A5.map(function (i) { return grow(370, 10, i, '#f9d3cd', [2, i * 0.12]) }), A5.map(function (i) { return grow(520, 7, i, '#cfe1f5', [3, '小明', i * 0.14]) }),
      [svg(AX + 13.5 * AK, 520, 3 * AK - 8, 90, '<rect x="3" y="3" width="' + (3 * AK - 14) + '" height="84" rx="10" fill="none" stroke="' + ORANGE + '" stroke-width="6" stroke-dasharray="14 10"/>' + tn(1.5 * AK - 4, 60, '<tspan font-family="KL" font-weight="400">大 </tspan>3', 44, ORANGE), [4, '不变'], { anim: 'pop', glow: [5, '等于'] })]) })
  S.push({ tag: '陷阱一 | 你来试',
    beats: [
      B('你来试：今年姐姐 12 岁，小华 8 岁。', '你来试：今年，姐姐十二岁，小华八岁。', ASK),
      B('3 年以前，姐姐比小华大几岁？', '三年以前，姐姐比小华，大几岁？', Q5),
      B('3 年以前，也是捣乱的！差不变：', '三年以前，也是来捣乱的！差~不变：', UP),
      B('12 − 8 = 4，大 **4** 岁！', '十二减八，等于四，大四岁！', HIT)],
    els: [item('kid3', 480, 330, 190, [0, '姐姐']), lbl(480, 465, '姐姐 12 岁', RED, [0, '十二'], { size: 58 }), item('kid2', 1000, 330, 170, [0, '小华']), lbl(1000, 465, '小华 8 岁', BLUE, [0, '八岁'], { size: 58 }), lbl(740, 600, '3 年以前，姐姐比小华大几岁？', INK, [1, 0], { size: 60 }), slot('q7', 1620, 350, [1, '几岁']), lbl(1620, 460, '岁', GREY, [1, '几岁'], { size: 50 }), think([1, '几岁', 0.6], 'q7'),
      slash(455, 600, 300, [2, '捣乱']), num(650, 780, '12 − 8 = 4', INK, [3, 0], 84), stamp(1250, 780, '大 4 岁', [3, '大四'], { size: 64 }), fill('q7', [3, '大四'], '4')] })
  S.push(mapAt(2, '陷阱一，躲开了！'))

  var P3 = [420, 860, 1300], W3 = ['小红', '爸爸', '妈妈'], K3 = ['kid1', 'kid4', 'kid3']
  S.push({ tag: '陷阱二 | 别忘了自己',
    beats: [
      B('陷阱二：小红和爸爸、妈妈分 12 个橘子，', '陷阱二：小红和爸爸，妈妈，一起分十二个橘子，'),
      B('每人一样多，每人分几个？', '每人一样多，每人分几个？', ASK),
      B('爸爸、妈妈，2 个人分？', '爸爸，妈妈，两个人分？', ASK),
      B('别忘了小红自己！是 3 个人！', '别忘了，小红自己！是三个人！', { pitch: '+8Hz' }),
      B('3 个 4，正好是 12，每人 **4** 个！', '三个四，正好是十二，每人四个！', HIT)],
    els: [lbl(860, 235, '一起分 12 个橘子，每人几个？', INK, [0, '十二'], { size: 60 })].concat(
      P3.map(function (x, i) { return item(K3[i], x, 400, i ? 190 : 150, [0, W3[i]], { glow: i ? [2, W3[i]] : [3, '小红'] }) }), P3.map(function (x, i) { return lbl(x, 520, W3[i], i ? INK : RED, [0, W3[i]], { size: 50 }) }), [
      ringAt(420, 400, 100, [3, '小红']), num(1660, 400, '2', GREY, [2, '两个'], 110, { out: [3, 0] }), num(1660, 400, '3', RED, [3, '三个'], 130), lbl(1660, 520, '个人分', GREY, [2, '两个'], { size: 50 }), stamp(1660, 700, '每人 4 个', [4, '每人'], { size: 56 }), num(860, 840, '4 + 4 + 4 = 12', INK, [4, '正好'], 76)],
      P3.map(function (x) { return item('plate', x, 690, 290, [1, 0.2]) }), P3.reduce(function (a, x, i) { return a.concat(row('orange', 4, x - 78, 52, 665, 72, [4, i * 0.3], 0.06)) }, [])) })
  var K5 = xs5(5, 300, 1180)
  function xs5(n, a, b) { var r = []; for (var i = 0; i < n; i++) r.push(a + (b - a) * i / (n - 1)); return r }
  S.push({ tag: '陷阱二 | 你来试',
    beats: [
      B('你来试：乐乐和 4 个好朋友一起吃饺子，', '你来试：乐乐和四个好朋友，一起吃饺子，', ASK),
      B('每人吃 2 个，一共要准备几个？', '每人吃两个，一共要准备几个？', Q5),
      B('4 个好朋友，加上乐乐，是 5 个人！', '四个好朋友，再加上乐乐自己，是五个人！', UP),
      B('2 + 2 + 2 + 2 + 2 = 10，**10** 个！', '五个二，加起来是十，准备十个！', HIT)],
    els: K5.map(function (x, i) { return item(['kid2', 'kid1', 'kid0', 'kid3', 'kid4'][i], x, 350, 150, i ? [0, '好朋友', i * 0.1] : [0, '乐乐'], { glow: i ? undefined : [2, '乐乐'] }) }).concat([
      lbl(K5[0], 455, '乐乐', RED, [0, '乐乐'], { size: 50 }), lbl(850, 455, '4 个好朋友', BLUE, [0, '好朋友'], { size: 50 }), lbl(740, 235, '每人吃 2 个，一共要准备几个？', INK, [1, 0], { size: 58 }), slot('q10', 1620, 350, [1, '几个']), lbl(1620, 460, '个饺子', GREY, [1, '几个'], { size: 46 }), think([1, '几个', 0.6], 'q10'), num(740, 790, '2 + 2 + 2 + 2 + 2 = 10', INK, [3, 0], 72), stamp(1480, 790, '10 个饺子', [3, '准备'], { size: 60 }), fill('q10', [3, '准备'], '10')],
      K5.reduce(function (a, x, i) { return a.concat(row('dumpling', 2, x - 42, 84, 600, 88, [2, '五个', i * 0.12], 0.05)) }, []), K5.map(function (x, i) { return num(x, 520, String(i + 1), RED, [2, '五个', i * 0.12], 48) })) })
  S.push({ tag: '陷阱二 | 小心',
    beats: [
      B('小心！小明把 8 颗糖，全分给 2 个好朋友，', '小心！小明把八颗糖，全部分给两个好朋友，'),
      B('自己没留。还要加上自己吗？', '自己，没有留。这回，还要加上自己吗？', ASK),
      B('不用加！2 个人分，每人 **4** 颗！', '不用加！两个人分，每人四颗！', HIT),
      B('先看清楚，是谁在分！', { pitch: '+5Hz', pause: 0.5 })],
    els: [lbl(1130, 250, '8 颗糖，全部分给 2 个好朋友', INK, [0, '八颗'], { size: 58 }), item('kid0', 330, 400, 170, [0, '小明']), lbl(330, 520, '小明', INK, [0, '小明'], { size: 50 }), item('kid1', 900, 400, 160, [0, '两个']), item('kid2', 1360, 400, 160, [0, '两个', 0.2]), lbl(1130, 520, '2 个好朋友', BLUE, [0, '两个'], { size: 50 }), lbl(330, 620, '自己没留', RED, [1, '没有'], { size: 54 }), cross(330, 400, [2, 0], { size: 150 }), stamp(1680, 460, '每人 4 颗', [2, '每人'], { size: 54 }), lbl(960, 810, '先看清楚，是谁在分', RED, [3, 0], { size: 68 })].concat(
      row('candy', 4, 765, 90, 630, 88, [2, '两个'], 0.08), row('candy', 4, 1225, 90, 630, 88, [2, '两个', 0.3], 0.08)) })
  S.push(mapAt(3, '陷阱二，也躲开了！'))

  S.push({ tag: '陷阱三 | 吹灭的，留下来',
    beats: [
      B('陷阱三：8 支蜡烛，吹灭了 3 支。', '陷阱三：回到开头，八支蜡烛，吹灭了三支。'),
      B('点着的 5 支一直烧，到早上，没有了！', '点着的五支，一直烧，一直烧，到了早上，没有了！'),
      B('吹灭的 3 支不烧了，反而留了下来！', '吹灭的三支，不烧了，反而，留了下来！', UP),
      B('所以早上，还剩 **3** 支！', '所以，早上，还剩三支！', HIT)],
    els: candles(8, 3, 435, 150, 420, 190, [0, '八支'], function (j) { return [0, '吹灭', 0.2 + j * 0.2] }, { gone: [1, '到了'], litGlow: [1, '一直'], keep: [2, 0] }).concat([lbl(735, 575, '点着的：烧光了', GREY, [1, '没有'], { size: 54 }), lbl(1335, 575, '吹灭的：留下来', RED, [2, '留了'], { size: 54 }), lbl(960, 235, '第二天早上，还剩几支？', INK, [0, 0.3], { size: 60 }), stamp(960, 740, '还剩 3 支', [3, '还剩'], { size: 72 })]) })
  S.push({ tag: '陷阱三 | 你来试',
    beats: [
      B('你来试：桌上点着 10 支蜡烛，', '你来试：晚上，桌上点着十支蜡烛，', ASK),
      B('先吹灭了 2 支，又吹灭了 4 支。', '风先吹灭了两支，又吹灭了四支。', ASK),
      B('第二天早上，还剩几支？', '第二天早上，还剩几支？', Q5),
      B('吹灭的，都留下来：2 + 4 = 6，**6** 支！', '吹灭的，都留下来：二加四，等于六，还剩六支！', HIT)],
    els: candles(10, 6, 230, 132, 370, 165, [0, '十支'], function (j) { return j < 2 ? [1, '两支', j * 0.15] : [1, '四支', (j - 2) * 0.12] }, { gone: [3, 0], keep: [3, '都留'] }).concat([lbl(824, 235, '第二天早上，还剩几支？', INK, [2, 0], { size: 58 }), { t: 'brace', x: 824, y: 545, w: 250, label: '灭 2 支', color: BLUE, at: [1, '两支', 0.3] }, { t: 'brace', x: 1220, y: 545, w: 510, label: '又灭 4 支', color: RED, at: [1, '四支', 0.5] }, slot('q14', 1700, 360, [2, '几支']), lbl(1700, 470, '支', GREY, [2, '几支'], { size: 50 }), think([2, '几支', 0.6], 'q14'), num(700, 770, '2 + 4 = 6', INK, [3, '二加'], 84), stamp(1280, 770, '还剩 6 支', [3, '还剩'], { size: 64 }), fill('q14', [3, '还剩'], '6')]) })
  S.push(mapAt(4, '三个陷阱都躲开了！来个挑战！'))

  S.push({ tag: '挑战 | 小心哪个陷阱？',
    beats: [
      B('挑战：桌上点着 12 支蜡烛，吹灭了 5 支。', '挑战：晚上，桌上点着十二支蜡烛，风吹灭了五支。', ASK),
      B('到第二天早上，烧光了几支？', '到第二天早上，烧光了几支？', Q5),
      B('先圈问题：这回问的是，烧光了几支！', '先圈问题：这回问的是，烧光了几支！', UP),
      B('吹灭的不会烧，点着的，才会烧光。', '吹灭的，不会再烧，点着的，才会烧光。'),
      B('12 − 5 = 7，烧光了 **7** 支！', '十二减五，等于七，烧光了七支！', HIT)],
    els: candles(12, 5, 190, 118, 400, 150, [0, '十二'], function (j) { return [0, '吹灭', 0.2 + j * 0.12] }, { gone: [3, '才会'], litGlow: [3, '点着'] }).concat([lbl(840, 235, '到第二天早上，烧光了几支？', INK, [1, 0], { size: 58 }), lbl(544, 540, '点着', GREY, [0, '吹灭', 0.8], { size: 48 }), lbl(1252, 540, '吹灭 5 支', GREY, [0, '吹灭', 0.8], { size: 48 }), oval(1010, 235, 380, 100, [2, '问题']), slot('q16', 1710, 380, [1, '几支']), lbl(1710, 490, '支', GREY, [1, '几支'], { size: 50 }), think([1, '几支', 0.6], 'q16'), num(700, 770, '12 − 5 = 7', INK, [4, 0], 84), stamp(1320, 770, '烧光 7 支', [4, '烧光'], { size: 64 }), fill('q16', [4, '烧光'], '7')]) })

  S.push(chantScene([['题目先要读两遍，捣乱的数划一边；', '口诀：题目，先要读两遍，捣乱的数，划^一边；'], ['一起长大差不变，分时自己算里面。', '一起长大，差~不变，分时，自己算里面。']]))

  S.push({ tag: '今天学会了',
    beats: [B('一个方法，三个陷阱，都会了！', UP), B('想一想：10 支蜡烛，吹灭了 4 支，', '想一想：晚上，点着十支蜡烛，风吹灭了四支，', ASK), B('妈妈又点亮了其中 1 支。', '妈妈，又点亮了其中一支。', ASK), B('第二天早上，还剩几支？', '第二天早上，还剩几支？', { rate: '-6%', pause: 1.2 }), B('快去练习纸上试试吧！')],
    els: map4(0, true).map(function (e) { e.out = [1, 0]; return e }).concat(MX.map(function (x) { return check(x, 620, 0, { sfx: false, out: [1, 0] }) }),
      Array.from({ length: 10 }, function (_, i) { var x = 366 + i * 132; if (i < 6) return [item('candle', x, 430, 170, [1, '十支', i * 0.05])]; var b = [1, '吹灭', 0.2 + (i - 6) * 0.12], r = [item('candle', x, 430, 170, [1, '十支', i * 0.05], { out: b, outDur: 0.01 }), item('candleOut', x, 430, 170, b, { anim: 'none', out: i === 6 ? [2, '点亮'] : undefined, outDur: 0.01 })]; if (i === 6) r.push(item('candle', x, 430, 170, [2, '点亮'], { glow: [2, '点亮', 0.2] })); return r }).reduce(function (a, b) { return a.concat(b) }, []), [
      lbl(960, 600, '10 支，吹灭了 4 支', INK, [1, '吹灭'], { size: 58, out: [2, '点亮'] }), lbl(960, 600, '又点亮 1 支', ORANGE, [2, '点亮'], { size: 58 }), lbl(960, 740, '第二天早上，还剩几支？', RED, [3, 0], { size: 72 })]) })

  S.cover = { tag: null, els: [
    { t: 'txt', x: 960, y: 130, s: '奥数 · 生活中的数学 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
    { t: 'tape', x: 960, y: 280, s: '趣味陷阱题', size: 150, at: 0 },
    { t: 'txt', x: 960, y: 435, s: '一个方法 · 三个陷阱', size: 58, color: RED, font: 'kl', at: 0 }]
    .concat(row('candle', 5, 470, 140, 650, 190, 0, 0), row('candleOut', 3, 1170, 140, 650, 190, 0, 0), [lbl(960, 860, '吹灭 3 支，早上还剩几支？', BLUE, 0, { size: 64 })]) }
  S.cover.els.forEach(function (e) { e.at = 0 })
  S.forEach(function (s) { if (s.tag) s.tag = s.tag.replace(/^课 /, NAME + ' ') })
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
