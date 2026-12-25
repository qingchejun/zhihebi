/* 拼音讲解视频的公用零件（2026-12-25，第 2 课上段起）。render.html 先载入（全局 PINYIN），node 里由 scenes.js 自己 require。
 * 一课的分镜只写内容：每个字母一段（PICS、STROKES 里有画和笔画）、拼哪几个、混哪一组、考什么。
 *
 *   句子里的读音写 {b} 声母、{a1} 韵母、{ba4} 音节、{w:爸爸} 词；留空写 {_2}（1.2 秒以上算跟读，画面锚点是 ☆）。
 *   画面锚点里读音写方括号带声调：'[b]' '[ā]' '[bà]' '[爸爸]'；第 2 次出现写 '[b]#2'。字幕（sub）另写，不受影响。
 *   P(字幕, 念的, 选项)         一句
 *   letter(c, {...})            认一认：画变成字母 → 嘴形 → 跟读两遍 → 怎么写 → 口诀
 *   blend(ini, fin, syl, ...)   拼一拼：两张卡碰到一起（有 med 就是三拼）
 *   turn(...)                   自己拼一拼：空 3 秒再出答案
 *   quiz / look / words         考考你
 *   ending(list) cover(...)     收尾、封面
 * 画和口诀跟 js/pinyin-letters.js（网站教学卡）一致。坐标：字母按 393.8 号字、x=20、基线 y=300 画，所有画和笔画都用这个坐标。
 */
