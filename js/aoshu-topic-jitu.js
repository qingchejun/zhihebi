/**
 * 知识点「鸡兔同笼：列表和画图」（二年级下 11，对照学而思秘籍 4 级第 6 讲例 1～3，练 1、2、4、5；拆题笔记 docs/l2/二下-11-鸡兔同笼列表和画图.md）。
 * method 两招：列表一个一个试（lie 鸡兔和车轮、bi 硬币和纸币）；先全画成腿少的，再添腿（tian）。数大了用假设法，在二下 12。
 * 独立自检 tools/check-aoshu-gen.js 的 checkJitu。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('jitu', v, o) }
  /* 腿少的 lo、腿多的 hi */
  var ZOO = [
    { a: '鸡', b: '兔', lo: 2, hi: 4, u: '只', t: '笼子里有鸡和兔', h: '头', l: '条腿' },
    { a: '自行车', b: '三轮车', lo: 2, hi: 3, u: '辆', t: '停车棚里有自行车和三轮车', l: '个轮子' },
    { a: '三轮车', b: '小汽车', lo: 3, hi: 4, u: '辆', t: '停车场里有三轮车和小汽车', l: '个轮子' },
    { a: '蛐蛐', b: '蜘蛛', lo: 6, hi: 8, u: '只', t: '盒子里有蛐蛐和蜘蛛', l: '条腿' }
  ]
  function leg(z) { return z.lo === 6 ? '（蛐蛐 6 条腿，蜘蛛 8 条腿）' : z.a === '三轮车' ? '（小汽车 4 个轮子）' : '' }
  /* 表格：rows = [[表头, 格, 格…], …] */
  function table(rows, on) {
    var w = 30, h = 17, L = 46, s = '', n = rows[0].length - 1
    rows.forEach(function (r, i) {
      for (var j = 0; j <= n; j++) {
        var x = j ? L + (j - 1) * w + 1 : 1, ww = j ? w : L
        s += '<rect x="' + x + '" y="' + (i * h + 1) + '" width="' + ww + '" height="' + h + '" fill="' + (j && j - 1 === on ? '#ddd' : '#fff') + '" stroke="#000" stroke-width="1"/><text x="' + (x + ww / 2) + '" y="' + (i * h + 13) + '" font-size="10.5" text-anchor="middle">' + r[j] + '</text>'
      }
    })
    return U.svgBox(L + n * w + 2, rows.length * h + 2, 'fig-e2', 1.3, s)
  }
  /* 从全是 a 开始，一个一个换成 b；k 是答案那一列 */
  function rowsOf(a, b, N, lo, hi, k, tail) { var A = [a], B = [b], C = [tail], from = k > 6 ? k - 4 : 0; for (var i = from; i <= k; i++) { A.push(N - i); B.push(i); C.push((N - i) * lo + i * hi) } return { r: [A, B, C], on: k - from, from: from } }
  function blank(a, b, N, lo, hi, tail) { var e = ['', '', '', ''], first = [N, 0, N * lo]; return table([[a, first[0]].concat(e), [b, first[1]].concat(e), [tail, first[2]].concat(e)], -1) }

  function pair(d, small) { var N = d === 'L1' ? R(4, 6) : d === 'L2' ? R(6, 8) : R(7, 10), k = R(1, Math.min(N - 1, small ? 6 : 8)); return [N, k] }

  function genLie(s) {
    var d = s.difficulty, z = d === 'L1' ? U.pick([ZOO[0], ZOO[0], ZOO[1]]) : d === 'L2' ? U.pick([ZOO[0], ZOO[1], ZOO[2]]) : U.pick([ZOO[0], ZOO[2], ZOO[3]]), p = pair(d), N = p[0], k = p[1], T = (N - k) * z.lo + k * z.hi, hi = U.rand() < 0.6, t = rowsOf(z.a, z.b, N, z.lo, z.hi, k, z.l.slice(1)), df = z.hi - z.lo
    return mk('lie', {
      theme: z.a, stem: z.t + '，一共 ' + N + ' ' + z.u + '，数一数有 ' + T + ' ' + z.l + '。' + leg(z) + (hi ? z.b : z.a) + '有几' + z.u + '？（可以接着填表）', fig: blank(z.a, z.b, N, z.lo, z.hi, z.l.slice(1)), ans: hi ? k : N - k, unit: z.u, label: (hi ? z.b : z.a) + '有', suffix: z.u + '。', work: '填表',
      sol: [['从头试', '先当全是' + z.a + '：' + N + ' ' + z.u + z.a + '，' + z.lo + ' × ' + N + ' = ' + N * z.lo + '（' + z.l.charAt(0) + '）' + z.l.slice(1) + '，不够 ' + T + '。'], ['一个一个换', '每把 1 ' + z.u + z.a + '换成' + z.b + '，就多 ' + df + ' ' + z.l + '，一直换到 ' + T + '。'], ['看表', z.b + ' ' + k + ' ' + z.u + '、' + z.a + ' ' + (N - k) + ' ' + z.u + '时，正好 ' + T + ' ' + z.l + '。'], ['验一验', z.hi + ' × ' + k + ' + ' + z.lo + ' × ' + (N - k) + ' = ' + T + ' ✓']], dia: table(t.r, t.on), key: z.a + ':' + [N, T, hi]
    })
  }

  var COIN = [
    { a: '1 元', b: '5 元', lo: 1, hi: 5, u: '张', n: '纸币', m: '元' }, { a: '1 角', b: '5 角', lo: 1, hi: 5, u: '枚', n: '硬币', m: '角' },
    { a: '5 元', b: '10 元', lo: 5, hi: 10, u: '张', n: '纸币', m: '元' }, { a: '2 元', b: '3 元', lo: 2, hi: 3, u: '枝', n: '花', m: '元' }, { a: '2 元', b: '5 元', lo: 2, hi: 5, u: '本', n: '本子', m: '元' }
  ]
  function genBi(s) {
    var d = s.difficulty, z = d === 'L1' ? U.pick([COIN[0], COIN[1], COIN[3]]) : U.pick(COIN), p = pair(d, true), N = p[0], k = p[1], T = (N - k) * z.lo + k * z.hi, hi = U.rand() < 0.6, A = U.pick(U.NAMES), t = rowsOf(z.a, z.b, N, z.lo, z.hi, k, '共几' + z.m), df = z.hi - z.lo, buy = z.n === '花' || z.n === '本子'
    return mk('bi', {
      theme: z.n + z.a, stem: buy ? A + '买了 ' + N + ' ' + z.u + z.n + '，有的 ' + z.a + '一' + z.u + '，有的 ' + z.b + '一' + z.u + '，一共花了 ' + T + ' ' + z.m + '。' + (hi ? z.b : z.a) + '的买了几' + z.u + '？（可以接着填表）' : A + '有 ' + z.a + '和 ' + z.b + '的' + z.n + '一共 ' + N + ' ' + z.u + '，合起来是 ' + T + ' ' + z.m + '。' + (hi ? z.b : z.a) + '的有几' + z.u + '？（可以接着填表）', fig: blank(z.a, z.b, N, z.lo, z.hi, '共几' + z.m), ans: hi ? k : N - k, unit: z.u, label: (hi ? z.b : z.a) + '的有', suffix: z.u + '。', work: '填表',
      sol: [['从头试', '先当全是 ' + z.a + '的：' + z.lo + ' × ' + N + ' = ' + N * z.lo + '（' + z.m + '），不够 ' + T + ' ' + z.m + '。'], ['一个一个换', '每把 1 ' + z.u + ' ' + z.a + '的换成 ' + z.b + '的，就多 ' + df + ' ' + z.m + '。'], ['看表', z.b + '的 ' + k + ' ' + z.u + '、' + z.a + '的 ' + (N - k) + ' ' + z.u + '时，正好 ' + T + ' ' + z.m + '。'], ['验一验', z.hi + ' × ' + k + ' + ' + z.lo + ' × ' + (N - k) + ' = ' + T + ' ✓']], dia: table(t.r, t.on), key: z.n + z.a + ':' + [N, T, hi]
    })
  }

  /* 一个圆是头，下面画腿；后添的腿画粗的 */
  function herd(N, k, lo, hi, cls) {
    var g = hi > 5 ? 40 : 30, per = hi > 5 ? 5 : N > 7 ? 5 : N, s = ''
    for (var i = 0; i < N; i++) {
      var x = (i % per) * g + g / 2, y = Math.floor(i / per) * 32 + 9, n = i < k ? hi : lo
      s += '<circle class="tou" cx="' + x + '" cy="' + y + '" r="7" fill="#fff" stroke="#000" stroke-width="1.3"/>'
      for (var j = 0; j < n; j++) { var w = Math.min(g - 6, n * 6), lx = x - w / 2 + (j + 0.5) * w / n, add = j >= lo; s += '<path class="' + (add ? 'tian' : 'tui') + '" d="M' + (Math.round((x + (lx - x) * 0.6) * 10) / 10) + ' ' + (y + 7) + 'L' + (Math.round(lx * 10) / 10) + ' ' + (y + 18) + '" stroke="#000" stroke-width="' + (add ? 2.4 : 1) + '"/>' }
    }
    return U.svgBox(per * g, Math.ceil(N / per) * 32, cls || 'fig-e2', 1.25, s)
  }
  function heads(N, big) { var g = big ? 40 : 30, per = big ? 5 : N > 7 ? 5 : N, s = ''; for (var i = 0; i < N; i++) s += '<circle cx="' + ((i % per) * g + g / 2) + '" cy="' + (Math.floor(i / per) * 34 + 9) + '" r="7" fill="#fff" stroke="#000" stroke-width="1.3"/>'; return U.svgBox(per * g, Math.ceil(N / per) * 34 - 6, 'fig-e2', 1.25, s) }
  function genTian(s) {
    var d = s.difficulty, z = d === 'L1' ? ZOO[0] : d === 'L2' ? U.pick([ZOO[0], ZOO[0], ZOO[1]]) : U.pick([ZOO[0], ZOO[2], ZOO[3], ZOO[3]]), p = pair(d), N = p[0], k = p[1], T = (N - k) * z.lo + k * z.hi, hi = U.rand() < 0.6, df = z.hi - z.lo, m = T - N * z.lo, v = z.u === '只' ? '头' : '车', q = z.u === '只' ? '腿' : '轮子', c = z.l.charAt(0)
    return mk('tian', {
      theme: z.a, stem: z.t + '，一共 ' + N + ' ' + z.u + '、' + T + ' ' + z.l + '。' + leg(z) + '在圆圈下面画一画，' + (hi ? z.b : z.a) + '有几' + z.u + '？', fig: heads(N, z.hi > 5), ans: hi ? k : N - k, unit: z.u, label: (hi ? z.b : z.a) + '有', suffix: z.u + '。', work: '列算式',
      sol: [['先画', '每个圆圈下面都先画 ' + z.lo + ' ' + c + q + '，当成全是' + z.a + '，画了 ' + N * z.lo + ' ' + c + '。'], ['再添', '还差 ' + T + ' − ' + N * z.lo + ' = ' + m + '（' + c + '）。每' + z.u + '添 ' + df + ' ' + c + '就变成' + z.b + (df > 1 ? '，' + m + ' ÷ ' + df + ' = ' + k : '') + '，能添 ' + k + ' ' + z.u + '。'], ['数一数', z.b + ' ' + k + ' ' + z.u + '，' + z.a + ' ' + N + ' − ' + k + ' = ' + (N - k) + '（' + z.u + '）。'], ['小心陷阱', '添的' + q + '要添到「够 ' + z.hi + ' ' + c + '」，剩下没添的才是' + z.a + '。']], dia: herd(N, k, z.lo, z.hi), key: z.a + ':' + [N, T, hi]
    })
  }

  var TOPIC = {
    id: 'jitu',
    no: '11',
    stage: 'L2B',
    name: '鸡兔同笼：列表和画图',
    lesson: {
      v2: true,
      type: 'method',
      title: '鸡兔同笼 · 方法讲解',
      goal: '知道一共几只、几条腿，会列表试、会画图添腿，求出鸡和兔各有几只。',
      think: { q: '鸡和兔一共 6 只，腿的条数会是 15 吗？最多几条，最少几条？', a: '不会是 15，因为 2 和 4 都是偶数，腿一定是偶数。全是鸡最少 12 条，全是兔最多 24 条；两种都有的话，是 14 到 22 条。' },
      sections: [
        { kind: 'hook', paras: ['笼子里有鸡和兔，数头有 5 个，数腿有 14 条。鸡和兔各有几只？', '1 个头不知道是鸡还是兔，可是鸡 2 条腿，兔 4 条腿，腿的条数会告诉我们。'], figHTML: heads(5) },
        { kind: 'move', name: '列表，一个一个换', tip: '从全是鸡开始，换 1 只兔，就多 2 条腿。', steps: ['画一张表：鸡、兔、腿。', '先写全是鸡，算出有几条腿。', '鸡少 1、兔多 1，腿就多 2，一直换到和题目一样。'], pitfall: '鸡少 1 只，兔就要多 1 只，头的个数不能变。', figHTML: table([['鸡', 5, 4, 3], ['兔', 0, 1, 2], ['腿', 10, 12, 14]], 2), variants: ['lie', 'bi'] },
        { kind: 'move', name: '先全画成鸡，再添腿', tip: '每个头先画 2 条腿，不够的再两条两条添。', steps: ['有几个头就画几个圆，每个下面画 2 条腿。', '数一数，比题目少几条腿。', '2 条 2 条地添，添上的就变成兔。'], pitfall: '一只兔只添 2 条，不是添 4 条。', figHTML: herd(5, 2, 2, 4), variants: ['tian'] },
        { kind: 'pick', rows: [['数不大，两样东西一共几个、一共多少', '列表，一个一个换', ['lie', 'bi']], ['能画出来的，几条腿、几个轮子', '先全画成鸡，再添腿', ['tian']]] },
        { kind: 'chant', chant: '先当全是鸡，数腿差几条；添上两条变成兔，添完一数就知道。' }
      ]
    },
    variants: [
      { id: 'lie', setting: 'vJtLie', label: '列表试一试', idea: '从全是腿少的开始，每换一只腿就多几条，一直换到和题目说的一样。', gen: U.retry(genLie) },
      { id: 'bi', setting: 'vJtBi', label: '硬币和纸币', idea: '和鸡兔一样：先当全是小的，每换一张大的就多几元，换到正好为止。', gen: U.retry(genBi) },
      { id: 'tian', setting: 'vJtTian', label: '画图添腿', idea: '每个头先画上少的腿数，看还差几条，再几条几条地添成腿多的。', gen: U.retry(genTian) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '鸡兔同笼练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.jitu = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
