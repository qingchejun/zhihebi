/**
 * 知识点「数阵图：辐射型」（一年级下 22，对照学而思秘籍 2 级第 15 讲好方法 1、3、4、5，第 6 讲好方法 3；拆题笔记 docs/xes-2ji/22-数阵图辐射型.md）。
 * 一上「数阵图初步」填十字、三角的一两个空；这课是好几条线都穿过中间一个圈的「辐射型」，关键是中间那个数。method，三招：
 *   第一招 数多的线先填：已经填了好几个数的线只差一个，先算它（xian）。
 *   第二招 连续数试首、中、尾：中间填最小、正中或最大的数，剩下的小配大（zhong）。
 *   第三招 线和 − 数和：几条线的和加起来，比所有数的和多算了中间数（条数 − 1）次（suan）。
 * 图：中间一个圈，k 条线（2～4 条）穿过它，每条线 3 个圈。答案都穷举所有填法，问的那个数只能是一个才出。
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
  /* 位置：0 中间；第 j 条线是 1 + 2j、2 + 2j（中间两侧各一个） */
  function lines(k) { var L = []; for (var j = 0; j < k; j++) L.push([1 + 2 * j, 0, 2 + 2 * j]); return L }
  /* 所有填法：nums 填进 2k+1 个位置，每条线和为 S，fixed 已填（逐条线回溯，快） */
  function solveAll(k, nums, S, fixed) {
    var out = []
    var cands = fixed[0] != null ? [fixed[0]] : nums
    cands.forEach(function (c) {
      if (nums.indexOf(c) < 0) return
      var used = {}; used[c] = 1
      var a = [c]
      ;(function rec(j) {
        if (j === k) { out.push(a.slice()); return }
        var p1 = 1 + 2 * j, p2 = 2 + 2 * j
        nums.forEach(function (x) {
          if (used[x] || (fixed[p1] != null && fixed[p1] !== x)) return
          var y = S - c - x
          if (y === x || used[y] || nums.indexOf(y) < 0 || (fixed[p2] != null && fixed[p2] !== y)) return
          used[x] = used[y] = 1; a[p1] = x; a[p2] = y
          rec(j + 1)
          used[x] = used[y] = 0
        })
      })(0)
    })
    /* 每个数都用上（数的个数正好 2k+1） */
    return out.filter(function (a) { return new Set(a).size === nums.length })
  }
  /* 图：中间圈 + k 条线；vals[p] 有数就写数，'?' 写问号，空着画空圈 */
  function figSVG(k, vals) {
    var C = 70, r1 = 34, r2 = 54, rr = 12
    var o = ['<svg class="fig-szf" viewBox="0 0 140 140" width="196" height="196">']
    var pos = [[C, C]]
    for (var j = 0; j < k; j++) {
      var a = Math.PI * (j / k) + (k === 2 ? 0 : Math.PI / 2 / k)
      var dx = Math.cos(a), dy = Math.sin(a)
      pos[1 + 2 * j] = [C - dx * r2, C - dy * r2]
      pos[2 + 2 * j] = [C + dx * r2, C + dy * r2]
      o.push('<line x1="' + pos[1 + 2 * j][0].toFixed(1) + '" y1="' + pos[1 + 2 * j][1].toFixed(1) + '" x2="' + pos[2 + 2 * j][0].toFixed(1) + '" y2="' + pos[2 + 2 * j][1].toFixed(1) + '" stroke="#000" stroke-width="1.2"/>')
    }
    void r1
    pos.forEach(function (p, i) {
      o.push('<circle class="nd" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + rr + '" fill="#fff" stroke="#000" stroke-width="1.4"/>')
      var v = vals[i]
      if (v != null) o.push('<text x="' + p[0].toFixed(1) + '" y="' + (p[1] + 5).toFixed(1) + '" font-size="14" text-anchor="middle"' + (v === '?' ? ' font-weight="bold"' : '') + '>' + v + '</text>')
    })
    o.push('</svg>')
    return o.join('')
  }
  function range(a, b) { var o = []; for (var i = a; i <= b; i++) o.push(i); return o }
  function keyOf(v, k, nums, S, fixed, ask) {
    return v + ':' + k + ':' + nums.join(',') + ':' + S + ':' + fixed.map(function (x) { return x == null ? '_' : x }).join(',') + ':' + ask
  }
  function mk(v, q, k, shown, ans, sol, key) {
    return { topic: 'shuzhenfs', variant: v, stem: q, stemHTML: q + '<div>' + figSVG(k, shown) + '</div>', answer: ans, unit: '', ansLabel: '答：', ansSuffix: '', ansFields: [v === 'xian' ? '「?」里填' : '中间填'], solution: sol, key: key }
  }

  /* ================= ① 数多的线先填 ================= */
  function genXian(s) {
    var d = s.difficulty || 'L1'
    var k = d === 'L1' ? 2 : d === 'L2' ? 3 : R(3, 4)
    var a0 = R(0, 3), nums = range(a0, a0 + 2 * k)
    /* 先随便摆一个合法的：挑中间，再配对 */
    var all = []
    nums.forEach(function (c) {
      var rest = nums.filter(function (x) { return x !== c })
      /* 小配大：rest 首尾配对和都一样 */
      var ok = true, ps = rest[0] + rest[rest.length - 1]
      for (var i = 0; i < k; i++) if (rest[i] + rest[rest.length - 1 - i] !== ps) ok = false
      if (ok) all.push([c, ps + c])
    })
    var pick = U.pick(all), c = pick[0], S = pick[1]
    var rest = nums.filter(function (x) { return x !== c })
    var pairs = []; for (var i = 0; i < k; i++) pairs.push(U.shuffled([rest[i], rest[rest.length - 1 - i]]))
    pairs = U.shuffled(pairs)
    var full = [c]; pairs.forEach(function (p) { full.push(p[0], p[1]) })
    /* 遮住：中间写出来，留一条线只空一个（? 在那儿），别的线可以两个都空 */
    var fixed = full.slice()
    var askP = U.pick(range(1, 2 * k))
    var cand = range(1, 2 * k).filter(function (p) { return p !== askP && p !== (askP % 2 ? askP + 1 : askP - 1) })
    var blank = U.shuffled(cand).slice(0, d === 'L1' ? 1 : d === 'L2' ? 2 : 3)
    blank.forEach(function (p) { fixed[p] = null })
    fixed[askP] = null
    var sols = solveAll(k, nums, S, fixed)
    var vals = new Set(sols.map(function (x) { return x[askP] }))
    if (vals.size !== 1) return null
    var ans = full[askP], mate = askP % 2 ? askP + 1 : askP - 1
    var shown = fixed.map(function (x, i) { return i === askP ? '?' : x })
    var q = '把 ' + nums.join('、') + ' 填进圆圈里（每个数用一次），使每条直线上三个数的和都是 ' + S + '。「?」里填几？'
    var sol = [
      { tag: '想一想', text: '找数多的线：「?」那条线只差它一个，另外两个是 ' + c + '（中间）和 ' + full[mate] + '。' },
      { tag: '算一算', text: S + ' − ' + c + ' − ' + full[mate] + ' = ' + ans + '。' },
      { tag: '验一验', text: '剩下的数也能填好：' + pairs.map(function (p) { return p[0] + ' + ' + c + ' + ' + p[1] + ' = ' + S }).join('，') + '。' },
      { tag: '答', text: ans + '。' }
    ]
    return mk('xian', q, k, shown, ans, sol, keyOf('xian', k, nums, S, fixed, askP))
  }

  /* ================= ② 连续数试首、中、尾 ================= */
  function genZhong(s) {
    var d = s.difficulty || 'L1'
    var k = d === 'L1' ? 2 : d === 'L2' ? R(2, 3) : R(3, 4)
    var a0 = R(1, d === 'L3' ? 6 : 5), nums = range(a0, a0 + 2 * k)
    var which = U.pick(['first', 'mid', 'last'])
    var c = which === 'first' ? nums[0] : which === 'last' ? nums[2 * k] : nums[k]
    var rest = nums.filter(function (x) { return x !== c })
    var S = c + rest[0] + rest[rest.length - 1]
    var fixed = []; for (var i = 0; i <= 2 * k; i++) fixed.push(null)
    var sols = solveAll(k, nums, S, fixed)
    var cs = new Set(sols.map(function (x) { return x[0] }))
    if (!sols.length || cs.size !== 1) return null
    var shown = fixed.slice(); shown[0] = '?'
    var q = '把 ' + nums.join('、') + ' 这 ' + nums.length + ' 个数填进圆圈里（每个数用一次），使每条直线上三个数的和都是 ' + S + '。中间的圆圈填几？'
    var pr = []; for (var j = 0; j < k; j++) pr.push(rest[j] + ' + ' + rest[rest.length - 1 - j])
    var sol = [
      { tag: '想一想', text: '中间的数每条线都要用，是突破口。连续的数，中间试第一个、正中间、最后一个，剩下的小配大。' },
      { tag: '试一试', text: '中间填 ' + c + '：剩下 ' + rest.join('、') + '，小配大 ' + pr.join(' = ') + ' = ' + (rest[0] + rest[rest.length - 1]) + '，再加 ' + c + ' 是 ' + S + '，正好。' },
      { tag: '答', text: '中间填 ' + c + '。' }
    ]
    return mk('zhong', q, k, shown, c, sol, keyOf('zhong', k, nums, S, fixed, 0))
  }

  /* ================= ③ 线和 − 数和 ================= */
  var SETS = [
    function () { return [1, 2, 3, 5, 7, 9, 11] },
    function () { return [1, 3, 5, 7, 9, 11, 13] },
    function () { return [3, 5, 7, 9, 11, 13, 15] },
    function () { return [2, 4, 6, 8, 10, 12, 14] },
    function () { return [1, 3, 5, 7, 9] },
    function () { return [2, 3, 5, 8, 9] },
    function () { return [2, 4, 6, 8, 10] },
    function () { return [1, 2, 4, 6, 7] },
    function () { return [3, 4, 6, 8, 9] },
    function () { return [1, 5, 6, 7, 11] },
    function () { return [2, 5, 7, 9, 12] },
    function () { return [1, 4, 6, 7, 9, 10, 12] }
  ]
  function genSuan(s) {
    var d = s.difficulty || 'L1'
    var nums = U.pick(SETS)()
    var k = (nums.length - 1) / 2
    if (d === 'L1' && k !== 2) return null
    if (d === 'L3' && k !== 3) return null
    /* 挑一个能填的中间数和线和 */
    var opts = []
    nums.forEach(function (c) {
      var rest = nums.filter(function (x) { return x !== c })
      var ps = rest[0] + rest[rest.length - 1], ok = true
      for (var i = 0; i < k; i++) if (rest[i] + rest[rest.length - 1 - i] !== ps) ok = false
      if (ok) opts.push([c, ps + c])
    })
    if (!opts.length) return null
    var pick = U.pick(opts), c = pick[0], S = pick[1]
    var fixed = []; for (var i = 0; i <= 2 * k; i++) fixed.push(null)
    var sols = solveAll(k, nums, S, fixed)
    if (!sols.length || new Set(sols.map(function (x) { return x[0] })).size !== 1) return null
    var tot = nums.reduce(function (a, b) { return a + b }, 0)
    var shown = fixed.slice(); shown[0] = '?'
    var q = '把 ' + nums.join('、') + ' 这 ' + nums.length + ' 个数填进圆圈里（每个数用一次），使每条直线上三个数的和都是 ' + S + '。中间的圆圈填几？'
    var lineSum = []; for (var j = 0; j < k; j++) lineSum.push(S)
    var diff = k * S - tot
    var sol = [
      { tag: '想一想', text: '这些数不连续，用计算法：' + k + ' 条线的和加起来（线和），比所有数的和（数和）多算了中间的数 ' + (k - 1) + ' 次。' },
      { tag: '数和', text: nums.join(' + ') + ' = ' + tot + '。' },
      { tag: '线和', text: lineSum.join(' + ') + ' = ' + k * S + '。' },
      { tag: '算一算', text: k * S + ' − ' + tot + ' = ' + diff + (k > 2 ? '，这是 ' + (k - 1) + ' 个中间数：' + Array(k).join(c + ' + ').replace(/ \+ $/, '') + ' = ' + diff + '，中间是 ' + c : '，中间就是 ' + c) + '。' },
      { tag: '答', text: '中间填 ' + c + '。' }
    ]
    return mk('suan', q, k, shown, c, sol, keyOf('suan', k, nums, S, fixed, 0))
  }

  var TOPIC = {
    id: 'shuzhenfs',
    no: '22',
    stage: 'L1B',
    name: '数阵图：辐射型',
    lesson: {
      v2: true,
      type: 'method',
      think: { q: '把 1～9 这九个数填进圆圈里（中间一个，四条直线穿过它，每条线 3 个数），使每条线上三个数的和都相等。和最小能是几？这时中间填几？', a: '和最小是 12，中间填 1。中间填最小的 1，剩下 2～9 小配大：2 + 9 = 3 + 8 = 4 + 7 = 5 + 6 = 11，再加 1 是 12。' },
      title: '数阵图：辐射型 · 方法讲解',
      goal: '好几条线都穿过中间一个圈，像太阳、像章鱼，叫辐射型。中间的数每条线都用，是突破口：数多的线先填；连续数试首、中、尾；不连续就用「线和 − 数和」。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '把 2、3、4、5、6 填进十字的五个格，使横行、竖列三个数的和都是 11。先填哪一格？',
            '中间那格横行竖列都要用，是突破口。试中间填 2：剩下 3、4、5、6，3 + 6 = 4 + 5 = 9，9 + 2 = 11，正好。'
          ],
          figHTML: figSVG(2, ['?', null, null, null, null])
        },
        {
          kind: 'move',
          name: '数多的线先填',
          tip: '已经填了两个数的线只差一个，先把它算出来：线上的和减去已有的两个数。',
          steps: ['找已经填得最多的线。', '用和减去已经有的数，算出空的那个。', '再看下一条线，接着填。'],
          pitfall: '每个数只能用一次，算出来的数已经用过了，说明前面哪里错了。',
          variants: ['xian']
        },
        {
          kind: 'move',
          name: '连续数试首、中、尾',
          tip: '中间数每条线都用。连续的数，中间多半是第一个、正中间或最后一个，剩下的小配大。',
          steps: ['中间试第一个数，剩下的首尾配对，看和对不对。', '不对再试正中间的数、最后一个数。', '中间定了，剩下的小配大，两个两个放在同一条线两头。'],
          pitfall: '和要用上中间的数：配对的和再加中间数才是线上的和。',
          variants: ['zhong']
        },
        {
          kind: 'move',
          name: '线和减数和',
          tip: '几条线的和加起来叫线和，所有数加起来叫数和；线和比数和多算了中间数几次。',
          steps: ['数和：所有要填的数加起来。', '线和：每条线的和 × 几条线（连加）。', '线和 − 数和 = 中间数多算的那几次；两条线多算 1 次，三条线多算 2 次。'],
          pitfall: '三条线时，线和 − 数和是 2 个中间数，还要再分成两份。',
          variants: ['suan']
        },
        {
          kind: 'pick',
          rows: [
            ['已经填了几个数', '数多的线先填', ['xian']],
            ['要填的数是连续的', '连续数试首、中、尾', ['zhong']],
            ['要填的数不连续', '线和减数和', ['suan']]
          ]
        },
        { kind: 'chant', chant: '辐射数阵看中间，中间每线都要算；数多的线先来填，连续首中尾去试，不连续就算一算，线和减去数和来。' }
      ]
    },
    variants: [
      { id: 'xian', setting: 'vSfXian', label: '数多的线先填', idea: '已经填了两个数的线只差一个，用线上的和减去已有的两个数。', gen: retry(genXian) },
      { id: 'zhong', setting: 'vSfZhong', label: '连续数试中间', idea: '中间试第一个、正中间、最后一个，剩下的小配大，和要一样。', gen: retry(genZhong) },
      { id: 'suan', setting: 'vSfSuan', label: '线和减数和', idea: '线和比数和多算了中间数（条数 − 1）次，减一减就得中间数。', gen: retry(genSuan) }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '辐射型数阵图练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    }
  }

  TOPIC._test = { solveAll: solveAll, figSVG: figSVG }
  root.SumSum.aoshu.topics.shuzhenfs = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
