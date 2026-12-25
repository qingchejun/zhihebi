/* 拼音 第 10 课 ao ou iu：嘴形滑过去；声调标在哪接着用；iu 和 ui 的帽子都戴在后面。零件在 tools/video/pinyin.js */
var SCENES = (function () {
  var Y = typeof PINYIN !== 'undefined' ? PINYIN : require('./pinyin.js')
  var P = Y.P, INK = Y.H.INK, ST = Y.ST, out = []
  var L = ['ao', 'ou', 'iu']
  out.push(Y.opening(L, '今天，我们认识三个音', '今天，我们来认识，三个音，嘴巴都要滑一滑。', '拼音 · 认字母'))
  out.push(Y.slide('ao', { p: '看，大象来套圈', ps: '看，大象，来套圈。', hit: '套', l: '先张大，再慢慢拢圆', m: '嘴先张大，再慢慢拢圆', ms: '嘴巴，先张大。{a1}再慢慢，拢圆。{o1}', r: '大象来套圈' }))
  out.push(Y.slide('ou', { p: '看，圆圈投进杯子', ps: '看，圆圈，投进杯子。', hit: '投进', l: '先拢圆，再收小往前伸', m: '嘴先拢圆，再收小往前伸', ms: '嘴巴，先拢圆。{o1}再收小，往前伸。{u1}', r: '圆圈投进杯子' }))
  out.push(Y.slide('iu', { p: '看，蜡烛油滴进杯子', ps: '看，蜡烛油，滴进杯子。', hit: '滴进', l: '先像在笑，再收圆往前伸', m: '嘴先像在笑，再收圆往前伸', ms: '嘴巴，先像在笑。{i1}再收圆，往前伸。{u1}', r: '蜡烛油滴进杯子' }))

  out.push(Y.turn('m', 'ao1', 'mao1', '自己拼一拼。'))
  out.push(Y.turn('g', 'ou3', 'gou3', '再来一个。'))
  out.push(Y.turn('l', 'iu4', 'liu4', '还有一个。'))
  out.push(Y.turn3('x', 'i', 'ao3', 'xiao3', '你来点三下。'))

  out.push(Y.hats('声调标在哪', [
    P('小帽子，戴在谁头上？', '声调这顶小帽子，戴在谁头上？'),
    P('有 a，就戴在 a 头上', '有，{a1}就戴在它头上。{mao1}'),
    P('没有 a，就找 o 和 e', '没有，{a1}就找，{o1}和，{e1}{gou3}'),
    P('i 和 u 在一起，戴在后面那个头上', '{i1}和，{u1}在一起，就戴在，后面那个头上。{liu4}', { pause: 0.8 })],
    [{ s: 'mao1', t: '有 a，戴 a', b: 1 }, { s: 'gou3', t: '没有 a，找 o、e', b: 2 }, { s: 'liu4', t: 'i、u 在一起，戴后面', b: 3 }]))

  /* 别弄混：iu 和 ui 的帽子 */
  var sc = Y.hats('别弄混 | iu 和 ui', [
    P('iu 和 ui，前后换了位置', '{iu1}和，{ui1}前后，换了位置。'),
    P('iu，u 在后面，戴在 u 头上', '这个，{u1}在后面，戴在它头上。{niu2}'),
    P('ui，i 在后面，戴在 i 头上', '这个，{i1}在后面，戴在它头上。{shui3}'),
    P('不管谁在后面，都戴后面那个', '不管谁在后面，都戴，后面那个。'),
    P('跟我读：niú，shuǐ', '跟我读。{niu2}{_1.6}{shui3}{_1.6}', { pause: 0.3 })],
    [{ s: 'niu2', t: 'u 在后面', b: 1 }, { s: 'shui3', t: 'i 在后面', b: 2 }])
  sc.els.push(Y.you(4, 960, 830, 1, 1.6), Y.you(4, 960, 830, 2, 1.6))
  out.push(sc)

  out.push(Y.lipQuiz(['ao', 'iu', 'ou'], 1, '先像在笑，再收圆，是 iu', '先像在笑，再收圆，是，{iu1}'))
  out.push(Y.quiz([P('听一听，是哪一个？', '听一听，是哪一个？{shou3}{_0.5}{shou3}{_3}', { rate: '-8%' }), P('嘴先拢圆，是 shǒu', '嘴巴，先拢圆，是，{shou3}', { pause: 0.4 })], ['shǎo', 'shǒu', 'chǒu'], 1, [1, '[shǒu]'], 150))
  var BIRD = '<path d="M92 250 L20 214 L34 268 L14 304 L96 296Z" fill="#5b8fd0"' + ST + '/><path d="M84 262 Q96 150 214 138 Q236 66 308 66 Q382 70 384 146 Q384 200 352 246 Q312 330 206 334 Q104 334 84 262Z" fill="#7fb2e5"' + ST + '/><path d="M150 262 Q176 190 262 198 Q268 288 190 296 Q160 292 150 262Z" fill="#5b8fd0"' + ST + '/><path d="M196 226 L240 232 M184 256 L232 262" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/><path d="M382 122 L444 144 L380 164Z" fill="#f2b632"' + ST + '/><circle cx="326" cy="126" r="11" fill="' + INK + '"/><circle cx="330" cy="122" r="4" fill="#fff"/><path d="M210 336 V384 M260 324 V384 M192 386 H228 M242 386 H278" fill="none"' + ST + '/><path d="M296 68 Q292 36 266 34 M308 66 Q314 34 294 20" fill="none"' + ST + '/>'
  out.push(Y.word(['xiao3', 'niao3'], '小鸟', BIRD, '{w:小鸟}'))

  out.push(Y.ending(L, '三个音，再读一遍', '三个音，再读一遍。'))
  out.cover = Y.cover(L, '拼音 · 认字母 · 讲解视频', '嘴巴滑过去 · 小帽子戴后面')
  return out
})()
if (typeof module !== 'undefined') module.exports = SCENES
