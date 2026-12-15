/**
 * 知识点「奇偶应用：开关和往返」（一年级下 10，对照学而思秘籍 2 级第 10 讲「奇数与偶数初步」好方法 2～4；拆题笔记 docs/xes-2ji/10-奇偶应用开关和往返.md）。
 * 上一课「奇数和偶数」讲了加起来的奇偶。这课是「来回变」的事：灯按一下变一次、杯子翻一下变一次、车开一趟换一边。
 * method，两招：
 *   第一招 列表找规律：0 次是原来的样子，1 次变过去，2 次又变回来 —— 偶数次和 0 次一样，奇数次和 1 次一样（deng 开关翻杯、wang 往返）。
 *   第二招 倒过来看次数：知道最后和原来一样还是不一样，就知道变了偶数次还是奇数次（ni）。
 * 答案程序算：一次一次模拟。key 带全部参数，tools/check-aoshu-gen.js 的 checkKaiguan 另写一套重算。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt

  function retry(f, n) {
    return function (s) {
      for (var i = 0; i < (n || 200); i++) { var x = f(s); if (x) return x }
      return null
    }
  }
  function par(n) { return n % 2 ? '奇数' : '偶数' }
  function table(n, s0, s1) {
    var cells = []
    for (var i = 0; i <= Math.min(n, 4); i++) cells.push(i + ' 次：' + (i % 2 ? s1 : s0))
    return cells.join('，') + '……'
  }

  /* ================= ① 开关、翻杯子 ================= */
  var THINGS = [
    { what: '灯', s0: '亮', s1: '不亮', start: '亮着的灯', act: '按开关', u: '下', q: '灯是亮的还是不亮的？', opts: ['亮', '不亮'], dark: '突然停电了，', after: '来电以后，' },
    { what: '杯子', s0: '朝上', s1: '朝下', start: '杯口朝上的空杯子', act: '翻杯子', u: '次', q: '杯口朝上还是朝下？', opts: ['朝上', '朝下'], dark: '', after: '最后' },
    { what: '小旗', s0: '举着', s1: '放下', start: '举着的小旗', act: '把小旗举起或放下', u: '次', q: '小旗是举着还是放下？', opts: ['举着', '放下'], dark: '', after: '最后' }
  ]
  function genDeng(s) {
    var d = s.difficulty || 'L1'
    var th = U.pick(THINGS)
    var flip = U.rand() < 0.5 /* 一开始是另一种样子 */
    var s0 = flip ? th.s1 : th.s0, s1 = flip ? th.s0 : th.s1
    var people = d === 'L1' ? 1 : d === 'L2' ? U.pick([2, 3]) : U.pick([3, 4])
    var names = U.shuffled(['牛牛', '田田', '丁丁', '乐乐', '天天']).slice(0, people)
    var times = names.map(function () { return R(1, d === 'L1' ? 9 : d === 'L2' ? 15 : 40) })
    var stem, total
    if (d === 'L3' && U.rand() < 0.5) {
      /* 一个班 n 人每人一次 */
      var n = R(20, 45)
      times = [n]
      stem = '有一个' + (flip ? (th.what === '灯' ? '不亮的灯' : th.what === '杯子' ? '杯口朝下的空杯子' : '放下的小旗') : th.start) + '，一个班的 ' + n + ' 个同学每人' + th.act + '一' + th.u + '。' + th.after + th.q
      total = n
    } else {
      stem = '一开始' + th.what + '是' + s0 + '的。' + (flip ? '' : th.dark) + names.map(function (nm, i) { return nm + th.act + ' ' + times[i] + ' ' + th.u }).join('，') + '。' + (flip && th.what === '灯' ? '最后' : th.after) + th.q
      total = times.reduce(function (a, b) { return a + b }, 0)
    }
    if (th.what === '灯' && !flip) {}
    var ans = total % 2 ? s1 : s0
    var sol = [
      { tag: '想一想', text: '列个表：' + table(total, s0, s1) + '偶数次和原来一样是「' + s0 + '」，奇数次是「' + s1 + '」。' },
      { tag: '数一数', text: times.length > 1 ? '一共 ' + times.join(' + ') + ' = ' + total + ' ' + th.u + '。' : '一共 ' + total + ' ' + th.u + '。' },
      { tag: '奇偶', text: total + ' 是' + par(total) + '，所以是「' + ans + '」。' },
      { tag: '答', text: ans }
    ]
    if (times.length > 1) sol.splice(2, 0, { tag: '小心陷阱', text: '不用一个人一个人算，把次数合起来看奇偶就行。' })
    return {
      topic: 'kaiguan', variant: 'deng', stem: stem,
      answer: ans, unit: '', ansLabel: '答：', ansSuffix: '', ansFields: [th.opts.join('还是')],
      solution: sol, key: 'deng:' + th.what + ':' + (flip ? 1 : 0) + ':' + times.join('+')
    }
  }

  /* ================= ① 往返 ================= */
  var TRIPS = [
    { who: '一辆车', a: '东站', b: '西站', one: '从东站开到西站或从西站开到东站算一趟', verb: '开了', u: '趟' },
    { who: '小袋鼠', a: '左岸', b: '右岸', one: '从一岸跳到另一岸算一次', verb: '跳了', u: '次' },
    { who: '丁丁', a: '家', b: '学校', one: '从家走到学校或从学校走到家算一趟', verb: '走了', u: '趟' }
  ]
  function genWang(s) {
    var d = s.difficulty || 'L1'
    var tr = U.pick(TRIPS)
    var fromB = U.rand() < 0.5
    var start = fromB ? tr.b : tr.a, other = fromB ? tr.a : tr.b
    var n = R(d === 'L1' ? 3 : 11, d === 'L1' ? 12 : d === 'L2' ? 40 : 120)
    var stem, ans
    if (d === 'L3' && U.rand() < 0.5) {
      /* 运球接力：k 个小朋友，每人运一次 */
      var k = R(7, 15)
      stem = k + ' 个小朋友运球，第一个把球从操场东边运到西边，第二个从西边运到东边，下一个接着运……最后球在东边还是西边？'
      ans = k % 2 ? '西边' : '东边'
      return {
        topic: 'kaiguan', variant: 'wang', stem: stem,
        answer: ans, unit: '', ansLabel: '答：在', ansSuffix: '', ansFields: ['东边还是西边'],
        solution: [
          { tag: '想一想', text: '每运一次换一边。列表：0 次在东边，1 次在西边，2 次在东边……奇数次在西边，偶数次在东边。' },
          { tag: '数一数', text: k + ' 个小朋友，一共运了 ' + k + ' 次，' + k + ' 是' + par(k) + '。' },
          { tag: '答', text: ans }
        ],
        key: 'wang:ball:' + k
      }
    }
    stem = tr.who + '从' + start + '出发（' + tr.one + '），' + tr.verb + ' ' + n + ' ' + tr.u + '以后，在' + tr.a + '还是' + tr.b + '？'
    ans = n % 2 ? other : start
    var sol = [
      { tag: '想一想', text: '列个表：0 ' + tr.u + '在' + start + '，1 ' + tr.u + '在' + other + '，2 ' + tr.u + '又回到' + start + '……偶数' + tr.u + '在' + start + '，奇数' + tr.u + '在' + other + '。' },
      { tag: '奇偶', text: n + ' 是' + par(n) + '，和 ' + (n % 2 ? 1 : 0) + ' ' + tr.u + '一样。' },
      { tag: '答', text: '在' + ans }
    ]
    return {
      topic: 'kaiguan', variant: 'wang', stem: stem,
      answer: ans, unit: '', ansLabel: '答：在', ansSuffix: '', ansFields: [tr.a + '还是' + tr.b],
      solution: sol, key: 'wang:' + tr.who + ':' + (fromB ? 1 : 0) + ':' + n
    }
  }

  /* ================= ② 倒过来看次数 ================= */
  function genNi(s) {
    var d = s.difficulty || 'L1'
    var form = d === 'L1' ? U.pick(['back', 'other']) : U.pick(['back', 'other', 'shoe', 'sum'])
    var stem, ans, sol, key
    if (form === 'back' || form === 'other') {
      var tr = U.pick(TRIPS)
      var back = form === 'back'
      stem = tr.who + '一开始在' + tr.a + '（' + tr.one + '），来来回回好几' + tr.u + '以后，' + (back ? '又回到了' + tr.a : '到了' + tr.b) + '。' + tr.verb.replace('了', '') + '的' + tr.u + '数是奇数还是偶数？'
      ans = back ? '偶数' : '奇数'
      sol = [
        { tag: '想一想', text: '列表：0 ' + tr.u + '在' + tr.a + '，1 ' + tr.u + '在' + tr.b + '，2 ' + tr.u + '在' + tr.a + '……在' + tr.a + '的都是偶数' + tr.u + '，在' + tr.b + '的都是奇数' + tr.u + '。' },
        { tag: '倒过来', text: (back ? '回到' + tr.a + '，和 0 ' + tr.u : '到了' + tr.b + '，和 1 ' + tr.u) + '一样，是' + ans + '。' },
        { tag: '答', text: ans }
      ]
      key = 'ni:' + form + ':' + tr.who
    } else if (form === 'shoe') {
      var odd = U.rand() < 0.5
      stem = '雨后路上有好多水洼。田田每到一个水洼就脱鞋，过了水洼又穿上鞋。如果她脱鞋和穿鞋的次数加起来是' + (odd ? '奇数' : '偶数') + '，这时她在水里吗？'
      ans = odd ? '在' : '不在'
      sol = [
        { tag: '想一想', text: '0 次：穿着鞋在路上；1 次（脱）：在水里；2 次（穿）：出了水……奇数次在水里，偶数次不在。' },
        { tag: '答', text: ans }
      ]
      key = 'ni:shoe:' + (odd ? 1 : 0)
    } else {
      var a = R(3, 30), b = R(3, 30)
      var light = U.rand() < 0.5
      stem = '灯一开始是亮的。牛牛按了 ' + a + ' 下开关，田田又按了几下，灯' + (light ? '还是亮的' : '不亮了') + '。田田按的次数是奇数还是偶数？'
      var tot = light ? '偶数' : '奇数'
      ans = (light ? a % 2 === 0 : a % 2 === 1) ? '偶数' : '奇数'
      sol = [
        { tag: '想一想', text: '灯最后' + (light ? '亮，和原来一样，一共按了偶数下' : '不亮，和原来不一样，一共按了奇数下') + '。' },
        { tag: '再想', text: '牛牛按了 ' + a + ' 下，是' + par(a) + '；' + par(a) + ' + ？ = ' + tot + '，所以田田按了' + ans + '下。' },
        { tag: '答', text: ans }
      ]
      key = 'ni:sum:' + a + ':' + (light ? 1 : 0)
    }
    return {
      topic: 'kaiguan', variant: 'ni', stem: stem,
      answer: ans, unit: '', ansLabel: '答：', ansSuffix: '', ansFields: [form === 'shoe' ? '在还是不在' : '奇数还是偶数'],
      solution: sol, key: key
    }
  }

  var TOPIC = {
    id: 'kaiguan',
    no: '10',
    stage: 'L1B',
    name: '奇偶应用：开关和往返',
    lesson: {
      v2: true,
      type: 'method',
      think: { q: '桌上有 3 只杯子，杯口都朝上。每次翻动其中 2 只，能不能翻几次以后 3 只杯口都朝下？', a: '不能。每只要朝下得翻奇数次，3 只合起来是 3 个奇数相加，是奇数；可每次翻 2 只，翻的总次数一定是偶数，对不上。' },
      title: '奇偶应用：开关和往返 · 方法讲解',
      goal: '按一下变一次、翻一下变一次、开一趟换一边：列表找规律，偶数次和原来一样，奇数次和原来相反；反过来，看最后和原来一不一样，就知道是奇数次还是偶数次。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '亮着的灯，突然停电了。牛牛按了两下开关，田田又按了三下。来电以后，灯亮不亮？',
            '一共按了 5 下。按 1 下灭，2 下亮，3 下灭……5 是奇数，灯不亮。'
          ]
        },
        {
          kind: 'move',
          name: '列表找规律',
          tip: '来回只有两种样子：先列表写 0 次、1 次、2 次……的样子，规律一眼就看出来。',
          steps: [
            '0 次是原来的样子（一定先看清原来是什么样）。',
            '1 次变过去，2 次变回来：偶数次和 0 次一样，奇数次和 1 次一样。',
            '几个人都按（都翻），把次数合起来看奇偶。'
          ],
          pitfall: '原来是不亮的灯：按奇数次才亮。先看 0 次是什么样，别默认是亮的。',
          variants: ['deng', 'wang']
        },
        {
          kind: 'move',
          name: '倒过来看次数',
          tip: '知道最后的样子、问是奇数次还是偶数次：和原来一样就是偶数次，和原来相反就是奇数次。',
          steps: [
            '比一比最后的样子和原来的样子。',
            '一样：偶数次；不一样：奇数次。',
            '一部分次数已经知道：用「奇 + 奇 = 偶、奇 + 偶 = 奇」倒推另一部分。'
          ],
          pitfall: '小袋鼠从左岸出发，回到了左岸：跳了偶数次。不知道跳了几次，也能知道奇偶。',
          variants: ['ni']
        },
        {
          kind: 'pick',
          rows: [
            ['知道按了 / 翻了 / 走了几次，问最后的样子', '列表找规律', ['deng', 'wang']],
            ['知道最后的样子，问次数是奇数还是偶数', '倒过来看次数', ['ni']]
          ]
        },
        { kind: 'chant', chant: '来回只有两个样，列表写出零一二；偶数次和原来一样，奇数次就反过来；看到结果问次数，一样偶数、反了奇数。' }
      ]
    },
    variants: [
      { id: 'deng', setting: 'vKgDeng', label: '开关和翻杯子', idea: '列表：0 次是原来的样子，偶数次和原来一样，奇数次反过来；几个人一起按，把次数合起来看奇偶。', gen: retry(genDeng) },
      { id: 'wang', setting: 'vKgWang', label: '来回走几趟', idea: '每走一趟换一边：偶数趟回到出发的地方，奇数趟在对面。', gen: retry(genWang) },
      { id: 'ni', setting: 'vKgNi', label: '倒过来看次数', idea: '最后和原来一样就是偶数次，反过来就是奇数次；知道一部分次数，再用奇偶加法倒推另一部分。', gen: retry(genNi) }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '开关和往返练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    }
  }

  root.SumSum.aoshu.topics.kaiguan = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
