/* 火柴棒游戏（进阶）· 讲解视频分镜 v1（2026-12-08，method 四招；对照学而思大白本一年级第 3 讲 火柴棒趣题，招式从例题篇视频板书总结）
 * 开场直接进题：828 移 2 根变最大（第三招再揭晓 998）。
 * 先认识：0～9 各用几根（1 两根、7 三根、4 四根、2 3 5 五根、0 6 9 六根、8 七根）。
 * 第一招 先数根数：17 根最大三位数 995、最小 200（百位 1 剩 15 根摆不下）；7 根两位数几个（2+5、3+4，8 个）；你来试 9 根最小三位数 112。
 * 第二招 拿走、添上（冲突：不让全用上，拿走几根）：变身 8→0 6 9，9→3 5，7→1；88 拿 3 根最小 20；2014 添 5 根最大 8844；你来试 86 拿 2 根最大 95。
 * 第三招 移一移（冲突：不拿走也不添，挪一挪）：自己挪一根就变 2↔3 6↔9；828 移 2 根最大 998；你来试 56 移 1 根最大 95。
 * 第四招 算式移火柴（冲突：算式不对）：43 + 15 = 26 → 43 − 15 = 28；你来试 29 − 20 = 19 少了 10，2 自己挪一根变 3 → 39 − 20 = 19。
 * 挑战：11 根全用上，能摆出的最大的数（几位都行）→ 71111（位数越多越大）。
 * 拓展：一个数比它用的火柴根数多 361 → 371（讲解页 think）。
 * 所有例题都用出题器 js/aoshu-topic-huochaijj.js 的穷举核对过。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420', PURPLE = '#8a5cc4'

  /* 配音读音：名词「数」都读 shù（树），动词另写 */
  function rd(s) {
    return s.replace(/数一数/g, '蜀一蜀').replace(/先数/g, '先蜀').replace(/数/g, '树').replace(/重/g, '虫')
  }
  function B(sub, say, o) {
    o = o || {}
    var b = { sub: sub, say: say }
    if (/[数重]/.test(say)) b.tts = rd(say)
    if (o.tts) b.tts = o.tts
    ;['pause', 'rate', 'pitch'].forEach(function (k) { if (o[k] !== undefined) b[k] = o[k] })
    return b
  }
  function stagger(at, d) {
    if (!Array.isArray(at)) return [at, d]
    if (typeof at[1] === 'string') return [at[0], at[1], (at[2] || 0) + d]
    return [at[0], (at[1] || 0) + d]
  }
  function lbl(x, y, s, color, at, o) {
    o = o || {}
    return { t: 'txt', id: o.id, x: x, y: y, s: s, size: o.size || 44, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, glow2: o.glow2, move: o.move, dim: o.dim, overlapOk: true }
  }
  function fill(id, at, val) { return { t: 'fill', id: id, at: at, val: val } }
  function svgc(cx, cy, w, h, html, at, o) {
    o = o || {}
    return { t: 'svg', id: o.id, x: cx, y: cy, w: w, h: h, html: html, at: at, out: o.out, glow: o.glow, anim: o.anim, dim: o.dim, move: o.move, overlapOk: true }
  }
  function node(cx, cy, w, text, color, at, o) {
    o = o || {}
    var fs = o.size || 42, h = fs + 34
    var html = '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="14" fill="#fffaf0" stroke="' + color + '" stroke-width="4"/>' +
      '<text x="' + w / 2 + '" y="' + (h / 2 + fs * 0.36) + '" font-family="KL" font-size="' + fs + '" text-anchor="middle" fill="' + INK + '">' + text + '</text>'
    var e = svgc(cx, cy, w, h, html, at, { out: o.out, glow: o.glow, anim: 'pop', dim: o.dim })
    e.overlapOk = false
    return e
  }
  function cross(x, y, at, o) {
    return svgc(x, y, 80, 80, '<path d="M8 8L72 72M72 8L8 72" stroke="' + RED + '" stroke-width="10" stroke-linecap="round"/>', at, { anim: 'pop', out: (o || {}).out })
  }
  function think(id, at) { return { t: 'think', x: 960, y: 790, at: at, from: 5, pulse: id } }
  function stamp(x, y, s, at, o) { return { t: 'stamp', x: x, y: y, s: s, color: RED, size: (o && o.size) || 62, rot: -6, at: at } }

  /* ---------------- 火柴摆的数字 ---------------- */
  var SEG = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg']
  var CNT = SEG.map(function (s) { return s.length })
  /* 段的两端（单位 L）：横的火柴头朝右，竖的朝上 */
  var GE = { a: [0, 0, 1, 0], b: [1, 1, 1, 0], c: [1, 2, 1, 1], d: [0, 2, 1, 2], e: [0, 2, 0, 1], f: [0, 1, 0, 0], g: [0, 1, 1, 1] }
  var OPH = [0.2, 1, 1.15, 1], OPV = [0.675, 1.48, 0.675, 0.52], EQ1 = [0.2, 0.76, 1.15, 0.76], EQ2 = [0.2, 1.24, 1.15, 1.24]
  function cellW(c, L) { return c >= '0' && c <= '9' ? L * 1.55 : L * 1.75 }
  function widthOf(str, L) { var w = 0; for (var i = 0; i < str.length; i++) w += cellW(str[i], L); return w - L * 0.55 }
  function stickEl(p, x, y, L, o) {
    o = o || {}
    return { t: 'match', x1: x + p[0] * L, y1: y + p[1] * L, x2: x + p[2] * L, y2: y + p[3] * L, at: o.at, out: o.out, glow: o.glow, glow2: o.glow2, move: o.move, anim: o.anim, wood: o.wood, overlapOk: true }
  }
  /* str 摆在中心 cx、顶 y，L 一根火柴长。o.at 统一出现时刻；o.sk(i, seg) 给某一根的覆盖（out / glow…）；
     o.add = [{i, seg, at, from: [i2, seg2]}]：添上的那根（from 给出就从那根的位置滑过来）。
     返回 { els, cx: [每个字符中心 x] } */
  function num(str, cx, y, L, o) {
    o = o || {}
    var x = cx - widthOf(str, L) / 2, els = [], xs = [], pos = []
    for (var i = 0; i < str.length; i++) {
      var c = str[i], segs = c >= '0' && c <= '9' ? SEG[+c].split('') : c === '+' ? ['h', 'v'] : c === '-' ? ['h'] : c === '=' ? ['q1', 'q2'] : []
      pos.push(x); xs.push(x + (c >= '0' && c <= '9' ? L / 2 : L * 0.675))
      segs.forEach(function (sg) {
        var p = GE[sg] || { h: OPH, v: OPV, q1: EQ1, q2: EQ2 }[sg]
        var ov = (o.sk && o.sk(i, sg)) || {}
        els.push(stickEl(p, x, y, L, { at: ov.at !== undefined ? ov.at : o.at, out: ov.out, glow: ov.glow, glow2: ov.glow2 }))
      })
      x += cellW(c, L)
    }
    ;(o.add || []).forEach(function (a) {
      var p = GE[a.seg] || { h: OPH, v: OPV }[a.seg]
      var e = stickEl(p, pos[a.i], y, L, { at: a.at, glow: a.glow || stagger(a.at, 0.75), anim: 'pop' })
      if (a.from) {
        var q = GE[a.from[1]] || { h: OPH, v: OPV }[a.from[1]]
        var sx = pos[a.from[0]] + (q[0] + q[2]) / 2 * L, sy = y + (q[1] + q[3]) / 2 * L
        var dx = pos[a.i] + (p[0] + p[2]) / 2 * L, dy = y + (p[1] + p[3]) / 2 * L
        e.move = [a.at, sx - dx, sy - dy]
        e.anim = undefined
      }
      els.push(e)
    })
    return { els: els, cx: xs }
  }
  /* 第 i 个字符下面写「几根」 */
  function cntLbl(str, cx, y, L, at, o) {
    o = o || {}
    var r = num(str, cx, 0, L, {}), out = []
    for (var i = 0; i < str.length; i++) {
      if (!(str[i] >= '0' && str[i] <= '9')) continue
      out.push(lbl(r.cx[i], y, (o.word ? CNT[+str[i]] + ' 根' : String(CNT[+str[i]])), o.color || BLUE, o.ats ? o.ats[i] : stagger(at, i * 0.35), { size: o.size || 40, font: 'kl', out: o.out }))
    }
    return out
  }

  var S = []

  /* ---------- 0 开场 ---------- */
  S.push({
    tag: null,
    beats: [
      B('小朋友，你好！', '小朋友，你好！', { pitch: '+5Hz' }),
      B('今天用火柴棒摆数字，拿一拿、添一添、挪一挪！', '今天用火柴棒摆数字，拿一拿，添一添，挪一挪！')
    ],
    els: [
      { t: 'txt', x: 960, y: 200, s: '奥数 · 线与图形 · 进阶', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 330, s: '火柴棒游戏（进阶）', size: 104, at: [0, 0.2] }
    ].concat(num('2026', 960, 520, 90, { sk: function (i) { return { at: [1, '摆数字', i * 0.25] } } }).els)
  })

  /* ---------- 1 先想一想 ---------- */
  S.push({
    tag: '先想一想',
    beats: [
      B('这个 828 是用火柴棒摆的。', '这个八百二十八，是用火柴棒摆的。'),
      B('移动其中 2 根，还是三位数，最大能变成几？', '移动其中两根，还是三位数，最大能变成几？', { rate: '-6%' }),
      B('先别急，学完今天的四招，你就会了！', '先别急，学完今天的四招，你就会了！', { pitch: '+5Hz' })
    ],
    els: num('828', 960, 300, 120, { at: [0, 0.3] }).els.concat([
      lbl(960, 760, '移动 2 根 → 最大的三位数？', RED, [1, '移动'], { size: 58 })
    ])
  })

  /* ---------- 2 先认识：每个数字几根 ---------- */
  var KX = [210, 390, 570, 750, 930, 1110, 1290, 1470, 1650]
  var KN = '1742350698'
  S.push({
    tag: '先认识 | 每个数字用几根',
    beats: [
      B('火柴棒摆的数字，每个用几根，先记住。', '火柴棒摆的数字，每个用几根，先记住。'),
      B('1 最省，2 根；7 是 3 根；4 是 4 根。', '一最省，两根；七是三根；四是四根。'),
      B('2、3、5 都是 5 根；0、6、9 都是 6 根。', '二、三、五，都是五根；零、六、九，都是六根。'),
      B('8 最多，7 根。', '八最多，七根。', { pitch: '+5Hz' })
    ],
    els: (function () {
      var e = [], L = 70, y = 300
      var groups = [['1', [1, '一最省']], ['7', [1, '七是']], ['4', [1, '四是']], ['2', [2, '二']], ['3', [2, '三']], ['5', [2, '五']], ['0', [2, '零']], ['6', [2, '六']], ['9', [2, '九']], ['8', [3, '八最多']]]
      var xs = [170, 330, 490, 680, 840, 1000, 1190, 1350, 1510, 1700]
      groups.forEach(function (g, k) {
        e = e.concat(num(g[0], xs[k], y, L, { at: [0, 0.2 + k * 0.12] }).els)
        e.push(lbl(xs[k] + 0, y + 200, CNT[+g[0]] + ' 根', [BLUE, BLUE, BLUE, GREEN, GREEN, GREEN, ORANGE, ORANGE, ORANGE, RED][k], g[1], { size: 44 }))
      })
      e.push({ t: 'band', x: 330, y: 400, w: 470, h: 330, color: 'rgba(63,127,196,0.10)', at: [1, 0] })
      e.push({ t: 'band', x: 840, y: 400, w: 470, h: 330, color: 'rgba(61,154,92,0.12)', at: [2, 0] })
      e.push({ t: 'band', x: 1350, y: 400, w: 470, h: 330, color: 'rgba(224,154,43,0.14)', at: [2, '零'] })
      e.push({ t: 'band', x: 1700, y: 400, w: 170, h: 330, color: 'rgba(217,68,58,0.12)', at: [3, 0] })
      e.push(lbl(960, 690, '1→2　7→3　4→4　2 3 5→5　0 6 9→6　8→7', INK, [3, '七根'], { size: 50 }))
      return e
    })()
  })

  /* ---------- 3 知识地图 ---------- */
  var MX = [270, 730, 1190, 1650]
  var SIT = ['一共几根全用上', '拿走、添上几根', '只能挪几根', '算式不对']
  var MV = ['① 先数根数', '② 拿走、添上', '③ 移一移', '④ 算式移火柴']
  var MC = [BLUE, GREEN, ORANGE, RED]
  var MA = [[0, '全用上'], [0, '拿走'], [0, '挪几根'], [0, '算式']]
  var MB = [[1, '先数'], [1, '拿走添上'], [1, '移一移'], [1, '算式移火柴']]
  function mapEls(at, lit) {
    var e = [node(960, 200, 440, '火柴棒游戏（进阶）', INK, at, { size: 42 })]
    MX.forEach(function (x, k) { e.push({ t: 'seg', x1: 960, y1: 240, x2: x, y2: 360, color: GREY, sw: 5, at: lit ? at : MA[k] }) })
    MX.forEach(function (x, k) { e.push(node(x, 405, 420, SIT[k], MC[k], lit ? at : MA[k], { size: 36 })) })
    MX.forEach(function (x, k) { e.push({ t: 'varrow', x: x, y1: 452, y2: 540, color: GREY, at: lit ? at : MB[k] }) })
    MX.forEach(function (x, k) { e.push(node(x, 595, 420, MV[k], MC[k], lit ? at : MB[k], { size: 38 })) })
    return e
  }
  S.push({
    tag: '今天学什么',
    beats: [
      B('全用上？拿走添上？只能挪？算式不对？', '一共几根全用上？拿走、添上几根？只能挪几根？还是算式不对？'),
      B('四招：先数根数、拿走添上、移一移、算式移火柴！', '今天四招：先数根数，拿走添上，移一移，还有算式移火柴！')
    ],
    els: mapEls(0, false)
  })

  /* ---------- 4 第一招：17 根最大三位数 ---------- */
  var P3 = [660, 960, 1260]
  function slots3(at, y) {
    return P3.map(function (x, k) { return svgc(x, y, 190, 270, '<rect x="5" y="5" width="180" height="260" rx="16" fill="none" stroke="' + GREY + '" stroke-width="5" stroke-dasharray="16 12"/>', at) })
  }
  S.push({
    tag: '第一招 | 先数根数',
    beats: [
      B('第一招：先数根数。17 根全用上，摆最大三位数。', '第一招：先数根数。十七根火柴，全用上，摆一个最大的三位数。'),
      B('每一位最少 2 根、最多 7 根。', '每一位，最少两根，最多七根。'),
      B('百位放最大的 9，用 6 根，还剩 11 根，够摆。', '百位放最大的九，用六根，还剩十一根，后面两位够摆。'),
      B('十位也放 9，又用 6 根，还剩 5 根。', '十位也放九，又用六根，还剩五根。'),
      B('5 根能摆 2、3、5，挑最大的 5：最大是 **995**！', '五根能摆二、三、五，挑最大的五：最大是九百九十五！', { pause: 1 })
    ],
    els: slots3(0, 470).concat([
      lbl(960, 210, '17 根 → 最大的三位数', INK, [0, '十七根'], { size: 54 }),
      lbl(960, 300, '每一位：2 ～ 7 根', BLUE, [1, '每一位'], { size: 48 }),
      lbl(660, 660, '6 根', BLUE, [2, '用六根'], { size: 44 }),
      lbl(1620, 420, '剩 11', GREY, [2, '还剩'], { size: 46, out: [3, '还剩'] }),
      lbl(960, 660, '6 根', BLUE, [3, '又用六根'], { size: 44 }),
      lbl(1620, 420, '剩 5', GREY, [3, '还剩'], { size: 46 }),
      lbl(1260, 660, '5 根', BLUE, [4, '挑最大'], { size: 44 }),
      lbl(1620, 520, '2　3　5', GREEN, [4, '五根能摆'], { size: 46 }),
      stamp(1600, 700, '995', [4, '九百九十五'])
    ]).concat(num('9', 660, 370, 100, { at: [2, '九'] }).els).concat(num('9', 960, 370, 100, { at: [3, '九'] }).els).concat(num('5', 1260, 370, 100, { at: [4, '挑最大'] }).els)
  })

  /* ---------- 5 第一招：17 根最小三位数 ---------- */
  S.push({
    tag: '第一招 | 最小的数',
    beats: [
      B('还是 17 根，摆最小的三位数呢？', '还是十七根，摆最小的三位数呢？', { rate: '-6%' }),
      B('百位放 1？剩 15 根，后两位最多用 14 根！', '百位放一？剩十五根，后面两位最多用十四根，用不完！'),
      B('百位不能是 0，往上挑 2：用 5 根，剩 12 根。', '百位不能是零，再往上挑：二，用五根，剩十二根，可以了。'),
      B('十位、个位都放最小的 0：最小是 **200**！', '十位放最小的零，个位剩六根，也放零：最小是两百！', { pause: 1 })
    ],
    els: slots3(0, 470).concat([
      lbl(960, 210, '17 根 → 最小的三位数', INK, [0, '十七根'], { size: 54 }),
      lbl(1620, 330, '1：剩 15 根', GREY, [1, '剩十五根'], { size: 44 }),
      lbl(1620, 400, '后两位最多 14', GREY, [1, '最多'], { size: 40 }),
      cross(1820, 360, [1, '用不完']),
      lbl(660, 660, '5 根', BLUE, [2, '用五根'], { size: 44 }),
      lbl(960, 660, '6 根', BLUE, [3, '六根'], { size: 44 }),
      lbl(1260, 660, '6 根', BLUE, [3, '个位'], { size: 44 }),
      stamp(1600, 700, '200', [3, '两百'])
    ]).concat(num('1', 660, 370, 100, { at: [1, '放一'], sk: function () { return { out: [1, '用不完'] } } }).els)
      .concat(num('2', 660, 370, 100, { at: [2, '二'] }).els).concat(num('0', 960, 370, 100, { at: [3, '零'] }).els).concat(num('0', 1260, 370, 100, { at: [3, '也放零'] }).els)
  })

  /* ---------- 6 第一招：7 根能摆几个两位数 ---------- */
  S.push({
    tag: '第一招 | 能摆几个',
    beats: [
      B('7 根火柴全用上，能摆几个不同的两位数？', '七根火柴全用上，能摆几个不同的两位数？', { rate: '-6%' }),
      B('先把 7 拆开：2 加 5，或者 3 加 4。', '先把七拆开：二加五，或者三加四。'),
      B('1 配 2、3、5：12、13、15、21、31、51。', '一配二、三、五：十二、十三、十五，倒过来，二十一、三十一、五十一。'),
      B('3 根是 7，4 根是 4：47、74。', '三根是七，四根是四：四十七、七十四。'),
      B('一共 **8** 个！换个顺序，就是另一个数。', '一共八个！换个顺序，就是另一个数。', { pause: 1 })
    ],
    els: [
      lbl(960, 210, '7 根 → 两位数有几个？', INK, [0, '七根'], { size: 54 }),
      node(560, 340, 300, '2 + 5', BLUE, [1, '二加五'], { size: 46 }),
      node(1360, 340, 300, '3 + 4', ORANGE, [1, '三加四'], { size: 46 }),
      lbl(560, 450, '1　｜　2 3 5', GREY, [2, '一配'], { size: 44 }),
      lbl(560, 550, '12　13　15', BLUE, [2, '十二'], { size: 56 }),
      lbl(560, 640, '21　31　51', BLUE, [2, '倒过来'], { size: 56 }),
      lbl(1360, 450, '7　｜　4', GREY, [3, '三根是七'], { size: 44 }),
      lbl(1360, 550, '47　74', ORANGE, [3, '四十七'], { size: 56 }),
      lbl(960, 760, '6 + 2 = 8（个）', RED, [4, '一共'], { size: 56 }),
      stamp(1500, 760, '8 个', [4, '八个'])
    ]
  })

  /* ---------- 7 第一招：你来试 ---------- */
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('你来试：9 根全用上，最小的三位数？想一想。', '你来试：九根火柴全用上，最小的三位数是几？想一想。', { rate: '-6%', pause: 5 }),
      B('百位 1；十位放 0，个位只剩 1 根，不行。', '百位放一；十位放零，个位只剩一根，摆不出来。'),
      B('十位也放 1，剩 5 根，个位挑最小的 2：**112**！', '十位也放一，剩五根，个位挑最小的二：一百一十二！', { pause: 1 })
    ],
    els: slots3(0, 400).concat([
      lbl(960, 200, '9 根 → 最小的三位数', INK, 0, { size: 54 }),
      { t: 'slot', id: 'q7', x: 1650, y: 620, size: 200, at: [0, '想一想'] },
      think('q7', [0, '想一想', 0.5]),
      lbl(960, 590, '0 要 6 根，只剩 1 根', GREY, [1, '十位放零'], { size: 42, out: [2, 0] }),
      cross(1260, 400, [1, '摆不出来'], { out: [2, 0] }),
      fill('q7', [2, '一百一十二'], '112')
    ]).concat(num('1', 660, 300, 100, { at: [1, '百位放一'] }).els)
      .concat(num('0', 960, 300, 100, { at: [1, '十位放零'], sk: function () { return { out: [2, 0] } } }).els)
      .concat(num('1', 960, 300, 100, { at: [2, '十位也放一'] }).els).concat(num('2', 1260, 300, 100, { at: [2, '最小的二'] }).els)
  })

  /* ---------- 9 第二招：变身 + 88 拿 3 根 ---------- */
  function seq(str, cx, y, L, ats) {
    return num(str, cx, y, L, { sk: function (i) { return { at: ats[i] } } })
  }
  S.push({
    tag: '第二招 | 拿走、添上',
    beats: [
      B('要是让你拿走几根呢？第二招：拿走、添上。', '要是不全用上，让你拿走几根呢？第二招：拿走、添上。'),
      B('先记几个变身：8 拿掉 1 根，能变 0、6、9；', '先记几个变身：八拿掉一根，能变零、六、九；'),
      B('9 拿 1 根变 3、5；7 拿 1 根变 1。', '九拿掉一根，变三、五；七拿掉一根，变一。添上，就倒过来。'),
      B('88 拿走 3 根，还是两位数，最小是几？', '八十八，拿走三根，还是两位数，最小是几？', { rate: '-6%' }),
      B('十位要最小：变 1 得拿 5 根，太多；拿 2 根变 2。', '十位要最小：变成一，要拿五根，太多了；拿两根，变成二。'),
      B('个位 8 拿 1 根变 0：最小是 **20**，不能是 02！', '还剩一根，个位八拿一根，变成零：最小是二十，可不能是零二！', { pause: 1 })
    ],
    els: (function () {
      var e = [], L = 46
      /* 上排：变身 8 → 0 6 9，9 → 3 5，7 → 1 */
      e = e.concat(num('8', 220, 190, L, { at: [1, '八'] }).els)
      e.push(lbl(330, 240, '→', GREY, [1, '能变'], { size: 50 }))
      e = e.concat(num('069', 500, 190, L, { at: [1, '零'] }).els)
      e = e.concat(num('9', 760, 190, L, { at: [2, '九'] }).els)
      e.push(lbl(870, 240, '→', GREY, [2, '变三'], { size: 50 }))
      e = e.concat(num('35', 990, 190, L, { at: [2, '三'] }).els)
      e = e.concat(num('7', 1240, 190, L, { at: [2, '七'] }).els)
      e.push(lbl(1350, 240, '→', GREY, [2, '变一'], { size: 50 }))
      e = e.concat(num('1', 1440, 190, L, { at: [2, '变一'] }).els)
      e.push(lbl(1700, 240, '拿掉 1 根', BLUE, [1, '拿掉一根'], { size: 44 }))
      /* 下排：88 拿 3 根 */
      var r = num('88', 760, 400, 110, {
        at: [3, 0],
        sk: function (i, sg) {
          if (i === 0 && (sg === 'c' || sg === 'f')) return { at: [3, 0], out: [4, '变成二'], glow: [4, '拿两根'] }
          if (i === 1 && sg === 'g') return { at: [3, 0], out: [5, '变成零'], glow: [5, '拿一根'] }
        }
      })
      e = e.concat(r.els)
      e.push(lbl(1350, 470, '拿 2 根：8 → 2', BLUE, [4, '拿两根'], { size: 46 }))
      e.push(lbl(1350, 550, '拿 1 根：8 → 0', BLUE, [5, '个位'], { size: 46 }))
      e.push(stamp(1350, 680, '20', [5, '二十']))
      e.push(lbl(760, 690, '02 ✗', RED, [5, '零二'], { size: 50 }))
      return e
    })()
  })

  /* ---------- 10 第二招：2014 添 5 根 ---------- */
  S.push({
    tag: '第二招 | 添上',
    beats: [
      B('2014 添上 5 根，还是四位数，最大是几？', '二零一四，添上五根，还是四位数，最大是几？', { rate: '-6%' }),
      B('千位 2 添 2 根变 8，最大！还剩 3 根。', '千位的二，添两根变八，最大！还剩三根。'),
      B('百位 0 添 1 根也变 8，还剩 2 根。', '百位的零，添一根，也变八，还剩两根。'),
      B('十位 1 变 7？剩 1 根，4 添 1 根变不成数字！', '十位的一添一根变七？剩下一根，四添一根，变不成数字！'),
      B('1 添 2 根变 4，正好用完：**8844**！', '那就一添两根变四，正好用完：最大是八千八百四十四！', { pause: 1 })
    ],
    els: (function () {
      var e = []
      var r = num('2014', 960, 320, 100, {
        at: 0,
        add: [
          { i: 0, seg: 'c', at: [1, '变八'] }, { i: 0, seg: 'f', at: [1, '变八'] },
          { i: 1, seg: 'g', at: [2, '也变八'] },
          { i: 2, seg: 'a', at: [3, '变七'] },
          { i: 2, seg: 'f', at: [4, '变四'] }, { i: 2, seg: 'g', at: [4, '变四'] }
        ]
      })
      /* 十位先试 7：那根后来拿走 */
      r.els.forEach(function (m) { if (m.at && m.at[1] === '变七') m.out = [4, '那就'] })
      e = e.concat(r.els)
      e.push(lbl(960, 210, '添 5 根 → 最大的四位数', INK, 0, { size: 54 }))
      e.push(lbl(r.cx[0] + 50, 600, '+2', BLUE, [1, '添两根'], { size: 46 }))
      e.push(lbl(r.cx[1] + 50, 600, '+1', BLUE, [2, '添一根'], { size: 46 }))
      e.push(lbl(r.cx[2] + 50, 600, '+1？', GREY, [3, '变七'], { size: 46, out: [4, '那就'] }))
      e.push(lbl(r.cx[3] + 50, 600, '+1 ✗', RED, [3, '变不成'], { size: 46, out: [4, '那就'] }))
      e.push(lbl(r.cx[2] + 50, 600, '+2', BLUE, [4, '变四'], { size: 46 }))
      e.push(lbl(960, 690, '2 + 1 + 2 = 5（根）', GREEN, [4, '正好'], { size: 50 }))
      e.push(stamp(1560, 450, '8844', [4, '八千']))
      return e
    })()
  })

  /* ---------- 11 第二招：你来试 ---------- */
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('你来试：86 拿走 2 根，最大是几？想一想。', '你来试：八十六，拿走两根，还是两位数，最大是几？想一想。', { rate: '-6%', pause: 5 }),
      B('十位 8 拿 1 根变 9，最大；还要再拿 1 根：', '十位八，拿一根变九，最大；还要再拿一根：'),
      B('个位 6 拿 1 根变 5：**95**！', '个位六，拿一根变五：九十五！', { pause: 1 })
    ],
    els: num('86', 760, 300, 110, {
      at: 0,
      sk: function (i, sg) {
        if (i === 0 && sg === 'e') return { at: 0, out: [1, '变九'], glow: [1, '拿一根'] }
        if (i === 1 && sg === 'e') return { at: 0, out: [2, '变五'], glow: [2, '拿一根'] }
      }
    }).els.concat([
      lbl(960, 200, '86 拿走 2 根 → 最大？', INK, 0, { size: 54 }),
      { t: 'slot', id: 'q11', x: 1500, y: 420, size: 200, at: [0, '想一想'] },
      think('q11', [0, '想一想', 0.5]),
      fill('q11', [2, '九十五'], '95')
    ])
  })

  /* ---------- 13 第三招：移一移 ---------- */
  S.push({
    tag: '第三招 | 移一移',
    beats: [
      B('要是不拿走也不添，只能挪一挪呢？第三招：移一移。', '要是不拿走，也不添，只能挪一挪呢？第三招：移一移。'),
      B('移动 1 根，就是拿走 1 根，再添上 1 根。', '移动一根，就是拿走一根，再添上一根。'),
      B('有的数字自己挪 1 根就变：2 变 3，6 变 9。', '有的数字，自己挪一根就变：二变三，六变九。'),
      B('还有 3 和 5、0 和 6、0 和 9，也能互变。', '还有三和五，零和六，零和九，也能自己挪一根互相变。')
    ],
    els: (function () {
      var e = []
      e.push(lbl(960, 210, '移动 = 拿走 + 添上', RED, [1, '移动一根'], { size: 60 }))
      e = e.concat(num('2', 560, 330, 100, { at: 0, sk: function (i, sg) { if (sg === 'e') return { at: 0, out: [2, '变三'] } }, add: [{ i: 0, seg: 'c', at: [2, '变三'], from: [0, 'e'] }] }).els)
      e.push(lbl(560, 600, '2 → 3', BLUE, [2, '变三'], { size: 50 }))
      e = e.concat(num('6', 1360, 330, 100, { at: 0, sk: function (i, sg) { if (sg === 'e') return { at: 0, out: [2, '变九'] } }, add: [{ i: 0, seg: 'b', at: [2, '变九'], from: [0, 'e'] }] }).els)
      e.push(lbl(1360, 600, '6 → 9', BLUE, [2, '变九'], { size: 50 }))
      e.push(lbl(960, 720, '2↔3　3↔5　0↔6　0↔9　6↔9', ORANGE, [3, '还有'], { size: 54 }))
      return e
    })()
  })

  /* ---------- 14 第三招：828 移 2 根 ---------- */
  S.push({
    tag: '第三招 | 828 移 2 根',
    beats: [
      B('回到开头：828 移动 2 根，变最大的三位数。', '回到开头：八百二十八，移动两根，变成最大的三位数。'),
      B('百位 8 拿出左下这根，就变 9，最大！', '百位的八，拿出左下这一根，就变成九，最大！'),
      B('十位 2 也拿出左下这根，再放进 2 根，变成 9！', '十位的二，也拿出左下这一根，再放进两根，变成九！'),
      B('拿出 2 根，放进 2 根，一样多：最大是 **998**！', '拿出两根，放进两根，一样多：最大是九百九十八！', { pause: 1 }),
      B('小心：移动不是拿走，火柴还要放回这个数里。', '小心：移动不是拿走，火柴还要放回这个数里。')
    ],
    els: (function () {
      var r = num('828', 960, 300, 120, {
        at: 0,
        sk: function (i, sg) {
          if (i === 0 && sg === 'e') return { at: 0, out: [1, '变成九'], glow: [1, '左下'] }
          if (i === 1 && sg === 'e') return { at: 0, out: [2, '放进'], glow: [2, '左下'] }
        },
        add: [{ i: 1, seg: 'c', at: [2, '放进'], from: [0, 'e'] }, { i: 1, seg: 'f', at: [2, '放进', 0.4], from: [1, 'e'] }]
      })
      return r.els.concat([
        lbl(r.cx[0] + 60, 640, '拿出 1', BLUE, [1, '拿出'], { size: 44 }),
        lbl(r.cx[1] + 60, 640, '拿出 1 放进 2', BLUE, [2, '放进'], { size: 44 }),
        lbl(960, 730, '拿出 2 = 放进 2', GREEN, [3, '一样多'], { size: 50 }),
        stamp(1560, 450, '998', [3, '九百九十八'])
      ])
    })()
  })

  /* ---------- 15 第三招：你来试 ---------- */
  S.push({
    tag: '第三招 | 你来试',
    beats: [
      B('你来试：56 移动 1 根，最大是几？想一想。', '你来试：五十六，移动一根，还是两位数，最大是几？想一想。', { rate: '-6%', pause: 5 }),
      B('十位 5 添 1 根就变 9；那根从哪儿来？', '十位的五，添一根就变九；那一根从哪儿来？'),
      B('个位 6 拿出左下这根，变 5：**95**！', '个位的六，拿出左下这一根，变成五：九十五！', { pause: 1 })
    ],
    els: num('56', 760, 300, 110, {
      at: 0,
      sk: function (i, sg) { if (i === 1 && sg === 'e') return { at: 0, out: [2, '变成五'], glow: [2, '左下'] } },
      add: [{ i: 0, seg: 'b', at: [2, '变成五'], from: [1, 'e'] }]
    }).els.concat([
      lbl(960, 200, '56 移动 1 根 → 最大？', INK, 0, { size: 54 }),
      { t: 'slot', id: 'q15', x: 1500, y: 420, size: 200, at: [0, '想一想'] },
      think('q15', [0, '想一想', 0.5]),
      lbl(560, 620, '5 + 1 根 → 9', BLUE, [1, '变九'], { size: 44 }),
      fill('q15', [2, '九十五'], '95')
    ])
  })

  /* ---------- 17 第四招：算式移火柴 ---------- */
  S.push({
    tag: '第四招 | 算式移火柴',
    beats: [
      B('火柴摆的算式不对呢？第四招：算式移火柴。', '火柴摆的算式不对呢？第四招：算式移火柴。'),
      B('43 + 15 = 26，先算：43 + 15 = 58。', '四十三加十五等于二十六，移一根让它变对。先算一算：四十三加十五，等于五十八。'),
      B('58 和 26 隔得太远！加号拿走竖的那根变减号：', '五十八和二十六隔得太远！看加号：拿走竖的那一根，变成减号：'),
      B('43 − 15 = 28，还差 2，正好把这根放上。', '四十三减十五，等于二十八，和二十六差二，正好把这一根放上去。', { tts: '四十三减十五，等于二十八，和二十六岔二，正好把这一根放上去。' }),
      B('放到 6 上，6 变 8：43 − 15 = **28**，对了！', '放到六上，六变八：四十三减十五等于二十八，对了！', { pause: 1 })
    ],
    els: (function () {
      var r = num('43+15=26', 960, 330, 80, {
        at: 0,
        sk: function (i, sg) { if (i === 2 && sg === 'v') return { at: 0, out: [2, '变成减号'], glow: [2, '加号'] } },
        add: [{ i: 7, seg: 'b', at: [4, '六变八'], from: [2, 'v'] }]
      })
      return r.els.concat([
        lbl(700, 620, '43 + 15 = 58', BLUE, [1, '五十八'], { size: 52 }),
        lbl(1280, 620, '58 ≠ 26', RED, [2, '隔得太远'], { size: 52 }),
        lbl(700, 710, '43 − 15 = 28', GREEN, [3, '等于二十八'], { size: 52 }),
        stamp(1450, 720, '43 − 15 = 28', [4, '对了'], { size: 54 })
      ])
    })()
  })

  /* ---------- 19 第四招：你来试 ---------- */
  S.push({
    tag: '第四招 | 你来试',
    beats: [
      B('你来试：29 − 20 = 19，移 1 根让它变对。想一想。', '你来试：二十九减二十等于十九，移一根让它变对。想一想。', { rate: '-6%', pause: 5 }),
      B('先算：29 − 20 = 9，比 19 少了 10。', '先算一算：二十九减二十，等于九，比十九少了十。'),
      B('2 自己挪一根变 3，多了 10：39 − 20 = **19**！', '二自己挪一根变成三，正好多了十：三十九减二十，等于十九！', { pause: 1 })
    ],
    els: (function () {
      var r = num('29-20=19', 900, 260, 80, {
        at: 0,
        sk: function (i, sg) { if (i === 0 && sg === 'e') return { at: 0, out: [2, '变成三'], glow: [2, '自己挪'] } },
        add: [{ i: 0, seg: 'c', at: [2, '变成三'], from: [0, 'e'] }]
      })
      return r.els.concat([
        { t: 'slot', id: 'q19', x: 1650, y: 640, size: 160, at: [0, '想一想'] },
        think('q19', [0, '想一想', 0.5]),
        lbl(460, 560, '29 − 20 = 9', BLUE, [1, '等于九'], { size: 50 }),
        lbl(460, 640, '少了 10', RED, [1, '少了十'], { size: 50 }),
        fill('q19', [2, '三十九'], '39')
      ])
    })()
  })

  /* ---------- 21 挑战 ---------- */
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('挑战：11 根全用上，最大的数是几？几位都行！', '挑战：十一根火柴，全用上，能摆出的最大的数是几？几位数都行！', { rate: '-6%' }),
      B('这次用哪一招？想一想。', '这次用哪一招？想一想。', { pause: 5 }),
      B('先数根数！位数越多，数越大。1 最省，每位 2 根。', '先数根数！位数越多，数越大。一最省，每位两根。'),
      B('11 根最多摆 5 位：5 个 1 用 10 根，还多 1 根。', '十一根，最多摆五位：五个一，用十根，还多一根。'),
      B('多的 1 根添到最高位，1 变 7：**71111**！', '多的一根，添到最高位，一变七：七万一千一百一十一！', { pause: 1 })
    ],
    els: (function () {
      var e = [lbl(960, 200, '11 根 → 最大的数（几位都行）', INK, 0, { size: 54 })]
      e.push({ t: 'slot', id: 'q21', x: 1650, y: 620, size: 160, at: [1, '想一想'] })
      e.push(think('q21', [1, '想一想', 0.5]))
      e.push(node(500, 330, 340, '① 先数根数', BLUE, [2, '先数根数'], { size: 42 }))
      var r = num('11111', 760, 420, 80, { sk: function (i) { return { at: [3, '五个一', i * 0.2] } }, add: [{ i: 0, seg: 'a', at: [4, '一变七'] }] })
      e = e.concat(r.els)
      e.push(lbl(760, 660, '2 + 2 + 2 + 2 + 2 = 10，还多 1', GREY, [3, '还多'], { size: 42 }))
      e.push(fill('q21', [4, '七万'], '<span style="font-size:42%">71111</span>'))
      return e
    })()
  })

  /* ---------- 22 口诀 ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      B('记住口诀：', '记住口诀：'),
      B('一二七四根数少，八用七根数最多；', '一二七四根数少，八用七根数最多；', { rate: '-15%', tts: '一二七四根树少，八用七根树最多；' }),
      B('根数一定分到位，高位挑好再往后；', '根数一定分到位，高位挑好再往后；', { rate: '-15%', tts: '根树一定分到位，高位挑好再往后；' }),
      B('拿走添上看变身，移动拿几放几个；', '拿走添上看变身，移动拿几放几个；', { rate: '-15%' }),
      B('算式先算差多少，加减一变或一多一少。', '算式先算差多少，加减一变，或一多一少。', { rate: '-15%', tts: '算式先算岔多少，加减一变，或一多一少。' })
    ],
    els: [
      { t: 'paper', x: 960, y: 480, w: 1600, h: 640, at: 0 },
      { t: 'chant', x: 960, y: 270, s: '一二七四根数少，八用七根数最多；', color: BLUE, size: 54, at: 1 },
      { t: 'chant', x: 960, y: 410, s: '根数一定分到位，高位挑好再往后；', color: GREEN, size: 54, at: 2 },
      { t: 'chant', x: 960, y: 550, s: '拿走添上看变身，移动拿几放几个；', color: ORANGE, size: 54, at: 3 },
      { t: 'chant', x: 960, y: 690, s: '算式先算差多少，加减一变或一多一少。', color: RED, size: 54, at: 4 }
    ]
  })

  /* ---------- 23 结尾 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      B('今天学会了四招，火柴怎么动都不怕！', '今天学会了四招，火柴怎么动都不怕！'),
      B('想一想：一个数，比它用的火柴根数多 361，', '想一想：有一个数，比它用的火柴根数多三百六十一，'),
      B('这个数是几？', '这个数是几？', { rate: '-6%', pause: 1 }),
      B('快去练习纸上试试吧！', '快去练习纸上，试试吧！')
    ],
    els: mapEls(0, true).concat(MX.map(function (x) { return { t: 'check', x: x + 175, y: 665, at: 0, sfx: false } })).concat([
      lbl(960, 740, '这个数 − 它用的根数 = 361', RED, [1, '想一想'], { size: 48, out: [3, 0] }),
      lbl(960, 820, '这个数 = ？', RED, [2, '是几'], { size: 50, out: [3, 0] }),
      { t: 'tape', x: 960, y: 790, s: '去练习纸上试试吧！', size: 50, at: [3, '练习纸'] }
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
    return { tag: '火柴棒游戏（进阶） | 学到哪了', beats: [{ sub: say, say: say, pitch: '+5Hz', pause: 0.3 }], els: e }
  }
  /* 0 开场 1 引入 2 先认识 3 地图 4 最大 5 最小 6 几个 7 你来试 | 8 拿走 9 添上 10 你来试 | 11 移一移 12 828 13 你来试 | 14 算式 15 你来试 | 16 挑战 17 口诀 18 结尾 */
  S.splice(16, 0, mapScene(4))
  S.splice(14, 0, mapScene(3))
  S.splice(11, 0, mapScene(2))
  S.splice(8, 0, mapScene(1))

  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 线与图形 · 进阶', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 280, s: '火柴棒游戏（进阶）', size: 104, at: 0 },
      { t: 'txt', x: 960, y: 430, s: '先数根数 · 拿走添上 · 移一移 · 算式移火柴', size: 50, color: RED, font: 'kl', at: 0 }
    ].concat(num('43-15=28', 960, 560, 90, { at: 0 }).els)
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
