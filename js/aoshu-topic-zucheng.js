/**
 * 知识点「能组成几种」（二年级上 24，对照学而思秘籍 3 级第 7 讲例 1、4、练 1、10、14，4 级第 5 讲例 1、2；拆题笔记 docs/l2/二上-24-能组成几种.md）。
 * method 两招：先只用一种、再搭配，重复的去掉（you 邮票、cheng 砝码、pei 价钱）；拼长方形就是找积（pin）。答案全用枚举。
 * 独立自检 tools/check-aoshu-gen.js 的 checkZucheng。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('zucheng', v, o) }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i }) }
  function asc(a) { return a.slice().sort(function (x, y) { return x - y }) }
  function dups(all) { return uniq(all.filter(function (x, i) { return all.indexOf(x) !== i })) }

  /* 邮票、钱、积分：a 张 x 角和 b 张 y 角 */
  function genYou(s) {
    var d = s.difficulty, a = R(1, d === 'L1' ? 2 : 4), b = R(1, d === 'L3' ? 3 : 2), x = R(1, 9), y = R(2, 9), i, j
    if (x === y || x > 5 && y > 5 || (a + 1) * (b + 1) - 1 < (d === 'L1' ? 3 : 5) || (a + 1) * (b + 1) > 13) return null
    var A = [], B = [], M = []
    for (i = 1; i <= a; i++) A.push(i * x)
    for (j = 1; j <= b; j++) B.push(j * y)
    A.forEach(function (p) { B.forEach(function (q) { M.push([p, q]) }) })
    var all = A.concat(B, M.map(function (m) { return m[0] + m[1] })), an = uniq(all).length, dp = dups(all)
    if (d === 'L1' && dp.length || d === 'L3' && !dp.length && U.rand() < 0.8) return null
    var tiao = d !== 'L3' && U.rand() < 0.3, t = U.pick([['邮票', '张', '角', '邮资'], ['游戏币', '个', '分', '分数'], ['积分卡', '张', '分', '分数']])
    if (tiao) { /* 只问挑法，不看钱数 */
      var c = U.pick([['苹果贴纸', '星星贴纸', '张'], ['红气球', '蓝气球', '个'], ['牛奶糖', '水果糖', '颗'], ['铅笔', '橡皮', '样']])
      if (c[2] === '样') c = ['红铅笔', '蓝铅笔', '支']
      return mk('you', {
        theme: 'tiao', rows: 2, stem: '有 ' + a + ' ' + c[2] + (a > 1 ? '一样的' : '') + c[0] + '和 ' + b + ' ' + c[2] + (b > 1 ? '一样的' : '') + c[1] + '。拿几' + c[2] + '都行，至少拿 1 ' + c[2] + '，一共有几种拿法？', ans: (a + 1) * (b + 1) - 1, unit: '种', label: '一共有', suffix: '种。', work: '算一算',
        sol: [['只拿一样', '只拿' + c[0] + '：' + a + ' 种；只拿' + c[1] + '：' + b + ' 种。'], ['两样都拿', c[0] + '拿几' + c[2] + '有 ' + a + ' 种，每种都能搭 ' + b + ' 种' + c[1] + '，' + b + ' × ' + a + ' = ' + a * b + '（种）。'], ['算一算', a + ' + ' + b + ' + ' + a * b + ' = ' + (a + b + a * b) + '（种）。']], key: 'tiao:' + a + ',' + b + ',' + c[0]
      })
    }
    return mk('you', {
      theme: dp.length ? 'chong' : 'bu', rows: 2, stem: '有 ' + a + ' ' + t[1] + ' ' + x + ' ' + t[2] + '的' + t[0] + '和 ' + b + ' ' + t[1] + ' ' + y + ' ' + t[2] + '的' + t[0] + '。用其中的一' + t[1] + '或几' + t[1] + '，能组成几种不同的' + t[3] + '？', ans: an, unit: '种', label: '能组成', suffix: '种。', work: '算一算',
      sol: [
        ['只用 ' + x + ' ' + t[2], A.join('、') + '，' + a + ' 种。'], ['只用 ' + y + ' ' + t[2], B.join('、') + '，' + b + ' 种。'],
        ['搭着用', M.map(function (m) { return m[0] + ' + ' + m[1] + ' = ' + (m[0] + m[1]) }).join('，') + '，' + M.length + ' 种。'],
        dp.length ? ['去掉重复', asc(dp).join('、') + ' ' + t[2] + '出现了不止一次，同样的只算一种。一共 ' + all.length + ' 个，去掉 ' + (all.length - an) + ' 个重复的，还有 ' + an + ' 种。'] : ['算一算', '没有重复的，' + a + ' + ' + b + ' + ' + M.length + ' = ' + an + '（种）。']
      ], key: 'you:' + [a, x, b, y].join(',') + t[0]
    })
  }

  /* 砝码：每个只有一个 */
  function subs(ws) {
    var o = [], n = ws.length
    for (var m = 1; m < 1 << n; m++) { var p = ws.filter(function (w, i) { return m >> i & 1 }); o.push({ p: p, s: p.reduce(function (a, b) { return a + b }, 0) }) }
    return o.sort(function (a, b) { return a.p.length - b.p.length })
  }
  function genCheng(s) {
    var d = s.difficulty, k = d !== 'L3' ? 3 : U.pick([3, 4]), ws = [], i, mode = U.rand()
    while (ws.length < k) { i = R(1, k === 4 ? 8 : d === 'L1' ? 6 : 10); if (ws.indexOf(i) < 0) ws.push(i) }
    ws = asc(ws)
    var S = subs(ws), all = S.map(function (q) { return q.s }), an = uniq(all).length, dp = dups(all)
    if (d === 'L2' && dp.length > 1 || d === 'L3' && k === 3 && !dp.length || k === 4 && an > 13) return null
    if (mode < (d === 'L1' ? 0.5 : 0.35)) { /* 能不能称出：选哪个称不出来 */
      if (k !== 3) return null
      var mx = ws[0] + ws[1] + ws[2], no = []
      for (i = 1; i < mx; i++) if (all.indexOf(i) < 0) no.push(i)
      if (d === 'L1' ? no.length < 1 || no.length > 4 : no.length < 2 || no.length > 6) return null
      return mk('cheng', {
        theme: 'bu', rows: 2, stem: '有 ' + ws.join(' 克、') + ' 克的砝码各一个，砝码只放在天平的一边。从 1 克到 ' + mx + ' 克，' + (no.length === 1 ? '有一个整克数称不出来，是几克？' : '有几个整克数称不出来？'), ans: no.length === 1 ? no[0] : no.length, unit: no.length === 1 ? '克' : '个', label: no.length === 1 ? '是' : '有', suffix: no.length === 1 ? '克。' : '个。', work: '算一算',
        sol: lines(ws, S).concat([['看一看', '能称出 ' + asc(uniq(all)).join('、') + ' 克，' + (no.length > 1 ? '称不出 ' + no.join('、') + ' 克，有 ' + no.length + ' 个。' : '就缺 ' + no[0] + ' 克。')]]), key: 'bu:' + ws.join()
      })
    }
    return mk('cheng', {
      theme: dp.length ? 'chong' : 'zheng', rows: k > 3 ? 3 : 2, stem: '有 ' + ws.join(' 克、') + ' 克的砝码各一个，砝码只放在天平的一边。一次能称出几种不同的重量？', ans: an, unit: '种', label: '能称出', suffix: '种。', work: '算一算',
      sol: lines(ws, S).concat([dp.length ? ['去掉重复', asc(dp).join('、') + ' 克出现了不止一次，同样的只算一种。' + all.length + ' − ' + (all.length - an) + ' = ' + an + '（种）。'] : ['算一算', '没有重复的，一共 ' + an + ' 种。']]), key: 'zheng:' + ws.join()
    })
  }
  function lines(ws, S) {
    var o = []
    for (var n = 1; n <= ws.length; n++) { var g = S.filter(function (q) { return q.p.length === n }); o.push(['用 ' + n + ' 个', g.map(function (q) { return n > 1 ? q.p.join(' + ') + ' = ' + q.s : q.s }).join('，') + '（克）。']) }
    return o
  }

  /* 两样各选一件的价钱 */
  var SETS = [['帽子', '围巾', '顶', '条', '戴'], ['画册', '铅笔盒', '本', '个', '买'], ['面包', '牛奶', '个', '盒', '买'], ['上衣', '裤子', '件', '条', '买']]
  function genPei(s) {
    var d = s.difficulty, m = d === 'L1' ? 2 : d === 'L2' ? U.pick([2, 3]) : 3, n = d === 'L1' ? U.pick([2, 3]) : 3, t = U.pick(SETS), A = [], B = [], x
    while (A.length < m) { x = R(2, d === 'L1' ? 9 : 14); if (A.indexOf(x) < 0) A.push(x) }
    while (B.length < n) { x = R(2, d === 'L1' ? 9 : 16); if (B.indexOf(x) < 0) B.push(x) }
    A = asc(A); B = asc(B)
    var all = [], g = A.map(function (a) { return B.map(function (b) { all.push(a + b); return a + ' + ' + b + ' = ' + (a + b) }) }), an = uniq(all).length, dp = dups(all)
    if (d === 'L1' && dp.length > 1 || d !== 'L1' && !dp.length) return null
    return mk('pei', {
      theme: dp.length ? 'chong' : 'bu', rows: m, stem: t[0] + '有 ' + m + ' 种，每' + t[2] + ' ' + A.join(' 元、') + ' 元；' + t[1] + '有 ' + n + ' 种，每' + t[3] + ' ' + B.join(' 元、') + ' 元。买一' + t[2] + t[0] + '和一' + t[3] + t[1] + '，付的钱有几种不同的钱数？', ans: an, unit: '种', label: '有', suffix: '种。', work: '算一算',
      sol: g.map(function (r, i) { return [t[0] + ' ' + A[i] + ' 元', r.join('，') + '。'] }).concat([dp.length ? ['去掉重复', '一共 ' + n + ' × ' + m + ' = ' + n * m + '（种）买法，' + asc(dp).join('、') + ' 元重复了，同样的只算一种，还有 ' + an + ' 种钱数。'] : ['算一算', '没有重复的，' + n + ' × ' + m + ' = ' + an + '（种）。']]), key: t[0] + ':' + A.join() + ':' + B.join()
    })
  }

  /* 拼长方形 */
  function facs(n) { var o = []; for (var i = 1; i * i <= n; i++) if (n % i === 0) o.push([i, n / i]); return o }
  function genPin(s) {
    var d = s.difficulty, f = U.pick(d === 'L1' ? ['ge', 'ge', 'dui'] : d === 'L2' ? ['ge', 'dui', 'zhao'] : ['zhao', 'dui', 'ge']), n = d === 'L1' ? R(6, 16) : d === 'L2' ? R(12, 30) : R(24, 60), F = facs(n)
    if (F.length < 2) return null
    var list = F.map(function (p) { return p[0] + ' × ' + p[1] + ' = ' + n })
    if (f === 'zhao') { /* 积和差 / 和 */
      var p = U.pick(F.slice(1)), he = U.rand() < 0.5, v = he ? p[0] + p[1] : p[1] - p[0]
      if (p[0] === p[1] || F.length < 3) return null
      return mk('pin', {
        theme: f, rows: 2, stem: '两个数相乘是 ' + n + '，' + (he ? '相加是 ' : '相差 ') + v + '。大的那个数是几？', ans: p[1], label: '是', work: '算一算',
        sol: [['第 1 步', '从 1 开始找乘起来是 ' + n + ' 的两个数：' + list.join('，') + '。'], ['第 2 步', '一对一对看，' + (he ? p[1] + ' + ' + p[0] + ' = ' : p[1] + ' − ' + p[0] + ' = ') + v + '，对了。'], ['第 3 步', '大的数是 ' + p[1] + '。']], key: f + ':' + n + ',' + p[0] + (he ? '和' : '差')
      })
    }
    if (f === 'dui') {
      var th = U.pick([['个小朋友站成长方形队伍', '每行人数一样多，至少站 2 行，每行至少 2 人', '站法'], ['盆花摆成长方形', '每行盆数一样多，至少摆 2 行，每行至少 2 盆', '摆法']]), k = 0
      F.forEach(function (p) { if (p[0] > 1) k += p[0] === p[1] ? 1 : 2 })
      if (k < 2) return null
      return mk('pin', {
        theme: f, rows: 2, stem: n + ' ' + th[0] + '，' + th[1] + '。有几种' + th[2] + '？（2 行、每行 3 和 3 行、每行 2 算两种）', ans: k, unit: '种', label: '有', suffix: '种。', work: '算一算',
        sol: [['第 1 步', '行数 × 每行的数 = ' + n + '，从 2 开始找：' + F.slice(1).map(function (p) { return p[0] + ' × ' + p[1] }).join('，') + '。'], ['第 2 步', F.slice(1).map(function (p) { return p[0] === p[1] ? p[0] + ' 行、每行 ' + p[0] + '，只有 1 种' : p[0] + ' 和 ' + p[1] + ' 可以换着当行数，2 种' }).join('；') + '。'], ['第 3 步', '一共 ' + k + ' 种。']], key: f + ':' + n + th[2]
      })
    }
    var W = F[0][1], sv = '', y = 4, g = Math.min(8, Math.floor(200 / W))
    F.forEach(function (p) { for (var r = 0; r < p[0]; r++) for (var c = 0; c < p[1]; c++) sv += '<rect x="' + (4 + c * g) + '" y="' + (y + r * g) + '" width="' + g + '" height="' + g + '" fill="#fff" stroke="#000" stroke-width="0.8"/>'; y += p[0] * g + 6 })
    return mk('pin', {
      theme: f, rows: 2, stem: '用 ' + n + ' 个一样的小正方形拼长方形（正方形也算），每次都要用完。能拼出几种不同的？（转一转一样的，算一种）', ans: F.length, unit: '种', label: '能拼出', suffix: '种。', work: '算一算',
      sol: [['想一想', '几行乘每行几个，正好是 ' + n + '。拼长方形，就是找哪两个数乘起来是 ' + n + '。'], ['从 1 开始找', list.join('，') + '。'], ['数一数', '一共 ' + F.length + ' 种。'], ['小心陷阱', F[1][1] + ' × ' + F[1][0] + ' 转一转就是 ' + F[1][0] + ' × ' + F[1][1] + '，不再算。']], dia: y < 130 && W < 37 ? U.svgBox(W * g + 8, y, 'fig-e3', 1.2, sv) : '', key: f + ':' + n
    })
  }

  var TOPIC = {
    id: 'zucheng',
    no: '24',
    stage: 'L2A',
    name: '能组成几种',
    lesson: {
      v2: true,
      type: 'method',
      title: '能组成几种 · 方法讲解',
      goal: '会先只用一种、再搭着用，把结果列全、去掉重复的；知道拼长方形就是找两个数的积。',
      think: {
        q: '1 克、2 克、4 克、8 克的砝码各一个，只放一边，能称出几种重量？',
        a: '15 种。1 到 15 克每个整克数都能称，一个也不重复：前三个能称 1～7 克，再加上 8 克，就是 8～15 克。'
      },
      sections: [
        {
          kind: 'hook',
          paras: ['3 张 3 角的邮票，2 张 5 角的邮票，能付几种不同的邮资？', '小明写：3 角、5 角、8 角……写着写着就乱了。先不混着用，会不会清楚一点？']
        },
        {
          kind: 'move',
          name: '先只用一种，再搭着用',
          tip: '分好类再列，最后看有没有重复的。',
          steps: ['只用第一种，列出来；只用第二种，列出来。', '两种搭着用：第一种拿 1 个，配第二种的每一种；再拿 2 个……', '圈出一样的结果，同样的只算一种。'],
          pitfall: '问「几种钱数」要去掉重复；问「几种拿法」不用去。',
          variants: ['you', 'cheng', 'pei']
        },
        {
          kind: 'move',
          name: '拼长方形，就是找积',
          tip: '几行 × 每行几个 = 一共几个。',
          steps: ['从 1 行开始试：1 行能不能正好排完？', '再试 2 行、3 行……能排完就记下来。', '前后两个数快碰头了，就找完了。'],
          pitfall: '3 行 4 列转一转就是 4 行 3 列，拼图形时只算一种；排队站行列时算两种。',
          figHTML: U.svgBox(104, 60, 'fig-e2', 1.2, [[1, 12], [2, 6], [3, 4]].map(function (p, i) { var o = '', y = [4, 16, 32][i]; for (var r = 0; r < p[0]; r++) for (var c = 0; c < p[1]; c++) o += '<rect x="' + (4 + c * 8) + '" y="' + (y + r * 8) + '" width="8" height="8" fill="#fff" stroke="#000" stroke-width="0.8"/>'; return o }).join('')),
          variants: ['pin']
        },
        {
          kind: 'pick',
          rows: [
            ['几张邮票、几个砝码，能组成几种', '先只用一种，再搭着用', ['you', 'cheng', 'pei']],
            ['几个正方形拼长方形、两个数的积', '拼长方形，就是找积', ['pin']]
          ]
        },
        { kind: 'chant', chant: '先单后搭分类列，一样结果只算一；拼成长方找乘积，从一开始往上试。' }
      ]
    },
    variants: [
      { id: 'you', setting: 'vZcYou', label: '能组成几种邮资', idea: '先只用一种列出来，再两种搭着用，最后把一样的结果去掉，只算一种。', lessonOk: function (q) { return q.theme !== 'tiao' }, gen: U.retry(genYou) },
      { id: 'cheng', setting: 'vZcCheng', label: '能称出几种重量', idea: '先只用一个砝码，再用两个，再用三个，把重量全列出来，一样的只算一种。', gen: U.retry(genCheng) },
      { id: 'pei', setting: 'vZcPei', label: '各买一件几种钱数', idea: '先定第一样，配第二样的每一种，全部加出来，钱数一样的只算一种。', gen: U.retry(genPei) },
      { id: 'pin', setting: 'vZcPin', label: '拼几种长方形', idea: '行数乘每行的个数就是总数，从 1 开始找哪两个数乘起来正好是它。', gen: U.retry(genPin) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '能组成几种练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.zucheng = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
