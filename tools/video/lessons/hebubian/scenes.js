/* 和不变与差不变 · 讲解视频分镜（2026-12-23 重做，method，三招，招名和口诀照讲解页）
 * 先想一想：一共 10 个，哥哥给妹妹 3 个，是 10 − 3 = 7 吗？先问什么变了、什么没变（第一招揭晓）。
 * 第一招 总数不变：6、4 给 3 → 3、7，还是 10 → 你来试 一共 14 给 5（14）。
 * 第二招 相差不变（冲突：各买 3 个，总数变了）：7、3 → 10、6，还多 4；一起吃掉也行；只有一个人多就变 → 你来试 多 5 各吃 2（5）。
 * 第三招 总数变了，算变化（冲突：外面来的）：20，得 5 得 3（28）；得 5 吃 3（22）→ 往哪边走 → 你来试 18，得 4 吃 6（16）。
 * 挑战：一共 16、多 4，各买 2 → 一共 20、多 4（第三招 + 第二招）。拓展：lesson.think，只问不答。helper 来自 qiaoyi。 */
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
    name: '和不变与差不变', short: '和不变与差不变', w: 460,
    sit: ['你给我，我给你', '一起多、一起少', '又得到、又用掉'],
    mov: ['① 总数不变', '② 相差不变', '③ 总数变了，算变化'],
    kw: [[0, 0.2], [1, '一起多'], [2, '又得到']], kw2: [[0, '不变'], [1, '不变'], [2, '变了']]
  }
  var HE = '哥哥', ME = '妹妹'

  /* 0 开场 */
  var L0 = { x0: 640, g: 92, s: 82, ys: [570, 700], k: 'apple' }
  S.push({
    tag: null,
    beats: [
      B('小朋友，你好！', '小朋友，你好！', { pitch: '+5Hz' }),
      B('今天学和不变与差不变！', '今天，我们来学，和不变与差不变！')
    ],
    els: [
      { t: 'txt', x: 960, y: 230, s: '奥数 · 数与计算', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 370, s: '和不变与差不变', size: 120, at: [0, 0.2] }
    ].concat(row(L0, 0, 0, 5, [0, 0.5])).concat(row(L0, 1, 0, 4, [0, 0.8])).concat(fly(L0, 0, 5, 1, 4, 3, [0, 0.8], [1, '和不变']))
  })

  /* 1 先想一想 */
  var L1 = { x0: 560, g: 86, s: 78, ys: [290, 430], k: 'apple' }
  function total(s, y1, y2, x, at, o) {
    var h = y2 - y1 + 90, m = h / 2
    return [svg(x, y1 - 45, 40, h, '<path d="M4 4 Q22 4 22 24 V' + (m - 18) + ' Q22 ' + m + ' 36 ' + m + ' Q22 ' + m + ' 22 ' + (m + 18) + ' V' + (h - 24) + ' Q22 ' + (h - 4) + ' 4 ' + (h - 4) + '" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>', at, o),
      lbl(x + 180, (y1 + y2) / 2, s, INK, at, { size: 50, out: (o || {}).out })]
  }
  S.push({
    tag: '先想一想',
    beats: [
      B('哥哥和妹妹一共有 10 个苹果。', '哥哥和妹妹，一共有十个苹果。'),
      B('哥哥给了妹妹 3 个，现在一共有几个？', '哥哥给了妹妹三个，现在，一共有几个？', { rate: '-6%' }),
      B('10 − 3 = 7，是 7 个吗？', '十减三，是七个吗？', { rate: '-6%', pause: 0.8 }),
      B('先问自己：什么变了，什么没变？', '先问自己：什么变了，什么没变？', { pause: 0.5 })
    ],
    els: who(390, 290, 'kid0', HE, BLUE, [0, 0.2]).concat(who(390, 430, 'kid1', ME, RED, [0, 0.4]))
      .concat([cloth(L1, 0, 8, [0, 0.4]), cloth(L1, 1, 8, [0, 0.6])]).concat(total('一共 10 个', 290, 430, 1270, [0, '一共']))
      .concat([
        lbl(960, 585, '哥哥给妹妹 3 个', ORANGE, [1, 0], { size: 54 }),
        num(900, 690, '10 − 3 = 7', GREY, [2, 0], 76), num(1180, 690, '?', RED, [2, '七个'], 90),
        lbl(660, 825, '什么变了？', RED, [3, '什么变'], { size: 58 }), lbl(1260, 825, '什么没变？', GREEN, [3, '什么没'], { size: 58 })
      ])
  })

  /* 2 地图 */
  S.push({
    tag: '今天学什么',
    beats: [
      B('你给我，我给你：总数不变；', '你给我，我给你：总数，不变；'),
      B('两人一起多、一起少：相差不变；', '两人一起多，一起少：相差，不变；'),
      B('又得到、又用掉：总数变了，算变化。', '又得到，又用掉：总数，变了，算变化。', { pause: 0.4 })
    ],
    els: mapEls(M, 0, false)
  })

  /* 3 第一招 */
  S.push({
    tag: '第一招 | 总数不变',
    beats: [
      B('假如哥哥有 6 个，妹妹有 4 个。', '第一招：总数不变。假如哥哥有六个，妹妹有四个。'),
      B('哥哥给妹妹 3 个。', '哥哥给妹妹三个。'),
      B('苹果只是换了地方，一个没多，一个没少！', '苹果只是换了地方，一个没多，一个没少！'),
      B('3 + 7 = 10，总数还是 10 个！', '三加七，等于十，总数还是十个！', { pitch: '+5Hz', pause: 0.8 }),
      B('小心：看到「给了」，别急着减！', '小心：看到给了，别急着减！', { pause: 0.5 })
    ],
    els: who(390, 290, 'kid0', HE, BLUE, 0).concat(who(390, 430, 'kid1', ME, RED, 0))
      .concat(row(L1, 0, 0, 3, [0, '六个'])).concat(row(L1, 1, 0, 4, [0, '四个'])).concat(fly(L1, 0, 3, 1, 4, 3, [0, '六个', 0.15], [1, '三个'], { glow: [2, '换了'] }))
      .concat(total('一共 10 个', 290, 430, 1270, 0))
      .concat([
        num(560, 590, '6 + 4 = 10', BLUE, [0, '四个'], 66), lbl(940, 590, '原来', GREY, [0, '四个'], { size: 48 }),
        num(560, 700, '3 + 7 = 10', RED, [3, '三加七'], 66), lbl(940, 700, '给完', GREY, [3, '三加七'], { size: 48 }),
        stamp(1330, 645, '总数不变', [3, '还是'], { size: 64 }),
        num(700, 825, '10 − 3 = 7', GREY, [4, '看到'], 62), cross(960, 825, [4, '别急'], 84), lbl(1280, 825, '「给了」不是「没了」', RED, [4, '别急'], { size: 50 })
      ])
  })

  /* 4 第一招 你来试 */
  var L4 = { x0: 540, g: 78, s: 70, ys: [280, 405], k: 'ballB' }
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('你来试：朵朵和乐乐一共有 14 颗弹珠，', '你来试：朵朵和乐乐，一共有十四颗弹珠，', { rate: '-6%' }),
      B('朵朵给乐乐 5 颗，现在一共有几颗？', '朵朵给乐乐五颗，现在，一共有几颗？', { rate: '-6%', pause: 5 }),
      B('只是换了地方，总数不变，还是 14 颗！', '只是换了地方，总数不变，还是十四颗！', { pitch: '+5Hz' }),
      B('假如是 8 和 6，给完 3 加 11，正好 14！', '假如是八颗和六颗，给完，三加十一，正好十四！', { pause: 1 })
    ],
    els: who(370, 280, 'kid3', '朵朵', RED, [0, 0.2]).concat(who(370, 405, 'kid2', '乐乐', BLUE, [0, 0.4]))
      .concat(row(L4, 0, 0, 3, [3, '八颗'])).concat(row(L4, 1, 0, 6, [3, '六颗'])).concat(fly(L4, 0, 3, 1, 6, 5, [3, '八颗', 0.15], [3, '给完']))
      .concat([cloth(L4, 0, 11, [0, 0.4], { out: [3, '假如'] }), cloth(L4, 1, 11, [0, 0.6], { out: [3, '假如'] })]).concat(total('一共 14 颗', 280, 405, 1390, [0, '一共']))
      .concat([
        lbl(960, 520, '朵朵给乐乐 5 颗', ORANGE, [1, 0], { size: 52 }),
        lbl(800, 630, '现在一共有几颗？', RED, [1, '现在'], { size: 56, out: [2, 0] }),
        slot('a4', 1330, 620, [1, '几颗']), think('a4', [1, '几颗', 0.5]),
        lbl(620, 630, '只是换了地方', GREEN, [2, 0], { size: 56 }), fill('a4', [2, '十四颗'], '14'), stamp(1330, 780, '总数不变', [2, '十四颗', 0.5]),
        num(620, 760, '3 + 11 = 14', BLUE, [3, '三加'], 68)
      ])
  })

  S.push(mapScene(M, 1, '第一招学会了！要是两人都买了新的呢？', '第一招学会了！要是两个人，都买了新的呢？'))

  /* 6 第二招 冲突 */
  var L6 = { x0: 790, g: 80, s: 72, ys: [290, 425], k: 'apple' }
  S.push({
    tag: '第二招 | 总数变了',
    beats: [
      B('哥哥比妹妹多 4 个苹果，', '哥哥比妹妹，多四个苹果，', { rate: '-6%' }),
      B('两人又各买了 3 个，哥哥还多几个？', '两人又各买了三个，现在，哥哥还多几个？', { rate: '-6%' }),
      B('买来了新的，总数变了！', '买来了新的，总数变了！', { pitch: '+5Hz' }),
      B('第一招用不上了，怎么办？', '第一招，用不上了，怎么办？', { pause: 0.5 })
    ],
    els: who(340, 290, 'kid0', HE, BLUE, [0, 0.2]).concat(who(340, 425, 'kid1', ME, RED, [0, 0.4]))
      .concat([bar(470, 290, 260, '一样多', [0, 0.3]), bar(470, 425, 260, '一样多', [0, 0.5])])
      .concat(row(L6, 0, 0, 4, [0, '四个'])).concat([dbox(L6, 0, 0, 0, 3, ORANGE, [0, '四个', 0.3]), lbl(1240, 290, '多 4 个', ORANGE, [0, '四个', 0.3], { size: 48 })])
      .concat([
        lbl(960, 570, '两人又各买了 3 个', BLUE, [1, 0], { size: 56 }), lbl(960, 680, '现在哥哥还多几个？', RED, [1, '现在'], { size: 60 }),
        lbl(780, 810, '① 总数不变', GREY, [2, '买来'], { size: 56 }), cross(1000, 810, [3, '用不上'], 90), lbl(1310, 810, '总数变了！', RED, [2, '变了'], { size: 56 })
      ])
  })

  /* 7 第二招 */
  var L7 = { x0: 560, g: 86, s: 78, ys: [290, 430], k: 'apple' }
  S.push({
    tag: '第二招 | 相差不变',
    beats: [
      B('第二招：看相差！', '第二招：看相差！', { pitch: '+5Hz' }),
      B('假如哥哥 7 个，妹妹 3 个，多出这 4 个。', '假如哥哥有七个，妹妹有三个，多出这四个。'),
      B('各买 3 个：哥哥 10 个，妹妹 6 个。', '各买三个：哥哥十个，妹妹六个。'),
      B('你多我也多，多出来的还是 4 个！', '你多，我也多，多出来的，还是四个！', { pitch: '+5Hz' }),
      B('10 − 6 = 4，相差不变！', '十减六，等于四，相差，不变！', { pause: 1 })
    ],
    els: who(390, 290, 'kid0', HE, BLUE, 0).concat(who(390, 430, 'kid1', ME, RED, 0))
      .concat(row(L7, 0, 0, 3, [1, '七个'])).concat(row(L7, 0, 3, 4, [1, '七个', 0.1], { out: [2, '各买'] })).concat(row(L7, 1, 0, 3, [1, '三个']))
      /* 新买的 3 个插在前面，多出的 4 个往后挪，两排前 6 个对齐 */
      .concat(fly(L7, 0, 3, 0, 6, 4, [2, '各买'], [2, '各买'], { anim: 'none' }))
      .concat(row(L7, 0, 3, 3, [2, '各买', 0.7])).concat(row(L7, 1, 3, 3, [2, '各买', 0.7]))
      .concat([
        lbl(960, 360, '看相差！', RED, [0, 0.2], { size: 80, out: [1, 0] }), dbox(L7, 0, 0, 3, 6, ORANGE, [1, '四个'], { out: [2, '各买'] }), dbox(L7, 0, 0, 6, 9, ORANGE, [3, '多出']),
        dbox(L7, 0, 1, 3, 5, GREEN, [2, '三个']), lbl(X(L7, 4), 520, '各买 3 个', GREEN, [2, '三个'], { size: 46 }),
        lbl(1580, 290, '还是多 4 个', ORANGE, [3, '还是'], { size: 50 }),
        num(600, 640, '7 − 3 = 4', BLUE, [1, '四个'], 70), lbl(960, 640, '原来', GREY, [1, '四个'], { size: 48 }),
        num(600, 770, '10 − 6 = 4', RED, [4, '十减六'], 70), lbl(960, 770, '买完', GREY, [4, '十减六'], { size: 48 }),
        stamp(1370, 705, '相差不变', [4, '不变'], { size: 68 })
      ])
  })

  /* 8 一起少、小心 */
  var L8 = { x0: 560, g: 86, s: 78, ys: [265, 390], k: 'apple' }
  S.push({
    tag: '第二招 | 小心',
    beats: [
      B('吃掉同样多也行：各吃 2 个，剩 8 和 4，', '吃掉同样多，也行：各吃两个，剩下八个和四个，'),
      B('还是多 4 个！', '还是多四个！', { pitch: '+5Hz', pause: 0.4 }),
      B('小心，要变得同样多才行。', '小心，要变得同样多，才行。'),
      B('只有哥哥添了，相差就变了！', '只有哥哥添了，相差，就变了！', { pause: 0.6 })
    ],
    els: who(390, 265, 'kid0', HE, BLUE, 0).concat(who(390, 390, 'kid1', ME, RED, 0))
      .concat(row(L8, 0, 2, 8, 0)).concat(row(L8, 0, 0, 2, 0, { dim: [0, '两个'] })).concat(row(L8, 1, 2, 4, 0)).concat(row(L8, 1, 0, 2, 0, { dim: [0, '两个'] }))
      .concat([0, 1].reduce(function (a, r) { return a.concat([0, 1].map(function (c) { return cross(X(L8, c), L8.ys[r], [0, '两个', c * 0.15], 66) })) }, []))
      .concat([
        dbox(L8, 0, 0, 6, 9, ORANGE, [1, '四个']), num(1500, 265, '8 个', BLUE, [0, '八个'], 52), num(1500, 390, '4 个', RED, [0, '四个'], 52),
        num(700, 520, '8 − 4 = 4', ORANGE, [1, 0], 66), stamp(1130, 520, '还是多 4 个', [1, '四个'], { size: 50 }),
        node(560, 670, 700, '两人都变得同样多', GREEN, [2, '同样'], { size: 52 }), lbl(1190, 670, '相差不变', GREEN, [2, '才行'], { size: 54 }), check(1400, 665, [2, '才行', 0.2]),
        node(560, 800, 700, '只有哥哥添了', RED, [3, 0], { size: 52 }), lbl(1190, 800, '相差变了', RED, [3, '就变'], { size: 54 }), cross(1400, 800, [3, '变了'])
      ])
  })

  /* 9 第二招 你来试 */
  var L9 = { x0: 560, g: 86, s: 78, ys: [280, 415], k: 'candy' }
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('你来试：姐姐比弟弟多 5 颗糖，', '你来试：姐姐比弟弟，多五颗糖，', { rate: '-6%' }),
      B('两人各吃掉 2 颗，姐姐还多几颗？', '两人各吃掉两颗，姐姐还多几颗？', { rate: '-6%', pause: 5 }),
      B('吃掉的一样多，相差不变，还多 5 颗！', '两人吃掉的一样多，相差，不变，还多五颗！', { pitch: '+5Hz' }),
      B('假如是 8 和 3，吃完 6 减 1，正好 5！', '假如是八颗和三颗，吃完，六减一，正好五颗！', { pause: 1 })
    ],
    els: who(390, 280, 'kid3', '姐姐', RED, [0, 0.2]).concat(who(390, 415, 'kid4', '弟弟', BLUE, [0, 0.4]))
      .concat(row(L9, 0, 2, 6, [3, '八颗'])).concat(row(L9, 0, 0, 2, [3, '八颗'], { dim: [3, '吃完'] })).concat(row(L9, 1, 2, 1, [3, '三颗'])).concat(row(L9, 1, 0, 2, [3, '三颗'], { dim: [3, '吃完'] }))
      .concat([0, 1].reduce(function (a, r) { return a.concat([0, 1].map(function (c) { return cross(X(L9, c), L9.ys[r], [3, '吃完', c * 0.15], 66) })) }, []))
      .concat([
        cloth(L9, 0, 9, [0, 0.3], { out: [3, '假如'] }), cloth(L9, 1, 5, [0, 0.5], { out: [3, '假如'] }), lbl(1510, 280, '姐姐多 5 颗', ORANGE, [0, '五颗'], { size: 48 }),
        dbox(L9, 0, 0, 3, 7, ORANGE, [3, '正好']),
        lbl(960, 535, '两人各吃掉 2 颗', GREEN, [1, 0], { size: 52 }),
        lbl(800, 640, '姐姐还多几颗？', RED, [1, '姐姐'], { size: 56, out: [2, 0] }),
        slot('a9', 1330, 630, [1, '几颗']), think('a9', [1, '几颗', 0.5]),
        lbl(620, 640, '吃掉的一样多', GREEN, [2, 0], { size: 56 }), fill('a9', [2, '五颗'], '5'), stamp(1330, 785, '相差不变', [2, '五颗', 0.5]),
        num(620, 765, '6 − 1 = 5', BLUE, [3, '六减'], 70)
      ])
  })

  S.push(mapScene(M, 2, '第二招学会了！要是问一共有几个呢？', '第二招学会了！两人都得到新的，要是问，一共有几个呢？'))

  /* 11 第三招 两人都得到 */
  var L11 = { x0: 640, g: 76, s: 68, ys: [260, 375, 540], k: 'apple' }
  function base11(at) {
    return who(360, 260, 'kid0', HE, BLUE, at, 84).concat(who(360, 375, 'kid1', ME, RED, add(at, 0.15), 84)).concat([bar(300, 540, 560, '原来一共 20 个', at, { fill: '#f3dfa6' })])
  }
  S.push({
    tag: '第三招 | 总数变了，算变化',
    beats: [
      B('原来一共 20 个苹果。', '哥哥和妹妹，原来一共有二十个苹果。', { rate: '-6%' }),
      B('哥哥又得到 5 个，妹妹又得到 3 个，', '哥哥又得到五个，妹妹又得到三个，', { rate: '-6%' }),
      B('现在一共有几个？', '现在，一共有几个？', { rate: '-6%', pause: 0.4 }),
      B('第三招：总数变了，算变化！', '第三招：总数，变了，算变化！', { pitch: '+5Hz' }),
      B('多了 5 + 3 = 8 个，', '多了，五加三，八个，'),
      B('20 + 8 = 28，一共 28 个！', '二十加八，一共二十八个！', { pitch: '+5Hz', pause: 1 })
    ],
    els: base11([0, 0.2])
      .concat(fly(L11, 0, 0, 2, 4, 5, [1, '五个'], [4, '五加三'])).concat(fly(L11, 1, 0, 2, 9, 3, [1, '三个'], [4, '五加三', 0.4]))
      .concat([
        lbl(1140, 260, '又得到 5 个', BLUE, [1, '五个'], { size: 46 }), lbl(1140, 375, '又得到 3 个', RED, [1, '三个'], { size: 46 }),
        lbl(960, 690, '现在一共有几个？', RED, [2, 0], { size: 60, out: [4, 0] }),
        dbox(L11, 2, 2, 4, 11, ORANGE, [4, '八个', 0.4]),
        num(560, 690, '5 + 3 = 8', ORANGE, [4, '五加三'], 68), lbl(930, 690, '一共多了 8 个', ORANGE, [4, '八个'], { size: 48 }),
        num(560, 810, '20 + 8 = 28', RED, [5, 0], 72), stamp(1330, 760, '一共 28 个', [5, '二十八个'])
      ])
  })

  /* 12 一多一少 */
  S.push({
    tag: '第三招 | 有多有少',
    beats: [
      B('还是 20 个。哥哥又得到 5 个，', '还是二十个。哥哥又得到五个，', { rate: '-6%' }),
      B('妹妹吃掉 3 个，现在一共有几个？', '妹妹吃掉三个，现在，一共有几个？', { rate: '-6%', pause: 0.4 }),
      B('来了 5 个，去了 3 个，抵掉 3 个；', '来了五个，去了三个，抵掉三个；'),
      B('合起来，多了 5 − 3 = 2 个。', '合起来，多了，五减三，两个。'),
      B('20 + 2 = 22，一共 22 个！', '二十加二，一共二十二个！', { pitch: '+5Hz', pause: 1 })
    ],
    els: base11(0)
      .concat(row(L11, 0, 0, 3, [0, '五个'], { dim: [2, '抵掉'] })).concat(fly(L11, 0, 3, 2, 4, 2, [0, '五个', 0.12], [3, '两个']))
      .concat(row(L11, 1, 0, 3, [1, '三个'], { dim: [2, '抵掉'] })).concat([0, 1, 2].map(function (c) { return cross(X(L11, c), 375, [1, '三个', 0.3 + c * 0.12], 60) }))
      .concat([
        lbl(1140, 260, '又得到 5 个', BLUE, [0, '五个'], { size: 46 }), lbl(1140, 375, '吃掉 3 个', RED, [1, '三个'], { size: 46 }),
        lbl(960, 690, '现在一共有几个？', RED, [1, '现在'], { size: 60, out: [2, 0] }),
        dbox(L11, 0, 1, 0, 2, GREY, [2, '抵掉']), lbl(1420, 317, '抵掉 3 个', GREY, [2, '抵掉'], { size: 48 }),
        num(560, 690, '5 − 3 = 2', ORANGE, [3, '五减三'], 68), lbl(930, 690, '合起来多了 2 个', ORANGE, [3, '两个'], { size: 48 }),
        num(560, 810, '20 + 2 = 22', RED, [4, 0], 72), stamp(1330, 760, '一共 22 个', [4, '二十二个'])
      ])
  })

  /* 13 往哪边走 */
  S.push({
    tag: '第三招 | 往哪边走',
    beats: [
      B('问一共，先看东西从哪儿来：', '问一共，先看东西，从哪儿来：'),
      B('互相给，总数不变；', '互相给，总数，不变；'),
      B('外面来的、用掉的，要算变化：', '外面来的，用掉的，要算变化：'),
      B('多了就加，变少就减。', '多了，就加，变少，就减。', { pause: 0.5 })
    ],
    els: [
      node(960, 245, 760, '问一共：东西从哪儿来？', INK, [0, 0.2], { size: 52 }),
      line2(800, 290, 520, 385, [1, 0]), line2(1120, 290, 1340, 385, [2, 0]),
      node(520, 432, 460, '互相给', BLUE, [1, 0], { size: 54 }), flowArrow(520, 480, 565, [1, '不变']), node(520, 615, 460, '总数不变', BLUE, [1, '不变'], { size: 54 }),
      node(1340, 432, 620, '外面来的、用掉的', GREEN, [2, 0], { size: 54 }), flowArrow(1340, 480, 565, [2, '算变化']), node(1340, 615, 620, '总数变了，算变化', GREEN, [2, '算变化'], { size: 54 }),
      line2(1240, 662, 1160, 745, [3, 0]), line2(1440, 662, 1520, 745, [3, '变少']),
      node(1150, 795, 320, '多了 → 加', RED, [3, 0], { size: 48 }), node(1530, 795, 320, '少了 → 减', ORANGE, [3, '变少'], { size: 48 })
    ]
  })

  /* 14 第三招 你来试 */
  var L14 = { x0: 640, g: 76, s: 68, ys: [260, 375], k: 'candy' }
  S.push({
    tag: '第三招 | 你来试',
    beats: [
      B('你来试：小明和小红一共有 18 颗糖，', '你来试：小明和小红，一共有十八颗糖，', { rate: '-6%' }),
      B('小明又得到 4 颗，小红吃掉 6 颗，', '小明又得到四颗，小红吃掉六颗，', { rate: '-6%' }),
      B('现在一共有几颗？', '现在，一共有几颗？', { rate: '-6%', pause: 5 }),
      B('来了 4 颗，去了 6 颗，抵掉 4 颗；', '来了四颗，去了六颗，抵掉四颗；'),
      B('还要去掉 2 颗：18 − 2 = 16，对了！', '还要去掉两颗：十八减二，十六颗，对了！', { pitch: '+5Hz', pause: 1 })
    ],
    els: who(360, 260, 'kid0', '小明', BLUE, [0, 0.2], 84).concat(who(360, 375, 'kid1', '小红', RED, [0, 0.35], 84))
      .concat([bar(300, 500, 560, '原来一共 18 颗', [0, '一共'], { fill: '#f3dfa6' })])
      .concat(row(L14, 0, 0, 4, [1, '四颗'], { dim: [3, '抵掉'] })).concat(row(L14, 1, 0, 4, [1, '六颗'], { dim: [3, '抵掉'] })).concat(row(L14, 1, 4, 2, [1, '六颗', 0.16]))
      .concat([0, 1, 2, 3, 4, 5].map(function (c) { return cross(X(L14, c), 375, [1, '六颗', 0.3 + c * 0.1], 60) }))
      .concat([
        lbl(1240, 260, '又得到 4 颗', BLUE, [1, '四颗'], { size: 46 }), lbl(1240, 375, '吃掉 6 颗', RED, [1, '六颗'], { size: 46 }),
        lbl(780, 630, '现在一共有几颗？', RED, [2, 0], { size: 56, out: [3, 0] }),
        slot('a14', 1360, 600, [2, '几颗']), think('a14', [2, '几颗', 0.5]),
        dbox(L14, 0, 1, 0, 3, GREY, [3, '抵掉']), dbox(L14, 1, 1, 4, 5, ORANGE, [4, '两颗']),
        num(560, 630, '6 − 4 = 2', ORANGE, [4, 0], 66), lbl(900, 630, '一共少了 2 颗', ORANGE, [4, '两颗'], { size: 46 }),
        num(560, 760, '18 − 2 = 16', RED, [4, '十八减'], 70), fill('a14', [4, '十六颗'], '16'), stamp(1360, 770, '一共 16 颗', [4, '对了'])
      ])
  })

  S.push(mapScene(M, 3, '三招都学会了！来个挑战！', '三招都学会了！来个挑战！'))

  /* 16 挑战 */
  var L16 = { x0: 540, g: 78, s: 70, ys: [280, 405], k: 'candy' }
  S.push({
    tag: '挑战 | 各用哪一招？',
    beats: [
      B('哥哥和妹妹共 16 颗糖，哥哥多 4 颗。', '哥哥和妹妹，一共有十六颗糖，哥哥多四颗。', { rate: '-6%' }),
      B('两人又各买了 2 颗。', '两人又各买了两颗。', { rate: '-6%' }),
      B('现在一共几颗？哥哥还多几颗？', '现在，一共有几颗？哥哥还多几颗？', { rate: '-6%', pause: 5 }),
      B('外面来的，算变化：2 + 2 = 4，', '问一共，外面来的，算变化：二加二，多了四颗，'),
      B('16 + 4 = 20，一共 20 颗！', '十六加四，一共二十颗！'),
      B('同样多，相差不变，还是多 4 颗，对了！', '两人买的同样多，相差，不变，还是多四颗，对了！', { pitch: '+5Hz', pause: 1 })
    ],
    els: who(370, 280, 'kid0', HE, BLUE, [0, 0.2]).concat(who(370, 405, 'kid1', ME, RED, [0, 0.35]))
      .concat(row(L16, 0, 0, 6, [0, '十六'])).concat(row(L16, 0, 6, 4, [0, '十六', 0.2], { out: [3, '二加二'] })).concat(row(L16, 1, 0, 6, [0, '十六', 0.3]))
      .concat(fly(L16, 0, 6, 0, 8, 4, [3, '二加二'], [3, '二加二'], { anim: 'none' })).concat(row(L16, 0, 6, 2, [3, '二加二', 0.7])).concat(row(L16, 1, 6, 2, [3, '二加二', 0.7]))
      .concat([
        dbox(L16, 0, 0, 6, 9, ORANGE, [0, '四颗'], { out: [3, '二加二'] }), dbox(L16, 0, 1, 6, 7, GREEN, [3, '多了']), dbox(L16, 0, 0, 8, 11, ORANGE, [5, '还是']),
        lbl(1620, 280, '哥哥多 4 颗', ORANGE, [0, '四颗'], { size: 44 }), lbl(1630, 405, '原来一共 16 颗', INK, [0, '十六'], { size: 44 }),
        lbl(960, 515, '两人又各买了 2 颗', GREEN, [1, 0], { size: 50 }),
        lbl(430, 625, '现在一共有几颗？', RED, [2, 0], { size: 50 }), slot('a16', 720, 625, [2, '一共']),
        lbl(1240, 625, '哥哥还多几颗？', RED, [2, '哥哥'], { size: 50 }), slot('b16', 1520, 625, [2, '还多']),
        { t: 'think', x: 960, y: 790, at: [2, '还多几颗', 0.9], from: 5, pulse: 'b16' },
        num(520, 760, '2 + 2 = 4', GREEN, [3, '二加二'], 60), num(520, 850, '16 + 4 = 20', RED, [4, 0], 60), fill('a16', [4, '二十颗'], '20'),
        lbl(1380, 760, '买的同样多', GREEN, [5, '同样多'], { size: 50 }), fill('b16', [5, '四颗'], '4'), stamp(1380, 845, '相差不变', [5, '对了'], { size: 48 })
      ])
  })

  /* 17 口诀 */
  S.push({
    tag: '记住口诀',
    beats: [
      B('给来又给去，总数不变心里记；', '口诀：给来，又给去，总数，不变，心里记；', { rate: '-15%' }),
      B('一起多一起少，相差不变不用急；', '一起多，一起少，相差，不变，不用急；', { rate: '-15%' }),
      B('又得到又用掉，先算变化再合计。', '又得到，又用掉，先算变化，再合计。', { rate: '-15%', pause: 0.6 })
    ],
    els: [
      { t: 'paper', x: 960, y: 500, w: 1440, h: 540, at: 0 },
      { t: 'chant', x: 960, y: 345, s: '给来又给去，总数不变心里记；', color: BLUE, size: 66, at: [0, '给来'] },
      { t: 'chant', x: 960, y: 500, s: '一起多一起少，相差不变不用急；', color: RED, size: 66, at: 1 },
      { t: 'chant', x: 960, y: 655, s: '又得到又用掉，先算变化再合计。', color: GREEN, size: 66, at: 2 }
    ]
  })

  /* 18 结尾 */
  S.push({
    tag: '今天学会了',
    beats: [
      B('想一想：哥哥比妹妹多 6 个苹果，', '想一想：哥哥比妹妹，多六个苹果，', { rate: '-6%' }),
      B('哥哥给了妹妹 2 个，还多几个？', '哥哥给了妹妹两个，现在，哥哥比妹妹，多几个？', { rate: '-6%', pause: 1 }),
      B('快去练习纸上试试吧！', '快去练习纸上，试试吧！')
    ],
    els: mapEls(M, 0, true).concat(MX.map(function (x) { return check(x + 210, 690, 0, { sfx: false }) })).concat([
      lbl(960, 765, '哥哥比妹妹多 6 个', BLUE, [0, '六个'], { size: 50, out: [2, 0] }),
      lbl(960, 850, '哥哥给妹妹 2 个，现在哥哥多几个？', INK, [1, 0], { size: 48, out: [2, 0] }),
      { t: 'tape', x: 960, y: 800, s: '快去练习纸上试试吧！', size: 50, at: [2, 0.1] }
    ])
  })

  /* 封面 */
  var LC = { x0: 640, g: 92, s: 84, ys: [560, 695], k: 'apple' }
  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 数与计算 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 270, s: '和不变与差不变', size: 130, at: 0 },
      { t: 'txt', x: 960, y: 420, s: '总数不变 · 相差不变 · 总数变了，算变化', size: 54, color: RED, font: 'kl', at: 0 }
    ].concat(who(470, 560, 'kid0', HE, BLUE, 0)).concat(who(470, 695, 'kid1', ME, RED, 0)).concat(row(LC, 0, 0, 6, 0)).concat(row(LC, 1, 0, 4, 0))
      .concat([dbox(LC, 0, 0, 3, 5, ORANGE, 0), lbl(1370, 560, '给妹妹 3 个', ORANGE, 0, { size: 50 }), lbl(960, 840, '什么变了，什么没变？', BLUE, 0, { size: 56 })])
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
