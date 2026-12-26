/**
 * 知识点「平均数（进阶）」（三年级上 17，对照学而思大白本三年级第 4 讲；拆题笔记 docs/l3/三上-17-平均数（进阶）.md）。
 * method 三招：两组人，多出来的正好补给少的（bu）；两两平均，全加起来看每个数算了几次（liang）；去掉一个，看总数少了多少（qu）。
 * 普通课讲过的总数 ÷ 份数、加一个数不再讲。独立自检 tools/check-aoshu-gen.js 的 checkPingjunjj。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var ID = 'pingjunjj'
  function mk(v, th, o) { o.theme = th; o.key = th + ':' + o.key; return U.makeQ(ID, v, o) }
  function add(a) { return a.reduce(function (x, y) { return x + y }, 0) }

  /* 两块长条：宽是人数，高是平均；虚线是总平均。up 高出几、dn 低几 */
  function kuai(l1, l2, m, w, up, dn, mid) {
    var W1 = 40 + 60 * m / (m + w), W2 = 140 - W1, u = 8 + 14 * up / (up + dn), d = 30 - u, y0 = 26, s = ''
    s += '<rect x="2" y="' + (y0 - u) + '" width="' + W1 + '" height="' + (u + 40) + '" fill="#fff" stroke="#000" stroke-width="1.2"/><rect x="2" y="' + (y0 - u) + '" width="' + W1 + '" height="' + u + '" fill="#ddd" stroke="#000" stroke-width="1"/>'
    s += '<rect x="' + (2 + W1) + '" y="' + (y0 + d) + '" width="' + W2 + '" height="' + (40 - d) + '" fill="#fff" stroke="#000" stroke-width="1.2"/><rect x="' + (2 + W1) + '" y="' + y0 + '" width="' + W2 + '" height="' + d + '" fill="none" stroke="#000" stroke-width="1" stroke-dasharray="3 2"/>'
    s += '<line x1="0" y1="' + y0 + '" x2="150" y2="' + y0 + '" stroke="#000" stroke-width="1.6" stroke-dasharray="4 2.5"/><text x="153" y="' + (y0 + 4) + '" font-size="11">' + mid + '</text>'
    s += '<text x="' + (2 + W1 / 2) + '" y="' + (y0 - u / 2 + 4) + '" font-size="10" text-anchor="middle">高 ' + up + '</text><text x="' + (2 + W1 + W2 / 2) + '" y="' + (y0 + d / 2 + 4) + '" font-size="10" text-anchor="middle">低 ' + dn + '</text>'
    s += '<text x="' + (2 + W1 / 2) + '" y="80" font-size="11" text-anchor="middle">' + l1 + '</text><text x="' + (2 + W1 + W2 / 2) + '" y="80" font-size="11" text-anchor="middle">' + l2 + '</text>'
    return U.svgBox(153 + 11 * mid.length, 84, 'fig-e2', 1.2, s)
  }
  function genBu(s) {
    var L = s.difficulty, t
    for (t = 0; t < 300; t++) {
      var hi = L === 'L1' ? 9 : 5, up = R(1, hi), dn = R(1, hi), m = R(L === 'L1' ? 20 : 10, 50), w = m * up / dn, z = R(70, 90)
      if (up === dn || w % 1 || w < (L === 'L1' ? 20 : 8) || w > 60 || w === m) continue
      var th = L === 'L1' ? U.pick(['fen', 'ren']) : L === 'L2' ? U.pick(['ren2', 'nan']) : U.pick(['gong', 'gao']), x = z + up, y = z - dn, flip = U.rand() < 0.5, key = [m, w, up, dn, z, flip].join()
      var a = '甲班', b = '乙班', tot = m * up, s1 = ['高出来的', a + '比总平均每人高 ' + x + ' − ' + z + ' = ' + up + '（分），' + m + ' 人一共高 ' + up + ' × ' + m + ' = ' + tot + '（分）。']
      var pic = kuai(a + ' ' + m + ' 人', b + (th === 'ren' ? '？人' : ' ' + w + ' 人'), m, w, up, dn, '总平均')
      if (th === 'fen') return mk('bu', th, { stem: '甲班 ' + m + ' 人，平均分是 ' + x + ' 分；乙班 ' + w + ' 人。两个班合起来的平均分是 ' + z + ' 分，乙班的平均分是多少？', ans: y, label: '乙班平均', suffix: '分。', sol: [s1, ['正好补给少的', '乙班 ' + w + ' 人每人补 ' + tot + ' ÷ ' + w + ' = ' + dn + '（分），补完是 ' + z + ' 分。'], ['算一算', z + ' − ' + dn + ' = ' + y + '（分）。']], dia: kuai(a + ' ' + m + ' 人', b + ' ' + w + ' 人', m, w, up, dn, '总平均'), key: key })
      if (th === 'ren') return mk('bu', th, { stem: '甲班 ' + m + ' 人，平均分是 ' + x + ' 分；乙班的平均分是 ' + y + ' 分。两个班合起来的平均分是 ' + z + ' 分，乙班有多少人？', ans: w, label: '乙班有', suffix: '人。', sol: [s1, ['每人少几分', '乙班每人少 ' + z + ' − ' + y + ' = ' + dn + '（分）。'], ['正好补给少的', tot + ' ÷ ' + dn + ' = ' + w + '（人）。']], dia: pic, key: key })
      /* 二、三档：高几厘米、低几厘米 */
      var g = flip ? '女生' : '男生', h = flip ? '男生' : '女生'
      if (th === 'ren2') return mk('bu', th, { stem: '体检量身高，' + g + '的平均身高比全班平均高 ' + up + ' 厘米，' + h + '的平均身高比全班平均矮 ' + dn + ' 厘米。' + g + '有 ' + m + ' 人，' + h + '有多少人？', ans: w, label: h + '有', suffix: '人。', sol: [['高出来的', g + '一共高 ' + up + ' × ' + m + ' = ' + tot + '（厘米）。'], ['正好补给少的', h + '每人少 ' + dn + ' 厘米：' + tot + ' ÷ ' + dn + ' = ' + w + '（人）。']], dia: kuai(g + ' ' + m + ' 人', h + '？人', m, w, up, dn, '全班平均'), key: key })
      if (th === 'nan') return mk('bu', th, { stem: g + ' ' + m + ' 人，平均身高比' + h + '高 ' + (up + dn) + ' 厘米；' + h + ' ' + w + ' 人。全班的平均身高比' + h + '高多少厘米？', ans: dn, label: '高', suffix: '厘米。', sol: [['先都当成一样', '先把' + g + '当成和' + h + '一样高，' + g + '每人多 ' + (up + dn) + ' 厘米，一共多 ' + (up + dn) + ' × ' + m + ' = ' + (up + dn) * m + '（厘米）。'], ['分给全班', '全班 ' + m + ' + ' + w + ' = ' + (m + w) + '（人），每人分到 ' + (up + dn) * m + ' ÷ ' + (m + w) + ' = ' + dn + '（厘米）。']], dia: kuai(g + ' ' + m + ' 人', h + ' ' + w + ' 人', m, w, up, dn, '全班平均').replace(/<text[^>]*>[高低] \d+<\/text>/g, ''), key: key })
      function gc(p, q) { return q ? gc(q, p % q) : p }
      var k = gc(up, dn), pm = dn / k, pw = up / k, one = m / pm
      if (th === 'gong') return mk('bu', th, { stem: '全班一共 ' + (m + w) + ' 人，' + g + '的平均身高比全班平均高 ' + up + ' 厘米，' + h + '的平均身高比全班平均矮 ' + dn + ' 厘米。' + g + '有多少人？', ans: m, label: g + '有', suffix: '人。', sol: [['正好补平', up + ' × ' + g + '人数 = ' + dn + ' × ' + h + '人数。'], ['找最小的一组', g + ' ' + pm + ' 人、' + h + ' ' + pw + ' 人时正好：' + up + ' × ' + pm + ' = ' + dn + ' × ' + pw + '。'], ['看有几组', '一组 ' + pm + ' + ' + pw + ' = ' + (pm + pw) + '（人），' + (m + w) + ' ÷ ' + (pm + pw) + ' = ' + one + '（组），' + g + ' ' + pm + ' × ' + one + ' = ' + m + '（人）。']], dia: kuai(g + '？人', h + '？人', m, w, up, dn, '全班平均'), key: key })
      /* gao：总平均、两组人数、两组的差，求其中一组的平均 */
      z = R(125, 145)
      return mk('bu', th, { stem: '全班平均身高 ' + z + ' 厘米。' + g + ' ' + m + ' 人，' + h + ' ' + w + ' 人，' + g + '的平均身高比' + h + '高 ' + (up + dn) + ' 厘米。' + g + '的平均身高是多少厘米？', ans: z + up, label: g + '平均', suffix: '厘米。', sol: [['先都当成一样', '先都当成和' + h + '一样高，' + g + '一共多 ' + (up + dn) + ' × ' + m + ' = ' + (up + dn) * m + '（厘米）。'], ['分给全班', (up + dn) * m + ' ÷ ' + (m + w) + ' = ' + dn + '（厘米），全班平均比' + h + '高 ' + dn + ' 厘米。'], ['算一算', h + '平均 ' + z + ' − ' + dn + ' = ' + (z - dn) + '（厘米），' + g + '平均 ' + (z - dn) + ' + ' + (up + dn) + ' = ' + (z + up) + '（厘米）。']], dia: kuai(g + ' ' + m + ' 人', h + ' ' + w + ' 人', m, w, up, dn, '平均 ' + z).replace(/<text[^>]*>[高低] \d+<\/text>/g, ''), key: key })
    }
    return null
  }

  var NM = ['甲', '乙', '丙', '丁']
  function genLiang(s) {
    var L = s.difficulty, n = L === 'L1' ? 3 : 4, a = [], i, j, ps = []
    var th = L === 'L1' ? 'san' : L === 'L2' ? 'liu' : 'qu3', b0 = R(10, 60)
    while (a.length < n) { var x = b0 + R(0, 24); if (a.indexOf(x) < 0) a.push(x) }
    var T = add(a)
    if (th === 'san') {
      var A = [[0, 1], [1, 2], [0, 2]].map(function (p) { return (a[p[0]] + a[p[1]]) / 2 }); if (A.some(function (z) { return z % 1 })) return null
      var k = R(0, 2), op = [1, 2, 0][k], Q = add(A)
      return mk('liang', th, { stem: '甲、乙的平均数是 ' + A[0] + '，乙、丙的平均数是 ' + A[1] + '，甲、丙的平均数是 ' + A[2] + '。' + NM[k] + '是多少？', ans: a[k], label: NM[k] + '是', sol: [['全加起来', '每两个的和：' + A.map(function (z) { return z + ' × 2 = ' + 2 * z }).join('，') + '，加起来是 ' + 2 * T + '。'], ['每个数算了几次', '甲、乙、丙各算了 2 次，三个数的和是 ' + 2 * T + ' ÷ 2 = ' + T + '。'], ['减去另外两个', T + ' − ' + A[op] * 2 + ' = ' + a[k] + '。']], key: a.join() + k })
    }
    if (th === 'liu') { /* 四个数两两平均，六个平均数，问四个数的和 */
      for (i = 0; i < 4; i++) for (j = i + 1; j < 4; j++) ps.push((a[i] + a[j]) / 2)
      if (ps.some(function (z) { return z % 1 })) return null
      ps.sort(function (p, q) { return p - q }); var S6 = add(ps)
      return mk('liang', th, { stem: '有四个数，每次取两个求平均数，取遍所有取法，得到六个平均数：' + ps.join('、') + '。这四个数的和是多少？', ans: T, label: '这四个数的和是', sol: [['全加起来', ps.join(' + ') + ' = ' + S6 + '。'], ['看成两两的和', '平均数乘 2 才是两个数的和：' + S6 + ' × 2 = ' + 2 * S6 + '。'], ['每个数算了几次', '每个数和另外三个各配一次，算了 3 次：' + 2 * S6 + ' ÷ 3 = ' + T + '。']], key: ps.join() })
    }
    /* 四个数，每次去掉一个，求其余三个的平均 */
    var B = a.map(function (z) { return (T - z) / 3 }); if (B.some(function (z) { return z % 1 })) return null
    var big = U.rand() < 0.5, C = B.slice().sort(function (p, q) { return p - q }), S4 = add(B), m = big ? C[0] : C[3], ans = T - 3 * m
    return mk('liang', th, { stem: '有四个数，每次去掉一个，求剩下三个的平均数，得到四个平均数：' + B.join('、') + '。这四个数里最' + (big ? '大' : '小') + '的是多少？', ans: ans, label: '最' + (big ? '大' : '小') + '的是', sol: [['全加起来', B.join(' + ') + ' = ' + S4 + '。平均数乘 3 才是三个数的和：' + S4 + ' × 3 = ' + S4 * 3 + '。'], ['每个数算了几次', '每个数算了 3 次，四个数的和是 ' + S4 * 3 + ' ÷ 3 = ' + T + '。'], ['找最' + (big ? '大' : '小') + '的', '去掉最' + (big ? '大' : '小') + '的，剩下的平均数最' + (big ? '小' : '大') + '，是 ' + m + '：' + T + ' − ' + m + ' × 3 = ' + ans + '。']], key: B.join() + big })
  }

  function genQu(s) {
    var L = s.difficulty, n = R(4, 10), a, b, d, th = L === 'L1' ? U.pick(['cha', 'yiren']) : L === 'L2' ? U.pick(['cha', 'jiren', 'zuida']) : U.pick(['pingwei', 'erren', 'zuida'])
    if (th === 'cha') {
      a = R(20, 90); d = R(2, 9); b = a + d
      return mk('qu', th, { stem: n + ' 个数，去掉最大的，剩下的平均数是 ' + a + '；去掉最小的，剩下的平均数是 ' + b + '。最大的数比最小的数大多少？', ans: d * (n - 1), label: '大', sol: [['两次的总数', '两次都剩 ' + (n - 1) + ' 个数：' + b + ' × ' + (n - 1) + ' = ' + b * (n - 1) + '，' + a + ' × ' + (n - 1) + ' = ' + a * (n - 1) + '。'], ['一减就是差', '中间的数一样，一次有最大的、一次有最小的，差就是它们的差：' + b * (n - 1) + ' − ' + a * (n - 1) + ' = ' + d * (n - 1) + '。']], key: [n, a, b].join() })
    }
    if (th === 'zuida') {
      a = R(20, 90); d = R(1, 6); b = a + d; var x = b * n - a * (n - 1)
      return mk('qu', th, { stem: n + ' 个数的平均数是 ' + b + '，去掉最大的一个，剩下的平均数是 ' + a + '。最大的数是多少？', ans: x, label: '最大的数是', sol: [['两次的总数', n + ' 个数：' + b + ' × ' + n + ' = ' + b * n + '；剩下 ' + (n - 1) + ' 个：' + a + ' × ' + (n - 1) + ' = ' + a * (n - 1) + '。'], ['一减就是它', b * n + ' − ' + a * (n - 1) + ' = ' + x + '。']], key: [n, a, b].join() })
    }
    if (th === 'yiren' || th === 'jiren') { /* 老师走了，平均年龄降了 */
      a = R(8, 12); d = th === 'yiren' ? R(1, 2) : R(1, 3); b = a + d; var k = R(5, 30), o = b + d * k
      if (o < 24 || o > 60) return null
      if (th === 'yiren') return mk('qu', th, { stem: '一位老师和 ' + k + ' 名同学的平均年龄是 ' + b + ' 岁，' + k + ' 名同学的平均年龄是 ' + a + ' 岁。老师多少岁？', ans: o, label: '老师', suffix: '岁。', sol: [['两次的总数', '一共 ' + (k + 1) + ' 人：' + b + ' × ' + (k + 1) + ' = ' + b * (k + 1) + '；同学：' + a + ' × ' + k + ' = ' + a * k + '。'], ['一减就是他', b * (k + 1) + ' − ' + a * k + ' = ' + o + '（岁）。']], key: [k, a, b].join() })
      return mk('qu', th, { stem: '一位 ' + o + ' 岁的老师和几名同学在一起，平均年龄是 ' + b + ' 岁。老师走了以后，平均年龄变成 ' + a + ' 岁。有多少名同学？', ans: k, label: '有', suffix: '名同学。', sol: [['老师多几岁', '老师比平均多 ' + o + ' − ' + b + ' = ' + (o - b) + '（岁），都分给了同学。'], ['每人分到几岁', b + ' − ' + a + ' = ' + d + '（岁）。'], ['看有几人', (o - b) + ' ÷ ' + d + ' = ' + k + '（名）。']], key: [o, a, b].join() })
    }
    if (th === 'pingwei') { /* 评委打分 */
      n = R(5, 9); var M = R(80, 92), mn = M - R(2, 14), mx = M + R(2, 8), T = M * (n - 2)
      if (mx > 100 || (T + mn) % (n - 1) || (T + mx) % (n - 1)) return null
      var p = (T + mn) / (n - 1), q = (T + mx) / (n - 1), big = U.rand() < 0.5
      return mk('qu', th, { stem: n + ' 位评委打分。去掉一个最高分和一个最低分，平均 ' + M + ' 分；只去掉一个最' + (big ? '低' : '高') + '分，平均 ' + (big ? q : p) + ' 分。最' + (big ? '高' : '低') + '分是多少？', ans: big ? mx : mn, label: '最' + (big ? '高' : '低') + '分是', suffix: '分。', sol: [['两次的总分', '都去掉，剩 ' + (n - 2) + ' 个：' + M + ' × ' + (n - 2) + ' = ' + T + '；只去掉一个，剩 ' + (n - 1) + ' 个：' + (big ? q : p) + ' × ' + (n - 1) + ' = ' + (big ? T + mx : T + mn) + '。'], ['一减就是它', '第二次多的就是最' + (big ? '高' : '低') + '分：' + (big ? T + mx : T + mn) + ' − ' + T + ' = ' + (big ? mx : mn) + '（分）。']], key: [n, M, big ? q : p, big].join() })
    }
    /* erren：走了一个大人又走了一个，两次平均依次变 */
    a = R(60, 90); d = R(1, 5); n = R(4, 9)
    var c = a - d, x1 = R(1, 4), y1 = a * n, A1 = a - x1, first = y1 - A1 * (n - 1), sec = A1 * (n - 1) - (A1 - d) * (n - 2)
    if (first > 200 || first === sec || c < 1) return null
    return mk('qu', th, { stem: n + ' 名同学平均每人收集 ' + a + ' 张邮票。小华离开后，剩下的平均每人 ' + A1 + ' 张；小亮再离开，剩下的平均每人 ' + (A1 - d) + ' 张。小华和小亮一共有多少张？', ans: first + sec, label: '一共有', suffix: '张。', sol: [['开始的总数', a + ' × ' + n + ' = ' + y1 + '（张）。'], ['最后的总数', '走了两人，剩 ' + (n - 2) + ' 人：' + (A1 - d) + ' × ' + (n - 2) + ' = ' + (A1 - d) * (n - 2) + '（张）。'], ['一减就是他们', y1 + ' − ' + (A1 - d) * (n - 2) + ' = ' + (first + sec) + '（张）。中间那个平均数 ' + A1 + ' 用不上。']], key: [n, a, A1, d].join() })
  }

  var TOPIC = {
    id: ID,
    no: '17',
    stage: 'L3A',
    name: '平均数（进阶）',
    lesson: {
      v2: true,
      type: 'method',
      title: '平均数进阶 · 方法讲解',
      goal: '两组合在一起，会用多的补少的；给了好几个平均数，会全加起来看每个算了几次；去掉一个，会用两次总数相减。',
      think: { q: '10 个小朋友围成一圈，每人把自己左右两人的岁数求平均数，得到 10 个平均数，全加起来是 80。这 10 个人的岁数加起来是多少？', a: '80 岁。每个人都被左边和右边的人各算了一半，合起来正好算了 1 次，所以岁数的和也是 80。' },
      sections: [
        { kind: 'hook', paras: ['「平均数」和「平均数：变一变」学过怎么求总数、怎么看变化。这一课来三种更绕的。', '甲班平均 85 分，乙班平均 76 分，合起来是不是 80 分多一点？不一定，要看哪个班人多。'], figHTML: kuai('甲班', '乙班', 50, 40, 4, 5, '总平均') },
        { kind: 'move', name: '两组人，多出来的正好补给少的', tip: '总平均线上面多的，和下面少的，一样多。', steps: ['每人高几分 × 人数，算出一共多了多少。', '少的那一组，正好收下这么多。', '除以人数，得每人补几分；除以每人几分，得人数。'], pitfall: '两个班人数不一样，总平均不在正中间，靠近人多的那个班。', figHTML: kuai('5 人', '4 人', 5, 4, 4, 5, '总平均'), variants: ['bu'] },
        { kind: 'move', name: '全加起来，看每个数算了几次', tip: '给了好几个平均数，一个一个解太慢，先全部加起来。', steps: ['平均数乘份数，变成几个数的和。', '全加起来，数一数每个数出现了几次。', '除以次数，就是所有数的和。'], pitfall: '平均数要先变成和再加，两个数的平均数乘 2，三个数的乘 3。', figHTML: U.rowsSVG([['甲乙', 'xxo', ''], ['乙丙', 'oxx', ''], ['甲丙', 'xox', ''], ['', '', '每人 2 次']]), variants: ['liang'] },
        { kind: 'move', name: '去掉一个，两次总数一减', tip: '去掉前后的总数一减，差的就是去掉的那个。', steps: ['先数清：去掉以后还剩几个。', '两次的平均数各乘自己的个数，求出总数。', '一减，就是去掉的那个（或者最大和最小的差）。'], pitfall: '去掉一个以后，个数少了 1，乘的时候别还用原来的个数。', figHTML: U.rowsSVG([['全部', 'oooox', ''], ['去掉 1 个', 'oooo', '差的就是它']]), variants: ['qu'] },
        { kind: 'pick', rows: [['两个班、男生女生合起来平均', '两组人，多出来的正好补给少的', ['bu']], ['甲乙平均、乙丙平均、甲丙平均', '全加起来，看每个数算了几次', ['liang']], ['去掉最大、去掉最低分、走了一个人', '去掉一个，两次总数一减', ['qu']]] },
        { kind: 'chant', chant: '两组合起多补少，好几个平均全加好；去掉一个别着急，两次总数减一减。' }
      ]
    },
    variants: [
      { id: 'bu', setting: 'vPjjBu', label: '多的补少的', idea: '高出总平均的那一组，一共多了多少，正好补给低的那一组。', gen: U.retry(genBu) },
      { id: 'liang', setting: 'vPjjLiang', label: '好几个平均', idea: '把每个平均数变回和，全部加起来，再看每个数被算了几次。', gen: U.retry(genLiang) },
      { id: 'qu', setting: 'vPjjQu', label: '去掉一个', idea: '去掉前的总数、去掉后的总数各算一遍，相减就是去掉的那个。', gen: U.retry(genQu) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '平均数进阶 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics[ID] = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
