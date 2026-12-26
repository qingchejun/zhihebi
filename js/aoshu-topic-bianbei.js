/**
 * 知识点「变倍问题：什么没变」（三年级上 18，对照学而思 5 级第 11、12 讲、6 级第 4 讲、大白本第 2 讲；拆题笔记 docs/l3/三上-18-变倍问题：什么没变.md）。
 * method 三招：一起多、一起少，差不变（cha）；你给我、我给你，和不变（he）；前后两次都是倍数，把份数换成一样（bian）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkBianbei。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var ID = 'bianbei'
  function mk(v, th, o) { o.theme = th; o.key = th + ':' + o.key; return U.makeQ(ID, v, o) }
  function lcm(a, b) { var x = a; while (x % b) x += a; return x }
  function fen(n, t) { var a = []; for (var i = 0; i < n; i++) a.push([1, t || '']); return a }

  var BIG = [['甲仓库', '乙仓库', '吨粮食', '运走', '运来', '吨'], ['红绳', '蓝绳', '厘米', '剪掉', '接上', '厘米'], ['大桶', '小桶', '千克油', '倒出', '倒进', '千克'], ['一班', '二班', '本书', '借出', '买来', '本']]
  function genCha(s) {
    var L = s.difficulty, c = U.pick(BIG), k = R(2, 5), sm = R(3, L === 'L1' ? 20 : 60), lg = sm * k, d = lg - sm, x = R(3, L === 'L1' ? 20 : 80), th = L === 'L1' ? 'jian' : L === 'L2' ? U.pick(['jian', 'jia', 'an']) : U.pick(['an', 'tian', 'duo']), u = c[5]
    var pic = U.barsSVG([{ l: c[1], s: [[1, '1 份']] }, { l: c[0], s: [[1, '1 份'], [k - 1, '差 ' + d + '，' + (k - 1) + ' 份', 'x']] }], null, 'fig-e2')
    if (th === 'jian' || th === 'jia') {
      var add = th === 'jia', A = add ? lg - x : lg + x, B = add ? sm - x : sm + x; if (B < 2) return null
      var one = ['求 1 份', '后来大的是小的 ' + k + ' 倍，多 ' + k + ' − 1 = ' + (k - 1) + '（份）：' + d + ' ÷ ' + (k - 1) + ' = ' + sm + '（' + u + '），这是后来的' + c[1] + '。']
      return mk('cha', th, { stem: c[0] + '有 ' + A + ' ' + c[2] + '，' + c[1] + '有 ' + B + ' ' + c[2] + '。两边' + (add ? c[4] : c[3]) + '同样多以后，' + c[0] + '是' + c[1] + '的 ' + k + ' 倍。每边' + (add ? c[4] : c[3]) + '了多少' + u + '？', ans: x, label: '每边' + (add ? c[4] : c[3]) + '了', suffix: u + '。', sol: [['什么没变', '两边一起' + (add ? '多' : '少') + '，差不变：' + A + ' − ' + B + ' = ' + d + '（' + u + '）。'], one, ['算一算', (add ? sm + ' − ' + B : B + ' − ' + sm) + ' = ' + x + '（' + u + '）。']], dia: pic, key: [c[0], A, B, k].join() })
    }
    if (th === 'an' || th === 'duo') { /* 原来一样多，一边少 p、一边多 q */
      var p = R(2, d - 2), q = d - p, y = sm + p; if (d < 5 || th === 'duo' && k < 3) return null
      var say = th === 'duo' ? c[0] + '比' + c[1] + '多 ' + (k - 1) + ' 倍' : c[0] + '是' + c[1] + '的 ' + k + ' 倍'
      return mk('cha', th, { stem: c[0] + '和' + c[1] + '原来' + (c[5] === '厘米' ? '一样长' : '的' + c[2].replace(/^(吨|千克|本)/, '') + '一样多') + '。' + c[1] + c[3] + ' ' + p + ' ' + u + '，' + c[0] + c[4] + ' ' + q + ' ' + u + '以后，' + say + '。原来各有多少' + u + '？', ans: y, label: '原来各有', suffix: u + '。', sol: (th === 'duo' ? [['小心陷阱', '「多 ' + (k - 1) + ' 倍」就是「是它的 ' + k + ' 倍」。']] : []).concat([['先求差', '原来一样多，一边少了 ' + p + '，一边多了 ' + q + '，现在差 ' + p + ' + ' + q + ' = ' + d + '（' + u + '）。'], ['求 1 份', d + ' ÷ ' + (k - 1) + ' = ' + sm + '（' + u + '），这是现在的' + c[1] + '。'], ['算一算', sm + ' + ' + p + ' = ' + y + '（' + u + '）。']]), dia: pic, key: [c[0], p, q, k].join() })
    }
    /* tian：每天同样多，几天后 */
    var e = R(2, 15), n = R(3, 12), A2 = lg + e * n, B2 = sm + e * n
    return mk('cha', th, { stem: '甲仓库有 ' + A2 + ' 吨货，乙仓库有 ' + B2 + ' 吨货，两个仓库每天都运走 ' + e + ' 吨。多少天以后，甲仓库剩下的是乙仓库的 ' + k + ' 倍？', ans: n, label: '', suffix: '天以后。', sol: [['什么没变', '每天运走一样多，差不变：' + A2 + ' − ' + B2 + ' = ' + d + '（吨）。'], ['求 1 份', d + ' ÷ ' + (k - 1) + ' = ' + sm + '（吨），这是乙仓库剩下的。'], ['算几天', '乙仓库运走 ' + B2 + ' − ' + sm + ' = ' + e * n + '（吨），' + e * n + ' ÷ ' + e + ' = ' + n + '（天）。']], dia: U.barsSVG([{ l: '乙仓库', s: [[1, '1 份']] }, { l: '甲仓库', s: [[1, '1 份'], [k - 1, '差 ' + d + '，' + (k - 1) + ' 份', 'x']] }], null, 'fig-e2'), key: [A2, B2, e, k].join() })
  }

  var TWO = [['小明', '小红', '张邮票', '张'], ['甲', '乙', '颗弹珠', '颗'], ['哥哥', '弟弟', '本书', '本'], ['一班', '二班', '棵树苗', '棵'], ['第一层书架', '第二层书架', '本书', '本']]
  function genHe(s) {
    var L = s.difficulty, c = U.pick(TWO), k = R(2, 5), sm = R(5, L === 'L1' ? 20 : 50), T = sm * (k + 1), lg = sm * k, u = c[3], th = L === 'L1' ? 'gei' : L === 'L2' ? U.pick(['gei', 'huan']) : U.pick(['huan', 'laihui', 'tian2']), x = R(3, L === 'L1' ? 15 : 40)
    var pic = U.barsSVG([{ l: c[1], s: [[1, '1 份']] }, { l: c[0], s: fen(k, '1 份') }], '共 ' + T, 'fig-e2')
    if (th === 'gei' || th === 'huan') { /* gei：小的给大的变 k 倍；huan：大的给小的，反过来变 k 倍 */
      var A = th === 'gei' ? lg - x : sm + x, B = T - A, to = th === 'gei'
      if (A < 2 || B < 2 || A === B || !to && A < B || to && B > A * 3) return null
      return mk('he', th, { stem: c[0] + '有 ' + A + ' ' + c[2] + '，' + c[1] + '有 ' + B + ' ' + c[2] + '。' + (to ? c[1] + '给' + c[0] : c[0] + '给' + c[1]) + '多少' + u + '以后，' + (to ? c[0] + '是' + c[1] : c[1] + '是' + c[0]) + '的 ' + k + ' 倍？', ans: x, label: '给', suffix: u + '。', sol: [['什么没变', '给来给去，一共的不变：' + A + ' + ' + B + ' = ' + T + '（' + u + '）。'], ['求 1 份', '一共 ' + k + ' + 1 = ' + (k + 1) + '（份）：' + T + ' ÷ ' + (k + 1) + ' = ' + sm + '（' + u + '），这是后来的' + (to ? c[1] : c[0]) + '。'], ['算一算', (to ? B : A) + ' − ' + sm + ' = ' + x + '（' + u + '）。']], dia: to ? pic : U.barsSVG([{ l: c[0], s: [[1, '1 份']] }, { l: c[1], s: fen(k, '1 份') }], '共 ' + T, 'fig-e2'), key: [c[0], A, B, k].join() })
    }
    if (th === 'laihui') { /* 甲给乙 x 就一样多；乙给甲 x，甲是乙的 k 倍 */
      var d2 = 4 * x, one = d2 / (k - 1); if (one % 1 || one < 2) return null
      var aa = one * k - x, bb = one + x
      if (aa <= 0) return null
      return mk('he', th, { stem: c[0] + '给' + c[1] + ' ' + x + ' ' + u + '，两人' + '就一样多；如果' + c[1] + '给' + c[0] + ' ' + x + ' ' + u + '，' + c[0] + '就是' + c[1] + '的 ' + k + ' 倍。' + c[1] + '原来有多少' + u + '？', ans: bb, label: c[1] + '原来有', suffix: u + '。', sol: [['原来差多少', '给 ' + x + ' 就一样多，原来差 ' + x + ' × 2 = ' + 2 * x + '（' + u + '）。'], ['后来差多少', c[1] + '再给出 ' + x + '，又多差 ' + 2 * x + '，差 ' + 2 * x + ' + ' + 2 * x + ' = ' + d2 + '（' + u + '）。'], ['求 1 份', d2 + ' ÷ ' + (k - 1) + ' = ' + one + '（' + u + '），这是给出以后的' + c[1] + '。'], ['算一算', one + ' + ' + x + ' = ' + bb + '（' + u + '）。']], dia: U.barsSVG([{ l: c[1], s: [[1, '1 份']] }, { l: c[0], s: [[1, '1 份'], [k - 1, '差 ' + d2, 'x']] }], null, 'fig-e2'), key: [c[0], x, k].join() })
    }
    /* tian2：东校往西校每天去 p 人，西往东每天来 q 人 */
    var p = R(2, 9), q = R(10, 18), n = R(2, 9), g = q - p, E = lg - g * n, W = sm + g * n; if (E < 10 || E === W) return null
    return mk('he', 'tian2', { stem: '东停车场有 ' + E + ' 辆车，西停车场有 ' + W + ' 辆车。每天从东开到西 ' + p + ' 辆，从西开到东 ' + q + ' 辆。多少天以后，东停车场的车是西停车场的 ' + k + ' 倍？', ans: n, label: '', suffix: '天以后。', sol: [['什么没变', '开来开去，一共的不变：' + E + ' + ' + W + ' = ' + T + '（辆）。'], ['求 1 份', T + ' ÷ ' + (k + 1) + ' = ' + sm + '（辆），这是后来的西停车场。'], ['每天少几辆', '西停车场每天少 ' + q + ' − ' + p + ' = ' + g + '（辆）。'], ['算几天', '一共少 ' + W + ' − ' + sm + ' = ' + g * n + '（辆），' + g * n + ' ÷ ' + g + ' = ' + n + '（天）。']], dia: U.barsSVG([{ l: '西', s: [[1, '1 份']] }, { l: '东', s: fen(k, '1 份') }], '共 ' + T, 'fig-e2'), key: [E, W, p, q, k].join() })
  }

  /* 前后两次都是倍数 */
  function genBian(s) {
    var L = s.difficulty, t
    for (t = 0; t < 300; t++) {
      var ch = L === 'L1' || U.rand() < 0.5, k1 = R(2, 7), k2 = R(1, 7), o = ch ? -1 : 1
      if (k1 === k2 || ch && k2 < 2 || !ch && k2 < 1) continue
      var p1 = k1 + o, p2 = k2 + o, D = lcm(p1, p2), b1 = D / p1, b2 = D / p2, u = R(2, L === 'L3' ? 12 : 8), df = Math.abs(b2 - b1)
      if (D > 12 || L === 'L1' && b1 !== 1 && b2 !== 1 || L === 'L2' && ch && (b1 === 1 || b2 === 1) && U.rand() < 0.6) continue
      var x = df * u, B = b1 * u, A = k1 * B, big = L === 'L3' && U.rand() < 0.5, ans = big ? A : B, up = b2 > b1, c
      if (A > 300 || x > 90) continue
      var key = [ch, k1, k2, x, big], s1, s2, st, n1, n2, w, last
      if (ch) {
        c = U.pick([['爸爸的书', '小明的书', '本', '又各买了', '各送走'], ['甲筐苹果', '乙筐苹果', '个', '再各放进', '各拿走'], ['大桶水', '小桶水', '千克', '再各倒进', '各用掉']]); n1 = c[0]; n2 = c[1]; w = c[2]
        st = n1 + '是' + n2 + '的 ' + k1 + ' 倍，' + (up ? c[3] : c[4]) + ' ' + x + ' ' + w + '以后，' + n1 + '是' + n2 + '的 ' + k2 + ' 倍。' + '原来' + (big ? n1 : n2) + '有多少' + w + '？'
        s1 = ['什么没变', '两边一起' + (up ? '多' : '少') + '，差不变。原来差 ' + p1 + ' 份，后来差 ' + p2 + ' 份。']
      } else {
        c = U.pick(TWO.slice(0, 4)); n1 = c[0]; n2 = c[1]; w = c[3]
        st = n1 + '的' + c[2].slice(1) + '是' + n2 + '的 ' + k1 + ' 倍，' + (up ? n1 + '给' + n2 : n2 + '给' + n1) + ' ' + x + ' ' + w + '以后，' + (k2 === 1 ? '两边一样多' : n1 + '是' + n2 + '的 ' + k2 + ' 倍') + '。原来' + (big ? n1 : n2) + '有多少' + w + '？'
        s1 = ['什么没变', '给来给去，和不变。原来一共 ' + p1 + ' 份，后来一共 ' + p2 + ' 份。']
      }
      var nm = ch ? '差' : '和'
      s2 = ['换成一样的份数', nm + '都看成 ' + D + ' 份：原来' + n2 + '占 ' + D + ' ÷ ' + p1 + ' = ' + b1 + '（份），后来占 ' + D + ' ÷ ' + p2 + ' = ' + b2 + '（份）。']
      last = big ? ['算一算', n2 + '原来 ' + u + ' × ' + b1 + ' = ' + B + '，' + n1 + '原来 ' + B + ' × ' + k1 + ' = ' + A + '（' + w + '）。'] : ['算一算', n2 + '原来 ' + u + ' × ' + b1 + ' = ' + B + '（' + w + '）。']
      function row(l, n) { return { l: l, s: fen(n) } }
      var short = n2.slice(0, 2)
      return mk('bian', ch ? 'cha2' : 'he2', { stem: st, ans: ans, label: '原来有', suffix: w + '。', sol: [s1, s2, ['求 1 份', n2 + (up ? '多' : '少') + '了 ' + df + ' 份，就是 ' + x + ' ' + w + '：' + x + ' ÷ ' + df + ' = ' + u + '（' + w + '）。'], last], dia: U.barsSVG([row(short + '原来', b1), row(n1.slice(0, 2) + '原来', b1 * k1), row(short + '后来', b2), row(n1.slice(0, 2) + '后来', b2 * k2)], null, 'fig-e3'), key: key.concat(n1).join() })
    }
    return null
  }

  var TOPIC = {
    id: ID,
    no: '18',
    stage: 'L3A',
    name: '变倍问题：什么没变',
    lesson: {
      v2: true,
      type: 'method',
      title: '变倍问题 · 方法讲解',
      goal: '倍数变了，先找什么没变：一起多一起少，差不变；你给我我给你，和不变；两次都是倍数，就换成一样的份数。',
      think: { q: '甲是乙的 3 倍。甲减少 10，乙增加 10，两个数就一样了。甲、乙原来各是多少？', a: '甲 30、乙 10。一共 4 份没变，后来各占 2 份。甲从 3 份变成 2 份，少了 1 份，就是 10。' },
      sections: [
        { kind: 'hook', paras: ['红绳 50 厘米，蓝绳 20 厘米，剪掉同样长，红绳剩下的正好是蓝绳剩下的 4 倍。剪了多长？', '长度变了，倍数也变了，可是红绳一直比蓝绳长 30 厘米。抓住没变的，题就开了。'], figHTML: U.barsSVG([{ l: '蓝绳', s: [[10, '10'], [10, '剪掉', 'd']] }, { l: '红绳', s: [[10, '10'], [30, '差 30', 'x'], [10, '剪掉', 'd']] }]) },
        { kind: 'move', name: '一起多、一起少，差不变', tip: '两边加一样多、减一样多，相差的数不动。', steps: ['先求差（原来一样多的，看后来拉开了多少）。', '后来是几倍，差就是几倍减 1 份。', '除出 1 份，再和原来比。'], pitfall: '「多 2 倍」是「是它的 3 倍」，差 2 份，不是差 1 份。', figHTML: U.barsSVG([{ l: '小', s: [[1, '1 份']] }, { l: '大', s: [[1, '1 份'], [2, '差 2 份', 'x']] }]), variants: ['cha'] },
        { kind: 'move', name: '你给我、我给你，和不变', tip: '东西只是换了地方，一共还是那么多。', steps: ['先求一共多少。', '后来是几倍，一共就是几倍加 1 份。', '除出 1 份，再看给出去多少。'], pitfall: '一边给出 5，另一边多 5，相差的数一下子变了 10。', figHTML: U.barsSVG([{ l: '小', s: [[1, '1 份']] }, { l: '大', s: fen(4, '1 份') }], '5 份'), variants: ['he'] },
        { kind: 'move', name: '两次都是倍数，换成一样的份数', tip: '没变的那个量，前后要切成一样多的份。', steps: ['写出没变的差（或和），原来是几份、后来是几份。', '找一个两次都能分的份数，重新切。', '看小的那个多了几份，对着实际多了多少，求 1 份。'], pitfall: '前后两次的「1 份」不一样大，没换以前不能直接减。', figHTML: U.barsSVG([{ l: '小 原来', s: fen(1) }, { l: '大 原来', s: fen(3) }, { l: '小 后来', s: fen(2) }, { l: '大 后来', s: fen(4) }]), variants: ['bian'] },
        { kind: 'pick', rows: [['两边运走一样多、买来一样多', '一起多、一起少，差不变', ['cha']], ['一个给另一个', '你给我、我给你，和不变', ['he']], ['原来是几倍，后来又是几倍', '两次都是倍数，换成一样的份数', ['bian']]] },
        { kind: 'chant', chant: '倍数变，不用慌，什么没变先想想；同加同减差不变，给来给去和一样。' }
      ]
    },
    variants: [
      { id: 'cha', setting: 'vBbCha', label: '差不变', idea: '两边一起变一样多，相差的数一直没动，用差求出后来的 1 份。', lessonOk: function (q) { return q.theme === 'jian' || q.theme === 'an' }, gen: U.retry(genCha) },
      { id: 'he', setting: 'vBbHe', label: '和不变', idea: '东西只在两边挪来挪去，一共没变，用和求出后来的 1 份。', gen: U.retry(genHe) },
      { id: 'bian', setting: 'vBbBian', label: '两次倍数', idea: '没变的差或者和，前后切成一样多的份，就能看出小的多了几份。', gen: U.retry(genBian) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '变倍问题 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics[ID] = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
