/**
 * 知识点「数的拆分」（一年级下 24，对照学而思秘籍 2 级第 19 讲好方法 1～6；拆题笔记 docs/xes-2ji/24-数的拆分.md）。
 * 把一个数拆成几个（不是 0 的）数相加，不管顺序（2 + 3 和 3 + 2 算一种）。method，三招：
 *   第一招 从 1 开始按顺序拆：拆成几个数先定好，后面的数不比前面小，一个一个列，不重不漏（quan）。
 *   第二招 加条件：「不完全相同」去掉全一样的；「完全不相同」挑出每个数都不一样的（tiao）。
 *   第三招 分东西：一样的东西分成几堆、每堆至少几个，先每堆放好至少的，剩下的再拆（ying）。
 * 答案都把所有拆法列出来数，自检另写一套枚举。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt

  function retry(f, n) {
    return function (s) {
      for (var i = 0; i < (n || 300); i++) { var x = f(s); if (x) return x }
      return null
    }
  }
  /* n 拆成 k 个数（k 为 null 时 2 个及以上），每个 ≥ lo，不减 */
  function parts(n, k, lo) {
    var out = []
    ;(function rec(rest, min, cur) {
      if (rest === 0) { if (cur.length >= 2 && (k == null || cur.length === k)) out.push(cur.slice()); return }
      if (k != null && cur.length >= k) return
      for (var x = min; x <= rest; x++) { cur.push(x); rec(rest - x, x, cur); cur.pop() }
    })(n, lo || 1, [])
    return out
  }
  function show(n, ps) {
    /* 按拆成几个数分组 */
    var by = {}
    ps.forEach(function (p) { (by[p.length] = by[p.length] || []).push(p) })
    return Object.keys(by).map(function (k) { return '拆成 ' + k + ' 个：' + by[k].map(function (p) { return n + ' = ' + p.join(' + ') }).join('，') }).join('；')
  }
  function distinct(p) { return new Set(p).size === p.length }
  function allSame(p) { return p.every(function (x) { return x === p[0] }) }
  var LIST_ROWS = 4
  function mk(v, q, ans, sol, key) {
    sol = sol.concat([{ tag: '答', text: '一共有 ' + ans + ' 种。' }])
    return { topic: 'chaifen', variant: v, stem: q, listRows: LIST_ROWS, answer: ans, unit: '种', ansLabel: '答：一共有', ansSuffix: '种。', solution: sol, key: key }
  }

  /* ================= ① 从 1 开始按顺序拆 ================= */
  function genQuan(s) {
    var d = s.difficulty || 'L1'
    var n, k, ps, q
    if (d === 'L1') {
      if (U.rand() < 0.5) { n = R(6, 14); k = 2 } else { n = R(4, 5); k = null }
    } else if (d === 'L2') { n = R(5, 8); k = U.pick([null, 3, 3, 4]); if (k == null && n > 7) return null } else { n = R(7, 10); k = U.pick([null, 3, 4, 5]); if (k == null && n > 8) return null }
    ps = parts(n, k)
    if (ps.length < 2) return null
    q = '把 ' + n + ' 拆成' + (k ? ' ' + k + ' 个' : '几个') + '不是 0 的数相加（不管先后顺序，2 + 3 和 3 + 2 算一种），一共有多少种不同的拆法？'
    var sol = [
      { tag: '想一想', text: (k ? '拆成 ' + k + ' 个数' : '先拆成 2 个数，再拆成 3 个、4 个……') + '；每一种都从 1 开始，后面的数不比前面的小，一个一个往下列，就不会重复也不会漏。' },
      { tag: '列一列', text: show(n, ps) + '。' },
      { tag: '数一数', text: '一共 ' + ps.length + ' 种。' }
    ]
    return mk('quan', q, ps.length, sol, 'quan:' + n + ':' + (k || 'any') + ':1:all')
  }

  /* ================= ② 不完全相同 / 完全不相同 ================= */
  function genTiao(s) {
    var d = s.difficulty || 'L1'
    /* 入门档 2026-12-24 补题量：原来只有「拆成 3 个完全不相同」4 道 */
    var kind = d === 'L1' ? U.pick(['diff', 'diff', 'notsame']) : U.pick(['notsame', 'diff'])
    var n = kind === 'diff' ? (d === 'L1' ? R(8, 11) : d === 'L2' ? R(8, 12) : R(9, 14)) : (d === 'L2' ? R(5, 7) : R(6, 8))
    var k = kind === 'diff' ? (d === 'L3' ? U.pick([null, 3, 4]) : 3) : (d === 'L3' ? U.pick([null, 3]) : null)
    if (d === 'L1') {
      var c1 = U.pick(kind === 'diff' ? [[8, 3], [9, 3], [10, 3], [11, 3], [12, 3], [8, 2], [10, 2], [12, 2]] : [[4, null], [5, null], [6, 3], [9, 3]])
      n = c1[0]
      k = c1[1]
    }
    var all = parts(n, k)
    var keep = all.filter(function (p) { return kind === 'diff' ? distinct(p) : !allSame(p) })
    var drop = all.filter(function (p) { return keep.indexOf(p) < 0 })
    if (keep.length < 2 || !drop.length) return null
    var cond = kind === 'diff' ? '完全不相同（每个数都不一样）' : '不完全相同（不能每个数都一样）'
    var q = '把 ' + n + ' 拆成' + (k ? ' ' + k + ' 个' : '几个') + cond + '的数相加（不是 0，不管先后顺序），一共有多少种不同的拆法？'
    var sol = [
      { tag: '想一想', text: '先不管条件，按顺序全部列出来，再' + (kind === 'diff' ? '挑出每个数都不一样的（挑选法）' : '去掉每个数都一样的（排除法）') + '。' },
      { tag: '列一列', text: show(n, all) + '。' },
      { tag: kind === 'diff' ? '挑出来' : '去掉', text: (kind === 'diff' ? '有重复数的去掉：' + drop.map(function (p) { return p.join(' + ') }).join('，') + '；剩下 ' : '全一样的去掉：' + drop.map(function (p) { return p.join(' + ') }).join('，') + '；剩下 ') + keep.length + ' 种。' }
    ]
    return mk('tiao', q, keep.length, sol, 'tiao:' + n + ':' + (k || 'any') + ':1:' + kind)
  }

  /* ================= ③ 分东西：每份至少几个 ================= */
  var THING = [['皮球', '个', '篮子'], ['馒头', '个', '份'], ['羊', '只', '羊圈'], ['核桃', '颗', '堆'], ['羽毛球', '个', '组'], ['苹果', '个', '盘子']]
  function genYing(s) {
    var d = s.difficulty || 'L1'
    var th = U.pick(THING), k = d === 'L1' ? U.pick([2, 3]) : d === 'L2' ? 3 : U.pick([3, 4])
    var lo = d === 'L1' ? 1 : U.pick([1, 2])
    var dif = d === 'L3' || (d === 'L2' && U.rand() < 0.5)
    var n = R(k * lo + 2, k * lo + (d === 'L1' ? (k === 2 ? 9 : 5) : 9))
    var ps = parts(n, k, lo).filter(function (p) { return !dif || distinct(p) })
    if (ps.length < 2) return null
    var pile = th[2] === '份' || th[2] === '堆' || th[2] === '组'
    var one = pile ? '每' + th[2] : '每个' + th[2]
    var q = '把 ' + n + ' ' + th[1] + '一模一样的' + th[0] + (pile ? '分成 ' + k + ' ' + th[2] : '放进 ' + k + ' 个一模一样的' + th[2] + '里') + '，' + one + '至少 ' + lo + ' ' + th[1] + (dif ? '，而且' + one + '的个数都不一样' : '') + '。一共有多少种不同的分法？'
    var rest = n - k * lo
    var sol = [
      { tag: '想一想', text: '东西一样、' + th[2] + '也一样，只看数量，就是把 ' + n + ' 拆成 ' + k + ' 个数' + (lo > 1 ? '，每个数至少 ' + lo : '（每个至少 1，不能有 0）') + (dif ? '，而且都不一样' : '') + '。' },
      { tag: '列一列', text: (lo > 1 ? '每份先放 ' + lo + ' ' + th[1] + '，剩下 ' + rest + ' 再分；' : '') + '从小到大：' + ps.map(function (p) { return p.join(' + ') }).join('，') + '。' },
      { tag: '数一数', text: '一共 ' + ps.length + ' 种。' }
    ]
    return mk('ying', q, ps.length, sol, 'ying:' + n + ':' + k + ':' + lo + ':' + (dif ? 'diff' : 'all'))
  }

  var TOPIC = {
    id: 'chaifen',
    no: '24',
    stage: 'L1B',
    name: '数的拆分',
    lesson: {
      v2: true,
      type: 'method',
      think: { q: '把 11 颗一模一样的核桃分成 3 堆，每堆至少 2 颗，而且每堆的个数都不一样。有几种分法？', a: '2 种：2 + 3 + 6、2 + 4 + 5。每堆先放 2 颗，剩下 5 颗；再看三堆都不一样的。' },
      title: '数的拆分 · 方法讲解',
      goal: '把一个数拆成几个不是 0 的数相加，先后顺序不算（2 + 3 和 3 + 2 是一种）。拆成几个数先定好，从 1 开始、后面不比前面小，一个一个往下列，不重不漏；有条件就去掉或挑出来。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '7 个一样的皮球放进 3 个一样的篮子，每个篮子都要放。有几种放法？',
            '球一样、篮子一样，只看个数：7 拆成 3 个数，1 + 1 + 5、1 + 2 + 4、1 + 3 + 3、2 + 2 + 3，一共 4 种。'
          ]
        },
        {
          kind: 'move',
          name: '从 1 开始按顺序拆',
          tip: '拆成几个数先定好；第一个数从 1 开始，后面的数不比前面的小，一个一个往下列。',
          steps: ['先拆成 2 个数：1 + 4、2 + 3（后面比前面小了就停）。', '再拆成 3 个数：1 + 1 + 3、1 + 2 + 2。', '一直拆到全是 1，数一共几种。'],
          pitfall: '2 + 3 和 3 + 2 是同一种，后面不比前面小就不会重复。',
          variants: ['quan']
        },
        {
          kind: 'move',
          name: '加条件：去掉或挑出',
          tip: '「不完全相同」：全部列好，去掉每个数都一样的；「完全不相同」：只挑每个数都不一样的。',
          steps: ['先不管条件，全部按顺序列出来。', '不完全相同：划掉 2 + 2 + 2 这种全一样的。', '完全不相同：只留 1 + 2 + 3 这种没有重复的。'],
          pitfall: '「不完全相同」允许有两个一样（1 + 1 + 4 可以），只是不能全一样。',
          variants: ['tiao']
        },
        {
          kind: 'move',
          name: '分东西先放好至少的',
          tip: '一样的东西分成几堆，就是拆数；每堆至少几个，先每堆放好，剩下的再拆。',
          steps: ['看清拆几、拆成几个数、有什么要求。', '每堆至少 2 个：先每堆放 2 个，算剩下几个。', '按顺序列出来，数一数。'],
          pitfall: '「每堆都要有」就是不能有 0；堆、篮子一样，换个顺序不算新的分法。',
          variants: ['ying']
        },
        {
          kind: 'pick',
          rows: [
            ['拆成几个数相加，有多少种', '从 1 开始按顺序拆', ['quan']],
            ['不完全相同、完全不相同', '加条件：去掉或挑出', ['tiao']],
            ['一样的东西分成几堆', '分东西先放好至少的', ['ying']]
          ]
        },
        { kind: 'chant', chant: '拆数先看拆成几，从一开始往上排；后面不比前面小，不重不漏数清楚；条件不同去或挑，至少几个先放好。' }
      ]
    },
    variants: [
      { id: 'quan', setting: 'vCfQuan', label: '按顺序拆数', idea: '拆成几个数先定好，从 1 开始，后面不比前面小，一个一个往下列。', gen: retry(genQuan) },
      { id: 'tiao', setting: 'vCfTiao', label: '不完全相同 / 完全不同', idea: '先全部列出来，不完全相同就去掉全一样的，完全不同就挑出没有重复的。', gen: retry(genTiao) },
      { id: 'ying', setting: 'vCfYing', label: '分东西', idea: '一样的东西分成几堆就是拆数；每堆至少几个先放好，再按顺序列。', gen: retry(genYing) }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '数的拆分练习'
    }
  }

  TOPIC._test = { parts: parts }
  root.SumSum.aoshu.topics.chaifen = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
