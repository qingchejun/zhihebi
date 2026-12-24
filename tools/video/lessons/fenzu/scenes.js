/* 合理分组问题 · 讲解视频分镜（2026-12-24 重做，method 两招，招名和口诀照讲解页；equal / remain 归第一招，pair 归第二招）
 * 先想一想：12 个橘子每 3 个一袋，一个一个数数乱了，3 个 3 个圈起来，圈了几圈就是几袋。
 * 第一招 圈一圈：12 个 3 个一袋正好 4 袋；14 个装满 4 袋剩 2 个（剩下的不算一袋）；你来试 15 个 5 个一盘 3 盘；
 *   东西多就几个几个地加：28 支 8 支一盒，8、16、24、32 超过了停，3 盒剩 4 支；你来试 26 个饺子 6 个一盘 4 盘剩 2 个。
 * 第二招 配一配（冲突：两样东西圈不了）：6 男 4 女分 4 组；小心别加（10 组）、别看多的（6 组）；你来试 7 男 9 女 7 组。
 * 挑战：23 个苹果 4 个一盘 5 盘剩 3 个（第一招）；13 男 8 女 8 组（第二招）。拓展：lesson.think，只问不答。
 * many() 一排东西，rings() 几个一圈，rest() 剩下的虚线圈，kids() + ties() 男女两排连线，pbox() 一盒铅笔。公用 helper 和 fendui 一样。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'

  /* 一句：say 里字后面加 ^ 或 ~ 定读音，逐字写明；字幕和锚点不受影响 */
  var RD = { '数^': '蜀', '数~': '树', '行^': '航', '划^': '画', '差^': '岔', '挨^': '哀', '倒^': '到', '几^': '挤', '圈^': '悛', '空^': '崆', '地^': '的' }
  function B(sub, say, o) {
    var b = { sub: sub, say: say.replace(/[\^~]/g, '') }
    var t = say.replace(/.[\^~]/g, function (m) { if (!RD[m]) throw new Error('没有读音记号 ' + m); return RD[m] })
    if (t !== b.say) b.tts = t
    for (var k in o || {}) b[k] = o[k]
    return b
  }
  /* 手写体里的阿拉伯数字换成 Num 字体（0 不会看成方块） */
  function N(s) { return s.replace(/\d+/g, '<span style="font-family:Num;font-weight:600">$&</span>') }
  function add(at, dt) {
    if (!Array.isArray(at)) return [at, dt]
    if (typeof at[1] === 'string') return [at[0], at[1], (at[2] || 0) + dt]
    return [at[0], (at[1] || 0) + dt]
  }
  function lbl(x, y, s, color, at, o) {
    o = o || {}
    var f = o.font || 'kl'
    return { t: 'txt', id: o.id, x: x, y: y, s: f === 'kl' ? N(s) : s, size: o.size || 44, font: f, color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, glow2: o.glow2, dim: o.dim, overlapOk: true, move: o.move }
  }
  function num(x, y, s, color, at, size, o) { o = o || {}; o.font = 'num'; o.size = size || 60; return lbl(x, y, s, color, at, o) }
  function fill(id, at, val) { return { t: 'fill', id: id, at: at, val: val } }
  function svg(x0, y0, w, h, html, at, o) {
    o = o || {}
    return { t: 'svg', id: o.id, x: x0 + w / 2, y: y0 + h / 2, w: w, h: h, html: html, at: at, out: o.out, draw: o.draw, dur: o.dur, glow: o.glow, glow2: o.glow2, anim: o.anim, dim: o.dim, overlapOk: true, move: o.move }
  }
  function node(cx, cy, w, text, color, at, o) {
    o = o || {}
    var fs = o.size || 40, h = fs + 34
    var html = '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="14" fill="#fffaf0" stroke="' + color + '" stroke-width="4"/>' +
      '<text x="' + w / 2 + '" y="' + (h / 2 + fs * 0.36) + '" font-family="KL" font-size="' + fs + '" text-anchor="middle" fill="' + INK + '">' + text.replace(/\d+/g, '<tspan font-family="Num" font-weight="600">$&</tspan>') + '</text>'
    var e = svg(cx - w / 2, cy - h / 2, w, h, html, at, { out: o.out, glow: o.glow, anim: 'pop', dim: o.dim })
    e.overlapOk = !!o.overlapOk
    return e
  }
  function flowArrow(x, y1, y2, at) { return { t: 'varrow', x: x, y1: y1, y2: y2, color: GREY, at: at } }
  function line2(x1, y1, x2, y2, at) { return { t: 'seg', x1: x1, y1: y1, x2: x2, y2: y2, color: GREY, sw: 5, at: at } }
  function harrow(x1, x2, y, color, at, o) { return { t: 'harrow', x1: x1, x2: x2, y: y - 15, color: color, at: at, out: o && o.out } }
  /* 红色手画的叉，s = 边长 */
  function cross(x, y, at, s, o) {
    s = s || 80
    var html = '<g transform="scale(' + s / 80 + ')"><path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M12 12 L68 68 M68 12 L12 68" fill="none" stroke="' + RED + '" stroke-width="10" stroke-linecap="round"/></g>'
    return svg(x - s / 2, y - s / 2, s, s, html, at, { draw: true, dur: 0.35, out: (o || {}).out })
  }
  function stamp(x, y, s, at, o) { return { t: 'stamp', x: x, y: y, s: N(s), color: (o && o.color) || RED, size: (o && o.size) || 56, rot: -4, at: at, out: o && o.out } }
  function check(x, y, at, o) { return { t: 'check', x: x, y: y, at: at, sfx: o && o.sfx, out: o && o.out } }
  function brace(x1, x2, y, label, color, at, o) { return { t: 'brace', x: (x1 + x2) / 2, y: y, w: x2 - x1, label: N(label), color: color, at: at, out: o && o.out } }
  function slot(id, x, y, at, size) { return { t: 'slot', id: id, x: x, y: y, size: size || 120, at: at } }
  function think(id, at) { return { t: 'think', x: 960, y: 790, at: at, from: 5, pulse: id } }
  function item(k, x, y, size, at, o) { o = o || {}; return { t: 'item', k: k, x: x, y: y, size: size, at: at, out: o.out, glow: o.glow, move: o.move, overlapOk: true } }

  /* 知识地图（两枝）：M = { name, w, sit, mov, kw, kw2 } */
  var MX = [540, 1380], MC = [BLUE, RED]
  function mapEls(M, at, lit) {
    var e = [node(960, 230, M.w, M.name, INK, at, { size: 52 })], sits = [], movs = []
    for (var i = 0; i < 2; i++) {
      var a = lit ? at : M.kw[i], b = lit ? at : M.kw2[i]
      e.push(line2(960 + (i ? 60 : -60), 275, MX[i], 377, a))
      var sn = node(MX[i], 422, 720, M.sit[i], MC[i], a, { size: 50 }); sits.push(sn); e.push(sn)
      e.push(flowArrow(MX[i], 470, 560, b))
      var mn = node(MX[i], 612, 560, M.mov[i], MC[i], b, { size: 54 }); movs.push(mn); e.push(mn)
    }
    e.sits = sits; e.movs = movs
    return e
  }
  function mapScene(M, n, sub, say) {
    var e = mapEls(M, 0, true)
    e.movs.forEach(function (m, k) {
      if (k === n - 1) m.glow = [0, '学会', 0.3]
      if (k >= n) { m.dim = 0; e.sits[k].dim = 0 }
    })
    for (var k = 0; k < n; k++) e.push(check(MX[k] + 215, 705, k === n - 1 ? [0, '学会', 0.3] : 0, { sfx: k === n - 1 ? undefined : false }))
    return { tag: M.name + ' | 学到哪了', beats: [B(sub, say, { pitch: '+5Hz', pause: 0.4 })], els: e }
  }
  var Q = { rate: '-6%' }, Q5 = { rate: '-6%', pause: 5 }, UP = { pitch: '+5Hz' }, OK = { pitch: '+5Hz', pause: 1 }
  /* 题目：左上小图标 + 两行字 */
  function ask(k, s1, at1, s2, at2) { return [item(k, 330, 250, 110, [0, 0.2]), lbl(1000, 220, s1, INK, at1, { size: 54 }), lbl(1000, 295, s2, RED, at2, { size: 52 })] }
  function cat() { return Array.prototype.concat.apply([], arguments) }
  var S = []

  /* 一排东西：第 i 个在 x0 + i * g */
  function many(k, n, x0, y, size, g, at, o) { o = o || {}; var e = []; for (var i = 0; i < n; i++) e.push(item(k, x0 + i * g, y, size, add(at, i * (o.st || 0.04)), { out: o.out, glow: o.glow && o.glow(i) })); return e }
  /* 圆角长圈，一笔画出（引擎的 loop 是椭圆，一排东西会压到两头） */
  function pill(cx, cy, w, h, color, at, dashed) {
    var r = Math.min(h / 2 - 4, 58), d = 'M' + (w / 2) + ' 4 H' + (w - 4 - r) + ' A' + r + ' ' + r + ' 0 0 1 ' + (w - 4) + ' ' + (4 + r) + ' V' + (h - 4 - r) + ' A' + r + ' ' + r + ' 0 0 1 ' + (w - 4 - r) + ' ' + (h - 4) + ' H' + (4 + r) + ' A' + r + ' ' + r + ' 0 0 1 4 ' + (h - 4 - r) + ' V' + (4 + r) + ' A' + r + ' ' + r + ' 0 0 1 ' + (4 + r) + ' 4 Z'
    return svg(cx - w / 2, cy - h / 2, w, h, '<path ' + (dashed ? 'stroke-dasharray="16 12"' : 'class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"') + ' d="' + d + '" fill="none" stroke="' + color + '" stroke-width="6" stroke-linecap="round"/>', at, dashed ? { anim: 'fade' } : { draw: true, dur: 0.5 })
  }
  /* k 个一圈，圈 m 圈；at(j) 第 j 圈的时刻；o.num 下面写第几圈 */
  function rings(k, m, x0, y, g, h, at, o) {
    o = o || {}
    var e = []
    for (var j = 0; j < m; j++) {
      var cx = x0 + g * (j * k + (k - 1) / 2), c = (j + (o.c0 || 0)) % 2 ? RED : BLUE
      e.push(pill(cx, y, k * g - 6, h, c, at(j)))
      if (o.num) e.push(num(cx, y + h / 2 + 38, String(j + 1), c, at(j), 46))
    }
    return e
  }
  function rest(k, from, x0, y, g, h, at) { return pill(x0 + g * (from + (k - 1) / 2), y, k * g - 6, h, GREY, at, true) }
  /* 男生一排、女生一排 */
  function kids(nb, ng, x0, g, yb, yg, size, atB, atG, o) {
    o = o || {}
    var e = []
    for (var i = 0; i < nb; i++) e.push(item('kid' + [0, 2, 4][i % 3], x0 + i * g, yb, size, add(atB, i * 0.05), { glow: o.b && o.b(i) }))
    for (var j = 0; j < ng; j++) e.push(item('kid' + [1, 3, 5][j % 3], x0 + j * g, yg, size, add(atG, j * 0.05), { glow: o.g && o.g(j) }))
    return e
  }
  function ties(n, x0, g, y1, y2, at) { var e = []; for (var i = 0; i < n; i++) e.push({ t: 'seg', x1: x0 + i * g, y1: y1, x2: x0 + i * g, y2: y2, color: GREEN, sw: 8, at: at(i), overlapOk: true }); return e }
  /* 一盒 8 支铅笔；ghost = 虚线空盒 */
  function pbox(cx, cy, at, ghost) {
    var h = '<rect x="4" y="60" width="232" height="126" rx="12" fill="' + (ghost ? 'none' : '#f3dfb8') + '" stroke="' + (ghost ? GREY : INK) + '" stroke-width="5"' + (ghost ? ' stroke-dasharray="14 10"' : '') + '/>'
    var p = ''
    for (var i = 0; i < 8 && !ghost; i++) {
      var x = 17 + i * 26, c = ['#e8574a', '#5b95d6', '#f5cf4a', '#6cc072'][i % 4]
      p += '<path d="M' + x + ' 34 L' + (x + 11) + ' 8 L' + (x + 22) + ' 34 Z" fill="#f8dcbc" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/><path d="M' + (x + 7.5) + ' 16 L' + (x + 11) + ' 8 L' + (x + 14.5) + ' 16 Z" fill="' + INK + '"/><rect x="' + x + '" y="34" width="22" height="80" fill="' + c + '" stroke="' + INK + '" stroke-width="3"/>'
    }
    return svg(cx - 120, cy - 95, 240, 190, p + h, at, { anim: 'pop' })
  }

  /* n 支散着的铅笔排一排 */
  function pens(n, cx, cy, g, at, o) {
    var p = ''
    for (var i = 0; i < n; i++) { var x = 6 + i * g, c = ['#e8574a', '#5b95d6', '#f5cf4a', '#6cc072'][i % 4]; p += '<path d="M' + x + ' 38 L' + (x + 12) + ' 6 L' + (x + 24) + ' 38 Z" fill="#f8dcbc" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/><path d="M' + (x + 8) + ' 17 L' + (x + 12) + ' 6 L' + (x + 16) + ' 17 Z" fill="' + INK + '"/><rect x="' + x + '" y="38" width="24" height="140" fill="' + c + '" stroke="' + INK + '" stroke-width="3"/>' }
    var w = 12 + (n - 1) * g + 24
    return svg(cx - w / 2, cy - 92, w, 184, p, at, o)
  }

  var M = {
    name: '合理分组', w: 380,
    sit: ['一样东西，几个装一份', '两样东西，各一个配一组'],
    mov: ['① 圈一圈', '② 配一配'],
    kw: [[0, 0.2], [1, 0]], kw2: [[0, '一圈'], [1, '配一配']]
  }

  /* 0 开场 */
  S.push({
    tag: null,
    beats: [B('小朋友，你好！', '小朋友，你好！', UP), B('今天，我们来学合理分组问题！', '今天，我们来学合理分组问题！')],
    els: cat([
      { t: 'txt', x: 960, y: 230, s: '奥数 · 计数与枚举', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 370, s: '合理分组问题', size: 130, at: [0, 0.2] }
    ], many('orange', 6, 660, 660, 104, 120, [0, 0.6]), rings(3, 2, 660, 660, 120, 160, function (j) { return [1, '分组', j * 0.3] }))
  })

  /* 1 先想一想：橘子乱放，一个一个数，数乱了 */
  var C1 = [[450, 450], [790, 520], [1130, 450], [1470, 520]], D1 = [[-72, 40], [70, 34], [-4, -72]]
  var ORD = [4, 0, 9, 2, 7, 11, 1, 5]
  S.push({
    tag: '先想一想',
    beats: [
      B('妈妈买了 12 个橘子，每 3 个装一袋。', '妈妈买了十二个橘子，每三个装一袋。'),
      B('能装几袋呢？', '能装几袋呢？', { rate: '-6%', pause: 0.6 }),
      B('一个一个数，数着数着，就乱了！', '一个一个数^，数^着数^着，就乱了！', { pitch: '+8Hz', pause: 0.4 }),
      B('换个办法：3 个 3 个圈起来，', '换个办法：三个三个圈^起来，'),
      B('圈了几圈，就是几袋！', '圈^了几圈^，就是几袋！', UP)
    ],
    els: cat([lbl(960, 235, '12 个橘子，每 3 个装一袋，能装几袋？', INK, [0, 0.2], { size: 56 })],
      cat.apply(null, C1.map(function (c, i) { return D1.map(function (d, j) { var n = i * 3 + j, o = ORD.indexOf(n); return item('orange', c[0] + d[0], c[1] + d[1], 112, [0, 0.3 + n * 0.06], { glow: o >= 0 ? [2, o * 0.3] : undefined }) }) })),
      C1.map(function (c, i) { return { t: 'loop', x: c[0], y: c[1], w: 300, h: 270, color: i % 2 ? RED : BLUE, at: [3, '三个', i * 0.4], overlapOk: true } }), [
      stamp(960, 790, '数乱了！', [2, '乱了'], { color: ORANGE, size: 68, out: [3, 0] })
    ], C1.map(function (c, i) { return num(c[0], c[1] + 175, String(i + 1), i % 2 ? RED : BLUE, [4, i * 0.25], 60) }), [
      lbl(960, 815, '圈了几圈，就是几袋', RED, [4, '就是'], { size: 58 })
    ])
  })

  /* 2 地图 */
  S.push({
    tag: '今天学什么',
    beats: [
      B('一样东西，几个装一份：圈一圈；', '一样东西，几个装一份，用第一招：圈^一圈^；'),
      B('两样东西，各拿一个配成一组：配一配。', '两样东西，各拿一个，配成一组，用第二招：配一配。', { pause: 0.4 })
    ],
    els: mapEls(M, 0, false)
  })

  /* 3 第一招：正好圈完 */
  var BAG = ['一袋', '两袋', '三袋', '四袋']
  S.push({
    tag: '第一招 | 圈一圈',
    beats: [
      B('第一招：几个一份，就几个几个地圈。', '第一招：几个一份，就几个几个地^圈^。'),
      B('12 个橘子，3 个装一袋，就 3 个一圈：', '十二个橘子，三个装一袋，就三个一圈^：'),
      B('1 袋，2 袋，3 袋，4 袋，正好圈完！', '一袋，两袋，三袋，四袋，正好圈^完！'),
      B('验一验：3 + 3 + 3 + 3 = 12，', '验一验：三加三，加三，加三，正好十二，'),
      B('正好装 4 袋！', '正好装四袋！', OK)
    ],
    els: cat([lbl(960, 225, '12 个橘子，每 3 个装一袋，正好装几袋？', INK, [0, 0.2], { size: 56 })],
      many('orange', 12, 355, 440, 94, 110, [0, 0.5]), rings(3, 4, 355, 440, 110, 160, function (j) { return [2, BAG[j]] }, { num: true }), [
      num(780, 710, '3 + 3 + 3 + 3 = 12', GREEN, [3, '三加'], 80), check(1230, 705, [3, '正好']),
      stamp(1500, 710, '正好装 4 袋', [4, '四袋'], { size: 66 })
    ])
  })

  /* 4 有剩余 */
  S.push({
    tag: '第一招 | 有剩下的',
    beats: [
      B('要是有 14 个橘子呢？还是 3 个一圈。', '要是，有十四个橘子呢？还是三个一圈^。', Q),
      B('圈了 4 圈，用掉 12 个，还剩 2 个。', '圈^了四圈^，用掉十二个，还剩两个。'),
      B('剩下的 2 个，也能算一袋吗？', '剩下的两个，也能算一袋吗？', { rate: '-6%', pause: 1 }),
      B('不能！要 3 个才装满，圈到不够，就停。', '不能！要三个才装满，圈^到不够，就停。', UP),
      B('最多装满 4 袋，还剩 2 个！', '最多装满四袋，还剩两个！', OK)
    ],
    els: cat([lbl(960, 225, '14 个橘子，每 3 个装一袋，最多装满几袋？', INK, [0, 0.2], { size: 56 })],
      many('orange', 14, 310, 440, 84, 100, [0, 0.4], { glow: function (i) { return i > 11 ? [1, '还剩'] : undefined } }), rings(3, 4, 310, 440, 100, 150, function (j) { return [1, 0.1 + j * 0.3] }, { num: true }), [
      rest(2, 12, 310, 440, 100, 150, [2, 0]), lbl(1560, 555, '不够 3 个', GREY, [3, '才装满'], { size: 46 }),
      lbl(760, 670, '剩下的 2 个，也算一袋？', ORANGE, [2, 0], { size: 58 }), cross(1180, 670, [3, '不能'], 84),
      stamp(960, 800, '装满 4 袋，还剩 2 个', [4, '四袋'], { size: 64 })
    ])
  })

  /* 5 你来试：正好 */
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('你来试：15 个苹果，每 5 个装一盘，', '你来试：十五个苹果，每五个装一盘，', Q),
      B('正好装几盘？', '正好装几盘？', Q5),
      B('5 个一圈：1 盘，2 盘，3 盘，圈完了。', '五个一圈^：一盘，两盘，三盘，圈^完了。'),
      B('5 + 5 + 5 = 15，正好装 3 盘！', '五加五，加五，等于十五，正好装三盘！', OK)
    ],
    els: cat(ask('apple', '15 个苹果，每 5 个装一盘', [0, 0.2], '正好装几盘？', [1, 0]),
      many('apple', 15, 240, 480, 68, 84, [0, 0.4]), rings(5, 3, 240, 480, 84, 136, function (j) { return [2, ['一盘', '两盘', '三盘'][j]] }, { num: true }), [
      slot('a5', 1620, 480, [1, '几盘']), think('a5', [1, '几盘', 0.6]), fill('a5', [3, '三盘'], '3'),
      num(830, 740, '5 + 5 + 5 = 15', GREEN, [3, 0], 76), stamp(1560, 740, '正好装 3 盘', [3, '三盘', 0.5], { size: 60 })
    ])
  })

  /* 6 东西多：几个几个地加 */
  var X6 = [370, 740, 1110, 1480], K6 = [[2, 0.1], [2, '十六'], [2, '二十四'], [2, '三十二']]
  S.push({
    tag: '第一招 | 东西多就加',
    beats: [
      B('东西多，画不过来，怎么办？', '东西多，画不过来，怎么办？', { rate: '-6%', pause: 0.5 }),
      B('28 支铅笔，8 支装一盒，就 8 支 8 支地加：', '二十八支铅笔，八支装一盒，就八支八支地^加：'),
      B('8，16，24，再加是 32，超过 28 了，停！', '八，十六，二十四，再加，就是三十二，超过二十八了，停！', UP),
      B('加了 3 个 8，最多装满 3 盒；', '加了三个八，最多装满三盒；', { pitch: '+5Hz', pause: 0.6 }),
      B('28 − 24 = 4，还剩 4 支，不够一盒。', '二十八减二十四，还剩四支，不够一盒。', { pause: 0.6 })
    ],
    els: cat([lbl(960, 225, '28 支铅笔，每 8 支装一盒，最多装满几盒？', INK, [0, 0.2], { size: 56 })],
      [pens(28, 960, 440, 46, [0, 0.4], { out: [2, 0] })], X6.map(function (x, i) { return pbox(x, 400, K6[i], i === 3) }),
      X6.map(function (x, i) { return num(x, 560, String(8 * (i + 1)), i === 3 ? GREY : BLUE, K6[i], 76, { glow: i === 2 ? [4, '减二十四'] : undefined }) }),
      [1, 2, 3].map(function (i) { return num((X6[i] + X6[i - 1]) / 2, 420, '+8', ORANGE, K6[i], 52) }), [
      cross(1480, 400, [2, '超过'], 100), lbl(1480, 640, '比 28 大，停！', RED, [2, '超过'], { size: 50 }),
      stamp(1430, 780, '最多装满 3 盒', [3, '三盒'], { size: 64 }), num(560, 780, '28 − 24 = 4', INK, [4, 0], 72), lbl(910, 780, '还剩 4 支', GREY, [4, '还剩'], { size: 54 })
    ])
  })

  /* 7 你来试：有剩余 */
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('你来试：26 个饺子，每 6 个装一盘，', '你来试：二十六个饺子，每六个装一盘，', Q),
      B('最多装满几盘？', '最多装满几盘？', Q5),
      B('6 个 6 个圈：6，12，18，24，', '六个六个圈^：六，十二，十八，二十四，'),
      B('圈了 4 圈，剩下 2 个，不够一盘，停！', '圈^了四圈^，剩下两个，不够一盘，停！'),
      B('最多装满 4 盘，还剩 2 个！', '最多装满四盘，还剩两个！', OK)
    ],
    els: cat(ask('dumpling', '26 个饺子，每 6 个装一盘', [0, 0.2], '最多装满几盘？', [1, 0]),
      many('dumpling', 12, 250, 410, 74, 92, [0, 0.4]), many('dumpling', 12, 250, 540, 74, 92, [0, 0.8]), many('dumpling', 2, 250, 670, 74, 92, [0, 1.2], { glow: function () { return [3, '剩下'] } }),
      rings(6, 2, 250, 410, 92, 116, function (j) { return [2, ['六#3', '十二'][j]] }), rings(6, 2, 250, 540, 92, 116, function (j) { return [2, ['十八', '二十四'][j]] }), [
      num(1400, 410, '12', BLUE, [2, '十二'], 64), num(1400, 540, '24', BLUE, [2, '二十四'], 64),
      rest(2, 0, 250, 670, 92, 112, [3, '剩下']), lbl(570, 670, '不够一盘', GREY, [3, '不够'], { size: 52 }),
      slot('a7', 1620, 480, [1, '几盘']), think('a7', [1, '几盘', 0.6]), fill('a7', [4, '四盘'], '4'), stamp(1440, 740, '装满 4 盘，还剩 2 个', [4, '四盘', 0.5], { size: 56 })
    ])
  })

  S.push(mapScene(M, 1, '第一招学会了！要是有两样东西呢？', '第一招学会了！要是，有两样东西呢？'))

  /* 9 冲突 */
  var KG = 160, KX = 500
  S.push({
    tag: '第二招 | 圈不了了！',
    beats: [
      B('6 个男生、4 个女生，一起做游戏。', '六个男生，四个女生，一起做游戏。'),
      B('每组要 1 个男生和 1 个女生，最多分几组？', '每组，要一个男生，和一个女生，最多分几组？', Q),
      B('这回不是几个一份，圈不了了！', '这回，不是几个一份，圈^不了了！', { pitch: '+8Hz', pause: 0.5 })
    ],
    els: cat([lbl(960, 225, '每组 1 个男生、1 个女生，最多分几组？', INK, [0, 0.2], { size: 56 }),
      lbl(330, 400, '男生', BLUE, [0, '男生'], { size: 54 }), lbl(330, 640, '女生', RED, [0, '女生'], { size: 54 })],
      kids(6, 4, KX, KG, 400, 640, 130, [0, 0.3], [0, '女生']), [stamp(1480, 640, '圈不了了！', [2, '不了了'], { color: ORANGE, size: 68 })])
  })

  /* 10 第二招 */
  var ZU = ['一组', '两组', '三组', '四组']
  S.push({
    tag: '第二招 | 配一配',
    beats: [
      B('第二招：配一配，一男一女，连成一对。', '第二招：配一配，一男一女，连成一对。'),
      B('1 组，2 组，3 组，4 组。', '一组，两组，三组，四组。'),
      B('女生用完了！剩下 2 个男生，没人配了。', '女生用完了！剩下两个男生，没人配了。', UP),
      B('少的那边有几个，就能分几组。', '少的那边有几个，就能分几组。'),
      B('女生少，只有 4 个，最多分 4 组！', '女生少，只有四个，最多分四组！', OK)
    ],
    els: cat([lbl(960, 225, '每组 1 个男生、1 个女生，最多分几组？', INK, [0, 0.2], { size: 56 }),
      lbl(330, 380, '男生', BLUE, [0, 0.2], { size: 54 }), lbl(330, 620, '女生', RED, [0, 0.2], { size: 54, glow: [4, 0] })],
      ties(4, KX, KG, 452, 566, function (i) { return [1, ZU[i]] }),
      kids(6, 4, KX, KG, 380, 620, 130, [0, 0.3], [0, 0.6], { b: function (i) { return i > 3 ? [2, '剩下'] : undefined }, g: function (j) { return [3, 0.1 + j * 0.15] } }),
      [0, 1, 2, 3].map(function (i) { return num(KX + i * KG + 38, 510, String(i + 1), GREEN, [1, ZU[i]], 50) }), [
      lbl(KX + 4.5 * KG, 485, '没人配了', GREY, [2, '没人'], { size: 50 }),
      lbl(680, 790, '看少的那边', RED, [3, 0], { size: 62 }), stamp(1330, 780, '最多分 4 组', [4, '四组'], { size: 70 })
    ])
  })

  /* 11 小心 */
  function gx(i) { return 960 + i * 125 }
  S.push({
    tag: '第二招 | 小心',
    beats: [
      B('小心！加起来，6 + 4 = 10，是 10 组吗？不对！', '小心！加起来，六加四，是十组吗？不对！', { pause: 0.4 }),
      B('看多的那边，能分 6 组吗？也不对！', '看多的那边，能分六组吗？也不对！', { pause: 0.4 }),
      B('你看第 5 组：有男生，没有女生，配不成。', '你看第五组：有男生，没有女生，配不成。'),
      B('所以别加，也别看多的，要看少的！', '所以，别加，也别看多的，要看少的！', { pitch: '+5Hz', pause: 0.6 })
    ],
    els: cat([lbl(960, 225, '6 个男生、4 个女生，每组一男一女', INK, [0, 0.2], { size: 56 }),
      lbl(430, 380, '6 + 4 = 10 组？', INK, [0, '六加'], { size: 58 }), cross(740, 380, [0, '不对'], 84),
      lbl(430, 560, '看多的：6 组？', INK, [1, 0], { size: 58 }), cross(740, 560, [1, '也不对'], 84)],
      ties(4, gx(0), 125, 435, 515, function () { return [0, 0.3] }), kids(6, 4, gx(0), 125, 385, 565, 104, [0, 0.3], [0, 0.5], { b: function (i) { return i === 4 ? [2, '第五'] : undefined } }),
      [4, 5].map(function (i) { return svg(gx(i) - 50, 515, 100, 100, '<circle cx="50" cy="50" r="44" fill="rgba(255,250,240,0.7)" stroke="' + RED + '" stroke-width="5" stroke-dasharray="13 10"/>', [2, '没有']) }), [
      lbl(gx(4), 670, '第 5 组：没有女生', RED, [2, '没有'], { size: 48 }),
      lbl(960, 800, '不加，不看多的，看少的那边', RED, [3, '要看'], { size: 62 })
    ])
  })

  /* 12 你来试 */
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('你来试：7 个男生、9 个女生，', '你来试：七个男生，九个女生，', Q),
      B('每组一男一女，最多分几组？', '每组一男一女，最多分几组？', Q5),
      B('配一配：男生用完了，女生还剩 2 个。', '配一配：男生用完了，女生还剩两个。'),
      B('男生少，只有 7 个，最多分 7 组！', '男生少，只有七个，最多分七组！', OK)
    ],
    els: cat([lbl(960, 220, '7 个男生、9 个女生，每组一男一女', INK, [0, 0.2], { size: 54 }), lbl(960, 295, '最多分几组？', RED, [1, 0], { size: 52 }),
      lbl(200, 405, '男生', BLUE, [0, 0.2], { size: 50 }), lbl(200, 605, '女生', RED, [0, 0.4], { size: 50 })],
      ties(7, 340, 132, 452, 558, function (i) { return [2, i * 0.15] }),
      kids(7, 9, 340, 132, 405, 605, 108, [0, 0.3], [0, 0.6], { b: function (i) { return [3, 0.1 + i * 0.08] }, g: function (j) { return j > 6 ? [2, '还剩'] : undefined } }), [
      slot('a12', 1620, 480, [1, '几组']), think('a12', [1, '几组', 0.6]), fill('a12', [3, '七组'], '7'),
      lbl(720, 760, '男生少：7 个，就是 7 组', BLUE, [3, 0], { size: 58 }), stamp(1500, 760, '最多分 7 组', [3, '七组', 0.5], { size: 62 })
    ])
  })

  S.push(mapScene(M, 2, '两招都学会了！来个挑战！', '两招都学会了！来个挑战！'))

  /* 14 挑战一：有剩余 */
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('挑战一：23 个苹果，每 4 个装一盘，', '挑战一：二十三个苹果，每四个装一盘，', Q),
      B('最多装满几盘？', '最多装满几盘？', Q5),
      B('只有一样东西，用第一招，圈一圈。', '只有一样东西，用第一招，圈^一圈^。'),
      B('圈了 5 圈，用掉 20 个，还剩 3 个；', '圈^了五圈^，用掉二十个，还剩三个；'),
      B('3 个不够 4 个，最多装满 5 盘！', '三个不够四个，最多装满五盘！', OK)
    ],
    els: cat(ask('apple', '23 个苹果，每 4 个装一盘', [0, 0.2], '最多装满几盘？', [1, 0]),
      many('apple', 12, 260, 420, 76, 96, [0, 0.4]), many('apple', 11, 260, 575, 76, 96, [0, 0.8], { glow: function (i) { return i > 7 ? [3, '还剩'] : undefined } }),
      rings(4, 3, 260, 420, 96, 134, function (j) { return [3, 0.1 + j * 0.25] }), rings(4, 2, 260, 575, 96, 134, function (j) { return [3, 0.85 + j * 0.25] }, { c0: 1 }), [
      rest(3, 8, 260, 575, 96, 134, [3, '还剩']), lbl(1124, 685, '不够 4 个', GREY, [4, '不够'], { size: 48 }),
      slot('a14', 1620, 480, [1, '几盘']), think('a14', [1, '几盘', 0.6]), fill('a14', [4, '五盘'], '5'), stamp(1540, 760, '最多装满 5 盘', [4, '五盘', 0.5], { size: 60 }),
      node(500, 775, 400, '① 圈一圈', BLUE, [2, '第一招'], { size: 50 })
    ])
  })

  /* 15 挑战二：配对 */
  S.push({
    tag: '挑战 | 看少的那边',
    beats: [
      B('挑战二：13 个男生、8 个女生，', '挑战二：十三个男生，八个女生，', Q),
      B('每组一男一女，最多分几组？', '每组一男一女，最多分几组？', Q5),
      B('两样东西，用第二招，配一配。', '两样东西，用第二招，配一配。'),
      B('女生少，配了 8 组，女生就用完了；', '女生少，配了八组，女生就用完了；'),
      B('最多分 8 组，还剩 5 个男生！', '最多分八组，还剩五个男生！', OK)
    ],
    els: cat([lbl(960, 220, '13 个男生、8 个女生，每组一男一女', INK, [0, 0.2], { size: 54 }), lbl(960, 295, '最多分几组？', RED, [1, 0], { size: 52 }),
      lbl(180, 410, '男生', BLUE, [0, 0.2], { size: 50 }), lbl(180, 595, '女生', RED, [0, 0.4], { size: 50 })],
      ties(8, 295, 96, 450, 554, function (i) { return [3, '配了', i * 0.12] }),
      kids(13, 8, 295, 96, 410, 595, 90, [0, 0.3], [0, 0.6], { b: function (i) { return i > 7 ? [4, '还剩'] : undefined }, g: function (j) { return [3, 0.05 + j * 0.04] } }), [
      slot('a15', 1640, 500, [1, '几组']), think('a15', [1, '几组', 0.6]), fill('a15', [4, '八组'], '8'), stamp(1540, 760, '最多分 8 组', [4, '八组', 0.5], { size: 62 }),
      node(500, 775, 400, '② 配一配', RED, [2, '第二招'], { size: 50 })
    ])
  })

  /* 16 口诀 */
  S.push({
    tag: '记住口诀',
    beats: [
      B('几个一份圈一圈，圈到不够就算完；', '口诀：几个一份，圈^一圈^，圈^到不够，就算完；', { rate: '-15%' }),
      B('两样东西配一配，少的用完就算完。', '两样东西，配一配，少的用完，就算完。', { rate: '-15%', pause: 0.6 })
    ],
    els: [
      { t: 'paper', x: 960, y: 480, w: 1440, h: 420, at: 0 },
      { t: 'chant', x: 960, y: 400, s: '几个一份圈一圈，圈到不够就算完；', color: BLUE, size: 76, at: [0, '几个'] },
      { t: 'chant', x: 960, y: 570, s: '两样东西配一配，少的用完就算完。', color: RED, size: 76, at: 1 }
    ]
  })

  /* 17 结尾 */
  S.push({
    tag: '今天学会了',
    beats: [
      B('想一想：每组要 2 个男生和 1 个女生，', '想一想：做游戏，每组要两个男生，和一个女生，', Q),
      B('有 8 个男生、3 个女生，最多分几组？', '有八个男生，三个女生，最多分几组？', { rate: '-6%', pause: 1 }),
      B('快去练习纸上试试吧！', '快去练习纸上，试试吧！')
    ],
    els: cat(mapEls(M, 0, true), MX.map(function (x) { return check(x + 215, 705, 0, { sfx: false }) }), [
      lbl(960, 775, '每组要 2 个男生和 1 个女生', BLUE, [0, 0.4], { size: 50, out: [2, 0] }),
      lbl(960, 860, '8 个男生、3 个女生，最多分几组？', INK, [1, 0], { size: 50, out: [2, 0] }),
      { t: 'tape', x: 960, y: 835, s: '快去练习纸上试试吧！', size: 50, at: [2, 0.1] }
    ])
  })

  /* 封面 */
  S.cover = {
    tag: null,
    els: cat([
      { t: 'txt', x: 960, y: 105, s: '奥数 · 计数与枚举 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 280, s: '合理分组问题', size: 150, at: 0 },
      { t: 'txt', x: 960, y: 430, s: '圈一圈 · 配一配', size: 64, color: RED, font: 'kl', at: 0 },
      lbl(960, 850, '14 个橘子，3 个一袋，能装满几袋？', BLUE, 0, { size: 66 })
    ], many('orange', 14, 310, 640, 84, 100, 0), rings(3, 4, 310, 640, 100, 160, function () { return 0 }))
  }
  S.cover.els.forEach(function (e) { e.at = 0 })
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
