/* 一上 重叠问题 · 讲解视频分镜（重做，2026-12-23，method 两招，配新版讲解页）
 * 第一招 先加，再减一次（跳绳踢毽、粘纸条、三根粘两处）；第二招 比总数，找重叠（重叠几个题里没说，没得减了）。
 * 例题数：6+5−3=8、8+6−2=12、12+9−4=17、10+10+10−2−2=26、7+6−10=3、9+8−15=2、苹果 8 香蕉 7 都带 4 一共 11。
 * 帮手：bar() 一格一格的长条，seg3() 验算时三块上的数；人用 item 的 kid0～5。 */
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
  var NAME = '重叠问题', PB = '#cfe0f2', PR = '#f6d3cf', PG = '#e6ded0'
  function kid(i, x, y, size, at, o) { return item('kid' + (i % 6), x, y, size, at, o) }
  function bar(x0, y, n, u, fill, at, o) { o = o || {}; return { t: 'strip', x0: x0, y: y, w: n * u, h: o.h || 80, unit: o.plain ? 0 : u, fill: fill, s: o.s, size: o.size || 42, at: at, out: o.out, move: o.move, overlapOk: true } }
  function zone(x0, y, w, h, at, o) { o = o || {}; return { t: 'zone', x0: x0, y: y, w: w, h: h, at: at, out: o.out, glow: o.glow, overlapOk: true } }
  function badge(x, y, s, at) { return { t: 'badge', x: x, y: y, s: String(s), color: GREEN, at: at, overlapOk: true } }

  /* 0 开场 */
  S.push({ tag: null,
    beats: [B('小朋友，你好！', UP), B('今天，我们来学重叠问题！', { pause: 0.4 })],
    els: title('计数与枚举', '重叠问题', 130).concat([loop(820, 660, 460, 330, BLUE, [1, 0]), loop(1100, 660, 460, 330, RED, [1, 0.3]), kid(0, 710, 660, 120, [1, 0.5]), kid(3, 960, 660, 130, [1, '重叠'], { glow: [1, '重叠', 0.3] }), kid(4, 1210, 660, 120, [1, 0.7])]) })

  /* 1 先想一想：举手 5 + 4 = 9，只有 7 人 */
  var KX = [480, 650, 820, 990, 1160, 1330, 1500], hb = ['一，', '二，', '三，', '四，', '五，'], hs = ['一，', '二，', '三，', '四，'], e1 = []
  KX.forEach(function (x, i) {
    var d = i < 5 ? [1, hb[i]] : null, s = i >= 3 ? [2, hs[i - 3]] : null
    e1.push(kid(i, x, 480, 150, [0, i * 0.08], { glow: d || s, glow2: d && s ? s : undefined }))
    if (d) e1.push(num(x, 350, String(i + 1), BLUE, d, 64))
    if (s) e1.push(num(x, 612, String(i - 2), RED, s, 64))
  })
  S.push({ tag: '先想一想',
    beats: [
      B('参加画画的，举手！', '参加画画的，举手！'),
      B('1、2、3、4、5，有 5 人。', '一，二，三，四，五，有五人。'),
      B('唱歌的举手！1、2、3、4，有 4 人。', '参加唱歌的，举手！一，二，三，四，有四人。'),
      B('5 + 4 = 9。可是，这里只有 7 个人！', '五加四，等于九。可是，这里只有七个人！', { pitch: '+8Hz', pause: 0.5 }),
      B('原来，这两个小朋友，举了两次手，', '原来，这两个小朋友，举了两次手，'),
      B('被数了两次！', '被数^了两次！', UP),
      B('两组里都有的，就叫重叠。', { pause: 0.4 })],
    els: e1.concat([lbl(320, 350, '画画', BLUE, [0, 0.2], { size: 54 }), lbl(320, 612, '唱歌', RED, [2, 0.1], { size: 54 }), num(720, 790, '5 + 4 = 9', INK, [3, '五加'], 84, { out: [5, 0] }), stamp(1230, 790, '只有 7 人！', [3, '只有'], { size: 62, out: [5, 0] }),
      loop(1075, 480, 350, 430, ORANGE, [4, '这两个']), lbl(1075, 790, '数了 2 次', ORANGE, [5, 0], { size: 72, out: [6, 0] }), { t: 'tape', x: 1075, y: 800, s: '重叠', size: 72, at: [6, '重叠'] }]) })

  /* 2 地图 */
  var M = { x: [560, 1360], w: 600, top: '有重叠吗？', sit: ['知道重叠，问一共', '知道一共，问重叠'], mov: ['① 先加，再减一次', '② 比总数，找重叠'] }
  S.push({ tag: '今天学什么', beats: [B('知道重叠，问一共：先加，再减一次；', '知道重叠，问一共：第一招，先加，再减一次；'), B('知道一共，问重叠：比总数，找重叠。', '知道一共，问重叠：第二招，比总数，找重叠。', { pause: 0.4 })], els: mapEls(M, 0, false) })

  /* 3 第一招：跳绳 6、踢毽 5、都参加 3 */
  var L3 = [[560, 420], [690, 490], [570, 560]], M3 = [[960, 390], [960, 490], [960, 590]], R3 = [[1290, 420], [1290, 570]]
  function venn(at1, at2) { return [loop(790, 490, 720, 450, BLUE, at1), loop(1130, 490, 720, 450, RED, at2)] }
  function crowd(a, b, c, o) {
    o = o || {}
    return L3.map(function (p, i) { return kid(i, p[0], p[1], 96, add(a, i * 0.12), { glow: o.l && add(o.l, i * 0.15) }) })
      .concat(M3.map(function (p, i) { return kid(i + 3, p[0], p[1], 96, add(c, i * 0.15), { glow: o.m && add(o.m, i * 0.15), glow2: o.m2 && add(o.m2, i * 0.15) }) }))
      .concat(R3.map(function (p, i) { return kid(i + 1, p[0], p[1], 96, add(b, i * 0.12), { glow: o.r && add(o.r, i * 0.15) }) }))
  }
  S.push({ tag: '第一招 | 先加，再减一次',
    beats: [
      B('第一招：先加，再减一次！', UP),
      B('跳绳的有 6 人，踢毽的有 5 人，', '参加跳绳的，有六人，参加踢毽的，有五人，'),
      B('两样都参加的有 3 人。', '两样都参加的，有三人。'),
      B('参加活动的，一共有几人？', '参加活动的，一共有几人？', ASK),
      B('先加：6 + 5 = 11。', '先加：六加五，等于十一。'),
      B('可是，中间的 3 人，被数了两次！', '可是，中间的三人，被数^了两次！', UP),
      B('再减一次：11 − 3 = 8，一共 **8** 人！', '再减一次：十一减三，等于八，一共八人！', HIT)],
    els: venn([1, 0.2], [1, '踢毽']).concat([lbl(960, 440, '先加，再减一次', BLUE, [0, 0.2], { size: 100, out: [1, 0] })], crowd([1, '六人'], [1, '五人'], [2, '三人'], { m: [5, '中间'] })).concat([
      lbl(620, 215, '跳绳 6 人', BLUE, [1, 0.2], { size: 58 }), lbl(1300, 215, '踢毽 5 人', RED, [1, '踢毽'], { size: 58 }), lbl(960, 215, '都参加 3 人', ORANGE, [2, 0.1], { size: 54 }),
      slot('q3', 1690, 420, [3, '几人']), lbl(1690, 530, '人', GREY, [3, '几人'], { size: 48 }), num(560, 815, '6 + 5 = 11', INK, [4, '六加'], 80), num(1090, 815, '11 − 3 = 8', RED, [6, '十一减'], 80), stamp(1570, 810, '一共 8 人', [6, '一共八'], { size: 62 }), fill('q3', [6, '一共八'], '8')]) })
  S.push({ tag: '第一招 | 分三块，验一验',
    beats: [
      B('对不对？分成三块，数一数。', '对不对？分成三块，数^一数^。'),
      B('只跳绳的 3 人，都参加的 3 人，', '只跳绳的，三人，都参加的，三人，'),
      B('只踢毽的 2 人：3 + 3 + 2 = 8，对啦！', '只踢毽的，两人：三加三加二，等于八，对啦！', HIT),
      B('小心！跳绳的 6 人里，已经有中间的 3 人。', '小心！跳绳的六人里，已经有中间这三人了。', { pitch: '+5Hz', pause: 0.5 })],
    els: venn(0, [0, 0.1]).concat(crowd(0, 0, 0, { l: [1, '只跳绳'], m: [1, '都参加'], r: [2, '两人'], m2: [3, '中间'] })).concat([
      lbl(620, 215, '跳绳 6 人', BLUE, 0, { size: 58, glow: [3, '跳绳'] }), lbl(1300, 215, '踢毽 5 人', RED, 0, { size: 58 }),
      badge(440, 490, 3, [1, '只跳绳']), badge(960, 260, 3, [1, '都参加']), badge(1420, 490, 2, [2, '两人']), num(960, 815, '3 + 3 + 2 = 8', INK, [2, '三加'], 84), check(1330, 805, [2, '对啦'])]) })

  /* 5 粘纸条 8 + 6，重叠 2（1 厘米 = 95px） */
  var C = 95, AX = 390, AY = 330, BY = 425, BX = AX + 6 * C
  S.push({ tag: '第一招 | 粘纸条',
    beats: [
      B('粘纸条，也有重叠！', '粘^纸条，也有重叠！', UP),
      B('一根 8 厘米，一根 6 厘米，', '一根，八厘米，一根，六厘米，'),
      B('粘在一起，重叠了 2 厘米。', '粘^在一起，重叠了两厘米。'),
      B('粘好以后，一共长几厘米？', '粘^好以后，一共长^几厘米？', ASK),
      B('重叠的这一段，两根里都有，算了两次。', '重叠的这一段，两根里都有，算了两次。'),
      B('先加：8 + 6 = 14，再减一次：14 − 2 = 12。', '先加：八加六，等于十四，再减一次：十四减二，等于十二。'),
      B('一共 **12** 厘米！', '一共十二厘米！', HIT)],
    els: [bar(AX, AY, 8, C, PB, [1, 0.1]), lbl(AX + 3 * C, AY - 80, '8 厘米', BLUE, [1, '八厘米'], { size: 54 }), bar(BX, BY, 6, C, PR, [1, '六厘米', -0.3], { move: [[2, 0.2], 190, 130] }), lbl(BX + 4 * C, BY + 82, '6 厘米', RED, [1, '六厘米'], { size: 54, move: [[2, 0.2], 190, 130] }),
      lbl(960, 240, '两根纸条，粘在一起', GREY, [0, 0.2], { size: 58, out: [1, 0] }), zone(BX - 6, (AY + BY) / 2, 2 * C + 12, BY - AY + 100, [2, '重叠了'], { glow: [4, '这一段'] }), lbl(BX + C, AY - 80, '重叠 2', ORANGE, [2, '重叠了'], { size: 54 }),
      slot('q5', 1770, 370, [3, '一共']), lbl(1770, 480, '厘米', GREY, [3, '一共'], { size: 46 }), lbl(960, 640, '算了 2 次', ORANGE, [4, '算了'], { size: 60 }), num(600, 790, '8 + 6 = 14', INK, [5, '八加'], 80), num(1130, 790, '14 − 2 = 12', RED, [5, '十四减'], 80), stamp(1590, 785, '12 厘米', [6, 0.1], { size: 62 }), fill('q5', [6, 0.1], '12')] })

  /* 6 你来试 12 + 9 − 4 = 17（1 人 = 62px） */
  var U6 = 62, X6 = 420, Q6 = X6 + 8 * U6
  S.push({ tag: '第一招 | 你来试',
    beats: [
      B('你来试：踢足球的 12 人，打篮球的 9 人，', '你来试：踢足球的，有十二人，打篮球的，有九人，', ASK),
      B('两样都参加的 4 人。一共有几人？', '两样都参加的，有四人。一共有几人？', Q5),
      B('先加：12 + 9 = 21；', '先加：十二加九，等于二十一；'),
      B('4 人数了两次，减一次：21 − 4 = 17。', '四人被数^了两次，减一次：二十一减四，等于十七。'),
      B('一共 **17** 人，你做对了吗？', '一共十七人，你做对了吗？', HIT)],
    els: [bar(X6, 330, 12, U6, PB, [0, '足球']), lbl(X6 - 150, 330, '足球 12 人', BLUE, [0, '足球'], { size: 48 }), bar(Q6, 430, 9, U6, PR, [0, '篮球']), lbl(Q6 + 9 * U6 + 145, 430, '篮球 9 人', RED, [0, '篮球'], { size: 48 }),
      zone(Q6 - 6, 380, 4 * U6 + 12, 200, [1, '四人'], { glow: [3, 0.1] }), lbl(Q6 + 2 * U6, 230, '都参加 4 人', ORANGE, [1, '四人'], { size: 52 }), slot('q6', 1740, 590, [1, '几人']), lbl(1740, 700, '人', GREY, [1, '几人'], { size: 48 }), think([1, '几人', 0.6], 'q6'),
      num(560, 640, '12 + 9 = 21', INK, [2, '十二加'], 80), num(1130, 640, '21 − 4 = 17', RED, [3, '二十一减'], 80), stamp(960, 800, '一共 17 人', [4, 0.1], { size: 66 }), fill('q6', [4, 0.1], '17')] })

  /* 7 小心：三根粘两处 */
  var W7 = 480, O7 = 96, X7 = 240, P7 = [0, 1, 2].map(function (i) { return X7 + i * (W7 - O7) })
  S.push({ tag: '第一招 | 小心',
    beats: [
      B('小心！三根纸条，每根 10 厘米，', '小心！三根纸条，每根十厘米，', UP),
      B('一根接一根粘，每处重叠 2 厘米。', '一根接一根，粘^起来，每个地方，都重叠两厘米。'),
      B('要减几次？看粘了几处：1、2，两处！', '要减几次？看有几个重叠：一，二，两个！', { rate: '-6%' }),
      B('先加：10 + 10 + 10 = 30；', '先加：十加十加十，等于三十；'),
      B('减两次：30 − 2 − 2 = 26，**26** 厘米！', '减两次：三十减二，再减二，等于二十六，二十六厘米！', HIT)],
    els: P7.map(function (x, i) { return { t: 'strip', x0: x, y: i === 1 ? 445 : 350, w: W7, h: 80, unit: W7 / 10, fill: [PB, PR, PB][i], at: [0, '三根', i * 0.25], move: [[1, 0.2], (i - 1) * 100, 0], overlapOk: true } }).concat(
      P7.map(function (x, i) { return lbl(x + W7 / 2, i === 1 ? 540 : 262, '10 厘米', [BLUE, RED, BLUE][i], [0, '十厘米', i * 0.15], { size: 50, move: [[1, 0.2], (i - 1) * 100, 0] }) }),
      [1, 2].reduce(function (a, i) { return a.concat([zone(P7[i] - 6, 397, O7 + 12, 200, [1, '重叠', i * 0.2], { glow: [2, i === 1 ? '一，' : '二，'] }), lbl(P7[i] + O7 / 2, 565, '2', ORANGE, [1, '重叠', i * 0.2], { font: 'num', size: 60 }), badge(P7[i] + O7 / 2, 262, i, [2, i === 1 ? '一，' : '二，'])]) }, []), [
        num(960, 690, '10 + 10 + 10 = 30', INK, [3, '十加'], 78), num(760, 820, '30 − 2 − 2 = 26', RED, [4, '三十减'], 82), stamp(1330, 815, '26 厘米', [4, '二十六厘'], { size: 64 })]) })

  S.push(mapScene(M, 1, '第一招会了！再看这道题。'))

  /* 9 冲突：画画 7、唱歌 6，一共 10 */
  var V = 84, X9 = 360
  function two(at1, at2, o) {
    o = o || {}
    return [bar(X9, 330, 7, V, PB, at1), lbl(X9 + 3.5 * V, 245, '画画 7 人', BLUE, at1, { size: 52 }), bar(X9 + 7 * V, 330, 6, V, PR, at2, { out: o.out, }), lbl(X9 + 10 * V, 245, '唱歌 6 人', RED, at2, { size: 52, out: o.out })]
  }
  S.push({ tag: '第二招 | 没法减了',
    beats: [
      B('画画 7 人，唱歌 6 人，一共只有 10 人。', '参加画画的，有七人，参加唱歌的，有六人，一共，只有十人。'),
      B('两样都参加的，有几人？', '两样都参加的，有几人？', ASK),
      B('先加：7 + 6 = 13。再减……减几呀？', '先加：七加六，等于十三。再减，减几呀？'),
      B('重叠几个，题里没说，没法减了！', '重叠几个，题里没说，没法减了！', { pitch: '+8Hz', pause: 0.6 })],
    els: two([0, '画画'], [0, '唱歌']).concat([bar(X9, 470, 10, V, PG, [0, '一共'], { plain: true, s: '一共 10 人' }), slot('q9', 1680, 400, [1, '几人']), lbl(1680, 510, '人', GREY, [1, '几人'], { size: 48 }), num(700, 680, '7 + 6 = 13', INK, [2, '七加'], 84), num(1220, 680, '13 − ?', RED, [2, '再减'], 84), stamp(960, 820, '没法减了！', [3, '没法'], { size: 66 })]) })

  /* 10 第二招：多出来 3 人 */
  S.push({ tag: '第二招 | 比总数，找重叠',
    beats: [
      B('第二招：比总数，找重叠！', '第二招：比总数，找重叠！', UP),
      B('明明只有 10 人，怎么加出了 13？', '明明只有十人，怎么，加出了十三？', ASK),
      B('多出来的，就是被数了两次的人！', '多出来的，就是被数^了两次的人！', UP),
      B('13 − 10 = 3，**3** 人两样都参加！', '十三减十，等于三，三人，两样都参加！', HIT),
      B('验一验：4 + 3 + 3 = 10，对啦！', '验一验：四加三，再加三，等于十，对啦！', { pause: 0.8 })],
    els: two(0, [0, 0.1], { out: [3, '三人'] }).concat([bar(X9 + 4 * V, 425, 6, V, PR, [3, '三人', 0.01], { move: [[3, '三人', 0.1], 3 * V, -95] }), bar(X9, 570, 10, V, PG, [0, 0.2], { plain: true, s: '一共 10 人' }),
      zone(X9 + 10 * V - 4, 330, 3 * V + 8, 110, [2, 0.1], { out: [3, '三人'], glow: [2, '两次'] }), lbl(X9 + 11.5 * V, 440, '多出 3 人', ORANGE, [2, 0.1], { size: 56, out: [3, '三人'] }), zone(X9 + 4 * V - 6, 377, 3 * V + 12, 196, [3, '两样']), lbl(X9 + 11.4 * V, 425, '唱歌 6 人', RED, [3, '两样'], { size: 50 }),
      num(600, 740, '7 + 6 = 13', INK, [1, '加出'], 80), num(1180, 740, '13 − 10 = 3', RED, [3, '十三减'], 80), stamp(1650, 735, '3 人', [3, '两样'], { size: 66 }),
      badge(X9 + 2 * V, 330, 4, [4, '四加']), badge(X9 + 5.5 * V, 377, 3, [4, '三，']), badge(X9 + 8.5 * V, 425, 3, [4, '再加']), num(890, 850, '4 + 3 + 3 = 10', GREEN, [4, '四加'], 66), check(1230, 845, [4, '对啦'])]) })

  /* 11 你来试：9 + 8 − 15 = 2（1 厘米 = 76px） */
  var K = 76, X11 = 270
  S.push({ tag: '第二招 | 你来试',
    beats: [
      B('你来试：两根纸条，9 厘米和 8 厘米，', '你来试：两根纸条，一根九厘米，一根八厘米，', ASK),
      B('粘好后，一共 15 厘米。重叠了几厘米？', '粘^好以后，一共十五厘米。重叠了几厘米？', Q5),
      B('先加：9 + 8 = 17。', '先加：九加八，等于十七。'),
      B('比 15 多了 2，重叠了 **2** 厘米！', '比十五，多了二，重叠了两厘米！', HIT)],
    els: [lbl(960, 205, '两根纸条，粘在一起', GREY, [0, 0.2], { size: 56 }), bar(X11, 310, 9, K, PB, [0, '九厘米', -0.2], { plain: true, s: '9 厘米' }), bar(X11, 425, 8, K, PR, [0, '八厘米', -0.2], { plain: true, s: '8 厘米', out: [2, 0] }), bar(X11, 550, 15, K, PG, [1, '一共'], { plain: true, s: '粘好后 15 厘米' }), slot('q11', 1740, 350, [1, '重叠']), lbl(1740, 460, '厘米', GREY, [1, '重叠'], { size: 46 }), think([1, '几厘米', 0.5], 'q11'),
      bar(X11 + 9 * K, 425, 8, K, PR, [2, 0.01], { plain: true, s: '8 厘米', move: [[2, '九加'], -9 * K, 0], out: [3, '重叠'] }), zone(X11 + 15 * K, 425, 2 * K, 110, [3, 0.1], { out: [3, '重叠'] }), bar(X11 + 7 * K, 385, 8, K, PR, [3, '重叠', 0.01], { plain: true, s: '8 厘米', move: [[3, '重叠', 0.1], 2 * K, 40] }), zone(X11 + 7 * K - 5, 348, 2 * K + 10, 180, [3, '重叠', 0.6]),
      num(600, 760, '9 + 8 = 17', INK, [2, '九加'], 80), num(1130, 760, '17 − 15 = 2', RED, [3, '多了'], 80), stamp(1600, 755, '2 厘米', [3, '重叠'], { size: 62 }), fill('q11', [3, '重叠'], '2')] })

  S.push(mapScene(M, 2, '两招都学会了！来个挑战！'))

  /* 13 挑战：同一组数，两种问法 */
  function panel(cx, color, at) { return svg(cx, 440, 820, 470, '<rect x="4" y="4" width="812" height="462" rx="26" fill="' + PAPER + '" stroke="' + color + '" stroke-width="5"/>', at) }
  S.push({ tag: '挑战 | 各用哪一招？',
    beats: [
      B('挑战：带苹果的 8 人，带香蕉的 7 人。', '挑战：带苹果的，有八人，带香蕉的，有七人。', ASK),
      B('左边：两样都带的 4 人，一共有几人？', '左边：两样都带的，有四人，一共有几人？', ASK),
      B('右边：一共 11 人，两样都带的有几人？', '右边：一共有十一人，两样都带的，有几人？', ASK),
      B('各用哪一招？', '两道题，各用哪一招？', Q5),
      B('先加：8 + 7 = 15，两边都一样。', '先加：八加七，等于十五，两边都一样。'),
      B('左边知道重叠，用第一招：15 − 4 = 11。', '左边，知道重叠，用第一招：十五减四，等于十一，一共十一人。'),
      B('右边知道一共，用第二招：15 − 11 = 4。', '右边，知道一共，用第二招：十五减十一，等于四，四人两样都带。', HIT)],
    els: [panel(500, GREY, [0, 0.05]), panel(1420, GREY, [0, 0.15])].concat([500, 1420].reduce(function (a, x) { return a.concat([item('apple', x - 290, 270, 84, [0, '苹果']), lbl(x - 150, 270, '8 人', INK, [0, '苹果'], { size: 54 }), lbl(x + 60, 270, '香蕉', '#b07a10', [0, '香蕉'], { size: 54 }), lbl(x + 200, 270, '7 人', INK, [0, '香蕉'], { size: 54 }), num(x - 130, 590, '8 + 7 = 15', INK, [4, '八加'], 60)]) }, []), [
      lbl(500, 375, '都带的 4 人', ORANGE, [1, '都带'], { size: 60 }), lbl(430, 475, '一共有几人？', BLUE, [1, '一共'], { size: 60 }), slot('q13a', 760, 475, [1, '一共'], { size: 110 }),
      lbl(1420, 375, '一共 11 人', ORANGE, [2, '一共'], { size: 60 }), lbl(1350, 475, '都带的有几人？', RED, [2, '都带'], { size: 60 }), slot('q13b', 1705, 475, [2, '都带'], { size: 110 }), think([3, '哪一招', 0.5], 'q13a'),
      lbl(740, 590, '15 − 4 = 11', BLUE, [5, '十五减'], { font: 'num', size: 60 }), fill('q13a', [5, '一共'], '11'), stamp(500, 790, '第一招：再减一次', [5, '第一招'], { size: 58 }),
      lbl(1660, 590, '15 − 11 = 4', RED, [6, '十五减'], { font: 'num', size: 60 }), fill('q13b', [6, '四人'], '4'), stamp(1400, 790, '第二招：比总数', [6, '第二招'], { size: 58 })]) })

  S.push(chantScene([['两组加起来，重叠减一次；', '口诀：两组加起来，重叠，减一次；'], ['比比总数多几个，重叠就是几。', '比比总数，多几个，重叠，就是几^。']]))

  /* 结尾：lesson.think，只问不答 */
  S.push({ tag: '今天学会了',
    beats: [B('两招都学会了！', UP), B('想一想：全班 20 人，借故事书的 12 人，', '想一想：全班二十人，借故事书的，有十二人，', ASK), B('借画册的 9 人，两样都借的 5 人。', '借画册的，有九人，两样都借的，有五人。', ASK), B('两样都没借的，有几人？', '两样都没借的，有几人？', { rate: '-6%', pause: 1.2 }), B('快去练习纸上试试吧！')],
    els: mapEls(M, 0, true).map(function (e) { e.out = [1, 0]; return e }).concat(M.x.map(function (x) { return check(x + 200, 700, 0, { sfx: false, out: [1, 0] }) }), [
      node(960, 240, 520, '全班 20 人', INK, [1, 0.2], { size: 58 }), loop(800, 530, 620, 380, BLUE, [1, '故事书']), loop(1120, 530, 620, 380, RED, [2, 0]), lbl(620, 530, '故事书 12', BLUE, [1, '故事书'], { size: 52 }), lbl(1300, 530, '画册 9', RED, [2, 0], { size: 52 }), lbl(960, 530, '都借 5', ORANGE, [2, '都借'], { size: 48 }), lbl(960, 800, '都没借的 = ？人', RED, [3, 0], { size: 72 })]) })

  S.cover = { tag: null, els: [
    { t: 'txt', x: 960, y: 130, s: '奥数 · 计数与枚举 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
    { t: 'tape', x: 960, y: 280, s: '重叠问题', size: 150, at: 0 },
    { t: 'txt', x: 960, y: 435, s: '先加，再减一次 · 比总数，找重叠', size: 58, color: RED, font: 'kl', at: 0 },
    loop(790, 710, 560, 370, BLUE, 0), loop(1130, 710, 560, 370, RED, 0), kid(0, 610, 690, 130, 0), kid(2, 730, 750, 130, 0), kid(3, 960, 650, 112, 0), kid(4, 960, 768, 112, 0), kid(1, 1240, 710, 135, 0), lbl(400, 600, '画画', BLUE, 0, { size: 60 }), lbl(1520, 600, '唱歌', RED, 0, { size: 60 })] }
  S.cover.els.forEach(function (e) { e.at = 0 })
  S.forEach(function (s) { if (s.tag) s.tag = s.tag.replace(/^课 /, NAME + ' ') })
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
