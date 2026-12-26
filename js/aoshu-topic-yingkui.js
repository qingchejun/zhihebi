/**
 * 知识点「画线段图：盈亏和连筐重」（二年级下 11，对照学而思秘籍 4 级第 17 讲例 4～6，练 3、10、13、14、16、17；拆题笔记 docs/l2/二下-11-画线段图盈亏和连筐重.md）。
 * method 三招：剩的和差的合起来就是一份（ying）；两次一减，筐抵消了（kuang）；都差一点，合起来刚好（gou）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkYingkui。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('yingkui', v, o) }
  function P(a, b) { return a + ' + ' + b + ' = ' + (a + b) }
  function M(a, b) { return a + ' − ' + b + ' = ' + (a - b) }
  function X(a, b) { return a + ' × ' + b + ' = ' + a * b }
  function D(a, b) { return a + ' ÷ ' + b + ' = ' + a / b }

  /* ---------- 第一招：盈亏 ---------- */
  var BUY = [['本子', '本'], ['水彩笔', '盒'], ['毽子', '个'], ['跳绳', '根'], ['故事书', '本']]
  function genYing(s) {
    var d = s.difficulty, f = U.pick(d === 'L1' ? ['jia', 'jia'] : d === 'L2' ? ['jia', 'qian', 'fen', 'shuang'] : ['er', 'er', 'fen', 'shuang', 'qian']), p = R(d === 'L1' ? 4 : 5, d === 'L1' ? 9 : 12), n = R(2, 5), r = R(1, p - 1), k = p - r, T = n * p + r, A = U.pick(U.NAMES), b = U.pick(BUY), u = b[1], mei = '每' + u + (b[0] === '本子' ? '' : b[0]) /* 不说「每本本子」 */
    var pic = U.barsSVG([{ l: n + u, s: new Array(n).fill([p, '']).concat([[r, '剩' + r, 'x']]) }, { l: (n + 1) + u, s: new Array(n).fill([p, '']).concat([[r, '', 'x'], [k, '差' + k, 'd']]) }], null, 'fig-e2')
    if (f === 'jia' || f === 'qian') {
      var q = f === 'qian'
      return mk('ying', { theme: f, stem: A + '带钱去买' + b[0] + '。买 ' + n + ' ' + u + '，还剩 ' + r + ' 元；买 ' + (n + 1) + ' ' + u + '，就差 ' + k + ' 元。' + (q ? A + '带了几元钱？' : mei + '几元？'), ans: q ? T : p, unit: '元', label: q ? '带了' : '每' + u, suffix: '元。', sol: [['想一想', '多买 1 ' + u + '，剩的 ' + r + ' 元用掉了，还不够 ' + k + ' 元。'], ['第 1 步', '剩的和差的合起来，正好是 1 ' + u + '的钱：' + P(r, k) + '（元）。']].concat(q ? [['第 2 步', '买 ' + n + ' ' + u + '用 ' + X(p, n) + '（元），还剩 ' + r + ' 元，一共 ' + P(p * n, r) + '（元）。']] : [], [['验一验', '买 ' + (n + 1) + ' ' + u + '要 ' + p * (n + 1) + ' 元，' + M(p * (n + 1), k) + '，也是 ' + T + ' 元 ✓']]), dia: pic, key: f + ':' + [n, r, k] + b[0] })
    }
    if (f === 'fen') { /* 分东西：每人多分 1 个 */
      var ren = R(4, d === 'L2' ? 9 : 12), e = R(2, 6), y = R(1, ren - 1), q2 = ren - y, g = U.pick([['糖', '颗'], ['贴纸', '张'], ['练习本', '本']]), v = g[1], ask = d === 'L3' && U.rand() < 0.6
      return mk('ying', { theme: f, stem: '老师给小朋友分' + g[0] + '。每人分 ' + e + ' ' + v + '，还剩 ' + y + ' ' + v + '；每人分 ' + (e + 1) + ' ' + v + '，就差 ' + q2 + ' ' + v + '。' + (ask ? '一共有几' + v + g[0] + '？' : '一共有几个小朋友？'), ans: ask ? ren * e + y : ren, unit: ask ? v : '个', label: '一共有', suffix: ask ? v + g[0] + '。' : '个小朋友。', sol: [['想一想', '每人多分 1 ' + v + '，剩的 ' + y + ' ' + v + '分完了，还差 ' + q2 + ' ' + v + '。'], ['第 1 步', '每人多 1 ' + v + '，一共要多 ' + P(y, q2) + '（' + v + '），所以有 ' + ren + ' 个小朋友。']].concat(ask ? [['第 2 步', X(e, ren) + '，' + P(e * ren, y) + '（' + v + '）。']] : [], [['验一验', X(e + 1, ren) + '，' + M((e + 1) * ren, q2) + ' ✓']]), key: f + ':' + [e, y, q2, ask] + v })
    }
    if (f === 'shuang') { /* 两次都剩 */
      var c = R(1, 8), r1 = p + c
      return mk('ying', { theme: f, stem: A + '带钱去买' + b[0] + '。买 ' + n + ' ' + u + '，还剩 ' + r1 + ' 元；买 ' + (n + 1) + ' ' + u + '，还剩 ' + c + ' 元。' + mei + '几元？', ans: p, unit: '元', label: '每' + u, suffix: '元。', sol: [['想一想', '多买 1 ' + u + '，剩的钱从 ' + r1 + ' 元变成 ' + c + ' 元。'], ['列算式', '少掉的就是 1 ' + u + '的钱：' + M(r1, c) + '（元）。'], ['小心陷阱', '两次都是剩，要相减；一次剩、一次差，才相加。']], key: f + ':' + [n, r1, c] + b[0] })
    }
    /* 多买 2 份 */
    p = R(3, 9); r = R(1, 2 * p - 1); k = 2 * p - r; if (r >= p) return null
    return mk('ying', { theme: f, stem: A + '带钱去买' + b[0] + '。买 ' + n + ' ' + u + '，还剩 ' + r + ' 元；买 ' + (n + 2) + ' ' + u + '，就差 ' + k + ' 元。' + mei + '几元？', ans: p, unit: '元', label: '每' + u, suffix: '元。', sol: [['想一想', '从 ' + n + ' ' + u + '到 ' + (n + 2) + ' ' + u + '，多买了 2 ' + u + '。'], ['第 1 步', '剩的和差的合起来，是 2 ' + u + '的钱：' + P(r, k) + '（元）。'], ['第 2 步', D(2 * p, 2) + '（元）。'], ['小心陷阱', '先看清楚多买了几' + u + '，不一定是 1 ' + u + '。']], key: f + ':' + [n, r, k] + b[0] })
  }

  /* ---------- 第二招：连筐重 ---------- */
  function genKuang(s) {
    var d = s.difficulty, h = d === 'L1' ? R(3, 9) : R(5, 30), c = R(1, d === 'L1' ? 4 : 8), w = U.pick([['一筐苹果', '苹果', '筐', '千克', '卖掉一半苹果'], ['一桶油', '油', '桶', '千克', '用掉一半油'], ['一篮鸡蛋', '鸡蛋', '篮子', '千克', '拿走一半鸡蛋'], ['一瓶水', '水', '瓶子', '两', '喝掉一半水']]), f = U.pick(d === 'L1' ? ['dong', 'dong', 'kong'] : d === 'L2' ? ['kong', 'dong', 'bei'] : ['si', 'si', 'bei', 'bu']), W = 2 * h + c, u = w[3], K = w[2]
    var lian = '连' + K + '重 '
    if (w[3] === '两' && W > 40) return null
    if (f === 'dong' || f === 'kong') {
      var kg = f === 'kong'
      return mk('kuang', { theme: f, stem: w[0] + '，' + lian + W + ' ' + u + '。' + w[4] + '以后，' + lian + (h + c) + ' ' + u + '。' + (kg ? '空' + K + '重几' + u + '？' : '原来的' + w[1] + '重几' + u + '？'), ans: kg ? c : 2 * h, unit: u, label: kg ? '空' + K + '重' : '原来的' + w[1] + '重', suffix: u + '。', sol: [['想一想', K + '一直都在，两次一减，' + K + '就抵消了，减出来的是一半' + w[1] + '。'], ['第 1 步', '一半' + w[1] + '：' + M(W, h + c) + '（' + u + '）。'], kg ? ['第 2 步', '剩下的也是一半' + w[1] + '加' + K + '：' + M(h + c, h) + '（' + u + '）。'] : ['第 2 步', '两个一半：' + P(h, h) + '（' + u + '）。'], ['验一验', h + ' + ' + h + ' + ' + c + ' = ' + W + ' ✓']], dia: U.barsSVG([{ l: '原来', s: [[h, '一半'], [h, '一半'], [Math.max(c, h / 2), K, 'x']] }, { l: '后来', s: [[h, '一半'], [Math.max(c, h / 2), K, 'x']] }]), key: f + ':' + [h, c] + K })
    }
    if (f === 'bei') { /* 再加同样多 */
      return mk('kuang', { theme: f, stem: '一个水桶装了一些水，连桶重 ' + (h + c) + ' 千克。再倒进和原来同样多的水，连桶重 ' + W + ' 千克。空桶重几千克？', ans: c, unit: '千克', label: '空桶重', suffix: '千克。', sol: [['想一想', '桶没有变，重出来的就是倒进去的水。'], ['第 1 步', '倒进去的水：' + M(W, h + c) + '（千克），原来的水也是这么多。'], ['第 2 步', '空桶：' + M(h + c, h) + '（千克）。']], dia: U.barsSVG([{ l: '原来', s: [[h, '水'], [Math.max(c, h / 2), '桶', 'x']] }, { l: '后来', s: [[h, '水'], [h, '水'], [Math.max(c, h / 2), '桶', 'x']] }]), key: f + ':' + [h, c] })
    }
    if (f === 'bu') { /* 两筐不同个数 */
      var n = R(2, 4), m = n + R(1, 3), one = R(2, 9)
      return mk('kuang', { theme: f, stem: '一个箱子里装 ' + n + ' 个同样的铁球，连箱子重 ' + (n * one + c) + ' 千克；装 ' + m + ' 个这样的铁球，连箱子重 ' + (m * one + c) + ' 千克。空箱子重几千克？', ans: c, unit: '千克', label: '空箱子重', suffix: '千克。', sol: [['想一想', '箱子没变，多出来的是 ' + (m - n) + ' 个铁球的重量。'], ['第 1 步', M(m * one + c, n * one + c) + '（千克）' + (m - n > 1 ? '，' + D((m - n) * one, m - n) + '（千克）' : '') + '，一个铁球重 ' + one + ' 千克。'], ['第 2 步', n + ' 个铁球 ' + X(one, n) + '（千克），空箱子 ' + M(n * one + c, n * one) + '（千克）。']], key: f + ':' + [n, m, one, c] })
    }
    /* 一半，再剩下的一半 → 拿走 3/4 */
    var q = R(3, 12), F = 4 * q
    return mk('kuang', { theme: f, stem: '一筐鱼，连筐重 ' + (F + c) + ' 千克。先卖掉一半鱼，再卖掉剩下鱼的一半，这时连筐重 ' + (q + c) + ' 千克。原来的鱼重几千克？', ans: F, unit: '千克', label: '原来的鱼重', suffix: '千克。', sol: [['画一画', '把鱼平均分成 4 份：先卖 2 份，再卖 1 份，还剩 1 份。'], ['第 1 步', '两次一减，筐抵消了：' + M(F + c, q + c) + '（千克），这是卖掉的 3 份。'], ['第 2 步', '1 份是 ' + D(3 * q, 3) + '（千克），4 份是 ' + X(q, 4) + '（千克）。'], ['验一验', '筐重 ' + M(F + c, F) + '（千克），' + P(q, c) + ' ✓']], dia: U.barsSVG([{ l: '原来', s: [[q, ''], [q, ''], [q, ''], [q, ''], [Math.max(c, q / 1.5), '筐', 'x']] }, { l: '后来', s: [[q, ''], [Math.max(c, q / 1.5), '筐', 'x']] }]), key: f + ':' + [q, c] })
  }

  /* ---------- 第三招：都差一点，合起来刚好 ---------- */
  function genGou(s) {
    var d = s.difficulty, f = U.pick(d === 'L1' ? ['jia'] : d === 'L2' ? ['jia', 'ren'] : ['ren', 'duo', 'duo', 'cha']), n = U.pickTwoNames(), A = n[0], B = n[1], a = R(1, d === 'L1' ? 6 : 12), b = R(1, d === 'L1' ? 6 : 12), t = U.pick(['一个书包', '一辆玩具车', '一盒拼图', '一个足球', '一本画册']), it = t.slice(2), m = 0
    if (a === b) return null
    if (f === 'duo') m = R(1, 9); if (f === 'cha') m = -R(1, Math.min(a, b) > 1 ? Math.min(a, b) - 1 : 1)
    var p = a + b + m, x = p - a, y = p - b
    if (x < 1 || y < 1 || p < 3) return null
    var he = f === 'duo' ? '两人的钱合起来买一' + t.charAt(1) + '，还多 ' + m + ' 元' : f === 'cha' ? '两人的钱合起来买一' + t.charAt(1) + '，还差 ' + -m + ' 元' : '两人的钱合起来，正好够买一' + t.charAt(1)
    var ask = f === 'ren' ? 1 : 0
    var st = [['想一想', A + '自己买差 ' + a + ' 元。' + (m === 0 ? B + '的钱正好补上，所以' + B + '有 ' + a + ' 元。' : m > 0 ? B + '的钱补上以后还多 ' + m + ' 元，所以' + B + '有 ' + P(a, m) + '（元）。' : B + '的钱补上以后还差 ' + -m + ' 元，所以' + B + '有 ' + M(a, -m) + '（元）。')]]
    if (!ask) st.push(['第 2 步', B + '自己买差 ' + b + ' 元，' + it + '的价钱是 ' + P(y, b) + '（元）。'])
    st.push(['验一验', it + ' ' + p + ' 元，' + A + '有 ' + M(p, a) + '（元），' + B + '有 ' + M(p, b) + '（元），合起来 ' + P(x, y) + '（元）' + (m ? '，' + (m > 0 ? '多 ' + m : '差 ' + -m) + ' 元' : '') + ' ✓'])
    return mk('gou', { theme: f, stem: A + '和' + B + '都想买' + t + '。' + A + '的钱还差 ' + a + ' 元，' + B + '的钱还差 ' + b + ' 元，' + he + '。' + (ask ? B + '有几元？' : t + '几元？'), ans: ask ? y : p, unit: '元', label: ask ? B + '有' : t, suffix: '元。', sol: st, dia: m ? null : U.barsSVG([{ l: A, s: [[x, ''], [Math.max(a, 1), '差' + a, 'd']] }, { l: B, s: [[y, ''], [Math.max(b, 1), '差' + b, 'd']] }], '一样贵'), key: f + ':' + [a, b, m] + it })
  }

  var TOPIC = {
    id: 'yingkui',
    no: '11',
    stage: 'L2B',
    name: '画线段图：盈亏和连筐重',
    lesson: {
      v2: true,
      type: 'method',
      title: '盈亏和连筐重 · 方法讲解',
      goal: '会画线段图，看清剩的、差的、抵消的各是哪一段。',
      think: { q: '每条船坐 4 人，有 3 人没座位；每条船坐 5 人，正好多出 1 条船。有几条船、几个人？', a: '8 条船，35 人。多出 1 条船，就是差 5 人坐满。没座位的 3 人加上差的 5 人，是每条船多坐 1 人，3 + 5 = 8（条）；4 × 8 + 3 = 35（人）。' },
      sections: [
        { kind: 'hook', paras: ['小明带钱买本子。买 4 本，还剩 2 元；买 5 本，就差 7 元。', '不知道一本几元，也不知道带了几元，能算出来吗？画一画，看看多买的那一本。'], figHTML: U.barsSVG([{ l: '4 本', s: [[9, ''], [9, ''], [9, ''], [9, ''], [3, '剩2', 'x']] }, { l: '5 本', s: [[9, ''], [9, ''], [9, ''], [9, ''], [3, '', 'x'], [6, '差7', 'd']] }]) },
        { kind: 'move', name: '剩的加差的，就是一份', tip: '多买一本，把剩的用光，还差几元。', steps: ['看两次相差几份：买 4 本和买 5 本，差 1 本。', '一次剩、一次差：剩的 + 差的，就是差的那几份。', '两次都是剩：大的剩 − 小的剩。', '差 1 份就是一份；差 2 份，再 ÷ 2。'], pitfall: '一次剩、一次差要加，不能减。', variants: ['ying'] },
        { kind: 'move', name: '两次一减，筐抵消', tip: '筐一直都在，减完就没有筐了。', steps: ['两次连筐重相减，得到卖掉的那部分。', '卖掉的是一半，就 × 2；卖掉的是 3 份，就先 ÷ 3。', '求空筐：再从连筐重里减去货的重量。'], pitfall: '连筐重不能直接除以 2，筐没有少一半。', figHTML: U.barsSVG([{ l: '原来', s: [[6, '一半'], [6, '一半'], [3, '筐', 'x']] }, { l: '后来', s: [[6, '一半'], [3, '筐', 'x']] }], null, 'fig-e1'), variants: ['kuang'] },
        { kind: 'move', name: '他差的，正好是你有的', tip: '小明差 2 元，小红的钱正好补上，小红就有 2 元。', steps: ['两人的钱合起来正好够：一个人差几元，另一个人就有几元。', '知道一个人有几元、差几元，加起来就是价钱。', '合起来还多几元：另一个人就比这个数再多几元。'], pitfall: '小红有的是「小明差的钱」，不是小红自己差的钱。', figHTML: U.barsSVG([{ l: '小明', s: [[3, '3'], [2, '差2', 'd']] }, { l: '小红', s: [[2, '2'], [3, '差3', 'd']] }], '5 元', 'fig-e1'), variants: ['gou'] },
        { kind: 'pick', rows: [['一次剩几、一次差几', '剩的加差的，就是一份', ['ying']], ['连筐重、连桶重', '两次一减，筐抵消', ['kuang']], ['两人都差一点，合起来刚好', '他差的，正好是你有的', ['gou']]] },
        { kind: 'chant', chant: '一剩一差加起来，两次都剩就相减；连筐相减没有筐；你差多少，他有多少。' }
      ]
    },
    variants: [
      { id: 'ying', setting: 'vYkYing', label: '剩几和差几', idea: '多买的那一份，把剩的用光还差几，剩的加差的正好是这一份。', gen: U.retry(genYing) },
      { id: 'kuang', setting: 'vYkKuang', label: '连筐重', idea: '筐没有变，两次连筐重相减，筐就抵消了，剩下的是拿走的货。', gen: U.retry(genKuang) },
      { id: 'gou', setting: 'vYkGou', label: '合起来刚好', idea: '两人的钱合起来刚好够，一个人差多少元，另一个人就有多少元。', gen: U.retry(genGou) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '盈亏和连筐重练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.yingkui = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
