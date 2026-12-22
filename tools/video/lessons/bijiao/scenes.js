/* 一下 14 比较推理 · 讲解视频分镜 v1（method，两招；拆题笔记 docs/xes-2ji/14-比较推理.md）
 * 先想一想：三队比人数，一句说少、一句说多 → 第一招揭晓（② > ③ > ①）。
 * 第一招 统一方向连成一串：「比……矮、没有……高、不如……高」都是一回事；三队；「没有牛牛高，但比贝贝高」拆两句；小心「不如」；你来试 4 人赛跑（芳芳 > 果果 > 乐乐 > 朵朵）。
 * 第二招 画箭头线找位置：年龄 +3 / −2 → 5 岁；小心反着说和一样多；站一排 4 人相距 7 米；你来试 4 人跳绳（8 下）。
 * 挑战：5 人排年龄（丁丁 > 田田 > 牛牛 > 燕燕 > 贝贝），没说大几岁，用第一招。
 * 画法：who() 小朋友头像加名字；gt() 大于号；axis() 箭头线带刻度，pin() 把人放到第几格（线上圆点、线下头像）；hop() 在线上往右 / 往左跳几格。
 * 读音：「少跳、少几、少八」晓晓读成 shào，写「勺」（量过，念出来是低的半三声）；量 → 良；开始数 → 开始蜀；句末的「少」和「最少」读得对，不用换。 */
