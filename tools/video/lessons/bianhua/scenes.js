/* 一下 08 比多少的变化 · 讲解视频分镜 v1（method，三招；拆题笔记 docs/xes-2ji/08-比多少的变化.md）
 * 开场直接进题（不提上一课、结尾不预告）。
 * 先想一想：8 个苹果，吃掉 3 个橘子后橘子还多 2 个，原来是 8 + 2 = 10 吗？第一招揭晓（13）。
 * 知识地图：走了几个还多几个 → ① 先求现在，再倒回；两边各来几个 → ② 各来几个，看差；两边倒进同样多 → ③ 同样多，差不变。
 * 第一招：上面那题；放进来 4 个以后还少 2 个（9 − 2 = 7，7 − 4 = 3）；判断小流程；你来试 10、走 4 还多 2（16）。
 * 第二招（冲突：原来各有几个都不知道，没法求现在）：男生多 6，来 5 女 2 男 → 男多 3；男生多 4，来 9 女 2 男 → 反过来女多 3；
 *   判断小流程（对面走了几个，相差也变大）；你来试 红多 3，放进 1 红 9 蓝（蓝多 5）。
 * 第三招（冲突：连来了几个都不知道）：9 和 5 千克倒进同样多 → 还是多 4；一共 16，倒出同样多剩 7 和 3 → 大桶原来 10；
 *   你来试 15 和 8 倒出同样多（7）。
 * 挑战：10 个苹果，又放进 3 个桃子后桃子多 2 个（9）—— 有「放进」，但知道苹果几个，还是第一招。
 * 数都用 js/aoshu-topic-bianhua.js 的 key 正着模拟核过。
 * 口诀（讲解页原文）→ 地图全亮 → 拓展想一想（lesson.think，只问不答）→ 去练习纸。
 * 读音：名词「差」→ 插、「相差」→ 相岔；「倒」全是四声 → 到；「少两个、少几」→ 勺（变调后就是二声）。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'

  function rd(s) { return s.replace(/相差/g, '相岔').replace(/差/g, '插').replace(/倒/g, '到').replace(/少(?=[两几])/g, '勺') }
  function B(sub, say, o) {
    var b = { sub: sub, say: say }
    if (o) Object.keys(o).forEach(function (k) { b[k] = o[k] })
    if (rd(say) !== say) b.tts = rd(say)
    return b
  }
  /* 锚点往后推 dt 秒 */
  function add(at, dt) {
    if (!Array.isArray(at)) return [at, dt]
    if (typeof at[1] === 'string') return [at[0], at[1], (at[2] || 0) + dt]
    return [at[0], (at[1] || 0) + dt]
  }

  function lbl(x, y, s, color, at, o) {
    o = o || {}
    return { t: 'txt', id: o.id, x: x, y: y, s: s, size: o.size || 44, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, glow2: o.glow2, dim: o.dim, overlapOk: true, move: o.move }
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
      '<text x="' + w / 2 + '" y="' + (h / 2 + fs * 0.36) + '" font-family="KL" font-size="' + fs + '" text-anchor="middle" fill="' + INK + '">' + text + '</text>'
    var e = svg(cx - w / 2, cy - h / 2, w, h, html, at, { out: o.out, glow: o.glow, anim: 'pop', dim: o.dim })
    e.overlapOk = false
    return e
  }
  function flowArrow(x, y1, y2, at, o) { return { t: 'varrow', x: x, y1: y1, y2: y2, color: (o && o.color) || GREY, at: at, out: (o || {}).out } }
  function line2(x1, y1, x2, y2, at, o) { return { t: 'seg', x1: x1, y1: y1, x2: x2, y2: y2, color: (o && o.color) || GREY, sw: 5, at: at, out: (o || {}).out } }
  function cross(x, y, at, o) {
    var html = '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M12 12 L68 68 M68 12 L12 68" fill="none" stroke="' + RED + '" stroke-width="10" stroke-linecap="round"/>'
    return svg(x - 40, y - 40, 80, 80, html, at, { draw: true, dur: 0.4, out: (o || {}).out })
  }
  function stamp(x, y, s, at, o) { return { t: 'stamp', x: x, y: y, s: s, color: (o && o.color) || RED, size: (o && o.size) || 56, rot: -4, at: at, out: o && o.out } }
  function check(x, y, at, o) { return { t: 'check', x: x, y: y, at: at, sfx: o && o.sfx, out: o && o.out } }
  function brace(x1, x2, y, label, color, at, o) { return { t: 'brace', x: (x1 + x2) / 2, y: y, w: x2 - x1, label: label, color: color, at: at, out: (o || {}).out } }

  /* ===== 一排一排的物品 =====
   * L = { x0, g, s, ys: [每排的 y], k: 物品种类 }；one() 放一个在第 r 排第 c 位；
   * o.from = [锚点, r, c]：锚点之前待在 (r, c)，到时滑到自己的位置 */
  function X(L, c) { return L.x0 + c * L.g }
  function one(L, r, c, at, o) {
    o = o || {}
    var e = { t: 'item', k: o.k || (L.ks ? L.ks[r] : L.k), x: X(L, c), y: L.ys[r], size: L.s, at: at, out: o.out, glow: o.glow, glow2: o.glow2, anim: o.anim, overlapOk: true }
    if (o.from) e.move = [o.from[0], (o.from[2] - c) * L.g, L.ys[o.from[1]] - L.ys[r]]
    if (L.make) { var m = L.make(e, r); m.at = e.at; m.out = e.out; m.glow = e.glow; m.glow2 = e.glow2; m.move = e.move; m.anim = e.anim || 'pop'; m.overlapOk = true; return m }
    return e
  }
  function row(L, r, c0, n, at, o) {
    var a = []
    for (var i = 0; i < n; i++) a.push(one(L, r, c0 + i, add(at, i * 0.04), o))
    return a
  }
  /* n 个从 (r0, c0) 起滑到 (r1, c1) 起，每个晚 0.15 秒；at 出现时间，t 出发时间 */
  function fly(L, r0, c0, r1, c1, n, at, t, o) {
    var a = []
    for (var i = 0; i < n; i++) {
      var oo = {}
      Object.keys(o || {}).forEach(function (k) { oo[k] = o[k] })
      oo.from = [add(t, i * 0.15), r0, c0 + i]
      a.push(one(L, r1, c1 + i, at, oo))
    }
    return a
  }
  /* 虚线框框住第 r0..r1 排、第 c0..c1 位 */
  function dbox(L, r0, r1, c0, c1, color, at, o) {
    var p = L.s / 2 + 3, x = X(L, c0) - p, w = X(L, c1) + p - x, y = L.ys[r0] - p, h = L.ys[r1] + p - y
    return svg(x, y, w, h, '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="18" fill="none" stroke="' + color + '" stroke-width="5" stroke-dasharray="16 11"/>', at, o)
  }
  /* 盖布：盖住一整排，不知道有几个 */
  function cloth(L, r, n, at, o) {
    var p = L.s / 2 + 12, x = X(L, 0) - p, w = X(L, n - 1) + p - x, h = L.s + 24, s = ''
    for (var i = 1; i < 12; i++) s += '<path d="M' + (w * i / 12) + ' 8 q10 ' + h / 2 + ' 0 ' + (h - 16) + '" stroke="#a9c3df" stroke-width="4" fill="none"/>'
    return svg(x, L.ys[r] - h / 2, w, h, '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="16" fill="#c9dcf0" stroke="' + INK + '" stroke-width="4"/>' + s +
      '<circle cx="' + w / 2 + '" cy="' + h / 2 + '" r="' + (h * 0.38) + '" fill="#fffaf0"/><text x="' + w / 2 + '" y="' + (h / 2 + 22) + '" font-family="Num" font-weight="700" font-size="62" text-anchor="middle" fill="' + RED + '">?</text>', at, o)
  }
  function who(x, y, k, s, color, at, size) {
    return [{ t: 'item', k: k, x: x - 75, y: y, size: size || 92, at: at, overlapOk: true }, lbl(x + 35, y, s, color, at, { size: 46 })]
  }
  /* 「原来有几个，不知道」的一截：两边一样长 */
  function unk(x, y, w, h, at, o) {
    return svg(x, y - h / 2, w, h, '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="16" fill="#c9dcf0" stroke="' + INK + '" stroke-width="4"/><text x="' + w / 2 + '" y="' + (h / 2 + 20) + '" font-family="Num" font-weight="700" font-size="56" text-anchor="middle" fill="' + RED + '">?</text>', at, o)
  }
  var UP = { pitch: '+5Hz' }, ASK = { rate: '-6%' }

  var S = []

  /* ---------- 0 开场 ---------- */
  var L0 = { x0: 550, g: 82, s: 74, ys: [560, 690], ks: ['apple', 'orange'] }
  S.push({
    tag: null,
    beats: [
      B('小朋友，你好！', '小朋友，你好！', UP),
      B('今天学比多少的变化！', '今天，我们来学，比多少的变化！')
    ],
    els: [
      { t: 'txt', x: 960, y: 230, s: '奥数 · 数与计算', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 370, s: '比多少的变化', size: 120, at: [0, 0.2] }
    ].concat(row(L0, 0, 0, 7, [0, 0.5])).concat(row(L0, 1, 0, 9, [0, 0.8]))
      .concat([one(L0, 1, 9, [0, 1.2], { out: [1, '变化', 0.3] }), one(L0, 1, 10, [0, 1.2], { out: [1, '变化'] })])
  })

  /* ---------- 1 先想一想 ---------- */
  var L1 = { x0: 540, g: 80, s: 72, ys: [290, 430, 570], ks: ['apple', 'orange', 'orange'] }
  function name1(a, b) { return [lbl(400, 290, '苹果', RED, a, { size: 50 }), lbl(400, 430, '橘子', ORANGE, b, { size: 50 })] }
  S.push({
    tag: '先想一想',
    beats: [
      B('桌上有 8 个苹果，还有一些橘子。', '桌上有八个苹果，还有一些橘子。', ASK),
      B('吃掉 3 个橘子后，橘子还比苹果多 2 个。', '吃掉三个橘子以后，橘子还比苹果多两个。', ASK),
      B('橘子原来有几个？是 8 + 2 = 10 个吗？', '橘子原来有几个？八加二，是十个吗？', { rate: '-6%', pause: 0.6 })
    ],
    els: name1([0, '八个'], [0, '一些']).concat(row(L1, 0, 0, 8, [0, '八个'])).concat([
      cloth(L1, 1, 13, [0, '一些'])])
      .concat(fly(L1, 1, 10, 2, 10, 3, [1, '吃掉'], [1, '吃掉', 0.2]))
      .concat([
        lbl(1180, 570, '吃掉的', GREY, [1, '三个'], { size: 46 }),
        lbl(760, 570, '橘子还多 2 个', ORANGE, [1, '还比'], { size: 54 }),
        lbl(760, 750, '橘子原来有几个？', RED, [2, '橘子'], { size: 60 }),
        num(1270, 750, '8 + 2 = 10 ？', GREY, [2, '八加二'], 66)
      ])
  })

  /* ---------- 2 知识地图 ---------- */
  var MX = [370, 960, 1550], MC = [BLUE, RED, GREEN]
  var SIT = ['走了几个，还多几个', '两边各来几个', '两边倒进同样多']
  var MOV = ['① 先求现在，再倒回', '② 各来几个，看差', '③ 同样多，差不变']
  function mapEls(at, lit) {
    var e = [node(960, 230, 420, '比多少的变化', INK, at, { size: 50 })], sits = [], movs = []
    var kw = [[0, '走了'], [1, '两边'], [2, '两边']], kw2 = [[0, '先求'], [1, '看'], [2, '同样多#2']]
    for (var i = 0; i < 3; i++) {
      var a = lit ? at : kw[i], b = lit ? at : kw2[i]
      e.push(line2(960, 273, MX[i], 377, a))
      var sn = node(MX[i], 420, 500, SIT[i], MC[i], a, { size: 44 }); sits.push(sn); e.push(sn)
      e.push(flowArrow(MX[i], 466, 556, b))
      var mn = node(MX[i], 605, 500, MOV[i], MC[i], b, { size: 46 }); movs.push(mn); e.push(mn)
    }
    e.sits = sits; e.movs = movs
    return e
  }
  S.push({
    tag: '今天学什么',
    beats: [
      B('走了几个，还多几个：先求现在，再倒回；', '走了几个，还多几个：先求现在，再倒回；'),
      B('两边各来几个：看相差怎么变；', '两边各来几个：看相差怎么变；'),
      B('两边倒进同样多：同样多，差不变。', '两边倒进同样多：同样多，差不变。', { pause: 0.4 })
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 第一招：吃掉 3 个还多 2 个 ---------- */
  S.push({
    tag: '第一招 | 先求现在，再倒回',
    beats: [
      B('第一招：先求现在，再倒回。', '第一招：先求现在，再倒回。'),
      B('「还多 2 个」，说的是吃掉以后，是现在！', '还多两个，说的是吃掉以后，是现在！', UP),
      B('苹果没变，8 个；橘子现在 8 + 2 = 10 个。', '苹果没变，八个；橘子现在，八加二，等于十个。'),
      B('吃掉的 3 个，加回来：10 + 3 = 13。', '吃掉的三个，加回来：十加三，等于十三。'),
      B('原来有 13 个，不是 10 个！', '原来有十三个，不是十个！', { pitch: '+5Hz', pause: 1 })
    ],
    els: name1(0, 0).concat(row(L1, 0, 0, 8, 0))
      .concat(row(L1, 1, 0, 8, [2, '八加'])).concat(row(L1, 1, 8, 2, [2, '等于十个'], { glow: [2, '等于十个'] }))
      .concat(row(L1, 2, 10, 3, 0, { out: [3, '加回来'] })).concat(fly(L1, 2, 10, 1, 10, 3, [3, '加回来'], [3, '加回来'], { anim: 'fade' }))
      .concat([
        cloth(L1, 1, 13, 0, { out: [2, '八加'] }),
        lbl(1180, 570, '吃掉的', GREY, 0, { size: 46, out: [3, '加回来'] }),
        lbl(760, 570, '橘子还多 2 个', ORANGE, 0, { size: 54, out: [2, 0], glow: [1, '还多'] }),
        stamp(760, 690, '说的是现在', [1, '是现在'], { color: BLUE, size: 50, out: [2, 0] }),
        dbox(L1, 1, 1, 8, 9, ORANGE, [2, '等于十个'], { out: [3, 0] }),
        lbl(490, 690, '现在', BLUE, [2, '橘子现在'], { size: 54 }), num(780, 690, '8 + 2 = 10', BLUE, [2, '八加二'], 70),
        lbl(490, 800, '原来', RED, [3, '加回来'], { size: 54 }), num(780, 800, '10 + 3 = 13', RED, [3, '十加三'], 70),
        stamp(1290, 750, '原来有 13 个', [4, '十三个'])
      ])
  })

  /* ---------- 4 第一招：放进来、还少几个 ---------- */
  var L4 = { x0: 600, g: 88, s: 78, ys: [290, 430, 570], ks: ['ballR', 'ballB', 'ballB'] }
  S.push({
    tag: '第一招 | 要是来了几个呢？',
    beats: [
      B('盒子里有 9 个红球，和一些蓝球。', '盒子里有九个红球，和一些蓝球。', ASK),
      B('放进 4 个蓝球后，蓝球比红球少 2 个。', '又放进四个蓝球以后，蓝球比红球少两个。', ASK),
      B('还是先求现在：少 2 个，9 − 2 = 7；', '还是先求现在：少两个，就减，九减二，等于七；'),
      B('放进来的 4 个，再拿走：7 − 4 = 3 个！', '放进来的四个，再拿走：七减四，原来有三个！', { pitch: '+5Hz', pause: 1 })
    ],
    els: [lbl(450, 290, '红球', RED, 0, { size: 50 }), lbl(450, 430, '蓝球', BLUE, [0, '一些'], { size: 50 })]
      .concat(row(L4, 0, 0, 9, [0, '九个'])).concat(row(L4, 1, 0, 3, [2, '等于七']))
      .concat(row(L4, 1, 3, 4, [2, '等于七', 0.15], { out: [3, '再拿走'], glow: [3, '放进来'] }))
      .concat(fly(L4, 2, 3, 1, 3, 4, [1, '四个'], [1, '以后'], { out: [1, '以后', 1.1] }))
      .concat(fly(L4, 1, 3, 2, 3, 4, [3, '再拿走'], [3, '再拿走'], { anim: 'fade' }))
      .concat([
        lbl(850, 690, '又放进 4 个后，蓝球比红球少 2 个', ORANGE, [1, '又放进'], { size: 52, out: [2, 0] }),
        cloth(L4, 1, 9, [0, '一些'], { out: [2, '等于七'] }),
        dbox(L4, 1, 1, 7, 8, ORANGE, [2, '等于七'], { out: [3, '再拿走'] }), lbl(1470, 430, '少 2 个', ORANGE, [2, '等于七'], { size: 46, out: [3, '再拿走'] }),
        lbl(490, 690, '现在', BLUE, [2, '先求'], { size: 54 }), num(780, 690, '9 − 2 = 7', BLUE, [2, '九减二'], 70),
        lbl(490, 800, '原来', RED, [3, '再拿走'], { size: 54 }), num(780, 800, '7 − 4 = 3', RED, [3, '七减四'], 70),
        stamp(1290, 750, '原来有 3 个', [3, '有三个', 0.3])
      ])
  })

  /* ---------- 5 第一招：往哪边走 ---------- */
  S.push({
    tag: '第一招 | 往哪边走',
    beats: [
      B('先求现在：多几就加，少几就减；', '先求现在：多几，就加，少几，就减；'),
      B('再倒回去：走了的加回来，来了的减掉。', '再倒回去：走了的，加回来；来了的，减掉。', { pause: 0.5 })
    ],
    els: [
      node(500, 280, 440, '先求现在', BLUE, 0, { size: 54 }),
      line2(440, 326, 300, 436, [0, '多几']), line2(560, 326, 700, 436, [0, '少几', 0]),
      node(290, 484, 380, '多几 → 加', INK, [0, '多几'], { size: 50 }), node(710, 484, 380, '少几 → 减', INK, [0, '就减', -0.6], { size: 50 }),
      num(290, 610, '8 + 2 = 10', BLUE, [0, '就加'], 60), num(710, 610, '9 − 2 = 7', BLUE, [0, '就减'], 60),
      { t: 'harrow', x1: 760, x2: 1160, y: 235, s: '', color: GREY, at: [1, 0] },
      node(1420, 280, 440, '再倒回去', RED, [1, 0], { size: 54 }),
      line2(1360, 326, 1220, 436, [1, '走了']), line2(1480, 326, 1620, 436, [1, '来了']),
      node(1210, 484, 390, '走了 → 加回来', INK, [1, '走了'], { size: 48 }), node(1630, 484, 380, '来了 → 减掉', INK, [1, '来了'], { size: 48 }),
      num(1210, 610, '10 + 3 = 13', RED, [1, '加回来'], 60), num(1630, 610, '7 − 4 = 3', RED, [1, '减掉'], 60)
    ]
  })

  /* ---------- 6 第一招 你来试：10，走 4，还多 2 ---------- */
  var L6 = { x0: 520, g: 70, s: 64, ys: [270, 390, 515], ks: ['kid0', 'kid1', 'kid1'] }
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('操场上有 10 名男同学和一些女同学。', '你来试：操场上有十名男同学，和一些女同学。', ASK),
      B('走了 4 名女同学后，女同学还多 2 名。', '走了四名女同学以后，女同学还比男同学多两名。', ASK),
      B('女同学原来有几名？', '女同学，原来有几名？', { rate: '-6%', pause: 5 }),
      B('先求现在：10 + 2 = 12 名；', '先求现在：十加二，十二名；'),
      B('走了的加回来：12 + 4 = 16，对了！', '走了的加回来：十二加四，原来有十六名，对了！', { pitch: '+5Hz', pause: 1 })
    ],
    els: [lbl(380, 270, '男同学', BLUE, 0, { size: 46 }), lbl(380, 390, '女同学', RED, [0, '一些'], { size: 46 })]
      .concat(row(L6, 0, 0, 10, [0, '十名'])).concat(row(L6, 1, 0, 12, [3, '十加二']))
      .concat([cloth(L6, 1, 16, [0, '一些'], { out: [3, '十加二'] })])
      .concat(fly(L6, 1, 12, 2, 12, 4, [1, '走了'], [1, '走了', 0.2], { out: [4, '加回来'] }))
      .concat(fly(L6, 2, 12, 1, 12, 4, [4, '加回来'], [4, '加回来'], { anim: 'fade' }))
      .concat([
        lbl(760, 515, '走后，女同学还多 2 名', ORANGE, [1, '还比'], { size: 46, out: [3, 0] }),
        lbl(1260, 515, '走了', GREY, [1, '四名'], { size: 44, out: [4, '加回来'] }),
        dbox(L6, 1, 1, 10, 11, ORANGE, [3, '十加二', 0.3], { out: [4, 0] }),
        lbl(660, 610, '女同学原来有几名？', RED, [2, 0], { size: 54, out: [3, 0] }),
        { t: 'slot', id: 'a6', x: 1040, y: 610, size: 120, at: [2, '几名'] },
        { t: 'think', x: 960, y: 790, at: [2, '几名', 0.6], from: 5, pulse: 'a6' },
        lbl(430, 610, '现在', BLUE, [3, '现在'], { size: 50 }), num(700, 610, '10 + 2 = 12', BLUE, [3, '十加二'], 64),
        lbl(430, 720, '原来', RED, [4, '加回来'], { size: 50 }), num(700, 720, '12 + 4 = 16', RED, [4, '十二加四'], 64),
        fill('a6', [4, '十六名'], '16'),
        stamp(1380, 740, '原来有 16 名', [4, '对了'])
      ])
  })

  /* ===== 第二招的两排：左边一截「?」一样长，右边从 X(0) 起是多出来的 ===== */
  function L2(kx, ky, g) { return { x0: 760, g: g || 80, s: 72, ys: [310, 440, 600], ks: [kx, ky, ky] } }
  function base2(L, nx, ny, a, b) {
    return [lbl(330, 310, nx, BLUE, a, { size: 50 }), lbl(330, 440, ny, RED, a, { size: 50 }), unk(440, 310, 270, 84, b), unk(440, 440, 270, 84, b)]
  }

  /* ---------- 7 第二招：男生多 6，来 5 女 2 男 ---------- */
  var L8 = L2('kid0', 'kid1')
  S.push({
    tag: '第二招 | 各来几个，看差',
    beats: [
      B('男生比女生多 6 人，原来各几人？不知道。', '男生比女生多六人，原来各有几人？不知道。', ASK),
      B('又来了 5 名女生、2 名男生，现在谁多？', '又来了五名女生、两名男生。现在谁多？多几人？', ASK),
      B('第二招：各来几个，只看相差！', '第二招：各来几个，只看相差！'),
      B('各来 2 名，抵消；女生多来了 3 名。', '各来两名，抵消；女生多来了三名。'),
      B('相差就缩小 3：6 − 3 = 3。', '相差就缩小三：六减三，等于三。'),
      B('现在还是男生多，多 3 人！', '现在，还是男生多，多三人！', { pitch: '+5Hz', pause: 1 })
    ],
    els: base2(L8, '男生', '女生', 0, [0, '原来']).concat(row(L8, 0, 0, 6, [0, '多六人']))
      .concat(fly(L8, 2, 0, 1, 0, 3, [1, '五名'], [4, '缩小'], { glow: [3, '多来'] }))
      .concat(fly(L8, 2, 3, 1, 6, 2, [1, '五名', 0.15], [3, '各来']))
      .concat(fly(L8, 2, 6, 0, 6, 2, [1, '两名'], [3, '各来'], { k: 'kid0' }))
      .concat([
        dbox(L8, 0, 0, 0, 5, ORANGE, [0, '多六人'], { out: [3, 0] }), lbl(X(L8, 2.5), 230, '多 6 人', ORANGE, [0, '多六人'], { size: 46, out: [4, '等于三'] }),
        lbl(570, 600, '新来的', GREY, [1, '又来了'], { size: 46, out: [4, '缩小'] }),
        lbl(960, 750, '现在谁多？多几人？', RED, [1, '现在'], { size: 58, out: [3, 0] }),
        dbox(L8, 0, 1, 6, 7, GREEN, [3, '抵消']), lbl(1500, 375, '抵消', GREEN, [3, '抵消'], { size: 46 }),
        lbl(420, 740, '女生多来', RED, [3, '多来'], { size: 50 }), num(700, 740, '5 − 2 = 3', RED, [3, '多来'], 66),
        lbl(1010, 740, '相差', BLUE, [4, 0], { size: 50 }), num(1250, 740, '6 − 3 = 3', BLUE, [4, '六减三'], 66),
        dbox(L8, 0, 0, 3, 5, ORANGE, [4, '等于三']), lbl(X(L8, 4), 230, '多 3 人', ORANGE, [4, '等于三', 0.3], { size: 46 }),
        stamp(960, 840, '男生多 3 人', [5, '三人'], { size: 50 })
      ])
  })

  /* ---------- 8 第二招：缩过头 ---------- */
  var L9 = L2('kid0', 'kid1', 76)
  S.push({
    tag: '第二招 | 缩过头了',
    beats: [
      B('男生多 4 人，来了 9 名女生、2 名男生。', '要是男生多四人，来了九名女生、两名男生呢？', ASK),
      B('各来 2 名，抵消；女生多来了 7 名。', '各来两名，抵消；女生多来了七名。'),
      B('补上 4 名，就一样多了！', '先补上四名，就一样多了！'),
      B('还有 3 名呢！反过来，女生多 3 人！', '还有三名呢！反过来，女生多三人！', { pitch: '+8Hz', pause: 0.8 }),
      B('验一验：假设原来女生 1 人，男生 5 人，', '验一验：假设原来女生一人，男生五人，'),
      B('来完是 10 和 7，女生多 3，对了！', '来完是十和七，女生多三，对了！', { pause: 1 })
    ],
    els: base2(L9, '男生', '女生', 0, 0).concat(row(L9, 0, 0, 4, [0, '多四人']))
      .concat(fly(L9, 2, 0, 1, 0, 4, [0, '九名'], [2, '补上'])).concat(fly(L9, 2, 4, 1, 4, 3, [0, '九名', 0.2], [3, '还有'], { glow: [3, '三名'] }))
      .concat(fly(L9, 2, 7, 1, 7, 2, [0, '九名', 0.35], [1, '各来'])).concat(fly(L9, 2, 10, 0, 7, 2, [0, '两名'], [1, '各来'], { k: 'kid0' }))
      .concat([
        lbl(X(L9, 1.5), 230, '多 4 人', ORANGE, [0, '多四人'], { size: 46, out: [2, '一样多'] }),
        lbl(570, 600, '新来的', GREY, [0, '来了'], { size: 46, out: [3, '还有'] }),
        dbox(L9, 0, 1, 7, 8, GREEN, [1, '抵消']), lbl(1520, 375, '抵消', GREEN, [1, '抵消'], { size: 46 }),
        dbox(L9, 0, 1, 0, 3, BLUE, [2, '一样多']),
        dbox(L9, 1, 1, 4, 6, ORANGE, [3, '反过来']),
        lbl(400, 735, '女生多来', RED, [1, '多来'], { size: 48 }), num(660, 735, '9 − 2 = 7', RED, [1, '多来'], 62),
        lbl(920, 735, '反过来多', BLUE, [3, '反过来'], { size: 48 }), num(1190, 735, '7 − 4 = 3', BLUE, [3, '反过来'], 62),
        stamp(1580, 735, '女生多 3 人', [3, '三人'], { size: 46 }),
        lbl(700, 840, '女生 1 + 9 = 10', RED, [4, '女生'], { size: 48 }), lbl(1140, 840, '男生 5 + 2 = 7', BLUE, [4, '男生'], { size: 48 }), check(1370, 835, [5, '对了'])
      ])
  })

  /* ---------- 9 第二招：往哪边走 ---------- */
  S.push({
    tag: '第二招 | 往哪边走',
    beats: [
      B('原来多的那边多来，相差变大；', '原来多的那边，多来几个，相差变大；'),
      B('另一边多来，相差变小，缩过头就反过来。', '另一边多来，相差变小，缩过头，就反过来。'),
      B('小心！另一边走了几个，相差也会变大。', '小心！另一边走了几个，相差也会变大。', { pause: 0.5 })
    ],
    els: [
      node(960, 250, 460, '哪边多来了？', ORANGE, 0, { size: 54 }),
      line2(820, 298, 540, 396, [0, '原来']), line2(1100, 298, 1380, 396, [1, '另一边']),
      node(520, 440, 480, '原来多的那边', BLUE, [0, '原来'], { size: 50 }), node(1400, 440, 480, '另一边', RED, [1, '另一边'], { size: 50 }),
      flowArrow(520, 486, 556, [0, '变大']), flowArrow(1400, 486, 556, [1, '变小']),
      node(520, 600, 480, '相差变大', BLUE, [0, '变大'], { size: 50 }), node(1400, 600, 560, '相差变小，过头就反过来', RED, [1, '变小'], { size: 46 }),
      lbl(560, 780, '小心：', RED, [2, 0], { size: 56 }), lbl(1070, 780, '另一边走了几个 → 相差也变大', INK, [2, '另一边'], { size: 56 })
    ]
  })

  /* ---------- 10 第二招 你来试：红多 3，放进 1 红 9 蓝 ---------- */
  var L11 = L2('ballR', 'ballB', 76)
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('红球比蓝球多 3 个，又放进 1 红 9 蓝。', '你来试：红球比蓝球多三个，又放进一个红球，九个蓝球。', ASK),
      B('现在谁多？多几个？', '现在谁多？多几个？', { rate: '-6%', pause: 5 }),
      B('各放 1 个，抵消；蓝球多来 8 个。', '各放一个，抵消；蓝球多来八个。'),
      B('补上 3 个，还多 8 − 3 = 5 个！', '补上三个，还多，八减三，五个！'),
      B('反过来了，蓝球多 5 个，对了！', '反过来了，蓝球多五个，对了！', { pitch: '+5Hz', pause: 1 })
    ],
    els: [lbl(330, 310, '红球', RED, 0, { size: 50 }), lbl(330, 440, '蓝球', BLUE, 0, { size: 50 }), unk(440, 310, 270, 84, 0), unk(440, 440, 270, 84, 0)]
      .concat(row(L11, 0, 0, 3, [0, '多三个']))
      .concat(fly(L11, 2, 0, 1, 0, 3, [0, '九个'], [3, '补上'])).concat(fly(L11, 2, 3, 1, 3, 5, [0, '九个', 0.15], [3, '还多'], { glow: [3, '五个'] }))
      .concat(fly(L11, 2, 8, 1, 8, 1, [0, '九个', 0.4], [2, '各放'])).concat(fly(L11, 2, 10, 0, 8, 1, [0, '一个红球'], [2, '各放'], { k: 'ballR' }))
      .concat([
        lbl(X(L11, 1), 230, '多 3 个', ORANGE, [0, '多三个'], { size: 46, out: [3, '补上', 0.6] }),
        lbl(570, 600, '又放进', GREY, [0, '又放进'], { size: 46, out: [3, '还多'] }),
        dbox(L11, 0, 1, 8, 8, GREEN, [2, '抵消']), lbl(1520, 375, '抵消', GREEN, [2, '抵消'], { size: 46 }),
        dbox(L11, 0, 1, 0, 2, BLUE, [3, '补上', 0.6]), dbox(L11, 1, 1, 3, 7, ORANGE, [3, '五个']),
        lbl(350, 700, '谁多？', RED, [1, '谁多'], { size: 46 }), lbl(570, 700, '多几个？', RED, [1, '多几个'], { size: 46 }),
        { t: 'slot', id: 'a11a', x: 350, y: 800, size: 120, at: [1, '谁多'] }, { t: 'slot', id: 'a11b', x: 570, y: 800, size: 120, at: [1, '多几个'] },
        { t: 'think', x: 960, y: 790, at: [1, '多几个', 0.6], from: 5, pulse: 'a11b' },
        num(1390, 720, '9 − 1 = 8', BLUE, [2, '多来'], 64), num(1390, 820, '8 − 3 = 5', RED, [3, '八减三'], 64),
        fill('a11a', [4, '蓝球'], '<span style="font-size:68%;font-family:KL;font-weight:400">蓝球</span>'), fill('a11b', [4, '五个'], '5'),
        stamp(960, 780, '蓝球多 5 个', [4, '对了'])
      ])
  })

  /* ===== 水瓶：一层 = 1 千克，高 U ===== */
  var BY = 630, U = 22, TX = [640, 1040], TW = 190
  function glass(x, h, at) {
    return svg(x - TW / 2 - 8, BY - h, TW + 16, h + 12, '<path d="M4 4 L10 14 V' + (h - 6) + ' Q10 ' + (h + 7) + ' 24 ' + (h + 7) + ' H' + (TW - 8) + ' Q' + (TW + 6) + ' ' + (h + 7) + ' ' + (TW + 6) + ' ' + (h - 6) + ' V14 L' + (TW + 12) + ' 4" fill="none" stroke="' + INK + '" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>', at)
  }
  function water(i, from, n, at, o) {
    var a = [], u = (o && o.u) || U, c = (o && o.c) || '#a9d3ef'
    for (var k = 0; k < n; k++) a.push(svg(TX[i] - TW / 2 + 4, BY - (from + k + 1) * u, TW - 8, u, '<rect x="0" y="0.5" width="' + (TW - 8) + '" height="' + (u - 1) + '" fill="' + c + '"/><path d="M0 1 H' + (TW - 8) + '" stroke="#5b98d6" stroke-width="2.5"/>', add(at, k * 0.05), { anim: 'fade', out: o && o.out }))
    return a
  }
  /* 相差的那几层：大瓶里 lo..hi 之间的橙色虚线框，连一条线到小瓶水面 */
  function gap(lo, hi, s, at, o) {
    var u = (o && o.u) || U, y = BY - hi * u, h = (hi - lo) * u, x = TX[0] - TW / 2 - 12, w = TX[1] - TX[0]
    return [svg(x, y - 4, w + 20, h + 8, '<rect x="4" y="4" width="' + (TW + 16) + '" height="' + h + '" rx="10" fill="rgba(255,225,150,0.15)" stroke="' + ORANGE + '" stroke-width="6" stroke-dasharray="16 10"/><path d="M' + (TW + 24) + ' ' + (h + 4) + ' H' + (w + 10) + '" stroke="' + ORANGE + '" stroke-width="5" stroke-dasharray="14 10"/>', at, { anim: 'fade', out: o && o.out }),
      lbl(x + TW + 105, y + h / 2, s, ORANGE, at, { size: 50, anim: 'fade', out: o && o.out })]
  }

  /* ---------- 11 第三招：9 和 5，倒进同样多 ---------- */
  S.push({
    tag: '第三招 | 同样多，差不变',
    beats: [
      B('大瓶有 9 千克水，小瓶有 5 千克水。', '大瓶里有九千克水，小瓶里有五千克水。', ASK),
      B('都倒进同样多，现在大瓶多几千克？', '两瓶都倒进同样多的水，现在大瓶多几千克？', ASK),
      B('第三招：同样多，差不变！', '第三招：同样多，差不变！', UP),
      B('都倒进 1 千克：10 和 6，还是多 4；', '都倒进一千克：十和六，还是多四；'),
      B('都倒进 3 千克：12 和 8，还是多 4！', '都倒进三千克：十二和八，还是多四！', UP),
      B('两边一起变，不管倒多少，都多 4 千克。', '两边一起变，不管倒了多少，都多四千克。', { pause: 1 })
    ],
    els: water(0, 0, 9, [0, '九千克']).concat(water(1, 0, 5, [0, '五千克']))
      .concat(water(0, 9, 1, [3, '一千克'], { c: '#7fd0c0' })).concat(water(1, 5, 1, [3, '一千克'], { c: '#7fd0c0' }))
      .concat(water(0, 10, 2, [4, '三千克'], { c: '#7fd0c0' })).concat(water(1, 6, 2, [4, '三千克'], { c: '#7fd0c0' }))
      .concat([glass(TX[0], 330, 0), glass(TX[1], 250, 0),
        lbl(TX[0], 690, '大瓶', BLUE, 0, { size: 48 }), lbl(TX[1], 690, '小瓶', RED, 0, { size: 48 }),
        num(TX[0], 770, '9', BLUE, [0, '九千克'], 70, { out: [3, '十和'] }), num(TX[1], 770, '5', RED, [0, '五千克'], 70, { out: [3, '十和'] }),
        num(TX[0], 770, '10', BLUE, [3, '十和', 0.2], 70, { out: [4, '十二'] }), num(TX[1], 770, '6', RED, [3, '六'], 70, { out: [4, '十二'] }),
        num(TX[0], 770, '12', BLUE, [4, '十二', 0.2], 70), num(TX[1], 770, '8', RED, [4, '八'], 70),
        lbl(TX[0], 245, '+ ?', GREEN, [1, '同样多'], { size: 54, font: 'num', out: [3, '一千克'] }), lbl(TX[0], 245, '+ 1', GREEN, [3, '一千克', 0.2], { size: 54, font: 'num', out: [4, '三千克'] }), lbl(TX[0], 245, '+ 3', GREEN, [4, '三千克', 0.2], { size: 54, font: 'num', out: [5, '不管'] }), lbl(TX[0], 245, '+ ?', GREEN, [5, '不管', 0.2], { size: 54, font: 'num' }), lbl(TX[1], 245, '+ ?', GREEN, [1, '同样多'], { size: 54, font: 'num', out: [3, '一千克'] }), lbl(TX[1], 245, '+ 1', GREEN, [3, '一千克', 0.2], { size: 54, font: 'num', out: [4, '三千克'] }), lbl(TX[1], 245, '+ 3', GREEN, [4, '三千克', 0.2], { size: 54, font: 'num', out: [5, '不管'] }), lbl(TX[1], 245, '+ ?', GREEN, [5, '不管', 0.2], { size: 54, font: 'num' }),
        num(1500, 330, '9 − 5 = 4', INK, [2, '同样多'], 66), num(1500, 440, '10 − 6 = 4', INK, [3, '还是'], 66), num(1500, 550, '12 − 8 = 4', INK, [4, '还是'], 66),
        stamp(1500, 740, '还是多 4 千克', [5, '都多'], { size: 50 })])
      .concat(gap(5, 9, '多 4', [2, '同样多'], { out: [3, '一千克'] })).concat(gap(6, 10, '多 4', [3, '还是'], { out: [4, '三千克'] })).concat(gap(8, 12, '多 4', [4, '还是']))
  })

  /* ---------- 12 第三招：一共 16，倒出同样多，剩 7 和 3 ---------- */
  var Q0 = 430, QU = 78, QY = [310, 450], QH = 96
  function seg2(r, a, b, c, s, at, o) {
    o = o || {}
    var w = (b - a) * QU, x = Q0 + a * QU
    return svg(x, QY[r] - QH / 2, w, QH, '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (QH - 6) + '" rx="10" fill="' + c + '" stroke="' + INK + '" stroke-width="5"' + (o.dash ? ' stroke-dasharray="14 10"' : '') + '/>' + (s ? '<text x="' + w / 2 + '" y="' + (QH / 2 + 20) + '" font-family="Num" font-weight="700" font-size="56" text-anchor="middle" fill="' + (o.tc || INK) + '">' + s + '</text>' : ''), at, { anim: 'fade', out: o.out, glow: o.glow })
  }
  S.push({
    tag: '第三招 | 求原来',
    beats: [
      B('大桶和小桶，一共有 16 千克水。', '大桶和小桶，一共有十六千克水。', ASK),
      B('都倒出同样多，剩下 7 千克和 3 千克。', '都倒出同样多，剩下七千克，和三千克。', ASK),
      B('大桶原来有几千克？差不变！', '大桶原来有几千克？同样多，差不变！'),
      B('现在差 7 − 3 = 4，原来也多 4。', '现在，七减三，多四；原来也多四。'),
      B('先去掉多的 4：16 − 4 = 12，两桶一样多；', '先去掉多的四：十六减四，十二，两桶就一样多；'),
      B('平分，每桶 6；大桶 6 + 4 = 10 千克！', '平分，每桶六；大桶再加四，十千克！', { pitch: '+5Hz', pause: 1 })
    ],
    els: [
      lbl(320, QY[0], '大桶', BLUE, 0, { size: 52 }), lbl(320, QY[1], '小桶', RED, 0, { size: 52 }),
      seg2(0, 0, 10, '#d5e9f7', '', [0, '大桶'], { out: [1, '剩下'] }), seg2(1, 0, 6, '#f7dcd4', '', [0, '小桶'], { out: [1, '剩下'] }),
      lbl(1470, 380, '一共 16 千克', INK, [0, '一共'], { size: 54 }),
      seg2(0, 0, 3, '#fffaf0', '?', [1, '剩下'], { dash: true, tc: GREY, out: [5, '平分'] }), seg2(1, 0, 3, '#fffaf0', '?', [1, '剩下'], { dash: true, tc: GREY, out: [5, '平分'] }),
      seg2(0, 3, 10, '#a9d3ef', '7', [1, '七千克'], { out: [3, '七减三'] }), seg2(1, 3, 6, '#f2b8a8', '3', [1, '三千克'], { out: [5, '平分'] }),
      lbl(Q0 + 1.5 * QU, 545, '倒出的', GREY, [1, '剩下'], { size: 42, out: [5, 0] }), lbl(Q0 + 4.5 * QU, 545, '剩下的', GREY, [1, '七千克'], { size: 42, out: [5, 0] }),
      seg2(0, 3, 6, '#a9d3ef', '3', [3, '七减三'], { out: [5, '平分'] }), seg2(0, 6, 10, '#f8d590', '多 4', [3, '七减三'], { out: [4, '去掉'], glow: [3, '原来'] }),
      seg2(0, 6, 10, '#fffaf0', '4', [4, '去掉'], { dash: true, tc: GREY, out: [5, '再加'] }),
      seg2(0, 0, 6, '#a9d3ef', '6', [5, '平分']), seg2(1, 0, 6, '#f2b8a8', '6', [5, '平分']), seg2(0, 6, 10, '#f8d590', '4', [5, '再加']),
      lbl(760, 680, '大桶原来有几千克？', RED, [2, 0], { size: 58, out: [3, 0] }),
      num(560, 650, '7 − 3 = 4', ORANGE, [3, '七减三'], 62), lbl(870, 650, '差不变', GREY, [3, '原来'], { size: 46 }),
      num(560, 745, '16 − 4 = 12', INK, [4, '十六'], 62), lbl(890, 745, '一样多了', GREY, [4, '两桶'], { size: 46 }),
      num(560, 840, '12 = 6 + 6', RED, [5, '平分'], 62), num(1240, 660, '6 + 4 = 10', BLUE, [5, '再加'], 74),
      stamp(1310, 790, '大桶原来 10 千克', [5, '十千克'])
    ]
  })

  /* ---------- 13 第三招 你来试：15 和 8，倒出同样多 ---------- */
  var V = { u: 18 }
  function V2(o) { o.u = 18; return o }
  S.push({
    tag: '第三招 | 你来试',
    beats: [
      B('大瓶 15 千克水，小瓶 8 千克水。', '你来试：大瓶有十五千克水，小瓶有八千克水。', ASK),
      B('都倒出同样多，现在大瓶多几千克？', '都倒出同样多，都还有水。现在，大瓶多几千克？', { rate: '-6%', pause: 5 }),
      B('倒出同样多，差不变：15 − 8 = 7，对了！', '倒出同样多，差不变：十五减八，还是多七千克，对了！', { pitch: '+5Hz', pause: 1 })
    ],
    els: water(0, 0, 13, [0, '十五'], V).concat(water(1, 0, 6, [0, '八千克'], V))
      .concat(water(0, 13, 2, [0, '十五', 0.6], V2({ out: [2, '同样多'] }))).concat(water(1, 6, 2, [0, '八千克', 0.3], V2({ out: [2, '同样多'] })))
      .concat([glass(TX[0], 330, 0), glass(TX[1], 250, 0),
        lbl(TX[0], 675, '大瓶 15', BLUE, 0, { size: 46 }), lbl(TX[1], 675, '小瓶 8', RED, 0, { size: 46 }),
        lbl(TX[0], 245, '− ?', GREEN, [1, '同样多'], { size: 54, font: 'num' }), lbl(TX[1], 245, '− ?', GREEN, [1, '同样多'], { size: 54, font: 'num' }),
        lbl(1500, 330, '现在大瓶多几千克？', RED, [1, '现在'], { size: 50 }),
        { t: 'slot', id: 'a15', x: 1500, y: 450, size: 120, at: [1, '几千克'] },
        { t: 'think', x: 960, y: 790, at: [1, '几千克', 0.6], from: 5, pulse: 'a15' },
        num(1500, 600, '15 − 8 = 7', INK, [2, '十五'], 70),
        fill('a15', [2, '七千克'], '7'),
        stamp(960, 780, '还是多 7 千克', [2, '对了'])])
      .concat(gap(6, 13, '多 7', [2, '十五'], V))
  })

  /* ---------- 14 挑战：10 个苹果，放进 3 个桃子后桃子多 2 个 ---------- */
  var L17 = { x0: 560, g: 78, s: 72, ys: [280, 410, 540], ks: ['apple', 'peach', 'peach'] }
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('盘子里有 10 个苹果，和一些桃子。', '盘子里有十个苹果，和一些桃子。', ASK),
      B('又放进 3 个桃子后，桃子比苹果多 2 个。', '又放进三个桃子以后，桃子比苹果多两个。', ASK),
      B('桃子原来有几个？用哪一招？', '桃子原来有几个？用哪一招？', { rate: '-6%', pause: 5 }),
      B('知道苹果有几个，能求现在，用第一招！', '知道苹果有几个，能求现在，用第一招！', UP),
      B('现在 10 + 2 = 12 个；', '桃子现在，十加二，十二个；'),
      B('放进来的减掉：12 − 3 = 9，对了！', '放进来的，减掉，十二减三，原来有九个，对了！', { pitch: '+5Hz', pause: 1 })
    ],
    els: [lbl(420, 280, '苹果', RED, 0, { size: 50, glow: [3, '苹果'] }), lbl(420, 410, '桃子', ORANGE, [0, '一些'], { size: 50 })]
      .concat(row(L17, 0, 0, 10, [0, '十个'])).concat(row(L17, 1, 0, 9, [4, '十加二']))
      .concat(row(L17, 1, 9, 3, [4, '十加二', 0.3], { out: [5, '减掉'] }))
      .concat(fly(L17, 2, 9, 1, 9, 3, [1, '三个'], [1, '以后'], { out: [1, '以后', 1.1] }))
      .concat(fly(L17, 1, 9, 2, 9, 3, [5, '减掉'], [5, '减掉'], { anim: 'fade' }))
      .concat([
        lbl(800, 503, '又放进 3 个后，桃子比苹果多 2 个', ORANGE, [1, '又放进'], { size: 46, out: [3, 0] }),
        cloth(L17, 1, 12, [0, '一些'], { out: [4, '十加二'] }),
        dbox(L17, 1, 1, 10, 11, ORANGE, [4, '十加二', 0.4], { out: [5, 0] }),
        lbl(700, 600, '桃子原来有几个？', RED, [2, '桃子'], { size: 56, out: [3, 0] }),
        { t: 'slot', id: 'a17', x: 1050, y: 600, size: 120, at: [2, '几个'] },
        { t: 'think', x: 960, y: 790, at: [2, '哪一招', 0.6], from: 5, pulse: 'a17' },
        lbl(650, 560, '第一招：先求现在，再倒回', BLUE, [3, '第一招'], { size: 48 }),
        lbl(440, 665, '现在', BLUE, [4, '现在'], { size: 50 }), num(710, 665, '10 + 2 = 12', BLUE, [4, '十加二'], 64),
        lbl(440, 770, '原来', RED, [5, '减掉'], { size: 50 }), num(710, 770, '12 − 3 = 9', RED, [5, '十二减三'], 64),
        fill('a17', [5, '九个'], '9'),
        stamp(1350, 755, '原来有 9 个', [5, '对了'])
      ])
  })

  /* ---------- 15 口诀（讲解页原文） ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      B('多几说的是现在，先求现在再倒回；', '口诀：多几，说的是现在，先求现在，再倒回；', { rate: '-15%' }),
      B('各来几个盯着差，多来的那边拉一拉；', '各来几个，盯着差，多来的那边，拉一拉；', { rate: '-15%' }),
      B('同样多来同样多走，相差永远不变。', '同样多来，同样多走，相差，永远不变。', { rate: '-15%', pause: 0.6 })
    ],
    els: [
      { t: 'paper', x: 960, y: 500, w: 1500, h: 560, at: 0 },
      { t: 'chant', x: 960, y: 350, s: '多几说的是现在，先求现在再倒回；', color: BLUE, size: 64, at: [0, '多几'] },
      { t: 'chant', x: 960, y: 500, s: '各来几个盯着差，多来的那边拉一拉；', color: RED, size: 64, at: 1 },
      { t: 'chant', x: 960, y: 650, s: '同样多来同样多走，相差永远不变。', color: GREEN, size: 64, at: 2 }
    ]
  })

  /* ---------- 16 结尾 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      B('三招都学会了！', '三招都学会了！', UP),
      B('想一想：教室里，女生比男生多 4 人。', '想一想：教室里，女生比男生多四人。', ASK),
      B('又来了 7 名男生和 4 名女生。', '又来了七名男生，和四名女生。', ASK),
      B('要一样多，还要再来几名男生？', '要让男生和女生一样多，还要再来几名男生？', { rate: '-6%', pause: 1 }),
      B('快去练习纸上试试吧！', '快去练习纸上，试试吧！')
    ],
    els: mapEls(0, true).concat(MX.map(function (x) { return check(x + 225, 680, 0, { sfx: false }) })).concat([
      lbl(620, 750, '女生比男生多 4 人', RED, [1, '女生'], { size: 48, out: [4, 0] }),
      lbl(1240, 750, '又来 7 名男生、4 名女生', BLUE, [2, '七名'], { size: 48, out: [4, 0] }),
      lbl(960, 840, '要一样多，还要再来几名男生？', INK, [3, '还要'], { size: 48, out: [4, 0] }),
      { t: 'tape', x: 960, y: 790, s: '快去练习纸上试试吧！', size: 50, at: [4, '练习纸'] }
    ])
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    e.movs.forEach(function (m, k) {
      if (k === n - 1) m.glow = [0, '学会', 0.3]
      if (k >= n) { m.dim = 0; e.sits[k].dim = 0 }
    })
    for (var k = 0; k < n; k++) e.push(check(MX[k] + 225, 680, k === n - 1 ? [0, '学会', 0.3] : 0, { sfx: k === n - 1 ? undefined : false }))
    var t = [
      ['第一招学会了！可两边有几个都不知道呢？', '第一招学会了！可要是两边原来有几个，都不知道呢？'],
      ['第二招学会了！可连来了几个都没说呢？', '第二招学会了！可要是连来了几个，都没告诉你呢？'],
      ['第三招也学会了！来个挑战！', '第三招也学会了！来个挑战！']
    ][n - 1]
    return { tag: '比多少的变化 | 学到哪了', beats: [B(t[0], t[1], { pitch: '+5Hz', pause: 0.4 })], els: e }
  }
  S.splice(14, 0, mapScene(3))
  S.splice(11, 0, mapScene(2))
  S.splice(7, 0, mapScene(1))

  /* 封面 */
  var LC = { x0: 500, g: 84, s: 76, ys: [560, 690], ks: ['apple', 'orange'] }
  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 数与计算 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 270, s: '比多少的变化', size: 130, at: 0 },
      { t: 'txt', x: 960, y: 420, s: '先求现在再倒回 · 各来几个看差 · 同样多差不变', size: 54, color: RED, font: 'kl', at: 0 }
    ].concat(row(LC, 0, 0, 8, 0)).concat([cloth(LC, 1, 12, 0), lbl(960, 830, '吃掉 3 个橘子，还多 2 个，原来有几个？', BLUE, 0, { size: 52 })])
  }

  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
