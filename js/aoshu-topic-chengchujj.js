/**
 * 知识点「乘除巧算（进阶）」（二年级下 03，对照学而思大白本二年级第 1 讲第 1～3、5、9、13 题；拆题笔记 docs/l2/二下-03-乘除巧算进阶.md）。
 * method 四招：好朋友先乘（cou：2 × 5、4 × 25、8 × 125）；看成整十整百再补（bu）；相同的数提出来（ti）；乘除一起，换个顺序先抵消（huan）。只用整十整百去乘，不列多位数竖式。
 * 独立自检 tools/check-aoshu-gen.js 的 checkChengchujj。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('chengchujj', v, o) }
  function J(a) { return a.join(' × ') }

  /* ---------- 第一招：好朋友先乘 ---------- */
  var PAIR = [[2, 5, 10], [4, 25, 100], [8, 125, 1000]]
  function genCou(s) {
    var d = s.difficulty, f = d === 'L1' ? 'yi' : d === 'L2' ? U.pick(['yi', 'liang', 'chai']) : U.pick(['liang', 'chai', 'chai']), p, a, L, T, sol
    if (f === 'yi') {
      p = d === 'L1' ? U.pick([PAIR[0], PAIR[1], PAIR[1]]) : U.pick([PAIR[1], PAIR[2]])
      a = p[2] === 10 ? R(12, 99) : p[2] === 100 ? R(6, 79) : R(3, 9)
      if (a % 10 === 0 || a === 25) return null
      L = U.rand() < 0.5 ? [p[0], a, p[1]] : U.rand() < 0.5 ? [a, p[1], p[0]] : [p[1], a, p[0]]
      T = a * p[2]
      sol = [['找好朋友', p[0] + ' × ' + p[1] + ' = ' + p[2] + '，这两个先乘。'], ['列算式', J(L) + ' = ' + p[0] + ' × ' + p[1] + ' × ' + a + ' = ' + p[2] + ' × ' + a + ' = ' + T + '。']]
    } else if (f === 'liang') {
      var two = U.pick([[PAIR[0], PAIR[1]], [PAIR[0], PAIR[2]], [PAIR[0], PAIR[1]]]), x = two[0], y = two[1]
      a = R(3, 9); if (x[2] * y[2] * a > 90000) return null
      L = U.shuffled([x[0], x[1], y[0], y[1], a]); T = x[2] * y[2] * a
      if (y[2] === 1000 && T > 90000) return null
      sol = [['找好朋友', x[0] + ' × ' + x[1] + ' = ' + x[2] + '，' + y[0] + ' × ' + y[1] + ' = ' + y[2] + '。'], ['列算式', '(' + x[0] + ' × ' + x[1] + ') × (' + y[0] + ' × ' + y[1] + ') × ' + a + ' = ' + x[2] + ' × ' + y[2] + ' × ' + a + ' = ' + T + '。'], ['小窍门', '乘 ' + x[2] + ' 添 ' + String(x[2]).slice(1).length + ' 个 0，乘 ' + y[2] + ' 再添 ' + String(y[2]).slice(1).length + ' 个 0。']]
    } else {
      p = U.pick([[5, 2, 10], [25, 4, 100], [25, 4, 100], [125, 8, 1000]]); a = R(p[0] === 5 ? 6 : d === 'L3' ? 3 : 2, p[0] === 5 ? 25 : 9)
      if (d === 'L2' && p[0] === 125 || a % 10 === 0) return null
      var b = a * p[1]; T = p[2] * a; L = U.rand() < 0.5 ? [p[0], b] : [b, p[0]]
      sol = [['想一想', p[0] + ' 的好朋友是 ' + p[1] + '。' + b + ' 里面藏着 ' + p[1] + '：' + b + ' = ' + p[1] + ' × ' + a + '。'], ['列算式', J(L) + ' = ' + p[0] + ' × ' + p[1] + ' × ' + a + ' = ' + p[2] + ' × ' + a + ' = ' + T + '。']]
    }
    return mk('cou', { theme: f, stem: '用巧办法算一算：　' + J(L) + ' =', ans: T, label: '等于', work: '写出巧算的步骤', sol: sol, key: f + ':' + L.slice().sort().join('*') })
  }

  /* ---------- 第二招：看成整十整百再补 ---------- */
  function genBu(s) {
    var d = s.difficulty, b = d === 'L1' ? U.pick([9, 11]) : d === 'L2' ? U.pick([9, 11, 99, 101]) : U.pick([99, 101, 98, 102]), z = b < 20 ? 10 : 100, c = Math.abs(b - z), a = b < 20 ? R(12, 89) : d === 'L2' ? R(12, 89) : R(c === 1 ? 23 : 12, c === 1 ? 350 : 45), less = b < z, sw = U.rand() < 0.5
    if (a % 10 === 0 || a === b || a % 100 === 0) return null
    var T = a * b
    return mk('bu', {
      theme: '' + b, stem: '用巧办法算一算：　' + (sw ? a + ' × ' + b : b + ' × ' + a) + ' =', ans: T, label: '等于', work: '写出巧算的步骤',
      sol: [
        ['想一想', b + ' 个 ' + a + '，' + (less ? '比 ' + z + ' 个 ' + a + ' 少 ' + c + ' 个 ' + a : '就是 ' + z + ' 个 ' + a + ' 再加 ' + c + ' 个 ' + a) + '。'],
        ['第 1 步', z + ' 个 ' + a + '：' + a + ' × ' + z + ' = ' + a * z + '。'],
        ['第 2 步', (less ? '多算了 ' + c + ' 个 ' + a + '，减掉：' : '再加上 ' + c + ' 个 ' + a + '：') + a * z + (less ? ' − ' : ' + ') + a * c + ' = ' + T + '。'],
        ['小心陷阱', '补的是 ' + c + ' 个 ' + a + '，不是补 ' + c + '。']
      ], key: b + ':' + a
    })
  }

  /* ---------- 第三招：相同的数提出来 ---------- */
  function genTi(s) {
    var d = s.difficulty, f = d === 'L1' ? 'jia' : d === 'L2' ? U.pick(['jia', 'jian', 'yi']) : U.pick(['jia', 'jian', 'yi', 'san']), a, m, n, z, e, how, sg, T
    if (f === 'jia') { z = d === 'L1' ? 10 : U.pick(d === 'L2' ? [10, 100] : [100]); a = d === 'L1' ? R(12, 49) : z === 10 ? R(12, 89) : R(d === 'L2' ? 3 : 12, d === 'L2' ? 9 : 89); m = R(z === 10 ? 2 : 11, z === 10 ? 8 : 89); n = z - m; sg = '+'; if (m === n) return null }
    if (f === 'jian') { z = U.pick(d === 'L2' ? [10] : [10, 100]); a = z === 10 ? R(12, 89) : R(3, 49); n = R(2, 9); m = z + n; sg = '−' }
    if (f === 'yi') { z = d === 'L2' ? 10 : 100; a = z === 10 ? R(12, 89) : R(12, 89); sg = U.pick(['+', '−']); m = sg === '+' ? z - 1 : z + 1; n = 1 }
    if (f === 'san') { a = R(3, 49); m = R(11, 60); n = R(11, 60); z = 100; var k = z - m - n; if (k < 5 || m === n) return null; if (a % 10 === 0) return null; T = a * 100; return mk('ti', { theme: f, stem: '用巧办法算一算：　' + a + ' × ' + m + ' + ' + a + ' × ' + n + ' + ' + a + ' × ' + k + ' =', ans: T, label: '等于', work: '写出巧算的步骤', sol: [['找相同', '三个乘法里都有 ' + a + '，可以合起来数有几个 ' + a + '。'], ['数一数', m + ' + ' + n + ' + ' + k + ' = 100，一共 100 个 ' + a + '。'], ['列算式', a + ' × 100 = ' + T + '。']], key: f + ':' + [a, m, n, k] }) }
    if (a % 10 === 0 || a === m || a === n || a === z) return null
    /* 相同的数写前写后都行 */
    var x = U.rand() < 0.5 ? a + ' × ' + m : m + ' × ' + a, y = f === 'yi' ? '' + a : U.rand() < 0.5 ? a + ' × ' + n : n + ' × ' + a
    T = a * z
    return mk('ti', {
      theme: f, stem: '用巧办法算一算：　' + x + ' ' + sg + ' ' + y + ' =', ans: T, label: '等于', work: '写出巧算的步骤',
      sol: [['找相同', f === 'yi' ? '两边都有 ' + a + '。单独的 ' + a + ' 就是 1 个 ' + a + '。' : '两个乘法里都有 ' + a + '，可以合起来数有几个 ' + a + '。'], ['数一数', m + ' 个 ' + a + (sg === '+' ? ' 加上 ' : ' 减去 ') + n + ' 个 ' + a + '，' + m + ' ' + sg + ' ' + n + ' = ' + z + '，是 ' + z + ' 个 ' + a + '。'], ['列算式', a + ' × ' + z + ' = ' + T + '。']], key: f + sg + ':' + [a, m, n]
    })
  }

  /* ---------- 第四招：换顺序，先抵消 ---------- */
  function genHuan(s) {
    var d = s.difficulty, f = d === 'L1' ? 'dui' : d === 'L2' ? U.pick(['dui', 'chuan']) : U.pick(['chuan', 'xian', 'xian']), a, b, c, T, e, sol
    if (f === 'dui') { /* a×b×c÷b÷c 之类，剩一两个 */
      a = R(2, 9); b = R(2, 9); c = R(2, 9); var g = R(2, d === 'L1' ? 5 : 9)
      if (a === b || b === c || a === c || g === a || g === b || g === c) return null
      T = g ? a * g : a; e = J(U.shuffled(g ? [a, g, b, c] : [a, b, c])) + ' ÷ ' + U.shuffled([b, c]).join(' ÷ ')
      sol = [['想一想', '乘 ' + b + ' 又除以 ' + b + '，等于没变；乘 ' + c + ' 又除以 ' + c + '，也等于没变。'], ['划一划', '把它们都划掉，只剩 ' + (g ? a + ' × ' + g + ' = ' + T : a) + '。']]
    } else if (f === 'chuan') {
      var n = R(6, 9), k = R(2, 4), up = [], dn = [], i
      for (i = 1; i <= n; i++) up.push(i)
      for (i = n; i > k; i--) dn.push(i)
      T = 1; for (i = 2; i <= k; i++) T *= i
      if (U.rand() < 0.4) dn.reverse()
      e = J(up) + ' ÷ ' + dn.join(' ÷ ')
      sol = [['找一找', '前面乘了 ' + (k + 1) + ' 到 ' + n + '，后面又除以 ' + (k + 1) + ' 到 ' + n + '，全部抵消。'], ['划一划', '只剩 ' + J(up.slice(0, k)) + ' = ' + T + '。'], ['小心陷阱', '别从左往右硬算，数会越来越大。']]
    } else { /* 36 × 25 ÷ 9 → 36 ÷ 9 × 25 */
      c = R(3, 9); var h = U.pick([[4, 25], [2, 50], [3, 30], [2, 35], [5, 20], [4, 15], [2, 45], [6, 15], [3, 21], [4, 22]]); a = h[0] * c; b = h[1]; T = h[0] * h[1]
      if (b % c === 0) return null
      var sw = U.rand() < 0.5
      e = (sw ? b + ' × ' + a : a + ' × ' + b) + ' ÷ ' + c
      sol = [['想一想', '先乘数很大。' + a + ' 能被 ' + c + ' 分完，让它们先除。'], ['列算式', a + ' ÷ ' + c + ' × ' + b + ' = ' + h[0] + ' × ' + b + ' = ' + T + '。'], ['小心陷阱', '换位置时，「÷ ' + c + '」要带着前面的除号一起走。']]
    }
    return mk('huan', { theme: f, stem: '用巧办法算一算：　' + e + ' =', ans: T, label: '等于', work: '写出巧算的步骤', sol: sol, key: f + ':' + e })
  }

  var TOPIC = {
    id: 'chengchujj',
    no: '03',
    stage: 'L2B',
    name: '乘除巧算（进阶）',
    lesson: {
      v2: true,
      type: 'method',
      title: '乘除巧算（进阶） · 方法讲解',
      goal: '看到一长串乘除，先不急着算：找好朋友、看成整百、提出相同的数、先抵消。',
      think: { q: '25 × 125 × 32 等于多少？', a: '100000。32 = 4 × 8，把 4 送给 25、8 送给 125：25 × 4 × 125 × 8 = 100 × 1000 = 100000。' },
      sections: [
        { kind: 'hook', paras: ['「四则混合运算」学过乘了又除可以抵消。乘法里还有别的巧办法。', '2 × 37 × 5，从左往右算要先算 74 × 5；要是先算 2 × 5 = 10，再算 37 × 10，一眼就看出是 370。'] },
        { kind: 'move', name: '好朋友先乘', tip: '2 和 5、4 和 25、8 和 125，乘起来是整十、整百、整千。', steps: ['记住三对：2 × 5 = 10，4 × 25 = 100，8 × 125 = 1000。', '几个数连着乘，可以换顺序，让好朋友先乘。', '好朋友藏起来了，就拆：25 × 12 = 25 × 4 × 3。'], pitfall: '拆 12 要拆成 4 × 3，不是 4 + 8，加法不能这样换。', variants: ['cou'] },
        { kind: 'move', name: '看成整十整百，再补', tip: '99 个几，就是 100 个几少 1 个。', steps: ['99 看成 100 − 1，101 看成 100 + 1，9 看成 10 − 1。', '先算 100 个，在后面添两个 0。', '多算了几个就减几个，少算了几个就加几个。'], pitfall: '99 × 23 = 2300 − 23，减的是一个 23，不是减 1。', variants: ['bu'] },
        { kind: 'move', name: '相同的数提出来', tip: '6 个 23 加 4 个 23，就是 10 个 23。', steps: ['找两边都有的那个数。', '把另外两个数加起来（或者相减），看一共有几个它。', '单独一个数，就当成 1 个它。'], pitfall: '23 × 6 + 23 × 4 是 23 × 10，不是 46 × 10。', figHTML: U.rowsSVG([['6 个 23', 'oooooo'], ['4 个 23', 'xxxx'], ['合起来', 'ooooooxxxx']]), variants: ['ti'] },
        { kind: 'move', name: '换个顺序，先抵消', tip: '只有乘除的算式，可以带着前面的符号换位置。', steps: ['乘几又除以几，直接划掉。', '能先除就先除，数会变小。', '换位置时，除号要跟着数一起走。'], pitfall: '算式里有加减号时，不能这样换。', variants: ['huan'] },
        { kind: 'pick', rows: [['几个数连着乘，有 5、25、125', '好朋友先乘', ['cou']], ['乘 9、11、99、101', '看成整十整百，再补', ['bu']], ['两个乘法相加减，有一样的数', '相同的数提出来', ['ti']], ['一串乘，后面又除', '换个顺序，先抵消', ['huan']]] },
        { kind: 'chant', chant: '二五一十四二五，八找一二五做朋友；九九看成一百减，相同提出数个数；乘了又除先划走。' }
      ]
    },
    variants: [
      { id: 'cou', setting: 'vCcjCou', label: '好朋友先乘', idea: '2 × 5、4 × 25、8 × 125 先乘成整十整百整千；藏起来了就把数拆开找。', gen: U.retry(genCou) },
      { id: 'bu', setting: 'vCcjBu', label: '看成整百再补', idea: '99 个几就是 100 个几减 1 个几，101 个几就是 100 个几加 1 个几。', gen: U.retry(genBu) },
      { id: 'ti', setting: 'vCcjTi', label: '相同的数提出来', idea: '几个乘法里有同一个数，就数一数一共有几个它，凑成整十整百个再乘。', gen: U.retry(genTi) },
      { id: 'huan', setting: 'vCcjHuan', label: '换顺序抵消', idea: '乘几又除以几等于没变，先划掉；能先除就先除，带着除号一起换位置。', gen: U.retry(genHuan) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '乘除巧算（进阶）练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.chengchujj = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
