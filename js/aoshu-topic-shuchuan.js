/**
 * 知识点「自然数串：有几个数、剩几号」（二年级下 16，对照学而思秘籍 4 级第 3 讲例 1～3、5、6，练 1～9、13、16～18；拆题笔记 docs/l2/二下-16-自然数串有几个数剩几号.md）。
 * method 三招：补成从 1 开始再减（ge）；隔几个数一个，就分几组（jian）；一轮一轮地退，写出剩下的（pai 一排、quan 一圈）。写了几个数字在一上「找规律（进阶）」。
 * 独立自检 tools/check-aoshu-gen.js 的 checkShuchuan。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('shuchuan', v, o) }
  function chu(N, p) { var r = N % p; return N + ' ÷ ' + p + ' = ' + Math.floor(N / p) + (r ? '……' + r : '') }

  function genGe(s) {
    var d = s.difficulty, a = R(3, d === 'L1' ? 9 : 40), n = R(d === 'L1' ? 8 : 15, d === 'L1' ? 25 : 60), b = a + n - 1, f = U.pick(d === 'L1' ? ['shu', 'ye'] : d === 'L2' ? ['shu', 'ye', 'zui', 'hao'] : ['zui', 'zhong', 'qian', 'hao'])
    var bu = ['补一补', '从 1 到 ' + b + ' 有 ' + b + ' 个数，多算了 1 到 ' + (a - 1) + ' 这 ' + (a - 1) + ' 个。'], jian = ['减一减', b + ' − ' + (a - 1) + ' = ' + n]
    if (f === 'shu') return mk('ge', { theme: f, stem: '从 ' + a + ' 到 ' + b + '（两头都算），一共有几个数？', ans: n, unit: '个', label: '一共有', suffix: '个数。', sol: [bu, [jian[0], jian[1] + '（个）。'], ['小心陷阱', b + ' − ' + a + ' = ' + (b - a) + ' 少算了 1 个，头上的 ' + a + ' 自己也要算。']], key: f + ':' + a + ',' + b })
    if (f === 'ye') return mk('ge', { theme: f, stem: U.pick(U.NAMES) + '今天从故事书的第 ' + a + ' 页看到第 ' + b + ' 页，看了几页？', ans: n, unit: '页', label: '看了', suffix: '页。', sol: [['补一补', '从第 1 页看到第 ' + b + ' 页是 ' + b + ' 页，前面的 ' + (a - 1) + ' 页今天没看。'], [jian[0], jian[1] + '（页）。'], ['小心陷阱', '第 ' + a + ' 页今天也看了，不能减掉。']], key: f + ':' + a + ',' + b })
    if (f === 'hao') return mk('ge', { theme: f, stem: '同学们的号码从 1 号开始，一个接一个。今天 ' + a + ' 号到 ' + b + ' 号去参观，其中有 2 人请假没去。去参观的有几人？', ans: n - 2, unit: '人', label: '去参观的有', suffix: '人。', sol: [['补一补', '1 号到 ' + b + ' 号有 ' + b + ' 人，去掉前面的 ' + (a - 1) + ' 人：' + jian[1] + '（人）。'], ['再减请假的', n + ' − 2 = ' + (n - 2) + '（人）。']], key: f + ':' + a + ',' + b })
    if (f === 'zui') return mk('ge', { theme: f, stem: '从 ' + a + ' 开始，一个接一个往后写数，一共写了 ' + n + ' 个数。最后一个写的是几？', ans: b, label: '最后一个是', suffix: '。', sol: [['补一补', '要是从 1 开始写，前面还要写 1 到 ' + (a - 1) + '，多写 ' + (a - 1) + ' 个。'], ['加一加', '从 1 写起，一共写了 ' + (a - 1) + ' + ' + n + ' = ' + b + '（个），最后一个就是 ' + b + '。'], ['小心陷阱', '不是 ' + a + ' + ' + n + ' = ' + (a + n) + '，' + a + ' 自己已经算第 1 个了。']], key: f + ':' + a + ',' + n })
    if (f === 'zhong') return mk('ge', { theme: f, stem: '书架上的书按 1、2、3……编号。第 ' + a + ' 本和第 ' + b + ' 本中间，还有几本书？', ans: n - 2, unit: '本', label: '还有', suffix: '本书。', sol: [['补一补', '连这两本一起算：' + jian[1] + '（本）。'], ['去掉两头', '「中间」不算第 ' + a + ' 本和第 ' + b + ' 本：' + n + ' − 2 = ' + (n - 2) + '（本）。']], key: f + ':' + a + ',' + b })
    return mk('ge', { theme: f, stem: '一个接一个往后写数，一共写了 ' + n + ' 个数，最后一个写的是 ' + b + '。第一个写的是几？', ans: a, label: '第一个是', suffix: '。', sol: [['想一想', '从 1 写到 ' + b + ' 有 ' + b + ' 个数，只写了后面的 ' + n + ' 个。'], ['减一减', '前面没写的有 ' + b + ' − ' + n + ' = ' + (a - 1) + '（个），是 1 到 ' + (a - 1) + '。'], ['看下一个', '第一个写的是 ' + a + '。']], key: f + ':' + n + ',' + b })
  }

  function genJian(s) {
    var d = s.difficulty, g = d === 'L1' ? 2 : R(2, d === 'L2' ? 5 : 9), n = R(d === 'L1' ? 6 : 8, d === 'L1' ? 15 : d === 'L2' ? 20 : 25), f = U.pick(d === 'L1' ? ['zheng', 'ji'] : d === 'L2' ? ['zheng', 'ji', 'ji'] : ['ji', 'di', 'zhijian']), a, b
    if (f === 'zheng') { b = g * n; return mk('jian', { theme: f, stem: g + '、' + 2 * g + '、' + 3 * g + '……' + b + '，这一列数一共有几个？', ans: n, unit: '个', label: '一共有', suffix: '个。', sol: [['分组', '从 1 数起，每 ' + g + ' 个数里圈 1 个：' + Array.from({ length: 2 }, function (_, i) { return Array.from({ length: g }, function (_, j) { return i * g + j + 1 }).join('、') }).join('｜') + '……'], ['看有几组', '1 到 ' + b + ' 能分 ' + b + ' ÷ ' + g + ' = ' + n + '（组），每组 1 个，一共 ' + n + ' 个。']], key: f + ':' + g + ',' + b }) }
    a = R(1, d === 'L1' ? 1 : 9); b = a + g * (n - 1); if (a === g || b > 200) return null
    var kong = ['数间隔', '从 ' + a + ' 到 ' + b + '，多了 ' + b + ' − ' + a + ' = ' + (b - a) + '。每 ' + g + ' 一步：' + (b - a) + ' ÷ ' + g + ' = ' + (n - 1) + '（步）。']
    if (f === 'ji') return mk('jian', { theme: f, stem: a + '、' + (a + g) + '、' + (a + 2 * g) + '……' + b + '，每次多 ' + g + '。这一列数一共有几个？', ans: n, unit: '个', label: '一共有', suffix: '个。', sol: [kong, ['加上第一个', '走 ' + (n - 1) + ' 步写了 ' + (n - 1) + ' 个新数，再加上开头的 ' + a + '：' + (n - 1) + ' + 1 = ' + n + '（个）。'], ['另一种想法', '每个数带上后面的，凑成 ' + g + ' 个一组，' + a + ' 到 ' + (b + g - 1) + ' 有 ' + g * n + ' 个数，' + g * n + ' ÷ ' + g + ' = ' + n + '（组）。']], key: f + ':' + [a, g, n] })
    if (f === 'di') return mk('jian', { theme: f, stem: a + '、' + (a + g) + '、' + (a + 2 * g) + '……每次多 ' + g + '。第 ' + n + ' 个数是几？', ans: b, label: '是', suffix: '。', sol: [['数步数', '从第 1 个走到第 ' + n + ' 个，走 ' + n + ' − 1 = ' + (n - 1) + '（步）。'], ['列算式', '每步多 ' + g + '：' + g + ' × ' + (n - 1) + ' = ' + g * (n - 1) + '，' + a + ' + ' + g * (n - 1) + ' = ' + b + '。'], ['小心陷阱', '第 ' + n + ' 个只走了 ' + (n - 1) + ' 步，不是 ' + n + ' 步。']], key: f + ':' + [a, g, n] })
    /* A 到 B 之间，能被 g 分完的有几个 */
    var A = R(10, 40), B = A + R(25, 60), hi = Math.floor(B / g), lo = Math.floor((A - 1) / g)
    if (g < 3 || B > 100) return null
    return mk('jian', { theme: f, stem: '从 ' + A + ' 到 ' + B + ' 的数里，除以 ' + g + ' 正好分完的有几个？', ans: hi - lo, unit: '个', label: '有', suffix: '个。', sol: [['补一补', '先从 1 数起。1 到 ' + B + '：' + chu(B, g) + '，有 ' + hi + ' 个。'], ['去掉前面的', '1 到 ' + (A - 1) + '：' + chu(A - 1, g) + '，有 ' + lo + ' 个。'], ['减一减', hi + ' − ' + lo + ' = ' + (hi - lo) + '（个）。']], key: f + ':' + [g, A, B] })
  }

  function nums2(a) { return a.length > 9 ? a.slice(0, 4).join('、') + '……' + a[a.length - 1] : a.join('、') }
  function genPai(s) {
    var d = s.difficulty, k = d === 'L3' && U.rand() < 0.45 ? 3 : 2, n = d === 'L1' ? R(6, 15) : d === 'L2' ? R(12, 35) : R(30, 80), rt = d !== 'L1' && k === 2 && U.rand() < 0.4, L = [], i, sol = [], c = 0
    for (i = 1; i <= n; i++) L.push(i)
    if (rt) L.reverse()
    while (L.length > 1) { if (k === 3 && L.length < 3) return null; L = L.filter(function (_, i) { return (i + 1) % k === 0 }); c++; sol.push(['第 ' + c + ' 轮剩下', nums2(L) + (L.length === 1 ? '，只剩 1 人。' : '。')]) }
    var z = L[0]
    if (rt && c > 5) return null
    return mk('pai', {
      theme: rt ? 'you' : k === 3 ? 'san' : 'er', stem: n + ' 个小朋友站成一排，从左到右是 1～' + n + ' 号。从' + (rt ? '右' : '左') + '边开始按 ' + (k === 3 ? '1、2、3、1、2、3' : '1、2、1、2') + '……报数，' + (k === 3 ? '报 3 的留下，其他人退出' : '报 1 的退出') + '；剩下的人再从' + (rt ? '右' : '左') + '边开始重新报数，' + (k === 3 ? '报 3 的留下' : '报 1 的退出') + '……一直到只剩 1 人。剩下的是几号？', ans: z, unit: '号', label: '剩下的是', suffix: '号。', work: '写一写', rows: 2,
      sol: sol.concat(rt ? [['小窍门', '从右边数，剩下的是第 ' + (n - z + 1) + ' 个（2、4、8、16……里不超过 ' + n + ' 的最大一个），换成号码是 ' + n + ' − ' + (n - z) + ' = ' + z + '。']] : [['小窍门', (k === 3 ? '3、9、27' : '2、4、8、16') + '……每次乘 ' + k + '，不超过 ' + n + ' 的最大一个就是 ' + z + '。']]), key: [n, k, rt].join()
    })
  }

  function ring(n) { var s = '', r = n > 12 ? 40 : 32, c = r + 10; for (var i = 0; i < n; i++) { var t = i / n * Math.PI * 2 - Math.PI / 2, x = Math.round((c + r * Math.cos(t)) * 10) / 10, y = Math.round((c + r * Math.sin(t)) * 10) / 10; s += '<circle cx="' + x + '" cy="' + y + '" r="7.4" fill="#fff" stroke="#000" stroke-width="1.1"/><text x="' + x + '" y="' + (y + 3.6) + '" font-size="10" text-anchor="middle">' + (i + 1) + '</text>' } return U.svgBox(2 * c, 2 * c, 'fig-e3', 1.6, s) }
  function genQuan(s) {
    var d = s.difficulty, n = d === 'L1' ? R(5, 10) : d === 'L2' ? R(8, 13) : R(12, 18), out = U.pick([2, 2, 1]), L = [], i, laps = [], cur = [], say = 1
    for (i = 1; i <= n; i++) L.push(i)
    /* 一圈一圈地走，报数接着往下报，不重新开始 */
    i = 0
    while (L.length > 1) { if (say === out) { cur.push(L[i]); L.splice(i, 1) } else i++; say = 3 - say; if (i >= L.length) { i = 0; if (cur.length) laps.push(cur); cur = [] } }
    if (cur.length) laps.push(cur)
    return mk('quan', {
      theme: '' + out, stem: n + ' 个小朋友围成一圈，按顺序编成 1～' + n + ' 号。从 1 号开始按 1、2、1、2……报数，报 ' + out + ' 的退出，一圈接一圈地报下去，中间不重新开始，直到只剩 1 人。剩下的是几号？', fig: ring(n), ans: L[0], unit: '号', label: '剩下的是', suffix: '号。', work: '划一划',
      sol: laps.map(function (x, j) { return ['第 ' + (j + 1) + ' 圈退出', x.join('、') + ' 号。'] }).concat([['看剩下的', '只剩 ' + L[0] + ' 号。'], ['小心陷阱', '一圈报完，下一圈接着上一个人报的数往下报，不是都从 1 开始。']]), key: n + ',' + out
    })
  }

  var TOPIC = {
    id: 'shuchuan',
    no: '16',
    stage: 'L2B',
    name: '自然数串：有几个数、剩几号',
    lesson: {
      v2: true,
      type: 'method',
      title: '有几个数、剩几号 · 方法讲解',
      goal: '会算从几到几有几个数，隔着写的一列数有几个；会一轮一轮地写，找出最后剩几号。',
      think: { q: '100 个人站成一排，报 1 的退出，剩下的再报、报 1 的再退……最后剩几号？要是报 2 的退出呢？', a: '剩 64 号：每轮留下 2、4、8、16……的倍数，不超过 100 的最大一个是 64。报 2 的退出，1 号每次都报 1，永远不退，剩 1 号。' },
      sections: [
        { kind: 'hook', paras: ['从 3 数到 7，有几个数？7 − 3 = 4，可是扳着手指数：3、4、5、6、7，是 5 个！', '少算的那一个是谁？要是从 3 数到 30，还能扳手指吗？'], figHTML: U.rowsSVG([['', '12(34567)']]) },
        { kind: 'move', name: '补成从 1 开始，再减', tip: '从 1 到 30 有 30 个，这个好算。', steps: ['先当成从 1 开始，到几就有几个。', '前面多算的减掉：从 3 开始，多算了 1 和 2。', '所以是 30 − 2 = 28 个。'], pitfall: '减的是「开头前面的个数」，不是开头那个数。', variants: ['ge'] },
        { kind: 'move', name: '隔几个写一个，看走几步', tip: '每次多 3，就是 3 个数里写 1 个。', steps: ['最后一个 − 第一个，看一共多了几。', '除以每次多几，就是走了几步。', '步数 + 1，加上开头那个数。'], pitfall: '走 12 步，写了 13 个数，别忘了第一个。', figHTML: U.rowsSVG([['', '(1oo)(4oo)(7oo)']]), variants: ['jian'] },
        { kind: 'move', name: '退一轮，写一轮', tip: '不用想太多，把剩下的号码写出来。', steps: ['写出第一轮剩下的号码。', '按新的顺序再报，再写剩下的。', '写到只剩一个。围成一圈的，报数要接着往下报。'], pitfall: '一排的每轮重新报，一圈的不重新报，看清楚题目。', variants: ['pai', 'quan'] },
        { kind: 'pick', rows: [['从几到几，有几个', '补成从 1 开始，再减', ['ge']], ['每次多几的一列数', '隔几个写一个，看走几步', ['jian']], ['报数退出，最后剩几号', '退一轮，写一轮', ['pai', 'quan']]] },
        { kind: 'chant', chant: '从几到几数一数，补到 1 再减前头；隔着写，步数加一；报数退出别着急，剩谁写谁不会漏。' }
      ]
    },
    variants: [
      { id: 'ge', setting: 'vScGe', label: '从几到几有几个', idea: '先当从 1 数起，到几就有几个，再减去开头前面多算的。', gen: U.retry(genGe) },
      { id: 'jian', setting: 'vScJian', label: '隔几个写一个', idea: '头尾相减看多了几，除以每次多几是步数，步数加 1 就是个数。', gen: U.retry(genJian) },
      { id: 'pai', setting: 'vScPai', label: '一排报数剩几号', idea: '每一轮把留下的号码写出来，重新报数再写，写到只剩一个。', gen: U.retry(genPai) },
      { id: 'quan', setting: 'vScQuan', label: '一圈报数剩几号', idea: '围成一圈报数不重新开始，退出的划掉，接着往下报到只剩一人。', gen: U.retry(genQuan) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '有几个数、剩几号练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.shuchuan = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
