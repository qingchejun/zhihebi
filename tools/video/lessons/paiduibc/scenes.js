/* 排队问题（补充）· 讲解视频分镜 v1（2026-12-07，method 三招；对照学而思 1 级第 17 讲好方法 3～6）
 * 开场直接进题。
 * 引入：队伍里两个主角，之间几人？从谁数到谁几人？
 * 第一招 倒过来数：10 人，乐乐从前数第 3 → 后面 10 − 3 = 7 人 → 从后数第 7 + 1 = 8。你来试 12 人第 4 → 9。
 * 第二招 两个人先数两边：11 人，小红从左第 3，小明从右第 4 → 之间 11 − 3 − 4 = 4；从小红数到小明 4 + 2 = 6。
 *   你来试 12 人，从左第 4、从右第 3，从甲数到乙：12 − 7 = 5，5 + 2 = 7。
 * 第三招 两人挨着换成一个主角：天天从前第 5，朵朵从后第 6，朵朵在天天后面一个 → 朵朵从前第 6 → 6 + 6 − 1 = 11。
 *   你来试：小丽从前第 4，小华从后第 5，小华在小丽前面一个 → 小华从前第 3 → 3 + 5 − 1 = 7。
 * 挑战：15 人，乐乐从前第 6，从后数第几 → 第一招，10。
 * 拓展：前第 5、后第 5、之间 3 人 → 13（讲解页 think）。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'
  var BB = 'rgba(63,127,196,0.16)', BO = 'rgba(224,154,43,0.22)', BG = 'rgba(61,154,92,0.18)'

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

  var KIDS = [2, 4, 3, 0, 5, 1]
  /* 一队小朋友：N 人，stars = {下标: 名字}；返回 {els, xs, size} */
  function queue(N, y, at, o) {
    o = o || {}
    var gap = Math.min(130, 1480 / (N - 1)), size = gap * 0.9, x0 = 960 - gap * (N - 1) / 2, els = [], xs = []
    for (var i = 0; i < N; i++) {
      var x = x0 + i * gap
      xs.push(x)
      var star = o.stars && o.stars[i]
      els.push({ t: 'item', k: 'kid' + KIDS[i % 6], x: x, y: y, size: size, at: o.one ? at : stagger(at, i * 0.05), out: o.out, glow: star ? o.starGlow && o.starGlow[i] : undefined, overlapOk: true })
      if (star) {
        els.push({ t: 'band', x: x, y: y, w: gap * 0.98, h: size * 1.15, color: 'rgba(217,68,58,0.16)', at: at, out: o.out })
        els.push(lbl(x, y - size * 0.82, star, RED, at, { size: 40, out: o.out }))
      }
    }
    if (!o.noEnds) {
      els.push(lbl(x0 - gap * 0.9, y, o.l || '前', GREY, at, { size: 40, out: o.out }))
      els.push(lbl(x0 + gap * (N - 1) + gap * 0.9, y, o.r || '后', GREY, at, { size: 40, out: o.out }))
    }
    return { els: els, xs: xs, gap: gap, size: size, y: y }
  }
  /* 从 a 到 b（下标，含两头）垫一条色带，下面写字 */
  function span(Q, a, b, color, text, tcolor, at, o) {
    o = o || {}
    var x1 = Q.xs[a] - Q.gap / 2, x2 = Q.xs[b] + Q.gap / 2
    return [
      { t: 'band', x: (x1 + x2) / 2, y: Q.y, w: x2 - x1 - 6, h: Q.size * 1.25, color: color, at: at, out: o.out },
      { t: 'brace', x: (x1 + x2) / 2, y: Q.y + Q.size * 0.72, w: x2 - x1 - 10, label: '', color: tcolor, at: at, out: o.out },
      lbl((x1 + x2) / 2, Q.y + Q.size * 0.72 + 70, text, tcolor, at, { size: 44, font: 'kl', out: o.out })
    ]
  }

  var S = []

  /* ---------- 0 开场 ---------- */
  S.push({
    tag: null,
    beats: [
      { sub: '小朋友，你好！', say: '小朋友，你好！', pitch: '+5Hz' },
      { sub: '今天，我们来做难一点的排队问题！', say: '今天，我们来做难一点的排队问题！' }
    ],
    els: [
      { t: 'txt', x: 960, y: 220, s: '奥数 · 生活中的数学', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 350, s: '排队问题（补充）', size: 110, at: [0, 0.2] }
    ].concat(queue(6, 640, [1, '排队'], { noEnds: true }).els)
  })

  /* ---------- 1 引入 ---------- */
  var Q1 = queue(9, 440, 0, { stars: { 2: '小红', 6: '小明' } })
  S.push({
    tag: '先想一想',
    beats: [
      { sub: '这一队有两个主角：小红和小明。', say: '这一队有两个主角：小红和小明。' },
      { sub: '他们之间有几个人？从小红数到小明，一共几个人？', say: '他们之间有几个人？从小红数到小明，一共几个人？', rate: '-6%' },
      { sub: '还有：从前数排第几，换成从后数排第几？', say: '还有：从前数排第几，换成从后数，又排第几？' }
    ],
    els: Q1.els.concat(span(Q1, 3, 5, BG, '之间？', GREEN, [1, '之间'], { out: [1, '从小红'] })).concat(span(Q1, 2, 6, BO, '从小红到小明？', ORANGE, [1, '从小红'], { out: [2, 0] }))
  })

  /* ---------- 2 知识地图 ---------- */
  var MX = [400, 960, 1520], CO = [BLUE, GREEN, ORANGE]
  var SIT = ['一个人，换个方向数', '两个人，知道一共几人', '两人挨着，不知道总数']
  var MV = ['① 倒过来数', '② 先数两边', '③ 换成一个主角']
  var MA = [[0, '一个人'], [0, '两个人'], [0, '挨着']]
  var MB = [[1, '倒过来'], [1, '两边'], [1, '主角']]
  function mapEls(at, lit) {
    var e = [node(960, 210, 460, '排队问题（补充）', INK, at, { size: 44 })]
    MX.forEach(function (x, k) { e.push({ t: 'seg', x1: 960, y1: 252, x2: x, y2: 360, color: GREY, sw: 5, at: lit ? at : MA[k] }) })
    MX.forEach(function (x, k) { e.push(node(x, 405, 500, SIT[k], CO[k], lit ? at : MA[k], { size: 36 })) })
    MX.forEach(function (x, k) { e.push({ t: 'varrow', x: x, y1: 452, y2: 540, color: GREY, at: lit ? at : MB[k] }) })
    MX.forEach(function (x, k) { e.push(node(x, 595, 500, MV[k], CO[k], lit ? at : MB[k], { size: 40 })) })
    return e
  }
  S.push({
    tag: '今天学什么',
    beats: [
      { sub: '一个人换个方向？两个人？两人挨着？', say: '一个人换个方向数？两个人，知道一共几人？还是两人挨着，不知道总数？' },
      { sub: '三招：倒过来数、先数两边、换成一个主角！', say: '三招：倒过来数、先数两边、换成一个主角！' }
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 第一招：倒过来数 ---------- */
  var Q3 = queue(10, 380, 0, { stars: { 2: '乐乐' } })
  S.push({
    tag: '第一招 | 倒过来数',
    beats: [
      { sub: '10 个小朋友排队，乐乐从前往后数排第 3 个。', say: '十个小朋友排队，乐乐从前往后数，排第三个。' },
      { sub: '从后往前数，他排第几？', say: '从后往前数，他排第几？', rate: '-6%' },
      { sub: '第一招：倒过来数。乐乐后面有：10 − 3 = 7 个人。', say: '第一招：倒过来数。乐乐后面有：十减三，等于七个人。' },
      { sub: '从后往前数完这 7 个，下一个就是乐乐：7 + 1 = **8**！', say: '从后往前数完这七个，下一个就是乐乐：七加一，等于八！' },
      { sub: '小心：7 是后面的人数，不是乐乐排第几！', say: '小心：七是乐乐后面的人数，不是乐乐排第几！', pause: 0.6 }
    ],
    els: Q3.els.concat(span(Q3, 0, 2, BB, '第 3 个', BLUE, [0, '第三个'])).concat(span(Q3, 3, 9, BO, '后面 10 − 3 = 7 人', ORANGE, [2, '十减三']))
      .concat([{ t: 'harrow', x1: Q3.xs[9] + 40, x2: Q3.xs[2] - 20, y: 220, color: RED, s: '从后往前数', at: [3, '从后往前'] }])
      .concat([9, 8, 7, 6, 5, 4, 3, 2].map(function (i, k) { return lbl(Q3.xs[i], 470, String(k + 1), RED, [3, '数完', k * 0.22], { font: 'num', size: 40 }) }))
      .concat([{ t: 'stamp', x: 1560, y: 760, s: '第 8 个', color: RED, size: 60, rot: -6, at: [3, '等于八'] }])
  })

  /* ---------- 4 第一招 · 你来试 ---------- */
  var Q4 = queue(12, 400, [0, 0.2], { stars: { 3: '果果' } })
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      { sub: '你来试：12 个小朋友，果果从前数第 4 个，从后数第几？', say: '你来试：十二个小朋友，果果从前往后数排第四个，从后往前数，排第几？想一想。', rate: '-6%', pause: 5 },
      { sub: '后面 12 − 4 = 8 人，再加上果果：8 + 1 = **9**！', say: '果果后面有：十二减四，等于八个人，再加上果果自己：八加一，等于九！', pause: 1 }
    ],
    els: Q4.els.concat([
      { t: 'slot', id: 'q4', x: 1500, y: 650, size: 130, at: [0, '排第几'] },
      lbl(1250, 650, '从后数第', INK, [0, '排第几'], { size: 46 }),
      { t: 'think', x: 760, y: 780, at: [0, '想一想', 0.5], from: 5, pulse: 'q4' }
    ]).concat(span(Q4, 4, 11, BO, '12 − 4 = 8 人', ORANGE, [1, '十二减四'])).concat([fill('q4', [1, '等于九'], '9')])
  })

  /* ---------- 5 第二招：先数两边 ---------- */
  var Q5 = queue(11, 380, 0, { stars: { 2: '小红', 7: '小明' }, l: '左', r: '右' })
  S.push({
    tag: '第二招 | 先数两边',
    beats: [
      { sub: '11 个小朋友：小红从左数第 3，小明从右数第 4。', say: '十一个小朋友站一排：小红从左往右数第三个，小明从右往左数第四个。' },
      { sub: '两个主角，倒过来数不够用了！', say: '两个主角，倒过来数不够用了！', pitch: '+5Hz' },
      { sub: '第二招：先数两边。左边到小红 3 人，右边到小明 4 人，', say: '第二招：先数两边。从左数到小红，三个人；从右数到小明，四个人；' },
      { sub: '11 − 3 − 4 = **4**：两人之间有 4 个人。', say: '十一减三减四，等于四：两人之间，有四个人。' },
      { sub: '问从小红数到小明？两头也算：4 + 2 = **6**！', say: '要是问从小红数到小明呢？两头的人也要算：四加二，等于六！', pause: 1 }
    ],
    els: Q5.els.concat(span(Q5, 0, 2, BB, '3 人', BLUE, [2, '三个人'])).concat(span(Q5, 7, 10, BB, '4 人', BLUE, [2, '四个人']))
      .concat(span(Q5, 3, 6, BG, '之间 4 人', GREEN, [3, '等于四'])).concat([
        lbl(960, 720, '11 − 3 − 4 = 4', GREEN, [3, '十一减三'], { font: 'num', size: 56 }),
        lbl(960, 810, '从小红到小明：4 + 2 = 6', RED, [4, '四加二'], { size: 52 })
      ])
  })

  /* ---------- 6 第二招 · 你来试 ---------- */
  var Q6 = queue(12, 380, [0, 0.2], { stars: { 3: '甲', 9: '乙' }, l: '左', r: '右' })
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      { sub: '你来试：12 人，甲左数第 4，乙右数第 3，甲到乙几人？', say: '你来试：十二个人，甲从左数第四个，乙从右数第三个。从甲数到乙，一共几个人？想一想。', rate: '-6%', pause: 5 },
      { sub: '12 − 4 − 3 = 5，两头也算：5 + 2 = **7**！', say: '十二减四减三，等于五，是中间的人；两头也要算：五加二，等于七！', pause: 1 }
    ],
    els: Q6.els.concat([
      { t: 'slot', id: 'q6', x: 1500, y: 680, size: 130, at: [0, '几个人'] },
      { t: 'think', x: 760, y: 780, at: [0, '想一想', 0.5], from: 5, pulse: 'q6' }
    ]).concat(span(Q6, 3, 9, BO, '甲到乙 7 人', ORANGE, [1, '等于七'])).concat([fill('q6', [1, '等于七'], '7')])
  })

  /* ---------- 7 第三招：换成一个主角 ---------- */
  var Q7 = queue(11, 380, 0, { stars: { 4: '天天', 5: '朵朵' } })
  S.push({
    tag: '第三招 | 换成一个主角',
    beats: [
      { sub: '天天从前数第 5，朵朵从后数第 6，朵朵在天天后面一个。', say: '天天从前往后数第五个，朵朵从后往前数第六个，朵朵就站在天天后面一个。' },
      { sub: '一共几个人？不知道总数，两个人又不是同一个！', say: '一共几个人？不知道总数，两个人又不是同一个！', pitch: '+5Hz' },
      { sub: '第三招：换成一个主角。朵朵从前数第 5 + 1 = 6 个。', say: '第三招：换成一个主角。朵朵在天天后面一个，从前数，朵朵是第六个。' },
      { sub: '朵朵从前数第 6、从后数第 6：6 + 6 − 1 = **11**！', say: '朵朵从前数第六、从后数第六，朵朵数了两次：六加六减一，等于十一！' },
      { sub: '小心：5 + 6 − 1 不对，数到的不是同一个人。', say: '小心：五加六减一不对，数到的不是同一个人。', pause: 0.6 }
    ],
    els: Q7.els.concat(span(Q7, 0, 4, BB, '从前数第 5', BLUE, [0, '第五个'], { out: [2, '第三招'] })).concat(span(Q7, 5, 10, BO, '从后数第 6', ORANGE, [0, '第六个']))
      .concat(span(Q7, 0, 5, BB, '从前数第 6', BLUE, [2, '是第六'])).concat([
        lbl(960, 720, '6 + 6 − 1 = 11', RED, [3, '六加六'], { font: 'num', size: 60 }),
        lbl(960, 810, '5 + 6 − 1 ✗', ORANGE, [4, '不对'], { font: 'num', size: 50 })
      ])
  })

  /* ---------- 8 第三招 · 你来试 ---------- */
  var Q8 = queue(7, 380, [0, 0.2], { stars: { 2: '小华', 3: '小丽' } })
  S.push({
    tag: '第三招 | 你来试',
    beats: [
      { sub: '你来试：小丽前数第 4，小华后数第 5，小华在她前面。', say: '你来试：小丽从前往后数第四个，小华从后往前数第五个，小华站在小丽前面一个。一共几个人？想一想。', rate: '-6%', pause: 5 },
      { sub: '小华从前数第 3：3 + 5 − 1 = **7**！', say: '小华在小丽前面一个，从前数是第三个：三加五减一，等于七！', pause: 1 }
    ],
    els: Q8.els.concat([
      { t: 'slot', id: 'q8', x: 1500, y: 700, size: 130, at: [0, '几个人'] },
      lbl(1250, 700, '一共', INK, [0, '几个人'], { size: 46 }),
      { t: 'think', x: 760, y: 780, at: [0, '想一想', 0.5], from: 5, pulse: 'q8' }
    ]).concat(span(Q8, 0, 2, BB, '小华从前第 3', BLUE, [1, '第三个'])).concat([fill('q8', [1, '等于七'], '7')])
  })

  /* ---------- 9 挑战 ---------- */
  var Q9 = queue(15, 380, 0, { stars: { 5: '乐乐' } })
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      { sub: '挑战：15 个小朋友，乐乐从前数第 6 个，从后数第几？', say: '挑战：十五个小朋友，乐乐从前往后数第六个，从后往前数排第几？', rate: '-6%' },
      { sub: '这次用哪一招？想一想。', say: '这次，用哪一招？想一想。', pause: 5 },
      { sub: '一个人换个方向，第一招：后面 15 − 6 = 9 人，', say: '一个人换个方向数，用第一招：乐乐后面有十五减六，等于九个人，' },
      { sub: '再加上乐乐：9 + 1 = **10**！', say: '再加上乐乐自己：九加一，等于十！', pause: 1 }
    ],
    els: Q9.els.concat([
      { t: 'slot', id: 'q9', x: 1500, y: 680, size: 130, at: [0, '排第几'] },
      lbl(1250, 680, '从后数第', INK, [0, '排第几'], { size: 46 }),
      { t: 'think', x: 760, y: 780, at: [1, '想一想', 0.5], from: 5, pulse: 'q9', out: [2, 0] }
    ]).concat(span(Q9, 6, 14, BO, '15 − 6 = 9 人', ORANGE, [2, '等于九'])).concat([fill('q9', [3, '等于十'], '10')])
  })

  /* ---------- 10 口诀 ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      { sub: '记住这句口诀：', say: '记住这句口诀：' },
      { sub: '倒着数，后面加自己；', say: '倒着数，后面加自己；', rate: '-15%' },
      { sub: '两人之间不算俩，从谁到谁加上俩；', say: '两人之间不算俩，从谁到谁加上俩；', rate: '-15%' },
      { sub: '两人挨着换一个，两头一数减去一。', say: '两人挨着换一个，两头一数减去一。', rate: '-15%' }
    ],
    els: [
      { t: 'paper', x: 960, y: 470, w: 1500, h: 480, at: 0 },
      { t: 'chant', x: 960, y: 350, s: '倒着数，后面加自己；', color: BLUE, size: 56, at: 1 },
      { t: 'chant', x: 960, y: 480, s: '两人之间不算俩，从谁到谁加上俩；', color: GREEN, size: 56, at: 2 },
      { t: 'chant', x: 960, y: 610, s: '两人挨着换一个，两头一数减去一。', color: RED, size: 56, at: 3 }
    ]
  })

  /* ---------- 11 结尾 + 拓展 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      { sub: '三招：倒过来数、先数两边、换成一个主角。', say: '今天学会了三招：倒过来数、先数两边、换成一个主角。' },
      { sub: '想一想：前数第 5、后数第 5，之间 3 人，一共几人？', say: '想一想：小丽从前数第五个，小萍从后数第五个，小丽在前，两人之间有三个人。这队一共几人？', rate: '-6%', pause: 1 },
      { sub: '快去练习纸上试试吧！', say: '快去练习纸上，试试吧！' }
    ],
    els: mapEls(0, true).map(function (e) { e.out = [1, 0]; return e }).concat([
      lbl(960, 300, '小丽：从前数第 5', BLUE, [1, '小丽'], { size: 52, out: [2, 0] }),
      lbl(960, 390, '小萍：从后数第 5', ORANGE, [1, '小萍'], { size: 52, out: [2, 0] }),
      lbl(960, 480, '两人之间 3 人，一共几人？', RED, [1, '之间'], { size: 52, out: [2, 0] }),
      { t: 'tape', x: 960, y: 700, s: '去练习纸上试试吧！', size: 54, at: [2, '练习纸'] }
    ])
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    var sits = e.slice(4, 7), moves = e.slice(10, 13)
    moves.forEach(function (m, k) {
      if (k === n - 1) m.glow = [0, 0.5]
      if (k >= n) { m.dim = 0; sits[k].dim = 0 }
    })
    for (var k = 0; k < n; k++) e.push({ t: 'check', x: MX[k] + 285, y: 590, at: k === n - 1 ? [0, 0.5] : 0, sfx: k === n - 1 ? undefined : false })
    var say = ['第一招学会了！', '第二招也学会了！', '三招都学会了！来个挑战！'][n - 1]
    return { tag: '排队问题（补充） | 学到哪了', beats: [{ sub: say, say: say, pitch: '+5Hz', pause: 0.3 }], els: e }
  }
  S.splice(9, 0, mapScene(3))
  S.splice(7, 0, mapScene(2))
  S.splice(5, 0, mapScene(1))

  var QC = queue(9, 700, 0, { stars: { 2: '小红', 6: '小明' }, one: true })
  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 生活中的数学 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 280, s: '排队问题（补充）', size: 110, at: 0 },
      { t: 'txt', x: 960, y: 430, s: '两个主角，之间有几人？', size: 58, color: RED, font: 'kl', at: 0 }
    ].concat(QC.els).concat([
      { t: 'txt', x: 960, y: 960, s: '倒过来数 · 先数两边 · 换成一个主角', size: 50, color: GREEN, font: 'kl', at: 0 }
    ])
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
