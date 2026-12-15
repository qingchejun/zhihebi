/**
 * 知识点「比较推理」（一年级下 14，对照学而思秘籍 2 级第 11 讲好方法 1～3；拆题笔记 docs/xes-2ji/14-比较推理.md）。
 * 一上「排序推理」是三四个人、一两句话。这课条件说法五花八门（比……矮、没有……高、不如……快、一样多、
 * 「没有 A 多，但比 B 多」），还带上「多几」「相距几米」。method，两招：
 *   第一招 统一方向连成一串：每句都改写成「谁比谁高」，再连起来（tong）。
 *   第二招 画箭头线找位置：一条线，越往箭头越大（越右）；多几、相距几米按格子标，最后量两头（cha、wei）。
 * tong 的答案（从高到低的名单）由穷举全部排列确定，只有一种才出；cha、wei 是一棵「谁比谁多几」的树，位置唯一。
 * key 带全部条件，tools/check-aoshu-gen.js 的 checkBijiao 另写一套重算。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var NAMES = ['田田', '丁丁', '牛牛', '阿普', '宝宝', '贝贝', '芳芳', '阳阳', '燕燕', '乐乐', '果果', '朵朵']

  function retry(f, n) {
    return function (s) {
      for (var i = 0; i < (n || 300); i++) { var x = f(s); if (x) return x }
      return null
    }
  }
  function names(n) { return U.shuffled(NAMES).slice(0, n) }

  /* 比的东西：more 大的一头，less 小的一头 */
  var ATTR = [
    { k: 'gao', more: '高', less: '矮', what: '比身高', top: '最高', low: '最矮', order: '从高到矮' },
    { k: 'zhong', more: '重', less: '轻', what: '比体重', top: '最重', low: '最轻', order: '从重到轻' },
    { k: 'kuai', more: '快', less: '慢', what: '赛跑', top: '跑得最快', low: '跑得最慢', order: '从快到慢', pre: '跑得' },
    { k: 'da', more: '大', less: '小', what: '比年龄', top: '最大', low: '最小', order: '从大到小' }
  ]
  /* a 比 b 「more」：各种说法 */
  function say(at, a, b, form) {
    var p = at.pre || ''
    if (form === 0) return a + '比' + b + p + at.more
    if (form === 1) return b + '比' + a + p + at.less
    if (form === 2) return b + '没有' + a + p + at.more
    return b + '不如' + a + p + at.more
  }
  function perms(arr) {
    if (arr.length <= 1) return [arr.slice()]
    var out = []
    arr.forEach(function (x, i) {
      perms(arr.slice(0, i).concat(arr.slice(i + 1))).forEach(function (p) { out.push([x].concat(p)) })
    })
    return out
  }

  /* 箭头线：items [{n, v}]，v 越大越靠箭头；step 每格宽 */
  function lineSVG(items, loL, hiL, numeric) {
    var vs = items.map(function (t) { return t.v })
    var lo = Math.min.apply(null, vs), hi = Math.max.apply(null, vs)
    var span = Math.max(1, hi - lo)
    var L = 40, Wd = Math.max(240, Math.min(340, span * 30)), W = L + Wd + 56, base = 38
    var o = ['<svg class="fig-bj" viewBox="0 0 ' + W + ' 70" width="' + W * 1.4 + '" height="98">']
    o.push('<line x1="' + (L - 22) + '" y1="' + base + '" x2="' + (L + Wd + 22) + '" y2="' + base + '" stroke="#000" stroke-width="1.4"/>')
    o.push('<path d="M' + (L + Wd + 22) + ' ' + base + ' l-8 -4 v8 z"/>')
    o.push('<text x="' + (L - 26) + '" y="' + (base + 4) + '" font-size="11" text-anchor="end">' + loL + '</text>')
    o.push('<text x="' + (L + Wd + 28) + '" y="' + (base + 4) + '" font-size="11">' + hiL + '</text>')
    if (numeric) for (var t = lo; t <= hi; t++) {
      var tx = L + (t - lo) / span * Wd
      o.push('<line x1="' + tx + '" y1="' + (base - 3) + '" x2="' + tx + '" y2="' + (base + 3) + '" stroke="#000"/>')
    }
    /* 名字挨得太近时上下错开；同一点的叠起来 */
    var sorted = items.slice().sort(function (a, b) { return a.v - b.v })
    var lastX = { up: -99, dn: -99 }, stack = {}
    sorted.forEach(function (it) {
      var x = L + (it.v - lo) / span * Wd
      o.push('<circle cx="' + x + '" cy="' + base + '" r="3"/>')
      var y
      if (stack[it.v] != null) { stack[it.v]++; y = base - 10 - stack[it.v] * 13 }
      else if (x - lastX.up >= 30) { stack[it.v] = 0; y = base - 10; lastX.up = x }
      else { stack[it.v] = 0; y = base + 20; lastX.dn = x }
      o.push('<text x="' + x + '" y="' + y + '" font-size="11" text-anchor="middle">' + it.n + '</text>')
    })
    o.push('</svg>')
    return '<div class="sol-diagram">' + o.join('') + '</div>'
  }

  /* ================= ① 统一方向连成一串 ================= */
  function genTong(s) {
    var d = s.difficulty || 'L1'
    var n = d === 'L1' ? R(3, 4) : d === 'L2' ? 4 : 5
    var at = U.pick(ATTR)
    var nm = names(n)
    var order = U.shuffled(nm) /* order[0] 最 more */
    var rank = {}; order.forEach(function (x, i) { rank[x] = i })
    /* 随机挑几对，穷举判唯一 */
    var pairs = []
    var want = d === 'L3' ? n : n - 1
    var guard = 0
    while (pairs.length < want && guard++ < 50) {
      var a = U.pick(nm), b = U.pick(nm)
      if (a === b || rank[a] > rank[b]) continue
      if (pairs.some(function (p) { return (p[0] === a && p[1] === b) })) continue
      pairs.push([a, b])
    }
    var sols = perms(nm).filter(function (p) {
      var r = {}; p.forEach(function (x, i) { r[x] = i })
      return pairs.every(function (q) { return r[q[0]] < r[q[1]] })
    })
    var ask = d === 'L1' ? U.pick(['top', 'low']) : 'order'
    if (ask === 'order' ? sols.length !== 1 : new Set(sols.map(function (p) { return ask === 'top' ? p[0] : p[n - 1] })).size !== 1) return null
    /* 说法：入门至少一句反着说，提高起各种说法，挑战把两句并成「没有 A 高，但比 B 高」 */
    var forms = pairs.map(function (p, i) { return d === 'L1' ? (i === 0 ? 1 : R(0, 1)) : R(0, 3) })
    if (forms.every(function (f) { return f === 0 })) return null
    var lines = pairs.map(function (p, i) { return say(at, p[0], p[1], forms[i]) })
    if (d === 'L3') {
      /* 找一个人同时在两对里：x 比 c 高的 c、x 比 a 矮的 a */
      var mid = null
      pairs.forEach(function (p, i) { pairs.forEach(function (q, j) { if (mid === null && p[1] === q[0] && i !== j) mid = [i, j] }) })
      if (mid) {
        var p1 = pairs[mid[0]], p2 = pairs[mid[1]] /* p1[0] > p1[1] = p2[0] > p2[1] */
        var x = p1[1]
        var merged = x + '没有' + p1[0] + (at.pre || '') + at.more + '，但比' + p2[1] + (at.pre || '') + at.more
        lines = lines.filter(function (_, i) { return i !== mid[0] && i !== mid[1] })
        lines.splice(R(0, lines.length), 0, merged)
      }
    }
    lines = U.shuffled(lines)
    var fixed = pairs.map(function (p) { return p[0] + ' > ' + p[1] })
    var sol = [
      { tag: '想一想', text: '说法不一样，先都改成「谁比谁' + at.more + '」：' + fixed.join('，') + '（> 表示' + (at.pre || '') + '更' + at.more + '）。' },
      { tag: '连起来', text: '连成一串：' + order.join(' > ') + '。' }
    ]
    var ans, label, fields
    if (ask === 'order') { ans = order.join('、'); label = '答：' + at.order + '：'; fields = [[at.order, 'wide']] }
    else { ans = ask === 'top' ? order[0] : order[n - 1]; label = '答：' + at[ask] + '的是'; fields = [at[ask] + '的是'] }
    sol.push({ tag: '答', text: ask === 'order' ? at.order + '：' + ans + '。' : at[ask] + '的是' + ans + '。' })
    var q = nm.join('、') + at.what + '。' + lines.map(function (l, i) { return '（' + (i + 1) + '）' + l + '；' }).join('').replace(/；$/, '。') + (ask === 'order' ? '请' + at.order + '排一排。' : '谁' + at[ask] + '？')
    var items = order.map(function (x, i) { return { n: x, v: n - 1 - i } })
    return {
      topic: 'bijiao', variant: 'tong', stem: q, answer: ans, unit: '', ansLabel: label, ansSuffix: '', ansFields: fields,
      solution: sol, diagramHTML: lineSVG(items, at.less, at.more, false),
      key: 'tong:' + at.k + ':' + ask + ':' + pairs.map(function (p) { return p.join('>') }).join(',')
    }
  }

  /* 一棵树：每人和前面某个人比，差 dv（≥ 0） */
  function tree(nm, vals) {
    var rel = []
    for (var i = 1; i < nm.length; i++) {
      var j = R(0, i - 1)
      rel.push([nm[i], nm[j], vals[nm[i]] - vals[nm[j]]])
    }
    return U.shuffled(rel)
  }

  /* ================= ② 画线标多几 ================= */
  var CHA = [
    { k: 'sui', more: '大', less: '小', u: '岁', what: '比年龄', one: '一样大', topQ: '年龄最大的比最小的大几岁？', pre: '' },
    { k: 'xia', more: '多', less: '少', u: '下', what: '比跳绳', one: '跳得一样多', topQ: '跳得最多的比最少的多跳几下？', pre: '跳得' },
    { k: 'fen', more: '多', less: '少', u: '分', what: '比投篮得分', one: '得分一样多', topQ: '得分最多的比最少的多几分？', pre: '得分' }
  ]
  function genCha(s) {
    var d = s.difficulty || 'L1'
    var n = d === 'L1' ? 3 : 4
    var at = U.pick(CHA)
    var nm = names(n), vals = {}
    nm.forEach(function (x) { vals[x] = R(0, 8) })
    var vs = nm.map(function (x) { return vals[x] })
    var ties = vs.length - new Set(vs).size
    if (ties > (d === 'L3' ? 1 : 0)) return null
    var rel = tree(nm, vals)
    if (rel.some(function (r) { return r[2] === 0 }) && d !== 'L3') return null
    var span = Math.max.apply(null, vs) - Math.min.apply(null, vs)
    if (span < 2) return null
    /* 最大和最小直接有一句的不出（一眼看出） */
    var hiN = nm.filter(function (x) { return vals[x] === Math.max.apply(null, vs) }), loN = nm.filter(function (x) { return vals[x] === Math.min.apply(null, vs) })
    if (rel.some(function (r) { return (hiN.indexOf(r[0]) >= 0 && loN.indexOf(r[1]) >= 0) || (hiN.indexOf(r[1]) >= 0 && loN.indexOf(r[0]) >= 0) })) return null
    var lines = rel.map(function (r) {
      if (r[2] === 0) return r[0] + '和' + r[1] + at.one
      var up = r[2] > 0, dv = Math.abs(r[2])
      return U.rand() < 0.5 ? r[0] + '比' + r[1] + at.pre + (up ? at.more : at.less) + ' ' + dv + ' ' + at.u : r[1] + '比' + r[0] + at.pre + (up ? at.less : at.more) + ' ' + dv + ' ' + at.u
    })
    var lo = Math.min.apply(null, vs)
    var sorted = nm.slice().sort(function (a, b) { return vals[b] - vals[a] })
    var sol = [
      { tag: '想一想', text: '画一条线，越往右越' + at.more + '。先放一个人，再按「' + at.more + '几就往右几格，' + at.less + '几就往左几格」一个一个放上去。' },
      { tag: '标位置', text: '把最' + at.less + '的' + loN.join('、') + '当作 0 格：' + sorted.map(function (x) { return x + '在第 ' + (vals[x] - lo) + ' 格' }).join('，') + '。' },
      { tag: '量一量', text: '最' + at.more + '的' + hiN.join('、') + '和最' + at.less + '的' + loN.join('、') + '相差 ' + span + ' 格，就是 ' + span + ' ' + at.u + '。' },
      { tag: '答', text: span + ' ' + at.u + '。' }
    ]
    var q = nm.join('、') + at.what + '：' + lines.join('；') + '。' + at.topQ
    var items = nm.map(function (x) { return { n: x, v: vals[x] } })
    return {
      topic: 'bijiao', variant: 'cha', stem: q, answer: span, unit: at.u, ansLabel: '答：', ansSuffix: at.u + '。',
      solution: sol, diagramHTML: lineSVG(items, at.less, at.more, true),
      key: 'cha:' + at.k + ':' + rel.map(function (r) { return r.join('/') }).join(',')
    }
  }

  /* ================= ③ 站成一排找位置 ================= */
  function genWei(s) {
    var d = s.difficulty || 'L1'
    var n = d === 'L1' ? 3 : 4
    var nm = names(n), pos = {}
    nm.forEach(function (x) { pos[x] = R(0, 10) })
    var ps = nm.map(function (x) { return pos[x] })
    if (new Set(ps).size !== n) return null
    var rel = tree(nm, pos)
    var lo = Math.min.apply(null, ps), hi = Math.max.apply(null, ps)
    if (hi - lo < 3) return null
    var askBoth = d === 'L3'
    var A, B
    if (askBoth) {
      /* 问没有直接说过的两个人 */
      var cand = []
      nm.forEach(function (a, i) { nm.forEach(function (b, j) { if (i < j && !rel.some(function (r) { return (r[0] === a && r[1] === b) || (r[0] === b && r[1] === a) })) cand.push([a, b]) }) })
      if (!cand.length) return null
      var c = U.pick(cand); A = c[0]; B = c[1]
    } else {
      A = nm.filter(function (x) { return pos[x] === lo })[0]; B = nm.filter(function (x) { return pos[x] === hi })[0]
      if (rel.some(function (r) { return (r[0] === A && r[1] === B) || (r[0] === B && r[1] === A) })) return null
    }
    var ans = Math.abs(pos[A] - pos[B])
    var lines = rel.map(function (r) {
      var dv = Math.abs(r[2])
      return r[0] + '在' + r[1] + (r[2] > 0 ? '右' : '左') + '边 ' + dv + ' 米处'
    })
    var sorted = nm.slice().sort(function (a, b) { return pos[a] - pos[b] })
    var sol = [
      { tag: '想一想', text: '画一条线当成这一排，一格 1 米。先放一个人，再照着「在谁左边（右边）几米」一个一个放。' },
      { tag: '标位置', text: '从左往右：' + sorted.map(function (x) { return x + '（第 ' + (pos[x] - lo) + ' 米）' }).join('、') + '。' },
      { tag: '量一量', text: A + '和' + B + '之间隔 ' + ans + ' 格，就是 ' + ans + ' 米。' },
      { tag: '答', text: '相距 ' + ans + ' 米。' }
    ]
    var q = nm.join('、') + ' ' + n + ' 个人站成一排（都面朝前），' + lines.join('，') + '。' + (askBoth ? A + '和' + B + '相距多少米？' : '最左边和最右边的两个人相距多少米？')
    var items = nm.map(function (x) { return { n: x, v: pos[x] } })
    return {
      topic: 'bijiao', variant: 'wei', stem: q, answer: ans, unit: '米', ansLabel: '答：相距', ansSuffix: '米。',
      solution: sol, diagramHTML: lineSVG(items, '左', '右', true),
      key: 'wei:' + (askBoth ? A + '-' + B : 'ends') + ':' + rel.map(function (r) { return r.join('/') }).join(',')
    }
  }

  var exFig = lineSVG([{ n: '①队', v: 0 }, { n: '③队', v: 8 }, { n: '②队', v: 23 }], '少', '多', false).replace(/^<div class="sol-diagram">|<\/div>$/g, '')

  var TOPIC = {
    id: 'bijiao',
    no: '14',
    stage: 'L1B',
    name: '比较推理',
    lesson: {
      v2: true,
      type: 'method',
      think: { q: '阿普、田田、丁丁、牛牛、宝宝跳绳。阿普比田田少跳 3 下，牛牛和阿普跳得一样多，丁丁比田田多跳 3 下，丁丁比宝宝少跳 4 下。跳得最多的比最少的多跳几下？', a: '10 下。把阿普、牛牛放在 0 格：田田 3 格，丁丁 6 格，宝宝 10 格。' },
      title: '比较推理 · 方法讲解',
      goal: '条件的说法五花八门：比……矮、没有……高、不如……快。先把每句改成同一个方向，再连成一串；带「多几」「相距几米」的，画一条箭头线把每个人放上去。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '同学们排成三队：第一队比第三队少 8 人，第二队比第三队多 15 人。哪队人最少？哪队人最多？',
            '一句说「少」，一句说「多」，乱了。都改成「多」：③比①多，②比③多，连起来 ② > ③ > ①：第一队最少，第二队最多。'
          ],
          figHTML: exFig
        },
        {
          kind: 'move',
          name: '统一方向连成一串',
          tip: '把每一句都改写成「谁比谁高（多、快）」，同一个方向；再像串珠子一样连起来。',
          steps: [
            '「乙比甲矮」「乙没有甲高」「乙不如甲高」都改成「甲比乙高」，写成 甲 > 乙。',
            '「丙没有甲高，但比乙高」是两句：甲 > 丙，丙 > 乙。',
            '找能接上的连成一串，最前面的最高，最后面的最矮。'
          ],
          pitfall: '「没有」「不如」是反过来的：「丁不如田田快」说的是田田更快。',
          variants: ['tong']
        },
        {
          kind: 'move',
          name: '画箭头线找位置',
          tip: '画一条线，越往箭头越大（越往右）。多几就往右几格，少几就往左几格，人都放上去，再量两个人差几格。',
          steps: [
            '先随便放一个人。',
            '照着「比谁多几」「在谁左边几米」，一个一个往线上放。',
            '最后看谁在最两头，或者数两个人之间隔几格。'
          ],
          pitfall: '「一样多」的两个人放在同一个点上；「在谁右边 3 米」是从那个人开始往右数 3 格。',
          variants: ['cha', 'wei']
        },
        {
          kind: 'pick',
          rows: [
            ['说法各不一样，问谁最高、排顺序', '统一方向连成一串', ['tong']],
            ['多几、少几，问最多比最少多几', '画箭头线找位置', ['cha']],
            ['在谁左边、右边几米，问相距多远', '画箭头线找位置', ['wei']]
          ]
        },
        { kind: 'chant', chant: '说法不同先统一，都说谁比谁更多；串成一串排好队，多几少几画条线，放好位置量两头。' }
      ]
    },
    variants: [
      { id: 'tong', setting: 'vBjTong', label: '统一方向排顺序', idea: '每句改成「谁比谁高」同一个方向，再连成一串；「没有 A 高，但比 B 高」拆成两句。', gen: retry(genTong) },
      { id: 'cha', setting: 'vBjCha', label: '多几少几画线', idea: '画一条线，多几往右几格、少几往左几格，把每人放上去，量最两头差几格。', gen: retry(genCha) },
      { id: 'wei', setting: 'vBjWei', label: '站一排相距几米', idea: '画一条线一格 1 米，照「在谁左边右边几米」放好每个人，再数两人隔几格。', gen: retry(genWei) }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '比较推理练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    }
  }

  TOPIC._test = { perms: perms }
  root.SumSum.aoshu.topics.bijiao = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
