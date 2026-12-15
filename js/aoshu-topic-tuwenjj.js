/**
 * 知识点「图文代换（进阶）」（一年级下 06，进阶课，对照学而思大白本一年级第 4 讲后半 2、10、12、14；拆题笔记 docs/xes-2ji/06-图文代换进阶.md）。
 * 普通课「图文代换」讲了：先算只有一种图形的、换成同一种、一长一短打包。这课只讲它没讲的。method，三招：
 *   第一招 加减乘除一起看：× 就是几个几相加，一个数 ÷ 它自己得 1、减它自己得 0；
 *         ■ + ■、■ − ■、■ × ■、■ ÷ ■ 四个得数加起来是几 —— 先把 0 和 1 拿掉，再试（si）。入门档只出加减。
 *   第二招 汉字代数先定范围：1～9 里三个不同的数加起来是 6，只能是 1、2、3；再求最小 / 最大的数，高位放能放的最小 / 最大（zi）。
 *   第三招 表格行列和：先找只有一种图形的行或列，算出来代进别的行列，一条一条推（biao）。
 * 难度照大白本（站长定：该学就学）。答案全部穷举：si 试 1～20；zi 枚举 1～9 不同数字的所有填法取最小 / 最大；
 * biao 枚举 0～9 不同数字，只有一组解，还要能「一条只剩一种图形」一步步推出。
 * key 带全部参数，tools/check-aoshu-gen.js 的 checkTuwenjj 另写一套重算。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var SHAPES = ['△', '□', '○', '☆']

  function retry(f, n) {
    return function (s) {
      for (var i = 0; i < (n || 200); i++) { var x = f(s); if (x) return x }
      return null
    }
  }

  /* ================= ① 加减乘除一起看 ================= */
  function genSi(s) {
    var d = s.difficulty || 'L1'
    var sh = U.pick(['■', '▲', '●'])
    var sol = [], stem, ans, key
    if (d === 'L1') {
      /* 只出加减：■ + ■ 和 ■ − ■ 的得数加起来 */
      var x = R(3, 15)
      var S = 2 * x
      var extra = U.rand() < 0.5 ? R(2, 9) : 0
      stem = '把 ' + sh + ' + ' + sh + ' 和 ' + sh + ' − ' + sh + ' 两个得数' + (extra ? '，再加上 ' + extra + '，' : '') + '加起来是 ' + (S + extra) + '。' + sh + ' 是几？'
      sol.push({ tag: '想一想', text: sh + ' − ' + sh + '：一个数减它自己，得 0。' })
      sol.push({ tag: '算一算', text: (extra ? '去掉 ' + extra + '：' + (S + extra) + ' − ' + extra + ' = ' + S + '，' : '') + sh + ' + ' + sh + ' = ' + S + '，两个一样的数是 ' + S + '，' + sh + ' = ' + x + '。' })
      sol.push({ tag: '验一验', text: x + ' + ' + x + ' = ' + S + '，' + x + ' − ' + x + ' = 0，' + S + ' + 0' + (extra ? ' + ' + extra : '') + ' = ' + (S + extra) + '。' })
      ans = x
      key = 'si:as:' + (S + extra) + ':' + extra
    } else {
      var form = d === 'L2' ? U.pick(['mul', 'four']) : U.pick(['four', 'four', 'mulsum'])
      if (form === 'mul') {
        var k = R(2, 4), y = R(2, 9), b = R(2, 15)
        var sh2 = sh === '■' ? '▲' : '■'
        stem = sh + ' × ' + k + ' = ' + k * y + '；' + sh + ' + ' + sh2 + ' = ' + (y + b) + '。' + sh2 + ' 是几？'
        sol.push({ tag: '想一想', text: sh + ' × ' + k + ' 就是 ' + k + ' 个 ' + sh + ' 相加：' + Array(k + 1).join(sh + ' + ').replace(/ \+ $/, '') + ' = ' + k * y + '。' })
        sol.push({ tag: '算一算', text: k + ' 个一样的数是 ' + k * y + '：' + Array(k + 1).join(y + ' + ').replace(/ \+ $/, '') + ' = ' + k * y + '，' + sh + ' = ' + y + '。' })
        sol.push({ tag: '代进去', text: sh2 + ' = ' + (y + b) + ' − ' + y + ' = ' + b + '。' })
        ans = b
        key = 'si:mul:' + k + ':' + k * y + ':' + (y + b)
      } else if (form === 'four') {
        var z = R(2, d === 'L2' ? 6 : 9)
        var S4 = 2 * z + 0 + z * z + 1
        stem = '把 ' + sh + ' + ' + sh + '、' + sh + ' − ' + sh + '、' + sh + ' × ' + sh + '、' + sh + ' ÷ ' + sh + ' 四个得数加起来，是 ' + S4 + '。' + sh + ' 是几？'
        sol.push({ tag: '想一想', text: sh + ' − ' + sh + ' = 0（减它自己），' + sh + ' ÷ ' + sh + ' = 1（' + sh + ' 个东西每份 ' + sh + ' 个，只能分 1 份）。' })
        sol.push({ tag: '去掉', text: S4 + ' − 0 − 1 = ' + (S4 - 1) + '，所以 ' + sh + ' + ' + sh + ' 加上 ' + sh + ' × ' + sh + ' 是 ' + (S4 - 1) + '。' })
        var tries = []
        for (var t = Math.max(1, z - 2); t <= z; t++) tries.push(t + ' + ' + t + ' + ' + t + ' × ' + t + ' = ' + (2 * t + t * t))
        sol.push({ tag: '试一试', text: '从小往大试：' + tries.join('；') + '，正好。' })
        sol.push({ tag: '验一验', text: (2 * z) + ' + 0 + ' + (z * z) + ' + 1 = ' + S4 + '。' })
        ans = z
        key = 'si:four:' + S4
      } else {
        /* ▲ × ▲ = ▲ + ▲ + ▲ + ▲ 这类：几个 ▲ 相加和 ▲ × ▲ 一样 */
        var w = R(3, 9)
        var c = R(2, 20)
        var sh3 = sh === '■' ? '▲' : '■'
        stem = sh + ' × ' + sh + ' = ' + Array(w + 1).join(sh + ' + ').replace(/ \+ $/, '') + '；' + sh3 + ' − ' + sh + ' = ' + c + '。' + sh3 + ' 是几？'
        sol.push({ tag: '想一想', text: sh + ' × ' + sh + ' 就是 ' + sh + ' 个 ' + sh + ' 相加；右边是 ' + w + ' 个 ' + sh + ' 相加。个数一样，' + sh + ' = ' + w + '。' })
        sol.push({ tag: '验一验', text: w + ' × ' + w + ' = ' + w * w + '，' + w + ' 个 ' + w + ' 相加也是 ' + w * w + '。' })
        sol.push({ tag: '代进去', text: sh3 + ' = ' + c + ' + ' + w + ' = ' + (c + w) + '。' })
        ans = c + w
        key = 'si:sq:' + w + ':' + c
      }
    }
    sol.push({ tag: '答', text: '答案是 ' + ans })
    return {
      topic: 'tuwenjj', variant: 'si', stem: stem,
      answer: ans, unit: '', ansLabel: '答：', ansSuffix: '', ansFields: ['答'],
      solution: sol, key: key
    }
  }

  /* ================= ② 汉字代数先定范围 ================= */
  var WORDS = [['学', '而', '思', '真', '棒'], ['天', '天', '向', '上', '好'], ['我', '爱', '数', '学', '好'], ['春', '夏', '秋', '冬', '雪'], ['红', '黄', '蓝', '绿', '紫']]
  function genZi(s) {
    var d = s.difficulty || 'L1'
    var ws = U.pick(WORDS.filter(function (w) { return new Set(w).size === 5 }))
    var low = U.rand() < (d === 'L1' ? 0.7 : 0.5)
    var s1 = low ? 6 : 24 /* 1、2、3 或 7、8、9 */
    var s2 = R(d === 'L1' ? 9 : 7, 13)
    var a = ws.slice(0, 3), b = ws.slice(3)
    var wantMax = U.rand() < 0.5
    var pat = d === 'L1' ? [a[R(0, 2)], b[R(0, 1)]] : [a[R(0, 2)], b[0], b[1]]
    if (d === 'L1' && U.rand() < 0.5) pat = [b[R(0, 1)], a[R(0, 2)]]
    if (d === 'L3' && U.rand() < 0.5) pat = [b[R(0, 1)], a[0], a[1]]
    /* 枚举 */
    var best = null, cnt = 0
    var digits = [1, 2, 3, 4, 5, 6, 7, 8, 9]
    function rec(i, used, v) {
      if (i === 5) {
        if (v[0] + v[1] + v[2] !== s1 || v[0] + v[1] + v[2] + v[3] + v[4] !== s1 + s2) return
        cnt++
        var m = {}
        ws.forEach(function (c, j) { m[c] = v[j] })
        var n = +pat.map(function (c) { return m[c] }).join('')
        if (best === null || (wantMax ? n > best.n : n < best.n)) best = { n: n, m: m }
        return
      }
      if (i === 3 && v[0] + v[1] + v[2] !== s1) return
      digits.forEach(function (x) { if (!used[x]) { used[x] = 1; rec(i + 1, used, v.concat(x)); used[x] = 0 } })
    }
    rec(0, {}, [])
    if (!best || cnt < 2) return null
    var set1 = low ? '1、2、3' : '7、8、9'
    var pairs = []
    var E = low ? [1, 2, 3] : [7, 8, 9]
    for (var p = 1; p <= 9; p++) { var q = s2 - p; if (q > p && q <= 9 && E.indexOf(p) < 0 && E.indexOf(q) < 0) pairs.push(p + ' 和 ' + q) }
    if (!pairs.length) return null
    var name = pat.join('')
    var stem = ws.join('、') + ' 五个字代表 1～9 里五个不同的数（相同的字代表相同的数）。' + a.join(' + ') + ' = ' + s1 + '；' + ws.join(' + ') + ' = ' + (s1 + s2) + '。「' + name + '」代表的' + (pat.length === 2 ? '两位数' : '三位数') + (wantMax ? '最大' : '最小') + '是几？'
    var sol = [
      { tag: '想一想', text: '1～9 里三个不同的数加起来是 ' + s1 + '，只能是 ' + set1 + '（' + (low ? '最小的三个 1 + 2 + 3 正好 6' : '最大的三个 7 + 8 + 9 正好 24') + '）：' + a.join('、') + ' 是 ' + set1 + '。' },
      { tag: '再想', text: '两式一减，' + b.join(' + ') + ' = ' + (s1 + s2) + ' − ' + s1 + ' = ' + s2 + '，剩下的数里能凑成 ' + s2 + ' 的有：' + pairs.join('、') + '。' },
      { tag: '比大小', text: (wantMax ? '要最大，' : '要最小，') + '高位先放能放的' + (wantMax ? '最大' : '最小') + '的数，一位一位定：' + pat.map(function (c) { return c + ' = ' + best.m[c] }).join('，') + '。' },
      { tag: '答', text: '「' + name + '」' + (wantMax ? '最大' : '最小') + '是 ' + best.n }
    ]
    return {
      topic: 'tuwenjj', variant: 'zi', stem: stem,
      answer: best.n, unit: '', ansLabel: '答：', ansSuffix: '', ansFields: ['「' + name + '」' + (wantMax ? '最大' : '最小') + '是'],
      solution: sol, key: 'zi:' + ws.join('') + ':' + s1 + ':' + s2 + ':' + name + ':' + (wantMax ? 'max' : 'min')
    }
  }

  /* ================= ③ 表格行列和 ================= */
  /* g[r][c] = 图形编号；rs、cs 行和、列和。按「一条线只剩一种不知道的图形」推 */
  function chain(g, n, k, rs, cs) {
    var known = {}, steps = []
    var lines = []
    for (var r = 0; r < n; r++) lines.push({ name: '第 ' + (r + 1) + ' 行', cells: g[r], sum: rs[r] })
    for (var c = 0; c < n; c++) lines.push({ name: '第 ' + (c + 1) + ' 列', cells: g.map(function (row) { return row[c] }), sum: cs[c] })
    var guard = 0
    while (Object.keys(known).length < k && guard++ < 20) {
      var found = false
      for (var i = 0; i < lines.length && !found; i++) {
        var L = lines[i]
        var unk = L.cells.filter(function (x) { return known[x] == null })
        var kinds = Array.from(new Set(unk))
        if (kinds.length !== 1) continue
        var sh = kinds[0], cnt = unk.length
        var kv = L.cells.filter(function (x) { return known[x] != null }).reduce(function (s2, x) { return s2 + known[x] }, 0)
        var rest = L.sum - kv
        if (rest < 0 || rest % cnt) return null
        known[sh] = rest / cnt
        steps.push(L.name + '：' + (kv ? '算出来的那几格共 ' + kv + '，' + cnt + ' 个 ' + SHAPES[sh] + ' 是 ' + L.sum + ' − ' + kv + ' = ' + rest : cnt + ' 个 ' + SHAPES[sh] + ' 是 ' + L.sum) + '，' + SHAPES[sh] + ' = ' + known[sh] + '。')
        found = true
      }
      if (!found) return null
    }
    return { known: known, steps: steps }
  }
  function gridSVG(g, rs, cs) {
    var n = g.length, C = 30
    var W = (n + 1) * C + 10, H = (n + 1) * C + 4
    var o = ['<svg class="fig-twb" viewBox="0 0 ' + W + ' ' + H + '" width="' + Math.round(W * 1.6) + '" height="' + Math.round(H * 1.6) + '">']
    cs.forEach(function (v, c) { o.push('<text x="' + (c * C + C / 2) + '" y="' + (C - 8) + '" font-size="15" text-anchor="middle">' + v + '</text>') })
    g.forEach(function (row, r) {
      row.forEach(function (x, c) {
        o.push('<rect x="' + (c * C) + '" y="' + ((r + 1) * C) + '" width="' + C + '" height="' + C + '" fill="none" stroke="#000" stroke-width="1"/>')
        o.push('<text x="' + (c * C + C / 2) + '" y="' + ((r + 1) * C + C / 2 + 7) + '" font-size="20" text-anchor="middle">' + SHAPES[x] + '</text>')
      })
      o.push('<text x="' + (n * C + 6) + '" y="' + ((r + 1) * C + C / 2 + 5) + '" font-size="15">' + rs[r] + '</text>')
    })
    o.push('</svg>')
    return o.join('')
  }
  function genBiao(s) {
    var d = s.difficulty || 'L1'
    var n = d === 'L1' ? 2 : d === 'L2' ? 3 : 4
    var k = n
    var vals = U.shuffled([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, k)
    if (d === 'L1' && vals.indexOf(0) === 0) return null
    var g = []
    for (var r = 0; r < n; r++) { var row = []; for (var c = 0; c < n; c++) row.push(R(0, k - 1)); g.push(row) }
    /* 每种图形都要出现 */
    var flat = [].concat.apply([], g)
    for (var t = 0; t < k; t++) if (flat.indexOf(t) < 0) return null
    var rs = g.map(function (row) { return row.reduce(function (s2, x) { return s2 + vals[x] }, 0) })
    var cs = []
    for (var c2 = 0; c2 < n; c2++) cs.push(g.reduce(function (s2, row) { return s2 + vals[row[c2]] }, 0))
    /* 只有一组解（0～9 不同数字） */
    var sols = 0
    function rec(i, used, v) {
      if (sols > 1) return
      if (i === k) {
        for (var a = 0; a < n; a++) if (g[a].reduce(function (s2, x) { return s2 + v[x] }, 0) !== rs[a]) return
        for (var b = 0; b < n; b++) if (g.reduce(function (s2, row) { return s2 + v[row[b]] }, 0) !== cs[b]) return
        sols++
        return
      }
      for (var x = 0; x <= 9; x++) if (!used[x]) { used[x] = 1; rec(i + 1, used, v.concat(x)); used[x] = 0 }
    }
    rec(0, {}, [])
    if (sols !== 1) return null
    var ch = chain(g, n, k, rs, cs)
    if (!ch) return null
    if (ch.steps.length < k) return null
    var order = U.shuffled(SHAPES.slice(0, k).map(function (x, i) { return i }))
    if (d === 'L1') order = [0, 1]
    if (vals[order[0]] === 0) return null
    var num = +order.map(function (i) { return vals[i] }).join('')
    var names = order.map(function (i) { return SHAPES[i] }).join('')
    var stem = '表格里 ' + SHAPES.slice(0, k).join(' ') + ' 各代表 0～9 中一个不同的数，外面的数是这一行（右边）或这一列（上面）的和。' + names + ' 组成的' + (k === 2 ? '两' : k === 3 ? '三' : '四') + '位数是几？'
    var sol = [{ tag: '想一想', text: '先找只有一种图形（或只剩一种不知道）的行和列，算出来，再代进别的行列。' }]
    ch.steps.forEach(function (t, i) { sol.push({ tag: i ? '再推' : '先算', text: t }) })
    sol.push({ tag: '验一验', text: '把每个图形的数代回去，每行每列的和都对。' })
    sol.push({ tag: '答', text: names + ' 组成 ' + num })
    return {
      topic: 'tuwenjj', variant: 'biao', stem: stem,
      stemHTML: stem + '<div>' + gridSVG(g, rs, cs) + '</div>',
      answer: num, unit: '', ansLabel: '答：', ansSuffix: '', ansFields: [names + ' 是'],
      solution: sol, key: 'biao:' + g.map(function (row) { return row.join('') }).join('/') + ':' + rs.join(',') + ':' + cs.join(',') + ':' + order.join('')
    }
  }

  var FIGG = gridSVG([[0, 0, 0], [0, 1, 1], [2, 1, 2]], [6, 8, 11], [8, 8, 9]).replace('class="fig-twb"', 'class="fig-twb" style="height:24mm;width:auto"')
  var TOPIC = {
    id: 'tuwenjj',
    no: '06',
    stage: 'L1B',
    name: '图文代换（进阶）',
    lesson: {
      v2: true,
      type: 'method',
      think: { q: '学、而、思、真、棒代表 1～9 里五个不同的数。学 + 而 + 思 = 6；学 + 而 + 思 + 真 + 棒 = 16。「学真棒」最小是几？', a: '146。学、而、思是 1、2、3，真 + 棒 = 10，剩下的数里 4 + 6、… 能凑 10。百位放最小的 1，十位放能放的最小 4（棒就是 6），得 146。' },
      title: '图文代换（进阶）· 方法讲解',
      goal: '「图文代换」那一课学过先算、换、打包。今天图形算式里有了 × ÷，汉字代表不同的数还要求最小最大，表格里一行一列都有和 —— 先找能定下来的，再一步步推。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '■ × 3 = 18，■ 是几？× 3 就是 3 个 ■ 相加：■ + ■ + ■ = 18，■ = 6。',
            '会了 × ÷，图形算式又能多算好几种。'
          ]
        },
        {
          kind: 'know',
          heading: '先认识',
          cards: [
            { title: '× 就是几个几相加', text: '3 × 4 就是 3 个 4 相加：4 + 4 + 4 = 12；■ × ■ 就是 ■ 个 ■ 相加。' },
            { title: '自己减自己、自己除自己', text: '一个数减它自己得 0；一个数除以它自己得 1（6 个苹果每人 6 个，只够分 1 人）。' }
          ]
        },
        {
          kind: 'move',
          name: '加减乘除一起看',
          tip: '一串得数加起来求 ■：先把能直接写出的拿掉（■ − ■ = 0，■ ÷ ■ = 1），剩下的再从小往大试。',
          steps: [
            '× 几就是几个它相加，先变成加法。',
            '■ − ■ 是 0，■ ÷ ■ 是 1，先从总数里去掉。',
            '剩下 ■ + ■ + ■ × ■，从小往大试，试到正好。'
          ],
          pitfall: '■ ÷ ■ 不是 0，是 1：■ 个东西每份 ■ 个，正好分 1 份。',
          variants: ['si']
        },
        {
          kind: 'move',
          name: '汉字代数先定范围',
          tip: '几个字代表 1～9 里不同的数：三个数加起来是 6 只能是 1、2、3，是 24 只能是 7、8、9。范围定了，再求最小最大。',
          steps: [
            '先找能定下来的：最小的三个 1 + 2 + 3 = 6，最大的三个 7 + 8 + 9 = 24。',
            '两条式子一减，剩下两个字的和就出来了，列出能凑的几对。',
            '要最小：高位先放能放的最小的数；要最大：高位先放最大的，一位一位定。'
          ],
          pitfall: '同一对数只能一个当十位、一个当个位，换过来就是另一个数，别把用过的数再用一次。',
          variants: ['zi']
        },
        {
          kind: 'move',
          name: '表格行列和',
          tip: '每一行、每一列都有和：先找只有一种图形的行或列，算出它，再代进别的行列。',
          steps: [
            '找一行（或一列）只有一种图形：几个它是这个和，算出它。',
            '把算出来的代进别的行列，看哪一条只剩一种不知道的图形。',
            '一条一条推下去，全算出来后按要求排成几位数。'
          ],
          pitfall: '外面的数是这一行（或一列）所有格子加起来，同一个图形在一行里出现几次就加几次。',
          figHTML: FIGG,
          variants: ['biao']
        },
        {
          kind: 'pick',
          rows: [
            ['图形算式里有 × ÷', '加减乘除一起看', ['si']],
            ['汉字代表 1～9 里不同的数，问最小 / 最大', '汉字代数先定范围', ['zi']],
            ['表格每行每列有和', '表格行列和', ['biao']]
          ]
        },
        { kind: 'chant', chant: '乘是几个几相加，自己减自己是零、除自己是一；三个数和是六，只能一二三；表格先找一种图，一行一列往下推。' }
      ]
    },
    variants: [
      { id: 'si', setting: 'vTjSi', label: '加减乘除一起看', idea: '× 就是几个几相加；■ − ■ = 0、■ ÷ ■ = 1 先拿掉，剩下的从小往大试。', gen: retry(genSi) },
      { id: 'zi', setting: 'vTjZi', label: '汉字代数求最小最大', idea: '三个不同的数和是 6 只能是 1、2、3（24 只能是 7、8、9），再算剩下两字的和，高位先放能放的最小或最大。', gen: retry(genZi) },
      { id: 'biao', setting: 'vTjBiao', label: '表格行列和', idea: '先找只有一种图形的行或列算出它，代进别的行列，一条只剩一种图形就能算，一步步推完。', gen: retry(genBiao, 400) }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '图文代换（进阶）练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    }
  }

  TOPIC._test = { chain: chain, gridSVG: gridSVG }
  root.SumSum.aoshu.topics.tuwenjj = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
