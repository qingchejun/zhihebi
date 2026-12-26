/**
 * 知识点「日历里的周期：跨月和跨年」（三年级上 25，对照学而思 5 级第 16 讲例 6、练 15～17；拆题笔记 docs/l3/三上-25-日历里的周期：跨月和跨年.md）。
 * method 三招：一个月一个月推，只看多出几天（yue）；过一年多 1 天，经过 2 月 29 日多 2 天（nian）；数天数，分三段（tian）。
 * 日子和星期都是真的。独立自检 tools/check-aoshu-gen.js 的 checkZhouqi3。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var ID = 'zhouqi3'
  var W = '日一二三四五六'
  function mk(v, th, o) { o.theme = th; o.key = th + ':' + o.key; return U.makeQ(ID, v, o) }
  function run(y) { return y % 4 === 0 }
  function days(y, m) { return m === 2 ? (run(y) ? 29 : 28) : /^(4|6|9|11)$/.test(m) ? 30 : 31 }
  function xq(i) { return '星期' + W[((i % 7) + 7) % 7] }
  /* 2021 年 1 月 1 日是星期五，一天一天数过去 */
  function week(y, m, d) {
    var n = 5, i
    for (i = 2021; i < y; i++) n += run(i) ? 366 : 365
    for (i = 1; i < m; i++) n += days(y, i)
    return (n + d - 1) % 7
  }
  function sum(A) { return A.reduce(function (a, b) { return a + b }, 0) }
  function chu(n) { return n < 7 ? '' : n + ' ÷ 7 = ' + Math.floor(n / 7) + (n % 7 ? '……' + n % 7 : '') + '，' }
  /* 从星期 w 往后（dir=1）、往前（-1）数 n 天那一步 */
  function shu(n, w, dir) {
    var r = n % 7
    return ['数星期', chu(n) + (r ? '从' + xq(w) + (dir > 0 ? '往后' : '往前') + '数 ' + r + ' 天，是' + xq(w + dir * r) + '。' : '正好是整星期，还是' + xq(w) + '。')]
  }

  function genYue(s) {
    var L = s.difficulty, y = R(2021, 2040), gap = L === 'L1' ? R(1, 2) : L === 'L2' ? R(2, 3) : R(4, 7), m1 = R(L === 'L3' ? 1 : 3, 12 - gap), m2 = m1 + gap, a = L === 'L1' ? U.pick([1, 5, 10, 15, 20]) : R(1, 28), b = L === 'L1' ? a : R(1, 28), dao = L !== 'L1' && U.rand() < 0.4, i, A = []
    if (L === 'L3' && m1 > 2 && U.rand() < 0.6) return null
    for (i = m1; i < m2; i++) A.push([i, days(y, i), days(y, i) - 28])
    var x = A.map(function (e) { return e[2] }), t = sum(x), n = t + b - a
    if (n <= 0 || n % 7 === 0 && U.rand() < 0.8) return null
    var w1 = week(y, m1, a), w2 = week(y, m2, b), er = m1 <= 2 && m2 > 2
    var P = m1 + ' 月 ' + a + ' 日', Q = m2 + ' 月 ' + b + ' 日'
    var tui = ['一个月一个月推', A.map(function (e) { return e[0] + ' 月 ' + e[1] + ' 天' + (e[2] ? '，多 ' + e[2] + ' 天' : '，正好 4 个星期') }).join('；') + '。']
    var he = ['一共多几天', '从 ' + P + '到 ' + m2 + ' 月 ' + a + ' 日，多 ' + (x.length > 1 ? x.join(' + ') + ' = ' + t + '（天）' : t + ' 天') + (b === a ? '。' : b > a ? '；再到 ' + b + ' 日，多 ' + b + ' − ' + a + ' = ' + (b - a) + '（天），一共 ' + t + ' + ' + (b - a) + ' = ' + n + '（天）。' : '；' + b + ' 日早 ' + a + ' − ' + b + ' = ' + (a - b) + '（天），只多 ' + t + ' − ' + (a - b) + ' = ' + n + '（天）。')]
    var sol = (er ? [['看 2 月', y + ' ÷ 4 ' + (run(y) ? '正好分完，是闰年，2 月 29 天。' : '有余数，是平年，2 月 28 天。')]] : []).concat([tui, he, dao ? shu(n, w2, -1) : shu(n, w1, 1)])
    return mk('yue', dao ? 'dao' : 'shun', { stem: y + ' 年 ' + (dao ? Q : P) + '是' + xq(dao ? w2 : w1) + '，这一年的 ' + (dao ? P : Q) + '是星期几？', ans: xq(dao ? w1 : w2), label: '是', suffix: '。', sol: sol, key: [y, m1, a, m2, b, dao ? 1 : 0].join() })
  }

  function genNian(s) {
    var L = s.difficulty, k = L === 'L1' ? 1 : L === 'L2' ? R(2, 4) : R(2, 7), y1 = R(2021, 2045), y2 = y1 + k, m = R(1, 12), d = R(1, 28), dao = L === 'L3' && R(0, 1), kua = L === 'L3' && !dao, i, F = [], n, m2 = m, extra = 0, B = []
    for (i = y1; i <= y2; i++) if (run(i) && (i > y1 || m <= 2) && (i < y2 || m > 2)) F.push(i)
    if (L === 'L1' && !F.length && U.rand() < 0.5) return null
    n = k + F.length
    if (kua) { m2 = m + R(1, 2); if (m < 3 || m2 > 12) return null; for (i = m; i < m2; i++) { B.push([i, days(y2, i)]); extra += days(y2, i) - 28 } }
    var w1 = week(y1, m, d), w2 = week(y2, m2, d), P = y1 + ' 年 ' + m + ' 月 ' + d + ' 日', Q = y2 + ' 年 ' + m2 + ' 月 ' + d + ' 日', T = y2 + ' 年 ' + m + ' 月 ' + d + ' 日'
    var sol = [['找 2 月 29 日', F.length ? '从 ' + P + '到 ' + T + '，经过了 ' + F.join(' 年、') + ' 年的 2 月 29 日。' : '从 ' + P + '到 ' + T + '，没有经过 2 月 29 日。'], ['一共多几天', (k > 1 ? k + ' 年，每年多 1 天，是 ' + k + ' 天' : '过 1 年多 1 天') + (F.length ? '；有 ' + F.length + ' 个 2 月 29 日，再多 ' + F.length + ' 天：' + k + ' + ' + F.length + ' = ' + n + '（天）' : '') + '。']]
    if (kua) sol.push(['再推几个月', B.map(function (e) { return e[0] + ' 月 ' + e[1] + ' 天，多 ' + (e[1] - 28) + ' 天' }).join('；') + '。一共多 ' + n + ' + ' + B.map(function (e) { return e[1] - 28 }).join(' + ') + ' = ' + (n + extra) + '（天）。'])
    sol.push(dao ? shu(n, w2, -1) : shu(n + extra, w1, 1))
    return mk('nian', dao ? 'dao' : kua ? 'kua' : 'shun', { stem: (dao ? Q : P) + '是' + xq(dao ? w2 : w1) + '，' + (dao ? P : Q) + '是星期几？', ans: xq(dao ? w1 : w2), label: '是', suffix: '。', sol: sol, key: [y1, y2, m, m2, d, dao ? 1 : 0].join() })
  }

  var JIE = [['元旦', 1, 1], ['妇女节', 3, 8], ['劳动节', 5, 1], ['儿童节', 6, 1], ['教师节', 9, 10], ['国庆节', 10, 1]]
  function genTian(s) {
    var L = s.difficulty, y = R(2022, 2040) /* 会往前退一年，week() 从 2021 年算起 */, J = U.pick(JIE), gap = L === 'L1' ? R(1, 2) : L === 'L2' ? R(2, 4) : R(3, 6), f = L === 'L1' ? 'dao' : U.pick(['dao', 'guo', L === 'L3' ? 'xing' : 'dao']), i, ym = [], T = [], n, a, b, m2, y2, Y1
    var m1 = f === 'guo' ? R(1, 12) : (J[1] - gap + 11) % 12 + 1, yy = f === 'guo' ? y : m1 > J[1] ? y - 1 : y
    if (f === 'guo') { a = R(3, 28); m2 = (m1 + gap - 1) % 12 + 1; y2 = m1 + gap > 12 ? y + 1 : y; b = R(2, 28) } else { a = R(2, 28); m2 = J[1]; b = J[2]; y2 = y }
    Y1 = yy
    if (L !== 'L3' && (m1 <= 2 || m2 > 2 && y2 !== Y1)) return null
    for (i = 1; i < gap; i++) { var mm = (m1 + i - 1) % 12 + 1, z = m1 + i > 12 ? Y1 + 1 : Y1; ym.push([mm, days(z, mm)]) }
    var left = days(Y1, m1) - a, er = [[Y1, m1]].concat(ym.map(function (e, j) { return [m1 + j + 1 > 12 ? Y1 + 1 : Y1, e[0]] })).filter(function (e) { return e[1] === 2 })[0]
    n = left + sum(ym.map(function (e) { return e[1] })) + b
    var S1 = Y1 + ' 年 ' + m1 + ' 月 ' + a + ' 日', run2 = er ? [['看 2 月', er[0] + ' ÷ 4 ' + (run(er[0]) ? '正好分完，是闰年，2 月 29 天。' : '有余数，是平年，2 月 28 天。')]] : []
    var same = y2 === Y1 ? '这一年' : '第二年'
    if (f === 'guo') {
      var rest = n - left, G = ['到 ' + m1 + ' 月最后一天，过了 ' + days(Y1, m1) + ' − ' + a + ' = ' + left + '（天），还剩 ' + n + ' − ' + left + ' = ' + rest + '（天）']
      ym.forEach(function (e) { G.push(e[0] + ' 月用掉 ' + e[1] + ' 天，还剩 ' + rest + ' − ' + e[1] + ' = ' + (rest - e[1]) + '（天）'); rest -= e[1] })
      return mk('tian', 'guo', { stem: '今天是 ' + S1 + '，再过 ' + n + ' 天是几月几日？', ans: m2 + ' 月 ' + b + ' 日', label: '是', suffix: '。', fields: [['是', 'wide']], sol: run2.concat([['一个月一个月用掉', G.join('；') + '。'], ['看是几日', '剩下 ' + b + ' 天在 ' + m2 + ' 月里，就是 ' + m2 + ' 月 ' + b + ' 日。']]), key: [Y1, m1, a, n].join() })
    }
    var seg = run2.concat([['第一段', m1 + ' 月还剩 ' + days(Y1, m1) + ' − ' + a + ' = ' + left + '（天）。']]).concat(ym.length ? [['第二段', '中间的整月：' + ym.map(function (e) { return e[0] + ' 月 ' + e[1] + ' 天' }).join('，') + '。']] : []).concat([[ym.length ? '第三段' : '第二段', m2 + ' 月要过 ' + b + ' 天。'], ['合起来', [left].concat(ym.map(function (e) { return e[1] }), [b]).join(' + ') + ' = ' + n + '（天）。']])
    if (f === 'xing') { var w = week(Y1, m1, a); return mk('tian', 'xing', { stem: '今天是 ' + S1 + '，' + xq(w) + '。' + same + '的' + J[0] + '（' + m2 + ' 月 ' + b + ' 日）是星期几？', ans: xq(w + n), label: '是', suffix: '。', sol: seg.concat([shu(n, w, 1)]), key: [Y1, m1, a, J[0]].join() }) }
    return mk('tian', 'dao', { stem: '今天是 ' + S1 + '。再过多少天，就是' + same + '的' + J[0] + '（' + m2 + ' 月 ' + b + ' 日）？', ans: n, label: '再过', suffix: '天。', sol: seg, key: [Y1, m1, a, J[0]].join() })
  }

  var TOPIC = {
    id: ID,
    no: '25',
    stage: 'L3A',
    name: '日历里的周期：跨月和跨年',
    lesson: {
      v2: true,
      type: 'method',
      title: '跨月和跨年 · 方法讲解',
      goal: '知道每个月有几天、哪年是闰年，会算跨月、跨年以后是星期几。',
      think: { q: '2027 年是平年，1 月 1 日是星期五。这一年里，星期几最多？有多少个？', a: '星期五最多，53 个。365 天是 52 个星期多 1 天，多出来的是 12 月 31 日，也是星期五。' },
      sections: [
        { kind: 'hook', paras: ['「再过几天是星期几」学过：7 天一轮，看余数。', '3 月 1 日是星期一，5 月 1 日是星期几？隔了 61 天，不用真的数 61 天，看多出几天就行。'] },
        { kind: 'know', heading: '先认识', cards: [
          { title: '每个月几天', text: '1、3、5、7、8、10、12 月有 31 天；4、6、9、11 月有 30 天；2 月最特别，28 天或 29 天。' },
          { title: '平年和闰年', text: '2 月有 29 天的是闰年，全年 366 天；28 天的是平年，全年 365 天。' },
          { title: '怎么知道', text: '年份除以 4，正好分完就是闰年，像 2028。整百的年份要另外看，这里用不到。' }
        ] },
        { kind: 'move', name: '一个月一个月推，只看多出几天', tip: '4 个星期是 28 天，31 天就多 3 天，30 天多 2 天。', steps: ['从 3 月 1 日到 4 月 1 日，过的是 3 月，31 天，多 3 天。', '每个月多几天加起来；日子不同，再加上（减去）差几天。', '往后推就往后数，倒着推就往前数，够 7 天去掉。'], pitfall: '3 月 1 日到 5 月 1 日，过的是 3 月和 4 月，5 月还没过。', figHTML: U.rowsSVG([['31 天', '', '多 3 天'], ['30 天', '', '多 2 天'], ['29 天', '', '多 1 天'], ['28 天', '', '不多']]), variants: ['yue'] },
        { kind: 'move', name: '过一年多 1 天，经过 2 月 29 日多 2 天', tip: '365 ÷ 7 = 52……1，过一年，星期往后挪 1 天。', steps: ['先看过了几年，就多几天。', '找中间有几个 2 月 29 日，有几个就再多几天。', '加起来，再往后（往前）数。'], pitfall: '不是看哪年是闰年，要看有没有经过 2 月 29 日这一天：2028 年 5 月到 2029 年 5 月就没有经过。', variants: ['nian'] },
        { kind: 'move', name: '数天数，分三段', tip: '10 月 14 日到元旦：10 月剩的、11 月和 12 月、再加 1 天。', steps: ['第一段：这个月还剩几天，用这个月的天数减今天的日子。', '第二段：中间的整月，各有几天。', '第三段：最后那个月，到几日就是几天，三段加起来。'], pitfall: '「再过几天」今天不算，31 − 14 = 17 正好，不用再加 1。', variants: ['tian'] },
        { kind: 'pick', rows: [['同一年里，几月几日到几月几日', '一个月一个月推，只看多出几天', ['yue']], ['去年、明年、过了几年', '过一年多 1 天，经过 2 月 29 日多 2 天', ['nian']], ['再过几天、离过节还有几天', '数天数，分三段', ['tian']]] },
        { kind: 'chant', chant: '大月多三小月二，一年过去多一天；二月廿九要留意，往后往前别数反。' }
      ]
    },
    variants: [
      { id: 'yue', setting: 'vZq3Yue', label: '跨几个月', idea: '每个月只看比 28 天多几天，加起来，再从那天往后或者往前数。', lessonOk: function (q) { return q.theme === 'shun' }, gen: U.retry(genYue) },
      { id: 'nian', setting: 'vZq3Nian', label: '跨几年', idea: '过一年多 1 天，中间有几个 2 月 29 日，就再多几天。', lessonOk: function (q) { return q.theme === 'shun' || q.theme === 'kua' }, gen: U.retry(genNian) },
      { id: 'tian', setting: 'vZq3Tian', label: '还有几天', idea: '这个月剩下的、中间的整月、最后几天，三段加起来。', lessonOk: function (q) { return q.theme === 'dao' }, gen: U.retry(genTian) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '跨月和跨年 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics[ID] = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
