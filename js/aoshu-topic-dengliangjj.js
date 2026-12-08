/**
 * 知识点「等量代换（进阶）」（对照学而思大白本一年级第 4 讲 等量代换前半；拆题笔记 docs/dabaiben-1/04-等量代换.md）。
 * 第 4 讲后半的图文代换（图形算式、汉字代数）留给一年级下的「图文代换（进阶）」。
 * 进阶课，method，四招：
 *   第一招 凑成一样多再换：2 个★和 3 个●一样重、6 个●和 4 个▲一样重，中间的●个数不一样，加倍凑成一样多再连起来。题型 lian。
 *   第二招 换成钱：一路换到「元」再算；只知道「几元买几个」时，把钱凑成一样多。题型 qian（lu / tong）。
 *   第三招 拆开换一块：要换的那一堆天平上没有现成的，先拆出一块换掉，再凑出另一个天平的一边。题型 chai。
 *   第四招 几架天平找最重：两边一样的先拿掉，2 个比 1 个轻，1 个更轻；写成「>」串一串。题型 zui。
 * tools/check-aoshu-gen.js 的 checkDengliangjj 从 key 独立重算答案（zui 枚举全部重量组合）。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var CIRC = ['①', '②', '③', '④', '⑤']
  var SYM = ['★', '●', '▲', '■', '◆']

  function gcd(a, b) { while (b) { var t = a % b; a = b; b = t } return a }
  function lcm(a, b) { return a / gcd(a, b) * b }
  function retry(f) {
    return function (s) {
      for (var i = 0; i < 120; i++) { var x = f(s); if (x) return x }
      return null
    }
  }
  function q(o) {
    return {
      topic: 'dengliangjj', variant: o.variant, stem: o.stem, stemHTML: o.fig ? o.stem + '<div>' + o.fig + '</div>' : undefined,
      answer: o.answer, unit: o.unit || '', ansLabel: o.ansLabel, ansSuffix: o.ansSuffix || '', workLabel: o.workLabel || '换一换',
      solution: o.sol.concat([{ tag: '答', text: o.ansText }]), theme: o.theme, key: o.key
    }
  }
  /* 「2 个★ + 1 个●」：parts = [[记号, 个数], …] */
  function says(parts) {
    return parts.filter(function (p) { return p[1] > 0 }).map(function (p) { return p[1] + ' 个' + p[0] }).join(' + ')
  }

  /* ---------------- 画平的天平（记号写在盘上） ---------------- */
  var BW = 300
  function panGlyphs(parts, ex, ey) {
    var n = 0
    parts.forEach(function (p) { n += p[1] })
    var p = []
    var items = []
    if (n <= 6) parts.forEach(function (pt) { for (var i = 0; i < pt[1]; i++) items.push({ t: pt[0], w: 20 }) })
    else parts.forEach(function (pt) { if (pt[1] > 0) items.push({ t: pt[1] + '个' + pt[0], w: 15 * (String(pt[1]).length * 0.6 + 2) + 4 }) })
    var total = 0
    items.forEach(function (it) { total += it.w })
    var plate = Math.max(70, total + 14)
    p.push('<line x1="' + ex + '" y1="' + ey + '" x2="' + ex + '" y2="' + (ey - 12) + '" stroke="#000" stroke-width="2"/>')
    p.push('<rect x="' + (ex - plate / 2) + '" y="' + (ey - 15) + '" width="' + plate + '" height="4" fill="#000"/>')
    var x = ex - total / 2
    items.forEach(function (it) {
      p.push('<text x="' + (x + it.w / 2) + '" y="' + (ey - 20) + '" font-size="' + (it.t.length > 1 ? 15 : 19) + '" text-anchor="middle">' + it.t + '</text>')
      x += it.w
    })
    return p.join('')
  }
  function balEq(x0, y0, L, Rr, label) {
    var cx = x0 + BW / 2
    var py = y0 + 56
    var half = 92
    var p = []
    if (label) p.push('<text x="' + (x0 + 4) + '" y="' + (y0 + 15) + '" font-size="15">' + label + '</text>')
    p.push('<path d="M' + (cx - 30) + ' ' + (y0 + 108) + ' L' + (cx + 30) + ' ' + (y0 + 108) + ' L' + (cx + 19) + ' ' + (y0 + 99) + ' L' + (cx - 19) + ' ' + (y0 + 99) + ' Z" fill="#fff" stroke="#000" stroke-width="1.6"/>')
    p.push('<line x1="' + cx + '" y1="' + py + '" x2="' + cx + '" y2="' + (y0 + 99) + '" stroke="#000" stroke-width="3"/>')
    p.push('<line x1="' + (cx - half) + '" y1="' + py + '" x2="' + (cx + half) + '" y2="' + py + '" stroke="#000" stroke-width="3.2"/>')
    p.push('<circle cx="' + cx + '" cy="' + py + '" r="4" fill="#fff" stroke="#000" stroke-width="1.6"/>')
    p.push(panGlyphs(L, cx - half, py))
    p.push(panGlyphs(Rr, cx + half, py))
    return p.join('')
  }
  /* eqs = [[L, R], …]；两架一行 */
  function eqSVG(eqs, cls, style, oneCol) {
    var cols = oneCol ? 1 : Math.min(2, eqs.length)
    var rows = Math.ceil(eqs.length / cols)
    var W = cols * BW
    var H = rows * 112
    var p = ['<svg class="' + (cls || 'fig-dj') + '"' + (style ? ' style="' + style + '"' : '') + ' viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '">']
    eqs.forEach(function (e, i) {
      p.push(balEq((i % cols) * BW, Math.floor(i / cols) * 112, e[0], e[1], eqs.length > 1 ? CIRC[i] : ''))
    })
    p.push('</svg>')
    return p.join('')
  }

  /* ---------------- ① 凑成一样多再换 ---------------- */
  /* links = [[a, b], …]：a 个 S[i] 和 b 个 S[i+1] 一样重。从 k 个 S[0] 一组一组换下去 */
  function chainSteps(links, k) {
    var cur = k
    var out = []
    for (var i = 0; i < links.length; i++) {
      var a = links[i][0], b = links[i][1]
      if (cur % a) return null
      var g = cur / a
      out.push({ from: cur, groups: g, to: g * b, a: a, b: b })
      cur = g * b
    }
    return out
  }
  /* 最小的 k，使每一层都能整组换 */
  function minK(links) {
    for (var k = 1; k <= 60; k++) if (chainSteps(links, k)) return k
    return 0
  }
  function genLian(s) {
    var d = s.difficulty || 'L1'
    var kind = d === 'L1' ? 'two1' : d === 'L2' ? U.pick(['two1', 'two2', 'two2']) : U.pick(['three', 'cut', 'two2'])
    var nL = kind === 'three' ? 3 : 2
    var links = []
    for (var i = 0; i < nL; i++) links.push([R(1, 4), R(2, 6)])
    if (kind === 'cut') links[0] = [R(2, 3), R(2, 5)]
    /* 中间那样的个数：上一句的 b 和下一句的 a */
    var need = 0
    for (var j = 0; j + 1 < nL; j++) {
      var b = links[j][1], a2 = links[j + 1][0]
      if (b === a2) return null
      if (b % a2 === 0 || a2 % b === 0) { if (kind === 'two2') return null } else if (kind === 'two1') return null
      if (b % a2 !== 0) need++
    }
    /* 第一句自己也不能一眼变成 1 个（那是补充课的招） */
    if (links[0][0] > 1 && links[0][1] % links[0][0] === 0) return null
    if (links.some(function (l) { return l[0] === l[1] })) return null
    if (!need && links[0][0] === 1) return null
    var k0 = minK(links)
    if (!k0) return null
    var steps0 = chainSteps(links, k0)
    var endN = steps0[steps0.length - 1].to
    var g = gcd(k0, endN)
    /* 问法：能化成 1 个就问 1 个（大白本第 1 题），否则问凑出来那么多或它的 2 倍 */
    var k
    if (g === k0 && U.rand() < 0.6) k = 1
    else k = k0 * (d === 'L1' ? 1 : U.pick([1, 1, 2]))
    var ans = endN / k0 * k
    if (ans !== Math.round(ans)) return null
    var max = { L1: 24, L2: 40, L3: 60 }[d]
    if (ans > max || ans < 2 || k0 > 10) return null
    var S = U.shuffled(SYM.slice(0, 4))
    var names = S.slice(0, nL + 1)
    var extra = kind === 'cut' ? SYM[4] : null
    var nx = kind === 'cut' ? R(1, 2) : 0
    var eqs = links.map(function (l, i) { return [[[names[i], l[0]]], [[names[i + 1], l[1]]]] })
    if (kind === 'cut') {
      /* 第一架天平两边都有同一样东西（大白本第 7 题） */
      if (U.rand() < 0.5) eqs[0] = [[[names[0], links[0][0]], [extra, nx]], [[extra, nx], [names[1], links[0][1]]]]
      else eqs[0] = [[[extra, nx], [names[0], links[0][0]]], [[names[1], links[0][1]], [extra, nx]]]
    }
    var sentences = eqs.map(function (e, i) { return CIRC[i] + ' ' + says(e[0]) + ' 和 ' + says(e[1]) + ' 一样重' })
    var last = names[nL]
    var stem = '看天平：' + sentences.join('；') + '。' + k + ' 个' + names[0] + '和几个' + last + '一样重？'
    var sol = []
    if (kind === 'cut') sol.push({ tag: '想一想', text: '① 两边都有 ' + nx + ' 个' + extra + '，一起拿掉还是平的：' + links[0][0] + ' 个' + names[0] + '和 ' + links[0][1] + ' 个' + names[1] + '一样重。' })
    /* 凑一样多的那一步说出来 */
    var hard = []
    for (var t = 0; t + 1 < nL; t++) {
      var bb = links[t][1], aa = links[t + 1][0]
      if (bb % aa) hard.push(names[t + 1] + '：上一句有 ' + bb + ' 个，下一句要 ' + aa + ' 个一组，' + bb + ' 个分不成整组，凑成 ' + lcm(bb, aa) + ' 个')
    }
    var first = links[0][0] > 1 && links[0][1] % links[0][0]
      ? links[0][0] + ' 个' + names[0] + '换 ' + links[0][1] + ' 个' + names[1] + '，' + links[0][1] + ' ÷ ' + links[0][0] + ' 除不尽，变不成 1 个，那就 ' + links[0][0] + ' 个一组整组换。'
      : ''
    sol.push({
      tag: kind === 'cut' ? '凑一凑' : '想一想',
      text: first + (hard.length ? '中间的东西个数对不上，凑成一样多：' + hard.join('；') + '。' : '') +
        '从 ' + k0 + ' 个' + names[0] + '开始一组一组换，每层都正好是整组。'
    })
    var line = [k0 + ' 个' + names[0]]
    steps0.forEach(function (st, i) {
      line.push(st.to + ' 个' + names[i + 1])
      sol.push({ tag: '第 ' + (i + 1) + ' 层', text: st.from + ' 个' + names[i] + '是 ' + st.groups + ' 组「' + st.a + ' 个' + names[i] + '」，每组换 ' + st.b + ' 个' + names[i + 1] + '：' + st.groups + ' × ' + st.b + ' = ' + st.to + '（个）。' })
    })
    sol.push({ tag: '连起来', text: line.join(' = ') + '（都一样重）。' })
    if (k === 1) sol.push({ tag: '分一分', text: k0 + ' 个' + names[0] + '和 ' + endN + ' 个' + last + '一样重，平分成 ' + k0 + ' 份，1 个' + names[0] + '和 ' + ans + ' 个' + last + '一样重。' })
    else if (k !== k0) sol.push({ tag: '再算', text: k + ' 个' + names[0] + '是 ' + (k / k0) + ' 个「' + k0 + ' 个' + names[0] + '」：' + endN + ' × ' + (k / k0) + ' = ' + ans + '（个）。' })
    var fig = eqSVG(eqs)
    return q({
      variant: 'lian', stem: stem, fig: fig, answer: ans, unit: '个',
      ansLabel: '答：' + k + ' 个' + names[0] + '和', ansSuffix: '个' + last + '一样重。', workLabel: '换一换',
      sol: sol, ansText: k + ' 个' + names[0] + '和 ' + ans + ' 个' + last + '一样重。', theme: kind,
      key: 'lian:' + kind + ':' + links.map(function (l) { return l.join('-') }).join('.') + ':' + k + ':' + nx
    })
  }

  /* ---------------- ② 换成钱 ---------------- */
  var SHOPS = [
    [['汉堡', '个'], ['鸡翅', '对'], ['冰淇淋', '个'], ['果汁', '杯']],
    [['书包', '个'], ['文具盒', '个'], ['本子', '本'], ['铅笔', '支']],
    [['足球', '个'], ['跳绳', '根'], ['羽毛球', '个'], ['贴纸', '张']],
    [['蛋糕', '块'], ['面包', '个'], ['饼干', '包'], ['糖', '颗']]
  ]
  function genLu(s) {
    var d = s.difficulty || 'L1'
    var shop = U.pick(SHOPS)
    var nL = 2
    var links = []
    for (var i = 0; i < nL; i++) links.push([1, R(2, 4)])
    /* 提高、挑战：有一句是「2 个换 3 个」这样要凑的 */
    var needCou = d === 'L3' || (d === 'L2' && U.rand() < 0.6)
    if (needCou) {
      var at = R(0, nL - 1)
      links[at] = [R(2, 3), R(3, 5)]
      if (links[at][1] % links[at][0] === 0) return null
    }
    var r = R(2, d === 'L1' ? 3 : 5)
    var items = shop.slice(0, nL + 1)
    var k0 = minK(links)
    var k = k0 * (d === 'L1' ? R(1, 2) : R(1, 3))
    if (k > 6) return null
    var steps = chainSteps(links, k)
    if (!steps) return null
    var cnt = steps[steps.length - 1].to
    var ans = cnt * r
    var max = { L1: 80, L2: 150, L3: 300 }[d]
    if (ans > max) return null
    var sent = links.map(function (l, i) {
      return '买 ' + l[0] + ' ' + items[i][1] + items[i][0] + '的钱可以买 ' + l[1] + ' ' + items[i + 1][1] + items[i + 1][0]
    })
    var cheap = items[nL]
    var stem = sent.join('，') + '，1 ' + cheap[1] + cheap[0] + ' ' + r + ' 元。买 ' + k + ' ' + items[0][1] + items[0][0] + '要多少元？'
    var sol = [{ tag: '想一想', text: '「买 1 个 A 的钱可以买 2 个 B」就是 1 个 A 和 2 个 B 一样贵。一路换到最便宜的' + cheap[0] + '，再算钱。' }]
    var line = [k + ' ' + items[0][1] + items[0][0]]
    steps.forEach(function (st, i) {
      var A = items[i], B = items[i + 1]
      sol.push({ tag: '第 ' + (i + 1) + ' 层', text: st.a === 1
        ? st.from + ' ' + A[1] + A[0] + '，每' + A[1] + '换 ' + st.b + ' ' + B[1] + B[0] + '：' + st.from + ' × ' + st.b + ' = ' + st.to + '（' + B[1] + '）。'
        : st.from + ' ' + A[1] + A[0] + '是 ' + st.groups + ' 组「' + st.a + ' ' + A[1] + '」，每组换 ' + st.b + ' ' + B[1] + B[0] + '：' + st.groups + ' × ' + st.b + ' = ' + st.to + '（' + B[1] + '）。' })
      line.push(st.to + ' ' + B[1] + B[0])
    })
    sol.push({ tag: '算钱', text: line.join(' = ') + '，' + cnt + ' × ' + r + ' = ' + ans + '（元）。' })
    return q({
      variant: 'qian', stem: stem, answer: ans, unit: '元', ansLabel: '答：要', ansSuffix: '元。', workLabel: '换一换',
      sol: sol, ansText: '买 ' + k + ' ' + items[0][1] + items[0][0] + '要 ' + ans + ' 元。', theme: 'lu',
      key: 'qian:lu:' + links.map(function (l) { return l.join('-') }).join('.') + ':' + r + ':' + k
    })
  }
  var PAIRS2 = [[['笔', '支'], ['尺子', '把']], [['本子', '本'], ['橡皮', '块']], [['气球', '个'], ['贴纸', '张']], [['苹果', '个'], ['橘子', '个']]]
  function genTong(s) {
    var d = s.difficulty || 'L1'
    /* 尺子单价 u/v 元（不是整数），笔是它的 t 倍 */
    var v = R(2, 4)
    var u = R(1, 3 * v)
    if (u % v === 0 || gcd(u, v) !== 1) return null
    var t = R(2, 5)
    /* 笔 a 支 x 元，尺子 b 把 y 元，都要整数元 */
    var b = v * R(2, 6)
    var y = b * u / v
    var a = R(2, 6)
    var x = a * t * u / v
    if (x !== Math.round(x) || y !== Math.round(y)) return null
    if (x === y || x > 40 || y > 40 || x < 3 || y < 3) return null
    if (x % a === 0) return null // 笔的单价也不是整数，才非凑不可
    var k = d === 'L3' ? U.pick([1, 2, 3]) : 1
    var ans = t * k
    /* 钱凑成一样多：能用 gcd 的就用小的（老师板书），否则用最小公倍数 */
    var g = gcd(x, y)
    var M = (a * g) % x === 0 && (b * g) % y === 0 ? g : lcm(x, y)
    if (M > 80) return null
    var nA = a * M / x, nB = b * M / y
    var P = U.pick(PAIRS2)
    var A = P[0], B = P[1]
    var stem = x + ' 元钱可以买 ' + a + ' ' + A[1] + '一样的' + A[0] + '，' + y + ' 元钱可以买 ' + b + ' ' + B[1] + '一样的' + B[0] + '。买 ' + k + ' ' + A[1] + A[0] + '的钱可以买几' + B[1] + B[0] + '？'
    var sol = [
      { tag: '想一想', text: x + ' ÷ ' + a + ' 除不尽，1 ' + A[1] + A[0] + '几元算不出来。把钱凑成一样多，两样东西就能换。' },
      { tag: '凑一凑', text: M === g
        ? x + ' 元和 ' + y + ' 元都能分成几个 ' + M + ' 元：' + M + ' 元买 ' + nA + ' ' + A[1] + A[0] + '，' + M + ' 元也买 ' + nB + ' ' + B[1] + B[0] + '。'
        : '都凑成 ' + M + ' 元：' + M + ' 元买 ' + nA + ' ' + A[1] + A[0] + '（' + (M / x) + ' 个 ' + x + ' 元），也买 ' + nB + ' ' + B[1] + B[0] + '（' + (M / y) + ' 个 ' + y + ' 元）。' },
      { tag: '换一换', text: nA + ' ' + A[1] + A[0] + '和 ' + nB + ' ' + B[1] + B[0] + '一样贵，平分成 ' + nA + ' 份：1 ' + A[1] + A[0] + '和 ' + (nB / nA) + ' ' + B[1] + B[0] + '一样贵' + (k > 1 ? '，' + k + ' ' + A[1] + '就是 ' + (nB / nA) + ' × ' + k + ' = ' + ans + '（' + B[1] + '）' : '') + '。' }
    ]
    if (nB % nA) return null
    return q({
      variant: 'qian', stem: stem, answer: ans, unit: B[1], ansLabel: '答：可以买', ansSuffix: B[1] + B[0] + '。', workLabel: '凑一凑',
      sol: sol, ansText: '买 ' + k + ' ' + A[1] + A[0] + '的钱可以买 ' + ans + ' ' + B[1] + B[0] + '。', theme: 'tong',
      key: 'qian:tong:' + x + '-' + a + '-' + y + '-' + b + ':' + k
    })
  }
  function genQian(s) {
    var d = s.difficulty || 'L1'
    var p = d === 'L1' ? 0 : d === 'L2' ? 0.35 : 0.55
    return U.rand() < p ? genTong(s) : genLu(s)
  }

  /* ---------------- ③ 拆开换一块 ---------------- */
  function genChai(s) {
    var d = s.difficulty || 'L1'
    var S = U.shuffled(SYM.slice(0, 4)).slice(0, 3) // X Y Z
    var w, A, B, T, ans, sol, kind
    function side(c) { return c.map(function (n, i) { return [S[i], n] }) }
    function wt(c) { return c[0] * w[0] + c[1] * w[1] + c[2] * w[2] }
    function okW(x) { return x[0] !== x[1] && x[1] !== x[2] && x[0] !== x[2] }
    if (d === 'L1') {
      kind = 'two'
      /* A：aX + bY = cZ，B：dX + eY = fZ，要的 = A 左 + B 左 */
      var a = R(1, 2), b = R(0, 3), dd = R(1, 2), e = R(0, 2)
      if (b + e === 0 || a * e === b * dd) return null
      var y = R(1, 6), z = R(2, 9)
      var xs = []
      for (var x = 1; x <= 12; x++) if ((a * x + b * y) % z === 0 && (dd * x + e * y) % z === 0) xs.push(x)
      if (!xs.length) return null
      w = [U.pick(xs), y, z]
      if (!okW(w)) return null
      var ca = (a * w[0] + b * w[1]) / w[2], cb = (dd * w[0] + e * w[1]) / w[2]
      if (ca < 1 || cb < 1 || ca > 6 || cb > 6) return null
      A = [[a, b, 0], [0, 0, ca]]
      B = [[dd, e, 0], [0, 0, cb]]
      T = [a + dd, b + e, 0]
      ans = ca + cb
      sol = [
        { tag: '想一想', text: '天平上没有现成的「' + says(side(T)) + '」，拆成两块，正好各是一个天平的左边。' },
        { tag: '拆一拆', text: says(side(T)) + ' = （' + says(side(A[0])) + '）+（' + says(side(B[0])) + '）。' },
        { tag: '换一换', text: '① 换成 ' + ca + ' 个' + S[2] + '，② 换成 ' + cb + ' 个' + S[2] + '：' + ca + ' + ' + cb + ' = ' + ans + '（个）。' }
      ]
    } else {
      kind = 'part'
      /* A：aX + bY = cZ；B：mX = nY + lZ；要的 = (a+m)X + (b−n)Y + gZ */
      var m = R(1, 3), l = R(1, 2), x2 = R(2, 12), y2 = R(1, 8)
      var n = R(1, 4)
      var zz = (m * x2 - n * y2) / l
      if (zz !== Math.round(zz) || zz < 2 || zz > 12) return null
      w = [x2, y2, zz]
      if (!okW(w)) return null
      var opts = []
      for (var a2 = 1; a2 <= 2; a2++) for (var b2 = n + 1; b2 <= 5; b2++) {
        var cc = (a2 * x2 + b2 * y2) / zz
        if (cc === Math.round(cc) && cc >= 1 && cc <= 6) opts.push([a2, b2, cc])
      }
      if (!opts.length) return null
      var o = U.pick(opts)
      var c2 = o[2]
      var gz = d === 'L3' && U.rand() < 0.5 ? R(1, 2) : 0
      A = [[o[0], o[1], 0], [0, 0, c2]]
      B = [[m, 0, 0], [0, n, l]]
      T = [o[0] + m, o[1] - n, gz]
      if (T[0] > 7 || T[1] > 7) return null
      if (d === 'L2' && T[0] + T[1] > 8) return null
      ans = c2 + l + gz
      var after = [o[0], o[1], l + gz]
      sol = [
        { tag: '想一想', text: '天平上没有现成的「' + says(side(T)) + '」。先拆出 ' + m + ' 个' + S[0] + '，用 ② 换掉，看能不能凑出 ① 的左边。' },
        { tag: '拆一拆', text: T[0] + ' 个' + S[0] + ' = ' + o[0] + ' 个' + S[0] + ' + ' + m + ' 个' + S[0] + '；② 里 ' + m + ' 个' + S[0] + '和 ' + says(side(B[1])) + '一样重，换掉。' },
        { tag: '凑一凑', text: '现在是 ' + says(side(after)) + '：' + says(side(A[0])) + '正好是 ① 的左边，换成 ' + c2 + ' 个' + S[2] + '。' },
        { tag: '加起来', text: c2 + ' + ' + (l + gz) + ' = ' + ans + '（个）' + S[2] + '。' }
      ]
    }
    if (ans > ({ L1: 12, L2: 16, L3: 20 })[d]) return null
    if (wt(T) !== ans * w[2]) return null
    sol.push({ tag: '验一验', text: '设 ' + S[0] + ' 重 ' + w[0] + '，' + S[1] + ' 重 ' + w[1] + '，' + S[2] + ' 重 ' + w[2] + '：两个天平都平；' + says(side(T)) + ' 重 ' + wt(T) + '，' + ans + ' 个' + S[2] + '也重 ' + ans * w[2] + ' ✓' })
    var eqs = [[side(A[0]), side(A[1])], [side(B[0]), side(B[1])]]
    var stem = '看天平：① ' + says(eqs[0][0]) + ' 和 ' + says(eqs[0][1]) + ' 一样重；② ' + says(eqs[1][0]) + ' 和 ' + says(eqs[1][1]) + ' 一样重。' + says(side(T)) + ' 和几个' + S[2] + '一样重？'
    return q({
      variant: 'chai', stem: stem, fig: eqSVG(eqs), answer: ans, unit: '个',
      ansLabel: '答：和', ansSuffix: '个' + S[2] + '一样重。', workLabel: '拆一拆',
      sol: sol, ansText: says(side(T)) + ' 和 ' + ans + ' 个' + S[2] + '一样重。', theme: kind,
      key: 'chai:' + kind + ':' + [A[0], A[1], B[0], B[1], T].map(function (c) { return c.join('-') }).join('.')
    })
  }

  /* ---------------- ④ 几架天平找最重 ---------------- */
  var SETS = [
    { word: '积木', items: ['A', 'B', 'C', 'D', 'E'] },
    { word: '水果', items: ['苹果', '梨', '桃', '橘子', '柠檬'] },
    { word: '彩球', items: ['红球', '黄球', '蓝球', '绿球', '白球'] },
    { word: '玩具', items: ['小熊', '小兔', '小猴', '小狗', '小猫'] }
  ]
  function sum(w, idx) { return idx.reduce(function (a, i) { return a + w[i] }, 0) }
  function sgn(x) { return x > 0 ? 1 : x < 0 ? -1 : 0 }
  /* 孩子的三条规则推出「谁比谁重」：rel[i][j] = true 表示 i 比 j 重 */
  function derive(n, scales) {
    var rel = []
    for (var i = 0; i < n; i++) { rel.push([]); for (var j = 0; j < n; j++) rel[i].push(false) }
    function set(h, l) { rel[h][l] = true }
    scales.forEach(function (sc) {
      var heavy = sc.s > 0 ? sc.L : sc.R
      var light = sc.s > 0 ? sc.R : sc.L
      var cH = heavy.slice(), cL = light.slice()
      /* 两边一样的先拿掉 */
      cH.slice().forEach(function (x) { var p = cL.indexOf(x); if (p >= 0) { cL.splice(p, 1); cH.splice(cH.indexOf(x), 1) } })
      if (cH.length === 1 && cL.length === 1) set(cH[0], cL[0])
      else if (cH.length === 1 && cL.length === 2 && cL[0] === cL[1]) set(cH[0], cL[0]) // 2 个比 1 个轻
      else if (cH.length === 1 && cL.length === 2) { set(cH[0], cL[0]); set(cH[0], cL[1]) } // 1 个比 2 个都重
    })
    for (var k = 0; k < n; k++) for (var a = 0; a < n; a++) for (var b = 0; b < n; b++) if (rel[a][k] && rel[k][b]) rel[a][b] = true
    return rel
  }
  function topOf(n, rel, ask) {
    for (var i = 0; i < n; i++) {
      var ok = true
      for (var j = 0; j < n; j++) if (j !== i && !(ask === 'max' ? rel[i][j] : rel[j][i])) ok = false
      if (ok) return i
    }
    return -1
  }
  var ZW = 330
  var ZH = 140
  function itemW(name) { return name.length * 15 + 12 }
  function panItems(names, idx, ex, ey) {
    var ws = idx.map(function (i) { return itemW(names[i]) })
    var total = ws.reduce(function (a, b) { return a + b }, 0) + (idx.length - 1) * 3
    var plate = Math.max(56, total + 12)
    var p = []
    p.push('<line x1="' + ex + '" y1="' + ey + '" x2="' + ex + '" y2="' + (ey - 13) + '" stroke="#000" stroke-width="2"/>')
    p.push('<rect x="' + (ex - plate / 2) + '" y="' + (ey - 16) + '" width="' + plate + '" height="4" fill="#000"/>')
    var x = ex - total / 2
    idx.forEach(function (i, k) {
      var wd = ws[k]
      p.push('<rect x="' + x + '" y="' + (ey - 43) + '" width="' + wd + '" height="26" rx="5" fill="#fff" stroke="#000" stroke-width="1.5"/>')
      p.push('<text x="' + (x + wd / 2) + '" y="' + (ey - 25) + '" font-size="15" text-anchor="middle">' + names[i] + '</text>')
      x += wd + 3
    })
    return p.join('')
  }
  function balTilt(x0, y0, sc, names, label) {
    var cx = x0 + ZW / 2
    var py = y0 + 76
    var half = 104
    var t = sc.s * 15
    var p = []
    if (label) p.push('<text x="' + (x0 + 4) + '" y="' + (y0 + 15) + '" font-size="15">' + label + '</text>')
    p.push('<path d="M' + (cx - 32) + ' ' + (y0 + 132) + ' L' + (cx + 32) + ' ' + (y0 + 132) + ' L' + (cx + 20) + ' ' + (y0 + 122) + ' L' + (cx - 20) + ' ' + (y0 + 122) + ' Z" fill="#fff" stroke="#000" stroke-width="1.6"/>')
    p.push('<line x1="' + cx + '" y1="' + py + '" x2="' + cx + '" y2="' + (y0 + 122) + '" stroke="#000" stroke-width="3"/>')
    p.push('<line x1="' + (cx - half) + '" y1="' + (py + t) + '" x2="' + (cx + half) + '" y2="' + (py - t) + '" stroke="#000" stroke-width="3.2"/>')
    p.push('<circle cx="' + cx + '" cy="' + py + '" r="4" fill="#fff" stroke="#000" stroke-width="1.6"/>')
    p.push(panItems(names, sc.L, cx - half, py + t))
    p.push(panItems(names, sc.R, cx + half, py - t))
    return p.join('')
  }
  function zuiSVG(scales, names, style) {
    var cols = 2
    var rows = Math.ceil(scales.length / cols)
    var W = cols * ZW, H = rows * ZH
    var p = ['<svg class="fig-djz"' + (style ? ' style="' + style + '"' : '') + ' viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '">']
    scales.forEach(function (sc, i) { p.push(balTilt((i % cols) * ZW, Math.floor(i / cols) * ZH, sc, names, CIRC[i])) })
    p.push('</svg>')
    return p.join('')
  }
  function sideTxt(names, idx) {
    var c = {}, order = []
    idx.forEach(function (i) { if (!c[i]) { c[i] = 0; order.push(i) } c[i]++ })
    return order.map(function (i) { return (c[i] > 1 ? c[i] + ' 个' : '') + names[i] }).join(' + ')
  }
  function scaleKey(sc) { return sc.L.join('+') + (sc.s > 0 ? '>' : '<') + sc.R.join('+') }
  /* 每个天平按孩子的规则说一句 */
  function explain(sc, names, i) {
    var heavy = sc.s > 0 ? sc.L : sc.R
    var light = sc.s > 0 ? sc.R : sc.L
    var H = heavy.slice(), L = light.slice(), common = []
    H.slice().forEach(function (x) { var p = L.indexOf(x); if (p >= 0) { L.splice(p, 1); H.splice(H.indexOf(x), 1); common.push(x) } })
    var head = CIRC[i] + ' ' + sideTxt(names, heavy) + ' 比 ' + sideTxt(names, light) + ' 重'
    if (common.length) return head + '，两边都有' + names[common[0]] + '，拿掉：' + names[H[0]] + ' > ' + names[L[0]]
    if (L.length === 2 && L[0] === L[1]) return head + '，2 个' + names[L[0]] + '都比' + names[H[0]] + '轻，1 个更轻：' + names[H[0]] + ' > ' + names[L[0]]
    if (L.length === 2) return head + '，' + names[H[0]] + '比两样加起来还重，比每一样都重：' + names[H[0]] + ' > ' + names[L[0]] + '，' + names[H[0]] + ' > ' + names[L[1]]
    return head + '：' + names[H[0]] + ' > ' + names[L[0]]
  }
  function genZui(s) {
    var d = s.difficulty || 'L1'
    var n = d === 'L3' ? 5 : 4
    var m = d === 'L3' ? 4 : 3
    var set = U.pick(SETS)
    var names = U.shuffled(set.items).slice(0, n)
    if (set.word === '积木') names.sort()
    var w = U.shuffled([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, n)
    var cand = []
    for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) {
      if (i === j) continue
      if (i < j) cand.push({ t: 'one', L: [i], R: [j] })
      for (var k = 0; k < n; k++) if (k !== i && k !== j && i < j) cand.push({ t: 'cut', L: [i, k], R: [j, k] })
      if (2 * w[i] < w[j]) cand.push({ t: 'dbl', L: [i, i], R: [j] })
      if (d === 'L3') for (var k2 = j + 1; k2 < n; k2++) if (k2 !== i && w[i] > w[j] + w[k2]) cand.push({ t: 'big', L: [i], R: [j, k2] })
    }
    var pick = U.shuffled(cand).slice(0, m)
    var types = pick.map(function (c) { return c.t })
    if (types.indexOf('cut') < 0) return null
    if (d === 'L1' && (types.indexOf('dbl') >= 0 || types.indexOf('big') >= 0)) return null
    if (d !== 'L1' && types.indexOf('dbl') < 0 && types.indexOf('big') < 0) return null
    /* 同一对东西不比两次 */
    var pairs = {}
    for (var p = 0; p < pick.length; p++) {
      var u = pick[p].L.concat(pick[p].R).filter(function (x, ii, arr) { return arr.indexOf(x) === ii && !(pick[p].t === 'cut' && x === pick[p].L[1]) }).sort().join()
      if (pairs[u]) return null
      pairs[u] = 1
    }
    var scales = pick.map(function (c) {
      var sc = { L: c.L, R: c.R }
      if (U.rand() < 0.5) sc = { L: c.R, R: c.L }
      if (c.t === 'cut' && U.rand() < 0.5) { sc.L = sc.L.slice().reverse() }
      sc.s = sgn(sum(w, sc.L) - sum(w, sc.R))
      return sc
    })
    var ask = d === 'L3' && U.rand() < 0.4 ? 'min' : 'max'
    var rel = derive(n, scales)
    var top = topOf(n, rel, ask)
    if (top < 0) return null
    /* 只看单个比单个的天平推不出来：逼着用招 */
    var simple = scales.filter(function (sc) { return sc.L.length === 1 && sc.R.length === 1 })
    if (topOf(n, derive(n, simple), ask) >= 0) return null
    /* 「盘里东西多就重」这种瞎猜要猜不对：最重的那个不能是每次都在东西多的那边 */
    var word = ask === 'max' ? '最重' : '最轻'
    var stem = '把' + names.join('、') + '这 ' + n + ' 样' + set.word + '（每样重量都不一样）放在天平上，结果如图。哪一样' + word + '？'
    var sol = [{ tag: '想一想', text: '每个天平写成「重 > 轻」：两边一样的先拿掉；2 个比 1 个还轻，1 个更轻。' }]
    sol.push({ tag: '写一写', text: scales.map(function (sc, i) { return explain(sc, names, i) }).join('；') + '。' })
    /* 串一串：按推出来的关系从重到轻排（能排的部分） */
    var order = []
    for (var a = 0; a < n; a++) order.push(a)
    var beats = order.map(function (x) { return order.filter(function (y) { return rel[x][y] }).length })
    order.sort(function (x, y) { return beats[y] - beats[x] })
    sol.push({ tag: '串一串', text: ask === 'max'
      ? names[top] + '比另外 ' + (n - 1) + ' 样都重（' + order.filter(function (x) { return x !== top }).map(function (x) { return names[top] + ' > ' + names[x] }).join('，') + '）。'
      : names[top] + '比另外 ' + (n - 1) + ' 样都轻（' + order.filter(function (x) { return x !== top }).map(function (x) { return names[x] + ' > ' + names[top] }).join('，') + '）。' })
    sol.push({ tag: '小心陷阱', text: '盘里东西多的那边不一定重，要先拿掉一样的再比。' })
    return q({
      variant: 'zui', stem: stem, fig: zuiSVG(scales, names), answer: names[top], unit: '',
      ansLabel: '答：' + word + '的是', ansSuffix: '。', workLabel: '写一写',
      sol: sol, ansText: word + '的是' + names[top] + '。', theme: set.word,
      key: 'zui:' + names.join('/') + ':' + scales.map(scaleKey).join(',') + ':' + ask
    })
  }

  /* ---------------- 讲解页的小图 ---------------- */
  var FIG = 'height:30mm;width:auto;max-width:100%'

  var TOPIC = {
    id: 'dengliangjj',
    no: '23',
    stage: 'L1',
    name: '等量代换（进阶）',
    lesson: {
      v2: true,
      type: 'method',
      think: {
        q: '4 个排球比 3 个篮球便宜 17 元，4 个篮球比 3 个排球贵 116 元。买 1 个篮球和 1 个排球一共要多少元？',
        a: '99 元。两句合起来：4 个排球 + 4 个篮球 = 3 个篮球 + 3 个排球 − 17 + 116；两边都拿掉 3 个排球和 3 个篮球，1 个排球 + 1 个篮球 = 116 − 17 = 99（元）。验一验：排球 40 元、篮球 59 元，160 比 177 少 17，236 比 120 多 116 ✓'
      },
      title: '等量代换（进阶）· 方法讲解',
      goal: '个数对不上时凑成一样多再换；问钱就一路换到「元」；天平上没有现成的就拆开换一块；天平不平时拿掉一样的，串出谁最重。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '「等量代换（补充）」那一课学过：几个换几个，先变成 1 个。',
            '2 个★和 3 个●一样重，6 个●和 4 个▲一样重。1 个★和几个▲一样重？3 个●分不成 2 份，变不成 1 个了，怎么办？'
          ],
          figHTML: eqSVG([[[['★', 2]], [['●', 3]]], [[['●', 6]], [['▲', 4]]]], 'fig-dj', FIG, true)
        },
        {
          kind: 'move',
          name: '凑成一样多再换',
          tip: '中间那样东西在两句里个数不一样，把少的那句加倍，凑成一样多，就能连起来。',
          steps: [
            '看中间那样：上一句 3 个●，下一句要 6 个●。',
            '把上一句加倍：4 个★和 6 个●一样重（两边都变成 2 倍，还是平的）。',
            '连起来：4 个★ = 6 个● = 4 个▲，再平分：1 个★和 1 个▲一样重。'
          ],
          pitfall: '两边都要加倍：只把 3 个●变成 6 个●、★还是 2 个，就不平了。天平两边都有同一样东西时，先一起拿掉再换。',
          figHTML: eqSVG([[[['★', 4]], [['●', 6]]], [[['●', 6]], [['▲', 4]]]], 'fig-dj', FIG, true),
          variants: ['lian']
        },
        {
          kind: 'move',
          name: '换成钱',
          tip: '「买 1 个汉堡的钱可以买 2 对鸡翅」就是 1 个汉堡和 2 对鸡翅一样贵。一路换到「元」再算。',
          steps: [
            '一层一层换到最便宜、知道价钱的那样：1 个汉堡 = 2 对鸡翅 = 6 个冰淇淋。',
            '再算钱：6 个冰淇淋，每个 3 元，6 × 3 = 18 元；3 个汉堡 54 元。',
            '只知道「10 元买 4 支笔，15 元买 18 把尺子」：把钱凑成一样多（5 元买 2 支笔，5 元买 6 把尺子），2 支笔 = 6 把尺子，1 支笔 = 3 把尺子。'
          ],
          pitfall: '10 ÷ 4 除不尽时别硬算单价，先凑一样多的钱。问的是 3 个汉堡，别只算 1 个。',
          variants: ['qian']
        },
        {
          kind: 'move',
          name: '拆开换一块',
          tip: '要换的那一堆，天平上没有现成的：拆出一块和某个天平的一边一样，换掉；换完再凑出另一个天平的一边。',
          steps: [
            '① 1 个★ + 4 个● = 3 个▲；② 2 个★ = 1 个● + 1 个▲。问 3 个★ + 3 个●。',
            '拆：3 个★ = 1 个★ + 2 个★，2 个★用 ② 换成 1 个● + 1 个▲。',
            '现在是 1 个★ + 4 个● + 1 个▲：前面正好是 ① 的左边 = 3 个▲，一共 4 个▲。'
          ],
          pitfall: '别把两个天平直接加起来就算完：要拆的那一块必须和某个天平的一边一模一样。',
          figHTML: eqSVG([[[['★', 1], ['●', 4]], [['▲', 3]]], [[['★', 2]], [['●', 1], ['▲', 1]]]], 'fig-dj', FIG, true),
          variants: ['chai']
        },
        {
          kind: 'move',
          name: '几架天平找最重',
          tip: '天平不平就不能换，只能比：每架写成「重 > 轻」，再串成一串。',
          steps: [
            '两边都有的东西先拿掉：B + D 比 D + A 轻，拿掉 D，B 比 A 轻。',
            '2 个 D 都比 B 轻，1 个 D 更比 B 轻。',
            '接得上的串起来：A > B > D > C，A 最重。'
          ],
          pitfall: '盘里东西多的那边不一定重；2 个 D 比 B 重时，推不出 D 比 B 重。',
          figHTML: zuiSVG([{ L: [1, 3], R: [3, 0], s: -1 }, { L: [0, 3], R: [0, 2], s: 1 }, { L: [3, 3], R: [1], s: -1 }], ['A', 'B', 'C', 'D'], 'height:30mm;width:auto;max-width:100%'),
          variants: ['zui']
        },
        {
          kind: 'pick',
          rows: [
            ['中间那样东西两句里个数不一样，问几个和几个一样重', '凑成一样多再换', ['lian']],
            ['问几元，或「几元买几个」问能换几个', '换成钱', ['qian']],
            ['要换的那一堆天平上没有现成的', '拆开换一块', ['chai']],
            ['天平不平，问谁最重、谁最轻', '几架天平找最重', ['zui']]
          ]
        },
        { kind: 'chant', chant: '个数不同凑一样，两边加倍再连上；问钱一路换到元，几元几个凑同钱；没有现成拆一块，换完凑出再去换；天平不平只能比，一样拿掉串一串。' }
      ]
    },
    variants: [
      { id: 'lian', setting: 'vDjLian', label: '凑成一样多再换', idea: '中间那样东西两句里个数不一样，把少的那句两边一起加倍凑成一样多，一组一组换下去；两边都有的东西先拿掉。', gen: retry(genLian) },
      { id: 'qian', setting: 'vDjQian', label: '换成钱', idea: '「买 1 个 A 的钱可以买 2 个 B」就是一样贵，一路换到知道价钱的那样再算钱；只知道几元买几个时，把钱凑成一样多再换。', gen: retry(genQian) },
      { id: 'chai', setting: 'vDjChai', label: '拆开换一块', idea: '天平上没有现成的那一堆，拆出一块和某个天平的一边一样的换掉，换完凑出另一个天平的一边再换。', gen: retry(genChai) },
      { id: 'zui', setting: 'vDjZui', label: '几架天平找最重', idea: '每架天平写成「重 > 轻」，两边一样的先拿掉，2 个比 1 个轻则 1 个更轻，接得上的串成一串。', gen: retry(genZui) }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '等量代换（进阶）练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    }
  }

  TOPIC._test = { eqSVG: eqSVG, zuiSVG: zuiSVG, derive: derive, topOf: topOf, chainSteps: chainSteps, minK: minK }
  root.SumSum.aoshu.topics.dengliangjj = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
