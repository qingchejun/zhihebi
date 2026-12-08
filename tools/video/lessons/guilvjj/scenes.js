/* 找规律（进阶）· 讲解视频分镜 v1（2026-12-08，method 四招；对照学而思大白本一年级第 2 讲 找规律，招式从例题篇视频板书总结）
 * 开场直接进题；引入一句带过普通课。
 * 引入：火柴摆三角形 3、5、7……第 10 个往下写是 21 根；第 100 个写不过来。
 * 第一招 每次多一样多：第 100 个 = 3 + 2 × 99 = 201（验：第 10 个 3 + 2 × 9 = 21）；小心 撕纸 6 次每次多 3 不是 4：1 + 3 × 6 = 19；
 *   倒过来 2，4，……，100 一共 (100 − 2) ÷ 2 + 1 = 50 个；你来试 正方形第 20 个 4 + 3 × 19 = 61。
 * 第二招 列个表比一比（冲突：黑片每次多的不一样）：白 6、9、12…（+3），黑 0、1、3、6、10…（+1、+2…），第 8 个 28 > 27；
 *   你来试 白 7、9、11（+2）黑 3、6、9（+3），第 5 个一样多 15，第 6 个 18 > 17。
 * 第三招 几个一轮（冲突：2000 写不到）：双数排 5 列 BCDE DCBA 8 个一轮，2000 ÷ 2 = 1000，1000 ÷ 8 = 125 → A 列；
 *   你来试 1，2，3… 排满 4 列（ABCD DCBA），30 ÷ 8 = 3 余 6 → C 列。
 * 第四招 数阵：金字塔 5 排右半边转过来补成 5 × 5 = 25；斜着排的数表第 2 行第 7 个 = 30（第 8 条斜线，前 7 条 28 个数）；
 *   你来试 最下面一排 13 人 → 7 排 → 49。
 * 挑战：1，50，49，1，48，47，…第 60 个：三个一组 20 组的最后一个，50 − 2 × 19 = 12，再少 1 = 11（第三招 + 第一招）。
 * 拓展：100 根火柴摆一排正方形正好用完，几个？（33，讲解页 think） */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420', PURPLE = '#8a5cc4'

  function lbl(x, y, s, color, at, o) {
    o = o || {}
    return { t: 'txt', id: o.id, x: x, y: y, s: s, size: o.size || 40, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, glow2: o.glow2, rot: o.rot, move: o.move, overlapOk: o.overlapOk }
  }
  function num(x, y, s, color, at, o) {
    o = o || {}
    o.font = 'num'
    return lbl(x, y, String(s), color || INK, at, o)
  }
  function fill(id, at, val) { return { t: 'fill', id: id, at: at, val: val } }
  function svg(x0, y0, w, h, html, at, o) {
    o = o || {}
    return { t: 'svg', id: o.id, x: x0 + w / 2, y: y0 + h / 2, w: w, h: h, html: html, at: at, out: o.out, glow: o.glow, anim: o.anim, dim: o.dim, move: o.move, overlapOk: true }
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
  function cross(x, y, at, o) {
    var html = '<path d="M8 8L72 72M72 8L8 72" stroke="' + RED + '" stroke-width="10" stroke-linecap="round"/>'
    return svg(x - 40, y - 40, 80, 80, html, at, { anim: 'pop', out: (o || {}).out })
  }
  function think(id, at) { return { t: 'think', x: 960, y: 790, at: at, from: 5, pulse: id } }
  function stamp(x, y, s, at, o) { return { t: 'stamp', x: x, y: y, s: s, color: RED, size: (o && o.size) || 62, rot: -6, at: at } }

  /* ---------- 火柴图：第 n 个图的边（共用的边只算一次）；fresh = 比第 n − 1 个多出来的那几根 ---------- */
  function edges(kind, n, L) {
    var h = L * 0.866, out = [], seen = {}
    function add(x1, y1, x2, y2) {
      var k = [x1, y1, x2, y2].map(function (v) { return Math.round(v * 10) / 10 })
      var id = k[0] < k[2] || (k[0] === k[2] && k[1] < k[3]) ? k.join(',') : [k[2], k[3], k[0], k[1]].join(',')
      if (seen[id]) return
      seen[id] = 1
      out.push({ e: k, i: Math.floor(out.length) })
    }
    for (var i = 0; i < n; i++) {
      var before = out.length
      if (kind === 'tri') {
        var k = Math.floor(i / 2)
        if (i % 2 === 0) { add(k * L, h, (k + 0.5) * L, 0); add((k + 1) * L, h, (k + 0.5) * L, 0); add(k * L, h, (k + 1) * L, h) }
        else { add((k + 0.5) * L, 0, (k + 1.5) * L, 0); add((k + 1) * L, h, (k + 1.5) * L, 0); add((k + 0.5) * L, 0, (k + 1) * L, h) }
      } else {
        add(i * L, 0, (i + 1) * L, 0); add(i * L, L, (i + 1) * L, L); add(i * L, L, i * L, 0); add((i + 1) * L, L, (i + 1) * L, 0)
      }
      for (var j = before; j < out.length; j++) out[j].unit = i
    }
    return out
  }
  /* 第 n 个图放在 (ox, oy) 左上角；o.fresh = 多出来的那几根的锚点（亮光） */
  function fig(kind, n, ox, oy, L, at, o) {
    o = o || {}
    return edges(kind, n, L).map(function (x) {
      var e = x.e, isNew = n > 1 && x.unit === n - 1
      return { t: 'match', x1: ox + e[0], y1: oy + e[1], x2: ox + e[2], y2: oy + e[3], at: o.stagger && isNew ? o.stagger : at, out: o.out, glow: isNew ? o.fresh : undefined, overlapOk: true }
    })
  }
  function figW(kind, n, L) { return kind === 'tri' ? (n + 1) / 2 * L : n * L }

  /* ---------- 表格：rows 二维数组，'' 空格；ats 同形状的锚点（或一个锚点） ---------- */
  function grid(x0, y0, cws, ch, nrow, at, color) {
    var W = cws.reduce(function (a, b) { return a + b }, 0), H = ch * nrow, s = []
    for (var r = 0; r <= nrow; r++) s.push('<line x1="0" y1="' + r * ch + '" x2="' + W + '" y2="' + r * ch + '" stroke="' + (color || INK) + '" stroke-width="3"/>')
    var x = 0
    for (var c = 0; c <= cws.length; c++) { s.push('<line x1="' + x + '" y1="0" x2="' + x + '" y2="' + H + '" stroke="' + (color || INK) + '" stroke-width="3"/>'); x += cws[c] || 0 }
    return svg(x0 - 2, y0 - 2, W + 4, H + 4, '<g transform="translate(2,2)">' + s.join('') + '</g>', at)
  }
  function cellX(x0, cws, j) { var x = x0; for (var k = 0; k < j; k++) x += cws[k]; return x + cws[j] / 2 }

  /* ---------- 撕纸：k 次后的纸（每次把左上角那一小块再分成 4 块） ---------- */
  function paper(cx, cy, S, k, at, o) {
    var s = ['<rect x="2" y="2" width="' + (S - 4) + '" height="' + (S - 4) + '" fill="#fffdf6" stroke="' + INK + '" stroke-width="4"/>']
    var x = 2, y = 2, w = S - 4
    for (var i = 0; i < k; i++) {
      s.push('<line x1="' + (x + w / 2) + '" y1="' + y + '" x2="' + (x + w / 2) + '" y2="' + (y + w) + '" stroke="' + INK + '" stroke-width="3" stroke-dasharray="10 6"/>')
      s.push('<line x1="' + x + '" y1="' + (y + w / 2) + '" x2="' + (x + w) + '" y2="' + (y + w / 2) + '" stroke="' + INK + '" stroke-width="3" stroke-dasharray="10 6"/>')
      if (i === k - 1 && o && o.mark) s.push('<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + w + '" fill="rgba(224,154,43,0.25)"/>')
      w = w / 2
    }
    return svg(cx - S / 2, cy - S / 2, S, S, s.join(''), at, { anim: 'pop', out: o && o.out })
  }

  function boy(k, x, y, size, at, o) {
    o = o || {}
    return { t: 'item', k: 'kid' + k, x: x, y: y, size: size, at: at, out: o.out, glow: o.glow, move: o.move, overlapOk: true }
  }

  var S = []

  /* ---------- 0 开场 ---------- */
  S.push({
    tag: null,
    beats: [
      { sub: '小朋友，你好！', say: '小朋友，你好！', pitch: '+5Hz' },
      { sub: '今天学找规律的进阶：问得更远，数更大！', say: '今天学找规律的进阶：问得更远，数更大！', tts: '今天学找规律的进阶：问得更远，树更大！' }
    ],
    els: [
      { t: 'txt', x: 960, y: 220, s: '奥数 · 找规律 · 进阶', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 350, s: '找规律（进阶）', size: 110, at: [0, 0.2] }
    ].concat(fig('tri', 1, 560, 560, 110, [1, '问得'])).concat(fig('tri', 2, 760, 560, 110, [1, '更远'])).concat(fig('tri', 3, 1060, 560, 110, [1, '更大'])).concat([
      lbl(1380, 610, '……', GREY, [1, '更大'], { size: 60 })
    ])
  })

  /* ---------- 1 引入：火柴三角形 3、5、7…… ---------- */
  var IX = [240, 470, 760], IL = 120
  var NX = []
  for (var i1 = 0; i1 < 10; i1++) NX.push(250 + i1 * 150)
  S.push({
    tag: '先想一想',
    beats: [
      { sub: '火柴摆三角形：1 个 3 根，2 个 5 根，3 个 7 根。', say: '火柴摆三角形：一个三角形三根，两个五根，三个七根。' },
      { sub: '第 10 个图要几根？一根一根往下写：', say: '第十个图要几根？一根一根往下写：' },
      { sub: '9，11，13，15……第 10 个是 21 根。', say: '九，十一，十三，十五……写到第十个，是二十一根。' },
      { sub: '那第 100 个呢？写不过来了！', say: '那第一百个呢？写不过来了！', pitch: '+8Hz' }
    ],
    els: fig('tri', 1, IX[0], 170, IL, [0, '一个']).concat(fig('tri', 2, IX[1], 170, IL, [0, '两个'])).concat(fig('tri', 3, IX[2], 170, IL, [0, '三个'])).concat([
      lbl(IX[0] + 60, 330, '3 根', BLUE, [0, '三根'], { size: 44 }),
      lbl(IX[1] + 90, 330, '5 根', BLUE, [0, '五根'], { size: 44 }),
      lbl(IX[2] + 120, 330, '7 根', BLUE, [0, '七根'], { size: 44 }),
      lbl(1300, 240, '第 10 个？', RED, [1, '第十个'], { size: 56 })
    ]).concat(NX.map(function (x, k) {
      var said = ['三，', '五，', '七，', '九', '十一', '十三', '十五', '十五', '十五', '二十一']
      var at = k < 3 ? [1, '往下写', k * 0.2] : k < 7 ? [2, said[k]] : [2, '十五', 0.4 + (k - 7) * 0.3]
      return num(x, 480, [3, 5, 7, 9, 11, 13, 15, 17, 19, 21][k], k === 9 ? RED : INK, k === 9 ? [2, '二十一'] : at, { size: 60, glow: k === 9 ? [2, '二十一'] : undefined })
    })).concat(NX.map(function (x, k) {
      return lbl(x, 548, '第' + (k + 1) + '个', GREY, k < 3 ? [1, '往下写', k * 0.2] : k < 7 ? [2, ['九', '十一', '十三', '十五'][k - 3]] : k === 9 ? [2, '二十一'] : [2, '十五', 0.4 + (k - 7) * 0.3], { size: 30 })
    })).concat([
      lbl(960, 680, '第 100 个？', RED, [3, '第一百个'], { size: 80 }),
      { t: 'mess', x: 1420, y: 690, at: [3, '写不过来'] }
    ])
  })

  /* ---------- 2 知识地图：四招 ---------- */
  var MX = [270, 730, 1190, 1650]
  var SIT = ['问第 100 个', '谁先超过', '在哪一列', '排成三角形']
  var MV = ['① 每次多一样多', '② 列个表比一比', '③ 几个一轮', '④ 数阵']
  var MC = [BLUE, GREEN, RED, PURPLE]
  var MA = [[0, '第一百个'], [0, '超过'], [0, '哪一列'], [0, '三角形']]
  var MB = [[1, '一样多'], [1, '比一比'], [1, '一轮'], [1, '阵']]
  function mapEls(at, lit) {
    var e = [node(960, 200, 420, '找规律（进阶）', INK, at, { size: 42 })]
    MX.forEach(function (x, k) { e.push({ t: 'seg', x1: 960, y1: 240, x2: x, y2: 360, color: GREY, sw: 5, at: lit ? at : MA[k] }) })
    MX.forEach(function (x, k) { e.push(node(x, 405, 400, SIT[k], MC[k], lit ? at : MA[k], { size: 38 })) })
    MX.forEach(function (x, k) { e.push({ t: 'varrow', x: x, y1: 452, y2: 540, color: GREY, at: lit ? at : MB[k] }) })
    MX.forEach(function (x, k) { e.push(node(x, 595, 420, MV[k], MC[k], lit ? at : MB[k], { size: 36 })) })
    return e
  }
  S.push({
    tag: '今天学什么',
    beats: [
      { sub: '问第 100 个？谁先超过？在哪一列？排成三角形？', say: '问第一百个？问谁先超过？问在哪一列？还是排成了三角形？' },
      { sub: '今天四招：每次多一样多、列表比、几个一轮、数阵！', say: '今天四招：每次多一样多，列个表比一比，几个一轮，还有数阵！', tts: '今天四招：每次多一样多，列个表比一比，几个一轮，还有树阵！' }
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 第一招：第 100 个三角形图 ---------- */
  var L3 = 110
  S.push({
    tag: '第一招 | 每次多一样多',
    beats: [
      { sub: '第一招：每次多一样多。', say: '第一招：每次多一样多。' },
      { sub: '多一个三角形，只添 2 根：有一根和前面共用。', say: '多一个三角形，只要添两根，因为有一根和前面共用。' },
      { sub: '第 1 个有 3 根，后面每个都多 2 根。', say: '第一个已经有三根，后面每个都多两根。' },
      { sub: '第 100 个比第 1 个多了几次？100 − 1 = 99 次。', say: '第一百个，比第一个多了几次？一百减一，九十九次。' },
      { sub: '3 + 2 × 99 = 201，第 100 个要 **201** 根！', say: '三，加二乘九十九，等于二百零一。第一百个要二百零一根！', pause: 1 },
      { sub: '验一验第 10 个：3 + 2 × 9 = 21，对上了！', say: '验一验第十个：三加二乘九，等于二十一，和刚才写的对上了！' }
    ],
    els: fig('tri', 1, 220, 170, L3, 0).concat(fig('tri', 2, 440, 170, L3, 0, { fresh: [1, '两根'] })).concat(fig('tri', 3, 720, 170, L3, 0, { fresh: [1, '两根', 0.3] })).concat([
      lbl(1350, 220, '多一个只添 2 根', ORANGE, [1, '只要添'], { size: 48 }),
      lbl(1350, 300, '3 → 5 → 7 → …', BLUE, [2, '每个都多'], { font: 'num', size: 56 }),
      lbl(960, 450, '第 n 个 = 第 1 个 + 每次多的 × (n − 1)', BLUE, [3, '多了几次'], { size: 50 }),
      num(960, 570, '3 + 2 × 99 = 201', RED, [4, '加二乘'], { size: 66 }),
      stamp(1460, 570, '201', [4, '要二百零一']),
      num(960, 690, '3 + 2 × 9 = 21 ✓', GREEN, [5, '验一验'], { size: 54 })
    ])
  })

  /* ---------- 4 第一招 · 小心：撕纸 ---------- */
  S.push({
    tag: '第一招 | 小心',
    beats: [
      { sub: '一张纸撕成 4 片，以后每次拿一片，再撕成 4 片。', say: '一张纸，撕成四片；以后每次拿出一片，再撕成四片。' },
      { sub: '撕 6 次，一共几片？每次多 4 片吗？', say: '撕了六次，一共几片？每次多四片吗？', rate: '-6%' },
      { sub: '不对！撕的那一片没了，只多 3 片！', say: '不对！撕的那一片没了，只多三片！', pitch: '+8Hz' },
      { sub: '1，4，7，10……每次多 3。', say: '一，四，七，十……每次多三。' },
      { sub: '1 + 3 × 6 = **19** 片！', say: '一，加三乘六，等于十九片！', pause: 1 }
    ],
    els: [
      paper(330, 300, 200, 0, [0, '一张纸']),
      paper(680, 300, 200, 1, [0, '撕成四片'], { mark: true }),
      paper(1030, 300, 200, 2, [0, '再撕成'], { mark: true }),
      num(330, 450, '1', INK, [3, '一，'], { size: 56 }),
      num(680, 450, '4', INK, [3, '四，'], { size: 56 }),
      num(1030, 450, '7', INK, [3, '七，'], { size: 56 }),
      lbl(1380, 300, '……', GREY, [0, '再撕成'], { size: 60 }),
      lbl(1500, 420, '+4？', ORANGE, [1, '多四片'], { size: 64, out: [2, 0.6] }),
      cross(1580, 420, [2, '不对']),
      lbl(1500, 520, '只多 3 片', RED, [2, '只多三片'], { size: 54 }),
      num(960, 650, '1 + 3 × 6 = 19', RED, [4, '加三乘六'], { size: 68 }),
      stamp(1420, 650, '19 片', [4, '十九片'])
    ]
  })

  /* ---------- 5 第一招 · 倒过来：写了几个数 ---------- */
  S.push({
    tag: '第一招 | 倒过来问',
    beats: [
      { sub: '倒过来问：2，4，6……写到 100，一共几个数？', say: '倒过来问：二，四，六，一直写到一百，一共写了几个数？', tts: '倒过来问：二，四，六，一直写到一百，一共写了几个树？' },
      { sub: '从 2 到 100 多了 98，每次多 2，多了 49 次。', say: '从二到一百，多了九十八，每次多二，就是多了四十九次。' },
      { sub: '再加上第一个数：49 + 1 = **50** 个！', say: '再加上第一个数：四十九加一，等于五十个！', tts: '再加上第一个树：四十九加一，等于五十个！', pause: 1 },
      { sub: '别忘了加 1：第一个数 2 也写了。', say: '别忘了加一：第一个数二，也写了。', tts: '别忘了加一：第一个树二，也写了。' }
    ],
    els: [
      num(960, 260, '2，4，6，8，……，100', INK, 0, { size: 72 }),
      num(960, 410, '(100 − 2) ÷ 2 = 49', BLUE, [1, '多了九十八'], { size: 62 }),
      lbl(1500, 410, '多了 49 次', BLUE, [1, '四十九次'], { size: 44 }),
      num(960, 550, '49 + 1 = 50', RED, [2, '四十九加一'], { size: 66 }),
      stamp(1400, 550, '50 个', [2, '五十个']),
      lbl(960, 690, '+ 1：第一个数也算！', ORANGE, [3, '别忘了'], { size: 52 })
    ]
  })

  /* ---------- 6 第一招 · 你来试：正方形第 20 个 ---------- */
  var L6 = 90
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      { sub: '你来试：摆正方形，第 20 个图要几根？想一想。', say: '你来试：火柴摆正方形，第二十个图要几根？想一想。', rate: '-6%', pause: 5 },
      { sub: '第 1 个 4 根，每多一个正方形多 3 根，', say: '第一个四根，每多一个正方形，多三根，' },
      { sub: '4 + 3 × 19 = **61** 根！', say: '四，加三乘十九，等于六十一根！', pause: 1 }
    ],
    els: fig('sq', 1, 180, 200, L6, 0).concat(fig('sq', 2, 340, 200, L6, 0, { fresh: [1, '多三根'] })).concat(fig('sq', 3, 600, 200, L6, 0, { fresh: [1, '多三根', 0.3] })).concat([
      lbl(1000, 245, '……', GREY, 0, { size: 60 }),
      lbl(1280, 245, '第 20 个？', RED, 0, { size: 50 }),
      { t: 'slot', id: 'q6', x: 1620, y: 420, size: 170, at: [0, '想一想'] },
      think('q6', [0, '想一想', 0.5]),
      num(760, 470, '4 → 7 → 10 → …', BLUE, [1, '多三根'], { size: 56 }),
      num(760, 600, '4 + 3 × 19 = 61', RED, [2, '加三乘'], { size: 62 }),
      fill('q6', [2, '六十一'], '61')
    ])
  })

  /* ---------- 8 第二招：白片黑片列表比 ---------- */
  var CW8 = [170, 150, 150, 150, 150, 150, 150, 150, 150], X8 = 260, Y8 = 170, H8 = 96
  var WH = [6, 9, 12, 15, 18, 21, 24, 27], BK = [0, 1, 3, 6, 10, 15, 21, 28]
  function colAt(j) { return j < 5 ? 0 : j === 5 ? [5, '第六个'] : j === 6 ? [5, '第七个'] : [6, '第八个'] }
  var T8 = [grid(X8, Y8, CW8, H8, 3, 0)]
  ;['第几个', '白片', '黑片'].forEach(function (s, r) { T8.push(lbl(cellX(X8, CW8, 0), Y8 + H8 * r + H8 / 2 + 4, s, INK, 0, { size: 40 })) })
  for (var j8 = 0; j8 < 8; j8++) {
    var cx8 = cellX(X8, CW8, j8 + 1)
    T8.push(num(cx8, Y8 + H8 / 2 + 4, j8 + 1, GREY, colAt(j8), { size: 44 }))
    T8.push(num(cx8, Y8 + H8 * 1.5 + 4, WH[j8], BLUE, colAt(j8), { size: 50 }))
    T8.push(num(cx8, Y8 + H8 * 2.5 + 4, BK[j8], j8 === 7 ? RED : INK, colAt(j8), { size: 50, glow: j8 === 7 ? [6, '黑片第一次'] : undefined }))
  }
  var INC = []
  for (var k8 = 1; k8 < 8; k8++) INC.push(num(cellX(X8, CW8, k8) + 75, Y8 + H8 * 3 + 40, '+' + k8, ORANGE, k8 <= 4 ? [2, ['多一', '多二', '多三', '多四'][k8 - 1]] : colAt(k8), { size: 38 }))
  S.push({
    tag: '第二招 | 列个表比一比',
    beats: [
      { sub: '白片、黑片摆三角形，前 5 个图里各有几片，看表。', say: '用白片和黑片摆三角形，前五个图里各有几片，看这张表。' },
      { sub: '第几个图里，黑片第一次比白片多？', say: '第几个图里，黑片第一次比白片多？', rate: '-6%' },
      { sub: '白片每次多 3；黑片多 1、多 2、多 3、多 4……', say: '白片每次多三；可是黑片：多一、多二、多三、多四……' },
      { sub: '每次多的不一样，第一招的式子用不上了！', say: '每次多的不一样，第一招的式子用不上了！', pitch: '+8Hz' },
      { sub: '第二招：列个表比一比，两行一起往下写！', say: '第二招：列个表比一比，两行一起接着往下写！' },
      { sub: '第六个：白 21 黑 15；第七个：白 24 黑 21，', say: '第六个：白二十一，黑十五；第七个：白二十四，黑二十一，' },
      { sub: '第八个：白 27 黑 28，黑片第一次多了！', say: '第八个：白二十七，黑二十八，黑片第一次多了！', pitch: '+5Hz' },
      { sub: '答：第 **8** 个图！', say: '答：第八个图！', pause: 1 }
    ],
    els: T8.concat(INC).concat([
      lbl(1500, 660, '白片：每次 +3', BLUE, [2, '白片每次'], { size: 44 }),
      cross(1580, 760, [3, '用不上'], { out: [4, 0] }),
      lbl(1300, 760, '第一招的式子', GREY, [3, '式子'], { size: 40, out: [4, 0] }),
      lbl(700, 700, '27 < 28', RED, [6, '第一次'], { font: 'num', size: 58 }),
      stamp(1000, 700, '第 8 个', [7, '第八个图'])
    ])
  })

  /* ---------- 9 第二招 · 你来试（一样多不算多） ---------- */
  var CW9 = [170, 140, 140, 140, 140, 140, 140], X9 = 200, Y9 = 180, H9 = 90
  var WA = [7, 9, 11, 13, 15, 17], BA = [3, 6, 9, 12, 15, 18]
  var T9 = [grid(X9, Y9, CW9, H9, 3, 0)]
  ;['第几个', '白片', '黑片'].forEach(function (s, r) { T9.push(lbl(cellX(X9, CW9, 0), Y9 + H9 * r + H9 / 2 + 4, s, INK, 0, { size: 38 })) })
  for (var j9 = 0; j9 < 6; j9++) {
    var at9 = j9 < 3 ? 0 : [1, ['十三', '十五', '十七'][j9 - 3]]
    var at9b = j9 < 3 ? 0 : [1, ['十二', '十五#2', '十八'][j9 - 3]]
    var c9 = cellX(X9, CW9, j9 + 1)
    T9.push(num(c9, Y9 + H9 / 2 + 4, j9 + 1, GREY, j9 < 3 ? 0 : at9, { size: 42 }))
    T9.push(num(c9, Y9 + H9 * 1.5 + 4, WA[j9], BLUE, at9, { size: 46, glow: j9 === 4 ? [2, '一样多'] : undefined }))
    T9.push(num(c9, Y9 + H9 * 2.5 + 4, BA[j9], j9 === 5 ? RED : INK, at9b, { size: 46, glow: j9 === 4 ? [2, '一样多'] : j9 === 5 ? [3, '十八'] : undefined }))
  }
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      { sub: '你来试：第几个图里黑片第一次比白片多？想一想。', say: '你来试：第几个图里，黑片第一次比白片多？想一想。', rate: '-6%', pause: 5 },
      { sub: '接着写：白 13，15，17；黑 12，15，18。', say: '接着写：白片十三，十五，十七；黑片十二，十五，十八。' },
      { sub: '第 5 个一样多，都是 15，一样多还不算多！', say: '第五个，一样多，都是十五。一样多，还不算多！', pitch: '+5Hz' },
      { sub: '第 6 个，黑 18 比白 17 多：第 **6** 个！', say: '第六个，黑片十八，比白片十七多：第六个！', pause: 1 }
    ],
    els: T9.concat([
      { t: 'slot', id: 'q9', x: 1620, y: 320, size: 170, at: [0, '想一想'] },
      think('q9', [0, '想一想', 0.5]),
      lbl(1450, 520, '15 = 15，不算多', ORANGE, [2, '还不算多'], { size: 46 }),
      fill('q9', [3, '第六个！'], '6')
    ])
  })

  /* ---------- 11 第三角：2000 在哪一列 ---------- */
  var CW11 = [100, 100, 100, 100, 100], X11 = 220, Y11 = 170, H11 = 72
  var LET = ['A', 'B', 'C', 'D', 'E']
  var R11 = [['', 2, 4, 6, 8], [16, 14, 12, 10, ''], ['', 18, 20, 22, 24], [32, 30, 28, 26, '']]
  var T11 = []
  LET.forEach(function (s, c) { T11.push(lbl(cellX(X11, CW11, c), Y11, s, RED, 0, { font: 'num', size: 48, glow: [3, ['A', 'B', 'C', 'D', 'E'][c] === 'A' ? 'A' : s] })) })
  R11.forEach(function (row, r) { row.forEach(function (v, c) { if (v !== '') T11.push(num(cellX(X11, CW11, c), Y11 + H11 * (r + 1), v, INK, 0, { size: 44 })) }) })
  T11.push(lbl(470, Y11 + H11 * 5 - 10, '……', GREY, 0, { size: 50 }))
  /* 蛇形路线 */
  var path11 = 'M' + [[1, 1], [4, 1], [3, 2], [0, 2], [1, 3], [4, 3]].map(function (p) { return (p[0] * 100 + 50) + ' ' + (p[1] * 72) }).join(' L')
  T11.push(svg(X11, Y11 - 2, 500, 300, '<path d="' + path11 + '" fill="none" stroke="' + ORANGE + '" stroke-width="6" stroke-dasharray="14 10" opacity="0.7"/>', [2, '顺着']))
  var SEQ = ['B', 'C', 'D', 'E', 'D', 'C', 'B', 'A']
  var SAID = ['B、', 'C、', 'D、', 'E，', 'D、#2', 'C、#2', 'B、#2', 'A，']
  S.push({
    tag: '第三招 | 几个一轮',
    beats: [
      { sub: '双数 2，4，6……这样排成 5 列，2000 在哪一列？', say: '双数二，四，六……像这样排成五列，两千在哪一列？', tts: '双树二，四，六……像这样排成五列，两千在哪一列？', rate: '-6%' },
      { sub: '2000 太远了，写不到那儿！', say: '两千太远了，写不到那儿！', pitch: '+8Hz' },
      { sub: '第三招：几个一轮。顺着数的顺序念列名：', say: '第三招：几个一轮。顺着数的顺序，念列名：', tts: '第三招：几个一轮。顺着树的顺序，念列名：' },
      { sub: 'B、C、D、E，D、C、B、A，又回到 B……8 个一轮！', say: 'B、C、D、E，D、C、B、A，然后又回到B……八个一轮！' },
      { sub: '2000 是第几个双数？2000 ÷ 2 = 1000 个。', say: '两千是第几个双数？两千除以二，等于一千，是第一千个。', tts: '两千是第几个双树？两千除以二，等于一千，是第一千个。' },
      { sub: '1000 ÷ 8 = 125，正好 125 轮，没有余数，', say: '一千除以八，等于一百二十五，正好一百二十五轮，没有余数，', tts: '一千除以八，等于一百二十五，正好一百二十五轮，没有余树，' },
      { sub: '是一轮里的最后一个：**A** 列！', say: '就是一轮里的最后一个：A列！', pause: 1 }
    ],
    els: T11.concat(SEQ.map(function (s, k) {
      return lbl(920 + k * 100, 250, s, k === 7 ? RED : BLUE, [3, SAID[k]], { font: 'num', size: 58 })
    })).concat([
      { t: 'brace', x: 1270, y: 330, w: 790, label: '8 个一轮', color: ORANGE, at: [3, '八个一轮'] },
      lbl(1270, 160, '2000 → ？', RED, [0, '两千'], { font: 'num', size: 52 }),
      num(1270, 500, '2000 ÷ 2 = 1000', BLUE, [4, '除以二'], { size: 56 }),
      num(1270, 610, '1000 ÷ 8 = 125', BLUE, [5, '除以八'], { size: 56 }),
      lbl(1270, 700, '没有余数 → 最后一个', ORANGE, [5, '没有余数'], { size: 44 }),
      stamp(700, 650, 'A 列', [6, 'A列'])
    ])
  })

  /* ---------- 12 第三招 · 你来试：30 在哪一列 ---------- */
  var CW12 = [100, 100, 100, 100], X12 = 220, Y12 = 170, H12 = 72
  var R12 = [[1, 2, 3, 4], [8, 7, 6, 5], [9, 10, 11, 12], [16, 15, 14, 13]]
  var T12 = []
  ;['A', 'B', 'C', 'D'].forEach(function (s, c) { T12.push(lbl(cellX(X12, CW12, c), Y12, s, RED, 0, { font: 'num', size: 48 })) })
  R12.forEach(function (row, r) { row.forEach(function (v, c) { T12.push(num(cellX(X12, CW12, c), Y12 + H12 * (r + 1), v, INK, 0, { size: 44 })) }) })
  T12.push(lbl(420, Y12 + H12 * 5 - 10, '……', GREY, 0, { size: 50 }))
  var SEQ12 = ['A', 'B', 'C', 'D', 'D', 'C', 'B', 'A']
  S.push({
    tag: '第三招 | 你来试',
    beats: [
      { sub: '你来试：这样排 4 列，30 在哪一列？想一想。', say: '你来试：一，二，三……像这样排成四列，三十在哪一列？想一想。', rate: '-6%', pause: 5 },
      { sub: '列名：A B C D，D C B A，拐弯的 D 连着两次，', say: '念列名：A、B、C、D，D、C、B、A。拐弯的地方，D连着出现两次，' },
      { sub: '8 个一轮。30 ÷ 8 = 3 余 6，', say: '八个一轮。三十除以八，等于三，余六，' },
      { sub: '一轮里的第 6 个：**C** 列！', say: '是一轮里的第六个：C列！', pause: 1 }
    ],
    els: T12.concat(SEQ12.map(function (s, k) {
      return lbl(880 + k * 95, 470, s, k === 5 ? RED : BLUE, [1, k < 4 ? '念列名' : 'D、C', k < 4 ? k * 0.2 : (k - 4) * 0.2], { font: 'num', size: 54, glow: k === 3 || k === 4 ? [1, '连着'] : k === 5 ? [3, '第六个'] : undefined })
    })).concat([
      { t: 'slot', id: 'q12', x: 1620, y: 260, size: 170, at: [0, '想一想'] },
      think('q12', [0, '想一想', 0.5]),
      num(1210, 580, '30 ÷ 8 = 3 …… 6', BLUE, [2, '除以八'], { size: 54 }),
      fill('q12', [3, 'C列'], 'C')
    ])
  })

  /* ---------- 14 第四招：金字塔排队搬成正方形 ---------- */
  var SP = 92, PX = 300, PY = 210, KS = 74
  var KIDS = []
  for (var r14 = 0; r14 < 5; r14++) {
    for (var c14 = 4 - r14; c14 <= 4 + r14; c14++) {
      var right = c14 > 4
      var kk = [0, 2, 4][(r14 + c14) % 3]
      if (!right) KIDS.push(boy(kk, PX + c14 * SP, PY + r14 * SP, KS, [0, '一共五排', (r14) * 0.25]))
      else {
        var jj = c14 - 4, r2 = 4 - r14, c2 = r14 - jj
        var dx = (c14 - c2) * SP, dy = (r14 - r2) * SP
        KIDS.push(boy(kk, PX + c2 * SP, PY + r2 * SP, KS, [0, '一共五排', r14 * 0.25], { move: [[3, '剪下来'], dx, dy], glow: [3, '右边'] }))
      }
    }
  }
  S.push({
    tag: '第四招 | 数阵',
    beats: [
      { sub: '排队：第一排 1 人，每排多 2 人，一共 5 排。', say: '小朋友排队：第一排一人，以后每排多两人，一共五排。' },
      { sub: '一共几人？一个一个数，很容易数乱。', say: '一共几人？一个一个数，很容易数乱。', tts: '一共几人？一个一个蜀，很容易蜀乱。' },
      { sub: '第四招：数阵，搬一搬！', say: '第四招：数阵，搬一搬！', tts: '第四招：树阵，搬一搬！' },
      { sub: '把右边这一半剪下来，转个身，补到左边空位上……', say: '把右边这一半剪下来，转个身，补到左边的空位上……' },
      { sub: '正好是一个正方形：每行 5 人，有 5 行！', say: '正好拼成一个正方形：每行五人，有五行！', tts: '正好拼成一个正方形：每航五人，有五航！', pitch: '+5Hz' },
      { sub: '5 × 5 = **25** 人！1 + 3 + 5 + 7 + 9 就是 5 个 5。', say: '五乘五，等于二十五人！一加三加五加七加九，就是五个五。', pause: 1 }
    ],
    els: KIDS.concat([
      { t: 'seg', x1: PX + 4.5 * SP, y1: PY - 70, x2: PX + 4.5 * SP, y2: PY + 4 * SP + 50, color: RED, sw: 5, dashed: true, at: [3, '右边'], out: [4, 0] },
      lbl(1500, 300, '1 + 3 + 5 + 7 + 9', INK, [0, '每排多'], { font: 'num', size: 52 }),
      { t: 'mess', x: 1500, y: 420, at: [1, '数乱'], out: [2, 0] },
      lbl(1500, 470, '5 行 × 每行 5 人', BLUE, [4, '每行'], { size: 48 }),
      num(1500, 590, '5 × 5 = 25', RED, [5, '五乘五'], { size: 68 }),
      stamp(1500, 720, '25 人', [5, '二十五人'])
    ])
  })

  /* ---------- 15 第四招 · 斜着排的数表 ---------- */
  var DX = 330, DY = 210, DCW = 100, DCH = 66
  function diagCells(D, v0) {
    var out = []
    for (var j = 0; j < D; j++) {
      var r = D % 2 === 0 ? 1 + j : D - j, c = D + 1 - r
      out.push({ r: r, c: c, v: v0 + j })
    }
    return out
  }
  var DE = [], v15 = 1
  for (var D = 1; D <= 8; D++) {
    var cells = diagCells(D, v15)
    cells.forEach(function (cl, j) {
      if (D === 8 && j > 1) return
      var at = D <= 5 ? [0, ['一；', '二，三', '四，五，六', '四，五，六', '四，五，六'][D - 1], D >= 4 ? 0.4 * (D - 3) : 0] : D === 6 ? [2, '十六', j * 0.32] : D === 7 ? [3, '二十二', j * 0.3] : [4, j === 0 ? '二十九' : '三十']
      var hit = cl.r === 2 && cl.c === 7
      DE.push(num(DX + (cl.c - 1) * DCW, DY + (cl.r - 1) * DCH, cl.v, hit ? RED : D >= 6 ? BLUE : INK, at, { size: 42, glow: hit ? [5, '是三十'] : undefined }))
    })
    v15 += D
  }
  S.push({
    tag: '第四招 | 斜着排',
    beats: [
      { sub: '这些数斜着排：1；2，3；4，5，6……', say: '这些数，斜着排：一；二，三；四，五，六……', tts: '这些树，斜着排：一；二，三；四，五，六……' },
      { sub: '第 2 行第 7 个是几？', say: '第二行，第七个，是几？', tts: '第二航，第七个，是几？', rate: '-6%' },
      { sub: '顺着斜线接着写：第 6 条往左下，16 到 21；', say: '顺着斜线接着写：第六条往左下，十六到二十一；' },
      { sub: '第 7 条往右上，22 到 28；', say: '第七条往右上，二十二到二十八；' },
      { sub: '第 8 条又往左下：29，30……', say: '第八条，又往左下：二十九，三十……' },
      { sub: '第 2 行第 7 个，是 **30**！', say: '第二行第七个，是三十！', tts: '第二航第七个，是三十！', pause: 1 },
      { sub: '数更远也不怕：2 + 7 − 1 = 8，在第 8 条斜线上，', say: '要是问得更远：二加七减一，等于八，它在第八条斜线上，', tts: '要是问得更远：二加七减一，等于八，它在第八条斜线上，' },
      { sub: '前 7 条一共 28 个数，再往下第 2 个：30。', say: '前七条一共有，一加二一直加到七，二十八个数，再往下第二个，就是三十。', tts: '前七条一共有，一加二一直加到七，二十八个树，再往下第二个，就是三十。' }
    ],
    els: DE.concat([
      { t: 'band', x: DX + 6 * DCW, y: DY + DCH, w: 90, h: 60, color: 'rgba(217,68,58,0.14)', at: [1, '第七个'] },
      lbl(1500, 230, '第 2 行第 7 个？', RED, [1, '是几'], { size: 50 }),
      lbl(1500, 340, '单数条 ↗　双数条 ↙', ORANGE, [2, '往左下'], { size: 44 }),
      stamp(1500, 470, '30', [5, '是三十']),
      num(1500, 600, '2 + 7 − 1 = 8', BLUE, [6, '二加七'], { size: 54 }),
      num(1500, 700, '28 + 2 = 30', BLUE, [7, '再往下'], { size: 54 })
    ])
  })

  /* ---------- 16 第四招 · 你来试：最下面一排 13 人 ---------- */
  var dots16 = []
  for (var r16 = 0; r16 < 7; r16++) for (var c16 = 6 - r16; c16 <= 6 + r16; c16++) dots16.push('<circle cx="' + (c16 * 46 + 23) + '" cy="' + (r16 * 46 + 23) + '" r="17" fill="none" stroke="' + INK + '" stroke-width="4"/>')
  S.push({
    tag: '第四招 | 你来试',
    beats: [
      { sub: '你来试：最下面一排 13 人，一共几人？想一想。', say: '你来试：金字塔队，最下面一排十三人，一共几人？想一想。', rate: '-6%', pause: 5 },
      { sub: '13 人是第几排？(13 + 1) ÷ 2 = 7，一共 7 排，', say: '十三人是第几排？十三加一，除以二，等于七，一共七排，' },
      { sub: '搬成正方形：7 × 7 = **49** 人！', say: '搬成正方形：七乘七，等于四十九人！', pause: 1 }
    ],
    els: [
      svg(150, 180, 598, 322, dots16.join(''), 0),
      lbl(450, 560, '最下面一排 13 人', INK, 0, { size: 44 }),
      { t: 'slot', id: 'q16', x: 1620, y: 330, size: 170, at: [0, '想一想'] },
      think('q16', [0, '想一想', 0.5]),
      num(1200, 520, '(13 + 1) ÷ 2 = 7', BLUE, [1, '除以二'], { size: 54 }),
      num(1200, 640, '7 × 7 = 49', RED, [2, '七乘七'], { size: 62 }),
      fill('q16', [2, '四十九'], '49')
    ]
  })

  /* ---------- 18 挑战：1，50，49，1，48，47…… 第 60 个 ---------- */
  var G = [[1, 50, 49], [1, 48, 47], [1, 46, 45]]
  var GE = []
  G.forEach(function (g, k) {
    g.forEach(function (v, j) { GE.push(num(330 + k * 330 + j * 95, 220, v, j === 0 ? GREY : j === 1 ? BLUE : GREEN, 0, { size: 54 })) })
    GE.push({ t: 'band', x: 330 + k * 330 + 95, y: 220, w: 300, h: 80, color: ['rgba(63,127,196,0.14)', 'rgba(61,154,92,0.14)', 'rgba(224,154,43,0.18)'][k], at: [3, '三个一组', k * 0.3] })
  })
  GE.push(lbl(1330, 220, '1，……', GREY, 0, { font: 'num', size: 54 }))
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      { sub: '挑战：1，50，49，1，48，47，1……', say: '挑战：一，五十，四十九，一，四十八，四十七，一……' },
      { sub: '从第三个起，每个数都是前两个数里大数减小数。', say: '从第三个起，每个数，都是它前面两个数里，大数减小数。', tts: '从第三个起，每个树，都是它前面两个树里，大树减小树。' },
      { sub: '第 60 个数是几？这次用哪一招？想一想。', say: '第六十个数是几？这次用哪一招？想一想。', tts: '第六十个树是几？这次用哪一招？想一想。', rate: '-6%', pause: 5 },
      { sub: '第三招！三个一组：(1，50，49)，(1，48，47)……', say: '第三招！三个一组：一，五十，四十九；一，四十八，四十七……' },
      { sub: '60 ÷ 3 = 20，正好 20 组，是第 20 组的最后一个。', say: '六十除以三，等于二十，正好二十组，是第二十组的最后一个。' },
      { sub: '每组第二个都少 2，用第一招：50 − 2 × 19 = 12，', say: '每组第二个都少二，用第一招：五十，减二乘十九，等于十二，' },
      { sub: '最后一个再少 1：答：**11**！', say: '最后一个再少一：答案是十一！', pause: 1 }
    ],
    els: GE.concat([
      lbl(960, 360, '第 60 个 = ？', RED, [2, '第六十个'], { size: 58 }),
      { t: 'slot', id: 'q18', x: 1620, y: 450, size: 170, at: [2, '是几'] },
      think('q18', [2, '想一想', 0.5]),
      num(700, 470, '60 ÷ 3 = 20', BLUE, [4, '除以三'], { size: 56 }),
      num(700, 580, '50 − 2 × 19 = 12', GREEN, [5, '减二乘'], { size: 56 }),
      num(700, 690, '12 − 1 = 11', RED, [6, '再少一'], { size: 56 }),
      fill('q18', [6, '十一'], '11')
    ])
  })

  /* ---------- 19 口诀 ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      { sub: '记住口诀：', say: '记住口诀：' },
      { sub: '先数每次多几个，第一个加上多几次；', say: '先数每次多几个，第一个加上多几次；', tts: '先蜀每次多几个，第一个加上多几次；', rate: '-15%' },
      { sub: '两样东西列表比，一样多了还不算；', say: '两样东西列表比，一样多了还不算；', rate: '-15%' },
      { sub: '来回拐弯看一轮，金字塔搬成正方形。', say: '来回拐弯看一轮，金字塔搬成正方形。', rate: '-15%' }
    ],
    els: [
      { t: 'paper', x: 960, y: 470, w: 1600, h: 520, at: 0 },
      { t: 'chant', x: 960, y: 340, s: '先数每次多几个，第一个加上多几次；', color: BLUE, size: 54, at: 1 },
      { t: 'chant', x: 960, y: 480, s: '两样东西列表比，一样多了还不算；', color: GREEN, size: 54, at: 2 },
      { t: 'chant', x: 960, y: 620, s: '来回拐弯看一轮，金字塔搬成正方形。', color: RED, size: 54, at: 3 }
    ]
  })

  /* ---------- 20 结尾 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      { sub: '今天学会了四招，问得再远也不怕！', say: '今天学会了四招，问得再远也不怕！' },
      { sub: '想一想：100 根火柴摆一排正方形，摆几个？', say: '想一想：一百根火柴，摆一排正方形，正好用完，摆了几个？', rate: '-6%', pause: 1 },
      { sub: '快去练习纸上试试吧！', say: '快去练习纸上，试试吧！' }
    ],
    els: mapEls(0, true).concat(MX.map(function (x) { return { t: 'check', x: x + 175, y: 665, at: 0, sfx: false } })).concat([
      lbl(960, 770, '100 根火柴摆一排正方形，正好用完：几个？', RED, [1, '想一想'], { size: 50, out: [2, 0] }),
      { t: 'tape', x: 960, y: 790, s: '去练习纸上试试吧！', size: 50, at: [2, '练习纸'] }
    ])
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    var sits = e.slice(5, 9), moves = e.slice(13, 17)
    moves.forEach(function (m, k) {
      if (k === n - 1) m.glow = [0, 0.5]
      if (k >= n) { m.dim = 0; sits[k].dim = 0 }
    })
    for (var k = 0; k < n; k++) e.push({ t: 'check', x: MX[k] + 175, y: 665, at: k === n - 1 ? [0, 0.5] : 0, sfx: k === n - 1 ? undefined : false })
    var say = ['第一招学会了！还有三招。', '第二招也学会了！', '第三招也学会了！', '四招都学会了！来个挑战！'][n - 1]
    return { tag: '找规律（进阶） | 学到哪了', beats: [{ sub: say, say: say, pitch: '+5Hz', pause: 0.3 }], els: e }
  }
  /* 0 开场 1 引入 2 地图 3 第一招 4 小心 5 倒过来 6 你来试 | 7 第二招 8 你来试 | 9 第三招 10 你来试 | 11 金字塔 12 斜着排 13 你来试 | 14 挑战 15 口诀 16 结尾 */
  S.splice(14, 0, mapScene(4))
  S.splice(11, 0, mapScene(3))
  S.splice(9, 0, mapScene(2))
  S.splice(7, 0, mapScene(1))

  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 找规律 · 进阶', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 280, s: '找规律（进阶）', size: 110, at: 0 },
      { t: 'txt', x: 960, y: 430, s: '第 100 个也不怕！', size: 58, color: RED, font: 'kl', at: 0 }
    ].concat(fig('tri', 1, 470, 590, 120, 0)).concat(fig('tri', 2, 680, 590, 120, 0)).concat(fig('tri', 3, 980, 590, 120, 0)).concat([
      { t: 'txt', x: 1450, y: 650, s: '……', size: 60, color: GREY, font: 'kl', at: 0 },
      { t: 'txt', x: 960, y: 960, s: '每次多一样多 · 列个表比一比 · 几个一轮 · 数阵', size: 46, color: GREEN, font: 'kl', at: 0 }
    ])
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
