/* 至少和至多 · 讲解视频分镜 v2（2026-12-24 第二招后面加「保证 2 个颜色一样」一段；v1 2026-12-07，method 两招；对照学而思 1 级第 7 讲好方法 6、第 18 讲好方法 6）
 * 开场直接进题（不提上一课、结尾不预告）。
 * 引入：西瓜 5 元、苹果 3 元、桃子 6 元每千克，买 2 千克可能付多少？买法好多种 → 最少叫至少、最多叫至多。
 * 知识地图：买东西付多少 → 挑最便宜、挑最贵；拿走几个至少有几个 → 先想最倒霉的。
 * 第一招：至少 3 + 3 = 6，至多 6 + 6 = 12（buy:min/max,2,3-5-6）。你来试：奶糖 4、水果糖 2、软糖 7，买 3 千克至少 2 + 2 + 2 = 6（buy:min,3,2-4-7）。
 * 第二招：5 巧克力 6 软糖拿 6 块，至少 6 − 5 = 1 块软糖（take:5-6,1,6）；摸球：红 3 蓝 4，保证 1 个红 → 4 + 1 = 5（ball:one,3-4）。
 *   你来试：5 本故事书 4 本漫画书拿 7 本，至少 7 − 4 = 3 本故事书（take:5-4,0,7）。
 *   保证 2 个颜色一样：红 3 蓝 4 黄 5，每种先各摸 1 个再 + 1 → 3 + 1 = 4（ball:same2,3-4-5）；同一袋和「保证有红球」4 + 5 + 1 = 10 放一起比；
 *   你来试：积木红 2 蓝 6 黄 3 绿 4，4 + 1 = 5（ball:same2,2-6-3-4）。
 * 挑战：2 橘子 7 苹果 4 桃吃掉 7 个，至少 7 − 2 − 4 = 1 个苹果（take:2-7-4,1,7）。
 * 拓展：15 块糖 5 个盘子各不一样（1、2、3、4、5，讲解页 think）。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420', BROWN = '#7a4a2a'

  function stagger(at, d) {
    if (!Array.isArray(at)) return [at, d]
    if (typeof at[1] === 'string') return [at[0], at[1], (at[2] || 0) + d]
    return [at[0], (at[1] || 0) + d]
  }
  function lbl(x, y, s, color, at, o) {
    o = o || {}
    return { t: 'txt', id: o.id, x: x, y: y, s: s, size: o.size || 40, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, glow2: o.glow2, rot: o.rot, move: o.move, overlapOk: o.overlapOk }
  }
  function fill(id, at, val) { return { t: 'fill', id: id, at: at, val: val } }
  function item(k, x, y, size, at, o) {
    o = o || {}
    return { t: 'item', k: k, x: x, y: y, size: size, at: at, out: o.out, glow: o.glow, move: o.move, overlapOk: true }
  }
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
  function loop(x, y, w, h, color, at, o) {
    o = o || {}
    return { t: 'loop', x: x, y: y, w: w, h: h, color: color, at: at, out: o.out, overlapOk: true }
  }
  /* 价签：名字 + 每千克几元；mark 时加粗框 */
  function tag(cx, cy, name, p, at, o) {
    o = o || {}
    var html = '<rect x="4" y="4" width="212" height="92" rx="12" fill="#fffaf0" stroke="' + (o.color || INK) + '" stroke-width="' + (o.bold ? 7 : 4) + '"/>' +
      '<text x="110" y="44" font-family="KL" font-size="34" text-anchor="middle" fill="' + INK + '">' + name + '</text>' +
      '<text x="110" y="82" font-family="KL" font-size="30" text-anchor="middle" fill="' + (o.color || INK) + '">每千克 ' + p + ' 元</text>'
    return svg(cx - 110, cy - 50, 220, 100, html, at, { anim: 'pop', glow: o.glow, out: o.out })
  }
  function choc(x, y, at, o) {
    o = o || {}
    return svg(x - 30, y - 30, 60, 60, '<rect x="4" y="4" width="52" height="52" rx="6" fill="' + BROWN + '" stroke="' + INK + '" stroke-width="4"/><path d="M30 6V54M6 30H54" stroke="#a36a42" stroke-width="3"/>', at, { anim: 'pop', move: o.move, glow: o.glow })
  }
  function gummy(x, y, at, o) {
    o = o || {}
    return svg(x - 30, y - 30, 60, 60, '<circle cx="30" cy="30" r="24" fill="#f5a6b8" stroke="' + INK + '" stroke-width="4"/><circle cx="22" cy="22" r="6" fill="#fff" opacity="0.6"/>', at, { anim: 'pop', move: o.move, glow: o.glow })
  }
  function book(x, y, color, at, o) {
    o = o || {}
    return svg(x - 26, y - 40, 52, 80, '<rect x="4" y="4" width="44" height="72" rx="5" fill="' + color + '" stroke="' + INK + '" stroke-width="4"/><path d="M12 4V76" stroke="' + INK + '" stroke-width="3"/>', at, { anim: 'pop', move: o.move, glow: o.glow })
  }

  var S = []

  /* ---------- 0 开场 ---------- */
  S.push({
    tag: null,
    beats: [
      { sub: '小朋友，你好！', say: '小朋友，你好！', pitch: '+5Hz' },
      { sub: '今天，我们来认识「至少」和「至多」！', say: '今天，我们来认识至少和至多！' }
    ],
    els: [
      { t: 'txt', x: 960, y: 220, s: '奥数 · 生活中的数学', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 350, s: '至少和至多', size: 130, at: [0, 0.2] },
      lbl(760, 600, '至少 = 最少', BLUE, [1, '至少'], { size: 60 }),
      lbl(1160, 600, '至多 = 最多', RED, [1, '至多'], { size: 60 })
    ]
  })

  /* ---------- 1 引入：买 2 千克可能付多少 ---------- */
  S.push({
    tag: '先想一想',
    beats: [
      { sub: '西瓜每千克 5 元，苹果 3 元，桃子 6 元。', say: '西瓜每千克五元，苹果三元，桃子六元。' },
      { sub: '妈妈买了一共 2 千克，付了多少钱？', say: '妈妈买了一共两千克，付了多少钱？', rate: '-6%' },
      { sub: '买法有好多种：一样一千克，两千克都买苹果……', say: '买法有好多种：两样各一千克，两千克都买苹果……' },
      { sub: '最少的那种，叫「至少」；最多的那种，叫「至多」。', say: '付得最少的那种，叫至少；最多的那种，叫至多。', pause: 0.6 }
    ],
    els: [
      item('melon', 520, 300, 170, [0, '西瓜']), tag(520, 460, '西瓜', 5, [0, '西瓜']),
      item('apple', 960, 300, 150, [0, '苹果']), tag(960, 460, '苹果', 3, [0, '苹果']),
      item('peach', 1400, 300, 150, [0, '桃子']), tag(1400, 460, '桃子', 6, [0, '桃子']),
      lbl(960, 620, '5 + 3 = 8？　3 + 3 = 6？　5 + 6 = 11？……', GREY, [2, '好多种'], { size: 46 }),
      lbl(700, 760, '至少：最少的', BLUE, [3, '至少'], { size: 54 }),
      lbl(1220, 760, '至多：最多的', RED, [3, '至多'], { size: 54 })
    ]
  })

  /* ---------- 2 知识地图 ---------- */
  var MX = [600, 1320]
  function mapEls(at, lit) {
    return [
      node(960, 210, 400, '至少和至多', INK, at, { size: 46 }),
      { t: 'seg', x1: 960, y1: 252, x2: MX[0], y2: 360, color: GREY, sw: 5, at: lit ? at : [0, '买东西'] },
      { t: 'seg', x1: 960, y1: 252, x2: MX[1], y2: 360, color: GREY, sw: 5, at: lit ? at : [0, '拿走'] },
      node(MX[0], 405, 600, '买东西，至少（至多）付多少', BLUE, lit ? at : [0, '买东西'], { size: 38 }),
      node(MX[1], 405, 600, '拿走几个，至少有几个', RED, lit ? at : [0, '拿走'], { size: 38 }),
      { t: 'varrow', x: MX[0], y1: 452, y2: 540, color: GREY, at: lit ? at : [1, '挑最便宜'] },
      { t: 'varrow', x: MX[1], y1: 452, y2: 540, color: GREY, at: lit ? at : [1, '倒霉'] },
      node(MX[0], 595, 600, '① 挑最便宜、挑最贵', BLUE, lit ? at : [1, '挑最便宜'], { size: 40 }),
      node(MX[1], 595, 600, '② 先想最倒霉的', RED, lit ? at : [1, '倒霉'], { size: 40 })
    ]
  }
  S.push({
    tag: '今天学什么',
    beats: [
      { sub: '买东西至少付多少？拿走几个，至少有几个？', say: '买东西，至少付多少钱？拿走几个，至少有几个？' },
      { sub: '两招：挑最便宜、挑最贵；先想最倒霉的！', say: '两招：挑最便宜、挑最贵；先想最倒霉的！' }
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 第一招 ---------- */
  S.push({
    tag: '第一招 | 挑最便宜、挑最贵',
    beats: [
      { sub: '第一招：挑最便宜、挑最贵。', say: '第一招：挑最便宜、挑最贵。' },
      { sub: '要付得最少，2 千克全买最便宜的苹果：', say: '要付得最少，两千克全买最便宜的苹果：' },
      { sub: '3 + 3 = **6** 元，这是至少。', say: '三加三，等于六元，这是至少。', pause: 0.6 },
      { sub: '最多：全买最贵的桃子，6 + 6 = **12** 元，是至多。', say: '要付得最多，全买最贵的桃子：六加六，等于十二元，这是至多。', pause: 0.6 },
      { sub: '小心：不是把三种价钱都加起来！', say: '小心：不是把三种价钱都加起来！', pitch: '+5Hz', pause: 0.5 }
    ],
    els: [
      tag(520, 250, '西瓜', 5, [0, 0.2]),
      tag(960, 250, '苹果', 3, [0, 0.2], { bold: true, color: BLUE, glow: [1, '最便宜'] }),
      tag(1400, 250, '桃子', 6, [0, 0.2], { bold: true, color: RED, glow: [3, '最贵'] }),
      item('apple', 820, 450, 120, [1, '苹果']), item('apple', 940, 450, 120, [1, '苹果', 0.15]),
      lbl(1150, 450, '3 + 3 = 6 元', BLUE, [2, '三加三'], { size: 52 }),
      item('peach', 820, 610, 120, [3, '桃子']), item('peach', 940, 610, 120, [3, '桃子', 0.15]),
      lbl(1170, 610, '6 + 6 = 12 元', RED, [3, '六加六'], { size: 52 }),
      lbl(960, 790, '5 + 3 + 6 ✗', ORANGE, [4, '加起来'], { size: 52 })
    ]
  })

  /* ---------- 4 第一招 · 你来试 ---------- */
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      { sub: '你来试：奶糖每千克 4 元，水果糖 2 元，软糖 7 元。', say: '你来试：奶糖每千克四元，水果糖两元，软糖七元。', rate: '-6%' },
      { sub: '买 3 千克，至少付几元？想一想。', say: '买三千克，至少付几元？想一想。', rate: '-6%', pause: 5 },
      { sub: '全买最便宜的水果糖：2 + 2 + 2 = **6** 元！', say: '全买最便宜的水果糖：二加二加二，等于六元！', pause: 1 }
    ],
    els: [
      tag(420, 300, '奶糖', 4, [0, '奶糖']),
      tag(720, 300, '水果糖', 2, [0, '水果糖'], { glow: [2, '水果糖'] }),
      tag(1020, 300, '软糖', 7, [0, '软糖']),
      { t: 'slot', id: 'q4', x: 1500, y: 330, size: 200, at: [1, '几元'] },
      lbl(1500, 475, '元', GREY, [1, '几元'], { size: 48 }),
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q4' },
      lbl(720, 520, '2 + 2 + 2 = 6', RED, [2, '二加二'], { font: 'num', size: 58 }),
      fill('q4', [2, '六元'], '6')
    ]
  })

  /* ---------- 5 第二招：拿走 6 块，至少几块软糖 ---------- */
  var e5 = []
  for (var c = 0; c < 5; c++) e5.push(choc(420 + c * 90, 260, [0, '巧克力', 0.06 * c], { move: [[3, '全拿走', 0.1 * c], 0, 40], glow: [3, '全拿走', 0.1 * c] }))
  for (var g = 0; g < 6; g++) e5.push(gummy(980 + g * 90, g === 0 ? 260 : 300, [0, '软糖', 0.06 * g], g === 0 ? { move: [[4, '还差'], 0, 40], glow: [4, '还差'] } : {}))
  e5.push(lbl(600, 400, '5 块巧克力', BROWN, [0, '巧克力'], { size: 42 }))
  e5.push(lbl(1205, 400, '6 块软糖', RED, [0, '软糖'], { size: 42 }))
  e5.push(loop(600, 260, 470, 120, ORANGE, [3, '全拿走']))
  e5.push(lbl(1500, 550, '能挑吗？', ORANGE, [1, '能挑吗'], { size: 50, out: [2, '倒霉'] }))
  e5.push(lbl(960, 560, '拿走 6 块：先算 5 块巧克力全拿走', BLUE, [3, '全拿走'], { size: 46 }))
  e5.push(lbl(960, 660, '6 − 5 = 1', RED, [4, '六减五'], { font: 'num', size: 60 }))
  e5.push({ t: 'stamp', x: 1400, y: 660, s: '至少 1 块', color: RED, size: 60, rot: -6, at: [4, '一块'] })
  e5.push(lbl(960, 800, '不是<span style="font-family:Num;font-weight:700"> 0 </span>块：巧克力只有 5 块', ORANGE, [5, '不是'], { size: 48 }))
  S.push({
    tag: '第二招 | 先想最倒霉的',
    beats: [
      { sub: '桌上有 5 块巧克力、6 块软糖，丁丁拿走 6 块。', say: '桌上有五块巧克力、六块软糖，丁丁拿走了六块。' },
      { sub: '他至少拿走了几块软糖？能挑吗？不知道他拿了哪几块！', say: '他至少拿走了几块软糖？能挑吗？不知道他拿了哪几块！', rate: '-6%' },
      { sub: '第二招：先想最倒霉的。巧克力拿得最多：', say: '第二招：先想最倒霉的。要软糖最少，就让巧克力拿得最多：' },
      { sub: '5 块巧克力全拿走，', say: '五块巧克力全拿走，' },
      { sub: '还差 1 块，只能是软糖：6 − 5 = **1** 块！', say: '还差一块，只能是软糖：六减五，等于一块！', pause: 1 },
      { sub: '小心：不是 0 块，巧克力只有 5 块。', say: '小心：不是零块，巧克力只有五块。', pause: 0.5 }
    ],
    els: e5
  })

  /* ---------- 6 第二招 · 摸球保证 ---------- */
  var e6 = [svg(300, 180, 460, 380, '<path d="M60 70Q20 360 230 370Q440 360 400 70Z" fill="#e9d7b6" stroke="' + INK + '" stroke-width="6"/><path d="M50 70H410" stroke="' + INK + '" stroke-width="8" stroke-linecap="round"/>', [0, '口袋'])]
  var RB = [[420, 330], [510, 330], [600, 330], [450, 430], [540, 430], [630, 430], [540, 512]]
  RB.forEach(function (p, i) {
    var blue = i >= 3
    if (!blue) { e6.push(item('ballR', p[0], p[1], 80, [0, '红球', 0.05 * i])); return }
    var ox = 1000 + (i - 3) * 110, oy = 280
    e6.push(item('ballB', ox, oy, 80, [0, '蓝球', 0.05 * i], { move: [[2, '全摸出来', 0.25 * (i - 3)], p[0] - ox, p[1] - oy] }))
  })
  e6.push(lbl(1300, 400, '先摸出 4 个蓝球', BLUE, [2, '全摸出来'], { size: 46 }))
  e6.push(lbl(1300, 520, '4 + 1 = 5', RED, [3, '四加一'], { font: 'num', size: 60 }))
  e6.push({ t: 'stamp', x: 1300, y: 660, s: '至少 5 个', color: RED, size: 60, rot: -6, at: [3, '五个'] })
  S.push({
    tag: '第二招 | 摸球',
    beats: [
      { sub: '口袋里有红球 3 个、蓝球 4 个，看不见。', say: '口袋里有红球三个、蓝球四个，看不见。' },
      { sub: '至少摸几个，才能保证摸到 1 个红球？', say: '至少摸几个，才能保证摸到一个红球？', rate: '-6%' },
      { sub: '最倒霉的时候：蓝球先被摸到，4 个全摸出来了。', say: '最倒霉的时候：先摸到的都是蓝球，四个全摸出来了。' },
      { sub: '再摸 1 个，一定是红球：4 + 1 = **5** 个！', say: '再摸一个，一定是红球：四加一，等于五个！', pause: 1 }
    ],
    els: e6
  })

  /* ---------- 7 第二招 · 你来试：5 故事书 4 漫画书拿 7 本 → 3 ---------- */
  var e7 = []
  for (var b = 0; b < 5; b++) e7.push(book(400 + b * 70, 320, BLUE, [0, 0.2 + 0.06 * b]))
  for (var b2 = 0; b2 < 4; b2++) e7.push(book(860 + b2 * 70, 270, ORANGE, [0, '漫画书', 0.06 * b2], { move: [[2, '漫画书', 0.1 * b2], 0, 50] }))
  e7.push(lbl(540, 430, '故事书 5', BLUE, [0, '故事书'], { size: 42 }))
  e7.push(lbl(965, 430, '漫画书 4', ORANGE, [0, '漫画书'], { size: 42 }))
  e7.push({ t: 'slot', id: 'q7', x: 1520, y: 330, size: 200, at: [1, '几本'] })
  e7.push(lbl(1520, 475, '本', GREY, [1, '几本'], { size: 48 }))
  e7.push({ t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q7' })
  e7.push(lbl(760, 580, '7 − 4 = 3', RED, [3, '七减四'], { font: 'num', size: 58 }))
  e7.push(fill('q7', [3, '三本'], '3'))
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      { sub: '你来试：5 本故事书、4 本漫画书，拿走了 7 本。', say: '你来试：五本故事书、四本漫画书，拿走了七本。', rate: '-6%' },
      { sub: '至少拿走了几本故事书？想一想。', say: '至少拿走了几本故事书？想一想。', rate: '-6%', pause: 5 },
      { sub: '最倒霉：4 本漫画书全被拿走，', say: '最倒霉：四本漫画书全被拿走，' },
      { sub: '剩下的只能是故事书：7 − 4 = **3** 本！', say: '剩下的只能是故事书：七减四，等于三本！', pause: 1 }
    ],
    els: e7
  })

  /* ---------- 第二招 · 保证 2 个颜色一样 ---------- */
  var SAME = []
  function qball(x, y, d, at, o) {
    return svg(x - d / 2, y - d / 2, d, d, '<circle cx="' + d / 2 + '" cy="' + d / 2 + '" r="' + d * 0.42 + '" fill="#fffaf0" stroke="' + INK + '" stroke-width="4" stroke-dasharray="9 7"/><text x="' + d / 2 + '" y="' + d * 0.68 + '" font-family="Num" font-weight="700" font-size="' + d * 0.5 + '" text-anchor="middle" fill="' + RED + '">?</text>', at, { anim: 'pop', out: (o || {}).out })
  }
  function pairBox(cx, cy, w, h, color, at) {
    return svg(cx - w / 2, cy - h / 2, w, h, '<rect x="4" y="4" width="' + (w - 8) + '" height="' + (h - 8) + '" rx="34" fill="none" stroke="' + color + '" stroke-width="6" stroke-dasharray="16 11"/>', at)
  }
  var KB = ['ballR', 'ballB', 'ballY'], KC = [RED, BLUE, ORANGE], PX = [1080, 1300, 1520]
  var ea = [svg(230, 180, 560, 460, '<g transform="scale(1.217 1.2)"><path d="M60 70Q20 360 230 370Q440 360 400 70Z" fill="#e9d7b6" stroke="' + INK + '" stroke-width="5"/><path d="M50 70H410" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/></g>', [0, 0.2])]
  /* 12 个球在袋子里，每种第一个到时候滑出来 */
  ;[2, 0, 1, 2, 1, 2, 0, 1, 2, 1, 2, 0].forEach(function (k, i) {
    var x = i < 8 ? 368 + (i % 4) * 95 : 405 + (i % 4) * 70, y = 345 + Math.floor(i / 4) * 95, pick = [1, 2, 0].indexOf(i) >= 0
    var a0 = [0, ['红球', '蓝球', '黄球'][k], 0.04 * i]
    ea.push(pick ? item(KB[k], PX[k], 290, 90, a0, { move: [[3, ['红的', '蓝的', '黄的'][k]], x - PX[k], y - 290] }) : item(KB[k], x, y, 90, a0))
  })
  ea.push(lbl(510, 690, '红 3 个，蓝 4 个，黄 5 个', GREY, [0, '红球'], { size: 44 }))
  ea.push(lbl(1300, 420, '保证有 2 个颜色一样？', INK, [1, '保证'], { size: 56, out: [3, 0] }))
  PX.forEach(function (x, k) {
    ea.push(item(KB[k], x, 400, 90, [4, ['是红', '是蓝', '还是黄'][k]]))
    ea.push(pairBox(x, 345, 130, 240, KC[k], [4, ['是红', '是蓝', '还是黄'][k], 0.15]))
  })
  ea.push(lbl(1300, 520, '3 种颜色，每种先各摸 1 个', BLUE, [3, '三个了'], { size: 46 }))
  ea.push(lbl(1300, 625, '3 + 1 = 4', RED, [5, '三加一'], { font: 'num', size: 64 }))
  ea.push({ t: 'stamp', x: 1300, y: 760, s: '至少 4 个', color: RED, size: 60, rot: -6, at: [5, '四个'] })
  SAME.push({
    tag: '第二招 | 颜色一样',
    beats: [
      { sub: '换个问法：口袋里有红球 3 个、蓝球 4 个、黄球 5 个。', say: '换个问法：口袋里有红球三个、蓝球四个、黄球五个。' },
      { sub: '至少摸几个，才能保证有 2 个颜色一样？', say: '至少摸几个，才能保证有两个颜色一样？', rate: '-6%', pause: 0.8 },
      { sub: '还是先想最倒霉的：每次摸到的颜色都不一样！', say: '还是先想最倒霉的：每次摸到的，颜色都不一样！' },
      { sub: '红的、蓝的、黄的，3 个了，还没有一样的。', say: '红的一个，蓝的一个，黄的一个，三个了，还没有一样的。' },
      { sub: '再摸 1 个，不管什么颜色，都能配成一对！', say: '再摸一个，不管是红，是蓝，还是黄，都能配成一对！' },
      { sub: '3 + 1 = **4**，至少摸 4 个！', say: '三加一，等于四，至少摸四个！', pause: 1 }
    ],
    els: ea
  })

  /* 同一个口袋，两种问法放一起比 */
  var eb = [
    { t: 'seg', x1: 960, y1: 270, x2: 960, y2: 690, color: GREY, sw: 4, at: [0, 0.2] },
    lbl(960, 205, '口袋里：红 3 个，蓝 4 个，黄 5 个', INK, [0, 0.2], { size: 50 }),
    node(500, 310, 560, '保证有 1 个红球', RED, [0, '两种'], { size: 48 }),
    node(1420, 310, 560, '保证有 2 个颜色一样', BLUE, [0, '两种', 0.3], { size: 48 })
  ]
  for (var m = 0; m < 4; m++) eb.push(item('ballB', 230 + m * 72, 430, 68, [1, '蓝球', 0.06 * m]))
  for (m = 0; m < 5; m++) eb.push(item('ballY', 230 + m * 72, 510, 68, [1, '黄球', 0.06 * m]))
  eb.push(qball(680, 470, 84, [1, '再摸']))
  eb.push(lbl(500, 620, '4 + 5 + 1 = 10', RED, [1, '四加五'], { font: 'num', size: 62 }))
  KB.forEach(function (k, i) { eb.push(item(k, 1250 + i * 100, 470, 84, [2, '每种', 0.2 * i])) })
  eb.push(qball(1590, 470, 84, [2, '再摸']))
  eb.push(lbl(1420, 620, '3 + 1 = 4', BLUE, [2, '四个'], { font: 'num', size: 62 }))
  eb.push(lbl(960, 790, '颜色一样：只看有几种颜色', ORANGE, [3, '几种'], { size: 58 }))
  SAME.push({
    tag: '第二招 | 比一比',
    beats: [
      { sub: '同一个口袋，两种问法，放在一起比一比。', say: '同一个口袋，两种问法，放在一起比一比。' },
      { sub: '保证有红球：蓝的、黄的全摸完，再摸 1 个，要 10 个！', say: '保证有红球：蓝球、黄球全摸完，再摸一个，四加五加一，要十个！', pause: 0.5 },
      { sub: '保证颜色一样：每种各摸 1 个，再摸 1 个，只要 4 个！', say: '保证两个颜色一样：每种各摸一个，再摸一个，只要四个！', pause: 0.5 },
      { sub: '小心：这时只看有几种颜色，不看每种有几个！', say: '小心：这时候，只看有几种颜色，不看每种有几个！', pitch: '+5Hz', pause: 0.6 }
    ],
    els: eb
  })

  /* 你来试：四种颜色的积木 */
  function block(x, y, color, at, o) {
    o = o || {}
    return svg(x - 33, y - 33, 66, 66, '<rect x="4" y="4" width="58" height="58" rx="9" fill="' + color + '" stroke="' + INK + '" stroke-width="4"/>', at, { anim: 'pop', move: o.move })
  }
  var ec = [], BN = [['红', 2, RED], ['蓝', 6, BLUE], ['黄', 3, '#f2c230'], ['绿', 4, GREEN]]
  BN.forEach(function (q, k) {
    var cx = 270 + k * 290
    for (var j = 0; j < q[1]; j++) {
      var x = cx + (j % 3 - (Math.min(q[1], 3) - 1) / 2) * 74, y = 250 + Math.floor(j / 3) * 74
      var a0 = [0, 0.2 + 0.15 * k + 0.04 * j], tx = 330 + k * 100
      ec.push(j === 0 ? block(tx, 570, q[2], a0, { move: [[2, '各拿', 0.2 * k], x - tx, y - 570] }) : block(x, y, q[2], a0))
    }
    ec.push(lbl(cx, 410, q[0] + ' ' + q[1] + ' 块', GREY, [0, '红蓝黄绿'[k] + '的'], { size: 42 }))
  })
  ec.push(lbl(705, 520, '闭着眼睛拿，保证有 2 块颜色一样', INK, [1, '保证'], { size: 50, out: [2, 0] }))
  ec.push({ t: 'slot', id: 'qs', x: 1560, y: 310, size: 200, at: [1, '几块'] })
  ec.push(lbl(1560, 455, '块', GREY, [1, '几块'], { size: 48 }))
  ec.push({ t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'qs' })
  ec.push(qball(760, 570, 84, [3, '再拿']))
  ec.push(lbl(1110, 565, '4 + 1 = 5', RED, [3, '四加一'], { font: 'num', size: 64 }))
  ec.push(lbl(540, 670, '4 种颜色，各拿 1 块', BLUE, [2, '四种'], { size: 46 }))
  ec.push(fill('qs', [3, '五块'], '5'))
  SAME.push({
    tag: '第二招 | 你来试',
    beats: [
      { sub: '你来试：积木有红 2 块、蓝 6 块、黄 3 块、绿 4 块。', say: '你来试：盒子里的积木，红的两块、蓝的六块、黄的三块、绿的四块。', rate: '-6%' },
      { sub: '至少拿几块，才能保证有 2 块颜色一样？想一想。', say: '闭着眼睛拿，至少拿几块，才能保证有两块颜色一样？想一想。', rate: '-6%', pause: 5 },
      { sub: '最倒霉：4 种颜色，各拿到 1 块，都不一样。', say: '最倒霉的时候：四种颜色，各拿到一块，都不一样。' },
      { sub: '再拿 1 块，一定能配成一对：4 + 1 = **5** 块！', say: '再拿一块，一定能配成一对：四加一，等于五块！', pause: 1 }
    ],
    els: ec
  })

  /* ---------- 8 挑战：三种水果 ---------- */
  var e8 = []
  for (var a = 0; a < 2; a++) e8.push(item('orange', 360 + a * 90, 270, 90, [0, '橘子', 0.06 * a], { move: [[2, '橘子', 0.1 * a], 0, 50] }))
  for (var a2 = 0; a2 < 7; a2++) e8.push(item('apple', 600 + a2 * 80, a2 === 0 ? 270 : 320, 85, [0, '苹果', 0.05 * a2], a2 === 0 ? { move: [[3, '只能是', 0], 0, 50] } : {}))
  for (var a3 = 0; a3 < 4; a3++) e8.push(item('peach', 1200 + a3 * 85, 270, 85, [0, '桃', 0.06 * a3], { move: [[2, '桃', 0.1 * a3], 0, 50] }))
  e8.push(lbl(405, 430, '橘子 2', ORANGE, [0, '橘子'], { size: 40 }))
  e8.push(lbl(840, 430, '苹果 7', RED, [0, '苹果'], { size: 40 }))
  e8.push(lbl(1330, 430, '桃 4', GREEN, [0, '桃'], { size: 40 }))
  e8.push({ t: 'slot', id: 'q8', x: 1700, y: 330, size: 180, at: [1, '几个苹果'] })
  e8.push({ t: 'think', x: 960, y: 790, at: [1, '哪一招', 0.6], from: 5, pulse: 'q8' })
  e8.push(lbl(820, 560, '第二招：橘子、桃全吃掉', BLUE, [2, '第二招'], { size: 46 }))
  e8.push(lbl(820, 650, '7 − 2 − 4 = 1', RED, [3, '七减二'], { font: 'num', size: 58 }))
  e8.push(fill('q8', [3, '一个苹果'], '1'))
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      { sub: '挑战：2 个橘子、7 个苹果、4 个桃，吃掉了 7 个。', say: '挑战：两个橘子、七个苹果、四个桃，吃掉了七个。', rate: '-6%' },
      { sub: '吃掉的至少有几个苹果？这次用哪一招？', say: '吃掉的至少有几个苹果？这次，用哪一招？', rate: '-6%', pause: 5 },
      { sub: '第二招：最倒霉，2 个橘子、4 个桃全吃掉，', say: '第二招：最倒霉，两个橘子、四个桃全吃掉，' },
      { sub: '剩下的只能是苹果：7 − 2 − 4 = **1** 个苹果！', say: '剩下的只能是苹果：七减二减四，等于一个苹果！', pause: 1 }
    ],
    els: e8
  })

  /* ---------- 9 口诀 ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      { sub: '记住这句口诀：', say: '记住这句口诀：' },
      { sub: '至少就是最少，至多就是最多；', say: '至少就是最少，至多就是最多；', rate: '-15%' },
      { sub: '买得便宜付得少，问至少，先倒霉：别的拿光剩下它。', say: '买得便宜付得少；问至少，先倒霉：别的拿光剩下它。', rate: '-15%' }
    ],
    els: [
      { t: 'paper', x: 960, y: 470, w: 1600, h: 420, at: 0 },
      { t: 'chant', x: 960, y: 390, s: '至少就是最少，至多就是最多；', color: BLUE, size: 58, at: 1 },
      { t: 'chant', x: 960, y: 560, s: '买得便宜付得少；问至少，先倒霉：别的拿光剩下它。', color: RED, size: 50, at: 2 }
    ]
  })

  /* ---------- 10 结尾 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      { sub: '今天学会了两招：挑最便宜、挑最贵；先想最倒霉的。', say: '今天学会了两招：挑最便宜、挑最贵；先想最倒霉的。' },
      { sub: '想一想：15 块糖放 5 个盘子，块数都不一样，各几块？', say: '想一想：十五块糖放进五个盘子，每盘都有，块数都不一样，每盘各几块？', rate: '-6%', pause: 1 },
      { sub: '快去练习纸上试试吧！', say: '快去练习纸上，试试吧！' }
    ],
    els: mapEls(0, true).concat([
      { t: 'check', x: MX[0] + 330, y: 590, at: 0, sfx: false },
      { t: 'check', x: MX[1] + 330, y: 590, at: 0, sfx: false },
      lbl(960, 760, '15 块糖，5 个盘子，各不一样：各几块？', RED, [1, '想一想'], { size: 50, out: [2, 0] }),
      { t: 'tape', x: 960, y: 790, s: '去练习纸上试试吧！', size: 50, at: [2, '练习纸'] }
    ])
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    var moves = e.slice(-2), sits = e.slice(3, 5)
    moves.forEach(function (m, k) {
      if (k === n - 1) { m.at = [0, '学会']; m.glow = [0, '学会', 0.3] }
      if (k >= n) { m.dim = 0; sits[k].dim = 0 }
    })
    for (var k = 0; k < n; k++) e.push({ t: 'check', x: MX[k] + 330, y: 590, at: k === n - 1 ? [0, '学会', 0.3] : 0, sfx: k === n - 1 ? undefined : false })
    var say = ['第一招学会了！还有一招。', '两招都学会了！来个挑战！'][n - 1]
    return { tag: '至少和至多 | 学到哪了', beats: [{ sub: say, say: say, pitch: '+5Hz', pause: 0.4 }], els: e }
  }
  /* 0 开场 1 引入 2 地图 3 第一招 4 你来试1 | 5 第二招 6 摸球 7 你来试2（后面插 SAME 三场：颜色一样、比一比、你来试） | 8 挑战 9 口诀 10 结尾 */
  S.splice(8, 0, SAME[0], SAME[1], SAME[2], mapScene(2))
  S.splice(5, 0, mapScene(1))

  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 生活中的数学 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 280, s: '至少和至多', size: 120, at: 0 },
      { t: 'txt', x: 960, y: 430, s: '问至少，先想最倒霉的', size: 58, color: RED, font: 'kl', at: 0 },
      tag(560, 650, '苹果', 3, 0, { bold: true, color: BLUE }), tag(960, 650, '西瓜', 5, 0), tag(1360, 650, '桃子', 6, 0, { bold: true, color: RED }),
      { t: 'txt', x: 960, y: 960, s: '挑最便宜、挑最贵 · 先想最倒霉的', size: 50, color: GREEN, font: 'kl', at: 0 }
    ]
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
