/* 01 数的大小比较 · 讲解视频分镜 v1（2026-12-06，课型 method：三招）
 * 引入：99 和 100（9 最大 vs 位数多的大）。地图：比两个数 / 比算式 / 巧比。先认识：> <（大嘴巴吃大数）、不大于、不小于。
 * 第一招 比两个数：41 ○ 38（十位 4 > 3），你来试 57 ○ 75；挑一挑：不大于 60（25、60、39、15），你来试不小于 40（40、52、47）。
 * 第二招 比算式（冲突：算式没法看位数）：9 + 5 ○ 13 → 14 > 13，你来试 12 − 4 ○ 9（<）。
 * 第三招 巧比（冲突：都算出来有点累）：37 + 8 ○ 37 + 5（>）；小心减法 45 − 9 ○ 45 − 6（<）；你来试 50 − 7 ○ 50 − 3（<）。
 * 挑战：89 ○ 98（<）、16 − 9 ○ 6（>）、33 + 7 ○ 33 + 9（<）。想一想：3、5、8 摆最大两位数（85，只问不答）。
 * 读音：名词「数」（两个数、位数、大数、两位数）都用 tts 写成「树」，动词「数一数」写成「蜀」。 */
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
    return { t: 'svg', id: o.id, x: x0 + w / 2, y: y0 + h / 2, w: w, h: h, html: html, at: at, out: o.out, glow: o.glow, glow2: o.glow2, anim: o.anim, dim: o.dim, draw: o.draw, dur: o.dur, move: o.move, overlapOk: true }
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
  function harrow(x1, x2, y, at, color) { return { t: 'harrow', x1: x1, x2: x2, y: y, color: color || GREY, at: at } }
  function cross(x, y, at, o) {
    var html = '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M14 14 L106 106 M106 14 L14 106" fill="none" stroke="' + RED + '" stroke-width="11" stroke-linecap="round"/>'
    return svg(x - 60, y - 60, 120, 120, html, at, { draw: true, dur: 0.5, out: (o || {}).out })
  }
  /* 分一分：从 (x, y) 往下分叉，两块写在 (x ± 70, y + 110) */
  function split(x, y, a, b, color, at, atB, o) {
    o = o || {}
    return [
      seg(x, y, x - 60, y + 66, at, color),
      seg(x, y, x + 60, y + 66, at, color),
      num(x - 70, y + 112, a, color, at, { size: 80, glow: o.glowA, glow2: o.glowA2 }),
      num(x + 70, y + 112, b, color, atB || at, { size: 80, glow: o.glowB, glow2: o.glowB2 })
    ]
  }

  /* ---------- 数位格：十位、个位（百位）两行对齐 ---------- */
  var CW = 120
  function digits(x0, y0, str, cols, color, at, o) {
    o = o || {}
    var h = ''
    var pad = cols - str.length
    for (var i = 0; i < cols; i++) {
      var ch = i >= pad ? str[i - pad] : ''
      h += '<rect x="' + (4 + i * CW) + '" y="4" width="' + CW + '" height="' + CW + '" rx="10" fill="#fffaf0" stroke="' + (ch ? INK : GREY) + '" stroke-width="4"' + (ch ? '' : ' stroke-dasharray="12 10"') + '/>'
      if (ch) h += '<text x="' + (4 + i * CW + CW / 2) + '" y="' + (4 + CW * 0.72) + '" font-family="Num" font-weight="700" font-size="86" text-anchor="middle" fill="' + color + '">' + ch + '</text>'
    }
    return svg(x0 - 4, y0 - 4, cols * CW + 8, CW + 8, h, at, { anim: 'pop', out: o.out })
  }
  /* 框住一列（从左数第 col 列），两行一起 */
  function colBox(x0, y0, col, rows, at, color, o) {
    o = o || {}
    var w = CW + 24, h = rows * CW + (rows - 1) * 30 + 24
    var html = '<rect x="4" y="4" width="' + (w - 8) + '" height="' + (h - 8) + '" rx="16" fill="none" stroke="' + color + '" stroke-width="7"/>'
    return svg(x0 + col * CW - 12, y0 - 12, w, h, html, at, { anim: 'pop', out: o.out, glow: o.glow })
  }
  function stamp(x, y, s, at) { return { t: 'stamp', x: x, y: y, s: s, color: RED, size: 60, rot: -3, at: at } }
  function tryScene(tag, ask, askSay, stemEls, slotId, ansAt, reveal, ansVal, revealEls) {
    return {
      tag: tag,
      beats: [
        { sub: ask, say: askSay, rate: '-6%' },
        { sub: '想一想。', say: '想一想。', pause: 5 },
        reveal
      ],
      els: stemEls.concat([
        { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: slotId },
        fill(slotId, ansAt, ansVal)
      ]).concat(revealEls || [])
    }
  }

  var S = []

  /* ---------- 0 开场 ---------- */
  S.push({
    tag: null,
    beats: [
      { sub: '小朋友，你好！', say: '小朋友，你好！', pitch: '+5Hz' },
      { sub: '今天学数的大小比较：数会比，算式也会比。', say: '今天学数的大小比较：数会比，算式也会比。', tts: '今天学树的大小比较：树会比，算式也会比。' }
    ],
    els: [
      { t: 'txt', x: 960, y: 200, s: '奥数 · 数与计算', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 330, s: '数的大小比较', size: 110, at: [0, 0.2] },
      lbl(960, 560, '数会比，算式也会比', GREY, [1, '数会比'], { size: 54 })
    ]
  })

  /* ---------- 1 引入：99 和 100 ---------- */
  var HX = 330, HY = 300
  S.push({
    tag: '先想一想',
    beats: [
      { sub: '99 和 100，哪个大？', say: '九十九和一百，哪个大？', rate: '-6%' },
      { sub: '99 里有两个 9，9 是最大的数字，好像很大……', say: '九十九里有两个九，九是最大的数字，好像很大……', tts: '九十九里有两个九，九是最大的树字，好像很大……' },
      { sub: '数一数位数：99 是两位数，100 是三位数。', say: '数一数位数：九十九是两位数，一百是三位数。', tts: '蜀一蜀位树：九十九是两位树，一百是三位树。' },
      { sub: '位数多的大：99 小于 100！', say: '位数多的大：九十九，小于一百！', tts: '位树多的大：九十九，小于一百！', pitch: '+5Hz', pause: 0.8 }
    ],
    els: [
      digits(HX, HY, '99', 3, BLUE, [0, '九十九']),
      { t: 'slot', id: 'q1', x: 960, y: HY + 60, size: 140, at: [0, '哪个大'] },
      digits(1230, HY, '100', 3, RED, [0, '一百']),
      lbl(HX + 180, HY + 190, '两位', BLUE, [2, '两位'], { size: 52, glow: [2, '两位'] }),
      lbl(1230 + 180, HY + 190, '三位', RED, [2, '三位'], { size: 52, glow: [2, '三位'] }),
      fill('q1', [3, '小于'], '<'),
      stamp(960, 700, '99 < 100', [3, '小于'])
    ]
  })

  /* ---------- 2 地图 ---------- */
  var MX = [400, 960, 1520]
  function mapEls(at, lit) {
    return [
      node(960, 200, 480, '数的大小比较', INK, at, { size: 50 }),
      seg(960, 242, MX[0], 360, lit ? at : [0, '比两个数'], GREY, { sw: 5 }),
      seg(960, 242, MX[1], 360, lit ? at : [0, '比算式'], GREY, { sw: 5 }),
      seg(960, 242, MX[2], 360, lit ? at : [0, '巧比'], GREY, { sw: 5 }),
      node(MX[0], 405, 380, '比两个数', BLUE, lit ? at : [0, '比两个数'], { size: 46 }),
      node(MX[1], 405, 380, '比算式', RED, lit ? at : [0, '比算式'], { size: 46 }),
      node(MX[2], 405, 380, '巧比', ORANGE, lit ? at : [0, '巧比'], { size: 46 })
    ]
  }
  S.push({
    tag: '今天学什么',
    beats: [
      { sub: '今天学三招：比两个数、比算式，还有不用算的巧比。', say: '今天学三招：比两个数、比算式，还有不用算的巧比。', tts: '今天学三招：比两个树、比算式，还有不用算的巧比。', pause: 0.5 }
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 先认识：> <、不大于、不小于 ---------- */
  S.push({
    tag: '先认识',
    beats: [
      { sub: '先认识：开口朝着大的数，大嘴巴吃大数。', say: '先认识：开口朝着大的数，大嘴巴吃大数。', tts: '先认识：开口朝着大的树，大嘴巴吃大树。' },
      { sub: '8 大于 5，3 小于 7。', say: '八大于五，三小于七。' },
      { sub: '不大于 60：小于或等于 60，60 自己也算。', say: '不大于六十：小于或等于六十，六十自己也算。' },
      { sub: '不小于 60：大于或等于 60。', say: '不小于六十：大于或等于六十。', pause: 0.6 }
    ],
    els: [
      num(560, 260, '8 > 5', INK, [0, '大嘴巴'], { size: 120, glow: [1, '八大于五'] }),
      num(1360, 260, '3 < 7', INK, [0, '大嘴巴', 0.4], { size: 120, glow: [1, '三小于七'] }),
      lbl(560, 380, '开口朝 8', GREY, [1, '八大于五'], { size: 44 }),
      lbl(1360, 380, '开口朝 7', GREY, [1, '三小于七'], { size: 44 }),
      node(560, 560, 640, '不大于 60：< 60 或 = 60', BLUE, [2, '不大于'], { size: 46, glow: [2, '自己也算'] }),
      node(1360, 560, 640, '不小于 60：> 60 或 = 60', RED, [3, '不小于'], { size: 46 }),
      lbl(560, 670, '60 自己也算', RED, [2, '自己也算'], { size: 46 })
    ]
  })

  /* ---------- 4 第一招：比两个数 41 ○ 38 ---------- */
  var DX = 560, DY1 = 290, DY2 = 450
  S.push({
    tag: '第一招 | 比两个数',
    beats: [
      { sub: '第一招：比两个数。先看位数，位数多的大。', say: '第一招：比两个数。先看位数，位数多的大。', tts: '第一招：比两个树。先看位树，位树多的大。' },
      { sub: '41 和 38，位数一样。', say: '四十一和三十八，位数一样。', tts: '四十一和三十八，位树一样。' },
      { sub: '那就从最高位比：十位，4 比 3 大。', say: '那就从最高位比：十位，四比三大。' },
      { sub: '所以 41 大于 38！', say: '所以，四十一大于三十八！', pitch: '+5Hz', pause: 1 },
      { sub: '小心：别看个位 8 大，就说 38 大！', say: '小心：别看个位八大，就说三十八大！', pitch: '+5Hz', pause: 0.6 }
    ],
    els: [
      node(1240, 150, 300, '第一招', BLUE, [0, '第一招'], { size: 44 }),
      lbl(1520, 150, '比两个数', BLUE, [0, '比两个'], { size: 56 }),
      lbl(DX + CW / 2, DY1 - 50, '十位', GREY, [1, '四十一'], { size: 40 }),
      lbl(DX + CW * 1.5, DY1 - 50, '个位', GREY, [1, '四十一'], { size: 40 }),
      digits(DX, DY1, '41', 2, INK, [1, '四十一']),
      digits(DX, DY2, '38', 2, INK, [1, '三十八']),
      colBox(DX, DY1, 0, 2, [2, '十位'], BLUE, { glow: [2, '四比三'] }),
      colBox(DX, DY1, 1, 2, [4, '个位'], RED, {}),
      cross(DX + CW * 1.5, DY2 + 60, [4, '就说'], {}),
      num(1360, 330, '41 ○ 38', INK, [1, '四十一'], { size: 96, out: [3, '所以'] }),
      num(1360, 330, '41 > 38', INK, [3, '所以'], { size: 96 }),
      stamp(1360, 520, '答：41 > 38', [3, '大于'])
    ]
  })

  /* ---------- 5 你来试 57 ○ 75 ---------- */
  S.push(tryScene('第一招 | 你来试', '你来试：57 和 75，哪个大？', '你来试：五十七和七十五，哪个大？', [
    num(560, 380, '57 ○ 75', INK, [0, '五十七'], { size: 120 }),
    { t: 'slot', id: 'q5', x: 1500, y: 400, size: 200, at: [0, '哪个大'] },
    num(560, 540, '十位 5 < 7', GREEN, [2, '十位'], { size: 64 })
  ], 'q5', [2, '小于'], { sub: '十位 5 比 7 小：57 小于 75！', say: '十位，五比七小：五十七，小于七十五！', pause: 1 }, '<'))

  /* ---------- 6 第一招也能挑数：不大于 60 ---------- */
  var LIST = ['25', '72', '60', '39', '80', '15', '98']
  var KEEP = [true, false, true, true, false, true, false]
  var LX = [300, 520, 740, 960, 1180, 1400, 1620]
  var LAT = [[1, '小的挑', 0], [1, '小的挑', 0.4], [2, '等于也算'], [1, '小的挑', 0.8], [1, '小的挑', 1.2], [1, '小的挑', 1.6], [1, '小的挑', 2.0]]
  var els6 = [lbl(960, 170, '挑出不大于 60 的数', INK, [0, '挑出'], { size: 60 })]
  LIST.forEach(function (n, k) {
    els6.push(node(LX[k], 360, 170, n, KEEP[k] ? GREEN : GREY, [0, '挑出', 0.3 + k * 0.08], { size: 60, glow: KEEP[k] ? [3, '挑出四个', k * 0.15] : undefined }))
    if (KEEP[k]) els6.push({ t: 'check', x: LX[k], y: 470, at: LAT[k] })
    else els6.push(cross(LX[k], 470, LAT[k], {}))
  })
  els6.push(lbl(740, 560, '等于也算！', RED, [2, '等于也算'], { size: 50 }))
  els6.push(stamp(960, 690, '25、60、39、15', [3, '挑出四个']))
  S.push({
    tag: '第一招 | 挑一挑',
    beats: [
      { sub: '第一招还能挑数：挑出不大于 60 的数。', say: '第一招，还能用来挑：挑出不大于六十的数。', tts: '第一招，还能用来挑：挑出不大于六十的树。' },
      { sub: '一个一个和 60 比：小的挑，大的不挑。', say: '一个一个和六十比：小的挑，大的不挑。' },
      { sub: '60 呢？不大于 60，等于也算，挑！', say: '六十呢？不大于六十，等于也算，挑！', pitch: '+5Hz' },
      { sub: '挑出四个：25、60、39、15。', say: '挑出四个：二十五、六十、三十九、十五。', pause: 1 }
    ],
    els: els6
  })

  /* ---------- 7 你来试：不小于 40 ---------- */
  var L7 = ['38', '40', '52', '19', '47'], K7 = [false, true, true, false, true], X7 = [480, 720, 960, 1200, 1440]
  var els7 = [lbl(960, 170, '挑出不小于 40 的数', INK, [0, '挑出'], { size: 60 })]
  L7.forEach(function (n, k) {
    els7.push(node(X7[k], 360, 170, n, INK, [0, '挑出', 0.3 + k * 0.08], { size: 60 }))
    if (K7[k]) els7.push({ t: 'check', x: X7[k], y: 470, at: [2, '四十', k * 0.2] })
    else els7.push(cross(X7[k], 470, [2, '也要挑', k * 0.15], {}))
  })
  els7.push(svg(860, 540, 200, 120, '<rect x="6" y="6" width="188" height="108" rx="14" fill="none" stroke="' + RED + '" stroke-width="5" stroke-dasharray="14 10"/><text x="100" y="80" font-family="KL" font-size="56" text-anchor="middle" fill="' + RED + '">?</text>', [0, '挑出', 0.8], { id: 'q7', out: [2, '四十'] }))
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      { sub: '你来试：挑出不小于 40 的数。', say: '你来试：挑出不小于四十的数。', tts: '你来试：挑出不小于四十的树。', rate: '-6%' },
      { sub: '想一想。', say: '想一想。', pause: 5 },
      { sub: '40、52、47！40 等于 40，也要挑。', say: '四十、五十二、四十七！四十等于四十，也要挑。', pause: 1 }
    ],
    els: els7.concat([{ t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5 }])
  })

  /* ---------- 8 第二招：比算式 9 + 5 ○ 13 ---------- */
  S.push({
    tag: '第二招 | 比算式',
    beats: [
      { sub: '这道呢？9 + 5 和 13 比。', say: '这道呢？九加五，和十三比。' },
      { sub: '一边是算式，没法直接看位数了！', say: '一边是算式，没法直接看位数了！', tts: '一边是算式，没法直接看位树了！', pitch: '+5Hz' },
      { sub: '第二招：比算式。先算：9 + 5 = 14。', say: '第二招：比算式。先算：九加五，等于十四。' },
      { sub: '14 和 13 比：14 大！', say: '十四和十三比：十四大！', pitch: '+5Hz', pause: 1 },
      { sub: '小心：别拿 9 去和 13 比！', say: '小心：别拿九，去和十三比！', pitch: '+5Hz', pause: 0.6 }
    ],
    els: [
      num(560, 330, '9 + 5 ○ 13', INK, [0, '九加五'], { size: 110 }),
      lbl(560, 450, '位数？', GREY, [1, '位数'], { size: 50, out: [2, '第二招'] }),
      node(1240, 150, 300, '第二招', RED, [2, '第二招'], { size: 44 }),
      lbl(1520, 150, '比算式', RED, [2, '比算式'], { size: 56 }),
      num(560, 470, '14 ○ 13', BLUE, [2, '十四'], { size: 110 }),
      fill('q8', [3, '十四大'], '>'),
      { t: 'slot', id: 'q8', x: 1360, y: 400, size: 180, at: [0, '十三比'] },
      stamp(1360, 600, '答：9 + 5 > 13', [3, '十四大']),
      num(560, 640, '9 ○ 13', GREY, [4, '别拿九'], { size: 80 }),
      cross(760, 640, [4, '十三比'], {})
    ]
  })

  /* ---------- 9 你来试 12 − 4 ○ 9 ---------- */
  S.push(tryScene('第二招 | 你来试', '你来试：12 − 4 和 9，哪个大？', '你来试：十二减四，和九，哪个大？', [
    num(560, 380, '12 − 4 ○ 9', INK, [0, '十二减四'], { size: 110 }),
    { t: 'slot', id: 'q9', x: 1500, y: 400, size: 200, at: [0, '哪个大'] },
    num(560, 540, '8 < 9', GREEN, [2, '先算'], { size: 80 })
  ], 'q9', [2, '小于'], { sub: '先算：12 − 4 = 8，8 小于 9！', say: '先算：十二减四得八，八小于九！', pause: 1 }, '<'))

  /* ---------- 10 第三招：巧比 ---------- */
  function covered(x, y, at) {
    return svg(x - 75, y - 70, 150, 120, '<rect x="5" y="5" width="140" height="110" rx="14" fill="#cfc6b8" fill-opacity="0.6" stroke="' + GREY + '" stroke-width="4" stroke-dasharray="12 8"/>', at, { anim: 'pop' })
  }
  S.push({
    tag: '第三招 | 巧比',
    beats: [
      { sub: '37 + 8 和 37 + 5，算起来有点累。', say: '三十七加八，和三十七加五，算起来有点累。' },
      { sub: '第三招：巧比。两边都有 37，把它盖住！', say: '第三招：巧比。两边都有三十七，把它盖住！', pitch: '+5Hz' },
      { sub: '只比 8 和 5：加得多的大，左边大！', say: '只比八和五：加得多的大，左边大！', pause: 1 },
      { sub: '小心减法：45 − 9 和 45 − 6。', say: '小心减法：四十五减九，和四十五减六。', pitch: '+5Hz' },
      { sub: '同一个数，减得多的剩得少：左边小！', say: '从同一个数里减，减得多的，剩得少：左边小！', tts: '从同一个树里减，减得多的，剩得少：左边小！', pause: 1 }
    ],
    els: [
      num(330, 330, '37', INK, [0, '三十七加八']), num(470, 330, '+', INK, [0, '三十七加八']), num(570, 330, '8', BLUE, [0, '三十七加八'], { glow: [2, '只比八'] }),
      { t: 'slot', id: 'q10', x: 720, y: 330, size: 130, at: [0, '三十七加五'] },
      num(870, 330, '37', INK, [0, '三十七加五']), num(1010, 330, '+', INK, [0, '三十七加五']), num(1110, 330, '5', BLUE, [0, '三十七加五'], { glow: [2, '和五'] }),
      covered(330, 330, [1, '盖住']), covered(870, 330, [1, '盖住']),
      node(1240, 150, 300, '第三招', ORANGE, [1, '第三招'], { size: 44 }),
      lbl(1520, 150, '巧比', ORANGE, [1, '巧比'], { size: 56 }),
      fill('q10', [2, '左边大'], '>'),
      num(330, 560, '45', INK, [3, '四十五减九']), num(470, 560, '−', INK, [3, '四十五减九']), num(570, 560, '9', RED, [3, '四十五减九'], { glow: [4, '减得多'] }),
      { t: 'slot', id: 'q10b', x: 720, y: 560, size: 130, at: [3, '四十五减六'] },
      num(870, 560, '45', INK, [3, '四十五减六']), num(1010, 560, '−', INK, [3, '四十五减六']), num(1110, 560, '6', RED, [3, '四十五减六']),
      covered(330, 560, [4, '同一个数']), covered(870, 560, [4, '同一个数']),
      fill('q10b', [4, '左边小'], '<'),
      lbl(1500, 560, '减得多，剩得少', RED, [4, '剩得少'], { size: 52 })
    ]
  })

  /* ---------- 11 你来试 50 − 7 ○ 50 − 3 ---------- */
  S.push(tryScene('第三招 | 你来试', '你来试：50 − 7 和 50 − 3，不用算！', '你来试：五十减七，和五十减三，不用算！', [
    num(760, 380, '50 − 7 ○ 50 − 3', INK, [0, '五十减七'], { size: 100 }),
    { t: 'slot', id: 'q11', x: 1600, y: 400, size: 200, at: [0, '不用算'] },
    num(760, 540, '减 7 多，剩得少', GREEN, [2, '减七'], { size: 64 })
  ], 'q11', [2, '小于'], { sub: '盖住 50：减 7 多，剩得少，左边小！', say: '盖住五十：减七减得多，剩得少，左边小于右边！', pause: 1 }, '<'))

  /* ---------- 12 用哪一招 ---------- */
  S.push({
    tag: '用哪一招',
    beats: [
      { sub: '遇到题，先看：两边都是数吗？', say: '遇到题，先看：两边都是数吗？', tts: '遇到题，先看：两边都是树吗？' },
      { sub: '都是数：比两个数，先看位数。', say: '都是数，就比两个数，先看位数。', tts: '都是树，就比两个树，先看位树。' },
      { sub: '有算式：两边有相同的数吗？', say: '有算式，再看：两边有相同的数吗？', tts: '有算式，再看：两边有相同的树吗？' },
      { sub: '有，就盖住巧比；没有，就先算再比。', say: '有，就盖住巧比；没有，就先算再比。', pause: 0.8 }
    ],
    els: [
      node(960, 150, 300, '看题目', INK, [0, '先看'], { size: 46 }),
      seg(900, 192, 480, 290, [1, '都是数'], GREY, { sw: 5 }),
      seg(1020, 192, 1360, 290, [2, '有算式'], GREY, { sw: 5 }),
      node(480, 330, 340, '两边都是数', BLUE, [1, '都是数'], { size: 44 }),
      seg(480, 372, 480, 560, [1, '比两个数'], BLUE, { sw: 5 }),
      node(480, 600, 340, '比两个数', BLUE, [1, '比两个数'], { size: 50 }),
      node(1360, 330, 440, '有算式，有相同的数？', RED, [2, '有算式'], { size: 42 }),
      seg(1290, 372, 1080, 560, [3, '有'], ORANGE, { sw: 5 }),
      seg(1430, 372, 1640, 560, [3, '没有'], RED, { sw: 5 }),
      lbl(1120, 470, '有', GREY, [3, '有'], { size: 42 }),
      lbl(1600, 470, '没有', GREY, [3, '没有'], { size: 42 }),
      node(1080, 600, 300, '巧比', ORANGE, [3, '巧比'], { size: 50 }),
      node(1640, 600, 300, '比算式', RED, [3, '先算'], { size: 50 })
    ]
  })

  /* ---------- 13 挑战 ---------- */
  var CY = [230, 370, 510]
  S.push({
    tag: '挑战 | 用哪一招？',
    beats: [
      { sub: '挑战：这三道，各用哪一招？填什么？', say: '挑战：这三道，各用哪一招？圆圈里填什么？', rate: '-6%', pause: 5 },
      { sub: '89 和 98：十位 8 比 9 小，填小于。', say: '八十九和九十八：十位八比九小，填小于。' },
      { sub: '16 − 9 先算，得 7，填大于。', say: '十六减九，先算，得七，填大于。' },
      { sub: '盖住 33：加 7 比加 9 少，填小于！', say: '盖住三十三：加七比加九少，填小于！', pitch: '+5Hz', pause: 1 }
    ],
    els: [
      num(360, CY[0], '89', INK, [0, '挑战'], { size: 76 }), num(640, CY[0], '98', INK, [0, '挑战'], { size: 76 }),
      num(330, CY[1], '16 − 9', INK, [0, '挑战', 0.2], { size: 76 }), num(640, CY[1], '6', INK, [0, '挑战', 0.2], { size: 76 }),
      num(300, CY[2], '33 + 7', INK, [0, '挑战', 0.4], { size: 76 }), num(700, CY[2], '33 + 9', INK, [0, '挑战', 0.4], { size: 76 }),
      { t: 'slot', id: 'c1', x: 500, y: CY[0], size: 100, at: [0, '挑战'] },
      { t: 'slot', id: 'c2', x: 500, y: CY[1], size: 100, at: [0, '挑战', 0.2] },
      { t: 'slot', id: 'c3', x: 500, y: CY[2], size: 100, at: [0, '挑战', 0.4] },
      { t: 'think', x: 960, y: 790, at: [0, '填什么', 0.3], from: 5, pulse: 'c3' },
      node(1080, CY[0], 260, '比两个数', BLUE, [1, '十位'], { size: 38 }), fill('c1', [1, '填小于'], '<'),
      node(1080, CY[1], 260, '比算式', RED, [2, '先算'], { size: 38 }), fill('c2', [2, '填大于'], '>'),
      node(1080, CY[2], 260, '巧比', ORANGE, [3, '盖住'], { size: 38 }), fill('c3', [3, '填小于'], '<'),
      { t: 'check', x: 1300, y: CY[0], at: [1, '填小于'] },
      { t: 'check', x: 1300, y: CY[1], at: [2, '填大于'] },
      { t: 'check', x: 1300, y: CY[2], at: [3, '填小于'] }
    ]
  })

  /* ---------- 14 口诀 ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      { sub: '记住口诀：位数多的大，同位从头比；', say: '记住口诀：位数多的大，同位从头比；', tts: '记住口诀：位树多的大，同位从头比；', rate: '-10%' },
      { sub: '算式先算好，相同盖住比不同。', say: '算式先算好，相同盖住比不同。', rate: '-12%' }
    ],
    els: [
      { t: 'paper', x: 960, y: 450, w: 1500, h: 400, at: 0 },
      { t: 'chant', x: 960, y: 380, s: '位数多的大，同位从头比；', color: BLUE, size: 64, at: [0, '位数'] },
      { t: 'chant', x: 960, y: 520, s: '算式先算好，相同盖住比不同。', color: RED, size: 64, at: 1 }
    ]
  })

  /* ---------- 15 结尾 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      { sub: '今天学会了三招：比两个数、比算式、巧比！', say: '今天学会了三招：比两个数、比算式，和巧比！', tts: '今天学会了三招：比两个树、比算式，和巧比！' },
      { sub: '想一想：用 3、5、8 三张卡片，最大的两位数是几？', say: '想一想：三、五、八三张卡片，能摆出的最大两位数是几？', tts: '想一想：三、五、八三张卡片，能摆出的最大两位树是几？', rate: '-6%', pause: 1.5 },
      { sub: '快去练习纸上试试吧！', say: '快去练习纸上，试试吧！' }
    ],
    els: mapEls(0, true).concat([
      { t: 'check', x: MX[0] + 236, y: 405, at: 0, sfx: false },
      { t: 'check', x: MX[1] + 236, y: 405, at: 0, sfx: false },
      { t: 'check', x: MX[2] + 236, y: 405, at: 0, sfx: false },
      node(760, 620, 130, '3', RED, [1, '三'], { size: 70, out: [2, 0] }),
      node(960, 620, 130, '5', RED, [1, '五'], { size: 70, out: [2, 0] }),
      node(1160, 620, 130, '8', RED, [1, '八三张'], { size: 70, out: [2, 0] }),
      { t: 'tape', x: 960, y: 760, s: '去练习纸上试试吧！', size: 50, at: [2, '练习纸'] }
    ])
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    var nodes = e.slice(4, 7)
    nodes.forEach(function (m, k) {
      if (k === n - 1) { m.glow = [0, 0.6] }
      if (k >= n) m.dim = 0
    })
    for (var k = 0; k < n; k++) e.push({ t: 'check', x: MX[k] + 236, y: 405, at: k === n - 1 ? [0, 0.6] : 0, sfx: k === n - 1 ? undefined : false })
    var say = ['第一招学会了！可是，遇到算式怎么办？', '第二招学会了！还有一招，不用算。', '三招都学会了！遇到题，用哪一招？'][n - 1]
    return { tag: '数的大小比较 | 学到哪了', beats: [{ sub: say, say: say, pitch: '+5Hz', pause: 0.4 }], els: e }
  }
  /* 0 开场 1 引入 2 地图 3 先认识 4 比两个数 5 你来试 6 挑一挑 7 你来试 | 8 比算式 9 你来试 | 10 巧比 11 你来试 | 12 用哪一招 13 挑战 14 口诀 15 结尾 */
  S.splice(12, 0, mapScene(3))
  S.splice(10, 0, mapScene(2))
  S.splice(8, 0, mapScene(1))

  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 140, s: '奥数 · 数与计算 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 290, s: '数的大小比较', size: 120, at: 0 },
      { t: 'txt', x: 960, y: 440, s: '位数多的大，同位从头比', size: 60, color: RED, font: 'kl', at: 0 },
      num(960, 640, '99 < 100', INK, 0, { size: 150 })
    ]
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
