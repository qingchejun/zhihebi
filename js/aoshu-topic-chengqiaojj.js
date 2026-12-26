/**
 * 知识点「乘法巧算（进阶）」（三年级上 09，对照大白本三年级第 1 讲、学而思秘籍 5 级第 13 讲例 5、练 12～18；拆题笔记 docs/l3/三上-09-乘法巧算（进阶）.md）。
 * method 四招：没有相同的，搬倍数造一个（zao）；拆一个数，提两次（chai）；重复的数，拆成乘 101（chong）；拆开再抵消（di）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkChengqiaojj。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var ID = 'chengqiaojj'
  function calc(v, th, e, ans, sol) { return U.makeQ(ID, v, { theme: th, stem: '用巧办法算一算：　' + e + ' =', ans: ans, label: '等于', work: '写出巧算的步骤', sol: sol, key: th + ':' + e }) }
  function sw(a, b) { return U.rand() < 0.5 ? a + ' × ' + b : b + ' × ' + a }

  /* p × (a·m) + a × q，p·m + q 是整十整百 */
  function genZao(s) {
    var L = s.difficulty, a, m, p, q, T, big
    if (L === 'L1') { a = R(11, 39); m = R(2, 4); p = R(6, 24); T = 100 }
    else if (L === 'L2') { a = R(12, 79); m = R(2, 6); p = R(12, 48); T = U.pick([100, 200, 300]) }
    else { a = U.pick([111, 222, 333, R(121, 456)]); m = R(2, 6); p = R(23, 160); T = U.pick([200, 300, 500, 1000]) }
    q = T - p * m; big = a * m
    if (q < 11 || a % 10 === 0 || p % 10 === 0 || p === a || q === a || q === big || p === q) return null
    var sub = L !== 'L1' && U.rand() < 0.35
    if (sub) { q = p * m - T; if (q < 11 || q === a || q === big) return null }
    var sg = sub ? ' − ' : ' + '
    return calc('zao', sub ? 'jian' : 'jia', sw(p, big) + sg + sw(a, q), a * T, [
      ['找倍数', big + ' = ' + a + ' × ' + m + '，' + big + ' 里藏着 ' + a + '。'],
      ['搬过去', p + ' × ' + big + ' = ' + p + ' × ' + m + ' × ' + a + ' = ' + p * m + ' × ' + a + '。'],
      ['提出来', a + ' × (' + p * m + sg + q + ') = ' + a + ' × ' + T + ' = ' + a * T + '。']])
  }
  function genChai(s) {
    var L = s.difficulty, x, m, n, y, D, t = U.pick(L === 'L1' ? ['er'] : L === 'L2' ? ['er', 'san'] : ['san', 'ping'])
    if (t === 'ping') { /* 两个乘法相减，大的数拆成小的数加整十 */
      x = R(23, 68); m = R(12, 49); n = U.pick([10, 20, 50, 100]); D = R(3, 29)
      /* (x+n)×(m+D)：= x×(m+D) + n×(m+D)，减掉 x × m */
      if (x % 10 === 0 || (m + D) % 10 === 0 || m % 10 === 0) return null
      return calc('chai', t, (x + n) + ' × ' + (m + D) + ' − ' + x + ' × ' + m, (x + n) * (m + D) - x * m, [
        ['拆一个数', (x + n) + ' = ' + x + ' + ' + n + '，分开乘：' + x + ' × ' + (m + D) + ' + ' + n + ' × ' + (m + D) + '。'],
        ['提一次', x + ' × ' + (m + D) + ' − ' + x + ' × ' + m + ' = ' + x + ' × ' + D + ' = ' + x * D + '。'],
        ['加上另一份', n + ' × ' + (m + D) + ' = ' + n * (m + D) + '，' + x * D + ' + ' + n * (m + D) + ' = ' + ((x + n) * (m + D) - x * m) + '。']])
    }
    /* x × m + (x + D) × n，m + n = 100 */
    x = R(12, L === 'L1' ? 49 : 89); m = R(21, 79); n = 100 - m; D = U.pick(L === 'L1' ? [10, 100] : [10, 20, 50, 100, 200])
    if (m % 10 === 0 || x % 10 === 0 || m === n) return null
    y = x + D
    var ans = x * m + y * n, tail = [['拆一个数', y + ' = ' + x + ' + ' + D + '，' + y + ' × ' + n + ' = ' + x + ' × ' + n + ' + ' + D + ' × ' + n + '。'], ['提一次', x + ' × (' + m + ' + ' + n + ') = ' + x + ' × 100 = ' + x * 100 + '。'], ['加上另一份', x * 100 + ' + ' + D + ' × ' + n + ' = ' + x * 100 + ' + ' + D * n + ' = ' + ans + '。']]
    if (t === 'er') return calc('chai', t, x + ' × ' + m + ' + ' + y + ' × ' + n, ans, tail)
    var u = R(11, y - 11)
    if (u === x || y - u === x || u % 10 === 0 || u === y - u) return null
    return calc('chai', t, x + ' × ' + m + ' + ' + u + ' × ' + n + ' + ' + (y - u) + ' × ' + n, ans, [['先提一次', u + ' × ' + n + ' + ' + (y - u) + ' × ' + n + ' = ' + y + ' × ' + n + '。']].concat(tail.map(function (r, i) { return i === 1 ? ['再提一次', r[1]] : r })))
  }
  function genChong(s) {
    var L = s.difficulty, t = U.pick(L === 'L1' ? ['chu', 'jian0'] : L === 'L2' ? ['jian', 'chu', 'dui'] : ['dui4', 'jian', 'dui']), a = R(12, 98), b = R(12, 98), k = R(2, 9)
    if (a === b || a % 11 === 0 || b % 11 === 0) return null
    if (t === 'chu') {
      var g = L === 'L1' ? 101 : 10101, m = R(2, 6), w2
      a = R(12, 49); w2 = a * m
      if (a % 11 === 0 || w2 > 99) return null
      return calc('chong', t, w2 * g + ' ÷ ' + a, g * m, [['看重复', w2 * g + ' 是 ' + w2 + ' 重复了 ' + (g === 101 ? 2 : 3) + ' 次，就是 ' + w2 + ' × ' + g + '。'], ['先除', w2 + ' ÷ ' + a + ' = ' + m + '。'], ['算一算', m + ' × ' + g + ' = ' + m * g + '。']])
    }
    if (t === 'jian0' || t === 'jian') { /* k·a × bb − b × aa = a·b·101·(k−1) */
      a = R(12, t === 'jian0' ? 19 : 39); b = R(12, t === 'jian0' ? 25 : 49); k = R(2, 4)
      if (a === b || a % 11 === 0 || b % 11 === 0 || a * k > 99) return null
      var A = a * k, r = a * b * (k - 1)
      return calc('chong', 'jian', A + ' × ' + b * 101 + ' − ' + b + ' × ' + a * 101, r * 101, [['看重复', b * 101 + ' = ' + b + ' × 101，' + a * 101 + ' = ' + a + ' × 101。'], ['提出来', '两边都有 ' + b + ' × 101，提出来：' + b + ' × 101 × (' + A + ' − ' + a + ')。'], ['算一算', b + ' × ' + (A - a) + ' = ' + r + '，' + r + ' × 101 = ' + r * 101 + '。']])
    }
    var n = t === 'dui' ? R(13, 98) : R(102, 2099), w = t === 'dui' ? 100 : n > 1000 ? 10000 : 1000, z = n - 1
    if (n % 100 === 0 || String(z).length !== String(n).length) return null
    return calc('chong', 'dui', n + ' × ' + (z * w + n) + ' − ' + z + ' × ' + (n * w + z), 2 * n - 1, [
      ['拆开看', (z * w + n) + ' = ' + z * w + ' + ' + n + '，' + (n * w + z) + ' = ' + n * w + ' + ' + z + '。'],
      ['先抵消', n + ' × ' + z * w + ' 和 ' + z + ' × ' + n * w + ' 一样大，减掉了。'],
      ['剩下的', n + ' × ' + n + ' − ' + z + ' × ' + z + '：多一个 ' + n + '，再多一个 ' + z + '，' + n + ' + ' + z + ' = ' + (2 * n - 1) + '。']])
  }
  function genDi(s) {
    var L = s.difficulty, t = U.pick(L === 'L1' ? ['san', 'qi'] : L === 'L2' ? ['san', 'san2', 'lian'] : ['si', 'san2', 'lian']), a, b, c, u, x
    if (t === 'qi') { a = R(2, 9); b = R(2, 9); c = R(2, 9); if (a * b % c || a === c || b === c || a === b) return null; u = 37; return calc('di', t, 37 * a + ' × ' + b + ' ÷ ' + 37 * c, a * b / c, [['找相同的', 37 * a + ' = 37 × ' + a + '，' + 37 * c + ' = 37 × ' + c + '。'], ['抵消 37', a + ' × ' + b + ' ÷ ' + c + ' = ' + a * b / c + '。']]) }
    if (t === 'san' || t === 'san2') {
      a = R(2, 9); b = R(2, 9); c = R(2, 9); u = t === 'san' ? 111 : 1111
      if (a * b % c || a === c || b === c || a === b) return null
      x = a * b / c
      return calc('di', 'san', u * a + ' × ' + u * b + ' ÷ ' + u * c, x * u, [['拆一拆', u * a + ' = ' + u + ' × ' + a + '，' + u * b + ' = ' + u + ' × ' + b + '，' + u * c + ' = ' + u + ' × ' + c + '。'], ['抵消', '乘一个 ' + u + ' 又除以 ' + u + '，划掉；剩下 ' + a + ' × ' + b + ' ÷ ' + c + ' = ' + x + '。'], ['算一算', '还剩一个 ' + u + '：' + u + ' × ' + x + ' = ' + u * x + '。']])
    }
    if (t === 'lian') { /* 两个数的积 ÷ 拆出来的两部分 */
      a = R(12, 39); b = R(12, 39); c = R(2, 9); x = R(2, 9)
      if (a % 10 === 0 || b % 10 === 0 || a === b || c === x) return null
      return calc('di', t, a * c + ' × ' + b * x + ' ÷ (' + a + ' × ' + b + ')', c * x, [['拆一拆', a * c + ' = ' + a + ' × ' + c + '，' + b * x + ' = ' + b + ' × ' + x + '。'], ['抵消', a + ' 和 ' + b + ' 都是乘了又除，划掉。'], ['算一算', c + ' × ' + x + ' = ' + c * x + '。']])
    }
    /* si：999 = 27 × 37 */
    a = R(2, 9); b = R(2, 8); x = 27 * a
    return calc('di', t, 37 * b + ' × ' + x + ' ÷ 999', a * b, [['记住', '37 × 27 = 999。'], ['拆一拆', 37 * b + ' = 37 × ' + b + '，' + x + ' = 27 × ' + a + '。'], ['抵消', '37 × 27 正好是 999，划掉。剩下 ' + b + ' × ' + a + ' = ' + a * b + '。']])
  }

  var TOPIC = {
    id: ID,
    no: '09',
    stage: 'L3A',
    name: '乘法巧算（进阶）',
    lesson: {
      v2: true,
      type: 'method',
      title: '乘法巧算进阶 · 方法讲解',
      goal: '两边没有相同的数，会搬倍数造一个；会拆一个数，提两次；认得 3737 这样重复的数；会把数拆开再抵消。',
      think: { q: '1234 + 2341 + 3412 + 4123，不列竖式，怎么一下子算出来？', a: '11110。看每一位：个位、十位、百位、千位上都是 1、2、3、4，加起来都是 10。10 个 1111 就是 11110。' },
      sections: [
        { kind: 'hook', paras: ['「乘法巧算：拆开凑整」学过分开乘，也学过把相同的数提出来。', '24 × 99 + 33 × 228，两边没有相同的数，怎么提？', '先看能不能凑整，再看有没有倍数关系，都没有就拆一个数。99 是 33 的 3 倍，相同的数就藏在里面。'] },
        { kind: 'move', name: '搬倍数，造一个相同的', tip: '99 = 33 × 3，把 3 搬给旁边的 24。', steps: ['看两边，哪个数是另一个数的几倍。', '把这个倍数搬给和它相乘的数：24 × 99 = 72 × 33。', '两边都有 33 了，提出来。'], pitfall: '倍数只能搬给和它相乘的那个数，不能搬到加号另一边。', variants: ['zao'] },
        { kind: 'move', name: '拆一个数，提两次', tip: '一次提不干净，就把大的数拆开再提。', steps: ['有相同的先提一次。', '剩下的两个数，把大的拆成「小的 + 多出来的」。', '再提一次，最后加上多出来的那一份。'], pitfall: '多出来的那一份也要乘，别只加多出来的数。', variants: ['chai'] },
        { kind: 'move', name: '重复的数，拆成乘 101', tip: '3737 = 37 × 101，252525 = 25 × 10101。', steps: ['两位数重复 2 次，是乘 101；重复 3 次，是乘 10101。', '拆开以后，两边常常就有相同的数。', '前后两半差 1 的，拆成「整百 + 零头」，整百的部分会抵消。'], pitfall: '37 × 11 = 407，不是 3737。中间隔着一位，要乘 101。', variants: ['chong'] },
        { kind: 'move', name: '拆开，再抵消', tip: '乘了又除以同一个数，等于没变。', steps: ['把每个数拆成乘的样子：333 = 111 × 3，666 = 111 × 6。', '乘和除都有的，划掉。', '剩下的再算。'], pitfall: '只剩一个 111 时别忘了它。划掉一对，不是全划掉。', variants: ['di'] },
        { kind: 'pick', rows: [['两边相乘再相加，有倍数关系', '搬倍数，造一个相同的', ['zao']], ['两边有一对加起来是 100，另一对不一样', '拆一个数，提两次', ['chai']], ['有 3737、252525 这样的数', '重复的数，拆成乘 101', ['chong']], ['几个数乘完再除', '拆开，再抵消', ['di']]] },
        { kind: 'chant', chant: '先看凑整再看倍，都没有就拆一位；重复的数乘一〇一，乘了又除都划去。' }
      ]
    },
    variants: [
      { id: 'zao', setting: 'vCqjZao', label: '造一个相同的数', idea: '一个数是另一个数的几倍，就把倍数搬给旁边的数，造出相同的数再提出来。', lessonOk: function (q) { return q.theme === 'jia' }, gen: U.retry(genZao) },
      { id: 'chai', setting: 'vCqjChai', label: '拆开提两次', idea: '把大的数拆成小的数加上多出来的，提一次相同的数，再加另一份。', lessonOk: function (q) { return q.theme !== 'ping' }, gen: U.retry(genChai) },
      { id: 'chong', setting: 'vCqjChong', label: '重复的数', idea: '两位数重复两次就是乘 101，拆开以后两边就有相同的数。', lessonOk: function (q) { return q.theme === 'jian' }, gen: U.retry(genChong) },
      { id: 'di', setting: 'vCqjDi', label: '拆开抵消', idea: '把数拆成乘的样子，乘和除里都有的数划掉，剩下的再算。', lessonOk: function (q) { return q.theme !== 'qi' }, gen: U.retry(genDi) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '乘法巧算进阶 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics[ID] = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
