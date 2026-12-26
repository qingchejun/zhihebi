/**
 * 知识点「比赛和握手」（二年级下 27，对照学而思秘籍 4 级第 19 讲例 5、6，练 11、13、14、17，3 级第 7 讲例 6；拆题笔记 docs/l2/二下-27-比赛和握手.md）。
 * method 三招：淘汰赛场数 = 队数 − 1（tao）；每两人一次要 ÷ 2，来回的不用（dan）；知道几个人的次数，从最多的连起（lian）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkBisai。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('bisai', v, o) }
  function ring(n, r, cx, cy) { return Array.from({ length: n }, function (_, i) { var t = i / n * Math.PI * 2 - Math.PI / 2; return [Math.round((cx + r * Math.cos(t)) * 10) / 10, Math.round((cy + r * Math.sin(t)) * 10) / 10] }) }
  /* 几个人围一圈，es = 连好的线 */
  function graph(names, es, cls) {
    var P = ring(names.length, 36, 50, 47), s = es.map(function (e) { var a = P[e[0]], b = P[e[1]]; return '<path class="lx" d="M' + a.join(' ') + 'L' + b.join(' ') + '" stroke="#000" stroke-width="1.2"/>' }).join('')
    P.forEach(function (p, i) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="9" fill="#fff" stroke="#000" stroke-width="1.2"/><text x="' + p[0] + '" y="' + (p[1] + 4) + '" font-size="11" text-anchor="middle">' + names[i] + '</text>' })
    return U.svgBox(100, 94, cls || 'fig-e3', 1.75, s)
  }
  function full(n) { var e = []; for (var i = 0; i < n; i++) for (var j = i + 1; j < n; j++) e.push([i, j]); return e }
  var ABC = 'ABCDEFGH'.split('')

  /* ---------- 第一招：淘汰赛 ---------- */
  function genTao(s) {
    var d = s.difficulty, f = U.pick(d === 'L1' ? ['zheng', 'zheng', 'fan'] : d === 'L2' ? ['zheng', 'fan', 'zhong'] : ['san', 'zhong', 'fan', 'liang']), n = d === 'L1' ? R(5, 20) : R(12, 64), g = U.pick([['支足球队', '队', '足球赛'], ['名同学', '人', '乒乓球单打比赛'], ['名棋手', '人', '围棋比赛'], ['支篮球队', '队', '篮球赛']]), y = '两' + g[1] + '比一场，输的' + (g[1] === '队' ? '球队' : '人') + '回家，赢的接着比，没有平局', c = g[0].charAt(0), what = g[0].slice(1)
    if (f === 'zheng') return mk('tao', { theme: f, stem: n + ' ' + g[0] + '参加' + g[2] + '，' + y + '。最后决出冠军，一共要比几场？', ans: n - 1, unit: '场', label: '一共要比', suffix: '场。', sol: [['想一想', '每比 1 场，就有 1 ' + g[1] + '输了回家。'], ['要走几' + g[1], '最后只剩冠军，要走 ' + n + ' − 1 = ' + (n - 1) + '（' + g[1] + '）。'], ['所以', '走 1 ' + g[1] + '比 1 场，一共 ' + (n - 1) + ' 场。']], key: f + ':' + n + what })
    if (f === 'fan') return mk('tao', { theme: f, stem: '一次' + g[2] + '，' + y + '。一共比了 ' + (n - 1) + ' 场，决出了冠军。一共有几' + c + what + '参加？', ans: n, unit: c, label: '一共有', suffix: c + '。', sol: [['想一想', '比 1 场走 1 ' + g[1] + '，' + (n - 1) + ' 场就走了 ' + (n - 1) + ' ' + g[1] + '。'], ['加上冠军', n - 1 + ' + 1 = ' + n + '（' + c + '）。']], key: f + ':' + n + what })
    if (f === 'zhong') { var left = U.pick([2, 4, 8]); if (n <= left + 3) return null; return mk('tao', { theme: f, stem: n + ' ' + g[0] + '参加' + g[2] + '，' + y + '。比到只剩 ' + left + ' ' + c + what + '的时候，已经比了几场？', ans: n - left, unit: '场', label: '已经比了', suffix: '场。', sol: [['想一想', '比 1 场走 1 ' + g[1] + '。'], ['走了几' + g[1], n + ' − ' + left + ' = ' + (n - left) + '（' + g[1] + '），就是比了 ' + (n - left) + ' 场。']], key: f + ':' + n + ',' + left + what }) }
    if (f === 'san') return mk('tao', { theme: f, stem: n + ' ' + g[0] + '参加' + g[2] + '，' + y + '。决出冠军以后，两' + c + '在半决赛输了的' + what + '再加赛一场，争第三名。一共要比几场？', ans: n, unit: '场', label: '一共要比', suffix: '场。', sol: [['决出冠军', '比 1 场走 1 ' + g[1] + '：' + n + ' − 1 = ' + (n - 1) + '（场）。'], ['加赛', '再加争第三名的 1 场：' + (n - 1) + ' + 1 = ' + n + '（场）。']], key: f + ':' + n + what })
    var m = R(10, 30); if (n > 40) return null
    return mk('tao', { theme: f, stem: '一次乒乓球单打比赛分两组，男生组 ' + n + ' 人，女生组 ' + m + ' 人，各自比出一个冠军。两人比一场，输的人回家，赢的接着比，没有平局。一共要比几场？', ans: n + m - 2, unit: '场', label: '一共要比', suffix: '场。', sol: [['男生组', n + ' − 1 = ' + (n - 1) + '（场）。'], ['女生组', m + ' − 1 = ' + (m - 1) + '（场）。'], ['合起来', n - 1 + ' + ' + (m - 1) + ' = ' + (n + m - 2) + '（场）。'], ['小心陷阱', '有两个冠军，要减 2，不是减 1。']], key: f + ':' + n + ',' + m })
  }

  /* ---------- 第二招：每两个一次 ---------- */
  function genDan(s) {
    var d = s.difficulty, f = U.pick(d === 'L1' ? ['wo', 'sai', 'song'] : d === 'L2' ? ['wo', 'sai', 'piao', 'song'] : ['fan', 'piao', 'liang', 'zu', 'sai']), n = d === 'L1' ? R(4, 7) : d === 'L2' ? R(5, 9) : R(5, 10), T = n * (n - 1) / 2
    var half = [['每人几次', '每人和另外 ' + (n - 1) + ' 人各一次，' + (n - 1) + ' × ' + n + ' = ' + 2 * T + '。'], ['÷ 2', '甲和乙的一次，甲算了一回，乙也算了一回，都算了两遍：' + 2 * T + ' ÷ 2 = ' + T + '。']], pic = n <= 8 ? graph(ABC.slice(0, n), full(n), 'fig-e2') : ''
    if (f === 'wo') { var w = U.pick([['见面，每两人握一次手', '握几次手', '握手', '次'], ['一起玩，每两人合拍一张照片', '拍几张照片', '拍', '张'], ['打电话拜年，每两人通一次电话', '通几次电话', '通电话', '次']]); return mk('dan', { theme: f, stem: n + ' 个好朋友' + w[0] + '。一共要' + w[1] + '？', ans: T, unit: w[3], label: '一共' + w[2], suffix: w[3] + '。', sol: half, dia: pic, key: f + ':' + n + w[2] }) }
    if (f === 'sai') { var g = U.pick([['支足球队', '队', '足球赛'], ['名同学', '人', '象棋比赛'], ['支篮球队', '队', '篮球赛'], ['名同学', '人', '跳棋比赛']]); return mk('dan', { theme: f, stem: n + ' ' + g[0] + '进行' + g[2] + '，每两' + g[1] + '之间都要比一场。一共要比几场？', ans: T, unit: '场', label: '一共要比', suffix: '场。', sol: [['每' + g[1] + '几场', '每' + g[1] + '和另外 ' + (n - 1) + ' ' + g[1] + '各比一场，' + (n - 1) + ' × ' + n + ' = ' + 2 * T + '（场）。'], ['÷ 2', '每一场都算了两遍：' + 2 * T + ' ÷ 2 = ' + T + '（场）。'], ['小心陷阱', '这里输了也不回家，不能用 ' + n + ' − 1。']], dia: pic, key: f + ':' + n + g[2] }) }
    if (f === 'song') { var g2 = U.pick([['贺卡', '张', '新年到了，'], ['小礼物', '份', '儿童节到了，'], ['信', '封', '']]); return mk('dan', { theme: f, stem: g2[2] + n + ' 个好朋友，每人都给另外的每个人' + (g2[0] === '信' ? '写' : '送') + '一' + g2[1] + g2[0] + '。一共要' + (g2[0] === '信' ? '写' : '送') + '几' + g2[1] + '？', ans: 2 * T, unit: g2[1], label: '一共', suffix: g2[1] + '。', sol: [['每人几' + g2[1], '每人给另外 ' + (n - 1) + ' 人，要 ' + (n - 1) + ' ' + g2[1] + '。'], ['列算式', n - 1 + ' × ' + n + ' = ' + 2 * T + '（' + g2[1] + '）。'], ['小心陷阱', '甲给乙、乙给甲是两' + g2[1] + '，没有重复，不用 ÷ 2。']], key: f + ':' + n + g2[0] }) }
    if (f === 'piao') { if (n > 9) return null; var b = U.rand() < 0.5; return mk('dan', { theme: f + (b ? 'l' : 'd'), stem: '一条铁路上有 ' + n + ' 个车站，' + (b ? '从哪一站到哪一站，车票都不一样，去和回也不一样' : '去和回的票价一样，每两站之间的票价都不同') + '。一共有几种' + (b ? '车票' : '票价') + '？', ans: b ? 2 * T : T, unit: '种', label: '一共有', suffix: '种。', sol: [['从每站出发', '每站可以到另外 ' + (n - 1) + ' 站，' + (n - 1) + ' × ' + n + ' = ' + 2 * T + '（种）。'], b ? ['不用 ÷ 2', '甲到乙、乙到甲是两种不同的车票，没有重复。'] : ['÷ 2', '甲到乙、乙到甲票价一样，算了两遍：' + 2 * T + ' ÷ 2 = ' + T + '（种）。']], key: f + ':' + n + b }) }
    if (f === 'fan') return mk('dan', { theme: f, stem: '几个小朋友见面，每两人都握了一次手，一共握了 ' + T + ' 次。一共有几个小朋友？', ans: n, unit: '个', label: '一共有', suffix: '个。', sol: [['倒着想', '÷ 2 以前是 ' + T + ' × 2 = ' + 2 * T + '。'], ['找两个数', '人数 × 比人数少 1 的数 = ' + 2 * T + '，' + n + ' × ' + (n - 1) + ' = ' + 2 * T + '，是 ' + n + ' 人。']], key: f + ':' + n })
    if (f === 'liang') { var a = R(3, 7), c = R(3, 7); return mk('dan', { theme: f, stem: '一班派 ' + a + ' 人，二班派 ' + c + ' 人比赛下棋。每人都要和另一个班的每个人比一盘，自己班的人不比。一共要比几盘？', ans: a * c, unit: '盘', label: '一共要比', suffix: '盘。', sol: [['一班每人', '一班每人要比 ' + c + ' 盘。'], ['列算式', c + ' × ' + a + ' = ' + a * c + '（盘）。'], ['不用 ÷ 2', '只从一班这边数，每盘只算了一遍。']], key: f + ':' + a + ',' + c }) }
    var k = R(4, 6), z = R(2, 4), t1 = k * (k - 1) / 2; return mk('dan', { theme: f, stem: k * z + ' 支球队平均分成 ' + z + ' 组，每组里每两队比一场。所有小组一共要比几场？', ans: t1 * z, unit: '场', label: '一共要比', suffix: '场。', sol: [['每组几队', k * z + ' ÷ ' + z + ' = ' + k + '（队）。'], ['每组几场', k - 1 + ' × ' + k + ' ÷ 2 = ' + t1 + '（场）。'], ['一共', t1 + ' × ' + z + ' = ' + t1 * z + '（场）。']], key: f + ':' + k + ',' + z })
  }

  /* ---------- 第三招：从最多的连起。每次拿出一个人：和剩下的都连（1）或者都不连（0），最后剩下的就是要问的人 ---------- */
  function genLian(s) {
    var d = s.difficulty, n = d === 'L1' ? 4 : d === 'L2' ? 5 : U.pick([5, 6, 6]), who = ['甲', '乙', '丙', '丁', '戊', '己'].slice(0, n), ord = U.shuffled(who.slice(0, n - 1).map(function (_, i) { return i })), st = [], es = [], deg = who.map(function () { return 0 }), i, j, left, me = n - 1
    for (i = 0; i < n - 1; i++) { var all = i === 0 ? true : U.rand() < 0.5; left = ord.slice(i + 1).concat(me); st.push(all); if (all) left.forEach(function (j) { es.push([ord[i], j]); deg[ord[i]]++; deg[j]++ }) }
    if (st.filter(function (x) { return !x }).length < 1 || st.filter(function (x) { return x }).length < (n > 4 ? 2 : 1) || deg.some(function (x) { return !x })) return null
    var lines = [], got = who.map(function () { return 0 })
    for (i = 0; i < n - 1; i++) { left = ord.slice(i + 1).concat(me); var nm = who[ord[i]], D = deg[ord[i]]; if (st[i]) { lines.push([i ? '接着看' + nm : '先看' + nm, nm + (got[ord[i]] ? '一共 ' + D + ' 次，已经连了 ' + got[ord[i]] + ' 次，还要 ' + (D - got[ord[i]]) + ' 次，' : '有 ' + D + ' 次，') + '正好和' + (i ? '剩下的' : '') + left.map(function (j) { return who[j] }).join('、') + (left.length > 1 ? '都连上' : '连上') + '。']); left.forEach(function (j) { got[j]++ }) } else lines.push([nm + '够了', nm + '一共 ' + D + ' 次，已经连满，不再连。']) }
    var w = U.pick([['几个人下棋，每两人最多下一盘。到现在，', '下了', '盘'], ['几个人见面握手，每两人最多握一次。到现在，', '握了', '次'], ['几个人打乒乓球，每两人最多打一场。到现在，', '打了', '场']])
    lines = lines.map(function (l) { return [l[0], l[1].replace(/ 次/g, ' ' + w[2])] })
    return mk('lian', { theme: '' + n, stem: who.join('、') + w[0].replace('几个人', ' ' + n + ' 个人') + who.slice(0, n - 1).map(function (x, i) { return x + w[1] + ' ' + deg[i] + ' ' + w[2] }).join('，') + '。' + who[me] + w[1] + '几' + w[2] + '？', fig: graph(who, []), ans: deg[me], unit: w[2], label: who[me] + w[1], suffix: w[2] + '。', work: '连一连', sol: lines.concat([['数一数', who[me] + '连了 ' + deg[me] + ' 条线。']]), dia: graph(who, es, 'fig-e2'), key: deg.slice(0, n - 1).join('') + w[2] })
  }

  var TOPIC = {
    id: 'bisai',
    no: '27',
    stage: 'L2B',
    name: '比赛和握手',
    lesson: {
      v2: true,
      type: 'method',
      title: '比赛和握手 · 方法讲解',
      goal: '会算淘汰赛比几场；会算每两人一次一共几次，什么时候 ÷ 2；会连线求第五个人的次数。',
      think: { q: '一个班 30 人见面，每两人最多握一次手。有没有可能，正好有 3 个人每人握了单数次、别人都握了双数次？', a: '不可能。握 1 次手，两个人各多 1 次，大家的次数加起来一定是双数；3 个单数加起来是单数，对不上。' },
      sections: [
        { kind: 'hook', paras: ['4 支球队比赛，一种办法是输了就回家，最后剩冠军；另一种办法是每两队都比一场。', '两种办法比的场数一样吗？第二种，画出线来数一数。'], figHTML: graph(ABC.slice(0, 4), full(4), 'fig-e2') },
        { kind: 'move', name: '比一场，走一个', tip: '淘汰赛：每比 1 场，就有 1 队回家。', steps: ['想最后剩几队：只剩冠军 1 队。', '走了几队，就比了几场。', '场数 = 队数 − 1。'], pitfall: '不用一轮一轮地算，队数是单数也不怕。', variants: ['tao'] },
        { kind: 'move', name: '每两人一次，要 ÷ 2', tip: '甲和乙握 1 次手，甲数了，乙也数了。', steps: ['每人几次：人数 − 1。', '每人几次 × 人数，再 ÷ 2。', '来和回算两样的（送贺卡、车票），就不用 ÷ 2。'], pitfall: '先问自己：甲对乙、乙对甲，是一次还是两次？', variants: ['dan'] },
        { kind: 'move', name: '从次数最多的连起', tip: '每人画一个点，下过棋就连一条线。', steps: ['先连次数最多的人，他常常和每个人都连。', '再看谁已经连满了，不能再连。', '接着连剩下最多的，最后数要问的人有几条线。'], pitfall: '连满的人不能再给他添线。', figHTML: graph(['甲', '乙', '丙', '丁'], [[0, 1], [0, 2], [0, 3], [1, 3]], 'fig-e2'), variants: ['lian'] },
        { kind: 'pick', rows: [['输了就回家', '比一场，走一个', ['tao']], ['每两人（两队、两站）都要一次', '每两人一次，要 ÷ 2', ['dan']], ['知道几个人的次数，求另一个', '从次数最多的连起', ['lian']]] },
        { kind: 'chant', chant: '淘汰一场走一个，场数就是少一个；两两一次要减半，来回两样不减半。' }
      ]
    },
    variants: [
      { id: 'tao', setting: 'vBsTao', label: '淘汰赛几场', idea: '每比一场就走一队，最后剩冠军，走了几队就比了几场。', gen: U.retry(genTao) },
      { id: 'dan', setting: 'vBsDan', label: '每两人一次', idea: '每人几次乘人数，同一次算了两遍就除以二，来回不一样的不用除。', gen: U.retry(genDan) },
      { id: 'lian', setting: 'vBsLian', label: '连线求次数', idea: '每人画一个点，从次数最多的人连起，连满的人不能再连。', gen: U.retry(genLian) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '比赛和握手练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.bisai = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
