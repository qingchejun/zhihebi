/**
 * 知识点「鸡兔同笼：假设法」（二年级下 13，对照学而思秘籍 4 级第 6 讲例 4～6，练 3、6～9、12～18；拆题笔记 docs/l2/二下-13-鸡兔同笼假设法.md）。
 * method 三招：先当全是一种，看差几份（she）；抬腿法（tai，只有 2 条腿和 4 条腿能用）；对一题得几分、错一题扣几分（fen）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkJitu2。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('jitu2', v, o) }
  var K = [
    { a: '鸡', b: '兔', lo: 2, hi: 4, t: '笼子里有鸡和兔一共 ', u: '只', m: '，数一数有 ', c: '条', w: '腿', e: '' },
    { a: '小汽车', b: '大卡车', lo: 4, hi: 6, t: '停车场里有小汽车和大卡车一共 ', u: '辆', m: '，一共有 ', c: '个', w: '轮子', e: '小汽车 4 个轮子，大卡车 6 个轮子。' },
    { a: '儿童票', b: '成人票', lo: 3, hi: 8, t: '公园卖出儿童票和成人票一共 ', u: '张', m: '，一共收了 ', c: '元', w: '', e: '儿童票每张 3 元，成人票每张 8 元。' },
    { a: '小房间', b: '大房间', lo: 4, hi: 7, t: '宿舍楼里有小房间和大房间一共 ', u: '间', m: '，正好住满 ', c: '人', w: '', e: '小房间住 4 人，大房间住 7 人。' },
    { a: '小船', b: '大船', lo: 4, hi: 6, t: '同学们租了小船和大船一共 ', u: '条', m: '，正好坐满 ', c: '人', w: '', e: '小船坐 4 人，大船坐 6 人。' },
    { a: '小瓶', b: '大瓶', lo: 2, hi: 5, t: '果汁有小瓶和大瓶一共 ', u: '瓶', m: '，一共装了 ', c: '杯', w: '', e: '小瓶能倒 2 杯，大瓶能倒 5 杯。' }
  ]
  function M(a, b) { return a + ' − ' + b + ' = ' + (a - b) }
  function X(a, b) { return a + ' × ' + b + ' = ' + a * b }
  function genShe(s) {
    var d = s.difficulty, z = d === 'L1' ? U.pick([K[0], K[0], K[1]]) : U.pick(K), N = d === 'L1' ? R(7, 12) : d === 'L2' ? R(9, 20) : R(15, 40), k = R(2, N - 2), T = (N - k) * z.lo + k * z.hi, hi = U.rand() < (d === 'L3' ? 0.35 : 0.6), df = z.hi - z.lo, all = N * z.lo
    if (T > 200 || k > 9 * (d === 'L3' ? 3 : 1)) return null
    return mk('she', {
      theme: z.a, stem: z.t + N + ' ' + z.u + z.m + T + ' ' + z.c + z.w + '。' + z.e + (hi ? z.b : z.a) + '有几' + z.u + '？', ans: hi ? k : N - k, unit: z.u, label: (hi ? z.b : z.a) + '有', suffix: z.u + '。',
      sol: [['第 1 步', '先当全是' + z.a + '：' + X(z.lo, N) + '（' + z.c + '）。'], ['第 2 步', '比真的少 ' + M(T, all) + '（' + z.c + '）。'], ['第 3 步', '每' + z.u + z.b + '少算了 ' + M(z.hi, z.lo) + '（' + z.c + '），' + k * df + ' ÷ ' + df + ' = ' + k + '，有 ' + k + ' ' + z.u + z.b + '。']].concat(hi ? [] : [['第 4 步', z.a + '：' + M(N, k) + '（' + z.u + '）。']], [['验一验', X(z.hi, k) + '，' + X(z.lo, N - k) + '，' + z.hi * k + ' + ' + z.lo * (N - k) + ' = ' + T + ' ✓'], ['小心陷阱', '当全是' + z.a + '，先求出来的是' + z.b + '。']]), key: z.a + ':' + [N, T, hi]
    })
  }
  function genTai(s) {
    var d = s.difficulty, w = U.pick([['鸡', '兔', '只', '笼子里'], ['鸵鸟', '大象', '只', '动物园里'], ['鸭', '猪', '只', '农场里'], ['鹅', '羊', '只', '院子里']]), N = d === 'L1' ? R(5, 10) : d === 'L2' ? R(8, 20) : R(12, 40), k = R(1, N - 1), T = 2 * N + 2 * k, hi = U.rand() < 0.6, yan = d === 'L3' && U.rand() < 0.5 || d === 'L2' && U.rand() < 0.25
    return mk('tai', {
      theme: yan ? 'yan' : 'tou', stem: w[3] + '有' + w[0] + '和' + w[1] + '，' + (yan ? '数眼睛有 ' + 2 * N + ' 只' : '数头有 ' + N + ' 个') + '，数腿有 ' + T + ' 条。' + (hi ? w[1] : w[0]) + '有几只？', ans: hi ? k : N - k, unit: '只', label: (hi ? w[1] : w[0]) + '有', suffix: '只。',
      sol: (yan ? [['先求头', '每只 2 只眼睛：' + 2 * N + ' ÷ 2 = ' + N + '（只）。']] : []).concat([['抬腿', '让每只都抬起一半的腿，地上还剩 ' + T + ' ÷ 2 = ' + T / 2 + '（条）。'], ['想一想', '这时' + w[0] + '只有 1 条腿着地，' + w[1] + '有 2 条着地。一个头对一条腿，多出来的腿都是' + w[1] + '的。'], ['算一算', w[1] + '：' + M(T / 2, N) + '（只）。']], hi ? [] : [['再求' + w[0], M(N, k) + '（只）。']], [['验一验', X(4, k) + '，' + X(2, N - k) + '，' + 4 * k + ' + ' + 2 * (N - k) + ' = ' + T + ' ✓']]), key: w[0] + ':' + [N, T, hi, yan]
    })
  }
  function genFen(s) {
    var d = s.difficulty, f = d === 'L1' ? 'ti' : U.pick(['ti', 'hua', 'bo']), g = d === 'L1' ? U.pick([[3, 1], [4, 1], [5, 1], [5, 2]]) : U.pick([[5, 3], [5, 2], [6, 2], [8, 2], [10, 5], [5, 1], [7, 3]]), a = g[0], c = g[1], N = d === 'L1' ? R(6, 8) : d === 'L2' ? R(8, 12) : R(10, 20), w = R(1, Math.min(N - 2, 9)), T = a * (N - w) - c * w, A = U.pick(U.NAMES), dui = U.rand() < (d === 'L1' ? 0.4 : 0.6), D = a + c
    if (T < 5) return null
    var S = f === 'ti' ? { t: '数学比赛有 ' + N + ' 道题，做对一道得 ' + a + ' 分，做错一道扣 ' + c + ' 分。' + A + '全都做了，得了 ' + T + ' 分。', u: '道', x: '做对', y: '做错', v: '分' }
      : f === 'hua' ? { t: '折纸花比赛，每折好一朵奖 ' + a + ' 颗星，折坏一朵收回 ' + c + ' 颗星。' + A + '折了 ' + N + ' 朵，最后得到 ' + T + ' 颗星。', u: '朵', x: '折好', y: '折坏', v: '颗' }
        : { t: '搬运工送 ' + N + ' 块玻璃，每送好一块得 ' + a + ' 元，打碎一块不给钱，还要赔 ' + c + ' 元。他一共得到 ' + T + ' 元。', u: '块', x: '送好', y: '打碎', v: '元' }
    return mk('fen', {
      theme: f, stem: S.t + (f === 'bo' ? '他' : A) + (dui ? S.x : S.y) + '了几' + S.u + '？', ans: dui ? N - w : w, unit: S.u, label: (dui ? S.x : S.y) + '了', suffix: S.u + '。',
      sol: [['第 1 步', '先当全部' + S.x + '：' + X(a, N) + '（' + S.v + '）。'], ['第 2 步', '比真的多 ' + M(a * N, T) + '（' + S.v + '）。'], ['第 3 步', '把 1 ' + S.u + S.x + '换成' + S.y + '，不但少得 ' + a + ' ' + S.v + '，还要扣掉 ' + c + ' ' + S.v + '，一共少 ' + a + ' + ' + c + ' = ' + D + '（' + S.v + '）。'], ['第 4 步', S.y + '：' + D * w + ' ÷ ' + D + ' = ' + w + '（' + S.u + '）' + (dui ? '，' + S.x + '：' + M(N, w) + '（' + S.u + '）' : '') + '。'], ['验一验', X(a, N - w) + '，' + X(c, w) + '，' + M(a * (N - w), c * w) + ' ✓']], key: f + ':' + [a, c, N, w, dui]
    })
  }

  var TOPIC = {
    id: 'jitu2',
    no: '13',
    stage: 'L2B',
    name: '鸡兔同笼：假设法',
    lesson: {
      v2: true,
      type: 'method',
      title: '鸡兔：假设法 · 方法讲解',
      goal: '数大了也不怕：先当全是一种，看差多少，再算出另一种有几个。',
      think: { q: '蜘蛛 8 条腿，蜻蜓 6 条腿。一共 10 只，68 条腿。用「抬起一半的腿」行不行？', a: '不能直接用。抬起一半后，蜻蜓还有 3 条腿、蜘蛛有 4 条腿，不是「一个头对一条腿」。用假设法：全当蜻蜓 60 条，少 8 条，8 ÷ 2 = 4，蜘蛛 4 只，蜻蜓 6 只。' },
      sections: [
        { kind: 'hook', paras: ['鸡和兔一共 20 只，腿有 50 条。列表要列很长，画图要画很久。', '「列表和画图」那一课，我们先当全是鸡，再添腿。这次不画了，直接算。'], figHTML: U.barsSVG([{ l: '全当鸡', s: [[40, '20 × 2 = 40'], [10, '少 10', 'd']] }, { l: '真的', s: [[50, '50 条腿']] }]) },
        { kind: 'move', name: '先当全是一种，看差多少', tip: '全当成鸡，每只兔少算了 2 条腿。', steps: ['先当全是少的那种，算出一共多少。', '和真的比，差多少。', '每个差几，差的总数里有几个「几」，就有几个另一种。'], pitfall: '当全是鸡，求出来的是兔。', variants: ['she'] },
        { kind: 'move', name: '抬起一半的腿', tip: '鸡抬 1 条，兔抬 2 条，地上的腿少一半。', steps: ['腿 ÷ 2，就是还站着的腿。', '鸡 1 个头 1 条腿，兔 1 个头 2 条腿。', '站着的腿 − 头 = 兔的只数。'], pitfall: '只有 2 条腿和 4 条腿的才能这样算。', figHTML: U.rowsSVG([['鸡', 'x', '1 条'], ['兔', 'xx', '2 条']]), variants: ['tai'] },
        { kind: 'move', name: '对了得分，错了还要扣', tip: '错一道，不但拿不到 5 分，还要扣 3 分，差 8 分。', steps: ['先当全部做对，算出得几分。', '和真的比，少了几分。', '错一道差的是「得的 + 扣的」，除一下就是错几道。'], pitfall: '差的是 5 + 3，不是 5 − 3。', figHTML: U.barsSVG([{ l: '对', s: [[3, '', 'd'], [5, '得 5']] }, { l: '错', s: [[3, '扣 3', 'x'], [5, '没得到', 'd']] }], '差 8', 'fig-e1'), variants: ['fen'] },
        { kind: 'pick', rows: [['两样东西，一共几个、一共多少', '先当全是一种，看差多少', ['she']], ['鸡和兔，2 条腿和 4 条腿', '抬起一半的腿', ['tai']], ['做对得分，做错扣分', '对了得分，错了还要扣', ['fen']]] },
        { kind: 'chant', chant: '先当全是鸡，差的除以二，得出来是兔；抬腿减去头，多的也是兔；对得错又扣，两样加起来。' }
      ]
    },
    variants: [
      { id: 'she', setting: 'vJt2She', label: '先当全是一种', idea: '全当成少的那种，看比真的少多少，每个少几，除一下就是另一种的个数。', gen: U.retry(genShe) },
      { id: 'tai', setting: 'vJt2Tai', label: '抬腿法', idea: '让每只都抬起一半的腿，地上的腿比头多几条，四条腿的就有几只。', gen: U.retry(genTai) },
      { id: 'fen', setting: 'vJt2Fen', label: '得分和扣分', idea: '先当全做对，错一道既少得又要扣，差的是两样加起来，再除。', gen: U.retry(genFen) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '鸡兔：假设法练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.jitu2 = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
