/**
 * 知识点「合理安排：排队和过河」（二年级上 30，对照学而思秘籍 3 级第 15 讲例 4～6、练 3、4、6、8、10、12、13、17；拆题笔记 docs/l2/二上-30-排队和过河.md）。
 * method 两招：快的先来（shui）；快的来回送，两个慢的一起过（qiao、chuan）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkTongchou2（排队全排列；过河一步一步搜最短）。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var MS = ['小明', '小红', '小刚', '小丽', '冬冬']
  function mk(v, o) { return U.makeQ('tongchou2', v, o) }
  function asc(a) { return a.slice().sort(function (x, y) { return x - y }) }
  function sum(a) { return a.reduce(function (x, y) { return x + y }, 0) }
  function pickT(n, lo, hi) { var o = [], x; while (o.length < n) { x = R(lo, hi); if (o.indexOf(x) < 0) o.push(x) } return o }

  function genShui(s) {
    var d = s.difficulty, n = d === 'L1' ? 3 : d === 'L2' ? 4 : U.pick([4, 5]), T = U.shuffled(pickT(n, 1, d === 'L1' ? 6 : 9)), a = asc(T), f = d === 'L1' ? 'he' : d === 'L2' ? U.pick(['he', 'he', 'deng']) : U.pick(['he', 'deng', 'liang', 'cha'])
    var c = U.pick([['在一个水龙头前接水', '接水', '接水'], ['找一位理发师理发', '理发', '理发'], ['在一台打印机前打印', '打印', '打印'], ['在一个窗口前办事', '办事', '办事']]), who = MS.slice(0, n), m = c[0].indexOf('理发') >= 0 ? 3 : 1
    if (m > 1) { T = T.map(function (x) { return x + 4 }); a = asc(T) }
    var st = n + ' 个人' + c[0] + '，' + who.map(function (w, i) { return w + '要 ' + T[i] + ' 分' }).join('，') + '。'
    var ends = [], x = 0; a.forEach(function (t) { x += t; ends.push(x) })
    var names = a.map(function (t) { return who[T.indexOf(t)] })
    var line = names.map(function (w, i) { return w + (i ? ' ' + a.slice(0, i + 1).join(' + ') + ' = ' + ends[i] : ' ' + ends[0]) }).join('；') + '（分）。'
    if (f === 'liang') { /* 两个水龙头，4 个人 */
      if (n !== 4) return null
      var A = [a[0], a[2]], B = [a[1], a[3]], v = a[0] * 2 + a[2] + a[1] * 2 + a[3]
      return mk('shui', {
        theme: f, stem: st.replace('一个水龙头', '两个水龙头').replace('一位理发师', '两位理发师').replace('一台打印机', '两台打印机').replace('一个窗口', '两个窗口') + '每人等的时间从开始算到自己做完。合理安排，4 个人等的时间加起来最少是几分？', ans: v, unit: '分', label: '最少', suffix: '分。',
        sol: [['想一想', '两边一起开始，还是快的先来：最快的两个排第一，慢的两个排第二。'], ['一边', A.join('、') + '：' + a[0] + ' + ' + (a[0] + a[2]) + ' = ' + (2 * a[0] + a[2]) + '（分）。'], ['另一边', B.join('、') + '：' + a[1] + ' + ' + (a[1] + a[3]) + ' = ' + (2 * a[1] + a[3]) + '（分）。'], ['加起来', (2 * a[0] + a[2]) + ' + ' + (2 * a[1] + a[3]) + ' = ' + v + '（分）。']], key: f + ':' + T + c[1]
      })
    }
    if (f === 'cha') { /* 最好和最差差几 */
      if (n > 4) return null
      var b = a.slice().reverse(), e2 = [], y = 0; b.forEach(function (t) { y += t; e2.push(y) })
      return mk('shui', {
        theme: f, stem: st + '每人等的时间从开始算到自己做完，再把大家等的时间加起来。快的先来，比慢的先来一共少等几分？', ans: sum(e2) - sum(ends), unit: '分', label: '少等', suffix: '分。',
        sol: [['快的先来', a.join('、') + '：' + ends.join(' + ') + ' = ' + sum(ends) + '（分）。'], ['慢的先来', b.join('、') + '：' + e2.join(' + ') + ' = ' + sum(e2) + '（分）。'], ['第 3 步', sum(e2) + ' − ' + sum(ends) + ' = ' + (sum(e2) - sum(ends)) + '（分）。']], key: f + ':' + T + c[1]
      })
    }
    if (f === 'deng') { /* 不算自己做的时间 */
      var w = sum(ends) - sum(a)
      return mk('shui', {
        theme: f, stem: st + '只算排队等的时间，自己' + c[2] + '的时间不算。合理安排，' + n + ' 个人排队等的时间加起来最少是几分？', ans: w, unit: '分', label: '最少', suffix: '分。',
        sol: [['排一排', '快的先来：' + a.join('、') + '。'], ['每人等几分', names.map(function (q, i) { return q + ' ' + (i ? (i > 1 ? a.slice(0, i).join(' + ') + ' = ' : '') + ends[i - 1] : 0) }).join('；') + '（分）。'], ['加起来', ends.slice(0, -1).join(' + ') + ' = ' + w + '（分）。'], ['小心陷阱', '第一个人不用等，是 0。']], key: f + ':' + T + c[1]
      })
    }
    return mk('shui', {
      theme: f, stem: st + '每人等的时间从开始算到自己做完。合理安排先后，' + n + ' 个人等的时间加起来最少是几分？', ans: sum(ends), unit: '分', label: '最少', suffix: '分。',
      sol: [['想一想', '前面一个人用的时间，后面每个人都要跟着等。所以快的排前面。'], ['排一排', a.join('、') + ' 分，从快到慢。'], ['每人等几分', line], ['加起来', ends.join(' + ') + ' = ' + sum(ends) + '（分）。']], dia: stairs(a), key: f + ':' + T + c[1]
    })
  }
  function stairs(a) { /* 每人一行：等 + 自己 */
    var T = sum(a), g = 150 / T, s = '', x = 0
    a.forEach(function (t, i) { var y = 3 + i * 14; if (x) s += '<path d="M4 ' + (y + 6) + 'H' + (4 + x * g).toFixed(1) + '" stroke="#000" stroke-width="1" stroke-dasharray="3 2"/>'; s += '<rect x="' + (4 + x * g).toFixed(1) + '" y="' + y + '" width="' + (t * g).toFixed(1) + '" height="11" fill="#ddd" stroke="#000" stroke-width="1"/><text x="' + (4 + (x + t / 2) * g).toFixed(1) + '" y="' + (y + 9) + '" font-size="9" text-anchor="middle">' + t + '</text>'; x += t })
    return U.svgBox(160, a.length * 14 + 6, 'fig-e2', 1.15, s)
  }

  /* 过桥：每次最多 2 人，要有人把灯（船）送回来 */
  function genQiao(s) {
    var d = s.difficulty, n = d === 'L1' ? 3 : 4, t = asc(pickT(n, 1, d === 'L1' ? 8 : 10)), T = U.shuffled(t), a = t[0], b = t[1], c = t[2], e = t[3]
    var cx = U.pick(['deng', 'chuan', 'niu']), nm = cx === 'niu' ? ['黑牛', '白牛', '黄牛', '花牛'] : MS
    var S = {
      deng: n + ' 个人晚上过一座小桥，只有 1 支手电筒。桥上一次最多走 2 人，过桥必须拿着手电筒，两人一起走要按慢的算时间。',
      chuan: n + ' 个人要划船过河，只有 1 条小船，每次最多坐 2 人。两人一起划，要按慢的算时间，还要有人把船划回来。',
      niu: '牧童要把 ' + n + ' 头牛赶过河。他每次骑一头、赶一头，两头一起过按慢的算时间，回来时再骑一头。'
    }[cx], who = T.map(function (x, i) { return nm[i] + '要 ' + x + ' 分' }).join('，')
    var N = function (x) { return nm[T.indexOf(x)] }, ans, sol
    if (n === 3) {
      ans = a + b + c
      sol = [['想一想', '每次都要有一个回来，让最快的' + N(a) + '来回送，回来的时间最少。'], ['第 1 次', N(a) + '和' + N(b) + '过去 ' + b + ' 分，' + N(a) + '回来 ' + a + ' 分。'], ['第 2 次', N(a) + '和' + N(c) + '过去 ' + c + ' 分。'], ['算一算', b + ' + ' + a + ' + ' + c + ' = ' + ans + '（分）。']]
    } else {
      var p = a + 3 * b + e, q = 2 * a + b + c + e
      if (p === q || d === 'L2' && p > q) return null
      ans = Math.min(p, q)
      sol = p < q ? [
        ['想一想', '两个慢的' + N(c) + '、' + N(e) + '分开走，两次都慢；让他们一起走，只慢一次。'.replace('他们', cx === 'niu' ? '它们' : '他们')],
        ['先过两个快的', N(a) + '和' + N(b) + '过去 ' + b + ' 分，' + N(a) + '回来 ' + a + ' 分。'],
        ['再过两个慢的', N(c) + '和' + N(e) + '一起过去 ' + e + ' 分，' + N(b) + '回来 ' + b + ' 分。'],
        ['最后', N(a) + '和' + N(b) + '再过去 ' + b + ' 分。'],
        ['算一算', [b, a, e, b, b].join(' + ') + ' = ' + ans + '（分）。']
      ] : [
        ['比一比', '两个慢的一起走，要 ' + [b, a, e, b, b].join(' + ') + ' = ' + p + '（分）。' + N(b) + '也不快，来回跑划不来。'],
        ['换个办法', '最快的' + N(a) + '每次都陪着：过去 ' + b + '，回来 ' + a + '，过去 ' + c + '，回来 ' + a + '，过去 ' + e + '。'],
        ['算一算', [b, a, c, a, e].join(' + ') + ' = ' + ans + '（分），更少。'], ['小心陷阱', '两种办法都算一算，挑少的。']
      ]
    }
    return mk('qiao', { theme: n === 3 ? 'san' : ans === a + 3 * b + e ? 'si' : 'si2', stem: S + who + '。全部过去，最少要几分？', ans: ans, unit: '分', label: '最少', suffix: '分。', sol: sol, key: cx + ':' + T })
  }

  /* 船要有人划回来：n 人，每船坐 k 人 */
  function genChuan(s) {
    var d = s.difficulty, k = R(3, d === 'L1' ? 5 : 8), t = R(2, d === 'L1' ? 5 : 9), n = (k - 1) * t + 1, f = d === 'L1' ? 'qu' : U.pick(['qu', 'dao', 'fen', 'bu'])
    if (n < k + 2) return null
    var st = n + ' 个人要过河，只有 1 条小船，每次最多坐 ' + k + ' 人，每次都要有 1 人把船划回来。', S1 = ['想一想', '船过去 ' + k + ' 人，要回来 1 人，每次真正过去的只有 ' + k + ' − 1 = ' + (k - 1) + '（人）。'], S2 = ['最后一次', '不用再回来，所以先留 1 人不算：' + n + ' − 1 = ' + (n - 1) + '，' + (n - 1) + ' ÷ ' + (k - 1) + ' = ' + t + '（次）。']
    if (f === 'dao') return mk('chuan', { theme: f, stem: '一些人要过河，只有 1 条小船，每次最多坐 ' + k + ' 人，每次都要有 1 人把船划回来。船去对岸 ' + t + ' 次，最多能过去几人？', ans: n, unit: '人', label: '最多', suffix: '人。', sol: [S1, ['第 2 步', t + ' 次过去 ' + (k - 1) + ' × ' + t + ' = ' + (k - 1) * t + '（人）。'], ['第 3 步', '最后一次不用回来，多算 1 人：' + (n - 1) + ' + 1 = ' + n + '（人）。']], key: f + ':' + [k, t] })
    if (f === 'fen') { var g = R(2, 5); return mk('chuan', { theme: f, stem: st + '过一次河（去或者回）要 ' + g + ' 分。全部过去，最少要几分？', ans: (2 * t - 1) * g, unit: '分', label: '最少', suffix: '分。', sol: [S1, S2, ['来回几次', '去 ' + t + ' 次，回 ' + (t - 1) + ' 次，一共 ' + (2 * t - 1) + ' 次。'], ['算一算', (2 * t - 1) + ' 个 ' + g + ' 分是 ' + (2 * t - 1) * g + '（分）。']], key: f + ':' + [k, t, g] }) }
    if (f === 'bu') return mk('chuan', { theme: f, stem: n + ' 个人要过河，只有 1 条小船，每次最多坐 ' + k + ' 人，每次都要有 1 人把船划回来。船去了 ' + (t - 1) + ' 次、又划回来以后，这边还剩几人？', ans: k, unit: '人', label: '还剩', suffix: '人。', sol: [S1, ['第 2 步', (t - 1) + ' 次过去 ' + (k - 1) + ' × ' + (t - 1) + ' = ' + (k - 1) * (t - 1) + '（人）。'], ['第 3 步', n + ' − ' + (k - 1) * (t - 1) + ' = ' + k + '（人），正好再坐一船。']], key: f + ':' + [k, t] })
    return mk('chuan', { theme: f, stem: st + '全部过去，船至少要去对岸几次？', ans: t, unit: '次', label: '至少', suffix: '次。', sol: [S1, S2, ['验一验', (k - 1) + ' × ' + (t - 1) + ' + ' + k + ' = ' + n + '，前 ' + (t - 1) + ' 次每次过去 ' + (k - 1) + ' 人，最后一次 ' + k + ' 人。']], key: f + ':' + [k, t] })
  }

  var TOPIC = {
    id: 'tongchou2',
    no: '30',
    stage: 'L2A',
    name: '合理安排：排队和过河',
    lesson: {
      v2: true,
      type: 'method',
      title: '排队和过河 · 方法讲解',
      goal: '知道快的排前面，大家等的时间最少；会安排过河：快的来回送，两个慢的一起过。',
      think: {
        q: '甲、乙、丙、丁过桥分别要 1、2、5、10 分，一次最多过 2 人，只有 1 支手电筒。最少几分能全部过去？',
        a: '17 分。甲乙过去 2，甲回来 1，丙丁一起过去 10，乙回来 2，甲乙再过去 2：2 + 1 + 10 + 2 + 2 = 17。'
      },
      sections: [
        {
          kind: 'hook',
          paras: ['小明接水要 5 分，小红只要 1 分。小明先接，小红要等到第 6 分；小红先接，她 1 分就走了，小明第 6 分也接好了。', '谁先谁后，水都是 6 分接完，可是两个人等的时间加起来，差得可多了！']
        },
        {
          kind: 'move',
          name: '快的先来',
          tip: '前面的人用几分，后面的人都要跟着等几分。',
          steps: ['从快到慢排好。', '每个人等的时间 = 前面所有人的时间 + 自己的时间。', '把每个人等的时间加起来。'],
          pitfall: '看清楚：等的时间算不算自己那几分？第一个人也要算。',
          figHTML: stairs([1, 2, 4]),
          variants: ['shui']
        },
        {
          kind: 'move',
          name: '快的来回送，慢的一起过',
          tip: '回来的那一趟是白走的，要让快的走。',
          steps: ['三个人：最快的陪着，一个一个送。', '四个人：先过两个快的，回来一个快的。', '两个慢的一起过，另一个快的回来，两个快的再过。'],
          pitfall: '第二快的也不快时，还是最快的一直陪着更省，两种都算一算。',
          variants: ['qiao']
        },
        {
          kind: 'move',
          name: '每船少算一个人',
          tip: '去 5 个回 1 个，其实只过去了 4 个。',
          steps: ['每次真正过去的 = 坐的人数 − 1。', '最后一次不用回来，先把 1 个人放一边。', '剩下的人数 ÷ 每次真正过去的人数。'],
          pitfall: '直接用总人数去除，会忘了有人要划船回来。',
          variants: ['chuan']
        },
        {
          kind: 'pick',
          rows: [
            ['几个人排队，问等的时间加起来', '快的先来', ['shui']],
            ['快慢不一样，一次过 2 个', '快的来回送，慢的一起过', ['qiao']],
            ['很多人坐船，问去几次', '每船少算一个人', ['chuan']]
          ]
        },
        { kind: 'chant', chant: '排队快的站前面，大家少等好几分；过河快的来回跑，慢的两个凑一道；船要有人划回来，每船少算人一个。' }
      ]
    },
    variants: [
      { id: 'shui', setting: 'vTc2Shui', label: '排队接水', idea: '快的先来，每人等的时间是前面所有人的时间加上自己的，再全部加起来。', gen: U.retry(genShui) },
      { id: 'qiao', setting: 'vTc2Qiao', label: '快慢过河', idea: '回来的让最快的走；四个里有两个很慢，就让两个慢的一起过，只慢一次。', gen: U.retry(genQiao) },
      { id: 'chuan', setting: 'vTc2Chuan', label: '坐船去几次', idea: '每次要回来 1 人，真正过去的少 1 人；最后一次不回来，先从总人数里减 1 再除。', gen: U.retry(genChuan) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '排队和过河练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.tongchou2 = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
