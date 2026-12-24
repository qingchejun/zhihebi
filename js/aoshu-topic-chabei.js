/**
 * 知识点「差倍问题」（二年级下 08，对照学而思秘籍 4 级第 1 讲例 6、巅峰，练 16～18，第 11 讲例 6；拆题笔记 docs/l2/二下-08-差倍问题.md）。
 * 旧课「线段图应用（二）」并进来。method 三招：多的是几份，先求一份（cha）；移过去以后变成几倍，差是移的 2 倍（yi）；同时剪、同时长，差不变（bian：剪一段接一段、剪同样长）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkChabei。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('chabei', v, o) }
  var TH = [['红花', '朵'], ['糖', '颗'], ['贴纸', '张'], ['铅笔', '支'], ['弹珠', '颗'], ['卡片', '张']]
  function P(a, b) { return a + ' + ' + b + ' = ' + (a + b) }
  function M(a, b) { return a + ' − ' + b + ' = ' + (a - b) }
  function X(a, b) { return a + ' × ' + b + ' = ' + a * b }
  function D(a, b) { return a + ' ÷ ' + b + ' = ' + a / b }
  function rep(b, k, t) { var o = []; for (var i = 0; i < k; i++) o.push([b, '', t]); return o }

  function genCha(s) {
    var d = s.difficulty, b = d === 'L1' ? R(2, 8) : d === 'L2' ? R(3, 9) : U.pick([6, 7, 8, 9, 10, 11, 12, 20]), k = R(2, d === 'L1' ? 4 : 6), n = U.pickTwoNames(), A = n[0], B = n[1], t = U.pick(TH), u = t[1], f = U.pick(d === 'L1' ? ['fen', 'da'] : d === 'L2' ? ['fen', 'da', 'duo', 'he'] : ['duo', 'shao', 'he', 'da']), m = 0
    if (b * k > 100) return null
    if (f === 'duo') m = R(1, b - 1); if (f === 'shao') m = -R(1, b - 1)
    var df = b * (k - 1) + m, E = b * (k - 1), da = f === 'da'
    if (df < 2) return null
    var row = rep(b, 1).concat(m >= 0 ? rep(b, k - 1, 'x') : rep(b, k - 2, 'x').concat([[b / 2, '', 'x'], [b / 2, '少 ' + -m, 'd']]), m > 0 ? [[Math.max(m, b / 2), '多 ' + m, 'x']] : [])
    var pic = U.barsSVG([{ l: B, s: rep(b, 1) }, { l: A, s: row }])
    var sol = m ? [['第 1 步', m > 0 ? '去掉零头 ' + m + ' ' + u + '：' + M(df, m) + '（' + u + '）。' : '补上零头 ' + -m + ' ' + u + '：' + P(df, -m) + '（' + u + '）。'], ['第 2 步', '正好多 ' + M(k, 1) + '（份），一份是 ' + (k > 2 ? D(E, k - 1) : E) + '（' + u + '），这是' + B + '。']]
      : [['数份数', B + '是 1 份，' + A + '是 ' + k + ' 份，' + A + '多 ' + M(k, 1) + '（份）。'], ['求一份', '多的 ' + df + ' ' + u + '就是这 ' + (k - 1) + ' 份：' + (k > 2 ? D(df, k - 1) : '一份就是 ' + df) + '（' + u + '），这是' + B + '。']]
    if (da) sol.push(['再求' + A, X(b, k) + '（' + u + '）。'])
    if (f === 'he') sol.push(['再求一共', A + '和' + B + '一共 ' + P(k, 1) + '（份）：' + X(b, k + 1) + '（' + u + '）。'])
    sol.push(['验一验', A + ' ' + (b * k + m) + ' ' + u + '，' + M(b * k + m, b) + ' ✓'])
    if (f === 'he' && b * (k + 1) > 100) return null
    return mk('cha', { theme: f, stem: A + '的' + t[0] + (m ? '比' + B + '的 ' + k + ' 倍' + (m > 0 ? '多 ' : '少 ') + Math.abs(m) + ' ' + u : '是' + B + '的 ' + k + ' 倍') + '，' + A + '比' + B + '多 ' + df + ' ' + u + '。' + (f === 'he' ? '两人一共有几' + u + '？' : (da ? A : B) + '有几' + u + '？'), ans: f === 'he' ? b * (k + 1) : da ? b * k : b, unit: u, label: f === 'he' ? '一共有' : (da ? A : B) + '有', suffix: u + '。', sol: sol, dia: pic, key: f + ':' + [df, k, m] + u })
  }

  function genYi(s) {
    var d = s.difficulty, k = d === 'L1' ? R(2, 3) : R(2, 5), n = R(2, d === 'L1' ? 9 : 12), f = d === 'L1' ? 'yuan' : d === 'L2' ? U.pick(['yuan', 'xian', 'yuan']) : U.pick(['xian', 'duo', 'duo']), nm = U.pickTwoNames(), A = nm[0], B = nm[1], t = U.pick(TH), u = t[1], x = f === 'duo' ? R(1, 9) : 0
    var df = 2 * n + x, q = df / (k - 1); if (q % 1 || q < 1 || q * k > 90) return null
    var B0 = q + n, one = k > 2 ? D(df, k - 1) : '一份就是 ' + df
    var fig = U.barsSVG([{ l: B, s: rep(q, 1).concat([[n, n, 'd']]) }, { l: A, s: rep(q, k) }])
    if (f === 'duo') return mk('yi', { theme: f, stem: A + '比' + B + '多 ' + x + ' ' + u + t[0] + '。' + B + '再给' + A + ' ' + n + ' ' + u + '，' + A + '的就是' + B + '的 ' + k + ' 倍。' + B + '原来有几' + u + '？', ans: B0, unit: u, label: B + '原来有', suffix: u + '。', sol: [['第 1 步', B + '少 ' + n + ' ' + u + '，' + A + '多 ' + n + ' ' + u + '，差又大了两个 ' + n + '：' + x + ' + ' + n + ' + ' + n + ' = ' + df + '（' + u + '）。'], ['第 2 步', A + '是 ' + k + ' 份，' + B + '是 1 份，差 ' + (k - 1) + ' 份：' + one + '（' + u + '），这是' + B + '给完以后的。'], ['第 3 步', B + '原来：' + P(q, n) + '（' + u + '）。']], dia: fig, key: f + ':' + [x, n, k] + u })
    var yuan = f === 'yuan'
    return mk('yi', { theme: f, stem: A + '和' + B + '的' + t[0] + '一样多。' + B + '给' + A + ' ' + n + ' ' + u + '以后，' + A + '的是' + B + '的 ' + k + ' 倍。' + (yuan ? '原来两人各有几' + u + '？' : '现在' + A + '有几' + u + '？'), ans: yuan ? B0 : q * k, unit: u, label: yuan ? '原来两人各有' : '现在' + A + '有', suffix: u + '。', sol: [['第 1 步', '给出 ' + n + ' ' + u + '，一个少 ' + n + '、一个多 ' + n + '，现在差 ' + P(n, n) + '（' + u + '）。'], ['第 2 步', A + '是 ' + k + ' 份，' + B + '是 1 份，差 ' + (k - 1) + ' 份：' + one + '（' + u + '），这是' + B + '现在的。'], ['第 3 步', yuan ? B + '把 ' + n + ' ' + u + '拿回来：' + P(q, n) + '（' + u + '）。' : A + '现在：' + X(q, k) + '（' + u + '）。'], ['验一验', yuan ? A + ' ' + P(B0, n) + '，' + B + ' ' + M(B0, n) + '，' + D(q * k, q) + ' ✓' : A + '原来 ' + M(q * k, n) + '，' + B + '原来 ' + P(q, n) + '，一样多 ✓'], ['小心陷阱', '差的不是 ' + n + '，是两个 ' + n + '。']], dia: fig, key: f + ':' + [n, k] + u })
  }

  function genBian(s) {
    var d = s.difficulty, k = R(2, d === 'L1' ? 4 : 6), q = R(2, d === 'L3' ? 12 : 9), df = q * (k - 1), f = d === 'L1' ? 'jian' : d === 'L2' ? U.pick(['jian', 'jie', 'tong']) : U.pick(['jie', 'tong', 'tong', 'zhang']), one = k > 2 ? D(df, k - 1) : '一份就是 ' + df
    if (q * k > 80 || df < 2) return null
    var fs = ['数份数', '长的是 ' + k + ' 份，短的是 1 份，差 ' + (k - 1) + ' 份：' + one + '（米），这是短的那根。']
    if (f === 'jian') return mk('bian', { theme: f, stem: '两根绳子一样长。第一根剪去 ' + df + ' 米以后，第二根的长是第一根剩下的 ' + k + ' 倍。两根绳子原来各长几米？', ans: q * k, unit: '米', label: '原来各长', suffix: '米。', sol: [['找差', '第二根没剪，第一根少了 ' + df + ' 米，现在差 ' + df + ' 米。'], fs, ['求原来', '第二根没有变：' + X(q, k) + '（米）。'], ['验一验', M(q * k, df) + '，' + D(q * k, q) + ' ✓']], dia: U.barsSVG([{ l: '第一根', s: rep(q, 1).concat([[df, '剪 ' + df, 'd']]) }, { l: '第二根', s: rep(q, k) }]), key: f + ':' + df + ',' + k })
    if (f === 'jie') { /* 一根剪 a，接到别处；另一根接上 b */
      var a = R(1, df - 1), b = df - a, same = q + a
      return mk('bian', { theme: f, stem: '两根绳子一样长。第一根剪去 ' + a + ' 米，第二根接上 ' + b + ' 米，这时第二根是第一根的 ' + k + ' 倍。两根绳子原来各长几米？', ans: same, unit: '米', label: '原来各长', suffix: '米。', sol: [['找差', '一根短了 ' + a + ' 米，一根长了 ' + b + ' 米，现在差 ' + P(a, b) + '（米）。'], fs, ['求原来', '第一根把剪掉的接回来：' + P(q, a) + '（米）。'], ['验一验', '第二根现在 ' + P(same, b) + '，' + D(q * k, q) + ' ✓']], dia: U.barsSVG([{ l: '第一根', s: rep(q, 1).concat([[a, a, 'd']]) }, { l: '第二根', s: rep(q, k) }]), key: f + ':' + [a, b, k] })
    }
    if (f === 'tong') { /* 不一样长，剪去同样长 */
      var c = R(2, 15), L = q * k + c, S = q + c; if (L > 80 || L % S === 0) return null
      return mk('bian', { theme: f, stem: '一根绳子长 ' + L + ' 米，另一根长 ' + S + ' 米。两根都剪去同样长的一段，剩下的长绳是短绳的 ' + k + ' 倍。每根剪去几米？', ans: c, unit: '米', label: '每根剪去', suffix: '米。', sol: [['找差', '剪去同样长，差不变，还是 ' + M(L, S) + '（米）。'], ['数份数', '剩下的长绳是 ' + k + ' 份，短绳是 1 份，差 ' + (k - 1) + ' 份：' + one + '（米），这是短绳剩下的。'], ['求剪去', M(S, q) + '（米）。'], ['验一验', '长绳剩 ' + M(L, c) + '，' + D(q * k, q) + ' ✓']], dia: U.barsSVG([{ l: '短绳', s: rep(q, 1).concat([[c, '？', 'd']]) }, { l: '长绳', s: rep(q, k).concat([[c, '？', 'd']]) }]), key: f + ':' + [L, S, k] })
    }
    /* 两人都得到同样多 */
    var g = R(2, Math.max(2, q - 1)), nm = U.pickTwoNames(), A = nm[0], B = nm[1], t = U.pick(TH), u = t[1], A0 = q * k - g, Bo = q - g
    if (Bo < 1 || A0 % Bo === 0) return null
    return mk('bian', { theme: f, stem: A + '有 ' + A0 + ' ' + u + t[0] + '，' + B + '有 ' + Bo + ' ' + u + '。老师又发给他们每人同样多的' + t[0] + '，这时' + A + '的是' + B + '的 ' + k + ' 倍。老师发给每人几' + u + '？', ans: g, unit: u, label: '发给每人', suffix: u + '。', sol: [['找差', '每人得到同样多，差不变，还是 ' + M(A0, Bo) + '（' + u + '）。'], ['数份数', '现在' + A + '是 ' + k + ' 份，' + B + '是 1 份，差 ' + (k - 1) + ' 份：' + one + '（' + u + '），这是' + B + '现在的。'], ['求发的', M(q, Bo) + '（' + u + '）。'], ['验一验', A + '现在 ' + P(A0, g) + '，' + D(q * k, q) + ' ✓']], key: f + ':' + [A0, Bo, k] + u })
  }

  var TOPIC = {
    id: 'chabei',
    no: '08',
    stage: 'L2B',
    name: '差倍问题',
    lesson: {
      v2: true,
      type: 'method',
      title: '差倍问题 · 方法讲解',
      goal: '知道相差多少、是几倍，会看差是几份，先求一份；东西变来变去时，会先找到现在的差。',
      think: { q: '两堆糖一样多，从第一堆拿 6 颗放到第二堆，第二堆能正好是第一堆的 6 倍吗？', a: '不能。差是 6 + 6 = 12 颗，6 倍就是差 5 份，12 ÷ 5 分不尽。能变成 2、3、4、5、7、13 倍，因为 12 能被 1、2、3、4、6、12 分完。' },
      sections: [
        { kind: 'hook', paras: ['小明的糖是小红的 4 倍，比小红多 12 颗。小红有几颗？', '小红 1 份，小明 4 份。多出来的 12 颗，是几份呢？灰的就是多出来的。'], figHTML: U.barsSVG([{ l: '小红', s: rep(4, 1) }, { l: '小明', s: rep(4, 1).concat(rep(4, 3, 'x')) }]) },
        { kind: 'move', name: '多的是几份，先求一份', tip: '4 倍比 1 倍，多 3 份。', steps: ['小的 1 份，大的几倍就是几份，多出来的是「倍数 − 1」份。', '相差的 ÷ 多出来的份数 = 一份。', '有零头的，先去掉多的、补上少的。'], pitfall: '12 要除以 3，不是除以 4，也不是除以 5（那是和倍）。', variants: ['cha'] },
        { kind: 'move', name: '移过去以后，差是移的 2 倍', tip: '原来一样多，给 6 颗，一个少 6、一个多 6，差 12 颗。', steps: ['先找现在的差：两个「移的」加起来。', '再看差是几份，求出一份，这是现在少的那个。', '倒回去：把给出去的拿回来，就是原来的。'], pitfall: '差的不是 6，是 6 + 6。', figHTML: U.barsSVG([{ l: '少的', s: rep(6, 1).concat([[6, '给 6', 'd']]) }, { l: '多的', s: rep(6, 3) }], null, 'fig-e1'), variants: ['yi'] },
        { kind: 'move', name: '找到现在的差，再数份数', tip: '两根绳子剪去同样长，差一点也没变。', steps: ['一根剪、一根接：差 = 剪的 + 接的。', '两根剪去同样长：差不变，还是原来的差。', '用差求出一份，再推别的。'], pitfall: '求的是「原来多长」还是「剪去几米」，看清楚再答。', figHTML: U.barsSVG([{ l: '短绳', s: rep(4, 1).concat([[3, '剪', 'd']]) }, { l: '长绳', s: rep(4, 3).concat([[3, '剪', 'd']]) }], null, 'fig-e1'), variants: ['bian'] },
        { kind: 'pick', rows: [['知道差多少、是几倍', '多的是几份，先求一份', ['cha']], ['一样多，给来给去变成几倍', '移过去以后，差是移的 2 倍', ['yi']], ['绳子剪一段、接一段，或者剪同样长', '找到现在的差，再数份数', ['bian']]] },
        { kind: 'chant', chant: '差几份，倍减一，相除先把一份求；移来移去差两个，同剪同长差不变。' }
      ]
    },
    variants: [
      { id: 'cha', setting: 'vCbCha', label: '多的是几份', idea: '大的比小的多「倍数减 1」份，用相差的数除以它，就是一份。', gen: U.retry(genCha) },
      { id: 'yi', setting: 'vCbYi', label: '移过去变成几倍', idea: '一个少几、一个多几，差是移的两倍，再看差是几份求出一份。', gen: U.retry(genYi) },
      { id: 'bian', setting: 'vCbBian', label: '剪一段、接一段', idea: '先找出现在的差：一剪一接就相加，剪去同样长差不变，再求一份。', gen: U.retry(genBian) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '差倍问题练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.chabei = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
