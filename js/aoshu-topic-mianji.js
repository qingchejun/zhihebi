/**
 * 知识点「认识面积」（三年级上 27，对照学而思 5 级第 9 讲、第 19 讲练 12；拆题笔记 docs/l3/三上-27-认识面积.md）。
 * concept：数格子（shu）；长 × 宽、边长 × 边长（suan）；周长一样比面积（bi）；单位换算（huan）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkMianji。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var ID = 'mianji'
  var C2 = '平方厘米', D2 = '平方分米', M2 = '平方米'
  function mk(v, th, o) { o.theme = th; o.key = th + ':' + o.key; return U.makeQ(ID, v, o) }

  /* 格子图：W × H 格，polys 是一块块涂灰的多边形（格点坐标） */
  function grid(W, H, polys, cls) {
    var c = 18, s = '', i
    polys.forEach(function (p) { s += '<polygon points="' + p.map(function (q) { return (q[0] * c + 2) + ',' + (q[1] * c + 2) }).join(' ') + '" fill="#bbb"/>' })
    for (i = 0; i <= W; i++) s += '<line x1="' + (i * c + 2) + '" y1="2" x2="' + (i * c + 2) + '" y2="' + (H * c + 2) + '" stroke="#888" stroke-width="0.7"/>'
    for (i = 0; i <= H; i++) s += '<line x1="2" y1="' + (i * c + 2) + '" x2="' + (W * c + 2) + '" y2="' + (i * c + 2) + '" stroke="#888" stroke-width="0.7"/>'
    return U.svgBox(W * c + 4, H * c + 4, cls || 'fig-e2', 1.5, s)
  }
  function sq(x, y) { return [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]] }
  var TAIL = '每个小方格的面积是 1 平方厘米，涂灰部分的面积是多少平方厘米？'
  function genShu(s) {
    var L = s.difficulty, W = 8, H = 5, i, on = {}, list = [], P = []
    if (L === 'L3' && U.rand() < 0.4) { /* 直角三角形，补成长方形 */
      var a = R(3, 8), b = R(2, 5); if (a * b % 2) return null
      var k = R(0, 3), pt = [[[0, 0], [0, b], [a, b]], [[a, 0], [0, b], [a, b]], [[0, 0], [a, 0], [0, b]], [[0, 0], [a, 0], [a, b]]][k]
      return mk('shu', 'jiao', { stem: '每个小方格的面积是 1 平方厘米，涂灰的三角形面积是多少平方厘米？', fig: grid(W, H, [pt]), ans: a * b / 2, label: '面积是', suffix: C2 + '。', work: '算一算', sol: [['补成长方形', '再拼一个一样的三角形，正好是长 ' + Math.max(a, b) + ' 格、宽 ' + Math.min(a, b) + ' 格的长方形：' + Math.max(a, b) + ' × ' + Math.min(a, b) + ' = ' + a * b + '（格）。'], ['取一半', a * b + ' ÷ 2 = ' + a * b / 2 + '（格），就是 ' + a * b / 2 + ' ' + C2 + '。']], key: [a, b, k].join() })
    }
    var n = L === 'L1' ? R(6, 12) : L === 'L2' ? R(6, 12) : R(9, 17), h = L === 'L1' ? 0 : L === 'L2' ? U.pick([2, 4]) : U.pick([4, 6])
    function add(x, y) { on[x + ',' + y] = 1; list.push([x, y]) }
    add(R(2, 5), R(1, 3))
    for (i = 0; i < 300 && list.length < n; i++) {
      var q = U.pick(list), d = U.pick([[1, 0], [-1, 0], [0, 1], [0, -1]]), x = q[0] + d[0], y = q[1] + d[1]
      if (x < 0 || y < 0 || x >= W || y >= H || on[x + ',' + y]) continue
      add(x, y)
    }
    if (list.length < n) return null
    P = list.map(function (q) { return sq(q[0], q[1]) })
    var used = {}, m = 0
    for (i = 0; i < 300 && m < h; i++) {
      q = U.pick(list); d = U.pick([[1, 0], [-1, 0], [0, 1], [0, -1]]); x = q[0] + d[0]; y = q[1] + d[1]
      var key = x + ',' + y
      if (x < 0 || y < 0 || x >= W || y >= H || on[key] || used[key]) continue
      var c = sq(x, y), cut = R(0, 1) /* 挨着的那条边一定留下 */
      var e = d[0] === 1 ? [c[0], c[3]] : d[0] === -1 ? [c[1], c[2]] : d[1] === 1 ? [c[0], c[1]] : [c[3], c[2]]
      var o = d[0] === 1 ? [c[1], c[2]] : d[0] === -1 ? [c[0], c[3]] : d[1] === 1 ? [c[3], c[2]] : [c[0], c[1]]
      P.push([e[0], e[1], o[cut]]); used[key] = 1; m++
    }
    if (m < h) return null
    var T = n + h / 2
    return mk('shu', h ? 'ban' : 'zheng', { stem: TAIL, fig: grid(W, H, P), ans: T, label: '面积是', suffix: C2 + '。', work: '数一数', sol: [['数整格', '整格有 ' + n + ' 个。']].concat(h ? [['半格拼一拼', '半格有 ' + h + ' 个，两个半格拼成 1 格，是 ' + h + ' ÷ 2 = ' + h / 2 + '（格）。'], ['合起来', n + ' + ' + h / 2 + ' = ' + T + '（格），就是 ' + T + ' ' + C2 + '。']] : [['看有几个', '一格是 1 ' + C2 + '，' + n + ' 格就是 ' + n + ' ' + C2 + '。']]), key: [n, h, list.map(function (q) { return q[0] * 5 + q[1] }).sort(function (a, b) { return a - b }).join('.')].join() })
  }

  var WU = [['照片', '厘米', 9, 20, '贴一圈花边，花边长', '配一块一样大的玻璃，玻璃的面积是'], ['桌面', '分米', 6, 15, '贴一圈胶条，胶条长', '铺一块一样大的桌布，桌布的面积是'], ['菜地', '米', 8, 30, '围一圈篱笆，篱笆长', '全部种上白菜，种白菜的面积是'], ['教室地面', '米', 6, 12, '在四周贴一圈墙线，墙线长', '全部铺上地砖，铺地砖的面积是']]
  function genSuan(s) {
    var L = s.difficulty, w = U.pick(WU), u = w[1], a = R(w[2], w[3]), b = R(Math.max(3, Math.ceil(a / 2)), a - 1), f = U.pick(L === 'L1' ? ['mian', 'mian', 'wei', 'fang'] : L === 'L2' ? ['qiu', 'qiu', 'mian', 'wei', 'fangzhou'] : ['fangzhou', 'zhou', 'zhou', 'bei', 'qiuzhou'])
    var tw = '一块长方形的' + w[0] + '，长 ' + a + ' ' + u + '、宽 ' + b + ' ' + u + '。'.replace('一块', ''), A = a * b, xs = a + ' × ' + b + ' = ' + A
    tw = (w[0] === '照片' ? '一张' : w[0] === '桌面' ? '一张' : w[0] === '菜地' ? '一块' : '一间') + (w[0] === '教室地面' ? '教室的地面是长方形' : '长方形的' + w[0]) + '，长 ' + a + ' ' + u + '、宽 ' + b + ' ' + u + '。'
    if (f === 'mian') return mk('suan', f, { stem: tw + w[5] + '多少？', ans: A, label: '面积是', suffix: '平方' + u + '。', sol: [['想一想', '要盖满整个面，求的是面积。'], ['长 × 宽', xs + '（平方' + u + '）。']], key: [w[0], a, b].join() })
    if (f === 'wei') return mk('suan', f, { stem: tw + w[4] + '多少？', ans: 2 * (a + b), label: '长', suffix: u + '。', sol: [['想一想', '围一圈，求的是周长，不是面积。'], ['一圈有多长', a + ' × 2 + ' + b + ' × 2 = ' + 2 * (a + b) + '（' + u + '）。']], key: [w[0], a, b].join() })
    if (f === 'fang') { a = R(3, 15); return mk('suan', f, { stem: '一个正方形的边长是 ' + a + ' 厘米，它的面积是多少平方厘米？', ans: a * a, label: '面积是', suffix: C2 + '。', sol: [['边长 × 边长', a + ' × ' + a + ' = ' + a * a + '（' + C2 + '）。'], ['小心陷阱', a + ' × 4 是周长，不是面积。']], key: String(a) }) }
    if (f === 'fangzhou') { a = R(3, 25); return mk('suan', f, { stem: '一个正方形的周长是 ' + 4 * a + ' 厘米，它的面积是多少平方厘米？', ans: a * a, label: '面积是', suffix: C2 + '。', sol: [['先求边长', 4 * a + ' ÷ 4 = ' + a + '（厘米）。'], ['边长 × 边长', a + ' × ' + a + ' = ' + a * a + '（' + C2 + '）。']], key: String(a) }) }
    if (f === 'qiu') { b = R(3, 9); a = R(b + 1, 30); var q = R(0, 1); return mk('suan', f, { stem: '一个长方形的面积是 ' + a * b + ' 平方厘米，' + (q && a < 10 ? '长是 ' + a + ' 厘米，宽' : '宽是 ' + b + ' 厘米，长') + '是多少厘米？', ans: q && a < 10 ? b : a, label: q && a < 10 ? '宽是' : '长是', suffix: '厘米。', sol: [['倒着想', '长 × 宽 = 面积，知道面积和一条边，用除法求另一条边。'], ['算一算', a * b + ' ÷ ' + (q && a < 10 ? a + ' = ' + b : b + ' = ' + a) + '（厘米）。']], key: [a, b, q].join() }) }
    if (f === 'zhou') return mk('suan', f, { stem: '一个长方形的周长是 ' + 2 * (a + b) + ' 厘米，长是 ' + a + ' 厘米，它的面积是多少平方厘米？', ans: A, label: '面积是', suffix: C2 + '。', sol: [['先求长加宽', 2 * (a + b) + ' ÷ 2 = ' + (a + b) + '（厘米）。'], ['求宽', (a + b) + ' − ' + a + ' = ' + b + '（厘米）。'], ['长 × 宽', xs + '（' + C2 + '）。']], key: [a, b].join() })
    if (f === 'qiuzhou') { b = R(3, 9); a = R(b + 1, 40); return mk('suan', f, { stem: '一个长方形的面积是 ' + a * b + ' 平方厘米，宽是 ' + b + ' 厘米，它的周长是多少厘米？', ans: 2 * (a + b), label: '周长是', suffix: '厘米。', sol: [['先求长', a * b + ' ÷ ' + b + ' = ' + a + '（厘米）。'], ['求周长', a + ' × 2 + ' + b + ' × 2 = ' + 2 * (a + b) + '（厘米）。']], key: [a, b].join() }) }
    var k = R(2, 5); b = R(3, 12)
    return mk('suan', 'bei', { stem: '一个长方形的长是宽的 ' + k + ' 倍，周长是 ' + 2 * (k + 1) * b + ' 厘米，它的面积是多少平方厘米？', ans: k * b * b, label: '面积是', suffix: C2 + '。', sol: [['先求长加宽', 2 * (k + 1) * b + ' ÷ 2 = ' + (k + 1) * b + '（厘米）。'], ['求宽和长', '宽是 1 份，长是 ' + k + ' 份：宽 ' + (k + 1) * b + ' ÷ ' + (k + 1) + ' = ' + b + '（厘米），长 ' + b + ' × ' + k + ' = ' + k * b + '（厘米）。'], ['长 × 宽', k * b + ' × ' + b + ' = ' + k * b * b + '（' + C2 + '）。']], key: [k, b].join() })
  }

  function genBi(s) {
    var L = s.difficulty, h = L === 'L1' ? R(5, 14) : L === 'L2' ? R(6, 24) : R(11, 40), P = 2 * h, f = U.pick(L === 'L1' ? ['wei', 'wei', 'cha'] : L === 'L2' ? ['da', 'da', 'cha'] : ['da', 'duan', 'qiang', 'qiang']), a, b
    var tie = '用一根 ' + P + ' 厘米长的铁丝，'
    if (f === 'wei') { b = R(1, Math.floor((h - 1) / 2)); a = h - b; return mk('bi', f, { stem: tie + '正好围成一个宽 ' + b + ' 厘米的长方形，面积是多少平方厘米？', ans: a * b, label: '面积是', suffix: C2 + '。', sol: [['长加宽', '铁丝长就是周长：' + P + ' ÷ 2 = ' + h + '（厘米）。'], ['求长', h + ' − ' + b + ' = ' + a + '（厘米）。'], ['长 × 宽', a + ' × ' + b + ' = ' + a * b + '（' + C2 + '）。']], key: [h, b].join() }) }
    if (f === 'cha') {
      var b1 = R(1, Math.floor(h / 2) - 1), b2 = R(b1 + 1, Math.floor(h / 2)), a1 = h - b1, a2 = h - b2
      if (b1 < 1 || a1 * b1 >= a2 * b2) return null
      return mk('bi', f, { stem: '两根一样长的铁丝，都是 ' + P + ' 厘米。一根围成宽 ' + b1 + ' 厘米的长方形，另一根围成' + (a2 === b2 ? '正方形' : '宽 ' + b2 + ' 厘米的长方形') + '。两个图形的面积差多少平方厘米？', ans: a2 * b2 - a1 * b1, label: '差', suffix: C2 + '。', sol: [['第一个', '长 ' + h + ' − ' + b1 + ' = ' + a1 + '（厘米），面积 ' + a1 + ' × ' + b1 + ' = ' + a1 * b1 + '（' + C2 + '）。'], ['第二个', (a2 === b2 ? '边长 ' + P + ' ÷ 4 = ' + a2 : '长 ' + h + ' − ' + b2 + ' = ' + a2) + '（厘米），面积 ' + a2 + ' × ' + b2 + ' = ' + a2 * b2 + '（' + C2 + '）。'], ['比一比', a2 * b2 + ' − ' + a1 * b1 + ' = ' + (a2 * b2 - a1 * b1) + '（' + C2 + '）。长和宽越接近，面积越大。']], key: [h, b1, b2].join() })
    }
    if (f === 'da') { b = Math.floor(h / 2); a = h - b; return mk('bi', f, { stem: tie + '围成一个长方形或正方形，每条边都是整厘米。面积最大是多少平方厘米？', ans: a * b, label: '最大是', suffix: C2 + '。', sol: [['长加宽', P + ' ÷ 2 = ' + h + '（厘米），长和宽加起来总是 ' + h + '。'], ['试几个', [2, 1, 0].map(function (i) { return (a + i) + ' × ' + (b - i) + ' = ' + (a + i) * (b - i) }).join('，') + '，长和宽越接近，面积越大。'], ['看最大', '最大是 ' + a * b + ' ' + C2 + '。']], key: String(h) }) }
    if (f === 'duan') { var S = U.pick([12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 48, 54, 56, 60, 64, 72]), l = []; for (b = 1; b * b <= S; b++) if (S % b === 0) l.push([S / b, b]); var z = l[l.length - 1]; return mk('bi', f, { stem: '一个长方形或正方形的面积是 ' + S + ' 平方厘米，每条边都是整厘米。它的周长最短是多少厘米？', ans: 2 * (z[0] + z[1]), label: '最短是', suffix: '厘米。', sol: [['一种一种写', S + ' = ' + l.map(function (e) { return e[0] + ' × ' + e[1] }).join(' = ') + '。'], ['找最接近的', '长和宽越接近，周长越短：长 ' + z[0] + '、宽 ' + z[1] + '。'], ['求周长', z[0] + ' × 2 + ' + z[1] + ' × 2 = ' + 2 * (z[0] + z[1]) + '（厘米）。']], key: String(S) }) }
    /* 靠墙：三面篱笆，平行墙的一边和宽 */
    b = R(3, 15); a = R(b, 30); P = a + 2 * b
    return mk('bi', 'qiang', { stem: '靠着一面墙围一个长方形菜地，墙那边不用围，另外三面一共用了 ' + P + ' 米篱笆。两条宽各 ' + b + ' 米，菜地的面积是多少平方米？', fig: U.svgBox(150, 74, 'fig-e2', 1.4, '<path d="M4 8h142" stroke="#111" stroke-width="4"/><path d="M30 10v44h90v-44" fill="none" stroke="#111" stroke-width="1.6" stroke-dasharray="4 2"/><text x="75" y="24" font-size="11" text-anchor="middle">墙</text><text x="26" y="36" font-size="11" text-anchor="end">' + b + '</text><text x="124" y="36" font-size="11">' + b + '</text>'), ans: a * b, label: '面积是', suffix: M2 + '。', sol: [['看围了几条边', '围了 2 条宽、1 条长。'], ['求长', b + ' × 2 = ' + 2 * b + '，' + P + ' − ' + 2 * b + ' = ' + a + '（米）。'], ['长 × 宽', a + ' × ' + b + ' = ' + a * b + '（' + M2 + '）。']], key: [a, b].join() })
  }

  function genHuan(s) {
    var L = s.difficulty, big = R(0, 1), Bu = big ? '米' : '分米', Su = big ? '分米' : '厘米', n = L === 'L1' ? R(2, 9) : R(2, 60), f = U.pick(L === 'L1' ? ['da', 'da', 'xiao'] : L === 'L2' ? ['da', 'xiao', 'hun', 'hun'] : ['zhuan', 'zhuan', 'hun']), wh = '1 平方' + Bu + ' = 100 平方' + Su
    if (f === 'da') { var e = L === 'L2' && R(0, 1) ? R(1, 99) : 0; return mk('huan', f, { stem: n + ' 平方' + Bu + (e ? ' ' + e + ' 平方' + Su : '') + '等于多少平方' + Su + '？', ans: n * 100 + e, label: '等于', suffix: '平方' + Su + '。', sol: [['记住', wh + '。'], ['算一算', n + ' 个 100 是 ' + n * 100 + (e ? '，' + n * 100 + ' + ' + e + ' = ' + (n * 100 + e) : '') + '。']], key: [big, n, e].join() }) }
    if (f === 'xiao') return mk('huan', f, { stem: n * 100 + ' 平方' + Su + '等于多少平方' + Bu + '？', ans: n, label: '等于', suffix: '平方' + Bu + '。', sol: [['记住', wh + '。'], ['算一算', n * 100 + ' 里有 ' + n + ' 个 100，就是 ' + n + ' 平方' + Bu + '。']], key: [big, n].join() })
    if (f === 'hun') { var a = R(1, 6), b = R(2, a * 10 - 1), w = big ? '一块木板' : '一张纸'; if (b > 40) return null; return mk('huan', f, { stem: w + '是长方形，长 ' + a + ' ' + Bu + '，宽 ' + b + ' ' + Su + '。它的面积是多少平方' + Su + '？', ans: a * 10 * b, label: '面积是', suffix: '平方' + Su + '。', sol: [['先换成一样的单位', a + ' ' + Bu + ' = ' + a * 10 + ' ' + Su + '。'], ['长 × 宽', a * 10 + ' × ' + b + ' = ' + a * 10 * b + '（平方' + Su + '）。']], key: [big, a, b].join() }) }
    /* 铺方砖：方砖边长 c 分米，正好铺满 */
    var c = U.pick([2, 4, 5]), x = R(3, 9), y = R(2, x), nx = x * 10 / c, ny = y * 10 / c
    if (nx % 1 || ny % 1) return null
    return mk('huan', 'zhuan', { stem: '一间房的地面是长方形，长 ' + x + ' 米、宽 ' + y + ' 米。用边长 ' + c + ' 分米的方砖正好铺满，要多少块？', ans: nx * ny, label: '要', suffix: '块。', sol: [['先换成一样的单位', x + ' 米 = ' + x * 10 + ' 分米，' + y + ' 米 = ' + y * 10 + ' 分米。'], ['一排几块、铺几排', x * 10 + ' ÷ ' + c + ' = ' + nx + '（块），' + y * 10 + ' ÷ ' + c + ' = ' + ny + '（排）。'], ['一共几块', nx + ' × ' + ny + ' = ' + nx * ny + '（块）。'], ['验一验', '一块砖 ' + c + ' × ' + c + ' = ' + c * c + '（' + D2 + '），' + c * c + ' × ' + nx * ny + ' = ' + x * y * 100 + '（' + D2 + '），就是 ' + x * y + ' ' + M2 + '。']], key: [c, x, y].join() })
  }

  function rows(W, H) { var P = [], x, y; for (y = 0; y < H; y++) for (x = 0; x < W; x++) P.push(sq(x, y)); return P }
  var TOPIC = {
    id: ID,
    no: '27',
    stage: 'L3A',
    name: '认识面积',
    lesson: {
      v2: true,
      type: 'concept',
      title: '认识面积 · 知识讲解',
      goal: '知道面积是占多大地方，会算长方形、正方形的面积，和周长分得清。',
      think: { q: '一张边长 4 厘米的正方形纸，从一个角上剪掉一个边长 1 厘米的小正方形。面积怎么变？周长怎么变？', a: '面积少 1 平方厘米，周长不变。剪掉的两条小边，正好和新露出来的两条一样长。' },
      sections: [
        { kind: 'hook', paras: ['两块巧克力，一块长长的，一块方方的，哪块大？', '不能比谁长，要比谁占的地方大。占多大地方，就叫「面积」。'], figHTML: grid(8, 5, rows(8, 1).concat(rows(3, 3).map(function (p) { return p.map(function (q) { return [q[0] + 2, q[1] + 2] }) })), 'fig-e2') },
        { kind: 'know', heading: '先认识', cards: [
          { title: '周长和面积', text: '周长是绕一圈有多长，用厘米、米；面积是占多大地方，用平方厘米、平方米。' },
          { title: '1 平方厘米', text: '边长 1 厘米的正方形，面积是 1 平方厘米，差不多一个指甲盖大。', figHTML: grid(1, 1, rows(1, 1), 'fig-e1') },
          { title: '大一点的', text: '边长 1 分米的正方形是 1 平方分米，像手掌；边长 1 米的正方形是 1 平方米，像小方桌的桌面。' }
        ] },
        { kind: 'move', name: '数格子', tip: '占了几格，就是几平方厘米。', steps: ['先数整格。', '半格两个拼成 1 格。', '直角三角形：补成长方形，再取一半。'], pitfall: '数过的做个记号，别漏掉，也别数两次。', figHTML: grid(5, 3, [sq(0, 1), sq(1, 1), sq(2, 1), sq(0, 2), sq(1, 2), sq(2, 2), [[3, 1], [3, 2], [4, 2]], [[3, 2], [4, 2], [3, 3]]]), variants: ['shu'] },
        { kind: 'move', name: '长 × 宽', tip: '一排 5 格，有 3 排，就是 5 × 3 = 15 格。', steps: ['长方形的面积 = 长 × 宽，正方形的面积 = 边长 × 边长。', '知道面积和一条边，用除法求另一条边。', '看清问什么：盖满是面积，围一圈是周长。'], pitfall: '面积用「平方厘米」，长度用「厘米」，别写混。', figHTML: grid(5, 3, rows(5, 3)), variants: ['suan'] },
        { kind: 'move', name: '周长一样，越方面积越大', tip: '同样 12 厘米：5 × 1 = 5，4 × 2 = 8，3 × 3 = 9。', steps: ['周长 ÷ 2，得长加宽。', '长和宽越接近，面积越大。', '反过来，面积一样，长和宽越接近，周长越短。'], pitfall: '周长一样，面积不一定一样。', figHTML: grid(8, 3, rows(3, 3).concat(rows(4, 2).map(function (p) { return p.map(function (q) { return [q[0] + 4, q[1]] }) }))), variants: ['bi'] },
        { kind: 'move', name: '面积单位换算', tip: '1 分米是 10 厘米，1 平方分米却有 10 排 10 个小格。', steps: ['1 平方分米 = 100 平方厘米。', '1 平方米 = 100 平方分米。', '长和宽的单位不一样，先换成一样的再乘。'], pitfall: '面积单位换算是 100，不是 10。', figHTML: grid(10, 10, rows(10, 10), 'fig-e3'), variants: ['huan'] },
        { kind: 'pick', rows: [['格子图里涂灰了一块', '数格子', ['shu']], ['知道长和宽，铺满、盖满', '长 × 宽', ['suan']], ['铁丝围一围，哪个最大', '周长一样，越方面积越大', ['bi']], ['单位不一样，铺方砖', '面积单位换算', ['huan']]] },
        { kind: 'chant', chant: '周长绕一圈，面积铺一片；长乘宽来算，换算一百别记偏。' }
      ]
    },
    variants: [
      { id: 'shu', setting: 'vMjShu', label: '数格子', idea: '一格是 1 平方厘米，先数整格，两个半格拼成 1 格。', gen: U.retry(genShu) },
      { id: 'suan', setting: 'vMjSuan', label: '算面积', idea: '长方形用长乘宽，正方形用边长乘边长，先想清楚是铺满还是围一圈。', lessonOk: function (q) { return /^(mian|qiu|zhou)$/.test(q.theme) }, gen: U.retry(genSuan) },
      { id: 'bi', setting: 'vMjBi', label: '周长一样比面积', idea: '周长的一半是长加宽，长和宽越接近，围出来的面积越大。', lessonOk: function (q) { return /^(cha|da)$/.test(q.theme) }, gen: U.retry(genBi) },
      { id: 'huan', setting: 'vMjHuan', label: '单位换算', idea: '1 平方分米有 100 个 1 平方厘米，单位不一样先换成一样的。', gen: U.retry(genHuan) }
    ],
    tools: { grid: grid },
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '认识面积 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics[ID] = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
