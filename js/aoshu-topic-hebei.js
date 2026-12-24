/**
 * 知识点「和倍问题」（二年级下 07，对照学而思秘籍 4 级第 1 讲例 5，练 12～15；拆题笔记 docs/l2/二下-07-和倍问题.md）。
 * method 三招：数一数一共有几份，先求一份（he，挑战：先送来送去再成倍）；多的先减掉、少的先补上（duo）；三样东西也是数份数（san）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkHebei。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('hebei', v, o) }
  var TH = [['红花', '朵'], ['糖', '颗'], ['贴纸', '张'], ['铅笔', '支'], ['弹珠', '颗'], ['卡片', '张']]
  function P(a, b) { return a + ' + ' + b + ' = ' + (a + b) }
  function M(a, b) { return a + ' − ' + b + ' = ' + (a - b) }
  function X(a, b) { return a + ' × ' + b + ' = ' + a * b }
  function D(a, b) { return a + ' ÷ ' + b + ' = ' + a / b }
  function rep(b, k) { var o = []; for (var i = 0; i < k; i++) o.push([b, '']); return o }
  function bk(d) { return [d === 'L1' ? R(2, 6) : d === 'L2' ? R(4, 9) : U.pick([5, 6, 7, 8, 9, 10, 20, 11, 12]), R(2, d === 'L1' ? 4 : 5)] }

  function genHe(s) {
    var d = s.difficulty, z = bk(d), b = z[0], k = z[1], S = b * (k + 1), n = U.pickTwoNames(), A = n[0], B = n[1], t = U.pick(TH), u = t[1], f = U.pick(d === 'L1' ? ['fen', 'da'] : d === 'L2' ? ['fen', 'da', 'cha'] : ['gei', 'gei', 'da', 'chi'])
    if (S > 100) return null
    var pic = U.barsSVG([{ l: B, s: rep(b, 1) }, { l: A, s: rep(b, k) }], '一共 ' + S)
    var s1 = ['数份数', B + '是 1 份，' + A + '是 ' + k + ' 份，一共 ' + P(k, 1) + '（份）。'], s2 = ['求一份', D(S, k + 1) + '（' + u + '），这是' + B + '。']
    if (f === 'gei' || f === 'chi') {
      var x = R(1, 9)
      if (f === 'gei') { /* 总数不变 */
        var back = U.rand() < 0.5, B0 = back ? b + x : b - x; if (B0 < 1) return null
        return mk('he', { theme: f, stem: A + '和' + B + '一共有 ' + S + ' ' + u + t[0] + '。' + (back ? B + '给了' + A : A + '给了' + B) + ' ' + x + ' ' + u + '以后，' + A + '的正好是' + B + '的 ' + k + ' 倍。' + B + '原来有几' + u + '？', ans: B0, unit: u, label: B + '原来有', suffix: u + '。', sol: [['想一想', '给来给去，两人一共还是 ' + S + ' ' + u + '。'], ['数份数', '给完以后，' + B + '是 1 份，' + A + '是 ' + k + ' 份，一共 ' + (k + 1) + ' 份。'], ['求一份', D(S, k + 1) + '（' + u + '），这是' + B + '现在的。'], ['倒回去', back ? B + '给出去 ' + x + ' ' + u + '，原来多：' + P(b, x) + '（' + u + '）。' : B + '收到了 ' + x + ' ' + u + '，原来少：' + M(b, x) + '（' + u + '）。']], key: f + ':' + [S, x, k, back] + u })
      }
      return mk('he', { theme: f, stem: A + '和' + B + '一共有 ' + (S + x) + ' ' + u + t[0] + '。' + A + '送给妹妹 ' + x + ' ' + u + '以后，剩下的正好是' + B + '的 ' + k + ' 倍。' + B + '有几' + u + '？', ans: b, unit: u, label: B + '有', suffix: u + '。', sol: [['第 1 步', '送走以后，两人一共剩 ' + M(S + x, x) + '（' + u + '）。'], ['第 2 步', '这时' + B + '是 1 份，' + A + '是 ' + k + ' 份，一共 ' + (k + 1) + ' 份。'], ['第 3 步', D(S, k + 1) + '（' + u + '）。']], key: f + ':' + [S, x, k] + u })
    }
    var fen = f === 'fen', cha = f === 'cha'
    return mk('he', {
      theme: f, stem: A + '和' + B + '一共有 ' + S + ' ' + u + t[0] + '，' + A + '的' + t[0] + '是' + B + '的 ' + k + ' 倍。' + (cha ? A + '比' + B + '多几' + u + '？' : (fen ? B : A) + '有几' + u + '？'), ans: fen ? b : cha ? b * (k - 1) : b * k, unit: u, label: cha ? A + '比' + B + '多' : (fen ? B : A) + '有', suffix: u + '。',
      sol: [s1, s2].concat(fen ? [] : cha ? [['再求多几', A + '比' + B + '多 ' + M(k, 1) + '（份）：' + X(b, k - 1) + '（' + u + '）。']] : [['再求' + A, X(b, k) + '（' + u + '）。']], fen || cha ? [] : [['验一验', P(b * k, b) + ' ✓']], [['小心陷阱', '一共的要除以 ' + (k + 1) + '，不是除以 ' + k + '。' + B + '自己也占 1 份。']]), dia: pic, key: f + ':' + S + ',' + k + u
    })
  }

  function genDuo(s) {
    var d = s.difficulty, z = bk(d), b = z[0], k = z[1], n = U.pickTwoNames(), A = n[0], B = n[1], t = U.pick(TH), u = t[1], sh = d !== 'L1' && U.rand() < 0.5, m = R(1, Math.min(b - 1, d === 'L1' ? 4 : 9)) * (sh ? -1 : 1), S = b * (k + 1) + m, da = U.rand() < (d === 'L3' ? 0.6 : 0.3), T = b * (k + 1)
    if (S > 100 || b < 2) return null
    var row = m > 0 ? rep(b, k).concat([[Math.max(m, b / 2), '多 ' + m, 'x']]) : rep(b, k - 1).concat([[b / 2, ''], [b / 2, '少 ' + -m, 'd']])
    return mk('duo', {
      theme: (sh ? 'shao' : 'duo') + (da ? 'da' : ''), stem: A + '和' + B + '一共有 ' + S + ' ' + u + t[0] + '，' + A + '的比' + B + '的 ' + k + ' 倍' + (sh ? '少 ' : '多 ') + Math.abs(m) + ' ' + u + '。' + (da ? A : B) + '有几' + u + '？', ans: da ? b * k + m : b, unit: u, label: (da ? A : B) + '有', suffix: u + '。',
      sol: [['第 1 步', sh ? '给' + A + '补上少的 ' + -m + ' ' + u + '，就正好是整份：' + P(S, -m) + '（' + u + '）。' : '把' + A + '多的 ' + m + ' ' + u + '去掉，就正好是整份：' + M(S, m) + '（' + u + '）。'], ['第 2 步', '一共 ' + P(k, 1) + '（份），一份是 ' + D(T, k + 1) + '（' + u + '），这是' + B + '。']].concat(da ? [['第 3 步', A + '：' + X(b, k) + '，' + (sh ? M(b * k, -m) : P(b * k, m)) + '（' + u + '）。']] : [], [['验一验', A + ' ' + (b * k + m) + ' ' + u + '，' + P(b * k + m, b) + ' ✓']]), dia: U.barsSVG([{ l: B, s: rep(b, 1) }, { l: A, s: row }], '一共 ' + S), key: (sh ? 's' : 'd') + (da ? 'a' : 'b') + ':' + [S, k, m] + u
    })
  }

  function genSan(s) {
    var d = s.difficulty, c = d === 'L1' ? R(2, 6) : R(3, 9), p = R(2, 4), q = R(2, d === 'L1' ? 3 : 4), f = d === 'L1' ? 'ge' : d === 'L2' ? U.pick(['ge', 'lian']) : U.pick(['lian', 'he', 'geduo'])
    var t = U.pick([['鱼缸里有红鱼、黑鱼和金鱼', '红鱼', '黑鱼', '金鱼', '条'], ['花园里种了菊花、月季和兰花', '菊花', '月季', '兰花', '盆'], ['农场里有鸡、鸭和鹅', '鸡', '鸭', '鹅', '只'], ['盒子里有红珠子、黄珠子和蓝珠子', '红珠子', '黄珠子', '蓝珠子', '颗']]), u = t[4], A = t[1], B = t[2], C = t[3], pa, pb, say, m = 0, s1, ask
    /* C 是 1 份，B 是 pb 份，A 是 pa 份 */
    if (f === 'ge' || f === 'geduo') { pb = p; pa = q === p ? q + 1 : q; say = A + '是' + C + '的 ' + pa + ' 倍，' + B + '是' + C + '的 ' + pb + ' 倍'; s1 = C + ' 1 份，' + A + ' ' + pa + ' 份，' + B + ' ' + pb + ' 份'; if (f === 'geduo') { m = R(1, 9); say += '多 ' + m + ' ' + u } }
    if (f === 'lian') { q = R(2, 3); p = R(2, 3); pb = p; pa = p * q; say = B + '是' + C + '的 ' + p + ' 倍，' + A + '是' + B + '的 ' + q + ' 倍'; s1 = C + ' 1 份，' + B + ' ' + p + ' 份，' + A + ' ' + p + ' × ' + q + ' = ' + pa + '（份）' }
    if (f === 'he') { pb = p; pa = p + 1; say = B + '是' + C + '的 ' + p + ' 倍，' + A + '正好和' + B + '、' + C + '加起来一样多'; s1 = C + ' 1 份，' + B + ' ' + p + ' 份，' + A + ' ' + P(p, 1) + '（份）' }
    var N = 1 + pa + pb, S = N * c + m
    if (N > 10 || S > 100) return null
    ask = U.pick(m ? [2] : [0, 2, 1])
    var ans = [pa * c, pb * c, c][ask], nm = [A, B, C][ask], pp = [pa, pb, 1][ask]
    return mk('san', {
      theme: f, stem: t[0] + '，一共 ' + S + ' ' + u + '。' + say + '。' + nm + '有几' + u + '？', ans: ans, unit: u, label: nm + '有', suffix: u + '。',
      sol: [['找一份', '最少的' + C + '当 1 份。'], ['数份数', s1 + '，一共 ' + [1, pb, pa].join(' + ') + ' = ' + N + '（份）。']].concat(m ? [['去掉多的', M(S, m) + '（' + u + '），正好是 ' + N + ' 份。']] : [], [['求一份', D(S - m, N) + '（' + u + '），这是' + C + '。']], ask < 2 ? [['再求' + nm, X(c, pp) + '（' + u + '）。']] : []),
      dia: U.barsSVG([{ l: C, s: rep(c, 1) }, { l: B, s: rep(c, pb).concat(m ? [[Math.max(m, c / 2), '多 ' + m, 'x']] : []) }, { l: A, s: rep(c, pa) }], '一共 ' + S), key: f + ':' + [S, pa, pb, ask, m] + u
    })
  }

  var TOPIC = {
    id: 'hebei',
    no: '07',
    stage: 'L2B',
    name: '和倍问题',
    lesson: {
      v2: true,
      type: 'method',
      title: '和倍问题 · 方法讲解',
      goal: '知道两样东西一共多少、是几倍，会数份数，先求一份，再求别的。',
      think: { q: '一根 30 厘米的铁丝剪成三段，第二段是第一段的 2 倍，第三段是第二段的 2 倍。能剪成整厘米吗？', a: '不能。三段是 1 份、2 份、4 份，一共 7 份，30 ÷ 7 = 4……2，分不尽。28 厘米或 35 厘米就可以。' },
      sections: [
        { kind: 'hook', paras: ['小明和小红一共有 20 颗糖，小明的是小红的 4 倍。两人各有几颗？', '小红是 1 份，小明是 4 份。20 颗里，一共有几份呢？'], figHTML: U.barsSVG([{ l: '小红', s: rep(4, 1) }, { l: '小明', s: rep(4, 4) }], '一共 20') },
        { kind: 'move', name: '数一数一共几份，先求一份', tip: '4 倍那边是 4 份，别忘了自己还有 1 份。', steps: ['小的当 1 份，大的是几倍就是几份，画线段图。', '一共几份 = 倍数 + 1。', '一共的 ÷ 一共几份 = 一份；再乘几，得到大的。'], pitfall: '20 要除以 5，不是除以 4。', variants: ['he'] },
        { kind: 'move', name: '多的先减，少的先补', tip: '把零头弄整齐，一共的数也要跟着变。', steps: ['「比 3 倍多 2」：从一共里先减掉 2。', '「比 3 倍少 2」：往一共里先加上 2。', '正好是整份了，再除以一共几份。'], pitfall: '求大的那个时，零头要还回去。', figHTML: U.barsSVG([{ l: '小的', s: rep(4, 1) }, { l: '大的', s: rep(4, 3).concat([[2, '多 2', 'x']]) }], '18', 'fig-e1'), variants: ['duo'] },
        { kind: 'move', name: '三样东西，也数份数', tip: '最少的那样当 1 份。', steps: ['找到 1 份是谁。', '另外两样各是几份：倍数连着的，要乘起来。', '三样的份数加起来，再求一份。'], pitfall: '「红是黄的 2 倍，黄是蓝的 3 倍」，红是 6 份，不是 5 份。', figHTML: U.barsSVG([{ l: '蓝', s: rep(3, 1) }, { l: '黄', s: rep(3, 3) }, { l: '红', s: rep(3, 6) }], '10 份', 'fig-e1'), variants: ['san'] },
        { kind: 'pick', rows: [['一共多少，一个是另一个的几倍', '数一数一共几份，先求一份', ['he']], ['比几倍多几、少几', '多的先减，少的先补', ['duo']], ['三样东西', '三样东西，也数份数', ['san']]] },
        { kind: 'chant', chant: '小的画一份，大的画几份；加起来数一数，一共除以份数；零头先弄齐，别忘还回去。' }
      ]
    },
    variants: [
      { id: 'he', setting: 'vHbHe', label: '一共几份', idea: '小的是 1 份，大的是几份，加起来是一共几份，用总数除以它得一份。', gen: U.retry(genHe) },
      { id: 'duo', setting: 'vHbDuo', label: '几倍多几、少几', idea: '从总数里减掉多的、补上少的，剩下正好是整份，再求一份。', gen: U.retry(genDuo) },
      { id: 'san', setting: 'vHbSan', label: '三样东西', idea: '最少的当 1 份，看另外两样各是几份，加起来再求一份是多少。', gen: U.retry(genSan) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '和倍问题练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.hebei = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
