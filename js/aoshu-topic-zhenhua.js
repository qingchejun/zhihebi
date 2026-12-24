/**
 * 知识点「真话和假话：找相反的两句」（二年级下 18，对照学而思秘籍 4 级第 13 讲例 6，练 15、18；拆题笔记 docs/l2/二下-18-真话和假话找相反的两句.md）。
 * method 两招：两句正好相反，一定一真一假（shui 谁做的、he 在哪个盒子）；说谎岛上看两人是一样还是相反，数出几真几假（dao 数人数、ren 谁是老实人）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkZhenhua。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('zhenhua', v, o) }
  var CIRC = ['甲', '乙', '丙', '丁']
  /* 一句话 = [说的是谁, 是不是]；在 w 是「真正的那个」时成立 */
  function ok(s, w) { return (s[0] === w) === s[1] }
  function solve(L, n, nt) { var h = []; for (var w = 0; w < n; w++) if (L.filter(function (s) { return ok(s, w) }).length === nt) h.push(w); return h }
  function pairOf(L) { for (var i = 0; i < L.length; i++) for (var j = i + 1; j < L.length; j++) if (L[i][0] === L[j][0] && L[i][1] !== L[j][1]) return [i, j]; return null }

  /* 出一组话：n 个人，正好有一对相反的；nt 句真话；答案唯一 */
  function talk(n, nt) {
    for (var t = 0; t < 200; t++) {
      var L = [], i, pairs = 0
      for (i = 0; i < n; i++) { var y = R(0, n - 1); L.push([y, U.rand() < 0.5]) }
      for (i = 0; i < n; i++) for (var j = i + 1; j < n; j++) if (L[i][0] === L[j][0]) pairs += L[i][1] !== L[j][1] ? 1 : 9
      if (pairs !== 1) continue
      var h = solve(L, n, nt); if (h.length !== 1) continue
      /* 只靠「相反的两句 + 剩下的全假（全真）」就能定下来 */
      var p = pairOf(L), rest = [], can = []
      for (i = 0; i < n; i++) if (p.indexOf(i) < 0) rest.push(i)
      var v = nt === 1 ? false : true
      for (i = 0; i < n; i++) if (rest.every(function (k) { return ok(L[k], i) === v })) can.push(i)
      if (can.length === 1 && can[0] === h[0]) return { L: L, w: h[0], p: p, rest: rest, v: v }
    }
    return null
  }
  var EV = [
    { t: '四个小朋友里有一个人偷吃了蛋糕。', q: '谁偷吃了蛋糕？', yes: '偷吃的', l: '偷吃蛋糕的是' }, { t: '四个小朋友里有一个人打碎了花瓶。', q: '谁打碎了花瓶？', yes: '打碎的', l: '打碎花瓶的是' },
    { t: '四个小朋友里有一个人悄悄擦了黑板。', q: '谁擦了黑板？', yes: '擦的', l: '擦黑板的是' }, { t: '四个小朋友赛跑，有一个人得了第一。', q: '谁得了第一？', yes: '第一', l: '得第一的是' }
  ]
  function genShui(s) {
    var d = s.difficulty, n = d === 'L1' ? 3 : 4, nt = d === 'L1' ? 1 : d === 'L2' ? U.pick([1, 1, 3]) : U.pick([1, 3, 3]), z = talk(n, nt), e = U.pick(EV), N = U.shuffled(['小明', '小红', '小华', '小丽', '乐乐', '天天', '果果', '朵朵']).slice(0, n)
    if (!z) return null
    function say(i) { var x = z.L[i], self = x[0] === i, who = self ? '我' : N[x[0]]; return e.yes === '第一' ? who + (x[1] ? '是第一' : '不是第一') : (x[1] ? '是' : '不是') + who + e.yes }
    function mean(i) { var x = z.L[i]; return e.yes === '第一' ? N[x[0]] + (x[1] ? '是第一' : '不是第一') : (x[1] ? '是' : '不是') + N[x[0]] + e.yes }
    function neg(i) { var x = z.L[i]; return e.yes === '第一' ? N[x[0]] + (x[1] ? '不是第一' : '就是第一') : (x[1] ? '不是' : '就是') + N[x[0]] + e.yes }
    var a = z.p[0], b = z.p[1], one = nt === 1
    return mk('shui', {
      theme: one ? 'zhen' : 'jia', stem: e.t.replace('四个', n === 3 ? '三个' : '四个') + N.map(function (x, i) { return x + '说：「' + say(i) + '。」' }).join('') + '这' + (n === 3 ? '三' : '四') + '句话里只有一句是' + (one ? '真话' : '假话') + '。' + e.q, ans: N[z.w], label: e.l, suffix: '。', work: '想一想',
      sol: [['找相反', N[a] + '说' + mean(a) + '，' + N[b] + '说' + mean(b) + '，正好相反，一定一句真、一句假。'], ['数一数', '只有一句' + (one ? '真' : '假') + '话，它就在这两句里面，剩下的都是' + (one ? '假' : '真') + '话。'], ['看剩下的', z.rest.map(function (i) { return N[i] + '的话是' + (one ? '假的，' + neg(i) : '真的，' + mean(i)) }).join('；') + '。'], ['定下来', '所以' + (e.yes === '第一' ? '得第一的' : e.yes) + '是' + N[z.w] + '。'], ['验一验', '真话有 ' + z.L.filter(function (x) { return ok(x, z.w) }).length + ' 句，假话有 ' + z.L.filter(function (x) { return !ok(x, z.w) }).length + ' 句 ✓']], key: n + ',' + nt + ':' + JSON.stringify(z.L) + e.yes
    })
  }

  var BX = ['红盒子', '黄盒子', '蓝盒子', '绿盒子'], IN = ['珍珠', '糖果', '钥匙', '小球']
  function genHe(s) {
    var d = s.difficulty, n = d === 'L3' ? 4 : 3, nt = d === 'L1' ? 1 : U.pick([1, n - 1]), z = talk(n, nt), it = U.pick(IN), B = BX.slice(0, n), one = nt === 1
    if (!z) return null
    function txt(i) { var x = z.L[i]; return it + (x[1] ? '在' : '不在') + (x[0] === i ? '这里' : B[x[0]] + '里') }
    function mean(i) { var x = z.L[i]; return it + (x[1] ? '在' : '不在') + B[x[0]] + '里' }
    function neg(i) { var x = z.L[i]; return it + (x[1] ? '不在' : '就在') + B[x[0]] + '里' }
    var sv = '', a = z.p[0], b = z.p[1]
    B.forEach(function (x, i) { var X = i * 88 + 2; sv += '<rect x="' + X + '" y="2" width="82" height="40" rx="3" fill="#fff" stroke="#000" stroke-width="1.3"/><text x="' + (X + 41) + '" y="16" font-size="11" text-anchor="middle">' + x + '</text><path d="M' + X + ' 21h82" stroke="#000" stroke-width="0.8"/><text x="' + (X + 41) + '" y="35" font-size="9.5" text-anchor="middle">' + txt(i) + '</text>' })
    return mk('he', {
      theme: one ? 'zhen' : 'jia', stem: it + '放在其中一个盒子里。每个盒子上贴着一张纸条，这几张纸条里只有一张写的是' + (one ? '真话' : '假话') + '。' + it + '在哪个盒子里？', fig: U.svgBox(n * 88, 44, 'fig-e2', 1.35, sv), ans: B[z.w], label: '在', suffix: '里。', work: '想一想',
      sol: [['找相反', B[a] + '上的意思是' + mean(a) + '，' + B[b] + '上的意思是' + mean(b) + '，正好相反，一真一假。'], ['数一数', '只有一张' + (one ? '真' : '假') + '的，就在这两张里，' + (n === 3 ? '剩下那张是' : '剩下的都是') + (one ? '假' : '真') + '的。'], ['看剩下的', z.rest.map(function (i) { return B[i] + '上是' + (one ? '假的，' + neg(i) : '真的，' + mean(i)) }).join('；') + '。'], ['定下来', it + '在' + B[z.w] + '里。']], key: n + ',' + nt + ':' + JSON.stringify(z.L) + it
    })
  }

  /* 说谎岛：骗子只说假话，老实人只说真话。link[i] = [说谁, 说他是老实人吗] */
  var RULE = '小岛上有两种人：老实人只说真话，骗子只说假话。'
  function world(n, says) { var h = []; for (var m = 0; m < 1 << n; m++) { var good = says.every(function (x) { return !!(m >> x[0] & 1) === (x[1] < 0 ? x[2] : !!(m >> x[1] & 1) === x[2]) }); if (good) h.push(m) } return h }
  function bits(m, n) { var c = 0; for (var i = 0; i < n; i++) if (m >> i & 1) c++; return c }
  var SURE = [['1 + 1 = 2', true], ['一个星期有 7 天', true], ['三角形有 4 条边', false], ['5 比 8 大', false], ['一年有 12 个月', true], ['兔子有 2 条腿', false], ['10 是偶数', true], ['7 是偶数', false]]
  function chain(n) { /* 甲说乙、乙说丙……最后一个说一句看得出真假的话 */
    var says = [], tx = [], sure = U.pick(SURE), i
    for (i = 0; i < n - 1; i++) { var g = U.rand() < 0.35; says.push([i, i + 1, g]); tx.push(CIRC[i] + '说：「' + CIRC[i + 1] + '是' + (g ? '老实人' : '骗子') + '。」') }
    says.push([n - 1, -1, sure[1]]); tx.push(CIRC[n - 1] + '说：「' + sure[0] + '。」')
    var h = world(n, says); return h.length === 1 ? { m: h[0], says: says, tx: tx, sure: sure } : null
  }
  function chainSol(z, n) {
    var o = [['从看得出的开始', CIRC[n - 1] + '说「' + z.sure[0] + '」，是' + (z.sure[1] ? '真' : '假') + '话，' + CIRC[n - 1] + '是' + (z.sure[1] ? '老实人' : '骗子') + '。']], t = []
    for (var i = n - 2; i >= 0; i--) { var g = z.says[i][2]; t.push(CIRC[i] + '说' + CIRC[i + 1] + '是' + (g ? '老实人，两人一样' : '骗子，两人相反') + '，' + CIRC[i] + '是' + (z.m >> i & 1 ? '老实人' : '骗子')) }
    return o.concat([['往前推', t.join('；') + '。']])
  }
  function genDao(s) {
    var d = s.difficulty, f = d === 'L1' ? U.pick(['lian', 'lian', 'dui']) : d === 'L2' ? U.pick(['lian', 'dui', 'quan']) : U.pick(['lian', 'quan', 'er', 'er']), ask = U.rand() < 0.5, nm = ask ? '老实人' : '骗子', n, z, a
    if (f === 'lian') {
      n = d === 'L1' ? 3 : 4; z = chain(n); if (!z) return null; a = ask ? bits(z.m, n) : n - bits(z.m, n); if (!a || a === n) return null
      return mk('dao', { theme: f, stem: RULE + z.tx.join('') + '这 ' + n + ' 个人里有几个' + nm + '？', ans: a, unit: '个', label: '有', suffix: '个' + nm + '。', work: '想一想', sol: chainSol(z, n).concat([['数一数', '老实人 ' + bits(z.m, n) + ' 个，骗子 ' + (n - bits(z.m, n)) + ' 个。']]), key: f + ':' + JSON.stringify(z.says) + z.sure[0] + ask })
    }
    if (f === 'dui') { n = 2 * R(2, d === 'L1' ? 5 : 12); return mk('dao', { theme: f, stem: RULE + n + ' 个岛民两人一组手拉手，每个人都指着同伴说：「他是骗子。」这 ' + n + ' 个人里有几个' + nm + '？', ans: n / 2, unit: '个', label: '有', suffix: '个' + nm + '。', work: '想一想', sol: [['看一组', '一个人说同伴是骗子。他要是老实人，同伴就是骗子；他要是骗子，同伴就是老实人。两人一定相反。'], ['数一数', '每组正好 1 个老实人、1 个骗子。' + n + ' ÷ 2 = ' + n / 2 + '（组），有 ' + n / 2 + ' 个' + nm + '。']], key: f + ':' + n + ask }) }
    if (f === 'quan') { n = 2 * R(2, d === 'L2' ? 8 : 15); return mk('dao', { theme: f, stem: RULE + n + ' 个岛民围成一圈，每个人都说：「我右边的人是骗子。」这一圈里有几个' + nm + '？', ans: n / 2, unit: '个', label: '有', suffix: '个' + nm + '。', work: '想一想', sol: [['看相邻两人', '说右边是骗子，两个人就一定相反：老实人的右边是骗子，骗子的右边是老实人。'], ['排一排', '老实人、骗子、老实人、骗子……一个隔一个，2 个一组。'], ['数一数', n + ' ÷ 2 = ' + n / 2 + '（个），老实人和骗子一样多。']], key: f + ':' + n + ask }) }
    /* 先两两一组，再加几个看得出的 */
    var g = R(2, 8), t = R(1, 5), u = R(1, 5); if (t === u) return null
    n = 2 * g + t + u; a = g + (ask ? t : u)
    return mk('dao', { theme: f, stem: RULE + '岛上来了 ' + n + ' 个人。有 ' + 2 * g + ' 个人两人一组，都说同伴是骗子；剩下的人里，有 ' + t + ' 个人说「1 + 1 = 2」，有 ' + u + ' 个人说「2 比 3 大」。一共有几个' + nm + '？', ans: a, unit: '个', label: '一共有', suffix: '个' + nm + '。', work: '想一想', sol: [['两人一组的', '互相说是骗子，一定一真一假：' + 2 * g + ' ÷ 2 = ' + g + '（个）老实人，' + g + ' 个骗子。'], ['看得出的', '说「1 + 1 = 2」的 ' + t + ' 个是老实人，说「2 比 3 大」的 ' + u + ' 个是骗子。'], ['合起来', nm + '：' + g + ' + ' + (ask ? t : u) + ' = ' + a + '（个）。']], key: f + ':' + [g, t, u, ask] })
  }
  function genRen(s) {
    var d = s.difficulty, n = d === 'L1' ? 2 : d === 'L2' ? 3 : 4, z = chain(n), i = R(0, n - 2); if (!z) return null
    if (d !== 'L1') i = 0
    var good = !!(z.m >> i & 1)
    return mk('ren', { stem: RULE + z.tx.join('') + CIRC[i] + '是老实人还是骗子？', ans: good ? '老实人' : '骗子', fields: [CIRC[i] + '是'], work: '想一想', sol: chainSol(z, n), last: CIRC[i] + '是' + (good ? '老实人' : '骗子') + '。', key: JSON.stringify(z.says) + z.sure[0] + i })
  }

  var TOPIC = {
    id: 'zhenhua',
    no: '18',
    stage: 'L2B',
    name: '真话和假话：找相反的两句',
    lesson: {
      v2: true,
      type: 'method',
      title: '真话和假话 · 方法讲解',
      goal: '从几句话里找出正好相反的两句，知道一定一真一假，再推出剩下的。',
      think: { q: '有个人说：「我是骗子。」他是老实人还是骗子？', a: '两种都不行。老实人不会说自己是骗子（那是假话）；骗子说自己是骗子，就成了真话。所以在只有老实人和骗子的岛上，谁也说不出这句话。' },
      sections: [
        { kind: 'hook', paras: ['小明说：「是小红吃的。」小红说：「不是我吃的。」', '这两句话能都是真的吗？能都是假的吗？都不能！不管是谁吃的，一定一句真、一句假。'], figHTML: U.rowsSVG([['小明', '真假'], ['小红', '假真']]) },
        { kind: 'move', name: '找相反的两句', tip: '「是小红」和「不是小红」，一定一真一假。', steps: ['找说同一个人的两句话，一句说是、一句说不是。', '题目说只有一句真话，这句就在这两句里。', '剩下的全是假话，把它们反过来，答案就出来了。'], pitfall: '「是小红」和「是小明」不算相反，它们可以都是假的。', variants: ['shui', 'he'] },
        { kind: 'move', name: '看两人一样还是相反', tip: '说别人是骗子，两人就相反；说别人是老实人，两人就一样。', steps: ['先找一句看得出真假的话，定下一个人。', '往前推：说「他是骗子」，两人相反；说「他是老实人」，两人一样。', '都互相说是骗子的，两人一组，一真一假。'], pitfall: '骗子说「他是骗子」，这句也是假话，所以那个人是老实人。', figHTML: U.rowsSVG([['说「他是骗子」', 'xo', '相反'], ['说「他是老实人」', 'oo xx', '一样']]), variants: ['dao', 'ren'] },
        { kind: 'pick', rows: [['几句话里只有一句真（假）', '找相反的两句', ['shui', 'he']], ['老实人和骗子', '看两人一样还是相反', ['dao', 'ren']]] },
        { kind: 'chant', chant: '两句相反找出来，一真一假跑不开；剩下全真或全假，反过一想就明白。' }
      ]
    },
    variants: [
      { id: 'shui', setting: 'vZhShui', label: '是谁做的', idea: '先找正好相反的两句，一定一真一假，剩下的话就全定下来了。', gen: U.retry(genShui) },
      { id: 'he', setting: 'vZhHe', label: '在哪个盒子', idea: '找意思正好相反的两张纸条，一真一假，剩下的纸条是真是假就知道了。', gen: U.retry(genHe) },
      { id: 'dao', setting: 'vZhDao', label: '有几个老实人', idea: '说别人是骗子的，两人一定相反；一组里一真一假，再数一共几个。', gen: U.retry(genDao) },
      { id: 'ren', setting: 'vZhRen', label: '他是哪种人', idea: '从看得出真假的那句开始，往前一个一个推，相反还是一样。', gen: U.retry(genRen) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '真话和假话练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.zhenhua = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
