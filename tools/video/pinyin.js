/* 拼音讲解视频的公用零件（2026-12-25，第 2 课 b p m f起）。render.html 先载入（全局 PINYIN），node 里由 scenes.js 自己 require。
 * 一课的分镜只写内容：每个字母一段（PICS、STROKES 里有画和笔画）、拼哪几个、混哪一组、考什么。
 *
 *   句子里的读音写 {b} 声母、{a1} 韵母、{ba4} 音节、{w:爸爸} 词；留空写 {_2}（1.2 秒以上算跟读，画面锚点是 ☆）。
 *   {g!} 念得快、后面不留空（三拼「越点越快」）。
 *   画面锚点里读音写方括号带声调：'[b]' '[ā]' '[bà]' '[爸爸]'；第 2 次出现写 '[b]#2'。字幕（sub）另写，不受影响。
 *   P(字幕, 念的, 选项)         一句
 *   letter(c, {...})            认一认：画变成字母 → 嘴形 → 跟读两遍 → 怎么写 → 口诀
 *   meet(ini, fin, syl, ...)    拼一拼：两张卡碰到一起（只给画面，句子自己写）
 *   blend3(ini, med, fin, syl)  三拼整场：三张卡，手点三下，越点越快，碰成一个
 *   turn(...) / turn3(...)      自己拼一拼（两拼 / 三拼）：空 3 秒再出答案
 *   quiz / look / word          考考你：三选一 / 看字母 / 读一个词出画
 *   drop(声母表, 音节, 句子)     ü 见了 j q x y 摘掉两点；uOrV(A, B, 句子) 都写着 u，读 u 还是读 ü
 *   whole1 / whole2 / whole3    整体认读「直接读，不拼」：说规矩 → 一个一个认 → 看到就读（画在 WPIC）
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
      var fast = m[1].slice(-1) === '!', k = fast ? m[1].slice(0, -1) : m[1]
      parts.push(fast ? { k: k, c: tag(k), fast: true } : { k: k, c: tag(k) }); say += tag(k)
    })
    return Object.assign({ sub: sub, say: say, parts: parts }, o || {})
  }
  function S(x, y, w, h, html, at, o) { return Object.assign({ t: 'svg', x: x, y: y, w: w, h: h, html: html, at: at, anim: 'pop' }, o || {}) }
  function pk(x, y, s, size, at, o) { return Object.assign({ t: 'txt', x: x, y: y, s: s, size: size, color: RED, font: 'pk', at: at }, o || {}) }

  function thick(d, w, col) { return '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="' + (w + 12) + '" stroke-linecap="round" stroke-linejoin="round"/><path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>' }
  var PICS = {
    b: '<path d="M36 300 V22 Q36 -12 64 -12 Q92 -12 92 22 V120 Q130 96 172 104 Q228 116 228 176 V240 Q226 306 160 308 H70 Q36 308 36 300 Z" fill="#f6c9a0"' + ST + '/><path d="M46 6 Q64 -6 82 6" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M226 152 H150 Q126 152 126 172 M227 202 H142 Q122 202 122 222 M224 254 H142 Q124 254 126 272" fill="none"' + ST + '/>',
    p: '<path d="M62 104 V392" stroke="' + INK + '" stroke-width="28" stroke-linecap="round"/><path d="M62 104 V392" stroke="#c98d4b" stroke-width="16" stroke-linecap="round"/><path d="M72 116 Q104 92 146 98 Q230 112 230 200 Q230 292 146 304 Q104 308 72 286 Z" fill="#f2b632"' + ST + '/><path d="M106 150 Q152 128 186 166" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>',
    t: thick('M82 78 V240 Q82 288 120 288 Q136 288 150 281', 38, '#5b8fd0') + '<path d="M140 268 Q176 252 182 272 Q184 294 152 302 Q136 302 134 288 Z" fill="#7a5230"' + ST + '/><circle cx="82" cy="40" r="36" fill="#f6c9a0"' + ST + '/><path d="M44 34 Q50 -4 84 -4 Q116 -2 120 34 Q84 18 44 34Z" fill="#4a3a30"' + ST + '/><circle cx="72" cy="46" r="4.5" fill="' + INK + '"/><circle cx="96" cy="46" r="4.5" fill="' + INK + '"/><path d="M75 59q9 8 18 0" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>' + thick('M4 123 H164', 18, '#c98d4b') + '<path d="M12 134 L-6 176 M12 134 L30 176 M156 134 L138 176 M156 134 L174 176" stroke="' + INK + '" stroke-width="4"/><path d="M-12 176H36L28 210H-4ZM132 176H180L172 210H140Z" fill="#e0b566"' + ST + '/>',
    n: '<path d="M42 302 V196 Q46 98 134 98 Q226 98 230 196 V302 H182 V206 Q180 140 136 140 Q92 140 90 206 V302 Z" fill="#c9bfae"' + ST + '/><path d="M66 180l26 10M84 132l20 22M134 100v38M186 128l-18 22M212 176l-28 12M42 250h48M182 250h48" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/><path d="M96 300q14-12 28 0t28 0t28 0" fill="none" stroke="#5aa7d6" stroke-width="8" stroke-linecap="round"/>',
    l: '<path d="M54 2 Q74 -18 94 2 V292 Q96 306 74 306 Q52 306 54 292Z" fill="#c98d4b"' + ST + '/><path d="M68 40 Q76 90 68 130 M82 170 Q74 220 82 270" fill="none" stroke="#8a5a2b" stroke-width="5" stroke-linecap="round"/><ellipse cx="74" cy="150" rx="7" ry="10" fill="none" stroke="#8a5a2b" stroke-width="5"/>',
    g: '<path d="M-6 300H250V346H-6Z" fill="#d98f6a"' + ST + '/><path d="M58 300v46M124 300v46M190 300v46" stroke="' + INK + '" stroke-width="4"/><path d="M42 214 Q42 100 128 100 Q206 100 206 214 Q206 304 124 304 Q42 304 42 214Z" fill="#e8b878"' + ST + '/><circle cx="120" cy="52" r="50" fill="#e8b878"' + ST + '/><path d="M78 20 Q50 22 48 66 Q50 92 68 84 Q82 58 84 30Z M162 20 Q190 22 192 66 Q190 92 172 84 Q158 58 156 30Z" fill="#8a5a2b"' + ST + '/><path d="M84 292q-22-8-30 8M150 296q14-8 24 4" fill="none"' + ST + '/>' + thick('M190 178 V312 Q190 374 126 374 Q96 374 72 358', 32, '#8a5a2b'),
    k: thick('M66 190 V276', 34, '#3f6fae') + thick('M92 194 L170 276', 32, '#3f6fae') + thick('M66 100 V186', 40, '#d9443a') + thick('M88 182 L168 120', 28, '#d9443a') + '<circle cx="180" cy="110" r="15" fill="#f6c9a0"' + ST + '/><path d="M46 276H88V302H40Q38 286 46 276Z" fill="' + INK + '"' + ST + '/><path d="M158 284 L186 262 Q214 272 214 290 L188 304 Z" fill="' + INK + '"' + ST + '/><circle cx="66" cy="58" r="30" fill="#f6c9a0"' + ST + '/><path d="M34 50 V8 Q36 -14 66 -14 Q96 -14 98 8 V50 Q66 36 34 50Z" fill="#4a3a30"' + ST + '/><circle cx="62" cy="62" r="4" fill="' + INK + '"/><circle cx="82" cy="62" r="4" fill="' + INK + '"/><path d="M64 75q8 6 16 0" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/><circle cx="66" cy="118" r="4" fill="#ffe27a"/><circle cx="66" cy="142" r="4" fill="#ffe27a"/>',
    h: '<path d="M216 150 Q244 164 240 206" fill="none" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/><circle cx="240" cy="210" r="9" fill="#8a5a2b"' + ST + '/>' + thick('M66 24 V284 M66 196 C82 146 116 119 148 119 C184 119 202 146 202 200 V284', 38, '#f2c14e') + '<g transform="translate(0,11)"><path d="M58 -8V-24M80 -8V-24" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/><path d="M88 12 Q86 -10 62 -10 Q40 -10 14 14 Q0 30 14 40 Q34 50 60 42 Q88 36 88 12Z" fill="#f2c14e"' + ST + '/><path d="M88 0q26-10 28 6q-6 14-28 10z" fill="#f2c14e"' + ST + '/><circle cx="54" cy="10" r="5.5" fill="' + INK + '"/><circle cx="18" cy="24" r="3.5" fill="' + INK + '"/></g><path d="M58 76l14 8-6 16-14-8zM62 130l14 4-4 18-14-4zM54 196l14 6-6 16-12-8zM112 136l18-8 6 16-16 8zM160 124l20 8-6 16-16-8zM196 180l14 8-8 18-12-8z" fill="#a8703a"/><path d="M48 286H84V304H46ZM184 286H220V304H182Z" fill="#6b4a2b"' + ST + '/>',
    m: '<path d="M40 302 V196 Q44 98 128 98 Q164 98 182 122 Q204 98 246 98 Q318 102 322 196 V302 H272 V208 Q270 150 240 150 Q208 150 207 208 V302 H157 V208 Q156 150 124 150 Q92 150 91 208 V302 Z" fill="#c9bfae"' + ST + '/><path d="M64 190l24 8M82 138l20 20M128 100v46M244 100v46M170 132l12 26M194 132l-10 26M288 138l-18 20M298 190l-24 8M40 250h48M157 250h48M272 250h48" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/><path d="M96 300q14-12 28 0t28 0M212 300q14-12 28 0t28 0" fill="none" stroke="#5aa7d6" stroke-width="8" stroke-linecap="round"/>',
    f: '<path d="M78 299H100" stroke="' + INK + '" stroke-width="16" stroke-linecap="round"/><path d="M89 294 V70 Q89 8 140 8 Q162 8 176 24" fill="none" stroke="' + INK + '" stroke-width="36" stroke-linecap="round"/><path d="M89 294 V70 Q89 8 140 8 Q162 8 176 24" fill="none" stroke="#6b8f9c" stroke-width="24" stroke-linecap="round"/><path d="M150 44 Q152 16 178 16 Q206 16 208 44 Z" fill="#6b8f9c"' + ST + '/><path d="M158 46 H200 Q196 66 179 66 Q162 66 158 46Z" fill="#ffe27a"' + ST + '/><rect x="28" y="102" width="124" height="40" rx="8" fill="#8cc78a"' + ST + '/>'
  }
  PICS.d = '<g transform="translate(264,0) scale(-1,1)">' + PICS.b + '</g>' /* 左右手各竖一个大拇指 */
  PICS.q = '<g transform="translate(253,0) scale(-1,1)">' + PICS.p + '</g>' /* 小旗往左飘 */
  PICS.j = '<path d="M80 66V104" stroke="' + INK + '" stroke-width="5"/>' + thick('M79 122 V302 C79 350 58 374 28 374 C12 374 0 368 -6 358', 24, '#9fb0bd') + '<path d="M-8 318 Q-26 338 -20 362 L18 352 Q-2 342 -8 318Z" fill="#9fb0bd"' + ST + '/><circle cx="79" cy="116" r="17" fill="#fffaf0"' + ST + '/><path d="M80 -14V12" stroke="' + INK + '" stroke-width="12" stroke-linecap="round"/><circle cx="80" cy="41" r="29" fill="#fffdf6"' + ST + '/><path d="M51 41A29 29 0 0 1 109 41Z" fill="#d9443a"' + ST + '/><path d="M-40 74q16-12 32 0t32 0M124 74q16-12 32 0t32 0" fill="none" stroke="#5aa7d6" stroke-width="7" stroke-linecap="round"/>'
  function ski(a, col) { return '<g transform="translate(125,202) rotate(' + a + ')">' + '<path d="M-20 122 V-96 Q-20 -138 0 -138 Q20 -138 20 -96 V122 Q0 132 -20 122Z" fill="' + col + '"' + ST + '/><path d="M0 -92V-40M0 44V96" stroke="#fff" stroke-width="7" stroke-linecap="round"/>' + '</g>' }
  PICS.x = ski(36.5, '#3f7fc4') + ski(-36.5, '#d9443a') + '<path d="M125 46v34M110 54l30 18M140 54l-30 18M14 190v34M-1 198l30 18M29 198l-30 18M236 190v34M221 198l30 18M251 198l-30 18" stroke="#8fc3e6" stroke-width="6" stroke-linecap="round"/>'
  var ROAD = thick('M58 119 H178 L62 285 H184', 34, '#e8d3a0') + '<path d="M58 119 H178 L62 285 H184" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="16 14"/><path d="M36 60 L70 30 L104 60 V96 H36Z" fill="#fffdf6"' + ST + '/><path d="M26 64 L70 24 L114 64" fill="none" stroke="#d9443a" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><rect x="60" y="68" width="20" height="28" fill="#8a5a2b"/>'
  PICS.z = '<path d="M-14 300 Q-30 200 24 196 Q34 78 120 74 Q222 70 232 150 Q292 208 250 300 Q240 324 120 324 Q0 324 -14 300Z" fill="#bfe0a8"' + ST + '/>' + ROAD + '<circle cx="210" cy="212" r="26" fill="#5a9e5a"' + ST + '/><path d="M210 238V262" stroke="#8a5a2b" stroke-width="11"/><circle cx="50" cy="184" r="18" fill="#5a9e5a"' + ST + '/><path d="M50 202V220" stroke="#8a5a2b" stroke-width="9"/>'
  var MOON = '<path d="M200 106 A109.4 109.4 0 1 0 200 298 A98.4 98.4 0 1 1 200 106Z" fill="#f7cf55"' + ST + '/><path d="M50 186q9 9 18 0" fill="none"' + ST + '/><path d="M60 230q10 6 18 -4" fill="none"' + ST + '/><circle cx="55" cy="210" r="6" fill="#f0a08c"/>'
  PICS.c = MOON + '<path d="M176 172l8 17 19 2-14 13 4 19-17-9-17 9 4-19-14-13 19-2zM246 96l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#f7cf55" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>'
  PICS.s = '<path d="M166 108 L214 94 L196 128 L206 158 L166 146Z" fill="#c9566a"' + ST + '/><path d="M70 262 L24 252 L36 286 L18 312 L66 300Z" fill="#c9566a"' + ST + '/>' + thick('M174 126 C158 120 140 116 120 116 C84 116 64 134 64 160 C64 190 90 194 120 202 C152 210 172 218 172 246 C172 274 146 288 114 288 C92 288 74 284 58 274', 34, '#f08a9a') + '<path d="M160 112 C124 100 78 108 70 140 M80 184 C104 196 150 198 172 226 M150 284 C126 294 96 292 72 280" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>'
  PICS.r = '<path d="M-10 304 Q10 262 68 264 Q128 262 148 304Z" fill="#a8703a"' + ST + '/>' + thick('M59 126 C64 152 68 182 68 272', 26, '#7cbf7a') + thick('M68 212 C84 162 112 118 143 118 C160 118 168 130 171 150', 26, '#7cbf7a') + '<path d="M171 140 Q200 150 192 196 Q160 186 158 150Z" fill="#5a9e5a"' + ST + '/><path d="M58 132 Q30 122 30 84 Q66 88 68 122Z" fill="#5a9e5a"' + ST + '/><path d="M176 154L184 180M54 118L42 98" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round"/>'
  /* 两根木头接在一起：先画粗边，再盖颜色，接缝处没有黑线 */
  function wood(ds, w, col) { return ds.map(function (d) { return '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="' + (w + 12) + '" stroke-linecap="round"/>' }).join('') + ds.map(function (d) { return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>' }).join('') }
  PICS.y = wood(['M47 116 L122 286', 'M199 116 L128 284 C106 344 88 374 58 374 C44 374 34 370 28 364'], 28, '#c98d4b') + '<path d="M46 126 Q60 176 104 178 M200 126 Q188 176 144 178" fill="none" stroke="#d9443a" stroke-width="10" stroke-linecap="round"/><rect x="98" y="160" width="52" height="34" rx="12" fill="#7a5230"' + ST + '/><path d="M36 122l24-10M188 112l24 10" stroke="#d9443a" stroke-width="10" stroke-linecap="round"/>'
  function cone(x, ice) { return '<path d="M' + (x - 66) + ' 112 H' + (x + 66) + ' L' + (x + 8) + ' 296 Q' + x + ' 308 ' + (x - 8) + ' 296Z" fill="#e8b25e"' + ST + '/><path d="M' + (x - 30) + ' 118L' + (x + 24) + ' 232M' + (x + 14) + ' 118L' + (x + 40) + ' 176M' + (x + 30) + ' 118L' + (x - 24) + ' 232M' + (x - 14) + ' 118L' + (x - 40) + ' 176" stroke="#b9803a" stroke-width="5" stroke-linecap="round"/><path d="M' + (x - 70) + ' 114 Q' + (x - 72) + ' 34 ' + x + ' 32 Q' + (x + 72) + ' 34 ' + (x + 70) + ' 114 Q' + (x + 50) + ' 136 ' + (x + 34) + ' 114 Q' + (x + 16) + ' 138 ' + x + ' 114 Q' + (x - 18) + ' 138 ' + (x - 34) + ' 114 Q' + (x - 52) + ' 136 ' + (x - 70) + ' 114Z" fill="' + ice + '"' + ST + '/><path d="M' + (x - 40) + ' 74q8-20 28-22" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>' }
  PICS.w = cone(103, '#f5a3b5') + cone(235, '#fff3cf')
  /* zh ch sh：左边一样、右边长颈鹿；h 往右挪左边那个字母的宽度 */
  var ADV = { a: 221.1, o: 219.2, e: 210.6, i: 108.6, u: 227.9, 'ü': 227.9, r: 171.1, b: 222.1, m: 324, p: 225, f: 144.2, d: 228.8, t: 160.6, n: 227.9, l: 108.6, g: 216.3, k: 199, h: 225.9, j: 114.4, q: 217.3, x: 208.6, z: 200, c: 196.1, s: 185.6, y: 203.8, w: 298 } /* 字体里每个字母多宽 */
  ;['z', 'c', 's'].forEach(function (c) { PICS[c + 'h'] = { z: ROAD, c: MOON, s: PICS.s }[c] + '<g transform="translate(' + ADV[c] + ',0)">' + PICS.h + '</g>' })
  /* 笔画：一笔一条中线，粗 36 */
  var STROKES = {
    b: ['M66 10 V282', 'M66 190 C84 132 112 119 143 119 C186 119 206 150 206 200 C206 250 181 287 138 287 C108 287 84 280 66 262'],
    p: ['M66 122 V374', 'M66 184 C82 136 110 119 141 119 C186 119 209 150 209 200 C209 250 184 287 141 287 C108 287 84 276 66 254'],
    m: ['M70 122 V282', 'M70 180 C88 134 112 119 136 119 C166 119 184 136 184 172 V282', 'M184 180 C201 134 226 119 252 119 C280 119 296 136 296 172 V282'],
    f: ['M164 14 C122 0 90 16 90 68 V282', 'M46 122 H138'],
    d: ['M192 137 C172 124 152 118 132 118 C88 118 58 156 58 212 C58 260 80 288 118 288 C150 288 178 262 198 232', 'M200 10 V205 C200 240 205 262 212 282'],
    t: ['M82 64 V245 C82 275 96 288 118 288 C132 288 142 284 150 280', 'M44 123 H144'],
    n: ['M60 122 C66 150 68 180 68 282', 'M68 196 C82 150 118 118 150 118 C186 118 204 144 204 200 V282'],
    l: ['M74 10 V240 L76 282'],
    g: ['M190 134 C170 124 155 118 138 118 C88 118 58 158 58 214 C58 258 76 284 110 284 C142 284 172 258 192 228', 'M192 134 V310 C192 350 162 374 124 374 C104 374 86 367 74 359'],
    k: ['M66 10 V282', 'M172 117 L100 188 L178 284'],
    h: ['M66 10 V282', 'M66 196 C80 150 116 118 148 118 C184 118 202 144 202 200 V282'],
    j: ['M79 122 V300 C79 350 60 374 28 374 C14 374 4 371 -4 367', 'M80 33 a8 8 0 1 1 -0.1 0'],
    q: ['M190 134 C172 124 156 118 138 118 C88 118 58 156 58 212 C58 260 82 287 118 287 C150 287 176 262 191 236', 'M191 124 V376'],
    x: ['M62 118 L187 286', 'M187 118 L62 286'],
    z: ['M56 119 H180 L60 285 H184'],
    c: ['M180 126 C166 120 152 116 136 116 C88 116 56 152 56 204 C56 256 88 289 134 289 C152 289 168 284 182 276'],
    s: ['M170 126 C156 120 140 116 120 116 C84 116 64 134 64 160 C64 190 90 194 120 202 C152 210 172 218 172 246 C172 274 146 288 114 288 C92 288 74 284 58 274'],
    r: ['M59 122 C64 150 68 180 68 282', 'M68 212 C84 162 112 118 143 118 C163 118 170 134 172 150'],
    y: ['M50 120 L124 290', 'M196 120 L131 286 C110 344 92 373 62 374 C48 374 38 371 30 367'],
    w: ['M50 120 L101 284 L168 128 L235 284 L286 120']
  }
  function shift(d, dx) { return '<g transform="translate(' + dx + ',0)">' + d + '</g>' }
  /* 一笔也可以是 [线, 往右挪多少] */
  ;['z', 'c', 's'].forEach(function (c) { STROKES[c + 'h'] = STROKES[c].concat(STROKES.h.map(function (d) { return [d, ADV[c]] })) })
  var CX = { b: 135, p: 134, m: 180, f: 105, d: 136, t: 96, n: 131, l: 75, g: 125, k: 130, h: 132, a: 132, o: 129, e: 135, i: 74, u: 138, 'ü': 138, j: 46, q: 127, x: 125, z: 121, c: 119, s: 116, r: 114, y: 118, w: 169, zh: 230, ch: 227, sh: 222 }
  var SZ = { zh: 0.8, ch: 0.8, sh: 0.8 } /* 两个字母的宽，缩小一点才放得下 */
  var W0 = 380, H0 = 420, K = 1.35
  /* 两个韵母字母合成的（ai、üe…）；zh ch sh 另有自己的画法（SZ） */
  function dbl(c) { return c.length > 1 && !SZ[c] }
  function box(c, inner) { var z = SZ[c] || 1; return '<g transform="translate(' + (190 - (CX[c] || 135) * z) + ',' + (z === 1 ? 16 : 54) + ') scale(' + z + ')">' + inner + '</g>' }
  function gl(c, col) { if (dbl(c)) return split(c).map(function (p) { return '<g transform="translate(' + p.off + ',0)">' + gl(p.c, col) + '</g>' }).join('')
    return '<text x="20" y="300" font-family="PK" font-size="393.8" fill="' + (col || RED) + '" stroke="#fffaf0" stroke-width="12" paint-order="stroke" stroke-linejoin="round">' + c + '</text>' }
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
  /* 舌尖：顶住上牙后面 / 放下来。牙和舌头画在张开的嘴里 */
  function tongue(up) {
    return oval([104, 78, 76, 52]) + '<path d="M116 98 Q180 70 244 98 L240 116 Q180 100 120 116Z" fill="#fff"' + ST + '/>' +
      (up ? '<path d="M126 164 Q138 112 180 104 Q222 112 234 164 Q180 194 126 164Z" fill="#f2959b"' + ST + '/><path d="M180 122V158"' : '<path d="M122 158 Q180 128 238 158 Q222 182 180 182 Q138 182 122 158Z" fill="#f2959b"' + ST + '/><path d="M180 150V170"') + ' stroke="#c9626a" stroke-width="5" stroke-linecap="round"/>'
  }
  var AIR = '<path d="M296 104q30-14 54-4M302 132h54M296 160q30 14 54 4" fill="none" stroke="' + BLUE + '" stroke-width="7" stroke-linecap="round"/>'
  /* 侧面剖开看舌根：k 顶住（shut）、放开（open）、靠近（near）。脸朝右 */
  function side(how) {
    var T = how === 'shut' ? 'M104 262 Q84 150 104 104 Q128 82 156 108 Q180 146 250 160 Q256 178 236 184 Q180 190 160 262Z' : how === 'near' ? 'M104 262 Q88 170 110 132 Q132 112 158 130 Q184 156 250 164 Q256 180 236 186 Q180 192 160 262Z' : 'M104 262 Q90 200 116 168 Q150 146 184 158 Q220 168 250 170 Q256 184 236 188 Q180 196 160 262Z'
    return '<path d="M34 264 V60 Q40 4 130 4 H232 Q240 26 276 62 Q286 78 258 84 Q256 92 268 100 Q284 112 264 124 H250 V166 Q276 168 270 186 Q256 196 258 210 Q258 240 214 242 Q190 246 186 264Z" fill="#f6c9a0"' + ST + '/>' +
      '<path d="M84 264 Q66 130 104 94 Q150 74 210 92 Q236 100 246 122 H264 V168 H240 Q236 186 200 190 Q172 200 164 264Z" fill="' + IN + '"' + ST + '/><path d="' + T + '" fill="#f2959b"' + ST + '/>' +
      '<path d="M226 104h22v26q-12 8-22-4z" fill="#fff" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/><path d="M190 44q14 12 28 0" fill="none"' + ST + '/>'
  }
  Object.assign(MOUTH, {
    tip: tongue(true), drop: tongue(false), dropair: tongue(false) + AIR,
    nose: '<path d="M180 -6 Q194 24 202 44 Q180 58 158 44 Q166 24 180 -6Z" fill="#f6c9a0"' + ST + '/><path d="M148 52q-10 18-32 22M212 52q10 18 32 22" fill="none" stroke="' + BLUE + '" stroke-width="7" stroke-linecap="round"/><g transform="translate(18,76) scale(0.9)">' + tongue(true) + '</g>',
    sides: tongue(true) + '<path d="M66 118q-26-10-46 4M66 146q-26 10-46 0M294 118q26-10 46 4M294 146q26 10 46 0" fill="none" stroke="' + BLUE + '" stroke-width="7" stroke-linecap="round"/>',
    back: side('shut'), backopen: side('open'), backair: side('open') + AIR,
    breath: side('near') + '<path d="M284 118q14-22 32-8q22-8 26 12q18 8 4 24q-6 18-26 8q-22 10-30-10q-18-10-6-26z" fill="#eef6fb" stroke="' + BLUE + '" stroke-width="5"/><path d="M128 104Q190 104 244 146" fill="none" stroke="#a9d4ee" stroke-width="7" stroke-dasharray="14 12" stroke-linecap="round"/>'
  })
  /* 正面嘴：嘴角向两边（j q x，i y）、拢圆（u w） */
  function grin(gap) {
    return '<path d="M60 112 Q180 84 300 112 Q290 190 180 194 Q70 190 60 112Z" fill="' + LIP + '"' + ST + '/><path d="M86 122 Q180 102 274 122 Q258 172 180 174 Q102 172 86 122Z" fill="' + (gap ? IN : '#fff') + '"' + ST + '/>' +
      (gap ? '<path d="M94 120 Q180 104 266 120 L262 132 Q180 122 98 132Z M112 158 Q180 146 248 158 Q220 172 180 173 Q140 172 112 158Z" fill="#fff" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' : '<path d="M94 144 Q180 132 266 144M128 112L132 168M160 108V173M200 108V173M232 112L228 168" fill="none" stroke="' + INK + '" stroke-width="4"/>')
  }
  var HISS = '<path d="M312 132h44M308 150q24 8 46 6M308 114q24-8 46-6" fill="none" stroke="' + BLUE + '" stroke-width="6" stroke-linecap="round"/>'
  Object.assign(MOUTH, { smile: grin(0), smileopen: grin(1), smileair: shift(grin(1), -14) + AIR, smilehiss: shift(grin(0), -14) + shift(HISS, -6), round: oval([58, 54, 26, 24]) })
  /* 侧面剖开看舌尖：flat 平着顶在牙齿背后（z c s），up 翘起来（zh ch sh r）；touch 顶住、不写就是松开一条缝 */
  function tip2(up, touch) {
    var T = up ? (touch ? 'M104 262 Q92 200 120 178 Q152 162 170 128 Q178 90 200 92 Q218 98 208 134 Q198 170 178 188 Q166 210 160 262Z' : 'M104 262 Q92 204 120 184 Q154 170 172 140 Q180 110 202 112 Q218 118 210 146 Q200 176 180 192 Q166 214 160 262Z')
      : (touch ? 'M104 262 Q92 194 122 168 Q156 146 214 124 Q230 120 230 136 Q228 154 202 166 Q176 186 160 262Z' : 'M104 262 Q92 200 122 176 Q158 160 212 144 Q228 142 228 154 Q226 168 202 176 Q176 192 160 262Z')
    return side('open').replace(/<path d="M104 262[^>]*>/, '<path d="' + T + '" fill="#f2959b"' + ST + '/>')
  }
  Object.assign(MOUTH, { flat: tip2(0, 1), flatopen: tip2(0, 0), flatair: tip2(0, 0) + AIR, flathiss: tip2(0, 0) + shift(HISS, -18), up: tip2(1, 1), upopen: tip2(1, 0), upair: tip2(1, 0) + AIR, uphiss: tip2(1, 0) + shift(HISS, -18),
    upvoice: tip2(1, 0) + '<path d="M66 196q-12 12 0 24t0 24M48 196q-12 12 0 24t0 24" fill="none" stroke="' + BLUE + '" stroke-width="7" stroke-linecap="round"/>' })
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
  function line(d, w, cap) {
    var dx = 0; if (Array.isArray(d)) { dx = d[1]; d = d[0] }
    return shift('<path class="ap" d="' + d + '" fill="none" stroke="' + RED + '" stroke-width="' + w + '"' + (cap ? ' stroke-linecap="' + cap + '"' : '') + ' stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>', dx)
  }
  function stroke(c, k, at) {
    return S(GX, GY, 480, 308, '<g transform="translate(' + (240 - CX[c] / 2) + ',54) scale(0.5)">' + line(STROKES[c][k], 36, 'round') + '</g>', at, { scale: 1.3, draw: true, dur: 0.9 })
  }
  function you(b, x, y, n, dur) { return S(x, y, 330, 96, '<rect x="3" y="3" width="324" height="90" rx="45" fill="' + GREEN + '"' + ST + '/><rect x="46" y="20" width="22" height="36" rx="11" fill="#fff"/><path d="M36 42q0 26 21 26t21-26M57 68v12" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><text x="200" y="63" font-family="KL" font-size="46" text-anchor="middle" fill="#fff">轮到你了</text>', [b, '☆#' + n], { out: [b, '☆#' + n, dur] }) }
  function trace(c, d, at, out) {
    return S(560, 500, W0 * K, H0 * K, big(box(c, line(d, 37))), at, { out: out, draw: true, dur: 0.7, anim: 'fade', track: SL })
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
    return S(x, y, w, h, '<rect x="4" y="4" width="' + (w - 8) + '" height="' + (h - 8) + '" rx="30" fill="#fffdf6"' + ST + '/><text x="' + w / 2 + '" y="' + (h / 2 + size * ((o && o.low) || /[ǖǘǚǜ]/.test(s) ? 0.4 : 0.25)) + '" font-family="PK" font-size="' + size + '" text-anchor="middle" fill="' + col + '">' + s + '</text>', at, o)
  }
  function burst(x, y, at) { return S(x, y, 700, 460, '<path d="M60 60l54 40M640 60l-54 40M60 400l54-40M640 400l-54-40M350 6v52M350 402v52" stroke="#f2b632" stroke-width="14" stroke-linecap="round"/>', at, { anim: 'pop', out: [at[0], at[1], (at[2] || 0) + 0.9] }) }
  var Y1 = 470
  /* 两边的卡从 from 走到中间，碰到（hit 锚点）变成音节 */
  function meet(ini, fin, syl, go, hit) {
    var fw = tailOf(fin.slice(0, -1)) ? (fin.length > 3 ? 440 : 360) : 300
    var A = function (x, s, col, dx) { return card(x, Y1, col === RED ? fw : 300, 340, s, 220, col, [0, 0.2], { low: /^ü[1-4]/.test(fin), track: [[go, dx, 0, 0.55]], out: hit, outDur: 0.08 }) }
    return [A(480, ini, INIC, 320), A(1440, toned(fin), RED, -320 + (fw - 300) / 2), burst(960, Y1, hit),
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
    sc.els[0].track = [[[0, '☆', d - 0.35], 320, 0, 0.5]]; sc.els[1].track = [[[0, '☆', d - 0.35], -320 + (sc.els[1].w - 300) / 2, 0, 0.5]]
    sc.els.push(think(0, d))
    return sc
  }

  /* ---- 三拼：三张卡，下面三个点，手点一下亮一个 ---- */
  var X3 = [440, 960, 1480], Y3 = 400, DOT = 625
  var HAND = '<path d="M62 96 V26 Q62 6 78 6 Q94 6 94 26 V84 Q108 74 118 86 Q132 80 138 94 Q154 92 154 110 V142 Q152 186 108 188 H88 Q62 188 50 162 L30 124 Q24 108 38 104 Q50 102 62 122Z" fill="#f6c9a0"' + ST + '/><path d="M94 84V110M118 88V112M138 96V114" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>'
  /* sets：每一遍的三个锚点 [[a1,a2,a3], …]；xs 三个点的 x；out 手什么时候走 */
  function taps(sets, xs, y, at, out) {
    var e = [], tr = [], x0 = xs[0]
    xs.forEach(function (x) { e.push(S(x, y, 60, 60, '<circle cx="30" cy="30" r="22" fill="#fffdf6"' + ST + '/>', at, { out: out, anim: 'fade' })) })
    sets.forEach(function (A) {
      A.forEach(function (a, i) {
        var t = a[2] || 0
        tr.push([[a[0], a[1], t - 0.16], xs[i] - x0, 0, 0.1], [[a[0], a[1], t], xs[i] - x0, -34, 0.06], [[a[0], a[1], t + 0.12], xs[i] - x0, 0, 0.08])
        e.push(S(xs[i], y, 60, 60, '<circle cx="30" cy="30" r="24" fill="#f2b632"' + ST + '/>', [a[0], a[1], t + 0.03], { out: [a[0], a[1], t + 0.4], outDur: 0.12, sfx: false }))
      })
    })
    e.push(S(x0 + 14, y + 128, 180, 196, HAND, at, { track: tr, out: out, anim: 'fade' }))
    return e
  }
  function three(ini, med, fin, syl, go, hit) {
    var full = toned(syl), I = ini.length
    var fw = tailOf(fin.slice(0, -1)) ? (fin.length > 3 ? 400 : 320) : 280
    var A = function (x, s, col, dx) { return card(x, Y3, col === RED ? fw : 280, 300, s, 200, col, [0, 0.2], { track: [[go, dx, 0, 0.45]], out: hit, outDur: 0.08 }) }
    return [A(X3[0], ini, INIC, 240), A(X3[1], med, GREEN, 0), A(X3[2], toned(fin), RED, -240 + (fw - 280) / 2), burst(960, Y3, hit),
      card(960, Y3, 720, 320, '<tspan fill="' + INIC + '">' + ini + '</tspan><tspan fill="' + GREEN + '">' + full.slice(I, I + 1) + '</tspan><tspan fill="' + RED + '">' + full.slice(I + 1) + '</tspan>', 230, INK, hit, { glow: hit })]
  }
  function keys3(b, ini, med, fin, n) { var q = n ? '#' + n : ''; return [[b, '[' + ini + ']' + q], [b, tag(med + '1') + q], [b, tag(fin) + q]] }
  function blend3(ini, med, fin, syl) {
    var T = tag(syl), a = keys3(0, ini, med, fin), b = keys3(1, ini, med, fin), p = [ini, med + '1', fin]
    var show = ini + '、' + med + '、' + toned(fin)
    var sc = { tag: '拼一拼 | 三个音', beats: [P('三个音，手点三下：' + show, '三个音，手，点三下。{' + p.join('}{') + '}'), P('越点越快：' + toned(syl) + '！', '越点越快。{' + p.join('!}{') + '!}{_0.1}{' + syl + '}'), P('跟我读：' + toned(syl), '跟我读。{' + syl + '}{_1.6}{' + syl + '}{_1.6}', { pause: 0.3 })],
      els: three(ini, med, fin, syl, [1, T, -0.4], [1, T]) }
    a.forEach(function (k, i) { sc.els[i].glow = k; sc.els[i].glow2 = b[i] })
    sc.els[4].glow2 = [2, T]
    sc.els = sc.els.concat(taps([a, b], X3, DOT, [0, 0.4], [1, T, -0.1]), [you(2, 960, 790, 1, 1.6), you(2, 960, 790, 2, 1.6)])
    return sc
  }
  function turn3(ini, med, fin, syl, first, d) {
    d = d || 3
    var T = tag(syl), a = keys3(0, ini, med, fin), Q = '{' + syl + '}', mv = [0, '☆', d - 0.35]
    var sc = { tag: '拼一拼 | 三个音', beats: [P(first + ini + '、' + med + '、' + toned(fin), first + '{' + ini + '}{' + med + '1}{' + fin + '}{_' + d + '}', { rate: '-8%' }), P(toned(syl), Q + '{_0.35}' + Q + '{_0.5}', { pause: 0.3 })],
      els: three(ini, med, fin, syl, mv, [1, T, 0.12]) }
    a.forEach(function (k, i) { sc.els[i].glow = k })
    sc.els = sc.els.concat(taps([a], X3, DOT, [0, 0.3], [0, '☆']), [think(0, d)])
    return sc
  }

  /* ================= 两个字母合成一个音（第 9 课起，2026-12-25） =================
   * slide(c, {...})       认一认：两张画凑到一起 → 读音 → 嘴形从前一个滑到后一个 → 跟读 → 写 → 口诀
   * lip(from, keys, ...)  会动的嘴：keys [[锚点, 'a', 秒], …] 到时滑成那个嘴形（shut a o e i u ü r；r 是舌尖卷起来）
   * hats(tag, beats, L)   声调标在哪：几张卡，小帽子（声调）落到该戴的字母上
   * hatTurn(syl, …)       帽子戴在谁头上：想 3 秒再落
   * two(c1, c2, D)        别弄混：两张嘴并排，看从谁开始
   * lipQuiz(L, right, …)  看嘴形滑，猜是哪一个
   */
  var CUP = 'M48 104 V218 Q50 302 124 302 Q206 302 208 218 V104 Z'
  var CUPS = '<path d="M206 130 Q250 128 250 172 Q250 214 200 216" fill="none"' + ST + '/><path d="' + CUP + '" fill="#fffaf0"' + ST + '/><path d="M52 150 Q90 138 128 150 T205 150 V218 Q203 299 124 299 Q53 299 51 218 Z" fill="#9fcbea"/><path d="' + CUP + '" fill="none"' + ST + '/>'
  /* 六个单韵母的画，和第 1 课 lessons/py01 一样 */
  Object.assign(PICS, {
    a: '<path d="M160 146 C200 138 204 182 202 222 C201 262 214 286 242 268" fill="none" stroke="' + INK + '" stroke-width="58" stroke-linecap="round"/><ellipse cx="120" cy="202" rx="86" ry="98" fill="#b9cad7"' + ST + '/><path d="M160 146 C200 138 204 182 202 222 C201 262 214 286 242 268" fill="none" stroke="#b9cad7" stroke-width="46" stroke-linecap="round"/><path d="M184 180 Q176 208 178 238" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/><path d="M206 176h16M208 202h16M208 228h15" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/><path d="M84 142 C36 118 10 160 20 212 C28 254 68 262 88 232 C100 210 102 160 84 142 Z" fill="#9db1c1"' + ST + '/><path d="M74 164 C48 154 36 178 42 208 C48 230 66 232 76 214" fill="none" stroke="#f0b9c0" stroke-width="12" stroke-linecap="round"/><circle cx="144" cy="172" r="10" fill="' + INK + '"/><circle cx="147" cy="169" r="3.5" fill="#fff"/><path d="M122 250 Q140 268 160 252" fill="none"' + ST + '/>',
    o: '<circle cx="129" cy="202" r="96" fill="#d9a066"' + ST + '/><path d="M129 112 C185 112 215 155 212 200 C214 232 198 236 192 262 C174 292 150 276 128 292 C104 280 80 294 66 264 C58 240 44 232 46 200 C44 150 80 112 129 112 Z" fill="#f3a6b8"/><circle cx="129" cy="202" r="40" fill="#f2ecdf"' + ST + '/><path d="M80 160l12 8M150 135l4 13M185 185l-12 6M95 250l10-9M165 245l6 11M70 210l13 0M118 140l-9 9" stroke="#fff" stroke-width="8" stroke-linecap="round"/>',
    e: '<path d="M95 296 L88 326 M150 298 L156 326" ' + ST + '/><path d="M78 206 L222 206 A97 97 0 1 0 200 268 Z" fill="#8cc78a"' + ST + '/><path d="M96 208 L216 208 L198 264 Z" fill="#7c2f2b"/><path d="M130 208l12 18 12-18M170 208l12 18 12-18" fill="#fff" stroke="' + INK + '" stroke-width="4"/><circle cx="140" cy="152" r="20" fill="#fff"' + ST + '/><circle cx="146" cy="154" r="8" fill="' + INK + '"/><path d="M80 112 L70 84 M170 108 L182 82" ' + ST + '/>',
    i: '<rect x="48" y="108" width="54" height="196" rx="6" fill="#fbe9c6"' + ST + '/><path d="M50 118 Q58 150 66 122 Q76 176 86 124 Q94 146 101 118" fill="#fff"' + ST + '/><path d="M75 106V84"' + ST + '/><path d="M75 4 Q106 44 90 70 Q75 86 60 70 Q44 44 75 4 Z" fill="#f59a3c"' + ST + '/><path d="M75 36 Q88 56 75 74 Q62 56 75 36 Z" fill="#ffe27a"/>',
    u: CUPS, 'ü': '<circle cx="92" cy="41" r="25" fill="#dff1fb"' + ST + '/><circle cx="173" cy="41" r="25" fill="#dff1fb"' + ST + '/><path d="M80 34q4-9 13-9M161 34q4-9 13-9" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>' + CUPS
  })
  /* 笔画；'.75' 是一个点（圆心 x，y 都是 41） */
  Object.assign(STROKES, {
    a: ['M193 120 C160 108 130 112 112 122 C78 142 58 175 58 215 C58 262 80 290 102 287 C140 283 180 225 193 165', 'M193 112 V215 C194 255 198 280 204 298'],
    o: ['M150 118 C95 100 56 145 56 202 C56 255 88 288 129 288 C172 288 203 255 203 202 C203 150 172 112 135 115'],
    e: ['M57 193 H193 C193 140 165 114 127 114 C85 114 55 150 55 205 C55 258 88 288 135 288 C165 288 190 280 209 270'],
    i: ['M75 108 V296', '.75'], u: ['M66 108 V215 C66 265 80 288 110 288 C145 288 185 245 198 225', 'M199 108 V215 C200 255 207 282 213 296'],
    'ü': ['M66 108 V215 C66 265 80 288 110 288 C145 288 185 245 198 225', 'M199 108 V215 C200 255 207 282 213 296', '.92', '.173']
  })
  /* er 的 r：怪兽耳朵边长出的小芽，就是第 7 课 r 那株，不要土堆 */
  var SPROUT = PICS.r.slice(PICS.r.indexOf('/>') + 2)
  var LG = 26
  /* 'ai' → [{ c, off }]，两个字母之间比字体多让 LG */
  function split(c) { var x = 0; return c.split('').map(function (k) { var r = { c: k, off: x }; x += ADV[k] + LG; return r }) }
  function wide(c) { return split(c).reduce(function (a, p) { return a + ADV[p.c] }, 0) + LG * (c.length - 1) }
  function picOf(k, c) { return c === 'er' && k === 'r' ? SPROUT : PICS[k] }
  ;['ai', 'ei', 'ui', 'ao', 'ou', 'iu', 'ie', 'üe', 'er', 'an', 'en', 'in', 'un', 'ün', 'ian', 'ang', 'eng', 'ing', 'ong'].forEach(function (c) {
    CX[c] = 20 + wide(c) / 2
    PICS[c] = split(c).map(function (p) { return '<g transform="translate(' + p.off + ',0)">' + picOf(p.c, c) + '</g>' }).join('')
  })

  /* ---- 会动的嘴 ---- [外 rx, 外 ry, 里 rx, 里 ry] */
  var LIPS = { shut: [92, 30, 86, 2], a: [105, 108, 72, 76], o: [82, 88, 46, 52], e: [128, 70, 94, 36], i: [140, 48, 108, 20], u: [58, 60, 22, 24], 'ü': [50, 46, 15, 12], r: [112, 82, 80, 52] }
  var DECO = {
    a: '<path d="M124 84 Q180 58 236 84 Q180 104 124 84Z" fill="#fff"/><ellipse cx="180" cy="180" rx="44" ry="20" fill="#ef9aa0"/>',
    e: '<path d="M106 114 Q180 92 254 114 Q180 124 106 114Z" fill="#fff"/>',
    i: '<rect x="82" y="118" width="196" height="24" rx="10" fill="#fff"/><path d="M82 130H278M112 118V142M146 114V146M180 112V148M214 114V146M248 118V142" stroke="' + INK + '" stroke-width="3"/>',
    r: '<path d="M116 104 Q180 78 244 104 Q180 118 116 104Z" fill="#fff"/><path d="M128 162 Q132 128 168 124 Q176 98 196 106 Q212 116 196 130 Q230 134 234 160 Q180 192 128 162Z" fill="#f2959b"' + ST + '/><path d="M176 130 Q180 114 192 116" fill="none" stroke="#c9626a" stroke-width="5" stroke-linecap="round"/>'
  }
  /* 收尾（第 12、13 课）。n：舌尖顶住上牙后面（正面看得见）；ng 正面嘴不动，看侧面。half 是 ian 里的 a，只张一半 */
  LIPS.n = [104, 70, 76, 44]; LIPS.half = [126, 82, 90, 48]; DECO.half = DECO.e
  DECO.n = '<path d="M116 98 Q180 70 244 98 L240 116 Q180 100 120 116Z" fill="#fff"' + ST + '/><path d="M126 164 Q138 112 180 104 Q222 112 234 164 Q180 194 126 164Z" fill="#f2959b"' + ST + '/><path d="M180 122V158" stroke="#c9626a" stroke-width="5" stroke-linecap="round"/>'
  /* 侧面剖开的脸，舌头会动：每个是同样五段线的控制点，可以从一个滑到另一个。名字前面加 @：@a @e @i @o @u @ü 是韵母，@n 舌尖顶住，@ng 舌根往后抬 */
  var TG = {
    '@a': [90, 205, 114, 178, 146, 162, 184, 168, 220, 174, 250, 174, 256, 186, 236, 190, 180, 198, 160, 262],
    '@e': [90, 190, 112, 156, 142, 140, 184, 156, 220, 168, 250, 172, 256, 184, 236, 188, 180, 196, 160, 262],
    '@i': [94, 204, 126, 168, 164, 128, 204, 136, 234, 148, 250, 168, 256, 182, 236, 188, 182, 196, 160, 262],
    '@o': [88, 184, 108, 144, 134, 128, 166, 152, 204, 176, 246, 176, 252, 188, 234, 191, 180, 198, 160, 262],
    '@n': [92, 208, 118, 186, 152, 172, 180, 150, 196, 112, 212, 104, 230, 108, 224, 136, 206, 186, 160, 262],
    '@ng': [84, 150, 104, 104, 128, 82, 156, 108, 180, 146, 250, 164, 256, 180, 236, 186, 180, 190, 160, 262]
  }
  TG['@u'] = TG['@o']; TG['@ü'] = TG['@i']
  var SIDE0 = side('open').split(/<path d="M104 262[^>]*>/)
  var HUM = '<path d="M280 92q26 6 36 32M298 74q34 8 44 42" fill="none" stroke="' + BLUE + '" stroke-width="8" stroke-linecap="round"/>'
  function sideHTML(a, b, p) {
    var q = TG[a].map(function (v, i) { return (v + (TG[b][i] - v) * p).toFixed(1) }), d = 'M104 262', nz = function (k) { return /^@n/.test(k) ? 1 : 0 }
    for (var i = 0; i < 20; i += 4) d += ' Q' + q.slice(i, i + 4).join(' ')
    var w = nz(a) * (1 - p) + nz(b) * p, dot = b === '@n' ? [214, 102] : b === '@ng' ? [112, 96] : null
    return SIDE0[0] + '<path d="' + d + 'Z" fill="#f2959b"' + ST + '/>' + SIDE0[1] +
      (dot && p > 0.6 ? '<circle cx="' + dot[0] + '" cy="' + dot[1] + '" r="26" fill="none" stroke="' + GREEN + '" stroke-width="8" opacity="' + ((p - 0.6) / 0.4).toFixed(2) + '"/>' : '') + (w > 0.3 ? '<g opacity="' + ((w - 0.3) / 0.7).toFixed(2) + '">' + HUM + '</g>' : '')
  }
  /* 从 a 滑到 b，走到 p（0～1）时的样子；render.html 每一帧来取 */
  function lipHTML(a, b, p) {
    if (a[0] === '@') return sideHTML(a, b, p)
    var A = LIPS[a], B = LIPS[b], d = A.map(function (v, i) { return v + (B[i] - v) * p })
    function deco(k, w) { return DECO[k] && w > 0.01 ? '<g opacity="' + w.toFixed(3) + '" transform="translate(180,130) scale(' + (d[2] / LIPS[k][2]).toFixed(4) + ',' + (d[3] / LIPS[k][3]).toFixed(4) + ') translate(-180,-130)">' + DECO[k] + '</g>' : '' }
    var q = a === b ? 1 : p
    return oval(d) + (a === b ? '' : deco(a, Math.max(0, 1 - q * 2))) + deco(b, Math.max(0, q * 2 - 1))
  }
  function lip(from, keys, x, y, at, o) { return Object.assign({ t: 'lip', x: x, y: y, w: 360, h: 270, from: from, keys: keys, at: at, anim: 'pop', scale: 1.2 }, o || {}) }
  function on(a, dt) { return typeof a[1] === 'string' ? [a[0], a[1], (a[2] || 0) + dt] : [a[0], (a[1] || 0) + dt] }
  /* 一声的时刻 at → 嘴先摆好前一个，声音出来后滑到后一个 */
  function glide(a, b, ats, d, late) { return [].concat.apply([], ats.map(function (t) { return [[on(t, -0.32), a, 0.24], [on(t, late || 0.14), b, d || 0.42]] })) }
  /* 收尾是 n、ng 的：收得晚一点（LATE 秒后才动） */
  var LATE = 0.3
  function tailOf(c) { var m = /^.+?(ng?)$/.exec(c); return m && c.length > 1 ? m[1] : null }

  /* 嘴下面的滑道：两头是两个字母，小球跟着声音滑过去 */
  function rail(a, b, x, y, ats, at, o, late) {
    var W = 460, tr = []
    ats.forEach(function (t) { tr.push([on(t, -0.32), 0, 0, 0.2], [on(t, late || 0.14), W - 200 - (b.length > 1 ? 16 : 0), 0, 0.42]) })
    var chip = function (cx, s) { return '<circle cx="' + cx + '" cy="50" r="44" fill="#fffdf6"' + ST + '/><text x="' + cx + '" y="' + (s === 'ü' ? 72 : 66) + '" font-family="PK" font-size="' + (s.length > 1 ? 44 : 66) + '" text-anchor="middle" fill="' + RED + '">' + s + '</text>' }
    return [S(x, y, W, 100, '<path d="M94 50H366" stroke="#d8c3a0" stroke-width="16" stroke-linecap="round"/><path d="M196 36l16 14-16 14M246 36l16 14-16 14" fill="none" stroke="#fffaf0" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>' + chip(50, a) + chip(410, b), at, Object.assign({ anim: 'fade' }, o || {})),
      S(x - W / 2 + 100, y, 40, 40, '<circle cx="20" cy="20" r="16" fill="#f2b632"' + ST + '/>', at, Object.assign({ anim: 'fade', track: tr }, o || {}))]
  }
  function dotOr(d, w, inner) { return d[0] === '.' ? '<circle cx="' + d.slice(1) + '" cy="41" r="25" fill="' + RED + '"/>' : '<path class="ap" d="' + d + '" fill="none" stroke="' + RED + '" stroke-width="' + w + '" stroke-linecap="' + (inner ? 'butt' : 'round') + '" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>' }

  /* 认一认（两个字母）。D：p/ps 画（字幕/念），hit 念到哪个词两张画碰到一起，m/ms 嘴形怎么变（ms 里念出前后两个音），a2 后一个嘴形的锚点（默认后一个字母的读音），
   * mid 滑过去那句的字幕、念的（可省），r 口诀，k 这个韵母的读音（默认一声），b2 后一个嘴形（默认后一个字母） */
  function slide(c, D) {
    var k = D.k || c + '1', T = tag(k), Q = '{' + k + '}', L = split(c), a = c[0], b = D.b2 || c[1], cx = 20 + wide(c) / 2
    var A1 = [2, tag(a + '1')], A2 = D.a2 || [2, tag(c[1] + '1')], w2 = c === 'er' ? '再写 r' : '再写 ' + c[1]
    var beats = [P(D.p, D.ps), P('它读 ' + c, '它读，{_0.15}' + Q, { pause: 0.35 }), P(D.m, D.ms),
      P(D.mid || '中间不断，滑过去：' + c, (D.mids || '中间不断，滑过去。') + Q), P('跟我读：' + c, '跟我读。' + Q + '{_1.7}' + Q + '{_1.7}'),
      P('先写 ' + a + '，' + w2, '先写，{' + a + '1}' + (D.w2 || '再写，{' + c[1] + '1}')), P(D.r + '，' + c + ' ' + c + ' ' + c, D.r + '，' + Q + Q + Q, { pause: 0.3 })]
    var els = [], gx = 560, gy = 470
    /* 整个往右放一点等画讲完再到左边：和 letter 一样的走位 */
    var W2 = D.w2 ? [5, D.w2k] : [5, tag(c[1] + '1') + (c[0] === c[1] ? '#2' : '')]
    L.forEach(function (p, j) {
      var x = gx + (20 + p.off + ADV[p.c] / 2 - cx) * K, own = 20 + ADV[p.c] / 2, dir = j ? 1 : -1
      var bx = function (inner) { return big('<g transform="translate(' + (190 - own) + ',16)">' + inner + '</g>') }
      var far = [[[0, 0], 400 + dir * 190, 0, 0.01], [[0, D.hit, -0.1], 400, 0, 0.5], [[2, -0.25], 0, 0, 0.55]]
      els.push(S(x, gy, W0 * K, H0 * K, bx(picOf(p.c, c)), [0, 0.2 + j * 0.25], { dim: [1, 0.2], glow: [6, 0.1], track: far }))
      STROKES[p.c].forEach(function (d, i) { els.push(S(x, gy, W0 * K, H0 * K, bx(dotOr(d, 37, true)), [1, 0.1 + i * 0.28], Object.assign({ out: [1, T, 0.9], anim: 'fade', track: SL }, d[0] === '.' ? {} : { draw: true, dur: 0.6 }))) })
      els.push(S(x, gy, W0 * K, H0 * K, bx(gl(p.c)), [1, T, 0.75], { anim: 'fade', glow: j ? A2 : A1, glow2: [6, T], track: SL }))
    })
    var says = [[3, T], [4, T], [4, '☆#1', 0.55], [4, T + '#2'], [4, '☆#2', 0.55]]
    els.push(lip('shut', [[A1, a, 0.25], [A2, b, 0.4]].concat(glide(a, b, says)), 1330, 385, [2, 0.1], { out: [5, 0] }),
      lbl(1330, 595, D.l, INK, [2, 0.3], { size: 50, out: [5, 0] }))
    els = els.concat(rail(a, c[1], 1330, 698, says, [3, 0.1], { out: [5, 0] }))
    els.push(you(4, 1330, 824, 1, 1.7), you(4, 1330, 824, 2, 1.7), gridBox([5, 0]))
    L.forEach(function (p, j) {
      STROKES[p.c].forEach(function (d, i) {
        els.push(S(GX, GY, 480, 308, '<g transform="translate(' + (240 + (p.off - cx) * 0.5) + ',54) scale(0.5)">' + dotOr(d, 36) + '</g>', on(j ? W2 : [5, tag(a + '1')], i * 0.4), d[0] === '.' ? { scale: 1.3, sfx: false } : { scale: 1.3, draw: true, dur: STROKES[p.c].length > 1 ? 0.6 : 1 }))
      })
    })
    els.push(lbl(gx, 815, D.r, INK, [6, 0], { size: 56 }))
    return { tag: '认一认 | ' + c, beats: beats, els: els }
  }

  /* 认一认（an en in un ün ang eng ing ong）：样子同 slide()，右边两张图：正面嘴 + 侧面剖开的脸，最后舌尖顶住 / 舌根往后抬。
   * D：p/ps/hit 画，m/ms 嘴形（ms 里要念到 a2 那个词时收尾），a1 前一个嘴形的锚点（默认前一个字母的读音），a2 收尾的锚点，l 前一个嘴形的字，r 口诀，mid 要不要「中间不断」那句 */
  function nasal(c, D) {
    var T = tag(c + '1'), Q = '{' + c + '1}', L = split(c), a = c[0], N = tailOf(c), cx = 20 + wide(c) / 2, z = L.length > 2 ? 0.7 : 1
    var A1 = D.a1 || [2, tag(a + '1')], A2 = D.a2, R = D.mid ? 4 : 3, W = R + 1, E = R + 2, gx = 560, gy = 470
    var beats = [P(D.p, D.ps), P('它读 ' + c, '它读，{_0.15}' + Q, { pause: 0.35 }), P(D.m, D.ms)]
    if (D.mid) beats.push(P('中间不断，滑过去：' + c, '中间不断，滑过去。' + Q))
    beats.push(P('跟我读：' + c, '跟我读。' + Q + '{_1.7}' + Q + '{_1.7}'),
      P('先写 ' + a + '，再写 ' + (N === 'n' ? 'n' : 'n、g'), '先写，{' + a + '1}再写，{n}' + (N === 'ng' ? '{g}' : '')), P(D.r + '，' + c + ' ' + c + ' ' + c, D.r + '，' + Q + Q + Q, { pause: 0.3 }))
    var els = [], WA = [[W, tag(a + '1')], [W, '[n]'], [W, '[g]']]
    L.forEach(function (p, j) {
      var x = gx + (20 + p.off + ADV[p.c] / 2 - cx) * K * z, own = 20 + ADV[p.c] / 2, dir = j - (L.length - 1) / 2
      var bx = function (inner) { return big('<g transform="translate(' + (190 - own) + ',16)">' + inner + '</g>') }
      var far = [[[0, 0], 400 + dir * (L.length > 2 ? 230 : 380), 0, 0.01], [[0, D.hit, -0.1], 400, 0, 0.5], [[2, -0.25], 0, 0, 0.55]]
      els.push(S(x, gy, W0 * K, H0 * K, bx(picOf(p.c, c)), [0, 0.2 + j * 0.25], { scale: z, dim: [1, 0.2], glow: [E, 0.1], track: far }))
      STROKES[p.c].forEach(function (d, i) { els.push(S(x, gy, W0 * K, H0 * K, bx(dotOr(d, 37, true)), [1, 0.1 + i * 0.28], Object.assign({ scale: z, out: [1, T, 0.9], anim: 'fade', track: SL }, d[0] === '.' ? {} : { draw: true, dur: 0.6 }))) })
      els.push(S(x, gy, W0 * K, H0 * K, bx(gl(p.c)), [1, T, 0.75], { scale: z, anim: 'fade', glow: j ? A2 : A1, glow2: [E, T], track: SL }))
    })
    var says = [[R, T], [R, '☆#1', 0.55], [R, T + '#2'], [R, '☆#2', 0.55]], out = { out: [W, 0] }
    if (D.mid) says.unshift([3, T])
    var end = N === 'n' ? 'n' : a
    els.push(lip('shut', [[A1, a, 0.25], [A2, end, 0.4]].concat(glide(a, end, says, 0.35, LATE)), 1130, 375, [2, 0.1], { out: [W, 0], scale: 1.02 }),
      lip('@a', [[A1, '@' + a, 0.25], [A2, '@' + N, 0.4]].concat(glide('@' + a, '@' + N, says, 0.35, LATE)), 1540, 385, [2, 0.1], { out: [W, 0], scale: 1.02 }),
      lbl(1130, 580, D.l, INK, A1, { size: 50, out: [W, 0] }), lbl(1540, 580, N === 'n' ? '舌尖顶住' : '舌根往后抬', GREEN, A2, { size: 50, out: [W, 0] }))
    els = els.concat(rail(a, N, 1330, 694, says, [3, 0.1], out, LATE))
    els.push(you(R, 1330, 820, 1, 1.7), you(R, 1330, 820, 2, 1.7), gridBox([W, 0]))
    L.forEach(function (p, j) {
      STROKES[p.c].forEach(function (d, i) {
        els.push(S(GX, GY, 480, 308, '<g transform="translate(' + (240 + (p.off - cx) * 0.5) + ',54) scale(0.5)">' + dotOr(d, 36) + '</g>', on(WA[j], i * 0.4), d[0] === '.' ? { scale: 1.3, sfx: false } : { scale: 1.3, draw: true, dur: STROKES[p.c].length > 1 ? 0.6 : 1 }))
      })
    })
    els.push(lbl(gx, 815, D.r, INK, [E, 0], { size: 56 }))
    return { tag: '认一认 | ' + c, beats: beats, els: els }
  }

  /* ---- 声调像小帽子 ---- */
  var HAT = ['M14 40H86', 'M22 62L78 20', 'M16 24L50 60L84 24', 'M22 20L78 62']
  function vowelAt(s) { var v = ['a', 'o', 'e'].filter(function (x) { return s.indexOf(x) >= 0 })[0]; return v ? s.indexOf(v) : Math.max(s.lastIndexOf('i'), s.lastIndexOf('u'), s.lastIndexOf('ü')) }
  function span(s, i, col) { return s.slice(0, i) + '<tspan fill="' + col + '">' + s[i] + '</tspan>' + s.slice(i + 1) }
  /* 一张卡 + 一顶帽子：hit 时落到该戴的字母上，那个字母变红 */
  function hatCard(syl, x, y, w, h, size, at, hit, o) {
    o = o || {}
    var m = /^(.+)([1-4])$/.exec(syl), s = m[1], i = vowelAt(s), f = size / 393.8, tot = 0, cx0 = 0
    s.split('').forEach(function (k, j) { if (j < i) cx0 += ADV[k]; tot += ADV[k] })
    var vx = x + (cx0 + ADV[s[i]] / 2 - tot / 2) * f, vy = y + size * 0.25 - 262 * f, hs = size / 210, up = o.up || 150
    return [card(x, y, w, h, s, size, INK, at, { out: hit, outDur: 0.06 }), card(x, y, w, h, span(toned(syl), i, RED), size, INK, hit, { anim: 'fade', glow: o.glow || hit }),
      S(vx, vy, 100, 80, '<path d="' + HAT[m[2] - 1] + '" fill="none" stroke="#fffaf0" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/><path d="' + HAT[m[2] - 1] + '" fill="none" stroke="' + RED + '" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>', o.hatAt || on(at, 0.25), { scale: hs, out: on(hit, 0.05), outDur: 0.12,
        track: [[[0, 0], x - vx, -up, 0.01], [on(hit, -0.75), 0, -up, 0.3], [on(hit, -0.4), 0, 0, 0.4]] })]
  }
  /* 手写体的字里夹的字母换成拼音字体 */
  function pkIn(s) { return s.replace(/[a-zü]+/g, '<span style="font-family:PK;font-size:1.1em">$&</span>') }
  /* L：[{ s:'bai2', t:'有 a，戴在 a 头上', b:第几句, hit:锚点（默认那句的读音） }] */
  function hats(tagName, beats, L) {
    var g = L.length > 2 ? 580 : 760, e = []
    L.forEach(function (q, i) {
      var x = 960 + (i - (L.length - 1) / 2) * g
      e = e.concat(hatCard(q.s, x, 510, 500, 320, 200, [0, 0.2 + i * 0.2], q.hit || [q.b, tag(q.s), -0.05], { up: 190 }), [lbl(x, 745, pkIn(q.t), INK, [q.b, 0.1], { size: 50 })])
    })
    return { tag: tagName, beats: beats, els: e }
  }
  function hatTurn(syl, sub, say) {
    var T = tag(syl), base = syl.slice(0, -1)
    return { tag: '声调标在哪', beats: [P('小帽子，戴在谁头上？', '小帽子，戴在谁头上？{_3}', { rate: '-8%' }), P(sub, say, { pause: 0.5 })],
      els: hatCard(syl, 960, 500, 620, 340, 230, [0, 0.2], [1, 0.75], { up: 215, glow: [1, T] }).concat([think(0, 3)]) }
  }

  /* 别弄混：两张嘴并排。D：b0 开场句，b1 b2 各讲一个（念的里要有各自的读音），b3 规矩；ks 两个读音 */
  function two(c1, c2, D) {
    /* 第 18 课：D.tag 换章节名；b0、b3 可以不要；ends 后一个嘴形（er 的 r）；second 绿线画在后一个字母下面 */
    var ks = D.ks || [c1 + '1', c2 + '1'], T = ks.map(tag), X2 = [520, 1400], e = []
    var beats = [D.b0, D.b1, D.b2, D.b3, P('跟我读：' + c1 + '，' + c2, '跟我读。{' + ks[0] + '}{_1.6}{' + ks[1] + '}{_1.6}', { pause: 0.3 })].filter(Boolean)
    var i0 = D.b0 ? 1 : 0, G = beats.length - 1, R = D.b3 ? G - 1 : null
    ;[c1, c2].forEach(function (c, i) {
      var N = tailOf(c), v = D.side ? '@' : '', a = v + c[0], b = D.ends ? D.ends[i] : v + (N || c[1]), ats = [[i + i0, T[i]], [i + i0, T[i] + '#2'], [G, T[i]], [G, '☆#' + (i + 1), 0.55]]
      var hold = D.side || D.second ? b : a, back = R === null ? [] : [[[R, 0.1], hold, 0.3]]
      e.push(glyph(c, X2[i], 360, [0, 0.2 + i * 0.3], { scale: 0.62, glow: [i + i0, T[i]], glow2: [G, T[i]] }),
        lip(D.side ? '@a' : 'shut', D.side ? [[[i + i0, D.at[i]], b, 0.35]].concat(glide(a, b, ats, 0.35, LATE), back) : [[[i + i0, D.at[i]], hold, 0.3]].concat(glide(a, b, ats), back), X2[i], 655, [i + i0, 0.1], { scale: 0.95 }))
      var P0 = split(c), cx = 20 + wide(c) / 2, k0 = K * 0.62, u = D.second ? 1 : 0, x0 = X2[i] + (20 + P0[u].off + ADV[c[u]] / 2 - cx) * k0
      if (!D.side) e.push(S(x0, 505, 130, 24, '<path class="ap" d="M8 12 Q65 4 122 12" fill="none" stroke="' + GREEN + '" stroke-width="12" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>', [i + i0, D.at[i]], Object.assign({ draw: true, dur: 0.4 }, R === null ? {} : { glow: [R, 0.2] })))
    })
    e.push(you(G, 960, 800, 1, 1.6), you(G, 960, 800, 2, 1.6))
    return { tag: D.tag || '别弄混 | ' + c1 + ' 和 ' + c2, beats: beats, els: e }
  }

  /* 看嘴形滑，猜一猜（不出声），3 秒里滑两遍 */
  function lipQuiz(L, right, sub, say, sd) {
    var c = L[right], a = sd ? '@' + c[0] : c[0], b = sd ? '@' + tailOf(c) : c[1], at = [1, tag(c + '1')]
    var q = quiz([P('看嘴形，猜一猜：哪一个？', '看嘴形，猜一猜，是哪一个？{_3}', { rate: '-8%' }), P(sub, say, { pause: 0.4 })], L, right, at, 170)
    q.els.forEach(function (e) { if (e.t !== 'think') { e.x = 1250 + (e.x - 960) * 0.76; e.y = 460; e.scale = 0.76 } })
    q.els.push(lip(sd ? '@a' : 'shut', [[[0, 0.5], a, 0.3], [[0, 1.5], b, 0.6], [[0, '☆', 0.1], a, 0.3], [[0, '☆', 0.7], b, 0.6], [[0, '☆', 1.7], a, 0.3], [[0, '☆', 2.2], b, 0.6]].concat(glide(a, b, [at])), 370, 460, [0, 0.2], { scale: 1.25, glow: at }))
    return q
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

  /* 读一个词：几张音节卡，想 3 秒，念出来，画跟着出来。keys ['mu4','ma3']，w 汉字，html 画（480×400），words 念词用的读音记号 */
  function word(ks, w, html, read) {
    var n = ks.length, g = 560, r = read || '{' + ks.join('}{') + '}'
    var first = [1, read ? '[' + w + ']' : tag(ks[0])]
    return { tag: '考考你', beats: [P('读一读，它是什么？', '读一读，它是什么？{_3}', { rate: '-8%' }), P(ks.map(toned).join(' ') + '，' + w + '！', r + '{_0.3}' + w + '！', { pause: 0.5 })],
      els: ks.map(function (k, i) { return card(960 + (i - (n - 1) / 2) * g, 400, 470, 300, toned(k), 190, INK, [0, 0.2 + i * 0.15], { glow: read ? first : [1, tag(k)] }) }).concat([think(0, 3), S(960, 730, 480, 400, html, [1, w + (read ? '#2' : '')], { scale: 0.7, sfx: 'ding' })]) }
  }

  /* ---- ü 见了 j q x y，摘掉两点（第 5、8 课）----
   * L 声母表；D：s1 头上有两点、s2 见了谁就摘掉（say 里要有「摘掉」）、s3 样子像 u 还是读 ü；ks 最后跟读的音节 ['ju1','qu1','xu1'] */
  function drop(L, ks, D) {
    var g = 270, x = function (i) { return 640 + (i - (L.length - 1) / 2) * g }, UX = 960, GO = 430, UY = 430, z = 260 / 393.8, off = [1, '摘掉', 0.25]
    var dots = [-1, 1].map(function (d, i) {
      return S(UX + d * 40.5 * z - 0.5, UY + 0.4 * 260 - 259 * z, 44, 44, '<circle cx="22" cy="22" r="' + 26 * z + '" fill="' + RED + '"/>', [0, 0.2], { glow: [0, '两点'], track: [[[1, 0], GO, 0, 0.4], [off, GO, -70, 0.25], [[1, '摘掉', 0.55], GO + 275 + i * 45, 150, 0.45]], out: [3, 0] })
    })
    return { tag: '拼一拼 | ü 摘两点', beats: [P(D.s1[0], D.s1[1]), P(D.s2[0], D.s2[1]), P(D.s3[0], D.s3[1]), P('跟我读：' + ks.map(toned).join('，'), '跟我读。' + ks.map(function (k) { return '{' + k + '}{_1.5}' }).join(''), { pause: 0.3 })],
      els: L.map(function (c, i) { return card(x(i), 430, 240, 340, c, 200, INIC, [1, '见了', i * 0.12 - 0.1], { glow: [1, '[' + c + ']'], out: [3, 0], outDur: 0.15 }) }).concat(
        [card(UX, UY, 340, 340, 'u', 260, RED, [0, 0.2], { low: true, glow: [0, '[ǖ]'], glow2: [2, '[ǖ]'], track: [[[1, 0], GO, 0, 0.4]], out: [3, 0], outDur: 0.15 })], dots,
        [lbl(UX + GO, 680, '样子像 u，读 ü', INK, [2, 0.1], { size: 54, font: 'kai', out: [3, 0] })],
        ks.map(function (k, i) { return card(960 + (i - (ks.length - 1) / 2) * 540, 430, 460, 340, toned(k), 220, INK, [3, 0.15 + i * 0.1], { glow: [3, tag(k)] }) }),
        ks.map(function (k, i) { return you(3, 960 + (i - (ks.length - 1) / 2) * 540, 720, i + 1, 1.5) })) }
  }
  /* 都写着 u：前一个读 u，后一个读 ü。A、B 是音节（gu3、ju3），b0 b1 b2 b3 四句 [字幕, 念的] */
  function uOrV(A, B, D, V, name) {
    V = V || ['u', 'ü'] /* 第 12 课写 ['un','ün'] */
    var t = A.slice(-1), two = function (k, x, b) { return card(x, 400, 520, 320, toned(k), Math.max(A.length, B.length) > 4 ? 190 : 220, INK, [0, 0.2], { glow: [b, tag(k)], glow2: [D.length, tag(k)] }) }
    var chip = function (x, v, at) { return card(x, 680, 340, 190, v, 130, RED, at, { low: v[0] === 'ü' }) }
    return { tag: '别弄混 | ' + (name || '读 u 还是读 ü'), beats: D.map(function (d) { return P(d[0], d[1]) }).concat([P('跟我读：' + toned(A) + '，' + toned(B), '跟我读。{' + A + '}{_1.5}{' + B + '}{_1.5}', { pause: 0.3 })]),
      els: [two(A, 560, 1), two(B, 1360, 2), chip(560, V[0], [1, tag(V[0] + t)]), chip(1360, V[1], [2, tag(V[1] + t)]), you(D.length, 960, 680, 1, 1.5), you(D.length, 960, 680, 2, 1.5)] }
  }

  /* ---- 整体认读：直接读，不拼（第 6、7、8 课）---- */
  /* 先说规矩：一张卡，不拆开（拆开的打叉），看到就读 */
  function whole1(ini, vow, k, all) {
    var T = tag(k), s = ini + vow
    return { tag: '直接读，不拼', beats: [P('这几个，很特别', '这几个，很特别。'), P('不拆开，也不拼', '不拆开，也不拼。'), P('看到它，就直接读：' + toned(k), '看到它，就直接读。{' + k + '}{_0.4}{' + k + '}', { pause: 0.4 })],
      els: all.map(function (c, i) { return card(960 + (i - (all.length - 1) / 2) * 400, 440, c.length > 3 ? 460 : 350, 300, c, 170, INK, [0, 0.2 + i * 0.15], { out: [1, 0], outDur: 0.15 }) }).concat([
        card(700, 440, 280, 320, ini, 200, INIC, [1, 0.1], { out: [2, 0], outDur: 0.15 }), card(vow.length > 2 ? 1290 : 1220, 440, vow.length > 2 ? 420 : 280, 320, vow, 200, RED, [1, 0.1], { out: [2, 0], outDur: 0.15 }), lbl(960, 440, '+', INK, [1, 0.1], { size: 150, font: 'num', out: [2, 0], outDur: 0.15 }),
        S(960, 440, 760, 440, '<path class="ap" d="M50 40L710 400M710 40L50 400" fill="none" stroke="' + RED + '" stroke-width="30" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>', [1, '也不拼'], { draw: true, dur: 0.4, out: [2, 0], outDur: 0.15 }),
        card(960, 440, 620, 360, toned(k), 260, INK, [2, 0.1], { glow: [2, T], glow2: [2, T + '#2'] }), lbl(960, 740, '直接读', GREEN, [2, '直接读'], { size: 76 })]) }
  }
  /* 一个一个认：L [{ k:'zi4', s:'写字的字', html }]，念完留 1.5 秒跟读 */
  function whole2(L) {
    var g = L.length > 3 ? 440 : 560, x = function (i) { return 960 + (i - (L.length - 1) / 2) * g }
    return { tag: '直接读，不拼', beats: L.map(function (o) { return P(o.s + '，' + toned(o.k), o.s + '，{' + o.k + '}{_1.5}', { pause: 0.2 }) }),
      els: [].concat.apply([], L.map(function (o, i) { return [card(x(i), 340, g - 60, 250, toned(o.k), 170, INK, i ? [i, 0] : [0, 0.2], { glow: [i, tag(o.k)] }), S(x(i), 620, 300, 260, WPIC[o.k.slice(0, -1)], i ? [i, 0.15] : [0, 0.35], { scale: 1.05 }), you(i, x(i), 830, 1, 1.5)] })) }
  }
  /* 看到就读：一张一张翻，每张空 2 秒，再念两遍 */
  function whole3(ks) {
    return { tag: '直接读，不拼', beats: ks.map(function (k, i) { return P('看到就读', (i ? '' : '看到，就直接读。') + '{_2}{' + k + '}{_0.3}{' + k + '}{_0.4}', { rate: '-8%' }) }),
      els: [].concat.apply([], ks.map(function (k, i) { return [card(960, 430, k.length > 4 ? 700 : 620, 380, toned(k), k.length > 4 ? 250 : 270, INK, i ? [i, 0] : [0, 0.2], { glow: [i, tag(k)], glow2: [i, tag(k) + '#2'], out: i < ks.length - 1 ? [i + 1, 0] : undefined, outDur: 0.1 }), think(i, 2)] })) }
  }
  /* 16 个整体认读的画（js/pinyin-letters.js WHOLE 的 look），300×260，用到一个加一个 */
  var SKIN = '#f6c9a0'
  var WPIC = {
    zi: '<rect x="40" y="30" width="190" height="190" rx="8" fill="#fffdf6" stroke="#d9443a" stroke-width="7"/><path d="M135 30V220M40 125H230" stroke="#d9443a" stroke-width="3" stroke-dasharray="10 9"/><text x="135" y="183" font-family="Kai" font-size="160" text-anchor="middle" fill="' + INK + '">大</text><g transform="translate(232,150) rotate(35)"><path d="M-14 -110H14V20L0 52L-14 20Z" fill="#f2b632"' + ST + '/><path d="M-14 -110H14V-88H-14Z" fill="#e5727a"' + ST + '/><path d="M-6 38L0 52L6 38Z" fill="' + INK + '"/></g>',
    ci: thick('M150 118 V246', 14, '#5a9e5a') + '<path d="M156 150L186 140L158 170ZM144 178L112 170L142 198ZM156 206L188 198L158 226Z" fill="#c98d4b"' + ST + '/><circle cx="150" cy="66" r="54" fill="#d9443a"' + ST + '/><path d="M150 66q-6-20 14-20t20 24t-34 28t-38-34t44-40" fill="none"' + ST + '/><path d="M102 92Q110 128 150 128Q190 128 198 92" fill="none" stroke="#5a9e5a" stroke-width="12" stroke-linecap="round"/><path d="M212 116l26-14M216 134h30M210 152l24 14" stroke="#e09a2b" stroke-width="7" stroke-linecap="round"/>',
    si: ['M108 140 L92 50', 'M138 130 L134 26', 'M168 130 L176 28', 'M196 142 L216 56'].map(function (d) { return thick(d, 26, SKIN) }).join('') + '<path d="M92 132 Q88 236 130 250 H180 Q214 234 212 136 Q150 112 92 132Z" fill="' + SKIN + '"' + ST + '/>' + ['M108 144 L92 50', 'M138 140 L134 26', 'M168 140 L176 28', 'M196 146 L216 56'].map(function (d) { return '<path d="' + d + '" stroke="' + SKIN + '" stroke-width="26" stroke-linecap="round"/>' }).join('') + '<path d="M96 200 Q130 160 168 186 Q178 200 164 208 Q140 204 122 224" fill="' + SKIN + '"' + ST + '/>',
    zhi: '<path d="M70 20 H190 L232 62 V240 H70Z" fill="#fffdf6"' + ST + '/><path d="M190 20V62H232Z" fill="#dfe8ee"' + ST + '/>',
    chi: '<g transform="rotate(-18 150 130)"><rect x="14" y="92" width="272" height="78" rx="8" fill="#f2c14e"' + ST + '/><path d="' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (i) { return 'M' + (30 + i * 24) + ' 94v' + (i % 5 ? 20 : 34) }).join('') + '" stroke="' + INK + '" stroke-width="5"/><circle cx="264" cy="148" r="8" fill="#fffaf0" stroke="' + INK + '" stroke-width="4"/></g>',
    shi: '<path d="M24 224 Q12 160 66 132 Q86 70 150 76 Q214 66 236 128 Q292 160 276 224 Q150 244 24 224Z" fill="#b3aca2"' + ST + '/><path d="M86 140q22-30 56-30M186 116l22 34-14 26M70 196l30-12" fill="none"' + ST + '/><path d="M10 236h280" stroke="#7cbf7a" stroke-width="12" stroke-linecap="round"/>',
    ri: '<path d="M150 14V-2M62 44L50 32M238 44L250 32M28 118H10M272 118H290" stroke="#e09a2b" stroke-width="10" stroke-linecap="round"/><circle cx="150" cy="118" r="80" fill="#e8543f"' + ST + '/><path d="M8 176 Q32 158 56 176 T104 176 T152 176 T200 176 T248 176 T294 176 V250 H8Z" fill="#7fb9dc"' + ST + '/><path d="M50 214q14-10 28 0t28 0M180 222q14-10 28 0t28 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>',
    yi: '<path d="M106 28 L40 66 L62 124 L92 110 V238 H208 V110 L238 124 L260 66 L194 28 Q150 66 106 28Z" fill="#6fb1dc"' + ST + '/><path d="M106 28 Q150 66 194 28" fill="none"' + ST + '/><path d="M150 100l12 26 28 3-21 19 6 28-25-14-25 14 6-28-21-19 28-3z" fill="#ffe27a"' + ST + '/>',
    wu: '<rect x="60" y="112" width="180" height="130" fill="#fffdf6"' + ST + '/><path d="M206 50V22H232V72" fill="#b9b2a8"' + ST + '/><path d="M30 122 L150 20 L270 122Z" fill="#d9443a"' + ST + '/><path d="M128 242V172H174V242Z" fill="#8a5a2b"' + ST + '/><rect x="76" y="146" width="38" height="36" fill="#9fd0ea"' + ST + '/><rect x="188" y="146" width="38" height="36" fill="#9fd0ea"' + ST + '/>',
    yu: '<path d="M206 134 L280 78 Q264 134 280 190Z" fill="#f29a4a"' + ST + '/><path d="M18 134 Q70 56 150 62 Q206 74 232 134 Q206 194 150 206 Q70 212 18 134Z" fill="#f29a4a"' + ST + '/><path d="M96 84Q124 134 96 184" fill="none"' + ST + '/><circle cx="66" cy="118" r="11" fill="#fff" stroke="' + INK + '" stroke-width="4"/><circle cx="64" cy="118" r="5" fill="' + INK + '"/><path d="M130 112q16 12 0 24M168 112q16 12 0 24M148 146q16 12 0 24M140 62Q160 30 186 34L184 78" fill="none"' + ST + '/><circle cx="16" cy="76" r="9" fill="none" stroke="#5aa7d6" stroke-width="5"/><circle cx="34" cy="48" r="13" fill="none" stroke="#5aa7d6" stroke-width="5"/>',
    ye: '<path d="M30 236 Q70 212 88 188" fill="none" stroke="' + INK + '" stroke-width="17" stroke-linecap="round"/><path d="M30 236 Q70 212 88 188" fill="none" stroke="#8a5a2b" stroke-width="7" stroke-linecap="round"/><path d="M82 194 Q54 88 146 44 Q210 18 270 26 Q278 106 234 168 Q182 232 82 194Z" fill="#7cbf7a"' + ST + '/><path d="M88 188 Q170 134 250 48 M132 160 Q138 116 128 84 M172 130 Q180 92 176 62 M142 154 Q184 164 214 160 M186 118 Q218 126 246 118" fill="none" stroke="#3f7f4a" stroke-width="5" stroke-linecap="round"/>',
    yue: '<circle cx="150" cy="128" r="104" fill="#ffe08a"' + ST + '/><circle cx="114" cy="94" r="18" fill="#f2c95a"/><circle cx="186" cy="150" r="24" fill="#f2c95a"/><circle cx="124" cy="178" r="13" fill="#f2c95a"/><path d="M4 220 Q8 190 38 194 Q52 166 80 182 Q106 178 108 206 Q124 208 122 224Z" fill="#fff"' + ST + '/><path d="M270 20l7 14 15 2-11 10 3 15-14-8-13 8 3-15-11-10 15-2z" fill="#ffe27a" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>',
    yuan: '<ellipse cx="150" cy="240" rx="80" ry="14" fill="#8a5a2b"' + ST + '/>' + thick('M150 100V228', 26, '#8a5a2b') + '<path d="M20 86 V104 Q30 156 150 156 Q270 156 280 104 V86Z" fill="#b97d45"' + ST + '/><ellipse cx="150" cy="86" rx="130" ry="48" fill="#e0b071"' + ST + '/><path d="M126 60 Q124 88 150 88 Q176 88 174 60Z" fill="#fffdf6"' + ST + '/><path d="M174 64q18-2 18 10t-22 10" fill="none"' + ST + '/><path d="M140 46q-8-10 0-20M160 46q-8-10 0-20" fill="none" stroke="#9db8d0" stroke-width="6" stroke-linecap="round"/>',
    yin: '<path d="M206 20V2M262 44l14-14M284 100h16" stroke="#e09a2b" stroke-width="10" stroke-linecap="round"/><circle cx="206" cy="100" r="62" fill="#ffd25e"' + ST + '/><path d="M46 214 Q2 210 10 168 Q18 132 58 138 Q66 84 122 86 Q164 88 178 126 Q218 112 236 146 Q276 146 274 182 Q270 214 230 214Z" fill="#8c98a3"' + ST + '/><path d="M58 166q6-18 26-18M122 112q24-2 34 18" fill="none" stroke="#c3cbd2" stroke-width="7" stroke-linecap="round"/>',
    yun: '<rect x="4" y="6" width="292" height="246" rx="26" fill="#a9d4ee"' + ST + '/><path d="M72 196 Q30 194 36 154 Q44 122 82 128 Q90 70 146 74 Q190 76 204 116 Q246 108 258 146 Q266 192 222 196Z" fill="#fff"' + ST + '/><circle cx="124" cy="146" r="7" fill="' + INK + '"/><circle cx="172" cy="146" r="7" fill="' + INK + '"/><path d="M136 160q12 12 24 0" fill="none"' + ST + '/>',
    ying: '<path d="M128 108 Q86 40 6 34 Q12 62 34 74 Q22 78 14 74 Q24 104 54 112 Q46 118 38 116 Q58 150 112 150Z M172 108 Q214 40 294 34 Q288 62 266 74 Q278 78 286 74 Q276 104 246 112 Q254 118 262 116 Q242 150 188 150Z" fill="#8a5a2b"' + ST + '/><path d="M126 196 L104 246 L132 236 L150 252 L168 236 L196 246 L174 196Z" fill="#fffdf6"' + ST + '/><path d="M118 116 Q112 214 150 218 Q188 214 182 116Z" fill="#a8703c"' + ST + '/><path d="M112 78 Q112 30 150 30 Q188 30 188 78 Q190 112 176 126 L162 116 L150 130 L138 116 L124 126 Q110 112 112 78Z" fill="#fffdf6"' + ST + '/><path d="M136 82 Q150 70 164 82 Q164 100 150 114 Q136 100 136 82Z" fill="#f2b632"' + ST + '/><path d="M118 58l22 10M182 58l-22 10" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/><circle cx="131" cy="75" r="6" fill="' + INK + '"/><circle cx="169" cy="75" r="6" fill="' + INK + '"/><path d="M136 206v16M164 206v16" stroke="#f2b632" stroke-width="10" stroke-linecap="round"/>'
  }

  /* ================= 分清楚（第 14～19 课，2026-12-26） =================
   * hear2(tag, [音, 音], [画, 画], 句子)   听一听：两张卡，先听，想一想，画再出来
   * how2(tag, 两边, 句子)                  怎么分：左右各一个字母 + 图 + 一句话，最后轮到你
   * pairs(tag, [[音, 音, 字, 字], …])      成对跟读：一对一句，读一个跟一个
   * picQuiz(quiz(…), 画)                   左边放一张画，选项往右让；ring(嘴形, x, y) 嘴形上圈出舌尖
   * lane([{ x, n 第几声, s 写什么, at, go:[…] }])  声调的路和小汽车（第 1 课那一套），念一次开一次
   * endGrid / coverGrid([[上一排], [下一排]])    六到八个的收尾、封面
   */
  function twoCol(k, col) { var t = toned(k), n = /^[zcs]h/.test(t) ? 2 : 1; return '<tspan fill="' + (col || INIC) + '">' + t.slice(0, n) + '</tspan>' + t.slice(n) }
  /* 分韵母的课：后半边红色；分声调的课：'no' 不上色 */
  function finCol(k) { var t = toned(k), m = /^([zcs]h|[bpmfdtnlgkhjqxzcsryw])?(.+)$/.exec(t); return (m[1] || '') + '<tspan fill="' + RED + '">' + m[2] + '</tspan>' }
  /* 字太宽就缩小到放得下：k 音节，size 想要的字号，w 卡宽，pad 两边一共留多少 */
  function fit(k, size, w, pad) { var n = bareOf(k).split('').reduce(function (a, c) { return a + (ADV[c] || 100) }, 0); return Math.min(size, Math.floor((w - pad) * 393.8 / n)) }
  function bareOf(k) { return k.replace(/[0-4]$/, '') }
  /* 声母蓝、中间的音绿、后面红；两拼的没有绿 */
  function midCol(k) {
    var t = toned(k), n = /^[zcs]h/.test(t) ? 2 : 1, m = /^[iuü][aoeāáǎàōóǒòēéěè]/.test(t.slice(n)) ? 1 : 0
    return '<tspan fill="' + INIC + '">' + t.slice(0, n) + '</tspan>' + (m ? '<tspan fill="' + GREEN + '">' + t[n] + '</tspan>' : '') + '<tspan fill="' + RED + '">' + t.slice(n + m) + '</tspan>'
  }
  function paint(k, how) { return how === 'fin' ? finCol(k) : how === 'mid' ? midCol(k) : how === 'no' ? toned(k) : twoCol(k) }
  var XP = [540, 1380]
  /* D.how 上色（fin / no）；D.show 卡上写什么（两个字的词），D.size 字号 */
  function hear2(tagName, ks, pics, D) {
    var T = ks.map(tag)
    return { tag: tagName, beats: [P(D.q, D.qs, { rate: '-8%' }), P(D.a, D.as, { pause: 0.4 })],
      els: [].concat.apply([], ks.map(function (k, i) { return [card(XP[i], 340, 520, 300, D.show ? D.show[i] : paint(k, D.how), D.size || 210, INK, [0, 0.2 + i * 0.15], { glow: [0, T[i]], glow2: [1, T[i]] }), S(XP[i], 650, 400, 280, pics[i], [1, T[i]], { sfx: 'ding' })] })).concat([think(0, 3, 700)]) }
  }
  /* L 两边：{ c: 字母, key 读音（韵母写 u1）, html 图（360×w）, t 图下的字, b 第几句, hit 图什么时候出, k 轮到你读的音节, han }；D.beats 前面几句，最后一句「轮到你」自动加（D.go 字幕、D.gos 念的前半句） */
  /* D.how: 'fin' 分韵母（卡是红的）；q.lip: ['an', 是不是侧面] 会动的嘴，念到读音滑一遍，念到 hit 停在收尾 */
  function how2(tagName, L, D) {
    var n = D.beats.length, fin = D.how === 'fin', W = fin ? 270 : 210
    return { tag: tagName, beats: D.beats.concat([P(D.go + toned(L[0].k) + '，' + toned(L[1].k), D.gos + '{' + L[0].k + '}{_1.8}{' + L[1].k + '}{_1.8}', { pause: 0.3 })]),
      els: [].concat.apply([], L.map(function (q, i) {
        var C = q.key ? tag(q.key) : '[' + q.c + ']', x = XP[i]
        return [card(x - 270, 440, W, 260, q.c, fin ? (q.c.length > 2 ? 125 : 140) : q.c.length > 1 ? 150 : 180, fin || q.key ? RED : INIC, D.at || [0, 0.2 + i * 0.15], { glow: [q.b, fin ? tag(q.c + '1') : C], out: [n, 0], outDur: 0.12 }), card(x - 270, 440, toned(q.k).length > 3 ? 290 : 260, 260, paint(q.k, D.how), fit(q.k, 140, toned(q.k).length > 3 ? 290 : 260, 60), INK, [n, 0.05], { glow: [n, tag(q.k)] }), lbl(x - 270, 640, q.han, INK, [n, 0.1], { size: 80, font: 'kai' })]
          .concat(q.lip ? [moving(q, n, x + 90, 415)] : (q.pics || [[q.html, [q.b, q.hit]]]).map(function (p, j, all) { return S(x + 90, 420, 360, 380, p[0], p[1], { scale: 1.1, out: j < all.length - 1 ? all[j + 1][1] : undefined, outDur: 0.08 }) }),
            [lbl(x + 90, 690, q.t, q.col || INK, [q.b, q.hit], { size: 54 }), you(n, x - 90, 810, i + 1, 1.8)])
      })) }
  }
  function moving(q, n, x, y) {
    var v = q.lip[1] ? '@' : '', c = q.lip[0], a = v + c[0], b = v + (tailOf(c) || c[1])
    return lip(q.lip[1] ? '@a' : 'shut', glide(a, b, [[q.b, tag(c + '1')]], 0.35, LATE).concat([[[q.b, q.hit], b, 0.3]], glide(a, b, [[n, tag(q.k)], [n, '☆#' + q.y, 0.55]], 0.35, LATE)), x, y, [q.b, 0.05], { scale: 1.1, glow: [q.b, q.hit] })
  }
  /* 一对后面还可以写 卡上的字：[音, 音, 字, 字, 写法, 写法]；how 上色 */
  function pairs(tagName, L, first, how) {
    return { tag: tagName, beats: L.map(function (p, j) { return P((p[4] || toned(p[0])) + '，' + (p[5] || toned(p[1])), (j ? '' : first || '跟我读。') + '{' + p[0] + '}{_1.4}{' + p[1] + '}{_1.4}', { pause: 0.25 }) }),
      els: [].concat.apply([], L.map(function (p, j) { return [0, 1].reduce(function (e, i) {
        var o = j < L.length - 1 ? { out: [j + 1, 0], outDur: 0.12 } : {}, at = j ? [j, i * 0.08] : [0, 0.2 + i * 0.15]
        return e.concat([card(XP[i], 380, 560, 340, p[4 + i] || paint(p[i], how), p[4 + i] ? 116 : fit(p[i], 230, 560, 100), INK, at, Object.assign({ glow: [j, tag(p[i])] }, o)), lbl(XP[i], 655, p[i + 2], INK, at, Object.assign({ size: 120, font: 'kai' }, o)), you(j, XP[i], 805, i + 1, 1.4)])
      }, []) })) }
  }
  /* 小朋友的脸，360×380：捏住鼻子（pinch）；读不出来（stuck）；照样能读（ok） */
  function kid(how) {
    return '<circle cx="44" cy="196" r="28" fill="' + SKIN + '"' + ST + '/><circle cx="316" cy="196" r="28" fill="' + SKIN + '"' + ST + '/><circle cx="180" cy="190" r="140" fill="' + SKIN + '"' + ST + '/><path d="M42 178 Q32 36 180 34 Q328 36 318 178 Q282 104 206 98 Q190 122 172 98 Q88 104 42 178Z" fill="#4a3a30"' + ST + '/>' +
      (how === 'stuck' ? '<path d="M98 172l30 14-30 14M262 172l-30 14 30 14" fill="none"' + ST + '/><path d="M136 290 Q160 276 180 290 T224 290" fill="none"' + ST + '/><circle cx="92" cy="246" r="20" fill="#ec8f7c"/><circle cx="268" cy="246" r="20" fill="#ec8f7c"/>'
        : '<circle cx="116" cy="184" r="11" fill="' + INK + '"/><circle cx="244" cy="184" r="11" fill="' + INK + '"/><circle cx="92" cy="236" r="17" fill="#f0a08c"/><circle cx="268" cy="236" r="17" fill="#f0a08c"/>' + (how === 'ok' ? '<path d="M128 270 Q180 262 232 270 Q224 318 180 318 Q136 318 128 270Z" fill="#7c2f2b"' + ST + '/><path d="M152 306 Q180 288 208 306 Q180 324 152 306Z" fill="#f2959b"/>' : '<path d="M150 286 Q180 304 210 286" fill="none"' + ST + '/>')) +
      '<path d="M180 188 Q160 222 168 236 Q180 246 194 236 Q200 222 180 188Z" fill="#f0b48a"' + ST + '/>' +
      '<g transform="translate(-6,8)">' + '<path d="M194 210 Q232 214 262 244 Q318 262 344 372 H262 Q246 330 226 312 Q206 292 186 246 Q184 232 198 232 Q214 246 228 262 Q222 236 190 228 Q180 214 194 210Z" fill="' + SKIN + '"' + ST + '/>' + '</g>' +
      (how === 'stuck' ? '<path d="M22 300L76 354M76 300L22 354" stroke="' + RED + '" stroke-width="18" stroke-linecap="round"/>' : how === 'ok' ? '<path d="M112 282q-24 4-40 20M112 300q-18 10-26 28M118 262q-28-6-50 2" fill="none" stroke="' + BLUE + '" stroke-width="8" stroke-linecap="round"/><path d="M14 328l24 26 44-52" fill="none" stroke="' + GREEN + '" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" transform="translate(-20,10)"/>' : '')
  }
  /* 嘴形图放进 how2 的框（360×380） */
  function mid(m) { return '<g transform="translate(0,50)">' + MOUTH[m] + '</g>' }
  /* l 的侧面：舌尖顶住，声音从嘴里出来 */
  MOUTH.lside = sideHTML('@n', '@n', 1).replace(HUM, '').replace(/<circle [^>]*stroke="#[^>]*opacity="1.00"\/>/, '').replace('<g opacity="1.00"></g>', '') + shift(HISS, -10)

  /* 舌尖那里圈一下：平着 ring('flat', 222, 140)，翘着 ring('up', 200, 110) */
  function ring(m, x, y) { return '<g transform="translate(0,50)">' + MOUTH[m] + '<circle cx="' + x + '" cy="' + y + '" r="28" fill="none" stroke="' + GREEN + '" stroke-width="8"/></g>' }
  function picQuiz(q, html, o) {
    q.els.forEach(function (e) { if (e.t !== 'think') e.x += 220 })
    q.els.push(S(400, 450, 400, 280, html, (o && o.at) || [0, 0.1], { scale: 1.25 }))
    return q
  }

  /* ---- 声调的路和小汽车（第 1 课的画法）：路 380×280，中心 (x, 420) ---- */
  var RD = ['M20 130H360', 'M20 220L360 60', 'M20 90L190 220L360 90', 'M20 60L360 220'], CY0 = [-32, 58, -72, -102]
  var CAR = '<path d="M8 44 V30 Q10 22 22 22 L32 6 H68 L80 22 Q92 24 92 34 V44 Z" fill="#d9443a"' + ST + '/><path d="M36 22l6-9h22l8 9z" fill="#dff1fb"/><circle cx="28" cy="46" r="10" fill="#fff"' + ST + '/><circle cx="72" cy="46" r="10" fill="#fff"' + ST + '/>'
  var MV = [[[340, 0]], [[340, -160]], [[170, 130], [340, 0]], [[340, 160]]]
  function lane(L) {
    return [].concat.apply([], L.map(function (q) {
      var i = q.n - 1, o = q.out ? { out: q.out, outDur: 0.12 } : {}, d = 0.7, tr = []
      ;(q.go || []).forEach(function (g, j) {
        if (j) tr.push([on(g, -0.12), 0, 0, 0.01])
        MV[i].forEach(function (m, k) { tr.push([on(g, k * d / MV[i].length), m[0], m[1], d / MV[i].length]) })
      })
      var e = [S(q.x, 420, 380, 280, '<path d="' + RD[i] + '" fill="none" stroke="#8a7f72" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/><path d="' + RD[i] + '" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="18 16"/>', q.at, Object.assign({ anim: 'fade' }, o)),
        S(q.x - 170, 420 + CY0[i], 100, 60, CAR, q.at, Object.assign({ track: tr, sfx: false }, o))]
      if (q.name !== false) e.push(lbl(q.x, 215, q.name || ['一声', '二声', '三声', '四声'][i], INK, q.at, Object.assign({ size: 56 }, o)))
      if (q.s) e.push(pk(q.x, q.y || 655, q.s, q.size || 160, q.sat || q.at, Object.assign({ color: INK, glow: q.go && q.go[0], glow2: q.go && q.go[1] }, o)))
      return e
    }))
  }
  /* 同一个音，四个调，四样东西：L [{ k, s:'喝汤的汤', html }] */
  function tangs(tagName, b0, L) {
    var x = function (i) { return 270 + i * 460 }
    return { tag: tagName, beats: [b0].concat(L.map(function (q, i) { return P(q.s + '，' + toned(q.k), '{' + q.k + '}' + q.s + '。{_1.3}', { pause: 0.15 }) })),
      els: [].concat.apply([], L.map(function (q, i) { return lane([{ x: x(i), n: i + 1, s: toned(q.k), at: [0, 0.2 + i * 0.15], go: [[i + 1, tag(q.k)]], y: 630, size: 130 }]).concat([S(x(i), 790, 400, 280, q.html, [i + 1, tag(q.k), 0.3], { scale: 0.62, sfx: 'ding' })]) })) }
  }

  /* 六到八个的收尾和封面：排成两排卡。keys 要念的读音（空着就不念） */
  function cells(rows, y1, dy, w, h, size, col) {
    var g = Math.min(480, 1640 / rows[0].length), r = []
    rows.forEach(function (R, j) { R.forEach(function (c, i) { r.push({ c: c, x: 960 + (i - (R.length - 1) / 2) * g, y: y1 + j * dy, w: Math.min(w, g - 40), h: h, size: size, col: col }) }) })
    return r
  }
  function endGrid(rows, D) {
    var L = cells(rows, 310, 270, 360, 230, D.size || 170, D.col || RED), key = D.key || function (c) { return c === 'er' ? 'er2' : c + '1' }
    var ord = D.order || L.map(function (q) { return q.c })
    return { tag: '今天学会了', beats: [P(D.sub, D.say + ord.map(function (c) { return '{' + key(c) + '}{_0.7}' }).join(''), { pause: 0.2 }), P('快去练习纸上试试吧！', '快去练习纸上，试试吧！', H.UP)],
      els: L.map(function (q, i) { return card(q.x, q.y, q.w, q.h, q.c, q.size, q.col, [0, 0.2 + i * 0.08], ord.indexOf(q.c) < 0 ? {} : { glow: [0, tag(key(q.c))] }) }).concat([{ t: 'tape', x: 960, y: 848, s: '快去练习纸上试试吧！', size: 50, at: [1, 0.1] }]) }
  }
  function coverGrid(rows, title, line, D) {
    return { tag: null, els: [{ t: 'txt', x: 960, y: 115, s: title, size: 44, color: GREY, font: 'kai', at: 0 }, { t: 'txt', x: 960, y: 885, s: line, size: 72, color: RED, font: 'kl', at: 0 }]
      .concat(cells(rows, 330, 300, 380, 260, (D && D.size) || 190, (D && D.col) || RED).map(function (q) { return card(q.x, q.y, q.w, q.h, q.c, q.size, q.col, 0) })) }
  }

  /* 「分清楚」用的画，400×280 */
  function sprout(x, y, h, lean) { return '<path d="M' + x + ' ' + y + ' Q' + (x + lean * 0.2) + ' ' + (y - h * 0.6) + ' ' + (x + lean) + ' ' + (y - h) + ' Q' + (x + lean * 0.5 + 26) + ' ' + (y - h * 0.5) + ' ' + (x + 26) + ' ' + y + 'Z" fill="#7cbf7a"' + ST + '/>' }
  function bamboo(x, top, w) { var s = ''; for (var y = 250; y > top; y -= 62) s += '<rect x="' + (x - w / 2) + '" y="' + (y - 58) + '" width="' + w + '" height="58" rx="8" fill="#8ccf7e"' + ST + '/>'; return s }
  function leaf(x, y, a, z) { return '<path transform="translate(' + x + ',' + y + ') rotate(' + a + ') scale(' + (z || 1) + ')" d="M0 0 Q34 -24 78 0 Q34 20 0 0Z" fill="#5a9e5a"' + ST + '/>' }
  function drop1(x, y) { return '<path d="M' + x + ' ' + y + 'q-15 24 0 32q15 -8 0 -32Z" fill="#6fb1dc" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' }
  var BOWL = '<path d="M70 130 H330 Q326 232 246 250 H154 Q74 232 70 130Z" fill="#fffdf6"' + ST + '/><path d="M80 168 Q140 186 200 168 T320 168" fill="none" stroke="#5b8fd0" stroke-width="9"/><path d="M156 250H244V266H156Z" fill="#5b8fd0"' + ST + '/>'
  var BED = '<path d="M40 60V262M360 120V262" stroke="' + INK + '" stroke-width="26" stroke-linecap="round"/><path d="M40 60V262M360 120V262" stroke="#c98d4b" stroke-width="14" stroke-linecap="round"/><rect x="46" y="176" width="308" height="50" rx="10" fill="#c98d4b"' + ST + '/><rect x="52" y="140" width="296" height="42" rx="16" fill="#fffdf6"' + ST + '/>'
  var DRAW = {
    ball: '<circle cx="200" cy="140" r="118" fill="#fffdf6"' + ST + '/><path d="M200 92L246 125L228 178H172L154 125Z" fill="#4a5560"' + ST + '/><path d="M200 92V52M246 125L286 112M228 178L254 212M172 178L146 212M154 125L114 112" fill="none"' + ST + '/><path d="M166 28Q200 14 234 28L224 50L200 58L176 50Z M300 78Q318 108 318 142L296 142L284 112Z M100 78Q82 108 82 142L104 142L116 112Z M286 220Q264 244 236 252L234 228L254 210Z M114 220Q136 244 164 252L166 228L146 210Z" fill="#4a5560"' + ST + '/>',
    bamboo: bamboo(120, 40, 34) + bamboo(206, 10, 40) + bamboo(290, 60, 32) + leaf(140, 80, -24) + leaf(226, 50, -18) + leaf(226, 130, 24, 0.9) + leaf(104, 140, 200, 0.9) + leaf(306, 110, 20, 0.9) + leaf(186, 96, 206, 0.8) + '<path d="M50 256H350" stroke="#7cbf7a" stroke-width="14" stroke-linecap="round"/>',
    worm: '<path d="M30 226 Q200 196 370 226 L352 262 Q200 240 48 262Z" fill="#5a9e5a"' + ST + '/>' + [[84, 176], [138, 152], [194, 160], [248, 148]].map(function (p, i) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="42" fill="' + (i % 2 ? '#f2c14e' : '#a9d86e') + '"' + ST + '/>' }).join('') + '<path d="M296 74 Q292 46 270 36M330 74 Q338 46 360 40" fill="none"' + ST + '/><circle cx="268" cy="34" r="8" fill="#d9443a"' + ST + '/><circle cx="362" cy="38" r="8" fill="#d9443a"' + ST + '/><circle cx="312" cy="120" r="54" fill="#a9d86e"' + ST + '/><circle cx="296" cy="110" r="8" fill="' + INK + '"/><circle cx="332" cy="110" r="8" fill="' + INK + '"/><path d="M296 136q18 16 36 0" fill="none"' + ST + '/>',
    umbrella: '<path d="M200 60V230 Q200 262 226 262 Q250 262 250 236" fill="none" stroke="' + INK + '" stroke-width="22" stroke-linecap="round"/><path d="M200 60V230 Q200 262 226 262 Q250 262 250 236" fill="none" stroke="#c98d4b" stroke-width="10" stroke-linecap="round"/><path d="M50 156 Q60 40 200 30 Q340 40 350 156 Q326 130 300 156 Q276 130 250 156 Q226 130 200 156 Q176 130 150 156 Q126 130 100 156 Q76 130 50 156Z" fill="#d9443a"' + ST + '/><path d="M150 156 Q150 70 200 30 Q250 70 250 156 Q226 130 200 156 Q176 130 150 156Z" fill="#f2c14e"' + ST + '/><path d="M200 30V10" stroke="' + INK + '" stroke-width="12" stroke-linecap="round"/>',
    bowl: BOWL + '<path d="M84 130 Q96 78 140 86 Q160 50 204 64 Q246 48 264 84 Q306 78 316 130Z" fill="#fff"' + ST + '/><path d="M150 104l10 8M190 90l12 4M232 100l-10 8M266 112l12 2M122 116l12-2" stroke="#c9bfae" stroke-width="7" stroke-linecap="round"/>',
    soup: BOWL + '<ellipse cx="200" cy="130" rx="130" ry="26" fill="#f2b05a"' + ST + '/><path d="M150 126h22M206 136h26M246 122h18" stroke="#5a9e5a" stroke-width="9" stroke-linecap="round"/><path d="M150 82q-12-18 0-36t0-34M200 78q-12-18 0-36t0-34M250 82q-12-18 0-36t0-34" fill="none" stroke="#9db8d0" stroke-width="8" stroke-linecap="round"/>',
    net: '<path d="M30 30L150 110" stroke="' + INK + '" stroke-width="26" stroke-linecap="round"/><path d="M30 30L150 110" stroke="#c98d4b" stroke-width="14" stroke-linecap="round"/><path d="M142 116 Q150 250 256 262 Q352 236 350 116Z" fill="#dff1fb"' + ST + '/><path d="M168 134L268 256M206 134L306 236M250 134L336 198M296 134L346 160M322 134L212 250M280 134L178 226M236 134L156 190M192 134L148 160" stroke="#5b8fd0" stroke-width="5"/><ellipse cx="246" cy="116" rx="106" ry="26" fill="#eef6fb" stroke="' + INK + '" stroke-width="18"/><ellipse cx="246" cy="116" rx="106" ry="26" fill="none" stroke="#d9443a" stroke-width="8"/>',
    door: '<rect x="96" y="10" width="208" height="252" rx="10" fill="#8a5a2b"' + ST + '/><rect x="118" y="32" width="164" height="230" rx="4" fill="#d98f6a"' + ST + '/><rect x="140" y="54" width="120" height="76" rx="6" fill="#e8b878"' + ST + '/><rect x="140" y="156" width="120" height="82" rx="6" fill="#e8b878"' + ST + '/><circle cx="264" cy="146" r="10" fill="#ffe27a"' + ST + '/><path d="M60 264H340" stroke="#8a7f72" stroke-width="12" stroke-linecap="round"/>',
    bed: BED + '<rect x="66" y="104" width="86" height="46" rx="20" fill="#dff1fb"' + ST + '/><path d="M160 130 Q250 104 350 134 V196 H160Z" fill="#6fb1dc"' + ST + '/><path d="M160 130 Q250 104 350 134 V152 Q250 126 160 150Z" fill="#fffdf6"' + ST + '/>',
    lie: BED + '<rect x="62" y="104" width="80" height="44" rx="18" fill="#dff1fb"' + ST + '/><path d="M150 126 Q250 92 350 132 V194 H150Z" fill="#6fb1dc"' + ST + '/><circle cx="122" cy="88" r="42" fill="' + SKIN + '"' + ST + '/><path d="M82 82 Q78 44 122 42 Q166 46 162 82 Q146 60 122 64 Q98 60 82 82Z" fill="#4a3a30"' + ST + '/><path d="M98 94q8 7 16 0M130 94q8 7 16 0M112 110q10 7 20 0" fill="none"' + ST + '/>',
    wheat: [130, 200, 270].map(function (x, j) { var s = '<path d="M' + x + ' 268 V70" stroke="#c98d4b" stroke-width="9" stroke-linecap="round"/>'; for (var i = 0; i < 4; i++) s += '<ellipse transform="translate(' + (x - 20) + ',' + (72 + i * 34) + ') rotate(32)" rx="12" ry="22" fill="#f2c14e"' + ST + '/><ellipse transform="translate(' + (x + 20) + ',' + (72 + i * 34) + ') rotate(-32)" rx="12" ry="22" fill="#f2c14e"' + ST + '/>'; return '<g transform="translate(0,' + (j === 1 ? -10 : 12) + ')">' + s + '<ellipse cx="' + x + '" cy="40" rx="12" ry="24" fill="#f2c14e"' + ST + '/></g>' }).join(''),
    girl: '<path d="M96 116 Q30 110 34 190 Q60 204 90 170Z M304 116 Q370 110 366 190 Q340 204 310 170Z" fill="#4a3a30"' + ST + '/><circle cx="96" cy="118" r="16" fill="#d9443a"' + ST + '/><circle cx="304" cy="118" r="16" fill="#d9443a"' + ST + '/><circle cx="200" cy="150" r="110" fill="' + SKIN + '"' + ST + '/><path d="M92 146 Q84 26 200 26 Q316 26 308 146 Q286 84 200 82 Q114 84 92 146Z" fill="#4a3a30"' + ST + '/><circle cx="158" cy="156" r="10" fill="' + INK + '"/><circle cx="242" cy="156" r="10" fill="' + INK + '"/><circle cx="130" cy="188" r="16" fill="#f0a08c"/><circle cx="270" cy="188" r="16" fill="#f0a08c"/><path d="M172 200 Q200 226 228 200" fill="none"' + ST + '/>',
    dog: '<path d="M110 70 Q50 60 44 140 Q48 196 92 180 Q116 150 124 96Z M290 70 Q350 60 356 140 Q352 196 308 180 Q284 150 276 96Z" fill="#8a5a2b"' + ST + '/><path d="M200 34 Q310 34 308 146 Q304 252 200 254 Q96 252 92 146 Q90 34 200 34Z" fill="#e0b071"' + ST + '/><ellipse cx="200" cy="198" rx="62" ry="46" fill="#fffdf6"' + ST + '/><ellipse cx="200" cy="174" rx="22" ry="15" fill="' + INK + '"/><path d="M200 188v14M200 202q-14 16-30 6M200 202q14 16 30 6" fill="none"' + ST + '/><path d="M186 214Q200 250 214 214Z" fill="#e5727a"' + ST + '/><circle cx="154" cy="126" r="11" fill="' + INK + '"/><circle cx="246" cy="126" r="11" fill="' + INK + '"/>',
    cup: '<g transform="translate(40,-26) scale(0.72)"><path d="M100 60 H350 L324 350 Q320 380 290 380 H160 Q132 380 128 350Z" fill="#fffdf6"' + ST + '/><path d="M112 170 Q160 150 208 170 T338 168 L320 346 Q316 374 288 374 H162 Q136 374 134 346Z" fill="#9fcbea"/><path d="M150 210L160 320" stroke="#fff" stroke-width="12" stroke-linecap="round"/><path d="M100 60 H350 L324 350 Q320 380 290 380 H160 Q132 380 128 350Z" fill="none"' + ST + '/></g>',
    fish: '<g transform="translate(20,-20) scale(1.2)">' + WPIC.yu + '</g>',
    rain: '<path d="M96 150 Q40 148 48 98 Q58 64 104 72 Q118 14 186 20 Q242 20 260 62 Q320 48 344 96 Q352 146 300 150Z" fill="#aebccb"' + ST + '/><path d="M104 104q8-20 30-18M176 52q24-4 34 14" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>' + drop1(96, 172) + drop1(152, 190) + drop1(208, 172) + drop1(264, 190) + drop1(314, 172) + drop1(124, 236) + drop1(180, 240) + drop1(238, 236) + drop1(292, 240),
    candy: '<path d="M112 140 L40 84 Q28 130 44 196Z M288 140 L360 84 Q372 130 356 196Z" fill="#f5a3b5"' + ST + '/><circle cx="200" cy="140" r="92" fill="#f08a9a"' + ST + '/><path d="M200 140q-10-34 24-34t34 42t-56 46t-62-66t74-62" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round"/><path d="M66 118l26 16M62 160l28-10M334 118l-26 16M338 160l-28-10" fill="none"' + ST + '/>',
    hot: '<path d="M96 120H282 V214 Q280 258 236 260 H142 Q98 258 96 214Z" fill="#d9443a"' + ST + '/><path d="M282 146 Q340 142 338 180 Q334 216 282 210" fill="none" stroke="' + INK + '" stroke-width="24"/><path d="M282 146 Q340 142 338 180 Q334 216 282 210" fill="none" stroke="#d9443a" stroke-width="12"/><path d="M130 100q-14-22 0-44t0-40M190 96q-14-22 0-44t0-40M250 100q-14-22 0-44t0-40" fill="none" stroke="#e8743f" stroke-width="11" stroke-linecap="round"/><path d="M158 200l26-40 8 24 28-8-26 42-8-24z" fill="#ffe27a"' + ST + '/>',
    rabbit: '<path d="M150 116 Q104 20 142 6 Q180 6 186 108Z M250 116 Q296 20 258 6 Q220 6 214 108Z" fill="#fffdf6"' + ST + '/><path d="M156 92 Q134 38 148 28 Q164 34 170 90Z M244 92 Q266 38 252 28 Q236 34 230 90Z" fill="#f5a3b5"/><ellipse cx="200" cy="180" rx="104" ry="86" fill="#fffdf6"' + ST + '/><circle cx="162" cy="170" r="10" fill="' + INK + '"/><circle cx="238" cy="170" r="10" fill="' + INK + '"/><path d="M188 196H212L200 208Z" fill="#e5727a"' + ST + '/><path d="M200 208v10q-10 14-24 6M200 218q10 14 24 6" fill="none"' + ST + '/><circle cx="134" cy="204" r="15" fill="#f8c4cc"/><circle cx="266" cy="204" r="15" fill="#f8c4cc"/>'
  }

  /* 四五个韵母一课（第 12、13 课）：开场、收尾排两行。[x, y] */
  function rows2(n, dx, y1, y2) { var t = Math.ceil(n / 2), r = []; for (var i = 0; i < n; i++) { var m = i < t ? t : n - t, k = i < t ? i : i - t; r.push([960 + (k - (m - 1) / 2) * dx, i < t ? y1 : y2]) } return r }
  function opening(list, sub, say, title) {
    if (list.length > 3 && dbl(list[0])) {
      var L3 = list.some(function (c) { return c.length > 2 }), R = rows2(list.length, L3 ? 680 : 500, 405, 705), z = L3 ? 0.46 : 0.5
      return { tag: null, beats: [P('小朋友，你好！', '小朋友，你好！', H.UP), P(sub, say)],
        els: [{ t: 'txt', x: 960, y: 200, s: title, size: 44, color: GREY, font: 'kai', at: 0, anim: 'fade' }]
          .concat(list.map(function (c, i) { return pic(c, R[i][0], R[i][1], [0, 0.2 + i * 0.15], { scale: z, out: [1, 0.9 + i * 0.2] }) }), list.map(function (c, i) { return glyph(c, R[i][0], R[i][1], [1, 0.9 + i * 0.2], { scale: z }) })) }
    }
    var g = 1500 / list.length, x = function (i) { return 960 + (i - (list.length - 1) / 2) * g }, sc = dbl(list[0]) ? 0.6 : Math.min(0.8, g / (list.some(function (c) { return SZ[c] }) ? 560 : 480)) /* 两个字母的缩小一点，组和组之间才分得开 */
    return { tag: null, beats: [P('小朋友，你好！', '小朋友，你好！', H.UP), P(sub, say)],
      els: [{ t: 'txt', x: 960, y: 215, s: title, size: 44, color: GREY, font: 'kai', at: 0, anim: 'fade' }]
        .concat(list.map(function (c, i) { return pic(c, x(i), 540, [0, 0.2 + i * 0.2], { scale: sc, out: [1, 1.0 + i * 0.25] }) }), list.map(function (c, i) { return glyph(c, x(i), 540, [1, 1.0 + i * 0.25], { scale: sc }) })) }
  }
  function ending(list, sub, say) {
    var two = list.length <= 4 && list.length !== 3, F = list.map(function (_, i) { var col = two ? 2 : 3; return [two ? 520 + (i % 2) * 880 : 380 + (i % 3) * 580, (list.length <= 3 ? 480 : 330) + Math.floor(i / col) * 310] })
    var long = list.some(dbl), key = function (c) { return c === 'er' ? 'er2' : c + '1' }, g3 = 560
    if (long && list.length > 3) {
      var w3 = list.some(function (c) { return c.length > 2 }), R = rows2(list.length, w3 ? 860 : 590, 320, 620), z = w3 ? 0.38 : 0.38, d = w3 ? 205 : 140
      return { tag: '今天学会了', beats: [P(sub, say + list.map(function (c) { return '{' + key(c) + '}{_0.9}' }).join(''), { pause: 0.2 }), P('快去练习纸上试试吧！', '快去练习纸上，试试吧！', H.UP)],
        els: [].concat.apply([], list.map(function (c, i) { return [pic(c, R[i][0] - d, R[i][1], [0, 0.2 + i * 0.1], { scale: z }), glyph(c, R[i][0] + d, R[i][1], [0, 0.3 + i * 0.1], { scale: z, glow: [0, tag(key(c))] })] })).concat([{ t: 'tape', x: 960, y: 848, s: '快去练习纸上试试吧！', size: 50, at: [1, 0.1] }]) }
    }
    if (long) return { tag: '今天学会了', beats: [P(sub, say + list.map(function (c) { return '{' + key(c) + '}{_0.9}' }).join(''), { pause: 0.2 }), P('快去练习纸上试试吧！', '快去练习纸上，试试吧！', H.UP)],
      els: [].concat.apply([], list.map(function (c, i) { var x = 960 + (i - (list.length - 1) / 2) * g3; return [pic(c, x, 330, [0, 0.2 + i * 0.1], { scale: 0.6 }), glyph(c, x, 640, [0, 0.3 + i * 0.1], { scale: 0.6, glow: [0, tag(key(c))] })] })).concat([{ t: 'tape', x: 960, y: 848, s: '快去练习纸上试试吧！', size: 50, at: [1, 0.1] }]) }
    return { tag: '今天学会了', beats: [P(sub, say + list.map(function (c) { return '{' + c + '}{_0.9}' }).join(''), { pause: 0.2 }), P('快去练习纸上试试吧！', '快去练习纸上，试试吧！', H.UP)],
      els: [].concat.apply([], list.map(function (c, i) { return [pic(c, F[i][0] - 140, F[i][1], [0, 0.2 + i * 0.1], { scale: 0.52 }), glyph(c, F[i][0] + 140, F[i][1], [0, 0.3 + i * 0.1], { scale: 0.52, glow: [0, '[' + c + ']'] })] })).concat([{ t: 'tape', x: 960, y: 848, s: '快去练习纸上试试吧！', size: 50, at: [1, 0.1] }]) }
  }
  function cover(list, title, line) {
    var low = /[gqjy]/.test(list.join('')) /* 尾巴往下伸的，画再往下让一点 */
    var g = 1560 / list.length, x = function (i) { return 960 + (i - (list.length - 1) / 2) * g }
    if (list.length > 3 && dbl(list[0])) {
      var L3 = list.some(function (c) { return c.length > 2 }), z = 0.38, d = L3 ? 205 : 140, R = rows2(list.length, L3 ? 860 : 590, 340, 645)
      return { tag: null, els: [{ t: 'txt', x: 960, y: 130, s: title, size: 44, color: GREY, font: 'kai', at: 0 }, { t: 'txt', x: 960, y: 900, s: line, size: 60, color: RED, font: 'kl', at: 0 }]
        .concat(list.map(function (c, i) { return pic(c, R[i][0] - d, R[i][1], 0, { scale: z }) }), list.map(function (c, i) { return glyph(c, R[i][0] + d, R[i][1], 0, { scale: z }) })) }
    }
    return { tag: null, els: [{ t: 'txt', x: 960, y: 100, s: title, size: 44, color: GREY, font: 'kai', at: 0 }, { t: 'txt', x: 960, y: 900, s: line, size: 60, color: RED, font: 'kl', at: 0 }]
      .concat(list.map(function (c, i) { return pic(c, x(i), low ? 690 : 660, 0, { scale: low ? 0.5 : 0.62 }) }), list.map(function (c, i) { return glyph(c, x(i), 330, 0, { scale: dbl(list[0]) ? 0.62 : 0.7 }) })) }
  }
  /* ================= 讲方法（第 20 课起，2026-12-26） =================
   * arcCard(parts, x, y, size, at, arcAt, o)  带弧线的一张卡：字母分开写，弧线从一个连到下一个（练习纸第 20 课的样子）；arcAt 每条弧线什么时候亮
   * arcTurn(parts, syl, first, d)   看着弧线心里拼：空 d 秒，再念出来
   * flash(tagName, ks)              看一眼，盖住，读：卡亮 2 秒再盖上纸（站长定：1 秒太快），又过 2 秒揭开再念
   * face(open) / bubble(kind, …)    嘴闭着、嘴张开的小朋友；想的泡泡、说的泡泡
   */
  function partW(c, f) { return c.split('').reduce(function (a, k) { return a + (ADV[bareCh(k)] || 200) }, 0) * f }
  function bareCh(k) { for (var v in MK) if (MK[v].indexOf(k) >= 0) return v; return k }
  function arcCard(parts, x, y, size, at, arcAt, o) {
    o = o || {}
    var f = size / 393.8, gap = size * 0.5, ws = parts.map(function (c) { return partW(c, f) }), tot = ws.reduce(function (a, b) { return a + b }, 0) + gap * (parts.length - 1)
    var w = tot + size * 1.1, h = size * 1.95, x0 = x - tot / 2, base = y - size * 0.03, cs = [], e = []
    var end = o.out ? { out: o.out, outDur: 0.12 } : {}
    ws.forEach(function (v) { cs.push(x0 + v / 2); x0 += v + gap })
    e.push(S(x, y, w, h, '<rect x="4" y="4" width="' + (w - 8) + '" height="' + (h - 8) + '" rx="30" fill="#fffdf6"' + ST + '/>', at, end))
    parts.forEach(function (c, i) {
      var col = i === 0 ? INIC : i === parts.length - 1 ? RED : GREEN
      e.push(S(cs[i], base, ws[i] + 20, size * 1.3, '<text x="' + (ws[i] / 2 + 10) + '" y="' + size * 0.9 + '" font-family="PK" font-size="' + size + '" text-anchor="middle" fill="' + col + '">' + c + '</text>', at, Object.assign({ glow: o.glow && o.glow[i], pileOk: true }, end)))
    })
    for (var i = 0; i < parts.length - 1; i++) {
      var aw = cs[i + 1] - cs[i], d = 'M8 8Q' + aw / 2 + ' ' + (size * 0.36) + ' ' + (aw - 8) + ' 8', p = function (col, s) { return '<path class="ap" d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + s + '" stroke-linecap="round" pathLength="1"' }
      var ax = (cs[i] + cs[i + 1]) / 2, ay = base + size * 0.65, eo = o.arcOut ? { out: o.arcOut, outDur: 0.3 } : end
      e.push(S(ax, ay, aw, size * 0.25, p('#cfc4b2', 10) + '/>', at, Object.assign({ anim: 'fade', pileOk: true }, eo)))
      ;(arcAt || []).forEach(function (A) { e.push(S(ax, ay, aw, size * 0.25, p(GREEN, 15) + ' stroke-dasharray="1" stroke-dashoffset="1"/>', on(A, i * 0.5), Object.assign({ draw: true, dur: 0.45, sfx: false, pileOk: true }, eo))) })
    }
    return e
  }
  function arcTurn(tagName, parts, syl, first, sub, d) {
    var T = tag(syl)
    return { tag: tagName, beats: [P(sub, first + '{_' + d + '}', { rate: '-8%' }), P(toned(syl), '{' + syl + '}{_0.35}{' + syl + '}{_0.5}', { pause: 0.3 })],
      els: arcCard(parts, 960, 420, 230, [0, 0.2], [[0, '☆', 0.2]], { out: [1, T, 0.05] }).concat([burst(960, 420, [1, T, 0.05]), card(960, 420, 720, 420, midCol(syl), 260, INK, [1, T, 0.05], { glow: [1, T], glow2: [1, T + '#2'] }), think(0, d)]) }
  }
  function lid(at, out) { return S(960, 420, 660, 410, '<path d="M8 20L40 6L660 14L652 396L20 404Z" fill="#f2c14e"' + ST + '/><path d="M250 190q30 34 60 0M370 190q30 34 60 0" fill="none"' + ST + '/><path d="M250 206l-12 12M280 216v14M310 206l12 12M370 206l-12 12M400 216v14M430 206l12 12" fill="none"' + ST + '/><path d="M318 268q22 16 44 0" fill="none"' + ST + '/>', at, { out: out, outDur: 0.15, anim: 'pop', sfx: false, pileOk: true }) }
  function flash(tagName, ks, intro) {
    var i0 = intro ? 1 : 0, L = 620, e = intro ? intro.els : []
    ks.forEach(function (k, j) {
      var b = j + i0, T = [b, tag(k)], end = j < ks.length - 1 ? { out: [b + 1, 0], outDur: 0.1 } : {}
      e.push(card(960, 420, L, 380, toned(k), 260, INK, b ? [b, 0] : [0, 0.2], Object.assign({ glow: T, glow2: [b, tag(k) + '#2'] }, end)),
        lid([b, '☆', 2], on(T, -0.25)), Object.assign(think(b, 2), { at: [b, '☆', 2], out: [b, '☆', 4] }))
    })
    return { tag: tagName, beats: (intro ? intro.beats : []).concat(ks.map(function (k) { return P('看一眼，盖住，读！', '{_4}{' + k + '}{_0.3}{' + k + '}{_0.5}') })), els: e }
  }
  function face(open) { /* 400×300 */
    return DRAW.girl.replace(/<path d="M172 200[\s\S]*$/, '') + (open ? '<ellipse cx="200" cy="216" rx="30" ry="24" fill="#7c2f2b"' + ST + '/><path d="M180 228Q200 212 220 228Q200 246 180 228Z" fill="#f2959b"/>' : '<path d="M176 212H224" fill="none"' + ST + '/>')
  }
  function bubble(think, x, y, html, at, o) { /* 460×300，尾巴朝左下 */
    return S(x, y, 460, 300, (think ? '<circle cx="34" cy="282" r="12" fill="#fffdf6"' + ST + '/><circle cx="74" cy="250" r="20" fill="#fffdf6"' + ST + '/><path d="M110 212Q50 206 58 150Q40 88 104 76Q130 20 206 40Q262 6 316 42Q400 30 404 96Q456 128 414 178Q396 226 328 208Q276 242 220 212Q160 240 110 212Z" fill="#fffdf6"' + ST + '/>' : '<path d="M90 30H400Q440 30 440 70V170Q440 210 400 210H150L40 276L84 206Q56 200 56 170V70Q56 30 90 30Z" fill="#fffdf6"' + ST + '/>') + html, at, o)
  }
  /* 写的和读的（第 23 课变调）：上面一排「写」，下面一排「读」，读的那排等 hit 才出来，变了的那个音节绿色。L [[写, 读, 第几个变了], …]，x 一列列排开 */
  function twoRows(L, at, hit, o) {
    o = o || {}
    var e = [], n = L.length, tag2 = function (y, s, col, a) { return S(300, y, 150, 110, '<rect x="4" y="4" width="142" height="102" rx="26" fill="' + col + '"' + ST + '/><text x="75" y="76" font-family="KL" font-size="64" text-anchor="middle" fill="#fff">' + s + '</text>', a, { sfx: false }) }
    e.push(tag2(330, '写', INIC, at), tag2(620, '读', GREEN, hit))
    L.forEach(function (q, i) {
      var x = 1090 + (i - (n - 1) / 2) * 560
      e.push(card(x, 330, 480, 240, q[0], o.size || 170, INK, at, { glow: o.g1 && o.g1[i] }), card(x, 620, 480, 240, q[2] ? '<tspan fill="' + GREEN + '">' + q[1] + '</tspan>' : q[1], o.size || 170, INK, hit, { glow: o.g2 && o.g2[i], glow2: o.g3 && o.g3[i], sfx: i ? false : undefined }))
    })
    return e
  }
  /* 一个词一个词跟读，左边写的、右边读的：L [[w:词, 写法, 读法(html), 读法(字幕), 画], …] */
  function sayRow(tagName, L, first) {
    return { tag: tagName, beats: L.map(function (q, j) { return P(q[1] + '，读 ' + q[3], (j ? '' : first) + '{' + q[0] + '}{_1.6}', { pause: 0.25 }) }),
      els: [].concat.apply([], L.map(function (q, j) {
        var at = j ? [j, 0] : [0, 0.2], k = [j, tag(q[0])], o = j < L.length - 1 ? { out: [j + 1, 0], outDur: 0.12 } : {}
        return [lbl(560, 200, '写', INIC, at, Object.assign({ size: 64 }, o)), lbl(1360, 200, '读', GREEN, k, Object.assign({ size: 64, sfx: false }, o)), card(560, 380, 640, 260, q[1], 140, INK, at, o), card(1360, 380, 640, 260, q[2], 140, INK, k, Object.assign({ glow: k }, o)),
          S(560, 680, 400, 280, q[4], at, Object.assign({ scale: 0.85, sfx: false }, o)), you(j, 1360, 680, 1, 1.6)]
      })) }
  }
  return { twoRows: twoRows, sayRow: sayRow, arcCard: arcCard, arcTurn: arcTurn, flash: flash, lid: lid, face: face, bubble: bubble, midCol: midCol, ring: ring, picQuiz: picQuiz, endGrid: endGrid, coverGrid: coverGrid, lane: lane, tangs: tangs, DRAW: DRAW, paint: paint, hear2: hear2, how2: how2, pairs: pairs, kid: kid, mid: mid, slide: slide, nasal: nasal, tailOf: tailOf, on: on, LATE: LATE, lip: lip, lipHTML: lipHTML, glide: glide, rail: rail, hatCard: hatCard, hats: hats, hatTurn: hatTurn, two: two, lipQuiz: lipQuiz, split: split, wide: wide, ADV: ADV, pkIn: pkIn, P: P, S: S, pk: pk, toned: toned, tag: tag, pic: pic, glyph: glyph, mouth: mouth, strip: strip, letter: letter, meet: meet, turn: turn, quiz: quiz, look: look, think: think, you: you, taps: taps, blend3: blend3, turn3: turn3, three: three, word: word, X3: X3, Y3: Y3, DOT: DOT, HAND: HAND, card: card, ok: ok, drop: drop, uOrV: uOrV, whole1: whole1, whole2: whole2, whole3: whole3, WPIC: WPIC, burst: burst, opening: opening, ending: ending, cover: cover, CX: CX, PICS: PICS, STROKES: STROKES, MOUTH: MOUTH, INIC: INIC, ST: ST, H: H, box: box, gl: gl, line: line, SZ: SZ }
})()
if (typeof module !== 'undefined') module.exports = PINYIN
