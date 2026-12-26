/**
 * 知识点「枚举二（进阶）」（三年级上 33，对照学而思大白本第 8 讲 3、4、10、15、16；拆题笔记 docs/l3/三上-33-枚举进阶.md）。
 * method 四招：先定谁贴对（tie）；先选数再排顺序（xuan）；付钱有张数限制（fu）；传球一次一次标数（chuan）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkZushujj。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var ID = 'zushujj'
  function mk(v, th, o) { o.theme = th; o.key = th + ':' + o.key; return U.makeQ(ID, v, o) }
  function sum(a) { return a.reduce(function (x, y) { return x + y }, 0) }

  /* ---------- 第一招：贴错标签 ---------- */
  var CTX = {
    ping: function (n) { return [n + ' 个瓶子装着不同的东西，' + n + ' 张标签，一个瓶子贴一张。', '个瓶子贴错', '贴法', '贴对'] },
    xin: function (n) { return [n + ' 封不同的信，要装进 ' + n + ' 个写好名字的信封，一个信封装一封。', '封信装错', '装法', '装对'] },
    mao: function (n) { return [n + ' 个小朋友的帽子混在一起，每人拿一顶。', '人拿错', '拿法', '拿对'] },
    ben: function (n) { return [n + ' 个小朋友的作业本混在一起，每人发一本。', '人发错', '发法', '发对'] }
  }
  var FULL = { 3: '3 × 2 × 1 = 6', 4: '4 × 3 × 2 × 1 = 24' }, F = { 3: 6, 4: 24 }
  var CUO = {
    2: ['2 个全错', '只有互相换，1 种。'],
    3: ['3 个全错', '编上号 1、2、3，每个位置都不能是自己的号：231、312，2 种。'],
    4: ['4 个全错', '编上号 1、2、3、4，每个位置都不能是自己的号：2143、2341、2413、3142、3412、3421、4123、4312、4321，9 种。']
  }, D = { 2: 1, 3: 2, 4: 9 }
  function genTie(s) {
    var L = s.difficulty, c = U.pick(['ping', 'xin', 'mao', 'ben']), p = U.pick(L === 'L1' ? [[3, 3], [3, 2], [3, 'a'], [4, 2]] : L === 'L2' ? [[4, 3], [4, 3], [4, 'a'], [5, 2], [5, 3]] : [[4, 4], [5, 4], [4, 'b'], [5, 3]]), n = p[0], k = p[1], T = CTX[c](n), ans, sol, ask
    if (k === 'a') { ans = F[n] - 1; ask = '至少有 1 ' + T[1]; sol = [['一共有几种', '一个一个放，每放一个少一种：' + FULL[n] + '（种）。'], ['减掉全对的', '全部' + T[3] + '只有 1 种，别的都有错：' + F[n] + ' − 1 = ' + ans + '（种）。']] } else if (k === 'b') { ans = 17; ask = '至少有 3 ' + T[1]; sol = [['分两类', '至少错 3 个，就是正好错 3 个，或者 4 个全错。'], ['正好错 3 个', '先定谁' + T[3] + '：4 种。剩下 3 个全错，有 2 种：4 × 2 = 8（种）。'], CUO[4], ['加起来', '8 + 9 = 17（种）。']] } else if (k === n) { ans = D[n]; ask = '全部' + T[1].replace(/^./, ''); if (c === 'ping' || c === 'xin') ask = '全部' + T[1].slice(-2); sol = [CUO[n]] } else {
      var r = n - k, ch = r === 1 ? n : n * (n - 1) / 2; ans = ch * D[k]; ask = '恰好有 ' + k + ' ' + T[1]
      var two = Array.from({ length: n - 1 }, function (_, i) { return n - 1 - i }).join(' + ')
      sol = [r === 1 ? ['先定谁' + T[3], '错 ' + k + ' 个，就是正好 1 个' + T[3] + '。' + n + ' 个里选 1 个，有 ' + n + ' 种。'] : k === 2 ? ['先选哪 2 个错', n + ' 个里选 2 个，两两配对：' + two + ' = ' + ch + '（种）。'] : ['先定谁' + T[3], '错 ' + k + ' 个，就是正好 2 个' + T[3] + '。' + n + ' 个里选 2 个，两两配对：' + two + ' = ' + ch + '（种）。'], CUO[k], ['乘起来', ch + ' × ' + D[k] + ' = ' + ans + '（种）。']]
    }
    return mk('tie', 'c' + (k === n ? 'n' : k), { stem: T[0] + ask + '，有' + (ans > 9 ? '多少' : '几') + '种' + T[2] + '？', ans: ans, unit: '种', label: '有', suffix: ' 种。', sol: sol, rows: L === 'L1' ? 2 : 3, key: [c, n, k].join() })
  }

  /* ---------- 第二招：先选数，再排顺序 ---------- */
  function sets(ok, zero) { var o = [], a, b, c; for (a = zero ? 0 : 1; a < 8; a++) for (b = a + 1; b < 9; b++) for (c = b + 1; c < 10; c++) if (ok(a, b, c)) o.push([a, b, c]); return o }
  function genXuan(s) {
    var L = s.difficulty, f = L === 'L1' ? 'he' : L === 'L2' ? 'he0' : U.pick(['cha', 'lian', 'he0', 'he0']), S = 0, m = 0, mx = 9, A, txt, lo = L === 'L1' ? 1 : L === 'L2' ? 2 : 5, hi = L === 'L1' ? 3 : L === 'L2' ? 5 : 8
    if (f === 'he' || f === 'he0') { S = R(4, 23); mx = R(6, 9); A = sets(function (a, b, c) { return a + b + c === S && c <= mx }, f === 'he0'); if (A.length < lo || A.length > hi || (f === 'he0' && A[0][0])) return null; txt = '一个三位数，三个数字从 ' + (f === 'he' ? 1 : 0) + '～' + mx + ' 里选，都不同，加起来是 ' + S + '。' } else if (f === 'cha') { m = R(3, 4); A = sets(function (a, b, c) { return b - a >= m && c - b >= m }, true); txt = '一个三位数，三个数字里，每两个都至少相差 ' + m + '。' } else { m = R(1, 3); A = sets(function (a, b, c) { return b - a === m && c - b === m }, true); txt = m === 1 ? '一个三位数，三个数字从小到大排，是连着的三个数（比如 423，是 2、3、4）。' : '一个三位数，三个数字从小到大排，一个比一个大 ' + m + '（比如 ' + (1 + m) + '1' + (1 + 2 * m) + '，是 1、' + (1 + m) + '、' + (1 + 2 * m) + '）。' }
    var z = A.filter(function (x) { return x[0] === 0 }), y = A.filter(function (x) { return x[0] > 0 }), n = 4 * z.length + 6 * y.length
    var w = function (B) { return B.map(function (x) { return x.join('') }).join('、') }, sol = [['先选数', (z.length ? '有 0 的：' + w(z) + '，' + z.length + ' 组。' : '') + (y.length ? (z.length ? '没有 0 的：' : '从最小的数字开始列：') + w(y) + '，' + y.length + ' 组。' : '')]]
    sol.push(['再排顺序', (y.length ? '没有 0 的，一组排出 3 × 2 × 1 = 6（个）。' : '') + (z.length ? '有 0 的，0 不能放百位，一组排出 2 × 2 × 1 = 4（个）。' : '')])
    sol.push(['算一算', y.length && z.length ? '6 × ' + y.length + ' = ' + 6 * y.length + '，4 × ' + z.length + ' = ' + 4 * z.length + '，' + 6 * y.length + ' + ' + 4 * z.length + ' = ' + n + '（个）。' : (y.length ? '6 × ' + y.length : '4 × ' + z.length) + ' = ' + n + '（个）。'])
    return mk('xuan', f, { stem: txt + '这样的三位数有' + (n > 9 ? '多少个' : '几个') + '？', ans: n, unit: '个', label: '有', suffix: ' 个。', sol: sol, rows: L === 'L1' ? 2 : 4, key: [S, m, mx].join() })
  }

  /* ---------- 第三招：付钱有张数限制 ---------- */
  function genFu(s) {
    var L = s.difficulty, V = U.pick([[5, 2, 1], [5, 2, 1], [20, 10, 5], [10, 5, 1]]), T = V[2] === 5 ? 5 * R(6, 20) : R(8, V[0] === 10 ? 40 : 30), m = R(4, 12), G = [], n = 0, cut = 0, a, b, c
    for (a = Math.floor(T / V[0]); a >= 0; a--) { var g = []; for (b = Math.floor((T - a * V[0]) / V[1]); b >= 0; b--) { c = (T - a * V[0] - b * V[1]) / V[2]; if (a + b + c <= m) g.push([b, c]); else cut++ } if (g.length) G.push([a, g]); n += g.length }
    var r = L === 'L1' ? [3, 5] : L === 'L2' ? [6, 8] : [9, 12]; if (n < r[0] || n > r[1] || cut < 2 || G.length < 2) return null
    var word = function (x) { return (x[0] ? x[0] + ' 张 ' + V[1] + ' 元' : '') + (x[0] && x[1] ? ' + ' : '') + (x[1] ? x[1] + ' 张 ' + V[2] + ' 元' : '') || '正好' }
    return mk('fu', 'fu', { stem: '用 ' + V.slice().reverse().join(' 元、') + ' 元的纸币付 ' + T + ' 元，每种都有很多张，也可以不用。一共不超过 ' + m + ' 张，正好付清，有' + (n > 9 ? '多少' : '几') + '种付法？', ans: n, unit: '种', label: '有', suffix: ' 种。', work: '列一列', sol: [['从大的列起', '先定 ' + V[0] + ' 元用几张，从最多往少列；再定 ' + V[1] + ' 元；剩下的用 ' + V[2] + ' 元补。加起来超过 ' + m + ' 张的不要。']].concat(G.map(function (g) { return [V[0] + ' 元 ' + g[0] + ' 张', g[1].map(word).join('；') + '。' + g[1].length + ' 种。'] }), [['加起来', G.map(function (g) { return g[1].length }).join(' + ') + ' = ' + n + '（种）。']]), rows: L === 'L1' ? 3 : 4, key: [V[1] * 10 + V[0], T, m].join() })
  }

  /* ---------- 第四招：传球标数 ---------- */
  function table(N, M, mark, cls) { /* M[t][i]：第 t 次在第 i 个人手里的种数；mark：最后一列哪一行涂灰 */
    var s = '', W0 = 36, W = 27, H = 17, t, i, k = M.length
    for (t = 0; t < k; t++) s += '<text x="' + (W0 + t * W + W / 2) + '" y="12" font-size="8" text-anchor="middle">' + (t ? t + ' 次' : '开始') + '</text>'
    N.forEach(function (n, i) {
      var y = 17 + i * H; s += '<text x="' + (W0 - 4) + '" y="' + (y + 12) + '" font-size="9.5" text-anchor="end">' + n + '</text>'
      for (t = 0; t < k; t++) s += '<rect x="' + (W0 + t * W) + '" y="' + y + '" width="' + W + '" height="' + H + '" fill="' + (t === k - 1 && i === mark ? '#ddd' : '#fff') + '" stroke="#111" stroke-width="0.9"/><text x="' + (W0 + t * W + W / 2) + '" y="' + (y + 12.3) + '" font-size="10.5" text-anchor="middle">' + M[t][i] + '</text>'
    })
    var h = 20 + N.length * H; return U.svgBox(W0 + k * W + 3, h, cls || '', 1.6, s).replace('<svg ', '<svg style="height:' + Math.round(h * 0.33) + 'mm;width:auto;max-height:none" ')
  }
  function walk(n, k) { var M = [Array.from({ length: n }, function (_, i) { return i ? 0 : 1 })]; while (M.length <= k) { var p = M[M.length - 1], S = sum(p); M.push(p.map(function (x) { return S - x })) } return M }
  function genChuan(s) {
    var L = s.difficulty, p = U.pick(L === 'L1' ? [[3, 3], [3, 4], [4, 3]] : L === 'L2' ? [[3, 4], [3, 5], [4, 4]] : [[3, 6], [3, 7], [4, 5], [5, 4]]), n = p[0], k = p[1], M = walk(n, k), c = U.pick(['ren', 'shi', 'wa']), back = R(0, 1) === 0, i = back ? 0 : 1, CN = { 3: '三', 4: '四', 5: '五' }[n]
    var N = c === 'ren' ? ['甲', '乙', '丙', '丁', '戊'].slice(0, n) : c === 'wa' ? ['A', 'B', 'C', 'D', 'E'].slice(0, n) : ['老师', '小红', '小明', '小刚', '小丽'].slice(0, n), a = M[k][i], from = M[k - 1].filter(function (_, j) { return j !== i })
    var wa = c === 'wa', v = wa ? '跳' : '传'
    var stem = wa ? '池塘里有 ' + N.join('、') + CN + '片荷叶，青蛙从 A 出发，每次都跳到另外一片荷叶上。跳了 ' + k + ' 次，' + (back ? '又回到 A' : '正好停在 B') + '。' : N.join('、') + CN + '个人传球，球先在' + N[0] + '手里，每次都传给另外一个人。传了 ' + k + ' 次，' + (back ? '球又回到' + N[0] + '手里。' : '球正好在' + N[1] + '手里。')
    var line = []; for (var t = 1; t < k; t++) line.push('第 ' + t + ' 次，' + N[0] + ' ' + M[t][0] + '，其他' + (wa ? '每片' : '每人') + ' ' + M[t][1])
    return mk('chuan', back ? 'hui' : 'dao', { stem: stem + '一共有' + (a > 9 ? '多少' : '几') + '种' + v + '法？', ans: a, unit: '种', label: '一共有', suffix: ' 种。', work: '标一标', sol: [['怎么标', '每个数是「' + v + '到这里有几种」。不能' + v + '给自己，所以每个数 = 上一次别的' + (wa ? '荷叶' : '人') + '的数加起来。'], ['一次一次标', line.join('；') + '。'], ['第 ' + k + ' 次', N[i] + ' = ' + from.join(' + ') + '，得 ' + a + ' 种。']], dia: table(N, M, i), rows: L === 'L1' ? 3 : 4, key: [c, n, k].join() })
  }

  var TOPIC = {
    id: ID,
    no: '33',
    stage: 'L3A',
    name: '枚举二（进阶）',
    lesson: {
      v2: true,
      type: 'method',
      title: '枚举进阶 · 方法讲解',
      goal: '条件多的时候，先定一样，再数剩下的，不重也不漏。',
      think: { q: '三个盒子贴着「苹果」「橘子」「苹果和橘子」，标签全贴错了。只许从一个盒子里拿一个水果看，就要知道三个盒子各装什么。从哪个盒子拿？', a: '从贴「苹果和橘子」的盒子拿。它贴错了，里面只有一样。拿出苹果，它就是「苹果」；贴「橘子」的不能是橘子，苹果又有了，就是「苹果和橘子」；剩下的是「橘子」。' },
      sections: [
        { kind: 'hook', paras: ['「组数和比赛」学过一位一位放、画树形图。', '三个人传球，传 5 次回到第一个人。画树形图要画 32 个末尾，太长了。有没有短一点的办法？'], figHTML: table(['甲', '乙', '丙'], [[1, 0, 0], [0, 1, 1], ['？', '？', '？']], -1) },
        { kind: 'move', name: '贴错标签：先定谁贴对', tip: '4 个瓶子错 3 个，就是正好有 1 个贴对。', steps: ['先定贴对的是哪几个，有几种选法。', '剩下的全错：2 个全错 1 种，3 个全错 2 种，4 个全错 9 种。', '乘起来。问「至少错 1 个」：全部的，减去全对的 1 种。'], pitfall: '不可能只错 1 个，要错至少错 2 个。', figHTML: U.rowsSVG([['1 号贴对', '', '1 3 4 2'], ['', '', '1 4 2 3'], ['2 号贴对', '', '3 2 4 1'], ['', '', '4 2 1 3']]), variants: ['tie'] },
        { kind: 'move', name: '先选数，再排顺序', tip: '先想用哪三个数字，再想它们能排成几个数。', steps: ['从小到大列出每一组数字。', '没有 0 的，一组能排 6 个。', '有 0 的，0 不能放百位，一组能排 4 个。'], pitfall: '有 0 和没有 0 的，要分开数。', variants: ['xuan'] },
        { kind: 'move', name: '付钱有张数限制，从大的列起', tip: '大的用得多，张数就少。', steps: ['先定最大的用几张，从最多往少列。', '再定中间的，剩下用最小的补。', '每列一种，数一数张数，超过的划掉。'], pitfall: '张数超了的那一种划掉，后面更碎的也都超了。', variants: ['fu'] },
        { kind: 'move', name: '传球标数，不用画树', tip: '只要记住：球到每个人手里，有几种传法。', steps: ['开始时，拿球的人标 1，别人标 0。', '每传一次：每个人的数 = 上一次别人的数加起来。', '标到最后一次，看要的那个人。'], pitfall: '不能加自己上一次的数，球不会传给自己。', variants: ['chuan'] },
        { kind: 'pick', rows: [['贴错、装错、拿错', '贴错标签：先定谁贴对', ['tie']], ['三位数的数字有条件', '先选数，再排顺序', ['xuan']], ['付钱，不超过几张', '付钱有张数限制，从大的列起', ['fu']], ['传几次、跳几次，到谁那儿', '传球标数，不用画树', ['chuan']]] },
        { kind: 'chant', chant: '贴错先把对的挑，选好数字再排好；付钱从大往小列，传球标数加一遭。' }
      ]
    },
    variants: [
      { id: 'tie', setting: 'vZjTie', label: '贴错标签', idea: '先定下哪几个是对的，剩下的全错，再乘起来。', lessonOk: function (q) { return /^c[34n]$/.test(q.theme) }, gen: U.retry(genTie) },
      { id: 'xuan', setting: 'vZjXuan', label: '有条件的三位数', idea: '先找出能用哪三个数字，再看每一组能排成几个数。', lessonOk: function (q) { return /^he/.test(q.theme) }, gen: U.retry(genXuan) },
      { id: 'fu', setting: 'vZjFu', label: '付钱不超过几张', idea: '从最大的钱列起，张数由少变多，超过的就划掉。', gen: U.retry(genFu) },
      { id: 'chuan', setting: 'vZjChuan', label: '传球', idea: '每传一次就给每个人标一个数，等于上一次别人的数加起来。', gen: U.retry(genChuan) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '枚举进阶 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics[ID] = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
