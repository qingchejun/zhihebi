/* 二上 21 剪拼成正方形 · 讲解视频分镜（2026-12-25，method 三招，招名和口诀照讲解页）
 * 先想一想：每行 9 格、4 行的长方形，只剪一刀能拼成正方形吗？悬念，到第二招揭晓。
 * 第一招 先数格子，定边长：9 × 4 = 36 → 每边 6 格；不规则图 3 + 3 + 5 + 7 + 7 = 25 → 5；你来试 8 块每块 2 格 = 16 → 4。
 * 第二招 剪一刀，挪过去补缺口：台阶剪法（右块往左 3 格、往上 2 格）；16 格的图多出 2 列正好补缺口，别的剪法放不进；你来试三选一（要转一转）。
 * 第三招 先算每块几格，再看字：4 × 4 分 4 块「春夏秋冬」；你来试 3 × 4「红黄蓝」三选一。
 * 挑战：25 格的图，每边几格、哪种剪法。拓展：lesson.think，只问不答。
 * 本课画法：bl('aab/abb', 'a', …) 只画写着某个字母的格子，一块一个元素，能 move、rot；字用 letters()；cutPath() 沿格线的剪刀线。
 * 每种剪法、分法都用题库的 fits() / tilings() 核过：对的拼得成，错的怎么转怎么翻都拼不成。 */
