/* 拼音 第 7 课 zh ch sh r：zhi chi shi ri 直接读，z 和 zh（舌尖平着、翘着）。零件在 tools/video/pinyin.js */
var SCENES = (function () {
  var Y = typeof PINYIN !== 'undefined' ? PINYIN : require('./pinyin.js')
  var P = Y.P, INK = Y.H.INK, RED = Y.H.RED, lbl = Y.H.lbl, ST = Y.ST, out = []
  var L = ['zh', 'ch', 'sh', 'r'], WH = ['zhi', 'chi', 'shi', 'ri']
  out.push(Y.opening(L, '今天，我们认识四个新朋友', '今天，我们来认识，四个新朋友。', '拼音 · 认字母'))
  out.push(Y.letter('zh', { p: '看，小路旁边，站着长颈鹿', ps: '看，拐弯小路旁边，站着长颈鹿。', l: '舌尖翘起来，顶住再放开', m: '舌尖翘起来，顶住，再放开', ms: '舌尖，翘起来，顶住，再放开。{zh}{_0.4}{zh}', mo: ['up', 'upopen'], paper: false,
    w: '先写 z，再写 h，靠在一起', ws: '先写，{z}再写，{h}靠在一起。', wl: '两个靠紧', wk: [[4, '[z]'], [4, '[h]'], [4, '[h]', 0.7]], r: '小路上的长颈鹿' }))
  out.push(Y.letter('ch', { p: '看，月牙旁边，站着长颈鹿', ps: '看，月牙旁边，站着长颈鹿。', l: '舌尖翘起来，喷出一股气', m: '舌尖一样翘起来，喷出一股气', ms: '舌尖，一样翘起来，再喷出一股气。{ch}{_0.4}{ch}', mo: ['up', 'upair'], paper: true,
    w: '先写 c，再写 h，靠在一起', ws: '先写，{c}再写，{h}靠在一起。', wl: '两个靠紧', wk: [[4, '[c]'], [4, '[h]'], [4, '[h]', 0.7]], r: '月牙旁的长颈鹿' }))
  out.push(Y.letter('sh', { p: '看，长颈鹿有一条丝带', ps: '看，长颈鹿，有一条丝带。', l: '舌尖翘起来，气慢慢出来', m: '舌尖翘起来，不顶住，气慢慢出来', ms: '舌尖翘起来，不顶住，气，慢慢出来。{sh}{_0.4}{sh}', mo: ['uphiss'],
    w: '先写 s，再写 h，靠在一起', ws: '先写，{s}再写，{h}靠在一起。', wl: '两个靠紧', wk: [[4, '[s]'], [4, '[h]'], [4, '[h]', 0.7]], r: '系丝带的长颈鹿' }))
  out.push(Y.letter('r', { p: '看，一棵弯弯的小芽', ps: '看，一棵弯弯的小芽。', l: '舌尖翘起来，喉咙出声', m: '舌尖一样翘起来，喉咙出声音', ms: '舌尖，一样翘起来，喉咙要出声音。{r}{_0.4}{r}', mo: ['upvoice'],
    w: '两笔：先写一竖，再写小弯', wl: '两笔', wk: [[4, '一竖'], [4, '小弯']], r: '小芽弯弯' }))

  /* 直接读，不拼 */
  out.push(Y.whole1('zh', 'i', 'zhi1', WH))
  out.push(Y.whole2([{ k: 'zhi3', s: '一张白纸' }, { k: 'chi3', s: '一把尺子' }, { k: 'shi2', s: '一块石头' }, { k: 'ri4', s: '红红的日' }]))
  out.push(Y.whole3(['chi1', 'ri4', 'zhi3', 'shi4']))
  /* 拼一拼 */
  out.push(Y.turn('ch', 'e1', 'che1', '别的音，还是要拼。'))
  out.push(Y.turn('r', 'e4', 're4', '再来一个。'))
  out.push(Y.turn3('sh', 'u', 'o1', 'shuo1', '三个音，点三下。'))

  /* 别弄混 */
  out.push({ tag: '别弄混 | z 和 zh', beats: [P('这两个，舌尖放的地方不一样', '这两个，舌尖放的地方，不一样。'), P('读 z，舌尖平平的', '读，{z}{_0.3}{z}舌尖平平的。'), P('读 zh，舌尖翘起来', '读，{zh}{_0.3}{zh}舌尖翘起来。'), P('后面有 h，舌尖就翘起来', '后面有，{h}舌尖就翘起来。'), P('跟我读：z，zh', '跟我读。{z}{_1.5}{zh}{_1.5}', { pause: 0.3 })],
    els: [Y.glyph('z', 420, 440, [0, 0.2], { scale: 0.8, glow: [1, '[z]'], glow2: [4, '[z]'] }), Y.glyph('zh', 1190, 440, [0, 0.4], { scale: 0.8, glow: [2, '[zh]'], glow2: [4, '[zh]'] }),
      Y.mouth('flat', 720, 440, [1, 0.1], { scale: 0.95, glow: [1, '平平'] }), Y.mouth('up', 1610, 440, [2, 0.1], { scale: 0.95, glow: [2, '翘起来'], glow2: [3, '翘起来'] }),
      lbl(570, 690, '舌尖平平的', INK, [1, '平平'], { size: 58 }), lbl(1400, 690, '舌尖翘起来', INK, [2, '翘起来'], { size: 58 }), Y.you(4, 960, 810, 1, 1.5), Y.you(4, 960, 810, 2, 1.5)] })

  /* 考考你 */
  out.push(Y.look('sh', { sub: '系丝带的长颈鹿，sh', say: '系丝带的长颈鹿，{sh}' }))
  out.push(Y.quiz([P('听一听，是哪一个？', '听一听，是哪一个？{zhu1}{_0.5}{zhu1}{_3}', { rate: '-8%' }), P('舌尖翘起来，是 zhū', '舌尖翘起来，是，{zhu1}', { pause: 0.4 })], ['zū', 'shū', 'zhū'], 2, [1, '[zhū]']))
  out.push(Y.quiz([P('找一找，哪一个直接读，不拼？', '找一找，哪一个，直接读，不拼？{_3}', { rate: '-8%' }), P('是 shí，不拆开', '是，{shi2}不拆开。', { pause: 0.4 })], ['shí', 'shú', 'shé'], 0, [1, '[shí]']))
  var WHEEL = function (x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#4a5560"' + ST + '/><circle cx="' + x + '" cy="' + y + '" r="' + r * 0.4 + '" fill="#f2b632" stroke="' + INK + '" stroke-width="4"/>' }
  var TRAIN = '<path d="M70 96q-14-34 20-38q8-30 42-20q34-14 44 16q30 6 16 32q-10 20-40 12q-22 14-46 2q-24 10-36-4z" fill="#eef2f4"' + ST + '/><path d="M92 214V132H136V214" fill="#4a5560"' + ST + '/><path d="M80 118H148V140H80Z" fill="#d9443a"' + ST + '/><rect x="48" y="206" width="196" height="120" rx="16" fill="#5b8fd0"' + ST + '/><rect x="224" y="132" width="196" height="194" rx="10" fill="#d9443a"' + ST + '/><path d="M208 112H436V140H208Z" fill="#f2b632"' + ST + '/><rect x="256" y="166" width="132" height="74" rx="8" fill="#9fd0ea"' + ST + '/><path d="M22 336 L50 296V336Z" fill="#f2b632"' + ST + '/><path d="M40 326H436V344H40Z" fill="#8a7f72"' + ST + '/><circle cx="66" cy="238" r="13" fill="#ffe27a"' + ST + '/>' + WHEEL(100, 350, 30) + WHEEL(186, 350, 30) + WHEEL(330, 342, 40) + '<path d="M6 388H470" stroke="' + INK + '" stroke-width="9" stroke-linecap="round"/>'
  out.push(Y.word(['huo3', 'che1'], '火车', TRAIN))

  out.push(Y.ending(L, '四个新朋友，再读一遍', '四个新朋友，再读一遍。'))
  out.cover = Y.cover(L, '拼音 · 认字母 · 讲解视频', '看样子 · 舌尖翘 · 直接读')
  return out
})()
if (typeof module !== 'undefined') module.exports = SCENES
