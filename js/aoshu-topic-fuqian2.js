/**
 * 知识点「付钱的方法：有几种付法」（一年级下 27，对照学而思秘籍 2 级第 13 讲好方法 3～6，练习 6～15；拆题笔记 docs/xes-2ji/27-付钱有几种付法.md）。
 * 接「付钱的方法：怎样最简便」。method，三招：
 *   第一招 画表格有序列：先定面额大的用几张，从多到少，再定下一种，最后一种补齐（fa：付钱、贴邮票）。
 *   第二招 花光了买了什么：先找能凑成整数的几样，再试；或者假设全买，多出来的钱就是没买的（mai）。
 *   第三招 最多买几个：一个一个加，加到不够为止，剩下的就是找回的（zhao）。
 * 全部穷举：fa 数所有组合；mai 只有一种买法才出；zhao 直接算。key 带全部参数，自检另算。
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
  function yuan(j) { var y = Math.floor(j / 10), a = j % 10; return (y ? y + ' 元' : '') + (a ? (y ? ' ' : '') + a + ' 角' : '') || '0 元' }
  function yuanAns(j) { return yuan(j).replace(/ /g, '') }

  /* 所有组合：vals 面额（角），lims 每种最多几张，凑成 T，从大到小 */
  function combos(vals, lims, T) {
    var out = []
    ;(function rec(i, rest, cur) {
      if (i === vals.length) { if (rest === 0) out.push(cur.slice()); return }
      for (var k = Math.min(lims[i], Math.floor(rest / vals[i])); k >= 0; k--) { cur.push(k); rec(i + 1, rest - k * vals[i], cur); cur.pop() }
    })(0, T, [])
    return out
  }

  /* ================= ① 有几种付法 ================= */
  var MONEY = [[500, '50 元'], [200, '20 元'], [100, '10 元'], [50, '5 元'], [10, '1 元']]
  var STAMP = [[8, '8 角'], [6, '6 角'], [5, '5 角'], [2, '2 角'], [1, '1 角']]
  function genFa(s) {
    var d = s.difficulty || 'L1'
    var stamp = d !== 'L1' && U.rand() < 0.4
    var pool = stamp ? STAMP : MONEY
    var nk = d === 'L1' ? 2 : 3
    var idx = U.shuffled(pool.map(function (_, i) { return i })).slice(0, nk).sort()
    var vals = idx.map(function (i) { return pool[i][0] }), names = idx.map(function (i) { return pool[i][1] })
    var lims = vals.map(function () { return R(2, d === 'L3' ? 8 : 5) })
    var maxT = vals.reduce(function (s2, v, i) { return s2 + v * lims[i] }, 0)
    var unit = vals[vals.length - 1]
    var T = R(2, Math.floor(maxT / unit)) * unit
    if (!stamp && T % 10) return null
    var cs = combos(vals, lims, T)
    if (cs.length < 2 || cs.length > 8) return null
    if (cs.length === 2 && U.rand() < 0.6) return null
    var q
    if (stamp) q = '寄一封信要贴 ' + yuan(T) + '的邮票。手里有' + ' ' + names.map(function (n, i) { return lims[i] + ' 张 ' + n }).join('、') + '的邮票，正好贴够，一共有多少种贴法？'
    else q = '小燕带了' + ' ' + names.map(function (n, i) { return lims[i] + ' 张 ' + n }).join('、') + '的钱。买 ' + yuan(T) + '的东西，不找钱，一共有多少种付法？'
    var rows = cs.map(function (c, r) { return '第 ' + (r + 1) + ' 种：' + c.map(function (k, i) { return k ? k + ' 张 ' + names[i] : '' }).filter(Boolean).join('、') })
    var sol = [
      { tag: '想一想', text: '画表格有序列：先定' + names[0] + '用几张（从多到少），再定' + names[1] + '，最后用' + names[names.length - 1] + '补齐；张数不能超过手里有的。' },
      { tag: '列一列', text: rows.join('；') + '。' },
      { tag: '答', text: '一共 ' + cs.length + ' 种。' }
    ]
    return { topic: 'fuqian2', variant: 'fa', stem: q, listRows: d === 'L1' ? 3 : 4, answer: cs.length, unit: '种', ansLabel: '答：一共有', ansSuffix: '种。', solution: sol, key: 'fa:' + vals.join(',') + ':' + lims.join(',') + ':' + T }
  }

  /* ================= ② 花光了买了什么 ================= */
  var FOOD = ['鸡腿', '热狗', '饮料', '糖葫芦', '薯条', '冰激凌', '面包', '酸奶']
  function genMai(s) {
    var d = s.difficulty || 'L1'
    var n = d === 'L1' ? 4 : d === 'L2' ? 5 : 6
    var names = U.shuffled(FOOD).slice(0, n)
    var jiao = d === 'L3'
    var prices = names.map(function () { return jiao ? R(15, 120) * 1 : R(2, 12) * 10 })
    if (jiao) prices = prices.map(function (p) { return U.rand() < 0.5 ? Math.round(p / 10) * 10 : Math.round(p / 5) * 5 })
    if (new Set(prices).size !== n || prices.some(function (p) { return p <= 0 })) return null
    var k = d === 'L1' ? 2 : R(2, 3)
    var pick = U.shuffled(names.map(function (_, i) { return i })).slice(0, k).sort(function (a, b) { return a - b })
    var S = pick.reduce(function (s2, i) { return s2 + prices[i] }, 0)
    /* 每种最多买一份，所有子集里和为 S 的只有一个 */
    var hits = []
    for (var m = 1; m < 1 << n; m++) { var t = 0; for (var j = 0; j < n; j++) if (m >> j & 1) t += prices[j]; if (t === S) hits.push(m) }
    if (hits.length !== 1) return null
    var ans = pick.map(function (i) { return names[i] }).join('、')
    var tot = prices.reduce(function (a, b) { return a + b }, 0)
    var q = '牛牛和阿普一共有 ' + yuan(S) + '，去快餐店吃东西，正好把钱都花光了。店里有：' + names.map(function (x, i) { return x + ' ' + yuan(prices[i]) }).join('，') + '。每种最多买一份，他们买了哪几样？'
    var sol = [
      { tag: '想一想', text: '方法一凑数：找几样加起来正好 ' + yuan(S) + '（先凑整十、整元）；方法二排除：假设全买一共 ' + yuan(tot) + '，多出 ' + yuan(tot - S) + '，就是没买的那几样。' },
      { tag: '凑一凑', text: pick.map(function (i) { return names[i] + ' ' + yuan(prices[i]) }).join(' + ') + ' = ' + yuan(S) + '，别的几样怎么凑都不正好。' },
      { tag: '答', text: '买了' + ans + '。' }
    ]
    return { topic: 'fuqian2', variant: 'mai', stem: q, answer: ans, unit: '', ansLabel: '答：', ansSuffix: '', ansFields: [['买了', 'wide']], solution: sol, key: 'mai:' + prices.join(',') + ':' + S + ':' + pick.join('') }
  }

  /* ================= ③ 最多买几个，找回多少 ================= */
  var THING = [['签字笔', '支'], ['笔记本', '本'], ['冰激凌', '个'], ['橡皮', '块'], ['贴纸', '张']]
  function genZhao(s) {
    var d = s.difficulty || 'L1'
    var th = U.pick(THING)
    var p = d === 'L1' ? R(2, 9) * 10 : d === 'L2' ? R(12, 45) : R(25, 95)
    var m = d === 'L1' ? U.pick([100, 200]) : U.pick([100, 200, 500])
    var n = Math.floor(m / p), back = m - n * p
    if (n < 2 || n > 8 || back === 0 && d !== 'L1') return null
    var steps = [], acc = 0
    for (var i = 1; i <= n + 1; i++) { acc += p; steps.push(i + ' ' + th[1] + ' ' + yuan(acc)); if (acc > m) break }
    var q = '一' + th[1] + th[0] + ' ' + yuan(p) + '，拿 ' + yuan(m) + '最多可以买几' + th[1] + '？应该找回多少钱？'
    var sol = [
      { tag: '想一想', text: '一' + th[1] + '一' + th[1] + '往上加，加到超过 ' + yuan(m) + '就停，前一个就是最多能买的。' },
      { tag: '加一加', text: steps.join('，') + '（超过了）。' },
      { tag: '找回', text: yuan(m) + ' − ' + yuan(n * p) + ' = ' + yuan(back) + '。' },
      { tag: '答', text: '最多买 ' + n + ' ' + th[1] + '，找回 ' + yuan(back) + '。' }
    ]
    return { topic: 'fuqian2', variant: 'zhao', stem: q, answer: n + ' ' + yuanAns(back), unit: '', ansLabel: '答：', ansSuffix: '', ansFields: ['最多买几' + th[1], '找回'], solution: sol, key: 'zhao:' + p + ':' + m }
  }

  var TOPIC = {
    id: 'fuqian2',
    no: '27',
    stage: 'L1B',
    name: '付钱的方法：有几种付法',
    lesson: {
      v2: true,
      type: 'method',
      think: { q: '田田拿 50 元去超市，正好花光，买了下面哪几样？（每样最多一件）杯子 6 元 5 角、鞋 25 元、计算器 11 元、牙刷 7 元 5 角、台灯 35 元、笔 3 元 8 角。', a: '杯子、鞋、计算器、牙刷：6 元 5 角 + 7 元 5 角 = 14 元，14 + 25 + 11 = 50。台灯 35 元太贵、笔 3 元 8 角的 8 角凑不成整元，先排除。' },
      title: '付钱的方法：有几种付法 · 方法讲解',
      goal: '有几种付法：画表格，从面额大的开始，用几张从多到少，再定下一种，最后一种补齐，不重不漏。花光了买了什么：先凑整，或者假设全买再减。最多买几个：一个一个加到不够为止。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '书包 80 元，田田有 1 张 50 元、4 张 20 元、8 张 10 元，不找钱，有几种付法？',
            '先看 50 元：用 1 张，剩 30 元：1 张 20 元 + 1 张 10 元，或 3 张 10 元；不用 50 元：4 张 20 元，3 张 20 元 + 2 张 10 元……一行一行列，一共 7 种。'
          ]
        },
        {
          kind: 'move',
          name: '画表格有序列',
          tip: '先定面额最大的用几张（从多到少），再定下一种，最后一种补齐；张数不能超过手里有的。',
          steps: ['表头写面额，从大到小。', '第一列从最多张往下减，每一行算剩多少钱。', '剩下的用小面额补；补不上或张数不够的那行划掉。'],
          pitfall: '每一行都要正好凑够，补的时候别超过手里那种钱的张数。',
          variants: ['fa']
        },
        {
          kind: 'move',
          name: '花光了买了什么',
          tip: '凑数：先找能凑成整数的几样；排除：假设全买，比带的钱多出来多少，多出来的就是没买的。',
          steps: ['看价钱的特点：角能凑成整元的放一起。', '凑一凑，正好等于总钱数。', '或者全部加起来，减去总钱数，找哪几样正好是多出来的。'],
          pitfall: '每样最多买一份，同一样不能算两次。',
          variants: ['mai']
        },
        {
          kind: 'move',
          name: '最多买几个',
          tip: '一个一个往上加，加到超过带的钱就停；最后没超过的那个数就是最多能买的，剩下的钱找回。',
          steps: ['一个的价钱，两个的价钱，三个……', '超过了就停，退回上一个。', '带的钱 − 花的钱 = 找回的钱。'],
          pitfall: '正好等于带的钱也行，那就不用找钱。',
          variants: ['zhao']
        },
        {
          kind: 'pick',
          rows: [
            ['手里几种钱（邮票），有几种付法', '画表格有序列', ['fa']],
            ['钱正好花光，买了哪几样', '花光了买了什么', ['mai']],
            ['最多买几个，找回多少', '最多买几个', ['zhao']]
          ]
        },
        { kind: 'chant', chant: '几种付法画表格，大的先定从多到少；花光的钱凑整数，全买再减找没买；最多买几加到超，剩下的钱找回来。' }
      ]
    },
    variants: [
      { id: 'fa', setting: 'vFtFa', label: '有几种付法', idea: '画表格，先定大面额用几张（从多到少），再定下一种，最后一种补齐，张数不超过手里的。', gen: retry(genFa) },
      { id: 'mai', setting: 'vFtMai', label: '花光了买了什么', idea: '先凑整，几样加起来正好；或者全买再减，多出来的就是没买的。', gen: retry(genMai) },
      { id: 'zhao', setting: 'vFtZhao', label: '最多买几个', idea: '一个一个加到超过带的钱为止，退回一个；带的钱减花的钱是找回的。', gen: retry(genZhao) }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '有几种付法练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    }
  }

  TOPIC._test = { combos: combos }
  root.SumSum.aoshu.topics.fuqian2 = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
