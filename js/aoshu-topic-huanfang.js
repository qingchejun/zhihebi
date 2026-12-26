/**
 * 知识点「幻方」（三年级上 30，对照学而思大白本第 9 讲 1、2，思维课程第 9 讲；拆题笔记 docs/l3/三上-30-幻方.md）。
 * method 三招：中间 × 3 = 一行的和（zhong）；中间 × 2 = 对着的两头加起来（dui）；两条线共用一格，直接一减（jian）。
 * 题由 tui() 一步步推出来，步数定难度。独立自检 tools/check-aoshu-gen.js 的 checkHuanfang。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var ID = 'huanfang'
  function mk(v, th, o) { o.theme = th; o.key = th + ':' + o.key; return U.makeQ(ID, v, o) }
  var LINE = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]]
  var LN = ['第一行', '第二行', '第三行', '第一列', '第二列', '第三列', '从左上到右下的斜线', '从右上到左下的斜线']
  var CN = ['左上角', '上边中间', '右上角', '左边中间', '正中间', '右边中间', '左下角', '下边中间', '右下角']

  function gridSVG(T, cls) { /* T[i]：数、'★'、'' */
    var s = '', c = 28
    T.forEach(function (t, i) {
      var x = 2 + i % 3 * c, y = 2 + Math.floor(i / 3) * c
      s += '<rect x="' + x + '" y="' + y + '" width="' + c + '" height="' + c + '" fill="' + (t === '★' ? '#ddd' : '#fff') + '" stroke="#111" stroke-width="1.4"/>' + (t === '' ? '' : '<text x="' + (x + c / 2) + '" y="' + (y + c / 2 + 5) + '" font-size="14" text-anchor="middle">' + t + '</text>')
    })
    return U.svgBox(88, 88, cls || 'fig-e2', 1.5, s)
  }
  function make(L) { /* 中间 e，加减两个差 */
    for (;;) {
      var e = L === 'L1' ? R(5, 12) : L === 'L2' ? R(8, 20) : R(12, 40), m = L === 'L1' ? 4 : L === 'L2' ? 8 : 13, a = R(-m, m), b = R(-m, m)
      var v = [e + a, e - a - b, e + b, e - a + b, e, e + a - b, e - b, e + a + b, e - a], ok = a && b
      v.forEach(function (x, i) { if (x < 1 || v.indexOf(x) !== i) ok = false })
      if (ok) return v
    }
  }
  /* 从知道的格 K 一轮一轮推，直到推出 goal；每步 { get, use, tag, text }。get = 9 表示一行的和 */
  function tui(v, K, goal, ban) { /* ban：不许用的规则（练「对着的两头」时不走「两条线一减」的近路） */
    var kn = {}, st = {}, sum = 3 * v[4], round, i
    K.forEach(function (i) { kn[i] = 1 })
    for (round = 0; round < 5 && !kn[goal]; round++) {
      var nw = {}
      var put = function (g, use, tag, text) { if (!kn[g] && !nw[g] && !(ban && ban.test(tag))) nw[g] = { get: g, use: use, tag: tag, text: text } }
      if (kn[4]) for (i = 0; i < 9; i++) if (i !== 4 && kn[i]) put(8 - i, [4, i], 'dui', CN[i] + '和' + CN[8 - i] + '对着，加起来是中间的 2 倍：' + v[4] + ' × 2 − ' + v[i] + ' = ' + v[8 - i] + '，' + CN[8 - i] + '是 ' + v[8 - i] + '。')
      for (i = 0; i < 4; i++) if (kn[i] && kn[8 - i]) put(4, [i, 8 - i], 'dui', CN[i] + '和' + CN[8 - i] + '对着，加起来 ' + v[i] + ' + ' + v[8 - i] + ' = ' + (v[i] + v[8 - i]) + '，中间是它的一半：' + (v[i] + v[8 - i]) + ' ÷ 2 = ' + v[4] + '。')
      LINE.forEach(function (l, x) {
        LINE.forEach(function (m, y) {
          if (x === y) return
          var c = l.filter(function (p) { return m.indexOf(p) >= 0 })[0]; if (c == null || kn[c]) return
          var p = l.filter(function (q) { return q !== c }), q = m.filter(function (r) { return r !== c })
          if (!(kn[p[0]] && kn[p[1]])) return
          ;[0, 1].forEach(function (j) { if (kn[q[j]] && !kn[q[1 - j]]) put(q[1 - j], [p[0], p[1], q[j]], 'jian', LN[x] + '和' + LN[y] + '都用到' + CN[c] + '，另外两格的和就一样：' + v[p[0]] + ' + ' + v[p[1]] + ' − ' + v[q[j]] + ' = ' + v[q[1 - j]] + '，' + CN[q[1 - j]] + '是 ' + v[q[1 - j]] + '。') })
        })
      })
      LINE.forEach(function (l, x) { if (l.every(function (p) { return kn[p] })) put(9, l, 'he', LN[x] + '都知道，一行的和是 ' + l.map(function (p) { return v[p] }).join(' + ') + ' = ' + sum + '。') })
      if (kn[4]) put(9, [4], 'zhong', '一行的和是中间的 3 倍：' + v[4] + ' × 3 = ' + sum + '。')
      if (kn[9]) {
        put(4, [9], 'zhong', '中间是一行的和的三分之一：' + sum + ' ÷ 3 = ' + v[4] + '。')
        LINE.forEach(function (l, x) { l.forEach(function (g) { var o = l.filter(function (p) { return p !== g }); if (kn[o[0]] && kn[o[1]]) put(g, [9, o[0], o[1]], 'bu', LN[x] + '还差一格：' + sum + ' − ' + v[o[0]] + ' − ' + v[o[1]] + ' = ' + v[g] + '，' + CN[g] + '是 ' + v[g] + '。') }) })
      }
      Object.keys(nw).forEach(function (g) { kn[g] = 1; st[g] = nw[g] })
    }
    if (!kn[goal]) return null
    var out = [], seen = {}
    ;(function need(g) { if (!st[g] || seen[g]) return; seen[g] = 1; st[g].use.forEach(need); out.push(st[g]) })(goal)
    return out
  }
  var DEF = '幻方里，每行、每列、每条斜线上三个数的和都相等。'
  function show(v, K, star) { return v.map(function (x, i) { return i === star ? '★' : K.indexOf(i) >= 0 ? x : '' }) }
  function pickK(n, star) { var a = [], i; while (a.length < n) { i = R(0, 8); if (i !== star && a.indexOf(i) < 0) a.push(i) } return a.sort() }
  function sols(P, tag) { return P.map(function (p, i) { return [P.length > 1 ? '第 ' + (i + 1) + ' 步' : tag, p.text] }) }

  function genZhong(s) {
    var L = s.difficulty, v = make(L), e = v[4], f = U.pick(L === 'L1' ? ['he', 'qiu'] : L === 'L2' ? ['hang', 'lian', 'lian', 'hang'] : ['ge', 'ge', 'zong', 'duihe']), K, i
    if (f === 'he') { K = pickK(1, 4).concat([4]); return mk('zhong', f, { stem: DEF + '看图，每行三个数的和是多少？', fig: gridSVG(show(v, K, -1)), ans: 3 * e, label: '和是', suffix: '。', sol: [['找中间', '正中间是 ' + e + '。'], ['中间 × 3', e + ' × 3 = ' + 3 * e + '。']], key: [e, K, v[K[0]]].join() }) }
    if (f === 'qiu') { K = pickK(1, 4); return mk('zhong', f, { stem: DEF + '这个幻方每行三个数的和是 ' + 3 * e + '，★ 是几？', fig: gridSVG(show(v, K, 4)), ans: e, label: '★ 是', suffix: '。', sol: [['和是中间的 3 倍', 3 * e + ' ÷ 3 = ' + e + '。']], key: [e, K, v[K[0]]].join() }) }
    if (f === 'hang') { i = U.pick([0, 2, 3, 5]); K = LINE[i]; return mk('zhong', f, { stem: DEF + '★ 是几？', fig: gridSVG(show(v, K, 4)), ans: e, label: '★ 是', suffix: '。', sol: [['先求和', LN[i] + '：' + K.map(function (p) { return v[p] }).join(' + ') + ' = ' + 3 * e + '。'], ['÷ 3 得中间', 3 * e + ' ÷ 3 = ' + e + '。']], key: v.concat(i).join() }) }
    if (f === 'zong') return mk('zhong', f, { stem: DEF + '一个幻方里，9 个数加起来是 ' + 9 * e + '。正中间的数是几？', ans: e, label: '是', suffix: '。', sol: [['求一行的和', '9 个数正好是 3 行：' + 9 * e + ' ÷ 3 = ' + 3 * e + '。'], ['÷ 3 得中间', 3 * e + ' ÷ 3 = ' + e + '。']], key: String(e) })
    if (f === 'duihe') { i = R(0, 3); K = [i, 8 - i]; return mk('zhong', f, { stem: DEF + '看图，每行三个数的和是多少？', fig: gridSVG(show(v, K, -1)), ans: 3 * e, label: '和是', suffix: '。', sol: [['先求中间', '对着的两头加起来是中间的 2 倍：' + v[i] + ' + ' + v[8 - i] + ' = ' + 2 * e + '，' + 2 * e + ' ÷ 2 = ' + e + '。'], ['中间 × 3', e + ' × 3 = ' + 3 * e + '。']], key: v.concat(i).join() }) }
    var d = f === 'lian' ? 1 : R(2, 6), a = R(1, 20), N = [], q = R(0, 1)
    for (i = 0; i < 9; i++) N.push(a + i * d)
    return mk('zhong', f, { stem: DEF + '把 ' + N.join('、') + ' 这九个数填成一个幻方，' + (q ? '每行三个数的和是多少？' : '正中间填几？'), ans: q ? 3 * N[4] : N[4], label: q ? '和是' : '填', suffix: '。', sol: [['从小到大排', '第 5 个数是 ' + N[4] + '，前面 4 个、后面 4 个，两头配对的和都是 ' + 2 * N[4] + '，所以 ' + N[4] + ' 填中间。']].concat(q ? [['中间 × 3', N[4] + ' × 3 = ' + 3 * N[4] + '。']] : []), key: [a, d, q].join() })
  }

  function genTui(v0, s) {
    var L = s.difficulty, v = make(L), star = R(0, 8), n = v0 === 'dui' ? (L === 'L1' ? 2 : 3) : L === 'L1' ? 3 : R(3, 4), K = pickK(n, star), P, want = L === 'L1' ? 1 : L === 'L2' ? 2 : 3
    /* 先看能不能用上「对着的两头」，不能就不推，省时间 */
    if (v0 === 'dui' && !(K.indexOf(4) >= 0 || K.some(function (i) { return K.indexOf(8 - i) >= 0 }))) return null
    P = tui(v, K, star, v0 === 'dui' ? /jian|he/ : null)
    if (v0 === 'dui') {
      if (!P || P.some(function (p) { return p.tag !== 'dui' && !(L !== 'L1' && /bu|zhong/.test(p.tag)) }) || !P.some(function (p) { return p.tag === 'dui' })) return null
      if (L === 'L1' ? P.length !== 1 : L === 'L2' ? P.length !== 2 : P.length < 3 || P.length > 4) return null
    } else if (!P || P.length !== want || !P.some(function (p) { return p.tag === 'jian' })) return null
    var used = {}; P.forEach(function (p) { p.use.forEach(function (i) { used[i] = 1 }) })
    if (K.some(function (i) { return !used[i] })) return null /* 多给的数不留 */
    return mk(v0, 'b' + P.length, { stem: DEF + '★ 是几？', fig: gridSVG(show(v, K, star)), ans: v[star], label: '★ 是', suffix: '。', work: '算一算', sol: sols(P, v0 === 'dui' ? '看对着的两头' : '两条线一比'), dia: P.length > 1 ? gridSVG(v.map(String), 'fig-e2') : null, key: [v, K, star].join() })
  }

  var TOPIC = {
    id: ID,
    no: '30',
    stage: 'L3A',
    name: '幻方',
    lesson: {
      v2: true,
      type: 'method',
      title: '幻方 · 方法讲解',
      goal: '知道三行三列幻方的三个规律，只给几个数，也能推出别的格。',
      think: { q: '把 1～9 填成幻方，5 在正中间，2 和 4 在上面两个角。上边中间填几？', a: '9。中间 5，一行的和是 15，15 − 2 − 4 = 9。接着填：下边是 6、1、8，左边中间 7，右边中间 3。' },
      sections: [
        { kind: 'hook', paras: ['把 1～9 填进九个格，横着、竖着、斜着，三个数加起来都是 15，这就是「幻方」。', '看看中间的 5：2 和 8、4 和 6、9 和 1、7 和 3，都隔着 5 对着，加起来都是 10。'], figHTML: gridSVG(['2', '9', '4', '7', '5', '3', '6', '1', '8']) },
        { kind: 'move', name: '中间的数 × 3 = 一行的和', tip: '中间是 5，一行的和就是 5 × 3 = 15。', steps: ['知道中间，× 3 得一行的和。', '知道一行的和，÷ 3 得中间。', '九个一样隔开的数，从小到大排，第 5 个填中间。'], pitfall: '是正中间的数，不是随便一行中间的那个。', figHTML: gridSVG(['', '', '', '', '5', '', '', '', '']), variants: ['zhong'] },
        { kind: 'move', name: '中间的数 × 2 = 对着的两头加起来', tip: '2 和 8 隔着 5 对着，2 + 8 = 5 × 2。', steps: ['找隔着中间对着的两格：左上对右下，上对下。', '知道中间和一头：中间 × 2 − 这一头。', '知道两头：加起来 ÷ 2，得中间。'], pitfall: '左上角和右上角不是对着的，要隔着正中间。', figHTML: gridSVG(['2', '', '', '', '5', '', '', '', '★']), variants: ['dui'] },
        { kind: 'move', name: '两条线共用一格，直接一减', tip: '第一行和第一列都有左上角，把它盖住，剩下两格的和一样。', steps: ['找两条线，它们交叉的那格不知道。', '盖住这一格，两条线剩下的两格加起来相等。', '四个数知道三个，就能求第四个。'], pitfall: '盖住的一定是两条线都用到的那一格。', figHTML: gridSVG(['', '9', '4', '7', '', '', '★', '', '']), variants: ['jian'] },
        { kind: 'pick', rows: [['问一行的和，或者中间填几', '中间的数 × 3 = 一行的和', ['zhong']], ['知道中间，或者对着的两头', '中间的数 × 2 = 对着的两头加起来', ['dui']], ['中间不知道，一行也没填满', '两条线共用一格，直接一减', ['jian']]] },
        { kind: 'chant', chant: '中间三倍是一行，中间两倍两头藏；两线交叉盖一格，剩下两格一样长。' }
      ]
    },
    variants: [
      { id: 'zhong', setting: 'vHfZhong', label: '中间和一行的和', idea: '正中间的数乘 3，就是每行、每列、每条斜线的和。', lessonOk: function (q) { return /^(qiu|he|lian|ge)$/.test(q.theme) }, gen: U.retry(genZhong) },
      { id: 'dui', setting: 'vHfDui', label: '对着的两头', idea: '隔着正中间对着的两格，加起来是中间的 2 倍。', gen: U.retry(function (s) { return genTui('dui', s) }) },
      { id: 'jian', setting: 'vHfJian', label: '共用一格', idea: '两条线交叉的那格盖住，剩下两格加起来一样多，直接一减。', gen: U.retry(function (s) { return genTui('jian', s) }) }
    ],
    tools: { gridSVG: gridSVG },
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '幻方 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics[ID] = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
