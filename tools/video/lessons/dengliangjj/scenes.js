/* 等量代换（进阶）· 讲解视频分镜 v1（2026-12-08，method 四招；对照学而思大白本一年级第 4 讲 等量代换前半，招式从案例篇视频板书总结）
 * 开场直接进题；引入一句带过补充课。
 * 引入：2★ = 3●，6● = 4▲，1★ = ?▲ —— 3 个●分不成 2 份，变不成 1 个。
 * 第一招 凑成一样多再换：左边这架加倍 4★ = 6●，连起来 4★ = 6● = 4▲，1★ = 1▲；
 *   小心 两边都有◆先拿掉：2■ + ◆ = ◆ + ★ → ★ = 2■ = 4▲；你来试 3★ = 2●，4● = 9▲，6★ = 9▲。
 * 第二招 换成钱（冲突：问的是钱）：1 汉堡 = 2 对鸡翅 = 6 个冰淇淋 = 18 元，3 个 54 元；
 *   钱凑一样多：10 元 4 支笔、15 元 18 把尺子 → 5 元 2 支 / 5 元 6 把 → 1 支 = 3 把；你来试 6 元 4 支、12 元 16 把 → 2 把。
 * 第三招 拆开换一块（冲突：没有现成的）：① 1★ + 4● = 3▲，② 2★ = 1● + 1▲，3★ + 3● = 4▲；
 *   你来试 ① 2★ + 3● = 4■，② 2★ = 2● + 1■，4★ + 1● = 5■。
 * 第四招 几架天平找最重（冲突：天平不平）：BD < DA → A > B；AD > AC → D > C；2D < B → B > D；A > B > D > C。
 *   你来试 苹果、梨、桃、橘子：桃 > 2 梨，苹果 + 橘子 > 桃 + 橘子，橘子 + 梨 < 桃 + 梨 → 苹果最重。
 * 挑战：2 西瓜 = 3 菠萝（钱），2 菠萝 = 4 苹果，苹果 3 元 → 4 西瓜 = 6 菠萝 = 12 苹果 = 36 元，1 个 9 元（第一招 + 第二招）。
 * 拓展：排球篮球两句合起来（讲解页 think，99 元）。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420', PURPLE = '#8a5cc4'
  var SHC = { '★': ORANGE, '●': BLUE, '▲': GREEN, '■': PURPLE, '◆': GREY }

  /* 文字里的记号上色 */
  function F(s) {
    return String(s).replace(/[★●▲■◆]/g, function (c) { return '<span style="color:' + SHC[c] + ';font-size:' + (c === '●' || c === '■' ? 1.35 : 1.15) + 'em;line-height:1">' + c + '</span>' })
  }
  function lbl(x, y, s, color, at, o) {
    o = o || {}
    return { t: 'txt', id: o.id, x: x, y: y, s: F(s), size: o.size || 44, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, glow2: o.glow2, move: o.move, overlapOk: true }
  }
  function fill(id, at, val) { return { t: 'fill', id: id, at: at, val: val } }
  function svgc(cx, cy, w, h, html, at, o) {
    o = o || {}
    return { t: 'svg', id: o.id, x: cx, y: cy, w: w, h: h, html: html, at: at, out: o.out, glow: o.glow, anim: o.anim, dim: o.dim, move: o.move, on: o.on, overlapOk: true }
  }
  function node(cx, cy, w, text, color, at, o) {
    o = o || {}
    var fs = o.size || 42, h = fs + 34
    var html = '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="14" fill="#fffaf0" stroke="' + color + '" stroke-width="4"/>' +
      '<text x="' + w / 2 + '" y="' + (h / 2 + fs * 0.36) + '" font-family="KL" font-size="' + fs + '" text-anchor="middle" fill="' + INK + '">' + text + '</text>'
    var e = svgc(cx, cy, w, h, html, at, { out: o.out, glow: o.glow, anim: 'pop', dim: o.dim })
    e.overlapOk = false
    return e
  }
  function cross(x, y, at, o) {
    return svgc(x, y, 80, 80, '<path d="M8 8L72 72M72 8L8 72" stroke="' + RED + '" stroke-width="10" stroke-linecap="round"/>', at, { anim: 'pop', out: (o || {}).out })
  }
  function think(id, at) { return { t: 'think', x: 960, y: 790, at: at, from: 5, pulse: id } }
  function stamp(x, y, s, at, o) { return { t: 'stamp', x: x, y: y, s: s, color: RED, size: (o && o.size) || 62, rot: -6, at: at } }
  function stagger(at, d) {
    if (!Array.isArray(at)) return [at, d]
    if (typeof at[1] === 'string') return [at[0], at[1], (at[2] || 0) + d]
    return [at[0], (at[1] || 0) + d]
  }

  /* ---------- 记号：★ ● ▲ ■ ◆ 画成彩色小图形 ---------- */
  function shapeHTML(c, s) {
    var col = SHC[c], st = ' fill="' + col + '" stroke="' + INK + '" stroke-width="' + Math.max(3, s * 0.06) + '" stroke-linejoin="round"'
    if (c === '●') return '<circle cx="' + s / 2 + '" cy="' + s / 2 + '" r="' + s * 0.4 + '"' + st + '/>'
    if (c === '■') return '<rect x="' + s * 0.12 + '" y="' + s * 0.12 + '" width="' + s * 0.76 + '" height="' + s * 0.76 + '" rx="' + s * 0.06 + '"' + st + '/>'
    if (c === '▲') return '<path d="M' + s / 2 + ' ' + s * 0.08 + ' L' + s * 0.93 + ' ' + s * 0.88 + ' L' + s * 0.07 + ' ' + s * 0.88 + ' Z"' + st + '/>'
    if (c === '◆') return '<path d="M' + s / 2 + ' ' + s * 0.06 + ' L' + s * 0.92 + ' ' + s / 2 + ' L' + s / 2 + ' ' + s * 0.94 + ' L' + s * 0.08 + ' ' + s / 2 + ' Z"' + st + '/>'
    var p = []
    for (var i = 0; i < 10; i++) {
      var r = i % 2 ? s * 0.2 : s * 0.47, a = -Math.PI / 2 + i * Math.PI / 5
      p.push((s / 2 + r * Math.cos(a)).toFixed(1) + ' ' + (s * 0.53 + r * Math.sin(a)).toFixed(1))
    }
    return '<path d="M' + p.join(' L') + ' Z"' + st + '/>'
  }
  function shape(c, x, y, s, at, o) { return svgc(x, y, s, s, shapeHTML(c, s), at, o) }
  /* 积木块（字母） */
  function blockHTML(L, s) {
    return '<rect x="3" y="3" width="' + (s - 6) + '" height="' + (s - 6) + '" rx="8" fill="#fffaf0" stroke="' + INK + '" stroke-width="4"/>' +
      '<text x="' + s / 2 + '" y="' + (s * 0.7) + '" font-family="Num" font-size="' + s * 0.6 + '" text-anchor="middle" fill="' + INK + '">' + L + '</text>'
  }

  /* 天平：B = {id, x, y, w, s}；托盘面 y − 15s，托盘中心 x ± w/2·s；tilt 负 = 左沉 */
  function bal(B, at, o) {
    o = o || {}
    return { t: 'balance', id: B.id, x: B.x, y: B.y, w: B.w, scale: B.s, at: at, out: o.out, tilt: o.tilt }
  }
  /* 托盘里摆记号（一层 3 个往上摞）：list = [{c, at, out, glow}] */
  function panS(B, side, list, size) {
    var cx = B.x + (side === 'L' ? -1 : 1) * B.w / 2 * B.s, py = B.y - 15 * B.s, gap = size * 1.02, out = []
    var n = list.length
    list.forEach(function (it, i) {
      var r = Math.floor(i / 3), inRow = Math.min(3, n - r * 3), c = i % 3
      var x = cx + (c - (inRow - 1) / 2) * gap, y = py - size / 2 - r * size * 0.98
      var e = it.c.length === 1 && SHC[it.c] ? shape(it.c, x, y, size, it.at, { out: it.out, glow: it.glow, on: [B.id, side], anim: 'pop' })
        : it.k ? { t: 'item', k: it.k, x: x, y: y + size * 0.08, size: size * 1.05, at: it.at, out: it.out, glow: it.glow, on: [B.id, side], overlapOk: true }
          : svgc(x, y, size, size, blockHTML(it.c, size), it.at, { out: it.out, glow: it.glow, on: [B.id, side], anim: 'pop' })
      out.push(e)
    })
    return out
  }
  function many(c, n, at, o) {
    o = o || {}
    var a = []
    for (var i = 0; i < n; i++) a.push({ c: c, at: o.ats ? o.ats[i] : stagger(at, i * 0.08), out: o.out, glow: o.glow })
    return a
  }

  var S = []

  /* ---------- 0 开场 ---------- */
  var B0 = { id: 'b0', x: 960, y: 700, w: 460, s: 0.75 }
  S.push({
    tag: null,
    beats: [
      { sub: '小朋友，你好！', say: '小朋友，你好！', pitch: '+5Hz' },
      { sub: '今天学等量代换的进阶：换得更巧，还要比一比！', say: '今天学等量代换的进阶：换得更巧，还要比一比！' }
    ],
    els: [
      { t: 'txt', x: 960, y: 200, s: '奥数 · 比较与代换 · 进阶', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 330, s: '等量代换（进阶）', size: 110, at: [0, 0.2] },
      bal(B0, [1, '换得'])
    ].concat(panS(B0, 'L', many('★', 2, [1, '换得', 0.3]), 60)).concat(panS(B0, 'R', many('●', 3, [1, '更巧']), 60))
  })

  /* ---------- 1 引入 ---------- */
  var B1a = { id: 'b1a', x: 500, y: 560, w: 420, s: 0.8 }, B1b = { id: 'b1b', x: 1420, y: 560, w: 420, s: 0.8 }
  S.push({
    tag: '先想一想',
    beats: [
      { sub: '两架天平都平了：2 个★和 3 个●一样重，', say: '两架天平都平了：两个星星，和三个圆一样重，' },
      { sub: '6 个●和 4 个▲一样重。', say: '六个圆，和四个三角一样重。' },
      { sub: '1 个★和几个▲一样重？', say: '一个星星，和几个三角一样重？', rate: '-6%' },
      { sub: '补充课学过：先变成 1 个。可 3 个●分不成 2 份！', say: '补充课学过：先变成一个。可是三个圆，分不成两份！' },
      { sub: '变不成 1 个了，怎么办？', say: '变不成一个了，怎么办？', pitch: '+8Hz' }
    ],
    els: [bal(B1a, 0), bal(B1b, 0)]
      .concat(panS(B1a, 'L', many('★', 2, [0, '两个星星']), 58)).concat(panS(B1a, 'R', many('●', 3, [0, '三个圆']), 58))
      .concat(panS(B1b, 'L', many('●', 6, [1, '六个圆']), 50)).concat(panS(B1b, 'R', many('▲', 4, [1, '四个三角']), 50))
      .concat([
        lbl(500, 200, '2★ = 3●', INK, [0, '一样重'], { size: 60 }),
        lbl(1420, 200, '6● = 4▲', INK, [1, '一样重'], { size: 60 }),
        lbl(960, 720, '1★ = ？▲', RED, [2, '一个星星'], { size: 64 }),
        lbl(500, 800, '3 个● ÷ 2 ？', ORANGE, [3, '分不成'], { size: 50 }),
        cross(720, 800, [3, '两份'])
      ])
  })

  /* ---------- 2 知识地图：四招 ---------- */
  var MX = [270, 730, 1190, 1650]
  var SIT = ['个数对不上', '问几元', '没有现成的', '天平不平']
  var MV = ['① 凑成一样多', '② 换成钱', '③ 拆开换一块', '④ 找最重']
  var MC = [BLUE, GREEN, RED, PURPLE]
  var MA = [[0, '对不上'], [0, '几元'], [0, '现成'], [0, '不平']]
  var MB = [[1, '凑成'], [1, '换成钱'], [1, '拆开'], [1, '最重']]
  function mapEls(at, lit) {
    var e = [node(960, 200, 420, '等量代换（进阶）', INK, at, { size: 42 })]
    MX.forEach(function (x, k) { e.push({ t: 'seg', x1: 960, y1: 240, x2: x, y2: 360, color: GREY, sw: 5, at: lit ? at : MA[k] }) })
    MX.forEach(function (x, k) { e.push(node(x, 405, 400, SIT[k], MC[k], lit ? at : MA[k], { size: 38 })) })
    MX.forEach(function (x, k) { e.push({ t: 'varrow', x: x, y1: 452, y2: 540, color: GREY, at: lit ? at : MB[k] }) })
    MX.forEach(function (x, k) { e.push(node(x, 595, 420, MV[k], MC[k], lit ? at : MB[k], { size: 36 })) })
    return e
  }
  S.push({
    tag: '今天学什么',
    beats: [
      { sub: '个数对不上？问几元？没有现成的？天平不平？', say: '个数对不上？问的是几元？天平上没有现成的？还是天平不平？', tts: '个树对不上？问的是几元？天平上没有现成的？还是天平不平？' },
      { sub: '四招：凑一样多、换成钱、拆开换一块、找最重！', say: '今天四招：凑成一样多，换成钱，拆开换一块，还有找最重！' }
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 第一招：凑成一样多 ---------- */
  var B3a = { id: 'b3a', x: 500, y: 560, w: 420, s: 0.8 }, B3b = { id: 'b3b', x: 1420, y: 560, w: 420, s: 0.8 }
  var GL = [1, '三个']
  S.push({
    tag: '第一招 | 凑成一样多再换',
    beats: [
      { sub: '第一招：凑成一样多再换。', say: '第一招：凑成一样多，再换。' },
      { sub: '看中间的●：左边这架 3 个，右边这架 6 个。', say: '看中间的圆：左边这架三个，右边这架六个。' },
      { sub: '左边这架加倍：再放 2 个★、3 个●，还是平的！', say: '把左边这架加倍：再放两个星星、三个圆，还是平的！' },
      { sub: '4 个★ = 6 个● = 4 个▲，连起来了！', say: '四个星星，等于六个圆，等于四个三角，连起来了！', pitch: '+5Hz' },
      { sub: '4 个★和 4 个▲一样重，平分：1 个★和 **1** 个▲！', say: '四个星星和四个三角一样重，平分一下：一个星星，和一个三角一样重！', pause: 1 },
      { sub: '小心：两边都要加倍，只加一边就不平了。', say: '小心：两边都要加倍，只加一边，就不平了。' }
    ],
    els: [bal(B3a, 0), bal(B3b, 0)]
      .concat(panS(B3a, 'L', many('★', 2, 0).concat(many('★', 2, [2, '两个星星'])), 52))
      .concat(panS(B3a, 'R', many('●', 3, 0, { glow: GL }).concat(many('●', 3, [2, '三个圆'])), 52))
      .concat(panS(B3b, 'L', many('●', 6, 0, { glow: [1, '六个'] }), 50)).concat(panS(B3b, 'R', many('▲', 4, 0), 50))
      .concat([
        lbl(500, 200, '2★ = 3●', INK, 0, { size: 56, out: [2, '加倍'] }),
        lbl(500, 200, '4★ = 6●', BLUE, [2, '加倍'], { size: 56 }),
        lbl(1420, 200, '6● = 4▲', INK, 0, { size: 56 }),
        lbl(960, 720, '4★ = 6● = 4▲', BLUE, [3, '连起来'], { size: 64 }),
        lbl(820, 820, '1★ = 1▲', RED, [4, '平分'], { size: 60 }),
        stamp(1180, 820, '1 个▲', [4, '一样重！'])
      ])
  })

  /* ---------- 4 第一招 · 小心：两边都有一样的 ---------- */
  var B4a = { id: 'b4a', x: 500, y: 540, w: 440, s: 0.8 }, B4b = { id: 'b4b', x: 1420, y: 540, w: 420, s: 0.8 }
  S.push({
    tag: '第一招 | 小心',
    beats: [
      { sub: '1 个★和几个▲一样重？第一架两边都有◆！', say: '一个星星，和几个三角一样重？第一架天平，两边都有菱形！', rate: '-6%' },
      { sub: '两边拿掉◆，还是平的：2 个■和 1 个★一样重。', say: '两边一起拿掉菱形，还是平的：两个方块，和一个星星一样重。' },
      { sub: '1 个■和 2 个▲一样重：1★ = 2■ = **4** 个▲！', say: '一个方块和两个三角一样重：一个星星，等于两个方块，等于四个三角！', pause: 1 },
      { sub: '两边一样的，先拿掉再换。', say: '两边一样的东西，先拿掉，再换。' }
    ],
    els: [bal(B4a, 0), bal(B4b, 0)]
      .concat(panS(B4a, 'L', [{ c: '■', at: 0 }, { c: '■', at: 0 }, { c: '◆', at: 0, glow: [0, '菱形'], out: [1, '拿掉'] }], 52))
      .concat(panS(B4a, 'R', [{ c: '◆', at: 0, glow: [0, '菱形'], out: [1, '拿掉'] }, { c: '★', at: 0 }], 52))
      .concat(panS(B4b, 'L', [{ c: '■', at: 0 }], 52)).concat(panS(B4b, 'R', many('▲', 2, 0), 52))
      .concat([
        lbl(500, 200, '2■ + ◆ = ◆ + ★', INK, 0, { size: 52, out: [1, '还是平的'] }),
        lbl(500, 200, '2■ = ★', BLUE, [1, '还是平的'], { size: 56 }),
        lbl(1420, 200, '1■ = 2▲', INK, 0, { size: 56 }),
        lbl(960, 730, '1★ = 2■ = 4▲', RED, [2, '等于两个方块'], { size: 64 }),
        stamp(1400, 730, '4 个▲', [2, '四个三角！'])
      ])
  })

  /* ---------- 5 第一招 · 你来试 ---------- */
  var B5a = { id: 'b5a', x: 440, y: 450, w: 400, s: 0.7 }, B5b = { id: 'b5b', x: 1260, y: 450, w: 400, s: 0.7 }
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      { sub: '你来试：6 个★和几个▲一样重？想一想。', say: '你来试：六个星星，和几个三角一样重？想一想。', rate: '-6%', pause: 5 },
      { sub: '●一架 2 个、一架 4 个。第一架加倍：6★ = 4●，', say: '中间的圆：一架两个，一架四个。把第一架加倍：六个星星，等于四个圆，' },
      { sub: '4 个● = 9 个▲：6 个★和 **9** 个▲一样重！', say: '四个圆，等于九个三角：六个星星，和九个三角一样重！', pause: 1 }
    ],
    els: [bal(B5a, 0), bal(B5b, 0)]
      .concat(panS(B5a, 'L', many('★', 3, 0), 46)).concat(panS(B5a, 'R', many('●', 2, 0, { glow: [1, '两个'] }), 46))
      .concat(panS(B5b, 'L', many('●', 4, 0, { glow: [1, '四个'] }), 46)).concat(panS(B5b, 'R', many('▲', 9, 0), 40))
      .concat([
        lbl(440, 190, '3★ = 2●', INK, 0, { size: 50 }),
        lbl(1260, 190, '4● = 9▲', INK, 0, { size: 50 }),
        lbl(440, 610, '6★ = ？▲', RED, 0, { size: 56 }),
        { t: 'slot', id: 'q5', x: 1680, y: 640, size: 160, at: [0, '想一想'] },
        think('q5', [0, '想一想', 0.5]),
        lbl(440, 700, '6★ = 4●', BLUE, [1, '加倍'], { size: 52 }),
        lbl(440, 790, '= 9▲', BLUE, [2, '九个三角'], { size: 52 }),
        fill('q5', [2, '九个三角一样重'], '9')
      ])
  })

  /* ---------- 7 第二招：换成钱 ---------- */
  var CX6 = [260, 720, 1200, 1650]
  S.push({
    tag: '第二招 | 换成钱',
    beats: [
      { sub: '买 1 个汉堡的钱，可以买 2 对鸡翅；', say: '买一个汉堡的钱，可以买两对鸡翅；' },
      { sub: '1 对鸡翅的钱能买 3 个冰淇淋，冰淇淋 3 元 1 个。', say: '买一对鸡翅的钱，可以买三个冰淇淋；冰淇淋三元一个。' },
      { sub: '3 个汉堡要多少元？问的是钱！', say: '三个汉堡要多少元？这回问的是钱！', pitch: '+6Hz' },
      { sub: '第二招：换成钱。「能买」就是一样贵，一路换到元！', say: '第二招：换成钱。能买，就是一样贵，一路换到元！' },
      { sub: '1 个汉堡 = 2 对鸡翅 = 6 个冰淇淋 = 18 元，', say: '一个汉堡，等于两对鸡翅，等于六个冰淇淋，就是十八元，' },
      { sub: '3 个汉堡：18 × 3 = **54** 元！', say: '三个汉堡：十八乘三，等于五十四元！', pause: 1 },
      { sub: '小心：问的是 3 个，别只算 1 个。', say: '小心：问的是三个汉堡，别只算一个。' }
    ],
    els: [
      lbl(960, 180, '1 个汉堡的钱 → 2 对鸡翅', INK, [0, '买一个'], { size: 50 }),
      lbl(960, 260, '1 对鸡翅的钱 → 3 个冰淇淋，冰淇淋 3 元', INK, [1, '买一对'], { size: 50 }),
      lbl(960, 360, '3 个汉堡 = ？元', RED, [2, '三个汉堡'], { size: 58 }),
      node(CX6[0], 500, 320, '1 个汉堡', ORANGE, [4, '一个汉堡'], { size: 44 }),
      lbl(490, 500, '=', INK, [4, '两对'], { size: 64 }),
      node(CX6[1], 500, 320, '2 对鸡翅', ORANGE, [4, '两对'], { size: 44 }),
      lbl(960, 500, '=', INK, [4, '六个'], { size: 64 }),
      node(CX6[2], 500, 360, '6 个冰淇淋', ORANGE, [4, '六个'], { size: 44 }),
      lbl(1425, 500, '=', INK, [4, '十八元'], { size: 64 }),
      node(CX6[3], 500, 260, '18 元', RED, [4, '十八元'], { size: 48 }),
      lbl(960, 650, '18 × 3 = 54（元）', RED, [5, '十八乘三'], { size: 64 }),
      stamp(1420, 650, '54 元', [5, '五十四元']),
      lbl(960, 790, '问 3 个，别只算 1 个！', ORANGE, [6, '小心'], { size: 50 })
    ]
  })

  /* ---------- 8 第二招 · 钱凑一样多 ---------- */
  S.push({
    tag: '第二招 | 钱凑一样多',
    beats: [
      { sub: '10 元买 4 支笔，15 元买 18 把尺子。', say: '十元钱，买四支笔；十五元钱，买十八把尺子。' },
      { sub: '1 支笔的钱，能买几把尺子？', say: '一支笔的钱，能买几把尺子？', rate: '-6%' },
      { sub: '10 ÷ 4 除不尽，1 支笔几元算不出来！', say: '十除以四，除不尽，一支笔几元，算不出来！', pitch: '+6Hz' },
      { sub: '钱凑一样多：10 元是 2 个 5 元，5 元买 2 支笔；', say: '把钱凑成一样多：十元是两个五元，五元买两支笔；' },
      { sub: '15 元是 3 个 5 元，5 元买 6 把尺子。', say: '十五元是三个五元，五元买六把尺子。' },
      { sub: '都是 5 元：2 支笔和 6 把尺子一样贵，', say: '都是五元：两支笔，和六把尺子一样贵，' },
      { sub: '平分：1 支笔的钱，能买 **3** 把尺子！', say: '平分一下：一支笔的钱，能买三把尺子！', pause: 1 }
    ],
    els: [
      lbl(500, 200, '10 元 → 4 支笔', INK, [0, '买四支笔'], { size: 54 }),
      lbl(1420, 200, '15 元 → 18 把尺子', INK, [0, '十八把'], { size: 54 }),
      lbl(960, 310, '1 支笔的钱 → ？把尺子', RED, [1, '一支笔'], { size: 54 }),
      lbl(500, 420, '10 ÷ 4 = ？', ORANGE, [2, '除不尽'], { size: 52 }),
      cross(720, 420, [2, '算不出来']),
      lbl(500, 540, '5 元 → 2 支笔', BLUE, [3, '五元买两支'], { size: 56 }),
      lbl(1420, 540, '5 元 → 6 把尺子', BLUE, [4, '五元买六把'], { size: 56 }),
      lbl(960, 670, '2 支笔 = 6 把尺子', GREEN, [5, '一样贵'], { size: 60 }),
      lbl(820, 790, '1 支笔 = 3 把尺子', RED, [6, '平分'], { size: 58 }),
      stamp(1260, 790, '3 把', [6, '三把尺子！'])
    ]
  })

  /* ---------- 9 第二招 · 你来试 ---------- */
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      { sub: '你来试：6 元买 4 支笔，12 元买 16 把尺子。', say: '你来试：六元买四支笔，十二元买十六把尺子。' },
      { sub: '1 支笔的钱，买几把尺子？想一想。', say: '一支笔的钱，能买几把尺子？想一想。', rate: '-6%', pause: 5 },
      { sub: '凑成 6 元：6 元买 4 支笔，6 元也买 8 把尺子，', say: '都凑成六元：六元买四支笔，六元也能买八把尺子，' },
      { sub: '4 支笔和 8 把尺子一样贵：1 支笔买 **2** 把！', say: '四支笔和八把尺子一样贵：一支笔，能买两把！', pause: 1 }
    ],
    els: [
      lbl(500, 220, '6 元 → 4 支笔', INK, 0, { size: 54 }),
      lbl(1300, 220, '12 元 → 16 把尺子', INK, 0, { size: 54 }),
      lbl(500, 360, '1 支笔 → ？把', RED, [1, '一支笔'], { size: 54 }),
      { t: 'slot', id: 'q9', x: 1650, y: 600, size: 160, at: [1, '想一想'] },
      think('q9', [1, '想一想', 0.5]),
      lbl(1300, 360, '6 元 → 8 把尺子', BLUE, [2, '八把'], { size: 52 }),
      lbl(480, 520, '4 支笔 = 8 把尺子', GREEN, [3, '一样贵'], { size: 54 }),
      lbl(480, 620, '1 支笔 = 2 把尺子', RED, [3, '两把'], { size: 54 }),
      fill('q9', [3, '两把'], '2')
    ]
  })

  /* ---------- 11 第三招：拆开换一块 ---------- */
  var B9a = { id: 'b9a', x: 500, y: 440, w: 420, s: 0.7 }, B9b = { id: 'b9b', x: 1420, y: 440, w: 420, s: 0.7 }
  S.push({
    tag: '第三招 | 拆开换一块',
    beats: [
      { sub: '①：1 个★加 4 个●，和 3 个▲一样重；', say: '第一架：一个星星加四个圆，和三个三角一样重；' },
      { sub: '②：2 个★，和 1 个●加 1 个▲一样重。', say: '第二架：两个星星，和一个圆加一个三角一样重。' },
      { sub: '3 个★加 3 个●，和几个▲一样重？', say: '三个星星加三个圆，和几个三角一样重？', rate: '-6%' },
      { sub: '天平上没有现成的「3★ + 3●」！', say: '天平上，没有现成的，三个星星加三个圆！', pitch: '+6Hz' },
      { sub: '第三招：拆开换一块。3 个★拆成 1 个和 2 个，', say: '第三招：拆开换一块。三个星星，拆成一个和两个，' },
      { sub: '2 个★用②换掉：换成 1 个●和 1 个▲。', say: '两个星星，用第二架换掉：换成一个圆和一个三角。' },
      { sub: '现在 1 个★、4 个●：正好是①的左边！', say: '现在是一个星星、四个圆，正好是第一架的左边！', pitch: '+5Hz' },
      { sub: '换成 3 个▲，再加 1 个▲：一共 **4** 个▲！', say: '换成三个三角，再加一个三角：一共四个三角！', pause: 1 }
    ],
    els: [bal(B9a, 0), bal(B9b, [1, '第二架'])]
      .concat(panS(B9a, 'L', [{ c: '★', at: 0 }].concat(many('●', 4, 0)), 44)).concat(panS(B9a, 'R', many('▲', 3, 0), 44))
      .concat(panS(B9b, 'L', many('★', 2, [1, '两个星星']), 46)).concat(panS(B9b, 'R', [{ c: '●', at: [1, '一个圆'] }, { c: '▲', at: [1, '一个三角'] }], 46))
      .concat([
        lbl(500, 190, '① 1★ + 4● = 3▲', INK, 0, { size: 48 }),
        lbl(1420, 190, '② 2★ = 1● + 1▲', INK, [1, '第二架'], { size: 48 }),
        lbl(960, 580, '3★ + 3● = ？▲', RED, [2, '三个星星'], { size: 58 }),
        cross(1280, 580, [3, '没有现成']),
        lbl(500, 680, '= 1★ + 2★ + 3●', INK, [4, '拆成'], { size: 50 }),
        lbl(500, 770, '= 1★ + 1● + 1▲ + 3●', BLUE, [5, '换成一个圆'], { size: 50 }),
        lbl(1420, 680, '= 1★ + 4● + 1▲', BLUE, [6, '现在是'], { size: 50 }),
        lbl(1420, 770, '= 3▲ + 1▲ = 4▲', RED, [7, '换成三个'], { size: 50 }),
        stamp(960, 855, '4 个▲', [7, '一共四个'], { size: 52 })
      ])
  })

  /* ---------- 12 第三招 · 你来试 ---------- */
  var B10a = { id: 'b10a', x: 440, y: 450, w: 400, s: 0.68 }, B10b = { id: 'b10b', x: 1260, y: 450, w: 400, s: 0.68 }
  S.push({
    tag: '第三招 | 你来试',
    beats: [
      { sub: '你来试：4★ + 1● 和几个■一样重？想一想。', say: '你来试：四个星星加一个圆，和几个方块一样重？想一想。', rate: '-6%', pause: 5 },
      { sub: '拆出 2 个★，用②换成 2 个●和 1 个■，', say: '拆出两个星星，用第二架，换成两个圆和一个方块，' },
      { sub: '剩下 2 个★、3 个●，正好是①的左边：4 个■，', say: '剩下两个星星、三个圆，正好是第一架的左边：四个方块，' },
      { sub: '再加 1 个■：一共 **5** 个■！', say: '再加一个方块：一共五个方块！', pause: 1 }
    ],
    els: [bal(B10a, 0), bal(B10b, 0)]
      .concat(panS(B10a, 'L', many('★', 2, 0).concat(many('●', 3, 0)), 42)).concat(panS(B10a, 'R', many('■', 4, 0), 42))
      .concat(panS(B10b, 'L', many('★', 2, 0), 44)).concat(panS(B10b, 'R', many('●', 2, 0).concat([{ c: '■', at: 0 }]), 44))
      .concat([
        lbl(440, 190, '① 2★ + 3● = 4■', INK, 0, { size: 46 }),
        lbl(1260, 190, '② 2★ = 2● + 1■', INK, 0, { size: 46 }),
        lbl(440, 590, '4★ + 1● = ？■', RED, 0, { size: 52 }),
        { t: 'slot', id: 'q10', x: 1680, y: 640, size: 160, at: [0, '想一想'] },
        think('q10', [0, '想一想', 0.5]),
        lbl(420, 670, '= 2★ + 2● + 1■ + 1●', BLUE, [1, '换成两个圆'], { size: 46 }),
        lbl(420, 750, '= (2★ + 3●) + 1■', BLUE, [2, '剩下'], { size: 46 }),
        lbl(420, 830, '= 4■ + 1■ = 5■', RED, [3, '再加'], { size: 46 }),
        fill('q10', [3, '五个方块'], '5')
      ])
  })

  /* ---------- 14 第四招：几架天平找最重 ---------- */
  var BZ = [{ id: 'z1', x: 330, y: 470, w: 300, s: 0.62 }, { id: 'z2', x: 960, y: 470, w: 300, s: 0.62 }, { id: 'z3', x: 1590, y: 470, w: 300, s: 0.62 }]
  function blk(L, at, o) { o = o || {}; return { c: L, at: at, glow: o.glow, out: o.out } }
  S.push({
    tag: '第四招 | 几架天平找最重',
    beats: [
      { sub: '四块积木 A、B、C、D，哪一块最重？', say: '四块积木，A、B、C、D，哪一块最重？', rate: '-6%' },
      { sub: '天平不平了！不能换，只能比。', say: '天平不平了！不能换，只能比。', pitch: '+8Hz' },
      { sub: '第四招：几架天平找最重。每架写成「重 > 轻」。', say: '第四招：几架天平找最重。每一架，都写成重的大于轻的。' },
      { sub: '①：两边都有 D，拿掉：A 比 B 重。', say: '第一架：两边都有D，拿掉它：A比B重。' },
      { sub: '②：两边都有 A，拿掉：D 比 C 重。', say: '第二架：两边都有A，拿掉它：D比C重。' },
      { sub: '③：2 个 D 还比 B 轻，1 个 D 更轻：B 比 D 重。', say: '第三架：两个D，还比B轻，一个D更轻：B比D重。' },
      { sub: '串一串：A > B > D > C，**A** 最重！', say: '串一串：A大于B，大于D，大于C，A最重！', pause: 1 },
      { sub: '小心：盘里东西多的那边，不一定重！', say: '小心：盘里东西多的那边，不一定重！' }
    ],
    els: [bal(BZ[0], 0, { tilt: [[null, 9]] }), bal(BZ[1], 0, { tilt: [[null, -9]] }), bal(BZ[2], 0, { tilt: [[null, 9]] })]
      .concat(panS(BZ[0], 'L', [blk('B', 0), blk('D', 0, { glow: [3, '两边都有D'] })], 56)).concat(panS(BZ[0], 'R', [blk('D', 0, { glow: [3, '两边都有D'] }), blk('A', 0)], 56))
      .concat(panS(BZ[1], 'L', [blk('A', 0, { glow: [4, '两边都有A'] }), blk('D', 0)], 56)).concat(panS(BZ[1], 'R', [blk('A', 0, { glow: [4, '两边都有A'] }), blk('C', 0)], 56))
      .concat(panS(BZ[2], 'L', [blk('D', 0, { glow: [5, '两个D'] }), blk('D', 0, { glow: [5, '两个D'] })], 56)).concat(panS(BZ[2], 'R', [blk('B', 0)], 56))
      .concat([
        lbl(330, 180, '①', GREY, 0, { size: 44 }), lbl(960, 180, '②', GREY, 0, { size: 44 }), lbl(1590, 180, '③', GREY, 0, { size: 44 }),
        lbl(330, 620, 'A > B', BLUE, [3, 'A比B重'], { font: 'num', size: 58 }),
        lbl(960, 620, 'D > C', BLUE, [4, 'D比C重'], { font: 'num', size: 58 }),
        lbl(1590, 620, 'B > D', BLUE, [5, 'B比D重'], { font: 'num', size: 58 }),
        lbl(820, 750, 'A > B > D > C', RED, [6, '串一串'], { font: 'num', size: 66 }),
        stamp(1260, 750, 'A 最重', [6, 'A最重']),
        lbl(960, 850, '东西多 ≠ 重', ORANGE, [7, '不一定重'], { size: 46 })
      ])
  })

  /* ---------- 15 第四招 · 你来试：水果 ---------- */
  var BF = [{ id: 'f1', x: 330, y: 430, w: 300, s: 0.6 }, { id: 'f2', x: 960, y: 430, w: 300, s: 0.6 }, { id: 'f3', x: 1590, y: 430, w: 300, s: 0.6 }]
  function fr(k, at, o) { o = o || {}; return { c: '', k: k, at: at, glow: o.glow } }
  S.push({
    tag: '第四招 | 你来试',
    beats: [
      { sub: '你来试：苹果、梨、桃、橘子，哪样最重？想一想。', say: '你来试：苹果、梨、桃、橘子，哪一样最重？想一想。', rate: '-6%', pause: 5 },
      { sub: '①：桃比 2 个梨还重；②：拿掉橘子，苹果比桃重；', say: '第一架：桃比两个梨还重；第二架：拿掉橘子，苹果比桃重；' },
      { sub: '③：拿掉梨，桃比橘子重。', say: '第三架：拿掉梨，桃比橘子重。' },
      { sub: '苹果比桃重，桃比梨、橘子都重：**苹果**最重！', say: '苹果比桃重，桃又比梨和橘子都重：苹果最重！', pause: 1 }
    ],
    els: [bal(BF[0], 0, { tilt: [[null, -9]] }), bal(BF[1], 0, { tilt: [[null, -9]] }), bal(BF[2], 0, { tilt: [[null, 9]] })]
      .concat(panS(BF[0], 'L', [fr('peach', 0)], 62)).concat(panS(BF[0], 'R', [fr('pear', 0), fr('pear', 0)], 56))
      .concat(panS(BF[1], 'L', [fr('apple', 0, { glow: [3, '苹果最重'] }), fr('orange', 0, { glow: [1, '拿掉橘子'] })], 56)).concat(panS(BF[1], 'R', [fr('peach', 0), fr('orange', 0, { glow: [1, '拿掉橘子'] })], 56))
      .concat(panS(BF[2], 'L', [fr('orange', 0), fr('pear', 0, { glow: [2, '拿掉梨'] })], 56)).concat(panS(BF[2], 'R', [fr('peach', 0), fr('pear', 0, { glow: [2, '拿掉梨'] })], 56))
      .concat([
        lbl(330, 160, '①', GREY, 0, { size: 44 }), lbl(960, 160, '②', GREY, 0, { size: 44 }), lbl(1590, 160, '③', GREY, 0, { size: 44 }),
        lbl(330, 580, '桃 > 梨', BLUE, [1, '两个梨还重'], { size: 52 }),
        lbl(960, 580, '苹果 > 桃', BLUE, [1, '苹果比桃重'], { size: 52 }),
        lbl(1590, 580, '桃 > 橘子', BLUE, [2, '桃比橘子重'], { size: 52 }),
        { t: 'slot', id: 'q12', x: 1680, y: 740, size: 160, at: [0, '想一想'] },
        think('q12', [0, '想一想', 0.5]),
        lbl(400, 720, '苹果 > 桃 > 梨、橘子', RED, [3, '苹果比桃重'], { size: 50 }),
        fill('q12', [3, '苹果最重'], '<span style="font-size:58%">苹果</span>')
      ])
  })

  /* ---------- 17 挑战 ---------- */
  var CX13 = [280, 720, 1180, 1620]
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      { sub: '挑战：买 2 个西瓜的钱，可以买 3 个菠萝；', say: '挑战：买两个西瓜的钱，可以买三个菠萝；' },
      { sub: '2 个菠萝的钱能买 4 个苹果，苹果 3 元 1 个。', say: '买两个菠萝的钱，可以买四个苹果，苹果三元一个。' },
      { sub: '1 个西瓜多少元？这次用哪一招？想一想。', say: '一个西瓜多少元？这次用哪一招？想一想。', rate: '-6%', pause: 5 },
      { sub: '第一招加第二招！菠萝 3 个、2 个对不上，凑成 6 个：', say: '第一招加第二招！菠萝，三个和两个对不上，凑成六个：' },
      { sub: '4 个西瓜 = 6 个菠萝 = 12 个苹果 = 36 元，', say: '四个西瓜，等于六个菠萝，等于十二个苹果，就是三十六元，' },
      { sub: '平分成 4 份：1 个西瓜 **9** 元！', say: '平分成四份：一个西瓜，九元！', pause: 1 }
    ],
    els: [
      lbl(960, 170, '2 个西瓜的钱 → 3 个菠萝', INK, [0, '买两个西瓜'], { size: 50 }),
      lbl(960, 250, '2 个菠萝的钱 → 4 个苹果，苹果 3 元', INK, [1, '买两个菠萝'], { size: 50 }),
      lbl(700, 350, '1 个西瓜 = ？元', RED, [2, '一个西瓜'], { size: 56 }),
      { t: 'slot', id: 'q13', x: 1650, y: 660, size: 160, at: [2, '想一想'] },
      think('q13', [2, '想一想', 0.5]),
      node(CX13[0], 490, 300, '4 个西瓜', ORANGE, [4, '四个西瓜'], { size: 42 }),
      lbl(500, 490, '=', INK, [4, '六个'], { size: 60 }),
      node(CX13[1], 490, 300, '6 个菠萝', ORANGE, [4, '六个'], { size: 42 }),
      lbl(950, 490, '=', INK, [4, '十二个'], { size: 60 }),
      node(CX13[2], 490, 320, '12 个苹果', ORANGE, [4, '十二个'], { size: 42 }),
      lbl(1400, 490, '=', INK, [4, '三十六元'], { size: 60 }),
      node(CX13[3], 490, 240, '36 元', RED, [4, '三十六元'], { size: 46 }),
      lbl(400, 620, '凑成 6 个菠萝', BLUE, [3, '凑成六个'], { size: 48 }),
      lbl(400, 700, '36 ÷ 4 = 9（元）', RED, [5, '平分'], { size: 54 }),
      fill('q13', [5, '九元'], '9')
    ]
  })

  /* ---------- 18 口诀 ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      { sub: '记住口诀：', say: '记住口诀：' },
      { sub: '个数不同凑一样，两边加倍再连上；', say: '个数不同凑一样，两边加倍再连上；', tts: '个树不同凑一样，两边加倍再连上；', rate: '-15%' },
      { sub: '问钱一路换到元，几元几个凑同钱；', say: '问钱一路换到元，几元几个凑同钱；', rate: '-15%' },
      { sub: '没有现成拆一块，换完凑出再去换；', say: '没有现成拆一块，换完凑出再去换；', rate: '-15%' },
      { sub: '天平不平只能比，一样拿掉串一串。', say: '天平不平只能比，一样拿掉串一串。', rate: '-15%' }
    ],
    els: [
      { t: 'paper', x: 960, y: 480, w: 1600, h: 640, at: 0 },
      { t: 'chant', x: 960, y: 270, s: '个数不同凑一样，两边加倍再连上；', color: BLUE, size: 54, at: 1 },
      { t: 'chant', x: 960, y: 410, s: '问钱一路换到元，几元几个凑同钱；', color: GREEN, size: 54, at: 2 },
      { t: 'chant', x: 960, y: 550, s: '没有现成拆一块，换完凑出再去换；', color: RED, size: 54, at: 3 },
      { t: 'chant', x: 960, y: 690, s: '天平不平只能比，一样拿掉串一串。', color: PURPLE, size: 54, at: 4 }
    ]
  })

  /* ---------- 19 结尾 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      { sub: '今天学会了四招，换得巧，比得清！', say: '今天学会了四招，换得巧，比得清！' },
      { sub: '想一想：4 个篮球比 3 个排球多 116 元，', say: '想一想：四个篮球，比三个排球多一百一十六元，' },
      { sub: '4 个排球比 3 个篮球少 17 元，1 篮 1 排几元？', say: '四个排球，比三个篮球少十七元。一个篮球加一个排球，一共几元？', rate: '-6%', pause: 1 },
      { sub: '快去练习纸上试试吧！', say: '快去练习纸上，试试吧！' }
    ],
    els: mapEls(0, true).concat(MX.map(function (x) { return { t: 'check', x: x + 175, y: 665, at: 0, sfx: false } })).concat([
      lbl(960, 740, '4 个篮球比 3 个排球多 116 元，4 个排球比 3 个篮球少 17 元', RED, [1, '想一想'], { size: 42, out: [3, 0] }),
      lbl(960, 810, '1 个篮球 + 1 个排球 = ？元', RED, [2, '一个篮球'], { size: 46, out: [3, 0] }),
      { t: 'tape', x: 960, y: 790, s: '去练习纸上试试吧！', size: 50, at: [3, '练习纸'] }
    ])
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    var sits = e.slice(5, 9), moves = e.slice(13, 17)
    moves.forEach(function (m, k) {
      if (k === n - 1) m.glow = [0, 0.5]
      if (k >= n) { m.dim = 0; sits[k].dim = 0 }
    })
    for (var k = 0; k < n; k++) e.push({ t: 'check', x: MX[k] + 175, y: 665, at: k === n - 1 ? [0, 0.5] : 0, sfx: k === n - 1 ? undefined : false })
    var say = ['第一招学会了！还有三招。', '第二招也学会了！', '第三招也学会了！', '四招都学会了！来个挑战！'][n - 1]
    return { tag: '等量代换（进阶） | 学到哪了', beats: [{ sub: say, say: say, pitch: '+5Hz', pause: 0.3 }], els: e }
  }
  /* 0 开场 1 引入 2 地图 3 第一招 4 小心 5 你来试 | 6 换成钱 7 钱凑一样多 8 你来试 | 9 拆开 10 你来试 | 11 找最重 12 你来试 | 13 挑战 14 口诀 15 结尾 */
  S.splice(13, 0, mapScene(4))
  S.splice(11, 0, mapScene(3))
  S.splice(9, 0, mapScene(2))
  S.splice(6, 0, mapScene(1))

  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 比较与代换 · 进阶', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 280, s: '等量代换（进阶）', size: 110, at: 0 },
      { t: 'txt', x: 960, y: 430, s: '凑一样多 · 换成钱 · 拆一块 · 找最重', size: 54, color: RED, font: 'kl', at: 0 },
      bal({ id: 'cb', x: 960, y: 790, w: 460, s: 0.75 }, 0)
    ].concat(panS({ id: 'cb', x: 960, y: 790, w: 460, s: 0.75 }, 'L', many('★', 4, 0), 52)).concat(panS({ id: 'cb', x: 960, y: 790, w: 460, s: 0.75 }, 'R', many('●', 6, 0), 50))
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
