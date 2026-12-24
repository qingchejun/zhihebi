/**
 * 知识点「周长：一圈有多长」（二年级下 21，对照学而思秘籍 4 级第 7 讲例 1～3，练 1～9，第 12 讲例 3；拆题笔记 docs/l2/二下-21-周长一圈有多长.md）。
 * concept 四条：绕一圈有多长（liang）；长方形和正方形（zheng）；知道一圈，倒过来求边（dao）；靠墙少一边（qiang）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkZhouchang。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('zhouchang', v, o) }
  function X(a, b) { return a + ' × ' + b + ' = ' + a * b }
  function D(a, b) { return a + ' ÷ ' + b + ' = ' + a / b }
  /* 画多边形：pts 顺时针，labs[i] 写在第 i 条边（pts[i] 到 pts[i + 1]）外面；o = { w, h 最大多大, cls, ex 另外画的东西(给缩放函数) } */
  function poly(pts, labs, o) {
    o = o || {}
    var xs = pts.map(function (p) { return p[0] }), ys = pts.map(function (p) { return p[1] }), x0 = Math.min.apply(null, xs), y0 = Math.min.apply(null, ys), w = Math.max.apply(null, xs) - x0, h = Math.max.apply(null, ys) - y0, k = Math.min((o.w || 130) / w, (o.h || 62) / h), mx = o.mx || 26, my = 15, n = pts.length, s = ''
    function T(p) { return [Math.round(((p[0] - x0) * k + mx) * 10) / 10, Math.round(((p[1] - y0) * k + my) * 10) / 10] }
    s += '<path class="bian" d="M' + pts.map(function (p) { return T(p).join(' ') }).join('L') + 'Z" fill="none" stroke="#000" stroke-width="1.7"/>'
    ;(labs || []).forEach(function (t, i) {
      if (t === '' || t == null) return
      var a = T(pts[i]), b = T(pts[(i + 1) % n]), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy), nx = dy / L, ny = -dx / L, x = (a[0] + b[0]) / 2 + nx * 5, y = (a[1] + b[1]) / 2 + ny * 9 + 3.8, an = nx > 0.5 ? 'start' : nx < -0.5 ? 'end' : 'middle'
      s += '<text x="' + Math.round(x * 10) / 10 + '" y="' + Math.round(y * 10) / 10 + '" font-size="11" text-anchor="' + an + '">' + t + '</text>'
    })
    if (o.ex) s += o.ex(T, k)
    return U.svgBox(Math.round(w * k) + 2 * mx, Math.round(h * k) + 2 * my, o.cls || 'fig-e2', o.k || 1.35, s)
  }
  function rect(a, b, la, lb, o) { return poly([[0, 0], [a, 0], [a, b], [0, b]], [la, lb], o) }
  function tri(a, b, c) { /* 底 c，左 a，右 b */ var x = (a * a + c * c - b * b) / (2 * c), y = Math.sqrt(a * a - x * x); return [[x, 0], [c, y], [0, y]] }
  var CM = '厘米', M = '米'
  var PLACE = [['一个长方形操场', M, 10], ['一块长方形菜地', M, 1], ['一张长方形桌子', '分米', 1], ['一个长方形相框', CM, 1], ['一个长方形花坛', M, 1]], SQ = [['一块正方形手帕', CM], ['一个正方形花坛', M], ['一张正方形纸', CM]]

  function genLiang(s) {
    var d = s.difficulty, f = U.pick(d === 'L1' ? ['san', 'si'] : d === 'L2' ? ['si', 'fang', 'que'] : ['que', 'fang', 'que']), hi = d === 'L1' ? 9 : 20, a = R(3, hi), b = R(3, hi), c = R(3, hi), e = R(3, hi), pts, L
    function okT(x, y, z) { return x + y > z + 1 && y + z > x + 1 && x + z > y + 1 }
    if (f === 'san' || f === 'que' && U.rand() < 0.5) { if (!okT(a, b, c)) return null; pts = tri(a, b, c); if (pts[0][0] < 0 || pts[0][0] > c || pts[1][1] < c / 4) return null; L = [b, c, a] }
    else if (f === 'fang') { var r = R(3, hi), h = R(4, hi); c = R(6, hi); if (2 * r < c + 2) return null; var t = Math.sqrt(r * r - c * c / 4); if (t > h * 1.5 || h > 2 * c || t < 1) return null; pts = [[c / 2, 0], [c, t], [c, t + h], [0, t + h], [0, t]]; L = [r, h, c, h, r] }
    else { var g = R(Math.max(4, Math.abs(a - b) + 2), a + b - 2); if (!okT(a, b, g) || !okT(c, e, g)) return null; /* 对角线 g 横着，上下各一个三角形 */ var p = tri(a, b, g), q = tri(c, e, g); if (p[0][0] < g * 0.15 || p[0][0] > g * 0.85 || q[0][0] < g * 0.15 || q[0][0] > g * 0.85 || p[1][1] < 2 || q[1][1] < 2) return null; pts = [[p[0][0], -p[1][1]], [g, 0], [q[0][0], q[1][1]], [0, 0]]; L = [b, e, c, a] }
    var bx = pts.map(function (p) { return p[0] }), by = pts.map(function (p) { return p[1] }), ra = (Math.max.apply(null, bx) - Math.min.apply(null, bx)) / (Math.max.apply(null, by) - Math.min.apply(null, by))
    if (ra < 0.6 || ra > 3.2) return null /* 太瘦太扁，数字会挤在一起 */
    var S = L.reduce(function (x, y) { return x + y }, 0), n = L.length, u = U.pick([CM, M])
    if (f === 'que') { var i = R(0, n - 1), x = L[i], lb = L.slice(); lb[i] = '？'; return mk('liang', { theme: f, stem: '这个图形的周长是 ' + S + ' ' + u + '。没写长度的那条边长几' + u + '？', fig: poly(pts, lb), ans: x, unit: u, label: '那条边长', suffix: u + '。', sol: [['想一想', '周长是绕着外边走一圈，把 ' + n + ' 条边全加起来。'], ['第 1 步', '知道的几条边：' + L.filter(function (_, j) { return j !== i }).join(' + ') + ' = ' + (S - x) + '（' + u + '）。'], ['第 2 步', S + ' − ' + (S - x) + ' = ' + x + '（' + u + '）。']], key: f + ':' + L + i }) }
    return mk('liang', { theme: f, stem: '算一算，这个图形的周长是几' + u + '？（图上的数都是' + u + '）', fig: poly(pts, L), ans: S, unit: u, label: '周长是', suffix: u + '。', sol: [['想一想', '周长就是绕着外边走一圈的长度，' + n + ' 条边一条都不能漏。'], ['加一加', L.join(' + ') + ' = ' + S + '（' + u + '）。'], ['小窍门', '从一个角开始，加一条就在图上划一条。']], key: f + ':' + L + u })
  }

  function genZheng(s) {
    var d = s.difficulty, f = U.pick(d === 'L1' ? ['chang', 'fang'] : d === 'L2' ? ['chang', 'fang', 'quan'] : ['quan', 'bi', 'duo']), p = U.pick(d === 'L1' ? PLACE.slice(1) : PLACE), m = d === 'L1' ? 1 : p[2], b = R(2, d === 'L1' ? 8 : 15) * m, a = b + R(1, d === 'L1' ? 6 : 12) * m, u = p[1], P = 2 * (a + b)
    var s1 = ['想一想', '长方形的两条长一样，两条宽一样。一长加一宽，正好是半圈。'], s2 = '(' + a + ' + ' + b + ') × 2 = ' + P + '（' + u + '）。'
    if (d === 'L1' && a + b > 20) return null
    if (f === 'chang') return mk('zheng', { theme: f, stem: p[0] + '，长 ' + a + ' ' + u + '，宽 ' + b + ' ' + u + '。它的周长是几' + u + '？', ans: P, unit: u, label: '周长是', suffix: u + '。', sol: [s1, ['列算式', s2], ['小心陷阱', a + ' + ' + b + ' = ' + (a + b) + ' 只有半圈，别忘了乘 2。']], dia: rect(a, b, a, b, { h: 40, cls: 'fig-e1' }), key: f + ':' + a + ',' + b + p[0] })
    if (f === 'quan') { var q = R(2, 4), x = P * q; if (x > 900) return null; var who = U.pick(U.NAMES), pl = U.pick([['长方形操场', M, 10], ['长方形花坛', M, 1]]); a = a / m * pl[2]; b = b / m * pl[2]; P = 2 * (a + b); x = P * q; return mk('zheng', { theme: f, stem: who + '沿着' + pl[0] + '的边跑步，' + pl[0].slice(3) + '长 ' + a + ' 米，宽 ' + b + ' 米。跑 ' + q + ' 圈是几米？', ans: x, unit: '米', label: '跑了', suffix: '米。', sol: [['第 1 步', '1 圈就是周长：(' + a + ' + ' + b + ') × 2 = ' + P + '（米）。'], ['第 2 步', q + ' 圈：' + X(P, q) + '（米）。']], key: f + ':' + [a, b, q] }) }
    var c = R(3, d === 'L1' ? 9 : 25), t = U.pick(SQ); u = t[1]
    if (f === 'fang') return mk('zheng', { theme: f, stem: t[0] + '，边长 ' + c + ' ' + u + '。它的周长是几' + u + '？', ans: 4 * c, unit: u, label: '周长是', suffix: u + '。', sol: [['想一想', '正方形 4 条边一样长。'], ['列算式', X(c, 4) + '（' + u + '）。']], dia: rect(1, 1, c, c, { h: 36, cls: 'fig-e1' }), key: f + ':' + c + t[0] })
    a = R(6, 20); b = R(3, a - 1)
    if (f === 'bi') { if (4 * c === 2 * (a + b)) return null; var z = 4 * c > 2 * (a + b); return mk('zheng', { theme: f, stem: '一个正方形边长 ' + c + ' 厘米，一个长方形长 ' + a + ' 厘米、宽 ' + b + ' 厘米。它们的周长相差几厘米？', ans: Math.abs(4 * c - 2 * (a + b)), unit: CM, label: '相差', suffix: '厘米。', sol: [['第 1 步', '正方形：' + X(c, 4) + '（厘米）。'], ['第 2 步', '长方形：(' + a + ' + ' + b + ') × 2 = ' + 2 * (a + b) + '（厘米）。'], ['第 3 步', (z ? 4 * c + ' − ' + 2 * (a + b) : 2 * (a + b) + ' − ' + 4 * c) + ' = ' + Math.abs(4 * c - 2 * (a + b)) + '（厘米）。']], key: f + ':' + [a, b, c] }) }
    var e = R(1, 6)
    return mk('zheng', { theme: f, stem: '一个长方形花坛，宽 ' + b + ' 米，长比宽多 ' + e + ' 米。绕着它走一圈是几米？', ans: 2 * (2 * b + e), unit: M, label: '一圈是', suffix: '米。', sol: [['第 1 步', '先求长：' + b + ' + ' + e + ' = ' + (b + e) + '（米）。'], ['第 2 步', '(' + (b + e) + ' + ' + b + ') × 2 = ' + 2 * (2 * b + e) + '（米）。']], key: f + ':' + b + ',' + e })
  }

  function genDao(s) {
    var d = s.difficulty, f = U.pick(d === 'L1' ? ['fang', 'kuan'] : d === 'L2' ? ['kuan', 'chang', 'gai'] : ['gai', 'cha', 'cha', 'bei']), b = R(2, d === 'L1' ? 7 : 15), a = b + R(1, d === 'L1' ? 5 : 12), P = 2 * (a + b), c = R(2, d === 'L1' ? 9 : 25)
    var half = ['第 1 步', '周长的一半是一长加一宽：' + D(P, 2) + '（厘米）。']
    if (f === 'fang') return mk('dao', { theme: f, stem: '用一根 ' + 4 * c + ' 厘米长的铁丝，正好围成一个正方形。正方形的边长是几厘米？', ans: c, unit: CM, label: '边长是', suffix: '厘米。', sol: [['想一想', '铁丝的长就是周长，分成 4 条一样的边。'], ['列算式', D(4 * c, 4) + '（厘米）。']], key: f + ':' + c })
    if (f === 'kuan' || f === 'chang') { var k = f === 'kuan'; return mk('dao', { theme: f, stem: '一个长方形的周长是 ' + P + ' 厘米，' + (k ? '长是 ' + a : '宽是 ' + b) + ' 厘米。' + (k ? '宽' : '长') + '是几厘米？', ans: k ? b : a, unit: CM, label: (k ? '宽' : '长') + '是', suffix: '厘米。', sol: [half, ['第 2 步', '减去知道的那条：' + (a + b) + ' − ' + (k ? a : b) + ' = ' + (k ? b : a) + '（厘米）。'], ['验一验', '(' + a + ' + ' + b + ') × 2 = ' + P + ' ✓']], dia: rect(a, b, k ? a : '？', k ? '？' : b, { h: 40, cls: 'fig-e1' }), key: f + ':' + a + ',' + b }) }
    if (f === 'gai') { if ((a + b) % 2) return null; return mk('dao', { theme: f, stem: '一根铁丝正好围成长 ' + a + ' 厘米、宽 ' + b + ' 厘米的长方形。把它拆开，再围成一个正方形，正方形的边长是几厘米？', ans: P / 4, unit: CM, label: '边长是', suffix: '厘米。', sol: [['想一想', '还是那根铁丝，周长不变。'], ['第 1 步', '(' + a + ' + ' + b + ') × 2 = ' + P + '（厘米）。'], ['第 2 步', D(P, 4) + '（厘米）。']], key: f + ':' + a + ',' + b }) }
    if (f === 'cha') { var ch = U.rand() < 0.5; return mk('dao', { theme: f, stem: '一个长方形的周长是 ' + P + ' 厘米，长比宽多 ' + (a - b) + ' 厘米。' + (ch ? '长' : '宽') + '是几厘米？', ans: ch ? a : b, unit: CM, label: (ch ? '长' : '宽') + '是', suffix: '厘米。', sol: [half, ['第 2 步', '知道和、知道差，用和差来求：' + (a + b) + ' − ' + (a - b) + ' = ' + 2 * b + '，' + D(2 * b, 2) + '（厘米），这是宽。']].concat(ch ? [['第 3 步', b + ' + ' + (a - b) + ' = ' + a + '（厘米）。']] : [], [['验一验', '(' + a + ' + ' + b + ') × 2 = ' + P + ' ✓']]), key: f + ':' + [a, b, ch] }) }
    var q = R(2, 4); b = R(2, 9); a = b * q; P = 2 * (a + b)
    return mk('dao', { theme: f, stem: '一个长方形的周长是 ' + P + ' 厘米，长是宽的 ' + q + ' 倍。长是几厘米？', ans: a, unit: CM, label: '长是', suffix: '厘米。', sol: [['第 1 步', '周长的一半：' + D(P, 2) + '（厘米）。'], ['第 2 步', '宽是 1 份，长是 ' + q + ' 份，一共 ' + (q + 1) + ' 份：' + D(a + b, q + 1) + '（厘米），这是宽。'], ['第 3 步', X(b, q) + '（厘米）。']], key: f + ':' + b + ',' + q })
  }

  function wall(a, b, la, lb) { return rect(a, b, '', lb, { h: 42, ex: function (T) { var p = T([0, 0]), q = T([a, 0]), r = T([0, b]), s = '<path d="M' + (p[0] - 12) + ' ' + p[1] + 'H' + (q[0] + 12) + '" stroke="#000" stroke-width="3.4"/>'; for (var x = p[0] - 10; x < q[0] + 10; x += 7) s += '<path d="M' + x + ' ' + (p[1] - 1) + 'l5 -6" stroke="#000" stroke-width="1"/>'; return s + '<text x="' + (p[0] + q[0]) / 2 + '" y="' + (r[1] + 12) + '" font-size="11" text-anchor="middle">' + la + '</text>' } }) }
  function genQiang(s) {
    var d = s.difficulty, f = U.pick(d === 'L1' ? ['chang', 'fang'] : d === 'L2' ? ['chang', 'duan', 'fang'] : ['dao', 'dao', 'sheng', 'duan']), b = R(2, d === 'L1' ? 8 : 15), a = b + R(1, d === 'L1' ? 6 : 12), t = U.pick([['菜地', '篱笆'], ['鸡圈', '篱笆'], ['花圃', '栅栏'], ['羊圈', '栅栏']])
    if (f === 'fang') return mk('qiang', { theme: f, stem: '靠着一面墙围一块正方形' + t[0] + '，边长 ' + b + ' 米。靠墙的一边不用围，要用几米' + t[1] + '？', fig: wall(1, 1, b, b), ans: 3 * b, unit: M, label: '要用', suffix: '米' + t[1] + '。', sol: [['看图', '靠墙那条边不用围，只围 3 条边。'], ['列算式', X(b, 3) + '（米）。']], key: f + ':' + b + t[0] })
    if (f === 'chang' || f === 'duan') { var c = f === 'chang', x = c ? a : b, y = c ? b : a, S = x + 2 * y; return mk('qiang', { theme: f, stem: '靠着一面墙围一块长方形' + t[0] + '，长 ' + a + ' 米，宽 ' + b + ' 米，' + (c ? '长' : '宽') + '的一边靠墙，不用围。要用几米' + t[1] + '？', fig: wall(c ? a : b, c ? b : a, x, y), ans: S, unit: M, label: '要用', suffix: '米' + t[1] + '。', sol: [['看图', '靠墙的是一条' + (c ? '长' : '宽') + '，要围 1 条' + (c ? '长' : '宽') + '、2 条' + (c ? '宽' : '长') + '。'], ['列算式', x + ' + ' + y + ' + ' + y + ' = ' + S + '（米）。'], ['小心陷阱', '不能用 (' + a + ' + ' + b + ') × 2，那是围了 4 条边。']], key: f + ':' + a + ',' + b + t[0] }) }
    if (f === 'sheng') return mk('qiang', { theme: f, stem: '用' + t[1] + '围一块长 ' + a + ' 米、宽 ' + b + ' 米的长方形' + t[0] + '。如果让长的一边靠墙，靠墙的不用围，还要用几米' + t[1] + '？', ans: a + 2 * b, unit: M, label: '还要用', suffix: '米。', sol: [['想一想', '长的一边靠墙，省下 1 条长，' + a + ' 米。'], ['列算式', '(' + a + ' + ' + b + ') × 2 = ' + 2 * (a + b) + '，' + 2 * (a + b) + ' − ' + a + ' = ' + (a + 2 * b) + '（米）。']], key: f + ':' + a + ',' + b + t[0] })
    var L = a + 2 * b, ak = U.rand() < 0.5
    return mk('qiang', { theme: f, stem: '用 ' + L + ' 米' + t[1] + '，靠墙围成一块长方形' + t[0] + '，长的一边靠墙。' + (ak ? '宽是 ' + b + ' 米，长是几米？' : '长是 ' + a + ' 米，宽是几米？'), fig: wall(a, b, ak ? '？' : a, ak ? b : '？'), ans: ak ? a : b, unit: M, label: (ak ? '长' : '宽') + '是', suffix: '米。', sol: [['看图', t[1] + '围了 1 条长、2 条宽。'], ['列算式', ak ? L + ' − ' + b + ' − ' + b + ' = ' + a + '（米）。' : L + ' − ' + a + ' = ' + 2 * b + '（米），这是 2 条宽，' + D(2 * b, 2) + '（米）。']], key: f + ':' + [a, b, ak] + t[0] })
  }

  var TOPIC = {
    id: 'zhouchang',
    no: '21',
    stage: 'L2B',
    name: '周长：一圈有多长',
    lesson: {
      v2: true,
      type: 'concept',
      title: '周长：一圈有多长 · 方法讲解',
      goal: '知道周长是绕图形一圈的长度，会算长方形和正方形的周长，会倒过来求边长。',
      think: { q: '用 12 根一样长的小棒摆长方形（正方形也算），一共能摆出几种？', a: '3 种。周长是 12，一长一宽加起来是 6：1 和 5、2 和 4、3 和 3。周长一样，形状可以不一样。' },
      sections: [
        { kind: 'hook', paras: ['小蚂蚁从一个角出发，沿着树叶的边爬，爬回原来的地方，正好爬了一圈。', '这一圈的长度，就叫「周长」。量周长，就是看一圈有多长。'], figHTML: rect(3, 2, '3', '2', { h: 44 }) },
        { kind: 'move', name: '绕一圈，一条不漏', tip: '外边有几条边，就加几次。', steps: ['从一个角开始，沿着外边走。', '每条边的长度都加上，走回起点为止。', '少了一条边的长度，就用周长减去知道的。'], pitfall: '里面的线不算，只看最外面一圈。', variants: ['liang'] },
        { kind: 'move', name: '一长加一宽是半圈', tip: '长方形对着的两条边一样长。', steps: ['长方形：先算一长加一宽，再乘 2。', '正方形：4 条边一样，边长 × 4。', '跑几圈，就再乘几。'], pitfall: '长 + 宽只有半圈，别忘了乘 2。', figHTML: rect(5, 3, '长', '宽', { h: 40 }), variants: ['zheng'] },
        { kind: 'move', name: '知道一圈，倒着求边', tip: '先除以 2，变回半圈。', steps: ['正方形：周长 ÷ 4 就是边长。', '长方形：周长 ÷ 2 是一长加一宽，再减去知道的那条。', '知道长比宽多几：半圈是和，用和差的办法求。'], pitfall: '周长不能直接减去一条长，还有另一条长呢。', variants: ['dao'] },
        { kind: 'move', name: '靠墙，少围一条', tip: '墙就是一条边，不用篱笆。', steps: ['先画图，看是长靠墙，还是宽靠墙。', '长靠墙：1 条长 + 2 条宽。', '宽靠墙：1 条宽 + 2 条长。'], pitfall: '先看清楚哪一条边靠墙。', figHTML: wall(5, 3, '长', '宽'), variants: ['qiang'] },
        { kind: 'pick', rows: [['图上写着每条边的长度', '绕一圈，一条不漏', ['liang']], ['知道长和宽，或者知道边长', '一长加一宽是半圈', ['zheng']], ['知道周长，求长、宽、边长', '知道一圈，倒着求边', ['dao']], ['靠着墙围', '靠墙，少围一条', ['qiang']]] },
        { kind: 'chant', chant: '周长就是绕一圈，长加宽后乘上二；正方形，边乘四；倒着先把一半算，靠墙那边不用算。' }
      ]
    },
    variants: [
      { id: 'liang', setting: 'vZcLiang', label: '绕一圈有多长', idea: '从一个角开始沿着外边走，每条边都加一次，走回起点就是周长。', gen: U.retry(genLiang) },
      { id: 'zheng', setting: 'vZcZheng', label: '长方形和正方形', idea: '长方形一长加一宽是半圈，再乘 2；正方形四条边一样，边长乘 4。', gen: U.retry(genZheng) },
      { id: 'dao', setting: 'vZcDao', label: '倒过来求边长', idea: '周长除以 2 得一长加一宽，再减去知道的；正方形用周长除以 4。', gen: U.retry(genDao) },
      { id: 'qiang', setting: 'vZcQiang', label: '靠墙围一围', idea: '先画图看哪条边靠墙，靠墙的不用围，只加剩下的三条边。', gen: U.retry(genQiang) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '周长：一圈有多长练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  TOPIC._test = { poly: poly, rect: rect }
  root.SumSum.aoshu.topics.zhouchang = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
