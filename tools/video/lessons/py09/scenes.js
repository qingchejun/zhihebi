/* 拼音 第 9 课 ai ei ui：两个字母合成一个音（嘴形滑过去），声调标在哪（小帽子）。零件在 tools/video/pinyin.js */
var SCENES = (function () {
  var Y = typeof PINYIN !== 'undefined' ? PINYIN : require('./pinyin.js')
  var P = Y.P, INK = Y.H.INK, ST = Y.ST, out = []
  var L = ['ai', 'ei', 'ui']
  out.push(Y.opening(L, '两个字母靠在一起，合成一个音', '今天，我们让两个字母，靠在一起，合成一个音。', '拼音 · 认字母'))
  out.push(Y.slide('ai', { p: '看，大象挨着蜡烛', ps: '看，大象，挨着蜡烛。', hit: '挨着', l: '先张大，再收到像在笑', m: '嘴先张大，再收到像在笑', ms: '嘴巴，先张大。{a1}再收到，像在笑。{i1}', r: '大象挨着蜡烛' }))
  out.push(Y.slide('ei', { p: '看，怪兽背着蜡烛', ps: '看，小怪兽，背着蜡烛。', hit: '背着', l: '先半开，再收到像在笑', m: '嘴先半开，再收到像在笑', ms: '嘴巴，先半开。{e1}再收到，像在笑。{i1}', r: '怪兽背着蜡烛' }))
  out.push(Y.slide('ui', { p: '看，杯子围着蜡烛', ps: '看，杯子，围着蜡烛。', hit: '围着', l: '先拢圆，再向两边拉开', m: '嘴先拢圆，再向两边拉开', ms: '嘴巴，先拢圆。{u1}再向两边，拉开。{i1}', r: '杯子围着蜡烛' }))

  out.push(Y.turn('b', 'ai2', 'bai2', '自己拼一拼。'))
  out.push(Y.turn('f', 'ei1', 'fei1', '再来一个。'))
  out.push(Y.turn('sh', 'ui3', 'shui3', '还有一个。'))
  out.push(Y.blend3('k', 'u', 'ai4', 'kuai4'))

  /* 声调标在哪：第 10、11 课接着用 */
  out.push(Y.hats('声调标在哪', [
    P('声调像小帽子，戴在谁头上？', '声调，像一顶小帽子，戴在谁头上呢？'),
    P('先找 a：有 a，就戴在 a 头上', '先找，{a1}有它，就戴在它头上。{bai2}'),
    P('没有 a，就找 o 和 e', '没有，{a1}就找，{o1}和，{e1}{fei1}'),
    P('i 和 u 在一起，戴在后面那个头上', '{i1}和，{u1}在一起，就戴在，后面那个头上。{shui3}', { pause: 0.8 })],
    [{ s: 'bai2', t: '有 a，戴 a', b: 1 }, { s: 'fei1', t: '没有 a，找 o、e', b: 2 }, { s: 'shui3', t: 'i、u 在一起，戴后面', b: 3 }]))
  out.push(Y.hatTurn('gui1', 'i 在后面，戴在 i 头上：guī', '{i1}在后面，就戴在它头上。{gui1}'))

  out.push(Y.two('ei', 'ui', { at: ['半开', '拢圆'],
    b0: P('这两个，后面都是 i', '这两个，后面都是，{i1}'),
    b1: P('ei，嘴从半开开始', '这个，嘴巴，从半开开始。{ei1}{_0.4}{ei1}'),
    b2: P('ui，嘴从拢圆开始', '这个，嘴巴，从拢圆开始。{ui1}{_0.4}{ui1}'),
    b3: P('谁在前面，嘴就从谁开始', '谁在前面，嘴，就从谁开始。') }))

  out.push(Y.lipQuiz(['ui', 'ai', 'ei'], 1, '先张大，再像在笑，是 ai', '先张大，再像在笑，是，{ai1}'))
  out.push(Y.quiz([P('听一听，是哪一个？', '听一听，是哪一个？{ui1}{_0.5}{ui1}{_3}', { rate: '-8%' }), P('嘴从拢圆开始，是 ui', '嘴巴，从拢圆开始，是，{ui1}', { pause: 0.4 })], ['ei', 'ui', 'ai'], 1, [1, '[uī]']))
  var CUP = '<path d="M100 60 H380 L350 350 Q346 380 316 380 H164 Q134 380 130 350 Z" fill="#fffdf6"' + ST + '/><path d="M112 170 Q160 150 208 170 T304 170 T368 166 L350 346 Q346 374 316 374 H164 Q136 374 132 346 Z" fill="#9fcbea"/><path d="M150 210 L160 320" stroke="#fff" stroke-width="12" stroke-linecap="round"/><path d="M100 60 H380 L350 350 Q346 380 316 380 H164 Q134 380 130 350 Z" fill="none"' + ST + '/><circle cx="250" cy="250" r="10" fill="none" stroke="#fff" stroke-width="5"/><circle cx="290" cy="300" r="13" fill="none" stroke="#fff" stroke-width="5"/>'
  out.push(Y.word(['shui3', 'bei1'], '水杯', CUP))

  out.push(Y.ending(L, '三个音，再读一遍', '三个音，再读一遍。'))
  out.cover = Y.cover(L, '拼音 · 认字母 · 讲解视频', '嘴巴滑过去 · 声调标在哪')
  return out
})()
if (typeof module !== 'undefined') module.exports = SCENES
