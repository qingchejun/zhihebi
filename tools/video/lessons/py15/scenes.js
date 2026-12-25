/* 拼音 第 15 课 n 和 l（分清楚，第一条）：捏住鼻子试；附加 f h（照镜子看牙）、r l（舌尖碰不碰）。零件在 tools/video/pinyin.js */
var SCENES = (function () {
  var Y = typeof PINYIN !== 'undefined' ? PINYIN : require('./pinyin.js')
  var P = Y.P, INK = Y.H.INK, RED = Y.H.RED, GREEN = Y.H.GREEN, lbl = Y.H.lbl, ST = Y.ST, out = []
  var L = ['n', 'l']
  out.push(Y.opening(L, 'n 和 l，听起来很像，怎么分？', '这两个字母，听起来很像，怎么分呢？', '拼音 · 分清楚'))

  var COW = '<path d="M92 82 Q50 62 60 22 Q88 24 118 60Z M308 82 Q350 62 340 22 Q312 24 282 60Z" fill="#fffaf0"' + ST + '/><path d="M96 92 Q40 74 24 110 Q44 146 100 128Z M304 92 Q360 74 376 110 Q356 146 300 128Z" fill="#f2c9a8"' + ST + '/><path d="M200 44 Q306 44 304 140 Q300 180 286 196 H114 Q100 180 96 140 Q94 44 200 44Z" fill="#fffdf6"' + ST + '/><path d="M98 140 Q92 62 160 48 Q180 100 146 140 Q120 160 98 140Z" fill="#5a4a40"/><ellipse cx="200" cy="214" rx="96" ry="56" fill="#f3b3b0"' + ST + '/><ellipse cx="166" cy="206" rx="11" ry="15" fill="#7c2f2b"/><ellipse cx="234" cy="206" rx="11" ry="15" fill="#7c2f2b"/><path d="M168 244q32 16 64 0" fill="none"' + ST + '/><circle cx="146" cy="122" r="11" fill="' + INK + '" stroke="#fff" stroke-width="5"/><circle cx="254" cy="122" r="11" fill="' + INK + '"/>'
  var RIVER = '<path d="M20 40 Q100 10 180 40 Q220 60 200 100 Q180 140 240 160 Q350 180 380 262 H110 Q100 200 60 170 Q10 130 40 90 Q50 60 20 40Z" fill="#8cc4e6"' + ST + '/><path d="M80 58q30-14 60 0M96 104q24-12 48 0M130 154q26-12 52 0M180 206q30-14 60 0M250 238q24-12 48 0" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M262 118 Q252 84 288 82 Q300 58 330 74 Q362 72 358 106 Q372 134 338 136 H284 Q262 136 262 118Z" fill="#7cbf7a"' + ST + '/><path d="M310 136V160" stroke="' + INK + '" stroke-width="10" stroke-linecap="round"/>'
  out.push(Y.hear2('听一听', ['niu2', 'liu2'], [COW, RIVER], { q: '听一听，这两个，一样吗？', qs: '听一听，这两个，一样吗？{niu2}{_0.5}{liu2}{_3}', a: '不一样！一个是牛，一个是流水的流', as: '不一样。{niu2}是大牛的牛。{liu2}是流水的流。' }))

  /* 只教一个办法 */
  out.push(Y.how2('n 和 l | 捏住鼻子', [
    { c: 'n', pics: [[Y.kid('pinch'), [0, '捏住']], [Y.kid('stuck'), [1, '出不来']]], t: '读不出来', col: RED, b: 1, hit: '出不来', k: 'ni3', han: '你' },
    { c: 'l', pics: [[Y.kid('pinch'), [0, '捏住', 0.2]], [Y.kid('ok'), [2, '照样']]], t: '照样能读', col: GREEN, b: 2, hit: '照样', k: 'li3', han: '里' }],
    { beats: [P('伸出手，捏住鼻子，读一读', '有一个好办法。伸出手，捏住鼻子，读一读。'), P('捏住鼻子，n 读不出来', '{n}捏住鼻子，声音，就出不来。'), P('捏住鼻子，l 照样能读', '{l}捏住鼻子，照样，能读。')], go: '捏住鼻子试一试：', gos: '你也捏住鼻子，试一试。' }))
  out.push({ tag: 'n 和 l | 为什么', beats: [P('n 的气，从鼻子里出来', '{n}它的气，从鼻子里，出来。'), P('l 的气，从舌头两边出来', '{l}它的气，从舌头两边，出来。', { pause: 0.5 })],
    els: [Y.card(540, 225, 200, 200, 'n', 150, Y.INIC, [0, 0.1], { glow: [0, '[n]'] }), Y.mouth('nose', 540, 560, [0, 0.3], { glow: [0, '鼻子'] }), lbl(540, 805, '从鼻子出来', INK, [0, '鼻子'], { size: 54 }),
      Y.card(1380, 225, 200, 200, 'l', 150, Y.INIC, [0, 0.25], { glow: [1, '[l]'] }), Y.mouth('sides', 1380, 570, [1, 0.1], { glow: [1, '两边'] }), lbl(1380, 805, '从舌头两边出来', INK, [1, '两边'], { size: 54 })] })
  out.push(Y.pairs('n 和 l | 跟我读', [['na4', 'la4', '那', '辣'], ['nan2', 'lan2', '男', '蓝'], ['niu2', 'liu2', '牛', '流'], ['nü3', 'lü3', '女', '旅']], '一对一对，跟我读。'))

  /* 考考你 */
  out.push(Y.quiz([P('听一听，是哪一个？', '听一听，是哪一个？{lan2}{_0.5}{lan2}{_3}', { rate: '-8%' }), P('蓝天的蓝，是 l：lán', '蓝天的蓝，{l}{lan2}', { pause: 0.4 })], ['nán', 'lán'], 1, [1, '[lán]'], 170))
  var MILK = '<path d="M110 90 L150 24 H250 L290 90 V270 H110Z" fill="#fffdf6"' + ST + '/><path d="M110 90H290M150 24V6H250V24" fill="#dcebf5"' + ST + '/><path d="M110 150 Q140 130 170 150 T230 150 T290 150 V230 H110Z" fill="#8cc4e6"' + ST + '/><circle cx="200" cy="192" r="26" fill="#fffdf6"' + ST + '/><path d="M186 180q6-14 16 0M190 200q10 8 20 0" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>'
  var q2 = Y.quiz([P('牛奶的奶，是哪一个？', '牛奶的，奶，是哪一个？{_3}', { rate: '-8%' }), P('捏住鼻子读不出来，是 n：nǎi', '捏住鼻子，读不出来，是，{n}{nai3}', { pause: 0.4 })], ['nǎi', 'lǎi'], 0, [1, '[nǎi]'], 170)
  q2.els.forEach(function (e) { if (e.t !== 'think') e.x += 220 })
  q2.els.push(Y.S(400, 450, 400, 280, MILK, [0, 0.1], { scale: 1.25 }))
  out.push(q2)
  out.push(Y.quiz([P('捏住鼻子，哪一个读不出来？', '捏住鼻子，哪一个，读不出来？{_3}', { rate: '-8%' }), P('n 开头的，是 niǎo', '{n}开头的，读不出来。{niao3}小鸟的鸟。', { pause: 0.4 })], ['lù', 'niǎo', 'lí'], 1, [1, '[niǎo]'], 150))

  /* 附加：f h */
  out.push(Y.how2('f 和 h | 照镜子', [
    { c: 'f', html: Y.mid('bite'), t: '上牙碰下嘴唇', col: GREEN, b: 1, hit: '碰', k: 'fei1', han: '飞' },
    { c: 'h', html: Y.mid('puff'), t: '牙和嘴唇不碰', col: INK, b: 2, hit: '不碰', k: 'hei1', han: '黑' }],
    { beats: [P('f 和 h 分不清，就照镜子', '这两个，分不清，就照照镜子。'), P('f，上牙碰到下嘴唇', '{f}上牙，碰到下嘴唇。'), P('h，牙和嘴唇不碰', '{h}牙齿和嘴唇，不碰。')], go: '照着镜子读：', gos: '照着镜子，读一读。' }))
  out.push(Y.quiz([P('听一听，是哪一个？', '听一听，是哪一个？{hu3}{_0.5}{hu3}{_3}', { rate: '-8%' }), P('牙没有碰嘴唇，是 hǔ，老虎的虎', '牙齿，没有碰嘴唇，是，{hu3}老虎的虎。', { pause: 0.4 })], ['fǔ', 'hǔ'], 1, [1, '[hǔ]'], 180))

  /* 附加：r l */
  out.push(Y.how2('r 和 l | 舌尖碰不碰', [
    { c: 'r', html: Y.mid('upvoice'), t: '舌尖翘着，不碰', col: INK, b: 1, hit: '不碰', k: 're4', han: '热' },
    { c: 'l', html: Y.mid('lside'), t: '舌尖顶住上面', col: GREEN, b: 2, hit: '顶住', k: 'le4', han: '乐' }],
    { beats: [P('r 和 l 分不清，就看舌尖', '这两个，分不清，就看舌尖。'), P('r，舌尖翘起来，不碰上面', '{r}舌尖翘起来，不碰上面。'), P('l，舌尖顶住上面', '{l}舌尖，顶住上面。')], go: '跟我读：', gos: '跟我读。' }))
  out.push(Y.quiz([P('听一听，是哪一个？', '听一听，是哪一个？{rou4}{_0.5}{rou4}{_3}', { rate: '-8%' }), P('舌尖翘着不碰，是 ròu，吃肉的肉', '舌尖翘着，不碰，是，{rou4}吃肉的肉。', { pause: 0.4 })], ['ròu', 'lòu'], 0, [1, '[ròu]'], 170))

  out.push(Y.ending(L, '分不清，就捏住鼻子试一试', '分不清，就捏住鼻子，试一试。'))
  out.cover = Y.cover(L, '拼音 · 分清楚 · 讲解视频', '捏住鼻子试一试')
  return out
})()
if (typeof module !== 'undefined') module.exports = SCENES
