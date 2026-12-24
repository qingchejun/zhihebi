/**
 * 知识点「找次品」（二年级下 18，对照学而思秘籍 4 级第 19 讲例 3，练 5、7、11、16；拆题笔记 docs/l2/二下-18-找次品.md）。
 * method 两招：分三堆，称两堆，轻的（重的）在哪堆（yi 称一次、er 称两次）；称一次最多能管 3 份，数一数至少称几次（ci）。编号称、分箩筐以后再拆。
 * 独立自检 tools/check-aoshu-gen.js 的 checkCipin。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('cipin', v, o) }
  /* 天平：tilt = -1 左低，0 平，1 右低 */
  function scale(L, Rt, tilt, cls) {
    var a = 27 + (tilt < 0 ? 7 : tilt > 0 ? -7 : 0), b = 27 + (tilt > 0 ? 7 : tilt < 0 ? -7 : 0), wL = Math.max(34, L.length * 9), wR = Math.max(34, Rt.length * 9)
    function pan(x, y, w, t) { return '<path d="M' + x + ' ' + y + 'v-5" stroke="#000" stroke-width="1.4"/><path d="M' + (x - w / 2) + ' ' + (y - 5) + 'h' + w + '" stroke="#000" stroke-width="2.2"/><text x="' + x + '" y="' + (y - 9) + '" font-size="12" text-anchor="middle">' + t + '</text>' }
    return U.svgBox(190, 54, cls || 'fig-e1', 1.35, '<g class="tian" data-t="' + tilt + '"><path d="M45 ' + a + 'L145 ' + b + '" stroke="#000" stroke-width="1.8"/><path d="M95 27L87 52H103Z" fill="#fff" stroke="#000" stroke-width="1.2"/></g>' + pan(45, a, wL, L) + pan(145, b, wR, Rt))
  }
  function rg(a, b) { return a === b ? a + '' : a + (b - a > 1 ? '～' : '、') + b }
  var TH = [['乒乓球', '个'], ['珠子', '颗'], ['零件', '个'], ['硬币', '枚']]
  function head(N, t, q) { return N + ' ' + t[1] + '样子一样的' + t[0] + '，编成 1～' + N + ' 号，其中 1 ' + t[1] + '是次品，比别的' + (q ? '轻' : '重') + '一点。' }
  /* 称 A 组和 B 组，次品在 w；q = true 次品轻。低的一边重 */
  function tiltOf(A, B, w, q) { var inA = w >= A[0] && w <= A[1], inB = w >= B[0] && w <= B[1]; return !inA && !inB ? 0 : (inA !== q ? -1 : 1) }
  function word(t) { return t === 0 ? '天平平了' : t < 0 ? '左边低' : '右边低' }
  function why(A, B, C, t, q) { return t === 0 ? '天平平了，两边都没有次品，次品在没称的里面。' : '次品' + (q ? '轻，在高的那边：' : '重，在低的那边：') + (t < 0 ? (q ? '右边。' : '左边。') : (q ? '左边。' : '右边。')) }

  function split(N) { var k = Math.floor((N + 1) / 3); return N - 2 * k > 0 ? k : 0 }
  function genYi(s) {
    var d = s.difficulty, N = d === 'L1' ? U.pick([3, 6, 9]) : d === 'L2' ? U.pick([5, 6, 7, 8, 9, 10, 12]) : R(10, 27), k = split(N); if (!k) return null
    var q = U.rand() < 0.5, t = U.pick(TH), o = U.shuffled([0, 1, 2]), sz = [k, k, k]; sz[o[2]] = N - 2 * k
    var G = [], c = 1; for (var i = 0; i < 3; i++) { G.push([c, c + sz[i] - 1]); c += sz[i] }
    var A = G[o[0]], B = G[o[1]], C = G[o[2]], w = R(1, N), T = tiltOf(A, B, w, q), z = T === 0 ? C : (T < 0) !== q ? A : B, one = z[0] === z[1]
    return mk('yi', { theme: T === 0 ? 'ping' : 'xie', stem: head(N, t, q) + '把 ' + rg(A[0], A[1]) + ' 号放在天平左边，' + rg(B[0], B[1]) + ' 号放在右边，' + word(T) + '。次品是几号？' + (one ? '' : '（写出在哪几号里）'), fig: scale(rg(A[0], A[1]), rg(B[0], B[1]), T), ans: rg(z[0], z[1]), unit: '', label: one ? '次品是' : '次品在', suffix: one ? '号。' : '号里。', work: '想一想', sol: [['看天平', why(A, B, C, T, q)], ['定下来', T === 0 ? '没称的是 ' + rg(C[0], C[1]) + ' 号。' : '那边是 ' + rg(z[0], z[1]) + ' 号。'], ['小窍门', '称 1 次，' + N + ' ' + t[1] + '里只剩 ' + (z[1] - z[0] + 1) + ' ' + t[1] + '要找。']], key: [N, q, A, B, T] + t[0] })
  }
  function genEr(s) {
    var d = s.difficulty, N = d === 'L1' ? U.pick([4, 6, 9]) : d === 'L2' ? R(6, 9) : U.pick([8, 9, 9]), k = split(N), q = U.rand() < 0.5, t = U.pick(TH), sz = U.shuffled([k, k, N - 2 * k]), G = [], c = 1, i, w = R(1, N)
    if (d === 'L3') q = U.rand() < 0.5
    for (i = 0; i < 3; i++) { G.push([c, c + sz[i] - 1]); c += sz[i] }
    var pr = sz[0] === sz[1] ? [0, 1, 2] : sz[1] === sz[2] ? [1, 2, 0] : [0, 2, 1], A = G[pr[0]], B = G[pr[1]], C = G[pr[2]], T = tiltOf(A, B, w, q), z = T === 0 ? C : (T < 0) !== q ? A : B, m = z[1] - z[0] + 1
    if (m < 2 || m > 3) return null
    var a = z[0], b = z[0] + 1; if (m === 3 && U.rand() < 0.5) b = z[1]
    var T2 = tiltOf([a, a], [b, b], w, q), ans = T2 === 0 ? [z[0], z[0] + 1, z[1]].filter(function (x) { return x !== a && x !== b })[0] : (T2 < 0) !== q ? a : b
    if (ans !== w) return null
    return mk('er', { theme: m + '' + T2, stem: head(N, t, q) + '第一次：' + rg(A[0], A[1]) + ' 号放左边，' + rg(B[0], B[1]) + ' 号放右边，' + word(T) + '。第二次：' + a + ' 号放左边，' + b + ' 号放右边，' + word(T2) + '。次品是几号？', ans: w, unit: '号', label: '次品是', suffix: '号。', work: '想一想', sol: [['看第一次', why(A, B, C, T, q) + '也就是在 ' + rg(z[0], z[1]) + ' 号里。'], ['看第二次', T2 === 0 ? a + ' 号和 ' + b + ' 号一样重，都不是。剩下的 ' + ans + ' 号就是次品。' : why([a, a], [b, b], null, T2, q) + '是 ' + ans + ' 号。']], dia: scale(rg(A[0], A[1]), rg(B[0], B[1]), T) + scale(a + '', b + '', T2), key: [N, q, A, B, a, b, T, T2] + t[0] })
  }
  function need(n) { var k = 0, m = 1; while (m < n) { m *= 3; k++ } return k }
  function genCi(s) {
    var d = s.difficulty, q = U.rand() < 0.5, t = U.pick(TH), f = U.pick(d === 'L1' ? ['ci', 'dui'] : d === 'L2' ? ['ci', 'duo', 'dui'] : ['ci', 'duo', 'dui', 'dui']), N, k
    if (f === 'duo') { k = d === 'L2' ? 2 : R(2, 3); return mk('ci', { theme: f, stem: '有一些样子一样的' + t[0] + '，其中 1 ' + t[1] + '是次品，比别的' + (q ? '轻' : '重') + '。用天平称 ' + k + ' 次，就一定能找出次品，最多可以有几' + t[1] + t[0] + '？', ans: Math.pow(3, k), unit: t[1], label: '最多有', suffix: t[1] + '。', work: '想一想', sol: [['倒着想', '称 1 次，最多从 3 ' + t[1] + '里找出来：左边、右边、没称的。'], ['再往前', '多称 1 次，每一堆可以有 3 ' + t[1] + '：' + Array.from({ length: k - 1 }, function (_, i) { return Math.pow(3, i + 1) + ' × 3 = ' + Math.pow(3, i + 2) }).join('，') + '。']], key: f + ':' + k + q + t[0] }) }
    if (f === 'dui') { /* 分成三堆，最多的一堆几颗 */
      N = d === 'L1' ? R(4, 12) : d === 'L2' ? R(8, 24) : R(14, 60); k = split(N); var c = N - 2 * k, mx = Math.max(k, c)
      return mk('ci', { theme: f, stem: N + ' ' + t[1] + '样子一样的' + t[0] + '，其中 1 ' + t[1] + '是次品，比别的' + (q ? '轻' : '重') + '。要尽量平均地分成三堆，拿两堆一样多的放上天平。天平每边放几' + t[1] + '？', ans: k, unit: t[1], label: '每边放', suffix: t[1] + '。', work: '列算式', sol: [['分三堆', N + ' ÷ 3 = ' + Math.floor(N / 3) + (N % 3 ? '……' + N % 3 : '') + '，' + (N % 3 === 0 ? '三堆一样多，都是 ' + k + ' ' + t[1] + '。' : N % 3 === 1 ? '多出 1 ' + t[1] + '，放在不称的那堆：' + k + '、' + k + '、' + c + '。' : '多出 2 ' + t[1] + '，两边各多放 1 ' + t[1] + '：' + k + '、' + k + '、' + c + '。')], ['想一想', '这样不管天平怎样，称完最多还剩 ' + mx + ' ' + t[1] + '要找。']], key: f + ':' + N + q + t[0] })
    }
    N = d === 'L1' ? R(2, 9) : d === 'L2' ? R(4, 27) : R(10, 81); k = need(N)
    var st = [], n = N; while (n > 1) { var a = split(n), z = Math.max(a, n - 2 * a); if (n === 2) { a = 1; z = 1 } st.push(n + ' ' + t[1] + '称 1 次，最多还剩 ' + z + ' ' + t[1]); n = z }
    return mk('ci', { theme: f, stem: N + ' ' + t[1] + '样子一样的' + t[0] + '，其中 1 ' + t[1] + '是次品，比别的' + (q ? '轻' : '重') + '。用天平至少称几次，就一定能找出次品？', ans: k, unit: '次', label: '至少称', suffix: '次。', work: '想一想', sol: [['分三堆', '每次都尽量平均分成三堆，称两堆。'], ['一次一次看', st.join('；') + '，就找到了。'], ['数一数', '一共称 ' + k + ' 次。'], ['小心陷阱', '「一定能找出」要按运气最不好的来算。']], key: f + ':' + N + q + t[0] })
  }

  var TOPIC = {
    id: 'cipin',
    no: '18',
    stage: 'L2B',
    name: '找次品',
    lesson: {
      v2: true,
      type: 'method',
      title: '找次品 · 方法讲解',
      goal: '会用天平找出一个轻一点（重一点）的次品：分三堆，称两堆，每次只剩三分之一。',
      think: { q: '9 颗珠子里有 1 颗次品，可是不知道它是轻还是重。还是称 2 次就一定能找出来吗？', a: '不一定。不知道轻重，天平歪了也不知道次品在高的那边还是低的那边，要多称 1 次来判断。知道是轻是重，这个条件很要紧。' },
      sections: [
        { kind: 'hook', paras: ['9 颗珠子一模一样，有 1 颗轻一点。一颗一颗地比，要称好多次。', '其实称一次就能知道很多：左边轻、右边轻、一样重，三种结果说的是三个地方！'], figHTML: scale('1、2、3', '4、5、6', 0) },
        { kind: 'move', name: '分三堆，称两堆', tip: '没放上去的那堆，也能知道有没有次品。', steps: ['分成三堆，尽量一样多，拿两堆一样多的称。', '天平平了，次品在没称的那堆。', '天平歪了：次品轻，就在高的那边；次品重，就在低的那边。', '在那一堆里，再分三堆接着称。'], pitfall: '低的那边重。先看清楚次品是轻还是重。', figHTML: scale('1、2、3', '4、5、6', 1), variants: ['yi', 'er'] },
        { kind: 'move', name: '每称一次，只剩三分之一', tip: '3 颗称 1 次，9 颗称 2 次，27 颗称 3 次。', steps: ['分三堆，看最多的那堆有几颗。', '称完 1 次，最多还剩这么多要找。', '一直到只剩 1 颗，数一数称了几次。'], pitfall: '分成两堆，每次还剩一半，会多称。', figHTML: U.rowsSVG([['27', '9 9 9'], ['9', '3 3 3'], ['3', '1 1 1']]), variants: ['ci'] },
        { kind: 'pick', rows: [['告诉你天平怎么样，问次品是几号', '分三堆，称两堆', ['yi', 'er']], ['问至少称几次、每边放几颗', '每称一次，只剩三分之一', ['ci']]] },
        { kind: 'chant', chant: '一分分三堆，两堆上天平；平了看没称，歪了看轻重。' }
      ]
    },
    variants: [
      { id: 'yi', setting: 'vCpYi', label: '称一次，在哪堆', idea: '天平平了就在没称的里面，歪了就看次品是轻是重，在高的还是低的那边。', gen: U.retry(genYi) },
      { id: 'er', setting: 'vCpEr', label: '称两次，是几号', idea: '第一次找出在哪一堆，第二次在那一堆里再比，一步一步缩小。', gen: U.retry(genEr) },
      { id: 'ci', setting: 'vCpCi', label: '至少称几次', idea: '每次分三堆，称完最多剩下最大的那堆，数一数几次后只剩一颗。', gen: U.retry(genCi) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '找次品练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.cipin = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
