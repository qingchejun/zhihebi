/**
 * 知识点「B18 立体图形：正方体展开图」（L1 补充，对照学而思 1 级第 12 讲好方法 4、5，拆题笔记 docs/xes-1ji/12-有趣的立体图形.md）。
 * 课的类型：method。第一招「隔一个是对面」（一条线上连着 3 格，两头是对面）；
 * 第二招「剩下两个是对面」（隔一个只找到两对时，剩下的两格是第三对）；第三招「找齐三对才能折」（判断展开图）。
 * 变式：①隔一个找对面 ②剩下两个是对面 ③写出三组对面（def: false）④能不能折成正方体。
 * 展开图都是 6 个小正方形，cells = [[列, 行], …]。答案用「真的折一折」（滚正方体）算，不靠孩子的招；
 * 出题时再要求孩子的招也能做出同一个答案：「隔一个」至少找到两对、剩下两个正好是第三对的展开图才出
 * （1-4-1 型、3-3 型和一部分 2-3-1 型）；只找得到一对或一对都找不到的（其余 2-3-1 型、2-2-2 型要转着找）以后再拆。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var SQ = 15

  function f2(x) { return Math.round(x * 100) / 100 }
  function txt(x, y, s, size, extra) {
    return '<text x="' + f2(x) + '" y="' + f2(y) + '" font-size="' + (size || 12) + '" text-anchor="middle"' + (extra || '') + '>' + s + '</text>'
  }

  /* ---------------- 六连方：枚举 + 真的折一折 ---------------- */

  function norm(S) {
    var mx = Math.min.apply(null, S.map(function (p) { return p[0] })), my = Math.min.apply(null, S.map(function (p) { return p[1] }))
    return S.map(function (p) { return [p[0] - mx, p[1] - my] }).sort(function (a, b) { return a[1] - b[1] || a[0] - b[0] })
  }
  function skey(S) { return norm(S).map(function (p) { return p.join('.') }).join('_') }
  function idx(S, x, y) {
    for (var i = 0; i < S.length; i++) if (S[i][0] === x && S[i][1] === y) return i
    return -1
  }

  /* 所有 6 格连在一起的形状（不同位置、方向都算不同，共 216 个） */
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
          [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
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

  /* 正方体在纸上滚：每格贴着纸的是哪一面（U 上 D 下 N 后 S 前 E 右 W 左） */
  function roll(st, dir) {
    var t = { U: st.U, D: st.D, N: st.N, S: st.S, E: st.E, W: st.W }
    if (dir === 'E') { t.D = st.E; t.E = st.U; t.U = st.W; t.W = st.D }
    if (dir === 'W') { t.D = st.W; t.W = st.U; t.U = st.E; t.E = st.D }
    if (dir === 'S') { t.D = st.S; t.S = st.U; t.U = st.N; t.N = st.D }
    if (dir === 'N') { t.D = st.N; t.N = st.U; t.U = st.S; t.S = st.D }
    return t
  }
  var OPP = { U: 'D', D: 'U', N: 'S', S: 'N', E: 'W', W: 'E' }
  /* 折成正方体后每格是哪一面；折不成（有两格叠在同一面）返回 null */
  function fold(S) {
    var lab = S.map(function () { return null })
    lab[0] = { U: 'U', D: 'D', N: 'N', S: 'S', E: 'E', W: 'W' }
    var Q = [0]
    while (Q.length) {
      var i = Q.shift()
      ;[[1, 0, 'E'], [-1, 0, 'W'], [0, 1, 'S'], [0, -1, 'N']].forEach(function (d) {
        var j = idx(S, S[i][0] + d[0], S[i][1] + d[1])
        if (j < 0 || lab[j]) return
        lab[j] = roll(lab[i], d[2])
        Q.push(j)
      })
    }
    var face = lab.map(function (l) { return l.D })
    var uniq = {}
    face.forEach(function (f) { uniq[f] = 1 })
    return Object.keys(uniq).length === 6 ? face : null
  }
  /* 真的对面：[[i, j], …] 三对 */
  function truePairs(S) {
    var f = fold(S)
    if (!f) return null
    var out = []
    for (var i = 0; i < 6; i++) for (var j = i + 1; j < 6; j++) if (OPP[f[i]] === f[j]) out.push([i, j])
    return out
  }

  /* 孩子的第一招：一条线上连着 3 格，两头是对面 */
  function lines3(S) {
    var out = []
    S.forEach(function (p, i) {
      ;[[1, 0], [0, 1]].forEach(function (d) {
        var m = idx(S, p[0] + d[0], p[1] + d[1]), j = idx(S, p[0] + 2 * d[0], p[1] + 2 * d[1])
        if (m >= 0 && j >= 0) out.push([i, j, m])
      })
    })
    return out
  }
  function hasTian(S) {
    return S.some(function (p) { return idx(S, p[0] + 1, p[1]) >= 0 && idx(S, p[0], p[1] + 1) >= 0 && idx(S, p[0] + 1, p[1] + 1) >= 0 })
  }
  function info(S) {
    var L = lines3(S)
    var cnt = [0, 0, 0, 0, 0, 0]
    L.forEach(function (l) { cnt[l[0]]++; cnt[l[1]]++ })
    var conflict = cnt.some(function (c) { return c > 1 })
    var w = Math.max.apply(null, S.map(function (p) { return p[0] })) + 1, h = Math.max.apply(null, S.map(function (p) { return p[1] })) + 1
    var tp = truePairs(S)
    var kidNet = !conflict && !hasTian(S) && L.length >= 2
    /*
     * kind：easy = 真能折、孩子用两招能找齐三对（1-4-1 型、3-3 型）；
     *       bad  = 折不成，孩子一眼能看出来（有「田」字，或者某格有两个对面）；
     *       其他（2-3-1、2-2-2 型要转着找；「凹」字这类要真折才知道）不出。
     */
    var kind = tp && kidNet ? 'easy' : !tp && (conflict || hasTian(S)) ? 'bad' : 'skip'
    var row4 = false
    for (var y = 0; y < h; y++) if (S.filter(function (p) { return p[1] === y }).length === 4) row4 = true
    var row5 = S.some(function (p) { return idx(S, p[0] + 4, p[1]) >= 0 && idx(S, p[0] + 1, p[1]) >= 0 && idx(S, p[0] + 2, p[1]) >= 0 && idx(S, p[0] + 3, p[1]) >= 0 }) ||
      S.some(function (p) { return idx(S, p[0], p[1] + 4) >= 0 && idx(S, p[0], p[1] + 1) >= 0 && idx(S, p[0], p[1] + 2) >= 0 && idx(S, p[0], p[1] + 3) >= 0 })
    return { S: S, key: skey(S), w: w, h: h, lines: L, tp: tp, conflict: conflict, tian: hasTian(S), kind: kind, row4h: row4 && w === 4 && h === 3, row5: row5 }
  }

  /* 难度：入门 1-4-1 横放（一排 4 个横着）；提高 3×4 大小的都出（1-4-1 竖放、2-3-1 型）；挑战再加 3-3 型（2×5） */
  function netsFor(d) {
    return allShapes().filter(function (n) {
      if (n.kind !== 'easy') return false
      if (d === 'L1') return n.row4h
      if (d === 'L2') return n.w * n.h === 12
      return true
    })
  }

  /* ---------------- 画图 ---------------- */

  /* opt: { labels: [6 个字], marks: [每格角上的记号], bold: [[x,y] 2×2 田字左上] , star: i } */
  function netSVG(S, opt) {
    opt = opt || {}
    var w = Math.max.apply(null, S.map(function (p) { return p[0] })) + 1, h = Math.max.apply(null, S.map(function (p) { return p[1] })) + 1
    var pad = 3
    var p = []
    S.forEach(function (c, i) {
      var x = pad + c[0] * SQ, y = pad + c[1] * SQ
      p.push('<rect class="sq" data-x="' + c[0] + '" data-y="' + c[1] + '" x="' + x + '" y="' + y + '" width="' + SQ + '" height="' + SQ + '" fill="none" stroke="#000" stroke-width="1.3"/>')
      var mk = opt.marks && opt.marks[i]
      if (opt.labels) p.push('<text class="lb" data-i="' + i + '" x="' + (x + SQ / 2 - (mk ? 2.6 : 0)) + '" y="' + (y + SQ / 2 + 4.2) + '" font-size="11.5" text-anchor="middle">' + opt.labels[i] + '</text>')
      if (mk) p.push(opt.labels ? txt(x + SQ - 3.4, y + SQ - 2.6, mk, 6.5) : txt(x + SQ / 2, y + SQ / 2 + 3.4, mk, 10))
    })
    if (opt.tian) p.push('<rect x="' + (pad + opt.tian[0] * SQ) + '" y="' + (pad + opt.tian[1] * SQ) + '" width="' + 2 * SQ + '" height="' + 2 * SQ + '" fill="none" stroke="#000" stroke-width="2.6"/>')
    return { w: w * SQ + 2 * pad, h: h * SQ + 2 * pad, html: p.join('') }
  }
  function oneSVG(S, opt, cls, k) {
    var n = netSVG(S, opt)
    k = k || 2
    return '<svg' + (cls ? ' class="' + cls + '"' : '') + ' viewBox="0 0 ' + f2(n.w) + ' ' + f2(n.h) + '" width="' + f2(n.w * k) + '" height="' + f2(n.h * k) + '">' + n.html + '</svg>'
  }
  /* 一排几个展开图，下面写 (1)(2)(3) */
  function rowSVG(list, cls, k) {
    var CW = 5 * SQ + 14, CH = 4 * SQ + 6
    var W = list.length * CW, H = CH + 14
    var p = ['<svg' + (cls ? ' class="' + cls + '"' : '') + ' viewBox="0 0 ' + W + ' ' + H + '" width="' + f2(W * (k || 1.7)) + '" height="' + f2(H * (k || 1.7)) + '">']
    list.forEach(function (it, i) {
      var n = netSVG(it.S, it.opt)
      var ox = i * CW + (CW - n.w) / 2, oy = (CH - n.h) / 2
      p.push('<g class="it" data-k="' + skey(it.S) + '" transform="translate(' + f2(ox) + ' ' + f2(oy) + ')">' + n.html + '</g>')
      p.push(txt(i * CW + CW / 2, H - 3, '(' + (i + 1) + ')', 10))
    })
    p.push('</svg>')
    return p.join('')
  }

  var SYM = ['○', '△', '☆']
  function pairMarks(S, pairs) {
    var m = S.map(function () { return '' })
    pairs.forEach(function (pr, k) { m[pr[0]] = SYM[k]; m[pr[1]] = SYM[k] })
    return m
  }

  /* 孩子的做法：先隔一个找两对（或三对），剩下两个是第三对 */
  function kidPairs(n) {
    var L = n.lines.map(function (l) { return [l[0], l[1]] })
    if (L.length === 2) {
      var used = {}
      L.forEach(function (pr) { used[pr[0]] = used[pr[1]] = 1 })
      var rest = [0, 1, 2, 3, 4, 5].filter(function (i) { return !used[i] })
      L.push(rest)
    }
    return L
  }
  function partnerOf(pairs, i) {
    for (var k = 0; k < pairs.length; k++) {
      if (pairs[k][0] === i) return pairs[k][1]
      if (pairs[k][1] === i) return pairs[k][0]
    }
    return -1
  }
  function samePairs(a, b) {
    function c(P) { return P.map(function (p) { return Math.min(p[0], p[1]) + '-' + Math.max(p[0], p[1]) }).sort().join(',') }
    return c(a) === c(b)
  }

  /* 数字打乱写（入门也打乱：同一个形状换一种写法，一组里不会出两张一模一样的图） */
  function labelsFor() {
    return U.shuffled(['1', '2', '3', '4', '5', '6'])
  }
  /* 「1 和 4」：把三组对面写成文字，小的在前 */
  function pairWords(pairs, lab) {
    return pairs.map(function (pr) {
      var a = lab[pr[0]], b = lab[pr[1]]
      return (a < b ? a + ' 和 ' + b : b + ' 和 ' + a)
    }).sort().join('；')
  }

  /* ---------------- 变式①：隔一个找对面 ---------------- */

  function genGe(s) {
    var d = s.difficulty || 'L1'
    var n = U.pick(netsFor(d))
    var kp = kidPairs(n)
    if (!samePairs(kp, n.tp)) return null
    var li = U.pick(n.lines)
    var t = U.rand() < 0.5 ? li[0] : li[1]
    var lab = labelsFor(d)
    var ans = lab[partnerOf(n.tp, t)]
    var mid = lab[li[2]]
    var stem = '下面是一个正方体的展开图，折成正方体后，' + lab[t] + ' 号面和几号面相对？'
    return {
      topic: 'zhengfang',
      variant: 'ge',
      stem: stem,
      stemHTML: stem + '<div>' + oneSVG(n.S, { labels: lab }, 'fig-zf', 2.2) + '</div>',
      diagramHTML: '<div class="sol-diagram">' + oneSVG(n.S, { labels: lab, marks: pairMarks(n.S, n.tp) }, '', 1.6).replace('<svg', '<svg style="max-height:26mm;width:auto"') + '<div class="dot-note">记号一样的两格是对面。</div></div>',
      answer: +ans,
      unit: '',
      ansLabel: '答：' + lab[t] + ' 号面和',
      ansSuffix: '号面相对。',
      workLabel: '找一找',
      solution: [
        { tag: '想一想', text: '一条线上连着 3 格，中间隔一个，两头的两格折起来就是对面。' },
        { tag: '找一找', text: lab[t] + ' 号和 ' + ans + ' 号在一条线上，中间隔着 ' + mid + ' 号，所以它们相对。' },
        { tag: '小心陷阱', text: '挨着的两格折起来是邻居，不是对面；要中间正好隔一个。' },
        { tag: '答', text: lab[t] + ' 号面和 ' + ans + ' 号面相对。' }
      ],
      theme: n.key,
      key: 'ge:' + d + ':' + n.key + ':' + lab.join('') + ':' + t
    }
  }

  /* ---------------- 变式②：剩下两个是对面 ---------------- */

  function genSheng(s) {
    var d = s.difficulty || 'L1'
    var n = U.pick(netsFor(d))
    if (n.lines.length !== 2) return null
    var kp = kidPairs(n)
    if (!samePairs(kp, n.tp)) return null
    var rest = kp[2]
    var t = U.pick(rest)
    var lab = labelsFor(d)
    var ans = lab[partnerOf(n.tp, t)]
    var found = n.lines.map(function (l) { return lab[l[0]] + ' 和 ' + lab[l[1]] }).join('、')
    var stem = '下面是一个正方体的展开图，折成正方体后，' + lab[t] + ' 号面和几号面相对？'
    return {
      topic: 'zhengfang',
      variant: 'sheng',
      stem: stem,
      stemHTML: stem + '<div>' + oneSVG(n.S, { labels: lab }, 'fig-zf', 2.2) + '</div>',
      diagramHTML: '<div class="sol-diagram">' + oneSVG(n.S, { labels: lab, marks: pairMarks(n.S, n.tp) }, '', 1.6).replace('<svg', '<svg style="max-height:26mm;width:auto"') + '<div class="dot-note">记号一样的两格是对面。</div></div>',
      answer: +ans,
      unit: '',
      ansLabel: '答：' + lab[t] + ' 号面和',
      ansSuffix: '号面相对。',
      workLabel: '找一找',
      solution: [
        { tag: '想一想', text: lab[t] + ' 号不在任何「隔一个」的两头。先把能隔一个找到的对面找出来，剩下的两个就是对面。' },
        { tag: '找一找', text: '隔一个找到两对：' + found + '。剩下 ' + lab[rest[0]] + ' 号和 ' + lab[rest[1]] + ' 号，它们相对。' },
        { tag: '小心陷阱', text: '正方体只有 3 组对面，每个面只有一个对面；找到两对后，剩下两个不用再想。' },
        { tag: '答', text: lab[t] + ' 号面和 ' + ans + ' 号面相对。' }
      ],
      theme: n.key,
      key: 'sh:' + d + ':' + n.key + ':' + lab.join('') + ':' + t
    }
  }

  /* ---------------- 变式③：写出三组对面 ---------------- */

  function genSanzu(s) {
    var d = s.difficulty || 'L1'
    var n = U.pick(netsFor(d))
    var kp = kidPairs(n)
    if (!samePairs(kp, n.tp)) return null
    var lab = labelsFor(d)
    var ans = pairWords(n.tp, lab)
    var steps = n.lines.map(function (l) { return lab[l[0]] + ' 和 ' + lab[l[1]] + '（中间隔着 ' + lab[l[2]] + '）' }).join('、')
    var stem = '下面是一个正方体的展开图，写出折成正方体后的三组对面。'
    return {
      topic: 'zhengfang',
      variant: 'sanzu',
      stem: stem,
      stemHTML: stem + '<div>' + oneSVG(n.S, { labels: lab }, 'fig-zf', 2.2) + '</div>',
      diagramHTML: '<div class="sol-diagram">' + oneSVG(n.S, { labels: lab, marks: pairMarks(n.S, n.tp) }, '', 1.6).replace('<svg', '<svg style="max-height:26mm;width:auto"') + '<div class="dot-note">记号一样的两格是对面。</div></div>',
      answer: ans,
      unit: '',
      ansLabel: '答：',
      ansSuffix: '',
      ansFields: ['（　）和（　）', '（　）和（　）', '（　）和（　）'],
      solution: [
        { tag: '想一想', text: '先用「隔一个」找，找到两对，剩下的两个就是第三对。' },
        { tag: '找一找', text: '隔一个：' + steps + (n.lines.length === 2 ? '；剩下 ' + lab[kp[2][0]] + ' 和 ' + lab[kp[2][1]] + '。' : '。') },
        { tag: '验一验', text: '6 个数每个都正好出现一次，没有哪个面有两个对面。' },
        { tag: '答', text: ans + '。' }
      ],
      theme: n.key,
      key: 'sz:' + d + ':' + n.key + ':' + lab.join('')
    }
  }

  /* ---------------- 变式④：能不能折成正方体 ---------------- */

  function badFor(d) {
    return allShapes().filter(function (n) {
      if (n.kind !== 'bad') return false
      if (n.w > 5 || n.h > 4 || n.w * n.h > 16) return false
      if (d === 'L1') return n.tian || n.row5
      return true
    })
  }
  function badWhy(n) {
    if (n.tian) return '有 4 格围成「田」字，折不起来'
    if (n.row5) return '一排连着 5 格，中间那格隔一个有两个对面'
    var L = n.lines
    var cnt = {}
    L.forEach(function (l) { cnt[l[0]] = (cnt[l[0]] || 0) + 1; cnt[l[1]] = (cnt[l[1]] || 0) + 1 })
    return '有一格横着隔一个、竖着又隔一个，有两个对面（图里 ★ 那格）'
  }
  function starOf(n) {
    var cnt = {}
    n.lines.forEach(function (l) { cnt[l[0]] = (cnt[l[0]] || 0) + 1; cnt[l[1]] = (cnt[l[1]] || 0) + 1 })
    for (var i = 0; i < 6; i++) if (cnt[i] > 1) return i
    return -1
  }

  function genPanduan(s) {
    var d = s.difficulty || 'L1'
    var good = netsFor(d), bad = badFor(d)
    var nGood = U.randInt(1, 2)
    var list = []
    for (var i = 0; i < 3; i++) list.push(i < nGood ? U.pick(good) : U.pick(bad))
    if (list[0].key === list[1].key || list[1].key === list[2].key || list[0].key === list[2].key) return null
    /* 提高、挑战：至少一个 × 是「有两个对面」（不是一眼的田字） */
    if (d !== 'L1' && nGood === 1 && !list.slice(1).some(function (n) { return !n.tian })) return null
    list = U.shuffled(list)
    var marks = list.map(function (n) { return n.tp ? '√' : '×' })
    var ans = marks.map(function (m, i) { return '(' + (i + 1) + ') ' + m }).join('　')
    var look = list.map(function (n, i) {
      return '(' + (i + 1) + ') ' + (n.tp ? '隔一个、剩下两个，找齐 3 组对面，能折' : badWhy(n) + '，不能折')
    }).join('；')
    var sol = list.map(function (n) {
      if (n.tp) return { S: n.S, opt: { marks: pairMarks(n.S, n.tp) } }
      if (n.tian) {
        var t = n.S.filter(function (p) { return idx(n.S, p[0] + 1, p[1]) >= 0 && idx(n.S, p[0], p[1] + 1) >= 0 && idx(n.S, p[0] + 1, p[1] + 1) >= 0 })[0]
        return { S: n.S, opt: { tian: t } }
      }
      var st = starOf(n), m = n.S.map(function () { return '' })
      m[st] = '★'
      n.lines.forEach(function (l) { if (l[0] === st) m[l[1]] = '○'; if (l[1] === st) m[l[0]] = '○' })
      return { S: n.S, opt: { marks: m } }
    })
    var stem = '下面的图形，哪些能折成正方体？能的画「√」，不能的画「×」。'
    return {
      topic: 'zhengfang',
      variant: 'panduan',
      stem: stem,
      stemHTML: stem + '<div>' + rowSVG(list.map(function (n) { return { S: n.S } }), 'fig-big fig-mid', 1.7) + '</div>',
      diagramHTML: '<div class="sol-diagram">' + rowSVG(sol, '', 1.3).replace('<svg', '<svg style="max-height:26mm;width:auto"') + '<div class="dot-note">记号一样的两格是对面；粗框是「田」字；★ 有两个对面（○）。</div></div>',
      answer: ans,
      unit: '',
      ansLabel: '答：',
      ansSuffix: '',
      ansFields: ['(1)', '(2)', '(3)'],
      solution: [
        { tag: '想一想', text: '能折成正方体，要找齐 3 组对面，每个面只有一个对面；有「田」字的折不起来。' },
        { tag: '看一看', text: look + '。' },
        { tag: '小心陷阱', text: '一排最多 4 格；同一格横着、竖着都隔一个，就有两个对面，折不成。' },
        { tag: '答', text: ans + '。' }
      ],
      key: 'pd:' + d + ':' + list.map(function (n) { return n.key }).join(',')
    }
  }

  /* ---------------- 讲解页插图 ---------------- */

  function S141(top, bot) { return [[top, 0], [0, 1], [1, 1], [2, 1], [3, 1], [bot, 2]] }
  var HOOK_S = S141(1, 1)
  var HOOK_FIG = (function () {
    /* 左：展开图；右：正方体（前、上、右三个面看得见） */
    var n = netSVG(HOOK_S, { labels: ['上', '左', '前', '右', '后', '下'] })
    var cube = '<g transform="translate(' + (n.w + 22) + ' 6)">' +
      '<polygon points="0,18 30,18 30,48 0,48" fill="none" stroke="#000" stroke-width="1.3"/>' +
      '<polygon points="0,18 12,6 42,6 30,18" fill="none" stroke="#000" stroke-width="1.3"/>' +
      '<polygon points="30,18 42,6 42,36 30,48" fill="none" stroke="#000" stroke-width="1.3"/>' +
      txt(15, 37, '前', 9) + txt(21, 15, '上', 8) + txt(36, 31, '右', 8) + '</g>'
    var arrow = '<path d="M' + (n.w + 3) + ' 30 L' + (n.w + 17) + ' 30 M' + (n.w + 13) + ' 26 L' + (n.w + 17) + ' 30 L' + (n.w + 13) + ' 34" fill="none" stroke="#000" stroke-width="1.2"/>'
    var W = n.w + 70, H = n.h
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W * 1.5 + '" height="' + H * 1.5 + '">' + n.html + arrow + cube + '</svg>'
  })()
  var KNOW_FIG = (function () {
    var a = netSVG(S141(0, 0), { labels: ['', '', '', '', '', ''] })
    return '<svg viewBox="0 0 ' + (a.w + 4) + ' ' + a.h + '" width="' + (a.w + 4) * 1.4 + '" height="' + a.h * 1.4 + '">' + a.html + '</svg>'
  })()
  var M1_FIG = oneSVG(S141(0, 2), { labels: ['1', '2', '3', '4', '5', '6'], marks: ['', '○', '', '○', '', ''] }, '', 1.6)
  var M2_FIG = oneSVG(S141(0, 2), { labels: ['1', '2', '3', '4', '5', '6'], marks: ['☆', '○', '△', '○', '△', '☆'] }, '', 1.6)
  var M3_FIG = rowSVG([
    { S: [[0, 0], [1, 0], [0, 1], [1, 1], [2, 1], [3, 1]], opt: { tian: [0, 0] } },
    { S: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [2, 1]], opt: { marks: ['○', '', '★', '', '○', ''] } }
  ], '', 1.25)

  var TOPIC = {
    id: 'zhengfang',
    no: 'B18',
    stage: 'L1B',
    name: '立体图形：正方体展开图',
    lesson: {
      v2: true,
      type: 'method',
      think: { q: '正方体的展开图里，一排最多能有几个正方形？为什么不能更多？', a: '最多 4 个。一排 5 个的话，中间那格左边隔一个、右边也隔一个，有两个对面，折不成正方体。' },
      title: '正方体展开图 · 方法讲解',
      goal: '会在正方体展开图上找对面，会判断一个图形能不能折成正方体。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '把一个正方体纸盒剪开、铺平，就得到 6 个正方形连在一起的展开图。',
            '折回去的时候，「前」和「后」会碰到一起吗？'
          ],
          figHTML: HOOK_FIG
        },
        {
          kind: 'know',
          heading: '先认识',
          cards: [
            { title: '正方体的面', text: '正方体有 6 个一样大的正方形面：上和下、前和后、左和右，是 3 组对面。对面永远不挨着。', figHTML: KNOW_FIG },
            { title: '展开图', text: '剪开铺平后，6 个正方形连在一起。挨着的两格折起来是邻居；同一个面只有一个对面。' }
          ]
        },
        {
          kind: 'move',
          name: '隔一个是对面',
          tip: '一条线上连着 3 格，两头就是对面。',
          steps: [
            '横着或竖着找连在一起的 3 格。',
            '中间隔一个，两头的两格是对面。',
            '挨着的两格不是对面。'
          ],
          pitfall: '要在一条直线上、中间正好隔一格；拐了弯的不算。',
          figHTML: M1_FIG,
          variants: ['ge']
        },
        {
          kind: 'move',
          name: '剩下两个是对面',
          tip: '隔一个只找到两对？剩下的两格就是第三对。',
          steps: [
            '先用「隔一个」找对面，做上一样的记号。',
            '找到两对，用掉 4 个面。',
            '剩下的两个面，就是第三组对面。'
          ],
          pitfall: '1 和 6 不在一条线上，用「隔一个」找不到，要靠「剩下两个」。',
          figHTML: M2_FIG,
          variants: ['sheng', 'sanzu']
        },
        {
          kind: 'move',
          name: '找齐三对才能折',
          tip: '能折成正方体：找得齐 3 组对面，每个面只有一个对面。',
          steps: [
            '有 4 格围成「田」字，折不起来。',
            '用「隔一个」找，有一格找到两个对面，折不成。',
            '能找齐 3 组对面（隔一个、剩下两个），就能折。'
          ],
          pitfall: '一排 5 个格：中间那格左右各隔一个，有两个对面，不行。',
          figHTML: M3_FIG,
          variants: ['panduan']
        },
        {
          kind: 'pick',
          rows: [
            ['问的面和另一格在一条线上，隔一个', '隔一个是对面', ['ge']],
            ['问的面隔一个找不到对面', '剩下两个是对面', ['sheng', 'sanzu']],
            ['问能不能折成正方体', '找齐三对才能折', ['panduan']]
          ]
        },
        { kind: 'chant', chant: '一线三格隔一个，两头就是对面；找到两对剩两个，剩下两个也对面；田字不能有，一面只一对，三对找齐能折成。' }
      ]
    },
    variants: [
      {
        id: 'ge',
        setting: 'vZfGe',
        label: '隔一个找对面',
        idea: '在问的那格所在的横排、竖列里找：连着 3 格、中间隔一个，两头就是对面；挨着的不是。',
        gen: genGe
      },
      {
        id: 'sheng',
        setting: 'vZfSheng',
        label: '剩下两个是对面',
        idea: '问的那格隔一个找不到对面：先隔一个找出两对，用掉 4 格，剩下的两格就是第三对。',
        gen: genSheng
      },
      {
        id: 'sanzu',
        setting: 'vZfSanzu',
        label: '写出三组对面',
        def: false,
        idea: '先用隔一个找出所有能找的对面，不够三对时剩下两个凑成一对；6 个数各用一次。',
        gen: genSanzu
      },
      {
        id: 'panduan',
        setting: 'vZfPanduan',
        label: '能不能折成正方体',
        idea: '有田字不行；隔一个找对面，有一格找到两个对面不行；能找齐三组对面、每面只一个对面才能折。',
        gen: genPanduan
      }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '正方体展开图练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    },
    _test: { allShapes: allShapes, fold: fold, truePairs: truePairs, lines3: lines3, netsFor: netsFor, badFor: badFor, netSVG: netSVG, oneSVG: oneSVG, rowSVG: rowSVG, kidPairs: kidPairs }
  }

  root.SumSum.aoshu.topics.zhengfang = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
