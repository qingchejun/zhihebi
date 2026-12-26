/**
 * 知识点「平均数」（三年级上 15，对照学而思 5 级第 7 讲例 1～5、思维课程第 26 讲；拆题笔记 docs/l3/三上-15-平均数.md）。
 * method 三招：总数 ÷ 份数，份数别数漏（zong）；都很接近就找一个基准数（ji）；知道平均数，倒回去求总数（que 缺一个、lian 连着的数）。
 * tools.tiao 画「一条一条的长条 + 平均线」，后两课也用。独立自检 tools/check-aoshu-gen.js 的 checkPingjun。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var ID = 'pingjun'
  function add(ns) { return ns.reduce(function (a, b) { return a + b }, 0) }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R(0, i), t = a[i]; a[i] = a[j]; a[j] = t } return a }

  /* 长条图：rows [[左边的字, 多长, 条里的字]]，avg 画一条虚线；差得小的数从 base 开始画 */
  function tiao(rows, avg, base, cls) {
    base = base || 0
    function tw(t) { return String(t).replace(/[\x00-\x7f]{2}/g, '一').length * 11 }
    var top = Math.max.apply(null, rows.map(function (r) { return r[1] - base })), lw = Math.max.apply(null, rows.map(function (r) { return tw(r[0]) })) + 5, W = 150, s = '', H = rows.length * 19
    rows.forEach(function (r, i) {
      var y = i * 19 + 2, w = Math.round((r[1] - base) * W / top * 10) / 10, t = r[2] == null ? r[1] : r[2]
      s += '<text x="0" y="' + (y + 12) + '" font-size="11">' + r[0] + '</text><rect x="' + lw + '" y="' + y + '" width="' + w + '" height="15" fill="#fff" stroke="#000" stroke-width="1.1"/>'
      s += '<text x="' + (lw + 5) + '" y="' + (y + 12) + '" font-size="11">' + t + '</text>'
    })
    var x = lw + (avg - base) * W / top
    s += '<line x1="' + x + '" y1="0" x2="' + x + '" y2="' + (H + 1) + '" stroke="#000" stroke-width="1.6" stroke-dasharray="4 2.5"/><text x="' + x + '" y="' + (H + 15) + '" font-size="11" text-anchor="middle">平均 ' + avg + '</text>'
    return U.svgBox(lw + W + 26, H + 18, cls || 'fig-e2', 1.25, s)
  }
  function mk(v, th, o) { o.theme = th; o.key = th + ':' + o.key; return U.makeQ(ID, v, o) }

  /* 几个数，平均正好是 avg */
  function around(n, avg, sp) {
    for (var t = 0; t < 200; t++) {
      var a = []; while (a.length < n - 1) a.push(avg + R(-sp, sp))
      var z = avg * n - add(a)
      if (Math.abs(z - avg) > sp || z < 1) continue
      a.push(z); if (a.every(function (x) { return x > 0 }) && a.some(function (x) { return x !== avg })) return shuffle(a)
    }
    return null
  }
  var CT = [['跳绳', '下', 40, 120], ['踢毽子', '个', 15, 50], ['拍皮球', '下', 30, 90], ['投篮', '个', 8, 25]]
  function genZong(s) {
    var L = s.difficulty, n, avg, a, th
    if (L === 'L1') {
      var c = U.pick(CT); n = R(3, 5); avg = R(8, 40); a = around(n, avg, Math.min(7, avg - 2)); if (!a) return null
      return mk('zong', 'shu', { stem: '小明' + c[0] + '，' + n + ' 次分别是 ' + a.join('、') + ' ' + c[1] + '。平均每次多少' + c[1] + '？', ans: avg, label: '平均每次', suffix: c[1] + '。', sol: [['先求总数', a.join(' + ') + ' = ' + n * avg + '（' + c[1] + '）。'], ['再除以份数', '一共 ' + n + ' 次：' + n * avg + ' ÷ ' + n + ' = ' + avg + '（' + c[1] + '）。']], dia: tiao(a.map(function (x, i) { return ['第' + '一二三四五'[i] + '次', x] }), avg), key: a.join() })
    }
    th = U.pick(L === 'L2' ? ['gong', 'tang'] : ['tang3', 'zu', 'gong2'])
    if (th === 'gong' || th === 'gong2') { /* 有两个人（三个人）只说了一共 */
      var k = th === 'gong' ? 2 : 3, m = th === 'gong' ? 2 : R(2, 3); n = k + m; avg = R(20, 60); a = around(n, avg, 9); if (!a) return null
      var nm = ['甲', '乙', '丙', '丁', '戊', '己'].slice(0, n), h = a.slice(0, m), g = add(a.slice(m))
      if (g % k === 0 && g / k === avg) return null
      return mk('zong', 'gong', { stem: h.map(function (x, i) { return nm[i] + '叠了 ' + x + ' 只纸鹤' }).join('，') + '，' + nm.slice(m).join('、') + '三两'.slice(k === 3 ? 0 : 1, k === 3 ? 1 : 2) + '人一共叠了 ' + g + ' 只。他们平均每人叠多少只？', ans: avg, label: '平均每人叠', suffix: '只。', sol: [['先求总数', h.concat(g).join(' + ') + ' = ' + n * avg + '（只）。'], ['小心陷阱', g + ' 只是 ' + k + ' 个人的，所以一共 ' + m + ' + ' + k + ' = ' + n + '（人），不是 ' + (m + 1) + ' 人。'], ['再除以份数', n * avg + ' ÷ ' + n + ' = ' + avg + '（只）。']], key: h.concat(g, k).join() })
    }
    if (th === 'zu') { /* 两组人 */
      var p = R(3, 12), q = R(3, 12), x = R(20, 60), y = R(20, 60), T = p * x + q * y
      if (p === q || x === y || T % (p + q)) return null
      return mk('zong', th, { stem: '第一组 ' + p + ' 人，平均每人种 ' + x + ' 棵菜苗；第二组 ' + q + ' 人，平均每人种 ' + y + ' 棵。两组合起来，平均每人种多少棵？', ans: T / (p + q), label: '平均每人种', suffix: '棵。', sol: [['先求总数', '第一组 ' + x + ' × ' + p + ' = ' + p * x + '（棵），第二组 ' + y + ' × ' + q + ' = ' + q * y + '（棵），一共 ' + T + ' 棵。'], ['小心陷阱', '两组人数不一样，不能把 ' + x + ' 和 ' + y + ' 加起来除以 2。'], ['再除以份数', '一共 ' + p + ' + ' + q + ' = ' + (p + q) + '（人），' + T + ' ÷ ' + (p + q) + ' = ' + T / (p + q) + '（棵）。']], key: [p, x, q, y].join() })
    }
    /* 混合糖：每千克多少元 */
    var kk = th === 'tang' ? 2 : 3, w = [], pr = [], i, sw = ['奶糖', '水果糖', '酥糖']
    for (i = 0; i < kk; i++) { w.push(R(2, 6)); pr.push(R(8, 30)) }
    var W = add(w), M = add(w.map(function (z, j) { return z * pr[j] }))
    if (M % W || pr[0] === pr[1] || pr[1] === pr[2] || pr[0] === pr[2] || w[0] === w[1]) return null
    return mk('zong', 'tang', { stem: '把' + w.map(function (z, j) { return ' ' + z + ' 千克' + sw[j] + '（每千克 ' + pr[j] + ' 元）' }).join('、') + '混在一起，混合糖每千克多少元？', ans: M / W, label: '每千克', suffix: '元。', sol: [['先求总数', '一共的钱：' + w.map(function (z, j) { return pr[j] + ' × ' + z }).join(' + ') + ' = ' + M + '（元）。'], ['数份数', '一共 ' + w.join(' + ') + ' = ' + W + '（千克）。'], ['再除以份数', M + ' ÷ ' + W + ' = ' + M / W + '（元）。']], key: w.concat(pr).join() })
  }

  function genJi(s) {
    var L = s.difficulty, n = L === 'L1' ? R(4, 5) : L === 'L2' ? R(6, 8) : R(8, 10), base = L === 'L3' ? U.pick([R(3, 9) * 100, R(12, 29) * 10]) : R(3, 19) * 10, off = L === 'L1' ? R(0, 1) : R(-2, 3), avg = base + off
    var a = []; for (var t = 0; t < 200; t++) { a = []; while (a.length < n) a.push(base + R(-9, 9)); if (add(a) === n * avg && a.filter(function (x) { return x === base }).length < 2) break; a = null }
    if (!a) return null
    var d = a.map(function (x) { return x - base }), up = add(d.filter(function (x) { return x > 0 })), dn = -add(d.filter(function (x) { return x < 0 }))
    if (!up || !dn) return null
    var c = L === 'L3' ? U.pick([['养鸡场 ' + n + ' 天收的鸡蛋分别是 ', '个', '平均每天收多少', '平均每天收'], ['图书馆 ' + n + ' 天借出的书分别是 ', '本', '平均每天借出多少', '平均每天借出']]) : U.pick([['有 ' + n + ' 袋大米，重量分别是 ', '千克', '平均每袋多少', '平均每袋'], [n + ' 名同学跳绳，分别跳了 ', '下', '平均每人跳多少', '平均每人跳'], ['图书角 ' + n + ' 天借出的书分别是 ', '本', '平均每天借出多少', '平均每天借出'], [n + ' 棵向日葵的高度分别是 ', '厘米', '平均每棵高多少', '平均每棵高']])
    function pm(l, f) { return l.filter(f).map(Math.abs).join(' + ') }
    var df = up - dn, sz = Math.abs(df)
    return mk('ji', 'ji', { stem: c[0] + a.join('、') + ' ' + c[1] + '。' + c[2] + c[1] + '？', ans: avg, label: c[3], suffix: c[1] + '。', sol: [['找基准数', '都在 ' + base + ' 左右，就把每个数都当成 ' + base + '。'], ['多的加起来', pm(d, function (x) { return x > 0 }) + ' = ' + up + '。'], ['少的加起来', pm(d, function (x) { return x < 0 }) + ' = ' + dn + '。'], ['分给每一份', df === 0 ? '多的和少的一样多，正好补平，平均就是 ' + base + '。' : up > dn ? '多了 ' + up + ' − ' + dn + ' = ' + sz + '，分给 ' + n + ' 份，每份多 ' + sz + ' ÷ ' + n + ' = ' + off + '，' + base + ' + ' + off + ' = ' + avg + '。' : '少了 ' + dn + ' − ' + up + ' = ' + sz + '，每份要少 ' + sz + ' ÷ ' + n + ' = ' + (-off) + '，' + base + ' − ' + (-off) + ' = ' + avg + '。']], key: a.join() })
  }

  function genQue(s) {
    var L = s.difficulty, n = L === 'L1' ? R(3, 4) : R(4, 6), avg = L === 'L1' ? R(10, 40) : R(70, 97), a = around(n, avg, L === 'L1' ? 8 : 100 - avg > 9 ? 9 : 100 - avg), x, k
    if (!a) return null
    if (L === 'L1') {
      x = a.pop()
      return mk('que', 'yi', { stem: n + ' 个数的平均数是 ' + avg + '，其中 ' + (n - 1) + ' 个数是 ' + a.join('、') + '，另一个数是多少？', ans: x, label: '另一个数是', sol: [['倒回去求总数', avg + ' × ' + n + ' = ' + avg * n + '。'], ['减去知道的', avg * n + ' − ' + a.join(' − ') + ' = ' + x + '。']], key: avg + ':' + a.join() })
    }
    if (L === 'L2') {
      x = a.pop()
      return mk('que', 'kao', { stem: '小红考了 ' + n + ' 次数学，平均分是 ' + avg + ' 分，前 ' + (n - 1) + ' 次分别是 ' + a.join('、') + ' 分。最后一次考了多少分？', ans: x, label: '最后一次考了', suffix: '分。', sol: [['倒回去求总数', avg + ' × ' + n + ' = ' + avg * n + '（分）。'], ['减去知道的', '前 ' + (n - 1) + ' 次一共 ' + a.join(' + ') + ' = ' + add(a) + '，' + avg * n + ' − ' + add(a) + ' = ' + x + '（分）。']], key: avg + ':' + a.join() })
    }
    /* L3：前几个的平均、后几个的平均、全部的平均，问其中一段 */
    k = R(3, 8); var m = R(3, 8), p = R(20, 90), q = p + R(-12, 12), T = k * p + m * q
    if (k === m || p === q || T % (k + m)) return null
    var A = T / (k + m)
    return mk('que', 'duan', { stem: '小华看一本书，' + (k + m) + ' 天看完，平均每天看 ' + A + ' 页。前 ' + k + ' 天平均每天看 ' + p + ' 页，后 ' + m + ' 天平均每天看多少页？', ans: q, label: '后 ' + m + ' 天平均每天看', suffix: '页。', sol: [['倒回去求总数', '一共 ' + A + ' × ' + (k + m) + ' = ' + T + '（页）。'], ['减去知道的', '前 ' + k + ' 天看 ' + p + ' × ' + k + ' = ' + p * k + '（页），后面还有 ' + T + ' − ' + p * k + ' = ' + m * q + '（页）。'], ['再除以份数', m * q + ' ÷ ' + m + ' = ' + q + '（页）。']], key: [k, m, p, q].join() })
  }

  function genLian(s) {
    var L = s.difficulty, step = L === 'L1' ? 1 : L === 'L2' ? U.pick([1, 2]) : 2, n = L === 'L1' ? U.pick([3, 5]) : L === 'L2' ? U.pick([5, 7, 9]) : U.pick([4, 6, 8]), first = R(3, L === 'L1' ? 40 : 60)
    if (L === 'L3' && U.rand() < 0.4) step = 1
    var a = []; for (var i = 0; i < n; i++) a.push(first + i * step)
    var T = add(a), kind = step === 1 ? '自然数' : first % 2 ? '单数' : '双数', big = U.rand() < 0.5, x = big ? a[n - 1] : a[0], h = Math.floor(n / 2)
    if (T > 900) return null
    var stem = n + ' 个连着的' + kind + '加起来是 ' + T + '，其中最' + (big ? '大' : '小') + '的一个是多少？', w = big ? ' + ' : ' − '
    if (n % 2) return mk('lian', 'dan', { stem: stem, ans: x, label: '最' + (big ? '大' : '小') + '的是', sol: [['找中间', '连着的数，正中间那个就是平均数：' + T + ' ÷ ' + n + ' = ' + T / n + '。'], ['往' + (big ? '后' : '前') + '数', '中间往' + (big ? '后' : '前') + '还有 ' + h + ' 个，每次差 ' + step + '：' + T / n + w + h * step + ' = ' + x + '。'], ['验一验', a.join(' + ') + ' = ' + T + '。']], key: a.join() + big })
    var pr = T / h, lo = a[h - 1], hi = a[h]
    return mk('lian', 'shuang', { stem: stem, ans: x, label: '最' + (big ? '大' : '小') + '的是', sol: [['一头一尾配对', '最小的加最大的、第二小的加第二大的……每对都一样多，一共 ' + n + ' ÷ 2 = ' + h + '（对），每对 ' + T + ' ÷ ' + h + ' = ' + pr + '。'], ['找正中间两个', '它们相差 ' + step + '，加起来是 ' + pr + '，就是 ' + lo + ' 和 ' + hi + '。'], ['往' + (big ? '后' : '前') + '数', '从 ' + (big ? hi : lo) + ' 往' + (big ? '后' : '前') + '还有 ' + (h - 1) + ' 个，每次差 ' + step + '：' + (big ? hi : lo) + w + (h - 1) * step + ' = ' + x + '。'], ['验一验', a.join(' + ') + ' = ' + T + '。']], key: a.join() + big })
  }

  var TOPIC = {
    id: ID,
    no: '15',
    stage: 'L3A',
    name: '平均数',
    tools: { tiao: tiao, around: around, add: add },
    lesson: {
      v2: true,
      type: 'method',
      title: '平均数 · 方法讲解',
      goal: '知道平均数就是匀一匀、大家一样多；会用总数除以份数；数很接近时会找基准数；会从平均数倒回去求总数。',
      think: { q: '小河平均水深 1 米，小明身高 1 米 40 厘米，他下河一定安全吗？', a: '不一定。平均 1 米，是把深的地方和浅的地方匀在一起，中间可能有 2 米深，千万别下水。' },
      sections: [
        { kind: 'hook', paras: ['三次跳绳跳了 6、9、12 下。把多的拿给少的，匀成一样多，每次都是 9 下。', '9 就是这三个数的平均数。它不一定真的跳出来过，只说明「匀一匀是多少」。'], figHTML: tiao([['第一次', 6], ['第二次', 9], ['第三次', 12]], 9) },
        { kind: 'move', name: '总数 ÷ 份数，份数别数漏', tip: '匀一匀，就是先合在一起，再平平地分。', steps: ['把所有的加起来，求出总数。', '数清楚一共几份。', '总数 ÷ 份数 = 平均数。'], pitfall: '「丙、丁两人一共 52」，这是两个人的，要算 2 份。', figHTML: tiao([['甲', 27], ['乙', 29], ['丙', 24], ['丁', 28]], 27, 10), variants: ['zong'] },
        { kind: 'move', name: '都很接近，找一个基准数', tip: '都在 90 左右，就先都当成 90，只算多几个、少几个。', steps: ['挑一个整十整百、离大家都近的数。', '多的加起来，少的加起来，相减。', '剩下的再分给每一份，补到基准数上。'], pitfall: '最后分的时候，和基准数一样的那几份也要算进份数。', figHTML: tiao([['91', 91, '多 1'], ['88', 88, '少 2'], ['94', 94, '多 4'], ['87', 87, '少 3']], 90, 78), variants: ['ji'] },
        { kind: 'move', name: '知道平均数，倒回去求总数', tip: '平均数 × 份数 = 总数。', steps: ['用乘法把总数求出来。', '减去知道的，剩下的就是要找的。', '连着的几个数，正中间那个就是平均数。'], pitfall: '连着的数有双数个时，正中间没有数，要一头一尾配对来算。', figHTML: tiao([['', 8], ['', 9], ['', 10], ['', 11], ['', 12]], 10), variants: ['que', 'lian'] },
        { kind: 'pick', rows: [['问平均每人、每次、每天多少', '总数 ÷ 份数，份数别数漏', ['zong']], ['一长串数，都差不多大', '都很接近，找一个基准数', ['ji']], ['平均数告诉了，缺一个数', '知道平均数，倒回去求总数', ['que']], ['几个连着的数，知道和', '知道平均数，倒回去求总数', ['lian']]] },
        { kind: 'chant', chant: '求平均，先求总，份数数清再来分；数很接近找基准，平均乘份回总数。' }
      ]
    },
    variants: [
      { id: 'zong', setting: 'vPjZong', label: '求平均数', idea: '先把所有的合在一起，再数清一共几份，总数除以份数。', lessonOk: function (q) { return ['shu', 'gong', 'tang'].indexOf(q.theme) >= 0 }, gen: U.retry(genZong) },
      { id: 'ji', setting: 'vPjJi', label: '基准数', idea: '一长串数都差不多大，先都当成一个整十数，只算多了几、少了几。', gen: U.retry(genJi) },
      { id: 'que', setting: 'vPjQue', label: '缺一个数', idea: '平均数乘份数倒回总数，减去知道的那些，剩下的就是它。', gen: U.retry(genQue) },
      { id: 'lian', setting: 'vPjLian', label: '连着的数', idea: '连着的数匀一匀，正好是最中间的那个，从中间往两头数。', gen: U.retry(genLian) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '平均数 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics[ID] = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
