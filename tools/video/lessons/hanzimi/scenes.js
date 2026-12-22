/* 一下 12 汉字数字谜 · 讲解视频分镜 v1（2026-12-22，method 三招；拆题笔记 docs/xes-2ji/12-汉字数字谜.md）
 * 先想一想：2水 + 水城 = 81，相同的字相同的数、不同的字不同的数 → 第一招揭晓（25 + 56）。
 * 第一招 从知道得多的数位入手：先看十位，没进位 / 进了位两种都试；狂狂 − 4欢 = 8（讲解页 pitfall）→ 5、7；你来试 美7 + 2美 = 丽3 → 6、9。
 * 第二招 看奇偶（冲突：上面全是字母）：AB + AB = 58 → 29；ABC + ABC = 768 → 384；你来试 AB + AB = 94 → 47；三个相加 AB × 3 = 84 → 28（进 2，讲「三个相加」，不写乘法）。
 * 第三招 先化简、定范围（冲突：变成横式）：数 + 学 + 花 + 花 = 花 + 园（0～3）→ 3；小 + 朋 + 友 = 真棒（1、3、4、5、8）→ 15；你来试 我 + 爱 + 读 + 读 = 读 + 书（0、2、3、5）→ 5。
 * 挑战：红花 + 红花 = 156 → 78（汉字也用第二招）。拓展：lesson.think（爱学习三个相加 = 975，只问不答）。
 * 竖式用出题器 _test.solve 核过，横式另外穷举过，问的字都只有一个答案。
 * 帮手：VS() 竖式，汉字 / 字母画成方牌，o.v = { 水: [锚点, 5] } 一到时间，所有一样的牌一起翻成数；eq() 横式同理；carry() 进位；band() 数位竖条。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'

  /* 读音：这一课的「数」全是名词 → 树；「得」全是 dé → 德；锚点关键词避开这两个字 */
  function rd(s) { return s.replace(/奇数/g, '基树').replace(/偶数/g, '偶树').replace(/奇(?!怪)/g, '基').replace(/数/g, '树').replace(/得/g, '德').replace(/倒过来/g, '到过来') }
  function B(sub, say, o) {
    var b = { sub: sub, say: say }
    if (o) Object.keys(o).forEach(function (k) { b[k] = o[k] })
    if (/[数得奇倒]/.test(say)) b.tts = rd(say)
    return b
  }
  /* 文字里的 □ 画成红色小方框；手写体里的数字换 Num 字体（KL 的 0 像方框） */
  var BX = '<span style="display:inline-block;width:.74em;height:.74em;border:.08em dashed #d9443a;border-radius:.14em;vertical-align:-.1em;margin:0 .06em;box-sizing:border-box"></span>'
  function N0(s) { return String(s).replace(/\d+/g, '<span style="font-family:Num;font-weight:700;font-size:.92em">$&</span>') }
  function lbl(x, y, s, color, at, o) {
    o = o || {}
    if (!o.font || o.font === 'kl') s = N0(s)
    return { t: 'txt', id: o.id, x: x, y: y, s: String(s).replace(/□/g, BX), size: o.size || 44, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, glow2: o.glow2, dim: o.dim, move: o.move, overlapOk: true }
  }
  function w(x, y, s, color, at, o) { o = o || {}; o.font = 'num'; o.size = o.size || 60; return lbl(x, y, s, color, at, o) }
  function fill(id, at, val) { return { t: 'fill', id: id, at: at, val: val } }
  function svgc(cx, cy, W, H, html, at, o) {
    o = o || {}
    return { t: 'svg', id: o.id, x: cx, y: cy, w: W, h: H, html: html, at: at, out: o.out, glow: o.glow, glow2: o.glow2, anim: o.anim, dim: o.dim, move: o.move, draw: o.draw, dur: o.dur, overlapOk: true }
  }
  function node(cx, cy, W, text, color, at, o) {
    o = o || {}
    var fs = o.size || 42, h = fs + 34
    var html = '<rect x="3" y="3" width="' + (W - 6) + '" height="' + (h - 6) + '" rx="14" fill="#fffaf0" stroke="' + color + '" stroke-width="4"/>' +
      '<text x="' + W / 2 + '" y="' + (h / 2 + fs * 0.36) + '" font-family="KL" font-size="' + fs + '" text-anchor="middle" fill="' + INK + '">' + text.replace(/\d+/g, '<tspan font-family="Num" font-weight="700">$&</tspan>') + '</text>'
    var e = svgc(cx, cy, W, h, html, at, { out: o.out, glow: o.glow, anim: 'pop', dim: o.dim })
    e.overlapOk = false
    return e
  }
  function va(x, y1, y2, at, o) { return { t: 'varrow', x: x, y1: y1, y2: y2, color: GREY, at: at, out: (o || {}).out } }
  function ln(x1, y1, x2, y2, at, o) { o = o || {}; return { t: 'seg', x1: x1, y1: y1, x2: x2, y2: y2, color: o.color || GREY, sw: o.sw || 5, at: at, out: o.out } }
  function cross(x, y, at, o) { return svgc(x, y, 80, 80, '<path d="M10 10L70 70M70 10L10 70" stroke="' + RED + '" stroke-width="10" stroke-linecap="round"/>', at, { anim: 'pop', out: (o || {}).out }) }
  function think(id, at) { return { t: 'think', x: 960, y: 790, at: at, from: 5, pulse: id } }
  function stamp(x, y, s, at, o) { o = o || {}; return { t: 'stamp', x: x, y: y, s: N0(s), color: o.color || RED, size: o.size || 60, rot: -5, at: at, out: o.out } }
  function check(x, y, at, sfx) { return { t: 'check', x: x, y: y, at: at, sfx: sfx } }
  function box(cx, cy, W, H, color, at, o) { return svgc(cx, cy, W, H, '<rect x="4" y="4" width="' + (W - 8) + '" height="' + (H - 8) + '" rx="20" fill="none" stroke="' + color + '" stroke-width="6" stroke-dasharray="16 11"/>', at, o) }
  var ONES = 'rgba(63,127,196,0.16)', TENS = 'rgba(217,68,58,0.13)', HUND = 'rgba(61,154,92,0.16)'
  var _rd = rd
  rd = function (s) { return _rd(s.replace(/知道得多/g, '知道的多').replace(/只差/g, '只岔')) }

  /* 方牌颜色 */
  var PAL = { b: ['#cfe0f2', BLUE], o: ['#fbe3b5', ORANGE], g: ['#d3ead2', GREEN], p: ['#e3d6f3', '#8a5cc4'], r: ['#f6d3cf', RED] }, HAN = {}
  ;[['水狂美A数小我红爱', 'b'], ['城欢丽B朋爱', 'o'], ['C花友读习', 'g'], ['园真书', 'r'], ['棒学', 'p']].forEach(function (q) { q[0].split('').forEach(function (c) { HAN[c] = PAL[q[1]] }) })
  function face(c, s, n) {
    var num = n !== undefined || /[A-Z]/.test(c)
    return '<rect x="' + s * 0.04 + '" y="' + s * 0.04 + '" width="' + s * 0.92 + '" height="' + s * 0.92 + '" rx="' + s * 0.14 + '" fill="' + HAN[c][0] + '" stroke="' + HAN[c][1] + '" stroke-width="' + Math.max(3, s * 0.05) + '"/>' +
      '<text x="' + s / 2 + '" y="' + s * (n !== undefined ? 0.79 : 0.74) + '" font-family="' + (num ? 'Num' : 'KL') + '" font-weight="' + (num ? 700 : 400) + '" font-size="' + s * (n !== undefined ? 0.82 : 0.66) + '" text-anchor="middle" fill="' + (n !== undefined ? RED : INK) + '">' + (n !== undefined ? n : c) + '</text>'
  }
  /* 一块方牌 + 翻成数的那一面（v = [锚点, 数]） */
  function tile(c, x, y, s, at, v, o) {
    o = o || {}
    var e = [svgc(x, y, s, s, face(c, s), at, { glow: o.glow, glow2: o.glow2, dim: o.dim, anim: 'pop', id: o.id })]
    if (v) e.push(svgc(x, y, s, s, face(c, s, v[1]), v[0], { anim: 'pop', glow: v[2], dim: o.dim }))
    return e
  }
  /* 竖式：最后一行是得数，前面两行或三行 */
  function VS(X, Y, rows, op, o) {
    o = o || {}
    var k = o.k || 1, CW = 120 * k, RH = (rows.length > 3 ? 116 : 130) * k, FS = Math.round(110 * k), n = rows.length, els = []
    var cols = Math.max.apply(null, rows.map(function (r) { return r.length }))
    var S = { X: X, k: k, y0: Y, yb: Y + (n - 2) * RH, yr: Y + (n - 1) * RH + 36 * k, els: els }
    S.cx = function (c) { return X - c * CW }
    if (o.hdr) for (var c = 0; c < cols; c++) els.push(lbl(S.cx(c), Y - 104 * k, ['个位', '十位', '百位'][c], [BLUE, RED, GREEN][c], o.at, { size: Math.round(36 * k), font: 'kai' }))
    rows.forEach(function (r, i) {
      var y = i === n - 1 ? S.yr : Y + i * RH
      r.split('').forEach(function (ch, j) {
        var c = r.length - 1 - j, g = (o.g || {})[i + '-' + c]
        if (/\d/.test(ch)) els.push({ t: 'txt', x: S.cx(c), y: y, s: ch, size: FS, font: 'num', color: INK, at: o.at, glow: g, overlapOk: true })
        else els.push.apply(els, tile(ch, S.cx(c), y, 104 * k, o.at, (o.v || {})[ch], { glow: g }))
      })
    })
    var L = Math.max.apply(null, rows.slice(0, -1).map(function (r) { return r.length }))
    els.push({ t: 'txt', x: X - L * CW, y: S.yb, s: op === '+' ? '+' : '−', size: FS, font: 'num', color: INK, at: o.at, overlapOk: true })
    els.push({ t: 'seg', x1: X - L * CW - 55 * k, y1: S.yb + 72 * k, x2: X + 65 * k, y2: S.yb + 72 * k, color: INK, sw: Math.max(4, Math.round(7 * k)), at: o.at })
    return S
  }
  function carry(S, c, at, s) { return w(S.cx(c) + 60 * S.k, S.yb + 44 * S.k, s || '1', RED, at, { size: Math.round(48 * S.k), glow: [at[0], at[1], 0.2] }) }
  function bdot(S, c, at, o) { return svgc(S.cx(c), S.y0 - 68 * S.k, 30, 30, '<circle cx="15" cy="15" r="11" fill="' + RED + '"/>', at, { anim: 'pop', out: (o || {}).out }) }
  function band(S, c, color, at, out, n) {
    n = n || 1
    return { t: 'band', x: S.cx(c + (n - 1) / 2), y: (S.y0 + S.yr) / 2, w: (120 * n - 6) * S.k, h: S.yr - S.y0 + 134 * S.k, color: color, at: at, out: out }
  }
  /* 横式：spec 空格隔开；k = { 序号: {glow, dim, out} } */
  function eq(cx, y, spec, at, o) {
    o = o || {}
    var a = spec.split(' '), s = o.s || 110, gap = s * 0.98, x0 = cx - (a.length - 1) * gap / 2, e = []
    a.forEach(function (c, i) {
      var q = (o.q || {})[i] || {}, x = x0 + i * gap
      if (HAN[c]) e = e.concat(tile(c, x, y, s, at, (o.v || {})[c], q))
      else e.push(w(x, y - 4, c, INK, at, { size: /\d/.test(c) ? s * 0.9 : s * 0.75, dim: q.dim }))
      if (q.x) e.push(cross(x, y, q.x))
    })
    e.xs = a.map(function (_, i) { return x0 + i * gap })
    return e
  }
  function card(x, y, s, at, o) {
    o = o || {}
    return svgc(x, y, 92, 92, '<rect x="3" y="3" width="86" height="86" rx="12" fill="#fffaf0" stroke="' + INK + '" stroke-width="4"/><text x="46" y="64" font-family="Num" font-weight="700" font-size="54" text-anchor="middle" fill="' + INK + '">' + s + '</text>', at, { glow: o.glow, glow2: o.glow2, dim: o.dim, anim: 'pop' })
  }
  function cards(cx, y, ns, at, q) { return ns.map(function (n, i) { return card(cx + (i - (ns.length - 1) / 2) * 112, y, n, at, (q || {})[n]) }) }
  /* 划掉：一条斜线，字还看得清 */
  function slash(x, y, at) { return svgc(x, y, 130, 130, '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M12 118L118 12" stroke="' + RED + '" stroke-width="9" stroke-linecap="round"/>', at, { draw: true, dur: 0.4 }) }
  /* 「哪个字 = ?」 */
  function ask(cs, x, y, at, id) {
    var e = []
    cs.split('').forEach(function (c, i) { e = e.concat(tile(c, x + i * 116, y, 104, at)) })
    var x2 = x + cs.length * 116
    return e.concat([w(x2 - 20, y - 4, '=', INK, at, { size: 76 }), { t: 'slot', id: id, x: x2 + 110, y: y, size: 150, at: at }])
  }

  var S = [], RX = 1370

  /* ---------- 开场 ---------- */
  S.push({
    tag: null,
    beats: [
      B('小朋友，你好！', '小朋友，你好！', { pitch: '+5Hz' }),
      B('今天，我们来玩汉字数字谜！', '今天，我们来玩，汉字数字谜！')
    ],
    els: [
      { t: 'txt', x: 960, y: 230, s: '奥数 · 数与计算', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 370, s: '汉字数字谜', size: 120, at: [0, 0.2] }
    ].concat(VS(1040, 540, ['2水', '水城', '81'], '+', { k: 0.62, at: [1, '汉字'] }).els)
  })

  /* ---------- 先想一想 ---------- */
  var s1 = VS(560, 320, ['2水', '水城', '81'], '+', { at: 0, hdr: true, g: { '0-0': [3, '两个水'], '1-1': [3, '两个水', 0.3] } })
  S.push({
    tag: '先想一想',
    beats: [
      B('看，竖式里的数字，变成了汉字！', '看，竖式里的数字，变成了汉字！'),
      B('相同的字，代表相同的数字；', '规矩是：相同的字，代表相同的数字；'),
      B('不同的字，代表不同的数字。', '不同的字，代表不同的数字。'),
      B('两个「水」，一定一样。水是几？', '所以，两个水，一定一样。水是几？', { rate: '-6%', pause: 0.6 })
    ],
    els: s1.els.concat(tile('水', 1120, 330, 104, [1, '相同'])).concat(tile('水', 1250, 330, 104, [1, '相同', 0.15])).concat([lbl(1530, 330, '相同的数', BLUE, [1, '相同'], { size: 62 })])
      .concat(tile('水', 1120, 490, 104, [2, '不同'])).concat(tile('城', 1250, 490, 104, [2, '不同', 0.15])).concat([lbl(1530, 490, '不同的数', ORANGE, [2, '不同'], { size: 62 }), lbl(1330, 690, '水 = ？', RED, [3, '水是几'], { size: 90 })])
  })

  /* ---------- 知识地图 ---------- */
  var MX = [370, 960, 1550], MC = [BLUE, RED, GREEN]
  var SIT = ['同一个字出现两次', '相同的数相加', '横式，给了几个数'], MOV = ['① 从知道得多的数位入手', '② 看奇偶', '③ 先化简、定范围']
  function mapEls(at, lit) {
    var e = [node(960, 240, 420, '汉字数字谜', INK, at, { size: 52 })], sits = [], movs = []
    var kw = [[0, '同一'], [1, '相同'], [2, '横式']], kw2 = [[0, '从知道'], [1, '看'], [2, '先化简']]
    for (var i = 0; i < 3; i++) {
      var a = lit ? at : kw[i], b = lit ? at : kw2[i]
      e.push(ln(960, 285, MX[i], 385, a))
      var sn = node(MX[i], 430, 480, SIT[i], MC[i], a, { size: 44 }); sits.push(sn); e.push(sn)
      e.push(va(MX[i], 478, 570, b))
      var mn = node(MX[i], 620, 510, MOV[i], MC[i], b, { size: i ? 48 : 39 }); movs.push(mn); e.push(mn)
    }
    e.sits = sits; e.movs = movs
    return e
  }
  S.push({
    tag: '今天学什么',
    beats: [
      B('同一个字出现两次：从知道得多的数位入手；', '同一个字，出现两次：从知道得多的数位入手；'),
      B('相同的数相加：看奇偶；', '相同的数相加：看奇偶；'),
      B('写成横式：先化简，定范围。', '写成横式：先化简，定范围。', { pause: 0.4 })
    ],
    els: mapEls(0, false)
  })

  /* ---------- 第一招 ---------- */
  var s3 = VS(520, 320, ['2水', '水城', '81'], '+', { at: 0, hdr: true, g: { '0-0': [1, '两个字'], '1-0': [1, '两个字', 0.15], '1-1': [1, '只有一个'] }, v: { '水': [[4, '水等于五'], 5], '城': [[5, '城等于'], 6] } })
  S.push({
    tag: '第一招 | 从知道得多的数位入手',
    beats: [
      B('第一招：从知道得多的数位入手。', '第一招：从知道得多的数位入手。'),
      B('个位两个字不知道，十位只有一个，先看十位！', '个位，有两个字不知道，十位，只有一个，先看十位！'),
      B('要是没进位：2 + 6 = 8，水是 6。', '要是个位没进位：二加六等于八，水是六。'),
      B('可个位 6 + 城 得 1，必须进位，对不上！', '可是个位，六加城，得数的个位是一，必须进位，对不上！', { pitch: '+5Hz' }),
      B('那就是进了位：2 + 5 + 1 = 8，水 = **5**！', '那就是进了位：二加五加一，等于八，水等于五！'),
      B('个位：5 + 6 = 11，城 = **6**。', '个位：五加六，等于十一，城等于六。'),
      B('25 + 56 = 81，对！', '二十五加五十六，等于八十一，对！', { pause: 0.8 })
    ],
    els: [band(s3, 1, TENS, [1, '先看'], [5, 0]), band(s3, 0, ONES, [5, 0.1], [6, 0])].concat(s3.els).concat([
      node(RX, 235, 480, '十位：2 + 水 = 8 ？', INK, [1, '先看']),
      ln(RX - 80, 275, RX - 190, 335, [2, 0]), node(RX - 220, 378, 370, '没进位：水 = 6', GREY, [2, '没进位'], { size: 40 }),
      w(RX - 220, 480, '2 + 6 = 8', GREY, [2, '二加六'], { size: 54 }),
      lbl(RX - 220, 575, '个位 6 + 5 = 11', GREY, [3, '六加城'], { size: 46 }), lbl(RX - 220, 640, '进位了，对不上', RED, [3, '必须'], { size: 46 }), cross(RX - 400, 325, [3, '对不上']),
      ln(RX + 80, 275, RX + 190, 335, [4, 0]), node(RX + 220, 378, 370, '进了位：水 = 5', RED, [4, '进了位'], { size: 40, glow: [4, '水等于'] }),
      w(RX + 220, 480, '2 + 5 + 1 = 8', RED, [4, '二加五'], { size: 54 }), carry(s3, 1, [4, '加一']),
      w(RX + 220, 600, '5 + 6 = 11', BLUE, [5, '五加六'], { size: 58 }),
      stamp(520, 800, '25 + 56 = 81', [6, '二十五'], { size: 52 })
    ])
  })

  var s4 = VS(520, 320, ['狂狂', '4欢', '8'], '−', { at: 0, hdr: true, g: { '0-1': [0, '十位'] }, v: { '狂': [[3, '狂是五'], 5], '欢': [[3, '欢等于'], 7] } })
  S.push({
    tag: '第一招 | 两种都试',
    beats: [
      B('减法也一样，先看十位：', '减法也一样，先看十位：'),
      B('减 4 就没有了：狂是 4，或者被借走 1，是 5。', '减四，就没有了：狂是四；或者，被借走了一，那就是五。'),
      B('狂是 4？4 − 欢 = 8，不够减，对不上！', '狂是四？个位四减欢，等于八，不够减，要借位，对不上！', { pitch: '+5Hz' }),
      B('狂是 5：15 − 7 = 8，欢 = **7**！', '狂是五：个位借来十，十五减七，等于八，欢等于七！'),
      B('55 − 47 = 8。两种都试，才不会错！', '五十五减四十七，等于八，对！两种都试，才不会错！', { pause: 0.8 })
    ],
    els: [band(s4, 1, TENS, [0, '先看'], [3, 0]), band(s4, 0, ONES, [3, '个位'], [4, 0])].concat(s4.els).concat([
      node(RX, 235, 480, '十位：狂 − 4 没有了', INK, [1, 0]),
      ln(RX - 80, 275, RX - 190, 335, [1, '狂是四']), node(RX - 220, 378, 370, '没借位：狂 = 4', GREY, [1, '狂是四'], { size: 40 }),
      ln(RX + 80, 275, RX + 190, 335, [1, '或者']), node(RX + 220, 378, 370, '被借走 1：狂 = 5', RED, [1, '或者'], { size: 40, glow: [3, '狂是五'] }),
      w(RX - 220, 490, '4 − □ = 8 ？', GREY, [2, '个位'], { size: 54 }), lbl(RX - 220, 585, '不够减，对不上', RED, [2, '不够减'], { size: 46 }), cross(RX - 400, 325, [2, '对不上']),
      bdot(s4, 1, [3, '借来']), w(RX + 220, 490, '15 − 7 = 8', RED, [3, '十五'], { size: 58 }), lbl(RX + 220, 585, '欢 = 7', RED, [3, '欢等于'], { size: 54 }),
      stamp(RX, 760, '55 − 47 = 8', [4, '五十五'], { size: 58 })
    ])
  })

  var s5 = VS(540, 320, ['美7', '2美', '丽3'], '+', { at: 0, hdr: true, g: { '1-0': [1, '一个字'] }, v: { '美': [[2, '美等于'], 6], '丽': [[3, '丽等于'], 9] } })
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('你来试：「丽」是几？', '你来试：丽，是几？', { rate: '-6%', pause: 5 }),
      B('个位只有一个字不知道，先看个位！', '个位，只有一个字不知道，先看个位！'),
      B('7 + 6 = 13，美 = 6，进 1。', '七加六，等于十三，美等于六，进一。'),
      B('十位：6 + 2 + 1 = 9，丽 = **9**！', '十位：六加二加一，等于九，丽等于九！', { pause: 1 })
    ],
    els: [band(s5, 0, ONES, [1, '先看'], [3, 0]), band(s5, 1, TENS, [3, 0.1])].concat(s5.els).concat(ask('丽', 1210, 300, 0, 'q5')).concat([
      think('q5', [0, '是几', 0.5]),
      w(RX, 470, '7 + 6 = 13', BLUE, [2, '七加六'], { size: 68 }), carry(s5, 1, [2, '进一']),
      w(RX, 590, '6 + 2 + 1 = 9', RED, [3, '六加二'], { size: 68 }),
      fill('q5', [3, '丽等于', 0.3], '9')
    ])
  })

  /* ---------- 第二招 ---------- */
  var s7 = VS(520, 320, ['AB', 'AB', '58'], '+', { at: 0, hdr: true, g: { '2-1': [3, '十位'] }, v: { B: [[4, 'B等于'], 9], A: [[5, 'A等于'], 2] } })
  S.push({
    tag: '第二招 | 看奇偶',
    beats: [
      B('上面一个数字都没有，怎么办？', '上面，一个数字都没有，怎么办？', { pitch: '+5Hz' }),
      B('第二招：看奇偶。两个数一样，', '第二招：看奇偶。两个加数一样，每一位，都是自己加自己。'),
      B('自己加自己，一定是偶数！', '自己加自己，一定是偶数！'),
      B('可十位的 5 是奇数：个位进了 1！', '可十位的五，是奇数！那一定是，个位进了一！', { pitch: '+5Hz' }),
      B('个位进了位：9 + 9 = 18，B = **9**；', '个位进了位：九加九，等于十八，B等于九；'),
      B('十位：2 + 2 + 1 = 5，A = **2**。', '十位：二加二加一，等于五，A等于二。'),
      B('29 + 29 = 58，对！', '二十九加二十九，等于五十八，对！', { pause: 0.8 })
    ],
    els: [band(s7, 1, TENS, [3, '十位'], [4, 0]), band(s7, 0, ONES, [4, 0.1], [5, 0]), band(s7, 1, TENS, [5, 0.1], [6, 0])].concat(s7.els).concat([
      w(RX, 260, '1 + 1 = 2　　2 + 2 = 4', BLUE, [1, '自己'], { size: 54 }),
      w(RX, 345, '3 + 3 = 6　　4 + 4 = 8', BLUE, [1, '自己', 0.4], { size: 54 }),
      lbl(RX, 440, '自己加自己，一定是偶数', BLUE, [2, 0.1], { size: 54 }),
      lbl(RX, 535, '5 是奇数 → 个位进了 1', RED, [3, '那一定'], { size: 58 }), carry(s7, 1, [3, '进了一']),
      w(RX, 635, '9 + 9 = 18', BLUE, [4, '九加九'], { size: 62 }),
      w(RX, 730, '2 + 2 + 1 = 5', RED, [5, '二加二'], { size: 62 }),
      stamp(520, 800, '29 + 29 = 58', [6, '二十九'], { size: 52 })
    ])
  })

  var s8 = VS(640, 320, ['ABC', 'ABC', '768'], '+', { at: 0, hdr: true, g: { '2-0': [0, '个位'], '2-1': [1, '六是'], '2-2': [3, '七是'] }, v: { C: [[1, 'C等于'], 4], B: [[3, 'B等于'], 8], A: [[4, 'A等于'], 3] } })
  S.push({
    tag: '第二招 | 三位数也一样',
    beats: [
      B('个位是 8：C 可能是 4，也可能是 9。', '三位数也一样。个位是八：C可能是四，也可能是九。'),
      B('看十位：6 是偶数，没进位，C = **4**！', '看十位：六是偶数，没有进位，C等于四！'),
      B('B + B，个位是 6：B 是 3，还是 8？', 'B加B，得数的个位是六：B是三，还是八？'),
      B('看百位：7 是奇数，进了位，B = **8**！', '看百位：七是奇数，进了位，B等于八！'),
      B('3 + 3 + 1 = 7，A = 3：答案是 **384**！', '三加三加一，等于七，A等于三，答案是三百八十四！', { pause: 1 })
    ],
    els: [band(s8, 0, ONES, [0, '个位'], [1, 0]), band(s8, 1, TENS, [1, 0.1], [3, 0]), band(s8, 2, HUND, [3, 0.1])].concat(s8.els).concat([
      w(RX, 250, 'C：4 还是 9 ？', INK, [0, '可能'], { size: 60 }),
      lbl(RX, 345, '十位 6 是偶数：没进位，选 4', BLUE, [1, '六是'], { size: 52 }),
      w(RX, 465, 'B：3 还是 8 ？', INK, [2, '三，'], { size: 60 }),
      lbl(RX, 560, '百位 7 是奇数：进了位，选 8', RED, [3, '七是'], { size: 52 }), carry(s8, 2, [3, '进了位']),
      w(RX, 670, '3 + 3 + 1 = 7', GREEN, [4, '三加三'], { size: 60 }),
      stamp(RX, 790, '答案：384', [4, '答案'], { size: 58 })
    ])
  })

  var s9 = VS(540, 320, ['AB', 'AB', '94'], '+', { at: 0, hdr: true, g: { '2-1': [1, '十位'] }, v: { B: [[2, 'B等于'], 7], A: [[3, 'A等于'], 4] } })
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('你来试：AB 代表的两位数是几？', '你来试：A，B，组成的两位数是几？', { rate: '-6%', pause: 5 }),
      B('十位的 9 是奇数，个位进了 1。', '十位的九，是奇数，个位进了一。'),
      B('7 + 7 = 14，B = 7；', '七加七，等于十四，B等于七；'),
      B('4 + 4 + 1 = 9，A = 4：答案是 **47**！', '四加四加一，等于九，A等于四，答案是四十七！', { pause: 1 })
    ],
    els: [band(s9, 1, TENS, [1, 0.1], [2, 0]), band(s9, 0, ONES, [2, 0.1], [3, 0]), band(s9, 1, TENS, [3, 0.1])].concat(s9.els).concat(ask('AB', 1140, 290, 0, 'q9')).concat([
      think('q9', [0, '是几', 0.5]),
      lbl(RX, 440, '9 是奇数 → 个位进了 1', RED, [1, '十位'], { size: 56 }), carry(s9, 1, [1, '进了一']),
      w(RX, 550, '7 + 7 = 14', BLUE, [2, '七加七'], { size: 64 }),
      w(RX, 650, '4 + 4 + 1 = 9', RED, [3, '四加四'], { size: 64 }),
      fill('q9', [3, '答案'], '47')
    ])
  })

  var s10 = VS(520, 310, ['AB', 'AB', 'AB', '84'], '+', { at: 0, hdr: true, g: { '3-0': [2, '个位'] }, v: { B: [[2, 'B等于'], 8], A: [[3, 'A等于'], 2] } })
  S.push({
    tag: '第二招 | 小心三个相加',
    beats: [
      B('三个一样的数相加呢？', '三个一样的数，相加呢？'),
      B('小心！最大 9 + 9 + 9 = 27，可能会进 2！', '小心！最大，九加九加九，二十七，可能会进二！', { pitch: '+5Hz' }),
      B('个位是 4：8 + 8 + 8 = 24，B = **8**，进 2。', '个位是四：只有八加八加八，二十四，B等于八，进二。'),
      B('十位：2 + 2 + 2 + 2 = 8，A = **2**。', '十位：二加二加二，再加进上来的二，等于八，A等于二。'),
      B('28 + 28 + 28 = 84，对！', '三个二十八相加，等于八十四，对！', { pause: 0.8 })
    ],
    els: [band(s10, 0, ONES, [2, 0.1], [3, 0]), band(s10, 1, TENS, [3, 0.1], [4, 0])].concat(s10.els).concat([
      w(RX, 280, '9 + 9 + 9 = 27', INK, [1, '九加九'], { size: 64 }), lbl(RX, 375, '可能进 1，也可能进 2', RED, [1, '可能'], { size: 54 }),
      w(RX, 500, '8 + 8 + 8 = 24', BLUE, [2, '八加八'], { size: 64 }), carry(s10, 1, [2, '进二'], '2'),
      w(RX, 610, '2 + 2 + 2 + 2 = 8', RED, [3, '二加二'], { size: 64 }),
      stamp(RX, 750, '28 + 28 + 28 = 84', [4, '三个二'], { size: 54 })
    ])
  })

  /* ---------- 第三招 ---------- */
  var e12 = eq(960, 290, '数 + 学 + 花 + 花 = 花 + 园', 0, { s: 110, q: { 4: { glow: [2, '花'] }, 6: { glow: [2, '花', 0.1] }, 8: { glow: [2, '花', 0.2] }, 10: { glow: [1, '园'] } } })
  S.push({
    tag: '第三招 | 先化简、定范围',
    beats: [
      B('横着写的！四个字是 0、1、2、3，各不一样。', '这回横着写！四个字，是零，一，二，三，各不一样。'),
      B('「园」是几？第三招：先化简，定范围。', '园，是几？第三招：先化简，定范围。'),
      B('两边都有「花」，', '你看，等号两边，都有花，'),
      B('一边划掉一个，还是相等！', '一边划掉一个，还是相等！', { pitch: '+5Hz' }),
      B('剩下：数 + 学 + 花 = 园。', '剩下：数，加学，加花，等于园。'),
      B('三个不同的数相加，最小 0 + 1 + 2 = 3，', '三个不同的数加起来，最小，也是零加一加二，等于三，'),
      B('最大的数也才是 3，所以园 = **3**！', '最大的数，也才是三，所以，园等于三！', { pause: 1 })
    ],
    els: e12.concat([slash(e12.xs[4], 290, [3, '划掉']), slash(e12.xs[8], 290, [3, '划掉', 0.3])])
      .concat(cards(960, 420, [0, 1, 2, 3], [0, '零'], { 0: { glow: [5, '零加'] }, 1: { glow: [5, '零加', 0.2] }, 2: { glow: [5, '零加', 0.4] }, 3: { glow: [6, '最大'] } }))
      .concat(eq(960, 570, '数 + 学 + 花 = 园', [4, 0.1], { s: 110, v: { '园': [[6, '园等于'], 3] } }))
      .concat([w(700, 730, '最小：0 + 1 + 2 = 3', BLUE, [5, '最小'], { size: 62 }), stamp(1330, 730, '园 = 3', [6, '园等于'], { size: 68 })])
  })

  var ROW = [[3, '4 + 5 + 8 = 17', 0], [4, '3 + 5 + 8 = 16', 0], [8, '3 + 4 + 5 = 12', 0], [5, '3 + 4 + 8 = 15', 1]], e13 = []
  ROW.forEach(function (r, i) {
    var y = 545 + i * 85, a = r[2] ? [4, '放五'] : [3, ['放三', '放四', '放八'][i]]
    e13.push(lbl(620, y, '个位放 ' + r[0] + '：', r[2] ? RED : GREY, a, { size: 52 }), w(960, y, r[1], r[2] ? RED : GREY, a, { size: 56 }))
    e13.push(r[2] ? check(1230, y, [4, '正好']) : cross(1230, y, [3, '都对不上', i * 0.15]))
  })
  S.push({
    tag: '第三招 | 先定最高位',
    beats: [
      B('三个字相加，等于两位数「真棒」。', '再看这道：小，朋，友，加起来，等于两位数，真棒。'),
      B('最大的三个：4 + 5 + 8 = 17，不到 20，', '最大的三个数，四加五加八，才十七，不到二十，'),
      B('所以十位的「真」一定是 **1**！', '所以，十位的真，一定是一！'),
      B('个位放 3、放 4、放 8，都对不上；', '个位，放三，放四，放八，算一算，都对不上；'),
      B('放 5：3 + 4 + 8 = 15，真棒 = **15**！', '放五：三加四加八，正好十五！真棒，就是十五！', { pause: 1 })
    ],
    els: eq(760, 280, '小 + 朋 + 友 = 真 棒', 0, { s: 110, v: { '真': [[2, '一定'], 1], '棒': [[4, '真棒'], 5] } })
      .concat(cards(760, 420, [1, 3, 4, 5, 8], 0, { 1: { glow: [2, '一定'], dim: [3, 0] }, 4: { glow: [1, '四加'] }, 5: { glow: [1, '四加', 0.2] }, 8: { glow: [1, '四加', 0.4] } }))
      .concat([w(1470, 280, '4 + 5 + 8 = 17', BLUE, [1, '四加'], { size: 54 }), lbl(1470, 370, '不到 20，真 = 1', RED, [2, '一定'], { size: 54 })])
      .concat(e13).concat([stamp(1510, 700, '真棒 = 15', [4, '就是'], { size: 66 })])
  })

  var e14 = eq(960, 290, '我 + 爱 + 读 + 读 = 读 + 书', 0, { s: 110, v: { '书': [[2, '书等于'], 5] } })
  S.push({
    tag: '第三招 | 你来试',
    beats: [
      B('你来试：四个字是 0、2、3、5，书 = ？', '你来试：四个字，是零，二，三，五，书，是几？', { rate: '-6%', pause: 5 }),
      B('两边各划掉一个「读」：我 + 爱 + 读 = 书。', '两边，各划掉一个读，剩下：我，加爱，加读，等于书。'),
      B('最小 0 + 2 + 3 = 5，书 = **5**！', '最小的三个数，零加二加三，等于五，书等于五！', { pause: 1 })
    ],
    els: e14.concat([slash(e14.xs[4], 290, [1, '划掉']), slash(e14.xs[8], 290, [1, '划掉', 0.2])])
      .concat(cards(760, 430, [0, 2, 3, 5], 0, { 0: { glow: [2, '零加'] }, 2: { glow: [2, '零加', 0.2] }, 3: { glow: [2, '零加', 0.4] } }))
      .concat(ask('书', 1240, 440, 0, 'q14')).concat([think('q14', [0, '是几', 0.5])])
      .concat(eq(640, 580, '我 + 爱 + 读 = 书', [1, '剩下'], { s: 100 }))
      .concat([w(640, 720, '0 + 2 + 3 = 5', RED, [2, '零加'], { size: 70 }), fill('q14', [2, '书等于'], '5')])
  })

  /* ---------- 挑战 ---------- */
  var s16 = VS(640, 320, ['红花', '红花', '156'], '+', { at: 0, hdr: true, g: { '2-1': [2, '十位'] }, v: { '花': [[3, '花等于'], 8], '红': [[4, '红等于'], 7] } })
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('挑战：「红花」是几？用哪一招？', '挑战：红花，代表的两位数是几？用哪一招？', { rate: '-6%', pause: 5 }),
      B('两个加数一样！用第二招，看奇偶。', '两个加数一样！用第二招，看奇偶。'),
      B('得数十位的 5 是奇数，个位进了 1；', '得数，十位的五，是奇数，个位进了一；'),
      B('8 + 8 = 16，花 = **8**；', '八加八，等于十六，花等于八；'),
      B('7 + 7 + 1 = 15，红 = **7**：红花 = **78**！', '七加七加一，等于十五，红等于七，红花，就是七十八！', { pause: 1 })
    ],
    els: [band(s16, 1, TENS, [2, 0.1], [3, 0]), band(s16, 0, ONES, [3, 0.1], [4, 0]), band(s16, 1, TENS, [4, 0.1], null, 2)].concat(s16.els).concat(ask('红花', 1180, 290, 0, 'q16')).concat([
      think('q16', [0, '哪一招', 0.5]),
      lbl(1400, 440, '两个加数一样 → 看奇偶', GREEN, [1, '第二招'], { size: 54 }),
      lbl(1400, 535, '5 是奇数 → 个位进了 1', RED, [2, '十位'], { size: 54 }), carry(s16, 1, [2, '进了一']),
      w(1400, 635, '8 + 8 = 16', BLUE, [3, '八加八'], { size: 62 }),
      w(1400, 735, '7 + 7 + 1 = 15', RED, [4, '七加七'], { size: 62 }),
      fill('q16', [4, '就是'], '78')
    ])
  })

  /* ---------- 口诀（讲解页原文） ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      B('记住这句口诀：', '记住这句口诀：'),
      B('相同的字相同的数，先找只差一个字；', '相同的字，相同的数，先找只差一个字；', { rate: '-15%' }),
      B('两数相同和是偶，奇数位上有进位；', '两数相同，和是偶，奇数位上，有进位；', { rate: '-15%' }),
      B('横式两边先划掉，再看大小定范围。', '横式两边先划掉，再看大小定范围。', { rate: '-15%' })
    ],
    els: [
      { t: 'paper', x: 960, y: 490, w: 1500, h: 540, at: 0 },
      { t: 'chant', x: 960, y: 340, s: '相同的字相同的数，先找只差一个字；', color: BLUE, size: 60, at: 1 },
      { t: 'chant', x: 960, y: 485, s: '两数相同和是偶，奇数位上有进位；', color: RED, size: 60, at: 2 },
      { t: 'chant', x: 960, y: 630, s: '横式两边先划掉，再看大小定范围。', color: GREEN, size: 60, at: 3 }
    ]
  })

  /* ---------- 结尾 ---------- */
  function gone(e) { e.out = [1, 0]; return e }
  S.push({
    tag: '今天学会了',
    beats: [
      B('三招都学会了，真棒！', '今天的三招，都学会了，真棒！', { pitch: '+5Hz' }),
      B('想一想：三个「爱学习」相加，等于 975。', '想一想：三个，爱学习，相加，等于九百七十五。', { rate: '-6%' }),
      B('「爱学习」是几？', '爱学习，代表的三位数，是几？', { rate: '-6%', pause: 1.5 }),
      B('快去练习纸上试试吧！', '快去练习纸上，试试吧！')
    ],
    els: mapEls(0, true).map(gone).concat(MX.map(function (x) { return gone(check(x + 262, 565, 0, false)) }))
      .concat(VS(700, 280, ['爱学习', '爱学习', '爱学习', '975'], '+', { at: [1, 0.3], k: 0.95 }).els)
      .concat([lbl(1320, 380, '「爱学习」是几？', RED, [2, 0.1], { size: 72 }), { t: 'tape', x: 1320, y: 620, s: '快去练习纸上试试吧！', size: 56, at: [3, '练习纸'] }])
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    e.movs[n - 1].glow = [0, '学会']
    for (var k = 0; k < 3; k++) {
      if (k >= n) { e.movs[k].dim = 0; e.sits[k].dim = 0 }
      else e.push(check(MX[k] + 262, 565, k === n - 1 ? [0, '学会'] : 0, k === n - 1 ? undefined : false))
    }
    var say = ['第一招学会了！要是上面全是字母呢？', '第二招学会了！要是变成横式呢？', '三招都学会了！来个挑战！'][n - 1]
    return { tag: '汉字数字谜 | 学到哪了', beats: [B(say, say, { pitch: '+5Hz', pause: 0.3 })], els: e }
  }
  function at(tag) { return S.findIndex(function (s) { return s.tag && s.tag.indexOf(tag) === 0 }) }
  S.splice(at('挑战'), 0, mapScene(3))
  S.splice(at('第三招'), 0, mapScene(2))
  S.splice(at('第二招'), 0, mapScene(1))

  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 数与计算 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 275, s: '汉字数字谜', size: 130, at: 0 },
      { t: 'txt', x: 960, y: 415, s: '每个字，都是一个数！', size: 58, color: RED, font: 'kl', at: 0 },
      { t: 'txt', x: 960, y: 930, s: '找线索 · 看奇偶 · 定范围', size: 56, color: GREEN, font: 'kl', at: 0 }
    ].concat(VS(740, 540, ['2水', '水城', '81'], '+', { k: 0.8, at: 0 }).els).concat(VS(1380, 540, ['AB', 'AB', '58'], '+', { k: 0.8, at: 0 }).els)
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
