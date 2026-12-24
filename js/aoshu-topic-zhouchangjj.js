/**
 * 知识点「巧求周长（进阶）」（二年级下 23，对照学而思大白本二年级第 2 讲第 1～5、11、12、14 题；拆题笔记 docs/l2/二下-23-巧求周长进阶.md）。
 * method 四招，接「巧求周长」：往右走和往左走一样多，加一遍再乘 2（wan）；量哪几条就够（liang）；一层一层摆，先看长和高（ceng）；从新的周长倒推边长（dao）。画图借「周长」「巧求周长」的工具。
 * 独立自检 tools/check-aoshu-gen.js 的 checkZhouchangjj。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('zhouchangjj', v, o) }
  var G = root.SumSum.aoshu.topics.zhouchang._test, S2 = root.SumSum.aoshu.topics.zhouchang2._test
  var CIRC = ['①', '②', '③']
  function X(a, b) { return a + ' × ' + b + ' = ' + a * b }
  function D(a, b) { return a + ' ÷ ' + b + ' = ' + a / b }
  function sum(a) { return a.reduce(function (x, y) { return x + y }, 0) }
  function parts(n, lo, hi) { var o = []; for (var i = 0; i < n; i++) o.push(R(lo, hi)); return o }

  /* ---------- 第一招：弯弯曲曲的图形 ---------- */
  function genWan(s) {
    var d = s.difficulty, n = d === 'L1' ? 3 : d === 'L2' ? 4 : 5, w = parts(n, 2, 4), h = parts(n, 2, 9), i, W = sum(w), H = Math.max.apply(null, h), ask = d === 'L3' && U.rand() < 0.4 ? 'bu' : 'zhou'
    for (i = 1; i < n; i++) if (Math.abs(h[i] - h[i - 1]) < 2) return null
    var peaks = 0, up = [h[0]]
    for (i = 1; i < n; i++) if (h[i] > h[i - 1]) up.push(h[i] - h[i - 1])
    if (up.length < (d === 'L1' ? 2 : 2) || up.length > 3 || H < 4 || W > 3 * H) return null
    /* 顺时针：上沿从左到右，再到底边、左边 */
    var p = [], x = 0, L = []
    for (i = 0; i < n; i++) { p.push([x, H - h[i]]); x += w[i]; p.push([x, H - h[i]]); L.push(''); L.push(i < n - 1 && h[i + 1] > h[i] ? h[i + 1] - h[i] : '') }
    p.push([W, H], [0, H]); L[2 * n - 1] = ''; L.push(W, h[0])
    var U1 = sum(up), P = 2 * W + 2 * U1
    return mk('wan', { theme: ask, stem: ask === 'zhou' ? '这个图形每个角都是直角，图上标了底边和所有往上走的边。周长是几厘米？（图上的数都是厘米）' : '这个图形每个角都是直角，图上标了底边和所有往上走的边。沿着外边走一圈，往下走的路一共有几厘米？（图上的数都是厘米）', fig: G.poly(p, L, { h: 64, w: 140, cls: 'fig-e3' }), ans: ask === 'zhou' ? P : U1, unit: '厘米', label: ask === 'zhou' ? '周长是' : '往下走的一共', suffix: '厘米。',
      sol: [['想一想', '从左下角出发走一圈又回来：往上走了多少，就要往下走回多少；往右走了多少，就要往左走回多少。'], ['往上的', up.join(' + ') + ' = ' + U1 + '（厘米），往下的也是 ' + U1 + ' 厘米。']].concat(ask === 'zhou' ? [['横着的', '底边 ' + W + ' 厘米，上面那些短横边合起来也是 ' + W + ' 厘米。'], ['列算式', '(' + W + ' + ' + U1 + ') × 2 = ' + P + '（厘米）。']] : [['小心陷阱', '不用知道每一条往下的边是多长。']]), key: ask + ':' + w + '|' + h })
  }

  /* ---------- 第二招：量哪几条就够 ---------- */
  var LT = 'abcdefghijkl'.split('')
  /* 消元求秩：量了 set 里的边，能不能算出周长 */
  function enough(p, set) {
    var n = p.length, hz = p.map(function (a, i) { var b = p[(i + 1) % n]; return [Math.sign(b[0] - a[0]), Math.sign(b[1] - a[1])] }), rows = [hz.map(function (v) { return v[0] }), hz.map(function (v) { return v[1] })]
    set.forEach(function (i) { rows.push(hz.map(function (_, j) { return j === i ? 1 : 0 })) })
    function rank(M) { M = M.map(function (r) { return r.slice() }); var r = 0; for (var c = 0; c < n && r < M.length; c++) { var k = -1; for (var i = r; i < M.length; i++) if (Math.abs(M[i][c]) > 1e-9) { k = i; break } if (k < 0) continue; var t = M[k]; M[k] = M[r]; M[r] = t; for (i = 0; i < M.length; i++) if (i !== r && Math.abs(M[i][c]) > 1e-9) { var f = M[i][c] / M[r][c]; M[i] = M[i].map(function (v, j) { return v - f * M[r][j] }) } r++ } return r }
    return rank(rows) === rank(rows.concat([hz.map(function () { return 1 })]))
  }
  function genLiang(s) {
    var d = s.difficulty, f = d === 'L1' ? 'tai' : d === 'L2' ? U.pick(['tai', 'ao']) : U.pick(['ao', 'tuao']), p, base
    if (f === 'tai') { var k = d === 'L1' ? 2 : 3, fl = U.rand() < 0.5; p = S2.stairs(parts(k, 2, 4), parts(k, 2, 3), fl); }
    if (f === 'ao') { var e = R(2, 3); p = S2.notch([[R(2, 4), 0], [R(4, 5), e], [R(2, 4), 0]], e + R(2, 4)) }
    if (f === 'tuao') { var e1 = R(2, 3), lo = 2; p = S2.notch([[R(4, 5), lo], [R(2, 3), 0], [R(4, 5), e1 + lo], [R(2, 3), 0]], e1 + lo + R(2, 3)) }
    var n = p.length, names = p.map(function (_, i) { return LT[i] })
    function len(i) { var a = p[i], b = p[(i + 1) % n]; return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) }
    var hor = [], ver = [], i; for (i = 0; i < n; i++) (p[i][1] === p[(i + 1) % n][1] ? hor : ver).push(i)
    var bot = hor.reduce(function (a, b) { return len(b) > len(a) ? b : a })
    /* 最少要几条：从小往大试；正确答案用「底边 + 往上走的几条」 */
    var up = ver.filter(function (i) { return p[(i + 1) % n][1] < p[i][1] }), dn = ver.filter(function (i) { return p[(i + 1) % n][1] > p[i][1] }), V = up.length < dn.length || up.length === dn.length && U.rand() < 0.5 ? up : dn, good = [bot].concat(V).sort(function (a, b) { return a - b }), m = good.length
    if (!enough(p, good) || m > 4) return null
    for (i = 0; i < good.length; i++) if (enough(p, good.filter(function (_, j) { return j !== i }))) return null
    var bad = [], t = 0
    while (bad.length < 2 && t++ < 200) { var b = good.slice(); b[R(0, m - 1)] = R(0, n - 1); if (U.rand() < 0.4) b[R(0, m - 1)] = R(0, n - 1); b = Array.from(new Set(b)).sort(function (x, y) { return x - y }); if (b.length !== m || enough(p, b) || bad.some(function (z) { return z.join() === b.join() })) continue; bad.push(b) }
    if (bad.length < 2) return null
    var o = U.shuffled([good].concat(bad)), nm = function (a) { return a.map(function (i) { return names[i] }).join('、') }, g = o.indexOf(good), way = V === up ? '往上走' : '往下走'
    return mk('liang', { theme: f, stem: '这个图形每个角都是直角。只量下面哪几条边，就能算出它的周长？　' + o.map(function (a, i) { return CIRC[i] + '\u00a0' + nm(a) }).join('　'), fig: G.poly(p, names, { h: 70, w: 130, cls: 'fig-e3' }), ans: CIRC[g], label: '选', suffix: '。', work: '想一想', sol: [['横着的', names[bot] + ' 是最长的横边，别的横边（' + nm(hor.filter(function (i) { return i !== bot })) + '）' + (f === 'tai' ? '合起来和它一样长' : '往上推，合起来也和它一样长') + '，只量 ' + names[bot] + ' 就行。'], ['竖着的', '顺着外边走一圈，' + way + '的是 ' + nm(V) + '，反过来走的合起来和它' + (V.length > 1 ? '们' : '') + '一样长，量 ' + nm(V) + ' 就够。'], ['合起来', '量 ' + nm(good) + '，加起来再乘 2。'], ['看别的', bad.map(function (b) { var lh = b.indexOf(bot) < 0 && !hor.filter(function (i) { return i !== bot }).every(function (i) { return b.indexOf(i) >= 0 }); return nm(b) + '：' + (lh ? '横着的不够' : '竖着的不够') }).join('；') + '，算不出来。']], last: '选 ' + CIRC[g] + '，量 ' + nm(good) + '。', key: f + ':' + p.join('|') + ':' + o.map(nm).join('/') })
  }

  /* ---------- 第三招：一层一层摆 ---------- */
  var KIND = { lou: { t: '第 1 层 1 个，第 2 层 2 个，第 3 层 3 个，左边对齐', w: function (n) { return n }, bw: 1, off: function () { return 0 } }, ta: { t: '第 1 层 1 个，第 2 层 3 个，第 3 层 5 个，左右对称', w: function (n) { return 2 * n - 1 }, bw: 1, off: function (n, i) { return n - i } }, zhuan: { t: '第 1 层 1 块，第 2 层 2 块，第 3 层 3 块，每层错开半块', w: function (n) { return 2 * n }, bw: 2, off: function (n, i) { return n - i } } }
  function pile(k, n) { var z = KIND[k], s = '', g = 13, c, i, j; for (i = 1; i <= n; i++) { c = z.w(i) / z.bw; for (j = 0; j < c; j++) s += '<rect class="kuai" x="' + (2 + (z.off(n, i) + j * z.bw) * g) + '" y="' + (2 + (i - 1) * g) + '" width="' + z.bw * g + '" height="' + g + '" fill="#fff" stroke="#000" stroke-width="1.2"/>' } return U.svgBox(z.w(n) * g + 4, n * g + 4, 'fig-e2', 1.5, s) }
  function genCeng(s) {
    var d = s.difficulty, k = U.pick(d === 'L1' ? ['lou', 'ta'] : ['lou', 'ta', 'zhuan']), z = KIND[k], a = R(1, d === 'L1' ? 3 : 5), n = d === 'L1' ? R(4, 7) : d === 'L2' ? R(5, 12) : R(8, 20), W = z.w(n) * a, H = n * a, P = 2 * (W + H), brick = k === 'zhuan', back = d === 'L3' && U.rand() < 0.5
    if (P > 400) return null
    var it = brick ? '长 ' + 2 * a + ' 厘米、宽 ' + a + ' 厘米的长方形' : '边长 ' + a + ' 厘米的正方形', one = 2 * (z.w(1) + 1) * a, step = 2 * (z.w(2) - z.w(1) + 1) * a
    var ping = ['平移', '横边往上推、竖边往外推，变成一个长方形，周长不变。']
    if (back) return mk('ceng', { theme: k + '2', stem: '用' + it + '一层一层摆（看图，' + z.t + '，往下都这样）。摆到第几层，整个图形的周长是 ' + P + ' 厘米？', fig: pile(k, 3), ans: n, unit: '层', label: '摆到第', suffix: '层。', sol: [ping, ['找规律', '1 层的周长是 ' + one + ' 厘米。每多摆 1 层，长多 ' + (z.w(2) - z.w(1)) * a + ' 厘米、高多 ' + a + ' 厘米，周长多 ' + step + ' 厘米。'], ['列算式', '(' + P + ' − ' + one + ') ÷ ' + step + ' = ' + (n - 1) + '，比 1 层多摆了 ' + (n - 1) + ' 层，一共 ' + n + ' 层。']], key: k + '2:' + a + ',' + n })
    return mk('ceng', { theme: k, stem: '用' + it + '一层一层摆（看图，' + z.t + '，往下都这样）。摆 ' + n + ' 层，整个图形的周长是几厘米？', fig: pile(k, 3), ans: P, unit: '厘米', label: '周长是', suffix: '厘米。', sol: [ping, ['看长', '最下面一层有 ' + (brick ? n + ' 块' : z.w(n) + ' 个') + '，长 ' + (brick ? X(2 * a, n) : X(a, z.w(n))) + '（厘米）。'], ['看高', n + ' 层，高 ' + X(a, n) + '（厘米）。'], ['列算式', '(' + W + ' + ' + H + ') × 2 = ' + P + '（厘米）。']], key: k + ':' + a + ',' + n })
  }

  /* ---------- 第四招：倒推 ---------- */
  function cutFig(W, H, at, la, dir) { return G.poly([[0, 0], [W, 0], [W, H], [0, H]], ['', '', '', ''], { h: 48, w: 120, ex: function (T) { var s = ''; at.forEach(function (x) { var p = dir ? T([0, x]) : T([x, 0]), q = dir ? T([W, x]) : T([x, H]); s += '<path d="M' + p.join(' ') + 'L' + q.join(' ') + '" stroke="#000" stroke-width="1.2" stroke-dasharray="4 2.5"/>' }); (la || []).forEach(function (t) { var p = T(t[0]); s += '<text x="' + p[0] + '" y="' + (p[1] + 4) + '" font-size="10.5" text-anchor="middle">' + t[1] + '</text>' }); return s } }) }
  function genDao(s) {
    var d = s.difficulty, f = U.pick(d === 'L1' ? ['ban', 'zhong'] : d === 'L2' ? ['ban', 'zhong', 'zui', 'san'] : ['zui', 'zui', 'san', 'cha']), a, b, k, t, P
    if (f === 'ban' || f === 'san') { /* 正方形剪成 k 条 */
      k = f === 'ban' ? 2 : R(3, 4); t = R(2, d === 'L1' ? 8 : 9); a = k * t; P = 2 * (a + t); var at = []; for (var i = 1; i < k; i++) at.push(i * t)
      var zh = U.rand() < 0.5
      return mk('dao', { theme: f, stem: '一张正方形纸，剪成 ' + k + ' 张一样的长方形，每张长方形的周长是 ' + P + ' 厘米。原来正方形的' + (zh ? '周长' : '边长') + '是几厘米？', fig: cutFig(a, a, at), ans: zh ? 4 * a : a, unit: '厘米', label: (zh ? '周长' : '边长') + '是', suffix: '厘米。', sol: [['当成几份', '长方形的宽当 1 份，长就是正方形的边长，是 ' + k + ' 份。'], ['数份数', '周长一共 (' + k + ' + 1) × 2 = ' + 2 * (k + 1) + '（份），1 份是 ' + D(P, 2 * (k + 1)) + '（厘米）。'], ['求边长', X(t, k) + '（厘米）。']].concat(zh ? [['求周长', X(a, 4) + '（厘米）。']] : []), key: f + ':' + [k, t, zh] })
    }
    if (f === 'zhong') { /* 两个不同的长方形拼起来，少的是重合边的 2 倍 */
      var h = R(3, d === 'L1' ? 9 : 14); a = R(2, 12); b = R(2, 12); if (a === b) return null
      var ask = d === 'L1' ? 0 : R(0, 1), S = 2 * (a + h) + 2 * (b + h), big = S - 2 * h
      return mk('dao', { theme: f + ask, stem: '两个长方形拼成一个大长方形（看图）。两个小长方形的周长加起来是 ' + S + ' 厘米，大长方形的周长是 ' + big + ' 厘米。' + (ask ? '大长方形的长是几厘米？（重合的那条边是宽）' : '重合的那条边长几厘米？'), fig: cutFig(a + b, h, [a]), ans: ask ? a + b : h, unit: '厘米', label: ask ? '长是' : '重合的边长', suffix: '厘米。', sol: [['想一想', '拼起来，重合的边藏进去 2 条，少的就是 2 条重合的边。'], ['第 1 步', S + ' − ' + big + ' = ' + 2 * h + '，' + D(2 * h, 2) + '（厘米），这是重合的边。']].concat(ask ? [['第 2 步', '大长方形周长的一半：' + D(big, 2) + '（厘米）。'], ['第 3 步', a + b + h + ' − ' + h + ' = ' + (a + b) + '（厘米）。']] : []), key: f + ':' + [a, b, h, ask] })
    }
    if (f === 'zui') { /* 剪下最大的正方形 */
      a = R(4, 14); b = R(2, 12); if (a === b) return null; var W = a + b, askL = U.rand() < 0.6
      return mk('dao', { theme: f, stem: '一张长方形纸，剪一刀，分成一个正方形和一个小长方形（看图）。正方形的周长是 ' + 4 * a + ' 厘米，小长方形的周长是 ' + 2 * (a + b) + ' 厘米。原来长方形的' + (askL ? '长' : '周长') + '是几厘米？', fig: cutFig(W, a, [a], [[[a / 2, a / 2], '正方形']]), ans: askL ? W : 2 * (W + a), unit: '厘米', label: (askL ? '长' : '周长') + '是', suffix: '厘米。', sol: [['看正方形', D(4 * a, 4) + '（厘米），这也是原来长方形的宽，还是小长方形的一条边。'], ['看小长方形', '周长的一半：' + D(2 * (a + b), 2) + '，减去 ' + a + '，另一条边是 ' + b + ' 厘米。'], ['求长', a + ' + ' + b + ' = ' + W + '（厘米）。']].concat(askL ? [] : [['求周长', '(' + W + ' + ' + a + ') × 2 = ' + 2 * (W + a) + '（厘米）。']]), key: f + ':' + [a, b, askL] })
    }
    /* 两种摆法差多少 */
    b = R(2, 9); a = b + R(1, 9)
    return mk('dao', { theme: f, stem: '两个一样的长方形，短边对短边拼，周长是 ' + 2 * (2 * a + b) + ' 厘米；长边对长边拼，周长是 ' + 2 * (a + 2 * b) + ' 厘米。小长方形的长比宽多几厘米？', ans: a - b, unit: '厘米', label: '多', suffix: '厘米。', sol: [['第一种', '短边挨着，外面有 4 条长、2 条宽。'], ['第二种', '长边挨着，外面有 2 条长、4 条宽。'], ['比一比', '第一种多 2 条长、少 2 条宽，多了 2 个「长比宽多的」：' + 2 * (2 * a + b) + ' − ' + 2 * (a + 2 * b) + ' = ' + 2 * (a - b) + '（厘米）。'], ['求一个', D(2 * (a - b), 2) + '（厘米）。']], key: f + ':' + a + ',' + b })
  }

  var TOPIC = {
    id: 'zhouchangjj',
    no: '23',
    stage: 'L2B',
    name: '巧求周长（进阶）',
    lesson: {
      v2: true,
      type: 'method',
      title: '巧求周长（进阶） · 方法讲解',
      goal: '弯弯曲曲的图形也会求周长；知道最少量哪几条边；会从新的周长倒推原来的边。',
      think: { q: '一个长方形，剪一刀分成两个一样的小长方形。小长方形的周长可能比原来的一半大吗？', a: '一定比一半大。剪一刀多出 2 条边，两个小长方形的周长加起来比原来长，平均每个就比原来的一半大。' },
      sections: [
        { kind: 'hook', paras: ['「巧求周长」学过：台阶形推一推就变成长方形，缺口要多加 2 条。', '要是图形弯来弯去，有好几个缺口呢？沿着边走一圈，数一数往上走了多少、往下走了多少。'], figHTML: G.poly([[0, 3], [2, 3], [2, 0], [5, 0], [5, 4], [8, 4], [8, 2], [11, 2], [11, 6], [0, 6]], [], { h: 46 }) },
        { kind: 'move', name: '往上的加一遍，再乘 2', tip: '走一圈回到起点，上去多少就要下来多少。', steps: ['从左下角出发，把往上走的边加起来，往下走的和它一样多。', '往右走的边和底边一样长。', '周长 = (底边 + 往上的) × 2。'], pitfall: '往上走的可能有好几段，每一段都要加。', variants: ['wan'] },
        { kind: 'move', name: '量哪几条就够', tip: '横的量最长的一条，竖的只量一个方向的。', steps: ['横着的边：短的合起来等于最长的，只量最长的。', '竖着的边：往上走的，或者往下走的，量一个方向就够。', '看选项里少了哪一条。'], pitfall: '少量一条就算不出，多量一条是白费力气。', variants: ['liang'] },
        { kind: 'move', name: '先看长和高', tip: '一层一层摆的，推一推还是长方形。', steps: ['看最下面一层有多长。', '看一共有多高。', '(长 + 高) × 2。倒着问，就看每多一层周长多几。'], pitfall: '不用数一共有几个小正方形。', figHTML: pile('lou', 3), variants: ['ceng'] },
        { kind: 'move', name: '从新的周长倒推', tip: '找出重合的边、共用的边。', steps: ['拼起来少的 ÷ 2，就是重合的那条边。', '剪成几张一样的：宽当 1 份，长是几份，数周长有几份。', '有正方形的，先用周长 ÷ 4 求边长，它也是旁边长方形的边。'], pitfall: '一条边常常两边都用到，先把它求出来。', figHTML: cutFig(8, 5, [5], [[[2.5, 2.5], '正方形']]), variants: ['dao'] },
        { kind: 'pick', rows: [['弯来弯去，标了往上走的边', '往上的加一遍，再乘 2', ['wan']], ['问量哪几条边', '量哪几条就够', ['liang']], ['一层一层摆出来的', '先看长和高', ['ceng']], ['知道剪完、拼完的周长', '从新的周长倒推', ['dao']]] },
        { kind: 'chant', chant: '上去多少下多少，加上一遍再乘二；拼起少了两条边，重合那边除以二。' }
      ]
    },
    variants: [
      { id: 'wan', setting: 'vZcjWan', label: '弯弯曲曲的图形', idea: '走一圈回到起点，往上和往下一样多、往左和往右一样多，各加一遍再乘 2。', gen: U.retry(genWan) },
      { id: 'liang', setting: 'vZcjLiang', label: '量哪几条就够', idea: '横着的只量最长的那条，竖着的只量往上走（或往下走）的那几条。', gen: U.retry(genLiang) },
      { id: 'ceng', setting: 'vZcjCeng', label: '一层一层摆', idea: '推一推变成长方形，看最下面一层有多长、一共有多高，再算周长。', gen: U.retry(genCeng) },
      { id: 'dao', setting: 'vZcjDao', label: '倒推原来的边', idea: '找到重合或共用的那条边先求出来，再一步一步推出原来的长和宽。', gen: U.retry(genDao) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '巧求周长（进阶）练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.zhouchangjj = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
