/**
 * 知识点「化加为乘：找基准数」（二年级上 05，对照学而思秘籍 3 级第 11 讲例 5、4 级第 8 讲例 1、4、5、巅峰；拆题笔记 docs/l2/二上-05-化加为乘.md）。
 * 旧课「化加为乘」翻新，id 不变（「差一个的连加」并进二上 01）。method 三招：
 *   都看成一个数，多退少补（jizhun）；一多一少匀一匀（even）；中间的数 × 个数（lian：一串连着的数 sum、倒过来求最大最小 dao、少了一个数的金字塔 ta）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkHuajia（直接连加）。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('huajia', v, o) }
  function plus(t) { return t.join(' + ') }
  function sum(t) { return t.reduce(function (a, b) { return a + b }, 0) }
  /* n 个整十数：「30 × 5 = 150」，先算 3 × 5 */
  function tens(b, n) { return b % 10 === 0 && b > 10 ? n + ' 个 ' + b + '：' + b / 10 + ' × ' + n + ' = ' + (b / 10) * n + '，所以是 ' + b * n : b + ' × ' + n + ' = ' + b * n }

  function genJizhun(s) {
    var d = s.difficulty, b = d === 'L1' ? U.pick([10, 20]) : d === 'L2' ? R(3, 6) * 10 : R(5, 9) * 10, n = d === 'L1' ? R(3, 4) : d === 'L2' ? R(4, 5) : R(5, 6), w = d === 'L1' ? 2 : d === 'L2' ? 3 : 4
    var off = [], up = 0, dn = 0, i
    for (i = 0; i < n; i++) { var x = R(-w, w); off.push(x); if (x > 0) up += x; else dn -= x }
    if (up + dn < 3 || !up || (d !== 'L1' && (!dn || up === dn)) || off.filter(function (x) { return x === 0 }).length > 1) return null
    var t = off.map(function (x) { return b + x }), ans = sum(t), base = b * n
    var U1 = off.filter(function (x) { return x > 0 }), D1 = off.filter(function (x) { return x < 0 }).map(function (x) { return -x })
    var sol = [
      ['想一想', '这些数都和 ' + b + ' 差不多，先全看成 ' + b + '，一共 ' + n + ' 个。'],
      ['第 1 步', tens(b, n) + '。'],
      ['第 2 步', '比 ' + b + ' 多的：' + plus(U1) + (U1.length > 1 ? ' = ' + up : '') + '，要加上。' + (dn ? '比 ' + b + ' 少的：' + plus(D1) + (D1.length > 1 ? ' = ' + dn : '') + '，要减掉。' : '')],
      ['第 3 步', base + ' + ' + up + (dn ? ' − ' + dn : '') + ' = ' + ans + '。']
    ]
    return mk('jizhun', { stem: '巧算：' + plus(t) + ' = ？', ans: ans, label: '得数是', work: '看成几', sol: sol, key: t.join(',') })
  }

  function genEven(s) {
    var d = s.difficulty, a = d === 'L1' ? R(4, 7) : d === 'L2' ? R(5, 9) : R(6, 9), pairs = d === 'L1' ? 1 : d === 'L2' ? 2 : 3, same = d === 'L1' ? R(1, 2) : R(1, 3), off = [], i
    for (i = 0; i < pairs; i++) { var x = R(1, d === 'L1' ? 2 : d === 'L2' ? 3 : 4); if (a - x < 1) return null; off.push(x, -x) }
    for (i = 0; i < same; i++) off.push(0)
    if (off.length > 9) return null
    var n = off.length, t = U.shuffled(off).map(function (x) { return a + x }), ps = []
    if (d !== 'L1' && t[0] < t[1] && t[1] < t[2]) return null
    for (i = 0; i < pairs; i++) ps.push((a + off[2 * i]) + ' 给 ' + (a - off[2 * i]) + ' 搬 ' + off[2 * i])
    return mk('even', {
      stem: '匀一匀，用乘法来算：' + plus(t) + ' = ？', ans: a * n, label: '得数是', work: '匀成几',
      sol: [
        ['想一想', '大的给小的匀一点，看能不能都变成 ' + a + '。总数不会变。'],
        ['匀一匀', ps.join('，') + '，' + (pairs > 1 ? '每一对' : '两个') + '都变成 ' + a + '。'],
        ['列算式', '一共 ' + n + ' 个 ' + a + '：' + a + ' × ' + n + ' = ' + a * n + '。']
      ], key: a + ':' + t.join(',')
    })
  }

  function genLian(s) {
    var d = s.difficulty, form = d === 'L1' ? 'sum' : d === 'L2' ? U.pick(['sum', 'sum', 'dao']) : U.pick(['sum', 'dao', 'ta'])
    var i, t = []
    if (form === 'ta') {
      var top = R(6, 9), miss = R(2, top - 1), down = [], up = []
      for (i = 1; i <= top; i++) up.push(i)
      for (i = top - 1; i >= 1; i--) if (i !== miss) down.push(i)
      return mk('lian', {
        theme: form, stem: '巧算：' + plus(up.concat(down)) + ' = ？（仔细看，少了一个数）', ans: top * top - miss, label: '得数是', work: '算一算',
        sol: [
          ['想一想', '从 1 加到 ' + top + ' 再加回 1，要是一个不少，1 和 ' + (top - 1) + '、2 和 ' + (top - 2) + '……前面一个配后面一个，都凑成 ' + top + '，加上中间的 ' + top + '，一共 ' + top + ' 个 ' + top + '。'],
          ['第 1 步', '不少的时候是 ' + top + ' × ' + top + ' = ' + top * top + '。'],
          ['第 2 步', '往回加的时候少了 ' + miss + '，要减掉：' + top * top + ' − ' + miss + ' = ' + (top * top - miss) + '。']
        ], key: 'ta:' + top + ',' + miss
      })
    }
    var n = d === 'L1' ? U.pick([3, 5]) : d === 'L2' ? U.pick([5, 7]) : U.pick([5, 7, 9]), step = d === 'L1' ? 1 : U.pick([1, 2]), half = (n - 1) / 2, mid
    if (form === 'dao') { step = d === 'L2' ? 1 : step; mid = R(half * step + 1, 9) } else mid = d === 'L1' ? R(half + 1, 9) : d === 'L2' ? R(half * step + 1, 9) : U.pick([R(half * step + 1, 9), R(2, 5) * 10])
    if (mid <= half * step || mid - half * step < 1) return null
    for (i = -half; i <= half; i++) t.push(mid + i * step)
    var T = mid * n
    if (form === 'sum') {
      return mk('lian', {
        theme: form, stem: '巧算：' + plus(t) + ' = ？', ans: T, label: '得数是', work: '中间的数 × 个数',
        sol: [
          ['想一想', '这串数一个比一个多 ' + step + '，正中间是 ' + mid + '。前面少的，后面正好多，都能匀成 ' + mid + '。'],
          ['数一数', '一共有 ' + n + ' 个数。'],
          ['列算式', tens(mid, n) + '。'],
          ['验一验', '头尾配一对：' + t[0] + ' + ' + t[n - 1] + ' = ' + (t[0] + t[n - 1]) + '，正好是两个 ' + mid + ' ✓']
        ], key: 'sum:' + t[0] + ',' + step + ',' + n
      })
    }
    var big = U.rand() < 0.5, want = big ? t[n - 1] : t[0]
    var kind = step === 1 ? '连着的 ' + n + ' 个数（一个比一个多 1）' : n + ' 个数排成一排，一个比一个多 2，'
    return mk('lian', {
      theme: form, stem: kind + '加起来是 ' + T + '。最' + (big ? '大' : '小') + '的数是几？', ans: want, label: '最' + (big ? '大' : '小') + '的数是', work: '先求中间的数',
      sol: [
        ['想一想', n + ' 个数匀一匀，都变成中间的数，所以 ' + T + ' 就是 ' + n + ' 个中间的数。'],
        ['第 1 步', '中间的数：' + T + ' ÷ ' + n + ' = ' + mid + '。'],
        ['第 2 步', '中间的数' + (big ? '后' : '前') + '面还有 ' + half + ' 个，一个' + (big ? '多 ' : '少 ') + step + '，最' + (big ? '大是 ' + mid + ' + ' : '小是 ' + mid + ' − ') + half * step + ' = ' + want + '。'],
        ['验一验', plus(t) + ' = ' + T + ' ✓']
      ], key: 'dao:' + (big ? 'b' : 's') + T + ',' + n + ',' + step
    })
  }

  /* 高高低低的柱子，虚线是匀平以后的高度 */
  function bars(t, level) {
    var u = 7, W = 20, M = Math.max.apply(null, t), H = M * u + 18, s = ''
    t.forEach(function (v, i) {
      for (var j = 0; j < v; j++) s += '<rect x="' + (i * W + 5) + '" y="' + (H - 14 - (j + 1) * u) + '" width="13" height="' + u + '" fill="' + (j >= level ? '#bbb' : '#fff') + '" stroke="#000" stroke-width="0.9"/>'
      s += '<text x="' + (i * W + 11.5) + '" y="' + (H - 3) + '" font-size="10" text-anchor="middle">' + v + '</text>'
    })
    var y = H - 14 - level * u
    s += '<path d="M0 ' + y + 'H' + (t.length * W + 4) + '" stroke="#000" stroke-width="1.2" stroke-dasharray="4 2.5"/>'
    return U.svgBox(t.length * W + 6, H, 'fig-e2', 1.3, s)
  }

  var TOPIC = {
    id: 'huajia',
    no: '06',
    stage: 'L2A',
    name: '化加为乘：找基准数',
    lesson: {
      v2: true,
      type: 'method',
      title: '化加为乘 · 方法讲解',
      goal: '一串差不多大的数相加，先变成一样的数，再用乘法算。',
      think: {
        q: '1 + 3 + 5 + 7 + 9 + 11 + 13 + 15 等于几？',
        a: '64。没有正中间的数，就头尾配对：1 + 15 = 16，3 + 13 = 16……一共 4 对，16 + 16 + 16 + 16 = 64。也可以看成 8 个 8：8 × 8 = 64。'
      },
      sections: [
        {
          kind: 'hook',
          paras: ['跳绳比赛，5 个小朋友分别跳了 28、31、30、33、29 下。一共跳了多少下？', '一个一个加太麻烦。看一看，它们是不是都在 30 旁边？'],
          figHTML: U.rowsSVG([['28', '', '比 30 少 2'], ['31', '', '比 30 多 1'], ['30', '', '正好'], ['33', '', '比 30 多 3'], ['29', '', '比 30 少 1']])
        },
        {
          kind: 'move',
          name: '都看成一个数，多退少补',
          tip: '找一个大家都靠近的数，先全看成它。',
          steps: ['找基准数：大家都在哪个数旁边？最好是整十数。', '几个这样的数，先乘出来。', '比它多的加上，比它少的减掉。'],
          pitfall: '28 看成 30，多算了 2，最后要减 2；33 看成 30，少算了 3，最后要加 3。',
          variants: ['jizhun']
        },
        {
          kind: 'move',
          name: '匀一匀，变一样',
          tip: '一个多几、一个少几，搬一搬就一样了。',
          steps: ['找一对：一个多几，另一个正好少几。', '多的搬给少的，两个变成一样。', '都一样了，用乘法。'],
          pitfall: '匀的时候总数不变，不用再加再减。',
          figHTML: bars([6, 7, 9, 8, 5], 7),
          variants: ['even']
        },
        {
          kind: 'move',
          name: '中间的数 × 个数',
          tip: '一个比一个多一样多，正中间的数就是匀平以后的数。',
          steps: ['看一看：是不是一个比一个多一样多？', '找正中间的数，数一数一共几个数。', '中间的数 × 个数。'],
          pitfall: '数个数要一个一个点着数，别拿最后一个数当个数。',
          figHTML: bars([3, 4, 5, 6, 7], 5),
          variants: ['lian']
        },
        {
          kind: 'pick',
          rows: [
            ['都在一个整十数旁边', '都看成一个数，多退少补', ['jizhun']],
            ['有的多几，有的正好少几', '匀一匀，变一样', ['even']],
            ['一个比一个多一样多', '中间的数 × 个数', ['lian']]
          ]
        },
        { kind: 'chant', chant: '大家差不多，看成同一个；多了就退掉，少了就补过；排队的一串，中间乘几个。' }
      ]
    },
    variants: [
      { id: 'jizhun', setting: 'vHjJizhun', label: '都看成一个数', idea: '找一个大家都靠近的整十数，全看成它乘出来，再把多出来的加上、不够的减掉。', gen: U.retry(genJizhun) },
      { id: 'even', setting: 'vHjEven', label: '匀一匀变一样', idea: '一个多几、另一个正好少几，多的搬给少的，大家都变成同一个数，再用乘法。', gen: U.retry(genEven) },
      { id: 'lian', setting: 'vHjLian', label: '一串连着的数', idea: '一个比一个多一样多，正中间的数就是匀平以后的数，用中间的数乘一共几个数。', lessonOk: function (q) { return q.theme === 'sum' }, gen: U.retry(genLian) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '化加为乘练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  TOPIC._test = { bars: bars }
  root.SumSum.aoshu.topics.huajia = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
