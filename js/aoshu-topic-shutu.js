/**
 * 知识点「B19 图形计数：线段、三角形和长方形」（L1 补充，对照学而思 1 级第 11 讲好方法 1～4，拆题笔记 docs/xes-1ji/11-平面图形计数初步.md）。
 * 课的类型：method。第一招「做标记、按顺序」（数拼图里各种图形有几个）；第二招「打枪法」（数线段：B12 数角用过）；
 * 第三招「编号、按块数分类」（数三角形、长方形：一块的、两块的、三块的……）。
 * 变式：①拼图里各有几个 ②数线段 ③数三角形（一个顶点连到底边）④数长方形（一长条，挑战有一段拐上去）。
 * 答案用程序枚举（所有端点对 / 所有块的连续组合）算，和孩子的招分开；图都是黑白内联 SVG。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var LET = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']
  var SW = 1.8

  function f2(x) { return Math.round(x * 100) / 100 }
  function txt(x, y, s, size, extra) {
    return '<text x="' + f2(x) + '" y="' + f2(y) + '" font-size="' + (size || 12) + '" text-anchor="middle"' + (extra || '') + '>' + s + '</text>'
  }
  function line(a, b, w, extra) {
    return '<line x1="' + f2(a[0]) + '" y1="' + f2(a[1]) + '" x2="' + f2(b[0]) + '" y2="' + f2(b[1]) + '" stroke="#000" stroke-width="' + (w || SW) + '" stroke-linecap="round"' + (extra || '') + '/>'
  }
  function svgOpen(w, h, cls, k) {
    k = k || 1.6
    return '<svg' + (cls ? ' class="' + cls + '"' : '') + ' viewBox="0 0 ' + f2(w) + ' ' + f2(h) + '" width="' + f2(w * k) + '" height="' + f2(h * k) + '">'
  }
  function tri(n) { return n * (n + 1) / 2 }
  /* 打枪法的算式：k 个点 → (k-1) + (k-2) + … + 1 */
  function gunSum(k) {
    var p = []
    for (var m = k - 1; m >= 1; m--) p.push(m)
    return p.join(' + ') + ' = ' + tri(k - 1)
  }

  /* ---------------- 变式①：拼图里各有几个 ---------------- */

  /*
   * 一列小火车：车厢是长方形或正方形，每节 2 个轮子（圆），有的车厢顶上有三角形屋顶，
   * 火车头上有烟囱（小长方形），车尾插一面旗（平行四边形）。各种图形互不重叠，数的就是块数。
   */
  var KIND = { sq: '正方形', rect: '长方形', tri: '三角形', circ: '圆', para: '平行四边形' }
  function trainSpec(d) {
    var n = d === 'L1' ? U.randInt(2, 3) : d === 'L2' ? 3 : U.randInt(3, 4)
    var cars = []
    for (var i = 0; i < n; i++) cars.push({ shape: U.pick(['sq', 'rect']), roof: d !== 'L1' && U.rand() < 0.5, wheels: 2 })
    var chimney = d !== 'L1' || U.rand() < 0.5
    var flag = d === 'L3' || (d === 'L2' && U.rand() < 0.5)
    /* 挑战：火车头窗户（正方形，画在车厢里面，也要数） */
    var win = d === 'L3' ? U.randInt(1, 2) : 0
    return { cars: cars, chimney: chimney, flag: flag, win: win }
  }
  function trainCount(T) {
    var c = { sq: 0, rect: 0, tri: 0, circ: 0, para: 0 }
    T.cars.forEach(function (car) { c[car.shape]++; if (car.roof) c.tri++; c.circ += car.wheels })
    if (T.chimney) c.rect++
    if (T.flag) c.para++
    c.sq += T.win
    return c
  }
  function trainSVG(T, k) {
    var x = 8, base = 70, p = []
    var CW = { sq: 34, rect: 48 }
    T.cars.forEach(function (car, i) {
      var w = CW[car.shape], h = car.shape === 'sq' ? 34 : 26
      var top = base - h
      p.push('<rect class="s-' + car.shape + '" x="' + x + '" y="' + top + '" width="' + w + '" height="' + h + '" fill="none" stroke="#000" stroke-width="' + SW + '"/>')
      if (i === 0 && T.win) {
        for (var j = 0; j < T.win; j++) p.push('<rect class="s-sq" x="' + (x + 5 + j * 12) + '" y="' + (top + 5) + '" width="9" height="9" fill="none" stroke="#000" stroke-width="1.4"/>')
      }
      if (car.roof) p.push('<polygon class="s-tri" points="' + (x + 2) + ',' + (top - 2) + ' ' + (x + w - 2) + ',' + (top - 2) + ' ' + (x + w / 2) + ',' + (top - 18) + '" fill="none" stroke="#000" stroke-width="' + SW + '" stroke-linejoin="round"/>')
      if (i === 0 && T.chimney && !car.roof) p.push('<rect class="s-rect" x="' + (x + w - 12) + '" y="' + (top - 16) + '" width="7" height="14" fill="none" stroke="#000" stroke-width="' + SW + '"/>')
      if (i === 0 && T.chimney && car.roof) p.push('<rect class="s-rect" x="' + (x + w - 9) + '" y="' + (top - 26) + '" width="6" height="12" fill="none" stroke="#000" stroke-width="' + SW + '"/>')
      for (var k2 = 0; k2 < car.wheels; k2++) p.push('<circle class="s-circ" cx="' + f2(x + w * (k2 === 0 ? 0.27 : 0.73)) + '" cy="' + (base + 7) + '" r="5" fill="none" stroke="#000" stroke-width="' + SW + '"/>')
      x += w
      if (i < T.cars.length - 1) { p.push(line([x, base - 8], [x + 6, base - 8], 1.4)); x += 6 }
    })
    if (T.flag) {
      p.push(line([x + 2, base], [x + 2, base - 40], 1.4))
      p.push('<polygon class="s-para" points="' + (x + 2) + ',' + (base - 40) + ' ' + (x + 18) + ',' + (base - 40) + ' ' + (x + 24) + ',' + (base - 30) + ' ' + (x + 8) + ',' + (base - 30) + '" fill="none" stroke="#000" stroke-width="' + SW + '" stroke-linejoin="round"/>')
      x += 26
    }
    var W = x + 8, H = base + 16
    return svgOpen(W, H, 'fig-big fig-mid', k || 1.7) + p.join('') + '</svg>'
  }

  function genPin(s) {
    var d = s.difficulty || 'L1'
    var T = trainSpec(d)
    var c = trainCount(T)
    var kinds = ['sq', 'rect', 'tri', 'circ', 'para'].filter(function (k) { return c[k] > 0 })
    if (kinds.length < (d === 'L1' ? 3 : 4)) return null
    if (d === 'L1' && kinds.length > 3) return null
    var ans = kinds.map(function (k) { return KIND[k] + ' ' + c[k] + ' 个' }).join('；')
    var stem = '数一数，下面的小火车是由哪些图形拼成的？各有几个？'
    return {
      topic: 'shutu',
      variant: 'pin',
      stem: stem,
      stemHTML: stem + '<div>' + trainSVG(T) + '</div>',
      answer: ans,
      unit: '',
      ansLabel: '答：',
      ansSuffix: '',
      ansFields: kinds.map(function (k) { return KIND[k] }),
      solution: [
        { tag: '想一想', text: '一种一种地数：从左往右、从上往下，数过的做个记号（打个勾），不重复、不漏掉。' },
        { tag: '数一数', text: ans + '。' },
        { tag: '小心陷阱', text: d === 'L3' ? '车厢里面的小窗户也是正方形，别漏数；正方形和长方形要分开数。' : '正方形四条边一样长，长方形一边长一边短，要分开数。' },
        { tag: '答', text: ans + '。' }
      ],
      key: 'pin:' + d + ':' + T.cars.map(function (c2) { return c2.shape + (c2.roof ? 'R' : '') }).join(',') + ':' + (T.chimney ? 1 : 0) + (T.flag ? 1 : 0) + T.win
    }
  }

  /* ---------------- 变式②：数线段 ---------------- */

  /*
   * 一条直线上 k 个点（含两端），点之间的距离不等；挑战档有一半在最后一个点拐个弯，
   * 多一段斜的（练 6）：斜的那段只和它两头的点组成线段，拐了弯的不能连成一条线段。
   */
  function genXianduan(s) {
    var d = s.difficulty || 'L1'
    var k = d === 'L1' ? U.randInt(4, 5) : d === 'L2' ? U.randInt(5, 6) : U.randInt(5, 7)
    var bend = d === 'L3' && U.rand() < 0.5
    var gaps = []
    for (var i = 0; i < k - 1; i++) gaps.push(U.randInt(3, 6))
    var total = gaps.reduce(function (a, b) { return a + b }, 0)
    var W = 200, x0 = 14, unit = (W - 2 * x0 - (bend ? 30 : 0)) / total
    var xs = [x0]
    gaps.forEach(function (g) { xs.push(xs[xs.length - 1] + g * unit) })
    var y = bend ? 36 : 26
    var p = [line([xs[0], y], [xs[k - 1], y], SW)]
    var pts = xs.map(function (x) { return [x, y] })
    var extra = null
    if (bend) {
      extra = [xs[k - 1] + 30, y - 16]
      p.push(line(pts[k - 1], extra, SW))
    }
    var all = bend ? pts.concat([extra]) : pts
    all.forEach(function (q, i) {
      p.push(line([q[0], q[1] - 5], [q[0], q[1] + 5], 1.4))
      p.push(txt(q[0], q[1] + (i === all.length - 1 && bend ? -8 : 18), LET[i], 11, ' class="pt"'))
    })
    var H = y + 20
    var ans = tri(k - 1) + (bend ? 1 : 0)
    var lists = []
    for (var a = 0; a < k - 1; a++) {
      var row = []
      for (var b = a + 1; b < k; b++) row.push(LET[a] + LET[b])
      lists.push(row.join('、') + ' ' + row.length + ' 条')
    }
    var stem = '数一数，下图中一共有几条线段？'
    return {
      topic: 'shutu',
      variant: 'xianduan',
      stem: stem,
      stemHTML: stem + '<div>' + svgOpen(W + (bend ? 0 : 0), H, 'fig-big fig-mid', 1.9) + p.join('') + '</svg></div>',
      answer: ans,
      unit: '条',
      ansLabel: '答：一共有',
      ansSuffix: '条线段。',
      workLabel: '打枪法',
      solution: [
        { tag: '想一想', text: '线段有两个端点。打枪法：先固定左边的端点 A，依次往右数；再固定 B……' },
        { tag: '打枪法', text: lists.join('；') + (bend ? '；拐弯的那一段 ' + LET[k - 1] + LET[k] + ' 1 条' : '') + '。' },
        { tag: '算一算', text: gunSum(k) + (bend ? '，再加拐弯的 1 条，' + tri(k - 1) + ' + 1 = ' + ans : '') + '（条）。' },
        { tag: '小心陷阱', text: bend ? '拐了弯就不是一条线段了：' + LET[k - 2] + LET[k] + ' 不能算。' : '长的线段（比如 ' + LET[0] + LET[k - 1] + '）也要数，不是只数挨着的短线段。' },
        { tag: '答', text: '一共有 ' + ans + ' 条线段。' }
      ],
      key: 'xd:' + d + ':' + gaps.join('.') + ':' + (bend ? 1 : 0)
    }
  }

  /* ---------------- 变式③：数三角形（一个顶点连到底边） ---------------- */

  function genSanjiao(s) {
    var d = s.difficulty || 'L1'
    var m = d === 'L1' ? 4 : d === 'L2' ? U.randInt(4, 5) : U.randInt(5, 6) // 底边上的点数（含两端）
    var W = 220, H = 110, y = 96, xl = 12, xr = W - 12
    var apex = [U.randInt(70, 150), 10]
    var gaps = []
    for (var i = 0; i < m - 1; i++) gaps.push(U.randInt(3, 6))
    var tot = gaps.reduce(function (a, b) { return a + b }, 0)
    var xs = [xl]
    gaps.forEach(function (g) { xs.push(xs[xs.length - 1] + g * (xr - xl) / tot) })
    var p = [line([xl, y], [xr, y])]
    xs.forEach(function (x) { p.push(line(apex, [x, y])) })
    var stemSVG = svgOpen(W, H, 'fig-big fig-mid', 1.5) + p.join('') + '</svg>'
    var num = xs.slice(0, -1).map(function (x, i) { return txt((x + xs[i + 1]) / 2, y - 7, String(i + 1), 10) })
    var solSVG = svgOpen(W, H, '', 1.1).replace('<svg', '<svg style="max-height:26mm;width:auto"') + p.join('') + num.join('') + '</svg>'
    var b = m - 1
    var ans = tri(b)
    var rows = []
    for (var sz = 1; sz <= b; sz++) {
      var names = []
      for (var st = 1; st + sz - 1 <= b; st++) {
        var parts = []
        for (var q = st; q < st + sz; q++) parts.push(q)
        names.push(parts.join('+'))
      }
      rows.push((['一', '两', '三', '四', '五'][sz - 1]) + '块：' + names.join('、') + '，' + names.length + ' 个')
    }
    var stem = '数一数，下图中一共有几个三角形？'
    return {
      topic: 'shutu',
      variant: 'sanjiao',
      stem: stem,
      stemHTML: stem + '<div>' + stemSVG + '</div>',
      diagramHTML: '<div class="sol-diagram">' + solSVG + '<div class="dot-note">先给每一小块标上号。</div></div>',
      answer: ans,
      unit: '个',
      ansLabel: '答：一共有',
      ansSuffix: '个三角形。',
      workLabel: '编号、分类',
      solution: [
        { tag: '想一想', text: '给每一小块编号，按「几块拼成的」分类数：一块的、两块的、三块的……挨着的几块才能拼成三角形。' },
        { tag: '数一数', text: rows.join('；') + '。' },
        { tag: '算一算', text: rows.map(function (r) { return r.match(/(\d+) 个$/)[1] }).join(' + ') + ' = ' + ans + '（个）。' },
        { tag: '小心陷阱', text: '整个大三角形（' + (b > 1 ? '所有块拼在一起' : '') + '）也要数上。' },
        { tag: '答', text: '一共有 ' + ans + ' 个三角形。' }
      ],
      key: 'sj:' + d + ':' + gaps.join('.') + ':' + apex[0]
    }
  }

  /* ---------------- 变式④：数长方形（一长条） ---------------- */

  /*
   * 一长条被竖线分成 b 块（宽窄不一）：长方形 = 挨着的几块拼起来，一共 1 + 2 + … + b 个。
   * 挑战档一半是「L 形」（例 4）：最后一块往上多出一格，竖着的那两格也能拼成长方形，多 1 个；
   * 拐了弯的（横的加竖的）不是长方形。
   */
  function genChangfang(s) {
    var d = s.difficulty || 'L1'
    var b = d === 'L1' ? 3 : d === 'L2' ? U.randInt(3, 4) : U.randInt(4, 5)
    var Lshape = d === 'L3' && U.rand() < 0.5
    if (Lshape && b > 4) return null
    var ws = []
    for (var i = 0; i < b; i++) ws.push(U.randInt(3, 6))
    if (Lshape) ws[b - 1] = 3
    var tot = ws.reduce(function (a, c) { return a + c }, 0)
    var W = 220, x0 = 10, h = 28, y0 = Lshape ? 40 : 10
    var unit = (W - 2 * x0) / tot
    var xs = [x0]
    ws.forEach(function (w) { xs.push(xs[xs.length - 1] + w * unit) })
    var p = ['<rect x="' + f2(x0) + '" y="' + y0 + '" width="' + f2(xs[b] - x0) + '" height="' + h + '" fill="none" stroke="#000" stroke-width="' + SW + '"/>']
    for (var j = 1; j < b; j++) p.push(line([xs[j], y0], [xs[j], y0 + h]))
    if (Lshape) p.push('<rect x="' + f2(xs[b - 1]) + '" y="' + (y0 - h) + '" width="' + f2(xs[b] - xs[b - 1]) + '" height="' + h + '" fill="none" stroke="#000" stroke-width="' + SW + '"/>')
    var H = y0 + h + 10
    var nums = xs.slice(0, -1).map(function (x, i) { return txt((x + xs[i + 1]) / 2, y0 + h / 2 + 4, String(i + 1), 11) })
    if (Lshape) nums.push(txt((xs[b - 1] + xs[b]) / 2, y0 - h / 2 + 4, String(b + 1), 11))
    var ans = tri(b) + (Lshape ? 2 : 0)
    var rows = []
    for (var sz = 1; sz <= b; sz++) {
      var names = []
      for (var st = 1; st + sz - 1 <= b; st++) {
        var parts = []
        for (var q = st; q < st + sz; q++) parts.push(q)
        names.push(parts.join('+'))
      }
      if (Lshape && sz === 1) names.push(String(b + 1))
      if (Lshape && sz === 2) names.push(b + '+' + (b + 1))
      rows.push((['一', '两', '三', '四', '五'][sz - 1]) + '块：' + names.join('、') + '，' + names.length + ' 个')
    }
    var stem = '数一数，下图中一共有几个长方形？'
    return {
      topic: 'shutu',
      variant: 'changfang',
      stem: stem,
      stemHTML: stem + '<div>' + svgOpen(W, H, 'fig-big fig-mid', 1.5) + p.join('') + '</svg></div>',
      diagramHTML: '<div class="sol-diagram">' + svgOpen(W, H, '', 1.1).replace('<svg', '<svg style="max-height:22mm;width:auto"') + p.join('') + nums.join('') + '</svg><div class="dot-note">先给每一小块标上号。</div></div>',
      answer: ans,
      unit: '个',
      ansLabel: '答：一共有',
      ansSuffix: '个长方形。',
      workLabel: '编号、分类',
      solution: [
        { tag: '想一想', text: '给每一小块编号，按「几块拼成的」分类数：挨着的几块拼起来是长方形才算。' },
        { tag: '数一数', text: rows.join('；') + '。' },
        { tag: '算一算', text: rows.map(function (r) { return r.match(/(\d+) 个$/)[1] }).join(' + ') + ' = ' + ans + '（个）。' },
        { tag: '小心陷阱', text: Lshape ? '拐了弯的（横的加上竖的那一块）不是长方形，不能算。' : '整个大长方形（所有块拼在一起）也要数上。' },
        { tag: '答', text: '一共有 ' + ans + ' 个长方形。' }
      ],
      key: 'cf:' + d + ':' + ws.join('.') + ':' + (Lshape ? 1 : 0)
    }
  }

  /* ---------------- 讲解页插图 ---------------- */

  var HOOK_FIG = (function () {
    var T = { cars: [{ shape: 'rect', roof: false, wheels: 2 }, { shape: 'sq', roof: true, wheels: 2 }], chimney: true, flag: false, win: 1 }
    return trainSVG(T, 1.2)
  })()
  function segFig() {
    var xs = [14, 54, 84, 134], y = 30
    var p = [line([14, y], [134, y])]
    xs.forEach(function (x, i) { p.push(line([x, y - 5], [x, y + 5], 1.4)); p.push(txt(x, y + 18, LET[i], 11)) })
    p.push('<path d="M14 24 Q34 6 54 24" fill="none" stroke="#000" stroke-width="1" stroke-dasharray="2 2"/>')
    p.push('<path d="M14 24 Q49 -2 84 24" fill="none" stroke="#000" stroke-width="1" stroke-dasharray="2 2"/>')
    p.push('<path d="M14 24 Q74 -12 134 24" fill="none" stroke="#000" stroke-width="1" stroke-dasharray="2 2"/>')
    return '<svg viewBox="0 0 150 54" width="210" height="76">' + p.join('') + '</svg>'
  }
  var SEG_FIG = segFig()
  var TRI_FIG = (function () {
    var y = 70, apex = [70, 6], xs = [10, 60, 130]
    var p = [line([10, y], [130, y])]
    xs.forEach(function (x) { p.push(line(apex, [x, y])) })
    p.push(txt(42, y - 8, '1', 11), txt(88, y - 8, '2', 11))
    return '<svg viewBox="0 0 140 80" width="190" height="108">' + p.join('') + '</svg>'
  })()

  var TOPIC = {
    id: 'shutu',
    no: '30',
    stage: 'L1',
    name: '图形计数：线段、三角形和长方形',
    lesson: {
      v2: true,
      type: 'method',
      think: { q: '一条线段上一共有 10 个点（算上两头），一共有几条线段？', a: '打枪法：9 + 8 + 7 + 6 + 5 + 4 + 3 + 2 + 1 = 45（条）。' },
      title: '图形计数 · 方法讲解',
      goal: '数图形不重不漏：会做标记按顺序数，会用打枪法数线段，会编号按块数数三角形和长方形。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '这列小火车由哪些图形拼成？各有几个？',
            '数着数着容易数重、数漏，怎么办？'
          ],
          figHTML: HOOK_FIG
        },
        {
          kind: 'know',
          heading: '先认识',
          cards: [
            { title: '数图形的要求', text: '不重复、不漏掉。办法：做标记（数过的打个勾），按顺序（从左到右、从上到下）。' },
            { title: '线段有两个端点', text: '两个端点之间就是一条线段。长线段包着短线段，长的也要数。', figHTML: SEG_FIG }
          ]
        },
        {
          kind: 'move',
          name: '做标记、按顺序',
          tip: '一种一种数，数过的打个勾。',
          steps: [
            '先定一种图形，比如先数正方形。',
            '从左到右、从上到下，数一个打一个勾。',
            '换下一种图形，再数一遍。'
          ],
          pitfall: '正方形和长方形要分开数；藏在里面的小图形也要数。',
          figHTML: HOOK_FIG,
          variants: ['pin']
        },
        {
          kind: 'move',
          name: '打枪法',
          tip: '固定一个端点，往后一个一个数。「认识角」那一课数角用的就是它。',
          steps: [
            '先固定 A：AB、AC、AD……',
            '再固定 B：BC、BD……，后面的点依次固定。',
            '加起来：4 个点 3 + 2 + 1 = 6 条，5 个点 4 + 3 + 2 + 1 = 10 条。'
          ],
          pitfall: '长线段 AD 也要数；拐了弯的连不成一条线段。',
          figHTML: SEG_FIG,
          variants: ['xianduan']
        },
        {
          kind: 'move',
          name: '编号、按块数分类',
          tip: '图形一个套一个：给小块编号，按几块拼成的分类数。',
          steps: [
            '给每一小块标上 1、2、3……',
            '一块的有几个，两块拼成的有几个，三块的……',
            '挨着的几块拼起来还是三角形（长方形）才算，最后加起来。'
          ],
          pitfall: '所有块拼成的大图形也要数；拐了弯的拼不成长方形。',
          figHTML: TRI_FIG,
          variants: ['sanjiao', 'changfang']
        },
        {
          kind: 'pick',
          rows: [
            ['拼图里各种图形有几个', '做标记、按顺序', ['pin']],
            ['一条线上有几条线段', '打枪法', ['xianduan']],
            ['大图形套着小图形', '编号、按块数分类', ['sanjiao', 'changfang']]
          ]
        },
        { kind: 'chant', chant: '数图形，不重不漏：做标记，按顺序；线段打枪法，固定一头往后数；套在一起先编号，一块两块分类数。' }
      ]
    },
    variants: [
      {
        id: 'pin',
        setting: 'vStPin',
        label: '拼图里各有几个',
        idea: '一种一种地数，从左到右、从上到下，数过的打个勾；正方形和长方形分开数，里面的小窗户也要数。',
        gen: genPin
      },
      {
        id: 'xianduan',
        setting: 'vStXianduan',
        label: '数线段',
        idea: '打枪法：固定左边的端点往右数，再固定下一个点；几个点就是从（点数 − 1）一直加到 1。',
        gen: genXianduan
      },
      {
        id: 'sanjiao',
        setting: 'vStSanjiao',
        label: '数三角形',
        idea: '给底边上的每一小块编号，按一块、两块、三块……分类数挨着的块，最后把各类加起来。',
        gen: genSanjiao
      },
      {
        id: 'changfang',
        setting: 'vStChangfang',
        label: '数长方形',
        idea: '长条里的小块编上号，挨着的几块拼成长方形：一块的、两块的……加起来；拐了弯的不算。',
        gen: genChangfang
      }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '图形计数练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    },
    _test: { trainSVG: trainSVG, trainCount: trainCount }
  }

  root.SumSum.aoshu.topics.shutu = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
