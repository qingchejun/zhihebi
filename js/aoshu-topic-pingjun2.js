/**
 * 知识点「平均数：变一变」（三年级上 16，对照学而思 5 级第 7 讲例 3、6、大白本第 4 讲；拆题笔记 docs/l3/三上-16-平均数：变一变.md）。
 * method 三招：多了一个数，看它给每人补了多少（jia）；改了一个数，看总数变了多少（gai）；前几个和后几个，重叠的算了两遍（die）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkPingjun2。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var ID = 'pingjun2'
  var P = root.SumSum.aoshu.topics.pingjun.tools
  function mk(v, th, o) { o.theme = th; o.key = th + ':' + o.key; return U.makeQ(ID, v, o) }

  function genJia(s) {
    var L = s.difficulty, th = U.pick(L === 'L1' ? ['ke', 'xin'] : L === 'L2' ? ['ke', 'yao', 'xin'] : ['jici', 'ai', 'yao']), n = R(3, L === 'L1' ? 5 : 8), a = R(75, 92), d = R(1, L === 'L1' ? 3 : 4), up = U.rand() < 0.5, b = up ? a + d : a - d, x = b * (n + 1) - a * n, w = up ? ' + ' : ' − '
    if (th === 'ke') {
      n = R(3, 5); x = b * (n + 1) - a * n; if (x > 100 || x < 50) return null
      return mk('jia', th, { stem: '小雨前 ' + n + ' 门功课的平均分是 ' + a + ' 分，加上英语后，平均分' + (up ? '提高' : '降低') + '了 ' + d + ' 分。英语考了多少分？', ans: x, label: '英语考了', suffix: '分。', sol: [['新的平均', a + w + d + ' = ' + b + '（分）。'], ['给每门补了多少', '英语自己是 ' + b + ' 分，还要' + (up ? '给' : '从') + '前面 ' + n + ' 门每门' + (up ? '补' : '拿') + ' ' + d + ' 分：' + d + ' × ' + n + ' = ' + d * n + '（分）。'], [up ? '多出来' : '少了', b + w + d * n + ' = ' + x + '（分）。'], ['验一验', a + ' × ' + n + ' + ' + x + ' = ' + (a * n + x) + '，' + (a * n + x) + ' ÷ ' + (n + 1) + ' = ' + b + '。']], key: [n, a, b].join() })
    }
    if (th === 'xin') { /* 来了一个数，问新的平均 */
      a = R(20, 60); x = a + (n + 1) * R(1, 4) * (up ? 1 : -1); if (x < 5) return null
      b = (a * n + x) / (n + 1); d = Math.abs(x - a)
      return mk('jia', th, { stem: '小组里 ' + n + ' 名同学平均每人跳绳 ' + a + ' 下，又来了 1 名同学，跳了 ' + x + ' 下。现在平均每人跳多少下？', ans: b, label: '现在平均每人跳', suffix: '下。', sol: [['比原来' + (up ? '多' : '少'), Math.max(a, x) + ' − ' + Math.min(a, x) + ' = ' + d + '（下）。'], ['分给每个人', '现在有 ' + (n + 1) + ' 人，' + d + ' ÷ ' + (n + 1) + ' = ' + d / (n + 1) + '（下）。'], ['新的平均', a + w + d / (n + 1) + ' = ' + b + '（下）。']], key: [n, a, x].join() })
    }
    if (th === 'yao') { /* 要让平均到几分，下一次至少考几分 */
      b = a + d; x = b * (n + 1) - a * n; if (x > 100) return null
      return mk('jia', th, { stem: '小刚前 ' + n + ' 次测验的平均分是 ' + a + ' 分。要让 ' + (n + 1) + ' 次的平均分正好是 ' + b + ' 分，第 ' + (n + 1) + ' 次要考多少分？', ans: x, label: '要考', suffix: '分。', sol: [['每次差多少', b + ' − ' + a + ' = ' + d + '（分），前面 ' + n + ' 次每次都差 ' + d + ' 分。'], ['一共要补', d + ' × ' + n + ' = ' + d * n + '（分）。'], ['算一算', '自己是 ' + b + ' 分，再多补 ' + d * n + ' 分：' + b + ' + ' + d * n + ' = ' + x + '（分）。']], key: [n, a, b].join() })
    }
    if (th === 'jici') { /* 这次考 x，平均从 a 到 b，这是第几次 */
      x = up ? R(94, 100) : R(60, 78); b = up ? a + d : a - d; var g = Math.abs(x - b)
      if (g % d || up && x <= b || !up && x >= b || g / d < 2 || g / d > 9) return null
      return mk('jia', th, { stem: '小刚前几次测验的平均分是 ' + a + ' 分，这次考了 ' + x + ' 分，平均分变成了 ' + b + ' 分。这次是第几次测验？', ans: g / d + 1, label: '这次是第', suffix: '次测验。', sol: [['每次变了多少', '平均分' + (up ? '涨' : '降') + '了 ' + d + ' 分，前面每次都' + (up ? '补上' : '拿走') + ' ' + d + ' 分。'], ['这次给出多少', '这次比新的平均' + (up ? '多 ' : '少 ') + Math.max(x, b) + ' − ' + Math.min(x, b) + ' = ' + g + '（分）。'], ['分给几次', g + ' ÷ ' + d + ' = ' + g / d + '（次），前面有 ' + g / d + ' 次。'], ['小心陷阱', '这次还要算上：' + g / d + ' + 1 = ' + (g / d + 1) + '。']], key: [a, x, b].join() })
    }
    /* ai：第五个人比五个人的平均矮 8 */
    n = R(4, 6); var avg = R(120, 150), k = R(1, 3) * n; b = up ? avg + k / n : avg - k / n; x = up ? b + k : b - k
    return mk('jia', th, { stem: n + ' 名同学的平均身高是 ' + avg + ' 厘米。又来了 1 名同学，比 ' + (n + 1) + ' 个人的平均身高' + (up ? '高 ' : '矮 ') + k + ' 厘米。这名同学高多少厘米？', ans: x, label: '这名同学高', suffix: '厘米。', sol: [['分给原来的人', '这 ' + k + ' 厘米，正好' + (up ? '补给' : '要从') + '原来的 ' + n + ' 个人' + (up ? '' : '那里拿') + '，每人 ' + k + ' ÷ ' + n + ' = ' + k / n + '（厘米）。'], ['新的平均', avg + w + k / n + ' = ' + b + '（厘米）。'], ['算一算', b + w + k + ' = ' + x + '（厘米）。']], key: [n, avg, k, up].join() })
  }

  function genGai(s) {
    var L = s.difficulty, n = R(4, L === 'L1' ? 6 : 10), a = R(40, 90), d = R(1, L === 'L1' ? 4 : 6), up = U.rand() < 0.5, x, y, b, th
    if (L === 'L3' && U.rand() < 0.5) { /* 两个数字看反了，平均差几，问有几个数 */
      var p = R(1, 9), q = R(1, 9), T = Math.abs(p - q) * 9; if (p === q) return null
      n = U.pick([3, 4, 5, 6, 7, 8, 9, 12].filter(function (z) { return T % z === 0 && T / z > 0 }))
      x = p * 10 + q; y = q * 10 + p
      return mk('gai', 'jige', { stem: '老师算几名同学的平均分，把其中一个 ' + x + ' 分看成了 ' + y + ' 分，算出来的平均分' + (y > x ? '多' : '少') + '了 ' + T / n + ' 分。一共有多少名同学？', ans: n, label: '一共有', suffix: '名同学。', sol: [['总分差多少', Math.max(x, y) + ' − ' + Math.min(x, y) + ' = ' + T + '（分）。'], ['有几份', '每人差 ' + T / n + ' 分，合起来差 ' + T + ' 分：' + T + ' ÷ ' + T / n + ' = ' + n + '（名）。']], key: [x, y, n].join() })
    }
    b = up ? a + d : a - d; var D = d * n, w = up ? ' + ' : ' − '
    if (L === 'L1') {
      x = R(20, 80); y = up ? x + D : x - D; if (y < 5) return null
      return mk('gai', 'xin', { stem: n + ' 个数的平均数是 ' + a + '。把其中一个数 ' + x + ' 改成 ' + y + '，平均数变成多少？', ans: b, label: '平均数变成', sol: [['总数变了多少', '总数' + (up ? '多' : '少') + '了 ' + Math.max(x, y) + ' − ' + Math.min(x, y) + ' = ' + D + '。'], ['分给每一份', D + ' ÷ ' + n + ' = ' + d + '。'], ['新的平均', a + w + d + ' = ' + b + '。']], key: [n, a, x, y].join() })
    }
    y = R(20, 99); x = up ? y - D : y + D; if (x < 5) return null
    if (L === 'L2') return mk('gai', 'yuan', { stem: n + ' 个数的平均数是 ' + a + '，把其中一个数改成 ' + y + ' 以后，平均数变成 ' + b + '。这个数原来是多少？', ans: x, label: '原来是', sol: [['每份变了多少', '平均数' + (up ? '多' : '少') + '了 ' + d + '。'], ['总数变了多少', d + ' × ' + n + ' = ' + D + '，总数' + (up ? '多' : '少') + '了 ' + D + '。'], ['倒回去', '这个数也' + (up ? '多' : '少') + '了 ' + D + '，原来是 ' + y + (up ? ' − ' : ' + ') + D + ' = ' + x + '。']], key: [n, a, b, y].join() })
    /* L3：看错一个数算出平均，问正确的平均 */
    return mk('gai', 'cuo', { stem: '小林算 ' + n + ' 个数的平均数，把其中的 ' + x + ' 错看成 ' + y + '，算出来是 ' + b + '。正确的平均数是多少？', ans: a, label: '正确的平均数是', sol: [['总数' + (up ? '多' : '少') + '算了', Math.max(x, y) + ' − ' + Math.min(x, y) + ' = ' + D + '。'], ['每份' + (up ? '多' : '少') + '算了', D + ' ÷ ' + n + ' = ' + d + '。'], ['改回来', b + (up ? ' − ' : ' + ') + d + ' = ' + a + '。']], key: [n, x, y, b].join() })
  }

  /* 一排小格：上面括一段，下面括一段 */
  function pai(n, p, q, t1, t2) {
    var W = 20, s = '', i
    function br(x1, x2, y, up, t) { var h = up ? -6 : 6; return '<path d="M' + x1 + ' ' + y + 'v' + h + 'H' + x2 + 'v' + (-h) + '" fill="none" stroke="#000" stroke-width="1.2"/><text x="' + (x1 + x2) / 2 + '" y="' + (up ? y - 9 : y + 18) + '" font-size="11" text-anchor="middle">' + t + '</text>' }
    for (i = 0; i < n; i++) s += '<rect x="' + (i * W + 2) + '" y="22" width="' + W + '" height="16" fill="' + (i >= n - q && i < p ? '#ddd' : '#fff') + '" stroke="#000" stroke-width="1.1"/><text x="' + (i * W + 12) + '" y="34" font-size="11" text-anchor="middle">' + (i + 1) + '</text>'
    s += br(3, p * W + 1, 20, true, t1) + br((n - q) * W + 3, n * W + 1, 40, false, t2)
    return U.svgBox(n * W + 4, 60, 'fig-e2', 1.25, s)
  }
  function genDie(s) {
    var L = s.difficulty, n, p, q, A, B, C, t
    for (t = 0; t < 400; t++) {
      if (L === 'L1') { /* 不重叠：前几个、后几个，求全部 */
        p = R(2, 5); q = R(2, 5); n = p + q; B = R(10, 40); C = B + R(-9, 9); A = (B * p + C * q) / n
        if (p === q || B === C || A % 1) continue
        return mk('die', 'he', { stem: n + ' 个数排成一排，前 ' + p + ' 个的平均数是 ' + B + '，后 ' + q + ' 个的平均数是 ' + C + '。这 ' + n + ' 个数的平均数是多少？', ans: A, label: '平均数是', sol: [['两段的总数', '前 ' + p + ' 个：' + B + ' × ' + p + ' = ' + B * p + '；后 ' + q + ' 个：' + C + ' × ' + q + ' = ' + C * q + '。'], ['小心陷阱', '两段个数不一样，不能把两个平均数加起来除以 2。'], ['合起来再分', (B * p) + ' + ' + (C * q) + ' = ' + (B * p + C * q) + '，' + (B * p + C * q) + ' ÷ ' + n + ' = ' + A + '。']], dia: pai(n, p, q, '平均 ' + B, '平均 ' + C), key: [p, B, q, C].join() })
      }
      n = R(5, 9); p = R(3, n - 1); q = n + 1 - p; if (q < 2) continue
      A = R(10, 60); B = A + R(-8, 8); C = A + R(-8, 8)
      var x = B * p + C * q - A * n, th = L === 'L2' ? 'zhong' : U.pick(['hou', 'quan'])
      if (x < 2 || x > A * 2 || B === C || B === A || C === A || q < 2) continue
      var s1 = '前 ' + p + ' 个：' + B + ' × ' + p + ' = ' + B * p, s2 = '后 ' + q + ' 个：' + C + ' × ' + q + ' = ' + C * q, s0 = '全部：' + A + ' × ' + n + ' = ' + A * n, key = [n, p, A, B, C].join()
      if (th === 'zhong') return mk('die', th, { stem: n + ' 个数排成一排，平均数是 ' + A + '。前 ' + p + ' 个的平均数是 ' + B + '，后 ' + q + ' 个的平均数是 ' + C + '。第 ' + p + ' 个数是多少？', ans: x, label: '第 ' + p + ' 个数是', sol: [['求三个总数', s0 + '；' + s1 + '；' + s2 + '。'], ['谁算了两遍', p + ' + ' + q + ' = ' + (p + q) + '，比 ' + n + ' 多 1，第 ' + p + ' 个数前后都算了一遍。'], ['多出来的就是它', B * p + ' + ' + C * q + ' − ' + A * n + ' = ' + x + '。']], dia: pai(n, p, q, '平均 ' + B, '平均 ' + C), key: key })
      if (th === 'hou') return mk('die', th, { stem: n + ' 个数排成一排，平均数是 ' + A + '。前 ' + p + ' 个的平均数是 ' + B + '，第 ' + p + ' 个数是 ' + x + '。后 ' + q + ' 个（从第 ' + p + ' 个数起）的平均数是多少？', ans: C, label: '后 ' + q + ' 个的平均数是', sol: [['求总数', s0 + '；' + s1 + '。'], ['后面的总数', '去掉前 ' + p + ' 个，再把第 ' + p + ' 个数加回来：' + A * n + ' − ' + B * p + ' + ' + x + ' = ' + C * q + '。'], ['再除以份数', C * q + ' ÷ ' + q + ' = ' + C + '。']], dia: pai(n, p, q, '平均 ' + B, '？'), key: key })
      return mk('die', th, { stem: n + ' 个数排成一排，前 ' + p + ' 个的平均数是 ' + B + '，后 ' + q + ' 个的平均数是 ' + C + '，第 ' + p + ' 个数是 ' + x + '。这 ' + n + ' 个数的平均数是多少？', ans: A, label: '平均数是', sol: [['两段的总数', s1 + '；' + s2 + '。'], ['去掉重叠', '第 ' + p + ' 个数算了两遍，减掉一遍：' + B * p + ' + ' + C * q + ' − ' + x + ' = ' + A * n + '。'], ['再除以份数', A * n + ' ÷ ' + n + ' = ' + A + '。']], dia: pai(n, p, q, '平均 ' + B, '平均 ' + C), key: key })
    }
    return null
  }

  var TOPIC = {
    id: ID,
    no: '16',
    stage: 'L3A',
    name: '平均数：变一变',
    lesson: {
      v2: true,
      type: 'method',
      title: '平均数变一变 · 方法讲解',
      goal: '多了一个数、改了一个数，都会看平均数怎么变；前一段和后一段重叠时，会找出算了两遍的那个。',
      think: { q: '5 个数的平均数是 20。每个数都加 3，平均数变成多少？只有一个数加 3 呢？只加 5 呢？', a: '每个都加 3，平均数是 23。只有一个数加 3，总数只多 3，分给 5 份分不出整数。只加 5，每份多 1，平均数是 21。' },
      sections: [
        { kind: 'hook', paras: ['三门功课平均 90 分，英语考了 98 分，平均分会变成几？', '英语比 90 多 8 分，拿出来给 4 门平分，每门多 2 分，平均就是 92 分。不用把四门都加起来。'], figHTML: P.tiao([['语文', 90], ['数学', 90], ['科学', 90], ['英语', 98]], 92, 76) },
        { kind: 'move', name: '多了一个数，看给每人补了多少', tip: '平均涨了 2 分，就是新来的给前面每人补了 2 分。', steps: ['先写出新的平均数。', '前面有几个，就补了几次，乘起来。', '新来的 = 新平均 + 补出去的（平均降了就减）。'], pitfall: '新来的自己也占一份，它先是新平均那么多，再往外补。', figHTML: P.tiao([['1', 90], ['2', 90], ['3', 90], ['新', 98]], 92, 76), variants: ['jia'] },
        { kind: 'move', name: '改了一个数，看总数变了多少', tip: '一个数多了 12，总数就多 12。', steps: ['改的数差多少，总数就差多少。', '总数差的 ÷ 份数 = 平均数差的。', '倒过来：平均数差的 × 份数 = 那个数差的。'], pitfall: '看错的数大了，平均数也算大了，改正要减，不是加。', figHTML: P.tiao([['1', 20], ['2', 20], ['3', 20], ['改', 32, '20 变 32']], 23), variants: ['gai'] },
        { kind: 'move', name: '前几个和后几个，重叠的算了两遍', tip: '个数加起来比一共的多 1，就有一个数算了两遍。', steps: ['分别求前一段、后一段、全部的总数。', '看哪个数前后都有。', '前 + 后 − 全部 = 重叠的那个数。'], pitfall: '没有重叠的时候，两段个数不同，也不能把两个平均数直接平均。', figHTML: pai(7, 4, 4, '前 4 个', '后 4 个'), variants: ['die'] },
        { kind: 'pick', rows: [['又考了一门、又来了一个人', '多了一个数，看给每人补了多少', ['jia']], ['看错一个数、改了一个数', '改了一个数，看总数变了多少', ['gai']], ['前几个平均、后几个平均', '前几个和后几个，重叠的算了两遍', ['die']]] },
        { kind: 'chant', chant: '多来一个往外补，改了一个看总数；前后两段加起来，减去全部见重复。' }
      ]
    },
    variants: [
      { id: 'jia', setting: 'vPj2Jia', label: '多了一个数', idea: '平均涨了几分，就是新来的给前面每个都补了几分，乘一乘就知道。', lessonOk: function (q) { return ['ke', 'jici'].indexOf(q.theme) >= 0 }, gen: U.retry(genJia) },
      { id: 'gai', setting: 'vPj2Gai', label: '改了一个数', idea: '只改一个数，它差多少总数就差多少，再平分到每一份上。', gen: U.retry(genGai) },
      { id: 'die', setting: 'vPj2Die', label: '前几个后几个', idea: '前一段总数加后一段总数，比全部多出来的就是算了两遍的那个。', gen: U.retry(genDie) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '平均数变一变 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics[ID] = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
