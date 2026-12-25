/* 拼音 第 5 课 j q x：ü 摘两点（drop），gǔ 和 jǔ（都写 u，读 u 还是读 ü）。零件在 tools/video/pinyin.js */
var SCENES = (function () {
  var Y = typeof PINYIN !== 'undefined' ? PINYIN : require('./pinyin.js')
  var P = Y.P, INK = Y.H.INK, RED = Y.H.RED, lbl = Y.H.lbl, ST = Y.ST, out = []
  var L = ['j', 'q', 'x']
  out.push(Y.opening(L, '今天，我们认识三个字母', '今天，我们来认识，三个字母。', '拼音 · 认字母'))
  out.push(Y.letter('j', { p: '看，一个弯弯的鱼钩', ps: '看，一个弯弯的鱼钩。', l: '嘴角向两边，轻轻放开', m: '嘴角向两边，舌头贴住再放开', ms: '嘴角，向两边，舌头贴住，再放开。{j}{_0.4}{j}', mo: ['smile', 'smileopen'], paper: false,
    w: '两笔：先写竖左弯，再写一点', wl: '两笔', wk: [[4, '竖左弯'], [4, '一点']], r: '弯弯鱼钩' }))
  out.push(Y.letter('q', { p: '看，小旗往左飘', ps: '看，小旗，往左飘。', l: '舌头贴住，喷出一股气', m: '嘴巴和刚才一样，喷出一股气', ms: '嘴巴，和刚才一样，再喷出一股气。{q}{_0.4}{q}', mo: ['smile', 'smileair'], paper: true,
    w: '两笔：先写左半圆，再写一竖', wl: '两笔', wk: [[4, '左半圆'], [4, '一竖']], r: '左上半圆' }))
  out.push(Y.letter('x', { p: '看，两块雪板交叉放', ps: '看，两块雪板，交叉放。', l: '气从牙缝里慢慢出来', m: '嘴角向两边，气从牙齿中间出来', ms: '嘴角，向两边，气，从牙齿中间，慢慢出来。{x}{_0.4}{x}', mo: ['smilehiss'],
    w: '两笔：先写右斜，再写左斜', wl: '两笔', wk: [[4, '右斜'], [4, '左斜']], r: '雪板交叉' }))

  /* 拼一拼 */
  out.push(Y.turn('j', 'i1', 'ji1', '自己拼一拼。'))
  out.push(Y.turn3('j', 'i', 'a1', 'jia1', '三个音，点三下。'))
  /* ü 摘两点 */
  out.push(Y.drop(L, ['ju1', 'qu1', 'xu1'], { s1: ['看，ü 的头上，有两点', '看，{ü1}头上，有两点。'], s2: ['见了 j、q、x，就摘掉两点', '见了，{j}{q}{x}就摘掉，这两点。'], s3: ['样子像 u，还是读 ü', '样子像，{u1}还是读，{ü1}'] }))
  out.push(Y.turn('q', 'ü4', 'qu4', '自己拼一拼。'))
  out.push(Y.turn('x', 'ü3', 'xu3', '再来一个。'))

  /* 别弄混 */
  out.push(Y.uOrV('gu3', 'ju3', [['看，这两个，后面长得一样', '看，这两个，后面，长得一样。'], ['前面是 g，读 u，gǔ', '前面是，{g}就读，{u3}{gu3}'], ['前面是 j，读 ü，jǔ', '前面是，{j}要读，{ü3}{ju3}'], ['先看前面：是 j、q、x，就读 ü', '先看前面。是，{j}{q}{x}就读，{ü1}']]))

  /* 考考你 */
  out.push(Y.look('q', { sub: '左上半圆，q', say: '左上半圆，{q}' }))
  out.push(Y.quiz([P('听一听，是哪一个？', '听一听，是哪一个？{qi3}{_0.5}{qi3}{_3}', { rate: '-8%' }), P('有一股气，是 qǐ', '有一股气，是，{qi3}', { pause: 0.4 })], ['jǐ', 'qǐ', 'xǐ'], 1, [1, '[qǐ]']))
  out.push(Y.quiz([P('找一找，哪一个读 ü？', '找一找，哪一个，要读，{ü4}{_3}', { rate: '-8%' }), P('前面是 q，读 qù', '前面是，{q}读，{qu4}', { pause: 0.4 })], ['gù', 'hù', 'qù'], 2, [1, '[qù]']))
  var B = function (x, y, c) { return '<rect x="' + x + '" y="' + y + '" width="118" height="118" rx="10" fill="' + c + '"' + ST + '/><rect x="' + (x + 20) + '" y="' + (y + 20) + '" width="78" height="78" rx="6" fill="#fffdf6" stroke="' + INK + '" stroke-width="4"/>' }
  var BLOCKS = B(54, 270, '#d9443a') + B(180, 270, '#f2b632') + B(306, 270, '#5b8fd0') + B(117, 146, '#7cbf7a') + B(243, 146, '#e5727a') + '<path d="M170 140 L240 40 L310 140Z" fill="#f2b632"' + ST + '/><circle cx="113" cy="329" r="22" fill="#d9443a"/><path d="M239 303l24 46h-48z" fill="#f2b632"/><rect x="345" y="309" width="40" height="40" fill="#5b8fd0"/><path d="M176 183l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z" fill="#7cbf7a"/><path d="M302 230q-30-20-24-34t24-2q18-12 24 2t-24 34z" fill="#e5727a"/>'
  out.push(Y.word(['ji1', 'mu4'], '积木', BLOCKS))

  out.push(Y.ending(L, '三个字母，再读一遍', '三个字母，再读一遍。'))
  out.cover = Y.cover(L, '拼音 · 认字母 · 讲解视频', '看样子 · 学嘴形 · ü 摘两点')
  return out
})()
if (typeof module !== 'undefined') module.exports = SCENES
