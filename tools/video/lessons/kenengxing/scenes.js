/* 一下 25 可能性 · 讲解视频分镜 v1（2026-12-23，concept 认识三样；拆题笔记 docs/xes-2ji/25-可能性.md）
 * 先想一想：10 红 1 黄，摸一个一定是红球吗（「小心」那一场揭晓：可能）。
 * 认识一 一定、可能、不可能：全是 / 有一些 / 一个也没有；生活里的事；你来试：骰子 1～6，是 3（可能）、是 8（不可能）、比 7 小（一定）。
 * 认识二 可能性有大有小：红 8 黄 3 蓝 1；转盘 6 格红 3 黄 2 蓝 1；你来试：8 格绿 3 黄 3 蓝 2，哪种最小（蓝）。
 * 认识三 拿几个有几种结果：5 红 4 蓝拿 3 个：4 种；蓝只有 1 个：2 种；你来试：4 苹果 2 梨拿 4 个：3 种。
 * 挑战：3 红 2 蓝拿 3 个，几种结果（3 种）、一定有红球吗（一定）。拓展 = 讲解页 think（袜子，只问不答）。
 * 画法：bag() 透明布袋里摆球；pie() 转盘、spin() 指针一格一格换着画；res() 一行一种结果的球。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420', PURPLE = '#8a5cc4', PAPER = '#fffaf0'
  /* 配音读音：字后面加记号定读音（say、关键词里都不带记号）；没有记号的「数」一律读 shù */
  var MARK = { '数^': '蜀', '只': '直', '只~': '支', '转^': '赚', '重^': '虫' }
  function rd(s) {
    s = s.replace(/[\u4e00-\u9fa5][\^~]/g, function (m) { if (!MARK[m]) throw new Error('没登记的读音记号 ' + m + ' ' + s); return MARK[m] })
    return s.replace(/数/g, '树').replace(/圈/g, '悛')
  }
  function B(sub, say, o) {
    var clean = say.replace(/[\^~]/g, ''), b = { sub: sub, say: clean }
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
  function think(at, id) { return { t: 'think', x: 960, y: 790, at: at, from: 5, pulse: id } }
  function line(x1, y1, x2, y2, at, o) { o = o || {}; return { t: 'seg', x1: x1, y1: y1, x2: x2, y2: y2, color: o.color || GREY, sw: o.sw || 5, at: at, out: o.out, dashed: o.dashed } }
  var UP = { pitch: '+5Hz' }, ASK = { rate: '-6%' }, HIT = { pitch: '+5Hz', pause: 1 }, Q5 = { rate: '-6%', pause: 5 }
  var S = []
  var K = { r: 'ballR', y: 'ballY', b: 'ballB', g: 'ballG', a: 'apple', p: 'pear' }
  function rep(o) { var a = []; Object.keys(o).forEach(function (k) { for (var i = 0; i < o[k]; i++) a.push(k) }); return a }
  function hollow(cx, cy, w, h, at, o) {
    return svg(cx, cy, w, h, '<path d="M' + w * 0.36 + ' ' + h * 0.17 + ' C' + w * 0.1 + ' ' + h * 0.3 + ' ' + w * 0.02 + ' ' + h * 0.6 + ' ' + w * 0.07 + ' ' + h * 0.86 + ' Q' + w * 0.1 + ' ' + (h - 6) + ' ' + w * 0.25 + ' ' + (h - 6) + ' L' + w * 0.75 + ' ' + (h - 6) + ' Q' + w * 0.9 + ' ' + (h - 6) + ' ' + w * 0.93 + ' ' + h * 0.86 + ' C' + w * 0.98 + ' ' + h * 0.6 + ' ' + w * 0.9 + ' ' + h * 0.3 + ' ' + w * 0.64 + ' ' + h * 0.17 + ' Z" fill="#f7e6c4" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
      '<path d="M' + w * 0.36 + ' ' + h * 0.17 + ' L' + w * 0.28 + ' 6 Q' + w * 0.4 + ' ' + h * 0.07 + ' ' + w * 0.5 + ' 6 Q' + w * 0.6 + ' ' + h * 0.07 + ' ' + w * 0.72 + ' 6 L' + w * 0.64 + ' ' + h * 0.17 + ' Z" fill="#f7e6c4" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
      '<path d="M' + w * 0.34 + ' ' + h * 0.17 + ' L' + w * 0.66 + ' ' + h * 0.17 + '" stroke="' + RED + '" stroke-width="10" stroke-linecap="round"/>', at, o)
  }
  /* 布袋：list 球的颜色（从下往上一排一排摆），per 每排几个，s 球大小；g：{ 颜色: 发光锚点 } */
  function bag(cx, cy, w, h, list, per, s, at, o) {
    o = o || {}
    var e = [hollow(cx, cy, w, h, at, { anim: 'pop', out: o.out })]
    list.forEach(function (k, i) {
      var r = Math.floor(i / per), n = Math.min(per, list.length - r * per), c = i % per
      e.push(item(K[k], cx + (c - (n - 1) / 2) * s * 1.06, cy + h / 2 - 16 - s * 0.55 - r * s * 0.98, s, add(at, 0.1), { out: o.out, glow: o.g && o.g[k] }))
    })
    return e
  }
  /* 一行结果：一排球 */
  function res(list, cx, y, s, at, o) { return list.map(function (k, i) { return item(K[k], cx + (i - (list.length - 1) / 2) * s * 1.12, y, s, add(at, i * 0.06), o) }) }
  /* 转盘：labels 每格的颜色字 */
  var PC = { 红: '#f0887c', 黄: '#f8dc7c', 蓝: '#8db9e6', 绿: '#93d198' }
  function pie(cx, cy, R, labels, at, o) {
    var n = labels.length, C = R + 8, h = ''
    function P(a, r) { return (C + r * Math.cos(a)).toFixed(1) + ' ' + (C + r * Math.sin(a)).toFixed(1) }
    labels.forEach(function (l, i) {
      var a = 2 * Math.PI * i / n - Math.PI / 2, b = a + 2 * Math.PI / n, m = (a + b) / 2
      h += '<path d="M' + C + ' ' + C + ' L' + P(a, R) + ' A' + R + ' ' + R + ' 0 0 1 ' + P(b, R) + ' Z" fill="' + PC[l] + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>'
      h += '<text x="' + (C + R * 0.68 * Math.cos(m)) + '" y="' + (C + R * 0.68 * Math.sin(m) + R * 0.085) + '" font-family="KL" font-size="' + R * 0.24 + '" text-anchor="middle" fill="' + INK + '">' + l + '</text>'
    })
    return svg(cx, cy, 2 * C, 2 * C, h, at, o)
  }
  function needle(cx, cy, L, deg, at, o) {
    var C = L + 6
    return svg(cx, cy, 2 * C, 2 * C, '<g transform="rotate(' + deg + ' ' + C + ' ' + C + ')"><path d="M' + (C - 9) + ' ' + C + ' L' + C + ' ' + (C - L) + ' L' + (C + 9) + ' ' + C + ' Z" fill="' + INK + '" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/></g><circle cx="' + C + '" cy="' + C + '" r="17" fill="#e8be5f" stroke="' + INK + '" stroke-width="5"/>', at, o)
  }
  /* 指针转起来再停：一份换一份 */
  function spin(cx, cy, L, from, to, at0, at) {
    var N = 40, e = [needle(cx, cy, L, from, at0, { out: at, outDur: 0.01 })]
    for (var i = 1; i <= N; i++) { var p = i / N, q = 1 - (1 - p) * (1 - p); e.push(needle(cx, cy, L, from + (to - from) * q, add(at, (i - 1) * 0.04), { anim: 'none', out: i < N ? add(at, i * 0.04) : undefined, outDur: 0.01 })) }
    return e
  }
  function tag3(x, y, s, c, at, o) { return node(x, y, (o && o.w) || 250, s, c, at, { size: 60 }) }

  S.push({
    tag: null,
    beats: [
      B('小朋友，你好！', '小朋友，你好！', UP),
      B('今天学可能性！', '今天我们来学可能性！'),
      B('有的事一定会发生，有的只是可能。', '有的事一定会发生，有的事只是可能。', { pause: 0.3 })
    ],
    els: [
      { t: 'txt', x: 960, y: 210, s: '奥数 · 计数与枚举', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 350, s: '可能性', size: 116, at: [0, 0.2] },
      lbl(960, 660, '?', RED, [1, 0.3], { size: 150, font: 'num' })
    ].concat(bag(500, 650, 300, 340, rep({ r: 6 }), 3, 72, [2, '一定']), bag(1420, 650, 300, 340, ['r', 'y', 'r', 'b', 'r', 'y'], 3, 72, [2, '只是']))
  })
  var Q1 = ['r', 'r', 'r', 'r', 'r', 'r', 'y', 'r', 'r', 'r', 'r']
  S.push({
    tag: '先想一想',
    beats: [
      B('袋子里有 10 个红球、1 个黄球，', '袋子里有十个红球，一个黄球，', ASK),
      B('闭着眼睛摸一个，一定是红球吗？', '闭着眼睛摸一个，一定是红球吗？', { rate: '-6%', pause: 0.8 }),
      B('红球这么多，好像一定是红的……真的吗？', '红球这么多，好像一定是红的……真的吗？', { pitch: '+8Hz', pause: 0.3 })
    ],
    els: bag(560, 560, 480, 560, Q1, 4, 98, 0, { g: { y: [0, '一个黄'] } }).concat([
      lbl(1280, 330, '10 个红球，1 个黄球', INK, [0, '十个'], { size: 62 }), lbl(1280, 480, '摸一个，一定是红球吗？', RED, [1, '一定'], { size: 62 }), stamp(1280, 680, '真的吗？', [2, '真的'], { size: 76 })])
  })

  var MX = [370, 960, 1550], MC = [BLUE, RED, GREEN]
  var SIT = ['会不会发生？', '哪种机会大？', '拿几个，有几种？'], MOV = ['一定、可能、不可能', '可能性有大有小', '按顺序列一列']
  function mapEls(at, lit) {
    var e = [node(960, 230, 330, '可能性', INK, at, { size: 50 })], sits = [], movs = [], kw = [[0, '一定'], [1, '可能性'], [2, '按顺序']]
    MX.forEach(function (x, i) {
      var a = lit ? at : [i, 0], b = lit ? at : kw[i]
      e.push(line(960, 273, x, 377, a))
      sits.push(node(x, 420, 500, SIT[i], MC[i], a)); e.push(sits[i])
      e.push({ t: 'varrow', x: x, y1: 466, y2: 556, color: GREY, at: b })
      movs.push(node(x, 605, 520, MOV[i], MC[i], b)); e.push(movs[i])
    })
    e.sits = sits; e.movs = movs
    return e
  }
  S.push({
    tag: '今天学什么',
    beats: [
      B('会不会发生：一定、可能、不可能；', '第一样，会不会发生：一定、可能、不可能；'),
      B('哪种机会大：可能性，有大有小；', '第二样，哪种机会大：可能性有大有小；'),
      B('拿几个，有几种结果：按顺序列一列。', '第三样，拿几个，有几种结果：按顺序列一列。', { pause: 0.4 })
    ],
    els: mapEls(0, false)
  })

  /* ---------- 认识一 ---------- */
  var BX = [380, 960, 1540]
  S.push({
    tag: '第一样 | 一定、可能、不可能',
    beats: [
      B('摸一个球，会是红球吗？看袋子里有多少红球。', '摸一个球，会是红球吗？先看袋子里有多少红球。', ASK),
      B('全都是红球：摸出来，一定是红球！', '全都是红球：摸出来的，一定是红球！'),
      B('有红的，也有别的：可能是红球；', '有红的，也有别的：可能是红球，也可能不是；'),
      B('一个红球也没有：不可能是红球！', '一个红球也没有：不可能是红球！', { pause: 0.6 })
    ],
    els: [].concat(
      bag(BX[0], 415, 350, 410, rep({ r: 8 }), 3, 88, [0, 0.2], { g: { r: [1, 0] } }), bag(BX[1], 415, 350, 410, ['r', 'y', 'b', 'y', 'r', 'y', 'b', 'r'], 3, 88, [0, 0.5], { g: { r: [2, 0] } }), bag(BX[2], 415, 350, 410, ['y', 'b', 'y', 'b', 'y', 'y', 'b', 'y'], 3, 88, [0, 0.8]),
      [lbl(BX[0], 690, '全都是红球', INK, [1, 0], { size: 54 }), lbl(BX[1], 690, '有一些红球', INK, [2, 0], { size: 54 }), lbl(BX[2], 690, '一个也没有', INK, [3, 0], { size: 54 }),
        tag3(BX[0], 800, '一定', GREEN, [1, '一定']), tag3(BX[1], 800, '可能', ORANGE, [2, '可能']), tag3(BX[2], 800, '不可能', RED, [3, '不可能'])])
  })
  S.push({
    tag: '第一样 | 小心只有 1 个',
    beats: [
      B('回到开头：10 个红球，1 个黄球。', '回到开头：十个红球，一个黄球。'),
      B('一定是红球？不对！', '一定是红球？不对！', UP),
      B('黄球虽然只有 1 个，也可能摸到它！', '黄球虽然只有一个，也可能摸到它！'),
      B('所以，摸到红球是「可能」，不是「一定」。', '所以摸到红球，是可能，不是一定。'),
      B('只有全都是，才能说「一定」！', '只有全都是红球，才能说一定！', HIT)
    ],
    els: bag(560, 560, 480, 560, Q1, 4, 98, 0, { g: { y: [2, 0] } }).concat([
      lbl(1230, 320, '一定是红球？', INK, [1, 0], { size: 64 }), cross(1510, 320, [1, '不对'], { size: 84 }),
      lbl(1230, 450, '也可能摸到黄球', ORANGE, [2, '可能'], { size: 60 }), tag3(1230, 580, '可能', ORANGE, [3, '可能']), stamp(1230, 760, '全都是，才「一定」', [4, '才能'], { size: 60 })])
  })
  function sun() { var s = ''; for (var i = 0; i < 10; i++) s += '<line x1="110" y1="24" x2="110" y2="4" transform="rotate(' + i * 36 + ' 110 110)" stroke="' + ORANGE + '" stroke-width="9" stroke-linecap="round"/>'; return s + '<circle cx="110" cy="110" r="66" fill="#f8cf56" stroke="' + INK + '" stroke-width="5"/>' }
  function rain() { return '<path d="M52 124 Q12 122 18 84 Q24 56 56 60 Q66 20 110 24 Q150 26 156 64 Q200 60 202 94 Q202 124 166 124 Z" fill="#dfe8f0" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' + [56, 92, 128, 164].map(function (x, i) { return '<path d="M' + x + ' ' + (146 + i % 2 * 14) + ' l-12 34" stroke="' + BLUE + '" stroke-width="8" stroke-linecap="round"/>' }).join('') }
  function week() { return '<rect x="16" y="30" width="188" height="170" rx="16" fill="#fffaf0" stroke="' + INK + '" stroke-width="5"/><path d="M16 76 L204 76" stroke="' + INK + '" stroke-width="5"/><path d="M64 14 L64 44 M156 14 L156 44" stroke="' + INK + '" stroke-width="9" stroke-linecap="round"/><text x="110" y="162" font-family="Num" font-weight="600" font-size="84" text-anchor="middle" fill="' + RED + '">8</text>' }
  S.push({
    tag: '第一样 | 生活里也有',
    beats: [
      B('太阳一定从东边升起：每天都这样；', '生活里也有：太阳一定从东边升起，每天都这样；'),
      B('明天可能会下雨：有时下，有时不下；', '明天可能会下雨，有时下，有时不下；'),
      B('一个星期不可能有 8 天：永远不会！', '一个星期不可能有八天，永远不会！', { pause: 0.4 })
    ],
    els: [svg(BX[0], 370, 220, 220, sun(), [0, '太阳'], { anim: 'pop' }), svg(BX[1], 370, 220, 220, rain(), [1, 0], { anim: 'pop' }), svg(BX[2], 370, 220, 220, week(), [2, 0], { anim: 'pop' }),
      lbl(BX[0], 545, '太阳从东边升起', INK, [0, '太阳'], { size: 52 }), lbl(BX[1], 545, '明天会下雨', INK, [1, 0], { size: 52 }), lbl(BX[2], 545, '一个星期有 8 天', INK, [2, 0], { size: 52 }),
      tag3(BX[0], 665, '一定', GREEN, [0, '一定']), tag3(BX[1], 665, '可能', ORANGE, [1, '可能']), tag3(BX[2], 665, '不可能', RED, [2, '不可能']),
      lbl(BX[0], 780, '每天都这样', GREY, [0, '每天'], { size: 46 }), lbl(BX[1], 780, '有时下，有时不下', GREY, [1, '有时'], { size: 46 }), lbl(BX[2], 780, '永远不会', GREY, [2, '永远'], { size: 46 })]
  })
  function dice() {
    function n(x, y, s, t) { return '<text x="' + x + '" y="' + y + '" font-family="Num" font-weight="600" font-size="' + s + '" text-anchor="middle" fill="' + INK + '"' + (t || '') + '>' }
    return '<path d="M30 90 L210 90 L210 270 L30 270 Z" fill="#fffaf0" stroke="' + INK + '" stroke-width="6" stroke-linejoin="round"/><path d="M30 90 L90 30 L270 30 L210 90 Z" fill="#fbe08a" stroke="' + INK + '" stroke-width="6" stroke-linejoin="round"/><path d="M210 90 L270 30 L270 210 L210 270 Z" fill="#f3d9a6" stroke="' + INK + '" stroke-width="6" stroke-linejoin="round"/>' +
      n(120, 218, 110) + '1</text>' + n(150, 80, 54) + '2</text>' + n(240, 172, 60) + '3</text>'
  }
  var DY = [330, 460, 590]
  S.push({
    tag: '第一样 | 你来试',
    beats: [
      B('你来试：骰子的 6 个面上，写着 1 到 6。', '你来试：骰子的六个面上写着一到六。', ASK),
      B('掷一次：是 3？是 8？比 7 小？', '掷一次，朝上的数：是三？是八？比七小？', ASK),
      B('分别填一定、可能，还是不可能？', '分别填：一定，可能，还是不可能？', Q5),
      B('有 3，也有别的数：可能；没有 8：不可能；', '骰子上有三，也有别的数：可能是三；没有八：不可能是八；'),
      B('1 到 6 全都比 7 小：**一定**！', '一到六全都比七小：一定！', HIT)
    ],
    els: [svg(400, 480, 300, 300, dice(), [0, 0.2], { anim: 'pop' }), lbl(400, 690, '六个面：1、2、3、4、5、6', INK, [0, '写着'], { size: 48 }), think([2, '填', 0.8], 'q6c'),
      lbl(1010, DY[0], '朝上的数是 3', INK, [1, '是三'], { size: 60 }), lbl(1010, DY[1], '朝上的数是 8', INK, [1, '是八'], { size: 60 }), lbl(1010, DY[2], '朝上的数比 7 小', INK, [1, '比七'], { size: 60 }),
      lbl(1500, DY[0], '?', RED, [1, '是三'], { size: 74, font: 'num', out: [3, '可能'] }), lbl(1500, DY[1], '?', RED, [1, '是八'], { size: 74, font: 'num', out: [3, '不可能'] }), lbl(1500, DY[2], '?', RED, [1, '比七'], { size: 74, font: 'num', out: [4, '一定'], id: 'q6c' }),
      tag3(1500, DY[0], '可能', ORANGE, [3, '可能']), tag3(1500, DY[1], '不可能', RED, [3, '不可能']), tag3(1500, DY[2], '一定', GREEN, [4, '一定']), stamp(1500, 750, '答对了吗？', [4, '一定', 0.5])]
  })

  /* ---------- 认识二 ---------- */
  var RB = ['r', 'y', 'r', 'r', 'b', 'r', 'y', 'r', 'r', 'r', 'y', 'r']
  S.push({
    tag: '第二样 | 可能性有大有小',
    beats: [
      B('8 个红球，3 个黄球，1 个蓝球，摸一个。', '袋子里有八个红球，三个黄球，一个蓝球，任意摸一个。', ASK),
      B('红、黄、蓝都可能摸到，机会一样大吗？', '红的，黄的，蓝的，都可能摸到，机会一样大吗？', { rate: '-6%', pause: 0.5 }),
      B('不一样！红球最多，可能性最大！', '不一样！红球最多，摸到它的可能性最大！', UP),
      B('蓝球最少，可能性最小，', '蓝球最少，可能性最小，'),
      B('最小，可不是「不可能」哦！', '最小，可不是不可能哦！', { pause: 0.4 }),
      B('要是两种一样多呢？可能性就一样大。', '要是两种球一样多呢？可能性就一样大。', { pause: 0.4 })
    ],
    els: bag(480, 555, 500, 580, RB, 4, 104, 0, { g: { r: [2, '红球'], b: [3, 0] } }).concat([
      num(1010, 330, '8', INK, [0, '八个'], 72), num(1010, 470, '3', INK, [0, '三个'], 72), num(1010, 610, '1', INK, [0, '一个蓝'], 72)],
      [item('ballR', 920, 330, 96, [0, '八个']), item('ballY', 920, 470, 96, [0, '三个']), item('ballB', 920, 610, 96, [0, '一个蓝']),
        svg(1230, 330, 320, 46, '<rect x="3" y="3" width="314" height="40" rx="12" fill="#e8574a" stroke="' + INK + '" stroke-width="4"/>', [2, 0]), svg(1130, 470, 120, 46, '<rect x="3" y="3" width="114" height="40" rx="12" fill="#f5cf4a" stroke="' + INK + '" stroke-width="4"/>', [2, 0.2]), svg(1090, 610, 40, 46, '<rect x="3" y="3" width="34" height="40" rx="10" fill="#5b95d6" stroke="' + INK + '" stroke-width="4"/>', [2, 0.4]),
        lbl(1600, 330, '可能性最大', RED, [2, '最大'], { size: 58 }), lbl(1600, 610, '可能性最小', BLUE, [3, '最小'], { size: 58 }), lbl(1600, 685, '不是「不可能」', GREY, [4, 0], { size: 46 }), stamp(1330, 815, '一样多，就一样大', [5, '就一样'], { size: 56 })])
  })
  var P1 = ['红', '黄', '红', '蓝', '红', '黄']
  S.push({
    tag: '第二样 | 转盘看格子',
    beats: [
      B('再看转盘：6 个一样大的格子，指针转一转。', '再看转^盘：六个一样大的格子，指针转^起来。'),
      B('停在哪种颜色的可能性最大？', '停在哪种颜色的可能性最大？', { rate: '-6%', pause: 0.6 }),
      B('数格子：红 3 格，黄 2 格，蓝 1 格；', '数^格子：红色三格，黄色两格，蓝色一格；'),
      B('红色占的地方最大，可能性就最大！', '红色占的地方最大，停在红色的可能性就最大！', UP),
      B('别看指针现在指着谁，要数格子！', '别看指针现在指着谁，要数^格子！', { pause: 0.5 })
    ],
    els: [pie(520, 540, 290, P1, 0, { anim: 'pop' })].concat(spin(520, 540, 145, 20, 20 + 360 * 2 + 190, [0, 0.3], [0, '指针']), [
      lbl(1320, 300, '停在哪种颜色的可能性最大？', RED, [1, 0], { size: 56 }),
      node(1080, 440, 220, '红', '#d9443a', [2, '红色'], { size: 54 }), node(1080, 560, 220, '黄', ORANGE, [2, '黄色'], { size: 54 }), node(1080, 680, 220, '蓝', BLUE, [2, '蓝色'], { size: 54 }),
      lbl(1340, 440, '3 格', INK, [2, '三格'], { size: 60 }), lbl(1340, 560, '2 格', INK, [2, '两格'], { size: 60 }), lbl(1340, 680, '1 格', INK, [2, '一格'], { size: 60 }), stamp(1600, 440, '最大', [3, '就最大']),
      lbl(1320, 820, '看格子多少，不看指针', GREEN, [4, 0], { size: 56 })])
  })
  var P2 = ['绿', '黄', '蓝', '黄', '绿', '蓝', '绿', '黄']
  S.push({
    tag: '第二样 | 你来试',
    beats: [
      B('你来试：转盘上有 8 个一样大的格子，', '你来试：转^盘上有八个一样大的格子，', ASK),
      B('停在哪种颜色的可能性最小？', '停在哪种颜色的可能性最小？', Q5),
      B('数格子：绿 3 格，黄 3 格，蓝 2 格；', '数^格子：绿色三格，黄色三格，蓝色两格；'),
      B('绿和黄一样多，可能性一样大；', '绿色和黄色一样多，可能性一样大；'),
      B('蓝色最少，可能性最小，是**蓝色**！', '蓝色最少，可能性最小，答案是蓝色！', HIT)
    ],
    els: [pie(440, 540, 280, P2, 0, { anim: 'pop' }), needle(440, 540, 140, 22, [0, 0.2]),
      lbl(1240, 280, '停在哪种颜色的可能性最小？', RED, [1, 0], { size: 56 }), slot('q9', 1690, 520, [1, '颜色'], { size: 150 }), think([1, '最小', 0.6], 'q9'),
      node(980, 420, 220, '绿', GREEN, [2, '绿色'], { size: 54 }), node(980, 540, 220, '黄', ORANGE, [2, '黄色'], { size: 54 }), node(980, 660, 220, '蓝', BLUE, [2, '蓝色'], { size: 54 }),
      lbl(1200, 420, '3 格', INK, [2, '三格'], { size: 60 }), lbl(1200, 540, '3 格', INK, [2, '三格#2'], { size: 60 }), lbl(1200, 660, '2 格', INK, [2, '两格'], { size: 60 }),
      lbl(1430, 480, '一样大', GREY, [3, '一样大'], { size: 52 }), stamp(1430, 660, '最小', [4, '最小']), fill('q9', [4, '答案'], '<span style="font-family:KL;font-size:80%">蓝</span>')]
  })

  /* ---------- 认识三 ---------- */
  var LY = [400, 510, 620, 730]
  function lines(n, names, ls, x, at, o) {
    /* ls: [[甲几个, 乙几个], …]；at 每行锚点 */
    var e = []
    ls.forEach(function (l, i) {
      var a = {}; a[names[0]] = l[0]; a[names[1]] = l[1]
      e = e.concat(res(rep(a), x, LY[i], (o && o.s) || 84, at[i], { dim: o && o.dim && o.dim[i] }))
    })
    return e
  }
  function said(l, na, nb) { return (l[0] ? na + ' ' + l[0] + ' 个' : '') + (l[0] && l[1] ? '，' : '') + (l[1] ? nb + ' ' + l[1] + ' 个' : '') }
  var L4 = [[3, 0], [2, 1], [1, 2], [0, 3]]
  S.push({
    tag: '第三样 | 拿几个有几种结果',
    beats: [
      B('5 个红球，4 个蓝球，任意拿 3 个，', '五个红球，四个蓝球，任意拿三个，', ASK),
      B('会有几种不同的结果？', '会有几种不同的结果？', { rate: '-6%', pause: 0.4 }),
      B('只看各是几个，不管先拿谁。', '只看红的蓝的各是几个，不管先拿谁。'),
      B('按红球从多到少列：红 3 个；', '按红球从多到少列：三个红；'),
      B('红 2 个，蓝 1 个；红 1 个，蓝 2 个；', '两个红，一个蓝；一个红，两个蓝；'),
      B('最后，全是蓝的，3 个！', '最后，红的没有了，三个蓝！'),
      B('一共 **4** 种！', '一共四种！', HIT)
    ],
    els: bag(420, 560, 440, 520, ['r', 'b', 'r', 'b', 'r', 'b', 'r', 'b', 'r'], 3, 104, 0).concat([lbl(1230, 270, '任意拿 3 个，有几种结果？', RED, [0, '任意'], { size: 58 })],
      lines(3, ['r', 'b'], L4, 960, [[3, '三个红'], [4, 0], [4, '一个红'], [5, '三个蓝']]),
      L4.map(function (l, i) { return lbl(1370, LY[i], said(l, '红', '蓝'), INK, [[3, '三个红'], [4, 0], [4, '一个红'], [5, '三个蓝']][i], { size: 52 }) }),
      [stamp(1700, 565, '4 种', [6, 0], { size: 68 }), lbl(1230, 840, '只看各是几个，不管先后', GREY, [2, 0], { size: 48 })])
  })
  S.push({
    tag: '第三样 | 小心不够拿',
    beats: [
      B('要是蓝球只有 1 个呢？还是拿 3 个。', '要是蓝球只有一个呢？还是任意拿三个。', ASK),
      B('红 3 个，行；红 2 个，蓝 1 个，也行；', '三个红，行；两个红，一个蓝，也行；'),
      B('要 2 个蓝、3 个蓝？不够！不算！', '要两个蓝？要三个蓝？不够！都不算！', UP),
      B('这回只有 **2** 种！', '这回只有两种！', HIT)
    ],
    els: bag(420, 560, 440, 520, ['r', 'b', 'r', 'r', 'r', 'r'], 3, 104, 0, { g: { b: [0, '只有'] } }).concat([lbl(1230, 270, '蓝球只有 1 个，还是拿 3 个', RED, [0, '蓝球'], { size: 58 })],
      lines(3, ['r', 'b'], L4, 960, [[1, 0], [1, '两个红'], [2, '两个蓝'], [2, '三个蓝']], { dim: [undefined, undefined, [2, '不够'], [2, '不够', 0.3]] }),
      L4.map(function (l, i) { return lbl(1330, LY[i], said(l, '红', '蓝'), INK, [[1, 0], [1, '两个红'], [2, '两个蓝'], [2, '三个蓝']][i], { size: 52, dim: [undefined, undefined, [2, '不够'], [2, '不够', 0.3]][i] }) }),
      [check(1590, LY[0], [1, '行']), check(1590, LY[1], [1, '也行']), cross(1590, LY[2], [2, '不够'], { size: 70 }), cross(1590, LY[3], [2, '不够', 0.3], { size: 70 }), stamp(1230, 840, '只有 2 种', [3, '两种'], { size: 58 })])
  })
  var L5 = [[4, 0], [3, 1], [2, 2]]
  S.push({
    tag: '第三样 | 你来试',
    beats: [
      B('你来试：4 个苹果，2 个梨，任意拿 4 个，', '你来试：四个苹果，两个梨，任意拿四个，', ASK),
      B('会有几种不同的结果？', '会有几种不同的结果？', Q5),
      B('苹果从多到少：4 个苹果；', '按苹果从多到少列：四个苹果；'),
      B('3 个苹果，1 个梨；2 个苹果，2 个梨；', '三个苹果，一个梨；两个苹果，两个梨；'),
      B('1 个苹果，要配 3 个梨？梨不够，停！', '一个苹果，要配三个梨？梨不够，停！', UP),
      B('一共 **3** 种！', '一共三种！', HIT)
    ],
    els: [lbl(960, 265, '任意拿 4 个，有几种结果？', RED, [0, '任意'], { size: 58 }), slot('q13', 1690, 470, [1, 0]), think([1, '结果', 0.5], 'q13')].concat(
      [0, 1, 2, 3].map(function (i) { return item('apple', 200 + i * 115, 430, 110, [0, '四个', i * 0.08]) }), [item('pear', 315, 580, 116, [0, '两个']), item('pear', 430, 580, 116, [0, '两个', 0.1])],
      lines(4, ['a', 'p'], L5, 900, [[2, '四个'], [3, 0], [3, '两个苹果']], { s: 88 }), L5.map(function (l, i) { return lbl(1330, LY[i], said(l, '苹果', '梨'), INK, [[2, '四个'], [3, 0], [3, '两个苹果']][i], { size: 48 }) }),
      [lbl(1130, LY[3], '1 个苹果，3 个梨', GREY, [4, 0], { size: 50 }), cross(1390, LY[3], [4, '不够'], { size: 66 }), stamp(1690, 640, '3 种', [5, 0]), fill('q13', [5, '三种'], '3')])
  })

  /* ---------- 挑战 ---------- */
  var L6 = [[3, 0], [2, 1], [1, 2]]
  S.push({
    tag: '挑战 | 合起来用',
    beats: [
      B('3 个红球，2 个蓝球，任意拿 3 个。', '三个红球，两个蓝球，任意拿三个。', ASK),
      B('有几种结果？里面一定有红球吗？', '第一问，有几种结果？第二问，拿出来的，一定有红球吗？', Q5),
      B('按红球列：3 个红；2 红 1 蓝；1 红 2 蓝；', '按红球从多到少列：三个红；两个红，一个蓝；一个红，两个蓝；'),
      B('3 个蓝？蓝球不够！所以是 **3** 种。', '三个蓝？蓝球不够！所以是三种。', { pause: 0.4 }),
      B('看，每一种里面，都有红球！', '再看，每一种里面都有红球！', UP),
      B('全都有，那就是**一定**！', '全都有，那就是一定！', HIT)
    ],
    els: bag(400, 560, 420, 500, ['r', 'b', 'r', 'b', 'r'], 3, 110, 0).concat([lbl(400, 860, '任意拿 3 个', INK, [0, '任意'], { size: 50 }),
      lbl(980, 260, '① 有几种结果？', BLUE, [1, 0], { size: 56 }), lbl(1500, 260, '② 一定有红球吗？', RED, [1, '第二问'], { size: 56 }), think([1, '红球', 0.6])],
      res(rep({ r: 3 }), 940, LY[0], 88, [2, '三个红'], { glow: [4, '每一种'] }), res(['r', 'r'], 890.7, LY[1], 88, [2, '两个红'], { glow: [4, '每一种', 0.2] }), res(['b'], 1038.5, LY[1], 88, [2, '一个蓝']), res(['r'], 841.4, LY[2], 88, [2, '一个红'], { glow: [4, '每一种', 0.4] }), res(['b', 'b'], 989.3, LY[2], 88, [2, '两个蓝']),
      L6.map(function (l, i) { return check(1240, LY[i], [4, '都有', i * 0.2]) }),
      res(['b', 'b', 'b'], 940, LY[3], 88, [3, 0], { dim: [3, '不够'] }), [cross(1160, LY[3], [3, '不够'], { size: 70 }), stamp(980, 845, '3 种', [3, '三种']), stamp(1540, 540, '一定！', [5, '一定'], { size: 84 })])
  })

  S.push({
    tag: '记住口诀',
    beats: [
      B('全是就是一定，没有就是不可能；', '口诀：全是就是一定，没有就是不可能；', { rate: '-15%' }),
      B('有一些，就是可能；', '有一些，就是可能；', { rate: '-15%' }),
      B('多的可能大，少的可能小；', '多的可能性大，少的可能性小；', { rate: '-15%' }),
      B('拿几个，就按顺序列。', '拿几个，就按顺序列。', { rate: '-15%', pause: 0.6 })
    ],
    els: [
      { t: 'paper', x: 960, y: 500, w: 1500, h: 620, at: 0 },
      { t: 'chant', x: 960, y: 310, s: '全是就是一定，没有就是不可能；', color: BLUE, size: 66, at: [0, '全是'] },
      { t: 'chant', x: 960, y: 440, s: '有一些，就是可能；', color: ORANGE, size: 66, at: 1 },
      { t: 'chant', x: 960, y: 570, s: '多的可能大，少的可能小；', color: RED, size: 66, at: 2 },
      { t: 'chant', x: 960, y: 700, s: '拿几个，就按顺序列。', color: GREEN, size: 66, at: 3 }
    ]
  })
  function sock(c) { return '<path d="M44 8 L104 8 L104 96 Q106 112 124 122 L160 142 Q182 156 172 178 Q162 196 138 190 L62 164 Q40 156 42 128 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="6" stroke-linejoin="round"/><path d="M42 34 L106 34" stroke="' + INK + '" stroke-width="5"/><path d="M42 21 L106 21" stroke="#fff" stroke-width="7" opacity="0.7"/>' }
  S.push({
    tag: '今天学会了',
    beats: [
      B('三样都学会了！', '三样都学会了！', UP),
      B('想一想：袋子里有 3 只红袜子、1 只蓝袜子，', '想一想：袋子里有三只~红袜子，一只~蓝袜子，', ASK),
      B('闭着眼睛拿，至少拿几只，', '闭着眼睛拿，至少要拿几只~，', ASK),
      B('才能保证有一双颜色一样的？', '才能保证有一双颜色一样的？', { rate: '-6%', pause: 1 }),
      B('快去练习纸上试试吧！', '快去练习纸上试试吧！')
    ],
    els: mapEls(0, true).map(function (e) { e.out = [1, 0]; return e }).concat(
      MX.map(function (x) { return check(x + 210, 690, 0, { sfx: false, out: [1, 0] }) }),
      ['#e8574a', '#e8574a', '#e8574a', '#5b95d6'].map(function (c, i) { return svg(600 + i * 240, 370, 190, 200, sock(c), i < 3 ? [1, '三', i * 0.1] : [1, '一只'], { anim: 'pop' }) }),
      [lbl(960, 545, '至少拿几只，', INK, [2, '至少'], { size: 62 }), lbl(960, 645, '才能保证有一双颜色一样的？', RED, [3, 0], { size: 62 }), { t: 'tape', x: 960, y: 800, s: '快去练习纸上试试吧！', size: 56, at: [4, 0] }])
  })
  function mapScene(n) {
    var e = mapEls(0, true)
    e.movs.forEach(function (m, k) { if (k === n - 1) m.glow = [0, 0.5]; if (k >= n) { m.dim = 0; e.sits[k].dim = 0 } })
    for (var k = 0; k < n; k++) e.push(check(MX[k] + 210, 690, k === n - 1 ? [0, 0.5] : 0, { sfx: k === n - 1 ? undefined : false }))
    var t = [
      ['第一样分清了！可都是「可能」，机会一样大吗？', '第一样分清了！可都是可能，机会一样大吗？'],
      ['第二样也学会了！要是一次拿好几个呢？', '第二样也学会了！要是一次拿好几个呢？'],
      ['三样都学会了！来个挑战！', '三样都学会了！来个挑战！']
    ][n - 1]
    return { tag: '可能性 | 学到哪了', beats: [B(t[0], t[1], { pitch: '+5Hz', pause: 0.4 })], els: e }
  }
  /* 0 开场 1 想一想 2 地图 | 3 4 5 6 试 | 7 8 9 试 | 10 11 12 试 | 13 挑战 14 口诀 15 结尾 */
  S.splice(13, 0, mapScene(3))
  S.splice(10, 0, mapScene(2))
  S.splice(7, 0, mapScene(1))

  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 计数与枚举 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 265, s: '可能性', size: 124, at: 0 },
      { t: 'txt', x: 960, y: 405, s: '一定 · 可能 · 不可能', size: 60, color: RED, font: 'kl', at: 0 },
      pie(960, 660, 165, P1, 0), needle(960, 660, 82, 30, 0),
      lbl(960, 875, '10 个红球 1 个黄球，一定摸到红球吗？', BLUE, 0, { size: 54 })
    ].concat(bag(400, 630, 350, 400, Q1, 4, 72, 0), bag(1520, 630, 350, 400, ['r', 'b', 'y', 'b', 'r', 'y', 'b', 'r'], 3, 84, 0))
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
