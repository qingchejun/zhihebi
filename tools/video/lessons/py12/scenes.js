/* 拼音 第 12 课 an en in un ün：收尾舌尖顶住；ian 里的 a 只张一半；yuan yin yun 直接读；un 见了 j q x y 读 ün。零件在 tools/video/pinyin.js */
var SCENES = (function () {
  var Y = typeof PINYIN !== 'undefined' ? PINYIN : require('./pinyin.js')
  var P = Y.P, INK = Y.H.INK, RED = Y.H.RED, GREEN = Y.H.GREEN, lbl = Y.H.lbl, ST = Y.ST, out = []
  var L = ['an', 'en', 'in', 'un', 'ün']
  out.push(Y.opening(L, '五个音，收尾都是 n，舌尖要顶住', '今天这五个音，读到最后，舌尖，都要顶住。', '拼音 · 认字母'))
  out.push(Y.nasal('an', { p: '看，大象过桥上岸', ps: '看，大象过桥，上岸了。', hit: '过桥', l: '嘴先张大', m: '嘴先张大，舌尖马上顶住上牙后面', ms: '嘴巴，先张大。{a1}舌尖，马上顶住，上牙后面。', a2: [2, '顶住'], mid: true, r: '大象过桥上岸' }))
  /* en 里的 e 不读「鹅」，嘴形那句不单念 */
  out.push(Y.nasal('en', { p: '看，怪兽守桥门', ps: '看，小怪兽，守着桥门。', hit: '守着', l: '嘴先半开', m: '嘴先半开，舌尖马上顶住', ms: '嘴巴，先半开。舌尖，马上顶住。', a1: [2, '半开'], a2: [2, '顶住'], r: '怪兽守桥门' }))
  out.push(Y.nasal('in', { p: '看，蜡烛靠近桥', ps: '看，蜡烛，靠近桥。', hit: '靠近', l: '先像在笑', m: '嘴先像在笑，舌尖马上顶住', ms: '嘴巴，先像在笑。{i1}舌尖，马上顶住。', a2: [2, '顶住'], r: '蜡烛靠近桥' }))
  out.push(Y.nasal('un', { p: '看，杯子滚过桥', ps: '看，杯子，滚过桥。', hit: '滚过', l: '嘴先拢圆', m: '嘴先拢圆，舌尖马上顶住', ms: '嘴巴，先拢圆。{u1}舌尖，马上顶住。', a2: [2, '顶住'], r: '杯子滚过桥' }))
  out.push(Y.nasal('ün', { p: '看，冒泡杯子运过桥', ps: '看，冒泡的杯子，运过桥。', hit: '运过', l: '先撮小圆孔', m: '嘴先撮成小圆孔，舌尖马上顶住', ms: '嘴巴，先撮成小圆孔。{ü1}舌尖，马上顶住。', a2: [2, '顶住'], r: '冒泡杯子运过桥' }))

  out.push(Y.turn('sh', 'an1', 'shan1', '自己拼一拼。'))
  out.push(Y.turn('m', 'en2', 'men2', '再来一个。'))

  /* ian：写的是 a，嘴只张一半 */
  var T1 = '[ān]', T2 = '[yān]', X = [520, 1400], RP = [[3, T2], [3, '☆#1', 0.55], [3, T2 + '#2'], [3, '☆#2', 0.55]]
  var seq = function (t) { return [[Y.on(t, -0.32), 'i', 0.2], [Y.on(t, 0.1), 'half', 0.22], [Y.on(t, 0.42), 'n', 0.3]] }
  var arc = function (x, at, dim) { return Y.S(x, 510, 120, 24, '<path class="ap" d="M8 12 Q60 4 112 12" fill="none" stroke="' + GREEN + '" stroke-width="12" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>', at, { draw: true, dur: 0.4 }) }
  out.push({ tag: '拼一拼 | ian 怎么读', beats: [
    P('an 单独读，嘴巴张大', '它单独读，嘴巴，张大。{an1}{_0.4}{an1}'),
    P('i 站在前面，嘴巴只张一半：ian', '{i1}站在前面，嘴巴，只张一半。{yan1}{_0.4}{yan1}'),
    P('写的还是 a，嘴要小一点', '写的，还是，{a1}读的时候，嘴巴小一点。'),
    P('跟我读：ian', '跟我读。{yan1}{_1.6}{yan1}{_1.6}', { pause: 0.3 })],
    els: [Y.glyph('an', X[0], 360, [0, 0.2], { scale: 0.62, glow: [0, T1] }), Y.lip('shut', [[[0, '张大'], 'a', 0.3]].concat(Y.glide('a', 'n', [[0, T1], [0, T1 + '#2']], 0.35, Y.LATE), [[[2, 0.1], 'a', 0.3]]), X[0], 655, [0, 0.3], { scale: 0.95 }),
      lbl(X[0], 830, '嘴张大', INK, [0, '张大'], { size: 50 }),
      Y.glyph('ian', X[1], 360, [1, 0.1], { scale: 0.62, glow: [1, T2], glow2: [3, T2] }), Y.lip('shut', [[[1, '[ī]'], 'i', 0.25], [[1, '一半'], 'half', 0.3]].concat(seq([1, T2]), seq([1, T2 + '#2']), [[[2, 0.1], 'half', 0.3]], [].concat.apply([], RP.map(seq))), X[1], 655, [1, 0.2], { scale: 0.95 }),
      lbl(X[1], 830, '嘴只张一半', GREEN, [1, '一半'], { size: 50, out: [3, 0] }), arc(X[0] - 107, [0, '张大']), arc(X[1] - 50, [1, '一半']),
      Y.you(3, X[1], 830, 1, 1.6), Y.you(3, X[1], 830, 2, 1.6)] })
  out.push(Y.blend3('t', 'i', 'an1', 'tian1'))
  var EYE = '<path d="M14 130 Q76 56 140 130 Q76 196 14 130Z M160 130 Q224 56 286 130 Q224 196 160 130Z" fill="#fff"' + ST + '/><circle cx="78" cy="128" r="30" fill="#7a5230"' + ST + '/><circle cx="222" cy="128" r="30" fill="#7a5230"' + ST + '/><circle cx="78" cy="128" r="13" fill="' + INK + '"/><circle cx="222" cy="128" r="13" fill="' + INK + '"/><circle cx="86" cy="118" r="7" fill="#fff"/><circle cx="230" cy="118" r="7" fill="#fff"/><path d="M24 62 Q76 22 134 58 M166 58 Q224 22 276 62" fill="none" stroke="' + INK + '" stroke-width="14" stroke-linecap="round"/>'
  out.push({ tag: '拼一拼 | yan', beats: [P('看到 yan，也是嘴只张一半：yǎn', '看到它，嘴巴，也只张一半。{yan3}{_0.4}{yan3}'), P('眼睛的眼，跟我读：yǎn', '眼睛的，眼。跟我读。{yan3}{_1.6}', { pause: 0.3 })],
    els: [Y.card(680, 430, 600, 340, 'yǎn', 240, INK, [0, 0.2], { glow: [0, '[yǎn]'], glow2: [1, '[yǎn]'] }), Y.S(1340, 430, 300, 260, EYE, [1, 0.1], { scale: 1.35 }), Y.you(1, 960, 760, 1, 1.6)] })

  /* 直接读，不拼 */
  var w2 = Y.whole2([{ k: 'yuan2', s: '一张圆桌' }, { k: 'yin1', s: '一片阴天' }, { k: 'yun2', s: '一朵白云' }])
  w2.beats[0] = P('这三个直接读，不拼：圆桌，yuán', '这三个，直接读，不拼。一张圆桌，{yuan2}{_1.5}', { pause: 0.2 })
  out.push(w2)

  /* 都写着 un */
  out.push(Y.uOrV('chun1', 'jun1', [['看，这两个，后面都写着 un', '看，这两个，后面，长得一样。'], ['前面是 ch，读 un，chūn', '前面是，{ch}就读，{un1}{chun1}'], ['前面是 j，读 ün，jūn', '前面是，{j}要读，{ün1}{jun1}'], ['见了 j q x y，就读 ün', '见了，{j}{q}{x}{y}就读，{ün1}']], ['un', 'ün'], 'un 和 ün'))

  out.push(Y.quiz([P('听一听，是哪一个？', '听一听，是哪一个？{en1}{_0.5}{en1}{_3}', { rate: '-8%' }), P('嘴先半开，是 en', '嘴巴，先半开，是，{en1}', { pause: 0.4 })], ['an', 'en', 'in'], 1, [1, '[ēn]']))
  out.push(Y.quiz([P('找一找，哪一个里面藏着 ün？', '找一找，哪一个里面，藏着，{ün1}{_3}', { rate: '-8%' }), P('前面是 q，读 ün：qún', '前面是，{q}是它。{qun2}', { pause: 0.4 })], ['lún', 'chún', 'qún'], 2, [1, '[qún]'], 140))
  var tree = function (x, y, z, c) { return '<g transform="translate(' + x + ',' + y + ') scale(' + z + ')"><rect x="-13" y="150" width="26" height="60" fill="#8a5a2b"' + ST + '/><path d="M0 0 L58 78 H34 L78 150 H-78 L-34 78 H-58Z" fill="' + c + '"' + ST + '/></g>' }
  var WOOD = '<path d="M20 372 Q240 330 460 372" fill="none" stroke="#7cbf7a" stroke-width="16" stroke-linecap="round"/>' + tree(150, 60, 1.05, '#5a9e5a') + tree(336, 50, 1.1, '#5a9e5a') + tree(70, 160, 0.95, '#7cbf7a') + tree(242, 130, 1.15, '#7cbf7a') + tree(412, 160, 0.95, '#7cbf7a')
  out.push(Y.word(['sen1', 'lin2'], '森林', WOOD))

  out.push(Y.ending(L, '五个音，再读一遍', '五个音，再读一遍。'))
  out.cover = Y.cover(L, '拼音 · 认字母 · 讲解视频', '舌尖顶住 · 直接读')
  return out
})()
if (typeof module !== 'undefined') module.exports = SCENES
