/**
 * 知识点「排队问题（补充）」（对照学而思 1 级第 17 讲好方法 3～6；拆题笔记 docs/xes-1ji/17-简单的排队问题.md）。
 * 原课「排队问题」（前后各几人求总数、两头第几求总数、已知总数求后面几人）不动，这里只放原课没有的：
 *   第一招 倒过来数：一共 N 人、从前数第 m 个 → 从后数第 N − m + 1 个（dao）。
 *   第二招 两个人：先数两边，之间的人 = 总数 − 两边；从 A 数到 B 再加上 A、B 两个人（liang）。
 *   第三招 两人挨着：先把另一个人换成同一个主角，再两头数减 1（aizhe）。
 * key 带全部数字，tools/check-aoshu-gen.js 的 checkPaiduibc 摆出一整队逐个数，独立重算。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util

  function cap(s) { return { L1: 20, L2: 30, L3: 50 }[s.difficulty || 'L1'] }

  /* 圆点图：groups 依次是 [类型, 个数]（队伍 20 人以内才画） */
  function queue(total, groups, note) {
    if (total > 20) return null
    return {
      rows: [{ label: '队伍', groups: groups.filter(function (g) { return g[1] > 0 }).map(function (g) { return { type: g[0], n: g[1] } }) }],
      note: note
    }
  }

  var SCENES = ['排队做操', '排队买票', '排队上车', '排成一排照相', '排队领午餐']

  /* ---------------- ①倒过来数 ---------------- */
  function genDao(s) {
    var d0 = s.difficulty || 'L1'
    var N = U.randInt(d0 === 'L1' ? 8 : 15, cap(s))
    var m = U.randInt(3, N - 3)
    var nm = U.pickTwoNames()
    var kind = d0 === 'L1' ? 'back' : U.pick(d0 === 'L2' ? ['back', 'back', 'turn'] : ['back', 'turn', 'prev'])
    var stem, ans, who = nm[0], pm = m
    if (kind === 'prev') {
      ans = N - (m - 1) + 1
      pm = m - 1
      who = nm[1]
      stem = N + ' 个小朋友排成一队，' + nm[0] + '从前往后数排第 ' + m + ' 个，' + nm[1] + '就站在' + nm[0] + '前面一个。' + nm[1] + '从后往前数排第几个？'
    } else if (kind === 'turn') {
      ans = N - m + 1
      stem = N + ' 个小朋友排成一列做操，' + nm[0] + '从前往后数排第 ' + m + ' 个。老师喊「向后转」，现在从前往后数，' + nm[0] + '排第几个？'
    } else {
      ans = N - m + 1
      stem = N + ' 个小朋友' + U.pick(SCENES) + '，' + nm[0] + '从前往后数排第 ' + m + ' 个。从后往前数，' + U.pron(nm[0]) + '排第几个？'
    }
    var back = N - pm
    var sol = []
    if (kind === 'prev') sol.push({ tag: '想一想', text: nm[1] + '在' + nm[0] + '前面一个，从前往后数' + nm[1] + '是第 ' + m + ' − 1 = ' + pm + ' 个。' })
    else if (kind === 'turn') sol.push({ tag: '想一想', text: '向后转以后，原来的最后一个变成了第一个 —— 就是问从后往前数' + nm[0] + '排第几。' })
    else sol.push({ tag: '想一想', text: '「第 ' + m + ' 个」包括' + nm[0] + '自己：从前数到' + U.pron(nm[0]) + '一共 ' + m + ' 人。' })
    sol.push({ tag: '列算式', text: who + '后面有：' + N + ' − ' + pm + ' = ' + back + '（人）；从后往前数，数完这 ' + back + ' 人再数到' + who + '：' + back + ' + 1 = ' + ans + '。' })
    sol.push({ tag: '小心陷阱', text: N + ' − ' + pm + ' = ' + back + ' 是' + who + '后面的人数，不是' + who + '排第几，还要加上' + who + '自己。' })
    sol.push({ tag: '验一验', text: '两头数：' + pm + ' + ' + ans + ' − 1 = ' + N + '，正好是总人数 ✓' })
    sol.push({ tag: '答', text: (kind === 'turn' ? '现在' : '从后往前数') + who + '排第 ' + ans + ' 个。' })
    return {
      topic: 'paiduibc', variant: 'dao', stem: stem, answer: ans, unit: '',
      ansLabel: '答：' + who + '排第', ansSuffix: '个。', workLabel: '列算式',
      diagram: queue(N, [['hollow', pm - 1], ['solid', 1], ['hollow', back]], '● 是' + who + '：前面 ' + (pm - 1) + ' 人，后面 ' + back + ' 人；从后数是第 ' + back + ' + 1 = ' + ans + ' 个'),
      solution: sol,
      key: 'dao:' + kind + ',' + N + ',' + m
    }
  }

  /* ---------------- ②两个人：之间 / 从…到… ---------------- */
  function genLiang(s) {
    var d0 = s.difficulty || 'L1'
    var N = U.randInt(d0 === 'L1' ? 10 : 16, cap(s))
    var m = U.randInt(2, N - 6), n = U.randInt(2, N - m - 3)
    var between = N - m - n
    if (between < 2) return null
    var kind = d0 === 'L1' ? U.pick(['between', 'between', 'from']) : U.pick(['between', 'from'])
    var nm = U.pickTwoNames()
    var ans = kind === 'between' ? between : between + 2
    var q = kind === 'between' ? nm[0] + '和' + nm[1] + '之间有几个人？' : '从' + nm[0] + '数到' + nm[1] + '，一共有几个人？'
    var stem = N + ' 个小朋友站成一排，从左往右数' + nm[0] + '是第 ' + m + ' 个，从右往左数' + nm[1] + '是第 ' + n + ' 个。' + q
    var sol = [
      { tag: '想一想', text: '从左边数到' + nm[0] + '一共 ' + m + ' 人（含' + nm[0] + '），从右边数到' + nm[1] + '一共 ' + n + ' 人（含' + nm[1] + '），剩下的都在两人中间。' },
      { tag: '列算式', text: m + ' + ' + n + ' = ' + (m + n) + '（人），' + N + ' − ' + (m + n) + ' = ' + between + '（人）' + (kind === 'from' ? '；从' + nm[0] + '到' + nm[1] + '要把两人也算上：' + between + ' + 2 = ' + ans + '（人）。' : '。') },
      { tag: '小心陷阱', text: kind === 'between' ? '「之间」不包括' + nm[0] + '和' + nm[1] + '，' + between + ' 就是答案，不用再加。' : '「从谁数到谁」两头的人都要数，' + between + ' 只是中间的人，还要加 2。' },
      { tag: '验一验', text: m + ' + ' + between + ' + ' + n + ' = ' + N + '，正好是总人数 ✓' },
      { tag: '答', text: kind === 'between' ? nm[0] + '和' + nm[1] + '之间有 ' + ans + ' 个人。' : '从' + nm[0] + '数到' + nm[1] + '一共有 ' + ans + ' 个人。' }
    ]
    return {
      topic: 'paiduibc', variant: 'liang', stem: stem, answer: ans, unit: '人',
      ansLabel: kind === 'between' ? '答：之间有' : '答：一共有', ansSuffix: '个人。', workLabel: '列算式',
      diagram: queue(N, [['hollow', m - 1], ['solid', 1], ['hollow', between], ['solid', 1], ['hollow', n - 1]], '左边起第一个 ● 是' + nm[0] + '，第二个 ● 是' + nm[1] + '：中间 ' + between + ' 人'),
      solution: sol,
      key: 'liang:' + kind + ',' + N + ',' + m + ',' + n
    }
  }

  /* ---------------- ③两人挨着 ---------------- */
  function genAizhe(s) {
    var d0 = s.difficulty || 'L1'
    var g = d0 === 'L1' ? 1 : d0 === 'L2' ? U.pick([1, -1]) : U.pick([1, -1, 2])
    var m = U.randInt(4, d0 === 'L1' ? 10 : 20), n = U.randInt(4, d0 === 'L1' ? 10 : 24)
    var pB = m + g
    var N = pB + n - 1
    if (N > cap(s) || N < m + 1 || N < 8) return null
    var nm = U.pickTwoNames()
    var rel = g === 1 ? nm[1] + '正好站在' + nm[0] + '后面一个' : g === -1 ? nm[1] + '正好站在' + nm[0] + '前面一个' : nm[1] + '站在' + nm[0] + '后面第二个（中间隔 1 人）'
    var stem = '一队小朋友，从前往后数' + nm[0] + '排第 ' + m + ' 个，从后往前数' + nm[1] + '排第 ' + n + ' 个，' + rel + '。这队一共有几个小朋友？'
    var gTxt = g > 0 ? m + ' + ' + g + ' = ' + pB : m + ' − 1 = ' + pB
    var lo = Math.min(m, pB), hi = Math.max(m, pB)
    return {
      topic: 'paiduibc', variant: 'aizhe', stem: stem, answer: N, unit: '人',
      ansLabel: '答：这队一共有', ansSuffix: '个小朋友。', workLabel: '列算式',
      diagram: queue(N, [['hollow', lo - 1], ['solid', 1], ['hollow', hi - lo - 1], ['solid', 1], ['hollow', N - hi]], '从前数' + nm[0] + '第 ' + m + '，' + nm[1] + '第 ' + pB + '；' + nm[1] + '从后数第 ' + n),
      solution: [
        { tag: '想一想', text: '一个从前数、一个从后数，不是同一个人，不能直接两头相加。先把' + nm[1] + '从前数排第几找出来，变成只有' + nm[1] + '一个主角。' },
        { tag: '第 1 步', text: '从前往后数' + nm[1] + '排第 ' + gTxt + ' 个。' },
        { tag: '第 2 步', text: nm[1] + '从前数第 ' + pB + '、从后数第 ' + n + '，' + nm[1] + '数了两次：' + pB + ' + ' + n + ' − 1 = ' + N + '（人）。' },
        { tag: '小心陷阱', text: '直接算 ' + m + ' + ' + n + ' − 1 = ' + (m + n - 1) + ' 不对，' + m + ' 和 ' + n + ' 数到的不是同一个人。' },
        { tag: '答', text: '这队一共有 ' + N + ' 个小朋友。' }
      ],
      key: 'aizhe:' + m + ',' + n + ',' + g
    }
  }

  /* 讲解页的小队伍图：○ 别人，△ 主角（和讲义的圈圈图一样） */
  function lineSVG(list, style) {
    var W = list.length * 16 + 8
    var s = ['<svg' + (style ? ' style="' + style + '"' : '') + ' viewBox="0 0 ' + W + ' 30" width="' + W * 1.5 + '" height="45">']
    list.forEach(function (c, i) {
      var x = 12 + i * 16
      if (c === 'o') s.push('<circle cx="' + x + '" cy="12" r="5.5" fill="none" stroke="#000" stroke-width="1.4"/>')
      else s.push('<path d="M' + x + ' 5L' + (x + 7) + ' 18H' + (x - 7) + 'Z" fill="#000"/><text x="' + x + '" y="28" font-size="7" text-anchor="middle">' + c + '</text>')
    })
    s.push('</svg>')
    return s.join('')
  }

  var PAIDUIBC = {
    id: 'paiduibc',
    no: '50',
    stage: 'L1',
    name: '排队问题（补充）',
    lesson: {
      v2: true,
      type: 'method',
      title: '排队问题补充 · 方法讲解',
      goal: '会把从前数换成从后数，会算两个人之间有几人、从谁数到谁有几人，会把挨着的两个人换成一个主角。',
      think: {
        q: '一队小朋友，小丽从前往后数排第 5 个，小萍从后往前数排第 5 个，小丽在小萍前面，两人之间有 3 个人。这队一共几人？',
        a: '13 人。从前数到小丽 5 人，中间 3 人，从小萍数到最后 5 人：5 + 3 + 5 = 13。'
      },
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '「排队问题」那一课学过：前后加起来别忘了自己，两头都数到自己要减 1。',
            '这一课队伍里会有两个主角：他们之间有几人？从一个数到另一个一共几人？还会把从前数换成从后数。'
          ],
          figHTML: lineSVG(['o', 'o', '甲', 'o', 'o', 'o', '乙', 'o', 'o'], 'height:12mm;width:auto')
        },
        {
          kind: 'move',
          name: '倒过来数',
          tip: '从后往前数排第几 = 后面的人 + 自己。',
          steps: [
            '「第 m 个」包括自己：从前数到他一共 m 人。',
            '后面的人：总数 − m。',
            '从后往前数排第几：后面的人 + 1。'
          ],
          pitfall: '总数 − m 是后面有几人，不是排第几，还要加上他自己。',
          figHTML: lineSVG(['o', 'o', '甲', 'o', 'o', 'o'], 'height:10mm;width:auto'),
          variants: ['dao']
        },
        {
          kind: 'move',
          name: '两个人，先数两边',
          tip: '一个从左数、一个从右数：两边的人数一减，剩下的就在中间。',
          steps: [
            '从左数到甲一共几人，从右数到乙一共几人，加起来。',
            '总数减去两边，就是两人之间的人（不算甲、乙）。',
            '问「从甲数到乙」，再加上甲、乙两个人。'
          ],
          pitfall: '「之间」不算两头的人；「从谁到谁」两头都要算。',
          figHTML: lineSVG(['o', '甲', 'o', 'o', 'o', '乙', 'o'], 'height:10mm;width:auto'),
          variants: ['liang']
        },
        {
          kind: 'move',
          name: '两人挨着，换成一个主角',
          tip: '一个从前数、一个从后数，又不知道总数：先算另一个人从前数排第几。',
          steps: [
            '看清两人谁在前：乙在甲后面一个，乙从前数就是甲的号 + 1。',
            '这样乙从前数、从后数都知道了，只剩乙一个主角。',
            '两头数都数到乙：相加再减 1。'
          ],
          pitfall: '甲的号和乙的号不能直接相加：数到的不是同一个人。',
          variants: ['aizhe']
        },
        {
          kind: 'pick',
          heading: '用哪一招？',
          rows: [
            ['一个人，从前数换成从后数', '倒过来数', ['dao']],
            ['两个人，知道一共几人，问之间 / 从谁到谁', '两个人，先数两边', ['liang']],
            ['两个人挨着，问一共几人', '两人挨着，换成一个主角', ['aizhe']]
          ]
        },
        { kind: 'chant', chant: '倒着数，后面加自己；两人之间不算俩，从谁到谁加上俩；两人挨着换一个，两头一数减去一。' }
      ]
    },
    variants: [
      { id: 'dao', setting: 'vPbDao', label: '倒过来数（从后数第几）', idea: '从前数第几就是前面连自己几人，总数减掉是后面的人，再加上自己才是从后数第几。', gen: genDao },
      { id: 'liang', setting: 'vPbLiang', label: '两个人之间 / 从谁数到谁', idea: '两边各数到一个人，加起来，总数减去两边就是中间的人；问从谁数到谁再加上这两个人。', gen: genLiang },
      { id: 'aizhe', setting: 'vPbAizhe', label: '两人挨着求总数', idea: '先用「挨着」算出另一个人从前数排第几，变成一个主角两头数，再减 1。', gen: genAizhe }
    ],
    generate: function (s) {
      return U.generateFrom(PAIDUIBC.variants, s)
    },
    titleFor: function (s) {
      return '排队问题补充练习 · ' + cap(s) + '人以内'
    }
  }

  PAIDUIBC._lineSVG = lineSVG
  root.SumSum.aoshu.topics.paiduibc = PAIDUIBC
  root.SumSum.aoshu.topicList.push(PAIDUIBC)
})(typeof window !== 'undefined' ? window : globalThis)
