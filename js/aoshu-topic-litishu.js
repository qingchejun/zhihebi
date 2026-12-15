/**
 * 知识点「立体图形计数」（一年级下 20，对照学而思秘籍 2 级第 8 讲好方法 1、练习 1～3；拆题笔记 docs/xes-2ji/20-立体图形计数.md）。
 * 小正方体靠着墙角一摞一摞堆起来，数一共几块。被压住、挡住看不见的也要算：上面有一块，下面一定有托着它的。
 * method，两招：
 *   第一招 分层数：从上往下一层一层数，下面一层比看得见的多（ceng）。
 *   第二招 按列数：看每一摞（列）有几层高，几摞加起来（lie）。
 * 图是斜着看的正方体堆（上面白、左面浅灰、右面深灰），每一摞都靠后、往前越来越矮，所以每一摞的顶都看得见。
 * key 带每一摞的高度，自检另加、查「往前越来越矮」、数画出来的面。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt

  function retry(f, n) {
    return function (s) {
      for (var i = 0; i < (n || 300); i++) { var x = f(s); if (x) return x }
      return null
    }
  }

  /* ---------- 斜着看的正方体堆：h[y][x] 是第 y 行（往前）第 x 列（往右）这一摞的高度 ---------- */
  var C30 = Math.cos(Math.PI / 6), S30 = 0.5
  function stackSVG(h, cls) {
    var S = 20, cubes = []
    h.forEach(function (row, y) { row.forEach(function (n, x) { for (var z = 0; z < n; z++) cubes.push([x, y, z]) }) })
    /* 先画后面、下面的 */
    cubes.sort(function (a, b) { return (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2]) || a[2] - b[2] })
    function P(x, y, z) { return [(x - y) * C30 * S, (x + y) * S30 * S - z * S] }
    var polys = []
    cubes.forEach(function (c) {
      var x = c[0], y = c[1], z = c[2]
      polys.push(['#fff', [P(x, y, z + 1), P(x + 1, y, z + 1), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)]])
      polys.push(['#d8d8d8', [P(x, y + 1, z), P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)]])
      polys.push(['#9a9a9a', [P(x + 1, y, z), P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x + 1, y, z + 1)]])
    })
    var xs = [], ys = []
    polys.forEach(function (p) { p[1].forEach(function (q) { xs.push(q[0]); ys.push(q[1]) }) })
    var x0 = Math.min.apply(null, xs) - 3, y0 = Math.min.apply(null, ys) - 3
    var W = Math.max.apply(null, xs) - x0 + 3, H = Math.max.apply(null, ys) - y0 + 3
    var o = ['<svg class="' + (cls || 'fig-lt') + '" viewBox="0 0 ' + W.toFixed(1) + ' ' + H.toFixed(1) + '" width="' + (W * 1.6).toFixed(0) + '" height="' + (H * 1.6).toFixed(0) + '">']
    polys.forEach(function (p) {
      o.push('<polygon points="' + p[1].map(function (q) { return (q[0] - x0).toFixed(1) + ',' + (q[1] - y0).toFixed(1) }).join(' ') + '" fill="' + p[0] + '" stroke="#000" stroke-width="1" stroke-linejoin="round"/>')
    })
    o.push('</svg>')
    return o.join('')
  }
  /* 随机「往右、往前都不变高」的堆 */
  function randStack(rows, cols, maxH) {
    var h = []
    for (var y = 0; y < rows; y++) {
      h.push([])
      for (var x = 0; x < cols; x++) {
        var cap = Math.min(y ? h[y - 1][x] : maxH, x ? h[y][x - 1] : maxH)
        h[y].push(cap ? R(x === 0 && y === 0 ? Math.max(1, cap - 1) : 0, cap) : 0)
      }
    }
    return h
  }
  function sum(h) { return h.reduce(function (s, r) { return s + r.reduce(function (a, b) { return a + b }, 0) }, 0) }
  function layers(h) {
    var mx = Math.max.apply(null, h.map(function (r) { return Math.max.apply(null, r) })), out = []
    for (var z = 1; z <= mx; z++) out.push(h.reduce(function (s, r) { return s + r.filter(function (n) { return n >= z }).length }, 0))
    return out /* out[0] 最下层 */
  }
  function trim(h) {
    h = h.filter(function (r) { return r.some(function (n) { return n }) })
    var cols = 0; h.forEach(function (r) { r.forEach(function (n, x) { if (n) cols = Math.max(cols, x + 1) }) })
    return h.map(function (r) { return r.slice(0, cols) })
  }
  function hidden(h) { var L = layers(h); return sum(h) - h.reduce(function (s, r) { return s + r.filter(function (n) { return n }).length }, 0) }

  /* ================= ① 分层数 ================= */
  function genCeng(s) {
    var d = s.difficulty || 'L1'
    var h = trim(d === 'L1' ? randStack(R(1, 2), R(2, 3), 2) : d === 'L2' ? randStack(2, 3, 3) : randStack(R(2, 3), 3, R(3, 4)))
    var tot = sum(h), L = layers(h)
    if (L.length < 2 || tot < 4) return null
    if (d !== 'L1' && L.length < 3) return null
    if (d === 'L3' && tot < 10) return null
    var top = L.slice().reverse()
    var q = '下面的图形是由多少个同样大小的小正方体堆成的？（靠着墙角堆，看不见的地方下面都垫着小正方体。）'
    var sol = [
      { tag: '想一想', text: '从最上面一层往下一层一层数；上面有一块，下面一定有一块托着它，看不见也要算。' },
      { tag: '分层数', text: top.map(function (n, i) { return '第 ' + (i + 1) + ' 层（从上往下）' + n + ' 块' }).join('，') + '。' },
      { tag: '加起来', text: top.join(' + ') + ' = ' + tot + '。' },
      { tag: '答', text: tot + ' 个。' }
    ]
    return mk('ceng', q, stackSVG(h), tot, sol, 'ceng:' + h.map(function (r) { return r.join('') }).join('/'))
  }

  /* ================= ② 按列数 ================= */
  function genLie(s) {
    var d = s.difficulty || 'L1'
    /* 一排或两排高高低低的柱子 */
    var cols = d === 'L1' ? R(3, 4) : R(3, 5), rows = d === 'L3' ? 2 : 1
    var h = []
    for (var y = 0; y < rows; y++) {
      var r = []
      for (var x = 0; x < cols; x++) {
        var cap = Math.min(x ? r[x - 1] : (d === 'L1' ? 3 : 4), y ? h[y - 1][x] : 9)
        r.push(R(1, Math.max(1, cap)))
      }
      h.push(r)
    }
    var tot = sum(h)
    if (tot < 5 || hidden(h) < (d === 'L1' ? 1 : 3)) return null
    var colsTxt = []
    h.forEach(function (r, y) { r.forEach(function (n, x) { colsTxt.push(n) }) })
    var q = '数一数，下面的图形一共有多少个小正方体？（看不见的下面都垫着小正方体。）'
    var sol = [
      { tag: '想一想', text: '一摞一摞看：每一摞有几层高，就有几块；被挡住的下半截也要算。' },
      { tag: '按列数', text: (rows > 1 ? '后排' + h[0].join('、') + '，前排' + h[1].join('、') : '从左往右' + h[0].join('、')) + '（每一摞的层数）。' },
      { tag: '加起来', text: colsTxt.join(' + ') + ' = ' + tot + '。' },
      { tag: '答', text: tot + ' 个。' }
    ]
    return mk('lie', q, stackSVG(h), tot, sol, 'lie:' + h.map(function (r) { return r.join('') }).join('/'))
  }

  /* ================= ③ 看俯视图上的数（不会有看不见的歧义） ================= */
  /* 从上往下看的方格，每格写这一摞有几层；空格是 0（不画数） */
  function topSVG(g) {
    var S = 30, P = 4, rows = g.length, cols = g[0].length
    var o = ['<svg class="fig-ltf" viewBox="0 0 ' + (cols * S + 2 * P) + ' ' + (rows * S + 2 * P) + '" width="' + (cols * S + 2 * P) * 1.5 + '" height="' + (rows * S + 2 * P) * 1.5 + '">']
    g.forEach(function (r, y) {
      r.forEach(function (n, x) {
        if (!n) return
        o.push('<rect x="' + (P + x * S) + '" y="' + (P + y * S) + '" width="' + S + '" height="' + S + '" fill="#fff" stroke="#000" stroke-width="1.4"/>')
        o.push('<text class="lt-n" x="' + (P + x * S + S / 2) + '" y="' + (P + y * S + S / 2 + 6) + '" font-size="17" text-anchor="middle">' + n + '</text>')
      })
    })
    o.push('</svg>')
    return o.join('')
  }
  function genFu(s) {
    var d = s.difficulty || 'L1'
    var rows = d === 'L1' ? R(1, 2) : R(2, 3), cols = d === 'L1' ? R(2, 3) : 3
    var g = []
    for (var y = 0; y < rows; y++) { var r = []; for (var x = 0; x < cols; x++) r.push(R(d === 'L1' ? 1 : 0, d === 'L1' ? 3 : 4)); g.push(r) }
    var cells = [].concat.apply([], g).filter(function (n) { return n })
    if (cells.length < 3) return null
    if (!g.every(function (r) { return r.some(function (n) { return n }) })) return null
    for (var x2 = 0; x2 < cols; x2++) if (!g.some(function (r) { return r[x2] })) return null
    var tot = cells.reduce(function (a, b) { return a + b }, 0)
    var mx = Math.max.apply(null, cells)
    var q, ans, sol
    if (d === 'L3') {
      /* 补成每摞都一样高的长方体（每个格都要搭）还要几块 */
      var all = rows * cols * mx
      ans = all - tot
      q = '下面是从上往下看一堆小正方体的样子，格子里的数是这一摞有几层（没画格的地方没有方块）。要把它补成 ' + rows + ' 行 ' + cols + ' 列、每摞都是 ' + mx + ' 层的长方体，还要添几块？'
      sol = [
        { tag: '想一想', text: '补好以后一共有：每摞 ' + mx + ' 块，' + rows * cols + ' 摞。再减去已经有的。' },
        { tag: '补好的', text: Array(rows * cols + 1).join(mx + ' + ').replace(/ \+ $/, '') + ' = ' + all + '。' },
        { tag: '已经有', text: cells.join(' + ') + ' = ' + tot + '。' },
        { tag: '算一算', text: all + ' − ' + tot + ' = ' + ans + '。' },
        { tag: '答', text: ans + ' 块。' }
      ]
      return { topic: 'litishu', variant: 'fu', stem: q, stemHTML: q + '<div>' + topSVG(g) + '</div>', answer: ans, unit: '块', ansLabel: '答：还要添', ansSuffix: '块。', solution: sol, key: 'fu:bu:' + g.map(function (r) { return r.join('') }).join('/') }
    }
    q = '下面是从上往下看一堆小正方体的样子，格子里的数是这一摞有几层（没画格的地方没有方块）。这堆一共有多少个小正方体？'
    sol = [
      { tag: '想一想', text: '按列数的好帮手：每格的数就是这一摞的块数，被挡住的也都算进去了，加起来就行。' },
      { tag: '加起来', text: cells.join(' + ') + ' = ' + tot + '。' },
      { tag: '答', text: tot + ' 个。' }
    ]
    return { topic: 'litishu', variant: 'fu', stem: q, stemHTML: q + '<div>' + topSVG(g) + '</div>', answer: tot, unit: '个', ansLabel: '答：', ansSuffix: '个。', solution: sol, key: 'fu:sum:' + g.map(function (r) { return r.join('') }).join('/') }
  }

  function mk(v, q, svg, ans, sol, key) {
    return { topic: 'litishu', variant: v, stem: q, stemHTML: q + '<div>' + svg + '</div>', answer: ans, unit: '个', ansLabel: '答：', ansSuffix: '个。', solution: sol, key: key }
  }

  var TOPIC = {
    id: 'litishu',
    no: '20',
    stage: 'L1B',
    name: '立体图形计数',
    lesson: {
      v2: true,
      type: 'method',
      think: { q: '用小正方体搭一座 4 层的「塔」：最上面一层 1 块，第二层 3 块，第三层 6 块，往下每层都比上一层多一排。这座塔一共几块？', a: '20 块。第四层是 6 + 4 = 10 块，1 + 3 + 6 + 10 = 20。' },
      title: '立体图形计数 · 方法讲解',
      goal: '小正方体一摞一摞堆起来，有的被压住、挡住看不见。上面有一块，下面一定有托着它的，看不见也要算。一层一层数，或者一摞一摞数。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '下面这堆小正方体，看得见的有几块？一共有几块？',
            '最上面那块下面一定还有一块托着，只是被挡住了。数的时候要把看不见的也算上。'
          ],
          figHTML: stackSVG([[3, 2], [1, 0]])
        },
        {
          kind: 'move',
          name: '分层数',
          tip: '从最上面一层开始，一层一层往下数；下面一层比上面多，被压住的也算。',
          steps: ['最上面一层有几块。', '往下一层：上面每一块下面都有一块，再加上露出来的。', '每层的块数加起来。'],
          pitfall: '下面一层不能只数看得见的：上面压着几块，下面至少就有几块。',
          figHTML: stackSVG([[2, 1, 1], [1, 1, 0]]),
          variants: ['ceng']
        },
        {
          kind: 'move',
          name: '按列数',
          tip: '一摞一摞看：每一摞几层高就是几块，几摞加起来。',
          steps: ['从左往右（从后往前）找出每一摞。', '数每一摞有几层高。', '加起来。'],
          pitfall: '前面矮的一摞挡住了后面高的一摞的下半截，后面那摞还是从地上数起。从上往下看、每格写着层数的图（俯视图）最清楚：每格的数就是这一摞的块数。',
          figHTML: stackSVG([[3, 2, 1]]),
          variants: ['lie', 'fu']
        },
        {
          kind: 'pick',
          rows: [
            ['堆成好几层的一大堆', '分层数', ['ceng']],
            ['一排排高高低低的柱子', '按列数', ['lie']],
            ['从上往下看，格子里写着层数', '按列数', ['fu']]
          ]
        },
        { kind: 'chant', chant: '立体图形数方块，看不见的也要算；上面一块下面托，一层一层往下数，一摞一摞加起来。' }
      ]
    },
    variants: [
      { id: 'ceng', setting: 'vLtCeng', label: '分层数方块', idea: '从上往下一层一层数，上面有一块下面就有一块托着。', gen: retry(genCeng) },
      { id: 'lie', setting: 'vLtLie', label: '按列数方块', idea: '一摞一摞看有几层高，加起来；被挡住的下半截也算。', gen: retry(genLie) },
      { id: 'fu', setting: 'vLtFu', label: '看俯视图上的数', idea: '从上往下看，每格写着这一摞有几层，几格的数加起来就是一共几块；补成长方体就用一共的减已有的。', gen: retry(genFu) }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '立体图形计数练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    }
  }

  TOPIC._test = { stackSVG: stackSVG, sum: sum, layers: layers, randStack: randStack, trim: trim }
  root.SumSum.aoshu.topics.litishu = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
