/**
 * 知识点「竖式加减和改错」（一年级下 01，对照学而思秘籍 2 级第 1 讲「突破加减法算式」好方法 1～4；拆题笔记 docs/xes-2ji/01-突破加减法算式.md）。
 * method，三招：
 *   第一招 满十进一：加法竖式数位对齐、从个位加起，个位满十向十位进 1，标进位的小 1（jia）。
 *   第二招 借一当十：减法竖式个位不够减，向十位借 1 当 10，在十位上点借位点，十位要少减 1（jian）。
 *   第三招 找错改错：做错的竖式重新算一遍，一位一位对比找出哪一位不一样、为什么错（忘了进位、忘了借位、
 *         看错符号、个位倒着减），再改对（gai 改一个、zhao 一排里挑出错的）。
 * 数的范围按一年级下：两位数加减，减法得数不出负数，和可以到三位数（挑战档 68 + 57 = 125）。
 * 竖式图都是 SVG（数位格子 + 横线 + 进位小 1 + 借位点）。key 带全部参数，
 * tools/check-aoshu-gen.js 的 checkShushi 另写一套从 key 重算答案、核对图上的数和记号。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var CIRC = ['①', '②', '③', '④']

  function retry(f, n) {
    return function (s) {
      for (var i = 0; i < (n || 80); i++) { var x = f(s); if (x) return x }
      return null
    }
  }
  function digits(n) { return String(n).split('').map(Number) }
  function calc(a, op, b) { return op === '+' ? a + b : a - b }
  function hasCarry(a, b) { return a % 10 + b % 10 >= 10 }
  function hasBorrow(a, b) { return a % 10 < b % 10 }

  /* ================= 竖式图 =================
   * p = { a, b, op, res（数或字符串，null 不写）, cols（数位列数 2 或 3）, fill（写出 a、b，false 时只有空格子）,
   *       box（画数位格子）, carry（标进位小 1）, dot（点借位点）, hdr（上面写「百 十 个」）, label（上面写 ①②） }
   * 进位小 1 写在第二行那一位的右下角；借位点点在第一行十位数字的头上。 */
  var CW = 24, RH = 28
  function panel(p, x0, y0) {
    var cols = p.cols || 2
    var s = []
    var top = y0 + (p.label ? 18 : 0) + (p.hdr ? 16 : 0)
    function cx(c) { return x0 + CW * (c + 1) + CW / 2 } /* c = 0 是最高位列 */
    var rowY = [top, top + RH, top + RH * 2 + 6] /* a 行、b 行、得数行（横线下面空 6） */
    if (p.label) s.push('<text x="' + (x0 + CW * (cols + 1) / 2 + 4) + '" y="' + (y0 + 13) + '" font-size="15" text-anchor="middle">' + p.label + '</text>')
    if (p.hdr) {
      var names = cols === 3 ? ['百', '十', '个'] : ['十', '个']
      names.forEach(function (n, c) { s.push('<text x="' + cx(c) + '" y="' + (top - 4) + '" font-size="13" text-anchor="middle" fill="#333">' + n + '</text>') })
    }
    if (p.box) {
      rowY.forEach(function (y) {
        for (var c = 0; c < cols; c++) s.push('<rect x="' + (cx(c) - CW / 2 + 1.5) + '" y="' + (y + 1.5) + '" width="' + (CW - 3) + '" height="' + (RH - 3) + '" fill="none" stroke="#999" stroke-width="0.7"/>')
      })
    }
    function put(n, y, cls) {
      var ds = String(n).split('')
      ds.forEach(function (d, i) {
        var c = cols - ds.length + i
        s.push('<text class="' + cls + '" x="' + cx(c) + '" y="' + (y + RH - 7) + '" font-size="20" text-anchor="middle">' + d + '</text>')
      })
    }
    if (p.fill !== false) {
      put(p.a, rowY[0], 'ss-a')
      put(p.b, rowY[1], 'ss-b')
      s.push('<text class="ss-op" x="' + (x0 + CW / 2 + 2) + '" y="' + (rowY[1] + RH - 7) + '" font-size="20" text-anchor="middle">' + (p.op === '+' ? '+' : '−') + '</text>')
    }
    var ly = rowY[1] + RH + 2
    s.push('<line x1="' + (x0 + 3) + '" y1="' + ly + '" x2="' + (x0 + CW * (cols + 1)) + '" y2="' + ly + '" stroke="#000" stroke-width="1.8"/>')
    if (p.res != null) put(p.res, rowY[2], 'ss-r')
    if (p.carry) {
      /* 每一位满十，就在它前一位（第二行）的右下角标小 1 */
      var a = p.a, b = p.b, c = 0, col = cols - 1
      while (col > 0 && (a || b || c)) {
        c = (a % 10 + b % 10 + c) >= 10 ? 1 : 0
        a = Math.floor(a / 10); b = Math.floor(b / 10)
        if (c) s.push('<text class="ss-carry" x="' + (cx(col - 1) + 9) + '" y="' + (rowY[1] + RH - 2) + '" font-size="11" text-anchor="middle">1</text>')
        col--
      }
    }
    if (p.dot) s.push('<circle class="ss-dot" cx="' + cx(cols - 2) + '" cy="' + (rowY[0] + 1) + '" r="2.2" fill="#000"/>')
    return { svg: s.join(''), w: CW * (cols + 1) + 6, h: rowY[2] + RH - y0 + 2 }
  }
  /* 一个或一排竖式；k 是放大倍数（属性尺寸决定图多大，CSS 只往小压） */
  function shushiSVG(ps, cls, k, style, gap) {
    if (!Array.isArray(ps)) ps = [ps]
    var x = 2, h = 0, body = []
    var g = gap == null ? 22 : gap
    ps.forEach(function (p, i) {
      if (p.text) { /* 两个竖式中间的字（→、改正） */
        body.push('<text x="' + (x + 14) + '" y="' + (p.y || 70) + '" font-size="13" text-anchor="middle" fill="#444">' + p.text + '</text>')
        x += 28
        return
      }
      var r = panel(p, x, 2)
      body.push('<g class="ss-panel">' + r.svg + '</g>')
      x += r.w + (i < ps.length - 1 ? g : 0)
      h = Math.max(h, r.h)
    })
    var W = x + 2, H = h + 4
    k = k || 1.2
    return '<svg class="' + (cls || 'fig-ss') + '"' + (style ? ' style="' + style + '"' : '') + ' viewBox="0 0 ' + W + ' ' + H + '" width="' + Math.round(W * k) + '" height="' + Math.round(H * k) + '">' + body.join('') + '</svg>'
  }
  function solDiv(svg) { return '<div class="sol-diagram">' + svg + '</div>' }
  /* 算对的竖式（带进位小 1 / 借位点），解析和讲解页用 */
  function rightPanel(a, op, b, cols, extra) {
    var p = { a: a, b: b, op: op, res: calc(a, op, b), cols: cols, carry: op === '+', dot: op === '−' && hasBorrow(a, b) }
    if (extra) Object.keys(extra).forEach(function (k) { p[k] = extra[k] })
    return p
  }
  function colsFor(a, op, b) { return Math.max(String(a).length, String(b).length, String(calc(a, op, b)).length) }

  /* ================= 每一位怎么算（解析用） ================= */
  function addSteps(a, b) {
    var u = a % 10 + b % 10, t = Math.floor(a / 10) + Math.floor(b / 10)
    var out = []
    if (u >= 10) out.push('个位 ' + (a % 10) + ' + ' + (b % 10) + ' = ' + u + '，满十进一：个位写 ' + (u - 10) + '，向十位进 1，在十位标小 1。')
    else out.push('个位 ' + (a % 10) + ' + ' + (b % 10) + ' = ' + u + '，个位写 ' + u + '。')
    var c = u >= 10 ? 1 : 0
    var tt = t + c
    var tParts = (Math.floor(a / 10) ? Math.floor(a / 10) : '') + (Math.floor(b / 10) ? (Math.floor(a / 10) ? ' + ' : '') + Math.floor(b / 10) : '') + (c ? ' + 1' : '')
    if (tt >= 10) out.push('十位 ' + tParts + ' = ' + tt + '，' + (c ? '又' : '') + '满十：十位写 ' + (tt - 10) + '，向百位进 1，百位写 1。')
    else out.push('十位 ' + tParts + ' = ' + tt + (c ? '（别忘了进上来的 1）' : '') + '，十位写 ' + tt + '。')
    return out
  }
  function subSteps(a, b) {
    var a0 = a % 10, a1 = Math.floor(a / 10), b0 = b % 10, b1 = Math.floor(b / 10)
    var out = []
    if (a0 < b0) {
      out.push('个位 ' + a0 + ' − ' + b0 + ' 不够减，向十位借 1 当 10，在十位上点借位点：' + (a0 + 10) + ' − ' + b0 + ' = ' + (a0 + 10 - b0) + '，个位写 ' + (a0 + 10 - b0) + '。')
      var t = a1 - 1 - b1
      out.push('十位被借走了 1：' + a1 + ' − 1' + (b1 ? ' − ' + b1 : '') + ' = ' + t + (t ? '，十位写 ' + t + '。' : '，十位是 0 就不写，得数是一位数。'))
    } else {
      out.push('个位 ' + a0 + ' − ' + b0 + ' = ' + (a0 - b0) + '。')
      out.push('十位 ' + a1 + ' − ' + b1 + ' = ' + (a1 - b1) + '。')
    }
    return out
  }

  /* ================= ① 满十进一：加法竖式 ================= */
  /* L1 两位 + 两位，个位满十，和不到 100，竖式已经摆好；
     L2 有两位 + 一位（要自己对齐数位），和不到 100，空格子自己列；
     L3 和满 100（十位也满十，或只有十位满十），空格子自己列 */
  function genJia(s) {
    var d = s.difficulty || 'L1'
    var a, b, form
    if (d === 'L1') {
      form = 'tt'
      a = R(11, 79); b = R(11, 79)
      if (!hasCarry(a, b) || a + b > 99 || a % 10 === 0 || b % 10 === 0) return null
    } else if (d === 'L2') {
      form = U.pick(['tt', 'tt', 'to'])
      if (form === 'tt') { a = R(13, 89); b = R(13, 89) } else { a = R(13, 89); b = R(3, 9) }
      if (!hasCarry(a, b) || a + b > 99 || a % 10 === 0) return null
      if (U.rand() < 0.5) { var t0 = a; a = b; b = t0 }
      if (form === 'tt' && a + b < 50) return null
    } else {
      form = U.pick(['cc', 'cc', 'tc', 'co'])
      if (form === 'co') { a = R(91, 99); b = R(2, 9) } else { a = R(31, 98); b = R(31, 98) }
      var sum = a + b
      if (sum < 100) return null
      if (form === 'cc' && !hasCarry(a, b)) return null
      if (form === 'tc' && hasCarry(a, b)) return null
      if (form === 'co' && !hasCarry(a, b)) return null
      if (a % 10 === 0 || b % 10 === 0) return null
    }
    var sumAll = a + b
    var cols = d === 'L1' ? 2 : 3
    var grid = d !== 'L1'
    var expr = a + ' + ' + b
    var sol = [{ tag: '想一想', text: grid ? '列竖式：数位对齐，' + (b < 10 || a < 10 ? '一位数 ' + Math.min(a, b) + ' 要写在个位下面，' : '个位对个位，十位对十位，') + '从个位加起。' : '数位已经对齐了，从个位加起。' }]
    addSteps(a, b).forEach(function (t, i) { sol.push({ tag: i ? '再算' : '算一算', text: t }) })
    sol.push({ tag: '答', text: expr + ' = ' + sumAll })
    return {
      topic: 'shushi', variant: 'jia',
      stem: '用竖式计算：' + expr + ' = ？',
      stemHTML: '用竖式计算：' + expr + ' = ？' + '<div>' +
        shushiSVG(grid ? { op: '+', cols: cols, box: true, fill: false, hdr: true } : { a: a, b: b, op: '+', cols: cols, box: true }) + '</div>',
      diagramHTML: solDiv(shushiSVG(rightPanel(a, '+', b, colsFor(a, '+', b)), 'fig-sss')),
      answer: sumAll, unit: '', ansLabel: '答：得数是', ansSuffix: '', ansFields: ['得数'],
      solution: sol, key: 'jia:' + a + '+' + b + ':' + (grid ? 'g' : 'f'), form: form
    }
  }

  /* ================= ② 借一当十：减法竖式 ================= */
  /* L1 两位 − 两位，个位不够减，得数两位，竖式已经摆好；
     L2 有两位 − 一位、整十数去减，空格子自己列；
     L3 得数是一位数（十位借完减完是 0）、整十数减一位数，空格子自己列 */
  function genJian(s) {
    var d = s.difficulty || 'L1'
    var a, b, form
    if (d === 'L1') {
      form = 'tt'
      a = R(31, 98); b = R(12, 89)
      if (!hasBorrow(a, b) || a - b < 10 || b % 10 === 0) return null
    } else if (d === 'L2') {
      form = U.pick(['tt', 'to', 'zs'])
      if (form === 'tt') { a = R(41, 98); b = R(13, 79); if (a % 10 === 0) return null }
      else if (form === 'to') { a = R(21, 98); b = R(3, 9); if (a % 10 === 0) return null }
      else { a = R(3, 9) * 10; b = R(12, a - 11) }
      if (!hasBorrow(a, b) || a - b < 10) return null
    } else {
      form = U.pick(['one', 'one', 'zo', 'tt'])
      if (form === 'one') { a = R(21, 98); b = a - R(1, 9); if (b < 10 || b % 10 === 0) return null }
      else if (form === 'zo') { a = R(2, 9) * 10; b = R(2, 9) }
      else { a = R(51, 98); b = R(23, a - 11) }
      if (!hasBorrow(a, b)) return null
      if (form === 'tt' && (a % 10 === 0 || a - b < 10 || a - b > 39)) return null
    }
    var cols = 2
    var grid = d !== 'L1'
    var expr = a + ' − ' + b
    var sol = [{ tag: '想一想', text: grid ? '列竖式：数位对齐，' + (b < 10 ? '一位数 ' + b + ' 要写在个位下面，' : '个位对个位，十位对十位，') + '从个位减起。' : '数位已经对齐了，从个位减起。' }]
    subSteps(a, b).forEach(function (t, i) { sol.push({ tag: i ? '再算' : '算一算', text: t }) })
    if (d !== 'L1' && a % 10 === 0) sol.splice(1, 0, { tag: '小心陷阱', text: '个位是 0，0 减 ' + (b % 10) + ' 不够减，也要向十位借 1，不能倒过来用 ' + (b % 10) + ' − 0。' })
    sol.push({ tag: '验一验', text: (a - b) + ' + ' + b + ' = ' + a + '，对了。' })
    sol.push({ tag: '答', text: expr + ' = ' + (a - b) })
    return {
      topic: 'shushi', variant: 'jian',
      stem: '用竖式计算：' + expr + ' = ？',
      stemHTML: '用竖式计算：' + expr + ' = ？' + '<div>' +
        shushiSVG(grid ? { op: '−', cols: cols, box: true, fill: false, hdr: true } : { a: a, b: b, op: '−', cols: cols, box: true }) + '</div>',
      diagramHTML: solDiv(shushiSVG(rightPanel(a, '−', b, 2), 'fig-sss')),
      answer: a - b, unit: '', ansLabel: '答：得数是', ansSuffix: '', ansFields: ['得数'],
      solution: sol, key: 'jian:' + a + '−' + b + ':' + (grid ? 'g' : 'f'), form: form
    }
  }

  /* ================= ③ 找错改错 ================= */
  /* 错法：jin 忘了进位（十位少加 1）、jie 忘了借位（十位没少减 1）、
     fu 看错符号（加当减、减当加）、dao 个位倒着减（不够减就拿大的减小的，十位也没借） */
  var WHY = {
    jin: '个位满十，要向十位进 1，十位上没有标小 1，十位相加时少加了 1',
    jie: '个位不够减，向十位借了 1，十位上忘了点借位点，十位相减时没有少减 1',
    fuA: '把加法看成减法算了',
    fuS: '把减法看成加法算了',
    dao: '个位不够减，没有向十位借，倒过来拿大的减小的；十位也就没有少减 1'
  }
  /* 给一个错法，出一道「该怎么算 + 错成什么」；不合适返回 null */
  function makeWrong(kind, d) {
    var a, b, op, wrong
    if (kind === 'jin') {
      op = '+'
      a = R(12, 78); b = R(12, 78)
      if (!hasCarry(a, b) || a + b > (d === 'L3' ? 189 : 99) || a % 10 === 0 || b % 10 === 0) return null
      wrong = a + b - 10
    } else if (kind === 'jie') {
      op = '−'
      a = R(31, 98); b = R(12, 79)
      if (!hasBorrow(a, b) || a - b < 10) return null
      wrong = a - b + 10
    } else if (kind === 'fuA') {
      op = '+'
      a = R(32, 89); b = R(12, 59)
      if (a - b < 10 || a % 10 === 0 || b % 10 === 0 || a + b > (d === 'L3' ? 150 : 99)) return null
      wrong = a - b
    } else if (kind === 'fuS') {
      op = '−'
      a = R(32, 89); b = R(12, 49)
      if (a - b < 10 || a % 10 === 0 || b % 10 === 0 || a + b > (d === 'L3' ? 150 : 99)) return null
      wrong = a + b
    } else {
      op = '−'
      a = R(31, 98); b = R(12, 79)
      if (!hasBorrow(a, b) || Math.floor(a / 10) - Math.floor(b / 10) < 1 || a % 10 === 0) return null
      wrong = (Math.floor(a / 10) - Math.floor(b / 10)) * 10 + (b % 10 - a % 10)
    }
    var right = calc(a, op, b)
    if (wrong === right || wrong < 10) return null
    return { a: a, b: b, op: op, wrong: wrong, right: right, kind: kind }
  }
  function kindsFor(d) {
    return d === 'L1' ? ['jin', 'jie'] : d === 'L2' ? ['jin', 'jie', 'fuA', 'fuS'] : ['jin', 'jie', 'fuA', 'fuS', 'dao', 'dao']
  }
  /* 把错的那一位说清楚 */
  function whereWrong(w) {
    var rd = String(w.right), wd = String(w.wrong)
    var n = Math.max(rd.length, wd.length)
    rd = ('   ' + rd).slice(-n); wd = ('   ' + wd).slice(-n)
    var names = n === 3 ? ['百位', '十位', '个位'] : ['十位', '个位']
    var diff = []
    for (var i = 0; i < n; i++) if (rd[i] !== wd[i]) diff.push(names[i])
    return diff
  }
  function exprOf(w) { return w.a + ' ' + (w.op === '+' ? '+' : '−') + ' ' + w.b }
  function wrongPanel(w, cols, label) { return { a: w.a, b: w.b, op: w.op, res: w.wrong, cols: cols, label: label } }

  function genGai(s) {
    var d = s.difficulty || 'L1'
    var kind = U.pick(kindsFor(d))
    var w = makeWrong(kind, d)
    if (!w) return null
    var cols = Math.max(colsFor(w.a, w.op, w.b), String(w.wrong).length)
    var diff = whereWrong(w)
    var sol = [
      { tag: '想一想', text: '重新列竖式算一遍：' + exprOf(w) + '。' },
      { tag: '算一算', text: (w.op === '+' ? addSteps(w.a, w.b) : subSteps(w.a, w.b)).join('') },
      { tag: '对比', text: '算对是 ' + w.right + '，原来写的是 ' + w.wrong + '，' + diff.join('、') + '不一样。' },
      { tag: '小心陷阱', text: '错在：' + WHY[kind] + '。' },
      { tag: '答', text: '改正：' + exprOf(w) + ' = ' + w.right }
    ]
    return {
      topic: 'shushi', variant: 'gai',
      stem: '这个竖式算错了。找出错在哪儿，改正后的得数是多少？',
      stemHTML: '这个竖式算错了。找出错在哪儿，改正后的得数是多少？<div>' + shushiSVG(wrongPanel(w, cols), 'fig-ssg') + '</div>',
      diagramHTML: solDiv(shushiSVG([wrongPanel(w, cols, '原来'), { text: '→', y: 66 }, rightPanel(w.a, w.op, w.b, cols, { label: '改正' })], 'fig-sss', 1.2, null, 6)),
      answer: w.right, unit: '', ansLabel: '答：改正后得数是', ansSuffix: '', ansFields: ['改正后的得数'],
      solution: sol, key: 'gai:' + exprOf(w).replace(/ /g, '') + '=' + w.wrong + ':' + kind, err: kind
    }
  }

  /* 一排四个竖式，入门、提高只有一个算错；挑战有两个算错。答案是编号 */
  function makeRight(d) {
    var op = U.pick(['+', '−'])
    var a = R(12, 98), b = R(12, 89)
    if (op === '+') {
      if (a + b > (d === 'L3' ? 189 : 99) || a % 10 === 0 || b % 10 === 0) return null
    } else if (a - b < 10 || b % 10 === 0) return null
    /* 算对的也要有进位或借位，不然一眼就排除了 */
    if (op === '+' ? !hasCarry(a, b) : !hasBorrow(a, b)) return null
    return { a: a, b: b, op: op, wrong: calc(a, op, b), right: calc(a, op, b), kind: 'ok' }
  }
  function genZhao(s) {
    var d = s.difficulty || 'L1'
    var nWrong = d === 'L3' ? 2 : 1
    var items = []
    var kinds = U.shuffled(kindsFor(d))
    for (var i = 0; i < nWrong; i++) {
      var w = null
      for (var t1 = 0; !w && t1 < 200; t1++) w = makeWrong(kinds[i], d)
      if (!w) return null
      items.push(w)
    }
    while (items.length < 4) {
      var r = null
      for (var t2 = 0; !r && t2 < 200; t2++) r = makeRight(d)
      if (!r) return null
      items.push(r)
    }
    items = U.shuffled(items)
    /* 四个算式不能有重样的 */
    var seen = {}
    for (var j = 0; j < 4; j++) { var e = exprOf(items[j]); if (seen[e]) return null; seen[e] = 1 }
    var cols = Math.max.apply(null, items.map(function (w) { return Math.max(colsFor(w.a, w.op, w.b), String(w.wrong).length) }))
    var wrongIdx = []
    items.forEach(function (w, k) { if (w.kind !== 'ok') wrongIdx.push(k) })
    var ans = wrongIdx.map(function (k) { return CIRC[k] }).join('')
    var sol = [{ tag: '想一想', text: '一个一个重新算，和写的得数对一对。' }]
    items.forEach(function (w, k) {
      if (w.kind === 'ok') sol.push({ tag: '验一验', text: CIRC[k] + ' ' + exprOf(w) + ' = ' + w.right + '，对。' })
      else sol.push({ tag: '小心陷阱', text: CIRC[k] + ' ' + exprOf(w) + ' 应该是 ' + w.right + '，写成了 ' + w.wrong + '：' + WHY[w.kind] + '。' })
    })
    sol.push({ tag: '答', text: '算错的是 ' + ans })
    var stem = nWrong === 1 ? '下面 4 个竖式里有 1 个算错了，是哪一个？' : '下面 4 个竖式里有 2 个算错了，是哪两个？'
    return {
      topic: 'shushi', variant: 'zhao',
      stem: stem,
      stemHTML: stem + '<div>' + shushiSVG(items.map(function (w, k) { return wrongPanel(w, cols, CIRC[k]) }), 'fig-ssz', 1, null, 26) + '</div>',
      diagramHTML: solDiv(shushiSVG(items.map(function (w, k) {
        return w.kind === 'ok' ? wrongPanel(w, cols, CIRC[k] + ' 对') : rightPanel(w.a, w.op, w.b, cols, { label: CIRC[k] + ' 改正' })
      }), 'fig-sss', 1.2, null, 18)),
      answer: ans, unit: '', ansLabel: '答：算错的是', ansSuffix: '', ansFields: [nWrong === 1 ? '算错的是' : '算错的是（写两个编号）'],
      solution: sol, key: 'zhao:' + items.map(function (w) { return exprOf(w).replace(/ /g, '') + '=' + w.wrong + '/' + w.kind }).join('|')
    }
  }

  var FIG = 'height:24mm;width:auto'
  var TOPIC = {
    id: 'shushi',
    no: '01',
    stage: 'L1B',
    name: '竖式加减和改错',
    lesson: {
      v2: true,
      type: 'method',
      think: { q: '小红算一道两位数减法，忘了借位，得到 46。减数是 18，被减数是多少？', a: '54。忘了借位，十位多出 1，正确的差是 46 − 10 = 36；被减数 = 36 + 18 = 54。验一验：54 − 18，个位 4 − 8 不够减，忘了借位就会写成 46。' },
      title: '竖式加减和改错 · 方法讲解',
      goal: '两位数加减用竖式算：数位对齐，从个位算起；满十进一，标进位的小 1；不够减，借一当十，点借位点。拿到算错的竖式，重新算一遍，对比找出错在哪一位，再改对。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '19 + 12 等于几？横着算要分开想：个位 9 + 2 = 11，十位 10 + 10 = 20，合起来 31。',
            '把两个数上下摆好，个位对个位、十位对十位，一位一位往下算，就是竖式。数大了也不乱。'
          ],
          figHTML: shushiSVG(rightPanel(19, '+', 12, 2), 'fig-sss', 1.2, FIG)
        },
        {
          kind: 'move',
          name: '满十进一',
          tip: '加法竖式：个位加起来满 10，只写个位上的数，把 1 个十送到十位去。',
          steps: [
            '数位对齐：个位对个位，十位对十位；一位数写在个位下面。',
            '从个位加起：满 10 就写个位上的数，在十位右下角标一个小 1。',
            '再加十位：两个数相加，别忘了加上进上来的小 1；十位又满 10，就向百位进 1。'
          ],
          pitfall: '47 + 38：个位 7 + 8 = 15，写 5 进 1；十位 4 + 3 + 1 = 8，得 85。忘了小 1 就会写成 75。',
          figHTML: shushiSVG(rightPanel(47, '+', 38, 2), 'fig-sss', 1.2, FIG),
          variants: ['jia']
        },
        {
          kind: 'move',
          name: '借一当十',
          tip: '减法竖式：个位不够减，向十位借 1 个十，当 10 个一用。',
          steps: [
            '数位对齐，从个位减起。',
            '个位不够减：向十位借 1，在十位数字头上点一个借位点，个位加上 10 再减。',
            '再减十位：被借走了 1，先减去 1，再减第二个数的十位。'
          ],
          pitfall: '52 − 18：个位 2 不够减 8，不能倒过来 8 − 2；借 1 当 10，12 − 8 = 4；十位 5 − 1 − 1 = 3，得 34。',
          figHTML: shushiSVG(rightPanel(52, '−', 18, 2), 'fig-sss', 1.2, FIG),
          variants: ['jian']
        },
        {
          kind: 'move',
          name: '找错改错',
          tip: '一个竖式算错了，光看得数看不出错在哪：自己重新算一遍，再一位一位对比。',
          steps: [
            '重新列竖式，按前两招认真算一遍。',
            '对比找不同：哪一位不一样？看看是忘了进位、忘了借位、看错了加减号，还是个位倒着减了。',
            '改正：写出算对的得数，进位的小 1、借位点都标上。'
          ],
          pitfall: '42 + 19 写成 51：个位 2 + 9 = 11 要进 1，十位 4 + 1 + 1 = 6，应该是 61。十位少了 1，就是忘了进位。',
          figHTML: shushiSVG([{ a: 42, b: 19, op: '+', res: 51, cols: 2, label: '原来' }, rightPanel(42, '+', 19, 2, { label: '改正' })], 'fig-sss', 1.2, FIG, 14),
          variants: ['gai', 'zhao']
        },
        {
          kind: 'pick',
          rows: [
            ['加法，个位加起来满 10', '满十进一', ['jia']],
            ['减法，个位不够减', '借一当十', ['jian']],
            ['给出了算好的竖式，问错在哪、改正', '找错改错', ['gai', 'zhao']]
          ]
        },
        { kind: 'chant', chant: '数位对齐个位起，满十进一标小 1；不够减时借一当十，借位点上别忘记；算错的竖式重新算，一位一位比出错。' }
      ]
    },
    variants: [
      { id: 'jia', setting: 'vSsJia', label: '加法竖式', idea: '数位对齐，从个位加起；个位满十写个位上的数，向十位进 1，标小 1，十位别忘了加上它。', gen: retry(genJia) },
      { id: 'jian', setting: 'vSsJian', label: '减法竖式', idea: '数位对齐，从个位减起；个位不够减就向十位借 1 当 10，点借位点，十位先减去借走的 1。', gen: retry(genJian) },
      { id: 'gai', setting: 'vSsGai', label: '改错', idea: '重新算一遍，一位一位对比，找出是忘了进位、忘了借位还是看错了符号，写出改对的得数。', gen: retry(genGai) },
      { id: 'zhao', setting: 'vSsZhao', label: '挑出算错的', idea: '四个竖式一个一个重算，和写的得数对一对，不一样的就是算错的，写它的编号。', gen: retry(genZhao) }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '竖式加减练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    }
  }

  TOPIC._test = { calc: calc, makeWrong: makeWrong, shushiSVG: shushiSVG, WHY: WHY }
  root.SumSum.aoshu.topics.shushi = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
