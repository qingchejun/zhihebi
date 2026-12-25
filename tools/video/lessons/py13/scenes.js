/* 拼音 第 13 课 ang eng ing ong：收尾舌根往后抬、嘴不闭；ying 直接读；an 和 ang 比收尾。零件在 tools/video/pinyin.js */
var SCENES = (function () {
  var Y = typeof PINYIN !== 'undefined' ? PINYIN : require('./pinyin.js')
  var P = Y.P, INK = Y.H.INK, ST = Y.ST, out = []
  var L = ['ang', 'eng', 'ing', 'ong']
  out.push(Y.opening(L, '四个音，收尾都是 ng，嘴巴不闭上', '今天这四个音，读到最后，嘴巴，都不闭上。', '拼音 · 认字母'))
  out.push(Y.nasal('ang', { p: '看，大象帮小狗过桥', ps: '看，大象，帮小狗，过桥。', hit: '帮', l: '嘴先张大', m: '嘴先张大，舌头最里面往后抬', ms: '嘴巴，先张大。{a1}舌头最里面，往后抬，嘴巴，不闭上。', a2: [2, '往后抬'], mid: true, r: '大象帮小狗过桥' }))
  out.push(Y.nasal('eng', { p: '看，怪兽等小狗过桥', ps: '看，小怪兽，等小狗，过桥。', hit: '等', l: '嘴先半开', m: '嘴先半开，舌根往后抬', ms: '嘴巴，先半开。{e1}舌根，往后抬。', a2: [2, '往后抬'], r: '怪兽等小狗过桥' }))
  out.push(Y.nasal('ing', { p: '看，蜡烛领小狗过桥', ps: '看，蜡烛，领着小狗，过桥。', hit: '领着', l: '先像在笑', m: '嘴先像在笑，舌根往后抬', ms: '嘴巴，先像在笑。{i1}舌根，往后抬。', a2: [2, '往后抬'], r: '蜡烛领小狗过桥' }))
  /* ong 里的 o 不读「喔」，嘴形那句不单念 */
  out.push(Y.nasal('ong', { p: '看，圆圈送小狗过桥', ps: '看，圆圈，送小狗，过桥。', hit: '送', l: '嘴先拢圆', m: '嘴先拢圆，舌根往后抬', ms: '嘴巴，先拢圆。舌根，往后抬。', a1: [2, '拢圆'], a2: [2, '往后抬'], r: '圆圈送小狗过桥' }))

  out.push(Y.turn('y', 'ang2', 'yang2', '自己拼一拼。'))
  out.push(Y.turn('f', 'eng1', 'feng1', '再来一个。'))
  out.push(Y.turn('h', 'ong2', 'hong2', '还有一个。'))
  out.push(Y.blend3('x', 'i', 'ong2', 'xiong2'))

  var wh = Y.whole1('y', 'ing', 'ying1', ['ying'])
  wh.beats[0] = P('这一个，很特别', '这一个，很特别。')
  out.push(wh)
  out.push(Y.whole2([{ k: 'ying1', s: '一只老鹰' }]))

  out.push(Y.two('an', 'ang', { side: true, at: ['顶住', '往后抬'],
    b0: P('这两个，只有收尾不一样', '这两个，只有收尾，不一样。'),
    b1: P('an，最后舌尖顶住', '这个，最后，舌尖顶住。{an1}{_0.4}{an1}'),
    b2: P('ang，最后舌根往后抬', '这个，最后，舌根往后抬。{ang1}{_0.4}{ang1}'),
    b3: P('读完停住：舌尖顶着是 an，空着是 ang', '读完，停住不动。舌尖顶着，是，{an1}舌尖空着，是，{ang1}') }))

  out.push(Y.lipQuiz(['an', 'ang'], 1, '舌根往后抬，是 ang', '舌根，往后抬，是，{ang1}', true))
  out.push(Y.quiz([P('听一听，是哪一个？', '听一听，是哪一个？{ing1}{_0.5}{ing1}{_3}', { rate: '-8%' }), P('先像在笑，是 ing', '先像在笑，是，{ing1}', { pause: 0.4 })], ['eng', 'ong', 'ing'], 2, [1, '[īng]']))
  var star = function (x, y, z, c) { return '<path transform="translate(' + x + ',' + y + ') scale(' + z + ')" d="M0 -60L18 -20L62 -16L28 12L40 56L0 32L-40 56L-28 12L-62 -16L-18 -20Z" fill="' + c + '"' + ST + '/>' }
  var STAR = '<rect x="20" y="20" width="440" height="360" rx="40" fill="#3f5f94"' + ST + '/>' + star(240, 190, 1.7, '#ffe27a') + '<circle cx="216" cy="184" r="9" fill="' + INK + '"/><circle cx="264" cy="184" r="9" fill="' + INK + '"/><path d="M224 210q16 16 32 0" fill="none"' + ST + '/>' + star(98, 100, 0.65, '#ffe27a') + star(388, 104, 0.75, '#ffe27a') + star(96, 306, 0.7, '#ffe27a') + star(390, 310, 0.6, '#ffe27a')
  out.push(Y.word(['xing1', 'xing0'], '星星', STAR, '{w:星星}'))

  out.push(Y.ending(L, '四个音，再读一遍', '四个音，再读一遍。'))
  out.cover = Y.cover(L, '拼音 · 认字母 · 讲解视频', '舌根往后抬 · 嘴巴不闭上')
  return out
})()
if (typeof module !== 'undefined') module.exports = SCENES
