/**
 * 知识点「巧填算符：加减乘除」（二年级上 07，对照学而思秘籍 3 级第 16 讲例 1～3、练 9、12、巅峰；拆题笔记 docs/l2/二上-07-巧填算符加减乘除.md）。
 * method 三招：先看哪两个数能除（tian）；看得数大小，大想乘、小想减和除（liang 两边都填、da 各用一次最大是几）；添括号改先后（kuo）。
 * 填法、添法都把所有可能试一遍，只留答案唯一的。按运算顺序一步步算借用二上 03（topics.size 的 _test.stepsOf）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkTianfucc。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var OPS = ['+', '−', '×', '÷']
  function mk(v, o) { return U.makeQ('tianfucc', v, o) }
  function Z() { return root.SumSum.aoshu.topics.size._test }
  function val(e) { return Function('return ' + e.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-'))() }
  function same(a, b) { return Math.abs(a - b) < 1e-9 }
  function join(ns, ops) { return ns.map(function (n, i) { return i ? ops[i - 1] + ' ' + n : n }).join(' ') }
  /* n 个空的全部填法 */
  function allOps(n) { var out = [[]]; for (var i = 0; i < n; i++) { var nx = []; out.forEach(function (o) { OPS.forEach(function (p) { nx.push(o.concat(p)) }) }); out = nx } return out }
  function how(e) { var st = Z().stepsOf(e, true); return st && st.steps.map(function (x) { return x.a + ' ' + x.op + ' ' + x.b + ' = ' + x.r }).join('，') }
  /* 挨着的两个数能不能除 */
  function divs(ns) {
    var out = []
    for (var i = 1; i < ns.length; i++) if (ns[i] > 1 && ns[i - 1] !== ns[i] && ns[i - 1] % ns[i] === 0) out.push(ns[i - 1] + ' ÷ ' + ns[i] + ' = ' + ns[i - 1] / ns[i])
    return out
  }

  function genTian(s) {
    var d = s.difficulty, n = d === 'L1' ? 3 : d === 'L2' ? U.pick([3, 4]) : 4, ns = [], i
    for (i = 0; i < n; i++) ns.push(U.rand() < 0.4 ? U.pick([12, 16, 18, 20, 24, 27, 30, 32, 36]) : R(2, 9))
    var ops = [], pool = U.shuffled(OPS)
    for (i = 0; i < n - 1; i++) ops.push(n === 4 ? pool[i] : U.pick(OPS))
    if (n === 3 && ops[0] === ops[1]) return null
    if (d === 'L1' && ops.indexOf('×') < 0 && ops.indexOf('÷') < 0) return null
    var e = join(ns, ops), h = how(e)
    if (!h) return null
    var v = val(e)
    if (v < 1 || v > 99) return null
    var hit = allOps(n - 1).filter(function (o) { return same(val(join(ns, o)), v) })
    if (hit.length !== 1) return null
    var dv = divs(ns), tot = ns.reduce(function (a, b) { return a + b }, 0)
    return mk('tian', {
      stem: '在 ○ 里填上 +、−、×、÷，让等式成立（符号可以重复用）：　' + ns.join(' ○ ') + ' = ' + v,
      ans: e + ' = ' + v, fields: [['填好的算式', 'wide']],
      sol: [
        ['找能除的', dv.length ? '挨着的两个数里能除的有：' + dv.join('，') + '。' : '挨着的两个数都不能除，先不考虑「÷」。'],
        ['看得数', v > tot ? '全加起来才 ' + tot + '，比 ' + v + ' 小，一定要用到「×」。' : v === tot ? '' : '全加起来是 ' + tot + '，比 ' + v + ' 大，要用到「−」或「÷」。'],
        ['试一试', '按这两条去试，试到：' + e + '。'],
        ['验一验', h + ' ✓']
      ].filter(function (x) { return x[1] }), last: e + ' = ' + v + '。', key: ns.join(',') + '=' + v
    })
  }

  /* 两边都要填：a ○ b = c ○ d，或 a ○ b ○ c = d ○ e */
  function genLiang(s) {
    var d = s.difficulty, L = d === 'L1' ? 2 : U.pick([2, 3]), r = 2, i, a = [], b = []
    if (d === 'L3') L = 3
    for (i = 0; i < L; i++) a.push(U.rand() < 0.3 ? U.pick([12, 15, 18, 24, 28, 36]) : R(2, 9))
    for (i = 0; i < r; i++) b.push(U.rand() < 0.3 ? U.pick([12, 15, 18, 24, 28, 36]) : R(2, 9))
    var A = allOps(L - 1), B = allOps(r - 1), hit = []
    A.forEach(function (x) { B.forEach(function (y) { if (same(val(join(a, x)), val(join(b, y)))) hit.push([x, y]) }) })
    if (hit.length !== 1) return null
    var e1 = join(a, hit[0][0]), e2 = join(b, hit[0][1]), h1 = how(e1), h2 = how(e2), v = val(e1)
    if (!h1 || !h2 || v < 1 || v > 81) return null
    if (d !== 'L1' && !/[×÷]/.test(e1 + e2)) return null
    var few = B.map(function (y) { return join(b, y) }).filter(function (e) { var w = val(e); return w >= 0 && w % 1 === 0 }).map(function (e) { return e + ' = ' + val(e) })
    return mk('liang', {
      stem: '两边的 ○ 里都填上 +、−、×、÷，让两边相等：　' + a.join(' ○ ') + ' = ' + b.join(' ○ '),
      ans: e1 + ' = ' + e2, fields: [['填好的算式', 'wide']],
      sol: [
        ['想一想', '右边只有两个数，能得到的数不多，先全写出来：' + few.join('，') + '。'],
        ['试一试', '再看左边能凑出哪一个。凑到 ' + v + '：' + h1 + '。'],
        ['验一验', '左边 ' + v + '，右边 ' + h2 + '，一样 ✓']
      ], last: e1 + ' = ' + e2 + '。', key: a.join(',') + '=' + b.join(',')
    })
  }

  /* 几种符号各用一次，得数最大是几 */
  function perms(a) { if (a.length < 2) return [a]; var o = []; a.forEach(function (x, i) { perms(a.slice(0, i).concat(a.slice(i + 1))).forEach(function (p) { o.push([x].concat(p)) }) }); return o }
  function genDa(s) {
    var d = s.difficulty, ops = d === 'L1' ? U.pick([['+', '×'], ['−', '×']]) : d === 'L2' ? U.pick([['+', '−', '×'], ['+', '×', '÷']]) : OPS, ns = []
    for (var i = 0; i <= ops.length; i++) ns.push(R(2, 9))
    var got = [], bigest = perms(ops).map(function (o) { var e = join(ns, o), st = Z().stepsOf(e, true); if (st) got.push([st.ans, e]); return 0 })
    if (!bigest.length || got.length < 2) return null
    got.sort(function (x, y) { return y[0] - x[0] })
    if (got[0][0] === got[1][0] || got[0][0] > 99) return null
    /* 除不尽、不够减的不算，题里写明；要是它们反而更大，会说不清，不出 */
    if (perms(ops).some(function (o) { return val(join(ns, o)) > got[0][0] })) return null
    var pr = []; for (i = 1; i < ns.length; i++) pr.push(ns[i - 1] + ' × ' + ns[i] + ' = ' + ns[i - 1] * ns[i])
    return mk('da', {
      stem: '在 ○ 里填上 ' + ops.join('、') + '，每种用一次' + (ops.indexOf('÷') >= 0 ? '（除法要能除尽）' : '') + '，得数最大是几？　' + ns.join(' ○ '),
      ans: got[0][0], label: '最大是', work: '算式',
      sol: [
        ['想一想', '乘一乘变大最快，先看「×」放在哪儿得的多：' + pr.join('，') + '。'],
        ['再安排', (ops.indexOf('−') >= 0 ? '「−」会变小，后面尽量跟小的数。' : '') + (ops.indexOf('÷') >= 0 ? '「÷」要放在能除尽的地方，别把大的除小了。' : '') + '一个一个试，最大的是 ' + got[0][1] + '。'],
        ['验一验', how(got[0][1]) + '。第二大的是 ' + got[1][1] + ' = ' + got[1][0] + '。']
      ], key: ops.join('') + ':' + ns.join(',')
    })
  }

  /* 添一对括号：把连着的 2 个以上的数括起来 */
  function wraps(ns, ops) {
    var out = [], n = ns.length
    for (var i = 0; i < n; i++) for (var j = i + 1; j < n; j++) {
      if (i === 0 && j === n - 1) continue
      out.push(ns.map(function (x, k) { return (k ? ops[k - 1] + ' ' : '') + (k === i ? '(' : '') + x + (k === j ? ')' : '') }).join(' '))
    }
    return out
  }
  function genKuo(s) {
    var d = s.difficulty, n = d === 'L1' ? 3 : 4, ns = [], ops = [], i
    for (i = 0; i < n; i++) { ns.push(U.rand() < 0.35 ? R(10, d === 'L1' ? 30 : 60) : R(2, 9)); if (i) ops.push(U.pick(OPS)) }
    if (!/[×÷]/.test(ops.join('')) || !/[+−]/.test(ops.join(''))) return null
    var plain = join(ns, ops), st0 = Z().stepsOf(plain, false)
    if (!st0) return null
    var ws = wraps(ns, ops), e = U.pick(ws), h = how(e), v = val(e)
    if (!h || v < 1 || v > 99 || same(v, st0.ans)) return null
    if (ws.filter(function (w) { return same(val(w), v) }).length !== 1) return null
    var big = v > st0.ans
    return mk('kuo', {
      stem: '添上一对括号，让等式成立：　' + plain + ' = ' + v, ans: e + ' = ' + v, fields: [['添好的算式', 'wide']],
      sol: [
        ['先算算', '不添括号，' + plain + ' = ' + st0.ans + '，比 ' + v + (big ? ' 小，要变大。' : ' 大，要变小。')],
        ['想一想', '括号能让加减先算。' + (/\(\d+ [×÷] \d+\)/.test(e) ? '这回括号要括住乘除，改变减的多少或者除的先后。' : '看看哪两个数先加、先减以后，再去乘除，正好得 ' + v + '。')],
        ['试一试', e + '：' + h + ' ✓']
      ], last: e + ' = ' + v + '。', key: plain + '=' + v
    })
  }

  var TOPIC = {
    id: 'tianfucc',
    no: '07',
    stage: 'L2A',
    name: '巧填算符：加减乘除',
    lesson: {
      v2: true,
      type: 'method',
      title: '巧填算符 · 方法讲解',
      goal: '四种符号都能填时，不乱猜：先看能不能除，再看得数大小，还会用括号改先后。',
      think: {
        q: '在 4 ○ 4 ○ 4 ○ 4 里填符号，怎样能得 8？（可以重复用）',
        a: '4 + 4 + 4 − 4 = 8。也可以 4 × 4 − 4 − 4 = 8。'
      },
      sections: [
        {
          kind: 'hook',
          paras: ['一年级填过「+」和「−」。现在多了「×」和「÷」，12 ○ 3 ○ 5 = 9，每个 ○ 有 4 种填法，全试一遍要 16 次！', '有没有办法少试几次？看看 12 和 3，它们有什么特别？']
        },
        {
          kind: 'move',
          name: '先看哪两个数能除',
          tip: '能除的地方很少，先把它找出来，要试的就少了。',
          steps: ['看挨着的两个数，前面的能不能除以后面的。', '看得数：比全加起来还大，就要用乘；小很多，就用减或除。', '挑一种试，按「先乘除、后加减」算一遍。'],
          pitfall: '填好以后一定要按运算顺序再算一遍，不能从左往右一路算。',
          variants: ['tian']
        },
        {
          kind: 'move',
          name: '大想乘，小想减和除',
          tip: '想让得数大，先想「×」；想让得数小，先想「−」和「÷」。',
          steps: ['两边都要填：先把数少的那一边能得的数写出来。', '求最大：「×」放在两个大数中间。', '「−」后面跟小的数，「÷」放在能除尽、又不吃亏的地方。'],
          pitfall: '两个数都比 1 大时，乘比加大（只有 2 和 2 一样）；可是和 1 相乘就没变大，加 1 反而更大。',
          variants: ['liang', 'da']
        },
        {
          kind: 'move',
          name: '添括号，改先后',
          tip: '括号里先算。想让加减抢在乘除前面，就给它括号。',
          steps: ['先不添括号算一遍，看比要的数大还是小。', '给加减添上括号，试着算。', '不对就换个地方，一处一处试。'],
          pitfall: '括住本来就先算的地方，得数不会变，等于没添。',
          variants: ['kuo']
        },
        {
          kind: 'pick',
          rows: [
            ['一排 ○，得数知道了', '先看哪两个数能除', ['tian']],
            ['两边都有 ○，或者问最大是几', '大想乘，小想减和除', ['liang', 'da']],
            ['符号都有了，得数不对', '添括号，改先后', ['kuo']]
          ]
        },
        { kind: 'chant', chant: '能除的先找到，得数大小很重要；要大想到乘，要小减除靠；先后不对添括号，填完再算不能少。' }
      ]
    },
    variants: [
      { id: 'tian', setting: 'vTcTian', label: '填 + − × ÷', idea: '先找挨着的能除的两个数，再看得数大小决定用乘还是用减和除，试好了按顺序再算一遍。', gen: U.retry(genTian) },
      { id: 'liang', setting: 'vTcLiang', label: '两边都填', idea: '先看数少的那一边能得到哪几个数，全写出来，再看另一边能凑出其中哪一个。', gen: U.retry(genLiang) },
      { id: 'da', setting: 'vTcDa', label: '每种用一次，最大是几', idea: '乘变大最快，先把乘号放在大的两个数中间，减号后面跟小数，除号放在能除尽的地方。', gen: U.retry(genDa) },
      { id: 'kuo', setting: 'vTcKuo', label: '添一对括号', idea: '先不添括号算一遍，看是大了还是小了，再给加减添括号让它先算，一处一处试。', gen: U.retry(U.retry(genKuo)) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '巧填算符练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  TOPIC._test = { allOps: allOps, wraps: wraps }
  root.SumSum.aoshu.topics.tianfucc = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
