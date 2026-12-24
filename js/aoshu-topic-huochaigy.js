/**
 * 知识点「火柴棒：共用一条边」（二年级上 20，对照学而思秘籍 3 级第 17 讲例 2～4、练 2、4、6、7；拆题笔记 docs/l2/二上-20-火柴棒共用一条边.md）。
 * method 两招：省了几根 = 共用几条边（pai 摆一排、sheng 看图算几根）；拿掉、移动几根，变成几个正方形（na、yi，看图选）。
 * 小棒摆在 4 × 4 的点子上：每根小棒一个编号（横 h行列、竖 v行列），正方形大的小的都数。
 * 独立自检 tools/check-aoshu-gen.js 的 checkHuochaigy。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var CIRC = ['①', '②', '③', '④']
  function mk(v, o) { return U.makeQ('huochaigy', v, o) }

  /* 一组小格子的全部小棒 */
  function sticksOf(cells) {
    var o = {}
    cells.forEach(function (c) { o['h' + c[0] + c[1]] = o['h' + (c[0] + 1) + c[1]] = o['v' + c[0] + c[1]] = o['v' + c[0] + (c[1] + 1)] = 1 })
    return o
  }
  /* 能数出的正方形：[行, 列, 边长] */
  function squares(st, N) {
    var out = []
    for (var k = 1; k <= N; k++) for (var r = 0; r + k <= N; r++) for (var c = 0; c + k <= N; c++) {
      var ok = true
      for (var i = 0; i < k && ok; i++) if (!st['h' + r + (c + i)] || !st['h' + (r + k) + (c + i)] || !st['v' + (r + i) + c] || !st['v' + (r + i) + (c + k)]) ok = false
      if (ok) out.push([r, c, k])
    }
    return out
  }
  function noWaste(st, N) {
    var used = {}
    squares(st, N).forEach(function (q) { for (var i = 0; i < q[2]; i++) used['h' + q[0] + (q[1] + i)] = used['h' + (q[0] + q[2]) + (q[1] + i)] = used['v' + (q[0] + i) + q[1]] = used['v' + (q[0] + i) + (q[1] + q[2])] = 1 })
    return Object.keys(st).every(function (x) { return used[x] })
  }
  /* 画小棒：g 一格多宽；o.dot 画点子底，o.num = {小棒: 编号}，o.gone 虚线的 */
  function draw(st, r, c, g, x0, y0, o) {
    var s = '', w = g / 11
    o = o || {}
    if (o.dot) for (var i = 0; i <= r; i++) for (var j = 0; j <= c; j++) s += '<circle cx="' + (x0 + j * g) + '" cy="' + (y0 + i * g) + '" r="1.1" fill="#999"/>'
    Object.keys(st).concat(o.gone || []).forEach(function (k) {
      var i = +k[1], j = +k[2], hz = k[0] === 'h', gone = (o.gone || []).indexOf(k) >= 0
      s += '<path class="' + (gone ? 'g' : 's') + '" data-k="' + k + '" d="M' + (x0 + j * g + (hz ? 2.5 : 0)) + ' ' + (y0 + i * g + (hz ? 0 : 2.5)) + (hz ? 'h' : 'v') + (g - 5) + '" stroke="' + (gone ? '#888' : '#000') + '" stroke-width="' + (gone ? 1.2 : w.toFixed(1)) + '"' + (gone ? ' stroke-dasharray="3 2.5"' : ' stroke-linecap="round"') + '/>'
      if (o.num && o.num[k]) s += '<circle cx="' + (x0 + j * g + (hz ? g / 2 : 0)) + '" cy="' + (y0 + i * g + (hz ? 0 : g / 2)) + '" r="6.4" fill="#fff" stroke="#000" stroke-width="0.8"/><text x="' + (x0 + j * g + (hz ? g / 2 : 0)) + '" y="' + (y0 + i * g + (hz ? 0 : g / 2) + 3.6) + '" font-size="10" text-anchor="middle">' + o.num[k] + '</text>'
    })
    return s
  }
  function fig(st, r, c, g, cls, k, o) { return U.svgBox(c * g + 18, r * g + 18, cls, k, draw(st, r, c, g, 9, 9, o)) }

  /* ---------- 第一招 ---------- */
  function rowCells(n) { var o = []; for (var i = 0; i < n; i++) o.push([0, i]); return o }
  function genPai(s) {
    var d = s.difficulty, tri = d !== 'L1' && U.rand() < 0.4, back = d === 'L1' ? U.rand() < 0.25 : U.rand() < 0.6, n = d === 'L1' ? R(3, 9) : d === 'L2' ? R(4, 12) : R(8, 20), e = tri ? 3 : 4, K = (e - 1) * n + 1, nm = tri ? '三角形' : '正方形', sv
    if (tri) {
      sv = ''
      var P = function (i) { return [8 + i * 13, i % 2 ? 8 : 32] }
      for (var i = 0; i < 6; i++) { var a = P(i), b = P(i + 1), c = P(i + 2); sv += '<path d="M' + a[0] + ' ' + a[1] + 'L' + b[0] + ' ' + b[1] + '" stroke="#000" stroke-width="2.2"/>'; if (i < 5) sv += '<path d="M' + a[0] + ' ' + a[1] + 'L' + c[0] + ' ' + c[1] + '" stroke="#000" stroke-width="2.2"/>' }
      sv = U.svgBox(112, 40, 'fig-e1', 1.6, sv + '<text x="98" y="26" font-size="13">……</text>')
    } else sv = U.svgBox(116, 40, 'fig-e1', 1.6, draw(sticksOf(rowCells(3)), 1, 3, 26, 8, 7) + '<text x="92" y="24" font-size="13">……</text>')
    if (back) return mk('pai', {
      theme: 'back', stem: '用小棒照这样摆一排' + nm + '，正好用了 ' + K + ' 根。摆了几个' + nm + '？', fig: sv, ans: n, unit: '个', label: '摆了', suffix: '个' + nm + '。',
      sol: [
        ['想一想', '最左边先放 1 根，后面每添 ' + (e - 1) + ' 根就多 1 个' + nm + '。'],
        ['第 1 步', '去掉最左边那 1 根：' + K + ' − 1 = ' + (K - 1) + '（根）。'],
        ['第 2 步', K - 1 + ' 里有几个 ' + (e - 1) + '：' + (n <= 9 ? K - 1 + ' ÷ ' + (e - 1) + ' = ' + n : n + ' 个 ' + (e - 1) + ' 是 ' + (K - 1) + '，' + (K - 1) + ' ÷ ' + (e - 1) + ' = ' + n) + '（个）。']
      ], key: (tri ? 't' : 'z') + 'b' + n
    })
    return mk('pai', {
      theme: 'go', stem: '用小棒照这样摆一排' + nm + '，摆 ' + n + ' 个要几根小棒？', fig: sv, ans: K, unit: '根', label: '要', suffix: '根小棒。',
      sol: [
        ['想一想', '一个一个分开摆，每个要 ' + e + ' 根。挨在一起，两个共用一条边，就省 1 根。'],
        ['第 1 步', '分开摆：' + e + ' × ' + n + ' = ' + e * n + '（根）。'],
        ['第 2 步', n + ' 个排成一排，中间共用 ' + (n - 1) + ' 条边，省 ' + (n - 1) + ' 根：' + e * n + ' − ' + (n - 1) + ' = ' + K + '（根）。'],
        ['换个想法', '左边先放 1 根，每个再添 ' + (e - 1) + ' 根：1 + ' + (e - 1) + ' × ' + n + ' = ' + K + ' ✓']
      ], key: (tri ? 't' : 'z') + 'g' + n
    })
  }
  /* 随机连在一起的 n 个小格（范围 N × N） */
  function blob(n, N) {
    var cs = [[R(0, N - 1), R(0, N - 1)]], has = {}
    has[cs[0].join()] = 1
    for (var t = 0; cs.length < n && t < 300; t++) { var c = U.pick(cs), v = U.pick([[0, 1], [1, 0], [0, -1], [-1, 0]]), q = [c[0] + v[0], c[1] + v[1]]; if (q[0] < 0 || q[1] < 0 || q[0] >= N || q[1] >= N || has[q.join()]) continue; has[q.join()] = 1; cs.push(q) }
    if (cs.length < n) return null
    var mr = Math.min.apply(null, cs.map(function (c) { return c[0] })), mc = Math.min.apply(null, cs.map(function (c) { return c[1] }))
    return cs.map(function (c) { return [c[0] - mr, c[1] - mc] })
  }
  function genSheng(s) {
    var d = s.difficulty, n = d === 'L1' ? R(3, 4) : d === 'L2' ? R(5, 7) : R(7, 9), cs = blob(n, d === 'L1' ? 3 : 4), ask = d === 'L1' ? 'gen' : U.pick(['gen', 'gen', 'bian'])
    if (!cs) return null
    var st = sticksOf(cs), K = Object.keys(st).length, sh = 4 * n - K, H = 1 + Math.max.apply(null, cs.map(function (c) { return c[0] })), W = 1 + Math.max.apply(null, cs.map(function (c) { return c[1] }))
    if (d === 'L3' && ask === 'gen' && U.rand() < 0.5) {
      /* 不画图：告诉共用几条边或用了几根 */
      return mk('sheng', {
        theme: 'text', stem: '小明用 ' + K + ' 根小棒，摆出了 ' + n + ' 个连在一起的小正方形（每边 1 根）。有几条边是两个小正方形共用的？', ans: sh, unit: '条', label: '有', suffix: '条边是共用的。',
        sol: [['想一想', '每共用一条边，就省 1 根小棒。省了几根，就共用几条。'], ['第 1 步', '分开摆要 4 × ' + n + ' = ' + 4 * n + '（根）。'], ['第 2 步', '省了 ' + 4 * n + ' − ' + K + ' = ' + sh + '（根），共用 ' + sh + ' 条边。']], key: 'text:' + n + ',' + K
      })
    }
    return mk('sheng', {
      theme: ask, stem: ask === 'gen' ? '摆这个图形用了几根小棒？' : '这个图形里，有几条边是两个小正方形共用的？', fig: fig(st, H, W, 24, 'fig-e2', 1.5), ans: ask === 'gen' ? K : sh, unit: ask === 'gen' ? '根' : '条', label: ask === 'gen' ? '用了' : '有', suffix: ask === 'gen' ? '根小棒。' : '条边是共用的。',
      sol: ask === 'gen' ? [
        ['想一想', '一共 ' + n + ' 个小正方形，分开摆要 4 × ' + n + ' = ' + 4 * n + '（根）。'],
        ['数共用的', '夹在两个小正方形中间的边有 ' + sh + ' 条，每条省 1 根。'],
        ['算一算', 4 * n + ' − ' + sh + ' = ' + K + '（根）。']
      ] : [
        ['想一想', '夹在两个小正方形中间的边，就是共用的。一条一条数，容易漏，用小棒数来检查。'],
        ['数一数', '夹在中间的有 ' + sh + ' 条。'],
        ['验一验', '分开摆要 4 × ' + n + ' = ' + 4 * n + ' 根，图上只有 ' + K + ' 根，省了 ' + 4 * n + ' − ' + K + ' = ' + sh + ' 根 ✓']
      ], key: ask + ':' + cs.map(function (c) { return c.join('') }).sort().join('.')
    })
  }

  /* ---------- 第二招：拿掉 ---------- */
  function sizeSay(sq) { var by = {}; sq.forEach(function (q) { by[q[2]] = (by[q[2]] || 0) + 1 }); return Object.keys(by).map(function (k) { return '边长 ' + k + ' 根的 ' + by[k] + ' 个' }).join('，') }
  function genNa(s) {
    var d = s.difficulty, r = 2, c = d === 'L1' ? 2 : d === 'L2' ? U.pick([2, 3]) : 3, m = d === 'L1' ? R(1, 2) : d === 'L2' ? 2 : R(2, 3), cells = [], i, j
    if (d === 'L3' && U.rand() < 0.6) r = 3
    for (i = 0; i < r; i++) for (j = 0; j < c; j++) cells.push([i, j])
    var st = sticksOf(cells), ks = Object.keys(st), N = 3, all0 = squares(st, N).length, num = {}, lab = {}
    U.shuffled(ks).sort(function (a, b) { return a[1] - b[1] || (a[0] === 'h' ? 0 : 1) - (b[0] === 'h' ? 0 : 1) || a[2] - b[2] }).forEach(function (k, x) { num[k] = x + 1; lab[x + 1] = k })
    function rest(rm) { var o = {}; ks.forEach(function (k) { if (rm.indexOf(k) < 0) o[k] = 1 }); return o }
    function rnd() { return U.shuffled(ks).slice(0, m) }
    var A = null
    for (i = 0; i < 80 && !A; i++) { var t = rnd(), z = rest(t); if (noWaste(z, N) && squares(z, N).length > 0) A = t }
    if (!A) return null
    var left = squares(rest(A), N), want = left.length, opts = [A], seen = {}
    if (want < (d === 'L1' ? 1 : 2)) return null
    var id = function (a) { return a.map(function (k) { return num[k] }).sort(function (x, y) { return x - y }).join(' 和 ') }
    seen[id(A)] = 1
    for (i = 0; i < 300 && opts.length < 4; i++) { t = rnd(); z = rest(t); if (seen[id(t)] || (noWaste(z, N) && squares(z, N).length === want)) continue; seen[id(t)] = 1; opts.push(t) }
    if (opts.length < 4) return null
    opts = U.shuffled(opts)
    var no = CIRC[opts.indexOf(A)]
    return mk('na', {
      stem: '图里有 ' + ks.length + ' 根小棒。拿掉哪 ' + m + ' 根，正好剩下 ' + want + ' 个正方形（大的小的都算），而且没有多余的小棒？' + opts.map(function (o, x) { return CIRC[x] + ' ' + id(o) }).join('　'),
      fig: fig(st, r, c, 34, 'fig-e3', 1.5, { num: num }), ans: no, label: '拿掉', work: '试一试',
      sol: [
        ['想一想', '拿掉边上的一根，只坏掉 1 个小正方形；拿掉中间的一根，会坏掉旁边 2 个。大的正方形也别忘了数。'],
        ['试一试', '拿掉 ' + id(A) + '，剩下的正方形：' + sizeSay(left) + '，一共 ' + want + ' 个，每根小棒都用上了。'],
        ['排除', '别的拿法，剩下的不是 ' + want + ' 个，就是有小棒没用上。']
      ], dia: fig(rest(A), r, c, 34, 'fig-e2', 1, { gone: A }), last: '拿掉 ' + no + '。', key: r + 'x' + c + ':' + opts.map(function (o) { return o.slice().sort().join('') }).join('/') + ':' + want
    })
  }

  /* 移动：全部由小格拼成的图（3 × 3 点子范围内），按小棒数分组，同一组里挑两个 */
  var POOL = null
  function pool() {
    if (POOL) return POOL
    POOL = {}
    for (var m = 1; m < 512; m++) {
      var cs = []
      for (var i = 0; i < 9; i++) if (m >> i & 1) cs.push([Math.floor(i / 3), i % 3])
      if (cs.length < 2 || cs.length > 7) continue
      var st = sticksOf(cs), k = Object.keys(st).length
      ;(POOL[k] = POOL[k] || []).push({ st: st, sq: squares(st, 3).length, id: m, bit: bits(st) })
    }
    return POOL
  }
  /* 小棒编成二进制，比两个图差几根很快 */
  function bits(st) { var b = 0; Object.keys(st).forEach(function (k) { b |= 1 << ((k[0] === 'h' ? 0 : 12) + (k[0] === 'h' ? +k[1] * 3 + +k[2] : +k[1] * 4 + +k[2])) }); return b }
  function far(a, b) { var x = a.bit & ~b.bit, n = 0; for (; x; x &= x - 1) n++; return n }
  function moved(a, b) { return Object.keys(a).filter(function (k) { return !b[k] }) }
  function genYi(s) {
    var d = s.difficulty, P = pool(), K = U.pick(d === 'L1' ? [12, 14, 15] : [12, 13, 14, 15, 16].filter(function (k) { return P[k] })), A = U.pick(P[K]), m = d === 'L1' ? 3 : d === 'L2' ? U.pick([3, 4]) : U.pick([4, 4, 5])
    var good = P[K].filter(function (x) { return x.sq !== A.sq && far(A, x) === m })
    if (!good.length) return null
    var B = U.pick(good), want = B.sq
    /* 错的：移的根数不对，或者正方形个数不对 */
    var bad = P[K].filter(function (x) { var n = far(A, x); return x.id !== A.id && !(n === m && x.sq === want) && n <= m + 2 && n >= 1 && (n === m || x.sq === want || n === m + 1) })
    if (bad.length < 3) return null
    var near = U.shuffled(bad.filter(function (x) { return x.sq === want })).slice(0, 2), os = near.concat(U.shuffled(bad.filter(function (x) { return near.indexOf(x) < 0 })).slice(0, 3 - near.length)).concat([B])
    os = U.shuffled(os)
    var no = CIRC[os.indexOf(B)], sv = draw(A.st, 3, 3, 17, 26, 10, { dot: 1 }) + '<text x="0" y="40" font-size="11">原来</text>', x0 = 0
    os.forEach(function (o, i) { sv += '<text x="' + (i * 76 + 0) + '" y="100" font-size="13">' + CIRC[i] + '</text>' + draw(o.st, 3, 3, 17, i * 76 + 18, 70, { dot: 1 }) })
    var mv = moved(A.st, B.st)
    return mk('yi', {
      stem: '原来的图有 ' + A.sq + ' 个正方形（大的小的都算）。只移动 ' + m + ' 根小棒，变成 ' + want + ' 个正方形，没动的小棒都在原处。哪个图是移好的？', fig: U.svgBox(304, 128, 'fig-e3', 1.35, sv), ans: no, label: '是', work: '比一比',
      sol: [
        ['想一想', '移好的图要符合两条：正方形正好 ' + want + ' 个；和原来比，只有 ' + m + ' 根换了地方。'],
        ['数正方形', os.map(function (o, i) { return CIRC[i] + ' ' + o.sq + ' 个' }).join('，') + '。'],
        ['比位置', '和原来对着看，不在原处的小棒：' + os.map(function (o, i) { return CIRC[i] + ' ' + moved(A.st, o.st).length + ' 根' }).join('，') + '。'],
        ['选一选', '两条都对的是 ' + no + '。']
      ], dia: x0 + 1 && U.svgBox(150, 72, 'fig-e2', 1.1, draw((function () { var z = {}; Object.keys(A.st).forEach(function (k) { if (mv.indexOf(k) < 0) z[k] = 1 }); return z })(), 3, 3, 17, 10, 10, { dot: 1, gone: mv }) + '<text x="74" y="40" font-size="13">→</text>' + draw(B.st, 3, 3, 17, 92, 10, { dot: 1 })), key: A.id + '>' + os.map(function (o) { return o.id }).join(',') + ':' + m + ',' + want
    })
  }

  var TOPIC = {
    id: 'huochaigy',
    no: '20',
    stage: 'L2A',
    name: '火柴棒：共用一条边',
    lesson: {
      v2: true,
      type: 'method',
      title: '火柴棒：共用一条边 · 方法讲解',
      goal: '知道共用一条边就省 1 根小棒，会用它算几根、几个；会拿掉、移动小棒，变成要的正方形个数。',
      think: {
        q: '12 根小棒摆小正方形（每边 1 根），最多能摆几个？',
        a: '4 个。分开摆只能摆 3 个；摆成「田」字，4 个小正方形共用 4 条边：4 × 4 − 4 = 12 根。'
      },
      sections: [
        {
          kind: 'hook',
          paras: ['摆 1 个正方形要 4 根小棒，摆 2 个要 8 根。可是只有 7 根，也能摆出 2 个正方形！怎么摆？', '把两个挨在一起，中间那根两边都能用，就省了 1 根。'],
          figHTML: fig(sticksOf([[0, 0], [0, 1]]), 1, 2, 30, 'fig-e2', 1.2)
        },
        {
          kind: 'move',
          name: '省了几根，就是共用几条边',
          tip: '先当它们是分开的，再减掉省下来的。',
          steps: ['分开摆要几根？正方形 4 × 个数，三角形 3 × 个数。', '数一数夹在中间、两边都用的边有几条。', '减掉这几根。倒过来，省了几根就共用几条。'],
          pitfall: '一排 5 个，中间只有 4 条共用的边，不是 5 条。',
          figHTML: fig(sticksOf([[0, 0], [0, 1], [0, 2], [1, 1]]), 2, 3, 24, 'fig-e2', 1.1),
          variants: ['pai', 'sheng']
        },
        {
          kind: 'move',
          name: '拿掉、移动，再数正方形',
          tip: '想变少，就拿两边共用的；想变多，就让它们多共用。',
          steps: ['拿掉边上的 1 根，坏掉 1 个；拿掉中间的 1 根，坏掉 2 个。', '每次变完，小的、大的正方形都要数。', '移动时和原来对着看，数清几根换了地方。'],
          pitfall: '「田」字里有 5 个正方形：4 个小的，1 个大的，别忘了大的。',
          figHTML: fig(sticksOf([[0, 0], [0, 1], [1, 0], [1, 1]]), 2, 2, 28, 'fig-e2', 1.1),
          variants: ['na', 'yi']
        },
        {
          kind: 'pick',
          rows: [
            ['要几根小棒、能摆几个', '省了几根，就是共用几条边', ['pai', 'sheng']],
            ['拿掉或移动几根，变成几个', '拿掉、移动，再数正方形', ['na', 'yi']]
          ]
        },
        { kind: 'chant', chant: '挨在一起共用边，一条就能省一根；拿掉中间坏两个，大的小的都数清。' }
      ]
    },
    variants: [
      { id: 'pai', setting: 'vHgPai', label: '摆一排', idea: '先算分开摆要几根，再减掉中间共用的边；或者左边先放一根，每个再添几根。', gen: U.retry(genPai) },
      { id: 'sheng', setting: 'vHgSheng', label: '共用几条边', idea: '分开摆的根数减去真正用的根数，就是省下的根数，省几根就共用几条边。', lessonOk: function (q) { return q.theme === 'gen' }, gen: U.retry(genSheng) },
      { id: 'na', setting: 'vHgNa', label: '拿掉哪几根', idea: '边上的拿掉一根坏一个小正方形，中间的拿掉一根坏两个，拿完再把大的小的都数一遍。', gen: U.retry(genNa) },
      { id: 'yi', setting: 'vHgYi', label: '移动几根', idea: '两条都要符合：正方形的个数对，和原来比换了地方的小棒根数也对。', gen: U.retry(genYi) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '共用一条边练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  TOPIC._test = { sticksOf: sticksOf, squares: squares, draw: draw }
  root.SumSum.aoshu.topics.huochaigy = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
