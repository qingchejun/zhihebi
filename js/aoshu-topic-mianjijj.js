/**
 * 知识点「巧求面积（进阶）」（三年级上 29，对照学而思大白本第 7 讲 4、8～12、18、21，5 级第 9 讲例 4、6、练 15～17；拆题笔记 docs/l3/三上-29-巧求面积（进阶）.md）。
 * method 四招：多出来的拼成一长条（zeng）；围一圈的分成一样的 4 块（hui）；十字切开按倍数推（shizi）；都加上重叠，差不变（cha）。
 * 画图用巧求面积的 board。独立自检 tools/check-aoshu-gen.js 的 checkMianjijj。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var ID = 'mianjijj'
  function mk(v, th, o) { o.theme = th; o.key = th + ':' + o.key; return U.makeQ(ID, v, o) }
  function board(W, H, a, b) { return root.SumSum.aoshu.topics.mianji2.tools.board(W, H, a, b) } /* 用的时候才取 */
  function x(a, b) { return a + ' × ' + b + ' = ' + a * b }
  var F2 = '平方厘米'

  function figZeng(s, p, q, lab) { /* 正方形边长 s，右边多 p，下面多 q */
    var B = board(s + p, s + q, 130, 100)
    B.box(0, 0, s, s).box(s, 0, p, s, '#ddd').box(0, s, s, q, '#ddd').box(s, s, p, q, '#bbb')
    if (lab) B.dim(s, 0, s + p, 0, 'u').dim(s + p, s, s + p, s + q, 'r')
    return B.svg()
  }
  function genZeng(g) {
    var L = g.difficulty, s = R(L === 'L1' ? 3 : 5, L === 'L1' ? 10 : 24), d = R(2, L === 'L1' ? 5 : 8), f = U.pick(L === 'L1' ? ['jia'] : L === 'L2' ? ['jia', 'jian'] : ['bian', 'bian', 'jian']), D, i = R(0, 1)
    if (f === 'jia') {
      D = 2 * s * d + d * d
      return mk('zeng', f, { stem: '一个正方形，边长增加 ' + d + ' 厘米，面积就增加 ' + D + ' 平方厘米（看图）。原来正方形的' + (i ? '面积是多少平方厘米' : '边长是多少厘米') + '？', fig: figZeng(s, d, d, true), ans: i ? s * s : s, label: i ? '原来的面积是' : '原来的边长是', suffix: (i ? F2 : '厘米') + '。', sol: [['减掉角上的小正方形', x(d, d) + '，' + D + ' − ' + d * d + ' = ' + 2 * s * d + '（' + F2 + '）。'], ['拼成一长条', '剩下两块一样大，接起来是宽 ' + d + ' 厘米的长条，长 ' + 2 * s * d + ' ÷ ' + d + ' = ' + 2 * s + '（厘米）。'], ['求边长', '长条的长是 2 条边长：' + 2 * s + ' ÷ 2 = ' + s + '（厘米）。']].concat(i ? [['求面积', x(s, s) + '（' + F2 + '）。']] : []), key: [s, d, i].join() })
    }
    if (f === 'jian') { /* 大正方形边长 s+d，减 d */
      D = 2 * s * d + d * d; var b = s + d
      return mk('zeng', f, { stem: '一个正方形，边长减少 ' + d + ' 厘米，面积就减少 ' + D + ' 平方厘米（涂灰的是减少的）。原来正方形的' + (i ? '面积是多少平方厘米' : '边长是多少厘米') + '？', fig: figZeng(s, d, d, true), ans: i ? b * b : b, label: i ? '原来的面积是' : '原来的边长是', suffix: (i ? F2 : '厘米') + '。', sol: [['减掉角上的小正方形', x(d, d) + '，' + D + ' − ' + d * d + ' = ' + 2 * s * d + '（' + F2 + '）。'], ['拼成一长条', '剩下两块一样大，接起来宽 ' + d + ' 厘米，长 ' + 2 * s * d + ' ÷ ' + d + ' = ' + 2 * s + '（厘米）。'], ['求现在的边长', 2 * s + ' ÷ 2 = ' + s + '（厘米）。'], ['求原来的边长', s + ' + ' + d + ' = ' + b + '（厘米）。']].concat(i ? [['求面积', x(b, b) + '（' + F2 + '）。']] : []), key: [s, d, i].join() })
    }
    var p = R(2, 9), q = R(1, 8); if (p <= q) return null
    D = s * (p + q) + p * q; var A = (s + p) * (s + q)
    return mk('zeng', f, { stem: '一个长方形，长减少 ' + p + ' 厘米、宽减少 ' + q + ' 厘米，就变成正方形，面积少了 ' + D + ' 平方厘米（涂灰的）。原来长方形的面积是多少平方厘米？', fig: figZeng(s, p, q, true), ans: A, label: '原来的面积是', suffix: F2 + '。', sol: [['减掉角上那块', x(p, q) + '，' + D + ' − ' + p * q + ' = ' + s * (p + q) + '（' + F2 + '）。'], ['拼成一长条', '剩下两块的长都等于正方形的边长，拼起来宽 ' + p + ' + ' + q + ' = ' + (p + q) + '（厘米）。'], ['求边长', s * (p + q) + ' ÷ ' + (p + q) + ' = ' + s + '（厘米）。'], ['求原来的面积', '长 ' + (s + p) + ' 厘米，宽 ' + (s + q) + ' 厘米：' + x(s + p, s + q) + '（' + F2 + '）。']], key: [s, p, q].join() })
  }

  function figHui(s, d) { /* 中间空的边长 s，一圈宽 d；风车切法 */
    var b = s + 2 * d, B = board(b, b, 110, 100)
    B.box(0, 0, s + d, d, '#ddd').box(s + d, 0, d, s + d, '#ddd').box(d, s + d, s + d, d, '#ddd').box(0, d, d, s + d, '#ddd').box(d, d, s, s)
    return B
  }
  function figPlain(s, d) { var b = s + 2 * d; return board(b, b, 110, 100).box(0, 0, b, b, '#ddd').box(d, d, s, s) }
  function genHui(g) {
    var L = g.difficulty, s = R(L === 'L1' ? 3 : 4, L === 'L1' ? 10 : 20), d = R(1, L === 'L1' ? 3 : 6), S = 4 * d * (s + d), f = L === 'L1' ? 'shun' : L === 'L2' ? U.pick(['ni', 'ni', 'shun']) : U.pick(['ni', 'che', 'che']), i = R(0, 1)
    if (f === 'che') { /* 四个一样的长方形围成大正方形，中间空一个小正方形 */
      var a = R(4, 11), b = R(2, a - 1), M = a + b, m = a - b, j = R(0, 2)
      if (m < 2) return null
      return mk('hui', f, { stem: '4 个一样的长方形围成一个大正方形，中间空着一个小正方形（看图）。大正方形的面积是 ' + M * M + ' 平方厘米，小正方形的面积是 ' + m * m + ' 平方厘米。每个长方形的' + ['长是多少厘米', '宽是多少厘米', '周长是多少厘米'][j] + '？', fig: figHui(m, b).svg(), ans: [a, b, 2 * M][j], label: ['长是', '宽是', '周长是'][j], suffix: '厘米。', sol: [['先求两个边长', x(M, M) + '，大正方形边长 ' + M + ' 厘米；' + x(m, m) + '，小正方形边长 ' + m + ' 厘米。'], ['看图找关系', '大边长 = 长 + 宽，小边长 = 长 − 宽。']].concat(j === 2 ? [['求周长', '长加宽是 ' + M + ' 厘米，周长 ' + x(M, 2) + '（厘米）。']] : [['和差问题', '宽：' + M + ' − ' + m + ' = ' + 2 * b + '，' + 2 * b + ' ÷ 2 = ' + b + '（厘米）' + (j ? '' : '；长：' + b + ' + ' + m + ' = ' + a + '（厘米）') + '。']]), key: [a, b, j].join() })
    }
    var st = '一个正方形水池，四周有一圈宽 ' + d + ' 米的草地（涂灰的），外面也是正方形。'
    if (f === 'shun') return mk('hui', f, { stem: st + '水池的边长是 ' + s + ' 米，草地的面积是多少平方米？', fig: figPlain(s, d).svg(), ans: S, label: '草地的面积是', suffix: '平方米。', sol: [['分成一样的 4 块', '像风车那样切，每块宽 ' + d + ' 米，长 ' + s + ' + ' + d + ' = ' + (s + d) + '（米）。'], ['一块的面积', x(s + d, d) + '（平方米）。'], ['4 块', x((s + d) * d, 4) + '（平方米）。']], dia: figHui(s, d).svg(), key: [s, d].join() })
    return mk('hui', f, { stem: st + '草地的面积是 ' + S + ' 平方米，水池的' + (i ? '面积是多少平方米' : '边长是多少米') + '？', fig: figPlain(s, d).svg(), ans: i ? s * s : s, label: i ? '水池的面积是' : '水池的边长是', suffix: (i ? '平方米' : '米') + '。', sol: [['分成一样的 4 块', '像风车那样切，一块是 ' + S + ' ÷ 4 = ' + S / 4 + '（平方米）。'], ['求一块的长', '宽是 ' + d + ' 米，长 ' + S / 4 + ' ÷ ' + d + ' = ' + (s + d) + '（米）。'], ['求水池边长', '一块的长 = 水池边长 + ' + d + '：' + (s + d) + ' − ' + d + ' = ' + s + '（米）。']].concat(i ? [['求面积', x(s, s) + '（平方米）。']] : []), dia: figHui(s, d).svg(), key: [s, d, i].join() })
  }

  function figShi(C, Rw, T) { /* C 列宽，Rw 行高，T[r][c] 写什么 */
    var W = C.reduce(function (a, b) { return a + b }, 0), H = Rw.reduce(function (a, b) { return a + b }, 0), B = board(W, H, 150, 96), y = 0
    Rw.forEach(function (h, r) { var xx = 0; C.forEach(function (w, c) { B.box(xx, y, w, h, T[r][c] === '？' ? '#ddd' : '#fff').txt(xx + w / 2, y + h / 2, T[r][c]); xx += w }); y += h })
    return B.svg()
  }
  function genShizi(g) {
    var L = g.difficulty, nc = L === 'L1' ? 2 : L === 'L2' ? U.pick([2, 3]) : 3, nr = L === 'L3' ? 3 : 2, r1 = R(2, 4), k = R(2, 3), m = R(2, 4), Rw = nr === 2 ? [r1, r1 * k] : [r1, r1 * k, r1 * m], C = [], i, T
    if (nr === 3 && k === m || r1 * Math.max(k, nr === 3 ? m : 0) > 12) return null
    for (i = 0; i < nc; i++) C.push(nr === 3 ? R(5, 12) : R(3, 9))
    if (nr === 3 && (k + m > 6 || C[0] + C[1] + C[2] < 1.3 * r1 * (1 + k + m))) return null /* 太扁的格子写不下数 */
    var A = Rw.map(function (h) { return C.map(function (w) { return h * w }) }), c0 = R(0, nc - 1)
    if (nr === 2) { /* 有一列上下都知道，别的列只知道一格 */
      var lack = [], ask
      T = A.map(function (r) { return r.map(String) })
      for (i = 0; i < nc; i++) if (i !== c0) { var up = R(0, 1); lack.push([up, i]); T[up][i] = '' }
      ask = U.pick(lack); T[ask[0]][ask[1]] = '？'
      var o = A[1 - ask[0]][ask[1]], v = A[ask[0]][ask[1]]
      return mk('shizi', nc === 2 ? 'si' : 'liu', { stem: '一个长方形被横着、竖着的直线切成 ' + 2 * nc + ' 块，' + (nc + 1) + ' 块的面积写在图里（单位：平方厘米）。「？」那块的面积是多少平方厘米？', fig: figShi(C, Rw, T), ans: v, label: '面积是', suffix: F2 + '。', sol: [['找上下都知道的一列', '下面 ' + A[1][c0] + '，上面 ' + A[0][c0] + '：' + A[1][c0] + ' ÷ ' + A[0][c0] + ' = ' + k + '，下面是上面的 ' + k + ' 倍。'], ['每一列都一样', '同一列宽一样，面积是几倍，高就是几倍，所以每一列下面都是上面的 ' + k + ' 倍。'], ['算一算', ask[0] ? x(o, k) + '（' + F2 + '）。' : o + ' ÷ ' + k + ' = ' + v + '（' + F2 + '）。']], key: [C, Rw, c0, ask, lack.length].join() })
    }
    T = A.map(function () { return ['', '', ''] })
    var B = [1, k, m], step = [], tot = 0, know = []
    for (i = 0; i < 3; i++) T[i][c0] = String(A[i][c0])
    for (i = 0; i < 3; i++) if (i !== c0) { var r = R(0, 2); know.push(r); T[r][i] = String(A[r][i]); step.push('第 ' + (i + 1) + ' 列：' + (r ? '第一行 ' + A[r][i] + ' ÷ ' + B[r] + ' = ' + A[0][i] + '，' : '第一行 ' + A[0][i] + '，') + '一共 ' + x(A[0][i], 1 + k + m)) }
    A.forEach(function (e) { e.forEach(function (z) { tot += z }) })
    if (!know[0] && !know[1]) return null
    return mk('shizi', 'jiu', { stem: '一个长方形被横着、竖着的直线切成 9 块，5 块的面积写在图里（单位：平方厘米）。整个大长方形的面积是多少平方厘米？', fig: figShi(C, Rw, T), ans: tot, label: '面积是', suffix: F2 + '。', sol: [['看三块都知道的一列', '第 ' + (c0 + 1) + ' 列从上到下是 ' + [0, 1, 2].map(function (e) { return A[e][c0] }).join('、') + '，第二行是第一行的 ' + k + ' 倍，第三行是第一行的 ' + m + ' 倍。每一列都是这样。'], ['一列有几份', '第一行看成 1 份，一列就是 1 + ' + k + ' + ' + m + ' = ' + (1 + k + m) + '（份）。'], ['每列各多少', step.join('；') + '；第 ' + (c0 + 1) + ' 列 ' + x(A[0][c0], 1 + k + m) + '。'], ['合起来', [0, 1, 2].map(function (c) { return A[0][c] * (1 + k + m) }).join(' + ') + ' = ' + tot + '（' + F2 + '）。']], key: [C, Rw, c0, know].join() })
  }

  function figCha(a, b, c, d, p, q) { return board(a + c - p, b + d - q, 140, 100).box(0, 0, a, b, '#ddd').box(a - p, b - q, c, d, '#ddd').box(a - p, b - q, p, q) }
  function genCha(g) {
    var L = g.difficulty, a = R(4, L === 'L1' ? 10 : 16), c = R(3, a - 1), fang = L === 'L1' || R(0, 1), b = fang ? a : R(3, a - 1), d = fang ? c : R(3, 14), p = R(1, c - 1), q = R(1, Math.min(b, d) - 1), A = a * b, B = c * d, D = Math.abs(A - B), big = A > B ? '甲' : '乙', sm = A > B ? '乙' : '甲'
    if (!fang && (a === b || c === d) || !D || q > d - 1 || p > a - 1 || b + d - q > a + c - p + 3) return null
    var fig = figCha(a, b, c, d, p, q).txt((a - p) / 2, b / 2, '甲').txt(a + (c - p) / 2, b - q + d / 2, '乙').svg()
    var da = fang ? '甲正方形边长 ' + a + ' 厘米，乙正方形边长 ' + c + ' 厘米' : '甲长方形长 ' + a + ' 厘米、宽 ' + b + ' 厘米，乙长方形长 ' + Math.max(c, d) + ' 厘米、宽 ' + Math.min(c, d) + ' 厘米'
    var same = ['都加上重叠的', '两块涂灰的都加上中间白色的重叠，就变成整个甲和整个乙。都加一样多，差不变。']
    var two = ['两个图形的面积', '甲 ' + x(a, b) + '，乙 ' + x(Math.max(c, d), Math.min(c, d)) + '（' + F2 + '）。']
    if (L === 'L3' && fang && U.rand() < 0.7) { /* 知道差和甲的边长，求乙的边长 */
      return mk('cha', 'dao', { stem: '甲、乙两个正方形叠在一起（看图），甲的边长是 ' + a + ' 厘米。两块涂灰部分的面积，甲的比乙的多 ' + D + ' 平方厘米。乙正方形的边长是多少厘米？', fig: fig, ans: c, label: '乙的边长是', suffix: '厘米。', sol: [same, ['甲的面积', x(a, a) + '（' + F2 + '）。'], ['乙的面积', '乙比甲少 ' + D + '：' + A + ' − ' + D + ' = ' + B + '（' + F2 + '）。'], ['求边长', x(c, c) + '，边长是 ' + c + ' 厘米。']], key: [a, c, p, q].join() })
    }
    return mk('cha', fang ? 'fang' : 'chang', { stem: da + '，叠在一起（看图）。两块涂灰部分的面积差多少平方厘米？', fig: fig, ans: D, label: '差', suffix: F2 + '。', sol: [same, two, ['求差', Math.max(A, B) + ' − ' + Math.min(A, B) + ' = ' + D + '（' + F2 + '），' + big + '的多。']], key: [a, b, c, d, p, q].join() })
  }

  var TOPIC = {
    id: ID,
    no: '29',
    stage: 'L3A',
    name: '巧求面积（进阶）',
    lesson: {
      v2: true,
      type: 'method',
      title: '巧求面积进阶 · 方法讲解',
      goal: '边长没告诉你，也能从多出来的、围一圈的、切开的面积里，把边长找出来。',
      think: { q: '两个正方形，边长加起来是 33 厘米，面积相差 165 平方厘米。大正方形的边长是多少？', a: '19 厘米。小的放进大的一个角，多出来的切两块，拼成长条：长是两条边长的和 33，宽是边长的差。165 ÷ 33 = 5，33 + 5 = 38，38 ÷ 2 = 19。' },
      sections: [
        { kind: 'hook', paras: ['「分一分、补一补、搬一搬」学过了。这一课，很多边长都藏起来了。', '一个正方形，边长加 6 厘米，面积多 120 平方厘米。原来的边长是多少？'], get figHTML() { return figZeng(7, 6, 6, true) } },
        { kind: 'move', name: '多出来的，拼成一长条', tip: '多出来 3 块：角上一个小正方形，还有两块一样的长方形。', steps: ['先减掉角上那块：它的长和宽都知道。', '剩下两块，长都等于原来的边长，拼成一长条。', '长条的面积 ÷ 宽，得长。'], pitfall: '边长加 6，面积不是只多两条，角上还有 6 × 6。', get figHTML() { return figZeng(7, 3, 3, true) }, variants: ['zeng'] },
        { kind: 'move', name: '围一圈的，分成一样的 4 块', tip: '像风车那样切，4 块长方形一模一样。', steps: ['一圈的面积 ÷ 4，得一块。', '一块的宽就是这一圈的宽，÷ 宽得长。', '一块的长 = 里面的边长 + 一个宽。'], pitfall: '别切成上下长、左右短，那样 4 块不一样大。', get figHTML() { return figHui(5, 2).svg() }, variants: ['hui'] },
        { kind: 'move', name: '十字切开，按倍数推', tip: '同一列宽一样，面积是 2 倍，高就是 2 倍。', steps: ['找上下都知道的一列，看下面是上面的几倍。', '别的列也一定是这么多倍。', '求全部：一列看成几份，一列一列加。'], pitfall: '是几倍，不是多几：一列多 6，另一列不一定多 6。', get figHTML() { return figShi([3, 5], [2, 4], [['6', '10'], ['12', '？']]) }, variants: ['shizi'] },
        { kind: 'move', name: '都加上重叠，差不变', tip: '你我都多拿 5 颗糖，还是差那么多。', steps: ['两块涂灰的，都加上中间重叠的那块。', '加完就是两个完整的图形，面积好算。', '两个图形的差，就是涂灰部分的差。'], pitfall: '重叠有多大不用求，也求不出来。', get figHTML() { return figCha(9, 6, 7, 5, 3, 2).svg() }, variants: ['cha'] },
        { kind: 'pick', rows: [['边长加几、减几，面积变了', '多出来的，拼成一长条', ['zeng']], ['水池外一圈草地、4 个长方形围着', '围一圈的，分成一样的 4 块', ['hui']], ['横竖切开，知道几块', '十字切开，按倍数推', ['shizi']], ['两个图形叠着，比差多少', '都加上重叠，差不变', ['cha']]] },
        { kind: 'chant', chant: '多的拼一条，一圈分四块；十字看倍数，重叠都加差还在。' }
      ]
    },
    variants: [
      { id: 'zeng', setting: 'vMjjjZeng', label: '边长加几减几', idea: '减掉角上那一小块，剩下两块拼成一长条，长条的长就好求了。', gen: U.retry(genZeng) },
      { id: 'hui', setting: 'vMjjjHui', label: '围一圈', idea: '像风车那样切成一样的 4 块，一块的长是里面边长加一个宽。', lessonOk: function (q) { return q.theme !== 'che' }, gen: U.retry(genHui) },
      { id: 'shizi', setting: 'vMjjjShizi', label: '十字切开', idea: '同一列的宽一样，面积是几倍，高就是几倍，每一列都这样。', gen: U.retry(genShizi) },
      { id: 'cha', setting: 'vMjjjCha', label: '叠着比差', idea: '两块都加上重叠的部分，差不变，只要比两个完整的图形。', lessonOk: function (q) { return q.theme !== 'dao' }, gen: U.retry(genCha) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '巧求面积进阶 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics[ID] = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
