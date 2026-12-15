/**
 * 知识点「括号里填几」（一年级下 02，对照学而思秘籍 2 级第 2 讲「巧填算符初步」好方法 1～3；拆题笔记 docs/xes-2ji/02-巧填算符初步.md）。
 * method，三招：
 *   第一招 加减互逆：能算的先算出来，再从最后一步倒着想，用加减法互逆求 (　) 里的数（hu）。
 *   第二招 不等号先当等号：(　) 里不止一个数能填 —— 先把 > < 当成 = 求出那个数，再看 (　) 变大式子变大还是变小，
 *         往哪边挪一个就是最大 / 最小能填几（bu）。
 *   第三招 凑成和相等：四个数填 □ + □ − □ = □，变成 □ + □ = □ + □，找和相等的两组；减号后面的数和等号后面的数同一组（he）。
 * 好方法 4～6（填算符：倒推、加减抵消）留给一下 03「巧填算符：倒推和抵消」。
 * 答案全部穷举：hu 试 0～200 恰好一个成立；bu 试 0～200 列出能填的数，问的那一头必须是「当成等号」挪一个；
 * he 枚举所有填法，问的那个位置只能是一个数。key 带全部参数，tools/check-aoshu-gen.js 的 checkTianshu 另写一套重算。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var BL = '(　)'

  function retry(f, n) {
    return function (s) {
      for (var i = 0; i < (n || 120); i++) { var x = f(s); if (x) return x }
      return null
    }
  }

  /* 式子：{ t: [数或 'x', …], o: ['+' | '−', …] }，从左往右算，中间不许出负数 */
  function evalE(e, x) {
    var v = e.t[0] === 'x' ? x : e.t[0]
    if (v < 0) return NaN
    for (var i = 1; i < e.t.length; i++) {
      var t = e.t[i] === 'x' ? x : e.t[i]
      v = e.o[i - 1] === '+' ? v + t : v - t
      if (v < 0) return NaN
    }
    return v
  }
  /* 从左往右算的每一步最大是几（中间数也不超出这一档的范围） */
  function peak(e, x) {
    var v = e.t[0] === 'x' ? x : e.t[0], m = v
    for (var i = 1; i < e.t.length; i++) {
      var t = e.t[i] === 'x' ? x : e.t[i]
      v = e.o[i - 1] === '+' ? v + t : v - t
      m = Math.max(m, v, t)
    }
    return m
  }
  function show(e) {
    return e.t.map(function (t, i) { return (i ? ' ' + e.o[i - 1] + ' ' : '') + (t === 'x' ? BL : t) }).join('')
  }
  /* 两边的数不能有重样的（13 + (　) = 13 + 6 一眼看穿） */
  function distinct(ts) {
    var ns = ts.filter(function (t) { return t !== 'x' })
    return new Set(ns).size === ns.length
  }
  function hasX(e) { return e.t.indexOf('x') >= 0 }
  /* 随机拼一个值为 v 的两项式子 a ± b（数都在 lo～hi） */
  function splitTo(v, lo, hi) {
    if (U.rand() < 0.5) {
      var a = R(lo, Math.min(hi, v - lo))
      if (a < lo || v - a < lo) return null
      return { t: [a, v - a], o: ['+'] }
    }
    var b = R(lo, Math.min(hi, 20))
    if (v + b > hi) return null
    return { t: [v + b, b], o: ['−'] }
  }

  /* ---------- 解析：倒着想（hu、bu 共用）。e 是带 x 的一边，V 是它要等于的数 ---------- */
  function backSteps(e, V) {
    var lines = []
    var p = e.t.indexOf('x')
    var cur = { t: e.t.slice(), o: e.o.slice() }
    /* x 前面有两个以上的数：先把能算的算出来 */
    if (p >= 2) {
      var K0 = evalE({ t: cur.t.slice(0, p), o: cur.o.slice(0, p - 1) })
      lines.push(['先算能算的', show({ t: cur.t.slice(0, p), o: cur.o.slice(0, p - 1) }) + ' = ' + K0 + '，式子变成 ' + show({ t: [K0].concat(cur.t.slice(p)), o: cur.o.slice(p - 1) }) + ' = ' + V])
      cur = { t: [K0].concat(cur.t.slice(p)), o: cur.o.slice(p - 1) }
      p = 1
    }
    /* 从最后一步倒着去掉 */
    while (cur.t.length - 1 > p) {
      var last = cur.t[cur.t.length - 1], op = cur.o[cur.o.length - 1]
      var nv = op === '+' ? V - last : V + last
      var rest = { t: cur.t.slice(0, -1), o: cur.o.slice(0, -1) }
      lines.push(['倒着想', show(rest) + (op === '+' ? ' 加上 ' : ' 减去 ') + last + ' 得 ' + V + '，所以 ' + show(rest) + ' = ' + V + (op === '+' ? ' − ' : ' + ') + last + ' = ' + nv])
      V = nv
      cur = rest
    }
    var x
    if (cur.t.length === 1) x = V
    else if (p === 0) {
      var b = cur.t[1]
      x = cur.o[0] === '+' ? V - b : V + b
      lines.push(['加减互逆', cur.o[0] === '+' ? BL + ' + ' + b + ' = ' + V + '：一个加数 = 和 − 另一个加数，' + V + ' − ' + b + ' = ' + x : BL + ' − ' + b + ' = ' + V + '：被减数 = 差 + 减数，' + V + ' + ' + b + ' = ' + x])
    } else {
      var a = cur.t[0]
      x = cur.o[0] === '+' ? V - a : a - V
      lines.push(['加减互逆', cur.o[0] === '+' ? a + ' + ' + BL + ' = ' + V + '：一个加数 = 和 − 另一个加数，' + V + ' − ' + a + ' = ' + x : a + ' − ' + BL + ' = ' + V + '：减数 = 被减数 − 差，' + a + ' − ' + V + ' = ' + x])
    }
    return { lines: lines, x: x }
  }

  /* ================= ① 加减互逆：括号里填几 ================= */
  function genHu(s) {
    var d = s.difficulty || 'L1'
    var hi = d === 'L1' ? 20 : d === 'L2' ? 50 : 100
    var n = d === 'L1' ? 2 : 3
    var x = R(d === 'L1' ? 2 : 5, d === 'L1' ? 15 : d === 'L2' ? 35 : 80)
    var t = [], o = []
    for (var i = 0; i < n; i++) t.push(R(2, d === 'L1' ? 15 : d === 'L2' ? 30 : 60))
    for (var j = 0; j < n - 1; j++) o.push(U.pick(['+', '−']))
    t[R(0, n - 1)] = 'x'
    var L = { t: t, o: o }
    var V = evalE(L, x)
    if (!(V >= 2) || V > hi) return null
    /* 所有中间数都不超过上限 */
    for (var k = 0; k < n; k++) if (t[k] !== 'x' && t[k] > hi) return null
    var Rt = d === 'L1' ? (U.rand() < 0.5 ? { t: [V], o: [] } : splitTo(V, 2, hi)) : d === 'L2' ? (U.rand() < 0.4 ? { t: [V], o: [] } : splitTo(V, 2, hi)) : splitTo(V, 3, hi)
    if (!Rt) return null
    if (!distinct(L.t.concat(Rt.t))) return null
    if (peak(L, x) > hi || peak(Rt) > hi) return null
    /* 只能有一个数能填 */
    var sols = []
    for (var y = 0; y <= 200; y++) if (evalE(L, y) === V) sols.push(y)
    if (sols.length !== 1 || sols[0] !== x) return null
    var swap = d === 'L3' && U.rand() < 0.3
    var expr = swap ? show(Rt) + ' = ' + show(L) : show(L) + ' = ' + show(Rt)
    var sol = []
    if (Rt.t.length > 1) sol.push({ tag: '想一想', text: '先算能算的一边：' + show(Rt) + ' = ' + V + '，所以 ' + show(L) + ' = ' + V + '。' })
    else sol.push({ tag: '想一想', text: show(L) + ' = ' + V + '，从最后一步倒着想。' })
    var bk = backSteps(L, V)
    bk.lines.forEach(function (ln) { sol.push({ tag: ln[0], text: ln[1] }) })
    sol.push({ tag: '验一验', text: show(L).replace(BL, String(x)) + ' = ' + V + '，对了。' })
    sol.push({ tag: '答', text: BL + ' 里填 ' + x })
    return {
      topic: 'tianshu', variant: 'hu',
      stem: '在 (　) 里填上合适的数：' + expr,
      answer: x, unit: '', ansLabel: '答：(　) 里填', ansSuffix: '', ansFields: ['(　) 里填'],
      solution: sol, key: 'hu:' + expr.replace(/ /g, '').replace(BL, 'x')
    }
  }

  /* ================= ② 不等号先当等号 ================= */
  function genBu(s) {
    var d = s.difficulty || 'L1'
    var hi = d === 'L1' ? 20 : d === 'L2' ? 50 : 100
    var nx = d === 'L3' ? 3 : 2
    var x0 = R(2, d === 'L1' ? 15 : d === 'L2' ? 35 : 70)
    var t = [], o = []
    for (var i = 0; i < nx; i++) t.push(R(2, d === 'L1' ? 15 : 30))
    for (var j = 0; j < nx - 1; j++) o.push(U.pick(['+', '−']))
    t[nx === 3 ? R(1, 2) : R(0, 1)] = 'x'
    var X = { t: t, o: o }
    var E = evalE(X, x0)
    if (!(E >= 3) || E > hi) return null
    var other = d === 'L1' ? { t: [E], o: [] } : d === 'L2' ? splitTo(E, 2, hi) : (U.rand() < 0.5 ? splitTo(E, 2, hi) : null)
    if (d === 'L3' && !other) {
      /* 挑战：另一边也是三个数 */
      var a = R(5, 40), b = R(2, 20)
      var c = a + b - E
      if (c < 2 || c > 40) return null
      other = { t: [a, b, c], o: ['+', '−'] }
    }
    if (!other) return null
    if (!distinct(X.t.concat(other.t))) return null
    if (peak(X, x0) > hi || peak(other) > hi) return null
    var sym = U.pick(['>', '<'])
    var xLeft = U.rand() < (d === 'L1' ? 0.7 : 0.6)
    /* 能填的数：试 0～200 */
    var ok = []
    var O = evalE(other)
    for (var y = 0; y <= 200; y++) {
      var v = evalE(X, y)
      if (isNaN(v)) continue
      var lv = xLeft ? v : O, rv = xLeft ? O : v
      if (sym === '>' ? lv > rv : lv < rv) ok.push(y)
    }
    if (!ok.length) return null
    for (var q = 1; q < ok.length; q++) if (ok[q] !== ok[q - 1] + 1) return null
    var lo = ok[0], top = ok[ok.length - 1]
    var ask, ans
    if (top === x0 - 1 && top < 200) { ask = 'max'; ans = top } else if (lo === x0 + 1) { ask = 'min'; ans = lo } else return null
    if (ans < 2) return null
    var expr = xLeft ? show(X) + ' ' + sym + ' ' + show(other) : show(other) + ' ' + sym + ' ' + show(X)
    /* x 变大，带 x 的一边变大还是变小 */
    var up = evalE(X, x0 + 1) > E
    var want = xLeft ? (sym === '>' ? 'big' : 'small') : (sym === '>' ? 'small' : 'big')
    var sol = []
    if (other.t.length > 1) sol.push({ tag: '想一想', text: '先算能算的一边：' + show(other) + ' = ' + E + '。' })
    sol.push({ tag: '当成等号', text: '先把「' + sym + '」当成「=」：' + show(X) + ' = ' + E + '。' })
    backSteps(X, E).lines.forEach(function (ln) { sol.push({ tag: ln[0], text: ln[1] }) })
    sol.push({ tag: '再想', text: '填 ' + x0 + ' 时两边正好一样大。' + BL + ' 越大，' + show(X) + (up ? ' 越大' : ' 越小') + '；要它比 ' + E + (want === 'big' ? ' 大' : ' 小') + '，' + BL + ' 就要比 ' + x0 + (ans > x0 ? ' 大' : ' 小') + '。' })
    sol.push({ tag: '验一验', text: '填 ' + ans + '：' + show(X).replace(BL, String(ans)) + ' = ' + evalE(X, ans) + '，' + (want === 'big' ? '比 ' + E + ' 大' : '比 ' + E + ' 小') + '，对；填 ' + x0 + ' 就相等了，不行。' })
    sol.push({ tag: '答', text: BL + ' 里' + (ask === 'max' ? '最大' : '最小') + '能填 ' + ans })
    return {
      topic: 'tianshu', variant: 'bu',
      stem: expr + '，(　) 里' + (ask === 'max' ? '最大' : '最小') + '能填几？',
      answer: ans, unit: '', ansLabel: '答：', ansSuffix: '', ansFields: [ask === 'max' ? '最大能填' : '最小能填'],
      solution: sol, key: 'bu:' + expr.replace(/ /g, '').replace(BL, 'x') + ':' + ask
    }
  }

  /* ================= ③ 凑成和相等：□ + □ − □ = □ ================= */
  var POS = ['加号前面', '加号后面', '减号后面', '等号后面']
  /* 所有填法（a < b 算一种）：nums 里挑 4 个不同的 */
  function fills(nums) {
    var out = []
    var n = nums.length
    for (var i = 0; i < n; i++) for (var j = i + 1; j < n; j++) for (var k = 0; k < n; k++) for (var l = 0; l < n; l++) {
      if (k === i || k === j || l === i || l === j || l === k) continue
      var a = Math.min(nums[i], nums[j]), b = Math.max(nums[i], nums[j])
      if (a + b - nums[k] === nums[l]) out.push([a, b, nums[k], nums[l]])
    }
    return out
  }
  function genHe(s) {
    var d = s.difficulty || 'L1'
    var nums
    if (d === 'L1') {
      var n0 = R(1, 15)
      nums = [n0, n0 + 1, n0 + 2, n0 + 3]
    } else {
      var p = R(1, d === 'L2' ? 15 : 30), q = p + R(2, 8), r = q + R(1, 8), sx = q + r - p
      if (sx > (d === 'L2' ? 30 : 60)) return null
      nums = [p, q, r, sx]
      if (d === 'L3') {
        var ex = R(1, 60)
        if (nums.indexOf(ex) >= 0) return null
        nums.push(ex)
      }
      if (d === 'L2' && r === q + 1 && sx === r + 1) return null /* 别出成连着的四个数 */
    }
    var all = fills(nums)
    if (!all.length) return null
    var givenPos = d === 'L1' ? 3 : U.pick([3, 3, 2])
    var askPos = givenPos === 3 ? 2 : 3
    var pick = U.pick(all)
    var given = pick[givenPos]
    var cand = all.filter(function (f) { return f[givenPos] === given })
    var vals = cand.map(function (f) { return f[askPos] })
    if (vals.some(function (v) { return v !== vals[0] })) return null
    var ans = vals[0]
    var used = cand[0]
    var shown = nums.slice().sort(function (a, b) { return a - b })
    var list = shown.join('、')
    var form = ['□', '□', '□', '□']
    form[givenPos] = String(given)
    var eq = form[0] + ' + ' + form[1] + ' − ' + form[2] + ' = ' + form[3]
    var stem = (d === 'L3' ? '从 ' + list + ' 里挑 4 个数' : '把 ' + list + ' 这 4 个数') + '填进 □ + □ − □ = □，每个数只用一次。' +
      POS[givenPos] + '已经填了 ' + given + '：' + eq + '，' + POS[askPos] + '填几？'
    var sum = used[0] + used[1]
    var sol = [
      { tag: '想一想', text: '□ + □ − □ = □ 把减掉的数挪到等号右边加上，就是 □ + □ = □ + □：两组的和一样大。' },
      { tag: '找两组', text: used[0] + ' + ' + used[1] + ' = ' + sum + '，' + used[2] + ' + ' + used[3] + ' = ' + sum + '，和相等' + (nums.length > 4 ? '；剩下的 ' + nums.filter(function (v) { return used.indexOf(v) < 0 })[0] + ' 用不上' : '') + '。' },
      { tag: '再想', text: '减号后面的数和等号后面的数在同一组。' + given + ' 和 ' + ans + ' 是一组，所以' + POS[askPos] + '填 ' + ans + '。' },
      { tag: '验一验', text: used[0] + ' + ' + used[1] + ' − ' + used[2] + ' = ' + used[3] + '，对了。' },
      { tag: '答', text: POS[askPos] + '填 ' + ans }
    ]
    return {
      topic: 'tianshu', variant: 'he',
      stem: stem,
      answer: ans, unit: '', ansLabel: '答：', ansSuffix: '', ansFields: [POS[askPos] + '填'],
      solution: sol, key: 'he:' + shown.join(',') + ':' + givenPos + '=' + given + ':' + askPos
    }
  }

  function figText(lines, w) {
    var h = lines.length * 34 + 10
    var o = ['<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '">']
    lines.forEach(function (ln, i) {
      o.push('<text x="' + w / 2 + '" y="' + (32 + i * 34) + '" font-size="' + (ln.size || 22) + '" text-anchor="middle"' + (ln.bold ? ' font-weight="bold"' : '') + '>' + ln.s + '</text>')
    })
    o.push('</svg>')
    return o.join('')
  }

  var TOPIC = {
    id: 'tianshu',
    no: '02',
    stage: 'L1B',
    name: '括号里填几',
    lesson: {
      v2: true,
      type: 'method',
      think: { q: '13 − (　) > (　) + 5，两个 (　) 里填同一个数，最大能填几？', a: '3。填 3：13 − 3 = 10，3 + 5 = 8，10 > 8 对；填 4：13 − 4 = 9，4 + 5 = 9，相等了，不行。(　) 每大 1，左边少 1、右边多 1，所以越往大越不行。' },
      title: '括号里填几 · 方法讲解',
      goal: '算式里有一个 (　)：能算的先算出来，倒着想用加减互逆求出它；是 > 或 < 时先当成 = 求，再往大或往小挪一个；四个数填 □ + □ − □ = □，就找和相等的两组。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '17 − (　) = 15 − 8，(　) 里填几？',
            '右边能算：15 − 8 = 7。17 减去几得 7？17 − 7 = 10，填 10。先把能算的算出来，剩下的就好想了。'
          ],
          figHTML: figText([{ s: '17 − (　) = 15 − 8', size: 22, bold: true }, { s: '先算 15 − 8 = 7', size: 16 }, { s: '17 − 10 = 7 ✓', size: 17 }], 230)
        },
        {
          kind: 'move',
          name: '加减互逆',
          tip: '加法和减法是反过来的：知道和、知道一个加数，就能求另一个；知道差、知道减数，就能求被减数。',
          steps: [
            '能算的先算出来（等号另一边、(　) 前面的几个数）。',
            '从最后一步倒着想：最后加了几，就减回去；最后减了几，就加回来。',
            '求出来填进去，从左往右算一遍，两边一样大才对。'
          ],
          pitfall: '(　) − 6 − 5 = 5：一共减去了 6 + 5 = 11，所以 (　) = 5 + 11 = 16，不是 5 − 6 − 5。',
          figHTML: figText([{ s: '(　) − 6 + 8 = 13', size: 22, bold: true }, { s: '倒着想：13 − 8 = 5', size: 16 }, { s: '(　) − 6 = 5 → 5 + 6 = 11', size: 16 }], 260),
          variants: ['hu']
        },
        {
          kind: 'move',
          name: '不等号先当等号',
          tip: '中间是 > 或 <，能填的数不止一个：先当成 = 求出「正好相等」的那个数，再想往大挪还是往小挪。',
          steps: [
            '能算的一边先算出来。',
            '把 > 或 < 当成 =，用第一招求出正好相等的数。',
            '想一想 (　) 变大时式子变大还是变小：加上的、被减数变大，式子变大；减去的变大，式子变小。往对的方向挪一个，就是最大或最小能填的数。'
          ],
          pitfall: '11 − (　) > 4：当成等号是 7。减去的越多剩得越少，要比 4 大，只能比 7 小，最大填 6，不是 8。',
          figHTML: figText([{ s: '11 − (　) > 4', size: 22, bold: true }, { s: '当成 =：11 − 7 = 4', size: 16 }, { s: '减得少才剩得多 → 最大填 6', size: 15 }], 260),
          variants: ['bu']
        },
        {
          kind: 'move',
          name: '凑成和相等',
          tip: '四个数填 □ + □ − □ = □，一个一个试太慢：把减掉的数挪到等号右边，就是 □ + □ = □ + □。',
          steps: [
            '把给的数两两配对，找和一样大的两组。',
            '一组放在加号两边；另一组一个放减号后面、一个放等号后面。',
            '已经填好一个，和它同组的那个数就在另一个空里；填完算一遍。'
          ],
          pitfall: '6、7、8、9：6 + 9 = 7 + 8 = 15。等号后面是 8，减号后面就是和 8 同组的 7：6 + 9 − 7 = 8。',
          figHTML: figText([{ s: '6 + 9 = 7 + 8', size: 22, bold: true }, { s: '6 + 9 − 7 = 8 ✓', size: 17 }], 220),
          variants: ['he']
        },
        {
          kind: 'pick',
          rows: [
            ['有 =，(　) 里只有一个数能填', '加减互逆', ['hu']],
            ['有 > 或 <，问最大 / 最小能填几', '不等号先当等号', ['bu']],
            ['几个数填进 □ + □ − □ = □', '凑成和相等', ['he']]
          ]
        },
        { kind: 'chant', chant: '能算先算，倒着去想，加了减回减了加；不等号先当等号，再往大小挪一挪；□ + □ − □ = □，和相等的找两组。' }
      ]
    },
    variants: [
      { id: 'hu', setting: 'vTsHu', label: '括号里填几', idea: '能算的先算出来，再从最后一步倒着想：加了几就减回去，减了几就加回来，求出 (　) 里的数。', gen: retry(genHu) },
      { id: 'bu', setting: 'vTsBu', label: '最大 / 最小能填几', idea: '先把 > 或 < 当成 = 求出正好相等的数，再看 (　) 变大式子变大还是变小，往对的方向挪一个。', gen: retry(genBu) },
      { id: 'he', setting: 'vTsHe', label: '四个数填 □ + □ − □ = □', idea: '变成 □ + □ = □ + □，找和相等的两组；减号后面和等号后面的数在同一组。', gen: retry(genHe) }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '括号里填几练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    }
  }

  TOPIC._test = { evalE: evalE, fills: fills, backSteps: backSteps }
  root.SumSum.aoshu.topics.tianshu = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
