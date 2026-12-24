/* 图形找规律 · 讲解视频分镜（2026-12-24 重做，method，两招，招名和口诀照讲解页；三个题型 repeat / nth / grow 都讲）
 * 先想一想：○□△○□△○□ ？；一直排下去第 14 个是什么（第一招里揭晓：□）。
 * 第一招 圈一圈：零头 2 个 → 画第 3 个 △；●●▲ 正好圈完 → 从头画 ●；你来试 △□□△□□△ → □。
 *   第几个是什么：第 14 个 = 12 + 2 → □；小心第 12 个一个不剩 → 最后一个 △；你来试 ●△□ 第 13 个 → ●。
 * 第二招 数一数（冲突：每一组都不一样）：2、4、6 → 8；你来试 1、4、7 → 10。
 * 挑战：▲○○ 第 15 个 → ○（第一招）；3、5、7 → 9（第二招）。拓展：lesson.think，只问不答。helper 来自 hebubian。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'

  /* 一句：say 里「数^」读蜀（动词）、「数~」读树（名词），「空^」读控；字幕和锚点不受影响 */
  var RD = { '数^': '蜀', '数~': '树', '空^': '控' }
  function B(sub, say, o) {
    var b = { sub: sub, say: say.replace(/[\^~]/g, '') }
    var t = say.replace(/.[\^~]/g, function (m) { if (!RD[m]) throw new Error('没有读音记号 ' + m); return RD[m] })
    if (t !== b.say) b.tts = t.replace(/圈/g, '悛')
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
    e.overlapOk = false
    return e
  }
  function flowArrow(x, y1, y2, at) { return { t: 'varrow', x: x, y1: y1, y2: y2, color: GREY, at: at } }
  function line2(x1, y1, x2, y2, at) { return { t: 'seg', x1: x1, y1: y1, x2: x2, y2: y2, color: GREY, sw: 5, at: at } }
  /* 红色手画的叉，s = 边长 */
  function cross(x, y, at, s, o) {
    s = s || 80
    var html = '<g transform="scale(' + s / 80 + ')"><path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M12 12 L68 68 M68 12 L12 68" fill="none" stroke="' + RED + '" stroke-width="10" stroke-linecap="round"/></g>'
    return svg(x - s / 2, y - s / 2, s, s, html, at, { draw: true, dur: 0.35, out: (o || {}).out })
  }
  function stamp(x, y, s, at, o) { return { t: 'stamp', x: x, y: y, s: N(s), color: (o && o.color) || RED, size: (o && o.size) || 56, rot: -4, at: at, out: o && o.out } }
  function check(x, y, at, o) { return { t: 'check', x: x, y: y, at: at, sfx: o && o.sfx, out: o && o.out } }
  function dbox(x, y, w, h, color, at, o) {
    return svg(x, y, w, h, '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="18" fill="none" stroke="' + color + '" stroke-width="5" stroke-dasharray="16 11"/>', at, o)
  }
  function brace(x1, x2, y, label, color, at, o) { return { t: 'brace', x: (x1 + x2) / 2, y: y, w: x2 - x1, label: N(label), color: color, at: at, out: o && o.out } }
  function slot(id, x, y, at, size) { return { t: 'slot', id: id, x: x, y: y, size: size || 120, at: at } }
  function think(id, at) { return { t: 'think', x: 960, y: 790, at: at, from: 5, pulse: id } }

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
  var S = []

  /* 一排图形：ks 用 o 圆 q 方 t 三角 d 黑圆 b 黑三角 ? 待填 . 空位；L = { x0, g, y, s } */
  var K = { o: 'ci', q: 'sq', t: 'tri', d: 'dot', b: 'btri' }
  function X(L, i) { return L.x0 + i * L.g }
  function shp(L, k, i, at, o) {
    o = o || {}
    return { t: 'shp', k: K[k], x: X(L, i), y: L.y, size: L.s, at: at, out: o.out, glow: o.glow, glow2: o.glow2, dim: o.dim, anim: o.anim, overlapOk: true }
  }
  function seq(L, ks, i0, at, step, o) {
    return ks.split('').map(function (k, j) { return shp(L, k, i0 + j, add(at, j * step), o) })
  }
  /* 还没画出来的空位 */
  function ghosts(L, i0, n, at, o) {
    var a = []
    for (var j = 0; j < n; j++) { var r = L.s / 2 - 8; a.push(svg(X(L, i0 + j) - r - 3, L.y - r - 3, 2 * r + 6, 2 * r + 6, '<circle cx="' + (r + 3) + '" cy="' + (r + 3) + '" r="' + r + '" fill="rgba(255,255,255,0.4)" stroke="#b9ad9c" stroke-width="4" stroke-dasharray="9 8"/>', add(at, j * 0.03), o)) }
    return a
  }
  /* 圈住一组：手画的圆角圈，不切到边上的图形 */
  function loop(L, a, b, at, color, dashed) {
    var w = (b - a + 1) * L.g - 6, h = L.s * 1.5, k = h * 0.42, d = 'M' + (w * 0.42) + ' 6 L' + (w - k) + ' 4 Q' + (w - 4) + ' 5 ' + (w - 4) + ' ' + k + ' L' + (w - 5) + ' ' + (h - k) + ' Q' + (w - 6) + ' ' + (h - 4) + ' ' + (w - k) + ' ' + (h - 4) + ' L' + k + ' ' + (h - 5) + ' Q4 ' + (h - 6) + ' 4 ' + (h - k) + ' L5 ' + k + ' Q6 6 ' + k + ' 5 L' + (w * 0.46) + ' 3'
    return svg((X(L, a) + X(L, b)) / 2 - w / 2, L.y - h / 2 + 2, w, h, '<path class="ap" d="' + d + '" fill="none" stroke="' + (color || RED) + '" stroke-width="6" stroke-linecap="round"' + (dashed ? ' stroke-dasharray="18 12"' : ' pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"') + '/>', at, dashed ? {} : { draw: true, dur: 0.6 })
  }
  function nums(L, dy, i0, n, from, color, at, step, size) {
    var a = []
    for (var j = 0; j < n; j++) a.push(num(X(L, i0 + j), L.y + dy, String(from + j), color, add(at, j * step), size || 38))
    return a
  }
  /* 第二招：几组排成几行，左边对齐；多出来的画虚线框 */
  function rows(k, cs, R, ats) {
    var e = []
    cs.forEach(function (c, r) {
      for (var j = 0; j < c; j++) e.push({ t: 'shp', k: K[k], x: R.x0 + j * R.g, y: R.y + r * R.h, size: R.s, at: add(ats[r], j * 0.05), overlapOk: true })
    })
    return e
  }
  function extra(R, r, from, to, at) { var p = R.s / 2 + 6; return dbox(R.x0 + from * R.g - p, R.y + r * R.h - p, (to - from) * R.g + 2 * p, 2 * p, ORANGE, at) }

  var M = {
    name: '图形找规律', w: 460,
    sit: ['一组图形，一遍遍重复', '一组比一组多'],
    mov: ['① 圈一圈', '② 数一数'],
    kw: [[0, 0.2], [1, 0]], kw2: [[0, '圈一圈'], [1, '数一数']]
  }

  /* 0 开场 */
  var L0 = { x0: 510, g: 150, y: 640, s: 110 }
  S.push({
    tag: null,
    beats: [B('小朋友，你好！', '小朋友，你好！', UP), B('今天，图形宝宝来排队啦！', '今天，图形宝宝来排队啦！')],
    els: [
      { t: 'txt', x: 960, y: 230, s: '奥数 · 找规律', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 370, s: '图形找规律', size: 130, at: [0, 0.2] }
    ].concat(seq(L0, 'oqtoqto', 0, [0, 0.6], 0.15))
  })

  /* 1 先想一想 */
  var L1 = { x0: 360, g: 150, y: 330, s: 108 }
  S.push({
    tag: '先想一想',
    beats: [
      B('○□△，○□△，○□……', '圆形、正方形、三角形，圆形、正方形、三角形，圆形、正方形。'),
      B('后面空着的地方，该画什么？', '后面空^着的地方，该画什么？', { rate: '-6%', pause: 0.6 }),
      B('一直排下去，第 14 个又是什么图形？', '要是一直排下去，第十四个，又是什么图形？', { rate: '-6%', pause: 0.6 }),
      B('不用一个一个画，也能知道！', '不用一个一个画，也能知道！', UP)
    ],
    els: seq(L1, 'oqtoqtoq', 0, [0, 0.2], 0.12).map(function (e, i) { e.glow = i < 3 ? [0, 0.4 + i * 0.75] : undefined; return e }).concat([
      slot('h1', X(L1, 8), 330, [1, 0], 112), lbl(X(L1, 8), 445, '画什么？', RED, [1, '该画'], { size: 44 }),
      lbl(960, 580, '……一直排下去', GREY, [2, 0], { size: 52 }), lbl(960, 690, '第 14 个是什么图形？', BLUE, [2, '第十四'], { size: 68 }),
      lbl(960, 820, '不用一个一个画！', GREEN, [3, 0], { size: 54 })
    ])
  })

  /* 2 地图 */
  S.push({
    tag: '今天学什么',
    beats: [
      B('一组图形一遍遍重复，就圈一圈；', '一组图形，一遍一遍重复，就圈一圈；'),
      B('一组比一组多，就数一数。', '一组比一组多，就数^一数^。', { pause: 0.4 })
    ],
    els: mapEls(M, 0, false)
  })

  /* 3 第一招 */
  S.push({
    tag: '第一招 | 圈一圈',
    beats: [
      B('第一招：圈一圈。', '第一招：圈一圈。'),
      B('○、□、△，接着又是 ○ 了！', '圆形、正方形、三角形，接着，又是圆形了！'),
      B('三个一组，我们一组一组圈起来。', '三个一组，我们一组一组，圈起来。'),
      B('圈了两组，还剩两个零头：○、□。', '圈了两组，还剩两个零头：圆形、正方形。'),
      B('接下来是组里的第 3 个，画 △！', '接下来，是组里的第三个，画三角形！', OK)
    ],
    els: seq(L1, 'oqtoqtoq', 0, [0, 0.2], 0.05).map(function (e, i) {
      if (i < 3) e.glow = [1, ['圆形', '正方形', '三角形'][i]]
      if (i === 3) e.glow = [1, '又是']
      return e
    }).concat([
      slot('a3', X(L1, 8), 330, [0, 0.5], 112),
      loop(L1, 0, 2, [2, '一组一组']), loop(L1, 3, 5, [2, '圈起来']), lbl(X(L1, 1), 465, '一组', RED, [2, '一组一组', 0.2]), lbl(X(L1, 4), 465, '一组', RED, [2, '圈起来', 0.2]),
      loop(L1, 6, 8, [3, '还剩'], GREEN, true), num(X(L1, 6), 450, '1', GREEN, [3, '圆形'], 50), num(X(L1, 7), 450, '2', GREEN, [3, '正方形'], 50), num(X(L1, 8), 450, '3', RED, [4, '第三个'], 50),
      lbl(760, 600, '一组：', GREY, [2, 0], { size: 56 })
    ]).concat(seq({ x0: 900, g: 120, y: 600, s: 92 }, 'oqt', 0, [2, 0.1], 0.1)).concat(nums({ x0: 900, g: 120, y: 600 }, 100, 0, 3, 1, GREY, [2, 0.3], 0.1, 40)).concat([
      { t: 'ring', x: 1140, y: 604, r: 68, color: RED, at: [4, '第三个'] },
      fill('a3', [4, '画三角'], 'tri'), stamp(960, 825, '零头 2 个，画第 3 个', [4, '画三角', 0.5])
    ])
  })

  /* 4 正好圈完 */
  var L4 = { x0: 360, g: 133, y: 290, s: 98 }
  S.push({
    tag: '第一招 | 正好圈完',
    beats: [
      B('再看这一排，下一个画什么？', '再看这一排，下一个画什么？', Q),
      B('小心：两个 ● 后面还有 ▲，三个才是一组！', '小心：两个黑圆，后面还有黑三角，三个，才是一组！'),
      B('正好圈完三组，一个零头也没有。', '正好圈完三组，一个零头也没有。'),
      B('那就从头画：组里的第 1 个，画 ●！', '那就从头画：组里的第一个，画黑圆！', OK),
      B('有零头，接着画；没零头，从头画。', '有零头，接着画；没零头，从头画。', { pause: 0.5 })
    ],
    els: seq(L4, 'ddbddbddb', 0, [0, 0.2], 0.06).map(function (e, i) { if (i < 2) e.glow = [1, '两个']; if (i === 2) e.glow = [1, '黑三角']; return e }).concat([
      slot('a4', X(L4, 9), 290, [0, 0.8], 104),
      loop(L4, 0, 2, [1, '才是']), loop(L4, 3, 5, [2, 0]), loop(L4, 6, 8, [2, '三组']), lbl(960, 445, '零头：没有', GREY, [2, '一个零头'], { size: 52 }),
      num(X(L4, 9), 392, '1', RED, [3, '第一个'], 50), fill('a4', [3, '画黑圆'], 'dot'),
      node(960, 550, 460, '圈完看零头', INK, [4, 0], { size: 50 }), line2(860, 593, 640, 672, [4, 0.2]), line2(1060, 593, 1280, 672, [4, '没零头']),
      node(600, 715, 600, '有零头 → 接着画', GREEN, [4, 0.2], { size: 52 }), node(1320, 715, 600, '没零头 → 从头画', RED, [4, '没零头'], { size: 52 })
    ])
  })

  /* 5 你来试 */
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('你来试：下一个画什么？', '你来试：下一个画什么？', Q5),
      B('△□□，三个一组，圈了两组。', '三角形、正方形、正方形，三个一组，圈了两组。'),
      B('零头有 1 个，接着画第 2 个：□！', '零头有一个，接着画，组里的第二个：正方形！', OK)
    ],
    els: seq({ x0: 435, g: 150, y: 350, s: 108 }, 'tqqtqqt', 0, [0, 0.2], 0.06).concat((function () {
      var L = { x0: 435, g: 150, y: 350, s: 108 }
      return [slot('a5', X(L, 7), 350, [0, 0.7], 112), think('a5', [0, '画什么', 0.8]), lbl(960, 560, '下一个画什么？', INK, [0, 0.8], { size: 54, out: [1, 0] }),
        loop(L, 0, 2, [1, '三个一组']), loop(L, 3, 5, [1, '两组']), loop(L, 6, 8, [2, 0], GREEN, true),
        num(X(L, 6), 470, '1', GREEN, [2, '一个'], 50), num(X(L, 7), 470, '2', RED, [2, '第二个'], 50),
        lbl(740, 640, '一组：', GREY, [1, 0], { size: 56 }), fill('a5', [2, '正方形'], 'sq'), stamp(960, 820, '零头 1 个，画第 2 个', [2, '正方形', 0.5]),
        { t: 'ring', x: 1000, y: 643, r: 68, color: RED, at: [2, '第二个'] }]
    })()).concat(seq({ x0: 880, g: 120, y: 640, s: 92 }, 'tqq', 0, [1, 0.1], 0.6))
  })

  /* 6 第 14 个 */
  var L6 = { x0: 258, g: 108, y: 330, s: 88 }
  S.push({
    tag: '第一招 | 第几个是什么',
    beats: [
      B('那第 14 个呢？还是圈一圈。', '那第十四个呢？还是圈一圈。', Q),
      B('三个一组，一组一组往上加：', '三个一组，一组一组往上加：'),
      B('3 + 3 + 3 + 3 = 12，圈完四组。', '三，六，九，十二，圈完四组。'),
      B('再圈一组就超过 14 了，还剩两个。', '再圈一组，就超过十四了，还剩两个。'),
      B('剩两个，就是新一组的第 2 个：□！', '剩两个，就是新一组的第二个：正方形！', OK),
      B('验一验：都画出来，第 14 个真是 □！', '验一验：都画出来，第十四个，真的是正方形！', { pause: 0.6 })
    ],
    els: seq(L6, 'oqtoqt', 0, [0, 0.2], 0.05).concat(ghosts(L6, 6, 7, [0, 0.4]).map(function (e, j) { e.out = [5, '都画', j * 0.12]; return e })).concat([slot('a6', X(L6, 13), 330, [0, 0.6], 96), lbl(X(L6, 13), 228, '第 14 个', RED, [0, 0.7], { size: 44 })])
      .concat([['三六', 3], ['六九', 6], ['九十', 9], ['十二', 12]].reduce(function (a, p, i) {
        return a.concat([loop(L6, i * 3, i * 3 + 2, [2, p[0]]), num(X(L6, i * 3 + 1), 445, String(p[1]), RED, [2, p[0]], 56)])
      }, []))
      .concat([
        num(840, 570, '3 + 3 + 3 + 3 = 12', RED, [2, '十二', 0.4], 70), lbl(1330, 570, '圈完 4 组', RED, [2, '圈完'], { size: 50 }),
        dbox(X(L6, 12) - 58, 270, 224, 120, GREEN, [3, '还剩']), num(X(L6, 12), 430, '1', GREEN, [3, '还剩'], 48), num(X(L6, 13), 430, '2', GREEN, [3, '两个'], 48),
        num(840, 690, '14 − 12 = 2', GREEN, [3, '还剩', 0.2], 70), lbl(1330, 690, '还剩 2 个', GREEN, [3, '两个'], { size: 50 }),
        fill('a6', [4, '正方形'], 'sq'), stamp(960, 825, '第 14 个是正方形', [4, '正方形', 0.5])
      ]).concat(seq(L6, 'oqtoqto', 6, [5, '都画'], 0.12))
  })

  /* 7 小心：第 12 个 */
  S.push({
    tag: '第一招 | 小心',
    beats: [
      B('小心：要是问第 12 个呢？', '小心：要是问第十二个呢？', Q),
      B('3 + 3 + 3 + 3 = 12，一个也不剩。', '三，六，九，十二，正好圈完，一个也不剩。'),
      B('第 12 个，就是一组里的最后一个：△！', '第十二个，就是这一组里的最后一个：三角形！', OK),
      B('别从头画 ○，○ 已经是第 13 个了！', '别从头画圆形，圆形，已经是第十三个了！', { pause: 0.5 })
    ],
    els: (function () {
      var L = { x0: 312, g: 108, y: 340, s: 88 }
      return seq(L, 'oqtoqt', 0, [0, 0.2], 0.03).concat(ghosts(L, 6, 5, [0, 0.3])).concat([slot('a7', X(L, 11), 340, [0, 0.4], 96), lbl(X(L, 11), 232, '第 12 个', RED, [0, 0.5], { size: 44 })])
        .concat([['三六', 3], ['六九', 6], ['九十', 9], ['十二', 12]].reduce(function (a, p, i) {
          return a.concat([loop(L, i * 3, i * 3 + 2, [1, p[0]]), num(X(L, i * 3 + 1), 455, String(p[1]), RED, [1, p[0]], 56)])
        }, []))
        .concat([
          num(790, 580, '3 + 3 + 3 + 3 = 12', RED, [1, '十二', 0.4], 70), lbl(1290, 580, '一个不剩', RED, [1, '一个也'], { size: 54 }),
          fill('a7', [2, '三角形'], 'tri'), node(960, 705, 900, '一个不剩 → 一组里的最后一个', GREEN, [2, '最后'], { size: 54 }),
          shp(L, 'o', 12, [3, '圆形']), lbl(X(L, 12) + 20, 440, '第 13 个', GREY, [3, '十三'], { size: 40 }),
          lbl(900, 825, '不是从头画', GREY, [3, 0], { size: 52 }), { t: 'shp', k: 'ci', x: 1080, y: 825, size: 74, at: [3, 0.2], overlapOk: true }, cross(1180, 825, [3, '圆形'], 76)
        ])
    })()
  })

  /* 8 你来试 */
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('你来试：照这样一直排下去，', '你来试：照这样，一直排下去，', Q),
      B('第 13 个是什么图形？', '第十三个，是什么图形？', Q5),
      B('3 + 3 + 3 + 3 = 12，还剩 1 个。', '三，六，九，十二，还剩一个。'),
      B('新一组的第 1 个，是 ●！', '新一组的第一个，是黑圆！', OK)
    ],
    els: (function () {
      var L = { x0: 312, g: 108, y: 360, s: 88 }
      return seq(L, 'dtqdtq', 0, [0, 0.2], 0.06).concat(ghosts(L, 6, 6, [0, 0.5])).concat([slot('a8', X(L, 12), 360, [1, 0], 96), lbl(X(L, 12), 252, '第 13 个', RED, [1, 0], { size: 44 }), think('a8', [1, '什么图形', 0.8]), lbl(960, 600, '一直排下去，第 13 个是什么图形？', INK, [1, 0], { size: 54, out: [2, 0] })])
        .concat([['三六', 3], ['六九', 6], ['九十', 9], ['十二', 12]].reduce(function (a, p, i) {
          return a.concat([loop(L, i * 3, i * 3 + 2, [2, p[0]]), num(X(L, i * 3 + 1), 475, String(p[1]), RED, [2, p[0]], 56)])
        }, []))
        .concat([
          num(700, 610, '3 + 3 + 3 + 3 = 12', RED, [2, '十二', 0.3], 66), num(1240, 610, '13 − 12 = 1', GREEN, [2, '还剩'], 66),
          num(X(L, 12), 460, '1', GREEN, [2, '还剩'], 48), fill('a8', [3, '黑圆'], 'dot'), stamp(960, 780, '第 13 个是黑圆', [3, '黑圆', 0.5])
        ])
    })()
  })

  S.push(mapScene(M, 1, '第一招学会了！要是圈不出重复呢？', '第一招学会了！要是，圈不出重复呢？'))

  /* 10 第二招 冲突 */
  S.push({
    tag: '第二招 | 圈不出来',
    beats: [
      B('看这一排三角形，下一组画几个？', '看这一排三角形，下一组，画几个？', Q),
      B('圈一圈？每一组都不一样！', '圈一圈？每一组，都不一样！'),
      B('没有重复，第一招用不上了！', '没有重复，第一招，用不上了！', { pitch: '+5Hz', pause: 0.5 })
    ],
    els: (function () {
      var e = [], x = 330, c = [2, 4, 6], cx = []
      c.forEach(function (n, g) {
        for (var j = 0; j < n; j++) e.push({ t: 'shp', k: 'tri', x: x + j * 70, y: 370, size: 66, at: [0, 0.2 + g * 0.35 + j * 0.05], overlapOk: true })
        cx.push(x + (n - 1) * 35)
        e.push({ t: 'loop', x: x + (n - 1) * 35, y: 372, w: n * 70 + 60, h: 150, color: ORANGE, dashed: true, at: [1, g * 0.4] })
        x += (n - 1) * 70 + 170
      })
      e.push(slot('h10', x - 10, 370, [0, '下一组'], 112))
      return e.concat([lbl(960, 540, '每一组都不一样', ORANGE, [1, '都不一样'], { size: 60 }), lbl(860, 700, '① 圈一圈', GREY, [2, 0], { size: 64 }), cross(1100, 700, [2, '用不上'], 100)])
    })()
  })

  /* 11 第二招 */
  var R11 = { x0: 560, g: 96, y: 260, h: 118, s: 84 }
  function rowLbl(R, r, s, at, color) { return lbl(R.x0 - 190, R.y + r * R.h, s, color || GREY, at, { size: 50 }) }
  S.push({
    tag: '第二招 | 数一数',
    beats: [
      B('第二招：数一数，每组多几个。', '第二招：数^一数^，每组多几个。'),
      B('一组一组数：2 个，4 个，6 个。', '一组一组数^：两个，四个，六个。'),
      B('比一比：每次都多 2 个！', '比一比：多两个，又多两个，每次都多两个！'),
      B('下一组：6 + 2 = 8，画 8 个 △！', '下一组：六加二，等于八，画八个三角形！', OK),
      B('小心：至少比两次，都一样多才算规律。', '小心：至少比两次，每次多的都一样，才算找到规律。', { pause: 0.5 })
    ],
    els: rows('t', [2, 4, 6], R11, [[0, 0.2], [0, 0.4], [0, 0.6]]).concat(rows('t', [0, 0, 0, 8], R11, [0, 0, 0, [3, '画八个']])).concat([
      rowLbl(R11, 0, '2 个', [1, '两个'], BLUE), rowLbl(R11, 1, '4 个', [1, '四个'], BLUE), rowLbl(R11, 2, '6 个', [1, '六个'], BLUE),
      extra(R11, 1, 2, 3, [2, '多两个']), lbl(1420, R11.y + 118, '多 2 个', ORANGE, [2, '多两个'], { size: 50, glow: [4, '两次'] }),
      extra(R11, 2, 4, 5, [2, '又多']), lbl(1420, R11.y + 236, '多 2 个', ORANGE, [2, '又多'], { size: 50, glow: [4, '两次', 0.3] }),
      rowLbl(R11, 3, '8 个', [3, '画八个'], RED), extra(R11, 3, 6, 7, [3, '画八个', 0.5]), lbl(1420, R11.y + 354, '多 2 个', ORANGE, [3, '画八个', 0.5], { size: 50 }),
      num(660, 760, '6 + 2 = 8', RED, [3, '六加二'], 74), stamp(1160, 760, '画 8 个', [3, '画八个', 0.8]),
      lbl(960, 860, '至少比两次，每次多的都一样', INK, [4, 0], { size: 50 })
    ])
  })

  /* 12 第二招 你来试：1、4、7 → 10 */
  var R12 = { x0: 500, g: 84, y: 250, h: 105, s: 74 }
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('你来试：下一组画几个 □？', '你来试：下一组，画几个正方形？', Q5),
      B('数一数：1 个，4 个，7 个，', '数^一数^：一个，四个，七个，'),
      B('每次多 3 个，7 + 3 = 10！', '每次多三个，七加三，等于十！', UP),
      B('验一验：10 − 3 = 7，对啦！', '验一验：十减三，等于七，对啦！', { pause: 1 })
    ],
    els: rows('q', [1, 4, 7], R12, [[0, 0.2], [0, 0.4], [0, 0.6]]).concat(rows('q', [0, 0, 0, 10], R12, [0, 0, 0, [2, '等于十']])).concat([
      lbl(310, 565, '下一组', GREY, [0, '下一组'], { size: 50 }), slot('a12', 1580, 565, [0, '下一组'], 112), lbl(1580, 460, '画几个？', RED, [0, '下一组'], { size: 46 }), think('a12', [0, '正方形', 0.8]),
      rowLbl(R12, 0, '1 个', [1, '一个'], BLUE), rowLbl(R12, 1, '4 个', [1, '四个'], BLUE), rowLbl(R12, 2, '7 个', [1, '七个'], BLUE),
      extra(R12, 1, 1, 3, [2, 0]), lbl(1330, 355, '多 3 个', ORANGE, [2, 0], { size: 48 }), extra(R12, 2, 4, 6, [2, 0.4]), lbl(1330, 460, '多 3 个', ORANGE, [2, 0.4], { size: 48 }),
      extra(R12, 3, 7, 9, [2, '等于十', 0.5]),
      num(640, 720, '7 + 3 = 10', RED, [2, '七加三'], 74), fill('a12', [2, '等于十'], '10'), num(640, 830, '10 − 3 = 7', GREEN, [3, '十减三'], 66), stamp(1220, 770, '画 10 个', [3, '对啦'])
    ])
  })

  S.push(mapScene(M, 2, '两招都学会了！来个挑战！', '两招都学会了！来个挑战！'))

  /* 14 挑战一：第 15 个，一个不剩 */
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('挑战一：第 15 个是什么图形？', '挑战一：照这样排下去，第十五个，是什么图形？', Q5),
      B('一组在重复，用第一招，圈一圈：', '一组图形在重复，用第一招，圈一圈：'),
      B('3 + 3 + 3 + 3 + 3 = 15，一个不剩。', '三，六，九，十二，十五，一个也不剩。'),
      B('就是一组里的最后一个：○！', '就是一组里的最后一个：圆形！', OK)
    ],
    els: (function () {
      var L = { x0: 246, g: 102, y: 360, s: 82 }
      return seq(L, 'booboo', 0, [0, 0.2], 0.05).concat(ghosts(L, 6, 8, [0, 0.4])).concat([slot('a14', X(L, 14), 360, [0, 0.6], 92), lbl(X(L, 14), 252, '第 15 个', RED, [0, 0.7], { size: 44 }), think('a14', [0, '什么图形', 0.8]), lbl(960, 600, '一直排下去，第 15 个是什么图形？', INK, [0, '第十五'], { size: 54, out: [1, 0] })])
        .concat([['三六', 3], ['六九', 6], ['九十', 9], ['十二', 12], ['十五', 15]].reduce(function (a, p, i) {
          return a.concat([loop(L, i * 3, i * 3 + 2, [2, p[0]]), num(X(L, i * 3 + 1), 475, String(p[1]), RED, [2, p[0]], 56)])
        }, []))
        .concat([
          node(960, 235, 420, '① 圈一圈', BLUE, [1, '第一招'], { size: 48 }), num(780, 610, '3 + 3 + 3 + 3 + 3 = 15', RED, [2, '十五', 0.3], 66), lbl(1390, 610, '一个不剩', GREEN, [2, '一个也'], { size: 52 }),
          fill('a14', [3, '圆形'], 'ci'), stamp(960, 780, '第 15 个是圆形', [3, '圆形', 0.5])
        ])
    })()
  })

  /* 15 挑战二：3、5、7 → 9 */
  var R15 = { x0: 500, g: 88, y: 250, h: 105, s: 76 }
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('挑战二：下一组画几个 ●？', '挑战二：下一组，画几个黑圆？', Q5),
      B('圈不出重复，用第二招，数一数：', '圈不出重复，用第二招，数^一数^：'),
      B('3 个，5 个，7 个，每次多 2 个。', '三个，五个，七个，每次多两个。'),
      B('7 + 2 = 9，下一组画 9 个！', '七加二，等于九，下一组，画九个！', OK)
    ],
    els: rows('d', [3, 5, 7], R15, [[0, 0.2], [0, 0.4], [0, 0.6]]).concat(rows('d', [0, 0, 0, 9], R15, [0, 0, 0, [3, '画九个']])).concat([
      lbl(310, 565, '下一组', GREY, [0, '下一组'], { size: 50 }), slot('a15', 1580, 565, [0, '下一组'], 112), lbl(1580, 460, '画几个？', RED, [0, '下一组'], { size: 46 }), think('a15', [0, '黑圆', 0.8]),
      node(1500, 250, 420, '② 数一数', RED, [1, '第二招'], { size: 48 }),
      rowLbl(R15, 0, '3 个', [2, '三个'], BLUE), rowLbl(R15, 1, '5 个', [2, '五个'], BLUE), rowLbl(R15, 2, '7 个', [2, '七个'], BLUE),
      extra(R15, 1, 3, 4, [2, '每次']), lbl(1330, 355, '多 2 个', ORANGE, [2, '每次'], { size: 48 }), extra(R15, 2, 5, 6, [2, '每次', 0.4]), lbl(1330, 460, '多 2 个', ORANGE, [2, '每次', 0.4], { size: 48 }),
      extra(R15, 3, 7, 8, [3, '画九个', 0.5]), num(660, 770, '7 + 2 = 9', RED, [3, 0], 76), fill('a15', [3, '画九个'], '9'), stamp(1220, 770, '画 9 个', [3, '画九个', 0.6])
    ])
  })

  /* 16 口诀 */
  S.push({
    tag: '记住口诀',
    beats: [
      B('几个一组圈一圈，圈到最后看零头；', '口诀：几个一组，圈一圈，圈到最后，看零头；', { rate: '-15%' }),
      B('圈不出来数一数，看看每组多几个。', '圈不出来，数^一数^，看看每组，多几个。', { rate: '-15%', pause: 0.6 })
    ],
    els: [
      { t: 'paper', x: 960, y: 480, w: 1500, h: 420, at: 0 },
      { t: 'chant', x: 960, y: 400, s: '几个一组圈一圈，圈到最后看零头；', color: BLUE, size: 70, at: [0, '几个'] },
      { t: 'chant', x: 960, y: 570, s: '圈不出来数一数，看看每组多几个。', color: RED, size: 70, at: 1 }
    ]
  })

  /* 17 结尾 */
  var L17 = { x0: 520, g: 84, y: 785, s: 70 }
  S.push({
    tag: '今天学会了',
    beats: [
      B('想一想：照这样一直排下去，', '想一想：照这样，一直排下去，', Q),
      B('前 10 个图形里，一共有几个 ○？', '前十个图形里，一共有几个白色的圆形？', { rate: '-6%', pause: 1 }),
      B('快去练习纸上试试吧！', '快去练习纸上，试试吧！')
    ],
    els: mapEls(M, 0, true).concat(MX.map(function (x) { return check(x + 215, 705, 0, { sfx: false }) }))
      .concat(seq(L17, 'doodoodoo', 0, [0, 0.4], 0.05, { out: [2, 0] })).concat([
        num(1320, 780, '……', GREY, [0, 0.9], 60, { out: [2, 0] }),
        lbl(960, 865, '前 10 个里，一共有几个 ○？', INK, [1, 0], { size: 48, font: 'kai', out: [2, 0] }),
        { t: 'tape', x: 960, y: 835, s: '快去练习纸上试试吧！', size: 50, at: [2, 0.1] }
      ])
  })

  /* 封面 */
  var LC = { x0: 360, g: 150, y: 590, s: 112 }
  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 105, s: '奥数 · 找规律 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 280, s: '图形找规律', size: 150, at: 0 },
      { t: 'txt', x: 960, y: 430, s: '圈一圈 · 数一数', size: 62, color: RED, font: 'kl', at: 0 }
    ].concat(seq(LC, 'oqtoqtoq', 0, 0, 0)).concat([slot('cv', X(LC, 8), 590, 0, 116), loop(LC, 0, 2, 0), loop(LC, 3, 5, 0), lbl(960, 800, '第 14 个是什么图形？', BLUE, 0, { size: 68 })])
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
