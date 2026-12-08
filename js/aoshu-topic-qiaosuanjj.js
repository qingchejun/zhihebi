/**
 * 知识点「巧算加减法（进阶）」（对照学而思大白本一年级第 1 讲 加减巧算；拆题笔记 docs/dabaiben-1/01-加减巧算.md）。
 * 进阶课，method，四招：
 *   第一招 凑整百整千：大数里找能凑成整百整千的一对先算（加加、同尾一加一减、连减的两个减数先加）。
 *   第二招 看成整数再找补：998、605 先看成 1000、600，多加了减回来、少加了加上；1000 − x 看成 999 − x + 1。
 *   第三招 去括号：括号前是「−」，去掉括号里面变号，再凑整。
 *   第四招 分组配对：长长一串有规律的数，两个一组 / 四个一组 / 首尾配对 / 金字塔错开配对。
 * 题干表达式就是 key 的主体；tools/check-aoshu-gen.js 的 checkQiaosuanjj 独立解析题干（括号、省略号按规律展开）重算答案。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt

  function txt(terms) {
    return terms.map(function (t, i) { return (i ? ' ' + t[0] + ' ' : '') + t[1] }).join('')
  }
  function val(t) { return t[0] === '+' ? t[1] : -t[1] }
  function total(terms) { return terms.reduce(function (s, t) { return s + val(t) }, 0) }
  function flip(s) { return s === '+' ? '−' : '+' }
  function round(n) { return n % 1000 === 0 ? 1000 : n % 100 === 0 ? 100 : n % 10 === 0 ? 10 : 1 }
  function zheng(v) { return v % 1000 === 0 ? '整千' : v % 100 === 0 ? '整百' : '整十' }

  function q(variant, expr, answer, sol, theme) {
    return {
      topic: 'qiaosuanjj', variant: variant, stem: '巧算：' + expr + ' = ？', answer: answer, unit: '',
      ansLabel: expr.length <= 26 ? '答：' + expr + ' =' : '答：得数 =', ansSuffix: '', workLabel: '巧算',
      solution: sol.concat([{ tag: '答', text: (expr.length <= 40 ? expr + ' = ' : '得数是 ') + answer }]),
      theme: theme, key: variant + ':' + expr
    }
  }

  /* 一对凑成 S 的数：a 不是整十，另一个也不是整十，都不小于 lo */
  function pairTo(S, lo, hi) {
    var a = R(lo, Math.min(hi, S - lo))
    var c = S - a
    if (a % 10 === 0 || c % 10 === 0 || c < lo || a === c) return null
    return [a, c]
  }
  function noLuck(x, ys) {
    /* x 不能和别的数意外凑成整十 */
    return ys.every(function (y) { return (x + y) % 10 !== 0 && Math.abs(x - y) % 10 !== 0 })
  }

  /* 几对配好的数：kind plus (+x,+y 凑整) / tail (+x,−y 同尾) / minus (−x,−y 凑整) */
  function makePairs(k, d, kinds) {
    var out = []
    for (var i = 0; i < k; i++) {
      var kind = U.pick(kinds)
      var big = d === 'L3' || (d === 'L2' && U.rand() < 0.5)
      if (kind === 'tail') {
        var r = big ? R(1, 7) * 1000 : R(1, 8) * 100
        var y = big ? R(101, 2999) : R(23, 899)
        if (y % 10 === 0) return null
        out.push({ kind: kind, terms: [['+', y + r], ['−', y]], v: r })
      } else {
        var S = big ? R(1, 6) * 1000 : R(2, 9) * 100
        var p = pairTo(S, big ? 101 : 21, big ? 5999 : 899)
        if (!p) return null
        out.push({ kind: kind, terms: kind === 'plus' ? [['+', p[0]], ['+', p[1]]] : [['−', p[0]], ['−', p[1]]], v: kind === 'plus' ? S : -S })
      }
    }
    return out
  }
  function pairLine(pr) {
    var a = pr.terms[0], b = pr.terms[1]
    if (pr.kind === 'plus') return a[1] + ' + ' + b[1] + ' = ' + pr.v + '，凑成' + zheng(pr.v)
    if (pr.kind === 'tail') return a[1] + ' − ' + b[1] + ' = ' + pr.v + '（同尾）'
    return '减 ' + a[1] + ' 又减 ' + b[1] + '，就是一共减去 ' + a[1] + ' + ' + b[1] + ' = ' + (-pr.v)
  }
  /* 把配好的对和单个的数并起来，从左往右算 */
  function finishLine(pairs, singles) {
    var parts = pairs.map(function (pr) { return pr.v })
    var pos = parts.filter(function (v) { return v > 0 }).concat(singles.filter(function (t) { return t[0] === '+' }).map(function (t) { return t[1] }))
    var neg = parts.filter(function (v) { return v < 0 }).map(function (v) { return -v }).concat(singles.filter(function (t) { return t[0] === '−' }).map(function (t) { return t[1] }))
    var line = pos.join(' + ') + (neg.length ? ' − ' + neg.join(' − ') : '')
    var v = pos.reduce(function (s, x) { return s + x }, 0) - neg.reduce(function (s, x) { return s + x }, 0)
    return { line: line + ' = ' + v, v: v }
  }

  /* ---------------- ① 凑整百整千 ---------------- */
  function genCou(s) {
    var d = s.difficulty || 'L1'
    var form = d === 'L1' ? U.pick(['add', 'tail', 'sub']) : d === 'L2' ? U.pick(['add', 'tail', 'sub', 'two', 'two']) : U.pick(['many', 'many', 'two'])
    var terms, sol
    if (form === 'add' || form === 'tail' || form === 'sub') {
      var big = d === 'L2'
      var S = big ? R(1, 5) * 1000 : R(3, 10) * 100
      var lo = big ? 101 : 21, hi = big ? 4999 : 899
      if (form === 'add') {
        var p = pairTo(S, lo, hi)
        if (!p) return null
        var b = R(big ? 101 : 102, big ? 2999 : 899)
        if (b % 10 === 0 || !noLuck(b, p)) return null
        terms = (U.rand() < 0.5 ? [p[0], b, p[1]] : [b, p[0], p[1]]).map(function (x) { return ['+', x] })
        var fp = terms[0][1] === b ? [p[0], p[1]] : p
        sol = [
          { tag: '想一想', text: '看后两位：' + fp[0] + ' 和 ' + fp[1] + ' 能凑成' + zheng(S) + '，先把它们加起来。' },
          { tag: '凑整', text: fp[0] + ' + ' + fp[1] + ' = ' + S },
          { tag: '再算', text: S + ' + ' + b + ' = ' + (S + b) }
        ]
        return q('cou', txt(terms), total(terms), sol, form)
      }
      if (form === 'tail') {
        var r = big ? R(1, 6) * 1000 : R(1, 8) * 100
        var y = R(big ? 101 : 21, big ? 2999 : 899)
        var x = y + r
        var b2 = R(big ? 101 : 23, big ? 999 : 499)
        if (y % 10 === 0 || b2 % 10 === 0 || !noLuck(b2, [x, y])) return null
        terms = [['+', x], ['+', b2], ['−', y]]
        sol = [
          { tag: '想一想', text: x + ' 和 ' + y + ' 后面几位一样（同尾），「− ' + y + '」带着减号搬到 ' + x + ' 后面，先减。' },
          { tag: '凑整', text: x + ' − ' + y + ' = ' + r },
          { tag: '再算', text: r + ' + ' + b2 + ' = ' + (r + b2) }
        ]
        return q('cou', txt(terms), total(terms), sol, form)
      }
      var p2 = pairTo(S, lo, hi)
      if (!p2) return null
      var a = S + R(big ? 1001 : 101, big ? 6999 : 2999)
      if (a % 10 === 0 || (a - p2[0]) % 100 === 0) return null
      terms = [['+', a], ['−', p2[0]], ['−', p2[1]]]
      sol = [
        { tag: '想一想', text: '连着减两个数，就是减去它们的和。' + p2[0] + ' + ' + p2[1] + ' 正好凑成' + zheng(S) + '。' },
        { tag: '凑整', text: a + ' − ' + p2[0] + ' − ' + p2[1] + ' = ' + a + ' − (' + p2[0] + ' + ' + p2[1] + ') = ' + a + ' − ' + S },
        { tag: '再算', text: a + ' − ' + S + ' = ' + (a - S) }
      ]
      return q('cou', txt(terms), total(terms), sol, form)
    }
    /* 两对 / 三四对 */
    var k = form === 'two' ? 2 : U.pick([3, 3, 4])
    var pairs = makePairs(k, d, form === 'two' ? ['plus', 'tail', 'minus'] : ['plus', 'plus', 'tail', 'minus'])
    if (!pairs) return null
    var singles = []
    if (form === 'many' && U.rand() < 0.5) singles.push(['+', R(101, 999)])
    if (singles.length && singles[0][1] % 10 === 0) return null
    terms = U.shuffled([].concat.apply(singles.slice(), pairs.map(function (pr) { return pr.terms })))
    if (terms[0][0] !== '+') return null
    /* 配对的两个不能正好挨着排在最前面（那就用不着搬家） */
    var first = pairs.filter(function (pr) { return pr.terms.indexOf(terms[0]) >= 0 && pr.terms.indexOf(terms[1]) >= 0 })
    if (first.length) return null
    /* 只能按设计的方式凑整：别的两数不能意外凑整十 */
    var all = terms.map(function (t) { return t[1] })
    for (var i = 0; i < terms.length; i++) for (var j = i + 1; j < terms.length; j++) {
      var mate = pairs.some(function (pr) { return pr.terms.indexOf(terms[i]) >= 0 && pr.terms.indexOf(terms[j]) >= 0 })
      if (!mate && ((all[i] + all[j]) % 100 === 0 || Math.abs(all[i] - all[j]) % 100 === 0)) return null
    }
    var ans = total(terms)
    if (ans <= 0) return null
    var fin = finishLine(pairs, singles)
    sol = [{ tag: '想一想', text: '带着符号搬家，把能凑整的两个两个放一起：' + pairs.map(function (pr) { return pr.terms[0][0] + ' ' + pr.terms[0][1] + ' ' + pr.terms[1][0] + ' ' + pr.terms[1][1] }).join('，') + '。' }]
    pairs.forEach(function (pr) { sol.push({ tag: '凑整', text: pairLine(pr) }) })
    sol.push({ tag: '再算', text: fin.line })
    return q('cou', txt(terms), ans, sol, form)
  }

  /* ---------------- ② 看成整数再找补 ---------------- */
  function nearNum(d, sign) {
    /* sign：-1 比整数少一点，+1 多一点，0 随便 */
    var bases = d === 'L1' ? [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000]
      : d === 'L2' ? [10, 100, 100, 200, 300, 500, 1000, 1000, 2000, 3000]
        : [10, 100, 1000, 1000, 2000, 5000, 10000]
    var b = U.pick(bases)
    var e = R(1, b === 10 ? 2 : d === 'L1' ? 4 : 5) * (sign || U.pick([-1, 1]))
    return { base: b, e: e, n: b + e }
  }
  function genJin(s) {
    var d = s.difficulty || 'L1'
    var form = U.pick(d === 'L1' ? ['near', 'near', 'sub', 'borrow'] : d === 'L2' ? ['near', 'near', 'sub', 'borrow'] : ['near', 'subs', 'borrow'])
    var sol
    if (form === 'near') {
      var k = d === 'L1' ? 3 : d === 'L2' ? U.pick([3, 4]) : U.pick([4, 5])
      var sign = d === 'L1' ? U.pick([-1, 1]) : U.rand() < 0.5 ? U.pick([-1, 1]) : 0
      var list = []
      for (var i = 0; i < k; i++) list.push(nearNum(d, sign))
      var nums = list.map(function (x) { return x.n })
      if (new Set(nums).size < k) return null
      if (sign === 0 && list.every(function (x) { return x.e > 0 }) || sign === 0 && list.every(function (x) { return x.e < 0 })) return null
      /* 两个数不能直接凑整（那是第一招） */
      for (var a = 0; a < k; a++) for (var b = a + 1; b < k; b++) if ((nums[a] + nums[b]) % 10 === 0) return null
      var terms = nums.map(function (n) { return ['+', n] })
      var baseSum = list.reduce(function (t, x) { return t + x.base }, 0)
      var more = list.filter(function (x) { return x.e < 0 }), less = list.filter(function (x) { return x.e > 0 })
      var mSum = more.reduce(function (t, x) { return t - x.e }, 0), lSum = less.reduce(function (t, x) { return t + x.e }, 0)
      var ans = baseSum - mSum + lSum
      sol = [
        { tag: '想一想', text: '每个数都差一点就是整数：' + list.map(function (x) { return x.n + ' 看成 ' + x.base }).join('，') + '。' },
        { tag: '看成整数', text: list.map(function (x) { return x.base }).join(' + ') + ' = ' + baseSum }
      ]
      if (more.length) sol.push({ tag: '找补', text: '看成整数时多加了 ' + more.map(function (x) { return -x.e }).join(' + ') + (more.length > 1 ? ' = ' + mSum : '') + '，要减回来' })
      if (less.length) sol.push({ tag: '找补', text: '少加了 ' + less.map(function (x) { return x.e }).join(' + ') + (less.length > 1 ? ' = ' + lSum : '') + '，要加上' })
      sol.push({ tag: '再算', text: baseSum + (mSum ? ' − ' + mSum : '') + (lSum ? ' + ' + lSum : '') + ' = ' + ans })
      return q('jin', txt(terms), ans, sol, form + (sign || 'mix'))
    }
    if (form === 'sub' || form === 'subs') {
      var cnt = form === 'subs' ? 2 : 1
      var subs = []
      for (var j = 0; j < cnt; j++) {
        var x = nearNum(d === 'L1' ? 'L1' : 'L2', form === 'subs' ? 0 : -1)
        if (x.base < 100) return null
        subs.push(x)
      }
      var sub = subs.reduce(function (t, x) { return t + x.base }, 0)
      var A = sub + R(d === 'L1' ? 101 : 1001, d === 'L1' ? 2999 : 8999)
      if (A % 10 === 0) return null
      if (cnt === 2 && (subs[0].n + subs[1].n) % 10 === 0) return null
      var terms2 = [['+', A]].concat(subs.map(function (x) { return ['−', x.n] }))
      var ans2 = total(terms2)
      var fixLines = subs.map(function (x) {
        return x.e < 0 ? '减 ' + x.n + ' 看成减 ' + x.base + '，多减了 ' + (-x.e) + '，要加回来' : '减 ' + x.n + ' 看成减 ' + x.base + '，少减了 ' + x.e + '，还要再减'
      })
      var expr2 = A + subs.map(function (x) { return ' − ' + x.base }).join('') + subs.map(function (x) { return x.e < 0 ? ' + ' + (-x.e) : ' − ' + x.e }).join('')
      sol = [
        { tag: '想一想', text: fixLines.join('；') + '。' },
        { tag: '小心陷阱', text: '减法找补方向反过来：多减了要加，不是减。' },
        { tag: '再算', text: expr2 + ' = ' + ans2 }
      ]
      return q('jin', txt(terms2), ans2, sol, form)
    }
    /* 借一：10…0 − x */
    var digits = d === 'L1' ? 3 : d === 'L2' ? 4 : U.pick([5, 6])
    var top = Math.pow(10, digits)
    var xx = R(Math.pow(10, digits - 1) + 1, top - 1)
    if (xx % 10 === 0) return null
    var nines = top - 1
    sol = [
      { tag: '想一想', text: top + ' 减的时候每一位都要借，容易错。把 ' + top + ' 看成 ' + nines + ' + 1：' + nines + ' 减谁都不用借位。' },
      { tag: '算一算', text: nines + ' − ' + xx + ' = ' + (nines - xx) + '（每一位用 9 去减）' },
      { tag: '找补', text: (nines - xx) + ' + 1 = ' + (top - xx) }
    ]
    return q('jin', top + ' − ' + xx, top - xx, sol, 'borrow')
  }

  /* ---------------- ③ 去括号 ---------------- */
  function genKuo(s) {
    var d = s.difficulty || 'L1'
    var sol, expr, ans
    if (d === 'L1') {
      var form = U.pick(['minusPlus', 'minusMinus', 'flip'])
      var r = R(1, 8) * 100
      if (form === 'minusPlus' || form === 'minusMinus') {
        var b = R(121, 899), a = b + r
        var c = R(12, form === 'minusPlus' ? Math.min(r - 1, 99) : Math.min(b - 1, 99))
        if (b % 10 === 0 || c % 10 === 0 || (b + c) % 10 === 0 || (b - c) % 10 === 0) return null
        if (form === 'minusPlus') {
          expr = a + ' − (' + b + ' + ' + c + ')'
          ans = a - b - c
          sol = [
            { tag: '想一想', text: a + ' 和 ' + b + ' 同尾，可是 ' + b + ' 关在括号里。括号前是「−」，去掉括号，括号里的「+」变成「−」。' },
            { tag: '去括号', text: a + ' − ' + b + ' − ' + c },
            { tag: '凑整', text: a + ' − ' + b + ' = ' + r },
            { tag: '再算', text: r + ' − ' + c + ' = ' + ans }
          ]
        } else {
          expr = a + ' − (' + b + ' − ' + c + ')'
          ans = a - b + c
          sol = [
            { tag: '想一想', text: a + ' 和 ' + b + ' 同尾，可是 ' + b + ' 关在括号里。括号前是「−」，去掉括号，括号里的「−」变成「+」。' },
            { tag: '去括号', text: a + ' − ' + b + ' + ' + c },
            { tag: '凑整', text: a + ' − ' + b + ' = ' + r },
            { tag: '再算', text: r + ' + ' + c + ' = ' + ans }
          ]
          sol.splice(3, 0, { tag: '小心陷阱', text: '去掉括号不变号，会算成 ' + r + ' − ' + c + '，错了。' })
        }
        return q('kuo', expr, ans, sol, form)
      }
      /* flip：a − (b − c)，去括号后 a + c 凑整 */
      var S = R(3, 10) * 100
      var p = pairTo(S, 101, 899)
      if (!p) return null
      var bb = R(p[1] + 11, S - 11)
      if (bb % 10 === 0 || !noLuck(bb, p)) return null
      expr = p[0] + ' − (' + bb + ' − ' + p[1] + ')'
      ans = S - bb
      sol = [
        { tag: '想一想', text: '括号前是「−」，去掉括号，「− ' + p[1] + '」变成「+ ' + p[1] + '」，正好和 ' + p[0] + ' 凑成' + zheng(S) + '。' },
        { tag: '去括号', text: p[0] + ' − ' + bb + ' + ' + p[1] + ' = ' + p[0] + ' + ' + p[1] + ' − ' + bb },
        { tag: '凑整', text: p[0] + ' + ' + p[1] + ' = ' + S },
        { tag: '再算', text: S + ' − ' + bb + ' = ' + ans }
      ]
      return q('kuo', expr, ans, sol, form)
    }
    /* 提高、挑战：先排好去括号以后的样子（几对凑整），再把「− x ± y」两两关进括号 */
    var k = d === 'L2' ? U.pick([2, 3]) : U.pick([3, 4])
    var pairs = makePairs(k, d, ['plus', 'tail', 'minus'])
    if (!pairs) return null
    var terms = U.shuffled([].concat.apply([], pairs.map(function (pr) { return pr.terms })))
    if (terms[0][0] !== '+') return null
    var want = k === 2 ? 1 : d === 'L2' ? 2 : U.pick([2, 3])
    /* 能关进括号的位置：「− x」后面跟一个数，括号里不出不够减；括号里不能正好是一对 */
    var cand = []
    for (var i = 1; i < terms.length - 1; i++) {
      if (terms[i][0] !== '−') continue
      if (flip(terms[i + 1][0]) === '−' && terms[i][1] <= terms[i + 1][1]) continue
      var same = pairs.some(function (pr) { return pr.terms.indexOf(terms[i]) >= 0 && pr.terms.indexOf(terms[i + 1]) >= 0 })
      if (!same) cand.push(i)
    }
    var groups = []
    U.shuffled(cand).forEach(function (c) {
      if (groups.length < want && groups.every(function (g) { return Math.abs(g - c) > 1 })) groups.push(c)
    })
    if (groups.length < want) return null
    groups.sort(function (a, b) { return a - b })
    var out = String(terms[0][1])
    for (var t = 1; t < terms.length; t++) {
      if (groups.indexOf(t) >= 0) {
        out += ' − (' + terms[t][1] + ' ' + flip(terms[t + 1][0]) + ' ' + terms[t + 1][1] + ')'
        t++
      } else out += ' ' + terms[t][0] + ' ' + terms[t][1]
    }
    ans = total(terms)
    if (ans <= 0) return null
    var fin = finishLine(pairs, [])
    sol = [
      { tag: '想一想', text: '括号把能凑整的数隔开了。括号前都是「−」，去掉括号，括号里的符号都要变一变。' },
      { tag: '去括号', text: txt(terms) }
    ]
    pairs.forEach(function (pr) { sol.push({ tag: '凑整', text: pairLine(pr) }) })
    sol.push({ tag: '再算', text: fin.line })
    return q('kuo', out, ans, sol, 'many' + k)
  }

  /* ---------------- ④ 分组配对：两个一组 / 四个一组 ---------------- */
  function genZu(s) {
    var d = s.difficulty || 'L1'
    var form = d === 'L3' ? U.pick(['alt', 'odd', 'four']) : 'alt'
    var sol
    if (form === 'four') {
      var m = R(6, 30), N = 4 * m + 1
      var expr = '1 − 2 − 3 + 4 + 5 − 6 − 7 + 8 + … + ' + (N - 4) + ' − ' + (N - 3) + ' − ' + (N - 2) + ' + ' + (N - 1) + ' + ' + N
      sol = [
        { tag: '想一想', text: '符号是「− − + +」四个一轮：1 − 2 − 3 + 4 = 0，5 − 6 − 7 + 8 = 0，四个一组都是 0。' },
        { tag: '分组', text: '从 1 到 ' + (N - 1) + ' 正好 ' + m + ' 组，每组都是 0，最后剩下 + ' + N + '。' },
        { tag: '再算', text: '0 + ' + N + ' = ' + N }
      ]
      return q('zu', expr, N, sol, form)
    }
    var step = d === 'L1' ? 1 : d === 'L2' ? U.pick([1, 1, 2]) : U.pick([1, 2, 3])
    var lowEnd = d === 'L1' || (d === 'L2' && step > 1) || U.rand() < 0.5 ? step : step * R(2, 15)
    var n = d === 'L1' ? 2 * R(5, 12) : d === 'L2' ? 2 * R(8, 40) : 2 * R(15, 60)
    if (form === 'odd') n += 1
    var top = lowEnd + (n - 1) * step
    if (top > (d === 'L1' ? 30 : d === 'L2' ? 100 : 400)) return null
    var seq = []
    for (var i = 0; i < n; i++) seq.push(top - i * step)
    var sign = function (i) { return i % 2 === 0 ? '+' : '−' }
    var expr2 = seq.slice(0, 4).map(function (x, i) { return (i ? ' ' + sign(i) + ' ' : '') + x }).join('') + ' + … ' +
      seq.slice(n - 2).map(function (x, i) { return sign(n - 2 + i) + ' ' + x }).join(' ')
    var groups = Math.floor(n / 2)
    var ans = groups * step + (n % 2 ? seq[n - 1] : 0)
    var cntTxt = step === 1 ? '从 ' + seq[n - 1] + ' 到 ' + top + ' 一共 ' + n + ' 个数'
      : seq[n - 1] === step ? '从 ' + step + ' 到 ' + top + '，每次差 ' + step + '（' + step + ' 个 ' + step + ' 个地数），一共 ' + n + ' 个数'
        : '从 ' + seq[n - 1] + ' 到 ' + top + '，每次差 ' + step + '，要走 (' + top + ' − ' + seq[n - 1] + ') ÷ ' + step + ' = ' + (n - 1) + ' 步，一共 ' + n + ' 个数'
    sol = [
      { tag: '想一想', text: '两个一组：' + top + ' − ' + (top - step) + ' = ' + step + '，' + (top - 2 * step) + ' − ' + (top - 3 * step) + ' = ' + step + '……每组都是 ' + step + '。' },
      { tag: '数一数', text: cntTxt + '，两个一组是 ' + groups + ' 组' + (n % 2 ? '，最后还剩一个 + ' + seq[n - 1] : '') + '。' },
      { tag: '再算', text: (step === 1 ? groups + ' 个 1 是 ' + groups * step : groups + ' 个 ' + step + ' 是 ' + groups * step) + (n % 2 ? '，再加 ' + seq[n - 1] + ' = ' + ans : '') }
    ]
    return q('zu', expr2, ans, sol, form + step)
  }

  /* ---------------- ④ 分组配对：首尾配对 / 金字塔 ---------------- */
  function genPei(s) {
    var d = s.difficulty || 'L1'
    var form = U.pick(['arith', 'pyr'])
    var sol, expr, ans
    if (form === 'arith') {
      var k = d === 'L1' ? U.pick([5, 6]) : d === 'L2' ? R(7, 9) : R(10, 20)
      var a0 = R(1, d === 'L1' ? 15 : 30), step = R(2, d === 'L1' ? 6 : 9)
      var seq = []
      for (var i = 0; i < k; i++) seq.push(a0 + i * step)
      var last = seq[k - 1], pairSum = a0 + last
      var np = Math.floor(k / 2), mid = k % 2 ? seq[np] : 0
      ans = np * pairSum + mid
      expr = k <= 9 ? seq.join(' + ') : seq.slice(0, 3).join(' + ') + ' + … + ' + last
      sol = [{ tag: '想一想', text: '每个数都比前一个多 ' + step + '。第一个和最后一个配：' + a0 + ' + ' + last + ' = ' + pairSum + '，第二个和倒数第二个也是 ' + seq[1] + ' + ' + seq[k - 2] + ' = ' + pairSum + '。' }]
      if (k > 9) sol.push({ tag: '数一数', text: '从 ' + a0 + ' 到 ' + last + '，每次多 ' + step + '，要走 (' + last + ' − ' + a0 + ') ÷ ' + step + ' = ' + (k - 1) + ' 步，一共 ' + k + ' 个数。' })
      sol.push({ tag: '配对', text: k + ' 个数配成 ' + np + ' 对，每对 ' + pairSum + (mid ? '，中间剩下一个 ' + mid : '') + '。' })
      sol.push({ tag: '再算', text: d === 'L1' ? Array(np + 1).join(pairSum + ' + ').replace(/ \+ $/, '') + (mid ? ' + ' + mid : '') + ' = ' + ans : np + ' × ' + pairSum + (mid ? ' + ' + mid : '') + ' = ' + ans })
      return q('pei', expr, ans, sol, 'arith' + (k > 9 ? 'long' : ''))
    }
    var n = d === 'L1' ? R(4, 6) : d === 'L2' ? R(5, 9) : R(10, 50)
    var mul = d === 'L3' && U.rand() < 0.5 ? R(2, 5) : d === 'L2' && U.rand() < 0.3 ? R(2, 3) : 1
    if (mul > 1 && d === 'L2') n = R(4, 6)
    var up = []
    for (var j = 1; j <= n; j++) up.push(j * mul)
    var peak = n * mul
    expr = n <= 9 ? up.concat(up.slice(0, -1).reverse()).join(' + ') : up.slice(0, 3).join(' + ') + ' + … + ' + up[n - 2] + ' + ' + peak + ' + ' + up[n - 2] + ' + … + ' + up.slice(0, 3).reverse().join(' + ')
    ans = n * peak
    sol = [
      { tag: '想一想', text: '像一座金字塔，中间最大是 ' + peak + '。错开配对：左边的 ' + mul + ' 和右边的 ' + (peak - mul) + ' 配成 ' + peak + '，' + (2 * mul) + ' 和 ' + (peak - 2 * mul) + ' 也配成 ' + peak + '……' },
      { tag: '数一数', text: mul === 1 ? '左边 1 到 ' + (n - 1) + ' 和右边 ' + (n - 1) + ' 到 1 正好配成 ' + (n - 1) + ' 对，每对 ' + n + '，再加中间的 ' + n + '，一共 ' + n + ' 个 ' + n + '。'
        : '中间的 ' + peak + ' 是 ' + n + ' 个 ' + mul + '，所以左边从 ' + mul + ' 到 ' + (peak - mul) + ' 有 ' + (n - 1) + ' 个数，配成 ' + (n - 1) + ' 对，每对 ' + peak + '，再加中间的 ' + peak + '，一共 ' + n + ' 个 ' + peak + '。' },
      { tag: '再算', text: d === 'L1' ? n + ' 个 ' + n + ' 相加：' + Array(n + 1).join(n + ' + ').replace(/ \+ $/, '') + ' = ' + ans : n + ' × ' + peak + ' = ' + ans }
    ]
    return q('pei', expr, ans, sol, 'pyr' + (mul > 1 ? 'k' : ''))
  }

  /* 难凑的题型在生成器里多试几次（只用 U.rand，种子钉得住） */
  function retry(f) {
    return function (s) {
      for (var i = 0; i < 80; i++) { var x = f(s); if (x) return x }
      return null
    }
  }

  /* 讲解页小图：算式上面搭小桥。parts = 算式按空格分开的块，bridges = [[第几块, 第几块, 桥上的字], …] */
  function bridgeSVG(expr, bridges, style) {
    var parts = expr.split(' '), xs = [], x = 8, s = []
    parts.forEach(function (p) {
      var w = p.length * 12 + 4
      xs.push(x + w / 2 - 2)
      s.push('<text x="' + x + '" y="50" font-size="21" font-family="KL">' + p + '</text>')
      x += w + 6
    })
    bridges.forEach(function (b) {
      var x1 = xs[b[0]], x2 = xs[b[1]]
      if (x1 === x2) { x1 -= 14; x2 += 14 }
      var up = b[4] ? 18 : 0 /* 套在外面的那座桥搭高一层 */
      s.push('<path d="M' + x1 + ' 30V' + (20 - up) + 'H' + x2 + 'V30" fill="none" stroke="#000" stroke-width="1.6"' + (b[3] ? ' stroke-dasharray="4 3"' : '') + '/>')
      s.push('<text x="' + ((x1 + x2) / 2) + '" y="' + (16 - up) + '" font-size="14" text-anchor="middle" font-family="KL">' + b[2] + '</text>')
    })
    return '<svg ' + (style ? 'style="' + style + '"' : '') + ' viewBox="0 -18 ' + (x + 4) + ' 76" width="' + (x + 4) * 1.3 + '" height="99">' + s.join('') + '</svg>'
  }
  var FIG = 'height:15mm;width:auto;max-width:100%'

  var TOPIC = {
    id: 'qiaosuanjj',
    no: '10',
    stage: 'L1',
    name: '巧算加减法（进阶）',
    lesson: {
      v2: true,
      type: 'method',
      think: { q: '100 + 99 − 98 − 97 + 96 + 95 − 94 − 93 + … + 4 + 3 − 2 − 1 = ？', a: '100。四个一组：100 + 99 − 98 − 97 = 4，96 + 95 − 94 − 93 = 4……从 100 到 1 一共 100 个数，正好 25 组，25 个 4 是 100。' },
      title: '巧算加减法（进阶）· 方法讲解',
      goal: '数变大、算式变长也不怕：先找能凑成整百整千的一对，差一点的看成整数再找补，括号挡路就去括号，长长一串就分组配对。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '「巧算加减法」那一课学过：好朋友数凑整十、同尾数先减、带着符号搬家。数变大了，办法一样好用。',
            '345 + 779 + 655：345 和 655 后两位 45 + 55 = 100，合起来正好 1000，先加它俩，再加 779，就是 1779。'
          ],
          figHTML: bridgeSVG('345 + 779 + 655', [[0, 4, '1000']], FIG)
        },
        {
          kind: 'move',
          name: '凑整百整千',
          tip: '看后两位、后三位：哪两个数能凑成整百、整千，就先算它俩。',
          steps: [
            '加法：两个数后两位合起来是 100，就能凑成整百、整千（345 + 655 = 1000）。',
            '一加一减：后面几位一样（同尾），先减（1137 − 237 = 900）。',
            '连减：两个减数能凑整，先把它们加起来一起减（3514 − 795 − 205 = 3514 − 1000）。'
          ],
          pitfall: '搬家要带着符号：搬走的是「− 237」，不是「237」。',
          figHTML: bridgeSVG('3514 − 795 − 205', [[2, 4, '一共减 1000']], FIG),
          variants: ['cou']
        },
        {
          kind: 'move',
          name: '看成整数再找补',
          tip: '没有能凑整的一对，可是每个数都差一点就是整数（998、97、605）：先看成整数算，再找补。',
          steps: [
            '把每个数看成离它最近的整数：998 看成 1000，605 看成 600。',
            '整数先加起来。',
            '找补：看成整数时多加了就减回来，少加了就加上；减法反过来，多减了要加回来。'
          ],
          pitfall: '1000 − 463 每一位都要借位，容易错：看成 999 − 463 + 1，999 减谁都不用借。',
          figHTML: bridgeSVG('998 + 97 + 9 + 996', [[0, 0, '1000−2'], [2, 2, '100−3'], [4, 4, '10−1'], [6, 6, '1000−4']], FIG),
          variants: ['jin']
        },
        {
          kind: 'move',
          name: '去括号',
          tip: '能凑整的数被括号关住了，就先去掉括号。看括号前面的符号：是「−」，括号里的「+」变「−」，「−」变「+」；是「+」，照抄。',
          steps: [
            '看括号前面是什么符号。',
            '是「−」：去掉括号，里面每个符号都变一变。',
            '去掉括号以后，再凑整百整千。'
          ],
          pitfall: '738 − (238 − 59) = 738 − 238 + 59 = 500 + 59 = 559。忘了变号会算成 500 − 59，错了。',
          figHTML: bridgeSVG('738 − 238 + 59', [[0, 2, '500']], FIG),
          variants: ['kuo']
        },
        {
          kind: 'move',
          name: '分组配对',
          tip: '一长串有规律的数，一个一个算太慢：几个一组算出一样的数，再数清有几组。',
          steps: [
            '一加一减交替：两个一组（100 − 99 = 1），从 100 到 1 是 100 个数，50 组，就是 50。',
            '每个数多一样多：第一个配最后一个，第二个配倒数第二个，每对一样大，单数个时剩中间一个。',
            '金字塔 1 + 2 + … + 5 + … + 2 + 1：错开配对，每对都是 5，一共 5 个 5。'
          ],
          pitfall: '数清有几组：从 100 到 1 一共 100 个数，两个一组是 50 组，不是 100 组。',
          figHTML: bridgeSVG('1 + 4 + 7 + 10 + 13', [[0, 8, '1 + 13 = 14', 0, 1], [2, 6, '4 + 10 = 14', 1]], FIG),
          variants: ['zu', 'pei']
        },
        {
          kind: 'pick',
          rows: [
            ['有两个数能凑成整百整千', '凑整百整千', ['cou']],
            ['没有一对能凑整，每个数都差一点', '看成整数再找补', ['jin']],
            ['能凑整的数被括号关住了', '去括号', ['kuo']],
            ['一长串有规律的数（带省略号）', '分组配对', ['zu', 'pei']]
          ]
        },
        { kind: 'chant', chant: '先找一对凑整百，差一点就看成整，多了减回少了加；减号带括号要变号，长长一串分组配。' }
      ]
    },
    variants: [
      { id: 'cou', setting: 'vQjCou', label: '凑整百整千', idea: '看后两位、后三位，能凑成整百整千的两个数带着符号搬到一起先算。', gen: retry(genCou) },
      { id: 'jin', setting: 'vQjJin', label: '看成整数再找补', idea: '差一点就是整数的数先看成整数，多加了减回来、少加了加上；1000 − x 看成 999 − x + 1。', gen: retry(genJin) },
      { id: 'kuo', setting: 'vQjKuo', label: '去括号', idea: '括号前是「−」，去掉括号里面变号，再凑整。', gen: retry(genKuo) },
      { id: 'zu', setting: 'vQjZu', label: '两个一组', idea: '一加一减交替的一串，两个一组（或四个一组）算出一样的数，数清有几组。', gen: genZu },
      { id: 'pei', setting: 'vQjPei', label: '首尾配对', idea: '每个数多一样多的一串，首尾配对每对一样大；金字塔错开配对，每对都是中间的数。', gen: genPei }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '巧算加减法（进阶）练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    }
  }

  TOPIC._test = { total: total, txt: txt, bridgeSVG: bridgeSVG }
  root.SumSum.aoshu.topics.qiaosuanjj = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
