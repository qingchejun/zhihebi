/**
 * 知识点「乘法的意义」（二年级上 01，对照学而思秘籍 3 级第 2 讲例 1、3～6；拆题笔记 docs/l2/二上-01-乘法的意义.md）。
 * 旧课「乘法的意义与性质」翻新，id 不变。method 三招：
 *   几个几写成乘法（mean：看算式 sum、看图 pic、两份几个几合起来 he）；
 *   想口诀找另一个数（kou：正好 eq、最大 max、最小 min、另一边也要算 two；ji：积是几的填法 all、和与积 sp）；
 *   差一点的先补齐（bu：少一点、多一点）。
 * 每份数写在前：每盘 4 个、3 盘 = 4 × 3，两种顺序都算对。独立自检 tools/check-aoshu-gen.js 的 checkChengfa。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('chengfa', v, o) }
  function rep(a, n) { var t = []; for (var i = 0; i < n; i++) t.push(a); return t }
  function plus(t) { return t.join(' + ') }

  /* 盘子图：n 盘，每盘 a 个 ○（一行 3 个地摆），一行最多 5 盘 */
  function plates(a, n, cls, k) {
    var per = Math.min(n, 5), rows = Math.ceil(n / per), lines = Math.ceil(a / 3), H = Math.max(lines * 11 + 13, 30), W = 46, s = ''
    for (var i = 0; i < n; i++) {
      var x = (i % per) * W + 3, y = Math.floor(i / per) * (H + 6) + 3
      s += '<rect x="' + x + '" y="' + y + '" width="' + (W - 6) + '" height="' + H + '" rx="12" fill="#fff" stroke="#000" stroke-width="1.2"/>'
      for (var j = 0; j < a; j++) {
        var line = Math.floor(j / 3), inLine = Math.min(3, a - line * 3)
        s += '<circle cx="' + (x + 20 + (j % 3 - (inLine - 1) / 2) * 11) + '" cy="' + (y + H / 2 + (line - (lines - 1) / 2) * 11) + '" r="4" fill="#fff" stroke="#000" stroke-width="1.3"/>'
      }
    }
    return U.svgBox(per * W, rows * (H + 6), cls, k, s)
  }

  /* ---------- 第一招：几个几写成乘法 ---------- */
  function genMean(s) {
    var d = s.difficulty
    var form = U.pick(d === 'L1' ? ['sum', 'pic'] : d === 'L2' ? ['sum', 'pic', 'he'] : ['sum', 'he', 'he'])
    var a = d === 'L1' ? R(2, 5) : d === 'L2' ? R(3, 9) : R(6, 9)
    if (form === 'he') {
      var m = R(2, 5), n = R(2, d === 'L3' ? 5 : 4)
      if (m + n > 9) return null
      return mk('mean', {
        theme: form, stem: m + ' 个 ' + a + ' 加上 ' + n + ' 个 ' + a + '，合起来一共是多少？', ans: a * (m + n), label: '一共是', work: '乘法算式',
        sol: [
          ['想一想', '都是 ' + a + '，把个数合起来就行：' + m + ' + ' + n + ' = ' + (m + n) + '，一共是 ' + (m + n) + ' 个 ' + a + '。'],
          ['列算式', a + ' × ' + (m + n) + ' = ' + a * (m + n) + '（写成 ' + (m + n) + ' × ' + a + ' 也对）。'],
          ['验一验', '分开算：' + a + ' × ' + m + ' = ' + a * m + '，' + a + ' × ' + n + ' = ' + a * n + '，' + a * m + ' + ' + a * n + ' = ' + a * (m + n) + ' ✓']
        ], key: 'he:' + a + ',' + m + ',' + n
      })
    }
    var k = form === 'pic' ? R(3, d === 'L1' ? 5 : 8) : R(d === 'L1' ? 3 : d === 'L2' ? 4 : 6, d === 'L1' ? 5 : d === 'L2' ? 7 : 9)
    var order = a === k ? '。' : '，写成 ' + k + ' × ' + a + ' 也对。'
    if (form === 'pic') {
      return mk('mean', {
        theme: form, stem: '每盘有几个 ○？有几盘？写一个乘法算式，算出一共有几个 ○。', fig: plates(a, k, 'fig-e2', 1.5),
        ans: a * k, unit: '个', label: '一共有', suffix: '个 ○。', work: '乘法算式',
        sol: [
          ['想一想', '先看一盘有几个：每盘 ' + a + ' 个。再数有几盘：' + k + ' 盘。就是 ' + k + ' 个 ' + a + '。'],
          ['列算式', a + ' × ' + k + ' = ' + a * k + '（个）' + order],
          ['验一验', '一盘一盘加：' + plus(rep(a, k)) + ' = ' + a * k + ' ✓']
        ], key: 'pic:' + a + ',' + k
      })
    }
    return mk('mean', {
      theme: form, stem: '把 ' + plus(rep(a, k)) + ' 写成乘法算式，结果是多少？', ans: a * k, label: '结果是', work: '乘法算式',
      sol: [
        ['想一想', '加的都是同一个数 ' + a + '。数一数有几个：' + k + ' 个 ' + a + '。'],
        ['列算式', a + ' × ' + k + ' = ' + a * k + order],
        ['小心陷阱', '数的是「有几个 ' + a + '」，不是数加号；加号有 ' + (k - 1) + ' 个，比 ' + a + ' 的个数少 1。']
      ], key: 'sum:' + a + ',' + k
    })
  }

  /* ---------- 第二招：想口诀找另一个数 ---------- */
  function genKou(s) {
    var d = s.difficulty, form = U.pick(d === 'L1' ? ['eq', 'eq', 'max'] : d === 'L2' ? ['eq', 'max', 'min'] : ['max', 'min', 'two'])
    var a = d === 'L1' ? R(2, 5) : d === 'L2' ? R(4, 9) : R(6, 9)
    var x, B = '（　）'
    if (form === 'eq') {
      x = R(3, 9)
      if (d === 'L1' && a * x > 30) return null
      return mk('kou', {
        theme: form, stem: '括号里填几？　' + B + ' × ' + a + ' = ' + a * x, ans: x, label: '括号里填', work: '想口诀',
        sol: [
          ['想一想', '几乘 ' + a + ' 得 ' + a * x + '？想有 ' + a + ' 的口诀。'],
          ['想口诀', U.koujue(a, x) + '，所以填 ' + x + '。'],
          ['验一验', x + ' × ' + a + ' = ' + a * x + ' ✓']
        ], key: 'eq:' + a + ',' + x
      })
    }
    if (form === 'two') {
      /* 另一边也是乘法：积有两种写法 */
      x = R(2, 9)
      var ways = []
      for (var p = 2; p <= 9; p++) if (a * x % p === 0 && a * x / p <= 9 && p !== a && p !== x) ways.push(p)
      if (!ways.length) return null
      var p1 = U.pick(ways), q1 = a * x / p1
      return mk('kou', {
        theme: form, stem: '括号里填几，两边才相等？　' + B + ' × ' + a + ' = ' + p1 + ' × ' + q1, ans: x, label: '括号里填', work: '想口诀',
        sol: [
          ['第 1 步', '先算能算的那一边：' + p1 + ' × ' + q1 + ' = ' + a * x + '。'],
          ['第 2 步', '几乘 ' + a + ' 得 ' + a * x + '？' + U.koujue(a, x) + '，填 ' + x + '。'],
          ['验一验', x + ' × ' + a + ' = ' + a * x + '，两边都是 ' + a * x + ' ✓']
        ], key: 'two:' + a + ',' + x + ',' + p1
      })
    }
    var max = form === 'max', r
    x = max ? R(2, 8) : R(3, 9)
    if (max) { r = a * x + R(1, a); if (d === 'L1' && r > 30) return null }
    else { r = a * x - R(1, a) }
    /* max：x·a < r ≤ (x+1)·a；min：(x−1)·a ≤ r < x·a */
    var other = max ? x + 1 : x - 1, eqo = other * a === r
    return mk('kou', {
      theme: form, stem: '括号里最' + (max ? '大' : '小') + '能填几？　' + B + ' × ' + a + (max ? ' < ' : ' > ') + r, ans: x, label: '最' + (max ? '大' : '小') + '能填', work: '想口诀',
      sol: [
        ['想一想', '想有 ' + a + ' 的口诀，找最靠近 ' + r + '、又比 ' + r + (max ? ' 小' : ' 大') + '的那一句。'],
        ['试一试', x + ' × ' + a + ' = ' + a * x + '，比 ' + r + (max ? ' 小' : ' 大') + '，可以。' + other + ' × ' + a + ' = ' + a * other + '，' + (eqo ? '和 ' + r + ' 一样大，不是' + (max ? '小于' : '大于') : '比 ' + r + (max ? ' 大' : ' 小')) + '，不行。'],
        ['小心陷阱', '要' + (max ? '小于' : '大于') + ' ' + r + '，正好等于 ' + r + ' 也不可以。']
      ], key: form + ':' + a + ',' + r
    })
  }

  /* 两个括号都填 1～9 的数，乘起来是 p 的填法 */
  function pairs(p) {
    var out = []
    for (var x = 1; x <= 9; x++) if (p % x === 0 && p / x <= 9) out.push([x, p / x])
    return out
  }
  function genJi(s) {
    var d = s.difficulty
    if (d === 'L1' || (d === 'L2' && U.rand() < 0.6)) {
      var p = d === 'L1' ? R(4, 20) : R(9, 81), ps = pairs(p)
      if (ps.length < 2) return null
      var low = ps.filter(function (x) { return x[0] <= x[1] }), same = ps.some(function (x) { return x[0] === x[1] })
      return mk('ji', {
        theme: 'all', stem: '（　）×（　）= ' + p + '，两个括号里都填 1～9 的数。2 × 3 和 3 × 2 这样换个位置的算两种，一共有几种填法？',
        ans: ps.length, unit: '种', label: '一共有', suffix: '种填法。', work: '想口诀', rows: 2,
        sol: [
          ['想一想', '哪几句口诀得 ' + p + '？从小的数开始，一个一个试，就不会漏。'],
          ['列一列', low.map(function (x) { return x[0] + ' × ' + x[1] + '（' + U.koujue(x[0], x[1]) + '）' }).join('，') + '。'],
          ['数一数', (same ? '两个数一样的那句只能写 1 种，别的' : '每一句') + '都能换个位置再写 1 种，一共 ' + ps.length + ' 种：' + ps.map(function (x) { return x.join(' × ') }).join('、') + '。']
        ], key: 'all:' + p
      })
    }
    /* 知道和与积，求较大的数 */
    var a = R(2, 9), b = R(2, 9)
    if (a >= b || (d === 'L2' && a * b > 40)) return null
    var try1 = pairs(a * b).filter(function (x) { return x[0] < x[1] })
    if (d === 'L3' && pairs(a * b).length < 3) return null
    return mk('ji', {
      theme: 'sp', stem: '两个不一样的数都比 10 小，乘起来是 ' + a * b + '，加起来是 ' + (a + b) + '。大的那个数是几？', ans: b, label: '大的那个数是', work: '想口诀',
      sol: [
        ['想一想', '先管「乘起来是 ' + a * b + '」，想口诀找出是哪两个数；再看哪一对加起来是 ' + (a + b) + '。'],
        ['列一列', try1.map(function (x) { return x[0] + ' × ' + x[1] + ' = ' + a * b + '，' + x[0] + ' + ' + x[1] + ' = ' + (x[0] + x[1]) + (x[1] === b ? ' ✓' : ' ✗') }).join('；') + '。'],
        ['找出来', '这两个数是 ' + a + ' 和 ' + b + '，大的是 ' + b + '。']
      ], key: 'sp:' + a + ',' + b
    })
  }

  /* ---------- 第三招：差一点的先补齐 ---------- */
  function genBu(s) {
    var d = s.difficulty, a = d === 'L1' ? R(3, 5) : d === 'L2' ? R(4, 9) : R(5, 9), n = d === 'L1' ? R(4, 5) : R(5, d === 'L2' ? 7 : 8)
    var up = U.rand() < 0.4
    /* odd：不一样的几个数和 a 差多少；入门 1 个差 1，提高 1 个差 1～2 或 2 个差 1，挑战 2～3 个 */
    var offs = d === 'L1' ? [1] : d === 'L2' ? U.pick([[1], [2], [1, 1]]) : U.pick([[1, 1], [1, 2], [1, 1, 1], [2, 2]])
    if (n > 9 || a - Math.max.apply(null, offs) < 1) return null
    var odd = offs.map(function (x) { return up ? a + x : a - x })
    var t = rep(a, n - offs.length)
    var at = d === 'L1' ? [U.rand() < 0.7 ? t.length : 0] : null
    if (at) t.splice(at[0], 0, odd[0])
    else { t = U.shuffled(t.concat(odd)); if (t[0] !== a && t[1] !== a) return null }
    var gap = offs.reduce(function (x, y) { return x + y }, 0), full = a * n, ans = up ? full + gap : full - gap
    var show = '「' + odd.join('」「') + '」'
    var sol = [
      ['想一想', '差不多都是 ' + a + '，只有' + show + '不一样。先把' + (odd.length > 1 ? '它们都' : '它') + '看成 ' + a + '，就是 ' + n + ' 个 ' + a + '。'],
      ['列算式', a + ' × ' + n + ' = ' + full + '。' + (up ? '少算了 ' : '多算了 ') + (offs.length > 1 ? offs.join(' + ') + ' = ' + gap : gap) + '，要' + (up ? '加回来' : '减掉') + '：' + full + (up ? ' + ' : ' − ') + gap + ' = ' + ans + '。']
    ]
    if (offs.length === 1) sol.push(['换个想法', (n - 1) + ' 个 ' + a + ' 再加 ' + odd[0] + '：' + a + ' × ' + (n - 1) + ' + ' + odd[0] + ' = ' + a * (n - 1) + ' + ' + odd[0] + ' = ' + ans + '，一样 ✓'])
    else sol.push(['验一验', '一个一个加：' + plus(t) + ' = ' + ans + ' ✓'])
    return mk('bu', {
      theme: up ? 'up' : 'down', stem: '用乘法来算：' + plus(t) + ' = ？', ans: ans, label: '结果是', work: '算一算', sol: sol, key: a + ',' + n + ',' + (up ? '+' : '-') + offs.join('') + (at ? ',' + at[0] : '')
    })
  }

  var TOPIC = {
    id: 'chengfa',
    no: '01',
    stage: 'L2A',
    name: '乘法的意义',
    lesson: {
      v2: true,
      type: 'method',
      title: '乘法的意义 · 方法讲解',
      goal: '几个一样的数相加，会写成乘法；会想口诀找出括号里的数；差一点点的先补齐再乘。',
      think: {
        q: '7 + 7 + 7 + 14 能只用一个乘法算出来吗？',
        a: '能。14 就是 7 + 7，所以一共是 5 个 7：7 × 5 = 35。'
      },
      sections: [
        {
          kind: 'hook',
          paras: [
            '每盘有 4 个桃子，一共 6 盘。要算有几个桃子，写成 4 + 4 + 4 + 4 + 4 + 4，好长！',
            '数学家想了个短的写法：4 × 6，读作「4 乘 6」，意思就是 6 个 4 加起来。'
          ],
          figHTML: plates(4, 6, 'fig-e2', 1.1)
        },
        {
          kind: 'move',
          name: '几个几，写成乘法',
          tip: '加的都是同一个数，就数一数有几个，写成乘法。',
          steps: ['看一看：加的是不是都是同一个数？是几？', '数一数：这个数有几个？', '写成「这个数 × 个数」，再想口诀。'],
          pitfall: '数的是「有几个 3」，不是有几个加号：3 + 3 + 3 + 3 + 3 有 5 个 3，加号只有 4 个。',
          figHTML: plates(3, 5, 'fig-e2', 1),
          variants: ['mean']
        },
        {
          kind: 'move',
          name: '想口诀，找另一个数',
          tip: '知道一个数和乘出来的得数，就想口诀找另一个数。',
          steps: ['看已经知道的那个数是几，想有它的口诀。', '正好相等：找得数一样的那一句。', '最大、最小能填几：找最靠近的那一句，再往旁边多试一个。'],
          pitfall: '（　）× 5 < 30，6 × 5 正好是 30，不比 30 小，所以最大只能填 5。',
          variants: ['kou', 'ji']
        },
        {
          kind: 'move',
          name: '差一点的先补齐',
          tip: '差不多都一样，就先全看成一样的，乘完再多退少补。',
          steps: ['找出大多数是几，把不一样的也看成它。', '几个几，先乘出来。', '多算了就减掉，少算了就加上。'],
          pitfall: '5 + 5 + 5 + 4 看成 4 个 5，多算了 1，要减 1，不是加 1。',
          figHTML: U.rowsSVG([['', 'ooooo', '5'], ['', 'ooooo', '5'], ['', 'ooooo', '5'], ['', 'ooood', '4']]),
          variants: ['bu']
        },
        {
          kind: 'pick',
          rows: [
            ['一样的数加了好几个', '几个几，写成乘法', ['mean']],
            ['（　）× 几，得数已经知道了', '想口诀，找另一个数', ['kou', 'ji']],
            ['加的数差不多，有一两个不一样', '差一点的先补齐', ['bu']]
          ]
        },
        { kind: 'chant', chant: '相同加数数一数，几个几来用乘法；缺数就把口诀想，差一点点先补它。' }
      ]
    },
    variants: [
      { id: 'mean', setting: 'vCfMean', label: '加法改乘法', idea: '加的都是同一个数，先看是几，再数有几个，写成「这个数 × 个数」。', lessonOk: function (q) { return q.theme === 'sum' }, gen: U.retry(genMean) },
      { id: 'kou', setting: 'vCfKou', label: '括号里填几', idea: '想有这个数的口诀：正好相等找得数一样的，最大最小就找最靠近的，再多试一个。', lessonOk: function (q) { return q.theme !== 'eq' }, gen: U.retry(genKou) },
      { id: 'ji', setting: 'vCfJi', label: '乘起来是几', idea: '把得数一样的口诀从小到大全找出来，再数有几种，或者挑出符合另一个条件的那一对。', gen: U.retry(genJi) },
      { id: 'bu', setting: 'vCfBu', label: '差一点的连加', idea: '先把不一样的那个看成和大家一样，乘出来，再把多算的减掉、少算的加上。', gen: U.retry(genBu) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '乘法的意义练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  TOPIC._test = { plates: plates, pairs: pairs }
  root.SumSum.aoshu.topics.chengfa = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
