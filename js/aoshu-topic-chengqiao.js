/**
 * 知识点「乘法巧算：拆开凑整」（三年级上 07，对照学而思秘籍 5 级第 13 讲例 2～4、第 1 讲练 13、14；拆题笔记 docs/l3/三上-07-乘法巧算：拆开凑整.md）。
 * method 三招：拆出 4 和 8（chai）；拆成两个数，分开乘（fen）；乘 11，两边一拉（yi）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkChengqiao。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var ID = 'chengqiao', WORK = '写出巧算的步骤'
  function mk(v, o) { o.work = o.work || WORK; return U.makeQ(ID, v, o) }
  function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R(0, i), t = a[i]; a[i] = a[j]; a[j] = t } return a }
  function calc(v, th, e, ans, sol, key) { return mk(v, { theme: th, stem: '用巧办法算一算：　' + e + ' =', ans: ans, label: '等于', sol: sol, key: th + ':' + (key || e) }) }

  function genChai(s) {
    var L = s.difficulty, t = U.pick(L === 'L1' ? ['one'] : L === 'L2' ? ['two', 'two', 'san'] : ['two', 'san', 'si', 'fan']), k, p, fr
    if (t === 'one') {
      p = U.pick([25, 125]); fr = 100 * (p === 25 ? 1 : 10) / p; k = R(3, 12)
      var m = fr * k
      return calc('chai', t, U.rand() < 0.5 ? p + ' × ' + m : m + ' × ' + p, p * m, [['找朋友', p + ' 的好朋友是 ' + fr + '，把 ' + m + ' 拆成 ' + fr + ' × ' + k + '。'], ['算一算', p + ' × ' + fr + ' × ' + k + ' = ' + p * fr + ' × ' + k + ' = ' + p * m + '。']], [p, m])
    }
    if (t === 'two') { /* 25 × 32 × 125：一个数拆成 4 × 8（× 几） */
      k = U.pick(L === 'L2' ? [1, 2, 3] : [1, 2, 3, 5, 7, 9]); var M = 32 * k, T = 100000 * k, o = mix([25, M, 125])
      return calc('chai', t, o.join(' × '), T, [['找朋友', '25 要 4，125 要 8。'], ['拆一拆', M + ' = 4 × 8' + (k > 1 ? ' × ' + k : '') + '。'], ['算一算', '(25 × 4) × (125 × 8)' + (k > 1 ? ' × ' + k : '') + ' = 100 × 1000' + (k > 1 ? ' × ' + k : '') + ' = ' + T + '。'], ['数一数 0', '100 有 2 个 0，1000 有 3 个 0，' + (k > 1 ? '先写 ' + k + '，' : '先写 1，') + '后面跟 5 个 0。']], o.join('×'))
    }
    if (t === 'san') { /* 75、375 也藏着 25、125 */
      var c = U.pick([3, 7, 9]), b = U.pick([25, 125]), f = b === 25 ? 4 : 8, j = R(2, L === 'L2' ? 6 : 12), x = b * c, y = f * j
      if (x > 900 && L === 'L2') return null
      return calc('chai', t, x + ' × ' + y, x * y, [['拆一拆', x + ' = ' + b + ' × ' + c + '，' + y + ' = ' + f + ' × ' + j + '。'], ['先乘朋友', b + ' × ' + f + ' = ' + b * f + '。'], ['算一算', b * f + ' × ' + c + ' × ' + j + ' = ' + b * f + ' × ' + c * j + ' = ' + x * y + '。']])
    }
    if (t === 'si') { /* 5 × 64 × 25 × 125 */
      k = R(1, 3); var N = 64 * k, q = mix([5, N, 25, 125])
      return calc('chai', t, q.join(' × '), 1000000 * k, [['找朋友', '5 要 2，25 要 4，125 要 8。'], ['拆一拆', N + ' = 2 × 4 × 8' + (k > 1 ? ' × ' + k : '') + '。'], ['算一算', '10 × 100 × 1000' + (k > 1 ? ' × ' + k : '') + ' = ' + 1000000 * k + '。']], q.join('×'))
    }
    /* fan：填一个数，正好是整千整万 */
    p = U.pick([25, 125, 5]); fr = p === 25 ? 4 : p === 125 ? 8 : 2; k = R(2, 9); var g = R(2, 9), z = p * fr * k * g
    if (k === g || k * g % 10 === 0) return null
    return mk('chai', { theme: t, stem: '□ 里填几？　' + p + ' × ' + k + ' × □ = ' + z, ans: fr * g, label: '填', sol: [['先看 ' + p, z + ' = ' + p * fr + ' × ' + k * g + '，' + p + ' 要找朋友 ' + fr + '。'], ['再凑', k * g + ' = ' + k + ' × ' + g + '，□ = ' + fr + ' × ' + g + ' = ' + fr * g + '。'], ['验一验', p + ' × ' + k + ' × ' + fr * g + ' = ' + z + ' ✓']], key: t + ':' + [p, k, g] })
  }

  var SET = [
    { a: '上衣', b: '裤子', w: '买 {n} 套校服，每套有一件上衣 {x} 元、一条裤子 {y} 元。' },
    { a: '桌子', b: '椅子', w: '买 {n} 套课桌椅，每套有一张桌子 {x} 元、一把椅子 {y} 元。' },
    { a: '球拍', b: '球', w: '买 {n} 份奖品，每份有一副球拍 {x} 元、一盒球 {y} 元。' }
  ]
  function genFen(s) {
    var L = s.difficulty, t = U.pick(L === 'L1' ? ['kuo', 'jin', 'jin'] : L === 'L2' ? ['jin', 'jian', 'peng'] : ['jian', 'da', 'tao', 'peng']), a, b, c
    function two(x, y, z, sg) { return x + ' × ' + y + ' ' + sg + ' ' + x + ' × ' + z + ' = ' + x * y + ' ' + sg + ' ' + x * z + ' = ' + (sg === '+' ? x * y + x * z : x * y - x * z) + '。' }
    if (t === 'kuo') { a = U.pick([25, 125]); b = U.pick(a === 25 ? [4, 8, 40, 20] : [8, 80, 16]); c = R(1, 9); if (b === c) return null; return calc('fen', t, a + ' × (' + b + ' + ' + c + ')', a * (b + c), [['分开乘', b + ' 个 ' + a + '，再加 ' + c + ' 个 ' + a + '。'], ['算一算', two(a, b, c, '+')]]) }
    if (t === 'jin' || t === 'da') { a = R(12, L === 'L1' ? 49 : 99); c = R(2, L === 'L1' ? 4 : 6); b = t === 'da' ? 1000 : U.pick(L === 'L1' ? [100] : [100, 200, 300]); return calc('fen', t, U.rand() < 0.5 ? a + ' × ' + (b + c) : (b + c) + ' × ' + a, a * (b + c), [['拆成两个数', (b + c) + ' = ' + b + ' + ' + c + '，就是 ' + b + ' 个 ' + a + '，再加 ' + c + ' 个 ' + a + '。'], ['分开乘', two(a, b, c, '+')]], [a, b + c]) }
    if (t === 'jian') { a = R(12, 99); c = R(2, 4); b = U.pick(L === 'L2' ? [100, 200] : [200, 500, 1000]); return calc('fen', t, a + ' × ' + (b - c), a * (b - c), [['看成整百', (b - c) + ' = ' + b + ' − ' + c + '，就是 ' + b + ' 个 ' + a + '，减去 ' + c + ' 个 ' + a + '。'], ['分开乘', two(a, b, c, '−')], ['小心陷阱', '减的是 ' + c + ' 个 ' + a + '，不是减 ' + c + '。']]) }
    if (t === 'peng') { a = U.pick([25, 125]); var f = a === 25 ? 4 : 8, m = 10 * f * R(1, 2); c = U.pick([1, 2, 3, f]); if (U.rand() < 0.3) { if (c === f) return null; return calc('fen', t, a + ' × ' + (m - c), a * (m - c), [['拆成两个数', (m - c) + ' = ' + m + ' − ' + c + '，' + a + ' 和 ' + m + ' 好乘。'], ['分开乘', two(a, m, c, '−')]], [a, m - c]) } return calc('fen', t, a + ' × ' + (m + c), a * (m + c), [['拆成两个数', (m + c) + ' = ' + m + ' + ' + c + '，' + a + ' 和 ' + m + ' 好乘。'], ['分开乘', two(a, m, c, '+')]], [a, m + c]) }
    /* tao：套装 */
    var n = R(12, 60), x = R(3, 9) * 10 + R(1, 9), y = 100 - x, z = U.pick(SET)
    if (y >= x) return null
    return mk('fen', { theme: t, stem: z.w.replace('{n}', n).replace('{x}', x).replace('{y}', y) + '一共要多少元？', ans: n * 100, unit: '元', label: '一共要', suffix: '元。', work: '列式', sol: [['分开想', '可以先算' + z.a + '再算' + z.b + '：' + x + ' × ' + n + ' + ' + y + ' × ' + n + '，数不好乘。'], ['合起来', '先算一份：' + x + ' + ' + y + ' = 100（元）。'], ['算一算', '100 × ' + n + ' = ' + n * 100 + '（元）。']], key: t + ':' + [n, x, z.a] })
  }

  /* 一个数 × 11 的每一步 */
  function ys(n) {
    var d = String(n).split('').map(Number), k = d.length, mid = [], i, ca = false, p = n * 11
    for (i = 1; i < k; i++) { var v = d[i - 1] + d[i]; mid.push(d[i - 1] + ' + ' + d[i] + ' = ' + v); if (v > 9) ca = true }
    return [['两边一拉', '最前面写 ' + d[0] + '，最后面写 ' + d[k - 1] + '。'], ['中间相加', mid.join('，') + '，写在中间。'], ['看进位', ca ? '满十的，向前一位进 1，得 ' + p + '。' : '都没有满十，得 ' + p + '。']]
  }
  function genYi(s) {
    var L = s.difficulty, t = U.pick(L === 'L1' ? ['yi'] : L === 'L2' ? ['yi', 'yi', 'dao'] : ['yi', 'dao', 'bei', 'yao']), n = L === 'L1' ? R(12, 98) : L === 'L2' ? (U.rand() < 0.4 ? R(28, 99) : R(112, 989)) : R(1023, 9876)
    if (/0/.test('' + n)) return null
    var d = String(n).split('').map(Number), ca = d.some(function (x, i) { return i && x + d[i - 1] > 9 })
    if (t === 'yi') { if (L === 'L1' && ca && U.rand() < 0.7) return null; if (L === 'L2' && n < 100 && !ca) return null; return calc('yi', t, U.rand() < 0.7 ? n + ' × 11' : '11 × ' + n, n * 11, ys(n), [n]) }
    n = R(12, L === 'L2' ? 98 : 398); if (/0/.test('' + n)) return null
    if (t === 'dao') return mk('yi', { theme: t, stem: '□ 里填几？　□ × 11 = ' + n * 11, ans: n, label: '填', sol: [['看末位', '得数的末位是 ' + n % 10 + '，□ 的个位也是 ' + n % 10 + '。'], ['一位一位减回去', '中间是相邻两个数字加起来的，从个位往前减，得 ' + n + '。'], ['验一验', n + ' × 11 = ' + n * 11 + ' ✓']], key: t + ':' + n })
    if (t === 'bei') { var k = R(2, 4); if (n > 150) return null; return calc('yi', t, n + ' × ' + 11 * k, n * 11 * k, [['拆一拆', 11 * k + ' = 11 × ' + k + '。'], ['先乘 ' + k, n + ' × ' + k + ' = ' + n * k + '。'], ['再乘 11', n * k + ' × 11 = ' + n * k * 11 + '。']]) }
    n = R(12, 89); if (/0/.test('' + n)) return null
    return calc('yi', t, n + ' × 111', n * 111, [['拆一拆', '111 = 100 + 11。'], ['分开乘', n + ' × 100 + ' + n + ' × 11 = ' + n * 100 + ' + ' + n * 11 + ' = ' + n * 111 + '。']])
  }

  var TOPIC = {
    id: ID,
    no: '07',
    stage: 'L3A',
    name: '乘法巧算：拆开凑整',
    lesson: {
      v2: true,
      type: 'method',
      title: '乘法巧算 · 方法讲解',
      goal: '会把一个数拆成两个数相乘，给 25 和 125 找朋友；会把接近整百的数拆开，分开乘；会很快算出一个数乘 11。',
      think: { q: '32 × 125 × 25 的得数末尾有 5 个 0。把 32 换成 16，末尾有几个 0？', a: '4 个。16 = 8 × 2，125 × 8 = 1000，25 × 2 = 50，1000 × 50 = 50000，末尾有 4 个 0。' },
      sections: [
        { kind: 'hook', paras: ['25 × 32 × 125，三个数挨着乘很麻烦。', '25 最想和 4 乘，125 最想和 8 乘。32 正好是 4 × 8，拆开以后一人一个：100 × 1000 = 100000。', '「乘除巧算（进阶）」学过好朋友先乘，这一课学怎么把好朋友拆出来。'] },
        { kind: 'move', name: '拆出 4 和 8', tip: '4 × 25 = 100，8 × 125 = 1000。没有 4 和 8，就从别的数里拆。', steps: ['看到 25，找一个能拆出 4 的数；看到 125，找一个能拆出 8 的数。', '拆成相乘的样子：32 = 4 × 8，24 = 8 × 3。', '好朋友先乘，剩下的最后乘。'], pitfall: '75 里藏着 25：75 = 25 × 3。375 里藏着 125：375 = 125 × 3。', variants: ['chai'] },
        { kind: 'move', name: '拆成两个数，分开乘', tip: '102 个 36，就是 100 个 36，再加 2 个 36。', steps: ['把一个数拆成好乘的两部分：82 = 80 + 2，98 = 100 − 2。', '两部分都要乘。', '拆的时候是加就加起来，是减就减掉。'], pitfall: '125 × 82 = 125 × 80 + 125 × 2。后面的 2 也要乘 125，不是只加 2。', figHTML: U.rowsSVG([['4 个 6', 'oooooo'], ['', 'oooooo'], ['', 'oooooo'], ['', 'oooooo'], ['2 个 6', 'xxxxxx'], ['', 'xxxxxx']]), variants: ['fen'] },
        { kind: 'move', name: '乘 11，两边一拉', tip: '乘 11 就是 10 个加 1 个，错开一位相加。', steps: ['把这个数的头和尾拉开，写在两边。', '相邻的两个数字相加，写在中间。', '满十了，向前一位进 1。'], pitfall: '75 × 11：7 + 5 = 12，中间写 2，前面的 7 变成 8，得 825，不是 7125。', variants: ['yi'] },
        { kind: 'pick', rows: [['有 25、125、75，还有一个能拆的数', '拆出 4 和 8', ['chai']], ['接近整百，或者一部分好乘', '拆成两个数，分开乘', ['fen']], ['乘 11、22、111', '乘 11，两边一拉', ['yi']]] },
        { kind: 'chant', chant: '二五找四，一二五找八，没有就去拆；接近整百分开乘；乘 11，两边一拉中间加。' }
      ]
    },
    variants: [
      { id: 'chai', setting: 'vCqChai', label: '拆开找朋友', idea: '从别的数里拆出 4 给 25，拆出 8 给 125，好朋友先乘成整百整千。', lessonOk: function (q) { return /^(one|two)$/.test(q.theme) }, gen: U.retry(genChai) },
      { id: 'fen', setting: 'vCqFen', label: '分开乘', idea: '把接近整百的数拆成两部分，两部分都乘一遍，再加起来或者减掉。', lessonOk: function (q) { return q.theme !== 'tao' }, gen: U.retry(genFen) },
      { id: 'yi', setting: 'vCqYi', label: '乘 11', idea: '头和尾写在两边，相邻的数字相加写在中间，满十就向前进 1。', lessonOk: function (q) { return q.theme === 'yi' }, gen: U.retry(genYi) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '乘法巧算练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics[ID] = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
