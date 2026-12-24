/**
 * 知识点「合理安排：沏茶和烙饼」（二年级上 29，老课「统筹优化初步」翻新，对照学而思秘籍 3 级第 15 讲例 1～3、练 1、2、5、7、9、11；拆题笔记 docs/l2/二上-29-沏茶和烙饼.md）。
 * method 两招：等的时候做小事（tea、dao）；锅不空着，单数张最后 3 张换着烙（pan）。排队、过河在 aoshu-topic-tongchou2.js。
 * 独立自检 tools/check-aoshu-gen.js 的 checkTongchou（把做事的顺序全排一遍、烙饼一锅一锅搜）。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('tongchou', v, o) }

  /* 场景：pre 必须先做，wait 自己在等的，after 最后做，small 随时能做的小事 [名字, 最少, 最多] */
  var CTX = [
    { q: '小明给客人沏茶', pre: ['洗水壶', 1, 2], wait: ['烧水', 7, 15], after: ['沏茶', 1, 2], small: [['洗茶杯', 1, 3], ['找茶叶', 1, 3], ['拿点心', 1, 3], ['擦桌子', 2, 4]], end: '客人最快几分钟能喝上茶', w: '水在烧' },
    { q: '妈妈下班回家做晚饭', pre: ['淘米', 1, 3], wait: ['电饭锅煮饭', 20, 30], after: ['盛饭', 1, 2], small: [['洗菜', 3, 6], ['切菜', 3, 6], ['炒菜', 5, 9], ['摆碗筷', 1, 3]], end: '全家最快几分钟能吃上饭', w: '饭在煮' },
    { q: '小红周末帮忙洗衣服', pre: ['把衣服放进洗衣机', 1, 2], wait: ['洗衣机洗衣服', 25, 40], after: ['晾衣服', 3, 5], small: [['扫地', 5, 9], ['整理书包', 3, 6], ['浇花', 2, 5], ['擦桌子', 2, 5]], end: '全部做完最少要几分钟', w: '洗衣机在洗' },
    { q: '小刚早上起床', pre: ['穿衣服', 2, 4], wait: ['热牛奶', 5, 10], after: ['吃早饭', 6, 10], small: [['刷牙', 2, 4], ['洗脸', 1, 3], ['整理床铺', 2, 4]], end: '最快几分钟后能出门', w: '牛奶在热' }
  ]
  function plus(a) { return a.join(' + ') }
  function bar(rows, T) { /* 横条时间图：每行 [[开始, 长, 名字]] */
    var g = 230 / T, s = ''
    rows.forEach(function (r, i) { r.forEach(function (b) { var x = 4 + b[0] * g, w = b[1] * g; s += '<rect x="' + x.toFixed(1) + '" y="' + (3 + i * 20) + '" width="' + w.toFixed(1) + '" height="16" fill="' + (i ? '#fff' : '#ddd') + '" stroke="#000" stroke-width="1"/><text x="' + (x + w / 2).toFixed(1) + '" y="' + (15 + i * 20) + '" font-size="' + (w < 16 ? 7.5 : 9) + '" text-anchor="middle">' + (w < b[2].length * 9 + 14 ? b[1] : b[2] + ' ' + b[1]) + '</text>' }) })
    return U.svgBox(240, rows.length * 20 + 6, 'fig-e1', 1.35, s)
  }
  function genTea(s) {
    var d = s.difficulty, c = U.pick(CTX), pre = R(c.pre[1], c.pre[2]), w = R(c.wait[1], c.wait[2]), aft = R(c.after[1], c.after[2]), sm = U.shuffled(c.small).slice(0, d === 'L1' ? 2 : 3), t = sm.map(function (x) { return R(x[1], x[2]) }), S = t.reduce(function (a, b) { return a + b }, 0), over = S > w
    if (c === CTX[2] || c === CTX[1] && d !== 'L3') { w = R(10, 20) }
    over = S > w
    if (d === 'L1' && over || S === w && d !== 'L3') return null
    if (d === 'L2' && over || d === 'L3' && !over && U.rand() < 0.5) return null
    var T = pre + Math.max(w, S) + aft, all = pre + w + aft + S, sheng = d !== 'L1' && !over && U.rand() < 0.25
    var items = U.shuffled([[c.pre[0], pre], [c.wait[0], w], [c.after[0], aft]].concat(sm.map(function (x, i) { return [x[0], t[i]] })))
    var seq = c.pre[0] + ' → ' + c.wait[0] + '（' + (over ? '' : '同时 ') + sm.map(function (x) { return x[0] }).join('、') + '） → ' + c.after[0]
    var x = pre, r2 = sm.map(function (m, i) { var o = [x, t[i], m[0]]; x += t[i]; return o })
    return mk('tea', {
      theme: sheng ? 'sheng' : over ? 'chang' : 'fang', stem: c.q + '，要做这些事：' + items.map(function (i) { return i[0] + ' ' + i[1] + ' 分' }).join('、') + '。要先' + c.pre[0] + '才能' + (c.wait[0] === '洗衣机洗衣服' ? '开始洗' : c.wait[0].replace('电饭锅', '')) + '，' + (c.after[0] === '吃早饭' ? '别的都做完再吃早饭' : '最后才能' + c.after[0]) + '。' + (sheng ? '安排得好，比一件一件做能省几分钟？' : c.end + '？'), ans: sheng ? all - T : T, unit: '分', label: sheng ? '能省' : '最少', suffix: '分。',
      sol: [
        ['想一想', c.w + '的时候，人不用一直等着，可以做别的小事。'],
        ['小事一共', sm.map(function (x, i) { return x[0] + ' ' + t[i] }).join('、') + '：' + plus(t) + ' = ' + S + '（分）' + (over ? '，比 ' + w + ' 分长，等的时候做不完。' : S === w ? '，正好和等的时间一样长。' : '，' + w + ' 分里做得完。')],
        ['排一排', seq + '。'],
        ['算一算', pre + ' + ' + (over ? S : w) + ' + ' + aft + ' = ' + T + '（分）。' + (over ? '中间按做小事的 ' + S + ' 分算，等的 ' + w + ' 分已经包在里面。' : '小事不另外花时间。')],
        sheng ? ['省几分', '一件一件做要 ' + all + ' 分，' + all + ' − ' + T + ' = ' + (all - T) + '（分），省的就是做小事的时间。'] : null
      ].filter(Boolean), dia: bar([[[0, pre, c.pre[0]], [pre, w, c.wait[0]], [T - aft, aft, c.after[0]]], r2], T), key: [CTX.indexOf(c), pre, w, aft].join() + ':' + t.join() + ':' + sm.map(function (x) { return x[0] }).join()
    })
  }

  /* 最晚几点起床 / 两件等的事 */
  function clock(m) { return Math.floor(m / 60) + ' 时' + (m % 60 ? ' ' + m % 60 + ' 分' : '') }
  function genLian(s) {
    var d = s.difficulty, f = d === 'L1' ? 'liang' : U.pick(['liang', 'wan', 'wan']), a, b, c, e
    if (f === 'liang') {
      /* 机器 A 开着 w1 分，之后手做 a 分；另一件手做小事 b、c */
      var X = U.pick([['洗衣机洗衣服', '晾衣服', '扫地', '做作业'], ['烤箱烤面包', '切面包', '洗水果', '摆盘子'], ['电饭锅煮饭', '盛饭', '洗菜', '炒菜']]), w = R(12, 30)
      a = R(2, 5); b = R(3, d === 'L1' ? 6 : 12); c = R(4, d === 'L1' ? 6 : 14)
      if (b + c === w || d === 'L1' && b + c > w || d === 'L3' && b + c < w) return null
      var T = Math.max(w, b + c) + a
      return mk('lian', {
        theme: f, stem: X[0] + '要 ' + w + ' 分，不用人看着，好了以后再' + X[1] + '要 ' + a + ' 分。' + X[2] + '要 ' + b + ' 分，' + X[3] + '要 ' + c + ' 分，都要人做。一个人把这些全做完，最少几分钟？', ans: T, unit: '分', label: '最少', suffix: '分。',
        sol: [['想一想', X[0] + '不用人看着，先打开它，人去做别的。'], ['第 1 步', X[2] + '和' + X[3] + '：' + b + ' + ' + c + ' = ' + (b + c) + '（分）。'], ['第 2 步', (b + c < w ? w + ' 分里做得完，要等满 ' + w + ' 分' : '比 ' + w + ' 分长，机器先停了，人还要做完，用 ' + (b + c) + ' 分') + '。'], ['第 3 步', Math.max(w, b + c) + ' + ' + a + ' = ' + T + '（分）。']], dia: bar([[[0, w, X[0]], [T - a, a, X[1]]], [[0, b, X[2]], [b, c, X[3]]]], T), key: f + ':' + [w, a, b, c] + X[1]
      })
    }
    /* 最晚几时几分起床 */
    a = R(3, 6); w = R(8, 15); b = R(2, 5); c = R(2, 5); e = R(5, 10)
    if (b + c >= w) return null
    var way = R(1, 3) * 5, at = 7 * 60 + R(6, 12) * 5, need = a + w + e + way, up = at - need
    return mk('lian', {
      theme: f, stem: '小丽早上要做这些事：穿衣服 ' + a + ' 分，煮粥 ' + w + ' 分（不用看着），刷牙洗脸 ' + b + ' 分，整理书包 ' + c + ' 分，吃早饭 ' + e + ' 分，走到学校 ' + way + ' 分。穿好衣服才能煮粥，' + clock(at) + '要到学校。她最晚几时几分起床？', ans: clock(up), label: '最晚', suffix: '起床。', work: '算一算',
      sol: [['第 1 步', '煮粥的时候刷牙洗脸、整理书包，' + b + ' + ' + c + ' = ' + (b + c) + '，' + w + ' 分里做得完。'], ['第 2 步', '一共要 ' + [a, w, e, way].join(' + ') + ' = ' + need + '（分）。'], ['第 3 步', '从 ' + clock(at) + '往前倒推 ' + need + ' 分，是 ' + clock(up) + '。'], ['小心陷阱', '走到学校的时间也要算进去。']], dia: bar([[[0, a, '穿衣'], [a, w, '煮粥'], [a + w, e, '吃饭'], [a + w + e, way, '走路']], [[a, b, '刷牙'], [a + b, c, '书包']]], need), key: f + ':' + [a, w, b, c, e, way, at]
    })
  }

  /* 烙饼：n 张，一锅 k 张，每面 m 分 */
  function rounds(n, k) { return n < k ? 2 : Math.ceil(2 * n / k) }
  function genPan(s) {
    var d = s.difficulty, k = d === 'L3' && U.rand() < 0.35 ? 3 : 2, n = d === 'L1' ? R(2, 6) : R(3, 9), m = R(1, d === 'L1' ? 3 : 5), q = rounds(n, k), T = q * m, f = d === 'L1' ? 'zheng' : U.pick(['zheng', 'zheng', 'guo', 'dao']), t = U.pick([['烙饼', '张', '饼'], ['煎鸡蛋', '个', '蛋'], ['煎牛排', '块', '牛排'], ['烤面包片', '片', '面包片']])
    if (k === 3 && 2 * n % 3 && f !== 'zheng' || n <= k && d === 'L3') return null
    if (k === 3 && 2 * n % 3) return null
    var pre = t[0] + '，一口锅每次最多放 ' + k + ' ' + t[1] + '，两面都要' + t[0][0] + '，每面 ' + m + ' 分。', odd = k === 2 && n % 2
    var how = k === 2 ? (odd ? [['单数' + t[1], n > 3 ? '先 2 ' + t[1] + ' 2 ' + t[1] + '地' + t[0][0] + '，留下最后 3 ' + t[1] + '换着' + t[0][0] + '。' : '3 ' + t[1] + '换着' + t[0][0] + '，锅里一直是满的。'], ['最后 3 ' + t[1], '第 1 次：甲正、乙正；第 2 次：甲反、丙正；第 3 次：乙反、丙反。3 次就好。']] : [['双数' + t[1], '2 ' + t[1] + '一起' + t[0][0] + '，正面一次、反面一次，锅一直是满的。']]) : [['想一想', '每次都放满 3 ' + t[1] + '，锅一直不空。']]
    var cnt = ['数面数', n + ' ' + t[1] + '有 ' + n + ' × 2 = ' + 2 * n + '（面），每次' + t[0][0] + ' ' + k + ' 面，' + 2 * n + ' ÷ ' + k + ' = ' + q + '（次）。']
    if (f === 'dao') { if (k !== 2) return null; return mk('pan', {
      theme: f, stem: pre + '锅不空着，' + T + ' 分钟最多能' + t[0][0] + '好几' + t[1] + '？', ans: n, unit: t[1], label: '最多', suffix: t[1] + '。',
      sol: [['第 1 步', T + ' ÷ ' + m + ' = ' + q + '（次）。'], ['第 2 步', '每次 2 面，一共 2 × ' + q + ' = ' + 2 * q + '（面）。'], ['第 3 步', '每' + t[1] + ' 2 面，' + 2 * q + ' ÷ 2 = ' + n + '（' + t[1] + '）。']], dia: sheet(n, 2), key: f + ':' + [n, k, m] + t[2]
    }) }
    if (f === 'guo') return mk('pan', {
      theme: f, stem: t[0] + '，一口锅每次最多放 ' + k + ' ' + t[1] + '，两面都要' + t[0][0] + '。' + t[0][0] + ' ' + n + ' ' + t[1] + '，至少要放几次？（锅里放一次、' + t[0][0] + '好一面，算一次）', ans: q, unit: '次', label: '至少', suffix: '次。', sol: [cnt].concat(how), dia: k === 2 ? sheet(n, 2) : '', key: f + ':' + [n, k] + t[2]
    })
    return mk('pan', {
      theme: odd ? 'dan' : 'zheng', stem: pre + t[0][0] + ' ' + n + ' ' + t[1] + '，最少要几分钟？', ans: T, unit: '分', label: '最少', suffix: '分。',
      sol: [cnt].concat(how, [['算一算', m + ' × ' + q + ' = ' + T + '（分）。'], odd ? ['小心陷阱', '最后一' + t[1] + '单独' + t[0][0] + '，锅会空一半，要多花 ' + m + ' 分。'] : null].filter(Boolean)), dia: k === 2 ? sheet(n, 2) : '', key: 'zheng:' + [n, k, m] + t[2]
    })
  }
  /* 每次锅里放哪两面 */
  function plan(n) {
    var o = [], i = 1
    while (n - i + 1 > 3 || n - i + 1 === 2) { o.push([i + '正', i + 1 + '正'], [i + '反', i + 1 + '反']); i += 2 }
    if (n - i + 1 === 3) o.push([i + '正', i + 1 + '正'], [i + '反', i + 2 + '正'], [i + 1 + '反', i + 2 + '反'])
    return o
  }
  function sheet(n) {
    var P = plan(n), s = ''
    P.forEach(function (p, i) { var x = 4 + i * 32; s += '<rect x="' + x + '" y="14" width="28" height="30" rx="5" fill="#fff" stroke="#000" stroke-width="1.1"/><text x="' + (x + 14) + '" y="10" font-size="8.5" text-anchor="middle">第' + (i + 1) + '次</text><text x="' + (x + 14) + '" y="27" font-size="9.5" text-anchor="middle">' + p[0] + '</text><text x="' + (x + 14) + '" y="40" font-size="9.5" text-anchor="middle">' + p[1] + '</text>' })
    return U.svgBox(P.length * 32 + 6, 48, 'fig-e2', 1.2, s)
  }

  var TOPIC = {
    id: 'tongchou',
    no: '29',
    stage: 'L2A',
    name: '合理安排：沏茶和烙饼',
    lesson: {
      v2: true,
      type: 'method',
      title: '沏茶和烙饼 · 方法讲解',
      goal: '会找出「不用人看着」的时间，把小事放进去；会让锅一直放满，算出最少要几分钟。',
      think: {
        q: '一口锅每次能烙 3 张饼，两面都要烙，每面 1 分。烙 4 张饼，最少要几分钟？',
        a: '3 分。4 张饼有 8 面，每次 3 面，两次只有 6 面，不够，要 3 次。甲正乙正丙正，甲反乙反丁正，丙反丁反，3 分。'
      },
      sections: [
        {
          kind: 'hook',
          paras: ['客人来了，要洗水壶 1 分、烧水 10 分、洗茶杯 2 分、找茶叶 1 分、沏茶 1 分。一件一件做，要 15 分。', '想一想：水在烧的 10 分里，你站着干等吗？']
        },
        {
          kind: 'move',
          name: '等的时候做小事',
          tip: '机器在忙，人就空出来了。',
          steps: ['找出不用人看着的事：烧水、煮饭、洗衣机洗。', '看看什么必须先做，什么只能最后做。', '剩下的小事加起来，看等的时候做不做得完：做得完就不另花时间。'],
          pitfall: '小事比等的时间还长，中间就按做小事的时间算。',
          figHTML: bar([[[0, 2, '洗壶'], [2, 10, '烧水'], [12, 2, '沏茶']], [[2, 4, '洗茶杯'], [6, 3, '找茶叶']]], 14),
          variants: ['tea', 'lian']
        },
        {
          kind: 'move',
          name: '锅不空着',
          tip: '每一次都放满，时间就最少。',
          steps: ['数一共要烙几面：张数 × 2。', '面数 ÷ 每次能放几张 = 至少几次。', '双数张两张一起；单数张，留最后 3 张换着烙。'],
          pitfall: '3 张饼不是 4 次，是 3 次：先甲正乙正，再甲反丙正，最后乙反丙反。',
          figHTML: sheet(3),
          variants: ['pan']
        },
        {
          kind: 'pick',
          rows: [
            ['烧水、煮饭、洗衣机，问最快几分', '等的时候做小事', ['tea', 'lian']],
            ['一口锅放几张，两面都要烙', '锅不空着', ['pan']]
          ]
        },
        { kind: 'chant', chant: '等着的时间别浪费，小事一件件塞进去；烙饼先把面数清，锅里放满不留空。' }
      ]
    },
    variants: [
      { id: 'tea', setting: 'vTcTea', label: '沏茶、做饭', idea: '找出不用人看着的那件事，等它的时候把小事都做完，时间只算先做的、等的和最后做的。', gen: U.retry(genTea) },
      { id: 'lian', setting: 'vTcLian', label: '边等边做、最晚几点', idea: '先打开不用人看着的机器，人去做别的；求最晚几点，就从到的时间往前倒推。', gen: U.retry(genLian) },
      { id: 'pan', setting: 'vTcPan', label: '烙饼（锅不空着）', idea: '先数一共有几面，每次把锅放满，面数除以每次放几张就是次数，再乘每面的时间。', gen: U.retry(genPan) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '沏茶和烙饼练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  TOPIC._test = { rounds: rounds, plan: plan, bar: bar }
  root.SumSum.aoshu.topics.tongchou = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
