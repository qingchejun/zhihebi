/* 排队问题 · 讲解视频分镜（2026-12-24 重做，method，两招，招名和口诀照讲解页；behind 归第一招，both / fromboth 归第二招）
 * 先想一想：小明前面 3 人、后面 4 人，3 + 4 = 7，可是数出来 8 人，漏掉了谁（第二招揭晓：自己）。
 * 第一招 画圈圈：一队 10 人，第 4 个 → 后面 6 人；小心「第 4 个」算自己、「前面有 4 人」不算自己；你来试 13 人第 6 → 7。
 * 第二招 自己只能算一次（冲突：前 25 后 30 画不下）：没算自己 +1（3 + 4 + 1 = 8、25 + 30 + 1 = 56）→ 你来试 6、8 → 15；
 *   算了两次 −1（第 4、第 3 → 6）→ 往哪边走 → 你来试 第 5、第 8 → 12。
 * 挑战：14 人第 8 → 6（第一招）；第 9、第 6 → 14（第二招，减 1）。拓展：lesson.think，只问不答。helper 来自 hebubian。 */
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

  /* 队伍：L = { x0, g, y, s }；circ() 第 i 个圈（me = 自己，实心），kid() 小朋友 */
  var KID = [2, 4, 3, 5, 2, 4, 3, 5, 2, 4, 3, 5]
  function X(L, i) { return L.x0 + i * L.g }
  function circ(L, i, me, at, o) {
    o = o || {}
    return { t: 'shp', k: me ? 'dot' : 'ci', x: X(L, i), y: L.y, size: L.s, at: at, out: o.out, glow: o.glow, glow2: o.glow2, dim: o.dim, overlapOk: true }
  }
  function line(L, a, b, me, at, step, o) {
    var e = []
    for (var i = a; i <= b; i++) e.push(circ(L, i, i === me, add(at, (i - a) * (step === undefined ? 0.08 : step)), o))
    return e
  }
  function kid(L, i, k, at, o) {
    o = o || {}
    return { t: 'item', k: 'kid' + k, x: X(L, i), y: L.y, size: L.s, at: at, out: o.out, glow: o.glow, glow2: o.glow2, overlapOk: true }
  }
  function kids(L, n, me, who, at) { var e = []; for (var i = 0; i < n; i++) e.push(kid(L, i, i === me ? who : KID[i], add(at, i * 0.06))); return e }
  function ends(L, n, at) { return [lbl(X(L, 0) - L.g * 0.95, L.y, '前', GREY, at, { size: 42 }), lbl(X(L, n - 1) + L.g * 0.95, L.y, '后', GREY, at, { size: 42 })] }
  function band(L, a, b, color, at, dy) { return { t: 'band', x: (X(L, a) + X(L, b)) / 2, y: L.y + (dy || 0), w: (b - a) * L.g + L.s + 26, h: L.s + 44, color: color, at: at } }
  function nums(L, dy, a, b, from, d, color, at, step) {
    var e = []
    for (var i = a, j = 0; i <= b; i++, j++) e.push(num(X(L, d > 0 ? i : b - j), L.y + dy, String(from + j), color, add(at, j * step), 38))
    return e
  }
  var BB = 'rgba(63,127,196,0.18)', BR = 'rgba(217,68,58,0.16)'

  var M = {
    name: '排队问题', w: 420,
    sit: ['知道一共几人，问后面几人', '问一共有几人'],
    mov: ['① 画圈圈', '② 自己只能算一次'],
    kw: [[0, 0.2], [1, 0]], kw2: [[0, '画圈圈'], [1, '自己']]
  }

  /* 0 开场 */
  var L0 = { x0: 510, g: 150, y: 640, s: 120 }
  S.push({
    tag: null,
    beats: [B('小朋友，你好！', '小朋友，你好！', UP), B('今天，我们来学排队问题！', '今天，我们来学排队问题！')],
    els: [
      { t: 'txt', x: 960, y: 230, s: '奥数 · 生活中的数学', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 370, s: '排队问题', size: 130, at: [0, 0.2] }
    ].concat(kids(L0, 7, 3, 0, [0, 0.6]))
  })

  /* 1 先想一想 */
  var L1 = { x0: 435, g: 150, y: 380, s: 116 }
  S.push({
    tag: '先想一想',
    beats: [
      B('小明排队买冰淇淋，前面 3 人，后面 4 人。', '小明排队买冰淇淋，前面有三人，后面有四人。'),
      B('他算 3 + 4 = 7，说这一队有 7 人。', '他算：三加四，等于七，说这一队有七人。'),
      B('可是一个一个数，明明是 8 人！', '可是，一个一个数^，明明是八人！', UP),
      B('奇怪，漏掉了谁呢？', '奇怪，漏掉了谁呢？', { rate: '-6%', pause: 0.8 })
    ],
    els: kids(L1, 8, 3, 0, [0, 0.2]).concat(ends(L1, 8, [0, 0.2])).concat([
      lbl(X(L1, 3), 280, '小明', BLUE, [0, 0.4], { size: 46 }),
      dbox(X(L1, 0) - 66, 312, 432, 136, ORANGE, [0, '前面'], { out: [2, 0] }), lbl(X(L1, 1), 280, '前面 3 人', ORANGE, [0, '前面'], { size: 46, out: [2, 0] }),
      dbox(X(L1, 4) - 66, 312, 582, 136, GREEN, [0, '后面'], { out: [2, 0] }), lbl(X(L1, 5.5), 280, '后面 4 人', GREEN, [0, '后面'], { size: 46, out: [2, 0] }),
      num(900, 620, '3 + 4 = 7', GREY, [1, '三加四'], 84), num(1200, 620, '?', RED, [1, '七人'], 96),
      lbl(960, 770, '漏掉了谁？', RED, [3, '漏掉'], { size: 68 })
    ]).concat(nums(L1, 100, 0, 7, 1, 1, RED, [2, '一个一个'], 0.22))
  })

  /* 2 地图 */
  S.push({
    tag: '今天学什么',
    beats: [
      B('知道一共几人，问后面几人：画圈圈；', '知道一共几人，问后面有几人，就画圈圈；'),
      B('问一共有几人：自己只能算一次。', '问一共有几人，记住：自己，只能算一次。', { pause: 0.4 })
    ],
    els: mapEls(M, 0, false)
  })

  /* 3 第一招 */
  var L3 = { x0: 330, g: 140, y: 400, s: 96 }
  S.push({
    tag: '第一招 | 画圈圈',
    beats: [
      B('一队 10 人，小明从前数是第 4 个，', '一队一共十人，小明从前往后数^，是第四个，', Q),
      B('他后面还有几人？', '他后面，还有几人？', { rate: '-6%', pause: 0.4 }),
      B('第一招：画圈圈。别人画 ○，自己画 ●。', '第一招：画圈圈。别人画空心圈，自己画实心圈。'),
      B('第 4 个，就是小明和前面的人，一共 4 人。', '数^到第四个，就是小明和他前面的人，一共四人。'),
      B('剩下的，都在他后面：', '再画到十个，剩下的，都在他后面：'),
      B('10 − 4 = 6，后面还有 6 人！', '十减四，等于六，后面还有六人！', OK)
    ],
    els: ends(L3, 10, [2, 0]).concat([
      { t: 'item', k: 'kid0', x: 420, y: 240, size: 96, at: [0, 0.2], overlapOk: true },
      lbl(1040, 215, '一队 10 人，小明从前数是第 4 个', INK, [0, 0.2], { size: 54 }), lbl(1040, 288, '他后面还有几人？', RED, [1, 0], { size: 50 })
    ]).concat(line(L3, 0, 3, 3, [2, '空心'], 0.18)).concat(nums(L3, 82, 0, 3, 1, 1, BLUE, [3, 0], 0.25)).concat(line(L3, 4, 9, -1, [4, '画到'], 0.1)).concat(nums(L3, 82, 4, 9, 5, 1, GREY, [4, '画到'], 0.1)).concat([
      band(L3, 0, 3, BB, [3, '小明']), band(L3, 4, 9, BR, [4, '剩下']),
      brace(X(L3, 0) - 50, X(L3, 3) + 50, 575, '前 4 个，有小明', BLUE, [3, '一共四人']), brace(X(L3, 4) - 50, X(L3, 9) + 50, 575, '后面几人？', RED, [4, '剩下']),
      num(760, 760, '10 − 4 = 6', RED, [5, 0], 84), stamp(1300, 760, '后面 6 人', [5, '后面'], { size: 60 })
    ])
  })
  S[S.length - 1].els.forEach(function (e) { if (e.t === 'shp' && e.k === 'dot') e.at = [2, '实心'] })

  /* 4 小心：第 4 个 / 前面有 4 人 */
  var LA = { x0: 560, g: 112, y: 270, s: 82 }, LB = { x0: 560, g: 112, y: 560, s: 82 }
  S.push({
    tag: '第一招 | 小心',
    beats: [
      B('小心！「第 4 个」，已经算上了小明。', '小心！第四个，已经算上了小明。'),
      B('要是说「前面有 4 人」呢？', '要是说，前面有四人呢？', Q),
      B('这 4 人里没有小明，小明排在第 5 个！', '这四人里，没有小明，小明排在第五个！', UP),
      B('10 − 5 = 5，后面只有 5 人。', '十减五，等于五，后面只有五人。', { pause: 0.8 }),
      B('差 1 个，画出来一看就清楚。', '两种说法，不一样，画出来，一看就清楚。', { pause: 0.4 })
    ],
    els: line(LA, 0, 9, 3, [0, 0.2], 0.03).concat([
      lbl(300, 270, '第 4 个', BLUE, [0, 0.2], { size: 60 }), band(LA, 0, 3, BB, [0, '算上']), brace(X(LA, 0) - 42, X(LA, 3) + 42, 385, '算上小明', BLUE, [0, '算上']),
      lbl(X(LA, 6.5), 375, '后面 6 人', RED, [0, '小明'], { size: 46 }),
      lbl(300, 560, '前面有 4 人', ORANGE, [1, '前面'], { size: 56 })
    ]).concat(line(LB, 0, 3, -1, [1, '四人'], 0.1)).concat(line(LB, 4, 4, 4, [2, '小明排'])).concat(line(LB, 5, 9, -1, [2, '小明排', 0.2], 0.06)).concat([
      band(LB, 0, 3, 'rgba(224,154,43,0.22)', [1, '四人']), brace(X(LB, 0) - 42, X(LB, 3) + 42, 675, '没有小明', ORANGE, [2, '没有']),
      lbl(X(LB, 4), 645, '第 5 个', INK, [2, '第五个'], { size: 40 }), lbl(X(LB, 7), 660, '后面 5 人', RED, [3, '后面'], { size: 46 }),
      num(700, 810, '10 − 5 = 5', RED, [3, 0], 72), lbl(1270, 810, '小明算没算进去？', GREEN, [4, 0], { size: 58 })
    ])
  })

  /* 5 你来试 */
  var L5 = { x0: 312, g: 108, y: 420, s: 84 }
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('你来试：一队 13 人，小红从前数第 6 个，', '你来试：一队一共十三人，小红从前往后数^，是第六个，', Q),
      B('她后面还有几人？', '她后面，还有几人？', Q5),
      B('先画 6 个，第 6 个是小红；', '先画六个，第六个，是小红；'),
      B('再画到 13 个：13 − 6 = 7，后面 7 人！', '再画到十三个：十三减六，等于七，后面有七人！', OK)
    ],
    els: [
      { t: 'item', k: 'kid1', x: 370, y: 250, size: 100, at: [0, 0.2], overlapOk: true },
      lbl(1000, 220, '一队 13 人，小红从前数是第 6 个', INK, [0, 0.2], { size: 54 }), lbl(1000, 295, '她后面还有几人？', RED, [1, 0], { size: 52 }),
      slot('a5', 1560, 640, [1, '几人']), think('a5', [1, '几人', 0.6])
    ].concat(line(L5, 0, 5, 5, [2, 0], 0.12)).concat(line(L5, 6, 12, -1, [3, 0], 0.08)).concat([
      band(L5, 0, 5, BB, [2, '第六个']), band(L5, 6, 12, BR, [3, '十三减']), brace(X(L5, 0) - 42, X(L5, 5) + 42, 545, '前 6 个，有小红', BLUE, [2, '第六个']), lbl(X(L5, 9), 525, '后面几人？', RED, [3, '十三减'], { size: 44 }),
      num(760, 700, '13 − 6 = 7', RED, [3, '十三减'], 80), fill('a5', [3, '后面'], '7'), stamp(1560, 800, '后面 7 人', [3, '后面', 0.5])
    ])
  })

  S.push(mapScene(M, 1, '第一招学会了！要是不知道一共几人呢？', '第一招学会了！要是，不知道一共有几人呢？'))

  /* 7 第二招 冲突 */
  S.push({
    tag: '第二招 | 画不下了',
    beats: [
      B('小明前面有 25 人，后面有 30 人，', '小明前面有二十五人，后面有三十人，', Q),
      B('这一队一共有几人？', '这一队，一共有几人？', { rate: '-6%', pause: 0.4 }),
      B('画圈圈？这么多，画不下啦！', '画圈圈？这么多，画不下啦！', { pitch: '+5Hz', pause: 0.5 })
    ],
    els: (function () {
      var L = { x0: 175, g: 50, y: 520, s: 42 }, e = []
      for (var i = 0; i < 33; i++) e.push(circ(L, i, i === 25, [2, 0.1 + i * 0.05]))
      return e.concat([
        { t: 'item', k: 'kid0', x: 960, y: 270, size: 130, at: [0, 0.2], overlapOk: true },
        { t: 'strip', x0: 300, w: 560, h: 90, y: 275, fill: '#cfe0f2', at: [0, '前面'] }, lbl(580, 275, '前面 25 人', INK, [0, '前面', 0.2], { size: 48 }),
        { t: 'strip', x0: 1060, w: 560, h: 90, y: 275, fill: '#f6d3cf', at: [0, '后面'] }, lbl(1340, 275, '后面 30 人', INK, [0, '后面', 0.2], { size: 48 }),
        lbl(960, 405, '一共有几人？', RED, [1, 0], { size: 60 }), stamp(960, 700, '画不下啦！', [2, '画不下'], { color: ORANGE, size: 68 })
      ])
    })()
  })

  /* 8 第二招 没算自己 → 加 1 */
  var L8 = { x0: 540, g: 120, y: 330, s: 94 }
  S.push({
    tag: '第二招 | 自己只能算一次',
    beats: [
      B('第二招：自己只能算一次。', '第二招：自己，只能算一次。'),
      B('回头看买冰淇淋：前面 3 人，后面 4 人，', '回头看买冰淇淋：前面三人，后面四人，'),
      B('说的都是别人，自己还没算！', '说的都是别人，自己，还没算！', UP),
      B('要加上自己：3 + 4 + 1 = 8 人！', '要加上自己：三加四，再加一，等于八人！', OK),
      B('人多也不怕：25 + 30 + 1 = 56！', '人多也不怕：二十五加三十，再加一，等于五十六人！', { pause: 0.8 })
    ],
    els: line(L8, 0, 2, -1, [1, 0], 0.1).concat(line(L8, 4, 7, -1, [1, '后面'], 0.1)).concat([
      lbl(960, 330, '自己只能算一次', RED, [0, 0.2], { size: 84, out: [1, 0] }),
      circ(L8, 3, true, [2, '自己'], { glow: [3, '自己'] }), lbl(X(L8, 3), 245, '自己', RED, [2, '自己'], { size: 48 }),
      brace(X(L8, 0) - 46, X(L8, 2) + 46, 455, '前面 3 人', BLUE, [1, '前面']), brace(X(L8, 4) - 46, X(L8, 7) + 46, 455, '后面 4 人', GREEN, [1, '后面']),
      num(760, 610, '3 + 4 + 1 = 8', RED, [3, '三加四'], 84), stamp(1350, 610, '没算自己，加 1', [3, '八人'], { size: 56 }),
      lbl(470, 780, '前 25 人，后 30 人：', INK, [4, 0], { size: 48 }), num(1090, 780, '25 + 30 + 1 = 56', BLUE, [4, '二十五'], 76)
    ])
  })

  /* 9 第二招 你来试 +1 */
  var L9 = { x0: 252, g: 101, y: 440, s: 80 }
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('你来试：小华前面有 6 人，后面有 8 人，', '你来试：小华前面有六人，后面有八人，', Q),
      B('这一队一共有几人？', '这一队，一共有几人？', Q5),
      B('6 人、8 人都是别人，还要加上自己：', '六人，八人，都是别人，还要加上自己：'),
      B('6 + 8 + 1 = 15，一共 15 人！', '六加八，再加一，等于十五，一共十五人！', OK)
    ],
    els: [
      { t: 'item', k: 'kid3', x: 370, y: 250, size: 100, at: [0, 0.2], overlapOk: true },
      lbl(1000, 220, '小华前面有 6 人，后面有 8 人', INK, [0, 0.2], { size: 54 }), lbl(1000, 295, '这一队一共有几人？', RED, [1, 0], { size: 52 }),
      slot('a9', 1560, 680, [1, '几人']), think('a9', [1, '几人', 0.6])
    ].concat(line(L9, 0, 5, -1, [2, 0], 0.05)).concat(line(L9, 7, 14, -1, [2, '八人'], 0.05)).concat([
      circ(L9, 6, true, [2, '自己'], { glow: [3, '再加一'] }), brace(X(L9, 0) - 40, X(L9, 5) + 40, 560, '前面 6 人', BLUE, [2, 0]), brace(X(L9, 7) - 40, X(L9, 14) + 40, 560, '后面 8 人', GREEN, [2, '八人']), lbl(X(L9, 6), 530, '自己', RED, [2, '自己'], { size: 42 }),
      num(760, 720, '6 + 8 + 1 = 15', RED, [3, 0], 80), fill('a9', [3, '一共'], '15'), stamp(1560, 830, '一共 15 人', [3, '一共', 0.5], { size: 50 })
    ])
  })

  /* 10 第二招 算了两次 → 减 1 */
  var L10 = { x0: 560, g: 160, y: 370, s: 116 }
  S.push({
    tag: '第二招 | 数了两次',
    beats: [
      B('再看：小红从前数是第 4 个，', '再看：小红从前往后数^，是第四个，', Q),
      B('从后数是第 3 个，一共有几人？', '从后往前数^，是第三个，一共有几人？', { rate: '-6%', pause: 0.4 }),
      B('4 + 3 = 7？可是只有 6 人呀！', '四加三，等于七？可是，明明只有六人呀！', UP),
      B('两头都数到了小红，她算了两次！', '两头，都数^到了小红，她算了两次！'),
      B('多算一次，要减掉：4 + 3 − 1 = 6 人！', '多算了一次，要减掉：四加三，减一，等于六人！', OK)
    ],
    els: kids(L10, 6, 3, 1, [0, 0.2]).concat(ends(L10, 6, [0, 0.2])).concat([
      kid(L10, 3, 1, [0, 0.38], { glow: [3, '小红'], glow2: [3, '两次'] }),
      band(L10, 0, 3, BB, [0, '从前'], -14), band(L10, 3, 5, BR, [1, '从后'], 14),
      num(700, 620, '4 + 3 = 7', GREY, [2, 0], 72), cross(930, 620, [2, '明明'], 84), lbl(1300, 620, '小红算了两次！', RED, [3, '两次'], { size: 58 }),
      num(700, 770, '4 + 3 − 1 = 6', RED, [4, '四加三'], 84), stamp(1330, 770, '算了两次，减 1', [4, '六人'], { size: 56 })
    ]).concat(nums(L10, -110, 0, 3, 1, 1, BLUE, [0, '从前'], 0.25)).concat(nums(L10, 116, 3, 5, 1, -1, RED, [1, '从后'], 0.25))
  })

  /* 11 往哪边走 */
  S.push({
    tag: '第二招 | 往哪边走',
    beats: [
      B('问一共，先看说的是「几人」还是「第几个」：', '问一共有几人，先看题目怎么说：'),
      B('前面有几人，后面有几人：没算自己，加 1；', '前面有几人，后面有几人：没算自己，要加一；'),
      B('从前第几个，从后第几个：算了两次，减 1。', '从前第几个，从后第几个：自己算了两次，要减一。', { pause: 0.5 })
    ],
    els: [
      node(960, 245, 760, '问一共：题目怎么说？', INK, [0, 0.2], { size: 52 }), line2(840, 290, 520, 385, [1, 0]), line2(1080, 290, 1400, 385, [2, 0]),
      node(520, 432, 660, '前面有几人、后面有几人', BLUE, [1, 0], { size: 50 }), node(1400, 432, 660, '从前第几个、从后第几个', RED, [2, 0], { size: 50 }),
      flowArrow(520, 480, 565, [1, '没算']), node(520, 615, 460, '没算自己', BLUE, [1, '没算'], { size: 54 }), flowArrow(1400, 480, 565, [2, '自己算']), node(1400, 615, 460, '自己算了两次', RED, [2, '自己算'], { size: 54 }),
      lbl(520, 770, '前 + 后 + 1', BLUE, [1, '要加'], { size: 76 }), lbl(1400, 770, '前 + 后 − 1', RED, [2, '要减'], { size: 76 })
    ]
  })

  /* 12 第二招 你来试 −1 */
  var L12 = { x0: 366, g: 108, y: 440, s: 84 }
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('你来试：小明从前数第 5 个，从后数第 8 个，', '你来试：小明从前往后数^，是第五个，从后往前数^，是第八个，', Q),
      B('这一排一共有几人？', '这一排，一共有几人？', Q5),
      B('两头都数到了小明，算了两次，要减 1：', '两头，都数^到了小明，算了两次，要减一：'),
      B('5 + 8 − 1 = 12，一共 12 人！', '五加八，减一，等于十二，一共十二人！', OK)
    ],
    els: [
      { t: 'item', k: 'kid0', x: 320, y: 250, size: 100, at: [0, 0.2], overlapOk: true },
      lbl(1010, 220, '小明从前数是第 5 个，从后数是第 8 个', INK, [0, 0.2], { size: 54 }), lbl(1010, 295, '这一排一共有几人？', RED, [1, 0], { size: 52 }),
      slot('a12', 1560, 680, [1, '几人']), think('a12', [1, '几人', 0.6]),
      band(L12, 0, 4, BB, [2, 0.2], -10), band(L12, 4, 11, BR, [2, 0.5], 10)
    ].concat(line(L12, 0, 11, 4, [2, 0], 0.04)).concat([
      brace(X(L12, 0) - 42, X(L12, 4) + 30, 565, '从前数 5 个', BLUE, [2, 0.2]), lbl(X(L12, 7.5), 555, '从后数 8 个', RED, [2, 0.5], { size: 44 }), lbl(X(L12, 4) + 60, 640, '小明算了两次', INK, [2, '两次'], { size: 44 }),
      num(700, 750, '5 + 8 − 1 = 12', RED, [3, 0], 80), fill('a12', [3, '一共'], '12'), stamp(1560, 830, '一共 12 人', [3, '一共', 0.5], { size: 50 })
    ])
  })
  S[S.length - 1].els.forEach(function (e) { if (e.t === 'shp' && e.k === 'dot') e.glow = [2, '小明'] })

  S.push(mapScene(M, 2, '两招都学会了！来个挑战！', '两招都学会了！来个挑战！'))

  /* 14 挑战一：behind */
  var L14 = { x0: 312, g: 100, y: 440, s: 80 }
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('挑战一：一队 14 人，小红从前数第 8 个，', '挑战一：一队一共十四人，小红从前往后数^，是第八个，', Q),
      B('她后面还有几人？', '她后面，还有几人？', Q5),
      B('知道一共几人，用第一招，画圈圈：', '知道一共几人，用第一招，画圈圈：'),
      B('14 − 8 = 6，后面 6 人！', '十四减八，等于六，后面有六人！', OK)
    ],
    els: [
      { t: 'item', k: 'kid1', x: 370, y: 250, size: 100, at: [0, 0.2], overlapOk: true },
      lbl(1000, 220, '一队 14 人，小红从前数是第 8 个', INK, [0, 0.2], { size: 54 }), lbl(1000, 295, '她后面还有几人？', RED, [1, 0], { size: 52 }),
      slot('a14', 1560, 680, [1, '几人']), think('a14', [1, '几人', 0.6]), node(480, 840, 420, '① 画圈圈', BLUE, [2, '第一招'], { size: 48 }),
      band(L14, 0, 7, BB, [2, '画圈圈', 0.6]), band(L14, 8, 13, BR, [3, 0])
    ].concat(line(L14, 0, 13, 7, [2, '画圈圈'], 0.04)).concat([
      brace(X(L14, 0) - 40, X(L14, 7) + 40, 565, '前 8 个，有小红', BLUE, [2, '画圈圈', 0.6]), lbl(X(L14, 10.5), 550, '后面几人？', RED, [3, 0], { size: 44 }),
      num(700, 710, '14 − 8 = 6', RED, [3, 0.1], 80), fill('a14', [3, '后面'], '6'), stamp(1560, 830, '后面 6 人', [3, '后面', 0.5], { size: 50 })
    ])
  })

  /* 15 挑战二：fromboth / both 分清 */
  S.push({
    tag: '挑战 | 加 1 还是减 1？',
    beats: [
      B('挑战二：小华从前数第 9 个，从后数第 6 个，', '挑战二：小华从前往后数^，是第九个，从后往前数^，是第六个，', Q),
      B('一共有几人？加 1 还是减 1？', '一共有几人？加一，还是减一？', Q5),
      B('说的是「第几个」，自己算了两次，减 1：', '说的是第几个，自己算了两次，要减一：'),
      B('9 + 6 − 1 = 14，一共 14 人！', '九加六，减一，等于十四，一共十四人！', OK),
      B('验一验：前面 8 人，后面 5 人，加自己 14！', '验一验：前面八人，后面五人，加上自己，正好十四人！', { pause: 0.8 })
    ],
    els: [
      { t: 'item', k: 'kid3', x: 320, y: 250, size: 100, at: [0, 0.2], overlapOk: true },
      lbl(1010, 220, '小华从前数是第 9 个，从后数是第 6 个', INK, [0, 0.2], { size: 54 }), lbl(1010, 295, '一共有几人？加 1 还是减 1？', RED, [1, 0], { size: 52 }),
      slot('a15', 1560, 680, [1, '几人']), think('a15', [1, '减一', 0.6]),
      band(L14, 0, 8, BB, [2, 0.3], -10), band(L14, 8, 13, BR, [2, 0.6], 10)
    ].concat(line(L14, 0, 13, 8, [2, 0], 0.03)).concat([
      brace(X(L14, 0) - 40, X(L14, 8) + 30, 565, '从前数 9 个', BLUE, [2, 0.3]), lbl(X(L14, 11), 555, '从后数 6 个', RED, [2, 0.6], { size: 44 }), 
      num(660, 710, '9 + 6 − 1 = 14', RED, [3, 0], 80), fill('a15', [3, '一共'], '14'), stamp(1560, 830, '一共 14 人', [3, '一共', 0.5], { size: 50 }), num(660, 835, '8 + 5 + 1 = 14', GREEN, [4, '前面'], 64)
    ])
  })

  /* 16 口诀 */
  S.push({
    tag: '记住口诀',
    beats: [
      B('前面加后面，自己别忘算；', '口诀：前面，加后面，自己，别忘算；', { rate: '-15%' }),
      B('两头都数了，重复减一遍。', '两头，都数^了，重复，减一遍。', { rate: '-15%', pause: 0.6 })
    ],
    els: [
      { t: 'paper', x: 960, y: 480, w: 1300, h: 420, at: 0 },
      { t: 'chant', x: 960, y: 400, s: '前面加后面，自己别忘算；', color: BLUE, size: 76, at: [0, '前面'] },
      { t: 'chant', x: 960, y: 570, s: '两头都数了，重复减一遍。', color: RED, size: 76, at: 1 }
    ]
  })

  /* 17 结尾 */
  S.push({
    tag: '今天学会了',
    beats: [
      B('想一想：一队 12 人，小华从前数第 5 个，', '想一想：一队一共十二人，小华从前往后数^，是第五个，', Q),
      B('从后往前数，她是第几个？', '从后往前数^，她是第几个？', { rate: '-6%', pause: 1 }),
      B('快去练习纸上试试吧！', '快去练习纸上，试试吧！')
    ],
    els: mapEls(M, 0, true).concat(MX.map(function (x) { return check(x + 215, 705, 0, { sfx: false }) })).concat([
      lbl(960, 775, '一队 12 人，小华从前数是第 5 个', BLUE, [0, 0.4], { size: 50, out: [2, 0] }),
      lbl(960, 860, '从后往前数，她是第几个？', INK, [1, 0], { size: 50, out: [2, 0] }),
      { t: 'tape', x: 960, y: 835, s: '快去练习纸上试试吧！', size: 50, at: [2, 0.1] }
    ])
  })

  /* 封面 */
  var LC = { x0: 435, g: 150, y: 590, s: 120 }, LD = { x0: 435, g: 150, y: 715, s: 70 }
  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 105, s: '奥数 · 生活中的数学 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 280, s: '排队问题', size: 150, at: 0 },
      { t: 'txt', x: 960, y: 430, s: '画圈圈 · 自己只能算一次', size: 60, color: RED, font: 'kl', at: 0 }
    ].concat(kids(LC, 8, 3, 0, 0)).concat(line(LD, 0, 7, 3, 0, 0)).concat([lbl(960, 840, '3 + 4 = 7？漏掉了谁？', BLUE, 0, { size: 66 })])
  }
  S.cover.els.forEach(function (e) { e.at = 0 })
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
