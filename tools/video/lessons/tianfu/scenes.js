/* 07 巧填算符 · 讲解视频分镜 v1（2026-12-06，课型 method：两招）
 * 引入：5 ○ 3 = 8（8 比 5 大，填 +）。地图：先看大小，一个一个试 / 等号分两边。先认识：加让数变大、减让数变小；等号两边一样大。
 * 第一招：12 ○ 5 ○ 3 = 10（10 比 12 小，得有 −；试 12 − 5 − 3 = 4 太小，换 12 − 5 + 3 = 10 ✓）；你来试 8 ○ 6 ○ 4 = 10（+ −）。
 * 第二招（冲突：等号也藏起来，没有结果可比）：4 ○ 7 ○ 11（最大的 11 自己站一边，4 + 7 = 11）；
 *   小心：3 ○ 9 ○ 6，等号在前面 3 = 9 − 6；你来试 5 ○ 2 ○ 10 ○ 3（5 + 2 = 10 − 3）。
 * 挑战：15 ○ 4 ○ 6 = 5（− −）、3 ○ 2 ○ 11 ○ 12（3 − 2 + 11 = 12）。想一想：1 ○ 2 ○ 3 ○ 4 ○ 8（1 = 2 + 3 + 4 − 8，只问不答）。
 * 每道题都用和出题器一样的规则枚举过：中间不够减的不算，恰好一种填法。
 * 读音：名词「数」（开头的数、最大的数）写 tts「树」；「圈」由 POLY 统一处理。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'

  function lbl(x, y, s, color, at, o) {
    o = o || {}
    return { t: 'txt', id: o.id, x: x, y: y, s: s, size: o.size || 44, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, glow2: o.glow2, overlapOk: true }
  }
  function num(x, y, s, color, at, o) {
    o = o || {}
    o.font = 'num'; o.size = o.size || 96
    return lbl(x, y, s, color || INK, at, o)
  }
  function fill(id, at, val) { return { t: 'fill', id: id, at: at, val: val } }
  function svg(x0, y0, w, h, html, at, o) {
    o = o || {}
    return { t: 'svg', id: o.id, x: x0 + w / 2, y: y0 + h / 2, w: w, h: h, html: html, at: at, out: o.out, glow: o.glow, anim: o.anim, dim: o.dim, draw: o.draw, dur: o.dur, overlapOk: true }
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
  function seg(x1, y1, x2, y2, at, color, o) {
    o = o || {}
    return { t: 'seg', x1: x1, y1: y1, x2: x2, y2: y2, color: color || GREY, sw: o.sw || 6, at: at, out: o.out }
  }
  function cross(x, y, at, o) {
    var html = '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M14 14 L106 106 M106 14 L14 106" fill="none" stroke="' + RED + '" stroke-width="11" stroke-linecap="round"/>'
    return svg(x - 60, y - 60, 120, 120, html, at, { draw: true, dur: 0.5, out: (o || {}).out })
  }
  function stamp(x, y, s, at) { return { t: 'stamp', x: x, y: y, s: s, color: RED, size: 60, rot: -3, at: at } }

  /* 一行算式：tokens 里数字写成字符串，空位写 { slot: id }；step = 每格间距 */
  function expr(tokens, cx, y, step, at, o) {
    o = o || {}
    var x0 = cx - (tokens.length - 1) * step / 2, out = []
    tokens.forEach(function (tk, i) {
      var x = x0 + i * step
      if (typeof tk === 'object') out.push({ t: 'slot', id: tk.slot, x: x, y: y, size: o.slot || 110, at: at })
      else out.push(num(x, y, tk, tk === '=' ? GREY : (o.color || INK), at, { size: o.size || 104, glow: o.glow && o.glow[i] }))
    })
    return out
  }
  function tokX(n, cx, step, i) { return cx - (n - 1) * step / 2 + i * step }

  var S = []

  /* ---------- 0 开场 ---------- */
  S.push({
    tag: null,
    beats: [
      { sub: '小朋友，你好！', say: '小朋友，你好！', pitch: '+5Hz' },
      { sub: '今天学巧填算符：符号藏进圆圈，要你把它找出来。', say: '今天学巧填算符：符号藏进了圆圈里，要你把它找出来。' }
    ],
    els: [
      { t: 'txt', x: 960, y: 200, s: '奥数 · 数与计算', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 330, s: '巧填算符', size: 110, at: [0, 0.2] },
      lbl(960, 560, '+ − = 藏在 ○ 里', GREY, [1, '符号'], { size: 54 })
    ]
  })

  /* ---------- 1 引入：5 ○ 3 = 8 ---------- */
  S.push({
    tag: '先想一想',
    beats: [
      { sub: '5 ○ 3 = 8，圆圈里填什么？', say: '五，圆圈三，等于八：圆圈里填什么？', rate: '-6%' },
      { sub: '8 比 5 大，变大了：填加号！', say: '八比五大，变大了：填加号！', pitch: '+5Hz' },
      { sub: '5 + 3 = 8，对了！', say: '五加三等于八，对了！', pause: 0.8 }
    ],
    els: expr(['5', { slot: 'h1' }, '3', '=', '8'], 960, 340, 170, [0, '五'], { glow: [[1, '比五'], null, null, null, [1, '八比']] }).concat([
      lbl(960, 520, '变大了 → 加', BLUE, [1, '变大'], { size: 56 }),
      fill('h1', [1, '加号'], '+'),
      { t: 'check', x: 1400, y: 340, at: [2, '对了'] }
    ])
  })

  /* ---------- 2 地图 ---------- */
  var MX = [560, 1360]
  function mapEls(at, lit) {
    return [
      node(960, 200, 400, '巧填算符', INK, at, { size: 50 }),
      seg(960, 242, MX[0], 360, lit ? at : [0, '先看'], GREY, { sw: 5 }),
      seg(960, 242, MX[1], 360, lit ? at : [1, '等号'], GREY, { sw: 5 }),
      node(MX[0], 405, 560, '先看大小，一个一个试', BLUE, lit ? at : [0, '先看'], { size: 44 }),
      node(MX[1], 405, 480, '等号分两边', RED, lit ? at : [1, '等号'], { size: 44 }),
      lbl(MX[0], 520, '只填 + 或 −', GREY, lit ? at : [0, '先看'], { size: 42 }),
      lbl(MX[1], 520, '等号也藏起来', GREY, lit ? at : [1, '等号'], { size: 42 })
    ]
  }
  S.push({
    tag: '今天学什么',
    beats: [
      { sub: '今天学两招：先看大小，一个一个试；', say: '今天学两招：先看大小，一个一个试；' },
      { sub: '等号也藏起来时，等号分两边。', say: '等号也藏起来的时候，等号分两边。', pause: 0.5 }
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 先认识 ---------- */
  S.push({
    tag: '先认识',
    beats: [
      { sub: '先认识：加，让数变大；减，让数变小。', say: '先认识：加，让数变大；减，让数变小。', tts: '先认识：加，让树变大；减，让树变小。' },
      { sub: '6 + 2 = 8，变大了；6 − 2 = 4，变小了。', say: '六加二得八，变大了；六减二得四，变小了。' },
      { sub: '等号把算式分成两边，两边要一样大。', say: '等号，把算式分成左右两边，两边要一样大。' },
      { sub: '7 = 3 + 4：左边 7，右边也是 7。', say: '七等于三加四：左边是七，右边也是七。', pause: 0.6 }
    ],
    els: [
      num(560, 260, '6 + 2 = 8', BLUE, [1, '六加二'], { size: 96 }),
      lbl(560, 370, '变大 ↑', BLUE, [1, '变大了'], { size: 48 }),
      num(1360, 260, '6 − 2 = 4', RED, [1, '六减二'], { size: 96 }),
      lbl(1360, 370, '变小 ↓', RED, [1, '变小了'], { size: 48 }),
      num(960, 560, '7 = 3 + 4', INK, [2, '等号'], { size: 110 }),
      lbl(800, 690, '左边 7', ORANGE, [3, '左边'], { size: 48 }),
      lbl(1160, 690, '右边 7', ORANGE, [3, '右边'], { size: 48 })
    ]
  })

  /* ---------- 4 第一招：12 ○ 5 ○ 3 = 10 ---------- */
  var T4 = ['12', { slot: 'a1' }, '5', { slot: 'a2' }, '3', '=', '10']
  S.push({
    tag: '第一招 | 先看大小，一个一个试',
    beats: [
      { sub: '第一招：先看大小，一个一个试。', say: '第一招：先看大小，一个一个试。' },
      { sub: '12 ○ 5 ○ 3 = 10，填什么？', say: '十二、五、三，要等于十，填什么？', rate: '-6%' },
      { sub: '10 比 12 小，变小了：得有减号！', say: '十比十二小，变小了：得有减号！', pitch: '+5Hz' },
      { sub: '试两个减：12 − 5 − 3 = 4，太小了！', say: '先试两个减：十二减五减三，得四，太小了！' },
      { sub: '换一个：12 − 5 + 3 = 10，对了！', say: '换一个：十二减五加三，正好得十，对了！', pitch: '+5Hz', pause: 0.8 },
      { sub: '填完再算一遍：12 − 5 = 7，7 + 3 = 10。', say: '填完再算一遍：十二减五得七，七加三得十。', pause: 0.6 }
    ],
    els: [
      node(1240, 150, 300, '第一招', BLUE, [0, '第一招'], { size: 44 }),
      lbl(1600, 150, '先看大小', BLUE, [0, '先看'], { size: 52 })
    ].concat(expr(T4, 900, 330, 150, [1, '十二'], { glow: [[2, '十二小'], null, null, null, null, null, [2, '十比']] })).concat([
      lbl(1600, 330, '变小 → 有 −', RED, [2, '变小'], { size: 48 }),
      num(620, 520, '12 − 5 − 3 = 4', GREY, [3, '先试'], { size: 72 }),
      cross(1000, 520, [3, '太小'], {}),
      num(620, 650, '12 − 5 + 3 = 10', GREEN, [4, '换一个'], { size: 72 }),
      { t: 'check', x: 1000, y: 650, at: [4, '对了'] },
      fill('a1', [4, '对了'], '−'), fill('a2', [4, '对了'], '+'),
      stamp(1450, 650, '答：− +', [4, '对了']),
      lbl(620, 760, '12 − 5 = 7，7 + 3 = 10 ✓', BLUE, [5, '十二减五得七'], { size: 44 })
    ])
  })

  /* ---------- 5 你来试：8 ○ 6 ○ 4 = 10 ---------- */
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      { sub: '你来试：8 ○ 6 ○ 4 = 10。', say: '你来试：八、六、四，要等于十。', rate: '-6%' },
      { sub: '想一想。', say: '想一想。', pause: 5 },
      { sub: '10 比 8 大，先试加：8 + 6 − 4 = 10！', say: '十比八大，先试加：八加六得十四，再减四，正好是十！', pitch: '+5Hz', pause: 1 }
    ],
    els: expr(['8', { slot: 'b1' }, '6', { slot: 'b2' }, '4', '=', '10'], 960, 380, 160, [0, '八']).concat([
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'b2' },
      fill('b1', [2, '先试加'], '+'), fill('b2', [2, '再减四'], '−'),
      num(960, 590, '8 + 6 = 14，14 − 4 = 10', GREEN, [2, '十四'], { size: 64 })
    ])
  })

  /* ---------- 6 第二招：4 ○ 7 ○ 11 ---------- */
  S.push({
    tag: '第二招 | 等号分两边',
    beats: [
      { sub: '这道：4 ○ 7 ○ 11，等号也藏起来了！', say: '再看这道：四、七、十一，等号也藏起来了！', pitch: '+5Hz' },
      { sub: '没有结果，没法比大小了！', say: '没有结果，没法比大小了！', pitch: '+5Hz' },
      { sub: '第二招：等号分两边，两边要一样大。', say: '第二招：等号分两边，两边要一样大。' },
      { sub: '先看最大的数 11：它常常自己站一边。', say: '先看最大的数，十一：它常常自己站一边。', tts: '先看最大的树，十一：它常常自己站一边。' },
      { sub: '4 + 7 正好是 11：4 + 7 = 11！', say: '四加七，正好是十一：四加七等于十一！', pitch: '+5Hz', pause: 1 }
    ],
    els: [
      node(1240, 150, 300, '第二招', RED, [2, '第二招'], { size: 44 }),
      lbl(1600, 150, '等号分两边', RED, [2, '分两边'], { size: 52 })
    ].concat(expr(['4', { slot: 'c1' }, '7', { slot: 'c2' }, '11'], 900, 360, 170, [0, '四'], { glow: [null, null, null, null, [3, '十一']] })).concat([
      lbl(900, 220, '= 在哪儿？', GREY, [1, '没有结果'], { size: 48 }),
      seg(tokX(5, 900, 170, 3), 430, tokX(5, 900, 170, 3), 560, [4, '正好'], ORANGE, { sw: 5 }),
      lbl(tokX(5, 900, 170, 1), 520, '左边 11', ORANGE, [4, '正好'], { size: 46 }),
      lbl(tokX(5, 900, 170, 4), 520, '右边 11', ORANGE, [4, '正好'], { size: 46 }),
      fill('c1', [4, '加七等于'], '+'), fill('c2', [4, '加七等于'], '='),
      stamp(1450, 680, '答：4 + 7 = 11', [4, '十一！'])
    ])
  })

  /* ---------- 7 小心：等号不一定在最后 ---------- */
  S.push({
    tag: '第二招 | 等号不一定在最后',
    beats: [
      { sub: '再看 3 ○ 9 ○ 6，最大的 9 夹在中间。', say: '再看：三、九、六，最大的九夹在中间。' },
      { sub: '等号放后面？3 + 9 是 12，不是 6。', say: '等号放后面？三加九是十二，不是六。' },
      { sub: '挪到前面：3 = 9 − 6，两边都是 3！', say: '把等号挪到前面：三等于九减六，两边都是三！', pitch: '+5Hz', pause: 0.8 },
      { sub: '小心：等号不一定在最后！', say: '小心：等号不一定在最后！', pitch: '+5Hz', pause: 0.6 }
    ],
    els: expr(['3', { slot: 'd1' }, '9', { slot: 'd2' }, '6'], 900, 330, 170, [0, '三'], { glow: [null, null, [0, '最大的九'], null, null] }).concat([
      num(700, 520, '3 + 9 = 6 ？', GREY, [1, '等号放后面'], { size: 72 }),
      cross(1030, 520, [1, '不是六'], {}),
      fill('d1', [2, '挪到前面'], '='), fill('d2', [2, '九减六'], '−'),
      num(700, 660, '3 = 9 − 6', GREEN, [2, '三等于'], { size: 80 }),
      { t: 'check', x: 1000, y: 660, at: [2, '两边都是'] },
      stamp(1450, 660, '等号可以在前面', [3, '不一定'])
    ])
  })

  /* ---------- 8 你来试：5 ○ 2 ○ 10 ○ 3 ---------- */
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      { sub: '你来试：5 ○ 2 ○ 10 ○ 3，只有一个等号。', say: '你来试：五、二、十、三，只有一个等号。', rate: '-6%' },
      { sub: '想一想。', say: '想一想。', pause: 5 },
      { sub: '5 + 2 = 10 − 3：两边都是 7！', say: '五加二，等于十减三：两边都是七！', pitch: '+5Hz', pause: 1 }
    ],
    els: expr(['5', { slot: 'e1' }, '2', { slot: 'e2' }, '10', { slot: 'e3' }, '3'], 960, 380, 150, [0, '五']).concat([
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'e2' },
      fill('e1', [2, '五加二'], '+'), fill('e2', [2, '等于'], '='), fill('e3', [2, '十减三'], '−'),
      lbl(660, 560, '左边 7', ORANGE, [2, '两边'], { size: 50 }),
      lbl(1260, 560, '右边 7', ORANGE, [2, '两边'], { size: 50 })
    ])
  })

  /* ---------- 9 挑战 ---------- */
  S.push({
    tag: '挑战 | 用哪一招？',
    beats: [
      { sub: '挑战：这两道，各用哪一招？圆圈里填什么？', say: '挑战：这两道，各用哪一招？圆圈里填什么？', rate: '-6%', pause: 5 },
      { sub: '5 比 15 小，两个都减：15 − 4 − 6 = 5！', say: '五比十五小，两个都填减：十五减四减六，得五！' },
      { sub: '12 最大，站一边：3 − 2 + 11 = 12！', say: '十二最大，站一边：三减二加十一，等于十二！', pitch: '+5Hz', pause: 1 }
    ],
    els: expr(['15', { slot: 'f1' }, '4', { slot: 'f2' }, '6', '=', '5'], 640, 250, 120, [0, '挑战'], { size: 80, slot: 90 }).concat(
      expr(['3', { slot: 'g1' }, '2', { slot: 'g2' }, '11', { slot: 'g3' }, '12'], 640, 480, 120, [0, '挑战', 0.3], { size: 80, slot: 90 })
    ).concat([
      { t: 'think', x: 960, y: 790, at: [0, '填什么', 0.3], from: 5, pulse: 'g3' },
      fill('f1', [1, '两个都填减'], '−'), fill('f2', [1, '两个都填减'], '−'),
      node(1520, 250, 440, '先看大小，一个个试', BLUE, [1, '五比'], { size: 36 }),
      fill('g1', [2, '三减二'], '−'), fill('g2', [2, '加十一'], '+'), fill('g3', [2, '等于十二'], '='),
      node(1520, 480, 440, '等号分两边', RED, [2, '站一边'], { size: 36 })
    ])
  })

  /* ---------- 10 口诀 ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      { sub: '记住口诀：比大小，定加减；', say: '记住口诀：比大小，定加减；', rate: '-10%' },
      { sub: '等号分两边，两边一样大；', say: '等号分两边，两边一样大；', rate: '-12%' },
      { sub: '一个一个试，填完再验算。', say: '一个一个试，填完再验算。', rate: '-12%' }
    ],
    els: [
      { t: 'paper', x: 960, y: 450, w: 1400, h: 480, at: 0 },
      { t: 'chant', x: 960, y: 330, s: '比大小，定加减；', color: BLUE, size: 64, at: [0, '比大小'] },
      { t: 'chant', x: 960, y: 460, s: '等号分两边，两边一样大；', color: RED, size: 64, at: 1 },
      { t: 'chant', x: 960, y: 590, s: '一个一个试，填完再验算。', color: GREEN, size: 64, at: 2 }
    ]
  })

  /* ---------- 11 结尾 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      { sub: '学会了两招：先看大小一个个试，等号分两边！', say: '今天学会了两招：先看大小一个一个试，还有等号分两边！' },
      { sub: '想一想：1 ○ 2 ○ 3 ○ 4 ○ 8，等号放哪儿？', say: '想一想：一、二、三、四、八，只有一个等号，该放在哪儿？', rate: '-6%', pause: 1.5 },
      { sub: '快去练习纸上试试吧！', say: '快去练习纸上，试试吧！' }
    ],
    els: mapEls(0, true).concat([
      { t: 'check', x: MX[0] + 320, y: 405, at: 0, sfx: false },
      { t: 'check', x: MX[1] + 280, y: 405, at: 0, sfx: false },
      num(960, 650, '1 ○ 2 ○ 3 ○ 4 ○ 8', INK, [1, '想一想'], { size: 80, out: [2, 0] }),
      { t: 'tape', x: 960, y: 760, s: '去练习纸上试试吧！', size: 50, at: [2, '练习纸'] }
    ])
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    e.slice(3, 5).forEach(function (m, k) {
      if (k === n - 1) m.glow = [0, 0.6]
      if (k >= n) m.dim = 0
    })
    var CX = [MX[0] + 320, MX[1] + 280]
    for (var k = 0; k < n; k++) e.push({ t: 'check', x: CX[k], y: 405, at: k === n - 1 ? [0, 0.6] : 0, sfx: k === n - 1 ? undefined : false })
    var say = ['第一招学会了！可要是，连等号也藏起来了呢？', '两招都学会了！来挑战一下。'][n - 1]
    return { tag: '巧填算符 | 学到哪了', beats: [{ sub: say, say: say, pitch: '+5Hz', pause: 0.4 }], els: e }
  }
  /* 0 开场 1 引入 2 地图 3 先认识 4 第一招 5 你来试 | 6 第二招 7 等号不一定在最后 8 你来试 | 9 挑战 10 口诀 11 结尾 */
  S.splice(9, 0, mapScene(2))
  S.splice(6, 0, mapScene(1))

  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 140, s: '奥数 · 数与计算 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 290, s: '巧填算符', size: 120, at: 0 },
      { t: 'txt', x: 960, y: 440, s: '先看大小 · 等号分两边', size: 60, color: RED, font: 'kl', at: 0 },
      num(960, 640, '4 + 7 = 11', INK, 0, { size: 150 })
    ]
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