var SCENES = (function () {
  function rd(s) { return s.replace(/少(?=[跳几八])/g, '勺').replace(/量一量/g, '良一良').replace(/量两头/g, '良两头').replace(/开始数/g, '开始蜀') }
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'

  function B(sub, say, o) {
    var b = { sub: sub, say: say }
    if (o) Object.keys(o).forEach(function (k) { b[k] = o[k] })
    if (rd(say) !== say) b.tts = rd(say)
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
    var html = '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="14" fill="' + (o.bg || '#fffaf0') + '" stroke="' + color + '" stroke-width="4"/>' +
      '<text x="' + w / 2 + '" y="' + (h / 2 + fs * 0.36) + '" font-family="KL" font-size="' + fs + '" text-anchor="middle" fill="' + (o.ink || INK) + '">' + text.replace(/\d*0\d*/g, '<tspan font-family="Num" font-weight="600">$&</tspan>') + '</text>'
    var e = svg(cx - w / 2, cy - h / 2, w, h, html, at, { out: o.out, glow: o.glow, glow2: o.glow2, anim: o.anim || 'pop', dim: o.dim, move: o.move })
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
  function slot(id, x, y, size, at) { return { t: 'slot', id: id, x: x, y: y, size: size, at: at } }
  function think(at, id) { return { t: 'think', x: 960, y: 790, at: at, from: 5, pulse: id } }
  var UP = { pitch: '+5Hz' }, ASK = { rate: '-6%' }, HIT = { pitch: '+5Hz', pause: 1 }
  var S = []
  var KID = { 田田: 0, 丁丁: 2, 牛牛: 4, 阿普: 0, 宝宝: 0, 贝贝: 3, 芳芳: 5, 阳阳: 2, 燕燕: 5, 乐乐: 4, 果果: 3, 朵朵: 1 }
  /* 头像 + 名字（名字在下面） */
  function who(n, x, y, size, at, o) {
    o = o || {}
    return [{ t: 'item', k: 'kid' + KID[n], x: x, y: y, size: size, at: at, out: o.out, glow: o.glow, glow2: o.glow2, dim: o.dim, move: o.move, anim: o.anim, overlapOk: true },
      lbl(x, y + size / 2 + 34, n, o.c || INK, at, { size: o.fs || 42, out: o.out, glow: o.glow, glow2: o.glow2, dim: o.dim, move: o.move, anim: o.anim })]
  }
  function gt(x, y, at, o) { o = o || {}; return num(x, y, '&gt;', o.c || RED, at, o.size || 84, o) }
  /* 「甲 > 乙」一小条 */
  function pair(a, b, x, y, at, o) {
    o = o || {}
    return node(x, y, o.w || 380, a + ' &gt; ' + b, o.c || BLUE, at, { size: o.size || 52, out: o.out, glow: o.glow })
  }
  /* 箭头线：格 lo..hi，格 0 在 x0，每格 g */
  function axis(x0, y, g, lo, hi, l, r, at, o) {
    o = o || {}
    var a = x0 + lo * g - 60, w = (hi - lo) * g + 130, h = 60
    var html = '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M4 30 H' + (w - 8) + '" fill="none" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M' + (w - 26) + ' 12 L' + (w - 4) + ' 30 L' + (w - 26) + ' 48" fill="none" stroke="' + INK + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'
    for (var i = lo; i <= hi; i++) { var tx = 60 + (i - lo) * g; html += '<path d="M' + tx + ' 18 V42" stroke="' + GREY + '" stroke-width="4" stroke-linecap="round"/>' }
    return [svg(a, y - 30, w, h, html, at, { draw: true, dur: 0.8 }), lbl(a - 50, y, l, BLUE, at, { size: 46 }), lbl(a + w + 48, y, r, RED, at, { size: 46 })]
  }
  function pt(x, y, at, o) { o = o || {}; return svg(x - 16, y - 16, 32, 32, '<circle cx="16" cy="16" r="13" fill="' + (o.c || RED) + '" stroke="' + INK + '" stroke-width="4"/>', at, { anim: 'pop', glow: o.glow, out: o.out }) }
  /* 把 n 放在格 v：线上圆点、线下头像 */
  function pin(A, n, v, at, o) {
    o = o || {}
    var x = A.x0 + v * A.g, oo = { glow: o.glow, glow2: o.glow2, fs: 38 }
    if (o.from !== undefined) oo.move = [at, (o.from - v) * A.g, 0]
    return [pt(x, A.y, at)].concat(who(n, x, A.y + 82 + (o.row || 0) * 148, 92, at, oo))
  }
  /* 从格 a 跳到格 b 的弧线箭头（可往左），s 写在弧顶 */
  function hop(A, a, b, s, c, at, o) {
    o = o || {}
    var w = Math.abs(b - a) * A.g, h = o.h || 74, L = b < a, x = A.x0 + Math.min(a, b) * A.g, e = L ? 6 : w - 6, d = L ? 1 : -1
    return [svg(x, A.y - 24 - h, w, h, '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M' + (L ? w - 6 : 6) + ' ' + h + ' Q' + w / 2 + ' ' + (-h * 0.9) + ' ' + e + ' ' + (h - 4) + '" fill="none" stroke="' + c + '" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M' + (e + d * 24) + ' ' + (h - 14) + ' L' + e + ' ' + (h - 2) + ' L' + (e + d * 4) + ' ' + (h - 30) + '" fill="none" stroke="' + c + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>', at, { draw: true, out: o.out }),
      lbl(x + w / 2, A.y - 24 - h - 20, s, c, at, { size: 40, out: o.out })]
  }
  /* 量两头：线上方一条双头箭头 */
  function span(A, a, b, up, s, at) {
    var w = (b - a) * A.g, x = A.x0 + a * A.g
    return [svg(x, A.y - up - 20, w, 40, '<path d="M8 20 H' + (w - 8) + ' M28 6 L8 20 L28 34 M' + (w - 28) + ' 6 L' + (w - 8) + ' 20 L' + (w - 28) + ' 34" fill="none" stroke="' + GREEN + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>', at), lbl(x + w / 2, A.y - up - 40, s, GREEN, at, { size: 50 })]
  }
  /* 一条一条的条件，左对齐到 cx 居中的卡片 */
  function cond(x, y, w, s, at, o) { o = o || {}; return node(x, y, w, s, o.c || GREY, at, { size: o.size || 44, glow: o.glow, dim: o.dim, out: o.out }) }
  function cat() { return Array.prototype.concat.apply([], arguments) }

  /* ---------- 0 开场 ---------- */
  function lineup(y, at) {
    return cat.apply(null, ['丁丁', '贝贝', '牛牛', '朵朵', '田田'].map(function (n, i) { return cat(who(n, 440 + i * 260, y, 150, add(at, i * 0.12)), i ? [gt(310 + i * 260, y, add(at, i * 0.12))] : []) }))
  }
  S.push({
    tag: null,
    beats: [
      B('小朋友，你好！', '小朋友，你好！', UP),
      B('今天学比较推理！', '今天，我们来学，比较推理！')
    ],
    els: [
      { t: 'txt', x: 960, y: 230, s: '奥数 · 比较与代换', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 390, s: '比较推理', size: 120, at: [0, 0.2] }
    ].concat(lineup(650, [0, 0.5]))
  })

  /* ---------- 1 先想一想 ---------- */
  var TC = [BLUE, RED, GREEN], TB = ['#dfeaf6', '#fbe0dc', '#e0f0e2']
  function team(i, x, y, at, o) { o = o || {}; return node(x, y, 200, '第' + ['一', '二', '三'][i] + '队', TC[i], at, { size: 50, bg: TB[i], glow: o.glow, glow2: o.glow2, move: o.move, anim: o.anim }) }
  S.push({
    tag: '先想一想',
    beats: [
      B('同学们排成三队。第一队比第三队少 8 人，', '同学们排成三队。第一队，比第三队少八人，', ASK),
      B('第二队比第三队多 15 人。', '第二队，比第三队多十五人。', ASK),
      B('哪队人最多？哪队人最少？', '哪队人最多？哪队人最少？', { rate: '-6%', pause: 0.6 }),
      B('一句说「少」，一句说「多」，乱了！', '一句说少，一句说多，乱了！', UP)
    ],
    els: [
      team(0, 620, 270, [0, 0.2]), team(1, 960, 270, [0, 0.3]), team(2, 1300, 270, [0, 0.4]),
      node(960, 420, 900, '第一队 比 第三队 少 8 人', BLUE, [0, '第一队'], { size: 54 }),
      node(960, 540, 900, '第二队 比 第三队 多 15 人', RED, [1, 0], { size: 54 }),
      lbl(960, 660, '哪队最多？哪队最少？', RED, [2, 0], { size: 60 }),
      { t: 'mess', x: 1580, y: 480, at: [3, '乱了'] }, lbl(1580, 600, '乱了！', GREY, [3, '乱了'], { size: 52 })
    ]
  })

  /* ---------- 2 知识地图 ---------- */
  var MX = [530, 1390], MC = [BLUE, RED]
  var SIT = ['说法不一样，排顺序', '多几？相距几米？']
  var MOV = ['① 统一方向连成一串', '② 画箭头线找位置']
  function mapEls(at, lit) {
    var e = [node(960, 230, 420, '比较推理', INK, at, { size: 50 })], sits = [], movs = []
    var kw2 = [[0, '统一'], [1, '画箭头']]
    for (var i = 0; i < 2; i++) {
      var a = lit ? at : [i, 0], b = lit ? at : kw2[i]
      e.push(line2(960, 273, MX[i], 377, a))
      var sn = node(MX[i], 420, 600, SIT[i], MC[i], a, { size: 48 }); sits.push(sn); e.push(sn)
      e.push(flowArrow(MX[i], 466, 556, b))
      var mn = node(MX[i], 605, 600, MOV[i], MC[i], b, { size: 48 }); movs.push(mn); e.push(mn)
    }
    e.sits = sits; e.movs = movs
    return e
  }
  S.push({
    tag: '今天学什么',
    beats: [
      B('说法不一样，排顺序：统一方向连成一串；', '说法不一样，要排顺序：统一方向，连成一串；'),
      B('问多几、相距几米：画箭头线找位置。', '问多几、相距几米：画箭头线，找位置。', { pause: 0.4 })
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 第一招：三种说法 ---------- */
  S.push({
    tag: '第一招 | 统一方向',
    beats: [
      B('第一招：统一方向，连成一串！', '第一招：统一方向，连成一串！', UP),
      B('「丁丁比田田矮」「丁丁没有田田高」', '丁丁，比田田矮；丁丁，没有田田高；'),
      B('「丁丁不如田田高」，说的都是一件事：', '丁丁，不如田田高；说的，都是一件事：'),
      B('田田比丁丁高！', '田田，比丁丁高！', { pitch: '+5Hz', pause: 0.3 }),
      B('写成「田田 > 丁丁」，开口朝着高的。', '写成，田田，大于，丁丁，开口，朝着高的。', { pause: 0.6 })
    ],
    els: cat(
      who('田田', 420, 400, 260, 0, { fs: 48, glow: [3, '田田'] }), who('丁丁', 700, 445, 170, 0, { fs: 48 }),
      [svg(270, 526, 560, 10, '<path d="M4 5 H556" stroke="' + GREY + '" stroke-width="6" stroke-linecap="round"/>', 0)],
      [cond(1330, 260, 560, '丁丁比田田矮', [1, 0], { size: 50 }), cond(1330, 360, 560, '丁丁没有田田高', [1, '丁丁#2'], { size: 50 }), cond(1330, 460, 560, '丁丁不如田田高', [2, 0], { size: 50 }),
        flowArrow(1330, 512, 588, [2, '都是']), node(1330, 640, 560, '田田比丁丁高', RED, [3, 0], { size: 56 }),
        num(560, 0 + 720, '&gt;', RED, [4, '大于'], 110), lbl(400, 720, '田田', INK, [4, '田田'], { size: 72 }), lbl(720, 720, '丁丁', INK, [4, '丁丁'], { size: 72 }),
        lbl(560, 830, '开口朝着高的', GREY, [4, '开口'], { size: 46 })]
    )
  })

  /* ---------- 4 第一招：三队揭晓 ---------- */
  S.push({
    tag: '第一招 | 连成一串',
    beats: [
      B('刚才那三队，都改成「谁比谁多」：', '刚才那三队，都改成，谁比谁多：'),
      B('第一队比第三队少，就是第三队 > 第一队；', '第一队比第三队少，就是，第三队，大于第一队；'),
      B('第二队比第三队多，第二队 > 第三队；', '第二队比第三队多，写成，第二队，大于第三队；'),
      B('都有第三队，接起来，连成一串！', '两边都有第三队，接起来，连成一串！', UP),
      B('第二队最多，第一队最少！', '第二队，人最多，第一队，人最少！', HIT)
    ],
    els: [
      node(500, 270, 660, '第一队 比 第三队 少', BLUE, [0, 0.2], { size: 50 }), { t: 'harrow', x1: 850, x2: 990, y: 255, s: '', color: GREY, at: [1, '就是'] },
      team(2, 1190, 270, [1, '第三队#2'], { glow: [3, '第三队'] }), gt(1340, 270, [1, '大于']), team(0, 1490, 270, [1, '第一队#2']),
      node(500, 410, 660, '第二队 比 第三队 多', RED, [0, 0.4], { size: 50 }), { t: 'harrow', x1: 850, x2: 990, y: 395, s: '', color: GREY, at: [2, '写成'] },
      team(1, 1190, 410, [2, '第二队#2']), gt(1340, 410, [2, '大于']), team(2, 1490, 410, [2, '第三队#2'], { glow: [3, '第三队'] }),
      team(1, 620, 610, [3, '接起来'], { anim: 'fade', move: [[3, '接起来'], 570, -200], glow: [4, '第二队'] }), gt(790, 610, [3, '连成']),
      team(2, 960, 610, [3, '接起来', 0.25], { anim: 'fade', move: [[3, '接起来', 0.25], 530, -200] }), gt(1130, 610, [3, '连成', 0.2]),
      team(0, 1300, 610, [3, '接起来', 0.5], { anim: 'fade', move: [[3, '接起来', 0.5], 190, -340], glow: [4, '第一队'] }),
      stamp(620, 760, '最多', [4, '第二队', 0.3], { size: 56 }), stamp(1300, 760, '最少', [4, '第一队', 0.3], { size: 56, color: BLUE })
    ]
  })

  /* ---------- 5 第一招：一句话两个条件 ---------- */
  S.push({
    tag: '第一招 | 一句话两个条件',
    beats: [
      B('「阿普没有牛牛高，但比贝贝高。」', '阿普，没有牛牛高，但是，比贝贝高。', ASK),
      B('一句话里，藏着两个条件，拆开看！', '一句话里，藏着两个条件，拆开看！', UP),
      B('没有牛牛高：牛牛 > 阿普；', '没有牛牛高：牛牛，大于阿普；'),
      B('比贝贝高：阿普 > 贝贝；', '比贝贝高：阿普，大于贝贝；'),
      B('连起来：牛牛 > 阿普 > 贝贝！', '连起来：牛牛，大于阿普，大于贝贝！', HIT)
    ],
    els: cat(
      [node(960, 260, 960, '阿普没有牛牛高，但比贝贝高', INK, [0, 0.1], { size: 56 }),
        line2(800, 306, 580, 376, [1, '两个']), line2(1120, 306, 1340, 376, [1, '两个', 0.2]),
        node(530, 422, 560, '阿普没有牛牛高', BLUE, [1, '拆开'], { size: 50 }), node(1390, 422, 560, '阿普比贝贝高', RED, [1, '拆开', 0.2], { size: 50 }),
        flowArrow(530, 468, 530, [2, '牛牛#2']), flowArrow(1390, 468, 530, [3, '阿普'])],
      [pair('牛牛', '阿普', 530, 578, [2, '牛牛#2'], { w: 460 }), pair('阿普', '贝贝', 1390, 578, [3, '阿普'], { w: 460, c: RED })],
      who('牛牛', 640, 735, 130, [4, '牛牛']), [gt(800, 735, [4, '大于'])], who('阿普', 960, 735, 130, [4, '阿普']), [gt(1120, 735, [4, '大于#2'])], who('贝贝', 1280, 735, 130, [4, '贝贝'])
    )
  })

  /* ---------- 6 第一招：小心 ---------- */
  S.push({
    tag: '第一招 | 小心',
    beats: [
      B('「丁丁不如田田快」，谁更快？', '丁丁，不如田田快，谁更快？', { rate: '-6%', pause: 0.5 }),
      B('丁丁写在前面，就是丁丁快？不对！', '丁丁写在前面，就是丁丁快？不对！'),
      B('「不如」「没有」，都是反过来的！', '不如、没有，都是反过来的！', UP),
      B('是田田更快，田田 > 丁丁！', '是田田更快，田田，大于丁丁！', HIT)
    ],
    els: cat(
      [node(960, 270, 760, '丁丁不如田田快', INK, [0, 0.1], { size: 62 }), lbl(960, 370, '谁更快？', RED, [0, '谁'], { size: 58 })],
      [node(960, 480, 520, '丁丁 &gt; 田田', GREY, [1, '就是'], { size: 58 }), cross(1290, 480, [1, '不对'])],
      [node(480, 610, 420, '不如 → 反过来', ORANGE, [2, '不如'], { size: 48 }), node(1440, 610, 420, '没有 → 反过来', ORANGE, [2, '没有'], { size: 48 })],
      who('田田', 780, 700, 150, [3, '田田'], { fs: 46 }), [gt(960, 700, [3, '大于'], { size: 100 })], who('丁丁', 1140, 700, 150, [3, '丁丁'], { fs: 46 }), [check(1290, 700, [3, '丁丁', 0.4])]
    )
  })

  /* ---------- 7 第一招 你来试 ---------- */
  var O7 = ['芳芳', '果果', '乐乐', '朵朵'], X7 = [480, 800, 1120, 1440], W7 = ['芳芳', '果果', '乐乐', '朵朵']
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('四人赛跑：乐乐比果果跑得慢，', '你来试：四个人赛跑，乐乐比果果跑得慢，', ASK),
      B('朵朵没有乐乐快，果果不如芳芳快。', '朵朵没有乐乐快，果果不如芳芳快。', ASK),
      B('从快到慢，排一排！', '从快到慢，排一排！', { rate: '-6%', pause: 5 }),
      B('果果 > 乐乐，乐乐 > 朵朵，芳芳 > 果果；', '果果大于乐乐，乐乐大于朵朵，芳芳大于果果；'),
      B('连成一串：芳芳、果果、乐乐、朵朵，对了！', '连成一串：芳芳、果果、乐乐、朵朵，对了！', HIT)
    ],
    els: cat(
      [cond(560, 250, 620, '① 乐乐比果果跑得慢', [0, '乐乐'], { size: 48 }), cond(560, 345, 620, '② 朵朵没有乐乐快', [1, 0], { size: 48 }), cond(560, 440, 620, '③ 果果不如芳芳快', [1, '果果'], { size: 48 })],
      [lbl(1390, 345, '从快到慢排一排', RED, [2, 0], { size: 56, out: [3, 0] })],
      [pair('果果', '乐乐', 1300, 250, [3, 0]), pair('乐乐', '朵朵', 1300, 345, [3, '乐乐#2']), pair('芳芳', '果果', 1300, 440, [3, '芳芳'])],
      X7.map(function (x, i) { return { t: 'slot', id: 'a7' + i, x: x, y: 595, size: 130, at: [2, '排一排', i * 0.1] } }),
      [lbl(330, 595, '快', RED, [2, '快'], { size: 50 }), lbl(1590, 595, '慢', BLUE, [2, '慢'], { size: 50 })],
      [think([2, '排一排', 1], 'a70')],
      X7.map(function (x, i) { return fill('a7' + i, [4, W7[i]], '<span style="font-family:KL;font-weight:400;font-size:60%">' + O7[i] + '</span>') }),
      [0, 1, 2].map(function (i) { return gt(640 + i * 320, 595, [4, W7[i + 1]]) }),
      [stamp(960, 780, '芳芳最快，朵朵最慢', [4, '对了'], { size: 58 })]
    )
  })

  /* ---------- 8 第二招：大几岁 ---------- */
  var A8 = { x0: 860, y: 500, g: 130 }
  S.push({
    tag: '第二招 | 画箭头线找位置',
    beats: [
      B('田田比丁丁大 3 岁，牛牛比丁丁小 2 岁。', '田田比丁丁大三岁，牛牛比丁丁小两岁。', ASK),
      B('最大的比最小的大几岁？连成一串不够了！', '最大的，比最小的，大几岁？光连成一串，不够了！', ASK),
      B('第二招：画箭头线，找位置！', '第二招：画箭头线，找位置！', UP),
      B('越往右，年龄越大。先放丁丁；', '越往右，年龄越大。先放丁丁；'),
      B('田田大 3 岁，往右 3 格；', '田田，大三岁，往右三格；'),
      B('牛牛小 2 岁，往左 2 格；', '牛牛，小两岁，往左两格；'),
      B('量两头，一共 5 格，大 5 岁！', '量一量两头，一共五格，大五岁！', HIT)
    ],
    els: cat(
      [node(560, 235, 640, '田田比丁丁大 3 岁', RED, [0, 0], { size: 48, glow: [4, 0] }), node(1360, 235, 640, '牛牛比丁丁小 2 岁', BLUE, [0, '牛牛'], { size: 48, glow: [5, 0] }),
        lbl(960, 325, '最大的比最小的大几岁？', RED, [1, 0], { size: 52, out: [4, 0] }),
        lbl(960, 470, '田田 &gt; 丁丁 &gt; 牛牛', INK, [1, '光连'], { size: 60, out: [2, 0] }), lbl(960, 560, '大几岁？看不出来', GREY, [1, '不够'], { size: 48, out: [2, 0] })],
      who('丁丁', 700, 500, 140, [0, '丁丁'], { out: [1, '光连'] }), who('田田', 960, 500, 140, [0, '田田'], { out: [1, '光连'] }), who('牛牛', 1220, 500, 140, [0, '牛牛'], { out: [1, '光连'] }),
      axis(A8.x0, A8.y, A8.g, -3, 4, '小', '大', [2, '画箭头']),
      pin(A8, '丁丁', 0, [3, '丁丁']), hop(A8, 0, 3, '大 3 岁', RED, [4, '往右']), pin(A8, '田田', 3, [4, '往右'], { from: 0 }),
      hop(A8, 0, -2, '小 2 岁', BLUE, [5, '往左']), pin(A8, '牛牛', -2, [5, '往左'], { from: 0 }),
      [svg(600, 690, 650, 40, '<path d="M8 20 H642 M28 6 L8 20 L28 34 M622 6 L642 20 L622 34" fill="none" stroke="' + GREEN + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>', [6, '两头']),
        lbl(925, 755, '一共 5 格', GREEN, [6, '一共'], { size: 50 }), stamp(1450, 770, '大 5 岁', [6, '大五'], { size: 62 })]
    )
  })

  /* ---------- 9 第二招：小心反着说、一样多 ---------- */
  var A9 = { x0: 640, y: 480, g: 130 }
  S.push({
    tag: '第二招 | 小心',
    beats: [
      B('小心！芳芳已经放好了，', '小心！芳芳，已经放好了，', UP),
      B('芳芳比阳阳少跳 4 下，阳阳放哪边？', '芳芳比阳阳，少跳四下，阳阳放哪边？', { rate: '-6%', pause: 0.6 }),
      B('芳芳少，就是阳阳多，往右 4 格！', '芳芳少，就是阳阳多，往右四格！', { pitch: '+5Hz', pause: 0.4 }),
      B('乐乐和芳芳一样多，就放在同一个点！', '乐乐和芳芳一样多，就放在，同一个点！', HIT)
    ],
    els: cat(
      axis(A9.x0, A9.y, A9.g, -1, 6, '少', '多', 0), pin(A9, '芳芳', 0, [0, '芳芳'], { glow: [2, '芳芳'] }),
      [node(960, 260, 760, '芳芳比阳阳少跳 4 下', BLUE, [1, 0], { size: 54 }), lbl(1510, 260, '阳阳放哪边？', RED, [1, '阳阳#2'], { size: 50, out: [2, 0] }),
        { t: 'harrow', x1: 1360, x2: 1430, y: 245, s: '', color: GREY, at: [2, '就是'] }, lbl(1580, 260, '阳阳多 4 下', RED, [2, '就是'], { size: 50 })],
      hop(A9, 0, 4, '多 4 下', RED, [2, '往右']), pin(A9, '阳阳', 4, [2, '往右'], { from: 0 }),
      pin(A9, '乐乐', 0, [3, '同一个'], { row: 1 }),
      [node(1180, 760, 700, '乐乐和芳芳一样多 → 同一个点', GREEN, [3, 0], { size: 46 })]
    )
  })

  /* ---------- 10 第二招：站一排 ---------- */
  var A10 = { x0: 740, y: 560, g: 116 }
  S.push({
    tag: '第二招 | 站成一排',
    beats: [
      B('燕燕在宝宝右边 5 米，朵朵在燕燕左边 2 米，', '四个人站成一排，燕燕在宝宝右边五米，朵朵在燕燕左边两米，', ASK),
      B('果果在宝宝左边 2 米。两头相距几米？', '果果在宝宝左边两米。最左边和最右边，相距几米？', { rate: '-6%', pause: 0.4 }),
      B('一格当 1 米，先放宝宝；', '一格，就是一米，先放宝宝；'),
      B('燕燕，从宝宝往右 5 格；', '燕燕，从宝宝，往右五格；'),
      B('朵朵，要从燕燕那里，往左 2 格！', '朵朵，要从燕燕那里，往左两格！', UP),
      B('果果，从宝宝往左 2 格；', '果果，从宝宝，往左两格；'),
      B('两头一共 7 格，相距 7 米！', '两头，一共七格，相距七米！', HIT)
    ],
    els: cat(
      [cond(400, 235, 560, '燕燕在宝宝右边 5 米', [0, '燕燕'], { size: 44, c: RED, glow: [3, 0] }), cond(990, 235, 560, '朵朵在燕燕左边 2 米', [0, '朵朵'], { size: 44, c: BLUE, glow: [4, 0] }), cond(1580, 235, 560, '果果在宝宝左边 2 米', [1, 0], { size: 44, c: GREEN, glow: [5, 0] }),
        lbl(960, 325, '最左边和最右边，相距几米？', RED, [1, '最左'], { size: 48 })],
      axis(A10.x0, A10.y, A10.g, -3, 6, '左', '右', [0, '站成']),
      pin(A10, '宝宝', 0, [2, '宝宝'], { glow: [3, '宝宝'], glow2: [5, '宝宝'] }),
      hop(A10, 0, 5, '右 5 米', RED, [3, '往右'], { h: 110, out: [4, 0] }), pin(A10, '燕燕', 5, [3, '往右'], { from: 0, glow: [4, '燕燕'] }),
      hop(A10, 5, 3, '左 2 米', BLUE, [4, '往左'], { h: 44 }), pin(A10, '朵朵', 3, [4, '往左'], { from: 5 }),
      hop(A10, 0, -2, '左 2 米', GREEN, [5, '往左'], { h: 44 }), pin(A10, '果果', -2, [5, '往左'], { from: 0 }),
      [svg(508, 750, 812, 40, '<path d="M8 20 H804 M28 6 L8 20 L28 34 M784 6 L804 20 L784 34" fill="none" stroke="' + ORANGE + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>', [6, 0]), lbl(914, 815, '一共 7 格', ORANGE, [6, '一共'], { size: 50 }), stamp(1570, 800, '相距 7 米', [6, '相距'], { size: 58 })]
    )
  })

  /* ---------- 11 第二招：往哪边走 ---------- */
  S.push({
    tag: '第二招 | 往哪边走',
    beats: [
      B('大几、多几、右边几米，往右放；', '大几岁、多几下、右边几米，往右放；'),
      B('小几、少几、左边几米，往左放；', '小几岁、少几下、左边几米，往左放；'),
      B('从跟他比的那个人开始数！', '记住，从跟他比的那个人，开始数！', { pitch: '+5Hz', pause: 0.5 })
    ],
    els: [
      node(960, 240, 640, '跟谁比，就从谁开始数', ORANGE, 0, { size: 54, glow: [2, '从跟'] }),
      line2(1100, 286, 1360, 386, [0, 0]), line2(820, 286, 560, 386, [1, 0]),
      node(1390, 432, 620, '大几、多几、右边几米', RED, [0, 0], { size: 50 }), node(530, 432, 620, '小几、少几、左边几米', BLUE, [1, 0], { size: 50 }),
      flowArrow(1390, 478, 560, [0, '往右']), flowArrow(530, 478, 560, [1, '往左']),
      node(1390, 610, 620, '往右几格 →', RED, [0, '往右'], { size: 56 }), node(530, 610, 620, '← 往左几格', BLUE, [1, '往左'], { size: 56 }),
      lbl(960, 760, '一样多，放在同一个点', GREY, [1, '往左', 0.5], { size: 50 })
    ]
  })

  /* ---------- 12 第二招 你来试 ---------- */
  var A12 = { x0: 640, y: 495, g: 108 }
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('四人跳绳：阳阳比芳芳多跳 4 下，', '你来试：四个人跳绳，阳阳比芳芳，多跳四下，', ASK),
      B('贝贝比芳芳少跳 2 下，阳阳比朵朵少跳 2 下。', '贝贝比芳芳，少跳两下，阳阳比朵朵，少跳两下。', ASK),
      B('最多的比最少的多跳几下？', '最多的，比最少的，多跳几下？', { rate: '-6%', pause: 5 }),
      B('先放芳芳；阳阳往右 4 格，贝贝往左 2 格；', '先放芳芳；阳阳，往右四格，贝贝，往左两格；'),
      B('阳阳比朵朵少，朵朵在阳阳右边 2 格；', '阳阳比朵朵少，朵朵就在，阳阳右边两格；', UP),
      B('两头一共 8 格，多跳 8 下，对了！', '两头，一共八格，多跳八下，对了！', HIT)
    ],
    els: cat(
      [cond(400, 235, 560, '阳阳比芳芳多跳 4 下', [0, '阳阳'], { size: 44 }), cond(990, 235, 560, '贝贝比芳芳少跳 2 下', [1, 0], { size: 44 }), cond(1580, 235, 560, '阳阳比朵朵少跳 2 下', [1, '阳阳'], { size: 44, glow: [4, 0] }),
        lbl(860, 322, '最多的比最少的多跳几下？', RED, [2, 0], { size: 50 }), slot('a12', 1640, 640, 140, [2, '几下']), think([2, '几下', 0.8], 'a12')],
      axis(A12.x0, A12.y, A12.g, -3, 7, '少', '多', [0, '跳绳']),
      pin(A12, '芳芳', 0, [3, '芳芳']), hop(A12, 0, 4, '多 4', RED, [3, '往右'], { h: 48 }), pin(A12, '阳阳', 4, [3, '往右'], { from: 0, glow: [4, '阳阳#2'] }),
      hop(A12, 0, -2, '少 2', BLUE, [3, '往左'], { h: 44 }), pin(A12, '贝贝', -2, [3, '往左'], { from: 0 }),
      hop(A12, 4, 6, '多 2', RED, [4, '右边'], { h: 44 }), pin(A12, '朵朵', 6, [4, '右边'], { from: 4 }),
      [svg(424, 700, 864, 40, '<path d="M8 20 H856 M28 6 L8 20 L28 34 M836 6 L856 20 L836 34" fill="none" stroke="' + GREEN + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>', [5, 0]), lbl(856, 768, '一共 8 格', GREEN, [5, '一共'], { size: 50 }),
        fill('a12', [5, '多跳'], '8'), stamp(1330, 810, '多跳 8 下', [5, '对了'], { size: 58 })]
    )
  })

  /* ---------- 13 挑战 ---------- */
  var O13 = ['丁丁', '田田', '牛牛', '燕燕', '贝贝']
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('五人比年龄。牛牛比燕燕大；', '五个人比年龄。牛牛比燕燕大；', ASK),
      B('田田没有丁丁大，但比牛牛大；', '田田没有丁丁大，但是，比牛牛大；', ASK),
      B('贝贝不如燕燕大。从大到小排一排！', '贝贝不如燕燕大。从大到小，排一排！', ASK),
      B('这次用哪一招？', '这次用哪一招？', { rate: '-6%', pause: 5 }),
      B('没说大几岁，只排顺序，用第一招！', '没说大几岁，只排顺序，用第一招！', UP),
      B('丁丁 > 田田，田田 > 牛牛，', '第二句拆开：丁丁大于田田，田田大于牛牛，'),
      B('牛牛 > 燕燕，燕燕 > 贝贝；', '再接上，牛牛大于燕燕，燕燕大于贝贝；'),
      B('丁丁最大，贝贝最小，对了！', '丁丁最大，贝贝最小，对了！', HIT)
    ],
    els: cat(
      [cond(560, 235, 700, '① 牛牛比燕燕大', [0, '牛牛'], { size: 48, glow: [6, 0] }), cond(560, 330, 700, '② 田田没有丁丁大，但比牛牛大', [1, 0], { size: 48, glow: [5, 0] }), cond(560, 425, 700, '③ 贝贝不如燕燕大', [2, 0], { size: 48, glow: [6, '燕燕#2'] }),
        lbl(1400, 280, '从大到小排一排', RED, [2, '从大'], { size: 56 }), lbl(1400, 380, '用哪一招？', RED, [3, '哪一招'], { size: 56, out: [4, '用第一'] }), node(1400, 385, 620, '第一招：连成一串', BLUE, [4, '用第一'], { size: 52 })],
      [think([3, '哪一招', 0.8], 'q13')],
      [slot('q13', 960, 600, 130, [3, '哪一招'])].map(function (e) { e.out = [5, 0]; return e }),
      O13.reduce(function (a, n, i) {
        var at = [[5, '丁丁'], [5, '田田'], [5, '牛牛'], [6, '燕燕'], [6, '贝贝']][i]
        return a.concat(who(n, 400 + i * 280, 600, 130, at, { fs: 46, glow: i === 0 ? [7, '丁丁'] : i === 4 ? [7, '贝贝'] : undefined })).concat(i ? [gt(260 + i * 280, 600, at)] : [])
      }, []),
      [lbl(400, 760, '最大', RED, [7, '丁丁'], { size: 52 }), lbl(1520, 760, '最小', BLUE, [7, '贝贝'], { size: 52 }), stamp(960, 800, '从大到小，排好了', [7, '对了'], { size: 58 })]
    )
  })

  /* ---------- 14 口诀（讲解页原文） ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      B('说法不同先统一，都说谁比谁更多；', '口诀：说法不同，先统一，都说，谁比谁更多；', { rate: '-15%' }),
      B('串成一串排好队，多几少几画条线，', '串成一串，排好队，多几少几，画条线，', { rate: '-15%' }),
      B('放好位置量两头。', '放好位置，量两头。', { rate: '-15%', pause: 0.6 })
    ],
    els: [
      { t: 'paper', x: 960, y: 500, w: 1500, h: 560, at: 0 },
      { t: 'chant', x: 960, y: 350, s: '说法不同先统一，都说谁比谁更多；', color: BLUE, size: 66, at: [0, '说法'] },
      { t: 'chant', x: 960, y: 500, s: '串成一串排好队，多几少几画条线，', color: RED, size: 66, at: 1 },
      { t: 'chant', x: 960, y: 650, s: '放好位置量两头。', color: GREEN, size: 66, at: 2 }
    ]
  })

  /* ---------- 15 结尾 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      B('两招都学会了！', '两招都学会了！', UP),
      B('想一想：五个人跳绳。阿普比田田少跳 3 下，', '想一想：五个人跳绳。阿普比田田，少跳三下，', ASK),
      B('牛牛和阿普跳得一样多，丁丁比田田多跳 3 下，', '牛牛和阿普，跳得一样多，丁丁比田田，多跳三下，', ASK),
      B('丁丁比宝宝少跳 4 下。', '丁丁比宝宝，少跳四下。', ASK),
      B('最多的比最少的多跳几下？', '跳得最多的，比最少的，多跳几下？', { rate: '-6%', pause: 1 }),
      B('快去练习纸上试试吧！', '快去练习纸上，试试吧！')
    ],
    els: mapEls(0, true).concat(MX.map(function (x) { return check(x + 275, 680, 0, { sfx: false }) })).concat([
      lbl(530, 745, '阿普比田田少 3 下', INK, [1, '阿普'], { size: 44, out: [5, 0] }), lbl(530, 805, '牛牛和阿普一样多', INK, [2, 0], { size: 44, out: [5, 0] }),
      lbl(1130, 745, '丁丁比田田多 3 下', INK, [2, '丁丁'], { size: 44, out: [5, 0] }), lbl(1130, 805, '丁丁比宝宝少 4 下', INK, [3, 0], { size: 44, out: [5, 0] }),
      lbl(830, 868, '最多的比最少的多跳几下？', RED, [4, 0], { size: 46, out: [5, 0] }),
      { t: 'tape', x: 960, y: 790, s: '快去练习纸上试试吧！', size: 50, at: [5, '练习纸'] }
    ])
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    e.movs.forEach(function (m, k) {
      if (k === n - 1) m.glow = [0, '学会', 0.3]
      if (k >= n) { m.dim = 0; e.sits[k].dim = 0 }
    })
    for (var k = 0; k < n; k++) e.push(check(MX[k] + 275, 680, k === n - 1 ? [0, '学会', 0.3] : 0, { sfx: k === n - 1 ? undefined : false }))
    var t = [
      ['第一招学会了！可要是问大几岁呢？', '第一招学会了！可要是问，大几岁呢？'],
      ['第二招也学会了！来个挑战！', '第二招也学会了！来个挑战！']
    ][n - 1]
    return { tag: '比较推理 | 学到哪了', beats: [B(t[0], t[1], { pitch: '+5Hz', pause: 0.4 })], els: e }
  }
  S.splice(13, 0, mapScene(2))
  S.splice(8, 0, mapScene(1))

  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 比较与代换 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 270, s: '比较推理', size: 130, at: 0 },
      { t: 'txt', x: 960, y: 420, s: '统一方向连成一串 · 画箭头线找位置', size: 56, color: RED, font: 'kl', at: 0 }
    ].concat(lineup(590, 0)).concat([lbl(960, 805, '「不如」「没有」「少几」，到底谁更多？', BLUE, 0, { size: 54 })])
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
