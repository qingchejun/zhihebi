/* 拼音 第 19 课 四个声调：调变了，意思就变了；不确定就把四声念一遍。三组各一章，小汽车走路是第 1 课那套（lane）。零件在 tools/video/pinyin.js */
var SCENES = (function () {
  var Y = typeof PINYIN !== "undefined" ? PINYIN : require("./pinyin.js")
  var P = Y.P, INK = Y.H.INK, GREEN = Y.H.GREEN, lbl = Y.H.lbl, D = Y.DRAW, SLOW = { rate: "-8%" }, END = { pause: 0.4 }, out = []
  var X = [270, 730, 1190, 1650], A4 = ['ā', 'á', 'ǎ', 'à']
  function you(b, x, n, d, y) { return Y.you(b, x, y || 808, n, d) }
  out.push({ tag: null, beats: [P('小朋友，你好！', '小朋友，你好！', Y.H.UP), P('四个声调，听起来有点像，怎么分？', '四个声调，听起来，有点像，怎么分呢？')],
    els: [{ t: 'txt', x: 960, y: 105, s: '拼音 · 分清楚', size: 44, color: Y.H.GREY, font: 'kai', at: 0, anim: 'fade' }].concat(Y.lane(X.map(function (x, i) { return { x: x, n: i + 1, s: A4[i], at: [0, 0.1 + i * 0.15], go: [[1, 0.3 + i * 0.45]], size: 200 } }))) })

  /* 二声、三声 */
  out.push(Y.hear2('二声和三声 | 听一听', ['yu2', 'yu3'], [D.fish, D.rain], { how: 'no', q: '听一听，这两个，一样吗？', qs: '听一听，这两个，一样吗？{yu2}{_0.5}{yu3}{_3}', a: '不一样！一个是小鱼，一个是下雨', as: '不一样。{yu2}是小鱼的鱼。{yu3}是下雨的雨。' }))
  out.push({ tag: '二声和三声 | 边画边读', beats: [P('二声，一路往上', '二声，一路往上。{yu2}{_0.4}{yu2}'), P('三声，先下去，再上来', '三声，先下去，再上来。{yu3}{_0.4}{yu3}'), P('伸出手，边画边读', '伸出手，边画边读。{yu2}{_1.6}{yu3}{_1.6}', { pause: 0.3 })],
    els: Y.lane([{ x: 540, n: 2, s: 'yú', at: [0, 0.2], go: [[0, '[yú]'], [0, '[yú]#2'], [2, '[yú]'], [2, '☆#1', 0.4]], size: 160, y: 632 }, { x: 1380, n: 3, s: 'yǔ', at: [1, 0], go: [[1, '[yǔ]'], [1, '[yǔ]#2'], [2, '[yǔ]'], [2, '☆#2', 0.4]], size: 160, y: 632 }]).concat([you(2, 540, 1, 1.6), you(2, 1380, 2, 1.6)]) })
  out.push(Y.pairs('二声和三声 | 跟我读', [['tu2', 'tu3', '图', '土'], ['ba2', 'ba3', '拔', '把']], '一对一对，跟我读。', 'no'))
  out.push(Y.quiz([P('听一听，是哪一个？', '听一听，是哪一个？{ma3}{_0.5}{ma3}{_3}', SLOW), P('先下去，再上来，是 mǎ，小马的马', '先下去，再上来，是，{ma3}小马的马。', END)], ['má', 'mǎ'], 1, [1, '[mǎ]'], 190))

  /* 四声混着 */
  out.push(Y.tangs('四个声调 | 意思不一样', P('调变了，意思就变了', '调变了，意思，就变了。跟我读。'), [{ k: 'tang1', s: '喝汤的汤', html: D.soup }, { k: 'tang2', s: '糖果的糖', html: D.candy }, { k: 'tang3', s: '躺下的躺', html: D.lie }, { k: 'tang4', s: '好烫的烫', html: D.hot }]))
  ;(function () {
    var ks = ['tu1', 'tu2', 'tu3', 'tu4'], Q = [0, 0.2]
    out.push({ tag: '四个声调 | 念一遍', beats: [P('听一听，这是第几声？', '听一听，这是第几声？{tu4}{_0.5}{tu4}{_0.5}'), P('不确定，就把四声念一遍', '不确定，就把四声，念一遍。{tu1}{_0.2}{tu2}{_0.2}{tu3}{_0.2}{tu4}'), P('对上了，是四声：tù，兔子的兔', '对上了，是第四声。{tu4}兔子的兔。', { pause: 0.5 })],
      els: [Y.card(960, 420, 520, 340, 'tu', 230, INK, Q, { glow: [0, '[tù]'], glow2: [0, '[tù]#2'], out: [1, 0], outDur: 0.15 }), lbl(960, 690, '第几声？', INK, Q, { size: 70, out: [1, 0], outDur: 0.15 })]
        .concat(Y.lane(ks.map(function (k, i) { return { x: X[i], n: i + 1, s: Y.toned(k), at: [1, 0.1 + i * 0.1], go: [[1, Y.tag(k)]].concat(i === 3 ? [[2, '[tù]']] : []), size: 170, y: 645 } })),
          [Y.ok(1662, 445, 430, 560, [2, '第四声'])]) })
  })()
  out.push(Y.quiz([P('听一听，是哪一个？在心里念一遍四声', '听一听，是哪一个？{guo3}{_0.4}{guo3}在心里，把四声念一遍。{_4}', SLOW), P('是三声，guǒ，水果的果', '是第三声。{guo3}水果的果。', END)], ['guō', 'guó', 'guǒ', 'guò'], 2, [1, '第三声'], 130))
  out[out.length - 1].els[out[out.length - 1].els.length - 1] = Y.think(0, 4)

  /* 两个字连起来 */
  out.push(Y.hear2('两个字连起来 | 听一听', ['w:大鱼', 'w:大雨'], [D.fish, D.rain], { show: ['dà yú', 'dà yǔ'], size: 170, q: '听一听，这两个词，一样吗？', qs: '听一听，这两个词，一样吗？{w:大鱼}{_0.5}{w:大雨}{_3}', a: '不一样！一个是大鱼，一个是下大雨', as: '不一样。{w:大鱼}是一条大鱼。{w:大雨}是下大雨。' }))
  ;(function () {
    var W = [['大鱼', 2, 'yú', 'yu2'], ['大雨', 3, 'yǔ', 'yu3']]
    out.push({ tag: '两个字连起来 | 先分开，再连上', beats: W.map(function (w, i) { return P(i ? 'dà，yǔ，连起来：dà yǔ' : '先一个一个读，再连起来：dà yú', (i ? '' : '先一个一个读，再连起来。') + '{da4}{' + w[3] + '}{_0.2}{w:' + w[0] + '}') }).concat([P('跟我读：dà yú，dà yǔ', '跟我读。{w:大鱼}{_1.6}{w:大雨}{_1.6}', { pause: 0.3 })]),
      els: [].concat.apply([], W.map(function (w, i) {
        var g = '[' + w[0] + ']', at = i ? [1, 0] : [0, 0.2]
        return Y.lane([{ x: X[i * 2], n: 4, s: 'dà', at: at, go: [[i, '[dà]'], [i, g], [2, g]], size: 160, y: 632 }, { x: X[i * 2 + 1], n: w[1], s: w[2], at: at, go: [[i, '[' + w[2] + ']'], [i, g, 0.4], [2, g, 0.4]], size: 160, y: 632 }]).concat([you(2, X[i * 2] + 230, i + 1, 1.6)])
      })) })
  })()
  out.push(Y.pairs('两个字连起来 | 跟我读', [['w:看书', 'w:看树', '看书', '看树', 'kàn shū', 'kàn shù'], ['w:小花', 'w:小画', '小花', '小画', 'xiǎo huā', 'xiǎo huà']], '', 'no'))
  out.push(Y.quiz([P('听一听，是哪一个？', '听一听，是哪一个？{w:睡觉}{_0.5}{w:睡觉}{_3}', SLOW), P('两个都是四声，是睡觉', '两个，都是第四声。{w:睡觉}', END)], ['shuǐ jiǎo', 'shuì jiào'], 1, [1, '第四声'], 84))
  out[out.length - 1].els.forEach(function (e) { if (e.t !== 'think') { e.x = 960 + (e.x - 960) * 1.32; e.scale = 1.25 } })
  out[out.length - 1].els.push(Y.S(960, 770, 400, 280, D.bed, [1, '[睡觉]'], { scale: 0.75, sfx: 'ding' }))

  out.push({ tag: '今天学会了', beats: [P('不确定，就把四声念一遍', '不确定，就把四声，念一遍。{a1}{_0.4}{a2}{_0.4}{a3}{_0.4}{a4}', { pause: 0.3 }), P('快去练习纸上试试吧！', '快去练习纸上，试试吧！', Y.H.UP)],
    els: Y.lane(X.map(function (x, i) { return { x: x, n: i + 1, s: A4[i], at: [0, 0.2], go: [[0, '[' + A4[i] + ']']], size: 180, y: 645 } })).concat([{ t: 'tape', x: 960, y: 848, s: '快去练习纸上试试吧！', size: 50, at: [1, 0.1] }]) })
  out.cover = { tag: null, els: [{ t: 'txt', x: 960, y: 105, s: '拼音 · 分清楚 · 讲解视频', size: 44, color: Y.H.GREY, font: 'kai', at: 0 }, { t: 'txt', x: 960, y: 885, s: '调变了，意思就变了', size: 72, color: Y.H.RED, font: 'kl', at: 0 }].concat(Y.lane(X.map(function (x, i) { return { x: x, n: i + 1, s: A4[i], at: 0, size: 240, y: 680 } }))) }
  return out
})()
if (typeof module !== "undefined") module.exports = SCENES
