/**
 * 知识点「倒水问题」（二年级下 26，对照学而思秘籍 4 级第 19 讲例 1、2，练 2、4、6；拆题笔记 docs/l2/二下-26-倒水问题.md）。
 * method 三招：两个桶一进一出凑出来（cou）；倒一步写一步（zuo）；找最少的步数（shao，程序搜最短步）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkDaoshui。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('daoshui', v, o) }
  /* 两个桶：a 大 b 小，下面写能装几升 */
  function tubs(L, cls) {
    var x = 4, s = '', H = 46, mx = Math.max.apply(null, L.map(function (t) { return t[1] }))
    L.forEach(function (t) { var h = 16 + 26 * t[1] / mx, w = 26, y = H - h; if (t[2]) s += '<rect x="' + (x + 1.6) + '" y="' + (y + 4) + '" width="' + (w - 3.2) + '" height="' + (h - 5) + '" fill="#ccc"/>'; s += '<path d="M' + x + ' ' + y + 'V' + H + 'H' + (x + w) + 'V' + y + '" fill="none" stroke="#000" stroke-width="1.6"/><text x="' + (x + w / 2) + '" y="' + (H + 12) + '" font-size="10" text-anchor="middle">' + t[1] + ' 升</text>'; x += w + 16 })
    return U.svgBox(x - 8, 62, cls || 'fig-e2', 1.35, s)
  }
  /* 倒水记录表：names 一行一个桶，S 每一步以后各有几升 */
  function table(names, S) {
    var c = 21, h = 15, W = 40 + S.length * c, s = ''
    function cell(x, y, w, t, g) { s += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + (g ? '#ddd' : '#fff') + '" stroke="#000" stroke-width="0.9"/><text x="' + (x + w / 2) + '" y="' + (y + 11) + '" font-size="10" text-anchor="middle">' + t + '</text>' }
    cell(1, 1, 38, '第几步', 1); S.forEach(function (_, i) { cell(39 + i * c, 1, c, i + 1, 1) })
    names.forEach(function (n, r) { cell(1, 1 + (r + 1) * h, 38, n, 1); S.forEach(function (z, i) { cell(39 + i * c, 1 + (r + 1) * h, c, z[r]) }) })
    return U.svgBox(W + 1, (names.length + 1) * h + 2, 'fig-e2', 1.35, s)
  }
  function gcd(a, b) { return b ? gcd(b, a % b) : a }

  /* ---------- 第一招：一进一出 ---------- */
  function genCou(s) {
    var d = s.difficulty, a = R(4, d === 'L1' ? 9 : 12), b = R(2, a - 1), c = R(1, d === 'L3' ? 30 : 20), best = null, x, y, two = 0
    if (a % b === 0 || c % gcd(a, b)) return null
    for (x = -8; x <= 8; x++) for (y = -8; y <= 8; y++) if (x * a + y * b === c) { var t = Math.abs(x) + Math.abs(y); if (!best || t < best[0]) { best = [t, x, y]; two = 1 } else if (t === best[0]) two++ }
    if (!best || two > 1) return null
    var T = best[0], jia = best[1] > 0 && best[2] > 0, n1, n2
    if (!best[1] || !best[2] || jia && U.rand() < 0.6) return null
    if (d === 'L1' ? T > 3 : d === 'L2' ? T < 3 || T > 4 : T < 4 || T > 6) return null
    x = Math.abs(best[1]); y = Math.abs(best[2]); var inn = best[1] > 0 ? [a, x] : [b, y], out = best[1] > 0 ? [b, y] : [a, x]
    function m(p) { return p[1] > 1 ? p[0] + ' × ' + p[1] : '' + p[0] }
    function say(p) { return p[1] > 1 ? p[0] + ' × ' + p[1] + ' = ' + p[0] * p[1] : '1 桶 ' + p[0] }
    return mk('cou', { theme: jia ? 'jia' : 'jian', stem: '只有一个 ' + a + ' 升的桶和一个 ' + b + ' 升的桶，每次都要装得满满的。可以往空水缸里倒水，也可以从缸里舀出来倒掉。要让缸里正好有 ' + c + ' 升水，倒进和舀出合起来至少几次？', fig: tubs([['', a], ['', b]]), ans: T, unit: '次', label: '至少', suffix: '次。', work: '凑一凑', sol: [['想一想', '倒进是加，舀出是减，用 ' + a + ' 和 ' + b + ' 加加减减凑出 ' + c + '。'], ['凑一凑', m(inn) + (jia ? ' + ' : ' − ') + m(out) + ' = ' + c + '。'], ['数次数', jia ? a + ' 升的倒进 ' + x + ' 次，' + b + ' 升的倒进 ' + y + ' 次，一共 ' + T + ' 次。' : inn[0] + ' 升的倒进 ' + inn[1] + ' 次，' + out[0] + ' 升的舀出 ' + out[1] + ' 次，一共 ' + T + ' 次。'], ['还能更少吗', '更少的次数都凑不出 ' + c + '。']], key: [a, b, c].join() })
  }

  /* ---------- 第二招：照着步骤倒 ---------- */
  function genZuo(s) {
    var d = s.difficulty, a = R(5, d === 'L1' ? 10 : 12), b = R(2, a - 1), N = d === 'L1' ? R(2, 4) : d === 'L2' ? R(4, 6) : R(6, 8), way = d === 'L1' ? 0 : R(0, 1), z = [0, 0], S = [], T = [], i
    if (a % b === 0 && a !== 2 * b || a === 2 * b) return null
    for (i = 0; i < N; i++) {
      if (!way) { /* 大桶装满，往小桶倒；小桶满了倒掉 */
        if (!z[0]) { z = [a, z[1]]; T.push('把大桶装满') } else if (z[1] === b) { z = [z[0], 0]; T.push('把小桶倒空') } else { var t = Math.min(z[0], b - z[1]), full = t === b - z[1]; z = [z[0] - t, z[1] + t]; T.push(full ? '大桶往小桶倒，小桶满了就停' : '把大桶里剩下的都倒进小桶') }
      } else { if (z[0] === a) { z = [0, z[1]]; T.push('把大桶倒空') } else if (!z[1]) { z = [z[0], b]; T.push('把小桶装满') } else { var u = Math.min(z[1], a - z[0]), all = u === z[1]; z = [z[0] + u, z[1] - u]; T.push(all ? '把小桶里的都倒进大桶' : '小桶往大桶倒，大桶满了就停') } }
      S.push(z)
    }
    var k = !way ? (z[0] && z[0] < a ? 0 : 1) : (z[1] && z[1] < b ? 1 : 0), ans = z[k]
    if (!ans || ans === (k ? b : a) || /装满|倒空/.test(T[N - 1])) return null
    return mk('zuo', { theme: way ? 'xiao' : 'da', stem: '大桶能装 ' + a + ' 升，小桶能装 ' + b + ' 升，开始都是空的。照着做：' + T.map(function (t, i) { return '①②③④⑤⑥⑦⑧'.charAt(i) + '\u00a0' + t }).join('；') + '。这时' + (k ? '小' : '大') + '桶里有几升水？', fig: tubs([['', a], ['', b]]), ans: ans, unit: '升', label: (k ? '小' : '大') + '桶里有', suffix: '升。', work: '记一记', rows: 2, sol: [['记一记', '每倒一步，就把两个桶里各有几升写下来。'], ['最后一步', '第 ' + N + ' 步以后，大桶 ' + z[0] + ' 升，小桶 ' + z[1] + ' 升。'], ['小心陷阱', '倒满就停：先看另一个桶还能装几升，能装几升就只倒几升。']], dia: table(['大桶', '小桶'], S), key: [a, b, N, way].join() })
  }

  /* ---------- 第三招：最少几步。cap 各桶大小，z0 开始各有几升，free = 可以接水、倒掉 ---------- */
  function search(cap, z0, goal, free) {
    var q = [z0], seen = {}; seen[z0.join()] = null
    while (q.length) {
      var z = q.shift(); if (goal(z)) { var path = [], k = z; while (seen[k.join()]) { path.unshift([seen[k.join()][1], k]); k = seen[k.join()][0] } return path }
      var nx = []
      cap.forEach(function (c, i) { if (free && z[i] < c) nx.push([z.map(function (v, j) { return j === i ? c : v }), ['fill', i]]); if (free && z[i]) nx.push([z.map(function (v, j) { return j === i ? 0 : v }), ['pour', i]]); cap.forEach(function (e, j) { if (i === j || !z[i] || z[j] === e) return; var t = Math.min(z[i], e - z[j]); nx.push([z.map(function (v, k) { return k === i ? v - t : k === j ? v + t : v }), ['to', i, j]]) }) })
      nx.forEach(function (n) { if (!(n[0].join() in seen)) { seen[n[0].join()] = [z, n[1]]; q.push(n[0]) } })
    }
    return null
  }
  function genShao(s) {
    var d = s.difficulty, fen = d === 'L3' ? U.rand() < 0.5 : d === 'L2' && U.rand() < 0.25, a, b, c, P, N
    if (!fen) {
      a = R(3, d === 'L1' ? 9 : 11); b = R(2, a - 1); c = R(1, a - 1); if (c === b) return null
      P = search([a, b], [0, 0], function (z) { return z[0] === c || z[1] === c }, true); if (!P) return null; N = P.length
      if (d === 'L1' ? N > 4 : d === 'L2' ? N < 4 || N > 6 : N < 6 || N > 8) return null
      var nm = ['大桶', '小桶']
      return mk('shao', { theme: 'liang', stem: '有一个 ' + a + ' 升的桶和一个 ' + b + ' 升的桶，都没有刻度，旁边有水龙头。要让其中一个桶里正好有 ' + c + ' 升水，至少要几步？（把一个桶装满、把一个桶倒空、从一个桶倒进另一个桶，都算 1 步）', fig: tubs([['', a], ['', b]]), ans: N, unit: '步', label: '至少要', suffix: '步。', work: '记一记', rows: 2, sol: [['想一想', '要么一直装满大桶往小桶倒，要么一直装满小桶往大桶倒，两种都写一写，比一比。'], ['最少的走法', P.map(function (p, i) { var m = p[0]; return '①②③④⑤⑥⑦⑧'.charAt(i) + '\u00a0' + (m[0] === 'fill' ? nm[m[1]] + '装满' : m[0] === 'pour' ? nm[m[1]] + '倒空' : nm[m[1]] + '倒进' + nm[m[2]]) }).join('；') + '。'], ['看结果', '第 ' + N + ' 步以后，' + (P[N - 1][1][0] === c ? '大桶' : '小桶') + '里正好 ' + c + ' 升。']], dia: table(nm, P.map(function (p) { return p[1] })), key: 'liang:' + [a, b, c] })
    }
    b = R(4, 9); c = R(2, b - 1); var T = R(b + 1, b + c); if (gcd(b, c) > 1 && U.rand() < 0.7) return null
    var g = T % 2 === 0 && U.rand() < 0.6 ? T / 2 : R(1, b), ping = g * 2 === T; if (g === b || g === c || g === T - b || g === T - c && d === 'L3') return null
    P = search([T, b, c], [T, 0, 0], ping ? function (z) { return z.filter(function (v) { return v === g }).length === 2 } : function (z) { return z.indexOf(g) >= 0 }, false); if (!P) return null; N = P.length
    if (d === 'L2' ? N < 2 || N > 5 : N < 4 || N > 8) return null
    var nn = [T + '升桶', b + '升桶', c + '升桶']
    return mk('shao', { theme: ping ? 'ping' : 'fen', stem: '一个 ' + T + ' 升的桶装满了油，另外有一个 ' + b + ' 升和一个 ' + c + ' 升的空桶，都没有刻度。只用这三个桶倒来倒去（油不能倒掉），要' + (ping ? '把油平均分成两份，每份 ' + g + ' 升' : '让其中一个桶里正好有 ' + g + ' 升油') + '，至少要倒几次？', fig: tubs([['', T, 1], ['', b], ['', c]]), ans: N, unit: '次', label: '至少要倒', suffix: '次。', work: '记一记', rows: 2, sol: [['记一记', '每倒一次，写下三个桶里各有几升；倒回写过的样子就是白倒了，换一种。'], ['最少的倒法', P.map(function (p, i) { return '①②③④⑤⑥⑦⑧'.charAt(i) + '\u00a0' + cap3(p[0], [T, b, c]) }).join('；') + '。'], ['看结果', '第 ' + N + ' 次以后，三个桶里是 ' + P[N - 1][1].join('、') + ' 升。']], dia: table(nn, P.map(function (p) { return p[1] })), key: 'fen:' + [T, b, c, g] })
  }
  function cap3(m, c) { return c[m[1]] + ' 升的倒进 ' + c[m[2]] + ' 升的' }

  var TOPIC = {
    id: 'daoshui',
    no: '26',
    stage: 'L2B',
    name: '倒水问题',
    lesson: {
      v2: true,
      type: 'method',
      title: '倒水问题 · 方法讲解',
      goal: '会用两个桶一进一出凑出要的水；会一步一步记下每个桶里有几升；会找最少的步数。',
      think: { q: '只有 4 升和 6 升的两个桶，能量出 3 升水吗？', a: '不能。4 和 6 都是双数，加加减减得到的也都是双数，3 是单数，永远凑不出来。' },
      sections: [
        { kind: 'hook', paras: ['只有一个 5 升的桶和一个 3 升的桶，桶上没有刻度，想要 2 升水，怎么办？', '5 升的装满，往 3 升的里倒，倒满就停。5 升的桶里还剩几升？'], figHTML: tubs([['', 5, 1], ['', 3]]) },
        { kind: 'move', name: '一进一出，凑一凑', tip: '倒进是加，舀出是减。', steps: ['先看两个数加起来、减一减能不能得到。', '不行就多倒几次：大桶几次减小桶几次，或者反过来。', '几种都行，选次数最少的。'], pitfall: '别只想着加，倒进去还可以舀出来。', variants: ['cou'] },
        { kind: 'move', name: '倒一步，写一步', tip: '画一张表，每步写下两个桶里各有几升。', steps: ['装满：写成桶能装的升数。', '倒进另一个桶：先看那边还能装几升，只倒这么多。', '倒完，两个桶的数都要改。'], pitfall: '那边装不下时，这边会有剩的，不是全倒完。', figHTML: table(['5升桶', '3升桶'], [[5, 0], [2, 3], [2, 0], [0, 2]]), variants: ['zuo'] },
        { kind: 'move', name: '两种走法，比一比', tip: '一直装大桶往小桶倒，或者一直装小桶往大桶倒。', steps: ['第一种：装满大桶，倒进小桶，小桶满了就倒空。', '第二种：装满小桶，倒进大桶，大桶满了就倒空。', '哪种先得到要的数，就选哪种。'], pitfall: '回到写过的样子就是白倒了，不要走回头路。', variants: ['shao'] },
        { kind: 'pick', rows: [['往大水缸里倒进、舀出', '一进一出，凑一凑', ['cou']], ['步骤写好了，问剩几升', '倒一步，写一步', ['zuo']], ['自己想办法，问至少几步', '两种走法，比一比', ['shao']]] },
        { kind: 'chant', chant: '倒进加，舀出减，凑出要的再动手；倒一步，写一步，不走回头路。' }
      ]
    },
    variants: [
      { id: 'cou', setting: 'vDsCou', label: '一进一出凑一凑', idea: '倒进是加、舀出是减，用两个桶的升数加加减减凑出要的，再数次数。', gen: U.retry(genCou) },
      { id: 'zuo', setting: 'vDsZuo', label: '倒完剩几升', idea: '每倒一步就写下两个桶各有几升，倒之前先看那边还能装多少。', gen: U.retry(genZuo) },
      { id: 'shao', setting: 'vDsShao', label: '至少倒几次', idea: '从大桶倒和从小桶倒两种走法都写下来，不走回头路，比比哪种少。', gen: U.retry(genShao) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '倒水问题练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.daoshui = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
