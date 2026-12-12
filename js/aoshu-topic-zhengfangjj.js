/**
 * 知识点「正方体展开图（进阶）」（对照学而思大白本一年级第 8 讲 立体图形 前半；拆题笔记 docs/dabaiben-1/08-立体图形.md）。
 * 普通课「立体图形：正方体展开图」讲了隔一个是对面、剩下两个是对面、找齐三对才能折（田字、一格两个对面）。
 * 这一课只讲它没讲的。method，四招：
 *   第一招 Z 字两头是对面：隔一个找不到的，找拐两次弯的 Z 字（4 格），两头是对面。题型 zfind、zbad。
 *   第二招 对面不会一起看见：展开图折成哪个正方体？先找三组对面，同时露出一组对面的排除。题型 xuanmian。
 *   第三招 围着一个角，转的方向不变：展开图上三格拐成 L 形围着一个角，顺时针读一圈；正方体上围着那个角也顺时针读，顺序要一样。题型 xuanxu。
 *   第四招 对面凑 7，接力推：骰子（每个面 1～6，对面加起来是 7）看不见的面、一排木块挨着的面。题型 shaizi、jieli。
 * 答案全部用程序算：展开图用三维法向量真的折一折（折不成的两个面朝同一个方向）；正方体的每个角三个面谁挨着谁、
 * 顺时针怎么转用法向量的行列式算，并且和「L 形三格顺时针」对一遍（模块载入时校准，自检全部 L 角再核一遍）；
 * 再要求孩子的招（隔一个、Z 字两头、剩下两个、对面排除、L 角顺序）也能做出同一个答案。
 * 印着图案的一面朝外折：从外面看正方体和从印着图案的那面看展开图，转的方向一样。
 * tools/check-aoshu-gen.js 的 checkZhengfangjj 另写一套从 key 重算。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var SQ = 15

  function f2(x) { return Math.round(x * 100) / 100 }
  function txt(x, y, s, size, extra) {
    return '<text x="' + f2(x) + '" y="' + f2(y) + '" font-size="' + (size || 12) + '" text-anchor="middle"' + (extra || '') + '>' + s + '</text>'
  }
  function svgOpen(w, h, cls, k, style) {
    k = k || 1.6
    return '<svg' + (cls ? ' class="' + cls + '"' : '') + (style ? ' style="' + style + '"' : '') + ' viewBox="0 0 ' + f2(w) + ' ' + f2(h) + '" width="' + f2(w * k) + '" height="' + f2(h * k) + '">'
  }
  function retry(f) {
    return function (s) {
      for (var i = 0; i < 80; i++) { var x = f(s); if (x) return x }
      return null
    }
  }
  var ABCD = ['A', 'B', 'C', 'D']

  /* ================= 六连方：枚举、折一折、孩子的招 ================= */

  function norm(S) {
    var mx = Math.min.apply(null, S.map(function (p) { return p[0] })), my = Math.min.apply(null, S.map(function (p) { return p[1] }))
    return S.map(function (p) { return [p[0] - mx, p[1] - my] }).sort(function (a, b) { return a[1] - b[1] || a[0] - b[0] })
  }
  function skey(S) { return norm(S).map(function (p) { return p.join('.') }).join('_') }
  function unkey(k) { return k.split('_').map(function (p) { return p.split('.').map(Number) }) }
  function idx(S, x, y) {
    for (var i = 0; i < S.length; i++) if (S[i][0] === x && S[i][1] === y) return i
    return -1
  }
  function neg(v) { return [-v[0], -v[1], -v[2]] }
  function veq(a, b) { return a[0] === b[0] && a[1] === b[1] && a[2] === b[2] }
  function det(a, b, c) {
    return a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])
  }

  /* 每格折起来朝哪个方向（法向量）；有两格朝同一个方向 = 折不成，返回 null */
  function normals(S) {
    var fr = S.map(function () { return null })
    fr[0] = { n: [0, 0, -1], e: [1, 0, 0], s: [0, 1, 0] }
    var Q = [0]
    while (Q.length) {
      var i = Q.shift(), f = fr[i]
      ;[[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var j = idx(S, S[i][0] + d[0], S[i][1] + d[1])
        if (j < 0 || fr[j]) return
        var g
        if (d[0] === 1) g = { n: f.e, e: neg(f.n), s: f.s }
        else if (d[0] === -1) g = { n: neg(f.e), e: f.n, s: f.s }
        else if (d[1] === 1) g = { n: f.s, e: f.e, s: neg(f.n) }
        else g = { n: neg(f.s), e: f.e, s: f.n }
        fr[j] = g
        Q.push(j)
      })
    }
    var N = fr.map(function (f) { return f.n })
    for (var a = 0; a < 6; a++) for (var b = a + 1; b < 6; b++) if (veq(N[a], N[b])) return null
    return N
  }
  function oppOf(S) {
    var N = normals(S)
    if (!N) return null
    var o = []
    for (var a = 0; a < 6; a++) for (var b = 0; b < 6; b++) if (a !== b && veq(N[a], neg(N[b]))) o[a] = b
    return o
  }

  /* 孩子的招：隔一个（一条线上 3 格两头）、Z 字两头（4 格拐两次弯，两头朝同一边伸） */
  function kidScan(S) {
    var found = [], seen = {}
    function add(i, j, how, via) {
      var k = Math.min(i, j) + '-' + Math.max(i, j)
      if (seen[k]) return
      seen[k] = 1
      found.push({ a: Math.min(i, j), b: Math.max(i, j), how: how, via: via })
    }
    S.forEach(function (p, i) {
      ;[[1, 0], [0, 1]].forEach(function (d) {
        var m = idx(S, p[0] + d[0], p[1] + d[1]), j = idx(S, p[0] + 2 * d[0], p[1] + 2 * d[1])
        if (m >= 0 && j >= 0) add(i, j, 'ge', [m])
      })
    })
    var DIR = [[1, 0], [-1, 0], [0, 1], [0, -1]]
    S.forEach(function (p, i) {
      DIR.forEach(function (u) {
        DIR.forEach(function (v) {
          if (u[0] * v[0] + u[1] * v[1] !== 0) return
          var b = idx(S, p[0] + u[0], p[1] + u[1])
          var c = idx(S, p[0] + u[0] + v[0], p[1] + u[1] + v[1])
          var d = idx(S, p[0] + 2 * u[0] + v[0], p[1] + 2 * u[1] + v[1])
          if (b >= 0 && c >= 0 && d >= 0) add(i, d, 'z', [b, c])
        })
      })
    })
    var part = {}, conflict = -1
    found.forEach(function (f) {
      ;[[f.a, f.b], [f.b, f.a]].forEach(function (x) {
        if (part[x[0]] !== undefined && part[x[0]] !== x[1]) conflict = x[0]
        part[x[0]] = x[1]
      })
    })
    var pairs = found.slice()
    if (conflict < 0 && pairs.length === 2) {
      var used = {}
      pairs.forEach(function (f) { used[f.a] = used[f.b] = 1 })
      var rest = [0, 1, 2, 3, 4, 5].filter(function (i) { return !used[i] })
      pairs.push({ a: rest[0], b: rest[1], how: 'sheng', via: [] })
    }
    return { found: found, pairs: pairs, conflict: conflict }
  }
  function hasTian(S) {
    return S.some(function (p) { return idx(S, p[0] + 1, p[1]) >= 0 && idx(S, p[0], p[1] + 1) >= 0 && idx(S, p[0] + 1, p[1] + 1) >= 0 })
  }
  function hasRow5(S) {
    return S.some(function (p) {
      return [1, 2, 3, 4].every(function (k) { return idx(S, p[0] + k, p[1]) >= 0 }) || [1, 2, 3, 4].every(function (k) { return idx(S, p[0], p[1] + k) >= 0 })
    })
  }
  function partner(pairs, i) {
    for (var k = 0; k < pairs.length; k++) {
      if (pairs[k].a === i) return pairs[k].b
      if (pairs[k].b === i) return pairs[k].a
    }
    return -1
  }

  /* L 角：三格拐成 L 形围着一个角。返回按屏幕上顺时针排好的三格 */
  function lCorners(S) {
    var out = []
    S.forEach(function (p, i) {
      ;[[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (d) {
        var q = idx(S, p[0] + d[0], p[1]), r = idx(S, p[0], p[1] + d[1])
        if (q < 0 || r < 0) return
        /* 角在 p 的 (d0/2, d1/2) 处；按格中心绕角的角度排（屏幕 y 朝下，角度变大 = 顺时针） */
        var vx = p[0] + d[0] / 2, vy = p[1] + d[1] / 2
        var cells = [i, q, r].map(function (c) { return { c: c, a: Math.atan2(S[c][1] - vy, S[c][0] - vx) } })
        cells.sort(function (a, b) { return a.a - b.a })
        var seq = cells.map(function (x) { return x.c })
        /* 三格占四个象限里的三个：从空象限后面那个开始读 */
        var gaps = [0, 1, 2].map(function (k) {
          var a = cells[k].a, b = cells[(k + 1) % 3].a
          var g = b - a
          if (g <= 0) g += 2 * Math.PI
          return g
        })
        var big = gaps.indexOf(Math.max.apply(null, gaps))
        var start = (big + 1) % 3
        out.push([seq[start], seq[(start + 1) % 3], seq[(start + 2) % 3]])
      })
    })
    return out
  }
  function cyc(t) {
    /* 顺时针读一圈的三个，从最小的开始写，好比较 */
    var m = t.indexOf(Math.min.apply(null, t))
    return [t[m], t[(m + 1) % 3], t[(m + 2) % 3]].join(',')
  }

  /* 正方体的 8 个角：每个角三个面顺时针（从外面看）的顺序。HAND 在下面用十字形展开图校准 */
  var HAND = 1
  function cornersOf(S) {
    var N = normals(S)
    if (!N) return null
    function face(v) { for (var i = 0; i < 6; i++) if (veq(N[i], v)) return i; return -1 }
    var out = []
    ;[1, -1].forEach(function (sx) {
      [1, -1].forEach(function (sy) {
        [1, -1].forEach(function (sz) {
          var a = face([sx, 0, 0]), b = face([0, sy, 0]), c = face([0, 0, sz])
          var cw = det(N[a], N[b], N[c]) * HAND > 0
          out.push(cw ? [a, b, c] : [a, c, b])
        })
      })
    })
    return out
  }
  ;(function calibrate() {
    var S = [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]]
    var L = lCorners(S)[0]
    var C = cornersOf(S).map(cyc)
    if (C.indexOf(cyc(L)) < 0) HAND = -1
  })()

  /* 所有 6 格连在一起的形状（不同方向算不同） */
  var ALL = null
  function allShapes() {
    if (ALL) return ALL
    var cur = {}
    cur[skey([[0, 0]])] = [[0, 0]]
    for (var n = 2; n <= 6; n++) {
      var nx = {}
      Object.keys(cur).forEach(function (k) {
        var S = cur[k]
        S.forEach(function (p) {
          ;[[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
            var q = [p[0] + d[0], p[1] + d[1]]
            if (idx(S, q[0], q[1]) >= 0) return
            var T = norm(S.concat([q]))
            nx[skey(T)] = T
          })
        })
      })
      cur = nx
    }
    ALL = Object.keys(cur).sort().map(function (k) { return info(cur[k]) })
    return ALL
  }
  function info(S) {
    var o = oppOf(S)
    var ks = kidScan(S)
    var w = Math.max.apply(null, S.map(function (p) { return p[0] })) + 1, h = Math.max.apply(null, S.map(function (p) { return p[1] })) + 1
    var n = { S: S, key: skey(S), w: w, h: h, opp: o, ks: ks, tian: hasTian(S), row5: hasRow5(S) }
    n.geOnly = ks.found.filter(function (f) { return f.how === 'ge' }).length
    n.zCnt = ks.found.filter(function (f) { return f.how === 'z' }).length
    var okKid = o && ks.conflict < 0 && ks.pairs.length === 3 && ks.pairs.every(function (f) { return o[f.a] === f.b })
    n.good = !!okKid
    /* 141 型：隔一个就能找两对（普通课的招够用） */
    n.easy = n.good && n.zCnt === 0
    var geConf = (function () {
      var part = {}, c = false
      ks.found.forEach(function (f) {
        if (f.how !== 'ge') return
        ;[[f.a, f.b], [f.b, f.a]].forEach(function (x) { if (part[x[0]] !== undefined && part[x[0]] !== x[1]) c = true; part[x[0]] = x[1] })
      })
      return c
    })()
    /* 折不成、孩子看得出来：bad1 田字或一排 5 格；bad2 隔一个就有一格两个对面；bad3 要用 Z 字才看得出两个对面 */
    n.bad = 0
    if (!o) {
      if (n.tian || n.row5) n.bad = 1
      else if (geConf) n.bad = 2
      else if (ks.conflict >= 0) n.bad = 3
    }
    return n
  }
  function goodNets() { return allShapes().filter(function (n) { return n.good }) }

  /* ================= 画图 ================= */

  /* 六种图案都转 90° 样子不变，正方体上不用管朝向 */
  var SYM = ['yuan', 'dian', 'shuang', 'shi', 'cha', 'fang']
  var SYMCH = { yuan: '○', dian: '●', shuang: '◎', shi: '＋', cha: '×', fang: '■' }
  /* 在 0～1 的小方块里画图案 */
  function symUnit(s) {
    var st = ' fill="none" stroke="#000" stroke-width="1.5" vector-effect="non-scaling-stroke"'
    if (s === 'yuan') return '<circle cx=".5" cy=".5" r=".27"' + st + '/>'
    if (s === 'dian') return '<circle cx=".5" cy=".5" r=".25" fill="#000"/>'
    if (s === 'shuang') return '<circle cx=".5" cy=".5" r=".31"' + st + '/><circle cx=".5" cy=".5" r=".14"' + st + '/>'
    if (s === 'shi') return '<path d="M.5 .2 V.8 M.2 .5 H.8"' + st.replace('1.5', '2') + '/>'
    if (s === 'cha') return '<path d="M.26 .26 L.74 .74 M.74 .26 L.26 .74"' + st.replace('1.5', '2') + '/>'
    if (s === 'fang') return '<rect x=".27" y=".27" width=".46" height=".46" fill="#000"/>'
    return ''
  }
  /* 骰子点：0～1 小方块里的位置 */
  var PIPS = {
    1: [[.5, .5]], 2: [[.27, .27], [.73, .73]], 3: [[.25, .25], [.5, .5], [.75, .75]],
    4: [[.27, .27], [.73, .27], [.27, .73], [.73, .73]], 5: [[.25, .25], [.75, .25], [.5, .5], [.25, .75], [.75, .75]],
    6: [[.28, .22], [.72, .22], [.28, .5], [.72, .5], [.28, .78], [.72, .78]]
  }
  function pipUnit(n) {
    return PIPS[n].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (n === 1 ? .13 : .09) + '" fill="#000"/>' }).join('')
  }
  function numUnit(s) {
    return '<text x=".5" y=".69" font-size=".55" text-anchor="middle">' + s + '</text>'
  }

  /* 展开图。opt: { syms: [6 个图案], labels: [6 个字], marks: [角上小记号], hl: {格: 'z'|'l'}, zline, larc } */
  function netSVG(S, opt) {
    opt = opt || {}
    var w = Math.max.apply(null, S.map(function (p) { return p[0] })) + 1, h = Math.max.apply(null, S.map(function (p) { return p[1] })) + 1
    var pad = 3
    var p = []
    S.forEach(function (c, i) {
      var x = pad + c[0] * SQ, y = pad + c[1] * SQ
      var hl = opt.hl && opt.hl[i]
      p.push('<rect class="sq" data-x="' + c[0] + '" data-y="' + c[1] + '" x="' + x + '" y="' + y + '" width="' + SQ + '" height="' + SQ + '" fill="' + (hl ? '#e6e6e6' : 'none') + '" stroke="#000" stroke-width="1.3"/>')
      var mk = opt.marks && opt.marks[i]
      if (opt.syms) p.push('<g class="sym" data-i="' + i + '" data-s="' + opt.syms[i] + '" transform="translate(' + (mk ? x - 1.2 : x) + ' ' + (mk ? y - 1.2 : y) + ') scale(' + (mk ? SQ * 0.8 : SQ) + ')">' + symUnit(opt.syms[i]) + '</g>')
      if (opt.labels) p.push('<text class="lb" data-i="' + i + '" x="' + (x + SQ / 2 - (mk ? 2.6 : 0)) + '" y="' + (y + SQ / 2 + 4.2) + '" font-size="11.5" text-anchor="middle">' + opt.labels[i] + '</text>')
      if (mk) p.push(txt(x + SQ - 3, y + SQ - 1.8, mk, 5.5))
    })
    if (opt.zpath) {
      /* Z 字：从一头的格中心连到另一头 */
      var pts = opt.zpath.map(function (i) { return f2(pad + S[i][0] * SQ + SQ / 2) + ' ' + f2(pad + S[i][1] * SQ + SQ / 2) })
      p.push('<path d="M' + pts.join(' L') + '" fill="none" stroke="#000" stroke-width="1.6" stroke-dasharray="3 2"/>')
    }
    if (opt.lcorner) {
      /* L 角：在角上画一个顺时针的小箭头圈 */
      var L = opt.lcorner, a = S[L[0]], b = S[L[1]], c = S[L[2]]
      var vx = pad + (Math.max(a[0], b[0], c[0]) === Math.min(a[0], b[0], c[0]) + 1 ? Math.max(a[0], b[0], c[0]) : a[0] + 1) * SQ
      var vy = pad + (Math.max(a[1], b[1], c[1]) === Math.min(a[1], b[1], c[1]) + 1 ? Math.max(a[1], b[1], c[1]) : a[1] + 1) * SQ
      p.push(cwArrow(vx, vy, 9.5))
    }
    return { w: w * SQ + 2 * pad, h: h * SQ + 2 * pad, html: p.join('') }
  }
  /* 顺时针箭头圈（屏幕上） */
  function cwArrow(cx, cy, r) {
    var a0 = -150 * Math.PI / 180, a1 = 120 * Math.PI / 180
    var x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0), x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1)
    var tx = -Math.sin(a1), ty = Math.cos(a1)
    var hx = x1 - 3.2 * tx, hy = y1 - 3.2 * ty
    return '<path class="cw" d="M' + f2(x0) + ' ' + f2(y0) + ' A' + r + ' ' + r + ' 0 1 1 ' + f2(x1) + ' ' + f2(y1) + '" fill="none" stroke="#000" stroke-width="1.4"/>' +
      '<path d="M' + f2(hx + 2.2 * ty) + ' ' + f2(hy - 2.2 * tx) + ' L' + f2(x1) + ' ' + f2(y1) + ' L' + f2(hx - 2.2 * ty) + ' ' + f2(hy + 2.2 * tx) + '" fill="none" stroke="#000" stroke-width="1.4"/>'
  }

  /* 一个正方体（斜着看：上面、前面、右面）。face = { top, right, front }，每个是一段 0～1 小方块里的 svg */
  var CA = 30, CD = 19
  function cubeG(ox, oy, face, extra) {
    var p = ['<g transform="translate(' + f2(ox) + ' ' + f2(oy) + ')"' + (extra || '') + '>']
    p.push('<polygon points="0,' + CD + ' ' + CA + ',' + CD + ' ' + CA + ',' + (CD + CA) + ' 0,' + (CD + CA) + '" fill="#fff" stroke="#000" stroke-width="1.3"/>')
    p.push('<polygon points="0,' + CD + ' ' + CD + ',0 ' + (CA + CD) + ',0 ' + CA + ',' + CD + '" fill="#fff" stroke="#000" stroke-width="1.3"/>')
    p.push('<polygon points="' + CA + ',' + CD + ' ' + (CA + CD) + ',0 ' + (CA + CD) + ',' + CA + ' ' + CA + ',' + (CD + CA) + '" fill="#fff" stroke="#000" stroke-width="1.3"/>')
    /* 前面：(0,CD) 起，u 向右 CA，v 向下 CA；上面：(0,CD) 起，u 向右 CA，v 往里 (CD,-CD)；右面：(CA,CD) 起，u 往里，v 向下 */
    if (face.front) p.push('<g transform="matrix(' + CA + ' 0 0 ' + CA + ' 0 ' + CD + ')">' + face.front + '</g>')
    if (face.top) p.push('<g transform="matrix(' + CA + ' 0 ' + CD + ' ' + (-CD) + ' 0 ' + CD + ')">' + face.top + '</g>')
    if (face.right) p.push('<g transform="matrix(' + CD + ' ' + (-CD) + ' 0 ' + CA + ' ' + CA + ' ' + CD + ')">' + face.right + '</g>')
    p.push('</g>')
    return p.join('')
  }
  var CW = CA + CD, CH = CA + CD

  /* 一排 4 个选项正方体，下面写 A B C D */
  function optsSVG(opts, syms, cls, k, marks) {
    var GAP = 16, W = opts.length * (CW + GAP) - GAP + 8, H = CH + 16
    var p = [svgOpen(W, H, cls, k || 1.5)]
    opts.forEach(function (v, i) {
      var ox = 4 + i * (CW + GAP)
      p.push(cubeG(ox, 2, { top: symUnit(syms[v[0]]), right: symUnit(syms[v[1]]), front: symUnit(syms[v[2]]) }, ' class="opt" data-v="' + v.join(',') + '"'))
      p.push(txt(ox + CW / 2 - 4, H - 2, ABCD[i] + (marks && marks[i] ? ' ' + marks[i] : ''), 10))
    })
    p.push('</svg>')
    return p.join('')
  }

  function pairsText(pairs, show) {
    var how = { ge: '隔一个', z: 'Z 字两头', sheng: '剩下两个' }
    return pairs.map(function (f) { return show(f.a) + ' 和 ' + show(f.b) + '（' + how[f.how] + '）' }).join('，')
  }
  var PMARK = ['①', '②', '③']
  function pairMarks(pairs) {
    var m = [0, 1, 2, 3, 4, 5].map(function () { return '' })
    pairs.forEach(function (f, k) { m[f.a] = PMARK[k]; m[f.b] = PMARK[k] })
    return m
  }

  /* ================= 第一招 · 题型 zfind：Z 字两头找对面 ================= */

  function zNets(d) {
    return goodNets().filter(function (n) {
      if (n.zCnt === 0) return false
      if (d === 'L1') return n.w * n.h === 12
      return true
    })
  }
  function genZfind(s) {
    var d = s.difficulty || 'L1'
    var n = U.pick(zNets(d))
    var ks = n.ks
    var zs = ks.pairs.filter(function (f) { return f.how === 'z' })
    var sh = ks.pairs.filter(function (f) { return f.how === 'sheng' })
    var f
    if (d === 'L3') {
      /* 挑战：问的格要先用 Z 字找出一对，再「剩下两个」才知道 */
      if (!sh.length) return null
      f = sh[0]
    } else {
      if (!zs.length) return null
      f = U.pick(zs)
    }
    var t = U.rand() < 0.5 ? f.a : f.b, ans = partner(ks.pairs, t)
    if (n.opp[t] !== ans) return null
    var lab = U.shuffled(['1', '2', '3', '4', '5', '6'])
    var show = function (i) { return lab[i] }
    var stem = '下面是一个正方体的展开图，折成正方体后，' + lab[t] + ' 号面和几号面相对？'
    var sol = []
    if (f.how === 'z') {
      sol.push({ tag: '想一想', text: lab[t] + ' 号不在「隔一个」的两头。找拐两次弯的 Z 字：' + [f.a, f.via[0], f.via[1], f.b].map(show).join(' → ') + '，两头是对面。' })
    } else {
      sol.push({ tag: '想一想', text: lab[t] + ' 号隔一个、Z 字都找不到，先把别的对面找出来，剩下两个就是对面。' })
    }
    sol.push({ tag: '找一找', text: '三组对面：' + pairsText(ks.pairs, show) + '。' })
    sol.push({ tag: '小心陷阱', text: 'Z 字是 4 格、拐两次弯；只拐一次弯的 L 形（3 格），两头是邻居，不是对面。' })
    sol.push({ tag: '答', text: lab[t] + ' 号面和 ' + lab[ans] + ' 号面相对。' })
    return {
      topic: 'zhengfangjj',
      variant: 'zfind',
      stem: stem,
      stemHTML: stem + '<div>' + oneNet(n.S, { labels: lab }, 'fig-zf', 2.2) + '</div>',
      diagramHTML: '<div class="sol-diagram">' + oneNet(n.S, { labels: lab, marks: pairMarks(ks.pairs) }, '', 1.6).replace('<svg', '<svg style="max-height:26mm;width:auto"') + '<div class="dot-note">角上记号一样的两格是对面。</div></div>',
      answer: +lab[ans],
      unit: '',
      ansLabel: '答：' + lab[t] + ' 号面和',
      ansSuffix: '号面相对。',
      workLabel: '找一找',
      solution: sol,
      theme: n.key,
      key: 'zf:' + d + ':' + n.key + ':' + lab.join('') + ':' + t
    }
  }
  function oneNet(S, opt, cls, k) {
    var n = netSVG(S, opt)
    return svgOpen(n.w, n.h, cls, k || 2) + n.html + '</svg>'
  }

  /* ================= 第一招 · 题型 zbad：哪一个不是展开图 ================= */

  function rowNets(list, cls, k) {
    var CWn = 5 * SQ + 12, CHn = 4 * SQ + 6
    var W = list.length * CWn, H = CHn + 14
    var p = [svgOpen(W, H, cls, k || 1.5)]
    list.forEach(function (it, i) {
      var n = netSVG(it.S, it.opt)
      var ox = i * CWn + (CWn - n.w) / 2, oy = (CHn - n.h) / 2
      p.push('<g class="it" data-k="' + skey(it.S) + '" transform="translate(' + f2(ox) + ' ' + f2(oy) + ')">' + n.html + '</g>')
      p.push(txt(i * CWn + CWn / 2, H - 3, '(' + (i + 1) + ')', 10))
    })
    p.push('</svg>')
    return p.join('')
  }
  function genZbad(s) {
    var d = s.difficulty || 'L1'
    var lvl = d === 'L1' ? 1 : d === 'L2' ? 2 : 3
    var bads = allShapes().filter(function (n) { return n.bad === lvl && n.w <= 5 && n.h <= 4 })
    var goods = goodNets().filter(function (n) { return n.w <= 5 && n.h <= 4 })
    var b = U.pick(bads)
    var g = [U.pick(goods), U.pick(goods), U.pick(goods)]
    var keys = g.map(function (x) { return x.key })
    if (keys[0] === keys[1] || keys[1] === keys[2] || keys[0] === keys[2]) return null
    /* 能折的里面至少两个要用 Z 字（不是 141 型），不然第一招用不上 */
    if (g.filter(function (x) { return !x.easy }).length < 2) return null
    var list = U.shuffled(g.concat([b]))
    var ans = list.indexOf(b) + 1
    var why
    if (b.tian) why = '有 4 格围成「田」字，折不起来'
    else if (b.row5) why = '一排连着 5 格，中间那格左右都隔一个，有两个对面'
    else why = '★ 那格' + (lvl === 3 ? '用隔一个、Z 字' : '隔一个') + '找到两个对面（○），一个面只能有一个对面'
    var sol = list.map(function (n) {
      if (n === b) {
        if (n.tian) return { S: n.S, opt: { hl: tianCells(n.S) } }
        var st = n.ks.conflict, m = n.S.map(function () { return '' })
        if (st < 0) { /* 一排 5 格：中间那格 */
          st = rowMid(n.S)
        }
        m[st] = '★'
        n.ks.found.forEach(function (f) { if (f.a === st) m[f.b] = '○'; if (f.b === st) m[f.a] = '○' })
        return { S: n.S, opt: { marks: m } }
      }
      return { S: n.S, opt: { marks: pairMarks(n.ks.pairs) } }
    })
    var stem = '下面 4 个图形中，有一个不是正方体的展开图，它是第几个？'
    return {
      topic: 'zhengfangjj',
      variant: 'zbad',
      stem: stem,
      stemHTML: stem + '<div>' + rowNets(list.map(function (n) { return { S: n.S } }), 'fig-zfr', 1.5) + '</div>',
      diagramHTML: '<div class="sol-diagram">' + rowNets(sol, '', 1.2).replace('<svg', '<svg style="max-height:26mm;width:auto"') + '<div class="dot-note">①②③ 一样的两格是对面；灰色是「田」字；★ 有两个对面（○）。</div></div>',
      answer: ans,
      unit: '',
      ansLabel: '答：第',
      ansSuffix: '个不是正方体的展开图。',
      workLabel: '找一找',
      solution: [
        { tag: '想一想', text: '每个图都用隔一个、Z 字两头找对面：能找齐 3 组、每个面只有一个对面的，能折成正方体。' },
        { tag: '找一找', text: '第 ' + ans + ' 个：' + why + '。别的 3 个都能找齐 3 组对面。' },
        { tag: '小心陷阱', text: '样子怪的不一定折不成：2-3-1、2-2-2 这些斜着拐的，用 Z 字找得齐对面，就能折。' },
        { tag: '答', text: '第 ' + ans + ' 个。' }
      ],
      key: 'zb:' + d + ':' + list.map(function (n) { return n.key }).join(',')
    }
  }
  function tianCells(S) {
    var t = S.filter(function (p) { return idx(S, p[0] + 1, p[1]) >= 0 && idx(S, p[0], p[1] + 1) >= 0 && idx(S, p[0] + 1, p[1] + 1) >= 0 })[0]
    var o = {}
    ;[[0, 0], [1, 0], [0, 1], [1, 1]].forEach(function (d) { o[idx(S, t[0] + d[0], t[1] + d[1])] = 1 })
    return o
  }
  function rowMid(S) {
    for (var i = 0; i < S.length; i++) {
      var p = S[i]
      if (idx(S, p[0] - 2, p[1]) >= 0 && idx(S, p[0] - 1, p[1]) >= 0 && idx(S, p[0] + 1, p[1]) >= 0 && idx(S, p[0] + 2, p[1]) >= 0) return i
      if (idx(S, p[0], p[1] - 2) >= 0 && idx(S, p[0], p[1] - 1) >= 0 && idx(S, p[0], p[1] + 1) >= 0 && idx(S, p[0], p[1] + 2) >= 0) return i
    }
    return 0
  }

  /* ================= 第二、三招：折成哪个正方体 ================= */

  /* 一个角看得见的三面：上、右、前（顺时针）。顺时针三个面 (a,b,c) 可以摆成 [a,b,c]、[b,c,a]、[c,a,b] */
  function rotView(t, r) { return [t[r % 3], t[(r + 1) % 3], t[(r + 2) % 3]] }
  function viewOk(n, v) {
    return cornersOf(n.S).map(cyc).indexOf(cyc(v)) >= 0
  }
  function hasOpp(n, v) {
    return n.opp[v[0]] === v[1] || n.opp[v[1]] === v[2] || n.opp[v[0]] === v[2]
  }
  function oppView(n) {
    /* 同时露出一组对面的样子：一组对面 + 另一个面，随便摆 */
    var a = U.randInt(0, 5), b = n.opp[a]
    var others = [0, 1, 2, 3, 4, 5].filter(function (i) { return i !== a && i !== b })
    return U.shuffled([a, b, U.pick(others)])
  }
  function pickNets(d) {
    return goodNets().filter(function (n) {
      if (d === 'L1') return n.easy
      return n.w <= 5 && n.h <= 4
    })
  }
  function pickCommon(n, opts, d, vid, ans, reasons) {
    var syms = U.shuffled(SYM)
    var show = function (i) { return SYMCH[syms[i]] }
    var stem = '下面是一个正方体的展开图（有图案的一面朝外），折成正方体后是 A、B、C、D 中的哪一个？'
    var sol = [{ tag: '找对面', text: pairsText(n.ks.pairs, show) + '。' }]
    reasons.forEach(function (r, i) { if (r) sol.push({ tag: ABCD[i], text: r(show) }) })
    sol.push({ tag: '答', text: '选 ' + ABCD[ans] + '。' })
    return {
      topic: 'zhengfangjj',
      variant: vid,
      stem: stem,
      stemHTML: stem + '<div class="zfj-pick">' + oneNet(n.S, { syms: syms }, 'fig-zfj', 1.9) + optsSVG(opts, syms, 'fig-zfo', 1.5) + '</div>',
      diagramHTML: '<div class="sol-diagram">' + oneNet(n.S, { syms: syms, marks: pairMarks(n.ks.pairs), lcorner: vid === 'xuanxu' ? lOf(n, opts[ans]) : null }, '', 1.4).replace('<svg', '<svg style="max-height:24mm;width:auto"') +
        '<div class="dot-note">角上 ①②③ 一样的两格是对面' + (vid === 'xuanxu' ? '；箭头是顺时针读的那个 L 角' : '') + '。</div></div>',
      answer: ABCD[ans],
      unit: '',
      ansLabel: '答：选',
      ansSuffix: '。',
      workLabel: '找一找',
      solution: sol,
      theme: n.key,
      key: (vid === 'xuanmian' ? 'xm:' : 'xx:') + d + ':' + n.key + ':' + syms.join('.') + ':' + opts.map(function (v) { return v.join('') }).join(',')
    }
  }
  function lOf(n, v) {
    var L = lCorners(n.S)
    for (var i = 0; i < L.length; i++) if (cyc(L[i]) === cyc(v) || cyc(L[i]) === cyc([v[0], v[2], v[1]])) return L[i]
    return null
  }
  function inL(n, v) {
    var c1 = cyc(v), c2 = cyc([v[0], v[2], v[1]])
    return lCorners(n.S).some(function (L) { var c = cyc(L); return c === c1 || c === c2 })
  }

  function genXuanmian(s) {
    var d = s.difficulty || 'L1'
    var n = U.pick(pickNets(d))
    var C = cornersOf(n.S)
    var good = rotView(U.pick(C), U.randInt(0, 2))
    var opts = [good, oppView(n), oppView(n), oppView(n)]
    var cs = opts.map(function (v) { return v.join('') })
    for (var i = 0; i < 4; i++) for (var j = i + 1; j < 4; j++) if (cs[i] === cs[j]) return null
    /* 提高、挑战：错的选项里各露出不一样的一组对面 */
    if (d !== 'L1') {
      var ps = opts.slice(1).map(function (v) {
        var a = hasOppPair(n, v)
        return Math.min(a[0], a[1])
      })
      if (ps[0] === ps[1] || ps[1] === ps[2] || ps[0] === ps[2]) return null
    }
    var order = U.shuffled([0, 1, 2, 3])
    var O = order.map(function (k) { return opts[k] })
    var ans = order.indexOf(0)
    var reasons = O.map(function (v, i) {
      if (i === ans) return function (sh) { return '三个面里没有对面，折得出来。' }
      var pr = hasOppPair(n, v)
      return function (sh) { return sh(pr[0]) + ' 和 ' + sh(pr[1]) + ' 是对面，不会同时看见，不对。' }
    })
    return pickCommon(n, O, d, 'xuanmian', ans, reasons)
  }
  function hasOppPair(n, v) {
    for (var i = 0; i < 3; i++) for (var j = i + 1; j < 3; j++) if (n.opp[v[i]] === v[j]) return [v[i], v[j]]
    return null
  }

  function genXuanxu(s) {
    var d = s.difficulty || 'L1'
    var n = U.pick(pickNets(d))
    var C = cornersOf(n.S)
    /* 对的、反的都要在展开图上拐成 L 角，孩子才能对着读 */
    var withL = C.filter(function (t) { return inL(n, t) })
    var nMirror = d === 'L1' ? 1 : d === 'L2' ? 2 : 3
    if (withL.length < nMirror + 1) return null
    var pickT = U.shuffled(withL)
    var good = rotView(pickT[0], U.randInt(0, 2))
    var opts = [good]
    for (var i = 1; i <= nMirror; i++) {
      var t = pickT[i]
      opts.push(rotView([t[0], t[2], t[1]], U.randInt(0, 2)))
    }
    while (opts.length < 4) opts.push(oppView(n))
    var cs = opts.map(function (v) { return v.join('') })
    for (var a = 0; a < 4; a++) for (var b = a + 1; b < 4; b++) if (cs[a] === cs[b]) return null
    var order = U.shuffled([0, 1, 2, 3])
    var O = order.map(function (k) { return opts[k] })
    var ans = order.indexOf(0)
    var reasons = O.map(function (v, i) {
      var pr = hasOppPair(n, v)
      if (pr) return function (sh) { return sh(pr[0]) + ' 和 ' + sh(pr[1]) + ' 是对面，不会同时看见，不对。' }
      var L = lOf(n, v)
      var ok = i === ans
      return function (sh) {
        return '展开图上 L 角顺时针读：' + L.map(sh).join(' → ') + '；正方体上围着角顺时针读：' + v.map(sh).join(' → ') + (ok ? '，顺序一样，对。' : '，顺序反了，不对。')
      }
    })
    return pickCommon(n, O, d, 'xuanxu', ans, reasons)
  }

  /* ================= 第四招：骰子 ================= */

  function dieSVG(top, right, front, cls, k, mark) {
    var W = CW + 6, H = CH + 6
    return svgOpen(W, H, cls, k || 1.5) + cubeG(3, 3, { top: pipUnit(top), right: pipUnit(right), front: pipUnit(front) }, ' class="die" data-v="' + [top, right, front].join(',') + '"') + (mark || '') + '</svg>'
  }
  var FACE = { xia: '下面', hou: '后面', zuo: '左面' }

  function genShaizi(s) {
    var d = s.difficulty || 'L1'
    /* 看得见上、右、前三个面，三个数互相不是对面 */
    var top = U.randInt(1, 6), right, front
    var rest = [1, 2, 3, 4, 5, 6].filter(function (x) { return x !== top && x !== 7 - top })
    right = U.pick(rest)
    rest = rest.filter(function (x) { return x !== right && x !== 7 - right })
    front = U.pick(rest)
    var stem, ans, sol
    if (d === 'L1') {
      var ask = U.pick(['xia', 'hou', 'zuo'])
      var seen = { xia: top, hou: front, zuo: right }[ask]
      var seenName = { xia: '上面', hou: '前面', zuo: '右面' }[ask]
      ans = 7 - seen
      stem = '骰子相对的两个面，点数加起来是 7。这个骰子的' + FACE[ask] + '是几点？'
      sol = [
        { tag: '想一想', text: FACE[ask] + '的对面是' + seenName + '，' + seenName + '是 ' + seen + ' 点。' },
        { tag: '算一算', text: '7 − ' + seen + ' = ' + ans + '。' },
        { tag: '答', text: FACE[ask] + '是 ' + ans + ' 点。' }
      ]
      return dieQ(d, stem, ans, '答：' + FACE[ask] + '是', '点。', sol, top, right, front, 'L1:' + ask)
    }
    if (d === 'L2') {
      ans = 21 - top - right - front
      stem = '骰子相对的两个面，点数加起来是 7。这个骰子看不见的三个面（下面、后面、左面），点数一共是多少？'
      sol = [
        { tag: '想一想', text: '看不见的三个面，正好是看得见的三个面的对面：下面对上面，后面对前面，左面对右面。' },
        { tag: '算一算', text: '下面 7 − ' + top + ' = ' + (7 - top) + '，后面 7 − ' + front + ' = ' + (7 - front) + '，左面 7 − ' + right + ' = ' + (7 - right) + '；' + (7 - top) + ' + ' + (7 - front) + ' + ' + (7 - right) + ' = ' + ans + '。' },
        { tag: '验一验', text: '三组对面一共 7 + 7 + 7 = 21，21 − ' + top + ' − ' + right + ' − ' + front + ' = ' + ans + '。' },
        { tag: '答', text: '一共 ' + ans + ' 点。' }
      ]
      return dieQ(d, stem, ans, '答：一共', '点。', sol, top, right, front, 'L2')
    }
    /* 挑战：特别的骰子，不是对面和 7：上下和 s1，左右和 s2，问后面 */
    var perm = U.shuffled([1, 2, 3, 4, 5, 6])
    top = perm[0]; var bot = perm[1]; right = perm[2]; var left = perm[3]; front = perm[4]; var back = perm[5]
    var s1 = top + bot, s2 = right + left
    if (s1 === 7 || s2 === 7) return null
    if (s1 === s2) return null
    /* 只看「上下和 s1、左右和 s2、看得见的三个数」，后面必须唯一（程序把 1～6 所有摆法都试一遍） */
    var cand = {}
    permute([1, 2, 3, 4, 5, 6]).forEach(function (q) {
      if (q[0] === top && q[2] === right && q[4] === front && q[0] + q[1] === s1 && q[2] + q[3] === s2) cand[q[5]] = 1
    })
    if (Object.keys(cand).length !== 1) return null
    ans = back
    stem = '一个特别的骰子，6 个面是 1～6 点，各不相同。上面和下面的点数加起来是 ' + s1 + '，左面和右面加起来是 ' + s2 + '。后面是几点？'
    sol = [
      { tag: '想一想', text: '这个骰子不是对面和 7，要按题里说的算。' },
      { tag: '算一算', text: '下面 ' + s1 + ' − ' + top + ' = ' + bot + '；左面 ' + s2 + ' − ' + right + ' = ' + left + '。' },
      { tag: '找一找', text: '已经有 ' + [top, bot, right, left, front].join('、') + '，1～6 里只剩 ' + back + '，就是后面。' },
      { tag: '答', text: '后面是 ' + back + ' 点。' }
    ]
    return dieQ(d, stem, ans, '答：后面是', '点。', sol, top, right, front, 'L3:' + s1 + ':' + s2)
  }
  function permute(a) {
    if (a.length <= 1) return [a.slice()]
    var out = []
    a.forEach(function (x, i) {
      permute(a.slice(0, i).concat(a.slice(i + 1))).forEach(function (r) { out.push([x].concat(r)) })
    })
    return out
  }
  function dieQ(d, stem, ans, al, as, sol, top, right, front, kx) {
    return {
      topic: 'zhengfangjj',
      variant: 'shaizi',
      stem: stem,
      stemHTML: stem + '<div>' + dieSVG(top, right, front, 'fig-zfd', 1.6) + '</div>',
      answer: ans,
      unit: '',
      ansLabel: al,
      ansSuffix: as,
      solution: sol,
      key: 'sz:' + d + ':' + top + right + front + ':' + kx
    }
  }

  /* 一排木块：每块写 1～6、对面和 7；挨着的两个面加起来都是 S。最左边的左面是 a，最右边的右面是几？ */
  function chainVals(a, S, n) {
    var out = [], left = a
    for (var i = 0; i < n; i++) {
      var right = 7 - left
      out.push([left, right])
      left = S - right
    }
    return out
  }
  function chainSVG(n, a, cls, k, vals) {
    var LW = 22
    var W = LW + n * CA + CD + 6, H = CH + 8
    var p = [svgOpen(W, H, cls, k || 1.4)]
    var ox = LW
    for (var i = 0; i < n; i++) {
      var x = ox + i * CA
      var face = {}
      if (i === n - 1) face.right = numUnit(vals ? vals[i][1] : '?')
      p.push(cubeG(x, 4, face, ' class="blk"'))
    }
    if (vals) for (var j = 0; j < n - 1; j++) p.push(txt(ox + j * CA + CA - 5, 4 + CD + CA / 2 + 3, vals[j][1], 8) + txt(ox + j * CA + CA + 5, 4 + CD + CA / 2 + 3, vals[j + 1][0], 8))
    /* 最左边的左面：箭头标出来 */
    var ay = 4 + CD + CA / 2
    p.push('<path d="M2 ' + ay + ' L' + (LW - 2) + ' ' + ay + ' M' + (LW - 6) + ' ' + (ay - 3) + ' L' + (LW - 2) + ' ' + ay + ' L' + (LW - 6) + ' ' + (ay + 3) + '" fill="none" stroke="#000" stroke-width="1.2"/>')
    p.push(txt(9, ay - 4, a, 10, ' class="lefta"'))
    p.push('</svg>')
    return p.join('')
  }
  function genJieli(s) {
    var d = s.difficulty || 'L1'
    var n = d === 'L1' ? 2 : d === 'L2' ? 3 : U.randInt(4, 5)
    var S = d === 'L1' ? U.randInt(6, 9) : U.randInt(5, 10)
    if (S === 7) return null
    var a = U.randInt(1, 6)
    var v = chainVals(a, S, n)
    if (!v.every(function (lr) { return lr[0] >= 1 && lr[0] <= 6 })) return null
    var ans = v[n - 1][1]
    var steps = []
    v.forEach(function (lr, i) {
      steps.push((i === 0 ? '第 1 块左面 ' + lr[0] : '挨着 ' + S + ' − ' + v[i - 1][1] + ' = ' + lr[0]) + '，对面 7 − ' + lr[0] + ' = ' + lr[1])
    })
    var stem = '有 ' + n + ' 个一样的正方体木块，每块 6 个面写着 1～6，相对的两个面加起来是 7。把它们排成一排，挨着的两个面上的数加起来都是 ' + S + '。最左边那块的左面写着 ' + a + '（箭头指的面），最右边那块的右面「?」写着几？'
    return {
      topic: 'zhengfangjj',
      variant: 'jieli',
      stem: stem,
      stemHTML: stem + '<div>' + chainSVG(n, a, 'fig-zfc', 1.4) + '</div>',
      diagramHTML: '<div class="sol-diagram">' + chainSVG(n, a, '', 1.1, v).replace('<svg', '<svg style="max-height:22mm;width:auto"') + '<div class="dot-note">挨着的两个面写在缝的两边。</div></div>',
      answer: ans,
      unit: '',
      ansLabel: '答：「?」写着',
      ansSuffix: '。',
      workLabel: '推一推',
      solution: [
        { tag: '想一想', text: '一块里面：左面和右面是对面，加起来 7；两块之间：挨着的两个面加起来 ' + S + '。两条轮流用，一块一块接力。' },
        { tag: '推一推', text: steps.join('；') + '。' },
        { tag: '小心陷阱', text: '挨着的两个面加起来是 ' + S + '，不是 7；别把「对面」和「挨着」弄混。' },
        { tag: '答', text: '「?」写着 ' + ans + '。' }
      ],
      key: 'jl:' + d + ':' + n + ':' + S + ':' + a
    }
  }

  /* ================= 讲解页插图 ================= */

  /* 先想一想：2-3-1 型，隔一个只找到一对 */
  var HOOK_S = [[0, 0], [0, 1], [1, 1], [2, 1], [2, 2], [3, 2]]
  var HOOK_FIG = oneNet(HOOK_S, { labels: ['1', '2', '3', '4', '5', '6'] }, 'fig-zf', 1.6)
  var M1_FIG = oneNet(HOOK_S, { labels: ['1', '2', '3', '4', '5', '6'], marks: ['③', '①', '②', '①', '③', '②'], zpath: [2, 3, 4, 5], hl: { 2: 1, 3: 1, 4: 1, 5: 1 } }, '', 1.5)
  var M2_NET = [[0, 1], [1, 1], [2, 1], [3, 1], [1, 0], [2, 2]]
  var M2_SYM = ['yuan', 'fang', 'dian', 'cha', 'shi', 'shuang']
  var M2_FIG = (function () {
    var n = netSVG(M2_NET, { syms: M2_SYM })
    /* 对：上 ＋、右 ●、前 ■（顺时针看过）；错：○ 和 ● 一起露出来 */
    var C = cornersOf(M2_NET), good = null
    C.forEach(function (t) { if (!good && t.indexOf(1) >= 0 && t.indexOf(4) >= 0) good = t })
    var W = n.w + 2 * (CW + 10) + 6, H = Math.max(n.h, CH + 14)
    return svgOpen(W, H, '', 1.25) + n.html +
      cubeG(n.w + 6, 2, { top: symUnit(M2_SYM[good[0]]), right: symUnit(M2_SYM[good[1]]), front: symUnit(M2_SYM[good[2]]) }) + txt(n.w + 6 + CW / 2 - 4, H - 1, '√', 10) +
      cubeG(n.w + 16 + CW, 2, { top: symUnit('shi'), right: symUnit('dian'), front: symUnit('yuan') }) + txt(n.w + 16 + CW + CW / 2 - 4, H - 1, '×', 10) + '</svg>'
  })()
  var M3_FIG = (function () {
    var L = lCorners(M2_NET).filter(function (t) { return t.indexOf(4) >= 0 && t.indexOf(1) >= 0 && t.indexOf(2) >= 0 })[0]
    var n = netSVG(M2_NET, { syms: M2_SYM, lcorner: L, hl: (function () { var o = {}; L.forEach(function (i) { o[i] = 1 }); return o })() })
    var W = n.w + CW + 30, H = Math.max(n.h, CH + 8)
    var cx = n.w + 14
    /* 正方体：上、右、前顺时针 = L 角顺时针 */
    var g = cubeG(cx, 4, { top: symUnit(M2_SYM[L[0]]), right: symUnit(M2_SYM[L[1]]), front: symUnit(M2_SYM[L[2]]) })
    return svgOpen(W, H, '', 1.3) + n.html + g + cwArrow(cx + CA, 4 + CD, 8) + '</svg>'
  })()
  var M4_FIG = chainSVG(3, 2, '', 1.1, chainVals(2, 8, 3))

  var TOPIC = {
    id: 'zhengfangjj',
    no: '42',
    stage: 'L1',
    name: '正方体展开图（进阶）',
    lesson: {
      v2: true,
      type: 'method',
      think: { q: '3 个骰子（对面点数加起来是 7）叠成一摞放在桌上，最上面是 5 点。叠在一起挨着的面和贴着桌子的面，点数一共是多少？', a: '每个骰子的上面和下面加起来都是 7，3 个骰子一共 7 + 7 + 7 = 21；去掉看得见的最上面 5 点，21 − 5 = 16（点）。' },
      title: '正方体展开图（进阶）· 方法讲解',
      goal: '隔一个找不到的对面，用 Z 字两头找；选折成的正方体，对面不会一起看见，L 角顺时针的顺序不变；骰子对面凑 7，一块一块接力推。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '「立体图形：正方体展开图」那一课学过：一条线上隔一个是对面，找到两对，剩下两个也是对面。',
            '可是下面这个展开图，隔一个只找得到 2 和 4 一对。3 号的对面是谁？'
          ],
          figHTML: HOOK_FIG
        },
        {
          kind: 'move',
          name: 'Z 字两头是对面',
          tip: '隔一个找不到，就找 Z 字：4 格拐两次弯，两头朝两边伸出去，两头是对面。',
          steps: [
            '先用「隔一个」找对面：2 和 4。',
            '3 号隔一个找不到：从 3 往右到 4，往下到 5，再往右到 6，这 4 格拐两次弯像个 Z 字，两头 3 和 6 是对面。',
            '找到两对，剩下的 1 和 5 就是第三对。'
          ],
          pitfall: '只拐一次弯的 L 形（3 格），两头是邻居，不是对面；Z 字要 4 格、拐两次弯。',
          figHTML: M1_FIG,
          variants: ['zfind', 'zbad']
        },
        {
          kind: 'move',
          name: '对面不会一起看见',
          tip: '问折成哪个正方体：先找出三组对面，哪个选项同时露出一组对面，就排除。',
          steps: [
            '用隔一个、Z 字两头找出三组对面，做上记号。',
            '看每个选项露出来的三个面：有一组对面同时露出来的，打叉。',
            '剩下的就是答案。'
          ],
          pitfall: '正方体斜着看，最多看见 3 个面，这 3 个面两两挨着，没有对面。',
          figHTML: M2_FIG,
          variants: ['xuanmian']
        },
        {
          kind: 'move',
          name: '围着一个角，转的方向不变',
          tip: '排除完还剩两个？看顺序：展开图上三格拐成 L 形围着一个角，折起来还围着这个角，顺时针的顺序不变。',
          steps: [
            '在展开图上找到这三个面拐成的 L 角，顺着时针读一圈。',
            '在正方体上，围着朝我们的那个角（上、右、前），也顺着时针读一圈。',
            '两圈的顺序一样（从哪个开始读都行）就对；反了就不对。'
          ],
          pitfall: '三个面都对、位置反了也不行：上、右、前顺时针是「上 → 右 → 前」。',
          figHTML: M3_FIG,
          variants: ['xuanxu']
        },
        {
          kind: 'move',
          name: '对面凑 7，接力推',
          tip: '骰子没有展开图：相对的两个面加起来是 7，看得见一个面，就知道它的对面。',
          steps: [
            '看不见的面，找它的对面：下面对上面，后面对前面，左面对右面。',
            '用 7 减去看得见的那个数。',
            '一排木块：一块里面对面凑 7，两块之间挨着的凑题目给的数，一块一块接力推过去。'
          ],
          pitfall: '挨着的两个面不是对面：要用题目说的和，不是 7。',
          figHTML: M4_FIG,
          variants: ['shaizi', 'jieli']
        },
        {
          kind: 'pick',
          rows: [
            ['展开图拐着弯，隔一个找不齐对面', 'Z 字两头是对面', ['zfind', 'zbad']],
            ['问折成哪个正方体，选项里露出对面', '对面不会一起看见', ['xuanmian']],
            ['选项三个面都不是对面', '围着一个角，转的方向不变', ['xuanxu']],
            ['骰子、写着 1～6 的木块', '对面凑 7，接力推', ['shaizi', 'jieli']]
          ]
        },
        { kind: 'chant', chant: '隔一个找不到，Z 字两头是对面；对面不会一起见；L 角顺时针，折起来不会变；骰子对面凑成 7，一块一块往下推。' }
      ]
    },
    variants: [
      { id: 'zfind', setting: 'vZfjZfind', label: 'Z 字两头找对面', idea: '问的格不在「隔一个」的两头：找 4 格拐两次弯的 Z 字，两头是对面；再不行就先找两对，剩下两个是对面。', gen: retry(genZfind) },
      { id: 'zbad', setting: 'vZfjZbad', label: '哪个不是展开图', idea: '每个图都用隔一个、Z 字两头找对面：有田字、或者有一格找到两个对面的，折不成；斜着拐的能找齐 3 组对面就能折。', gen: retry(genZbad) },
      { id: 'xuanmian', setting: 'vZfjXuanmian', label: '折成哪个正方体（对面）', idea: '先找出三组对面；选项里同时露出一组对面的排除，剩下的就是。', gen: retry(genXuanmian) },
      { id: 'xuanxu', setting: 'vZfjXuanxu', label: '折成哪个正方体（顺序）', idea: '露出对面的先排除；剩下的在展开图上找三格拐成的 L 角，顺时针读一圈，和正方体上「上 → 右 → 前」顺时针比，顺序一样才对。', gen: retry(genXuanxu) },
      { id: 'shaizi', setting: 'vZfjShaizi', label: '骰子看不见的面', idea: '看不见的面找它的对面，用 7 减；看不见的三个面一共 21 减去看得见的；特别的骰子按题里给的和算，1～6 剩下的那个。', gen: retry(genShaizi) },
      { id: 'jieli', setting: 'vZfjJieli', label: '一排木块接力推', idea: '一块里面左右是对面，凑 7；两块之间挨着的面，凑题目给的数；从最左边一块一块推到最右边。', gen: retry(genJieli) }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '正方体展开图（进阶）· ' + U.DIFF_LABEL[s.difficulty || 'L1']
    }
  }

  TOPIC._test = {
    allShapes: allShapes, goodNets: goodNets, normals: normals, oppOf: oppOf, kidScan: kidScan, lCorners: lCorners, cornersOf: cornersOf,
    cyc: cyc, chainVals: chainVals, netSVG: netSVG, oneNet: oneNet, optsSVG: optsSVG, cubeG: cubeG, symUnit: symUnit, pipUnit: pipUnit,
    numUnit: numUnit, dieSVG: dieSVG, chainSVG: chainSVG, cwArrow: cwArrow, SYM: SYM, SYMCH: SYMCH, CA: CA, CD: CD, HAND: function () { return HAND }
  }
  root.SumSum.aoshu.topics.zhengfangjj = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
