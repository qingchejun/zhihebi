/**
 * 知识点「数列找规律：翻倍和兔子数列」（二年级上 14，对照学而思秘籍 3 级第 13 讲例 2～6；拆题笔记 docs/l2/二上-14-数列翻倍和兔子数列.md）。
 * 一上「数列找规律」讲过等差、双重、加的数每次多几，这里不出。method 三招：
 *   变得特别快，想乘除（bei：× 几、÷ 几、× 几再加几）；前两个加起来（tu：兔子数列和同类、故事、只留个位）；自己乘自己（fang：平方数、平方数加减一点、三角形数表）。
 * 空的位置：最后、中间、最前（倒着想）。独立自检 tools/check-aoshu-gen.js 的 checkFanbei。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('fanbei', v, o) }
  function blank(t, at) { return t.map(function (x, i) { return i === at ? '（　）' : x }).join('、') }
  var ASK = '找规律，括号里填几？　'
  /* 空在哪儿：入门在最后，提高、挑战还会在中间、最前 */
  function place(s, n) { return s.difficulty === 'L1' ? n - 1 : U.pick([n - 1, n - 1, n - 2, 0]) }

  function genBei(s) {
    var d = s.difficulty, form = d === 'L1' ? U.pick(['x', 'x', 'c']) : d === 'L2' ? U.pick(['x', 'c']) : U.pick(['c', 'plus', 'plus']), k = d === 'L1' ? 2 : U.pick([2, 2, 3]), a, c = 0, t, i, n = d === 'L1' ? 5 : 6
    if (form === 'plus') { k = U.pick([2, 2, 3]); c = U.pick([1, 1, 2, -1]) ; n = 5 }
    if (k === 3) n = 5
    a = R(1, form === 'plus' ? 5 : 7); t = [a]
    for (i = 1; i < n; i++) t.push(t[i - 1] * k + c)
    if (t[n - 1] > (d === 'L1' ? 112 : 250) || t[1] <= t[0] || (k === 2 && a === 1 && d !== 'L1' && form === 'x')) return null
    if (form === 'c') t.reverse()
    var at = place(s, n), v = t[at], up = form !== 'c'
    if (form === 'plus' && at === 0) return null
    var law = form === 'plus' ? '每个数乘 ' + k + ' 再' + (c > 0 ? '加 ' + c : '减 ' + -c) + '，就是后一个' : up ? '每个数乘 ' + k + ' 就是后一个' : '每个数除以 ' + k + ' 就是后一个'
    /* 从 x 走到后一个数的算式 */
    function one(x) { var y = up ? x * k + c : x / k; return x + (up ? ' × ' : ' ÷ ') + k + (c > 0 ? ' + ' + c : c < 0 ? ' − ' + -c : '') + ' = ' + y }
    var eg = []
    for (i = 0; i < n - 1 && eg.length < 2; i++) if (i !== at && i + 1 !== at) eg.push(one(t[i]))
    var calc = at > 0 ? one(t[at - 1]) : t[1] + (up ? ' ÷ ' : ' × ') + k + ' = ' + v
    if (at > 0 && up && t[at - 1] > 9) calc += '。乘 ' + k + ' 可以写成 ' + split(t[at - 1], k)
    if (at > 0 && !up && v > 9) calc += '，因为 ' + split(v, k)
    if (!at && up && v > 9) calc += '，因为 ' + split(v, k)
    if (!at && !up && t[1] > 9) calc += '。可以写成 ' + split(t[1], k)
    return mk('bei', {
      theme: form, stem: ASK + blank(t, at), ans: v, label: '括号里填', work: '规律是',
      sol: [
        ['想一想', '加几、减几说不清，' + (up ? '后面变得越来越快，想一想乘。' : '前面少得多、后面少得少，想一想除。')],
        ['找规律', eg.join('，') + '。' + law + '。'],
        [at ? '算一算' : '倒着算', calc + '。']
      ], key: t.join(',') + '@' + at
    })
  }
  /* 两位数乘 2、3：写成连加 */
  function split(x, k) { var r = []; for (var i = 0; i < k; i++) r.push(x); return r.join(' + ') + ' = ' + x * k }

  function genTu(s) {
    var d = s.difficulty, form = d === 'L1' ? U.pick(['tu', 'tu', 'gu']) : d === 'L2' ? U.pick(['tu', 'tu', 'gu']) : U.pick(['tu', 'san', 'ge']), a, b, t, i, n
    if (form === 'gu') {
      /* 兔子生兔子：每月的对数 */
      n = d === 'L1' ? R(5, 7) : R(7, 9); t = [1, 1]
      for (i = 2; i < n; i++) t.push(t[i - 1] + t[i - 2])
      return mk('tu', {
        theme: form, stem: '一对小兔子，长到第 3 个月，开始每个月都生一对小兔子；小兔子长到第 3 个月，也开始每个月生一对。兔子一直不死，每个月的对数是 1、1、2、3、5……第 ' + n + ' 个月有几对？', ans: t[n - 1], unit: '对', label: '第 ' + n + ' 个月有', suffix: '对。', work: '往下写',
        sol: [['想一想', '这个月的兔子 = 上个月就有的 + 这个月新生的。新生的对数，正好是上上个月的对数。'], ['找规律', '所以前两个加起来，就是后一个：1 + 1 = 2，1 + 2 = 3，2 + 3 = 5。'], ['往下写', t.join('、') + '，第 ' + n + ' 个是 ' + t[n - 1] + '。']], key: 'gu:' + n
      })
    }
    if (form === 'ge') {
      /* 只留个位 */
      a = R(1, 9); b = R(1, 9); t = [a, b]; n = 9
      for (i = 2; i < n; i++) t.push((t[i - 1] + t[i - 2]) % 10)
      if (t.filter(function (x, j) { return j > 1 && j < 6 && t[j - 1] + t[j - 2] > 9 }).length < 2) return null
      return mk('tu', {
        theme: form, stem: ASK + blank(t, n - 1), ans: t[n - 1], label: '括号里填', work: '规律是',
        sol: [['想一想', '都是一位数，忽大忽小。把前两个加起来试试。'], ['找规律', '前两个加起来，只写个位：' + [2, 3, 4].map(function (j) { var z = t[j - 1] + t[j - 2]; return t[j - 2] + ' + ' + t[j - 1] + ' = ' + z + (z > 9 ? '，写 ' + t[j] : '') }).join('；') + '。'], ['算一算', t[n - 3] + ' + ' + t[n - 2] + ' = ' + (t[n - 3] + t[n - 2]) + (t[n - 3] + t[n - 2] > 9 ? '，只写个位 ' + t[n - 1] : '') + '。']], key: 'ge:' + t.join('')
      })
    }
    var m = form === 'san' ? 3 : 2
    t = m === 3 ? [R(1, 3), R(1, 4), R(1, 5)] : d === 'L1' ? [R(1, 3), R(1, 5)] : [R(1, 6), R(2, 9)]
    n = m === 3 ? 7 : d === 'L1' ? 6 : 7
    if (m === 2 && t[1] < t[0]) return null
    for (i = m; i < n; i++) { var z = 0; for (var j = 1; j <= m; j++) z += t[i - j]; t.push(z) }
    if (t[n - 1] > 150) return null
    var at = place(s, n)
    if (at === 0 && t[2] === t[1]) return null
    var fw = at >= m, cal = fw ? t.slice(at - m, at).join(' + ') + ' = ' + t[at] : t[m] + t.slice(1, m).map(function (x) { return ' − ' + x }).join('') + ' = ' + t[at]
    return mk('tu', {
      theme: form, stem: ASK + blank(t, at), ans: t[at], label: '括号里填', work: '规律是',
      sol: [
        ['想一想', '不是一样多地加，也不是乘。看看前面' + (m === 3 ? '三' : '两') + '个加起来是几。'],
        ['找规律', '前' + (m === 3 ? '三' : '两') + '个加起来，就是后一个：' + t.slice(at === n - 1 ? 0 : 1, m + (at === n - 1 ? 0 : 1)).join(' + ') + ' = ' + t[m + (at === n - 1 ? 0 : 1)] + '。'],
        [fw ? '算一算' : '倒着算', cal + '。']
      ], key: t.join(',') + '@' + at
    })
  }

  function genFang(s) {
    var d = s.difficulty, form = d === 'L1' ? 'fang' : d === 'L2' ? U.pick(['fang', 'jia']) : U.pick(['jia', 'biao', 'odd']), i, t = [], a, n, at
    if (form === 'biao') {
      var r = R(6, 12), c = R(1, r), e = r * (r - 1) / 2, sum = []
      for (i = 1; i < r; i++) sum.push(i)
      return mk('fang', {
        theme: form, stem: '把数排成三角形：第 1 行 1，第 2 行 2、3，第 3 行 4、5、6，第 4 行 7、8、9、10……第 ' + r + ' 行第 ' + c + ' 个数是几？', ans: e + c, label: '是', work: '先求前一行最后一个',
        sol: [
          ['想一想', '第几行就有几个数。每行最后一个数，正好是前面一共写了几个数：1、3、6、10……'],
          ['第 1 步', '前 ' + (r - 1) + ' 行一共有 ' + sum.join(' + ') + ' = ' + e + ' 个数，所以第 ' + (r - 1) + ' 行最后一个是 ' + e + '。'],
          ['第 2 步', '第 ' + r + ' 行从 ' + (e + 1) + ' 开始，第 ' + c + ' 个是 ' + e + ' + ' + c + ' = ' + (e + c) + '。']
        ], key: 'biao:' + r + ',' + c
      })
    }
    n = d === 'L1' ? R(5, 6) : 6
    var plus = form === 'jia' ? U.pick([1, 2, -1]) : 0, st = form === 'odd' ? 2 : 1
    a = form === 'fang' ? R(1, 5) : form === 'odd' ? R(1, 2) : plus < 0 ? 2 : 1
    if (form === 'odd') n = 4
    if (form === 'jia' && U.rand() < 0.5) a += R(0, 2)
    for (i = 0; i < n; i++) t.push((a + i * st) * (a + i * st) + plus)
    if (a + (n - 1) * st > 10) return null
    at = form === 'odd' || d === 'L1' ? n - 1 : U.pick([n - 1, n - 2, 1])
    var b = a + at * st, w = function (x) { return x + ' × ' + x + (plus > 0 ? ' + ' + plus : plus < 0 ? ' − ' + -plus : '') }, eg = [0, 1, 2, 3].filter(function (j) { return j !== at }).slice(0, 3)
    return mk('fang', {
      theme: form, stem: ASK + blank(t, at), ans: t[at], label: '括号里填', work: '规律是',
      sol: [
        ['想一想', plus ? '每个数' + (plus > 0 ? '减去 ' : '加上 ') + Math.abs(plus) + ' 看看，都是自己乘自己得来的。' : '想口诀：这些数都是两个一样的数乘出来的。'],
        ['找规律', eg.map(function (j) { return t[j] + ' = ' + w(a + j * st) }).join('，') + '。'],
        ['算一算', '括号里是 ' + w(b) + ' = ' + t[at] + '。'],
        ['换个看法', '相差的数是 ' + t.slice(1).map(function (x, j) { return x - t[j] }).join('、') + '，每次多 ' + (st === 2 ? 8 : 2) + '，也能算出来 ✓']
      ], key: t.join(',') + '@' + at
    })
  }

  function sq(n) {
    var s = '', x = 0
    for (var m = 1; m <= n; m++) { for (var i = 0; i < m; i++) for (var j = 0; j < m; j++) s += '<circle cx="' + (x + j * 9 + 5) + '" cy="' + ((n - m + i) * 9 + 5) + '" r="3.4" fill="#fff" stroke="#000" stroke-width="1.1"/>'; x += m * 9 + 10 }
    return U.svgBox(x, n * 9 + 2, 'fig-e1', 1.8, s)
  }

  var TOPIC = {
    id: 'fanbei',
    no: '14',
    stage: 'L2A',
    name: '数列找规律：翻倍和兔子数列',
    lesson: {
      v2: true,
      type: 'method',
      title: '翻倍和兔子数列 · 方法讲解',
      goal: '加几、减几说不清的数列，会想乘除，会看前两个加起来，还认得自己乘自己的数。',
      think: {
        q: '1、2、4、（　）括号里只能填 8 吗？',
        a: '不一定。每次乘 2，填 8；加的数是 1、2、3，填 7。只有三个数时规律可能不止一种，要多看几个数才能定下来。'
      },
      sections: [
        {
          kind: 'hook',
          paras: ['一张纸对折 1 次是 2 层，对折 2 次是 4 层，3 次是 8 层，4 次是 16 层……', '2、4、8、16，加的数越来越大，加几说不清。它们之间藏着什么？'],
          figHTML: U.rowsSVG([['1 次', '(oo)'], ['2 次', '(oo)(oo)'], ['3 次', '(oo)(oo)(oo)(oo)']])
        },
        {
          kind: 'move',
          name: '变得特别快，想乘除',
          tip: '越变越快，多半是乘；越来越慢地变小，多半是除。',
          steps: ['看前两个数：后一个是前一个乘几？', '再用下一对数检查，都一样才算。', '乘完还差一点，看是不是再加几、减几。'],
          pitfall: '只看一对数不够，至少检查两对。',
          variants: ['bei']
        },
        {
          kind: 'move',
          name: '前两个加起来，就是后一个',
          tip: '不加一样多，也不乘，就试试前两个加起来。',
          steps: ['第 1 个 + 第 2 个，是不是第 3 个？', '第 2 个 + 第 3 个，是不是第 4 个？', '空在最前面，就倒过来减。'],
          pitfall: '都是一位数又忽大忽小，可能只写了个位：7 + 8 = 15，写 5。',
          variants: ['tu']
        },
        {
          kind: 'move',
          name: '自己乘自己',
          tip: '1、4、9、16、25……都是正方形数。',
          steps: ['想口诀：一一得一，二二得四，三三得九，四四十六……', '每个数都多 1 或少 1？先去掉，再看是不是。', '数排成三角形时，先看每行最后一个数。'],
          pitfall: '4 是 2 × 2，不是 4 × 4。先弄清是几乘几，再往下写。',
          figHTML: sq(4),
          variants: ['fang']
        },
        {
          kind: 'pick',
          rows: [
            ['越变越快，或者一半一半地少', '变得特别快，想乘除', ['bei']],
            ['加的数正好是前面的数', '前两个加起来，就是后一个', ['tu']],
            ['都是口诀里两个一样的数乘出来的', '自己乘自己', ['fang']]
          ]
        },
        { kind: 'chant', chant: '变得飞快想乘除，前两相加是兔子；一四九和十六，自己乘上它自己。' }
      ]
    },
    variants: [
      { id: 'bei', setting: 'vFbBei', label: '乘几、除以几', idea: '加几减几说不清、越变越快，就看后一个是前一个乘几或除以几，至少检查两对数。', gen: U.retry(genBei) },
      { id: 'tu', setting: 'vFbTu', label: '兔子数列', idea: '把挨着的前两个加起来，看是不是后一个；空在最前面就倒过来用减法。', lessonOk: function (q) { return q.theme === 'tu' }, gen: U.retry(genTu) },
      { id: 'fang', setting: 'vFbFang', label: '自己乘自己', idea: '想两个一样的数的口诀，一四九十六二十五；都多一点或少一点时先去掉再看。', lessonOk: function (q) { return q.theme !== 'biao' }, gen: U.retry(genFang) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '翻倍和兔子数列练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.fanbei = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
