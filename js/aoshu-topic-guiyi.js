/**
 * 知识点「归一和归总」（三年级上 13，对照学而思 5 级第 8 讲例 1～3；拆题笔记 docs/l3/三上-13-归一和归总.md）。
 * method 两招：先求 1 份是多少（yi）；总数不变，先求总数再重新分（zong 直接问，ti 问提前几天、多用几天）。
 * tools.tu 是解析里的「对应表」，双归一那一课也用。独立自检 tools/check-aoshu-gen.js 的 checkGuiyi。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var ID = 'guiyi'

  /* 对应表：rows 每行几格字；ops[i] 写在第 i 行到第 i+1 行右边的箭头旁 */
  function tu(rows, ops, cls) {
    function tw(t) { return String(t).replace(/[\x00-\x7f]{2}/g, '一').length * 12 + 14 }
    var n = rows[0].length, ws = [], H = 22, s = '', i, j, x
    for (j = 0; j < n; j++) ws.push(Math.max.apply(null, rows.map(function (r) { return tw(r[j]) })))
    var W = ws.reduce(function (a, b) { return a + b }, 0), ow = 0
    for (i = 0; i <= rows.length; i++) s += '<line x1="1" y1="' + (i * H + 1) + '" x2="' + (W + 1) + '" y2="' + (i * H + 1) + '" stroke="#000" stroke-width="1"/>'
    for (x = 1, j = 0; j <= n; j++) { s += '<line x1="' + x + '" y1="1" x2="' + x + '" y2="' + (rows.length * H + 1) + '" stroke="#000" stroke-width="1"/>'; x += ws[j] || 0 }
    rows.forEach(function (r, a) { var y = a * H + 16, x0 = 1; r.forEach(function (t, b) { s += '<text x="' + (x0 + ws[b] / 2) + '" y="' + y + '" font-size="12" text-anchor="middle">' + t + '</text>'; x0 += ws[b] }) })
    ;(ops || []).forEach(function (t, a) {
      if (!t) return
      var y = a * H + 13, X = W + 4
      s += '<path d="M' + X + ' ' + y + 'q9 11 0 20m0 0l1.5 -5.5m-1.5 5.5l5 -3" fill="none" stroke="#000" stroke-width="1.1"/><text x="' + (X + 10) + '" y="' + (y + 14) + '" font-size="12">' + t + '</text>'
      ow = Math.max(ow, tw(t) + 8)
    })
    return U.svgBox(W + ow + 3, rows.length * H + 2, cls || (rows.length > 3 ? 'fig-e3' : 'fig-e2'), 1.25, s)
  }

  /* 谁、做一次的时间、动词、单位、东西、每份大小 */
  var JOB = [
    { w: '服装厂', t: '天', v: '做', u: '套', n: '校服', lo: 12, hi: 60 },
    { w: '工人叔叔', t: '小时', v: '加工', u: '个', n: '零件', lo: 12, hi: 60 },
    { w: '打印机', t: '分钟', v: '打印', u: '页', n: '纸', lo: 12, hi: 40 },
    { w: '修路队', t: '天', v: '修', u: '米', n: '路', lo: 15, hi: 80 },
    { w: '同学们', t: '天', v: '叠', u: '只', n: '纸鹤', lo: 12, hi: 60 },
    { w: '面包店', t: '小时', v: '烤', u: '个', n: '面包', lo: 15, hi: 60 }
  ]
  function mk(v, th, o) { o.theme = th; o.key = th + ':' + o.key; return U.makeQ(ID, v, o) }

  function genYi(s) {
    var L = s.difficulty, j = U.pick(JOB), a = R(3, 9), one = L === 'L1' ? R(6, 12) : R(j.lo, j.hi), th = L === 'L1' ? U.pick(['shun', 'dao']) : L === 'L2' ? U.pick(['shun', 'dao', 'zai']) : U.pick(['hai', 'duo']), b = R(L === 'L1' ? 2 : 10, L === 'L1' ? 12 : 25), T = a * one, B = b * one
    if (a === b || L !== 'L1' && one % 10 === 0) return null
    var head = j.w + ' ' + a + ' ' + j.t + j.v + ' ' + T + ' ' + j.u + j.n, s1 = ['先求 1 份', '1 ' + j.t + j.v + '：' + T + ' ÷ ' + a + ' = ' + one + '（' + j.u + '）。'], key = [j.n, a, one, b].join(',')
    if (th === 'shun') return mk('yi', th, { stem: head + '。照这样算，' + b + ' ' + j.t + '能' + j.v + '多少' + j.u + '？', ans: B, label: '能' + j.v, suffix: j.u + '。', sol: [s1, ['再算几份', b + ' ' + j.t + j.v + '：' + one + ' × ' + b + ' = ' + B + '（' + j.u + '）。']], dia: tu([[a + ' ' + j.t, T + ' ' + j.u], ['1 ' + j.t, one + ' ' + j.u], [b + ' ' + j.t, '？' + j.u]], ['÷ ' + a, '× ' + b]), key: key })
    if (th === 'dao') return mk('yi', th, { stem: head + '。照这样算，' + j.v + ' ' + B + ' ' + j.u + '要多少' + j.t + '？', ans: b, label: '要', suffix: j.t + '。', sol: [s1, ['看有几份', B + ' 里有几个 ' + one + '：' + B + ' ÷ ' + one + ' = ' + b + '（' + j.t + '）。']], dia: tu([[a + ' ' + j.t, T + ' ' + j.u], ['1 ' + j.t, one + ' ' + j.u], ['？' + j.t, B + ' ' + j.u]], ['÷ ' + a, '']), key: key })
    if (th === 'zai') return mk('yi', th, { stem: head + '。照这样再' + j.v + ' ' + b + ' ' + j.t + '，一共能' + j.v + '多少' + j.u + '？', ans: T + B, label: '一共能' + j.v, suffix: j.u + '。', sol: [s1, ['小心陷阱', '「再' + j.v + '」是接着' + j.v + '，一共 ' + a + ' + ' + b + ' = ' + (a + b) + '（' + j.t + '）。'], ['再算几份', one + ' × ' + (a + b) + ' = ' + (T + B) + '（' + j.u + '）。']], dia: tu([[a + ' ' + j.t, T + ' ' + j.u], ['1 ' + j.t, one + ' ' + j.u], [a + b + ' ' + j.t, '？' + j.u]], ['÷ ' + a, '× ' + (a + b)]), key: key })
    if (th === 'hai') return mk('yi', th, { stem: j.w + '要' + j.v + ' ' + (T + B) + ' ' + j.u + j.n + '，' + a + ' ' + j.t + j.v + '了 ' + T + ' ' + j.u + '。照这样算，' + j.v + '完还要多少' + j.t + '？', ans: b, label: '还要', suffix: j.t + '。', sol: [s1, ['还剩多少', (T + B) + ' − ' + T + ' = ' + B + '（' + j.u + '）。'], ['看有几份', B + ' ÷ ' + one + ' = ' + b + '（' + j.t + '）。']], dia: U.barsSVG([{ l: '', s: [[a, a + ' ' + j.t + ' ' + T], [Math.min(b, a * 3), '？' + j.t + ' ' + B, 'd']] }], null, 'fig-e2'), key: key })
    /* duo：第二次比第一次多几份 */
    return mk('yi', th, { stem: head + '，照这样又' + j.v + '了 ' + b + ' ' + j.t + '。后来' + j.v + '的比前 ' + a + ' ' + j.t + '多多少' + j.u + '？', ans: B - T, label: '多', suffix: j.u + '。', sol: [s1, ['多了几份', b + ' − ' + a + ' = ' + (b - a) + '（' + j.t + '）。'], ['算一算', '多 ' + (b - a) + ' ' + j.t + '，就多 ' + one + ' × ' + (b - a) + ' = ' + (B - T) + '（' + j.u + '）。']], dia: tu([[a + ' ' + j.t, T + ' ' + j.u], ['1 ' + j.t, one + ' ' + j.u], [b - a + ' ' + j.t, '？' + j.u]], ['÷ ' + a, '× ' + (b - a)]), key: key })
  }

  /* 总数一样的几种分法 */
  var PLAN = [
    { a: '服装厂要做一批校服，原计划', per: '每天做', u: '套', v: '做', t: '天' },
    { a: '修路队要修一条路，原计划', per: '每天修', u: '米', v: '修', t: '天' },
    { a: '小明要看一本书，原计划', per: '每天看', u: '页', v: '看', t: '天' },
    { a: '工厂要加工一批零件，原计划', per: '每小时加工', u: '个', v: '加工', t: '小时' },
    { a: '食堂运来一批大米，原计划', per: '每天吃', u: '千克', v: '吃', t: '天' }
  ]
  function two(L) { /* a × m = b × n，b 每份大 */
    for (var t = 0; t < 400; t++) {
      var m = L === 'L1' ? R(4, 12) : R(8, 30), a = L === 'L1' ? R(4, 20) : R(12, 60), n = R(L === 'L1' ? 2 : 5, m - 1), tot = a * m
      if (tot % n || tot > 1500) continue
      var b = tot / n
      if (b > (L === 'L1' ? 40 : 90) || b === n || b > a * 2.5) continue
      return { a: a, m: m, b: b, n: n, tot: tot }
    }
    return null
  }
  function tab(p, x, ask) { return tu([['每' + p.t + ' ' + x.a + ' ' + p.u, x.m + ' ' + p.t, '共 ' + x.tot + ' ' + p.u], ask.concat(['共 ' + x.tot + ' ' + p.u])], []) }
  function genZong(s) {
    var L = s.difficulty, x = two(L), p = U.pick(PLAN); if (!x) return null
    var s1 = ['先求总数', x.a + ' × ' + x.m + ' = ' + x.tot + '（' + p.u + '），这个总数不变。'], th, key = [p.v, x.a, x.m, x.n].join(',')
    var head = p.a + p.per + ' ' + x.a + ' ' + p.u + '，' + x.m + ' ' + p.t + p.v + '完'
    if (L === 'L3') th = U.pick(['bei', 'fen2']); else th = U.pick(L === 'L1' ? ['ge', 'tian'] : ['ge', 'duo'])
    if (th === 'ge') return mk('zong', th, { stem: head + '。现在要 ' + x.n + ' ' + p.t + p.v + '完，' + p.per + '多少' + p.u + '？', ans: x.b, label: p.per, suffix: p.u + '。', sol: [s1, ['重新分', x.tot + ' ÷ ' + x.n + ' = ' + x.b + '（' + p.u + '）。']], dia: tab(p, x, ['每' + p.t + ' ？' + p.u, x.n + ' ' + p.t]), key: key })
    if (th === 'tian' || th === 'duo') return mk('zong', th, { stem: head + '。实际' + (th === 'tian' ? p.per + ' ' + x.b : '每' + p.t + '比原计划多' + p.v + ' ' + (x.b - x.a)) + ' ' + p.u + '，实际多少' + p.t + p.v + '完？', ans: x.n, label: '实际', suffix: p.t + p.v + '完。', sol: [s1].concat(th === 'duo' ? [['实际每' + p.t, x.a + ' + ' + (x.b - x.a) + ' = ' + x.b + '（' + p.u + '）。']] : []).concat([['重新分', x.tot + ' ÷ ' + x.b + ' = ' + x.n + '（' + p.t + '）。']]), dia: tab(p, x, ['每' + p.t + ' ' + x.b + ' ' + p.u, '？' + p.t]), key: key })
    if (th === 'bei') { /* 做了几天以后改 */
      var d = R(2, x.m - 3), left = x.a * (x.m - d), add = R(2, 30), nb = x.a + add
      if (left % nb || left / nb < 2) return null
      return mk('zong', th, { stem: head + '。' + p.v + '了 ' + d + ' ' + p.t + '以后，' + p.per + '的比原来多 ' + add + ' ' + p.u + '，再' + p.v + '多少' + p.t + '就' + p.v + '完了？', ans: left / nb, label: '再' + p.v, suffix: p.t + '。', sol: [['还剩多少', '还剩 ' + x.m + ' − ' + d + ' = ' + (x.m - d) + '（' + p.t + '）的，' + x.a + ' × ' + (x.m - d) + ' = ' + left + '（' + p.u + '）。'], ['现在每' + p.t, x.a + ' + ' + add + ' = ' + nb + '（' + p.u + '）。'], ['重新分', left + ' ÷ ' + nb + ' = ' + left / nb + '（' + p.t + '）。']], dia: tu([['每' + p.t + ' ' + x.a + ' ' + p.u, x.m - d + ' ' + p.t, '剩 ' + left + ' ' + p.u], ['每' + p.t + ' ' + nb + ' ' + p.u, '？' + p.t, '剩 ' + left + ' ' + p.u]], []), key: [p.v, x.a, x.m, d, add].join(',') })
    }
    var g = R(3, 9), more = R(2, 20), tot2 = x.tot + more /* fen2：装盒装箱，换一种装法还剩几个 */
    if (tot2 % (x.a + g) === 0 || tot2 % x.a === 0 || more >= x.a) return null
    var q = Math.floor(tot2 / (x.a + g)), r = tot2 % (x.a + g)
    return mk('zong', th, { stem: '一批乒乓球，每盒装 ' + x.a + ' 个，装了 ' + x.m + ' 盒，还剩 ' + more + ' 个。改成每盒多装 ' + g + ' 个，能装满的都装满，还剩多少个？', ans: r, label: '还剩', suffix: '个。', sol: [['先求总数', x.a + ' × ' + x.m + ' + ' + more + ' = ' + tot2 + '（个），这个总数不变。'], ['现在每盒', x.a + ' + ' + g + ' = ' + (x.a + g) + '（个）。'], ['重新分', tot2 + ' ÷ ' + (x.a + g) + ' = ' + q + '……' + r + '，装满 ' + q + ' 盒，还剩 ' + r + ' 个。']], dia: tu([['每盒 ' + x.a + ' 个', x.m + ' 盒剩 ' + more + ' 个', '共 ' + tot2 + ' 个'], ['每盒 ' + (x.a + g) + ' 个', q + ' 盒剩？个', '共 ' + tot2 + ' 个']], []), key: [x.a, x.m, more, g].join(',') })
  }
  function genTi(s) {
    var L = s.difficulty, x = two(L), p = U.pick(PLAN); if (!x) return null
    var up = L === 'L1' || U.rand() < 0.5, A = up ? x : { a: x.b, m: x.n, b: x.a, n: x.m, tot: x.tot }, df = Math.abs(A.b - A.a), say = L === 'L1' ? '实际' + p.per + ' ' + A.b + ' ' + p.u : '实际每' + p.t + '比原计划' + (up ? '多' : '少') + p.v + ' ' + df + ' ' + p.u
    var bian = L === 'L3' && U.rand() < 0.6, k = Math.abs(A.m - A.n), head = p.a + p.per + ' ' + A.a + ' ' + p.u + '，' + A.m + ' ' + p.t + p.v + '完。', s1 = ['先求总数', A.a + ' × ' + A.m + ' = ' + A.tot + '（' + p.u + '），这个总数不变。']
    if (bian) return mk('ti', up ? 'zao' : 'wan', { stem: head + '实际' + (up ? '提前 ' : '多用了 ') + k + ' ' + p.t + p.v + '完，实际' + p.per + '的比原计划' + (up ? '多' : '少') + '多少' + p.u + '？', ans: df, label: '比原计划' + (up ? '多' : '少'), suffix: p.u + '。', sol: [s1, ['实际用了', A.m + (up ? ' − ' : ' + ') + k + ' = ' + A.n + '（' + p.t + '）。'], ['重新分', A.tot + ' ÷ ' + A.n + ' = ' + A.b + '（' + p.u + '）。'], ['比一比', Math.max(A.a, A.b) + ' − ' + Math.min(A.a, A.b) + ' = ' + df + '（' + p.u + '）。']], dia: tab(p, A, ['每' + p.t + ' ？' + p.u, A.n + ' ' + p.t]), key: [p.v, A.a, A.m, A.n].join(',') })
    return mk('ti', up ? 'qian' : 'yong', { stem: head + say + '，' + (up ? '可以提前多少' + p.t + p.v + '完？' : '要多用多少' + p.t + '？'), ans: k, label: up ? '提前' : '多用', suffix: p.t + '。', sol: [s1].concat(L === 'L1' ? [] : [['实际每' + p.t, A.a + (up ? ' + ' : ' − ') + df + ' = ' + A.b + '（' + p.u + '）。']]).concat([['重新分', A.tot + ' ÷ ' + A.b + ' = ' + A.n + '（' + p.t + '）。'], ['比一比', Math.max(A.m, A.n) + ' − ' + Math.min(A.m, A.n) + ' = ' + k + '（' + p.t + '）。']]), dia: tab(p, A, ['每' + p.t + ' ' + A.b + ' ' + p.u, '？' + p.t]), key: [p.v, A.a, A.m, A.n].join(',') })
  }

  var TOPIC = {
    id: ID,
    no: '13',
    stage: 'L3A',
    name: '归一和归总',
    tools: { tu: tu, JOB: JOB },
    lesson: {
      v2: true,
      type: 'method',
      title: '归一和归总 · 方法讲解',
      goal: '看到「照这样算」，先求 1 份是多少；看到总数没变、分法变了，先求总数再重新分。',
      think: { q: '一堆煤，每天烧 6 千克能烧 20 天。先这样烧了 5 天，后来每天只烧 5 千克，这堆煤一共能烧几天？', a: '23 天。烧了 5 天，还剩 6 × 15 = 90（千克），每天烧 5 千克还能烧 90 ÷ 5 = 18（天），一共 5 + 18 = 23（天）。' },
      sections: [
        { kind: 'hook', paras: ['两句话，做法不一样：「3 天做 24 套，照这样，5 天做几套？」「每天做 8 套，6 天做完，要 4 天做完，每天做几套？」', '第一句，每天做的没变，先求 1 天。第二句，一共要做的没变，先求总数。先想清楚：什么没变？'], figHTML: tu([['3 天', '24 套'], ['1 天', '8 套'], ['5 天', '？套']], ['÷ 3', '× 5']) },
        { kind: 'move', name: '先求 1 份是多少', tip: '「照这样算」就是说：每 1 份都一样多。', steps: ['用除法，求 1 天（1 分钟、1 个）是多少。', '问几天一共多少：用乘法。', '问做这么多要几天：看里面有几个 1 份，用除法。'], pitfall: '「再做 5 天，一共做多少」，前面做的也要算进去。', figHTML: tu([['4 分钟', '60 页'], ['1 分钟', '15 页'], ['9 分钟', '135 页']], ['÷ 4', '× 9']), variants: ['yi'] },
        { kind: 'move', name: '总数不变，先求总数再重新分', tip: '书还是那本书，路还是那条路，变的只是每天做多少。', steps: ['每天做的 × 天数，求出一共多少。', '按新的分法再除一次。', '问提前几天、每天多做几个，最后和原来比一比。'], pitfall: '问「提前几天」，算出实际的天数以后还要再减一次。', figHTML: tu([['每天 12 页', '10 天', '共 120 页'], ['每天 15 页', '8 天', '共 120 页']], []), variants: ['zong', 'ti'] },
        { kind: 'pick', rows: [['照这样算，几天做多少、要几天', '先求 1 份是多少', ['yi']], ['同一批东西，换个做法几天做完', '总数不变，先求总数再重新分', ['zong']], ['每天多做几个，提前几天', '总数不变，先求总数再重新分', ['ti']]] },
        { kind: 'chant', chant: '照这样算找一份，一份知道都好问；总数不变先求总，重新再分就成功。' }
      ]
    },
    variants: [
      { id: 'yi', setting: 'vGyiYi', label: '照这样算', idea: '每一份都一样多，先用除法求 1 份，再看要几份或者有几份。', lessonOk: function (q) { return ['shun', 'dao', 'hai'].indexOf(q.theme) >= 0 }, gen: U.retry(genYi) },
      { id: 'zong', setting: 'vGyiZong', label: '换个做法', idea: '一共要做的没变，先乘出总数，再按新的每天几个去除。', lessonOk: function (q) { return ['ge', 'bei', 'duo'].indexOf(q.theme) >= 0 }, gen: U.retry(genZong) },
      { id: 'ti', setting: 'vGyiTi', label: '提前几天', idea: '先求总数、再重新分，最后和原计划一减，才是提前或者多用的天数。', gen: U.retry(genTi) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '归一和归总 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics[ID] = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
