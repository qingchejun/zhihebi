/* 一上 等量代换 · 讲解视频分镜（重做，2026-12-23，method 两招，配新版讲解页）
 * 第一招 一个换几个（大换小、倒着换）；第二招 一层一层换（没有一句话能直接换，兔是桥）。
 * 例题数都在题库里：one:fwd:3,2=6、one:back:3,4=4、one:fwd:4,3=12、two:fwd:2,3,1=6、two:fwd:4,2,1=8、two:back:2,3,2=2。 */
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
  var NAME = '等量代换'
  /* 天平：托盘面在 y − 15s，托盘中心 x ± w/2·s；tilt 负 = 左沉 */
  function bal(B, at, o) { o = o || {}; return { t: 'balance', id: B.id, x: B.x, y: B.y, w: B.w, scale: B.s, at: at, out: o.out, tilt: o.tilt } }
  function pan(B, side, k, n, size, at, o) {
    o = o || {}
    var cx = B.x + (side === 'L' ? -1 : 1) * B.w / 2 * B.s, py = B.y - 15 * B.s, a = []
    for (var i = 0; i < n; i++) {
      var r = Math.floor(i / 3), inRow = Math.min(3, n - r * 3)
      a.push({ t: 'item', k: k, x: cx + (i % 3 - (inRow - 1) / 2) * size * 0.9, y: py - size / 2 + 6 * B.s - r * size * 0.82, size: size, at: add(at, i * 0.12), out: o.out, glow: o.glow, on: [B.id, side], overlapOk: true })
    }
    return a
  }
  var DR = {
    star: '<path d="M50 6 L62 36 L94 38 L69 59 L78 92 L50 73 L22 92 L31 59 L6 38 L38 36Z" fill="#f5cf4a" stroke="#2b2420" stroke-width="5" stroke-linejoin="round"/>',
    rose: '<path d="M50 56 L50 96 M50 80 C62 66 72 70 74 76 C66 84 58 84 50 80" fill="#7cc46f" stroke="#3d7a45" stroke-width="5" stroke-linejoin="round"/>' + [0, 72, 144, 216, 288].map(function (d) { return '<circle cx="50" cy="19" r="13" transform="rotate(' + d + ' 50 36)" fill="#e8574a" stroke="#2b2420" stroke-width="4"/>' }).join('') + '<circle cx="50" cy="36" r="9" fill="#f5cf4a" stroke="#2b2420" stroke-width="4"/>',
    prize: '<rect x="5" y="18" width="90" height="64" rx="5" fill="#fff3d6" stroke="#2b2420" stroke-width="5"/><rect x="13" y="26" width="74" height="48" rx="2" fill="none" stroke="#e09a2b" stroke-width="3.5"/><text x="50" y="59" font-family="KL" font-size="26" text-anchor="middle" fill="#d9443a">奖状</text>'
  }
  function draw(k, x, y, s, at, o) { return svg(x, y, s, s, '<g transform="scale(' + s / 100 + ')">' + DR[k] + '</g>', at, Object.assign({ anim: 'pop' }, o || {})) }

  var B0 = { id: 'b0', x: 960, y: 760, w: 600, s: 0.95 }
  S.push({ tag: null,
    beats: [B('小朋友，你好！', UP), B('今天，我们来学等量代换！', { pause: 0.4 })],
    els: title('比较与代换', '等量代换', 130).concat([bal(B0, [1, 0])], pan(B0, 'L', 'melon', 1, 140, [1, 0.2]), pan(B0, 'R', 'apple', 3, 78, [1, 0.3])) })

  var B1 = { id: 'b1', x: 960, y: 570, w: 700, s: 1.1 }
  S.push({ tag: '先想一想',
    beats: [
      B('天平左边 1 个西瓜，右边 3 个苹果，平了！', '天平左边，放一个西瓜，右边放三个苹果，平了！'),
      B('把西瓜拿走，换上 3 个苹果，还平吗？', '把西瓜拿走，换上三个苹果，天平，还平吗？', { rate: '-6%', pause: 1.2 }),
      B('还平！一样重的东西，可以互相换！', '还平！一样重的东西，可以互相换！', { pitch: '+8Hz' }),
      B('这就叫，等量代换。', { pause: 0.5 })],
    els: [bal(B1, 0, { tilt: [[null, 0], [[0, '一个西瓜'], -12], [[0, '三个苹果'], 0], [[1, '拿走'], 12], [[1, '三个苹果'], 0]] })].concat(
      pan(B1, 'L', 'melon', 1, 170, [0, '一个西瓜'], { out: [1, '拿走'] }), pan(B1, 'R', 'apple', 3, 90, [0, '三个苹果']), pan(B1, 'L', 'apple', 3, 90, [1, '三个苹果']), [
      stamp(960, 250, '平了！', [0, '平了'], { size: 60, out: [1, 0] }), stamp(960, 250, '还平！', [2, 0], { size: 60 }), lbl(960, 760, '一样重，就能互相换', RED, [2, '一样重'], { size: 66 }), { t: 'tape', x: 960, y: 860, s: '等量代换', size: 54, at: [3, '等量'] }]) })

  var M = { x: [560, 1360], w: 560, top: '找能换的那句话', sit: ['一句话就能换', '中间隔了一样'], mov: ['① 一个换几个', '② 一层一层换'] }
  S.push({ tag: '今天学什么', beats: [B('一句话就能换：第一招，一个换几个；'), B('中间隔了一样：第二招，一层一层换。', { pause: 0.4 })], els: mapEls(M, 0, false) })

  var X2 = [600, 1120]
  S.push({ tag: '第一招 | 一个换几个',
    beats: [
      B('第一招：一个换几个！', UP),
      B('1 个西瓜换 3 个苹果，2 个西瓜换几个？', '一个西瓜，换三个苹果，两个西瓜，换几个苹果？', ASK),
      B('有几个西瓜，就换几回。第 1 个，换！', '有几个西瓜，就换几回。第一个，换！'),
      B('第 2 个，也换！', '第二个，也换！'),
      B('3 + 3 = 6，换 **6** 个苹果！', '三加三，等于六，换六个苹果！', HIT)],
    els: [lbl(960, 225, '1 个西瓜 = 3 个苹果', RED, [0, 0.2], { size: 60 }), slot('q3', 1620, 380, [1, '几个苹果']), lbl(1620, 490, '个苹果', GREY, [1, '几个苹果'], { size: 46 }), num(860, 820, '3 + 3 = 6', INK, [4, '三加'], 80), stamp(1400, 815, '6 个苹果', [4, '换六'], { size: 64 }), fill('q3', [4, '换六'], '6')].concat(
      X2.map(function (x, i) { return item('melon', x, 385, 180, [1, i ? '两个西瓜' : '一个西瓜'], { glow: [2 + i, i ? 0 : '第一个'] }) }), X2.map(function (x, i) { return varrow(x, 485, 575, BLUE, [2 + i, i ? '也换' : '第一个']) }),
      X2.reduce(function (a, x, i) { return a.concat(row('apple', 3, x - 105, 105, 650, 100, [2 + i, i ? '也换' : '第一个', 0.3], 0.12), [loop(x, 650, 350, 140, BLUE, [2 + i, i ? '也换' : '第一个', 0.8])]) }, [])) })

  var A12 = function (i) { return 300 + i * 112 + Math.floor(i / 3) * 24 }, CN4 = ['一，', '二，', '三，#2', '四。']
  S.push({ tag: '第一招 | 倒着换',
    beats: [
      B('倒过来：12 个苹果，换几个西瓜？', '倒^过来：十二个苹果，换几个西瓜？', ASK),
      B('苹果是小的，3 个才换 1 个西瓜。', '苹果是小的，三个苹果，才换一个西瓜。'),
      B('3 个一圈：1、2、3、4。', '三个一圈：一，二，三，四。'),
      B('12 里面有 4 个 3，换 **4** 个西瓜！', '十二里面，有四个三，换四个西瓜！', HIT),
      B('小心！小的换大的，可不能越加越多！', '小心！小的换大的，可不能，越加越多！', { pitch: '+5Hz', pause: 0.5 })],
    els: [lbl(960, 225, '1 个西瓜 = 3 个苹果', RED, [0, 0.2], { size: 60 }), lbl(960, 560, '12 个苹果，换几个西瓜？', INK, [0, '换几'], { size: 62, out: [2, 0] }), stamp(960, 740, '4 个西瓜', [3, '换四'], { size: 64 }), node(960, 845, 980, '大换小：加起来　小换大：看有几个几', RED, [4, '小的'], { size: 48 })].concat(
      Array.from({ length: 12 }, function (_, i) { return item('apple', A12(i), 390, 100, [0, '十二个', i * 0.05]) }),
      [0, 1, 2, 3].reduce(function (a, g) { var x = A12(g * 3 + 1), at = [2, 0.95 + g * 0.42]; return a.concat([loop(x, 390, 345, 140, BLUE, at), varrow(x, 475, 535, BLUE, add(at, 0.2)), item('melon', x, 605, 130, add(at, 0.3), { glow: [3, '四个西瓜', g * 0.12] })]) }, [])) })

  var P3 = [400, 860, 1320]
  S.push({ tag: '第一招 | 你来试',
    beats: [
      B('你来试：1 个大南瓜和 4 个土豆一样重，', '你来试：一个大南瓜，和四个土豆一样重，', ASK),
      B('3 个大南瓜和几个土豆一样重？', '三个大南瓜，和几个土豆一样重？', Q5),
      B('大的换小的，有 3 个，就换 3 回：', '大的换小的，有三个，就换三回：'),
      B('4 + 4 + 4 = 12，**12** 个土豆！', '四加四加四，等于十二，十二个土豆！', HIT)],
    els: [lbl(860, 225, '1 个大南瓜 = 4 个土豆', RED, [0, '四个'], { size: 60 }), slot('q5', 1700, 370, [1, '几个']), lbl(1700, 480, '个土豆', GREY, [1, '几个'], { size: 46 }), think([1, '一样重', 0.5], 'q5'), num(740, 815, '4 + 4 + 4 = 12', INK, [3, 0], 78), stamp(1400, 815, '12 个土豆', [3, '十二个'], { size: 62 }), fill('q5', [3, '十二个'], '12')].concat(
      P3.map(function (x, i) { return item('pumpkin', x, 370, 160, i ? [1, i * 0.15] : [0, '大南瓜']) }),
      P3.reduce(function (a, x, i) { var at = [2, '就换', i * 0.4]; return a.concat([varrow(x, 465, 540, BLUE, at), loop(x, 620, 400, 124, BLUE, add(at, 0.5))], row('potato', 4, x - 138, 92, 620, 88, add(at, 0.2), 0.08)) }, [])) })

  S.push(mapScene(M, 1, '第一招会了！再看这道题。'))

  var BA = { id: 'ba', x: 540, y: 420, w: 560, s: 0.9 }, BB = { id: 'bb', x: 540, y: 770, w: 560, s: 0.9 }
  S.push({ tag: '第二招 | 换不动了',
    beats: [
      B('1 只猫和 2 只兔一样重，', '一只~猫，和两只~兔一样重，'),
      B('1 只兔和 3 只小鸡一样重。', '一只~兔，和三只~小鸡一样重。'),
      B('那 1 只猫，和几只小鸡一样重？', '那，一只~猫，和几只~小鸡一样重？', ASK),
      B('哎呀！没有一句话说，猫换几只小鸡！', '哎呀！没有一句话说，猫能换几只~小鸡！', { pitch: '+8Hz' }),
      B('一个换几个，换不动了！', { pitch: '+8Hz', pause: 0.6 })],
    els: [bal(BA, [0, 0]), bal(BB, [1, 0])].concat(pan(BA, 'L', 'cat', 1, 125, [0, 0.2]), pan(BA, 'R', 'rabbit', 2, 100, [0, '和两']), pan(BB, 'L', 'rabbit', 1, 100, [1, 0.2]), pan(BB, 'R', 'chick', 3, 78, [1, '和三']), [
      item('cat', 1190, 400, 170, [2, 0.2]), { t: 'harrow', x1: 1310, x2: 1510, y: 385, s: '', color: GREY, at: [2, '和几'] }, item('chick', 1640, 400, 140, [2, '小鸡']), num(1410, 300, '?', RED, [2, '和几'], 90), lbl(1410, 560, '没有这句话！', ORANGE, [3, '没有'], { size: 60 }), stamp(1410, 710, '换不动了！', [4, '换不动'], { size: 62 })]) })

  var R2 = [560, 1160]
  S.push({ tag: '第二招 | 找到中间的桥',
    beats: [
      B('第二招：一层一层换！', UP),
      B('两句话里都有兔，兔就是一座桥！', '两句话里都有兔，兔，就是一座桥！', UP),
      B('第一层：1 只猫，换 2 只兔；', '第一层：一只~猫，换两只~兔；'),
      B('第二层：每只兔，再换 3 只小鸡；', '第二层：每一只~兔，再换三只~小鸡；'),
      B('3 + 3 = 6，1 只猫换 **6** 只小鸡！', '三加三，等于六，一只~猫，换六只~小鸡！', HIT)],
    els: [lbl(1560, 215, '1 猫 = 2 兔', RED, [0, 0.3], { size: 52 }), lbl(1560, 290, '1 兔 = 3 小鸡', RED, [0, 0.5], { size: 52 }), item('cat', 860, 260, 160, [1, 0]),
      { t: 'tape', x: 860, y: 490, s: '兔 = 桥', size: 48, at: [1, '一座桥'] }, num(760, 825, '3 + 3 = 6', INK, [4, '三加'], 80), stamp(1320, 820, '6 只小鸡', [4, '换六'], { size: 64 })].concat(
      R2.map(function (x, i) { return line(860 + (i ? 60 : -60), 340, x + (i ? -30 : 30), 420, [2, '兔', i * 0.2 - 0.2], { color: BLUE, sw: 7 }) }), R2.map(function (x, i) { return item('rabbit', x, 490, 140, [2, '兔', i * 0.2], { glow: [3, 0.1 + i * 0.3] }) }), R2.map(function (x, i) { return varrow(x, 570, 625, RED, [3, '再换', i * 0.5]) }),
      R2.reduce(function (a, x, i) { return a.concat(row('chick', 3, x - 105, 105, 695, 98, [3, '再换', 0.2 + i * 0.5], 0.1), [loop(x, 695, 350, 130, RED, [3, '再换', 0.7 + i * 0.5])]) }, [])) })
  S.push({ tag: '第二招 | 小心',
    beats: [
      B('小心！2 加 3，是 5 只小鸡吗？', '小心！二加三，是五只~小鸡吗？', ASK),
      B('不对！2 是兔，3 是小鸡，不能加！', '不对！二，是兔，三，是小鸡，不能加在一起！', UP),
      B('2 只兔，每只都要换 3 只小鸡。', '两只~兔，每一只~，都要换三只~小鸡。', { pause: 0.5 })],
    els: [num(960, 260, '2 + 3 = 5', INK, [0, '二加'], 100), cross(1310, 260, [1, 0], { size: 110 })].concat(row('rabbit', 2, 480, 150, 450, 140, [1, '是兔']), row('chick', 3, 1170, 130, 450, 120, [1, '是小']), [
      lbl(555, 570, '2 只兔', BLUE, [1, '是兔'], { size: 54 }), lbl(1300, 570, '3 只小鸡', ORANGE, [1, '是小'], { size: 54 }), num(960, 720, '3 + 3 = 6', INK, [2, '都要'], 90), check(1290, 720, [2, '都要', 0.4]), lbl(960, 835, '每只兔，都要换 3 只', RED, [2, '都要'], { size: 58 })]) })
  var R4 = [260, 620, 980, 1340]
  S.push({ tag: '第二招 | 你来试',
    beats: [
      B('你来试：1 个西瓜和 4 个梨一样重，', '你来试：一个西瓜，和四个梨一样重，', ASK),
      B('1 个梨和 2 个橘子一样重。', '一个梨，和两个橘子一样重。', ASK),
      B('1 个西瓜和几个橘子一样重？', '一个西瓜，和几个橘子一样重？', Q5),
      B('梨是桥！西瓜先换 4 个梨，', '梨是桥！西瓜，先换四个梨，', UP),
      B('每个梨，再换 2 个橘子：', '每个梨，再换两个橘子：'),
      B('2 + 2 + 2 + 2 = 8，**8** 个橘子！', '二加二加二加二，等于八，八个橘子！', HIT)],
    els: [lbl(1080, 215, '1 个西瓜 = 4 个梨', INK, [0, '四个梨'], { size: 58 }), lbl(1080, 300, '1 个梨 = 2 个橘子', INK, [1, '两个'], { size: 58 }), item('melon', 700, 260, 160, [0, '一个西瓜']), slot('q10', 1700, 270, [2, '几个']), lbl(1700, 380, '个橘子', GREY, [2, '几个'], { size: 46 }), think([2, '一样重', 0.5], 'q10'),
      num(700, 820, '2 + 2 + 2 + 2 = 8', INK, [5, 0], 78), stamp(1400, 815, '8 个橘子', [5, '八个'], { size: 64 }), fill('q10', [5, '八个'], '8')].concat(
      R4.map(function (x, i) { return item('pear', x, 465, 130, [3, '四个梨', i * 0.12]) }), R4.map(function (x, i) { return varrow(x, 540, 600, RED, [4, '再换', i * 0.3]) }), R4.reduce(function (a, x, i) { return a.concat(row('orange', 2, x - 50, 100, 670, 95, [4, '再换', 0.2 + i * 0.3], 0.1)) }, [])) })

  S.push(mapScene(M, 2, '两招都学会了！来个挑战！'))

  var F12 = function (i) { return 230 + i * 104 + Math.floor(i / 3) * 20 }, SX = [0, 1, 2, 3].map(function (g) { return F12(g * 3 + 1) })
  S.push({ tag: '挑战 | 这次用哪一招？',
    beats: [
      B('挑战：3 朵小红花，换 1 颗星星；', '挑战：三朵小红花，换一颗星星；', ASK),
      B('2 颗星星，换 1 张奖状。', '两颗星星，换一张奖状。', ASK),
      B('12 朵小红花，能换几张奖状？', '十二朵小红花，能换几张奖状？', Q5),
      B('用第二招！星星是桥，一层一层换。', '用第二招！星星是桥，一层一层换。', UP),
      B('3 朵一圈，换成 4 颗星星；', '三朵一圈，换成四颗星星；'),
      B('2 颗一圈，换 **2** 张奖状！', '两颗一圈，换两张奖状！', HIT)],
    els: [lbl(560, 215, '3 朵小红花 = 1 颗星星', INK, [0, '三朵'], { size: 54 }), lbl(1240, 215, '2 颗星星 = 1 张奖状', INK, [1, 0], { size: 54 }), slot('q12', 1740, 360, [2, '几张']), lbl(1740, 470, '张奖状', GREY, [2, '几张'], { size: 46 }), think([2, '奖状', 0.5], 'q12'), stamp(1740, 700, '2 张奖状', [5, '换两'], { size: 54 }), fill('q12', [5, '换两'], '2')].concat(
      Array.from({ length: 12 }, function (_, i) { return draw('rose', F12(i), 350, 100, [2, i * 0.05]) }), SX.reduce(function (a, x, g) { return a.concat([loop(x, 350, 324, 134, RED, [4, g * 0.25]), varrow(x, 430, 485, RED, [4, '换成', g * 0.15]), draw('star', x, 550, 110, [4, '换成', 0.15 + g * 0.15])]) }, []),
      [0, 1].reduce(function (a, g) { var x = (SX[g * 2] + SX[g * 2 + 1]) / 2; return a.concat([loop(x, 550, 520, 134, BLUE, [5, g * 0.25]), varrow(x, 628, 685, BLUE, [5, '换两', g * 0.15 - 0.2]), draw('prize', x, 780, 170, [5, '换两', g * 0.15])]) }, [])) })

  S.push(chantScene([['一个换几个，先要看清楚；', '口诀：一个换几个，先要看清楚；'], ['中间有座桥，一层一层换。', '中间，有座桥，一层，一层换。']]))

  S.push({ tag: '今天学会了',
    beats: [B('两招都学会了！', UP), B('想一想：1 只小狗换 2 只猫，', '想一想：一只~小狗，换两只~猫，', ASK), B('1 只猫换 2 只兔，1 只兔换 3 只小鸡。', '一只~猫，换两只~兔，一只~兔，换三只~小鸡。', ASK), B('1 只小狗，换几只小鸡？', '一只~小狗，换几只~小鸡？', { rate: '-6%', pause: 1.2 }), B('快去练习纸上试试吧！')],
    els: mapEls(M, 0, true).map(function (e) { e.out = [1, 0]; return e }).concat(M.x.map(function (x) { return check(x + 200, 700, 0, { sfx: false, out: [1, 0] }) }), [
      node(960, 280, 640, '1 只小狗 = 2 只猫', BLUE, [1, '小狗'], { size: 56 }), node(960, 420, 640, '1 只猫 = 2 只兔', ORANGE, [2, 0], { size: 56 }), node(960, 560, 640, '1 只兔 = 3 只小鸡', GREEN, [2, '小鸡', -1], { size: 56 }), item('cat', 1400, 280, 120, [1, '猫']), item('rabbit', 1400, 420, 120, [2, 0.6]), item('chick', 1400, 560, 110, [2, '小鸡']), lbl(960, 740, '1 只小狗 = ？只小鸡', RED, [3, 0], { size: 74 })]) })

  var BC = { id: 'bc', x: 960, y: 750, w: 640, s: 1 }
  S.cover = { tag: null, els: [
    { t: 'txt', x: 960, y: 130, s: '奥数 · 比较与代换 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
    { t: 'tape', x: 960, y: 280, s: '等量代换', size: 150, at: 0 },
    { t: 'txt', x: 960, y: 435, s: '一个换几个 · 一层一层换', size: 58, color: RED, font: 'kl', at: 0 }, bal(BC, 0)]
    .concat(pan(BC, 'L', 'melon', 1, 150, 0), pan(BC, 'R', 'apple', 3, 82, 0), [lbl(960, 930, '2 个西瓜，换几个苹果？', BLUE, 0, { size: 62 })]) }
  S.cover.els.forEach(function (e) { e.at = 0 })
  S.forEach(function (s) { if (s.tag) s.tag = s.tag.replace(/^课 /, NAME + ' ') })
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
