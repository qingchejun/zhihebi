/* 空瓶换水（补充）· 讲解视频分镜 v1（2026-12-07，method 两招；对照学而思 1 级第 7 讲探索知识巅峰）
 * 开场直接进题（不提上一课、结尾不预告）。
 * 引入：3 个空瓶换 1 瓶，手里剩 2 个空瓶 → 借 1 个凑 3 个换 1 瓶，喝完还回去，又多喝 1 瓶。
 * 知识地图：能借瓶最多喝几瓶 → 差一个就借一个；想喝几瓶至少买几瓶 → 几个空瓶顶一瓶。
 * 第一招：3 换 1 买 8 瓶：8→换 2，2+2=4；4→换 1，1+1=2；差 1 借 1 → 1；8+2+1+1=12（出题器 buy:3,8 = 12）。
 *   小心：剩 1 个空瓶，借 1 个也只有 2 个，不能借。你来试：3 换 1 买 6 瓶 → 6+2+1 = 9（buy:3,6 = 9）。
 * 第二招：3 个换 1 瓶，喝完又回来 1 个空瓶 → 其实只用掉 2 个 → 买 2 瓶喝 3 瓶。
 *   例：想喝 9 瓶，3 组，每组买 2 → 6 瓶（least:3,9 = 6）；你来试：想喝 12 瓶 → 8 瓶（least:3,12 = 8）。
 * 挑战：4 换 1 买 6 瓶 → 6→换 1，2+1=3；差 1 借 1 → 1；6+1+1=8（buy:4,6 = 8）；第二招验：6 里 2 个 3，多喝 2。
 * 拓展：5 换 1 买 8 瓶最多喝几瓶？（10，讲解页 think）。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'

  function stagger(at, d) {
    if (!Array.isArray(at)) return [at, d]
    if (typeof at[1] === 'string') return [at[0], at[1], (at[2] || 0) + d]
    return [at[0], (at[1] || 0) + d]
  }
  function lbl(x, y, s, color, at, o) {
    o = o || {}
    return { t: 'txt', id: o.id, x: x, y: y, s: s, size: o.size || 40, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, glow2: o.glow2, rot: o.rot, move: o.move, overlapOk: o.overlapOk }
  }
  function fill(id, at, val) { return { t: 'fill', id: id, at: at, val: val } }
  function item(k, x, y, size, at, o) {
    o = o || {}
    return { t: 'item', k: k, x: x, y: y, size: size, at: at, out: o.out, glow: o.glow, move: o.move, overlapOk: true }
  }
  function loop(x, y, w, h, color, at, o) {
    o = o || {}
    return { t: 'loop', x: x, y: y, w: w, h: h, color: color, at: at, out: o.out, overlapOk: true }
  }
  function svg(x0, y0, w, h, html, at, o) {
    o = o || {}
    return { t: 'svg', id: o.id, x: x0 + w / 2, y: y0 + h / 2, w: w, h: h, html: html, at: at, out: o.out, glow: o.glow, anim: o.anim, dim: o.dim, overlapOk: true }
  }
  function node(cx, cy, w, text, color, at, o) {
    o = o || {}
    var fs = o.size || 42, h = fs + 34
    var html = '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="14" fill="#fffaf0" stroke="' + color + '" stroke-width="4"/>' +
      '<text x="' + w / 2 + '" y="' + (h / 2 + fs * 0.36) + '" font-family="KL" font-size="' + fs + '" text-anchor="middle" fill="' + INK + '">' + text + '</text>'
    var e = svg(cx - w / 2, cy - h / 2, w, h, html, at, { out: o.out, glow: o.glow, anim: 'pop', dim: o.dim })
    e.overlapOk = false
    return e
  }
  function cross(x, y, at, o) {
    var html = '<path d="M8 8L72 72M72 8L8 72" stroke="' + RED + '" stroke-width="10" stroke-linecap="round"/>'
    return svg(x - 40, y - 40, 80, 80, html, at, { anim: 'pop', out: (o || {}).out })
  }

  /* 一排瓶子：n 个，每 g 个一组；full 满瓶 / 空瓶；emptyAt 时满瓶变空瓶 */
  var BS = 84, BDX = 46, GAP = 14
  function bx(x0, j, g) { return x0 + j * BDX + (g ? Math.floor(j / g) * GAP : 0) }
  function bottles(arr, n, x0, y, at, o) {
    o = o || {}
    for (var j = 0; j < n; j++) {
      var x = bx(x0, j, o.g), a = stagger(at, j * (o.st === undefined ? 0.06 : o.st))
      if (o.full && o.emptyAt) {
        arr.push(item('bottle', x, y, o.size || BS, a, { out: o.emptyAt }))
        arr.push(item('empty', x, y, o.size || BS, o.emptyAt, { out: o.out, glow: o.glow }))
      } else arr.push(item(o.full ? 'bottle' : 'empty', x, y, o.size || BS, a, { out: o.out, glow: o.glow }))
    }
  }
  function groups(arr, n, g, x0, y, at, o) {
    o = o || {}
    for (var k = 0; k < Math.floor(n / g); k++) {
      var xa = bx(x0, k * g, g), xb = bx(x0, k * g + g - 1, g)
      arr.push(loop((xa + xb) / 2, y + 4, xb - xa + 60, BS + 30, o.color || BLUE, stagger(at, k * 0.15), { out: o.out }))
    }
  }
  /* 借来的空瓶：空瓶 + 红色「借」字，从右边滑进来 */
  function borrowed(arr, x, y, at, o) {
    o = o || {}
    arr.push(item('empty', x, y, o.size || BS, at, { out: o.out, move: [at, o.dx === undefined ? 160 : o.dx, 0], glow: o.glow }))
    arr.push(lbl(x, y - (o.size || BS) * 0.75, '借', RED, at, { size: 40, out: o.out, move: [at, o.dx === undefined ? 160 : o.dx, 0] }))
  }
  function rule(n, at) {
    return { t: 'note', x: 1660, y: 170, s: n + ' 个空瓶 → 1 瓶', color: INK, at: at, rot: 3 }
  }

  var S = []

  /* ---------- 0 开场 ---------- */
  var e0 = [
    { t: 'txt', x: 960, y: 220, s: '奥数 · 生活中的数学', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
    { t: 'tape', x: 960, y: 350, s: '空瓶换水（补充）', size: 110, at: [0, 0.2] }
  ]
  e0.push(item('empty', 700, 650, 120, [1, '借']))
  e0.push(item('empty', 790, 650, 120, [1, '借', 0.12]))
  borrowed(e0, 880, 650, [1, '借瓶子'], { size: 120 })
  e0.push({ t: 'harrow', x1: 960, x2: 1120, y: 610, color: ORANGE, s: '换', at: [1, '瓶子', 0.3] })
  e0.push(item('bottle', 1220, 650, 120, [1, '瓶子', 0.5]))
  S.push({
    tag: null,
    beats: [
      { sub: '小朋友，你好！', say: '小朋友，你好！', pitch: '+5Hz' },
      { sub: '今天，空瓶换水再学一个新本事：借瓶子！', say: '今天，空瓶换水再学一个新本事：借瓶子！' }
    ],
    els: e0
  })

  /* ---------- 1 引入：剩 2 个空瓶，借 1 个 ---------- */
  var e1 = [rule(3, [0, 0.2])]
  e1.push(item('empty', 600, 420, 140, [0, '剩两个']))
  e1.push(item('empty', 720, 420, 140, [0, '剩两个', 0.12]))
  e1.push(lbl(660, 560, '不够 3 个？', ORANGE, [1, '不够'], { size: 50, out: [3, '凑成'] }))
  borrowed(e1, 840, 420, [2, '借你'], { size: 140, dx: 400 })
  e1.push(loop(720, 425, 400, 190, RED, [3, '凑成']))
  e1.push({ t: 'harrow', x1: 950, x2: 1130, y: 380, color: ORANGE, s: '换', at: [3, '换一瓶'] })
  e1.push(item('bottle', 1240, 420, 140, [3, '换一瓶'], { out: [4, '喝完'] }))
  e1.push(item('empty', 1240, 420, 140, [4, '喝完'], { move: [[4, '还给'], 0, 0] }))
  e1.push(lbl(1240, 560, '还给商店', RED, [4, '还给'], { size: 46 }))
  e1.push({ t: 'stamp', x: 960, y: 760, s: '多喝 1 瓶！', color: RED, size: 66, rot: -6, at: [5, '多喝'] })
  S.push({
    tag: '先想一想',
    beats: [
      { sub: '3 个空瓶换 1 瓶汽水。手里剩 2 个空瓶，', say: '三个空瓶换一瓶汽水。手里剩两个空瓶，', rate: '-6%' },
      { sub: '不够 3 个，换不了了吗？', say: '不够三个，换不了了吗？', rate: '-6%' },
      { sub: '商店说：可以借你 1 个空瓶，喝完要还。', say: '商店说：可以借你一个空瓶，喝完要还。', tts: '商店说：可以借你一个空瓶，喝完要环。' },
      { sub: '2 个加借来的 1 个，凑成 3 个，换一瓶！', say: '两个加借来的一个，凑成三个，换一瓶！', pitch: '+5Hz' },
      { sub: '喝完，这个空瓶正好还给商店。', say: '喝完，这个空瓶正好还给商店。', tts: '喝完，这个空瓶正好环给商店。' },
      { sub: '又多喝了 1 瓶！', say: '又多喝了一瓶！', pitch: '+8Hz', pause: 1 }
    ],
    els: e1
  })

  /* ---------- 2 知识地图 ---------- */
  var MX = [600, 1320]
  function mapEls(at, lit) {
    return [
      node(960, 210, 440, '空瓶换水（补充）', INK, at, { size: 44 }),
      { t: 'seg', x1: 960, y1: 252, x2: MX[0], y2: 360, color: GREY, sw: 5, at: lit ? at : [0, '最多'] },
      { t: 'seg', x1: 960, y1: 252, x2: MX[1], y2: 360, color: GREY, sw: 5, at: lit ? at : [0, '至少'] },
      node(MX[0], 405, 560, '能借瓶，最多喝几瓶', BLUE, lit ? at : [0, '最多'], { size: 42 }),
      node(MX[1], 405, 560, '想喝几瓶，至少买几瓶', RED, lit ? at : [0, '至少'], { size: 42 }),
      { t: 'varrow', x: MX[0], y1: 452, y2: 540, color: GREY, at: lit ? at : [1, '差一个'] },
      { t: 'varrow', x: MX[1], y1: 452, y2: 540, color: GREY, at: lit ? at : [1, '顶一瓶'] },
      node(MX[0], 595, 560, '① 差一个就借一个', BLUE, lit ? at : [1, '差一个'], { size: 42 }),
      node(MX[1], 595, 560, '② 几个空瓶顶一瓶', RED, lit ? at : [1, '顶一瓶'], { size: 42 })
    ]
  }
  S.push({
    tag: '今天学什么',
    beats: [
      { sub: '能借瓶时最多喝几瓶？想喝几瓶，至少买几瓶？', say: '能借瓶的时候，最多喝几瓶？想喝几瓶，至少要买几瓶？' },
      { sub: '两招：差一个就借一个；几个空瓶顶一瓶！', say: '两招：差一个就借一个；几个空瓶顶一瓶！' }
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 第一招：买 8 瓶，3 换 1，能借 ---------- */
  var e3 = [rule(3, [0, 0.2])]
  var Y1 = 250, Y2 = 440, Y3 = 630, X0 = 380, AX = 820
  e3.push(lbl(200, Y1, '买 8 瓶', GREY, [1, '先喝'], { size: 40 }))
  bottles(e3, 8, X0, Y1, [1, '先喝'], { g: 3, full: true, emptyAt: [1, '八个空瓶'] })
  groups(e3, 8, 3, X0, Y1, [2, '换两瓶'])
  e3.push({ t: 'harrow', x1: AX, x2: AX + 100, y: Y1 - 46, color: ORANGE, s: '换', at: [2, '换两瓶'] })
  bottles(e3, 2, AX + 150, Y1, [2, '换两瓶', 0.3], { full: true, st: 0.12 })
  e3.push(lbl(1440, Y1, '2 + 2 = 4 个空瓶', BLUE, [2, '二加二'], { size: 42 }))
  e3.push(lbl(200, Y2, '第 2 轮', GREY, [3, '四个空瓶'], { size: 40 }))
  bottles(e3, 4, X0, Y2, [3, '四个空瓶'], { g: 3 })
  groups(e3, 4, 3, X0, Y2, [3, '换一瓶'])
  e3.push({ t: 'harrow', x1: AX, x2: AX + 100, y: Y2 - 46, color: ORANGE, s: '换', at: [3, '换一瓶'] })
  bottles(e3, 1, AX + 150, Y2, [3, '换一瓶', 0.3], { full: true })
  e3.push(lbl(1440, Y2, '1 + 1 = 2 个空瓶', BLUE, [3, '一加一'], { size: 42 }))
  e3.push(lbl(200, Y3, '借一个', RED, [4, '差一个'], { size: 40 }))
  bottles(e3, 2, X0, Y3, [4, '差一个'], { glow: [4, '差一个'] })
  borrowed(e3, X0 + 2 * BDX, Y3, [4, '借一个'])
  e3.push(loop(X0 + BDX, Y3 + 4, 2 * BDX + 60, BS + 30, RED, [4, '凑成']))
  e3.push({ t: 'harrow', x1: AX, x2: AX + 100, y: Y3 - 46, color: ORANGE, s: '换', at: [4, '再换'] })
  bottles(e3, 1, AX + 150, Y3, [4, '再换', 0.3], { full: true })
  e3.push(lbl(1440, Y3, '喝完把空瓶还回去', RED, [5, '还回去'], { size: 42 }))
  e3.push(lbl(760, 800, '8 + 2 + 1 + 1 = 12', INK, [6, '八加'], { font: 'num', size: 60 }))
  e3.push({ t: 'stamp', x: 1300, y: 800, s: '12 瓶', color: RED, size: 66, rot: -6, at: [6, '十二瓶'] })
  S.push({
    tag: '第一招 | 差一个就借一个',
    beats: [
      { sub: '第一招：差一个就借一个。3 个空瓶换 1 瓶，', say: '第一招：差一个就借一个。三个空瓶换一瓶，' },
      { sub: '买 8 瓶，能借 1 个空瓶。先喝掉，有 8 个空瓶。', say: '买八瓶，能借一个空瓶。先喝掉，有八个空瓶。' },
      { sub: '换 2 瓶，喝完：2 + 2 = 4 个空瓶。', say: '换两瓶，喝完：二加二，等于四个空瓶。' },
      { sub: '4 个空瓶，换一瓶，喝完：1 + 1 = 2 个空瓶。', say: '四个空瓶，换一瓶，喝完：一加一，等于两个空瓶。' },
      { sub: '差一个！借一个，凑成 3 个，再换一瓶。', say: '差一个！借一个，凑成三个，再换一瓶。', pitch: '+5Hz' },
      { sub: '喝完，把空瓶还回去。', say: '喝完，把空瓶还回去。', tts: '喝完，把空瓶环回去。' },
      { sub: '一共：8 + 2 + 1 + 1 = **12** 瓶！', say: '一共：八加二加一加一，等于十二瓶！', pause: 1 }
    ],
    els: e3
  })

  /* ---------- 4 第一招 · 小心：差两个不能借 ---------- */
  var e4 = [rule(3, [0, 0.2])]
  e4.push(item('empty', 660, 430, 150, [0, '一个']))
  borrowed(e4, 800, 430, [1, '借一个'], { size: 150, dx: 300 })
  e4.push({ t: 'slot', x: 940, y: 430, size: 150, at: [1, '两个'] })
  e4.push(cross(940, 430, [2, '换不了']))
  e4.push(lbl(800, 640, '1 + 1 = 2，还差 1 个', RED, [1, '两个'], { size: 52 }))
  e4.push(lbl(960, 790, '正好差 1 个，才借', BLUE, [3, '正好'], { size: 56 }))
  S.push({
    tag: '第一招 | 小心',
    beats: [
      { sub: '小心：要是最后只剩 1 个空瓶呢？', say: '小心：要是最后只剩一个空瓶呢？', rate: '-6%' },
      { sub: '借 1 个，也只有 2 个，', say: '借一个，也只有两个，' },
      { sub: '凑不够 3 个，换不了，就不能借。', say: '凑不够三个，换不了，就不能借。' },
      { sub: '正好差 1 个的时候，才借。', say: '正好差一个的时候，才借。', pause: 0.6 }
    ],
    els: e4
  })

  /* ---------- 5 你来试 1：3 换 1，买 6 瓶 → 9 ---------- */
  var e5 = [rule(3, [0, 0.2])]
  bottles(e5, 6, 380, 330, [0, '六瓶'], { g: 3, full: true, emptyAt: [2, '六个空瓶'] })
  e5.push({ t: 'slot', id: 'q5', x: 1460, y: 360, size: 200, at: [1, '几瓶'] })
  e5.push(lbl(1460, 505, '瓶', GREY, [1, '几瓶'], { size: 48 }))
  e5.push({ t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q5' })
  groups(e5, 6, 3, 380, 330, [2, '换两瓶'])
  e5.push(lbl(560, 520, '换 2 瓶 → 2 个空瓶 + 借 1 个 → 换 1 瓶', BLUE, [2, '借一个'], { size: 44 }))
  e5.push(lbl(560, 620, '6 + 2 + 1 = 9', RED, [3, '六加二'], { font: 'num', size: 58 }))
  e5.push(fill('q5', [3, '九瓶'], '9'))
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      { sub: '你来试：3 个换 1 瓶，买 6 瓶，能借 1 个空瓶，', say: '你来试：三个空瓶换一瓶，买六瓶，能借一个空瓶，', rate: '-6%' },
      { sub: '最多一共喝几瓶？想一想。', say: '最多一共喝几瓶？想一想。', rate: '-6%', pause: 5 },
      { sub: '6 个空瓶换 2 瓶；喝完 2 个，差一个，借一个再换一瓶。', say: '六个空瓶换两瓶；喝完两个，差一个，借一个再换一瓶。' },
      { sub: '6 + 2 + 1 = **9** 瓶！', say: '六加二加一，等于九瓶！', pause: 1 }
    ],
    els: e5
  })

  /* ---------- 6 第二招：几个空瓶顶一瓶 ---------- */
  var e6 = [rule(3, [0, 0.2])]
  e6.push(lbl(960, 230, '想喝 9 瓶，至少买几瓶？', INK, [0, 0.2], { size: 54, out: [2, '你看'] }))
  e6.push({ t: 'mess', x: 960, y: 420, at: [1, '太麻烦'], out: [2, '你看'] })
  var X6 = 420, Y6 = 420
  e6.push(item('empty', X6, Y6, 130, [2, '三个'])); e6.push(item('empty', X6 + 110, Y6, 130, [2, '三个', 0.1])); e6.push(item('empty', X6 + 220, Y6, 130, [2, '三个', 0.2]))
  e6.push({ t: 'harrow', x1: X6 + 320, x2: X6 + 480, y: Y6 - 40, color: ORANGE, s: '换', at: [2, '换一瓶'] })
  e6.push(item('bottle', X6 + 580, Y6, 130, [2, '换一瓶'], { out: [2, '又有'] }))
  e6.push(item('empty', X6 + 580, Y6, 130, [2, '又有'], { glow: [2, '又有'] }))
  e6.push(lbl(X6 + 580, Y6 + 120, '又回来 1 个', GREEN, [2, '又有'], { size: 42 }))
  e6.push(lbl(X6 + 110, Y6 + 120, '用掉 3 个', GREY, [2, '三个'], { size: 42, out: [3, '只用掉'] }))
  e6.push(lbl(X6 + 110, Y6 + 120, '其实只用掉 2 个', RED, [3, '只用掉'], { size: 42 }))
  e6.push({ t: 'note', x: 1540, y: 420, s: '2 个空瓶 = 1 瓶', color: RED, at: [4, '每两个'], rot: -3 })
  e6.push(lbl(960, 700, '买 2 瓶 → 喝 3 瓶', BLUE, [5, '买两瓶'], { size: 66 }))
  S.push({
    tag: '第二招 | 几个空瓶顶一瓶',
    beats: [
      { sub: '想喝 9 瓶，至少要买几瓶？', say: '想喝九瓶，至少要买几瓶？', rate: '-6%' },
      { sub: '一轮一轮地试，太麻烦了！', say: '一轮一轮地试，太麻烦了！', pitch: '+5Hz' },
      { sub: '你看：3 个空瓶换一瓶，喝完又有 1 个空瓶。', say: '你看：三个空瓶换一瓶，喝完又有一个空瓶。' },
      { sub: '其实只用掉了 2 个空瓶！', say: '其实只用掉了两个空瓶！', pitch: '+5Hz' },
      { sub: '第二招：几个空瓶顶一瓶。每两个空瓶，就多喝一瓶。', say: '第二招：几个空瓶顶一瓶。每两个空瓶，就能多喝一瓶。' },
      { sub: '所以：买 2 瓶，能喝到 3 瓶！', say: '所以：买两瓶，能喝到三瓶！', pause: 0.8 }
    ],
    els: e6
  })

  /* ---------- 7 第二招 · 例题：想喝 9 瓶 → 买 6 瓶 ---------- */
  var e7 = [rule(3, [0, 0.2])]
  var X7 = 420
  for (var g = 0; g < 3; g++) {
    for (var j = 0; j < 3; j++) {
      var x = X7 + g * 420 + j * 100
      e7.push(item('bottle', x, 360, 110, [0, '九瓶', 0.06 * (g * 3 + j)]))
      e7.push(lbl(x, 470, j < 2 ? '买' : '换', j < 2 ? BLUE : GREEN, [2, '每组', 0.25 * g], { size: 40 }))
    }
    e7.push(loop(X7 + g * 420 + 100, 370, 330, 160, ORANGE, [1, '三组', 0.2 * g]))
  }
  e7.push(lbl(960, 620, '2 + 2 + 2 = 6', RED, [2, '二加二'], { font: 'num', size: 60 }))
  e7.push({ t: 'stamp', x: 1450, y: 620, s: '买 6 瓶', color: RED, size: 62, rot: -6, at: [2, '六瓶'] })
  e7.push(lbl(960, 780, '验一验：6 + 2 + 1 = 9 ✓', GREEN, [3, '验一验'], { size: 50 }))
  S.push({
    tag: '第二招 | 例题',
    beats: [
      { sub: '想喝 9 瓶：3 瓶一组，', say: '想喝九瓶：三瓶一组，' },
      { sub: '分成 3 组。', say: '分成三组。' },
      { sub: '每组只要买 2 瓶：2 + 2 + 2 = **6** 瓶！', say: '每组只要买两瓶：二加二加二，等于六瓶！', pause: 1 },
      { sub: '验一验：买 6 瓶，换 2 瓶，再借一个换一瓶：9 瓶。', say: '验一验：买六瓶，换两瓶，再借一个换一瓶：正好九瓶。' },
      { sub: '小心：不用买 9 瓶，换来的也能喝。', say: '小心：不用买九瓶，换来的也能喝。', pause: 0.6 }
    ],
    els: e7
  })

  /* ---------- 8 你来试 2：想喝 12 瓶 → 8 瓶 ---------- */
  var e8 = [rule(3, [0, 0.2])]
  for (var g8 = 0; g8 < 4; g8++) {
    for (var j8 = 0; j8 < 3; j8++) {
      var x8 = 300 + g8 * 300 + j8 * 76
      e8.push(item('bottle', x8, 330, 90, [0, '十二瓶', 0.04 * (g8 * 3 + j8)]))
    }
  }
  e8.push({ t: 'slot', id: 'q8', x: 1640, y: 560, size: 180, at: [1, '几瓶'] })
  e8.push(lbl(1640, 690, '瓶', GREY, [1, '几瓶'], { size: 46 }))
  e8.push({ t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q8' })
  for (var g8b = 0; g8b < 4; g8b++) e8.push(loop(300 + g8b * 300 + 76, 335, 260, 140, ORANGE, [2, '四组', 0.15 * g8b]))
  e8.push(lbl(760, 540, '4 组，每组买 2 瓶', BLUE, [2, '四组'], { size: 48 }))
  e8.push(lbl(760, 640, '2 + 2 + 2 + 2 = 8', RED, [3, '二加二'], { font: 'num', size: 56 }))
  e8.push(fill('q8', [3, '八瓶'], '8'))
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      { sub: '你来试：3 个换 1 瓶，能借瓶，想喝 12 瓶，', say: '你来试：三个空瓶换一瓶，能借瓶，想喝十二瓶，', rate: '-6%' },
      { sub: '至少要买几瓶？想一想。', say: '至少要买几瓶？想一想。', rate: '-6%', pause: 5 },
      { sub: '12 瓶，3 瓶一组，分成 4 组，', say: '十二瓶，三瓶一组，分成四组，' },
      { sub: '每组买 2 瓶：2 + 2 + 2 + 2 = **8** 瓶！', say: '每组买两瓶：二加二加二加二，等于八瓶！', pause: 1 }
    ],
    els: e8
  })

  /* ---------- 9 挑战：4 换 1 买 6 瓶 → 8 ---------- */
  var e9 = [rule(4, [0, 0.2])]
  bottles(e9, 6, 380, 300, [1, '六瓶'], { g: 4, full: true, emptyAt: [2, '先喝'] })
  e9.push({ t: 'slot', id: 'q9', x: 1500, y: 340, size: 200, at: [1, '几瓶'] })
  e9.push(lbl(1500, 485, '瓶', GREY, [1, '几瓶'], { size: 48 }))
  e9.push({ t: 'think', x: 960, y: 790, at: [1, '哪一招', 0.6], from: 5, pulse: 'q9' })
  groups(e9, 6, 4, 380, 300, [2, '换一瓶'])
  e9.push(lbl(620, 470, '第一招：换 1 瓶 → 2 + 1 = 3 个，差一个，借！', BLUE, [2, '换一瓶'], { size: 42 }))
  e9.push(lbl(620, 560, '6 + 1 + 1 = 8', RED, [3, '六加'], { font: 'num', size: 56 }))
  e9.push(lbl(620, 650, '第二招验一验：3 个空瓶顶 1 瓶，多喝 2 瓶 ✓', GREEN, [4, '第二招'], { size: 40 }))
  e9.push(fill('q9', [3, '八瓶'], '8'))
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      { sub: '挑战：4 个空瓶换 1 瓶，能借 1 个空瓶，', say: '挑战：四个空瓶换一瓶，能借一个空瓶，', rate: '-6%' },
      { sub: '买 6 瓶，最多喝几瓶？这次用哪一招？', say: '买六瓶，最多喝几瓶？这次，用哪一招？', rate: '-6%', pause: 5 },
      { sub: '先喝掉 6 瓶，换一瓶；喝完 2 + 1 = 3 个，差一个，借！', say: '先喝掉六瓶，换一瓶；喝完二加一，等于三个，差一个，借！' },
      { sub: '6 + 1 + 1 = **8** 瓶！', say: '六加一加一，等于八瓶！', pause: 0.6 },
      { sub: '第二招验一验：每 3 个空瓶顶一瓶，6 个多喝 2 瓶。', say: '用第二招验一验：每三个空瓶顶一瓶，六个空瓶多喝两瓶。', pause: 1 }
    ],
    els: e9
  })

  /* ---------- 10 口诀 ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      { sub: '记住这句口诀：', say: '记住这句口诀：' },
      { sub: '一轮一轮换，差一个就借，喝完还回去；', say: '一轮一轮换，差一个就借，喝完还回去；', rate: '-15%', tts: '一轮一轮换，差一个就借，喝完环回去；' },
      { sub: '几个空瓶换一瓶，少一个就顶一瓶。', say: '几个空瓶换一瓶，少一个就顶一瓶。', rate: '-15%' }
    ],
    els: [
      { t: 'paper', x: 960, y: 470, w: 1500, h: 420, at: 0 },
      { t: 'chant', x: 960, y: 390, s: '一轮一轮换，差一个就借，喝完还回去；', color: BLUE, size: 58, at: 1 },
      { t: 'chant', x: 960, y: 560, s: '几个空瓶换一瓶，少一个就顶一瓶。', color: RED, size: 58, at: 2 }
    ]
  })

  /* ---------- 11 结尾 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      { sub: '今天学会了两招：差一个就借一个；几个空瓶顶一瓶。', say: '今天学会了两招：差一个就借一个；几个空瓶顶一瓶。' },
      { sub: '想一想：5 个换 1 瓶，能借瓶，买 8 瓶最多喝几瓶？', say: '想一想：五个空瓶换一瓶，能借瓶，买八瓶，最多喝几瓶？', rate: '-6%', pause: 1 },
      { sub: '快去练习纸上试试吧！', say: '快去练习纸上，试试吧！' }
    ],
    els: mapEls(0, true).concat([
      { t: 'check', x: MX[0] + 310, y: 590, at: 0, sfx: false },
      { t: 'check', x: MX[1] + 310, y: 590, at: 0, sfx: false },
      lbl(960, 760, '5 个换 1 瓶，买 8 瓶：最多几瓶？', RED, [1, '想一想'], { size: 52, out: [2, 0] }),
      { t: 'tape', x: 960, y: 790, s: '去练习纸上试试吧！', size: 50, at: [2, '练习纸'] }
    ])
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    var moves = e.slice(-2), sits = e.slice(3, 5)
    moves.forEach(function (m, k) {
      if (k === n - 1) { m.at = [0, '学会']; m.glow = [0, '学会', 0.3] }
      if (k >= n) { m.dim = 0; sits[k].dim = 0 }
    })
    for (var k = 0; k < n; k++) e.push({ t: 'check', x: MX[k] + 310, y: 590, at: k === n - 1 ? [0, '学会', 0.3] : 0, sfx: k === n - 1 ? undefined : false })
    var say = ['第一招学会了！还有一招。', '两招都学会了！来个挑战！'][n - 1]
    return { tag: '空瓶换水（补充） | 学到哪了', beats: [{ sub: say, say: say, pitch: '+5Hz', pause: 0.4 }], els: e }
  }
  /* 0 开场 1 引入 2 地图 3 第一招 4 小心 5 你来试1 | 6 第二招 7 例题 8 你来试2 | 9 挑战 10 口诀 11 结尾 */
  S.splice(9, 0, mapScene(2))
  S.splice(6, 0, mapScene(1))

  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 生活中的数学 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 280, s: '空瓶换水（补充）', size: 110, at: 0 },
      { t: 'txt', x: 960, y: 430, s: '差一个就借一个', size: 58, color: RED, font: 'kl', at: 0 },
      item('empty', 700, 680, 150, 0), item('empty', 820, 680, 150, 0),
      item('empty', 940, 680, 150, 0),
      { t: 'txt', x: 940, y: 570, s: '借', size: 50, color: RED, font: 'kl', at: 0 },
      { t: 'harrow', x1: 1040, x2: 1200, y: 630, color: ORANGE, s: '换', at: 0 },
      item('bottle', 1300, 680, 150, 0),
      { t: 'txt', x: 960, y: 960, s: '差一个就借一个 · 几个空瓶顶一瓶', size: 50, color: GREEN, font: 'kl', at: 0 }
    ]
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
