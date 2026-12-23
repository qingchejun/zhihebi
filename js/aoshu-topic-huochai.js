/**
 * 知识点「15 火柴棒游戏」：用火柴棒摆连排图形，找「第一个整着摆、后面每个靠着添」的规律。
 * 变式：①连排三角形（2n+1）②连排正方形（3n+1）③分开摆比连排多用几根（n−1，2026-12-23 起默认出：视频第二招讲的就是它）。
 * 火柴列表由「顶点 + 线段」构造器生成，SVG 与答案同源：根数 = 线段数组长度，
 * 生成器里再用公式互验，两边对不上就丢弃——图和答案不可能脱节。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util

  /* 各难度档的图形个数上限 */
  var N_MAX = { L1: 6, L2: 9, L3: 15 }

  function nMax(s) {
    return N_MAX[s.difficulty] || N_MAX.L1
  }

  /*
   * 连排三角形（之字形带）：顶点交替在下、上两排，边长 26px。
   * 之字边 n+1 根 + 上下横边 n 根 = 2n+1 根。
   */
  function triangleSticks(n) {
    var pts = []
    for (var i = 0; i <= n + 1; i++) {
      pts.push(i % 2 === 0 ? [(i / 2) * 26, 30] : [((i - 1) / 2) * 26 + 13, 4])
    }
    var sticks = []
    for (var j = 0; j + 1 < pts.length; j++) sticks.push([pts[j], pts[j + 1]])
    for (var k = 0; k + 2 < pts.length; k++) sticks.push([pts[k], pts[k + 2]])
    return sticks
  }

  /* 连排正方形：竖边 n+1 根 + 上下横边 2n 根 = 3n+1 根 */
  function squareSticks(n) {
    var s = 24
    var sticks = []
    for (var i = 0; i <= n; i++) sticks.push([[i * s, 4], [i * s, 4 + s]])
    for (var j = 0; j < n; j++) {
      sticks.push([[j * s, 4], [j * s + s, 4]])
      sticks.push([[j * s, 4 + s], [j * s + s, 4 + s]])
    }
    return sticks
  }

  /* 把火柴列表画成 SVG：每根两端各缩短 3px，圆头，看起来像一根根火柴 */
  function sticksSVG(sticks, ellipsis) {
    var maxX = 0
    var maxY = 0
    sticks.forEach(function (e) {
      maxX = Math.max(maxX, e[0][0], e[1][0])
      maxY = Math.max(maxY, e[0][1], e[1][1])
    })
    var lines = sticks
      .map(function (e) {
        var dx = e[1][0] - e[0][0]
        var dy = e[1][1] - e[0][1]
        var len = Math.sqrt(dx * dx + dy * dy)
        var ux = (dx / len) * 3
        var uy = (dy / len) * 3
        return (
          '<line x1="' + (e[0][0] + ux).toFixed(1) + '" y1="' + (e[0][1] + uy).toFixed(1) +
          '" x2="' + (e[1][0] - ux).toFixed(1) + '" y2="' + (e[1][1] - uy).toFixed(1) +
          '" stroke="#000" stroke-width="2.4" stroke-linecap="round" />'
        )
      })
      .join('')
    return (
      '<svg width="' + (maxX + 8) + '" height="' + (maxY + 8) +
      '" viewBox="-4 -2 ' + (maxX + 8) + ' ' + (maxY + 8) + '" style="vertical-align:middle">' +
      lines + '</svg>' +
      (ellipsis ? '<span style="font-size:15px;letter-spacing:2px">……</span>' : '')
    )
  }

  var SHAPES = {
    tri: { name: '三角形', per: 3, add: 2, build: triangleSticks },
    squ: { name: '正方形', per: 4, add: 3, build: squareSticks }
  }

  /* 「第一个 per 根 + 后面每个 add 根」的连加算式文案；项多时收成省略式 */
  function sumText(shape, n, s, answer) {
    var terms = [String(shape.per)]
    if (n - 1 <= 4) {
      for (var i = 1; i < n; i++) terms.push(String(shape.add))
      return terms.join(' + ') + ' = ' + answer + '（根）。'
    }
    return (
      shape.per + ' + ' + shape.add + ' + ' + shape.add + ' + ……后面每个都添 ' + shape.add +
      ' 根，一共添 ' + (n - 1) + ' 次，= ' + answer + '（根）。'
    )
  }

  /* 验一验换一条路：分开摆的总数 − 共用的根数，两条路殊途同归 */
  function checkText(shape, n, answer) {
    var apart = shape.per * n
    return (
      '换个算法查一查：分开摆每个要 ' + shape.per + ' 根，' + n + ' 个一共 ' + apart +
      ' 根；连排有 ' + (n - 1) + ' 处相邻、各共用 1 根，' + apart + ' − ' + (n - 1) +
      ' = ' + (apart - (n - 1)) + '（根），两种算法对上了 ✓'
    )
  }

  function genShape(s, shapeId) {
    var shape = SHAPES[shapeId]
    var n = U.randInt(3, nMax(s)) // 2 个图形连排没什么可数的
    var sticks = shape.build(n)
    var answer = sticks.length
    /* 构造器与公式互验：对不上说明构造器有错，宁可不出题 */
    if (answer !== shape.per + shape.add * (n - 1)) return null
    var drawn = shape.build(Math.min(n, 4))
    var stem =
      '用火柴棒摆 ' + n + ' 个连在一起的' + shape.name +
      '（相邻的两个共用一根火柴），一共要用几根火柴？'
    return {
      topic: 'huochai',
      variant: shapeId,
      stem: stem,
      stemHTML:
        stem + '<div style="margin-top:1.5mm">' + sticksSVG(drawn, n > 4) +
        (n > 4 ? '<span style="font-size:12px;color:#666">（图只画了前 4 个）</span>' : '') + '</div>',
      answer: answer,
      unit: '根',
      ansLabel: '答：一共要用',
      ansSuffix: '根火柴。',
      solution: [
        { tag: '想一想', text: '第一个' + shape.name + '要 ' + shape.per + ' 根；再摆下一个时它靠着前一个，共用了一根，只要添 ' + shape.add + ' 根。后面每一个都是这样。' },
        { tag: '列算式', text: sumText(shape, n, s, answer) },
        { tag: '验一验', text: checkText(shape, n, answer) },
        { tag: '答', text: '一共要用 ' + answer + ' 根火柴。' }
      ],
      key: shapeId + ':' + n
    }
  }

  function genTriangle(s) {
    return genShape(s, 'tri')
  }

  function genSquare(s) {
    return genShape(s, 'squ')
  }

  /* 变式③：分开摆比连排多用几根（= 相邻处数 n−1） */
  function genCompare(s) {
    var shapeId = U.pick(['tri', 'squ'])
    var shape = SHAPES[shapeId]
    var n = U.randInt(3, Math.min(nMax(s), 9))
    var chained = shape.build(n).length
    var apart = shape.per * n
    var answer = apart - chained
    if (answer !== n - 1) return null
    var stem =
      '用火柴棒摆 ' + n + ' 个' + shape.name + '：一个一个分开摆，比连排着摆（相邻共用一根）要多用几根火柴？'
    return {
      topic: 'huochai',
      variant: 'compare',
      stem: stem,
      stemHTML: stem + '<div style="margin-top:1.5mm">' + sticksSVG(shape.build(Math.min(n, 4)), n > 4) + '</div>',
      answer: answer,
      unit: '根',
      ansLabel: '答：分开摆要多用',
      ansSuffix: '根火柴。',
      solution: [
        { tag: '第 1 步', text: '分开摆：每个 ' + shape.per + ' 根，' + n + ' 个一共 ' + apart + ' 根。' },
        { tag: '第 2 步', text: '连排着摆：第一个 ' + shape.per + ' 根，后面每个添 ' + shape.add + ' 根，' + sumText(shape, n, s, chained) },
        { tag: '第 3 步', text: apart + ' − ' + chained + ' = ' + answer + '（根）。' },
        { tag: '验一验', text: '每两个相邻的' + shape.name + '共用 1 根，' + n + ' 个连成一排正好有 ' + (n - 1) + ' 处相邻——省下的就是这 ' + (n - 1) + ' 根 ✓' },
        { tag: '答', text: '分开摆要多用 ' + answer + ' 根火柴。' }
      ],
      key: 'cmp:' + shapeId + ':' + n
    }
  }

  /* 讲解页的图：放大两倍；apart 把 n 个图形分开摆，每个隔 gap */
  function figSticks(sticks) {
    return sticksSVG(sticks, false).replace(/width="([\d.]+)" height="([\d.]+)"/, function (m, w, h) { return 'width="' + w * 2 + '" height="' + h * 2 + '"' })
  }
  function apart(build, n, gap) {
    var out = []
    for (var i = 0; i < n; i++) build(1).forEach(function (e) { out.push(e.map(function (p) { return [p[0] + i * gap, p[1]] })) })
    return out
  }

  var HUOCHAI = {
    id: 'huochai',
    no: '33',
    stage: 'L1',
    name: '火柴棒游戏',
    lesson: {
      v2: true,
      type: 'method',
      title: '火柴棒游戏 · 方法讲解',
      goal: '会算连着摆一排图形要几根火柴；知道挨着一处就共用一根，也就省下一根。',
      think: {
        q: '用 13 根火柴连着摆三角形（相邻的两个共用一根），正好用完，能摆几个？',
        a: '6 个。第一个用 3 根，还剩 13 − 3 = 10 根；后面每个添 2 根，10 = 2 + 2 + 2 + 2 + 2，再摆 5 个，一共 1 + 5 = 6 个。'
      },
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '小明用 3 根火柴摆了一个三角形，摆第二个，他又拿了 3 根。要这么多吗？',
            '不用！第二个靠着第一个，共用了一根，只要添 2 根。'
          ],
          figHTML: figSticks(triangleSticks(2))
        },
        {
          kind: 'move',
          name: '头一个整摆',
          tip: '第一个要整个摆出来，后面每一个都靠着前一个，少摆一根。',
          steps: [
            '4 个连着的三角形：第一个 3 根。',
            '后面 3 个，每个只添 2 根。',
            '列式：3 + 2 + 2 + 2 = 9 根。正方形也一样：第一个 4 根，后面每个添 3 根。'
          ],
          pitfall: '后面的个数要先减去第一个：摆 4 个，只添 3 次。',
          figHTML: figSticks(triangleSticks(4)) + '<div style="height:2mm"></div>' + figSticks(squareSticks(4)),
          variants: ['tri', 'squ']
        },
        {
          kind: 'move',
          name: '挨着省一根',
          tip: '问分开摆多用几根，不用两边都算：看有几处挨着，挨着一处就省一根。',
          steps: [
            '4 个三角形连成一排，有 3 处挨着。',
            '每处共用一根，省一根，一共省 3 根。',
            '所以分开摆要多用 3 根。验一验：分开 3 + 3 + 3 + 3 = 12 根，连着 9 根，12 − 9 = 3。'
          ],
          pitfall: '4 个图形只有 3 处挨着，处数比个数少 1。',
          figHTML: figSticks(apart(triangleSticks, 4, 34)) + '<div style="height:2mm"></div>' + figSticks(triangleSticks(4)),
          variants: ['compare']
        },
        {
          kind: 'pick',
          rows: [
            ['连着摆一排，问一共用几根', '头一个整摆', ['tri', 'squ']],
            ['问分开摆比连着摆多用几根', '挨着省一根', ['compare']]
          ]
        },
        { kind: 'chant', chant: '头一个整个摆，后面靠着添；共用那一根，就是省下的。' }
      ]
    },
    variants: [
      {
        id: 'tri',
        setting: 'vHcTriangle',
        label: '连排三角形',
        idea: '第一个三角形要 3 根，后面每个靠着前一个共用一根，只添 2 根 —— 先写 3，后面有几个就加几次 2。',
        gen: genTriangle
      },
      {
        id: 'squ',
        setting: 'vHcSquare',
        label: '连排正方形',
        idea: '第一个正方形要 4 根，后面每个靠着前一个共用一根，只添 3 根 —— 先写 4，后面有几个就加几次 3。',
        gen: genSquare
      },
      {
        id: 'compare',
        setting: 'vHcCompare',
        label: '分开摆多用几根',
        idea: '分开摆多用的，就是连排时省下的共用根：两个挨着就共用 1 根，相邻处正是图形个数减 1。',
        gen: genCompare
      }
    ],
    generate: function (s) {
      return U.generateFrom(HUOCHAI.variants, s)
    },
    titleFor: function (s) {
      return '火柴棒游戏练习'
    }
  }

  root.SumSum.aoshu.topics.huochai = HUOCHAI
  root.SumSum.aoshu.topicList.push(HUOCHAI)
})(typeof window !== 'undefined' ? window : globalThis)
