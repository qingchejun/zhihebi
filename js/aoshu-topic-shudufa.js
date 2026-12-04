/**
 * 知识点「B15 数独」（L1 补充，对照学而思 1 级第 10 讲好方法 3「四宫标准数独」，拆题笔记 docs/xes-1ji/10-方格中的秘密.md）。
 *
 * 只讲普通的四宫、六宫数独（2026-12-04 站长定：变形数独——区域拐弯、斜线、加法框——先不讲，常规的先掌握好）。
 * 三招和数独板块「提示」按钮同一套说法（js/shudu-core.js 的 nextStep / stepText）：
 *   ① 缺几填几：一行（列、宫）只空一格；② 宫排除：盯住一个数，宫里只剩一格能放；③ 唯一余数：盯住一个格，只剩一个数能填。
 *
 * 和数独游戏板块（shudu.html）的分工：那边是玩，整盘填；这边教方法，卷子上只出单步判断，不再印整盘。
 * 复用 js/shudu-core.js：board('s4' / 's6')、candidates、digTo（传入 U.rand，讲解页例题能钉死）。
 *
 * 变式：①queji 缺几填几 ②gongpai 宫排除 ③yushu 唯一余数 ④xian 先填哪一格（def: false）。
 * 盘：入门全是四宫，提高四宫、六宫各一半，挑战全是六宫。
 * key：变式缩写 : 难度 : 盘（s4/s6）: 题面（每格一位数，0 = 空）: 标记格 [: 问的数 / 答案格]。check-aoshu-gen.js 的 checkShudufa
 * 从 key 读回来，用另写的回溯数出只有一个解、核对答案和「这一步只靠这一招」，再读题干 SVG 的数字和 key 对上。
 */
