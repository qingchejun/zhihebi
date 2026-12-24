/**
 * 知识点「倒推法：乘除和一半少几」（二年级上 10，对照学而思秘籍 3 级第 18 讲例 1、2、4～6；拆题笔记 docs/l2/二上-10-倒推法乘除和一半少几.md）。
 * 旧课「还原问题初步」翻新，id 不变。一下「倒推法」讲过加减倒推、一半、一半多几，这里讲带 × ÷ 的一串和一半少几、放回几个。
 * method 两招：从后往前，反着算（chuan 箭头图、story 年龄和猜数）；先退零头，再翻倍（ban 一半少几、fang 拿一半放回几个）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkHuanyuan（从答案正着走一遍，或逐个数试）。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('huanyuan', v, o) }
  var INV = { '+': '−', '−': '+', '×': '÷', '÷': '×' }
  function calc(a, op, b) { return op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : a / b }

  /* 箭头图：vals 每个框里写什么（'' 空着，★ 是要求的），ops 每步写在箭头上；back 画倒回去的箭头 */
  function flow(vals, ops, back) {
    var W = 62, s = '', H = back ? 62 : 42
    vals.forEach(function (v, i) {
      var x = i * W + 2
      s += '<rect x="' + x + '" y="16" width="30" height="22" rx="4" fill="#fff" stroke="#000" stroke-width="1.4"/>'
      if (v !== '') s += '<text x="' + (x + 15) + '" y="32" font-size="13" text-anchor="middle">' + v + '</text>'
      if (i < ops.length) {
        s += '<path d="M' + (x + 32) + ' 27h25m-5 -3.5l5 3.5l-5 3.5" fill="none" stroke="#000" stroke-width="1.3"/><text x="' + (x + 45) + '" y="19" font-size="11.5" text-anchor="middle">' + ops[i][0] + ' ' + ops[i][1] + '</text>'
        if (back) s += '<path d="M' + (x + 59) + ' 44h-27m5 -3.5l-5 3.5l5 3.5" fill="none" stroke="#000" stroke-width="1.1" stroke-dasharray="3 2"/><text x="' + (x + 45) + '" y="58" font-size="11.5" text-anchor="middle">' + INV[ops[i][0]] + ' ' + ops[i][1] + '</text>'
      }
    })
    return U.svgBox((vals.length - 1) * W + 36, H, 'fig-e2', 1.35, s)
  }

  /* 从 x 出发随机走 n 步：乘除在口诀里，得数 1～100，相邻两步不互相抵消；至少一步乘或除 */
  function walk(x, n) {
    var v = [x], ops = [], i, md = 0
    for (i = 0; i < n; i++) {
      var c = v[i], can = []
      if (c <= 9) can.push('×', '×')
      if (c > 5) can.push('−')
      if (c < 85) can.push('+')
      for (var k = 2; k <= 9; k++) if (c % k === 0 && c / k <= 9 && c / k > 1) { can.push('÷', '÷'); break }
      var op = U.pick(can), b
      if (i && (op === INV[ops[i - 1][0]] || op === ops[i - 1][0])) return null
      if (op === '×') b = R(2, 9)
      else if (op === '÷') { var ds = []; for (k = 2; k <= 9; k++) if (c % k === 0 && c / k <= 9 && c / k > 1) ds.push(k); b = U.pick(ds) }
      else b = op === '+' ? R(2, Math.min(20, 99 - c)) : R(2, Math.min(20, c - 2))
      if (op === '×' || op === '÷') md++
      ops.push([op, b]); v.push(calc(c, op, b))
    }
    return md && v[n] <= 100 ? { v: v, ops: ops } : null
  }
  function backLines(w) {
    var out = []
    for (var i = w.ops.length - 1; i >= 0; i--) out.push(w.v[i + 1] + ' ' + INV[w.ops[i][0]] + ' ' + w.ops[i][1] + ' = ' + w.v[i])
    return out
  }
  function genChuan(s) {
    var d = s.difficulty, n = d === 'L1' ? R(2, 3) : d === 'L2' ? R(3, 4) : 5, w = walk(R(2, d === 'L1' ? 9 : 40), n)
    if (!w) return null
    var blank = w.v.map(function (x, i) { return i === 0 ? '★' : i === n ? x : '' })
    return mk('chuan', {
      stem: '★ 是几？', fig: flow(blank, w.ops), ans: w.v[0], label: '★ 是', work: '倒着算',
      sol: [
        ['想一想', '最后一个数知道了，从后往前走。走回去时，加变减、减变加、乘变除、除变乘。'],
        ['倒着算', backLines(w).join('，') + '。'],
        ['验一验', '从 ' + w.v[0] + ' 正着走：' + w.v.slice(1).join('、') + '，最后是 ' + w.v[n] + ' ✓']
      ], dia: flow(w.v, w.ops, true), key: w.v[0] + ';' + w.ops.map(function (o) { return o.join('') }).join(';')
    })
  }
  function genStory(s) {
    var d = s.difficulty, n = d === 'L1' ? 2 : d === 'L2' ? 3 : 4, form = U.pick(['kid', 'old', 'num']), x = form === 'kid' ? R(6, 12) : form === 'old' ? R(58, 80) : R(2, 60), w = walk(x, n), A = U.pick(U.NAMES)
    if (!w) return null
    var say = { '+': '加上 ', '−': '减去 ', '×': '乘 ', '÷': '除以 ' }
    var chain = w.ops.map(function (o, i) { return (i ? '再' : '') + say[o[0]] + o[1] }).join('，') + '，正好是 ' + w.v[n]
    var stem = form === 'num' ? A + '心里想了一个数，把它' + chain + '。' + A + '想的数是几？' : form === 'kid' ? '老师问' + A + '几岁，' + A + '说：「把我的岁数' + chain + '。」' + A + '几岁？' : '小朋友问爷爷多大年纪，爷爷说：「把我的岁数' + chain + '。」爷爷几岁？'
    return mk('story', {
      theme: form, stem: stem, ans: x, unit: form === 'num' ? '' : '岁', label: form === 'num' ? A + '想的数是' : (form === 'kid' ? A : '爷爷') + '今年', suffix: form === 'num' ? '。' : '岁。', work: '倒着算',
      sol: [
        ['想一想', '按说的顺序画成一串，从最后的 ' + w.v[n] + ' 往回走，每一步都反着算。'],
        ['倒着算', backLines(w).join('，') + '。'],
        ['小心陷阱', '顺序也要倒过来：最后做的「' + w.ops[n - 1].join(' ') + '」最先还原。']
      ], dia: flow(w.v.map(function (v, i) { return i === 0 ? '★' : v }), w.ops, true), key: form + ':' + x + ';' + w.ops.map(function (o) { return o.join('') }).join(';')
    })
  }

  /* ---------- 一半少几 ---------- */
  /* 每一步拿走「一半少 p」（p 为正）、「一半多 −p」或正好一半：剩下 = 一半 + p。从剩下往回：先减 p，再翻倍 */
  function backHalf(left, ps) {
    var x = left, steps = [], v = [left]
    for (var i = ps.length - 1; i >= 0; i--) {
      var h = x - ps[i]
      if (h < 1) return null
      steps.push([x, ps[i], h, 2 * h]); x = 2 * h; v.unshift(x)
    }
    return x <= 100 ? { x: x, steps: steps, v: v } : null
  }
  function halfLines(b, names) {
    var n = b.steps.length
    return b.steps.map(function (t, i) {
      var p = t[1], way = p > 0 ? '一半是 ' + t[0] + ' − ' + p + ' = ' + t[2] : p < 0 ? '一半是 ' + t[0] + ' + ' + -p + ' = ' + t[2] : '一半就是 ' + t[2]
      return [n > 1 ? names[n - 1 - i] + '以前' : '倒着算', way + '，两个一半是 ' + t[2] + ' + ' + t[2] + ' = ' + t[3] + '。']
    })
  }
  function genBan(s) {
    var d = s.difficulty, k = d === 'L1' ? 1 : d === 'L2' ? 2 : 3, ps = [], i
    for (i = 0; i < k; i++) ps.push(d === 'L1' ? R(1, 6) : U.pick([R(1, 5), R(1, 5), -R(1, 4), 0]))
    if (!ps.some(function (p) { return p > 0 })) return null
    var b = backHalf(R(d === 'L3' ? 3 : 6, 20), ps)
    if (!b || b.x < 10) return null
    var W = U.pick([
      { h: '一筐苹果', u: '个', a: ['上午卖掉', '下午卖掉', '晚上卖掉'], q: '这筐苹果原来有几个？', l: '原来有' },
      { h: '一本书', u: '页', a: ['第一天看了', '第二天看了', '第三天看了'], q: '这本书一共有几页？', l: '一共有' },
      { h: '妈妈买来一些饺子皮', u: '张', a: ['先用掉', '接着用掉', '后来又用掉'], q: '原来有几张？', l: '原来有' },
      { h: '一根彩带', u: '分米', a: ['第一次剪去', '第二次剪去', '第三次剪去'], q: '彩带原来长几分米？', l: '原来长' }
    ])
    var txt = ps.map(function (p, j) { return W.a[j] + (j ? '剩下的' : '全部的') + '一半' + (p > 0 ? '少 ' + p + ' ' + W.u : p < 0 ? '多 ' + -p + ' ' + W.u : '') }).join('，')
    return mk('ban', {
      stem: W.h + '，' + txt + '，还剩 ' + b.steps[0][0] + ' ' + W.u + '。' + W.q, ans: b.x, unit: W.u, label: W.l, suffix: W.u + '。', work: '倒着算',
      sol: [['想一想', '从剩下的往回想。拿走的比一半少几，留下的就比一半多几：要先把多的减掉，才是一半。' + (ps.some(function (p) { return p < 0 }) ? '拿走的比一半多几，留下的就比一半少几，要先加上。' : '')]].concat(halfLines(b, W.a), [['验一验', '正着走一遍：' + b.v.join(' → ') + ' ✓']]),
      key: ps.join(',') + ':' + b.steps[0][0]
    })
  }
  function genFang(s) {
    var d = s.difficulty, k = d === 'L1' ? R(1, 2) : d === 'L2' ? R(2, 3) : R(3, 4), p = R(1, d === 'L1' ? 2 : 3), ps = []
    for (var i = 0; i < k; i++) ps.push(p)
    var b = backHalf(R(p + 1, d === 'L1' ? 15 : 9), ps)
    if (!b || b.x < 6 || b.v[0] === b.v[1]) return null
    var it = U.pick([['一盒巧克力', '颗', '巧克力'], ['一袋弹珠', '颗', '弹珠'], ['一盒卡片', '张', '卡片']]), A = U.pick(U.NAMES), cn = ['', '一', '两', '三', '四'][k], nm = ['第一次', '第二次', '第三次', '第四次']
    return mk('fang', {
      stem: it[0] + '，' + A + (k > 1 ? '每次' : '') + '拿出' + (k > 1 ? '盒里'.replace('盒', it[0].charAt(1)) + '的' : '') + '一半，再放回 ' + p + ' ' + it[1] + (k > 1 ? '，这样拿了' + cn + '次' : '') + '，' + it[0].charAt(1) + '里还有 ' + b.steps[0][0] + ' ' + it[1] + '。原来有几' + it[1] + '？',
      ans: b.x, unit: it[1], label: '原来有', suffix: it[1] + it[2] + '。', work: '倒着算',
      sol: [['想一想', '最后做的是「放回 ' + p + '」，倒回去就先拿走 ' + p + ' ' + it[1] + '，剩下的正好是一半，再翻成两个一半。']].concat(halfLines(b, nm), [['小心陷阱', '先减 ' + p + '、再翻倍。要是先翻倍再减 ' + p + '，就错了。']]),
      key: p + 'x' + k + ':' + b.steps[0][0]
    })
  }

  var TOPIC = {
    id: 'huanyuan',
    no: '10',
    stage: 'L2A',
    name: '倒推法：乘除和一半少几',
    lesson: {
      v2: true,
      type: 'method',
      title: '倒推法 · 方法讲解',
      goal: '一串加减乘除，会从后往前反着算；碰到「一半少几」「放回几个」，会先退零头、再翻倍。',
      think: {
        q: '一壶酒，每到一家店，就加到两壶那么多；每看见一次花，就喝掉 8 两。这样三次，正好喝光。壶里原来有几两酒？',
        a: '7 两。从 0 倒着走：0 + 8 = 8，一半是 4；4 + 8 = 12，一半是 6；6 + 8 = 14，一半是 7。'
      },
      sections: [
        {
          kind: 'hook',
          paras: ['一年级我们学过倒推法：加了的减回去，减了的加回来。', '今天箭头上多了乘和除。一个数先乘 3，再减 4，得 11。这个数是几？乘 3 倒回去该怎么算？'],
          figHTML: flow(['★', '', 11], [['×', 3], ['−', 4]])
        },
        {
          kind: 'move',
          name: '从后往前，反着算',
          tip: '走回去的路，每一步都反着来。',
          steps: ['把一步一步画成箭头，最后的数写在最右边。', '从最右边往回走，最后一步最先还原。', '加变减，减变加，乘变除，除变乘。'],
          pitfall: '不光符号要反，顺序也要反。先脱鞋再脱袜子，穿回去就要先穿袜子。',
          figHTML: flow([5, 15, 11], [['×', 3], ['−', 4]], true),
          variants: ['chuan', 'story']
        },
        {
          kind: 'move',
          name: '先退零头，再翻倍',
          tip: '拿走的比一半少几个，留下的就比一半多几个。',
          steps: ['看剩下的数比一半多几：一半少 3，剩下的多 3；放回 1，剩下的多 1。', '先把多的减掉，得到正好一半。', '两个一半合起来，就是拿之前的数。'],
          pitfall: '「一半少 3」倒回去是减 3，不是加 3：少拿的 3 个留在了剩下的里面。',
          figHTML: U.rowsSVG([['拿走', 'xxxx', '一半少 2'], ['剩下', 'oooooo(oo)', '一半多 2']]),
          variants: ['ban', 'fang']
        },
        {
          kind: 'pick',
          rows: [
            ['一串加减乘除，知道最后得几', '从后往前，反着算', ['chuan', 'story']],
            ['一半少几个、拿一半又放回几个', '先退零头，再翻倍', ['ban', 'fang']]
          ]
        },
        { kind: 'chant', chant: '倒着走，反着算，乘变除来加变减；一半少几先减掉，两个一半就还原。' }
      ]
    },
    variants: [
      { id: 'chuan', setting: 'vHyChuan', label: '箭头题倒着算', idea: '从最后一个数往回走，加变减、减变加、乘变除、除变乘，一步一步走回开头。', gen: U.retry(genChuan) },
      { id: 'story', setting: 'vHyStory', label: '猜年龄、猜数', idea: '把话里说的一步一步画成箭头，最后说的一步最先还原，反着算回去。', gen: U.retry(genStory) },
      { id: 'ban', setting: 'vHyBan', label: '一半少几', idea: '拿走的比一半少几，剩下的就比一半多几，先减掉多的得到一半，再把两个一半合起来。', gen: U.retry(genBan) },
      { id: 'fang', setting: 'vHyFang', label: '拿一半，放回几个', idea: '最后放回的先拿走，剩下的正好是一半，翻成两个一半就是拿之前的个数。', gen: U.retry(genFang) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '倒推法练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  TOPIC._test = { flow: flow, backHalf: backHalf }
  root.SumSum.aoshu.topics.huanyuan = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
