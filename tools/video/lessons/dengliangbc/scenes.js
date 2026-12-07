/* 等量代换（补充）· 讲解视频分镜 v1（2026-12-07，method 两招；对照学而思 1 级第 16 讲好方法 3～6）
 * 开场直接进题。
 * 引入：2 个苹果 = 6 个橘子，1 个苹果换几个？—— 两边都是好几个。
 * 第一招 先变成 1 个：6 个橘子平分 2 份 → 1 苹果 = 3 橘子；1 西瓜 = 3 苹果 → 9 橘子。
 *   小心：右边已经放了 4 个橘子，还要再放 9 − 4 = 5 个。你来试 3 梨 = 6 苹果，2 梨 = ？→ 4。
 * 第二招 换成同一样（冲突：一边放了两样）：西瓜 + 苹果 = 3 桃子，1 桃子 = 2 苹果 → 6 苹果，两边各拿掉 1 个 → 西瓜 = 5 苹果。
 *   你来试：西瓜 = 梨 + 2 苹果，梨 = 4 苹果 → 6。
 * 挑战：2 梨 = 4 桃子，1 西瓜 = 3 梨 → 第一招，6 个桃子。
 * 拓展：讲义例 6（西瓜 = 10 个石榴，讲解页 think）。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'

  function lbl(x, y, s, color, at, o) {
    o = o || {}
    return { t: 'txt', x: x, y: y, s: s, size: o.size || 44, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, overlapOk: true }
  }
  function fill(id, at, val) { return { t: 'fill', id: id, at: at, val: val } }
  function svg(cx, cy, w, h, html, at, o) {
    o = o || {}
    return { t: 'svg', x: cx, y: cy, w: w, h: h, html: html, at: at, out: o.out, glow: o.glow, anim: o.anim, dim: o.dim, overlapOk: true }
  }
  function node(cx, cy, w, text, color, at, o) {
    o = o || {}
    var fs = o.size || 42, h = fs + 34
    var html = '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="14" fill="#fffaf0" stroke="' + color + '" stroke-width="4"/>' +
      '<text x="' + w / 2 + '" y="' + (h / 2 + fs * 0.36) + '" font-family="KL" font-size="' + fs + '" text-anchor="middle" fill="' + INK + '">' + text + '</text>'
    var e = svg(cx, cy, w, h, html, at, { out: o.out, glow: o.glow, anim: 'pop', dim: o.dim })
    e.overlapOk = false
    return e
  }
  function cross(x, y, at, o) {
    return svg(x, y, 80, 80, '<path d="M8 8L72 72M72 8L8 72" stroke="' + RED + '" stroke-width="10" stroke-linecap="round"/>', at, { anim: 'pop', out: (o || {}).out })
  }
  function stagger(at, d) {
    if (!Array.isArray(at)) return [at, d]
    if (typeof at[1] === 'string') return [at[0], at[1], (at[2] || 0) + d]
    return [at[0], (at[1] || 0) + d]
  }

  /* 天平：B = {id, x, y, w, s}；托盘面在 y − 15s，托盘中心 x ± w/2·s；tilt 负 = 左沉 */
  function bal(B, at, o) {
    o = o || {}
    return { t: 'balance', id: B.id, x: B.x, y: B.y, w: B.w, scale: B.s, at: at, out: o.out, tilt: o.tilt }
  }
  /* 托盘里放东西，一层最多 3 个往上摞；list = [{k, at, out, glow}] */
  function pan(B, side, list, size) {
    var cx = B.x + (side === 'L' ? -1 : 1) * B.w / 2 * B.s, py = B.y - 15 * B.s, gap = size * 0.96, out = []
    var n = list.length
    list.forEach(function (it, i) {
      var r = Math.floor(i / 3), inRow = Math.min(3, n - r * 3), c = i % 3
      out.push({ t: 'item', k: it.k, x: cx + (c - (inRow - 1) / 2) * gap, y: py - size / 2 + 6 * B.s - r * size * 0.82, size: it.size || size,
        at: it.at, out: it.out, glow: it.glow, on: [B.id, side], overlapOk: true })
    })
    return out
  }
  function many(k, n, at, o) {
    o = o || {}
    var a = []
    for (var i = 0; i < n; i++) a.push({ k: k, at: o.ats ? o.ats[i] : stagger(at, i * 0.1), out: o.outs ? o.outs[i] : o.out, glow: o.glows ? o.glows[i] : o.glow })
    return a
  }

  var S = []

  /* ---------- 0 开场 ---------- */
  var B0 = { id: 'b0', x: 960, y: 760, w: 460, s: 0.8 }
  S.push({
    tag: null,
    beats: [
      { sub: '小朋友，你好！', say: '小朋友，你好！', pitch: '+5Hz' },
      { sub: '今天，我们接着玩「换一换」：换得更巧！', say: '今天，我们接着玩换一换的游戏：这次换得更巧！' }
    ],
    els: [
      { t: 'txt', x: 960, y: 200, s: '奥数 · 比较与代换', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 330, s: '等量代换（补充）', size: 110, at: [0, 0.2] },
      bal(B0, [1, '换一换'])
    ].concat(pan(B0, 'L', many('apple', 2, [1, '换一换', 0.3]), 70)).concat(pan(B0, 'R', many('orange', 6, [1, '更巧']), 56))
  })

  /* ---------- 1 引入 ---------- */
  var B1 = { id: 'b1', x: 960, y: 640, w: 560, s: 1 }
  S.push({
    tag: '先想一想',
    beats: [
      { sub: '天平平了：2 个苹果，和 6 个橘子一样重。', say: '天平平了：两个苹果，和六个橘子一样重。' },
      { sub: '那 1 个苹果，和几个橘子一样重？', say: '那一个苹果，和几个橘子一样重？', rate: '-6%' },
      { sub: '以前学的是「1 个换几个」，这回两边都是好几个！', say: '以前学的是一个换几个，这回，两边都是好几个！', pitch: '+5Hz' }
    ],
    els: [bal(B1, 0)].concat(pan(B1, 'L', many('apple', 2, [0, '两个苹果']), 96)).concat(pan(B1, 'R', many('orange', 6, [0, '六个橘子']), 80)).concat([
      lbl(960, 200, '2 个苹果 = 6 个橘子', INK, [0, '一样重'], { font: 'kl', size: 56 }),
      lbl(960, 290, '1 个苹果 = ？个橘子', RED, [1, '一个苹果'], { size: 56 })
    ])
  })

  /* ---------- 2 知识地图 ---------- */
  var MX = [620, 1300], CO = [BLUE, ORANGE]
  var SIT = ['几个和几个一样重', '一边放了两样东西']
  var MV = ['① 先变成 1 个', '② 换成同一样']
  var MA = [[0, '几个和几个'], [0, '两样']]
  var MB = [[1, '先变成'], [1, '同一样']]
  function mapEls(at, lit) {
    var e = [node(960, 210, 460, '等量代换（补充）', INK, at, { size: 44 })]
    MX.forEach(function (x, k) { e.push({ t: 'seg', x1: 960, y1: 252, x2: x, y2: 360, color: GREY, sw: 5, at: lit ? at : MA[k] }) })
    MX.forEach(function (x, k) { e.push(node(x, 405, 520, SIT[k], CO[k], lit ? at : MA[k], { size: 40 })) })
    MX.forEach(function (x, k) { e.push({ t: 'varrow', x: x, y1: 452, y2: 540, color: GREY, at: lit ? at : MB[k] }) })
    MX.forEach(function (x, k) { e.push(node(x, 595, 520, MV[k], CO[k], lit ? at : MB[k], { size: 42 })) })
    return e
  }
  S.push({
    tag: '今天学什么',
    beats: [
      { sub: '几个和几个一样重？一边放了两样东西？', say: '几个和几个一样重？还是一边放了两样东西？' },
      { sub: '两招：先变成 1 个、换成同一样！', say: '两招：先变成一个、换成同一样！' }
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 第一招：先变成 1 个 ---------- */
  var B3 = { id: 'b3', x: 560, y: 620, w: 520, s: 0.9 }
  S.push({
    tag: '第一招 | 先变成 1 个',
    beats: [
      { sub: '第一招：先变成 1 个。', say: '第一招：先变成一个。' },
      { sub: '6 个橘子平分成 2 份：3 个、3 个，', say: '六个橘子，平分成两份：三个、三个，' },
      { sub: '每个苹果分到 3 个：1 个苹果 = 3 个橘子！', say: '每个苹果分到三个：一个苹果，和三个橘子一样重！' },
      { sub: '1 个西瓜和 3 个苹果一样重，西瓜换几个橘子？', say: '再看：一个西瓜和三个苹果一样重，那西瓜换几个橘子？', rate: '-6%' },
      { sub: '每个苹果换 3 个：3 + 3 + 3 = **9** 个橘子！', say: '每个苹果换三个橘子：三加三加三，等于九个橘子！', pause: 1 }
    ],
    els: [bal(B3, 0)].concat(pan(B3, 'L', [{ k: 'apple', at: 0, glow: [2, '每个苹果'] }, { k: 'apple', at: 0, glow: [2, '分到'] }], 88))
      .concat(pan(B3, 'R', many('orange', 6, 0), 72)).concat([
        { t: 'band', x: B3.x + B3.w / 2 * B3.s, y: B3.y - 15 * B3.s - 30, w: 240, h: 66, color: 'rgba(63,127,196,0.2)', at: [1, '三个、'] },
        { t: 'band', x: B3.x + B3.w / 2 * B3.s, y: B3.y - 15 * B3.s - 30 - 59, w: 240, h: 66, color: 'rgba(217,68,58,0.18)', at: [1, '三个，'] },
        lbl(1380, 260, '2 个苹果 = 6 个橘子', GREY, 0, { size: 48 }),
        lbl(1380, 350, '1 个苹果 = 3 个橘子', BLUE, [2, '一个苹果'], { size: 52 }),
        lbl(1380, 470, '1 个西瓜 = 3 个苹果', GREY, [3, '西瓜'], { size: 48 }),
        lbl(1380, 560, '= 3 + 3 + 3', RED, [4, '三加三'], { font: 'num', size: 52 }),
        lbl(1380, 650, '= 9 个橘子', RED, [4, '九个'], { size: 56 }),
        { t: 'stamp', x: 1640, y: 760, s: '9', color: RED, size: 70, rot: -6, at: [4, '九个'] }
      ])
  })

  /* ---------- 4 第一招 · 小心：还要再放几个 ---------- */
  var B4 = { id: 'b4', x: 620, y: 640, w: 560, s: 0.95 }
  var addAt = [1, '还要', 0.6]
  S.push({
    tag: '第一招 | 小心',
    beats: [
      { sub: '天平左边放 1 个西瓜，右边已经放了 4 个橘子。', say: '天平左边放一个西瓜，右边已经放了四个橘子。' },
      { sub: '还要再放几个橘子，才平？', say: '还要再放几个橘子，才平？', rate: '-6%' },
      { sub: '西瓜和 9 个橘子一样重，已经有 4 个：9 − 4 = **5**！', say: '西瓜和九个橘子一样重，已经放了四个：九减四，等于五！' },
      { sub: '小心：9 是一共要的，问的是还要再放几个！', say: '小心：九是一共要放的，问的是还要再放几个！', pause: 0.6 }
    ],
    els: [bal(B4, 0, { tilt: [[null, -12], [[2, '等于五', 0.3], 0]] })].concat(pan(B4, 'L', [{ k: 'melon', at: 0 }], 150))
      .concat(pan(B4, 'R', many('orange', 4, 0).concat(many('orange', 5, [2, '等于五'], { glow: [2, '等于五', 0.6] })), 60)).concat([
        lbl(1420, 300, '一共要 9 个', GREY, [2, '九个橘子'], { size: 50 }),
        lbl(1420, 390, '9 − 4 = 5', RED, [2, '九减四'], { font: 'num', size: 64 }),
        lbl(1420, 520, '答案不是 9', ORANGE, [3, '小心'], { size: 50 }),
        { t: 'stamp', x: 1420, y: 660, s: '5', color: RED, size: 72, rot: -6, at: [2, '等于五'] }
      ])
  })

  /* ---------- 5 第一招 · 你来试 ---------- */
  var B5 = { id: 'b5', x: 620, y: 620, w: 560, s: 0.95 }
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      { sub: '你来试：3 个梨 = 6 个苹果，2 个梨和几个苹果一样重？', say: '你来试：三个梨和六个苹果一样重。两个梨，和几个苹果一样重？想一想。', rate: '-6%', pause: 5 },
      { sub: '1 个梨 = 2 个苹果；2 个梨：2 + 2 = **4**！', say: '六个苹果平分成三份，一个梨换两个苹果；两个梨，二加二，等于四！', pause: 1 }
    ],
    els: [bal(B5, [0, 0.2])].concat(pan(B5, 'L', many('pear', 3, [0, 0.3]), 84)).concat(pan(B5, 'R', many('apple', 6, [0, 0.4]), 70)).concat([
      lbl(1420, 300, '2 个梨 = ？个苹果', INK, [0, '两个梨'], { size: 50 }),
      { t: 'slot', id: 'q5', x: 1420, y: 450, size: 150, at: [0, '两个梨'] },
      { t: 'think', x: 960, y: 820, at: [0, '想一想', 0.5], from: 5, pulse: 'q5' },
      lbl(1420, 600, '1 个梨 = 2 个苹果', BLUE, [1, '一个梨'], { size: 46 }),
      fill('q5', [1, '等于四'], '4')
    ])
  })

  /* ---------- 6 第二招：换成同一样 ---------- */
  var B6 = { id: 'b6', x: 620, y: 640, w: 560, s: 0.95 }
  var swap = [2, '六个苹果']
  S.push({
    tag: '第二招 | 换成同一样',
    beats: [
      { sub: '这回左边放了两样东西：1 个西瓜，1 个苹果！', say: '这回，左边放了两样东西：一个西瓜，一个苹果！', pitch: '+5Hz' },
      { sub: '「1 个换几个」用不上了！', say: '一个换几个，用不上了！' },
      { sub: '第二招：换成同一样。3 个桃子换成 6 个苹果。', say: '第二招：换成同一样。右边三个桃子，每个换两个苹果：六个苹果。' },
      { sub: '两边都有苹果：各拿掉 1 个，天平还平。', say: '两边都有苹果：各拿掉一个，天平还是平的。' },
      { sub: '1 个西瓜，和 **5** 个苹果一样重！', say: '一个西瓜，和五个苹果一样重！', pause: 1 }
    ],
    els: [bal(B6, 0)].concat(pan(B6, 'L', [{ k: 'melon', at: 0, glow: [0, '西瓜'] }, { k: 'apple', at: 0, glow: [0, '一个苹果'], out: [3, '拿掉'] }], 110))
      .concat(pan(B6, 'R', many('peach', 3, 0, { out: swap }), 90))
      .concat(pan(B6, 'R', many('apple', 6, swap, { outs: [[3, '拿掉'], null, null, null, null, null] }), 66)).concat([
        lbl(1420, 260, '1 个桃子 = 2 个苹果', GREY, 0, { size: 48 }),
        cross(1420, 380, [1, '用不上'], { out: [2, 0] }),
        lbl(1420, 400, '3 桃子 = 6 苹果', BLUE, [2, '六个苹果'], { size: 50 }),
        lbl(1420, 500, '6 − 1 = 5', RED, [3, '各拿掉'], { font: 'num', size: 64 }),
        { t: 'stamp', x: 1420, y: 660, s: '5', color: RED, size: 72, rot: -6, at: [4, '五个'] }
      ])
  })

  /* ---------- 7 第二招 · 你来试 ---------- */
  var B7 = { id: 'b7', x: 620, y: 640, w: 560, s: 0.95 }
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      { sub: '你来试：1 个梨 = 4 个苹果，西瓜和几个苹果一样重？', say: '你来试：一个梨和四个苹果一样重。看天平，西瓜和几个苹果一样重？想一想。', rate: '-6%', pause: 5 },
      { sub: '把梨换成 4 个苹果，再加上原来 2 个：4 + 2 = **6**！', say: '把梨换成四个苹果，再加上盘里原来的两个：四加二，等于六！', pause: 1 }
    ],
    els: [bal(B7, [0, 0.2])].concat(pan(B7, 'L', [{ k: 'melon', at: [0, 0.3] }], 150))
      .concat(pan(B7, 'R', [{ k: 'pear', at: [0, 0.4], out: [1, '换成'] }, { k: 'apple', at: [0, 0.5] }, { k: 'apple', at: [0, 0.6] }].concat(many('apple', 4, [1, '换成'])), 66)).concat([
        lbl(1420, 260, '1 个梨 = 4 个苹果', GREY, [0, '一个梨'], { size: 48 }),
        { t: 'slot', id: 'q7', x: 1420, y: 420, size: 150, at: [0, '西瓜和'] },
        { t: 'think', x: 960, y: 820, at: [0, '想一想', 0.5], from: 5, pulse: 'q7' },
        lbl(1420, 580, '4 + 2 = 6', RED, [1, '四加二'], { font: 'num', size: 60 }),
        fill('q7', [1, '等于六'], '6')
      ])
  })

  /* ---------- 8 挑战 ---------- */
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      { sub: '挑战：2 个梨 = 4 个桃子，1 个西瓜 = 3 个梨。', say: '挑战：两个梨和四个桃子一样重，一个西瓜和三个梨一样重。', rate: '-6%' },
      { sub: '1 个西瓜和几个桃子一样重？用哪一招？想一想。', say: '一个西瓜，和几个桃子一样重？这次，用哪一招？想一想。', pause: 5 },
      { sub: '几个换几个，第一招：1 个梨 = 2 个桃子。', say: '几个和几个一样重，用第一招：先变成一个，一个梨换两个桃子。' },
      { sub: '西瓜 = 3 个梨：2 + 2 + 2 = **6** 个桃子！', say: '西瓜换三个梨：二加二加二，等于六个桃子！', pause: 1 }
    ],
    els: [
      lbl(960, 220, '2 个梨 = 4 个桃子', INK, [0, '两个梨'], { size: 56 }),
      lbl(960, 320, '1 个西瓜 = 3 个梨', INK, [0, '一个西瓜'], { size: 56 }),
      lbl(860, 450, '1 个西瓜 = ？个桃子', RED, [1, '几个桃子'], { size: 56 }),
      { t: 'slot', id: 'q8', x: 1300, y: 450, size: 130, at: [1, '几个桃子'] },
      { t: 'think', x: 960, y: 800, at: [1, '想一想', 0.5], from: 5, pulse: 'q8', out: [2, 0] },
      lbl(960, 580, '1 个梨 = 2 个桃子', BLUE, [2, '一个梨'], { size: 52 }),
      lbl(960, 680, '2 + 2 + 2 = 6', RED, [3, '二加二'], { font: 'num', size: 60 }),
      fill('q8', [3, '等于六'], '6')
    ]
  })

  /* ---------- 9 口诀 ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      { sub: '记住这句口诀：', say: '记住这句口诀：' },
      { sub: '几个换几个，先分成一个；', say: '几个换几个，先分成一个；', rate: '-15%' },
      { sub: '两样放一起，换成同一样，一样的拿掉还平衡。', say: '两样放一起，换成同一样，一样的拿掉还平衡。', rate: '-15%' }
    ],
    els: [
      { t: 'paper', x: 960, y: 470, w: 1600, h: 420, at: 0 },
      { t: 'chant', x: 960, y: 390, s: '几个换几个，先分成一个；', color: BLUE, size: 58, at: 1 },
      { t: 'chant', x: 960, y: 560, s: '两样放一起，换成同一样，一样的拿掉还平衡。', color: RED, size: 50, at: 2 }
    ]
  })

  /* ---------- 10 结尾 + 拓展 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      { sub: '今天学会了两招：先变成 1 个、换成同一样。', say: '今天学会了两招：先变成一个、换成同一样。' },
      { sub: '想一想：1 个西瓜，和几个石榴一样重？', say: '想一想：看这三句话，一个西瓜，和几个石榴一样重？', rate: '-6%', pause: 1 },
      { sub: '快去练习纸上试试吧！', say: '快去练习纸上，试试吧！' }
    ],
    els: mapEls(0, true).map(function (e) { e.out = [1, 0]; return e }).concat([
      lbl(960, 220, '1 个西瓜 = 2 个哈密瓜', INK, [1, '三句话'], { size: 50, out: [2, 0] }),
      lbl(960, 310, '1 个哈密瓜 + 1 个石榴 = 3 个柚子', INK, [1, '三句话', 0.3], { size: 50, out: [2, 0] }),
      lbl(960, 400, '1 个柚子 = 2 个石榴', INK, [1, '三句话', 0.6], { size: 50, out: [2, 0] }),
      lbl(960, 510, '1 个西瓜 = ？个石榴', RED, [1, '几个石榴'], { size: 54, out: [2, 0] }),
      { t: 'tape', x: 960, y: 700, s: '去练习纸上试试吧！', size: 54, at: [2, '练习纸'] }
    ])
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    var sits = e.slice(3, 5), moves = e.slice(7, 9)
    moves.forEach(function (m, k) {
      if (k === n - 1) m.glow = [0, 0.5]
      if (k >= n) { m.dim = 0; sits[k].dim = 0 }
    })
    for (var k = 0; k < n; k++) e.push({ t: 'check', x: MX[k] + 300, y: 590, at: k === n - 1 ? [0, 0.5] : 0, sfx: k === n - 1 ? undefined : false })
    var say = ['第一招学会了！', '两招都学会了！来个挑战！'][n - 1]
    return { tag: '等量代换（补充） | 学到哪了', beats: [{ sub: say, say: say, pitch: '+5Hz', pause: 0.3 }], els: e }
  }
  /* 0 开场 1 引入 2 地图 3 第一招 4 小心 5 你来试 | 6 第二招 7 你来试 | 8 挑战 9 口诀 10 结尾 */
  S.splice(8, 0, mapScene(2))
  S.splice(6, 0, mapScene(1))

  var BC = { id: 'bc', x: 960, y: 730, w: 460, s: 0.8 }
  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 比较与代换 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 280, s: '等量代换（补充）', size: 110, at: 0 },
      { t: 'txt', x: 960, y: 430, s: '几个换几个，先变成 1 个', size: 58, color: RED, font: 'kl', at: 0 },
      bal(BC, 0)
    ].concat(pan(BC, 'L', many('apple', 2, 0), 70)).concat(pan(BC, 'R', many('orange', 6, 0), 56)).concat([
      { t: 'txt', x: 960, y: 960, s: '先变成 1 个 · 换成同一样', size: 50, color: GREEN, font: 'kl', at: 0 }
    ])
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
