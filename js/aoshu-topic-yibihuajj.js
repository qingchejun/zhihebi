/**
 * 知识点「一笔画（进阶）」（二年级上 19，对照学而思大白本二年级第 5 讲 2、10～15；拆题笔记 docs/l2/二上-19-一笔画进阶.md）。
 * method 三招：至少几笔 = 单数点 ÷ 2（bi）；走遍所有路回到家，哪几段走两遍（you）；沿着棱爬，最多爬多远（leng）。
 * 图形工具借「一笔画」（topics.yibihua 的 _test）。邮递员：单数点两两配对，配对的路合起来最短，全部配法试一遍。
 * 独立自检 tools/check-aoshu-gen.js 的 checkYibihuajj（搜索最短走法、最长爬法）。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function T() { return root.SumSum.aoshu.topics.yibihua._test }
  function mk(v, o) { return U.makeQ('yibihuajj', v, o) }

  function genBi(s) {
    var d = s.difficulty, t = T(), g = d === 'L1' ? t.randG(R(2, 3), 3, 0.85, 0.45) : d === 'L2' ? t.randG(3, 3, 0.8, 0.5) : t.randG(3, 4, 0.8, 0.5)
    if (!g || g.edges.length < 6) return null
    var o = t.odds(g), n = o.length
    if (n < (d === 'L3' ? 6 : 4)) return null
    return mk('bi', {
      stem: '这个图不能一笔画成。每条线只画一次，至少要几笔才能画完？', fig: t.draw(g, 'fig-e2', 1.5), ans: n / 2, unit: '笔', label: '至少要', suffix: '笔。', work: '圈单数点',
      sol: [
        ['数一数', '每个点连着几条线：' + t.degSay(g) + '。单数点有 ' + n + ' 个：' + t.names(o) + '。'],
        ['想一想', '每一笔都有一个开头、一个结尾，最多用掉 2 个单数点。'],
        ['算一算', n + ' ÷ 2 = ' + n / 2 + '（笔）。'],
        ['小心陷阱', '不是有几个单数点就要几笔，一笔能管 2 个。']
      ], dia: t.draw(g, 'fig-e2', 1.1, { mark: true }), key: t.gkey(g)
    })
  }

  /* 街道图：r × c 的格子路，拿掉几段；横的每段长 w，竖的每段长 h */
  function street(r, c, drop) {
    var id = function (i, j) { return i * (c + 1) + j }, E = [], i, j
    for (i = 0; i <= r; i++) for (j = 0; j <= c; j++) { if (j < c) E.push([id(i, j), id(i, j + 1), 'w']); if (i < r) E.push([id(i, j), id(i + 1, j), 'h']) }
    while (drop--) E.splice(R(0, E.length - 1), 1)
    var pts = []
    for (i = 0; i <= r; i++) for (j = 0; j <= c; j++) pts.push([j * 40 + 14, i * 32 + 14])
    return { pts: pts, edges: E }
  }
  /* 单数点两两配对，走的重复路最短；返回 { len, segs 重复的段 } */
  function repeatMin(g, w, h) {
    var n = g.pts.length, D = [], N = [], i, j, k
    for (i = 0; i < n; i++) { D.push(new Array(n).fill(1e9)); N.push(new Array(n).fill(-1)); D[i][i] = 0 }
    g.edges.forEach(function (e) { var L = e[2] === 'w' ? w : h; D[e[0]][e[1]] = D[e[1]][e[0]] = L; N[e[0]][e[1]] = e[1]; N[e[1]][e[0]] = e[0] })
    for (k = 0; k < n; k++) for (i = 0; i < n; i++) for (j = 0; j < n; j++) if (D[i][k] + D[k][j] < D[i][j]) { D[i][j] = D[i][k] + D[k][j]; N[i][j] = N[i][k] }
    function best(o) {
      if (!o.length) return { len: 0, prs: [] }
      var b = null
      for (var x = 1; x < o.length; x++) { var r = best(o.slice(1, x).concat(o.slice(x + 1))), L = r.len + D[o[0]][o[x]]; if (!b || L < b.len) b = { len: L, prs: [[o[0], o[x]]].concat(r.prs) } }
      return b
    }
    var z = best(T().odds(g)), segs = []
    z.prs.forEach(function (p) { for (var a = p[0]; a !== p[1]; a = N[a][p[1]]) segs.push([a, N[a][p[1]]]) })
    return { len: z.len, segs: segs }
  }
  function genYou(s) {
    var d = s.difficulty, r = d === 'L1' ? 1 : 2, c = d === 'L1' ? R(2, 3) : d === 'L2' ? 2 : 3, g = street(r, c, d === 'L1' ? 0 : R(0, 2)), t = T()
    if (d === 'L1' && U.rand() < 0.4) g = street(2, 2, R(1, 2))
    if (!t.connected(g)) return null
    var o = t.odds(g), w = d === 'L1' ? R(1, 3) : R(1, 5), h = d === 'L1' ? w : R(1, 5)
    if (o.length < 2 || o.length > 6 || (d !== 'L1' && w === h) || t.deg(g).some(function (x) { return x === 1 })) return null
    var W = g.edges.filter(function (e) { return e[2] === 'w' }).length, H = g.edges.length - W, all = W * w + H * h, m = repeatMin(g, w, h), P = U.pick([['邮递员从邮局', '出发，走遍每条街送信，最后回到邮局'], ['洒水车从车库', '出发，给每条街洒水，最后回到车库'], ['小兵从大门', '出发，巡逻每条小路，最后回到大门']])
    if (W > 9 && w > 9 || H > 10 || W > 10) return null
    var home = R(0, g.pts.length - 1), say = w === h ? '每小段都是 ' + w + ' 千米' : '横的每小段 ' + w + ' 千米，竖的每小段 ' + h + ' 千米'
    return mk('you', {
      theme: String(o.length), stem: P[0] + ' ' + t.AZ[home] + ' ' + P[1] + '。' + say + '。至少要走几千米？', fig: t.draw(g, 'fig-e2', 1.5), ans: all + m.len, unit: '千米', label: '至少要走', suffix: '千米。',
      sol: [
        ['想一想', '要回到出发的地方，就不能有单数点。单数点有 ' + o.length + ' 个：' + t.names(o) + '，两两配成对，中间的路多走一遍，都变成双数点。'],
        ['第 1 步', '每段走一次：' + (w === h ? '一共 ' + (W + H) + ' 段，' + w + ' × ' + (W + H) : '横的 ' + W + ' 段、竖的 ' + H + ' 段，' + w + ' × ' + W + ' + ' + h + ' × ' + H) + ' = ' + all + '（千米）。'],
        ['第 2 步', '挑最短的配法，要走两遍的是 ' + m.segs.map(function (e) { return t.AZ[Math.min(e[0], e[1])] + t.AZ[Math.max(e[0], e[1])] }).join('、') + '（图上虚线），一共 ' + m.len + ' 千米。'],
        ['第 3 步', all + ' + ' + m.len + ' = ' + (all + m.len) + '（千米）。从哪儿出发都一样。']
      ], dia: t.draw(g, 'fig-e2', 1.1, { mark: true, extra: m.segs }), key: t.gkey(g) + ',' + w + ',' + h
    })
  }

  /* ---------- 沿着棱爬 ---------- */
  /* 立体图：长方体 a（长）b（宽，斜的）c（高）；三棱柱；四棱锥 */
  function solidSVG(kind, a, b, c, cls, k) {
    var s = '', L = function (p, q, hid) { s += '<path d="M' + p[0] + ' ' + p[1] + 'L' + q[0] + ' ' + q[1] + '" stroke="#000" stroke-width="' + (hid ? 1.1 : 1.7) + '"' + (hid ? ' stroke-dasharray="3 2.5"' : '') + '/>' }
    var txt = function (x, y, t) { s += '<text x="' + x + '" y="' + y + '" font-size="12" text-anchor="middle">' + t + '</text>' }
    if (kind === 'chang') {
      var A = 82, B = 26, C = 46, x = 16, y = 30, p = [[x, y], [x + A, y], [x + A, y + C], [x, y + C]], q = p.map(function (z) { return [z[0] + B, z[1] - 22] })
      L(p[0], p[1]); L(p[1], p[2]); L(p[2], p[3]); L(p[3], p[0]); L(q[0], q[1]); L(q[1], q[2]); L(q[2], q[3], 1); L(q[3], q[0], 1); L(p[0], q[0]); L(p[1], q[1]); L(p[2], q[2]); L(p[3], q[3], 1)
      txt(x + A / 2, y + C + 13, a); txt(x + A + B / 2 + 9, y + C - 5, b); txt(x - 8, y + C / 2 + 4, c)
      return U.svgBox(140, 96, cls, k, s)
    }
    if (kind === 'zhu') {
      var t = [[14, 24], [84, 24], [54, 8]], u = t.map(function (z) { return [z[0], z[1] + 54] })
      L(t[0], t[1]); L(t[1], t[2]); L(t[2], t[0]); L(u[0], u[1]); L(u[1], u[2], 1); L(u[2], u[0], 1); L(t[0], u[0]); L(t[1], u[1]); L(t[2], u[2], 1)
      txt(49, 91, a); txt(93, 55, c)
      return U.svgBox(106, 96, cls, k, s)
    }
    var ap = [62, 6], bs = [[12, 72], [86, 72], [112, 48], [38, 48]]
    L(bs[0], bs[1]); L(bs[1], bs[2]); L(bs[2], bs[3], 1); L(bs[3], bs[0], 1); bs.forEach(function (z, i) { L(ap, z, i === 3) })
    txt(49, 85, a); txt(26, 40, c)
    return U.svgBox(120, 90, cls, k, s)
  }
  function genLeng(s) {
    var d = s.difficulty, kind = d === 'L1' ? U.pick(['zheng', 'chang']) : d === 'L2' ? 'chang' : U.pick(['chang', 'zhu', 'zhui']), a, b, c, tot, cut, how, nm, eq
    if (kind === 'zheng') { a = b = c = R(1, 9); tot = 12 * a; cut = 3 * a; nm = '正方体'; eq = '12 条棱都是 ' + a + ' 厘米，一共 ' + (a === 1 ? '' : '10 × ' + a + ' + 2 × ' + a + ' = ') + tot }
    if (kind === 'chang') { a = R(4, 9); b = R(2, 6); c = R(2, 7); if (new Set([a, b, c]).size < (d === 'L3' ? 3 : 2) || a < b) return null; var S = a + b + c, m = Math.min(a, b, c); tot = 4 * S; cut = 3 * m; nm = '长方体'; eq = '长、宽、高各 4 条：' + a + ' + ' + b + ' + ' + c + ' = ' + S + '，4 个 ' + S + ' 是 ' + tot }
    if (kind === 'zhu') { a = R(2, 9); c = R(2, 9); if (a === c) return null; tot = 6 * a + 3 * c; cut = 2 * Math.min(a, c); nm = '三棱柱' ; eq = '上下两个三角形有 6 条棱，竖的有 3 条：' + a + ' × 6 + ' + c + ' × 3 = ' + tot }
    if (kind === 'zhui') { a = R(2, 8); c = R(a, 9); if (a === c) return null; tot = 4 * a + 4 * c; cut = a; nm = '四棱锥'; eq = '底面有 4 条棱，斜的有 4 条：' + a + ' × 4 + ' + c + ' × 4 = ' + tot }
    var n = kind === 'zhui' ? 4 : kind === 'zhu' ? 6 : 8, rm = (n - 2) / 2, small = cut / rm
    var size = kind === 'zheng' ? '每条棱长 ' + a + ' 厘米' : kind === 'chang' ? '长 ' + a + ' 厘米、宽 ' + b + ' 厘米、高 ' + c + ' 厘米' : kind === 'zhu' ? '上下两个三角形的边都是 ' + a + ' 厘米，竖着的棱都是 ' + c + ' 厘米' : '底面是正方形，每边 ' + a + ' 厘米，斜着的棱都是 ' + c + ' 厘米'
    return mk('leng', {
      theme: kind, stem: '用铁丝做一个' + nm + '架子，' + size + '。一只蚂蚁沿着铁丝爬，每条棱最多爬一次，最多能爬几厘米？', fig: solidSVG(kind === 'zheng' ? 'chang' : kind, a, b, c, 'fig-e2', 1.5), ans: tot - cut, unit: '厘米', label: '最多能爬', suffix: '厘米。',
      sol: [
        ['想一想', (kind === 'zhui' ? '底面 4 个角都连着 3 条棱，是单数点；最上面的尖连着 4 条，是双数点。' : '每个角都连着 3 条棱，' + n + ' 个角都是单数点。') + '一笔最多留 2 个单数点。'],
        ['第 1 步', '去掉一条两头都是单数点的棱，少 2 个单数点。' + n + ' 个变成 2 个，要去掉 ' + rm + ' 条，挑' + (kind === 'zhui' ? '底面的边（斜的棱有一头是双数点，去掉没用）' : '最短的') + '。'],
        ['第 2 步', eq + '（厘米）。'],
        ['第 3 步', '去掉 ' + rm + ' 条 ' + small + ' 厘米的：' + tot + ' − ' + cut + ' = ' + (tot - cut) + '（厘米）。']
      ], key: kind + ':' + [a, b || 0, c].join(',')
    })
  }

  function demo() { var g = street(1, 2, 0); return T().draw(g, 'fig-e2', 1.1, { mark: true, extra: [[1, 4]] }) }

  var TOPIC = {
    id: 'yibihuajj',
    no: '19',
    stage: 'L2A',
    name: '一笔画（进阶）',
    adv: true,
    lesson: {
      v2: true,
      type: 'method',
      title: '一笔画（进阶） · 方法讲解',
      goal: '画不成一笔时，知道至少要几笔；走遍所有路回到家，知道哪几段走两遍最省。',
      think: {
        q: '一个图有 10 个单数点，至少要几笔？要是允许添线，至少添几条能一笔画成？',
        a: '10 ÷ 2 = 5 笔。添线时留下 2 个单数点就行：(10 − 2) ÷ 2 = 4 条。4 条线正好把 5 笔连成 1 笔！'
      },
      sections: [
        {
          kind: 'hook',
          paras: ['「一笔画」和「添线和过桥」里，单数点是 0 个或 2 个才画得成。要是单数点更多，又一定要走完，怎么办？', '邮递员每条街都要走到，还得回邮局。有些街只好走两遍。走哪几条两遍，路最短？'],
          figHTML: root.SumSum.aoshu.topics.yibihua ? demo() : ''
        },
        {
          kind: 'move',
          name: '至少几笔 = 单数点 ÷ 2',
          tip: '一笔有两头，一头管一个单数点。',
          steps: ['圈出所有单数点。', '两个两个地分，分几组就至少要几笔。'],
          pitfall: '单数点是 0 个时也要 1 笔，不是 0 笔。',
          variants: ['bi']
        },
        {
          kind: 'move',
          name: '单数点两两配对，中间的路走两遍',
          tip: '回到家，一个单数点都不能留。',
          steps: ['圈出单数点，两两配成对。', '配对的两点中间那段路，多走一遍。', '换几种配法，挑加起来最短的。'],
          pitfall: '别只配最近的一对，剩下的一对可能会很远，要看加起来的总路程。',
          variants: ['you']
        },
        {
          kind: 'move',
          name: '去掉最短的几条，剩下一笔爬完',
          tip: '每条最多爬一次，又想爬得最远，就丢掉最短的。',
          steps: ['数一数有几个角是单数点。', '去掉一条两头都是单数点的棱，少 2 个单数点。', '留下 2 个就停，去掉的都挑短的。'],
          pitfall: '长方体 8 个角都是单数点，去掉 3 条就够，不用去掉 4 条。',
          variants: ['leng']
        },
        {
          kind: 'pick',
          rows: [
            ['至少几笔画完', '至少几笔 = 单数点 ÷ 2', ['bi']],
            ['每条路都要走到，还要回家', '单数点两两配对，中间的路走两遍', ['you']],
            ['不许重复，最多爬多远', '去掉最短的几条，剩下一笔爬完', ['leng']]
          ]
        },
        { kind: 'chant', chant: '单数点儿两两分，几对就是几笔成；回家配对走两遍，爬远就把短的扔。' }
      ]
    },
    variants: [
      { id: 'bi', setting: 'vYjjBi', label: '至少几笔', idea: '每一笔有一个开头一个结尾，能管两个单数点，单数点两个一组，几组就是几笔。', gen: U.retry(genBi) },
      { id: 'you', setting: 'vYjjYou', label: '走遍街道回到家', idea: '回到出发点不能留单数点，把单数点两两配对，配对的路多走一遍，挑总数最短的配法。', gen: U.retry(genYou) },
      { id: 'leng', setting: 'vYjjLeng', label: '沿着棱爬', idea: '去掉一条两头都是单数点的棱就少两个单数点，留下两个就行，去掉的都挑最短的。', lessonOk: function (q) { return q.theme === 'chang' || q.theme === 'zheng' }, gen: U.retry(genLeng) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '一笔画（进阶）练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  TOPIC._test = { street: street, repeatMin: repeatMin, solidSVG: solidSVG }
  root.SumSum.aoshu.topics.yibihuajj = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
