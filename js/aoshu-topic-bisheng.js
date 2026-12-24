/**
 * 知识点「必胜策略」（二年级下 29，对照学而思秘籍 4 级第 20 讲例 1～5，练 1～14；拆题笔记 docs/l2/二下-29-必胜策略.md）。
 * method 四招：对方拿完，凑成一组（gen）；有余数先拿余数，没余数让别人先（xian）；报数一样分组（bao）；拿最后一个算输，先留 1 个（shu）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkBisheng。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('bisheng', v, o) }
  /* 一排小棒，g = 每组几根（0 不分），first = 最前面先拿走几根 */
  function sticks(n, g, first, cls, last) {
    var per = g ? Math.max(1, Math.floor(18 / g)) * g : 20, s = '', x = 4, y = 3, W = 0, k = 0, i
    for (i = 0; i < n; i++) {
      var inF = i < (first || 0), tail = last && i === n - 1
      s += '<path class="gun" d="M' + x + ' ' + y + 'v16" stroke="#000" stroke-width="2"' + (inF || tail ? ' stroke-dasharray="2.5 2"' : '') + '/>'; W = Math.max(W, x + 4); x += 6.5
      if (inF && i === first - 1) x += 6; else if (!inF && g && ++k % g === 0) { s += '<path d="M' + (x - 6.5 * g - 1) + ' ' + (y + 19) + 'h' + (6.5 * g - 4.5) + '" stroke="#000" stroke-width="1"/>'; x += 6 }
      if (i < n - 1 && (g ? !inF && k && k % per === 0 && k % g === 0 : (i + 1) % per === 0)) { x = 4; y += 26 }
    }
    return U.svgBox(W + 2, y + 23, cls || 'fig-e2', 1.35, s)
  }
  var TH = [['根小棒', '根', '拿', '拿走'], ['颗棋子', '颗', '拿', '拿走'], ['个小球', '个', '拿', '拿走'], ['颗糖', '颗', '拿', '拿走']]
  function rule(n, t, m, lose) { return '有 ' + n + ' ' + t[0] + '，两人轮流拿，每次最少拿 1 ' + t[1] + '，最多拿 ' + m + ' ' + t[1] + '，谁拿到最后一' + t[1] + '谁' + (lose ? '输' : '赢') + '。' }
  function chu(n, g) { var q = Math.floor(n / g), r = n % g; return n + ' ÷ ' + g + ' = ' + q + '（组）' + (r ? '……' + r : '') }

  function genGen(s) {
    var d = s.difficulty, m = R(2, d === 'L1' ? 3 : d === 'L2' ? 5 : 9), g = m + 1, q = R(2, d === 'L3' ? 7 : 5), k = R(1, m), n = q * g, t = U.pick(TH), f = d === 'L1' ? 'zu' : U.pick(['zu', 'sheng'])
    if (f === 'zu') return mk('gen', { theme: f, stem: rule(n, t, m) + '你让对方先拿，对方拿了 ' + k + ' ' + t[1] + '。你想一定赢，该拿几' + t[1] + '？', fig: n <= 24 && t[1] === '根' ? sticks(n) : '', ans: g - k, unit: t[1], label: '该拿', suffix: t[1] + '。', sol: [['凑一组', '1 + ' + m + ' = ' + g + '，对方拿几' + t[1] + '，你都能和他凑成 ' + g + ' ' + t[1] + '。'], ['列算式', chu(n, g) + '，正好分完，每组的最后一' + t[1] + '都归你。'], ['现在', '对方拿了 ' + k + '，你拿 ' + g + ' − ' + k + ' = ' + (g - k) + '（' + t[1] + '）。']], key: f + ':' + [n, m, k] + t[1] + t[0] })
    /* 玩到一半：还剩几根，轮到你 */
    var left = n + k
    return mk('gen', { theme: f, stem: '两人轮流拿' + t[0].slice(1) + '，每次最少拿 1 ' + t[1] + '，最多拿 ' + m + ' ' + t[1] + '，谁拿到最后一' + t[1] + '谁赢。玩到一半，还剩 ' + left + ' ' + t[1] + '，轮到你拿。你想一定赢，该拿几' + t[1] + '？', fig: left <= 24 && t[1] === '根' ? sticks(left) : '', ans: k, unit: t[1], label: '该拿', suffix: t[1] + '。', sol: [['凑一组', '1 + ' + m + ' = ' + g + '，每 ' + g + ' ' + t[1] + '一组。'], ['分一分', chu(left, g) + '（' + t[1] + '）。'], ['拿走余数', '拿 ' + k + ' ' + t[1] + '，剩下的正好 ' + q + ' 组，以后对方拿几' + t[1] + '，你就和他凑成 ' + g + ' ' + t[1] + '。']], key: f + ':' + [left, m] + t[0] })
  }

  function genXian(s) {
    var d = s.difficulty, m = R(2, d === 'L1' ? 4 : d === 'L2' ? 6 : 9), g = m + 1, n = d === 'L1' ? R(7, 20) : d === 'L2' ? R(16, 40) : R(30, 99), r = n % g, t = U.pick(TH), ask = d !== 'L1' && U.rand() < 0.35, head = [['凑一组', '1 + ' + m + ' = ' + g + '，每 ' + g + ' ' + t[1] + '一组。'], ['分一分', chu(n, g) + (r ? '（' + t[1] + '）' : '，没有余数') + '。']], fig = n <= 24 && t[1] === '根' ? sticks(n) : ''
    if (Math.floor(n / g) < 2) return null
    if (ask) { if (r && U.rand() < 0.6) return null; return mk('xian', { theme: 'huo', stem: rule(n, t, m) + '你想一定赢，应该先拿还是后拿？', fig: fig, ans: r ? '先拿' : '后拿', label: '应该', suffix: '。', sol: head.concat([r ? ['有余数', '先拿走余数 ' + r + ' ' + t[1] + '，剩下的正好分完，以后和对方凑成 ' + g + ' ' + t[1] + '，所以先拿。'] : ['没有余数', '让对方先拿，他拿几' + t[1] + '，你就和他凑成 ' + g + ' ' + t[1] + '，最后一' + t[1] + '归你，所以后拿。']]), key: 'huo:' + [n, m] + t[0] }) }
    if (!r) return null
    return mk('xian', { theme: 'ji', stem: rule(n, t, m) + '你先拿，想一定赢，第一次要拿几' + t[1] + '？', fig: fig, ans: r, unit: t[1], label: '第一次要拿', suffix: t[1] + '。', sol: head.concat([['先拿余数', '第一次拿 ' + r + ' ' + t[1] + '，剩下 ' + (n - r) + ' ' + t[1] + '正好分完。'], ['以后', '对方拿几' + t[1] + '，你就和他凑成 ' + g + ' ' + t[1] + '。']]), dia: n <= 36 ? sticks(n, g, r) : '', key: 'ji:' + [n, m] + t[0] })
  }

  function genBao(s) {
    var d = s.difficulty, m = R(2, d === 'L1' ? 3 : d === 'L2' ? 5 : 8), g = m + 1, N = d === 'L1' ? R(10, 20) : d === 'L2' ? R(20, 50) : R(40, 100), r = N % g, f = U.pick(d === 'L1' ? ['ji', 'jie'] : ['ji', 'jie', 'qian']), j = R(2, Math.floor(N / g)), a
    var st = '两人从 1 开始轮流接着报数，每次最少报 1 个数，最多报 ' + m + ' 个数，谁报到 ' + N + ' 谁赢。', h = ['凑一组', '每人一轮，两人合起来可以正好报 ' + g + ' 个数（1 + ' + m + ' = ' + g + '）。']
    if (N < 2 * g) return null
    if (f === 'ji') { if (!r) return null; return mk('bao', { theme: f, stem: st + '你先报，想一定赢，第一次要报几个数？', ans: r, unit: '个', label: '第一次要报', suffix: '个数。', sol: [h, ['分一分', chu(N, g) + '（个）。'], ['先报余数', '先报 ' + r + ' 个数，以后每一轮和对方凑成 ' + g + ' 个数，就能报到 ' + N + '。']], key: f + ':' + [N, m] }) }
    if (f === 'jie') { var at = N - j * g, k = R(1, m); if (at < 1) return null; a = at + k; return mk('bao', { theme: f, stem: st + '你刚刚报到 ' + at + '，对方接着报到 ' + a + '。你想一定赢，这次要报到几？', ans: at + g, label: '要报到', suffix: '。', sol: [h, ['对方报了几个', a + ' − ' + at + ' = ' + k + '（个），你报 ' + g + ' − ' + k + ' = ' + (g - k) + '（个）。'], ['报到几', a + ' + ' + (g - k) + ' = ' + (at + g) + '。'], ['验一验', '从 ' + (at + g) + ' 到 ' + N + ' 还有 ' + (N - at - g) + ' 个数，' + '正好是 ' + (j - 1) + ' 组。']], key: f + ':' + [N, m, at, k] }) }
    a = N - g * U.pick([1, 1, 2]); if (a < g) return null
    var two = a !== N - g
    return mk('bao', { theme: f, stem: st + '要抢到 ' + N + '，往前一个一定要抢到的数是' + (two ? ' ' + (N - g) + '，再往前一个是几？' : '几？'), ans: a, label: '是', suffix: '。', sol: [h, ['倒着想', '抢到 ' + a + '，对方报几个，你都能凑成 ' + g + ' 个，报到 ' + (a + g) + '。'], ['列算式', (two ? N - g : N) + ' − ' + g + ' = ' + a + '。']], key: f + ':' + [N, m, two] })
  }

  function genShu(s) {
    var d = s.difficulty, m = R(2, d === 'L1' ? 3 : d === 'L2' ? 5 : 9), g = m + 1, n = d === 'L1' ? R(8, 18) : d === 'L2' ? R(15, 40) : R(30, 90), r = (n - 1) % g, t = U.pick(TH), ask = d !== 'L1' && U.rand() < 0.35, head = [['留 1 ' + t[1], '最后一' + t[1] + '要留给对方：' + n + ' − 1 = ' + (n - 1) + '。'], ['分一分', '1 + ' + m + ' = ' + g + '，' + chu(n - 1, g) + (r ? '（' + t[1] + '）' : '，没有余数') + '。']]
    if (Math.floor((n - 1) / g) < 2) return null
    if (ask) { if (r && U.rand() < 0.6) return null; return mk('shu', { theme: 'huo', stem: rule(n, t, m, 1) + '你想一定赢，应该先拿还是后拿？', ans: r ? '先拿' : '后拿', label: '应该', suffix: '。', sol: head.concat([r ? ['有余数', '先拿走 ' + r + ' ' + t[1] + '，以后和对方凑成 ' + g + ' ' + t[1] + '，最后 1 ' + t[1] + '留给对方，所以先拿。'] : ['没有余数', '让对方先拿，你和他凑成 ' + g + ' ' + t[1] + '，最后 1 ' + t[1] + '留给对方，所以后拿。']]), key: 'huo:' + [n, m] + t[0] }) }
    if (!r) return null
    return mk('shu', { theme: 'ji', stem: rule(n, t, m, 1) + '你先拿，想一定赢，第一次要拿几' + t[1] + '？', fig: n <= 24 && t[1] === '根' ? sticks(n) : '', ans: r, unit: t[1], label: '第一次要拿', suffix: t[1] + '。', sol: head.concat([['先拿余数', '第一次拿 ' + r + ' ' + t[1] + '，以后对方拿几' + t[1] + '，你就和他凑成 ' + g + ' ' + t[1] + '，最后 1 ' + t[1] + '留给对方。']]), dia: n <= 36 ? sticks(n, g, r, 'fig-e2', true) : '', key: 'ji:' + [n, m] + t[0] })
  }

  var TOPIC = {
    id: 'bisheng',
    no: '29',
    stage: 'L2B',
    name: '必胜策略',
    lesson: {
      v2: true,
      type: 'method',
      title: '必胜策略 · 方法讲解',
      goal: '知道每轮和对方凑成一组就能赢；会算先拿几个；会判断先拿还是后拿；会玩「拿最后一个算输」。',
      think: { q: '两堆小棒，一堆 5 根，一堆 8 根。每次从一堆里拿，想拿几根都行，谁拿到最后一根谁赢。你先拿，怎么赢？', a: '先从 8 根那堆拿走 3 根，两堆一样多。以后对方从一堆拿几根，你就从另一堆拿几根，最后一根一定归你。' },
      sections: [
        { kind: 'hook', paras: ['12 根小棒，两人轮流拿，每次拿 1 根、2 根或 3 根，拿到最后一根赢。', '让对方先拿，有一个办法你每次都能赢！把小棒 4 根 4 根分成组，看出来了吗？'], figHTML: sticks(12, 4) },
        { kind: 'move', name: '对方拿完，凑成一组', tip: '一组 = 1 + 最多能拿几个。', steps: ['算一组有几个：最少的 1 + 最多的。', '对方拿几个，你就拿「一组 − 几个」。', '每组的最后一个都是你的，最后一组也一样。'], pitfall: '一组不是最多能拿的那个数，要再加 1。', variants: ['gen'] },
        { kind: 'move', name: '有余数，先拿余数', tip: '一共几个 ÷ 一组几个，看余数。', steps: ['总数 ÷ 一组几个。', '有余数：你先拿，第一次就拿余数。', '没有余数：让对方先拿。'], pitfall: '拿完余数以后，还要每次凑成一组。', figHTML: sticks(14, 4, 2), variants: ['xian'] },
        { kind: 'move', name: '报数，也一样分组', tip: '报到 30，就像拿 30 个数，拿到最后一个赢。', steps: ['一组 = 1 + 最多报几个。', '总数 ÷ 一组，先报余数那么多个。', '倒着想：从最后的数一组一组往前减，就是要抢的数。'], pitfall: '分清「报几个数」和「报到几」。', variants: ['bao'] },
        { kind: 'move', name: '最后算输，先留 1 个', tip: '最后一个要让对方拿。', steps: ['总数先减 1，这 1 个留给对方。', '剩下的 ÷ 一组几个。', '有余数先拿余数，没余数让对方先。'], pitfall: '先看清楚：拿到最后一个是赢还是输。', figHTML: sticks(15, 4, 2, 'fig-e2', true), variants: ['shu'] },
        { kind: 'pick', rows: [['对方拿了几个，轮到你', '对方拿完，凑成一组', ['gen']], ['还没开始，先拿几个、先拿还是后拿', '有余数，先拿余数', ['xian']], ['轮流报数，抢一个数', '报数，也一样分组', ['bao']], ['拿到最后一个算输', '最后算输，先留 1 个', ['shu']]] },
        { kind: 'chant', chant: '一加最多是一组，对方拿完我来补；有余先把余数拿，没余请他先动手。' }
      ]
    },
    variants: [
      { id: 'gen', setting: 'vBshGen', label: '凑成一组', idea: '一加最多能拿的个数是一组，对方拿几个，你就拿剩下的凑满一组。', gen: U.retry(genGen) },
      { id: 'xian', setting: 'vBshXian', label: '先拿几个', idea: '总数除以一组的个数，有余数就先拿走余数，没余数就让对方先拿。', gen: U.retry(genXian) },
      { id: 'bao', setting: 'vBshBao', label: '抢报数', idea: '报到几就像拿几个数，照样分组，先报余数，或者从最后倒着减。', gen: U.retry(genBao) },
      { id: 'shu', setting: 'vBshShu', label: '拿最后一个算输', idea: '先留一个给对方，剩下的再分组，有余数先拿余数，没余数后拿。', gen: U.retry(genShu) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '必胜策略练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.bisheng = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
