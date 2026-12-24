/**
 * 知识点「除法的意义」（二年级上 02，对照学而思秘籍 3 级第 3 讲例 1～5；拆题笔记 docs/l2/二上-02-除法的意义.md）。
 * 旧课「除法的三层含义」翻新，id 不变；「倍数」移到二年级下「认识倍」。concept 三条：
 *   平均分，求每份几个（share）；几个几个地分，求能分几份（group）；做除法，想乘法（qing 一乘两除、qiu 找被除数和除数）。
 * 三档：入门一步；提高先拿走一些再分；挑战先求一共再重新分。独立自检 tools/check-aoshu-gen.js 的 checkChufa。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var CIRC = ['①', '②', '③']
  function mk(v, o) { return U.makeQ('chufa', v, o) }
  function rep(t, n) { return new Array(n + 1).join(t) }
  /* 圈一圈的图：k 组，每组 a 个，一行放 per 组 */
  function rings(a, k) {
    var per = a > 6 ? 2 : a > 4 ? 3 : 4, rows = []
    for (var i = 0; i < k; i += per) rows.push(['', rep('(' + rep('o', a) + ')', Math.min(per, k - i))])
    return U.rowsSVG(rows).replace('<svg ', '<svg class="fig-e2" ')
  }
  /* 点子图：r 行，每行 a 个 */
  function grid(a, r, cls, k) {
    var s = ''
    for (var i = 0; i < r; i++) for (var j = 0; j < a; j++) s += '<circle cx="' + (j * 14 + 8) + '" cy="' + (i * 14 + 8) + '" r="4.6" fill="#fff" stroke="#000" stroke-width="1.3"/>'
    return U.svgBox(a * 14 + 2, r * 14 + 2, cls, k, s)
  }

  function ab(s) {
    var d = s.difficulty
    return d === 'L1' ? [R(2, 5), R(2, 6)] : [R(3, 9), R(3, 9)]
  }
  function I(n, u) { return { n: n, u: u } }
  /* 装的东西和容器要配得上 */
  var BOX = [
    ['盒', '放进', '个盒子', [I('铅笔', '支'), I('积木', '块')]], ['盘', '放进', '个盘子', [I('苹果', '个'), I('饺子', '个')]],
    ['袋', '装进', '个袋子', [I('糖', '颗'), I('桃子', '个')]], ['人', '分给', '个小朋友', [I('贴纸', '张'), I('卡片', '张'), I('糖', '颗')]]
  ]

  /* ---------- ① 平均分 / ② 几个几个地分：同一批情景，问法不同 ---------- */
  function genDiv(kind) {
    return function (s) {
      var d = s.difficulty, x = ab(s), a = x[0], k = x[1], T = a * k, b = U.pick(BOX), it = U.pick(b[3])
      if (d === 'L1' && T > 30) return null
      if (T < 6) return null
      var share = kind === 'share'
      var form = d === 'L1' ? 'one' : d === 'L2' ? U.pick(['one', 'left']) : U.pick(['left', 'again'])
      var what = it.u + it.n, pre, sol = [], key
      if (form === 'one') { pre = '有 ' + T + ' ' + what + '，'; key = 'one:' + T + ',' + (share ? k : a) }
      else if (form === 'left') {
        var g = R(2, 12)
        pre = '有 ' + (T + g) + ' ' + what + '，先拿走 ' + g + ' ' + it.u + '，剩下的'
        sol.push(['第 1 步', '先算剩下几' + it.u + '：' + (T + g) + ' − ' + g + ' = ' + T + '（' + it.u + '）。'])
        key = 'left:' + (T + g) + ',' + g + ',' + (share ? k : a)
      } else {
        /* 先告诉另一种分法，求出一共，再重新分 */
        var a2 = R(2, 9), k2 = T / a2
        if (k2 % 1 || k2 > 9 || k2 < 2 || a2 === a || a2 === k) return null
        pre = '每' + b[0] + (b[0] === '人' ? '分 ' : '放 ') + a2 + ' ' + what + '，正好' + (b[0] === '人' ? '分给 ' : '放满 ') + k2 + ' ' + b[2] + '。同样这些' + it.n + '，'
        sol.push(['第 1 步', '先算一共有几' + it.u + '：' + a2 + ' × ' + k2 + ' = ' + T + '（' + it.u + '）。'])
        key = 'again:' + a2 + ',' + k2 + ',' + (share ? k : a)
      }
      var stem, step = form === 'one' ? '列算式' : '第 2 步'
      if (share) {
        stem = pre + (form === 'again' ? '改成' : '') + '平均' + b[1] + ' ' + k + ' ' + b[2] + '，每' + b[0] + (form === 'again' ? '是' : '有') + '几' + it.u + '？'
        sol.unshift(['想一想', '知道分成 ' + k + ' 份，求每份有几' + it.u + '，是平均分，用除法：总数 ÷ 份数 = 每份数。'])
        sol.push([step, T + ' ÷ ' + k + ' = ' + a + '（' + it.u + '）。想口诀：' + U.koujue(a, k) + '。'])
        sol.push(['验一验', '每' + b[0] + ' ' + a + ' ' + it.u + '，' + k + ' ' + (b[0] === '人' ? '个人' : b[0]) + '一共 ' + a + ' × ' + k + ' = ' + T + '（' + it.u + '）✓'])
      } else {
        stem = pre + (form === 'again' ? '改成' : '') + '每' + b[0] + (b[0] === '人' ? '分 ' : '放 ') + a + ' ' + it.u + '，' + (b[0] === '人' ? '能分给几个小朋友？' : '能放满几' + b[0] + '？')
        sol.unshift(['想一想', '知道每份是 ' + a + ' ' + it.u + '，求能分几份，就是看' + (form === 'one' ? ' ' + T + ' ' : '总数') + '里面有几个 ' + a + '，也用除法：总数 ÷ 每份数 = 份数。'])
        sol.push([step, T + ' ÷ ' + a + ' = ' + k + '（' + (b[0] === '人' ? '个' : b[0]) + '）。想口诀：' + U.koujue(a, k) + '。'])
        sol.push(['验一验', k + ' 个 ' + a + ' 是 ' + a + ' × ' + k + ' = ' + T + ' ✓'])
      }
      var unit = share ? it.u : b[0] === '人' ? '个' : b[0]
      return mk(kind, {
        theme: form, stem: stem, ans: share ? a : k, unit: unit,
        label: share ? '每' + b[0] + (form === 'again' ? '是' : '有') : b[0] === '人' ? '能分给' : '能放满', suffix: share ? it.u + '。' : b[0] === '人' ? '个小朋友。' : b[0] + '。',
        sol: sol, dia: T <= 36 ? rings(a, k) : null, key: key
      })
    }
  }

  /* ---------- ③ 做除法，想乘法 ---------- */
  function genQing(s) {
    var d = s.difficulty, x = ab(s), a = x[0], k = x[1], T = a * k
    if (a === k) return null
    var form = d === 'L1' ? U.pick(['tu', 'ju']) : d === 'L2' ? U.pick(['tu', 'ju', 'yi']) : U.pick(['ju', 'yi'])
    if (form === 'yi') {
      /* 同一个情景，三道算式各求什么 */
      var W = U.pick([
        { t: '同学们站队', p: '每排几人', n: '站了几排', a: '一共几人', u: '人', c: '排', e: '每排 ', f: '站了 ' },
        { t: '妈妈把饺子装盘', p: '每盘几个', n: '装了几盘', a: '一共几个', u: '个', c: '盘', e: '每盘 ', f: '装了 ' },
        { t: '老师发本子', p: '每人几本', n: '发给几人', a: '一共几本', u: '本', c: '人', e: '每人 ', f: '发给 ' }
      ])
      var ask = R(0, 2), eq = [T + ' ÷ ' + k, T + ' ÷ ' + a, a + ' × ' + k][ask], opt = U.shuffled([0, 1, 2]), names = [W.p, W.n, W.a]
      return mk('qing', {
        theme: form, stem: W.t + '，' + W.e + a + ' ' + W.u + '，' + W.f + k + ' ' + W.c + '，一共 ' + T + ' ' + W.u + '。算式 ' + eq + ' 求的是哪一个？' + opt.map(function (i, j) { return CIRC[j] + names[i] }).join('　'),
        ans: CIRC[opt.indexOf(ask)], label: '求的是', work: '想一想',
        sol: [
          ['想一想', '三个数各是什么：' + a + ' 是' + W.p + '，' + k + ' 是' + W.n + '，' + T + ' 是' + W.a + '。'],
          ['算一算', eq + ' = ' + [a, k, T][ask] + '，' + [a, k, T][ask] + ' 就是「' + names[ask] + '」。']
        ], key: 'yi:' + a + ',' + k + ',' + ask
      })
    }
    var A1 = T + ' ÷ ' + a + ' = ' + k, A2 = T + ' ÷ ' + k + ' = ' + a
    return mk('qing', {
      theme: form,
      stem: form === 'tu' ? '看图：每行 ' + a + ' 个，有 ' + k + ' 行，乘法算式是 ' + a + ' × ' + k + ' = ' + T + '。请再写出两道除法算式。' : '口诀「' + U.koujue(a, k) + '」能写出两道不一样的除法算式，是哪两道？',
      fig: form === 'tu' ? grid(a, k, 'fig-e2', 1.4) : null,
      ans: A1 + '；' + A2, fields: [['算式一', 'wide'], ['算式二', 'wide']],
      sol: [
        ['想一想', '乘法倒过来就是除法：把乘出来的 ' + T + ' 放在最前面，除以其中一个数，就得另一个数。'],
        ['写一写', A1 + '；' + A2 + '。'],
        ['小心陷阱', '除法里两个数不能随便换位置，总数 ' + T + ' 一定写在「÷」的前面。']
      ], last: A1 + '；' + A2 + '（哪道写在前面都可以）。', key: form + ':' + a + ',' + k
    })
  }

  function genQiu(s) {
    var d = s.difficulty, x = ab(s), b = x[0], c = x[1], T = b * c, B = '（　）'
    var form = d === 'L1' ? U.pick(['chu', 'bei']) : d === 'L2' ? U.pick(['chu', 'bei', 'ji']) : U.pick(['lian', 'lian', 'ji'])
    if (form === 'chu') {
      return mk('qiu', {
        theme: form, stem: '括号里填几？　' + T + ' ÷ ' + B + ' = ' + c, ans: b, label: '括号里填', work: '想乘法',
        sol: [['想一想', '除法想乘法：几乘 ' + c + ' 得 ' + T + '？'], ['想口诀', U.koujue(b, c) + '，填 ' + b + '。也就是 ' + T + ' ÷ ' + c + ' = ' + b + '。'], ['验一验', T + ' ÷ ' + b + ' = ' + c + ' ✓']], key: 'chu:' + T + ',' + b
      })
    }
    if (form === 'bei') {
      return mk('qiu', {
        theme: form, stem: '括号里填几？　' + B + ' ÷ ' + b + ' = ' + c, ans: T, label: '括号里填', work: '想乘法',
        sol: [['想一想', '一个数平均分成 ' + b + ' 份，每份是 ' + c + '，这个数就是 ' + b + ' 个 ' + c + '。'], ['列算式', c + ' × ' + b + ' = ' + T + '。'], ['小心陷阱', '括号在「÷」前面，求的是总数，要用乘，不是再除一次。']], key: 'bei:' + b + ',' + c
      })
    }
    if (form === 'ji') {
      var n = U.pick([6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 24, 27, 28, 30, 32, 35, 36, 40, 42, 45, 48, 54, 56, 63, 72]), ps = []
      for (var p = 1; p <= 9; p++) if (n % p === 0 && n / p <= 9) ps.push([p, n / p])
      if (d === 'L3' && ps.length < 3) return null
      return mk('qiu', {
        theme: form, stem: n + ' ÷（　）=（　），两个括号里都填 1～9 的数，一共有几种填法？', ans: ps.length, unit: '种', label: '一共有', suffix: '种填法。', work: '想乘法', rows: 2,
        sol: [['想一想', n + ' ÷ 几 = 几，就是几乘几得 ' + n + '。从除以 1 开始，按顺序试。'], ['列一列', ps.map(function (y) { return n + ' ÷ ' + y[0] + ' = ' + y[1] }).join('，') + '。'], ['数一数', '一共 ' + ps.length + ' 种' + (n > 9 ? '。' + n + ' ÷ 1 = ' + n + ' 不行，' + n + ' 比 9 大。' : '，别漏了 ' + n + ' ÷ 1 = ' + n + '。')]], key: 'ji:' + n
      })
    }
    /* 两边都是除法 */
    var p2 = R(2, 9), T2 = p2 * c, front = U.rand() < 0.5
    if (p2 === b) return null
    return mk('qiu', {
      theme: form, stem: '括号里填几，两边才相等？　' + (front ? B + ' ÷ ' + b : T + ' ÷ ' + B) + ' = ' + T2 + ' ÷ ' + p2, ans: front ? T : b, label: '括号里填', work: '想乘法',
      sol: [
        ['第 1 步', '先算能算的那一边：' + T2 + ' ÷ ' + p2 + ' = ' + c + '。'],
        ['第 2 步', front ? '几除以 ' + b + ' 得 ' + c + '？想乘法：' + c + ' × ' + b + ' = ' + T + '。' : T + ' 除以几得 ' + c + '？想口诀：' + U.koujue(b, c) + '，填 ' + b + '。'],
        ['验一验', T + ' ÷ ' + b + ' = ' + c + '，两边都是 ' + c + ' ✓']
      ], key: 'lian:' + (front ? 'q' : 'h') + ':' + b + ',' + c + ',' + p2
    })
  }

  var TOPIC = {
    id: 'chufa',
    no: '02',
    stage: 'L2A',
    name: '除法的意义',
    lesson: {
      v2: true,
      type: 'concept',
      title: '除法的意义 · 方法讲解',
      goal: '分得清「平均分几份」和「几个分一份」，都会用除法；做除法会想乘法口诀。',
      think: {
        q: '一些糖，每人分 4 颗，正好分给 6 个小朋友。如果只分给 3 个小朋友，每人能分到几颗？',
        a: '8 颗。先求一共：4 × 6 = 24 颗，再平均分给 3 人：24 ÷ 3 = 8 颗。人少了一半，每人就多分一份。'
      },
      sections: [
        {
          kind: 'hook',
          paras: ['12 个桃子，可以平均放进 3 个盘子；也可以每盘放 3 个，看看能放几盘。', '这两种分法不一样，写出来却都是 12 ÷ 3 = 4。前一个 4 是「每盘 4 个」，后一个 4 是「4 盘」。'],
          figHTML: U.rowsSVG([['分 3 盘', '(oooo)(oooo)(oooo)'], ['每盘 3 个', '(ooo)(ooo)(ooo)(ooo)']])
        },
        {
          kind: 'move',
          name: '平均分：知道份数，求每份',
          tip: '「平均分成几份」，求每份有几个。',
          steps: ['找总数：一共有几个？', '找份数：平均分成几份？', '总数 ÷ 份数 = 每份数。'],
          pitfall: '一定要「平均」分，每份一样多，才能用除法。',
          figHTML: U.rowsSVG([['12 ÷ 3', '(oooo)(oooo)(oooo)', '每份 4 个']]),
          variants: ['share']
        },
        {
          kind: 'move',
          name: '几个几个地分：知道每份，求份数',
          tip: '「每几个一份」，求能分几份，就是看里面有几个几。',
          steps: ['找总数：一共有几个？', '找每份数：几个分一份？', '总数 ÷ 每份数 = 份数。'],
          pitfall: '答案的单位不一样：求每份用「个」，求份数用「盘、袋、人」。',
          figHTML: U.rowsSVG([['12 ÷ 3', '(ooo)(ooo)(ooo)(ooo)', '4 份']]),
          variants: ['group']
        },
        {
          kind: 'move',
          name: '做除法，想乘法',
          tip: '一句口诀能算一道乘法、两道除法。',
          steps: ['24 ÷ 6 = ？ 就想：几乘 6 得 24？', '四六二十四，所以是 4。', '倒过来用：（　）÷ 6 = 4，求总数，4 × 6 = 24。'],
          pitfall: '先看括号在哪儿：在「÷」前面，求的是总数，用乘；在「÷」后面，用除。',
          variants: ['qing', 'qiu']
        },
        {
          kind: 'pick',
          rows: [
            ['平均分成几份，每份几个？', '平均分：知道份数，求每份', ['share']],
            ['每几个一份，能分几份？', '几个几个地分：知道每份，求份数', ['group']],
            ['除法算式里少了一个数', '做除法，想乘法', ['qing', 'qiu']]
          ]
        },
        { kind: 'chant', chant: '平均分几份，求每份来除；几个分一份，求几份也除；做除想口诀，总数放前头。' }
      ]
    },
    variants: [
      { id: 'share', setting: 'vChShare', label: '平均分，求每份', idea: '知道总数和分成几份，求每份有几个：总数 ÷ 份数 = 每份数。', gen: U.retry(genDiv('share')) },
      { id: 'group', setting: 'vChGroup', label: '几个一份，求几份', idea: '知道总数和每份几个，求能分几份，就是看总数里面有几个几：总数 ÷ 每份数 = 份数。', gen: U.retry(genDiv('group')) },
      { id: 'qing', setting: 'vChQing', label: '一句口诀三道算式', idea: '乘法倒过来就是除法：乘出来的总数放前面，除以其中一个数，就得另一个数。', gen: U.retry(genQing) },
      { id: 'qiu', setting: 'vChQiu', label: '除法里填括号', idea: '看括号在哪儿：缺总数就把两个数乘起来；缺后面的数，就想口诀几乘几得总数。', gen: U.retry(genQiu) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '除法的意义练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  TOPIC._test = { rings: rings, grid: grid }
  root.SumSum.aoshu.topics.chufa = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
