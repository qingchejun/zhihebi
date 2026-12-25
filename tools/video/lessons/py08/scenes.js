/* 拼音 第 8 课 y w：yi wu yu 直接读，yu 里藏着 ü（drop、uOrV）。零件在 tools/video/pinyin.js */
var SCENES = (function () {
  var Y = typeof PINYIN !== 'undefined' ? PINYIN : require('./pinyin.js')
  var P = Y.P, INK = Y.H.INK, RED = Y.H.RED, lbl = Y.H.lbl, ST = Y.ST, out = []
  var L = ['y', 'w'], WH = ['yi', 'wu', 'yu']
  out.push(Y.opening(L, '今天，我们认识两个字母', '今天，我们来认识，两个字母。', '拼音 · 认字母'))
  out.push(Y.letter('y', { p: '看，一把弹弓', ps: '看，一把弹弓。', l: '嘴角向两边，读得短', m: '嘴角向两边，读得又轻又短', ms: '嘴角，向两边，读得，又轻，又短。{y}{_0.4}{y}', mo: ['smile'],
    w: '两笔：先写短斜，再写长斜', wl: '两笔', wk: [[4, '短斜'], [4, '长斜']], r: '一把弹弓' }))
  out.push(Y.letter('w', { p: '看，两个甜筒', ps: '看，两个甜筒。', l: '嘴巴拢圆，读得短', m: '嘴巴拢圆，读得又轻又短', ms: '嘴巴拢圆，读得，又轻，又短。{w}{_0.4}{w}', mo: ['round'],
    w: '一笔：斜下，斜上，再来一遍', wl: '一笔', wk: [[4, '斜下']], r: '两个甜筒' }))

  /* 拼一拼 */
  out.push(Y.turn('w', 'a2', 'wa2', '自己拼一拼。'))
  out.push(Y.turn('y', 'a1', 'ya1', '再来一个。'))
  /* 直接读，不拼 */
  out.push(Y.whole1('y', 'i', 'yi1', WH))
  out.push(Y.whole2([{ k: 'yi1', s: '一件衣服' }, { k: 'wu1', s: '一间小屋' }, { k: 'yu2', s: '一条小鱼' }]))
  /* yu 里藏着 ü */
  var D = Y.drop(['y'], ['yu2', 'yu3', 'yu4'], { s1: ['看，ü 的头上，有两点', '看，{ü1}头上，有两点。'], s2: ['见了 y，也摘掉两点', '见了，{y}也摘掉，这两点。'], s3: ['样子像 u，还是读 ü', '样子像，{u1}还是读，{ü1}'] })
  D.tag = '别弄混 | yu 里藏着 ü'; out.push(D)
  out.push(Y.uOrV('wu3', 'yu3', [['看，这两个，后面长得一样', '看，这两个，后面，长得一样。'], ['前面是 w，读 u，wǔ', '前面是，{w}就读，{u3}{wu3}'], ['前面是 y，读 ü，yǔ', '前面是，{y}要读，{ü3}{yu3}']]))
  out.push(Y.whole3(['wu3', 'yi3', 'yu2']))

  /* 考考你 */
  out.push(Y.look('w', { sub: '两个甜筒，w', say: '两个甜筒，{w}' }))
  out.push(Y.quiz([P('听一听，是哪一个？', '听一听，是哪一个？{yu2}{_0.5}{yu2}{_3}', { rate: '-8%' }), P('读 ü 的，是 yú', '是，{yu2}一条小鱼。', { pause: 0.4 })], ['wú', 'yú', 'yí'], 1, [1, '[yú]']))
  out.push(Y.quiz([P('找一找，哪一个直接读，不拼？', '找一找，哪一个，直接读，不拼？{_3}', { rate: '-8%' }), P('是 wǔ，不拆开', '是，{wu3}不拆开。', { pause: 0.4 })], ['wǒ', 'wǎ', 'wǔ'], 2, [1, '[wǔ]']))
  var DROP = function (x, y) { return '<path d="M' + x + ' ' + y + 'q-16 26 0 34q16-8 0-34z" fill="#5aa7d6" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' }
  var RAIN = '<path d="M110 128 Q56 124 64 80 Q74 44 116 52 Q136 6 196 20 Q236 -4 274 28 Q330 14 348 58 Q404 58 400 98 Q394 130 350 128Z" fill="#c9d6de"' + ST + '/>' + [[90, 150], [160, 166], [320, 150], [396, 160], [66, 240], [414, 250], [96, 326], [388, 332]].map(function (p) { return DROP(p[0], p[1]) }).join('') +
    '<path d="M240 214V372" stroke="' + INK + '" stroke-width="10"/><path d="M190 396 Q190 326 226 326 Q262 326 262 396Z" fill="#f2b632"' + ST + '/><circle cx="224" cy="292" r="36" fill="#f6c9a0"' + ST + '/><path d="M188 288 Q190 250 226 252 Q262 254 260 288 Q226 272 188 288Z" fill="#4a3a30"' + ST + '/><circle cx="214" cy="298" r="4.5" fill="' + INK + '"/><circle cx="238" cy="298" r="4.5" fill="' + INK + '"/><path d="M218 311q8 7 16 0" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/><path d="M110 262 Q122 176 240 172 Q358 176 370 262 Q348 240 326 262 Q304 240 284 262 Q262 240 240 262 Q218 240 196 262 Q176 240 154 262 Q132 240 110 262Z" fill="#d9443a"' + ST + '/><path d="M240 172V160" stroke="' + INK + '" stroke-width="9" stroke-linecap="round"/>'
  out.push(Y.word(['xia4', 'yu3'], '下雨', RAIN))

  out.push(Y.ending(L, '两个字母，再读一遍', '两个字母，再读一遍。'))
  out.cover = Y.cover(L, '拼音 · 认字母 · 讲解视频', '看样子 · 学嘴形 · 直接读')
  return out
})()
if (typeof module !== 'undefined') module.exports = SCENES
