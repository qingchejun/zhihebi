/**
 * 知识点「乘法计数」（二年级上 04，对照学而思秘籍 3 级第 4 讲例 1～3、5、6；拆题笔记 docs/l2/二上-04-乘法计数.md）。
 * method 三招：不够一排的先补再减（bu）；横的竖的分开数（bang 小棒、tiao 一条和 L 形）；找相同的几块（kuai：四块一样的 feng、正方形数 fang、三角形数 san）。
 * 一下「巧数点阵」用连加数过点阵，这里换成乘法。独立自检 tools/check-aoshu-gen.js 的 checkChengfajs（照图一个一个数）。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('chengfajs', v, o) }

  /* 点子图：cells = [[行, 列, 样子]]，样子 o 空心、x 实心、d 虚线 */
  function dots(cells, cls, k) {
    var H = 0, W = 0, s = ''
    cells.forEach(function (c) {
      var x = c[1] * 14 + 8, y = c[0] * 14 + 8
      W = Math.max(W, x + 8); H = Math.max(H, y + 8)
      s += '<circle cx="' + x + '" cy="' + y + '" r="4.8" fill="' + (c[2] === 'x' ? '#000' : '#fff') + '" stroke="' + (c[2] === 'd' ? '#777' : '#000') + '" stroke-width="1.3"' + (c[2] === 'd' ? ' stroke-dasharray="2 1.8"' : '') + '/>'
    })
    return U.svgBox(W, H, cls, k, s)
  }
  /* 方格，右边可以再画一个小样子 shape = [[行, 列], …] */
  function grid(r, c, cls, k, shape) {
    var g = 18, s = ''
    for (var i = 0; i <= r; i++) s += '<path d="M2 ' + (2 + i * g) + 'h' + c * g + '"/>'
    for (var j = 0; j <= c; j++) s += '<path d="M' + (2 + j * g) + ' 2v' + r * g + '"/>'
    var W = c * g + 4, H = r * g + 4
    s = '<g stroke="#000" stroke-width="1.6" fill="none">' + s + '</g>'
    if (shape) {
      var x0 = W + 26
      shape.forEach(function (p) { s += '<rect x="' + (x0 + p[1] * g) + '" y="' + (4 + p[0] * g) + '" width="' + g + '" height="' + g + '" fill="#ddd" stroke="#000" stroke-width="1.6"/>'; W = Math.max(W, x0 + p[1] * g + g + 4); H = Math.max(H, 8 + p[0] * g + g) })
    }
    return U.svgBox(W, H, cls, k, s)
  }

  /* ---------- 第一招：先补再减 ---------- */
  function genBu(s) {
    var d = s.difficulty, r = d === 'L1' ? R(3, 5) : R(4, 7), c = d === 'L1' ? R(4, 6) : R(5, 9), gone = {}, n = 0, how
    function off(i, j) { if (!gone[i + ',' + j]) { gone[i + ',' + j] = 1; n++ } }
    var i, j
    if (d === 'L1') { var m = R(1, 2); for (j = 0; j < m; j++) off(r - 1, c - 1 - j); how = n }
    else if (d === 'L2') {
      var p = R(1, 2), q = R(2, 3)
      for (i = 0; i < p; i++) for (j = 0; j < q; j++) off(r - 1 - i, c - 1 - j)
      how = p === 1 ? n : q + ' × ' + p
    } else {
      /* 两个角各缺一块，或者中间空一块 */
      if (U.rand() < 0.5) {
        var q1 = R(2, 3), q2 = R(2, 3)
        for (i = 0; i < 2; i++) { for (j = 0; j < q1; j++) off(i, j); for (j = 0; j < q2; j++) off(r - 1 - i, c - 1 - j) }
        if (r < 5 || c < 6) return null
        how = q1 + ' × 2 + ' + q2 + ' × 2'
      } else {
        var h = R(2, 3), w = R(2, 4)
        if (r < h + 2 || c < w + 2) return null
        for (i = 0; i < h; i++) for (j = 0; j < w; j++) off(1 + i, 1 + j)
        how = w + ' × ' + h
      }
    }
    var cells = [], full = []
    for (i = 0; i < r; i++) for (j = 0; j < c; j++) { var g = gone[i + ',' + j]; if (!g) cells.push([i, j, 'o']); full.push([i, j, g ? 'd' : 'o']) }
    var all = r * c, ans = all - n
    return mk('bu', {
      stem: '一共有几个 ○？先补成整整齐齐的，再算。', fig: dots(cells, 'fig-e2', 1.5), ans: ans, unit: '个', label: '一共有', suffix: '个 ○。',
      sol: [
        ['想一想', '把缺的地方补上（虚线的 ○），就是每行 ' + c + ' 个、' + r + ' 行。'],
        ['第 1 步', '补满了有 ' + c + ' × ' + r + ' = ' + all + '（个）。'],
        ['第 2 步', '补了 ' + (how === n ? n : how + ' = ' + n) + ' 个，要减掉：' + all + ' − ' + n + ' = ' + ans + '（个）。']
      ], dia: dots(full, 'fig-e2', 1.1), key: r + ',' + c + ':' + Object.keys(gone).join(' ')
    })
  }

  /* ---------- 第二招：横的竖的分开数 ---------- */
  function genBang(s) {
    var d = s.difficulty, r = d === 'L1' ? R(1, 3) : d === 'L2' ? R(2, 4) : R(4, 8), c = d === 'L1' ? R(2, 4) : d === 'L2' ? R(3, 7) : R(5, 9)
    if (r > c || c + 1 > 10) return null
    var H = (r + 1) * c, V = (c + 1) * r, big = d === 'L3'
    return mk('bang', {
      stem: (big ? '用小棒摆一个大方格，每行 ' + c + ' 个小方格，有 ' + r + ' 行，每个小方格的边都是 1 根小棒。' : '用小棒摆成下面的样子，每个小方格的边都是 1 根小棒。') + '一共用了几根小棒？',
      fig: big ? null : grid(r, c, 'fig-e2', 1.5), ans: H + V, unit: '根', label: '一共用了', suffix: '根小棒。',
      sol: [
        ['想一想', '横着放的和竖着放的分开数，就不会数乱。'],
        ['横的', '每行 ' + c + ' 根，' + r + ' 行格子有 ' + (r + 1) + ' 排横棒：' + c + ' × ' + (r + 1) + ' = ' + H + '（根）。'],
        ['竖的', '每列 ' + r + ' 根，' + c + ' 列格子有 ' + (c + 1) + ' 排竖棒：' + r + ' × ' + (c + 1) + ' = ' + V + '（根）。'],
        ['合起来', H + ' + ' + V + ' = ' + (H + V) + '（根）。'],
        ['小心陷阱', '排数比格子数多 1：' + r + ' 行格子，上上下下有 ' + (r + 1) + ' 排横棒。']
      ], dia: big ? null : null, key: r + ',' + c
    })
  }
  var L4 = [[0, 0], [1, 0], [1, 1]]
  function genTiao(s) {
    var d = s.difficulty, kind = d === 'L1' ? U.pick(['2', '3']) : d === 'L2' ? U.pick(['2', '3', 'L']) : U.pick(['3', '4', 'L'])
    var r = d === 'L1' ? R(2, 3) : d === 'L2' ? R(3, 4) : R(4, 6), c = d === 'L1' ? R(2, 5) : d === 'L2' ? R(3, 6) : R(5, 7)
    if (kind === 'L') {
      var a = (c - 1) * (r - 1)
      if (a * 4 > 100 || a > 20) return null
      return mk('tiao', {
        theme: 'L', stem: '右边灰色的「L」由 3 个小格拼成，可以转着放。左边的大方格里能找到几个这样的「L」？', fig: grid(r, c, 'fig-e2', 1.5, L4), ans: a * 4, unit: '个', label: '能找到', suffix: '个。',
        sol: [
          ['想一想', '一个「L」正好占在一个「田」字里，田字少 1 格就是「L」。每个田字少哪一格都行，所以 1 个田字里有 4 个「L」。'],
          ['第 1 步', '数田字：横着有 ' + (c - 1) + ' 个位置，竖着有 ' + (r - 1) + ' 个位置，' + (c - 1) + ' × ' + (r - 1) + ' = ' + a + '（个）。'],
          ['第 2 步', '每个田字 4 个「L」：4 × ' + a + ' = ' + a * 4 + '（个）' + (a > 9 ? '，也就是 ' + a + ' + ' + a + ' + ' + a + ' + ' + a : '') + '。']
        ], key: 'L:' + r + ',' + c
      })
    }
    var k = Number(kind), h = c - k + 1, v = r - k + 1
    if (h < 1 || v < 1 || r > c || h * r + v * c < 4) return null
    var sh = []; for (var i = 0; i < k; i++) sh.push([0, i])
    return mk('tiao', {
      theme: kind, stem: '右边灰色的一条由 ' + k + ' 个小格连成，可以横着放，也可以竖着放。左边的大方格里能找到几条？', fig: grid(r, c, 'fig-e2', 1.5, sh), ans: h * r + v * c, unit: '条', label: '能找到', suffix: '条。',
      sol: [
        ['想一想', '横的和竖的分开数。先看一行里能放几条，再乘行数。'],
        ['横的', '一行 ' + c + ' 格，从左往右一格一格挪，有 ' + h + ' 条；' + r + ' 行有 ' + h + ' × ' + r + ' = ' + h * r + '（条）。'],
        ['竖的', '一列 ' + r + ' 格，从上往下挪，有 ' + v + ' 条；' + c + ' 列有 ' + v + ' × ' + c + ' = ' + v * c + '（条）。'],
        ['合起来', h * r + ' + ' + v * c + ' = ' + (h * r + v * c) + '（条）。'],
        ['小心陷阱', '一条和另一条可以叠在一起，挪 1 格就是新的一条，不是切开来分。']
      ], key: kind + ':' + r + ',' + c
    })
  }

  /* ---------- 第三招：找相同的几块 ---------- */
  /* 四块一样的 a × b（行 a、列 b）围着中间一个点转 */
  function fengCells(a, b) {
    var out = [], i, j, L = a + b
    /* 中心 (L, L)；上右：从中心往上 1..b 行、往右 0..a-1 列；依次转 90° */
    for (i = 1; i <= b; i++) for (j = 0; j < a; j++) out.push([-i, j, 0], [j, i, 1], [i, -j, 2], [-j, -i, 3])
    out.push([0, 0, 9])
    var mr = Math.min.apply(null, out.map(function (c) { return c[0] })), mc = Math.min.apply(null, out.map(function (c) { return c[1] }))
    return L && out.map(function (c) { return [c[0] - mr, c[1] - mc, c[2]] })
  }
  function genKuai(s) {
    var d = s.difficulty, form = d === 'L1' ? U.pick(['fang', 'feng']) : d === 'L2' ? U.pick(['fang', 'feng', 'san']) : U.pick(['feng', 'san', 'hui'])
    var n, i, j, cells
    if (form === 'feng') {
      var a = d === 'L1' ? R(1, 2) : R(2, 3), b = d === 'L1' ? R(2, 4) : d === 'L2' ? R(2, 4) : R(3, 5)
      if (a >= b + 1) return null
      cells = fengCells(a, b)
      return mk('kuai', {
        theme: form, stem: '不要一个一个数，想个快办法：图里一共有几个 ○？', fig: dots(cells.map(function (c) { return [c[0], c[1], 'o'] }), 'fig-e3', 1.4), ans: 4 * a * b + 1, unit: '个', label: '一共有', suffix: '个 ○。',
        sol: [
          ['想一想', '去掉正中间那个，剩下的可以分成一模一样的 4 块（看解析图，黑的、白的隔开画）。'],
          ['第 1 步', '一块有 ' + (a === 1 ? b + ' 个。' : b + ' × ' + a + ' = ' + a * b + '（个）。')],
          ['第 2 步', '4 块有 ' + (a * b > 9 ? a * b + ' + ' + a * b + ' + ' + a * b + ' + ' + a * b : a * b + ' × 4') + ' = ' + 4 * a * b + '（个），加上中间 1 个：' + 4 * a * b + ' + 1 = ' + (4 * a * b + 1) + '（个）。']
        ], dia: dots(cells.map(function (c) { return [c[0], c[1], c[2] === 9 ? 'd' : c[2] % 2 ? 'x' : 'o'] }), 'fig-e3', 1), key: 'feng:' + a + ',' + b
      })
    }
    function demo(tri) {
      var out = [], x = 0
      for (var m = 1; m <= 4; m++) { for (var p = 0; p < m; p++) for (var q = 0; q < (tri ? p + 1 : m); q++) out.push([4 - m + p, x + q, 'o']); x += m + 1.5 }
      return dots(out, 'fig-e2', 1.4)
    }
    if (form === 'fang') {
      n = d === 'L1' ? R(5, 9) : R(6, 9)
      var more = d === 'L2' && U.rand() < 0.6
      return mk('kuai', {
        theme: form, stem: '照这样摆下去，第 ' + n + ' 个图' + (more ? '比第 ' + (n - 1) + ' 个图多' : '有') + '几个 ○？', fig: demo(false), ans: more ? 2 * n - 1 : n * n, unit: '个', label: more ? '多' : '有', suffix: '个 ○。',
        sol: [
          ['想一想', '第 2 个图每行 2 个、2 行，第 3 个图每行 3 个、3 行。第几个图，就是每行几个、有几行。'],
          ['算一算', '第 ' + n + ' 个图：' + n + ' × ' + n + ' = ' + n * n + '（个）。' + (more ? '第 ' + (n - 1) + ' 个图：' + (n - 1) + ' × ' + (n - 1) + ' = ' + (n - 1) * (n - 1) + '（个）。' : '')]
        ].concat(more ? [['比一比', n * n + ' − ' + (n - 1) * (n - 1) + ' = ' + (2 * n - 1) + '（个）。']] : [['小心陷阱', '是 ' + n + ' 个 ' + n + '，不是 ' + n + ' + ' + n + '。']]), key: 'fang:' + (more ? 'm' : '') + n
      })
    }
    n = form === 'hui' ? R(4, 8) : d === 'L2' ? R(5, 8) : R(6, 9)
    var T = n * (n + 1) / 2, two = []
    if (n + 1 > 10) return null
    for (i = 0; i < n; i++) for (j = 0; j <= n; j++) two.push([i, j, j <= i ? 'o' : 'x'])
    var add = []; for (i = 1; i <= n; i++) add.push(i)
    if (form === 'san') {
      return mk('kuai', {
        theme: form, stem: '照这样摆下去，第 ' + n + ' 个图有几个 ○？', fig: demo(true), ans: T, unit: '个', label: '有', suffix: '个 ○。',
        sol: [
          ['想一想', '再拿一个一模一样的，倒过来拼上去（涂黑的），就拼成长方形：每行 ' + (n + 1) + ' 个，' + n + ' 行。'],
          ['列算式', (n + 1) + ' × ' + n + ' = ' + n * (n + 1) + '（个），这是两个图合起来的。一半是 ' + T + ' 个，因为 ' + T + ' + ' + T + ' = ' + n * (n + 1) + '。'],
          ['验一验', '一行一行加：' + add.join(' + ') + ' = ' + T + ' ✓']
        ], dia: dots(two, 'fig-e2', 1), key: 'san:' + n
      })
    }
    return mk('kuai', {
      theme: form, stem: '照这样摆下去，第几个图正好有 ' + T + ' 个 ○？', fig: demo(true), ans: n, unit: '个', label: '第', suffix: '个图。',
      sol: [
        ['想一想', '两个一样的图能拼成一个长方形：' + T + ' + ' + T + ' = ' + 2 * T + '（个）。长方形每行比行数多 1 个。'],
        ['想口诀', '两个挨着的数乘起来是 ' + 2 * T + '：' + n + ' × ' + (n + 1) + ' = ' + 2 * T + '，所以有 ' + n + ' 行，是第 ' + n + ' 个图。'],
        ['验一验', add.join(' + ') + ' = ' + T + ' ✓']
      ], dia: dots(two, 'fig-e2', 1), key: 'hui:' + n
    })
  }

  var missing = []
  for (var mi = 0; mi < 4; mi++) for (var mj = 0; mj < 5; mj++) missing.push([mi, mj, mi === 3 && mj > 2 ? 'd' : 'o'])
  var tri2 = []
  for (mi = 0; mi < 4; mi++) for (mj = 0; mj < 5; mj++) tri2.push([mi, mj, mj <= mi ? 'o' : 'x'])

  var TOPIC = {
    id: 'chengfajs',
    no: '04',
    stage: 'L2A',
    name: '乘法计数',
    lesson: {
      v2: true,
      type: 'method',
      title: '乘法计数 · 方法讲解',
      goal: '数一大片东西不用一个一个数：缺的先补上再减，横的竖的分开数，找出一样的几块用乘法。',
      think: {
        q: '用小棒摆一行正方形，一个挨一个，共用一条边。摆 6 个正方形要几根小棒？',
        a: '19 根。横的上下两排：6 × 2 = 12 根；竖的有 7 根；12 + 7 = 19 根。'
      },
      sections: [
        {
          kind: 'hook',
          paras: ['教室里每排坐 5 个小朋友，有 4 排，最后一排少坐了 2 个。一共几个小朋友？', '一个一个数能数出来，可要是有 9 排呢？想想刚学的乘法，能不能帮忙？'],
          figHTML: dots(missing, 'fig-e2', 1.2)
        },
        {
          kind: 'move',
          name: '先补满，再减掉',
          tip: '差一点就整齐了？先当它是满的。',
          steps: ['把缺的补上，变成整整齐齐的几行几列。', '每行几个 × 几行，算出满的有几个。', '补了几个，就减掉几个。'],
          pitfall: '补上的不是真的有，最后一定要减掉：5 × 4 − 2 = 18。',
          figHTML: dots(missing, 'fig-e2', 1),
          variants: ['bu']
        },
        {
          kind: 'move',
          name: '横的竖的分开数',
          tip: '又有横的、又有竖的，先只看横的，再只看竖的。',
          steps: ['只看横的：一排几个，有几排，乘起来。', '只看竖的：一排几个，有几排，乘起来。', '两样加起来。'],
          pitfall: '3 行格子，横棒有 4 排，头和尾都有，别少数一排。',
          figHTML: grid(3, 4, 'fig-e2', 1),
          variants: ['bang', 'tiao']
        },
        {
          kind: 'move',
          name: '找相同的几块',
          tip: '图形看着乱，把它分成一模一样的几块；也可以再拿一个一样的来拼。',
          steps: ['看一看：能分成几块一样的？', '数清一块有几个，再乘块数。', '台阶一样的图，两个拼成一个长方形，算完取一半。'],
          pitfall: '两个拼起来算的，最后别忘了只要一半；中间单独的那个别漏掉。',
          figHTML: dots(tri2, 'fig-e2', 1),
          variants: ['kuai']
        },
        {
          kind: 'pick',
          rows: [
            ['差几个就是整齐的一大片', '先补满，再减掉', ['bu']],
            ['横着、竖着都有', '横的竖的分开数', ['bang', 'tiao']],
            ['转着看都一样，或者像台阶', '找相同的几块', ['kuai']]
          ]
        },
        { kind: 'chant', chant: '少了几个先补齐，横竖分开数仔细；相同几块找出来，乘法一算真容易。' }
      ]
    },
    variants: [
      { id: 'bu', setting: 'vCjBu', label: '缺几个的点阵', idea: '先把缺的补上，变成整齐的几行几列，用乘法算出满的，再减掉补上的。', gen: U.retry(genBu) },
      { id: 'bang', setting: 'vCjBang', label: '方格用了几根小棒', idea: '横棒和竖棒分开数，每排几根乘有几排，排数要比格子数多 1，再加起来。', gen: U.retry(genBang) },
      { id: 'tiao', setting: 'vCjTiao', label: '方格里找一条、找 L', idea: '先看一行里能放几条，再乘行数；竖的照样数一遍。找「L」就先数田字，每个田字有 4 个。', gen: U.retry(genTiao) },
      { id: 'kuai', setting: 'vCjKuai', label: '找相同的几块', idea: '把图分成一样的几块，一块的个数乘块数；台阶形的再拿一个一样的拼成长方形，算完取一半。', gen: U.retry(genKuai) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '乘法计数练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  TOPIC._test = { dots: dots, grid: grid }
  root.SumSum.aoshu.topics.chengfajs = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
