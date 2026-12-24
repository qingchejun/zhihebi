/**
 * 知识点「一笔画：添线和过桥」（二年级上 18，对照学而思秘籍 3 级第 10 讲例 3～5、练 7、10、12～14、18；拆题笔记 docs/l2/二上-18-一笔画添线和过桥.md）。
 * method 两招：两个单数点之间添一条、去一条（tian 选添哪条或去哪条、shao 至少添几条）；岛变成点、桥变成线（qiao 过桥、men 展厅过门）。
 * 图形工具借「一笔画」（topics.yibihua 的 _test）。独立自检 tools/check-aoshu-gen.js 的 checkYibihua2。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var CIRC = ['①', '②', '③', '④']
  function T() { return root.SumSum.aoshu.topics.yibihua._test }
  function mk(v, o) { return U.makeQ('yibihua2', v, o) }

  function has(g, a, b) { return g.edges.some(function (e) { return (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a) }) }
  function pickG(s, want) {
    var d = s.difficulty, g = d === 'L1' ? T().randG(U.pick([2, 3]), 3, 0.85, 0.4) : d === 'L2' ? T().randG(3, 3, 0.78, 0.35) : T().randG(3, 4, 0.75, 0.35)
    return g && g.edges.length > 5 && want.indexOf(T().odds(g).length) >= 0 ? g : null
  }

  /* 有 4 个单数点：添一条（或去一条）变成 2 个。四个选项只有一个对 */
  function genTian(s) {
    var g = pickG(s, [4]), t = T(), cut = s.difficulty !== 'L1' && U.rand() < 0.45, i, j, good = [], badp = [], mid = []
    if (!g) return null
    var o = t.odds(g)
    function ok(a, b) { return o.indexOf(a) >= 0 && o.indexOf(b) >= 0 }
    if (cut) {
      g.edges.forEach(function (e) {
        var h = { pts: g.pts, edges: g.edges.filter(function (x) { return x !== e }) }
        if (ok(e[0], e[1])) { if (t.connected(h)) good.push(e) } else badp.push(e)
      })
    } else {
      for (i = 0; i < g.pts.length; i++) for (j = i + 1; j < g.pts.length; j++) {
        if (has(g, i, j)) continue
        /* 中间压着别的点的不出，添的线说不清 */
        var on = g.pts.some(function (p, k) { return k !== i && k !== j && Math.abs((g.pts[j][0] - g.pts[i][0]) * (p[1] - g.pts[i][1]) - (g.pts[j][1] - g.pts[i][1]) * (p[0] - g.pts[i][0])) < 1 && Math.min(g.pts[i][0], g.pts[j][0]) <= p[0] && p[0] <= Math.max(g.pts[i][0], g.pts[j][0]) && Math.min(g.pts[i][1], g.pts[j][1]) <= p[1] && p[1] <= Math.max(g.pts[i][1], g.pts[j][1]) })
        if (on) continue
        ;(ok(i, j) ? good : badp).push([i, j])
      }
    }
    if (!good.length || badp.length < 3) return null
    var A = U.pick(good), bs = U.shuffled(badp).slice(0, 3)
    mid = U.shuffled([A].concat(bs))
    var no = CIRC[mid.indexOf(A)], nm = function (e) { return t.AZ[e[0]] + t.AZ[e[1]] }, rest = o.filter(function (x) { return A.indexOf(x) < 0 })
    var h = cut ? { pts: g.pts, edges: g.edges.filter(function (x) { return x !== A }) } : g
    return mk('tian', {
      theme: cut ? 'qu' : 'tian', stem: (cut ? '这个图不能一笔画成。去掉哪一条线，剩下的就能一笔画成？' : '这个图不能一笔画成。在哪两个点之间添一条线，就能一笔画成？') + mid.map(function (e, k) { return CIRC[k] + (cut ? nm(e) : t.AZ[e[0]] + ' 和 ' + t.AZ[e[1]]) }).join('　'),
      fig: t.draw(g, 'fig-e2', 1.5), ans: no, label: '是', work: '圈单数点',
      sol: [
        ['数一数', '单数点有 4 个：' + t.names(o) + '。要变成 2 个，就得让两个单数点变成双数点。'],
        ['想一想', (cut ? '去掉一条线，它两头的点各少 1 条；' : '添一条线，两头的点各多 1 条；') + '单数变双数，双数变单数。所以这条线两头都得是单数点。'],
        ['选一选', nm(A) + ' 两头都是单数点。' + (cut ? '去掉' : '添上') + '以后只剩 ' + t.names(rest) + ' 两个单数点，能画了。']
      ], dia: t.draw(h, 'fig-e2', 1.1, cut ? { mark: true } : { extra: [A] }), key: (cut ? 'qu' : 'tian') + t.gkey(g) + mid.map(nm).join('')
    })
  }
  /* 至少添几条 */
  function genShao(s) {
    var d = s.difficulty, g = pickG(s, d === 'L1' ? [4, 6] : d === 'L2' ? [4, 6] : [6, 8]), t = T(), back = d !== 'L1' && U.rand() < 0.4
    if (!g) return null
    var o = t.odds(g), n = o.length, ans = back ? n / 2 : (n - 2) / 2
    return mk('shao', {
      theme: back ? 'back' : 'pen', stem: back ? '在点和点之间添线（可以画弯的），想从一个点开始一笔画完，最后还回到这个点，至少要添几条线？' : '在点和点之间添线（可以画弯的），至少添几条，才能一笔画成？', fig: t.draw(g, 'fig-e2', 1.5), ans: ans, unit: '条', label: '至少添', suffix: '条。', work: '圈单数点',
      sol: [
        ['数一数', '单数点有 ' + n + ' 个：' + t.names(o) + '。'],
        ['想一想', '在两个单数点之间添一条线，就少 2 个单数点。' + (back ? '还要回到开头，单数点要变成 0 个。' : '留下 2 个单数点就够了，一个开头，一个结尾。')],
        ['算一算', back ? n + ' 个单数点，两个两个地连：' + n + ' ÷ 2 = ' + ans + '（条）。' : '要去掉 ' + n + ' − 2 = ' + (n - 2) + ' 个：' + (n - 2) + ' ÷ 2 = ' + ans + '（条）。']
      ], dia: t.draw(g, 'fig-e2', 1.1, { mark: true }), key: (back ? 'b' : 'p') + t.gkey(g)
    })
  }

  /* ---------- 过桥 ---------- */
  /* 岛的位置固定，桥 = 两个岛之间 1～2 条线 */
  var ISL = { 3: [[34, 26], [150, 26], [92, 96]], 4: [[34, 26], [160, 26], [34, 100], [160, 100]], 5: [[34, 26], [170, 26], [102, 64], [34, 104], [170, 104]] }
  function islandSVG(n, br, cls, k) {
    var P = ISL[n], s = '', cnt = {}
    br.forEach(function (b) {
      var key = b.join(), tot = br.filter(function (x) { return x.join() === key }).length, i = cnt[key] = (cnt[key] || 0) + 1
      var a = P[b[0]], c = P[b[1]], dx = c[0] - a[0], dy = c[1] - a[1], L = Math.sqrt(dx * dx + dy * dy), nx = -dy / L, ny = dx / L, off = tot === 1 ? 0 : (i - 1.5) * 15
      var dd = ' d="M' + (a[0] + nx * off).toFixed(1) + ' ' + (a[1] + ny * off).toFixed(1) + 'L' + (c[0] + nx * off).toFixed(1) + ' ' + (c[1] + ny * off).toFixed(1) + '"'
      s += '<path class="br" data-b="' + b.join('') + '"' + dd + ' stroke="#000" stroke-width="7.5"/><path' + dd + ' stroke="#fff" stroke-width="4.8"/>'
    })
    P.forEach(function (p, i) { s += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="24" ry="17" fill="#e6e6e6" stroke="#000" stroke-width="1.5"/><text x="' + p[0] + '" y="' + (p[1] + 5) + '" font-size="14" text-anchor="middle">' + 'ABCDE'[i] + '</text>' })
    return U.svgBox(n === 5 ? 204 : n === 4 ? 194 : 184, n === 3 ? 118 : 126, cls, k, s)
  }
  function answerRoute(o, nm, any) { return o.length === 0 ? '能，' + any : o.length === 2 ? '能，' + nm(o[0]) + ' 或 ' + nm(o[1]) : '不能' }
  function genQiao(s) {
    var d = s.difficulty, n = d === 'L1' ? 3 : d === 'L2' ? 4 : U.pick([4, 5]), m = d === 'L1' ? R(4, 5) : d === 'L2' ? R(5, 7) : R(7, 8), br = [], c = {}, i, tries = 0
    while (br.length < m && tries++ < 80) { var a = R(0, n - 2), b = R(a + 1, n - 1), z = a + '' + b; if (n === 5 && (z === '04' || z === '13')) continue; if (n === 4 && (z === '03' || z === '12') && (c['03'] || c['12'])) continue; if ((c[z] || 0) >= 2) continue; c[z] = (c[z] || 0) + 1; br.push([a, b]) }
    if (br.length < m) return null
    var g = { pts: ISL[n], edges: br }, t = T()
    if (!t.connected(g)) return null
    var o = t.odds(g)
    if (o.length > 2 && U.rand() < 0.4) return null
    var nm = function (i) { return 'ABCDE'[i] }, A = answerRoute(o, nm, '哪个岛都行'), p = o.length <= 2 && t.euler(g)
    return mk('qiao', {
      theme: o.length > 2 ? 'no' : 'yes', stem: '小岛之间有几座桥。能不能每座桥都正好走一次？要是能，从哪个岛出发？', fig: islandSVG(n, br, 'fig-e3', 1.4), ans: A, fields: ['能不能', ['从哪儿出发', 'wide']],
      sol: [
        ['变一变', '岛有多大没关系，把每个岛缩成一个点，每座桥画成一条线，就是一笔画。'],
        ['数一数', '每个岛连着几座桥：' + t.degSay(g) .replace(/条/g, '座') + '。单数的有 ' + o.length + ' 个' + (o.length ? '：' + o.map(nm).join('、') : '') + '。'],
        ['判断', o.length > 2 ? '单数点比 2 个多，不能一次走完。' : (o.length ? '正好 2 个，从其中一个出发，到另一个结束。' : '一个也没有，从哪个岛出发都行，最后回到原来的岛。') + '这样走：' + t.pathSay(p) + '。']
      ], last: o.length > 2 ? '不能。' : '能，' + (o.length ? '从 ' + nm(o[0]) + ' 或 ' + nm(o[1]) + ' 出发。' : '从哪个岛出发都行。'), key: n + ':' + br.map(function (b) { return b.join('') }).sort().join('.')
    })
  }

  /* ---------- 展厅过门：r × c 个房间，外面也是一个点 ---------- */
  function roomSVG(r, c, doors, cls, k) {
    var w = 44, h = 34, s = '', x0 = 22, y0 = 18, g = 12
    /* 墙先画满，再在有门的地方盖一段白 */
    for (var i = 0; i <= r; i++) s += '<path d="M' + x0 + ' ' + (y0 + i * h) + 'h' + c * w + '" stroke="#000" stroke-width="2.2"/>'
    for (var j = 0; j <= c; j++) s += '<path d="M' + (x0 + j * w) + ' ' + y0 + 'v' + r * h + '" stroke="#000" stroke-width="2.2"/>'
    doors.forEach(function (d) { /* d = [方向 h 横墙 / v 竖墙, 第几条, 第几段] */
      var hz = d[0] === 'h', x = hz ? x0 + d[2] * w + (w - g) / 2 : x0 + d[1] * w - 2.5, y = hz ? y0 + d[1] * h - 2.5 : y0 + d[2] * h + (h - g) / 2
      s += '<rect class="door" data-d="' + d.join('') + '" x="' + x + '" y="' + y + '" width="' + (hz ? g : 5) + '" height="' + (hz ? 5 : g) + '" fill="#fff"/>'
      s += hz ? '<path d="M' + x + ' ' + (y - 1) + 'v7m' + g + ' -7v7" stroke="#000" stroke-width="1.2"/>' : '<path d="M' + (x - 1) + ' ' + y + 'h7m-7 ' + g + 'h7" stroke="#000" stroke-width="1.2"/>'
    })
    for (i = 0; i < r * c; i++) s += '<text x="' + (x0 + (i % c) * w + w / 2) + '" y="' + (y0 + Math.floor(i / c) * h + h / 2 + 5) + '" font-size="13" text-anchor="middle">' + 'ABCDEF'[i] + '</text>'
    s += '<text x="' + (x0 + c * w + 20) + '" y="' + (y0 + r * h + 8) + '" font-size="11" text-anchor="middle">外面</text>'
    return U.svgBox(x0 + c * w + 40, y0 * 2 + r * h, cls, k, s)
  }
  /* 门两边是哪两个房间；外面 = r·c */
  function sides(r, c, d) {
    var out = r * c, id = function (i, j) { return i < 0 || j < 0 || i >= r || j >= c ? out : i * c + j }
    return d[0] === 'h' ? [id(d[1] - 1, d[2]), id(d[1], d[2])] : [id(d[2], d[1] - 1), id(d[2], d[1])]
  }
  function genMen(s) {
    var d = s.difficulty, r = d === 'L1' ? 1 : 2, c = d === 'L1' ? 3 : d === 'L2' ? 2 : 3, all = [], i, j
    for (i = 0; i <= r; i++) for (j = 0; j < c; j++) all.push(['h', i, j])
    for (j = 0; j <= c; j++) for (i = 0; i < r; i++) all.push(['v', j, i])
    var m = d === 'L1' ? R(4, 6) : d === 'L2' ? R(5, 8) : R(7, 11), ds = U.shuffled(all).slice(0, m), t = T(), E = ds.map(function (x) { return sides(r, c, x) }), n = r * c + 1
    var g = { pts: new Array(n).join(',').split(','), edges: E }
    if (!t.connected(g)) return null
    var o = t.odds(g)
    if (o.length > 2 && U.rand() < 0.5) return null
    var nm = function (i) { return i === n - 1 ? '外面' : 'ABCDEF'[i] }, D = t.deg(g), A = answerRoute(o, nm, '哪里都行'), p = o.length <= 2 && t.euler(g)
    return mk('men', {
      theme: o.length > 2 ? 'no' : 'yes', stem: '展厅有几个房间，墙上的缺口是门。能不能每扇门都正好走一次？要是能，从哪里出发？（外面也可以）', fig: roomSVG(r, c, ds, 'fig-e3', 1.6), ans: A, fields: ['能不能', ['从哪儿出发', 'wide']],
      sol: [
        ['变一变', '每个房间是一个点，外面也是一个点；每扇门是一条线，连着门两边的地方。'],
        ['数一数', '几扇门：' + D.map(function (x, i) { return nm(i) + ' ' + x }).join('，') + '。单数的有 ' + o.length + ' 个' + (o.length ? '：' + o.map(nm).join('、') : '') + '。'],
        ['判断', o.length > 2 ? '单数点比 2 个多，不能一次走完。' : (o.length ? '正好 2 个，从其中一个出发，到另一个结束。' : '一个也没有，从哪里出发都行，最后回到原来的地方。') + '这样走：' + p.map(nm).join('→') + '。'],
        ['小心陷阱', '别忘了「外面」也要数：通到外面的门有 ' + D[n - 1] + ' 扇。']
      ], last: o.length > 2 ? '不能。' : '能，' + (o.length ? '从' + nm(o[0]) + '或' + nm(o[1]) + '出发。' : '从哪里出发都行。'), key: r + 'x' + c + ':' + ds.map(function (x) { return x.join('') }).sort().join('.')
    })
  }

  var TOPIC = {
    id: 'yibihua2',
    no: '18',
    stage: 'L2A',
    name: '一笔画：添线和过桥',
    lesson: {
      v2: true,
      type: 'method',
      title: '添线和过桥 · 方法讲解',
      goal: '画不成的图，知道添哪条、去哪条就能画成；过桥、过门的问题，会变成一笔画来想。',
      think: {
        q: '七座桥的那个城市（A 连 5 座，B、C、D 各连 3 座），再造 1 座桥就能一次走完了吗？造在哪儿？',
        a: '能。4 个地方都是单数点，在随便哪两个之间再造 1 座，就只剩 2 个单数点了。'
      },
      sections: [
        {
          kind: 'hook',
          paras: ['三百年前，有座城市有两个小岛、七座桥。人们都想散步时把七座桥各走一次，谁也没成功。', '数学家欧拉没有去走，他只画了 4 个点、7 条线，就知道答案了。你能猜到他怎么想的吗？'],
          figHTML: islandSVG(4, [[0, 1], [0, 1], [0, 2], [0, 3], [1, 3], [2, 3], [0, 2]], 'fig-e3', 0.95)
        },
        {
          kind: 'move',
          name: '两个单数点之间，添一条或去一条',
          tip: '一条线动两头：单数变双数，双数变单数。',
          steps: ['圈出所有单数点，有几个？', '挑两个单数点，在中间添一条线，或者把中间的线去掉。', '每动一条，就少 2 个单数点，剩 2 个就能画了。'],
          pitfall: '要是有一头是双数点，它会变成单数点，等于白忙。',
          variants: ['tian', 'shao']
        },
        {
          kind: 'move',
          name: '岛变成点，桥变成线',
          tip: '岛多大、房间多大都没关系，只看谁和谁连着。',
          steps: ['每个岛、每个房间写成一个点；过门的题，外面也是一个点。', '每座桥、每扇门画成一条线。', '数单数点：0 个、2 个能走，2 个时从单数点出发。'],
          pitfall: '两个岛之间有两座桥，就要画两条线，别只画一条。',
          variants: ['qiao', 'men']
        },
        {
          kind: 'pick',
          rows: [
            ['图画不成，想让它画得成', '两个单数点之间，添一条或去一条', ['tian', 'shao']],
            ['过桥、过门、走遍街道', '岛变成点，桥变成线', ['qiao', 'men']]
          ]
        },
        { kind: 'chant', chant: '添线去线找两头，都是单数才动手；岛变点来桥变线，数完单数再去走。' }
      ]
    },
    variants: [
      { id: 'tian', setting: 'vYb2Tian', label: '添哪条、去哪条', idea: '先圈出单数点，添的或去的那条线两头都要是单数点，这样一次就少两个单数点。', lessonOk: function (q) { return q.theme === 'tian' }, gen: U.retry(genTian) },
      { id: 'shao', setting: 'vYb2Shao', label: '至少添几条', idea: '每添一条线能少两个单数点，留下两个就能画成；要回到开头，一个也不能留。', lessonOk: function (q) { return q.theme === 'pen' }, gen: U.retry(genShao) },
      { id: 'qiao', setting: 'vYb2Qiao', label: '过桥', idea: '把岛缩成点、桥画成线，数每个岛连着几座桥，单数的是 0 个或 2 个就能走。', lessonOk: function (q) { return q.theme === 'yes' }, gen: U.retry(genQiao) },
      { id: 'men', setting: 'vYb2Men', label: '过门', idea: '每个房间是一个点，外面也是一个点，每扇门是一条线，再数单数点有几个。', lessonOk: function (q) { return q.theme === 'yes' }, gen: U.retry(genMen) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '添线和过桥练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  TOPIC._test = { islandSVG: islandSVG, roomSVG: roomSVG }
  root.SumSum.aoshu.topics.yibihua2 = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
