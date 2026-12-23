/**
 * 知识点「找规律（进阶）」（对照学而思大白本一年级第 2 讲 找规律；拆题笔记 docs/dabaiben-1/02-找规律.md）。
 * 进阶课，method，四招：
 *   第一招 每次多一样多：第 n 个 = 第 1 个 + 每次多的 ×（n − 1）；倒过来，（最后 − 第一个）÷ 每次多的 + 1 = 有几个。
 *          题型 duo（火柴棒摆图，带图）、ci（撕纸、拼桌子、写了几个数 / 几个数字）。
 *   第二招 列个表比一比：两样东西各有各的规律，列表接着往下写，看第几个超过。题型 bi。
 *   第三招 几个一轮：蛇形排的表、三个一组的数列，先找一轮几个，再用第几个除以一轮的个数看余数。题型 lun。
 *   第四招 数阵：金字塔队搬成正方形（1 + 3 + 5 + … = n × n），斜着排的数表找第几条斜线，杨辉三角肩上两数相加。题型 zhen。
 * tools/check-aoshu-gen.js 的 checkGuilvjj 从 key 独立重算答案，并数火柴图里每个图的火柴根数。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt

  function f2(x) { return Math.round(x * 100) / 100 }
  function q(o) {
    return {
      topic: 'guilvjj', variant: o.variant, stem: o.stem, stemHTML: o.fig ? o.stem + '<div>' + o.fig + '</div>' : undefined,
      diagramHTML: o.diagramHTML, answer: o.answer, unit: o.unit || '',
      ansLabel: o.ansLabel, ansSuffix: o.ansSuffix || '', workLabel: o.workLabel || '找规律',
      solution: o.sol.concat([{ tag: '答', text: o.ansText }]), theme: o.theme, key: o.key
    }
  }
  function upto(a, d, n) {
    var out = []
    for (var i = 0; i < n; i++) out.push(a + d * i)
    return out
  }
  function listTxt(arr, max) {
    max = max || 12
    if (arr.length <= max) return arr.join('，')
    return arr.slice(0, 4).join('，') + '，……，' + arr.slice(-2).join('，')
  }

  /* ---------------- 火柴棒摆图 ---------------- */
  var SHAPES = {
    tri: { name: '三角形', unit: '个三角形', a: 3, d: 2, why: '每多一个三角形，和前一个共用一根，只要再添 2 根' },
    sq: { name: '正方形', unit: '个正方形', a: 4, d: 3, why: '每多一个正方形，和前一个共用一根，只要再添 3 根' },
    house: { name: '小房子', unit: '间小房子', a: 6, d: 5, why: '每多一间小房子，和前一间共用一面墙，只要再添 5 根' },
    ladder: { name: '两层小方格', unit: '列两层小方格', a: 7, d: 5, why: '每多一列两层小方格，和前一列共用一条竖边（2 根），只要再添 5 根' }
  }
  /* 第 n 个图的火柴（线段），去掉重复的边 */
  function edges(kind, n, L) {
    var h = L * 0.866, out = [], seen = {}
    function add(x1, y1, x2, y2) {
      var k = [f2(x1), f2(y1), f2(x2), f2(y2)]
      var id = k[0] < k[2] || (k[0] === k[2] && k[1] < k[3]) ? k.join(',') : [k[2], k[3], k[0], k[1]].join(',')
      if (seen[id]) return
      seen[id] = 1
      out.push(k)
    }
    for (var i = 0; i < n; i++) {
      if (kind === 'tri') {
        var k = Math.floor(i / 2)
        if (i % 2 === 0) {
          add(k * L, h, (k + 1) * L, h); add(k * L, h, (k + 0.5) * L, 0); add((k + 1) * L, h, (k + 0.5) * L, 0)
        } else {
          add((k + 0.5) * L, 0, (k + 1.5) * L, 0); add((k + 0.5) * L, 0, (k + 1) * L, h); add((k + 1.5) * L, 0, (k + 1) * L, h)
        }
      } else if (kind === 'sq') {
        add(i * L, 0, (i + 1) * L, 0); add(i * L, L, (i + 1) * L, L); add(i * L, 0, i * L, L); add((i + 1) * L, 0, (i + 1) * L, L)
      } else if (kind === 'house') {
        var t = h * 0.8
        add(i * L, t, (i + 1) * L, t); add(i * L, t + L, (i + 1) * L, t + L); add(i * L, t, i * L, t + L); add((i + 1) * L, t, (i + 1) * L, t + L)
        add(i * L, t, (i + 0.5) * L, 0); add((i + 1) * L, t, (i + 0.5) * L, 0)
      } else {
        for (var r = 0; r < 2; r++) {
          add(i * L, r * L, (i + 1) * L, r * L); add(i * L, (r + 1) * L, (i + 1) * L, (r + 1) * L)
          add(i * L, r * L, i * L, (r + 1) * L); add((i + 1) * L, r * L, (i + 1) * L, (r + 1) * L)
        }
      }
    }
    return out
  }
  function sticksSVG(kind, count, showCnt, cls, style) {
    var L = 20, gap = 22, x = 6, top = 6, body = [], H = 0
    var figs = []
    for (var n = 1; n <= count; n++) {
      var es = edges(kind, n, L)
      var w = 0, hh = 0
      es.forEach(function (e) { w = Math.max(w, e[0], e[2]); hh = Math.max(hh, e[1], e[3]) })
      figs.push({ es: es, w: w, h: hh })
      H = Math.max(H, hh)
    }
    figs.forEach(function (f, i) {
      var oy = top + (H - f.h)
      var g = ['<g class="gl-fig">']
      f.es.forEach(function (e) {
        var x1 = x + e[0], y1 = oy + e[1], x2 = x + e[2], y2 = oy + e[3]
        var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy), sh = 2.2 / len
        g.push('<line x1="' + f2(x1 + dx * sh) + '" y1="' + f2(y1 + dy * sh) + '" x2="' + f2(x2 - dx * sh) + '" y2="' + f2(y2 - dy * sh) + '" stroke="#000" stroke-width="2.4" stroke-linecap="round"/>')
        g.push('<circle cx="' + f2(x1 + dx * sh * 1.6) + '" cy="' + f2(y1 + dy * sh * 1.6) + '" r="2.3" fill="#000"/>')
      })
      g.push('</g>')
      body.push(g.join(''))
      var cx = x + f.w / 2
      body.push('<text x="' + f2(cx) + '" y="' + f2(top + H + 15) + '" font-size="11" text-anchor="middle" font-family="KL">第 ' + (i + 1) + ' 个</text>')
      if (showCnt) body.push('<text x="' + f2(cx) + '" y="' + f2(top + H + 28) + '" font-size="11" text-anchor="middle" font-family="KL">' + (SHAPES[kind].a + SHAPES[kind].d * i) + ' 根</text>')
      x += f.w + gap
    })
    body.push('<text x="' + f2(x - 4) + '" y="' + f2(top + H / 2 + 4) + '" font-size="14" font-family="KL">……</text>')
    var W = x + 26, HH = top + H + (showCnt ? 32 : 20)
    return '<svg class="' + (cls || 'fig-gl') + '"' + (style ? ' style="' + style + '"' : '') + ' viewBox="0 0 ' + f2(W) + ' ' + f2(HH) + '" width="' + f2(W * 1.5) + '" height="' + f2(HH * 1.5) + '">' + body.join('') + '</svg>'
  }

  function genDuo(s) {
    var d = s.difficulty || 'L1'
    var kind = d === 'L1' ? U.pick(['tri', 'sq']) : U.pick(['tri', 'sq', 'house', 'ladder'])
    var S = SHAPES[kind], show = d === 'L1'
    var form = d === 'L3' ? U.pick(['fwd', 'rev']) : 'fwd'
    var n = d === 'L1' ? R(6, 10) : d === 'L2' ? R(12, 30) : form === 'fwd' ? R(31, 100) : R(15, 60)
    var N = S.a + S.d * (n - 1)
    var fig = sticksSVG(kind, 3, show)
    var head = '用火柴棒照下图的样子摆' + S.name + '：第 1 个图 1 ' + S.unit + '，第 2 个图 2 ' + S.unit + '……'
    var sol = [{ tag: '想一想', text: (show ? '' : '数一数：') + '第 1 个 ' + S.a + ' 根，第 2 个 ' + (S.a + S.d) + ' 根，第 3 个 ' + (S.a + 2 * S.d) + ' 根，每次多 ' + S.d + ' 根（' + S.why + '）。' }]
    if (form === 'fwd') {
      if (d === 'L1') sol.push({ tag: '列一列', text: '往下写：' + upto(S.a, S.d, n).join('，') + '，第 ' + n + ' 个是 ' + N + ' 根。' })
      sol.push({ tag: '算一算', text: '第 ' + n + ' 个比第 1 个多了 ' + (n - 1) + ' 次：' + S.a + ' + ' + S.d + ' × ' + (n - 1) + ' = ' + N + '（根）' })
      sol.push({ tag: '小心陷阱', text: '不是 ' + S.d + ' × ' + n + '：第 1 个已经有 ' + S.a + ' 根，后面只多了 ' + (n - 1) + ' 次。' })
      return q({
        variant: 'duo', stem: head + '照这样摆下去，第 ' + n + ' 个图要用几根火柴？', fig: fig, answer: N, unit: '根',
        ansLabel: '答：第 ' + n + ' 个图要用', ansSuffix: '根火柴。', sol: sol, ansText: '第 ' + n + ' 个图要用 ' + N + ' 根火柴。',
        theme: kind, key: 'duo:' + kind + ':' + n + ':f:' + (show ? 1 : 0)
      })
    }
    sol.push({ tag: '倒过来想', text: N + ' 根比第 1 个的 ' + S.a + ' 根多了 ' + N + ' − ' + S.a + ' = ' + (N - S.a) + ' 根，每次多 ' + S.d + ' 根，多了 ' + (N - S.a) + ' ÷ ' + S.d + ' = ' + (n - 1) + ' 次。' })
    sol.push({ tag: '算一算', text: '多了 ' + (n - 1) + ' 次，就是第 ' + (n - 1) + ' + 1 = ' + n + ' 个图。' })
    sol.push({ tag: '验一验', text: S.a + ' + ' + S.d + ' × ' + (n - 1) + ' = ' + N + '，对。' })
    return q({
      variant: 'duo', stem: head + '照这样摆下去，用 ' + N + ' 根火柴正好摆成第几个图？', fig: fig, answer: n, unit: '个',
      ansLabel: '答：正好摆成第', ansSuffix: '个图。', sol: sol, ansText: '正好摆成第 ' + n + ' 个图。',
      theme: kind, key: 'duo:' + kind + ':' + n + ':r:0'
    })
  }

  /* ---------------- 撕纸、拼桌子、写了几个数 ---------------- */
  var TABLES = [
    { id: 'fang', txt: '一张方桌四边各坐 1 人，能坐 4 人；两张拼成一排能坐 6 人，三张拼成一排能坐 8 人。', a: 4, d: 2, why: '每多拼一张桌子，拼在一起的两条边坐不了人，只多坐 2 人' },
    { id: 'liu', txt: '一张六边形桌子六条边各坐 1 人，能坐 6 人；两张拼成一排能坐 10 人，三张拼成一排能坐 14 人。', a: 6, d: 4, why: '每多拼一张桌子，多 6 个座位，可是拼在一起的两条边坐不了人，只多坐 4 人' },
    { id: 'chang', txt: '一张长方形桌子长边各坐 3 人、短边各坐 1 人，能坐 8 人；两张短边对短边拼成一排能坐 14 人，三张能坐 20 人。', a: 8, d: 6, why: '每多拼一张桌子，多 8 个座位，可是拼在一起的两条短边坐不了人，只多坐 6 人' }
  ]
  function digits(n) { return String(n).length }
  function genCi(s) {
    var d = s.difficulty || 'L1'
    var form = U.pick(['si', 'zhuo', 'ge'])
    var sol, n, N
    if (form === 'si') {
      var m = d === 'L1' ? U.pick([3, 4]) : R(3, 6)
      var rev = d === 'L3'
      n = d === 'L1' ? R(4, 8) : d === 'L2' ? R(8, 20) : R(10, 40)
      N = 1 + (m - 1) * n
      var head = '有一张纸，第一次把它撕成 ' + m + ' 片；以后每次都拿出其中的一片，再撕成 ' + m + ' 片。'
      sol = [{ tag: '想一想', text: '每撕一次，拿走 1 片、变出 ' + m + ' 片，一共多了 ' + (m - 1) + ' 片。一开始有 1 片：1，' + (m) + '，' + (2 * m - 1) + '，' + (3 * m - 2) + '……每次多 ' + (m - 1) + '。' }]
      if (!rev) {
        if (d === 'L1') sol.push({ tag: '列一列', text: '撕 0 次到 ' + n + ' 次：' + upto(1, m - 1, n + 1).join('，') + '。' })
        sol.push({ tag: '算一算', text: '1 + ' + (m - 1) + ' × ' + n + ' = ' + N + '（片）' })
        sol.push({ tag: '小心陷阱', text: '每次不是多 ' + m + ' 片：撕的那一片没了，只多 ' + (m - 1) + ' 片。' })
        return q({ variant: 'ci', stem: head + '撕了 ' + n + ' 次以后，一共有几片？', answer: N, unit: '片', ansLabel: '答：一共有', ansSuffix: '片。', sol: sol, ansText: '一共有 ' + N + ' 片。', theme: 'si', key: 'ci:si:' + m + ':' + n + ':f' })
      }
      sol.push({ tag: '倒过来想', text: N + ' 片比一开始的 1 片多了 ' + (N - 1) + ' 片，每撕一次多 ' + (m - 1) + ' 片：' + (N - 1) + ' ÷ ' + (m - 1) + ' = ' + n + '（次）' })
      sol.push({ tag: '验一验', text: '1 + ' + (m - 1) + ' × ' + n + ' = ' + N + '，对。' })
      return q({ variant: 'ci', stem: head + '撕了几次以后，正好有 ' + N + ' 片？', answer: n, unit: '次', ansLabel: '答：撕了', ansSuffix: '次。', sol: sol, ansText: '撕了 ' + n + ' 次。', theme: 'si', key: 'ci:si:' + m + ':' + n + ':r' })
    }
    if (form === 'zhuo') {
      var T = d === 'L1' ? TABLES[0] : U.pick(TABLES)
      var rev2 = d === 'L3'
      n = d === 'L1' ? R(5, 10) : d === 'L2' ? R(10, 30) : R(15, 50)
      N = T.a + T.d * (n - 1)
      sol = [{ tag: '想一想', text: '1 张 ' + T.a + ' 人，2 张 ' + (T.a + T.d) + ' 人，3 张 ' + (T.a + 2 * T.d) + ' 人，每次多 ' + T.d + ' 人（' + T.why + '）。' }]
      if (!rev2) {
        if (d === 'L1') sol.push({ tag: '列一列', text: upto(T.a, T.d, n).join('，') + '。' })
        sol.push({ tag: '算一算', text: n + ' 张比 1 张多拼了 ' + (n - 1) + ' 张：' + T.a + ' + ' + T.d + ' × ' + (n - 1) + ' = ' + N + '（人）' })
        return q({ variant: 'ci', stem: T.txt + '照这样，' + n + ' 张桌子拼成一排能坐几人？', answer: N, unit: '人', ansLabel: '答：能坐', ansSuffix: '人。', sol: sol, ansText: '能坐 ' + N + ' 人。', theme: 'zhuo', key: 'ci:zhuo:' + T.id + ':' + n + ':f' })
      }
      sol.push({ tag: '倒过来想', text: N + ' 人比 1 张桌子的 ' + T.a + ' 人多 ' + (N - T.a) + ' 人，每多一张多 ' + T.d + ' 人：' + (N - T.a) + ' ÷ ' + T.d + ' = ' + (n - 1) + '，多拼了 ' + (n - 1) + ' 张，一共 ' + n + ' 张。' })
      sol.push({ tag: '验一验', text: T.a + ' + ' + T.d + ' × ' + (n - 1) + ' = ' + N + '，对。' })
      return q({ variant: 'ci', stem: T.txt + '照这样拼成一排，正好坐 ' + N + ' 人，要拼几张桌子？', answer: n, unit: '张', ansLabel: '答：要拼', ansSuffix: '张桌子。', sol: sol, ansText: '要拼 ' + n + ' 张桌子。', theme: 'zhuo', key: 'ci:zhuo:' + T.id + ':' + n + ':r' })
    }
    /* 写了几个数 / 几个数字 */
    var a = R(1, 9), st = R(2, 5)
    if (d === 'L1') {
      n = R(8, 15)
      var b = a + st * (n - 1)
      if (b > 60) return null
      sol = [
        { tag: '想一想', text: '从 ' + a + ' 到 ' + b + '，每写一个多 ' + st + '：多了 (' + b + ' − ' + a + ') ÷ ' + st + ' = ' + (n - 1) + ' 次。' },
        { tag: '算一算', text: '多了 ' + (n - 1) + ' 次，再加上第一个数 ' + a + '：' + (n - 1) + ' + 1 = ' + n + '（个）' },
        { tag: '小心陷阱', text: '别忘了 + 1：第一个数 ' + a + ' 也写了。' }
      ]
      return q({ variant: 'ci', stem: '把 ' + upto(a, st, 4).join('、') + '、……、' + b + ' 写在纸上（每次多 ' + st + '），一共写了几个数？', answer: n, unit: '个', ansLabel: '答：一共写了', ansSuffix: '个数。', sol: sol, ansText: '一共写了 ' + n + ' 个数。', theme: 'ge', key: 'ci:ge:' + a + ':' + st + ':' + b })
    }
    var top = d === 'L2' ? 99 : R(100, 240)
    var bb = a + st * Math.floor((top - a) / st)
    if (d === 'L2' && bb < 50) return null
    if (d === 'L3' && bb < 100) return null
    var all = []
    for (var v = a; v <= bb; v += st) all.push(v)
    if (all.filter(function (x) { return x < 10 }).length < 2) return null
    var groups = [1, 2, 3].map(function (k) { return all.filter(function (x) { return digits(x) === k }) }).filter(function (g) { return g.length })
    var dig = all.reduce(function (t, x) { return t + digits(x) }, 0)
    var names = ['一位数', '两位数', '三位数']
    sol = [{ tag: '想一想', text: '7 是 1 个数字，12 是 2 个数字' + (d === 'L3' ? '，108 是 3 个数字' : '') + '。分开数：一位数、两位数' + (d === 'L3' ? '、三位数' : '') + '各写了几个。' }]
    groups.forEach(function (g) {
      var k = digits(g[0])
      sol.push({ tag: names[k - 1], text: g.length > 1 ? g[0] + ' 到 ' + g[g.length - 1] + '：(' + g[g.length - 1] + ' − ' + g[0] + ') ÷ ' + st + ' + 1 = ' + g.length + ' 个，' + g.length + ' × ' + k + ' = ' + g.length * k + ' 个数字' : '只有 ' + g[0] + ' 一个，' + k + ' 个数字' })
    })
    sol.push({ tag: '算一算', text: groups.map(function (g) { return g.length * digits(g[0]) }).join(' + ') + ' = ' + dig + '（个）' })
    return q({ variant: 'ci', stem: '把 ' + upto(a, st, 4).join('、') + '、……、' + bb + ' 写在纸上（每次多 ' + st + '），一共写了几个数字？（比如 12 是 2 个数字）', answer: dig, unit: '个', ansLabel: '答：一共写了', ansSuffix: '个数字。', sol: sol, ansText: '一共写了 ' + dig + ' 个数字。', theme: 'dig', key: 'ci:dig:' + a + ':' + st + ':' + bb })
  }

  /* ---------------- 表格小图 ---------------- */
  /* rows：二维数组（字符串，'' 留空）；grid 画格子线；bold 第一行 / 第一列加粗 */
  function tableSVG(rows, o) {
    o = o || {}
    var cw = o.cw || 30, ch = o.ch || 20, ncol = 0
    rows.forEach(function (r) { ncol = Math.max(ncol, r.length) })
    var fw = o.firstW || cw
    var W = fw + cw * (ncol - 1) + 4, H = ch * rows.length + (o.more ? 16 : 0) + 4
    var s = []
    rows.forEach(function (r, i) {
      r.forEach(function (c, j) {
        var x = j === 0 ? 2 : 2 + fw + cw * (j - 1), w = j === 0 ? fw : cw, y = 2 + ch * i
        if (o.grid) s.push('<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + ch + '" fill="none" stroke="#000" stroke-width="1"/>')
        if (c !== '') s.push('<text x="' + f2(x + w / 2) + '" y="' + f2(y + ch * 0.7) + '" font-size="' + (o.fs || 12) + '" text-anchor="middle" font-family="KL"' + ((o.boldRow && i === 0) || (o.boldCol && j === 0) ? ' font-weight="bold"' : '') + '>' + c + '</text>')
      })
    })
    if (o.more) s.push('<text x="' + f2(W / 2) + '" y="' + f2(H - 4) + '" font-size="13" text-anchor="middle" font-family="KL">……</text>')
    return '<svg class="' + (o.cls || 'fig-gl') + '"' + (o.style ? ' style="' + o.style + '"' : '') + ' viewBox="0 0 ' + f2(W) + ' ' + f2(H) + '" width="' + f2(W * 1.5) + '" height="' + f2(H * 1.5) + '">' + s.join('') + '</svg>'
  }

  /* ---------------- ② 列个表比一比 ---------------- */
  function genBi(s) {
    var d = s.difficulty || 'L1'
    var A0, dA, B0, e, tri, show
    if (d === 'L1') { A0 = R(6, 15); dA = R(1, 3); B0 = R(0, A0 - 3); e = R(dA + 1, dA + 3); tri = false; show = 3 }
    else if (d === 'L2') { A0 = R(4, 12); dA = R(2, 4); B0 = R(0, 3); e = 1; tri = true; show = 4 }
    else { A0 = R(10, 30); dA = R(3, 6); B0 = R(0, 5); e = R(1, 3); tri = true; show = 4 }
    function Av(k) { return A0 + dA * (k - 1) }
    function Bv(k) { return tri ? B0 + (k - 1) * e + (k - 1) * (k - 2) / 2 : B0 + e * (k - 1) }
    var k = 1
    while (Bv(k) <= Av(k) && k < 40) k++
    var lo = d === 'L1' ? 4 : d === 'L2' ? 5 : 7, hi = d === 'L1' ? 9 : d === 'L2' ? 10 : 14
    if (k < lo || k > hi) return null
    if (Bv(1) >= Av(1)) return null
    var eq = 0
    for (var j = 1; j < k; j++) if (Bv(j) === Av(j)) eq = j
    var ctx = U.pick(['pian', 'cun'])
    var names = U.pickTwoNames()
    if (names[1] === '天天') names.reverse() /* 免得写成「第几天天天罐里」 */
    var rowA = ctx === 'pian' ? '白片' : names[0], rowB = ctx === 'pian' ? '黑片' : names[1]
    var head = [ctx === 'pian' ? '第几个图' : '第几天']
    var ra = [rowA], rb = [rowB]
    for (var c = 1; c <= show; c++) { head.push(String(c)); ra.push(String(Av(c))); rb.push(String(Bv(c))) }
    head.push('…'); ra.push(''); rb.push('')
    var fig = tableSVG([head, ra, rb], { grid: true, boldCol: true, firstW: 58, cw: 30, fs: 12 })
    var stem = ctx === 'pian'
      ? '用白片和黑片摆图，前 ' + show + ' 个图里白片、黑片的个数如下表。照这样摆下去，第几个图里黑片第一次比白片多？'
      : names[0] + '和' + names[1] + '每天往存钱罐里放钱，前 ' + show + ' 天罐里各有几元如下表。照这样下去，第几天' + names[1] + '罐里的钱第一次比' + names[0] + '多？'
    var incB = tri ? '每次多 ' + e + '、' + (e + 1) + '、' + (e + 2) + '……（多的越来越多）' : '每次多 ' + e
    var colsA = [], colsB = []
    for (var t = 1; t <= k; t++) { colsA.push(Av(t)); colsB.push(Bv(t)) }
    var sol = [
      { tag: '想一想', text: rowA + '每次多 ' + dA + '；' + rowB + incB + '。' + rowB + '一开始少，可是长得快，总会追上。' },
      { tag: '列表接着写', text: rowA + '：' + colsA.join('，') + '；' + rowB + '：' + colsB.join('，') + '。' },
      { tag: '比一比', text: '第 ' + (k - 1) + ' 个：' + Bv(k - 1) + (Bv(k - 1) === Av(k - 1) ? ' = ' : ' < ') + Av(k - 1) + '；第 ' + k + ' 个：' + Bv(k) + ' > ' + Av(k) + '，第一次多。' }
    ]
    if (eq) sol.splice(2, 0, { tag: '小心陷阱', text: '第 ' + eq + ' 个两样一样多（' + Av(eq) + '），一样多还不算「多」，要接着往下写。' })
    var unit = ctx === 'pian' ? '个图' : '天'
    return q({
      variant: 'bi', stem: stem, fig: fig, answer: k, unit: unit,
      ansLabel: '答：第', ansSuffix: unit + '。', workLabel: '列表', sol: sol, ansText: '第 ' + k + ' ' + unit + '。',
      theme: ctx + (tri ? 't' : 'c'), key: 'bi:' + [A0, dA, B0, e, tri ? 1 : 0, show].join(',') + ':' + ctx
    })
  }

  /* ---------------- ③ 几个一轮 ---------------- */
  var LET = 'ABCDEF'
  function snakePattern(k, style) {
    var p = []
    if (style === 'full') {
      for (var i = 0; i < k; i++) p.push(i)
      for (var j = k - 1; j >= 0; j--) p.push(j)
    } else {
      for (var a = 1; a < k; a++) p.push(a)
      for (var b = k - 2; b >= 0; b--) p.push(b)
    }
    return p
  }
  function snakeRows(k, style, a0, st, nrow) {
    var pat = snakePattern(k, style), per = pat.length / 2, rows = []
    for (var idx = 0; idx < per * nrow; idx++) {
      var r = Math.floor(idx / per)
      if (!rows[r]) { rows[r] = []; for (var c = 0; c < k; c++) rows[r].push('') }
      rows[r][pat[idx % pat.length]] = String(a0 + st * idx)
    }
    return rows
  }
  function genLun(s) {
    var d = s.difficulty || 'L1'
    var form = d === 'L3' ? U.pick(['snake', 'snake', 'zu3']) : 'snake'
    var sol
    if (form === 'zu3') {
      var T = R(60, 999), N = R(30, 400)
      var g = Math.ceil(N / 3), r = N - 3 * (g - 1)
      var top = T - 2 * (g - 1)
      if (top - 1 < 2) return null
      var val = r === 1 ? 1 : r === 2 ? top : top - 1
      var seq = [1, T]
      while (seq.length < 8) seq.push(Math.abs(seq[seq.length - 1] - seq[seq.length - 2]))
      sol = [
        { tag: '想一想', text: '照规则往下写：' + seq.join('，') + '，……三个一组：(1，' + T + '，' + (T - 1) + ')，(1，' + (T - 2) + '，' + (T - 3) + ')……每组第一个都是 1，第二个每组少 2，第三个比第二个少 1。' },
        { tag: '几个一轮', text: N + ' ÷ 3 = ' + Math.floor(N / 3) + (N % 3 ? ' 余 ' + (N % 3) + '，第 ' + N + ' 个数是第 ' + g + ' 组的第 ' + r + ' 个。' : '，正好 ' + g + ' 组，第 ' + N + ' 个数是第 ' + g + ' 组的最后一个。') },
        { tag: '算一算', text: r === 1 ? '每组第一个都是 1。' : '第 ' + g + ' 组第二个：比第 1 组的 ' + T + ' 少了 ' + (g - 1) + ' 个 2，' + T + ' − 2 × ' + (g - 1) + ' = ' + top + (r === 3 ? '；第三个再少 1，是 ' + val : '') + '。' }
      ]
      return q({
        variant: 'lun', stem: '有一列数：' + seq.slice(0, 6).join('，') + '，……从第三个数起，每个数都是它前面两个数里大数减小数的差。第 ' + N + ' 个数是几？',
        answer: val, ansLabel: '答：第 ' + N + ' 个数是', ansSuffix: '。', workLabel: '分组', sol: sol, ansText: '第 ' + N + ' 个数是 ' + val + '。',
        theme: 'zu3', key: 'lun:zu3:' + T + ':' + N
      })
    }
    var k = U.pick([4, 5]), style, a0, st
    if (d === 'L1') { style = 'full'; a0 = 1; st = 1 }
    else if (d === 'L2') { style = U.pick(['full', 'skip']); a0 = 1; st = U.pick([1, 1, 2]) }
    else { style = U.pick(['skip', 'skip', 'full']); var tp = U.pick(['even', 'odd']); a0 = tp === 'even' ? 2 : 1; st = 2 }
    if (st === 2 && d === 'L2') a0 = 2
    var pat = snakePattern(k, style), P = pat.length
    var maxV = d === 'L1' ? 99 : d === 'L2' ? 400 : 3000
    var minV = d === 'L1' ? 25 : d === 'L2' ? 100 : 500
    var V = R(minV, maxV)
    if ((V - a0) % st !== 0) return null
    var idx = (V - a0) / st, m = idx + 1
    var col = LET[pat[idx % P]]
    var rows = snakeRows(k, style, a0, st, 4)
    var fig = tableSVG([LET.slice(0, k).split('')].concat(rows), { boldRow: true, cw: 34, ch: 24, more: true, fs: 16 })
    var desc = st === 1 ? '从 1 开始的数 1，2，3，4，……' : a0 === 2 ? '双数 2，4，6，8，……' : '单数 1，3，5，7，……'
    var seqTxt = pat.map(function (c) { return LET[c] }).join(' ')
    sol = [{ tag: '想一想', text: '顺着数的顺序看它在哪一列：' + seqTxt + '，然后又是 ' + pat.slice(0, 3).map(function (c) { return LET[c] }).join(' ') + '……' + P + ' 个一轮。' }]
    if (st === 2) sol.push({ tag: '第几个', text: a0 === 2 ? V + ' 是第 ' + V + ' ÷ 2 = ' + m + ' 个双数。' : V + ' 是第 (' + V + ' + 1) ÷ 2 = ' + m + ' 个单数。' })
    else sol.push({ tag: '第几个', text: V + ' 就是第 ' + m + ' 个数。' })
    var rem = m % P
    sol.push({ tag: '几个一轮', text: m + ' ÷ ' + P + ' = ' + Math.floor(m / P) + (rem ? ' 余 ' + rem + '，是一轮里的第 ' + rem + ' 个：' + col + ' 列。' : '，正好 ' + (m / P) + ' 轮，是一轮里的最后一个：' + col + ' 列。') })
    sol.push({ tag: '小心陷阱', text: style === 'full' ? '拐弯的地方同一列连着出现两次（' + LET[k - 1] + ' ' + LET[k - 1] + '、' + 'A A），一轮是 ' + P + ' 个，不是 ' + k + ' 个。' : '每行只有 ' + (k - 1) + ' 个数，拐弯时 ' + LET[k - 1] + ' 列和 A 列只出现一次，一轮是 ' + P + ' 个。' })
    return q({
      variant: 'lun', stem: '把' + desc + '按下表的样子排成 ' + k + ' 列，照这样排下去，' + V + ' 在哪一列？', fig: fig,
      answer: col, ansLabel: '答：' + V + ' 在', ansSuffix: '列。', workLabel: '几个一轮', sol: sol, ansText: V + ' 在 ' + col + ' 列。',
      theme: 'snake' + style, key: 'lun:' + style + ':' + k + ':' + a0 + ':' + st + ':' + V
    })
  }

  /* ---------------- ④ 数阵 ---------------- */
  function pyrSVG(n, girls, style, cls) {
    var sp = 13, rr = 4.6, W = sp * (2 * n - 1) + 8, H = sp * n + 6, s = [], cnt = 0
    for (var r = 0; r < n; r++) {
      for (var j = 0; j < 2 * r + 1; j++) {
        cnt++
        var x = 4 + sp * (n - 1 - r + j) + sp / 2, y = 4 + sp * r + sp / 2
        var isG = girls.indexOf(cnt) >= 0
        s.push('<circle cx="' + f2(x) + '" cy="' + f2(y) + '" r="' + rr + '" fill="' + (isG ? '#000' : 'none') + '" stroke="#000" stroke-width="1.4"/>')
      }
    }
    return '<svg class="' + (cls || 'fig-gl') + '"' + (style ? ' style="' + style + '"' : '') + ' viewBox="0 0 ' + f2(W) + ' ' + f2(H) + '" width="' + f2(W * 1.5) + '" height="' + f2(H * 1.5) + '">' + s.join('') + '</svg>'
  }
  function xieVal(r, c) {
    var D = r + c - 1, before = D * (D - 1) / 2
    return before + (D % 2 === 0 ? r : c)
  }
  function xieRows(nd) {
    var rows = []
    for (var r = 1; r <= nd; r++) {
      var row = []
      for (var c = 1; c <= nd + 1 - r; c++) row.push(String(xieVal(r, c)))
      rows.push(row)
    }
    return rows
  }
  function comb(n, k) { var v = 1; for (var i = 1; i <= k; i++) v = v * (n - k + i) / i; return v }
  function yhSVG(nrow, cls, style) {
    var w = 30, ch = 24, W = w * nrow + 10, H = ch * nrow + 20, s = []
    for (var r = 0; r < nrow; r++) for (var k = 0; k <= r; k++) {
      var x = W / 2 + (k - r / 2) * w
      s.push('<text x="' + f2(x) + '" y="' + f2(18 + ch * r) + '" font-size="16" text-anchor="middle" font-family="KL">' + comb(r, k) + '</text>')
    }
    s.push('<text x="' + f2(W / 2) + '" y="' + f2(H - 3) + '" font-size="13" text-anchor="middle" font-family="KL">……</text>')
    return '<svg class="' + (cls || 'fig-gl') + '"' + (style ? ' style="' + style + '"' : '') + ' viewBox="0 0 ' + W + ' ' + H + '" width="' + W * 1.5 + '" height="' + H * 1.5 + '">' + s.join('') + '</svg>'
  }
  function genZhen(s) {
    var d = s.difficulty || 'L1'
    var form = d === 'L1' ? 'pyr' : d === 'L2' ? U.pick(['pyrT', 'xie']) : U.pick(['pyrR', 'xie', 'yh'])
    var sol, n
    if (form === 'pyr') {
      n = R(5, 7)
      var g = U.rand() < 0.5 ? 0 : R(1, 2)
      var girls = []
      while (girls.length < g) { var x = R(2, n * n); if (girls.indexOf(x) < 0) girls.push(x) }
      var ans = n * n - g
      sol = [
        { tag: '想一想', text: '每排 1，3，5，……一共 ' + n + ' 排，一个一个数容易数乱。' },
        { tag: '搬一搬', text: '把金字塔右边那一半（每排中间往右的人）搬到左边空着的地方，正好补成一个正方形：每行 ' + n + ' 人，' + n + ' 行。' },
        { tag: '算一算', text: n + ' × ' + n + ' = ' + n * n + '（人）' + (g ? '，其中 ' + g + ' 个女孩（涂黑的），男孩有 ' + n * n + ' − ' + g + ' = ' + ans + '（个）' : '') }
      ]
      return q({
        variant: 'zhen', stem: '小朋友排队：第一排 1 人，以后每排比前一排多 2 人，一共 ' + n + ' 排（如图' + (g ? '，涂黑的是女孩，其余是男孩' : '') + '）。' + (g ? '一共有几个男孩？' : '一共有几个小朋友？'),
        fig: pyrSVG(n, girls), answer: ans, unit: '个', ansLabel: g ? '答：一共有' : '答：一共有', ansSuffix: g ? '个男孩。' : '个小朋友。', workLabel: '搬一搬',
        sol: sol, ansText: '一共有 ' + ans + (g ? ' 个男孩。' : ' 个小朋友。'), theme: 'pyr', key: 'zhen:pyr:' + n + ':' + girls.sort(function (a, b) { return a - b }).join('.')
      })
    }
    if (form === 'pyrT' || form === 'pyrR') {
      n = form === 'pyrT' ? R(7, 15) : R(10, 20)
      var M = 2 * n - 1
      sol = [{ tag: '想一想', text: '每排 1，3，5，7，……把金字塔右边一半搬到左边，正好补成正方形：一共几排，正方形就每行几人、有几行。' }]
      if (form === 'pyrT') {
        sol.push({ tag: '数一数', text: '最下面一排 ' + M + ' 人，第几排就有「第几 × 2 − 1」人：(' + M + ' + 1) ÷ 2 = ' + n + '，一共 ' + n + ' 排。' })
        sol.push({ tag: '算一算', text: n + ' × ' + n + ' = ' + n * n + '（人）' })
        return q({ variant: 'zhen', stem: '同学们排成金字塔队：第一排 1 人，以后每排比前一排多 2 人，最下面一排有 ' + M + ' 人。一共有几人？', answer: n * n, unit: '人', ansLabel: '答：一共有', ansSuffix: '人。', workLabel: '搬一搬', sol: sol, ansText: '一共有 ' + n * n + ' 人。', theme: 'pyr', key: 'zhen:pyrT:' + n })
      }
      sol.push({ tag: '倒过来想', text: '补成正方形一共 ' + n * n + ' 人，' + n + ' × ' + n + ' = ' + n * n + '，所以一共 ' + n + ' 排。' })
      sol.push({ tag: '算一算', text: '第 ' + n + ' 排：' + n + ' × 2 − 1 = ' + M + '（人）' })
      return q({ variant: 'zhen', stem: '同学们排成金字塔队：第一排 1 人，以后每排比前一排多 2 人，一共 ' + n * n + ' 人正好排完。最下面一排有几人？', answer: M, unit: '人', ansLabel: '答：最下面一排有', ansSuffix: '人。', workLabel: '搬一搬', sol: sol, ansText: '最下面一排有 ' + M + ' 人。', theme: 'pyr', key: 'zhen:pyrR:' + n })
    }
    if (form === 'xie') {
      var maxD = d === 'L2' ? 8 : 16, minD = d === 'L2' ? 6 : 9
      var D = R(minD, maxD), r = R(1, D), c = D + 1 - r
      var v = xieVal(r, c), before = D * (D - 1) / 2
      var fig = tableSVG(xieRows(5).map(function (row) { return row.concat(['…']) }), { cw: 32, ch: 24, more: true, fs: 16 })
      sol = [
        { tag: '想一想', text: '顺着斜线看：1 | 2，3 | 4，5，6 | 7，8，9，10……第几条斜线就有几个数，一条往下写、下一条往上写，来回拐弯。' },
        { tag: '第几条', text: '第 ' + r + ' 行第 ' + c + ' 个在第 ' + r + ' + ' + c + ' − 1 = ' + D + ' 条斜线上。' }
      ]
      if (d === 'L2') sol.push({ tag: '接着写', text: '前 ' + (D - 1) + ' 条斜线一共 ' + before + ' 个数，第 ' + D + ' 条从 ' + (before + 1) + ' 写到 ' + (before + D) + '。' })
      else sol.push({ tag: '前面几个', text: '前 ' + (D - 1) + ' 条斜线一共 1 + 2 + … + ' + (D - 1) + ' = ' + before + ' 个数（首尾配对算），第 ' + D + ' 条从 ' + (before + 1) + ' 开始。' })
      sol.push({ tag: '算一算', text: D % 2 === 0
        ? '第 ' + D + ' 条是双数条，从第 1 行往左下写，第 ' + r + ' 行是这条上的第 ' + r + ' 个：' + before + ' + ' + r + ' = ' + v
        : '第 ' + D + ' 条是单数条，从第 1 列（最下面）往右上写，第 ' + c + ' 列是这条上的第 ' + c + ' 个：' + before + ' + ' + c + ' = ' + v })
      return q({ variant: 'zhen', stem: '把从 1 开始的数按下面的样子斜着排，第 ' + r + ' 行第 ' + c + ' 个数是几？', fig: fig, answer: v, ansLabel: '答：第 ' + r + ' 行第 ' + c + ' 个数是', ansSuffix: '。', workLabel: '找斜线', sol: sol, ansText: '第 ' + r + ' 行第 ' + c + ' 个数是 ' + v + '。', theme: 'xie', key: 'zhen:xie:' + r + ':' + c })
    }
    /* 杨辉三角 */
    n = R(6, 9)
    var k = R(2, n - 1)
    var val = comb(n - 1, k - 1)
    var rowsTxt = []
    for (var rr = 6; rr <= n; rr++) {
      var line = []
      for (var kk = 0; kk < rr; kk++) line.push(comb(rr - 1, kk))
      rowsTxt.push('第 ' + rr + ' 行：' + line.join(' '))
    }
    sol = [
      { tag: '想一想', text: '每行两头是 1，中间的数是它肩上（上一行左右挨着）两个数的和，比如第 5 行的 6 = 3 + 3。' },
      { tag: '接着写', text: rowsTxt.join('；') + '。' },
      { tag: '数一数', text: '第 ' + n + ' 行从左数第 ' + k + ' 个是 ' + val + '。' }
    ]
    return q({ variant: 'zhen', stem: '用数摆成下面的三角形：每行两头都是 1，中间每个数都等于它肩上两个数的和。第 ' + n + ' 行从左数第 ' + k + ' 个数是几？', fig: yhSVG(5), answer: val, ansLabel: '答：是', ansSuffix: '。', workLabel: '接着写', sol: sol, ansText: '第 ' + n + ' 行从左数第 ' + k + ' 个数是 ' + val + '。', theme: 'yh', key: 'zhen:yh:' + n + ':' + k })
  }

  function retry(f) {
    return function (s) {
      for (var i = 0; i < 80; i++) { var x = f(s); if (x) return x }
      return null
    }
  }

  var FIG = 'height:22mm;width:auto;max-width:100%'

  var TOPIC = {
    id: 'guilvjj',
    no: '18',
    stage: 'L1',
    name: '找规律（进阶）',
    lesson: {
      v2: true,
      type: 'method',
      think: { q: '用火柴棒摆一排连在一起的正方形：1 个正方形 4 根，2 个 7 根，3 个 10 根……正好用完 100 根火柴，摆了几个正方形？', a: '33 个。每多一个正方形多 3 根：100 − 4 = 96，96 ÷ 3 = 32，比 1 个多了 32 个，一共 33 个。验一验：4 + 3 × 32 = 100。' },
      title: '找规律（进阶）· 方法讲解',
      goal: '数很大、一个一个写不过来时也能找到答案：每次多一样多就用「第一个 + 每次多的 × 次数」，两样东西列表比，几个一轮看余数，数阵搬一搬、顺着斜线接着写。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '「数列找规律」「图形找规律」那两课学过：看每次加几、几个一组、第 N 个看余数。这一课问得更远。',
            '火柴摆三角形：1 个三角形 3 根，2 个 5 根，3 个 7 根。第 10 个要几根？一根一根往下写能写出来，第 100 个呢？'
          ],
          figHTML: sticksSVG('tri', 3, true, 'fig-gl', FIG)
        },
        {
          kind: 'move',
          name: '每次多一样多',
          tip: '先数前几个，看每次多几。第一个已经有了，后面每个都多一样多。',
          steps: [
            '数出第 1 个有几，再看每次多几（多一个三角形只添 2 根，因为和前一个共用一根）。',
            '第 n 个比第 1 个多了 (n − 1) 次：第 n 个 = 第 1 个 + 每次多的 × (n − 1)。',
            '倒过来问「第几个」「有几个数」：先算多了几次，再 + 1。'
          ],
          pitfall: '第 10 个三角形图是 3 + 2 × 9 = 21 根，不是 2 × 10。撕纸每次只多 (片数 − 1) 片，撕掉的那片没了。',
          figHTML: tableSVG([['第几个', '1', '2', '3', '…', '10'], ['几根', '3', '5', '7', '…', '21']], { grid: true, boldCol: true, firstW: 50, cw: 26, style: FIG }),
          variants: ['duo', 'ci']
        },
        {
          kind: 'move',
          name: '列个表比一比',
          tip: '两样东西各有各的规律，问「第几个第一次比它多」：列个表，两行一起接着往下写。',
          steps: [
            '分别找两行的规律：一行每次多一样多，另一行多的越来越多（多 1、多 2、多 3……）。',
            '两行一起往下写，每写一格比一比。',
            '第一次「多」的那一格就是答案。'
          ],
          pitfall: '一样多不算多：两行相等的那一格还要接着往下写。',
          figHTML: tableSVG([['第几个', '1', '2', '3', '4', '5', '6', '7'], ['白片', '6', '9', '12', '15', '18', '21', '24'], ['黑片', '0', '1', '3', '6', '10', '15', '21']], { grid: true, boldCol: true, firstW: 50, cw: 24, style: FIG }),
          variants: ['bi']
        },
        {
          kind: 'move',
          name: '几个一轮',
          tip: '数排成来回拐弯的表、或者三个一组反复出现：先找一轮有几个，再用第几个除以一轮的个数，看余数。',
          steps: [
            '顺着数的顺序写出列名（B C D E D C B A），看几个一轮。',
            '数是双数、单数时，先换成「第几个」：2000 是第 1000 个双数。',
            '第几个 ÷ 一轮几个，余几就是一轮里的第几个；没有余数是一轮最后一个。'
          ],
          pitfall: '拐弯的地方要数清：每行 4 个、来回一趟一轮是 8 个，不是 4 个。',
          figHTML: tableSVG([['A', 'B', 'C', 'D', 'E'], ['', '2', '4', '6', '8'], ['16', '14', '12', '10', ''], ['', '18', '20', '22', '24']], { boldRow: true, cw: 24, ch: 18, more: true, style: FIG }),
          variants: ['lun']
        },
        {
          kind: 'move',
          name: '数阵：搬一搬、接着写',
          tip: '数排成三角形、斜线：金字塔搬成正方形；斜着排的表找第几条斜线；杨辉三角肩上两个数相加，接着往下写。',
          steps: [
            '金字塔队每排 1、3、5……：右边一半搬到左边补成正方形，几排就是几 × 几。',
            '斜着排的数：第 r 行第 c 个在第 r + c − 1 条斜线上，前面的斜线有 1 + 2 + 3 + … 个数，再看这条是往下写还是往上写。',
            '杨辉三角：每个数等于肩上两个数的和，一行一行接着写。'
          ],
          pitfall: '斜线来回拐：双数条从上往下写，单数条从下往上写，别弄反。',
          figHTML: pyrSVG(4, [], FIG),
          variants: ['zhen']
        },
        {
          kind: 'pick',
          rows: [
            ['第几个图用几根、撕几次、拼几张、写了几个数', '每次多一样多', ['duo', 'ci']],
            ['两样东西，问第几个第一次比它多', '列个表比一比', ['bi']],
            ['来回拐弯的表、反复出现的一组数，问在哪一列 / 第几个', '几个一轮', ['lun']],
            ['排成金字塔、斜线、三角形的数', '数阵：搬一搬、接着写', ['zhen']]
          ]
        },
        { kind: 'chant', chant: '先数每次多几个，第一个加上多几次；两样东西列表比，一样多了还不算；来回拐弯看一轮，余几就是第几个；金字塔搬成正方形，斜线三角接着写。' }
      ]
    },
    variants: [
      { id: 'duo', setting: 'vGlDuo', label: '第几个图用几根', idea: '数出第 1 个有几根、每次多几根，第 n 个 = 第 1 个 + 每次多的 × (n − 1)；倒过来问第几个，先算多了几次再 + 1。', gen: retry(genDuo) },
      { id: 'ci', setting: 'vGlCi', label: '撕纸、拼桌子、写几个数', idea: '撕纸每次多（片数 − 1）片，拼桌子每次多坐几人，写了几个数是（最后 − 第一个）÷ 每次多的 + 1，数字个数分一位数、两位数分开数。', gen: retry(genCi) },
      { id: 'bi', setting: 'vGlBi', label: '列个表比一比', idea: '两行各找规律，列表接着往下写，第一次「多」的那一格就是答案，一样多不算多。', gen: retry(genBi) },
      { id: 'lun', setting: 'vGlLun', label: '几个一轮', idea: '顺着数的顺序写出列名找一轮几个（拐弯处别数错），第几个 ÷ 一轮几个看余数；三个一组的数列看是第几组第几个。', gen: retry(genLun) },
      { id: 'zhen', setting: 'vGlZhen', label: '数阵', idea: '金字塔搬成正方形（几排就是几 × 几），斜着排的表找第 r + c − 1 条斜线，杨辉三角肩上两数相加接着写。', gen: retry(genZhen) }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '找规律（进阶）练习'
    }
  }

  TOPIC._test = { edges: edges, sticksSVG: sticksSVG, tableSVG: tableSVG, pyrSVG: pyrSVG, yhSVG: yhSVG, SHAPES: SHAPES, snakeRows: snakeRows, xieRows: xieRows }
  root.SumSum.aoshu.topics.guilvjj = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
