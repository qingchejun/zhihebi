/* 数列找规律 · 讲解视频分镜（2026-12-24 重做，method，两招，招名和口诀照讲解页；三个题型 dengcha / dizeng / jiaoti 都讲）
 * 沿用老版（xulie-3，站长最喜欢的一条）的样子：带数字的石头、相邻的弧线、红蓝两组拆成两排、「有一颗悄悄躲起来了」。
 * 先想一想：2、4、6、（8）、10，第一招开头揭晓。
 * 第一招 相邻比一比：1、4、（7）、10、13、16；你来试（越来越小）13、11、9、7、（5）、3；
 *   每次加的数不一样：1、2、4、7、11、（16），加的数 1、2、3、4 每次多 1，小心不是接着加 4；你来试 3、5、8、（12）、17、23。
 * 第二招 隔项看一看（冲突：−2、+6、−6、+10 乱糟糟）：4、2、8、2、12、2、16、（2）；你来试 4、12、6、12、8、12、（10）、12。
 * 挑战：5、1、8、3、11、5、14、（7）→ 第二招；20、17、14、（11）、8、5 → 第一招。
 * 拓展：lesson.think（20、1、18、3、16、5、？、？），只问不答。
 * 帮手：st() 一颗石头（颜色 g 灰 r 红 b 蓝 q 问号 a / A 答案），row() 一排，hop() 相邻弧线；地图等 helper 来自 tuxing。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'

  /* 一句：say 里「数^」读蜀（动词）、「数~」读树（名词），「挨^」读哀；字幕和锚点不受影响 */
  var RD = { '数^': '蜀', '数~': '树', '挨^': '哀' }
  function B(sub, say, o) {
    var b = { sub: sub, say: say.replace(/[\^~]/g, '') }
    var t = say.replace(/.[\^~]/g, function (m) { if (!RD[m]) throw new Error('没有读音记号 ' + m); return RD[m] })
    if (t !== b.say) b.tts = t
    for (var k in o || {}) b[k] = o[k]
    return b
  }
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
  function svg(x0, y0, w, h, html, at, o) {
    o = o || {}
    return { t: 'svg', id: o.id, x: x0 + w / 2, y: y0 + h / 2, w: w, h: h, html: html, at: at, out: o.out, outDur: o.outDur, draw: o.draw, dur: o.dur, glow: o.glow, glow2: o.glow2, anim: o.anim, dim: o.dim, overlapOk: true, move: o.move, sfx: o.sfx }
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
  function cross(x, y, at, s, o) {
    s = s || 80
    var html = '<g transform="scale(' + s / 80 + ')"><path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M12 12 L68 68 M68 12 L12 68" fill="none" stroke="' + RED + '" stroke-width="10" stroke-linecap="round"/></g>'
    return svg(x - s / 2, y - s / 2, s, s, html, at, { draw: true, dur: 0.35, out: (o || {}).out })
  }
  function stamp(x, y, s, at, o) { return { t: 'stamp', x: x, y: y, s: N(s), color: (o && o.color) || RED, size: (o && o.size) || 56, rot: -4, at: at, out: o && o.out } }
  function check(x, y, at, o) { return { t: 'check', x: x, y: y, at: at, sfx: o && o.sfx, out: o && o.out } }
  function think(id, at) { return { t: 'think', x: 960, y: 790, at: at, from: 5, pulse: id } }

  /* 一颗石头：四种手绘轮廓轮着用；col g 灰 r 红 b 蓝 q 问号（虚线）a / A 答案（红底 / 蓝底，揭晓音效） */
  var ROCK = [
    'M18 26 C30 8 82 6 96 22 C108 36 106 70 92 82 C76 96 34 96 18 82 C4 70 6 40 18 26 Z',
    'M24 20 C42 4 80 10 95 28 C110 48 100 78 84 86 C62 96 28 94 14 76 C4 60 8 34 24 20 Z',
    'M16 34 C24 12 60 6 82 14 C104 24 110 52 98 74 C84 94 46 98 26 86 C8 74 8 54 16 34 Z',
    'M28 14 C52 4 90 12 100 36 C108 60 92 88 66 92 C40 96 14 86 9 60 C6 40 12 22 28 14 Z'
  ]
  var FILL = { g: '#ece4d4', r: '#f6c6c4', b: '#c5dbf2', q: '#fff7f0', a: '#f6c6c4', A: '#c5dbf2' }
  function st(x, y, v, col, at, o) {
    o = o || {}
    var s = o.s || 130, w = s, h = s * 100 / 112, d = ROCK[(o.k || 0) % 4], q = col === 'q', t = q ? '?' : String(v)
    var html = '<svg viewBox="0 0 112 100" width="' + w + '" height="' + h + '" style="overflow:visible"><path d="' + d + '" transform="translate(4,5)" fill="rgba(60,45,30,0.16)"/>' +
      '<path d="' + d + '" fill="' + FILL[col] + '" stroke="' + (q ? RED : INK) + '" stroke-width="4.5"' + (q ? ' stroke-dasharray="12 9"' : '') + '/>' +
      '<text x="55" y="68" font-family="Num" font-weight="700" font-size="' + (t.length > 1 ? 46 : 50) + '" text-anchor="middle" fill="' + (q || col === 'a' || col === 'A' ? RED : INK) + '">' + t + '</text></svg>'
    return svg(x - w / 2, y - h / 2, w, h, html, at, { id: o.id, out: o.out, outDur: o.outDur, glow: o.glow, glow2: o.glow2, anim: o.anim || 'pop', move: o.move, dim: o.dim, sfx: col === 'a' || col === 'A' ? 'reveal' : undefined })
  }
  /* 一排：L = { x0, g, y, s }；vs 里的 null 是问号；o.ans = [值, 锚点] 揭晓；o.gl = { 序号: 锚点 } */
  function X(L, i) { return L.x0 + i * L.g }
  function mid(n, g, y, s) { return { x0: 960 - (n - 1) * g / 2, g: g, y: y, s: s || 130 } }
  function row(L, vs, at, step, o) {
    o = o || {}
    var e = []
    vs.forEach(function (v, i) {
      var p = { s: L.s, k: i, glow: (o.gl || {})[i], out: o.out }
      if (v === null) {
        p.id = o.id; p.out = o.ans ? o.ans[1] : o.out; p.outDur = o.ans ? 0.01 : undefined
        e.push(st(X(L, i), L.y, 0, 'q', add(at, i * step), p))
        if (o.ans) e.push(st(X(L, i), L.y, o.ans[0], o.ansCol || 'a', o.ans[1], { s: L.s, k: i, out: o.out }))
      } else e.push(st(X(L, i), L.y, v, 'g', add(at, i * step), p))
    })
    return e
  }
  /* 从第 i 个跳到第 j 个的弧线，上面写 s */
  function hop(L, i, j, s, at, o) {
    o = o || {}
    return { t: 'arc', x1: X(L, i) + 10, x2: X(L, j) - 8, y: L.y - (o.dy || 102), s: s, color: o.color || RED, dashed: o.dashed, at: at, out: o.out, dim: o.dim, glow: o.glow }
  }
  function below(L, i, s, color, at, o) { o = o || {}; o.size = o.size || 32; return lbl(X(L, i), L.y + 84, s, color, at, o) }

  /* 知识地图 */
  var MX = [540, 1380], MC = [RED, BLUE]
  var M = { name: '数列找规律', w: 460, sit: ['挨着比，看得出规律', '挨着比，乱糟糟'], mov: ['① 相邻比一比', '② 隔项看一看'], kw: [[0, '看得出'], [1, '乱糟糟']], kw2: [[0, '相邻'], [1, '隔项']] }
  function mapEls(at, lit) {
    var e = [node(960, 230, M.w, M.name, INK, at, { size: 52 })], sits = [], movs = []
    for (var i = 0; i < 2; i++) {
      var a = lit ? at : M.kw[i], b = lit ? at : M.kw2[i]
      e.push({ t: 'seg', x1: 960 + (i ? 60 : -60), y1: 275, x2: MX[i], y2: 377, color: GREY, sw: 5, at: a })
      var sn = node(MX[i], 422, 640, M.sit[i], MC[i], a, { size: 50 }); sits.push(sn); e.push(sn)
      e.push({ t: 'varrow', x: MX[i], y1: 470, y2: 560, color: GREY, at: b })
      var mn = node(MX[i], 612, 560, M.mov[i], MC[i], b, { size: 54 }); movs.push(mn); e.push(mn)
    }
    e.sits = sits; e.movs = movs
    return e
  }
  function mapScene(n, sub, say) {
    var e = mapEls(0, true)
    e.movs.forEach(function (m, k) {
      if (k === n - 1) m.glow = [0, '学会', 0.3]
      if (k >= n) { m.dim = 0; e.sits[k].dim = 0 }
    })
    for (var k = 0; k < n; k++) e.push(check(MX[k] + 215, 705, k === n - 1 ? [0, '学会', 0.3] : 0, { sfx: k === n - 1 ? undefined : false }))
    return { tag: M.name + ' | 学到哪了', beats: [B(sub, say, { pitch: '+5Hz', pause: 0.4 })], els: e }
  }
  var Q = { rate: '-6%' }, Q5 = { rate: '-6%', pause: 5 }, UP = { pitch: '+5Hz' }, OK = { pitch: '+5Hz', pause: 1 }
  var S = []

  /* 0 开场 */
  S.push({
    tag: null,
    beats: [B('小朋友，你好！', '小朋友，你好！', UP), B('今天，我们来玩一个找规律的游戏！', '今天，我们来玩一个找规律的游戏！')],
    els: [
      { t: 'txt', x: 960, y: 230, s: '奥数 · 找规律', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 370, s: '数列找规律', size: 130, at: [0, 0.2] }
    ].concat(row(mid(5, 190, 650, 140), [2, 4, 6, 8, 10], [1, 0], 0.18))
  })

  /* 1 先想一想 */
  var L1 = mid(5, 200, 370, 150)
  S.push({
    tag: '先想一想',
    beats: [
      B('石头排好了队：2、4、6、8、10。', '石头排好了队：二，四，六，八，十。'),
      B('可是有一颗，悄悄躲起来了。它是几？', '咦，有一颗，悄悄躲起来了。它是几呢？', { rate: '-6%', pause: 0.8 }),
      B('一串数按顺序排好队，就叫「数列」。', '一串数~，按顺序排好队，就叫，数~列。'),
      B('找到藏着的规律，就知道它是几！', '找到里面藏着的规律，就知道它是几！', UP)
    ],
    els: [2, 4, 6, 8, 10].map(function (v, i) {
      return st(X(L1, i), 370, v, 'g', [0, 0.2 + i * 0.15], { s: 150, k: i, glow: [0, ['二', '四', '六', '八', '十'][i]], out: i === 3 ? [1, '躲起来'] : undefined })
    }).concat([
      st(X(L1, 3), 370, 0, 'q', [1, '躲起来', 0.25], { s: 150, k: 3, glow: [1, '是几'], glow2: [3, '是几'] }),
      { t: 'brace', x: 960, y: 530, w: 960, label: '', color: BLUE, at: [2, 0.2] },
      lbl(960, 620, '按顺序排好队的一串数 → 数列', BLUE, [2, '按顺序'], { size: 60 }),
      lbl(960, 760, '里面藏着一个规律', RED, [3, '规律'], { size: 64 })
    ])
  })

  /* 2 地图 */
  S.push({
    tag: '今天学什么',
    beats: [
      B('挨着比，看得出规律：相邻比一比；', '挨^着比，看得出规律，就相邻比一比；'),
      B('挨着比，乱糟糟：隔项看一看！', '挨^着比，乱糟糟，就隔项看一看！', { pause: 0.4 })
    ],
    els: mapEls(0, false)
  })

  /* 3 第一招：躲起来的是 8 */
  var L3 = mid(5, 200, 420, 150)
  S.push({
    tag: '第一招 | 相邻比一比',
    beats: [
      B('第一招：相邻比一比。', '第一招：相邻比一比。'),
      B('看挨着的两个数，每次多几、少几。', '看挨^着的两个数~，每次多几，少几。'),
      B('2 到 4，多 2；4 到 6，也多 2。', '二到四，多二；四到六，也多二。'),
      B('6 + 2 = 8，躲起来的就是 **8**！', '六加二，等于八，躲起来的，就是八！', OK)
    ],
    els: row(L3, [2, 4, 6, null, 10], [0, 0.2], 0.08, { ans: [8, [3, '等于八']], gl: { 0: [1, '两个'], 1: [1, '两个'] } }).concat([
      lbl((X(L3, 0) + X(L3, 1)) / 2, 262, '多几？少几？', RED, [1, '每次'], { size: 46, out: [2, 0] }),
      hop(L3, 0, 1, '+2', [2, '多二'], { dy: 112 }), hop(L3, 1, 2, '+2', [2, '也多'], { dy: 112 }), hop(L3, 2, 3, '+2', [3, '六加'], { dy: 112, dashed: true }),
      num(960, 620, '6 + 2 = 8', RED, [3, '六加'], 76), stamp(960, 760, '每次多 2', [3, '就是'])
    ])
  })

  /* 4 第一招：1、4、？、10、13、16 */
  var L4 = mid(6, 200, 400, 140)
  S.push({
    tag: '第一招 | 空在中间',
    beats: [
      B('再看这道题，括号空在中间。', '再看这道题，问号在中间，它是几？', Q),
      B('1 到 4，多 3；', '一到四，多三；'),
      B('10 到 13，也多 3；13 到 16，还是多 3。', '十到十三，也多三；十三到十六，还是多三。'),
      B('每次加 3：4 + 3 = **7**！', '每次加三：四加三，等于七！', UP),
      B('验一验：7 + 3 = 10，正好接上！', '验一验：七加三，等于十，正好接上！', { pause: 1 })
    ],
    els: row(L4, [1, 4, null, 10, 13, 16], [0, 0.2], 0.08, { ans: [7, [3, '等于七']], gl: { 1: [3, '四加'], 3: [4, '等于十'] } }).concat([
      hop(L4, 0, 1, '+3', [1, '多三']), hop(L4, 3, 4, '+3', [2, '也多']), hop(L4, 4, 5, '+3', [2, '还是']),
      hop(L4, 1, 2, '+3', [3, '四加'], { dashed: true }), hop(L4, 2, 3, '+3', [4, '七加'], { color: GREEN, dashed: true }),
      num(700, 590, '4 + 3 = 7', RED, [3, '四加'], 72), num(1160, 590, '7 + 3 = 10', GREEN, [4, '七加'], 72), check(1420, 585, [4, '正好']),
      stamp(960, 755, '每次加 3', [3, '每次'])
    ])
  })

  /* 5 你来试：越来越小 */
  var L5 = mid(6, 200, 400, 140)
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('你来试：躲起来的是几？', '你来试：躲起来的是几？', Q5),
      B('越来越小：每次少 2。', '这一串，越来越小：每次少二。'),
      B('7 − 2 = **5**！', '七减二，等于五！', UP),
      B('验一验：5 − 2 = 3，接上了！', '验一验：五减二，等于三，接上了！', { pause: 1 })
    ],
    els: row(L5, [13, 11, 9, 7, null, 3], [0, 0.2], 0.08, { id: 'q5', ans: [5, [2, '等于五']] }).concat([
      think('q5', [0, '是几', 0.5]), lbl(960, 560, '找规律，填一填', GREY, [0, 0.6], { size: 48, out: [1, 0] }),
      hop(L5, 0, 1, '−2', [1, '每次']), hop(L5, 1, 2, '−2', [1, '每次', 0.3]), hop(L5, 2, 3, '−2', [1, '每次', 0.6]),
      hop(L5, 3, 4, '−2', [2, '七减'], { dashed: true }), hop(L5, 4, 5, '−2', [3, '五减'], { color: GREEN, dashed: true }),
      num(700, 590, '7 − 2 = 5', RED, [2, '七减'], 72), num(1160, 590, '5 − 2 = 3', GREEN, [3, '五减'], 72), check(1420, 585, [3, '接上'])
    ])
  })

  /* 6 加的数每次多 1 */
  var L6 = mid(6, 200, 370, 140)
  function plus(i, v, at, o) { /* 加的数，抄到下面排成一排 */
    o = o || {}
    var x = (X(L6, i) + X(L6, i + 1)) / 2
    return num(x, 560, v, o.color || BLUE, at, 70, { move: o.move, glow: o.glow })
  }
  S.push({
    tag: '第一招 | 加的数在变',
    beats: [
      B('这一串，每次多的还一样吗？', '看这一串，每次多的，还一样吗？', Q),
      B('多 1，多 2，多 3，多 4，都不一样！', '多一，多二，多三，多四，都不一样！'),
      B('别急！把加的数排成一排：1、2、3、4。', '别急！把加的数~排成一排：一，二，三，四。'),
      B('每次多 1，下一步就该加 5！', '看，每次多一，下一步，就该加五！', UP),
      B('11 + 5 = **16**！', '十一加五，等于十六！', OK),
      B('小心：不是接着加 4！', '小心：不是接着加四！', { pause: 0.6 })
    ],
    els: row(L6, [1, 2, 4, 7, 11, null], [0, 0.2], 0.08, { ans: [16, [4, '等于十六']] }).concat([
      hop(L6, 0, 1, '+1', [1, '多一']), hop(L6, 1, 2, '+2', [1, '多二']), hop(L6, 2, 3, '+3', [1, '多三']), hop(L6, 3, 4, '+4', [1, '多四']),
      hop(L6, 4, 5, '+5', [3, '加五'], { dashed: true }),
      lbl(235, 565, '加的数', BLUE, [2, '加的'], { size: 48 }),
      plus(0, '1', [2, '一，#2']), plus(1, '2', [2, '二，']), plus(2, '3', [2, '三，']), plus(3, '4', [2, '四']), plus(4, '5', [3, '加五'], { color: RED }),
      stamp(1640, 562, '每次多 1', [3, '每次'], { size: 44 }),
      num(700, 730, '11 + 5 = 16', RED, [4, '十一'], 76),
      num(1230, 730, '11 + 4', GREY, [5, '接着'], 70), cross(1420, 730, [5, '加四'], 84)
    ])
  })

  /* 7 你来试：3、5、8、？、17、23 */
  var L7 = mid(6, 200, 400, 140)
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('你来试：把加的数写下来，想一想。', '你来试：先把加的数~写下来，想一想，问号是几？', Q5),
      B('加 2，加 3，下一步该加 4：', '加二，加三，每次多一，下一步，该加四：'),
      B('8 + 4 = **12**！', '八加四，等于十二！', UP),
      B('验一验：12 + 5 = 17，接上了！', '验一验：十二加五，等于十七，接上了！', { pause: 1 })
    ],
    els: row(L7, [3, 5, 8, null, 17, 23], [0, 0.2], 0.08, { id: 'q7', ans: [12, [2, '等于十二']] }).concat([
      think('q7', [0, '是几', 0.4]), lbl(960, 560, '每次加几？问号是几？', GREY, [0, '写下来'], { size: 48, out: [1, 0] }),
      hop(L7, 0, 1, '+2', [1, '加二']), hop(L7, 1, 2, '+3', [1, '加三']), hop(L7, 2, 3, '+4', [1, '该加'], { dashed: true }), hop(L7, 3, 4, '+5', [3, '加五'], { color: GREEN, dashed: true }),
      hop(L7, 4, 5, '+6', [3, '接上'], { color: GREEN }),
      num(700, 590, '8 + 4 = 12', RED, [2, '八加'], 72), num(1180, 590, '12 + 5 = 17', GREEN, [3, '十二加'], 72), check(1460, 585, [3, '接上'])
    ])
  })

  S.push(mapScene(1, '第一招学会了！挨着比不灵的时候呢？', '第一招学会了！要是，挨^着比也不灵呢？'))

  /* 9 第二招 冲突 */
  var V2 = [4, 2, 8, 2, 12, 2, 16, null], L9 = mid(8, 190, 420, 136)
  S.push({
    tag: '第二招 | 挨着比不灵了',
    beats: [
      B('看这一串，挨着比一比：', '看这一串，挨^着比一比：'),
      B('少 2，多 6，又少 6，又多 10……', '少二，多六，又少六，又多十。'),
      B('乱糟糟的！第一招不灵了！', '哎呀，乱糟糟的！第一招，不灵了！', { pitch: '+5Hz', pause: 0.5 })
    ],
    els: row(L9, V2, [0, 0.2], 0.08).concat([
      hop(L9, 0, 1, '−2', [1, '少二'], { color: GREY }), hop(L9, 1, 2, '+6', [1, '多六'], { color: GREY }), hop(L9, 2, 3, '−6', [1, '又少'], { color: GREY }), hop(L9, 3, 4, '+10', [1, '又多'], { color: GREY }),
      { t: 'mess', x: 760, y: 640, at: [2, '乱糟糟'], overlapOk: true }, lbl(1060, 640, '乱糟糟！', ORANGE, [2, '乱糟糟'], { size: 76 })
    ])
  })

  /* 10 第二招：红蓝两组，拆成两排 */
  var LA = mid(8, 190, 330, 136), R1 = { x0: 620, g: 230, y: 380, s: 136 }, R2 = { x0: 620, g: 230, y: 660, s: 136 }
  var e10 = [], KA = [1, '一，'], KB = [2, '二，'], GO = [3, 0.1]
  V2.forEach(function (v, i) {
    var red = i % 2 === 0, T = red ? R1 : R2, j = Math.floor(i / 2), when = red ? [1, ['一，', '三，', '五，', '七个'][j]] : [2, ['二，', '四，', '六，', '八个'][j]]
    var tx = X(T, j), fx = X(LA, i)
    if (v === null) {
      e10.push(st(tx, T.y, 0, 'q', [0, 0.2 + i * 0.05], { s: 136, k: i, move: [GO, fx - tx, LA.y - T.y], glow: [2, '八个'], glow2: [5, '第八'], out: [5, '填二'], outDur: 0.01 }))
      e10.push(st(tx, T.y, 2, 'A', [5, '填二'], { s: 136, k: i }))
    } else {
      e10.push(st(fx, LA.y, v, 'g', [0, 0.2 + i * 0.05], { s: 136, k: i, out: add(when, 0.15), outDur: 0.15 }))
      e10.push(st(tx, T.y, v, red ? 'r' : 'b', when, { s: 136, k: i, move: [GO, fx - tx, LA.y - T.y], anim: 'fade', glow: when }))
    }
    e10.push(lbl(fx, LA.y + 92, '第 ' + (i + 1) + ' 个', red ? RED : BLUE, when, { size: 34, out: [3, 0] }))
  })
  S.push({
    tag: '第二招 | 隔项看一看',
    beats: [
      B('第二招：隔项看一看，隔一个，看一个。', '第二招：隔项看一看，隔一个，看一个。'),
      B('第 1、3、5、7 个，排成红色组；', '第一，三，五，七个，是红色组；'),
      B('第 2、4、6、8 个，排成蓝色组。', '第二，四，六，八个，是蓝色组。'),
      B('红色组：4、8、12、16，每次多 4。', '分开看！红色组：四，八，十二，十六，每次多四。'),
      B('蓝色组：2、2、2，一直不变！', '蓝色组：二，二，二，一直不变！'),
      B('问号是第 8 个，在蓝色组，填 **2**！', '问号是第八个，在蓝色组，填二！', OK)
    ],
    els: e10.concat([
      lbl(390, 380, '红色组', RED, [3, '红色组'], { size: 54 }), lbl(390, 660, '蓝色组', BLUE, [4, 0], { size: 54 }),
      hop(R1, 0, 1, '+4', [3, '每次']), hop(R1, 1, 2, '+4', [3, '每次', 0.25]), hop(R1, 2, 3, '+4', [3, '每次', 0.5]),
      hop(R2, 0, 1, '', [4, '一直'], { color: BLUE }), hop(R2, 1, 2, '', [4, '一直', 0.25], { color: BLUE }), hop(R2, 2, 3, '', [5, '在蓝'], { color: BLUE, dashed: true }),
      lbl(X(R2, 0.5), 506, '不变', BLUE, [4, '一直'], { size: 42 }), lbl(X(R2, 1.5), 506, '不变', BLUE, [4, '一直', 0.25], { size: 42 }), lbl(X(R2, 2.5), 506, '不变', BLUE, [5, '在蓝'], { size: 42 }),
      stamp(1590, 655, '填 2', [5, '填二', 0.5], { size: 64 })
    ])
  })

  /* 11 小心 */
  var L11 = mid(8, 190, 400, 136)
  S.push({
    tag: '第二招 | 小心',
    beats: [
      B('小心：先数清楚，问号是第几个，', '小心：先数^清楚，问号是第几个，'),
      B('再看它是红色组，还是蓝色组！', '再看它，是红色组，还是蓝色组！'),
      B('别接着 16 加 4，填成 20 啦！', '别看到十六，就接着加四，填成二十啦！', { pause: 0.6 })
    ],
    els: V2.map(function (v, i) { return st(X(L11, i), 400, v, v === null ? 'q' : i % 2 ? 'b' : 'r', [0, 0.2], { s: 136, k: i, glow: v === null ? [0, '第几个'] : i === 6 ? [2, '十六'] : undefined, glow2: v === null ? [1, '蓝色组'] : undefined }) })
      .concat(V2.map(function (v, i) { return num(X(L11, i), 500, String(i + 1), i % 2 ? BLUE : RED, [0, '数清', i * 0.14], 44) }))
      .concat([lbl(960, 600, '问号是第 8 个 → 蓝色组', BLUE, [1, '蓝色组'], { size: 60 }), num(880, 750, '16 + 4 = 20', GREY, [2, '接着'], 70), cross(1170, 750, [2, '填成'], 84)])
  })

  /* 单排分组：两组涂色、弧线跨过去；cols 从哪个锚点开始 */
  function two(L, vs, ra, ba, qa) {
    return vs.map(function (v, i) {
      if (v === null) return null
      return st(X(L, i), L.y, v, i % 2 ? 'b' : 'r', add(i % 2 ? ba : ra, Math.floor(i / 2) * 0.12), { s: L.s, k: i, anim: 'fade' })
    }).filter(Boolean)
  }

  /* 12 你来试：4、12、6、12、8、12、？、12 */
  var V12 = [4, 12, 6, 12, 8, 12, null, 12], L12 = mid(8, 190, 400, 136)
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('你来试：隔一个看一个，问号是几？', '你来试：隔一个，看一个，问号是几？', Q5),
      B('蓝色组：全是 12，一直不变；', '蓝色组：全是十二，一直不变；'),
      B('红色组：4、6、8，每次多 2。', '红色组：四，六，八，每次多二。'),
      B('问号是第 7 个，红色组：8 + 2 = **10**！', '问号是第七个，在红色组：八加二，等于十！', OK)
    ],
    els: row(L12, V12, [0, 0.2], 0.06, { id: 'q12', ans: [10, [3, '等于十']] }).concat(two(L12, V12, [2, 0], [1, 0])).concat([
      think('q12', [0, '是几', 0.5]),
      below(L12, 1, '不变', BLUE, [1, '一直'], { size: 40 }), below(L12, 3, '不变', BLUE, [1, '一直', 0.15], { size: 40 }), below(L12, 5, '不变', BLUE, [1, '一直', 0.3], { size: 40 }), below(L12, 7, '不变', BLUE, [1, '一直', 0.45], { size: 40 }),
      hop(L12, 0, 2, '+2', [2, '每次']), hop(L12, 2, 4, '+2', [2, '每次', 0.3]), hop(L12, 4, 6, '+2', [3, '八加'], { dashed: true }),
      below(L12, 6, '第 7 个', RED, [3, '第七'], { size: 40 }), num(960, 610, '8 + 2 = 10', RED, [3, '八加'], 76)
    ])
  })

  S.push(mapScene(2, '两招都学会了！来个挑战！', '两招都学会了！来个挑战！'))

  /* 14 挑战一：两组都在变 */
  var V14 = [5, 1, 8, 3, 11, 5, 14, null], L14 = mid(8, 190, 460, 136)
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('挑战一：问号是几？用哪一招？', '挑战一：问号是几？用哪一招？', Q5),
      B('挨着比，乱糟糟，用第二招，隔项看：', '挨^着比，乱糟糟，用第二招，隔项看一看：'),
      B('问号是第 8 个，看蓝色组：1、3、5。', '问号是第八个，只看蓝色组：一，三，五。'),
      B('每次多 2：5 + 2 = **7**！', '每次多二：五加二，等于七！', OK)
    ],
    els: row(L14, V14, [0, 0.2], 0.06, { id: 'q14', ans: [7, [3, '等于七']], ansCol: 'A' }).concat(two(L14, V14, [1, '第二招'], [1, '第二招', 0.4])).concat([
      think('q14', [0, '哪一招', 0.5]), node(960, 215, 420, '② 隔项看一看', BLUE, [1, '第二招'], { size: 48 }),
      below(L14, 7, '第 8 个', BLUE, [2, '第八'], { size: 40 }),
      hop(L14, 1, 3, '+2', [3, 0], { color: BLUE }), hop(L14, 3, 5, '+2', [3, 0.25], { color: BLUE }), hop(L14, 5, 7, '+2', [3, '五加'], { color: BLUE, dashed: true }),
      num(960, 660, '5 + 2 = 7', RED, [3, '五加'], 76)
    ])
  })

  /* 15 挑战二 */
  var L15 = mid(6, 200, 460, 140)
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('挑战二：这回呢？', '挑战二：这回呢？问号是几？', Q5),
      B('用第一招，相邻比：每次少 3。', '用第一招，相邻比一比：每次少三。'),
      B('14 − 3 = 11，11 − 3 = 8，对啦！', '十四减三，等于十一；十一减三，等于八，接上了！', OK)
    ],
    els: row(L15, [20, 17, 14, null, 8, 5], [0, 0.2], 0.08, { id: 'q15', ans: [11, [2, '等于十一']] }).concat([
      think('q15', [0, '是几', 0.4]), node(960, 215, 420, '① 相邻比一比', RED, [1, '第一招'], { size: 48 }),
      hop(L15, 0, 1, '−3', [1, '每次']), hop(L15, 1, 2, '−3', [1, '每次', 0.3]), hop(L15, 4, 5, '−3', [1, '每次', 0.6]), hop(L15, 2, 3, '−3', [2, '十四'], { dashed: true }), hop(L15, 3, 4, '−3', [2, '十一减'], { color: GREEN, dashed: true }),
      num(680, 650, '14 − 3 = 11', RED, [2, '十四'], 72), num(1180, 650, '11 − 3 = 8', GREEN, [2, '十一减'], 72), check(1450, 645, [2, '接上'])
    ])
  })

  /* 16 口诀 */
  S.push({
    tag: '记住口诀',
    beats: [
      B('相邻比一比，隔项看一看；', '口诀：相邻比一比，隔项看一看；', { rate: '-15%' }),
      B('找准变化数，填完再验算。', '找准变化数~，填完，再验算。', { rate: '-15%', pause: 0.6 })
    ],
    els: [
      { t: 'paper', x: 960, y: 480, w: 1400, h: 420, at: 0 },
      { t: 'chant', x: 960, y: 400, s: '相邻比一比，隔项看一看；', color: RED, size: 78, at: [0, '相邻'] },
      { t: 'chant', x: 960, y: 570, s: '找准变化数，填完再验算。', color: BLUE, size: 78, at: 1 }
    ]
  })

  /* 17 结尾 */
  var L17 = mid(8, 150, 790, 104)
  S.push({
    tag: '今天学会了',
    beats: [
      B('想一想：这一串，躲起来两颗，各是几？', '想一想：这一串，躲起来两颗，各是几呢？', { rate: '-6%', pause: 1.5 }),
      B('快去练习纸上试试吧！', '快去练习纸上，试试吧！')
    ],
    els: mapEls(0, true).concat(MX.map(function (x) { return check(x + 215, 705, 0, { sfx: false }) }))
      .concat(row(L17, [20, 1, 18, 3, 16, 5, null, null], [0, 0.3], 0.06, { out: [1, 0] }))
      .concat([{ t: 'tape', x: 960, y: 800, s: '快去练习纸上试试吧！', size: 54, at: [1, 0.1] }])
  })

  /* 封面 */
  var LC = mid(6, 200, 620, 150)
  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 105, s: '奥数 · 找规律 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 270, s: '数列找规律', size: 150, at: 0 },
      { t: 'txt', x: 960, y: 420, s: '躲起来的是几？', size: 66, color: RED, font: 'kl', at: 0 }
    ].concat(row(LC, [1, 4, null, 10, 13, 16], 0, 0)).concat([
      hop(LC, 0, 1, '+3', 0, { dy: 108 }), hop(LC, 3, 4, '+3', 0, { dy: 108 }), hop(LC, 4, 5, '+3', 0, { dy: 108 }),
      lbl(960, 820, '相邻比一比 · 隔项看一看', GREEN, 0, { size: 62 })
    ])
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
