/**
 * 知识点「04 移多补少（提高篇）」：基础篇的进阶。
 * 讲解页 lesson v2（2026-12-23），招名、口诀和讲解视频一致；知总数倒推原数视频没讲，勾上才出第三招。
 * 核心两条：①每移 1 个，差距缩小 2；②不管怎么移，两人的总数不变。
 * 变式：①移过头反超 ②指定剩差求移动数 ③知总数与移动数倒推原数（稍难默认关）。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util

  /* 原始状态的圆点对比图：●是共同的部分，○是多出来的部分（同基础篇构图） */
  function gapDiagram(A, B, b, gap, note) {
    return {
      rows: [
        { label: A, groups: [{ type: 'solid', n: b }, { type: 'hollow', n: gap }] },
        { label: B, groups: [{ type: 'solid', n: b }] }
      ],
      note: note
    }
  }

  /* 变式①移过头反超：A 给出的 n 超过差的一半，答 r = 2n − d（B 反超的数量） */
  function genOver(s) {
    var d0 = U.diff(s)
    var n = U.randInt(2, Math.max(2, d0.moveMax))
    var r = U.randInt(1, 2 * n - 2)
    var d = 2 * n - r // 原差，≥ 2
    var bMin = Math.max(1, r - n + 1) // 保证 A 给出后至少还剩 1 个
    if (d0.numMax - d < bMin) return null
    var b = U.randInt(bMin, d0.numMax - d)
    var a = b + d
    if (b + n > d0.numMax) return null // B 移入后也不超出难度范围
    var who = U.pickTwoNames()
    var it = U.pick(U.ITEMS)
    var A = who[0]
    var B = who[1]
    var u = it.u
    return {
      topic: 'yiduobushao2',
      variant: 'over',
      stem:
        A + '有 ' + a + ' ' + u + it.n + '，' + B + '有 ' + b + ' ' + u + it.n + '。' +
        A + '给了' + B + ' ' + n + ' ' + u + it.n + '，现在谁的' + it.n + '多？多几' + u + '？',
      answer: r,
      unit: u,
      ansLabel: '答：现在是＿＿＿多，多',
      ansSuffix: ' ' + u + it.n + '。',
      diagram:
        a <= 20
          ? gapDiagram(A, B, b, d, '○ 是原来多出的 ' + d + ' ' + u + '；' + A + '给出的 ' + n + ' ' + u + '比一半还多，就反超了')
          : null,
      solution: [
        { tag: '想一想', text: A + '给 1 ' + u + '，差距就缩小 2 ' + u + '。这次给了 ' + n + ' ' + u + '，缩小 ' + n + ' + ' + n + ' = ' + 2 * n + ' ' + u + '——比原来的差距还大，就会反超！' },
        { tag: '第 1 步', text: '原来多多少：' + a + ' − ' + b + ' = ' + d + '（' + u + '）。' },
        { tag: '第 2 步', text: '差距缩小了 ' + 2 * n + ' ' + u + '：' + 2 * n + ' − ' + d + ' = ' + r + '（' + u + '），反超 ' + r + ' ' + u + '。' },
        { tag: '验一验', text: A + ' ' + a + ' − ' + n + ' = ' + (a - n) + '（' + u + '），' + B + ' ' + b + ' + ' + n + ' = ' + (b + n) + '（' + u + '），' + B + '多 ' + r + ' ' + u + ' ✓' },
        { tag: '答', text: '现在是' + B + '多，多 ' + r + ' ' + u + it.n + '。' }
      ],
      key: 'over:' + a + ',' + b + ',' + n
    }
  }

  /* 变式②指定剩差求移动数：差从 d 缩到 r，要移 (d − r) 的一半，答 n */
  function genTarget(s) {
    var d0 = U.diff(s)
    var n = U.randInt(U.moveMin(d0), d0.moveMax) // 移 1 个是送分题
    var r = U.randInt(1, Math.max(1, d0.moveMax))
    var d = 2 * n + r
    if (d0.numMax - d < 1) return null
    var b = U.randInt(1, d0.numMax - d) // 暗取一组数量，只用于验算文案
    var a = b + d
    var who = U.pickTwoNames()
    var it = U.pick(U.ITEMS)
    var A = who[0]
    var B = who[1]
    var u = it.u
    var half =
      '把 ' + (d - r) + ' 平分成两份：' + (d - r) + ' = ' + n + ' + ' + n + '，移一份就是 ' + n + ' ' + u + '。'
    return {
      topic: 'yiduobushao2',
      variant: 'target',
      stem:
        A + '比' + B + '多 ' + d + ' ' + u + it.n + '。' + A + '给' + B + '几' + u + it.n +
        '以后，' + A + '还比' + B + '多 ' + r + ' ' + u + '？',
      answer: n,
      unit: u,
      ansLabel: '答：' + A + '给' + B,
      ansSuffix: ' ' + u + it.n + '。',
      solution: [
        { tag: '想一想', text: '差距要从 ' + d + ' ' + u + '缩到 ' + r + ' ' + u + '；' + A + '每给 1 ' + u + '，差距缩小 2 ' + u + '。' },
        { tag: '第 1 步', text: '一共要缩小：' + d + ' − ' + r + ' = ' + (d - r) + '（' + u + '）。' },
        { tag: '第 2 步', text: half },
        { tag: '验一验', text: '假设' + A + '有 ' + a + ' ' + u + '、' + B + '有 ' + b + ' ' + u + '（相差 ' + d + '）；给 ' + n + ' ' + u + '后是 ' + (a - n) + ' ' + u + '和 ' + (b + n) + ' ' + u + '，还差 ' + r + ' ' + u + ' ✓' },
        { tag: '答', text: A + '给' + B + ' ' + n + ' ' + u + it.n + '。' }
      ],
      key: 'target:' + d + ',' + r
    }
  }

  /* 变式③知总数与移动数倒推原数：一样多时各分一半 h，A 原来 = h + n */
  function genTotal(s) {
    var d0 = U.diff(s)
    var n = U.randInt(U.moveMin(d0), d0.moveMax)
    var hMax = Math.floor(d0.numMax / 2)
    if (hMax < n + 1) return null
    var h = U.randInt(n + 1, hMax) // B 原来 = h − n ≥ 1
    var sSum = 2 * h
    var a = h + n
    var who = U.pickTwoNames()
    var it = U.pick(U.ITEMS)
    var A = who[0]
    var B = who[1]
    var u = it.u
    var halfText =
      '两人一样多，每人正好是总数的一半：' + sSum + ' = ' + h + ' + ' + h + '，每人 ' + h + ' ' + u + '。'
    return {
      topic: 'yiduobushao2',
      variant: 'total',
      stem:
        A + '和' + B + '一共有 ' + sSum + ' ' + u + it.n + '。' + A + '给了' + B + ' ' + n + ' ' + u +
        it.n + '以后，两人正好一样多。原来' + A + '有几' + u + it.n + '？',
      answer: a,
      unit: u,
      ansLabel: '答：原来' + A + '有',
      ansSuffix: ' ' + u + it.n + '。',
      solution: [
        { tag: '想一想', text: '不管怎么给，两人的' + it.n + '加起来总是 ' + sSum + ' ' + u + '，总数不变！' },
        { tag: '第 1 步', text: halfText },
        { tag: '第 2 步', text: A + '是给出 ' + n + ' ' + u + '才变成 ' + h + ' ' + u + '的，原来有：' + h + ' + ' + n + ' = ' + a + '（' + u + '）。' },
        { tag: '验一验', text: '原来' + A + ' ' + a + ' ' + u + '、' + B + ' ' + (h - n) + ' ' + u + '，合起来 ' + sSum + ' ' + u + '；' + A + '给 ' + n + ' ' + u + '后两人都是 ' + h + ' ' + u + ' ✓' },
        { tag: '答', text: '原来' + A + '有 ' + a + ' ' + u + it.n + '。' }
      ],
      key: 'total:' + sSum + ',' + n
    }
  }

  var YIDUOBUSHAO2 = {
    id: 'yiduobushao2',
    no: '06',
    stage: 'L1',
    name: '移多补少（提高篇）',
    lesson: {
      v2: true,
      type: 'method',
      title: '移多补少（提高）· 方法讲解',
      goal: '记住每移 1 个差距缩小 2 个、总数不变；会算移过头反超几个，也会先留下要多的，再平分。',
      think: {
        q: '小明有 12 颗糖，小红有 4 颗。小明给小红几颗以后，小红反而比小明多 2 颗？',
        a: '5 颗。原来小明多 12 − 4 = 8 颗。先补平要缩小 8，再反超 2，差距一共要变 8 + 2 = 10；每给 1 颗变 2，10 = 5 + 5，给 5 颗。验一验：12 − 5 = 7，4 + 5 = 9，小红多 2 颗。'
      },
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '小明有 8 颗糖，小红有 4 颗，小明多 4 颗。小明给小红 1 颗，还多几颗？',
            '是 2 颗，不是 3 颗！小明少了 1 颗，小红又多了 1 颗：每移 1 个，差距缩小 2 个。再看总数：8 + 4 = 12，7 + 5 = 12，移来移去，总数不变。'
          ],
          figHTML: U.rowsSVG([['小明', 'ooooooo d', ''], ['小红', 'ooooo', '多了 1 颗']])
        },
        {
          kind: 'move',
          name: '移过头',
          tip: '给几个，差距就缩小两个几；缩小的比原来的差还大，就是移过头，对方反超了。',
          steps: [
            '小明 10 颗，小红 6 颗，小明给小红 3 颗。原来差 10 − 6 = 4 颗。',
            '给 3 颗，差距缩小 3 + 3 = 6 颗，6 比 4 大，移过头了。',
            '反超 6 − 4 = 2 颗：现在小红多 2 颗。'
          ],
          pitfall: '别用 4 − 3 = 1：给出去 3 颗，差距缩小的是两个 3。',
          figHTML: U.rowsSVG([['小明', 'ooooooo ddd', '给出 3 颗'], ['小红', 'oooooo xxx', '多 2 颗']]),
          variants: ['over']
        },
        {
          kind: 'move',
          name: '先留下',
          tip: '给完以后还想多几个，就先把这几个留下，剩下多出来的再平分。',
          steps: [
            '小明比小红多 10 颗，给几颗以后还多 2 颗？先留下 2 颗：10 − 2 = 8。',
            '剩下的 8 颗平分成两份：8 = 4 + 4。',
            '给出一份，就是 4 颗。'
          ],
          pitfall: '别直接把 10 平分：要先把想留的 2 颗拿出来。',
          figHTML: U.rowsSVG([['多出来的', '(oo) (oooo) (xxxx)', ''], ['', '', '留 2 颗，自己 4 颗，给出 4 颗']]),
          variants: ['target']
        },
        {
          kind: 'move',
          name: '总数不变，倒着想',
          tip: '给来给去总数不变：先把总数平分，再把给出去的加回来。',
          steps: [
            '两人一共 12 颗，小明给小红 2 颗以后一样多。总数还是 12，平分：12 = 6 + 6，每人 6 颗。',
            '小明是给出 2 颗才剩 6 颗的，原来有 6 + 2 = 8 颗。',
            '验一验：小红原来 6 − 2 = 4 颗，8 + 4 = 12。'
          ],
          pitfall: '给出去的人要加回来，收到的人才要减掉。',
          figHTML: U.rowsSVG([['小明', 'oooooo dd', '给出 2 颗'], ['小红', 'oooo xx', '收到 2 颗']]),
          variants: ['total']
        },
        {
          kind: 'pick',
          rows: [
            ['告诉你给了几个，问现在谁多、多几个', '移过头', ['over']],
            ['问给几个以后，还比别人多几个', '先留下', ['target']],
            ['告诉你一共有几个，给完正好一样多', '总数不变，倒着想', ['total']]
          ]
        },
        { kind: 'chant', chant: '每移一个缩小二，总数永远不会变；移超一半就反超，先算再移不慌乱。' }
      ]
    },
    variants: [
      {
        id: 'over',
        setting: 'vYd2Over',
        label: '移过头了，谁反超几个',
        idea: '每给出 1 个，差距就缩小 2 个；把给的个数加两次，要是比原来的差还大，就换成对方多了 —— 多出来的部分就是反超的个数。',
        gen: genOver
      },
      {
        id: 'target',
        setting: 'vYd2Target',
        label: '还想多 r 个，移几个',
        idea: '差距每移 1 个缩小 2 个，所以先算差要缩小多少 —— 原来的差减掉还想留的差，再把它分成两半，移一半就行。',
        gen: genTarget
      },
      {
        id: 'total',
        setting: 'vYd2Total',
        label: '知总数，倒推原来各有几个',
        idea: '不管怎么给，两人加起来的总数不变 —— 先把总数分成相等的两半，那是后来每人有的数，给出的一方加回给掉的，收的一方减掉。',
        def: false,
        gen: genTotal
      }
    ],
    generate: function (s) {
      return U.generateFrom(YIDUOBUSHAO2.variants, s)
    },
    titleFor: function (s) {
      return '移多补少提高练习'
    }
  }

  root.SumSum.aoshu.topics.yiduobushao2 = YIDUOBUSHAO2
  root.SumSum.aoshu.topicList.push(YIDUOBUSHAO2)
})(typeof window !== 'undefined' ? window : globalThis)
