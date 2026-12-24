/**
 * 知识点「周期问题：求和与日历」（二年级下 15，对照学而思秘籍 4 级第 10 讲例 3～5，练 6、7、9、10、12、13、15、18；拆题笔记 docs/l2/二下-15-周期问题求和与日历.md）。
 * 旧课「余数的应用（一）」的「星期」移到这一课。method 三招：一组的和 × 几组 + 余下的（he）；从今天算起和再过几天，差一天（xing）；一圈上走，走满一圈回原地（quan）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkZhouqi2。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('zhouqi2', v, o) }
  var W = ['一', '二', '三', '四', '五', '六', '日']
  function chu(N, p, a, b) { var r = N % p; return N + ' ÷ ' + p + ' = ' + Math.floor(N / p) + '（' + a + '）' + (r ? '……' + r + '（' + b + '）' : '') }
  function sum(a) { return a.reduce(function (x, y) { return x + y }, 0) }

  function genHe(s) {
    var d = s.difficulty, p = d === 'L1' ? 3 : d === 'L2' ? R(3, 5) : R(4, 6), g = [], i, f = d === 'L1' ? U.pick(['he', 'ci']) : d === 'L2' ? U.pick(['he', 'ci']) : U.pick(['he', 'ci', 'dao', 'dao'])
    for (i = 0; i < p; i++) g.push(R(1, d === 'L1' ? 5 : 9))
    for (i = 1; i < p; i++) if (p % i === 0 && g.every(function (x, j) { return x === g[j % i] })) return null
    var S = sum(g), q = d === 'L1' ? R(3, 6) : R(4, 9), r = d === 'L1' && f === 'he' ? U.pick([0, 0, 1]) : R(0, p - 1), N = q * p + r, rest = g.slice(0, r), show = g.concat(g).join('、') + '……', pre = '一列数按规律排：' + show
    if (S * q > 250) return null
    var fen = ['分组', p + ' 个一组：' + g.join('、') + '。' + chu(N, p, '组', '个') + '。']
    if (f === 'he') return mk('he', { theme: f, stem: pre + '前 ' + N + ' 个数加起来是几？', ans: S * q + sum(rest), label: '和是', suffix: '。', sol: [fen, ['一组的和', g.join(' + ') + ' = ' + S + '，' + q + ' 组是 ' + S + ' × ' + q + ' = ' + S * q + '。'], r ? ['余下的', '还有 ' + r + ' 个数：' + rest.join(' + ') + (r > 1 ? ' = ' + sum(rest) : '') + '，' + S * q + ' + ' + sum(rest) + ' = ' + (S * q + sum(rest)) + '。'] : ['看余数', '没有余数，正好 ' + q + ' 组，不用再加。']], key: f + ':' + g + ':' + N })
    if (f === 'ci') {
      var x = U.pick(g), w = g.filter(function (y) { return y === x }).length, e = rest.filter(function (y) { return y === x }).length
      return mk('he', { theme: f, stem: pre + '前 ' + N + ' 个数里，' + x + ' 出现了几次？', ans: w * q + e, unit: '次', label: x + ' 出现了', suffix: '次。', sol: [fen, ['一组里', '一组里有 ' + w + ' 个 ' + x + '，' + q + ' 组有 ' + w + ' × ' + q + ' = ' + w * q + '（个）。'], ['余下的', r ? '余下的 ' + r + ' 个是 ' + rest.join('、') + '，' + (e ? '里面有 ' + e + ' 个 ' + x + '，' + w * q + ' + ' + e + ' = ' + (w * q + e) + '（个）。' : '没有 ' + x + '。') : '没有余数，不用再加。']], key: f + ':' + g + ':' + N + ',' + x })
    }
    var T = S * q + sum(rest)
    return mk('he', { theme: f, stem: pre + '从第 1 个数开始往后加，加到第几个数时，和正好是 ' + T + '？', ans: N, unit: '个', label: '加到第', suffix: '个数。', sol: [['一组的和', p + ' 个一组：' + g.join(' + ') + ' = ' + S + '。'], ['看有几组', T + ' ÷ ' + S + ' = ' + q + '（组）' + (T % S ? '……' + T % S : '') + '，' + q + ' 组有 ' + p + ' × ' + q + ' = ' + p * q + '（个）数。'], r ? ['余下的', '还差 ' + sum(rest) + '，从头再加 ' + r + ' 个：' + rest.join(' + ') + (r > 1 ? ' = ' + sum(rest) : '') + '，一共 ' + p * q + ' + ' + r + ' = ' + N + '（个）。'] : ['看余数', '正好加完 ' + q + ' 组，是第 ' + N + ' 个。']], key: f + ':' + g + ':' + N })
  }

  var DAYS = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  function wk(i) { return '星期' + W[((i % 7) + 7) % 7] }
  function step(from, r) { var o = []; for (var i = 1; i <= r; i++) o.push(wk(from + i)); return o.join('、') }
  function genXing(s) {
    var d = s.difficulty, f = U.pick(d === 'L1' ? ['guo', 'suan'] : d === 'L2' ? ['guo', 'suan', 'qian', 'yue'] : ['kua', 'kua', 'yue', 'qian', 'ji']), w = R(0, 6), n = d === 'L1' ? R(9, 30) : d === 'L2' ? R(15, 60) : R(20, 100), q = Math.floor(n / 7), r = n % 7
    if (f === 'guo') return mk('xing', { theme: f, stem: '今天是' + wk(w) + '，再过 ' + n + ' 天是星期几？', ans: wk(w + n), label: '是', suffix: '。', sol: [['想一想', '一个星期 7 天，过 7 天又回到' + wk(w) + '。'], ['列算式', chu(n, 7, '个星期', '天') + '。'], ['看余数', r ? '从' + wk(w) + '往后再数 ' + r + ' 天：' + step(w, r) + '。' : '没有余数，还是' + wk(w) + '。'], ['小心陷阱', '「再过几天」，今天不算，明天才是第 1 天。']], key: f + ':' + w + ',' + n })
    if (f === 'suan') {
      return mk('xing', { theme: f, stem: '今天是' + wk(w) + '，从今天算起，第 ' + n + ' 天是星期几？', ans: wk(w + n - 1), label: '是', suffix: '。', sol: [['想一想', '「从今天算起」，今天就是第 1 天。一组是从' + wk(w) + '到' + wk(w + 6) + '。'], ['列算式', chu(n, 7, '组', '天') + '。'], ['看余数', r ? '余 ' + r + '，是一组里的第 ' + r + ' 天：' + wk(w) + (r > 1 ? '、' + step(w, r - 1) : '') + '。' : '没有余数，是一组里的最后一天，' + wk(w + 6) + '。'], ['小心陷阱', '今天已经算 1 天了，比「再过 ' + n + ' 天」少数 1 天。']], key: f + ':' + w + ',' + n })
    }
    if (f === 'qian') return mk('xing', { theme: f, stem: '今天是' + wk(w) + '，' + n + ' 天前是星期几？', ans: wk(w - (n % 7)), label: '是', suffix: '。', sol: [['想一想', '往前 7 天，也是' + wk(w) + '。'], ['列算式', chu(n, 7, '个星期', '天') + '。'], ['看余数', r ? '从' + wk(w) + '往前倒数 ' + r + ' 天：' + Array.from({ length: r }, function (_, i) { return wk(w - 1 - i) }).join('、') + '。' : '没有余数，还是' + wk(w) + '。']], key: f + ':' + w + ',' + n })
    if (f === 'yue') {
      var m = R(3, 12), a = R(1, 9), b = R(a + 8, DAYS[m]), g = b - a; r = g % 7
      return mk('xing', { theme: f, stem: m + ' 月 ' + a + ' 日是' + wk(w) + '，这个月的 ' + b + ' 日是星期几？', ans: wk(w + g), label: '是', suffix: '。', sol: [['第 1 步', '从 ' + a + ' 日到 ' + b + ' 日，过了 ' + b + ' − ' + a + ' = ' + g + '（天）。'], ['第 2 步', chu(g, 7, '个星期', '天') + '。'], ['看余数', r ? '从' + wk(w) + '往后数 ' + r + ' 天：' + step(w, r) + '。' : '没有余数，也是' + wk(w) + '。']], key: f + ':' + [m, a, b, w] })
    }
    if (f === 'kua') {
      var m1 = R(3, 11), a1 = R(1, 28), b1 = R(1, 28), g1 = DAYS[m1] - a1 + b1; r = g1 % 7
      return mk('xing', { theme: f, stem: m1 + ' 月 ' + a1 + ' 日是' + wk(w) + '，' + (m1 + 1) + ' 月 ' + b1 + ' 日是星期几？（' + m1 + ' 月有 ' + DAYS[m1] + ' 天）', ans: wk(w + g1), label: '是', suffix: '。', sol: [['第 1 步', m1 + ' 月 ' + a1 + ' 日到月底，过 ' + DAYS[m1] + ' − ' + a1 + ' = ' + (DAYS[m1] - a1) + '（天）；再到 ' + (m1 + 1) + ' 月 ' + b1 + ' 日，过 ' + b1 + ' 天。一共 ' + (DAYS[m1] - a1) + ' + ' + b1 + ' = ' + g1 + '（天）。'], ['第 2 步', chu(g1, 7, '个星期', '天') + '。'], ['看余数', r ? '从' + wk(w) + '往后数 ' + r + ' 天：' + step(w, r) + '。' : '没有余数，也是' + wk(w) + '。']], key: f + ':' + [m1, a1, b1, w] })
    }
    var D = U.pick([30, 31]), x = R(0, 6), e = D - 28, has = ((x - w) % 7 + 7) % 7 < e
    return mk('xing', { theme: f, stem: '一个月有 ' + D + ' 天，1 日是' + wk(w) + '。这个月有几个' + wk(x) + '？', ans: has ? 5 : 4, unit: '个', label: '有', suffix: '个' + wk(x) + '。', sol: [['列算式', chu(D, 7, '个星期', '天') + '。4 个星期里，每个星期几都有 4 个。'], ['看余下的', '余下的 ' + e + ' 天从' + wk(w) + '开始：' + wk(w) + '、' + step(w, e - 1) + '。'], ['数一数', has ? '里面有' + wk(x) + '，4 + 1 = 5（个）。' : '里面没有' + wk(x) + '，还是 4 个。']], key: f + ':' + [D, w, x] })
  }

  function ring(n, on) { var s = ''; for (var i = 0; i < n; i++) { var t = i / n * Math.PI * 2 - Math.PI / 2, x = Math.round((42 + 32 * Math.cos(t)) * 10) / 10, y = Math.round((42 + 32 * Math.sin(t)) * 10) / 10; s += '<circle cx="' + x + '" cy="' + y + '" r="8" fill="' + (i === on ? '#ddd' : '#fff') + '" stroke="#000" stroke-width="1.2"/><text x="' + x + '" y="' + (y + 3.8) + '" font-size="10.5" text-anchor="middle">' + (i + 1) + '</text>' } return U.svgBox(84, 84, 'fig-e2', 1.45, s) }
  function genQuan(s) {
    var d = s.difficulty, f = U.pick(d === 'L1' ? ['chuan'] : d === 'L2' ? ['chuan', 'ge', 'zhong'] : ['ge', 'hui', 'hui', 'zhong']), p = R(d === 'L1' ? 5 : 6, d === 'L1' ? 8 : 10), a = d === 'L1' ? 1 : R(1, p), n = d === 'L1' ? R(p + 2, 30) : d === 'L2' ? R(15, 50) : R(20, 80), z, r = n % p
    var body = p + ' 个小朋友围成一圈，按顺序编成 1～' + p + ' 号，'
    if (f === 'chuan') {
      z = (a - 1 + n) % p + 1
      return mk('quan', { theme: f, stem: body + '球在 ' + a + ' 号手里。从 ' + a + ' 号开始，按号码从小到大一个传一个，传了 ' + n + ' 次，球在几号手里？', fig: ring(p, a - 1), ans: z, unit: '号', label: '在', suffix: '号手里。', sol: [['想一想', '传 ' + p + ' 次正好一圈，球又回到 ' + a + ' 号手里。'], ['列算式', chu(n, p, '圈', '次') + '。'], ['看余数', r ? '从 ' + a + ' 号再往后传 ' + r + ' 次：' + Array.from({ length: r }, function (_, i) { return (a + i) % p + 1 }).join('、') + ' 号。' : '没有余数，还在 ' + a + ' 号手里。'], ['小心陷阱', '传 1 次，球就到了下一个人那里，' + a + ' 号自己不算一次。']], key: f + ':' + [p, a, n] })
    }
    if (f === 'zhong') {
      a = R(1, 12); n = d === 'L2' ? R(14, 50) : R(30, 100); r = n % 12; z = (a + n - 1) % 12 + 1
      return mk('quan', { theme: f, stem: '现在时针指着 ' + a + '。再过 ' + n + ' 小时，时针指着几？', ans: z, label: '指着', suffix: '。', sol: [['想一想', '时针走一圈是 12 小时，过 12 小时又指着 ' + a + '。'], ['列算式', chu(n, 12, '圈', '小时') + '。'], ['看余数', r ? '从 ' + a + ' 再走 ' + r + ' 大格，' + (a + r > 12 ? a + ' + ' + r + ' − 12 = ' + z : a + ' + ' + r + ' = ' + z) + '。' : '没有余数，还指着 ' + a + '。']], key: f + ':' + a + ',' + n })
    }
    if (f === 'ge') { /* 每次隔几个 */
      var j = R(2, 3), all = n * j; n = R(8, 25); all = n * j; r = all % p; z = (a - 1 + all) % p + 1
      if (p % j === 0 && p / j < 3) return null
      return mk('quan', { theme: f, stem: body + '球在 ' + a + ' 号手里。每次都往号码大的方向传给后面第 ' + j + ' 个人，传了 ' + n + ' 次，球在几号手里？', fig: ring(p, a - 1), ans: z, unit: '号', label: '在', suffix: '号手里。', sol: [['第 1 步', '每次走 ' + j + ' 格，' + n + ' 次一共走 ' + j + ' × ' + n + ' = ' + all + '（格）。'], ['第 2 步', '走 ' + p + ' 格是一圈：' + chu(all, p, '圈', '格') + '。'], ['看余数', r ? '从 ' + a + ' 号再往后走 ' + r + ' 格，到 ' + z + ' 号。' : '没有余数，回到 ' + a + ' 号。']], key: f + ':' + [p, a, j, n] })
    }
    /* 先往前传，再往回传 */
    var m = R(5, n - 4), df = n - m; r = df % p; z = (a - 1 + df) % p + 1
    return mk('quan', { theme: f, stem: body + '球在 ' + a + ' 号手里。先按号码从小到大传了 ' + n + ' 次，再反过来传了 ' + m + ' 次，球在几号手里？', fig: ring(p, a - 1), ans: z, unit: '号', label: '在', suffix: '号手里。', sol: [['第 1 步', '往回传 1 次，就抵消往前传的 1 次。相当于往前传 ' + n + ' − ' + m + ' = ' + df + '（次）。'], ['第 2 步', df < p ? df + ' 次还不到一圈。' : chu(df, p, '圈', '次') + '。'], ['看余数', r ? '从 ' + a + ' 号往后数 ' + r + ' 个，是 ' + z + ' 号。' : '没有余数，还在 ' + a + ' 号手里。']], key: f + ':' + [p, a, n, m] })
  }

  var TOPIC = {
    id: 'zhouqi2',
    no: '15',
    stage: 'L2B',
    name: '周期问题：求和与日历',
    lesson: {
      v2: true,
      type: 'method',
      title: '求和与日历 · 方法讲解',
      goal: '会算一长串有规律的数加起来是几；会算几天后是星期几；会算在一圈上走到哪里。',
      think: { q: '今年的 6 月 1 日是星期一，明年的 6 月 1 日是星期几？（中间没有 2 月 29 日）', a: '星期二。一年 365 天，365 ÷ 7 = 52……1，多出 1 天，往后数 1 天。' },
      sections: [
        { kind: 'hook', paras: ['今天是星期三，再过 7 天还是星期三，再过 14 天也是星期三。', '那再过 10 天呢？从今天算起的第 10 天呢？这两句话说的不是同一天！'], figHTML: U.rowsSVG([['', '(三四五六日一二)(三四五六日一二)']]) },
        { kind: 'move', name: '一组的和 × 几组，再加余下的', tip: '每一组加起来都一样多。', steps: ['找到几个数一组，先求一组的和。', '看有几组、余几个：组的和 × 组数。', '余下的几个从头数，再加上去。', '问某个数出现几次，也这样算。'], pitfall: '余几是「还有几个数」，不是直接加余数。', variants: ['he'] },
        { kind: 'move', name: '再过几天，和从今天算起', tip: '7 天一个星期，看余数。', steps: ['「再过 10 天」：今天不算，10 ÷ 7 余 3，往后数 3 天。', '「从今天算起第 10 天」：今天是第 1 天，余 3 就是一组里的第 3 天。', '从几日到几日：先相减，求出过了几天。'], pitfall: '「从今天算起第 10 天」比「再过 10 天」早一天。', variants: ['xing'] },
        { kind: 'move', name: '走满一圈回原地', tip: '传够一圈，球又回到原来的人手里。', steps: ['一圈有几个人，就几次一圈。', '用传的次数 ÷ 一圈，看余数。', '从开始的人往后数余下的次数。往回传，就先抵消。'], pitfall: '开始拿球的人不算 1 次。', figHTML: ring(6, 0), variants: ['quan'] },
        { kind: 'pick', rows: [['一长串数加起来，或者出现几次', '一组的和 × 几组，再加余下的', ['he']], ['问是星期几', '再过几天，和从今天算起', ['xing']], ['围成一圈传球、看钟面', '走满一圈回原地', ['quan']]] },
        { kind: 'chant', chant: '一组求和乘组数，余下几个别忘加；再过几天今天不算，从今算起今天是一；转满一圈回原地，只看余数往后移。' }
      ]
    },
    variants: [
      { id: 'he', setting: 'vZq2He', label: '前几个数的和', idea: '先求一组的和，乘组数，再把余下的几个数从头加上去。', gen: U.retry(genHe) },
      { id: 'xing', setting: 'vZq2Xing', label: '星期几', idea: '七天一个星期，用过的天数除以 7，看余数往后数；今天算不算要看清。', gen: U.retry(genXing) },
      { id: 'quan', setting: 'vZq2Quan', label: '一圈上走', idea: '走满一圈回到原地，用次数除以一圈的个数，从起点往后数余下的。', gen: U.retry(genQuan) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '求和与日历练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.zhouqi2 = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
