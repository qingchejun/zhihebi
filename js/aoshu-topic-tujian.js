/**
 * 知识点「图形的加减」（对照学而思 1 级第 20 讲好方法 2、4；拆题笔记 docs/xes-1ji/20-思维游戏.md）。
 * 课型 method，两招：
 *   第一招 看符号：九宫格每行「图形 + / − 结果」，加号变成两个一样的，减号剩一半（fuhao）。
 *   第二招 补回去：方格图形 A − B = ?，先数格子划掉格数不对的，再把 B 补到选项上，拼回 A 的就是答案（jian）；
 *          反过来 ? − B = C，把 B 补到 C 上（bu，挑战，默认不出）。
 * 图都是黑白 SVG，只靠线条区分。
 * key 带全部参数，tools/check-aoshu-gen.js 的 checkTujian 独立重算（另写的枚举，不调这里的函数）。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util

  function f2(n) { return +(+n).toFixed(2) }
  var CIRC = ['①', '②', '③', '④']

  /* ---------------- 方格图形（多连方块）小工具 ---------------- */
  /* 图形 = 格子列表 [[行, 列], …]；摆的位置不同、转一转翻一翻一样，都看成同一个形状 */
  function norm(cells) {
    var r0 = Infinity, c0 = Infinity
    cells.forEach(function (p) { if (p[0] < r0) r0 = p[0]; if (p[1] < c0) c0 = p[1] })
    return cells.map(function (p) { return [p[0] - r0, p[1] - c0] }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1] })
  }
  function pkey(cells) { return norm(cells).map(function (p) { return p[0] + ',' + p[1] }).join(';') }
  function unkey(k) { return k.split(';').map(function (s) { return s.split(',').map(Number) }) }
  /* 8 种朝向（转 0/90/180/270，再翻一翻），去重 */
  function syms(cells) {
    var out = [], seen = {}
    for (var t = 0; t < 8; t++) {
      var m = cells.map(function (p) {
        var r = p[0], c = p[1]
        if (t >= 4) c = -c
        for (var i = 0; i < t % 4; i++) { var x = r; r = c; c = -x }
        return [r, c]
      })
      var k = pkey(m)
      if (!seen[k]) { seen[k] = 1; out.push(norm(m)) }
    }
    return out
  }
  /* 同一个形状（转一转、翻一翻算一样）的代表键 */
  function canon(cells) { return syms(cells).map(pkey).sort()[0] }
  function cellSet(cells) { var o = {}; cells.forEach(function (p) { o[p[0] + ',' + p[1]] = 1 }); return o }
  function connected(cells) {
    if (!cells.length) return false
    var set = cellSet(cells), seen = {}, st = [cells[0]], n = 0
    seen[cells[0][0] + ',' + cells[0][1]] = 1
    while (st.length) {
      var p = st.pop(); n++
      ;[[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var k = (p[0] + d[0]) + ',' + (p[1] + d[1])
        if (set[k] && !seen[k]) { seen[k] = 1; st.push([p[0] + d[0], p[1] + d[1]]) }
      })
    }
    return n === cells.length
  }
  function bbox(cells) {
    var n = norm(cells), h = 0, w = 0
    n.forEach(function (p) { if (p[0] + 1 > h) h = p[0] + 1; if (p[1] + 1 > w) w = p[1] + 1 })
    return { h: h, w: w }
  }
  function isRect(cells) { var b = bbox(cells); return b.h * b.w === cells.length }
  /* 挨着图形外边、还空着的格 */
  function frontier(cells) {
    var set = cellSet(cells), out = [], seen = {}
    cells.forEach(function (p) {
      ;[[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var r = p[0] + d[0], c = p[1] + d[1], k = r + ',' + c
        if (!set[k] && !seen[k]) { seen[k] = 1; out.push([r, c]) }
      })
    })
    return out
  }
  /* 随机长一个 n 格的连成一片的形状（不超过 maxH × maxW） */
  function randPoly(n, maxH, maxW) {
    for (var t = 0; t < 50; t++) {
      var cells = [[0, 0]]
      while (cells.length < n) cells.push(U.pick(frontier(cells)))
      var b = bbox(cells)
      if (b.h <= (maxH || 9) && b.w <= (maxW || 9)) return norm(cells)
    }
    return null
  }
  /*
   * 用 pieces 里的几块（每块能转、能翻）正好铺满 target，铺法有几种（数到 limit 为止）。
   * stars：可选，{ 'r,c': 1 } —— 每块里必须正好有一个 ★。
   */
  function tileCount(target, pieces, limit, stars) {
    var left = cellSet(target)
    var total = target.length
    var orients = pieces.map(syms)
    var used = pieces.map(function () { return false })
    var cnt = 0
    limit = limit || 1
    var size = pieces.reduce(function (a, p) { return a + p.length }, 0)
    if (size !== total) return 0
    function firstEmpty() {
      var best = null
      for (var k in left) {
        if (!left[k]) continue
        var p = k.split(',').map(Number)
        if (!best || p[0] < best[0] || (p[0] === best[0] && p[1] < best[1])) best = p
      }
      return best
    }
    function go(rem) {
      if (cnt >= limit) return
      if (rem === 0) { cnt++; return }
      var e = firstEmpty()
      var tried = {}
      for (var i = 0; i < pieces.length; i++) {
        if (used[i]) continue
        var ck = pkey(pieces[i])
        if (tried[ck]) continue // 一样的块只试一次
        tried[ck] = 1
        for (var j = 0; j < orients[i].length; j++) {
          var o = orients[i][j]
          var dr = e[0] - o[0][0], dc = e[1] - o[0][1]
          var ks = [], ok = true, star = 0
          for (var q = 0; q < o.length; q++) {
            var k = (o[q][0] + dr) + ',' + (o[q][1] + dc)
            if (!left[k]) { ok = false; break }
            if (stars && stars[k]) star++
            ks.push(k)
          }
          if (!ok || (stars && star !== 1)) continue
          ks.forEach(function (k) { left[k] = 0 })
          used[i] = true
          go(rem - o.length)
          used[i] = false
          ks.forEach(function (k) { left[k] = 1 })
          if (cnt >= limit) return
        }
      }
    }
    go(total)
    return cnt
  }
  /* 画一个方格图形：细线分格，外边粗线；mark: { 'r,c': '★' } 格里写字 */
  function polySVG(cells, x, y, S, mark) {
    var set = cellSet(cells), s = []
    cells.forEach(function (p) {
      s.push('<rect x="' + f2(x + p[1] * S) + '" y="' + f2(y + p[0] * S) + '" width="' + S + '" height="' + S + '" fill="none" stroke="#000" stroke-width="0.6"/>')
    })
    var d = []
    cells.forEach(function (p) {
      var X = x + p[1] * S, Y = y + p[0] * S
      if (!set[(p[0] - 1) + ',' + p[1]]) d.push('M' + f2(X) + ' ' + f2(Y) + 'h' + S)
      if (!set[(p[0] + 1) + ',' + p[1]]) d.push('M' + f2(X) + ' ' + f2(Y + S) + 'h' + S)
      if (!set[p[0] + ',' + (p[1] - 1)]) d.push('M' + f2(X) + ' ' + f2(Y) + 'v' + S)
      if (!set[p[0] + ',' + (p[1] + 1)]) d.push('M' + f2(X + S) + ' ' + f2(Y) + 'v' + S)
    })
    s.push('<path d="' + d.join('') + '" stroke="#000" stroke-width="2" stroke-linecap="square" fill="none"/>')
    if (mark) cells.forEach(function (p) {
      var m = mark[p[0] + ',' + p[1]]
      if (m) s.push('<text x="' + f2(x + p[1] * S + S / 2) + '" y="' + f2(y + p[0] * S + S * 0.72) + '" font-size="' + f2(S * 0.66) + '" text-anchor="middle">' + m + '</text>')
    })
    return s.join('')
  }
  var POLY = { norm: norm, pkey: pkey, unkey: unkey, syms: syms, canon: canon, connected: connected, bbox: bbox, isRect: isRect, frontier: frontier, randPoly: randPoly, tileCount: tileCount, polySVG: polySVG }

  /* ---------------- ①看符号：九宫格里的加号、减号 ---------------- */
  var ST = ' fill="none" stroke="#000" stroke-width="2" stroke-linejoin="round"'
  var GL = {
    sq: { name: '正方形', w: '<rect x="8" y="8" width="24" height="24"' + ST + '/>', h: '<rect x="8" y="8" width="12" height="24"' + ST + '/>' },
    ci: { name: '圆', w: '<circle cx="20" cy="20" r="13"' + ST + '/>', h: '<path d="M20 7A13 13 0 0 0 20 33Z"' + ST + '/>' },
    tr: { name: '三角形', w: '<path d="M20 7L33 32H7Z"' + ST + '/>', h: '<path d="M20 7V32H7Z"' + ST + '/>' },
    di: { name: '菱形', w: '<path d="M20 5L32 20L20 35L8 20Z"' + ST + '/>', h: '<path d="M20 5V35L8 20Z"' + ST + '/>' },
    tp: { name: '梯形', w: '<path d="M14 9H26L34 31H6Z"' + ST + '/>', h: '<path d="M14 9H20V31H6Z"' + ST + '/>' }
  }
  var GL_IDS = ['sq', 'ci', 'tr', 'di', 'tp']
  /* 一个格子里的图：g 形状，f 'w' 整个 / 'h' 一半 / 'd' 两个 */
  function glyph(g, f, x, y, sc) {
    sc = sc || 1
    var body = f === 'd'
      ? '<g transform="translate(0 10) scale(0.5)">' + GL[g].w + '</g><g transform="translate(20 10) scale(0.5)">' + GL[g].w + '</g>'
      : GL[g][f]
    return '<g transform="translate(' + f2(x) + ' ' + f2(y) + ') scale(' + sc + ')">' + body + '</g>'
  }
  function formName(g, f) { return f === 'w' ? GL[g].name : f === 'h' ? '半个' + GL[g].name : '两个' + GL[g].name }
  /* rows: [[形状, '+'|'-'], …]；blank: [行, 列(0 或 2)] 或 null；opts: [[形状, 样子], …] */
  function fuhaoSVG(rows, blank, opts, style) {
    var C = 40
    var W = 3 * C + 4 + (opts ? 104 : 0), H = 3 * C + 4
    var s = ['<svg class="fig-tb"' + (style ? ' style="' + style + '"' : '') + ' viewBox="0 0 ' + W + ' ' + H + '" width="' + W * 1.5 + '" height="' + H * 1.5 + '">']
    rows.forEach(function (row, r) {
      for (var c = 0; c < 3; c++) {
        var x = 2 + c * C, y = 2 + r * C
        s.push('<rect x="' + x + '" y="' + y + '" width="' + C + '" height="' + C + '" fill="none" stroke="#000" stroke-width="1.2"/>')
        if (blank && blank[0] === r && blank[1] === c) {
          s.push('<text x="' + (x + C / 2) + '" y="' + (y + C / 2 + 7) + '" font-size="20" text-anchor="middle" font-weight="bold">?</text>')
        } else if (c === 1) {
          s.push('<text x="' + (x + C / 2) + '" y="' + (y + C / 2 + 8) + '" font-size="24" text-anchor="middle">' + (row[1] === '+' ? '+' : '−') + '</text>')
        } else {
          s.push(glyph(row[0], c === 0 ? 'w' : row[1] === '+' ? 'd' : 'h', x, y))
        }
      }
    })
    if (opts) {
      var ox = 3 * C + 14
      opts.forEach(function (o, i) {
        var x = ox + (i % 2) * 46, y = 6 + Math.floor(i / 2) * 58
        s.push('<rect x="' + x + '" y="' + y + '" width="36" height="36" fill="none" stroke="#000" stroke-width="0.6"/>')
        s.push(glyph(o[0], o[1], x, y, 0.9))
        s.push('<text x="' + (x + 18) + '" y="' + (y + 48) + '" font-size="9" text-anchor="middle">' + CIRC[i] + '</text>')
      })
    }
    s.push('</svg>')
    return s.join('')
  }

  function genFuhao(s) {
    var d = s.difficulty || 'L1'
    var gs = U.shuffled(GL_IDS.slice()).slice(0, 3)
    var ops = [U.pick(['+', '-']), U.pick(['+', '-']), U.pick(['+', '-'])]
    if (d === 'L1') { if (ops[0] !== ops[2] && ops[1] !== ops[2]) return null }
    else if (ops[0] === ops[1]) return null
    var rows = gs.map(function (g, i) { return [g, ops[i]] })
    var bc = d === 'L3' && U.rand() < 0.5 ? 0 : 2
    var g = gs[2], op = ops[2], res = op === '+' ? 'd' : 'h', opp = op === '+' ? 'h' : 'd'
    var other = U.pick(GL_IDS.filter(function (x) { return x !== g }))
    var right, cand
    if (bc === 2) {
      right = [g, res]
      cand = [[g, 'w'], [g, opp], [other, res]]
    } else {
      right = [g, 'w']
      cand = [[g, res], [g, opp], [other, 'w']]
    }
    var opts = U.shuffled([right].concat(cand))
    var ans = opts.indexOf(right) + 1
    var opTxt = function (o) { return o === '+' ? '加号，变成两个一样的' : '减号，只剩一半' }
    var r0 = rows[0], r1 = rows[1]
    var stem = '按规律，「?」处应该是哪一个？'
    var calc = bc === 2
      ? '第 3 行是' + GL[g].name + '，中间是' + opTxt(op) + '：「?」是' + formName(g, res) + '。'
      : '第 3 行中间是' + (op === '+' ? '加号' : '减号') + '，结果是' + formName(g, res) + '，反过来想：原来是一个整的' + GL[g].name + '。'
    return {
      topic: 'tujian',
      variant: 'fuhao',
      stem: stem,
      stemHTML: stem + '<div>' + fuhaoSVG(rows, [2, bc], opts) + '</div>',
      diagramHTML: '<div class="sol-diagram">' + fuhaoSVG(rows, null, null, 'max-height:16mm;width:auto') + '</div>',
      answer: ans,
      unit: '',
      ansLabel: '答：选',
      ansSuffix: '号。',
      workLabel: '看符号',
      solution: [
        { tag: '想一想', text: '每行中间是符号：加号 —— 图形变成两个一样的；减号 —— 图形只剩一半。' },
        { tag: '找规律', text: '第 1 行：' + GL[r0[0]].name + (r0[1] === '+' ? ' 加号，变成两个' : ' 减号，剩一半') + '；第 2 行：' + GL[r1[0]].name + (r1[1] === '+' ? ' 加号，变成两个' : ' 减号，剩一半') + '。' },
        { tag: '算一算', text: calc },
        { tag: '小心陷阱', text: '只看形状不看符号，会选成整个的或者弄反。' },
        { tag: '答', text: '选 ' + CIRC[ans - 1] + ' 号。' }
      ],
      key: 'fuhao:' + d + ':' + rows.map(function (r) { return r[0] + r[1] }).join(',') + ':' + bc + ':' + opts.map(function (o) { return o[0] + o[1] }).join('-')
    }
  }

  /* ---------------- ②补回去：方格图形的减法 ---------------- */
  function shift(cells, dr, dc) { return cells.map(function (p) { return [p[0] + dr, p[1] + dc] }) }
  /* B（可转可翻）放进 A 的每个位置，剩下的形状（代表键）都有哪些 */
  function remainders(A, B) {
    var set = {}, keyA = {}
    A.forEach(function (p) { keyA[p[0] + ',' + p[1]] = 1 })
    var bb = bbox(A)
    syms(B).forEach(function (b) {
      for (var dr = -4; dr <= bb.h; dr++) for (var dc = -4; dc <= bb.w; dc++) {
        var ok = b.every(function (p) { return keyA[(p[0] + dr) + ',' + (p[1] + dc)] })
        if (!ok) continue
        var bk = {}
        b.forEach(function (p) { bk[(p[0] + dr) + ',' + (p[1] + dc)] = 1 })
        var rem = A.filter(function (p) { return !bk[p[0] + ',' + p[1]] })
        if (rem.length) set[canon(rem)] = 1
      }
    })
    return set
  }
  /* 选项 O 减去 B（可转可翻）能不能剩下 C 的形状 */
  function canMinus(O, B, C) {
    return !!remainders(O, B)[canon(C)]
  }
  function removeOk(cells, i) {
    var rest = cells.filter(function (_, j) { return j !== i })
    return connected(rest) ? rest : null
  }
  /* 改一改 R：挪一格（格数不变）/ 多一格 / 少一格 */
  function tweak(R, kind) {
    for (var t = 0; t < 40; t++) {
      if (kind === 'more') return norm(R.concat([U.pick(frontier(R))]))
      var i = U.randInt(0, R.length - 1)
      var rest = removeOk(R, i)
      if (!rest) continue
      if (kind === 'less') return norm(rest)
      var f = frontier(rest).filter(function (p) { return !(p[0] === R[i][0] && p[1] === R[i][1]) })
      if (!f.length) continue
      return norm(rest.concat([U.pick(f)]))
    }
    return null
  }
  function rectCells(h, w) {
    var a = []
    for (var r = 0; r < h; r++) for (var c = 0; c < w; c++) a.push([r, c])
    return a
  }
  function makeA(d) {
    if (d === 'L1') { var hw = U.pick([[2, 3], [3, 2], [2, 4], [4, 2], [3, 3]]); return rectCells(hw[0], hw[1]) }
    if (d === 'L2') { hw = U.pick([[3, 3], [3, 4], [4, 3], [2, 5]]); return rectCells(hw[0], hw[1]) }
    hw = U.pick([[3, 4], [4, 3], [4, 4]])
    var A = rectCells(hw[0], hw[1])
    var cut = U.randInt(1, 2)
    for (var k = 0; k < cut; k++) {
      var corners = A.filter(function (p) {
        var nb = 0
        A.forEach(function (q) { if (Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) === 1) nb++ })
        return nb === 2
      })
      var c = U.pick(corners)
      A = A.filter(function (p) { return p !== c })
    }
    return connected(A) ? norm(A) : null
  }
  /* 把 B 从 A 的边上剪下来：返回剩下的 */
  function cutFrom(A, B) {
    var keyA = {}
    A.forEach(function (p) { keyA[p[0] + ',' + p[1]] = 1 })
    var bb = bbox(A), pos = []
    for (var dr = -3; dr <= bb.h; dr++) for (var dc = -3; dc <= bb.w; dc++) {
      var b = shift(B, dr, dc)
      if (!b.every(function (p) { return keyA[p[0] + ',' + p[1]] })) continue
      var bk = {}
      b.forEach(function (p) { bk[p[0] + ',' + p[1]] = 1 })
      var onEdge = b.some(function (p) {
        return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(function (q) { return !keyA[(p[0] + q[0]) + ',' + (p[1] + q[1])] })
      })
      var rem = A.filter(function (p) { return !bk[p[0] + ',' + p[1]] })
      if (onEdge && rem.length >= 3 && connected(rem)) pos.push(rem)
    }
    return pos.length ? norm(U.pick(pos)) : null
  }
  function fitsBox(c) { var b = bbox(c); return b.h <= 5 && b.w <= 5 }

  /* A − B = C，blank 'C'（求差）或 'A'（求原来的图形）；opts 选项 */
  var S = 10
  function eqSVG(A, B, C, blank, opts, style, cls) {
    var parts = [], x = 4, H = 0
    var items = [blank === 'A' ? null : A, '−', B, '=', blank === 'C' ? null : C]
    var guess = blank === 'A' ? A : C
    items.forEach(function (it) { if (it && typeof it !== 'string') H = Math.max(H, bbox(it).h * S) })
    if (blank) H = Math.max(H, bbox(guess).h * S)
    var y0 = 4
    items.forEach(function (it) {
      if (it === null) {
        var bw = Math.max(bbox(guess).w, 2) * S, bh = Math.max(bbox(guess).h, 2) * S
        parts.push('<rect x="' + x + '" y="' + f2(y0 + (H - bh) / 2) + '" width="' + bw + '" height="' + bh + '" fill="none" stroke="#000" stroke-width="1" stroke-dasharray="3 2"/>')
        parts.push('<text x="' + f2(x + bw / 2) + '" y="' + f2(y0 + H / 2 + 7) + '" font-size="20" text-anchor="middle" font-weight="bold">?</text>')
        x += bw + 8
      } else if (typeof it === 'string') {
        parts.push('<text x="' + (x + 8) + '" y="' + f2(y0 + H / 2 + 6) + '" font-size="18" text-anchor="middle">' + it + '</text>')
        x += 16
      } else {
        var b = bbox(it)
        parts.push(polySVG(norm(it), x, y0 + (H - b.h * S) / 2, S))
        x += b.w * S + 8
      }
    })
    var W = x, Ht = y0 + H + 4
    if (opts) {
      var oh = 0
      opts.forEach(function (o) { oh = Math.max(oh, bbox(o).h * S) })
      var oy = Ht + 16, ox = 4
      parts.push('<text x="4" y="' + (oy - 2) + '" font-size="9">选一选：</text>')
      oy += 4
      opts.forEach(function (o, i) {
        var b = bbox(o)
        parts.push(polySVG(norm(o), ox, oy + (oh - b.h * S) / 2, S))
        parts.push('<text x="' + f2(ox + b.w * S / 2) + '" y="' + f2(oy + oh + 12) + '" font-size="10" text-anchor="middle">' + CIRC[i] + '</text>')
        ox += Math.max(b.w * S, 20) + 16
      })
      W = Math.max(W, ox)
      Ht = oy + oh + 16
    }
    return '<svg class="' + (cls || 'fig-tj') + '"' + (style ? ' style="' + style + '"' : '') + ' viewBox="0 0 ' + f2(W) + ' ' + f2(Ht) + '" width="' + f2(W * 2.4) + '" height="' + f2(Ht * 2.4) + '">' + parts.join('') + '</svg>'
  }

  function genJian(s, rev) {
    var d = s.difficulty || 'L1'
    var A = makeA(d)
    if (!A) return null
    var bs = d === 'L1' ? 2 : d === 'L2' ? 3 : U.randInt(3, 4)
    var B = randPoly(bs, 3, 3)
    if (!B) return null
    B = U.pick(syms(B))
    var R = cutFrom(A, B)
    if (!R) return null
    /* 选项：答案 + 3 个改过的；入门两个格数不对，提高一个，挑战都对 */
    var kinds = d === 'L1' ? ['same', 'more', 'less'] : d === 'L2' ? ['same', 'same', U.pick(['more', 'less'])] : ['same', 'same', 'same']
    var base = rev ? A : R
    var right = base
    var seen = {}
    seen[canon(right)] = 1
    var cand = []
    for (var k = 0; k < kinds.length; k++) {
      var got = null
      for (var t = 0; t < 30 && !got; t++) {
        var o = tweak(base, kinds[k])
        if (!o || !fitsBox(o) || seen[canon(o)]) continue
        var valid = rev ? canMinus(o, B, R) : !!remainders(A, B)[canon(o)]
        if (valid) continue
        got = o
      }
      if (!got) return null
      seen[canon(got)] = 1
      cand.push(got)
    }
    var opts = U.shuffled([right].concat(cand))
    if (d === 'L3') opts = opts.map(function (o) { return U.pick(syms(o)) })
    else opts = opts.map(norm)
    var ans = 0
    opts.forEach(function (o, i) { if (canon(o) === canon(right)) ans = i + 1 })
    var nA = A.length, nB = B.length, nR = R.length
    var want = rev ? nA : nR
    var wrongCnt = [], sameCnt = []
    opts.forEach(function (o, i) { if (i + 1 !== ans) (o.length === want ? sameCnt : wrongCnt).push(CIRC[i]) })
    var sol = []
    if (!rev) {
      sol.push({ tag: '想一想', text: '「−」就是从前面的图形里剪掉后面那块。把剪掉的那块补到选项上，能拼回前面图形的就是答案。' })
      sol.push({ tag: '数一数', text: '前面 ' + nA + ' 格，剪掉 ' + nB + ' 格，剩下 ' + nA + ' − ' + nB + ' = ' + nR + ' 格' + (wrongCnt.length ? '；' + wrongCnt.join('、') + ' 格数不对，先划掉。' : '；选项都是 ' + nR + ' 格，要补一补才知道。') })
      sol.push({ tag: '补一补', text: '把剪掉的那块补到 ' + CIRC[ans - 1] + ' 上，正好拼回前面的图形 ✓' + (sameCnt.length ? '；' + sameCnt.join('、') + ' 补上去拼不回来。' : '') })
    } else {
      sol.push({ tag: '想一想', text: '「?」减去一块，剩下「=」后面的图形。反过来：把减掉的那块补到「=」后面的图形上，拼出来的就是「?」。' })
      sol.push({ tag: '数一数', text: nR + ' 格加上 ' + nB + ' 格，「?」是 ' + nR + ' + ' + nB + ' = ' + nA + ' 格' + (wrongCnt.length ? '；' + wrongCnt.join('、') + ' 格数不对，先划掉。' : '；选项都是 ' + nA + ' 格，要补一补才知道。') })
      sol.push({ tag: '补一补', text: '从 ' + CIRC[ans - 1] + ' 里剪掉那块，正好剩下「=」后面的图形 ✓' + (sameCnt.length ? '；' + sameCnt.join('、') + ' 怎么剪都剩不下这个形状。' : '') })
    }
    sol.push({ tag: '答', text: '选 ' + CIRC[ans - 1] + ' 号。' })
    var stem = rev ? '哪个图形剪掉「−」后面那块，正好剩下「=」后面的图形？' : '「−」前面的图形剪掉「−」后面那块，剩下的是哪一个？'
    return {
      topic: 'tujian',
      variant: rev ? 'bu' : 'jian',
      stem: stem,
      stemHTML: stem + '<div>' + eqSVG(A, B, R, rev ? 'A' : 'C', opts) + '</div>',
      diagramHTML: '<div class="sol-diagram">' + eqSVG(A, B, R, null, null, 'max-height:14mm;width:auto') + '</div>',
      answer: ans,
      unit: '',
      ansLabel: '答：选',
      ansSuffix: '号。',
      workLabel: '补一补',
      solution: sol,
      key: (rev ? 'bu' : 'jian') + ':' + d + ':' + pkey(A) + ':' + pkey(B) + ':' + pkey(R) + ':' + opts.map(pkey).join('|')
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
  function row1SVG(items, style) {
    /* 九宫格里的一行：[形状, 样子] 或符号，每格一个框 */
    var C = 40, s = []
    items.forEach(function (it, i) {
      var x = 1 + i * C
      s.push('<rect x="' + x + '" y="1" width="' + C + '" height="' + C + '" fill="none" stroke="#000" stroke-width="1.2"/>')
      if (typeof it === 'string') s.push('<text x="' + (x + C / 2) + '" y="' + (C / 2 + 9) + '" font-size="24" text-anchor="middle">' + it + '</text>')
      else s.push(glyph(it[0], it[1], x, 1))
    })
    var W = items.length * C + 2
    return '<svg viewBox="0 0 ' + W + ' 42" width="' + W * 1.4 + '" height="59"' + (style ? ' style="' + style + '"' : '') + '>' + s.join('') + '</svg>'
  }
  var HOOK_FIG = row1SVG([['sq', 'w'], '−', ['sq', 'h']], 'height:12mm;width:auto')
  var KNOW_PLUS = row1SVG([['ci', 'w'], '+', ['ci', 'd']], 'height:10mm;width:auto')
  var KNOW_MINUS = row1SVG([['tr', 'w'], '−', ['tr', 'h']], 'height:10mm;width:auto')
  var M1_FIG = fuhaoSVG([['tr', '-'], ['sq', '+'], ['ci', '-']], [2, 2], null, 'height:22mm;width:auto')
  var M2_A = rectCells(3, 3), M2_B = [[0, 0], [1, 0]], M2_R = norm([[0, 1], [0, 2], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]])
  var M2_FIG = eqSVG(M2_A, M2_B, M2_R, null, null, 'height:14mm;width:auto', '')

  var TOPIC = {
    id: 'tujian',
    no: '35',
    stage: 'L1',
    name: '图形的加减',
    lesson: {
      v2: true,
      type: 'method',
      title: '图形的加减 · 方法讲解',
      goal: '会看九宫格里的加号、减号；会做图形的减法：先数格子，再把剪掉的那块补回去。',
      think: {
        q: '一个 3 行 3 列的正方形，剪掉 1 格，剩下的图形一共有几种不一样的形状？（转一转、翻一翻能重合的算一种）',
        a: '3 种：剪掉角上的一格、剪掉边中间的一格、剪掉正中间的一格。4 个角剪哪个都一样，4 条边中间剪哪个也都一样。'
      },
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: ['数能做加减法，图形也能！九宫格里，正方形后面跟着一个减号，就变成了这样 —— 减号让它少了多少？'],
          figHTML: HOOK_FIG
        },
        {
          kind: 'know',
          heading: '先认识',
          cards: [
            { title: '图形的加', text: '加号：再来一个一样的，变成两个。', figHTML: KNOW_PLUS },
            { title: '图形的减', text: '减号：去掉一部分。九宫格里的减号是去掉一半；方格图形相减，就是剪掉「−」后面那块，格子数也跟着减。', figHTML: KNOW_MINUS }
          ]
        },
        {
          kind: 'move',
          name: '看符号',
          tip: '九宫格每行中间有加号、减号，先看符号再看图形。',
          steps: [
            '看第 1、2 行：图形碰到加号、减号各变成了什么。',
            '加号：变成两个一样的；减号：只剩一半。',
            '第 3 行照着做，「?」在前面就倒过来想。'
          ],
          pitfall: '只看形状不看符号，会选成整个的，或者把一半和两个弄反。',
          figHTML: M1_FIG,
          variants: ['fuhao']
        },
        {
          kind: 'move',
          name: '补回去',
          tip: '没有九宫格可看，只有一道图形减法：把剪掉的那块补回去。',
          steps: [
            '先数格子：前面的图形几格，剪掉几格，剩下几格；格数不对的选项先划掉。',
            '把剪掉的那块补到剩下的选项上，看能不能拼回前面的图形。',
            '能拼回去的就是答案。'
          ],
          pitfall: '格子数对了，形状不一定对，一定要补一补。',
          figHTML: M2_FIG,
          variants: ['jian', 'bu']
        },
        {
          kind: 'pick',
          heading: '用哪一招？',
          rows: [
            ['九宫格里有加号、减号', '看符号', ['fuhao']],
            ['方格图形减掉一块，剩下什么', '补回去', ['jian']],
            ['什么图形减掉一块，剩下这个', '补回去', ['bu']]
          ]
        },
        { kind: 'chant', chant: '加号变两个，减号剩一半；图形相减先数格，补回原样就是它。' }
      ]
    },
    variants: [
      {
        id: 'fuhao',
        setting: 'vTjFuhao',
        label: '看符号（九宫格）',
        idea: '先看每行中间的符号：加号变成两个一样的，减号只剩一半；第 3 行照着做。',
        gen: retry(genFuhao)
      },
      {
        id: 'jian',
        setting: 'vTjJian',
        label: '图形相减（求剩下的）',
        idea: '先数格子划掉格数不对的，再把剪掉的那块补到选项上，能拼回前面图形的就是答案。',
        gen: retry(function (s) { return genJian(s, false) })
      },
      {
        id: 'bu',
        setting: 'vTjBu',
        label: '图形相减（求原来的）',
        idea: '把减掉的那块补到「=」后面的图形上，拼出来的就是原来的图形；先数格子也能划掉一些。',
        def: false,
        gen: retry(function (s) { return genJian(s, true) })
      }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '图形的加减练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    },
    _test: { POLY: POLY, fuhaoSVG: fuhaoSVG, eqSVG: eqSVG, glyph: glyph, GL: GL, remainders: remainders }
  }

  root.SumSum.aoshu.topics.tujian = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
