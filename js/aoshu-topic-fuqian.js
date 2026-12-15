/**
 * 知识点「付钱的方法：怎样最简便」（一年级下 26，对照学而思秘籍 2 级第 13 讲好方法 1～2，练习 1、2、4、5；拆题笔记 docs/xes-2ji/26-付钱怎样最简便.md）。
 * method，两招：
 *   第一招 元角分换算：1 元 = 10 角，元和元加、角和角加，满 10 角换 1 元（huan）。
 *   第二招 张数最少：从面额大的开始付，能用大的不用小的（shao：钱随便用；you：只有手里这些钱）。
 * 钱一律按「角」算（1 元 = 10 角），不出分。张数最少用程序算（每种面额都试），自检另写。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  /* 面额（角）和名字 */
  var DEN = [[500, '50 元', '张'], [200, '20 元', '张'], [100, '10 元', '张'], [50, '5 元', '张'], [10, '1 元', '张'], [5, '5 角', '枚'], [1, '1 角', '枚']]

  function retry(f, n) {
    return function (s) {
      for (var i = 0; i < (n || 300); i++) { var x = f(s); if (x) return x }
      return null
    }
  }
  function yuan(j) { var y = Math.floor(j / 10), a = j % 10; return (y ? y + ' 元' : '') + (a ? (y ? ' ' : '') + a + ' 角' : '') || '0 元' }
  function yuanAns(j) { return yuan(j).replace(/ /g, '') }
  /* 有限张数时最少几张：lim[i] 是第 i 种面额最多几张（Infinity 随便用），返回 [张数, 每种用几张] */
  function fewest(total, lim) {
    var best = null
    ;(function rec(i, rest, used, cnt) {
      if (best && cnt >= best[0]) return
      if (rest === 0) { best = [cnt, used.slice()]; return }
      if (i === DEN.length) return
      var v = DEN[i][0], mx = Math.min(Math.floor(rest / v), lim[i])
      for (var k = mx; k >= 0; k--) { used[i] = k; rec(i + 1, rest - k * v, used, cnt + k) }
      used[i] = 0
    })(0, total, DEN.map(function () { return 0 }), 0)
    return best
  }
  function usedTxt(used) { return used.map(function (k, i) { return k ? k + ' ' + DEN[i][2] + ' ' + DEN[i][1] : '' }).filter(Boolean).join('、') }

  /* ================= ① 元角换算、算钱数 ================= */
  function genHuan(s) {
    var d = s.difficulty || 'L1'
    var pool = d === 'L1' ? [3, 4, 5, 6] : d === 'L2' ? [2, 3, 4, 5, 6] : [0, 1, 2, 3, 4, 5]
    var kinds = U.shuffled(pool).slice(0, d === 'L1' ? 2 : 3).sort()
    var used = DEN.map(function () { return 0 })
    kinds.forEach(function (i) { used[i] = R(1, d === 'L1' ? 4 : 6) })
    var tot = used.reduce(function (s2, k, i) { return s2 + k * DEN[i][0] }, 0)
    var jiao = used.reduce(function (s2, k, i) { return s2 + (DEN[i][0] < 10 ? k * DEN[i][0] : 0) }, 0)
    if (d !== 'L1' && jiao < 10) return null
    var q = usedTxt(used) + '，一共是多少钱？'
    var sol = [
      { tag: '想一想', text: '元和元加，角和角加；满 10 角就换成 1 元。' },
      { tag: '算一算', text: used.map(function (k, i) { return k ? k + ' ' + DEN[i][2] + ' ' + DEN[i][1] + '是 ' + yuan(k * DEN[i][0]) : '' }).filter(Boolean).join('，') + '。' },
      { tag: '加起来', text: '一共 ' + yuan(tot) + (jiao >= 10 ? '（角加起来 ' + jiao + ' 角 = ' + yuan(jiao) + '）' : '') + '。' },
      { tag: '答', text: yuan(tot) + '。' }
    ]
    return { topic: 'fuqian', variant: 'huan', stem: q, answer: yuanAns(tot), unit: '', ansLabel: '答：', ansSuffix: '', ansFields: ['一共'], solution: sol, key: 'huan:' + used.join(',') }
  }

  /* ================= ② 张数最少（钱随便用） ================= */
  var GOODS = ['一本书', '一个书包', '一把尺子', '一盒彩笔', '一个娃娃', '一瓶果汁', '一个足球', '一支钢笔']
  function genShao(s) {
    var d = s.difficulty || 'L1'
    var price = d === 'L1' ? R(11, 99) : d === 'L2' ? R(60, 400) : R(150, 980)
    if (d === 'L1' && price % 10 === 0) return null
    var lim = DEN.map(function () { return Infinity })
    var b = fewest(price, lim)
    var g = U.pick(GOODS)
    var q = '买' + g + '要 ' + yuan(price) + '。用 50 元、20 元、10 元、5 元、1 元的纸币和 5 角、1 角的硬币付钱，不找钱，最少要付几张（枚）？'
    var sol = [
      { tag: '想一想', text: '张数越少越简便：从面额大的开始付，能用大的就不用小的。' },
      { tag: '付一付', text: yuan(price) + '：' + usedTxt(b[1]) + '。' },
      { tag: '数一数', text: b[1].filter(function (k) { return k }).join(' + ') + ' = ' + b[0] + '。' },
      { tag: '答', text: '最少 ' + b[0] + ' 张（枚）。' }
    ]
    return { topic: 'fuqian', variant: 'shao', stem: q, answer: b[0], unit: '张', ansLabel: '答：最少', ansSuffix: '张（枚）。', solution: sol, key: 'shao:' + price + ':all' }
  }

  /* ================= ③ 只有这些钱 ================= */
  function genYou(s) {
    var d = s.difficulty || 'L1'
    var lim = DEN.map(function () { return 0 })
    var kinds = d === 'L1' ? [2, 3, 4] : d === 'L2' ? [1, 2, 3, 4] : [0, 1, 2, 3, 4]
    kinds.forEach(function (i) { lim[i] = R(1, d === 'L3' ? 8 : 5) })
    var total = lim.reduce(function (s2, k, i) { return s2 + k * DEN[i][0] }, 0)
    var price = R(3, Math.floor(total / 10)) * 10
    var b = fewest(price, lim)
    if (!b) return null
    /* 要用上「大的不够、换小的」：最大面额不能直接付完 */
    var biggest = kinds[0]
    if (d !== 'L1' && b[1][biggest] === lim[biggest] && price - lim[biggest] * DEN[biggest][0] === 0) return null
    if (b[0] < 3) return null
    var has = lim.map(function (k, i) { return k ? k + ' ' + DEN[i][2] + ' ' + DEN[i][1] : '' }).filter(Boolean).join('、')
    var q = '小冬的妈妈有 ' + has + '。要买 ' + yuan(price) + '的东西，不找钱，最少要用几张？'
    var sol = [
      { tag: '想一想', text: '先用面额大的，大的不够或者多了，再用小一点的补上；只能用手里有的。' },
      { tag: '付一付', text: usedTxt(b[1]) + '，正好 ' + yuan(price) + '。' },
      { tag: '数一数', text: b[1].filter(function (k) { return k }).join(' + ') + ' = ' + b[0] + '。' },
      { tag: '答', text: '最少 ' + b[0] + ' 张。' }
    ]
    return { topic: 'fuqian', variant: 'you', stem: q, answer: b[0], unit: '张', ansLabel: '答：最少', ansSuffix: '张。', solution: sol, key: 'you:' + price + ':' + lim.join(',') }
  }

  var TOPIC = {
    id: 'fuqian',
    no: '26',
    stage: 'L1B',
    name: '付钱的方法：怎样最简便',
    lesson: {
      v2: true,
      type: 'method',
      think: { q: '小云有 1 张 50 元、4 张 20 元和 8 张 10 元。买一个 80 元的书包，不找钱，最少要用几张？', a: '3 张：1 张 50 元、1 张 20 元、1 张 10 元。' },
      title: '付钱的方法：怎样最简便 · 方法讲解',
      goal: '1 元 = 10 角。算钱：元和元加，角和角加，满 10 角换 1 元。付钱最简便就是张数最少：从面额大的开始付，能用大的不用小的；只有手里这些钱时，大的不够再用小的补。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '一瓶啤酒 6 元 5 角，三种付法：6 张 1 元和 5 枚 1 角；3 张 2 元、2 张 2 角和 1 枚 1 角；1 张 5 元、1 张 1 元和 1 枚 5 角。哪种最简便？',
            '数张数：11 张、6 张、3 张。张数最少的最简便：1 张 5 元、1 张 1 元、1 枚 5 角。'
          ]
        },
        {
          kind: 'move',
          name: '元角换算',
          tip: '1 元 = 10 角。元和元加，角和角加，角满 10 就换成 1 元。',
          steps: ['几张一样的先算：3 张 1 元是 3 元，2 张 5 角是 10 角。', '元加元，角加角。', '角满 10 角，换成 1 元加到元上。'],
          pitfall: '10 角 = 1 元，写答案时角不能是 10 以上的数。',
          variants: ['huan']
        },
        {
          kind: 'move',
          name: '从大面额付起',
          tip: '张数越少越简便：先用面额大的，大的付不了再用小的。',
          steps: ['看价钱里有几个 50 元、20 元、10 元……先付大的。', '剩下的再用小一点的面额。', '数一共用了几张。'],
          pitfall: '只有手里这些钱时，最大的可能不够，要用下一种补上，张数还是要最少。',
          variants: ['shao', 'you']
        },
        {
          kind: 'pick',
          rows: [
            ['几张钱一共多少', '元角换算', ['huan']],
            ['钱随便用，最少几张', '从大面额付起', ['shao']],
            ['只有手里这些钱', '从大面额付起', ['you']]
          ]
        },
        { kind: 'chant', chant: '一元等于十角钱，元加元来角加角；付钱简便张数少，先拿大的再拿小。' }
      ]
    },
    variants: [
      { id: 'huan', setting: 'vFqHuan', label: '元角换算', idea: '几张一样的先算，元加元、角加角，满 10 角换 1 元。', gen: retry(genHuan) },
      { id: 'shao', setting: 'vFqShao', label: '张数最少', idea: '从面额大的开始付，能用大的就不用小的，数一共几张。', gen: retry(genShao) },
      { id: 'you', setting: 'vFqYou', label: '只有这些钱', idea: '只能用手里有的：先用大的，不够或多了换小一点的补上，张数要最少。', gen: retry(genYou) }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '付钱怎样最简便练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    }
  }

  TOPIC._test = { fewest: fewest, DEN: DEN, yuan: yuan }
  root.SumSum.aoshu.topics.fuqian = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
