/**
 * 知识点「和差问题」（二年级下 06，对照学而思秘籍 4 级第 12 讲例 1、2、4，第 17 讲例 3，3 级第 8 讲例 6；拆题笔记 docs/l2/二下-06-和差问题.md）。
 * 旧课「线段图应用（一）」并进来。method 三招：去掉多的那一截再平分（qiu）；和、差藏起来了，先找出来（cang）；三个数的和差（san）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkHecha。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('hecha', v, o) }
  var TH = [['糖', '颗'], ['贴纸', '张'], ['铅笔', '支'], ['故事书', '本'], ['弹珠', '颗'], ['邮票', '张']]
  function P(a, b) { return a + ' + ' + b + ' = ' + (a + b) }
  function M(a, b) { return a + ' − ' + b + ' = ' + (a - b) }
  function sizes(d) { var b = d === 'L1' ? R(3, 9) : d === 'L2' ? R(6, 30) : R(12, 45), x = d === 'L1' ? R(2, 6) : d === 'L2' ? R(3, 15) : R(6, 30); return { b: b, a: b + x, x: x, S: 2 * b + x } }
  /* 求出两个数的两步，u 是单位 */
  function two(z, big, small, u, i) {
    return [['第 ' + i + ' 步', '去掉多的 ' + z.x + ' ' + u + '，两边就一样多：' + M(z.S, z.x) + '（' + u + '）。'], ['第 ' + (i + 1) + ' 步', '平分成两份，就是少的：' + 2 * z.b + ' ÷ 2 = ' + z.b + '（' + u + '），' + small + ' ' + z.b + ' ' + u + '。']]
  }
  function duo(z, big, u, i) { return ['第 ' + i + ' 步', big + '多 ' + z.x + ' ' + u + '：' + P(z.b, z.x) + '（' + u + '）。'] }
  function pic(z, A, B, u) { return U.barsSVG([{ l: A, s: [[z.b, ''], [Math.max(z.x, z.a / 5), '多 ' + z.x, 'd']] }, { l: B, s: [[z.b, '']] }], '一共 ' + z.S) }

  function genQiu(s) {
    var d = s.difficulty, z = sizes(d), n = U.pickTwoNames(), A = n[0], B = n[1], t = U.pick(TH), u = t[1], f = U.pick(d === 'L1' ? ['da', 'xiao', 'da'] : d === 'L2' ? ['da', 'xiao', 'shao'] : ['shao', 'geng', 'da']), q, w, ans = z.a, who = A
    if (z.S > 100) return null
    if (f === 'geng') { /* 改口：原来差几，又拿来几 */
      var k = R(3, 12)
      w = z.S - k
      if (w <= 0) return null
      return mk('qiu', { theme: f, stem: '两个书架上一共有 ' + w + ' 本书。往上层又放了 ' + k + ' 本以后，上层比下层多 ' + z.x + ' 本。下层有几本书？', ans: z.b, unit: '本', label: '下层有', suffix: '本书。', sol: [['第 1 步', '放了以后，一共有 ' + P(w, k) + '（本）。']].concat(two(z, '上层', '下层', '本', 2), [['验一验', '上层 ' + z.a + ' 本，下层 ' + z.b + ' 本，相差 ' + z.x + ' 本 ✓']]), dia: pic(z, '上层', '下层', '本'), key: f + ':' + [w, k, z.x] })
    }
    var shao = f === 'shao'
    if (f === 'xiao') { ans = z.b; who = B }
    q = A + '和' + B + '一共有 ' + z.S + ' ' + u + t[0] + '，' + (shao ? B + '比' + A + '少 ' : A + '比' + B + '多 ') + z.x + ' ' + u + '。' + who + '有几' + u + t[0] + '？'
    return mk('qiu', {
      theme: f, stem: q, ans: ans, unit: u, label: who + '有', suffix: u + t[0] + '。',
      sol: [].concat(shao ? [['想一想', B + '少 ' + z.x + ' ' + u + '，就是' + A + '多 ' + z.x + ' ' + u + '。']] : [], two(z, A, B, u, 1), who === A ? [duo(z, A, u, 3)] : [], [['验一验', P(z.a, z.b) + '，' + M(z.a, z.b) + ' ✓']]), dia: pic(z, A, B, u), key: f + ':' + z.S + ',' + z.x + u
    })
  }

  /* 和、差藏起来 */
  function genCang(s) {
    var d = s.difficulty, z = sizes(d), n = U.pickTwoNames(), A = n[0], B = n[1], t = U.pick(TH), u = t[1], f = U.pick(d === 'L1' ? ['yi', 'yi', 'ping'] : d === 'L2' ? ['tian', 'ping', 'yi'] : ['tian', 'ping', 'haiduo'])
    if (z.S > 100) return null
    if (f === 'yi') { /* 移几个一样多：差是两个 */
      var m = R(2, d === 'L1' ? 4 : 9), h = R(m + 2, d === 'L1' ? 12 : 40); z = { a: h + m, b: h - m, x: 2 * m, S: 2 * h }
      var askB = U.rand() < 0.5
      return mk('cang', { theme: f, stem: A + '和' + B + '一共有 ' + z.S + ' ' + u + t[0] + '。' + A + '给' + B + ' ' + m + ' ' + u + '，两人就一样多。原来' + (askB ? B : A) + '有几' + u + '？', ans: askB ? z.b : z.a, unit: u, label: '原来有', suffix: u + '。', sol: [['第 1 步', '给完以后一样多，每人 ' + z.S + ' ÷ 2 = ' + h + '（' + u + '）。'], ['第 2 步', askB ? B + '收到了 ' + m + ' ' + u + '才有 ' + h + ' ' + u + '，原来 ' + M(h, m) + '（' + u + '）。' : A + '给出 ' + m + ' ' + u + '还有 ' + h + ' ' + u + '，原来 ' + P(h, m) + '（' + u + '）。'], ['另一种想法', '给 ' + m + ' ' + u + '就一样多，原来差两个 ' + m + '，也就是 ' + 2 * m + ' ' + u + '，再用和、差来求。']], dia: U.barsSVG([{ l: A, s: [[z.b, ''], [Math.max(m, h / 5), m], [Math.max(m, h / 5), m, 'd']] }, { l: B, s: [[z.b, '']] }], '一共 ' + z.S), key: f + ':' + [z.S, m, askB] + u })
    }
    if (f === 'haiduo') { /* 给 m 个后还多 k 个：差 = 2m + k */
      var g = R(2, 8), k = R(1, 9); z.x = 2 * g + k; z.a = z.b + z.x; z.S = z.a + z.b
      if (z.S > 100) return null
      return mk('cang', { theme: f, stem: A + '和' + B + '一共有 ' + z.S + ' ' + u + t[0] + '。' + A + '给了' + B + ' ' + g + ' ' + u + '以后，还比' + B + '多 ' + k + ' ' + u + '。原来' + B + '有几' + u + '？', ans: z.b, unit: u, label: '原来' + B + '有', suffix: u + '。', sol: [['第 1 步', '找藏起来的差：给出 ' + g + ' ' + u + '，差就少了两个 ' + g + '。原来差 ' + g + ' + ' + g + ' + ' + k + ' = ' + z.x + '（' + u + '）。']].concat(two(z, A, B, u, 2)), dia: pic(z, A, B, u), key: f + ':' + [z.S, g, k] + u })
    }
    if (f === 'ping') { /* 平均每人几个 */
      if (z.S % 2) return null
      var v = z.S / 2
      return mk('cang', { theme: f, stem: A + '和' + B + '平均每人有 ' + v + ' ' + u + t[0] + '，' + A + '比' + B + '多 ' + z.x + ' ' + u + '。' + A + '有几' + u + '？', ans: z.a, unit: u, label: A + '有', suffix: u + '。', sol: [['第 1 步', '找藏起来的和：平均每人 ' + v + ' ' + u + '，两人一共 ' + P(v, v) + '（' + u + '）。']].concat(two(z, A, B, u, 2), [duo(z, A, u, 4)]), dia: pic(z, A, B, u), key: f + ':' + [v, z.x] + u })
    }
    /* 几天一共 */
    var day = R(2, d === 'L2' ? 3 : 5), y = U.pick([['看书', '页', '看'], ['写大字', '个', '写'], ['练跳绳', '下', '跳'], ['做口算', '道', '做']]), T = z.S * day, X = z.x
    if (T > (d === 'L2' ? 120 : 200)) return null
    return mk('cang', { theme: f, stem: A + '和' + B + '一起' + y[0] + '，' + day + ' 天一共' + y[2] + '了 ' + T + ' ' + y[1] + '。每人每天' + y[2] + '的' + y[1] + '数不变，' + A + '每天比' + B + '多' + y[2] + ' ' + X + ' ' + y[1] + '。' + B + '每天' + y[2] + '几' + y[1] + '？', ans: z.b, unit: y[1], label: B + '每天' + y[2], suffix: y[1] + '。', sol: [['第 1 步', '「多 ' + X + ' ' + y[1] + '」说的是一天，先求两人一天一共几' + y[1] + '：' + T + ' ÷ ' + day + ' = ' + z.S + '（' + y[1] + '）。']].concat(two(z, A, B, y[1], 2), [['小心陷阱', '不能拿 ' + day + ' 天的和去减 1 天的差。']]), dia: pic(z, A, B, y[1]), key: f + ':' + [T, day, X] + y[1] })
  }

  /* 三个数 */
  function genSan(s) {
    var d = s.difficulty, c = d === 'L1' ? R(3, 9) : d === 'L2' ? R(4, 10) : R(5, 20), p = R(d === 'L1' ? 1 : 2, d === 'L1' ? 5 : 9), q = d === 'L1' ? 0 : R(1, 9), t = U.pick([['班', '人'], ['筐', '个苹果'], ['盒', '支粉笔']]), N = ['一' + t[0], '二' + t[0], '三' + t[0]], u = t[1].charAt(0), f = d === 'L1' ? U.pick(['yi', 'er']) : d === 'L2' ? U.pick(['lian', 'er']) : U.pick(['lian', 'zhong'])
    N = t[0] === '班' ? ['一组', '二组', '三组'] : ['第一' + t[0], '第二' + t[0], '第三' + t[0]]
    if (t[0] === '班') u = '人'
    var a, b, st, sol, S, ask, say
    if (f === 'yi') { a = c + p; b = c; S = a + b + c; say = N[0] + '比' + N[1] + '多 ' + p + ' ' + u + '，' + N[1] + '和' + N[2] + '一样多'; sol = [['第 1 步', '去掉' + N[0] + '多的 ' + p + ' ' + u + '，三份就一样多：' + M(S, p) + '（' + u + '）。'], ['第 2 步', 3 * c + ' ÷ 3 = ' + c + '（' + u + '），这是' + N[2] + '。']] }
    if (f === 'er') { a = c + p; b = c + p; S = a + b + c; say = N[0] + '和' + N[1] + '一样多，都比' + N[2] + '多 ' + p + ' ' + u; sol = [['第 1 步', '两份各多 ' + p + ' ' + u + '，都去掉：' + S + ' − ' + p + ' − ' + p + ' = ' + 3 * c + '（' + u + '）。'], ['第 2 步', 3 * c + ' ÷ 3 = ' + c + '（' + u + '），这是' + N[2] + '。']] }
    if (f === 'lian') { b = c + q; a = b + p; S = a + b + c; say = N[0] + '比' + N[1] + '多 ' + p + ' ' + u + '，' + N[1] + '比' + N[2] + '多 ' + q + ' ' + u; sol = [['第 1 步', '都和最少的' + N[2] + '比：' + N[1] + '多 ' + q + ' ' + u + '，' + N[0] + '多 ' + P(q, p) + '（' + u + '）。'], ['第 2 步', '都去掉多的：' + S + ' − ' + q + ' − ' + (p + q) + ' = ' + 3 * c + '（' + u + '），正好是 3 份一样多。'], ['第 3 步', 3 * c + ' ÷ 3 = ' + c + '（' + u + '），这是' + N[2] + '。']] }
    if (f === 'zhong') { if (p === q) return null; b = c + q; a = c + p; S = a + b + c; say = N[0] + '比' + N[2] + '多 ' + p + ' ' + u + '，' + N[1] + '比' + N[2] + '多 ' + q + ' ' + u; sol = [['第 1 步', '两份都和' + N[2] + '比，把多的都去掉：' + S + ' − ' + p + ' − ' + q + ' = ' + 3 * c + '（' + u + '）。'], ['第 2 步', 3 * c + ' ÷ 3 = ' + c + '（' + u + '），这是' + N[2] + '。']] }
    ask = U.pick([0, 2, 2]); if (S > 90) return null
    if (ask === 0) sol.push(['再加', N[0] + '比它多 ' + (a - c) + ' ' + u + '：' + P(c, a - c) + '（' + u + '）。'])
    sol.push(['验一验', a + ' + ' + b + ' + ' + c + ' = ' + S + ' ✓'])
    function seg(x) { return x > c ? [[c, ''], [Math.max(x - c, a / 5), '多 ' + (x - c), 'd']] : [[c, '']] }
    return mk('san', { theme: f, stem: N.join('、') + '一共有 ' + S + ' ' + t[1] + '，' + say + '。' + N[ask] + '有几' + (t[0] === '班' ? '人' : u) + '？', ans: [a, b, c][ask], unit: u, label: N[ask] + '有', suffix: u + '。', sol: sol, dia: U.barsSVG([{ l: N[0], s: seg(a) }, { l: N[1], s: seg(b) }, { l: N[2], s: seg(c) }], '一共 ' + S), key: f + ':' + [S, p, q, ask] + u })
  }

  var TOPIC = {
    id: 'hecha',
    no: '06',
    stage: 'L2B',
    name: '和差问题',
    lesson: {
      v2: true,
      type: 'method',
      title: '和差问题 · 方法讲解',
      goal: '知道两个数一共多少、相差多少，会画线段图求出每个数；和、差藏起来了也能找出来。',
      think: { q: '两个数的和是 20，差是 7，这两个数会是整数吗？', a: '不会。去掉多的 7，剩下 13，13 分不成两个一样的整数。和与差必须同是奇数，或者同是偶数。' },
      sections: [
        { kind: 'hook', paras: ['小明和小红一共有 14 颗糖，小明比小红多 4 颗。两人各有几颗？', '不能直接平分，因为两人不一样多。要是先把多的 4 颗拿走呢？'], figHTML: U.barsSVG([{ l: '小明', s: [[5, ''], [4, '多 4', 'd']] }, { l: '小红', s: [[5, '']] }], '一共 14') },
        { kind: 'move', name: '去掉多的，再平分', tip: '拿走多出来的那一截，两边就一样长。', steps: ['画两条线段，把多的一截画成虚线。', '一共的 − 多的，剩下两份一样多。', '÷ 2 得到少的，再加上多的，就是多的那个。'], pitfall: '先减再除，得到的是少的那个，别答反了。', figHTML: U.barsSVG([{ l: '多的', s: [[5, '5'], [4, '4', 'd']] }, { l: '少的', s: [[5, '5']] }], '14 − 4 = 10'), variants: ['qiu'] },
        { kind: 'move', name: '和、差藏起来了，先找出来', tip: '「平均每人 9 个」，两人一共就是 18 个。', steps: ['几天一共：先除以天数，变成一天的和。', '平均每人几个：乘人数，求出和。', '给几个就一样多：差是两个「几」。', '找到和、差，再去掉多的平分。'], pitfall: '和是几天的，差是一天的，要先变成一样。', variants: ['cang'] },
        { kind: 'move', name: '三个数，都和最少的比', tip: '把两个多的都变成和最少的一样。', steps: ['找出最少的那个，另外两个各比它多几。', '一共的减去所有多出来的，剩下 3 份一样多。', '÷ 3 得到最少的，再往上加。'], pitfall: '「甲比乙多 2，乙比丙多 3」，甲比丙多的是 2 + 3 = 5。', figHTML: U.barsSVG([{ l: '甲', s: [[5, ''], [3, '3', 'd'], [2, '2', 'd']] }, { l: '乙', s: [[5, ''], [3, '3', 'd']] }, { l: '丙', s: [[5, '']] }]), variants: ['san'] },
        { kind: 'pick', rows: [['两个数，知道一共和相差', '去掉多的，再平分', ['qiu']], ['说平均、几天一共、给几个一样多', '和、差藏起来了，先找出来', ['cang']], ['三个数的和差', '三个数，都和最少的比', ['san']]] },
        { kind: 'chant', chant: '和里先把差减掉，平均分开得少的；再把多的加回来，和差问题就解开。' }
      ]
    },
    variants: [
      { id: 'qiu', setting: 'vHchQiu', label: '知道和与差', idea: '从一共里减去多出来的，剩下两份一样多，除以 2 就是少的那个。', gen: U.retry(genQiu) },
      { id: 'cang', setting: 'vHchCang', label: '藏起来的和与差', idea: '平均数乘人数得和，几天一共先除以天数，给几个就一样多说明差是两个几。', gen: U.retry(genCang) },
      { id: 'san', setting: 'vHchSan', label: '三个数的和差', idea: '另外两个都和最少的比，减去所有多出来的，剩下 3 份一样多。', gen: U.retry(genSan) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '和差问题练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.hecha = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
