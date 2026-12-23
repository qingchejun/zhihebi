/**
 * 知识点「19 合理分组问题」：把一堆东西按要求分成一组一组。
 * 变式：①正好分组 ②分组有剩余 ③配对分组（看少的那样够不够）。
 * 解析用「圈一圈 / 连加」，不写乘除号。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util

  var THINGS = [
    { n: '橘子', u: '个', c: '袋' },
    { n: '苹果', u: '个', c: '盘' },
    { n: '铅笔', u: '支', c: '盒' },
    { n: '饺子', u: '个', c: '盘' }
  ]

  /* 每份的个数 / 份数上限：L1 小一点，圈一圈画得过来 */
  function kMax(s) {
    return s.difficulty === 'L1' ? 5 : 9
  }

  /* k 个一份连加 g 次的算式串，如「3 + 3 + 3 + 3 = 12」 */
  function sumStr(k, g) {
    var parts = []
    for (var i = 0; i < g; i++) parts.push(k)
    return parts.join(' + ')
  }

  /* 圈一圈示意图：深浅相间，一段就是一份（总数 ≤ 20 才画） */
  function groupDiagram(k, g, r, note) {
    if (k * g + r > 20) return null
    var groups = []
    for (var i = 0; i < g; i++) groups.push({ type: i % 2 === 0 ? 'solid' : 'hollow', n: k })
    if (r > 0) groups.push({ type: g % 2 === 0 ? 'solid' : 'hollow', n: r })
    return { rows: [{ label: '圈一圈', groups: groups }], note: note }
  }

  /* 变式①：t = k × g，正好分成 g 份 */
  function genEqual(s) {
    var cap = U.diff(s).numMax
    var k = U.randInt(2, kMax(s))
    var g = U.randInt(2, kMax(s))
    var t = k * g
    if (t > cap) return null
    var it = U.pick(THINGS)
    return {
      topic: 'fenzu',
      variant: 'equal',
      stem: '有 ' + t + ' ' + it.u + it.n + '，每 ' + k + ' ' + it.u + '装一' + it.c + '，正好装几' + it.c + '？',
      answer: g,
      unit: it.c,
      ansLabel: '答：正好装',
      ansSuffix: it.c + '。',
      diagram: groupDiagram(k, g, 0, '深浅相间地圈：' + k + ' ' + it.u + '一份，正好 ' + g + ' 份'),
      solution: [
        { tag: '想一想', text: '每 ' + k + ' ' + it.u + '一' + it.c + '，就是数一数 ' + t + ' 里面有几个 ' + k + '。' },
        { tag: '圈一圈', text: sumStr(k, g) + ' = ' + t + '，圈了 ' + g + ' 次正好圈完。' },
        { tag: '验一验', text: g + ' ' + it.c + '，每' + it.c + ' ' + k + ' ' + it.u + '，一共正好 ' + t + ' ' + it.u + '，一个不多一个不少 ✓' },
        { tag: '答', text: '正好装 ' + g + ' ' + it.c + '。' }
      ],
      key: 'equal:' + t + ',' + k
    }
  }

  /* 变式②：t = k × g + r，最多装满 g 份，还剩 r 个 */
  function genRemain(s) {
    var cap = U.diff(s).numMax
    var k = U.randInt(2, kMax(s))
    var g = U.randInt(2, kMax(s))
    var r = U.randInt(1, k - 1)
    var t = k * g + r
    if (t > cap) return null
    var it = U.pick(THINGS)
    return {
      topic: 'fenzu',
      variant: 'remain',
      stem: '有 ' + t + ' ' + it.u + it.n + '，每 ' + k + ' ' + it.u + '装一' + it.c + '，最多能装满几' + it.c + '？',
      answer: g,
      unit: it.c,
      ansLabel: '答：最多能装满',
      ansSuffix: it.c + '。',
      diagram: groupDiagram(k, g, r, '圈满 ' + g + ' 份后，最后剩 ' + r + ' ' + it.u + '不够一份'),
      solution: [
        { tag: '想一想', text: '一' + it.c + '一' + it.c + '地装，装到剩下的不够一' + it.c + '为止。' },
        { tag: '圈一圈', text: sumStr(k, g) + ' = ' + k * g + '，圈了 ' + g + ' 次；还剩 ' + r + ' ' + it.u + '，不够再装一' + it.c + '了。' },
        { tag: '验一验', text: '装满的 ' + g + ' ' + it.c + '共 ' + k * g + ' ' + it.u + '，加上剩下的 ' + r + ' ' + it.u + '：' + k * g + ' + ' + r + ' = ' + t + '，正好 ✓' },
        { tag: '答', text: '最多能装满 ' + g + ' ' + it.c + '，还剩 ' + r + ' ' + it.u + '。' }
      ],
      key: 'remain:' + t + ',' + k
    }
  }

  /* 变式③：一男一女配一组，最多分 min(a, b) 组 */
  function genPair(s) {
    var cap = U.diff(s).numMax
    var top = Math.max(3, Math.floor(cap / 2))
    var a = U.randInt(2, top)
    var b = U.randInt(2, top)
    if (a === b) return null
    var m = Math.min(a, b)
    var few = a < b ? '男生' : '女生'
    var many = a < b ? '女生' : '男生'
    var left = Math.abs(a - b)
    return {
      topic: 'fenzu',
      variant: 'pair',
      stem:
        '班里有 ' + a + ' 个男生、' + b + ' 个女生，做游戏时每组要 1 个男生和 1 个女生。最多能分成几组？',
      answer: m,
      unit: '组',
      ansLabel: '答：最多能分成',
      ansSuffix: '组。',
      solution: [
        { tag: '想一想', text: '一组要一男一女，配一组就用掉一个男生和一个女生——哪边人少，哪边用完就分不下去了。' },
        { tag: '比一比', text: a + (a < b ? ' < ' : ' > ') + b + '，' + few + '少，只有 ' + m + ' 人。' },
        { tag: '验一验', text: '分了 ' + m + ' 组，用掉 ' + m + ' 个男生和 ' + m + ' 个女生；' + many + '还剩 ' + left + ' 人，没有' + few + '可配了 ✓' },
        { tag: '答', text: '最多能分成 ' + m + ' 组。' }
      ],
      key: 'pair:' + a + ',' + b
    }
  }

  var FENZU = {
    id: 'fenzu',
    no: '52',
    stage: 'L1',
    name: '合理分组问题',
    lesson: {
      v2: true,
      type: 'method',
      title: '合理分组 · 方法讲解',
      goal: '会几个一份圈一圈，圈到不够就停；两样东西配对时，会看少的那一边。',
      think: {
        q: '做游戏每组要 2 个男生和 1 个女生。有 8 个男生、3 个女生，最多能分几组？',
        a: '3 组。男生 2 个一份圈一圈，8 = 2 + 2 + 2 + 2，够分 4 组；女生只有 3 个，只够 3 组。看少的那边，最多 3 组。'
      },
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '妈妈买了 12 个橘子，每 3 个装一袋，能装几袋？一个一个数，数着数着就乱了，怎么分又快又清楚？',
            '3 个 3 个圈起来，圈了几圈，就是几袋。'
          ],
          figHTML: U.rowsSVG([['', '(ooo)(ooo)(ooo)(ooo)', '4 袋']])
        },
        {
          kind: 'move',
          name: '圈一圈',
          tip: '几个一份，就几个几个地圈，圈到剩下的不够一份就停。',
          steps: [
            '12 个橘子，3 个一袋：3 + 3 + 3 + 3 = 12，圈了 4 次正好圈完，装 4 袋。',
            '14 个橘子，3 个一袋：圈 4 次用掉 12 个，还剩 2 个。',
            '2 个不够一袋，不能算：最多装满 4 袋。'
          ],
          pitfall: '剩下的不够一份，就不能算「装满」。',
          figHTML: U.rowsSVG([['12 个', '(ooo)(ooo)', ''], ['', '(ooo)(ooo)', '4 袋'], ['14 个', '(ooo)(ooo)', ''], ['', '(ooo)(ooo) oo', '剩 2 个']]),
          variants: ['equal', 'remain']
        },
        {
          kind: 'move',
          name: '配一配',
          tip: '一组要两样东西各一个，圈不了了：一对一连起来，哪边先用完就停。',
          steps: [
            '6 个男生、4 个女生，一男一女一组。一男配一女，配了 4 组。',
            '女生用完了，剩下 2 个男生没人配。',
            '少的那边有几个，就能分几组：4 组。'
          ],
          pitfall: '别把两边加起来，也别看多的那边。',
          figHTML: U.rowsSVG([['男生', 'oooooo', ''], ['女生', 'xxxx', '只有 4 个，分 4 组']]),
          variants: ['pair']
        },
        {
          kind: 'pick',
          rows: [
            ['一样东西，每几个装一份', '圈一圈', ['equal', 'remain']],
            ['两样东西，各拿一个配成一组', '配一配', ['pair']]
          ]
        },
        { kind: 'chant', chant: '几个一份圈一圈，圈到不够就算完；两样东西配一配，少的用完就算完。' }
      ]
    },
    variants: [
      {
        id: 'equal',
        setting: 'vFzEqual',
        label: '正好分组',
        idea: '就是看总数里面有几个「每份几个」：几个几个地圈，正好圈完，圈了几次就是几份。',
        gen: genEqual
      },
      {
        id: 'remain',
        setting: 'vFzRemain',
        label: '分组有剩余',
        idea: '一份一份地圈，圈到剩下的不够一份就停 —— 圈了几次就是几份，圈不进去的那些就是剩下的。',
        gen: genRemain
      },
      {
        id: 'pair',
        setting: 'vFzPair',
        label: '配对分组',
        idea: '每组要两样各一个，配一组就各用掉一个 —— 少的那样先用完，能配几组就看少的那样有几个。',
        gen: genPair
      }
    ],
    generate: function (s) {
      return U.generateFrom(FENZU.variants, s)
    },
    titleFor: function (s) {
      return '合理分组练习'
    }
  }

  root.SumSum.aoshu.topics.fenzu = FENZU
  root.SumSum.aoshu.topicList.push(FENZU)
})(typeof window !== 'undefined' ? window : globalThis)
