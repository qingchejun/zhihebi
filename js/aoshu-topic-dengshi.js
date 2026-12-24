/**
 * 知识点「等式加减」（二年级上 15，对照学而思秘籍 3 级第 6 讲例 4、练 3、6，4 级第 18 讲，3 级第 20 讲例 6；拆题笔记 docs/l2/二上-15-等式加减.md）。
 * 吸收旧课「加减法文字谜」的「两两的和」。一下「图文代换」讲过一条式子整个换进去，这里两条式子对着看。
 * method 两招：比一比，多出来的那几个值多少（bi：直接比 zhi、先把一条变成两条再比 kuo）；加一加，全部合起来再平分（liang 两两的和、hu 你多我少正好对称）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkDengshi（把每样东西值几逐个试，只能有一组）。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('dengshi', v, o) }
  /* 两样东西：名字、量词、总数的单位 */
  var TWO = [['苹果', '个', '梨', '个', '元', '买'], ['钢笔', '支', '笔记本', '本', '元', '买'], ['大瓶', '个', '小瓶', '个', '杯水', '装满'], ['足球', '个', '皮球', '个', '元', '买'], ['面包', '个', '牛奶', '盒', '元', '买']]
  function phr(W, m, n) { return (W[5] === '买' ? '买 ' : '') + m + ' ' + W[1] + W[0] + '和 ' + n + ' ' + W[3] + W[2] }
  function tot(W, x) { return (W[5] === '买' ? '一共 ' : '一共能装 ') + x + ' ' + W[4] }
  function unit(W) { return W[4] === '元' ? '元' : '杯' }

  /* 图：一行一个式子，○ 是第一样，□ 是第二样 */
  function eqs(rows, W) {
    return U.rowsSVG(rows.map(function (r) { return ['', new Array(r[0] + 1).join('○') + ' ' + new Array(r[1] + 1).join('□'), '= ' + r[2]] })).replace('<svg ', '<svg class="fig-e2" ')
  }

  function genBi(s) {
    var d = s.difficulty, W = U.pick(TWO), a = d === 'L1' ? R(2, 6) : R(3, 9), b = d === 'L1' ? R(2, 6) : R(2, 9), kuo = d === 'L3' && U.rand() < 0.65
    if (a === b || (a < b && /大|足/.test(W[0]))) return null
    if (kuo) {
      /* m 个甲 n 个乙；2m（3m）个甲 p 个乙：把第一条变成 k 条 */
      var k = U.pick([2, 2, 3]), m = R(1, 3), n = R(2, 4), p = R(1, n * k - 1), T1 = m * a + n * b, T2 = k * m * a + p * b, dd = n * k - p
      if (p === n || dd < 2 || dd > 9 || T2 > 99 || k * T1 > 120 || k * m > 9) return null
      var flip = U.rand() < 0.4, askA = flip
      return mk('bi', {
        theme: 'kuo', stem: phr(W, m, n) + '，' + tot(W, T1) + '；' + phr(W, k * m, p) + '，' + tot(W, T2) + '。1 ' + (askA ? W[1] + W[0] : W[3] + W[2]) + (W[4] === '元' ? '几元？' : '能装几杯？'),
        ans: askA ? a : b, unit: unit(W), label: '1 ' + (askA ? W[1] + W[0] : W[3] + W[2]) + (W[4] === '元' ? '要' : '能装'), suffix: unit(W) + '。', work: '比一比',
        sol: [
          ['想一想', '两条里的' + W[0] + '不一样多，' + W[2] + '也不一样多，没法直接比。先把第一条变成 ' + k + ' 份，' + W[0] + '就都是 ' + k * m + ' ' + W[1] + '了。'],
          ['第 1 步', '第一条的 ' + k + ' 份：' + k * m + ' ' + W[1] + W[0] + '和 ' + k * n + ' ' + W[3] + W[2] + '，' + reps(T1, k) + '。'],
          ['第 2 步', '和第二条比，' + W[0] + '一样多，' + W[2] + '多 ' + k * n + ' − ' + p + ' = ' + dd + '（' + W[3] + '），总数多 ' + k * T1 + ' − ' + T2 + ' = ' + dd * b + '。1 ' + W[3] + W[2] + '：' + dd * b + ' ÷ ' + dd + ' = ' + b + '（' + unit(W) + '）。']
        ].concat(askA ? [['第 3 步', '放回第一条：' + n + ' ' + W[3] + W[2] + '是 ' + b + ' × ' + n + ' = ' + n * b + '，剩下 ' + T1 + ' − ' + n * b + ' = ' + m * a + '，1 ' + W[1] + W[0] + '：' + m * a + ' ÷ ' + m + ' = ' + a + '（' + unit(W) + '）。']] : []),
        dia: 2 * m * 1 + n <= 12 ? eqs([[m, n, T1], [k * m, p, T2]]) : null, key: 'kuo:' + [m, n, T1, k * m, p, T2, askA ? 'a' : 'b'].join(',')
      })
    }
    var M = R(1, d === 'L1' ? 3 : 4), n1 = R(1, 4), df = d === 'L1' ? R(1, 3) : R(2, 5), n2 = n1 + df, A = d !== 'L1' && U.rand() < 0.6, t1 = M * a + n1 * b, t2 = M * a + n2 * b
    if (t2 > 99) return null
    /* 先写多的还是少的，随机 */
    var hi = U.rand() < 0.5, f1 = hi ? [M, n2, t2] : [M, n1, t1], f2 = hi ? [M, n1, t1] : [M, n2, t2]
    return mk('bi', {
      theme: 'zhi', stem: phr(W, f1[0], f1[1]) + '，' + tot(W, f1[2]) + '；' + phr(W, f2[0], f2[1]) + '，' + tot(W, f2[2]) + '。1 ' + (A ? W[1] + W[0] : W[3] + W[2]) + (W[4] === '元' ? '几元？' : '能装几杯？'),
      ans: A ? a : b, unit: unit(W), label: '1 ' + (A ? W[1] + W[0] : W[3] + W[2]) + (W[4] === '元' ? '要' : '能装'), suffix: unit(W) + '。', work: '比一比',
      sol: [
        ['想一想', '两条里' + W[0] + '一样多，都是 ' + M + ' ' + W[1] + '。总数不一样，全是因为' + W[2] + '不一样多。'],
        ['第 1 步', W[2] + '多 ' + n2 + ' − ' + n1 + ' = ' + df + '（' + W[3] + '），总数多 ' + t2 + ' − ' + t1 + ' = ' + df * b + '（' + unit(W) + '）。'],
        ['第 2 步', '1 ' + W[3] + W[2] + '：' + df * b + ' ÷ ' + df + ' = ' + b + '（' + unit(W) + '）。']
      ].concat(A ? [['第 3 步', '放回去：' + n1 + ' ' + W[3] + W[2] + '是 ' + b * n1 + '，' + M + ' ' + W[1] + W[0] + '是 ' + t1 + ' − ' + b * n1 + ' = ' + M * a + '，1 ' + W[1] + W[0] + '：' + M * a + ' ÷ ' + M + ' = ' + a + '（' + unit(W) + '）。']] : []),
      dia: eqs([f1, f2]), key: 'zhi:' + f1.concat(f2).join(',') + (A ? 'a' : 'b')
    })
  }
  function reps(x, k) { var r = []; for (var i = 0; i < k; i++) r.push(x); return '一共 ' + r.join(' + ') + ' = ' + x * k }

  /* 两两的和，求每个 */
  function genLiang(s) {
    var d = s.difficulty, hi = d === 'L1' ? 9 : d === 'L2' ? 20 : 40, x = [R(2, hi), R(2, hi), R(2, hi)], ask = R(0, 2), form = U.pick(['ren', 'wu', 'shu'])
    if (new Set(x).size < 3) return null
    var P = form === 'ren' ? U.shuffled(U.NAMES).slice(0, 3) : form === 'wu' ? U.pick([['西瓜', '哈密瓜', '菠萝'], ['小猫', '小狗', '小兔']]) : ['△', '□', '☆']
    var it = U.pick([['张', '卡片'], ['颗', '弹珠'], ['本', '书']]), u = form === 'ren' ? it[0] : form === 'wu' ? '千克' : ''
    var S = x[0] + x[1] + x[2], pr = U.shuffled([[0, 1], [1, 2], [0, 2]]), other = pr.filter(function (p) { return p.indexOf(ask) < 0 })[0], half = d === 'L3' && U.rand() < 0.4
    var stem = pr.map(function (p) { return form === 'shu' ? P[p[0]] + ' + ' + P[p[1]] + ' = ' + (x[p[0]] + x[p[1]]) : P[p[0]] + '和' + P[p[1]] + (form === 'ren' ? '一共有 ' : '一共重 ') + (x[p[0]] + x[p[1]]) + ' ' + u + (form === 'ren' ? it[1] : '') }).join('，') + '。'
    if (half && (form !== 'ren')) half = false
    stem += half ? '三个人一共有几' + it[0] + it[1] + '？' : form === 'shu' ? P[ask] + ' 是几？' : P[ask] + (form === 'ren' ? '有几' + it[0] + it[1] : '重几千克') + '？'
    var sums = pr.map(function (p) { return x[p[0]] + x[p[1]] }), sol = [
      ['想一想', '把三条全部加起来，每个都算了两次。'],
      ['第 1 步', sums.join(' + ') + ' = ' + 2 * S + '，这是两份的三个。'],
      ['第 2 步', '平分成两份，一份就是三个的和：' + S + '（' + S + ' + ' + S + ' = ' + 2 * S + '）。']]
    if (!half) sol.push(['第 3 步', '三个的和减去' + P[other[0]] + (form === 'shu' ? ' + ' : '和') + P[other[1]] + '：' + S + ' − ' + (x[other[0]] + x[other[1]]) + ' = ' + x[ask] + (u ? '（' + u + '）' : '') + '。'])
    sol.push(['验一验', x[0] + ' + ' + x[1] + ' = ' + (x[0] + x[1]) + '，' + x[1] + ' + ' + x[2] + ' = ' + (x[1] + x[2]) + '，' + x[0] + ' + ' + x[2] + ' = ' + (x[0] + x[2]) + ' ✓'])
    return mk('liang', {
      theme: half ? 'he' : form, stem: stem, ans: half ? S : x[ask], unit: u, label: half ? '三个人一共有' : P[ask] + (form === 'shu' ? ' 是' : form === 'ren' ? '有' : '重'), suffix: form === 'shu' ? '。' : u + (form === 'ren' ? it[1] : '') + '。', work: '全加起来', sol: sol,
      key: pr.map(function (p) { return p.join('') + '=' + (x[p[0]] + x[p[1]]) }).join(',') + (half ? 'S' : '?' + ask)
    })
  }

  /* m 个甲 n 个乙、n 个甲 m 个乙：加起来两样一样多 */
  function genHu(s) {
    var d = s.difficulty, W = U.pick(TWO), m = 1, n = 2
    if (d === 'L2') { m = U.pick([1, 2, 1]); n = U.pick([2, 3]) } else if (d === 'L3') { m = R(1, 4); n = R(2, 5) }
    var a = R(2, d === 'L1' ? 9 : 12), b = R(2, d === 'L1' ? 9 : 12), k = m + n, T1 = m * a + n * b, T2 = n * a + m * b, SS = a + b, form = d === 'L1' ? U.pick(['he', 'one']) : U.pick(['he', 'one', 'one'])
    if (m >= n || a === b || (a < b && /大|足/.test(W[0])) || k > 9 || T1 > 99 || T2 > 99) return null
    if (form === 'one' && m !== 1) return null
    var A = U.rand() < 0.5 /* 问哪一样 */
    var sol = [
      ['想一想', '一条里' + W[0] + '少、' + W[2] + '多，另一条正好反过来。加在一起，两样就一样多了。'],
      ['第 1 步', '加起来：' + k + ' ' + W[1] + W[0] + '和 ' + k + ' ' + W[3] + W[2] + '，' + T1 + ' + ' + T2 + ' = ' + (T1 + T2) + '（' + unit(W) + '）。'],
      ['第 2 步', '平分成 ' + k + ' 份，每份 1 ' + W[1] + W[0] + '和 1 ' + W[3] + W[2] + '：' + divs(T1 + T2, k, unit(W)) + '。']]
    if (form === 'one') {
      /* m = 1：第一条是 1 甲 n 乙，去掉「1 甲 1 乙」剩 n − 1 个乙 */
      var left = A ? T2 : T1, nm = A ? W[1] + W[0] : W[3] + W[2]
      sol.push(['第 3 步', '第' + (A ? '二' : '一') + '条去掉「1 ' + W[1] + W[0] + '和 1 ' + W[3] + W[2] + '」，还剩 ' + (n - 1) + ' ' + nm + '：' + left + ' − ' + SS + ' = ' + (left - SS) + (n > 2 ? '，' + (left - SS) + ' ÷ ' + (n - 1) + ' = ' + (A ? a : b) : '') + '（' + unit(W) + '）。'])
    }
    return mk('hu', {
      theme: form, stem: phr(W, m, n) + '，' + tot(W, T1) + '；' + phr(W, n, m) + '，' + tot(W, T2) + '。' + (form === 'he' ? phr(W, 1, 1) + (W[4] === '元' ? '，一共几元？' : '，一共能装几杯？') : '1 ' + (A ? W[1] + W[0] : W[3] + W[2]) + (W[4] === '元' ? '几元？' : '能装几杯？')),
      ans: form === 'he' ? SS : A ? a : b, unit: unit(W), label: form === 'he' ? '一共' + (W[4] === '元' ? '要' : '能装') : '1 ' + (A ? W[1] + W[0] : W[3] + W[2]) + (W[4] === '元' ? '要' : '能装'), suffix: unit(W) + '。', work: '加一加',
      sol: sol, dia: eqs([[m, n, T1], [n, m, T2]]), key: [m, n, T1, T2, form === 'he' ? 'h' : A ? 'a' : 'b'].join(',')
    })
  }
  function divs(T, k, u) { var q = T / k; return q <= 9 && k <= 9 ? T + ' ÷ ' + k + ' = ' + q + '（' + u + '）' : k + ' 个 ' + q + ' 是 ' + T + '，每份 ' + q + ' ' + u }

  var TOPIC = {
    id: 'dengshi',
    no: '15',
    stage: 'L2A',
    name: '等式加减',
    lesson: {
      v2: true,
      type: 'method',
      title: '等式加减 · 方法讲解',
      goal: '有两条、三条式子时，会对着比一比，也会全部加起来，找出每样东西值多少。',
      think: {
        q: '△ + □ = 10，□ + ☆ = 13，☆ + ◇ = 9。△ + ◇ 是几？',
        a: '6。第一条加第三条：△ + □ + ☆ + ◇ = 10 + 9 = 19，去掉中间的 □ + ☆ = 13，剩下 △ + ◇ = 19 − 13 = 6。'
      },
      sections: [
        {
          kind: 'hook',
          paras: ['2 个苹果和 3 个梨一共 17 元，2 个苹果和 5 个梨一共 23 元。一个梨几元？', '苹果多少钱也不知道，怎么算？把两张小票上下摆好，看看哪里一样，哪里不一样。'],
          figHTML: U.rowsSVG([['第一张', '○○ □□□', '17 元'], ['第二张', '○○ □□□(□□)', '23 元']])
        },
        {
          kind: 'move',
          name: '比一比，多的那几个值多少',
          tip: '一样的不用管，多出来的钱就是多出来的东西的钱。',
          steps: ['两条上下摆好，找一样多的那种。', '另一种多几个？总数多多少？', '多的总数 ÷ 多的个数，就是 1 个。'],
          pitfall: '两种都不一样多？先把一条变成两份、三份，让一种变一样多，再比。',
          figHTML: U.rowsSVG([['', '○○ □□□', '17'], ['', '○○ □□□(□□)', '23'], ['', '(□□)', '= 6']]),
          variants: ['bi']
        },
        {
          kind: 'move',
          name: '加一加，全部合起来再平分',
          tip: '没有哪一种是一样多的，就全部加起来看看。',
          steps: ['把几条全部加起来。', '每样都一样多了，平分成几份，得到「各一个」的和。', '再减掉不要的，就剩想求的。'],
          pitfall: '三条两两的和加起来，每个都算了两次，要平分成两份才是三个的和。',
          figHTML: U.rowsSVG([['', '○ □□', '8'], ['', '○○ □', '10'], ['合起来', '(○□)(○□)(○□)', '18']]),
          variants: ['liang', 'hu']
        },
        {
          kind: 'pick',
          rows: [
            ['两条里有一种一样多', '比一比，多的那几个值多少', ['bi']],
            ['两个两个的和，或者你多我少正好反过来', '加一加，全部合起来再平分', ['liang', 'hu']]
          ]
        },
        { kind: 'chant', chant: '两条式子上下摆，一样的不用睬；多出几个值多少，比不出来加起来。' }
      ]
    },
    variants: [
      { id: 'bi', setting: 'vDsBi', label: '两条比一比', idea: '一种东西一样多时，总数多的部分全是另一种多出来的，用多的总数除以多的个数。', lessonOk: function (q) { return !/a$/.test(q.key) }, gen: U.retry(genBi) },
      { id: 'liang', setting: 'vDsLiang', label: '两两的和', idea: '三条全加起来，每个都算了两次，平分成两份就是三个的和，再减掉另外两个的和。', lessonOk: function (q) { return q.theme !== 'he' }, gen: U.retry(genLiang) },
      { id: 'hu', setting: 'vDsHu', label: '你多我少正好反过来', idea: '两条加起来，两种东西就一样多了，平分成几份得到各一个的和，再去掉它。', gen: U.retry(genHu) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '等式加减练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.dengshi = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
