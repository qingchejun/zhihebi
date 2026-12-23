/**
 * 知识点「数字谜问题（提高篇）」（method 两招，2026-12-23 换新版讲解页；笔记 docs/xes-1ji/老课重做-重叠问题和数字谜（提高篇）.md）：
 *   第一招 个位打头阵：两位数加减，十位、个位各藏一个数字，先推个位（digit 加法带进位，sub 减法带借位）；
 *   第二招 划掉一样的：整个数都藏进符号里，没有个位可看，两条算式比一比（three）。
 * digit / sub 的两个 □ 一个在个位、一个在十位，枚举所有填法，恰好一个解才出。
 * three 三种形式：one 第一条多 1 个 ○；two 多 2 个 ○（提高起）；chain 三条算式三个符号（挑战）。
 * key = digit:A+B:遮法；sub:A-B:遮法；three:形式:各符号的值:问哪个。
 * 竖式里藏数字、三位数在一年级下「竖式数字谜」，一长一短打包（带别的符号）在「图文代换」，这里不出。
 * tools/check-aoshu-gen.js 的 checkShuzimi2 从题干读算式，另写一套穷举重算。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util

  function retry(f) {
    return function (s) {
      for (var i = 0; i < 300; i++) { var x = f(s); if (x) return x }
      return null
    }
  }
  function digitsOf(x) { return { t: Math.floor(x / 10), o: x % 10 } }
  /* 两位数带一个被遮数位：mask='t' → '□5'，mask='o' → '3□' */
  function maskText(d, mask) { return mask === 't' ? '□' + d.o : String(d.t) + '□' }

  /* A、B 各遮一位（一个十位、一个个位），数出 A±B=C 的填法有几种 */
  function countSolutions(da, db, C, maskA, maskB, isSub) {
    var count = 0
    for (var x = maskA === 't' ? 1 : 0; x <= 9; x++) {
      for (var y = maskB === 't' ? 1 : 0; y <= 9; y++) {
        var A = maskA === 't' ? x * 10 + da.o : da.t * 10 + x
        var B = maskB === 't' ? y * 10 + db.o : db.t * 10 + y
        if (isSub ? A - B === C : A + B === C) count++
      }
    }
    return count
  }

  /* 竖式图：rows 三行 [十位, 个位]，box = 'r行c列' 画方框；mark 进位小 1 / 借位点 */
  function colSVG(rows, op, boxes, mark, style) {
    var s = '', X = [36, 64], Y = [30, 52, 80]
    function t(x, y, v, size, b) { return '<text x="' + x + '" y="' + y + '" font-size="' + size + '" text-anchor="middle"' + (b ? ' font-weight="bold"' : '') + '>' + v + '</text>' }
    s += t(X[0], 8, '十位', 9) + t(X[1], 8, '个位', 9) + t(13, 52, op, 18)
    rows.forEach(function (r, i) {
      r.forEach(function (v, j) {
        var b = boxes.indexOf(i + '' + j) >= 0
        if (b) s += '<rect x="' + (X[j] - 9) + '" y="' + (Y[i] - 15.5) + '" width="18" height="18.5" fill="none" stroke="#000" stroke-width="1.2"/>'
        s += t(X[j], Y[i], v, 17, b)
      })
    })
    s += '<path d="M4 60H78" stroke="#000" stroke-width="1.5"/>'
    if (mark === 'carry') s += t(50, 57, '1', 10, 1)
    if (mark === 'borrow') s += '<circle cx="50" cy="16" r="2.4" fill="#000"/>'
    return '<svg style="' + style + '" viewBox="0 0 82 85" width="131" height="136">' + s + '</svg>'
  }
  function colDia(da, db, dc, op, maskA, maskB, mark) {
    return '<div class="sol-diagram">' + colSVG([[da.t, da.o], [db.t, db.o], [dc.t, dc.o]], op, ['0' + (maskA === 't' ? 0 : 1), '1' + (maskB === 't' ? 0 : 1)], mark, 'height:18mm;width:auto') + '</div>'
  }
  /* 进位 / 借位的题占多少：入门三成，提高六成，挑战九成 */
  function want(d) { return U.rand() < { L1: 0.3, L2: 0.6, L3: 0.9 }[d] }

  function pack(variant, op, A, B, C, maskA, maskB, crossed, ones, tens) {
    var da = digitsOf(A), db = digitsOf(B), dc = digitsOf(C), add = op === '+'
    var mA = maskA === 't' ? da.t : da.o, mB = maskB === 't' ? db.t : db.o
    var eq = A + ' ' + op + ' ' + B + ' = ' + C
    return {
      topic: 'shuzimi2', variant: variant,
      stem: '每个 □ 藏着一个数字：' + maskText(da, maskA) + ' ' + op + ' ' + maskText(db, maskB) + ' = ' + C + '。两个 □ 各是几？',
      answer: mA + '、' + mB, unit: '',
      ansLabel: '答：两个 □ 从左到右分别是', ansSuffix: '。',
      diagramHTML: colDia(da, db, dc, op, maskA, maskB, crossed ? (add ? 'carry' : 'borrow') : ''),
      solution: [
        { tag: '想一想', text: '个位对个位，十位对十位，' + (add ? '先算个位，看看有没有满十进 1。' : '先算个位，看看有没有向十位借 1。') },
        { tag: '第 1 步', text: ones },
        { tag: '第 2 步', text: tens },
        { tag: '验一验', text: eq + ' ✓' },
        { tag: '答', text: '两个 □ 从左到右分别是 ' + mA + ' 和 ' + mB + '（' + eq + '）。' }
      ],
      key: variant + ':' + A + (add ? '+' : '-') + B + ':' + maskA + maskB
    }
  }

  /* ---------------- ① 加法 ---------------- */
  function genDigit(s) {
    var A = U.randInt(10, 89), B = U.randInt(10, 99 - A), C = A + B
    var da = digitsOf(A), db = digitsOf(B), dc = digitsOf(C)
    var carry = da.o + db.o >= 10
    if (carry !== want(s.difficulty || 'L1')) return null
    var maskA = U.pick(['t', 'o']), maskB = maskA === 't' ? 'o' : 't'
    if (countSolutions(da, db, C, maskA, maskB, false) !== 1 || !(maskA === 'o' ? db.o : da.o)) return null // 个位加 0 太送分
    var k = maskA === 'o' ? db.o : da.o, m = maskA === 'o' ? da.o : db.o
    var ex = maskA === 'o' ? '□ + ' + k : k + ' + □'
    var ones = carry
      ? '个位：' + ex + '，得数的个位是 ' + dc.o + '。' + dc.o + ' 比 ' + k + ' 小，越加越小，说明满十了：' + ex + ' = ' + (dc.o + 10) + '，□ = ' + m + '，向十位进 1。'
      : '个位：' + ex + ' = ' + dc.o + '，□ = ' + m + '。'
    var tens = '十位：' + (maskA === 't' ? '□ + ' + db.t : da.t + ' + □') + (carry ? ' + 1' : '') + ' = ' + dc.t + (carry ? '（1 是进上来的）' : '') + '，□ = ' + (maskA === 't' ? da.t : db.t) + '。'
    return pack('digit', '+', A, B, C, maskA, maskB, carry, ones, tens)
  }

  /* ---------------- ② 减法 ---------------- */
  function genSub(s) {
    var B = U.randInt(10, 88), C = U.randInt(10, 99 - B), A = B + C
    var da = digitsOf(A), db = digitsOf(B), dc = digitsOf(C)
    var bor = da.o < db.o
    if (bor !== want(s.difficulty || 'L1')) return null
    var maskA = U.pick(['t', 'o']), maskB = maskA === 't' ? 'o' : 't'
    if (countSolutions(da, db, C, maskA, maskB, true) !== 1 || !(maskA === 'o' ? db.o : da.o)) return null
    var ones
    if (maskA === 'o') {
      ones = bor
        ? '个位：□ − ' + db.o + ' = ' + dc.o + '，倒回去加：' + dc.o + ' + ' + db.o + ' = ' + (dc.o + db.o) + '，一个 □ 写不下，说明向十位借了 1 当 10：□ 只写 ' + da.o + '。'
        : '个位：□ − ' + db.o + ' = ' + dc.o + '，□ = ' + da.o + '。'
    } else {
      ones = bor
        ? '个位：' + da.o + ' − □，得数的个位是 ' + dc.o + '。' + dc.o + ' 比 ' + da.o + ' 大，越减越大，说明向十位借了 1 当 10：' + (da.o + 10) + ' − □ = ' + dc.o + '，□ = ' + db.o + '。'
        : '个位：' + da.o + ' − □ = ' + dc.o + '，□ = ' + db.o + '。'
    }
    var tens = '十位：' + (maskA === 't' ? '□' : da.t) + (bor ? ' − 1' : '') + ' − ' + (maskA === 't' ? db.t : '□') + ' = ' + dc.t + (bor ? '（1 是借走的）' : '') + '，□ = ' + (maskA === 't' ? da.t : db.t) + '。'
    return pack('sub', '−', A, B, C, maskA, maskB, bor, ones, tens)
  }

  /* ---------------- ③ 划掉一样的 ---------------- */
  function rep(x, n) { var a = []; for (var i = 0; i < n; i++) a.push(x); return a.join(' + ') }
  function genThree(s) {
    var d = s.difficulty || 'L1', r = U.rand()
    var form = d === 'L1' ? 'one' : d === 'L2' ? (r < 0.4 ? 'two' : 'one') : (r < 0.3 ? 'one' : r < 0.6 ? 'two' : 'chain')
    var top = { L1: 9, L2: 15, L3: 25 }[d], cap = U.diff(s).numMax
    var P = U.pick([['○', '△', '□'], ['△', '○', '□'], ['□', '○', '△']]), X = P[0], Y = P[1], Z = P[2]
    var x = U.randInt(2, form === 'two' ? Math.min(top, 12) : top), y = U.randInt(1, top)
    if (x === y) return null
    var q = { topic: 'shuzimi2', variant: 'three', theme: form, unit: '', ansSuffix: '。' }
    var askX = U.rand() < 0.35, big, small = x + y, sol
    if (form === 'chain') {
      var z = U.randInt(2, top)
      if (z === x || z === y) return null
      big = x + y + z
      if (big > cap) return null
      /* X+Y+Z=big，X+Y=small，Z+Y=z+y：先得 Z，再得 Y，再得 X */
      q.stem = X + ' + ' + Y + ' + ' + Z + ' = ' + big + '，' + X + ' + ' + Y + ' = ' + small + '，' + Z + ' + ' + Y + ' = ' + (z + y) + '。' + X + ' 是几？'
      q.answer = x
      q.solution = [
        { tag: '想一想', text: '第一条和第二条都有 ' + X + ' + ' + Y + '，划掉一样的，第一条只多出 1 个 ' + Z + '。' },
        { tag: '第 1 步', text: Z + ' = ' + big + ' − ' + small + ' = ' + z + '。' },
        { tag: '第 2 步', text: '带进第三条：' + z + ' + ' + Y + ' = ' + (z + y) + '，' + Y + ' = ' + y + '。' },
        { tag: '第 3 步', text: '带进第二条：' + X + ' + ' + y + ' = ' + small + '，' + X + ' = ' + x + '。' },
        { tag: '验一验', text: x + ' + ' + y + ' + ' + z + ' = ' + big + ' ✓' },
        { tag: '答', text: X + ' 是 ' + x + '。' }
      ]
      q.ansLabel = '答：' + X + ' 是'
      q.key = 'three:chain:' + x + ',' + y + ',' + z + ':x'
      return q
    }
    var n = form === 'two' ? 2 : 1
    big = small + (n === 2 ? x + x : x)
    if (big > cap) return null
    var ask = askX ? X : Y
    q.stem = rep(X, n + 1) + ' + ' + Y + ' = ' + big + '，' + X + ' + ' + Y + ' = ' + small + '。' + ask + ' 是几？'
    q.answer = askX ? x : y
    q.ansLabel = '答：' + ask + ' 是'
    sol = [{ tag: '想一想', text: '两条里都有 ' + X + ' + ' + Y + '，划掉一样的，第一条还多出 ' + n + ' 个 ' + X + '。' }]
    sol.push(n === 1
      ? { tag: '第 1 步', text: '多出来的 ' + X + ' = ' + big + ' − ' + small + ' = ' + x + '。' }
      : { tag: '第 1 步', text: X + ' + ' + X + ' = ' + big + ' − ' + small + ' = ' + (x + x) + '，' + x + ' + ' + x + ' = ' + (x + x) + '，所以 ' + X + ' = ' + x + '。' })
    if (!askX) sol.push({ tag: '第 2 步', text: '带进第二条：' + x + ' + ' + Y + ' = ' + small + '，' + Y + ' = ' + small + ' − ' + x + ' = ' + y + '。' })
    sol.push({ tag: '验一验', text: (askX ? '第二条里 ' + Y + ' = ' + small + ' − ' + x + ' = ' + y + '；' : '') + rep(x, n + 1) + ' + ' + y + ' = ' + big + ' ✓' })
    sol.push({ tag: '答', text: ask + ' 是 ' + q.answer + '。' })
    q.solution = sol
    q.key = 'three:' + form + ':' + x + ',' + y + ':' + (askX ? 'x' : 'y')
    return q
  }

  /* 讲解页第二招的图：两条算式上下对齐，一样的部分垫灰、划掉 */
  function strikeSVG(style) {
    function t(x, y, v) { return '<text x="' + x + '" y="' + y + '" font-size="14" text-anchor="middle">' + v + '</text>' }
    function row(xs, y, vs) { return xs.map(function (x, i) { return t(x, y, vs[i]) }).join('') }
    return '<svg style="' + style + '" viewBox="0 0 128 52" width="205" height="83">' +
      '<rect x="37" y="3" width="42" height="46" rx="4" fill="#e4e4e4"/>' +
      row([10, 24, 45, 58, 71, 88, 110], 19, ['○', '+', '○', '+', '△', '=', '14']) + row([45, 58, 71, 88, 110], 43, ['○', '+', '△', '=', '9']) +
      '<path d="M38 14H78M38 38H78" stroke="#000" stroke-width="1.4"/><circle cx="10" cy="14" r="9" fill="none" stroke="#000" stroke-width="1" stroke-dasharray="2.5 2"/></svg>'
  }

  var FIG = 'height:28mm;width:auto'
  var SHUZIMI2 = {
    id: 'shuzimi2',
    no: '13',
    stage: 'L1',
    name: '数字谜问题（提高篇）',
    lesson: {
      v2: true,
      type: 'method',
      title: '数字谜（提高）· 方法讲解',
      goal: '两位数里藏着数字，会从个位开始推，看得出有没有进位、借位；两条符号算式，会划掉一样的再算。',
      think: {
        q: '○ + ○ + △ = 15，○ + △ + △ = 12。○ 和 △ 各是几？',
        a: '○ 是 6，△ 是 3。两条都有 ○ + △，划掉以后，第一条剩 ○，第二条剩 △，所以 ○ 比 △ 大 15 − 12 = 3。把第二条的 ○ 看成 △ 多 3：△ + △ + △ = 12 − 3 = 9，△ = 3，○ = 6。'
      },
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '作业本上滴了两滴墨水：□9 + 4□ = 72。个位上 9 加几，怎么会得 2 呢？越加越小了！',
            '9 + 3 = 12，满十了，个位只写 2，向十位进 1。找到这个秘密，藏起来的数字就能一个一个推出来。'
          ],
          figHTML: colSVG([[2, 9], [4, 3], [7, 2]], '+', ['00', '11'], 'carry', FIG)
        },
        {
          kind: 'move',
          name: '个位打头阵',
          tip: '个位对个位，十位对十位，先推个位，再推十位。',
          steps: [
            '加法看个位：□9 + 4□ = 72，2 比 9 小，越加越小，一定进了 1：9 + 3 = 12。十位：□ + 4 + 1 = 7，□ = 2。',
            '减法看个位：□5 − 2□ = 47，7 比 5 大，越减越大，一定借了 1：15 − 8 = 7。十位：□ − 1 − 2 = 4，□ = 7。',
            '把两个数字放回去，验算一遍。'
          ],
          pitfall: '算十位时，进上来的 1 要加上，借走的 1 要减掉，别忘了。',
          figHTML: colSVG([[7, 5], [2, 8], [4, 7]], '−', ['00', '11'], 'borrow', FIG),
          variants: ['digit', 'sub']
        },
        {
          kind: 'move',
          name: '划掉一样的',
          tip: '整个数都藏进符号里，没有个位可看：把两条算式上下对齐，划掉一样的，看谁多出来。',
          steps: [
            '○ + ○ + △ = 14，○ + △ = 9：两条都有 ○ + △，划掉。',
            '第一条多出 1 个 ○，得数多 14 − 9 = 5，所以 ○ = 5。',
            '带回第二条：5 + △ = 9，△ = 4。'
          ],
          pitfall: '数清楚多出来几个：多出 2 个 ○，就要把多出来的数平分成两份。',
          figHTML: strikeSVG('height:17mm;width:auto'),
          variants: ['three']
        },
        {
          kind: 'pick',
          rows: [
            ['两位数里有的数字看得见，有的藏起来', '个位打头阵', ['digit', 'sub']],
            ['两条算式里全是符号', '划掉一样的', ['three']]
          ]
        },
        { kind: 'chant', chant: '个位打头阵，进一要加上，借一要减掉；两条比一比，一样的划掉。' }
      ]
    },
    variants: [
      {
        id: 'digit',
        setting: 'vSm2Digit',
        label: '加法里藏数字（□5 + 3□）',
        idea: '先推个位：得数的个位比加数小，就是满十进了 1；算十位时，把进上来的 1 加上。',
        gen: retry(genDigit)
      },
      {
        id: 'sub',
        setting: 'vSm2Sub',
        label: '减法里藏数字（□5 − 2□）',
        idea: '先推个位：越减越大，就是向十位借了 1 当 10；算十位时，把借走的 1 减掉。',
        gen: retry(genSub)
      },
      {
        id: 'three',
        setting: 'vSm2Three',
        label: '两条符号算式比一比',
        idea: '两条算式都有的部分划掉，多出来的符号就等于两个得数的差；求出它，再带回去算另一个。',
        lessonOk: function (q) { return q.theme === 'one' && /:y$/.test(q.key) },
        gen: retry(genThree)
      }
    ],
    generate: function (s) {
      return U.generateFrom(SHUZIMI2.variants, s)
    },
    titleFor: function (s) {
      return '数字谜练习（提高）'
    }
  }

  SHUZIMI2._test = { countSolutions: countSolutions, digitsOf: digitsOf, colSVG: colSVG }
  root.SumSum.aoshu.topics.shuzimi2 = SHUZIMI2
  root.SumSum.aoshu.topicList.push(SHUZIMI2)
})(typeof window !== 'undefined' ? window : globalThis)
