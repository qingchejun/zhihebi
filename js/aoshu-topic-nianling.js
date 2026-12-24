/**
 * 知识点「年龄问题」（二年级下 09，对照学而思秘籍 4 级第 16 讲例 1～6，练 1～17；拆题笔记 docs/l2/二下-09-年龄问题.md）。
 * method 三招：年龄差不变（cha，挑战：几年后是几倍）；几个人一起长，和变几就除以几个人（he）；画时间线，几年前和几年后之间就是差（xian）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkNianling。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('nianling', v, o) }
  function P(a, b) { return a + ' + ' + b + ' = ' + (a + b) }
  function M(a, b) { return a + ' − ' + b + ' = ' + (a - b) }
  var KID = ['小明', '小红', '小华', '小丽', '乐乐', '天天', '果果', '朵朵']
  function kid() { return U.pick(KID) }
  function grown() { return U.pick([['爸爸', 24, 34], ['妈妈', 23, 32], ['老师', 18, 30], ['爷爷', 50, 60], ['奶奶', 48, 58]]) }

  function genCha(s) {
    var d = s.difficulty, f = U.pick(d === 'L1' ? ['dang', 'sui'] : d === 'L2' ? ['dang', 'sui', 'nian', 'xian'] : ['bei', 'bei', 'qian', 'nian']), A = kid(), g = grown(), a = R(5, 10), df = R(g[1], g[2]), G = g[0], b = a + df
    var s1 = ['第 1 步', '先求差几岁：' + M(b, a) + '（岁）。'], bu = ['想一想', '一年过去，两个人都长 1 岁，相差的岁数永远不变。']
    if (f === 'dang' || f === 'sui') {
      var x = a + R(3, 15), y = x + df
      return mk('cha', { theme: f, stem: A + '今年 ' + a + ' 岁，' + G + '今年 ' + b + ' 岁。' + (f === 'dang' ? '当' + A + ' ' + x + ' 岁时，' + G + '几岁？' : '当' + G + ' ' + y + ' 岁时，' + A + '几岁？'), ans: f === 'dang' ? y : x, unit: '岁', label: f === 'dang' ? G : A, suffix: '岁。', sol: [bu, s1, ['第 2 步', f === 'dang' ? '那时还是差 ' + df + ' 岁：' + P(x, df) + '（岁）。' : '那时还是差 ' + df + ' 岁：' + M(y, df) + '（岁）。']], key: f + ':' + [a, b, x] })
    }
    if (f === 'nian') { /* 知道倍数和自己的年龄，求几年后差几岁 */
      var k = R(4, 6), q = R(6, 9), e = R(3, 12)
      return mk('cha', { theme: f, stem: A + '今年 ' + q + ' 岁，' + '妈妈的年龄是' + U.pron(A) + '的 ' + k + ' 倍。' + e + ' 年' + (d === 'L3' && e < q ? '前' : '后') + '，妈妈比' + A + '大几岁？', ans: q * (k - 1), unit: '岁', label: '大', suffix: '岁。', sol: [['第 1 步', '妈妈今年 ' + q + ' × ' + k + ' = ' + q * k + '（岁）。'], ['第 2 步', '今年差 ' + M(q * k, q) + '（岁）。'], ['小心陷阱', '年龄差不变，过几年都是差 ' + q * (k - 1) + ' 岁，「' + e + ' 年」用不上。']], key: f + ':' + [q, k, e] })
    }
    if (f === 'xian') { /* 几年后是几岁，倒求现在 */
      var n = R(2, 9)
      return mk('cha', { theme: f, stem: G + '比' + A + '大 ' + df + ' 岁。' + n + ' 年后，' + A + ' ' + (a + n) + ' 岁。' + G + '今年几岁？', ans: b, unit: '岁', label: G + '今年', suffix: '岁。', sol: [['第 1 步', A + '今年 ' + M(a + n, n) + '（岁）。'], ['第 2 步', '今年也差 ' + df + ' 岁：' + P(a, df) + '（岁）。']], key: f + ':' + [df, n, a] })
    }
    /* 几年后（几年前）是几倍：差几份 */
    var k2 = R(2, 6), D = R(18, 36), u = D / (k2 - 1), now, t
    if (u % 1 || u > 30) return null
    if (f === 'bei') { now = R(3, 12); t = u - now; if (t < 2 || t > 15) return null } else { t = R(2, 8); now = u + t; if (now > 16 || u < 2) return null }
    if ((now + D) % now === 0 && f === 'bei' && k2 === (now + D) / now) return null
    var P2 = U.pick(['爸爸', '妈妈']), h = f === 'bei' ? '后' : '前'
    return mk('cha', { theme: f, stem: A + '今年 ' + now + ' 岁，' + P2 + '今年 ' + (now + D) + ' 岁。几年' + h + '，' + P2 + '的年龄' + (h === '后' ? '' : '正好') + '是' + A + '的 ' + k2 + ' 倍？', ans: t, unit: '年', label: '', suffix: '年' + h + '。', sol: [['第 1 步', '差 ' + M(now + D, now) + '（岁），一直不变。'], ['第 2 步', '那时' + P2 + '是 ' + k2 + ' 份，' + A + '是 1 份，差 ' + (k2 - 1) + ' 份：' + (k2 > 2 ? D + ' ÷ ' + (k2 - 1) + ' = ' + u : '一份就是 ' + D) + '（岁），这是' + A + '那时的年龄。'], ['第 3 步', (h === '后' ? M(u, now) : M(now, u)) + '（年）。'], ['验一验', '那时' + P2 + ' ' + (u + D) + ' 岁，' + (u + D) + ' ÷ ' + u + ' = ' + k2 + ' ✓']], dia: U.barsSVG([{ l: A, s: [[1, '1 份']] }, { l: P2, s: [[1, '']].concat(new Array(k2 - 1).fill([1, '', 'x'])) }]), key: f + ':' + [now, D, k2] })
  }

  function genHe(s) {
    var d = s.difficulty, f = U.pick(d === 'L1' ? ['hou', 'hou', 'ji'] : d === 'L2' ? ['ji', 'jiq', 'hou'] : ['san', 'san', 'cha', 'jiq']), n = U.shuffled(KID), A = n[0], B = n[1], a = R(5, 12), b = R(5, 12), S = a + b, t = R(2, 9)
    if (a === b) return null
    if (f === 'hou') return mk('he', { theme: f, stem: A + '和' + B + '今年的年龄和是 ' + S + ' 岁。' + t + ' 年后，两人的年龄和是几岁？', ans: S + 2 * t, unit: '岁', label: '年龄和是', suffix: '岁。', sol: [['想一想', '过 1 年，两人都长 1 岁，和就多 2 岁。'], ['第 1 步', t + ' 年两人一共长 2 × ' + t + ' = ' + 2 * t + '（岁）。'], ['第 2 步', P(S, 2 * t) + '（岁）。'], ['小心陷阱', '不能只加 ' + t + '，那只是一个人长的。']], key: f + ':' + S + ',' + t })
    if (f === 'ji') return mk('he', { theme: f, stem: A + '今年 ' + a + ' 岁，' + B + '今年 ' + b + ' 岁。几年后，两人的年龄和是 ' + (S + 2 * t) + ' 岁？', ans: t, unit: '年', label: '', suffix: '年后。', sol: [['第 1 步', '今年的和是 ' + P(a, b) + '（岁）。'], ['第 2 步', '和要多 ' + M(S + 2 * t, S) + '（岁）。'], ['第 3 步', '每过 1 年，和多 2 岁：' + 2 * t + ' ÷ 2 = ' + t + '（年）。']], key: f + ':' + [a, b, t].sort() + t })
    if (f === 'jiq') { t = R(2, Math.min(a, b) - 1); return mk('he', { theme: f, stem: A + '今年 ' + a + ' 岁，' + B + '今年 ' + b + ' 岁。几年前，两人的年龄和是 ' + (S - 2 * t) + ' 岁？', ans: t, unit: '年', label: '', suffix: '年前。', sol: [['第 1 步', '今年的和是 ' + P(a, b) + '（岁）。'], ['第 2 步', '和要少 ' + M(S, S - 2 * t) + '（岁）。'], ['第 3 步', '往前 1 年，和少 2 岁：' + 2 * t + ' ÷ 2 = ' + t + '（年）。']], key: f + ':' + [Math.min(a, b), Math.max(a, b), t] }) }
    if (f === 'san') {
      var k = R(5, 10), fa = k + R(24, 32), mo = k + R(23, 30), T = k + fa + mo, back = U.rand() < 0.4; t = R(2, back ? k - 1 : 9); var Y = back ? T - 3 * t : T + 3 * t
      return mk('he', { theme: f, stem: A + '一家三口，今年' + A + ' ' + k + ' 岁，爸爸 ' + fa + ' 岁，妈妈 ' + mo + ' 岁。几年' + (back ? '前' : '后') + '，三人的年龄和是 ' + Y + ' 岁？', ans: t, unit: '年', label: '', suffix: '年' + (back ? '前' : '后') + '。', sol: [['第 1 步', '今年的和是 ' + k + ' + ' + fa + ' + ' + mo + ' = ' + T + '（岁）。'], ['第 2 步', '和' + (back ? '少' : '多') + ' ' + M(Math.max(T, Y), Math.min(T, Y)) + '（岁）。'], ['第 3 步', '三个人，1 年一共长 3 岁：' + 3 * t + ' ÷ 3 = ' + t + '（年）。']], key: f + ':' + [k, fa, mo, back, t] })
    }
    /* 年龄的和与差 */
    var c = R(22, 30), y = R(6, 16), T2 = 2 * y + c
    t = R(2, 5)
    return mk('he', { theme: f, stem: '姑姑和' + A + '今年的年龄和是 ' + T2 + ' 岁，' + t + ' 年前姑姑比' + A + '大 ' + c + ' 岁。' + A + '今年几岁？', ans: y, unit: '岁', label: A + '今年', suffix: '岁。', sol: [['第 1 步', '年龄差不变，今年也是差 ' + c + ' 岁。'], ['第 2 步', '和里去掉多的 ' + c + ' 岁，剩下两份一样多：' + M(T2, c) + '（岁）。'], ['第 3 步', 2 * y + ' ÷ 2 = ' + y + '（岁）。'], ['验一验', '姑姑 ' + (y + c) + ' 岁，' + P(y + c, y) + ' ✓']], key: f + ':' + [T2, c, t] })
  }

  /* 时间线：几个点，标岁数和年数 */
  function line(ps, segs) {
    var W = 200, g = W / (ps.length - 1), s = '<path d="M14 24h' + W + '" stroke="#000" stroke-width="1.3"/>'
    ps.forEach(function (p, i) { var x = 14 + i * g; s += '<path d="M' + x + ' 20v8" stroke="#000" stroke-width="1.6"/><text x="' + x + '" y="41" font-size="10.5" text-anchor="middle">' + p + '</text>' })
    segs.forEach(function (p, i) { s += '<text x="' + (14 + (i + 0.5) * g) + '" y="17" font-size="10.5" text-anchor="middle">' + p + '</text>' })
    return U.svgBox(W + 30, 46, 'fig-e1', 1.25, s)
  }
  function genXian(s) {
    var d = s.difficulty, f = U.pick(d === 'L1' ? ['cha', 'cha2', 'cha'] : d === 'L2' ? ['cha', 'cha2', 'sui'] : ['xiang', 'xiang', 'sui', 'he']), a = R(1, d === 'L1' ? 5 : 8), b = R(1, d === 'L1' ? 5 : 8), D = a + b, n = U.pick([['姐姐', '妹妹'], ['哥哥', '弟弟'], ['小明', '小红'], ['小丽', '小华']]), A = n[0], B = n[1]
    if (a === b && d !== 'L1') return null
    var pic = line([A + a + '年前', '今年', B + b + '年后'], [a + ' 年', b + ' 年'])
    var core = ['第 1 步', '画时间线：从' + A + ' ' + a + ' 年前，到今年，再到' + B + ' ' + b + ' 年后，一共过了 ' + P(a, b) + '（年）。这两头的岁数一样，所以' + A + '比' + B + '大 ' + D + ' 岁。']
    if (f === 'cha') return mk('xian', { theme: f, stem: A + ' ' + a + ' 年前的年龄，和' + B + ' ' + b + ' 年后的年龄一样大。' + A + '比' + B + '大几岁？', ans: D, unit: '岁', label: A + '比' + B + '大', suffix: '岁。', work: '画时间线', sol: [core, ['举个例子', '要是那时都是 10 岁，' + A + '今年 ' + (10 + a) + ' 岁，' + B + '今年 ' + (10 - b) + ' 岁，差 ' + D + ' 岁 ✓']], dia: pic, key: f + ':' + a + ',' + b + A })
    if (f === 'cha2') {
      var c = Math.min(a, b), e = c + R(1, 7)
      return mk('xian', { theme: f, stem: A + '今年的年龄，和' + B + ' ' + e + ' 年后的年龄一样大。' + c + ' 年后，' + A + '比' + B + '大几岁？', ans: e, unit: '岁', label: '大', suffix: '岁。', work: '画时间线', sol: [['第 1 步', B + '再长 ' + e + ' 岁才和' + A + '今年一样大，所以' + A + '比' + B + '大 ' + e + ' 岁。'], ['第 2 步', '年龄差不变，' + c + ' 年后还是大 ' + e + ' 岁。']], key: f + ':' + e + ',' + c + A })
    }
    var y = R(3, 12)
    if (f === 'sui') return mk('xian', { theme: f, stem: A + ' ' + a + ' 年前的年龄，和' + B + ' ' + b + ' 年后的年龄一样大。' + B + '今年 ' + y + ' 岁，' + A + '今年几岁？', ans: y + D, unit: '岁', label: A + '今年', suffix: '岁。', work: '画时间线', sol: [core, ['第 2 步', P(y, D) + '（岁）。'], ['验一验', A + ' ' + a + ' 年前 ' + (y + b) + ' 岁，' + B + ' ' + b + ' 年后也是 ' + (y + b) + ' 岁 ✓']], dia: pic, key: f + ':' + [a, b, y] })
    if (f === 'he') return mk('xian', { theme: f, stem: A + ' ' + a + ' 年前的年龄，和' + B + ' ' + b + ' 年后的年龄一样大。两人今年的年龄和是 ' + (2 * y + D) + ' 岁，' + B + '今年几岁？', ans: y, unit: '岁', label: B + '今年', suffix: '岁。', work: '画时间线', sol: [core, ['第 2 步', '用和差来求：' + M(2 * y + D, D) + '，' + 2 * y + ' ÷ 2 = ' + y + '（岁）。'], ['验一验', A + ' ' + (y + D) + ' 岁，' + P(y + D, y) + ' ✓']], dia: pic, key: f + ':' + [a, b, y] })
    /* 我像你这么大时，你 lo 岁；你像我这么大时，我 hi 岁 */
    var lo = R(2, 12), g = R(3, 12), hi = lo + 3 * g, who = U.pick([['哥哥', '弟弟'], ['姐姐', '妹妹'], ['老师', '学生'], ['叔叔', '乐乐']]), big = U.rand() < 0.5
    if (who[0] === '老师' || who[0] === '叔叔') { g = R(12, 22); hi = lo + 3 * g }
    return mk('xian', { theme: f, stem: who[0] + '对' + who[1] + '说：「我像你这么大的时候，你才 ' + lo + ' 岁；等你像我这么大的时候，我就 ' + hi + ' 岁了。」' + (big ? who[0] : who[1]) + '今年几岁？', ans: big ? hi - g : lo + g, unit: '岁', label: (big ? who[0] : who[1]) + '今年', suffix: '岁。', work: '画时间线', sol: [['画时间线', '按岁数排：' + lo + ' 岁、' + who[1] + '今年、' + who[0] + '今年、' + hi + ' 岁，每两个之间都是两人的年龄差。'], ['第 1 步', '从 ' + lo + ' 到 ' + hi + ' 正好是 3 个年龄差：' + M(hi, lo) + '，' + 3 * g + ' ÷ 3 = ' + g + '（岁）。'], ['第 2 步', big ? who[0] + '今年：' + M(hi, g) + '（岁）。' : who[1] + '今年：' + P(lo, g) + '（岁）。']], dia: line([lo + '岁', who[1], who[0], hi + '岁'], ['差 ' + g, '差 ' + g, '差 ' + g]), key: f + ':' + [lo, hi, big] })
  }

  var TOPIC = {
    id: 'nianling',
    no: '09',
    stage: 'L2B',
    name: '年龄问题',
    lesson: {
      v2: true,
      type: 'method',
      title: '年龄问题 · 方法讲解',
      goal: '知道年龄差永远不变；会算几个人的年龄和几年后变成多少；会画时间线。',
      think: { q: '今年妈妈的年龄是小明的 5 倍。再过几年，会不会变成 4 倍、3 倍？会不会又变成 6 倍？', a: '会变成 4 倍、3 倍，不会再变成 6 倍。差不变，小明越长越大，一份越大，倍数就越来越小。' },
      sections: [
        { kind: 'hook', paras: ['小明今年 8 岁，爸爸 38 岁。小明 18 岁的时候，爸爸几岁？', '小明长 10 岁，爸爸也长 10 岁，谁也追不上谁。'], figHTML: U.barsSVG([{ l: '小明', s: [[8, '8'], [10, '长 10', 'd']] }, { l: '爸爸', s: [[38, '38'], [10, '长 10', 'd']] }]) },
        { kind: 'move', name: '年龄差不变', tip: '过几年，两个人都长一样多。', steps: ['先求今年差几岁。', '不管几年前、几年后，都差这么多。', '说几年后是几倍：差是「倍数 − 1」份，先求一份。'], pitfall: '年龄的倍数会变，年龄的差不会变。', variants: ['cha'] },
        { kind: 'move', name: '几个人一起长', tip: '过 1 年，两个人的和多 2 岁，三个人多 3 岁。', steps: ['先求今年的年龄和。', '看和一共变了几岁。', '除以人数，就是过了几年。'], pitfall: '两人的和 5 年后多 10 岁，不是多 5 岁。', figHTML: U.barsSVG([{ l: '小明', s: [[8, '8'], [3, '+5', 'd']] }, { l: '小红', s: [[6, '6'], [3, '+5', 'd']] }], '多 10', 'fig-e1'), variants: ['he'] },
        { kind: 'move', name: '画时间线', tip: '「姐姐 3 年前」和「妹妹 2 年后」一样大，中间隔了 5 年。', steps: ['画一条线，标上几年前、今年、几年后。', '数一数两头隔了几年，就是年龄差。', '知道差了，再求谁几岁。'], pitfall: '几年前和几年后，要加起来，不是相减。', figHTML: line(['姐姐3年前', '今年', '妹妹2年后'], ['3 年', '2 年']), variants: ['xian'] },
        { kind: 'pick', rows: [['两个人，问当你几岁时我几岁', '年龄差不变', ['cha']], ['几个人的年龄和', '几个人一起长', ['he']], ['几年前和几年后一样大', '画时间线', ['xian']]] },
        { kind: 'chant', chant: '你长我也长，差数永不变；几人一起长，和除以人数；前后画条线，加起来是差。' }
      ]
    },
    variants: [
      { id: 'cha', setting: 'vNlCha', label: '年龄差不变', idea: '先求今年差几岁，不管几年前几年后都差这么多，再加或减。', gen: U.retry(genCha) },
      { id: 'he', setting: 'vNlHe', label: '年龄和变几', idea: '每过一年，几个人就一共长几岁，用和变了多少除以人数。', gen: U.retry(genHe) },
      { id: 'xian', setting: 'vNlXian', label: '几年前等于几年后', idea: '画时间线，从几年前到几年后一共隔几年，就是两人相差几岁。', gen: U.retry(genXian) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '年龄问题练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.nianling = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