(function (root) {
  'use strict'

  if (!(root.SumSum && root.SumSum.shudu) && typeof require === 'function') require('./shudu-core.js')
  var U = root.SumSum.aoshu.util
  var SD = root.SumSum.shudu
  var LET = ['A', 'B', 'C', 'D', 'E', 'F']

  function f2(x) { return Math.round(x * 100) / 100 }
  function listNums(o) { return Object.keys(o).map(Number).sort(function (a, b) { return a - b }).join('、') }

  /* ---------------- 盘 ---------------- */

  /* units 顺序：n 行、n 列、n 宫（shudu-core 的 board） */
  function B(shape) { return SD.board(shape) }
  function rcOf(Bd, i) { return [Math.floor(i / Bd.n), i % Bd.n] }
  function cellName(Bd, i) { var p = rcOf(Bd, i); return '第 ' + (p[0] + 1) + ' 行第 ' + (p[1] + 1) + ' 格' }
  function kindOf(Bd, u) { return u < Bd.n ? 'row' : u < 2 * Bd.n ? 'col' : 'box' }
  function unitName(Bd, u) {
    var k = kindOf(Bd, u)
    if (k === 'row') return '第 ' + (u + 1) + ' 行'
    if (k === 'col') return '第 ' + (u - Bd.n + 1) + ' 列'
    return '这个宫'
  }
  function unitsOf(Bd, i) {
    var out = []
    Bd.units.forEach(function (u, k) { if (u.indexOf(i) >= 0) out.push(k) })
    return out
  }
  function empties(g, u) { return u.filter(function (x) { return !g[x] }) }
  function shapeName(shape) { return shape === 's6' ? '六宫' : '四宫' }
  function rule(shape) {
    var n = shape === 's6' ? 6 : 4
    return shapeName(shape) + '数独：填 1～' + n + '，每行、每列、每个宫（粗线围成的' + (shape === 's6' ? ' 2 行 3 列的方块' : '方块') + '）里都不重复。'
  }

  /* 缺几填几：i 所在的某一行（列、宫）只剩 i 一个空格。返回那个 unit（行、列、宫的顺序），没有返回 -1 */
  function queUnit(Bd, g, i) {
    var us = unitsOf(Bd, i)
    for (var k = 0; k < us.length; k++) if (empties(g, Bd.units[us[k]]).length === 1) return us[k]
    return -1
  }
  /* v 在 i 所在的某一行（列、宫）里只有 i 能放 */
  function hiddenUnits(Bd, g, i, v) {
    var out = []
    unitsOf(Bd, i).forEach(function (u) {
      var U0 = Bd.units[u]
      if (U0.some(function (x) { return g[x] === v })) return
      var spots = U0.filter(function (x) { return !g[x] && SD.candidates(Bd, g, x).indexOf(v) >= 0 })
      if (spots.length === 1 && spots[0] === i) out.push(u)
    })
    return out
  }
  function anyHidden(Bd, g, i) {
    var cs = SD.candidates(Bd, g, i)
    for (var k = 0; k < cs.length; k++) if (hiddenUnits(Bd, g, i, cs[k]).length) return true
    return false
  }
  /* 唯一余数的说法：行、列、宫里各有哪些数（同一个数只记在第一个看到它的地方） */
  function seenParts(Bd, g, i) {
    var seen = {}
    var parts = []
    unitsOf(Bd, i).forEach(function (u) {
      var got = {}
      Bd.units[u].forEach(function (x) { if (g[x] && !seen[g[x]]) { seen[g[x]] = 1; got[g[x]] = 1 } })
      if (Object.keys(got).length) parts.push({ u: u, nums: got })
    })
    return parts
  }

  function dig(shape, target) {
    var d = SD.digTo(B(shape), U.rand, target)
    return d.clues === target ? d : null
  }

  /* ---------------- 画盘（黑白打印：细虚线是格子，粗实线是宫的边） ---------------- */

  function svgGrid(Bd, o) {
    /* o: { puzzle, fill（答案图：填上去的数）, marks{ i: 字 }, circle（圈出的格）, boxOutline（涂灰问的那个宫）, shade[] } */
    var n = Bd.n
    var C = n === 6 ? 18 : 24
    var PAD = 3
    var W = n * C + PAD * 2
    var cls = o.cls == null ? (n === 6 ? 'fig-sd6' : 'fig-sd') : o.cls
    var k = o.scale || 1.7
    var bh = 2, bw = n === 6 ? 3 : 2
    var p = ['<svg' + (cls ? ' class="' + cls + '"' : '') + ' viewBox="0 0 ' + W + ' ' + W + '" width="' + f2(W * k) + '" height="' + f2(W * k) + '">']
    if (o.shade) o.shade.forEach(function (i) {
      var q = rcOf(Bd, i)
      p.push('<rect x="' + (PAD + q[1] * C) + '" y="' + (PAD + q[0] * C) + '" width="' + C + '" height="' + C + '" fill="#ddd"/>')
    })
    /* 宫排除题问的那个宫：涂浅灰（虚线框会压住宫边上的数） */
    if (o.boxOutline != null) Bd.units[o.boxOutline].forEach(function (i) {
      var q = rcOf(Bd, i)
      p.push('<rect class="bx" x="' + (PAD + q[1] * C) + '" y="' + (PAD + q[0] * C) + '" width="' + C + '" height="' + C + '" fill="#e4e4e4"/>')
    })
    var thin = [], thick = []
    for (var a = 1; a < n; a++) {
      var x = PAD + a * C
      ;(a % bw === 0 ? thick : thin).push('M' + x + ' ' + PAD + ' L' + x + ' ' + (PAD + n * C))
      ;(a % bh === 0 ? thick : thin).push('M' + PAD + ' ' + x + ' L' + (PAD + n * C) + ' ' + x)
    }
    p.push('<path d="' + thin.join(' ') + '" stroke="#000" stroke-width="0.6" stroke-dasharray="2 2" fill="none"/>')
    p.push('<path d="' + thick.join(' ') + '" stroke="#000" stroke-width="1.8" fill="none"/>')
    p.push('<rect x="' + PAD + '" y="' + PAD + '" width="' + n * C + '" height="' + n * C + '" fill="none" stroke="#000" stroke-width="2.2"/>')
    var fs = n === 6 ? 12 : 15
    for (var j = 0; j < n * n; j++) {
      var q2 = rcOf(Bd, j)
      var cx = PAD + q2[1] * C + C / 2
      var cy = PAD + q2[0] * C + C / 2
      if (o.puzzle && o.puzzle[j]) {
        p.push('<text class="d" data-i="' + j + '" x="' + cx + '" y="' + f2(cy + fs * 0.35) + '" font-size="' + fs + '" font-weight="700" text-anchor="middle">' + o.puzzle[j] + '</text>')
      } else if (o.fill && o.fill[j]) {
        p.push('<text class="f" data-i="' + j + '" x="' + cx + '" y="' + f2(cy + fs * 0.35) + '" font-size="' + (fs - 1) + '" text-anchor="middle">' + o.fill[j] + '</text>')
      } else if (o.marks && o.marks[j]) {
        p.push('<text class="mk" data-i="' + j + '" x="' + cx + '" y="' + f2(cy + fs * 0.3) + '" font-size="' + (fs - 2) + '" text-anchor="middle">' + o.marks[j] + '</text>')
      }
      if (o.circle === j) p.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + f2(C * 0.38) + '" fill="none" stroke="#000" stroke-width="1"/>')
    }
    p.push('</svg>')
    return p.join('')
  }

  /* 盘型：入门四宫，提高一半一半，挑战六宫 */
  function pickShape(d) {
    if (d === 'L1') return 's4'
    if (d === 'L3') return 's6'
    return U.rand() < 0.5 ? 's4' : 's6'
  }
  /* 挖到几个提示：题型 × 盘型 × 难度 */
  var CLUES = {
    queji: { s4: { L1: [8, 9], L2: [7, 8] }, s6: { L2: [20, 22], L3: [17, 19] } },
    gongpai: { s4: { L1: [7, 8], L2: [6, 7] }, s6: { L2: [17, 19], L3: [14, 16] } },
    yushu: { s4: { L1: [8, 8], L2: [7, 7] }, s6: { L2: [18, 20], L3: [15, 17] } },
    xian: { s4: { L1: [8, 8], L2: [7, 7] }, s6: { L2: [17, 19], L3: [15, 16] } }
  }
  function clues(kind, shape, d) {
    var r = CLUES[kind][shape][d]
    return U.randInt(r[0], r[1])
  }

  /* 要「只能靠这一招」的题型，一次挖盘不一定碰得上，多挖几盘 */
  function retry(fn) {
    return function (s) {
      for (var t = 0; t < 12; t++) {
        var q = fn(s)
        if (q) return q
      }
      return null
    }
  }

  /* ---------------- 变式①：缺几填几 ---------------- */

  function genQueji(s) {
    var d = s.difficulty || 'L1'
    var shape = pickShape(d)
    var Bd = B(shape)
    var n = Bd.n
    var dg = dig(shape, clues('queji', shape, d))
    if (!dg) return null
    var g = dg.puzzle, sol = dg.solution
    var twoStep = d === 'L3'
    var pool = []
    for (var i = 0; i < n * n; i++) {
      if (g[i]) continue
      var qu = queUnit(Bd, g, i)
      if (!twoStep && qu >= 0) {
        /* 入门：行只空一格；提高：列或宫只空一格（行里还空着好几格，要换个方向看） */
        if (d === 'L1' && kindOf(Bd, qu) !== 'row') continue
        if (d === 'L2' && (kindOf(Bd, qu) === 'row' || empties(g, Bd.units[Math.floor(i / n)]).length < 2)) continue
        pool.push({ i: i, u: qu })
      }
      if (twoStep && qu < 0) {
        /* 挑战（六宫）：同一行（列、宫）里另一格先缺几填几，填上以后 ★ 才只空一格 */
        var us = unitsOf(Bd, i)
        for (var a = 0; a < us.length; a++) {
          var em = empties(g, Bd.units[us[a]])
          if (em.length !== 2) continue
          var j = em[0] === i ? em[1] : em[0]
          var qj = queUnit(Bd, g, j)
          if (qj < 0) continue
          pool.push({ i: i, j: j, qj: qj, u: us[a] })
          break
        }
      }
    }
    if (!pool.length) return null
    var pk = U.pick(pool)
    var star = pk.i
    var v = sol[star]
    var marks = {}
    marks[star] = '★'
    var stem = rule(shape) + '★ 这一格填几？'
    var steps = []
    function has(gg, u) { var o = {}; Bd.units[u].forEach(function (x) { if (gg[x]) o[gg[x]] = 1 }); return listNums(o) }
    if (!twoStep) {
      steps.push({ tag: '想一想', text: '★ 的行、列、宫里，哪一个只空一格？' + unitName(Bd, pk.u) + '已经有 ' + has(g, pk.u) + '。' })
      steps.push({ tag: '缺几填几', text: '1～' + n + ' 里只缺 ' + v + ' → ★ 填 ' + v + '。' })
      if (d === 'L2') steps.push({ tag: '小心陷阱', text: '★ 那一行还空着 ' + empties(g, Bd.units[Math.floor(star / n)]).length + ' 格，只看行定不下来，要换个方向看。' })
    } else {
      var g2 = g.slice()
      g2[pk.j] = sol[pk.j]
      steps.push({ tag: '想一想', text: '★ 的行、列、宫都还空两格以上，先填旁边只空一格的地方。' })
      steps.push({ tag: '缺几填几', text: cellName(Bd, pk.j) + '：' + unitName(Bd, pk.qj) + '已经有 ' + has(g, pk.qj) + '，只缺 ' + sol[pk.j] + ' → 填 ' + sol[pk.j] + '。' })
      steps.push({ tag: '缺几填几', text: '这下' + unitName(Bd, pk.u) + '有 ' + has(g2, pk.u) + '，只缺 ' + v + ' → ★ 填 ' + v + '。' })
    }
    steps.push({ tag: '答', text: '★ 填 ' + v + '。' })
    return {
      topic: 'shudufa',
      variant: 'queji',
      stem: stem,
      stemHTML: stem + '<div>' + svgGrid(Bd, { puzzle: g, marks: marks }) + '</div>',
      answer: v,
      unit: '',
      workLabel: '先看',
      ansLabel: '答：★ 填',
      ansSuffix: '。',
      solution: steps,
      key: 'qj:' + d + ':' + shape + ':' + g.join('') + ':' + star
    }
  }

  /* ---------------- 变式②：宫排除（盯住一个数） ---------------- */

  function genGongpai(s) {
    var d = s.difficulty || 'L1'
    var shape = pickShape(d)
    var Bd = B(shape)
    var n = Bd.n
    var dg = dig(shape, clues('gongpai', shape, d))
    if (!dg) return null
    var g = dg.puzzle
    var pool = []
    for (var b = 2 * n; b < 3 * n; b++) {
      var cells = Bd.units[b]
      var em = empties(g, cells)
      /* 入门宫里空 2 格，往上空 3 格以上（要划掉的多）；六宫一个宫最多标 4 格 */
      if (em.length < (d === 'L1' ? 2 : 3) || em.length > 4) continue
      for (var v = 1; v <= n; v++) {
        if (cells.some(function (x) { return g[x] === v })) continue
        var ok = em.filter(function (x) {
          return !Bd.units[Math.floor(x / n)].some(function (y) { return g[y] === v }) && !Bd.units[n + x % n].some(function (y) { return g[y] === v })
        })
        if (ok.length !== 1) continue
        var tgt = ok[0]
        /* 这一步要真靠宫排除：那一格不是只空一格，也不是只剩一个数（不然别的招就够了） */
        if (queUnit(Bd, g, tgt) >= 0 || SD.candidates(Bd, g, tgt).length === 1) continue
        pool.push({ b: b, v: v, em: em, tgt: tgt })
      }
    }
    if (!pool.length) return null
    var pk = U.pick(pool)
    var marks = {}
    pk.em.forEach(function (x, k) { marks[x] = LET[k] })
    var who = LET[pk.em.indexOf(pk.tgt)]
    var lines = pk.em.map(function (x, k) {
      if (x === pk.tgt) return LET[k] + '：行、列里都没有 ' + pk.v + '，能放'
      var r = Math.floor(x / n), c = x % n
      if (Bd.units[r].some(function (y) { return g[y] === pk.v })) return LET[k] + '：第 ' + (r + 1) + ' 行已经有 ' + pk.v + '，不行'
      return LET[k] + '：第 ' + (c + 1) + ' 列已经有 ' + pk.v + '，不行'
    })
    var letters = pk.em.map(function (x, k) { return LET[k] }).join('、')
    var stem = rule(shape) + '涂灰的宫还没有 ' + pk.v + '，' + pk.v + ' 应该填在 ' + letters + ' 哪一格？'
    return {
      topic: 'shudufa',
      variant: 'gongpai',
      stem: stem,
      stemHTML: stem + '<div>' + svgGrid(Bd, { puzzle: g, marks: marks, boxOutline: pk.b }) + '</div>',
      answer: who,
      unit: '',
      workLabel: '划一划',
      ansLabel: '答：' + pk.v + ' 填在',
      ansSuffix: '格。',
      solution: [
        { tag: '想一想', text: '盯住 ' + pk.v + '：宫里每个空格，看它的行、列里有没有 ' + pk.v + '，有就划掉。' },
        { tag: '宫排除', text: lines.join('；') + '。' },
        { tag: '答', text: pk.v + ' 填在 ' + who + ' 格。' }
      ],
      key: 'gp:' + d + ':' + shape + ':' + g.join('') + ':' + pk.em.join(',') + ':' + pk.v
    }
  }

  /* ---------------- 变式③：唯一余数（盯住一个格） ---------------- */

  function genYushu(s) {
    var d = s.difficulty || 'L1'
    var shape = pickShape(d)
    var Bd = B(shape)
    var n = Bd.n
    var dg = dig(shape, clues('yushu', shape, d))
    if (!dg) return null
    var g = dg.puzzle, sol = dg.solution
    var pool = []
    for (var i = 0; i < n * n; i++) {
      if (g[i] || queUnit(Bd, g, i) >= 0) continue
      if (SD.candidates(Bd, g, i).length !== 1) continue
      /* 少看哪一方面（行 / 列 / 宫）就定不下来：入门至少两方面，往上三方面缺一不可 */
      var us = unitsOf(Bd, i)
      var need = us.filter(function (u) {
        var others = {}
        us.forEach(function (u2) { if (u2 !== u) Bd.units[u2].forEach(function (x) { if (g[x]) others[g[x]] = 1 }) })
        return Object.keys(others).length < n - 1
      }).length
      if (need < (d === 'L1' ? 2 : 3)) continue
      pool.push(i)
    }
    if (!pool.length) return null
    var star = U.pick(pool)
    var v = sol[star]
    var marks = {}
    marks[star] = '★'
    var parts = seenParts(Bd, g, star).map(function (p) { return unitName(Bd, p.u) + '有 ' + listNums(p.nums) })
    var stem = rule(shape) + '★ 这一格填几？'
    return {
      topic: 'shudufa',
      variant: 'yushu',
      stem: stem,
      stemHTML: stem + '<div>' + svgGrid(Bd, { puzzle: g, marks: marks }) + '</div>',
      answer: v,
      unit: '',
      workLabel: '划一划',
      ansLabel: '答：★ 填',
      ansSuffix: '。',
      solution: [
        { tag: '想一想', text: '★ 的行、列、宫都空着两格以上，缺几填几用不上。盯住 ★：把它的行、列、宫里有的数都划掉。' },
        { tag: '唯一余数', text: parts.join('，') + ' → 1～' + n + ' 只剩 ' + v + '。' },
        { tag: '小心陷阱', text: '只看一行或一列会剩好几个数，行、列、宫三方面都要看。' },
        { tag: '答', text: '★ 填 ' + v + '。' }
      ],
      key: 'ys:' + d + ':' + shape + ':' + g.join('') + ':' + star
    }
  }

  /* ---------------- 变式④：先填哪一格 ---------------- */

  function genXian(s) {
    var d = s.difficulty || 'L1'
    var shape = pickShape(d)
    var Bd = B(shape)
    var n = Bd.n
    var dg = dig(shape, clues('xian', shape, d))
    if (!dg) return null
    var g = dg.puzzle, sol = dg.solution
    var good = [], bad = []
    for (var i = 0; i < n * n; i++) {
      if (g[i] || queUnit(Bd, g, i) >= 0) continue
      var cs = SD.candidates(Bd, g, i)
      if (cs.length === 1) good.push(i)
      else if (!anyHidden(Bd, g, i)) bad.push(i)
    }
    if (!good.length || bad.length < 2) return null
    var gi = U.pick(good)
    var cells = U.shuffled([gi].concat(U.shuffled(bad).slice(0, 2)))
    var marks = {}
    cells.forEach(function (x, k) { marks[x] = LET[k] })
    var who = LET[cells.indexOf(gi)]
    var v = sol[gi]
    var lines = cells.map(function (x, k) {
      var cs2 = SD.candidates(Bd, g, x)
      var parts = seenParts(Bd, g, x).map(function (p) { return unitName(Bd, p.u).replace('这个宫', '宫里') + '有 ' + listNums(p.nums) })
      return LET[k] + '：' + parts.join('，') + ' → ' + (cs2.length === 1 ? '只剩 ' + cs2[0] : '还剩 ' + cs2.join('、') + '，定不下来')
    })
    var stem = rule(shape) + 'A、B、C 三格里，哪一格现在就能填？填几？'
    return {
      topic: 'shudufa',
      variant: 'xian',
      stem: stem,
      stemHTML: stem + '<div>' + svgGrid(Bd, { puzzle: g, marks: marks }) + '</div>',
      answer: who + ' 格，填 ' + v,
      unit: '',
      ansLabel: '答：',
      ansSuffix: '',
      ansFields: ['能先填的格', '填几'],
      solution: [
        { tag: '想一想', text: '三格都空着两格以上，挨个用唯一余数：把行、列、宫里有的数划掉，看谁只剩一个。' },
        { tag: '唯一余数', text: lines.join('；') + '。' },
        { tag: '答', text: '先填 ' + who + ' 格，填 ' + v + '。' }
      ],
      key: 'xf:' + d + ':' + shape + ':' + g.join('') + ':' + cells.join(',') + ':' + gi
    }
  }

  /* ---------------- 讲解页插图 ---------------- */

  var B4 = B('s4')
  var B6 = B('s6')
  function rowFig(vals, note) {
    var p = ['<svg viewBox="0 0 110 40" width="165" height="60">']
    p.push('<rect x="3" y="3" width="96" height="24" fill="none" stroke="#000" stroke-width="2"/>')
    p.push('<path d="M27 3 L27 27 M75 3 L75 27" stroke="#000" stroke-width="0.6" stroke-dasharray="2 2"/><path d="M51 3 L51 27" stroke="#000" stroke-width="2"/>')
    vals.forEach(function (v, k) {
      var q = v === '?' || v === '★'
      p.push('<text x="' + (15 + k * 24) + '" y="' + (q ? 20 : 21) + '" font-size="' + (q ? 13 : 15) + '" font-weight="' + (v === '?' ? 400 : 700) + '" text-anchor="middle">' + v + '</text>')
    })
    if (note) p.push('<text x="51" y="38" font-size="8" text-anchor="middle">' + note + '</text>')
    p.push('</svg>')
    return p.join('')
  }
  /* 几个小盘横着排成一张图（知识卡片很窄，分开放会竖着叠成一长条） */
  function strip(list, labels) {
    var Wd = list.map(function (o) { var n = o.B.n; return n * (n === 6 ? 18 : 24) + 6 })
    var gap = 10
    var H = Math.max.apply(null, Wd) + (labels ? 16 : 0)
    var tot = Wd.reduce(function (a, b) { return a + b }, 0) + (list.length - 1) * gap
    var p = ['<svg viewBox="0 0 ' + tot + ' ' + H + '" width="' + f2(tot * 0.62) + '" height="' + f2(H * 0.62) + '">']
    var x = 0
    list.forEach(function (o, k) {
      var inner = svgGrid(o.B, Object.assign({ cls: '', scale: 1 }, o)).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')
      p.push('<g transform="translate(' + x + ' 0)">' + inner + '</g>')
      if (labels) p.push('<text x="' + (x + Wd[k] / 2) + '" y="' + (Wd[k] + 13) + '" font-size="13" text-anchor="middle">' + labels[k] + '</text>')
      x += Wd[k] + gap
    })
    p.push('</svg>')
    return p.join('')
  }
  var HOOK_FIG = rowFig([1, '?', 2, 4], '一行里缺哪个数？')
  var KNOW_FIG = strip([{ B: B4, shade: [4, 5, 6, 7] }, { B: B4, shade: [2, 6, 10, 14] }, { B: B4, shade: [10, 11, 14, 15] }], ['行', '列', '宫'])
  var SIX_FIG = strip([{ B: B6, shade: [0, 1, 2, 6, 7, 8] }], ['一个宫：2 行 3 列'])
  var MOVE1_FIG = rowFig([2, 4, '?', 1], '有 1、2、4，缺 3')
  /* 宫排除：左下宫还没有 1；第 3 行、第 1 列已经有 1 → 1 只能放第 4 行第 2 格 */
  var MOVE2_FIG = svgGrid(B4, { cls: '', scale: 0.9, puzzle: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0], marks: { 13: '1' }, boxOutline: 10 })
  /* 唯一余数：★ 的行有 4，列有 1，宫有 3 → 只剩 2 */
  var MOVE3_FIG = svgGrid(B4, { cls: '', scale: 0.9, puzzle: [3, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 1, 0, 0], marks: { 5: '★' }, shade: [4, 6, 7, 1, 9, 13, 0] })

  var TOPIC = {
    id: 'shudufa',
    no: 'B15',
    stage: 'L1B',
    name: '数独',
    lesson: {
      v2: true,
      type: 'method',
      think: { q: '四宫数独填满以后，每一行的 4 个数加起来是几？六宫数独每一行呢？', a: '四宫每一行都是 1+2+3+4 = 10；六宫每一行都是 1+2+3+4+5+6 = 21。' },
      outro: { text: '想多玩几盘？打开纸和笔的「数独」板块，四宫、六宫、九宫都能玩；卡住了点「提示」，用的就是今天这三招。', href: '/shudu', label: '去玩数独' },
      title: '数独 · 方法讲解',
      goal: '会玩四宫、六宫数独：缺几填几、宫排除、唯一余数，三招找出下一格填几。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '这一行里已经有 1、2、4，空格填几？',
            '要是这一行空了两格，又该怎么办呢？'
          ],
          figHTML: HOOK_FIG
        },
        {
          kind: 'know',
          heading: '先认识',
          cards: [
            { title: '行、列、宫', text: '横着一排是行，竖着一排是列，粗线围起来的方块是宫。四宫数独：每行、每列、每宫里 1、2、3、4 各一个，不能重复。', figHTML: KNOW_FIG },
            { title: '六宫数独', text: '6 行 6 列，填 1～6。一个宫是 2 行 3 列的长方块。规则一样：每行、每列、每宫里 1～6 各一个。', figHTML: SIX_FIG }
          ]
        },
        {
          kind: 'move',
          name: '缺几填几',
          tip: '先找突破口：哪一行、哪一列、哪一宫给的数最多？',
          steps: [
            '一行（列、宫）里只空 1 格。',
            '看看缺哪个数，空格就填哪个。',
            '填上以后，再找下一个只空 1 格的地方。'
          ],
          pitfall: '★ 那一行空两格定不下来时，换个方向看看列和宫。',
          figHTML: MOVE1_FIG,
          variants: ['queji']
        },
        {
          kind: 'move',
          name: '宫排除',
          tip: '找不到只空 1 格的了：盯住一个数，看它在宫里能放哪儿。',
          steps: [
            '挑一个宫里还没有的数，比如 1。',
            '宫里每个空格：它的行、列里已经有 1，就划掉。',
            '只剩一格能放，1 就填在那儿。'
          ],
          pitfall: '划的时候要看整行、整列，不能只看宫里。',
          figHTML: MOVE2_FIG,
          variants: ['gongpai']
        },
        {
          kind: 'move',
          name: '唯一余数',
          tip: '宫排除也找不到时：盯住一个格，看它能填几。',
          steps: [
            '看这一格的行里有哪些数，划掉。',
            '再看它的列、它的宫，有的也划掉。',
            '只剩一个数，就填它；剩两个，先去看别的格。'
          ],
          pitfall: '只看了行就填，会填错；行、列、宫三方面都要看。',
          figHTML: MOVE3_FIG,
          variants: ['yushu', 'xian']
        },
        {
          kind: 'pick',
          rows: [
            ['★ 的行（列、宫）里只空 1 格', '缺几填几', ['queji']],
            ['问「这个数填在宫里哪一格」', '宫排除', ['gongpai']],
            ['★ 的行、列、宫都空好几格；问哪一格能先填', '唯一余数', ['yushu', 'xian']]
          ]
        },
        { kind: 'chant', chant: '数独先找突破口，已知最多先下手；只空一格，缺几填几；盯住一个数，看它宫里能放哪；盯住一个格，行列宫里划一划，剩下一个就是它。' }
      ]
    },
    variants: [
      {
        id: 'queji',
        setting: 'vSdfQueji',
        label: '缺几填几',
        idea: '找 ★ 所在的行、列、宫里只空一格的那一个，缺几就填几；都空两格时，先填旁边只空一格的格。',
        gen: genQueji
      },
      {
        id: 'gongpai',
        setting: 'vSdfGongpai',
        label: '数填在宫里哪一格',
        idea: '盯住这个数：宫里每个空格看它的行、列，已经有这个数的划掉，只剩一格就填那儿。',
        gen: retry(genGongpai)
      },
      {
        id: 'yushu',
        setting: 'vSdfYushu',
        label: '这一格填几',
        idea: '盯住 ★：把它的行、列、宫里有的数都划掉，只剩一个就是它。',
        gen: retry(genYushu)
      },
      {
        id: 'xian',
        setting: 'vSdfXian',
        label: '先填哪一格',
        def: false,
        idea: '挨个格子用唯一余数：行、列、宫里有的数划掉，只剩一个数的那格能先填，剩两个的先放一放。',
        gen: retry(genXian)
      }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '数独练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    },
    _test: { svgGrid: svgGrid, queUnit: queUnit, hiddenUnits: hiddenUnits }
  }

  root.SumSum.aoshu.topics.shudufa = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
