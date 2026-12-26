/**
 * 知识点「双归一：1 人 1 天算 1 份」（三年级上 14，对照学而思 5 级第 8 讲例 4～6；拆题笔记 docs/l3/三上-14-双归一.md）。
 * method 两招：除两次，先求 1 人 1 天做多少（ci）；1 人 1 天当 1 份，先数一共几份（fen 直接问，jia 中途加人、减时间）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkGuiyi2。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var ID = 'guiyi2'
  var tu = root.SumSum.aoshu.topics.guiyi.tools.tu

  var JOB = [
    { p: '名工人', t: '小时', v: '加工', u: '个', n: '零件' },
    { p: '台机器', t: '小时', v: '生产', u: '瓶', n: '饮料' },
    { p: '名同学', t: '天', v: '叠', u: '只', n: '纸鹤' },
    { p: '台织布机', t: '小时', v: '织', u: '米', n: '布' },
    { p: '辆卡车', t: '趟', v: '运', u: '吨', n: '沙子' },
    { p: '头牛', t: '天', v: '吃', u: '千克', n: '草' }
  ]
  function mk(v, th, o) { o.theme = th; o.key = th + ':' + o.key; return U.makeQ(ID, v, o) }

  function genCi(s) {
    var L = s.difficulty, j = U.pick(JOB), a = R(2, L === 'L1' ? 6 : 9), b = R(2, L === 'L1' ? 6 : 9), e = L === 'L1' ? R(2, 10) : R(6, 25), T = a * b * e, c = R(2, 15), d = R(2, L === 'L1' ? 6 : 12), X = c * d * e
    if (a === b || T > 2500 || X > 4000 || c === a || d === b || c === d) return null
    var th = L === 'L1' ? U.pick(['yi', 'shun']) : L === 'L2' ? U.pick(['shun', 'ren', 'shi']) : U.pick(['jiaren', 'jiashi', 'ren'])
    var A = a + ' ' + j.p, B = b + ' ' + j.t, head = A + ' ' + B + j.v + ' ' + T + ' ' + j.u + j.n + '。', one = '1 ' + j.p.slice(0, 1), key = [j.n, a, b, e, c, d].join(',')
    var s1 = ['先除一次', one + j.p.slice(1) + ' ' + B + '：' + T + ' ÷ ' + a + ' = ' + T / a + '（' + j.u + '）。'], s2 = ['再除一次', one + j.p.slice(1) + ' 1 ' + j.t + '：' + T / a + ' ÷ ' + b + ' = ' + e + '（' + j.u + '）。']
    function pic(l) { return tu([[A, B, T + ' ' + j.u], ['1 ' + j.p, B, T / a + ' ' + j.u], ['1 ' + j.p, '1 ' + j.t, e + ' ' + j.u], l], ['÷ ' + a, '÷ ' + b, '']) }
    if (th === 'yi') return mk('ci', th, { stem: head + '1 ' + j.p + ' 1 ' + j.t + j.v + '多少' + j.u + '？', ans: e, label: '1 ' + j.p + ' 1 ' + j.t + j.v, suffix: j.u + '。', sol: [s1, s2], dia: tu([[A, B, T + ' ' + j.u], ['1 ' + j.p, B, T / a + ' ' + j.u], ['1 ' + j.p, '1 ' + j.t, '？' + j.u]], ['÷ ' + a, '÷ ' + b]), key: [j.n, a, b, e].join(',') })
    if (th === 'shun') return mk('ci', th, { stem: head + '照这样算，' + c + ' ' + j.p + ' ' + d + ' ' + j.t + '能' + j.v + '多少' + j.u + '？', ans: X, label: '能' + j.v, suffix: j.u + '。', sol: [s1, s2, ['再乘两次', e + ' × ' + c + ' × ' + d + ' = ' + X + '（' + j.u + '）。']], dia: pic([c + ' ' + j.p, d + ' ' + j.t, '？' + j.u]), key: key })
    var s3 = ['看 1 份', (th === 'shi' || th === 'jiashi' ? c + ' ' + j.p + ' 1 ' + j.t + '：' + e + ' × ' + c + ' = ' + e * c : '1 ' + j.p + ' ' + d + ' ' + j.t + '：' + e + ' × ' + d + ' = ' + e * d) + '（' + j.u + '）。']
    if (th === 'ren') return mk('ci', th, { stem: head + '照这样算，要 ' + d + ' ' + j.t + j.v + ' ' + X + ' ' + j.u + '，需要多少' + j.p + '？', ans: c, label: '需要', suffix: j.p + '。', sol: [s1, s2, s3, ['看有几份', X + ' ÷ ' + e * d + ' = ' + c + '（' + j.p.slice(0, 1) + '）。']], dia: pic(['？' + j.p, d + ' ' + j.t, X + ' ' + j.u]), key: key })
    if (th === 'shi') return mk('ci', th, { stem: head + '照这样算，' + c + ' ' + j.p + j.v + ' ' + X + ' ' + j.u + '，要多少' + j.t + '？', ans: d, label: '要', suffix: j.t + '。', sol: [s1, s2, s3, ['看有几份', X + ' ÷ ' + e * c + ' = ' + d + '（' + j.t + '）。']], dia: pic([c + ' ' + j.p, '？' + j.t, X + ' ' + j.u]), key: key })
    if (th === 'jiaren') { if (c <= a) return null; return mk('ci', th, { stem: head + '照这样算，要 ' + d + ' ' + j.t + j.v + ' ' + X + ' ' + j.u + '，还要增加多少' + j.p + '？', ans: c - a, label: '还要增加', suffix: j.p + '。', sol: [s1, s2, s3, ['一共要几' + j.p, X + ' ÷ ' + e * d + ' = ' + c + '（' + j.p.slice(0, 1) + '）。'], ['小心陷阱', '原来有 ' + a + ' ' + j.p + '，增加 ' + c + ' − ' + a + ' = ' + (c - a) + '（' + j.p.slice(0, 1) + '）。']], dia: pic(['？' + j.p, d + ' ' + j.t, X + ' ' + j.u]), key: key }) }
    /* jiashi：加了几个人一起做，要几小时 */
    if (c <= a) return null
    return mk('ci', th, { stem: head + '照这样算，再增加 ' + (c - a) + ' ' + j.p + '，一起' + j.v + ' ' + X + ' ' + j.u + '，要多少' + j.t + '？', ans: d, label: '要', suffix: j.t + '。', sol: [s1, s2, ['一共几' + j.p, a + ' + ' + (c - a) + ' = ' + c + '（' + j.p.slice(0, 1) + '）。'], s3, ['看有几份', X + ' ÷ ' + e * c + ' = ' + d + '（' + j.t + '）。']], dia: pic([c + ' ' + j.p, '？' + j.t, X + ' ' + j.u]), key: key })
  }

  var WK = [['修一条路', '人', '天', '修'], ['做一批灯笼', '人', '天', '做'], ['盖一间小木屋', '人', '天', '盖'], ['挖一条水渠', '人', '天', '挖'], ['抄一批稿子', '人', '小时', '抄']]
  function genFen(s) {
    var L = s.difficulty, w = U.pick(WK), t
    for (t = 0; t < 300; t++) {
      if (L !== 'L3') {
        var a = R(3, L === 'L1' ? 10 : 24), b = R(3, L === 'L1' ? 10 : 20), c = R(2, L === 'L1' ? 12 : 36), n = a * b, lack = U.rand() < 0.5
        if (n % c || c === a || n / c < 2 || n / c > 40 || n / c === c) continue
        var d = n / c, key = [w[3], a, b, c].join(',')
        var s1 = ['数一共几份', '1 人 1 ' + w[2] + '算 1 份，一共 ' + a + ' × ' + b + ' = ' + n + '（份），份数不变。']
        if (lack) return mk('fen', 'ren', { stem: w[0] + '，' + a + ' 人 ' + b + ' ' + w[2] + w[3] + '完。每人每' + w[2] + w[3] + '的一样多，要 ' + d + ' ' + w[2] + w[3] + '完，需要多少人？', ans: c, label: '需要', suffix: '人。', sol: [s1, ['重新分', n + ' ÷ ' + d + ' = ' + c + '（人）。']], dia: tu([[a + ' 人', b + ' ' + w[2], '共 ' + n + ' 份'], ['？人', d + ' ' + w[2], '共 ' + n + ' 份']], []), key: key })
        return mk('fen', 'tian', { stem: w[0] + '，' + a + ' 人 ' + b + ' ' + w[2] + w[3] + '完。每人每' + w[2] + w[3] + '的一样多，' + c + ' 人' + w[3] + '，要多少' + w[2] + '？', ans: d, label: '要', suffix: w[2] + '。', sol: [s1, ['重新分', n + ' ÷ ' + c + ' = ' + d + '（' + w[2] + '）。']], dia: tu([[a + ' 人', b + ' ' + w[2], '共 ' + n + ' 份'], [c + ' 人', '？' + w[2], '共 ' + n + ' 份']], []), key: key })
      }
      /* 12 人、每天 8 小时、10 天；人数、每天的小时都变 */
      var p = R(4, 20), h = R(6, 10), k = R(4, 20), q = p + R(-3, 12), g = h + R(-3, 2), N = p * h * k
      if (q === p || g === h || q < 3 || g < 4 || g > 10 || N % (q * g) || N / q / g === k || N / q / g < 2 || N / q / g > 40) continue
      var z = N / q / g; w = WK[R(0, 3)]
      return mk('fen', 'san', { stem: w[0] + '，' + p + ' 人每天做 ' + h + ' 小时，' + k + ' 天做完。改成 ' + q + ' 人每天做 ' + g + ' 小时，多少天做完？', ans: z, label: '', suffix: '天做完。', sol: [['数一共几份', '1 人 1 小时算 1 份，一共 ' + p + ' × ' + h + ' × ' + k + ' = ' + N + '（份），份数不变。'], ['现在一天几份', q + ' × ' + g + ' = ' + q * g + '（份）。'], ['重新分', N + ' ÷ ' + q * g + ' = ' + z + '（天）。']], dia: tu([[p + ' 人', '每天 ' + h + ' 小时', k + ' 天', '共 ' + N + ' 份'], [q + ' 人', '每天 ' + g + ' 小时', '？天', '共 ' + N + ' 份']], []), key: [w[3], p, h, k, q, g].join(',') })
    }
    return null
  }
  function genJia(s) {
    var L = s.difficulty, w = U.pick(WK), t
    for (t = 0; t < 400; t++) {
      var a = R(3, L === 'L1' ? 10 : 20), b = R(4, L === 'L1' ? 12 : 24), x = R(1, L === 'L1' ? 8 : 15), n = a * b, th = L === 'L1' ? 'qian' : L === 'L2' ? U.pick(['zhong', 'qian2']) : U.pick(['zhong2', 'zou', 'liang'])
      var s1 = ['数一共几份', '1 人 1 ' + w[2] + '算 1 份，一共 ' + a + ' × ' + b + ' = ' + n + '（份）。'], st = w[0] + '，' + a + ' 人 ' + b + ' ' + w[2] + w[3] + '完。每人每' + w[2] + w[3] + '的一样多。', key = [w[3], a, b, x].join(','), c = a + x
      if (th === 'qian' || th === 'qian2') {
        if (n % c || n / c < 2) continue
        var d = n / c, F = ['重新分', n + ' ÷ ' + c + ' = ' + d + '（' + w[2] + '）。'], G = ['比一比', '提前 ' + b + ' − ' + d + ' = ' + (b - d) + '（' + w[2] + '）。'], D = tu([[a + ' 人', b + ' ' + w[2], '共 ' + n + ' 份'], th === 'qian' ? [c + ' 人', '？' + w[2], '共 ' + n + ' 份'] : ['？人', d + ' ' + w[2], '共 ' + n + ' 份']], [])
        if (th === 'qian') return mk('jia', th, { stem: st + '增加 ' + x + ' 人一起' + w[3] + '，可以提前多少' + w[2] + w[3] + '完？', ans: b - d, label: '提前', suffix: w[2] + '。', sol: [s1, ['现在几人', a + ' + ' + x + ' = ' + c + '（人）。'], F, G], dia: D, key: key })
        return mk('jia', th, { stem: st + '要提前 ' + (b - d) + ' ' + w[2] + w[3] + '完，要增加多少人？', ans: x, label: '要增加', suffix: '人。', sol: [s1, ['用几' + w[2], b + ' − ' + (b - d) + ' = ' + d + '（' + w[2] + '）。'], ['重新分', n + ' ÷ ' + d + ' = ' + c + '（人）。'], ['小心陷阱', '原来有 ' + a + ' 人，增加 ' + c + ' − ' + a + ' = ' + x + '（人）。']], dia: D, key: key })
      }
      var k = R(1, b - 3), left = n - a * k, sl = ['还剩几份', w[3] + '了 ' + a + ' × ' + k + ' = ' + a * k + '（份），还剩 ' + n + ' − ' + a * k + ' = ' + left + '（份）。']
      function pic(m, u) { return tu([[a + ' 人', b + ' ' + w[2], '共 ' + n + ' 份'], [a + ' 人', '先 ' + k + ' ' + w[2], a * k + ' 份'], [m, u, '剩 ' + left + ' 份']], []) }
      key += ',' + k
      if (th === 'zhong' || th === 'zou') {
        c = th === 'zhong' ? a + x : a - x
        if (c < 2 || left % c || left / c < 2) continue
        return mk('jia', th, { stem: st + w[3] + '了 ' + k + ' ' + w[2] + '以后，' + (th === 'zhong' ? '又来了 ' : '走了 ') + x + ' 人，还要多少' + w[2] + '才能' + w[3] + '完？', ans: left / c, label: '还要', suffix: w[2] + '。', sol: [s1, sl, ['现在几人', a + (th === 'zhong' ? ' + ' : ' − ') + x + ' = ' + c + '（人）。'], ['重新分', left + ' ÷ ' + c + ' = ' + left / c + '（' + w[2] + '）。']], dia: pic(c + ' 人', '？' + w[2]), key: key })
      }
      if (th === 'zhong2') {
        var e = b - k - R(1, 6)
        if (e < 2 || left % e || left / e <= a) continue
        c = left / e
        return mk('jia', th, { stem: st + w[3] + '了 ' + k + ' ' + w[2] + '以后，要剩下的在 ' + e + ' ' + w[2] + '里' + w[3] + '完，要再来多少人？', ans: c - a, label: '要再来', suffix: '人。', sol: [s1, sl, ['一共要几人', left + ' ÷ ' + e + ' = ' + c + '（人）。'], ['小心陷阱', '原来有 ' + a + ' 人，再来 ' + c + ' − ' + a + ' = ' + (c - a) + '（人）。']], dia: pic('？人', e + ' ' + w[2]), key: key + ',' + e })
      }
      /* liang：草够几头牛吃几天，先吃几天再加牛 */
      c = a + x; if (left % c || left / c < 2) continue
      return mk('jia', th, { stem: '一堆草，够 ' + a + ' 头牛吃 ' + b + ' 天。每头牛每天吃的一样多，吃了 ' + k + ' 天以后，又牵来 ' + x + ' 头牛，剩下的草还能吃多少天？', ans: left / c, label: '还能吃', suffix: '天。', sol: [['数一共几份', '1 头牛 1 天吃 1 份，一共 ' + a + ' × ' + b + ' = ' + n + '（份）。'], ['还剩几份', '吃了 ' + a + ' × ' + k + ' = ' + a * k + '（份），还剩 ' + n + ' − ' + a * k + ' = ' + left + '（份）。'], ['现在几头', a + ' + ' + x + ' = ' + c + '（头）。'], ['重新分', left + ' ÷ ' + c + ' = ' + left / c + '（天）。']], dia: tu([[a + ' 头', b + ' 天', '共 ' + n + ' 份'], [a + ' 头', '先 ' + k + ' 天', a * k + ' 份'], [c + ' 头', '？天', '剩 ' + left + ' 份']], []), key: [a, b, x, k].join(',') })
    }
    return null
  }

  var TOPIC = {
    id: ID,
    no: '14',
    stage: 'L3A',
    name: '双归一：1 人 1 天算 1 份',
    lesson: {
      v2: true,
      type: 'method',
      title: '双归一 · 方法讲解',
      goal: '人数和时间都在变，会除两次，求出 1 人 1 天做多少；不知道一共做多少时，会把 1 人 1 天当 1 份来数。',
      think: { q: '3 只猫 3 天吃 9 条鱼。照这样，9 只猫 9 天吃多少条鱼？', a: '81 条。1 只猫 3 天吃 3 条，1 天吃 1 条，9 只猫 9 天吃 1 × 9 × 9 = 81（条），不是 27 条。' },
      sections: [
        { kind: 'hook', paras: ['「归一和归总」那一课，只有时间在变。这一课人数和时间一起变。', '别慌，一样一样来：先把几个人变成 1 个人，再把几天变成 1 天。'], figHTML: tu([['4 人', '3 小时', '600 个'], ['1 人', '3 小时', '150 个'], ['1 人', '1 小时', '50 个']], ['÷ 4', '÷ 3']) },
        { kind: 'move', name: '除两次，先求 1 人 1 天做多少', tip: '先管人数，再管时间，一次只变一样。', steps: ['除以人数：1 个人这么多天做多少。', '再除以天数：1 个人 1 天做多少。', '问一共多少就乘两次；问几人、几天，就看有几份。'], pitfall: '问「还要增加几人」，算出一共要几人以后，要减去原来的。', figHTML: tu([['4 人', '3 小时', '600 个'], ['1 人', '1 小时', '50 个'], ['5 人', '8 小时', '2000 个']], ['÷4÷3', '×5×8']), variants: ['ci'] },
        { kind: 'move', name: '1 人 1 天当 1 份，数份数', tip: '一条路多长不知道，没关系，数一共要几份就行。', steps: ['人数 × 天数，就是一共几份。', '做了几天，先去掉做好的份数。', '剩下的份数 ÷ 现在的人数 = 还要几天。'], pitfall: '人变多了，天数反而变少，算出来变多就是错了。', figHTML: tu([['6 人', '10 天', '共 60 份'], ['6 人', '先 2 天', '12 份'], ['8 人', '6 天', '剩 48 份']], []), variants: ['fen', 'jia'] },
        { kind: 'pick', rows: [['几人几天做多少个，数都告诉了', '除两次，先求 1 人 1 天做多少', ['ci']], ['只说几人几天做完，没说一共多少', '1 人 1 天当 1 份，数份数', ['fen']], ['做到一半，来了人、走了人', '1 人 1 天当 1 份，数份数', ['jia']]] },
        { kind: 'chant', chant: '两样都变别着急，除了人数除时间；不知总数当份数，人乘天数算齐全。' }
      ]
    },
    variants: [
      { id: 'ci', setting: 'vGy2Ci', label: '除两次', idea: '先除以人数、再除以时间，求出一个人一小时做多少，再去乘或者除。', lessonOk: function (q) { return ['yi', 'shun', 'jiaren'].indexOf(q.theme) >= 0 }, gen: U.retry(genCi) },
      { id: 'fen', setting: 'vGy2Fen', label: '数份数', idea: '一共多少没告诉，把一个人做一天当一份，人数乘天数就是总份数。', gen: U.retry(genFen) },
      { id: 'jia', setting: 'vGy2Jia', label: '中途加人', idea: '先数总份数，去掉已经做好的，剩下的份数再按现在的人数分。', lessonOk: function (q) { return ['qian', 'zhong', 'zou'].indexOf(q.theme) >= 0 }, gen: U.retry(genJia) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '双归一 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics[ID] = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
