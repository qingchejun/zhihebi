/**
 * 知识点「乘除法竖式谜」（三年级上 11，对照思维课程第 5、6 讲；拆题笔记 docs/l3/三上-11-乘除法竖式谜.md）。
 * method 三招：看末位，缩小范围（mo）；一行一行看，几位数定大小（hang）；除法变回乘法（chu）。
 * 出题时把「按这一招还剩几个能试」数出来，最多试 4 个；全部填法只有一种。独立自检 tools/check-aoshu-gen.js 的 checkChengchumi。
 */
(function (root) {
  'use strict'

  var T = root.SumSum.aoshu.topics
  var U = root.SumSum.aoshu.util
  /* 自检按文件名顺序加载，这一课排在被借用的课前面，所以用到时才取 */
  function V() { return T.chengshushi.tools }
  function D() { return T.chushushi.tools }
  function draw(a, b, c, d) { return T.shushimi2.tools.draw(a, b, c, d) }
  var R = U.randInt
  var ID = 'chengchumi'

  function mat(p, n) { n = String(n); if (p.length !== n.length) return false; for (var i = 0; i < p.length; i++) if (p[i] !== '□' && p[i] !== n[i]) return false; return true }
  function exp(p) { /* 一个样子能填出的全部数，首位不填 0 */
    var a = ['']
    p.split('').forEach(function (c, i) { var b = []; a.forEach(function (x) { if (c !== '□') b.push(x + c); else for (var k = i ? 0 : 1; k < 10; k++) b.push(x + k) }); a = b })
    return a.map(Number)
  }
  /* 从几个数里遮 n 格 */
  function hide(ns, n, keep) {
    var m = ns.map(function (x) { return String(x).split('') }), cs = []
    m.forEach(function (r, i) { r.forEach(function (c, j) { if (!keep || !keep(i, r.length - 1 - j)) cs.push([i, j]) }) })
    while (n-- > 0 && cs.length) { var z = cs.splice(R(0, cs.length - 1), 1)[0]; m[z[0]][z[1]] = '□' }
    return m.map(function (r) { return r.join('') })
  }
  function cnt(ps) { return ps.join('').replace(/[^□]/g, '').length }
  function total(ps, ns) { var s = 0; ps.forEach(function (p, i) { p.split('').forEach(function (c, j) { if (c === '□') s += +String(ns[i])[j] }) }); return s }
  function last(p) { return p[p.length - 1] }
  function pack(v, th, ps, ns, fig, dia, sol, key) {
    var n = cnt(ps)
    return U.makeQ(ID, v, { theme: th, stem: '在 □ 里填上数字，让竖式成立。这 ' + n + ' 个 □ 里的数字加起来是多少？', fig: fig, ans: total(ps, ns), label: '加起来是', work: '在竖式里填', sol: sol, dia: dia, key: th + ':' + ps.join('|') })
  }

  /* ---------- 乘一位数：看末位 ---------- */
  function genMo(s) {
    var L = s.difficulty
    for (var t = 0; t < 400; t++) {
      var a = L === 'L1' ? R(13, 98) : R(103, 987), d = R(3, 9), p = a * d, ps = hide([a, d, p], L === 'L1' ? 2 : L === 'L2' ? 3 : R(3, 4), function (i, q) { return i === 2 && (q === 0 || L === 'L3' && q === 1) })
      if (L === 'L3' && (cnt([ps[0]]) > 2 || cnt([ps[0]]) === 2 && ps[1] === '□')) continue
      if (a % 10 === 0 || cnt(ps.slice(0, 2)) === 0 || cnt([ps[2]]) === 0) continue
      var a0 = last(ps[0]), P0 = last(ps[2])
      if (a0 === '□' && ps[1] === '□' || a0 !== '□' && ps[1] !== '□') continue
      var A = exp(ps[0]), DD = exp(ps[1]), t2 = ps[2][ps[2].length - 2], C = [], two = ps[2].length > 2 && t2 !== '□'
      A.forEach(function (x) { DD.forEach(function (y) { var z = x * y; if (y > 1 && z % 10 === +P0 && (!two || Math.floor(z / 10) % 10 === +t2)) C.push([x, y, z]) }) })
      var ok = [], one = 0
      A.forEach(function (x) { DD.forEach(function (y) { if (mat(ps[2], x * y)) ok.push(1); if (y === 1 && mat(ps[2], x)) one++ }) })
      if (ok.length !== 1 || C.length > (L === 'L3' ? 4 : 3) || L === 'L3' && C.length < 2) continue
      var w = [], i
      for (i = a0 === '□' ? 0 : 1; i < 10; i++) if ((a0 === '□' ? i * d : i * +a0) % 10 === +P0) w.push(i)
      return pack('mo', 'mo', ps, [a, d, p], draw([['', ps[0]], ['×', ps[1]], '-', ['', ps[2]]], 'fig-vq fig-r5', 1.05), draw([['', '' + a], ['×', '' + d], '-', ['', '' + p]], 'fig-vs', 0.78), [
        ['看末位', (a0 === '□' ? '□ × ' + d : a0 + ' × □') + ' 的末位是 ' + P0 + '，□ 可能是 ' + w.join('、') + '。'],
        [C.length > 1 ? '试一试' : '往前推', (two ? '算上进位，十位还要是 ' + t2 + '。' : '') + (C.length > 1 ? '能试的有：' : '只有：') + C.map(function (c) { return c[0] + ' × ' + c[1] + ' = ' + c[2] + (mat(ps[2], c[2]) ? ' ✓' : '（对不上）') }).join('，') + '。'],
        ['填好', a + ' × ' + d + ' = ' + p + '。']])
    }
    return null
  }

  /* ---------- 乘两位数：一行一行看 ---------- */
  function mulRows(p) { return [['', p[0]], ['×', p[1]], '-', ['', p[2]], ['', p[3] + ' '], '-', ['', p[4]]] }
  function genHang(s) {
    var L = s.difficulty
    for (var t = 0; t < 300; t++) {
      var a = R(12, 98), b = R(12, 98), b0 = b % 10, b1 = Math.floor(b / 10), ns = [a, b, a * b0, a * b1, a * b]
      if (b0 < 2 || b1 < (L === 'L1' ? 2 : 1) || a % 10 === 0) continue
      var ps = hide(ns, L === 'L1' ? 5 : L === 'L2' ? 6 : 8, function (i) { return L === 'L1' && i === 4 })
      if (L === 'L1') { ps[4] = ps[4].replace(/\d/g, '□') }
      var A = exp(ps[0]), B0 = ps[1][1] === '□' ? [2, 3, 4, 5, 6, 7, 8, 9] : [b0], B1 = ps[1][0] === '□' ? [1, 2, 3, 4, 5, 6, 7, 8, 9] : [b1]
      if (cnt(ps.slice(0, 2)) === 0) continue
      var r1 = [], r2 = [], fin = []
      A.forEach(function (x) { B0.forEach(function (y) { if (mat(ps[2], x * y)) r1.push([x, y]) }) })
      A.forEach(function (x) { B1.forEach(function (y) { if (mat(ps[3], x * y)) r2.push([x, y]) }) })
      /* 个位是 0、1 的第二个乘数也要查，保证只有一种填法 */
      var bad = false
      if (ps[1][1] === '□') A.forEach(function (x) { if (mat(ps[2], x)) bad = true })
      if (bad) continue
      var f = r1.length <= r2.length, g1 = f ? r1 : r2, g2 = f ? r2 : r1, max = L === 'L3' ? 4 : 3
      if (g1.length > max) continue
      g1.forEach(function (u) { g2.forEach(function (v) { if (u[0] === v[0]) { var y0 = f ? u[1] : v[1], y1 = f ? v[1] : u[1]; fin.push([u[0], y0, y1, u[0] * (y1 * 10 + y0)]) } }) })
      var ok = fin.filter(function (z) { return mat(ps[4], z[3]) })
      if (ok.length !== 1 || fin.length > 3) continue
      var nm = f ? ['第一行', '个位'] : ['第二行', '十位'], nn = f ? ['第二行', '十位'] : ['第一行', '个位']
      return pack('hang', 'hang', ps, ns, draw(mulRows(ps), 'fig-vq fig-r6', 0.95), draw(mulRows(ns.map(String)), 'fig-vs', 0.75), [
        ['先看' + nm[0], ps[0] + ' 乘' + nm[1] + '的数，得 ' + ps[f ? 2 : 3] + '，是' + ['', '', '两', '三'][ps[f ? 2 : 3].length] + '位数。只有 ' + g1.map(function (u) { return u[0] + ' × ' + u[1] + ' = ' + u[0] * u[1] }).join('，') + ' 对得上。'],
        ['再看' + nn[0], '乘' + nn[1] + '的数，得 ' + ps[f ? 3 : 2] + '：' + fin.map(function (z) { var y = f ? z[2] : z[1]; return z[0] + ' × ' + y + ' = ' + z[0] * y }).join('，') + '。'],
        ['加起来', fin.map(function (z) { return z[0] + ' × ' + (z[2] * 10 + z[1]) + ' = ' + z[3] + (mat(ps[4], z[3]) ? ' ✓' : '（对不上）') }).join('，') + '。']])
    }
    return null
  }

  /* ---------- 除法 ---------- */
  function rowsText(n, d) { /* 除法竖式每一行的数字，去掉横线 */
    return D().divRows(n, d).filter(function (r) { return r.s != null })
  }
  function genChu(s) {
    var L = s.difficulty, t, th = U.pick(L === 'L1' ? ['yu', 'heng'] : L === 'L2' ? ['heng2', 'shu', 'shu'] : ['yu2', 'shu', 'shu']), d, q, r, n, ps, c
    if (th === 'yu' || th === 'yu2') {
      d = th === 'yu' ? 9 : 99; q = th === 'yu' ? R(12, 98) : R(102, 989); r = d - 1; n = d * q + r
      var L1 = th === 'yu' ? '一位数' : '两位数'
      return U.makeQ(ID, 'chu', { theme: 'yu', stem: '一个数除以一个' + L1 + '，商是 ' + q + '，余数是 ' + r + '。被除数是多少？', fig: V().room(7, 5), ans: n, label: '被除数是', sol: [['先看余数', '余数是 ' + r + '，除数要比 ' + r + ' 大，' + L1 + '里只有 ' + d + '。'], ['变回乘法', '除数 × 商 + 余数 = 被除数：' + d + ' × ' + q + ' + ' + r + ' = ' + n + '。']], key: 'yu:' + [q, r] })
    }
    if (th === 'heng' || th === 'heng2') {
      d = R(3, 9); q = th === 'heng' ? R(12, 98) : R(102, 298); r = R(0, d - 1); n = d * q + r
      if (th === 'heng' && n < 100) return null
      ps = hide([n, q], th === 'heng' ? 2 : 3); if (cnt([ps[0]]) === 0 || cnt([ps[1]]) !== 1) return null
      c = exp(ps[1]).map(function (x) { return [x, d * x + r] })
      var hit = c.filter(function (x) { return mat(ps[0], x[1]) })
      if (hit.length !== 1) return null
      var nb = c.filter(function (x) { return String(x[1]).length === String(n).length && last(ps[0]) !== '□' ? x[1] % 10 === n % 10 : String(x[1]).length === String(n).length })
      if (nb.length > 5) return null
      return U.makeQ(ID, 'chu', { theme: 'heng', stem: '在 □ 里填上数字。这 ' + cnt(ps) + ' 个 □ 里的数字加起来是多少？　' + ps[0] + ' ÷ ' + d + ' = ' + ps[1] + (r ? '……' + r : ''), ans: total(ps, [n, q]), label: '加起来是', work: '试一试', sol: [['变回乘法', d + ' × ' + ps[1] + (r ? ' + ' + r : '') + ' = ' + ps[0] + '。'], [last(ps[0]) !== '□' ? '看末位和位数' : '看位数', '能试的有：' + nb.map(function (x) { return d + ' × ' + x[0] + (r ? ' + ' + r : '') + ' = ' + x[1] + (x[0] === q ? ' ✓' : '（对不上）') }).join('，') + '。'], ['填好', n + ' ÷ ' + d + ' = ' + D().res(n, d) + '。']], dia: D().divSVG(n, d), key: 'heng:' + ps.join('|') + '|' + [d, r] })
    }
    for (t = 0; t < 300; t++) {
      d = R(3, 9); q = R(12, 98); r = R(0, d - 1); n = d * q + r
      if (n < 100 || q % 10 === 0) continue
      var rs = rowsText(n, d), ns = [q, d, n].concat(rs.slice(2).map(function (x) { return x.s.trim() })) /* q d n p1 mid p2 r */
      if (ns.length !== 7) continue
      ps = hide(ns, L === 'L2' ? 6 : 8, null)
      if (ps[1] === '□' && cnt([ps[0]]) === 0) continue
      var DD = ps[1] === '□' ? [2, 3, 4, 5, 6, 7, 8, 9] : [d], Q = exp(ps[0]), g1 = [], all = []
      if (ps[1] === '□' && Q.some(function (x) { return mat(ps[2], x) })) continue
      DD.forEach(function (y) { Q.forEach(function (x) { if (mat(ps[3], Math.floor(x / 10) * y) && mat(ps[5], x % 10 * y) && x % 10) g1.push([x, y]) }) })
      var RR = ps[6] === '□' ? [0, 1, 2, 3, 4, 5, 6, 7, 8] : [r]
      g1.forEach(function (g) { RR.forEach(function (z) { if (z < g[1]) all.push([g[0], g[1], z, g[0] * g[1] + z]) }) })
      var ok = all.filter(function (g) { var f = rowsText(g[3], g[1]).slice(2).map(function (x) { return x.s.trim() }); return mat(ps[2], g[3]) && f.length === 4 && mat(ps[4], f[1]) })
      if (ok.length !== 1 || g1.length > (L === 'L2' ? 3 : 4)) continue
      /* 商的个位是 0 的情形竖式样子不同，不会混进来 */
      var rows = D().divRows(n, d), k = 0, order = [0, null, 3, 4, 5, 6], show = rows.map(function (x) {
        if (x.s == null) return x
        var o = order[k++]
        if (o == null) return { s: ps[1] + ps[2], br: x.br }
        return { s: x.s.replace(/\S+/, ps[o]) }
      })
      var bot = '余数是 ' + r + '。'
      return pack('chu', 'shu', ps, ns, V().gridSVG([{ rows: show }], 'fig-vq fig-r7', 0.95), D().divSVG(n, d, 0.72), [
        ['看两次乘', '除数 × 商的十位得 ' + ps[3] + '，除数 × 商的个位得 ' + ps[5] + '。'],
        ['试一试', (g1.length > 1 ? '能试的有：' : '只有：') + g1.map(function (g) { return '除数 ' + g[1] + '、商 ' + g[0] + '（' + Math.floor(g[0] / 10) * g[1] + ' 和 ' + g[0] % 10 * g[1] + '）' }).join('，') + '。'],
        ['看别的格子', '再对一对余数、落下来的数和被除数，只有除数 ' + d + '、商 ' + q + ' 对得上，' + bot],
        ['变回乘法', d + ' × ' + q + (r ? ' + ' + r : '') + ' = ' + n + ' ✓']])
    }
    return null
  }

  var TOPIC = {
    id: ID,
    no: '11',
    stage: 'L3A',
    name: '乘除法竖式谜',
    lesson: {
      v2: true,
      type: 'method',
      title: '乘除法竖式谜 · 方法讲解',
      goal: '会用末位把能填的数缩小到两三个；会一行一行看乘法竖式；会把除法变回乘法来填。',
      think: { q: '□□ × 9 = □□，两个两位数都是几？能填几种？', a: '2 种：10 × 9 = 90，11 × 9 = 99。12 × 9 = 108 就是三位数了，所以第一个数只能是 10 或 11。' },
      sections: [
        { kind: 'hook', paras: ['加减法谜，一位只有一个答案。乘法不一样：□ × 4 的末位是 8，□ 可以是 2，也可以是 7。', '别怕，先用末位把 10 个数字缩小到两个，再一个一个试，很快就出来了。'], get figHTML() { return draw([['', '2□'], ['×', '4'], '-', ['', '□08']], 'fig-vs', 1.05) } },
        { kind: 'move', name: '看末位，缩小范围', tip: '个位最好猜，先从个位开始。', steps: ['想乘法口诀：哪几个数乘出来，末位对得上？', '把能填的几个数都写下来。', '一个一个试，和露出来的数字对一对。'], pitfall: '乘双数和乘 5，末位常常有好几个能填，别写了一个就停。', get figHTML() { return draw([['', '27'], ['×', '4'], '-', ['', '108']], 'fig-vs', 1) }, variants: ['mo'] },
        { kind: 'move', name: '一行一行看，几位数定大小', tip: '乘两位数有两行，每一行都是一道小乘法。', steps: ['挑线索多的那一行先看。', '看这一行是几位数，再看末位，能试的就很少了。', '再看另一行，最后加起来对一对。'], pitfall: '第二行要错一位写，它的末位对着十位。', get figHTML() { return draw(mulRows(['12', '89', '108', '96', '1068']), 'fig-vs', 0.95) }, variants: ['hang'] },
        { kind: 'move', name: '除法变回乘法', tip: '除数 × 商 + 余数 = 被除数。', steps: ['先看余数：除数一定比余数大。', '每次减掉的数，都是除数乘商的一位。', '变成乘法，再用末位和位数去试。'], pitfall: '余数是 8，除数又是一位数，只能是 9。', get figHTML() { return D().divSVG(257, 4, 0.95) }, variants: ['chu'] },
        { kind: 'pick', rows: [['乘一位数，缺几个数字', '看末位，缩小范围', ['mo']], ['乘两位数，中间有两行', '一行一行看，几位数定大小', ['hang']], ['除法，缺几个数字', '除法变回乘法', ['chu']]] },
        { kind: 'chant', chant: '末位先缩小，几位定大小，剩下两三个，试试就知道；除法变乘法，余数比它小。' }
      ]
    },
    variants: [
      { id: 'mo', setting: 'vCcmMo', label: '乘一位数', idea: '先看个位：哪几个数乘出来末位对得上，写下来一个一个试。', gen: U.retry(genMo) },
      { id: 'hang', setting: 'vCcmHang', label: '乘两位数', idea: '两行分开看，每一行都是乘一位数，看它是几位数、末位是几。', gen: U.retry(genHang) },
      { id: 'chu', setting: 'vCcmChu', label: '除法', idea: '除数比余数大；除数乘商再加余数就是被除数，变成乘法来填。', lessonOk: function (q) { return q.theme === 'heng' || q.theme === 'shu' }, gen: U.retry(genChu) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '乘除法竖式谜 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics[ID] = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
