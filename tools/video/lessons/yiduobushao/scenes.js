/* 03 移多补少（基础篇）· 讲解视频分镜 v2（2026-12-04 按新规则重做：课型 trap「一个方法 + 两个陷阱」）
 * 第 03 课对所有人公开，是新家长看到的第一个视频。旧版 v1（3:42，两招结构）不覆盖，新版文件名 yiduobushao-2。
 * 引入：小明 10 颗、小红 6 颗，「我给你 4 颗」→ 反过来了，给多了。
 * 地图：一个方法（差的一半）+ 两个陷阱（倒过来问原来差几个、给了还没平还差几个）。
 * 方法：给出 1 颗，差一下子少 2 颗 → 差 4 分两半，移 2 颗 → 8 和 8。例题 14、8 → 3 张。你来试 12、4 → 4 颗。
 * 陷阱一：给了 3 颗才一样多，原来差 3 + 3 = 6（不是 3）。你来试：给 5 本 → 10 本。
 * 陷阱二：差 10，给了 3 颗，还差 10 − 3 − 3 = 4（不是 7）。你来试：差 9 给 2 → 5。
 * 挑战：小红给小明 4 颗后一样多，小明原来 8 颗 → 小红原来 16 颗。
 * 「差」的读音：算出来的差（名词）读 chā，「差几颗、还差」读 chà —— 这些句子都用 tts 写死（插 / 岔）。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'

  function lbl(x, y, s, color, at, o) {
    o = o || {}
    return { t: 'txt', id: o.id, x: x, y: y, s: s, size: o.size || 44, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, glow2: o.glow2, overlapOk: true }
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
  function harrow(x1, x2, y, at, color) { return { t: 'harrow', x1: x1, x2: x2, y: y, color: color || GREY, at: at } }
  function cross(x, y, at, o) {
    var html = '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M14 14 L106 106 M106 14 L14 106" fill="none" stroke="' + RED + '" stroke-width="11" stroke-linecap="round"/>'
    return svg(x - 60, y - 60, 120, 120, html, at, { draw: true, dur: 0.5, out: (o || {}).out })
  }

  /* ---------- 一排糖（圆点）：实心 = 一样多的部分，空心红圈 = 多出来的 ---------- */
  var R = 26
  function dot(x, y, kind, at, o) {
    o = o || {}
    var h = kind === 'solid' ? '<circle cx="32" cy="32" r="' + R + '" fill="' + INK + '"/>'
      : kind === 'got' ? '<circle cx="32" cy="32" r="' + R + '" fill="#fff" stroke="' + RED + '" stroke-width="6" stroke-dasharray="10 7"/>'
        : '<circle cx="32" cy="32" r="' + R + '" fill="#fff" stroke="' + RED + '" stroke-width="6"/>'
    return svg(x - 32, y - 32, 64, 64, h, at, { anim: o.anim || 'pop', move: o.move, out: o.out, glow: o.glow })
  }
  /* 一排：从 x0 起，每个间隔 dx；kinds 是每颗的样子 */
  function row(x0, y, dx, kinds, at, o) {
    o = o || {}
    return kinds.map(function (k, i) { return dot(x0 + i * dx, y, k, Array.isArray(at) && typeof at[0] === 'object' ? at[i] : at, { glow: o.glow }) })
  }
  function times(n, k) { var a = []; for (var i = 0; i < n; i++) a.push(k); return a }

  var S = []

  /* ---------- 0 开场 ---------- */
  S.push({
    tag: null,
    beats: [
      { sub: '小朋友，你好！', say: '小朋友，你好！', pitch: '+5Hz' },
      { sub: '今天学移多补少：怎么让两个人一样多。', say: '今天学移多补少：怎么让两个人，一样多。' }
    ],
    els: [
      { t: 'txt', x: 960, y: 200, s: '奥数 · 第 03 课', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 330, s: '移多补少', size: 110, at: [0, 0.2] },
      lbl(960, 560, '多的给少的，给几个才一样多？', GREY, [1, '一样多'], { size: 52 })
    ]
  })

  /* ---------- 1 引入：给多了 ---------- */
  var X0 = 330, DX = 82, YA = 330, YB = 540
  var els1 = [
    lbl(190, YA + 14, '小明', BLUE, [0, 0.2], { size: 50 }),
    lbl(190, YB + 14, '小红', RED, [0, 0.2], { size: 50 })
  ].concat(row(X0, YA, DX, times(6, 'solid'), [0, '十颗']), row(X0, YB, DX, times(6, 'solid'), [0, '小红']))
  for (var i = 0; i < 4; i++) {
    els1.push(dot(X0 + (6 + i) * DX, YB, 'hollow', [0, '十颗', 0.3], { move: [[2, '给完'], 0, YA - YB] }))
  }
  els1.push(lbl(1300, YA + 14, '10 颗', INK, [0, '十颗'], { out: [2, '给完'] }))
  els1.push(lbl(1300, YB + 14, '6 颗', INK, [0, '六颗'], { out: [2, '给完'] }))
  els1.push(lbl(1300, YA + 14, '6 颗', INK, [2, '小明六颗']))
  els1.push(lbl(1300, YB + 14, '10 颗', RED, [2, '小红十颗'], { glow: [2, '反过来'] }))
  els1.push({ t: 'stamp', x: 1550, y: 760, s: '给多了！', color: ORANGE, size: 64, rot: -5, at: [3, '给多了'] })
  S.push({
    tag: '先想一想',
    beats: [
      { sub: '小明有 10 颗糖，小红有 6 颗。小明多 4 颗。', say: '小明有十颗糖，小红有六颗。小明多四颗。' },
      { sub: '小明说：我给你 4 颗吧！', say: '小明说：我给你四颗吧！' },
      { sub: '给完一数：小明 6 颗，小红 10 颗，反过来了！', say: '给完一数：小明六颗，小红十颗，反过来了！', tts: '给完一蜀：小明六颗，小红十颗，反过来了！', pitch: '+5Hz' },
      { sub: '给多了！到底给几颗，才一样多？', say: '给多了！到底给几颗，才一样多？', rate: '-6%', pause: 0.5 }
    ],
    els: els1
  })

  /* ---------- 2 地图：一个方法，两个陷阱 ---------- */
  var MX = [420, 960, 1500]
  function mapEls(at, lit) {
    return [
      node(960, 210, 340, '移多补少', INK, at, { size: 50 }),
      { t: 'seg', x1: 960, y1: 252, x2: MX[0], y2: 360, color: GREY, sw: 5, at: lit ? at : [0, '一个方法'] },
      { t: 'seg', x1: 960, y1: 252, x2: MX[1], y2: 360, color: GREY, sw: 5, at: lit ? at : [0, '两个陷阱'] },
      { t: 'seg', x1: 960, y1: 252, x2: MX[2], y2: 360, color: GREY, sw: 5, at: lit ? at : [0, '两个陷阱', 0.3] },
      node(MX[0], 405, 380, '方法：差的一半', BLUE, lit ? at : [0, '一个方法'], { size: 42 }),
      node(MX[1], 405, 380, '陷阱一：原来差几个', RED, lit ? at : [0, '两个陷阱'], { size: 40 }),
      node(MX[2], 405, 380, '陷阱二：还差几个', RED, lit ? at : [0, '两个陷阱', 0.3], { size: 40 })
    ]
  }
  S.push({
    tag: '移多补少 | 今天学什么',
    beats: [
      { sub: '今天：一个方法，再躲开两个陷阱。', say: '今天：一个方法，再躲开两个陷阱。' },
      { sub: '先学方法，再看陷阱，一个一个来！', say: '先学方法，再看陷阱，一个一个来！' }
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 方法：差的一半 ---------- */
  var els3 = [
    lbl(190, YA + 14, '小明', BLUE, [0, 0.2], { size: 50 }),
    lbl(190, YB + 14, '小红', RED, [0, 0.2], { size: 50 })
  ].concat(row(X0, YA, DX, times(6, 'solid'), [0, 0.2]), row(X0, YB, DX, times(6, 'solid'), [0, 0.2]))
  els3.push(dot(X0 + 6 * DX, YA, 'hollow', [0, 0.3]))
  els3.push(dot(X0 + 7 * DX, YA, 'hollow', [0, 0.3]))
  els3.push(dot(X0 + 6 * DX, YB, 'got', [0, 0.3], { move: [[1, '给出一颗'], 3 * DX, YA - YB] }))
  els3.push(dot(X0 + 7 * DX, YB, 'got', [0, 0.3], { move: [[3, '移走一半'], 1 * DX, YA - YB] }))
  els3.push(lbl(1350, 440, '差 4', RED, [0, 0.3], { size: 56, out: [1, '自己少一颗'] }))
  els3.push(lbl(1350, 440, '差 2', RED, [2, '少了两颗'], { size: 56, glow: [2, '少了两颗'], out: [3, '移走一半'] }))
  els3.push(lbl(1350, 440, '一样多！', GREEN, [3, '一样多'], { size: 56 }))
  els3.push(svg(X0 + 6 * DX - 40, YA - 110, 4 * DX, 60,
    '<path d="M10 50 Q10 18 40 18 L' + (2 * DX - 20) + ' 18 Q' + (2 * DX - 10) + ' 18 ' + (2 * DX - 10) + ' 0 Q' + (2 * DX - 10) + ' 18 ' + (2 * DX) + ' 18 L' + (4 * DX - 50) + ' 18 Q' + (4 * DX - 20) + ' 18 ' + (4 * DX - 20) + ' 50" fill="none" stroke="' + ORANGE + '" stroke-width="5"/>',
    [2, '两半'], { anim: 'fade', out: [3, '移走一半'] }))
  els3.push(lbl(X0 + 7.5 * DX, YA - 130, '2　和　2', ORANGE, [2, '二和二'], { size: 44, out: [3, '移走一半'] }))
  S.push({
    tag: '方法 | 差的一半',
    beats: [
      { sub: '方法：差的一半。小明多 4 颗。', say: '方法：差的一半。小明多四颗。', tts: '方法：插的一半。小明多四颗。' },
      { sub: '小明给出一颗：自己少一颗，小红多一颗——', say: '小明给出一颗：自己少一颗，小红多一颗——' },
      { sub: '差一下子少了两颗！4 颗分两半：2 和 2。', say: '差，一下子少了两颗！所以四颗分两半：二和二。', tts: '插，一下子少了两颗！所以四颗分两半：二和二。', pitch: '+5Hz' },
      { sub: '移走一半，2 颗：8 颗和 8 颗，一样多！', say: '移走一半，两颗：八颗和八颗，一样多！', pause: 0.8 }
    ],
    els: els3
  })

  /* ---------- 4 方法 · 三步 + 小心 ---------- */
  S.push({
    tag: '方法 | 三步',
    beats: [
      { sub: '先算差多少，再分成两半，移走一半。', say: '先算差多少，再分成两半，移走一半。', tts: '先算插多少，再分成两半，移走一半。' },
      { sub: '小心：差 4 颗，移 2 颗，不是移 4 颗！', say: '小心：差四颗，移两颗，不是移四颗！', tts: '小心：岔四颗，移两颗，不是移四颗！', pitch: '+5Hz', pause: 0.8 }
    ],
    els: [
      node(520, 330, 360, '① 先算差多少', BLUE, [0, '先算'], { size: 44 }),
      harrow(720, 780, 330, [0, '再分']),
      node(960, 330, 300, '② 分两半', BLUE, [0, '再分'], { size: 44 }),
      harrow(1130, 1190, 330, [0, '移走']),
      node(1370, 330, 320, '③ 移走一半', BLUE, [0, '移走'], { size: 44 }),
      lbl(960, 560, '差 4 → 移 2，不是移 4', RED, [1, '小心'], { size: 60, glow: [1, '不是'] })
    ]
  })

  /* ---------- 5 例题 ---------- */
  S.push({
    tag: '方法 | 例题',
    beats: [
      { sub: '小华有 14 张卡片，天天有 8 张。给几张一样多？', say: '小华有十四张卡片，天天有八张。小华给天天几张，就一样多？', rate: '-6%' },
      { sub: '先算差：14 − 8 = 6，差 6 张。', say: '先算差：十四减八，差六张。', tts: '先算插：十四减八，岔六张。' },
      { sub: '6 分两半：3 和 3。给 3 张！', say: '六分两半，三和三：给三张！' },
      { sub: '验一验：14 − 3 = 11，8 + 3 = 11。一样多！', say: '验一验：十四减三，十一；八加三，十一。一样多！', pause: 1 }
    ],
    els: [
      lbl(960, 200, '小华 14 张　　天天 8 张', INK, [0, '小华'], { size: 56 }),
      lbl(960, 330, '14 − 8 = 6', BLUE, [1, '十四减八'], { size: 64, font: 'num' }),
      lbl(960, 450, '6 = 3 + 3', ORANGE, [2, '三和三'], { size: 64, font: 'num' }),
      lbl(960, 570, '14 − 3 = 11　　8 + 3 = 11 ✓', GREEN, [3, '验一验'], { size: 56, font: 'num' }),
      { t: 'stamp', x: 960, y: 780, s: '答：给 3 张', color: RED, size: 64, rot: -3, at: [3, '一样多'] }
    ]
  })

  /* ---------- 6 你来试 1 ---------- */
  S.push({
    tag: '方法 | 你来试',
    beats: [
      { sub: '你来试：哥哥 12 颗弹珠，弟弟 4 颗。给几颗一样多？', say: '你来试：哥哥有十二颗弹珠，弟弟有四颗。哥哥给弟弟几颗，就一样多？', rate: '-6%' },
      { sub: '想一想。', say: '想一想。', pause: 5 },
      { sub: '差 8 颗，一半是 4：给 4 颗！', say: '差八颗，一半是四：给四颗！', tts: '岔八颗，一半是四：给四颗！', pause: 1 }
    ],
    els: [
      lbl(760, 330, '哥哥 12 颗　　弟弟 4 颗', INK, [0, '哥哥'], { size: 56 }),
      lbl(760, 470, '12 − 4 = 8　　8 = 4 + 4', BLUE, [2, '一半'], { size: 56, font: 'num' }),
      { t: 'slot', id: 'q6', x: 1560, y: 400, size: 200, at: [0, '几颗'] },
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q6' },
      fill('q6', [2, '给四颗'], '4')
    ]
  })

  /* ---------- 7 陷阱一：倒过来问 ---------- */
  var Y7A = 300, Y7B = 470, X7 = 360
  var els7 = [
    lbl(210, Y7A + 14, '小明', BLUE, [0, 0.2], { size: 48 }),
    lbl(210, Y7B + 14, '小红', RED, [0, 0.2], { size: 48 })
  ].concat(row(X7, Y7A, DX, times(7, 'solid'), [0, 0.2]), row(X7, Y7B, DX, times(4, 'solid'), [0, 0.2]))
  for (var j = 0; j < 3; j++) els7.push(dot(X7 + (7 + j) * DX, Y7A, 'got', [0, 0.3], { move: [[2, '倒回去'], -3 * DX, Y7B - Y7A] }))
  els7.push(lbl(1400, 390, '一样多', GREEN, [0, 0.4], { size: 52, out: [2, '倒回去'] }))
  els7.push(cross(1500, 640, [1, '不对']))
  els7.push(lbl(1300, 640, '差 3？', INK, [1, '是三颗吗'], { size: 56 }))
  els7.push(lbl(1400, 390, '差 3 + 3 = 6', RED, [3, '三加三'], { size: 56, glow: [3, '六颗'] }))
  S.push({
    tag: '陷阱一 | 原来差几个',
    beats: [
      { sub: '小明给了小红 3 颗，两人就一样多了。原来小明多几颗？', say: '小明给了小红三颗，两人就一样多了。原来小明比小红多几颗？', rate: '-6%' },
      { sub: '是 3 颗吗？不对！', say: '是三颗吗？不对！', pitch: '+8Hz' },
      { sub: '倒回去看：小明少了 3 颗，小红多了 3 颗，', say: '倒回去看：小明少了三颗，小红多了三颗，' },
      { sub: '差缩小了两个 3。原来差：3 + 3 = 6 颗！', say: '差缩小了两个三。原来差：三加三，六颗！', tts: '插缩小了两个三。原来岔：三加三，六颗！', pause: 1 }
    ],
    els: els7
  })

  /* ---------- 8 你来试 2 ---------- */
  S.push({
    tag: '陷阱一 | 你来试',
    beats: [
      { sub: '你来试：姐姐给了妹妹 5 本书，两人一样多。原来多几本？', say: '你来试：姐姐给了妹妹五本书，两人一样多。原来姐姐多几本？', rate: '-6%' },
      { sub: '想一想。', say: '想一想。', pause: 5 },
      { sub: '5 + 5 = 10，原来多 10 本！', say: '五加五，原来多十本！', pause: 1 }
    ],
    els: [
      lbl(760, 360, '姐姐给了妹妹 5 本 → 一样多', INK, [0, '姐姐'], { size: 52 }),
      lbl(760, 500, '5 + 5 = 10', BLUE, [2, '五加五'], { size: 64, font: 'num' }),
      { t: 'slot', id: 'q8', x: 1560, y: 400, size: 200, at: [0, '几本'] },
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q8' },
      fill('q8', [2, '十本'], '10')
    ]
  })

  /* ---------- 9 陷阱二：给了还没平 ---------- */
  var Y9A = 300, Y9B = 470, X9 = 330, D9 = 76
  var els9 = [
    lbl(190, Y9A + 14, '小明', BLUE, [0, 0.2], { size: 48 }),
    lbl(190, Y9B + 14, '小红', RED, [0, 0.2], { size: 48 })
  ].concat(row(X9, Y9A, D9, times(2, 'solid').concat(times(7, 'hollow')), [0, 0.2]), row(X9, Y9B, D9, times(2, 'solid'), [0, 0.2]))
  /* 多出来的 10 颗：7 颗留下（空心），3 颗给出去（虚线，从上排第 10～12 颗的位置滑到下排第 3～5 颗） */
  for (var k = 0; k < 3; k++) els9.push(dot(X9 + (2 + k) * D9, Y9B, 'got', [0, 0.25], { move: [[2, '给三颗'], 7 * D9, Y9A - Y9B] }))
  els9.push(lbl(1400, 640, '差 10', INK, [0, 0.3], { size: 52, out: [2, '给三颗'] }))
  els9.push(lbl(1250, 640, '还差 7？', INK, [1, '七颗吗'], { size: 52, out: [2, '给三颗'] }))
  els9.push(cross(1480, 640, [1, '掉坑里'], { out: [2, '给三颗'] }))
  els9.push(lbl(1300, 640, '10 − 3 − 3 = 4', RED, [3, '十减六'], { size: 56, font: 'num', glow: [3, '四颗'] }))
  S.push({
    tag: '陷阱二 | 还差几个',
    beats: [
      { sub: '再看：小明多 10 颗，给了小红 3 颗。现在还多几颗？', say: '再看：小明比小红多十颗，给了小红三颗。现在小明还多几颗？', rate: '-6%' },
      { sub: '是 7 颗吗？又掉坑里了！', say: '是七颗吗？又掉坑里了！', pitch: '+8Hz' },
      { sub: '给 3 颗，差缩小两个 3，就是 6 颗。', say: '给三颗，差缩小两个三，就是六颗。', tts: '给三颗，插缩小两个三，就是六颗。' },
      { sub: '10 − 6 = 4，还多 4 颗！', say: '十减六，还多四颗！', pause: 1 }
    ],
    els: els9
  })

  /* ---------- 10 你来试 3 ---------- */
  S.push({
    tag: '陷阱二 | 你来试',
    beats: [
      { sub: '你来试：哥哥比弟弟多 9 颗，给了弟弟 2 颗。还多几颗？', say: '你来试：哥哥比弟弟多九颗，给了弟弟两颗。现在还多几颗？', rate: '-6%' },
      { sub: '想一想。', say: '想一想。', pause: 5 },
      { sub: '9 − 2 − 2 = 5，还多 5 颗！', say: '九减二再减二，还多五颗！', pause: 1 }
    ],
    els: [
      lbl(760, 360, '多 9 颗，给了 2 颗', INK, [0, '哥哥'], { size: 52 }),
      lbl(760, 500, '9 − 2 − 2 = 5', BLUE, [2, '九减二'], { size: 64, font: 'num' }),
      { t: 'slot', id: 'q10', x: 1560, y: 400, size: 200, at: [0, '还多几颗'] },
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q10' },
      fill('q10', [2, '五颗'], '5')
    ]
  })

  /* ---------- 12 挑战 ---------- */
  S.push({
    tag: '挑战 | 小心哪个坑？',
    beats: [
      { sub: '挑战：小红给了小明 4 颗，两人一样多。', say: '挑战：小红给了小明四颗，两人一样多。', rate: '-6%' },
      { sub: '小明原来有 8 颗，小红原来有几颗？', say: '小明原来有八颗，小红原来有几颗？', rate: '-6%', pause: 5 },
      { sub: '给了 4 颗才一样多，原来差 4 + 4 = 8 颗；', say: '给了四颗才一样多，原来差四加四，八颗；', tts: '给了四颗才一样多，原来岔四加四，八颗；' },
      { sub: '小红是多的：8 + 8 = 16，小红原来 16 颗！', say: '小红是多的那个：八加八，十六，小红原来有十六颗！', pitch: '+5Hz', pause: 1 }
    ],
    els: [
      lbl(760, 300, '小红给了小明 4 颗 → 一样多', INK, [0, '小红给了'], { size: 50 }),
      lbl(760, 400, '小明原来 8 颗', BLUE, [1, '小明原来'], { size: 50 }),
      lbl(760, 520, '4 + 4 = 8　　8 + 8 = 16', RED, [2, '四加四'], { size: 60, font: 'num' }),
      { t: 'slot', id: 'q12', x: 1560, y: 400, size: 200, at: [1, '几颗'] },
      { t: 'think', x: 960, y: 790, at: [1, '几颗', 0.6], from: 5, pulse: 'q12' },
      fill('q12', [3, '十六颗'], '16')
    ]
  })

  /* ---------- 13 口诀 ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      { sub: '记住口诀：先算差多少，再分一半移；', say: '记住口诀：先算差多少，再分一半移；', tts: '记住口诀：先算插多少，再分一半移；', rate: '-10%' },
      { sub: '一减一加后，两人一样多。', say: '一减一加后，两人一样多。', rate: '-10%' }
    ],
    els: [
      { t: 'paper', x: 960, y: 450, w: 1500, h: 400, at: 0 },
      { t: 'chant', x: 960, y: 380, s: '先算差多少，再分一半移；', color: BLUE, size: 64, at: [0, '先算'] },
      { t: 'chant', x: 960, y: 520, s: '一减一加后，两人一样多。', color: RED, size: 64, at: 1 }
    ]
  })

  /* ---------- 14 结尾 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      { sub: '今天学会了一个方法，还躲开了两个陷阱！', say: '今天学会了一个方法，还躲开了两个陷阱！' },
      { sub: '想一想：小明 9 颗，小红 6 颗，能移成一样多吗？', say: '想一想：小明九颗，小红六颗，只移整颗的糖，能一样多吗？', rate: '-6%', pause: 1.5 },
      { sub: '快去练习纸上试试吧！', say: '快去练习纸上，试试吧！' }
    ],
    els: mapEls(0, true).concat([
      { t: 'check', x: MX[0] + 236, y: 405, at: 0, sfx: false },
      { t: 'check', x: MX[1] + 236, y: 405, at: 0, sfx: false },
      { t: 'check', x: MX[2] + 236, y: 405, at: 0, sfx: false },
      lbl(960, 640, '9 颗和 6 颗，只移整颗的糖，能一样多吗？', RED, [1, '想一想'], { size: 50, out: [2, 0] }),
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
    var say = ['方法学会了！来看第一个陷阱。', '躲开一个了！还有最后一个陷阱。', '方法学会了，陷阱也躲开了！来个挑战！'][n - 1]
    return { tag: '移多补少 | 学到哪了', beats: [{ sub: say, say: say, pitch: '+5Hz', pause: 0.4 }], els: e }
  }
  /* 0 开场 1 引入 2 地图 3 方法 4 三步 5 例题 6 你来试1 | 7 陷阱一 8 你来试2 | 9 陷阱二 10 你来试3 | 11 挑战 12 口诀 13 结尾 */
  S.splice(11, 0, mapScene(3))
  S.splice(9, 0, mapScene(2))
  S.splice(7, 0, mapScene(1))

  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 140, s: '奥数 · 第 03 课 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 290, s: '移多补少', size: 120, at: 0 },
      { t: 'txt', x: 960, y: 440, s: '先算差多少，再分一半移', size: 60, color: RED, font: 'kl', at: 0 },
      lbl(380, 620, '小明', BLUE, 0, { size: 50 }),
      lbl(380, 760, '小红', RED, 0, { size: 50 })
    ].concat(row(500, 606, 82, times(6, 'solid').concat(['hollow', 'got']), 0), row(500, 746, 82, times(6, 'solid').concat(['got']), 0))
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
