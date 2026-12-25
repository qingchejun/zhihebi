/**
 * 知识点「乘除巧算二（进阶）」（二年级下 05，对照学而思大白本二年级第 1 讲第 4、7、8、10～12、15、16 题；拆题笔记 docs/l2/二下-05-乘除巧算二进阶.md）。
 * method 四招，接「乘除巧算（进阶）」：头同尾合十（tou）；认识特殊的数 37 × 3、7 × 11 × 13（te）；去括号，除号后面要变号（kuo）；末尾几个 0 就数几个 5（ling）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkChengchujj2。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('chengchujj2', v, o) }
  function two(x) { return x < 10 ? '0' + x : '' + x }

  function genTou(s) {
    var d = s.difficulty, wei = d === 'L3' && U.rand() < 0.5, a = R(1, 9), b = d === 'L1' ? U.pick([5, 5, 4, 6, 2, 8]) : R(1, 9), c = 10 - b, x, y
    if (wei) { /* 尾同头合十 */
      a = R(1, 9); x = a * 10 + b; y = (10 - a) * 10 + b; if (a === 5) return null
      return mk('tou', { theme: 'wei', stem: '巧算：' + x + ' × ' + y + ' = ？', ans: x * y, label: '得数是', suffix: '。', sol: [['看特点', '尾巴都是 ' + b + '，头 ' + a + ' + ' + (10 - a) + ' = 10，是「尾同头合十」。'], ['前面', '头 × 头 + 尾：' + a + ' × ' + (10 - a) + ' + ' + b + ' = ' + (a * (10 - a) + b) + '。'], ['后面', '尾 × 尾：' + b + ' × ' + b + ' = ' + two(b * b) + (b < 4 ? '，只有一位，前面补 0' : '') + '。'], ['连起来', '得 ' + x * y + '。']], key: 'wei:' + x + ',' + y })
    }
    x = a * 10 + b; y = a * 10 + c; if (d === 'L1' && a > 6) return null
    var ban = d !== 'L1' && U.rand() < 0.2 /* 反过来：谁乘谁 */
    if (ban) return mk('tou', { theme: 'dao', stem: '两个两位数，十位都是 ' + a + '，个位加起来是 10，其中一个数是 ' + x + '。这两个数的积是多少？', ans: x * y, label: '积是', suffix: '。', sol: [['另一个数', '个位是 10 − ' + b + ' = ' + c + '，另一个数是 ' + y + '。'], ['前面', '头 ×（头 + 1）：' + a + ' × ' + (a + 1) + ' = ' + a * (a + 1) + '。'], ['后面', b + ' × ' + c + ' = ' + two(b * c) + (b * c < 10 ? '，前面补 0' : '') + '。'], ['连起来', '得 ' + x * y + '。']], key: 'dao:' + x })
    return mk('tou', { theme: b === 5 ? 'wu' : 'tou', stem: '巧算：' + x + ' × ' + y + ' = ？', ans: x * y, label: '得数是', suffix: '。', sol: [['看特点', '头都是 ' + a + '，尾巴 ' + b + ' + ' + c + ' = 10，是「头同尾合十」。'], ['前面', '头 ×（头 + 1）：' + a + ' × ' + (a + 1) + ' = ' + a * (a + 1) + '。'], ['后面', '尾 × 尾：' + b + ' × ' + c + ' = ' + two(b * c) + (b * c < 10 ? '，只有一位，前面补 0' : '') + '。'], ['连起来', '得 ' + x * y + '。']], key: 'tou:' + x + ',' + y })
  }

  function genTe(s) {
    var d = s.difficulty, f = U.pick(d === 'L1' ? ['san', 'san', 'yi', 'yao'] : d === 'L2' ? ['san', 'qian', 'yi', 'he'] : ['qian', 'qian3', 'he', 'yi3']), k = R(2, 9), n, m, p
    if (f === 'san' || f === 'yao') { m = f === 'yao' ? U.pick([1, 2, 3]) : k; if (f === 'yao') { /* 37 × ？ = 666 */ m = R(2, 9); return mk('te', { theme: f, stem: '已经知道 37 × 3 = 111。37 × ？ = ' + 111 * m + '，「？」是几？', ans: 3 * m, label: '「？」是', suffix: '。', sol: [['看特点', 111 * m + ' 是 ' + m + ' 个 111，也就是 111 × ' + m + '。'], ['换成 37 × 3', '37 × 3 × ' + m + ' = 37 × ' + 3 * m + '，「？」是 ' + 3 * m + '。']], key: f + ':' + m }) } return mk('te', { theme: f, stem: '巧算：37 × ' + 3 * m + ' = ？', ans: 111 * m, label: '得数是', suffix: '。', sol: [['记住', '37 × 3 = 111。'], ['拆出 3', 3 * m + ' = 3 × ' + m + '。'], ['列算式', '37 × 3 × ' + m + ' = 111 × ' + m + ' = ' + 111 * m + '。']], key: f + ':' + m }) }
    if (f === 'yi' || f === 'yi3') { n = f === 'yi' ? R(12, 98) : R(12, 98); p = f === 'yi3' ? 10101 : 101; if (p === 101 && n % 11 === 0 && U.rand() < 0.7) return null; return mk('te', { theme: f, stem: '巧算：' + n + ' × ' + p + ' = ？', ans: n * p, label: '得数是', suffix: '。', sol: [['看特点', p === 101 ? '101 个 ' + n + '，就是 100 个再加 1 个。' : '10101 = 10000 + 100 + 1。'], ['列算式', p === 101 ? n * 100 + ' + ' + n + ' = ' + n * p + '。' : n * 10000 + ' + ' + n * 100 + ' + ' + n + ' = ' + n * p + '。'], ['小窍门', '就是把 ' + n + ' 连着写 ' + (p === 101 ? '2' : '3') + ' 遍。']], key: f + ':' + n }) }
    if (f === 'he') { /* 几个 37 合起来，或者除回去 */ m = R(2, 9); if (U.rand() < 0.5) return mk('te', { theme: 'chu', stem: '巧算：' + 111 * m + ' ÷ 37 = ？', ans: 3 * m, label: '得数是', suffix: '。', sol: [['看特点', 111 * m + ' = 111 × ' + m + '，111 = 37 × 3。'], ['列算式', '37 × 3 × ' + m + ' ÷ 37 = 3 × ' + m + ' = ' + 3 * m + '。']], key: 'chu:' + m }); var a = R(2, 3 * m - 2); if (a === 3 * m - a) return null; return mk('te', { theme: f, stem: '巧算：37 × ' + a + ' + 37 × ' + (3 * m - a) + ' = ？', ans: 111 * m, label: '得数是', suffix: '。', sol: [['合起来', a + ' 个 37 加 ' + (3 * m - a) + ' 个 37，是 ' + 3 * m + ' 个 37。'], ['记住', '37 × 3 = 111，' + 3 * m + ' = 3 × ' + m + '。'], ['列算式', '111 × ' + m + ' = ' + 111 * m + '。']], key: f + ':' + a + ',' + m }) }
    n = f === 'qian' ? R(2, 99) : R(102, 987); var o = U.shuffled([7, 11, 13]); return mk('te', { theme: f, stem: '巧算：' + n + ' × ' + o.join(' × ') + ' = ？', ans: n * 1001, label: '得数是', suffix: '。', sol: [['记住', '7 × 11 × 13 = 1001。'], ['列算式', n + ' × 1001 = ' + n * 1000 + ' + ' + n + ' = ' + n * 1001 + '。'], ['小窍门', n > 99 ? '就是把 ' + n + ' 连着写 2 遍。' : '1000 个 ' + n + ' 再加 1 个 ' + n + '，中间的 0 别漏。']], key: f + ':' + n })
  }

  function genKuo(s) {
    var d = s.difficulty, f = U.pick(d === 'L1' ? ['cheng', 'cheng', 'jia'] : d === 'L2' ? ['chu', 'chu', 'cheng', 'jia'] : ['lian', 'lian', 'chu', 'lian3']), a, b, c, k
    if (f === 'cheng') { b = R(2, 9); c = R(2, 9); k = R(2, d === 'L1' ? 9 : 12); var x = b * c * k, wh = U.rand() < 0.5; if (b === c) return null
      if (wh) return mk('kuo', { theme: f + 1, stem: '巧算：' + x + ' ÷ (' + b + ' × ' + c + ') = ？', ans: k, label: '得数是', suffix: '。', sol: [['去括号', '括号前面是 ÷，括号里的 × 要变成 ÷：' + x + ' ÷ ' + b + ' ÷ ' + c + '。'], ['列算式', x + ' ÷ ' + b + ' = ' + c * k + '，' + c * k + ' ÷ ' + c + ' = ' + k + '。']], key: f + ':' + [x, b, c] })
      b = U.pick([2, 4, 5, 25]); c = b === 25 ? 4 : b === 4 ? U.pick([5, 25]) : b === 2 ? 5 : U.pick([2, 4]); k = R(3, 19); x = b * c * k; return mk('kuo', { theme: f + 2, stem: '巧算：' + x + ' ÷ ' + b + ' ÷ ' + c + ' = ？', ans: k, label: '得数是', suffix: '。', sol: [['添括号', '连着除以两个数，就是除以它们的积：' + x + ' ÷ (' + b + ' × ' + c + ')。'], ['列算式', x + ' ÷ ' + b * c + ' = ' + k + '。']], key: f + 2 + ':' + [x, b, c] }) }
    if (f === 'jia') { b = U.pick([[25, 4], [125, 8], [5, 2]]); a = b[1]; c = R(2, 9); if (c === a) return null; return mk('kuo', { theme: f, stem: '巧算：' + a + ' × (' + b[0] + ' × ' + c + ') = ？', ans: a * b[0] * c, label: '得数是', suffix: '。', sol: [['去括号', '括号前面是 ×，去掉括号，里面的符号不变：' + a + ' × ' + b[0] + ' × ' + c + '。'], ['好朋友先乘', a + ' × ' + b[0] + ' = ' + a * b[0] + '，' + a * b[0] + ' × ' + c + ' = ' + a * b[0] * c + '。']], key: f + ':' + [a, c] }) }
    if (f === 'chu') { b = R(3, 29); k = R(2, 9); c = R(2, 9); a = b * k; if (b % c === 0 || a > 200) return null; return mk('kuo', { theme: f, stem: '巧算：' + a + ' ÷ (' + b + ' ÷ ' + c + ') = ？', ans: k * c, label: '得数是', suffix: '。', sol: [['去括号', '括号前面是 ÷，括号里的 ÷ 要变成 ×：' + a + ' ÷ ' + b + ' × ' + c + '。'], ['列算式', a + ' ÷ ' + b + ' = ' + k + '，' + k + ' × ' + c + ' = ' + k * c + '。'], ['小心陷阱', '写成 ' + a + ' ÷ ' + b + ' ÷ ' + c + ' 就错了。']], key: f + ':' + [a, b, c] }) }
    var P = U.shuffled([7, 11, 13, 17, 19, 23, 29, 31, 37]).slice(0, f === 'lian' ? 2 : 3), e = R(2, 9); k = R(2, 9); a = P[0] * k; P.push(e)
    if (a > 200) return null
    var br = [], op = []; for (var i = 0; i < P.length - 1; i++) { br.push('(' + P[i] + ' ÷ ' + P[i + 1] + ')'); op.push('÷ ' + P[i] + ' × ' + P[i + 1]) }
    return mk('kuo', { theme: f, stem: '巧算：　' + a + ' ÷ ' + br.join(' ÷ ') + ' = ？', ans: k * e, label: '得数是', suffix: '。', sol: [['去括号', '每个括号里的 ÷ 都变成 ×：' + a + ' ' + op.join(' ') + '。'], ['先抵消', P.slice(1, -1).map(function (p) { return '× ' + p + ' ÷ ' + p }).join('、') + ' 抵消，剩 ' + a + ' ÷ ' + P[0] + ' × ' + e + '。'], ['列算式', k + ' × ' + e + ' = ' + k * e + '。']], key: f + ':' + a + ',' + P })
  }

  function v5(x) { var c = 0; while (x % 5 === 0) { c++; x /= 5 } return c }
  function v2(x) { var c = 0; while (x % 2 === 0) { c++; x /= 2 } return c }
  function genLing(s) {
    var d = s.difficulty, f = U.pick(d === 'L1' ? ['ji', 'ji', 'dao'] : d === 'L2' ? ['dao', 'dao', 'ji'] : ['dao', 'duan', 'duan', 'ji']), i, L = [], five = [], c5 = 0, c2 = 0
    if (f === 'ji') {
      var n = d === 'L1' ? R(3, 4) : d === 'L2' ? R(4, 5) : R(5, 6), F = d === 'L1' ? [5, 5, 10, 15, 25] : [5, 15, 25, 35, 45, 75], E = d === 'L1' ? [2, 4, 6, 8, 12] : [2, 4, 6, 8, 12, 14, 16, 18, 22, 3, 7, 9], nf = R(1, Math.ceil(n / 2))
      L = U.shuffled(F.slice()).slice(0, nf).concat(U.shuffled(E).slice(0, n - nf)); if (new Set(L).size < n) return null; L = U.shuffled(L); L.forEach(function (x) { c5 += v5(x); c2 += v2(x) }); if (!c5 || !c2) return null
      var z = Math.min(c5, c2); if (z < 2 && d !== 'L1') return null
      return mk('ling', { theme: f, stem: '不用算出得数，下面算式的得数末尾有几个 0？　' + L.join(' × '), ans: z, unit: '个', label: '末尾有', suffix: '个 0。', work: '找一找', sol: [['想一想', '一个 2 和一个 5 乘出一个 0，看能配成几对。'], ['找 5', L.filter(v5).map(function (x) { return x + ' 里有 ' + v5(x) + ' 个' }).join('，') + '，一共 ' + c5 + ' 个 5。'], ['找 2', L.filter(v2).map(function (x) { return x + ' 里有 ' + v2(x) + ' 个' }).join('，') + '，一共 ' + c2 + ' 个 2。'], ['配对', (c5 === c2 ? '一样多' : c5 < c2 ? '5 少' : '2 少') + '，能配 ' + z + ' 对。']], key: f + ':' + L.slice().sort(function (a, b) { return a - b }) })
    }
    var A = 1, B = d === 'L1' ? R(5, 15) : d === 'L2' ? R(10, 30) : R(26, 60); if (f === 'duan') { A = R(5, 40); B = A + R(10, 25) }
    for (i = A; i <= B; i++) if (i % 5 === 0) { five.push(i); c5 += v5(i) }
    var tw = five.filter(function (x) { return x % 25 === 0 })
    return mk('ling', { theme: f, stem: (f === 'dao' ? '1 × 2 × 3 × … × ' + B : A + ' × ' + (A + 1) + ' × ' + (A + 2) + ' × … × ' + B) + ' 的得数，末尾有几个连着的 0？', ans: c5, unit: '个', label: '末尾有', suffix: '个 0。', work: '找一找', sol: [['想一想', '一个 2 和一个 5 乘出一个 0。双数很多，2 一定够，只要数有几个 5。'], ['找 5 的倍数', five.join('、') + '，有 ' + five.length + ' 个。'], tw.length ? ['小心陷阱', tw.join('、') + ' 里' + (tw.length > 1 ? '都' : '') + '有 2 个 5（25 = 5 × 5），' + (tw.length > 1 ? '各' : '') + '要多数 1 个：' + five.length + ' + ' + tw.length + ' = ' + c5 + '。'] : ['所以', '有 ' + c5 + ' 个 5，就有 ' + c5 + ' 个 0。']], key: f + ':' + A + ',' + B })
  }

  var TOPIC = {
    id: 'chengchujj2',
    no: '05',
    stage: 'L2B',
    name: '乘除巧算二（进阶）',
    lesson: {
      v2: true,
      type: 'method',
      title: '乘除巧算二（进阶） · 方法讲解',
      goal: '会算头同尾合十的乘法；记住 37 × 3 = 111、7 × 11 × 13 = 1001；会去括号；会数末尾有几个 0。',
      think: { q: '45 × 45 = 2025。不列竖式，44 × 46 是多少？', a: '是 2024，比 2025 少 1。44 × 46 = 44 × 45 + 44，45 × 45 = 44 × 45 + 45，所以正好少 1。别的数也一样：两个一样的数相乘，把一个减 1、另一个加 1，积就少 1。' },
      sections: [
        { kind: 'hook', paras: ['「乘除巧算（进阶）」学过好朋友先乘、看成整百再补。', '两位数乘两位数还没学竖式，可是 23 × 27 一眼就能看出是 621！看看 2、3、7 是怎么变成 6 和 21 的？'] },
        { kind: 'move', name: '头同尾合十', tip: '头是十位，尾是个位：十位一样，个位加起来是 10。', steps: ['前面写：头 ×（头 + 1）。', '后面写：尾 × 尾，一定要占两位。', '反过来「尾同头合十」：前面是头 × 头 + 尾，后面是尾 × 尾。'], pitfall: '41 × 49：1 × 9 = 9，要写成 09，得 2009。', variants: ['tou'] },
        { kind: 'move', name: '认出特殊的数', tip: '37 × 3 = 111，7 × 11 × 13 = 1001。', steps: ['看到 37，找 3：几个 3 就是几个 111。', '看到 7、11、13 一起乘，换成 1001。', '乘 101、1001，就是整百整千个再加 1 个。'], pitfall: '25 × 1001 = 25025，中间的 0 别漏。', variants: ['te'] },
        { kind: 'move', name: '去括号，看前面', tip: '括号前面是 ÷，里面的 × ÷ 要对换。', steps: ['前面是 ×：去掉括号，符号不变。', '前面是 ÷：里面的 × 变 ÷，÷ 变 ×。', '去完括号，先把能抵消的划掉。'], pitfall: '12 ÷ (6 ÷ 2) 是 4，不是 12 ÷ 6 ÷ 2 = 1。', variants: ['kuo'] },
        { kind: 'move', name: '几个 0，数几个 5', tip: '一个 2 配一个 5，乘出一个 0。', steps: ['从 1 连着乘：2 很多，只数 5。', '找出所有 5 的倍数。', '25、50 里有两个 5，要多数一个。', '只有几个数相乘：2 和 5 都数，看少的那个。'], pitfall: '不是只有末尾是 0 的数才会乘出 0。', variants: ['ling'] },
        { kind: 'pick', rows: [['十位一样，个位合十', '头同尾合十', ['tou']], ['有 37、101、7 × 11 × 13', '认出特殊的数', ['te']], ['算式里有括号，只有 × ÷', '去括号，看前面', ['kuo']], ['问末尾有几个 0', '几个 0，数几个 5', ['ling']]] },
        { kind: 'chant', chant: '头同尾合十，头乘头加一；除号去括号，乘除换一换；几零数几五。' }
      ]
    },
    variants: [
      { id: 'tou', setting: 'vCc2Tou', label: '头同尾合十', idea: '十位一样、个位合十：前面写头乘比头大一的数，后面写尾乘尾，占两位。', lessonOk: function (q) { return q.theme === 'tou' }, gen: U.retry(genTou) },
      { id: 'te', setting: 'vCc2Te', label: '特殊的数', idea: '37 乘 3 是 111，7、11、13 乘起来是 1001，看到就换过去算。', lessonOk: function (q) { return /^(san|qian|qian3)$/.test(q.theme) }, gen: U.retry(genTe) },
      { id: 'kuo', setting: 'vCc2Kuo', label: '去括号', idea: '括号前面是除号，去掉括号以后里面的乘变除、除变乘，再先抵消。', lessonOk: function (q) { return /^(cheng1|chu)$/.test(q.theme) }, gen: U.retry(genKuo) },
      { id: 'ling', setting: 'vCc2Ling', label: '末尾几个 0', idea: '一个 2 配一个 5 得一个 0，连着乘的时候 2 很多，只要数有几个 5。', gen: U.retry(genLing) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '乘除巧算二（进阶）练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.chengchujj2 = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
