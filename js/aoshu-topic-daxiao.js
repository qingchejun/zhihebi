/**
 * 知识点「01 数的大小比较」：比数、比算式，重点是「不用算的巧比」。
 * 变式：①两数比大小 ②挑出符合要求的数（大于 / 小于 / 不大于 / 不小于，对照学而思 1 级第 8 讲）
 *       ③一串数从大到小排 ④先算再比（算式和数；挑战档还有算式和算式）⑤巧比（两边有相同部分，盖住只比不同的）。
 *       ③和挑战档的「算式和算式」是 2026-12-23 补的（第 8 讲练 17、练 6），视频里没有。
 * 讲解页 2026-12-06 升级成新版（lesson.v2，method 三招：比两个数 → 比算式 → 巧比），配讲解视频。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util

  var LEN_NAME = { 1: '一位数', 2: '两位数', 3: '三位数' }

  function symOf(x, y) {
    return x > y ? '>' : x < y ? '<' : '='
  }

  function flip(sym) {
    return sym === '>' ? '<' : sym === '<' ? '>' : '='
  }

  /* 两个数怎么比的说理文字（只用题面给出的数，不引用答案之外的信息） */
  function compareText(a, b) {
    if (a === b) return a + ' 和 ' + b + ' 每一位都相同，一样大。'
    var big = Math.max(a, b)
    var small = Math.min(a, b)
    var lb = String(big).length
    var ls = String(small).length
    if (lb !== ls) {
      return big + ' 是' + LEN_NAME[lb] + '，' + small + ' 是' + LEN_NAME[ls] + '——位数多的大，所以 ' + big + ' 大。'
    }
    if (lb === 1) return '都是一位数，直接比：' + big + ' 比 ' + small + ' 大。'
    var tb = Math.floor(big / 10)
    var ts = Math.floor(small / 10)
    if (tb !== ts) {
      return '都是两位数，先比十位：' + big + ' 的十位是 ' + tb + '，' + small + ' 的十位是 ' + ts + '，' + tb + ' 大，所以 ' + big + ' 大。'
    }
    return '十位一样（都是 ' + tb + '），再比个位：' + big % 10 + ' 比 ' + small % 10 + ' 大，所以 ' + big + ' 大。'
  }

  /* 变式①两数比大小 */
  function genNum(s) {
    var cap = U.diff(s).numMax
    /* 不出「20 ○ 10」这种一眼看穿的：两个数要么挨得近，要么数字相同只是位置不同（12 和 21、7 和 17） */
    var a = U.randInt(10, cap)
    var b
    var r = U.rand()
    var swap = (a % 10) * 10 + Math.floor(a / 10)
    if (r < 0.15) b = a
    else if (r < 0.45 && a % 10 !== 0) b = swap <= cap && swap !== a ? swap : a % 10
    else b = a + U.pick([-3, -2, -1, 1, 2, 3])
    if (b < 1 || b > cap) return null
    if (U.rand() < 0.5) {
      var t = a
      a = b
      b = t
    }
    var sym = symOf(a, b)
    var check =
      sym === '='
        ? '两个数一模一样，怎么比都一样大 ✓'
        : '换个方向再比一遍：' + b + ' ○ ' + a + ' 该填「' + flip(sym) + '」，方向一换符号正好相反 ✓'
    return {
      topic: 'daxiao',
      variant: 'num',
      stem: '在 ○ 里填上「>」「<」或「=」：' + a + ' ○ ' + b,
      answer: sym,
      unit: '',
      ansLabel: '答：○ 里填',
      ansSuffix: '。',
      workLabel: '比一比',
      solution: [
        { tag: '想一想', text: '比大小先看位数，位数多的大；位数一样，就从十位比起，十位一样再比个位。' },
        { tag: '比一比', text: compareText(a, b) },
        { tag: '验一验', text: check },
        { tag: '答', text: a + ' ' + sym + ' ' + b + '，○ 里填「' + sym + '」。' }
      ],
      key: 'num:' + a + ',' + b
    }
  }


  /* 变式②挑一挑：从一串数里挑出符合要求的（对照学而思第 8 讲好方法 3、4）
     不大于 = 小于或等于，不小于 = 大于或等于：这两种一定把 N 自己放进去（考「等于也算」）；
     大于 / 小于有时也放 N 进去当陷阱（N 自己不算）。还放一个和 N 数字相同、位置颠倒的数（26 和 62）。 */
  var PICK_RULE = {
    lt: { word: '小于', ok: function (x, n) { return x < n } },
    gt: { word: '大于', ok: function (x, n) { return x > n } },
    le: { word: '不大于', ok: function (x, n) { return x <= n }, mean: '不大于就是「小于或等于」' },
    ge: { word: '不小于', ok: function (x, n) { return x >= n }, mean: '不小于就是「大于或等于」' }
  }
  function pickRuleOk(rule, x, n) { return PICK_RULE[rule].ok(x, n) }
  function genPick(s) {
    var cap = U.diff(s).numMax
    var top = s.difficulty === 'L3' ? 120 : cap /* 挑战档放几个三位数（100～120），练「位数多的大」 */
    var rule = U.pick(['lt', 'gt', 'le', 'ge', 'le', 'ge'])
    var n = U.randInt(Math.max(6, Math.round(top * 0.3)), Math.round(top * 0.75))
    var size = s.difficulty === 'L1' ? 6 : 7
    var list = []
    function add(x) { if (x >= 1 && x <= top && list.indexOf(x) < 0) list.push(x) }
    if (rule === 'le' || rule === 'ge' || U.rand() < 0.4) add(n)
    var sw = (n % 10) * 10 + Math.floor(n / 10)
    if (n >= 10 && n % 10 !== 0 && sw !== n) add(sw)
    add(n + U.pick([-1, 1]))
    var guard = 0
    while (list.length < size && guard++ < 50) add(U.randInt(1, top))
    if (list.length < size) return null
    for (var i = list.length - 1; i > 0; i--) { var j = U.randInt(0, i); var t = list[i]; list[i] = list[j]; list[j] = t }
    var hit = list.filter(function (x) { return pickRuleOk(rule, x, n) })
    if (hit.length < 2 || hit.length > size - 2) return null
    var R = PICK_RULE[rule]
    var miss = list.filter(function (x) { return !pickRuleOk(rule, x, n) })
    var trap = list.indexOf(n) >= 0
      ? (rule === 'le' || rule === 'ge' ? n + ' 和 ' + n + ' 一样大，' + R.word + ' ' + n + ' 包括等于，' + n + ' 要挑。' : n + ' 和 ' + n + ' 一样大，不' + (rule === 'lt' ? '小于' : '大于') + ' ' + n + '，' + n + ' 不挑。')
      : ''
    return {
      topic: 'daxiao',
      variant: 'pick',
      stem: '从下面的数里挑出' + R.word + ' ' + n + ' 的数，有几个写几个：' + list.join('，'),
      answer: hit.join('、'),
      unit: '',
      ansLabel: '答：',
      ansSuffix: '。',
      workLabel: '比一比',
      solution: [
        { tag: '想一想', text: (R.mean ? R.mean + '。' : '') + '一个一个拿去和 ' + n + ' 比，比完一个划一个，不漏也不重。' },
        { tag: '小心陷阱', text: trap || ('位数不一样的先看位数' + (top >= 100 ? '：三位数比两位数大。' : '。')) },
        { tag: '比一比', text: '挑出来的：' + hit.join('、') + '；不挑的：' + miss.join('、') + '。' },
        { tag: '验一验', text: '挑出 ' + hit.length + ' 个，没挑 ' + miss.length + ' 个，一共 ' + list.length + ' 个，一个不漏 ✓' },
        { tag: '答', text: R.word + ' ' + n + ' 的数有：' + hit.join('、') + '。' }
      ],
      key: 'pick:' + rule + ':' + n + ':' + list.slice().sort(function (a, b) { return a - b }).join(',')
    }
  }

  /* 变式③排一排：一串数从大到小排（第 8 讲练 17）。放一对数字颠倒的数（26 和 62）、一对只差 1、2 的数，挑战档混进三位数 */
  function genPai(s) {
    var L = s.difficulty || 'L1'
    var cap = U.diff(s).numMax
    var top = L === 'L3' ? 120 : cap
    var size = L === 'L1' ? 4 : L === 'L2' ? 5 : 6
    var list = []
    function add(x) { if (x >= 1 && x <= top && list.length < size && list.indexOf(x) < 0) list.push(x) }
    var a = U.randInt(11, cap)
    var sw = (a % 10) * 10 + Math.floor(a / 10)
    add(a)
    if (a % 10 !== 0 && sw !== a) add(sw <= cap ? sw : a % 10)
    add(a + U.pick([-2, -1, 1, 2]))
    if (L === 'L3') add(U.randInt(100, 120))
    var guard = 0
    while (list.length < size && guard++ < 60) add(U.randInt(L === 'L1' ? 3 : 5, top))
    if (list.length < size) return null
    list = U.shuffled(list)
    var sorted = list.slice().sort(function (x, y) { return y - x })
    if (list.join() === sorted.join() || list.join() === sorted.slice().reverse().join()) return null
    var groups = [3, 2, 1].map(function (n) { return { n: n, xs: sorted.filter(function (x) { return String(x).length === n }) } }).filter(function (g) { return g.xs.length })
    /* 挨着的两个里最容易排反的：十位一样，要看个位的那一对 */
    var close = null
    for (var i = 0; i + 1 < sorted.length && !close; i++) if (sorted[i] < 100 && sorted[i + 1] >= 10 && Math.floor(sorted[i] / 10) === Math.floor(sorted[i + 1] / 10)) close = [sorted[i], sorted[i + 1]]
    var sol = [
      { tag: '想一想', text: '先看位数，位数多的排前面' + (groups.length > 1 ? '：' + groups.map(function (g) { return LEN_NAME[g.n] + '有 ' + g.xs.length + ' 个' }).join('，') : '；这里都是' + LEN_NAME[groups[0].n]) + '。位数一样的，从最高位比起。' },
      { tag: '排一排', text: '每次从剩下的数里挑最大的，写下来，在题里划掉：' + sorted.join('，') + '。' }
    ]
    if (close) sol.push({ tag: '小心陷阱', text: close[0] + ' 和 ' + close[1] + ' 的十位一样，要比个位，' + close[0] + ' 排前面。' })
    sol.push({ tag: '验一验', text: '题里 ' + size + ' 个数，排好也是 ' + size + ' 个，一个不漏 ✓' })
    sol.push({ tag: '答', text: sorted.join(' > ') + '。' })
    return {
      topic: 'daxiao',
      variant: 'pai',
      stem: '把下面的数从大到小排一排：' + list.join('，'),
      answer: sorted.join(' > '),
      unit: '',
      ansLabel: '答：',
      ansSuffix: '',
      ansSlots: size,
      workLabel: '排一排',
      solution: sol,
      key: 'pai:' + sorted.join(',')
    }
  }

  /* 变式④挑战档：两边都是算式，没有相同的数，都要先算（第 8 讲练 6：4 + 6 ○ 5 + 2） */
  function oneExpr(cap) {
    var plus = U.rand() < 0.5
    var x = plus ? U.randInt(5, cap - 5) : U.randInt(12, cap)
    var y = plus ? U.randInt(3, cap - x) : U.randInt(3, x - 3)
    return { t: x + (plus ? ' + ' : ' − ') + y, v: plus ? x + y : x - y, x: x, y: y, plus: plus }
  }
  function genExprTwo(cap) {
    var a = oneExpr(cap), b = null
    for (var i = 0; i < 400; i++) {
      var c = oneExpr(cap)
      if (Math.abs(c.v - a.v) <= 2 && c.x !== a.x && c.y !== a.y && c.x !== a.y && c.y !== a.x) { b = c; break }
    }
    if (!b || (a.v === b.v && U.rand() < 0.6)) return null
    var sym = symOf(a.v, b.v)
    /* 只看第一个数会比反的，点出来 */
    var wrong = a.x !== b.x && symOf(a.x, b.x) !== sym
    return {
      topic: 'daxiao',
      variant: 'expr',
      theme: 'two',
      stem: '在 ○ 里填上「>」「<」或「=」：' + a.t + ' ○ ' + b.t,
      answer: sym,
      unit: '',
      ansLabel: '答：○ 里填',
      ansSuffix: '。',
      workLabel: '比一比',
      solution: [
        { tag: '想一想', text: '两边都是算式，也没有相同的数可以盖住：两边都先算出来，再比两个得数。' },
        { tag: '第 1 步', text: '左边：' + a.t + ' = ' + a.v + '。' },
        { tag: '第 2 步', text: '右边：' + b.t + ' = ' + b.v + '。' },
        { tag: '比一比', text: (sym === '=' ? a.v + ' 和 ' + b.v + ' 正好相等。' : a.v + ' ' + sym + ' ' + b.v + '。') + (wrong ? '（别拿 ' + a.x + ' 和 ' + b.x + ' 直接比。）' : '') },
        { tag: '答', text: a.t + ' ' + sym + ' ' + b.t + '，○ 里填「' + sym + '」。' }
      ],
      key: 'expr2:' + a.t.replace(/ /g, '') + ':' + b.t.replace(/ /g, '')
    }
  }

  /* 变式④先算再比：一边是算式，先算左边再比 */
  function genExpr(s) {
    var cap = U.diff(s).numMax
    if (s.difficulty === 'L3' && U.rand() < 0.5) {
      for (var t = 0; t < 30; t++) { var two = genExprTwo(cap); if (two) return two }
    }
    var plus = U.rand() < 0.5
    var x, y, left
    if (plus) {
      x = U.randInt(1, cap - 1)
      y = U.randInt(1, cap - x)
      left = x + y
    } else {
      x = U.randInt(2, cap)
      y = U.randInt(1, x - 1)
      left = x - y
    }
    var r
    if (U.rand() < 0.15) {
      r = left
    } else {
      var delta = U.randInt(1, 2) // 差得多了不用算也能看出来
      r = U.rand() < 0.5 ? left + delta : left - delta
      if (r < 1) r = left + delta
      if (r > cap) r = left - delta
      if (r === left || r < 1) return null
    }
    var op = plus ? ' + ' : ' − '
    var expr = x + op + y
    var sym = symOf(left, r)
    var back = plus
      ? left + ' − ' + y + ' = ' + x + '，左边算得没错 ✓'
      : left + ' + ' + y + ' = ' + x + '，左边算得没错 ✓'
    return {
      topic: 'daxiao',
      variant: 'expr',
      stem: '在 ○ 里填上「>」「<」或「=」：' + expr + ' ○ ' + r,
      answer: sym,
      unit: '',
      ansLabel: '答：○ 里填',
      ansSuffix: '。',
      workLabel: '比一比',
      solution: [
        { tag: '想一想', text: '左边是算式，先把左边算出来，再和右边的数比。' },
        { tag: '第 1 步', text: '先算左边：' + expr + ' = ' + left + '。' },
        { tag: '比一比', text: sym === '=' ? left + ' 和 ' + r + ' 正好相等。' : left + ' ' + sym + ' ' + r + '。' },
        { tag: '验一验', text: back },
        { tag: '答', text: expr + ' ' + sym + ' ' + r + '，○ 里填「' + sym + '」。' }
      ],
      key: 'expr:' + (plus ? '+' : '-') + ':' + x + ',' + y + ',' + r
    }
  }

  /* 变式⑤巧比：两边只有一个数不同，盖住相同的部分直接比 */
  function genSmart(s) {
    var cap = U.diff(s).numMax
    var shape = U.pick(['add', 'sub1', 'sub2'])
    var c, p, q, exprL, exprR, left, right, think
    if (shape === 'add') {
      c = U.randInt(2, cap - 9)
      p = U.randInt(1, 9)
      q = U.randInt(1, 9)
      if (p === q) return null
      exprL = c + ' + ' + p
      exprR = c + ' + ' + q
      left = c + p
      right = c + q
      think =
        '两边都是 ' + c + ' 加一个数，' + c + ' 不用算；加得多的大：' +
        Math.max(p, q) + ' 比 ' + Math.min(p, q) + ' 大，所以' + (p > q ? '左边' : '右边') + '大。'
    } else if (shape === 'sub1') {
      c = U.randInt(10, cap)
      p = U.randInt(1, 9)
      q = U.randInt(1, 9)
      if (p === q) return null
      exprL = c + ' − ' + p
      exprR = c + ' − ' + q
      left = c - p
      right = c - q
      think =
        '两边都是从 ' + c + ' 里减，' + c + ' 不用算；减得多的剩得少：' +
        (p > q ? '左边减 ' + p + '，减得多，左边反而小。' : '右边减 ' + q + '，减得多，右边反而小。')
    } else {
      c = U.randInt(1, 9)
      p = U.randInt(c + 1, cap)
      q = U.randInt(c + 1, cap)
      if (p === q) return null
      exprL = p + ' − ' + c
      exprR = q + ' − ' + c
      left = p - c
      right = q - c
      think =
        '两边减的都是 ' + c + '，' + c + ' 不用算；被减的数谁大，剩下的就谁多：' +
        Math.max(p, q) + ' 比 ' + Math.min(p, q) + ' 大，所以' + (p > q ? '左边' : '右边') + '大。'
    }
    var sym = symOf(left, right)
    return {
      topic: 'daxiao',
      variant: 'smart',
      stem: '在 ○ 里填上「>」「<」或「=」：' + exprL + ' ○ ' + exprR,
      answer: sym,
      unit: '',
      ansLabel: '答：○ 里填',
      ansSuffix: '。',
      workLabel: '比一比',
      solution: [
        { tag: '想一想', text: '两边的算式里藏着一个相同的数，把它盖住，只比不同的那个数——不用算出来！' },
        { tag: '比一比', text: think },
        { tag: '验一验', text: '真算一遍：' + exprL + ' = ' + left + '，' + exprR + ' = ' + right + '，' + left + ' ' + sym + ' ' + right + ' ✓' },
        { tag: '答', text: exprL + ' ' + sym + ' ' + exprR + '，○ 里填「' + sym + '」。' }
      ],
      key: 'smart:' + shape + ':' + c + ',' + p + ',' + q
    }
  }


  /* ---------------- 讲解页的图（黑白内联 SVG） ---------------- */
  function svgOpen(w, h) { return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '">' }
  function t(x, y, s, size, o) {
    return '<text x="' + x + '" y="' + y + '" font-size="' + (size || 18) + '" text-anchor="middle"' + (o || '') + '>' + s + '</text>'
  }
  /* 数位格：从右往左对齐（个位对个位），mark = 要框起来先比的那一位（从右数 0 = 个位） */
  function digitRow(x0, y0, str, cols, mark) {
    var C = 28, o = []
    var pad = cols - str.length
    for (var i = 0; i < cols; i++) {
      var ch = i >= pad ? str[i - pad] : ''
      var x = x0 + i * C
      o.push('<rect x="' + x + '" y="' + y0 + '" width="' + C + '" height="' + C + '" fill="#fff" stroke="#000" stroke-width="1" ' + (ch ? '' : 'stroke-dasharray="3 2"') + '/>')
      if (ch) o.push(t(x + C / 2, y0 + 21, ch, 19))
    }
    if (mark != null) {
      var mx = x0 + (cols - 1 - mark) * C
      o.push('<rect x="' + (mx - 3) + '" y="' + (y0 - 3) + '" width="' + (C + 6) + '" height="' + (2 * C + 18) + '" fill="none" stroke="#000" stroke-width="2.2" rx="4"/>')
    }
    return o.join('')
  }
  var DX_HOOK = svgOpen(220, 50) + digitRow(10, 10, '99', 3) + t(118, 32, '○', 24) + digitRow(132, 10, '100', 3) + '</svg>'
  var DX_SIGN = svgOpen(220, 40) + t(40, 28, '8', 24) + t(80, 30, '&gt;', 28) + t(120, 28, '5', 24) + t(172, 28, '开口朝 8', 14) + '</svg>'
  /* 41 ○ 38：位数一样，个位对齐，从十位比起 */
  var DX_NUM = svgOpen(200, 96) +
    digitRow(20, 10, '41', 2, 1) + digitRow(20, 48, '38', 2) +
    t(140, 30, '十位 4 &gt; 3', 14) + t(140, 68, '所以 41 &gt; 38', 14) +
    '</svg>'
  var DX_EXPR = svgOpen(220, 70) +
    t(70, 26, '9 + 5 ○ 13', 19) + t(70, 60, '14 &gt; 13', 19) +
    '<line x1="70" y1="33" x2="70" y2="44" stroke="#000" stroke-width="1.4"/>' + t(170, 44, '先算左边', 14) +
    '</svg>'
  /* 37 + 8 ○ 37 + 5：每个记号单独定位，两个 37 上盖灰块 */
  var DX_SMART = (function () {
    var cover = function (x) { return '<rect x="' + (x - 17) + '" y="9" width="34" height="26" fill="#ddd" stroke="#000" stroke-width="1" stroke-dasharray="3 2"/>' + t(x, 28, '37', 18, ' fill="#888"') }
    return svgOpen(250, 62) +
      cover(30) + t(62, 28, '+', 19) + t(86, 28, '8', 19) + t(118, 29, '○', 22) +
      cover(152) + t(184, 28, '+', 19) + t(208, 28, '5', 19) +
      t(120, 56, '盖住 37，只比 8 和 5', 14) + '</svg>'
  })()

  var DAXIAO_LESSON_V2 = {
    v2: true,
    type: 'method',
    think: {
      q: '用 3、5、8 三张数字卡片，能摆出的最大两位数是几？最小两位数呢？',
      a: '最大：十位放最大的 8，个位放 5，是 85。最小：十位放最小的 3，个位放 5，是 35。'
    },
    title: '数的大小比较 · 方法讲解',
    goal: '会比两个数、会挑出比某个数大（小）的数、会把一串数排好队，算式也会比，有相同部分的不用算就能比。',
    sections: [
      {
        kind: 'hook',
        heading: '先想一想',
        paras: ['99 和 100，哪个大？99 里有两个 9，好像很大……', '可是 100 有三位，99 只有两位：数一数位数，一下就分出来了。'],
        figHTML: DX_HOOK
      },
      {
        kind: 'know',
        heading: '先认识',
        cards: [
          { title: '大于号、小于号', text: '「>」读大于，「<」读小于。开口那边朝大的数：大嘴巴吃大数。', figHTML: DX_SIGN },
          { title: '不大于、不小于', text: '不大于 60：小于 60 或等于 60，60 自己也算。不小于 60：大于 60 或等于 60。' }
        ]
      },
      {
        kind: 'move',
        name: '比两个数',
        tip: '先看位数，位数多的大；位数一样，从最高位比起。',
        steps: ['数一数两个数各有几位，位数多的大。', '位数一样，先比十位（三位数先比百位），大的那个数就大。', '这一位一样，再比下一位。', '一串数从大到小排：每次挑出最大的写下来、划掉，再从剩下的里挑。'],
        pitfall: '41 和 38：别看 8 比 1 大就说 38 大，先比十位，4 比 3 大，41 大。',
        figHTML: DX_NUM,
        variants: ['num', 'pick', 'pai']
      },
      {
        kind: 'move',
        name: '比算式',
        tip: '有算式的那边先算出来，再拿得数去比；两边都是算式，就两边都算。',
        steps: ['先把算式算出来。', '再用得数和另一边的数比。', '填符号：开口朝大的那边。'],
        pitfall: '9 + 5 ○ 13：别拿 9 去和 13 比，9 + 5 = 14，14 比 13 大。',
        figHTML: DX_EXPR,
        variants: ['expr']
      },
      {
        kind: 'move',
        name: '巧比',
        tip: '两边有相同的数，把它盖住，只比不同的，不用算。',
        steps: ['找两边相同的那个数，盖住。', '加法：加得多的大。', '减法：同一个数减，减得多的反而小；减去同一个数，被减数大的大。'],
        pitfall: '45 − 9 ○ 45 − 6：9 比 6 大，可减得多剩得少，左边小。',
        figHTML: DX_SMART,
        variants: ['smart']
      },
      {
        kind: 'pick',
        rows: [
          ['都是数（两个数、一串数）', '比两个数', ['num', 'pick', 'pai']],
          ['有算式，两边没有相同的数', '比算式', ['expr']],
          ['两边算式里有相同的数', '巧比', ['smart']]
        ]
      },
      { kind: 'chant', chant: '位数多的大，同位从头比；算式先算好，相同盖住比不同。' }
    ]
  }

  var DAXIAO = {
    id: 'daxiao',
    no: '01',
    stage: 'L1',
    name: '数的大小比较',
    lesson: DAXIAO_LESSON_V2,
    variants: [
      {
        id: 'num',
        setting: 'vDxNum',
        label: '两数比大小',
        lessonOk: function (q) { return q.answer !== '=' },
        idea: '先数位数，位数多的就大；位数一样就从最高位比起，这一位相同再比下一位，每一位都相同就一样大。',
        gen: genNum
      },
      {
        id: 'pick',
        setting: 'vDxPick',
        label: '挑出符合要求的数',
        idea: '一个一个拿去和那个数比，比完一个划一个；不大于是小于或等于，不小于是大于或等于，等于的那个也要挑。',
        gen: genPick
      },
      {
        id: 'pai',
        setting: 'vDxPai',
        label: '一串数从大到小排',
        idea: '先看位数，位数多的排前面；位数一样从最高位比起。每次从剩下的数里挑最大的，写一个划一个，不漏不重。',
        gen: function (s) { for (var i = 0; i < 40; i++) { var q = genPai(s); if (q) return q } return null }
      },
      {
        id: 'expr',
        setting: 'vDxExpr',
        label: '算式比大小（先算再比）',
        idea: '是算式的那边先算成一个数，再拿得数去比；两边都是算式就两边都算 —— 别抓着算式里的数直接比。',
        gen: genExpr
      },
      {
        id: 'smart',
        setting: 'vDxSmart',
        label: '不用算的巧比',
        idea: '两边相同的那个数盖住不算，只比不同的：加得多的大，被减的数大的也大，但减得多的反而小。',
        gen: genSmart
      }
    ],
    generate: function (s) {
      return U.generateFrom(DAXIAO.variants, s)
    },
    titleFor: function (s) {
      return '数的大小比较练习'
    }
  }

  root.SumSum.aoshu.topics.daxiao = DAXIAO
  root.SumSum.aoshu.topicList.push(DAXIAO)
})(typeof window !== 'undefined' ? window : globalThis)
