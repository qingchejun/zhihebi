/**
 * 知识点「分堆与枚举」：把一堆东西分成几堆，有序地列出所有分法。method，两招：
 *   第一招 列到一半停：小堆从 1 开始往下列，再列就重复了。two 分两堆、differ 两堆不一样多。
 *   第二招 从小到大排：后面的堆不比前面小。three 分三堆（2026-12-23 起默认出：视频第二招讲的就是它）。
 * 关键约定：只是换位置（3 和 4 与 4 和 3）算同一种。
 *
 * 每个题型有几种问法（2026-12-23 补的，都用同一招；2026-12-24 重做的视频讲了 all、lou、chong、min、dao、da、qu）：
 *   all  有几种分法            key two:n / differ:n / three:n
 *   lou  别人列漏了一种，补上    key 题型:lou:n:漏的那一种
 *   chong 别人列过了头，几行重复 key two:chong:n:多写几行
 *   min  每堆至少 m 个          key 题型:min:n:m
 *   dao  倒过来：有 k 种分法，最多 / 最少有几个   key two:dao:max|min:k
 *   hua  不能一样多，划掉几行    key differ:hua:n:多写几行
 *   da / xiao 不一样多，多的那堆最少 / 少的那堆最多有几个   key differ:da:n / differ:xiao:n
 *   cha  多的那堆至少比少的那堆多 d 个    key differ:cha:n:d
 *   yi   第一堆定好了，另外两堆怎么分     key three:yi:n:a
 *   bt   三堆都不一样多          key three:bt:n
 *   qu   随手写的有重复，其实是几种       key three:qu:n:写了哪几种
 * 解析「列一列」必须完整列出所有分法，行数与答案严格一致；tools/check-aoshu-gen.js 的 checkFendui 从题干独立重算。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt

  var RANGE = { L1: [6, 10], L2: [8, 12], L3: [10, 13] } // 4 个分两堆只有 2 种，一眼看完

  function lv(s) { return RANGE[s.difficulty] ? s.difficulty : 'L1' }
  function pickN(s) { var r = RANGE[lv(s)]; return R(r[0], r[1]) }
  function retry(f) {
    return function (s) {
      for (var i = 0; i < 200; i++) { var q = f(s); if (q) return q }
      return null
    }
  }
  /* 卷子上「列一列」的横格数：只按难度定，不看答案 */
  function listRows(s) { return lv(s) === 'L1' ? 3 : 4 }

  /* n 分两堆：小堆从 lo 起，大堆至少多 gap 个 */
  function two(n, lo, gap) {
    var out = []
    for (var a = lo || 1; n - a - a >= (gap || 0); a++) out.push([a, n - a])
    return out
  }
  /* n 分三堆：从小到大，每堆至少 lo 个；strict 三堆都不一样多 */
  function three(n, lo, strict) {
    var out = [], g = strict ? 1 : 0
    for (var a = lo || 1; a <= n; a++) for (var b = a + g; n - a - b >= b + g; b++) out.push([a, b, n - a - b])
    return out
  }
  function he(p) { return p.join(' 和 ') }
  function dun(p) { return p.join('、') }

  /* 一行分法（3 和 7；1、2、4）别从中间折行 */
  function keep(stem) { return stem.replace(/\d+ 和 \d+；?|\d+、\d+、\d+；?/g, function (t) { return '<span style="white-space:nowrap">' + t + '</span>' }) }

  /* 问「有几种分法」的都长这样 */
  function mkCount(s, v, form, stem, ans, sol, key) {
    return {
      topic: 'fendui', variant: v, theme: form, stem: stem, answer: ans, unit: '种',
      ansLabel: '答：一共有', ansSuffix: '种分法。', workLabel: '数一数', listRows: listRows(s),
      solution: sol.concat([{ tag: '答', text: '一共有 ' + ans + ' 种分法。' }]), key: key
    }
  }
  /* 别的问法；rows = 要自己列一遍的，给横格 */
  function mk(v, form, stem, ans, unit, label, suffix, sol, last, key, work, rows) {
    var q = {
      topic: 'fendui', variant: v, theme: form, stem: stem, stemHTML: keep(stem), answer: ans, unit: unit,
      ansLabel: '答：' + label, ansSuffix: suffix, workLabel: work,
      solution: sol.concat([{ tag: '答', text: last }]), key: key
    }
    if (rows) q.listRows = rows
    if (form === 'lou') q.ansFields = ['漏了'] // 要写「3 和 7」，横线长一点
    return q
  }

  /* ================= 分两堆 ================= */
  function twoAll(s) {
    var n = pickN(s), it = U.pick(U.ITEMS), rows = two(n), k = rows.length
    return mkCount(s, 'two', 'all',
      '把 ' + n + ' ' + it.u + it.n + '分成两堆，每堆至少 1 ' + it.u + '（两堆只是换个位置的算同一种），有几种分法？', k, [
        { tag: '想一想', text: '从最小的一堆想起：先分「1 和 ' + (n - 1) + '」，再「2 和 ' + (n - 2) + '」……一行一行往下列。' },
        { tag: '列一列', text: rows.map(he).join('、') + '。再往下的「' + (k + 1) + ' 和 ' + (n - k - 1) + '」跟「' + (n - k - 1) + ' 和 ' + (k + 1) + '」是同一种，不用再列了。' },
        { tag: '数一数', text: '一共列了 ' + k + ' 行，就是 ' + k + ' 种分法。' },
        { tag: '验一验', text: '每行两堆合起来都是 ' + n + ' ' + it.u + '，小堆从 1 数到 ' + k + '，不重不漏 ✓' }
      ], 'two:' + n)
  }
  /* 入门照顺序写，漏的那一行跳过去；提高、挑战打乱行，还有的大堆写在前面 */
  function twoLou(s) {
    var d = lv(s), n = pickN(s), it = U.pick(U.ITEMS), all = two(n), i = R(0, all.length - 1), miss = all[i]
    var shown = all.filter(function (p, j) { return j !== i })
    if (d !== 'L1') shown = U.shuffled(shown).map(function (p) { return U.rand() < 0.5 ? [p[1], p[0]] : p })
    return mk('two', 'lou',
      '把 ' + n + ' ' + it.u + it.n + '分成两堆，每堆至少 1 ' + it.u + '（换个位置的算同一种）。' + U.pick(U.NAMES) + '写了 ' + shown.length + ' 种：' + shown.map(he).join('；') + '。还漏了哪一种？',
      he(miss), '', '漏了', '。', [
        { tag: '想一想', text: '不要东看西看地猜，自己从 1 开始按顺序列一遍，列到一半停，再一行一行对。' },
        { tag: '列一列', text: all.map(he).join('、') + '。一共 ' + all.length + ' 种。' },
        { tag: '对一对', text: '小堆是 ' + miss[0] + ' 的那一行没有写，漏的就是「' + he(miss) + '」。' },
        { tag: '验一验', text: miss[0] + ' + ' + miss[1] + ' = ' + n + ' ✓' }
      ], '漏了「' + he(miss) + '」' + (miss[0] === miss[1] ? '' : '（写成 ' + miss[1] + ' 和 ' + miss[0] + ' 也对）') + '。', 'two:lou:' + n + ':' + miss[0], '对一对', listRows(s))
  }
  function twoChong(s) {
    var n = pickN(s), it = U.pick(U.ITEMS), good = two(n), k = good.length, more = R(1, n - 1 - k)
    var extra = []
    for (var a = k + 1; a <= k + more; a++) extra.push([a, n - a])
    return mk('two', 'chong',
      U.pick(U.NAMES) + '把 ' + n + ' ' + it.u + it.n + '分成两堆，按顺序写：' + good.concat(extra).map(he).join('；') + '。换个位置的算同一种，有几行是多写的？',
      more, '行', '有', '行是多写的。', [
        { tag: '想一想', text: '小堆从 1 往下列，列到前一个数比后一个数大，就是和前面重复了。' },
        { tag: '找一找', text: '写到「' + he(good[k - 1]) + '」就该停。' + extra.map(function (p) { return '「' + he(p) + '」就是「' + p[1] + ' 和 ' + p[0] + '」' }).join('，') + '。' },
        { tag: '数一数', text: '多写了 ' + more + ' 行，真正不同的分法是 ' + k + ' 种。' }
      ], '有 ' + more + ' 行是多写的。', 'two:chong:' + n + ':' + more, '找一找')
  }
  function countMin(s, v, n, m) {
    var it = U.pick(U.ITEMS), df = v === 'differ', rows = two(n, m, df ? 1 : 0), k = rows.length
    if (k < 2) return null
    var nx = rows[k - 1][0] + 1
    var stop = df && n % 2 === 0
      ? '再往下「' + n / 2 + ' 和 ' + n / 2 + '」两堆一样多，不要；后面的就重复了。'
      : '再往下「' + nx + ' 和 ' + (n - nx) + '」就重复了，停。'
    return mkCount(s, v, 'min',
      '把 ' + n + ' ' + it.u + it.n + '分成两堆，每堆至少 ' + m + ' ' + it.u + (df ? '，而且两堆不能一样多' : '') + '（换个位置的算同一种），有几种分法？', k, [
        { tag: '想一想', text: '每堆至少 ' + m + ' ' + it.u + '，小堆就不能从 1 开始，要从 ' + m + ' 开始往下列。' },
        { tag: '列一列', text: rows.map(he).join('、') + '。' + stop },
        { tag: '数一数', text: '一共列了 ' + k + ' 行，就是 ' + k + ' 种分法。' }
      ], v + ':min:' + n + ':' + m)
  }
  function twoMin(s) { return lv(s) === 'L2' ? countMin(s, 'two', R(8, 13), 2) : countMin(s, 'two', R(11, 17), R(2, 4)) }
  function twoDao(s) {
    var k = R(3, 8), max = U.rand() < 0.5, it = U.pick(U.ITEMS), n = max ? 2 * k + 1 : 2 * k
    return mk('two', 'dao',
      '把一些' + it.n + '分成两堆，每堆至少 1 ' + it.u + '（换个位置的算同一种），正好有 ' + k + ' 种分法。这些' + it.n + '最' + (max ? '多' : '少') + '有几' + it.u + '？',
      n, it.u, '最' + (max ? '多' : '少') + '有', it.u + '。', [
        { tag: '想一想', text: '小堆从 1 开始列，有 ' + k + ' 种，最后一行的小堆就是 ' + k + ' ' + it.u + '。' },
        { tag: '列一列', text: '最后一行可以是「' + k + ' 和 ' + k + '」，一共 ' + 2 * k + ' ' + it.u + '；也可以是「' + k + ' 和 ' + (k + 1) + '」，一共 ' + (2 * k + 1) + ' ' + it.u + '。' },
        { tag: '验一验', text: max ? '要是有 ' + (2 * k + 2) + ' ' + it.u + '，还能分成「' + (k + 1) + ' 和 ' + (k + 1) + '」，就有 ' + (k + 1) + ' 种了，太多。' : '要是只有 ' + (2 * k - 1) + ' ' + it.u + '，小堆最多 ' + (k - 1) + ' ' + it.u + '，只有 ' + (k - 1) + ' 种，不够。' }
      ], '最' + (max ? '多' : '少') + '有 ' + n + ' ' + it.u + '。', 'two:dao:' + (max ? 'max' : 'min') + ':' + k, '算一算', listRows(s))
  }

  /* ================= 两堆不一样多 ================= */
  function differAll(s) {
    var n = pickN(s), it = U.pick(U.ITEMS), rows = two(n, 1, 1), k = rows.length
    var evenNote = n % 2 === 0
      ? '注意：「' + n / 2 + ' 和 ' + n / 2 + '」两堆一样多，不符合要求，去掉！'
      : '正好没有能平分的情况，列出来的每行两堆都不一样多。'
    return mkCount(s, 'differ', 'all',
      '把 ' + n + ' ' + it.u + it.n + '分成两堆，每堆至少 1 ' + it.u + '，而且两堆不能一样多（换个位置的算同一种），有几种分法？', k, [
        { tag: '想一想', text: '还是从最小的一堆列起，但多了一条规矩：两堆不能一样多。' },
        { tag: '列一列', text: rows.map(he).join('、') + '。' + evenNote },
        { tag: '数一数', text: '一共列了 ' + k + ' 行，就是 ' + k + ' 种分法。' },
        { tag: '验一验', text: '每行两堆合起来都是 ' + n + ' ' + it.u + '，而且没有一行是平分的 ✓' }
      ], 'differ:' + n)
  }
  function differHua(s) {
    var d = lv(s), h = d === 'L1' ? R(3, 5) : d === 'L2' ? R(4, 6) : R(5, 7), n = 2 * h, more = R(0, Math.min(4, h - 1)), it = U.pick(U.ITEMS)
    var rows = [], cut = more + 1, ex = []
    for (var a = 1; a <= h + more; a++) rows.push([a, n - a])
    for (a = h + 1; a <= h + more; a++) ex.push('「' + a + ' 和 ' + (n - a) + '」')
    return mk('differ', 'hua',
      U.pick(U.NAMES) + '把 ' + n + ' ' + it.u + it.n + '分成两堆，按顺序写：' + rows.map(he).join('；') + '。要求两堆不能一样多，换个位置的算同一种，要划掉几行？',
      cut, '行', '要划掉', '行。', [
        { tag: '想一想', text: '两种要划掉：两堆一样多的，和前面重复的。' },
        { tag: '找一找', text: '「' + h + ' 和 ' + h + '」两堆一样多，划掉' + (ex.length ? '；' + ex.join('') + '前一个数比后一个数大，和前面重复了，也划掉' : '；别的行都不一样多，也没有重复') + '。' },
        { tag: '数一数', text: '要划掉 ' + cut + ' 行，剩下 ' + (h - 1) + ' 种分法。' }
      ], '要划掉 ' + cut + ' 行。', 'differ:hua:' + n + ':' + more, '找一找')
  }
  function differEdge(s) {
    var d = lv(s), n = d === 'L1' ? R(6, 12) : d === 'L2' ? R(9, 16) : R(13, 20), it = U.pick(U.ITEMS), da = U.rand() < 0.5
    var rows = two(n, 1, 1), last = rows[rows.length - 1], ans = da ? last[1] : last[0]
    var ask = da ? '多的那堆最少有' : '少的那堆最多有'
    return mk('differ', da ? 'da' : 'xiao',
      '把 ' + n + ' ' + it.u + it.n + '分成两堆，两堆不能一样多。' + ask + '几' + it.u + '？',
      ans, it.u, ask, it.u + '。', [
        { tag: '想一想', text: '从 1 开始往下列，少的那堆越来越多，多的那堆越来越少，要找最后一行。' },
        { tag: '列一列', text: rows.map(he).join('、') + '。' + (n % 2 ? '再往下「' + (last[0] + 1) + ' 和 ' + last[0] + '」就重复了，停。' : '再往下「' + n / 2 + ' 和 ' + n / 2 + '」一样多，不行，停。') },
        { tag: '看一看', text: '最后一行是「' + he(last) + '」，' + (da ? '多' : '少') + '的那堆是 ' + ans + ' ' + it.u + '。' }
      ], ask + ' ' + ans + ' ' + it.u + '。', 'differ:' + (da ? 'da' : 'xiao') + ':' + n, '看一看', listRows(s))
  }
  function differCha(s) {
    var n = lv(s) === 'L2' ? R(8, 13) : R(11, 17), g = R(3, 5), it = U.pick(U.ITEMS), rows = two(n, 1, g), k = rows.length
    if (k < 2) return null
    var last = rows[k - 1], nx = [last[0] + 1, last[1] - 1], df = nx[1] - nx[0]
    return mkCount(s, 'differ', 'cha',
      '把 ' + n + ' ' + it.u + it.n + '分成两堆，每堆至少 1 ' + it.u + '，多的那堆至少要比少的那堆多 ' + g + ' ' + it.u + '，有几种分法？', k, [
        { tag: '想一想', text: '小堆从 1 开始往下列，每列一行看一看：大堆是不是还多 ' + g + ' ' + it.u + '或更多？不够了就停。' },
        { tag: '列一列', text: rows.map(function (p) { return he(p) + '（多 ' + (p[1] - p[0]) + '）' }).join('、') + '。再往下「' + he(nx) + '」' + (df > 0 ? '只多 ' + df : df === 0 ? '一样多' : '重复了') + '，停。' },
        { tag: '数一数', text: '一共列了 ' + k + ' 行，就是 ' + k + ' 种分法。' }
      ], 'differ:cha:' + n + ':' + g)
  }

  /* ================= 分三堆 ================= */
  var RANGE3 = { L1: [6, 9], L2: [7, 10], L3: [8, 10] }
  function threeAll(s) {
    var r = RANGE3[lv(s)], n = R(r[0], r[1]), it = U.pick(U.ITEMS), rows = three(n), k = rows.length
    return mkCount(s, 'three', 'all',
      '把 ' + n + ' ' + it.u + it.n + '分成三堆，每堆至少 1 ' + it.u + '（只是换位置的算同一种），有几种分法？', k, [
        { tag: '想一想', text: '定个规矩再列：三堆从小到大排，后面的堆不能比前面的小，这样换位置的就不会重复出现。' },
        { tag: '列一列', text: rows.map(dun).join('；') + '。' },
        { tag: '数一数', text: '一共列了 ' + k + ' 行，就是 ' + k + ' 种分法。' },
        { tag: '验一验', text: '第一堆从 1 试到 ' + Math.floor(n / 3) + '，每行三堆合起来都是 ' + n + ' ' + it.u + '，不重不漏 ✓' }
      ], 'three:' + n)
  }
  function threeYi(s) {
    var d = lv(s), n = d === 'L1' ? R(6, 11) : d === 'L2' ? R(9, 13) : R(12, 16), a = d === 'L1' ? R(1, 2) : R(1, 3), it = U.pick(U.ITEMS)
    var rows = three(n).filter(function (p) { return p[0] === a }), k = rows.length
    if (k < 2 || k > 6) return null
    var last = rows[k - 1]
    return mkCount(s, 'three', 'yi',
      '把 ' + n + ' ' + it.u + it.n + '分成三堆，从小到大排好（可以有一样多的）。第一堆是 ' + a + ' ' + it.u + '，有几种分法？', k, [
        { tag: '想一想', text: '第一堆拿走 ' + a + ' ' + it.u + '，还剩 ' + n + ' − ' + a + ' = ' + (n - a) + '（' + it.u + '）分给后两堆；第二堆不能比第一堆小，从 ' + a + ' 开始列。' },
        { tag: '列一列', text: rows.map(dun).join('；') + '。再往下是 ' + a + '、' + (last[1] + 1) + '、' + (last[2] - 1) + '，第三堆比第二堆小了，停。' },
        { tag: '数一数', text: '一共列了 ' + k + ' 行，就是 ' + k + ' 种分法。' }
      ], 'three:yi:' + n + ':' + a)
  }
  function threeLou(s) {
    var d = lv(s), n = d === 'L1' ? R(6, 8) : d === 'L2' ? R(7, 9) : R(8, 10), it = U.pick(U.ITEMS), all = three(n), i = R(0, all.length - 1), miss = all[i]
    var shown = all.filter(function (p, j) { return j !== i })
    if (d !== 'L1') shown = U.shuffled(shown)
    if (d === 'L3') shown = shown.map(function (p) { return U.shuffled(p) })
    return mk('three', 'lou',
      '把 ' + n + ' ' + it.u + it.n + '分成三堆，每堆至少 1 ' + it.u + '（换位置的算同一种）。' + U.pick(U.NAMES) + '写了 ' + shown.length + ' 种：' + shown.map(dun).join('；') + '。还漏了哪一种？',
      dun(miss), '', '漏了', '。', [
        { tag: '想一想', text: '自己从小到大排着列一遍，再一行一行对。' + (d === 'L3' ? '对的时候，先把写出来的每一行也从小到大排好。' : '') },
        { tag: '列一列', text: all.map(dun).join('；') + '。一共 ' + all.length + ' 种。' },
        { tag: '对一对', text: '没有写的是「' + dun(miss) + '」。' },
        { tag: '验一验', text: miss.join(' + ') + ' = ' + n + ' ✓' }
      ], '漏了「' + dun(miss) + '」' + (miss[0] === miss[2] ? '' : '（三个数换个位置写也对）') + '。', 'three:lou:' + n + ':' + miss.join('-'), '对一对', listRows(s))
  }
  /* 随手写的几行里有重复：真正不同的 m 种，另外多写 e 行（换了位置） */
  function threeQu(s) {
    var d = lv(s), n = d === 'L1' ? R(7, 8) : d === 'L2' ? R(7, 9) : R(8, 10), it = U.pick(U.ITEMS), all = three(n)
    var m = d === 'L1' ? R(2, 3) : d === 'L2' ? R(3, 4) : R(3, 5), e = d === 'L1' ? R(1, 2) : R(2, 3)
    var base = U.shuffled(all).slice(0, m), out = [], used = {}
    base.concat(base.slice(0, e)).forEach(function (p) {
      for (var t = 0; t < 30; t++) { var x = U.shuffled(p), k = x.join('-'); if (!used[k]) { used[k] = 1; out.push(x); return } }
    })
    if (base.length < m || out.length !== m + Math.min(m, e)) return null
    out = U.shuffled(out)
    base.sort(function (x, y) { return x[0] - y[0] || x[1] - y[1] })
    return mk('three', 'qu',
      U.pick(U.NAMES) + '把 ' + n + ' ' + it.u + it.n + '分成三堆，随手写了 ' + out.length + ' 行：' + out.map(dun).join('；') + '。换位置的算同一种，这里其实只有几种？',
      m, '种', '其实只有', '种。', [
        { tag: '想一想', text: '把每一行都从小到大排好，一样的就是重复的。' },
        { tag: '排一排', text: out.map(function (p) { var q = p.slice().sort(function (x, y) { return x - y }); return q.join() === p.join() ? dun(p) : dun(p) + ' → ' + dun(q) }).join('；') + '。' },
        { tag: '数一数', text: '不一样的有：' + base.map(dun).join('；') + '，一共 ' + m + ' 种。' }
      ], '其实只有 ' + m + ' 种。', 'three:qu:' + n + ':' + base.map(function (p) { return p.join('-') }).join('_'), '排一排', listRows(s))
  }
  function threeCond(s, form) {
    var d = lv(s), n = d === 'L2' ? R(9, 11) : R(10, 12), it = U.pick(U.ITEMS), bt = form === 'bt', rows = three(n, bt ? 1 : 2, bt), k = rows.length
    if (k < 2) return null
    return mkCount(s, 'three', form,
      '把 ' + n + ' ' + it.u + it.n + '分成三堆，每堆至少 ' + (bt ? 1 : 2) + ' ' + it.u + (bt ? '，而且三堆都不一样多' : '') + '（换位置的算同一种），有几种分法？', k, [
        { tag: '想一想', text: bt ? '从小到大排，后面的堆不光不能比前面小，也不能和前面一样多，每一堆都要比前一堆多。' : '每堆至少 2 ' + it.u + '，第一堆就从 2 开始；还是从小到大排，后面的堆不能比前面的小。' },
        { tag: '列一列', text: rows.map(dun).join('；') + '。' },
        { tag: '数一数', text: '一共列了 ' + k + ' 行，就是 ' + k + ' 种分法。' }
      ], 'three:' + form + ':' + n + (bt ? '' : ':2'))
  }
  function threeMin(s) { return threeCond(s, 'min') }
  function threeBt(s) { return threeCond(s, 'bt') }

  /* 各档出哪几种问法（写两遍的多出一些） */
  var FORMS = {
    two: { L1: [twoAll, twoAll, twoLou, twoChong], L2: [twoAll, twoAll, twoLou, twoChong, twoMin], L3: [twoAll, twoLou, twoMin, twoMin, twoDao] },
    differ: { L1: [differAll, differAll, differHua, differEdge], L2: [differAll, differAll, differHua, differEdge, differMin, differCha], L3: [differAll, differHua, differEdge, differMin, differCha] },
    three: { L1: [threeAll, threeAll, threeYi, threeLou, threeQu], L2: [threeAll, threeYi, threeLou, threeQu, threeMin, threeBt], L3: [threeAll, threeYi, threeLou, threeQu, threeMin, threeBt] }
  }
  function differMin(s) { return lv(s) === 'L2' ? countMin(s, 'differ', R(8, 13), 2) : countMin(s, 'differ', R(11, 17), R(2, 4)) }
  function gen(v) { return retry(function (s) { return U.pick(FORMS[v][lv(s)])(s) }) }
  function isAll(q) { return q.theme === 'all' } // 讲解页的例题只用最基本的问法，和视频一致

  var FENDUI = {
    id: 'fendui',
    no: '51',
    stage: 'L1',
    name: '分堆与枚举',
    lesson: {
      v2: true,
      type: 'method',
      title: '分堆与枚举 · 方法讲解',
      goal: '会有顺序地列出所有分法：分两堆列到一半停，分三堆从小到大排，不重复也不漏掉。',
      think: {
        q: '把 7 个苹果分成四堆，每堆至少 1 个（只是换位置的算同一种），有几种分法？',
        a: '3 种：1、1、1、4；1、1、2、3；1、2、2、2。还是从小到大排，后面的堆不能比前面小。'
      },
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '7 个苹果分成两堆。小明分成 1 个和 6 个，小红分成 6 个和 1 个，这算两种分法吗？',
            '不算！只是换了个位置，是同一种。那一共有几种？要有顺序地列，才不会重复，也不会漏掉。'
          ],
          figHTML: U.rowsSVG([['小明', '(o) (oooooo)', ''], ['小红', '(oooooo) (o)', '同一种']])
        },
        {
          kind: 'move',
          name: '列到一半停',
          tip: '分两堆：小堆从 1 开始，一行一行往下列，再列就要重复了，停。',
          steps: [
            '7 个分两堆：1 和 6、2 和 5、3 和 4。',
            '再往下是 4 和 3，和 3 和 4 是同一种，停。列了 3 行，就是 3 种。',
            '要是题目说「两堆不能一样多」，就把一样多的那一行划掉：10 个分两堆，5 和 5 不算。'
          ],
          pitfall: '小堆不能比大堆大，一比大堆大就是重复了。每堆至少 2 个的，小堆要从 2 开始列。',
          figHTML: U.rowsSVG([['1 和 6', '(o) (oooooo)', ''], ['2 和 5', '(oo) (ooooo)', ''], ['3 和 4', '(ooo) (oooo)', '停']]),
          variants: ['two', 'differ']
        },
        {
          kind: 'move',
          name: '从小到大排',
          tip: '分三堆，随手写会重复：先说好从小到大排，后面的堆不能比前面的小。',
          steps: [
            '7 个分三堆，第一堆是 1：1、1、5；1、2、4；1、3、3。',
            '再往下是 1、4、2，第三堆比第二堆小了，停。',
            '第一堆是 2：2、2、3。第一堆是 3 就不够分了。一共 4 种。'
          ],
          pitfall: '1、5、1 和 1、1、5 是同一种，从小到大排好，就只会写一次。要找漏了哪种、哪行重复，也先从小到大排好再对。',
          figHTML: U.rowsSVG([['1、1、5', '(o) (o) (ooooo)', ''], ['1、2、4', '(o) (oo) (oooo)', ''], ['1、3、3', '(o) (ooo) (ooo)', ''], ['2、2、3', '(oo) (oo) (ooo)', '']]),
          variants: ['three']
        },
        {
          kind: 'pick',
          rows: [
            ['分成两堆，问几种、漏了哪种、多写了几行', '列到一半停', ['two', 'differ']],
            ['分成三堆，问几种、漏了哪种', '从小到大排', ['three']]
          ]
        },
        { kind: 'chant', chant: '小堆从一起，列到一半停；换位一样的，只能算一种。' }
      ]
    },
    variants: [
      {
        id: 'two',
        setting: 'vFdTwo',
        label: '分两堆（几种分法）',
        idea: '小的那堆从 1 开始，一行一行往下列，列到小堆比大堆还多就该停了 —— 那些都是换了位置的重复；有几行就是几种。',
        gen: gen('two'),
        lessonOk: isAll
      },
      {
        id: 'differ',
        setting: 'vFdDiffer',
        label: '两堆不一样多',
        idea: '还是小堆从 1 往下列，只多守一条规矩：两堆一样多的那行不算，划掉它；总数是单数时本来就没有这一行。',
        gen: gen('differ'),
        lessonOk: isAll
      },
      {
        id: 'three',
        setting: 'vFdThree',
        label: '分三堆',
        idea: '三堆先说好从小到大排：第一堆从 1 试起，第二堆不能比第一堆小，剩下的就是第三堆 —— 换位置的就不会重复。',
        gen: gen('three'),
        lessonOk: isAll
      }
    ],
    generate: function (s) {
      return U.generateFrom(FENDUI.variants, s)
    },
    titleFor: function (s) {
      return '分堆与枚举练习'
    }
  }

  root.SumSum.aoshu.topics.fendui = FENDUI
  root.SumSum.aoshu.topicList.push(FENDUI)
})(typeof window !== 'undefined' ? window : globalThis)
