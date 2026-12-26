/**
 * 知识点「找次品（进阶）」（二年级下 20，对照学而思秘籍 4 级第 19 讲例 4，练 8、10；拆题笔记 docs/l2/二下-20-找次品进阶.md）。
 * method 三招，接「找次品」：几号箱就取几盒，看差几克（hao）；只告诉称出来多重，先算应该多重（zong）；次品不止一箱，取 1、2、4、8 盒（bei）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkCipinjj。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('cipinjj', v, o) }
  var TH = [['糖', '盒', '箱'], ['饼干', '袋', '箱'], ['铁球', '个', '筐'], ['茶叶', '包', '箱']]
  /* 一排箱子，下面写取几盒 */
  function boxes(T, u, cls) { var s = ''; T.forEach(function (t, i) { var x = 2 + i * 30; s += '<rect class="xiang" x="' + x + '" y="2" width="25" height="19" fill="#fff" stroke="#000" stroke-width="1.3"/><text x="' + (x + 12.5) + '" y="15.5" font-size="11" text-anchor="middle">' + (i + 1) + '</text><text class="qu" x="' + (x + 12.5) + '" y="33" font-size="10" text-anchor="middle">' + t + ' ' + u + '</text>' }); return U.svgBox(T.length * 30 + 2, 37, cls || 'fig-e1', 1.5, s) }
  function sum(a) { return a.reduce(function (x, y) { return x + y }, 0) }
  function seq(n, f) { return Array.from({ length: n }, function (_, i) { return f(i) }) }
  function take(T, t) {
    if (T.length < 4) return '从' + T.map(function (n, i) { return '第 ' + (i + 1) + ' ' + t[2] + '取 ' + n + ' ' + t[1] }).join('，')
    return '从第 1 ' + t[2] + '取 ' + T[0] + ' ' + t[1] + '，第 2 ' + t[2] + '取 ' + T[1] + ' ' + t[1] + '……第 ' + T.length + ' ' + t[2] + '取 ' + T[T.length - 1] + ' ' + t[1]
  }
  function plus(T) { return T.length > 6 ? '1 + 2 + … + ' + T[T.length - 1] : T.join(' + ') }

  function genHao(s) {
    var d = s.difficulty, t = U.pick(TH), u = t[1], x = t[2], n = d === 'L1' ? R(3, 6) : d === 'L2' ? R(5, 10) : R(6, 12), e = U.pick(d === 'L1' ? [1, 2, 5, 10] : [2, 3, 4, 5, 10]), q = U.rand() < 0.6, k = R(1, n), f = U.pick(d === 'L1' ? ['hao', 'hao', 'dao', 'qu'] : d === 'L2' ? ['hao', 'dao', 'qu', 'ling'] : ['hao', 'ling', 'ling', 'qu0']), W = q ? '轻' : '重', w = q ? '少' : '多'
    var T = seq(n, function (i) { return i + 1 }), who = '有 ' + n + ' ' + x + t[0] + '，其中 1 ' + x + '全是次品，次品每' + u + '都比合格的' + W + ' ' + e + ' 克。', fig = n <= 8 ? boxes(T, u) : ''
    if (f === 'hao') return mk('hao', { theme: f + q, stem: who + take(T, t) + '，放在一起称一次，比全是合格品时' + w + '了 ' + k * e + ' 克。第几' + x + '是次品？', fig: fig, ans: k, label: '第', suffix: x + '是次品。', sol: [['想一想', '第几' + x + '取几' + u + '，次品取了几' + u + '，就是第几' + x + '。'], ['取了几' + u, '每' + u + W + ' ' + e + ' 克，一共' + w + ' ' + k * e + ' 克：' + k * e + ' ÷ ' + e + ' = ' + k + '（' + u + '）。'], ['所以', '取了 ' + k + ' ' + u + '的是第 ' + k + ' ' + x + '。']], key: f + ':' + [n, e, k, q] + t[0] })
    if (f === 'dao') return mk('hao', { theme: f + q, stem: who + take(T, t) + '，放在一起称一次。如果第 ' + k + ' ' + x + '是次品，称出来会比全是合格品时' + w + '几克？', fig: fig, ans: k * e, unit: '克', label: '会' + w, suffix: '克。', sol: [['取了几' + u, '第 ' + k + ' ' + x + '取了 ' + k + ' ' + u + '次品。'], ['列算式', '每' + u + W + ' ' + e + ' 克：' + e + ' × ' + k + ' = ' + k * e + '（克）。']], key: f + ':' + [n, e, k, q] + t[0] })
    if (f === 'qu' || f === 'qu0') { var z = f === 'qu0' ? n * (n - 1) / 2 : n * (n + 1) / 2; return mk('hao', { theme: f, stem: '有 ' + n + ' ' + x + t[0] + '，其中 1 ' + x + '全是次品，次品每' + u + '都轻 ' + e + ' 克。要只称一次就找出是哪一' + x + '，' + (f === 'qu0' ? '每' + x + '取的' + u + '数都不一样，可以有一' + x + '不取。最少一共要取几' + u + '？' : '第几' + x + '就取几' + u + '。一共要取几' + u + '？'), ans: z, unit: u, label: (f === 'qu0' ? '最少' : '一共') + '取', suffix: u + '。', sol: f === 'qu0' ? [['想一想', '有一' + x + '可以取 0 ' + u + '：称出来一点不少，就是这一' + x + '。'], ['列算式', '取 0、1、2……' + (n - 1) + ' ' + u + '：' + (n > 6 ? '1 + 2 + … + ' + (n - 1) : seq(n - 1, function (i) { return i + 1 }).join(' + ')) + ' = ' + z + '（' + u + '）。']] : [['列算式', plus(T) + ' = ' + z + '（' + u + '）。'], ['小窍门', '头尾配对：1 + ' + n + ' = ' + (n + 1) + '。']], key: f + ':' + n + e + t[0] }) }
    /* 第 1 箱不取 */
    var T0 = seq(n, function (i) { return i }); k = U.rand() < 0.25 ? 1 : R(2, n)
    return mk('hao', { theme: f + q, stem: who + '第 1 ' + x + '不取，第 2 ' + x + '取 1 ' + u + '，第 3 ' + x + '取 2 ' + u + '……第 ' + n + ' ' + x + '取 ' + (n - 1) + ' ' + u + '，放在一起称一次，' + (k === 1 ? '正好和全是合格品时一样重' : '比全是合格品时' + w + '了 ' + (k - 1) * e + ' 克') + '。第几' + x + '是次品？', fig: n <= 8 ? boxes(T0, u) : '', ans: k, label: '第', suffix: x + '是次品。', sol: k === 1 ? [['想一想', '取出来的全是合格品，次品就在没取的那' + x + '里。'], ['所以', '第 1 ' + x + '没取，第 1 ' + x + '是次品。']] : [['取了几' + u + '次品', (k - 1) * e + ' ÷ ' + e + ' = ' + (k - 1) + '（' + u + '）。'], ['是第几' + x, '取 ' + (k - 1) + ' ' + u + '的是第 ' + k + ' ' + x + '。'], ['小心陷阱', '第 1 ' + x + '没取，取的' + u + '数比' + x + '号少 1，别答成第 ' + (k - 1) + ' ' + x + '。']], key: f + ':' + [n, e, k, q] + t[0] })
  }

  function genZong(s) {
    var d = s.difficulty, t = U.pick(TH), u = t[1], x = t[2], n = d === 'L1' ? R(3, 5) : d === 'L2' ? R(4, 7) : R(5, 10), g = U.pick(d === 'L1' ? [10, 100] : [20, 50, 100, 200]), e = U.pick([1, 2, 5, 10].filter(function (v) { return v * 5 <= g })), k = R(1, n), both = d === 'L3' ? U.rand() < 0.6 : false, q = U.rand() < 0.5, T = seq(n, function (i) { return i + 1 }), z = sum(T), A = z * g, B = q ? A - k * e : A + k * e, f = both ? 'liang' : q ? 'qing' : 'zhong'
    return mk('zong', { theme: f, stem: '有 ' + n + ' ' + x + t[0] + '，合格的每' + u + '重 ' + g + ' 克。其中 1 ' + x + '全是次品，' + (both ? '次品每' + u + '不是轻 ' + e + ' 克，就是重 ' + e + ' 克' : '次品每' + u + '重 ' + (q ? g - e : g + e) + ' 克') + '。' + take(T, t) + '，放在一起称，一共重 ' + B + ' 克。第几' + x + '是次品？', fig: n <= 8 ? boxes(T, u) : '', ans: k, label: '第', suffix: x + '是次品。', sol: [['应该多重', '一共取 ' + plus(T) + ' = ' + z + '（' + u + '），全合格是 ' + g + ' × ' + z + ' = ' + A + '（克）。'], ['差几克', q ? A + ' − ' + B + ' = ' + k * e + '（克），少了' + (both ? '，次品是轻的' : '') + '。' : B + ' − ' + A + ' = ' + k * e + '（克），多了' + (both ? '，次品是重的' : '') + '。'], ['是第几' + x, '每' + u + '差 ' + e + ' 克：' + k * e + ' ÷ ' + e + ' = ' + k + '，取 ' + k + ' ' + u + '的是第 ' + k + ' ' + x + '。']], key: f + ':' + [n, g, e, k, q] + t[0] })
  }

  function genBei(s) {
    var d = s.difficulty, t = U.pick(TH), u = t[1], x = t[2], n = d === 'L1' ? 3 : d === 'L2' ? 4 : U.pick([4, 5]), e = d === 'L1' ? U.pick([1, 2, 5, 10]) : U.pick([2, 3, 5, 10]), T = [1, 2, 4, 8, 16].slice(0, n), m = R(1, (1 << n) - 1), L = T.filter(function (_, i) { return m >> i & 1 }), I = L.map(function (v) { return T.indexOf(v) + 1 }), v = sum(L), f = U.pick(d === 'L1' ? ['na'] : ['na', 'na', 'ji']), st = [], r = v
    if (d !== 'L1' && L.length < 2) return null
    T.slice().reverse().forEach(function (y) { if (r >= y) { st.push(y); r -= y } })
    return mk('bei', { theme: f, stem: '有 ' + n + ' ' + x + t[0] + '，其中有几' + x + '全是次品，不知道是几' + x + '。次品每' + u + '都轻 ' + e + ' 克。从第 1 到第 ' + n + ' ' + x + '，分别取 ' + T.join('、') + ' ' + u + '，放在一起称，比全是合格品时少了 ' + v * e + ' 克。' + (f === 'na' ? '哪几' + x + '是次品？' : '一共有几' + x + '次品？'), fig: boxes(T, u), ans: f === 'na' ? I.join('、') : L.length, unit: f === 'na' ? '' : x, label: f === 'na' ? '第' : '一共有', suffix: f === 'na' ? x + '。' : x + '次品。', sol: [['取了几' + u + '次品', v * e + ' ÷ ' + e + ' = ' + v + '（' + u + '）。'], ['凑一凑', '用 ' + T.join('、') + ' 凑出 ' + v + '，先用大的：' + (st.length > 1 ? st.join(' + ') + ' = ' + v : '就是 ' + v) + '，只有这一种凑法。'], ['对号入座', L.map(function (y, i) { return '取 ' + y + ' ' + u + '的是第 ' + I[i] + ' ' + x }).join('；') + '。']], key: f + ':' + [n, e, m] + t[0] })
  }

  var TOPIC = {
    id: 'cipinjj',
    no: '20',
    stage: 'L2B',
    name: '找次品（进阶）',
    lesson: {
      v2: true,
      type: 'method',
      title: '找次品（进阶） · 方法讲解',
      goal: '会给箱子编号，几号就取几盒，只称一次找出次品；会先算应该多重，再看差几克。',
      think: { q: '3 箱里有几箱次品，不知道是几箱。要是第 1、2、3 箱分别取 1、2、3 盒，称一次一定能找全吗？', a: '不一定。如果正好少了 3 盒的份，可能是第 3 箱，也可能是第 1 箱和第 2 箱，分不清。取 1、2、4 盒，就每种情况都不一样。' },
      sections: [
        { kind: 'hook', paras: ['「找次品」学过用天平分三堆，要称好几次。', '5 箱糖里有 1 箱次品，每盒都轻 10 克。给你一个能称出几克的秤，只称一次，怎么找？每箱都取一样多，可看不出是谁！'], figHTML: boxes([1, 2, 3, 4, 5], '盒') },
        { kind: 'move', name: '几号箱，就取几盒', tip: '每箱取的不一样多，差的克数就会「说话」。', steps: ['给箱子编号，第几箱就取几盒，放在一起称。', '差的克数 ÷ 每盒差几克 = 取了几盒次品。', '取了几盒，就是第几箱。'], pitfall: '有一箱没取的，要重新对一对：取几盒的是第几箱。', variants: ['hao'] },
        { kind: 'move', name: '先算应该多重', tip: '题目只说称出来多重，就先当成全合格。', steps: ['一共取了几盒：1 + 2 + 3 + …。', '每盒几克 × 几盒 = 应该多重。', '和称出来的比：少了是轻的，多了是重的，再看差几盒的份。'], pitfall: '差的克数要除以「每盒差几克」，不是除以每盒几克。', variants: ['zong'] },
        { kind: 'move', name: '不止一箱，取 1、2、4、8', tip: '1、2、4、8 凑出每个数，都只有一种凑法。', steps: ['从 1 盒起，后一箱取的是前一箱的 2 倍。', '算出一共取了几盒次品。', '用 1、2、4、8 去凑，先用大的；用到哪个，哪箱就是次品。'], pitfall: '取 1、2、3 不行：3 可能是第 3 箱，也可能是 1 + 2。', figHTML: boxes([1, 2, 4, 8], '盒'), variants: ['bei'] },
        { kind: 'pick', rows: [['有一箱次品，告诉你差几克', '几号箱，就取几盒', ['hao']], ['只告诉称出来一共多重', '先算应该多重', ['zong']], ['不知道有几箱次品', '不止一箱，取 1、2、4、8', ['bei']]] },
        { kind: 'chant', chant: '几号箱子取几盒，差的克数来报号；不知几箱是次品，一二四八凑得巧。' }
      ]
    },
    variants: [
      { id: 'hao', setting: 'vCpjHao', label: '几号取几盒', idea: '每箱取的盒数不一样，用差的克数除以每盒差几克，就知道是哪箱。', gen: U.retry(genHao) },
      { id: 'zong', setting: 'vCpjZong', label: '先算应该多重', idea: '先当成全是合格的算出应该多重，再和称出来的比，看差几克。', gen: U.retry(genZong) },
      { id: 'bei', setting: 'vCpjBei', label: '不止一箱次品', idea: '取一、二、四、八盒，凑出每个数都只有一种凑法，凑到谁谁就是次品。', gen: U.retry(genBei) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '找次品（进阶）练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.cipinjj = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