var SCENES = (function () {
  var H = typeof HELPERS !== 'undefined' ? HELPERS : require('./helpers.js')
  var RED = H.RED, BLUE = H.BLUE, GREEN = H.GREEN, GREY = H.GREY, ORANGE = H.ORANGE, INK = H.INK
  var B = H.B, Q = H.Q, Q5 = H.Q5, OK = H.OK, UP = H.UP, cat = H.cat, rep = H.rep, add = H.add, lbl = H.lbl, num = H.num, fill = H.fill, svg = H.svg, node = H.node
  var cross = H.cross, stamp = H.stamp, check = H.check, slot = H.slot, think = H.think, ask = H.ask, expr = H.expr, brace = H.brace
  var S = [], CW = '#fff6dc', CB = '#a9c8ea', CO = '#f6cf8a', CG = '#bfe0b4', CP = '#f3b9b2'
  var M = {
    name: '剪拼成正方形', w: 460, rows: true, fs: 48,
    sit: ['拼成的正方形每边几格', '怎么剪能拼成正方形', '分成一样的几块'],
    mov: ['① 先数格子，定边长', '② 剪一刀，挪过去补缺口', '③ 先算每块几格，再看字'],
    kw: [[0, 0.2], [1, 0], [2, 0]], kw2: [[0, '先数'], [1, '剪一刀'], [2, '先算']]
  }
  /* 一块：str 里等于 ch 的格子（ch = '*' 全部非点），X、Y 是整张图左上角 */
  function list(str, ch) { var o = []; str.split('/').forEach(function (r, i) { r.split('').forEach(function (x, j) { if (x !== '.' && (ch === '*' || x === ch)) o.push([i, j]) }) }); return o }
  function bl(str, ch, X, Y, g, color, at, o) {
    o = o || {}
    var cs = list(str, ch), r0 = Math.min.apply(null, cs.map(function (c) { return c[0] })), c0 = Math.min.apply(null, cs.map(function (c) { return c[1] })), R = Math.max.apply(null, cs.map(function (c) { return c[0] })), C = Math.max.apply(null, cs.map(function (c) { return c[1] })), h = {}, d = '', p = 5
    cs.forEach(function (c) { h[c.join()] = 1 })
    var html = cs.map(function (c) {
      var x = p + (c[1] - c0) * g, y = p + (c[0] - r0) * g
      if (!h[(c[0] - 1) + ',' + c[1]]) d += 'M' + x + ' ' + y + 'h' + g
      if (!h[(c[0] + 1) + ',' + c[1]]) d += 'M' + x + ' ' + (y + g) + 'h' + g
      if (!h[c[0] + ',' + (c[1] - 1)]) d += 'M' + x + ' ' + y + 'v' + g
      if (!h[c[0] + ',' + (c[1] + 1)]) d += 'M' + (x + g) + ' ' + y + 'v' + g
      return '<rect x="' + x + '" y="' + y + '" width="' + g + '" height="' + g + '" fill="' + color + '" stroke="#a99c88" stroke-width="2.5"/>'
    }).join('') + '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="' + (o.sw || 6) + '" stroke-linecap="square"/>'
    return svg(X + c0 * g - p, Y + r0 * g - p, (C - c0 + 1) * g + 2 * p, (R - r0 + 1) * g + 2 * p, html, at, { out: o.out, outDur: o.outDur, move: o.move, anim: o.anim || 'fade', dim: o.dim })
  }
  /* 空位：红虚线框 */
  function hole(X, Y, g, r, c, h, w, at, o) { return svg(X + c * g, Y + r * g, w * g, h * g, '<rect x="6" y="6" width="' + (w * g - 12) + '" height="' + (h * g - 12) + '" fill="rgba(217,68,58,0.10)" stroke="' + RED + '" stroke-width="6" stroke-dasharray="16 11"/>', at, { anim: 'pop', out: o && o.out, glow: o && o.glow }) }
  /* 剪刀线：格子坐标的折线 */
  function cutPath(X, Y, g, ps, at, o) {
    var xs = ps.map(function (p) { return X + p[0] * g }), ys = ps.map(function (p) { return Y + p[1] * g }), x0 = Math.min.apply(null, xs) - 10, y0 = Math.min.apply(null, ys) - 10, w = Math.max.apply(null, xs) - x0 + 10, h = Math.max.apply(null, ys) - y0 + 10
    return svg(x0, y0, w, h, '<path ' + H.AP + ' d="M' + xs.map(function (x, i) { return (x - x0) + ' ' + (ys[i] - y0) }).join('L') + '" fill="none" stroke="' + RED + '" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>', at, { draw: true, dur: (o && o.dur) || 0.9, out: o && o.out })
  }
  function letters(str, X, Y, g, at, fn) { var e = []; str.split('/').forEach(function (r, i) { r.split('').forEach(function (x, j) { var o = fn ? fn(i, j, x) || {} : {}; e.push(lbl(X + (j + 0.5) * g, Y + (i + 0.5) * g, x, o.color || INK, at, { size: g * 0.62, font: 'kai', glow: o.glow, glow2: o.glow2, out: o.out })) }) }); return e }
  function no(i, x, y, at) { return lbl(x, y, ['①', '②', '③'][i], INK, at, { size: 56, font: 'kai' }) }
  var R94 = 'aaabbbbbb/aaabbbbbb/aaaaaabbb/aaaaaabbb'

  /* 0 开场 */
  S.push(H.opening('线与图形', '剪拼成正方形', [bl(R94, 'a', 1012 - 330 + 55, 640, 62, CB, [0, 0.6]), bl('bbbbbb/bbbbbb/...bbb/...bbb', 'b', 1012 - 330 + 55, 516, 62, CO, [0, 0.6], { move: [[1, '剪拼'], 186, 124] })]))

  /* 1 先想一想 */
  S.push({
    tag: '先想一想',
    beats: [
      B('一张长长的方格纸，每行 9 格，有 4 行。', '一张长^长^的方格纸，每行^九格，有四行^。'),
      B('只剪一刀，能拼成一个正方形吗？', '只剪一刀，能拼成一个正方形吗？', { rate: '-6%', pause: 0.8 }),
      B('先别急着剪！想一想，正方形有多大？', '先别急着剪！想一想，拼好的正方形，有多大？', { pitch: '+5Hz', pause: 0.3 })
    ],
    els: [bl(R94, '*', 300, 360, 90, CW, [0, 0.2]), brace(300, 1110, 320, '', BLUE, [0, '九格']), num(705, 225, '9', BLUE, [0, '九格'], 70), num(245, 540, '4', RED, [0, '四行'], 70),
      lbl(1240, 540, '→', GREY, [1, '拼成'], { size: 90, font: 'num' }), svg(1330, 380, 320, 320, '<rect x="6" y="6" width="308" height="308" fill="rgba(255,255,255,0.45)" stroke="' + RED + '" stroke-width="7" stroke-dasharray="20 13"/>', [1, '正方形']), lbl(1490, 540, '?', RED, [1, '正方形'], { size: 150, font: 'num', glow: [2, '多大'] })]
  })

  /* 2 地图 */
  S.push({
    tag: '今天学什么',
    beats: [
      B('每边几格？先数格子，定边长；', '每边有几格？先数^格子，定边长^；'),
      B('怎么剪？剪一刀，挪过去补缺口；', '怎么剪？剪一刀，挪过去，补缺口；'),
      B('分成一样的几块？先算每块几格，再看字。', '分成一样的几块？先算每块几格，再看字。', { pause: 0.4 })
    ],
    els: H.map(M, 0, false)
  })

  /* 3 第一招 */
  S.push({
    tag: '第一招 | 先数格子，定边长',
    beats: [
      B('第一招：先数格子，定边长。', '第一招：先数^格子，定边长^。'),
      B('剪开再拼，格子不多也不少。', '剪开再拼，格子，不多也不少。'),
      B('每行 9 格，4 行：9 × 4 = 36 格。', '每行^九格，四行^，九乘四，三十六格。'),
      B('几乘几正好是 36？六六三十六！', '自己乘自己，正好是三十六，是几呢？六六三十六！', { pause: 0.3 }),
      B('所以正方形每边 6 格，不是 9 格！', '所以，正方形每边六格，可不是九格！', OK)
    ],
    els: cat([bl(R94, '*', 170, 340, 88, CW, [0, 0.2])], rep(4, function (i) { return svg(170, 340 + i * 88, 792, 88, '<rect x="3" y="3" width="786" height="82" fill="' + [CB, CO][i % 2] + '" opacity="0.55"/>', [2, '四行', i * 0.18], { anim: 'fade' }) }), [num(566, 280, '9', BLUE, [2, '九格'], 70), num(115, 516, '4', RED, [2, '四行'], 70), lbl(566, 760, '格子不多也不少', INK, [1, '不多'], { size: 62 })],
      expr('9 × 4 = 36', 1400, 330, 92, [2, '九乘'], { at: { 4: [2, '三十六'] } }), expr('6 × 6 = 36', 1400, 480, 92, [3, '六六'], { color: { 0: RED, 2: RED } }), [stamp(1400, 660, '每边 6 格', [4, '每边'], { size: 84 }), lbl(1400, 800, '别看原来有多长！', RED, [4, '可不是'], { size: 58 })])
  })

  /* 4 不规则图 */
  var F25 = 'aaa..../aaa..../aaaaa../aaaaaaa/aaaaaaa', R5 = [3, 3, 5, 7, 7]
  S.push({
    tag: '第一招 | 一行一行数',
    beats: [
      B('歪歪扭扭的图，也能定边长。', '歪歪扭扭的图，也能定边长^。'),
      B('一行一行数：3、3、5、7、7，一共 25 格。', '一行^一行^地数^：三格，三格，五格，七格，再七格，一共二十五格。'),
      B('五五二十五，每边 5 格！', '五五二十五，每边五格！', OK)
    ],
    els: cat([bl(F25, '*', 250, 320, 100, CW, [0, 0.2])], R5.map(function (n, i) { return svg(250, 320 + i * 100, n * 100, 100, '<rect x="4" y="4" width="' + (n * 100 - 8) + '" height="92" fill="' + [CB, CO][i % 2] + '" opacity="0.55"/>', [1, ['三格', '三格#2', '五格', '七格', '七格#2'][i]], { anim: 'fade' }) }), R5.map(function (n, i) { return num(195, 370 + i * 100, String(n), i % 2 ? ORANGE : BLUE, [1, ['三格', '三格#2', '五格', '七格', '七格#2'][i]], 64) }),
      expr('3 + 3 + 5 + 7 + 7 = 25', 1390, 400, 66, [1, '一共']), expr('5 × 5 = 25', 1390, 540, 92, [2, 0.1], { color: { 0: RED, 2: RED } }), [stamp(1390, 710, '每边 5 格', [2, '每边'], { size: 84 })])
  })

  /* 5 你来试 */
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('你来试：8 块一样的纸片，每块 2 格，', '你来试：八块一样的纸片，每块两格，', Q),
      B('拼成大正方形，每边几格？', '拼成一个大正方形，每边有几格？', Q5),
      B('先数格子：2 × 8 = 16 格。', '先数^格子：二乘八，十六格。'),
      B('四四十六，每边 4 格！', '四四十六，每边四格！', OK)
    ],
    els: cat(ask('8 块一样的纸片，每块 2 格', [0, 0.2], '拼成大正方形，每边几格？', [1, 0]), rep(8, function (i) { return bl('aa', 'a', 180 + (i % 2) * 220, 370 + (i >> 1) * 100, 88, [CB, CO, CG, CP][(i * 3 + (i >> 1)) % 4], [0, 0.3 + i * 0.08], { move: undefined, out: [3, 0], outDur: 0.01 }) }), rep(8, function (i) { var c = i % 2, r = i >> 1; return bl('aa', 'a', 214 + c * 176, 370 + r * 88, 88, [CB, CO, CG, CP][(i * 3 + (i >> 1)) % 4], [3, 0], { anim: 'none', move: [[3, 0], c ? 10 : -34, r * 12] }) }),
      [lbl(1090, 470, '每边', INK, [1, 0], { size: 60 }), slot('a5', 1290, 470, [1, 0], 160), lbl(1430, 470, '格', INK, [1, 0], { size: 60 }), think('a5', [1, '几格', 0.4]), fill('a5', [3, '四格'], '4')], expr('2 × 8 = 16', 1290, 630, 84, [2, '二乘']), expr('4 × 4 = 16', 1290, 760, 84, [3, 0.1], { color: { 0: RED, 2: RED } }))
  })

  S.push(H.mapScene(M, 1, '第一招学会了！可是，该怎么剪呢？', '第一招学会了！知道每边几格了，可是，该怎么剪呢？'))

  /* 7 第二招：台阶 */
  var g7 = 88, X7 = 200, Y7 = 420
  S.push({
    tag: '第二招 | 剪一刀，挪过去补缺口',
    beats: [
      B('第二招：剪一刀，挪过去补缺口。', '第二招：剪一刀，挪过去，补缺口。'),
      B('长 9 格，要变成 6 格，得少 3 格；', '长^是九格，要变成六格，多了三格；'),
      B('高 4 格，要变成 6 格，还差 2 格。', '高是四格，要变成六格，还差^两格。', { pause: 0.3 }),
      B('剪成台阶：每级宽 3 格、高 2 格。', '那就剪成台阶：每一级，宽三格，高两格。', { pause: 0.8 }),
      B('错开一级，往左挪、往上挪……', '错开一级，往左挪三格，往上挪两格，'),
      B('严丝合缝，6 × 6 的正方形！', '正好拼上！每边六格的正方形！', OK)
    ],
    els: cat([bl(R94, '*', X7, Y7, g7, CW, [0, 0.2], { out: [4, 0], outDur: 0.01 }), bl(R94, 'a', X7, Y7, g7, CB, [4, 0], { anim: 'none' }), bl('bbbbbb/bbbbbb/...bbb/...bbb', 'b', X7, Y7 - 2 * g7, g7, CO, [4, '往左'], { anim: 'none', move: [[4, '往左', 0.3], 3 * g7, 2 * g7] }), bl(R94, 'b', X7, Y7, g7, CO, [4, 0], { anim: 'none', out: [4, '往左'], outDur: 0.01 }),
      cutPath(X7, Y7, g7, [[3, 0], [3, 2], [6, 2], [6, 4]], [3, '台阶'], { out: [4, 0] }), svg(X7 + 6 * g7, Y7, 3 * g7, 4 * g7, '<rect width="' + 3 * g7 + '" height="' + 4 * g7 + '" fill="' + RED + '" opacity="0.22"/>', [1, '多了'], { out: [3, 0] }), hole(X7, Y7 - 2 * g7, g7, 0, 0, 2, 6, [2, '还差'], { out: [4, 0] }),
      lbl(1400, 320, '长：9 → 6，多 3 格', BLUE, [1, '长是'], { size: 60 }), lbl(1400, 430, '高：4 → 6，差 2 格', RED, [2, '高是'], { size: 60 }), node(1400, 570, 640, '台阶：宽 3 格，高 2 格', ORANGE, [3, '每一级'], { size: 56 }), stamp(1400, 740, '6 × 6，拼成了！', [5, '每边'], { size: 72 })])
  })

  /* 8 补缺口 + 错的剪法 */
  var L16 = 'aa..../aa..../aaaabb/aaaabb', g8 = 92, X8 = 170, Y8 = 340
  S.push({
    tag: '第二招 | 多的补缺的',
    beats: [
      B('这个图 16 格，要拼成每边 4 格的。', '这个图，十六格，要拼成每边四格的。'),
      B('右边多出 2 列，上面缺了一块。', '右边，多出来两列；上面，缺了一块。', { pause: 0.3 }),
      B('剪下来，挪过去，正好补上！', '剪下来，挪过去，正好补上！', { pitch: '+5Hz', pause: 0.8 }),
      B('要是横着剪呢？下面还是 6 格长，', '要是横着剪呢？下面这块，还是六格那么长^，'),
      B('放不进去！格数够，也不一定拼得成。', '放不进去！所以，格子够了，也不一定能拼成。', OK)
    ],
    els: [bl(L16, '*', X8, Y8, g8, CB, [0, 0.2], { out: [2, '剪下来', 0.5], outDur: 0.01 }), bl(L16, 'a', X8, Y8, g8, CB, [2, '剪下来', 0.48], { anim: 'none' }), bl(L16, 'b', X8, Y8, g8, CB, [2, '剪下来', 0.48], { anim: 'none', out: [2, '挪过去'], outDur: 0.01 }), bl('..bb/..bb', 'b', X8, Y8, g8, CO, [2, '挪过去'], { anim: 'none', move: [[2, '挪过去'], 2 * g8, 2 * g8] }),
      cutPath(X8, Y8, g8, [[4, 2], [4, 4]], [2, '剪下来'], { dur: 0.5, out: [2, '挪过去', 0.4] }), hole(X8, Y8, g8, 0, 2, 2, 2, [1, '缺了'], { out: [2, '挪过去', 0.5] }), svg(X8 + 4 * g8, Y8 + 2 * g8, 2 * g8, 2 * g8, '<rect width="' + 2 * g8 + '" height="' + 2 * g8 + '" fill="' + RED + '" opacity="0.25"/>', [1, '多出来'], { out: [2, 0] }), check(X8 + 5 * g8, Y8 + 0.9 * g8, [2, '补上']), lbl(X8 + 2 * g8, 780, '多的，正好补缺的', GREEN, [2, '正好'], { size: 58 }),
      bl(L16.replace(/b/g, 'a').replace('aa..../aa..../', '....../....../'), 'a', 1100, Y8, g8, CP, [3, 0.1]), bl('aa..../aa....', 'a', 1100, Y8, g8, CW, [3, 0.1]), cutPath(1100, Y8, g8, [[0, 2], [2, 2]], [3, '横着'], { dur: 0.5 }), brace(1100, 1100 + 6 * g8, Y8 + 4 * g8 + 62, '还是 6 格长', RED, [3, '六格']), cross(1100 + 4 * g8, Y8 + g8, [4, '放不'], 110), lbl(1376, 855, '格数够，不一定拼得成', RED, [4, '不一定'], { size: 52 })]
  })

  /* 9 你来试：三选一 */
  var OP = ['bb.../aaaa./aaaaa/aaaaa', 'aa.../aaaa./aaaaa/bbbbb', 'aa.../aaaa./aaaab/aaaab'], X9 = [220, 800, 1380], Y9 = 365, g9 = 76
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('你来试：沿着红线剪一刀，可以转，可以翻，', '你来试：沿着红线，剪一刀，可以转^，也可以翻，', Q),
      B('哪一种能拼成正方形？', '哪一种，能拼成正方形？', Q5),
      B('一共 16 格，每边 4 格，5 格长的放不下。', '一共十六格，每边四格，五格长^的，都放不下。'),
      B('①②剪完，都还有 5 格长，不行。', '第一种，第二种，剪完了，都还有五格长^，不行。'),
      B('③剪下竖着的 2 格，转一转，补上！', '第三种，剪下竖着的两格，转^一转^，正好补上！', OK)
    ],
    els: cat(ask('沿着红线剪一刀，可以转，可以翻', [0, 0.2], '哪一种能拼成正方形？', [1, 0]), OP.map(function (o, i) { return bl(o, '*', X9[i], Y9, g9, CW, [0, 0.3], i === 2 ? { out: [4, '剪下'], outDur: 0.01 } : {}) }), [bl(OP[2], 'a', X9[2], Y9, g9, CB, [4, '剪下'], { anim: 'none' }), bl(OP[2], 'b', X9[2], Y9, g9, CO, [4, '剪下'], { anim: 'none', out: [4, '补上'] }), bl('..bb', 'b', X9[2], Y9, g9, CO, [4, '补上'], { anim: 'pop' })],
      [cutPath(X9[0], Y9, g9, [[0, 1], [2, 1]], [0, 0.4], { dur: 0.4 }), cutPath(X9[1], Y9, g9, [[0, 3], [5, 3]], [0, 0.4], { dur: 0.4 }), cutPath(X9[2], Y9, g9, [[4, 2], [4, 4]], [0, 0.4], { dur: 0.4, out: [4, '剪下'] })], [0, 1, 2].map(function (i) { return no(i, X9[i] - 45, Y9 + 25, [0, 0.3]) }), [{ t: 'think', x: 960, y: 790, at: [1, '正方形', 0.4], from: 5 }],
      [svg(X9[0], Y9 + 2 * g9, 5 * g9, 2 * g9, '<rect width="' + 5 * g9 + '" height="' + 2 * g9 + '" fill="' + RED + '" opacity="0.2"/>', [3, '五格']), svg(X9[1], Y9 + 2 * g9, 5 * g9, g9, '<rect width="' + 5 * g9 + '" height="' + g9 + '" fill="' + RED + '" opacity="0.2"/>', [3, '五格']), lbl(410, 740, '还有 5 格长', GREY, [3, '五格'], { size: 50 }), cross(600, 740, [3, '不行'], 64), lbl(990, 740, '还有 5 格长', GREY, [3, '五格'], { size: 50 }), cross(1180, 740, [3, '不行'], 64), lbl(960, 845, '16 格 → 每边 4 格', BLUE, [2, '每边'], { size: 54 }), lbl(1540, 740, '4 × 4，拼成了', GREEN, [4, '补上'], { size: 50 }), check(1750, 735, [4, '补上', 0.2])])
  })

  S.push(H.mapScene(M, 2, '第二招也学会了！还有一种，格子里有字！', '第二招也学会了！还有一种，格子里有字！'))

  /* 11 第三招 */
  var Z = '冬冬春夏/秋夏春秋/秋夏春秋/冬冬春夏', ZG = '0111/0001/2223/2333', g11 = 130, X11 = 230, Y11 = 290, COL = [CB, CO, CG, CP]
  S.push({
    tag: '第三招 | 先算每块几格，再看字',
    beats: [
      B('第三招：先算每块几格，再看字。', '第三招：先算每块几格，再看字。'),
      B('分成一样的 4 块，每块都有「春夏秋冬」。', '分成一样的四块，每块里，都要有春、夏、秋、冬。', Q),
      B('一共 16 格，16 ÷ 4 = 4，每块 4 格。', '一共十六格，十六除以四，等于四，每块四格。'),
      B('一样的字挨在一起，中间一定要剪开！', '一样的字挨在一起，中间，一定要剪开！', { pitch: '+5Hz', pause: 0.8 }),
      B('顺着剪开的线，分成一样的 4 块。', '顺着剪开的地方，分成一样的四块。', { pause: 0.4 }),
      B('一块一块读：春夏秋冬，都齐了！', '再一块一块地读：春夏秋冬，一个不少，都齐了！', OK)
    ],
    els: cat([bl('aaaa/aaaa/aaaa/aaaa', '*', X11, Y11, g11, CW, [0, 0.2])], rep(4, function (i) { return bl(ZG, String(i), X11, Y11, g11, COL[i], [4, '分成', i * 0.25], { sw: 9 }) }), letters(Z, X11, Y11, g11, [0, 0.3]),
      [[[1, 0], [1, 1]], [[1, 3], [1, 4]], [[1, 2], [2, 2]], [[2, 2], [3, 2]], [[2, 1], [2, 1]], [[2, 1], [3, 1]], [[2, 3], [3, 3]], [[0, 2], [1, 2]], [[3, 2], [4, 2]]].filter(function (p) { return p[0].join() !== p[1].join() }).map(function (p, i) { return cutPath(X11, Y11, g11, p, [3, '一定', i * 0.1], { dur: 0.3, out: [4, '分成', 0.8] }) }),
      [lbl(1360, 300, '每块都要有：春夏秋冬', INK, [1, '每块'], { size: 62 })], expr('16 ÷ 4 = 4', 1360, 440, 92, [2, '十六除'], { at: { 4: [2, '等于四'], 3: [2, '等于四'] } }), [node(1360, 590, 720, '挨着的两个一样的字，剪开', RED, [3, '一样的字'], { size: 54 }), stamp(1360, 750, '每块一套，一个不少', [5, '一个不少'], { size: 66 })])
  })

  /* 12 你来试 */
  var ZZ = '蓝黄黄蓝/蓝红红蓝/黄红红黄', OZ = ['0123/0123/0123', '0011/0213/2233', '0011/2013/2233'], g12 = 106, X12 = [200, 760, 1320], Y12 = 385
  S.push({
    tag: '第三招 | 你来试',
    beats: [
      B('你来试：分成一样的 4 块，每块都有红黄蓝，', '你来试：分成一样的四块，每块都有红、黄、蓝，', Q),
      B('哪一种分法对？', '哪一种分法对？', Q5),
      B('一共 12 格，12 ÷ 4 = 3，每块 3 格。', '一共十二格，十二除以四，等于三，每块三格。'),
      B('①有一块是蓝蓝黄；②有一块也是两个蓝；', '第一种，有一块，是蓝、蓝、黄；第二种，也有一块，两个蓝；'),
      B('③每块都是红黄蓝，对！', '第三种，每一块，都是红、黄、蓝，对！', OK)
    ],
    els: cat(ask('分成一样的 4 块，每块都有「红黄蓝」', [0, 0.2], '哪一种分法对？', [1, 0]), OZ.reduce(function (a, z, k) { return a.concat(rep(4, function (i) { return bl(z, String(i), X12[k], Y12, g12, CW, [0, 0.3], { sw: 9 }) })) }, []),
      [bl(OZ[0], '0', X12[0], Y12, g12, CP, [3, '蓝、'], { sw: 9 }), bl(OZ[1], '0', X12[1], Y12, g12, CP, [3, '两个蓝'], { sw: 9 })], rep(4, function (i) { return bl(OZ[2], String(i), X12[2], Y12, g12, COL[i], [4, '都是', i * 0.15], { sw: 9 }) }), OZ.reduce(function (a, z, k) { return a.concat(letters(ZZ, X12[k], Y12, g12, [0, 0.35], function (i, j, x) { return { color: { 红: RED, 黄: '#b07a10', 蓝: BLUE }[x] } })) }, []),
      [0, 1, 2].map(function (i) { return no(i, X12[i] - 45, Y12 + 30, [0, 0.3]) }), [{ t: 'think', x: 960, y: 800, at: [1, '分法对', 0.4], from: 5 }, cross(410, 775, [3, '蓝、', 0.6], 80), cross(970, 775, [3, '两个蓝', 0.4], 80), check(1530, 770, [4, '对'])], [lbl(960, 855, '12 ÷ 4 = 3，每块 3 格', BLUE, [2, '等于三'], { size: 54 })])
  })

  S.push(H.mapScene(M, 3, '三招都学会了！来个挑战！', '三招都学会了！来个挑战！'))

  /* 14 挑战 */
  var K = ['..bbb../..bbb../aaaaaa./aaaaaaa/.aaaaaa', '..aaa../..aaa../baaaaa./baaaaaa/.aaaaaa', '..aaa../..aaa../bbaaaa./bbaaaaa/.baaaaa'], g14 = 66, X14 = [160, 740, 1320], Y14 = 370
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('挑战：这个图要拼成正方形，', '挑战：这个图，要拼成正方形，', Q),
      B('每边几格？哪一刀剪得对？', '每边有几格？哪一刀，剪得对？', Q5),
      B('第一招，一行一行数：一共 25 格，每边 5 格。', '先用第一招，一行^一行^地数^：三，三，六，七，六，二十五格，每边五格。'),
      B('第二招，①②剪完，还有一块比 5 格长；', '再用第二招：第一种，第二种，剪完了，都还有一块，比五格长^；'),
      B('③左边剪下 5 格，挪到右上角，正好！', '第三种，左边这五格剪下来，挪到右上角，正好补上！', { pitch: '+5Hz', pause: 1.2 })
    ],
    els: cat(ask('把这个图拼成正方形', [0, 0.2], '每边几格？哪一刀剪得对？', [1, 0]), K.map(function (o, i) { return bl(o, '*', X14[i], Y14, g14, CW, [0, 0.3], i === 2 ? { out: [4, '左边'], outDur: 0.01 } : {}) }), [bl(K[2], 'a', X14[2], Y14, g14, CB, [4, '左边'], { anim: 'none' }), bl(K[2], 'b', X14[2], Y14, g14, CO, [4, '左边'], { anim: 'none', out: [4, '挪到'], outDur: 0.01 }), bl('.....bb/.....bb/......b', 'b', X14[2], Y14, g14, CO, [4, '挪到'], { anim: 'none', move: [[4, '挪到'], -5 * g14, 2 * g14] })],
      [cutPath(X14[0], Y14, g14, [[2, 2], [5, 2]], [0, 0.4], { dur: 0.5 }), cutPath(X14[1], Y14, g14, [[1, 2], [1, 4]], [0, 0.4], { dur: 0.5 }), cutPath(X14[2], Y14, g14, [[2, 2], [2, 4]], [0, 0.4], { dur: 0.5, out: [4, '挪到'] })], [0, 1, 2].map(function (i) { return no(i, X14[i] + 30, Y14 + 35, [0, 0.3]) }), [{ t: 'think', x: 960, y: 800, at: [1, '剪得对', 0.4], from: 5 },
      svg(X14[0], Y14 + 3 * g14, 7 * g14, g14, '<rect width="' + 7 * g14 + '" height="' + g14 + '" fill="' + RED + '" opacity="0.22"/>', [3, '比五格']), svg(X14[1] + g14, Y14 + 3 * g14, 6 * g14, 2 * g14, '<rect width="' + 6 * g14 + '" height="' + 2 * g14 + '" fill="' + RED + '" opacity="0.22"/>', [3, '比五格']),
      lbl(390, 755, '还有 7 格长', GREY, [3, '比五格'], { size: 48 }), cross(570, 755, [3, '比五格', 0.4], 62), lbl(970, 755, '还有 6 格长', GREY, [3, '比五格'], { size: 48 }), cross(1150, 755, [3, '比五格', 0.4], 62), lbl(1550, 755, '5 × 5', GREEN, [4, '补上'], { size: 54 }), check(1680, 750, [4, '补上', 0.2])], [lbl(960, 850, '3 + 3 + 6 + 7 + 6 = 25，每边 5 格', BLUE, [2, '二十五'], { size: 54 })])
  })

  S.push(H.chant([['剪拼先把格子数，几乘几来是边长；', '剪拼，先把格子数^；几乘几来，是边长^；'], ['多的剪下补缺口，分块每块字一样。', '多的剪下，补缺口；分块，每块字一样。']]))
  S.push(H.ending(M, [['想一想：每行 8 格、有 2 行的方格纸，', '想一想：一张方格纸，每行^八格，有两行^，', '方格纸每行 8 格，有 2 行'], ['剪一刀，能拼成正方形吗？怎么剪？', '剪一刀，能拼成正方形吗？怎么剪？', '剪一刀，能拼成正方形吗？怎么剪？']]))

  S.cover = H.cover('线与图形', '剪拼成正方形', '剪一刀，挪过去，正好补上！', [bl(R94, 'a', 280, 580, 62, CB, 0), bl(R94, 'b', 280, 580, 62, CO, 0), cutPath(280, 580, 62, [[3, 0], [3, 2], [6, 2], [6, 4]], 0), lbl(980, 700, '→', GREY, 0, { size: 110, font: 'num' }), bl(R94, 'a', 1200, 632, 62, CB, 0), bl('bbbbbb/bbbbbb/...bbb/...bbb', 'b', 1200, 508, 62, CO, 0)])
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
