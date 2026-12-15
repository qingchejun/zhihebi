/**
 * 知识点「数阵图：封闭型」（一年级下 23，对照学而思秘籍 2 级第 15 讲好方法 2、6，练习 6、12、16、17，第 6 讲好方法 6；拆题笔记 docs/xes-2ji/23-数阵图封闭型.md）。
 * 接「数阵图：辐射型」：线围成一圈（三角形、正方形、两个大圆），重叠的是角上（交叉处）的数。method，两招：
 *   第一招 角上的数算两次：每条边的和加起来，比所有数的和多算了角上的数一次（jiao 三角形、fang 正方形）。
 *   第二招 两圈重叠：两个大圆的和加起来，比所有数的和多算了中间重叠的两个数（quan）。
 * 都穷举所有填法：有解、问的那个数（或角上数的和）只能是一个才出。key 带全部条件，自检另写穷举。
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
  function perms(arr) {
    if (arr.length <= 1) return [arr.slice()]
    var out = []
    arr.forEach(function (x, i) { perms(arr.slice(0, i).concat(arr.slice(i + 1))).forEach(function (p) { out.push([x].concat(p)) }) })
    return out
  }
  function range(a, b) { var o = []; for (var i = a; i <= b; i++) o.push(i); return o }
  function sumOf(a) { return a.reduce(function (p, q) { return p + q }, 0) }

  /* 形状：位置个数、每条边（每个圈）包含的位置、角（重叠）位置 */
  var SHAPE = {
    tri: { n: 6, lines: [[0, 3, 1], [1, 4, 2], [2, 5, 0]], corners: [0, 1, 2] },
    sq: { n: 8, lines: [[0, 4, 1], [1, 5, 2], [2, 6, 3], [3, 7, 0]], corners: [0, 1, 2, 3] },
    ring: { n: 6, lines: [[0, 1, 2, 3], [2, 3, 4, 5]], corners: [2, 3] }
  }
  var cache = {}
  function solutions(sh, nums, S) {
    var key = sh + nums.join(',') + ':' + S
    if (cache[key]) return cache[key]
    var L = SHAPE[sh].lines
    var out = perms(nums).filter(function (a) { return L.every(function (l) { return sumOf(l.map(function (p) { return a[p] })) === S }) })
    cache[key] = out
    return out
  }

  /* ---------- 图 ---------- */
  function node(o, x, y, v) {
    o.push('<circle class="nd" cx="' + x + '" cy="' + y + '" r="12" fill="#fff" stroke="#000" stroke-width="1.4"/>')
    if (v != null) o.push('<text x="' + x + '" y="' + (y + 5) + '" font-size="14" text-anchor="middle"' + (v === '?' ? ' font-weight="bold"' : '') + '>' + v + '</text>')
  }
  function figSVG(sh, vals) {
    var o = [], P
    if (sh === 'tri') {
      P = [[70, 16], [124, 110], [16, 110], [97, 63], [70, 110], [43, 63]]
      o.push('<svg class="fig-szb" viewBox="0 0 140 126" width="196" height="176">')
      o.push('<polygon points="70,16 124,110 16,110" fill="none" stroke="#000" stroke-width="1.2"/>')
    } else if (sh === 'sq') {
      P = [[16, 16], [124, 16], [124, 124], [16, 124], [70, 16], [124, 70], [70, 124], [16, 70]]
      o.push('<svg class="fig-szb" viewBox="0 0 140 140" width="196" height="196">')
      o.push('<rect x="16" y="16" width="108" height="108" fill="none" stroke="#000" stroke-width="1.2"/>')
    } else {
      P = [[22, 28], [22, 92], [80, 28], [80, 92], [138, 28], [138, 92]]
      o.push('<svg class="fig-szb" viewBox="0 0 160 120" width="224" height="168">')
      o.push('<ellipse cx="51" cy="60" rx="46" ry="48" fill="none" stroke="#000" stroke-width="1.2"/>')
      o.push('<ellipse cx="109" cy="60" rx="46" ry="48" fill="none" stroke="#000" stroke-width="1.2"/>')
    }
    P.forEach(function (p, i) { node(o, p[0], p[1], vals[i]) })
    o.push('</svg>')
    return o.join('')
  }
  function blank(n) { var a = []; for (var i = 0; i < n; i++) a.push(null); return a }

  /* ================= ① 三角形角上的数 ================= */
  function genJiao(s) {
    var d = s.difficulty || 'L1'
    var a0 = R(1, 4), nums = range(a0, a0 + 5), tot = sumOf(nums)
    var S = R(3 * a0 + 3, 3 * a0 + 12)
    var sols = solutions('tri', nums, S)
    if (!sols.length) return null
    var cs = 3 * S - tot
    var q, ans, vals = blank(6), sol, key
    if (d === 'L1') {
      q = '把 ' + nums.join('、') + ' 填进三角形的圆圈里（每个数用一次），使每条边上三个数的和都是 ' + S + '。三个角上的数加起来是几？'
      ans = cs
      key = 'jiao:sum:' + nums.join(',') + ':' + S
      sol = [
        { tag: '想一想', text: '三条边的和加起来，角上的数每个都算了两次（两条边都用它），比所有数的和多算了一次角上的数。' },
        { tag: '算一算', text: '线和 ' + S + ' + ' + S + ' + ' + S + ' = ' + 3 * S + '，数和 ' + nums.join(' + ') + ' = ' + tot + '；' + 3 * S + ' − ' + tot + ' = ' + cs + '。' },
        { tag: '答', text: cs + '。' }
      ]
    } else {
      /* 给两个角，问第三个角 */
      var sl = U.pick(sols), ask = R(0, 2)
      var vals2 = new Set(sols.filter(function (a) { return [0, 1, 2].every(function (c) { return c === ask || a[c] === sl[c] }) }).map(function (a) { return a[ask] }))
      if (vals2.size !== 1) return null
      ;[0, 1, 2].forEach(function (c) { vals[c] = c === ask ? '?' : sl[c] })
      if (d === 'L3') { var m = R(3, 5); vals[m] = sl[m] }
      ans = sl[ask]
      q = '把 ' + nums.join('、') + ' 填进三角形的圆圈里（每个数用一次），使每条边上三个数的和都是 ' + S + '。已经填了几个，「?」里填几？'
      var others = [0, 1, 2].filter(function (c) { return c !== ask }).map(function (c) { return sl[c] })
      sol = [
        { tag: '想一想', text: '角上三个数的和 = 线和 − 数和。' },
        { tag: '算一算', text: 3 * S + ' − ' + tot + ' = ' + cs + '，三个角的和是 ' + cs + '；已经有 ' + others.join(' 和 ') + '，' + cs + ' − ' + others.join(' − ') + ' = ' + ans + '。' },
        { tag: '验一验', text: '整个填好：' + SHAPE.tri.lines.map(function (l) { return l.map(function (p) { return sl[p] }).join(' + ') + ' = ' + S }).join('，') + '。' },
        { tag: '答', text: ans + '。' }
      ]
      key = 'jiao:one:' + nums.join(',') + ':' + S + ':' + vals.map(function (v) { return v == null ? '_' : v }).join(',')
    }
    return mk('jiao', q, figSVG('tri', vals), ans, sol, key, d === 'L1' ? '角上的和' : '「?」里填')
  }

  /* ================= ② 正方形四个角 ================= */
  function genFang(s) {
    var d = s.difficulty || 'L1'
    var a0 = R(1, 3), nums = range(a0, a0 + 7), tot = sumOf(nums)
    var S = R(3 * a0 + 6, 3 * a0 + 14)
    var sols = solutions('sq', nums, S)
    if (!sols.length) return null
    var cs = 4 * S - tot, vals = blank(8), q, ans, sol, key
    if (d !== 'L3') {
      ans = cs
      q = '把 ' + nums.join('、') + ' 填进正方形的圆圈里（每个数用一次），使每条边上三个数的和都是 ' + S + '。四个角上的数加起来是几？'
      sol = [
        { tag: '想一想', text: '四条边的和加起来，四个角上的数都算了两次，比所有数的和多算了一次四个角。' },
        { tag: '算一算', text: '线和 ' + [S, S, S, S].join(' + ') + ' = ' + 4 * S + '，数和 ' + tot + '；' + 4 * S + ' − ' + tot + ' = ' + cs + '。' },
        { tag: '答', text: cs + '。' }
      ]
      key = 'fang:sum:' + nums.join(',') + ':' + S
    } else {
      var sl = U.pick(sols), ask = R(0, 3)
      var vs = new Set(sols.filter(function (a) { return [0, 1, 2, 3].every(function (c) { return c === ask || a[c] === sl[c] }) }).map(function (a) { return a[ask] }))
      if (vs.size !== 1) return null
      ;[0, 1, 2, 3].forEach(function (c) { vals[c] = c === ask ? '?' : sl[c] })
      ans = sl[ask]
      var oth = [0, 1, 2, 3].filter(function (c) { return c !== ask }).map(function (c) { return sl[c] })
      q = '把 ' + nums.join('、') + ' 填进正方形的圆圈里（每个数用一次），使每条边上三个数的和都是 ' + S + '。三个角已经填好，「?」里填几？'
      sol = [
        { tag: '想一想', text: '四个角的和 = 线和 − 数和。' },
        { tag: '算一算', text: 4 * S + ' − ' + tot + ' = ' + cs + '；' + cs + ' − ' + oth.join(' − ') + ' = ' + ans + '。' },
        { tag: '验一验', text: SHAPE.sq.lines.map(function (l) { return l.map(function (p) { return sl[p] }).join(' + ') + ' = ' + S }).join('，') + '。' },
        { tag: '答', text: ans + '。' }
      ]
      key = 'fang:one:' + nums.join(',') + ':' + S + ':' + vals.map(function (v) { return v == null ? '_' : v }).join(',')
    }
    return mk('fang', q, figSVG('sq', vals), ans, sol, key, d === 'L3' ? '「?」里填' : '角上的和')
  }

  /* ================= ③ 两个大圆重叠 ================= */
  function genQuan(s) {
    var d = s.difficulty || 'L1'
    var nums = d === 'L1' ? range(1, 6) : d === 'L2' ? U.pick([range(1, 6), range(2, 7), [1, 2, 3, 4, 5, 7]]) : U.pick([[1, 2, 3, 4, 5, 7], [2, 3, 5, 6, 8, 9], [1, 3, 4, 6, 7, 9], range(3, 8)])
    var tot = sumOf(nums)
    var S = R(10, 24)
    var sols = solutions('ring', nums, S)
    if (!sols.length) return null
    var both = 2 * S - tot
    var sl = U.pick(sols)
    var given = U.pick([2, 3]), ask = given === 2 ? 3 : 2
    var vs = new Set(sols.filter(function (a) { return a[given] === sl[given] }).map(function (a) { return a[ask] }))
    if (vs.size !== 1) return null
    var vals = blank(6); vals[given] = sl[given]; vals[ask] = '?'
    var ans = sl[ask]
    var q = '把 ' + nums.join('、') + ' 填进圆圈里（每个数用一次），使每个大圆上四个数的和都是 ' + S + '。中间重叠处已经填了 ' + sl[given] + '，「?」里填几？'
    var sol = [
      { tag: '想一想', text: '两个大圆的和加起来，中间重叠的两个数都算了两次，比所有数的和多算了一次这两个数。' },
      { tag: '算一算', text: S + ' + ' + S + ' = ' + 2 * S + '，数和 ' + nums.join(' + ') + ' = ' + tot + '；' + 2 * S + ' − ' + tot + ' = ' + both + '，重叠的两个数和是 ' + both + '；' + both + ' − ' + sl[given] + ' = ' + ans + '。' },
      { tag: '验一验', text: SHAPE.ring.lines.map(function (l) { return l.map(function (p) { return sl[p] }).join(' + ') + ' = ' + S }).join('，') + '。' },
      { tag: '答', text: ans + '。' }
    ]
    return mk('quan', q, figSVG('ring', vals), ans, sol, 'quan:' + nums.join(',') + ':' + S + ':' + given + '=' + sl[given], '「?」里填')
  }

  function mk(v, q, svg, ans, sol, key, field) {
    return { topic: 'shuzhenfb', variant: v, stem: q, stemHTML: q + '<div>' + svg + '</div>', answer: ans, unit: '', ansLabel: '答：', ansSuffix: '', ansFields: [field], solution: sol, key: key }
  }

  var TOPIC = {
    id: 'shuzhenfb',
    no: '23',
    stage: 'L1B',
    name: '数阵图：封闭型',
    lesson: {
      v2: true,
      type: 'method',
      think: { q: '把 1～6 填进三角形的六个圆圈里（每个数用一次），使每条边上三个数的和都是 9。三个角上应该填哪三个数？', a: '1、2、3。线和 9 + 9 + 9 = 27，数和 21，角上的和是 27 − 21 = 6，只能是 1 + 2 + 3。再填中间：1 和 2 之间填 6，2 和 3 之间填 4，3 和 1 之间填 5。' },
      title: '数阵图：封闭型 · 方法讲解',
      goal: '线围成一圈（三角形、正方形、两个大圆），交叉的地方一个数要算进两条线。线和 − 数和，就是重叠处的数（多算的那一次）。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '把 1～6 填进两个大圆的六个圆圈里，使每个大圆上四个数的和都是 14，中间已经填了 4。另一个重叠的圆圈填几？',
            '两个圆的和 14 + 14 = 28，六个数的和 21，多出来的 7 就是中间两个数的和：7 − 4 = 3。'
          ],
          figHTML: figSVG('ring', [null, null, 4, '?', null, null])
        },
        {
          kind: 'move',
          name: '角上的数算两次',
          tip: '三角形、正方形每个角都在两条边上：线和 − 数和 = 角上的数的和。',
          steps: ['线和：每条边的和 × 几条边（连加）。', '数和：所有要填的数加起来。', '线和 − 数和 = 角上的数的和；知道几个角，就能算剩下的角。'],
          pitfall: '中间（边上不在角）的数只算一次，不在多出来的那一份里。',
          variants: ['jiao', 'fang']
        },
        {
          kind: 'move',
          name: '两圈重叠',
          tip: '两个大圆重叠的地方有两个数，它们两个圆都算：两圆的和 − 数和 = 重叠的两个数的和。',
          steps: ['两个圆的和加起来。', '减去所有数的和，得到重叠的两个数的和。', '已经知道一个，减一减就是另一个。'],
          pitfall: '重叠的是两个数，减出来的是它们的和，不是一个数。',
          variants: ['quan']
        },
        {
          kind: 'pick',
          rows: [
            ['三角形每边三个数', '角上的数算两次', ['jiao']],
            ['正方形每边三个数', '角上的数算两次', ['fang']],
            ['两个大圆重叠', '两圈重叠', ['quan']]
          ]
        },
        { kind: 'chant', chant: '封闭数阵角上看，一个数字两边算；线和减去数和来，多的就是重叠数。' }
      ]
    },
    variants: [
      { id: 'jiao', setting: 'vSbJiao', label: '三角形的角', idea: '三条边的和减所有数的和，就是三个角的和；知道两个角就能算第三个。', gen: retry(genJiao) },
      { id: 'fang', setting: 'vSbFang', label: '正方形的角', idea: '四条边的和减所有数的和，就是四个角的和。', gen: retry(genFang) },
      { id: 'quan', setting: 'vSbQuan', label: '两圈重叠', idea: '两个大圆的和减所有数的和，是重叠的两个数的和，减去已知的一个。', gen: retry(genQuan) }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '封闭型数阵图练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    }
  }

  TOPIC._test = { solutions: solutions, figSVG: figSVG }
  root.SumSum.aoshu.topics.shuzhenfb = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
