/**
 * 知识点「数阵图（进阶）」（二年级下 25，对照学而思大白本二年级第 10 讲第 4、13～15 题，2 级第 15 讲例 2；拆题笔记 docs/l2/二下-25-数阵图进阶.md）。
 * method 四招，接一年级下两节「数阵图」：加法塔倒着减（ta）；每个数用了几次（quan）；4×4 幻方先补只缺一个的线（huan）；全部的和减已知的（he）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkShuzhenjj。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('shuzhenjj', v, o) }
  function sum(a) { return a.reduce(function (x, y) { return x + y }, 0) }
  function circ(x, y, t, r, sq) { return (sq ? '<rect x="' + (x - r) + '" y="' + (y - r) + '" width="' + 2 * r + '" height="' + 2 * r + '"' : '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"') + ' fill="#fff" stroke="#000" stroke-width="1.3"/>' + (t === '' ? '' : '<text x="' + x + '" y="' + (y + 4) + '" font-size="12" text-anchor="middle">' + t + '</text>') }

  /* ---------- 第一招：加法塔。V[r][c]，r = 0 是塔尖，下面两个加起来写在上面 ---------- */
  function tower(V, cls) { var n = V.length, w = 32, h = 19, s = ''; V.forEach(function (row, r) { row.forEach(function (t, c) { var x = 1 + (n - 1 - r) * w / 2 + c * w, y = 1 + r * h; s += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + (t === '？' ? '#ddd' : '#fff') + '" stroke="#000" stroke-width="1.2"/><text class="ta" x="' + (x + w / 2) + '" y="' + (y + 13.5) + '" font-size="12" text-anchor="middle">' + t + '</text>' }) }); return U.svgBox(n * w + 2, n * h + 2, cls || 'fig-e2', 1.35, s) }
  function build(b) { var V = [b]; while (V[0].length > 1) V.unshift(V[0].slice(1).map(function (x, i) { return x + V[0][i] })); return V }
  function genTa(s) {
    var d = s.difficulty, n = d === 'L1' ? 3 : 4, b = [], i, j, hi = d === 'L1' ? 12 : 9; for (i = 0; i < n; i++) b.push(R(1, hi))
    var V = build(b), K = V.map(function (r) { return r.map(function () { return false }) })
    if (d === 'L3' && U.rand() < 0.5) { /* 三层，只知道塔尖和下面两头 */
      b = [R(1, 20), R(2, 20), R(1, 20)]; V = build(b); var T = V[0][0]
      return mk('ta', { theme: 'zhong', stem: '每个格子里的数，都是它下面两个数的和。「？」是几？', fig: tower([[T], ['', ''], [b[0], '？', b[2]]]), ans: b[1], label: '「？」是', suffix: '。', sol: [['想一想', '中间的「？」往左上加一次，往右上又加一次，到塔尖一共用了 2 次。'], ['第 1 步', '塔尖里去掉两头的数：' + T + ' − ' + b[0] + ' − ' + b[2] + ' = ' + 2 * b[1] + '。'], ['第 2 步', '这是 2 个「？」：' + 2 * b[1] + ' ÷ 2 = ' + b[1] + '。']], key: 'zhong:' + b })
    }
    /* 从塔尖起挑 n 个格子，其余一个一个推得出来，最后推到「？」 */
    var cells = []; for (i = 0; i < n; i++) for (j = 0; j <= i; j++) cells.push([i, j])
    cells = U.shuffled(cells); var give = cells.slice(0, n); give.forEach(function (c) { K[c[0]][c[1]] = true })
    var st = [], go = true
    while (go) { go = false; for (i = 0; i < n - 1; i++) for (j = 0; j <= i; j++) { var t = [[i, j], [i + 1, j], [i + 1, j + 1]], un = t.filter(function (c) { return !K[c[0]][c[1]] }); if (un.length === 1) { var u = un[0]; K[u[0]][u[1]] = true; go = true; var o = t.filter(function (c) { return c !== u }).map(function (c) { return V[c[0]][c[1]] }); st.push([u, u[0] === i ? o[0] + ' + ' + o[1] + ' = ' + V[u[0]][u[1]] : o[0] + ' − ' + o[1] + ' = ' + V[u[0]][u[1]]]) } } }
    if (K.some(function (r) { return r.some(function (x) { return !x }) })) return null
    var last = st[st.length - 1][0], minus = st.filter(function (x) { return x[1].indexOf('−') >= 0 }).length; if (last[0] !== n - 1 && last[0] !== 0 || minus < (d === 'L1' ? 1 : 2)) return null
    var need = [], want = {}; want[last.join()] = 1
    for (i = st.length - 1; i >= 0; i--) if (want[st[i][0].join()]) { need.unshift(st[i]); var q = st[i][0]; [[q[0] - 1, q[1]], [q[0] - 1, q[1] - 1], [q[0] + 1, q[1]], [q[0] + 1, q[1] + 1], [q[0], q[1] - 1], [q[0], q[1] + 1]].forEach(function (c) { want[c.join()] = 1 }) }
    var G = V.map(function (r, a) { return r.map(function (v, c) { return a === last[0] && c === last[1] ? '？' : give.some(function (g) { return g[0] === a && g[1] === c }) ? v : '' }) })
    return mk('ta', { theme: 'tui', stem: '每个格子里的数，都是它下面两个数的和。「？」是几？', fig: tower(G), ans: V[last[0]][last[1]], label: '「？」是', suffix: '。', work: '填一填', sol: [['找得出的先填', '三个格子连成一个小塔，知道两个就能算第三个：上面 = 两个相加；下面 = 上面减去旁边的。'], ['一步一步', need.map(function (x) { return x[1] }).join('；') + '。'], ['最后', '「？」是 ' + V[last[0]][last[1]] + '。']], dia: tower(V, 'fig-e2'), key: 'tui:' + b + ':' + give.map(function (g) { return g.join('') }).sort() })
  }

  /* ---------- 第二招：每个数用了几次 ---------- */
  function ringPts(n, r, cx, cy) { return Array.from({ length: n }, function (_, i) { var t = i / n * Math.PI * 2 - Math.PI / 2; return [Math.round((cx + r * Math.cos(t)) * 10) / 10, Math.round((cy + r * Math.sin(t)) * 10) / 10] }) }
  function genQuan(s) {
    var d = s.difficulty, f = d === 'L1' ? 'huan3' : d === 'L2' ? U.pick(['huan3', 'jiao3']) : U.pick(['huan5', 'jiao3', 'jiao4']), i, sv = '', n, v
    if (f === 'huan3' || f === 'huan5') { /* 圈里填数，线上写相邻两个的和 */
      n = f === 'huan3' ? 3 : 5; v = []; for (i = 0; i < n; i++) v.push(R(2, d === 'L1' ? 12 : 20)); var E = v.map(function (x, i) { return x + v[(i + 1) % n] }), P = ringPts(n, n === 3 ? 34 : 38, 50, n === 3 ? 44 : 48), T = sum(E), k = R(0, n - 1)
      if (new Set(v).size < n) return null
      P.forEach(function (p, i) { var q = P[(i + 1) % n], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; sv += '<path d="M' + p.join(' ') + 'L' + q.join(' ') + '" stroke="#000" stroke-width="1.2"/><rect x="' + (mx - 8) + '" y="' + (my - 6.5) + '" width="16" height="13" fill="#fff"/><text class="he" x="' + mx + '" y="' + (my + 4) + '" font-size="11" text-anchor="middle">' + E[i] + '</text>' })
      P.forEach(function (p, i) { sv += circ(p[0], p[1], i === k ? '？' : '', 10) })
      var opp = []; for (i = 1; i < n; i += 2) opp.push(E[(k + i) % n])
      return mk('quan', { theme: f, stem: '线上的数，是它两头圆圈里两个数的和。「？」是几？', fig: U.svgBox(100, n === 3 ? 76 : 98, 'fig-e3', 1.75, sv), ans: v[k], label: '「？」是', suffix: '。', sol: [['想一想', '每个圆圈连着 2 条线，把线上的数全加起来，每个圆圈都加了 2 次。'], ['第 1 步', E.join(' + ') + ' = ' + T + '，' + n + ' 个圆圈的和是 ' + T + ' ÷ 2 = ' + T / 2 + '。'], ['第 2 步', '不挨着「？」的' + (n === 3 ? '那条线，正好是另外两个圆圈' : '两条线，正好是另外 4 个圆圈') + '：' + opp.join(' + ') + (n === 3 ? '' : ' = ' + sum(opp)) + '。'], ['第 3 步', T / 2 + ' − ' + sum(opp) + ' = ' + v[k] + '。']], key: f + ':' + v + k })
    }
    /* 三角形每边 3 个、正方形每边 3 个：角上的数用了 2 次 */
    n = f === 'jiao3' ? 3 : 4; var m = 2 * n, a = R(1, d === 'L2' ? 3 : 5), N = Array.from({ length: m }, function (_, i) { return a + i }), S0 = sum(N), C = R(n * (2 * a + n - 1) / 2, n * (2 * a + 2 * m - n - 1) / 2), Z = (S0 + C) / n
    if (Z % 1 || !fits(N, n, Z)) return null
    var Q = n === 3 ? [[50, 12], [88, 74], [12, 74]] : [[14, 14], [80, 14], [80, 76], [14, 76]]
    Q.forEach(function (p, i) { var q = Q[(i + 1) % n]; sv += '<path d="M' + p.join(' ') + 'L' + q.join(' ') + '" stroke="#000" stroke-width="1.2"/>' })
    Q.forEach(function (p, i) { var q = Q[(i + 1) % n]; sv += circ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, '', 9.5) + circ(p[0], p[1], '★', 9.5) })
    return mk('quan', { theme: f, stem: '把 ' + a + ' 到 ' + (a + m - 1) + ' 这 ' + m + ' 个数填进圆圈，每个数用一次，使每条边上 3 个数的和都是 ' + Z + '。' + (n === 3 ? '三' : '四') + '个角上（★）的数加起来是几？', fig: U.svgBox(n === 3 ? 100 : 94, n === 3 ? 86 : 90, 'fig-e3', 1.75, sv), ans: C, label: '加起来是', suffix: '。', sol: [['想一想', '把 ' + n + ' 条边的和加起来，角上的数在两条边上，用了 2 次；边中间的数只用 1 次。'], ['第 1 步', n + ' 条边：' + Z + ' × ' + n + ' = ' + Z * n + '。'], ['第 2 步', N.join(' + ') + ' = ' + S0 + '，每个数只算 1 次。'], ['第 3 步', '多出来的就是角上的数：' + Z * n + ' − ' + S0 + ' = ' + C + '。']], key: f + ':' + a + ',' + Z })
  }
  var MF = {}
  function fits(N, n, Z) { /* 真的填得出来才出 */
    var key = N[0] + ',' + n + ',' + Z; if (key in MF) return MF[key]
    var ok = false, used = {}
    ;(function go(c) { if (ok) return; if (c.length === n) { var mids = [], good = c.every(function (x, i) { var y = Z - x - c[(i + 1) % n]; if (N.indexOf(y) < 0 || used[y] || mids.indexOf(y) >= 0) return false; mids.push(y); return true }); if (good) ok = true; return } N.forEach(function (x) { if (used[x]) return; used[x] = 1; go(c.concat(x)); used[x] = 0 }) })([])
    return (MF[key] = ok)
  }

  /* ---------- 第三招：4×4 幻方 ---------- */
  var BASE = [[16, 3, 2, 13], [5, 10, 11, 8], [9, 6, 7, 12], [4, 15, 14, 1]]
  var LINES = []; (function () { for (var i = 0; i < 4; i++) { LINES.push([0, 1, 2, 3].map(function (j) { return i * 4 + j })); LINES.push([0, 1, 2, 3].map(function (j) { return j * 4 + i })) } LINES.push([0, 5, 10, 15], [3, 6, 9, 12]) })()
  function lname(L) { return L[1] - L[0] === 1 ? '第 ' + (L[0] / 4 + 1) + ' 行' : L[1] - L[0] === 4 ? '第 ' + (L[0] + 1) + ' 列' : '斜着的一条' }
  function square(g, mark, cls) { var s = '', w = 21; g.forEach(function (t, i) { var x = 1 + i % 4 * w, y = 1 + Math.floor(i / 4) * w; s += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + w + '" fill="' + (i === mark ? '#ddd' : '#fff') + '" stroke="#000" stroke-width="1.2"/><text class="ge" x="' + (x + w / 2) + '" y="' + (y + 14.5) + '" font-size="12" text-anchor="middle">' + t + '</text>' }); return U.svgBox(4 * w + 2, 4 * w + 2, cls || 'fig-e3', 1.75, s) }
  function canFill(hid) { var un = Object.assign({}, hid), go = true; while (go) { go = false; LINES.forEach(function (L) { var e = L.filter(function (c) { return un[c] }); if (e.length === 1) { delete un[e[0]]; go = true } }) } return !Object.keys(un).length }
  function genHuan(s) {
    var d = s.difficulty, M = BASE.map(function (r) { return r.slice() }), i, add = d === 'L1' ? 0 : R(0, 9), t = R(0, 7)
    if (t & 1) M.reverse(); if (t & 2) M = M.map(function (r) { return r.slice().reverse() }); if (t & 4) M = M[0].map(function (_, c) { return M.map(function (r) { return r[c] }) })
    var g = [].concat.apply([], M).map(function (x) { return x + add }), S = 34 + 4 * add, blanks = d === 'L1' ? R(4, 5) : d === 'L2' ? R(5, 6) : 7, idx = U.shuffled(Array.from({ length: 16 }, function (_, i) { return i })), hid = {}, num = 0
    /* 一格一格藏，藏了还推得出来、还留着一条满的线才藏 */
    idx.forEach(function (i) { if (num >= blanks) return; hid[i] = 1; if (canFill(hid) && LINES.some(function (L) { return L.every(function (c) { return !hid[c] }) })) num++; else delete hid[i] })
    if (num < (d === 'L1' ? 4 : d === 'L2' ? 5 : 6)) return null
    var full = LINES.filter(function (L) { return L.every(function (i) { return !hid[i] }) })[0], un = Object.assign({}, hid), st = [], go = true
    while (go) { go = false; for (i = 0; i < LINES.length; i++) { var e = LINES[i].filter(function (c) { return un[c] }); if (e.length === 1) { st.push([e[0], LINES[i]]); delete un[e[0]]; go = true; break } } }
    if (Object.keys(un).length) return null
    /* 「？」放在要推两步以上的格子 */
    var dep = {}, best = null; st.forEach(function (x) { dep[x[0]] = 1 + Math.max.apply(null, x[1].map(function (c) { return c !== x[0] && dep[c] ? dep[c] : 0 })) })
    var minD = d === 'L1' ? 1 : d === 'L2' ? 2 : 3, cand = st.filter(function (x) { return dep[x[0]] >= minD && !LINES.some(function (L) { return minD > 1 && L.indexOf(x[0]) >= 0 && L.filter(function (c) { return hid[c] }).length === 1 }) }); if (!cand.length) return null
    best = U.pick(cand); var want = {}, need = []; want[best[0]] = 1
    for (i = st.indexOf(best); i >= 0; i--) if (want[st[i][0]]) { need.unshift(st[i]); st[i][1].forEach(function (c) { if (hid[c]) want[c] = 1 }) }
    if (need.length > 4) return null
    return mk('huan', { theme: '' + need.length, stem: '在空格里填数，使每行、每列、两条斜线上 4 个数的和都' + (d === 'L1' ? '是 ' + S : '相等') + '。「？」是几？', fig: square(g.map(function (v, i) { return i === best[0] ? '？' : hid[i] ? '' : v }), best[0]), ans: g[best[0]], label: '「？」是', suffix: '。', work: '填一填', sol: (d === 'L1' ? [] : [['先求和', lname(full) + '四个数都有：' + full.map(function (c) { return g[c] }).join(' + ') + ' = ' + S + '，每条线都是 ' + S + '。']]).concat([['找只缺一个的', need.map(function (x) { var o = x[1].filter(function (c) { return c !== x[0] }).map(function (c) { return g[c] }); return lname(x[1]) + '缺一个：' + S + ' − ' + o.join(' − ') + ' = ' + g[x[0]] }).join('；') + '。'], ['定下来', '「？」是 ' + g[best[0]] + '。']]), dia: square(g, best[0], 'fig-e2'), key: t + ',' + add + ':' + Object.keys(hid) + ':' + best[0] })
  }

  /* ---------- 第四招：全部的和 ---------- */
  function genHe(s) {
    var d = s.difficulty, f = U.pick(d === 'L1' ? ['zu', 'qu'] : d === 'L2' ? ['zu', 'qu', 'duo', 'lou'] : ['duo', 'lou', 'qu', 'jiao']), n = d === 'L1' ? R(6, 9) : R(8, 10), T = n * (n + 1) / 2, all = Array.from({ length: n }, function (_, i) { return i + 1 }), sm = ['第 1 步', all.join(' + ') + ' = ' + T + '。'], x = R(1, n)
    if (f === 'qu') { if ((T - x) % 2) return null; var k = (T - x) / 2; return mk('he', { theme: f, stem: '从 1 到 ' + n + ' 里去掉一个数，剩下的数正好分成两组，每组的和都是 ' + k + '。去掉的是几？', ans: x, label: '去掉的是', suffix: '。', sol: [sm, ['第 2 步', '剩下的两组：' + k + ' + ' + k + ' = ' + 2 * k + '。'], ['第 3 步', '少的就是去掉的：' + T + ' − ' + 2 * k + ' = ' + x + '。']], key: f + ':' + n + ',' + x }) }
    if (f === 'zu') { var p = U.shuffled(all), a = R(2, 3), b = R(2, 3), A = sum(p.slice(0, a)), B = sum(p.slice(a, a + b)), C = T - A - B, c = n - a - b; if (c < 1) return null; return mk('he', { theme: f, stem: '把 1 到 ' + n + ' 这 ' + n + ' 个数分成三组，每个数用一次。第一组 ' + a + ' 个数，和是 ' + A + '；第二组 ' + b + ' 个数，和是 ' + B + '。第三组' + (c > 1 ? '的 ' + c + ' 个数加起来是几？' : '只有 1 个数，是几？'), ans: C, label: c > 1 ? '加起来是' : '是', suffix: '。', sol: [sm, ['第 2 步', T + ' − ' + A + ' − ' + B + ' = ' + C + '。'], ['小窍门', '不用知道每组是哪几个数，只看全部的和。']], key: f + ':' + [n, a, b, A, B] }) }
    if (f === 'duo') return mk('he', { theme: f, stem: '小马虎把 1 到 ' + n + ' 加起来，有一个数多加了一次，算出来是 ' + (T + x) + '。多加的是几？', ans: x, label: '多加的是', suffix: '。', sol: [sm, ['第 2 步', '多出来的就是多加的那个：' + (T + x) + ' − ' + T + ' = ' + x + '。']], key: f + ':' + n + ',' + x })
    if (f === 'lou') return mk('he', { theme: f, stem: '小马虎把 1 到 ' + n + ' 加起来，漏加了一个数，算出来是 ' + (T - x) + '。漏加的是几？', ans: x, label: '漏加的是', suffix: '。', sol: [sm, ['第 2 步', '少掉的就是漏加的那个：' + T + ' − ' + (T - x) + ' = ' + x + '。']], key: f + ':' + n + ',' + x })
    /* 一个字用了几次 */
    var W = '数学真好玩我爱动脑筋'.split('').slice(0, n), t = R(2, 3), y = R(1, n), Z = T + (t - 1) * y, w = U.pick(W.slice(0, 5))
    return mk('he', { theme: f, stem: W.join('、') + '这 ' + n + ' 个字，分别代表 1 到 ' + n + ' 里不同的数。把它们全部加起来，「' + w + '」又多加了 ' + (t - 1) + ' 次，和是 ' + Z + '。「' + w + '」代表几？', ans: y, label: '「' + w + '」是', suffix: '。', sol: [['第 1 步', '每个字加 1 次，就是 1 到 ' + n + ' 的和：' + T + '。'], ['第 2 步', '多出来的 ' + Z + ' − ' + T + ' = ' + (Z - T) + '，是 ' + (t - 1) + ' 个「' + w + '」' + (t > 2 ? '，' + (Z - T) + ' ÷ 2 = ' + y : '') + '。']], key: f + ':' + [n, t, y] })
  }

  var TOPIC = {
    id: 'shuzhenjj',
    no: '25',
    stage: 'L2B',
    name: '数阵图（进阶）',
    lesson: {
      v2: true,
      type: 'method',
      title: '数阵图（进阶） · 方法讲解',
      goal: '会倒着填加法塔；会看每个数用了几次；会填 4×4 幻方；会用全部的和去减。',
      think: { q: '用 1 到 16 填 4×4 幻方，每个数用一次。不知道怎么填，能先知道每行的和吗？', a: '能，是 34。1 + 2 + … + 16 = 136，4 行的和一样，136 ÷ 4 = 34。' },
      sections: [
        { kind: 'hook', paras: ['「数阵图」学过：重叠的数用了两次，线和加起来会比总数多。', '这一课更厉害：看看每个数到底用了几次。中间的 5 往两边各加一次，塔尖里就有两个 5。'], figHTML: tower([[17], [8, 9], [3, 5, 4]]) },
        { kind: 'move', name: '加法塔，倒着减', tip: '上面 = 下面两个相加；下面 = 上面 − 旁边。', steps: ['找连成小塔的三个格子，知道两个就算第三个。', '算出一个，再找下一个小塔。', '只知道塔尖和两头：中间的数用了 2 次，先减两头再 ÷ 2。'], pitfall: '求下面的要减，不是加。', variants: ['ta'] },
        { kind: 'move', name: '看每个数用了几次', tip: '角上的数在两条边上，加了 2 次。', steps: ['把所有线上的和加起来。', '想一想：哪些数加了 2 次，哪些只加 1 次。', '圆圈都用了 2 次，就 ÷ 2；只有角用了 2 次，就减去全部数的和。'], pitfall: '不用试着填，先看用了几次。', variants: ['quan'] },
        { kind: 'move', name: '幻方，先补只缺一个的', tip: '四个数的和知道了，只空一格就能减出来。', steps: ['找一条四个数都有的线，求出和。', '找只空一格的行、列、斜线，减出来。', '填了一个，又会有新的线只空一格。'], pitfall: '斜线也要看，常常第一步就在斜线上。', variants: ['huan'] },
        { kind: 'move', name: '全部的和，减知道的', tip: '1 到 9 加起来总是 45。', steps: ['先算全部数加起来是几。', '减去知道的几组，剩下的就是要求的。', '多加了、漏加了：和全部的和比一比，差多少。'], pitfall: '看清楚是从 1 到几，和不一样。', variants: ['he'] },
        { kind: 'pick', rows: [['一层一层加上去的塔', '加法塔，倒着减', ['ta']], ['圆圈连着线，每条线有和', '看每个数用了几次', ['quan']], ['4 行 4 列，和都相等', '幻方，先补只缺一个的', ['huan']], ['1 到几全用上', '全部的和，减知道的', ['he']]] },
        { kind: 'chant', chant: '上塔加，下塔减，中间用过两次算；空一格的先补满，全部的和减一减。' }
      ]
    },
    variants: [
      { id: 'ta', setting: 'vSzjTa', label: '加法塔', idea: '三个格子连成小塔，知道两个就能算第三个；求下面的用上面减旁边。', gen: U.retry(genTa) },
      { id: 'quan', setting: 'vSzjQuan', label: '用了几次', idea: '把每条线的和加起来，看每个圆圈加了几次，再除以次数或者减总和。', gen: U.retry(genQuan) },
      { id: 'huan', setting: 'vSzjHuan', label: '4×4 幻方', idea: '先求出每条线的和，再找只空一格的线减出来，一步一步补满。', gen: U.retry(genHuan) },
      { id: 'he', setting: 'vSzjHe', label: '全部的和', idea: '先算 1 到几全部加起来是多少，再减去知道的，剩下的就是答案。', gen: U.retry(genHe) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '数阵图（进阶）练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.shuzhenjj = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
