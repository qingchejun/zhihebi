/**
 * 知识点「B16 切方块」（L1 补充，对照学而思 1 级第 10 讲好方法 1、2 + 第 20 讲好方法 6，拆题笔记 docs/xes-1ji/20-思维游戏.md）。
 *
 * 规则：把方格切成几个长方形（正方形也算），每块里正好有一个数，数是几，这一块就有几格。
 * 课型 trap：一个方法（数几围几格，先切数大的、只有一种切法的）+ 两个陷阱（一块里只能有一个数；形状要想全）。
 *
 * 变式：①qie 切方块（整盘切，问 ★ 在数字几那块）②xian 哪个数只有一种切法 ③zhongfa 圆圈里的数有几种切法。
 * 盘：入门 4×4 三块，提高 4×4 / 4×5 四块，挑战 5×5 五到六块。
 * 每盘都要「只有一种切法」，而且只靠课上的两条想法一步步切得完：某个数只剩一种切法就切它；某一格只有一个数够得着，那个数就得盖住它。
 * key：变式缩写 : 难度 : 行×列 : 每格的数（0 = 空，逗号分开）: 标记格。check-aoshu-gen.js 的 checkQiefang
 * 从 key 读回来，另写的枚举数出切法只有一种、核对答案，再读题干 SVG 的数和 key 对上。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util

  function f2(x) { return Math.round(x * 100) / 100 }

  /* ---------------- 盘和切法 ---------------- */

  /* 数 k 在 (pr, pc) 的所有长方形：不出格、不包住别的数 */
  function rectsFor(G, p) {
    var R = G.R, C = G.C
    var k = G.cells[p]
    var pr = Math.floor(p / C), pc = p % C
    var out = []
    for (var h = 1; h <= k; h++) {
      if (k % h) continue
      var w = k / h
      if (h > R || w > C) continue
      for (var r0 = pr - h + 1; r0 <= pr; r0++) {
        if (r0 < 0 || r0 + h > R) continue
        for (var c0 = pc - w + 1; c0 <= pc; c0++) {
          if (c0 < 0 || c0 + w > C) continue
          var ok = true
          for (var r = r0; r < r0 + h && ok; r++) for (var c = c0; c < c0 + w; c++) {
            var q = r * C + c
            if (q !== p && G.cells[q]) { ok = false; break }
          }
          if (ok) out.push({ r0: r0, c0: c0, h: h, w: w })
        }
      }
    }
    return out
  }
  function rectCells(G, rt) {
    var a = []
    for (var r = rt.r0; r < rt.r0 + rt.h; r++) for (var c = rt.c0; c < rt.c0 + rt.w; c++) a.push(r * G.C + c)
    return a
  }
  function numCells(G) {
    var a = []
    G.cells.forEach(function (v, i) { if (v) a.push(i) })
    return a
  }
  function fits(G, used, rt) {
    return rectCells(G, rt).every(function (q) { return !used[q] })
  }

  /* 数出有几种切法（数到 2 就停） */
  function countSolutions(G) {
    var nums = numCells(G)
    var cand = {}
    nums.forEach(function (p) { cand[p] = rectsFor(G, p) })
    var used = []
    for (var z = 0; z < G.R * G.C; z++) used.push(0)
    var n = 0
    var sol = null
    var pick = {}
    ;(function rec(left) {
      if (n > 1) return
      if (!left.length) { n++; if (!sol) sol = JSON.parse(JSON.stringify(pick)); return }
      var best = null, bl = null
      left.forEach(function (p) {
        var l = cand[p].filter(function (rt) { return fits(G, used, rt) })
        if (!bl || l.length < bl.length) { best = p; bl = l }
      })
      if (!bl.length) return
      var rest = left.filter(function (p) { return p !== best })
      bl.forEach(function (rt) {
        var cs = rectCells(G, rt)
        cs.forEach(function (q) { used[q] = 1 })
        pick[best] = rt
        rec(rest)
        delete pick[best]
        cs.forEach(function (q) { used[q] = 0 })
      })
    })(nums)
    return { n: n, sol: sol }
  }

  /* 孩子的切法：①某个数只剩一种切法 → 切；②某一格只有一个数够得着 → 那个数只留盖住这格的切法。推完返回切的顺序 */
  function logicOrder(G) {
    var nums = numCells(G)
    var cand = {}
    nums.forEach(function (p) { cand[p] = rectsFor(G, p) })
    var used = []
    for (var z = 0; z < G.R * G.C; z++) used.push(0)
    var placed = {}
    var order = []
    for (var guard = 0; guard < 60; guard++) {
      var left = nums.filter(function (p) { return !placed[p] })
      if (!left.length) return order
      left.forEach(function (p) { cand[p] = cand[p].filter(function (rt) { return fits(G, used, rt) }) })
      var one = left.filter(function (p) { return cand[p].length === 1 })
      if (one.length) {
        /* 一次切数最大的那个（「先切数大的」） */
        one.sort(function (a, b) { return G.cells[b] - G.cells[a] })
        var p0 = one[0]
        var rt = cand[p0][0]
        rectCells(G, rt).forEach(function (q) { used[q] = 1 })
        placed[p0] = rt
        order.push({ p: p0, rt: rt, why: 'one' })
        continue
      }
      var moved = false
      for (var q = 0; q < G.R * G.C && !moved; q++) {
        if (used[q]) continue
        var who = left.filter(function (p) { return cand[p].some(function (rt) { return rectCells(G, rt).indexOf(q) >= 0 }) })
        if (who.length === 0) return null
        if (who.length === 1) {
          var p1 = who[0]
          var before = cand[p1].length
          cand[p1] = cand[p1].filter(function (rt) { return rectCells(G, rt).indexOf(q) >= 0 })
          if (cand[p1].length < before) { moved = true; order.push({ p: p1, cell: q, why: 'cell' }) }
        }
      }
      if (!moved) return null
    }
    return null
  }

  /* 随机切一个盘：从左上往右下，找第一个空格，以它为左上角放一个长方形 */
  function randomPartition(R, C, nBlocks, amax) {
    var used = []
    for (var z = 0; z < R * C; z++) used.push(-1)
    var rects = []
    for (var guard = 0; guard < 40; guard++) {
      var s = used.indexOf(-1)
      if (s < 0) break
      var r0 = Math.floor(s / C), c0 = s % C
      /* 往右最多能伸多宽（遇到已切的格停） */
      var wMax = 0
      while (c0 + wMax < C && used[r0 * C + c0 + wMax] < 0) wMax++
      var opts = []
      for (var w = 1; w <= wMax; w++) for (var h = 1; r0 + h <= R; h++) {
        var free = true
        for (var c = c0; c < c0 + w && free; c++) if (used[(r0 + h - 1) * C + c] >= 0) free = false
        if (!free) break
        var a = w * h
        if (a >= 2 && a <= amax) opts.push({ r0: r0, c0: c0, h: h, w: w })
      }
      if (!opts.length) return null
      var rt = U.pick(opts)
      for (var r = rt.r0; r < rt.r0 + rt.h; r++) for (var c2 = rt.c0; c2 < rt.c0 + rt.w; c2++) used[r * C + c2] = rects.length
      rects.push(rt)
    }
    if (used.indexOf(-1) >= 0 || rects.length !== nBlocks) return null
    return { rects: rects, id: used }
  }

  var LEVEL = {
    L1: { sizes: [[4, 4]], blocks: [3, 3], amax: 8 },
    L2: { sizes: [[4, 4], [4, 5]], blocks: [4, 4], amax: 8 },
    L3: { sizes: [[5, 5]], blocks: [5, 6], amax: 9 }
  }

  /* 出一个盘：唯一切法、能一步步推完 */
  function makePuzzle(d) {
    var L = LEVEL[d]
    var sz = U.pick(L.sizes)
    var R = sz[0], C = sz[1]
    var nb = U.randInt(L.blocks[0], L.blocks[1])
    var part = randomPartition(R, C, nb, L.amax)
    if (!part) return null
    var cells = []
    for (var z = 0; z < R * C; z++) cells.push(0)
    part.rects.forEach(function (rt) {
      var G0 = { R: R, C: C }
      var cs = rectCells(G0, rt)
      cells[U.pick(cs)] = rt.h * rt.w
    })
    var G = { R: R, C: C, cells: cells }
    var cnt = countSolutions(G)
    if (cnt.n !== 1) return null
    var ord = logicOrder(G)
    if (!ord) return null
    G.sol = cnt.sol
    G.order = ord
    /* 每格属于哪个数（数所在的格号） */
    G.owner = []
    for (var q = 0; q < R * C; q++) G.owner.push(-1)
    Object.keys(cnt.sol).forEach(function (p) { rectCells(G, cnt.sol[p]).forEach(function (q2) { G.owner[q2] = +p }) })
    return G
  }

  /* ---------------- 画 ---------------- */

  function svgGrid(G, o) {
    /* o: { star, circle（圈出的数所在格）, walls（答案图：按 owner 画粗线）, hi（答案图里涂灰的块：数所在格）, cls, scale } */
    var R = G.R, C = G.C, S = 20, PAD = 3
    var W = C * S + PAD * 2, H = R * S + PAD * 2
    var cls = o.cls == null ? 'fig-qf' : o.cls
    var k = o.scale || 1.7
    var p = ['<svg' + (cls ? ' class="' + cls + '"' : '') + ' viewBox="0 0 ' + W + ' ' + H + '" width="' + f2(W * k) + '" height="' + f2(H * k) + '">']
    if (o.hi != null && o.walls) G.owner.forEach(function (ow, q) {
      if (ow !== o.hi) return
      p.push('<rect x="' + (PAD + (q % C) * S) + '" y="' + (PAD + Math.floor(q / C) * S) + '" width="' + S + '" height="' + S + '" fill="#e2e2e2"/>')
    })
    var thin = [], thick = []
    for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) {
      var q = r * C + c
      if (c < C - 1) {
        var x = PAD + (c + 1) * S
        var seg = 'M' + x + ' ' + (PAD + r * S) + ' L' + x + ' ' + (PAD + (r + 1) * S)
        if (o.walls && G.owner[q] !== G.owner[q + 1]) thick.push(seg); else thin.push(seg)
      }
      if (r < R - 1) {
        var y = PAD + (r + 1) * S
        var seg2 = 'M' + (PAD + c * S) + ' ' + y + ' L' + (PAD + (c + 1) * S) + ' ' + y
        if (o.walls && G.owner[q] !== G.owner[q + C]) thick.push(seg2); else thin.push(seg2)
      }
    }
    if (thin.length) p.push('<path d="' + thin.join(' ') + '" stroke="#000" stroke-width="0.6" stroke-dasharray="2 2" fill="none"/>')
    if (thick.length) p.push('<path d="' + thick.join(' ') + '" stroke="#000" stroke-width="2" stroke-linecap="square" fill="none"/>')
    p.push('<rect x="' + PAD + '" y="' + PAD + '" width="' + C * S + '" height="' + R * S + '" fill="none" stroke="#000" stroke-width="2"/>')
    G.cells.forEach(function (v, q) {
      var cx = PAD + (q % C + 0.5) * S, cy = PAD + (Math.floor(q / C) + 0.5) * S
      if (v) p.push('<text class="n" data-i="' + q + '" x="' + cx + '" y="' + f2(cy + 4.6) + '" font-size="13" font-weight="700" text-anchor="middle">' + v + '</text>')
      else if (o.star === q) p.push('<text class="mk" data-i="' + q + '" x="' + cx + '" y="' + f2(cy + 4) + '" font-size="11" text-anchor="middle">★</text>')
      if (o.circle === q) p.push('<circle class="cc" cx="' + cx + '" cy="' + cy + '" r="7.6" fill="none" stroke="#000" stroke-width="1"/>')
    })
    p.push('</svg>')
    return p.join('')
  }
  function ansDiagram(G, o, note) {
    return '<div class="sol-diagram">' + svgGrid(G, Object.assign({ walls: true }, o, { cls: '', scale: 1 })).replace('<svg', '<svg style="max-height:24mm;width:auto"') +
      (note ? '<div class="dot-note">' + note + '</div>' : '') + '</div>'
  }

  function shapeWord(h, w) {
    if (h === 1) return '横条（1 行 ' + w + ' 格）'
    if (w === 1) return '竖条（1 列 ' + h + ' 格）'
    return h + ' 行 ' + w + ' 列'
  }
  /* v 格在这个盘里放得下的形状：横条、竖条、几行几列 */
  function shapeNames(v, G) {
    var out = []
    for (var h = 1; h <= v; h++) {
      if (v % h) continue
      var w = v / h
      if (h > G.R || w > G.C) continue
      out.push(shapeWord(h, w).replace(/（.*）/, ''))
    }
    return out.join('、')
  }
  /* 解析里写前几步怎么切 */
  function orderText(G, n) {
    var out = []
    G.order.slice(0, n).forEach(function (st) {
      var v = G.cells[st.p]
      if (st.why === 'one') out.push(v + ' 只剩一种切法：' + shapeWord(st.rt.h, st.rt.w) + '，切掉')
      else out.push('有一格只有 ' + v + ' 够得着，' + v + ' 得把它包进去')
    })
    return out.join('；')
  }
  var RULE = '切方块：把方格切成几个长方形（正方形也算），每块里正好有一个数，数是几，这一块就有几格。'

  /* ---------------- 变式①：切方块 ---------------- */

  function genQie(s) {
    var d = s.difficulty || 'L1'
    var G = makePuzzle(d)
    if (!G) return null
    /* ★ 放在后一半才切出来的块里、不是数的格 */
    var placedOrder = G.order.filter(function (st) { return st.why === 'one' }).map(function (st) { return st.p })
    var late = placedOrder.slice(Math.floor(placedOrder.length / 2))
    var pool = []
    G.owner.forEach(function (ow, q) { if (!G.cells[q] && late.indexOf(ow) >= 0) pool.push(q) })
    if (!pool.length) return null
    var star = U.pick(pool)
    var v = G.cells[G.owner[star]]
    var big = numCells(G).map(function (p) { return G.cells[p] }).sort(function (a, b) { return b - a })
    var stem = RULE + '切好后，★ 在数字几的那一块里？'
    return {
      topic: 'qiefang',
      variant: 'qie',
      stem: stem,
      stemHTML: stem + '<div>' + svgGrid(G, { star: star }) + '</div>',
      diagramHTML: ansDiagram(G, { star: star, hi: G.owner[star] }, '涂灰的是 ★ 所在的块'),
      answer: v,
      unit: '',
      workLabel: '先切',
      ansLabel: '答：★ 在',
      ansSuffix: '那一块里。',
      solution: [
        { tag: '想一想', text: '数一数：' + big.join(' + ') + ' = ' + G.R * G.C + '，正好是方格的格数。先看数大的，想它能拼成哪些长方形，哪种放得下。' },
        { tag: '先切', text: orderText(G, 2) + '。' },
        { tag: '再切', text: '切掉的格子不能再用，剩下的数切法越来越少，一个一个切完（看答案图）。' },
        { tag: '答', text: '★ 在 ' + v + ' 那一块里。' }
      ],
      key: 'qf:' + d + ':' + G.R + 'x' + G.C + ':' + G.cells.join(',') + ':' + star
    }
  }

  /* ---------------- 变式②：哪个数只有一种切法 ---------------- */

  function genXian(s) {
    var d = s.difficulty || 'L1'
    var G = makePuzzle(d)
    if (!G) return null
    var nums = numCells(G)
    var ones = nums.filter(function (p) { return rectsFor(G, p).length === 1 })
    if (ones.length !== 1) return null
    var p0 = ones[0]
    var v = G.cells[p0]
    if (nums.filter(function (p) { return G.cells[p] === v }).length !== 1) return null
    var lines = nums.map(function (p) {
      var n = rectsFor(G, p).length
      return G.cells[p] + '：' + (n === 1 ? '只有 1 种' : n + ' 种')
    })
    var rt = rectsFor(G, p0)[0]
    var stem = RULE + '图里这几个数，哪个数只有一种切法？（切的长方形不能包住别的数，也不能出格。）'
    return {
      topic: 'qiefang',
      variant: 'xian',
      stem: stem,
      stemHTML: stem + '<div>' + svgGrid(G, {}) + '</div>',
      diagramHTML: ansDiagram(G, { hi: p0 }, '整盘的切法；涂灰的是 ' + v),
      answer: v,
      unit: '',
      workLabel: '试一试',
      ansLabel: '答：只有一种切法的是',
      ansSuffix: '。',
      solution: [
        { tag: '想一想', text: '每个数想想能拼成哪些长方形，再看放在哪儿不出格、不包住别的数。' },
        { tag: '数一数', text: lines.join('，') + '。' },
        { tag: '小心陷阱', text: '包住了别的数的切法不算：一块里只能有一个数。' },
        { tag: '答', text: '只有一种切法的是 ' + v + '：' + shapeWord(rt.h, rt.w) + '。先切它。' }
      ],
      key: 'xf:' + d + ':' + G.R + 'x' + G.C + ':' + G.cells.join(',') + ':' + p0
    }
  }

  /* ---------------- 变式③：圆圈里的数有几种切法 ---------------- */

  function genZhongfa(s) {
    var d = s.difficulty || 'L1'
    var G = makePuzzle(d)
    if (!G) return null
    var lim = { L1: [2, 4], L2: [3, 6], L3: [4, 8] }[d]
    var pool = numCells(G).filter(function (p) {
      var n = rectsFor(G, p).length
      if (n < lim[0] || n > lim[1]) return false
      /* 至少两种形状（练「形状想全」） */
      var shapes = {}
      rectsFor(G, p).forEach(function (rt) { shapes[rt.h + 'x' + rt.w] = 1 })
      return Object.keys(shapes).length >= 2
    })
    if (!pool.length) return null
    var p0 = U.pick(pool)
    var v = G.cells[p0]
    var list = rectsFor(G, p0)
    var n = list.length
    /* 按形状说：每种形状能放几个位置，被别的数挡掉几个 */
    var shapeLines = []
    for (var h = 1; h <= v; h++) {
      if (v % h) continue
      var w = v / h
      if (h > G.R || w > G.C) { continue }
      var ok = list.filter(function (rt) { return rt.h === h }).length
      var G2 = { R: G.R, C: G.C, cells: G.cells.map(function (x, q) { return q === p0 ? x : 0 }) }
      var all = rectsFor(G2, p0).filter(function (rt) { return rt.h === h }).length
      if (!all) continue
      shapeLines.push(shapeWord(h, w) + '：' + ok + ' 种' + (all > ok ? '（还有 ' + (all - ok) + ' 种包住了别的数，不算）' : ''))
    }
    var stem = RULE + '圆圈里的 ' + v + '，能切成几种不同的长方形？（不能出格，不能包住别的数。）'
    return {
      topic: 'qiefang',
      variant: 'zhongfa',
      stem: stem,
      stemHTML: stem + '<div>' + svgGrid(G, { circle: p0 }) + '</div>',
      answer: n,
      unit: '种',
      workLabel: '画一画',
      ansLabel: '答：有',
      ansSuffix: '种切法。',
      solution: [
        { tag: '想一想', text: v + ' 格能拼成哪些长方形？形状要想全：' + shapeNames(v, G) + '。' },
        { tag: '数一数', text: shapeLines.join('；') + '。' },
        { tag: '小心陷阱', text: '只想到一种形状会数少；包住别的数的切法不算。' },
        { tag: '答', text: '一共 ' + n + ' 种切法。' }
      ],
      key: 'zf:' + d + ':' + G.R + 'x' + G.C + ':' + G.cells.join(',') + ':' + p0
    }
  }

  function retry(fn) {
    return function (s) {
      for (var t = 0; t < 30; t++) {
        var q = fn(s)
        if (q) return q
      }
      return null
    }
  }

  /* ---------------- 讲解页插图 ---------------- */

  function grid(R, C, cells, o) { return { R: R, C: C, cells: cells, owner: (o && o.owner) || cells.map(function () { return 0 }) } }
  /* 学而思例 6 那种：4×4 写 8、4、4（自己的盘：8 在左两列中间） */
  var HOOK_G = grid(4, 4, [0, 0, 0, 0, 0, 8, 0, 4, 0, 0, 0, 0, 0, 0, 0, 4])
  var HOOK_FIG = svgGrid(HOOK_G, { cls: '', scale: 0.95 })
  /* 4 格能拼成的三种长方形 */
  function shapesFig(list, labels) {
    var S = 14, gap = 14, x = 0, H = 0
    var parts = []
    list.forEach(function (sh, k) {
      var w = sh[1] * S, h = sh[0] * S
      var d = []
      for (var r = 0; r < sh[0]; r++) for (var c = 0; c < sh[1]; c++) d.push('<rect x="' + (x + c * S) + '" y="' + (r * S) + '" width="' + S + '" height="' + S + '" fill="none" stroke="#000" stroke-width="0.8"/>')
      parts.push(d.join('') + '<rect x="' + x + '" y="0" width="' + w + '" height="' + h + '" fill="none" stroke="#000" stroke-width="2"/>')
      parts.push('<text x="' + (x + w / 2) + '" y="' + (4 * S + 12) + '" font-size="9" text-anchor="middle">' + labels[k] + '</text>')
      x += w + gap
      H = Math.max(H, h)
    })
    var W = x - gap
    return '<svg viewBox="-2 -2 ' + (W + 4) + ' ' + (4 * S + 18) + '" width="' + f2((W + 4) * 1.3) + '" height="' + f2((4 * S + 18) * 1.3) + '">' + parts.join('') + '</svg>'
  }
  var KNOW_FIG = shapesFig([[1, 4], [4, 1], [2, 2]], ['横条', '竖条', '2 行 2 列'])
  var M1_G = (function () {
    var G = grid(4, 4, [0, 0, 0, 0, 0, 8, 0, 4, 0, 0, 0, 0, 0, 0, 0, 4])
    G.owner = [5, 5, 7, 7, 5, 5, 7, 7, 5, 5, 15, 15, 5, 5, 15, 15]
    return G
  })()
  var M1_FIG = svgGrid(M1_G, { cls: '', scale: 0.95, walls: true })
  /* 陷阱一：4 横着放会包住 3 */
  var T1_G = (function () {
    var G = grid(3, 4, [0, 4, 0, 3, 0, 0, 0, 0, 0, 0, 0, 0])
    G.owner = [1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0]
    return G
  })()
  var T1_FIG = svgGrid(T1_G, { cls: '', scale: 0.95, walls: true })
  var T2_FIG = shapesFig([[1, 6], [6, 1], [2, 3], [3, 2]].filter(function (sh) { return sh[0] <= 4 }), ['横条', '', '2 行 3 列', '3 行 2 列'].filter(function (x, k) { return k !== 1 }))

  var TOPIC = {
    id: 'qiefang',
    no: 'B16',
    stage: 'L1B',
    name: '切方块',
    lesson: {
      v2: true,
      type: 'trap',
      think: { q: '一个 4 行 4 列的方格切方块，格子里所有的数加起来，一定是几？为什么？', a: '一定是 16：每一格都正好分到一块里，每块的格数就是那个数，所以所有的数加起来就是全部的格数 4 + 4 + 4 + 4 = 16。' },
      title: '切方块 · 方法讲解',
      goal: '会切方块：数是几就围几格的长方形；先切数大的、只有一种切法的，再一个一个切完。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '把方格切成 3 块长方形，每块里有一个数，数是几，这块就有几格。',
            '8 有 8 格，它能怎么放？两个 4 呢？'
          ],
          figHTML: HOOK_FIG
        },
        {
          kind: 'know',
          heading: '先认识',
          cards: [
            { title: '几格能拼成哪些长方形', text: '4 格：横条、竖条、2 行 2 列的方块。6 格：横条、竖条、2 行 3 列、3 行 2 列。正方形也算长方形。', figHTML: KNOW_FIG },
            { title: '切方块的规则', text: '每一格都要分到一块里；每块是长方形，里面正好有一个数；数是几，这块就几格。所有的数加起来正好是格子数。' }
          ]
        },
        {
          kind: 'move',
          name: '先切数大的',
          tip: '数越大，能放的地方越少，越好切。',
          steps: [
            '先想：这个数能拼成哪些长方形？',
            '先切数大的、只有一种放法的（数一样大，先切角上、边上的）。',
            '切掉的格子不能再用，剩下的数放法就少了，一个一个切完。'
          ],
          pitfall: '8 在 4×4 里：竖着 2 列 4 行能放，横着 2 行 4 列会包住 4，不行。',
          figHTML: M1_FIG,
          variants: ['qie']
        },
        {
          kind: 'move',
          role: 'trap',
          name: '一块里只能有一个数',
          tip: '切的长方形把别的数包进来了，这种切法就不算。',
          steps: [
            '每想一种放法，看看里面有没有别的数。',
            '包住了别的数，划掉；剩下只有一种，就先切它。'
          ],
          pitfall: '4 横着放一排，把 3 也包进去了：不行。',
          figHTML: T1_FIG,
          variants: ['xian']
        },
        {
          kind: 'move',
          role: 'trap',
          name: '形状要想全',
          tip: '4 格不只有「田」字，6 格也不只有 2 行 3 列。',
          steps: [
            '先把格数拆成几行几列：横条、竖条、方块都想到。',
            '每种形状再挪一挪，看能放几个位置。'
          ],
          pitfall: '只想到 2 行 2 列，就漏掉了横条和竖条。',
          figHTML: T2_FIG,
          variants: ['zhongfa']
        },
        {
          kind: 'pick',
          rows: [
            ['整盘切方块', '先切数大的', ['qie']],
            ['哪个数只有一种切法？', '一块里只能有一个数', ['xian']],
            ['这个数有几种切法？', '形状要想全', ['zhongfa']]
          ]
        },
        { kind: 'chant', chant: '数是几，围几格；先切大的和边角；一块只能一个数，形状要想全。' }
      ]
    },
    variants: [
      {
        id: 'qie',
        setting: 'vQfQie',
        label: '切方块',
        idea: '先算数加起来等于格子数；先切数大的、只有一种放法的，切掉的格不能再用，一个一个切完。',
        gen: retry(genQie)
      },
      {
        id: 'xian',
        setting: 'vQfXian',
        label: '哪个数只有一种切法',
        idea: '每个数想全能拼成的长方形，挪一挪，出格的、包住别的数的划掉，只剩一种的就是它。',
        gen: retry(genXian)
      },
      {
        id: 'zhongfa',
        setting: 'vQfZhongfa',
        label: '这个数有几种切法',
        idea: '把格数拆成几行几列，横条、竖条、方块都想到；每种形状挪一挪数位置，包住别的数的不算。',
        gen: retry(genZhongfa)
      }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '切方块练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    },
    _test: { rectsFor: rectsFor, countSolutions: countSolutions, logicOrder: logicOrder, svgGrid: svgGrid }
  }

  root.SumSum.aoshu.topics.qiefang = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
