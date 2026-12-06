/* 04 加减法应用 · 讲解视频分镜 v1（2026-12-06，课型 method：三招）
 * 引入：牛牛有 8 根小棒，田田说「牛牛比我多 3 根」，田田有几根？看到「多」就 8 + 3 = 11？先不揭晓，留给第二招。
 * 地图：分清部分和整体 / 先找谁多谁少 / 先填能确定的。
 * 第一招：6 红 + 3 青 = 9；一共 9 个，红 6 个，青 9 − 6 = 3（小心：有「一共」不一定用加）；
 *   树上 8 只鸟，飞走 3 只又飞来 5 只：8 − 3 + 5 = 10；你来试 12 − 4 − 3 = 5。
 * 第二招（冲突：不是两部分合起来）：回到牛牛：多的是牛牛，田田少，8 − 3 = 5；小心：「我比牛牛多」就是 8 + 3 = 11；
 *   你来试：13 只小狗，小狗比青蛙多 4 只 → 13 − 4 = 9。
 * 第三招（冲突：好几个绕着说）：小兔比小猴小 5、小熊 9、小猴比小熊大 3、小鹿 10 → 猴 12 > 鹿 10 > 熊 9 > 兔 7；
 *   小心：小狗 8 岁，小猫说「小狗比我大 2 岁」→ 6；你来试：小羊 7，小猪比小羊小 2 → 5，小狗比小猪大 4 → 9：狗 > 羊 > 猪。
 * 挑战：一共 15 个小朋友男孩 7 个 → 8；小红 12 张，小明说「小红比我少 4 张」→ 16。
 * 想一想 = 讲解页 lesson.think（小熊 10，小猴比小熊小 2，小兔比小猴大 3，谁最大？只问不答）。
 * 年龄题都用题库 resolveAges 核过；读音：全片不用「数」「长」「差」「行」，「只」都是量词。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'

  function lbl(x, y, s, color, at, o) {
    o = o || {}
    return { t: 'txt', id: o.id, x: x, y: y, s: s, size: o.size || 44, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, glow2: o.glow2, dim: o.dim, overlapOk: true }
  }
  function num(x, y, s, color, at, o) {
    o = o || {}
    o.font = 'num'; o.size = o.size || 96
    return lbl(x, y, s, color || INK, at, o)
  }
  function fill(id, at, val) { return { t: 'fill', id: id, at: at, val: val } }
  function slot(id, x, y, at, size) { return { t: 'slot', id: id, x: x, y: y, size: size || 100, at: at } }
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
  function arrow(x1, x2, y, s, color, at) {
    var w = x2 - x1
    var html = '<line x1="4" y1="40" x2="' + (w - 18) + '" y2="40" stroke="' + color + '" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M' + (w - 4) + ' 40 l-22 -13 l0 26 z" fill="' + color + '"/>'
    return [svg(x1, y - 40, w, 80, html, at), lbl((x1 + x2) / 2, y - 42, s, color, at, { size: 40 })]
  }

  /* 小棒一排：solid 根实的，dashed 根虚线（表示「少的那几根」） */
  function sticks(x0, y, solid, dashed, color, at, o) {
    o = o || {}
    var n = solid + (dashed || 0), step = 52, w = n * step + 10, h = 120
    var p = ''
    for (var i = 0; i < n; i++) {
      var x = 10 + i * step
      p += i < solid
        ? '<rect x="' + x + '" y="10" width="20" height="100" rx="9" fill="' + color + '"/>'
        : '<rect x="' + x + '" y="10" width="20" height="100" rx="9" fill="none" stroke="' + RED + '" stroke-width="4" stroke-dasharray="9 7"/>'
    }
    return svg(x0, y - h / 2, w, h, p, at, { out: o.out, glow: o.glow, id: o.id })
  }
  /* 圆点一排：groups = [[个数, 颜色], …] */
  function dots(x0, y, groups, at, o) {
    o = o || {}
    var step = 76, n = 0, p = ''
    groups.forEach(function (g) {
      for (var i = 0; i < g[0]; i++, n++) p += '<circle cx="' + (38 + n * step) + '" cy="38" r="30" fill="' + g[1] + '"/>'
    })
    return svg(x0, y - 38, n * step, 76, p, at, { out: o.out, glow: o.glow })
  }
  /* 大括号（开口朝上），下面写字 */
  function brace(x1, x2, y, at) {
    var w = x2 - x1, m = w / 2
    var html = '<path d="M4 4 Q4 22 24 22 L' + (m - 14) + ' 22 Q' + m + ' 22 ' + m + ' 40 Q' + m + ' 22 ' + (m + 14) + ' 22 L' + (w - 24) + ' 22 Q' + (w - 4) + ' 22 ' + (w - 4) + ' 4" fill="none" stroke="' + GREY + '" stroke-width="5" stroke-linecap="round"/>'
    return svg(x1, y, w, 46, html, at)
  }

  var S = []

  /* ---------- 0 开场 ---------- */
  S.push({
    tag: null,
    beats: [
      { sub: '小朋友，你好！', say: '小朋友，你好！', pitch: '+5Hz' },
      { sub: '今天学加减法应用：什么时候加，什么时候减。', say: '今天学加减法应用：什么时候用加，什么时候用减。' }
    ],
    els: [
      { t: 'txt', x: 960, y: 200, s: '奥数 · 数与计算', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 330, s: '加减法应用', size: 110, at: [0, 0.2] },
      lbl(960, 560, '用加？还是用减？', GREY, [1, '什么时候'], { size: 56 })
    ]
  })

  /* ---------- 1 引入：牛牛的小棒 ---------- */
  S.push({
    tag: '先想一想',
    beats: [
      { sub: '牛牛有 8 根小棒。', say: '牛牛有八根小棒。' },
      { sub: '田田说：「牛牛比我多 3 根。」田田有几根？', say: '田田说：牛牛比我多三根。田田有几根？', rate: '-6%' },
      { sub: '看到「多」就加：8 + 3 = 11？', say: '看到多就加：八加三，等于十一？', pitch: '+5Hz' },
      { sub: '先别急！学完第二招，你就知道对不对了。', say: '先别急！学完第二招，你就知道对不对了。', pause: 0.6 }
    ],
    els: [
      lbl(330, 300, '牛牛', INK, [0, '牛牛'], { size: 56 }),
      sticks(430, 300, 8, 0, ORANGE, [0, '八根']),
      lbl(960, 300, '8 根', ORANGE, [0, '八根'], { size: 56 }),
      lbl(760, 470, '田田：「牛牛比我多 3 根。」', INK, [1, '田田说'], { size: 56 }),
      lbl(1440, 470, '田田几根？', RED, [1, '田田有'], { size: 56 }),
      num(760, 640, '8 + 3 = 11 ？', GREY, [2, '八加三'], { size: 90 }),
      lbl(1300, 640, '先别急！', RED, [3, '先别急'], { size: 64 })
    ]
  })

  /* ---------- 2 地图 ---------- */
  var MX = [380, 960, 1540], MC = [BLUE, RED, GREEN]
  var MN = ['分清部分和整体', '先找谁多谁少', '先填能确定的']
  var MS = ['求一共？求一部分？', '比多比少', '几个人绕着说年龄']
  function mapEls(at, lit) {
    var e = [node(960, 190, 420, '加减法应用', INK, at, { size: 50 })]
    var keys = ['分清', '先找', '先填']
    for (var k = 0; k < 3; k++) {
      var a = lit ? at : [k, keys[k]]
      e.push(seg(960, 232, MX[k], 360, a, GREY, { sw: 5 }))
      e.push(node(MX[k], 405, 470, MN[k], MC[k], a, { size: 42 }))
      e.push(lbl(MX[k], 515, MS[k], GREY, a, { size: 38 }))
    }
    return e
  }
  S.push({
    tag: '今天学什么',
    beats: [
      { sub: '今天学三招：分清部分和整体；', say: '今天学三招：分清部分和整体；' },
      { sub: '先找谁多谁少；', say: '先找谁多谁少；' },
      { sub: '还有，先填能确定的。', say: '还有，先填能确定的。', pause: 0.5 }
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 第一招：部分和整体 ---------- */
  S.push({
    tag: '第一招 | 分清部分和整体',
    beats: [
      { sub: '第一招：分清部分和整体。', say: '第一招：分清部分和整体。' },
      { sub: '6 个红苹果，3 个青苹果，一共有几个？', say: '六个红苹果，三个青苹果，一共有几个？', rate: '-6%' },
      { sub: '红的、青的都是一部分，合起来是整体。', say: '红的、青的，都是一部分；合起来，是整体。' },
      { sub: '求一共，用加：6 + 3 = 9 个。', say: '求一共，用加：六加三，等于九个。', pause: 0.8 },
      { sub: '反过来：一共 9 个，红的 6 个，青的几个？', say: '反过来：一共九个，红的六个，青的有几个？', rate: '-6%' },
      { sub: '求一部分，用减：9 − 6 = 3 个。', say: '求一部分，用减：九减六，等于三个。', pause: 0.6 },
      { sub: '小心：有「一共」两个字，也不一定用加！', say: '小心：题目里有一共两个字，也不一定用加！', pitch: '+5Hz', pause: 0.6 }
    ],
    els: [
      node(1240, 150, 300, '第一招', BLUE, [0, '第一招'], { size: 44 }),
      lbl(1620, 150, '分清部分和整体', BLUE, [0, '分清'], { size: 46 }),
      dots(260, 330, [[6, RED], [3, GREEN]], [1, '六个']),
      lbl(260 + 3 * 76, 245, '一部分', RED, [2, '红的'], { size: 40 }),
      lbl(260 + 7.5 * 76, 245, '一部分', GREEN, [2, '青的'], { size: 40 }),
      brace(270, 260 + 9 * 76 - 10, 385, [2, '合起来']),
      lbl(260 + 4.5 * 76, 470, '一共（整体）', GREY, [2, '整体'], { size: 44 }),
      num(1380, 330, '6 + 3 = 9', BLUE, [3, '六加三'], { size: 90 }),
      stamp(1700, 330, '答：9 个', [3, '九个']),
      num(1380, 500, '9 − 6 = 3', RED, [5, '九减六'], { size: 90 }),
      lbl(1700, 500, '求一部分', RED, [5, '一部分'], { size: 44 }),
      lbl(960, 660, '有「一共」≠ 一定用加', RED, [6, '小心'], { size: 56 })
    ]
  })

  /* ---------- 4 第一招：来了又走了 ---------- */
  var BX = [330, 960, 1590]
  S.push({
    tag: '第一招 | 来了又走了',
    beats: [
      { sub: '一件一件发生的事，也分加减。', say: '一件一件发生的事，也分加减。' },
      { sub: '树上 8 只鸟，飞走 3 只，又飞来 5 只。', say: '树上原来有八只小鸟，飞走了三只，又飞来了五只。', rate: '-6%' },
      { sub: '飞走，变少了，用减：8 − 3 = 5。', say: '飞走，变少了，用减：八减三，剩五只。' },
      { sub: '飞来，变多了，用加：5 + 5 = 10。', say: '飞来，变多了，用加：五加五，等于十只。' },
      { sub: '连起来：8 − 3 + 5 = 10 只！', say: '连起来写：八减三加五，等于十只！', pitch: '+5Hz', pause: 0.8 }
    ],
    els: [
      node(BX[0], 360, 240, '原来 8', INK, [1, '八只'], { size: 46 }),
      node(BX[1], 360, 240, '剩 5', INK, [2, '剩五'], { size: 46 }),
      node(BX[2], 360, 240, '现在 10', INK, [3, '等于十'], { size: 46 })
    ].concat(arrow(BX[0] + 140, BX[1] - 140, 360, '飞走 3：−', RED, [2, '飞走']))
      .concat(arrow(BX[1] + 140, BX[2] - 140, 360, '飞来 5：+', BLUE, [3, '飞来']))
      .concat([
        lbl(BX[0] + 315, 470, '变少 → 减', RED, [2, '变少'], { size: 42 }),
        lbl(BX[1] + 315, 470, '变多 → 加', BLUE, [3, '变多'], { size: 42 }),
        num(780, 620, '8 − 3 + 5 = 10', GREEN, [4, '连起来'], { size: 96 }),
        stamp(1480, 620, '答：10 只', [4, '十只！'])
      ])
  })

  /* ---------- 5 你来试 ---------- */
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      { sub: '你来试：12 条鱼，游走 4 条，又游走 3 条。', say: '你来试：池塘里原来有十二条鱼，游走了四条，又游走了三条。还剩几条？', rate: '-6%' },
      { sub: '想一想。', say: '想一想。', pause: 5 },
      { sub: '越来越少，用减：12 − 4 − 3 = 5 条！', say: '越来越少，用减：十二减四，再减三，还剩五条！', pitch: '+5Hz', pause: 1 }
    ],
    els: [
      lbl(960, 250, '池塘里原来有 12 条鱼，游走了 4 条，又游走了 3 条。', INK, [0, '池塘'], { size: 50 }),
      lbl(960, 340, '还剩几条？', RED, [0, '还剩'], { size: 50 }),
      num(820, 500, '12 − 4 − 3 =', INK, [2, '十二减四'], { size: 96 }),
      slot('fish', 1260, 500, [0, '还剩'], 110),
      fill('fish', [2, '五条'], '5'),
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'fish' }
    ]
  })

  /* ---------- 6 第二招：先找谁多谁少 ---------- */
  S.push({
    tag: '第二招 | 先找谁多谁少',
    beats: [
      { sub: '还记得牛牛的小棒吗？', say: '还记得牛牛的小棒吗？' },
      { sub: '这回不是两部分合起来，第一招用不上了！', say: '这回不是两部分合起来，第一招用不上了！', pitch: '+5Hz' },
      { sub: '第二招：先找谁多谁少。', say: '第二招：先找谁多谁少。' },
      { sub: '「牛牛比我多」：多的是牛牛，田田是少的。', say: '牛牛比我多：多的是牛牛，说话的田田，是少的。' },
      { sub: '上下对齐摆：田田比牛牛少 3 根。', say: '上下对齐摆一摆：田田比牛牛少三根。' },
      { sub: '求少的，用减：8 − 3 = 5 根！', say: '求少的，用减：八减三，等于五根！', pitch: '+5Hz', pause: 1 }
    ],
    els: [
      node(1240, 150, 300, '第二招', RED, [2, '第二招'], { size: 44 }),
      lbl(1600, 150, '先找谁多谁少', RED, [2, '先找'], { size: 46 }),
      lbl(560, 160, '田田：「牛牛比我多 3 根。」', INK, [0, '牛牛'], { size: 48 }),
      lbl(260, 330, '牛牛', INK, [0, '牛牛'], { size: 52 }),
      sticks(340, 330, 8, 0, ORANGE, [0, '小棒']),
      lbl(260, 500, '田田', INK, [3, '田田'], { size: 52 }),
      sticks(340, 500, 5, 3, ORANGE, [4, '对齐']),
      lbl(830, 330, '多', RED, [3, '多的是'], { size: 56 }),
      lbl(830, 500, '少', BLUE, [3, '是少的'], { size: 56 }),
      num(1360, 420, '8 − 3 = 5', RED, [5, '八减三'], { size: 96 }),
      stamp(1360, 600, '答：5 根', [5, '五根'])
    ]
  })

  /* ---------- 7 小心：正着说 ---------- */
  S.push({
    tag: '第二招 | 别看到多就加',
    beats: [
      { sub: '换一句：田田说「我比牛牛多 3 根」。', say: '换一句：田田说，我比牛牛多三根。' },
      { sub: '这回多的是田田：8 + 3 = 11 根。', say: '这回多的是田田：八加三，等于十一根。' },
      { sub: '同样是 8 和 3，答案不一样！', say: '同样是八和三，答案不一样！', pitch: '+5Hz' },
      { sub: '小心：别看到「多」就加，先找谁多谁少！', say: '小心：别看到多就加，先找谁多谁少！', pitch: '+5Hz', pause: 0.6 }
    ],
    els: [
      lbl(530, 230, '「牛牛比我多 3 根」', INK, 0, { size: 50 }),
      lbl(530, 340, '牛牛多，田田少', BLUE, 0, { size: 46 }),
      num(530, 470, '8 − 3 = 5', BLUE, 0, { size: 90 }),
      lbl(1390, 230, '「我比牛牛多 3 根」', INK, [0, '换一句'], { size: 50 }),
      lbl(1390, 340, '田田多，牛牛少', RED, [1, '多的是'], { size: 46 }),
      num(1390, 470, '8 + 3 = 11', RED, [1, '八加三'], { size: 90 }),
      seg(960, 190, 960, 520, 0, GREY, { sw: 4 }),
      lbl(960, 650, '别看到「多」就加！', RED, [3, '小心'], { size: 60 })
    ]
  })

  /* ---------- 8 你来试 ---------- */
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      { sub: '你来试：13 只小狗，小狗比青蛙多 4 只。', say: '你来试：池塘边有十三只小狗，小狗比青蛙多四只，青蛙有几只？', rate: '-6%' },
      { sub: '想一想。', say: '想一想。', pause: 5 },
      { sub: '多的是小狗，青蛙是少的：13 − 4 = 9 只！', say: '多的是小狗，青蛙是少的：十三减四，等于九只！', pitch: '+5Hz', pause: 1 }
    ],
    els: [
      lbl(960, 250, '池塘边有 13 只小狗，小狗比青蛙多 4 只。', INK, [0, '池塘'], { size: 50 }),
      lbl(960, 340, '青蛙有几只？', RED, [0, '青蛙有'], { size: 50 }),
      num(820, 500, '13 − 4 =', INK, [2, '十三减四'], { size: 96 }),
      slot('frog', 1180, 500, [0, '青蛙有'], 110),
      fill('frog', [2, '九只'], '9'),
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'frog' }
    ]
  })

  /* ---------- 9 第三招：先填能确定的 ---------- */
  var RY = [250, 360, 470, 580]
  var SAY3 = ['小兔：「我比小猴小 5 岁。」', '小熊：「我 9 岁。」', '小猴：「我比小熊大 3 岁。」', '小鹿：「我 10 岁。」']
  var NM3 = ['小兔', '小熊', '小猴', '小鹿']
  S.push({
    tag: '第三招 | 先填能确定的',
    beats: [
      { sub: '四只小动物说年龄，谁大谁小？', say: '四只小动物，在说自己的年龄。谁大谁小？', rate: '-6%' },
      { sub: '小兔比小猴小，可小猴几岁还不知道！', say: '小兔比小猴小，可小猴几岁，还不知道！', pitch: '+5Hz' },
      { sub: '第三招：先填能确定的。', say: '第三招：先填能确定的。' },
      { sub: '直接说了的先填：小熊 9 岁，小鹿 10 岁。', say: '直接说了几岁的，先填上：小熊九岁，小鹿十岁。' },
      { sub: '小猴比小熊大 3 岁，用加：9 + 3 = 12 岁。', say: '小猴比小熊大三岁，用加：九加三，十二岁。' },
      { sub: '这下能算小兔了：12 − 5 = 7 岁。', say: '这下能算小兔了：比小猴小五岁，十二减五，七岁。' },
      { sub: '从大到小：小猴 > 小鹿 > 小熊 > 小兔！', say: '从大到小排：小猴、小鹿、小熊、小兔！', pitch: '+5Hz', pause: 1 }
    ],
    els: [
      node(1240, 150, 300, '第三招', GREEN, [2, '第三招'], { size: 44 }),
      lbl(1600, 150, '先填能确定的', GREEN, [2, '先填'], { size: 46 })
    ].concat(SAY3.map(function (s, k) {
      return lbl(560, RY[k], s, INK, [0, '四只', 0.25 * k], { size: 46, glow: k === 0 ? [1, '小兔比'] : k === 2 ? [4, '小猴比'] : k === 1 ? [3, '小熊九'] : [3, '小鹿十'] })
    })).concat(NM3.map(function (s, k) {
      return lbl(1150, RY[k], s, GREY, [0, '四只', 0.25 * k], { size: 44 })
    })).concat(NM3.map(function (s, k) {
      return slot('a' + k, 1290, RY[k], [0, '四只', 0.25 * k], 90)
    })).concat([
      lbl(1520, RY[0], '先跳过', RED, [1, '还不知道'], { size: 42, out: [5, 0] }),
      fill('a1', [3, '小熊九'], '9'), fill('a3', [3, '小鹿十'], '10'),
      fill('a2', [4, '十二岁'], '12'), lbl(1520, RY[2], '9 + 3', BLUE, [4, '九加三'], { size: 42 }),
      fill('a0', [5, '七岁'], '7'), lbl(1520, RY[0], '12 − 5', RED, [5, '十二减五'], { size: 42 }),
      lbl(960, 720, '小猴 > 小鹿 > 小熊 > 小兔', GREEN, [6, '从大到小'], { size: 60 })
    ])
  })

  /* ---------- 10 小心：别人比我大 ---------- */
  S.push({
    tag: '第三招 | 小心「我」是谁',
    beats: [
      { sub: '小心这种说法：小狗 8 岁。', say: '小心这种说法：小狗八岁。' },
      { sub: '小猫说：「小狗比我大 2 岁。」', say: '小猫说：小狗比我大两岁。', rate: '-6%' },
      { sub: '大的是小狗，小猫是小的：8 − 2 = 6 岁！', say: '大的是小狗，小猫是小的：八减二，六岁！', pitch: '+5Hz', pause: 0.8 },
      { sub: '谁在说话，「我」就是谁，别弄反了。', say: '谁在说话，我就是谁，别弄反了。', pause: 0.6 }
    ],
    els: [
      lbl(700, 280, '小狗：「我 8 岁。」', INK, [0, '小狗'], { size: 52 }),
      lbl(700, 400, '小猫：「小狗比我大 2 岁。」', INK, [1, '小猫说'], { size: 52, glow: [3, '谁在说话'] }),
      lbl(1450, 280, '大', RED, [2, '大的是'], { size: 56 }),
      lbl(1450, 400, '小', BLUE, [2, '是小的'], { size: 56 }),
      num(760, 570, '8 − 2 = 6', BLUE, [2, '八减二'], { size: 96 }),
      stamp(1350, 570, '答：小猫 6 岁', [2, '六岁']),
      lbl(960, 700, '「我」= 说话的那个', RED, [3, '我就是谁'], { size: 54 })
    ]
  })

  /* ---------- 11 你来试 ---------- */
  var RY2 = [220, 320, 420]
  var SAY4 = ['小猪：「我比小羊小 2 岁。」', '小狗：「我比小猪大 4 岁。」', '小羊：「我 7 岁。」']
  var NM4 = ['小猪', '小狗', '小羊']
  S.push({
    tag: '第三招 | 你来试',
    beats: [
      { sub: '你来试：三只小动物，从大到小排一排。', say: '你来试：这三只小动物，谁大谁小？从大到小排一排。', rate: '-6%' },
      { sub: '想一想。', say: '想一想。', pause: 5 },
      { sub: '小羊 7 岁；小猪 7 − 2 = 5；小狗 5 + 4 = 9。', say: '先填小羊七岁；小猪七减二，五岁；小狗五加四，九岁。' },
      { sub: '小狗 > 小羊 > 小猪！', say: '从大到小：小狗、小羊、小猪！', pitch: '+5Hz', pause: 1 }
    ],
    els: SAY4.map(function (s, k) {
      return lbl(600, RY2[k], s, INK, [0, '三只', 0.25 * k], { size: 46 })
    }).concat(NM4.map(function (s, k) {
      return lbl(1200, RY2[k], s, GREY, [0, '三只', 0.25 * k], { size: 44 })
    })).concat(NM4.map(function (s, k) {
      return slot('b' + k, 1340, RY2[k], [0, '三只', 0.25 * k], 84)
    })).concat([
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'b1' },
      fill('b2', [2, '小羊七'], '7'), fill('b0', [2, '五岁'], '5'), fill('b1', [2, '九岁'], '9'),
      lbl(960, 570, '小狗 > 小羊 > 小猪', GREEN, [3, '从大到小'], { size: 60 })
    ])
  })

  /* ---------- 12 挑战 ---------- */
  S.push({
    tag: '挑战 | 用哪一招？',
    beats: [
      { sub: '挑战：这两道，各用哪一招？', say: '挑战：这两道，各用哪一招？', rate: '-6%', pause: 5 },
      { sub: '求一部分，用减：15 − 7 = 8 个！', say: '第一道，求一部分，用减：十五减七，八个！' },
      { sub: '小红少，小明多：12 + 4 = 16 张！', say: '第二道，小红少，小明多：十二加四，十六张！', pitch: '+5Hz', pause: 1 }
    ],
    els: [
      lbl(700, 230, '一共 15 个小朋友，男孩 7 个，女孩几个？', INK, [0, '挑战'], { size: 44 }),
      num(560, 320, '15 − 7 = 8', BLUE, [1, '十五减七'], { size: 72 }),
      lbl(700, 450, '小红有 12 张贴纸。小明说：「小红比我少 4 张。」', INK, [0, '挑战', 0.3], { size: 40 }),
      lbl(700, 510, '小明有几张？', INK, [0, '挑战', 0.3], { size: 40 }),
      num(560, 610, '12 + 4 = 16', RED, [2, '十二加四'], { size: 72 }),
      node(1600, 230, 420, '分清部分和整体', BLUE, [1, '求一部分'], { size: 36 }),
      node(1600, 480, 420, '先找谁多谁少', RED, [2, '小红少'], { size: 36 }),
      { t: 'think', x: 960, y: 790, at: [0, '哪一招', 0.3], from: 5 }
    ]
  })

  /* ---------- 13 口诀 ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      { sub: '记住口诀：一共用加，部分用减；', say: '记住口诀：一共用加，部分用减；', rate: '-10%' },
      { sub: '先找谁多谁少，求多加、求少减；', say: '先找谁多谁少，求多加，求少减；', rate: '-12%' },
      { sub: '先填能定的，一个一个往下推。', say: '先填能定的，一个一个往下推。', rate: '-12%' }
    ],
    els: [
      { t: 'paper', x: 960, y: 450, w: 1400, h: 480, at: 0 },
      { t: 'chant', x: 960, y: 330, s: '一共用加，部分用减；', color: BLUE, size: 64, at: [0, '一共'] },
      { t: 'chant', x: 960, y: 460, s: '先找谁多谁少，求多加、求少减；', color: RED, size: 64, at: 1 },
      { t: 'chant', x: 960, y: 590, s: '先填能定的，一个一个往下推。', color: GREEN, size: 64, at: 2 }
    ]
  })

  /* ---------- 14 结尾 ---------- */
  var CX = [MX[0] + 265, MX[1] + 265, MX[2] + 265]
  S.push({
    tag: '今天学会了',
    beats: [
      { sub: '今天学会了三招！', say: '今天学会了三招！', pitch: '+5Hz' },
      { sub: '想一想：小熊 10 岁，小猴比小熊小 2 岁，', say: '想一想：小熊十岁，小猴比小熊小两岁，', rate: '-6%' },
      { sub: '小兔比小猴大 3 岁。三只里谁最大？', say: '小兔比小猴大三岁。三只里，谁最大？', rate: '-6%', pause: 1.5 },
      { sub: '快去练习纸上试试吧！', say: '快去练习纸上，试试吧！' }
    ],
    els: mapEls(0, true).concat(CX.map(function (x) {
      return { t: 'check', x: Math.min(x, 1820), y: 405, at: 0, sfx: false }
    })).concat([
      lbl(960, 630, '小熊 10 岁，小猴比小熊小 2 岁，', INK, [1, '想一想'], { size: 50, out: [3, 0] }),
      lbl(960, 700, '小兔比小猴大 3 岁。谁最大？', INK, [2, '小兔'], { size: 50, out: [3, 0] }),
      { t: 'tape', x: 960, y: 700, s: '去练习纸上试试吧！', size: 50, at: [3, '练习纸'] }
    ])
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    var nodes = [e[2], e[5], e[8]], subs = [e[3], e[6], e[9]]
    nodes.forEach(function (m, k) {
      if (k === n - 1) m.glow = [0, 0.6]
      if (k >= n) { m.dim = 0; subs[k].dim = 0 }
    })
    for (var k = 0; k < n; k++) e.push({ t: 'check', x: Math.min(CX[k], 1820), y: 405, at: k === n - 1 ? [0, 0.6] : 0, sfx: k === n - 1 ? undefined : false })
    var say = [
      '第一招学会了！可要是，题目里有个「比」字呢？',
      '两招学会了！可要是好几只小动物，绕着说年龄呢？',
      '三招都学会了！来挑战一下。'
    ][n - 1]
    return { tag: '加减法应用 | 学到哪了', beats: [{ sub: say, say: say.replace(/[「」]/g, ''), pitch: '+5Hz', pause: 0.4 }], els: e }
  }
  /* 0 开场 1 引入 2 地图 3 第一招 4 来了又走了 5 你来试 | 6 第二招 7 别看到多就加 8 你来试 | 9 第三招 10 小心我是谁 11 你来试 | 12 挑战 13 口诀 14 结尾 */
  S.splice(12, 0, mapScene(3))
  S.splice(9, 0, mapScene(2))
  S.splice(6, 0, mapScene(1))

  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 140, s: '奥数 · 数与计算 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 290, s: '加减法应用', size: 120, at: 0 },
      { t: 'txt', x: 960, y: 440, s: '部分和整体 · 谁多谁少 · 年龄接力', size: 56, color: RED, font: 'kl', at: 0 },
      lbl(960, 580, '「牛牛比我多 3 根」', INK, 0, { size: 60 }),
      num(960, 720, '8 − 3 = 5', RED, 0, { size: 140 })
    ]
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
