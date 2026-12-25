/* 拼音 第 6 课 z c s：zi ci si 直接读（whole1～3），z 和 c（小纸条）。零件在 tools/video/pinyin.js */
var SCENES = (function () {
  var Y = typeof PINYIN !== 'undefined' ? PINYIN : require('./pinyin.js')
  var P = Y.P, INK = Y.H.INK, RED = Y.H.RED, lbl = Y.H.lbl, ST = Y.ST, out = []
  var L = ['z', 'c', 's'], WH = ['zi', 'ci', 'si']
  out.push(Y.opening(L, '今天，我们认识三个字母', '今天，我们来认识，三个字母。', '拼音 · 认字母'))
  out.push(Y.letter('z', { p: '看，一条小路，拐两个弯', ps: '看，一条小路，拐两个弯。', l: '舌尖平平的，顶住再放开', m: '舌尖平平的，顶住牙齿背后，放开', ms: '舌尖平平的，顶住牙齿背后，再放开。{z}{_0.4}{z}', mo: ['flat', 'flatopen'], paper: false,
    w: '一笔：一横，一斜，再一横', wl: '一笔', wk: [[4, '一横']], r: '拐弯小路' }))
  out.push(Y.letter('c', { p: '看，一弯月牙', ps: '看，一弯月牙。', l: '舌尖平平的，喷出一股气', m: '舌尖一样平平的，喷出一股气', ms: '舌尖，一样平平的，再喷出一股气。{c}{_0.4}{c}', mo: ['flat', 'flatair'], paper: true,
    w: '一笔：写一个左半圆', wl: '一笔', wk: [[4, '左半圆']], r: '弯弯月牙' }))
  out.push(Y.letter('s', { p: '看，一条丝带飘起来', ps: '看，一条丝带，飘起来。', l: '气从牙缝里慢慢出来', m: '舌尖平平的，气慢慢出来', ms: '舌尖平平的，气，慢慢出来。{s}{_0.4}{s}', mo: ['flathiss'],
    w: '一笔：拐两个弯', wl: '一笔', wk: [[4, '拐']], r: '飘飘丝带' }))

  /* 直接读，不拼 */
  out.push(Y.whole1('z', 'i', 'zi1', WH))
  out.push(Y.whole2([{ k: 'zi4', s: '写字的字' }, { k: 'ci4', s: '花上有刺' }, { k: 'si4', s: '四个手指' }]))
  out.push(Y.whole3(['zi3', 'ci4', 'si1']))
  /* 拼一拼 */
  out.push(Y.turn('z', 'u2', 'zu2', '别的音，还是要拼。'))
  out.push(Y.turn('c', 'a1', 'ca1', '再来一个。'))
  out.push(Y.turn3('z', 'u', 'o4', 'zuo4', '三个音，点三下。'))

  /* 别弄混 */
  out.push({ tag: '别弄混 | z 和 c', beats: [P('拿一张小纸条，放在嘴巴前面', '拿一张小纸条，放在嘴巴前面。'), P('读 z，纸条不动', '读，{z}{_0.3}{z}纸条不动。'), P('读 c，纸条飘起来', '读，{c}{_0.3}{c}纸条，飘起来了。'), P('跟我读：z，c', '跟我读。{z}{_1.5}{c}{_1.5}', { pause: 0.3 })],
    els: [Y.glyph('z', 420, 440, [0, 0.2], { scale: 0.85, glow: [1, '[z]'], glow2: [3, '[z]'] }), Y.glyph('c', 1240, 440, [0, 0.5], { scale: 0.85, glow: [2, '[c]'], glow2: [3, '[c]'] }),
      Y.strip(760, 480, false, [0, '小纸条'], { scale: 1.25 }), Y.strip(1620, 480, false, [0, '小纸条', 0.2], { scale: 1.25, out: [2, '[c]'], outDur: 0.08 }), Y.strip(1620, 480, true, [2, '[c]'], { scale: 1.25, glow: [2, '[c]#2'] }),
      lbl(420, 740, '没有气', INK, [1, '纸条'], { size: 58 }), lbl(1240, 740, '有一股气', INK, [2, '纸条'], { size: 58 }), Y.you(3, 830, 800, 1, 1.5), Y.you(3, 830, 800, 2, 1.5)] })

  /* 考考你 */
  out.push(Y.look('s', { sub: '飘飘丝带，s', say: '飘飘丝带，{s}' }))
  out.push(Y.quiz([P('听一听，是哪一个？', '听一听，是哪一个？{cu1}{_0.5}{cu1}{_3}', { rate: '-8%' }), P('有一股气，是 cū', '有一股气，是，{cu1}', { pause: 0.4 })], ['cū', 'zū', 'sū'], 0, [1, '[cū]']))
  out.push(Y.quiz([P('找一找，哪一个直接读，不拼？', '找一找，哪一个，直接读，不拼？{_3}', { rate: '-8%' }), P('是 zǐ，不拆开', '是，{zi3}不拆开。', { pause: 0.4 })], ['zá', 'zǐ', 'zǔ'], 1, [1, '[zǐ]']))
  var EAR = function (x, r) { return '<g transform="translate(' + x + ',150) rotate(' + r + ')"><path d="M0 20 Q-40 -40 -26 -108 Q0 -150 26 -108 Q40 -40 0 20Z" fill="#fffdf6"' + ST + '/><path d="M0 -8 Q-18 -52 -10 -94 Q0 -112 10 -94 Q18 -52 0 -8Z" fill="#f5a3b5"/></g>' }
  var RABBIT = '<circle cx="342" cy="352" r="26" fill="#fffdf6"' + ST + '/><path d="M150 392 Q134 262 240 256 Q346 262 330 392Z" fill="#fffdf6"' + ST + '/>' + EAR(196, -8) + EAR(284, 8) + '<ellipse cx="240" cy="206" rx="98" ry="84" fill="#fffdf6"' + ST + '/><circle cx="204" cy="194" r="10" fill="' + INK + '"/><circle cx="276" cy="194" r="10" fill="' + INK + '"/><path d="M230 218H250L240 230Z" fill="#e5727a"' + ST + '/><path d="M240 230v10q-10 14-22 6M240 240q10 14 22 6" fill="none"' + ST + '/><circle cx="176" cy="226" r="14" fill="#f8c4cc"/><circle cx="304" cy="226" r="14" fill="#f8c4cc"/><ellipse cx="198" cy="386" rx="34" ry="16" fill="#fffdf6"' + ST + '/><ellipse cx="282" cy="386" rx="34" ry="16" fill="#fffdf6"' + ST + '/><path d="M206 330 L262 306 L250 344Z" fill="#f29a4a"' + ST + '/><path d="M262 306q10-26 26-22M262 306q20-10 32 2" fill="none" stroke="#5a9e5a" stroke-width="8" stroke-linecap="round"/>'
  out.push(Y.word(['tu4', 'zi0'], '兔子', RABBIT, '{w:兔子}'))

  out.push(Y.ending(L, '三个字母，再读一遍', '三个字母，再读一遍。'))
  out.cover = Y.cover(L, '拼音 · 认字母 · 讲解视频', '看样子 · 学嘴形 · 直接读')
  return out
})()
if (typeof module !== 'undefined') module.exports = SCENES
