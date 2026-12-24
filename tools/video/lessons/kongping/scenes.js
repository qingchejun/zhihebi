/* 空瓶换水 · 讲解视频分镜（2026-12-24 重做，method 两招，招名和口诀照讲解页；drink 归第一招，buy 归第二招）
 * 先想一想：2 个空瓶换 1 瓶，小明有 7 个空瓶，换 3 瓶喝完就走了 —— 没换够，喝完又是空瓶。
 * 第一招 一轮一轮换：先算能换几瓶，再数手里的空瓶；7 → 换 3 剩 1 → 4 → 换 2 → 2 → 换 1 → 剩 1 停，3 + 2 + 1 = 6；
 *   小心 3 换 1 有 8 个：换 2 剩 2，手里是 2 + 2 = 4 个，不是 2 个，还能换 1 瓶，共 3 瓶；你来试 2 换 1 有 6 个 → 3 + 1 + 1 = 5。
 * 第二招 买的先喝掉（冲突：手里没有空瓶）：3 换 1 买 7 瓶 → 7 + 2 + 1 = 10（小心别只算换来的 3 瓶）；
 *   比一比 2 换 1：有 7 个空瓶喝 6 瓶，买 7 瓶喝 13 瓶；你来试 2 换 1 买 5 瓶 → 5 + 2 + 1 + 1 = 9。
 * 挑战：3 换 1 有 11 个空瓶 → 3 + 1 + 1 = 5（第一招）；3 换 1 买 9 瓶 → 9 + 3 + 1 = 13（第二招）。拓展：lesson.think，只问不答。
 * 数都用出题器的 simulate 核对过。bots() 一排瓶子（几个一组），pills() 圈起来，round() 一轮一行。公用 helper 和 fendui 一样。 */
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

  /* 圆角长圈，一笔画出 */
  function pill(cx, cy, w, h, color, at) {
    var r = Math.min(h / 2 - 4, w / 2 - 4, 40), d = 'M' + (w / 2) + ' 4 H' + (w - 4 - r) + ' A' + r + ' ' + r + ' 0 0 1 ' + (w - 4) + ' ' + (4 + r) + ' V' + (h - 4 - r) + ' A' + r + ' ' + r + ' 0 0 1 ' + (w - 4 - r) + ' ' + (h - 4) + ' H' + (4 + r) + ' A' + r + ' ' + r + ' 0 0 1 4 ' + (h - 4 - r) + ' V' + (4 + r) + ' A' + r + ' ' + r + ' 0 0 1 ' + (4 + r) + ' 4 Z'
    return svg(cx - w / 2, cy - h / 2, w, h, '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="' + d + '" fill="none" stroke="' + color + '" stroke-width="6" stroke-linecap="round"/>', at, { draw: true, dur: 0.45 })
  }
  /* 瓶子一排：g = 几个一组（组间多空一点），Z = { s 大小, d 间距, p 组间 }；full 满瓶，drink 时刻变成空瓶 */
  var ZS = { s: 92, d: 48, p: 22 }, ZB = { s: 136, d: 76, p: 34 }
  function bx(x0, j, g, Z) { return x0 + j * Z.d + (g ? Math.floor(j / g) * Z.p : 0) }
  function bots(n, g, x0, y, Z, at, o) {
    o = o || {}
    var e = []
    for (var j = 0; j < n; j++) {
      var x = bx(x0, j, g, Z), a = add(at, j * 0.06), gl = o.glow && o.glow(j)
      if (o.full && o.drink) { e.push(item('bottle', x, y, Z.s, a, { out: o.drink })); e.push(item('empty', x, y, Z.s, o.drink, { out: o.out, glow: gl })) }
      else e.push(item(o.full ? 'bottle' : 'empty', x, y, Z.s, a, { out: o.out, glow: gl }))
    }
    return e
  }
  function pills(n, g, x0, y, Z, at) {
    var e = []
    for (var k = 0; k < Math.floor(n / g); k++) { var a = bx(x0, k * g, g, Z), b = bx(x0, k * g + g - 1, g, Z); e.push(pill((a + b) / 2, y + 2, b - a + Z.s * 0.44 + 28, Z.s * 1.22, k % 2 ? RED : BLUE, add(at, k * 0.2))) }
    return e
  }
  /* 你来试：题目时瓶子放大摆一排（不露分组），开始讲第 1 轮时换成分好组的一行 */
  function flat(n, g, y, a, o, gl) {
    var d = Math.min(130, 1210 / n), Z = { s: Math.min(210, d * 1.75), d: d, p: 0 }
    return bots(n, 0, 960 - (n - 1) * d / 2, 510, Z, a.at, { full: !!o.bought, drink: o.bought, out: a.lab }).concat(bots(n, g, 310, y, ZS, a.lab, { glow: gl }))
  }
  /* 一轮一行：n 个空瓶、每 g 个换 1 瓶。at 出现，ex 换，dr 喝完变空瓶、写出还有几个空瓶；stop = 最后一轮，写「剩几个，停」 */
  function round(i, n, g, y, a, o) {
    o = o || {}
    var t = Math.floor(n / g), l = n - t * g, left = function (j) { return j >= t * g ? a.gl || a.dr : undefined }
    var e = cat([lbl(190, y, '第 ' + i + ' 轮', GREY, a.lab || a.at, { size: 46 })], o.flat ? flat(n, g, y, a, o, left) : bots(n, g, 310, y, ZS, a.at, { full: !!o.bought, drink: o.bought, glow: left }), pills(n, g, 310, y, ZS, a.ex), [harrow(905, 985, y, ORANGE, a.ex)],
      bots(t, 0, 1035, y, ZS, add(a.ex, 0.3), { full: true, drink: a.dr }), [lbl(1240, y, '换 ' + t + ' 瓶', GREEN, add(a.ex, 0.4), { size: 50, glow: a.sum })])
    e.push(o.stop ? lbl(1500, y, '剩 ' + (l + t) + ' 个，停！', RED, a.st || a.dr, { size: 48 }) : lbl(1500, y, (l ? l + ' + ' + t + ' = ' : '有 ') + (l + t) + ' 个空瓶', BLUE, add(a.dr, 0.2), { size: 46 }))
    return e
  }

  var M = {
    name: '空瓶换水', w: 380,
    sit: ['手里已经有空瓶', '买汽水，还没有空瓶'],
    mov: ['① 一轮一轮换', '② 买的先喝掉'],
    kw: [[0, 0.2], [1, 0]], kw2: [[0, '一轮'], [1, '买的']]
  }

  /* 0 开场 */
  S.push({
    tag: null,
    beats: [B('小朋友，你好！', '小朋友，你好！', UP), B('今天，我们来学空瓶换水！', '今天，我们来学空瓶换水！')],
    els: [
      { t: 'txt', x: 960, y: 230, s: '奥数 · 生活中的数学', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 370, s: '空瓶换水', size: 130, at: [0, 0.2] },
      item('empty', 700, 670, 170, [0, 0.6]), item('empty', 800, 670, 170, [0, 0.8]), harrow(910, 1060, 670, ORANGE, [1, '空瓶']), item('bottle', 1170, 670, 170, [1, '换水'])
    ]
  })

  /* 1 先想一想 */
  S.push({
    tag: '先想一想',
    beats: [
      B('小卖部说：2 个空瓶，可以换 1 瓶汽水。', '小卖部说：两个空瓶，可以换一瓶汽水。'),
      B('小明有 7 个空瓶，换了 3 瓶，喝完就走了。', '小明有七个空瓶，换了三瓶，喝完，就走了。'),
      B('他换够了吗？', '他换够了吗？', { rate: '-6%', pause: 1 }),
      B('没有！喝完的 3 个瓶子，又变成了空瓶，', '没有！喝完的三个瓶子，又变成了空瓶，', { pitch: '+8Hz' }),
      B('加上剩下的 1 个，还能接着换！', '加上剩下的一个，还能接着换！', UP)
    ],
    els: cat([lbl(960, 235, '2 个空瓶，换 1 瓶汽水', INK, [0, 0.2], { size: 58 }),
      item('empty', 760, 460, 170, [0, '两个'], { out: [1, 0] }), item('empty', 860, 460, 170, [0, '两个', 0.15], { out: [1, 0] }), harrow(950, 1080, 460, ORANGE, [0, '换一'], { out: [1, 0] }), item('bottle', 1180, 460, 170, [0, '换一'], { out: [1, 0] }),
      item('kid0', 240, 450, 180, [1, 0]), lbl(240, 575, '小明', BLUE, [1, 0])],
      bots(7, 2, 420, 460, ZB, [1, '七个'], { glow: function (j) { return j > 5 ? [4, '剩下'] : undefined } }), pills(7, 2, 420, 460, ZB, [1, '换了']), [harrow(1070, 1180, 460, ORANGE, [1, '换了'])],
      bots(3, 0, 1270, 460, ZB, [1, '三瓶'], { full: true, drink: [3, '变成'], glow: function () { return [3, '空瓶'] } }), [
      lbl(1345, 600, '又是 3 个空瓶', RED, [3, '变成'], { size: 52 }), lbl(980, 600, '还剩 1 个', RED, [4, '剩下'], { size: 52 }),
      lbl(960, 790, '换够了吗？', GREY, [2, 0], { size: 60, out: [3, 0] }), stamp(960, 780, '还能接着换！', [4, '接着'], { size: 70 })
    ])
  })

  /* 2 地图 */
  S.push({
    tag: '今天学什么',
    beats: [
      B('手里已经有空瓶：一轮一轮换；', '手里已经有空^瓶，用第一招：一轮一轮换；'),
      B('买的汽水，还没有空瓶：买的先喝掉。', '汽水是买来的，还没有空^瓶，用第二招：买的先喝掉。', { pause: 0.4 })
    ],
    els: mapEls(M, 0, false)
  })

  /* 3 第一招：一轮做两件事 */
  function mv(x, at, X, dy) { return item('empty', X, 680, 136, at, { move: [at, x - X, dy] }) }
  S.push({
    tag: '第一招 | 一轮一轮换',
    beats: [
      B('第一招：一轮一轮换，每一轮做两件事。', '第一招：一轮一轮换，每一轮，做两件事。'),
      B('先算能换几瓶：7 个空瓶，换 3 瓶，剩 1 个。', '先算能换几瓶：七个空瓶，换三瓶，剩一个。'),
      B('再数手里的空瓶：剩下 1 个，喝完又有 3 个，', '再数^手里的空瓶：剩下的一个，加上喝完的三个，'),
      B('1 + 3 = 4，手里又有 4 个空瓶了！', '一加三，等于四，手里，又有四个空瓶了！', OK)
    ],
    els: cat([lbl(960, 225, '2 个空瓶换 1 瓶，7 个空瓶，最多喝几瓶？', INK, [0, 0.2], { size: 56 })],
      bots(7, 2, 270, 410, ZB, [0, 0.5], { glow: function (j) { return j > 5 ? [1, '剩一'] : undefined } }), pills(7, 2, 270, 410, ZB, [1, '换三']), [harrow(920, 1030, 410, ORANGE, [1, '换三'])],
      bots(3, 0, 1120, 410, ZB, [1, '换三', 0.4], { full: true, drink: [2, '喝完'] }), [
      lbl(1500, 410, '① 换 3 瓶', GREEN, [1, '换三', 0.6], { size: 58 }), lbl(340, 680, '② 数空瓶', BLUE, [2, 0], { size: 58 }),
      mv(828, [2, '剩下'], 620, -270), mv(1120, [2, '喝完', 0.3], 720, -270), mv(1196, [2, '喝完', 0.45], 796, -270), mv(1272, [2, '喝完', 0.6], 872, -270),
      num(1160, 680, '1 + 3 = 4', RED, [3, '一加'], 84), stamp(1560, 680, '4 个空瓶', [3, '四个'], { size: 62 })
    ])
  })

  /* 4 第 2、3 轮 */
  S.push({
    tag: '第一招 | 换到不够停',
    beats: [
      B('第 2 轮：4 个换 2 瓶，喝完有 2 个空瓶。', '第二轮：四个，换两瓶，喝完，有两个空瓶。'),
      B('第 3 轮：2 个换 1 瓶，喝完剩 1 个。', '第三轮：两个，换一瓶，喝完，剩一个。'),
      B('1 个不够 2 个，换不了了，停！', '一个不够两个，换不了了，停！', UP),
      B('把每一轮换到的加起来：3 + 2 + 1 = 6，', '把每一轮换到的，加起来：三加二，加一，等于六，'),
      B('最多能喝到 6 瓶！', '最多能喝到六瓶！', OK)
    ],
    els: cat([lbl(960, 225, '2 个空瓶换 1 瓶，7 个空瓶，最多喝几瓶？', INK, [0, 0.2], { size: 56 })],
      round(1, 7, 2, 370, { at: 0, ex: 0, dr: [0, 0.2], sum: [3, '三加'] }),
      round(2, 4, 2, 510, { at: [0, 0.4], ex: [0, '换两'], dr: [0, '喝完'], sum: [3, '二加'] }),
      round(3, 2, 2, 650, { at: [1, 0.3], ex: [1, '换一'], dr: [1, '喝完'], st: [2, '停'], sum: [3, '加一'] }, { stop: true }), [
      num(800, 800, '3 + 2 + 1 = 6', RED, [3, '三加'], 84), stamp(1430, 800, '最多喝 6 瓶', [4, '六瓶'], { size: 66 })
    ])
  })

  /* 5 小心：旧空瓶也要数 */
  S.push({
    tag: '第一招 | 小心',
    beats: [
      B('小心！3 个空瓶换 1 瓶，有 8 个空瓶。', '小心！要是三个空瓶换一瓶，有八个空瓶。', Q),
      B('换 2 瓶，剩 2 个。喝完手里有几个空瓶？', '换两瓶，剩两个。喝完，手里有几个空瓶？', { rate: '-6%', pause: 1 }),
      B('是 2 个吗？不对！没换掉的 2 个，也要数！', '是两个吗？不对！没换掉的两个，也要数^！', UP),
      B('2 + 2 = 4 个，还能再换 1 瓶，', '二加二，有四个，还能，再换一瓶，'),
      B('一共能喝 2 + 1 = 3 瓶！', '一共能喝，二加一，三瓶！', OK)
    ],
    els: cat([lbl(960, 225, '3 个空瓶换 1 瓶，8 个空瓶，最多喝几瓶？', INK, [0, 0.2], { size: 56 })],
      bots(8, 3, 250, 390, ZB, [0, 0.5], { glow: function (j) { return j > 5 ? [2, '没换'] : undefined } }), pills(8, 3, 250, 390, ZB, [1, '换两']), [harrow(950, 1050, 390, ORANGE, [1, '换两'])],
      bots(2, 0, 1130, 390, ZB, [1, '换两', 0.4], { full: true, drink: [1, '喝完'] }), [
      lbl(1460, 390, '换 2 瓶', GREEN, [1, '换两', 0.5], { size: 56, glow: [4, '二加'] }),
      lbl(850, 545, '喝完，手里有几个空瓶？', ORANGE, [1, '手里'], { size: 54 }),
      lbl(300, 680, '2 个？', INK, [2, 0], { size: 62 }), cross(440, 680, [2, '不对'], 84),
      num(700, 680, '2 + 2 = 4', RED, [3, 0], 80)], bots(4, 3, 960, 680, ZB, [3, '四个']), pills(4, 3, 960, 680, ZB, [3, '再换']), [harrow(1300, 1400, 680, ORANGE, [3, '再换']), item('bottle', 1480, 680, 136, [3, '再换', 0.3]),
      lbl(1650, 680, '换 1 瓶', GREEN, [3, '再换', 0.4], { size: 52 }),
      stamp(600, 830, '一共喝 2 + 1 = 3 瓶', [4, '三瓶'], { size: 60 })
    ])
  })

  /* 6 你来试 */
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('你来试：2 个空瓶换 1 瓶，有 6 个空瓶，', '你来试：两个空瓶换一瓶，有六个空瓶，', Q),
      B('最多能喝几瓶？', '最多能喝几瓶？', Q5),
      B('第 1 轮：换 3 瓶，喝完有 3 个空瓶。', '第一轮：换三瓶，喝完，有三个空瓶。'),
      B('第 2 轮：换 1 瓶，剩 1 个，喝完有 2 个。', '第二轮：换一瓶，剩一个，喝完，一加一，有两个。'),
      B('第 3 轮：再换 1 瓶，喝完剩 1 个，停！', '第三轮：再换一瓶，喝完，剩一个，停！'),
      B('3 + 1 + 1 = 5，最多喝 5 瓶！', '三加一，再加一，等于五，最多喝五瓶！', OK)
    ],
    els: cat(ask('empty', '2 个空瓶换 1 瓶，有 6 个空瓶', [0, 0.2], '最多能喝几瓶？', [1, 0]), [
      slot('a6', 1720, 260, [1, '几瓶']), think('a6', [1, '几瓶', 0.6]), fill('a6', [5, '五瓶'], '5')],
      round(1, 6, 2, 410, { at: [0, 0.4], lab: [2, 0], ex: [2, '换三'], dr: [2, '喝完'], sum: [5, '三加'] }, { flat: true }),
      round(2, 3, 2, 545, { at: [3, 0.2], ex: [3, '换一'], gl: [3, '剩一'], dr: [3, '喝完'], sum: [5, '再加'] }),
      round(3, 2, 2, 680, { at: [4, 0.2], ex: [4, '再换'], dr: [4, '喝完'], st: [4, '停'], sum: [5, '再加'] }, { stop: true }), [
      num(800, 820, '3 + 1 + 1 = 5', RED, [5, '三加'], 80), stamp(1430, 820, '最多喝 5 瓶', [5, '五瓶', 0.5], { size: 62 })
    ])
  })

  S.push(mapScene(M, 1, '第一招学会了！要是汽水是买来的呢？', '第一招学会了！要是，汽水是买来的呢？'))

  /* 8 冲突 */
  S.push({
    tag: '第二招 | 没有空瓶！',
    beats: [
      B('小红买了 7 瓶汽水，3 个空瓶换 1 瓶，', '小红买了七瓶汽水，三个空瓶，能换一瓶，', Q),
      B('最多一共能喝几瓶？', '最多，一共能喝几瓶？', { rate: '-6%', pause: 0.6 }),
      B('可是，手里一个空瓶也没有，怎么换？', '可是，手里一个空瓶也没有，怎么换呢？', { pitch: '+8Hz', pause: 0.6 })
    ],
    els: cat([lbl(960, 225, '3 个空瓶换 1 瓶，买了 7 瓶，一共喝几瓶？', INK, [0, 0.2], { size: 56 }), item('kid1', 300, 450, 190, [0, 0.2]), lbl(300, 585, '小红', RED, [0, 0.2])],
      bots(7, 0, 560, 450, { s: 170, d: 130, p: 0 }, [0, '七瓶'], { full: true }), [
      lbl(720, 730, '空瓶：0 个', RED, [2, '一个'], { size: 62 }), stamp(1240, 730, '没法换？', [2, '怎么'], { color: ORANGE, size: 68 })
    ])
  })

  /* 9 第二招 */
  S.push({
    tag: '第二招 | 买的先喝掉',
    beats: [
      B('第二招：买的先喝掉！就有 7 个空瓶了。', '第二招：买的先喝掉！喝完七瓶，就有七个空瓶了。', UP),
      B('第 1 轮：换 2 瓶，剩 1 个；喝完有 3 个。', '第一轮：换两瓶，剩一个；喝完，一加二，有三个。'),
      B('第 2 轮：换 1 瓶，喝完剩 1 个，停！', '第二轮：换一瓶，喝完，剩一个，停！'),
      B('一共喝了 2 + 1 = 3 瓶吗？不对！', '一共喝了二加一，三瓶吗？不对！', { pause: 0.3 }),
      B('买的 7 瓶也是喝到的，要加上！', '买的七瓶，也是喝到的，要加上！'),
      B('7 + 2 + 1 = 10，一共喝 10 瓶！', '七加二，加一，等于十，一共喝十瓶！', OK)
    ],
    els: cat([lbl(960, 225, '3 个空瓶换 1 瓶，买了 7 瓶，一共喝几瓶？', INK, [0, 0.2], { size: 56 })],
      round(1, 7, 3, 370, { at: 0, lab: [1, 0], ex: [1, '换两'], gl: [1, '剩一'], dr: [1, '喝完'], sum: [5, '二加'] }, { bought: [0, '就有'] }),
      round(2, 3, 3, 505, { at: [2, 0.2], ex: [2, '换一'], dr: [2, '喝完'], st: [2, '停'], sum: [5, '加一'] }, { stop: true }), [
      num(600, 655, '2 + 1 = 3', GREY, [3, '二加'], 72), cross(860, 655, [3, '不对'], 84),
      lbl(1290, 655, '买的 7 瓶，也要加上', RED, [4, 0], { size: 56 }),
      num(760, 805, '7 + 2 + 1 = 10', RED, [5, '七加'], 84), stamp(1420, 805, '一共喝 10 瓶', [5, '十瓶'], { size: 66 })
    ])
  })

  /* 10 比一比 */
  S.push({
    tag: '第二招 | 比一比',
    beats: [
      B('比一比：2 个空瓶换 1 瓶。有 7 个空瓶，喝 6 瓶；', '比一比：两个空瓶换一瓶。有七个空瓶，能喝六瓶；'),
      B('要是买了 7 瓶呢？换来的，也是 6 瓶，', '要是，买了七瓶呢？换来的，也是六瓶，'),
      B('再加上买的 7 瓶：7 + 6 = 13，喝 13 瓶！', '再加上买的七瓶：七加六，等于十三，能喝十三瓶！', { pitch: '+5Hz', pause: 0.6 }),
      B('先看清楚：是有空瓶，还是买汽水。', '所以，先看清楚：是有空^瓶，还是买汽水。', { pause: 0.6 })
    ],
    els: cat([lbl(960, 225, '2 个空瓶换 1 瓶', INK, [0, 0.2], { size: 56 }),
      lbl(330, 390, '有 7 个空瓶', BLUE, [0, '有七'], { size: 58, glow: [3, '是有'] }), lbl(330, 600, '买 7 瓶汽水', RED, [1, 0], { size: 58, glow: [3, '买汽'] })],
      bots(7, 0, 580, 390, ZB, [0, '有七']), bots(7, 0, 580, 600, ZB, [1, '买了'], { full: true, glow: function () { return [2, '买的'] } }), [
      lbl(1290, 390, '换来 6 瓶', GREEN, [0, '能喝'], { size: 54 }), stamp(1590, 390, '喝 6 瓶', [0, '六瓶'], { size: 60 }),
      lbl(1290, 560, '换来 6 瓶', GREEN, [1, '换来'], { size: 54 }), num(1290, 650, '7 + 6 = 13', RED, [2, '七加'], 60), stamp(1590, 600, '喝 13 瓶', [2, '十三瓶'], { size: 60 }),
      lbl(960, 810, '先看清：是有空瓶，还是买汽水？', INK, [3, '先看'], { size: 60 })
    ])
  })

  /* 11 你来试 */
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('你来试：买 5 瓶汽水，2 个空瓶换 1 瓶，', '你来试：买五瓶汽水，两个空瓶换一瓶，', Q),
      B('最多一共能喝几瓶？', '最多，一共能喝几瓶？', Q5),
      B('先喝掉 5 瓶。第 1 轮：换 2 瓶，剩 1 个；', '先喝掉五瓶。第一轮：换两瓶，剩一个；'),
      B('喝完有 3 个。第 2 轮：换 1 瓶，又有 2 个；', '喝完，有三个。第二轮：换一瓶，喝完，又有两个；'),
      B('第 3 轮：再换 1 瓶，剩 1 个，停！', '第三轮：再换一瓶，喝完，剩一个，停！'),
      B('5 + 2 + 1 + 1 = 9，一共喝 9 瓶！', '买的五瓶，加二，加一，再加一，一共喝九瓶！', OK)
    ],
    els: cat(ask('bottle', '买 5 瓶汽水，2 个空瓶换 1 瓶', [0, 0.2], '最多一共能喝几瓶？', [1, 0]), [
      slot('a11', 1720, 260, [1, '几瓶']), think('a11', [1, '几瓶', 0.6]), fill('a11', [5, '九瓶'], '9')],
      round(1, 5, 2, 410, { at: [0, 0.4], lab: [2, '第一'], ex: [2, '换两'], gl: [2, '剩一'], dr: [3, '喝完'], sum: [5, '加二'] }, { bought: [2, '喝掉'], flat: true }),
      round(2, 3, 2, 545, { at: [3, '第二'], ex: [3, '换一'], dr: [3, '喝完#2'], sum: [5, '加一'] }),
      round(3, 2, 2, 680, { at: [4, 0.2], ex: [4, '再换'], dr: [4, '喝完'], st: [4, '停'], sum: [5, '再加'] }, { stop: true }), [
      num(780, 820, '5 + 2 + 1 + 1 = 9', RED, [5, 0.1], 78), stamp(1440, 820, '一共喝 9 瓶', [5, '九瓶', 0.5], { size: 62 })
    ])
  })

  S.push(mapScene(M, 2, '两招都学会了！来个挑战！', '两招都学会了！来个挑战！'))

  /* 13 挑战一 */
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('挑战一：3 个空瓶换 1 瓶，有 11 个空瓶，', '挑战一：三个空瓶换一瓶，有十一个空瓶，', Q),
      B('最多能喝几瓶？', '最多能喝几瓶？', Q5),
      B('有空瓶，用第一招。换 3 瓶，剩 2 个，', '已经有空^瓶，用第一招。换三瓶，剩两个，'),
      B('喝完 2 + 3 = 5 个，换 1 瓶，又剩 2 个；', '喝完，二加三，有五个；换一瓶，又剩两个；'),
      B('喝完有 3 个，再换 1 瓶，剩 1 个，停！', '喝完，有三个；再换一瓶，最后剩一个，停！'),
      B('3 + 1 + 1 = 5，最多喝 5 瓶！', '三加一，再加一，最多喝五瓶！', OK)
    ],
    els: cat(ask('empty', '3 个空瓶换 1 瓶，有 11 个空瓶', [0, 0.2], '最多能喝几瓶？', [1, 0]), [
      slot('a13', 1720, 260, [1, '几瓶']), think('a13', [1, '几瓶', 0.6]), fill('a13', [5, '五瓶'], '5')],
      round(1, 11, 3, 410, { at: [0, 0.4], lab: [2, 0], ex: [2, '换三'], gl: [2, '剩两'], dr: [3, '喝完'], sum: [5, '三加'] }, { flat: true }),
      round(2, 5, 3, 545, { at: [3, '有五'], ex: [3, '换一'], gl: [3, '又剩'], dr: [4, '喝完'], sum: [5, '加一'] }),
      round(3, 3, 3, 680, { at: [4, '有三'], ex: [4, '再换'], dr: [4, '最后'], st: [4, '停'], sum: [5, '再加'] }, { stop: true }), [
      node(330, 820, 420, '① 一轮一轮换', BLUE, [2, '第一招'], { size: 46 }),
      num(850, 820, '3 + 1 + 1 = 5', RED, [5, '三加'], 78), stamp(1440, 820, '最多喝 5 瓶', [5, '五瓶', 0.5], { size: 62 })
    ])
  })

  /* 14 挑战二 */
  S.push({
    tag: '挑战 | 别忘了买的',
    beats: [
      B('挑战二：买 9 瓶汽水，3 个空瓶换 1 瓶，', '挑战二：买九瓶汽水，三个空瓶换一瓶，', Q),
      B('最多一共能喝几瓶？', '最多，一共能喝几瓶？', Q5),
      B('用第二招，先喝掉 9 瓶，9 个空瓶换 3 瓶；', '用第二招，先喝掉九瓶，九个空瓶，换三瓶；'),
      B('喝完有 3 个，再换 1 瓶，剩 1 个，停！', '喝完，有三个；再换一瓶，最后剩一个，停！'),
      B('9 + 3 + 1 = 13，一共喝 13 瓶！', '九加三，加一，等于十三，一共喝十三瓶！', OK)
    ],
    els: cat(ask('bottle', '买 9 瓶汽水，3 个空瓶换 1 瓶', [0, 0.2], '最多一共能喝几瓶？', [1, 0]), [
      slot('a14', 1720, 260, [1, '几瓶']), think('a14', [1, '几瓶', 0.6]), fill('a14', [4, '十三瓶'], '13')],
      round(1, 9, 3, 440, { at: [0, 0.4], lab: [2, '九个'], ex: [2, '换三'], dr: [3, '喝完'], sum: [4, '九加'] }, { bought: [2, '喝掉'], flat: true }),
      round(2, 3, 3, 600, { at: [3, '有三'], ex: [3, '再换'], dr: [3, '最后'], st: [3, '停'], sum: [4, '加一'] }, { stop: true }), [
      node(330, 790, 420, '② 买的先喝掉', RED, [2, '第二招'], { size: 46 }),
      num(860, 790, '9 + 3 + 1 = 13', RED, [4, '九加'], 78), stamp(1470, 790, '一共喝 13 瓶', [4, '十三瓶', 0.5], { size: 62 })
    ])
  })

  /* 15 口诀 */
  S.push({
    tag: '记住口诀',
    beats: [
      B('喝完瓶子别扔掉，凑够就去换一瓶；', '口诀：喝完瓶子，别扔掉，凑够，就去换一瓶；', { rate: '-15%' }),
      B('一轮一轮慢慢数，直到不够换为止。', '一轮一轮，慢慢数^，直到不够换，为止。', { rate: '-15%', pause: 0.6 })
    ],
    els: [
      { t: 'paper', x: 960, y: 480, w: 1440, h: 420, at: 0 },
      { t: 'chant', x: 960, y: 400, s: '喝完瓶子别扔掉，凑够就去换一瓶；', color: BLUE, size: 76, at: [0, '喝完'] },
      { t: 'chant', x: 960, y: 570, s: '一轮一轮慢慢数，直到不够换为止。', color: RED, size: 76, at: 1 }
    ]
  })

  /* 16 结尾 */
  S.push({
    tag: '今天学会了',
    beats: [
      B('想一想：3 个空瓶换 1 瓶汽水，', '想一想：三个空瓶，可以换一瓶汽水，', Q),
      B('想一共喝到 10 瓶，至少要买几瓶？', '小红想一共喝到十瓶，至少要买几瓶？', { rate: '-6%', pause: 1 }),
      B('快去练习纸上试试吧！', '快去练习纸上，试试吧！')
    ],
    els: cat(mapEls(M, 0, true), MX.map(function (x) { return check(x + 215, 705, 0, { sfx: false }) }), [
      lbl(960, 775, '3 个空瓶换 1 瓶，想一共喝到 10 瓶', BLUE, [0, 0.4], { size: 50, out: [2, 0] }),
      lbl(960, 860, '至少要买几瓶？', INK, [1, '至少'], { size: 50, out: [2, 0] }),
      { t: 'tape', x: 960, y: 835, s: '快去练习纸上试试吧！', size: 50, at: [2, 0.1] }
    ])
  })

  /* 封面 */
  S.cover = {
    tag: null,
    els: cat([
      { t: 'txt', x: 960, y: 105, s: '奥数 · 生活中的数学 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 280, s: '空瓶换水', size: 160, at: 0 },
      { t: 'txt', x: 960, y: 430, s: '一轮一轮换 · 买的先喝掉', size: 60, color: RED, font: 'kl', at: 0 },
      harrow(1130, 1240, 640, ORANGE, 0), lbl(960, 855, '喝完又是空瓶，最多喝几瓶？', BLUE, 0, { size: 66 })
    ], bots(7, 2, 420, 640, { s: 180, d: 90, p: 34 }, 0), pills(7, 2, 420, 640, { s: 180, d: 90, p: 34 }, 0), bots(3, 0, 1320, 640, { s: 180, d: 90, p: 34 }, 0, { full: true }))
  }
  S.cover.els.forEach(function (e) { e.at = 0 })
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
