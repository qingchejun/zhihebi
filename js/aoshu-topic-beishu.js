/**
 * 知识点「认识倍：几倍多几」（二年级下 06，对照学而思秘籍 4 级第 1 讲例 1～4，练 1～11；拆题笔记 docs/l2/二下-06-认识倍几倍多几.md）。
 * 旧课「除法的三层含义」里的「倍数」移到这一课。method 三招：找准一份，再看有几份（cheng 求几倍数、ji 求是几倍）；先去多补少，再除（chu 求一份）；再来几个就是几倍（zai）。二下 06 起才说「倍」。
 * 独立自检 tools/check-aoshu-gen.js 的 checkBeishu。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('beishu', v, o) }
  var TH = [['红花', '朵'], ['糖', '颗'], ['贴纸', '张'], ['铅笔', '支'], ['弹珠', '颗'], ['卡片', '张']]
  function bk(s) { var L1 = s.difficulty === 'L1'; return [R(L1 ? 2 : 3, L1 ? 6 : 9), R(2, L1 ? 4 : 7)] }
  function P(a, b) { return a + ' + ' + b + ' = ' + (a + b) }
  function M(a, b) { return a + ' − ' + b + ' = ' + (a - b) }
  function X(a, b) { return a + ' × ' + b + ' = ' + a * b }
  function D(a, b) { return a + ' ÷ ' + b + ' = ' + a / b }
  /* k 份，外加 m（多）或者最后一份缺 −m */
  function units(b, k, m) { var o = [], i; for (i = 0; i < k; i++) o.push([b, i || m ? '' : '']); if (m > 0) o.push([Math.max(m, b / 2), '多 ' + m, 'x']); if (m < 0) { o.pop(); var c = Math.max(-m, b / 2.2); o.push([b - c > 0 ? b - c : b / 3, '']); o.push([c, '少 ' + -m, 'd']) } return o }
  function pic(B, A, b, k, m, lb, ra) { return U.barsSVG([{ l: B, s: [[b, lb == null ? b : lb]] }, { l: A, s: units(b, k, m), r: ra == null ? '？' : ra }]) }
  function dm(m) { return m > 0 ? '还多 ' + m : '少 ' + -m }

  function genCheng(s) {
    var d = s.difficulty, z = bk(s), b = z[0], k = z[1], f = U.pick(d === 'L1' ? ['zheng', 'duo'] : d === 'L2' ? ['duo', 'shao', 'he'] : ['lian', 'he', 'cha', 'shao']), n = U.pickTwoNames(), A = n[0], B = n[1], t = U.pick(TH), u = t[1], T = b * k
    if (T > 81 || d !== 'L1' && T < 10) return null
    var one = ['找一份', '「' + B + '的 ' + k + ' 倍」，「的」前面的' + B + '是一份，一份是 ' + b + ' ' + u + '。']
    var pre = B + '有 ' + b + ' ' + u + t[0] + '，' + A + '的' + t[0] + '是' + B + '的 ' + k + ' 倍'
    if (f === 'zheng') return mk('cheng', { theme: f, stem: pre + '。' + A + '有几' + u + '？', ans: T, unit: u, label: A + '有', suffix: u + '。', sol: [one, ['列算式', '有 ' + k + ' 份这么多：' + X(b, k) + '（' + u + '）。']], dia: pic(B, A, b, k, 0), key: f + ':' + b + ',' + k + u })
    if (f === 'duo' || f === 'shao') {
      var m = R(1, Math.min(b - 1, d === 'L1' ? 3 : 8)); if (f === 'shao') { if (m >= b) return null; m = -m }
      return mk('cheng', { theme: f, stem: pre + dm(m) + ' ' + u + '。' + A + '有几' + u + '？', ans: T + m, unit: u, label: A + '有', suffix: u + '。', sol: [one, ['第 1 步', '先求正好 ' + k + ' 倍是多少：' + X(b, k) + '（' + u + '）。'], ['第 2 步', m > 0 ? '还多 ' + m + ' ' + u + '，加上：' + P(T, m) + '（' + u + '）。' : '少 ' + -m + ' ' + u + '，减去：' + M(T, -m) + '（' + u + '）。']], dia: pic(B, A, b, k, m), key: f + ':' + [b, k, m] + u })
    }
    if (f === 'he' || f === 'cha') {
      var he = f === 'he', e = he ? k + 1 : k - 1
      if (e > 9 || e < 2) return null
      return mk('cheng', { theme: f, stem: pre + '。' + (he ? '两人一共有几' + u + '？' : A + '比' + B + '多几' + u + '？'), ans: b * e, unit: u, label: he ? '一共有' : A + '比' + B + '多', suffix: u + '。', sol: [one, ['数份数', A + '有 ' + k + ' 份，' + B + '有 1 份，' + (he ? '一共 ' + P(k, 1) : '多 ' + M(k, 1)) + '（份）。'], ['列算式', X(b, e) + '（' + u + '）。'], ['验一验', A + '有 ' + T + ' ' + u + '，' + (he ? P(T, b) : M(T, b)) + ' ✓']], dia: pic(B, A, b, k, 0, null, T), key: f + ':' + b + ',' + k + u })
    }
    /* 连着两层倍 */
    var k2 = R(2, 4), C = U.pick(U.NAMES); if (T * k2 > 100 || C === A || C === B || T > 40) return null
    return mk('cheng', { theme: f, stem: pre + '，' + C + '的又是' + A + '的 ' + k2 + ' 倍。' + C + '有几' + u + '？', ans: T * k2, unit: u, label: C + '有', suffix: u + '。', sol: [['第 1 步', '先求' + A + '。' + B + '是一份：' + X(b, k) + '（' + u + '）。'], ['第 2 步', '再求' + C + '，这时' + A + '是一份：' + X(T, k2) + '（' + u + '）。'], ['小心陷阱', '两次「的」前面的人不一样，一份也不一样。']], key: f + ':' + [b, k, k2] + u })
  }

  function genJi(s) {
    var d = s.difficulty, z = bk(s), b = z[0], k = z[1], f = U.pick(d === 'L1' ? ['zhi'] : d === 'L2' ? ['zhi', 'bian'] : ['bian', 'yu']), n = U.pickTwoNames(), A = n[0], B = n[1], t = U.pick(TH), u = t[1], T = b * k
    if (T > 81 || d !== 'L1' && T < 12) return null
    if (f === 'zhi') return mk('ji', { theme: f, stem: A + '有 ' + T + ' ' + u + t[0] + '，' + B + '有 ' + b + ' ' + u + '。' + A + '的' + t[0] + '是' + B + '的几倍？', ans: k, unit: '倍', label: '是' + B + '的', suffix: '倍。', sol: [['找一份', B + '的 ' + b + ' ' + u + '是一份。'], ['列算式', '看 ' + T + ' 里面有几个 ' + b + '：' + D(T, b) + '，就是 ' + k + ' 倍。'], ['小心陷阱', '「倍」不是单位，算式后面不用写（倍）。']], dia: pic(B, A, b, k, 0, null, T), key: f + ':' + T + ',' + b + u })
    if (f === 'bian') {
      var x = R(2, 15), jia = U.rand() < 0.5, A0 = jia ? T - x : T + x
      if (A0 <= b || A0 % b === 0) return null
      return mk('ji', { theme: f, stem: A + '有 ' + A0 + ' ' + u + t[0] + '，' + B + '有 ' + b + ' ' + u + '。' + A + (jia ? '又得到 ' : '送给弟弟 ') + x + ' ' + u + '，现在' + A + '的' + t[0] + '是' + B + '的几倍？', ans: k, unit: '倍', label: '是' + B + '的', suffix: '倍。', sol: [['第 1 步', '先求' + A + '现在有几' + u + '：' + (jia ? P(A0, x) : M(A0, x)) + '（' + u + '）。'], ['第 2 步', '看里面有几个 ' + b + '：' + D(T, b) + '，是 ' + k + ' 倍。']], key: f + ':' + [A0, x, b, jia] })
    }
    return mk('ji', { theme: f, stem: '花坛里有 ' + (T + b) + ' 盆花，其中黄花 ' + b + ' 盆，其余都是红花。红花的盆数是黄花的几倍？', ans: k, unit: '倍', label: '是黄花的', suffix: '倍。', sol: [['第 1 步', '先求红花：' + M(T + b, b) + '（盆）。'], ['第 2 步', D(T, b) + '，是 ' + k + ' 倍。'], ['小心陷阱', '不能直接用 ' + (T + b) + ' ÷ ' + b + '，那是一共的盆数。']], key: f + ':' + T + ',' + b })
  }

  function genChu(s) {
    var d = s.difficulty, z = bk(s), b = z[0], k = z[1], f = U.pick(d === 'L1' ? ['zheng', 'duo'] : d === 'L2' ? ['duo', 'shao'] : ['duo', 'shao', 'lian', 'shu']), n = U.pickTwoNames(), A = n[0], B = n[1], t = U.pick(TH), u = t[1], T = b * k, m = 0
    if (T > 81 || d !== 'L1' && T < 10) return null
    if (f === 'duo') m = R(1, Math.min(b - 1, d === 'L1' ? 3 : 8)); if (f === 'shao') m = -R(1, b - 1)
    if (f === 'lian') {
      var c = R(2, 6), h = R(2, 4), y = R(1, 8), Y = c * h, Z = Y * k + y, C = U.pick(U.NAMES); if (Y > 9 || C === A || C === B || h === k) return null
      return mk('chu', { theme: f, stem: A + '有 ' + Z + ' ' + u + t[0] + '，比' + B + '的 ' + k + ' 倍多 ' + y + ' ' + u + '；' + B + '的' + t[0] + '正好是' + C + '的 ' + h + ' 倍。' + C + '有几' + u + '？', ans: c, unit: u, label: C + '有', suffix: u + '。', sol: [['第 1 步', '先求' + B + '。去掉多的：' + M(Z, y) + '（' + u + '），' + D(Y * k, k) + '（' + u + '）。'], ['第 2 步', '再求' + C + '：' + D(Y, h) + '（' + u + '）。']], key: f + ':' + [Z, k, y, h] })
    }
    var N = T + m
    if (f === 'shu') {
      m = U.rand() < 0.5 ? R(1, b - 1) : -R(1, b - 1); N = T + m
      return mk('chu', { theme: f, stem: N + ' 比一个数的 ' + k + ' 倍' + (m > 0 ? '多 ' : '少 ') + Math.abs(m) + '，这个数是几？', ans: b, label: '这个数是', suffix: '。', sol: [['第 1 步', m > 0 ? '多出来的 ' + m + ' 先去掉：' + M(N, m) + '，正好是 ' + k + ' 份。' : '少的 ' + -m + ' 先补上：' + P(N, -m) + '，正好是 ' + k + ' 份。'], ['第 2 步', D(T, k) + '。'], ['验一验', X(b, k) + '，' + (m > 0 ? P(T, m) : M(T, -m)) + ' ✓']], key: f + ':' + [N, k, m] })
    }
    return mk('chu', {
      theme: f, stem: A + '有 ' + N + ' ' + u + t[0] + '，' + (f === 'zheng' ? '是' + B + '的 ' + k + ' 倍' : '比' + B + '的 ' + k + ' 倍' + (m > 0 ? '多 ' + m : '少 ' + -m) + ' ' + u) + '。' + B + '有几' + u + '？', ans: b, unit: u, label: B + '有', suffix: u + '。',
      sol: [['找一份', '「的」前面的' + B + '是一份，不知道，用除法。']].concat(f === 'zheng' ? [['列算式', D(T, k) + '（' + u + '）。']] : [['第 1 步', m > 0 ? '多的 ' + m + ' ' + u + '先去掉：' + M(N, m) + '（' + u + '），正好是 ' + k + ' 份。' : '少的 ' + -m + ' ' + u + '先补上：' + P(N, -m) + '（' + u + '），正好是 ' + k + ' 份。'], ['第 2 步', D(T, k) + '（' + u + '）。']], [['验一验', X(b, k) + (m ? '，' + (m > 0 ? P(T, m) : M(T, -m)) : '') + ' ✓']]),
      dia: pic(B, A, b, k, m, '？', N), key: f + ':' + [N, k, m] + u
    })
  }

  function genZai(s) {
    var d = s.difficulty, z = bk(s), b = z[0], k = z[1], f = U.pick(d === 'L1' ? ['lai'] : d === 'L2' ? ['lai', 'na'] : ['na', 'shao', 'shao', 'lai']), n = U.pickTwoNames(), A = n[0], B = n[1], t = U.pick(TH), u = t[1], T = b * k, x = R(1, d === 'L1' ? 8 : 20)
    if (T > 81) return null
    if (f === 'shao') { /* A 不动，B 拿走几个，A 就是 B 的 k 倍 */
      var B0 = b + R(1, 9); if (T <= B0 || T % B0 === 0 || T < 12) return null
      return mk('zai', { theme: f, stem: A + '有 ' + T + ' ' + u + t[0] + '，' + B + '有 ' + B0 + ' ' + u + '。' + B + '送给弟弟几' + u + '以后，' + A + '的正好是' + B + '的 ' + k + ' 倍？', ans: B0 - b, unit: u, label: '送给弟弟', suffix: u + '。', sol: [['想一想', A + '的 ' + T + ' ' + u + '不变，要正好是 ' + k + ' 份。'], ['第 1 步', '一份是 ' + D(T, k) + '（' + u + '），' + B + '要剩下 ' + b + ' ' + u + '。'], ['第 2 步', M(B0, b) + '（' + u + '）。']], key: f + ':' + [T, B0, k] + u })
    }
    var lai = f === 'lai', N = lai ? T - x : T + x
    if (N < b || N % b === 0) return null
    return mk('zai', { theme: f, stem: A + '有 ' + N + ' ' + u + t[0] + '，' + B + '有 ' + b + ' ' + u + '。' + A + (lai ? '再得到几' : '送给弟弟几') + u + '，' + (lai ? '' : '剩下的') + '正好是' + B + '的 ' + k + ' 倍？', ans: x, unit: u, label: lai ? '再得到' : '送给弟弟', suffix: u + '。', sol: [['第 1 步', '先算' + B + '的 ' + k + ' 倍是多少：' + X(b, k) + '（' + u + '）。'], ['第 2 步', '再和' + A + '的 ' + N + ' ' + u + '比：' + (lai ? M(T, N) : M(N, T)) + '（' + u + '）。'], ['小心陷阱', '不能拿 ' + N + ' 去除以 ' + b + '，现在还不是整数倍。']], dia: lai ? U.barsSVG([{ l: B, s: [[b, b]] }, { l: A, s: [[N, N], [Math.max(x, T / 6), '？', 'd']] }]) : null, key: f + ':' + [N, b, k] + u })
  }

  var TOPIC = {
    id: 'beishu',
    no: '06',
    stage: 'L2B',
    name: '认识倍：几倍多几',
    lesson: {
      v2: true,
      type: 'method',
      title: '认识倍：几倍多几 · 方法讲解',
      goal: '认识「倍」，会找「一份」；会求一个数的几倍多几、少几；会倒过来求一份。',
      think: { q: '小明的糖是小红的 3 倍，小明给小红几颗，两人就一样多？如果小红有 4 颗呢？', a: '小红 4 颗，小明 12 颗，多 8 颗，给一半 4 颗就一样多。正好是给出「一份」：3 份给 1 份，两人都是 2 份。' },
      sections: [
        { kind: 'hook', paras: ['小红有 3 朵花，小明有 3 个 3 朵，也就是 9 朵。', '我们说：小明的花是小红的 3 倍。小红的 3 朵就是「一份」，小明有这样的 3 份。'], figHTML: U.rowsSVG([['小红', '(ooo)'], ['小明', '(ooo)(ooo)(ooo)']]) },
        { kind: 'move', name: '找准一份，再看有几份', tip: '「小明的是小红的 3 倍」，「的 3 倍」前面的小红是一份。', steps: ['找「一份」：「倍」字前面、「的」字前面的那个。', '求几倍是多少：一份 × 几倍。还多几就加，少几就减。', '求是几倍：看里面有几个一份，用除法。'], pitfall: '「是 3 倍还多 2」，先乘 3，再加 2，别先加后乘。', figHTML: U.barsSVG([{ l: '小红', s: [[4, '4']] }, { l: '小明', s: [[4, ''], [4, ''], [4, ''], [2, '多 2', 'x']] }], null, 'fig-e1'), variants: ['cheng', 'ji'] },
        { kind: 'move', name: '先去多补少，再除', tip: '把零头弄整齐，才能平均分成几份。', steps: ['一份不知道，要用除法。', '多几就先减掉，少几就先补上，正好是几份。', '再除以倍数，得到一份。'], pitfall: '「比 3 倍少 5」，要加 5 才够 3 份，不是减 5。', figHTML: U.barsSVG([{ l: '一份', s: [[9, '？']] }, { l: '22', s: [[9, ''], [9, ''], [4, ''], [5, '少 5', 'd']] }], null, 'fig-e1'), variants: ['chu'] },
        { kind: 'move', name: '先算几倍是多少，再比', tip: '想要的数是多少，先算出来。', steps: ['先算「正好几倍」是多少。', '和现在的数比一比，差多少就是要添的（要拿走的）。', '一份的那边在变：先用除法求出一份应该是多少。'], pitfall: '看清楚是谁在变，「一份」变了，几倍也跟着变。', variants: ['zai'] },
        { kind: 'pick', rows: [['知道一份，求几倍是多少，或者求是几倍', '找准一份，再看有几份', ['cheng', 'ji']], ['知道几倍多几，求一份', '先去多补少，再除', ['chu']], ['再来几个，就是几倍', '先算几倍是多少，再比', ['zai']]] },
        { kind: 'chant', chant: '「的」字前面是一份，求几倍来用乘法；求一份，倒着算，多的减掉少补上，正好几份再来分。' }
      ]
    },
    variants: [
      { id: 'cheng', setting: 'vBsCheng', label: '几倍多几、少几', idea: '「的」字前面的是一份，先用一份乘几倍，还多就加、少就减。', gen: U.retry(genCheng) },
      { id: 'ji', setting: 'vBsJi', label: '是几倍', idea: '找到一份是多少，看另一个数里面有几个这么多，用除法。', gen: U.retry(genJi) },
      { id: 'chu', setting: 'vBsChu', label: '求一份', idea: '多的先减掉，少的先补上，剩下正好是几份，再除以倍数得一份。', gen: U.retry(genChu) },
      { id: 'zai', setting: 'vBsZai', label: '再来几个就是几倍', idea: '先算出正好几倍应该是多少，再和现在有的比，差几就是要添或拿走的。', gen: U.retry(genZai) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '认识倍：几倍多几练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.beishu = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
