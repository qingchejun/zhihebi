/**
 * 知识点「14 空瓶换水」：换来的汽水喝完，瓶子又变成空瓶还能接着换。
 * 答案一律由逐轮模拟算出，解析文案与模拟数字逐轮一致（这是本知识点的正确性关键）。
 * 变式：①有 k 个空瓶最多喝几瓶 ②买 m 瓶最多一共喝几瓶。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util

  /*
   * 逐轮模拟：b 个空瓶、每 n 个换 1 瓶。
   * 每轮：换 t = ⌊b/n⌋ 瓶 → 剩 left = b − t×n 个旧空瓶 + 喝完的 t 个新空瓶。
   */
  function simulate(k, n) {
    var rounds = []
    var b = k
    var drunk = 0
    while (b >= n) {
      var t = Math.floor(b / n)
      var left = b - t * n
      rounds.push({ start: b, t: t, left: left, after: left + t })
      drunk += t
      b = left + t
    }
    return { drunk: drunk, rounds: rounds, finalLeft: b }
  }

  /* 每一轮的解析步骤（tag「第 X 轮」） */
  function roundSteps(rounds, n) {
    return rounds.map(function (r, i) {
      return {
        tag: '第 ' + (i + 1) + ' 轮',
        text:
          r.start + ' 个空瓶，每 ' + n + ' 个换 1 瓶，能换 ' + r.t + ' 瓶；喝完后手里的空瓶 = 剩下的 ' +
          r.left + ' 个 + 新的 ' + r.t + ' 个 = ' + r.after + ' 个。'
      }
    })
  }

  /* 「一共喝」的连加文案 */
  function sumText(rounds, extra) {
    var parts = rounds.map(function (r) {
      return String(r.t)
    })
    if (extra) parts.unshift(String(extra))
    var total = parts.reduce(function (acc, x) {
      return acc + Number(x)
    }, 0)
    return parts.length > 1 ? parts.join(' + ') + ' = ' + total : String(total)
  }

  /* 各难度档：兑换比 n 与空瓶/购买数量范围 */
  function params(s) {
    if (s.difficulty === 'L3') return { n: U.pick([3, 4]), kMin: 6, kMax: 25, mMin: 4, mMax: 20 }
    if (s.difficulty === 'L2') return { n: U.pick([2, 3]), kMin: 6, kMax: 15, mMin: 4, mMax: 12 }
    return { n: 2, kMin: 5, kMax: 12, mMin: 4, mMax: 10 } // 3 个空瓶、买 2 瓶这种换一次就完了
  }

  /* 变式①：有 k 个空瓶，最多喝几瓶 */
  function genDrink(s) {
    var p = params(s)
    var k = U.randInt(p.kMin, p.kMax)
    if (k < p.n) return null
    var sim = simulate(k, p.n)
    if (sim.rounds.length < 1 || sim.rounds.length > 4) return null
    var name = U.pick(U.NAMES)
    return {
      topic: 'kongping',
      variant: 'drink',
      stem:
        p.n + ' 个空瓶可以换 1 瓶汽水。' + name + '有 ' + k + ' 个空瓶，最多能喝到几瓶汽水？',
      answer: sim.drunk,
      unit: '瓶',
      ansLabel: '答：最多能喝到',
      ansSuffix: ' 瓶汽水。',
      solution: [
        { tag: '想一想', text: '换来的汽水喝完，瓶子又变成空瓶，还能接着换——一轮一轮算，别漏了新空瓶！' }
      ]
        .concat(roundSteps(sim.rounds, p.n))
        .concat([
          { tag: '验一验', text: '最后剩 ' + sim.finalLeft + ' 个空瓶，不够 ' + p.n + ' 个，换不了了。一共喝：' + sumText(sim.rounds) + '（瓶）✓' },
          { tag: '答', text: '最多能喝到 ' + sim.drunk + ' 瓶汽水。' }
        ]),
      key: 'drink:' + p.n + ',' + k
    }
  }

  /* 变式②：买 m 瓶，连喝带换一共喝几瓶 */
  function genBuy(s) {
    var p = params(s)
    var m = U.randInt(p.mMin, p.mMax)
    if (m < p.n) return null
    var sim = simulate(m, p.n)
    if (sim.rounds.length < 1 || sim.rounds.length > 4) return null
    var total = m + sim.drunk
    var name = U.pick(U.NAMES)
    return {
      topic: 'kongping',
      variant: 'buy',
      stem:
        name + '买了 ' + m + ' 瓶汽水。喝完的空瓶每 ' + p.n + ' 个可以换 1 瓶汽水，' +
        name + '最多一共能喝到几瓶汽水？',
      answer: total,
      unit: '瓶',
      ansLabel: '答：最多一共能喝到',
      ansSuffix: ' 瓶汽水。',
      solution: [
        { tag: '想一想', text: '先把买的 ' + m + ' 瓶喝掉，手里就有 ' + m + ' 个空瓶，再一轮一轮去换。' }
      ]
        .concat(roundSteps(sim.rounds, p.n))
        .concat([
          { tag: '验一验', text: '最后剩 ' + sim.finalLeft + ' 个空瓶，不够换了。买的 ' + m + ' 瓶 + 换来的 ' + sumText(sim.rounds) + ' 瓶，一共 ' + total + ' 瓶 ✓' },
          { tag: '答', text: '最多一共能喝到 ' + total + ' 瓶汽水。' }
        ]),
      key: 'buy:' + p.n + ',' + m
    }
  }

  var KONGPING = {
    id: 'kongping',
    no: '58',
    stage: 'L1',
    name: '空瓶换水',
    lesson: {
      v2: true,
      type: 'method',
      title: '空瓶换水 · 方法讲解',
      goal: '知道换来的汽水喝完又是空瓶，会一轮一轮接着换；自己买的汽水要先喝掉再换，最后别忘了加上。',
      think: {
        q: '3 个空瓶可以换 1 瓶汽水。小红想一共喝到 10 瓶，至少要买几瓶？',
        a: '7 瓶。买 6 瓶：喝完换 2 瓶，再喝完只有 2 个空瓶，一共 8 瓶，不够。买 7 瓶：换 2 瓶，剩 1 个空瓶，喝完有 3 个，再换 1 瓶，一共 7 + 2 + 1 = 10 瓶。'
      },
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '2 个空瓶可以换 1 瓶汽水。小明有 7 个空瓶，换了 3 瓶，喝完就走了。他换够了吗？',
            '没有！喝完的 3 个瓶子又变成空瓶，加上剩下的 1 个，还能接着换。'
          ],
          figHTML: U.rowsSVG([['', '(oo)(oo)(oo) o', '换 3 瓶']])
        },
        {
          kind: 'move',
          name: '一轮一轮换',
          tip: '每一轮先算能换几瓶，再数手里有几个空瓶，不够换了才停。',
          steps: [
            '2 个空瓶换 1 瓶，有 7 个空瓶。第 1 轮：换 3 瓶，剩 1 个；喝完有 1 + 3 = 4 个空瓶。',
            '第 2 轮：4 个换 2 瓶，喝完有 2 个。第 3 轮：2 个换 1 瓶，喝完剩 1 个，不够换了，停。',
            '把每轮换到的加起来：3 + 2 + 1 = 6 瓶。'
          ],
          pitfall: '数空瓶时，上一轮没换掉的旧空瓶也要算上。',
          figHTML: U.rowsSVG([['第 1 轮', '(oo)(oo)(oo) o', '换 3 瓶'], ['第 2 轮', '(oo)(oo)', '换 2 瓶'], ['第 3 轮', '(oo)', '换 1 瓶']]),
          variants: ['drink']
        },
        {
          kind: 'move',
          name: '买的先喝掉',
          tip: '汽水是买来的，手里还没有空瓶：先把买的喝掉，空瓶就有了，再一轮一轮换。',
          steps: [
            '买 7 瓶，3 个空瓶换 1 瓶：先喝掉 7 瓶，手里有 7 个空瓶。',
            '第 1 轮：换 2 瓶，剩 1 个；喝完有 1 + 2 = 3 个。第 2 轮：换 1 瓶，喝完剩 1 个，停。',
            '买的和换来的加在一起：7 + 2 + 1 = 10 瓶。'
          ],
          pitfall: '买的那几瓶也是喝到的，最后一定要加上。',
          figHTML: U.rowsSVG([['先喝掉', 'ooooooo', '买的 7 瓶'], ['第 1 轮', '(ooo)(ooo) o', '换 2 瓶'], ['第 2 轮', '(ooo)', '换 1 瓶']]),
          variants: ['buy']
        },
        {
          kind: 'pick',
          rows: [
            ['已经有几个空瓶', '一轮一轮换', ['drink']],
            ['买了几瓶汽水，手里还没有空瓶', '买的先喝掉', ['buy']]
          ]
        },
        { kind: 'chant', chant: '喝完瓶子别扔掉，凑够就去换一瓶；一轮一轮慢慢数，直到不够换为止。' }
      ]
    },
    variants: [
      {
        id: 'drink',
        setting: 'vKpDrink',
        label: '有 k 个空瓶，最多喝几瓶',
        idea: '换来的汽水喝完又是空瓶，还能接着换 —— 一轮一轮算：换几瓶、手里还剩几个空瓶，把每轮换到的瓶数加起来。',
        gen: genDrink
      },
      {
        id: 'buy',
        setting: 'vKpBuy',
        label: '买 m 瓶，连喝带换共几瓶',
        idea: '买来的先喝掉，瓶子就变成空瓶，再一轮一轮地换 —— 最后别忘了把买的那几瓶也算进总数里。',
        gen: genBuy
      }
    ],
    generate: function (s) {
      return U.generateFrom(KONGPING.variants, s)
    },
    titleFor: function (s) {
      return '空瓶换水练习'
    }
  }

  root.SumSum.aoshu.topics.kongping = KONGPING
  root.SumSum.aoshu.topicList.push(KONGPING)
})(typeof window !== 'undefined' ? window : globalThis)
