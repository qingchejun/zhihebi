/**
 * 知识点「数位里的枚举」（二年级上 23，对照学而思秘籍 3 级第 1 讲例 1～4、6，第 7 讲例 2；拆题笔记 docs/l2/二上-23-数位里的枚举.md）。
 * method 三招：先定高位往下列（guan）；十位个位分开数（xie）；换一换、对称着写（dao）。答案全用枚举重数。
 * 独立自检 tools/check-aoshu-gen.js 的 checkShuwei。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('shuwei', v, o) }
  function range(a, b, f) { var o = []; for (var i = a; i <= b; i++) if (!f || f(i)) o.push(i); return o }
  function T(x) { return Math.floor(x / 10) }
  function O(x) { return x % 10 }
  function rowsOf(xs) { return xs.join('、') }

  function genGuan(s) {
    var d = s.difficulty, f = U.pick(d === 'L1' ? ['da', 'xiao', 'he'] : d === 'L2' ? ['cha', 'nei', 'da', 'xiao', 'he'] : ['cha', 'nei', 'san', 'san', 'he']), n, xs, stem, sol
    if (f === 'da') {
      n = R(2, 7); xs = range(10, 99, function (x) { return T(x) - O(x) === n })
      stem = '十位上的数字比个位大 ' + n + ' 的两位数，有几个？'
      sol = [['想一想', '先定个位，从 0 开始，十位就是个位加 ' + n + '。'], ['一个一个列', rowsOf(xs) + '。十位最大是 9，再往后就没有了。'], ['数一数', '一共 ' + xs.length + ' 个。'], ['小心陷阱', '个位可以是 0，别漏了 ' + xs[0] + '。']]
    } else if (f === 'xiao') {
      n = R(2, 7); xs = range(10, 99, function (x) { return O(x) - T(x) === n })
      stem = '个位上的数字比十位大 ' + n + ' 的两位数，有几个？'
      sol = [['想一想', '先定十位，从 1 开始，个位就是十位加 ' + n + '。'], ['一个一个列', rowsOf(xs) + '。个位最大是 9，再往后就没有了。'], ['数一数', '一共 ' + xs.length + ' 个。'], ['小心陷阱', '十位不能是 0，要从 1 开始。']]
    } else if (f === 'he') {
      n = d === 'L1' ? R(3, 9) : R(8, 15); xs = range(10, 99, function (x) { return T(x) + O(x) === n })
      if (xs.length < 3) return null
      stem = '十位和个位上的数字加起来是 ' + n + ' 的两位数，有几个？'
      sol = [['想一想', '先定十位，个位就是 ' + n + ' 减十位。' + (n > 9 ? '个位最大是 9，所以十位最小是 ' + (n - 9) + '。' : '十位从 1 开始。')], ['一个一个列', rowsOf(xs) + '。'], ['数一数', '一共 ' + xs.length + ' 个。'], ['小心陷阱', n > 9 ? '十位太小，个位就不够用了。' : '个位可以是 0，别漏了 ' + n * 10 + '。']]
    } else if (f === 'cha') {
      n = R(2, 7); xs = range(10, 99, function (x) { return Math.abs(T(x) - O(x)) === n })
      var a = xs.filter(function (x) { return T(x) > O(x) }), b = xs.filter(function (x) { return T(x) < O(x) })
      stem = '十位和个位上的数字相差 ' + n + ' 的两位数，有几个？'
      sol = [['想一想', '「相差」没说谁大，两种都要列。'], ['十位大', rowsOf(a) + '，' + a.length + ' 个。'], ['个位大', rowsOf(b) + '，' + b.length + ' 个。'], ['算一算', a.length + ' + ' + b.length + ' = ' + xs.length + '（个）。'], ['小心陷阱', '两种的个数不一样，因为十位不能是 0。']]
    } else if (f === 'nei') {
      var N = R(3, d === 'L2' ? 6 : 9) * 10, big = U.rand() < 0.5
      xs = range(10, N, function (x) { return big ? T(x) > O(x) : T(x) < O(x) })
      if (xs.length > (d === 'L2' ? 20 : 40)) return null
      var g = []
      for (var t = 1; t <= N / 10; t++) { var z = xs.filter(function (x) { return T(x) === t }); if (z.length) g.push(z) }
      stem = '从 10 到 ' + N + ' 这些数里，' + (big ? '十位上的数字比个位大' : '个位上的数字比十位大') + '的有几个？'
      sol = [['想一想', '十位从 1 开始，一个十位列一行。'], ['分行列', g.map(function (z) { return '十位是 ' + T(z[0]) + '：' + (z.length > 1 ? z[0] + '～' + z[z.length - 1] : z[0]) + '，' + z.length + ' 个' }).join('；') + '。'], ['算一算', (g.length > 1 ? g.map(function (z) { return z.length }).join(' + ') + ' = ' : '') + xs.length + '（个）。'], ['小心陷阱', big ? N + ' 自己也要看一看，' + T(N) + ' 比 0 大，要算上。' : '十位和个位一样的（像 22）不算。']]
      return mk('guan', { theme: f, rows: 3, stem: stem, ans: xs.length, unit: '个', label: '有', suffix: '个。', work: '算一算', sol: sol, key: f + ':' + N + ',' + (big ? 1 : 0) })
    } else {
      /* 三位数：十位比百位大（小）a，个位比十位大（小）b */
      var p = U.pick([-5, -4, -3, -2, 2, 3, 4, 5]), q = U.pick([-5, -4, -3, -2, 2, 3, 4, 5])
      xs = range(100, 999, function (x) { var h = Math.floor(x / 100), m = T(x) % 10; return m - h === p && O(x) - m === q })
      if (xs.length < 1 || xs.length > 6) return null
      var one = xs.length === 1 && U.rand() < 0.7, w = function (v) { return (v > 0 ? '大 ' : '小 ') + Math.abs(v) }
      stem = '一个三位数，十位比百位' + w(p) + '，个位比十位' + w(q) + '。' + (one ? '这个三位数是几？' : '这样的三位数有几个？')
      var hs = range(1, 9).filter(function (h) { return h + p >= 0 && h + p <= 9 })
      sol = [['第 1 步', '先定百位。十位要在 0 到 9 里，百位只能是 ' + (hs.length > 1 ? hs[0] + ' 到 ' + hs[hs.length - 1] : hs[0]) + '。'], ['第 2 步', '再看个位：' + hs.map(function (h) { var o = h + p + q; return h + '' + (h + p) + (o >= 0 && o <= 9 ? o + ' 行' : '□ 不行') }).join('，') + '。'], ['第 3 步', one ? '只有 ' + xs[0] + '。' : rowsOf(xs) + '，一共 ' + xs.length + ' 个。']]
      return mk('guan', { theme: one ? 'san1' : 'san', rows: 3, stem: stem, ans: one ? xs[0] : xs.length, unit: one ? '' : '个', label: one ? '是' : '有', suffix: one ? '。' : '个。', work: '算一算', sol: sol, key: f + ':' + p + ',' + q + ',' + (one ? 1 : 0) })
    }
    return mk('guan', { theme: f, rows: f === 'cha' ? 3 : 2, stem: stem, ans: xs.length, unit: '个', label: '有', suffix: '个。', work: '算一算', sol: sol, key: f + ':' + n })
  }

  /* 写数字：a 到 b 写了几个数字 k */
  function cnt(a, b, k) {
    var o = { ge: [], shi: [], bai: [] }
    for (var x = a; x <= b; x++) { if (x % 10 === k) o.ge.push(x); if (x > 9 && Math.floor(x / 10) % 10 === k) o.shi.push(x); if (x > 99 && Math.floor(x / 100) === k) o.bai.push(x) }
    return o
  }
  function brief(xs) { return !xs.length ? '没有' : xs.length > 10 ? xs.slice(0, 3).join('、') + '……' + xs[xs.length - 1] : xs.join('、') }
  function genXie(s) {
    var d = s.difficulty, k, a, b, who = U.pick(['小明', '小红', '小刚', '小丽'])
    if (d === 'L3' && U.rand() < 0.35) { /* 一共写了几个数字 */
      b = R(12, 60); a = 1
      return mk('xie', {
        theme: 'gong', stem: who + '从 1 写到 ' + b + '，一共写了几个数字？（12 要写 1 和 2 两个数字）', ans: 9 + (b - 9) * 2, unit: '个', label: '一共写了', suffix: '个数字。',
        sol: [['第 1 步', '1 到 9 是一位数，每个写 1 个数字，9 个。'], ['第 2 步', '10 到 ' + b + ' 有 ' + b + ' − 9 = ' + (b - 9) + '（个）两位数，每个写 2 个数字：' + (b - 9) + ' + ' + (b - 9) + ' = ' + (b - 9) * 2 + '（个）。'], ['第 3 步', '9 + ' + (b - 9) * 2 + ' = ' + (9 + (b - 9) * 2) + '（个）。']], key: 'gong:' + b
      })
    }
    if (d === 'L1') { a = 1; b = R(2, 5) * 10; k = R(1, 9) } else if (d === 'L2') { a = 1; b = U.pick([60, 70, 80, 90, 99, 100]); k = R(1, 9) } else { a = U.pick([1, 10, 20, 30]); b = R(75, 130); k = R(0, 9) }
    var o = cnt(a, b, k), t = o.ge.length + o.shi.length + o.bai.length
    if (t < 3) return null
    return mk('xie', {
      theme: 'ji', rows: 2, stem: who + '从 ' + a + ' 写到 ' + b + '，一共写了几个数字「' + k + '」？', ans: t, unit: '个', label: '写了', suffix: '个「' + k + '」。', work: '分开数',
      sol: [
        ['个位', brief(o.ge) + '，' + o.ge.length + ' 个。'],
        ['十位', brief(o.shi) + '，' + o.shi.length + ' 个。'],
        o.bai.length && ['百位', brief(o.bai) + '，' + o.bai.length + ' 个。'],
        ['算一算', o.ge.length + ' + ' + o.shi.length + (o.bai.length ? ' + ' + o.bai.length : '') + ' = ' + t + '（个）。'],
        k && b >= k * 11 && ['小心陷阱', k * 11 + ' 里有两个「' + k + '」，个位数一次，十位再数一次，正好。']
      ].filter(Boolean), key: 'ji:' + a + ',' + b + ',' + k
    })
  }

  function genDao(s) {
    var d = s.difficulty, f = U.pick(d === 'L1' ? ['dui', 'zhao'] : d === 'L2' ? ['dui', 'hui', 'hui'] : ['hui', 'huihe', 'huihe', 'cha']), xs, n
    if (f === 'zhao') { /* 和是 11k，知道其中一个的十位 */
      var a = R(1, 8), b = R(a + 1, 9), S = 11 * (a + b)
      return mk('dao', {
        theme: f, stem: '把一个两位数的十位和个位换一换，得到另一个两位数。两个数加起来是 ' + S + '，其中一个数的十位是 ' + a + '。这个数是几？', ans: a * 10 + b, label: '是',
        sol: [['想一想', '像 ' + a + '□ 和 □' + a + ' 这样的一对，两个数字在个位加一次，在十位也加一次。'], ['第 1 步', S + ' 里有 ' + (a + b) + ' 个 11，两个数字加起来是 ' + (a + b) + '。'], ['第 2 步', (a + b) + ' − ' + a + ' = ' + b + '，这个数是 ' + (a * 10 + b) + '。'], ['验一验', (a * 10 + b) + ' + ' + (b * 10 + a) + ' = ' + S + '。']], key: f + ':' + a + ',' + b
      })
    }
    if (f === 'dui') {
      n = R(d === 'L1' ? 4 : 5, d === 'L1' ? 9 : 15)
      xs = range(1, 9).filter(function (x) { return n - x > x && n - x <= 9 }).map(function (x) { return x * 10 + n - x })
      if (xs.length < 2) return null
      return mk('dao', {
        theme: f, rows: 2, stem: '17 和 71 是一对，十位和个位正好换了一下。像这样的一对数，两个数加起来是 ' + n * 11 + ' 的，有几对？', ans: xs.length, unit: '对', label: '有', suffix: '对。', work: '算一算',
        sol: [['想一想', '17 + 71 = 88，1 + 7 = 8。两个数字加起来是几，和就是几个 11。'], ['第 1 步', n * 11 + ' 是 ' + n + ' 个 11，两个数字加起来是 ' + n + '。'], ['第 2 步', xs.map(function (x) { return x + ' 和 ' + (O(x) * 10 + T(x)) }).join('，') + '。'], ['数一数', '一共 ' + xs.length + ' 对。'], n % 2 === 0 ? ['小心陷阱', n * 11 / 2 + ' 换一换还是它自己，不算一对。'] : ['小心陷阱', '17 和 71、71 和 17 是同一对，只算一次。']], key: f + ':' + n
      })
    }
    function hw(x) { return x % 10 === Math.floor(x / 100) }
    if (f === 'cha') {
      var p = R(1, 7), q = R(p + 2, 9), D = 9 * (q - p)
      if (p + q > 14) return null
      return mk('dao', {
        theme: f, stem: '一个两位数，十位和个位加起来是 ' + (p + q) + '。把十位和个位换一换，得到的数比原来大 ' + D + '。原来的数是几？', ans: p * 10 + q, label: '是', rows: 2, work: '算一算',
        sol: [['第 1 步', '换了以后变大，说明原来十位小、个位大。'], ['第 2 步', '数字和是 ' + (p + q) + ' 的有：' + range(10, 99, function (x) { return T(x) < O(x) && T(x) + O(x) === p + q }).map(function (x) { return x + '（换成 ' + (O(x) * 10 + T(x)) + '，大 ' + 9 * (O(x) - T(x)) + '）' }).join('，') + '。'], ['第 3 步', '大 ' + D + ' 的是 ' + (p * 10 + q) + '。']], key: f + ':' + p + ',' + q
      })
    }
    var ex = '像 ' + U.pick([353, 727, 818, 464]) + ' 这样，从左往右读和从右往左读一样的数，叫回文数。'
    if (f === 'hui') {
      var a1 = R(1, 8) * 100, b1 = a1 + U.pick([0, 50, 100, 100, 200]) , half = U.rand() < 0.4 ? 0 : 1
      if (b1 > 900) return null
      if (half === 0) { a1 = R(1, 9) * 100; b1 = a1 + 99 }
      if (b1 <= a1) b1 = a1 + 50
      xs = range(a1, b1, hw)
      if (xs.length < 4) return null
      var h1 = Math.floor(a1 / 100), g = []
      for (var h = h1; h <= Math.floor(b1 / 100); h++) { var z = xs.filter(function (x) { return Math.floor(x / 100) === h }); if (z.length) g.push(z) }
      return mk('dao', {
        theme: f, rows: 2, stem: ex + '从 ' + a1 + ' 到 ' + b1 + '，有几个回文数？', ans: xs.length, unit: '个', label: '有', suffix: '个。', work: '算一算',
        sol: [['想一想', '个位要和百位一样，只有十位可以换。'], ['列一列', g.map(function (z) { return '百位是 ' + Math.floor(z[0] / 100) + '：' + brief(z) + '，' + z.length + ' 个' }).join('；') + '。'], ['数一数', g.length > 1 ? g.map(function (z) { return z.length }).join(' + ') + ' = ' + xs.length + '（个）。' : '一共 ' + xs.length + ' 个。'], ['小心陷阱', '十位可以是 0，也可以和两边一样，像 ' + h1 + '0' + h1 + ' 和 ' + h1 * 111 + '。']], key: f + ':' + a1 + ',' + b1
      })
    }
    n = R(5, 24)
    xs = range(100, 999, function (x) { return hw(x) && O(x) * 2 + T(x) % 10 === n })
    if (xs.length < 2) return null
    return mk('dao', {
      theme: f, rows: 2, stem: ex + '三个数字加起来是 ' + n + ' 的三位回文数，有几个？', ans: xs.length, unit: '个', label: '有', suffix: '个。', work: '算一算',
      sol: [['想一想', '个位和百位一样，先定两头，十位就是 ' + n + ' 减去两头。'], ['列一列', xs.map(function (x) { var e = O(x); return '两头是 ' + e + '：' + n + ' − ' + e + ' − ' + e + ' = ' + (n - 2 * e) + '，' + x }).join('；') + '。'], ['数一数', '一共 ' + xs.length + ' 个。'], ['小心陷阱', '百位不能是 0；十位要在 0 到 9 里。']], key: f + ':' + n
    })
  }

  var TOPIC = {
    id: 'shuwei',
    no: '23',
    stage: 'L2A',
    name: '数位里的枚举',
    lesson: {
      v2: true,
      type: 'method',
      title: '数位里的枚举 · 方法讲解',
      goal: '会按十位、个位的关系，从小到大一个不漏地列；会数一个数字写了几次；认识换一换的数和回文数。',
      think: {
        q: '从 1 写到 200，一共写了几个数字「1」？',
        a: '140 个。个位上 20 个（1、11……191）；十位上 20 个（10～19、110～119）；百位上 100 个（100～199）。20 + 20 + 100 = 140。'
      },
      sections: [
        {
          kind: 'hook',
          paras: ['十位比个位大 4 的两位数有几个？有人想到 73，又想到 95，再想到 51……想到哪写到哪，写完也不知道漏没漏。', '换个办法：个位从 0 开始，0、1、2、3……一个一个往上，十位跟着加 4，就一个也漏不掉。']
        },
        {
          kind: 'move',
          name: '先定一位，从小往大列',
          tip: '先定好一位，另一位跟着就定了。',
          steps: ['看清关系：谁比谁大？大几？还是只说相差几？', '先定的那一位从最小的开始：十位从 1 开始，个位可以从 0 开始。', '一个一个往上，超过 9 就停。'],
          pitfall: '「相差 2」没说谁大，十位大的、个位大的都要列。',
          figHTML: U.svgBox(150, 58, 'fig-e2', 1.15, [['十位', 4, 5, 6, 7, 8, 9], ['个位', 0, 1, 2, 3, 4, 5]].map(function (r, i) { return r.map(function (x, j) { return '<text x="' + (j ? 34 + j * 18 : 16) + '" y="' + (18 + i * 28) + '" font-size="13" text-anchor="middle">' + x + '</text>' }).join('') }).join('') + '<path d="M2 26H148M34 2V56" stroke="#000" stroke-width="1"/>'),
          variants: ['guan']
        },
        {
          kind: 'move',
          name: '十位个位分开数',
          tip: '问写了几个数字，先只看个位，再只看十位。',
          steps: ['只看个位：每 10 个数出现一次。', '只看十位：连着出现 10 个。', '加起来。'],
          pitfall: '像 99 有两个 9，要数两次；分开数就不会漏。',
          variants: ['xie']
        },
        {
          kind: 'move',
          name: '两头一起看',
          tip: '换一换的一对数、回文数，定了一头，另一头也定了。',
          steps: ['一对换一换的数，加起来是几个 11，两个数字的和就是几。', '回文数的百位和个位一样，先定两头。', '再让中间的十位从 0 数到 9。'],
          pitfall: '17 和 71 是一对，别数两次；55 换了还是自己，不算一对。',
          variants: ['dao']
        },
        {
          kind: 'pick',
          rows: [
            ['说了十位、个位谁比谁大几', '先定一位，从小往大列', ['guan']],
            ['从 1 写到 100，写了几个 9', '十位个位分开数', ['xie']],
            ['十位个位换一换，或者左右读一样', '两头一起看', ['dao']]
          ]
        },
        { kind: 'chant', chant: '先定一位往下排，十位从一个位零；数字几个分开数，两头一样想中间。' }
      ]
    },
    variants: [
      { id: 'guan', setting: 'vSwGuan', label: '十位和个位的关系', idea: '先定十位或个位，从最小的开始往上，另一位按关系算出来，超过 9 就停。', gen: U.retry(genGuan) },
      { id: 'xie', setting: 'vSwXie', label: '写了几个 9', idea: '先只看个位有几个，再只看十位有几个，最后加起来，两位都是的要算两次。', gen: U.retry(genXie) },
      { id: 'dao', setting: 'vSwDao', label: '换一换和回文数', idea: '十位个位换一换的两个数，和是几个 11，数字和就是几；回文数先定两头再换中间。', gen: U.retry(genDao) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '数位里的枚举练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.shuwei = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
