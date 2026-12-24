/* 分堆与枚举 · 讲解视频分镜（2026-12-24 重做，method 两招，招名和口诀照讲解页；two / differ 归第一招，three 归第二招）
 * 先想一想：7 个苹果，小明分 1 和 6、小红分 6 和 1，算同一种。
 * 第一招 列到一半停：7 分两堆 3 种；小心 10 分两堆不一样多 4 种、每堆至少 2 个再划掉 1 和 9 剩 3 种；你来试 8 颗糖 4 种（4 和 4 要算）；
 *   找漏了哪一种（9：漏 3 和 6）；你来试 哪几行多写了（9：多 2 行）；倒过来问：正好 4 种，最多 9 个、最少 8 个。
 * 第二招 从小到大排（冲突：1、1、5 / 1、5、1 / 5、1、1 重复）：7 分三堆 4 种；你来试 6 个西瓜 3 种；随手写的 4 行其实 2 种。
 * 挑战：8 个桃子分三堆漏了 1、3、4（第二招）；12 个橘子分两堆不一样多，多的那堆最少 7 个（第一招）。拓展：lesson.think，只问不答。
 * groups() 一堆一圈的东西；text2() 一行分法的字；bars() 两堆合成的长条。公用 helper 和 huochai 一样，来自 paidui。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'

  /* 一句：say 里字后面加 ^ 或 ~ 定读音，逐字写明；字幕和锚点不受影响 */
  var RD = { '数^': '蜀', '数~': '树', '行^': '航', '划^': '画', '差^': '岔', '挨^': '哀', '倒^': '到', '几^': '挤' }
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

  /* 几堆东西排一行：p = [1, 6]，每堆外面一个圈；返回里带 w（总宽） */
  var GC = [BLUE, RED, GREEN]
  function groups(k, p, x, y, size, g, at, o) {
    var e = [], cx = x
    p.forEach(function (n, i) {
      var w = n * g + size * 0.45
      e.push(svg(cx, y - size * 0.75, w, size * 1.5, '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (size * 1.5 - 6) + '" rx="' + size * 0.55 + '" fill="rgba(255,250,240,0.7)" stroke="' + GC[i] + '" stroke-width="5"/>', add(at, i * 0.15), o))
      for (var j = 0; j < n; j++) e.push(item(k, cx + size * 0.225 + g * (j + 0.5), y, size, add(at, i * 0.15 + j * 0.03), o))
      cx += w + size * 0.4
    })
    e.w = cx - x
    return e
  }
  function rowOf(k, n, cx, y, size, g, at, o) { var e = []; for (var i = 0; i < n; i++) e.push(item(k, cx + (i - (n - 1) / 2) * g, y, size, add(at, i * 0.05), o)); return e }
  function he(p) { return p.join(' 和 ') }
  function dun(p) { return p.join('、') }

  var M = {
    name: '分堆与枚举', w: 420,
    sit: ['分成两堆', '分成三堆'],
    mov: ['① 列到一半停', '② 从小到大排'],
    kw: [[0, 0.2], [1, 0]], kw2: [[0, '列到'], [1, '从小']]
  }

  /* 0 开场 */
  S.push({
    tag: null,
    beats: [B('小朋友，你好！', '小朋友，你好！', UP), B('今天，我们来学分堆与枚举！', '今天，我们来学分堆与枚举！')],
    els: cat([
      { t: 'txt', x: 960, y: 230, s: '奥数 · 计数与枚举', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 370, s: '分堆与枚举', size: 130, at: [0, 0.2] }
    ], groups('apple', [3, 4], 505, 660, 110, 114, [0, 0.6]))
  })

  /* 1 先想一想 */
  S.push({
    tag: '先想一想',
    beats: [
      B('7 个苹果，分成两堆。', '七个苹果，分成两堆。'),
      B('小明分成 1 个和 6 个，小红分成 6 个和 1 个。', '小明分成一个和六个，小红分成六个和一个。'),
      B('这算两种分法吗？', '这算两种分法吗？', { rate: '-6%', pause: 1 }),
      B('不算！换个位置，是同一种。', '不算！只是换了个位置，是同一种。', UP),
      B('一共有几种？随便写，会重复，也会漏。', '一共有几种？随便写，会重复，也会漏掉。', { pause: 0.4 })
    ],
    els: cat(rowOf('apple', 7, 960, 245, 96, 112, [0, 0.2]), [
      item('kid0', 400, 420, 130, [1, '小明']), lbl(400, 510, '小明', BLUE, [1, '小明']),
      item('kid1', 400, 620, 130, [1, '小红']), lbl(400, 710, '小红', RED, [1, '小红']),
      lbl(1330, 425, '1 和 6', INK, [1, '一个和'], { size: 68, glow: [3, '换了'] }), lbl(1330, 625, '6 和 1', INK, [1, '六个和'], { size: 68, glow: [3, '换了'] }),
      stamp(1590, 525, '同一种', [3, '同一种'], { size: 64 }),
      lbl(960, 815, '一共有几种？怎么写才不重复、不漏掉？', RED, [4, 0], { size: 56 })
    ], groups('apple', [1, 6], 570, 425, 72, 76, [1, '一个和']), groups('apple', [6, 1], 570, 625, 72, 76, [1, '六个和']))
  })

  /* 2 地图 */
  S.push({
    tag: '今天学什么',
    beats: [
      B('分成两堆：列到一半停；', '分成两堆，用第一招：列到一半停；'),
      B('分成三堆：从小到大排。', '分成三堆，用第二招：从小到大排。', { pause: 0.4 })
    ],
    els: mapEls(M, 0, false)
  })

  /* 3 第一招 */
  var Y3 = [345, 455, 565, 675]
  S.push({
    tag: '第一招 | 列到一半停',
    beats: [
      B('第一招：小堆从 1 开始，一行一行往下列。', '第一招：小堆从一开始，一行^一行^，往下列。'),
      B('小堆 1 个，大堆就是 6 个；', '小堆一个，大堆就是六个；'),
      B('再列 2 和 5，3 和 4。', '再列，二和五，三和四。'),
      B('再往下，4 和 3？就是 3 和 4，重复了，停！', '再往下，四和三？就是三和四，重复了，停！', UP),
      B('列了 3 行，就是 3 种分法！', '列了三行^，就是三种分法！', OK)
    ],
    els: cat([
      item('apple', 480, 225, 90, [0, 0.2]), lbl(1000, 225, '7 个苹果分成两堆，有几种分法？', INK, [0, 0.2], { size: 56 }),
      lbl(900, 345, '1 和 6', INK, [1, 0], { size: 68, glow: [4, '三种'] }), lbl(900, 455, '2 和 5', INK, [2, '二和'], { size: 68, glow: [4, '三种'] }), lbl(900, 565, '3 和 4', INK, [2, '三和'], { size: 68, glow: [4, '三种'] }),
      lbl(900, 675, '4 和 3', GREY, [3, '四和'], { size: 68 }), cross(1050, 675, [3, '重复'], 72), lbl(1260, 675, '和 3 和 4 一样', GREY, [3, '就是'], { size: 48 }),
      lbl(1290, 345, '小堆从 1 开始', BLUE, [0, '小堆'], { size: 54 }), stamp(1590, 675, '停！', [3, '停'], { color: ORANGE, size: 66 }),
      stamp(1430, 500, '一共 3 种', [4, '三种'], { size: 70 })
    ], groups('apple', [1, 6], 230, 345, 62, 66, [1, 0]), groups('apple', [2, 5], 230, 455, 62, 66, [2, '二和']), groups('apple', [3, 4], 230, 565, 62, 66, [2, '三和']), groups('apple', [4, 3], 230, 675, 62, 66, [3, '四和']))
  })

  /* 4 小心：多了一条要求 */
  var Y4 = [330, 425, 520, 615, 710], P4 = [[1, 9], [2, 8], [3, 7], [4, 6], [5, 5]]
  var A4 = [[0, 0.5], [0, 0.8], [0, 1.1], [0, 1.4], [0, 1.7]]
  S.push({
    tag: '第一招 | 小心',
    beats: [
      B('小心！10 个分两堆，两堆不能一样多呢？', '小心！十个分两堆，两堆不能一样多呢？', Q),
      B('还是从 1 列起。5 和 5 一样多，划掉！', '还是从一列起。五和五，一样多，划^掉！'),
      B('剩下 4 行，是 4 种。', '剩下四行^，是四种。', { pause: 0.6 }),
      B('要是每堆至少 2 个呢？', '要是，每堆至少两个呢？', Q),
      B('小堆要从 2 开始，1 和 9 也划掉，剩 3 种！', '小堆，要从二开始，一和九也划^掉，剩下三种！', OK)
    ],
    els: cat([lbl(960, 225, '10 个苹果分两堆，两堆不能一样多', INK, [0, 0.2], { size: 56 })],
      cat.apply(null, P4.map(function (p, i) { return groups('apple', p, 200, Y4[i], 50, 53, A4[i]) })),
      P4.map(function (p, i) { return lbl(940, Y4[i], he(p), INK, A4[i], { size: 62, glow: i < 4 ? [2, '四种'] : undefined }) }), [
      cross(1090, 710, [1, '掉'], 68), lbl(1260, 710, '一样多', RED, [1, '一样多'], { size: 50 }),
      stamp(1480, 425, '4 种', [2, '四种'], { size: 66, out: [3, 0] }),
      lbl(1480, 440, '每堆至少 2 个呢？', ORANGE, [3, 0], { size: 58 }),
      cross(1090, 330, [4, '掉'], 68), lbl(1390, 330, '小堆从 2 开始', RED, [4, '小堆'], { size: 50 }),
      stamp(1480, 570, '3 种', [4, '三种'], { size: 66 })
    ])
  })

  /* 5 你来试 */
  var Y5 = [395, 490, 585, 680], P5 = [[1, 7], [2, 6], [3, 5], [4, 4]], K5 = ['一和', '二和', '三和', '四和']
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('你来试：8 颗糖，分成两堆，', '你来试：八颗糖，分成两堆，', Q),
      B('有几种分法？', '有几种分法？', Q5),
      B('从 1 列起：1 和 7，2 和 6，3 和 5，4 和 4。', '从一列起：一和七，二和六，三和五，四和四。'),
      B('没说不能一样多，4 和 4 也算。', '没说不能一样多，四和四，也算。'),
      B('再往下就重复了，停！一共 4 种！', '再往下就重复了，停！一共四种！', OK)
    ],
    els: cat(ask('candy', '8 颗糖分成两堆，每堆至少 1 颗', [0, 0.2], '有几种分法？', [1, 0]), rowOf('candy', 8, 960, 490, 110, 122, [0, 0.4], { out: [2, 0] }), [
      slot('a5', 1560, 620, [1, '几种']), think('a5', [1, '几种', 0.6]), fill('a5', [4, '四种'], '4'), stamp(1560, 790, '一共 4 种', [4, '四种', 0.5]),
      lbl(1210, 680, '也算！', GREEN, [3, '也算'], { size: 54 })
    ], cat.apply(null, P5.map(function (p, i) { return groups('candy', p, 230, Y5[i], 56, 62, [2, K5[i]]) })),
      P5.map(function (p, i) { return lbl(980, Y5[i], he(p), INK, [2, K5[i]], { size: 62, glow: i === 3 ? [3, '四和'] : undefined }) }))
  })

  /* 6 找漏了哪一种 */
  var Y6 = [400, 505, 610, 715], P6 = [[1, 8], [2, 7], [3, 6], [4, 5]]
  S.push({
    tag: '第一招 | 找漏了哪种',
    beats: [
      B('换个问法：9 个分两堆，小红写了 3 种，', '换个问法：九个苹果分两堆，小红写了三种，', Q),
      B('还漏了哪一种？', '还漏了哪一种？', { rate: '-6%', pause: 0.4 }),
      B('自己从 1 列一遍，再一行一行对。', '自己从一列一遍，再一行^一行^，对一对。'),
      B('1 和 8，有；2 和 7，就是 7 和 2，有；', '一和八，有；二和七，就是七和二，也有；'),
      B('4 和 5，有；3 和 6 没有，漏的就是它！', '四和五，也有；三和六，没有，漏掉的就是它！', OK)
    ],
    els: cat([
      item('kid1', 400, 235, 120, [0, 0.2]), lbl(1020, 235, '9 个苹果分两堆，小红漏了哪一种？', INK, [0, 0.2], { size: 56 }),
      lbl(560, 335, '小红写的', GREY, [0, '小红'], { size: 46 }),
      node(560, 420, 300, '5 和 4', INK, [0, '小红', 0.2], { size: 60 }), node(560, 540, 300, '1 和 8', INK, [0, '小红', 0.4], { size: 60 }), node(560, 660, 300, '7 和 2', INK, [0, '小红', 0.6], { size: 60 }),
      lbl(1180, 325, '自己列', BLUE, [2, '自己'], { size: 46 })
    ], P6.map(function (p, i) { return lbl(1180, Y6[i], he(p), INK, [2, '自己', 0.3 + i * 0.3], { size: 66, out: i === 2 ? [4, '没有'] : undefined, glow: [[3, '一和'], [3, '二和'], [4, '三和'], [4, '四和']][i] }) }), [
      lbl(1180, 610, '3 和 6', RED, [4, '没有'], { size: 66 }),
      line2(715, 540, 1070, 400, [3, '有']), check(1370, 400, [3, '有']),
      line2(715, 660, 1070, 505, [3, '也有']), check(1370, 505, [3, '也有']),
      line2(715, 420, 1070, 715, [4, '也有']), check(1370, 715, [4, '也有']),
      stamp(1500, 610, '漏了 3 和 6', [4, '没有'], { size: 60 })
    ])
  })

  /* 7 你来试：哪几行多写了 */
  var P7 = [[1, 8], [2, 7], [3, 6], [4, 5], [5, 4], [6, 3]]
  function xy7(i) { return [i < 3 ? 520 : 1000, 410 + (i % 3) * 105] }
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('你来试：还是 9 个，小明一口气写了 6 行。', '你来试：还是九个苹果，小明一口气，写了六行^。', Q),
      B('有几行是多写的？', '有几行^，是多写的？', Q5),
      B('看哪里前面的数，比后面的数大：', '看哪里，前面的数~，比后面的数~大：'),
      B('5 和 4，6 和 3，都重复了，多写了 2 行！', '五和四，六和三，都重复了，多写了两行^！', OK)
    ],
    els: cat(ask('kid0', '9 个苹果分两堆，小明写了 6 行', [0, 0.2], '有几行是多写的？', [1, 0]),
      P7.map(function (p, i) { return node(xy7(i)[0], xy7(i)[1], 300, he(p), INK, [0, '小明', 0.1 + i * 0.15], { size: 60, glow: i === 4 ? [3, '五和'] : i === 5 ? [3, '六和'] : undefined }) }), [
      slot('a7', 1560, 560, [1, 0.3]), think('a7', [1, '多写', 0.6]), fill('a7', [3, '多写'], '2'), stamp(1560, 720, '多写 2 行', [3, '多写', 0.5]),
      cross(1200, 515, [3, '五和', 0.3], 76), cross(1200, 620, [3, '六和', 0.3], 76),
      lbl(760, 780, '前面比后面大，就是重复了', RED, [2, '前面'], { size: 54 })
    ])
  })

  /* 8 倒过来问 */
  S.push({
    tag: '第一招 | 倒过来问',
    beats: [
      B('倒过来问：正好有 4 种分法，最多有几个苹果？', '倒^过来问：正好有四种分法，最多有几个苹果？', Q),
      B('小堆从 1 列起，4 种，最后一行小堆就是 4。', '小堆从一列起，有四种，最后一行^，小堆就是四。'),
      B('4 和 4 是 8 个，4 和 5 是 9 个；', '四和四，是八个；四和五，是九个；'),
      B('4 和 6 不行，还能再列 5 和 5，就有 5 种了。', '四和六不行，还能再列五和五，就有五种了。'),
      B('所以，最多 9 个，最少 8 个！', '所以，最多九个，最少，八个！', OK)
    ],
    els: cat([
      lbl(960, 225, '分两堆，正好有 4 种分法，最多有几个苹果？', INK, [0, 0.2], { size: 56 }),
      lbl(360, 345, '1 和 ?', INK, [1, '从一'], { size: 60 }), lbl(360, 435, '2 和 ?', INK, [1, '从一', 0.35], { size: 60 }), lbl(360, 525, '3 和 ?', INK, [1, '从一', 0.7], { size: 60 }), lbl(360, 615, '4 和 ?', RED, [1, '最后'], { size: 60, glow: [1, '就是'] }),
      lbl(360, 715, '最后一行', RED, [1, '最后'], { size: 46 })
    ], groups('apple', [4, 4], 620, 370, 60, 64, [2, '四和四']), groups('apple', [4, 5], 620, 500, 60, 64, [2, '四和五']), groups('apple', [4, 6], 620, 630, 60, 64, [3, '四和六']), [
      lbl(1450, 370, '一共 8 个', INK, [2, '八个'], { size: 56, glow: [4, '八个'] }), lbl(1450, 500, '一共 9 个', INK, [2, '九个'], { size: 56, glow: [4, '九个'] }),
      cross(1380, 630, [3, '再列'], 70), lbl(1580, 630, '还有 5 和 5', GREY, [3, '五和五'], { size: 48 }),
      stamp(1180, 790, '最多 9 个，最少 8 个', [4, '最多'], { size: 62 })
    ])
  })

  S.push(mapScene(M, 1, '第一招学会了！要是分成三堆呢？', '第一招学会了！要是，分成三堆呢？'))

  /* 10 冲突 */
  S.push({
    tag: '第二招 | 重复了！',
    beats: [
      B('7 个苹果，分成三堆，有几种分法？', '七个苹果，分成三堆，有几种分法？', Q),
      B('随手写：1、1、5；1、5、1；5、1、1……', '随手写：一，一，五；一，五，一；五，一，一……'),
      B('哎呀，这三行是同一种，全重复了！', '哎呀，这三行^，是同一种，全重复了！', { pitch: '+5Hz', pause: 0.5 })
    ],
    els: cat([lbl(960, 235, '7 个苹果分成三堆，有几种分法？', INK, [0, 0.2], { size: 58 })],
      groups('apple', [1, 1, 5], 380, 380, 76, 80, [1, 0.6]), groups('apple', [1, 5, 1], 380, 515, 76, 80, [1, 2.4]), groups('apple', [5, 1, 1], 380, 650, 76, 80, [1, 4.2]), [
      lbl(1240, 380, '1、1、5', INK, [1, 0.6], { size: 66, glow: [2, 0.2] }), lbl(1240, 515, '1、5、1', INK, [1, 2.4], { size: 66, glow: [2, 0.4] }), lbl(1240, 650, '5、1、1', INK, [1, 4.2], { size: 66, glow: [2, 0.6] }),
      stamp(1590, 515, '重复了！', [2, '全重复'], { color: ORANGE, size: 68 })
    ])
  })

  /* 11 第二招 */
  S.push({
    tag: '第二招 | 从小到大排',
    beats: [
      B('第二招：从小到大排，后面的堆不比前面小。', '第二招：从小到大排，后面的堆，不能比前面的小。'),
      B('第一堆 1 个：1、1、5；1、2、4；1、3、3。', '第一堆一个：一，一，五；一，二，四；一，三，三。'),
      B('再往下，1、4、2？第三堆小了，停！', '再往下，一，四，二？第三堆，比第二堆小了，停！', UP),
      B('第一堆 2 个：2、2、3；3 个就不够分了。', '第一堆两个：二，二，三；第一堆要是三个，就不够分了。'),
      B('一共 4 种，不重复，也不漏！', '一共四种，不重复，也不漏！', OK)
    ],
    els: cat([
      lbl(960, 215, '规矩：后面的堆，不能比前面的小', RED, [0, 0.2], { size: 56 }),
      lbl(480, 305, '第一堆是 1', BLUE, [1, 0], { size: 48 }), lbl(1420, 305, '第一堆是 2', BLUE, [3, 0], { size: 48 })
    ], groups('apple', [1, 1, 5], 390, 390, 52, 55, [1, 1.0]), groups('apple', [1, 2, 4], 390, 485, 52, 55, [1, '二']), groups('apple', [1, 3, 3], 390, 580, 52, 55, [1, '三']), groups('apple', [1, 4, 2], 390, 675, 52, 55, [2, 0.6]),
    groups('apple', [2, 2, 3], 1290, 390, 52, 55, [3, 0.9]), [
      lbl(250, 390, '1、1、5', INK, [1, 1.0], { size: 58, glow: [4, 0.2] }), lbl(250, 485, '1、2、4', INK, [1, '二'], { size: 58, glow: [4, 0.4] }), lbl(250, 580, '1、3、3', INK, [1, '三'], { size: 58, glow: [4, 0.6] }),
      lbl(250, 675, '1、4、2', GREY, [2, 0.6], { size: 58 }), cross(960, 675, [2, '停'], 72), lbl(530, 765, '第三堆比第二堆小了，停', RED, [2, '第三堆'], { size: 46 }),
      lbl(1150, 390, '2、2、3', INK, [3, 0.9], { size: 58, glow: [4, 0.8] }), lbl(1420, 510, '第一堆是 3：不够分了', GREY, [3, '第一堆#2'], { size: 48 }),
      stamp(1420, 700, '一共 4 种', [4, '四种'], { size: 70 })
    ])
  })

  /* 12 第二招 你来试 */
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('你来试：6 个西瓜，分成三堆，', '你来试：六个西瓜，分成三堆，', Q),
      B('有几种分法？', '有几种分法？', Q5),
      B('第一堆 1 个：1、1、4；1、2、3；', '第一堆一个：一，一，四；一，二，三；'),
      B('第一堆 2 个：2、2、2。', '第一堆两个：二，二，二。'),
      B('列了 3 行，一共 3 种！', '列了三行^，一共三种！', OK)
    ],
    els: cat(ask('melon', '6 个西瓜分成三堆，每堆至少 1 个', [0, 0.2], '有几种分法？', [1, 0]), rowOf('melon', 6, 960, 500, 130, 145, [0, 0.4], { out: [2, 0] }),
      groups('melon', [1, 1, 4], 480, 420, 78, 84, [2, 1.0]), groups('melon', [1, 2, 3], 480, 545, 78, 84, [2, '二']), groups('melon', [2, 2, 2], 480, 670, 78, 84, [3, 0.9]), [
      lbl(330, 420, '1、1、4', INK, [2, 1.0], { size: 62 }), lbl(330, 545, '1、2、3', INK, [2, '二'], { size: 62 }), lbl(330, 670, '2、2、2', INK, [3, 0.9], { size: 62 }),
      slot('a12', 1560, 560, [1, '几种']), think('a12', [1, '几种', 0.6]), fill('a12', [4, '三种'], '3'), stamp(1560, 730, '一共 3 种', [4, '三种', 0.5])
    ])
  })

  /* 13 随手写的有重复 */
  var Y13 = [385, 480, 575, 670], R13 = [[2, 4, 1], [1, 3, 3], [4, 1, 2], [3, 1, 3]], C13 = [BLUE, GREEN, BLUE, GREEN]
  S.push({
    tag: '第二招 | 先排好再对',
    beats: [
      B('7 个苹果分三堆，小明随手写了 4 行，', '七个苹果分三堆，小明随手写了四行^，', Q),
      B('其实只有几种？', '其实，只有几种？', { rate: '-6%', pause: 0.8 }),
      B('先把每一行，都从小到大排好。', '先把每一行^，都从小到大排好。'),
      B('一样的就是重复的：其实只有 2 种！', '一样的，就是重复的：其实，只有两种！', OK),
      B('找漏了哪一种，也要先排好再对。', '找漏了哪一种，也要先排好再对。', { pause: 0.4 })
    ],
    els: cat([item('kid0', 400, 235, 120, [0, 0.2]), lbl(1020, 235, '7 个苹果分三堆，其实只有几种？', INK, [0, 0.2], { size: 56 })],
      R13.map(function (p, i) { return lbl(500, Y13[i], dun(p), INK, [0, '小明', 0.2 + i * 0.25], { size: 66 }) }),
      R13.map(function (p, i) { return harrow(660, 800, Y13[i], GREY, [2, '从小', i * 0.35]) }),
      R13.map(function (p, i) { return lbl(960, Y13[i], dun(p.slice().sort()), C13[i], [2, '从小', 0.2 + i * 0.35], { size: 66, glow: [3, i % 2 ? '重复' : '一样'] }) }), [
      cross(1130, 575, [3, '重复'], 68), cross(1130, 670, [3, '重复', 0.3], 68),
      stamp(1470, 500, '其实 2 种', [3, '只有'], { size: 68 }), lbl(960, 800, '找重复、找漏，都先从小到大排好', RED, [4, 0], { size: 54 })
    ])
  })

  S.push(mapScene(M, 2, '两招都学会了！来个挑战！', '两招都学会了！来个挑战！'))

  /* 15 挑战一：three:lou */
  var Y15 = [400, 485, 570, 655, 740], L15 = [[1, 1, 6], [1, 2, 5], [1, 3, 4], [2, 2, 4], [2, 3, 3]]
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('挑战一：8 个桃子分三堆，小红写了 4 种，', '挑战一：八个桃子分三堆，小红写了四种，', Q),
      B('还漏了哪一种？', '还漏了哪一种？', Q5),
      B('三堆，用第二招，从小到大列一遍：', '分三堆，用第二招，从小到大，列一遍：'),
      B('1、1、6，有；1、2、5，有；1、3、4，没有！', '一，一，六，有；一，二，五，有；一，三，四，没有！'),
      B('漏掉的就是 1、3、4！', '漏掉的，就是一，三，四！', OK)
    ],
    els: cat(ask('peach', '8 个桃子分成三堆，小红写了 4 种', [0, 0.2], '还漏了哪一种？', [1, 0]),
      [[2, 3, 3], [1, 2, 5], [2, 2, 4], [1, 1, 6]].map(function (p, i) { return node(420, 410 + i * 95, 320, dun(p), INK, [0, '小红', 0.1 + i * 0.2], { size: 56 }) }),
      L15.map(function (p, i) { return lbl(940, Y15[i], dun(p), i === 2 ? RED : INK, i < 3 ? [3, [0, '二', '三'][i]] : [4, 0.1 + i * 0.1], { size: 62, glow: i === 2 ? [4, '就是'] : undefined }) }), [
      check(1130, 400, [3, '有']), check(1130, 485, [3, '有#2']), lbl(1165, 570, '没有写', RED, [3, '没有'], { size: 48 }), check(1130, 655, [4, 0.6], { sfx: false }), check(1130, 740, [4, 0.7], { sfx: false }),
      slot('a15', 1530, 560, [1, 0.3], 230), think('a15', [1, '哪一种', 0.6]), fill('a15', [4, '就是'], '<span style="font-size:36%;white-space:nowrap">1、3、4</span>'), stamp(1530, 760, '漏了 1、3、4', [4, '就是', 0.6]),
      node(690, 840, 420, '② 从小到大排', RED, [2, '第二招'], { size: 46 })
    ])
  })

  /* 16 挑战二：differ:da */
  function bar(a, b, y, at, o) { var u = 46, h = 54; return svg(330, y - h / 2, 12 * u + 8, h, '<rect x="4" y="4" width="' + a * u + '" height="' + (h - 8) + '" fill="#cfe0f2" stroke="' + BLUE + '" stroke-width="4"/><rect x="' + (4 + a * u) + '" y="4" width="' + b * u + '" height="' + (h - 8) + '" fill="#f6d3cf" stroke="' + RED + '" stroke-width="4"/><text x="' + (4 + a * u / 2) + '" y="' + (h / 2 + 12) + '" font-family="Num" font-weight="600" font-size="34" text-anchor="middle" fill="' + INK + '">' + a + '</text><text x="' + (4 + a * u + b * u / 2) + '" y="' + (h / 2 + 12) + '" font-family="Num" font-weight="600" font-size="34" text-anchor="middle" fill="' + INK + '">' + b + '</text>', at, o) }
  S.push({
    tag: '挑战 | 找最后一行',
    beats: [
      B('挑战二：12 个橘子分两堆，两堆不能一样多，', '挑战二：十二个橘子分两堆，两堆，不能一样多，', Q),
      B('多的那堆，最少有几个？', '多的那堆，最少有几个？', Q5),
      B('用第一招往下列：多的那堆越来越小。', '用第一招，往下列：多的那堆，越来越小。'),
      B('列到 5 和 7。再往下 6 和 6，一样多，不行！', '列到五和七。再往下，六和六，一样多，不行！'),
      B('所以，多的那堆最少 7 个！', '所以，多的那堆，最少，七个！', OK)
    ],
    els: cat(ask('orange', '12 个橘子分两堆，两堆不能一样多', [0, 0.2], '多的那堆最少有几个？', [1, 0]), rowOf('orange', 12, 700, 480, 78, 84, [0, 0.4], { out: [2, 0] }),
      [1, 2, 3, 4, 5, 6].map(function (a, i) { return bar(a, 12 - a, 390 + i * 68, i < 4 ? [2, '往下列', i * 0.35] : i === 4 ? [3, 0.1] : [3, '六和六'], { glow: i === 4 ? [4, '多的'] : undefined }) }), [
      cross(960, 730, [3, '不行'], 64), lbl(1130, 730, '一样多', RED, [3, '一样多'], { size: 48 }), lbl(1080, 662, '最后一行', GREEN, [4, 0], { size: 48 }),
      slot('a16', 1560, 540, [1, 0.3]), think('a16', [1, '几个', 0.6]), fill('a16', [4, '七个'], '7'), stamp(1560, 710, '最少 7 个', [4, '七个', 0.5]),
      node(620, 840, 420, '① 列到一半停', BLUE, [2, '第一招'], { size: 46 })
    ])
  })

  /* 17 口诀 */
  S.push({
    tag: '记住口诀',
    beats: [
      B('小堆从一起，列到一半停；', '口诀：小堆，从一起，列到一半，停；', { rate: '-15%' }),
      B('换位一样的，只能算一种。', '换位，一样的，只能算一种。', { rate: '-15%', pause: 0.6 })
    ],
    els: [
      { t: 'paper', x: 960, y: 480, w: 1300, h: 420, at: 0 },
      { t: 'chant', x: 960, y: 400, s: '小堆从一起，列到一半停；', color: BLUE, size: 76, at: [0, '小堆'] },
      { t: 'chant', x: 960, y: 570, s: '换位一样的，只能算一种。', color: RED, size: 76, at: 1 }
    ]
  })

  /* 18 结尾 */
  S.push({
    tag: '今天学会了',
    beats: [
      B('想一想：把 7 个苹果分成四堆，', '想一想：把七个苹果，分成四堆，', Q),
      B('每堆至少 1 个，有几种分法？', '每堆至少一个，有几种分法？', { rate: '-6%', pause: 1 }),
      B('快去练习纸上试试吧！', '快去练习纸上，试试吧！')
    ],
    els: cat(mapEls(M, 0, true), MX.map(function (x) { return check(x + 215, 705, 0, { sfx: false }) }), [
      lbl(960, 775, '7 个苹果分成四堆，每堆至少 1 个', BLUE, [0, 0.4], { size: 50, out: [2, 0] }),
      lbl(960, 860, '有几种分法？', INK, [1, '几种'], { size: 50, out: [2, 0] }),
      { t: 'tape', x: 960, y: 835, s: '快去练习纸上试试吧！', size: 50, at: [2, 0.1] }
    ])
  })

  /* 封面 */
  S.cover = {
    tag: null,
    els: cat([
      { t: 'txt', x: 960, y: 105, s: '奥数 · 计数与枚举 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 280, s: '分堆与枚举', size: 150, at: 0 },
      { t: 'txt', x: 960, y: 430, s: '列到一半停 · 从小到大排', size: 60, color: RED, font: 'kl', at: 0 },
      lbl(960, 850, '1 和 6，6 和 1，算几种？', BLUE, 0, { size: 66 })
    ], groups('apple', [1, 6], 560, 570, 92, 98, 0), groups('apple', [6, 1], 560, 725, 92, 98, 0))
  }
  S.cover.els.forEach(function (e) { e.at = 0 })
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
