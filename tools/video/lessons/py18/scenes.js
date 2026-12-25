/* 拼音 第 18 课 韵母双胞胎：谁写在前面，嘴就从谁开始。五组各一章，两张嘴并排用第 9 课的 two()。零件在 tools/video/pinyin.js */
var SCENES = (function () {
  var Y = typeof PINYIN !== "undefined" ? PINYIN : require("./pinyin.js")
  var P = Y.P, INK = Y.H.INK, GREEN = Y.H.GREEN, lbl = Y.H.lbl, D = Y.DRAW, SLOW = { rate: "-8%" }, END = { pause: 0.4 }, out = []
  function T(a, b) { return a + ' 和 ' + b + ' | ' }
  out.push(Y.opening(['ai', 'ie', 'iu', 'ao', 'ei', 'er', 'ui', 'ou'], '这些韵母像双胞胎，怎么分？', '这些韵母，像双胞胎一样，怎么分呢？', '拼音 · 分清楚'))

  /* ai ei */
  out.push(Y.hear2(T('ai', 'ei') + '听一听', ['mai4', 'mei4'], [D.wheat, D.girl], { how: 'fin', q: '听一听，这两个，一样吗？', qs: '听一听，这两个，一样吗？{mai4}{_0.5}{mei4}{_3}', a: '不一样！小麦的麦，妹妹的妹', as: '不一样。{mai4}是小麦的麦。{mei4}是妹妹的妹。' }))
  out.push(Y.two('ai', 'ei', { tag: T('ai', 'ei') + '看谁在前面', at: ['张大', '半开'],
    b0: P('只看前面的字母', '办法很简单，只看，前面的字母。'),
    b1: P('a 在前面，嘴先张大', '{a1}在前面，嘴巴，先张大。{ai1}{_0.4}{ai1}'),
    b2: P('e 在前面，嘴先半开', '这个在前面，嘴巴，先半开。{ei1}{_0.4}{ei1}'),
    b3: P('谁写在前面，嘴就从谁开始', '谁写在前面，嘴，就从谁开始。') }))
  out.push(Y.pairs(T('ai', 'ei') + '跟我读', [['mai3', 'mei3', '买', '美'], ['lai2', 'lei2', '来', '雷']], '一对一对，跟我读。', 'fin'))
  out.push(Y.lipQuiz(['ai', 'ei'], 1, '嘴先半开，是 ei', '嘴巴，先半开，是，{ei1}'))

  /* ie ei */
  out.push(Y.two('ie', 'ei', { tag: T('ie', 'ei') + '看谁在前面', at: ['像在笑', '半开'],
    b1: P('i 在前面，嘴先像在笑', '{i1}在前面，嘴巴，先像在笑。{ie1}{_0.4}{ie1}'),
    b2: P('e 在前面，嘴先半开', '这个在前面，嘴巴，先半开。{ei1}{_0.4}{ei1}') }))
  out.push(Y.quiz([P('听一听，是哪一个？', '听一听，是哪一个？{ie1}{_0.5}{ie1}{_3}', SLOW), P('嘴先像在笑，是 ie', '嘴巴，先像在笑，是，{ie1}', END)], ['ei', 'ie'], 1, [1, '[iē]'], 190))

  /* iu ui */
  out.push(Y.two('iu', 'ui', { tag: T('iu', 'ui') + '看谁在前面', at: ['像在笑', '拢圆'],
    b1: P('i 在前面，嘴先像在笑', '{i1}在前面，嘴巴，先像在笑。{iu1}{_0.4}{iu1}'),
    b2: P('u 在前面，嘴先拢圆', '{u1}在前面，嘴巴，先拢圆。{ui1}{_0.4}{ui1}') }))
  out.push(Y.picQuiz(Y.quiz([P('水杯的水，里面是哪一个？', '水杯的，水，里面，是哪一个？{_3}', SLOW), P('嘴先拢圆，是 ui：shuǐ', '嘴巴，先拢圆，是，{ui1}{shui3}', END)], ['iu', 'ui'], 1, [1, '[uī]'], 190), D.cup))

  /* ao ou */
  out.push(Y.two('ao', 'ou', { tag: T('ao', 'ou') + '看谁在前面', at: ['张大', '拢圆'],
    b1: P('a 在前面，嘴先张大', '{a1}在前面，嘴巴，先张大。{ao1}{_0.4}{ao1}'),
    b2: P('o 在前面，嘴先拢圆', '{o1}在前面，嘴巴，先拢圆。{ou1}{_0.4}{ou1}') }))
  out.push(Y.picQuiz(Y.quiz([P('小狗的狗，是哪一个？', '小狗的，狗，是哪一个？{_3}', SLOW), P('嘴先拢圆，是 gǒu', '嘴巴，先拢圆，是，{gou3}', END)], ['gǎo', 'gǒu'], 1, [1, '[gǒu]'], 170), D.dog))

  /* er ei：前面一样，看后面 */
  out.push(Y.two('er', 'ei', { tag: T('er', 'ei') + '舌头卷不卷', ks: ['er2', 'ei2'], ends: ['r', 'i'], second: true, at: ['卷起来', '像在笑'],
    b0: P('这两个，前面一样，就看后面', '这两个，前面一样，就看后面。'),
    b1: P('er，后面舌头卷起来', '这个，后面，舌头卷起来。{er2}{_0.4}{er2}'),
    b2: P('ei，后面像在笑', '这个，后面，像在笑。{ei2}{_0.4}{ei2}') }))
  out.push(Y.quiz([P('听一听，是哪一个？', '听一听，是哪一个？{er4}{_0.5}{er4}{_3}', SLOW), P('舌头卷起来，是 èr，一二三的二', '舌头，卷起来，是，{er4}一二三的二。', END)], ['èi', 'èr'], 1, [1, '[èr]'], 190))

  out.push(Y.endGrid([['ai', 'ie', 'iu', 'ao'], ['ei', 'er', 'ui', 'ou']], { sub: '谁写在前面，嘴就从谁开始', say: '谁写在前面，嘴，就从谁开始。', order: [] }))
  out.cover = Y.coverGrid([['ai', 'ie', 'iu', 'ao'], ['ei', 'er', 'ui', 'ou']], '拼音 · 分清楚 · 讲解视频', '谁写在前面，嘴就从谁开始')
  return out
})()
if (typeof module !== "undefined") module.exports = SCENES
