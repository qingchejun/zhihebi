/* 拼音 第 2 课 d t n l：两拼，b 和 d（两只手比一比）。零件在 tools/video/pinyin.js */
var SCENES = (function () {
  var Y = typeof PINYIN !== 'undefined' ? PINYIN : require('./pinyin.js')
  var P = Y.P, INK = Y.H.INK, lbl = Y.H.lbl, ST = Y.ST, out = []
  var L = ['d', 't', 'n', 'l']
  out.push(Y.opening(L, '今天，我们认识四个字母', '今天，我们来认识，四个字母。', '拼音 · 认字母'))
  out.push(Y.letter('d', { p: '看，右手竖起大拇指', ps: '看，右手，竖起大拇指。', l: '舌尖顶住，一下子放开', m: '舌尖顶住上牙后面，一下子放开', ms: '舌尖，顶住上牙后面，一下子放开。{d}{_0.4}{d}', mo: ['tip', 'drop'], paper: false,
    w: '两笔：先写左半圆，再写一竖', wl: '两笔', wk: [[4, '左半圆'], [4, '一竖']], r: '左下半圆' }))
  out.push(Y.letter('t', { p: '看，小人挑着扁担', ps: '看，小人，挑着扁担。', l: '舌尖顶住，喷出一股气', m: '舌尖顶住，再喷出一股气', ms: '舌尖顶住，再喷出一股气。{t}{_0.4}{t}', mo: ['tip', 'dropair'], paper: true,
    w: '两笔：先写竖右弯，再写短横', wl: '两笔', wk: [[4, '竖右弯'], [4, '短横']], r: '十字带钩' }))
  out.push(Y.letter('n', { p: '看，一座拱桥', ps: '看，一座拱桥。', l: '舌尖顶住，鼻子出声', m: '舌尖顶住不放，声音从鼻子出来', ms: '舌尖顶住，不放开，声音从鼻子里出来。{n}{_0.4}{n}', mo: ['nose'],
    w: '两笔：先写一竖，再写一座桥', wl: '两笔', wk: [[4, '一竖'], [4, '一座桥']], r: '一座拱桥' }))
  out.push(Y.letter('l', { p: '看，一根小棍', ps: '看，一根小棍。', l: '舌尖顶住，两边出声', m: '舌尖顶住，声音从舌头两边出来', ms: '舌尖顶住，声音，从舌头两边出来。{l}{_0.4}{l}', mo: ['sides'],
    w: '一笔：从上到下，写一竖', wl: '一笔', wk: [[4, '一竖']], r: '一根小棍' }))

  /* 拼一拼 */
  var one = { tag: '拼一拼', beats: [P('d 和 ǎ，碰一碰', '{d}和{a3}，碰一碰，{da3}！'), P('前面轻，后面响，一碰就响', '前面轻，后面响，一碰就响。{da3}'), P('跟我读：dǎ', '跟我读。{da3}{_1.6}{da3}{_1.6}', { pause: 0.3 })],
    els: Y.meet('d', 'a3', 'da3', [0, '碰一碰'], [0, '[dǎ]']) }
  one.els[0].glow = [0, '[d]']; one.els[1].glow = [0, '[ǎ]']
  one.els[3].glow2 = [1, '[dǎ]']
  one.els.push(Y.you(2, 960, 790, 1, 1.6), Y.you(2, 960, 790, 2, 1.6))
  out.push(one)
  out.push(Y.turn('t', 'u3', 'tu3', '自己拼一拼。'))
  out.push(Y.turn('n', 'i2', 'ni2', '再来一个。'))
  out.push(Y.turn('l', 'ü4', 'lü4', '还有一个。'))

  /* 别弄混：两只手比一比 */
  out.push({ tag: '别弄混 | b 和 d', beats: [P('伸出两只手，都竖起大拇指', '伸出两只手，都竖起大拇指。'), P('左手是 b，圆肚子在右边', '左手，是，{b}圆肚子，在右边。'), P('右手是 d，圆肚子在左边', '右手，是，{d}圆肚子，在左边。'), P('分不清的时候，就伸手比一比', '分不清的时候，就伸出手，比一比。'), P('跟我读：b，d', '跟我读。{b}{_1.5}{d}{_1.5}', { pause: 0.3 })],
    els: [Y.pic('b', 560, 480, [0, 0.2], { scale: 0.95, dim: [1, '[b]'], glow: [3, '伸出手'] }), Y.pic('d', 1360, 480, [0, 0.45], { scale: 0.95, dim: [2, '[d]'], glow: [3, '伸出手'] }),
      Y.glyph('b', 560, 480, [1, '[b]'], { scale: 0.95, glow: [1, '[b]'], glow2: [4, '[b]'] }), Y.glyph('d', 1360, 480, [2, '[d]'], { scale: 0.95, glow: [2, '[d]'], glow2: [4, '[d]'] }),
      lbl(560, 800, '左手　肚子在右', INK, [1, '圆肚子'], { size: 54 }), lbl(1360, 800, '右手　肚子在左', INK, [2, '圆肚子'], { size: 54 }), Y.you(4, 960, 800, 1, 1.5), Y.you(4, 960, 800, 2, 1.5)] })

  /* 考考你 */
  out.push(Y.look('n', { sub: '一座拱桥，n', say: '一座拱桥，{n}' }))
  out.push(Y.quiz([P('听一听，是哪一个？', '听一听，是哪一个？{d}{_0.5}{d}{_3}', { rate: '-8%' }), P('圆肚子在左边，是 d', '圆肚子在左边，是，{d}', { pause: 0.4 })], ['b', 'd', 'p'], 1, [1, '[d]']))
  out.push(Y.quiz([P('听一听，是哪一个？', '听一听，是哪一个？{ta4}{_0.5}{ta4}{_3}', { rate: '-8%' }), P('有一股气，是 tà', '有一股气，是，{ta4}', { pause: 0.4 })], ['dà', 'là', 'tà'], 2, [1, '[tà]']))
  var BOY = '<path d="M140 396 Q140 290 240 290 Q340 290 340 396Z" fill="#5b8fd0"' + ST + '/><circle cx="132" cy="190" r="24" fill="#f6c9a0"' + ST + '/><circle cx="348" cy="190" r="24" fill="#f6c9a0"' + ST + '/><circle cx="240" cy="180" r="108" fill="#f6c9a0"' + ST + '/>' +
    '<path d="M130 170 Q120 62 240 60 Q360 62 350 170 Q320 116 262 112 Q250 128 236 112 Q160 116 130 170Z" fill="#4a3a30"' + ST + '/><path d="M240 62 Q236 30 262 26" fill="none" stroke="#4a3a30" stroke-width="12" stroke-linecap="round"/><circle cx="200" cy="186" r="9" fill="' + INK + '"/><circle cx="280" cy="186" r="9" fill="' + INK + '"/><path d="M206 226 Q240 262 274 226Z" fill="#7c2f2b"' + ST + '/><circle cx="170" cy="216" r="14" fill="#f0a08c"/><circle cx="310" cy="216" r="14" fill="#f0a08c"/>'
  out.push(Y.word(['di4', 'di0'], '弟弟', BOY, '{w:弟弟}'))

  out.push(Y.ending(L, '四个字母，再读一遍', '四个字母，再读一遍。'))
  out.cover = Y.cover(L, '拼音 · 认字母 · 讲解视频', '看样子 · 学嘴形 · 拼一拼')
  return out
})()
if (typeof module !== 'undefined') module.exports = SCENES
