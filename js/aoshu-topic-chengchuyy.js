/**
 * 知识点「乘除应用题」（二年级上 09，对照学而思秘籍 3 级第 8 讲例 1～4、第 20 讲例 1～5，4 级第 11 讲例 5；拆题笔记 docs/l2/二上-09-乘除应用题.md）。
 * method 三招：挑条件（tiao：多余的划掉 duo、藏起来的找出来 cang）；先求一份，再求几份（yi：求总数 zheng、求份数 fan、几个几 bei）；
 * 先求中间那一步（zhong 两三步，ban 搬几次才一样多）。
 * 每道题的数量关系写在 key 里（形式:参数），独立自检 tools/check-aoshu-gen.js 的 checkChengchuyy 从题干的数重算。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('chengchuyy', v, o) }
  function rg(s) { return s.difficulty === 'L1' ? R(2, 5) : R(3, 9) }

  /* ---------- 第一招：挑条件 ---------- */
  function duo(s) {
    var a = rg(s), k = rg(s), T = a * k, x = R(2, 30), A = U.pick(U.NAMES), i = R(0, s.difficulty === 'L1' ? 2 : 5)
    if (x === a || x === k || x === T) return null
    var c = [
      { q: '一本故事书 ' + x + ' 元，' + A + '每天看 ' + a + ' 页，看了 ' + k + ' 天。' + A + '看了几页？', no: '书 ' + x + ' 元，和看了几页没关系', m: 1, u: '页', l: '看了' },
      { q: '水果店里有 ' + k + ' 箱苹果，每箱 ' + a + ' 个，上午来了 ' + x + ' 个客人。店里有几个苹果？', no: '来了几个客人，和有几个苹果没关系', m: 1, u: '个', l: '店里有', s: '苹果' },
      { q: '老师有 ' + T + ' 支铅笔和 ' + x + ' 块橡皮，把铅笔平均分给 ' + k + ' 个组。每组分到几支铅笔？', no: '只分铅笔，橡皮有几块不用管', m: 0, by: k, u: '支', l: '每组分到', s: '铅笔' },
      { q: '有 ' + T + ' 个小朋友和 ' + x + ' 个大人去公园，小朋友每 ' + a + ' 人坐一条船，大人在岸上等。小朋友要坐几条船？', no: '大人在岸上等，不坐船', m: 0, by: a, u: '条', l: '要坐', s: '船' },
      { q: A + '今年 ' + x + ' 岁，他买了 ' + k + ' 盒彩笔，每盒 ' + a + ' 支。他买了几支彩笔？'.replace(/他/g, U.pron(A)), no: '几岁和买几支彩笔没关系', m: 1, u: '支', l: '买了', s: '彩笔' },
      { q: '一根绳子长 ' + T + ' 米，剪成一样长的 ' + k + ' 段，做了 ' + x + ' 个毽子。每段长几米？', no: '做了几个毽子，和每段多长没关系', m: 0, by: k, u: '米', l: '每段长' }
    ][i]
    if (i === 4 && (x < 6 || x > 12)) return null
    var ans = c.m ? T : T / c.by
    c.q = c.q.replace(/他/g, U.pron(A))
    return mk('tiao', {
      theme: 'duo', stem: c.q, ans: ans, unit: c.u, label: c.l, suffix: c.u + (c.s || '') + '。',
      sol: [
        ['看问题', '先看问的是什么，再回去找有用的条件。'],
        ['划一划', c.no + '，把「' + x + '」划掉。'],
        ['列算式', c.m ? a + ' × ' + k + ' = ' + T + '（' + c.u + '）。' : T + ' ÷ ' + c.by + ' = ' + ans + '（' + c.u + '）。']
      ], key: 'duo:' + i + ':' + (c.m ? a + '*' + k : T + '/' + c.by) + ':' + x
    })
  }
  function cang(s) {
    var d = s.difficulty, a = R(2, 9), A = U.pick(U.NAMES), i = d === 'L3' ? R(4, 9) : R(0, 7), b, c
    var weeks = '一个星期有 7 天'
    c = [
      function () { return [A + '每天写 ' + a + ' 个大字，一个星期写几个大字？', weeks, a + ' × 7', '个', '一个星期写', '大字'] },
      function () { return [a + ' 只青蛙一共有几条腿？', '1 只青蛙有 4 条腿', '4 × ' + a, '条', '一共有', '腿'] },
      function () { return [a + ' 辆三轮车一共有几个轮子？', '1 辆三轮车有 3 个轮子', '3 × ' + a, '个', '一共有', '轮子'] },
      function () { return ['妈妈洗了 ' + a + ' 双袜子，一共是几只袜子？', '1 双是 2 只', '2 × ' + a, '只', '一共是', '袜子'] },
      function () { return ['爷爷、奶奶、爸爸、妈妈和' + A + '一起吃饺子，每人吃 ' + a + ' 个。一共吃了几个？', '爷爷、奶奶、爸爸、妈妈，再加上' + A + '，一共 5 个人', a + ' × 5', '个', '一共吃了', ''] },
      function () { var T = 7 * a; return [A + '一个星期一共跳绳 ' + T + ' 分钟，每天跳得一样多。每天跳几分钟？', weeks, T + ' ÷ 7', '分钟', '每天跳', ''] },
      function () { b = R(2, 9); return ['一只蜘蛛有 8 条腿。' + a + ' 只蜘蛛比 ' + a + ' 只蜜蜂一共多几条腿？（蜜蜂是昆虫）', '昆虫都有 6 条腿，1 只蜘蛛比 1 只蜜蜂多 2 条腿', '2 × ' + a, '条', '多', '腿'] },
      function () { b = R(2, 9 - Math.min(a, 7)); if (a + b > 9 || b < 2) return null; return [A + '每天上午做 ' + a + ' 道口算，下午做 ' + b + ' 道。一个星期做几道？', weeks + '，每天上午和下午都做', '(' + a + ' + ' + b + ') × 7', '道', '一个星期做', '', '每天做 ' + a + ' + ' + b + ' = ' + (a + b) + '（道），'] },
      function () { b = R(2, 9); if (b === a) return null; return [A + '星期一到星期五每天看 ' + a + ' 页书，周末两天每天看 ' + b + ' 页。一个星期一共看几页？', '星期一到星期五是 5 天，周末是 2 天', a + ' × 5 + ' + b + ' × 2', '页', '一共看', '', '前 5 天 ' + a + ' × 5 = ' + a * 5 + '（页），周末 ' + b + ' × 2 = ' + b * 2 + '（页），'] },
      function () { b = R(2, 9); if (b === a) return null; return ['停车场里有 ' + a + ' 辆小汽车和 ' + b + ' 辆自行车，一共有几个轮子？', '1 辆小汽车有 4 个轮子，1 辆自行车有 2 个轮子', '4 × ' + a + ' + 2 × ' + b, '个', '一共有', '轮子', '小汽车 4 × ' + a + ' = ' + 4 * a + '（个），自行车 2 × ' + b + ' = ' + 2 * b + '（个），'] }
    ][i]()
    if (!c) return null
    var ans = Function('return ' + c[2].replace(/×/g, '*').replace(/÷/g, '/'))()
    return mk('tiao', {
      theme: 'cang', stem: c[0], ans: ans, unit: c[3], label: c[4], suffix: c[3] + c[5] + '。',
      sol: [
        ['想一想', '题里好像少了一个数。找找藏起来的条件。'],
        ['找出来', c[1] + '。'],
        ['列算式', (c[6] || '') + c[2] + ' = ' + ans + '（' + c[3] + '）。']
      ], key: 'cang:' + i + ':' + a + (b ? ',' + b : '')
    })
  }
  function genTiao(s) { return U.rand() < 0.45 ? duo(s) : cang(s) }

  /* ---------- 第二招：先求一份 ---------- */
  var YI = [
    { a: '一只蜗牛 ', n: ' 分钟爬 ', t: ' 厘米', go: '照这样，', q1: ' 分钟爬几厘米？', q2: '爬 # 厘米要几分钟？', u1: '厘米', l1: '爬', u2: '分钟', l2: '要', one: '1 分钟爬', nu: '分钟' },
    { a: '买 ', n: ' 本练习本要 ', t: ' 元', go: '', q1: ' 本要几元？', q2: '# 元能买几本？', u1: '元', l1: '要', u2: '本', l2: '能买', one: '1 本要', nu: '本', p: '买 ' },
    { a: '李师傅 ', n: ' 小时做 ', t: ' 个零件', go: '照这样，', q1: ' 小时做几个？', q2: '做 # 个零件要几小时？', u1: '个', l1: '做', u2: '小时', l2: '要', one: '1 小时做', nu: '小时' },
    { a: '', n: ' 辆车一次运 ', t: ' 箱货', go: '每辆车运得一样多，', q1: ' 辆车一次运几箱？', q2: '一次运 # 箱要几辆车？', u1: '箱', l1: '一次运', u2: '辆', l2: '要', s2: '车', one: '1 辆车运', nu: '辆' }
  ]
  function genYi(s) {
    var d = s.difficulty, form = d === 'L1' ? 'zheng' : d === 'L2' ? U.pick(['zheng', 'fan']) : U.pick(['fan', 'bei', 'bei']), w = R(0, YI.length - 1), c = YI[w]
    var n = R(2, d === 'L1' ? 4 : 6), one = rg(s), m = R(2, 9)
    if (m === n) return null
    if (form === 'bei') {
      /* 一份求不出整数，就看几个几。「每辆车运得一样多」不能配除不尽的数，这里不出运货 */
      if (w === 3) return null
      var k = R(2, 5), t = R(3, 9)
      m = n * k
      if (t % n === 0 || m > 24) return null
      return mk('yi', {
        theme: form, stem: c.a + n + c.n + t + c.t + '。' + c.go + (c.p || '') + m + c.q1, ans: t * k, unit: c.u1, label: c.l1, suffix: c.u1 + '。',
        sol: [
          ['想一想', t + ' 除以 ' + n + ' 除不尽，一份是多少不好求。换个想法：' + m + ' 里面有几个 ' + n + '？'],
          ['第 1 步', m + ' ÷ ' + n + ' = ' + k + '，有 ' + k + ' 个 ' + n + '。'],
          ['第 2 步', '每 ' + n + ' ' + c.nu + '是 ' + t + ' ' + c.u1 + '，' + k + ' 个就是 ' + t + ' × ' + k + ' = ' + t * k + '（' + c.u1 + '）。']
        ], key: 'bei:' + w + ':' + [n, t, m]
      })
    }
    var T = one * n, zheng = form === 'zheng'
    return mk('yi', {
      theme: form, stem: c.a + n + c.n + T + c.t + '。' + c.go + (zheng ? (c.p || '') + m + c.q1 : c.q2.replace('#', one * m)), ans: zheng ? one * m : m, unit: zheng ? c.u1 : c.u2, label: zheng ? c.l1 : c.l2, suffix: (zheng ? c.u1 : c.u2 + (c.s2 || '')) + '。',
      sol: [
        ['想一想', '先求一份：' + c.one + '多少？'],
        ['第 1 步', T + ' ÷ ' + n + ' = ' + one + '（' + c.u1 + '），' + c.one + ' ' + one + ' ' + c.u1 + '。'],
        ['第 2 步', zheng ? '再求 ' + m + ' 份：' + one + ' × ' + m + ' = ' + one * m + '（' + c.u1 + '）。' : '再看 ' + one * m + ' 里面有几个 ' + one + '：' + one * m + ' ÷ ' + one + ' = ' + m + '（' + c.u2 + '）。']
      ], key: form + ':' + w + ':' + [n, T, zheng ? m : one * m]
    })
  }

  /* ---------- 第三招：先求中间那一步 ---------- */
  function genZhong(s) {
    var d = s.difficulty, i = d === 'L1' ? R(0, 2) : d === 'L2' ? R(0, 6) : R(4, 9), A = U.pick(U.NAMES), a = rg(s), k = rg(s), x = R(3, d === 'L1' ? 9 : 25), c, q, T
    function out(stem, mid, st1, st2, ans, u, l, sf, extra) {
      if (ans < 2 || ans % 1 || ans > 100) return null
      return mk('zhong', { stem: stem, ans: ans, unit: u, label: l, suffix: u + (sf || '') + '。', sol: [['想一想', '问题一步算不出来。先求' + mid + '。'], ['第 1 步', st1], ['第 2 步', st2]].concat(extra ? [['第 3 步', extra]] : []), key: i + ':' + [a, k, x, c, q].filter(function (z) { return z !== undefined }).join(',') })
    }
    switch (i) {
      case 0: return a * k <= x ? null : out('食堂有 ' + k + ' 袋土豆，每袋 ' + a + ' 千克，吃掉 ' + x + ' 千克，还剩几千克？', '一共有几千克', a + ' × ' + k + ' = ' + a * k + '（千克）。', a * k + ' − ' + x + ' = ' + (a * k - x) + '（千克）。', a * k - x, '千克', '还剩')
      case 1: return out('教室里有 ' + k + ' 排椅子，每排 ' + a + ' 把，又搬来 ' + x + ' 把。现在一共有几把椅子？', '原来有几把', a + ' × ' + k + ' = ' + a * k + '（把）。', a * k + ' + ' + x + ' = ' + (a * k + x) + '（把）。', a * k + x, '把', '现在一共有', '椅子')
      case 2: T = a * k + x; return out('有 ' + T + ' 个气球，扎成 ' + k + ' 束，每束 ' + a + ' 个，还剩几个没扎？', '扎掉了几个', a + ' × ' + k + ' = ' + a * k + '（个）。', T + ' − ' + a * k + ' = ' + x + '（个）。', x, '个', '还剩')
      case 3: T = a * k - x; return T < 2 ? null : out('男生有 ' + T + ' 人，女生有 ' + x + ' 人，' + k + ' 人一组，能分成几组？', '一共有几人', T + ' + ' + x + ' = ' + a * k + '（人）。', a * k + ' ÷ ' + k + ' = ' + a + '（组）。', a, '组', '能分成')
      case 4: T = a * k + x; return out('一本书有 ' + T + ' 页，' + A + '已经看了 ' + x + ' 页，剩下的要 ' + k + ' 天看完，每天看得一样多。每天看几页？', '还剩几页', T + ' − ' + x + ' = ' + a * k + '（页）。', a * k + ' ÷ ' + k + ' = ' + a + '（页）。', a, '页', '每天看')
      case 5: c = R(2, 9); T = a * k; return T % c || c === a || c === k || T / c > 9 ? null : out('同学们排队，每行 ' + a + ' 人，正好站 ' + k + ' 行。如果改成每行 ' + c + ' 人，要站几行？', '一共有几人', a + ' × ' + k + ' = ' + T + '（人）。', T + ' ÷ ' + c + ' = ' + T / c + '（行）。', T / c, '行', '要站')
      case 6: c = R(2, 9); return c === a ? null : out('一支钢笔 ' + a + ' 元，一本笔记本 ' + c + ' 元，买 ' + k + ' 支钢笔和 1 本笔记本，付了 ' + (a * k + c + x) + ' 元，要找回几元？', '一共要付几元', a + ' × ' + k + ' + ' + c + ' = ' + (a * k + c) + '（元）。', a * k + c + x + ' − ' + (a * k + c) + ' = ' + x + '（元）。', x, '元', '要找回')
      case 7: c = R(2, 6); q = R(2, 9); T = c * q; x = a * k - T; return x < 2 || x > 40 ? null : out('果园里摘了 ' + k + ' 筐梨，每筐 ' + a + ' 千克，卖掉 ' + x + ' 千克，剩下的平均装进 ' + c + ' 个袋子。每袋几千克？', '一共有几千克', a + ' × ' + k + ' = ' + a * k + '（千克）。', '剩下 ' + a * k + ' − ' + x + ' = ' + T + '（千克）。', q, '千克', '每袋', '', T + ' ÷ ' + c + ' = ' + q + '（千克）。')
      case 8: c = R(2, 9); q = R(2, 9); return a === c || a * k <= c * q ? null : out('二（1）班有 ' + k + ' 组，每组 ' + a + ' 人；二（2）班有 ' + q + ' 组，每组 ' + c + ' 人。二（1）班比二（2）班多几人？', '两个班各有几人', '二（1）班：' + a + ' × ' + k + ' = ' + a * k + '（人）。', '二（2）班：' + c + ' × ' + q + ' = ' + c * q + '（人）。', a * k - c * q, '人', '多', '', a * k + ' − ' + c * q + ' = ' + (a * k - c * q) + '（人）。')
      default: c = R(2, 9); q = R(2, 9); T = (a + c) * k; return a + c > 9 || a === c ? null : out('甲、乙两台机器一起工作，甲每分钟做 ' + a + ' 个，乙每分钟做 ' + c + ' 个。做 ' + T + ' 个要几分钟？', '两台一起，1 分钟做几个', a + ' + ' + c + ' = ' + (a + c) + '（个）。', T + ' ÷ ' + (a + c) + ' = ' + k + '（分钟）。', k, '分钟', '要')
    }
  }
  /* 搬几次才一样多：每搬一次，差少两个 m */
  function genBan(s) {
    var d = s.difficulty, m = d === 'L1' ? R(1, 3) : d === 'L2' ? R(2, 4) : R(3, 4), t = R(2, d === 'L1' ? 5 : 9), b = R(5, d === 'L1' ? 15 : 40), a = b + 2 * m * t
    var W = U.pick([['左边的书架', '右边的书架', '本书', '本', '拿'], ['甲仓库', '乙仓库', '袋米', '袋', '搬'], ['第一个盒子', '第二个盒子', '颗弹珠', '颗', '拿']])
    return mk('ban', {
      stem: W[0] + '里有 ' + a + ' ' + W[2] + '，' + W[1] + '里有 ' + b + ' ' + W[2] + '。每次从' + W[0] + W[4] + ' ' + m + ' ' + W[3] + '放到' + W[1] + '，' + W[4] + '几次以后两边一样多？',
      ans: t, unit: '次', label: '', suffix: '次以后两边一样多。',
      sol: [
        ['想一想', W[4] + '一次，这边少 ' + m + ' ' + W[3] + '，那边多 ' + m + ' ' + W[3] + '，两边的差一下子少了 ' + m + ' + ' + m + ' = ' + 2 * m + '（' + W[3] + '）。'],
        ['第 1 步', '原来相差 ' + a + ' − ' + b + ' = ' + (a - b) + '（' + W[3] + '）。'],
        ['第 2 步', '看 ' + (a - b) + ' 里有几个 ' + 2 * m + '：' + (a - b) + ' ÷ ' + 2 * m + ' = ' + t + '（次）。'],
        ['小心陷阱', '不能用 ' + (a - b) + ' ÷ ' + m + '，' + W[4] + '过去的又加到了那边，差是两个 ' + m + ' 两个 ' + m + ' 地少。']
      ], last: t + ' 次以后两边一样多。', key: [a, b, m].join(',')
    })
  }

  var TOPIC = {
    id: 'chengchuyy',
    no: '09',
    stage: 'L2A',
    name: '乘除应用题',
    lesson: {
      v2: true,
      type: 'method',
      title: '乘除应用题 · 方法讲解',
      goal: '会从题里挑出有用的数，找到藏起来的数；一步算不出来时，知道先求什么。',
      think: {
        q: '3 只猫 3 天吃 9 条鱼，照这样，6 只猫 3 天吃几条鱼？',
        a: '18 条。天数一样，都是 3 天；6 只猫是 2 个 3 只，就吃 2 个 9 条：9 × 2 = 18。'
      },
      sections: [
        {
          kind: 'hook',
          paras: ['小红今年 8 岁，每天练琴 5 首，练了一个星期。她一共练了几首？', '这道题里有 8、有 5。是 8 × 5 吗？8 岁和练几首有关系吗？「一个星期」又告诉了我们什么？']
        },
        {
          kind: 'move',
          name: '挑条件：没用的划掉，藏着的找出来',
          tip: '题里的数不一定都有用，有用的数不一定都写出来。',
          steps: ['先看问题问的是什么。', '回去看每个数，和问题没关系的划掉。', '少一个数？找藏起来的：一个星期、一双、几个人、几条腿。'],
          pitfall: '别看到两个数就乘，先问自己：它和问题有关系吗？',
          variants: ['tiao']
        },
        {
          kind: 'move',
          name: '先求一份，再求几份',
          tip: '看到「照这样」，先算 1 份是多少。',
          steps: ['用除法求一份：1 分钟爬几米、1 本要几元。', '求总数：一份 × 份数。', '求份数：看总数里有几个一份，用除法。'],
          pitfall: '一份除不尽，别着急，看看是几个「几」：4 块 7 元，12 块就是 3 个 4 块，7 × 3 = 21 元。',
          variants: ['yi']
        },
        {
          kind: 'move',
          name: '先求中间那一步',
          tip: '一步算不出来，就问：要算这个，还得先知道什么？',
          steps: ['从问题往回想：还缺哪个数？', '先把缺的这个数算出来，写上单位。', '再算问题。'],
          pitfall: '搬过去的又加到了另一边，搬 1 次，差要少两份，不是一份。',
          figHTML: U.rowsSVG([['左边', 'ooooooo(oo)'], ['右边', 'ooooo(dd)', '搬一次，差少 4']]),
          variants: ['zhong', 'ban']
        },
        {
          kind: 'pick',
          rows: [
            ['数太多，或者好像少一个数', '挑条件：没用的划掉，藏着的找出来', ['tiao']],
            ['照这样……', '先求一份，再求几份', ['yi']],
            ['一步算不出来', '先求中间那一步', ['zhong', 'ban']]
          ]
        },
        { kind: 'chant', chant: '先看问题再挑数，没用划掉藏的补；照这样，求一份；一步不够想中间，缺啥先算啥。' }
      ]
    },
    variants: [
      { id: 'tiao', setting: 'vCyTiao', label: '多余的和藏起来的条件', idea: '先看问题问什么，没关系的数划掉；像少了一个数，就找一个星期、一双、几个人这些藏着的数。', gen: U.retry(genTiao) },
      { id: 'yi', setting: 'vCyYi', label: '照这样算', idea: '先用除法求一份是多少，求总数就乘份数，求份数就看总数里有几个一份。', lessonOk: function (q) { return q.theme !== 'bei' }, gen: U.retry(genYi) },
      { id: 'zhong', setting: 'vCyZhong', label: '两步、三步应用题', idea: '从问题往回想，还缺哪个数就先算哪个数，算出来再回答问题。', gen: U.retry(genZhong) },
      { id: 'ban', setting: 'vCyBan', label: '搬几次才一样多', idea: '每搬一次，这边少几个、那边多几个，差就少两份；看原来的差里有几个两份。', gen: U.retry(genBan) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '乘除应用题练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.chengchuyy = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
