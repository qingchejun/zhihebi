/**
 * 练习纸渲染与分页。
 *
 * 采用 JS 显式分页（而非浏览器自动分页）：按纸张方向算出每页行数，
 * 每页题数 = 行数 × 列数，切块渲染成多个 .sheet —— 这样每页都自带
 * 页眉（标题 + 姓名/日期/用时/得分）和页脚（第 i 页 / 共 n 页），
 * 且题目永远不会被分页截断。题目按「先横后竖」编号（网格行优先）。
 */
(function (root) {
  'use strict'

  /* 每页行数：A4 纵向内容区约 267mm、横向约 180mm，行高 15mm，留出页眉页脚 */
  var ROWS = { portrait: 15, landscape: 9 }

  var CIRCLED =
    '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳' +
    '㉑㉒㉓㉔㉕㉖㉗㉘㉙㉚㉛㉜㉝㉞㉟㊱㊲㊳㊴㊵' +
    '㊶㊷㊸㊹㊺㊻㊼㊽㊾㊿'

  function esc(str) {
    return String(str).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]
    })
  }

  /*
   * 题号：1~50 有现成的圆圈数字 ①～㊿；再往后 Unicode 没有对应字符，
   * 原先退化成「51.」，同一页上两种样式并排很突兀。改为统一加圆括号，
   * 视觉上与圆圈数字接得上。
   */
  function numLabel(n) {
    return n <= 50 ? CIRCLED.charAt(n - 1) : '(' + n + ')'
  }

  /*
   * 单题算式 HTML。
   * 题目页：挖空处渲染下划线；挖操作数时结果照常印出（如 12 + ▁▁ = 17）。
   * 答案页：完整算式，被挖的值加粗；带余数除法显示「3……2」。
   */
  function exprHTML(q, showAnswer) {
    var parts = q.tokens.map(function (t, i) {
      if (typeof t !== 'number') return '<span class="op">' + t + '</span>'
      if (q.blank === i) {
        return showAnswer
          ? '<b class="filled">' + t + '</b>'
          : '<span class="blank"></span>'
      }
      return '<span>' + t + '</span>'
    })

    var answerText = q.answer + (q.remainder ? '……' + q.remainder : '')
    var tail
    if (showAnswer) {
      tail =
        q.blank === 'ans'
          ? '<b class="filled">' + answerText + '</b>'
          : '<span>' + answerText + '</span>'
    } else if (q.blank === 'ans') {
      /* 有余数的除法：商、余数各一条线，中间印「……」（课本的写法） */
      tail = q.remainder
        ? '<span class="blank"></span><span class="op">……</span><span class="blank"></span>'
        : '<span class="blank blank-ans"></span>'
    } else {
      tail = '<span>' + answerText + '</span>'
    }
    return parts.join(' ') + ' <span class="op">=</span> ' + tail
  }

  /* 页眉日期自动填当天（生成练习纸的当天即做题的当天，无需家长手填） */
  function todayLabel() {
    var now = new Date()
    return now.getMonth() + 1 + ' 月 ' + now.getDate() + ' 日'
  }

  /* 页眉「日期 姓名 用时 得分」一栏，口算页与奥数页共用 */
  function metaHTML() {
    return (
      '<div class="sheet-meta">' +
      '<span class="meta-date">' + todayLabel() + '</span>' +
      '<span class="gap"></span>姓名<span class="line w-l"></span>' +
      '<span class="gap"></span>用时<span class="line w-s"></span>分' +
      '<span class="gap"></span>得分<span class="line w-m"></span>' +
      '</div>'
    )
  }

  /*
   * 答案页上的凑十 / 破十提示：孩子算错时，家长照着这一行就能讲，
   * 不必自己现想拆法（奥数板块每题都有分步解析，口算这边原先只有一个数字）。
   * 只覆盖 20 以内最核心的两种情形——加数/减数不超过 10 的进位加与退位减，
   * 其余（如 23−17）拆法不唯一，讲起来反而绕，就不给提示。
   */
  function stepHint(q) {
    var t = q.tokens
    if (t.length !== 3) return ''
    var a = t[0]
    var op = t[1]
    var b = t[2]
    if (typeof a !== 'number' || typeof b !== 'number' || b > 10) return ''
    if (op === '+' && a >= 1 && a % 10 !== 0 && (a % 10) + (b % 10) >= 10) {
      var need = 10 - (a % 10)
      var rest = b - need
      /* rest 为 0 说明正好凑满整十，「分成 4 和 0」是废话，不给提示 */
      if (rest <= 0) return ''
      /* 写法尽量短：3、4 列时栏宽只有百来像素，长句子会撑破格子 */
      return '凑十：' + a + '+' + need + '=' + (a + need) + '，' + (a + need) + '+' + rest
    }
    if (op === '−' && a > 10 && a % 10 < b % 10 && a - b >= 0) {
      var low = a - 10
      /* a 正好是 10 时「10 分成 0 和 10」是废话，本来也不用破十（已在上面排除） */
      return '破十：10−' + b + '=' + (10 - b) + '，' + (10 - b) + '+' + low
    }
    return ''
  }

  /* 竖式（2026-11-30 二年级）：两个数的加减、答案在末尾的才列竖式；连加连减、空在中间的照旧横着写。
     除法（2026-12-26）：只有有余数的除法列竖式——课本从二年级下册「有余数的除法」才开始教除法竖式，表内乘除照旧横着写 */
  function isDivVertical(q) {
    return q.tokens.length === 3 && q.tokens[1] === '÷' && q.remainder > 0
  }
  function isVertical(q) {
    var t = q.tokens
    return t.length === 3 && (t[1] === '+' || t[1] === '−' || isDivVertical(q)) && q.blank === 'ans' &&
      typeof t[0] === 'number' && typeof t[2] === 'number'
  }

  /* 数字右对齐、一位一格；运算符在第二行最左边，下面一条横线，横线下留写得数的一行（答案页填上） */
  function verticalHTML(q, showAnswer) {
    var a = String(q.tokens[0])
    var b = String(q.tokens[2])
    var ans = String(q.answer)
    var w = Math.max(a.length, b.length, ans.length)
    function row(op, digits, cls) {
      var pad = w - digits.length
      var cells = '<span class="vt-c vt-op">' + op + '</span>'
      for (var i = 0; i < w; i++) cells += '<span class="vt-c">' + (i < pad ? '' : digits[i - pad]) + '</span>'
      return '<span class="vt-row' + (cls ? ' ' + cls : '') + '">' + cells + '</span>'
    }
    return '<span class="vt" style="--w:' + (w + 1) + '">' +
      row('', a) + row(q.tokens[1], b) +
      '<span class="vt-line"></span>' +
      row('', showAnswer ? ans : '', 'vt-ans') +
      '</span>'
  }

  /* 除法竖式：除数、「厂」和被除数印好，商、乘得的积、余数留空给孩子写；商对着被除数的个位 */
  function divVerticalHTML(q, showAnswer) {
    var a = String(q.tokens[0])
    var w = a.length
    var product = String(q.tokens[2] * q.answer)
    function digits(text, cls) {
      var pad = w - text.length
      var out = ''
      for (var i = 0; i < w; i++) out += '<span class="vt-c' + (cls ? ' ' + cls : '') + '">' + (i < pad ? '' : text[i - pad]) + '</span>'
      return out
    }
    var gap = '<span class="vt-c"></span><span class="vt-c"></span>'
    function put(v) { return showAnswer ? String(v) : '' }
    return '<span class="vt vd" style="--w:' + w + '">' +
      gap + digits(put(q.answer), 'vd-w') +
      '<span class="vt-c">' + q.tokens[2] + '</span>' +
      '<svg class="vd-chang" viewBox="0 0 10 30" preserveAspectRatio="none" aria-hidden="true"><path d="M10 1H7C7 14 6 22 1 29" /></svg>' +
      digits(a, 'vd-top') +
      gap + digits(put(product), 'vd-w') +
      '<span class="vd-line"></span>' +
      gap + digits(put(q.remainder), 'vd-w') +
      '</span>'
  }

  function cellHTML(q, idx, showAnswer, withHint, vertical) {
    if (vertical && isVertical(q)) {
      return '<div class="q q-v"><span class="q-num">' + numLabel(idx) + '</span>' +
        '<span class="q-body"><span class="q-expr">' + (isDivVertical(q) ? divVerticalHTML : verticalHTML)(q, showAnswer) + '</span></span></div>'
    }
    var hint = withHint && showAnswer ? stepHint(q) : ''
    return (
      '<div class="q' + (hint ? ' has-hint' : '') + '"><span class="q-num">' +
      numLabel(idx) +
      '</span><span class="q-body"><span class="q-expr">' +
      exprHTML(q, showAnswer) +
      '</span>' +
      (hint ? '<span class="q-hint">' + esc(hint) + '</span>' : '') +
      '</span></div>'
    )
  }

  /*
   * 每 GROUP 题一组，组间画一条虚线：孩子一次做一组，错 1 题以内算过关，
   * 错 2 题及以上再做下一组。虚线占一条 0 高的网格行，正好落在两行题目
   * 之间，不额外占纵向空间；组末不满一行时（如 3 列的第 ⑩ 题）余下格子
   * 空着，下一组从新的一行开始。
   */
  var GROUP = 10

  function segmentsOf(list) {
    var segs = []
    for (var i = 0; i < list.length; i += GROUP) {
      segs.push(list.slice(i, i + GROUP))
    }
    return segs
  }

  function pageHTML(opts) {
    var idx = opts.startIdx
    var rowMM = opts.rowMM.toFixed(1) + 'mm'
    var tracks = []
    var cells = opts.segments
      .map(function (seg) {
        tracks.push('repeat(' + Math.ceil(seg.length / opts.cols) + ',' + rowMM + ')')
        return seg
          .map(function (q) {
            return cellHTML(q, idx++, opts.showAnswer, opts.stepHint, opts.vertical)
          })
          .join('')
      })
      .join('<div class="group-rule"></div>')
    return (
      '<section class="sheet' + (opts.vertical ? ' sheet-v' : '') + (opts.showAnswer ? ' sheet-ans' : '') + '" data-cols="' + opts.cols + '">' +
      '<header class="sheet-head">' +
      '<div class="sheet-title">' + esc(opts.title) + '</div>' +
      metaHTML() +
      '</header>' +
      '<div class="sheet-grid" style="--cols:' + opts.cols +
      ';grid-template-rows:' + tracks.join(' 0 ') + '">' + cells + '</div>' +
      '<footer class="sheet-foot">' +
      opts.footPrefix + '第 ' + opts.pageNo + ' 页 / 共 ' + opts.pageTotal + ' 页' +
      '</footer>' +
      '</section>'
    )
  }

  /*
   * 按整组分页，一组 10 题不会被拆到两页上。每页放得下的组数由行数决定
   * （2 列一组 5 行、3 列 4 行、4 列 3 行）；页数不变的前提下把组摊匀，
   * 免得最后一页只剩零星一组，卷面各页疏密一致。
   */
  function paginate(list, rowsPerPage, cols) {
    var groups = segmentsOf(list)
    var perPage = Math.max(1, Math.floor(rowsPerPage / Math.ceil(GROUP / cols)))
    var k = Math.ceil(groups.length / perPage) || 1
    var base = Math.floor(groups.length / k)
    var extra = groups.length % k // 前 extra 页各多一组，如 10 组 4 页 → 3+3+2+2
    var pages = []
    var at = 0
    for (var p = 0; p < k; p++) {
      var take = base + (p < extra ? 1 : 0)
      pages.push(groups.slice(at, at + take))
      at += take
    }
    return pages
  }

  /*
   * 行高：题目占不满一页时把剩余高度摊给各行，孩子多点书写空间，
   * 也不至于挤在纸张上三分之一、下面大片空白（实测 20 题 2 列会空 33%）。
   * 上限 ROW_MAX，免得三两道题把行距撑得莫名其妙。
   */
  var ROW_MIN = 15 // mm，与 css/sheet.css 的 grid-auto-rows 对应
  var ROW_MAX = 24
  var AREA_MM = { portrait: 225, landscape: 135 } // 与打印段 min-height 对应

  function rowHeightMM(segments, cols, paper, vertical) {
    var rows = segments.reduce(function (n, seg) {
      return n + Math.ceil(seg.length / cols)
    }, 0) || 1
    var h = AREA_MM[paper] / rows
    /* 向下取到 0.1mm：四舍五入会让 行高×行数 超出内容区，多挤出一张空白页 */
    h = Math.floor(h * 10) / 10
    if (vertical) return Math.max(V_ROW_MIN, Math.min(V_ROW_MAX, h))
    return Math.max(ROW_MIN, Math.min(ROW_MAX, h))
  }

  /* 竖式：一格要写三行数和一行得数，还要留打草稿（进位点）的地方。
     纵向 4 列、每页 6 行（两组 20 题）；横向 5 列、每页 3 行（一组 10 题）；列数选项不管用 */
  var V_ROW_MIN = 37
  var V_ROW_MAX = 50
  var V_COLS = { portrait: 4, landscape: 5 }

  /*
   * 长算式防溢出：先把每格缩到刚好放下，再取整张纸的最小字号统一应用，
   * 保证同一页字号一致。屏幕与打印的栏宽同为 mm 单位，缩放结果一致。
   * 缩到下限仍放不下的（四则运算 4 列会遇到），最后让算式折行——
   * 宁可这一格排得挤一点，也绝不能把算式或答案裁掉。
   */
  var MIN_FONT = 11

  function fitSheet(sheet) {
    /* 竖式和横式分开算：一道长的连加连减不该把旁边的竖式也缩小（孩子要在竖式里写字） */
    fitCells(sheet.querySelectorAll('.q:not(.q-v)'))
    fitCells(sheet.querySelectorAll('.q.q-v'))
  }
  function fitCells(cells) {
    var minSize = Infinity
    Array.prototype.forEach.call(cells, function (cell) {
      var expr = cell.querySelector('.q-expr')
      var size = parseFloat(root.getComputedStyle(expr).fontSize)
      while (cell.scrollWidth > cell.clientWidth + 1 && size > MIN_FONT) {
        size -= 1
        expr.style.fontSize = size + 'px'
      }
      if (size < minSize) minSize = size
    })
    if (minSize === Infinity) return
    Array.prototype.forEach.call(cells, function (cell) {
      cell.querySelector('.q-expr').style.fontSize = minSize + 'px'
    })
    /* 统一字号后仍溢出的格子改为折行显示，保证内容完整 */
    Array.prototype.forEach.call(cells, function (cell) {
      cell.classList.toggle('q-wrap', cell.scrollWidth > cell.clientWidth + 1)
    })
  }

  /* 主入口：把一批题目渲染成若干张练习纸（可选追加同排版的答案页） */
  function render(container, s, questions) {
    var title = s.title || root.SumSum.generator.titleFor(s)
    var vertical = !!s.vertical && questions.some(isVertical)
    var cols = vertical ? V_COLS[s.paper] : s.columns
    var rowsPerPage = vertical ? Math.floor(AREA_MM[s.paper] / V_ROW_MIN) : ROWS[s.paper]
    var pages = paginate(questions, rowsPerPage, cols)
    var html = []
    /* 各页起始题号：均分后每页题数可能不同，不能再用 p × perPage 推算 */
    var startIdx = []
    var acc = 1
    pages.forEach(function (page) {
      startIdx.push(acc)
      page.forEach(function (seg) {
        acc += seg.length
      })
    })

    function sheetsFor(suffix, showAnswer, footPrefix) {
      pages.forEach(function (page, p) {
        html.push(
          pageHTML({
            title: title + suffix,
            segments: page,
            startIdx: startIdx[p],
            cols: cols,
            vertical: vertical,
            rowMM: rowHeightMM(page, cols, s.paper, vertical),
            stepHint: s.stepHint,
            pageNo: p + 1,
            pageTotal: pages.length,
            showAnswer: showAnswer,
            footPrefix: footPrefix
          })
        )
      })
    }

    sheetsFor('', false, '')
    if (s.answerPage) sheetsFor('（答案）', true, '答案 · ')

    container.innerHTML = html.join('')
    root.document.body.classList.toggle('landscape', s.paper === 'landscape')
    Array.prototype.forEach.call(container.querySelectorAll('.sheet'), fitSheet)
  }

  /* 供 beforeprint 调用：页面开着隔天再打印时，把日期刷新为当天 */
  function refreshDates() {
    var nodes = root.document.querySelectorAll('.meta-date')
    Array.prototype.forEach.call(nodes, function (el) {
      el.textContent = todayLabel()
    })
  }

  root.SumSum = root.SumSum || {}
  root.SumSum.render = {
    render: render,
    refreshDates: refreshDates,
    /* 供奥数页等其他纸张类型复用的零件（纯函数，无状态） */
    parts: { esc: esc, todayLabel: todayLabel, numLabel: numLabel, metaHTML: metaHTML }
  }
})(typeof window !== 'undefined' ? window : globalThis)
