/**
 * 知识点「可能性」（一年级下 25，对照学而思秘籍 2 级第 16 讲好方法 1～5；拆题笔记 docs/xes-2ji/25-可能性.md）。
 * concept 概念课：
 *   ding：一定、可能、不可能——袋子里全是红球摸出的一定是红球，没有红球就不可能，有一部分就可能。
 *   da：可能性的大小——数量越多（转盘上区域越大）可能性越大。
 *   jie：取几个会有几种结果——只看颜色，按「红的几个」从多到少一个一个列。
 * 答案程序算：ding 看数量是全部、0 还是一部分；da 找唯一最多（最少）；jie 数所有 (红, 别的) 搭配。自检另算。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var COL = ['红', '黄', '蓝', '绿', '白']

  function retry(f, n) {
    return function (s) {
      for (var i = 0; i < (n || 300); i++) { var x = f(s); if (x) return x }
      return null
    }
  }
  function liang(thing) { return thing === '卡片' ? '张' : '个' }
  function bagTxt(cs, thing) { return cs.filter(function (c) { return c[1] > 0 }).map(function (c) { return c[1] + ' ' + liang(thing) + c[0] + thing }).join('、') }

  /* 转盘：equal 份，每份写颜色字 */
  function pieSVG(labels) {
    var n = labels.length, C = 60, r = 52
    var o = ['<svg class="fig-knx" viewBox="0 0 120 120" width="150" height="150">', '<circle cx="60" cy="60" r="52" fill="#fff" stroke="#000" stroke-width="1.6"/>']
    for (var i = 0; i < n; i++) {
      var a = 2 * Math.PI * i / n - Math.PI / 2
      o.push('<line x1="60" y1="60" x2="' + (C + r * Math.cos(a)).toFixed(1) + '" y2="' + (C + r * Math.sin(a)).toFixed(1) + '" stroke="#000" stroke-width="1.2"/>')
      var m = a + Math.PI / n
      o.push('<text x="' + (C + r * 0.62 * Math.cos(m)).toFixed(1) + '" y="' + (C + r * 0.62 * Math.sin(m) + 5).toFixed(1) + '" font-size="13" text-anchor="middle">' + labels[i] + '</text>')
    }
    o.push('<line x1="60" y1="60" x2="60" y2="26" stroke="#000" stroke-width="2.4"/><circle cx="60" cy="60" r="3" fill="#000"/>')
    o.push('</svg>')
    return o.join('')
  }

  /* ================= ① 一定、可能、不可能 ================= */
  var FACT = [
    ['太阳（　）从东边升起。', '一定'], ['一年（　）有 13 个月。', '不可能'], ['明天（　）会下雨。', '可能'], ['我们人类（　）要喝水。', '一定'],
    ['西瓜（　）长在天上。', '不可能'], ['月亮（　）绕着地球转。', '一定'], ['下次考试我（　）考满分。', '可能'], ['一个星期（　）有 8 天。', '不可能']
  ]
  function genDing(s) {
    var d = s.difficulty || 'L1'
    var form = d === 'L1' ? U.pick(['bag', 'bag', 'fact']) : d === 'L2' ? U.pick(['bag', 'dice']) : U.pick(['dice', 'bag2'])
    var q, ans, sol, key
    if (form === 'fact') {
      var f = U.pick(FACT)
      q = '在括号里填「一定」「可能」或「不可能」：' + f[0]
      ans = f[1]
      sol = [{ tag: '想一想', text: '想一想生活里是不是每次都这样（一定）、有时这样（可能）、永远不会（不可能）。' }]
      key = 'ding:fact:' + FACT.indexOf(f)
    } else if (form === 'bag' || form === 'bag2') {
      var target = U.pick(COL.slice(0, 3))
      var kind = U.pick(['all', 'none', 'some'])
      var cs = COL.slice(0, 3).map(function (c) { return [c, 0] })
      cs.forEach(function (c) {
        if (kind === 'all') c[1] = c[0] === target ? R(3, 8) : 0
        else if (kind === 'none') c[1] = c[0] === target ? 0 : R(form === 'bag2' ? 0 : 1, 6)
        else c[1] = c[0] === target ? (form === 'bag2' ? 1 : R(1, 5)) : R(1, 6)
      })
      if (cs.every(function (c) { return !c[1] })) return null
      if (kind === 'none' && cs.filter(function (c) { return c[1] }).length === 0) return null
      ans = kind === 'all' ? '一定' : kind === 'none' ? '不可能' : '可能'
      q = '袋子里有 ' + bagTxt(cs, '球') + '，任意摸出一个，（　）是' + target + '球。（填「一定」「可能」或「不可能」）'
      sol = [{ tag: '想一想', text: kind === 'all' ? '袋子里只有' + target + '球，摸出来的一定是' + target + '球。' : kind === 'none' ? '袋子里没有' + target + '球，不可能摸到。' : '袋子里一部分是' + target + '球，' + (form === 'bag2' ? '只有 1 个也' : '') + '可能摸到，也可能摸不到。' }]
      key = 'ding:bag:' + cs.map(function (c) { return c[0] + c[1] }).join(',') + ':' + target
    } else {
      var faces = d === 'L2' ? 6 : U.pick([6, 6, 4])
      var k = U.pick([R(1, faces), faces + R(1, 3), 0])
      var asks = U.pick(['zhi', 'buneng', 'zhi'])
      if (asks === 'zhi') {
        q = '一个骰子的 ' + faces + ' 个面上分别写着 1～' + faces + '。掷一次，朝上的数（　）是 ' + k + '。（填「一定」「可能」或「不可能」）'
        ans = k >= 1 && k <= faces ? '可能' : '不可能'
        sol = [{ tag: '想一想', text: k >= 1 && k <= faces ? k + ' 在 1～' + faces + ' 里，掷到它有可能，也可能掷到别的数。' : '骰子上没有 ' + k + '，不可能掷到。' }]
      } else {
        q = '一个骰子的 ' + faces + ' 个面上分别写着 1～' + faces + '。掷一次，朝上的数（　）比 ' + (faces + 1) + ' 小。（填「一定」「可能」或「不可能」）'
        ans = '一定'
        sol = [{ tag: '想一想', text: '骰子上最大是 ' + faces + '，掷到哪个数都比 ' + (faces + 1) + ' 小，一定。' }]
      }
      key = 'ding:dice:' + faces + ':' + asks + ':' + k
    }
    sol.push({ tag: '答', text: ans + '。' })
    return { topic: 'kenengxing', variant: 'ding', stem: q, answer: ans, unit: '', ansLabel: '答：', ansSuffix: '', ansFields: ['括号里填'], solution: sol, key: key }
  }

  /* ================= ② 可能性的大小 ================= */
  function genDa(s) {
    var d = s.difficulty || 'L1'
    var pie = d !== 'L1' && U.rand() < 0.5
    var nc = d === 'L1' ? 2 : 3
    var cols = U.shuffled(COL).slice(0, nc)
    var ask = d === 'L1' ? 'da' : U.pick(['da', 'xiao'])
    if (pie) {
      var n = U.pick([6, 8])
      var cnt = cols.map(function () { return 1 })
      for (var i = nc; i < n; i++) cnt[R(0, nc - 1)]++
      var srt = cnt.slice().sort(function (a, b) { return a - b })
      if (ask === 'da' ? srt[nc - 1] === srt[nc - 2] : srt[0] === srt[1]) return null
      var labels = []
      cols.forEach(function (c, j) { for (var t = 0; t < cnt[j]; t++) labels.push(c) })
      labels = U.shuffled(labels)
      var best = cols[cnt.indexOf(ask === 'da' ? srt[nc - 1] : srt[0])]
      var q = '转动转盘的指针（转盘分成 ' + n + ' 个一样大的格），指针停在哪种颜色的可能性' + (ask === 'da' ? '最大' : '最小') + '？'
      return {
        topic: 'kenengxing', variant: 'da', stem: q, stemHTML: q + '<div>' + pieSVG(labels) + '</div>', answer: best + '色', unit: '', ansLabel: '答：', ansSuffix: '', ansFields: ['停在'],
        solution: [
          { tag: '想一想', text: '区域越大，可能性越大。数一数每种颜色占几格：' + cols.map(function (c, j) { return c + ' ' + cnt[j] + ' 格' }).join('，') + '。' },
          { tag: '答', text: best + '色的格' + (ask === 'da' ? '最多' : '最少') + '，停在' + best + '色的可能性' + (ask === 'da' ? '最大' : '最小') + '。' }
        ],
        key: 'da:pie:' + labels.join('') + ':' + ask
      }
    }
    var cs = cols.map(function (c) { return [c, R(1, d === 'L1' ? 9 : 12)] })
    var v = cs.map(function (c) { return c[1] }).sort(function (a, b) { return a - b })
    if (ask === 'da' ? v[nc - 1] === v[nc - 2] : v[0] === v[1]) return null
    var thing = U.pick(['球', '卡片'])
    var pickC = cs.filter(function (c) { return c[1] === (ask === 'da' ? v[nc - 1] : v[0]) })[0][0]
    var q2 = '袋子里有 ' + bagTxt(cs, thing) + '，闭着眼睛任意摸一' + liang(thing) + '，摸到哪种颜色的' + thing + '可能性' + (ask === 'da' ? '最大' : '最小') + '？'
    return {
      topic: 'kenengxing', variant: 'da', stem: q2, answer: pickC + '色', unit: '', ansLabel: '答：', ansSuffix: '', ansFields: ['摸到'],
      solution: [
        { tag: '想一想', text: '哪种颜色的' + thing + '越多，摸到它的可能性越大；越少，可能性越小。' },
        { tag: '答', text: pickC + '色的' + thing + (ask === 'da' ? '最多' : '最少') + '（' + (ask === 'da' ? v[nc - 1] : v[0]) + ' ' + liang(thing) + '），摸到它的可能性' + (ask === 'da' ? '最大' : '最小') + '。' }
      ],
      key: 'da:bag:' + cs.map(function (c) { return c[0] + c[1] }).join(',') + ':' + ask
    }
  }

  /* ================= ③ 取几个有几种结果 ================= */
  function genJie(s) {
    var d = s.difficulty || 'L1'
    var A = U.pick([['红', '蓝', '喇叭'], ['苹果', '梨', ''], ['红', '青', '苹果'], ['红', '黄', '皮球'], ['朗诵', '唱歌', '签']])
    var a = R(2, d === 'L1' ? 5 : 8), b = R(1, d === 'L1' ? 4 : 6)
    var k = d === 'L1' ? R(2, 3) : d === 'L2' ? R(3, 4) : R(4, 6)
    if (a + b < k) return null
    var res = []
    for (var x = Math.min(a, k); x >= 0; x--) if (k - x <= b) res.push([x, k - x])
    if (res.length < 2) return null
    if (d === 'L3' && res.length === k + 1) return null /* 挑战档要碰到「不够」的情况 */
    var nm1 = A[2] === '签' ? '「' + A[0] + '」签' : A[2] ? A[0] + A[2] : A[0]
    var nm2 = A[2] === '签' ? '「' + A[1] + '」签' : A[2] ? A[1] + A[2] : A[1]
    var q = '盒子里有 ' + a + ' 个' + nm1 + '和 ' + b + ' 个' + nm2 + '，任意拿 ' + k + ' 个，会有几种不同的结果？（只看各是几个）'
    var sol = [
      { tag: '想一想', text: '按' + nm1 + '拿几个，从多到少一个一个列；' + nm1 + '最多 ' + a + ' 个、' + nm2 + '最多 ' + b + ' 个，不够的不算。' },
      { tag: '列一列', text: res.map(function (r) { return (r[0] ? r[0] + ' 个' + nm1 : '') + (r[0] && r[1] ? '、' : '') + (r[1] ? r[1] + ' 个' + nm2 : '') }).join('；') + '。' },
      { tag: '答', text: '一共 ' + res.length + ' 种。' }
    ]
    return { topic: 'kenengxing', variant: 'jie', stem: q, listRows: d === 'L1' ? 2 : 3, answer: res.length, unit: '种', ansLabel: '答：一共有', ansSuffix: '种。', solution: sol, key: 'jie:' + a + ':' + b + ':' + k }
  }

  var TOPIC = {
    id: 'kenengxing',
    no: '25',
    stage: 'L1B',
    name: '可能性',
    lesson: {
      v2: true,
      type: 'concept',
      think: { q: '袋子里有 3 只红袜子和 1 只蓝袜子，闭着眼睛拿，至少要拿几只，才能保证拿到一双颜色一样的？', a: '3 只。拿 2 只可能正好一红一蓝；再拿 1 只，不管什么颜色都能和前面的配成一双。' },
      title: '可能性 · 方法讲解',
      goal: '有的事一定会发生，有的可能发生，有的不可能发生。可能性有大有小：数量越多、区域越大，可能性越大。取几个会有几种结果，按顺序一个一个列。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '袋子里有 10 个红球、1 个黄球，闭着眼睛摸一个，一定是红球吗？',
            '不一定，可能摸到黄球，只是可能性很小。红球多，摸到红球的可能性大。'
          ]
        },
        {
          kind: 'know',
          heading: '先认识',
          cards: [
            { title: '一定', text: '袋子里全是红球，摸出来的一定是红球。' },
            { title: '可能', text: '袋子里有一部分红球，可能摸到红球，也可能摸到别的。' },
            { title: '不可能', text: '袋子里没有红球，不可能摸到红球。' }
          ]
        },
        {
          kind: 'move',
          name: '一定、可能、不可能',
          tip: '看要的那种在里面占多少：全都是——一定；有一些——可能；一个也没有——不可能。',
          steps: ['数一数要的那种有几个。', '和全部比：全部都是、有一部分、一个也没有。', '填一定、可能或不可能。'],
          pitfall: '只有 1 个黄球也是「可能」摸到，不是「不可能」。',
          variants: ['ding']
        },
        {
          kind: 'move',
          name: '可能性的大小',
          tip: '数量越多，可能性越大；转盘上占的格越多（区域越大），指针停在那儿的可能性越大。',
          steps: ['数每种颜色有几个（占几格）。', '最多的可能性最大，最少的可能性最小。', '一样多就一样大。'],
          pitfall: '转盘要数格数，不是看颜色写了几次在哪边。',
          figHTML: pieSVG(['红', '红', '黄', '红', '蓝', '红']),
          variants: ['da']
        },
        {
          kind: 'move',
          name: '取几个有几种结果',
          tip: '只看各是几个：按第一种拿几个从多到少列，每一行另一种补上，不够的不算。',
          steps: ['拿 3 个：红 3 个；红 2 个、蓝 1 个；红 1 个、蓝 2 个；蓝 3 个。', '看看蓝的够不够：蓝只有 1 个，后两行就不行。', '数剩下的行。'],
          pitfall: '只看颜色和个数，不管先拿哪个后拿哪个。',
          variants: ['jie']
        },
        {
          kind: 'pick',
          rows: [
            ['填一定、可能、不可能', '一定、可能、不可能', ['ding']],
            ['哪种可能性最大、最小', '可能性的大小', ['da']],
            ['任意拿几个，有几种结果', '取几个有几种结果', ['jie']]
          ]
        },
        { kind: 'chant', chant: '全是就是一定，没有就是不可能，有一些就是可能；多的可能大，少的可能小，拿几个就按顺序列。' }
      ]
    },
    variants: [
      { id: 'ding', setting: 'vKnDing', label: '一定、可能、不可能', idea: '全都是就一定，一个也没有就不可能，有一部分就可能（哪怕只有 1 个）。', gen: retry(genDing) },
      { id: 'da', setting: 'vKnDa', label: '可能性大小', idea: '数量越多、转盘上格子越多，可能性越大；越少越小。', gen: retry(genDa) },
      { id: 'jie', setting: 'vKnJie', label: '拿几个有几种结果', idea: '按第一种拿几个从多到少列，另一种补上，个数不够的不算。', gen: retry(genJie) }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '可能性练习'
    }
  }

  TOPIC._test = { pieSVG: pieSVG, FACT: FACT }
  root.SumSum.aoshu.topics.kenengxing = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
