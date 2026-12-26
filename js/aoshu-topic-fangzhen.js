/**
 * 知识点「方阵问题」（二年级上 28，对照学而思秘籍 3 级第 19 讲例 4～6、练 3、6、9、10、12、18；拆题笔记 docs/l2/二上-28-方阵问题.md）。
 * method 三招：两头数求每行每列，再相乘（hang、shizi）；最外一圈，角别多算（wai）；加一行一列，角上多一个（jia）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkFangzhen。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('fangzhen', v, o) }

  /* 画点阵：f(r,c) 返回 0 空 1 圈 2 实心 */
  function dots(h, w, f, g) {
    g = g || 11
    var s = ''
    for (var r = 0; r < h; r++) for (var c = 0; c < w; c++) { var v = f(r, c); if (v) s += '<circle class="d' + v + '" cx="' + (6 + c * g) + '" cy="' + (6 + r * g) + '" r="3.8" fill="' + (v > 1 ? '#000' : '#fff') + '" stroke="#000" stroke-width="1.1"/>' }
    return U.svgBox((w - 1) * g + 12, (h - 1) * g + 12, 'fig-e2', 1.15, s)
  }
  var WHO = ['小明', '小红', '小刚', '小丽', '冬冬']

  function genHang(s) {
    var d = s.difficulty, w = R(d === 'L1' ? 3 : 4, d === 'L1' ? 6 : 9), h = R(d === 'L1' ? 3 : 4, d === 'L1' ? 6 : 9), r = R(1, h), c = R(1, w), n = U.pick(WHO), f = d === 'L1' ? 'shu' : d === 'L2' ? U.pick(['shu', 'you', 'fang']) : U.pick(['you', 'zhuan', 'zhuan', 'fang'])
    if (f === 'fang') { h = w; }
    if (r > h) return null
    var q = r, b = h + 1 - r, l = c, t = w + 1 - c /* 从前、后、左、右数第几 */
    var pic = dots(h, w, function (i, j) { return i === r - 1 && j === c - 1 ? 2 : 1 })
    if (f === 'zhuan') {
      if (h === w && r - 1 === w - c || w === c) return null
      var turn = U.pick(['右', '左']), a = turn === '右' ? w - c : c - 1
      if (a < 1) return null
      return mk('hang', {
        theme: f, stem: '小朋友排成整齐的方阵，都面向老师。' + n + '的前面有 ' + (q - 1) + ' 人，后面有 ' + (b - 1) + ' 人，左边有 ' + (l - 1) + ' 人，右边有 ' + (t - 1) + ' 人。大家一起向' + turn + '转，这时' + n + '的前面有几人？', ans: a, unit: '人', label: '前面有', suffix: '人。', work: '想一想',
        sol: [['想一想', '人没有动，只是脸换了方向。'], ['第 1 步', '向' + turn + '转以后，原来' + turn + '边的人就到了前面。'], ['第 2 步', '原来' + turn + '边有 ' + a + ' 人，现在前面有 ' + a + ' 人。'], ['小窍门', '站起来，自己转一转就知道了。']], key: f + ':' + [q, b, l, t, turn]
      })
    }
    var you = f === 'you', S = you
      ? n + '的前面有 ' + (q - 1) + ' 人，后面有 ' + (b - 1) + ' 人，左边有 ' + (l - 1) + ' 人，右边有 ' + (t - 1) + ' 人'
      : f === 'fang' ? '从前往后数、从左往右数，' + n + '都是第 ' + q + ' 个；从后往前数、从右往左数，都是第 ' + b + ' 个' : '从前往后数，' + n + '是第 ' + q + ' 个，从后往前数是第 ' + b + ' 个；从左往右数是第 ' + l + ' 个，从右往左数是第 ' + t + ' 个'
    if (f === 'fang') pic = dots(h, h, function (i, j) { return i === r - 1 && j === r - 1 ? 2 : 1 })
    return mk('hang', {
      theme: f, stem: '小朋友排成一个整齐的' + (f === 'fang' ? '正方形' : '长方形') + '队伍。' + S + '。这个队伍一共有几人？', ans: w * h, unit: '人', label: '一共有', suffix: '人。',
      sol: [
        ['第 1 步', '前后一列：' + (you ? (q - 1) + ' + ' + (b - 1) + ' + 1 = ' + h + '（人），要加上' + n + '自己' : q + ' + ' + b + ' − 1 = ' + h + '（人），' + n + '数了两次，减去 1') + '。'],
        f === 'fang' ? ['第 2 步', '左右一行也一样，' + h + ' 人。'] : ['第 2 步', '左右一行：' + (you ? (l - 1) + ' + ' + (t - 1) + ' + 1' : l + ' + ' + t + ' − 1') + ' = ' + w + '（人）。'],
        ['第 3 步', '每行 ' + w + ' 人，' + h + ' 行：' + w + ' × ' + h + ' = ' + w * h + '（人）。']
      ], dia: pic, key: f + ':' + [q, b, l, t]
    })
  }

  /* 十字队形 */
  function genShizi(s) {
    var d = s.difficulty, f = d === 'L1' ? 'deng' : U.pick(['deng', 'bu', 'dao', 'liang']), k = R(2, d === 'L1' ? 6 : 9), n = U.pick(WHO), T = 4 * k + 1
    function pic(a, b, l, t) { return dots(a + b + 1, l + t + 1, function (i, j) { return i === a && j === l ? 2 : i === a || j === l ? 1 : 0 }, 10) }
    if (f === 'deng') return mk('shizi', {
      theme: f, stem: '小朋友站成十字队形，' + n + '站在正中间。从前、后、左、右哪边数过来，' + n + '都是第 ' + (k + 1) + ' 个。一共有几人？', ans: T, unit: '人', label: '一共有', suffix: '人。',
      sol: [['第 1 步', '每一边不算' + n + '：' + (k + 1) + ' − 1 = ' + k + '（人）。'], ['第 2 步', '四边：' + k + ' × 4 = ' + k * 4 + '（人）。'], ['第 3 步', '加上中间的' + n + '：' + k * 4 + ' + 1 = ' + T + '（人）。'], ['小心陷阱', '中间的人只能算一次。']], dia: pic(k, k, k, k), key: f + ':' + k + n
    })
    if (f === 'dao') return mk('shizi', {
      theme: f, stem: T + ' 个小朋友站成十字队形，四边的人一样多，' + n + '站在正中间。从左边数过来，' + n + '是第几个？', ans: k + 1, unit: '', label: '是第', suffix: '个。',
      sol: [['第 1 步', '先去掉中间的' + n + '：' + T + ' − 1 = ' + 4 * k + '（人）。'], ['第 2 步', '分到四边：' + 4 * k + ' ÷ 4 = ' + k + '（人）。'], ['第 3 步', '左边有 ' + k + ' 人，' + n + '是第 ' + k + ' + 1 = ' + (k + 1) + ' 个。']], dia: pic(k, k, k, k), key: f + ':' + k + n
    })
    if (f === 'liang') { /* 横着一共 a，竖着一共 b */
      var a = R(5, 19), b = R(5, 19)
      return mk('shizi', {
        theme: f, stem: '一横一竖两排小朋友交叉站，' + n + '站在交叉的地方，两排都有' + U.pron(n) + '。横排有 ' + a + ' 人，竖排有 ' + b + ' 人。一共有几人？', ans: a + b - 1, unit: '人', label: '一共有', suffix: '人。',
        sol: [['第 1 步', '两排加起来：' + a + ' + ' + b + ' = ' + (a + b) + '（人）。'], ['第 2 步', n + '两排都数到了，多算一次：' + (a + b) + ' − 1 = ' + (a + b - 1) + '（人）。']], key: f + ':' + [a, b]
      })
    }
    var v = [R(1, 9), R(1, 9), R(1, 9), R(1, 9)], sm = v[0] + v[1] + v[2] + v[3]
    if (v[0] === v[1] && v[2] === v[3]) return null
    return mk('shizi', {
      theme: f, stem: '小朋友站成十字队形，' + n + '站在交叉的地方。从前往后数' + U.pron(n) + '是第 ' + (v[0] + 1) + ' 个，从后往前数第 ' + (v[1] + 1) + ' 个，从左往右数第 ' + (v[2] + 1) + ' 个，从右往左数第 ' + (v[3] + 1) + ' 个。一共有几人？', ans: sm + 1, unit: '人', label: '一共有', suffix: '人。',
      sol: [['第 1 步', '竖着一排：' + (v[0] + 1) + ' + ' + (v[1] + 1) + ' − 1 = ' + (v[0] + v[1] + 1) + '（人）。'], ['第 2 步', '横着一排：' + (v[2] + 1) + ' + ' + (v[3] + 1) + ' − 1 = ' + (v[2] + v[3] + 1) + '（人）。'], ['第 3 步', n + '两排都有，只算一次：' + (v[0] + v[1] + 1) + ' + ' + (v[2] + v[3] + 1) + ' − 1 = ' + (sm + 1) + '（人）。']], dia: pic.apply(null, v), key: f + ':' + v
    })
  }

  function genWai(s) {
    var d = s.difficulty, n = R(d === 'L1' ? 3 : 4, d === 'L1' ? 8 : 10), f = d === 'L1' ? 'quan' : d === 'L2' ? U.pick(['quan', 'dao', 'chang']) : U.pick(['dao', 'zong', 'li', 'chang']), T = 4 * (n - 1), t = U.pick([['小朋友站', '人', '人'], ['花摆', '盆', '盆'], ['棋子摆', '颗', '颗']]), pic = dots(n, n, function (i, j) { return i === 0 || j === 0 || i === n - 1 || j === n - 1 ? 2 : 1 }, 10)
    var th = t[0], u = t[1]
    if (f === 'chang') {
      var w = R(4, 9), h = R(3, 8); if (w === h) return null
      var P = 2 * (w - 1) + 2 * (h - 1)
      return mk('wai', {
        theme: f, stem: th + '成长方形方阵，每行 ' + w + ' ' + u + '，有 ' + h + ' 行。最外面一圈有几' + u + '？', ans: P, unit: u, label: '有', suffix: u + '。',
        sol: [['想一想', '四个角上的，不能算两次。'], ['第 1 步', '每边少管一个角：长的边 ' + w + ' − 1 = ' + (w - 1) + '，短的边 ' + h + ' − 1 = ' + (h - 1) + '。'], ['第 2 步', '一圈：' + [w - 1, h - 1, w - 1, h - 1].join(' + ') + ' = ' + P + '（' + u + '）。']], dia: dots(h, w, function (i, j) { return i === 0 || j === 0 || i === h - 1 || j === w - 1 ? 2 : 1 }, 10), key: f + ':' + [w, h] + u
      })
    }
    if (f === 'quan') return mk('wai', {
      theme: f, stem: th + '成正方形方阵，每边 ' + n + ' ' + u + '。最外面一圈有几' + u + '？', ans: T, unit: u, label: '有', suffix: u + '。',
      sol: [['想一想', '四个角上的，横着数一次，竖着又数一次，不能算两次。'], ['第 1 步', '每边少管一个角：' + n + ' − 1 = ' + (n - 1) + '（' + u + '）。'], ['第 2 步', '四边：' + (n - 1) + ' × 4 = ' + T + '（' + u + '）。']], dia: pic, key: f + ':' + n + u
    })
    var s1 = ['第 1 步', '最外圈分给四边：' + T + ' ÷ 4 = ' + (n - 1) + '（' + u + '），这样每边少一个角，每边是 ' + (n - 1) + ' + 1 = ' + n + '（' + u + '）。']
    if (f === 'dao') return mk('wai', { theme: f, stem: th + '成正方形方阵，最外面一圈有 ' + T + ' ' + u + '。每边有几' + u + '？', ans: n, unit: u, label: '每边有', suffix: u + '。', sol: [['第 1 步', '分给四边：' + T + ' ÷ 4 = ' + (n - 1) + '（' + u + '）。'], ['第 2 步', '这样分，每边少了一个角，' + (n - 1) + ' + 1 = ' + n + '（' + u + '）。']], dia: pic, key: f + ':' + n + u })
    if (f === 'zong') return mk('wai', { theme: f, stem: th + '成正方形实心方阵，最外面一圈有 ' + T + ' ' + u + '。这个方阵一共有几' + u + '？', ans: n * n, unit: u, label: '一共有', suffix: u + '。', sol: [s1, ['第 2 步', '每行 ' + n + ' ' + u + '，' + n + ' 行：' + n + ' × ' + n + ' = ' + n * n + '（' + u + '）。']], dia: pic, key: f + ':' + n + u })
    if (n < 5) return null
    return mk('wai', { theme: f, stem: th + '成正方形实心方阵，最外面一圈有 ' + T + ' ' + u + '。拿走最外面一圈，还剩几' + u + '？'.replace('拿走', t[2] === '人' ? '去掉' : '拿走'), ans: (n - 2) * (n - 2), unit: u, label: '还剩', suffix: u + '。', sol: [s1, ['第 2 步', '去掉一圈，每边两头各少 1，' + n + ' − 2 = ' + (n - 2) + '（' + u + '）。'], ['第 3 步', (n - 2) + ' × ' + (n - 2) + ' = ' + (n - 2) * (n - 2) + '（' + u + '）。'], ['小心陷阱', '去掉一圈，每边少的是 2，不是 1。']], dia: pic, key: f + ':' + n + u })
  }

  function genJia(s) {
    var d = s.difficulty, n = R(d === 'L1' ? 3 : 4, d === 'L1' ? 8 : 9), f = d === 'L1' ? 'jia' : d === 'L2' ? U.pick(['jia', 'dao', 'jian']) : U.pick(['dao', 'jian', 'que', 'que']), A = 2 * n + 1, t = U.pick([['小朋友站', '人'], ['花摆', '盆'], ['棋子摆', '颗']]), th = t[0], u = t[1], pic = dots(n + 1, n + 1, function (i, j) { return i === n || j === n ? 2 : 1 }, 10)
    if (f === 'jia') return mk('jia', {
      theme: f, stem: th + '成正方形方阵，每行 ' + n + ' ' + u + '，有 ' + n + ' 行。要再加一行、加一列，还是正方形，要增加几' + u + '？', ans: A, unit: u, label: '要增加', suffix: u + '。',
      sol: [['第 1 步', '加一行 ' + n + ' ' + u + '，加一列 ' + n + ' ' + u + '：' + n + ' + ' + n + ' = ' + 2 * n + '（' + u + '）。'], ['第 2 步', '新的角上还空着一个，再加 1：' + 2 * n + ' + 1 = ' + A + '（' + u + '）。'], ['验一验', '原来 ' + n + ' × ' + n + ' = ' + n * n + '，现在 ' + n * n + ' + ' + A + ' = ' + (n + 1) * (n + 1) + '，正好 ' + (n + 1) + ' × ' + (n + 1) + '。']], dia: pic, key: f + ':' + n + u
    })
    if (f === 'jian') return mk('jia', {
      theme: f, stem: th + '成正方形方阵，每行 ' + (n + 1) + ' ' + u + '，有 ' + (n + 1) + ' 行。去掉一行和一列，去掉了几' + u + '？', ans: A, unit: u, label: '去掉了', suffix: u + '。',
      sol: [['第 1 步', '一行 ' + (n + 1) + ' ' + u + '，一列 ' + (n + 1) + ' ' + u + '：' + (n + 1) + ' + ' + (n + 1) + ' = ' + (2 * n + 2) + '（' + u + '）。'], ['第 2 步', '角上那个，行和列都数到了，只能去掉一次：' + (2 * n + 2) + ' − 1 = ' + A + '（' + u + '）。']], dia: pic, key: f + ':' + n + u
    })
    if (f === 'dao') return mk('jia', {
      theme: f, stem: th + '成正方形方阵。如果增加一行和一列，还是正方形，要增加 ' + A + ' ' + u + '。原来的方阵一共有几' + u + '？', ans: n * n, unit: u, label: '一共有', suffix: u + '。',
      sol: [['第 1 步', '先去掉角上那个：' + A + ' − 1 = ' + 2 * n + '（' + u + '）。'], ['第 2 步', '一行和一列一样多：' + 2 * n + ' ÷ 2 = ' + n + '（' + u + '）。'], ['第 3 步', '原来每行 ' + n + ' ' + u + '，' + n + ' 行：' + n + ' × ' + n + ' = ' + n * n + '（' + u + '）。']], dia: pic, key: f + ':' + n + u
    })
    var y = R(1, 2 * n)
    return mk('jia', {
      theme: f, stem: '一些' + th + '成正方形方阵，多出 ' + y + ' ' + u + '。要是每行、每列都增加 1 ' + u + '，又差 ' + (A - y) + ' ' + u + '。一共有几' + u + '？', ans: n * n + y, unit: u, label: '一共有', suffix: u + '。',
      sol: [['第 1 步', '多的和差的合起来，正好是增加的一行一列：' + y + ' + ' + (A - y) + ' = ' + A + '（' + u + '）。'], ['第 2 步', '去掉角上 1 ' + u + '，' + A + ' − 1 = ' + 2 * n + '，' + 2 * n + ' ÷ 2 = ' + n + '，原来每行 ' + n + ' ' + u + '。'], ['第 3 步', n + ' × ' + n + ' = ' + n * n + '，' + n * n + ' + ' + y + ' = ' + (n * n + y) + '（' + u + '）。']], dia: pic, key: f + ':' + [n, y] + u
    })
  }

  var TOPIC = {
    id: 'fangzhen',
    no: '28',
    stage: 'L2A',
    name: '方阵问题',
    lesson: {
      v2: true,
      type: 'method',
      title: '方阵问题 · 方法讲解',
      goal: '会从前后左右数第几，算出整个方阵；会算最外面一圈；会算加一行一列要多几个。',
      think: {
        q: '一个正方形实心方阵，最外面一圈有 20 人，再往里一圈有几人？',
        a: '12 人。20 ÷ 4 + 1 = 6，外圈每边 6 人；里面一圈每边 4 人，(4 − 1) × 4 = 12（人）。每往里一圈少 8 人。'
      },
      sections: [
        {
          kind: 'hook',
          paras: ['做操时，小明从前往后数是第 3 个，从后往前数是第 4 个；从左往右数是第 2 个，从右往左数是第 5 个。', '不用一个一个点名，就能知道这个方阵有多少人！黑点就是小明。'],
          figHTML: dots(6, 6, function (i, j) { return i === 2 && j === 1 ? 2 : 1 })
        },
        {
          kind: 'move',
          name: '先求一行一列，再相乘',
          tip: '横着一排、竖着一排，自己只算一次。',
          steps: ['竖着看：从前第几 + 从后第几 − 1 = 一列几人。', '横着看：从左第几 + 从右第几 − 1 = 一行几人。', '每行人数 × 行数。十字队形不用乘，两排加起来减去中间那个。'],
          pitfall: '说「前面有几人」时，没算自己，要加 1；说「第几个」时，自己数了两次，要减 1。',
          variants: ['hang', 'shizi']
        },
        {
          kind: 'move',
          name: '最外一圈，每边减 1',
          tip: '四个角的人，只能算在一条边里。',
          steps: ['每边人数 − 1，再 × 4。', '倒过来求每边：一圈 ÷ 4，再加 1。', '去掉一圈，每边少 2。'],
          pitfall: '每边 5 人，一圈不是 20 人，是 16 人。',
          figHTML: dots(5, 5, function (i, j) { return i === 0 || j === 0 || i === 4 || j === 4 ? 2 : 1 }),
          variants: ['wai']
        },
        {
          kind: 'move',
          name: '加一行一列，角上再加 1',
          tip: '加好一行、加好一列，角上还缺一个。',
          steps: ['要增加的 = 一行 + 一列 + 1。', '倒过来：先减 1，再平分成 2 份，就是原来每行几人。', '多几个、又差几个：合起来就是增加的那一行一列。'],
          pitfall: '去掉一行一列时，角上那个数了两次，要减 1。',
          figHTML: dots(5, 5, function (i, j) { return i === 4 || j === 4 ? 2 : 1 }),
          variants: ['jia']
        },
        {
          kind: 'pick',
          rows: [
            ['前后左右数第几，问一共几人', '先求一行一列，再相乘', ['hang', 'shizi']],
            ['问最外面一圈', '最外一圈，每边减 1', ['wai']],
            ['增加一行一列', '加一行一列，角上再加 1', ['jia']]
          ]
        },
        { kind: 'chant', chant: '前后相加减去一，左右相加减去一，行数列数乘一乘；外圈每边先减一，加行加列角补一。' }
      ]
    },
    variants: [
      { id: 'hang', setting: 'vFzHang', label: '方阵有几人', idea: '前后两个第几加起来减 1 是一列，左右两个第几加起来减 1 是一行，再相乘。', lessonOk: function (q) { return q.theme !== 'zhuan' }, gen: U.retry(genHang) },
      { id: 'shizi', setting: 'vFzShizi', label: '十字队形', idea: '中间那个人横排、竖排都有他，两排加起来以后要减去 1，只算一次。', gen: U.retry(genShizi) },
      { id: 'wai', setting: 'vFzWai', label: '最外一圈', idea: '四个角不能算两次，每边先减 1 再乘 4；倒过来先除以 4 再加 1 求每边。', gen: U.retry(genWai) },
      { id: 'jia', setting: 'vFzJia', label: '加一行一列', idea: '增加的是一行、一列，还有角上的 1 个；倒过来先减 1 再平分成两份。', gen: U.retry(genJia) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '方阵问题练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.fangzhen = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
