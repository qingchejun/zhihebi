/**
 * 知识点「枚举：组数和比赛」（三年级上 32，对照学而思 5 级第 19 讲、大白本第 8 讲 12；拆题笔记 docs/l3/三上-32-组数和比赛.md）。
 * method 三招：最高位先放，0 不能放第一（zu）；能不能重复用（chong）；谁先赢够就停，画树形图（sai）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkZushu。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var ID = 'zushu'
  function mk(v, th, o) { o.theme = th; o.key = th + ':' + o.key; return U.makeQ(ID, v, o) }
  var CNN = ['', '一', '两', '三', '四', '五'], NW = { 2: '两位数', 3: '三位数', 4: '四位数' }, POS = { 2: ['十位', '个位'], 3: ['百位', '十位', '个位'], 4: ['千位', '百位', '十位', '个位'] }

  /* 从 D 里排 n 位；rep 可以重复，zero 0 能放第一。从小到大 */
  function all(D, n, rep, zero) {
    var out = []
    ;(function go(c) { if (c.length === n) { out.push(c.join('')); return } D.forEach(function (d) { if (!c.length && d === 0 && !zero) return; if (!rep && c.indexOf(d) >= 0) return; go(c.concat(d)) }) })([])
    return out
  }
  function digits(k, zero) { var a = zero ? [0] : [], b = U.shuffled([1, 2, 3, 4, 5, 6, 7, 8, 9]); while (a.length < k) a.push(b.pop()); return a.sort(function (x, y) { return x - y }) }
  function mul(a) { return a.reduce(function (x, y) { return x * y }, 1) }

  /* 一排空位：上面写位名，格里写几种选法 */
  function slots(P, T, cls) {
    var s = ''
    P.forEach(function (p, i) { var x = 4 + i * 36; s += '<text x="' + (x + 14) + '" y="11" font-size="9.5" text-anchor="middle">' + p + '</text><rect x="' + x + '" y="16" width="28" height="28" fill="' + (i ? '#fff' : '#ddd') + '" stroke="#111" stroke-width="1.4"/><text x="' + (x + 14) + '" y="34" font-size="10.5" text-anchor="middle">' + T[i] + '</text>' })
    return U.svgBox(P.length * 36, 48, cls || 'fig-e2', 1.5, s)
  }

  /* ---------- 第一招：每张卡片用一次 ---------- */
  function genZu(s) {
    var L = s.difficulty, f = L === 'L1' ? 'zu' : L === 'L2' ? U.pick(['zu', 'zu', 'zu', 'zu0']) : U.pick(['zu', 'dan', 'di']), k = L === 'L1' ? 3 : L === 'L2' ? 4 : f === 'zu' ? 5 : 4, n = L === 'L2' ? R(3, 4) : 3
    var zero = f === 'zu0' ? false : L === 'L1' ? R(0, 3) > 0 : true, D = digits(k, zero), A = all(D, n, false, false), P = POS[n], c = [], i
    for (i = 0; i < n; i++) c.push(i ? k - i : zero ? k - 1 : k)
    var g = A.length / c[0], fst = D[0] || D[1], G = A.slice(0, g)
    var card = '有' + CNN[k] + '张数字卡片 ' + D.join('、') + '，' + (n === k ? '每张都用上，' : '从里面选' + CNN[n] + '张，')
    if (f === 'di') {
      var t = R(g - 1, A.length - 2), a = A[t], b = Math.floor(t / g), nb = t % g + 1, H = A.slice(b * g, b * g + nb)
      return mk('zu', f, { stem: card + '组成不同的' + NW[n] + '，从小到大排成一排。第 ' + (t + 1) + ' 个数是多少？', ans: +a, label: '是', suffix: '。', fields: [['是', 'wide']], sol: [['看一组有几个', '百位定了，十位还有 3 种选法，个位还有 2 种，所以百位一样的有 3 × 2 = ' + g + '（个）。'], ['看在哪一组', b ? '前 ' + b + ' 组有 ' + g + ' × ' + b + ' = ' + g * b + '（个），第 ' + (t + 1) + ' 个在下一组，百位是 ' + a[0] + '，是这组的第 ' + nb + ' 个。' : '第 ' + (t + 1) + ' 个就在第一组，百位是 ' + a[0] + '。'], ['从小到大列', H.join('、') + '。']], rows: 3, key: [D.join(''), t].join() })
    }
    if (f === 'dan') {
      var odd = R(0, 1), B = A.filter(function (x) { return x[2] % 2 === odd }), E = D.filter(function (d) { return d % 2 === odd }); if (E.length < 2 || E.length > 3) return null
      var parts = E.map(function (e) { var h = e === 0 ? 3 : 2; return [e, h, h * 2] })
      return mk('zu', f, { stem: card + '能组成多少个不同的三位' + (odd ? '单数' : '双数') + '？', ans: B.length, unit: '个', label: '能组成', suffix: ' 个。', sol: [['个位有要求，先放个位', (odd ? '单数的个位是单数，' : '双数的个位是双数，') + '这里能放 ' + E.join('、') + '。'], ['再放百位，0 不能放', parts.map(function (p) { return '个位放 ' + p[0] + '：百位有 ' + p[1] + ' 种，十位剩 2 种，' + p[1] + ' × 2 = ' + p[2] + '（个）' }).join('；') + '。'], ['加起来', parts.map(function (p) { return p[2] }).join(' + ') + ' = ' + B.length + '（个）。']], rows: 3, key: [D.join(''), odd].join() })
    }
    return mk('zu', f, { stem: card + '能组成' + (A.length > 9 ? '多少个' : '几个') + '不同的' + NW[n] + '？', ans: A.length, unit: '个', label: '能组成', suffix: ' 个。', sol: [
      ['先放最高位', P[0] + (zero ? '不能放 0，' : '每张都能放，') + '有 ' + c[0] + ' 种选法。'],
      ['再一位一位放', P.slice(1).map(function (p, i) { return p + '还剩 ' + c[i + 1] + ' 种' }).join('，') + (zero ? '（0 可以用了）' : '') + '。'],
      G.length <= 6 ? ['列一组看看', P[0] + '是 ' + fst + ' 的：' + G.join('、') + '，' + G.length + ' 个。别的数放' + P[0] + '，也是这么多。'] : ['一组有几个', P[0] + '定了，后面有 ' + c.slice(1).join(' × ') + ' = ' + g + '（个）。'],
      ['算一算', c.join(' × ') + ' = ' + A.length + '（个）。']], rows: L === 'L1' ? 2 : 3, key: D.join('') + ',' + n })
  }

  /* ---------- 第二招：数字能重复用 ---------- */
  function genChong(s) {
    var L = s.difficulty, f = L === 'L3' ? U.pick(['xiang', 'xiang', 'shu']) : U.pick(['shu', 'mima']), n = L === 'L1' ? 2 : 3, k = L === 'L1' ? R(3, 5) : L === 'L2' ? R(3, 4) : f === 'xiang' ? R(3, 5) : 5, D = digits(k, L === 'L1' ? R(0, 1) === 1 : R(0, 3) > 0), z = D[0] === 0, P = POS[n], c, i, A
    if (f === 'mima') {
      c = D.map(function () { return k }).slice(0, n); while (c.length < n) c.push(k)
      A = Math.pow(k, n)
      return mk('chong', f, { stem: '一把密码锁有' + CNN[n] + '位，每一位都可以拨 ' + D.join('、') + ' 里的任意一个，数字可以重复用。一共能设' + (A > 9 ? '多少种' : '几种') + '不同的密码？', ans: A, unit: '种', label: '一共', suffix: ' 种。', sol: [['看能不能重复', '可以重复，每一位都有 ' + k + ' 种拨法。' + (z ? '密码不是一个数，0 可以放第一位。' : '')], ['算一算', c.join(' × ') + ' = ' + A + '（种）。']], rows: 2, key: D.join('') + ',' + n })
    }
    c = P.map(function (_, i) { return i || !z ? k : k - 1 }); A = mul(c)
    var one = [P[0], (z ? '0 不能放第一，有 ' : '有 ') + c[0] + ' 种选法。'], two = ['能重复用', P.slice(1).join('、') + '都可以放 ' + D.join('、') + '，' + (n > 2 ? '各有 ' : '有 ') + k + ' 种选法。']
    if (f === 'xiang') {
      var d = [c[0], k - 1, k - 2], N = mul(d)
      return mk('chong', f, { stem: '用数字 ' + D.join('、') + ' 组成三位数，数字可以重复用。有相同数字的三位数（比如 ' + D[1] + D[1] + D[2] + '）一共有多少个？', ans: A - N, unit: '个', label: '一共有', suffix: ' 个。', sol: [['一共能组几个', '百位有 ' + c[0] + ' 种，十位、个位各有 ' + k + ' 种：' + c.join(' × ') + ' = ' + A + '（个）。'], ['数字都不同的', '百位有 ' + c[0] + ' 种，十位剩 ' + d[1] + ' 种，个位剩 ' + d[2] + ' 种：' + d.join(' × ') + ' = ' + N + '（个）。'], ['减一减', A + ' − ' + N + ' = ' + (A - N) + '（个）。']], rows: 3, key: D.join('') })
    }
    return mk('chong', f, { stem: '用数字 ' + D.join('、') + ' 组成' + NW[n] + '，数字可以重复用（比如 ' + String(D[1]).repeat(n) + '）。一共能组成' + (A > 9 ? '多少个' : '几个') + '？', ans: A, unit: '个', label: '一共', suffix: ' 个。', sol: [one, two, ['算一算', c.join(' × ') + ' = ' + A + '（个）。']], rows: L === 'L1' ? 2 : 3, key: D.join('') + ',' + n })
  }

  /* ---------- 第三招：谁先赢够就停 ---------- */
  function grow(W, a, b) { /* 从 a : b 往后的所有情况 */
    var o = []
    if (a < W && b < W) [['甲', a + 1, b], ['乙', a, b + 1]].forEach(function (x) { var k = grow(W, x[1], x[2]); o.push({ t: x[0], win: k.length ? '' : x[0], kids: k }) })
    return o
  }
  function leaves(F, d) { return F.reduce(function (o, n) { return o.concat(n.kids.length ? leaves(n.kids, d + 1) : [{ win: n.win, d: d + 1 }]) }, []) }
  function treeSVG(F, from, cls) { /* from：第几局开始 */
    var row = 0, max = 0, s = '', DX = 34, DY = 15
    function place(n, d) { max = Math.max(max, d); if (n.kids.length) { n.kids.forEach(function (c) { place(c, d + 1) }); n.y = (n.kids[0].y + n.kids[1].y) / 2 } else { n.y = 24 + row * DY; row++ } n.x = 16 + d * DX }
    F.forEach(function (n) { place(n, 0) })
    function draw(n) { n.kids.forEach(function (c) { s += '<path d="M' + (n.x + 7) + ' ' + n.y + 'L' + (c.x - 7) + ' ' + c.y + '" stroke="#111" stroke-width="0.9"/>'; draw(c) }); s += '<text x="' + n.x + '" y="' + (n.y + 3.8) + '" font-size="10.5" text-anchor="middle">' + n.t + '</text>' + (n.win ? '<text x="' + (n.x + 10) + '" y="' + (n.y + 3.4) + '" font-size="8.5" font-weight="700">' + n.win + '胜</text>' : '') }
    F.forEach(draw)
    for (var i = 0; i <= max; i++) s += '<text x="' + (16 + i * DX) + '" y="10" font-size="8" text-anchor="middle">第 ' + (from + i) + ' 局</text>'
    var h = 24 + row * DY - 4, w = 16 + max * DX + 34
    return U.svgBox(w, h, cls || '', 1.6, s).replace('<svg ', '<svg style="height:' + Math.round(h * 0.29) + 'mm;width:auto;max-height:none" ')
  }
  var JU = { 2: '三局两胜', 3: '五局三胜', 4: '七局四胜' }
  function genSai(s) {
    var L = s.difficulty, W = L === 'L1' ? R(2, 4) : R(3, 4), a = R(0, W - 1), b = R(0, W - 1), F = grow(W, a, b), V = leaves(F, 0), T = V.length, q = U.pick(['all', 'all', 'jia', 'yi', 'man']), dbl = a === b && T > 10
    if (T > 20 || (T > 10 && !dbl) || T < 3 || (L === 'L1' ? T > 4 : L === 'L2' ? T < 5 || T > 7 : T < 8)) return null
    if (dbl && q !== 'all') return null
    var full = 2 * W - 1, ok = V.filter(function (v) { return q === 'all' || (q === 'jia' && v.win === '甲') || (q === 'yi' && v.win === '乙') || (q === 'man' && v.d + a + b === full) }), n = ok.length
    if (n < 2 && L !== 'L1' || !n || n === T && q !== 'all') return null
    var now = a + b ? '现在' + (a ? '甲队赢了 ' + a + ' 局，' : '甲队一局没赢，') + (b ? '乙队赢了 ' + b + ' 局。' : '乙队一局没赢。') : '', from = a + b + 1
    var ask = q === 'all' ? (now ? '后面' : '') + '每局谁赢，一共有几种情况？' : q === 'man' ? '正好打满 ' + full + ' 局才分出胜负的，有几种情况？' : '最后' + (q === 'jia' ? '甲' : '乙') + '队胜的，有几种情况？'
    var sol = [['画树形图', '第 ' + from + ' 局起，每局不是甲赢就是乙赢，分两个叉。谁先赢够 ' + W + ' 局，就停下，不再往下画。']]
    if (dbl) sol.push(['先画一半', '第 ' + from + ' 局甲赢的，看图，有 ' + T / 2 + ' 种。乙赢的也一样多。'], ['算一算', T / 2 + ' × 2 = ' + T + '（种）。'])
    else sol.push(['数末尾', q === 'all' ? '停下来的地方有 ' + T + ' 个，就是 ' + T + ' 种。' : (q === 'man' ? '画到第 ' + full + ' 局的' : '末尾写「' + (q === 'jia' ? '甲' : '乙') + '胜」的') + '有 ' + n + ' 个，就是 ' + n + ' 种。'])
    return mk('sai', q, { stem: '甲队和乙队比赛，' + JU[W] + '：谁先赢 ' + W + ' 局谁就胜，比赛就结束，没有平局。' + now + ask, ans: n, unit: '种', label: '有', suffix: ' 种。', work: '画一画', sol: sol, rows: L === 'L1' ? 2 : 4, dia: treeSVG(dbl ? [F[0]] : F, from), key: [W, a, b].join() })
  }

  var TOPIC = {
    id: ID,
    no: '32',
    stage: 'L3A',
    name: '枚举：组数和比赛',
    lesson: {
      v2: true,
      type: 'method',
      title: '组数和比赛 · 方法讲解',
      goal: '能数清几张卡片组成多少个数，也能数清一场比赛有几种打法。',
      think: { q: '一个三位数，百位 = 十位 × 个位，比如 623。这样的三位数一共有多少个？', a: '23 个。百位 1 到 9，看每个数有几种「几 × 几」：1 有 1 种，2、3、5、7 各 2 种，4、9 各 3 种，6、8 各 4 种：1 + 2 × 4 + 3 × 2 + 4 × 2 = 23。' },
      sections: [
        { kind: 'hook', paras: ['「枚举法初步」学过摆两位数：按十位一组一组列，就不会漏。', '换成 0、1、2、3 四张卡片摆四位数，要写很多个。不全写出来，能数清吗？'], figHTML: slots(['千位', '百位', '十位', '个位'], ['？', '？', '？', '？']) },
        { kind: 'move', name: '最高位先放，0 不能放第一', tip: '0123 不是四位数，千位只能放 1、2、3。', steps: ['先放最高位，数有几种选法，0 不算。', '往后一位一位放，用掉一张少一种，0 可以用了。', '每一位的选法乘起来。'], pitfall: '只要单数或双数时，个位先放，再放最高位。', figHTML: slots(['千位', '百位', '十位', '个位'], ['3 种', '3 种', '2 种', '1 种']), variants: ['zu'] },
        { kind: 'move', name: '能不能重复用，分清楚', tip: '卡片用掉就没了；写数字、拨密码，可以重复用。', steps: ['看题：每张卡片用一次，还是可以重复用。', '可以重复：后面每一位的选法都一样多。', '问有相同数字的：用全部的，减去数字都不同的。'], pitfall: '组成三位数，0 不能放第一；密码的第一位可以是 0。', figHTML: slots(['百位', '十位', '个位'], ['3 种', '4 种', '4 种']), variants: ['chong'] },
        { kind: 'move', name: '谁先赢够就停，画树形图', tip: '五局三胜：谁先赢 3 局，就不用再打了。', steps: ['从还没打的那一局开始画，每局分两个叉。', '边画边数：谁赢够了，就停下，写上谁胜。', '数末尾有几个，就是几种。'], pitfall: '前面已经赢的局数，也要算进去。', figHTML: treeSVG(grow(2, 1, 0), 2), variants: ['sai'] },
        { kind: 'pick', rows: [['每张卡片只用一次', '最高位先放，0 不能放第一', ['zu']], ['数字可以重复用、密码锁', '能不能重复用，分清楚', ['chong']], ['三局两胜、五局三胜', '谁先赢够就停，画树形图', ['sai']]] },
        { kind: 'chant', chant: '最高位先放零靠边，用过没用看题面；先赢够的马上停，树形图上数末端。' }
      ]
    },
    variants: [
      { id: 'zu', setting: 'vZsZu', label: '卡片组数', idea: '先放最高位，0 不能放；再一位一位往后放，每一位的选法乘起来。', lessonOk: function (q) { return q.theme === 'zu' }, gen: U.retry(genZu) },
      { id: 'chong', setting: 'vZsChong', label: '数字可以重复用', idea: '可以重复用的，后面每一位的选法都一样多，不会越来越少。', lessonOk: function (q) { return q.theme === 'shu' }, gen: U.retry(genChong) },
      { id: 'sai', setting: 'vZsSai', label: '比赛有几种情况', idea: '每局分两个叉，谁先赢够局数就停下，最后数末尾有几个。', lessonOk: function (q) { return q.theme === 'all' }, gen: U.retry(genSai) }
    ],
    tools: { slots: slots },
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '组数和比赛 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics[ID] = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
