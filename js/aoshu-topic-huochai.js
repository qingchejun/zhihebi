/**
 * 知识点「火柴棒游戏」：用火柴棒摆连排图形。method，两招：
 *   第一招 头一个整摆：第一个整着摆、后面每个靠着添。tri 连排三角形（2n+1）、squ 连排正方形（3n+1）。
 *   第二招 挨着省一根：看有几处挨着。compare 分开摆比连排多用几根（n−1，2026-12-23 起默认出：视频第二招讲的就是它）。
 *
 * 每个题型有几种问法（2026-12-23 补题量，都用同一招；2026-12-24 重做的视频都讲了）：
 *   all 一共几根            key tri:n / squ:n / cmp:形状:n
 *   jie 已经摆好几个，接着再摆几个还要添几根     key 形状:jie:已有:再摆
 *   dao 几根正好用完，能摆几个   key 形状:dao:n
 *   cha 有几根，摆 n 个还差几根  key 形状:cha:n:差几根
 *   zui 有几根，最多摆几个（用不完）  key 形状:zui:n:剩几根
 *   sheng 连着摆省了几根，倒推一排几个   key cmp:sheng:形状:n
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
    /* 省略号画在图里：svg 是整行显示的，写在外面会掉到下一行 */
    var w = maxX + 8 + (ellipsis ? 26 : 0), h = maxY + 8
    for (var i = 0; ellipsis && i < 3; i++) lines += '<circle cx="' + (maxX + 10 + i * 7) + '" cy="' + (maxY / 2 + 2) + '" r="1.5" />'
    return (
      '<svg width="' + (w * 1.4).toFixed(1) + '" height="' + (h * 1.4).toFixed(1) +
      '" viewBox="-4 -2 ' + w + ' ' + h + '" style="vertical-align:middle">' + lines + '</svg>'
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
      theme: 'all',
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

  /* 题干下面的示意图：最多画 4 个，画不完的带省略号 */
  function rowFig(shape, n, more) {
    var k = Math.min(n, 4)
    return '<div style="margin-top:1.5mm">' + sticksSVG(shape.build(k), more || n > k) + '</div>'
  }
  /* 一个一个往上添，数到 n 个：3、5、7…… */
  function upTo(shape, n) {
    var out = []
    for (var i = 1; i <= n; i++) out.push(shape.build(i).length)
    return out.join('、')
  }
  function times(x, n) { var a = []; for (var i = 0; i < n; i++) a.push(x); return a.join(' + ') }
  function mk(v, form, stem, fig, ans, unit, label, suffix, sol, key) {
    return {
      topic: 'huochai', variant: v, theme: form, stem: stem, stemHTML: stem + (fig || ''),
      answer: ans, unit: unit, ansLabel: '答：' + label, ansSuffix: suffix,
      solution: sol.concat([{ tag: '答', text: label + ' ' + ans + ' ' + suffix }]), key: key
    }
  }
  var SHARE = '（相邻的两个共用一根火柴）'

  /* 已经连着摆好 a 个，接着再摆 m 个，还要添几根：都是「后面的」，每个只添 add 根 */
  function genJie(s, id) {
    var sh = SHAPES[id], top = { L1: 4, L2: 6, L3: 9 }[s.difficulty] || 4
    var a = U.randInt(2, 4), m = U.randInt(2, top)
    var ans = sh.build(a + m).length - sh.build(a).length
    return mk(id, 'jie',
      U.pick(U.NAMES) + '已经连着摆好了 ' + a + ' 个' + sh.name + '（如图），接着再摆 ' + m + ' 个' + SHARE + '，还要添几根火柴？',
      rowFig(sh, a), ans, '根', '还要添', '根火柴。', [
        { tag: '想一想', text: '头一个早就摆好了，新摆的每一个都靠着前一个，每个只添 ' + sh.add + ' 根。' },
        { tag: '列算式', text: times(sh.add, m) + ' = ' + ans + '（根）。' },
        { tag: '小心陷阱', text: '新摆的第一个也靠着前面那一个，也是添 ' + sh.add + ' 根，不是 ' + sh.per + ' 根。' }
      ], id + ':jie:' + a + ':' + m)
  }
  /* 倒过来：几根正好用完，能摆几个 */
  function genDao(s, id) {
    var sh = SHAPES[id], n = U.randInt(3, Math.min(nMax(s), 12)), all = sh.build(n).length
    return mk(id, 'dao',
      '用 ' + all + ' 根火柴连着摆' + sh.name + SHARE + '，正好用完，能摆几个？',
      rowFig(sh, 2, true), n, '个', '能摆', '个' + sh.name + '。', [
        { tag: '想一想', text: '头一个用 ' + sh.per + ' 根，还剩 ' + all + ' − ' + sh.per + ' = ' + (all - sh.per) + '（根）；后面每 ' + sh.add + ' 根摆一个。' },
        { tag: '数一数', text: '一个一个往上摆，火柴用了 ' + upTo(sh, n) + ' 根，数一数正好摆了 ' + n + ' 个。' },
        { tag: '小心陷阱', text: '剩下的 ' + (all - sh.per) + ' 根摆了 ' + (n - 1) + ' 个，别忘了加上头一个：1 + ' + (n - 1) + ' = ' + n + '（个）。' }
      ], id + ':dao:' + n)
  }
  /* 有 have 根，想摆 n 个，还差几根（差的不到一个图形，或者差两三个） */
  function genCha(s, id) {
    var sh = SHAPES[id], n = U.randInt(4, nMax(s)), all = sh.build(n).length, lack = U.randInt(2, 6), have = all - lack
    if (have < sh.per) return null
    return mk(id, 'cha',
      U.pick(U.NAMES) + '有 ' + have + ' 根火柴，想连着摆 ' + n + ' 个' + sh.name + SHARE + '，还差几根？',
      rowFig(sh, 2, true), lack, '根', '还差', '根火柴。', [
        { tag: '想一想', text: '先算摆 ' + n + ' 个一共要几根：头一个 ' + sh.per + ' 根，后面 ' + (n - 1) + ' 个每个添 ' + sh.add + ' 根。' },
        { tag: '列算式', text: sumText(sh, n, s, all) + all + ' − ' + have + ' = ' + lack + '（根）。' },
        { tag: '验一验', text: have + ' + ' + lack + ' = ' + all + ' ✓' }
      ], id + ':cha:' + n + ':' + lack)
  }
  /* 有几根火柴，最多连着摆几个：剩下的不够再摆一个 */
  function genZui(s, id) {
    var sh = SHAPES[id], n = U.randInt(4, Math.min(nMax(s), 12)), left = U.randInt(1, sh.add - 1), all = sh.build(n).length + left
    return mk(id, 'zui',
      U.pick(U.NAMES) + '有 ' + all + ' 根火柴，连着摆' + sh.name + SHARE + '，最多能摆几个？',
      rowFig(sh, 2, true), n, '个', '最多能摆', '个' + sh.name + '。', [
        { tag: '想一想', text: '头一个用 ' + sh.per + ' 根，后面每个添 ' + sh.add + ' 根，一个一个往上摆，摆到不够为止。' },
        { tag: '数一数', text: '火柴用了 ' + upTo(sh, n) + ' 根，摆了 ' + n + ' 个，还剩 ' + all + ' − ' + (all - left) + ' = ' + left + '（根）。' },
        { tag: '小心陷阱', text: '再摆一个还要 ' + sh.add + ' 根，只剩 ' + left + ' 根，不够了。' }
      ], id + ':zui:' + n + ':' + left)
  }

  /* 各档出哪几种问法（写两遍的多出一些） */
  var FORMS = {
    L1: [genShape, genShape, genJie, genDao, genCha],
    L2: [genShape, genShape, genJie, genDao, genCha, genZui],
    L3: [genShape, genJie, genDao, genCha, genZui]
  }
  function genOf(id) {
    return function (s) {
      for (var i = 0; i < 100; i++) { var q = U.pick(FORMS[s.difficulty] || FORMS.L1)(s, id); if (q) return q }
      return null
    }
  }
  function isAll(q) { return q.theme === 'all' } // 讲解页的例题只用最基本的问法，和视频一致

  /* 变式③：分开摆比连排多用几根（= 相邻处数 n−1） */
  /* 倒过来：连着摆省了几根，一排有几个 */
  function genSheng(s) {
    var id = U.pick(['tri', 'squ']), sh = SHAPES[id], n = U.randInt(4, Math.min(nMax(s) + 2, 15)), k = sh.per * n - sh.build(n).length
    return mk('compare', 'sheng',
      '把几个' + sh.name + '连着摆成一排' + SHARE + '，比一个一个分开摆省了 ' + k + ' 根火柴。这一排有几个' + sh.name + '？',
      rowFig(sh, 2, true), n, '个', '这一排有', '个' + sh.name + '。', [
        { tag: '想一想', text: '挨着一处就省一根，省了 ' + k + ' 根，就有 ' + k + ' 处挨着。' },
        { tag: '列算式', text: '挨着的处数比个数少 1，所以个数是 ' + k + ' + 1 = ' + n + '（个）。' },
        { tag: '验一验', text: n + ' 个连成一排，中间正好有 ' + k + ' 处挨着 ✓' }
      ], 'cmp:sheng:' + id + ':' + n)
  }

  function genCompare(s) {
    if (U.rand() < 0.4) return genSheng(s)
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
      theme: 'all',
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
    return sticksSVG(sticks, false).replace(/width="([\d.]+)" height="([\d.]+)"/, function (m, w, h) { return 'width="' + w * 1.43 + '" height="' + h * 1.43 + '"' })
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
        q: '先摆 1 个正方形，后面接着连摆 4 个三角形（相邻的两个都共用一根），一共要用几根火柴？',
        a: '12 根。头一个是正方形，整个摆 4 根；后面 4 个三角形都靠着前一个，每个只添 2 根：4 + 2 + 2 + 2 + 2 = 12。'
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
          pitfall: '后面的个数要先减去第一个：摆 4 个，只添 3 次。倒过来问能摆几个，别忘了把头一个加回来。',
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
          pitfall: '4 个图形只有 3 处挨着，处数比个数少 1。知道省了 3 根，倒过来就是 4 个。',
          figHTML: figSticks(apart(triangleSticks, 4, 34)) + '<div style="height:2mm"></div>' + figSticks(triangleSticks(4)),
          variants: ['compare']
        },
        {
          kind: 'pick',
          rows: [
            ['连着摆一排，问一共几根、还差几根、能摆几个', '头一个整摆', ['tri', 'squ']],
            ['分开摆和连着摆比，多几根、省几根', '挨着省一根', ['compare']]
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
        gen: genOf('tri'),
        lessonOk: isAll
      },
      {
        id: 'squ',
        setting: 'vHcSquare',
        label: '连排正方形',
        idea: '第一个正方形要 4 根，后面每个靠着前一个共用一根，只添 3 根 —— 先写 4，后面有几个就加几次 3。',
        gen: genOf('squ'),
        lessonOk: isAll
      },
      {
        id: 'compare',
        setting: 'vHcCompare',
        label: '分开摆多用几根',
        idea: '分开摆多用的，就是连排时省下的共用根：两个挨着就共用 1 根，相邻处正是图形个数减 1。',
        gen: genCompare,
        lessonOk: isAll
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
