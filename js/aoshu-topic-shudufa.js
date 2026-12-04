/**
 * 知识点「B15 数独」（L1 补充，对照学而思 1 级第 10 讲好方法 3～6，拆题笔记 docs/xes-1ji/10-方格中的秘密.md）。
 *
 * 和数独游戏板块（shudu.html）的分工：那边是玩，整盘填；这边教方法。卷子上的标准四宫只出单步判断
 * （★ 这一格填几、A/B/C 哪一格能先填），再加游戏板块没有的变形数独（区域形状不同、斜线数独）和加法框数独。
 *
 * 复用 js/shudu-core.js：board('s4')、candidates、logicSolve、fullGrid、digTo（传入 U.rand，讲解页例题能钉死）。
 * 变形区域 / 斜线 / 只有行列的盘，用 mkBoard 造一个和 core 同结构的 { n, peers, units }，core 的函数照样能用。
 *
 * 变式：①queji 缺几填几 ②paichu 先填哪一格 ③bianxing 变形数独 ④jiafa 加法框数独（def: false）。
 * key：变式缩写 : 题面 16 个数（0 = 空）: 区域 / 加法框 : 标记格。check-aoshu-gen.js 的 checkShudufa 从 key 读回来，
 * 枚举全部 576 个四阶拉丁方独立验证「只有一个解、★ 是几」，再读题干 SVG 的数字和 key 对上。
 */
