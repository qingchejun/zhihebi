/* 二上 22 折纸和剪纸（进阶）· 讲解视频分镜（2026-12-25，method 三招，招名和口诀照讲解页）
 * 先想一想：对折两次，在角上剪一格，打开有几个洞？悬念，到第一招揭晓：4 格挨在一起，是 1 个大洞。
 * 第一招 一层一层展开，像照镜子：折 1 次剪 2 处（靠近折痕的跑到中间；小心不是搬过去）；折 2 次揭晓；你来试折 2 次剪 2 处三选一。
 * 第二招 先数几层：对折 3 次 8 层、长短每次一半；8 段 7 条折痕；你来试对折 4 次 15 条折痕；3 张叠着折 12 层、倒着想原来 40 厘米；
 *   绳子对折 2 次剪 1 刀 4 + 1 = 5 段；你来试剪 3 刀 13 段。
 * 第三招 数格子，翻回去：字母 C 折一次 7 + 2 + 2 = 11 格；你来试 P（2 + 5 + 5 = 12）三选一。
 * 挑战：对折 2 次，打开 9 段，剪了 2 刀。拓展：lesson.think，只问不答。
 * 本课画法：pap() 一张纸（每格四个小三角，cut 是剪掉的 [行, 列, 0 上 1 右 2 下 3 左]，和题库同一套记法），flap() 折着的一片、到锚点再翻开（引擎 fold），
 *   strip() 纸条、rope() 折起来的绳子、lt() 字母格子（深色两层）。展开图用题库 open() 的算法，字母用 allFolds() 核过只有一个答案。 */
