/* 拼音 第 3 课 g k h：三拼「手点三下」，guā 和 gā（中间的音不能丢）。零件在 tools/video/pinyin.js */
var SCENES = (function () {
  var Y = typeof PINYIN !== 'undefined' ? PINYIN : require('./pinyin.js')
  var P = Y.P, H = Y.H, INK = H.INK, RED = H.RED, GREEN = H.GREEN, lbl = H.lbl, ST = Y.ST, out = []
  var L = ['g', 'k', 'h']
  out.push(Y.opening(L, '今天，我们认识三个字母', '今天，我们来认识，三个字母。', '拼音 · 认字母'))
  out.push(Y.letter('g', { p: '看，小狗坐着，垂下尾巴', ps: '看，小狗坐着，垂下尾巴。', l: '舌根顶住，一下子放开', m: '舌根顶住后面，一下子放开', ms: '舌根，顶住后面，一下子放开。{g}{_0.4}{g}', mo: ['back', 'backopen'], paper: false,
    w: '两笔：先写左半圆，再写竖左弯', wl: '两笔', wk: [[4, '左半圆'], [4, '竖左弯']], r: '小狗垂尾巴' }))
  out.push(Y.letter('k', { p: '看，小兵在踢腿', ps: '看，小兵，在踢腿。', l: '舌根顶住，喷出一股气', m: '舌根顶住，再喷出一股气', ms: '舌根顶住，再喷出一股气。{k}{_0.4}{k}', mo: ['back', 'backair'], paper: true,
    w: '两笔：先写一竖，再写斜折', wl: '两笔', wk: [[4, '一竖'], [4, '斜折']], r: '小兵踢腿' }))
  out.push(Y.letter('h', { p: '看，长颈鹿站得好好的', ps: '看，长颈鹿，站得好好的。', l: '像冬天哈气', m: '舌根靠近后面，像冬天哈气', ms: '舌根，靠近后面，像冬天哈气。{h}{_0.4}{h}', mo: ['breath'],
    w: '两笔：先写长竖，再写一座桥', wl: '两笔', wk: [[4, '长竖'], [4, '一座桥']], r: '长颈鹿站好' }))

  /* 拼一拼：两拼自己来 */
  out.push(Y.turn('g', 'e1', 'ge1', '自己拼一拼。'))
  out.push(Y.turn('k', 'u3', 'ku3', '再来一个。'))
  out.push(Y.turn('h', 'e2', 'he2', '还有一个。'))
  /* 三拼 */
  out.push(Y.blend3('g', 'u', 'a1', 'gua1'))
  out.push(Y.turn3('h', 'u', 'a4', 'hua4', '你来点三下。'))
  out.push(Y.turn3('g', 'u', 'o2', 'guo2', '再点三下。'))

  /* 别弄混：中间的音丢了 */
  var C = Y.card, X = Y.X3
  out.push({ tag: '别弄混 | 中间的音', beats: [P('中间的 u，读得快，容易丢', '中间的，{u1}读得快，容易丢。'), P('丢了它，就成了 gā', '丢了它，就成了，{ga1}'), P('guā，点三下；gā，只点两下', '{gua1}点三下，{ga1}只点两下。'), P('中间的音，不能丢', '中间的音，不能丢。'), P('跟我读：guā，gā', '跟我读。{gua1}{_1.5}{ga1}{_1.5}', { pause: 0.3 })],
    els: [C(X[0], 420, 280, 300, 'g', 200, Y.INIC, [0, 0.2], { track: [[[1, '就成了'], 380, 0, 0.45]], out: [1, '[gā]'], outDur: 0.08 }), C(X[1], 420, 280, 300, 'u', 200, GREEN, [0, 0.3], { glow: [0, '[ū]'], track: [[[1, '丢了它'], 0, 420, 0.45]], out: [1, '丢了它', 0.3], outDur: 0.15 }), C(X[2], 420, 280, 300, 'ā', 200, RED, [0, 0.4], { track: [[[1, '就成了'], -380, 0, 0.45]], out: [1, '[gā]'], outDur: 0.08 }),
      C(960, 420, 520, 300, '<tspan fill="' + Y.INIC + '">g</tspan><tspan fill="' + RED + '">ā</tspan>', 210, INK, [1, '[gā]'], { glow: [1, '[gā]'], out: [2, 0], outDur: 0.15 }),
      C(560, 420, 600, 300, '<tspan fill="' + Y.INIC + '">g</tspan><tspan fill="' + GREEN + '">u</tspan><tspan fill="' + RED + '">ā</tspan>', 210, INK, [2, 0.1], { glow: [2, '[guā]'], glow2: [4, '[guā]'] }), C(1360, 420, 600, 300, '<tspan fill="' + Y.INIC + '">g</tspan><tspan fill="' + RED + '">ā</tspan>', 210, INK, [2, 0.1], { glow: [2, '[gā]'], glow2: [4, '[gā]'] })]
      .concat([440, 560, 680].map(function (x, i) { return dot(x, [2, '点三下', i * 0.22]) }), [1300, 1420].map(function (x, i) { return dot(x, [2, '点两下', i * 0.22]) }), [
        Y.S(560, 650, 90, 90, '<circle cx="45" cy="45" r="38" fill="none" stroke="' + GREEN + '" stroke-width="8"/>', [3, '中间的音'], { sfx: false }), Y.you(4, 960, 800, 1, 1.5), Y.you(4, 960, 800, 2, 1.5)]) })
  function dot(x, at) { return Y.S(x, 650, 60, 60, '<circle cx="30" cy="30" r="24" fill="#f2b632"' + ST + '/>', at, { sfx: false }) }

  /* 考考你 */
  out.push(Y.look('h', { sub: '长颈鹿站好，h', say: '长颈鹿站好，{h}' }))
  out.push(Y.quiz([P('听一听，是哪一个？', '听一听，是哪一个？{ku3}{_0.5}{ku3}{_3}', { rate: '-8%' }), P('有一股气，是 kǔ', '有一股气，是，{ku3}', { pause: 0.4 })], ['kǔ', 'gǔ', 'hǔ'], 0, [1, '[kǔ]']))
  out.push(Y.quiz([P('听一听，是哪一个？', '听一听，是哪一个？{hua4}{_0.5}{hua4}{_3}', { rate: '-8%' }), P('点三下，是 huà', '点三下，是，{hua4}', { pause: 0.4 })], ['hà', 'huà', 'guà'], 1, [1, '[huà]']))
  var PETAL = [0, 60, 120, 180, 240, 300].map(function (a) { return '<ellipse cx="240" cy="66" rx="42" ry="56" fill="#e5727a"' + ST + ' transform="rotate(' + a + ' 240 136)"/>' }).join('')
  var FLOWER = '<path d="M240 200 V392" stroke="' + INK + '" stroke-width="22" stroke-linecap="round"/><path d="M240 200 V392" stroke="#5a9e5a" stroke-width="12" stroke-linecap="round"/><path d="M244 340 Q290 268 370 288 Q340 356 244 350Z M236 364 Q196 296 116 312 Q144 376 236 372Z" fill="#7cbf7a"' + ST + '/>' + PETAL + '<circle cx="240" cy="136" r="36" fill="#f2b632"' + ST + '/>'
  out.push(Y.word(['hua1', 'duo3'], '花朵', FLOWER))

  out.push(Y.ending(L, '三个字母，再读一遍', '三个字母，再读一遍。'))
  out.cover = Y.cover(L, '拼音 · 认字母 · 讲解视频', '看样子 · 学嘴形 · 手点三下')
  return out
})()
if (typeof module !== 'undefined') module.exports = SCENES
