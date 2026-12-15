/**
 * 知识点「间隔问题：敲钟和植树」（一年级下 28，对照学而思秘籍 2 级第 18 讲好方法 1～6；拆题笔记 docs/xes-2ji/28-间隔问题敲钟和植树.md）。
 * 一上「间隔问题」学过段数和次数、楼层和层数；这课把时间、长度放进去：先想清楚时间花在哪儿，求出一份，再几个几相加。method，三招：
 *   第一招 时间花在「刀」上：锯几段要锯（段数 − 1）次，先求锯一次几分（dao）。
 *   第二招 时间花在「间隔」上：敲钟、爬楼，敲 n 下有 n − 1 个间隔，1 楼不用爬（jian）。
 *   第三招 植树：两端都有树，间隔比棵数少 1；全长 = 间隔数个间距相加（shu）。
 * 一年级下没学乘除：除法用「几个几相加正好是」反推（8 分锯 4 次，每次 2 分：2 + 2 + 2 + 2 = 8），乘法写成连加。
 * key 带全部参数，自检另算。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt

  function retry(f, n) {
    return function (s) {
      for (var i = 0; i < (n || 300); i++) { var x = f(s); if (x) return x }
      return null
    }
  }
  function rep(n, k) { var a = []; for (var i = 0; i < k; i++) a.push(n); return a.join(' + ') }
  function mk(v, q, ans, unit, sol, key) {
    return { topic: 'zhishu', variant: v, stem: q, answer: ans, unit: unit, ansLabel: '答：', ansSuffix: unit + '。', solution: sol.concat([{ tag: '答', text: ans + ' ' + unit + '。' }]), key: key }
  }

  /* ================= ① 时间花在刀上 ================= */
  function genDao(s) {
    var d = s.difficulty || 'L1'
    var form = d === 'L1' ? 'one' : d === 'L2' ? U.pick(['one', 'two']) : U.pick(['two', 'qian'])
    if (form === 'one') {
      var n = R(3, d === 'L1' ? 8 : 12), t = R(1, d === 'L1' ? 3 : 5)
      var q = '把一根木头锯成 ' + n + ' 段，锯一次要 ' + t + ' 分钟，一共要多少分钟？'
      return mk('dao', q, (n - 1) * t, '分钟', [
        { tag: '想一想', text: '时间花在锯（刀口）上：锯成 ' + n + ' 段要锯 ' + n + ' − 1 = ' + (n - 1) + ' 次。' },
        { tag: '算一算', text: rep(t, n - 1) + ' = ' + (n - 1) * t + '（' + (n - 1) + ' 次，每次 ' + t + ' 分）。' }
      ], 'dao:one:' + n + ':' + t)
    }
    var a = R(2, 6), each = R(2, 5), b = R(a + 1, a + 6)
    var T = (a - 1) * each
    if (form === 'two') {
      var q2 = '把一根木头锯成 ' + a + ' 段要 ' + T + ' 分钟。照这样，锯成 ' + b + ' 段要多少分钟？'
      return mk('dao', q2, (b - 1) * each, '分钟', [
        { tag: '想一想', text: '锯成 ' + a + ' 段锯了 ' + (a - 1) + ' 次，用 ' + T + ' 分：' + rep(each, a - 1) + ' = ' + T + '，锯一次 ' + each + ' 分。' },
        { tag: '再算', text: '锯成 ' + b + ' 段要锯 ' + (b - 1) + ' 次：' + rep(each, b - 1) + ' = ' + (b - 1) * each + '。' }
      ], 'dao:two:' + a + ':' + T + ':' + b)
    }
    var q3 = '一根水管截成 ' + a + ' 段，要付给师傅 ' + T + ' 元工钱。照这样，截成 ' + b + ' 段要付多少元？'
    return mk('dao', q3, (b - 1) * each, '元', [
      { tag: '想一想', text: '工钱按截几次算：截成 ' + a + ' 段截 ' + (a - 1) + ' 次，' + rep(each, a - 1) + ' = ' + T + '，截一次 ' + each + ' 元。' },
      { tag: '再算', text: '截成 ' + b + ' 段截 ' + (b - 1) + ' 次：' + rep(each, b - 1) + ' = ' + (b - 1) * each + '。' }
    ], 'dao:qian:' + a + ':' + T + ':' + b)
  }

  /* ================= ② 时间花在间隔上 ================= */
  function genJian(s) {
    var d = s.difficulty || 'L1'
    var form = U.pick(d === 'L1' ? ['zhong', 'jieti'] : d === 'L2' ? ['zhong', 'lou', 'jieti'] : ['zhong', 'lou', 'jieti2'])
    if (form === 'zhong') {
      var a = R(2, d === 'L1' ? 3 : 5), g = R(d === 'L1' ? 1 : 2, 4), b = R(a + 2, a + 8)
      var T = (a - 1) * g
      var thing = U.pick(['时钟', '木鱼'])
      var q = thing + '敲 ' + a + ' 下要 ' + T + ' 秒。照这样，敲 ' + b + ' 下要多少秒？'
      return mk('jian', q, (b - 1) * g, '秒', [
        { tag: '想一想', text: '时间花在两下之间的间隔上：敲 ' + a + ' 下有 ' + (a - 1) + ' 个间隔，' + rep(g, a - 1) + ' = ' + T + '，一个间隔 ' + g + ' 秒。' },
        { tag: '再算', text: '敲 ' + b + ' 下有 ' + (b - 1) + ' 个间隔：' + rep(g, b - 1) + ' = ' + (b - 1) * g + '。' }
      ], 'jian:zhong:' + a + ':' + T + ':' + b)
    }
    if (form === 'lou') {
      var f1 = R(3, 6), g2 = R(1, 3), f2 = R(f1 + 2, 10)
      var T2 = (f1 - 1) * g2
      var q2 = '牛牛从 1 楼走到 ' + f1 + ' 楼要 ' + T2 + ' 分钟。照这样，从 1 楼走到 ' + f2 + ' 楼要多少分钟？'
      return mk('jian', q2, (f2 - 1) * g2, '分钟', [
        { tag: '想一想', text: '1 楼不用爬，时间花在两层之间的楼梯上：1 楼到 ' + f1 + ' 楼爬 ' + (f1 - 1) + ' 层，' + rep(g2, f1 - 1) + ' = ' + T2 + '，爬一层 ' + g2 + ' 分。' },
        { tag: '再算', text: '1 楼到 ' + f2 + ' 楼爬 ' + (f2 - 1) + ' 层：' + rep(g2, f2 - 1) + ' = ' + (f2 - 1) * g2 + '。' }
      ], 'jian:lou:' + f1 + ':' + T2 + ':' + f2)
    }
    if (form === 'jieti') {
      var k = R(6, 10), fl = R(3, 6)
      var q3 = '花花家住在 ' + fl + ' 楼，每层楼有 ' + k + ' 级台阶。花花从 1 楼走到家要走多少级台阶？'
      return mk('jian', q3, (fl - 1) * k, '级', [
        { tag: '想一想', text: '1 楼到 ' + fl + ' 楼要走 ' + (fl - 1) + ' 层楼梯。' },
        { tag: '算一算', text: rep(k, fl - 1) + ' = ' + (fl - 1) * k + '。' }
      ], 'jian:jieti:' + fl + ':' + k)
    }
    var k2 = R(5, 10), a2 = R(3, 5), b2 = R(a2 + 2, 10)
    var T3 = (a2 - 1) * k2
    var q4 = '丁丁和田田住在同一栋楼，丁丁住 ' + a2 + ' 楼，田田住 ' + b2 + ' 楼。丁丁从 1 楼回家一共走了 ' + T3 + ' 级台阶，田田从 1 楼回家要走多少级台阶？'
    return mk('jian', q4, (b2 - 1) * k2, '级', [
      { tag: '想一想', text: '丁丁走了 ' + (a2 - 1) + ' 层楼梯，' + rep(k2, a2 - 1) + ' = ' + T3 + '，每层 ' + k2 + ' 级。' },
      { tag: '再算', text: '田田走 ' + (b2 - 1) + ' 层：' + rep(k2, b2 - 1) + ' = ' + (b2 - 1) * k2 + '。' }
    ], 'jian:jieti2:' + a2 + ':' + T3 + ':' + b2)
  }

  /* ================= ③ 植树 ================= */
  function genShu(s) {
    var d = s.difficulty || 'L1'
    var form = U.pick(d === 'L1' ? ['hua', 'chang'] : d === 'L2' ? ['hua', 'chang', 'liang'] : ['qi', 'liang', 'chang'])
    if (form === 'hua') {
      var n = R(4, d === 'L1' ? 10 : 20)
      var q = '马路的一边种了 ' + n + ' 棵树（两头都有），每相邻两棵树之间放一盆花。一共要放多少盆花？'
      return mk('shu', q, n - 1, '盆', [
        { tag: '想一想', text: '花放在间隔里。两头都是树，间隔比棵数少 1。' },
        { tag: '算一算', text: n + ' − 1 = ' + (n - 1) + '。' }
      ], 'shu:hua:' + n)
    }
    if (form === 'chang') {
      var n2 = R(3, d === 'L1' ? 6 : 9), g = R(2, d === 'L1' ? 5 : 10)
      var q2 = '在一条小道的一旁插红旗，从头到尾插了 ' + n2 + ' 面，每相邻两面相距 ' + g + ' 米。这条小道长多少米？'
      return mk('shu', q2, (n2 - 1) * g, '米', [
        { tag: '想一想', text: n2 + ' 面旗之间有 ' + (n2 - 1) + ' 个间隔，每个间隔 ' + g + ' 米。' },
        { tag: '算一算', text: rep(g, n2 - 1) + ' = ' + (n2 - 1) * g + '。' }
      ], 'shu:chang:' + n2 + ':' + g)
    }
    if (form === 'liang') {
      var n3 = R(3, 10)
      var q3 = '马路一边有 ' + n3 + ' 个广告牌，每个广告牌的两侧各有一根电线杆（相邻两个广告牌之间只有一根）。一共有多少根电线杆？'
      return mk('shu', q3, n3 + 1, '根', [
        { tag: '想一想', text: '广告牌当「树」，电线杆在两头和每个间隔里：两头都有，比广告牌多 1。' },
        { tag: '算一算', text: '中间 ' + (n3 - 1) + ' 根，两头 2 根：' + (n3 - 1) + ' + 2 = ' + (n3 + 1) + '。' }
      ], 'shu:liang:' + n3)
    }
    var n4 = R(5, 12), m = R(2, 3)
    var q4 = '从桥头到桥尾一共竖着 ' + n4 + ' 块广告牌（两头都有），每两块广告牌之间插 ' + m + ' 面彩旗。一共有多少面彩旗？'
    return mk('shu', q4, (n4 - 1) * m, '面', [
      { tag: '想一想', text: n4 + ' 块广告牌之间有 ' + (n4 - 1) + ' 个间隔，每个间隔 ' + m + ' 面。' },
      { tag: '算一算', text: rep(m, n4 - 1) + ' = ' + (n4 - 1) * m + '。' }
    ], 'shu:qi:' + n4 + ':' + m)
  }

  var TOPIC = {
    id: 'zhishu',
    no: '28',
    stage: 'L1B',
    name: '间隔问题：敲钟和植树',
    lesson: {
      v2: true,
      type: 'method',
      think: { q: '新时钟 6 点敲 6 下，10 秒敲完。10 点敲 10 下，几秒敲完？', a: '18 秒。敲 6 下有 5 个间隔，2 + 2 + 2 + 2 + 2 = 10，一个间隔 2 秒；敲 10 下有 9 个间隔，9 个 2 是 18。' },
      title: '间隔问题：敲钟和植树 · 方法讲解',
      goal: '先想时间（长度）花在哪儿：锯木头花在「刀」上，锯几段锯（段数 − 1）次；敲钟、爬楼花在「间隔」上，敲几下有（下数 − 1）个间隔；植树两头都有，间隔比棵数少 1。先求一份，再几个几相加。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '时钟敲 2 下要 2 秒，敲 7 下要几秒？14 秒吗？',
            '时间花在两下之间：敲 2 下只有 1 个间隔，1 个间隔 2 秒；敲 7 下有 6 个间隔，2 + 2 + 2 + 2 + 2 + 2 = 12 秒。'
          ]
        },
        {
          kind: 'move',
          name: '时间花在刀上',
          tip: '锯成几段，就锯（段数 − 1）次；时间、工钱都按锯的次数算。',
          steps: ['段数 − 1 = 锯的次数。', '知道总时间：几个几相加正好是，求出锯一次多久。', '新的段数再减 1，几个几相加。'],
          pitfall: '锯成 5 段要 8 分，不是一段 2 分，是锯 4 次、一次 2 分。',
          variants: ['dao']
        },
        {
          kind: 'move',
          name: '时间花在间隔上',
          tip: '敲 n 下有 n − 1 个间隔；从 1 楼走到 n 楼要走 n − 1 层（1 楼不用爬）。',
          steps: ['数间隔：下数 − 1、楼层 − 1。', '求一个间隔多久（几个几相加正好是）。', '新的间隔数，几个几相加。'],
          pitfall: '住 3 楼只走 2 层楼梯，每层 8 级就是 8 + 8 = 16 级。',
          variants: ['jian']
        },
        {
          kind: 'move',
          name: '植树：间隔比棵数少 1',
          tip: '一条路两头都有树，间隔比棵数少 1；全长 = 几个间距相加；间隔里放东西就按间隔数算。',
          steps: ['两头都有：间隔 = 棵数 − 1。', '间隔里放几盆花、几面旗：间隔数个几相加。', '求全长：间隔数个间距相加。'],
          pitfall: '每个广告牌两侧各一根电线杆：两头也有，电线杆比广告牌多 1。',
          variants: ['shu']
        },
        {
          kind: 'pick',
          rows: [
            ['锯木头、截水管', '时间花在刀上', ['dao']],
            ['敲钟、爬楼、上台阶', '时间花在间隔上', ['jian']],
            ['种树、插旗、放花', '植树：间隔比棵数少 1', ['shu']]
          ]
        },
        { kind: 'chant', chant: '锯木花在刀口上，敲钟爬楼在间隔；段数下数减去一，先求一份再相加；两头有树间隔少，间距相加是全长。' }
      ]
    },
    variants: [
      { id: 'dao', setting: 'vZsDao', label: '锯木头的时间', idea: '锯成几段锯（段数 − 1）次，先求锯一次多久，再几个几相加。', gen: retry(genDao) },
      { id: 'jian', setting: 'vZsJian', label: '敲钟和爬楼', idea: '敲 n 下有 n − 1 个间隔，1 楼到 n 楼爬 n − 1 层；先求一个间隔，再相加。', gen: retry(genJian) },
      { id: 'shu', setting: 'vZsShu', label: '植树', idea: '两头都有树，间隔比棵数少 1；全长是间隔数个间距相加。', gen: retry(genShu) }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '敲钟和植树练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    }
  }

  root.SumSum.aoshu.topics.zhishu = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