(function (root) {
  'use strict'

  if (!(root.SumSum && root.SumSum.shudu) && typeof require === 'function') require('./shudu-core.js')
  var U = root.SumSum.aoshu.util
  var SD = root.SumSum.shudu
  var N = 4
  var LET = ['A', 'B', 'C']

  function f2(x) { return Math.round(x * 100) / 100 }
  function rc(i) { return [Math.floor(i / N), i % N] }
  function cellName(i) { var p = rc(i); return '第 ' + (p[0] + 1) + ' 行第 ' + (p[1] + 1) + ' 格' }
  function listNums(o) { return Object.keys(o).map(Number).sort(function (a, b) { return a - b }).join('、') }

  /* ---------------- 盘：行、列 + 宫 / 区域 / 斜线 ---------------- */

  var BOX_REG = [0, 0, 1, 1, 0, 0, 1, 1, 2, 2, 3, 3, 2, 2, 3, 3]

  /* reg：16 个区域编号（null = 没有宫，只有行和列）；diag：两条斜线也不重复；regKind：'box' 宫 / 'reg' 区域 */
  function mkBoard(reg, diag, regKind) {
    var units = []
    var meta = []
    var r, c, k
    for (r = 0; r < N; r++) { units.push([0, 1, 2, 3].map(function (c) { return r * N + c })); meta.push({ kind: 'row', no: r }) }
    for (c = 0; c < N; c++) { units.push([0, 1, 2, 3].map(function (r) { return r * N + c })); meta.push({ kind: 'col', no: c }) }
    if (reg) {
      for (k = 0; k < N; k++) {
        var u = []
        for (var i = 0; i < N * N; i++) if (reg[i] === k) u.push(i)
        units.push(u)
        meta.push({ kind: regKind || 'reg', no: k })
      }
    }
    if (diag) {
      units.push([0, 5, 10, 15]); meta.push({ kind: 'diag', no: 0 })
      units.push([3, 6, 9, 12]); meta.push({ kind: 'diag', no: 1 })
    }
    var peers = []
    for (var j = 0; j < N * N; j++) {
      var mark = {}
      units.forEach(function (u) { if (u.indexOf(j) >= 0) u.forEach(function (x) { mark[x] = 1 }) })
      delete mark[j]
      peers.push(Object.keys(mark).map(Number))
    }
    return { n: N, peers: peers, units: units, meta: meta, reg: reg, diag: !!diag }
  }

  var STD = mkBoard(BOX_REG, false, 'box')

  function unitName(m) {
    if (m.kind === 'row') return '第 ' + (m.no + 1) + ' 行'
    if (m.kind === 'col') return '第 ' + (m.no + 1) + ' 列'
    if (m.kind === 'box') return '这个宫'
    if (m.kind === 'reg') return '这个区域'
    return m.no === 0 ? '左上到右下的斜线' : '右上到左下的斜线'
  }

  function unitsOf(B, i) {
    var out = []
    B.units.forEach(function (u, k) { if (u.indexOf(i) >= 0) out.push(k) })
    return out
  }
  function empties(g, u) { return u.filter(function (x) { return !g[x] }) }

  /* 缺几填几：i 所在的某一行（列、宫…）只剩 i 一个空格。返回那个 unit 的下标（行优先），没有返回 -1 */
  function queUnit(B, g, i) {
    var us = unitsOf(B, i)
    for (var k = 0; k < us.length; k++) if (empties(g, B.units[us[k]]).length === 1) return us[k]
    return -1
  }

  /* 排除法：i 的行、列、宫（区域、斜线）里各有哪些数（同一个数只记在第一个看到它的地方） */
  function seenBy(B, g, i) {
    var seen = {}
    var parts = []
    unitsOf(B, i).forEach(function (k) {
      var got = {}
      B.units[k].forEach(function (x) { if (g[x] && !seen[g[x]]) { seen[g[x]] = 1; got[g[x]] = 1 } })
      if (Object.keys(got).length) parts.push({ k: k, nums: got })
    })
    return parts
  }

  /* 某个数在某一行（列、宫）里只有 i 能放：孩子用「隐藏的唯一位置」也能填出来 */
  function hiddenAt(B, g, i) {
    var cs = SD.candidates(B, g, i)
    var us = unitsOf(B, i)
    for (var a = 0; a < us.length; a++) {
      var u = B.units[us[a]]
      for (var b = 0; b < cs.length; b++) {
        var v = cs[b]
        if (u.some(function (x) { return g[x] === v })) continue
        var spots = u.filter(function (x) { return !g[x] && SD.candidates(B, g, x).indexOf(v) >= 0 })
        if (spots.length === 1 && spots[0] === i) return true
      }
    }
    return false
  }

  /* 一步的说法：缺几填几 / 排除法 */
  function stepSay(B, g, i, v) {
    var qu = queUnit(B, g, i)
    if (qu >= 0) {
      var has = {}
      B.units[qu].forEach(function (x) { if (g[x]) has[g[x]] = 1 })
      return { tag: '缺几填几', text: cellName(i) + '：' + unitName(B.meta[qu]) + '已经有 ' + listNums(has) + '，只缺 ' + v + ' → 填 ' + v + '。' }
    }
    var parts = seenBy(B, g, i).map(function (p) { return unitName(B.meta[p.k]) + '有 ' + listNums(p.nums) })
    return { tag: '排除法', text: cellName(i) + '：' + parts.join('，') + ' → 只剩 ' + v + '。' }
  }

  /* 按孩子的做法一格一格填：先找缺几填几，没有再用排除法（只剩一个数的格）。返回 [{i, v}]，推不完返回 null */
  function solveOrder(B, puzzle) {
    var g = puzzle.slice()
    var order = []
    for (;;) {
      var left = []
      for (var i = 0; i < g.length; i++) if (!g[i]) left.push(i)
      if (!left.length) return order
      var pickI = -1
      for (var a = 0; a < left.length && pickI < 0; a++) if (queUnit(B, g, left[a]) >= 0) pickI = left[a]
      if (pickI < 0) {
        for (var b = 0; b < left.length && pickI < 0; b++) if (SD.candidates(B, g, left[b]).length === 1) pickI = left[b]
      }
      if (pickI < 0) return null
      var cs = SD.candidates(B, g, pickI)
      if (cs.length !== 1) return null
      order.push({ i: pickI, v: cs[0], g: g.slice() })
      g[pickI] = cs[0]
    }
  }

  /* ---------------- 变形区域：4×4 切成 4 块、每块 4 格（不是田字格，也不要一整条横排或竖排） ---------------- */

  var TILINGS = null
  function adj(a, b) { var p = rc(a), q = rc(b); return Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) === 1 }
  function connected(set) {
    var seen = [set[0]]
    for (var k = 0; k < seen.length; k++) set.forEach(function (x) { if (seen.indexOf(x) < 0 && adj(x, seen[k])) seen.push(x) })
    return seen.length === set.length
  }
  function tilings() {
    if (TILINGS) return TILINGS
    var out = []
    var reg = []
    for (var z = 0; z < N * N; z++) reg.push(-1)
    function rec(id) {
      var k = reg.indexOf(-1)
      if (k < 0) { out.push(reg.slice()); return }
      var free = []
      for (var x = k + 1; x < N * N; x++) if (reg[x] < 0) free.push(x)
      for (var a = 0; a < free.length; a++) for (var b = a + 1; b < free.length; b++) for (var c = b + 1; c < free.length; c++) {
        var set = [k, free[a], free[b], free[c]]
        if (!connected(set)) continue
        set.forEach(function (x) { reg[x] = id })
        rec(id + 1)
        set.forEach(function (x) { reg[x] = -1 })
      }
    }
    rec(0)
    TILINGS = out.filter(function (t) {
      if (t.join() === BOX_REG.join()) return false
      for (var id = 0; id < N; id++) {
        var cells = []
        t.forEach(function (r, i) { if (r === id) cells.push(i) })
        var rows = {}, cols = {}
        cells.forEach(function (i) { rows[rc(i)[0]] = 1; cols[rc(i)[1]] = 1 })
        if (Object.keys(rows).length === 1 || Object.keys(cols).length === 1) return false
      }
      /* 至少两块不是 2×2 的方块：看着要像「变形」 */
      var squares = 0
      for (var j = 0; j < N; j++) {
        var cs = []
        t.forEach(function (r, i) { if (r === j) cs.push(i) })
        var p = cs.map(rc)
        var r0 = Math.min.apply(null, p.map(function (q) { return q[0] })), c0 = Math.min.apply(null, p.map(function (q) { return q[1] }))
        if (p.every(function (q) { return q[0] - r0 < 2 && q[1] - c0 < 2 })) squares++
      }
      return squares <= 2
    })
    return TILINGS
  }

  /* ---------------- 画盘（黑白打印：细虚线是格子，粗实线是宫 / 区域 / 加法框的边） ---------------- */

  var C = 24
  var PAD = 3
  function svgGrid(o) {
    /* o: { walls[16] 粗线分区, diag, puzzle[16], fill[16]（答案图：填上去的数）, marks{ i: 字 }, cages[{cells, sum}], star（答案图圈出） } */
    var W = N * C + PAD * 2
    var p = []
    var cls = o.cls == null ? 'fig-sd' : o.cls
    var k = o.scale || 1.7
    p.push('<svg' + (cls ? ' class="' + cls + '"' : '') + ' viewBox="0 0 ' + W + ' ' + W + '" width="' + f2(W * k) + '" height="' + f2(W * k) + '">')
    if (o.shade) o.shade.forEach(function (i) {
      var q = rc(i)
      p.push('<rect x="' + (PAD + q[1] * C) + '" y="' + (PAD + q[0] * C) + '" width="' + C + '" height="' + C + '" fill="#ddd"/>')
    })
    if (o.diag) {
      p.push('<path class="dg" d="M' + PAD + ' ' + PAD + ' L' + (PAD + N * C) + ' ' + (PAD + N * C) + ' M' + (PAD + N * C) + ' ' + PAD + ' L' + PAD + ' ' + (PAD + N * C) + '" stroke="#000" stroke-width="0.7" stroke-dasharray="2.5 2" fill="none"/>')
    }
    var thin = []
    var thick = []
    for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
      var i = r * N + c
      if (c < N - 1) {
        var x = PAD + (c + 1) * C
        var seg = 'M' + x + ' ' + (PAD + r * C) + ' L' + x + ' ' + (PAD + (r + 1) * C)
        if (o.walls && o.walls[i] !== o.walls[i + 1]) thick.push(seg); else thin.push(seg)
      }
      if (r < N - 1) {
        var y = PAD + (r + 1) * C
        var seg2 = 'M' + (PAD + c * C) + ' ' + y + ' L' + (PAD + (c + 1) * C) + ' ' + y
        if (o.walls && o.walls[i] !== o.walls[i + N]) thick.push(seg2); else thin.push(seg2)
      }
    }
    if (thin.length) p.push('<path d="' + thin.join(' ') + '" stroke="#000" stroke-width="0.6" stroke-dasharray="2 2" fill="none"/>')
    if (thick.length) p.push('<path d="' + thick.join(' ') + '" stroke="#000" stroke-width="2" stroke-linecap="square" fill="none"/>')
    p.push('<rect x="' + PAD + '" y="' + PAD + '" width="' + N * C + '" height="' + N * C + '" fill="none" stroke="#000" stroke-width="2.2"/>')
    if (o.cages) o.cages.forEach(function (cg) {
      var i0 = Math.min.apply(null, cg.cells)
      var q = rc(i0)
      p.push('<text class="cs" x="' + (PAD + q[1] * C + 2.2) + '" y="' + (PAD + q[0] * C + 7.6) + '" font-size="7">' + cg.sum + '</text>')
    })
    for (var j = 0; j < N * N; j++) {
      var q2 = rc(j)
      var cx = PAD + q2[1] * C + C / 2
      var cy = PAD + q2[0] * C + C / 2
      var yo = o.cages ? 2.5 : 0
      if (o.puzzle && o.puzzle[j]) {
        p.push('<text class="d" data-i="' + j + '" x="' + cx + '" y="' + f2(cy + 5.3 + yo) + '" font-size="15" font-weight="700" text-anchor="middle">' + o.puzzle[j] + '</text>')
      } else if (o.fill && o.fill[j]) {
        p.push('<text class="f" data-i="' + j + '" x="' + cx + '" y="' + f2(cy + 5.3 + yo) + '" font-size="14" text-anchor="middle">' + o.fill[j] + '</text>')
      } else if (o.marks && o.marks[j]) {
        p.push('<text class="mk" data-i="' + j + '" x="' + cx + '" y="' + f2(cy + 4.6 + yo) + '" font-size="13" text-anchor="middle">' + o.marks[j] + '</text>')
      }
      if (o.star === j) p.push('<circle cx="' + cx + '" cy="' + f2(cy + yo) + '" r="8.6" fill="none" stroke="#000" stroke-width="1"/>')
    }
    p.push('</svg>')
    return p.join('')
  }

  function ansDiagram(o, note) {
    return '<div class="sol-diagram">' + svgGrid(Object.assign({}, o, { cls: '', scale: 1 })).replace('<svg', '<svg style="max-height:22mm;width:auto"') +
      (note ? '<div class="dot-note">' + note + '</div>' : '') + '</div>'
  }

  function fillOf(puzzle, sol) { return sol.map(function (v, i) { return puzzle[i] ? 0 : v }) }

  var RULE_STD = '每行、每列、每个宫（粗线围成的方块）里 1～4 都不重复。'

  /* ---------------- 变式①：缺几填几 ---------------- */

  function genQueji(s) {
    var d = s.difficulty || 'L1'
    var target = { L1: U.randInt(8, 9), L2: U.randInt(7, 8), L3: U.randInt(6, 7) }[d]
    var dg = SD.digTo(STD, U.rand, target)
    if (dg.clues !== target) return null
    var g = dg.puzzle
    var sol = dg.solution
    var pool = []
    var pre = null
    for (var i = 0; i < N * N; i++) {
      if (g[i]) continue
      var qu = queUnit(STD, g, i)
      if (d === 'L1' && qu >= 0 && STD.meta[qu].kind === 'row') pool.push({ i: i })
      if (d === 'L2' && qu >= 0 && STD.meta[qu].kind !== 'row' && empties(g, STD.units[i >> 2]).length >= 2) pool.push({ i: i })
      if (d === 'L3' && qu < 0) {
        /* 两步：同一行（列、宫）里另一格先缺几填几，填上以后 ★ 才只缺一个 */
        var us = unitsOf(STD, i)
        for (var a = 0; a < us.length; a++) {
          var em = empties(g, STD.units[us[a]])
          if (em.length !== 2) continue
          var j = em[0] === i ? em[1] : em[0]
          var qj = queUnit(STD, g, j)
          if (qj < 0) continue
          pool.push({ i: i, j: j, viaU: us[a] })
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
    var stem = '填入 1～4，' + RULE_STD + '★ 这一格填几？'
    var sol1 = []
    if (d !== 'L3') {
      var qu2 = queUnit(STD, g, star)
      var has = {}
      STD.units[qu2].forEach(function (x) { if (g[x]) has[g[x]] = 1 })
      sol1.push({ tag: '想一想', text: '★ 的行、列、宫里，哪一个已经有 3 个数？' + unitName(STD.meta[qu2]) + '有 ' + listNums(has) + '。' })
      sol1.push({ tag: '缺几填几', text: '1、2、3、4 里只缺 ' + v + ' → ★ 填 ' + v + '。' })
      if (d === 'L2') sol1.push({ tag: '小心陷阱', text: '★ 那一行还空着 ' + empties(g, STD.units[star >> 2]).length + ' 格，只看行定不下来，要换个方向看。' })
    } else {
      var g2 = g.slice()
      g2[pk.j] = sol[pk.j]
      sol1.push({ tag: '想一想', text: '★ 的行、列、宫都还缺 2 个数，先填旁边能填的格。' })
      sol1.push(stepSay(STD, g, pk.j, sol[pk.j]))
      var has2 = {}
      STD.units[pk.viaU].forEach(function (x) { if (g2[x]) has2[g2[x]] = 1 })
      sol1.push({ tag: '缺几填几', text: '这下' + unitName(STD.meta[pk.viaU]) + '有 ' + listNums(has2) + '，只缺 ' + v + ' → ★ 填 ' + v + '。' })
    }
    sol1.push({ tag: '答', text: '★ 填 ' + v + '。' })
    return {
      topic: 'shudufa',
      variant: 'queji',
      stem: stem,
      stemHTML: stem + '<div>' + svgGrid({ walls: BOX_REG, puzzle: g, marks: marks }) + '</div>',
      answer: v,
      unit: '',
      workLabel: '先看',
      ansLabel: '答：★ 填',
      ansSuffix: '。',
      solution: sol1,
      key: 'qj:' + d + ':' + g.join('') + ':' + star
    }
  }

  /* ---------------- 变式②：先填哪一格（排除法） ---------------- */

  /* 先填哪一格要的盘面比较挑（三格都缺两个以上、恰好一格只剩一个数），一次挖盘命中率只有几个百分点，多挖几盘 */
  function genPaichu(s) {
    for (var t = 0; t < 12; t++) {
      var q = genPaichuOnce(s)
      if (q) return q
    }
    return null
  }

  function genPaichuOnce(s) {
    var d = s.difficulty || 'L1'
    var target = { L1: 8, L2: 7, L3: 6 }[d]
    var dg = SD.digTo(STD, U.rand, target)
    if (dg.clues !== target) return null
    var g = dg.puzzle
    var sol = dg.solution
    var good = []
    var bad = []
    for (var i = 0; i < N * N; i++) {
      if (g[i] || queUnit(STD, g, i) >= 0) continue
      var cs = SD.candidates(STD, g, i)
      if (cs.length === 1) {
        /* 每一方面（行 / 列 / 宫）去掉以后还剩几个数：挑战档三方面缺一不可，入门档只看行和列就够 */
        var need = unitsOf(STD, i).filter(function (k) {
          var others = {}
          unitsOf(STD, i).forEach(function (k2) { if (k2 !== k) STD.units[k2].forEach(function (x) { if (g[x]) others[g[x]] = 1 }) })
          return Object.keys(others).length < 3
        }).length
        var boxNeeded = (function () {
          var rcSeen = {}
          STD.units[rc(i)[0]].concat(STD.units[N + rc(i)[1]]).forEach(function (x) { if (g[x]) rcSeen[g[x]] = 1 })
          return Object.keys(rcSeen).length < 3
        })()
        if (d === 'L1' && boxNeeded) continue
        if (d === 'L3' && need < 3) continue
        good.push(i)
      } else if (!hiddenAt(STD, g, i)) bad.push(i)
    }
    if (!good.length || bad.length < 2) return null
    var gi = U.pick(good)
    var b2 = U.shuffled(bad).slice(0, 2)
    var cells = U.shuffled([gi].concat(b2))
    var marks = {}
    cells.forEach(function (x, k) { marks[x] = LET[k] })
    var who = LET[cells.indexOf(gi)]
    var v = sol[gi]
    var lines = cells.map(function (x, k) {
      var cs2 = SD.candidates(STD, g, x)
      var parts = seenBy(STD, g, x).map(function (p) { return unitName(STD.meta[p.k]).replace('这个宫', '宫里') + '有 ' + listNums(p.nums) })
      return LET[k] + '：' + parts.join('，') + ' → ' + (cs2.length === 1 ? '只剩 ' + cs2[0] : '还剩 ' + cs2.join('、') + '，定不下来')
    })
    var stem = '填入 1～4，' + RULE_STD + 'A、B、C 三格里，哪一格现在就能填？填几？'
    return {
      topic: 'shudufa',
      variant: 'paichu',
      stem: stem,
      stemHTML: stem + '<div>' + svgGrid({ walls: BOX_REG, puzzle: g, marks: marks }) + '</div>',
      answer: who + ' 格，填 ' + v,
      unit: '',
      ansLabel: '答：',
      ansSuffix: '',
      ansFields: ['能先填的格', '填几'],
      solution: [
        { tag: '想一想', text: '三格的行、列、宫都还缺 2 个以上，缺几填几用不上，用排除法：把行、列、宫里已经有的数划掉。' },
        { tag: '排除法', text: lines.join('；') + '。' },
        { tag: '答', text: '先填 ' + who + ' 格，填 ' + v + '。' }
      ],
      key: 'pc:' + d + ':' + g.join('') + ':' + cells.join(',') + ':' + gi
    }
  }

  /* ---------------- 变式③：变形数独（区域形状不同 / 斜线数独） ---------------- */

  function genBianxing(s) {
    var d = s.difficulty || 'L1'
    var diag = d === 'L3' && U.rand() < 0.5
    var reg = diag ? BOX_REG : U.pick(tilings())
    var B = diag ? mkBoard(BOX_REG, true, 'box') : mkBoard(reg, false, 'reg')
    var target = diag ? U.randInt(4, 5) : { L1: 8, L2: U.randInt(6, 7), L3: 5 }[d]
    var dg = SD.digTo(B, U.rand, target)
    if (!dg.solution[0] || dg.clues !== target) return null
    var g = dg.puzzle
    var sol = dg.solution
    var ord = solveOrder(B, g)
    if (!ord) return null
    /* ★ 放在推理后一半才填得出的格子：要真把盘推下去 */
    var late = ord.slice(Math.floor(ord.length / 2))
    var star = U.pick(late).i
    var v = sol[star]
    var marks = {}
    marks[star] = '★'
    var stem = diag
      ? '斜线数独：填入 1～4，每行、每列、每个宫，还有两条斜线上的 4 个数，都不重复。填完以后，★ 是几？'
      : '变形数独：粗线围成 4 个形状不一样的区域。填入 1～4，每行、每列、每个区域里都不重复。填完以后，★ 是几？'
    var first = ord.slice(0, 2).map(function (st) { return stepSay(B, st.g, st.i, st.v) })
    return {
      topic: 'shudufa',
      variant: 'bianxing',
      stem: stem,
      stemHTML: stem + '<div>' + svgGrid({ walls: reg, diag: diag, puzzle: g, marks: marks }) + '</div>',
      diagramHTML: ansDiagram({ walls: reg, diag: diag, puzzle: g, fill: fillOf(g, sol), star: star }, '粗的数是题目给的，圆圈里是 ★'),
      answer: v,
      unit: '',
      workLabel: '突破口',
      ansLabel: '答：★ 是',
      ansSuffix: '。',
      solution: [
        { tag: '想一想', text: diag ? '和标准数独一样找突破口，只是斜线上的 4 个数也要看。' : '先认清每个区域的粗线，再和标准数独一样，从已知数最多的地方开始。' }
      ].concat(first).concat([
        { tag: '再填', text: '照这样一格一格填完（看答案图）。' },
        { tag: '答', text: '★ 是 ' + v + '。' }
      ]),
      key: 'bx:' + d + ':' + g.join('') + ':' + (diag ? 'diag' : reg.join('')) + ':' + star
    }
  }

  /* ---------------- 变式④：加法框数独（没有宫，只有行、列不重复） ---------------- */

  var LATIN = mkBoard(null, false)

  function makeCages(d) {
    var sizes = { L1: [1, 1, 2, 2, 2], L2: [1, 2, 2, 3, 3], L3: [2, 2, 3, 3, 3] }[d]
    var id = []
    for (var z = 0; z < N * N; z++) id.push(-1)
    var cages = []
    U.shuffled([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]).forEach(function (st) {
      if (id[st] >= 0) return
      var want = U.pick(sizes)
      var cells = [st]
      id[st] = cages.length
      while (cells.length < want) {
        var nb = []
        cells.forEach(function (x) {
          for (var y = 0; y < N * N; y++) if (id[y] < 0 && adj(x, y) && nb.indexOf(y) < 0) nb.push(y)
        })
        if (!nb.length) break
        var y2 = U.pick(nb)
        id[y2] = cages.length
        cells.push(y2)
      }
      cages.push(cells.sort(function (a, b) { return a - b }))
    })
    return { id: id, cages: cages }
  }

  /* 孩子的推法：框的拆法（和、行列不重复）+ 只剩一个数的格 + 一行（列）里某个数只有一格能放。推完返回 true */
  function cageSolve(cages, sums, givenCells) {
    var cand = []
    for (var z = 0; z < N * N; z++) cand.push([1, 2, 3, 4])
    function same(a, b) { return rc(a)[0] === rc(b)[0] || rc(a)[1] === rc(b)[1] }
    var changed = true
    var guard = 0
    while (changed && guard++ < 60) {
      changed = false
      cages.forEach(function (cells, k) {
        var opts = cells.map(function () { return {} })
        var tup = []
        ;(function rec(t, sum) {
          if (t === cells.length) {
            if (sum === sums[k]) tup.forEach(function (v, m) { opts[m][v] = 1 })
            return
          }
          cand[cells[t]].forEach(function (v) {
            for (var m = 0; m < t; m++) if (tup[m] === v && same(cells[m], cells[t])) return
            tup[t] = v
            rec(t + 1, sum + v)
          })
        })(0, 0)
        cells.forEach(function (x, m) {
          var nc = cand[x].filter(function (v) { return opts[m][v] })
          if (nc.length !== cand[x].length) { cand[x] = nc; changed = true }
        })
      })
      for (var i = 0; i < N * N; i++) {
        if (cand[i].length === 0) return null
        if (cand[i].length !== 1) continue
        var v0 = cand[i][0]
        LATIN.peers[i].forEach(function (p) {
          var at = cand[p].indexOf(v0)
          if (at >= 0) { cand[p] = cand[p].slice(0, at).concat(cand[p].slice(at + 1)); changed = true }
        })
      }
      LATIN.units.forEach(function (u) {
        for (var v = 1; v <= N; v++) {
          var spots = u.filter(function (x) { return cand[x].indexOf(v) >= 0 })
          if (spots.length === 0) return
          if (spots.length === 1 && cand[spots[0]].length > 1) { cand[spots[0]] = [v]; changed = true }
        }
      })
    }
    if (cand.some(function (c) { return c.length !== 1 })) return null
    return cand.map(function (c) { return c[0] })
  }

  var SPECIAL = { 3: '1 和 2', 4: '1 和 3', 6: '2 和 4', 7: '3 和 4' }

  function genJiafa(s) {
    var d = s.difficulty || 'L1'
    var sol = SD.fullGrid(LATIN, U.rand)
    var mc = makeCages(d)
    var cages = mc.cages
    var sums = cages.map(function (cs) { return cs.reduce(function (a, x) { return a + sol[x] }, 0) })
    var singles = cages.filter(function (cs) { return cs.length === 1 })
    var big = cages.filter(function (cs) { return cs.length === 3 })
    /* 一条直直的三格框，同一行（列）剩下那格又不是一格的框：才用得上「加起来是 10」 */
    var straight = big.filter(function (cs) {
      var line = null
      if (cs.every(function (x) { return rc(x)[0] === rc(cs[0])[0] })) line = STD.units[rc(cs[0])[0]]
      else if (cs.every(function (x) { return rc(x)[1] === rc(cs[0])[1] })) line = STD.units[N + rc(cs[0])[1]]
      if (!line) return false
      var rest = line.filter(function (x) { return cs.indexOf(x) < 0 })[0]
      return !cages.some(function (c2) { return c2.length === 1 && c2[0] === rest })
    })
    if (d === 'L1' && singles.length < 5) return null
    if (d === 'L2' && (singles.length < 2 || singles.length > 4 || !big.length)) return null
    if (d === 'L3' && (singles.length > 1 || !straight.length)) return null
    var got = cageSolve(cages, sums)
    if (!got || got.join() !== sol.join()) return null
    var multi = []
    cages.forEach(function (cs) { if (cs.length > 1) cs.forEach(function (x) { multi.push(x) }) })
    var star = U.pick(multi)
    var v = sol[star]
    var marks = {}
    marks[star] = '★'
    var cageObjs = cages.map(function (cs, k) { return { cells: cs, sum: sums[k] } })
    var stem = '加法框数独：左上角的小数是粗线框里几个数的和。填入 1～4，每行、每列都不重复（没有宫）。填完以后，★ 是几？'
    var steps = [{ tag: '想一想', text: '一个数都没给，先找突破口：只占一格的框。' }]
    if (singles.length) {
      steps.push({ tag: '一格的框', text: singles.length > 3
        ? '有 ' + singles.length + ' 个只占一格的框，框里写几就填几。'
        : singles.map(function (cs) { return cellName(cs[0]) + '填 ' + sol[cs[0]] }).join('，') + '（框里写几就填几）。' })
    }
    var sp = cages.map(function (cs, k) { return { cs: cs, s: sums[k] } }).filter(function (o) { return o.cs.length === 2 && SPECIAL[o.s] })
    if (sp.length) {
      var seenS = {}
      steps.push({ tag: '拆一拆', text: sp.filter(function (o) { if (seenS[o.s]) return false; seenS[o.s] = 1; return true })
        .map(function (o) { return '和是 ' + o.s + ' 的两格框只能填 ' + SPECIAL[o.s] }).join('；') + '，再看行、列定先后。' })
    }
    if (straight.length) {
      var cs3 = straight[0]
      var isRow = cs3.every(function (x) { return rc(x)[0] === rc(cs3[0])[0] })
      var line = isRow ? STD.units[rc(cs3[0])[0]] : STD.units[N + rc(cs3[0])[1]]
      var rest = line.filter(function (x) { return cs3.indexOf(x) < 0 })[0]
      var s3 = sums[cages.indexOf(cs3)]
      steps.push({ tag: '加起来是 10', text: (isRow ? '第 ' + (rc(cs3[0])[0] + 1) + ' 行' : '第 ' + (rc(cs3[0])[1] + 1) + ' 列') + '的 4 个数加起来是 10，三格的框和是 ' + s3 + '，' + cellName(rest) + '是 10 − ' + s3 + ' = ' + (10 - s3) + '。' })
    }
    steps.push({ tag: '再填', text: '剩下的格子用排除法填完（看答案图）。' })
    steps.push({ tag: '答', text: '★ 是 ' + v + '。' })
    return {
      topic: 'shudufa',
      variant: 'jiafa',
      stem: stem,
      stemHTML: stem + '<div>' + svgGrid({ walls: mc.id, cages: cageObjs, marks: marks }) + '</div>',
      diagramHTML: ansDiagram({ walls: mc.id, cages: cageObjs, fill: sol, star: star }, '圆圈里是 ★'),
      answer: v,
      unit: '',
      workLabel: '突破口',
      ansLabel: '答：★ 是',
      ansSuffix: '。',
      solution: steps,
      key: 'jf:' + d + ':' + mc.id.join('.') + ':' + sums.join('.') + ':' + star
    }
  }

  /* ---------------- 讲解页插图 ---------------- */

  function rowFig(vals, note) {
    var p = ['<svg viewBox="0 0 110 40" width="165" height="60">']
    p.push('<rect x="3" y="3" width="96" height="24" fill="none" stroke="#000" stroke-width="2"/>')
    p.push('<path d="M27 3 L27 27 M75 3 L75 27" stroke="#000" stroke-width="0.6" stroke-dasharray="2 2"/><path d="M51 3 L51 27" stroke="#000" stroke-width="2"/>')
    vals.forEach(function (v, k) {
      p.push('<text x="' + (15 + k * 24) + '" y="' + (v === '?' || v === '★' ? 20 : 21) + '" font-size="' + (v === '?' || v === '★' ? 13 : 15) + '" font-weight="' + (v === '?' ? 400 : 700) + '" text-anchor="middle">' + v + '</text>')
    })
    if (note) p.push('<text x="51" y="38" font-size="8" text-anchor="middle">' + note + '</text>')
    p.push('</svg>')
    return p.join('')
  }
  /* 几个小盘横着排成一张图（知识卡片很窄，分开放会竖着叠成一长条） */
  function strip(list, labels) {
    var W = N * C + PAD * 2
    var gap = 10
    var H = W + (labels ? 16 : 0)
    var tot = list.length * W + (list.length - 1) * gap
    var p = ['<svg viewBox="0 0 ' + tot + ' ' + H + '" width="' + f2(tot * 0.62) + '" height="' + f2(H * 0.62) + '">']
    list.forEach(function (o, k) {
      var inner = svgGrid(Object.assign({ cls: '', scale: 1 }, o)).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')
      p.push('<g transform="translate(' + k * (W + gap) + ' 0)">' + inner + '</g>')
      if (labels) p.push('<text x="' + (k * (W + gap) + W / 2) + '" y="' + (W + 13) + '" font-size="13" text-anchor="middle">' + labels[k] + '</text>')
    })
    p.push('</svg>')
    return p.join('')
  }
  var HOOK_FIG = rowFig([1, '?', 2, 4], '一行里缺哪个数？')
  var KNOW_FIG = strip([{ walls: BOX_REG, shade: [4, 5, 6, 7] }, { walls: BOX_REG, shade: [2, 6, 10, 14] }, { walls: BOX_REG, shade: [10, 11, 14, 15] }], ['行', '列', '宫'])

  /* 一道真能推完的加法框（入门档，种子 1 出的那道），讲解页的两张图都用它 */
  var JF_WALLS = [3, 5, 10, 9, 3, 2, 4, 4, 0, 2, 1, 1, 6, 6, 7, 8]
  var JF_SUMS = [3, 3, 6, 5, 7, 1, 5, 1, 4, 2, 3]
  var JF_CAGES = JF_SUMS.map(function (sm, k) { return { sum: sm, cells: JF_WALLS.map(function (x, i) { return x === k ? i : -1 }).filter(function (i) { return i >= 0 }) } })
  var JF_SINGLE = JF_WALLS.map(function (x, i) { return JF_CAGES[x].cells.length === 1 ? JF_SUMS[x] : 0 })
  var BX_FIG = strip([{ walls: [0, 0, 0, 1, 2, 0, 1, 1, 2, 3, 3, 1, 2, 2, 3, 3] }, { walls: BOX_REG, diag: true }, { walls: JF_WALLS, cages: JF_CAGES }], ['变形区域', '斜线', '加法框'])
  var MOVE1_FIG = rowFig([2, 4, '?', 1], '有 1、2、4，缺 3')
  /* ★ 在第 2 行第 2 格：行里有 1，列里有 3，宫里有 2 → 只剩 4 */
  var MOVE2_FIG = svgGrid({ cls: '', scale: 0.9, walls: BOX_REG, puzzle: [2, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 3, 0, 0], marks: { 5: '★' }, shade: [4, 6, 7, 1, 9, 13, 0] })
  var MOVE3_FIG = svgGrid({ cls: '', scale: 0.9, walls: JF_WALLS, cages: JF_CAGES, fill: JF_SINGLE })

  var TOPIC = {
    id: 'shudufa',
    no: 'B15',
    stage: 'L1B',
    name: '数独',
    lesson: {
      v2: true,
      type: 'method',
      think: { q: '四宫数独填满以后，每一行的 4 个数加起来是几？整张盘 16 个数加起来是几？', a: '每一行都是 1、2、3、4，1+2+3+4 = 10；4 行一共 10+10+10+10 = 40。' },
      outro: { text: '想多玩几盘？打开纸和笔的「数独」板块，四宫、六宫、九宫都能玩，卡住了还有提示。', href: '/shudu', label: '去玩数独' },
      title: '数独 · 方法讲解',
      goal: '会玩四宫数独：缺几填几、用排除法找先填哪一格，还会做变形数独和加法框数独。',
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
            { title: '行、列、宫', text: '横着一排是行，竖着一排是列，粗线围起来的 2×2 方块是宫。四宫数独：每行、每列、每宫里 1、2、3、4 各一个，不能重复。', figHTML: KNOW_FIG },
            { title: '变形数独', text: '区域可以是拐弯的形状；斜线数独两条斜线上也不能重复；加法框数独一个数不给，框左上角的小数是框里几个数的和，只要行、列不重复。', figHTML: BX_FIG }
          ]
        },
        {
          kind: 'move',
          name: '缺几填几',
          tip: '先找突破口：哪一行、哪一列、哪一宫给的数最多？',
          steps: [
            '一行（列、宫）里已经有 3 个数，只空 1 格。',
            '1、2、3、4 里缺哪个，空格就填哪个。',
            '填上以后，再找下一个只缺 1 个的地方。'
          ],
          pitfall: '★ 那一行空两格定不下来时，换个方向看看列和宫。',
          figHTML: MOVE1_FIG,
          variants: ['queji']
        },
        {
          kind: 'move',
          name: '排除法',
          tip: '缺两个以上，缺几填几用不上了：看看行、列、宫，有的数划掉。',
          steps: [
            '看这一格所在的行里有哪些数，划掉。',
            '再看它的列、它的宫（变形数独看区域、斜线），有的也划掉。',
            '1～4 只剩一个，就填它；剩两个，先去填别的格。'
          ],
          pitfall: '只看了行就填，会填错；行、列、宫三方面都要看。',
          figHTML: MOVE2_FIG,
          variants: ['paichu', 'bianxing']
        },
        {
          kind: 'move',
          name: '加法框先填一格',
          tip: '一个数都没给，前两招没法开始：先从框下手。',
          steps: [
            '只占一格的框，框里写几就填几。',
            '两格的框想拆法：和是 3 只能是 1、2，和是 7 只能是 3、4。',
            '一行（列）4 个数加起来是 10：三格的和知道了，第四格 = 10 − 和。'
          ],
          pitfall: '框里的数可以一样（不在同一行、同一列时），只有行和列不能重复。',
          figHTML: MOVE3_FIG,
          variants: ['jiafa']
        },
        {
          kind: 'pick',
          rows: [
            ['一行（列、宫）里只空 1 格', '缺几填几', ['queji']],
            ['空格多，要找先填哪一格；变形数独、斜线数独', '排除法', ['paichu', 'bianxing']],
            ['一个数都没给，只有加法框', '加法框先填一格', ['jiafa']]
          ]
        },
        { kind: 'chant', chant: '数独先找突破口，已知最多先下手；缺一个，缺几填几；缺两个，看看行列宫，有的划掉剩下的；加法框，先填一格的，再拆两格的，一行加起来是十。' }
      ]
    },
    variants: [
      {
        id: 'queji',
        setting: 'vSdfQueji',
        label: '这一格填几',
        idea: '找 ★ 所在的行、列、宫里已经有 3 个数的那一个，1～4 缺几就填几；都缺两个时，先填旁边只缺一个的格。',
        gen: genQueji
      },
      {
        id: 'paichu',
        setting: 'vSdfPaichu',
        label: '先填哪一格',
        idea: '每一格都看行、列、宫，把已经有的数划掉：只剩一个数的那格能先填，剩两个的先放一放。',
        gen: genPaichu
      },
      {
        id: 'bianxing',
        setting: 'vSdfBianxing',
        label: '变形数独',
        idea: '先认清粗线围成的区域（斜线数独还要看两条斜线），再照标准数独的办法：缺几填几、排除法，一格一格填完。',
        gen: genBianxing
      },
      {
        id: 'jiafa',
        setting: 'vSdfJiafa',
        label: '加法框数独',
        def: false,
        idea: '先填只占一格的框，再拆两格的框（3 = 1+2，7 = 3+4），一行（列）加起来是 10，最后用排除法填完。',
        gen: genJiafa
      }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '数独练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    },
    /* 给自检和视频分镜用：不走出题器的另一套核对放在 tools/check-aoshu-gen.js */
    _test: { mkBoard: mkBoard, tilings: tilings, cageSolve: cageSolve, solveOrder: solveOrder, STD: STD, BOX_REG: BOX_REG, svgGrid: svgGrid }
  }

  root.SumSum.aoshu.topics.shudufa = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
