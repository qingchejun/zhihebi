/* 一下 04 巧移物体 · 讲解视频分镜 v1（method，三招；拆题笔记 docs/xes-2ji/04-巧移物体.md）
 * 开场直接进题（不提上一课、结尾不预告）。
 * 先想一想：第一行 10 个，移 3 个到第二行就同样多，第二行原来几个（布盖着）？是 7 吗？第一招揭晓（4 个）。
 * 知识地图：知道一边求另一边原来 → ① 画图求原来；三四个人 → ② 先找一样多的；又来了几个 → ③ 新来的先补齐。
 * 第一招：10 移出 3（收到的去掉，7 − 3 = 4）；小明 5 颗、小红给他 2 颗（给出的加回，7 + 2 = 9）；
 *   往哪边走小流程；你来试 11 给 2（7）。
 * 第二招（冲突：三个人，没有「另一边」）：9、4、5（讲义例 6）→ 每人 6；
 *   你来试 8、2、3、7，小明拿出几颗（3）。
 * 第三招（冲突：从外面新来的）：36、32，来 8 人（讲义练习 12），直接平分不行 → 先补 4、再各 2，二班 6 人；
 *   你来试 12、9，来 7 面（蓝队 5）。
 * 挑战：12 给 3 还多 2（4）—— 第一招的变式，多一步。
 * 口诀（讲解页原文）→ 地图全亮 → 拓展想一想（lesson.think，只问不答）→ 去练习纸。
 * 读音：「行」全是行列 → 航；「倒回去」→ 到；不说「少」（会读成 shào），改说「只有、缺」。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'

  function rd(s) { return s.replace(/行/g, '航').replace(/倒/g, '到') }
  function B(sub, say, o) {
    var b = { sub: sub, say: say }
    if (o) Object.keys(o).forEach(function (k) { b[k] = o[k] })
    if (/[行倒]/.test(say)) b.tts = rd(say)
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

  var S = []

  /* ---------- 0 开场 ---------- */
  var L0 = { x0: 590, g: 82, s: 74, ys: [560, 690], k: 'apple' }
  S.push({
    tag: null,
    beats: [
      B('小朋友，你好！', '小朋友，你好！', { pitch: '+5Hz' }),
      B('今天学巧移物体！', '今天，我们来学巧移物体！')
    ],
    els: [
      { t: 'txt', x: 960, y: 230, s: '奥数 · 数与计算', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 370, s: '巧移物体', size: 120, at: [0, 0.2] }
    ].concat(row(L0, 0, 0, 7, [0, 0.5])).concat(row(L0, 1, 0, 4, [0, 0.8]))
      .concat(fly(L0, 0, 7, 1, 4, 3, [0, 0.8], [1, '巧移']))
  })

  /* ---------- 1 先想一想 ---------- */
  var L1 = { x0: 560, g: 92, s: 82, ys: [310, 480], k: 'apple' }
  S.push({
    tag: '先想一想',
    beats: [
      B('第一行有 10 个苹果，第二行盖住了。', '第一行，有十个苹果；第二行，盖住了。'),
      B('从第一行移 3 个到第二行，就同样多。', '从第一行移三个，到第二行，两行就同样多。', { rate: '-6%' }),
      B('第二行原来有几个？是 7 个吗？', '第二行原来有几个？是七个吗？', { rate: '-6%', pause: 0.6 })
    ],
    els: [lbl(400, 310, '第一行', BLUE, 0, { size: 50 }), lbl(400, 480, '第二行', RED, [0, '第二行'], { size: 50 })]
      .concat(row(L1, 0, 0, 7, [0, '十个']))
      .concat(fly(L1, 0, 7, 1, 7, 3, [0, '十个', 0.3], [1, '到第二行'], { glow: [1, '移三个'], out: [1, '同样多', 0.3] }))
      .concat([
        cloth(L1, 1, 10, [0, '第二行']),
        stamp(960, 640, '两行同样多', [1, '同样多'], { color: GREEN, size: 50 }),
        lbl(860, 790, '第二行原来有几个？', RED, [2, '第二行'], { size: 60 }),
        num(1320, 790, '7 ？', GREY, [2, '七个'], 76)
      ])
  })

  /* ---------- 2 知识地图 ---------- */
  var MX = [370, 960, 1550], MC = [BLUE, RED, GREEN]
  var SIT = ['知道一边，求另一边', '三四个人，要一样多', '又来了几个，怎么分']
  var MOV = ['① 画图求原来', '② 先找一样多的', '③ 新来的先补齐']
  function mapEls(at, lit) {
    var e = [node(960, 230, 380, '巧移物体', INK, at, { size: 50 })], sits = [], movs = []
    var kw = [[0, '知道一边'], [1, '三四个人'], [2, '又来了']], kw2 = [[0, '画图'], [1, '先找'], [2, '先补齐']]
    for (var i = 0; i < 3; i++) {
      var a = lit ? at : kw[i], b = lit ? at : kw2[i]
      e.push(line2(960, 273, MX[i], 377, a))
      var sn = node(MX[i], 420, 500, SIT[i], MC[i], a, { size: 44 }); sits.push(sn); e.push(sn)
      e.push(flowArrow(MX[i], 466, 556, b))
      var mn = node(MX[i], 605, 440, MOV[i], MC[i], b, { size: 48 }); movs.push(mn); e.push(mn)
    }
    e.sits = sits; e.movs = movs
    return e
  }
  S.push({
    tag: '今天学什么',
    beats: [
      B('知道一边，求另一边：画图求原来；', '知道一边，求另一边：画图求原来；'),
      B('三四个人，要一样多：先找一样多的；', '三四个人，要一样多：先找一样多的；'),
      B('又来了几个，怎么分：新来的先补齐。', '又来了几个，怎么分：新来的先补齐。', { pause: 0.4 })
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 第一招：10 移出 3 ---------- */
  S.push({
    tag: '第一招 | 画图求原来',
    beats: [
      B('第一招：画图求原来。', '第一招：画图求原来。'),
      B('第一行移走 3 个，还有 7 个。', '第一行移走三个，还有七个。'),
      B('同样多，第二行现在也是 7 个。', '同样多，第二行现在也是七个。'),
      B('可是，有 3 个是刚刚收到的！', '可是，有三个是刚刚收到的！', { pitch: '+5Hz' }),
      B('倒回去，把这 3 个去掉：7 − 3 = 4。', '倒回去，把这三个去掉：七减三，等于四。'),
      B('原来有 4 个，不是 7 个！', '原来有四个，不是七个！', { pitch: '+5Hz', pause: 1 })
    ],
    els: [lbl(400, 310, '第一行', BLUE, 0, { size: 50 }), lbl(400, 480, '第二行', RED, 0, { size: 50 })]
      .concat(row(L1, 0, 0, 7, 0))
      .concat(row(L1, 1, 0, 4, [2, '也是七个']))
      .concat(fly(L1, 0, 7, 1, 4, 3, 0, [1, '移走'], { glow: [3, '三个'], out: [4, '去掉'] }))
      .concat(fly(L1, 1, 4, 0, 7, 3, [4, '去掉'], [4, '去掉'], { anim: 'fade' }))
      .concat([
        cloth(L1, 1, 10, 0, { out: [2, '也是七个'] }),
        num(640, 640, '10 − 3 = 7', BLUE, [1, '还有七个'], 66),
        lbl(1060, 640, '一样多时，都是 7 个', GREY, [2, '也是七个'], { size: 46 }),
        dbox(L1, 1, 1, 4, 6, ORANGE, [3, '三个'], { out: [5, 0] }),
        lbl(1330, 480, '刚收到的', ORANGE, [3, '收到'], { size: 46, out: [5, 0] }),
        num(640, 780, '7 − 3 = 4', RED, [4, '七减三'], 76),
        stamp(1140, 780, '原来有 4 个', [5, '有四个'])
      ])
  })

  /* ---------- 4 第一招：另一边是给出的 ---------- */
  var L4 = { x0: 560, g: 92, s: 82, ys: [310, 480], k: 'candy' }
  S.push({
    tag: '第一招 | 给出去的呢？',
    beats: [
      B('小明有 5 颗糖，小红给他 2 颗，就同样多。', '小明有五颗糖，小红给他两颗，就同样多。', { rate: '-6%' }),
      B('小红原来有几颗？', '小红原来有几颗？', { rate: '-6%' }),
      B('小明变成 7 颗，小红现在也是 7 颗。', '小明变成七颗，小红现在，也是七颗。'),
      B('可她给出去 2 颗，要加回来！', '可她给出去两颗，要加回来！', { pitch: '+5Hz' }),
      B('7 + 2 = 9，原来有 9 颗。', '七加二，等于九，原来有九颗。', { pause: 1 })
    ],
    els: who(390, 310, 'kid0', '小明', BLUE, 0).concat(who(390, 480, 'kid1', '小红', RED, [0, '小红']))
      .concat(row(L4, 0, 0, 5, [0, '五颗']))
      .concat(row(L4, 1, 0, 7, [2, '也是七颗']))
      .concat(fly(L4, 1, 7, 0, 5, 2, [2, '变成'], [2, '变成'], { out: [3, '加回来'], glow: [3, '给出去'] }))
      .concat(fly(L4, 0, 5, 1, 7, 2, [3, '加回来'], [3, '加回来'], { anim: 'fade' }))
      .concat([
        cloth(L4, 1, 10, [0, '小红'], { out: [2, '也是七颗'] }),
        lbl(960, 640, '小红给小明 2 颗，两人同样多', GREY, [0, '给他'], { size: 50, out: [2, 0] }),
        num(640, 640, '5 + 2 = 7', BLUE, [2, '变成七颗'], 66),
        lbl(1060, 640, '一样多时，都是 7 颗', GREY, [2, '也是七颗'], { size: 46 }),
        dbox(L4, 1, 1, 7, 8, ORANGE, [3, '加回来', 0.7]),
        num(640, 780, '7 + 2 = 9', RED, [4, '七加二'], 76),
        stamp(1140, 780, '原来有 9 颗', [4, '有九颗'])
      ])
  })

  /* ---------- 5 第一招：往哪边走 ---------- */
  S.push({
    tag: '第一招 | 往哪边走',
    beats: [
      B('先算一样多时有几个，再看另一边：', '先算一样多时有几个，再看另一边：'),
      B('收到的就去掉，给出的就加回来。', '收到的，就去掉；给出的，就加回来。', { pause: 0.5 })
    ],
    els: [
      node(960, 260, 640, '先算：一样多时有几个', INK, [0, '先算'], { size: 50 }),
      flowArrow(960, 306, 390, [0, '再看']),
      node(960, 440, 640, '另一边，收到还是给出？', ORANGE, [0, '再看'], { size: 50 }),
      line2(820, 486, 560, 590, [1, '收到']), line2(1100, 486, 1360, 590, [1, '给出']),
      node(560, 640, 480, '收到的 → 去掉', BLUE, [1, '收到'], { size: 52 }),
      node(1360, 640, 480, '给出的 → 加回来', RED, [1, '给出'], { size: 52 }),
      num(560, 770, '7 − 3 = 4', BLUE, [1, '去掉'], 60), num(1360, 770, '7 + 2 = 9', RED, [1, '加回来'], 60)
    ]
  })

  /* ---------- 6 第一招 你来试：11 给 2 ---------- */
  var L6 = { x0: 540, g: 84, s: 76, ys: [290, 430], k: 'ballB' }
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('乐乐有 11 颗弹珠，给朵朵 2 颗，就同样多。', '你来试：乐乐有十一颗弹珠，给朵朵两颗，就同样多。', { rate: '-6%' }),
      B('朵朵原来有几颗？', '朵朵原来有几颗？', { rate: '-6%', pause: 5 }),
      B('乐乐还有 9 颗，朵朵现在也是 9 颗。', '乐乐给完，还有九颗，朵朵也是九颗。'),
      B('去掉收到的 2 颗：9 − 2 = 7，对了！', '去掉收到的两颗：九减二，原来有七颗，对了！', { pitch: '+5Hz', pause: 1 })
    ],
    els: who(370, 290, 'kid2', '乐乐', BLUE, 0).concat(who(370, 430, 'kid3', '朵朵', RED, [0, '朵朵']))
      .concat(row(L6, 0, 0, 9, [0, '十一']))
      .concat(row(L6, 1, 0, 7, [2, '也是九颗']))
      .concat(fly(L6, 0, 9, 1, 7, 2, [0, '十一', 0.4], [2, '给完'], { out: [3, '去掉'] }))
      .concat(fly(L6, 1, 7, 0, 9, 2, [3, '去掉'], [3, '去掉'], { anim: 'fade' }))
      .concat([
        cloth(L6, 1, 11, [0, '朵朵'], { out: [2, '也是九颗'] }),
        lbl(860, 590, '朵朵原来有几颗？', RED, [1, '朵朵'], { size: 56, out: [2, 0] }),
        { t: 'slot', id: 'a6', x: 1240, y: 590, size: 120, at: [1, '几颗'] },
        { t: 'think', x: 960, y: 790, at: [1, '几颗', 0.6], from: 5, pulse: 'a6' },
        num(560, 590, '11 − 2 = 9', BLUE, [2, '还有九颗'], 64),
        num(560, 700, '9 − 2 = 7', RED, [3, '九减二'], 64),
        fill('a6', [3, '有七颗'], '7'),
        stamp(1240, 770, '原来有 7 颗', [3, '对了'])
      ])
  })

  /* ---------- 8 第二招：9、4、5 ---------- */
  var L8 = { x0: 480, g: 84, s: 78, ys: [260, 400, 540], k: 'apple' }
  function who3(at) { return who(320, 260, 'kid1', '田田', RED, at, 86).concat(who(320, 400, 'kid0', '丁丁', BLUE, at, 86)).concat(who(320, 540, 'kid2', '牛牛', GREEN, at, 86)) }
  S.push({
    tag: '第二招 | 先找一样多的',
    beats: [
      B('田田 9 个，丁丁 4 个，牛牛 5 个，', '田田九个，丁丁四个，牛牛五个，', { rate: '-6%' }),
      B('要一样多，每人几个？', '要一样多，每人几个？', { rate: '-6%' }),
      B('第二招：先找一样多的部分。', '第二招：先找一样多的部分。'),
      B('丁丁只有 4 个，那每人都有 4 个，不动。', '丁丁只有四个，那每人都有四个，不动。'),
      B('多出来的合起来：5 + 1 = 6。', '多出来的合起来：五加一，等于六。'),
      B('平均分给三个人，每人 2 个。', '平均分给三个人，每人两个。'),
      B('4 + 2 = 6，最后每人 6 个！', '四加二，等于六，最后每人六个！', { pitch: '+5Hz', pause: 1 })
    ],
    els: who3(0)
      .concat(row(L8, 0, 0, 4, [0, '九个'])).concat(row(L8, 0, 4, 2, [0, '九个', 0.16], { glow: [4, '多出来'] }))
      .concat(row(L8, 1, 0, 4, [0, '四个']))
      .concat(row(L8, 2, 0, 4, [0, '五个'])).concat([one(L8, 2, 4, [0, '五个', 0.2], { glow: [4, '多出来'] })])
      .concat(fly(L8, 0, 6, 1, 4, 2, [0, '九个', 0.3], [5, '平均分'], { glow: [4, '多出来'] }))
      .concat(fly(L8, 0, 8, 2, 5, 1, [0, '九个', 0.4], [5, '平均分', 0.3], { glow: [4, '多出来'] }))
      .concat([
        dbox(L8, 0, 2, 0, 3, BLUE, [3, '每人都有']),
        lbl(X(L8, 1.5), 640, '每人都有 4 个', BLUE, [3, '每人都有'], { size: 44 }),
        dbox(L8, 0, 0, 4, 8, ORANGE, [4, '多出来'], { out: [5, 0] }), dbox(L8, 2, 2, 4, 4, ORANGE, [4, '多出来', 0.2], { out: [5, 0] }),
        dbox(L8, 0, 2, 4, 5, ORANGE, [5, '每人两个']),
        lbl(1510, 260, '每人几个？', RED, [1, '每人'], { size: 54, out: [3, 0] }),
        lbl(1510, 290, '多出来的合起来', ORANGE, [4, '多出来'], { size: 44 }),
        num(1510, 370, '5 + 1 = 6', ORANGE, [4, '五加一'], 66),
        lbl(1510, 480, '平均分成 3 份', GREY, [5, '平均分'], { size: 44 }),
        num(1510, 560, '6 = 2 + 2 + 2', INK, [5, '每人两个'], 62),
        num(700, 770, '4 + 2 = 6', RED, [6, '四加二'], 78),
        stamp(1200, 770, '最后每人 6 个', [6, '每人六个'])
      ])
  })

  /* ---------- 10 第二招 你来试：8、2、3、7 ---------- */
  var L10 = { x0: 460, g: 80, s: 70, ys: [235, 345, 455, 565], k: 'candy' }
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('四个人有 8、2、3、7 颗，要一样多。', '你来试：八颗、两颗、三颗、七颗，四个人要一样多。', { rate: '-6%' }),
      B('小明要拿出几颗？', '小明，要拿出几颗？', { rate: '-6%', pause: 5 }),
      B('小红只有 2 颗，每人都有 2 颗，不动。', '小红只有两颗，每人都有两颗，不动。'),
      B('多出来的合起来 12，平均分，每人 3 颗；', '多出来的，六加一加五，等于十二，平均分，每人三颗；'),
      B('2 + 3 = 5，小明拿出 8 − 5 = 3 颗，对了！', '二加三，每人五颗，小明八减五，拿出三颗，对了！', { pitch: '+5Hz', pause: 1 })
    ],
    els: who(310, 235, 'kid0', '小明', BLUE, 0, 80).concat(who(310, 345, 'kid1', '小红', RED, 0, 80)).concat(who(310, 455, 'kid2', '乐乐', GREEN, 0, 80)).concat(who(310, 565, 'kid3', '朵朵', ORANGE, 0, 80))
      .concat(row(L10, 0, 0, 5, [0, '八颗'])).concat(row(L10, 1, 0, 2, [0, '两颗'])).concat(row(L10, 2, 0, 3, [0, '三颗'])).concat(row(L10, 3, 0, 5, [0, '七颗']))
      .concat(fly(L10, 0, 5, 1, 2, 3, [0, '八颗', 0.2], [3, '每人三颗'], { glow: [3, '多出来'] }))
      .concat(fly(L10, 3, 5, 2, 3, 2, [0, '七颗', 0.2], [3, '每人三颗', 0.2], { glow: [3, '多出来'] }))
      .concat([
        dbox(L10, 0, 3, 0, 1, BLUE, [2, '每人都有']),
        dbox(L10, 0, 0, 2, 7, ORANGE, [3, '六加'], { out: [3, '平均分'] }), dbox(L10, 2, 2, 2, 2, ORANGE, [3, '一加'], { out: [3, '平均分'] }), dbox(L10, 3, 3, 2, 6, ORANGE, [3, '五'], { out: [3, '平均分'] }),
        lbl(1480, 250, '小明要拿出几颗？', RED, [1, '拿出'], { size: 52 }),
        { t: 'slot', id: 'a10', x: 1480, y: 370, size: 120, at: [1, '几颗'] },
        { t: 'think', x: 960, y: 790, at: [1, '几颗', 0.6], from: 5, pulse: 'a10' },
        num(1480, 500, '6 + 1 + 5 = 12', ORANGE, [3, '六加'], 56),
        num(1480, 590, '12 = 3 + 3 + 3 + 3', INK, [3, '每人三颗'], 56),
        num(1480, 680, '2 + 3 = 5', BLUE, [4, '二加三'], 56),
        num(660, 770, '8 − 5 = 3', RED, [4, '八减五'], 76),
        fill('a10', [4, '拿出三颗'], '3'),
        stamp(1110, 775, '小明拿出 3 颗', [4, '对了'])
      ])
  })

  /* ---------- 12 第三招：直接平分行不行 ---------- */
  function man(c) { return '<circle cx="26" cy="16" r="12" fill="#f6d8b8" stroke="' + INK + '" stroke-width="3.5"/><path d="M6 60 Q6 32 26 32 Q46 32 46 60 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="3.5"/>' }
  /* 前 32 人画成长条，后面一人一个小人 */
  var L12 = { x0: 1010, g: 60, s: 60, ys: [280, 420, 590], make: function (e, r) { return svg(e.x - 26, e.y - 32, 52, 64, man(r === 0 && !e.move ? '#a8cbea' : '#f3c86a'), e.at) } }
  function bar12(y, at) { return svg(460, y - 36, 510, 72, '<rect x="3" y="3" width="504" height="66" rx="12" fill="#a8cbea" stroke="' + INK + '" stroke-width="4"/><text x="255" y="52" font-family="Num" font-weight="700" font-size="46" text-anchor="middle" fill="' + INK + '">32</text>', at, { anim: 'wipe' }) }
  function base12(a1, a2) {
    return [lbl(340, 280, '一班', BLUE, a1, { size: 54 }), lbl(340, 420, '二班', RED, a2, { size: 54 }), bar12(280, a1), bar12(420, a2)].concat(row(L12, 0, 0, 4, add(a1, 0.3)))
  }
  S.push({
    tag: '第三招 | 新来的怎么分',
    beats: [
      B('一班 36 人，二班 32 人，又来了 8 人。', '一班三十六人，二班三十二人，又来了八人。', { rate: '-6%' }),
      B('要一样多，二班分到几人？', '要一样多，二班分到几人？', { rate: '-6%' }),
      B('平均分，每班 4 人，可以吗？', '平均分，每班四人，可以吗？'),
      B('40 和 36，还是不一样多！', '四十和三十六，还是不一样多！', { pitch: '+5Hz', pause: 0.6 })
    ],
    els: base12([0, '一班'], [0, '二班'])
      .concat(fly(L12, 2, -6, 0, 4, 4, [0, '八人'], [2, '每班四人'])).concat(fly(L12, 2, -2, 1, 0, 4, [0, '八人', 0.2], [2, '每班四人', 0.3]))
      .concat([
        lbl(460, 590, '新来 8 人', ORANGE, [0, '又来了'], { size: 50 }),
        num(1620, 280, '36', BLUE, [0, '三十六'], 64, { out: [3, 0] }), num(1620, 420, '32', RED, [0, '三十二'], 64, { out: [3, 0] }),
        num(1620, 280, '40', BLUE, [3, '四十'], 64), num(1620, 420, '36', RED, [3, '三十六'], 64),
        lbl(960, 730, '二班分到几人？', RED, [1, '二班'], { size: 56, out: [2, 0] }),
        lbl(860, 730, '每班 4 人？', GREY, [2, '每班'], { size: 56 }),
        cross(1100, 730, [3, '还是']), lbl(1370, 730, '还是不一样多', RED, [3, '还是'], { size: 50 })
      ])
  })

  /* ---------- 13 第三招：先补齐 ---------- */
  S.push({
    tag: '第三招 | 新来的先补齐',
    beats: [
      B('第三招：新来的先补齐。', '第三招：新来的先补齐。'),
      B('二班缺 4 人，先补 4 人，都是 36。', '二班还缺四人，先补四人，都是三十六。'),
      B('还有 4 人，再平均分，每班 2 人。', '还有四人，再平均分，每班两人。'),
      B('二班分到 4 + 2 = 6 人！', '二班分到，四加二，六人！', { pitch: '+5Hz' }),
      B('验一验：两班都是 38，对了！', '验一验：两班都是三十八，对了！', { pause: 1 })
    ],
    els: base12(0, 0)
      .concat(fly(L12, 2, -6, 1, 0, 4, 0, [1, '先补四人'], { glow: [3, '四加二'] }))
      .concat(fly(L12, 2, -2, 0, 4, 2, 0, [2, '每班两人'])).concat(fly(L12, 2, 0, 1, 4, 2, 0, [2, '每班两人', 0.3], { glow: [3, '四加二', 0.3] }))
      .concat([
        lbl(460, 590, '新来 8 人', ORANGE, 0, { size: 50 }),
        dbox(L12, 1, 1, 0, 3, RED, [1, '还缺']),
        num(1620, 280, '36', BLUE, 0, 64, { out: [4, '两班'], glow: [1, '都是'] }), num(1620, 420, '32', RED, 0, 64, { out: [1, '都是'] }), num(1620, 420, '36', RED, [1, '都是', 0.2], 64, { out: [4, '两班'] }),
        num(1620, 280, '38', BLUE, [4, '三十八'], 64), num(1620, 420, '38', RED, [4, '三十八'], 64),
        lbl(520, 700, '先补齐：4 人', RED, [1, '先补四人'], { size: 48 }),
        num(960, 700, '8 − 4 = 4', INK, [2, '还有四人'], 58),
        lbl(1400, 700, '平均分：每班 2 人', BLUE, [2, '每班两人'], { size: 48 }),
        num(660, 815, '4 + 2 = 6', RED, [3, '四加二'], 74),
        stamp(1180, 815, '二班分到 6 人', [3, '六人']), check(1480, 810, [4, '对了'])
      ])
  })

  /* ---------- 14 第三招 你来试：12、9，来 7 ---------- */
  function flag(c) { return '<path d="M12 4 V60" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/><path d="M12 6 L46 18 L12 32 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round"/>' }
  var L14 = { x0: 500, g: 66, s: 60, ys: [265, 395, 540], make: function (e, r) { return svg(e.x - 26, e.y - 32, 52, 64, flag(e.move ? '#f3c86a' : r === 0 ? '#e5655a' : '#5b98d6'), e.at) } }
  S.push({
    tag: '第三招 | 你来试',
    beats: [
      B('红队 12 面旗，蓝队 9 面旗，又来了 7 面。', '你来试：红队十二面旗，蓝队九面旗，又来了七面。', { rate: '-6%' }),
      B('要一样多，蓝队分到几面？', '要一样多，蓝队分到几面？', { rate: '-6%', pause: 5 }),
      B('蓝队缺 3 面，先补 3 面；', '蓝队还缺三面，先补三面；'),
      B('还有 4 面，平均分，每队 2 面。', '还有四面，平均分，每队两面。'),
      B('蓝队分到 3 + 2 = 5 面，对了！', '蓝队分到，三加二，五面，对了！', { pitch: '+5Hz', pause: 1 })
    ],
    els: [lbl(370, 265, '红队', RED, [0, '红队'], { size: 52 }), lbl(370, 395, '蓝队', BLUE, [0, '蓝队'], { size: 52 }), lbl(350, 540, '又来 7 面', ORANGE, [0, '又来了'], { size: 46 })]
      .concat(row(L14, 0, 0, 12, [0, '十二'])).concat(row(L14, 1, 0, 9, [0, '九面']))
      .concat(fly(L14, 2, 0, 1, 9, 3, [0, '七面'], [2, '先补'], { glow: [4, '三加二'] }))
      .concat(fly(L14, 2, 3, 0, 12, 2, [0, '七面', 0.1], [3, '每队两面'])).concat(fly(L14, 2, 5, 1, 12, 2, [0, '七面', 0.2], [3, '每队两面', 0.3], { glow: [4, '三加二', 0.3] }))
      .concat([
        dbox(L14, 1, 1, 9, 11, BLUE, [2, '还缺']),
        lbl(1640, 265, '蓝队几面？', BLUE, [1, '蓝队'], { size: 48 }),
        { t: 'slot', id: 'a14', x: 1640, y: 385, size: 120, at: [1, '几面'] },
        { t: 'think', x: 960, y: 790, at: [1, '几面', 0.6], from: 5, pulse: 'a14' },
        lbl(500, 650, '先补齐：3 面', BLUE, [2, '先补'], { size: 48 }),
        num(960, 650, '7 − 3 = 4', INK, [3, '还有四面'], 58),
        lbl(1400, 650, '平均分：每队 2 面', RED, [3, '每队两面'], { size: 48 }),
        num(660, 785, '3 + 2 = 5', BLUE, [4, '三加二'], 74),
        fill('a14', [4, '五面'], '5'),
        stamp(1180, 785, '蓝队分到 5 面', [4, '对了'])
      ])
  })

  /* ---------- 16 挑战：12 给 3 还多 2 ---------- */
  var L16 = { x0: 540, g: 84, s: 76, ys: [290, 430], k: 'candy' }
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('小明 12 颗，给小红 3 颗后，还多 2 颗。', '小明有十二颗，给小红三颗以后，还多两颗。', { rate: '-6%' }),
      B('小红原来几颗？用哪一招？', '小红原来有几颗？用哪一招？', { rate: '-6%', pause: 5 }),
      B('画图求原来！小明给完，还有 9 颗。', '画图求原来！小明给完，还有九颗。'),
      B('小心，还多 2 颗：小红现在是 7 颗。', '小心，还多两颗：九减二，小红现在是七颗。'),
      B('去掉收到的 3 颗：7 − 3 = 4，对了！', '再去掉收到的三颗：七减三，原来有四颗，对了！', { pitch: '+5Hz', pause: 1 })
    ],
    els: who(370, 290, 'kid0', '小明', BLUE, 0).concat(who(370, 430, 'kid1', '小红', RED, [0, '小红']))
      .concat(row(L16, 0, 0, 9, [0, '十二']))
      .concat(row(L16, 1, 0, 4, [3, '小红']))
      .concat(fly(L16, 0, 9, 1, 4, 3, [0, '十二', 0.4], [2, '给完'], { out: [4, '去掉'] }))
      .concat(fly(L16, 1, 4, 0, 9, 3, [4, '去掉'], [4, '去掉'], { anim: 'fade' }))
      .concat([
        cloth(L16, 1, 12, [0, '小红'], { out: [3, '小红'] }),
        dbox(L16, 0, 0, 7, 8, ORANGE, [3, '还多'], { out: [4, 0] }),
        lbl(860, 590, '小红原来有几颗？', RED, [1, '小红'], { size: 56, out: [2, 0] }),
        { t: 'slot', id: 'a16', x: 1330, y: 590, size: 120, at: [1, '几颗'] },
        { t: 'think', x: 960, y: 790, at: [1, '哪一招', 0.6], from: 5, pulse: 'a16' },
        num(620, 565, '12 − 3 = 9', BLUE, [2, '还有九颗'], 64),
        num(620, 665, '9 − 2 = 7', ORANGE, [3, '九减二'], 64), lbl(920, 665, '还多的 2 颗', ORANGE, [3, '九减二'], { size: 44 }),
        num(620, 765, '7 − 3 = 4', RED, [4, '七减三'], 64), lbl(920, 765, '收到的 3 颗', RED, [4, '七减三'], { size: 44 }),
        fill('a16', [4, '有四颗'], '4'),
        stamp(1330, 775, '原来有 4 颗', [4, '对了'])
      ])
  })

  /* ---------- 17 口诀（讲解页原文） ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      B('求原来，先画一样多，', '口诀：求原来，先画一样多，', { rate: '-15%' }),
      B('收到的去掉、给出的加回；', '收到的去掉，给出的加回；', { rate: '-15%' }),
      B('人多先找一样多，多的合起来再平分；', '人多，先找一样多，多的合起来，再平分；', { rate: '-15%' }),
      B('新来的先补齐，剩下的再平分。', '新来的，先补齐，剩下的，再平分。', { rate: '-15%', pause: 0.6 })
    ],
    els: [
      { t: 'paper', x: 960, y: 500, w: 1500, h: 600, at: 0 },
      { t: 'chant', x: 960, y: 320, s: '求原来，先画一样多，', color: BLUE, size: 62, at: [0, '求原来'] },
      { t: 'chant', x: 960, y: 440, s: '收到的去掉、给出的加回；', color: BLUE, size: 62, at: 1 },
      { t: 'chant', x: 960, y: 565, s: '人多先找一样多，多的合起来再平分；', color: RED, size: 62, at: 2 },
      { t: 'chant', x: 960, y: 690, s: '新来的先补齐，剩下的再平分。', color: GREEN, size: 62, at: 3 }
    ]
  })

  /* ---------- 18 结尾 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      B('三招都学会了！', '三招都学会了！', { pitch: '+5Hz' }),
      B('想一想：三人有 5、9、16 张卡片，', '想一想：三个人，有五张、九张、十六张卡片，', { rate: '-6%' }),
      B('要一样多，乐乐给小明几张，给小红几张？', '要一样多，乐乐先给小明几张，再给小红几张？', { rate: '-6%', pause: 1 }),
      B('快去练习纸上试试吧！', '快去练习纸上，试试吧！')
    ],
    els: mapEls(0, true).concat(MX.map(function (x) { return check(x + 210, 680, 0, { sfx: false }) })).concat([
      lbl(620, 760, '小明 5 张', BLUE, [1, '五张'], { size: 50, out: [3, 0] }),
      lbl(960, 760, '小红 9 张', RED, [1, '九张'], { size: 50, out: [3, 0] }),
      lbl(1300, 760, '乐乐 16 张', GREEN, [1, '十六张'], { size: 50, out: [3, 0] }),
      lbl(960, 845, '乐乐先给小明几张，再给小红几张？', INK, [2, '乐乐'], { size: 46, out: [3, 0] }),
      { t: 'tape', x: 960, y: 790, s: '快去练习纸上试试吧！', size: 50, at: [3, '练习纸'] }
    ])
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    e.movs.forEach(function (m, k) {
      if (k === n - 1) m.glow = [0, '学会', 0.3]
      if (k >= n) { m.dim = 0; e.sits[k].dim = 0 }
    })
    for (var k = 0; k < n; k++) e.push(check(MX[k] + 210, 680, k === n - 1 ? [0, '学会', 0.3] : 0, { sfx: k === n - 1 ? undefined : false }))
    var t = [
      ['第一招学会了！可要是三个人，谁是另一边？', '第一招学会了！可要是有三个人，谁是另一边呢？'],
      ['第二招学会了！要是从外面又来了几个呢？', '第二招学会了！可要是从外面，又来了几个呢？'],
      ['第三招也学会了！来个挑战！', '第三招也学会了！来个挑战！']
    ][n - 1]
    return { tag: '巧移物体 | 学到哪了', beats: [B(t[0], t[1], { pitch: '+5Hz', pause: 0.4 })], els: e }
  }
  /* 0 开场 1 先想一想 2 地图 3～6 第一招 | 7～8 第二招 | 9～11 第三招 | 12 挑战 13 口诀 14 结尾 */
  S.splice(12, 0, mapScene(3))
  S.splice(9, 0, mapScene(2))
  S.splice(7, 0, mapScene(1))

  /* 封面 */
  var LC = { x0: 540, g: 94, s: 86, ys: [560, 700], k: 'apple' }
  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 数与计算 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 270, s: '巧移物体', size: 130, at: 0 },
      { t: 'txt', x: 960, y: 420, s: '画图求原来 · 先找一样多的 · 新来的先补齐', size: 54, color: RED, font: 'kl', at: 0 }
    ].concat(row(LC, 0, 0, 10, 0)).concat([dbox(LC, 0, 0, 7, 9, ORANGE, 0), cloth(LC, 1, 10, 0), lbl(960, 845, '移 3 个就同样多，第二行原来有几个？', BLUE, 0, { size: 52 })])
  }

  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
