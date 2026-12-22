/* 一下 07 倒推法 · 讲解视频分镜 v1（method，三招；拆题笔记 docs/xes-2ji/07-倒推法.md）
 * 开场直接进题（不提上一课、结尾不预告）。
 * 先想一想（讲解页 hook）：下去 5、上来 3、现在 10，照着算 10 − 5 + 3 = 8 对吗？试一试是 6，不对（第一招揭晓 12）。
 * 知识地图：来来去去知道最后剩几个 → ① 从后往前倒着算；有「一半」→ ② 画方框分一半；几个笼子飞来飞去 → ③ 列表格倒推。
 * 第一招：路线图 ? →下去5→ ? →上来3→ 10，回头箭头 −3、+5（12）；走了加回来 / 来了减回去，小心 +5 不是 −5；
 *   你来试 −6 +8 −4 = 15（17）。
 * 第二招（冲突：「一半」没说是几个，加几呢）：一半、一半、剩 4（16）；先吃 1 再分一半剩 4（9，不是 10）；
 *   一半多 1 剩 5（12）；你来试 一半、又吃 4、剩 5（18）。
 * 第三招（冲突：几个笼子一起变，一行写不下）：一→二 3 只，二→三 5 只，都是 10，问第二个（13、12、5）；
 *   你来试 三→一 4 只，一→二 2 只，都是 9，问第一个（7、7、13）。
 * 挑战：一半多 2，又吃 1，剩 4（14）。
 * 数都用 js/aoshu-topic-daotui.js 的 _test（apply / back）核过。
 * 口诀（讲解页原文）→ 地图全亮 → 拓展想一想（lesson.think，只问不答）→ 去练习纸。
 * 读音：「倒」dào → 到；量词「只」→ 支（「三只到第二个」会读成 zhǐ）；「一行一行」→ 航；「总数」→ 总树。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'

  function rd(s) { return s.replace(/倒/g, '到').replace(/只/g, '支').replace(/行/g, '航').replace(/数/g, '树') }
  function B(sub, say, o) {
    var b = { sub: sub, say: say }
    if (o) Object.keys(o).forEach(function (k) { b[k] = o[k] })
    if (/[倒只行数]/.test(say)) b.tts = rd(say)
    return b
  }
  /* 锚点往后推 dt 秒 */
  function add(at, dt) {
    if (!Array.isArray(at)) return [at, dt]
    if (typeof at[1] === 'string') return [at[0], at[1], (at[2] || 0) + dt]
    return [at[0], (at[1] || 0) + dt]
  }
  function lbl(x, y, s, color, at, o) {
    o = o || {}
    return { t: 'txt', id: o.id, x: x, y: y, s: s, size: o.size || 44, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, glow2: o.glow2, dim: o.dim, overlapOk: true, move: o.move }
  }
  function num(x, y, s, color, at, size, o) { o = o || {}; o.font = 'num'; o.size = size || 60; return lbl(x, y, s, color, at, o) }
  function fill(id, at, val) { return { t: 'fill', id: id, at: at, val: val } }
  function svg(x0, y0, w, h, html, at, o) {
    o = o || {}
    return { t: 'svg', id: o.id, x: x0 + w / 2, y: y0 + h / 2, w: w, h: h, html: html, at: at, out: o.out, draw: o.draw, dur: o.dur, glow: o.glow, glow2: o.glow2, anim: o.anim, dim: o.dim, overlapOk: true, move: o.move }
  }
  function node(cx, cy, w, text, color, at, o) {
    o = o || {}
    var fs = o.size || 40, h = fs + 34
    var html = '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="14" fill="#fffaf0" stroke="' + color + '" stroke-width="4"/>' +
      '<text x="' + w / 2 + '" y="' + (h / 2 + fs * 0.36) + '" font-family="KL" font-size="' + fs + '" text-anchor="middle" fill="' + INK + '">' + text + '</text>'
    var e = svg(cx - w / 2, cy - h / 2, w, h, html, at, { out: o.out, glow: o.glow, anim: 'pop', dim: o.dim })
    e.overlapOk = false
    return e
  }
  function flowArrow(x, y1, y2, at, o) { return { t: 'varrow', x: x, y1: y1, y2: y2, color: (o && o.color) || GREY, at: at, out: (o || {}).out } }
  function line2(x1, y1, x2, y2, at, o) { return { t: 'seg', x1: x1, y1: y1, x2: x2, y2: y2, color: (o && o.color) || GREY, sw: 5, at: at, out: (o || {}).out } }
  function cross(x, y, at, o) {
    var html = '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M12 12 L68 68 M68 12 L12 68" fill="none" stroke="' + RED + '" stroke-width="10" stroke-linecap="round"/>'
    return svg(x - 40, y - 40, 80, 80, html, at, { draw: true, dur: 0.4, out: (o || {}).out })
  }
  function stamp(x, y, s, at, o) { return { t: 'stamp', x: x, y: y, s: s, color: (o && o.color) || RED, size: (o && o.size) || 56, rot: -4, at: at, out: o && o.out } }
  function check(x, y, at, o) { return { t: 'check', x: x, y: y, at: at, sfx: o && o.sfx, out: o && o.out } }
  function brace(x1, x2, y, label, color, at, o) { return { t: 'brace', x: (x1 + x2) / 2, y: y, w: x2 - x1, label: label, color: color, at: at, out: (o || {}).out } }
  function items(k, x0, y, n, g, size, at, o) {
    var a = []
    for (var i = 0; i < n; i++) a.push({ t: 'item', k: k, x: x0 + i * g, y: y, size: size, at: add(at, i * 0.05), glow: o && o.glow, out: o && o.out, overlapOk: true })
    return a
  }

  /* ===== 公交车（手绘） ===== */
  function bus(cx, cy, k, at, o) {
    var h = '<ellipse cx="236" cy="206" rx="215" ry="11" fill="rgba(80,60,40,0.14)"/>' +
      '<path d="M22 186 V52 Q22 22 54 22 H398 Q432 22 440 60 L450 118 V186 Z" fill="#f5c95a" stroke="' + INK + '" stroke-width="6" stroke-linejoin="round"/>' +
      '<path d="M24 138 H449" stroke="#e08a3a" stroke-width="12"/>'
    for (var i = 0; i < 4; i++) h += '<rect x="' + (44 + i * 76) + '" y="46" width="62" height="62" rx="9" fill="#d5ebf7" stroke="' + INK + '" stroke-width="5"/>'
    h += '<rect x="352" y="46" width="66" height="138" rx="8" fill="#eef7fb" stroke="' + INK + '" stroke-width="5"/><path d="M385 48 V182" stroke="' + INK + '" stroke-width="4"/>'
    ;[104, 300].forEach(function (x) { h += '<circle cx="' + x + '" cy="186" r="27" fill="#5a5148" stroke="' + INK + '" stroke-width="6"/><circle cx="' + x + '" cy="186" r="10" fill="#e9dfcf"/>' })
    var e = [svg(cx - 236, cy - 110, 472, 220, h, at, o)]
    for (var j = 0; j < k; j++) e.push({ t: 'item', k: 'kid' + j, x: cx - 236 + 75 + j * 76, y: cy - 110 + 78, size: 54, at: at, move: o && o.move, overlapOk: true })
    return e
  }

  /* ===== 路线图 =====
   * xs 每个框的中心；st[i] = { s: '下去 5 人', at } 第 i 个箭头（框 i → 框 i+1）；
   * vals[i] = { v, at } 第 i 个框里的数，at 之前是问号；第 0 个框用 slot（id）；
   * bk[i] = { s: '+ 5', at, c } 回头箭头（框 i+1 → 框 i） */
  var BW = 150, BH = 112
  function chain(Y, xs, st, vals, bk, id, a0) {
    var e = []
    xs.forEach(function (x, i) {
      var v = vals[i], a = i ? st[i - 1].at : a0
      if (!i) { e.push({ t: 'slot', id: id, x: x, y: Y, size: 136, at: a }); if (v.at !== undefined) e.push(fill(id, v.at, String(v.v))); return }
      e.push(svg(x - BW / 2, Y - BH / 2, BW, BH, '<rect x="4" y="4" width="' + (BW - 8) + '" height="' + (BH - 8) + '" rx="18" fill="#fffaf0" stroke="' + INK + '" stroke-width="5"/>', a, { anim: 'pop', glow: v.glow }))
      if (i < xs.length - 1) e.push(num(x, Y, '?', GREY, a, 58, { out: v.at }))
      if (v.at !== undefined) e.push(num(x, Y, String(v.v), i < xs.length - 1 ? BLUE : INK, v.at, 68))
    })
    st.forEach(function (s, i) {
      e.push({ t: 'harrow', x1: xs[i] + 84, x2: xs[i + 1] - 84, y: Y - 17, s: '', color: GREY, at: s.at })
      e.push(lbl((xs[i] + xs[i + 1]) / 2, Y - 62, s.s, INK, s.at, { size: 46, glow: s.glow }))
    })
    ;(bk || []).forEach(function (b, i) {
      if (!b) return
      var x1 = xs[i] + 15, x2 = xs[i + 1] - 15, w = x2 - x1
      var p = 'M' + (w + 10) + ' 6 Q' + (w / 2 + 10) + ' 190 12 12 '
      e.push(svg(x1 - 10, Y + 76, w + 20, 120, '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="' + p + '" fill="none" stroke="' + b.c + '" stroke-width="7" stroke-linecap="round"/>', b.at, { draw: true, dur: 0.6 }))
      e.push(svg(x1 - 14, Y + 70, 60, 60, '<path d="M10 44 L14 12 L46 26" fill="none" stroke="' + b.c + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>', add(b.at, 0.5), { anim: 'fade' }))
      e.push(num((x1 + x2) / 2, Y + 212, b.s, b.c, b.at, 62))
    })
    return e
  }

  /* ===== 分一半的方框 ===== seg(x1,x2) 一段；上面写谁的，里面写数 */
  var FY = 390, FH = 150
  function part(x1, x2, c, at, o) { var w = x2 - x1; return svg(x1, FY - FH / 2, w, FH, '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (FH - 6) + '" rx="10" fill="' + c + '" stroke="' + INK + '" stroke-width="5"/>', at, o || { anim: 'wipe' }) }
  function top(x1, x2, s, c, at, o) { o = o || {}; o.size = o.size || 46; return lbl((x1 + x2) / 2, FY - 112, s, c, at, o) }
  var PB = '#cfe2f3', PR = '#f7dcd4', PY = '#fbeec2', PG = '#d8ecd2'

  var S = []

  /* ---------- 0 开场 ---------- */
  S.push({
    tag: null,
    beats: [
      B('小朋友，你好！', '小朋友，你好！', { pitch: '+5Hz' }),
      B('今天学倒推法！', '今天，我们来学倒推法！')
    ],
    els: [
      { t: 'txt', x: 960, y: 230, s: '奥数 · 数与计算', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 370, s: '倒推法', size: 120, at: [0, 0.2] }
    ].concat(bus(960, 650, 4, [0, 0.5], { move: [[0, 0.7], 500, 0] }))
  })

  /* ---------- 1 先想一想 ---------- */
  var X3 = [420, 960, 1500]
  S.push({
    tag: '先想一想',
    beats: [
      B('车上先下去 5 人，又上来 3 人，', '车上先下去五人，又上来三人，', { rate: '-6%' }),
      B('现在有 10 人。原来有几人？', '现在有十人。原来有几人？', { rate: '-6%' }),
      B('照着算：10 − 5 + 3 = 8，是 8 人吗？', '照着算，十减五加三，等于八，是八人吗？'),
      B('试一试：8 − 5 + 3 = 6，不是 10，不对！', '试一试：八减五加三，等于六，不是十，不对！', { pitch: '+5Hz', pause: 0.6 })
    ],
    els: bus(960, 295, 4, 0).concat(chain(560, X3, [{ s: '下去 5 人', at: [0, '下去'] }, { s: '上来 3 人', at: [0, '上来'] }],
      [{}, {}, { v: 10, at: [1, '十人'] }], null, 'a1', 0)).concat([
      lbl(420, 670, '原来有几人？', RED, [1, '原来'], { size: 46 }),
      num(640, 770, '10 − 5 + 3 = 8 ？', GREY, [2, '十减五'], 64), cross(1000, 770, [3, '不对']),
      num(1380, 770, '8 − 5 + 3 = 6', RED, [3, '八减五'], 64)
    ])
  })

  /* ---------- 2 知识地图 ---------- */
  var MX = [370, 960, 1550], MC = [BLUE, RED, GREEN]
  var SIT = ['知道最后剩几个', '题里有「一半」', '几个笼子飞来飞去']
  var MOV = ['① 从后往前倒着算', '② 画方框分一半', '③ 列表格倒推']
  function mapEls(at, lit) {
    var e = [node(960, 230, 340, '倒推法', INK, at, { size: 50 })], sits = [], movs = []
    var kw = [[0, '来来去去'], [1, '题里'], [2, '几个笼子']], kw2 = [[0, '从后往前'], [1, '画方框'], [2, '列表格']]
    for (var i = 0; i < 3; i++) {
      var a = lit ? at : kw[i], b = lit ? at : kw2[i]
      e.push(line2(960, 273, MX[i], 377, a))
      var sn = node(MX[i], 420, 490, SIT[i], MC[i], a, { size: 44 }); sits.push(sn); e.push(sn)
      e.push(flowArrow(MX[i], 466, 556, b))
      var mn = node(MX[i], 605, 470, MOV[i], MC[i], b, { size: 48 }); movs.push(mn); e.push(mn)
    }
    e.sits = sits; e.movs = movs
    return e
  }
  S.push({
    tag: '今天学什么',
    beats: [
      B('知道最后剩几个：从后往前倒着算；', '来来去去，知道最后剩几个：从后往前，倒着算；'),
      B('题里有「一半」：画方框分一半；', '题里有一半：画方框，分一半；'),
      B('几个笼子飞来飞去：列表格倒推。', '几个笼子，飞来飞去：列表格，倒推。', { pause: 0.4 })
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 第一招 ---------- */
  S.push({
    tag: '第一招 | 从后往前倒着算',
    beats: [
      B('第一招：从后往前倒着算。先看最后一步。', '第一招：从后往前，倒着算。先看最后一步。'),
      B('上来 3 人之前，要减掉：10 − 3 = 7。', '上来三人之前，要减掉：十减三，等于七。'),
      B('下去 5 人之前，要加回来：7 + 5 = 12。', '下去五人之前，要加回来：七加五，等于十二。'),
      B('验一验：12 − 5 + 3 = 10，对了！', '验一验：十二减五加三，正好是十，对了！', { pitch: '+5Hz', pause: 1 })
    ],
    els: chain(400, X3, [{ s: '下去 5 人', at: 0, glow: [2, '下去'] }, { s: '上来 3 人', at: 0, glow: [0, '最后一步'] }],
      [{ v: 12, at: [2, '等于十二'] }, { v: 7, at: [1, '等于七'] }, { v: 10, at: 0 }],
      [{ s: '+ 5', at: [2, '加回来'], c: BLUE }, { s: '− 3', at: [1, '减掉'], c: RED }], 'a3', 0).concat([
      num(690, 700, '7 + 5 = 12', BLUE, [2, '七加五'], 58), num(1230, 700, '10 − 3 = 7', RED, [1, '十减三'], 58),
      stamp(960, 815, '12 − 5 + 3 = 10 ✓', [3, '对了'])
    ])
  })

  /* ---------- 4 加减反过来 ---------- */
  S.push({
    tag: '第一招 | 加减反过来',
    beats: [
      B('倒回去：走了的，加回来；来了的，减回去。', '倒回去：走了的，加回来；来了的，减回去。', { pause: 0.3 }),
      B('小心！下去 5 人，倒回去是加，不是减。', '小心！下去五人，倒回去是加五，不是减五。', { pause: 0.5 })
    ],
    els: [
      node(960, 250, 640, '最后一步，走了还是来了？', ORANGE, 0, { size: 50 }),
      line2(820, 296, 560, 400, [0, '走了']), line2(1100, 296, 1360, 400, [0, '来了']),
      node(560, 450, 480, '走了的 → 加回来', BLUE, [0, '走了'], { size: 52 }),
      node(1360, 450, 480, '来了的 → 减回去', RED, [0, '来了'], { size: 52 }),
      lbl(640, 660, '下去 5 人，倒回去：', INK, [1, '下去'], { size: 56 }),
      num(1050, 660, '+ 5', BLUE, [1, '加五'], 80), check(1180, 655, [1, '加五', 0.2]),
      num(1050, 780, '− 5', GREY, [1, '减五'], 80), cross(1180, 780, [1, '减五', 0.2])
    ]
  })

  /* ---------- 5 第一招 你来试：−6 +8 −4 = 15 ---------- */
  var X4 = [330, 750, 1170, 1590]
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('盘子里的饺子，先吃掉 6 个，又放进 8 个，', '你来试：盘子里的饺子，先吃掉六个，又放进八个，', { rate: '-6%' }),
      B('又吃掉 4 个，还剩 15 个。原来有几个？', '又吃掉四个，还剩十五个。原来有几个？', { rate: '-6%', pause: 5 }),
      B('吃掉 4 个，加回来：15 + 4 = 19；', '最后吃掉四个，加回来，十九；'),
      B('放进 8 个，减回去：19 − 8 = 11；', '放进八个，减回去，十一；'),
      B('吃掉 6 个，加回来：11 + 6 = 17，对了！', '吃掉六个，加回来，原来有十七个，对了！', { pitch: '+5Hz', pause: 1 })
    ],
    els: items('dumpling', 780, 235, 4, 120, 96, 0).concat(chain(420, X4,
      [{ s: '吃掉 6 个', at: [0, '先吃掉'] }, { s: '放进 8 个', at: [0, '又放进'] }, { s: '吃掉 4 个', at: [1, '又吃掉'] }],
      [{ v: 17, at: [4, '十七'] }, { v: 11, at: [3, '十一'] }, { v: 19, at: [2, '十九'] }, { v: 15, at: [1, '十五'] }],
      [{ s: '+ 6', at: [4, '加回来'], c: BLUE }, { s: '− 8', at: [3, '减回去'], c: RED }, { s: '+ 4', at: [2, '加回来'], c: BLUE }], 'a5', 0)).concat([
      { t: 'think', x: 960, y: 790, at: [1, '有几个', 0.6], from: 5, pulse: 'a5' },
      stamp(960, 780, '原来有 17 个', [4, '对了'])
    ])
  })

  /* ---------- 6 第二招：一半、一半，剩 4 ---------- */
  S.push({
    tag: '第二招 | 画方框分一半',
    beats: [
      B('妈妈拿来一些糖，把一半给了乐乐，', '妈妈拿来一些糖，把一半给了乐乐，', { rate: '-6%' }),
      B('剩下的一半给了天天，还剩 4 颗。拿来几颗？', '又把剩下的一半给了天天，还剩四颗。拿来几颗？', { rate: '-6%' }),
      B('第二招：画方框。剩下的和分走的，一样多！', '第二招：画方框。剩下的，和分走的，一样多！', { pitch: '+5Hz' }),
      B('剩 4 颗，天天也是 4 颗，合起来 8 颗；', '剩四颗，天天也是四颗，合起来，八颗；'),
      B('乐乐也是 8 颗：8 + 8 = 16，拿来 16 颗！', '这又是一半，乐乐也是八颗，八加八，拿来十六颗！', { pitch: '+5Hz', pause: 1 })
    ],
    els: [
      part(360, 1560, PY, [0, '一些糖'], { anim: 'wipe', out: [0, '一半', 0.3] }),
      part(360, 960, PB, [0, '一半']), top(360, 960, '给乐乐', BLUE, [0, '乐乐']),
      part(960, 1560, PY, [0, '一半'], { anim: 'fade', out: [1, '一半', 0.3] }),
      part(960, 1260, PR, [1, '一半']), top(960, 1260, '给天天', RED, [1, '天天'], { glow: [2, '分走的'] }),
      part(1260, 1560, PY, [1, '一半'], { anim: 'fade' }), top(1260, 1560, '还剩', ORANGE, [1, '还剩'], { glow: [2, '剩下的'] })
    ].concat(items('candy', 1304, FY, 4, 71, 58, [1, '四颗'])).concat(items('candy', 1004, FY, 4, 71, 58, [3, '也是四颗'])).concat([
      num(660, FY, '?', GREY, [0, '乐乐'], 70, { out: [4, '也是八颗'] }), num(660, FY, '8', BLUE, [4, '也是八颗'], 84),
      brace(964, 1556, 520, '4 + 4 = 8', RED, [3, '合起来']),
      brace(364, 1556, 655, '8 + 8 = 16', BLUE, [4, '八加八']),
      stamp(960, 800, '拿来 16 颗', [4, '拿来'])
    ])
  })

  /* ---------- 7 第二招：先吃 1，再分一半 ---------- */
  S.push({
    tag: '第二招 | 先吃再分',
    beats: [
      B('乐乐先吃了 1 个桃，又把剩下的一半给妹妹，', '乐乐先吃了一个桃，又把剩下的一半给妹妹，', { rate: '-6%' }),
      B('还剩 4 个。原来有几个？', '还剩四个。原来有几个？', { rate: '-6%' }),
      B('最后一步是分一半，先倒它：4 + 4 = 8；', '最后一步是分一半，先倒它：四加四，等于八；'),
      B('再加回吃掉的 1 个：8 + 1 = 9。', '再加回吃掉的一个：八加一，等于九。', { pitch: '+5Hz' }),
      B('小心！先加 1，再翻倍，变成 10，就错了！', '小心！要是先加一，再翻倍，变成十，就错了！', { pause: 0.8 })
    ],
    els: [
      part(420, 540, PG, [0, '先吃了']), top(400, 560, '吃了', GREEN, [0, '先吃了'], { glow: [3, '吃掉'] }),
      part(540, 1020, PR, [0, '一半']), top(540, 1020, '给妹妹', RED, [0, '给妹妹']),
      part(1020, 1500, PY, [0, '一半'], { anim: 'fade' }), top(1020, 1500, '还剩', ORANGE, [1, '还剩'])
    ].concat(items('peach', 480, FY, 1, 0, 88, [0, '先吃了', 0.2])).concat(items('peach', 1090, FY, 4, 113, 88, [1, '四个'])).concat(items('peach', 610, FY, 4, 113, 88, [2, '四加四'])).concat([
      brace(544, 1496, 520, '4 + 4 = 8', RED, [2, '四加四']),
      brace(424, 1496, 655, '8 + 1 = 9', GREEN, [3, '八加一']),
      stamp(1660, 390, '9 个', [3, '等于九']),
      num(860, 810, '4 + 1 = 5，5 + 5 = 10', GREY, [4, '先加一'], 58), cross(1290, 810, [4, '错了'])
    ])
  })

  /* ---------- 8 第二招：一半多 1 ---------- */
  var U8 = 95, X8 = 390
  S.push({
    tag: '第二招 | 一半多几个',
    beats: [
      B('把糖的一半多 1 颗给朵朵，还剩 5 颗。', '乐乐把糖的一半，多一颗，给了朵朵，还剩五颗。', { rate: '-6%' }),
      B('原来有几颗？剩下的 5 颗，不到一半！', '原来有几颗？小心，剩下的五颗，不到一半！', { pitch: '+5Hz' }),
      B('先把多给的 1 颗加回来：5 + 1 = 6，', '先把多给的一颗加回来：五加一，等于六，'),
      B('这才是一半！原来有 6 + 6 = 12 颗。', '这才是一半！六加六，原来有十二颗。', { pitch: '+5Hz', pause: 1 })
    ],
    els: [
      part(X8, 960, PR, [0, '一半']), top(X8, 960, '一半', RED, [0, '一半']),
      part(960, 960 + U8, PR, [0, '多一颗']), lbl(960 + U8 / 2, FY - 112, '多 1 颗', RED, [0, '多一颗'], { size: 40, glow: [2, '多给的'] }),
      part(960 + U8, 960 + 6 * U8, PY, [0, '还剩']), top(960 + U8, 960 + 6 * U8, '还剩', ORANGE, [0, '还剩'])
    ].concat(items('candy', 960 + U8 / 2, FY, 1, 0, 70, [0, '多一颗', 0.2], { glow: [2, '多给的'] })).concat(items('candy', 960 + U8 * 1.5, FY, 5, U8, 70, [0, '五颗'])).concat(items('candy', X8 + U8 / 2, FY, 6, U8, 70, [3, '六加六'])).concat([
      brace(960 + U8 + 4, 1526, 520, '5 颗，不到一半', GREY, [1, '五颗'], { out: [2, '五加一'] }),
      brace(964, 1526, 520, '5 + 1 = 6', RED, [2, '五加一']),
      brace(X8 + 4, 1526, 655, '6 + 6 = 12', BLUE, [3, '六加六']),
      stamp(960, 800, '原来有 12 颗', [3, '十二'])
    ])
  })

  /* ---------- 9 第二招 你来试：一半，又吃 4，剩 5 ---------- */
  var U9 = 64, X9 = 384
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('妈妈买来一些梨，把一半给了妹妹，', '你来试：妈妈买来一些梨，把一半给了妹妹，', { rate: '-6%' }),
      B('又吃了 4 个，还剩 5 个。买来几个？', '又吃了四个，还剩五个。买来几个？', { rate: '-6%', pause: 5 }),
      B('最后吃了 4 个，先加回来：5 + 4 = 9；', '最后吃了四个，先加回来：五加四，等于九；'),
      B('9 个是一半：9 + 9 = 18，对了！', '九个是一半，九加九，买来十八个，对了！', { pitch: '+5Hz', pause: 1 })
    ],
    els: [
      part(X9, 960, PR, [0, '一半']), top(X9, 960, '给妹妹', RED, [0, '妹妹']),
      part(960, 960 + 9 * U9, PY, [0, '一半'], { anim: 'fade', out: [1, '四个'] }),
      part(960, 960 + 4 * U9, PG, [1, '吃了']), top(960, 960 + 4 * U9, '吃了 4 个', GREEN, [1, '吃了'], { glow: [2, '四个'] }),
      part(960 + 4 * U9, 960 + 9 * U9, PY, [1, '吃了'], { anim: 'fade' }), top(960 + 4 * U9, 960 + 9 * U9, '还剩 5 个', ORANGE, [1, '还剩'])
    ].concat(items('pear', 960 + U9 / 2, FY, 4, U9, 54, [1, '四个'])).concat(items('pear', 960 + 4.5 * U9, FY, 5, U9, 54, [1, '五个'])).concat(items('pear', X9 + U9 / 2, FY, 9, U9, 54, [3, '九加九'])).concat([
      { t: 'slot', id: 'a9', x: 960, y: 580, size: 120, at: [1, '买来'], out: [2, '五加四'] },
      { t: 'think', x: 960, y: 790, at: [1, '买来几个', 0.8], from: 5, pulse: 'a9' },
      brace(964, 1532, 520, '5 + 4 = 9', GREEN, [2, '五加四']),
      brace(X9 + 4, 1532, 655, '9 + 9 = 18', BLUE, [3, '九加九']),
      stamp(960, 800, '买来 18 个', [3, '对了'])
    ])
  })

  /* ===== 笼子、鸽子 ===== */
  function cageHTML(w, h) {
    var s = '<path d="M' + (w / 2 - 16) + ' 14 Q' + w / 2 + ' -8 ' + (w / 2 + 16) + ' 14" fill="none" stroke="' + INK + '" stroke-width="5"/>' +
      '<path d="M8 ' + (h - 18) + ' V70 Q8 14 ' + w / 2 + ' 14 Q' + (w - 8) + ' 14 ' + (w - 8) + ' 70 V' + (h - 18) + ' Z" fill="#fffaf0" stroke="' + INK + '" stroke-width="5"/>'
    for (var i = 1; i < 7; i++) { var x = 8 + (w - 16) * i / 7, k = Math.abs(i - 3.5) / 3.5; s += '<path d="M' + x + ' ' + (h - 18) + ' V' + (16 + 40 * k * k) + '" stroke="#b9a88f" stroke-width="4"/>' }
    return s + '<rect x="3" y="' + (h - 24) + '" width="' + (w - 6) + '" height="20" rx="8" fill="#d9a066" stroke="' + INK + '" stroke-width="5"/>'
  }
  var BIRD = '<path d="M4 30 L20 24 Q30 12 46 16 Q50 4 62 6 Q72 9 71 19 L80 23 L70 26 Q68 48 44 50 Q26 50 18 36 Z" fill="#dfe6ee" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
    '<path d="M28 28 Q44 22 54 30 Q46 42 32 38 Z" fill="#a9bccf" stroke="' + INK + '" stroke-width="3"/><circle cx="62" cy="15" r="3" fill="' + INK + '"/><path d="M40 50 V58 M50 49 V57" stroke="#e08a3a" stroke-width="4"/>'
  function bird(x, y, at, o) { return svg(x - 41, y - 30, 82, 60, BIRD, at, o) }
  function birds(n, x, y, fromX, at, t) {
    var a = []
    for (var i = 0; i < n; i++) a.push(bird(x + (i % 3 - 1) * 74, y - Math.floor(i / 3) * 62, at, { anim: 'fade', out: [2, '十'], move: [add(t, i * 0.12), fromX - x, 0] }))
    return a
  }

  /* ===== 表格 =====
   * rows[r] = [[数, 锚点, 颜色?], …]；r = 0 原来、1 飞一次以后、2 现在；mv[k] = { s, at } 第 k 次飞，写在右边两行之间 */
  var CX = [740, 960, 1180], RY = [350, 500, 650], CN = ['第一个', '第二个', '第三个']
  function table(at, rows, mv, ask, id) {
    var e = [], LB = ['原来', '飞一次后', '现在'], x0 = 390, w = 900
    CN.forEach(function (s, c) { e.push(lbl(CX[c], 262, s, MC[c], at, { size: 46 })) })
    LB.forEach(function (s, r) {
      e.push(svg(x0, RY[r] - 45, w, 90, '<rect x="3" y="3" width="' + (w - 6) + '" height="84" rx="12" fill="' + (r === 2 ? '#fff6da' : '#fffdf6') + '" stroke="' + INK + '" stroke-width="4"/><path d="M240 4 V86 M460 4 V86 M680 4 V86" stroke="#cbbfae" stroke-width="3"/>', at))
      e.push(lbl(x0 + 120, RY[r], s, GREY, at, { size: 44 }))
      rows[r].forEach(function (v, c) {
        if (r === 0 && c === ask) { e.push({ t: 'slot', id: id, x: CX[c], y: RY[0], size: 80, at: at }); e.push(fill(id, v[1], '<span style="font-size:135%">' + v[0] + '</span>')); return }
        e.push(num(CX[c], RY[r], String(v[0]), v[2] || INK, v[1], 66))
      })
    })
    mv.forEach(function (m, k) {
      e.push(lbl(1520, (RY[k] + RY[k + 1]) / 2, m.s, INK, m.at, { size: 44, glow: m.glow }))
    })
    return e
  }
  /* 倒回去的那一格：从下往上的箭头和 + / − 几 */
  function up(c, r, s, color, at) {
    var y = (RY[r] + RY[r + 1]) / 2
    return [svg(CX[c] - 62, y - 26, 40, 52, '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M20 48 V6 M5 22 L20 5 L35 22" fill="none" stroke="' + color + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>', at, { draw: true, dur: 0.4 }), num(CX[c] + 20, y, s, color, at, 50)]
  }

  /* ---------- 11 第三招：看题 ---------- */
  var KX = [420, 960, 1500], KY = 440
  S.push({
    tag: '第三招 | 列表格倒推',
    beats: [
      B('第一个笼子，先飞 3 只到第二个，', '三个笼子，先从第一个，飞三只到第二个，', { rate: '-6%' }),
      B('再从第二个，飞 5 只到第三个，', '再从第二个，飞五只到第三个，', { rate: '-6%' }),
      B('这时都是 10 只。第二个原来有几只？', '这时，每个都是十只。第二个原来有几只？', { rate: '-6%', pause: 0.5 })
    ],
    els: KX.map(function (x) { return svg(x - 150, KY - 170, 300, 340, cageHTML(300, 340), 0) })
      .concat(KX.map(function (x, i) { return lbl(x, 225, CN[i], MC[i], 0, { size: 50 }) }))
      .concat(birds(3, KX[1], 530, KX[0], 0, [0, '飞三'])).concat(birds(5, KX[2], 530, KX[1], 0, [1, '飞五']))
      .concat([
        lbl(690, 380, '3 只', RED, [0, '飞三'], { size: 52 }), { t: 'harrow', x1: 590, x2: 790, y: 425, s: '', color: RED, at: [0, '飞三'] },
        lbl(1230, 380, '5 只', RED, [1, '飞五'], { size: 52 }), { t: 'harrow', x1: 1130, x2: 1330, y: 425, s: '', color: RED, at: [1, '飞五'] }
      ]).concat(KX.map(function (x) { return svg(x - 62, 298, 124, 124, '<circle cx="62" cy="62" r="57" fill="#fffaf0" stroke="' + ORANGE + '" stroke-width="5"/>', 0) }))
      .concat(KX.map(function (x, i) { return num(x, 360, '?', GREY, 0, 66, { out: [2, '十', i * 0.1] }) }))
      .concat(KX.map(function (x, i) { return num(x, 360, '10', INK, [2, '十', i * 0.1], 74) })).concat([
        lbl(960, 730, '第二个原来有几只？', RED, [2, '第二个'], { size: 60 })
      ])
  })

  /* ---------- 12 第三招：列表 ---------- */
  S.push({
    tag: '第三招 | 一行一行往上倒',
    beats: [
      B('第三招：列表格。最下面写现在，都是 10。', '第三招：列表格。最下面写现在，都是十。'),
      B('倒回一步：飞走 5 只的第二个，加回来，15；', '往上倒一步：第二个飞走了五只，加回来，十五；'),
      B('第三个收到 5 只，减掉，5；第一个不变。', '第三个收到五只，减掉，还有五；第一个不变。'),
      B('再倒一步：第一个加 3，第二个减 3，', '再倒一步：第一个加三，十三；第二个减三，十二。'),
      B('原来有 12 只！总数不变，都是 30，对了！', '原来有十二只！验一验，总数不变，都是三十，对了！', { pitch: '+5Hz', pause: 1 })
    ],
    els: table(0, [
      [[13, [3, '十三'], BLUE], [12, [3, '十二']], [5, [3, '十二', 0.4]]],
      [[10, [2, '不变']], [15, [1, '十五'], BLUE], [5, [2, '还有五'], RED]],
      [[10, [0, '都是']], [10, [0, '都是', 0.12]], [10, [0, '都是', 0.24]]]
    ], [{ s: '第一个飞 3 只到第二个', at: 0, glow: [3, '第一个'] }, { s: '第二个飞 5 只到第三个', at: 0, glow: [1, '第二个'] }], 1, 'a12')
      .concat(up(1, 1, '+5', BLUE, [1, '加回来'])).concat(up(2, 1, '−5', RED, [2, '减掉']))
      .concat(up(0, 0, '+3', BLUE, [3, '加三'])).concat(up(1, 0, '−3', RED, [3, '减三']))
      .concat([
        stamp(1570, 770, '原来有 12 只', [4, '原来']),
        num(760, 770, '13 + 12 + 5 = 30', INK, [4, '不变'], 58),
        num(760, 850, '10 + 10 + 10 = 30', INK, [4, '都是'], 58), check(1100, 805, [4, '对了'])
      ])
  })

  /* ---------- 13 第三招 你来试 ---------- */
  S.push({
    tag: '第三招 | 你来试',
    beats: [
      B('先从第三个飞 4 只到第一个，', '你来试：先从第三个，飞四只到第一个，', { rate: '-6%' }),
      B('再从第一个飞 2 只到第二个，都是 9 只。', '再从第一个，飞两只到第二个，现在都是九只。', { rate: '-6%' }),
      B('第一个原来有几只？', '第一个原来有几只？', { rate: '-6%', pause: 5 }),
      B('倒一步：第一个加 2，第二个减 2；', '倒一步：第一个加二，十一；第二个减二，七；'),
      B('再倒一步：第三个加 4，第一个减 4，', '再倒一步：第三个加四，十三；第一个减四，七。'),
      B('原来有 7 只！总数都是 27，对了！', '原来有七只！总数都是二十七，对了！', { pitch: '+5Hz', pause: 1 })
    ],
    els: table(0, [
      [[7, [4, '七']], [7, [4, '七', 0.4]], [13, [4, '十三'], BLUE]],
      [[11, [3, '十一'], BLUE], [7, [3, '七'], RED], [9, [3, '七', 0.4]]],
      [[9, [1, '都是']], [9, [1, '都是', 0.12]], [9, [1, '都是', 0.24]]]
    ], [{ s: '第三个飞 4 只到第一个', at: [0, '第三个'], glow: [4, '第三个'] }, { s: '第一个飞 2 只到第二个', at: [1, '第一个'], glow: [3, '第一个'] }], 0, 'a13')
      .concat(up(0, 1, '+2', BLUE, [3, '加二'])).concat(up(1, 1, '−2', RED, [3, '减二']))
      .concat(up(2, 0, '+4', BLUE, [4, '加四'])).concat(up(0, 0, '−4', RED, [4, '减四']))
      .concat([
        { t: 'think', x: 960, y: 790, at: [2, '有几', 0.5], from: 5, pulse: 'a13' },
        num(700, 790, '7 + 7 + 13 = 27', INK, [5, '都是'], 58), check(1010, 785, [5, '对了']),
        stamp(1400, 785, '原来有 7 只', [5, '原来'])
      ])
  })

  /* ---------- 15 挑战：一半多 2，又吃 1，剩 4 ---------- */
  var U15 = 82, X15 = 386
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('哥哥把一半多 2 个桃给妹妹，又吃了 1 个，', '哥哥把桃子的一半，多两个，给了妹妹，又吃了一个，', { rate: '-6%' }),
      B('还剩 4 个。原来几个？用哪一招？', '还剩四个。原来有几个？用哪一招？', { rate: '-6%', pause: 5 }),
      B('有一半，画方框！吃的 1 个先加回来，5；', '有一半，画方框！最后吃的一个，先加回来，五个；'),
      B('多给的 2 个也加回来，7，这才是一半；', '多给的两个，也加回来，七个，这才是一半；'),
      B('7 + 7 = 14，原来有 14 个，对了！', '七加七，原来有十四个，对了！', { pitch: '+5Hz', pause: 1 })
    ],
    els: [
      { t: 'item', k: 'kid0', x: 860, y: 350, size: 170, at: 0, out: [2, '画方框'], overlapOk: true }, { t: 'item', k: 'kid1', x: 1060, y: 350, size: 170, at: [0, '给了'], out: [2, '画方框'], overlapOk: true },
      lbl(960, 500, '一半多 2 个给妹妹 → 又吃 1 个 → 还剩 4 个', INK, [0, '多两个'], { size: 52, out: [2, '画方框'] }),
      { t: 'slot', id: 'a15', x: 960, y: 620, size: 120, at: [1, '原来'], out: [2, '画方框'] },
      { t: 'think', x: 960, y: 790, at: [1, '哪一招', 0.6], from: 5, pulse: 'a15' },
      part(X15, 960, PR, [2, '画方框']), top(X15, 960, '一半', RED, [2, '画方框']),
      part(960, 960 + 2 * U15, PR, [2, '画方框', 0.2]), top(960, 960 + 2 * U15, '多 2 个', RED, [2, '画方框', 0.2], { size: 42, glow: [3, '多给的'] }),
      part(960 + 2 * U15, 960 + 3 * U15, PG, [2, '画方框', 0.4]), top(960 + 2 * U15, 960 + 3 * U15, '吃了', GREEN, [2, '画方框', 0.4], { size: 38, glow: [2, '最后吃'] }),
      part(960 + 3 * U15, 960 + 7 * U15, PY, [2, '画方框', 0.6]), top(960 + 3 * U15, 960 + 7 * U15, '还剩', ORANGE, [2, '画方框', 0.6])
    ].concat(items('peach', 960 + 3.5 * U15, FY, 4, U15, 72, [2, '画方框', 0.7])).concat(items('peach', 960 + 2.5 * U15, FY, 1, 0, 72, [2, '加回来'])).concat(items('peach', 960 + 0.5 * U15, FY, 2, U15, 72, [3, '加回来'])).concat(items('peach', X15 + U15 / 2, FY, 7, U15, 72, [4, '七加七'])).concat([
      brace(960 + 2 * U15 + 4, 1530, 520, '4 + 1 = 5', GREEN, [2, '五个'], { out: [3, '七个'] }),
      brace(964, 1530, 520, '5 + 2 = 7', RED, [3, '七个']),
      brace(X15 + 4, 1530, 655, '7 + 7 = 14', BLUE, [4, '七加七']),
      stamp(960, 800, '原来有 14 个', [4, '对了'])
    ])
  })

  /* ---------- 16 口诀（讲解页原文） ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      B('知道结果求原来，从后往前倒着来；', '记住口诀：知道结果求原来，从后往前倒着来；', { rate: '-15%' }),
      B('走了加回来，来了减回去；', '走了加回来，来了减回去；', { rate: '-15%' }),
      B('剩一半就翻一倍，多给的先加回来；', '剩一半就翻一倍，多给的先加回来；', { rate: '-15%' }),
      B('几个笼子列个表，一行一行往上倒。', '几个笼子列个表，一行一行往上倒。', { rate: '-15%', pause: 0.6 })
    ],
    els: [
      { t: 'paper', x: 960, y: 510, w: 1460, h: 620, at: 0 },
      { t: 'chant', x: 960, y: 310, s: '知道结果求原来，从后往前倒着来；', color: INK, size: 64, at: 0 },
      { t: 'chant', x: 960, y: 445, s: '走了加回来，来了减回去；', color: BLUE, size: 64, at: 1 },
      { t: 'chant', x: 960, y: 580, s: '剩一半就翻一倍，多给的先加回来；', color: RED, size: 64, at: 2 },
      { t: 'chant', x: 960, y: 715, s: '几个笼子列个表，一行一行往上倒。', color: GREEN, size: 64, at: 3 }
    ]
  })

  /* ---------- 17 结尾 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      B('学会了三招：倒着算，画方框，列表格！', '今天学会了三招：倒着算，画方框，列表格！', { pitch: '+5Hz' }),
      B('想一想：糖的一半多 1 颗给了天天，', '想一想：乐乐把糖的一半，多一颗，给了天天，', { rate: '-6%' }),
      B('剩下的一半多 1 颗给了果果，还剩 1 颗。', '又把剩下的一半，多一颗，给了果果，还剩一颗。', { rate: '-6%' }),
      B('原来有几颗糖？', '原来有几颗糖？', { rate: '-6%', pause: 1 }),
      B('快去练习纸上试试吧！', '快去练习纸上，试试吧！')
    ],
    els: mapEls(0, true).concat(MX.map(function (x) { return check(x + 205, 670, 0, { sfx: false }) })).concat([
      lbl(960, 745, '一半多 1 颗给天天 → 剩下的一半多 1 颗给果果 → 还剩 1 颗', INK, [1, '乐乐'], { size: 46, out: [4, 0] }),
      lbl(960, 830, '原来有几颗？', RED, [3, '原来'], { size: 50, out: [4, 0] }),
      { t: 'tape', x: 960, y: 790, s: '快去练习纸上试试吧！', size: 50, at: [4, '练习纸'] }
    ])
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    e.movs.forEach(function (m, k) {
      if (k === n - 1) m.glow = [0, '学会', 0.3]
      if (k >= n) { m.dim = 0; e.sits[k].dim = 0 }
    })
    for (var k = 0; k < n; k++) e.push(check(MX[k] + 205, 670, k === n - 1 ? [0, '学会', 0.3] : 0, { sfx: k === n - 1 ? undefined : false }))
    var t = [
      ['第一招学会了！可「一半」没说几个，加几呢？', '第一招学会了！可要是分走一半，没说几个，加几呢？'],
      ['第二招学会了！几个笼子一起变，怎么办？', '第二招学会了！可要是几个笼子一起变，怎么办？'],
      ['三招都学会了！来个挑战！', '三招都学会了！来个挑战！']
    ][n - 1]
    return { tag: '倒推法 | 学到哪了', beats: [B(t[0], t[1], { pitch: '+5Hz', pause: 0.4 })], els: e }
  }
  /* 0 开场 1 先想一想 2 地图 3～5 第一招 | 6～9 第二招 | 10～12 第三招 | 13 挑战 14 口诀 15 结尾 */
  S.splice(13, 0, mapScene(3))
  S.splice(10, 0, mapScene(2))
  S.splice(6, 0, mapScene(1))

  /* 封面 */
  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 数与计算 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 270, s: '倒推法', size: 125, at: 0 },
      { t: 'txt', x: 960, y: 410, s: '倒着算 · 画方框 · 列表格', size: 58, color: RED, font: 'kl', at: 0 }
    ].concat(chain(600, X3, [{ s: '下去 5 人', at: 0 }, { s: '上来 3 人', at: 0 }], [{}, {}, { v: 10, at: 0 }],
      [{ s: '+ 5', at: 0, c: BLUE }, { s: '− 3', at: 0, c: RED }], 'cv', 0))
  }

  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