var SCENES = (function () {
  var H = typeof HELPERS !== 'undefined' ? HELPERS : require('./helpers.js')
  var RED = H.RED, BLUE = H.BLUE, GREEN = H.GREEN, GREY = H.GREY, ORANGE = H.ORANGE, INK = H.INK
  var B = H.B, Q = H.Q, Q5 = H.Q5, OK = H.OK, UP = H.UP, cat = H.cat, rep = H.rep, add = H.add, lbl = H.lbl, num = H.num, fill = H.fill, svg = H.svg, node = H.node
  var cross = H.cross, stamp = H.stamp, check = H.check, slot = H.slot, think = H.think, ask = H.ask, expr = H.expr, harrow = H.harrow
  var S = [], CB = '#a9c8ea', CL = '#cfe1f5', CO = '#f6cf8a', CD = '#6f9fd6'
  var M = {
    name: '折纸和剪纸（进阶）', w: 620, rows: true, fs: 48,
    sit: ['折好剪一刀，打开什么样', '有几层、几条折痕、几段', '看折好的样子，找原来的'],
    mov: ['① 一层一层展开，像照镜子', '② 先数几层', '③ 数格子，翻回去'],
    kw: [[0, 0.2], [1, 0], [2, 0]], kw2: [[0, '一层'], [1, '先数'], [2, '数格子']]
  }

  /* ---------- 纸 ---------- */
  function flipLR(t, w) { return [t[0], w - 1 - t[1], t[2] % 2 ? 4 - t[2] : t[2]] }
  function flipUD(t, h) { return [h - 1 - t[0], t[1], t[2] % 2 ? t[2] : 2 - t[2]] }
  function LR(cut, w) { return cut.map(function (t) { return flipLR(t, w) }) }
  function UD(cut, h) { return cut.map(function (t) { return flipUD(t, h) }) }
  function shift(cut, r, c) { return cut.map(function (t) { return [t[0] + r, t[1] + c, t[2]] }) }
  function sq(r, c) { return [0, 1, 2, 3].map(function (k) { return [r, c, k] }) }
  var PD = 5
  function papHTML(w, h, cut, g, color) {
    var gone = {}, D = [[-1, 0], [0, 1], [1, 0], [0, -1]], f = '', e = ''
    cut.forEach(function (t) { gone[t.join()] = 1 })
    function P(r, c, k) { var x = PD + c * g, y = PD + r * g, q = [[x, y], [x + g, y], [x + g, y + g], [x, y + g]]; return [q[k], q[(k + 1) % 4], [x + g / 2, y + g / 2]] }
    for (var r = 0; r < h; r++) for (var c = 0; c < w; c++) for (var k = 0; k < 4; k++) {
      if (gone[[r, c, k].join()]) continue
      var p = P(r, c, k), r2 = r + D[k][0], c2 = c + D[k][1]
      f += 'M' + p[0] + 'L' + p[1] + 'L' + p[2] + 'Z'
      if (r2 < 0 || c2 < 0 || r2 >= h || c2 >= w || gone[[r2, c2, (k + 2) % 4].join()]) e += 'M' + p[0] + 'L' + p[1]
      if (gone[[r, c, (k + 1) % 4].join()]) e += 'M' + p[1] + 'L' + p[2]
      if (gone[[r, c, (k + 3) % 4].join()]) e += 'M' + p[0] + 'L' + p[2]
    }
    return '<path d="' + f + '" fill="' + color + '" stroke="' + color + '" stroke-width="1.5"/><path d="' + e + '" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>'
  }
  function pap(w, h, cut, X, Y, g, color, at, o) { o = o || {}; var e = svg(X - PD, Y - PD, w * g + 2 * PD, h * g + 2 * PD, papHTML(w, h, cut, g, color), at, { anim: o.anim || 'fade', out: o.out, outDur: o.outDur, glow: o.glow }); if (o.fold) e.fold = o.fold; return e }
  /* 折着的一片：从 at 起折着（ax 'x' 折到左边、'y' 折到上面），到 openAt 翻开 */
  function flap(ax, w, h, cut, X, Y, g, color, at, openAt, o) { o = o || {}; var ox = PD, oy = PD; o.anim = 'none'; o.fold = [[at, ax, ox, oy, 0.001], [openAt, ax, ox, oy, o.dur || 1.1]]; return pap(w, h, cut, X, Y, g, color, at, o) }
  function dashV(x, y1, y2, at, o) { return svg(x - 6, y1, 12, y2 - y1, '<path d="M6 0V' + (y2 - y1) + '" stroke="' + RED + '" stroke-width="6" stroke-dasharray="16 12"/>', at, { out: o && o.out, glow: o && o.glow }) }
  function dashH(y, x1, x2, at, o) { return svg(x1, y - 6, x2 - x1, 12, '<path d="M0 6H' + (x2 - x1) + '" stroke="' + RED + '" stroke-width="6" stroke-dasharray="16 12"/>', at, { out: o && o.out, glow: o && o.glow }) }
  /* 整张纸先往左折、再往上折，折好停在左上角 */
  function foldUp(X, Y, g, at, a1, a2, out) {
    var r = pap(3, 6, [], X + 3 * g, Y, g, CL, at, { out: add(a2, -0.02), outDur: 0.01, fold: [[a1, 'x', PD, PD, 1]] })
    return [pap(3, 3, [], X, Y, g, CB, at, { out: out, outDur: 0.01 }), pap(3, 3, [], X, Y + 3 * g, g, CB, at, { out: out, outDur: 0.01, fold: [[a2, 'y', PD, PD, 1]] }), r, dashV(X + 3 * g, Y, Y + 6 * g, at, { out: a1 }), dashH(Y + 3 * g, X, X + 6 * g, at, { out: a1 })]
  }

  /* 0 开场 */
  var c0 = sq(1, 1).concat([[0, 2, 1], [2, 0, 3]])
  S.push(H.opening('对称与空间 · 进阶', '折纸和剪纸（进阶）', (function () { var g = 66, X = 762, Y = 490, h = c0.concat(shift(UD(c0, 3), 3, 0)); return [pap(3, 3, c0, X, Y, g, CB, [0, 0.6]), flap('y', 3, 3, UD(c0, 3), X, Y + 3 * g, g, CB, [0, 0.6], [1, 0], { dur: 0.7 }), flap('x', 3, 6, LR(h, 3), X + 3 * g, Y, g, CL, [1, 0.85], [1, 0.9], { dur: 0.8 })] })(), { size: 112 }))

  S[0].beats[1].pause = 0.4

  /* 1 先想一想 */
  S.push({
    tag: '先想一想',
    beats: [
      B('一张正方形纸，往左折，再往上折。', '一张正方形的纸，往左对折，再往上对折。', { pause: 0.8 }),
      B('在这个角上，剪掉一小格。', '在这个角上，剪掉一小格。'),
      B('打开以后，有几个洞？先猜一猜！', '打开以后，有几个洞？先猜一猜！', { rate: '-6%', pause: 0.8 })
    ],
    els: cat(foldUp(430, 290, 85, [0, 0.2], [0, '往左'], [0, '往上'], [1, '剪掉']), [pap(3, 3, sq(2, 2), 430, 290, 85, CB, [1, '剪掉'], { anim: 'none' }), { t: 'ring', x: 430 + 2.5 * 85, y: 290 + 2.5 * 85, r: 74, color: RED, at: [1, '角上'], overlapOk: true },
      lbl(1300, 400, '打开以后……', INK, [2, '打开'], { size: 66 }), lbl(1300, 540, '有几个洞？', RED, [2, '几个洞'], { size: 92 })])
  })

  /* 2 地图 */
  S.push({
    tag: '今天学什么',
    beats: [
      B('打开什么样？一层一层展开，像照镜子；', '剪完打开，是什么样？一层一层展开，像照镜子；'),
      B('有几层、有几段？先数几层；', '有几层、有几段？先数^几层；'),
      B('原来是什么？数格子，翻回去。', '原来是什么？数^格子，翻回去。', { pause: 0.4 })
    ],
    els: H.map(M, 0, false)
  })

  /* 3 第一招：折一次 */
  var c3 = sq(1, 2).concat([[4, 0, 3]]), g3 = 92, X3 = 200, Y3 = 280
  S.push({
    tag: '第一招 | 一层一层展开，像照镜子',
    beats: [
      B('第一招：一层一层展开，像照镜子。', '第一招：一层一层展开，像照镜子。'),
      B('对折一次，剪了两处，折痕在右边。', '对折一次，剪了两处，折痕，在右边。'),
      B('折痕就是小镜子，打开，照一照！', '折痕，就是小镜子。打开，照一照！', { pitch: '+5Hz', pause: 1 }),
      B('靠近折痕的，跑到中间；离得远的，在两边。', '靠近折痕的，跑到了中间；离折痕远的，在两边。', { pause: 0.4 }),
      B('小心！不是搬过去，是翻过去！', '小心！不是搬过去，是翻过去！', OK)
    ],
    els: [pap(3, 6, c3, X3, Y3, g3, CB, [0, 0.2]), flap('x', 3, 6, LR(c3, 3), X3 + 3 * g3, Y3, g3, CL, [2, '打开', -0.05], [2, '打开']), dashV(X3 + 3 * g3, Y3 - 25, Y3 + 6 * g3 + 25, [1, '折痕'], { glow: [2, '折痕'] }),
      lbl(X3 + 3 * g3 + 150, 235, '折痕', RED, [1, '折痕'], { size: 54, out: [2, '打开'] }), { t: 'loop', x: X3 + 3 * g3, y: Y3 + 1.5 * g3, w: 270, h: 150, color: RED, at: [3, '靠近'], overlapOk: true }, 
      lbl(1340, 300, '靠近折痕 → 中间', RED, [3, '靠近'], { size: 62 }), lbl(1340, 400, '离得远 → 两边', BLUE, [3, '离折痕'], { size: 62 }),
      pap(6, 6, c3.concat(shift(c3, 0, 3)), 1130, 490, 54, '#e4dccd', [4, '搬过去']), cross(1292, 652, [4, '搬过去', 0.4], 200), lbl(1600, 580, '搬过去', GREY, [4, '搬过去'], { size: 60 }), cross(1740, 580, [4, '搬过去', 0.5], 66), lbl(1600, 710, '翻过去', GREEN, [4, '翻过去'], { size: 60 }), check(1740, 705, [4, '翻过去'])]
  })

  /* 4 揭晓 */
  var c4 = sq(2, 2), g4 = 92, X4 = 220, Y4 = 270, h4 = c4.concat(shift(UD(c4, 3), 3, 0))
  S.push({
    tag: '第一招 | 折两次',
    beats: [
      B('现在揭晓：对折两次，剪掉角上一格。', '现在来揭晓：对折两次，剪掉角上的一格。'),
      B('最后折的，最先打开：往下翻，变 2 格；', '最后折的，最先打开：往下翻，照一照，变成两格；', { pause: 0.5 }),
      B('再往右翻，变 4 格！', '再往右翻，再照一照，变成四格！', { pause: 0.5 }),
      B('4 格挨在一起，是 1 个大洞！', '四格挨在一起，是一个大洞！你猜对了吗？', OK)
    ],
    els: [pap(3, 3, c4, X4, Y4, g4, CB, [0, 0.2]), flap('y', 3, 3, UD(c4, 3), X4, Y4 + 3 * g4, g4, CB, [1, 0], [1, '往下']), flap('x', 3, 6, LR(h4, 3), X4 + 3 * g4, Y4, g4, CL, [2, 0], [2, '往右']),
      node(1360, 300, 700, '最后折的，最先打开', RED, [1, '最后折的'], { size: 60 }), lbl(1360, 430, '往下翻：2 格', BLUE, [1, '两格'], { size: 62 }), lbl(1360, 540, '往右翻：4 格', BLUE, [2, '四格'], { size: 62 }), stamp(1360, 710, '合成 1 个大洞', [3, '一个大洞'], { size: 78 })]
  })

  /* 5 你来试 */
  var c5 = [[0, 0, 0], [0, 0, 3], [1, 2, 1]], g5 = 62, X5 = 130, Y5 = 385, h5 = c5.concat(shift(UD(c5, 3), 3, 0)), full = function (c) { var a = c.concat(shift(UD(c, 3), 3, 0)); return a.concat(shift(LR(a, 3), 0, 3)) }
  var tr5 = c5.concat(shift(c5, 0, 3)), O5 = [full(LR(c5, 3)), full(c5), tr5.concat(shift(tr5, 3, 0))], OX5 = [690, 1100, 1510], og = 50
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('你来试：对折两次，剪了两处，', '你来试：往左折，再往上折，剪了两处，', Q),
      B('打开是哪一个？', '打开以后，是哪一个？', Q5),
      B('往下翻，照一照；再往右翻，照一照。', '往下翻，照一照；再往右翻，照一照。', { pause: 0.9 }),
      B('缺角离折痕远，还在四个角上；', '缺的角，离折痕远，打开以后，还在四个角上；'),
      B('靠着折痕的，跑到中间，选②！', '靠着折痕的，跑到了中间，选第二个！', OK)
    ],
    els: cat(ask('往左折，再往上折，剪了两处', [0, 0.2], '打开以后，是哪一个？', [1, 0]), [pap(3, 3, c5, X5, Y5, g5, CB, [0, 0.3]), flap('y', 3, 3, UD(c5, 3), X5, Y5 + 3 * g5, g5, CB, [2, 0], [2, '往下']), flap('x', 3, 6, LR(h5, 3), X5 + 3 * g5, Y5, g5, CL, [2, '往右', -0.05], [2, '往右']),
      dashV(X5 + 3 * g5, Y5 - 12, Y5 + 3 * g5 + 12, [0, 0.4], { out: [2, 0] }), dashH(Y5 + 3 * g5, X5 - 12, X5 + 3 * g5 + 12, [0, 0.4], { out: [2, 0] }), lbl(X5 + 3 * g5 + 85, Y5 + 80, '折痕', RED, [0, 0.4], { size: 44, out: [2, 0] }), svg(600, 380, 4, 370, '<path d="M2 0V370" stroke="#b9ad9c" stroke-width="4" stroke-dasharray="12 10"/>', [1, 0])],
      O5.map(function (o, i) { return pap(6, 6, o, OX5[i], 400, og, '#efe6d2', [1, 0]) }), [pap(6, 6, O5[1], OX5[1], 400, og, CO, [4, '第二个'])], ['①', '②', '③'].map(function (n, i) { return lbl(OX5[i] - 38, 420, n, INK, [1, 0], { size: 54, font: 'kai' }) }), [{ t: 'think', x: 960, y: 790, at: [1, '哪一个', 0.4], from: 5 }, check(OX5[1] + 150, 755, [4, '第二个']), cross(OX5[0] + 150, 755, [4, '第二个', 0.3], 70), cross(OX5[2] + 150, 755, [4, '第二个', 0.3], 70), lbl(960, 850, '离折痕远的在外面，靠着折痕的到中间', RED, [3, '离折痕'], { size: 50 })])
  })

  S.push(H.mapScene(M, 1, '第一招学会了！折的次数多了，怎么办？', '第一招学会了！要是，折了好多次呢？'))

  /* 7 第二招：几层 */
  function strip(x, y, w, n, at, o) { return svg(x - 4, y - 4, w + 8, n * 17 + 8, rep(n, function (i) { return '<rect x="4" y="' + (4 + i * 17) + '" width="' + w + '" height="17" fill="' + [CB, CO][i % 2] + '" stroke="' + INK + '" stroke-width="3"/>' }).join(''), at, { anim: (o && o.anim) || 'fade', out: o && o.out, glow: o && o.glow }) }
  var Y7 = [290, 400, 530, 690], W7 = [800, 400, 200, 100], A7 = [[0, 0.3], [1, '两层'], [2, '四层'], [2, '八层']], L7 = [16, 8, 4, 2]
  S.push({
    tag: '第二招 | 先数几层',
    beats: [
      B('第二招：先数几层。', '第二招：先数^几层。'),
      B('对折一次，1 层变成 2 层；', '一张纸条，对折一次，一层，变成两层；'),
      B('再对折，4 层；对折 3 次，8 层！', '再对折，每一层又变两层，是四层；第三次，八层！', { pause: 0.3 }),
      B('小心，对折 3 次，不是 6 层！', '小心，对折三次，可不是六层！', { pitch: '+8Hz', pause: 0.4 }),
      B('长短呢？每折一次，就剩一半。', '那长^短呢？每折一次，就剩一半：十六，八，四，二。', { pause: 0.4 })
    ],
    els: cat(W7.map(function (w, i) { return strip(200, Y7[i] - 8.5 * Math.pow(2, i), w, Math.pow(2, i), A7[i]) }), W7.map(function (w, i) { return lbl(1300, Y7[i], Math.pow(2, i) + ' 层', i === 3 ? RED : INK, A7[i], { size: 64, glow: i === 3 ? [3, '三次'] : undefined }) }), [1, 2, 3].map(function (i) { return lbl(1500, Y7[i], ['1 + 1', '2 + 2', '4 + 4'][i - 1], GREY, A7[i], { size: 56 }) }),
      W7.map(function (w, i) { return lbl(200 + w + 95, Y7[i], L7[i] + ' 厘米', BLUE, [4, ['十六', '八，', '四，', '二。'][i]], { size: 44 }) }), [lbl(1000, 640, '3 × 2 = 6 层', GREY, [3, '不是'], { size: 60 }), cross(1000, 750, [3, '六层'], 90)])
  })

  /* 8 折痕 */
  function opened(n, X, Y, w, h, at) { return svg(X - 4, Y - 4, w + 8, h + 8, rep(n, function (i) { return '<rect x="' + (4 + i * w / n) + '" y="4" width="' + w / n + '" height="' + h + '" fill="' + [CB, CL][i % 2] + '"/>' }).join('') + '<rect x="4" y="4" width="' + w + '" height="' + h + '" fill="none" stroke="' + INK + '" stroke-width="5"/>', at, { anim: 'wipe' }) }
  S.push({
    tag: '第二招 | 几条折痕',
    beats: [
      B('打开来看：8 层，就是 8 段。', '把它打开来看：八层，就是八段。', { pause: 0.4 }),
      B('有几条折痕呢？', '那，有几条折痕呢？', { rate: '-6%', pause: 0.8 }),
      B('折痕在两段中间，1、2、3……7 条！', '折痕，都在两段中间：一、二、三、四、五、六、七，七条！', { pause: 0.3 }),
      B('段数减 1，就是折痕：8 − 1 = 7。', '段数~减去一，就是折痕的条数~：八减一，等于七。', OK)
    ],
    els: cat([opened(8, 160, 340, 1600, 130, [0, 0.2])], rep(8, function (i) { return num(260 + i * 200, 405, String(i + 1), BLUE, [0, '八段', i * 0.08], 60) }), rep(7, function (i) { return dashV(360 + i * 200, 310, 500, [2, ['一、', '二、', '三、', '四、', '五、', '六、', '七，'][i]]) }), rep(7, function (i) { return num(360 + i * 200, 545, String(i + 1), RED, [2, ['一、', '二、', '三、', '四、', '五、', '六、', '七，'][i]], 56) }), [lbl(960, 260, '8 层 → 8 段', INK, [0, '八层'], { size: 64 }), lbl(960, 640, '两头是纸边，不是折痕', GREY, [2, '七条'], { size: 54 })], expr('8 − 1 = 7', 800, 780, 92, [3, '八减'], { color: { 4: RED } }), [stamp(1290, 780, '7 条折痕', [3, '等于'], { size: 70 })])
  })

  /* 9 你来试 */
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('你来试：一张长纸条，对折 4 次再打开，', '你来试：一张长^长^的纸条，对折四次，再打开，', Q),
      B('有几条折痕？', '有几条折痕？', Q5),
      B('2、4、8、16，一共 16 段。', '先数^层：二，四，八，十六。打开，就是十六段。'),
      B('16 − 1 = 15 条！', '十六减一，等于十五条！', OK)
    ],
    els: cat(ask('一张长纸条，对折 4 次再打开', [0, 0.2], '有几条折痕？', [1, 0]), [strip(640, 430, 400, 1, [0, 0.4], { out: [2, 0] }), lbl(840, 530, '对折 4 次', GREY, [0, '四次'], { size: 54, out: [2, 0] })], ['2', '4', '8', '16'].map(function (s, i) { return num(300 + i * 230, 440, s, i === 3 ? RED : INK, [2, ['二，', '四，', '八，', '十六。'][i]], 92) }), [0, 1, 2].map(function (i) { return harrow(355 + i * 230, 465 + i * 230, 440, GREY, [2, ['四，', '八，', '十六。'][i]]) }),
      [lbl(1290, 440, '有', INK, [1, 0], { size: 60 }), slot('a9', 1450, 440, [1, 0], 160), lbl(1640, 440, '条折痕', INK, [1, 0], { size: 60 }), think('a9', [1, '折痕', 0.4]), fill('a9', [3, '十五'], '15'), opened(16, 160, 600, 1600, 80, [2, '打开'])], rep(15, function (i) { return dashV(260 + i * 100, 585, 695, [2, '打开', 0.5 + i * 0.04]) }), expr('16 − 1 = 15', 960, 800, 88, [3, 0.1], { at: { 3: [3, '等于'], 4: [3, '十五'] }, color: { 4: RED } }))
  })

  /* 10 叠着折、倒着想 */
  function chain(v, y, ats, u, c) { return v.map(function (n, i) { return lbl(1010 + i * 230, y, String(n), i === v.length - 1 ? RED : INK, ats[i], { size: 84, font: 'num' }) }).concat(v.slice(1).map(function (n, i) { return harrow(1065 + i * 230, 1175 + i * 230, y, c, ats[i + 1]) }), v.slice(1).map(function (n, i) { return lbl(1120 + i * 230, y - 62, '+' + v[i], c, ats[i + 1], { size: 44 }) })) }
  S.push({
    tag: '第二招 | 加上一个自己',
    beats: [
      B('3 张纸叠在一起，对折 2 次，有几层？', '三张纸叠在一起，对折两次，有几层？', { rate: '-6%', pause: 0.5 }),
      B('就从 3 开始：3、6、12 层！', '那就从三开始，每次加上一个自己：六，十二，十二层！', { pause: 0.4 }),
      B('对折 3 次后长 5 厘米，原来多长？', '纸条对折三次以后，长^五厘米，原来有多长^？', { rate: '-6%', pause: 0.5 }),
      B('倒着想，打开一次，加上一个自己：', '倒^着想，打开一次，也是加上一个自己：'),
      B('10、20、40，原来 40 厘米！', '十，二十，四十，原来长^四十厘米！', OK)
    ],
    els: cat([node(480, 330, 620, '3 张纸，对折 2 次', BLUE, [0, 0.2], { size: 56 }), node(480, 600, 620, '对折 3 次后 5 厘米', ORANGE, [2, 0.1], { size: 56 }), lbl(480, 430, '有几层？', RED, [0, '几层'], { size: 60 }), lbl(480, 700, '原来多长？', RED, [2, '原来'], { size: 60 })], chain([3, 6, 12], 350, [[1, '从三'], [1, '六，'], [1, '十二']], '', BLUE), chain([5, 10, 20, 40], 620, [[2, '五厘米'], [4, '十，'], [4, '二十'], [4, '四十']], '', ORANGE), [lbl(1590, 350, '层', INK, [1, '十二层'], { size: 60 }), lbl(1790, 700, '厘米', INK, [4, '四十厘米'], { size: 54 }), lbl(1230, 800, '每次，加上一个自己', GREEN, [3, '加上'], { size: 62 })])
  })

  /* 11 剪绳子 */
  function rope(X, Y, w, n, gap, color, at, o) { var d = 'M' + X + ' ' + Y, r = gap / 2, i; for (i = 0; i < n; i++) { d += 'H' + (i % 2 ? X : X + w); if (i < n - 1) d += 'a' + r + ' ' + r + ' 0 0 ' + (i % 2 ? 0 : 1) + ' 0 ' + gap } ; var x0 = X - r - 12, y0 = Y - 12, W = w + 2 * r + 24, HH = (n - 1) * gap + 24; return svg(x0, y0, W, HH, '<g transform="translate(' + (-x0) + ',' + (-y0) + ')"><path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="17" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="10" stroke-linecap="round"/></g>', at, { out: o && o.out }) }
  /* 打开的绳子：断口在 cuts（0～1），每段一个元素，颜色交替 */
  function pieces(X, Y, w, cuts, at, step, noNum) { var p = [0].concat(cuts, [1]), e = []; for (var i = 0; i < p.length - 1; i++) { var a = X + p[i] * w + 9, b = X + p[i + 1] * w - 9, t = add(at, i * step); e.push(svg(a, Y - 12, b - a, 24, '<path d="M9 12H' + (b - a - 9) + '" stroke="' + INK + '" stroke-width="18" stroke-linecap="round"/><path d="M9 12H' + (b - a - 9) + '" stroke="' + (i % 2 ? '#ef8f86' : '#7fb0e3') + '" stroke-width="11" stroke-linecap="round"/>', t, { anim: 'pop' })); if (!noNum) e.push(num((a + b) / 2, Y + 52, String(i + 1), i % 2 ? RED : BLUE, t, 50)) } return e }
  function knife(x, y1, y2, at, o) { return svg(x - 10, y1, 20, y2 - y1, '<path ' + H.AP + ' d="M10 6V' + (y2 - y1 - 6) + '" stroke="' + RED + '" stroke-width="9" stroke-linecap="round"/>', at, { draw: true, dur: 0.35, out: o && o.out }) }
  S.push({
    tag: '第二招 | 剪成几段',
    beats: [
      B('绳子对折 2 次，从中间剪 1 刀，有几段？', '一根绳子，对折两次，从中间剪一刀，有几段？', Q),
      B('对折 2 次有 4 层，一刀断了 4 处！', '对折两次，有四层。一刀下去，断了四处！', { pitch: '+5Hz', pause: 0.3 }),
      B('断 1 处是 2 段，段数比断的地方多 1。', '断一处，是两段。段数~，总比断的地方，多一。'),
      B('4 + 1 = 5 段！', '四加一，等于五段！', OK)
    ],
    els: cat([rope(330, 280, 560, 4, 56, '#e8b04a', [0, 0.2]), knife(610, 245, 485, [0, '一刀'])], rep(4, function (i) { return { t: 'ring', x: 610, y: 280 + i * 56, r: 24, color: RED, at: [1, '断了', i * 0.15], overlapOk: true } }), [lbl(1360, 290, '4 层 → 断 4 处', RED, [1, '四处'], { size: 68 }), lbl(1360, 400, '段数 = 断的地方 + 1', INK, [2, '多一'], { size: 60 })], pieces(210, 610, 1500, [0.125, 0.375, 0.625, 0.875], [3, 0.1], 0.18), expr('4 + 1 = 5', 800, 790, 92, [3, '四加'], { color: { 4: GREEN } }), [stamp(1240, 790, '5 段', [3, '五段'], { size: 78 })])
  })

  /* 12 你来试 */
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('你来试：绳子对折 2 次，剪 3 刀，', '你来试：绳子对折两次，剪三刀，', Q),
      B('打开一共有几段？', '打开，一共有几段？', Q5),
      B('4 层，1 刀断 4 处，3 刀断 12 处；', '有四层。一刀断四处，三刀，断四乘三，十二处；'),
      B('12 + 1 = 13 段！', '十二加一，等于十三段！', OK)
    ],
    els: cat(ask('绳子对折 2 次，剪 3 刀', [0, 0.2], '打开一共有几段？', [1, 0]), [rope(220, 400, 480, 4, 60, '#e8b04a', [0, 0.3])], [1, 2, 3].map(function (i) { return knife(220 + i * 120, 365, 615, [0, '三刀', i * 0.15]) }), rep(12, function (k) { var i = k / 4 | 0, j = k % 4; return { t: 'ring', x: 340 + i * 120, y: 400 + j * 60, r: 20, color: RED, at: [2, i ? '三刀' : '一刀', i ? (i - 1) * 0.2 : 0], overlapOk: true } }), [slot('a12', 1300, 450, [1, 0], 170), lbl(1450, 450, '段', INK, [1, 0], { size: 64 }), think('a12', [1, '几段', 0.4]), fill('a12', [3, '十三'], '13')], expr('4 × 3 = 12', 1300, 600, 84, [2, '四乘']), pieces(210, 720, 1500, rep(12, function (k) { var L = k / 3 | 0, i = k % 3; return (L + (i + 1) / 4) / 4 }), [3, 0.1], 0.05, true), expr('12 + 1 = 13', 960, 820, 80, [3, '十二'], { at: { 3: [3, '等于'], 4: [3, '十三'] }, color: { 4: GREEN } }))
  })

  S.push(H.mapScene(M, 2, '第二招也学会了！还有折起来的字母！', '第二招也学会了！还有，折起来的字母！'))

  /* ---------- 字母 ---------- */
  var LT = { C: '####/#.../#.../#.../####', H: '#..#/#..#/####/#..#/#..#', L: '#.../#.../#.../#.../####', P: '####/#..#/####/#.../#...', F: '####/#.../###./#.../#...', U: '#..#/#..#/#..#/#..#/####' }
  function lt(str, X, Y, g, color, at, o) {
    o = o || {}
    var h = {}, d = '', f = '', rows = str.split('/')
    rows.forEach(function (r, i) { r.split('').forEach(function (x, j) { if (x === '#') h[i + ',' + j] = 1 }) })
    Object.keys(h).forEach(function (k) { var p = k.split(','), i = +p[0], j = +p[1], x = PD + j * g, y = PD + i * g; f += '<rect x="' + x + '" y="' + y + '" width="' + g + '" height="' + g + '" fill="' + color + '" stroke="#8ba6c4" stroke-width="2"/>'; if (!h[(i - 1) + ',' + j]) d += 'M' + x + ' ' + y + 'h' + g; if (!h[(i + 1) + ',' + j]) d += 'M' + x + ' ' + (y + g) + 'h' + g; if (!h[i + ',' + (j - 1)]) d += 'M' + x + ' ' + y + 'v' + g; if (!h[i + ',' + (j + 1)]) d += 'M' + (x + g) + ' ' + y + 'v' + g })
    var e = svg(X - PD, Y - PD, rows[0].length * g + 2 * PD, rows.length * g + 2 * PD, f + '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="square"/>', at, { anim: o.anim || 'fade', out: o.out, outDur: o.outDur, glow: o.glow })
    if (o.fold) e.fold = o.fold
    return e
  }
  var g14 = 96, X14 = 250, Y14 = 290
  S.push({
    tag: '第三招 | 数格子，翻回去',
    beats: [
      B('第三招：数格子，翻回去。', '第三招：数^格子，翻回去。'),
      B('一张字母纸，折了一次。深色的，是两层。', '一张字母形状的纸，折了一次。深色的地方，是两层。'),
      B('浅色 7 格，算一次；深色 2 格，算两次：', '浅色七格，算一次；深色两格，要算两次：'),
      B('7 + 2 + 2 = 11 格！', '七加二，再加二，十一格！', UP),
      B('C 正好 11 格。翻开看看，对上了！', '字母 C，正好十一格。翻开看一看，对上了！', { pitch: '+5Hz', pause: 1.2 })
    ],
    els: cat([lt('####/#.../#...', X14, Y14, g14, CL, [0, 0.2]), lt('#.../####', X14, Y14 + 3 * g14, g14, CL, [0, 0.2], { anim: 'fade', fold: [[[0, 0.2], 'y', PD, PD, 0.001], [[4, '翻开'], 'y', PD, PD, 1.1]] }), lt('#/#', X14, Y14 + g14, g14, CD, [0, 0.25], { out: [4, '翻开'], outDur: 0.1, glow: [1, '深色'] })],
      [lbl(X14 + 2 * g14, 700, '深色 = 两层', BLUE, [1, '两层'], { size: 56, out: [4, 0] }), lbl(1320, 270, '浅色 7 格，深色 2 格', INK, [2, '七格'], { size: 60 })], expr('7 + 2 + 2 = 11', 1320, 390, 88, [3, '七加'], { color: { 2: BLUE, 4: BLUE, 6: RED } }),
      ['L', 'C', 'H'].reduce(function (a, c, i) { var x = 990 + i * 260; return a.concat([lt(LT[c], x, 500, 42, '#efe6d2', [3, 0.6 + i * 0.15]), lbl(x + 84, 765, [8, 11, 12][i] + ' 格', i === 1 ? RED : GREY, [4, 0], { size: 52 })]) }, []), [lt(LT.C, 1250, 500, 42, CO, [4, 'C']), check(1334, 845, [4, '对上'])])
  })

  /* 15 你来试 */
  var g15 = 78, X15 = 290, Y15 = 365, OL = ['F', 'P', 'U']
  S.push({
    tag: '第三招 | 你来试',
    beats: [
      B('你来试：折了一次，深色的地方是两层，', '你来试：折了一次，深色的地方，是两层，', Q),
      B('原来是哪个字母？', '原来，是哪个字母？', Q5),
      B('浅色 2 格，深色 5 格：2 + 5 + 5 = 12 格。', '浅色两格，深色五格，二加五，再加五，十二格。'),
      B('①只有 10 格，不对；②③都是 12 格。', '第一个，只有十格，不对。第二个、第三个，都是十二格。'),
      B('翻开来看，是②！', '那就翻开来看，是第二个，字母 P！', { pitch: '+5Hz', pause: 1.2 })
    ],
    els: cat(ask('折了一次，深色的地方是两层', [0, 0.2], '原来是哪个字母？', [1, 0]), [lt('##/#./##/#./#.', X15, Y15, g15, CL, [0, 0.3]), lt('##/.#/##/../..', X15 + 2 * g15, Y15, g15, CL, [4, '翻开', -0.05], { anim: 'none', fold: [[[4, '翻开', -0.05], 'x', PD, PD, 0.001], [[4, '翻开'], 'x', PD, PD, 1.1]] }), lt('##/#./##', X15, Y15, g15, CD, [0, 0.35], { out: [4, '翻开'], outDur: 0.1, glow: [2, '五格'] })],
      OL.map(function (c, i) { return lt(LT[c], 800 + i * 330, 380, 58, '#efe6d2', [1, 0]) }), ['①', '②', '③'].map(function (n, i) { return lbl(760 + i * 330, 405, n, INK, [1, 0], { size: 54, font: 'kai' }) }), [{ t: 'think', x: 960, y: 790, at: [1, '字母', 0.4], from: 5 }, lt(LT.P, 1130, 380, 58, CO, [4, '第二个']), check(1246, 795, [4, '第二个'])], [10, 12, 12].map(function (n, i) { return lbl(916 + i * 330, 725, n + ' 格', i ? INK : GREY, [3, i ? '十二格' : '十格'], { size: 52 }) }), [cross(1010, 725, [3, '不对'], 60)], expr('2 + 5 + 5 = 12', 480, 840, 70, [2, '二加'], { color: { 2: BLUE, 4: BLUE, 6: RED } }))
  })

  S.push(H.mapScene(M, 3, '三招都学会了！来个挑战！', '三招都学会了！来个挑战！'))

  /* 17 挑战 */
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('挑战：彩带对折 2 次，剪了几刀，', '挑战：一根彩带，对折两次，剪了几刀，', Q),
      B('打开正好 9 段。剪了几刀？', '打开，正好九段。剪了几刀？', Q5),
      B('用第二招，倒着想。9 段，是断了 8 处；', '用第二招，倒^着想：九段，九减一，是断了八处。'),
      B('对折 2 次有 4 层，1 刀断 4 处；', '对折两次，有四层，一刀，断四处；'),
      B('8 ÷ 4 = 2，剪了 2 刀！', '八除以四，等于二，剪了两刀！', OK)
    ],
    els: cat(ask('彩带对折 2 次，剪了几刀，打开正好 9 段', [0, 0.2], '剪了几刀？', [1, '剪了']), [rope(230, 420, 460, 4, 62, '#ef8f86', [0, 0.3]), knife(230 + 153, 385, 645, [4, '两刀']), knife(230 + 307, 385, 645, [4, '两刀', 0.25]), lbl(1130, 430, '剪了', INK, [1, 0], { size: 60 }), slot('a17', 1330, 430, [1, 0], 160), lbl(1470, 430, '刀', INK, [1, 0], { size: 60 }), think('a17', [1, '几刀', 0.4]), fill('a17', [4, '二，'], '2')], expr('9 − 1 = 8', 1090, 580, 80, [2, '九减']), [lbl(1500, 580, '断了 8 处', RED, [2, '八处'], { size: 58 }), lbl(1500, 690, '1 刀断 4 处', RED, [3, '四处'], { size: 58 })], expr('8 ÷ 4 = 2', 1090, 690, 80, [4, 0.1], { color: { 4: GREEN } }), pieces(210, 800, 1500, rep(8, function (k) { var L = k / 2 | 0, i = k % 2; return (L + (i + 1) / 3) / 4 }), [4, '两刀', 0.4], 0.07, true))
  })

  S.push(H.chant([['折痕当成小镜子，倒着打开照一照；', '折痕，当^成小镜子；倒^着打开，照一照；'], ['一层变两层，二四八十六；', '一层变两层，二、四、八、十六；'], ['一刀断几处，段数再加一。', '一刀断几处，段数~，再加一。']]))
  S.push(H.ending(M, [['想一想：绳子对折 3 次，从中间剪 2 刀，', '想一想：一根绳子，对折三次，从中间剪两刀，', '一根绳子对折 3 次，从中间剪 2 刀'], ['一共有几段？', '一共有几段？', '一共有几段？']]))

  var cc = c0.concat(shift(UD(c0, 3), 3, 0))
  S.cover = H.cover('对称与空间 · 进阶', '折纸和剪纸（进阶）', '折一折，剪一刀，打开什么样？', [pap(3, 3, c0, 420, 590, 78, CB, 0), dashV(420 + 234, 570, 844, 0), dashH(590 + 234, 400, 674, 0), lbl(880, 700, '→', GREY, 0, { size: 110, font: 'num' }), pap(6, 6, cc.concat(shift(LR(cc, 3), 0, 3)), 1080, 510, 62, CO, 0)])
  S.cover.els[1].size = 128
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
