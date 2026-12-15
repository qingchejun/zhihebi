/**
 * 知识点「巧填算符：倒推和抵消」（一年级下 03，对照学而思秘籍 2 级第 2 讲「巧填算符初步」好方法 4～6；拆题笔记 docs/xes-2ji/03-巧填算符倒推和抵消.md）。
 * 一上「巧填算符」（tianfu）讲了「先看大小，一个一个试」「等号分两边」，最多 4 个数。这课数多了，一个一个试太慢：
 * method，两招：
 *   第一招 从后往前推：先看最后一个数填 + 还是 −，前面几个数要得几就清楚了，一步一步往前推（dao，只有一种填法的题，写出填好的算式）。
 *   第二招 加减抵消：+ 和 − 抵消。全加起来比结果多出来的，正好是减号那些数的 2 倍 ——
 *         「总和 − 结果，一半要减」（di 问减号那些数加起来是几；zhong 问一共有几种填法）。
 * 第一个数前面不填符号（就是 +）。答案全部穷举所有 + − 填法：dao 只认从左往右算、中间不出负数的填法，恰好一种才出；
 * di、zhong 按最后结果算（中间不够减时可以带着符号搬家）。key 带全部参数，tools/check-aoshu-gen.js 的 checkTianfudt 另写一套重算。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt

  function retry(f, n) {
    return function (s) {
      for (var i = 0; i < (n || 150); i++) { var x = f(s); if (x) return x }
      return null
    }
  }
  function sum(a) { return a.reduce(function (s, x) { return s + x }, 0) }
  /* 所有填法：signs[i] 是第 i + 1 个数前面的符号（+1 / −1） */
  function allSigns(n) {
    var out = []
    for (var m = 0; m < (1 << (n - 1)); m++) {
      var sg = []
      for (var i = 0; i < n - 1; i++) sg.push(m & (1 << i) ? -1 : 1)
      out.push(sg)
    }
    return out
  }
  function value(nums, sg) {
    var v = nums[0]
    for (var i = 1; i < nums.length; i++) v += sg[i - 1] * nums[i]
    return v
  }
  /* 从左往右算，中间不出负数 */
  function nonneg(nums, sg) {
    var v = nums[0]
    for (var i = 1; i < nums.length; i++) { v += sg[i - 1] * nums[i]; if (v < 0) return false }
    return true
  }
  function nonnegStr(l) {
    var v = null, op = '+', ok = true
    l.split(' = ')[0].split(' ').forEach(function (t) {
      if (t === '+' || t === '−') { op = t; return }
      v = v === null ? +t : op === '+' ? v + +t : v - +t
      if (v < 0) ok = false
    })
    return ok
  }
  function circ(nums, r) { return nums.join(' ○ ') + ' = ' + r }
  function filled(nums, sg, r) {
    return nums.map(function (x, i) { return (i ? (sg[i - 1] > 0 ? ' + ' : ' − ') : '') + x }).join('') + ' = ' + r
  }

  /* ================= ① 从后往前推 ================= */
  function genDao(s) {
    var d = s.difficulty || 'L1'
    var n = d === 'L1' ? 4 : d === 'L2' ? 5 : 6
    var nums
    var form = U.pick(d === 'L1' ? ['rand', 'run'] : ['run', 'rand', 'down'])
    if (form === 'run') { var a = R(1, d === 'L3' ? 4 : 6); nums = []; for (var i = 0; i < n; i++) nums.push(a + i) }
    else if (form === 'down') { var b = R(n, n + 3); nums = []; for (var j = 0; j < n; j++) nums.push(b - j) }
    else { nums = []; for (var k = 0; k < n; k++) nums.push(R(1, d === 'L3' ? 12 : 9)) }
    var sg0 = allSigns(n)
    var pick = U.pick(sg0)
    if (!nonneg(nums, pick)) return null
    var r = value(nums, pick)
    if (r < 0 || r === sum(nums)) return null
    /* 只有一种填法（从左往右算、中间不出负数） */
    var ok = sg0.filter(function (sg) { return value(nums, sg) === r && nonneg(nums, sg) })
    if (ok.length !== 1) return null
    var sg = ok[0]
    if (sg.filter(function (x) { return x < 0 }).length < 1) return null
    /* 倒推每一步：前 k 个数要得 V */
    var lines = []
    var V = r
    function canMake(k, want) {
      var pre = nums.slice(0, k)
      return allSigns(k).some(function (g) { return value(pre, g) === want && nonneg(pre, g) })
    }
    for (var p = n - 1; p >= 1; p--) {
      var x = nums[p], pre = nums.slice(0, p), ps = sum(pre)
      var vPlus = V - x, vMinus = V + x
      var okPlus = vPlus >= 0 && canMake(p, vPlus), okMinus = canMake(p, vMinus)
      var why = function (v) {
        if (v < 0) return '前面要得 ' + v + '，不够减'
        if (p === 1) return '前面只有一个 ' + pre[0] + '，不是 ' + v
        if (v > ps) return '前面要得 ' + v + '，可前面 ' + pre.join(' + ') + ' 全加起来才 ' + ps
        return '前面要得 ' + v + '，往前推不出来'
      }
      var choose = sg[p - 1] > 0 ? '+' : '−'
      var head = p === n - 1 ? '最后一个 ' + x : x
      if (choose === '+') lines.push(head + ' 前面填 +，前面要得 ' + V + ' − ' + x + ' = ' + vPlus + '（填 −：' + why(vMinus) + '）。')
      else lines.push(head + ' 前面填 −，前面要得 ' + V + ' + ' + x + ' = ' + vMinus + '（填 +：' + why(vPlus) + '）。')
      if (okPlus && okMinus) return null /* 不会发生：只有一种填法 */
      V = choose === '+' ? vPlus : vMinus
    }
    var ans = filled(nums, sg, r)
    var sol = [{ tag: '想一想', text: '数多了一个一个试太慢，从最后一个数往前推：它填 + 还是 −，前面几个数要得几就清楚了。' }]
    lines.forEach(function (t, i) { sol.push({ tag: i ? '再推' : '倒着推', text: t }) })
    sol.push({ tag: '验一验', text: ans + '，从左往右算对了。' })
    sol.push({ tag: '答', text: ans })
    return {
      topic: 'tianfudt', variant: 'dao',
      stem: '在相邻两个数之间的 ○ 里填上 + 或 −，使算式成立：' + circ(nums, r),
      answer: ans, unit: '', ansLabel: '答：', ansSuffix: '', ansFields: [['填好的算式', 'wide']],
      solution: sol, key: 'dao:' + nums.join(',') + '=' + r
    }
  }

  /* ================= ② 加减抵消 ================= */
  /* 减号那几个数（从第二个数起挑）加起来要等于 H 的挑法 */
  function subsets(nums, H) {
    var out = []
    var rest = nums.slice(1)
    for (var m = 1; m < (1 << rest.length); m++) {
      var pickd = [], t = 0
      for (var i = 0; i < rest.length; i++) if (m & (1 << i)) { pickd.push(rest[i]); t += rest[i] }
      if (t === H) out.push(pickd)
    }
    return out
  }
  function makeSet(d, kind) {
    var nums
    if (kind === 'zhong' && d === 'L1' && U.rand() < 0.5) { var a = R(2, 9); return [a, a, a, a] }
    if (d === 'L1') { var n1 = R(5, 6); nums = []; for (var i = 1; i <= n1; i++) nums.push(i); return nums }
    if (d === 'L2') {
      if (U.rand() < 0.7) { var n2 = R(6, 7); nums = []; for (var j = 1; j <= n2; j++) nums.push(j); return nums }
      var top = R(6, 7); nums = []; for (var k = top; k >= 1; k--) nums.push(k); return nums
    }
    var f = U.pick(['up', 'up', 'down', 'skip'])
    if (f === 'up') { var n3 = R(7, 9); nums = []; for (var p = 1; p <= n3; p++) nums.push(p); return nums }
    if (f === 'down') { var t2 = R(7, 9); nums = []; for (var q = t2; q >= 1; q--) nums.push(q); return nums }
    var st = R(1, 3), step = R(2, 3), n4 = R(5, 7); nums = []
    for (var w = 0; w < n4; w++) nums.push(st + w * step)
    return nums
  }
  function genDi(s) {
    var d = s.difficulty || 'L1'
    var nums = makeSet(d, 'di')
    var S = sum(nums)
    var r = R(0, S - 4)
    if ((S - r) % 2) return null
    var H = (S - r) / 2
    var subs = subsets(nums, H)
    if (!subs.length) return null
    if (H < 3) return null
    var ex = subs[0]
    var sg = nums.slice(1).map(function () { return 1 })
    var used = ex.slice()
    for (var i = nums.length - 1; i >= 1 && used.length; i--) {
      var at = used.indexOf(nums[i])
      if (at >= 0) { sg[i - 1] = -1; used.splice(at, 1) }
    }
    var sol = [
      { tag: '想一想', text: '先当全是 + 号：' + nums.join(' + ') + ' = ' + S + '。可结果只有 ' + r + '，多出了 ' + S + ' − ' + r + ' = ' + (S - r) + '。' },
      { tag: '加减抵消', text: '把一个数从 + 改成 −，不光没加上它，还要减掉它，一下少了 2 个它。所以多出来的 ' + (S - r) + ' 是减号那些数的 2 倍。' },
      { tag: '算一算', text: (S - r) + ' 的一半是 ' + H + '：减号那几个数加起来是 ' + H + '。' },
      { tag: '验一验', text: '比如 ' + ex.join(' + ') + ' = ' + H + '，前面填 −：' + filled(nums, sg, r) + '。' },
      { tag: '答', text: '减号那几个数加起来是 ' + H }
    ]
    return {
      topic: 'tianfudt', variant: 'di',
      stem: '在 ' + circ(nums, r) + ' 的 ○ 里填上 + 或 −，使算式成立。填 − 号的那几个数，加起来是多少？',
      answer: H, unit: '', ansLabel: '答：', ansSuffix: '', ansFields: ['填 − 的数加起来是'],
      solution: sol, key: 'di:' + nums.join(',') + '=' + r
    }
  }
  function genZhong(s) {
    var d = s.difficulty || 'L1'
    var nums = makeSet(d, 'zhong')
    var S = sum(nums)
    var same = nums.every(function (x) { return x === nums[0] })
    var r = same ? U.pick([0, nums[0] * 2]) : R(0, S - 4)
    if ((S - r) % 2) return null
    var H = (S - r) / 2
    var subs = subsets(nums, H)
    var cnt = subs.length
    if (cnt < 2 || cnt > (d === 'L1' ? 3 : d === 'L2' ? 4 : 5)) return null
    if (d !== 'L1' && H < 3) return null
    var sol = [
      { tag: '想一想', text: '先当全是 + 号：' + nums.join(' + ') + ' = ' + S + '，比 ' + r + ' 多 ' + (S - r) + '，一半是 ' + H + '：减号那几个数加起来要正好是 ' + H + '（第一个数前面不填）。' }
    ]
    var lines = subs.map(function (sub) {
      var sg = nums.slice(1).map(function () { return 1 }), used = sub.slice()
      for (var i = nums.length - 1; i >= 1 && used.length; i--) {
        var at = used.indexOf(nums[i])
        if (at >= 0) { sg[i - 1] = -1; used.splice(at, 1) }
      }
      return filled(nums, sg, r)
    })
    /* 一样的数：挑哪一个不同，算式就不同；按位置数 */
    var uniq = lines.filter(function (l, i) { return lines.indexOf(l) === i })
    if (uniq.length !== cnt) {
      /* 同样的数在不同位置：重新按位置列 */
      uniq = []
      allSigns(nums.length).forEach(function (sg) { if (value(nums, sg) === r) uniq.push(filled(nums, sg, r)) })
      if (uniq.length !== cnt) return null
    }
    sol.push({ tag: '有序找', text: '从第二个数起，挑几个数凑成 ' + H + '，一种一种列，不重不漏：' })
    uniq.forEach(function (l, i) { sol.push({ tag: '第 ' + (i + 1) + ' 种', text: l }) })
    if (uniq.some(function (l) { return !nonnegStr(l) })) sol.push({ tag: '小心陷阱', text: '有的填法从左往右算中间不够减（像开头 1 − 2），带着符号搬家，先加后减，照样成立，也算一种。' })
    sol.push({ tag: '答', text: '一共有 ' + cnt + ' 种填法' })
    return {
      topic: 'tianfudt', variant: 'zhong', listRows: d === 'L3' ? 4 : 3,
      stem: '在 ' + circ(nums, r) + ' 的 ○ 里填上 + 或 −，使算式成立。一共有几种不同的填法？',
      answer: cnt, unit: '种', ansLabel: '答：一共有', ansSuffix: '种填法。', ansFields: ['一共有几种'],
      solution: sol, key: 'zhong:' + nums.join(',') + '=' + r
    }
  }

  function figText(lines, w) {
    var h = lines.length * 34 + 10
    var o = ['<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '">']
    lines.forEach(function (ln, i) {
      o.push('<text x="' + w / 2 + '" y="' + (32 + i * 34) + '" font-size="' + (ln.size || 22) + '" text-anchor="middle"' + (ln.bold ? ' font-weight="bold"' : '') + '>' + ln.s + '</text>')
    })
    o.push('</svg>')
    return o.join('')
  }

  var TOPIC = {
    id: 'tianfudt',
    no: '03',
    stage: 'L1B',
    name: '巧填算符：倒推和抵消',
    lesson: {
      v2: true,
      type: 'method',
      think: { q: '1 ○ 2 ○ 3 ○ 4 ○ 5 ○ 6 = 10，能不能在 ○ 里填 + 或 −，使算式成立？', a: '不能。全加起来是 21，比 10 多 11。把一个数从 + 改成 −，一下少 2 个它，少掉的总是「两个一样的」，11 分不成一样多的两半，所以怎么填都不行。'},
      title: '巧填算符：倒推和抵消 · 方法讲解',
      goal: '数多了不用一个一个试：从最后一个数往前推，看它填 + 还是 −；或者先当全是加号，多出来的一半就是减号那些数的和。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '「巧填算符」那一课学过：先看大小，一个一个试。可 1 ○ 2 ○ 3 ○ 4 ○ 5 = 7 有 4 个 ○，一共 16 种填法，一个一个试要试很久。',
            '换个方向：最后一个 5 填 +，前面四个数要得 2；填 −，前面要得 12，可 1 + 2 + 3 + 4 才 10，不行。这样一步一步往前推，很快就填好了。'
          ],
          figHTML: figText([{ s: '1 ○ 2 ○ 3 ○ 4 ○ 5 = 7', size: 22, bold: true }, { s: '1 + 2 + 3 − 4 + 5 = 7', size: 18 }], 280)
        },
        {
          kind: 'move',
          name: '从后往前推',
          tip: '从最后一个数入手：它前面填 + 还是 −，前面几个数要得几就定了。',
          steps: [
            '看最后一个数：填 +，前面要得「结果 − 它」；填 −，前面要得「结果 + 它」。',
            '哪个不行就排除：要得的数比前面全加起来还大不行，不够减也不行。',
            '一个一个往前推，推到第一个数；填好从左往右算一遍。'
          ],
          pitfall: '2 ○ 2 ○ 2 ○ 2 = 0：最后一个 2 只能填 −（几加 2 都不会是 0），前面三个 2 要得 2，就是 2 + 2 − 2 或 2 − 2 + 2。',
          figHTML: figText([{ s: '□ ○ 5 = 7', size: 20, bold: true }, { s: '填 +：前面要得 2', size: 16 }, { s: '填 −：前面要得 12', size: 16 }], 220),
          variants: ['dao']
        },
        {
          kind: 'move',
          name: '加减抵消',
          tip: '数太多倒推也慢：先当全是 + 号算出总和。把一个数从 + 改成 −，一下少 2 个它，所以「总和 − 结果」的一半，就是减号那些数的和。',
          steps: [
            '全加起来：1 + 2 + 3 + 4 + 5 + 6 = 21。',
            '比结果多多少：21 − 3 = 18；一半是 9，减号那几个数加起来要是 9。',
            '从第二个数起挑几个凑成 9（3 + 6、4 + 5……），在它们前面填 −；挑法有几种，填法就有几种。'
          ],
          pitfall: '第一个数前面不能填 −；中间不够减就带着符号搬家，先加后减；多出来的数分不成一样的两半（比如多 17），就怎么也填不成。',
          figHTML: figText([{ s: '1 ○ 2 ○ 3 ○ 4 ○ 5 ○ 6 = 3', size: 20, bold: true }, { s: '21 − 3 = 18，一半是 9', size: 16 }, { s: '1 + 2 − 3 + 4 + 5 − 6 = 3', size: 17 }], 300),
          variants: ['di', 'zhong']
        },
        {
          kind: 'pick',
          rows: [
            ['四五个数，要写出填好的算式', '从后往前推', ['dao']],
            ['一长串数，问减号的数加起来是几、有几种填法', '加减抵消', ['di', 'zhong']]
          ]
        },
        { kind: 'chant', chant: '数多别乱试，最后一个先推起；全加算总和，多出来的一半要减去。' }
      ]
    },
    variants: [
      { id: 'dao', setting: 'vTdDao', label: '从后往前推', idea: '看最后一个数：填 + 前面要得「结果 − 它」，填 − 前面要得「结果 + 它」，不行的排除，一步步往前推。', gen: retry(genDao) },
      { id: 'di', setting: 'vTdDi', label: '减号的数加起来', idea: '先当全是 + 号算总和，比结果多出来的数的一半，就是减号那几个数的和。', gen: retry(genDi) },
      { id: 'zhong', setting: 'vTdZhong', label: '有几种填法', idea: '算出减号的数要凑成几，再从第二个数起有序地挑凑成它的几个数，有几种挑法就有几种填法。', gen: retry(genZhong) }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '倒推和抵消练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    }
  }

  TOPIC._test = { allSigns: allSigns, value: value, nonneg: nonneg, subsets: subsets }
  root.SumSum.aoshu.topics.tianfudt = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
