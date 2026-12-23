/* 移多补少（提高篇）· 讲解视频分镜（2026-12-23 重做，method，三招，招名和口诀照讲解页）
 * 先想一想：8 和 4，给 1 颗还多几颗（2，不是 3）→ 两个秘密：每移 1 个差距缩小 2 个；总数不变。
 * 第一招 移过头：10、6 给 3（反超 2）→ 往哪边走 → 你来试 11、5 给 5（朵朵多 4）。
 * 第二招 先留下（冲突：直接分一半就一样多了）：多 10 还多 2（4）→ 你来试 多 11 还多 1（5）。
 * 第三招 总数不变，倒着想（冲突：原来各几颗、差几颗都没说）：一共 12 给 2（8）→ 你来试 一共 16 给 3（11）。
 * 挑战：14、6 给几颗还多 2（3）。拓展：lesson.think，只问不答。helper 来自 qiaoyi。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'

  /* 读音：总数 → 总树；倒 → 到；减法的差（的差、差距、差不变）→ 插；相差、差几颗、原来差 → 岔 */
  function rd(s) {
    return s.replace(/总数/g, '总树').replace(/倒/g, '到').replace(/的差/g, '的插').replace(/差距/g, '插距').replace(/([^相])差不变/g, '$1插不变')
      .replace(/相差/g, '相岔').replace(/原来差/g, '原来岔')
  }
  function B(sub, say, o) {
    var b = { sub: sub, say: say }
    if (o) Object.keys(o).forEach(function (k) { b[k] = o[k] })
    if (rd(say) !== say) b.tts = rd(say)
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
    e.overlapOk = false
    return e
  }
  function flowArrow(x, y1, y2, at) { return { t: 'varrow', x: x, y1: y1, y2: y2, color: GREY, at: at } }
  function line2(x1, y1, x2, y2, at) { return { t: 'seg', x1: x1, y1: y1, x2: x2, y2: y2, color: GREY, sw: 5, at: at } }
  /* 红色手画的叉，s = 边长 */
  function cross(x, y, at, s, o) {
    s = s || 80
    var html = '<g transform="scale(' + s / 80 + ')"><path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M12 12 L68 68 M68 12 L12 68" fill="none" stroke="' + RED + '" stroke-width="10" stroke-linecap="round"/></g>'
    return svg(x - s / 2, y - s / 2, s, s, html, at, { draw: true, dur: 0.35, out: (o || {}).out, dim: (o || {}).dim })
  }
  function stamp(x, y, s, at, o) { return { t: 'stamp', x: x, y: y, s: N(s), color: (o && o.color) || RED, size: (o && o.size) || 56, rot: -4, at: at, out: o && o.out } }
  function check(x, y, at, o) { return { t: 'check', x: x, y: y, at: at, sfx: o && o.sfx, out: o && o.out } }

  /* L = { x0, g, s, ys: [每排的 y], k: 物品 }；one() 放在第 r 排第 c 位；o.from = [锚点, r, c] 到时从 (r, c) 滑过来 */
  function X(L, c) { return L.x0 + c * L.g }
  function one(L, r, c, at, o) {
    o = o || {}
    var e = { t: 'item', k: o.k || L.k, x: X(L, c), y: L.ys[r], size: L.s, at: at, out: o.out, glow: o.glow, glow2: o.glow2, anim: o.anim, dim: o.dim, overlapOk: true }
    if (o.from) e.move = [o.from[0], (o.from[2] - c) * L.g, L.ys[o.from[1]] - L.ys[r]]
    return e
  }
  function row(L, r, c0, n, at, o) {
    var a = []
    for (var i = 0; i < n; i++) a.push(one(L, r, c0 + i, add(at, i * 0.04), o))
    return a
  }
  /* n 个从 (r0, c0) 起滑到 (r1, c1) 起；at 出现，t 出发 */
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
  function dbox(L, r0, r1, c0, c1, color, at, o) {
    var p = L.s / 2 + 3, x = X(L, c0) - p, w = X(L, c1) + p - x, y = L.ys[r0] - p, h = L.ys[r1] + p - y
    return svg(x, y, w, h, '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="18" fill="none" stroke="' + color + '" stroke-width="5" stroke-dasharray="16 11"/>', at, o)
  }
  /* 盖布：不知道有几个 */
  function cloth(L, r, n, at, o) {
    var p = L.s / 2 + 12, x = X(L, 0) - p, w = X(L, n - 1) + p - x, h = L.s + 24, s = ''
    for (var i = 1; i < 12; i++) s += '<path d="M' + (w * i / 12) + ' 8 q10 ' + h / 2 + ' 0 ' + (h - 16) + '" stroke="#a9c3df" stroke-width="4" fill="none"/>'
    return svg(x, L.ys[r] - h / 2, w, h, '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="16" fill="#c9dcf0" stroke="' + INK + '" stroke-width="4"/>' + s +
      '<circle cx="' + w / 2 + '" cy="' + h / 2 + '" r="' + (h * 0.38) + '" fill="#fffaf0"/><text x="' + w / 2 + '" y="' + (h / 2 + 22) + '" font-family="Num" font-weight="700" font-size="62" text-anchor="middle" fill="' + RED + '">?</text>', at, o)
  }
  /* 长条：里面写字（一样多的部分、原来一共 20 个） */
  function bar(x, y, w, text, at, o) {
    o = o || {}
    return svg(x, y - 38, w, 76, '<rect x="3" y="3" width="' + (w - 6) + '" height="70" rx="12" fill="' + (o.fill || '#a8cbea') + '" stroke="' + INK + '" stroke-width="4"/>' +
      '<text x="' + w / 2 + '" y="52" font-family="KL" font-size="40" text-anchor="middle" fill="' + INK + '">' + text.replace(/\d+/g, '<tspan font-family="Num" font-weight="600">$&</tspan>') + '</text>', at, { anim: 'wipe', glow: o.glow })
  }
  function who(x, y, k, s, color, at, size) {
    return [{ t: 'item', k: k, x: x - 75, y: y, size: size || 92, at: at, overlapOk: true }, lbl(x + 35, y, s, color, at, { size: 46 })]
  }
  function think(id, at) { return { t: 'think', x: 960, y: 790, at: at, from: 5, pulse: id } }
  function slot(id, x, y, at) { return { t: 'slot', id: id, x: x, y: y, size: 120, at: at } }

  /* 知识地图：M = { name, sit: [], mov: [], kw: [[beat, 词]…], kw2 } */
  var MX = [370, 960, 1550], MC = [BLUE, RED, GREEN]
  function mapEls(M, at, lit) {
    var e = [node(960, 230, M.w || 520, M.name, INK, at, { size: 50 })], sits = [], movs = []
    for (var i = 0; i < 3; i++) {
      var a = lit ? at : M.kw[i], b = lit ? at : M.kw2[i]
      e.push(line2(960, 273, MX[i], 377, a))
      var sn = node(MX[i], 420, 500, M.sit[i], MC[i], a, { size: 44 }); sits.push(sn); e.push(sn)
      e.push(flowArrow(MX[i], 466, 556, b))
      var mn = node(MX[i], 605, 520, M.mov[i], MC[i], b, { size: 46 }); movs.push(mn); e.push(mn)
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
    for (var k = 0; k < n; k++) e.push(check(MX[k] + 210, 690, k === n - 1 ? [0, '学会', 0.3] : 0, { sfx: k === n - 1 ? undefined : false }))
    return { tag: M.short + ' | 学到哪了', beats: [B(sub, say, { pitch: '+5Hz', pause: 0.4 })], els: e }
  }
  var S = []
  var M = {
    name: '移多补少（提高篇）', short: '移多补少', w: 560,
    sit: ['给了几个，现在谁多', '给几个，还多几个', '知道一共，求原来'],
    mov: ['① 移过头', '② 先留下', '③ 总数不变，倒着想'],
    kw: [[0, 0.2], [1, '给几个'], [2, '知道']], kw2: [[0, '看看'], [1, '先留下'], [2, '想']]
  }

  /* 0 开场 */
  var L0 = { x0: 610, g: 92, s: 82, ys: [570, 700], k: 'candy' }
  S.push({
    tag: null,
    beats: [
      B('小朋友，你好！', '小朋友，你好！', { pitch: '+5Hz' }),
      B('今天学移多补少，提高篇！', '今天，我们来学移多补少，提高篇！')
    ],
    els: [
      { t: 'txt', x: 960, y: 230, s: '奥数 · 数与计算 · 提高篇', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 370, s: '移多补少（提高篇）', size: 110, at: [0, 0.2] }
    ].concat(row(L0, 0, 0, 7, [0, 0.5])).concat(row(L0, 1, 0, 4, [0, 0.8])).concat(fly(L0, 0, 7, 1, 4, 1, [0, 0.8], [1, '移多']))
  })

  /* 1 先想一想 */
  var L1 = { x0: 560, g: 92, s: 82, ys: [290, 430], k: 'candy' }
  S.push({
    tag: '先想一想',
    beats: [
      B('小明 8 颗糖，小红 4 颗，小明多 4 颗。', '小明有八颗糖，小红有四颗，小明多出四颗。'),
      B('给小红 1 颗，还多几颗？是 3 颗吗？', '小明给小红一颗，还多几颗？是三颗吗？', { rate: '-6%', pause: 0.8 }),
      B('看，7 颗和 5 颗，只多 2 颗！', '看，七颗和五颗，只多两颗！', { pitch: '+8Hz' }),
      B('小明拿走 1 颗，小红又添 1 颗：', '小明拿走一颗，小红又添一颗：'),
      B('每移 1 个，差距缩小 2 个！', '每移一个，差距缩小两个！'),
      B('再看总数：移来移去，都是 12 颗，不变！', '再看总数：移来移去，都是十二颗，不变！', { pause: 0.5 })
    ],
    els: who(390, 290, 'kid0', '小明', BLUE, [0, 0.2]).concat(who(390, 430, 'kid1', '小红', RED, [0, 0.4]))
      .concat(row(L1, 0, 0, 7, [0, '八颗'])).concat(row(L1, 1, 0, 4, [0, '四颗']))
      .concat(fly(L1, 0, 7, 1, 4, 1, [0, '八颗', 0.3], [1, '一颗'], { glow: [3, '又添'] }))
      .concat([
        dbox(L1, 0, 0, 4, 7, ORANGE, [0, '多出'], { out: [1, '一颗'] }),
        dbox(L1, 0, 0, 5, 6, ORANGE, [2, '只多']),
        lbl(860, 610, '还多几颗？', RED, [1, '还多'], { size: 60, out: [3, 0] }),
        lbl(1190, 610, '3 颗？', GREY, [1, '三颗'], { size: 60, out: [3, 0] }), cross(1350, 610, [2, '只多'], 90, { out: [3, 0] }),
        lbl(1480, 290, '拿走 1 颗', BLUE, [3, '拿走']), lbl(1480, 430, '添上 1 颗', RED, [3, '又添']),
        node(960, 610, 860, '每移 1 个，差距缩小 2 个', RED, [4, 0], { size: 58 }),
        num(560, 770, '8 + 4 = 12', BLUE, [5, '移来'], 62), num(960, 770, '7 + 5 = 12', RED, [5, '都是'], 62),
        lbl(1360, 770, '总数不变', GREEN, [5, '不变'], { size: 58 })
      ])
  })

  /* 2 地图 */
  S.push({
    tag: '今天学什么',
    beats: [
      B('给了几个，现在谁多？看看有没有移过头；', '给了几个，现在谁多？看看有没有移过头；'),
      B('给几个，还多几个？先留下；', '给几个，还多几个？先留下；'),
      B('知道一共，求原来：总数不变，倒着想。', '知道一共，求原来：总数不变，倒着想。', { pause: 0.4 })
    ],
    els: mapEls(M, 0, false)
  })

  /* 3 第一招 */
  var L3 = { x0: 560, g: 88, s: 78, ys: [270, 405], k: 'candy' }
  S.push({
    tag: '第一招 | 移过头',
    beats: [
      B('小明 10 颗，小红 6 颗，小明给小红 3 颗。', '小明有十颗，小红有六颗，小明给小红三颗。', { rate: '-6%' }),
      B('现在谁多？多几颗？', '现在谁多？多几颗？', { rate: '-6%', pause: 0.4 }),
      B('先看原来差几颗：10 − 6 = 4。', '先看原来差几颗：十减六，等于四。'),
      B('给 3 颗，差距缩小两个 3，就是 6 颗。', '给三颗，差距缩小两个三，就是六颗。'),
      B('6 比 4 大，移过头了，小红反超！', '六比四大，移过头了，小红反超！', { pitch: '+8Hz' }),
      B('6 − 4 = 2，现在小红多 2 颗！', '六减四，等于二，现在小红多两颗！', { pause: 0.8 }),
      B('验一验：7 颗和 9 颗，对了！', '验一验：七颗和九颗，对了！', { pause: 0.8 })
    ],
    els: who(390, 270, 'kid0', '小明', BLUE, [0, 0.2]).concat(who(390, 405, 'kid1', '小红', RED, [0, 0.4]))
      .concat(row(L3, 0, 0, 7, [0, '十颗'])).concat(row(L3, 1, 0, 6, [0, '六颗']))
      .concat(fly(L3, 0, 7, 1, 6, 3, [0, '十颗', 0.3], [3, '三颗']))
      .concat([
        lbl(1580, 337, '小明给小红 3 颗', ORANGE, [0, '给小红'], { size: 46 }),
        dbox(L3, 0, 0, 6, 9, ORANGE, [2, '原来'], { out: [3, 0] }),
        lbl(960, 560, '现在谁多？多几颗？', RED, [1, 0], { size: 60, out: [2, 0] }),
        num(520, 560, '10 − 6 = 4', BLUE, [2, '十减六'], 62), lbl(860, 560, '原来差 4 颗', BLUE, [2, '等于四'], { size: 46 }),
        num(520, 665, '3 + 3 = 6', ORANGE, [3, '两个三'], 62), lbl(860, 665, '缩小 6 颗', ORANGE, [3, '六颗'], { size: 46 }),
        lbl(1360, 612, '6 比 4 大，移过头了！', RED, [4, 0], { size: 54 }),
        num(520, 780, '6 − 4 = 2', RED, [5, '六减四'], 72),
        dbox(L3, 1, 1, 7, 8, GREEN, [5, '小红多']),
        stamp(1000, 790, '小红多 2 颗', [5, '两颗']),
        num(1480, 270, '10 颗', BLUE, [0, '十颗'], 48, { out: [3, 0] }), num(1480, 405, '6 颗', RED, [0, '六颗'], 48, { out: [3, 0] }), num(1480, 270, '7 颗', BLUE, [6, '七颗'], 48), num(1480, 405, '9 颗', RED, [6, '九颗'], 48), check(1360, 780, [6, '对了'])
      ])
  })

  /* 4 往哪边走 */
  S.push({
    tag: '第一招 | 往哪边走',
    beats: [
      B('算出差距缩小几颗，和原来的差比一比：', '算出差距缩小几颗，和原来的差，比一比：'),
      B('比它小，还是小明多；一样大，就一样多；', '比它小，还是小明多；一样大，就一样多；'),
      B('比它大，小红反超！', '比它大，小红反超！'),
      B('小心：给 3 颗，缩小的是两个 3！', '小心：给三颗，缩小的，是两个三！', { pause: 0.6 })
    ],
    els: [
      node(960, 245, 940, '缩小的，和原来的差（4 颗）比一比', INK, [0, 0.2], { size: 50 }),
      line2(960, 290, MX[0], 385, [1, '比它小']), line2(960, 290, MX[1], 385, [1, '一样大']), line2(960, 290, MX[2], 385, [2, '比它大']),
      node(MX[0], 430, 420, '比它小', BLUE, [1, '比它小'], { size: 50 }), node(MX[1], 430, 420, '一样大', GREEN, [1, '一样大'], { size: 50 }), node(MX[2], 430, 420, '比它大', RED, [2, '比它大'], { size: 50 }),
      flowArrow(MX[0], 476, 550, [1, '还是']), flowArrow(MX[1], 476, 550, [1, '就一样']), flowArrow(MX[2], 476, 550, [2, '小红']),
      node(MX[0], 598, 420, '还是小明多', BLUE, [1, '还是'], { size: 50 }), node(MX[1], 598, 420, '两人一样多', GREEN, [1, '就一样'], { size: 50 }), node(MX[2], 598, 420, '小红反超', RED, [2, '小红'], { size: 50 }),
      lbl(MX[0], 690, '给 1 颗，缩小 2 颗', GREY, [1, '还是'], { size: 42 }), lbl(MX[1], 690, '给 2 颗，缩小 4 颗', GREY, [1, '就一样'], { size: 42 }), lbl(MX[2], 690, '给 3 颗，缩小 6 颗', GREY, [2, '小红'], { size: 42 }),
      num(660, 820, '4 − 3 = 1', GREY, [3, '三颗'], 64), cross(870, 820, [3, '缩小']), num(1210, 820, '3 + 3 = 6', RED, [3, '两个三'], 64), check(1420, 815, [3, '两个三', 0.4])
    ]
  })

  /* 5 你来试 11、5 给 5 */
  var L5 = { x0: 540, g: 84, s: 76, ys: [265, 390], k: 'ballB' }
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('你来试：乐乐 11 颗弹珠，朵朵 5 颗。', '你来试：乐乐有十一颗弹珠，朵朵有五颗。', { rate: '-6%' }),
      B('乐乐给朵朵 5 颗，现在谁多？多几颗？', '乐乐给朵朵五颗，现在谁多？多几颗？', { rate: '-6%', pause: 5 }),
      B('原来差 6 颗；给 5 颗，差距缩小 10 颗。', '原来差六颗；给五颗，差距缩小十颗。'),
      B('10 比 6 大，反超！', '十比六大，反超！', { pitch: '+5Hz' }),
      B('10 − 6 = 4，朵朵多 4 颗，对了！', '十减六，朵朵多四颗，对了！', { pitch: '+5Hz', pause: 1 })
    ],
    els: who(370, 265, 'kid2', '乐乐', BLUE, [0, 0.2]).concat(who(370, 390, 'kid3', '朵朵', RED, [0, 0.4]))
      .concat(row(L5, 0, 0, 6, [0, '十一'])).concat(row(L5, 1, 0, 5, [0, '五颗']))
      .concat(fly(L5, 0, 6, 1, 5, 5, [0, '十一', 0.25], [2, '五颗']))
      .concat([
        num(1560, 265, '11 颗', BLUE, [0, '十一'], 48, { out: [2, '五颗'] }), num(1560, 390, '5 颗', RED, [0, '五颗'], 48, { out: [2, '五颗'] }),
        lbl(960, 510, '乐乐给朵朵 5 颗', ORANGE, [1, 0], { size: 52 }),
        lbl(780, 630, '现在谁多？多几颗？', RED, [1, '现在'], { size: 56, out: [2, 0] }),
        slot('a5', 1330, 610, [1, '多几颗']), think('a5', [1, '多几颗', 0.7]),
        num(520, 610, '11 − 5 = 6', BLUE, [2, '六颗'], 60), lbl(830, 610, '原来差', BLUE, [2, '六颗'], { size: 44 }),
        num(520, 705, '5 + 5 = 10', ORANGE, [2, '十颗'], 60), lbl(830, 705, '缩小', ORANGE, [2, '十颗'], { size: 44 }),
        num(520, 805, '10 − 6 = 4', RED, [4, '十减六'], 68),
        dbox(L5, 1, 1, 6, 9, GREEN, [4, '朵朵多']),
        fill('a5', [4, '四颗'], '4'), stamp(1330, 770, '朵朵多 4 颗', [4, '对了'])
      ])
  })

  S.push(mapScene(M, 1, '第一招学会了！要是给完，还想多几颗呢？', '第一招学会了！要是给完以后，还想多几颗呢？'))

  /* 7 第二招 冲突：直接分一半 */
  var L7 = { x0: 790, g: 80, s: 72, ys: [290, 425], k: 'candy' }
  function base7(a, k1, n1, k2, n2) {
    return who(340, 290, k1, n1, BLUE, a).concat(who(340, 425, k2, n2, RED, add(a, 0.2)))
      .concat([bar(470, 290, 260, '一样多', add(a, 0.1)), bar(470, 425, 260, '一样多', add(a, 0.3))])
  }
  S.push({
    tag: '第二招 | 分一半行吗？',
    beats: [
      B('小明比小红多 10 颗糖，', '小明比小红，多十颗糖，', { rate: '-6%' }),
      B('给小红几颗以后，还多 2 颗？', '给小红几颗以后，还多两颗？', { rate: '-6%' }),
      B('分一半，给 5 颗？', '分一半，给五颗？'),
      B('这下一样多了，没有多 2 颗，不行！', '这下一样多了，没有多两颗，不行！', { pitch: '+5Hz', pause: 0.6 })
    ],
    els: base7([0, 0.2], 'kid0', '小明', 'kid1', '小红')
      .concat(row(L7, 0, 0, 5, [0, '十颗'])).concat(fly(L7, 0, 5, 1, 0, 5, [0, '十颗', 0.2], [2, '五颗']))
      .concat([
        dbox(L7, 0, 0, 0, 9, ORANGE, [0, '十颗', 0.4], { out: [2, '五颗'] }), lbl(1660, 290, '多 10 颗', ORANGE, [0, '十颗', 0.4], { size: 46, out: [2, '五颗'] }),
        lbl(960, 590, '给几颗以后，还多 2 颗？', RED, [1, 0], { size: 60 }),
        lbl(830, 740, '10 的一半，给 5 颗？', GREY, [2, 0], { size: 54 }), cross(1200, 740, [3, '不行'], 90),
        dbox(L7, 0, 1, 0, 4, GREEN, [3, '一样多'])
      ])
  })

  /* 8 第二招 */
  S.push({
    tag: '第二招 | 先留下',
    beats: [
      B('第二招：先留下！', '第二招：先留下！', { pitch: '+5Hz' }),
      B('还想多 2 颗，就先把这 2 颗留下。', '还想多两颗，就先把这两颗，留下。'),
      B('10 − 2 = 8，剩下 8 颗。', '十减二，等于八，剩下八颗。'),
      B('8 颗再平分，4 和 4，给出 4 颗！', '八颗再平分，四和四，给出四颗！', { pause: 0.8 }),
      B('验一验：留下的 2 颗，正好是多的，对了！', '验一验：留下的两颗，正好是多出来的，对了！', { pause: 0.8 })
    ],
    els: base7(0, 'kid0', '小明', 'kid1', '小红')
      .concat(row(L7, 0, 0, 4, 0)).concat(row(L7, 0, 4, 2, 0)).concat(fly(L7, 0, 6, 1, 0, 4, 0, [3, '给出']))
      .concat([
        lbl(1660, 290, '多 10 颗', ORANGE, 0, { size: 46, out: [3, '给出'] }), lbl(X(L7, 4.5), 214, '留下 2 颗', GREEN, [1, '留下'], { size: 42 }), dbox(L7, 0, 0, 4, 5, GREEN, [1, '这两颗']),
        dbox(L7, 0, 0, 0, 3, BLUE, [3, '四和']), dbox(L7, 0, 0, 6, 9, ORANGE, [3, '四和', 0.4], { out: [3, '给出'] }),
        lbl(960, 590, '给几颗以后，还多 2 颗？', RED, 0, { size: 60, out: [2, 0] }),
        num(640, 590, '10 − 2 = 8', GREEN, [2, '十减二'], 66), lbl(1060, 590, '先留下 2 颗', GREEN, [2, '剩下'], { size: 48 }),
        num(640, 695, '8 = 4 + 4', BLUE, [3, '四和'], 66), lbl(1060, 695, '剩下的平分', BLUE, [3, '四和'], { size: 48 }),
        stamp(900, 815, '给出 4 颗', [3, '四颗']), lbl(1370, 815, '还多 2 颗', GREEN, [4, '正好'], { size: 54 }), check(1550, 810, [4, '对了'])
      ])
  })

  /* 9 第二招 你来试 */
  var L9 = { x0: 790, g: 76, s: 68, ys: [290, 425], k: 'apple' }
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('你来试：姐姐比弟弟多 11 个苹果，', '你来试：姐姐比弟弟，多十一个苹果，', { rate: '-6%' }),
      B('给弟弟几个以后，还多 1 个？', '给弟弟几个以后，还多一个？', { rate: '-6%', pause: 5 }),
      B('先留下 1 个：11 − 1 = 10；', '先留下一个：十一减一，等于十；'),
      B('10 个平分，5 和 5，给 5 个，对了！', '十个平分，五和五，给五个，对了！', { pitch: '+5Hz', pause: 1 })
    ],
    els: base7([0, 0.2], 'kid3', '姐姐', 'kid4', '弟弟')
      .concat(row(L9, 0, 0, 5, [0, '十一'])).concat([one(L9, 0, 5, [0, '十一', 0.2])]).concat(fly(L9, 0, 6, 1, 0, 5, [0, '十一', 0.25], [3, '给五个']))
      .concat([
        lbl(1710, 290, '多 11 个', ORANGE, [0, '十一', 0.3], { size: 46, out: [3, '给五个'] }),
        lbl(760, 600, '给几个以后，还多 1 个？', RED, [1, 0], { size: 56, out: [2, 0] }),
        slot('a9', 1330, 590, [1, '几个']), think('a9', [1, '一个', 0.6]),
        lbl(X(L9, 5), 214, '留下 1 个', GREEN, [2, '留下'], { size: 42 }), dbox(L9, 0, 0, 5, 5, GREEN, [2, '留下']),
        dbox(L9, 0, 0, 0, 4, BLUE, [3, '五和']), dbox(L9, 0, 0, 6, 10, ORANGE, [3, '五和', 0.3], { out: [3, '给五个'] }),
        num(600, 600, '11 − 1 = 10', GREEN, [2, '十一减'], 66), num(600, 720, '10 = 5 + 5', BLUE, [3, '五和'], 66),
        fill('a9', [3, '给五个', 0.3], '5'), stamp(1330, 760, '给出 5 个', [3, '对了'])
      ])
  })

  S.push(mapScene(M, 2, '第二招学会了！要是只知道一共有几颗呢？', '第二招学会了！要是只知道，一共有几颗呢？'))

  /* 11 第三招 冲突 */
  var L11 = { x0: 560, g: 88, s: 78, ys: [290, 425], k: 'candy' }
  function total(s, at) {
    return [svg(1350, 245, 40, 225, '<path d="M4 4 Q22 4 22 24 V94 Q22 112 36 112 Q22 112 22 130 V200 Q22 220 4 220" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>', at), lbl(1530, 357, s, INK, at, { size: 52 })]
  }
  S.push({
    tag: '第三招 | 差也不知道',
    beats: [
      B('小明和小红一共有 12 颗糖，', '小明和小红，一共有十二颗糖，', { rate: '-6%' }),
      B('小明给小红 2 颗，两人就一样多。', '小明给小红两颗，两人就一样多。', { rate: '-6%' }),
      B('小明原来有几颗？', '小明原来有几颗？', { rate: '-6%' }),
      B('原来各有几颗，相差几颗，都没告诉我们！', '原来各有几颗，相差几颗，都没告诉我们！', { pitch: '+5Hz', pause: 0.6 })
    ],
    els: who(390, 290, 'kid0', '小明', BLUE, [0, 0.2]).concat(who(390, 425, 'kid1', '小红', RED, [0, 0.4]))
      .concat([cloth(L11, 0, 9, [0, 0.3]), cloth(L11, 1, 9, [0, 0.5])]).concat(total('一共 12 颗', [0, '一共']))
      .concat([
        lbl(960, 590, '小明给小红 2 颗，两人一样多', ORANGE, [1, 0], { size: 54 }),
        lbl(960, 700, '小明原来有几颗？', RED, [2, 0], { size: 60 }),
        lbl(700, 820, '各有几颗？', GREY, [3, '各有'], { size: 50 }), lbl(1180, 820, '相差几颗？', GREY, [3, '几颗#2'], { size: 50 })
      ])
  })

  /* 12 第三招 */
  S.push({
    tag: '第三招 | 总数不变，倒着想',
    beats: [
      B('第三招：总数不变，倒着想！', '第三招：总数不变，倒着想！', { pitch: '+5Hz' }),
      B('给来给去，一共还是 12 颗。', '给来给去，一共，还是十二颗。'),
      B('给完一样多，平分：每人 6 颗。', '给完一样多，平分：每人六颗。'),
      B('倒回去：小明给出的 2 颗，要加回来！', '倒回去：小明给出的两颗，要加回来！'),
      B('6 + 2 = 8，小明原来有 8 颗！', '六加二，等于八，小明原来有八颗！', { pitch: '+5Hz', pause: 0.8 }),
      B('小红收到的要减掉：6 − 2 = 4。', '小红收到的，要减掉：六减二，等于四。'),
      B('验一验：8 + 4，正好 12 颗，对了！', '验一验：八加四，正好十二颗，对了！', { pause: 0.8 })
    ],
    els: who(390, 290, 'kid0', '小明', BLUE, 0).concat(who(390, 425, 'kid1', '小红', RED, 0))
      .concat(row(L11, 0, 0, 6, [2, '每人'])).concat(row(L11, 1, 0, 4, [2, '每人'])).concat(row(L11, 1, 4, 2, [2, '每人', 0.16], { glow: [3, '给出'], out: [3, '加回来'] }))
      .concat(fly(L11, 1, 4, 0, 6, 2, [3, '加回来'], [3, '加回来'], { anim: 'fade' }))
      .concat([cloth(L11, 0, 9, 0, { out: [2, '每人'] }), cloth(L11, 1, 9, 0, { out: [2, '每人'] })]).concat(total('一共 12 颗', 0))
      .concat([
        lbl(960, 590, '小明给小红 2 颗，两人一样多', ORANGE, 0, { size: 54, out: [2, 0] }),
        num(560, 580, '12 = 6 + 6', INK, [2, '平分'], 62), lbl(930, 580, '一样多时，每人 6 颗', GREY, [2, '每人'], { size: 44 }),
        dbox(L11, 0, 0, 6, 7, ORANGE, [3, '加回来', 0.7]),
        num(560, 690, '6 + 2 = 8', BLUE, [4, '六加二'], 68), lbl(930, 690, '给出的，加回来', BLUE, [4, '六加二'], { size: 44 }),
        stamp(1430, 640, '小明原来 8 颗', [4, '有八颗'], { size: 50 }),
        num(560, 800, '6 − 2 = 4', RED, [5, '六减二'], 68), lbl(930, 800, '收到的，减掉', RED, [5, '六减二'], { size: 44 }),
        num(1400, 800, '8 + 4 = 12', GREEN, [6, '八加四'], 62), check(1625, 795, [6, '对了'])
      ])
  })

  /* 13 第三招 你来试 */
  var L13 = { x0: 540, g: 76, s: 68, ys: [280, 405], k: 'orange' }
  S.push({
    tag: '第三招 | 你来试',
    beats: [
      B('你来试：姐姐和弟弟一共有 16 个橘子，', '你来试：姐姐和弟弟，一共有十六个橘子，', { rate: '-6%' }),
      B('姐姐给弟弟 3 个，两人就一样多。', '姐姐给弟弟三个，两人就一样多。', { rate: '-6%' }),
      B('姐姐原来有几个？', '姐姐原来有几个？', { rate: '-6%', pause: 5 }),
      B('总数不变，16 平分，每人 8 个。', '总数不变，十六平分，每人八个。'),
      B('加回给出的 3 个：8 + 3 = 11，对了！', '加回给出的三个：八加三，原来有十一个，对了！', { pitch: '+5Hz', pause: 1 })
    ],
    els: who(370, 280, 'kid3', '姐姐', RED, [0, 0.2]).concat(who(370, 405, 'kid4', '弟弟', BLUE, [0, 0.4]))
      .concat(row(L13, 0, 0, 8, [3, '每人'])).concat(row(L13, 1, 0, 5, [3, '每人'])).concat(row(L13, 1, 5, 3, [3, '每人', 0.2], { out: [4, '三个'] }))
      .concat(fly(L13, 1, 5, 0, 8, 3, [4, '三个'], [4, '三个'], { anim: 'fade' }))
      .concat([cloth(L13, 0, 11, [0, 0.3], { out: [3, '每人'] }), cloth(L13, 1, 11, [0, 0.5], { out: [3, '每人'] })]).concat(total('一共 16 个', [0, '一共']).map(function (e) { e.x += 20; e.y -= 14; return e }))
      .concat([
        lbl(960, 515, '姐姐给弟弟 3 个，两人一样多', ORANGE, [1, 0], { size: 50 }),
        lbl(800, 625, '姐姐原来有几个？', RED, [2, 0], { size: 56, out: [3, 0] }),
        slot('a13', 1330, 625, [2, '几个']), think('a13', [2, '几个', 0.5]),
        num(620, 625, '16 = 8 + 8', INK, [3, '平分'], 64), num(620, 740, '8 + 3 = 11', RED, [4, '八加三'], 70),
        dbox(L13, 0, 0, 8, 10, ORANGE, [4, '三个', 0.8]),
        fill('a13', [4, '有十一'], '11'), stamp(1330, 785, '原来有 11 个', [4, '对了'])
      ])
  })

  S.push(mapScene(M, 3, '三招都学会了！来个挑战！', '三招都学会了！来个挑战！'))

  /* 15 挑战 */
  var L15 = { x0: 520, g: 74, s: 66, ys: [280, 405], k: 'candy' }
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('哥哥有 14 颗糖，弟弟有 6 颗。', '哥哥有十四颗糖，弟弟有六颗。', { rate: '-6%' }),
      B('哥哥给几颗以后，还多 2 颗？用哪一招？', '哥哥给弟弟几颗以后，还多两颗？用哪一招？', { rate: '-6%', pause: 5 }),
      B('先留下！原来差 14 − 6 = 8 颗，', '先留下！原来差几颗？十四减六，八颗。'),
      B('留下 2 颗，8 − 2 = 6；', '留下两颗，八减二，六颗；'),
      B('6 颗平分，3 和 3，给 3 颗！', '六颗平分，三和三，给三颗！', { pitch: '+5Hz', pause: 0.8 }),
      B('验一验：11 颗和 9 颗，还多 2 颗，对了！', '验一验：十一颗和九颗，还多两颗，对了！', { pause: 1 })
    ],
    els: who(370, 280, 'kid0', '哥哥', BLUE, [0, 0.2]).concat(who(370, 405, 'kid4', '弟弟', RED, [0, 0.4]))
      .concat(row(L15, 0, 0, 11, [0, '十四'])).concat(row(L15, 1, 0, 6, [0, '六颗']))
      .concat(fly(L15, 0, 11, 1, 6, 3, [0, '十四', 0.4], [4, '给三颗']))
      .concat([
        lbl(780, 590, '给几颗以后，还多 2 颗？', RED, [1, 0], { size: 56, out: [2, 0] }),
        slot('a15', 1370, 580, [1, '几颗']), think('a15', [1, '哪一招', 0.6]),
        dbox(L15, 0, 0, 6, 13, ORANGE, [2, '几颗'], { out: [3, 0] }), dbox(L15, 0, 0, 9, 10, GREEN, [3, '两颗']),
        dbox(L15, 0, 0, 6, 8, BLUE, [4, '三和']), dbox(L15, 0, 0, 11, 13, ORANGE, [4, '三和', 0.3], { out: [4, '给三颗'] }),
        num(560, 550, '14 − 6 = 8', ORANGE, [2, '十四减'], 62), lbl(920, 550, '原来差 8 颗', ORANGE, [2, '八颗'], { size: 44 }),
        num(560, 660, '8 − 2 = 6', GREEN, [3, '八减二'], 62), lbl(920, 660, '先留下 2 颗', GREEN, [3, '八减二'], { size: 44 }),
        num(560, 770, '6 = 3 + 3', BLUE, [4, '三和'], 62), lbl(920, 770, '剩下的平分', BLUE, [4, '三和'], { size: 44 }),
        fill('a15', [4, '给三颗', 0.3], '3'), stamp(1370, 750, '给出 3 颗', [5, '对了']),
        num(1610, 280, '14 颗', BLUE, [0, '十四'], 48, { out: [4, '给三颗'] }), num(1610, 405, '6 颗', RED, [0, '六颗'], 48, { out: [4, '给三颗'] }), num(1610, 280, '11 颗', BLUE, [5, '十一'], 48), num(1610, 405, '9 颗', RED, [5, '九颗'], 48)
      ])
  })

  /* 16 口诀 */
  S.push({
    tag: '记住口诀',
    beats: [
      B('每移一个缩小二，', '口诀：每移一个，缩小二，', { rate: '-15%' }),
      B('总数永远不会变；', '总数，永远不会变；', { rate: '-15%' }),
      B('移超一半就反超，', '移超一半，就反超，', { rate: '-15%' }),
      B('先算再移不慌乱。', '先算再移，不慌乱。', { rate: '-15%', pause: 0.6 })
    ],
    els: [
      { t: 'paper', x: 960, y: 500, w: 1240, h: 600, at: 0 },
      { t: 'chant', x: 960, y: 315, s: '每移一个缩小二，', color: BLUE, at: [0, '每移'] },
      { t: 'chant', x: 960, y: 440, s: '总数永远不会变；', color: GREEN, at: 1 },
      { t: 'chant', x: 960, y: 565, s: '移超一半就反超，', color: RED, at: 2 },
      { t: 'chant', x: 960, y: 690, s: '先算再移不慌乱。', color: ORANGE, at: 3 }
    ]
  })

  /* 17 结尾 */
  S.push({
    tag: '今天学会了',
    beats: [
      B('想一想：小明有 12 颗糖，小红有 4 颗，', '想一想：小明有十二颗糖，小红有四颗，', { rate: '-6%' }),
      B('小明给几颗以后，小红反而多 2 颗？', '小明给小红几颗以后，小红反而多两颗？', { rate: '-6%', pause: 1 }),
      B('快去练习纸上试试吧！', '快去练习纸上，试试吧！')
    ],
    els: mapEls(M, 0, true).concat(MX.map(function (x) { return check(x + 210, 690, 0, { sfx: false }) })).concat([
      lbl(700, 765, '小明 12 颗', BLUE, [0, '十二'], { size: 50, out: [2, 0] }), lbl(1220, 765, '小红 4 颗', RED, [0, '四颗'], { size: 50, out: [2, 0] }),
      lbl(960, 850, '给几颗以后，小红反而多 2 颗？', INK, [1, 0], { size: 48, out: [2, 0] }),
      { t: 'tape', x: 960, y: 800, s: '快去练习纸上试试吧！', size: 50, at: [2, 0.1] }
    ])
  })

  /* 封面 */
  var LC = { x0: 590, g: 92, s: 84, ys: [560, 695], k: 'candy' }
  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 数与计算 · 提高篇', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 270, s: '移多补少（提高篇）', size: 120, at: 0 },
      { t: 'txt', x: 960, y: 420, s: '移过头 · 先留下 · 总数不变，倒着想', size: 54, color: RED, font: 'kl', at: 0 }
    ].concat(who(420, 560, 'kid0', '小明', BLUE, 0)).concat(who(420, 695, 'kid1', '小红', RED, 0)).concat(row(LC, 0, 0, 10, 0)).concat(row(LC, 1, 0, 6, 0))
      .concat([dbox(LC, 0, 0, 7, 9, ORANGE, 0), lbl(960, 840, '小明给出 3 颗，现在谁多？', BLUE, 0, { size: 56 })])
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
