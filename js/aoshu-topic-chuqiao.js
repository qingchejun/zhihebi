/**
 * 知识点「除法巧算：商不变和分开除」（三年级上 08，对照学而思秘籍 5 级第 14 讲；拆题笔记 docs/l3/三上-08-除法巧算：商不变和分开除.md）。
 * method 三招：一起乘，商不变（bian）；几个数分开除（fen）；除数拆开，连着除（lian）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkChuqiao。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var ID = 'chuqiao', WORK = '写出巧算的步骤'
  function mk(v, o) { o.work = o.work || WORK; return U.makeQ(ID, v, o) }
  function calc(v, th, e, ans, sol) { return mk(v, { theme: th, stem: '用巧办法算一算：　' + e + ' =', ans: ans, label: '等于', sol: sol, key: th + ':' + e }) }

  function genBian(s) {
    var L = s.difficulty, t = U.pick(L === 'L1' ? ['wu', 'ling'] : L === 'L2' ? ['wu', 'ling', 'wen'] : ['wu2', 'wen', 'yu', 'yu']), d, k, q, x
    if (t === 'wu' || t === 'wu2') { /* 除数是 5、25、125，一起乘成整十整百整千 */
      d = t === 'wu2' ? U.pick([125, 75, 125, 175]) : U.pick(L === 'L1' ? [5, 25] : [25, 125]); k = d === 5 ? 2 : d % 25 === 0 && d < 200 && d !== 125 ? 4 : 8
      q = R(12, d === 5 ? 98 : d > 99 && L !== 'L3' ? 24 : 68); x = d * q
      if (q % 10 === 0) return null
      return calc('bian', t, x + ' ÷ ' + d, q, [['想一想', d + ' × ' + k + ' = ' + d * k + '，除以整' + (d * k === 10 ? '十' : d * k >= 1000 ? '千' : '百') + '数好算。'], ['一起乘 ' + k, '(' + x + ' × ' + k + ') ÷ (' + d + ' × ' + k + ') = ' + x * k + ' ÷ ' + d * k + ' = ' + q + '。']])
    }
    if (t === 'ling') { var z = U.pick(L === 'L1' ? [10, 100] : [100, 1000]); d = R(3, 9); q = R(12, 99); if (q % 10 === 0) return null; return calc('bian', t, d * q * z + ' ÷ ' + d * z, q, [['一起去 0', '两个数末尾都有 0，同时去掉 ' + (String(z).length - 1) + ' 个 0，就是一起除以 ' + z + '。'], ['算一算', d * q * z + ' ÷ ' + d * z + ' = ' + d * q + ' ÷ ' + d + ' = ' + q + '。']]) }
    if (t === 'wen') { /* 被除数、除数怎么变，商怎么变 */
      q = R(3, 9) * 4; k = R(2, 4); var w = U.pick(['tong', 'bei', 'chu']), a, st
      if (w === 'chu' && q % k) return null
      st = w === 'tong' ? '被除数和除数都' + (U.rand() < 0.5 ? '乘 ' : '除以 ') + k : w === 'bei' ? '被除数乘 ' + k + '，除数不变' : '被除数不变，除数乘 ' + k
      a = w === 'tong' ? q : w === 'bei' ? q * k : q / k
      return mk('bian', { theme: t, stem: '两个数相除，商是 ' + q + '，没有余数。如果' + st + '，商是几？', ans: a, label: '商是', work: '想一想', sol: [['想分糖', w === 'tong' ? '糖和人一起变成几倍（或者几分之一），每人分到的不变。' : w === 'bei' ? '糖变成 ' + k + ' 倍，人没有变，每人分到的也变成 ' + k + ' 倍。' : '糖没有变，人变成 ' + k + ' 倍，每人分到的反而少，要除以 ' + k + '。'], ['算一算', w === 'tong' ? '商不变，还是 ' + q + '。' : w === 'bei' ? q + ' × ' + k + ' = ' + a + '。' : q + ' ÷ ' + k + ' = ' + a + '。']], key: t + ':' + [q, st] })
    }
    /* yu：去 0 以后余数要还回去 */
    var zz = U.pick([10, 100]); d = R(3, 9); q = R(3, 60); var r = R(1, d - 1), n = d * q + r
    return mk('bian', { theme: t, stem: '算一算，商和余数各是多少？　' + n * zz + ' ÷ ' + d * zz, ans: q + '……' + r * zz, fields: ['商', '余数'], sol: [['一起去 0', n + ' ÷ ' + d + ' = ' + q + '……' + r + '，商是 ' + q + '。'], ['余数要还', '去掉了 ' + (zz === 10 ? '1' : '2') + ' 个 0，剩下的 ' + r + ' 其实是 ' + r + ' 个' + (zz === 10 ? '十' : '百') + '，余数是 ' + r * zz + '。'], ['验一验', d * zz + ' × ' + q + ' + ' + r * zz + ' = ' + n * zz + ' ✓']], last: '商是 ' + q + '，余数是 ' + r * zz + '。', key: t + ':' + [n, d, zz] })
  }

  function genFen(s) {
    var L = s.difficulty, t = U.pick(L === 'L1' ? ['kai', 'he'] : L === 'L2' ? ['kai', 'he', 'san', 'xian'] : ['san', 'san2', 'xian', 'tao']), d = R(3, 9), a, b, c, x, y, z
    if (t === 'kai' || t === 'xian') {
      a = R(3, L === 'L1' ? 9 : 40) * U.pick([1, 10]); b = R(2, L === 'L1' ? 9 : 30); if (a <= b) return null
      if (t === 'xian') { /* 除数是和，不能分开 */
        x = R(2, 7); y = R(2, 9 - x < 2 ? 2 : 9 - x); c = R(2, 9); var N = x * y * (x + y) * U.pick([1, 2, 3])
        if (x === y || x + y > 12 || N > 900) return null
        return mk('fen', { theme: t, stem: '算一算：　' + N + ' ÷ (' + x + ' + ' + y + ') =', ans: N / (x + y), label: '等于', sol: [['小心陷阱', '除数是两个数加起来，不能分开除。只有被除数才能分开。'], ['先算括号', x + ' + ' + y + ' = ' + (x + y) + '。'], ['再除', N + ' ÷ ' + (x + y) + ' = ' + N / (x + y) + '。'], ['比一比', '要是分开除，' + N + ' ÷ ' + x + ' + ' + N + ' ÷ ' + y + ' = ' + (N / x + N / y) + '，差得很远。']], key: t + ':' + [N, x, y] })
      }
      var sub = U.rand() < 0.4; x = a * d; y = b * d
      if (!sub && (x + y) % 100 === 0) return null
      return calc('fen', t, '(' + x + (sub ? ' − ' : ' + ') + y + ') ÷ ' + d, sub ? a - b : a + b, [['看一看', x + ' 和 ' + y + ' 都正好能除以 ' + d + '，分开除数更小。'], ['分开除', x + ' ÷ ' + d + (sub ? ' − ' : ' + ') + y + ' ÷ ' + d + ' = ' + a + (sub ? ' − ' : ' + ') + b + ' = ' + (sub ? a - b : a + b) + '。']])
    }
    if (t === 'he') { /* 都除以同一个数，合起来除 */
      c = R(4, L === 'L1' ? 12 : 40); var T = d * c, sb = U.rand() < 0.4; x = sb ? T + R(d, 60) : R(d + 1, T - d - 1); y = sb ? x - T : T - x
      if (y <= d || x % d === 0 || y > 200) return null
      return calc('fen', t, x + ' ÷ ' + d + (sb ? ' − ' : ' + ') + y + ' ÷ ' + d, c, [['看一看', x + ' 和 ' + y + ' 单独除都有剩，可是除数一样，都是 ' + d + '。'], ['合起来除', '(' + x + (sb ? ' − ' : ' + ') + y + ') ÷ ' + d + ' = ' + T + ' ÷ ' + d + ' = ' + c + '。']])
    }
    if (t === 'san') { a = R(20, 99); b = R(2, 30); c = R(2, 60); if (a <= b) return null; return calc('fen', t, '(' + a * d + ' − ' + b * d + ' + ' + c * d + ') ÷ ' + d, a - b + c, [['看一看', '三个数都正好能除以 ' + d + '。'], ['分开除', a * d + ' ÷ ' + d + ' = ' + a + '，' + b * d + ' ÷ ' + d + ' = ' + b + '，' + c * d + ' ÷ ' + d + ' = ' + c + '。'], ['算一算', '前面的加减号照抄：' + a + ' − ' + b + ' + ' + c + ' = ' + (a - b + c) + '。']]) }
    if (t === 'san2') { /* 三个都除以同一个数 */
      d = R(6, 19); c = R(5, 12); T = d * c; x = R(d + 1, T - 4); y = R(2, T - x - 1); z = T - x - y
      if (z <= d || y <= d || x % d === 0 || y % d === 0 || z % d === 0 || y === z || x === y) return null
      return calc('fen', t, x + ' ÷ ' + d + ' + ' + y + ' ÷ ' + d + ' + ' + z + ' ÷ ' + d, c, [['看一看', '除数都是 ' + d + '，可以合起来除。'], ['合起来除', '(' + x + ' + ' + y + ' + ' + z + ') ÷ ' + d + ' = ' + T + ' ÷ ' + d + ' = ' + c + '。']])
    }
    /* tao：男生女生分组 */
    a = R(3, 9); b = R(3, 9); d = R(4, 8); if (a === b) return null
    var e = R(1, d - 1); x = a * d + e; y = b * d - e
    return mk('fen', { theme: t, stem: '三年级有男生 ' + x + ' 人、女生 ' + y + ' 人，每 ' + d + ' 人一组，男女可以混在一起。一共能分几组？', ans: a + b, unit: '组', label: '一共能分', suffix: '组。', work: '列式', sol: [['看一看', '男生、女生单独分都有剩，合起来再分。'], ['算一算', '(' + x + ' + ' + y + ') ÷ ' + d + ' = ' + (x + y) + ' ÷ ' + d + ' = ' + (a + b) + '（组）。']], key: t + ':' + [x, y, d] })
  }

  function genLian(s) {
    var L = s.difficulty, t = U.pick(L === 'L1' ? ['chai'] : L === 'L2' ? ['chai', 'huan'] : ['chai', 'huan', 'chengchu', 'san']), b, c, q, x, d
    if (t === 'chai') {
      b = R(2, 9); c = R(2, 9); d = b * c; if (d < 12 || d === 25 || b > c) return null
      q = R(L === 'L1' ? 3 : 12, L === 'L1' ? 15 : L === 'L2' ? 25 : 99); x = d * q
      if (x > (L === 'L3' ? 9999 : 999) || q % 10 === 0) return null
      return calc('lian', t, x + ' ÷ ' + d, q, [['拆除数', d + ' = ' + c + ' × ' + b + '，除以 ' + d + ' 就是先除以 ' + c + '，再除以 ' + b + '。'], ['连着除', x + ' ÷ ' + c + ' ÷ ' + b + ' = ' + x / c + ' ÷ ' + b + ' = ' + q + '。'], ['小心陷阱', '拆成相乘的两个数，两个都是除，不能写成 ÷ ' + c + ' × ' + b + '。']])
    }
    if (t === 'huan') { /* 390 ÷ 5 ÷ 13：换个顺序 */
      b = R(3, 9); c = R(11, 19); q = R(2, 9); x = b * c * q
      if (x / b < 30 || String(c * 1).length < 2 || b === q) return null
      return calc('lian', t, x + ' ÷ ' + b + ' ÷ ' + c, q, [['换顺序', '连着除，谁先除都一样。' + x + ' 里能看出 ' + c + ' × ' + b * q + '。'], ['算一算', x + ' ÷ ' + c + ' ÷ ' + b + ' = ' + b * q + ' ÷ ' + b + ' = ' + q + '。']])
    }
    if (t === 'chengchu') { /* 248 × 3 ÷ 8 */
      d = R(3, 9); q = R(12, 60); c = R(2, 9); if (c === d || c % d === 0 || q % 10 === 0) return null
      return calc('lian', t, d * q + ' × ' + c + ' ÷ ' + d, q * c, [['换顺序', d * q + ' 正好能除以 ' + d + '，带着除号先除。'], ['算一算', d * q + ' ÷ ' + d + ' × ' + c + ' = ' + q + ' × ' + c + ' = ' + q * c + '。']])
    }
    /* san：(a ÷ b) × (b ÷ c) × (c ÷ d)：中间的都抵消 */
    d = R(2, 6); c = d * R(2, 6); b = c * R(2, 5); q = R(3, 12); x = b * q
    if (x > 2500) return null
    return calc('lian', t, '(' + x + ' ÷ ' + b + ') × (' + b + ' ÷ ' + c + ') × (' + c + ' ÷ ' + d + ')', x / d, [['看一看', '÷ ' + b + ' 又 × ' + b + '，等于没变，划掉；' + c + ' 也一样。'], ['算一算', '只剩 ' + x + ' ÷ ' + d + ' = ' + x / d + '。']])
  }

  var TOPIC = {
    id: ID,
    no: '08',
    stage: 'L3A',
    name: '除法巧算：商不变和分开除',
    lesson: {
      v2: true,
      type: 'method',
      title: '除法巧算 · 方法讲解',
      goal: '知道被除数和除数一起变，商不变；会把被除数分开除；会把除数拆成两个数，连着除。',
      think: { q: '甲数除以乙数，商是 12，余数是 3。甲数和乙数都乘 10，商和余数各是多少？', a: '商还是 12，余数变成 30。每一份都变成 10 倍，剩下的也变成 10 倍。' },
      sections: [
        { kind: 'hook', paras: ['6 颗糖分给 2 人，每人 3 颗。12 颗分给 4 人，每人几颗？60 颗分给 20 人呢？', '都是 3 颗。糖和人一起变成几倍，每人分到的不变。', '725 ÷ 25 不好算，两个数一起乘 4，变成 2900 ÷ 100，一眼就看出是 29。'], figHTML: U.rowsSVG([['6 ÷ 2', '(ooo)(ooo)', ''], ['12 ÷ 4', '(ooo)(ooo)(ooo)(ooo)', '']]) },
        { kind: 'move', name: '一起乘，商不变', tip: '被除数和除数同时乘（或者除以）一样的数，商不变。', steps: ['除数是 5，一起乘 2；是 25，一起乘 4；是 125，一起乘 8。', '两个数末尾都有 0，同时去掉一样多的 0。', '只变其中一个，商就会变。'], pitfall: '去掉 0 以后，商不变，余数会变。1700 ÷ 500 看成 17 ÷ 5 = 3……2，剩的是 2 个百，余数是 200。', variants: ['bian'] },
        { kind: 'move', name: '几个数，分开除', tip: '(330 + 135) ÷ 5：330 分成 5 份，135 也分成 5 份，再合起来。', steps: ['加起来再除，可以分开除，再加起来。', '反过来，除数一样的，可以先合起来再除。', '减法也一样。'], pitfall: '只有被除数能分开。360 ÷ (4 + 5) 要先算 4 + 5，不能分成 360 ÷ 4 + 360 ÷ 5。', variants: ['fen'] },
        { kind: 'move', name: '除数拆开，连着除', tip: '除以 28，就是先除以 7，再除以 4。', steps: ['把除数拆成两个数相乘。', '先除以一个，再除以另一个。', '连着乘除，可以带着符号换顺序，好算的先算。'], pitfall: '除以 28 不是「除以 7 再乘 4」，两次都是除。', variants: ['lian'] },
        { kind: 'pick', rows: [['除数是 25、125，或者都有 0', '一起乘，商不变', ['bian']], ['括号里几个数相加再除，或者除数一样', '几个数，分开除', ['fen']], ['除数能拆成两个数相乘，或者连着除', '除数拆开，连着除', ['lian']]] },
        { kind: 'chant', chant: '一起乘来一起除，商不变；加起来除分开算；除数拆成两个数，连着除两遍。' }
      ]
    },
    variants: [
      { id: 'bian', setting: 'vCuqBian', label: '商不变', idea: '被除数和除数一起乘同一个数，变成除以整百整千，商不变。', lessonOk: function (q) { return /^(wu|wu2)$/.test(q.theme) }, gen: U.retry(genBian) },
      { id: 'fen', setting: 'vCuqFen', label: '分开除', idea: '几个数相加再除，可以分开除再相加；除数一样的可以合起来除。', lessonOk: function (q) { return /^(kai|he|san)$/.test(q.theme) }, gen: U.retry(genFen) },
      { id: 'lian', setting: 'vCuqLian', label: '除数拆开', idea: '把除数拆成两个数相乘，先除以一个，再除以另一个。', lessonOk: function (q) { return q.theme === 'chai' }, gen: U.retry(genLian) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '除法巧算练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics[ID] = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
