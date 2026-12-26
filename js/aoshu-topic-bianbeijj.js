/**
 * 知识点「和差倍（进阶）」（三年级上 19，对照学而思大白本第 2 讲、6 级第 4 讲、思维课程第 20～25 讲；拆题笔记 docs/l3/三上-19-和差倍（进阶）.md）。
 * method 四招：几句话加起来，把两样看成一个整体（zheng）；几个数变成一样，先设最后那个（yang）；假设每次按倍数拿（jia）；商和余数里藏着倍数（shang）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkBianbeijj。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var ID = 'bianbeijj'
  function mk(v, th, o) { o.theme = th; o.key = th + ':' + o.key; return U.makeQ(ID, v, o) }
  function fen(n, t) { var a = []; for (var i = 0; i < n; i++) a.push([1, t || '']); return a }

  function genZheng(s) {
    var L = s.difficulty, k = R(0, 2), nm = ['甲', '乙', '丙'], a, b, c, d
    if (L === 'L1') { /* 甲比乙、丙加起来多 m，乙比丙多 n */
      c = R(8, 50); var n = R(2, 16), m = R(4, 40); b = c + n; a = b + c + m
      var T = a + b + c, v = [a, b, c][k]
      return mk('zheng', 'kuai', { stem: '甲、乙、丙三个数的和是 ' + T + '，甲比乙、丙加起来还多 ' + m + '，乙比丙多 ' + n + '。' + nm[k] + '是多少？', ans: v, label: nm[k] + '是', sol: [['看成一个整体', '把「乙 + 丙」看成一个数。甲和它的和是 ' + T + '，差是 ' + m + '。'], ['先分两块', T + ' − ' + m + ' = ' + 2 * (b + c) + '，乙加丙是 ' + 2 * (b + c) + ' ÷ 2 = ' + (b + c) + '；甲是 ' + (b + c) + ' + ' + m + ' = ' + a + '。']].concat(k ? [['再分一次', (b + c) + ' − ' + n + ' = ' + 2 * c + '，丙是 ' + 2 * c + ' ÷ 2 = ' + c + (k === 1 ? '；乙是 ' + c + ' + ' + n + ' = ' + b : '') + '。']] : []), dia: U.barsSVG([{ l: '乙 + 丙', s: [[b + c, '乙和丙']] }, { l: '甲', s: [[b + c, '一样多'], [m, '多 ' + m, 'x']] }], '共 ' + T, 'fig-e2'), key: [T, m, n, k].join() })
    }
    if (L === 'L2') { /* 两句话加起来：不算甲、不算丁，乙丙比甲丁少 */
      var p = []; while (p.length < 4) p.push(R(35, 55))
      var A = p[1] + p[2] + p[3], B = p[0] + p[1] + p[2], g = p[0] + p[3] - p[1] - p[2]; if (g < 1 || g > 12) return null
      var S = p[0] + p[1] + p[2] + p[3]
      return mk('zheng', 'ban', { stem: '三年级有四个班。不算一班，另外三个班共 ' + A + ' 人；不算四班，另外三个班共 ' + B + ' 人。二班、三班加起来比一班、四班加起来少 ' + g + ' 人。四个班一共有多少人？', ans: S, label: '一共有', suffix: '人。', sol: [['两句话加起来', A + ' + ' + B + ' = ' + (A + B) + '（人），里面有一班、四班各 1 次，二班、三班各 2 次。'], ['看成整体', '把「二班 + 三班」看成 1 份，「一班 + 四班」是 1 份多 ' + g + ' 人，一共 3 份多 ' + g + '。'], ['求 1 份', (A + B) + ' − ' + g + ' = ' + (A + B - g) + '，' + (A + B - g) + ' ÷ 3 = ' + (p[1] + p[2]) + '（人）。'], ['算一算', '四个班：' + (p[1] + p[2]) + ' × 2 + ' + g + ' = ' + S + '（人）。']], key: p.join() })
    }
    /* L3：甲比乙多 x、丙是甲的 k 倍、丙比乙多 y */
    var q = R(2, 4); a = R(6, 40); d = R(2, a - Math.ceil(a / 3)); b = a - d; c = a * q; var y = c - b
    return mk('zheng', 'dui', { stem: '甲比乙多 ' + d + '，丙是甲的 ' + q + ' 倍，丙比乙多 ' + y + '。' + nm[k] + '是多少？', ans: [a, b, c][k], label: nm[k] + '是', sol: [['两句话比一比', '甲比乙多 ' + d + '，丙比乙多 ' + y + '，所以丙比甲多 ' + y + ' − ' + d + ' = ' + (y - d) + '。'], ['找倍数', '丙是甲的 ' + q + ' 倍，多 ' + (q - 1) + ' 份，甲是 ' + (y - d) + ' ÷ ' + (q - 1) + ' = ' + a + '。']].concat(k === 1 ? [['再求乙', a + ' − ' + d + ' = ' + b + '。']] : k === 2 ? [['再求丙', a + ' × ' + q + ' = ' + c + '。']] : []), dia: U.barsSVG([{ l: '乙', s: [[b, '乙']] }, { l: '甲', s: [[b, ''], [d, '' + d, 'x']] }, { l: '丙', s: [[a, '甲']].concat(fen(q - 1).map(function () { return [a, '甲', 'x'] })) }], null, 'fig-e2'), key: [d, q, y, k].join() })
  }

  function genYang(s) {
    var L = s.difficulty, k = R(2, L === 'L1' ? 3 : 4), u = R(4, L === 'L1' ? 15 : 24), E = u * k, p = R(2, 9), q = L === 'L3' ? R(2, 9) : p, four = L !== 'L1', nm = ['甲', '乙', '丙', '丁'].slice(0, four ? 4 : 3)
    if (E - p < 2 || L === 'L3' && p === q) return null
    var v = [E - p, E + q, u].concat(four ? [E * k] : []), T = v.reduce(function (a, b) { return a + b }, 0), i = R(0, nm.length - 1), n = 2 * k + 1 + (four ? k * k : 0), fix = q - p
    var say = '甲加上 ' + p + '，乙减去 ' + q + '，丙乘 ' + k + (four ? '，丁除以 ' + k : '') + ' '
    var part = ['甲是 ' + k + ' 份少 ' + p, '乙是 ' + k + ' 份多 ' + q, '丙是 1 份'].concat(four ? ['丁是 ' + k * k + ' 份'] : [])
    var how = [u + ' × ' + k + ' − ' + p, u + ' × ' + k + ' + ' + q, null, u + ' × ' + k * k][i]
    return mk('yang', 'yang', { stem: nm.join('、') + (four ? '四' : '三') + '个数的和是 ' + T + '。' + say + '以后，' + (four ? '四' : '三') + '个数就一样大了。' + nm[i] + '原来是多少？', ans: v[i], label: nm[i] + '原来是', sol: [['先看变完的', '最小的丙看成 1 份，变完以后每个都是 ' + k + ' 份。'], ['倒回去', part.join('，') + '。'], ['一共几份', (four ? [k, k, 1, k * k] : [k, k, 1]).join(' + ') + ' = ' + n + '（份）' + (fix === 0 ? '，少 ' + p + ' 和多 ' + p + ' 正好抵消' : fix > 0 ? '，还多 ' + q + ' − ' + p + ' = ' + fix : '，还少 ' + p + ' − ' + q + ' = ' + -fix) + '。'], ['求 1 份', (fix ? T + (fix > 0 ? ' − ' : ' + ') + Math.abs(fix) + ' = ' + (T - fix) + '，' : '') + (T - fix) + ' ÷ ' + n + ' = ' + u + '。']].concat(how ? [['算一算', nm[i] + '：' + how + ' = ' + v[i] + '。']] : []), dia: U.barsSVG([{ l: '丙', s: fen(1) }, { l: '甲', s: fen(k), r: '少 ' + p }, { l: '乙', s: fen(k), r: '多 ' + q }].concat(four ? [{ l: '丁', s: fen(k * k) }] : []), null, four ? 'fig-e3' : 'fig-e2'), key: [T, p, q, k, four, i].join() })
  }

  var FR = [['西瓜', '哈密瓜', '个', '水果店', '每天卖出', '天', '卖完'], ['红球', '白球', '个', '盒子里', '每次拿出', '次', '拿完'], ['黑棋子', '白棋子', '枚', '盒子里', '每次拿出', '次', '拿完'], ['奶糖', '酥糖', '颗', '糖果罐里', '每次拿出', '次', '拿完']]
  function genJia(s) {
    var L = s.difficulty, c = U.pick(FR), k = R(2, 5), b = R(2, 8), a = R(1, k * b - 1), n = R(3, L === 'L1' ? 9 : 15), m = L === 'L3' ? R(1, 9) : 0, g = k * b - a
    if (g < 2 || a === b || a < 2) return null
    var B = b * n, A = k * B + m, r = A - a * n, i = L === 'L1' ? 2 : R(0, 1), u = c[2]
    if (c[0] === '西瓜') u = '个'
    var st = c[3] + '的' + c[0] + '是' + c[1] + '的 ' + k + ' 倍' + (m ? '多 ' + m + ' ' + u : '') + '。' + c[4] + ' ' + a + ' ' + u + c[0] + '和 ' + b + ' ' + u + c[1] + '，' + c[1] + '正好' + c[6] + '时，' + c[0] + '还剩 ' + r + ' ' + u + '。'
    if (i === 2) st += c[4].slice(2) === '卖出' ? '一共卖了多少天？' : '一共拿了多少次？'
    else st += '原来有多少' + u + [c[0], c[1]][i] + '？'
    return mk('jia', 'jia', { stem: st, ans: i === 2 ? n : i ? B : A, label: i === 2 ? '一共' + (c[4].slice(2) === '卖出' ? '卖了' : '拿了') : '原来有' + [c[0], c[1]][i], suffix: (i === 2 ? c[5] : u) + '。', sol: [['假设按倍数拿', '每' + c[5] + ' ' + b + ' ' + u + c[1] + '，要是' + c[0] + '拿 ' + b + ' × ' + k + ' = ' + k * b + '（' + u + '），两样就会一起拿完' + (m ? '，只剩多出来的 ' + m + ' ' + u : '') + '。'], ['每' + c[5] + '少拿几' + u, k * b + ' − ' + a + ' = ' + g + '（' + u + '）。'], ['看有几' + c[5], (m ? '剩下的里面，' + r + ' − ' + m + ' = ' + (r - m) + '（' + u + '）是少拿出来的，' : '剩下的 ' + r + ' ' + u + '都是少拿出来的，') + (r - m) + ' ÷ ' + g + ' = ' + n + '（' + c[5] + '）。']].concat(i === 2 ? [] : [['算一算', c[1] + ' ' + b + ' × ' + n + ' = ' + B + '（' + u + '）' + (i ? '' : '，' + c[0] + ' ' + B + ' × ' + k + (m ? ' + ' + m : '') + ' = ' + A + '（' + u + '）') + '。']]), key: [c[0], k, a, b, n, m, i].join() })
  }

  function genShang(s) {
    var L = s.difficulty, th = L === 'L1' ? U.pick(['he', 'cha']) : L === 'L2' ? U.pick(['he', 'cha', 'ling']) : U.pick(['si', 'jian', 'ling']), q = R(2, L === 'L1' ? 6 : 9), b = R(5, L === 'L1' ? 15 : 40), r = R(1, b - 1), a = b * q + r, i = R(0, 1), nm = i ? '除数' : '被除数'
    if (r > 20) return null
    var pic = U.barsSVG([{ l: '除数', s: [[1, q > 5 ? '' : '1 份']] }, { l: '被除数', s: fen(q).concat([[Math.max(q > 6 ? 0.8 : 0.4, Math.min(0.85, r / b)), '' + r, 'x']]) }], null, 'fig-e2'), tail = i ? [] : [['算一算', '被除数：' + b + ' × ' + q + ' + ' + r + ' = ' + a + '。']]
    if (th === 'he') return mk('shang', th, { stem: '两个数相除，商 ' + q + ' 余 ' + r + '，被除数和除数的和是 ' + (a + b) + '。' + nm + '是多少？', ans: i ? b : a, label: nm + '是', sol: [['找倍数', '商 ' + q + ' 余 ' + r + '，就是被除数是除数的 ' + q + ' 倍多 ' + r + '。'], ['求 1 份', '一共 ' + (q + 1) + ' 份多 ' + r + '：' + (a + b) + ' − ' + r + ' = ' + (a + b - r) + '，' + (a + b - r) + ' ÷ ' + (q + 1) + ' = ' + b + '，这是除数。']].concat(tail), dia: pic, key: [a, b, i].join() })
    if (th === 'cha') return mk('shang', th, { stem: '两个数相除，商 ' + q + ' 余 ' + r + '，被除数比除数大 ' + (a - b) + '。' + nm + '是多少？', ans: i ? b : a, label: nm + '是', sol: [['找倍数', '被除数是除数的 ' + q + ' 倍多 ' + r + '。'], ['求 1 份', '相差 ' + (q - 1) + ' 份多 ' + r + '：' + (a - b) + ' − ' + r + ' = ' + (a - b - r) + '，' + (a - b - r) + ' ÷ ' + (q - 1) + ' = ' + b + '，这是除数。']].concat(tail), dia: pic, key: [a, b, i].join() })
    if (th === 'si') return mk('shang', th, { stem: '两个数相除，商 ' + q + ' 余 ' + r + '，被除数、除数、商和余数加起来是 ' + (a + b + q + r) + '。' + nm + '是多少？', ans: i ? b : a, label: nm + '是', sol: [['先去掉商和余数', (a + b + q + r) + ' − ' + q + ' − ' + r + ' = ' + (a + b) + '，这是被除数加除数。'], ['求 1 份', '被除数是除数的 ' + q + ' 倍多 ' + r + '，一共 ' + (q + 1) + ' 份多 ' + r + '：' + (a + b) + ' − ' + r + ' = ' + (a + b - r) + '，' + (a + b - r) + ' ÷ ' + (q + 1) + ' = ' + b + '，这是除数。']].concat(tail), dia: pic, key: [a, b, i].join() })
    if (th === 'jian') { /* 被减数 + 减数 + 差 */
      var d = R(6, 40), j = d * q, m = j + d, k = R(0, 2)
      return mk('shang', th, { stem: '一道减法算式里，被减数、减数、差加起来是 ' + 2 * m + '，减数是差的 ' + q + ' 倍。' + ['被减数', '减数', '差'][k] + '是多少？', ans: [m, j, d][k], label: ['被减数', '减数', '差'][k] + '是', sol: [['藏着的关系', '减数 + 差 = 被减数，所以三个数的和是 2 个被减数：' + 2 * m + ' ÷ 2 = ' + m + '。']].concat(k ? [['找倍数', '减数 + 差 = ' + m + '，一共 ' + (q + 1) + ' 份，差是 ' + m + ' ÷ ' + (q + 1) + ' = ' + d + '。']] : []).concat(k === 1 ? [['算一算', '减数：' + d + ' × ' + q + ' = ' + j + '。']] : []), key: [m, q, k].join() })
    }
    /* ling：末尾的 0 丢了 */
    var x = R(12, L === 'L2' ? 60 : 300), add = U.rand() < 0.5
    return mk('shang', th, { stem: '甲数的末尾是 0，去掉这个 0 就是乙数。甲数' + (add ? '和乙数的和是 ' + 11 * x : '比乙数大 ' + 9 * x) + '。' + (i ? '乙' : '甲') + '数是多少？', ans: i ? x : 10 * x, label: (i ? '乙' : '甲') + '数是', sol: [['藏着的倍数', '末尾去掉一个 0，就是除以 10：甲数是乙数的 10 倍。'], ['求 1 份', add ? '一共 11 份：' + 11 * x + ' ÷ 11 = ' + x + '，这是乙数。' : '相差 9 份：' + 9 * x + ' ÷ 9 = ' + x + '，这是乙数。']].concat(i ? [] : [['算一算', '甲数：' + x + ' × 10 = ' + 10 * x + '。']]), key: [x, add, i].join() })
  }

  var TOPIC = {
    id: ID,
    no: '19',
    stage: 'L3A',
    name: '和差倍（进阶）',
    lesson: {
      v2: true,
      type: 'method',
      title: '和差倍进阶 · 方法讲解',
      goal: '会把几句话加起来、把两样看成一个整体；会倒回去数一共几份；会假设每次都按倍数拿；会从除法里找出藏着的倍数。',
      think: { q: '5 只羊，每两只称一次，10 次的重量加起来是 1100 千克。5 只羊一共重多少千克？', a: '275 千克。每只羊和另外 4 只各称一次，都称了 4 次，所以 1100 ÷ 4 = 275（千克）。' },
      sections: [
        { kind: 'hook', paras: ['「变倍问题」学过先找什么没变。这一课的题，倍数和差都藏得更深。', '四个数加起来是 45，分别加 2、减 2、乘 2、除以 2 以后就一样大。先别猜，看看变完以后。'], figHTML: U.barsSVG([{ l: '丙', s: fen(1) }, { l: '甲', s: fen(2), r: '少 2' }, { l: '乙', s: fen(2), r: '多 2' }, { l: '丁', s: fen(4) }]) },
        { kind: 'move', name: '几句话加起来，看成一个整体', tip: '几个数总在一起出现，就把它们捆成一个数。', steps: ['把几句话加一加、减一减，看谁出现了几次。', '总在一起的两个，看成一个整体。', '用和差、和倍的办法先分开整体，再分里面。'], pitfall: '「甲比乙、丙加起来多」，比的是乙和丙的和，不是只比一个。', figHTML: U.barsSVG([{ l: '乙 + 丙', s: [[4, '乙和丙']] }, { l: '甲', s: [[4, '一样多'], [1, '多', 'x']] }]), variants: ['zheng'] },
        { kind: 'move', name: '最后一样大，倒回去数份数', tip: '变完一样大，最小的那个当 1 份最好算。', steps: ['要乘几的那个最小，看成 1 份。', '变完是几份，倒回去看每个数原来是几份。', '多的去掉、少的补上，再除以总份数。'], pitfall: '「加 2 以后一样」，原来是少 2；倒回去时加减正好反过来。', figHTML: U.barsSVG([{ l: '丙', s: fen(1) }, { l: '甲', s: fen(2), r: '少 2' }, { l: '乙', s: fen(2), r: '多 2' }]), variants: ['yang'] },
        { kind: 'move', name: '假设每次都按倍数拿', tip: '要是每次都按倍数拿，两样会一起拿完，一个不剩。', steps: ['算出按倍数，每次该拿多少。', '和真的拿的比，每次少拿了几个。', '剩下的 ÷ 每次少拿的 = 拿了几次。'], pitfall: '「3 倍多 2 个」，那 2 个怎么拿都会剩下，要先减掉。', figHTML: U.barsSVG([{ l: '白 每次', s: fen(2) }, { l: '红 该拿', s: fen(6) }, { l: '红 真拿', s: fen(4).concat([[2, '少拿', 'd']]) }]), variants: ['jia'] },
        { kind: 'move', name: '商和余数里，藏着倍数', tip: '商 3 余 2，就是「3 倍多 2」。', steps: ['把除法翻译成「几倍多几」。', '末尾去掉 0，是 10 倍；减数加差，就是被减数。', '翻译完，用和倍、差倍的办法做。'], pitfall: '余数要先减掉，再除以份数。', figHTML: U.barsSVG([{ l: '除数', s: fen(1) }, { l: '被除数', s: fen(3).concat([[0.4, '2', 'x']]) }]), variants: ['shang'] },
        { kind: 'pick', rows: [['好几句话，几个数总在一起', '几句话加起来，看成一个整体', ['zheng']], ['加几、减几、乘几以后一样大', '最后一样大，倒回去数份数', ['yang']], ['每天卖几个，一样卖完一样还剩', '假设每次都按倍数拿', ['jia']], ['商几余几、丢了一个 0', '商和余数里，藏着倍数', ['shang']]] },
        { kind: 'chant', chant: '常在一起捆一捆，最后一样倒回分；每次假设按倍拿，商和余数藏倍数。' }
      ]
    },
    variants: [
      { id: 'zheng', setting: 'vBbjjZheng', label: '看成整体', idea: '几句话加一加、减一减，把总在一起的两个数捆成一个来分。', gen: U.retry(genZheng) },
      { id: 'yang', setting: 'vBbjjYang', label: '变成一样', idea: '变完都一样大，最小的当 1 份，倒回去数原来一共有几份。', gen: U.retry(genYang) },
      { id: 'jia', setting: 'vBbjjJia', label: '假设按倍数', idea: '假设每次按倍数拿就会一起拿完，剩下的都是每次少拿的。', gen: U.retry(genJia) },
      { id: 'shang', setting: 'vBbjjShang', label: '藏着的倍数', idea: '把商几余几翻译成几倍多几，减掉多的，再除以总份数。', lessonOk: function (q) { return q.theme === 'he' || q.theme === 'si' }, gen: U.retry(genShang) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '和差倍进阶 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics[ID] = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
