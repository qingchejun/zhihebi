/* 拼音 第 16 课 平舌和翘舌：只看舌尖，平着还是翘起来。三组各一章。零件在 tools/video/pinyin.js */
var SCENES = (function () {
  var Y = typeof PINYIN !== "undefined" ? PINYIN : require("./pinyin.js")
  var P = Y.P, INK = Y.H.INK, GREEN = Y.H.GREEN, lbl = Y.H.lbl, D = Y.DRAW, SLOW = { rate: "-8%" }, END = { pause: 0.4 }, out = []
  var FLAT = [222, 140], UP = [200, 110]
  function side(c, k, han, b, up, m, t) { var p = up ? UP : FLAT; return { c: c, html: Y.ring(m, p[0], p[1]), t: t || (up ? '舌尖翘起来' : '舌尖平平的'), col: up ? GREEN : INK, b: b, hit: up ? '翘' : '平', k: k, han: han } }
  function ask(ks, i, q, s) { return [P('听一听，是哪一个？', '听一听，是哪一个？{' + ks[i] + '}{_0.5}{' + ks[i] + '}{_3}', SLOW), P(q, s, END)] }
  out.push(Y.opening(['z', 'zh', 'c', 'ch', 's', 'sh'], '这几对，听起来很像，怎么分？', '这几对字母，听起来很像，怎么分呢？', '拼音 · 分清楚'))

  /* z zh */
  out.push(Y.hear2('z 和 zh | 听一听', ['zu2', 'zhu2'], [D.ball, D.bamboo], { q: '听一听，这两个，一样吗？', qs: '听一听，这两个，一样吗？{zu2}{_0.5}{zhu2}{_3}', a: '不一样！足球的足，竹子的竹', as: '不一样。{zu2}是足球的足。{zhu2}是竹子的竹。' }))
  out.push(Y.how2('z 和 zh | 舌尖平还是翘', [side('z', 'zao3', '早', 1, 0, 'flat'), side('zh', 'zhao3', '找', 2, 1, 'up')],
    { beats: [P('只看舌尖：平着，还是翘起来', '办法很简单，只看舌尖。'), P('z，舌尖平平的', '{z}舌尖，平平的。'), P('zh，舌尖翘起来', '{zh}舌尖，翘起来。')], go: '跟我读：', gos: '跟我读。' }))
  out.push(Y.pairs('z 和 zh | 跟我读', [['zai1', 'zhai1', '栽', '摘'], ['zu1', 'zhu1', '租', '猪']], '一对一对，跟我读。'))
  out.push(Y.quiz(ask(['zi4', 'zhi4'], 0, '舌尖平平的，是 zì，写字的字', '舌尖，平平的，是，{zi4}写字的字。'), ['zì', 'zhì'], 0, [1, '[zì]'], 180))

  /* c ch */
  out.push(Y.how2('c 和 ch | 舌尖平还是翘', [side('c', 'cao3', '草', 0, 0, 'flatair'), side('ch', 'chao3', '吵', 1, 1, 'upair')],
    { beats: [P('c，舌尖平平的，喷出一股气', '{c}舌尖，平平的，喷出一股气。'), P('ch，舌尖翘起来，喷出一股气', '{ch}舌尖，翘起来，再喷出一股气。')], go: '跟我读：', gos: '跟我读。' }))
  out.push(Y.pairs('c 和 ch | 跟我读', [['ca1', 'cha1', '擦', '插'], ['cun1', 'chun1', '村', '春']]))
  out.push(Y.picQuiz(Y.quiz([P('虫子的虫，是哪一个？', '虫子的，虫，是哪一个？{_3}', SLOW), P('舌尖翘起来，是 chóng', '舌尖，翘起来，是，{chong2}', END)], ['cóng', 'chóng'], 1, [1, '[chóng]'], 122), D.worm))

  /* s sh */
  out.push(Y.how2('s 和 sh | 舌尖平还是翘', [side('s', 'si4', '四', 0, 0, 'flathiss'), side('sh', 'shi4', '是', 1, 1, 'uphiss')],
    { beats: [P('s，舌尖平平的，气慢慢出来', '{s}舌尖，平平的，气，慢慢出来。'), P('sh，舌尖翘起来，气慢慢出来', '{sh}舌尖，翘起来，气，慢慢出来。')], go: '跟我读：', gos: '跟我读。' }))
  out.push(Y.pairs('s 和 sh | 跟我读', [['san1', 'shan1', '三', '山'], ['su1', 'shu1', '苏', '书']]))
  out.push(Y.picQuiz(Y.quiz([P('雨伞的伞，是哪一个？', '雨伞的，伞，是哪一个？{_3}', SLOW), P('舌尖平平的，是 sǎn', '舌尖，平平的，是，{san3}', END)], ['sǎn', 'shǎn'], 0, [1, '[sǎn]'], 135), D.umbrella))
  out.push(Y.quiz([P('找一找，哪一个舌尖要翘起来？', '找一找，哪一个，舌尖，要翘起来？{_3}', SLOW), P('后面有 h，舌尖就翘起来：shí', '后面有，{h}舌尖，就翘起来。{shi2}', END)], ['sè', 'cū', 'shí'], 2, [1, '[shí]'], 180))

  out.push(Y.endGrid([['z', 'c', 's'], ['zh', 'ch', 'sh']], { sub: '舌尖平着，还是翘起来，试一试', say: '舌尖，平着，还是翘起来，试一试。', key: function (c) { return c }, order: ['z', 'zh', 'c', 'ch', 's', 'sh'], col: Y.INIC }))
  out.cover = Y.coverGrid([['z', 'c', 's'], ['zh', 'ch', 'sh']], '拼音 · 分清楚 · 讲解视频', '舌尖平着，还是翘起来', { col: Y.INIC })
  return out
})()
if (typeof module !== "undefined") module.exports = SCENES
