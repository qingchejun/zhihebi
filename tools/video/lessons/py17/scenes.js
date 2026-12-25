/* 拼音 第 17 课 前后鼻音：读完停住，舌尖顶住还是舌根往后抬。三组各一章，侧面的嘴用第 12、13 课那套。零件在 tools/video/pinyin.js */
var SCENES = (function () {
  var Y = typeof PINYIN !== "undefined" ? PINYIN : require("./pinyin.js")
  var P = Y.P, INK = Y.H.INK, GREEN = Y.H.GREEN, lbl = Y.H.lbl, D = Y.DRAW, SLOW = { rate: "-8%" }, END = { pause: 0.4 }, out = []
  function side(c, k, han, b, i) { var ng = /ng$/.test(c); return { c: c, lip: [c, true], y: i, t: ng ? '舌根往后抬' : '舌尖顶住', col: ng ? GREEN : INK, b: b, hit: ng ? '往后' : '顶住', k: k, han: han } }
  function how(c1, c2, ks, han, head) {
    var h = head ? 1 : 0
    return Y.how2(c1 + ' 和 ' + c2 + ' | 看收尾', [side(c1, ks[0], han[0], h, 1), side(c2, ks[1], han[1], h + 1, 2)],
      { how: 'fin', beats: (head ? [head] : []).concat([P(c1 + '，最后舌尖顶住', '{' + c1 + '1}最后，舌尖，顶住。'), P(c2 + '，最后舌根往后抬', '{' + c2 + '1}最后，舌根，往后抬。')]), go: '跟我读：', gos: '跟我读。' })
  }
  out.push(Y.opening(['an', 'en', 'in', 'ang', 'eng', 'ing'], '这几对，只有收尾不一样，怎么分？', '这几对，只有收尾，不一样，怎么分呢？', '拼音 · 分清楚'))

  /* an ang */
  out.push(Y.hear2('an 和 ang | 听一听', ['wan3', 'wang3'], [D.bowl, D.net], { how: 'fin', size: 180, q: '听一听，这两个，一样吗？', qs: '听一听，这两个，一样吗？{wan3}{_0.5}{wang3}{_3}', a: '不一样！饭碗的碗，渔网的网', as: '不一样。{wan3}是饭碗的碗。{wang3}是渔网的网。' }))
  out.push(how('an', 'ang', ['shan1', 'shang1'], ['山', '伤'], P('读完停住，想想舌头在哪里', '读完，停住不动，想一想，舌头，在哪里。')))
  out.push(Y.pairs('an 和 ang | 跟我读', [['fan4', 'fang4', '饭', '放'], ['lan2', 'lang2', '蓝', '狼']], '一对一对，跟我读。', 'fin'))
  out.push(Y.lipQuiz(['an', 'ang'], 0, '舌尖顶住，是 an', '舌尖，顶住，是，{an1}', true))

  /* en eng */
  out.push(how('en', 'eng', ['fen1', 'feng1'], ['分', '风']))
  out.push(Y.pairs('en 和 eng | 跟我读', [['shen1', 'sheng1', '身', '生'], ['pen2', 'peng2', '盆', '朋']], '', 'fin'))
  out.push(Y.picQuiz(Y.quiz([P('大门的门，是哪一个？', '大门的，门，是哪一个？{_3}', SLOW), P('舌尖顶住，是 mén', '舌尖，顶住，是，{men2}', END)], ['mén', 'méng'], 0, [1, '[mén]'], 135), D.door))

  /* in ing */
  out.push(how('in', 'ing', ['xin1', 'xing1'], ['心', '星']))
  out.push(Y.pairs('in 和 ing | 跟我读', [['lin2', 'ling2', '林', '铃'], ['jin1', 'jing1', '今', '京']], '', 'fin'))
  out.push(Y.quiz([P('听一听，是哪一个？', '听一听，是哪一个？{qing2}{_0.5}{qing2}{_3}', SLOW), P('舌根往后抬，是 qíng，晴天的晴', '舌根，往后抬，是，{qing2}晴天的晴。', END)], ['qín', 'qíng'], 1, [1, '[qíng]'], 150))
  out.push(Y.picQuiz(Y.quiz([P('小床的床，是哪一个？', '小床的，床，是哪一个？{_3}', SLOW), P('舌根往后抬，是 chuáng', '舌根，往后抬，是，{chuang2}', END)], ['chuán', 'chuáng'], 1, [1, '[chuáng]'], 98), D.bed))

  out.push(Y.endGrid([['an', 'en', 'in'], ['ang', 'eng', 'ing']], { sub: '分不清，就读完停住，想想舌头在哪', say: '分不清，就读完停住，想想舌头在哪里。', order: ['an', 'ang', 'en', 'eng', 'in', 'ing'] }))
  out.cover = Y.coverGrid([['an', 'en', 'in'], ['ang', 'eng', 'ing']], '拼音 · 分清楚 · 讲解视频', '舌尖顶住，还是舌根往后抬', { size: 170 })
  return out
})()
if (typeof module !== "undefined") module.exports = SCENES
