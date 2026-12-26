/**
 * 知识点「汉字和字母数字谜」（三年级上 12，对照学而思 5 级第 3 讲例 4～6、思维课程第 7、8 讲；拆题笔记 docs/l3/三上-12-汉字和字母数字谜.md）。
 * method 三招：上下都有的字，从个位试（jie）；首位进上来的是 1（zm，挑战档要分两种情况）；一个数乘进去，从个位一位一位试（cheng）。
 * 每道题都由「照这一招推」的函数推完才出，解析就是推的过程。独立自检 tools/check-aoshu-gen.js 的 checkZimumi。
 */
(function (root) {
  'use strict'

  var T = root.SumSum.aoshu.topics
  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var ID = 'zimumi'
  var WEI = ['个位', '十位', '百位', '千位', '万位']
  var NUM = '零一两三四'
  var ABC = 'ABCDEFGHJK'
  function draw(a, b, c) { return T.shushimi2.tools.draw(a, b, c) }
  function put(w, m) { return w.split('').map(function (c) { return m[c] }).join('') }
  function uniqCh(s) { return s.split('').filter(function (c, i, a) { return a.indexOf(c) === i }) }
  function same(kind) { return '相同的' + kind + '数字相同，不同的' + kind + '数字不同。' }

  /* ---------- 阶梯：上下都有的字 ---------- */
  var WORDS = ['我爱数学', '我爱读书', '我爱踢球', '我爱画画', '大家唱歌', '天天向上', '我爱运动', '小猫钓鱼', '好好学习'].filter(function (w) { return uniqCh(w).length === 4 })
  /* 每一位几个字：个位到最高位 */
  var SHAPE = { L1: [[3, 2, 1], [2, 2, 1], [3, 3, 1], [3, 3, 2]], L2: [[4, 3, 2, 1]], L3: [[4, 3, 2, 1], [4, 4, 2, 1], [4, 3, 3, 1], [3, 3, 2, 1]] }
  function genJie(s) {
    var L = s.difficulty, sh = U.pick(SHAPE[L]), n = sh.length, w = U.pick(WORDS).slice(4 - n), i
    var ds = []; while (ds.length < n) { var x = R(0, 9); if (ds.indexOf(x) < 0) ds.push(x) } /* 个位在前 */
    var sum = 0; for (i = 0; i < n; i++) sum += ds[i] * sh[i] * Math.pow(10, i)
    if (ds[n - 1] === 0 || String(sum).length !== n) return null
    for (i = 0; i < n; i++) if (ds[i] === 0 && lead(sh, i)) return null
    var S = String(sum).split('').reverse().map(Number), nodes = [{ d: [], c: 0 }], sol = [], most = 1, dead = 0
    for (i = 0; i < n; i++) {
      var nx = [], parts = []
      nodes.forEach(function (p) {
        var got = []
        for (var d = 0; d < 10; d++) {
          if (p.d.indexOf(d) >= 0 || d === 0 && lead(sh, i)) continue
          var t = d * sh[i] + p.c
          if (t % 10 !== S[i] || i === n - 1 && t > 9) continue
          got.push(d); nx.push({ d: p.d.concat(d), c: Math.floor(t / 10) })
        }
        if (!got.length) dead++
        var ch = w[n - 1 - i], pre = nodes.length > 1 ? w[n - i] + ' = ' + p.d[i - 1] + (p.c ? '，进 ' + p.c : '') + ' 时，' : (p.c ? '进上来 ' + p.c + '，' : '')
        parts.push(pre + (got.length ? ch + ' = ' + got.join(' 或 ') : '找不到合适的数'))
      })
      if (!nx.length || nx.length > 4) return null
      most = Math.max(most, nx.length)
      sol.push([WEI[i], sh[i] + ' 个「' + w[n - 1 - i] + '」加起来，' + (i ? '再加进位，' : '') + '末位要是 ' + S[i] + '。' + parts.join('；') + '。'])
      nodes = nx
    }
    if (nodes.length !== 1 || L === 'L3' && most < 3 || L === 'L2' && most > 2) return null
    var m = {}; for (i = 0; i < n; i++) m[w[n - 1 - i]] = ds[i]
    var rows = [], k
    for (k = 0; k < sh[0]; k++) { i = 0; while (i < n && sh[i] > k) i++; rows.unshift(w.slice(n - i)) }
    rows.sort(function (a, b) { return a.length - b.length })
    function fig(f, c, z) { return draw(rows.map(function (r, j) { return [j === rows.length - 1 ? '+' : '', f(r)] }).concat(['-', ['', String(sum)]]), c, z) }
    sol.push(['验一验', rows.map(function (r) { return +put(r, m) }).join(' + ') + ' = ' + sum + '。'])
    return U.makeQ(ID, 'jie', { stem: '每个汉字代表一个数字，' + same('汉字') + '「' + w + '」代表的' + NUM[n] + '位数是多少？', fig: fig(function (r) { return r }, 'fig-vq fig-r' + (rows.length > 3 ? 6 : 5), 1), ans: +put(w, m), label: '「' + w + '」是', work: '在竖式旁边试', sol: sol, dia: fig(function (r) { return put(r, m) }, 'fig-vs', 0.75), key: rows.join('+') + '=' + sum })
  }
  /* 这一位的字，有没有哪一行拿它当第一个字 */
  function lead(sh, i) { return i === sh.length - 1 || sh[i] > sh[i + 1] }

  /* ---------- 字母加法 ---------- */
  function pat(ns) { var m = {}, k = 0; return ns.map(function (n) { return String(n).split('').map(function (c) { if (m[c] == null) m[c] = ABC[k++]; return m[c] }).join('') }) }
  /* 某一位还剩哪些填法：m 已知的字母，c 已知的进位 */
  function col(P, m, c, i) {
    var L = P[2].length, a = P[0][P[0].length - 1 - i], b = P[1][P[1].length - 1 - i], s = P[2][L - 1 - i], out = []
    var ls = uniqCh([a, b, s].filter(function (x) { return x != null }).join('')).filter(function (x) { return m[x] == null }), used = {}
    Object.keys(m).forEach(function (k) { used[m[k]] = 1 })
    var heads = P.map(function (p) { return p[0] })
    ;(function rec(j, g, u) {
      if (j === ls.length) {
        var v = function (x) { return x == null ? 0 : m[x] != null ? m[x] : g[x] }
        for (var ci = 0; ci < 2; ci++) {
          if (c[i] != null && c[i] !== ci) continue
          var t = v(a) + v(b) + ci, co = Math.floor(t / 10)
          if (t % 10 !== v(s) || c[i + 1] != null && c[i + 1] !== co) continue
          var gg = {}; for (var z in g) gg[z] = g[z]
          out.push({ g: gg, ci: ci, co: co })
        }
        return
      }
      for (var d = heads.indexOf(ls[j]) >= 0 ? 1 : 0; d < 10; d++) if (!used[d] && !u[d]) { g[ls[j]] = d; u[d] = 1; rec(j + 1, g, u); delete u[d]; delete g[ls[j]] }
    })(0, {}, {})
    return { ls: ls, a: a, b: b, s: s, out: out }
  }
  function say(P, m, c, i, q) { /* 这一位长什么样 */
    function v(x) { return m[x] != null ? m[x] : x }
    var xs = [q.a, q.b].filter(function (x) { return x != null }).map(v)
    if (c[i] === 1) xs.push('1')
    return WEI[i] + '：' + xs.join(' + ') + (c[i] == null ? '，也许再加进位 1' : '') + '，末位是 ' + v(q.s) + (c[i + 1] === 1 ? '，还要进 1' : c[i + 1] === 0 ? '，不进位' : '')
  }
  function step(P, m, c) { /* 推一步；bad 哪一位对不上，done 推完 */
    var L = P[2].length, best = null
    for (var i = 0; i < L; i++) {
      var q = col(P, m, c, i)
      if (!q.out.length) return { bad: i }
      var got = {}, n = 0, cc = []
      q.ls.forEach(function (x) { if (q.out.every(function (o) { return o.g[x] === q.out[0].g[x] })) { got[x] = q.out[0].g[x]; n++ } })
      if (c[i] == null && q.out.every(function (o) { return o.ci === q.out[0].ci })) cc.push([i, q.out[0].ci])
      if (c[i + 1] == null && q.out.every(function (o) { return o.co === q.out[0].co })) cc.push([i + 1, q.out[0].co])
      if (!n && !cc.length) continue
      var sc = n * 10 - q.ls.length - i * 0.1 + (c[i] != null ? 3 : 0)
      if (!best || sc > best.sc) best = { sc: sc, i: i, q: q, got: got, n: n, cc: cc }
    }
    return best
  }
  function fin(P, m) { return uniqCh(P.join('')).every(function (x) { return m[x] != null }) }
  function run(P, m, c, log) {
    for (var t = 0; t < 14; t++) {
      if (fin(P, m)) { for (var i = 0; i < P[2].length; i++) if (!col(P, m, c, i).out.length) return { bad: i }; return +put(P[0], m) + +put(P[1], m) === +put(P[2], m) ? { ok: 1 } : { bad: 0 } }
      var b = step(P, m, c)
      if (!b) return { stuck: 1 }
      if (b.bad != null) return b
      var tx = say(P, m, c, b.i, b.q), r = Object.keys(b.got).map(function (x) { m[x] = b.got[x]; return x + ' = ' + b.got[x] })
      b.cc.forEach(function (x) { c[x[0]] = x[1]; if (x[0] === b.i) r.push(x[1] ? '后一位进了 1' : '后一位没进位'); else if (!b.q.ls.length || !b.n) r.push(x[1] ? '这一位进 1' : '这一位不进位') })
      log.push([tx, (b.n ? '只能是 ' : '所以') + r.join('，')])
    }
    return { stuck: 1 }
  }
  function solve(P, max) { /* 返回 { sol, split } 或 null */
    var L = P[2].length, m = {}, c = { 0: 0 }, sol = [], log = []
    c[L] = 0
    if (L > P[1].length) { m[P[2][0]] = 1; c[L - 1] = 1; sol.push(['看首位', '两个数加起来多出一位，多的那一位是进上来的，只能是 1：' + P[2][0] + ' = 1。']) }
    var r = run(P, m, c, log)
    function flush(l) { l.forEach(function (x) { sol.push(['往下推', x[0] + '，' + x[1] + '。']) }) }
    flush(log)
    if (r.ok) return { sol: sol, split: 0, m: m }
    if (!r.stuck) return null
    var bi = -1, bq = null
    for (var i = 0; i < L; i++) { var q = col(P, m, c, i); if (q.ls.length && (!bq || q.out.length < bq.out.length)) { bq = q; bi = i } }
    if (!bq || bq.out.length > max || bq.out.length < 2) return null
    var good = null, txt = [], bad = 0
    bq.out.forEach(function (o) {
      var mm = {}, c2 = {}, k, lg = []; for (k in m) mm[k] = m[k]; for (k in c) c2[k] = c[k]
      for (k in o.g) mm[k] = o.g[k]
      c2[bi] = o.ci; c2[bi + 1] = o.co
      var rr = run(P, mm, c2, lg), nm = bq.ls.map(function (x) { return x + ' = ' + o.g[x] }).join('、') + (bq.out.some(function (z) { return z !== o && bq.ls.every(function (x) { return z.g[x] === o.g[x] }) }) ? (o.ci ? '（有进位）' : '（没进位）') : '')
      if (rr.stuck) { bad = 1; return }
      if (rr.ok) { if (good) bad = 1; good = mm; txt.push(nm + '：' + (lg.length ? lg.map(function (x) { return x[1].replace(/^只能是 |^所以/, '') }).join('，') + '，' : '') + '都对得上 ✓') } else txt.push(nm + '：' + WEI[rr.bad] + '对不上 ✗')
    })
    if (bad || !good) return null
    sol.push(['分开试', say(P, m, c, bi, bq) + '，有 ' + bq.out.length + ' 种可能。'])
    txt.forEach(function (t) { sol.push(['试一试', t + '。']) })
    return { sol: sol, split: bq.out.length, m: good }
  }
  var POOL = {}
  function pool(k) { /* 样子只对应一组数的加法 */
    if (POOL[k]) return POOL[k]
    var la = k[0] === '2' ? 10 : 100, lb = k[1] === '2' ? 10 : 100, seen = {}, out = [], a, b, p
    for (a = la; a < la * 10; a++) for (b = Math.max(lb, 10 * lb - a, la === lb ? a : 0); b < lb * 10; b++) { p = pat([a, b, a + b]).join('+'); seen[p] = (seen[p] || 0) + 1 }
    for (p in seen) if (seen[p] === 1) out.push(p.split('+'))
    return (POOL[k] = out)
  }
  function genZm(s) {
    var L = s.difficulty, P = U.pick(pool(L === 'L1' ? U.pick(['22', '23', '23']) : L === 'L2' ? U.pick(['23', '33']) : '33')), r = solve(P, 3)
    if (!r || (L === 'L3') !== r.split > 0 || r.sol.length > (L === 'L1' ? 5 : 7)) return null
    var N = P.map(function (p) { return +put(p, r.m) }), ask = uniqCh(P[0]).length >= uniqCh(P[1]).length && P[0].length === P[1].length ? 0 : 1
    function fig(f, c, z) { return draw([['', f(P[0])], ['+', f(P[1])], '-', ['', f(P[2])]], c, z) }
    return U.makeQ(ID, 'zm', { stem: '每个字母代表一个数字，' + same('字母') + P[ask] + ' 代表的' + NUM[P[ask].length] + '位数是多少？', fig: fig(function (p) { return p }, 'fig-vq fig-r5', 1.05), ans: N[ask], label: P[ask] + ' 是', work: '在竖式旁边试', sol: r.sol.concat([['验一验', N[0] + ' + ' + N[1] + ' = ' + N[2] + '。']]), dia: fig(function (p) { return put(p, r.m) }, 'fig-vs', 0.78), key: P.join('+') })
  }

  /* ---------- 字母乘一个数 ---------- */
  var MUL = {}
  function mulPool(n) {
    if (MUL[n]) return MUL[n]
    var out = [], lo = Math.pow(10, n - 1)
    for (var d = 2; d < 10; d++) {
      var seen = {}
      for (var a = lo; a < lo * 10; a++) { var p = pat([a, a * d]).join('+'); seen[p] = seen[p] ? -1 : a }
      for (p in seen) if (seen[p] > 0) out.push([p.split('+')[0], p.split('+')[1], d])
    }
    return (MUL[n] = out)
  }
  function solveMul(P, d) {
    var A = P[0], Z = P[1], n = A.length, sol = [], nodes = [{ m: {}, c: 0 }], most = 0
    if (Z.length === n && d > 4) { nodes[0].m[A[0]] = 1; sol.push(['看位数', '乘 ' + d + ' 以后还是' + NUM[n] + '位数，最高位只能是 1，不然就要多出一位：' + A[0] + ' = 1。']) }
    for (var i = 0; i < Z.length; i++) {
      var a = A[n - 1 - i], z = Z[Z.length - 1 - i], nx = [], ls = null
      nodes.forEach(function (o) {
        for (var x = 0; x < 10; x++) {
          var m = {}, k, bad = false; for (k in o.m) m[k] = o.m[k]
          if (a == null) { if (x) break } else if (m[a] != null) { if (m[a] !== x) continue } else { for (k in m) if (m[k] === x) bad = true; if (bad || x === 0 && a === A[0]) continue; m[a] = x }
          var t = (a == null ? 0 : x * d) + o.c, u = t % 10
          if (m[z] != null) { if (m[z] !== u) continue } else { bad = false; for (k in m) if (m[k] === u) bad = true; if (bad) continue; m[z] = u }
          if (m[Z[0]] === 0 || m[A[0]] === 0 || i === Z.length - 1 && t > 9) continue
          nx.push({ m: m, c: Math.floor(t / 10) })
        }
      })
      if (!nx.length || nx.length > 4) return null
      most = Math.max(most, nx.length)
      ls = uniqCh(A + Z).filter(function (x) { return nx[0].m[x] != null })
      sol.push([WEI[i], (a == null ? '写的是进上来的数，要对上 ' + z : a + ' × ' + d + (i ? '，再加进位' : '') + '，末位是 ' + z) + '。' + (nx.length > 1 ? '能行的有：' : '只有：') + nx.map(function (o) { return ls.map(function (x) { return x + ' = ' + o.m[x] }).join('、') }).join('；') + '。'])
      nodes = nx
      if (nodes.length === 1 && fin(P, nodes[0].m)) break
    }
    return nodes.length === 1 && most > 0 ? { sol: sol, m: nodes[0].m, most: most } : null
  }
  function genCheng(s) {
    var L = s.difficulty, p = U.pick(mulPool(L === 'L1' ? 2 : L === 'L2' ? 3 : 4)), P = [p[0], p[1]], d = p[2], r = solveMul(P, d)
    if (!r || L === 'L3' && (r.most < 2 || uniqCh(p[0] + p[1]).length > 5) || r.sol.length > 6) return null
    var a = +put(P[0], r.m), b = +put(P[1], r.m)
    function fig(f, c, z) { return draw([['', f(P[0])], ['×', '' + d], '-', ['', f(P[1])]], c, z) }
    return U.makeQ(ID, 'cheng', { stem: '每个字母代表一个数字，' + same('字母') + P[0] + ' 代表的' + NUM[P[0].length] + '位数是多少？', fig: fig(function (x) { return x }, 'fig-vq fig-r5', 1.05), ans: a, label: P[0] + ' 是', work: '在竖式旁边试', sol: r.sol.concat([['验一验', a + ' × ' + d + ' = ' + b + '。']]), dia: fig(function (x) { return put(x, r.m) }, 'fig-vs', 0.78), key: P.join('=') + '*' + d })
  }

  var TOPIC = {
    id: ID,
    no: '12',
    stage: 'L3A',
    name: '汉字和字母数字谜',
    lesson: {
      v2: true,
      type: 'method',
      title: '汉字和字母谜 · 方法讲解',
      goal: '会从个位开始试相同的字；会从「多出来的首位是 1」往下推；有两种可能时，会分开试、走不通就换。',
      think: { q: '1ABCDE × 3 = ABCDE1，每个字母代表一个数字。1ABCDE 是多少？', a: '142857。E × 3 的末位是 1，E = 7；再往前，D × 3 + 2 的末位是 7，D = 5；这样一位一位推，C = 8、B = 2、A = 4。' },
      sections: [
        { kind: 'hook', paras: ['字母谜里一个数字都没有，怎么下手？找最特别的那一位。', '两个三位数加起来，最多是 1998。所以和要是四位数，第一位一定是 1。'], get figHTML() { return draw([['', 'ABC'], ['+', 'ABC'], '-', ['', 'DEFB']], 'fig-vs', 1.05) } },
        { kind: 'move', name: '上下都有的字，从个位试', tip: '个位没有别的进上来，最好试。', steps: ['数一数个位有几个相同的字，加起来末位要是几。', '把能行的数写下来，记住各进几。', '带着进位看十位，再看百位，对不上的划掉。'], pitfall: '3 个、4 个字相加，进位可能是 2 或 3，别只想着进 1。', get figHTML() { return draw([['', '9'], ['', '69'], ['', '469'], ['+', '1469'], '-', ['', '2016']], 'fig-vs', 0.95) }, variants: ['jie'] },
        { kind: 'move', name: '首位进上来的一定是 1', tip: '两个数相加，进位最多是 1。', steps: ['和多出一位，那一位就是 1，把一样的字母都换成 1。', '哪一位只剩一个字母不知道，就先推哪一位。', '有两种可能就分开试，走不通就换另一种。'], pitfall: '不同的字母不能是同一个数字，推出来重复了，就是走不通。', get figHTML() { return draw([['', '92'], ['+', '922'], '-', ['', '1014']], 'fig-vs', 1) }, variants: ['zm'] },
        { kind: 'move', name: '乘一个数，从个位一位一位试', tip: '乘法也从个位开始，每一位都带着进位。', steps: ['先看位数：乘完没多出一位，最高位就很小。', '看个位：几乘这个数，末位对得上？', '带着进位往前推，对不上的划掉。'], pitfall: '同一个字母在两行都有，两边要换成同一个数字。', get figHTML() { return draw([['', '37'], ['×', '3'], '-', ['', '111']], 'fig-vs', 1) }, variants: ['cheng'] },
        { kind: 'pick', rows: [['好几行相加，同一个字上下都有', '上下都有的字，从个位试', ['jie']], ['两个数相加，和多出一位', '首位进上来的一定是 1', ['zm']], ['一个数乘几，全是字母', '乘一个数，从个位一位一位试', ['cheng']]] },
        { kind: 'chant', chant: '一样的字从个位试，多出的首位就是 1；两种可能分开走，重复不对就换路。' }
      ]
    },
    variants: [
      { id: 'jie', setting: 'vZmmJie', label: '汉字阶梯', idea: '个位是几个一样的字相加，先试个位，再带着进位一位一位往前推。', gen: U.retry(genJie) },
      { id: 'zm', setting: 'vZmmJia', label: '字母加法', idea: '和多出来的首位一定是 1，换掉一样的字母，再找只剩一个不知道的那一位。', gen: U.retry(genZm) },
      { id: 'cheng', setting: 'vZmmCheng', label: '字母乘一个数', idea: '先看乘完有没有多出一位，再从个位试起，每一位都带着进位对末位。', gen: U.retry(genCheng) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '汉字和字母谜 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics[ID] = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
