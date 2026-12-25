/* 拼音 第 20 课 两拼三拼直接读：出声拼 → 看着弧线心里拼 → 看一眼就读；三个音的，中间的音不能丢。讲方法第一条，零件在 tools/video/pinyin.js「讲方法」一节 */
var SCENES = (function () {
  var Y = typeof PINYIN !== 'undefined' ? PINYIN : require('./pinyin.js')
  var P = Y.P, S = Y.S, H = Y.H, INK = H.INK, RED = H.RED, GREEN = H.GREEN, lbl = H.lbl, ST = Y.ST, D = Y.DRAW, SLOW = { rate: '-8%' }, END = { pause: 0.4 }, out = []
  var A = '心里拼', B = '看一眼就读', C = '三个音的', E = '中间的音不能丢'
  function txt(x, y, s, size) { return '<text x="' + x + '" y="' + y + '" font-family="PK" font-size="' + size + '" text-anchor="middle" fill="' + INK + '">' + s + '</text>' }
  var SNAIL = '<path d="M40 236 Q30 190 76 196 H250 Q296 196 304 150 L300 110 Q306 84 336 92 Q366 102 360 140 Q352 236 268 240 H60Z" fill="#f6d9a8"' + ST + '/><path d="M318 94L306 48M344 96L356 50" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/><circle cx="305" cy="44" r="9" fill="' + INK + '"/><circle cx="357" cy="46" r="9" fill="' + INK + '"/><path d="M326 142q12 10 22 0" fill="none"' + ST + '/><circle cx="168" cy="130" r="88" fill="#d98f6a"' + ST + '/><path d="M168 130q-8-22 16-22t30 34t-46 38t-52-54t62-52" fill="none" stroke="#8a5a2b" stroke-width="9" stroke-linecap="round"/>'
  var PETAL = [0, 60, 120, 180, 240, 300].map(function (a) { return '<ellipse cx="200" cy="58" rx="34" ry="44" fill="#e5727a"' + ST + ' transform="rotate(' + a + ' 200 112)"/>' }).join('')
  var FLOWER = '<path d="M200 160V280" stroke="' + INK + '" stroke-width="20" stroke-linecap="round"/><path d="M200 160V280" stroke="#5a9e5a" stroke-width="10" stroke-linecap="round"/><path d="M204 264Q240 206 304 222Q280 276 204 270Z M196 272Q164 220 98 232Q120 282 196 278Z" fill="#7cbf7a"' + ST + '/>' + PETAL + '<circle cx="200" cy="112" r="28" fill="#f2b632"' + ST + '/>'
  var LAUGH = '<circle cx="200" cy="140" r="122" fill="#ffd95e"' + ST + '/><path d="M118 124q24-34 48 0M234 124q24-34 48 0" fill="none"' + ST + '/><path d="M124 164H276Q268 240 200 240Q132 240 124 164Z" fill="#7c2f2b"' + ST + '/><path d="M156 224Q200 190 244 224Q200 254 156 224Z" fill="#f2959b"/>'

  /* 开场：三张音节卡，从一个一个亮到一下全亮 */
  out.push({ tag: null, beats: [P('小朋友，你好！', '小朋友，你好！', H.UP), P('看到拼音，怎么一眼就读出来？', '看到拼音，怎么，一眼就读出来呢？')],
    els: [{ t: 'txt', x: 960, y: 150, s: '拼音 · 读熟练', size: 44, color: H.GREY, font: 'kai', at: 0, anim: 'fade' }].concat(['mao1', 'he2', 'hua1'].map(function (k, i) { return Y.card(420 + i * 540, 480, 460, 340, Y.midCol(k), 210, INK, [0, 0.2 + i * 0.2], { glow: [1, 1.2 + i * 0.35] }) })) })

  /* 心里拼 */
  out.push({ tag: A + ' | 先出声拼', beats: [P('先看这个音，拼一拼：m，ǎ，mǎ', '先看这个音，拼一拼。{m}{a3}{_0.3}{ma3}'), P('拼对了！就是有点慢', '拼对了。就是，有点慢。', END)],
    els: (function () { var e = Y.meet('m', 'a3', 'ma3', [0, '[mǎ]', -0.5], [0, '[mǎ]']); e[0].glow = [0, '[m]']; e[1].glow = [0, '[ǎ]']; e.forEach(function (q) { q.y -= 60 }); return e.concat([S(700, 745, 400, 280, SNAIL, [1, 0.2], { scale: 0.75, track: [[[1, 0.3], 420, 0, 3]] })]) })() })
  out.push({ tag: A + ' | 看着弧线', beats: [P('嘴巴闭上，看着弧线，心里拼', '嘴巴闭上，看着弧线，在心里拼。{_1.5}'), P('嘴里只说一个音：mǎ', '嘴里，只说一个音。{ma3}{_0.4}{ma3}', END)],
    els: Y.arcCard(['m', 'ǎ'], 1370, 420, 230, [0, 0.2], [[0, '看着弧线', 0.2], [0, '心里拼', 0.3]], { out: [1, '[mǎ]'] }).concat([
      Y.card(1370, 420, 620, 380, Y.midCol('ma3'), 260, INK, [1, '[mǎ]'], { glow: [1, '[mǎ]'], glow2: [1, '[mǎ]#2'] }),
      S(400, 610, 400, 300, Y.face(false), [0, 0.1], { scale: 1.15, out: [1, '[mǎ]', -0.05], outDur: 0.05, pileOk: true }), S(400, 610, 400, 300, Y.face(true), [1, '[mǎ]', -0.05], { scale: 1.15, anim: 'none', sfx: false, pileOk: true }),
      Y.bubble(true, 700, 300, txt(180, 160, 'm', 110) + '<path d="M184 180Q236 214 292 180" fill="none" stroke="' + GREEN + '" stroke-width="9" stroke-linecap="round"/>' + txt(296, 160, 'ǎ', 110), [0, '心里拼'], { out: [1, '[mǎ]', -0.05], outDur: 0.05 }), Y.bubble(false, 700, 320, txt(248, 160, 'mǎ', 130), [1, '[mǎ]'], { glow: [1, '[mǎ]#2'] })]) })
  out.push(Y.arcTurn(A + ' | 轮到你', ['t', 'ǔ'], 'tu3', '你来试试，在心里拼。', '你来试试，心里拼，嘴里说一个音', 3))
  out.push(Y.arcTurn(A + ' | 轮到你', ['g', 'ǒu'], 'gou3', '再来一个，在心里拼。', '再来一个，心里拼', 3))

  /* 看一眼就读：小框一个一个挪是慢的，大框一下框住整个音 */
  ;(function () {
    var fr = function (w, h, col) { return '<rect x="8" y="8" width="' + (w - 16) + '" height="' + (h - 16) + '" rx="34" fill="none" stroke="' + col + '" stroke-width="14"/>' }
    out.push({ tag: B + ' | 一眼看完', beats: [P('弧线没有了，怎么读？', '现在，弧线没有了，怎么读？'), P('不要一个字母、一个字母地看', '不要，一个字母，一个字母地看。'), P('一眼看完整个音，直接读：māo', '一眼，看完整个音，直接读。{mao1}{_0.4}{mao1}', END)],
      els: Y.arcCard(['m', 'āo'], 960, 430, 240, [0, 0.1], null, { out: [0, '没有了'] }).concat([
        Y.card(960, 430, 820, 440, Y.midCol('mao1'), 340, INK, [0, '没有了'], { glow: [2, '[māo]'], glow2: [2, '[māo]#2'] }),
        S(770, 440, 300, 350, fr(300, 350, RED), [1, 0.2], { out: [1, '字母'], outDur: 0.08, sfx: false, pileOk: true }), S(1006, 440, 216, 350, fr(216, 350, RED), [1, '字母'], { out: [1, '字母#2'], outDur: 0.08, sfx: false, pileOk: true }), S(1200, 440, 216, 350, fr(216, 350, RED), [1, '字母#2'], { out: [2, 0], sfx: false, pileOk: true }),
        S(960, 430, 900, 520, fr(900, 520, GREEN), [2, '看完'], { sfx: 'ding', pileOk: true }),
        S(960, 805, 200, 110, '<path d="M8 55Q100 -28 192 55Q100 138 8 55Z" fill="#fffdf6"' + ST + '/><circle cx="100" cy="55" r="34" fill="#8a5a2b"' + ST + '/><circle cx="100" cy="55" r="14" fill="' + INK + '"/><circle cx="110" cy="44" r="7" fill="#fff"/>', [2, 0], { sfx: false })]) })
  })()
  out.push(Y.flash(B + ' | 看一眼，盖住', ['he2', 'bai2', 'fei1', 'men2'], { beats: [P('玩个游戏：看一眼，盖住，读出来', '我们玩个游戏。看一眼，就盖住，你来读出来。')], els: [Y.card(960, 420, 620, 380, 'mǎ', 260, INK, [0, 0.3], { out: [1, 0], outDur: 0.1 }), Y.lid([0, '就盖住'], [1, 0])] }))

  /* 三个音的 */
  out.push({ tag: C + ' | 也在心里拼', beats: [P('三个音的，也看着弧线，心里拼', '三个音的，也一样。看着弧线，在心里拼。{_1.5}'), P('嘴里只说一个音：huā', '嘴里，只说一个音。{hua1}{_0.4}{hua1}', END)],
    els: Y.arcCard(['h', 'u', 'ā'], 960, 380, 230, [0, 0.2], [[0, '看着弧线', 0.1], [0, '☆']], { out: [1, '[huā]'] }).concat([Y.card(960, 380, 720, 380, Y.midCol('hua1'), 250, INK, [1, '[huā]'], { glow: [1, '[huā]'], glow2: [1, '[huā]#2'] }), S(960, 730, 400, 290, FLOWER, [1, '[huā]', 0.2], { scale: 0.85, sfx: 'ding' })]) })
  out.push(Y.arcTurn(C + ' | 轮到你', ['x', 'i', 'ǎo'], 'xiao3', '你来试试，在心里拼。', '你来试试，心里拼，嘴里说一个音', 3))

  /* 中间的音不能丢 */
  out.push({ tag: E, beats: [P('看得太快，中间的音容易丢', '看得太快，中间的音，容易丢。'), P('丢了 u，huā 就成了 hā', '丢了，{u1}小花的，{hua1}就成了，哈哈笑的，{ha1}'), P('看的时候，找一找：中间有没有 i、u', '看的时候，找一找，中间，有没有，{i1}有没有，{u1}', END)],
    els: [Y.card(540, 370, 620, 340, Y.midCol('hua1'), 230, INK, [0, 0.2], { glow: [1, '[huā]'] }), Y.S(535, 462, 140, 30, '<path class="ap" d="M10 10Q70 26 130 10" fill="none" stroke="' + GREEN + '" stroke-width="14" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>', [0, '中间的音'], { draw: true, dur: 0.4, sfx: false, pileOk: true }),
      Y.card(1380, 370, 620, 340, Y.midCol('ha1'), 230, INK, [1, '就成了'], { glow: [1, '[hā]'] }), S(540, 690, 400, 290, FLOWER, [1, '小花'], { scale: 0.85, out: [2, 0] }), S(1380, 690, 400, 280, LAUGH, [1, '哈哈笑'], { scale: 0.85, sfx: 'ding', out: [2, 0] }),
      Y.card(820, 690, 220, 230, 'i', 170, GREEN, [2, '[ī]']), Y.card(1100, 690, 220, 230, 'u', 170, GREEN, [2, '[ū]'])] })
  out.push(Y.pairs(E + ' | 跟我读', [['niao3', 'nao3', '鸟', '脑'], ['lian3', 'lan3', '脸', '懒']], '一对一对，跟我读。', 'mid'))

  /* 考考你 */
  out.push(Y.quiz([P('听一听，是哪一个？', '听一听，是哪一个？{tiao2}{_0.5}{tiao2}{_3}', SLOW), P('中间有 i，是 tiáo，面条的条', '中间，有，{i1}是，{tiao2}面条的条。', END)], ['táo', 'tái', 'tiáo'], 2, [1, '[tiáo]'], 150))
  out.push(Y.flash('考考你 | 看一眼，盖住', ['jia1', 'duo3', 'kuai4'], null))
  out.push(Y.word(['shui3', 'bei1'], '水杯', '<g transform="translate(40,40)">' + D.cup + '</g>'))
  out.push(Y.word(['xiao3', 'tu4'], '小兔', '<g transform="translate(40,40)">' + D.rabbit + '</g>'))

  /* 收尾：一级一级往上走 */
  var STEP = [['看着弧线', '心里拼', INK], ['看一眼', '直接读', GREEN]]
  out.push({ tag: '今天学会了', beats: [P('先在心里拼，再看一眼就读', '先看着弧线，在心里拼。再看一眼，直接读。', END), P('每天读几个，越读越快', '每天读几个，越读越快。'), P('快去练习纸上试试吧！', '快去练习纸上，试试吧！', H.UP)],
    els: Y.arcCard(['m', 'ǎ'], 500, 380, 200, [0, 0.2], [[0, '弧线']], {}).concat([Y.card(1420, 380, 560, 350, Y.midCol('ma3'), 230, INK, [0, '再看一眼'], { glow: [0, '直接读'] }), S(960, 380, 160, 90, '<path d="M8 45H136M96 10L142 45L96 80" fill="none" stroke="' + INK + '" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>', [0, '再看一眼'], { sfx: false }),
      lbl(500, 640, '心里拼', INK, [0, '心里拼'], { size: 76 }), lbl(1420, 640, '看一眼就读', GREEN, [0, '直接读'], { size: 76 }), { t: 'tape', x: 960, y: 830, s: '快去练习纸上试试吧！', size: 50, at: [2, 0.1] }]) })
  out.cover = { tag: null, els: [{ t: 'txt', x: 960, y: 115, s: '拼音 · 读熟练 · 讲解视频', size: 44, color: H.GREY, font: 'kai', at: 0 }, { t: 'txt', x: 960, y: 880, s: '两拼三拼，看一眼就读', size: 76, color: RED, font: 'kl', at: 0 },
    Y.card(960, 460, 1000, 500, Y.midCol('hua1'), 400, INK, 0), S(960, 460, 1090, 590, '<rect x="9" y="9" width="1072" height="572" rx="44" fill="none" stroke="' + GREEN + '" stroke-width="16"/>', 0, { pileOk: true })] }
  return out
})()
if (typeof module !== 'undefined') module.exports = SCENES