var PINYIN = (function () {
  var H = typeof HELPERS !== 'undefined' ? HELPERS : require('./helpers.js')
  var RED = H.RED, BLUE = H.BLUE, INK = H.INK, GREY = H.GREY, GREEN = H.GREEN, lbl = H.lbl
  var INIC = '#2f6fb7' /* 声母蓝，韵母红，拼出来的音节用墨色 */
  var MK = { a: 'āáǎà', o: 'ōóǒò', e: 'ēéěè', i: 'īíǐì', u: 'ūúǔù', 'ü': 'ǖǘǚǜ' }
  var ST = ' stroke="' + INK + '" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"'
  /* ba4 → bà：有 a 标 a，没 a 找 o e，i u 并列标在后 */
  function toned(k) {
    var m = /^([a-zü]+)([0-4])$/.exec(k)
    if (!m || m[2] === '0') return m ? m[1] : k
    var s = m[1], v = ['a', 'o', 'e'].filter(function (x) { return s.indexOf(x) >= 0 })[0]
    var i = v ? s.indexOf(v) : Math.max(s.lastIndexOf('i'), s.lastIndexOf('u'), s.lastIndexOf('ü'))
    return s.slice(0, i) + MK[s[i]][m[2] - 1] + s.slice(i + 1)
  }
  function tag(k) { return '[' + (k.slice(0, 2) === 'w:' ? k.slice(2) : toned(k)) + ']' }
  function P(sub, str, o) {
    var parts = [], say = ''
    ;(str || sub).split(/(\{[^}]+\})/).forEach(function (x) {
      if (!x) return
      var m = /^\{(.+)\}$/.exec(x)
      if (!m) { parts.push({ say: x }); say += x; return }
      if (m[1][0] === '_') { var g = +m[1].slice(1); parts.push({ gap: g }); if (g >= 1.2) say += '☆'; return }
      parts.push({ k: m[1], c: tag(m[1]) }); say += tag(m[1])
    })
    return Object.assign({ sub: sub, say: say, parts: parts }, o || {})
  }
  function S(x, y, w, h, html, at, o) { return Object.assign({ t: 'svg', x: x, y: y, w: w, h: h, html: html, at: at, anim: 'pop' }, o || {}) }
  function pk(x, y, s, size, at, o) { return Object.assign({ t: 'txt', x: x, y: y, s: s, size: size, color: RED, font: 'pk', at: at }, o || {}) }

  var PICS = {
    b: '<path d="M36 300 V22 Q36 -12 64 -12 Q92 -12 92 22 V120 Q130 96 172 104 Q228 116 228 176 V240 Q226 306 160 308 H70 Q36 308 36 300 Z" fill="#f6c9a0"' + ST + '/><path d="M46 6 Q64 -6 82 6" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M226 152 H150 Q126 152 126 172 M227 202 H142 Q122 202 122 222 M224 254 H142 Q124 254 126 272" fill="none"' + ST + '/>',
    p: '<path d="M62 104 V392" stroke="' + INK + '" stroke-width="28" stroke-linecap="round"/><path d="M62 104 V392" stroke="#c98d4b" stroke-width="16" stroke-linecap="round"/><path d="M72 116 Q104 92 146 98 Q230 112 230 200 Q230 292 146 304 Q104 308 72 286 Z" fill="#f2b632"' + ST + '/><path d="M106 150 Q152 128 186 166" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>',
    m: '<path d="M40 302 V196 Q44 98 128 98 Q164 98 182 122 Q204 98 246 98 Q318 102 322 196 V302 H272 V208 Q270 150 240 150 Q208 150 207 208 V302 H157 V208 Q156 150 124 150 Q92 150 91 208 V302 Z" fill="#c9bfae"' + ST + '/><path d="M64 190l24 8M82 138l20 20M128 100v46M244 100v46M170 132l12 26M194 132l-10 26M288 138l-18 20M298 190l-24 8M40 250h48M157 250h48M272 250h48" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/><path d="M96 300q14-12 28 0t28 0M212 300q14-12 28 0t28 0" fill="none" stroke="#5aa7d6" stroke-width="8" stroke-linecap="round"/>',
    f: '<path d="M78 299H100" stroke="' + INK + '" stroke-width="16" stroke-linecap="round"/><path d="M89 294 V70 Q89 8 140 8 Q162 8 176 24" fill="none" stroke="' + INK + '" stroke-width="36" stroke-linecap="round"/><path d="M89 294 V70 Q89 8 140 8 Q162 8 176 24" fill="none" stroke="#6b8f9c" stroke-width="24" stroke-linecap="round"/><path d="M150 44 Q152 16 178 16 Q206 16 208 44 Z" fill="#6b8f9c"' + ST + '/><path d="M158 46 H200 Q196 66 179 66 Q162 66 158 46Z" fill="#ffe27a"' + ST + '/><rect x="28" y="102" width="124" height="40" rx="8" fill="#8cc78a"' + ST + '/>'
  }
  /* 笔画：一笔一条中线，粗 36 */
  var STROKES = {
    b: ['M66 10 V282', 'M66 190 C84 132 112 119 143 119 C186 119 206 150 206 200 C206 250 181 287 138 287 C108 287 84 280 66 262'],
    p: ['M66 122 V374', 'M66 184 C82 136 110 119 141 119 C186 119 209 150 209 200 C209 250 184 287 141 287 C108 287 84 276 66 254'],
    m: ['M70 122 V282', 'M70 180 C88 134 112 119 136 119 C166 119 184 136 184 172 V282', 'M184 180 C201 134 226 119 252 119 C280 119 296 136 296 172 V282'],
    f: ['M164 14 C122 0 90 16 90 68 V282', 'M46 122 H138']
  }
  var CX = { b: 135, p: 134, m: 180, f: 105, a: 132, o: 129, e: 135, i: 74, u: 138, 'ü': 138 }
  var W0 = 380, H0 = 420, K = 1.35
  function box(c, inner) { return '<g transform="translate(' + (190 - (CX[c] || 135)) + ',16)">' + inner + '</g>' }
  function gl(c, col) { return '<text x="20" y="300" font-family="PK" font-size="393.8" fill="' + (col || RED) + '" stroke="#fffaf0" stroke-width="12" paint-order="stroke" stroke-linejoin="round">' + c + '</text>' }
  function big(html) { return '<g transform="scale(' + K + ')">' + html + '</g>' }
  function pic(c, x, y, at, o) { return S(x, y, W0 * K, H0 * K, big(box(c, PICS[c])), at, o) }
  function glyph(c, x, y, at, o) { return S(x, y, W0 * K, H0 * K, big(box(c, gl(c, o && o.ink))), at, o) }

  /* 嘴形：正面嘴，360×270 */
  var LIP = '#e5727a', IN = '#7c2f2b'
  function oval(d) { return '<ellipse cx="180" cy="130" rx="' + d[0] + '" ry="' + d[1] + '" fill="' + LIP + '"' + ST + '/><ellipse cx="180" cy="130" rx="' + d[2] + '" ry="' + d[3] + '" fill="' + IN + '"' + ST + '/>' }
  var SHUT = '<ellipse cx="180" cy="130" rx="92" ry="30" fill="' + LIP + '"' + ST + '/><path d="M94 130 Q180 142 266 130" fill="none"' + ST + '/>'
  var MOUTH = {
    shut: SHUT,
    pop: oval([96, 62, 66, 32]),
    puff: oval([96, 62, 66, 32]) + '<path d="M286 104q30-14 56-4M292 132h60M286 160q30 14 56 4" fill="none" stroke="' + BLUE + '" stroke-width="7" stroke-linecap="round"/>',
    hum: '<path d="M180 6 Q196 40 204 62 Q180 78 156 62 Q164 40 180 6Z" fill="#f6c9a0"' + ST + '/><g transform="translate(0,46)">' + SHUT + '</g><path d="M146 74q-10 20-32 26M214 74q10 20 32 26" fill="none" stroke="' + BLUE + '" stroke-width="7" stroke-linecap="round"/>',
    bite: oval([100, 58, 68, 26]) + '<path d="M120 112 Q180 96 240 112 V142 Q180 152 120 142Z" fill="#fff"' + ST + '/><path d="M150 106V146M180 103V148M210 106V146" stroke="' + INK + '" stroke-width="3"/><path d="M86 146 Q180 172 274 146 Q262 192 180 192 Q98 192 86 146Z" fill="' + LIP + '"' + ST + '/><path d="M292 118q26-8 46 2M292 146q26 8 46-2" fill="none" stroke="' + BLUE + '" stroke-width="7" stroke-linecap="round"/>'
  }
  function mouth(m, x, y, at, o) { return S(x, y, 360, 270, MOUTH[m], at, Object.assign({ scale: 1.3 }, o || {})) }

  /* 小纸条：没气垂着，有气飘起来。220×260 */
  function strip(x, y, blow, at, o) {
    var d = blow ? 'M40 24 Q120 30 190 74 L176 116 Q104 74 32 66 Z' : 'M40 24 H84 Q90 120 82 222 H38 Q46 120 40 24 Z'
    return S(x, y, 220, 260, '<path d="' + d + '" fill="#fffdf6"' + ST + '/><circle cx="' + (blow ? 42 : 60) + '" cy="' + (blow ? 42 : 30) + '" r="17" fill="#f6c9a0"' + ST + '/>' + (blow ? '<path d="M96 146q30 8 58 34M70 168q26 10 46 30" fill="none" stroke="' + BLUE + '" stroke-width="7" stroke-linecap="round"/>' : ''), at, Object.assign({ anim: 'fade' }, o || {}))
  }

  /* 四线格 */
  var GX = 1330, GY = 470
  function gridBox(at) {
    var s = ''
    for (var i = 0; i < 4; i++) s += '<path d="M0 ' + (4 + i * 100) + 'H480" stroke="' + (i === 1 || i === 2 ? BLUE : '#9db8d0') + '" stroke-width="' + (i === 1 || i === 2 ? 5 : 4) + '"/>'
    return S(GX, GY, 480, 308, '<rect x="0" y="4" width="480" height="300" fill="#fffdf6"/><rect x="0" y="104" width="480" height="100" fill="rgba(232,190,95,0.28)"/>' + s, at, { anim: 'fade', scale: 1.3 })
  }
  function stroke(c, k, at) {
    return S(GX, GY, 480, 308, '<g transform="translate(' + (240 - CX[c] / 2) + ',54) scale(0.5)"><path class="ap" d="' + STROKES[c][k] + '" fill="none" stroke="' + RED + '" stroke-width="36" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></g>', at, { scale: 1.3, draw: true, dur: 0.9 })
  }
  function you(b, x, y, n, dur) { return S(x, y, 330, 96, '<rect x="3" y="3" width="324" height="90" rx="45" fill="' + GREEN + '"' + ST + '/><rect x="46" y="20" width="22" height="36" rx="11" fill="#fff"/><path d="M36 42q0 26 21 26t21-26M57 68v12" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><text x="200" y="63" font-family="KL" font-size="46" text-anchor="middle" fill="#fff">轮到你了</text>', [b, '☆#' + n], { out: [b, '☆#' + n, dur] }) }
  function trace(c, d, at, out) {
    return S(560, 500, W0 * K, H0 * K, big(box(c, '<path class="ap" d="' + d + '" fill="none" stroke="' + RED + '" stroke-width="37" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>')), at, { out: out, draw: true, dur: 0.7, anim: 'fade', track: SL })
  }
  var SL = [[[0, 0], 400, 0, 0.01], [[2, -0.25], 0, 0, 0.55]]

  /* 认一认。D：p/ps 看什么（字幕/念），l 嘴形旁边的字，m/ms 嘴形怎么说，mo 嘴形前后两张，w/ws 怎么写，wl 几笔，wk 每一笔对哪个词，r 口诀，paper 要不要小纸条 true/false */
  function letter(c, D) {
    var C = '[' + c + ']', k = '{' + c + '}', r = STROKES[c]
    var beats = [
      P(D.p, D.ps), P('它读 ' + c, '它读，{_0.15}' + k, { pause: 0.35 }),
      P(D.m, D.ms), P('跟我读：' + c, '跟我读。' + k + '{_1.7}' + k + '{_1.7}'),
      P(D.w, D.ws || D.w + '。'), P(D.r + '，' + c + ' ' + c + ' ' + c, D.r + '，' + k + k + k, { pause: 0.3 })]
    var pop = [2, C + (D.at ? '#' + D.at : '')]
    var els = [pic(c, 560, 500, [0, 0.2], { dim: [1, 0.2], glow: [5, 0.1], track: SL })]
      .concat(r.map(function (d, i) { return trace(c, d, [1, 0.25 + i * 0.5], [1, C, 0.9]) }), [
        glyph(c, 560, 500, [1, C, 0.75], { anim: 'fade', glow: [5, C], track: SL }),
        mouth(D.mo[0], 1330, 400, [2, 0.1], { out: D.mo[1] ? pop : [4, 0], outDur: 0.08 }),
        lbl(1330, 625, D.l, INK, [2, 0.3], { size: 54, out: [4, 0] }), you(3, 1330, 770, 1, 1.7), you(3, 1330, 770, 2, 1.7),
        gridBox([4, 0]), lbl(1330, 740, D.wl, INK, [4, 0.3], { size: 50 })])
    if (D.mo[1]) els.push(mouth(D.mo[1], 1330, 400, pop, { out: [4, 0], glow: [3, C], glow2: [3, C + '#2'], anim: 'fade' }))
    if (D.paper !== undefined) els.push(strip(1700, 400, false, [2, 0.3], { out: D.paper ? pop : [4, 0], outDur: 0.08 }))
    if (D.paper) els.push(strip(1700, 400, true, pop, { out: [4, 0], glow: [3, C], glow2: [3, C + '#2'] }))
    return { tag: '认一认 | ' + c, beats: beats, els: els.concat(r.map(function (_, i) { return stroke(c, i, D.wk[i]) }), [lbl(560, 845, D.r, INK, [5, 0], { size: 56 })]) }
  }

  /* 一张卡 */
  function card(x, y, w, h, s, size, col, at, o) {
    return S(x, y, w, h, '<rect x="4" y="4" width="' + (w - 8) + '" height="' + (h - 8) + '" rx="30" fill="#fffdf6"' + ST + '/><text x="' + w / 2 + '" y="' + (h / 2 + size * 0.25) + '" font-family="PK" font-size="' + size + '" text-anchor="middle" fill="' + col + '">' + s + '</text>', at, o)
  }
  function burst(x, y, at) { return S(x, y, 700, 460, '<path d="M60 60l54 40M640 60l-54 40M60 400l54-40M640 400l-54-40M350 6v52M350 402v52" stroke="#f2b632" stroke-width="14" stroke-linecap="round"/>', at, { anim: 'pop', out: [at[0], at[1], (at[2] || 0) + 0.9] }) }
  var Y1 = 470
  /* 两边的卡从 from 走到中间，碰到（hit 锚点）变成音节 */
  function meet(ini, fin, syl, go, hit) {
    var A = function (x, s, col, dx) { return card(x, Y1, 300, 340, s, 220, col, [0, 0.2], { track: [[go, dx, 0, 0.55]], out: hit, outDur: 0.08 }) }
    return [A(480, ini, INIC, 320), A(1440, toned(fin), RED, -320), burst(960, Y1, hit),
      card(960, Y1, 620, 340, '<tspan fill="' + INIC + '">' + ini + '</tspan><tspan fill="' + RED + '">' + toned(syl).slice(ini.length) + '</tspan>', 240, INK, hit, { glow: hit })]
  }
  function think(b, d, y) { return { t: 'think', x: 960, y: y || 790, from: d, at: [b, '☆'], out: [b, '☆', d] } }
  /* 自己拼：先出两张卡，空 d 秒，再碰出来 */
  function turn(ini, fin, syl, first, d) {
    d = d || 3
    var I = '{' + ini + '}', F = '{' + fin + '}', Q = '{' + syl + '}', T = tag(syl)
    var sc = { tag: '拼一拼', beats: [P(first + ini + ' 和 ' + toned(fin), first + I + F + '{_' + d + '}', { rate: '-8%' }), P('对，' + toned(syl), Q + '{_0.35}' + Q + '{_0.5}', { pause: 0.3 })],
      els: meet(ini, fin, syl, [1, 0], [1, T, 0.12]) }
    sc.beats[1].sub = toned(syl)
    sc.els[0].glow = [0, '[' + ini + ']']; sc.els[1].glow = [0, tag(fin)]
    sc.els[0].track = [[[0, '☆', d - 0.35], 320, 0, 0.5]]; sc.els[1].track = [[[0, '☆', d - 0.35], -320, 0, 0.5]]
    sc.els.push(think(0, d))
    return sc
  }

  function ok(x, y, w, h, at) { return S(x, y, w + 30, h + 30, '<rect x="7" y="7" width="' + (w + 16) + '" height="' + (h + 16) + '" rx="38" fill="none" stroke="' + GREEN + '" stroke-width="12"/>', at, { sfx: 'ding' }) }
  /* 听一听选哪一个 */
  function quiz(beats, L, right, at, size) {
    var w = L.length > 3 ? 330 : 400, g = w + 70, x0 = 960 - g * (L.length - 1) / 2, e = []
    L.forEach(function (c, i) { e.push(card(x0 + i * g, 460, w, 260, c, size || 190, INK, [0, 0.2 + i * 0.15], i === right ? { glow: at } : { dim: at })) })
    e.push(ok(x0 + right * g, 460, w, 260, at), think(0, 3))
    return { tag: '考考你', beats: beats, els: e }
  }
  /* 看字母说名字 */
  function look(c, D) { return { tag: '考考你', beats: [P('看一看，它读什么？', '看一看，它读什么？{_3}', { rate: '-8%' }), P(D.sub, D.say, { pause: 0.4 })], els: [glyph(c, 960, 430, [0, 0.2], { scale: 0.85, glow: [1, '[' + c + ']'] }), think(0, 3)] } }

  function opening(list, sub, say, title) {
    var g = 1500 / list.length, x = function (i) { return 960 + (i - (list.length - 1) / 2) * g }, sc = Math.min(0.8, g / 480)
    return { tag: null, beats: [P('小朋友，你好！', '小朋友，你好！', H.UP), P(sub, say)],
      els: [{ t: 'txt', x: 960, y: 215, s: title, size: 44, color: GREY, font: 'kai', at: 0, anim: 'fade' }]
        .concat(list.map(function (c, i) { return pic(c, x(i), 540, [0, 0.2 + i * 0.2], { scale: sc, out: [1, 1.0 + i * 0.25] }) }), list.map(function (c, i) { return glyph(c, x(i), 540, [1, 1.0 + i * 0.25], { scale: sc }) })) }
  }
  function ending(list, sub, say) {
    var two = list.length <= 4, F = list.map(function (_, i) { var col = two ? 2 : 3; return [two ? 520 + (i % 2) * 880 : 380 + (i % 3) * 580, (list.length <= 2 ? 480 : 330) + Math.floor(i / col) * 310] })
    return { tag: '今天学会了', beats: [P(sub, say + list.map(function (c) { return '{' + c + '}{_0.9}' }).join(''), { pause: 0.2 }), P('快去练习纸上试试吧！', '快去练习纸上，试试吧！', H.UP)],
      els: [].concat.apply([], list.map(function (c, i) { return [pic(c, F[i][0] - 140, F[i][1], [0, 0.2 + i * 0.1], { scale: 0.52 }), glyph(c, F[i][0] + 140, F[i][1], [0, 0.3 + i * 0.1], { scale: 0.52, glow: [0, '[' + c + ']'] })] })).concat([{ t: 'tape', x: 960, y: 848, s: '快去练习纸上试试吧！', size: 50, at: [1, 0.1] }]) }
  }
  function cover(list, title, line) {
    var g = 1560 / list.length, x = function (i) { return 960 + (i - (list.length - 1) / 2) * g }
    return { tag: null, els: [{ t: 'txt', x: 960, y: 100, s: title, size: 44, color: GREY, font: 'kai', at: 0 }, { t: 'txt', x: 960, y: 900, s: line, size: 60, color: RED, font: 'kl', at: 0 }]
      .concat(list.map(function (c, i) { return pic(c, x(i), 660, 0, { scale: 0.62 }) }), list.map(function (c, i) { return glyph(c, x(i), 330, 0, { scale: 0.7 }) })) }
  }
  return { P: P, S: S, pk: pk, toned: toned, tag: tag, pic: pic, glyph: glyph, mouth: mouth, strip: strip, letter: letter, meet: meet, turn: turn, quiz: quiz, look: look, think: think, you: you, card: card, ok: ok, burst: burst, opening: opening, ending: ending, cover: cover, PICS: PICS, STROKES: STROKES, MOUTH: MOUTH, INIC: INIC, ST: ST, H: H }
})()
if (typeof module !== 'undefined') module.exports = PINYIN
