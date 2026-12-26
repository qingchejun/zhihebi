/**
 * 知识点「鸡兔同笼：分组法」（三年级上 20，对照学而思 5 级第 15 讲例 2、3、大白本第 3 讲；拆题笔记 docs/l3/三上-20-鸡兔同笼：分组法.md）。
 * method 两招：知道差几只，先去掉多的，再一对一对分（cha）；知道几倍，几只打成一包（bei）。
 * 二下「假设法」讲过知道一共几只的，这里一共几只都不知道。独立自检 tools/check-aoshu-gen.js 的 checkJitu3。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var ID = 'jitu3'
  function mk(v, th, o) { o.theme = th; o.key = th + ':' + o.key; return U.makeQ(ID, v, o) }
  /* 少的一样、多的一样：名字、几条、单位；腿怎么说 */
  var KIND = [
    { a: '鸡', b: '兔', x: 2, y: 4, u: '只', l: '条腿', p: '笼子里有一些鸡和兔' },
    { a: '鹤', b: '龟', x: 2, y: 4, u: '只', l: '条腿', p: '池塘边有一些鹤和龟' },
    { a: '自行车', b: '三轮车', x: 2, y: 3, u: '辆', l: '个轮子', p: '车棚里有一些自行车和三轮车' },
    { a: '蜻蜓', b: '蜘蛛', x: 6, y: 8, u: '只', l: '条腿', p: '草丛里有一些蜻蜓和蜘蛛' },
    { a: '三轮车', b: '小汽车', x: 3, y: 4, u: '辆', l: '个轮子', p: '停车场有一些三轮车和小汽车' }
  ]
  function lu(k) { return k.l.slice(0, 1) }
  function ln(k) { return k.l.slice(1) }

  function genCha(s) {
    var L = s.difficulty, th = L === 'L3' ? U.pick(['duo', 'tui', 'tui']) : 'duo', k = th === 'tui' ? KIND[R(0, 1)] : L === 'L1' ? U.pick([KIND[0], KIND[0], KIND[1], KIND[2]]) : U.pick(KIND), m = R(3, L === 'L1' ? 12 : 30), d = R(2, L === 'L1' ? 9 : 25), more = U.rand() < 0.5 /* true：少腿的多 */
    var A = more ? m + d : m, B = more ? m : m + d, w = more ? k.a : k.b, lo = more ? k.b : k.a, legs = more ? k.x : k.y, i = R(0, 1), ans = i ? B : A, nm = i ? k.b : k.a, u = k.u
    if (th === 'duo') {
      var T = A * k.x + B * k.y, rest = T - d * legs, pr = k.x + k.y
      return mk('cha', th, { stem: k.p + '，' + w + '比' + lo + '多 ' + d + ' ' + u + '，一共有 ' + T + ' ' + k.l + '。' + nm + '有多少' + u + '？', ans: ans, label: nm + '有', suffix: u + '。', sol: [['去掉多的', '先去掉多出来的 ' + d + ' ' + u + w + '：' + legs + ' × ' + d + ' = ' + legs * d + '，还剩 ' + T + ' − ' + legs * d + ' = ' + rest + '（' + lu(k) + '）。'], ['一对一对分', '剩下的一样多，1 ' + u + k.a + '配 1 ' + u + k.b + '，一对有 ' + k.x + ' + ' + k.y + ' = ' + pr + '（' + lu(k) + '）：' + rest + ' ÷ ' + pr + ' = ' + m + '（对）。']].concat(nm === w ? [['加回来', w + '有 ' + m + ' + ' + d + ' = ' + (m + d) + '（' + u + '）。']] : [['小心陷阱', '去掉的是' + w + '，' + lo + '没动，就是 ' + m + ' ' + u + '。']]), key: [k.a, A, B, i].join() })
    }
    /* tui：知道差几只、腿差几条 */
    var la = A * k.x, lb = B * k.y, D = Math.abs(la - lb), hi = lb > la
    if (D === 0) return null
    if (!more) return mk('cha', th, { stem: k.p + '，' + k.b + '比' + k.a + '多 ' + d + ' 只，' + k.b + '的腿比' + k.a + '的腿多 ' + D + ' 条。' + nm + '有多少只？', ans: ans, label: nm + '有', suffix: '只。', sol: [['去掉多的', '去掉多出来的 ' + d + ' 只' + k.b + '，少 ' + k.y * d + ' 条腿，' + k.b + '的腿还多 ' + D + ' − ' + k.y * d + ' = ' + (D - k.y * d) + '（条）。'], ['一对一对分', '现在一样多，每对里' + k.b + '多 4 − 2 = 2（条）：' + (D - k.y * d) + ' ÷ 2 = ' + m + '（对）。']].concat(i ? [['加回来', k.b + '有 ' + m + ' + ' + d + ' = ' + (m + d) + '（只）。']] : []), key: [k.a, A, B, i].join() })
    if (hi) return null
    return mk('cha', th, { stem: k.p + '，' + k.a + '比' + k.b + '多 ' + d + ' 只，' + k.a + '的腿比' + k.b + '的腿多 ' + D + ' 条。' + nm + '有多少只？', ans: ans, label: nm + '有', suffix: '只。', sol: [['看多的那几只', '多出来的 ' + d + ' 只' + k.a + '有 2 × ' + d + ' = ' + 2 * d + '（条）腿，可是' + k.a + '的腿只多 ' + D + ' 条。'], ['一对一对分', '每对里' + k.b + '多 2 条，一共追回了 ' + 2 * d + ' − ' + D + ' = ' + (2 * d - D) + '（条）：' + (2 * d - D) + ' ÷ 2 = ' + m + '（对）。']].concat(i ? [] : [['加回来', k.a + '有 ' + m + ' + ' + d + ' = ' + (m + d) + '（只）。']]), key: [k.a, A, B, i].join() })
  }

  function genBei(s) {
    var L = s.difficulty, k = L === 'L1' ? U.pick([KIND[0], KIND[0], KIND[1], KIND[2]]) : U.pick(KIND), n = R(2, L === 'L1' ? 3 : 5), m = R(3, L === 'L1' ? 10 : 20), more = L === 'L1' ? true : U.rand() < 0.6, th = L === 'L1' ? 'zheng' : L === 'L2' ? U.pick(['zheng', 'duo']) : U.pick(['duo', 'shao', 'jiao']), e = th === 'zheng' ? 0 : R(1, 9) * (th === 'shao' ? -1 : 1)
    var big = more ? k.a : k.b, sm = more ? k.b : k.a, lb = more ? k.x : k.y, ls = more ? k.y : k.x, X = n * m + e, u = k.u, i = R(0, 2)
    if (th === 'jiao') { /* 头一共，鸡脚是兔脚的几倍 */
      k = KIND[R(0, 1)]; n = R(2, 3); e = U.pick([0, 2, 4, 6, -2, -4, -6]); m = R(4, 20); X = (4 * n * m + e) / 2; i = R(0, 1); if (X < 2) return null
      var N = X + m, h = e / 2
      return mk('bei', th, { stem: k.p + '，一共 ' + N + ' 只。' + k.a + '的腿数是' + k.b + '的腿数的 ' + n + ' 倍' + (e ? (e > 0 ? '多 ' : '少 ') + Math.abs(e) + ' 条' : '') + '。' + (i ? k.b : k.a) + '有多少只？', ans: i ? m : X, label: (i ? k.b : k.a) + '有', suffix: '只。', sol: [['腿的倍数换成只数', '1 只' + k.b + '的腿等于 2 只' + k.a + '的腿，腿数是 ' + n + ' 倍，只数就是 ' + n + ' × 2 = ' + 2 * n + '（倍）' + (e ? '；' + (e > 0 ? '多 ' : '少 ') + Math.abs(e) + ' 条腿就是' + (e > 0 ? '多 ' : '少 ') + Math.abs(h) + ' 只' : '') + '。'], ['打包', '1 只' + k.b + '配 ' + 2 * n + ' 只' + k.a + '，一包 ' + (2 * n + 1) + ' 只：' + (e ? N + (e > 0 ? ' − ' : ' + ') + Math.abs(h) + ' = ' + (N - h) + '，' : '') + (N - h) + ' ÷ ' + (2 * n + 1) + ' = ' + m + '（包），' + k.b + '有 ' + m + ' 只。']].concat(i ? [] : [['算一算', k.a + '有 ' + N + ' − ' + m + ' = ' + X + '（只）。']]), key: [k.a, X, m, n, i].join() })
    }
    if (X < 1) return null
    var T = X * lb + m * ls, pk = n * lb + ls, ex = Math.abs(e) * lb, base = T - e * lb, nm = [big, sm, '一共'][i]
    return mk('bei', th, { stem: k.p + '，' + big + '的' + (u === '只' ? '只' : '辆') + '数是' + sm + '的 ' + n + ' 倍' + (e ? (e > 0 ? '多 ' : '少 ') + Math.abs(e) + ' ' + u : '') + '，一共有 ' + T + ' ' + k.l + '。' + (i === 2 ? '一共有多少' + u + '？' : nm + '有多少' + u + '？'), ans: [X, m, X + m][i], label: i === 2 ? '一共有' : nm + '有', suffix: u + '。', sol: (e ? [[e > 0 ? '去掉多的' : '补上少的', (e > 0 ? '先去掉 ' : '先添上 ') + Math.abs(e) + ' ' + u + big + '，正好是 ' + n + ' 倍：' + T + (e > 0 ? ' − ' : ' + ') + lb + ' × ' + Math.abs(e) + ' = ' + base + '（' + lu(k) + '）。']] : []).concat([['打包', '1 ' + u + sm + '配 ' + n + ' ' + u + big + '，一包有 ' + ls + ' + ' + lb + ' × ' + n + ' = ' + pk + '（' + lu(k) + '）。'], ['看有几包', base + ' ÷ ' + pk + ' = ' + m + '（包），' + sm + '有 ' + m + ' ' + u + '。']]).concat(i === 1 ? [] : [['算一算', big + '有 ' + m + ' × ' + n + (e ? (e > 0 ? ' + ' : ' − ') + Math.abs(e) : '') + ' = ' + X + '（' + u + '）' + (i === 2 ? '，一共 ' + X + ' + ' + m + ' = ' + (X + m) + '（' + u + '）' : '') + '。']]), key: [k.a, more, n, m, e, i].join() })
  }

  var TOPIC = {
    id: ID,
    no: '20',
    stage: 'L3A',
    name: '鸡兔同笼：分组法',
    tools: { KIND: KIND },
    lesson: {
      v2: true,
      type: 'method',
      title: '分组法 · 方法讲解',
      goal: '不知道一共几只也能算：知道差几只，先去掉多的再配对；知道是几倍，就几只打成一包。',
      think: { q: '1 只瓢虫 6 条腿，1 只蜘蛛 8 条腿。瓢虫是蜘蛛的 2 倍，腿一共 100 条。瓢虫有几只？', a: '10 只。1 只蜘蛛配 2 只瓢虫，一包 8 + 12 = 20（条），100 ÷ 20 = 5（包），瓢虫 2 × 5 = 10（只）。' },
      sections: [
        { kind: 'hook', paras: ['「假设法」要知道一共几只。可是这道题没说：鸡比兔多 3 只，一共 24 条腿，各几只？', '一共几只不知道，没关系。先把多的 3 只鸡请出去，剩下的鸡和兔就能手拉手了。'], figHTML: U.rowsSVG([['鸡和兔', '(ox)(ox)(ox)', '一对 6 条'], ['多的鸡', 'ddd', '6 条']]) },
        { kind: 'move', name: '知道差几只，先去掉多的，再配对', tip: '去掉多的，剩下的就一样多，可以一对一对数。', steps: ['把多出来的几只先请走，减掉它们的腿。', '1 只鸡配 1 只兔，算一对有几条腿。', '剩下的腿 ÷ 一对的腿 = 几对。'], pitfall: '谁多就减谁的腿：鸡多减 2 条 2 条的，兔多减 4 条 4 条的。', figHTML: U.rowsSVG([['一对', '(ox)(ox)(ox)', '3 对'], ['请走', 'ddd', '3 只鸡']]), variants: ['cha'] },
        { kind: 'move', name: '知道几倍，几只打成一包', tip: '鸡是兔的 2 倍，就 1 只兔带 2 只鸡，打成一包。', steps: ['看倍数，决定一包里各放几只。', '算一包有几条腿。', '总腿数 ÷ 一包的腿 = 几包。'], pitfall: '「几倍多 5 只」，先去掉那 5 只的腿；「少 5 只」就先补上。', figHTML: U.rowsSVG([['一包', '(xoo)(xoo)(xoo)', '3 包'], ['', '', '一包 8 条']]), variants: ['bei'] },
        { kind: 'pick', rows: [['谁比谁多几只，没说一共几只', '知道差几只，先去掉多的，再配对', ['cha']], ['谁是谁的几倍', '知道几倍，几只打成一包', ['bei']]] },
        { kind: 'chant', chant: '多的几只先请走，剩下成对手拉手；是几倍，打成包，总腿除一包就知道。' }
      ]
    },
    variants: [
      { id: 'cha', setting: 'vJt3Cha', label: '知道差几只', idea: '多出来的几只先去掉，剩下两样一样多，一对一对地分。', lessonOk: function (q) { return q.theme === 'duo' }, gen: U.retry(genCha) },
      { id: 'bei', setting: 'vJt3Bei', label: '知道是几倍', idea: '按倍数把几只打成一包，总腿数里有几包，就有几只少的那样。', gen: U.retry(genBei) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '分组法 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics[ID] = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
