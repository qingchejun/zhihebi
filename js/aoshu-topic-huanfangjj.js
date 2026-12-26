/**
 * 知识点「幻方（进阶）」（三年级上 31，对照学而思大白本第 9 讲 5、6、13、16；拆题笔记 docs/l3/三上-31-幻方进阶.md）。
 * method 三招：圆圈是四格的和，两个圈一减（quan）；乘起来相等的幻方（cheng）；五行五列先求和再补只缺一个的（wu）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkHuanfangjj。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var ID = 'huanfangjj'
  function mk(v, th, o) { o.theme = th; o.key = th + ':' + o.key; return U.makeQ(ID, v, o) }
  function sum(a) { return a.reduce(function (x, y) { return x + y }, 0) }
  var CN = ['左上角', '上边中间', '右上角', '左边中间', '正中间', '右边中间', '左下角', '下边中间', '右下角']
  var LINE = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]]
  var LN = ['第一行', '第二行', '第三行', '第一列', '第二列', '第三列', '从左上到右下的斜线', '从右上到左下的斜线']

  /* n × n 的格子；C：四个圆圈里的数（只有 3 × 3 用，null 不画） */
  function gridSVG(T, n, C, cls) {
    var c = C ? 36 : n === 5 ? 22 : 28, s = '', w = n * c + 4
    T.forEach(function (t, i) {
      var x = 2 + i % n * c, y = 2 + Math.floor(i / n) * c
      s += '<rect x="' + x + '" y="' + y + '" width="' + c + '" height="' + c + '" fill="' + (t === '★' ? '#ddd' : '#fff') + '" stroke="#111" stroke-width="1.3"/>' + (t === '' ? '' : '<text x="' + (x + c / 2) + '" y="' + (y + c / 2 + 4.6) + '" font-size="' + (n === 5 ? 11.5 : 13) + '" text-anchor="middle">' + t + '</text>')
    })
    if (C) C.forEach(function (t, i) { if (t == null) return; var x = 2 + c * (1 + i % 2), y = 2 + c * (1 + (i >> 1)); s += '<circle cx="' + x + '" cy="' + y + '" r="9.5" fill="#fff" stroke="#111" stroke-width="1.3"/><text x="' + x + '" y="' + (y + 3.8) + '" font-size="10.5" font-weight="700" text-anchor="middle">' + t + '</text>' })
    return U.svgBox(w, w, cls || (n === 5 || C ? 'fig-e3' : 'fig-e2'), n === 5 ? 1.6 : 1.4, s)
  }

  /* ---------- 第一招：圆圈是四格的和 ---------- */
  var CC = [[0, 1, 3, 4], [1, 2, 4, 5], [3, 4, 6, 7], [4, 5, 7, 8]], QN = ['左上圆圈', '右上圆圈', '左下圆圈', '右下圆圈']
  var RULE = '圆圈里的数，是它周围 4 格里的数加起来。'
  function genQuan(s) {
    var L = s.difficulty, i, v = [], Q, T, st
    if (L !== 'L3') {
      var hi = L === 'L1' ? 15 : 20; for (i = 0; i < 9; i++) v.push(R(1, hi)); Q = CC.map(function (c) { return sum(c.map(function (p) { return v[p] })) })
    } else { v = U.shuffled([1, 2, 3, 4, 5, 6, 7, 8, 9]); Q = CC.map(function (c) { return sum(c.map(function (p) { return v[p] })) }) }
    var blank = function () { return ['', '', '', '', '', '', '', '', ''] }
    if (L === 'L1') {
      var pr = U.pick([[0, 1], [2, 3], [0, 2], [1, 3]]); if (R(0, 1)) pr = [pr[1], pr[0]]
      var a = pr[0], b = pr[1], oa = CC[a].filter(function (p) { return CC[b].indexOf(p) < 0 }), ob = CC[b].filter(function (p) { return CC[a].indexOf(p) < 0 })
      if (R(0, 1)) ob.reverse()
      st = ob[0]; if (Q[a] === Q[b]) return null
      T = blank(); oa.forEach(function (p) { T[p] = v[p] }); T[ob[1]] = v[ob[1]]; T[st] = '★'
      var x = v[oa[0]] + v[oa[1]], y = v[ob[0]] + v[ob[1]], big = Q[a] > Q[b], df = Math.abs(Q[a] - Q[b])
      return mk('quan', 'lin', { stem: RULE + '★ 是几？', fig: gridSVG(T, 3, Q.map(function (q, i) { return i === a || i === b ? q : null })), ans: v[st], label: '★ 是', suffix: '。', work: '算一算',
        sol: [['两个圈一减', '两个圆圈都用到' + (Math.abs(a - b) === 1 ? '中间一列上' : '中间一行上') + '的两格，减掉后只差两边的格子：' + (big ? Q[a] + ' − ' + Q[b] : Q[b] + ' − ' + Q[a]) + ' = ' + df + '。'], ['知道的一边', v[oa[0]] + ' + ' + v[oa[1]] + ' = ' + x + '，另一边的两格' + (big ? '少 ' : '多 ') + df + '，是 ' + x + (big ? ' − ' : ' + ') + df + ' = ' + y + '。'], ['求 ★', y + ' − ' + v[ob[1]] + ' = ' + v[st] + '。']],
        key: [a, b, st, Q[a], Q[b], v[oa[0]], v[oa[1]], v[ob[1]]].join() })
    }
    if (L === 'L2') {
      st = U.pick([0, 2, 6, 8]); T = blank(); [0, 2, 6, 8].forEach(function (p) { T[p] = v[p] }); T[st] = '★'
      var d1 = Q[0] + Q[3], d2 = Q[1] + Q[2], on = st === 0 || st === 8, me = on ? d1 : d2, ot = on ? d2 : d1, kn = on ? [2, 6] : [0, 8], k2 = v[kn[0]] + v[kn[1]], my = k2 + me - ot; if (me === ot) return null
      return mk('quan', 'xie', { stem: RULE + '★ 是几？', fig: gridSVG(T, 3, Q), ans: v[st], label: '★ 是', suffix: '。', work: '算一算',
        sol: [['斜着配对', '左上圆圈 + 右下圆圈：' + Q[0] + ' + ' + Q[3] + ' = ' + d1 + '。右上圆圈 + 左下圆圈：' + Q[1] + ' + ' + Q[2] + ' = ' + d2 + '。'], ['看差在哪', '两边都把正中间用了 2 次，把上、下、左、右中间的四格各用 1 次，所以只差在角上：' + Math.max(d1, d2) + ' − ' + Math.min(d1, d2) + ' = ' + Math.abs(d1 - d2) + '。'], ['求 ★ 和对角', CN[kn[0]] + '和' + CN[kn[1]] + '：' + v[kn[0]] + ' + ' + v[kn[1]] + ' = ' + k2 + '；★ 和它的对角' + (me > ot ? '多 ' : '少 ') + Math.abs(me - ot) + '，是 ' + my + '。'], ['求 ★', my + ' − ' + v[8 - st] + ' = ' + v[st] + '。']],
        key: [st].concat(Q, [0, 2, 6, 8].map(function (p) { return p === st ? '' : v[p] })).join() })
    }
    var tot = sum(Q), K = v[0] + v[2] + v[6] + v[8], E = v[1] + v[3] + v[5] + v[7], c = v[4], NINE = '把 1～9 填进九个格，每个数用一次。', use = '四个圆圈加起来：' + Q.join(' + ') + ' = ' + tot + '。四个角各加了 1 次，上、下、左、右中间的格各加了 2 次，正中间加了 4 次。'
    if (R(0, 1)) {
      T = blank(); T[4] = c;[1, 3, 5, 7].forEach(function (p) { T[p] = '★' })
      return mk('quan', 'bian', { stem: NINE + RULE + '四个 ★ 加起来是多少？', fig: gridSVG(T, 3, Q), ans: E, label: '加起来是', suffix: '。', work: '算一算',
        sol: [['看用了几次', use], ['减掉 1～9', '1 到 9 加起来是 45，等于每格都加 1 次。' + tot + ' − 45 = ' + (tot - 45) + '，剩下的是四个 ★ 各 1 次、正中间 3 次。'], ['减掉正中间', c + ' × 3 = ' + 3 * c + '，' + (tot - 45) + ' − ' + 3 * c + ' = ' + E + '。']], key: [c].concat(Q).join() })
    }
    T = blank();[0, 2, 6, 8].forEach(function (p) { T[p] = v[p] }); T[4] = '★'
    return mk('quan', 'xin', { stem: NINE + RULE + '★ 是几？', fig: gridSVG(T, 3, Q), ans: c, label: '★ 是', suffix: '。', work: '算一算',
      sol: [['看用了几次', use], ['减掉四个角', '四个角加起来 ' + [v[0], v[2], v[6], v[8]].join(' + ') + ' = ' + K + '，' + tot + ' − ' + K + ' = ' + (tot - K) + '。'], ['剩下五格的和', '1 到 9 加起来是 45，另外五格的和是 45 − ' + K + ' = ' + (45 - K) + '，加 2 次是 ' + 2 * (45 - K) + '。'], ['多出来的是 ★', tot - K + ' − ' + 2 * (45 - K) + ' = ' + 2 * c + '，是 ★ 多加的 2 次，' + 2 * c + ' ÷ 2 = ' + c + '。']], key: v.filter(function (_, i) { return i % 2 === 0 && i !== 4 }).concat(Q).join() })
  }

  /* ---------- 第二招：乘起来相等 ---------- */
  var CO = [[1, 0], [-1, -1], [0, 1], [-1, 1], [0, 0], [1, -1], [0, -1], [1, 1], [-1, 0]]
  var MUL = '每行、每列、每条斜线上三个数乘起来都相等。'
  function makeMul(L) {
    var pq = U.pick([[2, 3], [2, 3], [2, 5]]), k = L === 'L1' ? 1 : R(1, 3), a = U.pick([1, -1]), b = U.pick([1, -1]); if (R(0, 1)) pq = [pq[1], pq[0]]
    return CO.map(function (c) { return k * Math.pow(pq[0], 1 + a * c[0]) * Math.pow(pq[1], 1 + b * c[1]) })
  }
  function show(v, K, star) { return v.map(function (x, i) { return i === star ? '★' : K.indexOf(i) >= 0 ? x : '' }) }
  /* 知道 K 里的格，一步能推出哪些：{ get, use, tag, text } */
  function oneStep(v, K) {
    var o = []
    var add = function (g, p, q, r, tag, t) { if (v[r] <= 10 && v[r] > 1 && v[p] * v[q] < 1000) o.push({ get: g, use: [p, q, r], tag: tag, text: t + v[p] + ' × ' + v[q] + ' = ' + v[p] * v[q] + '，' + v[p] * v[q] + ' ÷ ' + v[r] + ' = ' + v[g] + '，' + CN[g] + '是 ' + v[g] + '。' }) }
    var kn = function (i) { return K.indexOf(i) >= 0 }
    if (kn(4)) K.forEach(function (i) { if (i !== 4 && !kn(8 - i)) add(8 - i, 4, 4, i, 'xin', CN[i] + '和' + CN[8 - i] + '对着，乘起来 = 中间 × 中间：') })
    LINE.forEach(function (l, x) { LINE.forEach(function (m, y) {
      if (x === y) return
      var c = l.filter(function (p) { return m.indexOf(p) >= 0 })[0]; if (c == null || kn(c)) return
      var p = l.filter(function (q) { return q !== c }), q = m.filter(function (r) { return r !== c }); if (!kn(p[0]) || !kn(p[1])) return
      ;[0, 1].forEach(function (j) { if (kn(q[j]) && !kn(q[1 - j])) add(q[1 - j], p[0], p[1], q[j], 'gong', LN[x] + '和' + LN[y] + '都用到' + CN[c] + '，另外两格乘起来就一样：') })
    }) })
    return o
  }
  function pickK(n, star) { var a = [], i; while (a.length < n) { i = R(0, 8); if (i !== star && a.indexOf(i) < 0) a.push(i) } return a.sort() }
  function genCheng(s) {
    var L = s.difficulty, v = makeMul(L), e = v[4], P = e * e * e, star = R(0, 8), K, S1
    if (L === 'L1' && R(0, 1)) {
      var li = R(0, 7), l = LINE[li]; star = U.pick(l); K = l.filter(function (p) { return p !== star }).sort(function (a, b) { return v[a] - v[b] })
      if (v[K[1]] > 10 || v[K[0]] < 2) return null
      return mk('cheng', 'ji', { stem: '这个幻方是乘的：每行、每列、每条斜线上三个数乘起来都是 ' + P + '。★ 是几？', fig: gridSVG(show(v, K, star), 3), ans: v[star], label: '★ 是', suffix: '。', work: '算一算', sol: [['加换成乘，减换成除', '★ = ' + P + ' 连着除以 ' + v[K[0]] + ' 和 ' + v[K[1]] + '。'], ['算一算', P + ' ÷ ' + v[K[0]] + ' = ' + P / v[K[0]] + '，' + P / v[K[0]] + ' ÷ ' + v[K[1]] + ' = ' + v[star] + '。']], key: [P, star, K, v[K[0]], v[K[1]]].join() })
    }
    if (star === 4) return null
    K = L === 'L1' ? [4, 8 - star] : pickK(L === 'L2' ? 3 : 4, star); S1 = oneStep(v, K)
    var hit = S1.filter(function (x) { return x.get === star }), steps
    if (L !== 'L3') { hit = hit.filter(function (x) { return x.tag === (L === 'L1' ? 'xin' : 'gong') }); if (!hit.length) return null; steps = [hit[0]] } else {
      if (hit.length) return null
      S1.some(function (a) { return oneStep(v, K.concat(a.get)).some(function (b) { if (b.get === star && b.use.indexOf(a.get) >= 0) { steps = [a, b]; return true } }) })
      if (!steps || steps[0].get === steps[1].get) return null
    }
    if (K.some(function (i) { return !steps.some(function (x) { return x.use.indexOf(i) >= 0 }) })) return null
    return mk('cheng', L === 'L1' ? 'xin' : L === 'L2' ? 'gong' : 'liang', { stem: '这个幻方是乘的：' + MUL + '★ 是几？', fig: gridSVG(show(v, K, star), 3), ans: v[star], label: '★ 是', suffix: '。', work: '算一算', sol: steps.map(function (x, i) { return [steps.length > 1 ? '第 ' + (i + 1) + ' 步' : x.tag === 'xin' ? '看中间' : '两条线一比', x.text] }), dia: L === 'L3' ? gridSVG(v.map(String), 3) : null, key: [star, K].concat(K.map(function (i) { return v[i] })).join() })
  }

  /* ---------- 第三招：五行五列 ---------- */
  var L5 = [], N5 = [], i5
  for (i5 = 0; i5 < 5; i5++) { L5.push([0, 1, 2, 3, 4].map(function (j) { return i5 * 5 + j })); N5.push('第 ' + (i5 + 1) + ' 行') }
  for (i5 = 0; i5 < 5; i5++) { L5.push([0, 1, 2, 3, 4].map(function (j) { return j * 5 + i5 })); N5.push('第 ' + (i5 + 1) + ' 列') }
  L5.push([0, 6, 12, 18, 24], [4, 8, 12, 16, 20]); N5.push('从左上到右下的斜线', '从右上到左下的斜线')
  function rounds(hid) { /* 一轮一轮补只缺一个的线：每格 { r 第几轮, x 哪条线 } */
    var un = Object.assign({}, hid), st = {}, r = 0, go = true
    while (go) { go = false; r++; var nw = {}; L5.forEach(function (l, x) { var e = l.filter(function (c) { return un[c] }); if (e.length === 1 && !nw[e[0]]) nw[e[0]] = { r: r, x: x } }); Object.keys(nw).forEach(function (c) { st[c] = nw[c]; delete un[c]; go = true }) }
    return Object.keys(un).length ? null : st
  }
  function genWu(s) {
    var L = s.difficulty, P = U.shuffled([0, 1, 2, 3, 4]), Q = U.shuffled([0, 1, 2, 3, 4]), a = L === 'L3' ? R(2, 12) : 1, v = [], i, j, S = 5 * (a + 12), want = L === 'L1' ? 1 : L === 'L2' ? 2 : 3
    for (i = 0; i < 5; i++) for (j = 0; j < 5; j++) v.push(a + 5 * P[(i + 2 * j) % 5] + Q[(i + 3 * j) % 5])
    var hid = {}, num = 0, max = L === 'L1' ? 7 : L === 'L2' ? 10 : 12
    U.shuffled(v.map(function (_, i) { return i })).forEach(function (c) { if (num >= max) return; hid[c] = 1; if (rounds(hid)) num++; else delete hid[c] })
    var st = rounds(hid), cand = Object.keys(st).filter(function (c) { return st[c].r === want }); if (!cand.length) return null
    var star = +U.pick(cand), out = [], seen = {}
    ;(function need(c) { if (!hid[c] || seen[c]) return; seen[c] = 1; L5[st[c].x].forEach(function (o) { if (o !== +c) need(o) }); out.push(+c) })(star)
    if (out.length > want + 1) return null
    var sol = L === 'L1' ? [] : [['先求一行的和', (L === 'L2' ? '1 到 25' : a + ' 到 ' + (a + 24)) + ' 一共 25 个数，正中间的数是 ' + (a + 12) + '，平均每个就是 ' + (a + 12) + '。一行 5 个：' + (a + 12) + ' × 5 = ' + S + '。']]
    out.forEach(function (c, n) { var x = st[c].x, o = L5[x].filter(function (p) { return p !== c }).map(function (p) { return v[p] }), t = sum(o); sol.push([out.length > 1 ? '第 ' + (n + 1) + ' 个' : '找只缺一个的', N5[x] + '只缺一个：' + o.join(' + ') + ' = ' + t + '，' + S + ' − ' + t + ' = ' + v[c] + (c === star ? '，就是 ★。' : '。')]) })
    return mk('wu', 'w' + want, { stem: '把 ' + a + '～' + (a + 24) + ' 填进格子，每个数用一次，每行、每列、两条斜线上 5 个数的和都' + (L === 'L1' ? '是 65' : '相等') + '。★ 是几？', fig: gridSVG(v.map(function (x, i) { return i === star ? '★' : hid[i] ? '' : x }), 5), ans: v[star], label: '★ 是', suffix: '。', work: '算一算', sol: sol, dia: gridSVG(v.map(String), 5), key: [a, star].concat(v.map(function (x, i) { return hid[i] ? '' : x })).join() })
  }

  var TOPIC = {
    id: ID,
    no: '31',
    stage: 'L3A',
    name: '幻方（进阶）',
    lesson: {
      v2: true,
      type: 'method',
      title: '幻方进阶 · 方法讲解',
      goal: '四格一圈的、乘起来相等的、五行五列的，都能一步一步推出来。',
      think: { q: '一个乘的幻方，每行、每列、每条斜线上三个数乘起来都是 1000。正中间是几？', a: '10。对着的两头乘起来 = 中间 × 中间，所以一条线的积是中间乘 3 次：10 × 10 × 10 = 1000。' },
      sections: [
        { kind: 'hook', paras: ['「幻方」学过：两条线共用一格，盖住它，直接一减。', '换个样子还行吗？圆圈里写着它周围 4 格的和。左右两个圆圈，共用的是中间哪两格？'], figHTML: gridSVG(['8', '', '5', '3', '', '★', '', '', ''], 3, [20, 16, null, null]) },
        { kind: 'move', name: '两个圆圈一减', tip: '共用的格子一减就没了，只剩不一样的格子。', steps: ['找两个圆圈都用到的格子，一减就没了。', '四个圆圈都有：左上 + 右下，和右上 + 左下比，只差在四个角。', '用上 1～9：四个圆圈全加起来，看每格加了几次，再和 45 比。'], pitfall: '正中间那格，四个圆圈都用到，一共加了 4 次。', figHTML: gridSVG(['1次', '2次', '1次', '2次', '4次', '2次', '1次', '2次', '1次'], 3), variants: ['quan'] },
        { kind: 'move', name: '乘的幻方：加换成乘，减换成除', tip: '三个数乘起来都相等，学过的规律全能用。', steps: ['中间 × 中间 = 对着的两头乘起来。', '两条线共用一格：盖住它，剩下两格乘起来一样。', '求一格，原来用减，现在用除。'], pitfall: '是中间 × 中间，不是中间 × 2。', figHTML: gridSVG(['2', '9', '12', '36', '6', '1', '3', '4', '18'], 3), variants: ['cheng'] },
        { kind: 'move', name: '五行五列，先求一行的和', tip: '1～25 正中间的数是 13，一行 5 个，13 × 5 = 65。', steps: ['从小到大排，正中间的数 × 5 = 一行的和。', '找只缺一个的行、列、斜线，减出来。', '填好一个，再找新的只缺一个的线。'], pitfall: '别忘了看两条斜线。', variants: ['wu'] },
        { kind: 'pick', rows: [['圆圈里写着周围 4 格的和', '两个圆圈一减', ['quan']], ['三个数乘起来都相等', '乘的幻方：加换成乘，减换成除', ['cheng']], ['五行五列', '五行五列，先求一行的和', ['wu']]] },
        { kind: 'chant', chant: '圈圈相减去共用，乘的幻方减变除；五行五列先求和，缺一个的马上补。' }
      ]
    },
    variants: [
      { id: 'quan', setting: 'vHjQuan', label: '圆圈里是四格的和', idea: '两个圆圈都用到的格子，一减就没了，只剩不一样的格子。', gen: U.retry(genQuan) },
      { id: 'cheng', setting: 'vHjCheng', label: '乘起来相等的幻方', idea: '和普通幻方一样推，只是加换成乘，减换成除。', gen: U.retry(genCheng) },
      { id: 'wu', setting: 'vHjWu', label: '五行五列', idea: '先求一行的和，再找只缺一个的线，一格一格补。', gen: U.retry(genWu) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '幻方进阶 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics[ID] = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
