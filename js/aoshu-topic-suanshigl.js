/**
 * 知识点「算式找规律」（三年级上 24，对照学而思 5 级第 1 讲例 5、练 15，第 4 讲例 3；拆题笔记 docs/l3/三上-24-算式找规律.md）。
 * method 三招：先算小的几个，再写大的（ta）；看几位、看两头、看中间（kan）；认出特别的数 12345679、142857（que、zhuan）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkSuanshigl。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var ID = 'suanshigl'
  function mk(v, th, o) { o.theme = th; o.key = th + ':' + o.key; return U.makeQ(ID, v, o) }
  function rep(c, k) { return new Array(k + 1).join(c) }
  function up(k) { return '123456789'.slice(0, k) }
  function down(k) { return '987654321'.slice(0, k) }
  function lines(L) {
    return U.svgBox(230, L.length * 19 + 4, 'fig-e3', 1.35, L.map(function (t, i) { return '<text x="4" y="' + (i * 19 + 15) + '" font-size="14">' + t.replace(/□/g, '<tspan font-size="20">□</tspan>') + '</text>' }).join(''))
  }
  function num(t) { return +t }

  /* 一行行往下的算式：f(k) = [左边, 得数]；big 挖掉的那个大数在第几段（反过来问时用）；gui 规律 */
  var TA = {
    jin: { max: 8, f: function (k) { return [up(k) + ' × 9 + ' + (k + 1), rep('1', k + 1)] }, hide: function (k) { return ['□ × 9 + ' + (k + 1), up(k)] }, gui: '加几，得数里就有几个 1；乘号前面的数从 1 写起，一行多写一位', d: '1' },
    ba: { max: 7, f: function (k) { return [down(k) + ' × 9 + ' + (8 - k), rep('8', k + 1)] }, hide: function (k) { return ['□ × 9 + ' + (8 - k), down(k)] }, gui: '前面的数有几位，得数里 8 的个数就比它多 1 个；加的数一行少 1', d: '8' },
    dao: { max: 9, f: function (k) { return [up(k) + ' × 8 + ' + k, down(k)] }, hide: function (k) { return ['□ × 8 + ' + k, up(k)] }, gui: '加几，得数就从 9 倒着写几位', d: '' },
    ling: { max: 8, f: function (k) { return [rep('1', k) + (10 - k) + ' + ' + down(k) + ' × 9', '1' + rep('0', k + 1)] }, hide: function (k) { return [rep('1', k) + (10 - k) + ' + □ × 9', down(k)] }, gui: '第二个数有几位，得数里 0 的个数就比它多 1 个', d: '0' }
  }
  function genTa(s) {
    var L = s.difficulty, id = U.pick(['jin', 'ba', 'dao', 'ling']), F = TA[id], k = L === 'L1' ? R(4, 5) : L === 'L2' ? R(4, F.max - 1) : R(5, F.max), i, A = [], fan = L === 'L1' ? U.rand() < 0.3 : R(0, 1), kinds = U.rand() < 0.25 && F.d
    for (i = 1; i <= 3; i++) A.push(F.f(i).join(' = '))
    var q = F.f(k), h = F.hide(k), say = ['看规律', F.gui + '。']
    if (kinds) return mk('ta', 'ji', { stem: '先看这三行的规律，再想：' + q[0] + ' 的得数里有几个 ' + F.d + '？', fig: lines(A), ans: q[1].split(F.d).length - 1, label: '有', suffix: '个 ' + F.d + '。', work: '写一写', sol: [say, ['接着写', q[0] + ' = ' + q[1] + '。']], key: [id, k].join() })
    if (fan) return mk('ta', 'fan', { stem: '看规律，□ 里填什么数？', fig: lines(A.concat(['……', h[0] + ' = ' + q[1]])), ans: num(h[1]), label: '填', fields: [['填', 'wide']], sol: [say, ['数一数', '得数 ' + q[1] + ' 有 ' + q[1].length + ' 位，照着规律写。'], ['接着写', q[0] + ' = ' + q[1] + '。']], key: [id, k].join() })
    return mk('ta', 'xie', { stem: '看规律，不用竖式，直接写出最后一行的得数。', fig: lines(A.concat(['……', q[0] + ' = ?'])), ans: num(q[1]), label: '得数是', fields: [['得数是', 'wide']], sol: [say, ['接着写', q[0] + ' = ' + q[1] + '。']], key: [id, k].join() })
  }

  /* 数字越写越长的乘法 */
  var KAN = {
    ta: { d: 8, f: function (k) { return [rep('1', k), rep('1', k), up(k) + up(k - 1).split('').reverse().join('')] }, gui: function (k) { return '几个 1 就从 1 数到几，再倒着数回 1。这里是 ' + k + ' 个 1，中间最大的是 ' + k } },
    jiu: { d: 7, f: function (k) { return [rep('9', k), rep('9', k), rep('9', k - 1) + '8' + rep('0', k - 1) + '1'] }, gui: function (k) { return '一个数里有 ' + k + ' 个 9，得数前面写 ' + (k - 1) + ' 个 9，接着 8，再写 ' + (k - 1) + ' 个 0，最后是 1' } },
    san: { d: 7, f: function (k) { return [rep('3', k), rep('3', k), rep('1', k - 1) + '0' + rep('8', k - 1) + '9'] }, gui: function (k) { return '一个数里有 ' + k + ' 个 3，得数前面写 ' + (k - 1) + ' 个 1，接着 0，再写 ' + (k - 1) + ' 个 8，最后是 9' } },
    liu: { d: 7, f: function (k) { return [rep('6', k), rep('6', k), rep('4', k - 1) + '3' + rep('5', k - 1) + '6'] }, gui: function (k) { return '一个数里有 ' + k + ' 个 6，得数前面写 ' + (k - 1) + ' 个 4，接着 3，再写 ' + (k - 1) + ' 个 5，最后是 6' } },
    lian: { d: 7, f: function (k) { return [rep('3', k), rep('3', k - 1) + '4', rep('1', k) + rep('2', k)] }, gui: function (k) { return '前一个数有 ' + k + ' 个 3，得数就是 ' + k + ' 个 1，再接 ' + k + ' 个 2' } },
    qi: { d: 7, f: function (k) { return [rep('6', k), rep('6', k - 1) + '7', rep('4', k) + rep('2', k)] }, gui: function (k) { return '前一个数有 ' + k + ' 个 6，得数就是 ' + k + ' 个 4，再接 ' + k + ' 个 2' } }
  }
  function genKan(s) {
    var L = s.difficulty, id = U.pick(['ta', 'jiu', 'san', 'liu', 'lian', 'qi']), F = KAN[id], two4 = id === 'jiu' || id === 'san' || id === 'liu' /* 这三种从两位开始列，第 4 个会露出来 */, k = L === 'L1' ? (two4 ? 5 : R(4, 5)) : L === 'L2' ? R(two4 ? 5 : 4, 6) : R(5, F.d), A = [], i, f = U.pick(L === 'L1' ? ['xie', 'xie', 'wei'] : L === 'L2' ? ['xie', 'wei', 'fan'] : ['xie', 'fan', 'he', 'he'])
    for (i = id === 'ta' || id === 'lian' || id === 'qi' ? 1 : 2; A.length < 3; i++) { var z = F.f(i); A.push(z[0] + ' × ' + z[1] + ' = ' + z[2]) }
    var q = F.f(k), e = q[0] + ' × ' + q[1], say = ['看规律', F.gui(k) + '。'], w = ['接着写', e + ' = ' + q[2] + '。']
    if (f === 'xie') return mk('kan', 'xie', { stem: '看规律，不用竖式，直接写出最后一行的得数。', fig: lines(A.concat(['……', e + ' = ?'])), ans: num(q[2]), label: '得数是', fields: [['得数是', 'wide']], sol: [say, w], key: [id, k].join() })
    if (f === 'wei') return mk('kan', 'wei', { stem: '先看这三行的规律，再想：' + e + ' 的得数是几位数？', fig: lines(A), ans: q[2].length, label: '是', suffix: '位数。', work: '写一写', sol: [say, w, ['数一数', '一共 ' + q[2].length + ' 位。']], key: [id, k].join() })
    if (f === 'he') {
      var D = q[2].split('').map(Number), T = D.reduce(function (a, b) { return a + b }, 0), G = {}
      D.forEach(function (x) { if (x) G[x] = (G[x] || 0) + 1 })
      return mk('kan', 'he', { stem: '先看这三行的规律，再想：' + e + ' 的得数，每一位上的数字加起来是多少？', fig: lines(A), ans: T, label: '加起来是', work: '写一写', sol: [say, w, ['加起来', Object.keys(G).map(function (x) { return G[x] + ' 个 ' + x }).join('，') + '：' + Object.keys(G).map(function (x) { return x + ' × ' + G[x] }).join(' + ') + ' = ' + T + '。']], key: [id, k].join() })
    }
    var two = q[0] === q[1]
    return mk('kan', 'fan', { stem: two ? '看规律，两个 □ 里填同一个数，填什么？' : '看规律，□ 里填什么数？', fig: lines(A.concat(['……', '□ × ' + (two ? '□' : q[1]) + ' = ' + q[2]])), ans: num(q[0]), label: '填', fields: [['填', 'wide']], sol: [['倒着看', '得数是 ' + q[2].length + ' 位，前面一段、后面一段都数一数。'], say, w], key: [id, k].join() })
  }

  /* 特别的数：乘 base 得一串一样的数字 */
  var QUE = [['12345679', 9, 9], ['37', 3, 3], ['15873', 7, 6], ['37037', 3, 6], ['8547', 13, 6]]
  function genQue(s) {
    var L = s.difficulty, E = U.pick(L === 'L1' ? [QUE[0], QUE[0], QUE[1], QUE[2]] : L === 'L2' ? QUE.slice(0, 4) : QUE), b = E[1], one = rep('1', E[2]), k = R(2, 9), j, g = E[0] + ' × ' + b + ' = ' + one, r = rep(k, E[2])
    if (E[1] === 13 && k > 7) return null
    if (L === 'L3' && U.rand() < 0.6) {
      j = R(1, 9 - 1); if (k + j > 9 || k === j) return null
      var jia = R(0, 1), x = Math.max(k, j), y = Math.min(k, j), t = jia ? k + j : x - y
      if (y === 1 && t === 1) return null
      return mk('que', jia ? 'jia' : 'jian', { stem: '已知 ' + g + '。不用竖式算：　' + E[0] + ' × ' + b * x + (jia ? ' + ' : ' − ') + E[0] + ' × ' + b * y + ' =', ans: num(rep(t, E[2])), label: '得数是', fields: [['得数是', 'wide']], sol: [['先合起来', E[0] + ' 一共乘 ' + b * x + (jia ? ' + ' : ' − ') + b * y + ' = ' + b * t + '。'], ['找特别的数', b * t + ' 里有几个 ' + b + '：' + b * t + ' ÷ ' + b + ' = ' + t + '。'], ['写得数', one + ' × ' + t + ' = ' + rep(t, E[2]) + '。']], key: [E[0], x, y].join() })
    }
    if (U.rand() < (L === 'L1' ? 0.3 : 0.5)) return mk('que', 'fan', { stem: '已知 ' + g + '。□ 里填什么数？　' + E[0] + ' × □ = ' + r, ans: b * k, label: '填', work: '写一写', sol: [['看得数', r + ' 是 ' + one + ' 的 ' + k + ' 倍。'], ['算一算', '乘的数也是 ' + b + ' 的 ' + k + ' 倍：' + b + ' × ' + k + ' = ' + b * k + '。']], key: [E[0], k].join() })
    return mk('que', 'xie', { stem: '已知 ' + g + '。不用竖式算：　' + E[0] + ' × ' + b * k + ' =', ans: num(r), label: '得数是', fields: [['得数是', 'wide']], sol: [['看乘的数', b * k + ' 是 ' + b + ' 的几倍：' + b * k + ' ÷ ' + b + ' = ' + k + '。'], ['写得数', one + ' × ' + k + ' = ' + r + '。']], key: [E[0], k].join() })
  }

  var Z = '142857'
  function quan(hi) { /* 六个数字围一圈 */
    var s = '<circle cx="50" cy="50" r="35" fill="none" stroke="#999" stroke-width="1"/>'
    Z.split('').forEach(function (c, i) { var a = i * Math.PI / 3, x = 50 + 35 * Math.sin(a), y = 50 - 35 * Math.cos(a); s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="10" fill="' + (c === hi ? '#ddd' : '#fff') + '" stroke="#111" stroke-width="1.3"/><text x="' + x.toFixed(1) + '" y="' + (y + 4.5).toFixed(1) + '" font-size="13" text-anchor="middle">' + c + '</text>' })
    return U.svgBox(100, 100, 'fig-e3', 1.6, s + '<path d="M44 42a10 10 0 1 1 -3 12" fill="none" stroke="#111" stroke-width="1.3"/><path d="M37 50l4 6l4 -5" fill="none" stroke="#111" stroke-width="1.3"/>')
  }
  function rot(k) { return String(142857 * k) }
  function howRot(k) {
    var e = 7 * k % 10, r = rot(k)
    return [['先看末位', '7 × ' + k + ' = ' + 7 * k + '，得数的末位是 ' + e + '。'], ['转着写', '1、4、2、8、5、7 围一圈，' + e + ' 的后面是 ' + r.charAt(0) + '，从 ' + r.charAt(0) + ' 开始转一圈，正好写到 ' + e + '：' + r + '。']]
  }
  function genZhuan(s) {
    var L = s.difficulty, k = R(2, 6), a, b
    do { a = R(2, 6) } while (a === k)
    do { b = R(2, 6) } while (b === k || b === a)
    if (a > b) { var t = a; a = b; b = t }
    var A = [Z + ' × 1 = ' + Z, Z + ' × ' + a + ' = ' + rot(a), Z + ' × ' + b + ' = ' + rot(b)]
    if (L === 'L3' && U.rand() < 0.6) {
      var m = 7 + R(1, 6), g = m - 7
      return mk('zhuan', 'da', { stem: '已知 142857 × 7 = 999999。用巧办法算一算：　142857 × ' + m + ' =', ans: 142857 * m, label: '得数是', fields: [['得数是', 'wide']], sol: [['拆开', '乘 ' + m + '，就是乘 7 再加上乘 ' + g + '：999999 + ' + rot(g) + '。']].concat(g > 1 ? [['转着写', '142857 × ' + g + '，末位是 ' + 7 * g % 10 + '，转一圈是 ' + rot(g) + '。']] : []).concat([['凑整', '999999 看成 1000000 − 1：1000000 + ' + rot(g) + ' − 1 = ' + 142857 * m + '。']]), key: String(m) })
    }
    if (L !== 'L1' && R(0, 1)) return mk('zhuan', 'fan', { stem: '看规律，□ 里填几？', fig: lines(A.concat([Z + ' × □ = ' + rot(k)])), ans: k, label: '填', work: '写一写', sol: [['看末位', '得数的末位是 ' + rot(k).slice(-1) + '，7 乘几末位是 ' + rot(k).slice(-1) + '？7 × ' + k + ' = ' + 7 * k + '。'], ['验一验', Z + ' × ' + k + ' = ' + rot(k) + '。']], key: [k, a, b].join() })
    return mk('zhuan', 'xie', { stem: '看规律，不用竖式，直接写出最后一行的得数。', fig: lines(A.concat([Z + ' × ' + k + ' = ?'])), ans: 142857 * k, label: '得数是', fields: [['得数是', 'wide']], sol: howRot(k), key: [k, a, b].join() })
  }

  var TOPIC = {
    id: ID,
    no: '24',
    stage: 'L3A',
    name: '算式找规律',
    lesson: {
      v2: true,
      type: 'method',
      title: '算式找规律 · 方法讲解',
      goal: '算式又大又长，会先看小的几个，找到规律，直接写出大的。',
      think: { q: '1 + 2 + 1 = 4，1 + 2 + 3 + 2 + 1 = 9，1 + 2 + 3 + 4 + 3 + 2 + 1 = 16。那从 1 加到 10，再加回 1，和是多少？', a: '100。最大的数是几，和就是几个几：2 × 2 = 4，3 × 3 = 9，4 × 4 = 16，10 × 10 = 100。' },
      sections: [
        { kind: 'hook', paras: ['123456 × 9 + 7 是多少？用竖式算要好一会儿。', '先算小的：1 × 9 + 2 = 11，12 × 9 + 3 = 111，123 × 9 + 4 = 1111。', '看出来了吗？加 7，得数就是 7 个 1。'], figHTML: lines(['1 × 9 + 2 = 11', '12 × 9 + 3 = 111', '123 × 9 + 4 = 1111', '……', '123456 × 9 + 7 = ?']) },
        { kind: 'move', name: '先算小的，再写大的', tip: '加 2 有 2 个 1，加 3 有 3 个 1，加 7 就有 7 个 1。', steps: ['先看小的三行，得数是什么样。', '哪个数跟着变？得数的位数和它有什么关系？', '照着规律写大的那一行，再数一遍位数。'], pitfall: '看准几个数字：123 × 9 + 4 的得数是 4 个 1，不是 3 个。', variants: ['ta'] },
        { kind: 'move', name: '看几位、看两头、看中间', tip: '1111 × 1111：4 个 1，从 1 数到 4，再数回 1。', steps: ['看几位：乘的数多一位，得数就多两位。', '看两头：开头几个数字一样，末尾是什么。', '看中间：哪个数字只出现一次，它在哪里。'], pitfall: '99 × 99 = 9801，8 前面只有 1 个 9，比乘的数少 1 个。', figHTML: lines(['11 × 11 = 121', '111 × 111 = 12321', '1111 × 1111 = 1234321']), variants: ['kan'] },
        { kind: 'move', name: '认出特别的数', tip: '12345679 没有 8，乘 9 就是 9 个 1。', steps: ['12345679 乘 9 的几倍，得数就是 9 个几。', '142857 乘 1～6，得数还是这 6 个数字转圈。', '转圈的数，先算末位，再从它后面那个写起。'], pitfall: '142857 乘 7 就不转了，是 999999。', figHTML: quan('8'), variants: ['que', 'zhuan'] },
        { kind: 'pick', rows: [['一行行往下，前面的数越写越长', '先算小的，再写大的', ['ta']], ['一串 1、一串 9 相乘', '看几位、看两头、看中间', ['kan']], ['12345679、142857、37', '认出特别的数', ['que', 'zhuan']]] },
        { kind: 'chant', chant: '算式太长不要怕，先算小的找变化；几位、两头和中间，特别的数记住它。' }
      ]
    },
    variants: [
      { id: 'ta', setting: 'vSgTa', label: '一行行往下', idea: '先看小的三行，找到跟着变的那个数，大的照样子写出来。', lessonOk: function (q) { return q.theme === 'xie' }, gen: U.retry(genTa) },
      { id: 'kan', setting: 'vSgKan', label: '一串数字相乘', idea: '看得数有几位、两头是什么、中间哪个数字只出现一次。', lessonOk: function (q) { return q.theme === 'xie' }, gen: U.retry(genKan) },
      { id: 'que', setting: 'vSgQue', label: '没有 8 的数', idea: '乘 9 是一串 1，乘 9 的几倍，就是一串几。', lessonOk: function (q) { return q.theme === 'xie' && /^已知 12345679/.test(q.stem) }, gen: U.retry(genQue) },
      { id: 'zhuan', setting: 'vSgZhuan', label: '转圈的数', idea: '142857 乘 1 到 6，得数都是这六个数字转着圈写，先定末位。', lessonOk: function (q) { return q.theme === 'xie' }, gen: U.retry(genZhuan) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '算式找规律 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics[ID] = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
