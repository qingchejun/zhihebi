/**
 * 知识点「空瓶换水（补充）」（对照学而思 1 级第 7 讲探索知识巅峰：商店可以借一个空瓶，喝完要还；
 * 拆题笔记 docs/xes-1ji/18-左右脑开发2.md）。原课「空瓶换水」（一轮一轮换、买的先喝掉）不动，这里只放原课没有的：
 *   第一招 差一个就借一个：一轮一轮换，最后正好差 1 个空瓶就借 1 个凑上，喝完把空瓶还回去（buy、empty）。
 *   第二招 几个空瓶顶一瓶：能借瓶时 n 个空瓶换 1 瓶 = 每 n − 1 个空瓶喝到 1 瓶；倒过来算至少买几瓶（least）。
 * 答案由逐瓶模拟算出；key 带全部参数，tools/check-aoshu-gen.js 的 checkKongpingbc 一瓶一瓶地喝、换、借独立重算。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util

  /* 逐轮模拟：手里 e 个空瓶、每 r 个换 1 瓶；换不动了，正好差 1 个就借 1 个 */
  function simulate(e, r) {
    var rounds = [], got = 0
    while (e >= r) {
      var t = Math.floor(e / r), left = e - t * r
      rounds.push({ start: e, t: t, left: left, after: left + t })
      got += t
      e = left + t
    }
    var borrow = e === r - 1
    if (borrow) got += 1
    return { got: got, rounds: rounds, end: e, borrow: borrow }
  }
  function plus(arr) {
    var tot = arr.reduce(function (a, b) { return a + b }, 0)
    return arr.length > 1 ? arr.join(' + ') + ' = ' + tot : String(tot)
  }
  function steps(sim, r) {
    var out = sim.rounds.map(function (x, i) {
      return { tag: '第 ' + (i + 1) + ' 轮', text: x.start + ' 个空瓶，每 ' + r + ' 个换 1 瓶，换 ' + x.t + ' 瓶；喝完手里有 ' + x.left + ' + ' + x.t + ' = ' + x.after + ' 个空瓶。' }
    })
    if (sim.borrow) out.push({ tag: '借一个', text: '剩 ' + sim.end + ' 个空瓶，正好差 1 个：向商店借 1 个凑成 ' + r + ' 个，换 1 瓶；喝完把这个空瓶还给商店。' })
    else out.push({ tag: '小心陷阱', text: '最后剩 ' + sim.end + ' 个空瓶，借 1 个也只有 ' + (sim.end + 1) + ' 个，凑不够 ' + r + ' 个，不能借。' })
    return out
  }
  function repSum(v, n) { var a = []; for (var i = 0; i < n; i++) a.push(v); return a }

  function rate(d) { return d === 'L1' ? U.pick([3, 3, 4]) : d === 'L2' ? U.pick([3, 4]) : U.pick([3, 4, 5]) }

  /* ---------------- ①买 m 瓶，能借一个空瓶，最多一共喝几瓶 ---------------- */
  function genBuy(s) {
    var d = s.difficulty || 'L1', r = rate(d)
    var m = U.randInt(r + 1, d === 'L1' ? 12 : d === 'L2' ? 15 : 24)
    var sim = simulate(m, r)
    if (sim.rounds.length > 4) return null
    var wantBorrow = d !== 'L3' || U.rand() < 0.75
    if (sim.borrow !== wantBorrow) return null
    if (!sim.borrow && sim.end === 0) return null
    var ans = m + sim.got
    var A = U.pick(U.NAMES)
    var stem = A + '买了 ' + m + ' 瓶汽水。商店规定：喝完的 ' + r + ' 个空瓶可以换 1 瓶汽水；还可以向商店借 1 个空瓶，但喝完要还回去。' + A + '最多一共能喝到几瓶汽水？'
    var got = sim.rounds.map(function (x) { return x.t })
    if (sim.borrow) got.push(1)
    var sol = [{ tag: '想一想', text: '先把买的 ' + m + ' 瓶喝掉，手里有 ' + m + ' 个空瓶，再一轮一轮去换。' }]
      .concat(steps(sim, r))
      .concat([
        { tag: '列算式', text: '买的 ' + m + ' 瓶 + 换的 ' + plus(got) + ' 瓶：' + m + ' + ' + sim.got + ' = ' + ans + '（瓶）' },
        { tag: '验一验', text: '能借瓶时，每 ' + (r - 1) + ' 个空瓶就能多喝 1 瓶：' + m + ' 个空瓶里有 ' + Math.floor(m / (r - 1)) + ' 个 ' + (r - 1) + '，多喝 ' + Math.floor(m / (r - 1)) + ' 瓶 ✓' },
        { tag: '答', text: '最多一共能喝到 ' + ans + ' 瓶汽水。' }
      ])
    return {
      topic: 'kongpingbc', variant: 'buy', stem: stem, answer: ans, unit: '',
      ansLabel: '答：最多一共能喝到', ansSuffix: '瓶汽水。', workLabel: '一轮一轮算', solution: sol,
      key: 'buy:' + r + ',' + m
    }
  }

  /* ---------------- ②有 k 个空瓶，能借一个空瓶，最多喝几瓶 ---------------- */
  function genEmpty(s) {
    var d = s.difficulty || 'L1', r = rate(d)
    var k = U.randInt(r, d === 'L1' ? 10 : d === 'L2' ? 15 : 24)
    var sim = simulate(k, r)
    if (!sim.borrow || sim.rounds.length > 4 || sim.rounds.length < 1) return null
    var A = U.pick(U.NAMES)
    var stem = r + ' 个空瓶可以换 1 瓶汽水，还可以向商店借 1 个空瓶（喝完要还）。' + A + '有 ' + k + ' 个空瓶，最多能喝到几瓶汽水？'
    var got = sim.rounds.map(function (x) { return x.t }).concat([1])
    var sol = [{ tag: '想一想', text: '一轮一轮换，换来的喝完又是空瓶；最后差 1 个就借 1 个。' }]
      .concat(steps(sim, r))
      .concat([
        { tag: '列算式', text: plus(got) + '（瓶）' },
        { tag: '验一验', text: '每 ' + (r - 1) + ' 个空瓶顶 1 瓶：' + k + ' 个空瓶里有 ' + Math.floor(k / (r - 1)) + ' 个 ' + (r - 1) + ' ✓' },
        { tag: '答', text: '最多能喝到 ' + sim.got + ' 瓶汽水。' }
      ])
    return {
      topic: 'kongpingbc', variant: 'empty', stem: stem, answer: sim.got, unit: '',
      ansLabel: '答：最多能喝到', ansSuffix: '瓶汽水。', workLabel: '一轮一轮算', solution: sol,
      key: 'empty:' + r + ',' + k
    }
  }

  /* ---------------- ③要喝 D 瓶，至少买几瓶 ---------------- */
  function genLeast(s) {
    var d = s.difficulty || 'L1', r = d === 'L1' ? 3 : rate(d)
    var q = U.randInt(2, 5)
    var rem = d === 'L1' ? U.randInt(0, 1) : U.randInt(0, r - 1)
    var D = r * q + rem
    var ans = (r - 1) * q + rem
    var A = U.pick(U.NAMES)
    var stem = r + ' 个空瓶可以换 1 瓶汽水，还可以向商店借 1 个空瓶（喝完要还）。' + A + '和同学一共想喝 ' + D + ' 瓶汽水，至少要买几瓶？'
    var buys = repSum(r - 1, q)
    var sol = [
      { tag: '想一想', text: '能借瓶时，买 ' + (r - 1) + ' 瓶能喝到 ' + r + ' 瓶：喝完的 ' + (r - 1) + ' 个空瓶借 1 个凑成 ' + r + ' 个，换 1 瓶，喝完把空瓶还回去。' },
      { tag: '分一分', text: D + ' 瓶里有 ' + q + ' 组 ' + r + ' 瓶' + (rem ? '，还多 ' + rem + ' 瓶' : '') + '。' },
      { tag: '列算式', text: '每组买 ' + (r - 1) + ' 瓶：' + plus(buys) + '（瓶）' + (rem ? '；多的 ' + rem + ' 瓶直接买：' + (r - 1) * q + ' + ' + rem + ' = ' + ans + '（瓶）' : '') },
      { tag: '验一验', text: '买 ' + ans + ' 瓶：每 ' + (r - 1) + ' 个空瓶多喝 1 瓶，一共能喝 ' + (ans + Math.floor(ans / (r - 1))) + ' 瓶，够了；少买 1 瓶只能喝 ' + (ans - 1 + Math.floor((ans - 1) / (r - 1))) + ' 瓶，不够 ✓' },
      { tag: '小心陷阱', text: '不用买 ' + D + ' 瓶：换来的汽水也能喝。' },
      { tag: '答', text: '至少要买 ' + ans + ' 瓶。' }
    ]
    return {
      topic: 'kongpingbc', variant: 'least', stem: stem, answer: ans, unit: '',
      ansLabel: '答：至少要买', ansSuffix: '瓶。', workLabel: '分一分', solution: sol,
      key: 'least:' + r + ',' + D
    }
  }

  /* 图：瓶子。full 实心 = 汽水，empty 空心 = 空瓶，borrow 虚线 = 借来的空瓶，'→' 箭头 */
  function bottlesSVG(list, note, style) {
    var x = 6, parts = []
    list.forEach(function (b) {
      if (b === '→') { parts.push('<path d="M' + (x + 2) + ' 22H' + (x + 16) + 'M' + (x + 11) + ' 17L' + (x + 16) + ' 22L' + (x + 11) + ' 27" fill="none" stroke="#000" stroke-width="1.4"/>'); x += 22; return }
      var dash = b === 'borrow' ? ' stroke-dasharray="3 2"' : ''
      var fill = b === 'full' ? '#000' : '#fff'
      parts.push('<path d="M' + (x + 5) + ' 4H' + (x + 11) + 'V11Q' + (x + 16) + ' 13 ' + (x + 16) + ' 18V38H' + x + 'V18Q' + x + ' 13 ' + (x + 5) + ' 11Z" fill="' + fill + '" stroke="#000" stroke-width="1.4"' + dash + '/>')
      if (b === 'borrow') parts.push('<text x="' + (x + 8) + '" y="29" font-size="8" text-anchor="middle">借</text>')
      x += 22
    })
    var W = Math.max(x + 4, note.length * 10 + 8)
    var s = ['<svg ' + (style ? 'style="' + style + '"' : '') + ' viewBox="0 0 ' + W + ' 56" width="' + W * 1.5 + '" height="84">']
    s.push('<g transform="translate(' + ((W - x - 4) / 2) + ' 0)">' + parts.join('') + '</g>')
    s.push('<text x="' + (W / 2) + '" y="53" font-size="10" text-anchor="middle">' + note + '</text>')
    s.push('</svg>')
    return s.join('')
  }
  var HOOK_FIG = bottlesSVG(['empty', 'empty', 'borrow', '→', 'full'], '2 个空瓶 + 借 1 个，换 1 瓶', 'height:18mm;width:auto')
  var LEAST_FIG = bottlesSVG(['full', 'full', '→', 'empty', 'empty', 'borrow', '→', 'full'], '买 2 瓶，能喝到 3 瓶', 'height:18mm;width:auto')

  var TOPIC = {
    id: 'kongpingbc',
    no: '50',
    stage: 'L1',
    name: '空瓶换水（补充）',
    lesson: {
      v2: true,
      type: 'method',
      think: { q: '5 个空瓶可以换 1 瓶汽水，还可以向商店借 1 个空瓶（喝完要还）。买 8 瓶，最多一共能喝到几瓶？', a: '10 瓶。喝完 8 瓶有 8 个空瓶，换 1 瓶，喝完手里 3 + 1 = 4 个空瓶；差 1 个，借 1 个凑成 5 个再换 1 瓶，喝完还回去：8 + 1 + 1 = 10（瓶）。' },
      title: '空瓶换水补充 · 方法讲解',
      goal: '会算能借一个空瓶时最多喝几瓶，还会倒过来算至少要买几瓶。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '「空瓶换水」那一课我们学过一轮一轮换、买的先喝掉。今天商店还能借空瓶。',
            '3 个空瓶换 1 瓶汽水。最后手里剩 2 个空瓶，不够换了吗？借 1 个凑成 3 个，换 1 瓶；喝完把这个空瓶还给商店 —— 又多喝了 1 瓶！'
          ],
          figHTML: HOOK_FIG
        },
        {
          kind: 'move',
          name: '差一个就借一个',
          tip: '一轮一轮换到不够了，正好差 1 个空瓶，就借 1 个凑上，喝完把空瓶还回去。',
          steps: [
            '先把买的喝掉，一轮一轮地换（和原来一样）。',
            '最后剩的空瓶正好比要求的少 1 个：借 1 个凑上，再换 1 瓶。',
            '喝完这瓶，空瓶还给商店，正好两清。'
          ],
          pitfall: '剩的空瓶差 2 个以上，借 1 个也凑不够，不能借。',
          variants: ['buy', 'empty']
        },
        {
          kind: 'move',
          name: '几个空瓶顶一瓶',
          tip: '能借瓶时，3 个空瓶换 1 瓶，喝完空瓶又回来：其实只用掉 2 个空瓶。',
          steps: [
            '3 个换 1 瓶 → 每 2 个空瓶就能多喝 1 瓶；4 个换 1 瓶 → 每 3 个。',
            '所以买 2 瓶能喝到 3 瓶（3 个换 1 瓶时）。',
            '倒过来算：要喝几瓶，就 3 瓶 3 瓶地分组，每组买 2 瓶；多出的零头几瓶就买几瓶。'
          ],
          pitfall: '要喝 9 瓶不用买 9 瓶：9 瓶是 3 组，每组买 2 瓶，买 6 瓶就够。',
          figHTML: LEAST_FIG,
          variants: ['least']
        },
        {
          kind: 'pick',
          rows: [
            ['买了几瓶（有几个空瓶），能借瓶，最多喝几瓶', '差一个就借一个', ['buy', 'empty']],
            ['想喝几瓶，至少要买几瓶', '几个空瓶顶一瓶', ['least']]
          ]
        },
        { kind: 'chant', chant: '一轮一轮换，差一个就借，喝完还回去；几个空瓶换一瓶，少一个就顶一瓶。' }
      ]
    },
    variants: [
      { id: 'buy', setting: 'vKbBuy', label: '买几瓶，能借瓶，最多喝几瓶', idea: '先把买的喝掉，一轮一轮换；最后正好差 1 个空瓶就借 1 个凑上，换来喝完把空瓶还回去。', gen: genBuy },
      { id: 'empty', setting: 'vKbEmpty', label: '有几个空瓶，能借瓶，最多喝几瓶', idea: '空瓶一轮一轮换，换来的喝完又是空瓶；最后差 1 个就借 1 个。', gen: genEmpty },
      { id: 'least', setting: 'vKbLeast', label: '想喝几瓶，至少买几瓶', idea: '能借瓶时，几个空瓶换一瓶，少一个就顶一瓶：3 个换 1 瓶时买 2 瓶能喝 3 瓶，按 3 瓶一组分，每组买 2 瓶，零头几瓶就买几瓶。', gen: genLeast }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '空瓶换水补充练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    }
  }

  TOPIC._simulate = simulate
  root.SumSum.aoshu.topics.kongpingbc = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
