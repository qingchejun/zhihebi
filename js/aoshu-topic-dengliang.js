/**
 * 知识点「等量代换」（method 两招，2026-12-23 换新版讲解页；笔记 docs/xes-1ji/老课重做-等量代换和趣味陷阱题.md）：
 *   第一招 一个换几个：有几个大的就换几回，换出来的加起来；倒着换就看里面有几个几（one）；
 *   第二招 一层一层换：没有直接换的话，找中间那座桥（two）。
 * 原来的「符号代换（○△ 求值）」和「数字谜问题」重复，去掉了。
 * 「几个换几个」「还要再放几个」「盘里有两样」在「等量代换（补充）」，这里不出。
 * key = one:形式:每个换几个,大的几个；two:形式:p,q,大的几个。形式 fwd 大换小、back 小换大。
 * tools/check-aoshu-gen.js 的 checkDengliang 从题干读数独立重算。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util

  /* 一样东西：n 名字、u 量词、s 图里的短名 */
  function T(n, u, s) { return { n: n, u: u, s: s || n } }
  /* say(a, b)：「a 和 b 可以互换」怎么说；ask(x)：问句里「x 和几……」的两种动词 */
  var WEIGHT = { say: function (a, b) { return a + '和 ' + b + '一样重' }, v: '和', end: '一样重' }
  var SAME = { say: function (a, b) { return a + '和 ' + b + '一样多' }, v: '和', end: '一样多' }
  var SWAP = { say: function (a, b) { return a + '和 ' + b + '可以互相换' }, v: '能换', end: '' }

  /* 一个换几个：[大的, 小的, 说法] */
  var PAIRS = [
    [T('西瓜', '个'), T('苹果', '个'), WEIGHT],
    [T('菠萝', '个'), T('橘子', '个'), WEIGHT],
    [T('冬瓜', '个'), T('萝卜', '个'), WEIGHT],
    [T('大书包', '个'), T('文具盒', '个'), WEIGHT],
    [T('大南瓜', '个'), T('土豆', '个'), WEIGHT],
    [T('星星', '颗'), T('小红花', '朵'), SWAP],
    [T('大贴纸', '张'), T('小贴纸', '张'), SWAP]
  ]
  /* 一层一层换：[大, 中, 小, 说法]；猫那条排第一，换 4 只以上的兔就不像了，genTwo 里跳过 */
  var CHAINS = [
    [T('猫', '只'), T('兔', '只'), T('小鸡', '只'), WEIGHT],
    [T('西瓜', '个'), T('菠萝', '个'), T('苹果', '个'), WEIGHT],
    [T('水', '桶', '桶'), T('水', '瓶', '瓶'), T('水', '杯', '杯'), SAME],
    [T('奖状', '张'), T('星星', '颗'), T('小红花', '朵'), SWAP]
  ]
  var CAP = { L1: 12, L2: 20, L3: 30 }

  function c(n, t) { return n + ' ' + t.u + t.n }
  function rep(n, k) { var a = []; for (var i = 0; i < k; i++) a.push(n); return a.join(' + ') }

  /* ---------- 图：一个方框换成一堆小圆圈；两层的中间多一排方框 ---------- */
  function f1(n) { return +n.toFixed(1) }
  function dots(cx, y, n) {
    var s = '', per = n > 4 ? 3 : n
    if (n === 4) per = 2
    for (var i = 0; i < n; i++) {
      var row = Math.floor(i / per), inRow = Math.min(per, n - row * per)
      s += '<circle cx="' + f1(cx + (i % per - (inRow - 1) / 2) * 9) + '" cy="' + (y + row * 9) + '" r="3.6" fill="#fff" stroke="#000" stroke-width="1"/>'
    }
    return s
  }
  function box(cx, y, t) {
    var w = Math.max(18, t.length * 9 + 7)
    return '<rect x="' + f1(cx - w / 2) + '" y="' + y + '" width="' + w + '" height="14" rx="3" fill="#eee" stroke="#000" stroke-width="1"/><text x="' + f1(cx) + '" y="' + (y + 10.3) + '" font-size="9" text-anchor="middle">' + t + '</text>'
  }
  function link(x1, y1, x2, y2) { return '<path d="M' + f1(x1) + ' ' + y1 + 'L' + f1(x2) + ' ' + y2 + '" stroke="#000" stroke-width="0.9"/>' }
  /* o = { big, mid?, small, m 几个大的（有 mid 时只画 1 个大的）, p 换几个中间的, q 每个换几个小的 } */
  function treeSVG(o, style) {
    var n = o.mid ? o.p : o.m, label = o.mid ? o.mid : o.big
    var u = Math.max(34, label.length * 9 + 13), W = Math.max(n * u + 6, 120), x0 = (W - n * u) / 2, y = 1, s = ''
    var X = []
    for (var i = 0; i < n; i++) X.push(x0 + (i + 0.5) * u)
    if (o.mid) {
      s += box(W / 2, y, o.big)
      X.forEach(function (x) { s += link(W / 2, 15, x, 25) })
      y = 25
    }
    X.forEach(function (x) { s += box(x, y, label) + link(x, y + 14, x, y + 21) + dots(x, y + 26, o.q) })
    var rows = Math.ceil(o.q / (o.q === 4 ? 2 : o.q > 4 ? 3 : o.q)), H = y + 26 + rows * 9 + 8
    s += '<text x="' + W / 2 + '" y="' + (H - 1.5) + '" font-size="7.5" text-anchor="middle">○ 是' + o.small + '</text>'
    return '<svg style="' + style + '" viewBox="0 0 ' + f1(W) + ' ' + H + '" width="' + f1(W * 1.7) + '" height="' + f1(H * 1.7) + '">' + s + '</svg>'
  }
  function treeDiagram(o) {
    return '<div class="sol-diagram">' + treeSVG(o, 'height:' + (o.mid ? 20 : 14) + 'mm;width:auto') + '</div>'
  }

  /* 问句和答句：fwd「m 个大的 → 几个小的」，back「N 个小的 → 几个大的」 */
  function ask(R, from, to) {
    return from + (R === SWAP ? '能换几' : '和几') + to.u + to.n + R.end + '？'
  }
  function done(R, q, from, to, ans) {
    q.unit = to.u
    q.ansLabel = '答：' + from + R.v
    q.ansSuffix = to.u + to.n + R.end + '。'
    q.answer = ans
    q.solution.push({ tag: '答', text: from + R.v + ' ' + ans + ' ' + to.u + to.n + R.end + '。' })
    return q
  }

  /* ---------------- ①一个换几个 ---------------- */
  function genOne(s) {
    var d = s.difficulty || 'L1'
    var form = U.rand() < (d === 'L1' ? 0.35 : 0.5) ? 'back' : 'fwd'
    var r = U.randInt(2, d === 'L1' ? 4 : 6)
    var m = U.randInt(2, d === 'L1' ? 4 : d === 'L2' ? 5 : 6)
    var N = r * m
    if (N > CAP[d]) return null
    var P = U.pick(PAIRS), A = P[0], B = P[1], R = P[2]
    var q = { topic: 'dengliang', variant: 'one', theme: form, stem: R.say(c(1, A), c(r, B)) + '。', key: 'one:' + form + ':' + r + ',' + m }
    if (form === 'fwd') {
      q.stem += ask(R, c(m, A), B)
      q.diagramHTML = treeDiagram({ big: A.s, small: B.s, m: m, q: r })
      q.solution = [
        { tag: '想一想', text: '1 ' + A.u + A.n + '换 ' + c(r, B) + '，有 ' + c(m, A) + '，就换 ' + m + ' 回。' },
        { tag: '列算式', text: rep(r, m) + ' = ' + N + '（' + B.u + '）。' },
        { tag: '验一验', text: '倒回去：' + c(N, B) + '，每 ' + r + ' ' + B.u + '换回 1 ' + A.u + A.n + '，正好 ' + m + ' ' + A.u + ' ✓' }
      ]
      return done(R, q, c(m, A), B, N)
    }
    q.stem += ask(R, c(N, B), A)
    q.diagramHTML = treeDiagram({ big: A.s, small: B.s, m: m, q: r })
    q.solution = [
      { tag: '想一想', text: '这回是小的换大的：每 ' + c(r, B) + '换 1 ' + A.u + A.n + '，看看 ' + N + ' 里面有几个 ' + r + '。' },
      { tag: '列算式', text: rep(r, m) + ' = ' + N + '，正好 ' + m + ' 个 ' + r + '。' },
      { tag: '小心陷阱', text: '小的换大的，换来的' + A.n + '比' + B.n + '少，不能再用加法越换越多。' }
    ]
    return done(R, q, c(N, B), A, m)
  }

  /* ---------------- ②一层一层换 ---------------- */
  function genTwo(s) {
    var d = s.difficulty || 'L1'
    var form = d === 'L3' && U.rand() < 0.45 ? 'back' : 'fwd'
    var p = U.randInt(2, 5), r = U.randInt(2, 5), one = p * r
    var k = d === 'L1' ? 1 : d === 'L2' ? U.randInt(1, 2) : U.randInt(2, 3)
    var N = one * k
    if (one > 12 || N > CAP[d]) return null
    var C = U.pick(p > 3 ? CHAINS.slice(1) : CHAINS), A = C[0], M = C[1], B = C[2], R = C[3]
    /* 水三样名字一样，说「瓶」「杯」才分得清 */
    function nm(t) { return t.s === t.n ? t.n : t.u + '装' + t.n }
    var q = {
      topic: 'dengliang', variant: 'two', theme: form,
      stem: R.say(c(1, A), c(p, M)) + '，' + R.say(c(1, M), c(r, B)) + '。',
      diagramHTML: treeDiagram({ big: A.s, mid: M.s, small: B.s, p: p, q: r }),
      key: 'two:' + form + ':' + p + ',' + r + ',' + k,
      solution: [
        { tag: '想一想', text: '没有一句话说' + nm(A) + '直接换几' + B.u + B.n + '。中间的' + nm(M) + '是座桥，一层一层换。' },
        { tag: '第 1 步', text: c(1, A) + '换成 ' + c(p, M) + '。' },
        { tag: '第 2 步', text: '每' + M.u + (nm(M) === M.n ? M.n : '') + '再换 ' + c(r, B) + '：' + rep(r, p) + ' = ' + one + '（' + B.u + '），' + c(1, A) + '换 ' + c(one, B) + '。' }
      ]
    }
    if (form === 'back') {
      q.stem += ask(R, c(N, B), A)
      q.solution.push({ tag: '第 3 步', text: '看 ' + N + ' 里面有几个 ' + one + '：' + rep(one, k) + ' = ' + N + '，正好 ' + k + ' 个 ' + one + '。' })
      return done(R, q, c(N, B), A, k)
    }
    q.stem += ask(R, c(k, A), B)
    if (k > 1) q.solution.push({ tag: '第 3 步', text: c(k, A) + '：' + rep(one, k) + ' = ' + N + '（' + B.u + '）。' })
    else if (p + r !== one) q.solution.push({ tag: '小心陷阱', text: '别把 ' + p + ' 和 ' + r + ' 加起来：是 ' + p + ' ' + M.u + (nm(M) === M.n ? M.n : '') + '，每' + M.u + '都换 ' + r + ' ' + B.u + '。' })
    return done(R, q, c(k, A), B, N)
  }

  var FIG = 'height:20mm;width:auto'
  var DENGLIANG = {
    id: 'dengliang',
    no: '21',
    stage: 'L1',
    name: '等量代换',
    lesson: {
      v2: true,
      type: 'method',
      title: '等量代换 · 方法讲解',
      goal: '知道一样重的东西能互相换；会一个换几个，也会借中间那座桥一层一层换。',
      think: {
        q: '1 只小狗和 2 只猫一样重，1 只猫和 2 只兔一样重，1 只兔和 3 只小鸡一样重。1 只小狗和几只小鸡一样重？',
        a: '12 只。一层一层换：1 只小狗 = 2 只猫；2 只猫 = 2 + 2 = 4 只兔；4 只兔 = 3 + 3 + 3 + 3 = 12 只小鸡。'
      },
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '天平左边放 1 个西瓜，右边放 3 个苹果，平了：它们一样重。把西瓜拿走，换上 3 个苹果，天平还平吗？',
            '还平！一样重（一样多）的东西可以互相换，这就叫「等量代换」。'
          ],
          figHTML: treeSVG({ big: '西瓜', small: '苹果', m: 1, q: 3 }, 'height:15mm;width:auto')
        },
        {
          kind: 'move',
          name: '一个换几个',
          tip: '看清 1 个大的换几个小的，有几个大的就换几回。',
          steps: [
            '找到那句话：1 个西瓜和 3 个苹果一样重。',
            '2 个西瓜，一个一个换：3 + 3 = 6 个苹果。',
            '倒着换：9 个苹果换几个西瓜？看 9 里面有几个 3，3 + 3 + 3 = 9，换 3 个。'
          ],
          pitfall: '先看是大的换小的，还是小的换大的：大换小，越换越多；小换大，越换越少。',
          figHTML: treeSVG({ big: '西瓜', small: '苹果', m: 2, q: 3 }, 'height:15mm;width:auto'),
          variants: ['one']
        },
        {
          kind: 'move',
          name: '一层一层换',
          tip: '没有一句话能直接换，就找两句话里都有的那一样：它是桥。',
          steps: [
            '找桥：1 只猫换 2 只兔，1 只兔换 3 只小鸡，兔是桥。',
            '第一层：1 只猫换成 2 只兔。',
            '第二层：每只兔再换 3 只小鸡，3 + 3 = 6 只。'
          ],
          pitfall: '2 和 3 不能直接加：是 2 只兔，每只都要换成 3 只小鸡。',
          figHTML: treeSVG({ big: '猫', mid: '兔', small: '小鸡', p: 2, q: 3 }, FIG),
          variants: ['two']
        },
        {
          kind: 'pick',
          rows: [
            ['只有一句话，问的两样都在这句话里', '一个换几个', ['one']],
            ['有两句话，问的两样不在同一句里', '一层一层换', ['two']]
          ]
        },
        { kind: 'chant', chant: '一个换几个，先要看清楚；中间有座桥，一层一层换。' }
      ]
    },
    variants: [
      {
        id: 'one',
        setting: 'vDlOne',
        label: '一个换几个',
        idea: '先看清 1 个大的能换几个小的：大的换小的，有几个就换几回、加起来；小的换大的，看里面有几个几。',
        lessonOk: function (q) { return q.theme === 'fwd' },
        gen: genOne
      },
      {
        id: 'two',
        setting: 'vDlTwo',
        label: '一层一层换',
        idea: '中间那样东西是座桥：先把大的换成中间的，再把每个中间的换成最小的，最后数最小的一共几个。',
        lessonOk: function (q) { return q.theme === 'fwd' },
        gen: genTwo
      }
    ],
    generate: function (s) {
      return U.generateFrom(DENGLIANG.variants, s)
    },
    titleFor: function (s) {
      return '等量代换练习'
    }
  }

  DENGLIANG._test = { treeSVG: treeSVG }
  root.SumSum.aoshu.topics.dengliang = DENGLIANG
  root.SumSum.aoshu.topicList.push(DENGLIANG)
})(typeof window !== 'undefined' ? window : globalThis)
