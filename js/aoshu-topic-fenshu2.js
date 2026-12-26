/**
 * 知识点「分数的加减和比大小」（三年级上 06，对照学而思秘籍 5 级第 10 讲例 2、4～6，练 10～18；拆题笔记 docs/l3/三上-06-分数的加减和比大小.md）。
 * method 三招：分母不变，只算分子（jia）；整个就是 1（sheng）；先看谁一样（bi）。只做同分母加减，不约分。
 * 独立自检 tools/check-aoshu-gen.js 的 checkFenshu2。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util, T = root.SumSum.aoshu.topics.fenshu.tools
  var R = U.randInt, f = T.f
  var ID = 'fenshu2'
  function mk(v, o) { return U.makeQ(ID, v, o) }
  /* 长条：segs = [[几份, 样子]]，样子 x 涂灰、o 空白、d 画叉（拿走） */
  function bar(n, segs) {
    var W = 210, w = W / n, i = 0, s = ''
    segs.forEach(function (g) {
      for (var j = 0; j < g[0]; j++, i++) {
        var x = 1 + i * w
        s += '<rect x="' + x.toFixed(2) + '" y="1" width="' + w.toFixed(2) + '" height="20" fill="' + (g[1] === 'x' ? '#b8b8b8' : g[1] === 'y' ? '#e4e4e4' : '#fff') + '" stroke="#000" stroke-width="1.1"/>'
        if (g[1] === 'd') s += '<path d="M' + (x + 2).toFixed(2) + ' 3L' + (x + w - 2).toFixed(2) + ' 19" stroke="#000" stroke-width="1"/>'
      }
    })
    return U.svgBox(W + 2, 22, 'fig-e1', 1.1, s)
  }
  function whole(a, n) { return a === n ? f(n, n) + ' = 1' : f(a, n) }

  function genJia(s) {
    var L = s.difficulty, n = R(L === 'L1' ? 5 : 7, L === 'L1' ? 10 : 18), a = R(1, n - 1), b = R(1, n - 1), c = R(1, n - 1), t = U.pick(L === 'L1' ? ['jia', 'jian'] : L === 'L2' ? ['jia', 'jian', 'san', 'lian'] : ['san', 'lian', 'kong', 'kong2']), o, SAME = ['看分母', '分母都是 ' + n + '，每份一样大，分母不变。']
    if (t === 'jia') { if (a + b > n) return null; o = { stem: f(a, n) + ' + ' + f(b, n) + ' = ？', r: a + b, sol: [['算分子', a + ' + ' + b + ' = ' + (a + b) + '，得 ' + whole(a + b, n) + '。']], dia: bar(n, [[a, 'x'], [b, 'y'], [n - a - b, 'o']]) } }
    else if (t === 'jian') { if (a <= b) return null; o = { stem: f(a, n) + ' − ' + f(b, n) + ' = ？', r: a - b, sol: [['算分子', a + ' − ' + b + ' = ' + (a - b) + '，得 ' + f(a - b, n) + '。']], dia: bar(n, [[a - b, 'x'], [b, 'd'], [n - a, 'o']]) } }
    else if (t === 'san') { if (a + b + c > n) return null; o = { stem: f(a, n) + ' + ' + f(b, n) + ' + ' + f(c, n) + ' = ？', r: a + b + c, sol: [['算分子', a + ' + ' + b + ' + ' + c + ' = ' + (a + b + c) + '，得 ' + whole(a + b + c, n) + '。']], dia: bar(n, [[a, 'x'], [b, 'y'], [c, 'x'], [n - a - b - c, 'o']]) } }
    else if (t === 'lian') { if (a + b > n || a + b <= c) return null; o = { stem: f(a, n) + ' + ' + f(b, n) + ' − ' + f(c, n) + ' = ？', r: a + b - c, sol: [['算分子', a + ' + ' + b + ' − ' + c + ' = ' + (a + b - c) + '，得 ' + f(a + b - c, n) + '。']] } }
    else {
      var jian = t === 'kong2', r = jian ? a - b : a + b
      if (r < 1 || r > n) return null
      return mk('jia', { theme: 'kong', stem: '□ 里填几？　' + f(a, n) + (jian ? ' − ' : ' + ') + '□⁄' + n + ' = ' + (r === n ? '1' : f(r, n)), ans: b, label: '填', work: '想一想', sol: [SAME].concat(r === n ? [['1 换一换', '1 = ' + f(n, n) + '。']] : [], [['只看分子', a + (jian ? ' − ' : ' + ') + '□ = ' + r + '，□ = ' + (jian ? a + ' − ' + r : r + ' − ' + a) + ' = ' + b + '。']]), key: t + ':' + [a, b, n] })
    }
    var one = o.r === n
    return mk('jia', { theme: t, stem: '算一算：' + o.stem, ans: one ? 1 : f(o.r, n), label: '得', sol: [SAME].concat(o.sol, one ? [] : T.gcd(o.r, n) > 1 ? [['说一说', '得数写成 ' + f(o.r, n) + ' 就行，不用再变。']] : []), dia: o.dia, key: t + ':' + [a, b, /^(san|lian)$/.test(t) ? c : 0, n] })
  }

  /* 一样东西分几次用：v 动作 */
  var USE = [
    { a: '一瓶果汁', m: '下午比上午多喝了', p: ['上午喝了', '下午喝了', '晚上喝了'], r: '还剩这瓶果汁的几分之几？' },
    { a: '一根彩带', p: ['小红剪走', '小丽剪走', '小明剪走'], r: '还剩这根彩带的几分之几？' },
    { a: '一本书', m: '第二天比第一天多看了', p: ['第一天看了', '第二天看了', '第三天看了'], r: '还剩全书的几分之几没看？' },
    { a: '一块地', p: ['种黄瓜用了', '种茄子用了', '种白菜用了'], r: '还剩这块地的几分之几？' },
    { a: '一条路', m: '第二周比第一周多修了', p: ['第一周修了', '第二周修了', '第三周修了'], r: '还剩全长的几分之几没修？' }
  ]
  function genSheng(s) {
    var L = s.difficulty, t = U.pick(L === 'L1' ? ['yi', 'yi', 'er'] : L === 'L2' ? ['er', 'er', 'duo', 'san'] : ['san', 'shi', 'duo2', 'yi2']), n = R(5, L === 'L1' ? 10 : 15), a = R(1, n - 2), b = R(1, n - 2), c = R(1, 4), e = U.pick(USE), ONE = ['整个是 1', '把 1 看成 ' + f(n, n) + '。'], k = t + ':' + [a, b, c, n, USE.indexOf(e)]
    if (t === 'yi') return mk('sheng', { theme: t, stem: e.a + '，' + e.p[0] + ' ' + f(a, n) + '。' + e.r, ans: f(n - a, n), label: '还剩', sol: [ONE, ['算一算', '1 − ' + f(a, n) + ' = ' + f(n, n) + ' − ' + f(a, n) + ' = ' + f(n - a, n) + '。']], dia: bar(n, [[n - a, 'x'], [a, 'd']]), key: t + ':' + [a, n, USE.indexOf(e)] })
    if (t === 'er' || t === 'san') {
      var u = t === 'er' ? [a, b] : [a, b, c], z = u.reduce(function (x, y) { return x + y }, 0)
      if (z >= n) return null
      return mk('sheng', { theme: t, stem: e.a + '，' + u.map(function (x, i) { return e.p[i] + ' ' + f(x, n) }).join('，') + '。' + e.r, ans: f(n - z, n), label: '还剩', sol: [['先加起来', u.map(function (x) { return f(x, n) }).join(' + ') + ' = ' + f(z, n) + '。'], ONE, ['再减', '1 − ' + f(z, n) + ' = ' + f(n - z, n) + '。']], dia: bar(n, [[n - z, 'x'], [z, 'd']]), key: k })
    }
    if (t === 'duo') {
      if (a === b || a + b > n) return null
      return mk('sheng', { theme: t, stem: e.a + '，' + e.p[0] + ' ' + f(a, n) + '，' + e.p[1] + ' ' + f(b, n) + '。两次一共是几分之几？', ans: a + b === n ? 1 : f(a + b, n), label: '一共是', sol: [['合起来', f(a, n) + ' + ' + f(b, n) + ' = ' + f(a + b, n) + (a + b === n ? ' = 1，正好是整个。' : '。')]], dia: bar(n, [[a, 'x'], [b, 'y'], [n - a - b, 'o']]), key: k })
    }
    if (t === 'duo2') { /* 第二次比第一次多几分之几 */
      var d = R(1, 3), z2 = a + a + d
      if (z2 >= n || !e.m) return null
      return mk('sheng', { theme: t, stem: e.a + '，' + e.p[0] + ' ' + f(a, n) + '，' + e.m + ' ' + f(d, n) + '。' + e.r, ans: f(n - z2, n), label: '还剩', sol: [['先求第二次', f(a, n) + ' + ' + f(d, n) + ' = ' + f(a + d, n) + '。'], ['两次一共', f(a, n) + ' + ' + f(a + d, n) + ' = ' + f(z2, n) + '。'], ['再减', '1 − ' + f(z2, n) + ' = ' + f(n - z2, n) + '。'], ['小心陷阱', f(d, n) + ' 是多出来的，不是第二次一共的。']], dia: bar(n, [[n - z2, 'x'], [z2, 'd']]), key: t + ':' + [a, d, n, USE.indexOf(e)] })
    }
    if (t === 'yi2') { /* 知道剩多少，倒求 */
      var r = R(1, n - a - 1)
      if (r < 1) return null
      return mk('sheng', { theme: t, stem: e.a + '，' + e.p[0] + ' ' + f(a, n) + '，' + e.p[1] + '一些，还剩 ' + f(r, n) + '。' + e.p[1] + '几分之几？', ans: f(n - a - r, n), label: e.p[1], sol: [ONE, ['一次一次减', '1 − ' + f(a, n) + ' − ' + f(r, n) + ' = ' + f(n - a - r, n) + '。']], dia: bar(n, [[a, 'd'], [n - a - r, 'x'], [r, 'o']]), key: t + ':' + [a, r, n, USE.indexOf(e)] })
    }
    /* shi：打靶，数目换成几分之几 */
    var N = R(9, 20), g1 = R(2, 6), g2 = R(2, 6), left = N - g1 - g2, th = U.pick([['一盒彩笔有', '支', '借给小红', '借给小明'], ['一包饼干有', '块', '哥哥吃了', '弟弟吃了'], ['一本贴纸有', '张', '第一天用了', '第二天用了']])
    if (left < 1 || g1 === g2) return null
    return mk('sheng', { theme: t, stem: th[0] + ' ' + N + ' ' + th[1] + '，' + th[2] + ' ' + g1 + ' ' + th[1] + '，' + th[3] + ' ' + g2 + ' ' + th[1] + '。剩下的是全部的几分之几？', ans: f(left, N), label: '是全部的', sol: [['先求剩几' + th[1], N + ' − ' + g1 + ' − ' + g2 + ' = ' + left + '（' + th[1] + '）。'], ['写成分数', '全部平均分成 ' + N + ' 份，剩 ' + left + ' 份，是 ' + f(left, N) + '。']].concat(T.gcd(left, N) > 1 ? [['说一说', '写成 ' + f(left, N) + ' 就行，不用再变。']] : []), key: t + ':' + [N, g1, g2, th[1]] })
  }

  var WHYM = '分母一样，每份一样大，比谁的份数多。', WHYZ = '分子一样，份数一样多，比每份谁大：分的份数越多，每份越小。'
  function genBi(s) {
    var L = s.difficulty, t = U.pick(L === 'L1' ? ['mu', 'zi', 'zi'] : L === 'L2' ? ['pai', 'pai2', 'zi', 'yi'] : ['pai', 'tian', 'tian2', 'ren']), n = R(5, L === 'L1' ? 10 : 20), a = R(1, n - 1), b = R(1, n - 1), m = R(4, L === 'L1' ? 10 : 20)
    function lt(x, y) { return x > y ? '>' : x < y ? '<' : '=' }
    if (t === 'mu' || t === 'zi') {
      if (t === 'mu' ? a === b : n === m || a >= m) return null
      var p = t === 'mu' ? [a, n, b, n] : [a, n, a, m], r = lt(p[0] * p[3], p[2] * p[1])
      return mk('bi', { theme: t, stem: f(p[0], p[1]) + ' 和 ' + f(p[2], p[3]) + '，哪个大？中间填 >、< 还是 =？', ans: r, label: '填', work: '想一想', sol: [['先看谁一样', t === 'mu' ? WHYM : WHYZ], ['比一比', t === 'mu' ? a + ' ' + r + ' ' + b + '，所以 ' + f(a, n) + ' ' + r + ' ' + f(b, n) + '。' : '分成 ' + Math.min(n, m) + ' 份的每份大，所以 ' + f(a, n) + ' ' + r + ' ' + f(a, m) + '。']], key: t + ':' + p })
    }
    if (t === 'yi') { /* 和 1 比、凑成 1 差多少 */
      if (a === b || n < 6 || a + b === n) return null
      return mk('bi', { theme: t, stem: '小红做了一套题的 ' + f(a, n) + '，小明还剩这套题的 ' + f(b, n) + ' 没做。谁做得多？', ans: a > n - b ? '小红' : '小明', label: '做得多的是', work: '列式', sol: [['换成一样的', '小明还剩 ' + f(b, n) + '，做了 1 − ' + f(b, n) + ' = ' + f(n - b, n) + '。'], ['比一比', f(a, n) + ' ' + lt(a, n - b) + ' ' + f(n - b, n) + '。']], key: t + ':' + [a, b, n] })
    }
    var C = ['①', '②', '③', '④']
    if (t === 'pai' || t === 'pai2') { /* 有分母一样的，也有分子一样的，找一个中间的 */
      var x = R(2, n - 2), hi = R(x + 1, n - 1), m2 = R(n + 1, n + 9), big = t === 'pai', c = [[x, n], [hi, n], [x, m2]]
      if (L === 'L3') { var m3 = R(m2 + 1, m2 + 8), h2 = R(hi, n); if (h2 <= hi || h2 >= n) return null; c.push([h2, n]); c = [c[0], c[1], c[2], c[3]]; m3 = 0 }
      var srt = c.slice().sort(function (p, q) { return p[0] * q[1] - q[0] * p[1] }), i, w = c.map(function (z) { return z }), j
      for (i = w.length - 1; i > 0; i--) { j = R(0, i); var tmp = w[i]; w[i] = w[j]; w[j] = tmp }
      if (big) srt.reverse()
      return mk('bi', { theme: 'pai', stem: '从' + (big ? '大到小' : '小到大') + '排：' + w.map(function (z, k) { return C[k] + ' ' + f(z[0], z[1]) }).join('　') + '。填序号。', ans: srt.map(function (z) { return C[w.indexOf(z)] }).join(''), label: '顺序是', work: '比一比', sol: [['先比分母一样的', '分母都是 ' + n + '，分子大的大。'], ['再比分子一样的', f(x, n) + ' 和 ' + f(x, m2) + '，分子一样，分的份数多，每份小，' + f(x, m2) + ' 最小。'], ['排一排', srt.map(function (z) { return f(z[0], z[1]) }).join(big ? ' > ' : ' < ') + '。']], key: t + ':' + w.join('|') })
    }
    if (t === 'tian') { /* 分母里能填几 */
      var lo = R(3, 9), h = lo + R(2, 7), k1 = R(1, lo - 1)
      return mk('bi', { theme: t, stem: '□ 里有几种填法？　' + f(k1, h) + ' < ' + k1 + '⁄□ < ' + f(k1, lo), ans: h - lo - 1, unit: '种', label: '有', suffix: '种填法。', work: '写出来', sol: [['先看谁一样', '分子都是 ' + k1 + '，分母越大，分数越小。'], ['找一找', '□ 要比 ' + lo + ' 大、比 ' + h + ' 小' + (h - lo === 2 ? '，只能填 ' + (lo + 1) + '。' : h - lo === 3 ? '，可以填 ' + (lo + 1) + '、' + (lo + 2) + '。' : '，可以填 ' + (lo + 1) + ' 到 ' + (h - 1) + '。')], ['数一数', h + ' − ' + lo + ' − 1 = ' + (h - lo - 1) + '（种）。']], key: t + ':' + [k1, lo, h] })
    }
    if (t === 'tian2') { /* 和里带 □ */
      if (a + b >= n - 1 || a === b) return null
      return mk('bi', { theme: 'tian', stem: '□ 里最大填几？　' + f(a, n) + ' + □⁄' + n + ' < 1', ans: n - a - 1, label: '最大填', work: '想一想', sol: [['1 换一换', '1 = ' + f(n, n) + '。'], ['只看分子', a + ' + □ 要比 ' + n + ' 小，最大是 ' + (n - 1) + '，□ = ' + (n - 1) + ' − ' + a + ' = ' + (n - 1 - a) + '。']], key: t + ':' + [a, n] })
    }
    /* ren：同样的东西，三个人各吃几分之几 */
    var nm = U.pickTwoNames(), q1 = R(1, 3), d1 = R(4, 9), d2 = R(4, 12)
    if (d1 === d2 || q1 >= d1 || q1 >= d2) return null
    return mk('bi', { theme: t, stem: nm[0] + '和' + nm[1] + '有两根一样长的彩带。' + nm[0] + '用了 ' + f(q1, d1) + '，' + nm[1] + '用了 ' + f(q1, d2) + '。谁剩下的长？', ans: d1 > d2 ? nm[0] : nm[1], label: '剩得长的是', work: '想一想', sol: [['先看谁一样', WHYZ], ['比用掉的', f(q1, d1) + ' ' + (d1 > d2 ? '<' : '>') + ' ' + f(q1, d2) + '。'], ['小心陷阱', '问的是剩下的：用得少的，剩得长。']], key: t + ':' + [q1, d1, d2] })
  }

  var TOPIC = {
    id: ID,
    no: '06',
    stage: 'L3A',
    name: '分数的加减和比大小',
    tools: { bar: bar },
    lesson: {
      v2: true,
      type: 'method',
      title: '分数加减和比大小 · 方法讲解',
      goal: '分母一样的分数会加会减；知道整个就是 1，会算还剩几分之几；会比两个分数谁大谁小。',
      think: { q: '1⁄2、1⁄3、1⁄4、1⁄5……一个比一个小。会不会有一个是最小的几分之一？', a: '没有。分的份数越多，每份越小。不管你说出几分之一，别人都能再多分一份，得到一个更小的。' },
      sections: [
        { kind: 'hook', paras: ['一块巧克力平均分成 8 格。你吃 3 格，妹妹吃 2 格，一共吃了几分之几？', '3 格加 2 格是 5 格，每格是 1⁄8，一共吃了 5⁄8。格子的大小没有变，变的只是格数。'], figHTML: bar(8, [[3, 'x'], [2, 'y'], [3, 'o']]) },
        { kind: 'move', name: '分母不变，算分子', tip: '分母一样，说明每份一样大，直接把份数加起来、减下去。', steps: ['先看分母，一样才能直接算。', '分母照抄，只加减分子。', '分子和分母一样了，就是 1。'], pitfall: '3⁄8 + 2⁄8 不是 5⁄16，分母不能加。得数 4⁄8 就写 4⁄8，不用再变。', figHTML: bar(8, [[3, 'x'], [2, 'y'], [3, 'o']]), variants: ['jia'] },
        { kind: 'move', name: '整个就是 1', tip: '一瓶、一条、一本，整个都看成 1。', steps: ['把 1 换成分子分母一样的分数：分母是 9，就写 9⁄9。', '减掉用了的，就是剩下的。', '用了好几次，先加起来再减。'], pitfall: '「又喝了 2⁄9」是喝掉的，「比上次多 2⁄9」是多出来的，看清再算。', figHTML: bar(9, [[5, 'x'], [4, 'd']]), variants: ['sheng'] },
        { kind: 'move', name: '先看谁一样', tip: '比大小，先找分母一样，还是分子一样。', steps: ['分母一样：每份一样大，分子大的大。', '分子一样：份数一样多，分母大的反而小。'], pitfall: '1⁄8 比 1⁄5 小。同一个饼，8 个人分，每人分到的更少。', figHTML: U.svgBox(150, 58, 'fig-e2', 1.1, [[5, 1], [8, 31]].map(function (p) { var s = ''; for (var i = 0; i < p[0]; i++) s += '<rect x="' + (1 + i * 148 / p[0]).toFixed(2) + '" y="' + p[1] + '" width="' + (148 / p[0]).toFixed(2) + '" height="24" fill="' + (i ? '#fff' : '#b8b8b8') + '" stroke="#000" stroke-width="1.2"/>'; return s }).join('')), variants: ['bi'] },
        { kind: 'pick', rows: [['几个分数加加减减', '分母不变，算分子', ['jia']], ['用了几分之几，还剩几分之几', '整个就是 1', ['sheng']], ['谁大谁小、排队、□ 能填几', '先看谁一样', ['bi']]] },
        { kind: 'chant', chant: '分母一样算分子，整个看成一个 1；分子一样看分母，分得越多份越小。' }
      ]
    },
    variants: [
      { id: 'jia', setting: 'vFs2Jia', label: '同分母加减', idea: '分母一样，每份一样大，分母照抄，只把分子加起来或者减下去。', lessonOk: function (q) { return q.theme !== 'kong' }, gen: U.retry(genJia) },
      { id: 'sheng', setting: 'vFs2Sheng', label: '还剩几分之几', idea: '把整个看成 1，写成分子分母一样的分数，再减掉用去的。', lessonOk: function (q) { return /^(yi|er|san)$/.test(q.theme) }, gen: U.retry(genSheng) },
      { id: 'bi', setting: 'vFs2Bi', label: '比大小', idea: '分母一样比分子，分子大的大；分子一样比分母，分母大的反而小。', lessonOk: function (q) { return /^(zi|pai)$/.test(q.theme) }, gen: U.retry(genBi) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '分数加减练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics[ID] = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
