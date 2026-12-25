/* 拼音 第 2 课 b p m f：b p m f，两拼「一碰就响」，b 和 p。零件在 tools/video/pinyin.js */
var SCENES = (function () {
  var Y = typeof PINYIN !== 'undefined' ? PINYIN : require('./pinyin.js')
  var P = Y.P, H = Y.H, INK = H.INK, lbl = H.lbl, out = []
  var L = ['b', 'p', 'm', 'f']
  out.push(Y.opening(L, '今天，我们认识四个字母', '今天，我们来认识，四个字母。', '拼音 · 认字母'))
  out.push(Y.letter('b', { p: '看，竖起大拇指', ps: '看，竖起大拇指，拳头在右边。', l: '嘴唇闭紧，一下子张开', m: '嘴唇闭紧，一下子张开', ms: '嘴唇闭紧，一下子张开。{b}{_0.4}{b}', mo: ['shut', 'pop'], paper: false,
    w: '两笔：先写一竖，再写右半圆', wl: '两笔', wk: [[4, '一竖'], [4, '右半圆']], r: '右下半圆' }))
  out.push(Y.letter('p', { p: '看，一面小圆旗', ps: '看，一面小圆旗，往右飘。', l: '喷出一股气', m: '嘴唇闭紧，再喷出一股气', ms: '嘴唇闭紧，再喷出一股气。{p}{_0.4}{p}', mo: ['shut', 'puff'], paper: true,
    w: '两笔：竖要往下伸，再写右半圆', wl: '两笔', wk: [[4, '竖要'], [4, '右半圆']], r: '右上半圆' }))
  out.push(Y.letter('m', { p: '看，两座拱桥', ps: '看，两座拱桥，连在一起。', l: '嘴唇闭着，鼻子出声', m: '嘴唇闭着，声音从鼻子出来', ms: '嘴唇闭着，声音从鼻子里出来。{m}{_0.4}{m}', mo: ['hum'],
    w: '三笔：一竖，一座桥，再一座桥', wl: '三笔', wk: [[4, '一竖'], [4, '一座桥'], [4, '一座桥#2']], r: '两座拱桥' }))
  out.push(Y.letter('f', { p: '看，一盏路灯，弯着头', ps: '看，一盏路灯，弯着头。', l: '上牙碰下嘴唇，吹气', m: '上牙轻轻碰下嘴唇，吹气', ms: '上牙，轻轻碰下嘴唇，吹气。{f}{_0.4}{f}', mo: ['bite'],
    w: '两笔：先写弯头竖，再写短横', wl: '两笔', wk: [[4, '弯头'], [4, '短横']], r: '弯头路灯' }))

  /* 拼一拼：先看一个怎么拼 */
  var one = { tag: '拼一拼', beats: [P('b 和 à，碰一碰', '{b}和{a4}，碰一碰，{ba4}！'), P('前面轻，后面响，一碰就响', '前面轻，后面响，一碰就响。{ba4}'), P('跟我读：bà', '跟我读。{ba4}{_1.6}{ba4}{_1.6}', { pause: 0.3 })],
    els: Y.meet('b', 'a4', 'ba4', [0, '碰一碰'], [0, '[bà]']) }
  one.els[0].glow = [0, '[b]']; one.els[1].glow = [0, '[à]']
  one.els[3].glow2 = [1, '[bà]']
  one.els.push(Y.you(2, 960, 790, 1, 1.6), Y.you(2, 960, 790, 2, 1.6))
  out.push(one)
  out.push(Y.turn('p', 'a2', 'pa2', '自己拼一拼。'))
  out.push(Y.turn('m', 'i3', 'mi3', '再来一个。'))
  out.push(Y.turn('f', 'u2', 'fu2', '还有一个。'))

  /* 别弄混 */
  out.push({ tag: '别弄混 | b 和 p', beats: [P('拿一张小纸条，放在嘴巴前面', '拿一张小纸条，放在嘴巴前面。'), P('读 b，纸条不动', '读，{b}{_0.3}{b}纸条不动。'), P('读 p，纸条飘起来', '读，{p}{_0.3}{p}纸条，飘起来了。'), P('半圆在下面，是 b；在上面，是 p', '半圆在下面，是，{b}半圆在上面，是，{p}'), P('跟我读：b，p', '跟我读。{b}{_1.5}{p}{_1.5}', { pause: 0.3 })],
    els: [Y.glyph('b', 420, 480, [0, 0.2], { scale: 0.85, glow: [1, '[b]'], glow2: [3, '[b]'] }), Y.glyph('p', 1240, 480, [0, 0.5], { scale: 0.85, glow: [2, '[p]'], glow2: [3, '[p]'] }),
      Y.strip(760, 480, false, [0, '小纸条'], { scale: 1.25 }), Y.strip(1620, 480, false, [0, '小纸条', 0.2], { scale: 1.25, out: [2, '[p]'], outDur: 0.08 }), Y.strip(1620, 480, true, [2, '[p]'], { scale: 1.25, glow: [2, '[p]#2'] }),
      lbl(420, 800, '右下半圆', INK, [3, '下面'], { size: 54 }), lbl(1240, 800, '右上半圆', INK, [3, '上面'], { size: 54 }), Y.you(4, 830, 800, 1, 1.5), Y.you(4, 830, 800, 2, 1.5)] })

  /* 考考你 */
  out.push(Y.look('f', { sub: '弯头路灯，f', say: '弯头路灯，{f}' }))
  out.push(Y.quiz([P('听一听，是哪一个？', '听一听，是哪一个？{pa4}{_0.5}{pa4}{_3}', { rate: '-8%' }), P('有一股气，是 pà', '有一股气，是，{pa4}', { pause: 0.4 })], ['bà', 'mà', 'pà'], 2, [1, '[pà]']))
  /* 读一个词：木马 */
  var ST = Y.ST
  var HORSE = '<path d="M40 330 Q240 410 440 330" fill="none" stroke="#8a5a2b" stroke-width="20" stroke-linecap="round"/><path d="M150 230 L120 348 M330 230 L360 348" stroke="#a8703a" stroke-width="24" stroke-linecap="round"/>' +
    '<path d="M110 150 Q90 190 70 240" fill="none" stroke="#8a5a2b" stroke-width="20" stroke-linecap="round"/><path d="M110 160 Q200 190 290 160 L330 60 Q340 24 372 20 L380 44 Q440 70 446 104 Q440 128 414 122 L376 116 Q372 170 366 210 Q340 250 240 250 Q130 250 110 210 Z" fill="#d9a066"' + ST + '/>' +
    '<path d="M330 60 Q306 90 296 158" fill="none" stroke="#8a5a2b" stroke-width="18" stroke-linecap="round"/><circle cx="384" cy="70" r="7" fill="' + INK + '"/><path d="M186 176 Q226 196 262 172 L258 214 Q224 226 192 214 Z" fill="#d9443a"' + ST + '/>'
  out.push({ tag: '考考你', beats: [P('读一读，它是什么？', '读一读，它是什么？{_3}', { rate: '-8%' }), P('mù mǎ，木马！', '{mu4}{ma3}{_0.3}木马！', { pause: 0.5 })],
    els: [Y.card(680, 400, 400, 300, 'mù', 200, INK, [0, 0.2], { glow: [1, '[mù]'] }), Y.card(1240, 400, 400, 300, 'mǎ', 200, INK, [0, 0.35], { glow: [1, '[mǎ]'] }), Y.think(0, 3), Y.S(960, 730, 480, 400, HORSE, [1, '木马'], { scale: 0.7, sfx: 'ding' })] })

  out.push(Y.ending(L, '四个字母，再读一遍', '四个字母，再读一遍。'))
  out.cover = Y.cover(L, '拼音 · 认字母 · 讲解视频', '看样子 · 学嘴形 · 拼一拼')
  return out
})()
if (typeof module !== 'undefined') module.exports = SCENES
