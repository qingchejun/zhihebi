/**
 * 知识点「数字谜问题（基础篇）」（method 三招，2026-12-23 换新版讲解页；笔记 docs/xes-1ji/老课重做-数字谜（基础篇）.md）：
 *   第一招 直接算：一条算式只有一种符号。藏 1 个想加算减（one），藏 2 个平分、3 个以上从小试（same）；
 *   第二招 求一个，带一个：两条算式，先解只有一种符号的那条，再带进另一条（chain）；
 *   第三招 一对一对试：每条都有两种符号，没有一条能先解，按差从小试（pair）。
 * 同一个符号藏同一个数。全部先定答案再出题；解析列出来的每一步都是真算过的。
 * one 形式 a ○+b、b b+○；same 形式 n 个一样的，提高起可以再加一个看得见的数 b；
 * chain 形式 add 第一个符号加看得见的数、twin 两个一样的，挑战有 tri 三条三个符号；能先解的那条不一定排在前面。
 * key = one:形式:x,b；same:n,k,b；chain:形式:x,b,y,z；pair:小,差:问哪个。
 * 减法里藏数、括号里填几在一年级下；划掉一样的在「数字谜问题（提高篇）」，这里不出。
 * tools/check-aoshu-gen.js 的 checkShuzimi 从题干读算式，另写一套穷举重算。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var TOP = { L1: 9, L2: 20, L3: 40 } // 一个符号最多藏多大的数

  function retry(f) {
    return function (s) {
      for (var i = 0; i < 300; i++) { var x = f(s, s.difficulty || 'L1', U.diff(s).numMax); if (x) return x }
      return null
    }
  }
  function rep(x, n) { var a = []; for (var i = 0; i < n; i++) a.push(x); return a.join(' + ') }
  function pack(variant, theme, stem, sym, ans, sol, key) {
    sol.push({ tag: '答', text: sym + ' 是 ' + ans + '。' })
    return { topic: 'shuzimi', variant: variant, theme: theme, stem: stem + '。' + sym + ' 是几？', answer: ans, unit: '', ansLabel: '答：' + sym + ' 是', ansSuffix: '。', solution: sol, key: key }
  }

  /* ---------------- 第一招 · 藏了 1 个 ---------------- */
  function genOne(s, d, cap) {
    var X = U.pick(['○', '△', '□']), x = U.randInt(2, TOP[d]), b = U.randInt(2, TOP[d]), c = x + b
    if (c > cap || x === b || (d !== 'L1' && c <= 12)) return null
    var form = U.pick(['a', 'b'])
    return pack('one', form, (form === 'a' ? X + ' + ' + b : b + ' + ' + X) + ' = ' + c, X, x, [
      { tag: '想一想', text: form === 'a' ? '几加 ' + b + ' 得 ' + c + '？想的是加法，算的时候用减法。' : b + ' 加几得 ' + c + '？想的是加法，算的时候用减法。' },
      { tag: '算一算', text: c + ' − ' + b + ' = ' + x + '。' },
      { tag: '验一验', text: (form === 'a' ? x + ' + ' + b : b + ' + ' + x) + ' = ' + c + ' ✓' }
    ], 'one:' + form + ':' + x + ',' + b)
  }

  /* ---------------- 第一招 · 藏了几个一样的 ---------------- */
  /* n 个 X 一共 total，每个是 k：怎么想、怎么算 */
  function split(X, n, k) {
    var total = n * k
    if (n === 2) return '把 ' + total + ' 分成一样多的两份：' + total + ' = ' + k + ' + ' + k + '，' + X + ' = ' + k + '。'
    return '从小往大试：' + rep(k - 1, n) + ' = ' + (k - 1) * n + '，不够；' + rep(k, n) + ' = ' + total + '，正好。' + X + ' = ' + k + '。'
  }
  function genSame(s, d, cap) {
    var X = U.pick(['□', '○', '△']), n = d === 'L3' ? U.pick([2, 3, 4]) : U.pick([2, 3])
    var kTop = { 2: TOP[d], 3: { L1: 6, L2: 12, L3: 15 }[d], 4: 10 }[n], k = U.randInt(2, kTop)
    var b = d !== 'L1' && U.rand() < 0.5 ? U.randInt(1, 9) : 0, sum = n * k + b
    if (sum > cap || b === k) return null
    var words = { 2: '两个', 3: '三个', 4: '四个' }[n]
    var sol = [{ tag: '想一想', text: words + ' ' + X + ' 藏的是同一个数' + (b ? '。先把看得见的 ' + b + ' 拿走。' : n === 2 ? '，平分就行。' : '，从小往大试。') }]
    if (b) sol.push({ tag: '第 1 步', text: words + ' ' + X + ' 一共是 ' + sum + ' − ' + b + ' = ' + n * k + '。' })
    sol.push({ tag: b ? '第 2 步' : '算一算', text: split(X, n, k) })
    sol.push({ tag: '验一验', text: rep(k, n) + (b ? ' + ' + b : '') + ' = ' + sum + ' ✓' })
    return pack('same', n + (b ? '+' : ''), rep(X, n) + (b ? ' + ' + b : '') + ' = ' + sum, X, k, sol, 'same:' + n + ',' + k + ',' + b)
  }

  /* ---------------- 第二招 · 求一个，带一个 ---------------- */
  function genChain(s, d, cap) {
    var P = U.pick([['○', '△', '□'], ['△', '○', '□'], ['□', '△', '○'], ['□', '○', '△']]), X = P[0], Y = P[1], Z = P[2]
    var r = U.rand(), form = d === 'L1' ? (r < 0.6 ? 'add' : 'twin') : d === 'L2' ? (r < 0.5 ? 'add' : 'twin') : (r < 0.3 ? 'add' : r < 0.6 ? 'twin' : 'tri')
    var x = U.randInt(2, TOP[d]), y = U.randInt(1, TOP[d]), z = 0, b = 0
    if (form === 'twin') { if (x > 20) return null } else b = U.randInt(1, TOP[d])
    if (x === y || b === y || b === x) return null
    var s1 = form === 'twin' ? x + x : x + b, s2 = x + y
    if (form === 'tri') { z = U.randInt(1, TOP[d]); if (z === x || z === y) return null }
    if (Math.max(s1, s2, y + z) > cap) return null
    var e1 = (form === 'twin' ? X + ' + ' + X : X + ' + ' + b) + ' = ' + s1, e2 = X + ' + ' + Y + ' = ' + s2, e3 = Y + ' + ' + Z + ' = ' + (y + z)
    var tri = form === 'tri', swap = U.rand() < { L1: 0.4, L2: 0.5, L3: 0.6 }[d]
    var eqs = tri ? (swap ? [e3, e2, e1] : [e1, e2, e3]) : (swap ? [e2, e1] : [e1, e2])
    var ask = tri ? Z : Y, ans = tri ? z : y
    var sol = [
      { tag: '想一想', text: '找只有一种符号的那条先解：' + e1 + '，里面只有 ' + X + '。' },
      { tag: '第 1 步', text: form === 'twin' ? split(X, 2, x) : X + ' = ' + s1 + ' − ' + b + ' = ' + x + '。' },
      { tag: '第 2 步', text: '带进 ' + e2 + '：' + x + ' + ' + Y + ' = ' + s2 + '，' + Y + ' = ' + s2 + ' − ' + x + ' = ' + y + '。' }
    ]
    if (tri) sol.push({ tag: '第 3 步', text: '带进 ' + e3 + '：' + y + ' + ' + Z + ' = ' + (y + z) + '，' + Z + ' = ' + (y + z) + ' − ' + y + ' = ' + z + '。' })
    sol.push({ tag: '验一验', text: x + ' + ' + (form === 'twin' ? x : b) + ' = ' + s1 + ' ✓，' + x + ' + ' + y + ' = ' + s2 + ' ✓' + (tri ? '，' + y + ' + ' + z + ' = ' + (y + z) + ' ✓' : '') })
    return pack('chain', form, eqs.join('，'), ask, ans, sol, 'chain:' + form + ':' + x + ',' + b + ',' + y + ',' + z)
  }

  /* ---------------- 第三招 · 一对一对试 ---------------- */
  /* 小的数不大，试几对就到；ts 是试过的每一对 [小, 大, 和] */
  function pairTries(p, diff) {
    var ts = []
    for (var i = 1; i <= p; i++) ts.push([i, i + diff, 2 * i + diff])
    return ts
  }
  function genPair(s, d, cap) {
    var P = U.pick([['△', '○'], ['○', '△'], ['□', '○'], ['△', '□']]), A = P[0], B = P[1]
    var p = U.randInt(d === 'L1' ? 1 : 2, { L1: 4, L2: 5, L3: 6 }[d]), df = U.randInt(1, { L1: 9, L2: 20, L3: 40 }[d]), big = p + df, sum = big + p
    if (sum > cap) return null
    var askBig = U.rand() < 0.6
    return pack('pair', askBig ? 'big' : 'small', A + ' + ' + B + ' = ' + sum + '，' + A + ' − ' + B + ' = ' + df, askBig ? A : B, askBig ? big : p, [
      { tag: '想一想', text: '每条都有两种符号，没有一条能先解。看减法那条：' + A + ' 比 ' + B + ' 大 ' + df + '。' },
      { tag: '试一试', text: B + ' 从 1 开始试，' + A + ' 总比它大 ' + df + '，看加起来是不是 ' + sum + '：' + pairTries(p, df).map(function (t) { return t[1] + ' + ' + t[0] + ' = ' + t[2] + (t[2] === sum ? '，对了' : '，不够') }).join('；') + '。' },
      { tag: '验一验', text: big + ' + ' + p + ' = ' + sum + ' ✓，' + big + ' − ' + p + ' = ' + df + ' ✓' }
    ], 'pair:' + p + ',' + df + ':' + (askBig ? 'big' : 'small'))
  }

  /* ---------------- 讲解页的图：算式一行一行写，符号画成图形 ---------------- */
  /* rows = [[算式, 右边的话, 是否垫灰]]，算式里的符号后面写 =数 的小字标在图形里，如 '○7 + 3 = 10' */
  function eqSVG(rows, style) {
    var s = '', H = 26, W = 0
    rows.forEach(function (r, i) {
      var x = 6, y = i * H + 15, body = ''
      r[0].split(' ').forEach(function (tk) {
        var k = tk[0], v = tk.slice(1)
        if ('○△□'.indexOf(k) >= 0) {
          body += k === '○' ? '<circle cx="' + (x + 9) + '" cy="' + y + '" r="9" fill="#fff" stroke="#000" stroke-width="1.2"/>'
            : k === '□' ? '<rect x="' + x + '" y="' + (y - 9) + '" width="18" height="18" fill="#fff" stroke="#000" stroke-width="1.2"/>'
              : '<path d="M' + (x + 10) + ' ' + (y - 11) + 'L' + (x + 21) + ' ' + (y + 9) + 'H' + (x - 1) + 'Z" fill="#fff" stroke="#000" stroke-width="1.2"/>'
          if (v) body += '<text x="' + (x + (k === '△' ? 10 : 9)) + '" y="' + (y + (k === '△' ? 7 : 4.6)) + '" font-size="' + (k === '△' ? 11 : 13) + '" font-weight="bold" text-anchor="middle">' + v + '</text>'
          x += 24
        } else {
          var w = tk.length * 9
          body += '<text x="' + x + '" y="' + (y + 5.5) + '" font-size="16">' + tk + '</text>'
          x += w + 5
        }
      })
      if (r[2]) body = '<rect x="1" y="' + (y - 12.5) + '" width="' + (x + 1) + '" height="25" rx="4" fill="#e6e6e6"/>' + body
      if (r[1]) { body += '<text x="' + (x + 8) + '" y="' + (y + 4.5) + '" font-size="11">' + r[1] + '</text>'; x += 8 + r[1].length * 11 }
      W = Math.max(W, x)
      s += body
    })
    var h = rows.length * H + 4
    return '<svg style="' + style + '" viewBox="0 0 ' + (W + 4) + ' ' + h + '" width="' + Math.round((W + 4) * 1.6) + '" height="' + Math.round(h * 1.6) + '">' + s + '</svg>'
  }

  var SHUZIMI = {
    id: 'shuzimi',
    no: '12',
    stage: 'L1',
    name: '数字谜问题（基础篇）',
    lesson: {
      v2: true,
      type: 'method',
      title: '数字谜（基础）· 方法讲解',
      goal: '知道同一个符号藏着同一个数；会先看每条算式里有几种符号，再决定直接算、带一个，还是一对一对试。',
      think: {
        q: '□ + □ = △，△ + □ = 12。□ 和 △ 各是几？',
        a: '□ 是 4，△ 是 8。△ 就是两个 □，把第二条里的 △ 换成 □ + □：□ + □ + □ = 12，4 + 4 + 4 = 12，□ = 4，△ = 4 + 4 = 8。'
      },
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '数字躲进了图形里：○ + △ = 11，○ + 4 = 10。同一个图形，藏的是同一个数。△ 是几？先看哪一条？',
            '第一条里 ○ 和 △ 都不知道，定不下来。第二条只有 ○，能先算出来。找对先看哪一条，就能一个一个把数找出来。'
          ],
          figHTML: eqSVG([['○ + △ = 11', '两种符号'], ['○ + 4 = 10', '只有一种', true]], 'height:15mm;width:auto')
        },
        {
          kind: 'move',
          name: '直接算',
          tip: '一条算式里只有一种符号，就能直接算。先数一数它藏了几个。',
          steps: [
            '藏了 1 个，想加算减：○ + 3 = 10，想几加 3 得 10，算 10 − 3 = 7。',
            '藏了 2 个，平分：□ + □ = 10，分成一样多的两份，□ = 5。',
            '藏了 3 个，从小往大试：□ + □ + □ = 9，2 + 2 + 2 = 6 不够，3 + 3 + 3 = 9 正好，□ = 3。'
          ],
          pitfall: '同一个符号藏同一个数：□ + □ = 10 只能是 5 和 5，不能是 4 和 6。',
          figHTML: eqSVG([['○7 + 3 = 10', '想加算减'], ['□5 + □5 = 10', '平分'], ['□3 + □3 + □3 = 9', '从小试']], 'height:21mm;width:auto'),
          variants: ['one', 'same']
        },
        {
          kind: 'move',
          name: '求一个，带一个',
          tip: '有两条算式，有的里面藏了两种符号，直接算不出来：先解只有一种符号的那条，再带进另一条。',
          steps: [
            '○ + △ = 11，○ + 4 = 10：第二条只有 ○，先解它，○ = 10 − 4 = 6。',
            '两条里的 ○ 是同一个数，把 6 带进第一条：6 + △ = 11。',
            '△ = 11 − 6 = 5。代回去验一验：6 + 5 = 11，6 + 4 = 10。'
          ],
          pitfall: '能先解的那条不一定排在最前面，先看看每条里有几种符号。',
          figHTML: eqSVG([['○6 + △5 = 11', '② 再带进来'], ['○6 + 4 = 10', '① 先解它', true]], 'height:15mm;width:auto'),
          variants: ['chain']
        },
        {
          kind: 'move',
          name: '一对一对试',
          tip: '每条算式里都有两种符号，没有一条能先解：看减法知道差几，再从小往大一对一对试。',
          steps: [
            '△ + ○ = 8，△ − ○ = 2：看减法，△ 比 ○ 大 2。',
            '○ 从 1 开始试：3 + 1 = 4，不够；4 + 2 = 6，不够；5 + 3 = 8，对了。',
            '所以 △ = 5，○ = 3。两条都验一验：5 + 3 = 8，5 − 3 = 2。'
          ],
          pitfall: '试的每一对都要差 2，再看加起来对不对；两条算式都对，才算找到。',
          figHTML: eqSVG([['△3 + ○1 = 4', '不够'], ['△4 + ○2 = 6', '不够'], ['△5 + ○3 = 8', '对了', true]], 'height:21mm;width:auto'),
          variants: ['pair']
        },
        {
          kind: 'pick',
          rows: [
            ['一条算式，只有一种符号', '直接算', ['one', 'same']],
            ['几条算式，有一条只有一种符号', '求一个，带一个', ['chain']],
            ['一条加、一条减，每条都有两种符号', '一对一对试', ['pair']]
          ]
        },
        { kind: 'chant', chant: '一种图形直接算，求出一个带进去；条条都是两种的，一对一对从小试。' }
      ]
    },
    variants: [
      {
        id: 'one',
        setting: 'vSmOne',
        label: '藏了一个数（○ + 3 = 10）',
        idea: '想的是加法，算的时候用减法：几加 3 得 10，就算 10 − 3。',
        gen: retry(genOne)
      },
      {
        id: 'same',
        setting: 'vSmSame',
        label: '几个一样的数（□ + □ = 10）',
        idea: '同一个符号藏同一个数：两个就平分成一样多的两份，三个就从小往大一个一个试，试到正好。',
        lessonOk: function (q) { return q.theme === '3' },
        gen: retry(genSame)
      },
      {
        id: 'chain',
        setting: 'vSmChain',
        label: '两条算式（先解一条，再带进去）',
        idea: '先找只有一种符号的那条，求出它藏的数，再带进另一条，就只剩一种符号了。',
        lessonOk: function (q) { return q.theme === 'add' },
        gen: retry(genChain)
      },
      {
        id: 'pair',
        setting: 'vSmPair',
        label: '一条加、一条减（一对一对试）',
        idea: '减法那条说明大的比小的多几，就把差这么多的两个数从小往大一对一对试，看哪一对加起来正好。',
        lessonOk: function (q) { return /^pair:[23],/.test(q.key) },
        gen: retry(genPair)
      }
    ],
    generate: function (s) {
      return U.generateFrom(SHUZIMI.variants, s)
    },
    titleFor: function (s) {
      return '数字谜练习（基础）'
    }
  }

  SHUZIMI._test = { eqSVG: eqSVG, pairTries: pairTries }
  root.SumSum.aoshu.topics.shuzimi = SHUZIMI
  root.SumSum.aoshu.topicList.push(SHUZIMI)
})(typeof window !== 'undefined' ? window : globalThis)
