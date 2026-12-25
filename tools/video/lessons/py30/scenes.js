/* 拼音 第 30 课 查字典：用「花」走一遍四步 → 第一个字母一样怎么办 → 自己查「鱼」。讲方法，样子照第 20 课（lessons/py20）；音节表、字典页、字母表是这一课自己的画 */
var SCENES = (function () {
  var Y = typeof PINYIN !== 'undefined' ? PINYIN : require('./pinyin.js')
  var P = Y.P, S = Y.S, H = Y.H, INK = H.INK, RED = H.RED, GREEN = H.GREEN, GREY = H.GREY, lbl = H.lbl, ST = Y.ST, SLOW = { rate: '-8%' }, END = { pause: 0.4 }, out = []
  var A = '查字典四步', B = '先看第一个字母', C = '第一个字母一样'
  function r(s) { return '<tspan fill="' + RED + '">' + s + '</tspan>' }
  function g(s) { return '<tspan fill="' + GREEN + '">' + s + '</tspan>' }
  function card(x, y, w, h, s, size, at, o) { return Y.card(x, y, w, h, s, size, (o && o.col) || INK, at, o) }
  function tx(x, y, s, size, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-family="' + (o.f || 'PK') + '" font-size="' + size + '" text-anchor="' + (o.a || 'middle') + '" fill="' + (o.c || INK) + '"' + (o.w ? ' font-weight="' + o.w + '"' : '') + '>' + s + '</text>' }
  function arrow(x, y, at, o) { return S(x, y, 150, 90, '<path d="M8 45H132M96 10L136 45L96 80" fill="none" stroke="' + INK + '" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>', at, Object.assign({ sfx: false }, o || {})) }
  /* 田字格里一个字，240×240 */
  function zi(c, x, y, at, o) { return S(x, y, 240, 240, '<rect x="5" y="5" width="230" height="230" rx="8" fill="#fffdf6" stroke="' + RED + '" stroke-width="7"/><path d="M120 8V232M8 120H232" stroke="' + RED + '" stroke-width="3" stroke-dasharray="12 10"/>' + tx(120, 188, c, 186, { f: 'Kai' }), at, o) }
  /* 圈一圈，画出来 */
  function ring(x, y, w, h, at, o) { return S(x, y, w, h, '<rect class="ap" x="7" y="7" width="' + (w - 14) + '" height="' + (h - 14) + '" rx="' + Math.min(h / 2 - 7, 34) + '" fill="none" stroke="' + GREEN + '" stroke-width="11" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>', at, Object.assign({ draw: true, dur: 0.5, pileOk: true }, o || {})) }

  /* 四步的牌子：cur 正在做的绿，做过的打勾，后面的灰 */
  var ST4 = ['找大写字母', '找到这一组', '找音，看页码', '翻到那一页']
  function chip(i, state, x, y, at, o) {
    var on = state === 1, col = state === 0 ? '#b8ada0' : on ? GREEN : INK
    return S(x, y, 400, 84, '<rect x="4" y="4" width="392" height="76" rx="38" fill="' + (on ? GREEN : '#fffdf6') + '" stroke="' + (on ? INK : col) + '" stroke-width="6"/><circle cx="46" cy="42" r="26" fill="' + (on ? '#fffdf6' : col) + '"/>' + (state === 2 ? '<path d="M34 43l9 10 16-20" fill="none" stroke="#fffdf6" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' : tx(46, 56, i + 1, 38, { f: 'Num', w: 700, c: on ? GREEN : '#fffdf6' })) + tx(228, 57, ST4[i], 44, { f: 'KL', c: on ? '#fff' : col }), at, Object.assign({ anim: 'fade', sfx: false }, o || {}))
  }
  function steps(cur) { return ST4.map(function (_, i) { return chip(i, i < cur ? 2 : i === cur ? 1 : 0, 315 + i * 430, 205, [0, 0]) }) }

  /* 音节表：三组，一组一列。页码是编的，每本字典都不一样 */
  var TB = [['G', [['ga', 70], ['gao', 73], ['gou', 77], ['gua', 80], ['guo', 82]]], ['H', [['ha', 83], ['hao', 84], ['hei', 86], ['hua', 88], ['huo', 91]]], ['J', [['ji', 93], ['jia', 97], ['jiao', 101], ['ju', 109], ['jun', 114]]]]
  var TY = [['X', [['xi', 201], ['xia', 206], ['xiao', 210], ['xue', 218], ['xun', 220]]], ['Y', [['ya', 222], ['yan', 224], ['ye', 230], ['yu', 243], ['yun', 252]]], ['Z', [['za', 254], ['zao', 256], ['zi', 278], ['zou', 280], ['zuo', 284]]]]
  function table(T, y, at, o) {
    var s = '<path d="M14 10H1466V566H14Z" fill="#fffdf6"' + ST + '/><path d="M498 30V546M982 30V546" stroke="#d8c9ae" stroke-width="4" stroke-dasharray="12 10"/>'
    T.forEach(function (c, i) {
      var x = 14 + i * 484
      s += '<rect x="' + (x + 36) + '" y="34" width="92" height="82" rx="14" fill="#f2c14e"' + ST + '/>' + tx(x + 82, 99, c[0], 70)
      c[1].forEach(function (q, j) { var yy = 184 + j * 82; s += tx(x + 60, yy, q[0], 66, { a: 'start' }) + '<path d="M' + (x + 236) + ' ' + (yy - 10) + 'H' + (x + 330) + '" stroke="#b8ada0" stroke-width="5" stroke-dasharray="3 13" stroke-linecap="round"/>' + tx(x + 432, yy, q[1], 54, { a: 'end', f: 'Num', w: 500 }) })
    })
    return S(960, y, 1480, 580, s, at, Object.assign({ anim: 'fade' }, o || {}))
  }
  var TX = function (i) { return 960 - 740 + 14 + i * 484 }, TYY = function (y, j) { return y - 290 + 184 + j * 82 - 20 }
  /* 翻开的一页：左边页码和音，右边的字按声调排 */
  function page(no, py, L, y, at) {
    var s = '<path d="M20 30Q370 -6 720 34Q1070 -6 1420 30V540Q1070 504 720 546Q370 504 20 540Z" fill="#fffdf6"' + ST + '/><path d="M720 34V546" stroke="' + INK + '" stroke-width="5"/>' +
      tx(370, 300, py, 170, { c: RED }) + tx(370, 440, '第 <tspan font-family="Num" font-weight="600">' + no + '</tspan> 页', 60, { f: 'KL', c: GREY })
    L.forEach(function (q, i) { var yy = 168 + i * 150; s += tx(860, yy, q[0], 74) + tx(1090, yy + 6, q[1], 96, { f: 'Kai' }) + tx(1270, yy + 6, q[2], 96, { f: 'Kai' }) })
    return S(960, y, 1440, 580, s, at, { anim: 'pop' })
  }
  var BOOK = '<path d="M40 40Q40 14 66 14H300V250H66Q40 250 40 276Z" fill="#d9443a"' + ST + '/><path d="M40 276Q40 250 66 250H300V286H66Q44 288 40 276Z" fill="#fffdf6"' + ST + '/><path d="M60 268H292" stroke="#b8ada0" stroke-width="4"/><rect x="92" y="54" width="160" height="120" rx="10" fill="#fffdf6"' + ST + '/>' + tx(172, 134, '字典', 66, { f: 'Kai' })

  /* 开场 */
  out.push({ tag: null, beats: [P('小朋友，你好！', '小朋友，你好！', H.UP), P('会读，不会写，怎么办？', '这个字，会读，不会写，怎么办呢？'), P('查字典！', '查字典！', { pause: 0.3 })],
    els: [{ t: 'txt', x: 960, y: 150, s: '拼音 · 用得上', size: 44, color: GREY, font: 'kai', at: 0, anim: 'fade' }, card(620, 480, 560, 340, 'huā', 230, [0, 0.2], { glow: [1, '会读'] }), S(1330, 480, 340, 300, BOOK, [2, 0], { scale: 1.35, sfx: 'ding' }), lbl(1330, 480, '?', GREY, [1, '怎么办'], { size: 260, font: 'num', out: [2, 0], outDur: 0.08 })] })

  /* 花：四步 */
  out.push({ tag: A + ' | 查「花」', beats: [P('小花的花，读 huā', '小花的花，读，{hua1}'), P('第一步，看第一个字母：h', '第一步，看第一个字母，是{h}'), P('找它的大写：H', '找它的，大写。', END)],
    els: steps(0).concat([card(560, 520, 640, 380, 'huā', 270, [0, 0.2], { glow: [0, '[huā]'], out: [1, '第一个'], outDur: 0.06 }), card(560, 520, 640, 380, g('h') + 'uā', 270, [1, '第一个'], { sfx: false, glow: [1, '[h]'] }), arrow(1010, 520, [2, 0]), card(1370, 520, 400, 380, 'H', 270, [2, '大写'], { col: GREEN, glow: [2, '大写'], sfx: 'ding' })]) })
  out.push({ tag: A + ' | 查「花」', beats: [P('第二步，翻开音节表', '第二步，翻开字典前面的，音节表。'), P('字母按顺序排，找到大写的 H', '字母，按顺序排好了。找到大写的，{h}', END)],
    els: steps(1).concat([table(TB, 560, [0, '翻开']), ring(TX(1) + 82, 560 - 290 + 75, 136, 122, [1, '[h]', -0.1], { sfx: 'ding' })]) })
  out.push({ tag: A + ' | 查「花」', beats: [P('第三步，在 H 下面，找到 hua', '第三步，在它下面，找到，{hua1}'), P('看后面的数字：第 88 页', '看后面的数字，在第八十八页。'), P('每本字典，页码不一样', '每本字典的页码，都不一样，要自己看哦。', END)],
    els: steps(2).concat([table(TB, 560, [0, 0], { anim: 'none' }), ring(TX(1) + 82, 345, 136, 122, [0, 0], { sfx: false, dur: 0.05 }), ring(TX(1) + 246, TYY(560, 3), 440, 84, [0, '[huā]', -0.1], { sfx: 'ding' }), S(TX(1) + 396, TYY(560, 3), 120, 76, '<rect x="4" y="4" width="112" height="68" rx="14" fill="' + GREEN + '"/>' + tx(60, 58, '88', 58, { f: 'Num', w: 700, c: '#fff' }), [1, '第八十八'], { glow: [1, '第八十八'], pileOk: true })]) })
  out.push({ tag: A + ' | 查「花」', beats: [P('第四步，翻到第 88 页', '第四步，翻到，第八十八页。'), P('一个音有好几个字，按声调排', '一个音，有好几个字，按声调排好了。'), P('huā 是一声，找到了，花！', '{hua1}是第一声。找到了，花！', END)],
    els: steps(3).concat([page(88, 'hua', [['huā', '花', '哗'], ['huá', '华', '滑'], ['huà', '画', '话']], 560, [0, '翻到']),
      S(960 - 720 + 860, 560 - 290 + 144, 170, 104, '<rect x="6" y="6" width="158" height="92" rx="24" fill="none" stroke="#f2b632" stroke-width="9"/>', [2, '[huā]'], { pileOk: true, sfx: false }), ring(960 - 720 + 1090, 560 - 290 + 139, 140, 134, [2, '花'], { sfx: 'ding' })]) })

  /* 四步再看一遍 */
  out.push({ tag: A + ' | 再看一遍', beats: [P('找大写字母，找到这一组', '找大写字母。找到这一组。'), P('找音，看页码，翻到那一页', '找到这个音，看页码。翻到那一页。', END)],
    els: [[0, '找大写'], [0, '找到'], [1, '找到'], [1, '翻到']].map(function (a, i) { return chip(i, 1, i % 2 ? 1330 : 590, i < 2 ? 330 : 600, a, { scale: 1.55, anim: 'pop', sfx: undefined }) }) })

  /* 第一个字母 */
  out.push({ tag: B, beats: [P('zh、ch、sh，也只看第一个字母', '{zh}{ch}{sh}也只看，第一个字母。'), P('zh 找 Z，ch 找 C，sh 找 S', '去这三个，大写字母下面找。', END)],
    els: [].concat.apply([], ['zh', 'ch', 'sh'].map(function (c, i) { var x = 420 + i * 540; return [card(x, 320, 380, 260, c, 190, [0, 0.2 + i * 0.12], { glow: [0, '[' + c + ']'], out: [0, '第一个'], outDur: 0.06 }), card(x, 320, 380, 260, g(c[0]) + 'h', 190, [0, '第一个'], { sfx: false }),
      S(x, 505, 70, 80, '<path d="M35 6V66M10 42L35 70L60 42" fill="none" stroke="' + INK + '" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>', [1, 0.1 + i * 0.4], { sfx: false }), card(x, 680, 260, 240, c[0].toUpperCase(), 190, [1, 0.2 + i * 0.4], { col: GREEN })] })) })
  function letterTurn(z, py, k, w, L, right, sub, say, tagn) {
    var e = [zi(z, 720, 310, [0, 0.2]), card(1140, 310, 480, 240, py, 170, [0, 0.3], { glow: [0, Y.tag(k)], glow2: [1, 0.1] })], at = [1, 0.1]
    L.forEach(function (c, i) { e.push(card(960 + (i - 1) * 380, 595, 300, 210, c, 160, [0, 0.5 + i * 0.12], i === right ? { glow: at } : { dim: at })) })
    return { tag: tagn, beats: [P(w + '，找哪个大写字母？', w + '，{' + k + '}找哪个大写字母？{_3}', SLOW), P(sub, say, END)], els: e.concat([Y.ok(960 + (right - 1) * 380, 595, 300, 210, at), Y.think(0, 3, 805)]) }
  }
  out.push(letterTurn('车', 'chē', 'che1', '车子的车', ['H', 'C', 'E'], 1, 'chē 的第一个字母是 c，找 C', '第一个字母，是{c}就找它的大写。', B + ' | 轮到你'))

  /* 谁在前面：字母表一条 */
  var ABC = 'abcdefghijklmnopqrstuvwxyz'
  function strip(y, at) { return S(960, y, 1700, 100, '<rect x="4" y="4" width="1692" height="92" rx="20" fill="#fffdf6"' + ST + '/>' + ABC.split('').map(function (c, i) { return tx(50 + i * 64, 66, c, 56) }).join(''), at, { anim: 'fade' }) }
  function hit(c, y, at) { return S(960 - 850 + 50 + ABC.indexOf(c) * 64, y, 72, 84, '<rect x="3" y="3" width="66" height="78" rx="16" fill="' + GREEN + '"/>' + tx(36, 58, c, 56, { c: '#fff' }), at, { pileOk: true }) }
  /* a、b 两个音，第 k 个字母不同；左右两张，讲完在前面的打圈 */
  function part(s, k) { return s.slice(0, k) + g(s[k]) + s.slice(k + 1) }
  function comp(tagn, a, b, k, beats, w1, w2, wi, la, lb) {
    var ba = Y.H && bare(a), bb = bare(b), c1 = ba[k], c2 = bb[k]
    return { tag: tagn, beats: beats, els: [card(560, 380, 600, 320, a, 220, [0, 0.2], { glow: [0, la], out: w1, outDur: 0.06 }), card(1360, 380, 600, 320, b, 220, [0, 0.35], { glow: [0, lb], out: w1, outDur: 0.06 }),
      card(560, 380, 600, 320, part(a, k), 220, w1, { sfx: false }), card(1360, 380, 600, 320, part(b, k), 220, w1, { sfx: false }), strip(740, w1), hit(c1, 740, w2), hit(c2, 740, Y.on(w2, 0.35)), Y.ok(560, 380, 600, 320, wi), lbl(560, 610, '在前面', GREEN, wi, { size: 64 })] }
  }
  function bare(s) { return s.normalize('NFD').replace(/[\u0300\u0301\u0304\u030c]/g, '').normalize('NFC') }
  out.push(comp(C + ' | 比第二个', 'hēi', 'huā', 1, [P('hēi 和 huā，都在 H 下面，谁在前？', '{hei1}{hua1}第一个字母一样，谁在前面？'), P('第一个一样，就比第二个：e 和 u', '第一个一样，就比第二个。{e1}{u1}'), P('字母表里，e 在 u 前面', '字母表里，{e1}在{u1}前面，所以，{hei1}在前面。', END)], [1, '第二个'], [1, '[ē]'], [2, '[hēi]'], '[hēi]', '[huā]'))
  out.push(comp(C + ' | 比第三个', 'huā', 'huǒ', 2, [P('huā 和 huǒ，前两个都一样', '{hua1}{huo3}前两个字母，都一样。'), P('那就比第三个：a 和 o', '那就，比第三个。{a1}{o1}'), P('a 在 o 前面，huā 在前', '{a1}在{o1}前面，所以，{hua1}在前面。', END)], [1, '第三个'], [1, '[ā]'], [2, '[huā]'], '[huā]', '[huǒ]'))
  out.push({ tag: C + ' | 比声调', beats: [P('字母全一样，就看声调', '字母，全都一样，就看声调。'), P('一声、二声、三声、四声', '{ma1}{ma2}{ma3}{ma4}', END)],
    els: [1, 2, 3, 4].map(function (n, i) { return card(285 + i * 450, 430, 400, 300, Y.toned('ma' + n), 170, [0, 0.2 + i * 0.12], { glow: [1, Y.tag('ma' + n)] }) }).concat(['一声', '二声', '三声', '四声'].map(function (s, i) { return lbl(285 + i * 450, 650, s, GREEN, [1, Y.tag('ma' + (i + 1))], { size: 64 }) })) })
  ;(function () {
    var q = [P('fēi 和 fàn，谁在前面？', '{fei1}{fan4}谁在前面？{_4}', SLOW), P('a 在 e 前面，fàn 在前', '比第二个字母，{a1}在{e1}前面，所以，{fan4}在前面。', END)], at = [1, '[fàn]']
    out.push({ tag: C + ' | 轮到你', beats: q, els: [card(560, 400, 600, 320, 'fēi', 220, [0, 0.2], { glow: [0, '[fēi]'], out: [1, '第二个'], outDur: 0.06 }), card(1360, 400, 600, 320, 'fàn', 220, [0, 0.35], { glow: [0, '[fàn]'], out: [1, '第二个'], outDur: 0.06 }),
      card(560, 400, 600, 320, part('fēi', 1), 220, [1, '第二个'], { sfx: false, dim: at }), card(1360, 400, 600, 320, part('fàn', 1), 220, [1, '第二个'], { sfx: false, glow: at }), Y.ok(1360, 400, 600, 320, at), lbl(1360, 630, '在前面', GREEN, at, { size: 64 }), Object.assign(Y.think(0, 4), {})] })
  })()

  /* 考考你：自己查「鱼」 */
  out.push(letterTurn('鱼', 'yú', 'yu2', '小鱼的鱼', ['U', 'V', 'Y'], 2, '第一个字母是 y，找 Y', '第一个字母，是{y}就找它的大写。', '考考你 | 查「鱼」'))
  out.push({ tag: '考考你 | 查「鱼」', beats: [P('在 Y 下面找 yu，第几页？', '在它下面，找{yu2}在第几页？{_4}', SLOW), P('第 243 页，翻过去就找到了！', '在第二百四十三页。翻过去，就找到了！', END)],
    els: [table(TY, 440, [0, 0.1]), ring(TX(1) + 82, 440 - 290 + 75, 136, 122, [0, '下面', -0.2], { sfx: false }), ring(TX(1) + 246, TYY(440, 3), 440, 84, [1, 0.1], { sfx: 'ding' }), Object.assign(Y.think(0, 4, 815), {})] })
  ;(function () {
    var at = [1, '[jú]'], w = 420, L = ['jú', 'jī', 'jiǎo']
    out.push({ tag: '考考你', beats: [P('都在 J 下面，谁在最后面？', '这三个，{ju2}{ji1}{jiao3}谁在最后面？{_4}', SLOW), P('i 在 u 前面，jú 在最后', '比第二个字母，{i1}在{u1}前面，所以，{ju2}在最后面。', END)],
      els: L.map(function (s, i) { return card(480 + i * 480, 430, w, 280, s, 170, [0, 0.2 + i * 0.12], i ? { glow: [0, ['', '[jī]', '[jiǎo]'][i]], dim: at } : { glow: [0, '[jú]'], glow2: at }) }).concat([Y.ok(480, 430, w, 280, at), Y.think(0, 4)]) })
  })()

  out.push({ tag: '今天学会了', beats: [P('找字母，找音，看页码，翻过去', '查字典，四步。找字母，找到这一组，找音看页码，翻过去。'), P('第一个字母一样，就往后比', '第一个字母一样，就往后比。', END), P('快去练习纸上试试吧！', '快去练习纸上，试试吧！', H.UP)],
    els: [['找字母', 0], ['这一组', 1], ['找音', 2], ['翻过去', 3]].map(function (q) { var i = q[1]; return chip(i, 1, i % 2 ? 1330 : 590, i < 2 ? 260 : 420, i ? [0, q[0]] : [0, 0.2], { scale: 1.4, anim: 'pop', sfx: undefined }) }).concat([card(720, 635, 380, 200, 'h' + g('ē') + 'i', 130, [1, 0]), card(1200, 635, 380, 200, 'h' + g('u') + 'ā', 130, [1, 0.2]), { t: 'tape', x: 960, y: 830, s: '快去练习纸上试试吧！', size: 50, at: [2, 0.1] }]) })
  out.cover = { tag: null, els: [{ t: 'txt', x: 960, y: 115, s: '拼音 · 用得上 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 }, { t: 'txt', x: 960, y: 880, s: '查字典，四步就找到', size: 80, color: RED, font: 'kl', at: 0 },
    zi('花', 440, 470, 0, { scale: 1.6 }), arrow(780, 470, 0, { scale: 1.1 }), S(1290, 470, 340, 300, BOOK, 0, { scale: 1.75 })] }
  return out
})()
if (typeof module !== 'undefined') module.exports = SCENES
