/**
 * 知识点「植树问题：四种种法」（二年级上 26，对照学而思秘籍 3 级第 14 讲例 1～6；拆题笔记 docs/l2/二上-26-植树四种种法.md）。
 * method 三招：先除求几段，再看两头（ke）；知道棵数，先变成段数，再乘求全长、再除求间隔（chang）；马路两边都种（liang）。
 * 一上「间隔问题」、一下「敲钟和植树」讲过「间隔比棵数少 1」，这里讲四种情况怎么分。
 * 独立自检 tools/check-aoshu-gen.js 的 checkZhishu2。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('zhishu2', v, o) }

  /* 种法 → 棵数 − 段数 */
  var DIFF = { dou: 1, bu: -1, yi: 0, quan: 0 }
  var WHY = {
    dou: ['两头都种', '每段前面跟一棵，最后还多一棵，棵数 = 段数 + 1'],
    bu: ['两头都不种', '树只种在段和段中间，棵数 = 段数 − 1'],
    yi: ['只种一头', '每段正好跟着一棵，棵数 = 段数'],
    quan: ['围成一圈', '头和尾接上了，每段正好跟着一棵，棵数 = 段数']
  }
  /* 场景：[全长怎么说, 做什么, 单位, 量词, 东西] */
  var CTX = {
    dou: [
      { p: '一条小路长 L 米', act: '在路的一边种树，从头到尾每隔 g 米种一棵，两头都种', c: '棵', t: '树', w: '种' },
      { p: '一条走廊长 L 米', act: '沿着一边摆花，每隔 g 米摆一盆，两头都摆', c: '盆', t: '花', w: '摆' },
      { p: '一段河堤长 L 米', act: '沿河堤插彩旗，每隔 g 米插一面，两头都插', c: '面', t: '旗', w: '插' },
      { p: '一条直道长 L 米', act: '在一边装路灯，每隔 g 米装一盏，两头都装', c: '盏', t: '灯', w: '装' }
    ],
    bu: [
      { p: '两栋楼相距 L 米', act: '在两栋楼中间种一排树，每隔 g 米种一棵，紧挨着楼的地方不种', c: '棵', t: '树', w: '种' },
      { p: '两根电线杆相距 L 米', act: '在它们中间插一排彩旗，每隔 g 米插一面，电线杆那里不插', c: '面', t: '旗', w: '插' },
      { p: '学校门口到公园门口的路长 L 米', act: '在路的一边装路灯，每隔 g 米装一盏，两个门口都不装', c: '盏', t: '灯', w: '装' }
    ],
    yi: [
      { p: '从家门口到大路边的小路长 L 米', act: '在小路的一边种树，每隔 g 米种一棵，家门口不种，大路边要种', c: '棵', t: '树', w: '种' },
      { p: '从楼房到围墙角长 L 米', act: '沿直线摆花，每隔 g 米摆一盆，紧挨楼房的一头不摆，另一头要摆', c: '盆', t: '花', w: '摆' }
    ],
    quan: [
      { p: '一个圆形水池一圈长 L 米', act: '沿着水池边种柳树，每隔 g 米种一棵', c: '棵', t: '树', w: '种' },
      { p: '圆形花坛一圈长 L 米', act: '沿花坛边摆花，每隔 g 米摆一盆', c: '盆', t: '花', w: '摆' },
      { p: '三角形草地一圈长 L 米', act: '沿着边插小旗，每隔 g 米插一面，三个角上都插了', c: '面', t: '旗', w: '插' }
    ]
  }
  /* 画：n 段；圆圈另画 */
  function drawLine(k, n, o) {
    o = o || {}
    var s = '', i
    if (k === 'quan') {
      for (i = 0; i < n; i++) { var a = Math.PI * 2 * i / n - Math.PI / 2; s += '<circle class="tr" cx="' + (34 + 26 * Math.cos(a)).toFixed(1) + '" cy="' + (34 + 26 * Math.sin(a)).toFixed(1) + '" r="4" fill="#000"/>' }
      return U.svgBox(120, 68, 'fig-e2', 1.05, '<circle cx="34" cy="34" r="26" fill="none" stroke="#000" stroke-width="1.4"/>' + s + '<text x="68" y="38" font-size="11">' + n + ' 段，' + n + ' ' + (o.c || '棵') + '</text>')
    }
    var g = Math.min(26, 230 / n), W = n * g
    for (i = 0; i <= n; i++) {
      var x = 10 + i * g, has = !(i === 0 && (k === 'bu' || k === 'yi') || i === n && k === 'bu')
      s += has ? '<path d="M' + x + ' 26V14" stroke="#000" stroke-width="1.6"/><circle class="tr" cx="' + x + '" cy="10" r="5" fill="#000"/>' : '<rect x="' + (x - 5) + '" y="12" width="10" height="14" fill="#fff" stroke="#000" stroke-width="1.2"/>'
    }
    return U.svgBox(W + 20, 30, 'fig-e1', 1.15, '<path d="M10 26H' + (10 + W) + '" stroke="#000" stroke-width="1.6"/>' + s)
  }
  function pickK(d) { return U.pick(d === 'L1' ? ['dou', 'dou', 'bu', 'quan'] : ['dou', 'bu', 'yi', 'quan']) }
  function size(d) { var g = R(2, d === 'L1' ? 5 : d === 'L2' ? 9 : 10), n = R(3, d === 'L1' ? 6 : 9); return [g, n] }
  function fill(c, L, g) { return c.p.replace('L', L) + '，' + c.act.replace('g', g) + '。' }
  function pm(k, n) { return DIFF[k] ? n + (DIFF[k] > 0 ? ' + 1' : ' − 1') + ' = ' + (n + DIFF[k]) : null }

  function genKe(s) {
    var d = s.difficulty, k = pickK(d), z = size(d), g = z[0], n = z[1], c = U.pick(CTX[k]), a = n + DIFF[k]
    if (d === 'L3' && U.rand() < 0.4) { /* 倒着比：多一头 / 少一头差几 */
      var k2 = U.pick(['bu', 'quan', 'yi'])
      return mk('ke', {
        theme: 'gai', stem: '一条小路长 ' + g * n + ' 米，每隔 ' + g + ' 米种一棵树。两头都种，比' + (k2 === 'bu' ? '两头都不种' : k2 === 'yi' ? '只种一头' : '把同样长的路围成一圈再种') + '多几棵？', ans: 1 - DIFF[k2], unit: '棵', label: '多', suffix: '棵。',
        sol: [['第 1 步', g * n + ' ÷ ' + g + ' = ' + n + '（段）。'], ['第 2 步', '两头都种：' + pm('dou', n) + '（棵）；' + WHY[k2][0] + '：' + (pm(k2, n) || '和段数一样，' + n) + '（棵）。'], ['第 3 步', (n + 1) + ' − ' + (n + DIFF[k2]) + ' = ' + (1 - DIFF[k2]) + '（棵）。']], key: 'gai:' + g + ',' + n + ',' + k2
      })
    }
    return mk('ke', {
      theme: k, stem: fill(c, g * n, g) + '一共要' + c.w + '几' + c.c + c.t + '？', ans: a, unit: c.c, label: '要' + c.w, suffix: c.c + '。',
      sol: [['第 1 步', '先求有几段：' + g * n + ' ÷ ' + g + ' = ' + n + '（段）。'], ['第 2 步', '再看两头：' + WHY[k][0] + '，' + WHY[k][1].replace(/棵/g, c.c).replace('树', c.t) + '。'], ['第 3 步', (pm(k, n) || '就是 ' + n) + '（' + c.c + '）。']], dia: drawLine(k, n, c), key: k + ':' + g + ',' + n + ',' + CTX[k].indexOf(c)
    })
  }

  function genChang(s) {
    var d = s.difficulty, k = pickK(d), z = size(d), g = z[0], n = z[1], a = n + DIFF[k], ju = U.rand() < (d === 'L1' ? 0.3 : 0.5), i = R(0, CTX[k].length - 1), c = CTX[k][i]
    if (a < 3) return null
    var how = { dou: '两头都' + c.w + '了', bu: '两头都没' + c.w, yi: '只有一头' + c.w + '了', quan: '' }[k], place = { dou: '一条小路的一边', bu: '两栋楼中间的直路上', yi: '从家门口到大路边的小路上', quan: '圆形水池边一圈' }[k]
    var back = { dou: a + ' − 1 = ' + n, bu: a + ' + 1 = ' + n, yi: '', quan: '' }[k], st1 = ['第 1 步', '先把几' + c.c + '变成几段：' + WHY[k][0] + '，' + (back ? back + '（段）' : '段数和' + c.c + '数一样，' + n + ' 段') + '。']
    var pre = place + '，' + (how ? how + '，' : '')
    if (ju) return mk('chang', {
      theme: 'ju' + k, stem: pre + '一共' + c.w + '了 ' + a + ' ' + c.c + c.t + '，相邻两' + c.c + '的距离都一样。' + (k === 'quan' ? '水池一圈' : k === 'bu' ? '两栋楼相距' : '这条路') + (k === 'bu' ? ' ' : '长 ') + g * n + ' 米，相邻两' + c.c + '相距几米？', ans: g, unit: '米', label: '相距', suffix: '米。',
      sol: [st1, ['第 2 步', g * n + ' 米平均分成 ' + n + ' 段：' + g * n + ' ÷ ' + n + ' = ' + g + '（米）。'], ['小心陷阱', '要用段数去除，不是用' + c.c + '数。']].slice(0, back ? 3 : 2), dia: drawLine(k, n, c), key: 'ju:' + k + ':' + g + ',' + n + ',' + c.t
    })
    return mk('chang', {
      theme: 'chang' + k, stem: pre + '一共' + c.w + '了 ' + a + ' ' + c.c + c.t + '，相邻两' + c.c + '相距 ' + g + ' 米。' + (k === 'quan' ? '水池一圈长几米？' : k === 'bu' ? '两栋楼相距几米？（离楼最近的一' + c.c + '到楼也是 ' + g + ' 米）' : '这条路长几米？' + (k === 'yi' ? '（第一' + c.c + '到家门口也是 ' + g + ' 米）' : '')), ans: g * n, unit: '米', label: k === 'bu' ? '相距' : '长', suffix: '米。',
      sol: [st1, ['第 2 步', '每段 ' + g + ' 米，' + n + ' 段：' + g + ' × ' + n + ' = ' + g * n + '（米）。'], back ? ['小心陷阱', '不能直接用 ' + g + ' × ' + a + '。'] : ['验一验', g * n + ' ÷ ' + g + ' = ' + n + '（段）。']], dia: drawLine(k, n, c), key: 'chang:' + k + ':' + g + ',' + n + ',' + c.t
    })
  }

  function genLiang(s) {
    var d = s.difficulty, k = d === 'L1' ? 'dou' : U.pick(['dou', 'dou', 'bu']), z = size(d), g = z[0], n = z[1], one = n + DIFF[k], t = U.pick([['种', '棵', '树'], ['装', '盏', '路灯'], ['插', '面', '彩旗']]), form = d === 'L1' ? 'ke' : U.pick(['ke', 'chang', 'ju'])
    if (one < 3) return null
    var hd = k === 'dou' ? '两头都' + t[0] : '两头都不' + t[0], dia = drawLine(k, n, { c: t[1] })
    if (form === 'ke') return mk('liang', {
      theme: 'ke' + k, stem: '一条马路长 ' + g * n + ' 米，在马路两边都' + t[0] + t[2] + '，每隔 ' + g + ' 米' + t[0] + '一' + t[1] + '，' + hd + '。一共要' + t[0] + '几' + t[1] + '？', ans: one * 2, unit: t[1], label: '一共要' + t[0], suffix: t[1] + '。',
      sol: [['第 1 步', '先只看一边：' + g * n + ' ÷ ' + g + ' = ' + n + '（段）。'], ['第 2 步', hd + '，一边是 ' + pm(k, n) + '（' + t[1] + '）。'], ['第 3 步', '两边都有：' + (one > 9 ? one + ' + ' + one : one + ' × 2') + ' = ' + one * 2 + '（' + t[1] + '）。'], ['小心陷阱', '先算好一边，再算两边，别先把路加长。']], dia: dia, key: 'ke:' + [k, g, n, t[2]].join()
    })
    var s0 = '一条马路两边都' + t[0] + '了' + t[2] + '，' + hd.replace('不', '没') + '，一共 ' + one * 2 + ' ' + t[1] + '。', s1 = [['第 1 步', '先求一边：' + one * 2 + ' ÷ 2 = ' + one + '（' + t[1] + '）。'], ['第 2 步', hd.replace('不', '没') + '，段数是 ' + (k === 'dou' ? one + ' − 1' : one + ' + 1') + ' = ' + n + '（段）。']]
    if (form === 'chang') return mk('liang', {
      theme: 'chang' + k, stem: s0 + '每边相邻两' + t[1] + '相距 ' + g + ' 米' + (k === 'bu' ? '，路口到最近的一' + t[1] + '也是 ' + g + ' 米' : '') + '。马路长几米？', ans: g * n, unit: '米', label: '长', suffix: '米。',
      sol: s1.concat([['第 3 步', g + ' × ' + n + ' = ' + g * n + '（米）。']]), dia: dia, key: 'chang:' + [k, g, n, t[2]].join()
    })
    return mk('liang', {
      theme: 'ju' + k, stem: s0 + '马路长 ' + g * n + ' 米，每隔几米' + t[0] + '一' + t[1] + '？', ans: g, unit: '米', label: '每隔', suffix: '米' + t[0] + '一' + t[1] + '。',
      sol: s1.concat([['第 3 步', g * n + ' ÷ ' + n + ' = ' + g + '（米）。']]), dia: dia, key: 'ju:' + [k, g, n, t[2]].join()
    })
  }

  function four() {
    var s = ''
    ;[['dou', '两头都种 +1'], ['bu', '都不种 −1'], ['yi', '种一头 一样']].forEach(function (r, i) {
      var y = 20 + i * 24
      s += '<path d="M6 ' + y + 'H86" stroke="#000" stroke-width="1.4"/>'
      for (var j = 0; j <= 4; j++) { if (j === 0 && r[0] !== 'dou' || j === 4 && r[0] === 'bu') s += '<path d="M' + (6 + j * 20) + ' ' + (y - 5) + 'v10" stroke="#000" stroke-width="1.4"/>'; else s += '<circle cx="' + (6 + j * 20) + '" cy="' + (y - 5) + '" r="4.5" fill="#000"/>' }
      s += '<text x="96" y="' + (y + 1) + '" font-size="11">' + r[1] + '</text>'
    })
    s += '<circle cx="46" cy="96" r="14" fill="none" stroke="#000" stroke-width="1.4"/>'
    for (var j = 0; j < 4; j++) s += '<circle cx="' + (46 + [0, 14, 0, -14][j]) + '" cy="' + (96 + [-14, 0, 14, 0][j]) + '" r="4.5" fill="#000"/>'
    return U.svgBox(166, 116, 'fig-e3', 1.1, s + '<text x="96" y="100" font-size="11">围一圈 一样</text>')
  }

  var TOPIC = {
    id: 'zhishu2',
    no: '26',
    stage: 'L2A',
    name: '植树问题：四种种法',
    lesson: {
      v2: true,
      type: 'method',
      title: '植树问题：四种种法 · 方法讲解',
      goal: '会先除求出有几段，再看两头种不种，算出棵数；知道棵数，也会倒着求全长和间隔。',
      think: {
        q: '圆形水池一圈长 40 米，每隔 5 米种一棵柳树，每两棵柳树中间再放 2 盆花。一共放几盆花？',
        a: '16 盆。40 ÷ 5 = 8（段），围成一圈，8 棵树有 8 段，每段放 2 盆，2 × 8 = 16（盆）。'
      },
      sections: [
        {
          kind: 'hook',
          paras: ['一条小路长 20 米，每隔 5 米种一棵树，要种几棵？小明马上说：20 ÷ 5 = 4 棵。', '对不对呢？20 ÷ 5 = 4，算出来的是 4 段路，不是 4 棵树。要看两头种不种。']
        },
        {
          kind: 'move',
          name: '先求几段，再看两头',
          tip: '除出来的是段数，两头决定加 1 还是减 1。',
          steps: ['全长 ÷ 间隔 = 段数。', '两头都种，加 1；两头都不种，减 1。', '只种一头、围成一圈，和段数一样多。'],
          pitfall: '题里没说「两头都种」几个字时，看看两头是什么：是楼、是门，就不种。',
          figHTML: four(),
          variants: ['ke']
        },
        {
          kind: 'move',
          name: '知道棵数，先变成段数',
          tip: '求全长、求间隔，用的都是段数。',
          steps: ['倒过来想：两头都种，段数 = 棵数 − 1；都不种，段数 = 棵数 + 1。', '求全长：间隔 × 段数。', '求间隔：全长 ÷ 段数。'],
          pitfall: '别拿棵数直接乘、直接除。',
          variants: ['chang']
        },
        {
          kind: 'move',
          name: '两边都种，先算一边',
          tip: '把一边算清楚，另一边一模一样。',
          steps: ['求一共几棵：先求一边几棵，再 × 2。', '知道一共几棵：先 ÷ 2，求出一边。', '再用前面两招。'],
          pitfall: '加 1 要在一边里加，每一边都要加。',
          variants: ['liang']
        },
        {
          kind: 'pick',
          rows: [
            ['知道全长和间隔，求几棵', '先求几段，再看两头', ['ke']],
            ['知道几棵，求全长或间隔', '知道棵数，先变成段数', ['chang']],
            ['马路两边都种', '两边都种，先算一边', ['liang']]
          ]
        },
        { kind: 'chant', chant: '全长除以间隔长，除出来的是段数；两头都种加上一，都不种就减去一；一头一圈正相等。' }
      ]
    },
    variants: [
      { id: 'ke', setting: 'vZs2Ke', label: '种几棵', idea: '全长除以间隔求出有几段，再看两头种不种：都种加 1，都不种减 1，一头或一圈不变。', lessonOk: function (q) { return q.theme !== 'gai' }, gen: U.retry(genKe) },
      { id: 'chang', setting: 'vZs2Chang', label: '求全长、求间隔', idea: '先把棵数变成段数，再用间隔乘段数求全长，或者用全长除以段数求间隔。', gen: U.retry(genChang) },
      { id: 'liang', setting: 'vZs2Liang', label: '马路两边都种', idea: '先只看马路的一边，算出一边几棵，再乘 2；倒过来就先除以 2 求出一边。', gen: U.retry(genLiang) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '植树问题练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  TOPIC._test = { DIFF: DIFF, drawLine: drawLine }
  root.SumSum.aoshu.topics.zhishu2 = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
