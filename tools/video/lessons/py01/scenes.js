/* 拼音 a o e i u ü（样片）。读音写 {a1}，跟读留空写 {_2}，画面锚点里留空是 ☆ */
var SCENES = (function () {
  var H = typeof HELPERS !== 'undefined' ? HELPERS : require('./helpers.js')
  var RED = H.RED, BLUE = H.BLUE, INK = H.INK, GREY = H.GREY, GREEN = H.GREEN, lbl = H.lbl, svg = H.svg
  var MK = { a: 'āáǎà', o: 'ōóǒò', e: 'ēéěè', i: 'īíǐì', u: 'ūúǔù', 'ü': 'ǖǘǚǜ' }
  function P(sub, str, o) {
    var parts = [], say = ''
    str.split(/(\{[^}]+\})/).forEach(function (x) {
      if (!x) return
      var m = /^\{(.+)\}$/.exec(x)
      if (!m) { parts.push({ say: x }); say += x; return }
      if (m[1][0] === '_') { var g = +m[1].slice(1); parts.push({ gap: g }); if (g >= 1.2) say += '☆'; return }
      var c = MK[m[1][0]][m[1][1] - 1]; parts.push({ k: m[1], c: c }); say += c
    })
    return Object.assign({ sub: sub, say: say, parts: parts }, o || {})
  }
  function pk(x, y, s, size, at, o) { return Object.assign({ t: 'txt', x: x, y: y, s: s, size: size, color: RED, font: 'pk', at: at }, o || {}) }
  function S(x, y, w, h, html, at, o) { return Object.assign({ t: 'svg', x: x, y: y, w: w, h: h, html: html, at: at, anim: 'pop' }, o || {}) }
  var ST = ' stroke="' + INK + '" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"'
  var CUP = 'M48 104 V218 Q50 302 124 302 Q206 302 208 218 V104 Z'
  function cup() { return '<path d="M206 130 Q250 128 250 172 Q250 214 200 216" fill="none"' + ST + '/><path d="' + CUP + '" fill="#fffaf0"' + ST + '/><path d="M52 150 Q90 138 128 150 T205 150 V218 Q203 299 124 299 Q53 299 51 218 Z" fill="#9fcbea"/><path d="' + CUP + '" fill="none"' + ST + '/>' }
  /* 六幅画：和字母同一坐标（x 高 100～300） */
  var PIC = {
    a: '<path d="M160 146 C200 138 204 182 202 222 C201 262 214 286 242 268" fill="none" stroke="'+INK+'" stroke-width="58" stroke-linecap="round"/><ellipse cx="120" cy="202" rx="86" ry="98" fill="#b9cad7"'+ST+'/><path d="M160 146 C200 138 204 182 202 222 C201 262 214 286 242 268" fill="none" stroke="#b9cad7" stroke-width="46" stroke-linecap="round"/><path d="M184 180 Q176 208 178 238" fill="none" stroke="'+INK+'" stroke-width="5" stroke-linecap="round"/><path d="M206 176h16M208 202h16M208 228h15" stroke="'+INK+'" stroke-width="4" stroke-linecap="round"/><path d="M84 142 C36 118 10 160 20 212 C28 254 68 262 88 232 C100 210 102 160 84 142 Z" fill="#9db1c1"'+ST+'/><path d="M74 164 C48 154 36 178 42 208 C48 230 66 232 76 214" fill="none" stroke="#f0b9c0" stroke-width="12" stroke-linecap="round"/><circle cx="144" cy="172" r="10" fill="'+INK+'"/><circle cx="147" cy="169" r="3.5" fill="#fff"/><path d="M122 250 Q140 268 160 252" fill="none"'+ST+'/>',
    o: '<circle cx="129" cy="202" r="96" fill="#d9a066"' + ST + '/><path d="M129 112 C185 112 215 155 212 200 C214 232 198 236 192 262 C174 292 150 276 128 292 C104 280 80 294 66 264 C58 240 44 232 46 200 C44 150 80 112 129 112 Z" fill="#f3a6b8"/><circle cx="129" cy="202" r="40" fill="#f2ecdf"' + ST + '/><path d="M80 160l12 8M150 135l4 13M185 185l-12 6M95 250l10-9M165 245l6 11M70 210l13 0M118 140l-9 9" stroke="#fff" stroke-width="8" stroke-linecap="round"/>',
    e: '<path d="M95 296 L88 326 M150 298 L156 326" ' + ST + '/><path d="M78 206 L222 206 A97 97 0 1 0 200 268 Z" fill="#8cc78a"' + ST + '/><path d="M96 208 L216 208 L198 264 Z" fill="#7c2f2b"/><path d="M130 208l12 18 12-18M170 208l12 18 12-18" fill="#fff" stroke="' + INK + '" stroke-width="4"/><circle cx="140" cy="152" r="20" fill="#fff"' + ST + '/><circle cx="146" cy="154" r="8" fill="' + INK + '"/><path d="M80 112 L70 84 M170 108 L182 82" ' + ST + '/>',
    i: '<rect x="48" y="108" width="54" height="196" rx="6" fill="#fbe9c6"' + ST + '/><path d="M50 118 Q58 150 66 122 Q76 176 86 124 Q94 146 101 118" fill="#fff"' + ST + '/><path d="M75 106V84"' + ST + '/><path d="M75 4 Q106 44 90 70 Q75 86 60 70 Q44 44 75 4 Z" fill="#f59a3c"' + ST + '/><path d="M75 36 Q88 56 75 74 Q62 56 75 36 Z" fill="#ffe27a"/>',
    u: cup(), 'ü': '<circle cx="92" cy="41" r="25" fill="#dff1fb"' + ST + '/><circle cx="173" cy="41" r="25" fill="#dff1fb"' + ST + '/><path d="M80 34q4-9 13-9M161 34q4-9 13-9" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>' + cup()
  }
  var K = 1.5
  function sh(c, o) { return c === 'i' ? 75 * (o && o.scale || 1) : 0 }
  function pic(c, x, y, at, o) { return S(x + sh(c, o), y, 250 * K, 340 * K, '<g transform="scale(' + K + ')">' + PIC[c] + '</g>', at, o) }
  function glyph(c, x, y, at, o) { return S(x + sh(c, o), y, 250 * K, 340 * K, '<text transform="scale(' + K + ')" x="20" y="300" font-family="PK" font-size="393.8" fill="' + RED + '" stroke="#fffaf0" stroke-width="12" paint-order="stroke" stroke-linejoin="round">' + c + '</text>', at, o) }
  /* 嘴形：正面嘴，只画张多大、圆还是扁 */
  function mouth(c) {
    var LIP = '#e5727a', IN = '#7c2f2b', d = { a: [105, 108, 72, 76], o: [82, 88, 46, 52], e: [128, 70, 94, 36], i: [140, 48, 108, 20], u: [58, 60, 22, 24], 'ü': [50, 46, 15, 12] }[c], s = ''
    s += '<ellipse cx="180" cy="130" rx="' + d[0] + '" ry="' + d[1] + '" fill="' + LIP + '"' + ST + '/><ellipse cx="180" cy="130" rx="' + d[2] + '" ry="' + d[3] + '" fill="' + IN + '"' + ST + '/>'
    if (c === 'a') s += '<path d="M124 84 Q180 58 236 84 Q180 104 124 84Z" fill="#fff"/><ellipse cx="180" cy="180" rx="44" ry="20" fill="#ef9aa0"/>'
    if (c === 'e') s += '<path d="M106 114 Q180 92 254 114 Q180 124 106 114Z" fill="#fff"/>'
    if (c === 'i') s += '<rect x="82" y="118" width="196" height="24" rx="10" fill="#fff"/><path d="M82 130H278M112 118V142M146 114V146M180 112V148M214 114V146M248 118V142" stroke="' + INK + '" stroke-width="3"/>'
    if (c === 'u' || c === 'ü') s += '<path d="M' + (c === 'u' ? '262 100q34-14 58-2M268 130h62M262 160q34 14 58 2' : '250 130h62M250 112q26-8 44-4M250 148q26 8 44 4') + '" fill="none" stroke="' + BLUE + '" stroke-width="6" stroke-linecap="round"/>'
    return s
  }
  /* 四线格和笔画（一笔一个元素） */
  var STR = {
    a: ['M193 120 C160 108 130 112 112 122 C78 142 58 175 58 215 C58 262 80 290 102 287 C140 283 180 225 193 165', 'M193 112 V215 C194 255 198 280 204 298'],
    o: ['M150 118 C95 100 56 145 56 202 C56 255 88 288 129 288 C172 288 203 255 203 202 C203 150 172 112 135 115'],
    e: ['M57 193 H193 C193 140 165 114 127 114 C85 114 55 150 55 205 C55 258 88 288 135 288 C165 288 190 280 209 270'],
    i: ['M75 108 V296', '.75'], u: ['M66 108 V215 C66 265 80 288 110 288 C145 288 185 245 198 225', 'M199 108 V215 C200 255 207 282 213 296'],
    'ü': ['M66 108 V215 C66 265 80 288 110 288 C145 288 185 245 198 225', 'M199 108 V215 C200 255 207 282 213 296', '.92', '.173']
  }
  var GX = 1330, GY = 470, q = 0.5
  function grid(at) { var s = ''; for (var i = 0; i < 4; i++) s += '<path d="M0 ' + (4 + i * 100) + 'H480" stroke="' + (i === 1 || i === 2 ? BLUE : '#9db8d0') + '" stroke-width="' + (i === 1 || i === 2 ? 5 : 4) + '"/>'; return S(GX, GY, 480, 308, '<rect x="0" y="4" width="480" height="300" fill="#fffdf6"/><rect x="0" y="104" width="480" height="100" fill="rgba(232,190,95,0.28)"/>' + s, at, { anim: 'fade', scale: 1.3 }) }
  function stroke(c, k, at) {
    var d = STR[c][k], html
    if (d[0] === '.') html = '<g transform="translate(180,54) scale(' + q + ')"><circle cx="' + d.slice(1) + '" cy="41" r="25" fill="' + RED + '"/></g>'
    else html = '<g transform="translate(180,54) scale(' + q + ')"><path class="ap" d="' + d + '" fill="none" stroke="' + RED + '" stroke-width="36" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></g>'
    return S(GX, GY, 480, 308, html, at, d[0] === '.' ? { scale: 1.3 } : { scale: 1.3, draw: true, dur: c === 'o' || c === 'e' ? 1.8 : 1.1 })
  }
  function you(b, x, y, n, dur) { return S(x, y, 330, 96, '<rect x="3" y="3" width="324" height="90" rx="45" fill="' + GREEN + '"' + ST + '/><rect x="46" y="20" width="22" height="36" rx="11" fill="#fff"/><path d="M36 42q0 26 21 26t21-26M57 68v12" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><text x="200" y="63" font-family="KL" font-size="46" text-anchor="middle" fill="#fff">轮到你了</text>', [b, '☆#' + n], { out: [b, '☆#' + n, dur] }) }

  var SL = [[[0, 0], 400, 0, 0.01], [[2, -0.25], 0, 0, 0.55]]
  function trace(c, d, at, out) {
    var g = d[0] === '.' ? '<circle cx="' + ({ '.75': 75, '.92': 92, '.173': 173 })[d] + '" cy="41" r="25" fill="' + RED + '"/>' : '<path class="ap" d="' + d + '" fill="none" stroke="' + RED + '" stroke-width="37" stroke-linecap="butt" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>'
    return S(560 + sh(c), 500, 250 * K, 340 * K, '<g transform="scale(' + K + ')">' + g + '</g>', at, Object.assign({ out: out, track: SL }, d[0] === '.' ? {} : { draw: true, dur: STR[c].length === 1 ? 1.5 : 0.8 }))
  }
  function shut() { return '<ellipse cx="180" cy="130" rx="92" ry="30" fill="#e5727a"' + ST + '/><path d="M94 130 Q180 142 266 130" fill="none"' + ST + '/>' }
  function letter(c, D) {
    var n = STR[c].length, k = c + '1', C = MK[c][0]
    var beats = [
      P(D.p, D.ps), P('它的名字叫 ' + c, '它的名字叫，{_0.2}{' + k + '}', { pause: 0.35 }),
      P(D.m, D.ms || D.m + '。{' + k + '}{_0.35}{' + k + '}'),
      P('跟我读：' + c, '跟我读。{' + k + '}{_1.9}{' + k + '}{_1.9}'),
      P(D.w, D.ws || D.w + '。'), P(D.r + '，' + c + ' ' + c + ' ' + c, D.r + '，{' + k + '}{' + k + '}{' + k + '}', { pause: 0.3 })]
    return { tag: '认一认 | ' + c, beats: beats, els: [
      pic(c, 560, 500, [0, 0.2], { dim: [1, 0.2], glow: [5, 0.1], track: SL })
    ].concat(STR[c].map(function (d, i) { return trace(c, d, [1, [0.3, 0.95, 1.5, 1.65][i]], [1, C, 0.9]) }), [glyph(c, 560, 500, [1, C, 0.75], { anim: 'fade', glow: [5, C], track: SL }),
      S(1330, 420, 360, 270, shut(), [2, 0.1], { scale: 1.3, out: [2, c === 'ü' ? 'ī' : C], outDur: 0.08 }),
      S(1330, 420, 360, 270, mouth('i'), c === 'ü' ? [2, 'ī'] : [2, 0], c === 'ü' ? { scale: 1.3, out: [2, C], outDur: 0.08 } : { scale: 1.3, out: 0, outDur: 0.01 }),
      S(1330, 420, 360, 270, mouth(c), [2, C], { scale: 1.3, out: [4, 0], glow: [3, C], glow2: [3, C + '#2'] }),
      lbl(1330, 640, D.l, INK, [2, 0.3], { size: 54, out: [4, 0] }), you(3, 1330, 770, 1, 1.9), you(3, 1330, 770, 2, 1.9),
      grid([4, 0]), lbl(1330, 740, D.wl, INK, [4, 0.3], { size: 50 })
    ]).concat(STR[c].map(function (_, i) { return stroke(c, i, D.wk[i]) }), [lbl(560, 815, D.r, INK, [5, 0], { size: 56 })]) }
  }

  var all = 'aoeiuü'.split(''), out = []
  out.push({ tag: null, beats: [P('小朋友，你好！', '小朋友，你好！', H.UP), P('今天，我们认识六个字母', '今天，我们来认识，六个字母。')],
    els: [{ t: 'txt', x: 960, y: 215, s: '拼音 · 认字母', size: 44, color: GREY, font: 'kai', at: 0, anim: 'fade' }].concat(all.map(function (c, i) { return pic(c, 270 + i * 280, 520, [0, 0.2 + i * 0.18], { scale: 0.62, out: [1, 1.0 + i * 0.22] }) }), all.map(function (c, i) { return glyph(c, 270 + i * 280, 520, [1, 1.0 + i * 0.22], { scale: 0.62 }) })) })
  out.push(letter('a', { p: '看，大象垂着长鼻子', ps: '看，大象垂着，长长的鼻子。', m: '嘴巴张得大大的', l: '嘴巴张大', w: '两笔：先写左半圆，再写竖弯', wl: '两笔', wk: [[4, '左半圆'], [4, '竖弯']], r: '大象鼻子' }))
  out.push(letter('o', { p: '一个圆圆的甜甜圈', ps: '看，一个圆圆的甜甜圈。', m: '嘴巴拢圆，不要动', l: '嘴巴拢圆', w: '一笔：绕一个圈', wl: '一笔', wk: [[4, '绕']], r: '圆圆圈圈' }))
  out.push(letter('e', { p: '小怪兽，张开了嘴', ps: '看，一只小怪兽，张开了嘴。', m: '嘴巴半开，嘴角往两边', l: '嘴巴半开，扁扁的', w: '一笔：先写一横，再绕半圈', wl: '一笔', wk: [[4, '先写']], r: '怪兽张嘴' }))
  out.push(letter('i', { p: '一根蜡烛，点着火', ps: '看，一根蜡烛，点着火。', m: '牙齿对齐，像在笑', l: '牙齿对齐，像在笑', w: '两笔：先写一竖，再加一点', wl: '两笔', wk: [[4, '一竖'], [4, '一点']], r: '蜡烛点火' }))
  out.push(letter('u', { p: '一只杯子', ps: '看，一只杯子。', m: '嘴巴往前伸，像吹蜡烛', l: '嘴巴小，往前伸', w: '两笔：先写竖弯，再写一竖', wl: '两笔', wk: [[4, '竖弯'], [4, '一竖']], r: '杯子装水' }))
  out.push(letter('ü', { p: '杯子里，冒出两个泡', ps: '看，杯子里，冒出了两个泡。', m: '先读 i，舌头别动，嘴巴撮圆', ms: '先读，{i1}舌头别动，嘴巴撮圆。{ü1}{_0.35}{ü1}', l: '嘴巴更小、更圆', w: '四笔：先写 u，再加两点', ws: '四笔。先写，{u1}再加，两点。', wl: '四笔', wk: [[4, 'ū'], [4, 'ū', 0.6], [4, '两点'], [4, '两点', 0.4]], r: '杯子冒泡' }))

  /* 四声：小汽车走四条路 */
  var X = [270, 730, 1190, 1650], RD = ['M20 130H360', 'M20 220L360 60', 'M20 90L190 220L360 90', 'M20 60L360 220']
  var CAR = '<path d="M8 44 V30 Q10 22 22 22 L32 6 H68 L80 22 Q92 24 92 34 V44 Z" fill="#d9443a"' + ST + '/><path d="M36 22l6-9h22l8 9z" fill="#dff1fb"/><circle cx="28" cy="46" r="10" fill="#fff"' + ST + '/><circle cx="72" cy="46" r="10" fill="#fff"' + ST + '/>'
  var MV = [[[340, 0]], [[340, -160]], [[170, 130], [340, 0]], [[340, 160]]], Y0 = [-32, 58, -72, -102]
  function road(i, at, o) { return S(X[i], 420, 380, 280, '<path d="' + RD[i] + '" fill="none" stroke="#8a7f72" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/><path d="' + RD[i] + '" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="18 16"/>', at, Object.assign({ anim: 'fade' }, o)) }
  function car(i, at, go, o) { if (go[2]) { var a = car(i, at, [go[0]], o), b = car(i, at, [go[2]], o); a.track = a.track.concat([[[go[2][0], go[2][1], -0.12], 0, 0, 0.01]], b.track); return a } var d = go[1] || 0.8; return S(X[i] - 170, 420 + Y0[i], 100, 60, CAR, at, Object.assign({ track: MV[i].map(function (m, k) { return [[go[0][0], go[0][1], k * d / MV[i].length], m[0], m[1], d / MV[i].length] }) }, o || {})) }
  function tones(c, tag, beats, map, extra) { /* map[i] = [出现锚点, 小车出发锚点] */
    var e = []
    for (var i = 0; i < 4; i++) e.push(road(i, map[i][0]), lbl(X[i], 225, ['一声', '二声', '三声', '四声'][i], INK, map[i][0], { size: 56 }), pk(X[i], 665, MK[c][i], 210, map[i][1], { glow: map[i][1], glow2: map[i][3] }), car(i, map[i][0], [map[i][1], 0, map[i][3]], { out: map[i][2] }))
    return { tag: tag, beats: beats, els: e.concat(extra || []) }
  }
  out.push(tones('a', '四个声调', [P('小汽车开起来，声音跟着走', '小汽车开起来，声音跟着走。'), P('一声，平平地开', '一声，平平地开。{a1}{_0.3}{a1}'), P('二声，往上爬', '二声，往上爬。{a2}{_0.3}{a2}'), P('三声，先下坡，再上坡', '三声，先下坡，再上坡。{a3}{_0.3}{a3}'), P('四声，往下冲', '四声，往下冲。{a4}{_0.3}{a4}', { pause: 0.4 })],
    [0, 1, 2, 3].map(function (i) { return [[0, 0.2 + i * 0.2], [i + 1, MK.a[i]], undefined, [i + 1, MK.a[i] + '#2']] })))
  function follow(c, sub, say, extra) {
    var s = say, ex = extra || []
    for (var i = 1; i <= 4; i++) s += '{' + c + i + '}{_1.4}'
    var sc = tones(c, '四个声调', [P(sub, s, { pause: 0.3 })], [0, 1, 2, 3].map(function (i) { return [[0, 0.2], [0, MK[c][i]]] }), ex)
    for (var j = 0; j < 4; j++) sc.els.push(you(0, X[j], 835, j + 1, 1.4))
    return sc
  }
  out.push(follow('a', '伸出手，边画边读', '伸出手，边画，边读。'))
  out.push(follow('i', 'i 戴上声调，头上的点要摘掉', '{i1}戴上声调，头上的点，要摘掉。跟我读。'))
  /* i 的第一个读音在讲解里，后面的锚点都往后数一个 */
  ;(function (sc) { sc.els.forEach(function (e) { ['at', 'glow'].forEach(function (k) { if (e[k] && e[k][1] === 'ī') e[k] = [0, 'ī#2'] }); if (e.track) e.track.forEach(function (t) { if (t[0][1] === 'ī') t[0][1] = 'ī#2' }) }) })(out[out.length - 1])

  ;(function (sc) {
    var g = function (h, at, o) { return S(960, 700, 250, 340, h, at, o) }
    sc.els.push(g('<text x="70" y="300" font-family="PK" font-size="393.8" fill="' + RED + '">\u0131</text>', [0, 0.2], { out: [0, '跟我读'] }), g('<circle cx="124" cy="41" r="25" fill="' + RED + '"/>', [0, 0.2], { glow: [0, '点'], out: [0, '摘掉', 0.15], outDur: 0.6, track: [[[0, '摘掉', -0.05], 230, -110, 0.7]] }))
  })(out[out.length - 1])

  /* 别弄混 */
  out.push({ tag: '别弄混 | u 和 ü', beats: [P('这两个，长得很像', '这两个，长得很像。'), P('没有点，嘴巴往前伸', '没有点，嘴巴往前伸。{u1}{_0.3}{u1}'), P('有两点，嘴巴更小、更圆', '有两点，嘴巴更小，更圆。{ü1}{_0.3}{ü1}'), P('跟我读：u，ü', '跟我读。{u1}{_1.6}{ü1}{_1.6}', { pause: 0.3 })],
    els: [glyph('u', 560, 390, [0, 0.2], { scale: 0.85, glow: [1, 'ū'], glow2: [3, 'ū'] }), glyph('ü', 1360, 390, [0, 0.5], { scale: 0.85, glow: [2, 'ǖ'], glow2: [3, 'ǖ'] }),
      S(560, 720, 360, 270, mouth('u'), [1, 0.1], { scale: 0.9 }), S(1360, 720, 360, 270, mouth('ü'), [2, 0.1], { scale: 0.9 }), you(3, 960, 720, 1, 1.6), you(3, 960, 720, 2, 1.6)] })

  /* 考考你 */
  function think(b, d) { return { t: 'think', x: 960, y: 790, from: d, at: [b, '☆'], out: [b, '☆', d] } }
  function card(x, y, w, at, o) { return S(x, y, w, 250, '<rect x="4" y="4" width="' + (w - 8) + '" height="242" rx="28" fill="#fffdf6"' + ST + '/>', at, o) }
  function ok(x, y, w, at) { return S(x, y, w + 30, 280, '<rect x="7" y="7" width="' + (w + 16) + '" height="266" rx="38" fill="none" stroke="' + GREEN + '" stroke-width="12"/>', at, { sfx: 'ding' }) }
  function quiz(beats, L, right, at) {
    var w = L.length > 3 ? 330 : 380, g = w + 60, x0 = 960 - g * (L.length - 1) / 2, e = []
    L.forEach(function (c, i) { e.push(card(x0 + i * g, 480, w, [0, 0.2 + i * 0.15]), pk(x0 + i * g, 470, c, 210, [0, 0.2 + i * 0.15], i === right ? { color: INK, out: at, outDur: 0.01 } : { color: INK })) })
    e.push(pk(x0 + right * g, 470, L[right], 210, at, { anim: 'fade', glow: at }), ok(x0 + right * g, 480, w, at))
    return { tag: '考考你', beats: beats, els: e }
  }
  out.push({ tag: '考考你', beats: [P('看一看，它叫什么？', '看一看，它叫什么？{_3}', { rate: '-8%' }), P('对，它是 ü', '对，它是，{ü1}', { pause: 0.4 })],
    els: [glyph('ü', 960, 450, [0, 0.2], { glow: [1, 'ǖ'] }), think(0, 3)] })
  ;(function () {
    var q = quiz([P('看嘴形，猜一猜：哪一个？', '看嘴形，猜一猜，是哪一个？{_3}', { rate: '-8%' }), P('牙齿对齐，是 i', '牙齿对齐，是，{i1}', { pause: 0.4 })], ['o', 'i', 'a'], 1, [1, 'ī'])
    q.els.forEach(function (e) { e.x = 1230 + (e.x - 960) * 0.72; e.scale = 0.72 })
    q.els.push(S(330, 480, 360, 270, mouth('i'), [0, 0.2], { scale: 1.3, glow: [1, 0] }), think(0, 3)); out.push(q)
  })()
  var z = quiz([P('听一听，是哪一个？', '听一听，是哪一个？{u1}{_0.5}{u1}{_3}', { rate: '-8%' }), P('对，是 u', '对，是，{u1}', { pause: 0.4 })], ['ü', 'u', 'i'], 1, [1, 'ū']); z.els.push(think(0, 3)); out.push(z)
  z = quiz([P('听一听，是第几声？', '听一听，是第几声？{a3}{_0.5}{a3}{_3}', { rate: '-8%' }), P('三声！先下坡，再上坡', '三声！先下坡，再上坡。{a3}', { pause: 0.4 })], MK.a.split(''), 2, [1, 0.1]); z.els.push(think(0, 3)); out.push(z)

  /* 收尾 */
  var F = [[380, 330], [960, 330], [1540, 330], [380, 640], [960, 640], [1540, 640]]
  out.push({ tag: '今天学会了', beats: [P('六个字母，再读一遍', '六个字母，再读一遍。' + all.map(function (c) { return '{' + c + '1}{_0.9}' }).join(''), { pause: 0.2 }), P('快去练习纸上试试吧！', '快去练习纸上，试试吧！', H.UP)],
    els: [].concat.apply([], all.map(function (c, i) { return [pic(c, F[i][0] - 110, F[i][1], [0, 0.2 + i * 0.1], { scale: 0.5 }), glyph(c, F[i][0] + 110, F[i][1], [0, 0.3 + i * 0.1], { scale: 0.55, glow: [0, MK[c][0]] })] })).concat([{ t: 'tape', x: 960, y: 838, s: '快去练习纸上试试吧！', size: 50, at: [1, 0.1] }]) })

  out.cover = { tag: null, els: [{ t: 'txt', x: 960, y: 105, s: '拼音 · 认字母 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 }, { t: 'txt', x: 960, y: 860, s: '看样子 · 学嘴形 · 读四声', size: 60, color: RED, font: 'kl', at: 0 }].concat(all.map(function (c, i) { return pic(c, 270 + i * 280, 640, 0, { scale: 0.55 }) }), all.map(function (c, i) { return glyph(c, 270 + i * 280, 330, 0, { scale: 0.68 }) })) }
  return out
})()
if (typeof module !== 'undefined') module.exports = SCENES
