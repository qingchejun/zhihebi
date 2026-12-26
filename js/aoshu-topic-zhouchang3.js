/**
 * 知识点「巧求周长：找长和宽的关系」（三年级上 26，对照学而思 5 级第 6 讲例 2、4、练 4、5、9、11、12；拆题笔记 docs/l3/三上-26-巧求周长：找长和宽的关系.md）。
 * method 三招：几条宽等于几条长（pin）；切成一条一条，都换成宽（jie）；剪一刀，剪痕算两遍（jian）。
 * 图按真实比例画。独立自检 tools/check-aoshu-gen.js 的 checkZhouchang3（从图上量）。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var ID = 'zhouchang3'
  function mk(v, th, o) { o.theme = th; o.key = th + ':' + o.key; return U.makeQ(ID, v, o) }
  function n2(x) { return Math.round(x * 100) / 100 }
  function rect(x, y, w, h) { return '<rect x="' + n2(x) + '" y="' + n2(y) + '" width="' + n2(w) + '" height="' + n2(h) + '" fill="#fff" stroke="#111" stroke-width="1.6"/>' }
  /* 小长方形 [x, y, w, h]（单位：份），等比放进 160 × 84 */
  function pinSVG(P, cls) {
    var W = 0, H = 0
    P.forEach(function (p) { W = Math.max(W, p[0] + p[2]); H = Math.max(H, p[1] + p[3]) })
    var k = Math.min(160 / W, 84 / H)
    return U.svgBox(Math.ceil(W * k) + 4, Math.ceil(H * k) + 4, cls || 'fig-e2', 1.5, P.map(function (p) { return rect(2 + p[0] * k, 2 + p[1] * k, p[2] * k, p[3] * k) }).join(''))
  }
  /* n 个竖着排，上面（下面）横着放 r 个；1 条长 = n 条宽 */
  function layA(n, r, up) {
    var P = [], i
    for (i = 0; i < n; i++) P.push([i, up ? r : 0, 1, n])
    for (i = 0; i < r; i++) P.push([0, up ? i : n + i, n, 1])
    return P
  }
  /* 上面横着 a 个，下面竖着 b 个；a 条长 = b 条宽：宽 a 份、长 b 份 */
  function layB(a, b, up) {
    var P = [], i
    for (i = 0; i < a; i++) P.push([i * b, up ? 0 : b, b, a])
    for (i = 0; i < b; i++) P.push([i * a, up ? a : 0, a, b])
    return P
  }

  function genPin(s) {
    var L = s.difficulty, B = L === 'L3' ? U.rand() < 0.7 : L === 'L2' && U.rand() < 0.35, up = R(0, 1), a, b, n, r, P, xw, xl, W, H, who, give, ask, u
    if (B) { var ab = U.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5]]); a = ab[0]; b = ab[1]; P = layB(a, b, up); xw = a; xl = b; W = a * b; H = a + b }
    else { n = R(2, L === 'L1' ? 4 : 5); r = R(1, L === 'L1' ? 2 : 3); P = layA(n, r, up); xw = 1; xl = n; W = n; H = n + r; if (n === r) return null }
    u = R(2, L === 'L1' ? 6 : B ? 5 : 9)
    give = L === 'L1' ? U.pick(['kuan', 'kuan', 'chang']) : L === 'L2' ? U.pick(['xiao', 'xiao', 'kuan']) : U.pick(['xiao', 'da', 'da'])
    ask = give === 'da' ? 'xiao' : 'da'
    var V = { kuan: xw * u, chang: xl * u, xiao: 2 * (xw + xl) * u, da: 2 * (W + H) * u }, NM = { kuan: '小长方形的宽', chang: '小长方形的长', xiao: '小长方形的周长', da: '大长方形的周长' }
    var fen = B ? '份' : '条宽', sol = [['找关系', B ? '横着放的 ' + a + ' 条长，正好等于竖着放的 ' + b + ' 条宽。把宽看成 ' + a + ' 份，长就是 ' + b + ' 份。' : '竖着放的 ' + n + ' 个小长方形，' + n + ' 条宽正好等于 1 条长。']]
    var hx = xw + xl, hd = W + H
    var xiao = '小长方形的长加宽是 ' + xl + ' + ' + xw + ' = ' + hx + '（' + fen + '），一圈是 ' + hx + ' × 2 = ' + 2 * hx + '（' + fen + '）', da = '大长方形两边是 ' + W + ' ' + fen + '和 ' + H + ' ' + fen + '，一圈是 ' + '' + W + ' × 2 + ' + H + ' × 2 = ' + 2 * hd + '（' + fen + '）'
    var one = B ? '1 份' : '1 条宽'
    if (give === 'xiao') sol.push(['求' + one, xiao + '：' + V.xiao + ' ÷ ' + 2 * hx + ' = ' + u + '（厘米）。'])
    if (give === 'da') sol.push(['求' + one, da + '：' + V.da + ' ÷ ' + 2 * hd + ' = ' + u + '（厘米）。'])
    if (give === 'chang') sol.push(['求' + one, V.chang + ' ÷ ' + xl + ' = ' + u + '（厘米）。'])
    if (give === 'kuan' && B) sol.push(['求' + one, V.kuan + ' ÷ ' + xw + ' = ' + u + '（厘米）。'])
    sol.push([ask === 'da' ? '大长方形一圈' : '小长方形一圈', (ask === 'da' ? da : xiao) + '，' + u + ' × ' + 2 * (ask === 'da' ? hd : hx) + ' = ' + V[ask] + '（厘米）。'])
    return mk('pin', B ? 'ji' : 'yi', { stem: '用 ' + P.length + ' 个同样的小长方形，正好拼成一个大长方形（看图）。' + NM[give] + '是 ' + V[give] + ' 厘米，' + NM[ask] + '是多少厘米？', fig: pinSVG(P), ans: V[ask], label: NM[ask] + '是', suffix: '厘米。', sol: sol, key: [B ? [a, b] : [n, r], up, u, give].join() })
  }

  function genJie(s) {
    var L = s.difficulty, k = R(2, L === 'L1' ? 4 : 6), w = R(2, L === 'L1' ? 5 : 9), side = k * w, shu = R(0, 1), P = [], i, f = L === 'L1' ? U.pick(['bian', 'bian', 'zheng']) : L === 'L2' ? U.pick(['tiao', 'tiao', 'zheng', 'jia']) : U.pick(['cha', 'cha', 'duo', 'jia2'])
    if (side < 6 || side > 48) return null
    for (i = 0; i < k; i++) P.push(shu ? [i, 0, 1, k] : [0, i, k, 1])
    var fig = pinSVG(P), st = '把一个正方形平均切成 ' + k + ' 个一样的小长方形（看图）。', pt = 2 * (k + 1) * w, pz = 4 * side, gx = ['都换成宽', '正方形的边长，正好是小长方形的 ' + k + ' 条宽。小长方形一圈有 2 条长、2 条宽，合起来是 ' + k + ' × 2 + 2 = ' + 2 * (k + 1) + '（条宽）。']
    function q(th, stem, ans, label, sol) { return mk('jie', th, { stem: st + stem, fig: fig, ans: ans, label: label, suffix: '厘米。', sol: sol, key: [k, w, shu].join() }) }
    if (f === 'bian') return q(f, '正方形的边长是 ' + side + ' 厘米，每个小长方形的周长是多少厘米？', pt, '每个小长方形的周长是', [['找长和宽', '小长方形的长就是边长 ' + side + ' 厘米，宽是 ' + side + ' ÷ ' + k + ' = ' + w + '（厘米）。'], ['求周长', side + ' × 2 + ' + w + ' × 2 = ' + pt + '（厘米）。']])
    if (f === 'zheng') return q(f, '正方形的周长是 ' + pz + ' 厘米，每个小长方形的周长是多少厘米？', pt, '每个小长方形的周长是', [['求边长', pz + ' ÷ 4 = ' + side + '（厘米），这是小长方形的长。'], ['求宽', side + ' ÷ ' + k + ' = ' + w + '（厘米）。'], ['求周长', side + ' × 2 + ' + w + ' × 2 = ' + pt + '（厘米）。']])
    var qiu = ['求正方形', '边长 ' + w + ' × ' + k + ' = ' + side + '（厘米），周长 ' + side + ' × 4 = ' + pz + '（厘米）。']
    if (f === 'tiao') return q(f, '每个小长方形的周长是 ' + pt + ' 厘米，正方形的周长是多少厘米？', pz, '正方形的周长是', [gx, ['求 1 条宽', pt + ' ÷ ' + 2 * (k + 1) + ' = ' + w + '（厘米）。'], qiu])
    var kan = ['看切了几刀', '切了 ' + (k - 1) + ' 刀，每刀多出 2 条边长，一共多 ' + (k - 1) + ' × 2 = ' + 2 * (k - 1) + '（条边长）。']
    if (f === 'jia') return q(f, '正方形的边长是 ' + side + ' 厘米，这些小长方形的周长加起来是多少厘米？', pt * k, '加起来是', [kan, ['合起来', '正方形一圈 4 条边长，加上多出来的，是 4 + ' + 2 * (k - 1) + ' = ' + (2 * k + 2) + '（条边长）：' + side + ' × ' + (2 * k + 2) + ' = ' + pt * k + '（厘米）。']])
    if (f === 'cha') return q(f, '每个小长方形的周长，比正方形的周长少 ' + (pz - pt) + ' 厘米。正方形的周长是多少厘米？', pz, '正方形的周长是', [gx, ['比一比', '正方形一圈是 ' + k + ' × 4 = ' + 4 * k + '（条宽），少了 ' + 4 * k + ' − ' + 2 * (k + 1) + ' = ' + (2 * k - 2) + '（条宽）。'], ['求 1 条宽', (pz - pt) + ' ÷ ' + (2 * k - 2) + ' = ' + w + '（厘米）。'], qiu])
    if (f === 'duo') return q(f, '这些小长方形的周长加起来，比正方形的周长多 ' + (pt * k - pz) + ' 厘米。正方形的周长是多少厘米？', pz, '正方形的周长是', [kan, ['求边长', (pt * k - pz) + ' ÷ ' + 2 * (k - 1) + ' = ' + side + '（厘米）。'], ['求周长', side + ' × 4 = ' + pz + '（厘米）。']])
    return q(f, '这些小长方形的周长加起来是 ' + pt * k + ' 厘米。正方形的周长是多少厘米？', pz, '正方形的周长是', [kan, ['求边长', '加上正方形一圈 4 条，一共 ' + (2 * k + 2) + ' 条边长：' + pt * k + ' ÷ ' + (2 * k + 2) + ' = ' + side + '（厘米）。'], ['求周长', side + ' × 4 = ' + pz + '（厘米）。']])
  }

  function jianSVG(a, b, x0, V, Hs, biao, cls) { /* V 竖的几段（和 = b），Hs 横的几段（正的往右） */
    var k = Math.min(170 / a, 84 / b), x = x0, y = 0, pts = [[x, y]], t = '', i
    for (i = 0; i < V.length; i++) {
      y += V[i]; pts.push([x, y])
      if (i < Hs.length) { if (biao) t += '<text x="' + n2(14 + (x + Hs[i] / 2) * k) + '" y="' + n2(4 + y * k - 4) + '" font-size="11" text-anchor="middle">' + Math.abs(Hs[i]) + '</text>'; x += Hs[i]; pts.push([x, y]) }
    }
    return U.svgBox(Math.ceil(a * k) + 40, Math.ceil(b * k) + 22, cls || 'fig-e2', 1.5, rect(14, 4, a * k, b * k) + '<polyline points="' + pts.map(function (p) { return n2(14 + p[0] * k) + ',' + n2(4 + p[1] * k) }).join(' ') + '" fill="none" stroke="#111" stroke-width="2" stroke-dasharray="5 3"/>' + t + '<text x="' + n2(14 + a * k / 2) + '" y="' + n2(b * k + 17) + '" font-size="11" text-anchor="middle">' + a + '</text><text x="' + n2(18 + a * k) + '" y="' + n2(8 + b * k / 2) + '" font-size="11">' + b + '</text>')
  }
  function genJian(s) {
    var L = s.difficulty, a = R(12, L === 'L1' ? 20 : 36), b = R(7, L === 'L1' ? 12 : 20), m = L === 'L1' ? 1 : R(1, 2), V = [], Hs = [], x0 = R(3, a - 3), x = x0, left = b, i, h
    if (b >= a || b * 3 < a) return null
    for (i = 0; i < m; i++) { var v = R(3, left - 3 * (m - i)); if (!(v >= 3)) return null; V.push(v); left -= v }
    V.push(left)
    for (i = 0; i < m; i++) { h = R(3, 12) * (R(0, 1) ? 1 : -1); if (x + h < 2 || x + h > a - 2) return null; Hs.push(h); x += h }
    var hs = Hs.map(Math.abs), H = hs.reduce(function (p, c) { return p + c }, 0), c = b + H, P = 2 * (a + b), T = P + 2 * c, f = L === 'L1' ? 'gei' : L === 'L2' ? 'biao' : U.pick(['biao', 'fan', 'fan', 'kuan']), fig = jianSVG(a, b, x0, V, Hs, f === 'biao')
    var st = '一张长方形纸，长 ' + a + ' 厘米、宽 ' + b + ' 厘米，沿虚线剪成两块（看图）。', yuan = ['原来一圈', a + ' × 2 + ' + b + ' × 2 = ' + P + '（厘米）。']
    if (f === 'gei') return mk('jian', f, { stem: st + '虚线一共长 ' + c + ' 厘米，两块纸的周长加起来是多少厘米？', fig: fig, ans: T, label: '加起来是', suffix: '厘米。', sol: [yuan, ['剪痕算两遍', '虚线两边各成了一条新的边，多出 ' + c + ' × 2 = ' + 2 * c + '（厘米）。'], ['加起来', P + ' + ' + 2 * c + ' = ' + T + '（厘米）。']], key: [a, b, c].join() })
    if (f === 'biao') return mk('jian', f, { stem: st + '虚线都是横的和竖的，横的长度标在图上。两块纸的周长加起来是多少厘米？', fig: fig, ans: T, label: '加起来是', suffix: '厘米。', sol: [['求虚线长', '竖的几段接起来，正好是宽 ' + b + ' 厘米；再加横的：' + b + ' + ' + hs.join(' + ') + ' = ' + c + '（厘米）。'], yuan, ['剪痕算两遍', P + ' + ' + c + ' × 2 = ' + T + '（厘米）。']], key: [a, b, hs, V].join() })
    if (f === 'fan') return mk('jian', f, { stem: st + '两块纸的周长加起来是 ' + T + ' 厘米，虚线一共长多少厘米？', fig: fig, ans: c, label: '虚线一共长', suffix: '厘米。', sol: [yuan, ['多出多少', T + ' − ' + P + ' = ' + 2 * c + '（厘米）。'], ['剪痕算两遍', '多出来的是 2 条虚线：' + 2 * c + ' ÷ 2 = ' + c + '（厘米）。']], key: [a, b, c].join() })
    return mk('jian', f, { stem: st + '虚线都是横的和竖的。两块纸的周长加起来是 ' + T + ' 厘米，虚线里横的' + (m > 1 ? '几段一共' : '那段') + '长多少厘米？', fig: fig, ans: H, label: '长', suffix: '厘米。', sol: [yuan, ['求虚线长', '多出 ' + T + ' − ' + P + ' = ' + 2 * c + '（厘米），虚线长 ' + 2 * c + ' ÷ 2 = ' + c + '（厘米）。'], ['减掉竖的', '竖的接起来是宽 ' + b + ' 厘米：' + c + ' − ' + b + ' = ' + H + '（厘米）。']], key: [a, b, H, m].join() })
  }

  var TOPIC = {
    id: ID,
    no: '26',
    stage: 'L3A',
    name: '巧求周长：找长和宽的关系',
    lesson: {
      v2: true,
      type: 'method',
      title: '长和宽的关系 · 方法讲解',
      goal: '看图找出几条宽等于几条长，都换成一样的边，再求周长。',
      think: { q: '9 个同样的小长方形，上面横着排 4 个，下面竖着排 5 个，正好拼成大长方形，大长方形的周长是 58 厘米。小长方形的周长是多少？', a: '18 厘米。4 条长 = 5 条宽，宽 4 份、长 5 份。大长方形两边是 20 份和 9 份，一圈 58 份，1 份是 1 厘米，小长方形一圈 18 份。' },
      sections: [
        { kind: 'hook', paras: ['5 个同样的小长方形，拼成一个大长方形。小长方形的周长是 40 厘米，大长方形的周长是多少？', '长和宽都没告诉你。可是图会说话：竖着放的 3 条宽，正好和 1 条长一样长。'], figHTML: pinSVG(layA(3, 2, 1)) },
        { kind: 'move', name: '看图找：几条宽等于几条长', tip: '上面一条边是长，下面一条边是几条宽，它们一样长。', steps: ['找一条边，上面和下面用不同的摆法拼出来。', '写出关系：1 条长 = 3 条宽。', '小长方形一圈有几条宽，先求出 1 条宽。', '再数大长方形一圈有几条宽。'], pitfall: '大长方形的周长不是 5 个小周长加起来，里面的边不算。', figHTML: pinSVG(layA(3, 1, 1)), variants: ['pin'] },
        { kind: 'move', name: '切成一条一条，都换成宽', tip: '正方形切成 4 条，边长就是 4 条宽。', steps: ['正方形边长 = 几条宽，切成几条就是几。', '一条的周长：2 条长、2 条宽，都换成宽。', '求全部加起来：切一刀，多出 2 条边长。'], pitfall: '小长方形的周长不是正方形周长 ÷ 4。', figHTML: pinSVG([[0, 0, 1, 4], [1, 0, 1, 4], [2, 0, 1, 4], [3, 0, 1, 4]]), variants: ['jie'] },
        { kind: 'move', name: '剪一刀，剪痕算两遍', tip: '剪开以后，左边那块有这条边，右边那块也有。', steps: ['先求原来一圈。', '求剪痕多长：竖的几段接起来就是宽，再加横的。', '两块周长的和 = 原来一圈 + 2 条剪痕。'], pitfall: '剪痕弯弯曲曲也一样，要算两遍，别只加一遍。', figHTML: jianSVG(16, 9, 5, [4, 5], [6], true), variants: ['jian'] },
        { kind: 'pick', rows: [['几个一样的小长方形拼起来', '看图找：几条宽等于几条长', ['pin']], ['正方形切成几条', '切成一条一条，都换成宽', ['jie']], ['剪成两块，问周长一共多少', '剪一刀，剪痕算两遍', ['jian']]] },
        { kind: 'chant', chant: '长宽不知看图上，几条宽等几条长；都换成宽好相加，剪痕两边都算上。' }
      ]
    },
    variants: [
      { id: 'pin', setting: 'vZc3Pin', label: '拼成大长方形', idea: '同一条边有两种拼法，看出几条宽等于几条长，再都换成宽。', lessonOk: function (q) { return q.theme === 'yi' }, gen: U.retry(genPin) },
      { id: 'jie', setting: 'vZc3Jie', label: '切成几条', idea: '正方形切成几条，边长就是几条宽，周长都换成宽来数。', lessonOk: function (q) { return /^(bian|tiao|cha)$/.test(q.theme) }, gen: U.retry(genJie) },
      { id: 'jian', setting: 'vZc3Jian', label: '沿折线剪开', idea: '剪一刀，两块纸上都有这条剪痕，周长的和多出两条剪痕。', lessonOk: function (q) { return /^(gei|biao)$/.test(q.theme) }, gen: U.retry(genJian) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '长和宽的关系 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics[ID] = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
