/* 02 第几个和摆数 · 讲解视频分镜 v1（2026-12-06，课型 method：两招）
 * 引入：一排 7 个图形里的 ★，从左数第 3、从右数第 5。地图：先定从哪边数 / 大的往前放。
 * 先认识：一共 7 个 / 第 3 个（框一个）/ 前 3 个（框三个）/ 倒数 = 从右往左数。
 * 第一招 先定从哪边数：10 个图形里 ★ 倒数第 4（从左数是第 7，小心）；你来试：8 个图形，从右数第 3 个是三角形；
 *   一串数 5、2、8、3、6、4：从左数第 3 个是 8，前 3 个的和 5 + 2 + 8 = 15。
 * 第二招 大的往前放：3、5、8 摆最大两位数 85、最小 35；不说几位数：最大的数 853（全用上）、最小的数 3（只用一张）；
 *   小心 0：8、0、4 最小两位数不是 04，是 40；你来试：2、7、4 最大的数 742。
 * 挑战：9、3、7、1、6 倒数第 2 个数（1）；5、0、3 最小两位数（30）。想一想：0、6、2 最小三位数（206，只问不答）。
 * 读音：每句带「数」的都写 tts：名词（数、两位数、数字）→ 树，动词（从左边数、倒数、数一数）→ 蜀。 */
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
  function stamp(x, y, s, at) { return { t: 'stamp', x: x, y: y, s: s, color: RED, size: 60, rot: -3, at: at } }
  function card(x, y, s, at, o) {
    o = o || {}
    return { t: 'dcard', s: String(s), x: x, y: y, size: o.size || 150, at: at, out: o.out, glow: o.glow, color: o.color, move: o.move }
  }

  /* ---------- 图形：○ △ □ 空心，★ 实心（和练习纸一样） ---------- */
  function shapeHTML(k) {
    if (k === 'o') return '<circle cx="50" cy="50" r="36" fill="#fffaf0" stroke="' + INK + '" stroke-width="7"/>'
    if (k === 's') return '<rect x="17" y="17" width="66" height="66" fill="#fffaf0" stroke="' + INK + '" stroke-width="7"/>'
    if (k === 't') return '<polygon points="50,12 90,82 10,82" fill="#fffaf0" stroke="' + INK + '" stroke-width="7" stroke-linejoin="round"/>'
    var p = []
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 18 : 44
      p.push((50 + r * Math.cos(a)).toFixed(1) + ',' + (53 + r * Math.sin(a)).toFixed(1))
    }
    return '<polygon points="' + p.join(' ') + '" fill="' + INK + '" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>'
  }
  /* 一排图形：返回元素数组；glow[i] = 第 i 个的光晕锚点 */
  function shapes(row, cx, y, cell, at, glow, o) {
    o = o || {}
    var x0 = cx - (row.length - 1) * cell / 2
    return row.map(function (k, i) {
      return svg(x0 + i * cell - 50, y - 50, 100, 100, shapeHTML(k), Array.isArray(at) && Array.isArray(at[0]) ? at[i] : at, { glow: glow && glow[i], glow2: o.glow2 && o.glow2[i], dim: o.dim && o.dim[i] })
    })
  }
  function colX(row, cx, cell, i) { return cx - (row.length - 1) * cell / 2 + i * cell }
  function box(x, y, w, h, color, at, o) {
    o = o || {}
    var html = '<rect x="5" y="5" width="' + (w - 10) + '" height="' + (h - 10) + '" rx="18" fill="none" stroke="' + color + '" stroke-width="7"' + (o.dash ? ' stroke-dasharray="16 10"' : '') + '/>'
    return svg(x - w / 2, y - h / 2, w, h, html, at, { anim: 'pop', out: o.out })
  }
  function tryScene(tag, ask, askSay, askTts, stemEls, slotId, ansAt, reveal, ansVal, revealEls) {
    return {
      tag: tag,
      beats: [
        { sub: ask, say: askSay, tts: askTts, rate: '-6%' },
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
      { sub: '今天学第几个和摆数：会数第几个，还会自己摆数。', say: '今天学第几个和摆数：会数第几个，还会自己摆数。', tts: '今天学第几个和摆树：会蜀第几个，还会自己摆树。' }
    ],
    els: [
      { t: 'txt', x: 960, y: 200, s: '奥数 · 数与计算', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 330, s: '第几个和摆数', size: 110, at: [0, 0.2] },
      lbl(960, 560, '数第几个 · 自己摆数', GREY, [1, '会数'], { size: 54 })
    ]
  })

  /* ---------- 1 引入：★ 从左数第 3，从右数第 5 ---------- */
  var H = ['t', 'o', 'x', 's', 'o', 't', 's'], HC = 170, HY = 380
  var els1 = shapes(H, 960, HY, HC, [0, '星星'], [null, null, [1, '第三个'], null, null, null, null], { glow2: [null, null, [2, '第五个'], null, null, null, null] })
  ;['一', '二', '三'].forEach(function (w, i) { els1.push(num(colX(H, 960, HC, i), HY + 120, String(i + 1), BLUE, [1, w], { size: 64 })) })
  ;['一', '二', '三', '四', '五'].forEach(function (w, i) { els1.push(num(colX(H, 960, HC, 6 - i), HY + 200, String(i + 1), RED, [2, w], { size: 64 })) })
  els1.push(harrow(colX(H, 960, HC, 0) - 40, colX(H, 960, HC, 2), HY - 110, [1, '左边'], BLUE))
  els1.push(harrow(colX(H, 960, HC, 6) + 40, colX(H, 960, HC, 2), HY - 160, [2, '右边'], RED))
  els1.push(lbl(colX(H, 960, HC, 0) - 120, HY + 120, '从左', BLUE, [1, '左边'], { size: 40 }))
  els1.push(lbl(colX(H, 960, HC, 0) - 120, HY + 200, '从右', RED, [2, '右边'], { size: 40 }))
  els1.push(stamp(960, 760, '先说清从哪边数', [3, '先要说清']))
  S.push({
    tag: '先想一想',
    beats: [
      { sub: '★ 排第几？', say: '这颗星星，排第几？', rate: '-6%' },
      { sub: '从左边数：1、2、3，它是第 3 个。', say: '从左边数：一、二、三，它是第三个。', tts: '从左边蜀：一、二、三，它是第三个。' },
      { sub: '可从右边数：1、2、3、4、5，是第 5 个！', say: '可从右边数：一、二、三、四、五，它是第五个！', tts: '可从右边蜀：一、二、三、四、五，它是第五个！', pitch: '+5Hz' },
      { sub: '同一颗星，从两头数不一样：先要说清从哪边数！', say: '同一颗星星，从两头数不一样。说第几个，先要说清从哪边数！', tts: '同一颗星星，从两头蜀不一样。说第几个，先要说清从哪边蜀！', pause: 0.8 }
    ],
    els: els1
  })

  /* ---------- 2 地图 ---------- */
  var MX = [560, 1360]
  function mapEls(at, lit) {
    return [
      node(960, 200, 480, '第几个和摆数', INK, at, { size: 50 }),
      seg(960, 242, MX[0], 360, lit ? at : [0, '先定'], GREY, { sw: 5 }),
      seg(960, 242, MX[1], 360, lit ? at : [1, '大的'], GREY, { sw: 5 }),
      node(MX[0], 405, 480, '先定从哪边数', BLUE, lit ? at : [0, '先定'], { size: 46 }),
      node(MX[1], 405, 480, '大的往前放', RED, lit ? at : [1, '大的'], { size: 46 }),
      lbl(MX[0], 520, '数第几个', GREY, lit ? at : [0, '先定'], { size: 42 }),
      lbl(MX[1], 520, '自己摆数', GREY, lit ? at : [1, '自己'], { size: 42 })
    ]
  }
  S.push({
    tag: '今天学什么',
    beats: [
      { sub: '今天学两招：数第几个，先定从哪边数；', say: '今天学两招：数第几个，先定从哪边数；', tts: '今天学两招：蜀第几个，先定从哪边蜀；' },
      { sub: '自己摆数，大的往前放。', say: '自己摆数，大的往前放。', tts: '自己摆树，大的往前放。', pause: 0.5 }
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 先认识：一共几个 / 第几个 / 前几个 / 倒数 ---------- */
  var K = ['o', 'o', 'o', 'o', 'o', 'o', 'o'], KC = 130, KX = 1060, KY1 = 250, KY2 = 450
  var els3 = shapes(K, KX, KY1, KC, [0, '七个圆']).concat(shapes(K, KX, KY2, KC, [0, '七个圆', 0.3]))
  els3.push(lbl(320, KY1, '一共 7 个', GREY, [0, '一共'], { size: 48, out: [1, 0] }))
  els3.push(lbl(320, KY1, '第 3 个', BLUE, [1, '第三个'], { size: 52 }))
  els3.push(box(colX(K, KX, KC, 2), KY1, 120, 120, BLUE, [1, '只指'], {}))
  els3.push(lbl(320, KY2, '前 3 个', RED, [2, '前三个'], { size: 52 }))
  els3.push(box(colX(K, KX, KC, 1), KY2, 3 * KC - 10, 120, RED, [2, '从头'], {}))
  els3.push(harrow(colX(K, KX, KC, 6) + 50, colX(K, KX, KC, 0) - 50, 600, [3, '从右往左'], ORANGE))
  els3.push(lbl(colX(K, KX, KC, 6), 680, '倒数第 1 个', ORANGE, [3, '倒数第'], { size: 44 }))
  els3.push(lbl(320, 600, '倒数', ORANGE, [3, '倒数第'], { size: 52 }))
  S.push({
    tag: '先认识',
    beats: [
      { sub: '一排七个圆，一共 7 个：说的是有多少。', say: '一排七个圆，一共七个：说的是有多少。' },
      { sub: '第 3 个：只指一个。', say: '第三个，只指一个。' },
      { sub: '前 3 个：从头数的 3 个，一共有三个！', say: '前三个，是从头数的三个，一共有三个！', tts: '前三个，是从头蜀的三个，一共有三个！', pitch: '+5Hz' },
      { sub: '倒数第几：就是从右往左数。', say: '还有倒数第几：就是从右往左数。', tts: '还有倒蜀第几：就是从右往左蜀。', pause: 0.6 }
    ],
    els: els3
  })

  /* ---------- 4 第一招：★ 倒数第几 ---------- */
  var E = ['o', 's', 't', 'o', 't', 's', 'x', 'o', 't', 's'], EC = 140, EY = 430
  var cnt = ['一#3', '二', '三', '四']
  var g4 = E.map(function (k, i) { return i >= 6 ? [3, cnt[9 - i]] : null })
  var els4 = shapes(E, 960, EY, EC, [1, '星星'], g4)
  cnt.forEach(function (w, i) { els4.push(num(colX(E, 960, EC, 9 - i), EY + 120, String(i + 1), RED, [3, w], { size: 60 })) })
  els4.push(harrow(colX(E, 960, EC, 9) + 50, colX(E, 960, EC, 6) - 30, EY - 110, [2, '从右往左'], RED))
  els4.push(node(1240, 150, 300, '第一招', BLUE, [0, '第一招'], { size: 44 }))
  els4.push(lbl(1580, 150, '先定从哪边数', BLUE, [0, '先定'], { size: 52 }))
  els4.push(stamp(1380, 720, '答：倒数第 4 个', [3, '倒数第四']))
  els4.push(lbl(500, 700, '从左数：第 7 个', GREY, [4, '从左边数'], { size: 50 }))
  els4.push(cross(780, 700, [4, '第七个'], {}))
  S.push({
    tag: '第一招 | 先定从哪边数',
    beats: [
      { sub: '第一招：先定从哪边数。', say: '第一招：先定从哪边数。', tts: '第一招：先定从哪边蜀。' },
      { sub: '★ 排倒数第几？', say: '这颗星星，排倒数第几？', tts: '这颗星星，排倒蜀第几？', rate: '-6%' },
      { sub: '倒数，就是从右往左数。', say: '倒数，就是从右往左数。', tts: '倒蜀，就是从右往左蜀。' },
      { sub: '从最右边起：1、2、3、4，倒数第 4 个！', say: '从最右边起，一个一个点：一、二、三、四，倒数第四个！', tts: '从最右边起，一个一个点：一、二、三、四，倒蜀第四个！', pitch: '+5Hz', pause: 1 },
      { sub: '小心：别从左边数，那样是第 7 个！', say: '小心：别从左边数，从左边数，它是第七个！', tts: '小心：别从左边蜀，从左边蜀，它是第七个！', pause: 0.6 }
    ],
    els: els4
  })

  /* ---------- 5 你来试：从右数第 3 个是什么图形 ---------- */
  var T5 = ['t', 'o', 's', 'o', 'x', 't', 's', 'o'], TC = 150, TY = 380
  var els5 = shapes(T5, 860, TY, TC, [0, '你来试'], [null, null, null, null, null, [2, '三角形'], null, null])
  ;['一', '二', '三'].forEach(function (w, i) { els5.push(num(colX(T5, 860, TC, 7 - i), TY + 115, String(i + 1), RED, [2, w], { size: 60 })) })
  els5.push({ t: 'slot', id: 'q5', x: 1640, y: 560, size: 220, at: [0, '什么图形'] })
  S.push(tryScene('第一招 | 你来试', '你来试：从右数第 3 个是什么图形？', '你来试：从右边数，第三个是什么图形？', '你来试：从右边蜀，第三个是什么图形？',
    els5, 'q5', [2, '是三角形'],
    { sub: '从右边数：1、2、3，是三角形！', say: '从右边数：一、二、三，是三角形！', tts: '从右边蜀：一、二、三，是三角形！', pitch: '+5Hz', pause: 1 },
    '<span style="font-size:52%">三角形</span>'))

  /* ---------- 6 第几个和前几个：一串数 ---------- */
  var L6 = ['5', '2', '8', '3', '6', '4'], LX = [460, 660, 860, 1060, 1260, 1460], LY = 300
  var els6 = L6.map(function (n, i) { return num(LX[i], LY, n, INK, [0, '一串', i * 0.12], { size: 100, glow: i === 2 ? [1, '是八'] : undefined, glow2: i < 3 ? [2, '五、二、八', i * 0.4] : undefined }) })
  ;['一', '二', '三'].forEach(function (w, i) { els6.push(num(LX[i], LY + 100, String(i + 1), BLUE, [1, w], { size: 52 })) })
  els6.push(box(LX[2], LY, 130, 150, BLUE, [1, '是八'], {}))
  els6.push(box(LX[1], LY + 30, 3 * 200 + 20, 220, RED, [2, '前三个', 0.3], {}))
  els6.push(num(660, 560, '5 + 2 + 8 = 15', RED, [3, '五加二'], { size: 90 }))
  els6.push(lbl(LX[2] + 230, LY + 100, '前 3 个', RED, [2, '前三个', 0.3], { size: 46 }))
  els6.push(stamp(1400, 720, '第 3 个是 8，前 3 个和是 15', [3, '十五']))
  S.push({
    tag: '第一招 | 第几个和前几个',
    beats: [
      { sub: '一串数：从左数，第 3 个数是几？', say: '再看一串数：从左边数，第三个数是几？', tts: '再看一串树：从左边蜀，第三个树是几？', rate: '-6%' },
      { sub: '1、2、3：是 8。第 3 个，只有一个数。', say: '一、二、三：是八。第三个，只有一个数。', tts: '一、二、三：是八。第三个，只有一个树。' },
      { sub: '前 3 个数的和呢？前 3 个是 5、2、8。', say: '那前三个数的和呢？前三个，是五、二、八，三个数。', tts: '那前三个树的和呢？前三个，是五、二、八，三个树。' },
      { sub: '5 + 2 + 8 = 15！', say: '五加二加八，等于十五！', pitch: '+5Hz', pause: 1 }
    ],
    els: els6
  })

  /* ---------- 7 第二招：3、5、8 摆最大、最小两位数 ---------- */
  var CX = [760, 960, 1160], CY = 250, SX = [640, 820], SY = 560
  function slotBox(x, y, at) { return box(x, y, 150, 190, GREY, at, { dash: true }) }
  S.push({
    tag: '第二招 | 大的往前放',
    beats: [
      { sub: '第二招：大的往前放。', say: '第二招：大的往前放。' },
      { sub: '用 3、5、8 三张卡片，摆最大的两位数。', say: '用三、五、八三张卡片，摆最大的两位数。', tts: '用三、五、八三张卡片，摆最大的两位树。', rate: '-6%' },
      { sub: '十位比个位重要：十位放最大的 8！', say: '两位数用两张。十位比个位重要：十位，放最大的八！', tts: '两位树用两张。十位比个位重要：十位，放最大的八！' },
      { sub: '个位放剩下大的 5：85！', say: '个位放剩下大的五：八十五！', pitch: '+5Hz', pause: 0.8 },
      { sub: '最小的呢？小的往前放：35！', say: '摆最小的呢？小的往前放：十位三，个位五，三十五！', pause: 1 }
    ],
    els: [
      node(1240, 150, 300, '第二招', RED, [0, '第二招'], { size: 44 }),
      lbl(1560, 150, '大的往前放', RED, [0, '大的'], { size: 52 }),
      card(CX[0], CY, 3, [1, '三']),
      card(SX[1], SY, 5, [1, '五'], { move: [[3, '个位'], CX[1] - SX[1], CY - SY] }),
      card(SX[0], SY, 8, [1, '八三张'], { move: [[2, '最大的八'], CX[2] - SX[0], CY - SY], glow: [2, '最大的八', 0.6] }),
      lbl(SX[0], SY - 140, '十位', GREY, [2, '十位'], { size: 40 }),
      lbl(SX[1], SY - 140, '个位', GREY, [2, '十位'], { size: 40 }),
      slotBox(SX[0], SY, [2, '十位']),
      slotBox(SX[1], SY, [2, '十位']),
      stamp(1300, SY, '最大 85', [3, '八十五']),
      card(SX[0], 760, 3, [4, '十位三'], { size: 120 }),
      card(SX[1], 760, 5, [4, '个位五'], { size: 120 }),
      stamp(1300, 760, '最小 35', [4, '三十五'])
    ]
  })

  /* ---------- 8 不说几位数：最大的数、最小的数 ---------- */
  S.push({
    tag: '第二招 | 最大的数、最小的数',
    beats: [
      { sub: '不说几位数：能摆出的最大的数是几？', say: '要是不说几位数：能摆出的最大的数是几？', tts: '要是不说几位树：能摆出的最大的树是几？', rate: '-6%' },
      { sub: '位数越多，数越大：三张全用上！', say: '位数越多，数越大：三张全用上！', tts: '位树越多，树越大：三张全用上！', pitch: '+5Hz' },
      { sub: '大的往前放：8、5、3，853！', say: '大的往前放：八、五、三，八百五十三！', pause: 0.8 },
      { sub: '最小的数？只用最小的一张：3！', say: '最小的数呢？位数越少越小，只用最小的一张：三！', tts: '最小的树呢？位树越少越小，只用最小的一张：三！', pitch: '+5Hz', pause: 1 }
    ],
    els: [
      card(1500, 200, 3, 0, { size: 100 }), card(1600, 200, 5, 0, { size: 100 }), card(1700, 200, 8, 0, { size: 100 }),
      lbl(400, 360, '最大的数', BLUE, [0, '最大的数'], { size: 54 }),
      card(680, 360, 8, [2, '八、'], { size: 140 }), card(820, 360, 5, [2, '五、'], { size: 140 }), card(960, 360, 3, [2, '三，'], { size: 140 }),
      lbl(820, 480, '三张全用上', GREY, [1, '三张全'], { size: 44 }),
      stamp(1360, 400, '853', [2, '八百五十三']),
      lbl(400, 650, '最小的数', RED, [3, '最小的数'], { size: 54 }),
      card(680, 650, 3, [3, '一张'], { size: 140 }),
      lbl(860, 650, '只用一张', GREY, [3, '一张'], { size: 44 }),
      stamp(1360, 650, '3', [3, '：三'])
    ]
  })

  /* ---------- 9 小心 0：8、0、4 最小两位数 ---------- */
  S.push({
    tag: '第二招 | 小心 0',
    beats: [
      { sub: '小心有 0！8、0、4，摆最小的两位数。', say: '小心有零！八、零、四，摆最小的两位数。', tts: '小心有零！八、零、四，摆最小的两位树。', pitch: '+5Hz' },
      { sub: '小的往前放……04？', say: '小的往前放……零四？', rate: '-6%' },
      { sub: '不对！0 打头，就不是两位数了！', say: '不对！零打头，就不是两位数了！', tts: '不对！零打头，就不是两位树了！', pitch: '+8Hz' },
      { sub: '十位放 4，0 放个位：40！', say: '十位放最小的、不是零的四，零放个位：四十！', pause: 1 }
    ],
    els: [
      card(760, 230, 8, [0, '八、']), card(960, 230, 0, [0, '零、四']), card(1160, 230, 4, [0, '四，摆']),
      card(560, 520, 0, [1, '零四'], { size: 130 }), card(690, 520, 4, [1, '零四'], { size: 130 }),
      cross(625, 520, [2, '不对'], {}),
      lbl(980, 520, '不是两位数', RED, [2, '不是两位'], { size: 48 }),
      card(560, 740, 4, [3, '十位'], { size: 130 }), card(690, 740, 0, [3, '零放'], { size: 130 }),
      stamp(1300, 740, '最小 40', [3, '四十'])
    ]
  })

  /* ---------- 10 你来试：2、7、4 最大的数 ---------- */
  S.push(tryScene('第二招 | 你来试', '你来试：2、7、4，能摆出的最大的数？', '你来试：二、七、四三张卡片，能摆出的最大的数是几？', '你来试：二、七、四三张卡片，能摆出的最大的树是几？', [
    card(480, 380, 2, [0, '二、']), card(680, 380, 7, [0, '七、']), card(880, 380, 4, [0, '四三张']),
    { t: 'slot', id: 'q10', x: 1520, y: 400, size: 240, at: [0, '最大的'] },
    num(680, 590, '7 4 2', GREEN, [2, '三张全'], { size: 96 })
  ], 'q10', [2, '七百四十二'], { sub: '三张全用上，大的往前放：742！', say: '三张全用上，大的往前放：七百四十二！', pitch: '+5Hz', pause: 1 }, '<span style="font-size:62%">742</span>'))

  /* ---------- 11 挑战 ---------- */
  var R1 = ['9', '3', '7', '1', '6'], RX = [260, 380, 500, 620, 740]
  var els11 = R1.map(function (n, i) { return num(RX[i], 240, n, INK, [0, '挑战', i * 0.08], { size: 80, glow: i === 3 ? [1, '是一'] : undefined }) })
  els11 = els11.concat([
    lbl(1000, 240, '倒数第 2 个？', INK, [0, '挑战'], { size: 50 }),
    { t: 'slot', id: 'c1', x: 1300, y: 240, size: 120, at: [0, '挑战'] },
    card(300, 500, 5, [0, '挑战', 0.3], { size: 120 }), card(420, 500, 0, [0, '挑战', 0.3], { size: 120 }), card(540, 500, 3, [0, '挑战', 0.3], { size: 120 }),
    lbl(1000, 500, '最小两位数？', INK, [0, '挑战', 0.3], { size: 50 }),
    { t: 'slot', id: 'c2', x: 1300, y: 500, size: 120, at: [0, '挑战', 0.3] },
    { t: 'think', x: 960, y: 790, at: [0, '是几', 0.3], from: 5, pulse: 'c2' },
    num(740, 340, '1', RED, [1, '六、'], { size: 50 }), num(620, 340, '2', RED, [1, '一，'], { size: 50 }),
    fill('c1', [1, '是一'], '1'),
    node(1580, 240, 300, '先定从哪边数', BLUE, [1, '先定'], { size: 34 }),
    fill('c2', [2, '三十'], '<span style="font-size:80%">30</span>'),
    node(1580, 500, 300, '大的往前放', RED, [2, '不打头'], { size: 34 })
  ])
  S.push({
    tag: '挑战 | 用哪一招？',
    beats: [
      { sub: '挑战：这两道各用哪一招？答案是几？', say: '挑战：这两道，各用哪一招？答案是几？', rate: '-6%', pause: 5 },
      { sub: '倒数第 2 个：从右边数，6、1，是 1！', say: '倒数第二个：从右边数，六、一，是一！先定从哪边数。', tts: '倒蜀第二个：从右边蜀，六、一，是一！先定从哪边蜀。' },
      { sub: '最小两位数：0 不打头，十位 3，个位 0：30！', say: '最小两位数：零不打头，十位放三，个位放零：三十！', tts: '最小两位树：零不打头，十位放三，个位放零：三十！', pitch: '+5Hz', pause: 1 }
    ],
    els: els11
  })

  /* ---------- 12 口诀 ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      { sub: '记住口诀：第几个，先定从哪边数；', say: '记住口诀：第几个，先定从哪边数；', tts: '记住口诀：第几个，先定从哪边蜀；', rate: '-10%' },
      { sub: '摆最大，大的往前放；', say: '摆最大，大的往前放；', rate: '-12%' },
      { sub: '摆最小，小的往前放，0 不打头。', say: '摆最小，小的往前放，零不打头。', rate: '-12%' }
    ],
    els: [
      { t: 'paper', x: 960, y: 450, w: 1500, h: 480, at: 0 },
      { t: 'chant', x: 960, y: 330, s: '第几个，先定从哪边数；', color: BLUE, size: 64, at: [0, '第几个'] },
      { t: 'chant', x: 960, y: 460, s: '摆最大，大的往前放；', color: RED, size: 64, at: 1 },
      { t: 'chant', x: 960, y: 590, s: '摆最小，小的往前放，0 不打头。', color: RED, size: 64, at: 2 }
    ]
  })

  /* ---------- 13 结尾 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      { sub: '今天学会了两招：先定从哪边数，大的往前放！', say: '今天学会了两招：先定从哪边数，大的往前放！', tts: '今天学会了两招：先定从哪边蜀，大的往前放！' },
      { sub: '想一想：0、6、2，最小的三位数是几？', say: '想一想：零、六、二三张卡片，能摆出的最小三位数是几？', tts: '想一想：零、六、二三张卡片，能摆出的最小三位树是几？', rate: '-6%', pause: 1.5 },
      { sub: '快去练习纸上试试吧！', say: '快去练习纸上，试试吧！' }
    ],
    els: mapEls(0, true).concat([
      { t: 'check', x: MX[0] + 290, y: 405, at: 0, sfx: false },
      { t: 'check', x: MX[1] + 290, y: 405, at: 0, sfx: false },
      card(780, 660, 0, [1, '零、'], { size: 130, out: [2, 0] }),
      card(960, 660, 6, [1, '六、'], { size: 130, out: [2, 0] }),
      card(1140, 660, 2, [1, '二三张'], { size: 130, out: [2, 0] }),
      { t: 'tape', x: 960, y: 760, s: '去练习纸上试试吧！', size: 50, at: [2, '练习纸'] }
    ])
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    var nodes = e.slice(3, 5)
    nodes.forEach(function (m, k) {
      if (k === n - 1) { m.glow = [0, 0.6] }
      if (k >= n) m.dim = 0
    })
    for (var k = 0; k < n; k++) e.push({ t: 'check', x: MX[k] + 290, y: 405, at: k === n - 1 ? [0, 0.6] : 0, sfx: k === n - 1 ? undefined : false })
    var say = ['第一招学会了！可要是卡片在你手里，要自己摆数呢？', '两招都学会了！来挑战一下。'][n - 1]
    var tts = ['第一招学会了！可要是卡片在你手里，要自己摆树呢？', '两招都学会了！来挑战一下。'][n - 1]
    return { tag: '第几个和摆数 | 学到哪了', beats: [{ sub: n === 1 ? '第一招学会了！要自己摆数呢？' : say, say: say, tts: tts, pitch: '+5Hz', pause: 0.4 }], els: e }
  }
  /* 0 开场 1 引入 2 地图 3 先认识 4 第一招 5 你来试 6 前几个 | 7 第二招 8 最大的数 9 小心 0 10 你来试 | 11 挑战 12 口诀 13 结尾 */
  S.splice(11, 0, mapScene(2))
  S.splice(7, 0, mapScene(1))

  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 140, s: '奥数 · 数与计算 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 290, s: '第几个和摆数', size: 120, at: 0 },
      { t: 'txt', x: 960, y: 440, s: '先定从哪边数 · 大的往前放', size: 60, color: RED, font: 'kl', at: 0 }
    ].concat(shapes(['t', 'o', 'x', 's', 'o'], 620, 650, 130, 0)).concat([
      card(1200, 650, 8, 0, { size: 150 }), card(1340, 650, 5, 0, { size: 150 })
    ])
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
