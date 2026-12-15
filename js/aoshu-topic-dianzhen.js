/**
 * 知识点「巧数点阵」（一年级下 13，对照学而思秘籍 2 级第 8 讲好方法 2～6；拆题笔记 docs/xes-2ji/13-巧数点阵.md）。
 * 一个一个数容易乱，看出排法再算。method，三招：
 *   第一招 分层数：一层一层（一排一排）数，每层比上一层多几个，列加法，首尾配对凑整（ceng）。
 *   第二招 斜着数：菱形一层层数是 1、2、3…n…3、2、1；斜着看每一斜行都是 n 个，一共 n 斜行（xie）。
 *   第三招 先补再减：中间空了一块，先当成满的数，再减去空的；方框一圈每边一样多，四个角多算了要减掉（bu）。
 * 一年级还没学乘法：几个几写成连加（「5 + 5 + 5 + 5 = 20（每行 5 个，4 行）」）。
 * 带图的题答案 = 图里的圆点数，自检数 SVG 里的 <circle> 再用独立公式重算。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt

  function retry(f, n) {
    return function (s) {
      for (var i = 0; i < (n || 200); i++) { var x = f(s); if (x) return x }
      return null
    }
  }
  function sum(a) { return a.reduce(function (p, q) { return p + q }, 0) }
  function rep(n, k) { var a = []; for (var i = 0; i < k; i++) a.push(n); return a.join(' + ') }
  /* 「2 + 2 + 2 = 6」；只有 1 行时直接写数 */
  function times(n, k) { return k === 1 ? String(n) : rep(n, k) + ' = ' + n * k }

  /* 点阵 SVG：pts = [[x, y]]（单位格），S 格距 */
  function dots(pts, cls) {
    var S = 12, P = 8
    var mx = Math.max.apply(null, pts.map(function (p) { return p[0] }))
    var my = Math.max.apply(null, pts.map(function (p) { return p[1] }))
    var W = mx * S + 2 * P, H = my * S + 2 * P
    var o = ['<svg class="fig-dz' + (cls ? ' ' + cls : '') + '" viewBox="0 0 ' + W + ' ' + H + '" width="' + Math.round(W * 2) + '" height="' + Math.round(H * 2) + '">']
    pts.forEach(function (p) { o.push('<circle cx="' + (P + p[0] * S) + '" cy="' + (P + p[1] * S) + '" r="3.2"/>') })
    o.push('</svg>')
    return o.join('')
  }
  /* 每排 rows[i] 个，居中摆成三角形 / 梯形 */
  function rowPts(rows) {
    var mx = Math.max.apply(null, rows), pts = []
    rows.forEach(function (n, i) {
      for (var j = 0; j < n; j++) pts.push([(mx - n) / 2 + j, i])
    })
    return pts
  }
  /* 斜放的方块：斜着每行 m 个、一共 n 斜行（m = n 时是菱形）。格点 (i, j) 摆到 x = i − j + n − 1、y = i + j；
     hole = [a, b, hm, hn]：斜着第 a 个起 hm 个、第 b 行起 hn 行挖空 */
  function slant(m, n, hole) {
    var pts = []
    for (var i = 0; i < m; i++) for (var j = 0; j < n; j++) {
      if (hole && i >= hole[0] && i < hole[0] + hole[2] && j >= hole[1] && j < hole[1] + hole[3]) continue
      pts.push([i - j + n - 1, i + j])
    }
    return pts
  }
  /* 一排一排各几个 */
  function slantRows(m, n) {
    var r = []
    for (var y = 0; y <= m + n - 2; y++) {
      var c = 0
      for (var i = 0; i < m; i++) { var j = y - i; if (j >= 0 && j < n) c++ }
      r.push(c)
    }
    return r
  }
  function grid(w, hgt, holes) {
    var pts = []
    for (var y = 0; y < hgt; y++) for (var x = 0; x < w; x++) {
      if (holes && holes(x, y)) continue
      pts.push([x, y])
    }
    return pts
  }

  /* ================= ① 分层数 ================= */
  function genCeng(s) {
    var d = s.difficulty || 'L1'
    var form = d === 'L1' ? U.pick(['tri', 'tri', 'trap']) : d === 'L2' ? U.pick(['trap', 'odd']) : U.pick(['story', 'back', 'tang'])
    var rows, q, sol, ans, label = '答：一共有', suf = '个。', unit = '个', key
    if (form === 'tri' || form === 'trap' || form === 'odd') {
      var a = form === 'tri' ? 1 : form === 'odd' ? 1 : d === 'L1' ? R(2, 3) : R(2, 4)
      var dd = form === 'odd' ? 2 : 1
      var n = form === 'tri' ? R(4, 7) : form === 'odd' ? R(4, 6) : d === 'L1' ? R(3, 5) : R(4, 6)
      var down = U.rand() < 0.4
      rows = []
      for (var i = 0; i < n; i++) rows.push(a + dd * i)
      if (down) rows.reverse()
      ans = sum(rows)
      var pts = rowPts(rows)
      q = '数一数，下面的图形中一共有多少个圆点？'
      sol = [
        { tag: '想一想', text: '一排一排数：从上往下每排' + (down ? '少' : '多') + ' ' + dd + ' 个，分别是 ' + rows.join('、') + ' 个。' },
        { tag: '列算式', text: rows.join(' + ') + ' = ' + ans + pairNote(rows) },
        { tag: '答', text: '一共有 ' + ans + ' 个圆点。' }
      ]
      key = 'ceng:' + form + ':' + rows.join(',')
      return mk('ceng', q, q + '<div>' + dots(pts) + '</div>', ans, unit, label, suf, sol, key)
    }
    var p = U.pickTwoNames ? U.pickTwoNames()[0] : '乐乐'
    if (form === 'story') {
      var a2 = R(1, 3), d2 = R(1, 2), n2 = R(6, 10)
      rows = []; for (var i2 = 0; i2 < n2; i2++) rows.push(a2 + d2 * i2)
      ans = sum(rows)
      q = p + '用豆子摆图形，第一排摆 ' + a2 + ' 颗，以后每排都比前一排多 ' + d2 + ' 颗，一共摆了 ' + n2 + ' 排。一共用了多少颗豆子？'
      sol = [
        { tag: '想一想', text: '一排一排写出来：' + rows.join('、') + '。' },
        { tag: '列算式', text: rows.join(' + ') + ' = ' + ans + pairNote(rows) },
        { tag: '答', text: '一共用了 ' + ans + ' 颗。' }
      ]
      return mk('ceng', q, null, ans, '颗', '答：一共用了', '颗。', sol, 'ceng:story:' + rows.join(','))
    }
    if (form === 'back') {
      var n3 = R(6, 10)
      rows = []; for (var i3 = 1; i3 <= n3; i3++) rows.push(i3)
      var tot = sum(rows)
      q = '有 ' + tot + ' 个人站成倒三角形的队形，最前面一排站 1 个人，以后每排都比前一排多站 1 个人。最后一排站了几个人？'
      sol = [
        { tag: '想一想', text: '一排一排加，加到 ' + tot + ' 就停：' + rows.map(function (r, k) { return sum(rows.slice(0, k + 1)) }).join('、') + '。' },
        { tag: '列算式', text: rows.join(' + ') + ' = ' + tot + '，正好 ' + n3 + ' 排。' },
        { tag: '答', text: '最后一排站了 ' + n3 + ' 个人。' }
      ]
      return mk('ceng', q, null, n3, '个', '答：最后一排站了', '个人。', sol, 'ceng:back:' + tot)
    }
    /* tang：k 个小朋友每人分到的不一样多，至少要几颗 */
    var k = R(5, 10)
    var need = k * (k + 1) / 2
    var have = need - R(1, 4)
    q = '老师有 ' + have + ' 颗糖，要分给 ' + k + ' 个小朋友，每人都要分到，而且分到的个数都不一样。老师的糖够不够？还差几颗？'
    rows = []; for (var i4 = 1; i4 <= k; i4++) rows.push(i4)
    sol = [
      { tag: '想一想', text: '要最少：分到最少的拿 1 颗，下一个 2 颗……一个比一个多 1 颗。' },
      { tag: '列算式', text: rows.join(' + ') + ' = ' + need + pairNote(rows) + '，至少要 ' + need + ' 颗。' },
      { tag: '算一算', text: need + ' − ' + have + ' = ' + (need - have) + '，不够。' },
      { tag: '答', text: '不够，还差 ' + (need - have) + ' 颗。' }
    ]
    return mk('ceng', q, null, need - have, '颗', '答：还差', '颗。', sol, 'ceng:tang:' + k + ':' + have)
  }
  /* 首尾配对能凑整就提一句 */
  function pairNote(rows) {
    if (rows.length < 4) return ''
    var f = rows[0] + rows[rows.length - 1]
    if (f % 10 !== 0 && f !== 10) return ''
    return '（首尾配对：' + rows[0] + ' + ' + rows[rows.length - 1] + ' = ' + f + '，凑整更好算）'
  }

  /* ================= ② 斜着数 ================= */
  function genXie(s) {
    var d = s.difficulty || 'L1'
    var m = d === 'L1' ? R(3, 6) : d === 'L2' ? R(4, 7) : R(5, 7)
    var n = d === 'L1' ? R(3, 6) : d === 'L2' ? R(4, 7) : R(5, 7)
    if (d !== 'L1' && m === n && U.rand() < 0.5) return null
    var hole = null
    if (d === 'L3') {
      var hm = R(1, m - 2), hn = R(1, n - 2)
      if (hm * hn < 2) return null
      hole = [R(1, m - 1 - hm), R(1, n - 1 - hn), hm, hn]
    }
    var pts = slant(m, n, hole)
    var rowsArr = slantRows(m, n)
    var big = m * n, small = hole ? hole[2] * hole[3] : 0
    var ans = big - small
    var sol = [
      { tag: '想一想', text: '一排一排数是 ' + rowsArr.join('、') + '，要加好多个数。斜着看（从左上往右下）：每一斜行都是 ' + m + ' 个，一共 ' + n + ' 斜行。' },
      { tag: '列算式', text: rep(m, n) + ' = ' + big + '（每斜行 ' + m + ' 个，' + n + ' 斜行）' }
    ]
    if (hole) sol.push({ tag: '再减', text: '中间空了一块，它也斜着数：每斜行 ' + hole[2] + ' 个，' + hole[3] + ' 斜行，' + rep(hole[2], hole[3]) + ' = ' + small + '；' + big + ' − ' + small + ' = ' + ans + '。' })
    sol.push({ tag: '验一验', text: '一排一排加：' + (hole ? '补满时 ' : '') + rowsArr.join(' + ') + ' = ' + big + (hole ? '，再减 ' + small + '。' : '，一样。') })
    sol.push({ tag: '答', text: '一共有 ' + ans + ' 个圆点。' })
    var q = '数一数，下面的图形中一共有多少个圆点？'
    return mk('xie', q, q + '<div>' + dots(pts) + '</div>', ans, '个', '答：一共有', '个。', sol, 'xie:' + m + ':' + n + ':' + (hole ? hole.join(',') : '-'))
  }

  /* ================= ③ 先补再减 / 方框四个角 ================= */
  function genBu(s) {
    var d = s.difficulty || 'L1'
    var form = d === 'L1' ? U.pick(['kuang', 'dong']) : d === 'L2' ? U.pick(['kuang', 'dong']) : U.pick(['dong', 'liang'])
    var pts, ans, sol, key
    if (form === 'kuang') {
      var n = d === 'L1' ? R(4, 7) : R(7, 10)
      pts = grid(n, n, function (x, y) { return x > 0 && y > 0 && x < n - 1 && y < n - 1 })
      ans = 4 * n - 4
      sol = [
        { tag: '想一想', text: '一圈方框，每边 ' + n + ' 个。四条边加起来，四个角上的点每个都算了两次。' },
        { tag: '列算式', text: rep(n, 4) + ' = ' + 4 * n + '，再减去多算的 4 个角：' + 4 * n + ' − 4 = ' + ans + '。' },
        { tag: '答', text: '一共有 ' + ans + ' 个圆点。' }
      ]
      key = 'bu:kuang:' + n
    } else if (form === 'dong') {
      var w = d === 'L1' ? R(4, 6) : R(5, 8), hh = d === 'L1' ? R(3, 5) : R(4, 6)
      var cw = R(1, w - 2), ch = R(1, hh - 2)
      if (cw * ch < 2) return null
      var cx = R(1, w - 1 - cw), cy = R(1, hh - 1 - ch)
      pts = grid(w, hh, function (x, y) { return x >= cx && x < cx + cw && y >= cy && y < cy + ch })
      ans = w * hh - cw * ch
      sol = [
        { tag: '想一想', text: '中间空了一块。先补满当成整块：每行 ' + w + ' 个，' + hh + ' 行。' },
        { tag: '补满', text: rep(w, hh) + ' = ' + w * hh + '（每行 ' + w + ' 个，' + hh + ' 行）' },
        { tag: '再减', text: '空的那块：' + times(cw, ch) + '（每行 ' + cw + ' 个，' + ch + ' 行）；' + w * hh + ' − ' + cw * ch + ' = ' + ans + '。' },
        { tag: '答', text: '一共有 ' + ans + ' 个圆点。' }
      ]
      key = 'bu:dong:' + [w, hh, cw, ch, cx, cy].join(',')
    } else {
      /* 两圈方框：外圈每边 n，里圈每边 n − 2 */
      var n2 = R(6, 9)
      pts = grid(n2, n2, function (x, y) { return x > 1 && y > 1 && x < n2 - 2 && y < n2 - 2 })
      var o = 4 * n2 - 4, inn = 4 * (n2 - 2) - 4
      ans = o + inn
      sol = [
        { tag: '想一想', text: '两圈方框，一圈一圈算：外圈每边 ' + n2 + ' 个，里圈每边 ' + (n2 - 2) + ' 个（两头各少 1 个）。' },
        { tag: '外圈', text: rep(n2, 4) + ' − 4 = ' + o + '（四个角多算了）' },
        { tag: '里圈', text: rep(n2 - 2, 4) + ' − 4 = ' + inn },
        { tag: '算一算', text: o + ' + ' + inn + ' = ' + ans },
        { tag: '答', text: '一共有 ' + ans + ' 个圆点。' }
      ]
      key = 'bu:liang:' + n2
    }
    var q = '数一数，下面的图形中一共有多少个圆点？'
    return mk('bu', q, q + '<div>' + dots(pts) + '</div>', ans, '个', '答：一共有', '个。', sol, key)
  }

  function mk(v, stem, html, ans, unit, label, suf, sol, key) {
    var q = { topic: 'dianzhen', variant: v, stem: stem, answer: ans, unit: unit, ansLabel: label, ansSuffix: suf, solution: sol, key: key }
    if (html) q.stemHTML = html
    return q
  }

  var ex = {
    tri: dots(rowPts([1, 2, 3, 4, 5])),
    dia: dots(slant(4, 4)),
    kuang: dots(grid(5, 5, function (x, y) { return x > 0 && y > 0 && x < 4 && y < 4 }))
  }

  var TOPIC = {
    id: 'dianzhen',
    no: '13',
    stage: 'L1B',
    name: '巧数点阵',
    lesson: {
      v2: true,
      type: 'method',
      think: { q: '同学们站成一个空心方阵：最外面一圈每边 10 人，里面还有一圈。这个方阵一共有多少人？', a: '64 人。外圈：10 + 10 + 10 + 10 − 4 = 36；里圈每边 8 人：8 + 8 + 8 + 8 − 4 = 28；36 + 28 = 64。' },
      title: '巧数点阵 · 方法讲解',
      goal: '圆点一多，一个一个数容易乱。先看出它是怎么排的：一排一排有规律就分层数；菱形斜着数；中间空了先补满再减，方框的四个角别多算。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '一堆圆点摆成三角形，第一排 1 个，第二排 2 个……一个一个数，数着数着就不知道数到哪了。',
            '换个办法：一排一排数，每排比上一排多 1 个，写成 1 + 2 + 3 + 4 + 5，一下就算出来是 15 个。'
          ],
          figHTML: ex.tri
        },
        {
          kind: 'move',
          name: '分层数',
          tip: '一层一层（一排一排）数，找出每排多几个，列成加法；首尾配对能凑整就先凑。',
          steps: [
            '从上往下（或从下往上）写出每一排有几个。',
            '看规律：每排多几个、一共几排，写成加法。',
            '首尾配对凑十、凑整，再加。'
          ],
          pitfall: '倒着问也一样：55 人站倒三角，第一排 1 人、每排多 1 人，就从 1 开始加，加到 55 是第 10 排。',
          variants: ['ceng']
        },
        {
          kind: 'move',
          name: '斜着数',
          tip: '菱形一排一排是 1、2、3……再变回 1，要加好多数；斜着看，每一斜行都一样多。',
          steps: [
            '顺着一条斜边数：每一斜行有几个。',
            '顺着另一条斜边数：一共几斜行。',
            '几个几连加：4 个 4 是 4 + 4 + 4 + 4 = 16。'
          ],
          pitfall: '中间空了一小块：先当成满的斜着数，再把空的那块也斜着数，减掉。',
          figHTML: ex.dia,
          variants: ['xie']
        },
        {
          kind: 'move',
          name: '先补再减',
          tip: '中间空了一块，先当成满的算，再减去空的；一圈方框四条边一样长，四个角算了两次要减掉。',
          steps: [
            '空心的图形：先补满，算整块（每行几个、几行）。',
            '再算空出来的那块，减掉。',
            '一圈方框：每边几个 × 4 条边连加，再减 4 个角。'
          ],
          pitfall: '方框每边 5 个，不是 5 + 5 + 5 + 5 = 20，四个角每个都数了两次，应该是 20 − 4 = 16。',
          figHTML: ex.kuang,
          variants: ['bu']
        },
        {
          kind: 'pick',
          rows: [
            ['一排比一排多（少）几个', '分层数', ['ceng']],
            ['摆成菱形，斜着看每行一样多', '斜着数', ['xie']],
            ['中间空了一块、一圈方框', '先补再减', ['bu']]
          ]
        },
        { kind: 'chant', chant: '圆点多了别乱数，先看图形怎么排；一层一层列加法，菱形斜着几个几；中间空了补再减，方框四角别多算。' }
      ]
    },
    variants: [
      { id: 'ceng', setting: 'vDzCeng', label: '分层数', idea: '一排一排写出个数，找出每排多几个，列加法；首尾配对凑整再加。', gen: retry(genCeng) },
      { id: 'xie', setting: 'vDzXie', label: '菱形斜着数', idea: '菱形斜着看每一斜行一样多：每斜行几个、几斜行，就是几个几连加；中间空了再减。', gen: retry(genXie) },
      { id: 'bu', setting: 'vDzBu', label: '先补再减', idea: '空心的先补满再减空的；方框每边几个连加 4 次，再减 4 个角。', gen: retry(genBu) }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '巧数点阵练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    }
  }

  TOPIC._test = { slant: slant, rowPts: rowPts, grid: grid }
  root.SumSum.aoshu.topics.dianzhen = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
