/* 枚举（进阶）· 讲解视频分镜 v1（2026-12-12，method 四招；对照学而思大白本一年级第 5 讲 简单枚举，招式从案例篇视频板书总结）
 * 先想一想：取卡片凑和、上升数、几天去哪、排队有条件 ——「枚举法初步」那一课的招还够不够？
 * 第一招 从小到大写：1～8 取 3 张和是 9：126、135（144 重复不行）、234，最小是 3 时 3 + 4 + 5 = 12 停，3 种（combos 核过）。
 *   你来试：1～7 取 3 张和是 11：137、146、236、245，4 种（combos 核过）。
 * 第二招 按位数分类（冲突：位数不一样）：1、2、3、4 的上升数 6 + 4 + 1 = 11（monoNums 核过）。
 *   你来试：0、2、5 的下降数：20、50、52、520，4 个；02 不算（monoNums 核过）。
 * 第三招 画树形图（冲突：后一天要看前一天）：3 天 A、B、C，相邻不同，第 1 天 A：ABA、ABC、ACA、ACB，4 种（trips 核过）。
 *   你来试：家—公园 2 条、公园—学校 3 条：3 + 3 = 6（routeList 核过）。
 * 第四招 边画边打叉（冲突：有人不能站某个位置）：甲不第 1、乙不第 2、丙不第 3：乙丙甲、丙甲乙，2 种（lineups 核过）。
 *   你来试：甲不第 1、乙不第 3：乙甲丙、乙丙甲、丙乙甲，3 种（lineups 核过）。
 * 挑战「这次用哪一招？」：1、3、5、7 的下降数 6 + 4 + 1 = 11（monoNums 核过）。
 * 拓展：青蛙在 A、B、C 跳 4 次回到 A，几种？（讲解页 think，6 种，只问不答） */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420', PAPER = '#fffaf0', PURPLE = '#8a5cc4'

  /* 配音读音：名词「数」读 shù（树），数一数、数打勾的读 shǔ（蜀）；一行的行读 háng（航） */
  function rd(s) {
    return s.replace(/数一数/g, '蜀一蜀').replace(/数打勾/g, '蜀打勾')
      .replace(/数/g, '树').replace(/不行/g, '不#').replace(/行/g, '航').replace(/不#/g, '不行')
  }
  function B(sub, say, o) {
    o = o || {}
    var b = { sub: sub, say: say }
    if (/[数行]/.test(say)) b.tts = rd(say)
    if (o.tts) b.tts = o.tts
    ;['pause', 'rate', 'pitch', 'polyOk'].forEach(function (k) { if (o[k] !== undefined) b[k] = o[k] })
    return b
  }
  function lbl(x, y, s, color, at, o) {
    o = o || {}
    return { t: 'txt', id: o.id, x: x, y: y, s: s, size: o.size || 40, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, glow2: o.glow2, dim: o.dim, overlapOk: true }
  }
  function svg(cx, cy, w, h, html, at, o) {
    o = o || {}
    return { t: 'svg', id: o.id, x: cx, y: cy, w: w, h: h, html: html, at: at, out: o.out, glow: o.glow, glow2: o.glow2, anim: o.anim, dim: o.dim, draw: o.draw, dur: o.dur, move: o.move, overlapOk: true }
  }
  function node(cx, cy, w, text, color, at, o) {
    o = o || {}
    var fs = o.size || 42, h = fs + 34
    var html = '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="14" fill="' + PAPER + '" stroke="' + color + '" stroke-width="4"/>' +
      '<text x="' + w / 2 + '" y="' + (h / 2 + fs * 0.36) + '" font-family="KL" font-size="' + fs + '" text-anchor="middle" fill="' + INK + '">' + text + '</text>'
    var e = svg(cx, cy, w, h, html, at, { out: o.out, glow: o.glow, anim: 'pop', dim: o.dim })
    e.overlapOk = false
    return e
  }
  function cross(x, y, at, o) {
    o = o || {}
    var s = o.size || 64
    return svg(x, y, s, s, '<svg viewBox="0 0 80 80" width="' + s + '" height="' + s + '"><path d="M10 10L70 70M70 10L10 70" stroke="' + RED + '" stroke-width="11" stroke-linecap="round"/></svg>', at, { anim: 'pop', out: o.out })
  }
  function tick(x, y, at, o) {
    o = o || {}
    var s = o.size || 60
    return svg(x, y, s, s, '<svg viewBox="0 0 80 80" width="' + s + '" height="' + s + '"><path d="M10 42L32 64L72 14" fill="none" stroke="' + GREEN + '" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></svg>', at, { anim: 'pop', out: o.out })
  }
  function card(s, x, y, size, at, o) {
    o = o || {}
    return { t: 'dcard', s: String(s), x: x, y: y, size: size, at: at, out: o.out, glow: o.glow, color: o.color }
  }
  function cards(list, cx, y, size, gap, at, o) {
    return list.map(function (v, i) { return card(v, cx + (i - (list.length - 1) / 2) * gap, y, size, at, o) })
  }
  /* 树形图：一个节点（字 + 淡圈）和连到父节点的线 */
  function tn(x, y, s, color, at, o) {
    o = o || {}
    var e = [svg(x, y, 76, 76, '<circle cx="38" cy="38" r="33" fill="' + PAPER + '" stroke="' + (color || INK) + '" stroke-width="4"/>', at, { anim: 'pop', out: o.out })]
    e.push(lbl(x, y, s, color || INK, at, { size: o.size || 46, font: /[A-Za-z0-9]/.test(s) ? 'num' : 'kl', glow: o.glow, out: o.out }))
    return e
  }
  function edge(p, c, at, o) {
    o = o || {}
    var dx = c[0] - p[0], dy = c[1] - p[1], L = Math.sqrt(dx * dx + dy * dy), k = 40 / L
    return { t: 'seg', x1: p[0] + dx * k, y1: p[1] + dy * k, x2: c[0] - dx * k, y2: c[1] - dy * k, color: o.color || GREY, sw: 5, at: at, out: o.out }
  }
  /* 带线的子节点 */
  function kid(p, c, s, color, at, o) { return [edge(p, c, at, o)].concat(tn(c[0], c[1], s, color, at, o)) }
  function heads(xs, y, names, at) { return xs.map(function (x, i) { return lbl(x, y, names[i], GREY, at, { size: 36 }) }) }

  var S = []

  /* ---------- 0 开场 ---------- */
  S.push({
    tag: null,
    beats: [
      B('小朋友，你好！', '小朋友，你好！', { pitch: '+5Hz' }),
      B('今天学枚举的进阶：题目绕起来，也能不重不漏！', '今天学枚举的进阶：题目绕起来，也能不重不漏！')
    ],
    els: [
      { t: 'txt', x: 960, y: 200, s: '奥数 · 计数与枚举 · 进阶', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 340, s: '枚举（进阶）', size: 110, at: [0, 0.2] },
      lbl(960, 560, '从小到大写 · 按位数分类 · 画树形图 · 边画边打叉', GREY, [1, '进阶'], { size: 46 })
    ]
  })

  /* ---------- 1 先想一想 ---------- */
  var PX = [300, 760, 1200, 1620]
  S.push({
    tag: '先想一想',
    beats: [
      B('「枚举法初步」那课学过：排好顺序列，不回头。', '「枚举法初步」那一课学过：排好顺序列，不回头。'),
      B('可今天的题更绕：1～8 取 3 张卡片，凑成 9；', '今天的题更绕：一到八，取三张卡片，凑成九；'),
      B('1、2、3、4，能摆几个上升数；', '一、二、三、四，能摆几个上升数；'),
      B('3 天去 3 个地方，第 2 天去哪，要看第 1 天；', '三天去三个地方，第二天去哪，要看第一天；'),
      B('排队时，有人不能站某个位置……', '排队时，有人不能站某个位置……'),
      B('这些，又该怎么列，才能不重不漏？', '这些，又该怎么列，才能不重不漏？', { pitch: '+8Hz', pause: 0.6 })
    ],
    els: [].concat(
      cards([1, 2, 3, 4, 5, 6, 7, 8], PX[0], 420, 58, 54, [1, '一到八']),
      [lbl(PX[0], 540, '取 3 张，凑成 9', BLUE, [1, '凑成九'], { size: 40 })],
      cards([1, 2, 3, 4], PX[1], 420, 80, 74, [2, '一、二']),
      [lbl(PX[1], 540, '几个上升数？', RED, [2, '上升'], { size: 40 })],
      [lbl(PX[2], 420, 'A → ? → ?', INK, [3, '三天'], { size: 54, font: 'num' }),
        lbl(PX[2], 540, '后一天看前一天', GREEN, [3, '要看'], { size: 40 }),
        lbl(PX[3], 420, '甲 乙 丙', INK, [4, '排队'], { size: 58 }),
        lbl(PX[3], 540, '甲不排第 1 个', ORANGE, [4, '不能站'], { size: 40 }),
        { t: 'stamp', x: 960, y: 740, s: '怎么列？', color: RED, size: 64, rot: -3, at: [5, '怎么列'] }]
    )
  })

  /* ---------- 2 地图 ---------- */
  var MX = [270, 720, 1170, 1620]
  var SIT = ['取卡片凑和', '上升数、下降数', '一步接一步', '谁不能站哪']
  var MV = ['① 从小到大写', '② 按位数分类', '③ 画树形图', '④ 边画边打叉']
  var MC = [BLUE, RED, GREEN, ORANGE]
  var MA = [[0, '取卡片'], [1, '上升数'], [2, '一步'], [3, '谁不能']]
  var MB = [[0, '第一招'], [1, '第二招'], [2, '第三招'], [3, '第四招']]
  function mapEls(at, lit) {
    var e = [node(960, 210, 420, '枚举（进阶）', INK, at, { size: 44 })]
    MX.forEach(function (x, k) { e.push({ t: 'seg', x1: 960, y1: 250, x2: x, y2: 360, color: GREY, sw: 5, at: lit ? at : MA[k] }) })
    MX.forEach(function (x, k) { e.push(node(x, 405, 410, SIT[k], MC[k], lit ? at : MA[k], { size: 38 })) })
    MX.forEach(function (x, k) { e.push({ t: 'varrow', x: x, y1: 452, y2: 540, color: GREY, at: lit ? at : MB[k] }) })
    MX.forEach(function (x, k) { e.push(node(x, 595, 410, MV[k], MC[k], lit ? at : MB[k], { size: 36 })) })
    return e
  }
  S.push({
    tag: '今天学什么',
    beats: [
      B('取卡片凑和：第一招，从小到大写；', '取卡片凑和：第一招，从小到大写；'),
      B('上升数、下降数：第二招，按位数分类；', '上升数、下降数：第二招，按位数分类；'),
      B('一步接一步：第三招，画树形图；', '一步接一步：第三招，画树形图；'),
      B('谁不能站哪：第四招，边画边打叉。', '谁不能站哪：第四招，边画边打叉。', { pause: 0.4 })
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 第一招：从小到大写（1～8 取 3 张和是 9） ---------- */
  var RY = [500, 610, 720], CX3 = [700, 1000, 1300]
  S.push({
    tag: '第一招 | 从小到大写',
    beats: [
      B('第一招：从小到大写。1～8 八张卡片，取 3 张，', '第一招：从小到大写。一到八，八张卡片，取三张，'),
      B('加起来是 9，有几种不同的取法？', '加起来是九，有几种不同的取法？', { rate: '-6%' }),
      B('小心：1、2、6 和 2、1、6 是同一组，只算一种！', '先小心：一、二、六，和二、一、六，是同一组卡片，只算一种！'),
      B('所以按最小的那张分类，每张都比前一张大。', '所以按最小的那张分类，每张都比前一张大。'),
      B('最小是 1：第二张试 2，第三张要 6：1、2、6！', '最小是一：第二张试二，第三张要六：一、二、六！'),
      B('第二张试 3，第三张要 5：1、3、5！', '第二张试三，第三张要五：一、三、五！'),
      B('第二张试 4，第三张又是 4，不行。', '第二张试四，第三张又是四，不行。'),
      B('最小是 2：2、3、4！', '最小是二：二、三、四！'),
      B('最小是 3：3 + 4 + 5 = 12，比 9 大了，停！', '最小是三：三加四加五，十二，已经比九大了，停！', { pitch: '+5Hz' }),
      B('2 + 1 = 3，一共 **3** 种！', '二加一，等于三，一共三种！', { pause: 1 })
    ],
    els: [].concat(
      cards([1, 2, 3, 4, 5, 6, 7, 8], 960, 270, 96, 100, 0),
      [lbl(960, 385, '取 3 张，和是 9', BLUE, [1, '加起来'], { size: 46 }),
        lbl(760, 500, '1 + 2 + 6', INK, [2, '一、二、六'], { size: 54, font: 'num', out: [3, 0] }),
        lbl(1160, 500, '2 + 1 + 6', INK, [2, '二、一、六'], { size: 54, font: 'num', out: [3, 0] }),
        { t: 'note', x: 960, y: 620, s: '同一种！', color: RED, at: [2, '只算一种'], out: [3, 0] },
        lbl(330, RY[0], '最小是 1', GREY, [4, '最小是一'], { size: 44 }),
        lbl(CX3[0], RY[0], '1 + 2 + 6', BLUE, [4, '一、二、六'], { size: 54, font: 'num' }),
        lbl(CX3[1], RY[0], '1 + 3 + 5', BLUE, [5, '一、三、五'], { size: 54, font: 'num' }),
        lbl(CX3[2], RY[0], '1 + 4 + 4', GREY, [6, '又是四'], { size: 54, font: 'num' }),
        cross(CX3[2] + 150, RY[0], [6, '不行'], { size: 76 }),
        lbl(330, RY[1], '最小是 2', GREY, [7, '最小是二'], { size: 44 }),
        lbl(CX3[0], RY[1], '2 + 3 + 4', BLUE, [7, '二、三、四'], { size: 54, font: 'num' }),
        lbl(330, RY[2], '最小是 3', GREY, [8, '最小是三'], { size: 44 }),
        lbl(CX3[0] + 60, RY[2], '3 + 4 + 5 = 12', GREY, [8, '十二'], { size: 54, font: 'num' }),
        { t: 'stamp', x: CX3[2], y: RY[2], s: '停！', color: RED, size: 60, rot: -4, at: [8, '停'] },
        { t: 'note', x: 1660, y: 600, s: '一共 3 种', color: RED, at: [9, '一共三种'] }]
    )
  })

  /* ---------- 4 第一招 · 你来试：1～7 取 3 张和是 11 ---------- */
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('你来试：1～7 七张卡片，取 3 张，加起来是 11，', '你来试：一到七，七张卡片，取三张，加起来是十一，', { rate: '-6%' }),
      B('有几种不同的取法？', '有几种不同的取法？想一想。', { rate: '-6%', pause: 5 }),
      B('最小是 1：1、2 要配 8，没有！137、146；', '最小是一：一、二后面要八，没有八！一、三、七，一、四、六；'),
      B('最小是 2：2、3、6，2、4、5；', '最小是二：二、三、六，二、四、五；'),
      B('最小是 3：3 + 4 + 5 = 12，比 11 大，停。', '最小是三：三加四加五，十二，比十一大，停。'),
      B('2 + 2 = 4，一共 **4** 种！', '二加二，等于四，一共四种！', { pause: 1 })
    ],
    els: [].concat(
      cards([1, 2, 3, 4, 5, 6, 7], 860, 270, 96, 100, [0, 0.2]),
      [lbl(860, 385, '取 3 张，和是 11', BLUE, [0, '加起来'], { size: 46 }),
        { t: 'slot', id: 'q4', x: 1640, y: 560, size: 130, at: [1, '几种'] },
        lbl(1640, 440, '几种取法？', GREY, [1, '几种'], { size: 40 }),
        { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.4], from: 5, pulse: 'q4', out: [2, 0] },
        lbl(330, RY[0], '最小是 1', GREY, [2, '最小是一'], { size: 44 }),
        lbl(CX3[0], RY[0], '1 + 2 + 8', GREY, [2, '要八'], { size: 54, font: 'num' }),
        cross(CX3[0] + 148, RY[0], [2, '没有八'], { size: 66 }),
        lbl(CX3[1], RY[0], '1 + 3 + 7', BLUE, [2, '一、三、七'], { size: 54, font: 'num' }),
        lbl(CX3[2], RY[0], '1 + 4 + 6', BLUE, [2, '一、四、六'], { size: 54, font: 'num' }),
        lbl(330, RY[1], '最小是 2', GREY, [3, '最小是二'], { size: 44 }),
        lbl(CX3[0], RY[1], '2 + 3 + 6', BLUE, [3, '二、三、六'], { size: 54, font: 'num' }),
        lbl(CX3[1], RY[1], '2 + 4 + 5', BLUE, [3, '二、四、五'], { size: 54, font: 'num' }),
        lbl(330, RY[2], '最小是 3', GREY, [4, '最小是三'], { size: 44 }),
        lbl(CX3[0] + 60, RY[2], '3 + 4 + 5 = 12', GREY, [4, '十二'], { size: 54, font: 'num' }),
        { t: 'stamp', x: CX3[2], y: RY[2], s: '停！', color: RED, size: 60, rot: -4, at: [4, '停'] },
        lbl(1640, 720, '2 + 2 = 4', RED, [5, '二加二'], { size: 56, font: 'num' }),
        { t: 'fill', id: 'q4', at: [5, '四种'], val: '4' }]
    )
  })

  /* ---------- 5 第二招：按位数分类（1、2、3、4 的上升数） ---------- */
  var COLX = [500, 1000, 1450], HY = 390
  function colEls(vals, at, color, cx, ys, xs) {
    return vals.map(function (v, i) { return lbl(xs[i % xs.length], ys[Math.floor(i / xs.length)], v, color, at[i], { size: 54, font: 'num' }) })
  }
  S.push({
    tag: '第二招 | 按位数分类',
    beats: [
      B('第二招：按位数分类。像 12、135、1349，', '第二招：按位数分类。像十二，一百三十五，一千三百四十九，'),
      B('一个比一个大，叫「上升数」，至少两位。', '一个数字比一个大，叫「上升数」，至少两位。'),
      B('用 1、2、3、4 摆上升数，能摆几个？', '用一、二、三、四，摆上升数，每张卡片用一次，能摆几个？', { rate: '-6%' }),
      B('有两位、三位、四位，混着写准会漏：先分类！', '有两位、三位、四位，混着写准会漏：先分类！', { pitch: '+5Hz' }),
      B('两位：12、13、14、23、24、34，6 个；', '两位：十二，十三，十四，二十三，二十四，三十四，六个；'),
      B('三位：123、124、134、234，4 个；', '三位：一百二十三，一百二十四，一百三十四，二百三十四，四个；'),
      B('四位：只有 1234，1 个。', '四位：只有一千二百三十四，一个。'),
      B('6 + 4 + 1 = 11，一共 **11** 个！', '六加四加一，十一，一共十一个！', { pause: 1 })
    ],
    els: [].concat(
      [lbl(640, 250, '12   135   1349', BLUE, [0, '十二'], { size: 54, font: 'num' }),
        lbl(640, 320, '上升数：一个比一个大', RED, [1, '上升数'], { size: 40 })],
      cards([1, 2, 3, 4], 1450, 270, 90, 90, [2, '一、二']),
      heads(COLX, HY, ['两位', '三位', '四位'], [3, '两位']),
      [{ t: 'seg', x1: 750, y1: 360, x2: 750, y2: 780, color: GREY, sw: 3, dashed: true, at: [3, '分类'] },
        { t: 'seg', x1: 1230, y1: 360, x2: 1230, y2: 780, color: GREY, sw: 3, dashed: true, at: [3, '分类'] }],
      colEls(['12', '13', '14', '23', '24', '34'], [[4, '十二'], [4, '十三'], [4, '十四'], [4, '二十三'], [4, '二十四'], [4, '三十四']], BLUE, 0, [470, 560, 650], [420, 580]),
      colEls(['123', '124', '134', '234'], [[5, '一百二十三'], [5, '一百二十四'], [5, '一百三十四'], [5, '二百三十四']], GREEN, 0, [470, 560], [920, 1080]),
      [lbl(1450, 470, '1234', ORANGE, [6, '一千'], { size: 54, font: 'num' }),
        lbl(COLX[0], 740, '6 个', GREY, [4, '六个'], { size: 42 }),
        lbl(COLX[1], 740, '4 个', GREY, [5, '四个'], { size: 42 }),
        lbl(COLX[2], 740, '1 个', GREY, [6, '一个'], { size: 42 }),
        lbl(960, 840, '6 + 4 + 1 = 11', RED, [7, '六加四'], { size: 58, font: 'num' })]
    )
  })

  /* ---------- 6 第二招 · 你来试：0、2、5 的下降数 ---------- */
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('你来试：从左往右一个比一个小，叫「下降数」。', '你来试：从左往右，一个比一个小的，叫「下降数」。'),
      B('用 0、2、5 摆下降数，能摆几个？', '用零、二、五，摆下降数，能摆几个？想一想。', { rate: '-6%', pause: 5 }),
      B('两位：20、50、52；', '两位：二十，五十，五十二；'),
      B('小心！0 最小，只能放最后：02 不是两位数，不算！', '小心！零最小，只能放在最后：零二，可不是两位数，不算！', { pitch: '+5Hz' }),
      B('三位：520。', '三位：五百二十。'),
      B('3 + 1 = 4，一共 **4** 个！', '三加一，等于四，一共四个！', { pause: 1 })
    ],
    els: [].concat(
      cards([0, 2, 5], 760, 270, 96, 100, [1, '零、二']),
      [{ t: 'slot', id: 'q6', x: 1620, y: 520, size: 130, at: [1, '几个'] },
        lbl(1620, 400, '几个下降数？', GREY, [1, '几个'], { size: 40 }),
        { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.4], from: 5, pulse: 'q6', out: [2, 0] }],
      heads([560, 1160], HY, ['两位', '三位'], [2, '两位']),
      [lbl(560, 470, '20', BLUE, [2, '二十'], { size: 56, font: 'num' }),
        lbl(560, 560, '50', BLUE, [2, '五十'], { size: 56, font: 'num' }),
        lbl(560, 650, '52', BLUE, [2, '五十二'], { size: 56, font: 'num' }),
        lbl(820, 470, '02', GREY, [3, '零二'], { size: 56, font: 'num' }),
        cross(910, 470, [3, '不算'], { size: 76 }),
        lbl(1160, 470, '520', GREEN, [4, '五百二十'], { size: 56, font: 'num' }),
        lbl(1620, 690, '3 + 1 = 4', RED, [5, '三加一'], { size: 56, font: 'num' }),
        { t: 'fill', id: 'q6', at: [5, '四个'], val: '4' }]
    )
  })

  /* ---------- 7 第三招：画树形图（3 天 A、B、C，第 1 天 A） ---------- */
  var TX = [760, 1060, 1360]
  var A7 = [TX[0], 560], B7 = [TX[1], 440], C7 = [TX[1], 680]
  S.push({
    tag: '第三招 | 画树形图',
    beats: [
      B('小明用 3 天去 A、B、C 三个地方玩，每天去一个，', '小明用三天，去 A、B、C 三个地方玩，每天去一个，'),
      B('相邻两天不同，第 1 天去 A，有几种安排？', '相邻两天，不能去同一个地方。第一天去 A，有几种安排？', { rate: '-6%' }),
      B('一行行列：ABA、ABC、ACB……乱了！', '一行一行列：A B A，A B C，A C B……乱了！', { pitch: '+5Hz' }),
      B('第三招：画树形图！第 1 天的 A，写在最左边。', '第三招：画树形图！第一天的 A，写在最左边。'),
      B('第 2 天不能再去 A：分两叉，B 和 C。', '第二天，不能再去 A：分两叉，B 和 C。'),
      B('B 后面，第 3 天不能去 B：分出 A 和 C；', 'B 后面，第三天不能去 B：分出 A 和 C；'),
      B('C 后面，分出 A 和 B。', 'C 后面，分出 A 和 B。'),
      B('数一数末梢：1、2、3、4，一共 **4** 种！', '数一数树枝的末梢：一、二、三、四，一共四种！', { pause: 1 })
    ],
    els: [].concat(
      [lbl(300, 330, '3 天：A、B、C', INK, 0, { size: 44 }),
        lbl(300, 420, '相邻两天不一样', RED, [1, '相邻'], { size: 40 }),
        lbl(300, 510, '第 1 天去 A', BLUE, [1, '第一天'], { size: 40 }),
        lbl(1060, 360, 'ABA  ABC  ACB  ……', GREY, [2, '一行'], { size: 50, font: 'num', out: [3, 0] }),
        { t: 'stamp', x: 1060, y: 500, s: '乱了！', color: RED, size: 64, rot: -3, at: [2, '乱了'], out: [3, 0] }],
      heads(TX, 250, ['第 1 天', '第 2 天', '第 3 天'], [3, '第三招']),
      tn(A7[0], A7[1], 'A', BLUE, [3, '最左边']),
      kid(A7, B7, 'B', INK, [4, 'B 和']), kid(A7, C7, 'C', INK, [4, '和 C']),
      kid(B7, [TX[2], 380], 'A', INK, [5, '分出 A']), kid(B7, [TX[2], 500], 'C', INK, [5, '和 C']),
      kid(C7, [TX[2], 620], 'A', INK, [6, '分出 A']), kid(C7, [TX[2], 740], 'B', INK, [6, '和 B']),
      [380, 500, 620, 740].map(function (y, i) { return lbl(TX[2] + 80, y, String(i + 1), RED, [7, ['一', '二', '三', '四'][i] + (i < 3 ? '、' : '，')], { size: 40, font: 'num' }) }),
      [{ t: 'note', x: 1700, y: 560, s: '一共 4 种', color: RED, at: [7, '一共四种'] }]
    )
  })

  /* ---------- 8 第三招 · 你来试：家—公园 2 条、公园—学校 3 条 ---------- */
  function routeHTML() {
    var W = 1000, H = 230, Y = 115, BW = 150
    var xs = [20, 425, 830], nm = ['家', '公园', '学校']
    var s = ''
    function roads(x1, x2, labs) {
      labs.forEach(function (l, r) {
        var off = (r - (labs.length - 1) / 2) * 62, cy = Y + off * 2
        s += '<path d="M' + x1 + ' ' + Y + 'Q' + (x1 + x2) / 2 + ' ' + cy + ' ' + x2 + ' ' + Y + '" fill="none" stroke="' + INK + '" stroke-width="5"/>'
        s += '<circle cx="' + (x1 + x2) / 2 + '" cy="' + (Y + off) + '" r="22" fill="' + PAPER + '"/>'
        s += '<text x="' + (x1 + x2) / 2 + '" y="' + (Y + off + 13) + '" font-family="Num" font-size="38" text-anchor="middle" fill="' + (labs.length === 2 ? BLUE : GREEN) + '">' + l + '</text>'
      })
    }
    roads(xs[0] + BW, xs[1], ['a', 'b'])
    roads(xs[1] + BW, xs[2], ['1', '2', '3'])
    nm.forEach(function (n, i) {
      s += '<rect x="' + xs[i] + '" y="' + (Y - 38) + '" width="' + BW + '" height="76" rx="14" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="5"/>'
      s += '<text x="' + (xs[i] + BW / 2) + '" y="' + (Y + 14) + '" font-family="KL" font-size="42" text-anchor="middle" fill="' + INK + '">' + n + '</text>'
    })
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '">' + s + '</svg>'
  }
  var RA = [400, 500], RB = [400, 740], LX = 640
  S.push({
    tag: '第三招 | 你来试',
    beats: [
      B('你来试：家到公园 2 条路，公园到学校 3 条路，', '你来试：家到公园有两条路，公园到学校有三条路，', { rate: '-6%' }),
      B('从家去学校，有几种走法？', '从家去学校，有几种不同的走法？想一想。', { rate: '-6%', pause: 5 }),
      B('画树形图：第 1 段的 a 和 b，写在左边；', '画树形图：第一段的 a 和 b，写在左边；'),
      B('a 后面接 1、2、3，三种；b 后面也是三种；', 'a 后面，接一、二、三，三种；b 后面也是三种；'),
      B('3 + 3 = 6，一共 **6** 种！', '三加三，等于六，一共六种！', { pause: 1 })
    ],
    els: [].concat(
      [svg(860, 285, 1000, 230, routeHTML(), [0, 0.2]),
        { t: 'slot', id: 'q8', x: 1640, y: 560, size: 130, at: [1, '几种'] },
        lbl(1640, 440, '几种走法？', GREY, [1, '几种'], { size: 40 }),
        { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.4], from: 5, pulse: 'q8', out: [2, 0] }],
      tn(RA[0], RA[1], 'a', BLUE, [2, 'a 和']), tn(RB[0], RB[1], 'b', BLUE, [2, '和 b']),
      kid(RA, [LX, 420], '1', GREEN, [3, '接一']), kid(RA, [LX, 500], '2', GREEN, [3, '接一', 0.3]), kid(RA, [LX, 580], '3', GREEN, [3, '接一', 0.6]),
      kid(RB, [LX, 660], '1', GREEN, [3, '后面也是']), kid(RB, [LX, 740], '2', GREEN, [3, '后面也是', 0.3]), kid(RB, [LX, 820], '3', GREEN, [3, '后面也是', 0.6]),
      [lbl(1640, 720, '3 + 3 = 6', RED, [4, '三加三'], { size: 56, font: 'num' }),
        { t: 'fill', id: 'q8', at: [4, '六种'], val: '6' }]
    )
  })

  /* ---------- 9 第四招：边画边打叉（甲不第 1、乙不第 2、丙不第 3） ---------- */
  function rules(list, at) {
    return list.map(function (r, i) { return lbl(290, 330 + i * 90, r, ORANGE, at[i], { size: 42 }) })
  }
  S.push({
    tag: '第四招 | 边画边打叉',
    beats: [
      B('第四招：边画边打叉。甲、乙、丙排成一行，', '第四招：边画边打叉。甲、乙、丙，从左到右排成一行，'),
      B('甲不排第 1，乙不排第 2，丙不排第 3：几种排法？', '甲不排第一个，乙不排第二个，丙不排第三个。有几种排法？', { rate: '-6%' }),
      B('第 1 个：甲不能排第 1，打叉，这一枝不往下画！', '第一个：甲不能排第一，打叉，这一枝，不往下画！'),
      B('乙排第 1：再排甲，丙到了第 3——不行，打叉！', '乙排第一：第二个是甲，最后丙排第三——丙不能排第三，打叉！', { pitch: '+5Hz' }),
      B('第 2 个是丙，最后是甲：都没站错，打勾！', '第二个是丙，最后是甲：都没站错，打勾！'),
      B('丙排第 1：第 2 个是甲，最后是乙，打勾！', '丙排第一：第二个是甲，最后是乙，打勾！'),
      B('第 2 个是乙——乙不能排第 2，打叉！', '第二个是乙——乙不能排第二，打叉！'),
      B('数打勾的，一共 **2** 种！', '数打勾的，一共两种！', { pause: 1 })
    ],
    els: [].concat(
      rules(['甲 不排第 1 个', '乙 不排第 2 个', '丙 不排第 3 个'], [[1, '甲不排'], [1, '乙不排'], [1, '丙不排']]),
      heads(TX, 250, ['第 1 个', '第 2 个', '第 3 个'], [1, '几种', 0.6]),
      tn(TX[0], 340, '甲', INK, [2, '甲不能']), [cross(TX[0] + 80, 340, [2, '打叉'])],
      tn(TX[0], 500, '乙', INK, [3, '乙排第一']),
      kid([TX[0], 500], [TX[1], 450], '甲', INK, [3, '第二个是甲']), kid([TX[1], 450], [TX[2], 450], '丙', INK, [3, '最后丙']), [cross(TX[2] + 80, 450, [3, '打叉'])],
      kid([TX[0], 500], [TX[1], 560], '丙', INK, [4, '第二个是丙']), kid([TX[1], 560], [TX[2], 560], '甲', INK, [4, '最后是甲']), [tick(TX[2] + 80, 560, [4, '打勾'])],
      tn(TX[0], 700, '丙', INK, [5, '丙排第一']),
      kid([TX[0], 700], [TX[1], 650], '甲', INK, [5, '第二个是甲']), kid([TX[1], 650], [TX[2], 650], '乙', INK, [5, '最后是乙']), [tick(TX[2] + 80, 650, [5, '打勾'])],
      kid([TX[0], 700], [TX[1], 760], '乙', INK, [6, '第二个是乙']), [cross(TX[1] + 80, 760, [6, '打叉'])],
      [{ t: 'note', x: 1700, y: 560, s: '一共 2 种', color: RED, at: [7, '一共两种'] }]
    )
  })

  /* ---------- 10 第四招 · 你来试：甲不第 1、乙不第 3 ---------- */
  S.push({
    tag: '第四招 | 你来试',
    beats: [
      B('你来试：甲不排第 1 个，乙不排第 3 个，', '你来试：甲不排第一个，乙不排第三个，', { rate: '-6%' }),
      B('有几种排法？边画边打叉。', '有几种排法？边画边打叉，想一想。', { rate: '-6%', pause: 5 }),
      B('甲排第 1，打叉；乙甲丙、乙丙甲，都打勾；', '甲排第一，打叉；乙排第一：乙甲丙，乙丙甲，都打勾；'),
      B('丙甲乙，乙到了第 3，打叉；丙乙甲，打勾。', '丙排第一：丙甲乙，乙排到了第三，打叉；丙乙甲，打勾。'),
      B('一共 **3** 种！', '一共三种！', { pause: 1 })
    ],
    els: [].concat(
      rules(['甲 不排第 1 个', '乙 不排第 3 个'], [[0, '甲不排'], [0, '乙不排']]),
      heads(TX, 250, ['第 1 个', '第 2 个', '第 3 个'], [0, 0.4]),
      [{ t: 'slot', id: 'q10', x: 1680, y: 460, size: 130, at: [1, '几种'] },
        lbl(1680, 340, '几种排法？', GREY, [1, '几种'], { size: 40 }),
        { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.4], from: 5, pulse: 'q10', out: [2, 0] }],
      tn(TX[0], 340, '甲', INK, [2, '甲排第一']), [cross(TX[0] + 80, 340, [2, '打叉'])],
      tn(TX[0], 500, '乙', INK, [2, '乙排第一']),
      kid([TX[0], 500], [TX[1], 450], '甲', INK, [2, '乙甲丙']), kid([TX[1], 450], [TX[2], 450], '丙', INK, [2, '乙甲丙']), [tick(TX[2] + 80, 450, [2, '都打勾'])],
      kid([TX[0], 500], [TX[1], 560], '丙', INK, [2, '乙丙甲']), kid([TX[1], 560], [TX[2], 560], '甲', INK, [2, '乙丙甲']), [tick(TX[2] + 80, 560, [2, '都打勾'])],
      tn(TX[0], 700, '丙', INK, [3, '丙排第一']),
      kid([TX[0], 700], [TX[1], 650], '甲', INK, [3, '丙甲乙']), kid([TX[1], 650], [TX[2], 650], '乙', INK, [3, '丙甲乙']), [cross(TX[2] + 80, 650, [3, '打叉'])],
      kid([TX[0], 700], [TX[1], 760], '乙', INK, [3, '丙乙甲']), kid([TX[1], 760], [TX[2], 760], '甲', INK, [3, '丙乙甲']), [tick(TX[2] + 80, 760, [3, '打勾'])],
      [{ t: 'fill', id: 'q10', at: [4, '三种'], val: '3' }]
    )
  })

  /* ---------- 11 挑战：1、3、5、7 的下降数 ---------- */
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('挑战：1、3、5、7 能摆几个下降数？用哪一招？', '挑战：用一、三、五、七，摆下降数，能摆几个？这次用哪一招？', { rate: '-6%', pause: 5 }),
      B('第二招，按位数分类！两位的，有 6 个；', '第二招，按位数分类！两位的，从小到大写，有六个；'),
      B('三位的有 4 个，四位的只有 7531。', '三位的有四个，四位的只有七千五百三十一。'),
      B('6 + 4 + 1 = **11** 个！', '六加四加一，一共十一个！', { pitch: '+5Hz', pause: 1 })
    ],
    els: [].concat(
      cards([1, 3, 5, 7], 760, 270, 90, 90, 0),
      [{ t: 'slot', id: 'q11', x: 1620, y: 280, size: 120, at: [0, '几个'] },
        lbl(1400, 280, '几个？', GREY, [0, '几个'], { size: 40 }),
        { t: 'think', x: 960, y: 790, at: [0, '哪一招', 0.4], from: 5, pulse: 'q11', out: [1, 0] },
        { t: 'note', x: 1640, y: 470, s: '第二招', color: RED, at: [1, '第二招'] }],
      heads(COLX, HY, ['两位', '三位', '四位'], [1, '两位']),
      colEls(['31', '51', '53', '71', '73', '75'], [0, 1, 2, 3, 4, 5].map(function (i) { return [1, '从小到大', i * 0.25] }), BLUE, 0, [470, 560, 650], [420, 580]),
      colEls(['531', '731', '751', '753'], [0, 1, 2, 3].map(function (i) { return [2, '三位', i * 0.25] }), GREEN, 0, [470, 560], [920, 1080]),
      [lbl(1450, 560, '7531', ORANGE, [2, '七千'], { size: 54, font: 'num' }),
        lbl(COLX[0], 740, '6 个', GREY, [3, '六加'], { size: 42 }),
        lbl(COLX[1], 740, '4 个', GREY, [3, '四加'], { size: 42 }),
        lbl(1450, 650, '1 个', GREY, [3, '加一'], { size: 42 }),
        lbl(1640, 740, '6 + 4 + 1 = 11', RED, [3, '十一'], { size: 52, font: 'num' }),
        { t: 'fill', id: 'q11', at: [3, '十一'], val: '11' }]
    )
  })

  /* ---------- 12 口诀 ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      B('取卡片，从小到大写；', '记住口诀：取卡片，从小到大写；', { rate: '-12%' }),
      B('上升数，按位数分类；', '上升数，按位数分类；', { rate: '-12%' }),
      B('一步接一步，画棵树；', '一步接一步，画棵树；', { rate: '-12%' }),
      B('有条件，边画边打叉。', '有条件，边画边打叉。', { rate: '-12%' })
    ],
    els: [
      { t: 'paper', x: 960, y: 460, w: 1400, h: 600, at: 0 },
      { t: 'chant', x: 960, y: 290, s: '取卡片，从小到大写；', color: BLUE, size: 60, at: [0, '取卡片'] },
      { t: 'chant', x: 960, y: 410, s: '上升数，按位数分类；', color: RED, size: 60, at: 1 },
      { t: 'chant', x: 960, y: 530, s: '一步接一步，画棵树；', color: GREEN, size: 60, at: 2 },
      { t: 'chant', x: 960, y: 650, s: '有条件，边画边打叉。', color: ORANGE, size: 60, at: 3 }
    ]
  })

  /* ---------- 13 结尾：拓展想一想（青蛙跳） ---------- */
  function pads() {
    var P = [[150, 60], [60, 210], [240, 210]], n = ['A', 'B', 'C'], s = ''
    P.forEach(function (p, i) {
      s += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="58" ry="40" fill="rgba(61,154,92,0.25)" stroke="' + GREEN + '" stroke-width="5"/>'
      s += '<text x="' + p[0] + '" y="' + (p[1] + 14) + '" font-family="Num" font-size="42" text-anchor="middle" fill="' + INK + '">' + n[i] + '</text>'
    })
    return '<svg viewBox="0 0 300 260" width="300" height="260">' + s + '</svg>'
  }
  S.push({
    tag: '今天学会了',
    beats: [
      B('四招都学会了！', '四招都学会了！', { pitch: '+5Hz' }),
      B('想一想：青蛙在 A、B、C 三片荷叶间跳，从 A 起跳，', '想一想：一只青蛙，在 A、B、C 三片荷叶之间跳，从 A 起跳，', { rate: '-6%' }),
      B('跳 4 次正好回到 A，有几种跳法？', '每次跳到另一片荷叶上，跳四次，正好回到 A，有几种跳法？', { rate: '-6%', pause: 1.5 }),
      B('快去练习纸上试试吧！', '快去练习纸上，试试吧！')
    ],
    els: mapEls(0, true).map(function (e) { e.out = [1, 0]; return e }).concat([
      svg(760, 450, 300, 260, pads(), [1, '荷叶'], { out: [3, 0] }),
      lbl(760, 640, '跳 4 次回到 A', GREEN, [2, '回到'], { size: 44, out: [3, 0] }),
      { t: 'slot', x: 1180, y: 450, size: 150, at: [2, '几种'], out: [3, 0] },
      { t: 'tape', x: 960, y: 700, s: '去练习纸上试试吧！', size: 54, at: [3, '练习纸'] }
    ])
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    var sits = e.slice(5, 9), moves = e.slice(13, 17)
    moves.forEach(function (m, k) {
      if (k === n - 1) m.glow = [0, 0.5]
      if (k >= n) { m.dim = 0; sits[k].dim = 0 }
    })
    for (var k = 0; k < n; k++) e.push({ t: 'check', x: MX[k] + 180, y: 595, at: k === n - 1 ? [0, 0.5] : 0, sfx: k === n - 1 ? undefined : false })
    var say = ['第一招学会了！可要是数有两位、三位、四位呢？', '第二招也学会了！要是后一步怎么走，要看前一步呢？', '第三招也学会了！要是有人不能站某个位置呢？', '四招都学会了！来个挑战！'][n - 1]
    return { tag: '今天学什么 | 学到哪了', beats: [B(say, say, { pitch: '+5Hz', pause: 0.3 })], els: e }
  }
  /* 0 开场 1 先想一想 2 地图 3 第一招 4 你来试 | 5 第二招 6 你来试 | 7 第三招 8 你来试 | 9 第四招 10 你来试 | 11 挑战 12 口诀 13 结尾 */
  S.splice(11, 0, mapScene(4))
  S.splice(9, 0, mapScene(3))
  S.splice(7, 0, mapScene(2))
  S.splice(5, 0, mapScene(1))

  S.cover = {
    tag: null,
    els: [].concat(
      [lbl(960, 130, '奥数 · 计数与枚举 · 进阶', GREY, 0, { font: 'kai', size: 44 }),
        { t: 'tape', x: 1260, y: 330, s: '枚举（进阶）', size: 100, at: 0 },
        lbl(1260, 500, '从小到大 · 按位数 · 树形图 · 打叉', RED, 0, { size: 44 })],
      cards([1, 2, 3, 4], 1260, 680, 100, 100, 0),
      tn(330, 560, 'A', BLUE, 0),
      kid([330, 560], [560, 440], 'B', INK, 0), kid([330, 560], [560, 680], 'C', INK, 0),
      kid([560, 440], [790, 380], 'A', INK, 0), kid([560, 440], [790, 500], 'C', INK, 0),
      kid([560, 680], [790, 620], 'A', INK, 0), kid([560, 680], [790, 740], 'B', INK, 0)
    )
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
