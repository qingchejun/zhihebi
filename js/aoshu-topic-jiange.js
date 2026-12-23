/**
 * 知识点「间隔问题」（method 两招，2026-12-23 换新版讲解页）：
 *   第一招 画小图，差个一：两头是谁，谁就多 1 个（锯木头、排一排）；
 *   第二招 楼层相减：从几楼走到几楼，走的层数 = 两个楼层相减（只有从 1 楼出发才正好是减 1）。
 * 变式：①锯木头（段数 ↔ 次数）②爬楼梯（楼层 ↔ 层数）
 *       ③排一排（mid 中间放、back 倒过来求人数、ends 两头也放、all 一共几个；key = row:形式:场景:个数）。
 * key 带全部参数，tools/check-aoshu-gen.js 的 checkFloors 独立重算（排一排把队伍一个一个摆出来数）。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util

  /* 各难度档的数量上限（段数/楼层/人数，太大不真实也画不了图） */
  var CAP = { L1: 12, L2: 20, L3: 50 }

  function cap(s) {
    return CAP[s.difficulty] || CAP.L1
  }

  /* 木头示意图：▂|▂|▂（段数多了画不下就退化成文字描述） */
  function sawArt(segs) {
    if (segs > 12) return ''
    var parts = []
    for (var i = 0; i < segs; i++) parts.push('▂')
    return parts.join('|') + '，'
  }

  /* 变式①锯木头：随机出「锯成 n 段要几次」或「锯 k 次成几段」 */
  function genSaw(s) {
    var c = cap(s)
    if (U.rand() < 0.5) {
      var n = U.randInt(4, c)
      return {
        topic: 'jiange',
        variant: 'saw',
        stem: '一根木头要锯成 ' + n + ' 段，需要锯几次？',
        answer: n - 1,
        unit: '次',
        ansLabel: '答：需要锯',
        ansSuffix: '次。',
        solution: [
          { tag: '想一想', text: '锯 1 次变成 2 段，锯 2 次变成 3 段——锯的次数总比段数少 1。' },
          { tag: '列算式', text: n + ' − 1 = ' + (n - 1) + '（次）。' },
          { tag: '验一验', text: '画一画：' + sawArt(n) + (n - 1) + ' 个锯口「|」正好分出 ' + n + ' 段 ✓' },
          { tag: '答', text: '需要锯 ' + (n - 1) + ' 次。' }
        ],
        key: 'saw:a:' + n
      }
    }
    var k = U.randInt(3, c - 1)
    return {
      topic: 'jiange',
      variant: 'saw',
      stem: '一根木头，锯了 ' + k + ' 次，锯成了几段？',
      answer: k + 1,
      unit: '段',
      ansLabel: '答：锯成了',
      ansSuffix: '段。',
      solution: [
        { tag: '想一想', text: '锯 1 次变成 2 段，锯 2 次变成 3 段——段数总比锯的次数多 1。' },
        { tag: '列算式', text: k + ' + 1 = ' + (k + 1) + '（段）。' },
        { tag: '验一验', text: '画一画：' + sawArt(k + 1) + k + ' 个锯口「|」正好分成 ' + (k + 1) + ' 段 ✓' },
        { tag: '答', text: '锯成了 ' + (k + 1) + ' 段。' }
      ],
      key: 'saw:b:' + k
    }
  }

  /*
   * 变式②爬楼梯：从 a 楼到 n 楼走几层。
   * 只出「从 1 楼出发」的话就是拿楼层减 1，背个口诀就完了；
   * 一半的题从半中间的楼层出发，得真的想明白「层数 = 两个楼层相减」。
   */
  function genStairs(s) {
    var n = U.randInt(5, cap(s))
    var a = U.rand() < 0.5 ? 1 : U.randInt(2, n - 3)
    var name = U.pick(U.NAMES)
    var steps = n - a
    var think =
      a === 1
        ? '从 1 楼到 2 楼才走 1 层楼梯——走的层数总比楼层数少 1。'
        : '从 ' + a + ' 楼到 ' + (a + 1) + ' 楼走 1 层，到 ' + (a + 2) + ' 楼走 2 层——走了几层，就是两个楼层相差几。'
    return {
      topic: 'jiange',
      variant: 'stairs',
      theme: a === 1 ? 'from1' : 'mid',
      stem: name + '从 ' + a + ' 楼走到 ' + n + ' 楼，一共要走几层楼梯？',
      answer: steps,
      unit: '层',
      ansLabel: '答：一共要走',
      ansSuffix: '层楼梯。',
      solution: [
        { tag: '想一想', text: think },
        { tag: '列算式', text: n + ' − ' + a + ' = ' + steps + '（层）。' },
        {
          tag: '验一验',
          text: '从 ' + a + ' 楼数起：到 ' + (a + 1) + ' 楼走 1 层，到 ' + (a + 2) + ' 楼走 2 层……到 ' + n + ' 楼正好走 ' + steps + ' 层 ✓'
        },
        { tag: '答', text: '一共要走 ' + steps + ' 层楼梯。' }
      ],
      key: 'stairs:' + a + ':' + n
    }
  }

  /* ---------- 图：一排东西（○ 是 a，● 是 b；太长就中间画省略号）、锯木头、楼房 ---------- */
  function f1(n) { return +n.toFixed(1) }
  function rowSVG(n, ends, style, cap) {
    /* n 个 ○；ends = 两头也放 ● */
    var seq = []
    if (ends) seq.push(1)
    for (var i = 0; i < n; i++) { seq.push(0); if (i < n - 1 || ends) seq.push(1) }
    if (seq.length > 21) seq = seq.slice(0, 7).concat([2], seq.slice(-6))
    var W = seq.length * 13 + 6
    var s = '<svg style="' + style + '" viewBox="0 0 ' + W + ' ' + (cap ? 27 : 16) + '" width="' + W * 1.6 + '" height="' + (cap ? 43 : 26) + '">'
    seq.forEach(function (k, j) {
      var x = 9.5 + j * 13
      if (k === 2) s += '<text x="' + x + '" y="11" font-size="10" text-anchor="middle">…</text>'
      else s += '<circle cx="' + x + '" cy="8" r="' + (k ? 3.4 : 5) + '" fill="' + (k ? '#000' : '#fff') + '" stroke="#000" stroke-width="1.1"/>'
    })
    if (cap) s += '<text x="' + W / 2 + '" y="25" font-size="7.5" text-anchor="middle">' + cap + '</text>'
    return s + '</svg>'
  }
  function sawSVG(n, style) {
    var u = 26, W = n * u + 8
    var s = '<svg style="' + style + '" viewBox="0 0 ' + W + ' 40" width="' + W * 1.6 + '" height="64"><rect x="4" y="12" width="' + n * u + '" height="14" rx="2" fill="#eee" stroke="#000" stroke-width="1"/>'
    for (var i = 1; i <= n; i++) {
      s += '<text x="' + (4 + (i - 0.5) * u) + '" y="37" font-size="8" text-anchor="middle">' + i + ' 段</text>'
      if (i < n) s += '<path d="M' + (4 + i * u) + ' 9V29" stroke="#000" stroke-width="1.4" stroke-dasharray="2.4 1.4"/><text x="' + (4 + i * u) + '" y="7" font-size="7.5" text-anchor="middle">' + i + '</text>'
    }
    return s + '</svg>'
  }
  /* 楼房：n 层，从 a 楼走到 b 楼的楼梯画粗线，旁边写 1、2、3 层 */
  function houseSVG(n, a, b, style) {
    var fh = 15, H = n * fh + 6, s = '<svg style="' + style + '" viewBox="0 0 86 ' + H + '" width="138" height="' + f1(H * 1.6) + '">'
    for (var i = 1; i <= n; i++) {
      var y = H - 3 - i * fh
      s += '<rect x="3" y="' + y + '" width="62" height="' + fh + '" fill="' + (i === a || i === b ? '#e4e4e4' : '#fff') + '" stroke="#000" stroke-width="0.9"/><text x="13" y="' + (y + 10.5) + '" font-size="7.5" text-anchor="middle">' + i + ' 楼</text>'
    }
    for (i = a; i < b; i++) {
      var y1 = H - 3 - (i - 1) * fh, odd = (i - a) % 2, x1 = odd ? 60 : 28, x2 = odd ? 28 : 60, d = 'M' + x1 + ' ' + y1
      for (var k = 0; k < 4; k++) d += 'v' + -fh / 4 + 'h' + (x2 - x1) / 4
      s += '<path d="' + d + '" fill="none" stroke="#000" stroke-width="1.5"/><text x="76" y="' + (y1 - 4.5) + '" font-size="7.5" text-anchor="middle">' + (i - a + 1) + ' 层</text>'
    }
    return s + '</svg>'
  }

  /* 变式③排一排：a 排成一排，b 放在相邻两个 a 之间 */
  var ROWS = [
    { a: '小朋友', ca: '个', v: '站成一排', two: '两人', put: '放', b: '花', cb: '盆' },
    { a: '灯笼', ca: '个', v: '挂成一排', two: '两个灯笼', put: '挂', b: '气球', cb: '个' },
    { a: '小树', ca: '棵', v: '种成一排', two: '两棵树', put: '插', b: '彩旗', cb: '面' },
    { a: '椅子', ca: '把', v: '摆成一排', two: '两把椅子', put: '放', b: '皮球', cb: '个' }
  ]
  /* 一共几个：两头都是 a，每两个 a 之间站 / 摆 1 个 b，两样都用「个」数 */
  var MIXES = [
    { a: '男生', b: '女生', c: '个', v: '站', all: '一共有几个小朋友', ans: '一共有', suf: '个小朋友', whole: '小朋友站成一排' },
    { a: '红灯笼', b: '黄灯笼', c: '个', v: '挂', all: '一共挂了几个灯笼', ans: '一共挂了', suf: '个灯笼', whole: '灯笼挂成一排' },
    { a: '黑珠子', b: '白珠子', c: '颗', v: '穿', all: '一共穿了几颗珠子', ans: '一共穿了', suf: '颗珠子', whole: '珠子穿成一串' }
  ]

  function genRow(s) {
    var d = s.difficulty
    var form = U.pick(d === 'L3' ? ['mid', 'back', 'ends', 'all', 'all'] : d === 'L2' ? ['mid', 'back', 'ends'] : ['mid', 'mid', 'back'])
    var n = d === 'L3' ? U.randInt(form === 'all' ? 8 : 15, form === 'all' ? 25 : 50) : d === 'L2' ? U.randInt(8, 20) : U.randInt(4, 12)
    var mix = form === 'all', si = U.randInt(0, (mix ? MIXES : ROWS).length - 1), c = (mix ? MIXES : ROWS)[si]
    var stem, ans, unit, ansLabel, ansSuffix, sol, m = n - 1
    if (mix) {
      stem = c.whole + '，两头都是' + c.a + '，每两个' + c.a + '之间' + c.v + ' 1 ' + c.c + c.b + '。' + c.a + '有 ' + n + ' ' + c.c + '，' + c.all + '？'
      ans = n + m; unit = c.c; ansLabel = '答：' + c.ans; ansSuffix = c.suf + '。'
      sol = [
        { tag: '想一想', text: '两头都是' + c.a + '，' + c.a + '就比' + c.b + '多 1 ' + c.c + '。先求' + c.b + '，再把两样加起来。' },
        { tag: '列算式', text: c.b + '：' + n + ' − 1 = ' + m + '（' + c.c + '）；一共：' + n + ' + ' + m + ' = ' + ans + '（' + c.c + '）。' },
        { tag: '小心陷阱', text: m + ' ' + c.c + '只是' + c.b + '，题目问的是一共，别忘了加上' + c.a + '。' }
      ]
    } else {
      var A = c.ca + c.a, B = c.cb + c.b, between = '每相邻' + c.two + '之间' + c.put + ' 1 ' + B
      if (form === 'back') {
        stem = c.a + c.v + '（两头都是' + c.a + '），' + between + '，正好用了 ' + m + ' ' + B + '。这一排有几' + A + '？'
        ans = n; unit = c.ca; ansLabel = '答：这一排有'; ansSuffix = A + '。'
        sol = [
          { tag: '想一想', text: '两头是谁，谁就多 1 个。两头都是' + c.a + '，所以' + c.a + '比' + c.b + '多 1。' },
          { tag: '列算式', text: m + ' + 1 = ' + n + '（' + c.ca + '）。' },
          { tag: '验一验', text: n + ' ' + A + '中间有 ' + n + ' − 1 = ' + m + ' 个空，正好 ' + m + ' ' + B + ' ✓' }
        ]
      } else if (form === 'ends') {
        stem = n + ' ' + A + c.v + '，' + between + '，这一排的两头也各' + c.put + ' 1 ' + B + '。一共要' + c.put + '几' + B + '？'
        ans = n + 1; unit = c.cb; ansLabel = '答：一共要' + c.put; ansSuffix = B + '。'
        sol = [
          { tag: '想一想', text: '两头是谁，谁就多 1 个。这回两头都是' + c.b + '，所以' + c.b + '比' + c.a + '多 1。' },
          { tag: '列算式', text: n + ' + 1 = ' + ans + '（' + c.cb + '）。' },
          { tag: '验一验', text: '中间有 ' + m + ' ' + B + '，两头 2 ' + B + '：' + m + ' + 2 = ' + ans + ' ✓' }
        ]
      } else {
        stem = n + ' ' + A + c.v + '，' + between + '，一共要' + c.put + '几' + B + '？'
        ans = m; unit = c.cb; ansLabel = '答：一共要' + c.put; ansSuffix = B + '。'
        sol = [
          { tag: '想一想', text: c.b + '在' + c.two + '的「中间」，两头都是' + c.a + '。两头是谁，谁就多 1 个，所以' + c.b + '比' + c.a + '少 1。' },
          { tag: '列算式', text: n + ' − 1 = ' + m + '（' + c.cb + '）。' },
          { tag: '验一验', text: m + ' + 1 = ' + n + '，' + c.a + '正好比' + c.b + '多 1 ✓' }
        ]
      }
    }
    sol.push({ tag: '答', text: ansLabel.slice(2) + ' ' + ans + ' ' + ansSuffix })
    return {
      topic: 'jiange',
      variant: 'row',
      theme: form,
      stem: stem,
      answer: ans,
      unit: unit,
      ansLabel: ansLabel,
      ansSuffix: ansSuffix,
      diagramHTML: '<div class="sol-diagram">' + rowSVG(n, form === 'ends', 'height:9.5mm;width:auto', '○ 是' + c.a + '，● 是' + c.b) + '</div>',
      solution: sol,
      key: 'row:' + form + ':' + si + ':' + n
    }
  }

  var JIANGE = {
    id: 'jiange',
    no: '53',
    stage: 'L1',
    name: '间隔问题',
    lesson: {
      v2: true,
      type: 'method',
      title: '间隔问题 · 方法讲解',
      goal: '会画小图看两头：两头是谁，谁就多 1 个；从几楼走到几楼，用两个楼层相减。',
      think: {
        q: '一根木头先锯成 4 段，再把每一段都锯成 2 段（一段一段地锯）。前后一共锯了几次？',
        a: '7 次。先锯成 4 段：4 − 1 = 3 次；4 段每段再锯 1 次，又是 4 次；3 + 4 = 7。验一验：最后有 8 段，8 − 1 = 7。'
      },
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '把一根木头锯成 3 段，要锯 3 次吗？',
            '画一画：第 1 次锯完是 2 段，第 2 次锯完就是 3 段了，只要锯 2 次。锯口在两段的中间，所以比段数少 1 个。'
          ],
          figHTML: sawSVG(3, 'height:17mm;width:auto')
        },
        {
          kind: 'move',
          name: '画小图，差个一',
          tip: '画个小图看两头：两头是谁，谁就多 1 个。',
          steps: [
            '画一个小小的图：木头和锯口，或者人和花，一个隔一个。',
            '看两头是谁：锯木头，两头都是「段」；人中间放花，两头都是人。',
            '两头的多 1 个：求中间的就减 1，求两头的就加 1。'
          ],
          pitfall: '花要是两头也放，两头就变成花了，花反而比人多 1。先看两头，再决定加还是减。',
          figHTML: sawSVG(4, 'height:14mm;width:auto') + '<br>' + rowSVG(5, false, 'height:10mm;width:auto', '○ 5 个人，● 4 盆花'),
          variants: ['saw', 'row']
        },
        {
          kind: 'move',
          name: '楼层相减',
          tip: '从几楼走到几楼，走的层数就是两个楼层相差几。',
          steps: [
            '找到出发的楼层和到的楼层。',
            '大的减小的：从 2 楼到 5 楼，5 − 2 = 3 层。',
            '数一数楼梯：2 到 3、3 到 4、4 到 5，正好 3 层。'
          ],
          pitfall: '从 1 楼出发才正好是「楼层减 1」；从 2 楼、3 楼出发，减 1 就错了。',
          figHTML: houseSVG(5, 2, 5, 'height:30mm;width:auto'),
          variants: ['stairs']
        },
        {
          kind: 'pick',
          rows: [
            ['锯木头、一个隔一个排一排', '画小图，差个一', ['saw', 'row']],
            ['从几楼走到几楼', '楼层相减', ['stairs']]
          ]
        },
        { kind: 'chant', chant: '两头是谁谁多一，画个小图就清晰；从几楼走到几楼，两个楼层减一减。' }
      ]
    },
    variants: [
      {
        id: 'saw',
        setting: 'vJgSaw',
        label: '锯木头（段数与次数）',
        idea: '段数总比锯的次数多 1：题目给段数，就减 1 算出锯几次；题目给次数，就加 1 算出有几段。',
        gen: genSaw
      },
      {
        id: 'stairs',
        setting: 'vJgStairs',
        label: '爬楼梯（楼层与层数）',
        lessonOk: function (q) { return q.theme === 'mid' },
        idea: '从 1 楼爬到 2 楼才走 1 层 —— 走了几层，就是两个楼层相差几：从 1 楼出发就拿楼层减 1，从别的楼层出发就两个楼层相减。',
        gen: genStairs
      },
      {
        id: 'row',
        setting: 'vJgRow',
        label: '排一排（一个隔一个）',
        idea: '看两头是谁，谁就多 1 个：两头是人，花比人少 1；两头也放花，花比人多 1；问一共就两样加起来。',
        lessonOk: function (q) { return q.theme === 'mid' },
        gen: genRow
      }
    ],
    generate: function (s) {
      return U.generateFrom(JIANGE.variants, s)
    },
    titleFor: function (s) {
      return '间隔问题练习'
    }
  }

  JIANGE._test = { rowSVG: rowSVG, sawSVG: sawSVG, houseSVG: houseSVG }
  root.SumSum.aoshu.topics.jiange = JIANGE
  root.SumSum.aoshu.topicList.push(JIANGE)
})(typeof window !== 'undefined' ? window : globalThis)
