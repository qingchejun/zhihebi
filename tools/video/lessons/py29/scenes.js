/* 拼音 第 29 课 隔音符号和大写：26 个字母的顺序 → 小撇什么时候加 → 三个地方要大写。讲方法，样子照第 20 课（lessons/py20），零件在 tools/video/pinyin.js */
var SCENES = (function () {
  var Y = typeof PINYIN !== 'undefined' ? PINYIN : require('./pinyin.js')
  var P = Y.P, S = Y.S, H = Y.H, INK = H.INK, RED = H.RED, GREEN = H.GREEN, GREY = H.GREY, lbl = H.lbl, ST = Y.ST, SLOW = { rate: '-8%' }, END = { pause: 0.4 }, out = []
  var A = '字母顺序', B = '隔音符号', C = '开头要大写'
  function r(s) { return '<tspan fill="' + RED + '">' + s + '</tspan>' }
  /* 拼音字体里没有 ’，用数字字体的，绿色 */
  var Q = '<tspan font-family="Num" font-weight="700" dx="0.05em" dy="-0.05em" letter-spacing="0.09em" fill="' + GREEN + '">’</tspan><tspan dy="0.05em">\u200b</tspan>'
  function card(x, y, w, h, s, size, at, o) { return Y.card(x, y, w, h, s, size, (o && o.col) || INK, at, o) }
  function han(x, y, s, at, o) { return lbl(x, y, s, INK, at, Object.assign({ size: 110, font: 'kai' }, o || {})) }
  function until(b, dt) { return { out: [b, dt || 0], outDur: 0.1 } }
  var ROWS = ['ABCDEFG', 'HIJKLMN', 'OPQRST', 'UVWXYZ']

  out.push({ tag: null, beats: [P('小朋友，你好！', '小朋友，你好！', H.UP), P('大写字母，还有这个小撇，什么时候用？', '大写字母，还有这个小撇，什么时候用呢？')],
    els: [{ t: 'txt', x: 960, y: 150, s: '拼音 · 用得上', size: 44, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      card(500, 480, 720, 340, r('B') + 'ěijīng', 190, [0, 0.2], { glow: [1, '大写'] }), card(1420, 480, 720, 340, r('X') + 'ī' + Q + 'ān', 220, [0, 0.4], { glow: [1, '小撇'] })] })

  /* 字母顺序 */
  ;(function () {
    var e = []
    ROWS.forEach(function (R, j) { R.split('').forEach(function (c, i) {
      e.push(card(960 + (i - (R.length - 1) / 2) * 232, 232 + j * 162, 212, 142, c + '<tspan dx="14" fill="' + GREY + '">' + c.toLowerCase() + '</tspan>', 88, [0, 0.15 + j * 0.12 + i * 0.03], { glow: [j + 1, c], sfx: false }))
    }) })
    out.push({ tag: A + ' | 一起念', beats: [P('一共 26 个字母，每个都有大写', '一共，二十六个字母，每个，都有大写。跟我一起念。')].concat(ROWS.map(function (R) { return P(R.split('').join(' '), R.split('').join('，') + '。', { rate: '-12%', pause: 0.25 }) })), els: e })
  })()
  ;(function () {
    var L = 'ABDEGHNQR'.split('')
    out.push({ tag: A + ' | 大写和小写', beats: [P('这九个，大写和小写样子不一样', '这九个，大写和小写，样子不一样。'), P('多看两眼，记住它们', '多看两眼，记住它们。{_2}', END)],
      els: L.map(function (c, i) { return card(420 + (i % 3) * 540, 260 + Math.floor(i / 3) * 210, 460, 180, r(c) + '<tspan dx="70">' + c.toLowerCase() + '</tspan>', 125, [0, 0.2 + i * 0.12], { sfx: i % 3 ? false : undefined }) }) })
  })()
  out.push(Y.quiz([P('大写的 G，小写是哪一个？', '大写的，G，小写，是哪一个？{_3}', SLOW), P('是它，g', '是它。{g}', END)], ['q', 'g', 'd'], 1, [1, 0.1], 190))
  ;(function () { var q = out[out.length - 1]; q.tag = A + ' | 轮到你'; q.els.forEach(function (e) { if (e.t !== 'think') { e.y += 100 } else e.y = 800 }); q.els.push(card(960, 270, 260, 220, r('G'), 180, [0, 0.1], { glow: [1, 0.1] })) })()
  out.push({ tag: A + ' | 轮到你', beats: [P('D E F，后面是谁？', 'D，E，F，后面是谁？{_3}', SLOW), P('是 G！', '是，G！', END)],
    els: ['D', 'E', 'F'].map(function (c, i) { return card(420 + i * 360, 440, 300, 320, c, 220, [0, 0.2 + i * 0.15], { glow: [0, c] }) }).concat([card(1500, 440, 300, 320, '?', 200, [0, 0.7], { col: GREY, out: [1, 'G'], outDur: 0.06 }), card(1500, 440, 300, 320, r('G'), 220, [1, 'G'], { glow: [1, 'G'], sfx: 'ding' }), Y.think(0, 3)]) })

  /* 小撇 */
  out.push({ tag: B + ' | 听一听', beats: [P('这两个，字母一模一样', '看，这两个，字母，一模一样。'), P('听一听，读得一样吗？', '听一听，读得一样吗？{w:西安}{_0.5}{w:先}{_2}'), P('不一样！一个是西安，一个是先', '不一样！左边，是{w:西安}两个音。右边，是{w:先}一个音。', END)],
    els: [card(540, 400, 640, 340, 'xian', 220, [0, 0.2], { glow: [1, '[西安]'], glow2: [2, '[西安]'] }), card(1380, 400, 640, 340, 'xian', 220, [0, 0.4], { glow: [1, '[先]'], glow2: [2, '[先]'] }),
      han(540, 670, '西安', [2, '[西安]']), han(1380, 670, '先', [2, '[先]']), lbl(540, 800, '两个音', GREEN, [2, '两个音'], { size: 60 }), lbl(1380, 800, '一个音', GREEN, [2, '一个音'], { size: 60 })] })
  out.push({ tag: B + ' | 加个小撇', beats: [P('两个音挨在一起，就看不清了', '两个音，挨在一起，就看不清了。'), P('中间加一个小撇，隔开：xī’ān', '中间，加一个小撇，隔开。{w:西安}'), P('这个小撇，叫隔音符号', '这个小撇，叫，隔音符号。', END)],
    els: [card(600, 420, 440, 340, 'xī', 240, [0, 0.1], { track: [[[0, '挨在一起'], 140, 0, 0.5]], out: [1, '小撇'], outDur: 0.08 }), card(1320, 420, 440, 340, 'ān', 240, [0, 0.2], { track: [[[0, '挨在一起'], -140, 0, 0.5]], out: [1, '小撇'], outDur: 0.08 }),
      card(960, 420, 900, 380, 'xī' + Q + 'ān', 280, [1, '小撇'], { glow: [1, '[西安]'], sfx: 'ding' }), han(960, 700, '西安', [1, '[西安]']),
      S(921, 338, 150, 170, '<ellipse cx="75" cy="85" rx="64" ry="74" fill="none" stroke="' + GREEN + '" stroke-width="10"/>', [2, 0.2], { pileOk: true })] })
  ;(function () {
    var L = [['a', '平安', 'píng', 'ān'], ['o', '海鸥', 'hǎi', 'ōu'], ['e', '天鹅', 'tiān', 'é']]
    out.push({ tag: B + ' | 什么时候加', beats: [P('后面的音，开头是 a、o、e，就加小撇', '后面那个音，开头，是{a1}{o1}{e1}就要加小撇。')].concat(L.map(function (q) { return P(q[1] + '，' + q[2] + '’' + q[3], '{w:' + q[1] + '}', { pause: 0.45 }) })),
      els: [].concat.apply([], L.map(function (q, i) {
        var x = 380 + i * 580, c0 = q[3].charAt(0)
        return [card(x, 280, 220, 220, q[0], 190, [0, 0.2 + i * 0.1], { col: RED, glow: [0, '[' + Y.toned(q[0] + '1') + ']'], glow2: [i + 1, 0] }), card(x, 550, 540, 240, q[2] + Q + r(c0) + q[3].slice(1), 130, [i + 1, 0], { glow: [i + 1, '[' + q[1] + ']'] }), han(x, 750, q[1], [i + 1, 0.1], { size: 96 })]
      })) })
  })()
  out.push({ tag: B + ' | 轮到你', beats: [P('可爱，小撇加在哪里？', '{w:可爱}小撇，加在哪里？{_3}', SLOW), P('ài 是 a 开头，加在它前面', '后面这个音，{ai4}是，{a1}开头，小撇，加在它前面。', END)],
    els: [card(720, 420, 420, 340, 'kě', 230, [0, 0.1], { glow: [0, '[可爱]'], out: [1, '小撇'], outDur: 0.08 }), card(1200, 420, 420, 340, 'ài', 230, [0, 0.2], { glow: [0, '[可爱]'], glow2: [1, '[ài]'], out: [1, '小撇'], outDur: 0.08 }), Y.think(0, 3),
      card(960, 420, 900, 380, 'kě' + Q + r('à') + 'i', 270, [1, '小撇'], { sfx: 'ding' }), han(960, 700, '可爱', [1, 0.1])] })
  out.push({ tag: B + ' | 轮到你', beats: [P('哪一个，要加小撇？', '哪一个，要加小撇？{w:晚安}{_0.4}{w:晚饭}{_3}', SLOW), P('晚安！ān 是 a 开头', '是{w:晚安}后面这个音，是，{a1}开头。', END)],
    els: [card(540, 400, 700, 320, 'wǎn ān', 158, [0, 0.2], { glow: [0, '[晚安]'], out: [1, '[晚安]'], outDur: 0.08 }), card(1380, 400, 700, 320, 'wǎn fàn', 158, [0, 0.35], { glow: [0, '[晚饭]'], dim: [1, '[晚安]'] }), han(540, 640, '晚安', [0, 0.2], { size: 100 }), han(1380, 640, '晚饭', [0, 0.35], { size: 100, dim: [1, '[晚安]'] }),
      card(540, 400, 700, 320, 'wǎn' + Q + r('ā') + 'n', 158, [1, '[晚安]'], { glow: [1, '[晚安]'], sfx: 'ding' }), Y.think(0, 3)] })

  /* 大写 */
  function up(a, b, size, at, o) { return [card(960, 400, 1300, 340, a, size, [0, 0.2], { out: at, outDur: 0.06, glow: o && o.g0 }), card(960, 400, 1300, 340, b, size, at, { glow: at, sfx: 'ding' })] }
  out.push({ tag: C + ' | 一句话', beats: [P('这是一句话：天黑了', '这是一句话。{w:天黑了}'), P('一句话的开头，第一个字母要大写', '一句话的开头，第一个字母，要大写。', END)],
    els: up('tiān hēi le.', r('T') + 'iān hēi le.', 210, [1, '要大写'], { g0: [0, '[天黑了]'] }).concat([han(960, 680, '天黑了。', [0, 0.3])]) })
  out.push({ tag: C + ' | 人的名字', beats: [P('这是一个人的名字：李小明', '这是，一个人的名字。{w:李小明}'), P('姓的开头，大写', '姓的开头，大写。'), P('名的开头，也大写', '名的开头，也大写。'), P('小和明连着写，只大写一次', '小，和，明，连着写，只大写一次。', END)],
    els: [card(520, 400, 360, 340, 'lǐ', 220, [0, 0.2], { glow: [0, '[李小明]'], out: [1, '大写'], outDur: 0.06 }), card(520, 400, 360, 340, r('L') + 'ǐ', 220, [1, '大写'], { glow: [1, '大写'], sfx: 'ding' }),
      card(1210, 400, 940, 340, 'xiǎomíng', 184, [0, 0.2], { glow: [0, '[李小明]'], out: [2, '大写'], outDur: 0.06 }), card(1210, 400, 940, 340, r('X') + 'iǎomíng', 184, [2, '大写'], { glow: [2, '大写'], glow2: [3, '只大写'], sfx: 'ding' }),
      han(520, 665, '李', [0, 0.3]), han(1210, 665, '小明', [0, 0.3]), lbl(520, 795, '姓', GREEN, [1, 0], { size: 64 }), lbl(1210, 795, '名', GREEN, [2, 0], { size: 64 })] })
  out.push({ tag: C + ' | 地方的名字', beats: [P('这是一个地方的名字：北京', '这是，一个地方的名字。{w:北京}'), P('第一个字母，也要大写', '第一个字母，也要大写。', END)],
    els: up('běijīng', r('B') + 'ěijīng', 240, [1, '也要大写'], { g0: [0, '[北京]'] }).concat([han(960, 680, '北京', [0, 0.3])]) })
  out.push({ tag: C + ' | 轮到你', beats: [P('王力，哪几个字母要大写？', '{w:王力}，是一个人的名字，哪几个字母，要大写？{_3}', SLOW), P('姓的开头，名的开头，两个', '姓的开头，名的开头。一共两个。', END)],
    els: [card(620, 400, 560, 340, 'wáng', 176, [0, 0.2], { glow: [0, '[王力]'], out: [1, '姓'], outDur: 0.06 }), card(1300, 400, 560, 340, 'lì', 176, [0, 0.2], { glow: [0, '[王力]'], out: [1, '名'], outDur: 0.06 }),
      card(620, 400, 560, 340, r('W') + 'áng', 176, [1, '姓'], { glow: [1, '姓'], sfx: 'ding' }), card(1300, 400, 560, 340, r('L') + 'ì', 176, [1, '名'], { glow: [1, '名'], sfx: 'ding' }), han(620, 655, '王', [0, 0.3]), han(1300, 655, '力', [0, 0.3]), Y.think(0, 3, 800)] })

  /* 考考你 */
  function pick(L, right, at, size, w) { var g = w + 60; return L.map(function (s, i) { return card(960 + (i - (L.length - 1) / 2) * g, 440, w, 270, s, size, [0, 0.2 + i * 0.15], i === right ? { glow: at } : { dim: at }) }).concat([Y.ok(960 + (right - (L.length - 1) / 2) * g, 440, w, 270, at), Y.think(0, 3)]) }
  out.push({ tag: '考考你', beats: [P('听一听，是哪一个？', '听一听，是哪一个？{w:饥饿}{_0.5}{w:饥饿}{_3}', SLOW), P('两个音，中间有小撇：饥饿', '两个音，中间，有小撇。{w:饥饿}', END)], els: pick(['jiè', 'jī' + Q + 'è'], 1, [1, 0.1], 190, 560) })
  out.push({ tag: '考考你', beats: [P('四川，哪一个写对了？', '{w:四川}，是地方的名字。哪一个，写对了？{_3}', SLOW), P('只有第一个字母大写', '只有，第一个字母，大写。', END)], els: pick(['sìchuān', 'SìChuān', 'Sìchuān'], 2, [1, 0.1], 112, 520) })

  out.push({ tag: '今天学会了', beats: [P('a o e 开头，前面加小撇', '后面的音，是{a1}{o1}{e1}开头，前面，加小撇。'), P('一句话、人名、地名，开头大写', '一句话，人的名字，地方的名字，开头，要大写。'), P('快去练习纸上试试吧！', '快去练习纸上，试试吧！', H.UP)],
    els: [card(960, 270, 660, 230, 'Xī' + Q + r('ā') + 'n', 165, [0, 0.2], { glow: [0, '加小撇'] })].concat([['T', 'iān hēi le.', '一句话', 84], ['L', 'ǐ Xiǎomíng', '人的名字', 79], ['B', 'ěijīng', '地方的名字', 104]].map(function (q, i) {
      var x = 380 + i * 580; return card(x, 540, 490, 190, r(q[0]) + (i === 1 ? 'ǐ ' + r('X') + 'iǎomíng' : q[1]), q[3], [1, q[2], -0.1], { glow: [1, '要大写'] })
    }), [[380, '一句话'], [960, '人的名字'], [1540, '地方的名字']].map(function (q) { return lbl(q[0], 705, q[1], GREEN, [1, q[1]], { size: 60 }) }), [{ t: 'tape', x: 960, y: 830, s: '快去练习纸上试试吧！', size: 50, at: [2, 0.1] }]) })
  out.cover = { tag: null, els: [{ t: 'txt', x: 960, y: 115, s: '拼音 · 用得上 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 }, { t: 'txt', x: 960, y: 880, s: '小撇什么时候加，哪里要大写', size: 76, color: RED, font: 'kl', at: 0 },
    card(960, 330, 900, 320, r('X') + 'ī' + Q + 'ān', 260, 0), card(520, 650, 700, 240, r('B') + 'ěijīng', 150, 0), card(1400, 650, 700, 240, 'A a  B b', 140, 0)] }
  return out
})()
if (typeof module !== 'undefined') module.exports = SCENES
