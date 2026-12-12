/**
 * 知识点「数独（进阶）」（L1 进阶，对照学而思大白本一年级第 6 讲 数独，拆题笔记 docs/dabaiben-1/06-数独.md）。
 *
 * 普通课「数独」（shudufa）讲了标准四宫、六宫的缺几填几、宫排除、唯一余数；这一课只讲规则变了的数独：
 *   ① 认准每一组：宫拐了弯、多了对角线，★ 在哪几组就看哪几组（zu）
 *   ② 拆和数：加法框，先找只有一种拆法的框（jiafa）
 *   ③ 看楼层：摩天楼，看到 1 栋最近的是 4 层，看到 4 栋 1234 排好（loushu）
 *   ④ 顺着大小号数：一串小于号，★ 至少几、最多几（budeng）
 *
 * 引擎自己写（shudu-core 只认方方正正的宫）：ctx = { n, units, kinds, regionOf, cages, ineq, sky }。
 *   countSol：回溯数解（所有规则一起查），确认整盘唯一；
 *   kidSolve：孩子的解法（行列宫对角线排除 + 本招），能推完整盘才出；
 *   ★ 那一步：只用普通排除定不下来，加上本招只剩一个数。
 * key：题型 : 难度 : 盘的全部参数 : 题面 : ★（或问的行）。check-aoshu-gen.js 的 checkShudujj 另写一套从 key 重算。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util

  function f2(x) { return Math.round(x * 100) / 100 }
  function range(a, b) { var o = []; for (var i = a; i <= b; i++) o.push(i); return o }
  function listNums(a) { return a.slice().sort(function (x, y) { return x - y }).join('、') }
  var CN = ['零', '一', '二', '三', '四', '五', '六']

  /* ---------------- 盘 ---------------- */

  /* o: { box: [bh, bw], regions: 每格的块号, diag: true, cages, ineq, sky } */
  function mkCtx(n, o) {
    o = o || {}
    var units = [], kinds = []
    var r, c
    for (r = 0; r < n; r++) { units.push(range(0, n - 1).map(function (c2) { return r * n + c2 })); kinds.push('row') }
    for (c = 0; c < n; c++) { units.push(range(0, n - 1).map(function (r2) { return r2 * n + c })); kinds.push('col') }
    var regionOf = null
    if (o.box) {
      var bh = o.box[0], bw = o.box[1]
      regionOf = []
      for (var i = 0; i < n * n; i++) regionOf.push(Math.floor(Math.floor(i / n) / bh) * (n / bw) + Math.floor((i % n) / bw))
    } else if (o.regions) regionOf = o.regions.slice()
    if (regionOf) {
      for (var g = 0; g < n; g++) {
        units.push(range(0, n * n - 1).filter(function (x) { return regionOf[x] === g }))
        kinds.push(o.box ? 'box' : 'jig')
      }
    }
    if (o.diag) {
      units.push(range(0, n - 1).map(function (k) { return k * n + k })); kinds.push('d1')
      units.push(range(0, n - 1).map(function (k) { return k * n + (n - 1 - k) })); kinds.push('d2')
    }
    var cellUnits = []
    for (var j = 0; j < n * n; j++) cellUnits.push([])
    units.forEach(function (u, k) { u.forEach(function (x) { cellUnits[x].push(k) }) })
    return {
      n: n, units: units, kinds: kinds, cellUnits: cellUnits, regionOf: regionOf, box: o.box || null, jig: !!o.regions, diag: !!o.diag,
      cages: o.cages || null, ineq: o.ineq || null, sky: o.sky || null
    }
  }

  /* 看楼：边上的一条线，从看的人那边往里排 */
  function lineCells(n, side, k) {
    var o = []
    for (var d = 0; d < n; d++) {
      if (side === 'T') o.push(d * n + k)
      else if (side === 'B') o.push((n - 1 - d) * n + k)
      else if (side === 'L') o.push(k * n + d)
      else o.push(k * n + (n - 1 - d))
    }
    return o
  }
  function visible(vals) {
    var m = 0, c = 0
    vals.forEach(function (v) { if (v > m) { m = v; c++ } })
    return c
  }
  var SIDES = ['T', 'B', 'L', 'R']
  function skyLines(ctx) {
    var out = []
    if (!ctx.sky) return out
    SIDES.forEach(function (s) {
      ctx.sky[s].forEach(function (cl, k) { if (cl) out.push({ side: s, k: k, clue: cl, cells: lineCells(ctx.n, s, k) }) })
    })
    return out
  }
  function cageOf(ctx, i) {
    if (!ctx.cages) return null
    for (var k = 0; k < ctx.cages.length; k++) if (ctx.cages[k].cells.indexOf(i) >= 0) return ctx.cages[k]
    return null
  }

  /* 放 v 到 i 合不合规则（全部规则） */
  function okPlace(ctx, g, i, v) {
    var n = ctx.n
    var us = ctx.cellUnits[i]
    for (var a = 0; a < us.length; a++) {
      var u = ctx.units[us[a]]
      for (var b = 0; b < u.length; b++) if (u[b] !== i && g[u[b]] === v) return false
    }
    var cg = cageOf(ctx, i)
    if (cg) {
      var s = v, full = true
      for (var e = 0; e < cg.cells.length; e++) {
        var x = cg.cells[e]
        if (x === i) continue
        if (!g[x]) { full = false; continue }
        if (g[x] === v) return false
        s += g[x]
      }
      if (s > cg.sum || (full && s !== cg.sum)) return false
    }
    if (ctx.ineq) {
      for (var q = 0; q < ctx.ineq.length; q++) {
        var p = ctx.ineq[q]
        if (p[0] === i && g[p[1]] && !(v < g[p[1]])) return false
        if (p[1] === i && g[p[0]] && !(g[p[0]] < v)) return false
      }
    }
    if (ctx.sky) {
      var g2 = g.slice()
      g2[i] = v
      var ls = skyLines(ctx)
      for (var l = 0; l < ls.length; l++) {
        var L = ls[l]
        if (L.cells.indexOf(i) < 0) continue
        var vals = L.cells.map(function (x2) { return g2[x2] })
        if (vals.indexOf(0) < 0 && visible(vals) !== L.clue) return false
        /* 从近往远连着填好的一段：看见的已经超过就不行 */
        var pre = []
        for (var t = 0; t < vals.length && vals[t]; t++) pre.push(vals[t])
        if (visible(pre) > L.clue) return false
        if (vals[0] === n && L.clue !== 1) return false
      }
    }
    return true
  }

  /* 回溯数解，数到 limit 就停 */
  function countSol(ctx, puzzle, limit, out) {
    var n = ctx.n
    var g = puzzle.slice()
    var cnt = 0
    var nodes = 0
    function rec() {
      if (cnt >= limit || nodes > 400000) return
      nodes++
      var best = -1, bestVs = null
      for (var i = 0; i < n * n; i++) {
        if (g[i]) continue
        var vs = []
        for (var v = 1; v <= n; v++) if (okPlace(ctx, g, i, v)) vs.push(v)
        if (!vs.length) return
        if (!bestVs || vs.length < bestVs.length) { best = i; bestVs = vs; if (vs.length === 1) break }
      }
      if (best < 0) { cnt++; if (out && cnt === 1) out.sol = g.slice(); return }
      for (var k = 0; k < bestVs.length; k++) { g[best] = bestVs[k]; rec(); g[best] = 0 }
    }
    for (var j = 0; j < n * n; j++) if (puzzle[j] && !okPlace(ctx, puzzle, j, puzzle[j])) return 0
    rec()
    return nodes > 400000 ? -1 : cnt
  }

  /* 随机填满（只看行、列、宫、对角线） */
  function fullGrid(ctx) {
    var n = ctx.n
    var g = []
    for (var i = 0; i < n * n; i++) g.push(0)
    var bare = { n: n, units: ctx.units, cellUnits: ctx.cellUnits }
    var nodes = 0
    function rec(i) {
      if (i === n * n) return true
      if (++nodes > 20000) return false
      var vs = U.shuffled(range(1, n))
      for (var k = 0; k < vs.length; k++) {
        if (okPlace(bare, g, i, vs[k])) {
          g[i] = vs[k]
          if (rec(i + 1)) return true
          g[i] = 0
        }
      }
      return false
    }
    return rec(0) ? g : null
  }

  /* 和是 S 的 k 个不同的数（1～n）：所有拆法 */
  function splits(n, k, S) {
    var out = []
    function rec(start, left, sum, acc) {
      if (left === 0) { if (sum === S) out.push(acc.slice()); return }
      for (var v = start; v <= n; v++) { acc.push(v); rec(v + 1, left - 1, sum + v, acc); acc.pop() }
    }
    rec(1, k, 0, [])
    return out
  }

  /* ---------------- 孩子的解法 ---------------- */

  /* rules: { units: 允许用的组（下标数组，默认全部）, cage, ineq, sky } */
  function kidSolve(ctx, puzzle, rules) {
    rules = rules || {}
    var n = ctx.n
    var g = puzzle.slice()
    var allow = rules.units || range(0, ctx.units.length - 1)
    var aset = {}
    allow.forEach(function (u) { aset[u] = 1 })
    var cand = []
    for (var i = 0; i < n * n; i++) {
      var row = []
      for (var v = 0; v <= n; v++) row.push(g[i] ? v === g[i] : v > 0)
      cand.push(row)
    }
    function cs(i2) { var o = []; for (var v2 = 1; v2 <= n; v2++) if (cand[i2][v2]) o.push(v2); return o }
    function setOnly(i2, keep) {
      var ch = false
      for (var v2 = 1; v2 <= n; v2++) if (cand[i2][v2] && keep.indexOf(v2) < 0) { cand[i2][v2] = false; ch = true }
      return ch
    }
    var bad = false
    function place(i2, v2) { g[i2] = v2; setOnly(i2, [v2]) }
    var guard = 0
    while (guard++ < 500) {
      var changed = false
      /* 排除 */
      for (var a = 0; a < n * n; a++) {
        if (!g[a]) continue
        ctx.cellUnits[a].forEach(function (u) {
          if (!aset[u]) return
          ctx.units[u].forEach(function (x) { if (x !== a && cand[x][g[a]]) { cand[x][g[a]] = false; changed = true } })
        })
      }
      if (rules.cage && ctx.cages) ctx.cages.forEach(function (cg) {
        var emp = cg.cells.filter(function (x) { return !g[x] })
        if (!emp.length) return
        var used = {}, s = 0
        cg.cells.forEach(function (x) { if (g[x]) { used[g[x]] = 1; s += g[x] } })
        var seen = emp.map(function () { return {} })
        ;(function rec(k, sum, taken) {
          if (k === emp.length) {
            if (sum === cg.sum) taken.forEach(function (v3, t) { seen[t][v3] = 1 })
            return
          }
          cs(emp[k]).forEach(function (v3) {
            if (used[v3] || taken.indexOf(v3) >= 0 || sum + v3 > cg.sum) return
            taken.push(v3); rec(k + 1, sum + v3, taken); taken.pop()
          })
        })(0, s, [])
        emp.forEach(function (x, t) { if (setOnly(x, Object.keys(seen[t]).map(Number))) changed = true })
      })
      if (rules.ineq && ctx.ineq) {
        for (var rep = 0; rep < n; rep++) ctx.ineq.forEach(function (p) {
          var cb = cs(p[1]), ca = cs(p[0])
          if (!cb.length || !ca.length) return
          var mx = cb[cb.length - 1], mn = ca[0]
          if (setOnly(p[0], ca.filter(function (v3) { return v3 < mx }))) changed = true
          if (setOnly(p[1], cb.filter(function (v3) { return v3 > mn }))) changed = true
        })
      }
      if (rules.sky && ctx.sky) {
        skyLines(ctx).forEach(function (L) {
          if (L.clue === 1 && setOnly(L.cells[0], [n])) changed = true
          L.cells.forEach(function (x, d) {
            if (setOnly(x, cs(x).filter(function (v3) { return v3 <= n - L.clue + 1 + d }))) changed = true
          })
        })
        /* 一行（列）只剩两格：两种填法试一试，数一数看得见几栋 */
        for (var k2 = 0; k2 < 2 * n; k2++) {
          var cells = ctx.units[k2]
          var emp2 = cells.filter(function (x) { return !g[x] })
          if (emp2.length !== 2) continue
          var have = cells.map(function (x) { return g[x] }).filter(Boolean)
          var miss = range(1, n).filter(function (v3) { return have.indexOf(v3) < 0 })
          var isRow = k2 < n, idx = isRow ? k2 : k2 - n
          var front = isRow ? ctx.sky.L[idx] : ctx.sky.T[idx]
          var back = isRow ? ctx.sky.R[idx] : ctx.sky.B[idx]
          if (!front && !back) continue
          var okA = {}, okB = {}
          ;[[miss[0], miss[1]], [miss[1], miss[0]]].forEach(function (pp) {
            if (!cand[emp2[0]][pp[0]] || !cand[emp2[1]][pp[1]]) return
            var vals = cells.map(function (x) { return x === emp2[0] ? pp[0] : x === emp2[1] ? pp[1] : g[x] })
            if (front && visible(vals) !== front) return
            if (back && visible(vals.slice().reverse()) !== back) return
            okA[pp[0]] = 1; okB[pp[1]] = 1
          })
          if (setOnly(emp2[0], Object.keys(okA).map(Number))) changed = true
          if (setOnly(emp2[1], Object.keys(okB).map(Number))) changed = true
        }
      }
      /* 只剩一个数（唯一余数 / 缺几填几） */
      for (var b = 0; b < n * n; b++) {
        if (g[b]) continue
        var c2 = cs(b)
        if (!c2.length) { bad = true; break }
        if (c2.length === 1) { place(b, c2[0]); changed = true }
      }
      if (bad) break
      /* 一组里这个数只有一格能放（排除） */
      if (!changed) {
        for (var q = 0; q < allow.length && !changed; q++) {
          var uu = ctx.units[allow[q]]
          for (var v4 = 1; v4 <= n && !changed; v4++) {
            if (uu.some(function (x) { return g[x] === v4 })) continue
            var spots = uu.filter(function (x) { return !g[x] && cand[x][v4] })
            if (spots.length === 1) { place(spots[0], v4); changed = true }
          }
        }
      }
      if (!changed) break
    }
    var done = !bad && g.every(Boolean)
    return { g: g, done: done }
  }

  /* 只看这些组：i 还能填哪些数 */
  function candUnits(ctx, g, i, allow) {
    var n = ctx.n
    var out = []
    for (var v = 1; v <= n; v++) {
      var hit = ctx.cellUnits[i].some(function (u) {
        return allow.indexOf(u) >= 0 && ctx.units[u].some(function (x) { return x !== i && g[x] === v })
      })
      if (!hit) out.push(v)
    }
    return out
  }
  /* 组 u 里还没有 v，只看 allow 这些组排除，能放 v 的格 */
  function spotsFor(ctx, g, u, v, allow) {
    if (ctx.units[u].some(function (x) { return g[x] === v })) return null
    return ctx.units[u].filter(function (x) { return !g[x] && candUnits(ctx, g, x, allow).indexOf(v) >= 0 })
  }

  /* 从满盘往下挖：每挖一格都要孩子的解法还能推完 */
  function digTo(ctx, sol, target, rules, keepEmpty) {
    var n = ctx.n
    var p = sol.slice()
    if (keepEmpty) keepEmpty.forEach(function (x) { p[x] = 0 })
    if (!kidSolve(ctx, p, rules).done) return null
    var order = U.shuffled(range(0, n * n - 1))
    var clues = p.filter(Boolean).length
    for (var k = 0; k < order.length && clues > target; k++) {
      var i = order[k]
      if (!p[i]) continue
      p[i] = 0
      if (kidSolve(ctx, p, rules).done) clues--
      else p[i] = sol[i]
    }
    return clues <= target + 1 ? p : null
  }

  /* ---------------- 拐弯的宫 ---------------- */

  function randRegions(n) {
    for (var t = 0; t < 60; t++) {
      var reg = []
      for (var i = 0; i < n * n; i++) reg.push(-1)
      var size = []
      var seeds = U.shuffled(range(0, n * n - 1)).slice(0, n)
      seeds.forEach(function (s, k) { reg[s] = k; size.push(1) })
      var left = n * n - n
      var stuck = false
      while (left > 0) {
        var opts = []
        for (var r = 0; r < n; r++) {
          if (size[r] >= n) continue
          for (var x = 0; x < n * n; x++) {
            if (reg[x] !== r) continue
            nb(n, x).forEach(function (y) { if (reg[y] < 0) opts.push([r, y]) })
          }
        }
        if (!opts.length) { stuck = true; break }
        /* 先长小的块 */
        var minS = Math.min.apply(null, opts.map(function (o) { return size[o[0]] }))
        var small = opts.filter(function (o) { return size[o[0]] === minS })
        var pk = U.pick(small)
        reg[pk[1]] = pk[0]
        size[pk[0]]++
        left--
      }
      if (stuck) continue
      /* 每块都要拐弯：占两行以上、两列以上，而且不是长方形 */
      var okR = true
      for (var r2 = 0; r2 < n && okR; r2++) {
        var cells = range(0, n * n - 1).filter(function (x2) { return reg[x2] === r2 })
        var rs = {}, cl = {}
        cells.forEach(function (x2) { rs[Math.floor(x2 / n)] = 1; cl[x2 % n] = 1 })
        var nr = Object.keys(rs).length, nc = Object.keys(cl).length
        if (nr < 2 || nc < 2 || nr * nc === n) okR = false
      }
      if (!okR) continue
      /* 块号按左上角排好（key 稳定） */
      var map = {}, nx = 0
      var out = reg.map(function (r3) { if (map[r3] == null) map[r3] = nx++; return map[r3] })
      return out
    }
    return null
  }
  function nb(n, x) {
    var r = Math.floor(x / n), c = x % n, o = []
    if (r > 0) o.push(x - n)
    if (r < n - 1) o.push(x + n)
    if (c > 0) o.push(x - 1)
    if (c < n - 1) o.push(x + 1)
    return o
  }

  /* ---------------- 画盘 ---------------- */

  function cellXY(ctx, i, C, off) { return [off + (i % ctx.n) * C, off + Math.floor(i / ctx.n) * C] }

  /* o: { puzzle, fill（答案：填上去的数）, marks{ i: 字 }, circle（圈出的格）, shade[], cls, scale } */
  function svgBoard(ctx, o) {
    var n = ctx.n
    var C = n === 6 ? 20 : 24
    var PAD = 3
    var M = ctx.sky ? 15 : 0
    var off = PAD + M
    var W = n * C + 2 * off
    var cls = o.cls == null ? (n === 6 ? 'fig-sdj6' : 'fig-sdj') : o.cls
    var k = o.scale || 1.7
    var p = ['<svg' + (cls ? ' class="' + cls + '"' : '') + ' viewBox="0 0 ' + W + ' ' + W + '" width="' + f2(W * k) + '" height="' + f2(W * k) + '">']
    if (o.shade) o.shade.forEach(function (i) {
      var q = cellXY(ctx, i, C, off)
      p.push('<rect x="' + q[0] + '" y="' + q[1] + '" width="' + C + '" height="' + C + '" fill="#e2e2e2"/>')
    })
    var thin = [], thick = []
    var reg = ctx.regionOf
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        var i = r * n + c
        var x = off + c * C, y = off + r * C
        if (c < n - 1) ((reg && reg[i] !== reg[i + 1]) ? thick : thin).push('M' + (x + C) + ' ' + y + ' L' + (x + C) + ' ' + (y + C))
        if (r < n - 1) ((reg && reg[i] !== reg[i + n]) ? thick : thin).push('M' + x + ' ' + (y + C) + ' L' + (x + C) + ' ' + (y + C))
      }
    }
    var dashed = reg && !ctx.cages
    p.push('<path d="' + thin.join(' ') + '" stroke="' + (ctx.cages ? '#888' : '#000') + '" stroke-width="' + (dashed ? 0.6 : 0.5) + '"' + (dashed ? ' stroke-dasharray="2 2"' : '') + ' fill="none"/>')
    if (thick.length) p.push('<path d="' + thick.join(' ') + '" stroke="#000" stroke-width="1.8" fill="none"/>')
    if (ctx.diag) {
      var e = off + n * C
      p.push('<path class="dg" d="M' + off + ' ' + off + ' L' + e + ' ' + e + ' M' + e + ' ' + off + ' L' + off + ' ' + e + '" stroke="#777" stroke-width="0.7" fill="none"/>')
    }
    p.push('<rect x="' + off + '" y="' + off + '" width="' + n * C + '" height="' + n * C + '" fill="none" stroke="#000" stroke-width="2.2"/>')
    /* 加法框：格子里缩进一点的虚线框，左上角小字写和 */
    if (ctx.cages) ctx.cages.forEach(function (cg) {
      var d = 2.6
      var segs = []
      cg.cells.forEach(function (i2) {
        var q = cellXY(ctx, i2, C, off)
        var has = function (j) { return cg.cells.indexOf(j) >= 0 }
        var r2 = Math.floor(i2 / n), c2 = i2 % n
        var up = r2 > 0 && has(i2 - n), dn = r2 < n - 1 && has(i2 + n), lf = c2 > 0 && has(i2 - 1), rt = c2 < n - 1 && has(i2 + 1)
        var x0 = q[0] + (lf ? 0 : d), x1 = q[0] + C - (rt ? 0 : d), y0 = q[1] + (up ? 0 : d), y1 = q[1] + C - (dn ? 0 : d)
        if (!up) segs.push('M' + x0 + ' ' + (q[1] + d) + ' L' + x1 + ' ' + (q[1] + d))
        if (!dn) segs.push('M' + x0 + ' ' + (q[1] + C - d) + ' L' + x1 + ' ' + (q[1] + C - d))
        if (!lf) segs.push('M' + (q[0] + d) + ' ' + y0 + ' L' + (q[0] + d) + ' ' + y1)
        if (!rt) segs.push('M' + (q[0] + C - d) + ' ' + y0 + ' L' + (q[0] + C - d) + ' ' + y1)
      })
      p.push('<path class="cg" d="' + segs.join(' ') + '" stroke="#000" stroke-width="0.8" stroke-dasharray="2.2 1.6" fill="none"/>')
      var tl = Math.min.apply(null, cg.cells)
      var q0 = cellXY(ctx, tl, C, off)
      p.push('<text class="cs" x="' + (q0[0] + 4) + '" y="' + (q0[1] + 9.5) + '" font-size="7.5" font-weight="700">' + cg.sum + '</text>')
    })
    /* 大小号：格子边上的尖角，尖头朝小的那格 */
    if (ctx.ineq) ctx.ineq.forEach(function (pr) {
      var a = cellXY(ctx, pr[0], C, off), b = cellXY(ctx, pr[1], C, off)
      var mx = (a[0] + b[0]) / 2 + C / 2, my = (a[1] + b[1]) / 2 + C / 2
      var dx = Math.sign(b[0] - a[0]), dy = Math.sign(b[1] - a[1])
      var s = 3.4
      var tx = mx - dx * s, ty = my - dy * s
      var px = -dy, py = dx
      p.push('<circle cx="' + mx + '" cy="' + my + '" r="' + (s + 1.6) + '" fill="#fff"/>')
      p.push('<path class="iq" data-a="' + pr[0] + '" data-b="' + pr[1] + '" d="M' + f2(mx + dx * s + px * s * 1.1) + ' ' + f2(my + dy * s + py * s * 1.1) + ' L' + f2(tx) + ' ' + f2(ty) + ' L' + f2(mx + dx * s - px * s * 1.1) + ' ' + f2(my + dy * s - py * s * 1.1) + '" stroke="#000" stroke-width="1.3" fill="none" stroke-linejoin="round"/>')
    })
    if (ctx.sky) SIDES.forEach(function (sd) {
      ctx.sky[sd].forEach(function (cl, k2) {
        if (!cl) return
        var tx2, ty2
        if (sd === 'T') { tx2 = off + k2 * C + C / 2; ty2 = off - 4 }
        if (sd === 'B') { tx2 = off + k2 * C + C / 2; ty2 = off + n * C + 12 }
        if (sd === 'L') { tx2 = off - 7.5; ty2 = off + k2 * C + C / 2 + 4 }
        if (sd === 'R') { tx2 = off + n * C + 7.5; ty2 = off + k2 * C + C / 2 + 4 }
        p.push('<text class="sk" data-s="' + sd + k2 + '" x="' + tx2 + '" y="' + ty2 + '" font-size="11" text-anchor="middle">' + cl + '</text>')
      })
    })
    var fs = n === 6 ? 13 : 15
    /* 对角线穿过数字时，数字描一圈白边 */
    var halo = ctx.diag ? ' stroke="#fff" stroke-width="3" paint-order="stroke"' : ''
    var labelCells = {}
    if (ctx.cages) ctx.cages.forEach(function (cg) { labelCells[Math.min.apply(null, cg.cells)] = 1 })
    for (var j = 0; j < n * n; j++) {
      var q2 = cellXY(ctx, j, C, off)
      var cx = q2[0] + C / 2, cy = q2[1] + C / 2 + (ctx.cages ? 1.5 : 0)
      if (o.puzzle && o.puzzle[j]) {
        p.push('<text class="d" data-i="' + j + '" x="' + cx + '" y="' + f2(cy + fs * 0.35) + '" font-size="' + fs + '" font-weight="700" text-anchor="middle"' + halo + '>' + o.puzzle[j] + '</text>')
      } else if (o.fill && o.fill[j]) {
        p.push('<text class="f" data-i="' + j + '" x="' + cx + '" y="' + f2(cy + fs * 0.35) + '" font-size="' + (fs - 1) + '" text-anchor="middle"' + halo + '>' + o.fill[j] + '</text>')
      } else if (o.marks && o.marks[j]) {
        /* 加法框写和的那格：★ 往右下让一让，别压住和 */
        var lc = labelCells[j] ? 1 : 0
        p.push('<text class="mk" data-i="' + j + '" x="' + (cx + lc * 3) + '" y="' + f2(cy + fs * 0.3 + lc * 2) + '" font-size="' + (fs - 2 - lc * 2) + '" text-anchor="middle"' + halo + '>' + o.marks[j] + '</text>')
      }
      if (o.circle === j) p.push('<circle cx="' + cx + '" cy="' + (cy - (ctx.cages ? 1.5 : 0)) + '" r="' + f2(C * 0.4) + '" fill="none" stroke="#000" stroke-width="1"/>')
    }
    p.push('</svg>')
    return p.join('')
  }
  function solDiagram(ctx, puzzle, sol, circle, note) {
    return '<div class="sol-diagram">' + svgBoard(ctx, { puzzle: puzzle, fill: sol, circle: circle, cls: '', scale: 1.2 }).replace('<svg', '<svg style="max-height:26mm;width:auto"') +
      (note ? '<div class="dot-note">' + note + '</div>' : '') + '</div>'
  }

  /* ---------------- 说法 ---------------- */

  function rc(ctx, i) { return [Math.floor(i / ctx.n) + 1, i % ctx.n + 1] }
  function cellName(ctx, i) { var p = rc(ctx, i); return '第 ' + p[0] + ' 行第 ' + p[1] + ' 格' }
  function unitName(ctx, u, i) {
    var k = ctx.kinds[u]
    if (k === 'row') return '第 ' + (u + 1) + ' 行'
    if (k === 'col') return '第 ' + (u - ctx.n + 1) + ' 列'
    if (k === 'box') return '它在的宫'
    if (k === 'jig') return '它在的那块拐弯的宫'
    if (k === 'd1') return '左上到右下的对角线'
    return '右上到左下的对角线'
  }
  function valsIn(ctx, g, u) { return ctx.units[u].map(function (x) { return g[x] }).filter(Boolean) }
  function ruleText(ctx, kind) {
    var n = ctx.n
    var base = CN[n] + '宫数独：填 1～' + n + '，每行、每列'
    if (kind === 'jig') return base + '、每块粗线围成的宫（宫拐了弯）里都不重复。'
    if (kind === 'diag') return base + '、两条对角线上都不重复。'
    if (kind === 'boxdiag') return base + '、每个宫、两条对角线上都不重复。'
    if (kind === 'cage') return base + '、每个宫里都不重复；虚线框左上角的数是框里几个数的和，框里的数也不重复。'
    if (kind === 'ineq') return '填 1～' + n + '，每行、每列都不重复；格子之间的「<」「>」要成立（尖头朝小的那格）。'
    return ''
  }

  function retry(fn, times) {
    return function (s) {
      for (var t = 0; t < (times || 20); t++) {
        var q = fn(s)
        if (q) return q
      }
      return null
    }
  }

  /* ---------------- 题型①：认准每一组 ---------------- */

  /* 盘型：入门四宫 + 对角线；提高五宫拐弯宫或五宫对角线；挑战六宫拐弯宫或六宫 + 对角线 */
  function zuShape(d) {
    if (d === 'L1') return { n: 4, kind: 'boxdiag' }
    if (d === 'L2') return { n: 5, kind: U.rand() < 0.6 ? 'jig' : 'diag' }
    return { n: 6, kind: U.rand() < 0.6 ? 'jig' : 'boxdiag' }
  }
  function zuCtx(n, kind, regions) {
    if (kind === 'jig') return mkCtx(n, { regions: regions })
    if (kind === 'diag') return mkCtx(n, { diag: true })
    return mkCtx(n, { box: n === 4 ? [2, 2] : [2, 3], diag: true })
  }
  function basicUnits(ctx) {
    var o = []
    ctx.kinds.forEach(function (k, u) { if (k === 'row' || k === 'col' || k === 'box') o.push(u) })
    return o
  }
  var ZU_CLUES = { L1: [5, 6], L2: [8, 10], L3: [13, 16] }

  /* ★ 这一步：只看普通的行列宫定不下来；加上拐弯的宫 / 对角线就定了。返回说法 */
  function zuStep(ctx, g, i) {
    var n = ctx.n
    var all = range(0, ctx.units.length - 1)
    var basic = basicUnits(ctx)
    if (g[i]) return null
    var special = ctx.cellUnits[i].filter(function (u) { return basic.indexOf(u) < 0 })
    if (!special.length) return null
    if (candUnits(ctx, g, i, basic).length < 2) return null
    var hidB = ctx.cellUnits[i].some(function (u) {
      if (basic.indexOf(u) < 0) return false
      for (var v = 1; v <= n; v++) { var sp = spotsFor(ctx, g, u, v, basic); if (sp && sp.length === 1 && sp[0] === i) return true }
      return false
    })
    if (hidB) return null
    var ca = candUnits(ctx, g, i, all)
    if (ca.length === 1) {
      /* 唯一余数：每一组里有哪些数（同一个数只记第一次） */
      var seen = {}
      var parts = []
      ctx.cellUnits[i].forEach(function (u) {
        var got = valsIn(ctx, g, u).filter(function (v) { if (seen[v]) return false; seen[v] = 1; return true })
        if (got.length) parts.push(unitName(ctx, u, i) + '有 ' + listNums(got))
      })
      return { v: ca[0], how: 'yu', text: parts.join('，') + ' → 1～' + n + ' 只剩 ' + ca[0] + '。' }
    }
    for (var a = 0; a < special.length; a++) {
      var u = special[a]
      for (var v2 = 1; v2 <= n; v2++) {
        var sp2 = spotsFor(ctx, g, u, v2, all)
        if (!sp2 || sp2.length !== 1 || sp2[0] !== i) continue
        var others = ctx.units[u].filter(function (x) { return x !== i && !g[x] })
        var why = others.map(function (x) {
          var hu = ctx.cellUnits[x].filter(function (u2) { return ctx.units[u2].some(function (y) { return g[y] === v2 }) })[0]
          return cellName(ctx, x) + '：' + unitName(ctx, hu, x) + '已经有 ' + v2
        })
        return { v: v2, how: 'pai', u: u, text: '盯住 ' + v2 + '：' + unitName(ctx, u, i).replace('它在的', '★ 在的') + '里还没有 ' + v2 + '。' + why.join('；') + (why.length > 1 ? '，都不能放' : '，不能放') + ' → 只有 ★ 能放 ' + v2 + '。' }
      }
    }
    return null
  }

  function genZu(s) {
    var d = s.difficulty || 'L1'
    var sh = zuShape(d)
    var n = sh.n
    var regions = null
    if (sh.kind === 'jig') { regions = randRegions(n); if (!regions) return null }
    var ctx = zuCtx(n, sh.kind, regions)
    var sol = fullGrid(ctx)
    if (!sol) return null
    var cr = ZU_CLUES[d]
    var g = digTo(ctx, sol, U.randInt(cr[0], cr[1]), {})
    if (!g) return null
    var pool = []
    for (var i = 0; i < n * n; i++) { var st = zuStep(ctx, g, i); if (st) pool.push({ i: i, st: st }) }
    if (!pool.length) return null
    var pk = U.pick(pool)
    if (pk.st.v !== sol[pk.i]) return null
    var marks = {}
    marks[pk.i] = '★'
    var stem = ruleText(ctx, sh.kind) + '★ 这一格填几？'
    var where = sh.kind === 'jig' ? '拐弯的宫' : '对角线'
    return {
      topic: 'shudujj',
      variant: 'zu',
      stem: stem,
      stemHTML: stem + '<div>' + svgBoard(ctx, { puzzle: g, marks: marks }) + '</div>',
      answer: pk.st.v,
      unit: '',
      workLabel: '划一划',
      ansLabel: '答：★ 填',
      ansSuffix: '。',
      solution: [
        { tag: '想一想', text: '★ 在哪几组？' + ctx.cellUnits[pk.i].map(function (u) { return unitName(ctx, u, pk.i).replace('它在的', '') }).join('、') + '。只看行、列' + (sh.kind === 'boxdiag' ? '、宫' : '') + '定不下来，' + where + '也要看。' },
        { tag: pk.st.how === 'yu' ? '唯一余数' : '排除', text: pk.st.text },
        { tag: '答', text: '★ 填 ' + pk.st.v + '。' }
      ],
      diagramHTML: solDiagram(ctx, g, sol, pk.i, '圈出的是 ★，整盘答案给家长对。'),
      key: 'zu:' + d + ':' + n + ':' + sh.kind + ':' + (regions ? regions.join('') : '-') + ':' + g.join('') + ':' + pk.i
    }
  }

  /* ---------------- 题型②：拆和数（加法框） ---------------- */

  /* 只有一种拆法的和 */
  function uniqueSums(n, k) {
    var o = []
    for (var S = 1; S <= n * k; S++) if (splits(n, k, S).length === 1) o.push(S)
    return o
  }
  var JF = {
    L1: { n: 4, box: [2, 2], sizes: [2, 2, 2, 2], clues: [5, 7] },
    L2: { n: 4, box: [2, 2], sizes: [3, 3, 2, 2], clues: [2, 4] },
    L3: { n: 6, box: [2, 3], sizes: [3, 3, 2, 2, 2, 3], clues: [11, 14] }
  }
  function makeCages(n, sol, sizes) {
    var used = {}
    var cages = []
    for (var a = 0; a < sizes.length; a++) {
      var k = sizes[a]
      var ok = false
      for (var t = 0; t < 40 && !ok; t++) {
        var start = U.randInt(0, n * n - 1)
        if (used[start]) continue
        var cells = [start]
        while (cells.length < k) {
          var fr = []
          cells.forEach(function (x) { nb(n, x).forEach(function (y) { if (!used[y] && cells.indexOf(y) < 0 && fr.indexOf(y) < 0) fr.push(y) }) })
          if (!fr.length) break
          cells.push(U.pick(fr))
        }
        if (cells.length < k) continue
        var vals = cells.map(function (x) { return sol[x] })
        if (vals.some(function (v, j) { return vals.indexOf(v) !== j })) continue
        var S = vals.reduce(function (p, q) { return p + q }, 0)
        if (uniqueSums(n, k).indexOf(S) < 0) continue
        cells.sort(function (p, q) { return p - q })
        cells.forEach(function (x) { used[x] = 1 })
        cages.push({ cells: cells, sum: S })
        ok = true
      }
      if (!ok) return null
    }
    return cages
  }

  function jfStep(ctx, g, i) {
    var cg = cageOf(ctx, i)
    if (!cg || g[i]) return null
    var all = range(0, ctx.units.length - 1)
    var cu = candUnits(ctx, g, i, all)
    if (cu.length < 2) return null
    var sp = splits(ctx.n, cg.cells.length, cg.sum)
    if (sp.length !== 1) return null
    var digs = sp[0]
    var left = digs.filter(function (v) { return cu.indexOf(v) >= 0 })
    if (left.length !== 1) return null
    var v0 = left[0]
    /* 同一行（列、宫）里的几个数并成一句 */
    var byU = {}, order = []
    digs.filter(function (v) { return v !== v0 }).forEach(function (v) {
      var hu = ctx.cellUnits[i].filter(function (u) { return ctx.units[u].some(function (y) { return y !== i && g[y] === v }) })[0]
      if (!byU[hu]) { byU[hu] = []; order.push(hu) }
      byU[hu].push(v)
    })
    var why = order.map(function (hu) { return unitName(ctx, hu, i).replace('它在的宫', '★ 在的宫') + '已经有 ' + byU[hu].join('、') })
    return { v: v0, cage: cg, digs: digs, why: why }
  }

  function genJiafa(s) {
    var d = s.difficulty || 'L1'
    var cf = JF[d]
    var n = cf.n
    var base = mkCtx(n, { box: cf.box })
    var sol = fullGrid(base)
    if (!sol) return null
    var cages = makeCages(n, sol, U.shuffled(cf.sizes))
    if (!cages) return null
    var ctx = mkCtx(n, { box: cf.box, cages: cages })
    var keep = []
    cages.forEach(function (cg) { keep = keep.concat(cg.cells) })
    var g = digTo(ctx, sol, U.randInt(cf.clues[0], cf.clues[1]), { cage: true }, keep)
    if (!g) return null
    var pool = []
    for (var i = 0; i < n * n; i++) {
      var st = jfStep(ctx, g, i)
      if (!st) continue
      if (d === 'L2' && st.cage.cells.length < 3) continue
      pool.push({ i: i, st: st })
    }
    if (!pool.length) return null
    var pk = U.pick(pool)
    if (pk.st.v !== sol[pk.i]) return null
    var marks = {}
    marks[pk.i] = '★'
    var stem = ruleText(ctx, 'cage') + '★ 这一格填几？'
    var cgN = pk.st.cage.cells.length
    return {
      topic: 'shudujj',
      variant: 'jiafa',
      stem: stem,
      stemHTML: stem + '<div>' + svgBoard(ctx, { puzzle: g, marks: marks }) + '</div>',
      answer: pk.st.v,
      unit: '',
      workLabel: '拆一拆',
      ansLabel: '答：★ 填',
      ansSuffix: '。',
      solution: [
        { tag: '想一想', text: '★ 在和是 ' + pk.st.cage.sum + ' 的框里，框里有 ' + cgN + ' 格。' + pk.st.cage.sum + ' 拆成 ' + cgN + ' 个不同的数（1～' + n + '），只有一种拆法：' + pk.st.digs.join(' + ') + ' = ' + pk.st.cage.sum + '。' },
        { tag: '拆和数', text: '★ 是 ' + pk.st.digs.join('、') + ' 里的一个；' + pk.st.why.join('，') + ' → ★ 只能是 ' + pk.st.v + '。' },
        { tag: '答', text: '★ 填 ' + pk.st.v + '。' }
      ],
      diagramHTML: solDiagram(ctx, g, sol, pk.i, '圈出的是 ★，整盘答案给家长对。'),
      key: 'jf:' + d + ':' + n + ':' + g.join('') + ':' + cages.map(function (cg) { return cg.cells.join('.') + '=' + cg.sum }).join(',') + ':' + pk.i
    }
  }

  /* ---------------- 题型③：看楼层（摩天楼） ---------------- */

  function skyOf(n, sol) {
    var o = {}
    SIDES.forEach(function (sd) {
      o[sd] = range(0, n - 1).map(function (k) { return visible(lineCells(n, sd, k).map(function (x) { return sol[x] })) })
    })
    return o
  }
  function skyStr(sky) { return SIDES.map(function (sd) { return sky[sd].join('') }).join('-') }
  var SIDE_NAME = { T: '上边', B: '下边', L: '左边', R: '右边' }

  function genLoushu(s) {
    var d = s.difficulty || 'L1'
    var n = 4
    var sol = fullGrid(mkCtx(n, {}))
    if (!sol) return null
    var sky = skyOf(n, sol)
    var ctx = mkCtx(n, { sky: sky })
    var empty = range(0, n * n - 1).map(function () { return 0 })
    var g
    if (d === 'L1') {
      g = digTo(ctx, sol, U.randInt(1, 2), { sky: true })
      if (!g || g.filter(Boolean).length < 1) return null
    } else {
      if (!kidSolve(ctx, empty, { sky: true }).done) return null
      g = empty
      if (d === 'L3') {
        /* 去掉几个边上的数，孩子的解法还要推得完 */
        var order = U.shuffled(range(0, 4 * n - 1))
        var removed = 0
        for (var k = 0; k < order.length && removed < 6; k++) {
          var sd = SIDES[Math.floor(order[k] / n)], ix = order[k] % n
          var was = sky[sd][ix]
          sky[sd][ix] = 0
          if (kidSolve(ctx, empty, { sky: true }).done) removed++
          else sky[sd][ix] = was
        }
        if (removed < 4) return null
      }
    }
    if (countSol(ctx, g, 2) !== 1) return null
    var rows = range(0, n - 1).filter(function (r) { return range(0, n - 1).some(function (c) { return !g[r * n + c] }) })
    var row = U.pick(rows)
    var ans = range(0, n - 1).map(function (c) { return sol[row * n + c] }).join('')
    /* 先下手的地方：看到 1 栋、看到 4 栋 */
    var hints = []
    SIDES.forEach(function (sd2) {
      sky[sd2].forEach(function (cl, k2) {
        var where = (sd2 === 'T' || sd2 === 'B') ? '第 ' + (k2 + 1) + ' 列' : '第 ' + (k2 + 1) + ' 行'
        if (cl === 1) hints.push(where + SIDE_NAME[sd2] + '看到 1 栋 → 挨着' + SIDE_NAME[sd2] + '的那栋是 4 层')
        if (cl === n) hints.push(where + SIDE_NAME[sd2] + '看到 4 栋 → 从' + SIDE_NAME[sd2] + '往里 1、2、3、4')
      })
    })
    if (!hints.length) return null
    var stem = '每格有一栋楼，每行、每列都是 1、2、3、4 层的楼各一栋。高楼会挡住后面矮的楼，边上的数是从那边看过去能看见几栋。第 ' + (row + 1) + ' 行的楼从左到右各几层？写成一个四位数。'
    return {
      topic: 'shudujj',
      variant: 'loushu',
      stem: stem,
      stemHTML: stem + '<div>' + svgBoard(ctx, { puzzle: g }) + '</div>',
      answer: ans,
      unit: '',
      workLabel: '先填',
      ansLabel: '答：第 ' + (row + 1) + ' 行是',
      ansSuffix: '。',
      solution: [
        { tag: '想一想', text: '先找看到 1 栋和看到 4 栋的地方下手。' },
        { tag: '看楼层', text: hints.join('；') + '。' },
        { tag: '算一算', text: '再按每行、每列 1～4 不重复往下填；一行只剩两格时，两种填法都试一试，数一数看得见几栋，和边上的数对得上的才对。' },
        { tag: '验一验', text: '第 ' + (row + 1) + ' 行 ' + ans.split('').join('、') + '：' + [sky.L[row] ? '从左边看见 ' + sky.L[row] + ' 栋' : '', sky.R[row] ? '从右边看见 ' + sky.R[row] + ' 栋' : ''].filter(Boolean).join('，') + '，对得上。' },
        { tag: '答', text: '第 ' + (row + 1) + ' 行是 ' + ans + '。' }
      ].filter(function (st) { return st.tag !== '验一验' || sky.L[row] || sky.R[row] }),
      diagramHTML: solDiagram(ctx, g, sol, null, '整盘答案给家长对。'),
      key: 'ls:' + d + ':' + g.join('') + ':' + skyStr(sky) + ':' + row
    }
  }

  /* ---------------- 题型④：顺着大小号数 ---------------- */

  var BD = { L1: { n: 4, p: 0.45, clues: [2, 4] }, L2: { n: 5, p: 0.42, clues: [4, 6] }, L3: { n: 6, p: 0.42, clues: [6, 9] } }

  /* ★ 至少几：顺着「比 ★ 小」一路往下走，走到写好的数或走到头 */
  function chainLo(ctx, g, i) {
    if (g[i]) return { v: g[i], path: [i] }
    var best = { v: 1, path: [i] }
    ctx.ineq.forEach(function (p) {
      if (p[1] !== i) return
      var r = chainLo(ctx, g, p[0])
      if (r.v + 1 > best.v || (r.v + 1 === best.v && r.path.length + 1 < best.path.length)) best = { v: r.v + 1, path: [i].concat(r.path) }
    })
    return best
  }
  function chainHi(ctx, g, i) {
    if (g[i]) return { v: g[i], path: [i] }
    var best = { v: ctx.n, path: [i] }
    ctx.ineq.forEach(function (p) {
      if (p[0] !== i) return
      var r = chainHi(ctx, g, p[1])
      if (r.v - 1 < best.v || (r.v - 1 === best.v && r.path.length + 1 < best.path.length)) best = { v: r.v - 1, path: [i].concat(r.path) }
    })
    return best
  }
  function chainText(ctx, g, r, low) {
    var steps = r.path.length - 1
    var end = r.path[r.path.length - 1]
    var sign = low ? '>' : '<'
    var mid = ''
    for (var k = 1; k < steps; k++) mid += '□ ' + sign + ' '
    if (g[end]) {
      return '★ ' + sign + ' ' + mid + g[end] + ' → ★ ' + (low ? '至少是 ' + g[end] + ' + ' + steps : '最多是 ' + g[end] + ' − ' + steps) + ' = ' + r.v
    }
    var chain = '★ ' + sign + ' ' + mid + '□'
    var note = steps === 1 ? (low ? '那格至少是 1' : '那格最多是 ' + ctx.n) : '一格比一格' + (low ? '小，最小的那格至少是 1' : '大，最大的那格最多是 ' + ctx.n)
    return chain + '（' + note + '）→ ★ ' + (low ? '至少是 ' + (steps + 1) : '最多是 ' + (ctx.n - steps))
  }

  function bdStep(ctx, g, i) {
    if (g[i]) return null
    var all = range(0, ctx.units.length - 1)
    var cu = candUnits(ctx, g, i, all)
    if (cu.length < 2) return null
    var lo = chainLo(ctx, g, i), hi = chainHi(ctx, g, i)
    /* 只靠大小号就夹死的太容易：要「至少、最多」夹出一段，再用行、列划掉 */
    if (lo.v === 1 && hi.v === ctx.n) return null
    if (lo.v >= hi.v) return null
    var left = cu.filter(function (v) { return v >= lo.v && v <= hi.v })
    if (left.length !== 1) return null
    var parts = []
    if (lo.v > 1) parts.push(chainText(ctx, g, lo, true))
    if (hi.v < ctx.n) parts.push(chainText(ctx, g, hi, false))
    var seen = {}
    var unitParts = []
    ctx.cellUnits[i].forEach(function (u) {
      var got = valsIn(ctx, g, u).filter(function (v) { if (seen[v] || v < lo.v || v > hi.v) return false; seen[v] = 1; return true })
      if (got.length) unitParts.push(unitName(ctx, u, i) + '已经有 ' + listNums(got))
    })
    var far = Math.max(lo.v > 1 ? lo.path.length - 1 : 0, hi.v < ctx.n ? hi.path.length - 1 : 0)
    return { v: left[0], lo: lo.v, hi: hi.v, chain: parts, units: unitParts, far: far }
  }

  function genBudeng(s) {
    var d = s.difficulty || 'L1'
    var cf = BD[d]
    var n = cf.n
    var sol = fullGrid(mkCtx(n, {}))
    if (!sol) return null
    var ineq = []
    for (var i = 0; i < n * n; i++) {
      nb(n, i).forEach(function (j) {
        if (j < i || U.rand() > cf.p) return
        ineq.push(sol[i] < sol[j] ? [i, j] : [j, i])
      })
    }
    var ctx = mkCtx(n, { ineq: ineq })
    var g = digTo(ctx, sol, U.randInt(cf.clues[0], cf.clues[1]), { ineq: true })
    if (!g) return null
    var pool = []
    for (var k = 0; k < n * n; k++) { var st = bdStep(ctx, g, k); if (st) pool.push({ i: k, st: st }) }
    if (!pool.length) return null
    /* 提高、挑战挑要走两步以上的 */
    if (d !== 'L1') {
      var far = pool.filter(function (p) { return p.st.far >= 2 })
      if (d === 'L3' && !far.length) return null
      if (far.length) pool = far
    }
    var pk = U.pick(pool)
    if (pk.st.v !== sol[pk.i]) return null
    var marks = {}
    marks[pk.i] = '★'
    var stem = ruleText(ctx, 'ineq') + '★ 这一格填几？'
    var range2 = pk.st.lo === pk.st.hi ? '★ 只能是 ' + pk.st.lo : '★ 在 ' + pk.st.lo + '～' + pk.st.hi + ' 里'
    return {
      topic: 'shudujj',
      variant: 'budeng',
      stem: stem,
      stemHTML: stem + '<div>' + svgBoard(ctx, { puzzle: g, marks: marks }) + '</div>',
      answer: pk.st.v,
      unit: '',
      workLabel: '数一数',
      ansLabel: '答：★ 填',
      ansSuffix: '。',
      solution: [
        { tag: '想一想', text: '★ 的行、列里还剩好几个数，顺着大小号数一数：★ 至少几、最多几。' },
        { tag: '顺着大小号数', text: pk.st.chain.join('；') + '。' + range2 + '。' },
        pk.st.units.length ? { tag: '划一划', text: pk.st.units.join('，') + ' → 只剩 ' + pk.st.v + '。' } : null,
        { tag: '答', text: '★ 填 ' + pk.st.v + '。' }
      ].filter(Boolean),
      diagramHTML: solDiagram(ctx, g, sol, pk.i, '圈出的是 ★，整盘答案给家长对。'),
      key: 'bd:' + d + ':' + n + ':' + g.join('') + ':' + ineq.map(function (p) { return p[0] + '<' + p[1] }).join(',') + ':' + pk.i
    }
  }

  /* ---------------- 讲解页插图（固定的小盘，自检里核对） ---------------- */

  function mini(ctx, o, k) { return svgBoard(ctx, Object.assign({ cls: '', scale: k || 0.9 }, o)) }

  /* 先想一想：四种变了样的盘排成一排 */
  var EX_JIG = { regions: [0, 0, 0, 1, 2, 0, 1, 1, 2, 2, 3, 1, 2, 3, 3, 3] }
  var EX_CAGE = [{ cells: [0, 1], sum: 3 }, { cells: [6, 7], sum: 7 }, { cells: [9, 13], sum: 4 }]
  var EX_SKY = { T: [0, 0, 0, 0], B: [0, 0, 0, 0], L: [1, 0, 4, 0], R: [0, 0, 0, 0] }
  var EX_INEQ = [[0, 1], [1, 2], [2, 3]]
  function stripFigs(list) {
    var gap = 10
    var inner = list.map(function (o) { var m = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(o); return { w: +m[1], h: +m[2], body: o.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '') } })
    var H = Math.max.apply(null, inner.map(function (o) { return o.h }))
    var tot = inner.reduce(function (a, o) { return a + o.w }, 0) + gap * (list.length - 1)
    var p = ['<svg viewBox="0 0 ' + tot + ' ' + H + '" width="' + f2(tot * 0.75) + '" height="' + f2(H * 0.75) + '">']
    var x = 0
    inner.forEach(function (o) { p.push('<g transform="translate(' + x + ' ' + f2((H - o.h) / 2) + ')">' + o.body + '</g>'); x += o.w + gap })
    p.push('</svg>')
    return p.join('')
  }
  var HOOK_FIG = stripFigs([
    mini(mkCtx(4, { regions: EX_JIG.regions }), {}),
    mini(mkCtx(4, { box: [2, 2], cages: EX_CAGE }), {}),
    mini(mkCtx(4, { sky: EX_SKY }), {}),
    mini(mkCtx(4, { ineq: EX_INEQ }), {})
  ])
  /* 第一招：拐弯的宫。★（第 3 行第 2 格）只看行、列剩 1、2、3，它在的那块（涂灰）有 2、3 → 填 1 */
  var M1_PUZ = [0, 0, 0, 0, 2, 0, 0, 4, 0, 0, 0, 0, 3, 4, 0, 1]
  var M1_CTX = mkCtx(4, { regions: EX_JIG.regions })
  var M1_FIG = mini(M1_CTX, { puzzle: M1_PUZ, marks: { 9: '★' }, shade: [4, 8, 9, 12] }, 1.1)
  /* 第二招：和 3 的框只能是 1 + 2；★ 那一列有 1 → ★ 填 2 */
  var M2_PUZ = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0]
  var M2_CTX = mkCtx(4, { box: [2, 2], cages: [{ cells: [0, 1], sum: 3 }] })
  var M2_FIG = mini(M2_CTX, { puzzle: M2_PUZ, marks: { 0: '★' } }, 1.1)
  /* 第三招：看到 1 栋 → 挨着的是 4；看到 4 栋 → 1 2 3 4 */
  var M3_CTX = mkCtx(4, { sky: EX_SKY })
  var M3_FIG = mini(M3_CTX, { fill: [4, 0, 0, 0, 0, 0, 0, 0, 1, 2, 3, 4, 0, 0, 0, 0] }, 1.1)
  /* 第四招：1 < ★ 这一串……：★ 下面挂着两格一格比一格小 → 至少是 3 */
  var M4_CTX = mkCtx(4, { ineq: [[0, 1], [1, 2]] })
  var M4_FIG = mini(M4_CTX, { marks: { 2: '★' } }, 1.1)

  var TOPIC = {
    id: 'shudujj',
    no: '44',
    stage: 'L1',
    name: '数独（进阶）',
    lesson: {
      v2: true,
      type: 'method',
      think: { q: '四宫数独每一行填的是 1、2、3、4。一个加法框占了某一行里的 3 格，框里的和是 6，这一行剩下的那一格填几？', a: '一整行 1 + 2 + 3 + 4 = 10，框里 3 格占了 6，剩下那格是 10 − 6 = 4。' },
      title: '数独（进阶）· 方法讲解',
      goal: '规则变了的数独：拐弯的宫、对角线也是一组；加法框先找只有一种拆法的；看楼从 1 栋、4 栋下手；顺着大小号数出至少几、最多几。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '「数独」那一课学过：缺几填几、宫排除、唯一余数，三招在行、列、宫里划一划。',
            '可是下面这几盘，宫拐了弯，有的格子里一个数也没有，只有框、边上的数、大于小于号。还会填吗？'
          ],
          figHTML: HOOK_FIG
        },
        {
          kind: 'move',
          name: '认准每一组',
          tip: '先把「组」认全：每行、每列，粗线围成的每一块（拐了弯也算），题目说了对角线，对角线也算一组。',
          steps: [
            '描一描粗线，找出每一块拐弯的宫；有对角线的，对角线上的格子也连起来。',
            '盯住 ★，看它在哪几组：行、列、它在的那块、对角线。',
            '这几组里有的数都划掉；或者盯住一个数，看这一组里只有哪一格能放。'
          ],
          pitfall: '别把宫当成方方正正的：拐弯的宫要顺着粗线描，涂灰的才是 ★ 在的那块。',
          figHTML: M1_FIG,
          variants: ['zu']
        },
        {
          kind: 'move',
          name: '拆和数',
          tip: '格子几乎都空着，排除用不上：看加法框，找只有一种拆法的和。',
          steps: [
            '看框里有几格、和是几：2 格和 3 只能是 1 + 2，3 格和 6 只能是 1 + 2 + 3。',
            '★ 就是这几个数里的一个。',
            '再看 ★ 的行、列、宫，已经有的划掉，剩一个就是它。'
          ],
          pitfall: '框里的数不重复：和 4 的两格是 1 + 3，不是 2 + 2。',
          figHTML: M2_FIG,
          variants: ['jiafa']
        },
        {
          kind: 'move',
          name: '看楼层',
          tip: '格子里一个数也没有，只有边上写着看得见几栋：高楼会挡住后面的矮楼。',
          steps: [
            '看到 1 栋：挨着这边的那栋最高，是 4 层。',
            '看到 4 栋：一栋也没被挡住，从近到远 1、2、3、4。',
            '再按每行、每列不重复往下填；只剩两格时两种都试试，数一数看得见几栋。'
          ],
          pitfall: '边上的数是「看得见几栋」，不是楼有几层。',
          figHTML: M3_FIG,
          variants: ['loushu']
        },
        {
          kind: 'move',
          name: '顺着大小号数',
          tip: '格子之间只有「<」「>」：尖头朝小的那格。顺着尖头一格一格数。',
          steps: [
            '★ 比一串格子大（一格比一格小）：串里有几格，★ 至少比几大。',
            '★ 比一串格子小：★ 最多是几，也这样数。',
            '「至少」「最多」夹住了，再用行、列划掉已经有的数。'
          ],
          pitfall: '看清尖头：尖头那边小，开口那边大。',
          figHTML: M4_FIG,
          variants: ['budeng']
        },
        {
          kind: 'pick',
          rows: [
            ['宫拐了弯、画着对角线', '认准每一组', ['zu']],
            ['虚线框角上写着和', '拆和数', ['jiafa']],
            ['边上写着看得见几栋楼', '看楼层', ['loushu']],
            ['格子之间有「<」「>」', '顺着大小号数', ['budeng']]
          ]
        },
        { kind: 'chant', chant: '规则变了先认组，拐弯对角都是组；加法框，拆一拆，只有一种先下手；看见一栋最高在前，看见四栋一二三四；大小号，顺着数，至少最多夹住它。' }
      ]
    },
    variants: [
      { id: 'zu', setting: 'vSdjZu', label: '拐弯的宫、对角线', idea: '★ 在哪几组就看哪几组：行、列、粗线围的那块（拐弯也算）、对角线；有的数划掉，剩一个就是它；或者盯住一个数，这一组里只有 ★ 能放。', gen: retry(genZu) },
      { id: 'jiafa', setting: 'vSdjJiafa', label: '加法框', idea: '找 ★ 所在的框：和只有一种拆法，★ 就是这几个数之一；再看行、列、宫，已经有的划掉。', gen: retry(genJiafa) },
      { id: 'loushu', setting: 'vSdjLoushu', label: '看楼', idea: '看到 1 栋：挨着的是 4 层；看到 4 栋：1、2、3、4 排好；再按每行每列不重复填，剩两格时试一试、数一数看得见几栋。', gen: retry(genLoushu) },
      { id: 'budeng', setting: 'vSdjBudeng', label: '大于小于号', idea: '顺着尖头数：★ 比一串格子大，至少是几；比一串格子小，最多是几；再用行、列划掉已经有的数。', gen: retry(genBudeng) }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '数独（进阶）· ' + U.DIFF_LABEL[s.difficulty || 'L1']
    }
  }

  TOPIC._test = {
    mkCtx: mkCtx, countSol: countSol, kidSolve: kidSolve, fullGrid: fullGrid, splits: splits, uniqueSums: uniqueSums, randRegions: randRegions,
    svgBoard: svgBoard, skyOf: skyOf, visible: visible, lineCells: lineCells, candUnits: candUnits, zuStep: zuStep, jfStep: jfStep, bdStep: bdStep,
    chainLo: chainLo, chainHi: chainHi,
    EX: { JIG: EX_JIG, CAGE: EX_CAGE, SKY: EX_SKY, INEQ: EX_INEQ, M1_PUZ: M1_PUZ, M1_CTX: M1_CTX, M2_CTX: M2_CTX, M2_PUZ: M2_PUZ }
  }
  root.SumSum.aoshu.topics.shudujj = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
