/**
 * 知识点「枚举法初步」（method 两招，2026-12-23 换新版讲解页）：把所有情况有顺序地一个一个列出来数——有序、不重、不漏。
 *   第一招 排好顺序：一组一组列（凑钱按大硬币的个数，摆两位数按十位）；
 *   第二招 不回头：两个两个配对（握手、比赛、选两样），每个只和后面的配。
 * 变式：①凑钱 ②摆两位数 ③两两配对（握手 / 比赛 / 打电话 / 选两样；key = shake:场景:个数）。
 * 解析里的「列一列」必须完整列出所有情况，行数与答案严格一致（自测校验）。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util

  /* 卷子上「列一列」的横格数：只按难度定，不看答案 */
  function listRows(s) { return s.difficulty === 'L1' ? 3 : 4 }

  /* 变式①凑钱：用 c 元和 1 元凑出 n 元，按 c 元个数从多到少列全 */
  function genPay(s) {
    var c = U.pick([2, 5])
    var n
    if (c === 2) {
      var R2 = { L1: [6, 9], L2: [8, 11], L3: [9, 13] }[s.difficulty] || [4, 7]
      n = U.randInt(R2[0], R2[1])
    } else {
      var R5 = { L1: [9, 14], L2: [11, 17], L3: [13, 20] }[s.difficulty] || [6, 12]
      n = U.randInt(R5[0], R5[1])
      if (n % 5 === 0 && U.rand() < 0.5) n += 1 // 别总是整凑
    }
    var kmax = Math.floor(n / c)
    if (kmax < 1) return null
    var answer = kmax + 1
    var rows = []
    for (var k = kmax; k >= 0; k--) {
      rows.push(c + ' 元 ' + k + ' 个 + 1 元 ' + (n - c * k) + ' 个')
    }
    return {
      topic: 'meiju',
      variant: 'pay',
      stem: '用 ' + c + ' 元和 1 元的硬币凑出 ' + n + ' 元，有几种不同的凑法？',
      answer: answer,
      unit: '种',
      ansLabel: '答：一共有',
      ansSuffix: '种凑法。',
      listRows: listRows(s),
      solution: [
        { tag: '想一想', text: '按 ' + c + ' 元硬币的个数，从最多开始一行一行往下列，才能一个不漏。' },
        { tag: '列一列', text: rows.join('；') + '。' },
        { tag: '数一数', text: '数一数，一共列了 ' + answer + ' 行，就是 ' + answer + ' 种。' },
        { tag: '验一验', text: c + ' 元的个数从 ' + kmax + ' 个一直数到 0 个，每种都列到了，不重不漏 ✓' },
        { tag: '答', text: '一共有 ' + answer + ' 种不同的凑法。' }
      ],
      key: 'pay:' + c + ':' + n
    }
  }

  /*
   * 变式②摆两位数：3~4 张互不相同的数字卡片，0 不能放十位。
   * 只出「3 张、不能重复用」的话答案永远是 6，背下来就行——
   * 所以混进带 0 的、4 张的、「卡片可以重复用」的，答案各不相同。
   */
  var DIGIT_CARDS = { L1: [3, 3], L2: [3, 4], L3: [4, 4] }

  function genDigit(s) {
    var R = DIGIT_CARDS[s.difficulty] || DIGIT_CARDS.L1
    var nCards = U.randInt(R[0], R[1])
    var withZero = U.rand() < 0.35
    var reuse = U.rand() < 0.35
    var ds = []
    var pool = [1, 2, 3, 4, 5, 6, 7, 8, 9]
    var take = withZero ? nCards - 1 : nCards
    for (var i = 0; i < take; i++) {
      ds.push(pool.splice(U.randInt(0, pool.length - 1), 1)[0])
    }
    if (withZero) ds.push(0)
    ds.sort(function (a, b) {
      return a - b
    })
    var tens = ds.filter(function (d) {
      return d !== 0
    })
    var perTen = reuse ? ds.length : ds.length - 1 // 可以重复用时，个位还能用十位那张数字
    var answer = tens.length * perTen
    var rows = tens.map(function (t) {
      var us = ds.filter(function (d) {
        return reuse || d !== t
      })
      return '十位是 ' + t + ' 时：' + us.map(function (u) {
        return String(t) + String(u)
      }).join('、')
    })
    var counting = tens.map(function () {
      return String(perTen)
    }).join(' + ') + ' = ' + answer + '（个）'
    return {
      topic: 'meiju',
      variant: 'digit',
      stem: '用数字卡片 ' + ds.join('、') + ' 摆两位数（' + (reuse ? '同一个数字可以重复用，比如 ' + tens[0] + tens[0] : '每张卡片只能用一次') + '），能摆出几个不同的两位数？',
      answer: answer,
      unit: '个',
      ansLabel: '答：能摆出',
      ansSuffix: '个不同的两位数。',
      listRows: listRows(s),
      solution: [
        {
          tag: '想一想',
          text: '按十位从小到大，一组一组地列。' + (reuse ? '数字可以重复用，个位也能和十位一样。' : '') +
            (withZero ? '注意：0 不能放在十位（0 开头就不是两位数了）。' : '')
        },
        { tag: '列一列', text: rows.join('；') + '。' },
        { tag: '数一数', text: '每个十位都能配 ' + perTen + ' 个个位：' + counting + '。' },
        { tag: '验一验', text: '十位按从小到大列的，每组里个位也没重复，不重不漏 ✓' },
        { tag: '答', text: '能摆出 ' + answer + ' 个不同的两位数。' }
      ],
      key: 'digit:' + ds.join(',') + (reuse ? ':r' : '')
    }
  }

  /*
   * 变式③两两配对：给每个编号 ①②③…，每个只和排在自己后面的配一次。
   * 握手、比赛、打电话、选两样是同一回事，换着场景出（只出握手的话每档才两道题）。
   */
  var FRUITS = ['苹果', '香蕉', '梨', '桃子', '橘子', '西瓜', '葡萄']
  var COLORS = ['红', '黄', '蓝', '绿', '紫', '黑', '白']
  var PAIRS = [
    { id: 'wo', q: function (n, m) { return '给 ' + n + ' 个小朋友编号 ' + m + '，每两个人都要握一次手。一共要握几次手？' }, u: '次', l: '一共要握', t: '次手。', v: '握手' },
    { id: 'sai', q: function (n, m) { return n + ' 个小朋友下棋，编号 ' + m + '，每两个人都要下一盘。一共要下几盘棋？' }, u: '盘', l: '一共要下', t: '盘棋。', v: '下棋' },
    { id: 'dian', q: function (n, m) { return n + ' 个好朋友编号 ' + m + '，每两个人都要通一次电话。一共要通几次电话？' }, u: '次', l: '一共要通', t: '次电话。', v: '通电话' },
    { id: 'guo', q: function (n) { return '有' + FRUITS.slice(0, n).join('、') + '这 ' + n + ' 种水果，要选 2 种不同的做果盘。一共有几种选法？' }, u: '种', l: '一共有', t: '种选法。', v: '搭配', names: FRUITS },
    { id: 'se', q: function (n) { return '有' + COLORS.slice(0, n).join('、') + '这 ' + n + ' 种颜色的彩笔各一支，要借走 2 支。一共有几种借法？' }, u: '种', l: '一共有', t: '种借法。', v: '搭配', names: COLORS }
  ]
  function genShake(s) {
    var R = { L1: [4, 5], L2: [5, 6], L3: [5, 7] }[s.difficulty] || [4, 5] // 3 个人握 3 次，一眼就看出来
    var n = U.randInt(R[0], R[1]), P = U.pick(PAIRS)
    var marks = '①②③④⑤⑥⑦'.slice(0, n)
    var answer = (n * (n - 1)) / 2
    var rows = []
    for (var i = 0; i < n - 1; i++) {
      var ps = []
      for (var j = i + 1; j < n; j++) ps.push(marks[i] + marks[j])
      rows.push(marks[i] + ' 和后面的配：' + ps.join('、'))
    }
    var chainParts = []
    for (var k = n - 1; k >= 1; k--) chainParts.push(k)
    var chain = chainParts.join(' + ') + ' = ' + answer
    return {
      topic: 'meiju',
      variant: 'shake',
      theme: P.id,
      stem: P.q(n, marks),
      answer: answer,
      unit: P.u,
      ansLabel: '答：' + P.l,
      ansSuffix: P.t,
      listRows: listRows(s),
      solution: [
        {
          tag: '想一想',
          text: (P.names ? '先编号：' + P.names.slice(0, n).map(function (x, i) { return marks[i] + x }).join('、') + '。' : '') +
            '①② 和 ②① 是同一' + (P.names ? '种' : P.u) + '，不能算两' + P.u + '。所以不回头：每个只和「排在自己后面」的配。'
        },
        { tag: '列一列', text: rows.join('；') + '。' },
        { tag: '数一数', text: '一行比一行少 1：' + chain + '（' + P.u + '）。' },
        { tag: '验一验', text: marks[n - 1] + ' 后面没有了，每一对都出现一次、也只出现一次，不重不漏 ✓' },
        { tag: '答', text: P.l + ' ' + answer + ' ' + P.t }
      ],
      key: 'shake:' + P.id + ':' + n
    }
  }

  /* ---------- 讲解页的小图 ---------- */
  function T(x, y, t, size, a) { return '<text x="' + x + '" y="' + y + '" font-size="' + size + '" text-anchor="' + (a || 'middle') + '">' + t + '</text>' }
  /* 三张卡片 */
  function cardsSVG(ds, style) {
    var W = ds.length * 26 + 4
    return '<svg style="' + style + '" viewBox="0 0 ' + W + ' 34" width="' + W * 1.6 + '" height="54">' + ds.map(function (d, i) {
      return '<rect x="' + (4 + i * 26) + '" y="3" width="21" height="28" rx="3" fill="#fff" stroke="#000" stroke-width="1.2"/>' + T(14.5 + i * 26, 23, d, 16)
    }).join('') + '</svg>'
  }
  /* 按十位一组一组列 */
  function groupSVG(ds, style) {
    var H = ds.length * 15 + 4, W = 44 + (ds.length - 1) * 24
    return '<svg style="' + style + '" viewBox="0 0 ' + W + ' ' + H + '" width="' + W * 1.6 + '" height="' + H * 1.6 + '">' + ds.map(function (t, i) {
      var y = 13 + i * 15
      return T(2, y, '十位 ' + t, 8, 'start') + '<path d="M34 ' + (y - 9) + 'v11" stroke="#000" stroke-width="0.9"/>' +
        ds.filter(function (u) { return u !== t }).map(function (u, j) { return T(50 + j * 24, y, String(t) + u, 11) }).join('')
    }).join('') + '</svg>'
  }
  /* n 个编号，每两个连一条线 */
  function pairSVG(n, style) {
    var P = [], s = '<svg style="' + style + '" viewBox="0 0 84 84" width="134" height="134">'
    for (var i = 0; i < n; i++) { var a = (i / n) * 2 * Math.PI - Math.PI / 2 - Math.PI / n; P.push([42 + 32 * Math.cos(a), 42 + 32 * Math.sin(a)]) }
    var dash = ['', '5 2.5', '1.5 2']
    for (i = 0; i < n; i++) for (var j = i + 1; j < n; j++) s += '<path d="M' + P[i].map(r1).join(' ') + 'L' + P[j].map(r1).join(' ') + '" stroke="#000" stroke-width="1.3"' + (dash[i % 3] ? ' stroke-dasharray="' + dash[i % 3] + '"' : '') + '/>'
    P.forEach(function (p, i) { s += '<circle cx="' + r1(p[0]) + '" cy="' + r1(p[1]) + '" r="7.5" fill="#fff" stroke="#000" stroke-width="1.2"/>' + T(r1(p[0]), r1(p[1] + 3.6), i + 1, 10) })
    return s + '</svg>'
  }
  function r1(v) { return +v.toFixed(1) }

  var MEIJU = {
    id: 'meiju',
    no: '49',
    stage: 'L1',
    name: '枚举法初步',
    lesson: {
      v2: true,
      type: 'method',
      title: '枚举法初步 · 方法讲解',
      goal: '会把所有情况有顺序地列出来，不重复、不漏掉：能分组的一组一组列，两个两个配对的不回头。',
      think: {
        q: '用 5 元、2 元和 1 元的硬币凑出 10 元（每种硬币都有很多个，可以不用），有几种不同的凑法？',
        a: '10 种。先按 5 元的个数分组：2 个 5 元，正好，1 种；1 个 5 元，还差 5 元，2 元可以用 2、1、0 个，3 种；0 个 5 元，2 元可以用 5、4、3、2、1、0 个，6 种。1 + 3 + 6 = 10。'
      },
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '用 1、2、3 三张卡片摆两位数，每张只用一次。小明随手摆：12、31、23、12……',
            '12 摆了两次，还有 13、21、32 没摆到。想到哪个写哪个，又会重复、又会漏掉。怎样列才放心？'
          ],
          figHTML: cardsSVG([1, 2, 3], 'height:15mm;width:auto')
        },
        {
          kind: 'move',
          name: '排好顺序',
          tip: '先定一个顺序，一组一组列；一组列完了，再列下一组。',
          steps: [
            '定顺序：摆两位数看十位，从小到大；凑钱看大的硬币，从最多到 0 个。',
            '一组一组往下列，写整齐，一行一行对着看。',
            '列到头就停，数一数一共有几个。'
          ],
          pitfall: '0 不能放在十位；凑钱时大硬币用 0 个（全用 1 元）也是一种，别漏掉。',
          figHTML: groupSVG([1, 2, 3], 'height:20mm;width:auto'),
          variants: ['digit', 'pay']
        },
        {
          kind: 'move',
          name: '不回头',
          tip: '两个两个配对，①② 和 ②① 是同一对：每个只和后面的配，不回头。',
          steps: [
            '先编号：①②③④……',
            '① 和后面的每一个配，② 只和 ② 后面的配，一直到最后。',
            '一行比一行少 1 个，全加起来：4 个人就是 3 + 2 + 1 = 6。'
          ],
          pitfall: '摆两位数时 12 和 21 是两个数，都要；握手时 ①② 和 ②① 是同一次，只算一次。',
          figHTML: pairSVG(4, 'height:26mm;width:auto'),
          variants: ['shake']
        },
        {
          kind: 'pick',
          rows: [
            ['摆两位数、凑钱有几种凑法（能分组的）', '排好顺序', ['digit', 'pay']],
            ['每两个人一次、任选两样（①② 和 ②① 是同一个）', '不回头', ['shake']]
          ]
        },
        { kind: 'chant', chant: '定好顺序列一列，不重不漏数一数；两个两个来配对，只找后面不回头。' }
      ]
    },
    variants: [
      {
        id: 'pay',
        setting: 'vMjPay',
        label: '凑钱（几种凑法）',
        idea: '按大面值硬币的个数，从最多一直列到 0 个，每行配上够数的 1 元 —— 一行一种，数数列了几行就是几种。',
        gen: genPay
      },
      {
        id: 'digit',
        setting: 'vMjDigit',
        label: '摆两位数（能摆几个）',
        idea: '按十位上放哪张卡片分组，从小到大一组组列，剩下的卡片轮流放个位 —— 有 0 的话，0 不能放十位。',
        gen: genDigit
      },
      {
        id: 'shake',
        setting: 'vMjShake',
        label: '两两配对（握手、选两样）',
        idea: '先编号，每个只和排在自己后面的配一次，就不会重复：第一个配得最多，往后一个比一个少 1，全加起来。',
        lessonOk: function (q) { return q.theme === 'wo' },
        gen: genShake
      }
    ],
    generate: function (s) {
      return U.generateFrom(MEIJU.variants, s)
    },
    titleFor: function (s) {
      return '枚举法练习'
    }
  }

  MEIJU._test = { cardsSVG: cardsSVG, groupSVG: groupSVG, pairSVG: pairSVG }
  root.SumSum.aoshu.topics.meiju = MEIJU
  root.SumSum.aoshu.topicList.push(MEIJU)
})(typeof window !== 'undefined' ? window : globalThis)
