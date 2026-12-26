/**
 * 知识点「认识分数」（三年级上 05，对照学而思秘籍 5 级第 10 讲例 1、3，练 1～9、12；拆题笔记 docs/l3/三上-05-认识分数.md）。
 * concept 三张卡：平均分、取几份（kan、pan）；数一数有几个几分之一（ge）；一堆东西的几分之几（dui）。
 * 文字里的分数写成 3⁄8（⁄ 是专用分数线），由 aoshu-render.js 印成上下写。只出不用约分就写得清的分数。
 * 画图工具在 tools：shape、strip、circ。独立自检 tools/check-aoshu-gen.js 的 checkFenshu。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var ID = 'fenshu'
  var GRAY = '#b8b8b8'
  function mk(v, o) { return U.makeQ(ID, v, o) }
  function gcd(a, b) { return b ? gcd(b, a % b) : a }
  function f(a, b) { return a + '⁄' + b }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = R(0, i), t = a[i]; a[i] = a[j]; a[j] = t } return a }
  /* n 块里涂哪几块；spread = 散着涂 */
  function mask(n, k, spread) { var m = []; for (var i = 0; i < n; i++) m.push(i < k ? 1 : 0); return spread ? shuffle(m) : m }

  /* 一个图形分成 m.length 份：bar 长条、pie 圆、grid 方格（两行）。cuts 给长条不平均的分法。左上角在 (x, y)，大约 90 宽、46 高 */
  function shape(kind, m, x, y, cuts) {
    var n = m.length, s = '', i, W = 92, H = 44
    function attr(on) { return ' data-on="' + on + '" fill="' + (on ? GRAY : '#fff') + '" stroke="#000" stroke-width="1.2"' }
    if (kind === 'pie') {
      var r = 23, cx = x + 46, cy = y + 23
      for (i = 0; i < n; i++) {
        var a = (cuts ? cuts[i] : i / n) * 2 * Math.PI - Math.PI / 2, b = (cuts ? cuts[i + 1] : (i + 1) / n) * 2 * Math.PI - Math.PI / 2
        s += '<path class="fp" d="M' + cx + ' ' + cy + 'L' + (cx + r * Math.cos(a)).toFixed(2) + ' ' + (cy + r * Math.sin(a)).toFixed(2) + 'A' + r + ' ' + r + ' 0 ' + (b - a > Math.PI ? 1 : 0) + ' 1 ' + (cx + r * Math.cos(b)).toFixed(2) + ' ' + (cy + r * Math.sin(b)).toFixed(2) + 'Z"' + attr(m[i]) + '/>'
      }
      return s
    }
    if (kind === 'grid') {
      var c = n / 2
      for (i = 0; i < n; i++) s += '<rect class="fp" x="' + (x + i % c * W / c).toFixed(2) + '" y="' + (y + Math.floor(i / c) * H / 2) + '" width="' + (W / c).toFixed(2) + '" height="' + H / 2 + '"' + attr(m[i]) + '/>'
      return s
    }
    for (i = 0; i < n; i++) {
      var p = cuts ? cuts[i] : i / n, q = cuts ? cuts[i + 1] : (i + 1) / n
      s += '<rect class="fp" x="' + (x + p * W).toFixed(2) + '" y="' + (y + 9) + '" width="' + ((q - p) * W).toFixed(2) + '" height="26"' + attr(m[i]) + '/>'
    }
    return s
  }
  function one(kind, m, k) { return U.svgBox(96, 48, 'fig-e1', k || 1.6, shape(kind, m, 2, 1)) }
  /* 解析和讲解用的长条：每份写上几分之一不好认，只画条 */
  function strip(n, k, cls) { return U.svgBox(150, 24, cls || 'fig-e1', 1.4, mask(n, k).map(function (on, i) { return '<rect x="' + (1 + i * 148 / n).toFixed(2) + '" y="1" width="' + (148 / n).toFixed(2) + '" height="22" fill="' + (on ? GRAY : '#fff') + '" stroke="#000" stroke-width="1.2"/>' }).join('')) }
  /* n 个东西平均分成 d 份、涂 k 份，圈起来画；g = false 只画东西 */
  function circ(n, d, k, g) {
    var per = n / d, lines = [], cur = '', cnt = 0
    for (var i = 0; i < d; i++) {
      if (cnt && cnt + per > 12) { lines.push(cur); cur = ''; cnt = 0 }
      var t = new Array(per + 1).join(g === false ? 'o' : i < k ? 'x' : 'o')
      cur += g === false ? t : '(' + t + ')'; cnt += per
    }
    lines.push(cur)
    return U.rowsSVG(lines.map(function (l) { return ['', l, ''] })).replace('<svg ', '<svg class="' + (lines.length > 1 ? 'fig-e2' : 'fig-e1') + (g === false ? ' fig-nosol' : '') + '" ')
  }
  function pickNK(lo, hi) { var n = R(lo, hi), k = R(1, n - 1); return gcd(n, k) === 1 ? [n, k] : null }
  function kindOf(n) { return U.pick(n % 2 === 0 && n > 5 ? ['bar', 'pie', 'grid'] : n > 9 ? ['bar'] : ['bar', 'pie']) }

  /* ---------- 看图写分数 ---------- */
  function genKan(s) {
    var L = s.difficulty, t = U.pick(L === 'L1' ? ['tu'] : L === 'L2' ? ['tu', 'bai'] : ['tao', 'zhe', 'bai'])
    if (t === 'zhe') {
      var z = R(2, 4), c = Math.pow(2, z), kk = R(1, 3)
      if (kk >= c || gcd(kk, c) > 1) return null
      var it = U.pick(['一张纸条', '一根绳子', '一条彩带', '一张长方形纸']), sh = ['', '', '4', '8', '16'][z]
      return mk('kan', {
        theme: t, stem: it + '，对折 ' + z + ' 次后打开。其中 ' + kk + ' 份是它的几分之几？', ans: f(kk, c), label: '是它的', work: '分成几份',
        sol: [['先数几份', '每对折一次，份数变成 2 倍：' + [2, 4, 8, 16].slice(0, z).join('、') + '，一共平均分成 ' + sh + ' 份。'], ['再取几份', '取了 ' + kk + ' 份，写成 ' + f(kk, c) + '。']], dia: strip(c, kk), key: t + ':' + [z, kk, it]
      })
    }
    if (t === 'tao') { /* 大正方形分 4 块，其中一块再分；问涂色的一小块（几小块） */
      var a = U.pick([2, 3, 4, 5]), k2 = R(1, a - 1 || 1), N = 4 * a
      if (gcd(k2, N) > 1) return null
      var b = '', q = R(0, 3), x0 = [0, 1, 0, 1][q] * 45, y0 = [0, 0, 1, 1][q] * 24, i
      for (i = 0; i < 4; i++) if (i !== q) b += '<rect class="fb" x="' + (3 + [0, 1, 0, 1][i] * 45) + '" y="' + (1 + [0, 0, 1, 1][i] * 24) + '" width="45" height="24" fill="#fff" stroke="#000" stroke-width="1.2"/>'
      for (i = 0; i < a; i++) b += '<rect class="fp" x="' + (3 + x0 + i * 45 / a).toFixed(2) + '" y="' + (1 + y0) + '" width="' + (45 / a).toFixed(2) + '" height="24" data-on="' + (i < k2 ? 1 : 0) + '" fill="' + (i < k2 ? GRAY : '#fff') + '" stroke="#000" stroke-width="1.2"/>'
      return mk('kan', {
        theme: t, stem: '长方形平均分成 4 块，其中一块又平均分成了 ' + a + ' 小块。涂色部分是整个长方形的几分之几？', fig: U.svgBox(96, 50, 'fig-e1', 1.6, b), ans: f(k2, N), label: '是整个的', work: '分成几份',
        sol: [['都分成一样', '涂色的小块和大块不一样大，要把每一大块都分成 ' + a + ' 小块。'], ['数总份数', a + ' × 4 = ' + N + '，整个长方形是 ' + N + ' 小块。'], ['再看涂色', '涂了 ' + k2 + ' 小块，是 ' + f(k2, N) + '。'], ['小心陷阱', '图上数出来的块数不能直接用，块要一样大才行。']], key: t + ':' + [a, k2, q]
      })
    }
    var p = pickNK(L === 'L1' ? 3 : 5, L === 'L1' ? 8 : 12)
    if (!p) return null
    var n = p[0], k = p[1], kd = kindOf(n), m = mask(n, k, L !== 'L1'), w = t === 'bai'
    return mk('kan', {
      theme: t, stem: (w ? '空白' : '涂色') + '部分是整个图形的几分之几？', fig: one(kd, m), ans: f(w ? n - k : k, n), label: '是整个的', work: '分成几份',
      sol: [['先数几份', '整个图形平均分成 ' + n + ' 份，分母是 ' + n + '。'], ['再取几份', (w ? '空白' : '涂色') + '的有 ' + (w ? n - k : k) + ' 份，分子是 ' + (w ? n - k : k) + '。']], key: t + ':' + kd + ',' + m.join('')
    })
  }

  /* ---------- 对不对 ---------- */
  function uneven(n) { /* 一定看得出不一样大的分法 */
    var a = [], i, sum = 0, c = [0]
    for (i = 0; i < n; i++) { a.push(i % 2 ? 1 : 2.1); sum += a[i] }
    if (n > 2) a = shuffle(a)
    for (i = 0; i < n; i++) c.push(c[i] + a[i] / sum)
    c[n] = 1
    return c
  }
  function genPan(s) {
    var L = s.difficulty
    if (L !== 'L1' && U.rand() < 0.5) {
      var A = R(5, 9), B = R(2, A - 1), C = R(3, 8), D = R(1, C - 1), E = R(3, 9), th = U.pick(['饼', '蛋糕', '西瓜'])
      if (B === A - B) return null
      var pool = [
        ['把一个' + th + '平均分成 ' + A + ' 份，取 ' + B + ' 份，是它的 ' + f(B, A), 1, '平均分了，取几份分子就是几。'],
        ['把一个' + th + '分成 ' + C + ' 份，每份都是它的 ' + f(1, C), 0, '没有说平均分，每份不一定一样大。'],
        [f(E, E) + ' 就是 1', 1, '分成几份，全部取走，就是整个。'],
        ['分母是 ' + C + '、分子是 ' + D + ' 的分数写成 ' + f(C, D), 0, '分母写在下面，应该是 ' + f(D, C) + '。'],
        ['一张纸涂了 ' + f(B, A) + '，没涂的也是它的 ' + f(B, A), 0, '没涂的是 ' + (A - B) + ' 份，是 ' + f(A - B, A) + '。'],
        [f(D, C) + ' 里有 ' + D + ' 个 ' + f(1, C), 1, '分子是几，就有几个几分之一。'],
        ['1 里面有 ' + E + ' 个 ' + f(1, E), 1, '把 1 平均分成 ' + E + ' 份，全部合起来就是 1。'],
        [f(D, C) + ' 的分子是 ' + C, 0, '分数线上面的才是分子，应该是 ' + D + '。']
      ]
      if (C === D) return null
      var ps = shuffle(pool.map(function (x, i) { return i })).slice(0, L === 'L2' ? 3 : 4), ok = ps.filter(function (i) { return pool[i][1] })
      if (!ok.length || ps.length === ok.length) return null
      var N = ['①', '②', '③', '④']
      return mk('pan', {
        theme: 'ju', stem: '下面的话，对的有几句？' + ps.map(function (i, j) { return N[j] + ' ' + pool[i][0] }).join('；') + '。', ans: ok.length, unit: '句', label: '对的有', suffix: '句。', work: '对的是',
        sol: ps.map(function (i, j) { return [N[j] + (pool[i][1] ? ' 对' : ' 不对'), pool[i][2]] }), key: 'ju:' + ps.join('') + ',' + [A, B, C, D, E]
      })
    }
    var p = pickNK(3, L === 'L1' ? 5 : 8)
    if (!p) return null
    var n = p[0], k = p[1], not = L === 'L3' || L === 'L2' && U.rand() < 0.5, sp = L !== 'L1', opts
    var kd = function (z) { return U.pick(z % 2 === 0 && z > 5 ? ['bar', 'pie', 'grid'] : ['bar', 'pie']) }
    function good() { var x = kd(n); return [x, mask(n, k, sp), null, '平均分成 ' + n + ' 份，涂了 ' + k + ' 份，是 ' + f(k, n) + '。'] }
    function un() { return [U.pick(['bar', 'pie']), mask(n, k, sp), uneven(n), '没有平均分，不能用分数表示。'] }
    function other() { var a = U.rand() < 0.5 && n > 3 ? n - 1 : n + 1, b = Math.min(k, a - 1); return [kd(a), mask(a, b, sp), null, '平均分成 ' + a + ' 份，涂了 ' + b + ' 份，是 ' + f(b, a) + '。'] }
    if (not) { opts = [good(), good(), good(), un()] }
    else {
      if (n - k === k) return null
      opts = [good(), un(), other(), [kd(n), mask(n, n - k, sp), null, '涂了 ' + (n - k) + ' 份，是 ' + f(n - k, n) + '。']]
    }
    var ord = shuffle([0, 1, 2, 3]), C4 = ['①', '②', '③', '④'], at = ord.indexOf(not ? 3 : 0), body = ''
    ord.forEach(function (o, i) { body += '<g class="fo">' + shape(opts[o][0], opts[o][1], i * 112 + 2, 1, opts[o][2]) + '</g><text x="' + (i * 112 + 48) + '" y="63" font-size="13" text-anchor="middle">' + C4[i] + '</text>' })
    return mk('pan', {
      theme: 'tu', stem: '哪一幅图的涂色部分' + (not ? '不能用 ' : '是 ') + f(k, n) + (not ? ' 表示？' : '？'), fig: U.svgBox(436, 67, 'fig-e1', 1.3, body), ans: C4[at], label: '是', work: '想一想',
      sol: [['先看平均', '没有平均分的，先去掉。再数一共几份、涂了几份。']].concat(ord.map(function (o, i) { return [C4[i], opts[o][3]] })), key: 'tu:' + [not ? 'n' : 'y', k, n, ord.join(''), opts.map(function (o) { return o[0] + o[1].join('') }).join('')]
    })
  }

  /* ---------- 几个几分之一 ---------- */
  function genGe(s) {
    var L = s.difficulty, t = U.pick(L === 'L1' ? ['he', 'li', 'yi'] : L === 'L2' ? ['li', 'tian', 'fen', 'he'] : ['tian', 'qu', 'huan', 'fen2']), n = R(L === 'L1' ? 3 : 5, L === 'L1' ? 9 : 15), k = R(2, n - 1), o
    if (gcd(n, k) > 1) return null
    var u = f(1, n), W = '想一想'
    if (t === 'he') o = { stem: k + ' 个 ' + u + ' 合起来是几分之几？', ans: f(k, n), label: '是', sol: [['想一想', '每一份是 ' + u + '，有 ' + k + ' 份，分母还是 ' + n + '，分子是 ' + k + '。']] }
    else if (t === 'li') o = { stem: f(k, n) + ' 里面有几个 ' + u + '？', ans: k, unit: '个', label: '有', suffix: '个。', sol: [['想一想', '分母 ' + n + ' 说的是平均分成 ' + n + ' 份，每份是 ' + u + '。'], ['看分子', '分子是 ' + k + '，取了 ' + k + ' 份，就是 ' + k + ' 个 ' + u + '。']] }
    else if (t === 'yi') { k = n; o = { stem: '1 里面有几个 ' + u + '？', ans: n, unit: '个', label: '有', suffix: '个。', sol: [['想一想', '把 1 平均分成 ' + n + ' 份，每份是 ' + u + '。'], ['合起来', n + ' 份全部合起来，才是 1。所以 1 = ' + f(n, n) + '。']] } }
    else if (t === 'tian') o = { stem: f(k, n) + ' 再添上几个 ' + u + '，就正好是 1？', ans: n - k, unit: '个', label: '再添', suffix: '个。', sol: [['1 是几份', '1 = ' + f(n, n) + '，是 ' + n + ' 个 ' + u + '。'], ['算一算', '已经有 ' + k + ' 个，' + n + ' − ' + k + ' = ' + (n - k) + '（个）。']] }
    else if (t === 'fen') o = { stem: '一个分数，分母是 ' + n + '，分子比分母小 ' + (n - k) + '。这个分数是多少？', ans: f(k, n), label: '这个分数是', sol: [['先求分子', n + ' − ' + (n - k) + ' = ' + k + '。'], ['写出来', '分子写在上面，分母写在下面：' + f(k, n) + '。']] }
    else if (t === 'fen2') { if (n - k < 1) return null; o = { stem: '一个分数，分子和分母合起来是 ' + (n + k) + '，分母比分子大 ' + (n - k) + '。这个分数是多少？', ans: f(k, n), label: '这个分数是', sol: [['先求分子', '去掉多的 ' + (n - k) + '，两个数一样大：(' + (n + k) + ' − ' + (n - k) + ') ÷ 2 = ' + k + '，分子是 ' + k + '。'], ['再求分母', k + ' + ' + (n - k) + ' = ' + n + '。']] } }
    else if (t === 'qu') { var d = R(1, k - 1); o = { stem: '从 ' + f(k, n) + ' 里拿走 ' + d + ' 个 ' + u + '，还剩几个 ' + u + '？', ans: k - d, unit: '个', label: '还剩', suffix: '个。', sol: [['看分子', f(k, n) + ' 是 ' + k + ' 个 ' + u + '。'], ['算一算', k + ' − ' + d + ' = ' + (k - d) + '（个）。']] }; t = 'qu' + d }
    else { var w = R(2, 4); if (n > 9) return null; o = { stem: w + ' 个一样的饼，每个都平均切成 ' + n + ' 块。一共有几个 ' + u + ' 饼？', ans: w * n, unit: '个', label: '一共有', suffix: '个。', sol: [['一个饼', '1 个饼里有 ' + n + ' 个 ' + u + '。'], ['算一算', n + ' × ' + w + ' = ' + w * n + '（个）。']] }; k = w }
    o.theme = t.replace(/\d+$/, ''); o.work = W; o.key = t + ':' + [k, n]
    if (/^(he|li|yi|tian|qu)/.test(t)) o.dia = strip(n, k)
    return mk('ge', o)
  }

  /* ---------- 一堆东西的几分之几 ---------- */
  var THINGS = [{ n: '苹果', u: '个', v: '吃掉' }, { n: '草莓', u: '颗', v: '吃掉' }, { n: '气球', u: '个', v: '送出' }, { n: '贴纸', u: '张', v: '用掉' }, { n: '铅笔', u: '支', v: '送出' }, { n: '彩纸', u: '张', v: '用掉' }]
  var DAN = [['1 小时', 60, '分'], ['1 米', 100, '厘米'], ['1 分', 60, '秒'], ['1 分米', 10, '厘米']]
  function genDui(s) {
    var L = s.difficulty, t = U.pick(L === 'L1' ? ['qiu'] : L === 'L2' ? ['qiu', 'qiu', 'sheng'] : ['sheng', 'dao', 'dan']), d = R(2, L === 'L1' ? 6 : 9), k = L === 'L1' ? (U.rand() < 0.6 ? 1 : R(1, d - 1)) : R(1, d - 1), per = R(2, L === 'L1' ? 5 : 9), n = d * per, h = U.pick(THINGS), o
    if (gcd(d, k) > 1 || (L === 'L1' && n > 24)) return null
    if (t === 'dan') {
      var a = U.pick(DAN)
      if (a[1] % d) return null
      per = a[1] / d
      return mk('dui', { theme: t, stem: a[0] + '的 ' + f(k, d) + ' 是几' + a[2] + '？', ans: per * k, unit: a[2], label: '是', suffix: a[2] + '。', sol: [['先换单位', a[0] + '是 ' + a[1] + ' ' + a[2] + '。'], ['先求 1 份', a[1] + ' ÷ ' + d + ' = ' + per + '（' + a[2] + '）。']].concat(k > 1 ? [['再取几份', per + ' × ' + k + ' = ' + per * k + '（' + a[2] + '）。']] : []), key: t + ':' + [a[0], k, d] })
    }
    var first = ['先求 1 份', '平均分成 ' + d + ' 份，每份 ' + n + ' ÷ ' + d + ' = ' + per + '（' + h.u + '）。']
    if (t === 'qiu') o = { stem: '有 ' + n + ' ' + h.u + h.n + '，它的 ' + f(k, d) + ' 是几' + h.u + '？', ans: per * k, label: '是', sol: [first].concat(k > 1 ? [['再取几份', '取 ' + k + ' 份：' + per + ' × ' + k + ' = ' + per * k + '（' + h.u + '）。']] : [['再取几份', '取 1 份，就是 ' + per + ' ' + h.u + '。']]) }
    else if (t === 'sheng') o = { stem: '有 ' + n + ' ' + h.u + h.n + '，' + h.v + '了 ' + f(k, d) + '。还剩几' + h.u + '？', ans: n - per * k, label: '还剩', sol: [first, ['剩几份', h.v + ' ' + k + ' 份，还剩 ' + d + ' − ' + k + ' = ' + (d - k) + '（份）。'], ['算一算', per + ' × ' + (d - k) + ' = ' + (n - per * k) + '（' + h.u + '）。']] }
    else o = { stem: '一堆' + h.n + h.v + '了 ' + f(k, d) + '，正好是 ' + per * k + ' ' + h.u + '。这堆' + h.n + '原来有几' + h.u + '？', ans: n, label: '原来有', sol: [['先求 1 份', h.v + '的是 ' + k + ' 份，' + (k > 1 ? '每份 ' + per * k + ' ÷ ' + k + ' = ' + per + '（' + h.u + '）。' : '1 份就是 ' + per + ' ' + h.u + '。')], ['再求全部', '全部是 ' + d + ' 份：' + per + ' × ' + d + ' = ' + n + '（' + h.u + '）。']] }
    o.theme = t; o.unit = h.u; o.suffix = h.u + '。'; o.key = t + ':' + [n, k, d, h.n]
    if (L === 'L1') o.fig = circ(n, d, 0, false)
    if (n <= 36) o.dia = circ(n, d, k)
    return mk('dui', o)
  }

  var TOPIC = {
    id: ID,
    no: '05',
    stage: 'L3A',
    name: '认识分数',
    tools: { shape: shape, strip: strip, circ: circ, f: f, gcd: gcd, one: one, mask: mask },
    lesson: {
      v2: true,
      type: 'concept',
      title: '认识分数 · 讲解',
      goal: '知道分数是「平均分成几份，取其中几份」；会读会写，能说出有几个几分之一；会求一堆东西的几分之几。',
      think: { q: '一堆糖，拿走 1⁄2，再拿走剩下的 1⁄2，还剩 3 颗。原来有几颗？', a: '12 颗。倒过来想：剩下的 3 颗是第二次拿之前的 1⁄2，那时有 6 颗；6 颗又是原来的 1⁄2，原来有 12 颗。' },
      sections: [
        { kind: 'hook', paras: ['1 个饼分给 4 个小朋友，每人不到 1 个，怎么说？', '把饼平均分成 4 份，每人 1 份，就是这个饼的四分之一，写成 1⁄4。这样的数叫分数。'], figHTML: one('pie', [1, 0, 0, 0]) },
        { kind: 'know', heading: '分数怎么写', cards: [
          { figHTML: one('bar', [1, 1, 1, 0, 0], 1.3), title: '3⁄5 读作五分之三', text: '先写中间的横线，叫分数线，意思是平均分。' },
          { figHTML: one('grid', [1, 1, 1, 0, 0, 0, 0, 0], 1.3), title: '下面是分母，上面是分子', text: '3⁄8：分母 8，平均分成 8 份；分子 3，取了 3 份。' }
        ] },
        { kind: 'move', name: '平均分，取几份', tip: '分母看分成几份，分子看取了几份。', steps: ['先看是不是平均分，每份要一样大。', '数一共几份，写在下面。', '数涂色的几份，写在上面。涂在哪里没关系。'], pitfall: '没有平均分，就不能写分数。右边的图分成了 3 份，但是不一样大，涂的不是 1⁄3。', figHTML: U.svgBox(96, 40, 'fig-e1', 1.4, shape('bar', [1, 0, 0], 2, -4, [0, 0.55, 0.78, 1])), variants: ['kan', 'pan'] },
        { kind: 'move', name: '有几个几分之一', tip: '分子是几，就有几个几分之一。', steps: ['5⁄8 是 5 个 1⁄8。', '8 个 1⁄8 合起来是 8⁄8，正好是 1。', '还差几个到 1，用分母减分子。'], pitfall: '1 可以写成 3⁄3、5⁄5、8⁄8……分子和分母一样，就是 1。', figHTML: strip(8, 5), variants: ['ge'] },
        { kind: 'move', name: '一堆东西的几分之几', tip: '一堆东西也能看成一个整体，照样平均分。', steps: ['看分母，平均分成几份，用除法求出 1 份。', '看分子，取几份就乘几。'], pitfall: '12 个的 3⁄4 不是 3 个。先分成 4 份，每份 3 个，取 3 份是 9 个。', figHTML: circ(12, 4, 3), variants: ['dui'] },
        { kind: 'pick', rows: [['图上涂色的是几分之几、说得对不对', '平均分，取几份', ['kan', 'pan']], ['有几个几分之一，还差几个到 1', '有几个几分之一', ['ge']], ['12 个苹果的几分之几是几个', '一堆东西的几分之几', ['dui']]] },
        { kind: 'chant', chant: '分数先要平均分，下面分母是几份，上面分子取几份；分子分母一样多，正好就是一整个。' }
      ]
    },
    variants: [
      { id: 'kan', setting: 'vFsKan', label: '看图写分数', idea: '先看是不是平均分，一共几份写在下面，取了几份写在上面。', lessonOk: function (q) { return q.theme === 'tu' || q.theme === 'tao' }, gen: U.retry(genKan) },
      { id: 'pan', setting: 'vFsPan', label: '对不对', idea: '没有平均分就不能写分数；再核对分母、分子有没有写反。', lessonOk: function (q) { return q.theme === 'tu' }, gen: U.retry(genPan) },
      { id: 'ge', setting: 'vFsGe', label: '几个几分之一', idea: '分子是几就有几个几分之一，分子和分母一样多就是 1。', lessonOk: function (q) { return /^(li|tian)$/.test(q.theme) }, gen: U.retry(genGe) },
      { id: 'dui', setting: 'vFsDui', label: '一堆的几分之几', idea: '总数除以分母，求出 1 份是几个，再乘分子。', lessonOk: function (q) { return q.theme !== 'dan' && q.answer > 0 }, gen: U.retry(genDui) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '认识分数练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics[ID] = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
