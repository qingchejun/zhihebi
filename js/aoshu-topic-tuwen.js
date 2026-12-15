/**
 * 知识点「图文代换」（一年级下 05，对照学而思秘籍 2 级第 4 讲「图文代换」好方法 1～6；拆题笔记 docs/xes-2ji/05-图文代换.md）。
 * 一上「等量代换」的「符号代换（○△ 求值）」、「数字谜问题（基础篇）」的「连环求解」已经讲了：先解只有一个符号的那条，再代进另一条。
 * 这课在它上面多三样：一条式子里同一个图形出现好几次、加加减减能抵消；把一个图形换成几个别的图形；一长一短打包。
 * method，三招：
 *   第一招 先算只有一个图形的：同一个图形出现几次就是几个它相加，+ 它 − 它抵消掉；算出来代进下一条（dai）。
 *   第二招 换成同一种：● = ▲ + ▲，就把 ● 换成两个 ▲，式子里只剩一种图形（huan）。
 *   第三招 一长一短打包：长式子里藏着整个短式子，把短式子打包换成它的得数（bao）。
 * 每题只问一个图形是几。答案穷举：每个图形试 1～40，所有式子都成立的组合恰好一种。
 * key 带全部式子，tools/check-aoshu-gen.js 的 checkTuwen 另写一套解析和穷举。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var SYM = ['●', '▲', '■', '★', '◆']

  function retry(f, n) {
    return function (s) {
      for (var i = 0; i < (n || 200); i++) { var x = f(s); if (x) return x }
      return null
    }
  }

  /* 式子：{ l: [项], r: [项] }，项 = ['+' | '−', 'A' | 数]。字母是图形，出题时映射成 ●▲■★ */
  function side(tokens, v) {
    var s = 0
    tokens.forEach(function (t) { var x = typeof t[1] === 'number' ? t[1] : v[t[1]]; s += t[0] === '+' ? x : -x })
    return s
  }
  function holds(eq, v) { return side(eq.l, v) === side(eq.r, v) }
  function txt(tokens, map) {
    return tokens.map(function (t, i) {
      var x = typeof t[1] === 'number' ? t[1] : map[t[1]]
      return (i ? ' ' + t[0] + ' ' : t[0] === '−' ? '− ' : '') + x
    }).join('')
  }
  function eqTxt(eq, map) { return txt(eq.l, map) + ' = ' + txt(eq.r, map) }
  function rep(L, k) { var a = []; for (var i = 0; i < k; i++) a.push(['+', L]); return a }
  function num(n) { return [['+', n]] }
  /* 所有字母各试 1～40，返回满足全部式子的解 */
  function solve(eqs, letters) {
    var out = []
    var v = {}
    function rec(i) {
      if (out.length > 1) return
      if (i === letters.length) { if (eqs.every(function (e) { return holds(e, v) })) out.push(JSON.parse(JSON.stringify(v))); return }
      for (var x = 1; x <= 40; x++) { v[letters[i]] = x; rec(i + 1) }
    }
    rec(0)
    return out
  }
  function mapFor(letters) {
    var sy = U.shuffled(SYM)
    var m = {}
    letters.forEach(function (L, i) { m[L] = sy[i] })
    return m
  }
  function distinct(v) { var a = Object.keys(v).map(function (k) { return v[k] }); return new Set(a).size === a.length }
  function make(variant, eqs, letters, v, ask, sol, map) {
    var sols = solve(eqs, letters)
    if (sols.length !== 1) return null
    var lines = eqs.map(function (e) { return eqTxt(e, map) })
    var stem = '相同的图形代表相同的数，不同的图形代表不同的数。' + lines.join('；') + '。' + map[ask] + ' 代表几？'
    var stemHTML = '相同的图形代表相同的数，不同的图形代表不同的数。<div class="tw-eqs">' + lines.map(function (l) { return '<div>' + l + '</div>' }).join('') + '</div>' + map[ask] + ' 代表几？'
    return {
      topic: 'tuwen', variant: variant,
      stem: stem, stemHTML: stemHTML,
      answer: v[ask], unit: '', ansLabel: '答：', ansSuffix: '', ansFields: [map[ask] + ' ='],
      solution: sol.concat([{ tag: '答', text: map[ask] + ' = ' + v[ask] }]),
      key: variant + ':' + eqs.map(function (e) { return eqTxt(e, { A: 'A', B: 'B', C: 'C' }) }).join(';') + ':' + ask
    }
  }

  /* ================= ① 先算只有一个图形的 ================= */
  function genDai(s) {
    var d = s.difficulty || 'L1'
    var letters = d === 'L3' ? ['A', 'B', 'C'] : ['A', 'B']
    var v = { A: R(2, d === 'L1' ? 9 : 15), B: R(2, d === 'L1' ? 12 : 20) }
    if (d === 'L3') v.C = R(2, 20)
    if (!distinct(v)) return null
    var map = mapFor(letters)
    var a = map.A, b = map.B
    var e1, t1, sol = []
    var form = d === 'L1' ? U.pick(['k', 'kc']) : U.pick(['cancel', 'sub', 'kc'])
    if (form === 'k') { var k = R(2, 3); e1 = { l: rep('A', k), r: num(k * v.A) }; t1 = k + ' 个 ' + a + ' 是 ' + k * v.A + '：' + a + ' = ' + v.A + '（' + rep(v.A, k).map(function (x) { return x[1] }).join(' + ') + ' = ' + k * v.A + '）' }
    else if (form === 'kc') {
      var k2 = R(2, 3), c = R(2, 15), tot = k2 * v.A + c
      if (U.rand() < 0.5) { e1 = { l: [['+', c]].concat(rep('A', k2)), r: num(tot) } } else { var r1 = R(2, tot - 2); e1 = { l: rep('A', k2).concat([['+', c]]), r: [['+', r1], ['+', tot - r1]] } }
      t1 = '先算能算的：' + k2 + ' 个 ' + a + ' 加 ' + c + ' 是 ' + tot + '，' + k2 + ' 个 ' + a + ' 是 ' + tot + ' − ' + c + ' = ' + (k2 * v.A) + '，' + a + ' = ' + v.A
    } else if (form === 'cancel') {
      if (v.A < 5) return null
      var x1 = R(2, v.A - 2)
      e1 = { l: [['+', 'A'], ['+', 'A'], ['−', 'A']], r: [['+', x1], ['+', v.A - x1]] }
      t1 = a + ' + ' + a + ' − ' + a + '：加了一个 ' + a + ' 又减掉一个，抵消了，就剩一个 ' + a + '。右边 ' + x1 + ' + ' + (v.A - x1) + ' = ' + v.A + '，所以 ' + a + ' = ' + v.A
    } else {
      var big = 2 * v.A + R(2, 12)
      e1 = { l: [['+', big], ['−', 'A'], ['−', 'A']], r: num(big - 2 * v.A) }
      t1 = big + ' 减去两个 ' + a + ' 剩 ' + (big - 2 * v.A) + '，两个 ' + a + ' 是 ' + big + ' − ' + (big - 2 * v.A) + ' = ' + 2 * v.A + '，' + a + ' = ' + v.A
    }
    sol.push({ tag: '想一想', text: '先找只有一种图形的那条式子：' + eqTxt(e1, map) + '。' })
    sol.push({ tag: '算一算', text: t1 + '。' })
    var e2
    var f2 = d === 'L1' ? U.pick(['add', 'sub']) : U.pick(['add2', 'sub', 'add'])
    if (f2 === 'add') { e2 = { l: [['+', 'A'], ['+', 'B']], r: num(v.A + v.B) }; sol.push({ tag: '代进去', text: eqTxt(e2, map) + '，' + a + ' 换成 ' + v.A + '：' + b + ' = ' + (v.A + v.B) + ' − ' + v.A + ' = ' + v.B + '。' }) }
    else if (f2 === 'sub') { if (v.B <= v.A) return null; e2 = { l: [['+', 'B'], ['−', 'A']], r: num(v.B - v.A) }; sol.push({ tag: '代进去', text: eqTxt(e2, map) + '，' + a + ' 换成 ' + v.A + '：' + b + ' = ' + (v.B - v.A) + ' + ' + v.A + ' = ' + v.B + '。' }) }
    else { e2 = { l: [['+', 'A'], ['+', 'B'], ['+', 'B']], r: num(v.A + 2 * v.B) }; sol.push({ tag: '代进去', text: eqTxt(e2, map) + '，' + a + ' 换成 ' + v.A + '：两个 ' + b + ' 是 ' + (v.A + 2 * v.B) + ' − ' + v.A + ' = ' + 2 * v.B + '，' + b + ' = ' + v.B + '。' }) }
    var eqs = [e1, e2], ask = 'B'
    if (d === 'L3') {
      var cc = map.C
      if (v.C === v.B) return null
      var e3 = U.rand() < 0.5 ? { l: [['+', 'C'], ['+', 'C'], ['−', 'B']], r: num(2 * v.C - v.B) } : { l: [['+', 'B'], ['+', 'C'], ['+', 'C']], r: num(v.B + 2 * v.C) }
      if (side(e3.r, v) < 1) return null
      sol.push({ tag: '再代', text: eqTxt(e3, map) + '，' + b + ' 换成 ' + v.B + '：两个 ' + cc + ' 是 ' + (e3.l[2][0] === '−' ? (2 * v.C - v.B) + ' + ' + v.B : (v.B + 2 * v.C) + ' − ' + v.B) + ' = ' + 2 * v.C + '，' + cc + ' = ' + v.C + '。' })
      eqs = U.shuffled([e1, e2, e3]); ask = 'C'
      if (eqs[0] === e1) return null /* 别把能先算的那条放第一个，要孩子自己找 */
    } else if (U.rand() < 0.5) eqs = [e2, e1]
    sol.push({ tag: '验一验', text: '把 ' + letters.map(function (L) { return map[L] + ' = ' + v[L] }).join('、') + ' 代回每条式子，都对。' })
    return make('dai', eqs, letters, v, ask, sol, map)
  }

  /* ================= ② 换成同一种 ================= */
  function genHuan(s) {
    var d = s.difficulty || 'L1'
    var map, v, eqs, ask, sol = []
    if (d !== 'L3') {
      var k = d === 'L1' ? 2 : U.pick([2, 3])
      v = { B: R(2, d === 'L1' ? 6 : 9) }
      v.A = k * v.B
      map = mapFor(['A', 'B'])
      var a = map.A, b = map.B
      var e1 = { l: [['+', 'A']], r: rep('B', k) }
      var form = d === 'L1' ? 'sum' : U.pick(['sum', 'sum2', 'diff'])
      var e2, many
      if (form === 'sum') { e2 = { l: [['+', 'A'], ['+', 'B']], r: num(v.A + v.B) }; many = k + 1 }
      else if (form === 'sum2') { e2 = { l: [['+', 'A'], ['+', 'B'], ['+', 'B']], r: num(v.A + 2 * v.B) }; many = k + 2 }
      else { e2 = { l: [['+', 'A'], ['−', 'B']], r: num(v.A - v.B) }; many = k - 1 }
      var tot = side(e2.r, v)
      sol.push({ tag: '想一想', text: '两条式子里都有两种图形，哪条都算不出来。' + eqTxt(e1, map) + '：一个 ' + a + ' 能换成 ' + k + ' 个 ' + b + '。' })
      sol.push({ tag: '换一换', text: eqTxt(e2, map) + ' 里的 ' + a + ' 换成 ' + k + ' 个 ' + b + '，' + (form === 'diff' ? k + ' 个 ' + b + ' 减去 1 个 ' + b + '，剩 ' + many + ' 个 ' + b : '一共 ' + many + ' 个 ' + b) + '，是 ' + tot + '。' })
      sol.push({ tag: '算一算', text: many + ' 个 ' + b + ' 是 ' + tot + '：' + b + ' = ' + v.B + '（' + rep(v.B, many).map(function (x) { return x[1] }).join(' + ') + ' = ' + tot + '）；' + a + ' = ' + rep(v.B, k).map(function (x) { return x[1] }).join(' + ') + ' = ' + v.A + '。' })
      eqs = U.rand() < 0.5 ? [e2, e1] : [e1, e2]
      ask = U.pick(['A', 'B'])
      sol.push({ tag: '验一验', text: eqTxt(e2, map).replace(new RegExp(a, 'g'), v.A).replace(new RegExp(b, 'g'), v.B) + '，对了。' })
      return make('huan', eqs, ['A', 'B'], v, ask, sol, map)
    }
    /* 挑战：一层一层换（■ = ▲ + ▲，▲ = ★ + ★，★ + ★ + ★ + ■ = 35） */
    v = { C: R(2, 5) }
    var k1 = U.pick([2, 3]), k2 = 2
    v.B = k1 * v.C
    v.A = k2 * v.B
    map = mapFor(['A', 'B', 'C'])
    var m = R(1, 3)
    var eA = { l: [['+', 'A']], r: rep('B', k2) }
    var eB = { l: [['+', 'B']], r: rep('C', k1) }
    var eS = { l: rep('C', m).concat([['+', 'A']]), r: num(m * v.C + v.A) }
    var cnt = m + k2 * k1
    if (side(eS.r, v) > 60) return null
    sol.push({ tag: '想一想', text: '一层一层换，把式子里全换成最小的 ' + map.C + '。' })
    sol.push({ tag: '换一换', text: '1 个 ' + map.A + ' = ' + k2 + ' 个 ' + map.B + '，1 个 ' + map.B + ' = ' + k1 + ' 个 ' + map.C + '，所以 1 个 ' + map.A + ' = ' + (k2 * k1) + ' 个 ' + map.C + '。' })
    sol.push({ tag: '算一算', text: eqTxt(eS, map) + ' 里一共 ' + m + ' + ' + (k2 * k1) + ' = ' + cnt + ' 个 ' + map.C + '，是 ' + side(eS.r, v) + '，' + map.C + ' = ' + v.C + '；' + map.B + ' = ' + v.B + '，' + map.A + ' = ' + v.A + '。' })
    eqs = U.shuffled([eS, eA, eB])
    ask = U.pick(['A', 'B', 'C'])
    return make('huan', eqs, ['A', 'B', 'C'], v, ask, sol, map)
  }

  /* ================= ③ 一长一短打包 ================= */
  function genBao(s) {
    var d = s.difficulty || 'L1'
    var v = { A: R(2, d === 'L1' ? 8 : 12), B: R(2, d === 'L1' ? 8 : 12) }
    if (v.A === v.B) return null
    var sol = []
    if (d !== 'L3') {
      var map = mapFor(['A', 'B'])
      var a = map.A, b = map.B
      var ka = R(1, 2), kb = R(1, 2)
      if (ka + kb < 3 && d !== 'L1') return null
      var short = U.shuffled(rep('A', ka).concat(rep('B', kb)))
      var addL = d === 'L1' ? 'B' : U.pick(['A', 'B'])
      var addK = d === 'L1' ? 1 : R(1, 2)
      var long = U.shuffled(short.concat(rep(addL, addK)))
      var eS = { l: short, r: num(side(short, v)) }
      var eL = { l: long, r: num(side(long, v)) }
      var other = addL === 'A' ? 'B' : 'A'
      var ask = d === 'L1' ? U.pick([addL, other]) : other
      var sv = side(short, v), lv = side(long, v)
      sol.push({ tag: '想一想', text: '两条式子都有两种图形。比一比：长的那条比短的多了 ' + addK + ' 个 ' + map[addL] + '，其余正好是整条短式子。' })
      sol.push({ tag: '打包', text: '把长式子里的「' + txt(short, map) + '」打包换成 ' + sv + '：' + sv + (addK === 2 ? ' + ' + map[addL] + ' + ' + map[addL] : ' + ' + map[addL]) + ' = ' + lv + '。' })
      sol.push({ tag: '算一算', text: (addK === 2 ? '两个 ' + map[addL] + ' 是 ' + lv + ' − ' + sv + ' = ' + (lv - sv) + '，' : '') + map[addL] + ' = ' + v[addL] + '。' })
      var ko = short.filter(function (t) { return t[1] === other }).length, kl = short.length - ko
      sol.push({ tag: '代进去', text: '短式子里 ' + kl + ' 个 ' + map[addL] + ' 是 ' + kl * v[addL] + '，' + (ko > 1 ? ko + ' 个 ' + map[other] + ' 是 ' + sv + ' − ' + kl * v[addL] + ' = ' + ko * v[other] + '，' : '') + map[other] + ' = ' + v[other] + '。' })
      return make('bao', U.rand() < 0.5 ? [eS, eL] : [eL, eS], ['A', 'B'], v, ask, sol, map)
    }
    /* 挑战：三种图形三条式子（长 = 中 + 两个某图形；短的三种各一个） */
    v.C = R(2, 12)
    if (v.C === v.A || v.C === v.B) return null
    var map3 = mapFor(['A', 'B', 'C'])
    /* 短：三种各一个；中 = 短 + 几个 Y；长 = 中 + 两个 X。两次打包各剩一种图形 */
    var XY = U.shuffled(['A', 'B', 'C'])
    var X = XY[0], Y = XY[1], Z = XY[2]
    var ky = R(1, 2)
    var sht = U.shuffled([['+', 'A'], ['+', 'B'], ['+', 'C']])
    var mid = U.shuffled(sht.concat(rep(Y, ky)))
    var lng = U.shuffled(mid.concat(rep(X, 2)))
    var eM = { l: mid, r: num(side(mid, v)) }, eLg = { l: lng, r: num(side(lng, v)) }, eSh = { l: sht, r: num(side(sht, v)) }
    var ask3 = U.pick([Y, Z])
    sol.push({ tag: '想一想', text: '三条式子三种图形，一条比一条长。最长的那条里藏着整条「' + txt(mid, map3) + '」，多出两个 ' + map3[X] + '。' })
    sol.push({ tag: '打包', text: side(lng, v) + ' − ' + side(mid, v) + ' = ' + 2 * v[X] + '，两个 ' + map3[X] + ' 是 ' + 2 * v[X] + '，' + map3[X] + ' = ' + v[X] + '。' })
    sol.push({ tag: '再打包', text: '中间那条里藏着整条「' + txt(sht, map3) + '」，多出 ' + ky + ' 个 ' + map3[Y] + '：' + side(mid, v) + ' − ' + side(sht, v) + ' = ' + ky * v[Y] + '，' + map3[Y] + ' = ' + v[Y] + '。' })
    sol.push({ tag: '代进去', text: txt(sht, map3) + ' = ' + side(sht, v) + '，' + map3[Z] + ' = ' + side(sht, v) + ' − ' + v[X] + ' − ' + v[Y] + ' = ' + v[Z] + '。' })
    return make('bao', U.shuffled([eM, eLg, eSh]), ['A', 'B', 'C'], v, ask3, sol, map3)
  }

  var TOPIC = {
    id: 'tuwen',
    no: '05',
    stage: 'L1B',
    name: '图文代换',
    lesson: {
      v2: true,
      type: 'method',
      think: { q: '★ + ★ + ★ + ■ = 35；■ = ▲ + ▲；▲ = ★ + ★。★、▲、■ 各是几？', a: '★ = 5，▲ = 10，■ = 20。■ = 两个 ▲ = 4 个 ★，第一条就是 7 个 ★ 是 35，★ = 5。' },
      title: '图文代换 · 方法讲解',
      goal: '算式里藏着图形：先算只有一种图形的那条（同一个图形出现几次、加了又减掉的要看清），再代进去；两条都算不了，就把图形换成同一种，或者把长式子里的短式子打包换成得数。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '「等量代换」那一课学过：先解只有一个符号的那条，再代进另一条。',
            '可 ● = ▲ + ▲、● + ▲ = 12 两条都有两种图形，哪条先算？把 ● 换成两个 ▲：▲ + ▲ + ▲ = 12，▲ = 4，● = 8。'
          ]
        },
        {
          kind: 'move',
          name: '先算只有一种图形的',
          tip: '先找只有一种图形的那条式子，算出这个图形，再代进别的式子。',
          steps: [
            '同一个图形出现几次，就是几个它相加：▲ + ▲ + ▲ = 9，▲ = 3。',
            '加了一个又减掉一个，就抵消了：▲ + ▲ − ▲ 就是一个 ▲。',
            '算出来的数代进下一条，下一条就只剩一种图形了。'
          ],
          pitfall: '12 − ● − ● = 2：不是 ● = 10，是两个 ● 一共 10，● = 5。',
          variants: ['dai']
        },
        {
          kind: 'move',
          name: '换成同一种',
          tip: '每条式子都有两种图形，算不了：看哪条说「一个 ● 等于几个 ▲」，就把 ● 换成几个 ▲。',
          steps: [
            '找「● = ▲ + ▲」这样的式子：1 个 ● 能换 2 个 ▲。',
            '把另一条里的 ● 全换掉，数一数一共几个 ▲。',
            '几个 ▲ 是多少，算出 ▲，再算 ●。'
          ],
          pitfall: '● − ▲ = 8，● = ▲ + ▲：两个 ▲ 减一个 ▲ 剩一个 ▲，▲ = 8，● = 16。',
          variants: ['huan']
        },
        {
          kind: 'move',
          name: '一长一短打包',
          tip: '一条长、一条短，长的里面藏着整条短的：把短式子打个包，换成它的得数。',
          steps: [
            '比一比：长式子比短式子多了哪几个图形。',
            '长式子里和短式子一样的那部分，打包换成短式子的得数。',
            '剩下的就只有一种图形，算出来再代回短式子。'
          ],
          pitfall: '刀 + 刀 + 剪 = 14，剪 + 剪 + 刀 + 刀 = 18：长的里藏着「刀 + 刀 + 剪」，打包成 14，剪 = 18 − 14 = 4，刀 = 5。',
          variants: ['bao']
        },
        {
          kind: 'pick',
          rows: [
            ['有一条式子只有一种图形', '先算只有一种图形的', ['dai']],
            ['有「● = ▲ + ▲」这样的式子', '换成同一种', ['huan']],
            ['长式子里藏着整条短式子', '一长一短打包', ['bao']]
          ]
        },
        { kind: 'chant', chant: '先找一种图形算，几个相加看清楚，加了又减抵消掉；一个换几个，换成同一种；一长一短，短的打包带进长。' }
      ]
    },
    variants: [
      { id: 'dai', setting: 'vTwDai', label: '先算只有一种图形的', idea: '找只有一种图形的式子先算：出现几次就是几个它相加，加了又减的抵消掉；算出来代进下一条。', gen: retry(genDai) },
      { id: 'huan', setting: 'vTwHuan', label: '换成同一种', idea: '找「一个 ● 等于几个 ▲」的式子，把另一条里的 ● 换成 ▲，数清一共几个 ▲，就能算出来。', gen: retry(genHuan) },
      { id: 'bao', setting: 'vTwBao', label: '一长一短打包', idea: '长式子里藏着整条短式子：打包换成短式子的得数，剩下一种图形先算，再代回去。', gen: retry(genBao) }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '图文代换练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    }
  }

  TOPIC._test = { solve: solve, holds: holds }
  root.SumSum.aoshu.topics.tuwen = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
