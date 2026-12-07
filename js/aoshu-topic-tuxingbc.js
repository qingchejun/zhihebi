/**
 * 知识点「图形找规律（补充）」（对照学而思 1 级第 13 讲好方法 3～6；拆题笔记 docs/xes-1ji/13-图形规律初步.md）。
 * 原课「图形找规律」（几个一组圈一圈、每组多几个、第 N 个）不动，这里只放原课没有的：
 *   第一招 转一转：一个图形每次转同样多（顺时针 / 逆时针），选下一个（rotate）。
 *   第二招 缺谁填谁：九宫格每行同样几样，下一行挪一格（滑滑梯）（latin）。
 *   第三招 叠一叠：每行第 1 个和第 2 个叠起来正好是第 3 个（overlay）。
 * 图都用 SVG 画，只靠线条粗细、黑白区分，黑白打印看得清。
 * key 带全部参数，tools/check-aoshu-gen.js 的 checkTuxingbc 独立重算。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util

  function f2(n) { return +n.toFixed(2) }
  var CIRC = ['①', '②', '③', '④']

  /* ---------------- 单个图形（40×40 一格，中心 20,20） ---------------- */
  var SHAPES = {
    arrow: '<path d="M20 5L30 17H24V35H16V17H10Z" fill="#000"/>',
    corner: '<rect x="5" y="5" width="30" height="30" fill="none" stroke="#000" stroke-width="2"/><rect x="5" y="5" width="15" height="15" fill="#000"/><path d="M20 5V35M5 20H35" stroke="#000" stroke-width="1"/>',
    dot: '<rect x="5" y="5" width="30" height="30" fill="none" stroke="#000" stroke-width="2"/><circle cx="12" cy="12" r="5" fill="#000"/>',
    peak: '<path d="M8 30L20 8L32 30" fill="none" stroke="#000" stroke-width="3.2" stroke-linejoin="round"/>',
    half: '<circle cx="20" cy="20" r="14" fill="none" stroke="#000" stroke-width="2"/><path d="M6 20A14 14 0 0 1 34 20Z" fill="#000"/>'
  }
  var SHAPE_NAME = { arrow: '箭头', corner: '涂黑的那一格', dot: '黑点', peak: '尖头', half: '涂黑的半圆' }
  /* k：转了几步；N = 4 每步 90°，N = 8 每步 45° */
  function shapeAt(shape, k, N, x, y, sc) {
    var ang = (k * 360 / N) % 360
    return '<g transform="translate(' + f2(x) + ' ' + f2(y) + ') scale(' + (sc || 1) + ') rotate(' + ang + ' 20 20)">' + SHAPES[shape] + '</g>'
  }
  function mod(a, n) { return ((a % n) + n) % n }

  function rotateSVG(shape, N, ks, opts, style) {
    var n = ks.length
    var W = Math.max((n + 1) * 50, 4 * 50) + 8
    var s = ['<svg class="fig-tb"' + (style ? ' style="' + style + '"' : '') + ' viewBox="0 0 ' + W + ' ' + (opts ? 116 : 50) + '" width="' + W * 1.5 + '" height="' + (opts ? 116 : 50) * 1.5 + '">']
    ks.forEach(function (k, i) {
      var x = 4 + i * 50
      s.push(shapeAt(shape, k, N, x + 3, 5))
      s.push('<path d="M' + (x + 45) + ' 25h4" stroke="#000" stroke-width="1"/>')
    })
    var qx = 4 + n * 50
    s.push('<rect x="' + (qx + 3) + '" y="5" width="40" height="40" fill="none" stroke="#000" stroke-width="1.2" stroke-dasharray="3 2"/>')
    s.push('<text x="' + (qx + 23) + '" y="32" font-size="20" text-anchor="middle" font-weight="bold">?</text>')
    if (opts) {
      s.push('<text x="4" y="62" font-size="9">选一选：</text>')
      opts.forEach(function (k, i) {
        var x = 4 + i * 50
        s.push('<rect x="' + (x + 3) + '" y="68" width="40" height="40" fill="none" stroke="#000" stroke-width="0.6"/>')
        s.push(shapeAt(shape, k, N, x + 7, 72, 0.8))
        s.push('<text x="' + (x + 23) + '" y="116" font-size="9" text-anchor="middle">' + CIRC[i] + '</text>')
      })
    }
    s.push('</svg>')
    return s.join('')
  }

  /* ---------------- ①转一转 ---------------- */
  function genRotate(s) {
    var d0 = s.difficulty || 'L1'
    var shape = U.pick(d0 === 'L1' ? ['arrow', 'corner', 'dot', 'peak'] : ['arrow', 'corner', 'dot', 'peak', 'half'])
    var N = d0 === 'L3' && shape === 'arrow' ? 8 : 4
    var step = d0 === 'L1' ? (U.rand() < 0.7 ? 1 : -1) : U.pick([1, -1])
    if (N === 8 && U.rand() < 0.5) step *= 3 // 挑战：每次转 3/8 圈
    var n = d0 === 'L1' ? 3 : 4
    var k0 = U.randInt(0, N - 1)
    var ks = []
    for (var i = 0; i < n; i++) ks.push(mod(k0 + i * step, N))
    var right = mod(k0 + n * step, N)
    var opts
    if (N === 4) opts = U.shuffled([0, 1, 2, 3])
    else {
      var pool = [mod(right + 4, N), mod(k0 + (n - 2) * step, N), mod(right - 2 * step, N), mod(right + 1, N), mod(right - 1, N)]
      var others = []
      pool.forEach(function (k) { if (k !== right && others.indexOf(k) < 0) others.push(k) })
      opts = U.shuffled([right].concat(others.slice(0, 3)))
    }
    var ans = opts.indexOf(right) + 1
    var dirTxt = step > 0 ? '顺时针' : '逆时针'
    var amt = N === 4 ? '四分之一圈（90°）' : Math.abs(step) === 1 ? '八分之一圈（45°）' : '八分之三圈（135°）'
    var stem = '下面的图形按规律变化，「?」处应该是哪一个？'
    return {
      topic: 'tuxingbc',
      variant: 'rotate',
      stem: stem,
      stemHTML: stem + '<div>' + rotateSVG(shape, N, ks, opts) + '</div>',
      diagramHTML: '<div class="sol-diagram">' + rotateSVG(shape, N, ks.concat([right]).slice(1), null, 'max-height:12mm;width:auto') + '</div>',
      answer: ans,
      unit: '',
      ansLabel: '答：选',
      ansSuffix: '号。',
      workLabel: '看方向',
      solution: [
        { tag: '想一想', text: '一个图形在变，先看' + SHAPE_NAME[shape] + '朝哪边：第 1 个到第 2 个转了多少、往哪边转。' },
        { tag: '找规律', text: '每次都' + dirTxt + '转' + amt + (step > 0 ? '（和钟表指针走的方向一样）' : '（和钟表指针走的方向相反）') + '。' },
        { tag: '算一算', text: '把最后一个再' + dirTxt + '转' + amt + '，就是' + CIRC[ans - 1] + '。' },
        { tag: '验一验', text: '从第 1 个一路转下来，每一步转的都一样多 ✓' },
        { tag: '答', text: '选 ' + CIRC[ans - 1] + ' 号。' }
      ],
      key: 'rotate:' + shape + ',' + N + ',' + k0 + ',' + step + ',' + n + ':' + opts.join('-')
    }
  }

  /* ---------------- 九宫格里的小图形 ---------------- */
  var GLYPHS = {
    o: { name: '圆', ch: '○', svg: function (x, y, r) { return '<circle cx="' + f2(x) + '" cy="' + f2(y) + '" r="' + f2(r * 0.85) + '" fill="none" stroke="#000" stroke-width="2"/>' } },
    t: { name: '三角形', ch: '△', svg: function (x, y, r) { return '<path d="M' + f2(x) + ' ' + f2(y - r) + 'L' + f2(x + r) + ' ' + f2(y + r * 0.75) + 'H' + f2(x - r) + 'Z" fill="none" stroke="#000" stroke-width="2" stroke-linejoin="round"/>' } },
    s: { name: '正方形', ch: '□', svg: function (x, y, r) { var a = r * 0.78; return '<rect x="' + f2(x - a) + '" y="' + f2(y - a) + '" width="' + f2(2 * a) + '" height="' + f2(2 * a) + '" fill="none" stroke="#000" stroke-width="2"/>' } },
    d: { name: '菱形', ch: '◇', svg: function (x, y, r) { return '<path d="M' + f2(x) + ' ' + f2(y - r) + 'L' + f2(x + r * 0.8) + ' ' + f2(y) + 'L' + f2(x) + ' ' + f2(y + r) + 'L' + f2(x - r * 0.8) + ' ' + f2(y) + 'Z" fill="none" stroke="#000" stroke-width="2"/>' } },
    b: { name: '黑圆', ch: '●', svg: function (x, y, r) { return '<circle cx="' + f2(x) + '" cy="' + f2(y) + '" r="' + f2(r * 0.8) + '" fill="#000"/>' } },
    x: { name: '叉', ch: '×', svg: function (x, y, r) { var a = r * 0.7; return '<path d="M' + f2(x - a) + ' ' + f2(y - a) + 'L' + f2(x + a) + ' ' + f2(y + a) + 'M' + f2(x + a) + ' ' + f2(y - a) + 'L' + f2(x - a) + ' ' + f2(y + a) + '" stroke="#000" stroke-width="2.4"/>' } }
  }
  function gridSVG(cells, style, cell) {
    var n = cells.length, C = cell || 40
    var s = ['<svg class="fig-tb"' + (style ? ' style="' + style + '"' : '') + ' viewBox="0 0 ' + (n * C + 4) + ' ' + (n * C + 4) + '" width="' + (n * C + 4) * 1.5 + '" height="' + (n * C + 4) * 1.5 + '">']
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
      var x = 2 + c * C, y = 2 + r * C, g = cells[r][c]
      s.push('<rect x="' + x + '" y="' + y + '" width="' + C + '" height="' + C + '" fill="none" stroke="#000" stroke-width="1.2"/>')
      if (g === null) s.push('<text x="' + (x + C / 2) + '" y="' + (y + C / 2 + 7) + '" font-size="20" text-anchor="middle" font-weight="bold">?</text>')
      else s.push(GLYPHS[g].svg(x + C / 2, y + C / 2, C * 0.3))
    }
    s.push('</svg>')
    return s.join('')
  }

  /* ---------------- ②缺谁填谁（滑滑梯） ---------------- */
  function genLatin(s) {
    var d0 = s.difficulty || 'L1'
    var n = d0 === 'L3' ? 4 : 3
    var gs = U.shuffled(['o', 't', 's', 'd', 'b', 'x']).slice(0, n)
    var dir = d0 === 'L1' ? 1 : U.pick([1, -1]) // 1：每行往左挪一格（第一个滑到最后）
    var rows = []
    for (var r = 0; r < n; r++) {
      var row = []
      for (var c = 0; c < n; c++) row.push(gs[mod(c + dir * r, n)])
      rows.push(row)
    }
    var br = d0 === 'L1' ? n - 1 : U.randInt(1, n - 1), bc = U.randInt(0, n - 1)
    var ans = rows[br][bc]
    var cells = rows.map(function (row, r) { return row.map(function (g, c) { return r === br && c === bc ? null : g }) })
    var rowHave = cells[br].filter(function (g) { return g !== null }).map(function (g) { return GLYPHS[g].ch }).join('、')
    var colHave = cells.map(function (row) { return row[bc] }).filter(function (g) { return g !== null }).map(function (g) { return GLYPHS[g].ch }).join('、')
    var stem = '按规律，「?」处应该画什么图形？'
    return {
      topic: 'tuxingbc',
      variant: 'latin',
      stem: stem,
      stemHTML: stem + '<div>' + gridSVG(cells) + '</div>',
      diagramHTML: '<div class="sol-diagram">' + gridSVG(rows, 'max-height:16mm;width:auto') + '</div>',
      answer: GLYPHS[ans].ch,
      unit: '',
      ansLabel: '答：「?」处画',
      ansSuffix: '。',
      workLabel: '看一行',
      solution: [
        { tag: '想一想', text: '横着看一行：每行都是 ' + gs.map(function (g) { return GLYPHS[g].ch }).join('、') + ' 这 ' + n + ' 样，下一行是上一行往' + (dir > 0 ? '左' : '右') + '挪一格（' + (dir > 0 ? '第一个滑到最后' : '最后一个滑到最前') + '），像滑滑梯。' },
        { tag: '找规律', text: '「?」这一行已经有 ' + rowHave + '，缺的就是 ' + GLYPHS[ans].ch + '。' },
        { tag: '验一验', text: '竖着看这一列：已经有 ' + colHave + '，也正好缺 ' + GLYPHS[ans].ch + ' ✓' },
        { tag: '答', text: '「?」处画 ' + GLYPHS[ans].ch + '（' + GLYPHS[ans].name + '）。' }
      ],
      key: 'latin:' + rows.map(function (row) { return row.join('') }).join(',') + ':' + br + bc
    }
  }

  /* ---------------- ③叠一叠 ---------------- */
  /* 线条：1 横 2 竖 4 斜线\ 8 斜线/ 16 圆 */
  var STROKES = [1, 2, 4, 8, 16]
  function partsSVG(m, x, y, C, frame) {
    var a = C * 0.12, b = C * 0.88, h = C / 2
    var s = frame === false ? [] : ['<rect x="' + f2(x) + '" y="' + f2(y) + '" width="' + C + '" height="' + C + '" fill="none" stroke="#000" stroke-width="1.2"/>']
    if (m & 1) s.push('<path d="M' + f2(x + a) + ' ' + f2(y + h) + 'H' + f2(x + b) + '" stroke="#000" stroke-width="2"/>')
    if (m & 2) s.push('<path d="M' + f2(x + h) + ' ' + f2(y + a) + 'V' + f2(y + b) + '" stroke="#000" stroke-width="2"/>')
    if (m & 4) s.push('<path d="M' + f2(x + a) + ' ' + f2(y + a) + 'L' + f2(x + b) + ' ' + f2(y + b) + '" stroke="#000" stroke-width="2"/>')
    if (m & 8) s.push('<path d="M' + f2(x + b) + ' ' + f2(y + a) + 'L' + f2(x + a) + ' ' + f2(y + b) + '" stroke="#000" stroke-width="2"/>')
    if (m & 16) s.push('<circle cx="' + f2(x + h) + '" cy="' + f2(y + h) + '" r="' + f2(C * 0.22) + '" fill="none" stroke="#000" stroke-width="2"/>')
    return s.join('')
  }
  function overlaySVG(cells, opts, style) {
    var C = 40, n = cells.length
    var W = n * C + 4 + (opts ? 104 : 0), H = n * C + 4
    var s = ['<svg class="fig-tb"' + (style ? ' style="' + style + '"' : '') + ' viewBox="0 0 ' + W + ' ' + H + '" width="' + W * 1.5 + '" height="' + H * 1.5 + '">']
    cells.forEach(function (row, r) {
      row.forEach(function (m, c) {
        var x = 2 + c * C, y = 2 + r * C
        if (m === null) {
          s.push('<rect x="' + x + '" y="' + y + '" width="' + C + '" height="' + C + '" fill="none" stroke="#000" stroke-width="1.2"/>')
          s.push('<text x="' + (x + C / 2) + '" y="' + (y + C / 2 + 7) + '" font-size="20" text-anchor="middle" font-weight="bold">?</text>')
        } else s.push(partsSVG(m, x, y, C))
      })
    })
    if (opts) {
      var ox = n * C + 14
      opts.forEach(function (m, i) {
        var x = ox + (i % 2) * 46, y = 6 + Math.floor(i / 2) * 58
        s.push(partsSVG(m, x, y, 36))
        s.push('<text x="' + (x + 18) + '" y="' + (y + 48) + '" font-size="9" text-anchor="middle">' + CIRC[i] + '</text>')
      })
    }
    s.push('</svg>')
    return s.join('')
  }
  function bits(m) { return STROKES.filter(function (b) { return m & b }) }
  var SNAME = { 1: '横线', 2: '竖线', 4: '斜线「\\」', 8: '斜线「/」', 16: '圆' }
  function names(m) { return bits(m).map(function (b) { return SNAME[b] }).join('、') }

  function genOverlay(s) {
    var d0 = s.difficulty || 'L1'
    var rows = [], seen = {}
    for (var r = 0; r < 3; r++) {
      var pool = U.shuffled(STROKES.slice())
      var na = d0 === 'L1' ? 1 : U.randInt(1, 2), nb = d0 === 'L1' ? 1 : U.randInt(1, 3 - na)
      var A = 0, B = 0
      pool.slice(0, na).forEach(function (b) { A |= b })
      pool.slice(na, na + nb).forEach(function (b) { B |= b })
      var key = A + '|' + B
      if (seen[key] || seen[B + '|' + A]) return null
      seen[key] = 1
      rows.push([A, B, A | B])
    }
    /* 每行的叠好的图都不一样，免得看成「缺谁填谁」 */
    if (rows[0][2] === rows[1][2] || rows[1][2] === rows[2][2] || rows[0][2] === rows[2][2]) return null
    var bc = d0 === 'L3' ? U.randInt(0, 2) : 2
    var br = 2
    var right = rows[br][bc]
    var other = bc === 2 ? null : rows[br][1 - bc]
    var cand = []
    function add(m) { if (m && m !== right && cand.indexOf(m) < 0 && m < 32) cand.push(m) }
    if (bc === 2) {
      add(rows[br][0]); add(rows[br][1])
      bits(right).forEach(function (b) { add(right & ~b) })
      U.shuffled(STROKES.slice()).forEach(function (b) { if (!(right & b)) add(right | b) })
    } else {
      add(rows[br][2]); add(other)
      U.shuffled(STROKES.slice()).forEach(function (b) { if (!(right & b) && !(other & b)) add(right | b) })
      bits(right).forEach(function (b) { add(right & ~b) })
      U.shuffled(STROKES.slice()).forEach(function (b) { if (!(right & b)) add(right | b) })
    }
    if (cand.length < 3) return null
    var opts = U.shuffled([right].concat(cand.slice(0, 3)))
    var ans = opts.indexOf(right) + 1
    var cells = rows.map(function (row, r) { return row.map(function (m, c) { return r === br && c === bc ? null : m }) })
    var r0 = rows[0]
    var calc = bc === 2 ? '第 3 行：' + names(rows[2][0]) + ' 叠上 ' + names(rows[2][1]) + '，就是 ' + names(right) + '。' :
      '第 3 行叠好的是 ' + names(rows[2][2]) + '，去掉第 ' + (2 - bc) + ' 个的 ' + names(other) + '，剩下 ' + names(right) + '。'
    var stem = '按规律，「?」处应该是哪一个？'
    return {
      topic: 'tuxingbc',
      variant: 'overlay',
      stem: stem,
      stemHTML: stem + '<div>' + overlaySVG(cells, opts) + '</div>',
      diagramHTML: '<div class="sol-diagram">' + overlaySVG(rows, null, 'max-height:16mm;width:auto') + '</div>',
      answer: ans,
      unit: '',
      ansLabel: '答：选',
      ansSuffix: '号。',
      workLabel: '叠一叠',
      solution: [
        { tag: '想一想', text: '横着看一行，三个图都不一样，不是缺谁填谁；看看第 3 个是不是前两个叠起来。' },
        { tag: '找规律', text: '第 1 行：' + names(r0[0]) + ' 叠上 ' + names(r0[1]) + '，正好是第 3 个 —— 每行第 1 个 + 第 2 个 = 第 3 个。' },
        { tag: '算一算', text: calc },
        { tag: '验一验', text: '第 2 行也照样叠一叠，对得上 ✓' },
        { tag: '答', text: '选 ' + CIRC[ans - 1] + ' 号。' }
      ],
      key: 'overlay:' + rows.map(function (row) { return row.join('-') }).join(',') + ':' + br + bc + ':' + opts.join('-')
    }
  }

  var TUXINGBC = {
    id: 'tuxingbc',
    no: '16',
    stage: 'L1',
    name: '图形找规律（补充）',
    lesson: {
      v2: true,
      type: 'method',
      title: '图形找规律补充 · 方法讲解',
      goal: '会看图形往哪边转，会在九宫格里横着看一行：缺谁填谁，或者叠一叠。',
      think: {
        q: '按 ○●●○○○●●●● 的规律一直画下去，接下来的 3 颗珠子是什么？',
        a: '○○○。一组一组数：1 颗白、2 颗黑、3 颗白、4 颗黑 —— 每组多 1 颗，白黑轮流；下一组是 5 颗白珠，先画的 3 颗都是 ○。'
      },
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '「图形找规律」学过几个一组圈一圈。可有的图形不是重复：箭头一会儿朝上、一会儿朝右 —— 它在转！还有的排成九宫格，要一行一行地看。'
          ],
          figHTML: rotateSVG('arrow', 4, [0, 1, 2], null, 'height:11mm;width:auto')
        },
        {
          kind: 'move',
          name: '转一转',
          tip: '一个图形在变，先看它朝哪边：每次转多少、往哪边转。',
          steps: [
            '看第 1 个到第 2 个：转了几分之一圈？',
            '往哪边转：和钟表指针走的方向一样，是顺时针；反过来是逆时针。',
            '把最后一个照样再转一次。'
          ],
          pitfall: '先看准是顺时针还是逆时针，再找选项；方框里的黑点只走位置，方框不动。',
          figHTML: rotateSVG('corner', 4, [0, 1, 2], null, 'height:14mm;width:auto'),
          variants: ['rotate']
        },
        {
          kind: 'move',
          name: '缺谁填谁',
          tip: '九宫格横着看一行：每行都是同样几样，只是换了位置。',
          steps: [
            '看第 1 行有哪几样。',
            '下一行是上一行挪了一格（像滑滑梯，第一个滑到最后）。',
            '「?」那一行已经有的划掉，缺谁就填谁；竖着看一列再验一验。'
          ],
          pitfall: '每行每列，每样只出现一次。',
          figHTML: gridSVG([['o', 't', 's'], ['t', 's', 'o'], ['s', 'o', null]], 'height:22mm;width:auto'),
          variants: ['latin']
        },
        {
          kind: 'move',
          name: '叠一叠',
          tip: '一行里三个图都不一样？看看第 3 个是不是前两个叠起来。',
          steps: [
            '看第 1 行：第 1 个、第 2 个的线条合在一起，是不是正好是第 3 个。',
            '第 2 行验一验，规律对了再算「?」。',
            '「?」在第 3 个就叠起来；在前面就从叠好的里面去掉另一个。'
          ],
          pitfall: '叠起来的线条一根都不能少，也不能多。',
          figHTML: overlaySVG([[1, 2, 3], [4, 16, 20], [8, 1, null]], null, 'height:22mm;width:auto'),
          variants: ['overlay']
        },
        {
          kind: 'pick',
          heading: '用哪一招？',
          rows: [
            ['一个图形，朝向在变', '转一转', ['rotate']],
            ['九宫格，每行都是同样几样', '缺谁填谁', ['latin']],
            ['九宫格，每行三个都不一样', '叠一叠', ['overlay']]
          ]
        },
        { kind: 'chant', chant: '一个图形看方向，顺着逆着转一样；九宫格里横着看，缺谁填谁叠一叠。' }
      ]
    },
    variants: [
      {
        id: 'rotate',
        setting: 'vTbRot',
        label: '转一转（选下一个）',
        idea: '先看第 1 个到第 2 个转了多少、往哪边（和钟表指针一样是顺时针），最后一个照样再转一次。',
        gen: genRotate
      },
      {
        id: 'latin',
        setting: 'vTbLatin',
        label: '缺谁填谁（九宫格）',
        idea: '横着看一行，每行都是同样几样、挪了一格；「?」这一行缺谁就填谁，竖着看一列再验一验。',
        gen: genLatin
      },
      {
        id: 'overlay',
        setting: 'vTbOver',
        label: '叠一叠（九宫格）',
        idea: '每行第 1 个和第 2 个的线条叠在一起，正好是第 3 个；「?」在前面就从叠好的里去掉另一个。',
        def: false,
        gen: genOverlay
      }
    ],
    generate: function (s) {
      return U.generateFrom(TUXINGBC.variants, s)
    },
    titleFor: function (s) {
      return '图形找规律补充练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    }
  }

  TUXINGBC._svg = { rotateSVG: rotateSVG, gridSVG: gridSVG, overlaySVG: overlaySVG, shapeAt: shapeAt, partsSVG: partsSVG }
  root.SumSum.aoshu.topics.tuxingbc = TUXINGBC
  root.SumSum.aoshu.topicList.push(TUXINGBC)
})(typeof window !== 'undefined' ? window : globalThis)
