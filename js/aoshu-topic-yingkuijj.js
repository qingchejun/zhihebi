/**
 * 知识点「盈亏问题（进阶）」（三年级上 23，对照学而思大白本第 5 讲 7、8、14、15、17～19，5 级第 17 讲例 5、6、练 17；拆题笔记 docs/l3/三上-23-盈亏问题（进阶）.md）。
 * method 四招：有几人不一样，先补成一样（bu）；几人一组不同，换成同样多的人（zu）；两样成倍数，配着分（bei）；绳子折几股量井（jing）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkYingkuijj。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var ID = 'yingkuijj'
  function mk(v, th, o) { o.theme = th; o.key = th + ':' + o.key; return U.makeQ(ID, v, o) }
  function w(x, u) { return x === 0 ? '正好' : (x > 0 ? '多 ' : '少 ') + Math.abs(x) + ' ' + u }
  /* 两次一多一少加，同多同少减；返回 [文字, 差] */
  function cha(x, y, u) {
    var a = Math.abs(x), b = Math.abs(y), d = Math.abs(x - y)
    if (!x || !y) return ['一次正好，一次' + w(x || y, u) + '，一共差 ' + d + ' ' + u + '。', d]
    if (x * y < 0) return ['一多一少，加起来：' + a + ' + ' + b + ' = ' + d + '（' + u + '）。', d]
    return ['两次都' + (x > 0 ? '多' : '少') + '，减一减：' + Math.max(a, b) + ' − ' + Math.min(a, b) + ' = ' + d + '（' + u + '）。', d]
  }

  var BU = [['同学们去种树。', '种', '棵', '树'], ['同学们搬一堆砖。', '搬', '块', '砖'], ['老师把一些卡片分给同学们。', '分', '张', '卡片'], ['老师把一些练习本发给同学们。', '发', '本', '练习本']]
  function genBu(s) {
    var L = s.difficulty, C = U.pick(BU), n = L === 'L1' ? R(5, 12) : L === 'L2' ? R(8, 20) : R(12, 36), r = R(2, L === 'L1' ? 5 : 8), q = r + R(1, L === 'L1' ? 2 : 4), k = R(2, L === 'L1' ? 3 : 5), up = L === 'L3' && R(0, 1), p = up ? q + R(1, 4) : q - R(1, Math.min(4, q - 1)), z = L === 'L1' ? 0 : R(0, 9), T = k * p + (n - k) * q + z, x = T - n * r, i = L === 'L1' ? 0 : R(0, 1), u = C[2]
    if (p === r && L === 'L1' || !x || x < 0 && L !== 'L3' || k * 2 > n) return null
    var c = Math.abs(q - p) * k, e = up ? z + c : z - c, H = cha(x, e, u), d = q - r
    if (!e) return null
    return mk('bu', up ? 'da' : 'xiao', { stem: C[0] + '每人' + C[1] + ' ' + r + ' ' + u + '，' + w(x, u) + '；如果有 ' + k + ' 人各' + C[1] + ' ' + p + ' ' + u + '，其余的人各' + C[1] + ' ' + q + ' ' + u + '，就' + (z ? '多 ' + z + ' ' + u : '正好') + '。' + (i ? '一共有多少' + u + C[3] + '？' : '有多少名同学？'), ans: i ? T : n, label: i ? '一共有' : '有', suffix: i ? u + C[3] + '。' : '名同学。', sol: [['先补成一样', up ? '这 ' + k + ' 人也' + C[1] + ' ' + q + ' ' + u + '，每人少 ' + p + ' − ' + q + ' = ' + (p - q) + '，就又多出 ' + (p - q) + ' × ' + k + ' = ' + c + '（' + u + '）' + (z ? '，一共多 ' + z + ' + ' + c + ' = ' + e + '（' + u + '）' : '') + '。' : '这 ' + k + ' 人也' + C[1] + ' ' + q + ' ' + u + '，每人添 ' + q + ' − ' + p + ' = ' + (q - p) + '，要 ' + (q - p) + ' × ' + k + ' = ' + c + '（' + u + '）' + (z ? '；原来多 ' + z + ' ' + u + '，' + (e > 0 ? '用掉后还' : '不够，') + w(e, u) : '，就少 ' + c + ' ' + u) + '。'], ['两次差多少', H[0]], ['算一算', '每人差 ' + q + ' − ' + r + ' = ' + d + '（' + u + '），' + H[1] + ' ÷ ' + d + ' = ' + n + '（名）。']].concat(i ? [['求总数', r + ' × ' + n + (x > 0 ? ' + ' : ' − ') + Math.abs(x) + ' = ' + T + '（' + u + '）。']] : []), key: [C[3], r, x, k, p, q, z, i].join() })
  }

  var ZU = [['老师发彩纸。', '张', '彩纸'], ['老师发积木。', '块', '积木'], ['阿姨分草莓。', '颗', '草莓']]
  function genZu(s) {
    var L = s.difficulty, C = U.pick(ZU), u = C[1], G = U.pick(L === 'L1' ? [[2, 3, 6]] : L === 'L2' ? [[2, 3, 6], [3, 4, 12], [2, 5, 10]] : [[3, 4, 12], [2, 5, 10], [3, 5, 15], [4, 6, 12]]), l = G[2], m = R(2, L === 'L1' ? 5 : 8), n = l * m, c1 = R(1, 9), c2 = R(1, 9), A = c1 * l / G[0], B = c2 * l / G[1], i = L === 'L1' ? 0 : R(0, 1)
    if (!(c1 % G[0]) || !(c2 % G[1]) || A >= B || n > 90) return null
    var D = (B - A) * m, x = L === 'L1' || U.rand() < 0.6 ? R(1, D - 1) : D + R(1, 20), y = x - D, T = A * m + x, H
    if (D < 3 || !x || !y || B - A > 12) return null
    H = cha(x, y, u)
    return mk('zu', 'zu', { stem: C[0] + '每 ' + G[0] + ' 人一组，每组 ' + c1 + ' ' + u + '，' + w(x, u) + '；每 ' + G[1] + ' 人一组，每组 ' + c2 + ' ' + u + '，' + w(y, u) + '。两次都正好分完组。' + (i ? '一共有多少' + u + C[2] + '？' : '有多少人？'), ans: i ? T : n, label: i ? '一共有' : '有', suffix: i ? u + C[2] + '。' : '人。', sol: [['换成同样多的人', l + ' 既是 ' + G[0] + ' 的倍数，又是 ' + G[1] + ' 的倍数，都看 ' + l + ' 人：第一次 ' + c1 + ' × ' + l / G[0] + ' = ' + A + '（' + u + '），第二次 ' + c2 + ' × ' + l / G[1] + ' = ' + B + '（' + u + '），每 ' + l + ' 人差 ' + B + ' − ' + A + ' = ' + (B - A) + '（' + u + '）。'], ['两次差多少', H[0]], ['算一算', H[1] + ' ÷ ' + (B - A) + ' = ' + m + '，有 ' + m + ' 个 ' + l + ' 人：' + l + ' × ' + m + ' = ' + n + '（人）。']].concat(i ? [['求总数', A + ' × ' + m + ' + ' + x + ' = ' + T + '（' + u + '）。']] : []), key: [C[2], G, c1, c2, m, x, i].join() })
  }

  var BEI = [['篮子里有苹果和橘子', '苹果', '橘子', '个', '橘子'], ['老师买来钢笔和铅笔', '钢笔', '铅笔', '支', '铅笔'], ['盒子里有巧克力和奶糖', '巧克力', '奶糖', '颗', '奶糖']]
  function genBei(s) {
    var L = s.difficulty, C = U.pick(BEI), u = C[3], m = R(2, L === 'L1' ? 3 : 5), p = R(1, L === 'L1' ? 2 : 4), n = L === 'L1' ? R(4, 9) : R(6, 20), x = L === 'L1' ? R(0, 3) : R(1, 9), e = L === 'L3' ? R(1, 6) : 0, q = m * p + R(-4, L === 'L1' ? -1 : 3), D = m * p - q, i = L === 'L1' ? 0 : R(0, 1)
    if (q < 1 || !D) return null
    var A = n * p + x, B = m * A + e, y = B - n * q, y0 = m * x + e, H
    if (!y || y < 0 && L !== 'L3') return null
    H = cha(y0, y, u)
    return mk('bei', e ? 'duo' : 'bei', { stem: C[0] + '，' + C[2] + '的' + u + '数' + (e ? '比' + C[1] + '的 ' + m + ' 倍多 ' + e + ' ' + u : '是' + C[1] + '的 ' + m + ' 倍') + '。每个小朋友分 ' + p + ' ' + u + C[1] + '、' + q + ' ' + u + C[2] + '，' + C[1] + (x ? '多 ' + x + ' ' + u : '正好分完') + '，' + C[2] + w(y, u) + '。' + (i ? C[1] + '有多少' + u + '？' : '有多少个小朋友？'), ans: i ? A : n, label: i ? C[1] + '有' : '有', suffix: i ? u + '。' : '个小朋友。', sol: [['配着倍数分', '每人 ' + p + ' ' + u + C[1] + '，就配 ' + p + ' × ' + m + ' = ' + p * m + '（' + u + '）' + C[2] + '。这样分，' + C[2] + (y0 ? '会多 ' + (e ? (x ? x + ' × ' + m + ' + ' + e + ' = ' + y0 : y0) : x + ' × ' + m + ' = ' + y0) + '（' + u + '）' : '也正好分完') + '。'], ['两次差多少', '题目里' + C[2] + w(y, u) + '。' + H[0]], ['算一算', '每人差 ' + Math.max(p * m, q) + ' − ' + Math.min(p * m, q) + ' = ' + Math.abs(D) + '（' + u + '），' + H[1] + ' ÷ ' + Math.abs(D) + ' = ' + n + '（个）。']].concat(i ? [['求' + C[1], p + ' × ' + n + (x ? ' + ' + x : '') + ' = ' + A + '（' + u + '）。']] : []), key: [C[1], m, e, p, q, n, x, i].join() })
  }

  /* 两口井，绳子折 a 股、b 股；x、y 正的是露在井外，负的是还差 */
  function jingSVG(a, x, b, y, cls) {
    function one(ox, k, v) {
      var t = '', top = v > 0 ? 14 : 48, j
      t += '<path d="M' + ox + ' 32h20v66h52v-66h20" fill="none" stroke="#111" stroke-width="2"/>'
      for (j = 0; j < k; j++) t += '<line x1="' + (ox + 46 + (j - (k - 1) / 2) * 8) + '" x2="' + (ox + 46 + (j - (k - 1) / 2) * 8) + '" y1="' + top + '" y2="96" stroke="#111" stroke-width="1.6"/>'
      return t + '<text x="' + (ox + 46) + '" y="112" text-anchor="middle" font-size="12">折 ' + k + ' 股</text><text x="' + (ox + 98) + '" y="' + (v > 0 ? 24 : 46) + '" font-size="12">' + (v > 0 ? '多 ' : '差 ') + Math.abs(v) + ' 米</text>'
    }
    return U.svgBox(300, 116, cls || 'fig-e2', 1.2, one(2, a, x) + one(152, b, y))
  }
  function gu(k) { return k === 2 ? '对折（折成 2 股）' : '折成同样长的 ' + k + ' 股' }
  function genJing(s) {
    var L = s.difficulty, P = U.pick(L === 'L1' ? [[2, 3]] : L === 'L2' ? [[2, 3], [2, 4], [3, 4]] : [[3, 4], [3, 5], [4, 5], [2, 4]]), a = P[0], b = P[1], x = R(2, L === 'L3' ? 12 : 9), y = R(1, 6) * (L === 'L1' || R(0, 1) ? 1 : -1), d = b - a, S = a * x - b * y, i = R(0, 1), q = L !== 'L1' && R(0, 1)
    if (x <= y || S % d || S / d < 4) return null
    var h = S / d, rope = a * (h + x), nm = q ? '桥高' : '井深', H = cha(a * x, b * y, '米')
    if (rope !== b * (h + y) || h > 60 || h + y < 2) return null
    function say(v) { return q ? (v > 0 ? '垂到水面还多 ' + v + ' 米' : '离水面还差 ' + -v + ' 米') : (v > 0 ? '井外多出 ' + v + ' 米' : '离井口还差 ' + -v + ' 米') }
    return mk('jing', q ? 'qiao' : 'jing', { stem: (q ? '站在桥上，用一根绳子量桥面到水面有多高。' : '用一根绳子量井深，绳子一头碰到井底。') + '把绳子' + gu(a) + '来量，' + say(x) + '；把绳子' + gu(b) + '来量，' + say(y) + '。' + (i ? '绳子长多少米？' : (q ? '桥面到水面' : '井深') + '多少米？'), ans: i ? rope : h, label: i ? '绳子长' : q ? '桥面到水面' : '井深', suffix: '米。', sol: [['把每股都算上', a + ' 股，每股多 ' + x + ' 米，一共多 ' + x + ' × ' + a + ' = ' + x * a + '（米）；' + b + ' 股，每股' + (y > 0 ? '多' : '差') + ' ' + Math.abs(y) + ' 米，一共' + (y > 0 ? '多' : '差') + ' ' + Math.abs(y) + ' × ' + b + ' = ' + Math.abs(y) * b + '（米）。'], ['两次差多少', H[0]], ['算一算', '第二次多量了 ' + b + ' − ' + a + ' = ' + d + '（个）' + nm + '，' + (d > 1 ? H[1] + ' ÷ ' + d + ' = ' + h : nm + '就是 ' + h) + '（米）。']].concat(i ? [['求绳长', '每股 ' + h + ' + ' + x + ' = ' + (h + x) + '（米），' + (h + x) + ' × ' + a + ' = ' + rope + '（米）。']] : []), dia: q ? null : jingSVG(a, x, b, y), key: [a, b, x, y, i].join() })
  }

  var TOPIC = {
    id: ID,
    no: '23',
    stage: 'L3A',
    name: '盈亏问题（进阶）',
    lesson: {
      v2: true,
      type: 'method',
      title: '盈亏问题进阶 · 方法讲解',
      goal: '分法变复杂了，会先换成「每份一样多」的两次分法，再比一比。',
      think: { q: '小朋友分糖。每个男生分 3 颗、每个女生分 5 颗，正好分完；全都分 4 颗，多 2 颗。女生比男生多几人？', a: '多 2 人。改成都分 4 颗，男生每人多拿 1 颗，女生每人少拿 1 颗，最后多出 2 颗，就是女生多 2 人。' },
      sections: [
        { kind: 'hook', paras: ['「两次分法比一比」学过：两次一共差多少 ÷ 每份差多少 = 份数。', '种树：每人种 5 棵，多 3 棵；要是 2 人各种 4 棵，其余的人各种 6 棵，就正好。第二次有的 4 棵、有的 6 棵，怎么比？'], figHTML: U.rowsSVG([['2 个人', 'ooooxx', '补成 6 棵'], ['其余的人', 'oooooo', '6 棵']]) },
        { kind: 'move', name: '有几人不一样，先补成一样', tip: '2 个人也种 6 棵，还要 4 棵树，就变成「少 4 棵」。', steps: ['让特别的几个人也和大家一样多。', '每人添几个 × 几人，就是一共少几个。', '变成普通的两次分法，再比一比。'], pitfall: '要是特别的人分得更多，改成一样以后是多出来，不是少。', figHTML: U.rowsSVG([['第 1 个人', 'ooooxx', '添 2 棵'], ['第 2 个人', 'ooooxx', '添 2 棵']]), variants: ['bu'] },
        { kind: 'move', name: '几人一组不同，换成同样多的人', tip: '每 2 人 3 张、每 3 人 5 张，都看 6 个人：9 张和 10 张。', steps: ['找一个数，两种分组都能正好分完，像 2 和 3 找 6。', '算出这么多人，两次各要几张、差几张。', '一共差的 ÷ 差的，得有几个 6 人。'], pitfall: '除出来的是「有几个 6 人」，还要 × 6 才是人数。', figHTML: U.rowsSVG([['每 2 人 3 张', '(oo)(oo)(oo)', '9 张'], ['每 3 人 5 张', '(ooo)(ooo)', '10 张']]), variants: ['zu'] },
        { kind: 'move', name: '两样成倍数，就配着分', tip: '橘子是苹果的 3 倍，分 2 个苹果，就配 6 个橘子。', steps: ['照倍数配着分：苹果多几个，橘子就多几倍那么多。', '和题目里的分法比：每人差几个橘子。', '橘子一共差的 ÷ 每人差的，得人数。'], pitfall: '苹果多 2 个，配着分时橘子是多 6 个，不是多 2 个。', figHTML: U.rowsSVG([['苹果', 'oo', '每人 2 个'], ['橘子', 'xxxxxx', '配 6 个']]), variants: ['bei'] },
        { kind: 'move', name: '绳子量井，把每一股都算上', tip: '折成 2 股，每股多 5 米，一共多了 10 米。', steps: ['每股多几米 × 股数，得一共多几米（差几米也这样算）。', '两次一多一少就加，都多就减。', '3 股比 2 股多量了 1 个井深，差的就是井深。'], pitfall: '求绳长：先用井深加上多的，得一股，再 × 股数。', figHTML: jingSVG(2, 5, 3, 1), variants: ['jing'] },
        { kind: 'pick', rows: [['有几个人各种几棵，其余的人不一样', '有几人不一样，先补成一样', ['bu']], ['每几人一组，两次人数不同', '几人一组不同，换成同样多的人', ['zu']], ['一样东西是另一样的几倍', '两样成倍数，就配着分', ['bei']], ['绳子折几股，量井、量桥', '绳子量井，把每一股都算上', ['jing']]] },
        { kind: 'chant', chant: '不一样的先补齐，分组换成同人数；成倍就要配着分，绳子每股都算数。' }
      ]
    },
    variants: [
      { id: 'bu', setting: 'vYkjjBu', label: '有几人不一样', idea: '让特别的那几个人也和大家一样多，就变成普通的盈亏问题。', lessonOk: function (q) { return q.theme === 'xiao' }, gen: U.retry(genBu) },
      { id: 'zu', setting: 'vYkjjZu', label: '几人一组', idea: '两次分组的人数不一样，换成同样多的人，再比要几张。', gen: U.retry(genZu) },
      { id: 'bei', setting: 'vYkjjBei', label: '成倍数的两样', idea: '照倍数配着分，苹果多几个，橘子就多几倍那么多，再和题目比。', gen: U.retry(genBei) },
      { id: 'jing', setting: 'vYkjjJing', label: '绳子量井', idea: '每股多几米要乘股数，两次一共差的，就是多量的那几个井深。', lessonOk: function (q) { return q.theme === 'jing' }, gen: U.retry(genJing) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '盈亏问题进阶 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics[ID] = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
