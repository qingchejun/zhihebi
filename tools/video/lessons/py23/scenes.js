/* 拼音 第 23 课 轻声、儿化和变调：写的和读的有时不一样。四条规矩各一章，每章讲完马上试。零件在 tools/video/pinyin.js */
var SCENES = (function () {
  var Y = typeof PINYIN !== 'undefined' ? PINYIN : require('./pinyin.js')
  var P = Y.P, S = Y.S, H = Y.H, INK = H.INK, RED = H.RED, GREEN = H.GREEN, lbl = H.lbl, ST = Y.ST, D = Y.DRAW, SLOW = { rate: '-8%' }, END = { pause: 0.4 }, out = []
  var A = '轻声', B = '儿化', C = '两个三声', E = '「一」和「不」'
  function g(s) { return '<tspan fill="' + GREEN + '">' + s + '</tspan>' }
  function r(s) { return '<tspan fill="' + RED + '">' + s + '</tspan>' }
  /* 选项长的题：三选二、字缩小 */
  function two(beats, L, right, at, size, html) {
    var q = Y.quiz(beats, L, right, at, size); q.els.forEach(function (e) { if (e.t !== 'think') { e.x = (html ? 1210 : 960) + (e.x - 960) * 1.24; e.scale = 1.22 } })
    if (html) q.els.push(S(330, 460, 400, 280, html, [0, 0.1], { scale: 1.05 }))
    return q
  }
  var PETAL = [0, 60, 120, 180, 240, 300].map(function (a) { return '<ellipse cx="200" cy="58" rx="34" ry="44" fill="#e5727a"' + ST + ' transform="rotate(' + a + ' 200 112)"/>' }).join('')
  var FLOWER = '<path d="M200 160V280" stroke="' + INK + '" stroke-width="20" stroke-linecap="round"/><path d="M200 160V280" stroke="#5a9e5a" stroke-width="10" stroke-linecap="round"/><path d="M204 264Q240 206 304 222Q280 276 204 270Z M196 272Q164 220 98 232Q120 282 196 278Z" fill="#7cbf7a"' + ST + '/>' + PETAL + '<circle cx="200" cy="112" r="28" fill="#f2b632"' + ST + '/>'
  var FEATHER = '<path d="M60 236 Q90 90 330 40 Q330 170 150 214 Q110 222 86 216Z" fill="#dff1fb"' + ST + '/><path d="M36 262 Q130 150 300 66" fill="none" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/><path d="M130 176L190 184M174 140L240 146M224 106L286 106" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>'
  var EAR = '<path d="M130 150 Q110 30 210 24 Q310 24 300 130 Q296 190 252 208 Q240 262 196 260 Q150 256 150 206" fill="#f6c9a0"' + ST + '/><path d="M164 140 Q156 68 212 62 Q266 64 260 128 Q254 162 222 170 Q200 180 206 204" fill="none"' + ST + '/><path d="M196 128q8-26 34-18" fill="none"' + ST + '/>'
  var FRUIT = '<path d="M200 96 Q150 60 104 92 Q60 140 96 214 Q130 268 200 246 Q270 268 304 214 Q340 140 296 92 Q250 60 200 96Z" fill="#d9443a"' + ST + '/><path d="M200 96Q196 52 222 26" fill="none" stroke="' + INK + '" stroke-width="12" stroke-linecap="round"/><path d="M214 58Q250 20 300 38Q276 80 214 58Z" fill="#7cbf7a"' + ST + '/><path d="M116 130q8-22 30-24" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/>'

  out.push({ tag: null, beats: [P('小朋友，你好！', '小朋友，你好！', H.UP), P('写的和读的，有时候不一样', '有的拼音，写的，和读的，不太一样。')],
    els: [{ t: 'txt', x: 960, y: 150, s: '拼音 · 读熟练', size: 44, color: H.GREY, font: 'kai', at: 0, anim: 'fade' }].concat(['mā ma', 'huār', 'nǐ hǎo'].map(function (k, i) { return Y.card(380 + i * 580, 480, 520, 320, k, 145, INK, [0, 0.2 + i * 0.2]) })) })

  /* 轻声 */
  out.push({ tag: A + ' | 又轻又短', beats: [P('看，后面的 ma，没戴小帽子', '看，{w:妈妈}后面这个，没有戴，小帽子。'), P('没戴帽子，就读得又轻又短', '没有小帽子，就读得，又轻又短。{w:妈妈}{_0.4}{w:妈妈}', END)],
    els: [Y.card(660, 400, 520, 340, 'mā', 230, INK, [0, 0.2], { glow: [0, '[妈妈]'], glow2: [1, '[妈妈]'] }), Y.card(1220, 440, 380, 260, 'ma', 165, INK, [0, 0.35], { glow: [0, '[妈妈]', 0.35], glow2: [1, '[妈妈]', 0.35] }),
      S(1220, 440, 420, 300, '<rect x="7" y="7" width="406" height="286" rx="42" fill="none" stroke="' + GREEN + '" stroke-width="12"/>', [0, '后面这个'], { sfx: false, out: [1, 0], pileOk: true }),
      lbl(660, 690, '读清楚', INK, [1, 0.2], { size: 64 }), lbl(1220, 690, '又轻又短', GREEN, [1, '又轻'], { size: 64 }), S(1590, 440, 400, 280, FEATHER, [1, '又轻'], { scale: 0.7, sfx: false, track: [[[1, '又轻', 0.4], 20, -40, 0.8], [[1, '又轻', 1.3], -10, 10, 0.9], [[1, '[妈妈]#2'], 20, -40, 0.8]] })] })
  out.push(Y.pairs(A + ' | 跟我读', [['w:星星', 'w:月亮', '星星', '月亮', 'xīng ' + g('xing'), 'yuè ' + g('liang')], ['w:桌子', 'w:石头', '桌子', '石头', 'zhuō ' + g('zi'), 'shí ' + g('tou')]], '一个一个，跟我读。'))
  ;[['xīng xing', 'yuè liang'], ['zhuō zi', 'shí tou']].forEach(function (p, j) { out[out.length - 1].beats[j].sub = p.join('，') })
  out.push(two([P('耳朵，哪一个写对了？', '{w:耳朵}{_0.4}{w:耳朵}哪一个，写对了？{_3}', SLOW), P('后面读得轻，不戴帽子：ěr duo', '后面，读得轻，就不戴帽子。{w:耳朵}', END)], ['ěr duǒ', 'ěr duo'], 1, [1, '不戴'], 100, EAR))

  /* 儿化 */
  out.push({ tag: B + ' | 舌头卷一下', beats: [P('huā，后面跟着一个小尾巴 r', '{hua1}后面，跟着一条，小尾巴。'), P('尾巴不单独读，舌头马上卷起来', '尾巴，不单独读。读完花，舌头，马上卷起来。'), P('花儿：huār', '{w:花儿}{_0.4}{w:花儿}', END)],
    els: [Y.card(560, 380, 560, 340, 'huā', 220, INK, [0, 0.1], { glow: [0, '[huā]'], track: [[[1, 0.1], 60, 0, 0.5]], out: [2, 0], outDur: 0.1 }), Y.card(1010, 380, 220, 260, 'r', 180, GREEN, [0, '小尾巴'], { track: [[[1, 0.1], -10, 0, 0.5]], out: [2, 0], outDur: 0.1 }),
      Y.card(740, 380, 760, 360, 'huā' + g('r'), 250, INK, [2, 0], { glow: [2, '[花儿]'], glow2: [2, '[花儿]#2'] }),
      Y.lip('a', [[[1, '卷起来'], 'r', 0.5], [[2, 0], 'a', 0.15], [[2, '[花儿]', 0.18], 'r', 0.25], [[2, '[花儿]#2', -0.3], 'a', 0.2], [[2, '[花儿]#2', 0.18], 'r', 0.25]], 1470, 380, [1, 0.1], { scale: 1.15 }), lbl(1470, 610, '舌头卷起来', GREEN, [1, '卷起来'], { size: 56 }),
      S(740, 730, 400, 290, FLOWER, [2, '[花儿]'], { scale: 0.8, sfx: 'ding' })] })
  out.push({ tag: B + ' | 是一个音', beats: [P('不是两个音：huā，ér', '不是，两个音。{hua1}{er2}'), P('是一个音：huār', '是一个音。{w:花儿}{_0.3}{w:花儿}', END)],
    els: [Y.card(390, 400, 340, 280, 'huā', 160, INK, [0, 0.2], { glow: [0, '[huā]'], dim: [1, 0] }), Y.card(750, 400, 280, 280, 'ér', 160, INK, [0, 0.3], { glow: [0, '[ér]'], dim: [1, 0] }), H.cross(570, 680, [0, '[ér]', 0.5], 120), Y.card(1390, 400, 620, 320, 'huā' + g('r'), 210, INK, [1, 0.1], { glow: [1, '[花儿]'], glow2: [1, '[花儿]#2'] }), Y.ok(1390, 400, 670, 370, [1, '一个音'])] })
  out.push(Y.pairs(B + ' | 跟我读', [['w:小孩儿', 'w:小猫儿', '小孩儿', '小猫儿', 'xiǎo hái' + g('r'), 'xiǎo māo' + g('r')]], '跟我读。'))
  out[out.length - 1].beats[0].sub = 'xiǎo háir，xiǎo māor'
  out.push(Y.quiz([P('听一听，是哪一个？', '听一听，是哪一个？{w:花儿}{_0.5}{w:花儿}{_3}', SLOW), P('舌头卷起来了，是 huār', '舌头，卷起来了，是，{w:花儿}', END)], ['huā', 'huār'], 1, [1, '卷起来'], 150))

  /* 两个三声 */
  out.push({ tag: C + ' | 你好', beats: [P('写的是 nǐ，hǎo，两个都是三声', '写的是，{ni3}{hao3}两个，都是第三声。'), P('连起来读，前面那个变成二声', '连起来读，前面那个，变成第二声。{w:你好}{_0.4}{w:你好}'), P('写的时候不变，读的时候变', '写的时候，不变。读的时候，变。', END)],
    els: Y.twoRows([['nǐ', 'ní', 1], ['hǎo', 'hǎo']], [0, 0.2], [1, '变成'], { g1: [[0, '[nǐ]'], [0, '[hǎo]']], g2: [[1, '[你好]'], [1, '[你好]', 0.35]], g3: [[1, '[你好]#2'], [1, '[你好]#2', 0.35]] }) })
  out.push(Y.sayRow(C + ' | 跟我读', [['w:水果', 'shuǐ guǒ', g('shuí') + ' guǒ', 'shuí guǒ', FRUIT], ['w:雨伞', 'yǔ sǎn', g('yú') + ' sǎn', 'yú sǎn', D.umbrella]], '跟我读。'))
  out.push(two([P('小狗，嘴里读的是哪一个？', '小狗，嘴里读的，是哪一个？{_3}', SLOW), P('两个三声，前面变二声：xiáo gǒu', '两个第三声，前面，变成第二声。{w:小狗}', END)], ['xiǎo gǒu', 'xiáo gǒu'], 1, [1, '变成'], 76, D.dog))

  /* 「一」和「不」 */
  function branch(ch, w0, L, b) {
    var e = [Y.card(330, 430, 260, 330, ch, 200, INK, b === undefined ? [0, 0.1] : [b, 0.1], {}), lbl(330, 690, w0, INK, [0, 0.1], { size: 60 })]
    e[0].html = '<rect x="4" y="4" width="252" height="322" rx="30" fill="#fffdf6"' + ST + '/><text x="130" y="230" font-family="Kai" font-size="190" text-anchor="middle" fill="' + INK + '">' + ch + '</text>'
    L.forEach(function (q, i) {
      var y = 290 + i * 330
      e.push(S(560, y + (i ? -60 : 60), 200, 160, '<path d="' + (i ? 'M8 20Q60 130 186 130' : 'M8 140Q60 30 186 30') + '" fill="none" stroke="' + H.GREY + '" stroke-width="9" stroke-linecap="round"/>', [q.b, 0], { anim: 'fade' }), lbl(900, y - 20, q.t, INK, [q.b, 0.2], { size: 60 }), Y.card(1430, y, 680, 260, q.s, 150, INK, [q.b, tagOf(q.k)], { glow: [q.b, tagOf(q.k)], glow2: [q.b, tagOf(q.k) + '#2'] }), lbl(900, y + 66, q.u, GREEN, [q.b, q.h], { size: 60 }))
    })
    return e
  }
  function tagOf(k) { return '[' + k + ']' }
  out.push({ tag: E + ' | 看后面', beats: [P('「一」怎么读？看后面那个音', '{yi1}这个字，怎么读？要看，后面那个音。'), P('后面是四声，读二声：yí yàng', '后面，是第四声，就读，第二声。{w:一样}{_0.3}{w:一样}'), P('后面是别的，读四声：yì tiān', '后面，是别的声调，就读，第四声。{w:一天}{_0.3}{w:一天}', END)],
    els: branch('一', '看后面', [{ b: 1, t: '后面是四声', u: '读 二声', h: '第二声', k: '一样', s: g('yí') + ' yàng' }, { b: 2, t: '后面是别的', u: '读 四声', h: '第四声', k: '一天', s: g('yì') + ' tiān' }]) })
  out.push({ tag: E + ' | 看后面', beats: [P('「不」也一样，看后面', '{bu4}这个字，也一样，看后面。'), P('后面是四声，读二声：bú duì', '后面，是第四声，就读，第二声。{w:不对}{_0.3}{w:不对}'), P('后面是别的，读四声：bù gāo', '后面，是别的声调，就读，第四声。{w:不高}{_0.3}{w:不高}', END)],
    els: branch('不', '看后面', [{ b: 1, t: '后面是四声', u: '读 二声', h: '第二声', k: '不对', s: g('bú') + ' duì' }, { b: 2, t: '后面是别的', u: '读 四声', h: '第四声', k: '不高', s: g('bù') + ' gāo' }]) })
  out.push(Y.pairs(E + ' | 跟我读', [['w:一半', 'w:一起', '一半', '一起', g('yí') + ' bàn', g('yì') + ' qǐ']], '跟我读。'))
  out[out.length - 1].beats[0].sub = 'yí bàn，yì qǐ'
  function look(b, sub, say, L, right, han) { var q = two([P(b[0], b[1], SLOW), P(sub, say, END)], L, right, [1, '第四声'], 88); q.els.push(lbl(960, 210, han, INK, [0, 0.1], { size: 110, font: 'kai' })); q.els.forEach(function (e) { if (e.t !== 'think' && e.y === 460) e.y = 500 }); return q }
  out.push(look(['看后面，选哪一个？', '看后面，选哪一个？{_4}'], 'gòng 是四声，读 yí gòng', '后面，是第四声，就读，{w:一共}', ['yí gòng', 'yì gòng'], 0, '一共'))
  out.push(look(['再来一个，看后面', '再来一个，看后面，选哪一个？{_4}'], 'zǒu 不是四声，读 bù zǒu', '后面，不是第四声，就读，{w:不走}', ['bú zǒu', 'bù zǒu'], 1, '不走'))
  out.slice(-2).forEach(function (q) { q.els.forEach(function (e) { if (e.t === 'think') { e.from = 4; e.out = [0, '☆', 4] } }) })

  var R = [['妈妈', 'mā ' + g('ma'), '轻轻读'], ['花儿', 'huā' + g('r'), '舌头卷'], ['你好', g('ní') + ' hǎo', '前面变'], ['一样', g('yí') + ' yàng', '看后面']]
  out.push({ tag: '今天学会了', beats: [P('写的和读的，有时候不一样', '写的，和读的，有时候不一样。{w:妈妈}{_0.7}{w:花儿}{_0.7}{w:你好}{_0.7}{w:一样}', { pause: 0.3 }), P('快去练习纸上试试吧！', '快去练习纸上，试试吧！', H.UP)],
    els: [].concat.apply([], R.map(function (q, i) { var x = i % 2 ? 1340 : 580, y = i < 2 ? 260 : 550; return [Y.card(x, y, 460, 220, q[1], 120, INK, [0, 0.2 + i * 0.1], { glow: [0, '[' + q[0] + ']'] }), lbl(x + (i % 2 ? 340 : -340), y, q[2], GREEN, [0, '[' + q[0] + ']'], { size: 54, sfx: false })] })).concat([{ t: 'tape', x: 960, y: 800, s: '快去练习纸上试试吧！', size: 50, at: [1, 0.1] }]) })
  out.cover = { tag: null, els: [{ t: 'txt', x: 960, y: 115, s: '拼音 · 读熟练 · 讲解视频', size: 44, color: H.GREY, font: 'kai', at: 0 }, { t: 'txt', x: 960, y: 885, s: '写的和读的，不一样', size: 76, color: RED, font: 'kl', at: 0 }]
    .concat(R.map(function (q, i) { return Y.card(i % 2 ? 1310 : 610, i < 2 ? 330 : 640, 620, 270, q[1], 165, INK, 0) })) }
  return out
})()
if (typeof module !== 'undefined') module.exports = SCENES
