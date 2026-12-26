/**
 * 知识点「盈亏问题：两次分法比一比」（三年级上 22，对照学而思 5 级第 17 讲例 1～4、大白本第 5 讲；拆题笔记 docs/l3/三上-22-盈亏问题：两次分法比一比.md）。
 * method 三招：一多一少，加起来（yi）；两次都多、都少，减一减（tong）；有人没分到、空了船，先换成差几个（huan）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkYingkui2。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var ID = 'yingkui2'
  /* 开头 | 每一份怎么说 | 份的量词、名字 | 东西的量词、名字 */
  var FEN = [
    ['老师把一些糖分给小朋友。', '每人分', '个', '小朋友', '颗', '糖'],
    ['猴妈妈把一些桃子分给小猴。', '每只小猴分', '只', '小猴', '个', '桃子'],
    ['花店把一些花插进花瓶。', '每个花瓶插', '个', '花瓶', '朵', '花'],
    ['图书馆把一些书放上书架。', '每层放', '层', '书架', '本', '书'],
    ['同学们搬一堆砖。', '每人搬', '名', '同学', '块', '砖']
  ]
  function mk(v, th, o) { o.theme = th; o.key = th + ':' + o.key; return U.makeQ(ID, v, o) }
  function num(L) { return { n: L === 'L1' ? R(4, 9) : L === 'L2' ? R(6, 16) : R(12, 40), a: L === 'L1' ? R(2, 6) : R(3, L === 'L2' ? 9 : 12), d: L === 'L1' ? R(1, 3) : R(2, L === 'L2' ? 4 : 5) } }
  function tail(C, i, n, a, x, T, more) { /* 求总数那一步 */
    return i ? [['求总数', a + ' × ' + n + (more ? ' + ' : ' − ') + x + ' = ' + T + '（' + C[4] + '）。']] : []
  }
  function ask(C, i, n, T) { return { q: i ? '一共有多少' + C[4] + C[5] + '？' : '有多少' + C[2] + C[3] + '？', ans: i ? T : n, label: i ? '一共有' : '有', suffix: (i ? C[4] + C[5] : C[2] + C[3]) + '。' } }
  function bars(a, b, x, y, kind) { /* kind: yi 一多一少；duo 都多；shao 都少 */
    var A = '每份 ' + a, B = '每份 ' + b
    if (kind === 'yi') return U.barsSVG([{ l: A, s: [[7, '分掉的'], [3, '多 ' + x, 'x']] }, { l: B, s: [[7, '分掉的'], [3, '分光'], [3, '少 ' + y, 'd']] }], null, 'fig-e2')
    if (kind === 'duo') return U.barsSVG([{ l: A, s: [[7, '分掉的'], [6, '多 ' + x, 'x']] }, { l: B, s: [[7, '分掉的'], [3.6, '又分掉的'], [2.4, '多 ' + y, 'x']] }], null, 'fig-e2')
    return U.barsSVG([{ l: A, s: [[7, '有的'], [2.4, '少 ' + x, 'd']] }, { l: B, s: [[7, '有的'], [6, '少 ' + y, 'd']] }], null, 'fig-e2')
  }

  function genYi(s) {
    var L = s.difficulty, N = num(L), n = N.n, a = N.a, d = N.d, b = a + d, sum = n * d, x = R(1, sum - 1), y = sum - x, i = L === 'L1' ? (U.rand() < 0.3 ? 1 : 0) : R(0, 1), T = n * a + x
    if (L !== 'L1' && U.rand() < 0.3) { /* 凑钱：出得少不够，出得多有剩 */
      var g = U.pick(['一个篮球', '一套图书', '一台电风扇', '一块蛋糕']), P = n * a + y
      return mk('yi', 'qian', { stem: '几个同学凑钱买' + g + '。每人出 ' + a + ' 元，少 ' + y + ' 元；每人出 ' + b + ' 元，多 ' + x + ' 元。' + (i ? g + '多少元？' : '有多少名同学？'), ans: i ? P : n, label: i ? g : '有', suffix: i ? '元。' : '名同学。', sol: [['两次差多少', '从少 ' + y + ' 元变成多 ' + x + ' 元，加起来差 ' + y + ' + ' + x + ' = ' + sum + '（元）。'], ['每人差多少', b + ' − ' + a + ' = ' + d + '（元）。'], ['算一算', sum + ' ÷ ' + d + ' = ' + n + '（名）。']].concat(i ? [['求价钱', a + ' × ' + n + ' + ' + y + ' = ' + P + '（元）。']] : []), key: [a, b, x, y, i].join() })
    }
    var C = U.pick(FEN), q = ask(C, i, n, T)
    return mk('yi', 'fen', { stem: C[0] + C[1] + ' ' + a + ' ' + C[4] + '，多 ' + x + ' ' + C[4] + '；' + C[1] + ' ' + b + ' ' + C[4] + '，少 ' + y + ' ' + C[4] + '。' + q.q, ans: q.ans, label: q.label, suffix: q.suffix, sol: [['两次差多少', '多的 ' + x + ' ' + C[4] + '分光了，还少 ' + y + ' ' + C[4] + '，加起来差 ' + x + ' + ' + y + ' = ' + sum + '（' + C[4] + '）。'], ['每份差多少', b + ' − ' + a + ' = ' + d + '（' + C[4] + '）。'], ['算一算', sum + ' ÷ ' + d + ' = ' + n + '（' + C[2] + '）。']].concat(tail(C, i, n, a, x, T, true)), dia: bars(a, b, x, y, 'yi'), key: [C[5], a, b, x, y, i].join() })
  }

  function genTong(s) {
    var L = s.difficulty, N = num(L), n = N.n, a = N.a, d = N.d, b = a + d, sum = n * d, duo = R(0, 1), i = L === 'L1' ? (U.rand() < 0.3 ? 1 : 0) : R(0, 1), y = R(1, L === 'L1' ? 9 : 20), x, T, C = U.pick(FEN), q
    if (duo) { x = y + sum; T = n * a + x } else { x = y; y = x + sum; T = n * a - x; if (T < n * a / 2) return null }
    q = ask(C, i, n, T)
    var w = duo ? '多' : '少'
    return mk('tong', duo ? 'duo' : 'shao', { stem: C[0] + C[1] + ' ' + a + ' ' + C[4] + '，' + w + ' ' + x + ' ' + C[4] + '；' + C[1] + ' ' + b + ' ' + C[4] + '，' + w + ' ' + y + ' ' + C[4] + '。' + q.q, ans: q.ans, label: q.label, suffix: q.suffix, sol: [['两次差多少', '两次都' + w + '，减一减：' + Math.max(x, y) + ' − ' + Math.min(x, y) + ' = ' + sum + '（' + C[4] + '）。'], ['每份差多少', b + ' − ' + a + ' = ' + d + '（' + C[4] + '）。'], ['算一算', sum + ' ÷ ' + d + ' = ' + n + '（' + C[2] + '）。']].concat(tail(C, i, n, a, x, T, !!duo)), dia: bars(a, b, x, y, duo ? 'duo' : 'shao'), key: [C[5], a, b, x, y, i].join() })
  }

  /* 地方 | 每一处怎么说 | 量词 | 名字 | 空了怎么说 */
  var ZUO = [['同学们去划船。', '每条船坐', '条', '船', '没人坐'], ['同学们去露营。', '每顶帐篷住', '顶', '帐篷', '空着'], ['同学们去看电影。', '每排坐', '排', '座位', '空着'], ['老师安排新生住宿舍。', '每间住', '间', '宿舍', '空着']]
  function genHuan(s) {
    var L = s.difficulty, N = num(L), n = N.n, a = N.a, d = N.d, b = a + d, i = L === 'L1' ? (U.rand() < 0.3 ? 1 : 0) : R(0, 1), k = L === 'L1' ? 1 : R(1, 4), f = L === 'L3' ? U.pick(['mei', 'kong', 'tian', 'tian']) : U.pick(['mei', 'kong']), x, T, C, q, sum = n * d, y = k * b
    if (k >= n - 1) return null
    if (f === 'mei') {
      C = FEN[R(0, 1)]; x = sum - y; if (x < 1) return null
      T = n * a + x; q = ask(C, i, n, T)
      return mk('huan', 'mei', { stem: C[0] + C[1] + ' ' + a + ' ' + C[4] + '，多 ' + x + ' ' + C[4] + '；' + C[1] + ' ' + b + ' ' + C[4] + '，就有 ' + k + ' ' + C[2] + C[3] + '没分到，别的正好分完。' + q.q, ans: q.ans, label: q.label, suffix: q.suffix, sol: [['换成差几' + C[4], k + ' ' + C[2] + '没分到，要是都分到，还少 ' + b + ' × ' + k + ' = ' + y + '（' + C[4] + '）。'], ['两次差多少', '一多一少，加起来：' + x + ' + ' + y + ' = ' + sum + '（' + C[4] + '）。'], ['算一算', '每份差 ' + b + ' − ' + a + ' = ' + d + '（' + C[4] + '），' + sum + ' ÷ ' + d + ' = ' + n + '（' + C[2] + '）。']].concat(tail(C, i, n, a, x, T, true)), key: [C[5], a, b, x, k, i].join() })
    }
    var Z = U.pick(ZUO)
    C = [Z[0], Z[1], Z[2], Z[3], '人', '']
    q = i ? { q: '一共有多少人？', label: '一共有', suffix: '人。' } : { q: '有多少' + C[2] + C[3] + '？', label: '有', suffix: C[2] + C[3] + '。' }
    if (f === 'kong') {
      x = sum - y; if (x < 1) return null
      T = n * a + x
      return mk('huan', 'kong', { stem: Z[0] + Z[1] + ' ' + a + ' 人，多 ' + x + ' 人；' + Z[1] + ' ' + b + ' 人，就有 ' + k + ' ' + Z[2] + (Z[2] === '排' ? '' : Z[3]) + Z[4] + '，别的正好坐满。'.replace('坐满', /住/.test(Z[1]) ? '住满' : '坐满') + q.q, ans: i ? T : n, label: q.label, suffix: q.suffix, sol: [['换成差几人', '要是 ' + k + ' ' + Z[2] + '也用上，还少 ' + b + ' × ' + k + ' = ' + y + '（人）。'], ['两次差多少', '一多一少，加起来：' + x + ' + ' + y + ' = ' + sum + '（人）。'], ['算一算', '每' + Z[2] + '差 ' + b + ' − ' + a + ' = ' + d + '（人），' + sum + ' ÷ ' + d + ' = ' + n + '（' + Z[2] + '）。']].concat(tail(C, i, n, a, x, T, true)), key: [Z[3], a, b, x, k, i].join() })
    }
    /* 还要添 j 处；空 k 处 */
    if (Z[2] === '排') return null
    var rest = sum - y; if (rest < a || rest % a) return null
    var j = rest / a; if (j > 6 || j >= n) return null
    x = rest; T = n * a + x
    return mk('huan', 'tian', { stem: Z[0] + Z[1] + ' ' + a + ' 人，还要再添 ' + j + ' ' + Z[2] + Z[3] + '才正好；' + Z[1] + ' ' + b + ' 人，就有 ' + k + ' ' + Z[2] + Z[3] + Z[4] + '，别的正好' + (/住/.test(Z[1]) ? '住' : '坐') + '满。' + (i ? q.q : '原来有多少' + Z[2] + Z[3] + '？'), ans: i ? T : n, label: i ? q.label : '原来有', suffix: q.suffix, sol: [['换成多几人', '要添 ' + j + ' ' + Z[2] + '，就是多 ' + a + ' × ' + j + ' = ' + x + '（人）。'], ['换成差几人', '空 ' + k + ' ' + Z[2] + '，就是少 ' + b + ' × ' + k + ' = ' + y + '（人）。'], ['两次差多少', x + ' + ' + y + ' = ' + sum + '（人）。'], ['算一算', '每' + Z[2] + '差 ' + b + ' − ' + a + ' = ' + d + '（人），' + sum + ' ÷ ' + d + ' = ' + n + '（' + Z[2] + '）。']].concat(tail(C, i, n, a, x, T, true)), key: [Z[3], a, b, j, k, i].join() })
  }

  var TOPIC = {
    id: ID,
    no: '22',
    stage: 'L3A',
    name: '盈亏问题：两次分法比一比',
    lesson: {
      v2: true,
      type: 'method',
      title: '盈亏问题 · 方法讲解',
      goal: '同样的东西分两次，会比出两次一共差多少、每份差多少，算出有几份。',
      think: { q: '一堆砖，每人搬 6 块，多 12 块。又来了 1 个人一起搬，每人搬 7 块，正好搬完。这堆砖有多少块？', a: '42 块。新来的人搬 7 块，要是没来，原来的人每人搬 7 块，会多 7 块。12 − 7 = 5，每人差 1 块，原来 5 人。6 × 5 + 12 = 42（块）。' },
      sections: [
        { kind: 'hook', paras: ['老师分糖。每人分 5 颗，多 9 颗；每人分 7 颗，少 5 颗。', '多的叫「盈」，少的叫「亏」。人没有变，糖也没有变，变的只是每人分几颗。', '每人多给 2 颗，就把多的 9 颗用光，还少 5 颗。有几个人呢？'], figHTML: bars(5, 7, 9, 5, 'yi') },
        { kind: 'move', name: '一多一少，加起来', tip: '从多 9 颗到少 5 颗，一共差了 14 颗。', steps: ['两次一共差多少：多的 + 少的。', '每份差多少：大的 − 小的。', '一共差的 ÷ 每份差的 = 份数。', '求总数：每份几个 × 份数，再加上多的。'], pitfall: '每份差的不一定是 1，别忘了除。', figHTML: U.rowsSVG([['每人 5 颗', '', '多 9'], ['每人 7 颗', '', '少 5'], ['每人差 2', '', '一共差 14']]), variants: ['yi'] },
        { kind: 'move', name: '两次都多（都少），减一减', tip: '多 30 颗变成多 6 颗，差的是 24 颗，不是 36 颗。', steps: ['两次都多：大的多 − 小的多。', '两次都少：大的少 − 小的少。', '再 ÷ 每份差的，得份数。'], pitfall: '两次都少，求总数要减：每份几个 × 份数 − 少的。', figHTML: bars(4, 6, 30, 6, 'duo'), variants: ['tong'] },
        { kind: 'move', name: '有空的，先换成差几个', tip: '2 条船没人坐，每条能坐 6 人，就是少 12 人。', steps: ['几人没分到、空几条船：每份几个 × 几，换成「少」几个。', '还要再添几条船：换成「多」几人。', '换好了，再用前面两招。'], pitfall: '「空 2 条船」不是少 2 人，要乘每条船坐几人。', figHTML: U.rowsSVG([['第 1 条空船', 'dddddd', '少 6 人'], ['第 2 条空船', 'dddddd', '少 6 人']]), variants: ['huan'] },
        { kind: 'pick', rows: [['一次多、一次少', '一多一少，加起来', ['yi']], ['两次都多，或两次都少', '两次都多（都少），减一减', ['tong']], ['有人没分到、空几条船、再添几间', '有空的，先换成差几个', ['huan']]] },
        { kind: 'chant', chant: '一多一少加起来，同多同少减一减；除以每份差几个，有空先要换成差。' }
      ]
    },
    variants: [
      { id: 'yi', setting: 'vYk2Yi', label: '一多一少', idea: '多的分光了还少，两个数加起来，就是两次一共差的。', lessonOk: function (q) { return q.theme === 'fen' }, gen: U.retry(genYi) },
      { id: 'tong', setting: 'vYk2Tong', label: '都多或都少', idea: '两次都多或者都少，减一减，才是两次一共差的。', gen: U.retry(genTong) },
      { id: 'huan', setting: 'vYk2Huan', label: '没分到和空船', idea: '几个人没分到、几条船空着，先乘每份几个，换成少几个。', lessonOk: function (q) { return q.theme === 'kong' }, gen: U.retry(genHuan) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '盈亏问题 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics[ID] = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
