/* 一下 10 奇偶应用：开关和往返 · 讲解视频分镜 v1（method，两招；拆题笔记 docs/xes-2ji/10-奇偶应用开关和往返.md）
 * 开场直接进题（不提上一课、结尾不预告）。
 * 画法：上面一行次数卡片（偶数蓝、奇数红），下面一行画出那一次的样子（灯、车站、水洼），同色的一眼看出一样。
 * 先想一想：灯亮着，停电，牛牛按 2 下、田田按 3 下，来电亮不亮？第一招揭晓（5 下，不亮）。
 * 第一招 列表找规律：灯 0～5 下；原来不亮的灯按 5 下（亮）；车从东站开 11 趟（西站）；你来试 杯口朝下翻 4 + 5 + 6 = 15 次（朝上）。
 * 第二招 倒过来看次数：袋鼠回到左岸（偶数次）/ 到右岸（奇数次）；脱鞋穿鞋奇数次（在水里）；牛牛按 7 下、最后还亮（田田奇数下）；你来试 牛牛按 9 下、最后不亮（田田偶数下）。
 * 挑战：13 人运球从东边开始（西边，第一招）。
 * 口诀（讲解页原文）→ 地图全亮 → 拓展想一想（lesson.think，只问不答）→ 去练习纸。
 * 读音：奇 → 基、名词「数」→ 树、动词 → 蜀；倒过来 → 到过来；量词「只」→ 支。锚点关键词避开这几个字。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'

  function rd(s) {
    return s.replace(/没数清/g, '没蜀清').replace(/数/g, '树').replace(/奇/g, '基').replace(/倒过来/g, '到过来').replace(/三只/g, '三支').replace(/两只/g, '两支')
  }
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
    var html = '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="14" fill="#fffaf0" stroke="' + color + '" stroke-width="4"/>' +
      '<text x="' + w / 2 + '" y="' + (h / 2 + fs * 0.36) + '" font-family="KL" font-size="' + fs + '" text-anchor="middle" fill="' + INK + '">' + text.replace(/\d*0\d*/g, '<tspan font-family="Num" font-weight="600">$&</tspan>') + '</text>'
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

  /* ===== 数摆成一对一对的点：上下两行，列距 CG；最后一列只有一个就是落单（红） ===== */
  var CG = 54, DR = 19
  function dotH(c) { return '<circle cx="24" cy="24" r="' + DR + '" fill="' + c + '" stroke="' + INK + '" stroke-width="4"/>' }
  function pairs(x, y, n, at, o) { /* n 里面配成对的那些；(x, y) = 第一列上面那个点 */
    var a = []
    for (var i = 0; i < Math.floor(n / 2); i++) {
      a.push(svg(x + i * CG - 25, y - 25, 50, 104, '<rect x="2" y="2" width="46" height="100" rx="23" fill="#e6eff8" stroke="' + BLUE + '" stroke-width="3"/>' +
        '<circle cx="25" cy="26" r="17" fill="#8db8e2" stroke="' + INK + '" stroke-width="3.5"/><circle cx="25" cy="78" r="17" fill="#8db8e2" stroke="' + INK + '" stroke-width="3.5"/>', add(at, i * 0.06), o))
    }
    return a
  }
  function dot(x, y, at, o) { o = o || {}; return svg(x - 24, y - 24, 48, 48, dotH('#ee7468'), at, { anim: o.anim || 'pop', out: o.out, glow: o.glow, glow2: o.glow2, move: o.move }) }
  function lastX(x, n) { return x + Math.floor(n / 2) * CG }
  /* 数字卡片 */
  function cd(x, y, s, at, o) {
    o = o || {}
    var w = o.w || 100, h = o.h || 104, c = o.c || INK
    return svg(x - w / 2, y - h / 2, w, h, '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="14" fill="' + (o.bg || '#fffaf0') + '" stroke="' + c + '" stroke-width="4"/><text x="' + w / 2 + '" y="' + (h / 2 + (o.fs || 58) * 0.35) + '" font-family="Num" font-weight="700" font-size="' + (o.fs || 58) + '" text-anchor="middle" fill="' + c + '">' + s + '</text>',
      at, { anim: o.anim || 'pop', out: o.out, glow: o.glow, glow2: o.glow2, dim: o.dim, move: o.move })
  }
  function odd(x, y, s, at, o) { o = o || {}; o.c = RED; o.bg = '#fbe0dc'; return cd(x, y, s, at, o) }
  function even(x, y, s, at, o) { o = o || {}; o.c = BLUE; o.bg = '#e0ecf8'; return cd(x, y, s, at, o) }
  function kl(s, p) { return '<span style="font-size:' + (p || 62) + '%;font-family:KL;font-weight:400">' + s + '</span>' }
  function kid(x, y, k, at, size) { return { t: 'item', k: k, x: x, y: y, size: size || 100, at: at, overlapOk: true } }
  var UP = { pitch: '+5Hz' }, ASK = { rate: '-6%' }
  var S = []
  function P(d, fill, sw) { return '<path d="' + d + '" fill="' + (fill || 'none') + '" stroke="' + INK + '" stroke-width="' + (sw || 5) + '" stroke-linejoin="round" stroke-linecap="round"/>' }
  /* 按中心和高度摆一张 vw×vh 的小画 */
  function pic(vw, vh, html, x, y, h, at, o) {
    var w = h * vw / vh
    return svg(x - w / 2, y - h / 2, w, h, '<svg viewBox="0 0 ' + vw + ' ' + vh + '" width="' + w + '" height="' + h + '" overflow="visible">' + html + '</svg>', at, Object.assign({ anim: 'pop' }, o))
  }
  /* ===== 吊灯：on 亮 / 不亮 ===== */
  function lamp(on, x, y, h, at, o) {
    var s = '<path d="M80 0 V34" stroke="' + INK + '" stroke-width="5"/>'
    if (on) {
      s += '<circle cx="80" cy="98" r="60" fill="#ffe27a" opacity="0.45"/>'
      ;[[12, 78, 0, 72], [10, 122, 0, 130], [148, 78, 160, 72], [150, 122, 160, 130], [42, 158, 34, 170], [118, 158, 126, 170], [80, 166, 80, 180]].forEach(function (r) { s += '<path d="M' + r[0] + ' ' + r[1] + ' L' + r[2] + ' ' + r[3] + '" stroke="#e8a21c" stroke-width="6" stroke-linecap="round"/>' })
    }
    s += P('M62 60 C62 72 42 80 42 104 A38 38 0 0 0 118 104 C118 80 98 72 98 60 Z', on ? '#ffd23e' : '#b9b3aa') +
      '<rect x="60" y="32" width="40" height="30" rx="5" fill="#8d8377" stroke="' + INK + '" stroke-width="5"/>' +
      P('M66 112 L73 92 L80 108 L87 92 L94 112', 'none', 4)
    if (on) s += '<ellipse cx="60" cy="100" rx="6" ry="11" fill="#fff" opacity="0.6"/>'
    return pic(160, 184, s, x, y, h, at, o)
  }
  /* ===== 杯子：up 杯口朝上 / 朝下 ===== */
  function cup(up, x, y, h, at, o) {
    var s = up
      ? P('M18 24 L32 128 Q70 142 108 128 L122 24 Z', '#bfe0ee') + '<ellipse cx="70" cy="24" rx="52" ry="14" fill="#8fbfd4" stroke="' + INK + '" stroke-width="5"/>' + P('M25 76 Q70 92 115 76', 'none', 4)
      : P('M32 18 Q70 6 108 18 L122 122 Q70 144 18 122 Z', '#bfe0ee') + P('M25 72 Q70 88 115 72', 'none', 4) + P('M18 122 Q70 144 122 122', 'none', 9)
    return pic(140, 148, s, x, y, h, at, o)
  }
  /* ===== 小汽车（朝右；l 朝左） ===== */
  function car(l, x, y, h, at, o) {
    var s = '<g' + (l ? ' transform="translate(240 0) scale(-1 1)"' : '') + '>' +
      P('M14 92 V66 Q14 56 28 54 L58 50 L82 18 Q86 12 96 12 H146 Q156 12 162 20 L184 50 L214 56 Q228 60 228 74 V92 Z', '#ee7468') +
      P('M74 50 L94 24 H116 V50 Z', '#d5ebf7', 4) + P('M126 50 V24 H146 L166 50 Z', '#d5ebf7', 4) +
      '<circle cx="64" cy="94" r="20" fill="#5a5148" stroke="' + INK + '" stroke-width="5"/><circle cx="64" cy="94" r="7" fill="#e9dfcf"/><circle cx="180" cy="94" r="20" fill="#5a5148" stroke="' + INK + '" stroke-width="5"/><circle cx="180" cy="94" r="7" fill="#e9dfcf"/><circle cx="220" cy="70" r="6" fill="#ffe27a" stroke="' + INK + '" stroke-width="3"/></g>'
    return pic(240, 120, s, x, y, h, at, o)
  }
  /* ===== 小袋鼠（朝右；l 朝左） ===== */
  function roo(l, x, y, h, at, o) {
    var c = '#d99a5b', s = '<g' + (l ? ' transform="translate(200 0) scale(-1 1)"' : '') + '>' +
      P('M66 150 C44 168 22 170 6 158 C24 158 42 144 54 122 Z', c) +
      P('M108 14 C100 -2 110 -2 118 18 Z', c, 4) + P('M126 14 C126 -4 138 -2 134 20 Z', c, 4) +
      P('M106 66 C76 78 48 104 50 138 C52 164 82 172 104 162 C126 150 132 116 132 72 Z', c) +
      '<path d="M112 100 C98 112 92 136 104 152 C120 144 126 122 126 98 Z" fill="#f3d6ad"/>' +
      P('M98 122 Q112 132 126 120', 'none', 4) +
      P('M104 40 C102 22 120 12 136 20 C146 26 164 34 166 44 C166 54 148 56 138 56 C136 66 134 72 132 84', c) + '<path d="M104 40 C106 52 108 62 103 76 L107 100 L130 98 L134 66 Z" fill="' + c + '"/>' + P('M104 40 C106 52 107 60 101 70 M138 56 C135 66 133 74 132 84', 'none') +
      P('M62 128 C72 108 104 116 104 142 C104 158 96 166 88 170 H128 Q138 172 136 180 H70 Q58 178 64 168 C54 156 56 140 62 128 Z', c) +
      P('M122 86 C136 92 144 98 150 108 C142 112 130 106 120 102', c, 4) +
      '<circle cx="134" cy="36" r="4.5" fill="' + INK + '"/><circle cx="163" cy="43" r="4.5" fill="' + INK + '"/></g>'
    return pic(200, 186, s, x, y, h, at, o)
  }
  /* 牌子 */
  function sign(x, y, s, color, at, o) { return node(x, y, 170, s, color, at, Object.assign({ size: 46 }, o)) }
  /* 鞋 */
  function shoes(x, y, h, at, o) {
    var one = 'M10 12 H40 V34 C54 40 84 42 86 60 V70 H10 Z'
    return pic(150, 86, '<g transform="translate(46 0)">' + P(one, '#6ba3dd') + P('M10 62 H86', 'none', 4) + '</g><g transform="translate(0 10)">' + P(one, '#8db8e2') + P('M10 62 H86 M42 40 L50 32 M54 44 L61 36', 'none', 4) + '</g>', x, y, h, at, o)
  }
  /* 0 次、1 次、2 次……一列一列的表：上面次数卡片，下面 st(i, x, at) 画样子
   * t(i) 第 i 列出现的时间；G = { x0, g, y } */
  function tbl(G, n, t, st, o) {
    var a = []
    for (var i = 0; i < n; i++) {
      var x = G.x0 + i * G.g, oo = Object.assign({ w: 88, h: 88, fs: 52 }, o ? o(i) : {})
      a.push((i % 2 ? odd : even)(x, G.y, i, t(i), oo))
      a = a.concat(st(i, x, add(t(i), 0.12)))
    }
    return a
  }

  /* ---------- 0 开场 ---------- */
  function row0(y, at) {
    return [lamp(true, 330, y, 230, at), lamp(false, 530, y, 230, add(at, 0.15)), cup(true, 770, y + 20, 160, add(at, 0.3)), cup(false, 970, y + 20, 160, add(at, 0.45)), car(false, 1230, y + 30, 130, add(at, 0.6)), roo(true, 1540, y, 220, add(at, 0.75))]
  }
  S.push({
    tag: null,
    beats: [
      B('小朋友，你好！', '小朋友，你好！', UP),
      B('今天学奇偶应用：开关和往返！', '今天，我们用奇数和偶数，来看开关和往返！')
    ],
    els: [
      { t: 'txt', x: 960, y: 200, s: '奥数 · 数与计算', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 350, s: '奇偶应用：开关和往返', size: 108, at: [0, 0.2] }
    ].concat(row0(650, [0, 0.5]))
  })

  /* ---------- 1 先想一想 ---------- */
  S.push({
    tag: '先想一想',
    beats: [
      B('灯亮着，突然停电了！', '灯亮着，突然，停电了！', UP),
      B('牛牛按了 2 下开关，田田又按了 3 下。', '牛牛按了两下开关，田田又按了三下。', ASK),
      B('来电以后，灯亮不亮？', '来电以后，灯亮不亮？', { rate: '-6%', pause: 0.8 })
    ],
    els: [
      lamp(true, 430, 370, 340, 0, { out: [0, '停电'] }), lamp(false, 430, 370, 340, [0, '停电'], { anim: 'fade' }),
      lbl(430, 610, '停电了！', GREY, [0, '停电'], { size: 58 }),
      kid(830, 330, 'kid0', [1, 0], 150), lbl(830, 440, '牛牛', GREY, [1, 0], { size: 44 }), node(1130, 330, 300, '按 2 下', BLUE, [1, '两下'], { size: 60 }),
      kid(830, 580, 'kid1', [1, '田田'], 150), lbl(830, 690, '田田', GREY, [1, '田田'], { size: 44 }), node(1130, 580, 300, '按 3 下', RED, [1, '三下'], { size: 60 }),
      lbl(1540, 370, '亮不亮？', RED, [2, '亮不亮'], { size: 64 }), { t: 'slot', id: 'q1', x: 1540, y: 530, size: 170, at: [2, '亮不亮'] }
    ]
  })

  /* ---------- 2 知识地图 ---------- */
  var MX = [530, 1390], MC = [BLUE, RED]
  var SIT = ['知道次数，问样子', '知道样子，问次数'], MOV = ['① 列表找规律', '② 倒过来看次数']
  function mapEls(at, lit) {
    var e = [node(960, 230, 640, '来回只有两个样', INK, at, { size: 54 })], sits = [], movs = []
    var kw = [[1, 0], [2, 0]], kw2 = [[1, '列表'], [2, '过来']]
    for (var i = 0; i < 2; i++) {
      var a = lit ? at : kw[i], b = lit ? at : kw2[i]
      e.push(line2(i ? 1080 : 840, 275, MX[i], 377, a))
      var sn = node(MX[i], 420, 620, SIT[i], MC[i], a, { size: 54 }); sits.push(sn); e.push(sn)
      e.push(flowArrow(MX[i], 468, 552, b))
      var mn = node(MX[i], 605, 620, MOV[i], MC[i], b, { size: 56 }); movs.push(mn); e.push(mn)
    }
    e.sits = sits; e.movs = movs
    return e
  }
  S.push({
    tag: '今天学什么',
    beats: [
      B('这种事，来来回回，只有两个样！', '这种事，来来回回，只有两个样！'),
      B('知道次数，问样子：列表找规律；', '知道次数，问样子：列表找规律；'),
      B('知道样子，问次数：倒过来看次数。', '知道样子，问次数：倒过来看次数。', { pause: 0.4 })
    ],
    els: mapEls(0, false).concat([lamp(true, 420, 790, 170, [0, 0.3]), { t: 'harrow', x1: 520, x2: 620, y: 750, s: '', color: GREY, at: [0, 0.3] }, lamp(false, 720, 790, 170, [0, 0.3]), cup(true, 1200, 790, 130, [0, '来来']), { t: 'harrow', x1: 1300, x2: 1400, y: 750, s: '', color: GREY, at: [0, '来来'] }, cup(false, 1500, 790, 130, [0, '来来'])])
  })

  /* ---------- 3 第一招：灯的表 ---------- */
  var LT = ['零下', '一下', '两下', '三下', '四下']
  function lampSt(flip, o) { /* flip：原来不亮 */
    return function (i, x, at) {
      var on = (i % 2 === 0) !== !!flip, oo = o ? o(i) : {}
      return [lamp(on, x, 470, 210, at, oo), lbl(x, 620, on ? '亮' : '不亮', on ? ORANGE : GREY, at, Object.assign({ size: 56 }, oo))]
    }
  }
  var GL = { x0: 500, g: 220, y: 280 }
  S.push({
    tag: '第一招 | 列表找规律',
    beats: [
      B('第一招：列表找规律！', '第一招：列表找规律！', UP),
      B('按 0 下，就是原来的样子：亮；', '按零下，就是原来的样子：亮；'),
      B('1 下，不亮；2 下，又亮了；', '一下，不亮；两下，又亮了；'),
      B('3 下，不亮；4 下，又亮了。', '三下，不亮；四下，又亮了。'),
      B('0、2、4，偶数下，都和原来一样；', '看！零、二、四，偶数下，都和原来一样；'),
      B('1、3，奇数下，就反过来！', '一、三，奇数下，就反过来！', { pitch: '+5Hz', pause: 0.6 })
    ],
    els: [lbl(280, 280, '按几下', INK, [0, '列表'], { size: 50 }), lbl(280, 470, '灯', INK, [0, '列表'], { size: 50 })]
      .concat(tbl(GL, 5, function (i) { return [[1, '零下'], [2, '一下'], [2, '两下'], [3, '三下'], [3, '四下']][i] }, lampSt(false, function (i) { return { glow: i % 2 ? [5, i === 1 ? '一' : '三'] : [4, ['零', 0, '二', 0, '四'][i]] } })))
      .concat([num(1580, 280, '…', GREY, [3, '四下', 0.6], 64), num(1580, 470, '…', GREY, [3, '四下', 0.6], 64),
        node(590, 780, 600, '偶数下 → 和原来一样', BLUE, [4, '和原来'], { size: 54 }), node(1290, 780, 520, '奇数下 → 反过来', RED, [5, '反过来'], { size: 54 })])
  })

  /* ---------- 4 第一招：停电的灯揭晓 ---------- */
  S.push({
    tag: '第一招 | 停电的灯',
    beats: [
      B('停电那盏灯，要一个人一个人算吗？', '停电那盏灯，要一个人一个人算吗？', ASK),
      B('不用！合起来：2 + 3 = 5 下；', '不用！合起来：二加三，等于五下；'),
      B('5 是奇数，和按 1 下一样：不亮！', '五是奇数，和按一下，一样：不亮！', { pitch: '+5Hz', pause: 0.9 })
    ],
    els: [
      kid(400, 320, 'kid0', 0, 120), node(640, 320, 260, '按 2 下', BLUE, 0, { size: 54 }), kid(400, 500, 'kid1', 0, 120), node(640, 500, 260, '按 3 下', RED, 0, { size: 54 }),
      num(1110, 340, '2 + 3 = 5', INK, [1, '二加'], 100), odd(1110, 510, 5, [2, '五'], { w: 130, h: 130, fs: 80 }), lbl(1270, 510, '奇数', RED, [2, '是'], { size: 60 }),
      lamp(true, 1580, 400, 300, 0, { out: [2, '不亮'] }), lamp(false, 1580, 400, 300, [2, '不亮'], { anim: 'fade' }), lbl(1580, 600, '原来亮', GREY, 0, { size: 46, out: [2, '不亮'] }),
      node(700, 740, 760, '奇数下 → 和 1 下一样，反过来', RED, [2, '和按'], { size: 50 }), stamp(1400, 740, '来电以后，不亮', [2, '不亮'], { size: 60 })
    ]
  })

  /* ---------- 5 第一招：小心，原来不亮 ---------- */
  S.push({
    tag: '第一招 | 小心原来的样子',
    beats: [
      B('小心！要是灯原来就不亮呢？', '小心！要是这盏灯，原来就不亮呢？', UP),
      B('0 下，不亮；1 下，才亮；', '零下，不亮；一下，才亮；'),
      B('也按 5 下，和 1 下一样，这回是亮的！', '也按五下，和一下，一样，这回，是亮的！', { pitch: '+5Hz', pause: 0.8 }),
      B('所以先看清：原来是什么样！', '所以，先看清，原来是什么样！', { pause: 0.4 })
    ],
    els: [lbl(280, 280, '按几下', INK, [0, 0], { size: 50 }), lbl(280, 470, '灯', INK, [0, 0], { size: 50 })]
      .concat(tbl({ x0: 500, g: 200, y: 280 }, 6, function (i) { return i === 0 ? [0, '原来'] : i === 1 ? [1, '一下'] : i < 5 ? [1, '才亮', 0.1 + i * 0.2] : [2, '五下'] },
        lampSt(true, function (i) { return i === 0 ? { glow: [1, '零下'], glow2: [3, '原来'] } : i === 1 ? { glow: [2, '一下'] } : i === 5 ? { glow: [2, '亮的'] } : {} })))
      .concat([svg(410, 205, 180, 460, '<rect x="4" y="4" width="172" height="452" rx="22" fill="none" stroke="' + ORANGE + '" stroke-width="6" stroke-dasharray="16 11"/>', [3, '先看'], { anim: 'fade' }),
        lbl(620, 780, '先看清「原来」是什么样', ORANGE, [3, '先看'], { size: 58 }), stamp(1410, 780, '按 5 下，亮了！', [2, '亮的'], { size: 56 })])
  })

  /* ---------- 6 第一招：车来回开 ---------- */
  var WX = 560, EX = 1360
  function road(y, at) {
    return svg(400, y, 1120, 40, '<rect x="2" y="2" width="1116" height="36" rx="16" fill="#cfc7ba" stroke="' + INK + '" stroke-width="4"/><path d="M30 20 H1090" stroke="#fffaf0" stroke-width="5" stroke-dasharray="34 24"/>', at)
  }
  function carAt(side, at, out, from, l) { /* side 0 东站（右）1 西站（左）；from = 出发时间就从对面开过来 */
    var x = side ? WX : EX, o = { out: out, anim: 'fade' }
    if (from) { o.move = [from, side ? EX - WX : WX - EX, 0]; o.anim = 'none' }
    var e = car(!!side || l, x, 400, 130, at, o); e.outDur = 0.01; return e
  }
  S.push({
    tag: '第一招 | 来回开车',
    beats: [
      B('一辆车从东站出发，开到西站，算一趟；', '一辆车从东站出发，开到西站，算一趟；'),
      B('开回来，又算一趟。开 11 趟，车在哪？', '开回来，又算一趟。开了十一趟，车在哪？', { rate: '-6%', pause: 0.5 }),
      B('列表：0 趟在东站，1 趟在西站，', '列表：零趟，在东站；一趟，在西站；'),
      B('2 趟，又回到东站……', '两趟，又回到东站……'),
      B('11 是奇数，和 1 趟一样：在西站！', '十一是奇数，和一趟，一样：在西站！', { pitch: '+5Hz', pause: 1 })
    ],
    els: [
      road(460, 0), sign(WX, 285, '西站', BLUE, 0, { glow: [4, '西站'] }), sign(EX, 285, '东站', ORANGE, 0),
      carAt(0, 0, [0, '开到'], undefined, true), carAt(1, [0, '开到'], [1, 0], [0, '开到']), carAt(0, [1, 0], [2, '一趟'], [1, 0]),
      carAt(1, [2, '一趟'], [3, 0], [2, '一趟']), carAt(0, [3, 0], [4, '西站'], [3, 0]), carAt(1, [4, '西站'], undefined, [4, '西站']),
      lbl(960, 285, '开 11 趟，在哪？', RED, [1, '十一'], { size: 54 })
    ].concat([0, 1, 2, 3].map(function (i) {
      var t = [[2, '零趟'], [2, '一趟'], [3, '两趟'], [3, '回到', 0.6]][i]
      return (i % 2 ? odd : even)(420 + i * 190, 610, i, t, { w: 88, h: 88, fs: 52, glow: i === 1 ? [4, '一趟'] : undefined })
    })).concat([0, 1, 2, 3].map(function (i) {
      var t = [[2, '零趟', 0.3], [2, '一趟', 0.3], [3, '两趟', 0.3], [3, '回到', 0.8]][i]
      return lbl(420 + i * 190, 700, i % 2 ? '西站' : '东站', i % 2 ? BLUE : ORANGE, t, { size: 50 })
    })).concat([num(1150, 610, '…', GREY, [3, '回到', 1], 60), odd(1280, 610, 11, [4, '十一'], { w: 96, h: 88, fs: 52, glow: [4, '十一'] }), lbl(1280, 700, '西站', BLUE, [4, '西站'], { size: 50 }), lbl(1430, 610, '奇数', RED, [4, '是'], { size: 54 }),
      stamp(960, 825, '在西站', [4, '西站'], { size: 60 })])
  })

  /* ---------- 7 第一招：往哪边走 ---------- */
  S.push({
    tag: '第一招 | 往哪边走',
    beats: [
      B('先看原来的样子，再看一共几次：', '先看原来的样子，再看一共几次：'),
      B('偶数次，和原来一样；奇数次，就反过来。', '偶数次，和原来一样；奇数次，就反过来。', { pause: 0.5 })
    ],
    els: [
      node(960, 240, 620, '原来是什么样？', ORANGE, 0, { size: 56 }), flowArrow(960, 288, 368, [0, '再看']),
      node(960, 415, 620, '合起来一共几次？', INK, [0, '再看'], { size: 56 }),
      line2(820, 462, 560, 550, [1, 0]), line2(1100, 462, 1360, 550, [1, '次', 0.9]),
      node(530, 597, 460, '偶数次', BLUE, [1, 0], { size: 56 }), node(1390, 597, 460, '奇数次', RED, [1, '一样', 0.5], { size: 56 }),
      flowArrow(530, 645, 725, [1, '和原来']), flowArrow(1390, 645, 725, [1, '反过来']),
      node(530, 773, 460, '和原来一样', BLUE, [1, '和原来'], { size: 56 }), node(1390, 773, 460, '反过来', RED, [1, '反过来'], { size: 56 })
    ]
  })

  /* ---------- 8 第一招 你来试：杯子 ---------- */
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('你来试：一只杯子，一开始杯口朝下。', '你来试：一个杯子，一开始，杯口朝下。', ASK),
      B('牛牛翻 4 次，田田 5 次，丁丁 6 次。', '牛牛翻了四次，田田五次，丁丁六次。', ASK),
      B('最后杯口朝上，还是朝下？', '最后，杯口朝上，还是朝下？', { rate: '-6%', pause: 5 }),
      B('合起来：4 + 5 + 6 = 15，是奇数；', '合起来：四加五加六，等于十五，是奇数；'),
      B('原来朝下，反过来，就是朝上，对了！', '原来朝下，反过来，就是朝上，对了！', { pitch: '+5Hz', pause: 1 })
    ],
    els: [
      cup(false, 400, 370, 220, [0, '一个'], { glow: [4, '原来'] }), lbl(400, 530, '一开始：朝下', INK, [0, '朝下'], { size: 50 })
    ].concat([['牛牛', 4], ['田田', 5], ['丁丁', 6]].map(function (k, i) { return kid(760 + i * 230, 290, ['kid0', 'kid1', 'kid2'][i], [1, k[0]], 120) }))
      .concat([['牛牛', '4', '四次'], ['田田', '5', '五次'], ['丁丁', '6', '六次']].map(function (k, i) { return node(760 + i * 230, 430, 200, '翻 ' + k[1] + ' 次', i === 1 ? RED : BLUE, [1, k[2]], { size: 48 }) }))
      .concat([
        lbl(1560, 285, '朝上还是朝下？', RED, [2, '朝上'], { size: 48 }), { t: 'slot', id: 'a8', x: 1560, y: 430, size: 170, at: [2, '朝上'] },
        { t: 'think', x: 960, y: 790, at: [2, '还是', 1], from: 5, pulse: 'a8' },
        num(990, 590, '4 + 5 + 6 = 15', INK, [3, '四加'], 76), node(560, 760, 560, '奇数次 → 反过来', RED, [3, '是'], { size: 54 }),
        fill('a8', [4, '朝上'], kl('朝上', 60)), cup(true, 960, 755, 150, [4, '朝上']), stamp(1360, 760, '杯口朝上', [4, '对了'], { size: 60 })
      ])
  })

  /* ---------- 9 第二招：袋鼠过河 ---------- */
  var LX = 520, RX = 1400
  function river(y, at) {
    return svg(360, y, 1200, 130, '<rect x="300" y="26" width="600" height="100" fill="#b7dcf0"/><path d="M340 56 q25 -16 50 0 t50 0 M520 90 q25 -16 50 0 t50 0 M700 52 q25 -16 50 0 t50 0" fill="none" stroke="#6fb0d3" stroke-width="5" stroke-linecap="round"/>' +
      P('M4 126 V30 Q4 12 24 12 H280 Q312 14 316 126 Z', '#b5d99a') + P('M1196 126 V30 Q1196 12 1176 12 H920 Q888 14 884 126 Z', '#b5d99a'), at)
  }
  function rooAt(side, at, out, from) { /* side 0 左岸 1 右岸 */
    var x = side ? RX : LX, o = { out: out, anim: 'fade' }
    if (from) { o.move = [from, side ? LX - RX : RX - LX, 0]; o.anim = 'none' }
    var e = roo(!side && !!from, x, 325, 170, at, o); e.outDur = 0.01; return e
  }
  var RT = [[3, 0], [3, 0.2], [3, 0.4], [3, 0.6], [3, 0.8]]
  S.push({
    tag: '第二招 | 倒过来看次数',
    beats: [
      B('小袋鼠从左岸出发，跳来跳去，又回到左岸。', '小袋鼠从左岸出发，跳来，跳去，又回到了左岸。', ASK),
      B('没数清几次，能知道是奇是偶吗？', '没数清跳了几次，能知道，是奇数还是偶数吗？', { rate: '-6%', pause: 0.6 }),
      B('第二招：倒过来看次数！', '第二招：倒过来看次数！', UP),
      B('看表：在左岸的，是 0、2、4，偶数次；', '看表：在左岸的，是零、二、四，都是偶数次；'),
      B('回到左岸，和原来一样，是偶数次！', '回到左岸，和原来一样，就是偶数次！', { pitch: '+5Hz', pause: 0.8 }),
      B('要是到了右岸，不一样，就是奇数次！', '要是到了右岸，和原来不一样，就是奇数次！', { pause: 0.6 })
    ],
    els: [
      river(400, 0), lbl(LX, 485, '左岸', INK, 0, { size: 46, glow: [0, '左岸#2'] }), lbl(RX, 485, '右岸', INK, 0, { size: 46, glow: [5, '右岸'] }),
      rooAt(0, 0, [0, '跳来']), rooAt(1, [0, '跳来'], [0, '跳去'], [0, '跳来']), rooAt(0, [0, '跳去'], [0, '跳去', 0.75], [0, '跳去']),
      rooAt(1, [0, '跳去', 0.75], [0, '左岸#2'], [0, '跳去', 0.75]), rooAt(0, [0, '左岸#2'], [5, '右岸'], [0, '左岸#2']), rooAt(1, [5, '右岸'], undefined, [5, '右岸']),
      lbl(960, 300, '跳了几次？', RED, [1, 0], { size: 60, out: [4, '就是'] }),
      lbl(960, 300, '偶数次', BLUE, [4, '就是', 0.2], { size: 70, out: [5, 0] }), lbl(960, 300, '奇数次', RED, [5, '就是'], { size: 70 })
    ].concat(tbl({ x0: 420, g: 150, y: 620 }, 5, function (i) { return RT[i] }, function (i, x, at) { return [lbl(x, 710, i % 2 ? '右岸' : '左岸', i % 2 ? RED : BLUE, at, { size: 46, glow: i % 2 ? [5, '到了'] : [3, ['零', 0, '二', 0, '四'][i]] })] },
      function (i) { return i % 2 ? { glow: [5, '到了'] } : { glow: [3, ['零', 0, '二', 0, '四'][i]] } }))
      .concat([node(1430, 640, 580, '和原来一样 → 偶数次', BLUE, [4, '和原来'], { size: 50 }), node(1430, 780, 580, '和原来不同 → 奇数次', RED, [5, '和原来'], { size: 50 })])
  })

  /* ---------- 10 第二招：脱鞋穿鞋 ---------- */
  var SX = [470, 960, 1450]
  function puddle(x, y, at, o) { return svg(x - 130, y - 32, 260, 70, '<ellipse cx="130" cy="35" rx="124" ry="30" fill="#b7dcf0" stroke="' + INK + '" stroke-width="4"/><path d="M60 34 q18 -10 36 0 t36 0 M130 46 q16 -9 32 0 t32 0" fill="none" stroke="#6fb0d3" stroke-width="4" stroke-linecap="round"/>', at, o) }
  S.push({
    tag: '第二招 | 脱鞋穿鞋',
    beats: [
      B('田田到了水洼就脱鞋，过了水洼又穿上。', '田田到了水洼，就脱鞋；过了水洼，又穿上。'),
      B('加起来是奇数次，这时她在水里吗？', '脱鞋、穿鞋，加起来是奇数次，这时，她在水里吗？', { rate: '-6%', pause: 0.5 }),
      B('0 次，在路上；1 次，脱了鞋，在水里；', '零次，在路上；一次，脱了鞋，在水里；'),
      B('2 次，穿上鞋，又在路上。', '两次，穿上鞋，又在路上。'),
      B('奇数次，和 1 次一样：在水里！', '奇数次，和一次，一样：在水里！', { pitch: '+5Hz', pause: 0.8 })
    ],
    els: [
      puddle(960, 480, 0),
      kid(470, 390, 'kid1', 0, 150), kid(960, 390, 'kid1', [0, '脱鞋'], 150), kid(1450, 390, 'kid1', [0, '过了'], 150),
      shoes(470, 505, 60, 0), shoes(1175, 450, 60, [0, '脱鞋']), shoes(1450, 505, 60, [0, '穿上']),
      { t: 'harrow', x1: 600, x2: 800, y: 345, s: '脱鞋', color: RED, at: [0, '脱鞋'] }, { t: 'harrow', x1: 1090, x2: 1320, y: 345, s: '穿鞋', color: BLUE, at: [0, '穿上'] },
      even(470, 620, 0, [2, '零次'], { w: 88, h: 88, fs: 52 }), odd(960, 620, 1, [2, '一次'], { w: 88, h: 88, fs: 52, glow: [4, '一次'] }), even(1450, 620, 2, [3, '两次'], { w: 88, h: 88, fs: 52 }),
      lbl(470, 710, '在路上', BLUE, [2, '路上'], { size: 52 }), lbl(960, 710, '在水里', RED, [2, '水里'], { size: 52, glow: [4, '水里'] }), lbl(1450, 710, '在路上', BLUE, [3, '路上'], { size: 52 }),
      lbl(640, 825, '奇数次，在水里吗？', RED, [1, '加起来'], { size: 54 }), stamp(1240, 825, '在水里', [4, '水里'], { size: 58 })
    ]
  })

  /* ---------- 11 第二招：知道一部分 ---------- */
  function half(n, x, y, at, o) { /* n 摆成一对一对；奇数带落单红点 */
    var a = pairs(x, y, n, at)
    if (n % 2) a.push(dot(lastX(x, n), y, at, o))
    return a
  }
  S.push({
    tag: '第二招 | 两个人按',
    beats: [
      B('灯原来亮着。牛牛按 7 下，田田也按了几下，', '灯，原来亮着。牛牛按了七下，田田也按了几下，', ASK),
      B('灯还是亮的。田田按了奇数下，还是偶数下？', '灯，还是亮的。田田按了奇数下，还是偶数下？', { rate: '-6%', pause: 0.6 }),
      B('还是亮，和原来一样：一共是偶数下；', '还是亮，和原来一样：一共，是偶数下；'),
      B('可牛牛的 7 下，有一个落单，', '可牛牛的七下，有一个落单，'),
      B('田田也要有一个落单，才配成对：奇数下！', '田田也要有一个落单，才能配成对：是奇数下！', { pitch: '+5Hz', pause: 1 })
    ],
    els: [
      lamp(true, 330, 360, 220, 0), lbl(330, 510, '原来', GREY, 0, { size: 46 }), lamp(true, 1620, 360, 220, [1, '亮的']), lbl(1620, 510, '最后', GREY, [1, '亮的'], { size: 46 }),
      kid(560, 290, 'kid0', [0, '牛牛'], 110), lbl(690, 290, '牛牛', INK, [0, '牛牛'], { size: 46 }), node(850, 290, 180, '7 下', RED, [0, '七下'], { size: 52 }),
      kid(560, 460, 'kid1', [0, '田田'], 110), lbl(690, 460, '田田', INK, [0, '田田'], { size: 46 }), node(850, 460, 180, '? 下', INK, [0, '几下'], { size: 52, out: [4, '是'] }), node(868, 460, 220, '奇数下', RED, [4, '是'], { size: 52, glow: [4, '是'] }),
      node(1230, 640, 620, '和原来一样 → 一共偶数下', BLUE, [2, '一共'], { size: 50 }),
      dot(lastX(1050, 7), 460, [4, '落单'], { glow: [4, '落单'] }),
      svg(lastX(1050, 7) - 36, 226, 72, 272, '<rect x="4" y="4" width="64" height="264" rx="32" fill="none" stroke="' + GREEN + '" stroke-width="6"/>', [4, '配成'], { anim: 'pop' })
    ].concat(half(7, 1050, 264, [0, '七下', 0.2], { glow: [3, '落单'] })).concat([
      lbl(1330, 262, '落单', RED, [3, '落单'], { size: 46 }), lbl(1345, 460, '也落单', RED, [4, '落单'], { size: 46 }), lbl(1340, 362, '一对', GREEN, [4, '配成'], { size: 46 }),
      num(620, 640, '7 + ? = 偶数', INK, [3, 0], 64), stamp(960, 800, '田田按了奇数下', [4, '是', 0.2], { size: 58 })
    ])
  })

  /* ---------- 13 第二招 你来试 ---------- */
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('你来试：灯原来亮着，牛牛按了 9 下，', '你来试：灯，原来亮着。牛牛按了九下，', ASK),
      B('田田也按了几下，灯不亮了。', '田田也按了几下，灯，不亮了。', ASK),
      B('田田按了奇数下，还是偶数下？', '田田按了奇数下，还是偶数下？', { rate: '-6%', pause: 5 }),
      B('不亮，和原来不一样：一共是奇数下；', '不亮，和原来不一样：一共，是奇数下；'),
      B('9 已经有一个落单，田田就没有落单：', '九，已经有一个落单，田田就没有落单：'),
      B('是偶数下，对了！', '是偶数下，对了！', { pitch: '+5Hz', pause: 1 })
    ],
    els: [
      lamp(true, 330, 360, 220, 0), lbl(330, 510, '原来', GREY, 0, { size: 46 }), lamp(false, 1620, 360, 220, [1, '不亮']), lbl(1620, 510, '最后', GREY, [1, '不亮'], { size: 46 }),
      kid(560, 290, 'kid0', [0, '牛牛'], 110), lbl(690, 290, '牛牛', INK, [0, '牛牛'], { size: 46 }), node(850, 290, 180, '9 下', RED, [0, '九下'], { size: 52 }),
      kid(560, 470, 'kid1', [1, '田田'], 110), lbl(690, 470, '田田', INK, [1, '田田'], { size: 46 }), { t: 'slot', id: 'a13', x: 870, y: 470, size: 140, at: [1, '几下'] },
      lbl(1200, 470, '奇数下还是偶数下？', RED, [2, 0], { size: 48, out: [3, 0] }),
      { t: 'think', x: 960, y: 790, at: [2, '还是', 1], from: 5, pulse: 'a13' },
      node(1190, 640, 660, '和原来不一样 → 一共奇数下', RED, [3, '一共'], { size: 48 }), num(560, 640, '9 + ? = 奇数', INK, [4, 0], 64),
      lbl(1400, 262, '落单', RED, [4, '落单'], { size: 46 }), lbl(1190, 470, '没有落单', BLUE, [4, '没有'], { size: 50 }),
      fill('a13', [5, '是'], kl('偶数', 60)), stamp(960, 800, '田田按了偶数下', [5, '对了'], { size: 58 })
    ].concat(half(9, 1040, 264, [0, '九下', 0.2], { glow: [4, '落单'] }))
  })

  /* ---------- 14 挑战：运球接力 ---------- */
  function ball(side, y, at, out, from) {
    var x = side ? 520 : 1400, e = { t: 'item', k: 'ballR', x: x, y: y, size: 90, at: at, out: out, outDur: 0.01, overlapOk: true }
    if (from) { e.move = [from, side ? 880 : -880, 0]; e.anim = 'none' }
    return e
  }
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('13 个小朋友运球。第一个从东边运到西边，', '十三个小朋友运球。第一个，从东边运到西边；', ASK),
      B('第二个从西边运回东边，一个接一个运。', '第二个，从西边运回东边；一个接一个，每人运一次。', ASK),
      B('最后球在哪边？用哪一招？', '最后，球在哪边？用哪一招？', { rate: '-6%', pause: 5 }),
      B('知道次数，问在哪边，用第一招！', '知道次数，问在哪边，用第一招！', UP),
      B('13 个人运 13 次，13 是奇数，', '十三个人，运十三次，十三是奇数，'),
      B('和 1 次一样：在西边，对了！', '和一次，一样：在西边，对了！', { pitch: '+5Hz', pause: 1 })
    ],
    els: [
      sign(520, 285, '西边', BLUE, 0, { glow: [5, '西边'] }), sign(1400, 285, '东边', ORANGE, 0),
      svg(420, 440, 1080, 16, '<path d="M8 8 H1072" stroke="#9cc183" stroke-width="10" stroke-linecap="round"/>', 0),
      ball(0, 390, 0, [0, '运到']), ball(1, 390, [0, '运到'], [1, '运回'], [0, '运到']), ball(0, 390, [1, '运回'], [5, '西边'], [1, '运回']), ball(1, 390, [5, '西边'], undefined, [5, '西边']),
      kid(1180, 380, 'kid0', [0, '第一个'], 100), kid(740, 380, 'kid1', [1, '第二个'], 100),
      lbl(1180, 300, '第一个', GREY, [0, '第一个'], { size: 40 }), lbl(740, 300, '第二个', GREY, [1, '第二个'], { size: 40 }), lbl(960, 385, '第一个：东 → 西', RED, [0, '运到'], { size: 40 }),
      lbl(560, 550, '13 个小朋友，每人运一次', INK, [1, '每人'], { size: 54 }), lbl(1200, 550, '最后球在哪边？', RED, [2, 0], { size: 54 }), { t: 'slot', id: 'a14', x: 1530, y: 560, size: 150, at: [2, '哪边'] },
      { t: 'think', x: 960, y: 790, at: [2, '哪一招', 0.8], from: 5, pulse: 'a14' },
      lbl(960, 660, '第一招：列表找规律', BLUE, [3, '第一招'], { size: 56 }),
      odd(430, 790, 13, [4, '十三次'], { w: 110, h: 100 }), lbl(560, 790, '奇数', RED, [4, '是'], { size: 54 }), node(960, 790, 500, '和 1 次一样', RED, [5, 0], { size: 54 }),
      fill('a14', [5, '西边'], kl('西边', 60)), stamp(1430, 790, '在西边', [5, '对了'], { size: 60 })
    ]
  })

  /* ---------- 15 口诀（讲解页原文） ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      B('来回只有两个样，列表写出零一二；', '口诀：来回只有两个样，列表写出，零一二；', { rate: '-15%' }),
      B('偶数次和原来一样，奇数次就反过来；', '偶数次，和原来一样，奇数次，就反过来；', { rate: '-15%' }),
      B('看到结果问次数，一样偶数、反了奇数。', '看到结果，问次数，一样偶数，反了奇数。', { rate: '-15%', pause: 0.6 })
    ],
    els: [
      { t: 'paper', x: 960, y: 500, w: 1500, h: 560, at: 0 },
      { t: 'chant', x: 960, y: 350, s: '来回只有两个样，列表写出零一二；', color: BLUE, size: 64, at: [0, '来回'] },
      { t: 'chant', x: 960, y: 500, s: '偶数次和原来一样，奇数次就反过来；', color: RED, size: 64, at: 1 },
      { t: 'chant', x: 960, y: 650, s: '看到结果问次数，一样偶数、反了奇数。', color: GREEN, size: 64, at: 2 }
    ]
  })

  /* ---------- 16 结尾 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      B('两招都学会了！', '两招都学会了！', UP),
      B('想一想：3 只杯子，杯口都朝上，', '想一想：三只杯子，杯口都朝上，', ASK),
      B('每次翻动其中 2 只，', '每次，翻动其中两只，', ASK),
      B('能不能翻几次，3 只都朝下？', '能不能翻几次以后，三只，都朝下？', { rate: '-6%', pause: 1 }),
      B('快去练习纸上试试吧！', '快去练习纸上，试试吧！')
    ],
    els: mapEls(0, true).concat(MX.map(function (x) { return check(x + 285, 685, 0, { sfx: false }) })).concat([0, 1, 2].map(function (i) { return cup(true, 440 + i * 140, 790, 120, [1, '杯子', i * 0.15], { out: [4, 0], glow: i < 2 ? [2, '翻动'] : undefined }) }))
      .concat([lbl(1010, 790, '每次翻 2 只', INK, [2, '翻动'], { size: 52, out: [4, 0] }), lbl(1420, 790, '能都朝下吗？', RED, [3, '能不能'], { size: 56, out: [4, 0] }),
        { t: 'tape', x: 960, y: 790, s: '快去练习纸上试试吧！', size: 50, at: [4, '练习纸'] }])
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    e.movs.forEach(function (m, k) {
      if (k === n - 1) m.glow = [0, '学会', 0.3]
      if (k >= n) { m.dim = 0; e.sits[k].dim = 0 }
    })
    for (var k = 0; k < n; k++) e.push(check(MX[k] + 285, 685, k === n - 1 ? [0, '学会', 0.3] : 0, { sfx: k === n - 1 ? undefined : false }))
    var t = [
      ['第一招学会了！可要是不知道次数呢？', '第一招学会了！可要是，不知道次数呢？'],
      ['第二招也学会了！来个挑战！', '第二招也学会了！来个挑战！']
    ][n - 1]
    return { tag: '开关和往返 | 学到哪了', beats: [B(t[0], t[1], { pitch: '+5Hz', pause: 0.4 })], els: e }
  }
  S.splice(13, 0, mapScene(2))
  S.splice(9, 0, mapScene(1))

  /* 封面 */
  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 数与计算 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 270, s: '奇偶应用：开关和往返', size: 116, at: 0 },
      { t: 'txt', x: 960, y: 415, s: '列表找规律 · 倒过来看次数', size: 58, color: RED, font: 'kl', at: 0 }
    ].concat(row0(610, 0)).concat([lbl(960, 810, '停电时按了 5 下开关，来电以后灯亮不亮？', BLUE, 0, { size: 56 })])
  }

  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
