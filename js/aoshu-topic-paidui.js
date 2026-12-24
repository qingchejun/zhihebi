/**
 * 知识点「17 排队问题」：数队伍人数，核心是「自己」要么忘了数、要么数了两次。
 * 变式：①前 a 人后 b 人求总数（+1）②从前第 m 从后第 n 求总数（−1）③已知总数求后面几人。
 * 讲解页和讲解视频招名、口诀一致（视频 2026-12-24 重做）。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util

  /* 圆点图：前面 front 个 ○ + 自己 ● + 后面 back 个 ○（队伍太长画不下就不画） */
  function queueDiagram(front, back, name, note) {
    if (front + back + 1 > 20) return null
    return {
      rows: [
        {
          label: '队伍',
          groups: [
            { type: 'hollow', n: front },
            { type: 'solid', n: 1 },
            { type: 'hollow', n: back }
          ]
        }
      ],
      note: note
    }
  }

  /* 变式①：前面 a 人、后面 b 人，求总数 = a + b + 1 */
  function genBoth(s) {
    var c = U.diff(s).numMax
    var a = U.randInt(2, c - 3) // 前后只有 1 个人，一眼就数出来
    if (c - a - 1 < 2) return null
    var b = U.randInt(2, c - a - 1)
    var total = a + b + 1
    var name = U.pick(U.NAMES)
    var ta = U.pron(name)
    return {
      topic: 'paidui',
      variant: 'both',
      stem: name + '排队买票，' + ta + '前面有 ' + a + ' 个人，后面有 ' + b + ' 个人。这一队一共有多少人？',
      answer: total,
      unit: '人',
      ansLabel: '答：这一队一共有',
      ansSuffix: '人。',
      diagram: queueDiagram(a, b, name, '● 是' + name + '：前面 ' + a + ' 人 + ' + name + ' + 后面 ' + b + ' 人 = ' + total + ' 人'),
      solution: [
        { tag: '想一想', text: '前面的人 + 后面的人，还要加上' + name + '自己——最容易忘的就是' + ta + '自己！' },
        { tag: '列算式', text: a + ' + ' + b + ' + 1 = ' + total + '（人）。' },
        { tag: '验一验', text: '画圈数一数：○ 是别人，● 是' + name + '，一共 ' + total + ' 个圈 ✓' },
        { tag: '答', text: '这一队一共有 ' + total + ' 人。' }
      ],
      key: 'both:' + a + ',' + b
    }
  }

  /* 变式②：从前数第 m、从后数第 n，求总数 = m + n − 1 */
  function genFromBoth(s) {
    var c = U.diff(s).numMax
    var m = U.randInt(2, c - 1)
    if (c + 1 - m < 2) return null
    var n = U.randInt(2, c + 1 - m)
    var total = m + n - 1
    var name = U.pick(U.NAMES)
    var ta = U.pron(name)
    return {
      topic: 'paidui',
      variant: 'fromboth',
      stem: name + '排队做操，从前往后数' + ta + '是第 ' + m + ' 个，从后往前数' + ta + '是第 ' + n + ' 个。这一排一共有多少人？',
      answer: total,
      unit: '人',
      ansLabel: '答：这一排一共有',
      ansSuffix: '人。',
      diagram: queueDiagram(m - 1, n - 1, name, '● 是' + name + '：前面 ' + (m - 1) + ' 人 + ' + name + ' + 后面 ' + (n - 1) + ' 人 = ' + total + ' 人'),
      solution: [
        { tag: '想一想', text: '从前数到' + name + '有 ' + m + ' 人，从后数到' + ta + '有 ' + n + ' 人——' + name + '自己被数了两次，要减掉 1 次。' },
        { tag: '列算式', text: m + ' + ' + n + ' − 1 = ' + total + '（人）。' },
        { tag: '验一验', text: name + '前面有 ' + (m - 1) + ' 人、后面有 ' + (n - 1) + ' 人：' + (m - 1) + ' + 1 + ' + (n - 1) + ' = ' + total + '（人）✓' },
        { tag: '答', text: '这一排一共有 ' + total + ' 人。' }
      ],
      key: 'fromboth:' + m + ',' + n
    }
  }

  /* 变式③：一队共 t 人，从前数第 m，求后面几人 = t − m */
  function genBehind(s) {
    var c = U.diff(s).numMax
    var t = U.randInt(8, c)
    var m = U.randInt(2, t - 2) // 后面只剩 1 个人的不出
    var name = U.pick(U.NAMES)
    var ta = U.pron(name)
    return {
      topic: 'paidui',
      variant: 'behind',
      stem: '一队一共有 ' + t + ' 人，' + name + '从前往后数是第 ' + m + ' 个。' + ta + '后面还有几个人？',
      answer: t - m,
      unit: '人',
      ansLabel: '答：' + ta + '后面还有',
      ansSuffix: '个人。',
      diagram: queueDiagram(m - 1, t - m, name, '● 是' + name + '（第 ' + m + ' 个）：' + ta + '后面还有 ' + (t - m) + ' 人'),
      solution: [
        { tag: '想一想', text: '「第 ' + m + ' 个」的意思是：' + name + '和' + ta + '前面的人合在一起，正好 ' + m + ' 人。剩下的都在' + ta + '后面。' },
        { tag: '列算式', text: t + ' − ' + m + ' = ' + (t - m) + '（人）。' },
        { tag: '验一验', text: '前 ' + m + ' 人（含' + name + '）+ 后面 ' + (t - m) + ' 人 = ' + t + ' 人，正好是全队 ✓' },
        { tag: '答', text: ta + '后面还有 ' + (t - m) + ' 个人。' }
      ],
      key: 'behind:' + t + ',' + m
    }
  }

  var PAIDUI = {
    id: 'paidui',
    no: '55',
    stage: 'L1',
    name: '排队问题',
    lesson: {
      v2: true,
      type: 'method',
      title: '排队问题 · 方法讲解',
      goal: '会画圈圈数排队的人；知道自己要算，而且只能算一次。',
      think: {
        q: '12 个小朋友排成一队，小华从前往后数是第 5 个。从后往前数，她是第几个？',
        a: '第 8 个。小华后面有 12 − 5 = 7 人，从后往前先数完这 7 人，下一个就是她：7 + 1 = 8。验一验：5 + 8 − 1 = 12。'
      },
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '小明排队买冰淇淋，前面有 3 人，后面有 4 人。他算 3 + 4 = 7，说这队有 7 人，对吗？',
            '一个一个数，明明是 8 人！少了谁？他忘了数自己。'
          ],
          figHTML: U.rowsSVG([['', 'ooo x oooo', '● 是小明']])
        },
        {
          kind: 'move',
          name: '画圈圈',
          tip: '别人画 ○，自己画 ●，画出来一看就清楚。',
          steps: [
            '一队 10 人，小明从前数是第 4 个，后面还有几人？先画 4 个，第 4 个是小明，画成 ●。',
            '「第 4 个」就是小明和他前面的人，一共 4 人。',
            '剩下的都在他后面：10 − 4 = 6 人。'
          ],
          pitfall: '「前面有 4 人」不算自己，「第 4 个」算自己，差 1 个。',
          figHTML: U.rowsSVG([['', '(ooox) oooooo', ''], ['', '', '第 4 个，后面 6 人']]),
          variants: ['behind']
        },
        {
          kind: 'move',
          name: '自己只能算一次',
          tip: '求一共几人：没数到自己就加 1，自己被数了两次就减 1。',
          steps: [
            '前面 3 人、后面 4 人：说的都是别人，自己还没算，3 + 4 + 1 = 8 人。',
            '从前数第 4、从后数第 3：两头都数到了自己，算了两次，4 + 3 − 1 = 6 人。',
            '不放心就画圈圈数一数，● 只能有 1 个。'
          ],
          pitfall: '看清楚说的是「有几人」还是「第几个」：有几人要加 1，第几个要减 1。',
          figHTML: U.rowsSVG([['有几人', 'ooo x oooo', '3 + 4 + 1'], ['第几个', 'ooo x oo', '4 + 3 − 1']]),
          variants: ['both', 'fromboth']
        },
        {
          kind: 'pick',
          rows: [
            ['告诉你一共几人，问前面或后面有几人', '画圈圈', ['behind']],
            ['问这一队一共有几人', '自己只能算一次', ['both', 'fromboth']]
          ]
        },
        { kind: 'chant', chant: '前面加后面，自己别忘算；两头都数了，重复减一遍。' }
      ]
    },
    variants: [
      {
        id: 'both',
        setting: 'vPdBoth',
        label: '前 a 人后 b 人，求总数',
        idea: '前面几个、后面几个说的都是别人，自己没算在里面，两头加完再添上自己 —— 前 + 后 + 1。',
        gen: genBoth
      },
      {
        id: 'fromboth',
        setting: 'vPdFromBoth',
        label: '从前第 m、从后第 n，求总数',
        idea: '「第几个」是从一头数到自己，两个「第几」一加，自己就被数了两回，得减掉多算的 1。',
        gen: genFromBoth
      },
      {
        id: 'behind',
        setting: 'vPdBehind',
        label: '已知总数，求后面几人',
        idea: '从前数是第几个，就说明他和前面的人合起来正好这么多，总人数减掉它，剩下的全在他后面。',
        gen: genBehind
      }
    ],
    generate: function (s) {
      return U.generateFrom(PAIDUI.variants, s)
    },
    titleFor: function (s) {
      return '排队问题练习'
    }
  }

  root.SumSum.aoshu.topics.paidui = PAIDUI
  root.SumSum.aoshu.topicList.push(PAIDUI)
})(typeof window !== 'undefined' ? window : globalThis)
