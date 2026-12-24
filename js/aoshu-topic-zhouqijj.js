/**
 * 知识点「周期问题（进阶）」（二年级下 15，对照学而思大白本二年级第 8 讲第 2、4、5、7、8、13、14、16 题；拆题笔记 docs/l2/二下-15-周期问题进阶.md）。
 * method 四招，接「周期问题」两课：前面不循环的先去掉（qu）；来回走一趟是一轮（lai）；两种周期什么时候一起回来（yi）；自己列表找一轮（lie）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkZhouqijj。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('zhouqijj', v, o) }
  function chu(N, p, a, b) { var r = N % p; return N + ' ÷ ' + p + ' = ' + Math.floor(N / p) + '（' + a + '）' + (r ? '……' + r + '（' + b + '）' : '') }
  function lcm(a, b) { var i = a; while (i % b) i += a; return i }

  function genQu(s) {
    var d = s.difficulty, k = R(2, d === 'L1' ? 3 : 5), p = R(d === 'L1' ? 2 : 3, d === 'L1' ? 3 : 5), i, f = U.pick(d === 'L1' ? ['shu', 'shu', 'ye'] : ['shu', 'ye', 'ge']), pre = [], g = [], N = d === 'L1' ? R(12, 30) : d === 'L2' ? R(25, 60) : R(50, 100), m = N - k, r = m % p, q = Math.floor(m / p)
    var qu = ['先去掉', '前 ' + k + ' 个不在规律里，先去掉：' + N + ' − ' + k + ' = ' + m + '（个）。']
    if (f === 'ye') { /* 书：前 k 页是字，后面 a 页字 b 页图 */
      var a = R(1, 3), b = R(1, 3); p = a + b; if (p < 3) return null
      m = N - k; r = m % p; q = Math.floor(m / p)
      var ex = Math.max(0, r - a), T = b * q + ex
      return mk('qu', { theme: f, stem: '一本书有 ' + N + ' 页。前 ' + k + ' 页都是字，从第 ' + (k + 1) + ' 页起，每 ' + a + ' 页字后面就有 ' + b + ' 页图，一直这样排到最后。这本书有几页图？', ans: T, unit: '页', label: '有', suffix: '页图。', sol: [['先去掉', '前 ' + k + ' 页不在规律里：' + N + ' − ' + k + ' = ' + m + '（页）。'], ['分组', a + ' 页字、' + b + ' 页图是一组，一组 ' + p + ' 页：' + chu(m, p, '组', '页') + '。'], ['列算式', '每组 ' + b + ' 页图：' + b + ' × ' + q + ' = ' + b * q + '（页）' + (r ? '；余下 ' + r + ' 页，先是字' + (ex ? '，后 ' + ex + ' 页是图，' + b * q + ' + ' + ex + ' = ' + T + '（页）' : '，没有图') : '') + '。']], key: f + ':' + [N, k, a, b] })
    }
    for (i = 0; i < p; i++) g.push(R(1, 9)); for (i = 0; i < k; i++) pre.push(R(1, 9))
    if (new Set(g).size < p || pre[k - 1] === g[p - 1]) return null
    var show = pre.concat(g, g).join('、') + '……'
    if (f === 'ge') {
      var x = U.pick(g), c0 = pre.filter(function (y) { return y === x }).length, e = g.slice(0, r).filter(function (y) { return y === x }).length, A = c0 + q + e
      return mk('qu', { theme: f, stem: '一列数：' + show + '前 ' + N + ' 个数里，一共有几个 ' + x + '？', ans: A, unit: '个', label: '一共有', suffix: '个。', sol: [['找规律', '从第 ' + (k + 1) + ' 个数起，' + g.join('、') + ' 循环，前面的 ' + pre.join('、') + ' 不循环。'], qu, ['分组', chu(m, p, '组', '个') + '，每组有 1 个 ' + x + '，有 ' + q + ' 个。'], ['别漏了', '余下的' + (r ? '是 ' + g.slice(0, r).join('、') + '，有 ' + e + ' 个 ' + x : '没有') + '；开头不循环的里面有 ' + c0 + ' 个 ' + x + '。一共 ' + [q, e, c0].join(' + ') + ' = ' + A + '（个）。']], key: f + ':' + pre + '|' + g + ':' + N + ',' + x })
    }
    var z = g[(r || p) - 1]
    return mk('qu', { theme: f, stem: '一列数：' + show + '第 ' + N + ' 个数是几？', ans: z, label: '是', suffix: '。', sol: [['找规律', '从第 ' + (k + 1) + ' 个数起，' + g.join('、') + ' 循环，前面的 ' + pre.join('、') + ' 不循环。'], qu, ['分组', chu(m, p, '组', '个') + '。'], ['看余数', r ? '余 ' + r + '，是一组里的第 ' + r + ' 个：' + z + '。' : '没有余数，是一组里的最后一个：' + z + '。'], ['小心陷阱', '直接用 ' + N + ' ÷ ' + p + ' 就错了，前 ' + k + ' 个不在组里。']], key: f + ':' + pre + '|' + g + ':' + N })
  }

  var FIN = ['大拇指', '食指', '中指', '无名指', '小指']
  function dots(n, lab) { var g = lab[0].length > 1 ? 40 : 26, s = '<path d="M14 12h' + (n - 1) * g + '" stroke="#000" stroke-width="1.2"/>'; for (var i = 0; i < n; i++) s += '<circle cx="' + (14 + i * g) + '" cy="12" r="' + (lab[0].length > 1 ? 4 : 8) + '" fill="#fff" stroke="#000" stroke-width="1.2"/><text x="' + (14 + i * g) + '" y="' + (lab[0].length > 1 ? 29 : 16) + '" font-size="10.5" text-anchor="middle">' + lab[i] + '</text>'; return U.svgBox((n - 1) * g + 32, lab[0].length > 1 ? 33 : 24, 'fig-e1', 1.35, s) }
  function genLai(s) {
    var d = s.difficulty, f = U.pick(d === 'L1' ? ['zhi', 'deng'] : d === 'L2' ? ['zhi', 'deng', 'che'] : ['deng', 'che', 'ci', 'zhi']), n = f === 'zhi' ? 5 : R(d === 'L1' ? 3 : 4, d === 'L1' ? 5 : 7), p = 2 * n - 2, N = d === 'L1' ? R(p + 2, 30) : d === 'L2' ? R(20, 60) : R(40, 100), r = N % p, i, one = []
    for (i = 1; i <= n; i++) one.push(i); for (i = n - 1; i > 1; i--) one.push(i)
    var z = one[(r || p) - 1], nm = function (x) { return f === 'zhi' ? FIN[x - 1] : x + ' 号' }
    var lun = ['找一轮', '来回一趟：' + one.map(nm).join('、') + '，然后又从头开始，一轮是 ' + p + ' 个。'], tr = ['小心陷阱', '两头（' + nm(1) + '和' + nm(n) + '）一轮里只数 1 次，所以不是 ' + 2 * n + ' 个。']
    if (f === 'ci') {
      var x = R(1, n), w = one.filter(function (y) { return y === x }).length, q = Math.floor(N / p), e = one.slice(0, r).filter(function (y) { return y === x }).length
      return mk('lai', { theme: f, stem: n + ' 盏灯排成一排，编成 1～' + n + ' 号。灯一盏一盏地亮：从 1 号亮到 ' + n + ' 号，再往回亮到 1 号，又往前亮……一直这样来回。亮了 ' + N + ' 次，' + x + ' 号灯亮了几次？', fig: dots(n, one.slice(0, n)), ans: w * q + e, unit: '次', label: '亮了', suffix: '次。', sol: [lun, ['列算式', chu(N, p, '轮', '次') + '。一轮里 ' + x + ' 号亮 ' + w + ' 次：' + w + ' × ' + q + ' = ' + w * q + '（次）。'], ['余下的', r ? '余下的是 ' + one.slice(0, r).join('、') + ' 号，' + (e ? '还有 ' + e + ' 次，一共 ' + (w * q + e) + ' 次。' : '没有 ' + x + ' 号。') : '没有余数，不用再加。'], tr], key: f + ':' + [n, N, x] })
    }
    var st = f === 'zhi' ? '伸出一只手，从大拇指开始数数：大拇指 1，食指 2，中指 3，无名指 4，小指 5，再往回数，无名指 6，中指 7，食指 8，大拇指 9，食指 10……这样来回数，数到 ' + N + ' 是哪根手指？'
      : f === 'deng' ? n + ' 盏灯排成一排，编成 1～' + n + ' 号。灯一盏一盏地亮：从 1 号亮到 ' + n + ' 号，再往回亮到 1 号，又往前亮……一直这样来回。第 ' + N + ' 次亮的是几号灯？'
        : '一条公交线有 ' + n + ' 个站，编成 1～' + n + ' 号。车从 1 号站出发开到 ' + n + ' 号站，马上往回开到 1 号站，一直来回开。把 1 号站算作停的第 1 站，停的第 ' + N + ' 站是几号站？'
    return mk('lai', { theme: f, stem: st, fig: f === 'zhi' ? null : dots(n, one.slice(0, n)), ans: f === 'zhi' ? FIN[z - 1] : z, unit: f === 'zhi' ? '' : '号', label: '是', suffix: f === 'zhi' ? '。' : f === 'deng' ? '号灯。' : '号站。', sol: [lun, ['列算式', chu(N, p, '轮', '个') + '。'], ['看余数', r ? '余 ' + r + '，是一轮里的第 ' + r + ' 个：' + nm(z) + '。' : '没有余数，是一轮里的最后一个：' + nm(z) + '。'], tr], key: f + ':' + n + ',' + N })
  }

  function genYi(s) {
    var d = s.difficulty, f = U.pick(d === 'L1' ? ['tian'] : d === 'L2' ? ['tian', 'zi'] : ['xing', 'zi', 'cishu']), a = R(2, d === 'L1' ? 5 : 7), b = R(3, d === 'L1' ? 6 : 9), L = lcm(a, b), n = U.shuffled(['小明', '小红', '小华', '小丽', '乐乐', '天天', '果果', '朵朵']), A = n[0], B = n[1], w = U.pick(['去图书馆', '去游泳', '给花浇水', '去看奶奶']), i, l1 = [], l2 = []
    if (a >= b || b % a === 0 && (d !== 'L1' || U.rand() < 0.7) || L > 56) return null
    for (i = b; i <= L; i += b) l2.push(i)
    var find = ['找一找', B + '第 ' + l2.join('、') + ' 天去；从里面找能被 ' + a + ' 分完的，最先是 ' + L + '（' + L + ' ÷ ' + a + ' = ' + L / a + '）。']
    if (f === 'zi') {
      var top = 'ABCDEFG'.slice(0, a).split(''), bot = '123456789'.slice(0, b).split('')
      if (a < 3) return null
      var sv = ''; for (i = 0; i < 9; i++) sv += '<text x="' + (13 + i * 19) + '" y="15" font-size="13" text-anchor="middle">' + top[i % a] + '</text><text x="' + (13 + i * 19) + '" y="34" font-size="13" text-anchor="middle">' + bot[i % b] + '</text>'
      sv += '<rect x="3.5" y="1.5" width="19" height="38" rx="4" fill="none" stroke="#000" stroke-width="1"/><text x="180" y="25" font-size="12">……</text>'
      return mk('yi', { theme: f, stem: '上面一行 ' + top.join('') + ' 循环，下面一行 ' + bot.join('') + ' 循环，上下对着的是一组，第 1 组是「A1」。下一次出现「A1」是第几组？', fig: U.svgBox(196, 41, 'fig-e2', 1.3, sv), ans: L + 1, label: '是第', suffix: '组。', sol: [['想一想', '上面过 ' + a + ' 组回到 A，下面过 ' + b + ' 组回到 1。'], ['找一找', '下面过 ' + l2.join('、') + ' 组回到 1；里面能被 ' + a + ' 分完的，最先是 ' + L + '。'], ['算一算', '再过 ' + L + ' 组一起回来，是第 1 + ' + L + ' = ' + (L + 1) + ' 组。']], key: f + ':' + a + ',' + b })
    }
    var st = A + '每 ' + a + ' 天' + w + '一次，' + B + '每 ' + b + ' 天' + w + '一次。今天两人都去了。'.replace('都去了', w === '给花浇水' ? '都浇了水' : '都去了'), th = ['想一想', A + '过 ' + a + '、' + 2 * a + '、' + 3 * a + '……天又轮到，' + B + '过 ' + b + '、' + 2 * b + '……天又轮到。']
    if (w === '给花浇水') find[1] = find[1].replace(' 天去', ' 天浇')
    if (f === 'tian') return mk('yi', { theme: f, stem: st + '至少再过几天，两人又在同一天' + w + '？', ans: L, unit: '天', label: '至少再过', suffix: '天。', work: '写一写', rows: 1, sol: [th, find, ['小心陷阱', a * b === L ? '不是 ' + a + ' + ' + b + ' 天，要两个人都轮到。' : '不一定是 ' + a + ' × ' + b + ' = ' + a * b + '，' + L + ' 天就已经碰上了。']], key: f + ':' + [a, b] + w })
    if (f === 'xing') { var W = '一二三四五六日', k = R(0, 6), r = L % 7; return mk('yi', { theme: f, stem: st.replace('今天', '今天是星期' + W[k] + '，') + '下一次两人在同一天' + w + '，是星期几？', ans: '星期' + W[(k + L) % 7], label: '是', suffix: '。', sol: [th, find, ['再算星期', chu(L, 7, '个星期', '天') + '，' + (r ? '从星期' + W[k] + '往后数 ' + r + ' 天，是星期' + W[(k + L) % 7] + '。' : '还是星期' + W[k] + '。')]], key: f + ':' + [a, b, k] + w }) }
    var M = R(2, 4) * L + R(1, L - 1), c = Math.floor(M / L); if (M > 100) return null
    return mk('yi', { theme: f, stem: st + '从明天算起，在后面的 ' + M + ' 天里，两人还有几次在同一天' + w + '？', ans: c, unit: '次', label: '还有', suffix: '次。', sol: [th, find, ['算一算', '每过 ' + L + ' 天碰上一次：' + chu(M, L, '次', '天') + '，一共 ' + c + ' 次。']], key: f + ':' + [a, b, M] + w })
  }

  function genLie(s) {
    var d = s.difficulty, f = U.pick(d === 'L1' ? ['cheng', 'huan'] : d === 'L2' ? ['cheng', 'huan', 'yu'] : ['yu', 'huan', 'cheng']), N = d === 'L1' ? R(9, 20) : d === 'L2' ? R(15, 50) : R(40, 100), L, i, z, p, r, at
    if (f === 'cheng') {
      var k = U.pick([2, 3, 7, 8]), a = U.pick([1, 3, 7, 9, 2, 4]); if (k % 2 === 0 && a % 2) return null
      if (a === k) return null
      L = [a]; for (i = 1; i < 100; i++) L.push(L[i - 1] * k % 10); p = per(L); r = N % p; z = L[N - 1]; if (p < 3) return null
      return mk('lie', { theme: f, stem: '写一列数：第 1 个是 ' + a + '，后面每个数都是把前一个数乘 ' + k + '，只写个位。写出来是 ' + L.slice(0, 3).join('、') + '……第 ' + N + ' 个数是几？', ans: z, label: '是', suffix: '。', work: '接着写', rows: 1, sol: [['接着写', L.slice(0, p + 1).join('、') + '……写到第 ' + (p + 1) + ' 个又是 ' + a + '，后面就和前面一样了。'], ['找一轮', p + ' 个一轮：' + L.slice(0, p).join('、') + '。'], ['列算式', chu(N, p, '轮', '个') + '，' + (r ? '是一轮里的第 ' + r + ' 个' : '没有余数，是一轮里的最后一个') + '：' + z + '。']], key: f + ':' + [a, k, N] })
    }
    if (f === 'yu') {
      var m = U.pick([3, 4]), b = U.pick([[1, 1], [1, 2], [2, 1], [0, 1]]); L = b.slice(); for (i = 2; i < 110; i++) L.push((L[i - 1] + L[i - 2]) % m); p = per(L); r = N % p; z = L[N - 1]; if (p > 8) return null
      return mk('lie', { theme: f, stem: '写一列数：前两个是 ' + b.join('、') + '。后面每个数都是把前面两个数加起来，' + (m === 3 ? '够 3 就减 3' : '够 4 就减 4') + '。写出来是 ' + L.slice(0, 5).join('、') + '……第 ' + N + ' 个数是几？', ans: z, label: '是', suffix: '。', work: '接着写', rows: 1, sol: [['接着写', L.slice(0, p + 2).join('、') + '……又出现了 ' + b.join('、') + '，后面就和前面一样了。'], ['找一轮', p + ' 个一轮：' + L.slice(0, p).join('、') + '。'], ['列算式', chu(N, p, '轮', '个') + '，' + (r ? '是一轮里的第 ' + r + ' 个' : '没有余数，是一轮里的最后一个') + '：' + z + '。'], ['小心陷阱', '要连着两个数都和开头一样，才算新的一轮。']], key: f + ':' + [m, b, N] })
    }
    /* 四个动物换座位：先上下换，再左右换 */
    var AN = U.shuffled(['兔', '猫', '狗', '猴']), first = U.rand() < 0.5, seat = [0, 1, 2, 3], st = [seat.slice()]
    for (i = 1; i <= 100; i++) { seat = (i % 2 === 1) === first ? [seat[2], seat[3], seat[0], seat[1]] : [seat[1], seat[0], seat[3], seat[2]]; st.push(seat) }
    var who = R(0, 3); N = d === 'L1' ? R(6, 15) : d === 'L2' ? R(12, 40) : R(30, 99); r = N % 4; at = st[N].indexOf(who) + 1
    var pic = ''; for (i = 0; i < 4; i++) { var x = i % 2 * 34 + 1, y = Math.floor(i / 2) * 28 + 1; pic += '<rect x="' + x + '" y="' + y + '" width="34" height="28" fill="#fff" stroke="#000" stroke-width="1.3"/><text x="' + (x + 6) + '" y="' + (y + 11) + '" font-size="9" text-anchor="middle">' + (i + 1) + '</text><text x="' + (x + 20) + '" y="' + (y + 20) + '" font-size="14" text-anchor="middle">' + AN[i] + '</text>' }
    return mk('lie', { theme: f, stem: '四只小动物坐在 1～4 号座位上（看图）。第一次' + (first ? '上下两排' : '左右两列') + '交换，第二次' + (first ? '左右两列' : '上下两排') + '交换，第三次又' + (first ? '上下' : '左右') + '交换，第四次' + (first ? '左右' : '上下') + '交换……这样交换了 ' + N + ' 次，' + AN[who] + '坐在几号座位？', fig: U.svgBox(70, 58, 'fig-e2', 1.7, pic), ans: at, unit: '号', label: '坐在', suffix: '号座位。', work: '列一列', rows: 1, sol: [['列表', AN[who] + '开始在 ' + (who + 1) + ' 号，第 1、2、3、4 次以后在 ' + [1, 2, 3, 4].map(function (j) { return st[j].indexOf(who) + 1 }).join('、') + ' 号。'], ['找一轮', '换 4 次就回到原来的座位，4 次一轮。'], ['列算式', chu(N, 4, '轮', '次') + '，' + (r ? '和第 ' + r + ' 次以后一样，在 ' + at + ' 号。' : '没有余数，回到原来的 ' + at + ' 号。')]], key: f + ':' + [first, who, N] })
  }
  function per(L) { for (var k = 1; k < 60; k++) if (L.every(function (x, i) { return i < k || x === L[i - k] })) return k; return 99 }

  var TOPIC = {
    id: 'zhouqijj',
    no: '15',
    stage: 'L2B',
    name: '周期问题（进阶）',
    lesson: {
      v2: true,
      type: 'method',
      title: '周期问题（进阶） · 方法讲解',
      goal: '周期藏起来了也能找到：前面的先去掉，来回算一轮，两个一起回来，自己列表找。',
      think: { q: '伸出一只手来回数，数到几的时候会数到小指？', a: '5、13、21、29……一轮 8 个，小指每轮只数到 1 次，每次多 8。除以 8 余 5 的数都是小指。' },
      sections: [
        { kind: 'hook', paras: ['「周期问题」学过：几个一组，除一除，看余数。', '伸出手来回数：大拇指 1，食指 2……小指 5，无名指 6……几个数一轮呢？是 10 个，还是 8 个？'], figHTML: dots(5, ['大拇指', '食指', '中指', '无名指', '小指']) },
        { kind: 'move', name: '不循环的先去掉', tip: '开头那几个不在规律里。', steps: ['看清从第几个开始循环。', '总数先减去开头不循环的个数。', '再除以一组的个数，看余数。'], pitfall: '数一共有几个时，开头不循环的里面也可能有，要加回来。', figHTML: U.rowsSVG([['', '95(132)(132)(132)']]), variants: ['qu'] },
        { kind: 'move', name: '来回一趟是一轮', tip: '两头的只数一次。', steps: ['写出来回一趟，直到又要从头开始。', '一轮的个数 = 两个来回里去掉重复的两头，5 根手指是 8 个。', '除一除，看余数。'], pitfall: '5 根手指来回不是 10 个一轮，大拇指和小指只数一次。', variants: ['lai'] },
        { kind: 'move', name: '找一起回来的时候', tip: '一个 4 天一次，一个 6 天一次，12 天碰一次。', steps: ['写出大的那个：6、12、18……', '找最先能被另一个数分完的。', '这就是两个一起回来的一大轮。'], pitfall: '4 和 6 不用等到 24 天，12 天就碰上了。', variants: ['yi'] },
        { kind: 'move', name: '列表，找到重复', tip: '看不出规律，就动手写几个。', steps: ['按规则一个一个写下去。', '写到又和开头一样了，就停。', '前面这些就是一轮，再除一除。'], pitfall: '看前面两个数来定的，要两个数都重复才算。', variants: ['lie'] },
        { kind: 'pick', rows: [['开头几个和后面不一样', '不循环的先去掉', ['qu']], ['来回数、来回开', '来回一趟是一轮', ['lai']], ['两个人、两行字，什么时候又碰上', '找一起回来的时候', ['yi']], ['照规则写数、换座位', '列表，找到重复', ['lie']]] },
        { kind: 'chant', chant: '开头不转先去掉，来回两头只算一；两个周期一起到，动手写写找重复。' }
      ]
    },
    variants: [
      { id: 'qu', setting: 'vZqjQu', label: '开头不循环', idea: '开头不在规律里的几个先减掉，剩下的再除以一组的个数看余数。', gen: U.retry(genQu) },
      { id: 'lai', setting: 'vZqjLai', label: '来回数', idea: '来回一趟是一轮，两头只数一次，五个来回是八个一轮，再看余数。', gen: U.retry(genLai) },
      { id: 'yi', setting: 'vZqjYi', label: '一起回来', idea: '写出大的那个的几倍，最先能被另一个数分完的，就是一起回来的时候。', gen: U.retry(genYi) },
      { id: 'lie', setting: 'vZqjLie', label: '列表找一轮', idea: '照规则一个一个写，写到又和开头一样，前面这些就是一轮。', gen: U.retry(genLie) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '周期问题（进阶）练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.zhouqijj = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
