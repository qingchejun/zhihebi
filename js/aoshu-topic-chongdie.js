/**
 * 知识点「重叠问题」（method 两招，2026-12-23 换新版讲解页；笔记 docs/xes-1ji/老课重做-重叠问题和数字谜（提高篇）.md）：
 *   第一招 先加，再减一次：两组里都有的被数了两次（both 求一共几人；paper 粘纸条求总长，提高起有三根粘两处）；
 *   第二招 比总数，找重叠：不知道重叠几个，两组加起来比总数多几，重叠就是几（find 人和纸条）。
 * 全部反向构造：先定「只 A、只 B、都有」三块，再拼出题面上的数。
 * key = both:a,b,c；paper:two:a,b,c；paper:three:a,c；find:people|paper:a,b,总数。
 * tools/check-aoshu-gen.js 的 checkChongdie 从题干读数，真排一遍名单 / 真铺一遍厘米格重算。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util

  /* 场景：头一句、两组怎么说、都有怎么说、问句里的「谁」、图上的短名 */
  function act(a, b) {
    return { head: '', a: '参加' + a + '的有 ', b: '参加' + b + '的有 ', both: '两样都参加的有 ', who: '参加活动的', v: '参加', na: a, nb: b, bothWord: '两样都参加的' }
  }
  function like(head, v, a, b) {
    return { head: head, a: v + a + '的有 ', b: v + b + '的有 ', both: '两样都' + v + '的有 ', who: '这群小朋友', v: v, na: a, nb: b, bothWord: '两样都' + v + '的' }
  }
  var SCENES = [
    act('画画', '唱歌'), act('跳绳', '踢毽'), act('足球', '篮球'), act('下棋', '跑步'),
    like('一群小朋友，每人至少带了一样水果：', '带', '苹果', '香蕉'),
    like('一群小朋友，每人至少会一样本领：', '会', '骑车', '游泳'),
    like('一群小朋友，每人至少借了一样书：', '借', '故事书', '画册')
  ]

  /* ---------- 图（黑白打印：重叠那块涂灰） ---------- */
  function txt(x, y, s, size, bold) {
    return '<text x="' + x + '" y="' + y + '" font-size="' + (size || 9) + '" text-anchor="middle"' + (bold ? ' font-weight="bold"' : '') + '>' + s + '</text>'
  }
  /* 两个圈：左右名字，三块里的数 */
  function vennSVG(na, nb, onlyA, both, onlyB, style) {
    var s = '<circle cx="55" cy="49" r="31" fill="#fff" stroke="#000" stroke-width="1.3"/><circle cx="95" cy="49" r="31" fill="#fff" stroke="#000" stroke-width="1.3"/>' +
      '<path d="M75 25.3A31 31 0 0 1 75 72.7A31 31 0 0 1 75 25.3Z" fill="#ddd" stroke="#000" stroke-width="1.3"/>' +
      txt(40, 12, na, 12) + txt(110, 12, nb, 12) + txt(43, 54, onlyA, 15, 1) + txt(75, String(both).length > 1 ? 53.5 : 54, both, String(both).length > 1 ? 13 : 15, 1) + txt(107, 54, onlyB, 15, 1)
    return '<svg style="' + style + '" viewBox="0 0 150 82" width="270" height="148">' + s + '</svg>'
  }
  /* 纸条示意图（不按比例）：labs 每根的长度，ov 重叠处写什么，total 下面的总长 */
  function stripSVG(labs, ov, total, style) {
    var w = 82, o = 22, n = labs.length, W = n * w - (n - 1) * o + 8, s = ''
    labs.forEach(function (t, i) {
      var x = 4 + i * (w - o), y = i % 2 ? 22 : 16
      s += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="16" fill="#fff" fill-opacity="0.6" stroke="#000" stroke-width="1.2"/>' + txt(x + w / 2 + (i === 0 ? -o / 2 : i === n - 1 ? o / 2 : 0), i % 2 ? 50 : 12, t, 11.5)
    })
    for (var i = 1; i < n; i++) {
      var x0 = 4 + i * (w - o)
      s += '<rect x="' + x0 + '" y="22" width="' + o + '" height="10" fill="#bbb" stroke="#000" stroke-width="0.8"/>' + txt(x0 + o / 2, 12, ov, 12, 1)
    }
    s += '<path d="M4 55V63M' + (W - 4) + ' 55V63M4 59H' + (W - 4) + '" stroke="#000" stroke-width="1" fill="none"/>' + txt(W / 2, 74, total, 11.5)
    return '<svg style="' + style + '" viewBox="0 0 ' + W + ' 78" width="' + Math.round(W * 1.7) + '" height="133">' + s + '</svg>'
  }
  function dia(svg) { return '<div class="sol-diagram">' + svg + '</div>' }
  var VH = 'height:19mm;width:auto', SH = 'height:18mm;width:auto'

  /* 三块：重叠至少 2，只 A、只 B 至少 1；一共不超过难度上限 */
  function blocks(d) {
    var cap = { L1: 20, L2: 50, L3: 100 }[d], low = { L1: 6, L2: 15, L3: 35 }[d]
    for (var i = 0; i < 200; i++) {
      var c = U.randInt(2, { L1: 5, L2: 12, L3: 25 }[d]), t = U.randInt(low, cap)
      if (t - c < 2) continue
      var x = U.randInt(1, t - c - 1)
      return { x: x, y: t - c - x, c: c, t: t, a: x + c, b: t - x }
    }
    return null
  }

  /* ---------------- ① 两样都有，问一共 ---------------- */
  function genBoth(s) {
    var n = blocks(s.difficulty || 'L1')
    if (!n) return null
    var S = U.pick(SCENES)
    return {
      topic: 'chongdie', variant: 'both',
      stem: S.head + S.a + n.a + ' 人，' + S.b + n.b + ' 人，' + S.both + n.c + ' 人。' + S.who + '一共有几人？',
      answer: n.t, unit: '人', ansLabel: '答：' + S.who + '一共有', ansSuffix: '人。',
      diagramHTML: dia(vennSVG(S.na, S.nb, n.x, n.c, n.y, VH)),
      solution: [
        { tag: '想一想', text: S.bothWord + ' ' + n.c + ' 人，数' + S.v + S.na + '的时候数了一次，数' + S.v + S.nb + '的时候又数了一次，多数了一次。' },
        { tag: '列算式', text: '先加：' + n.a + ' + ' + n.b + ' = ' + (n.a + n.b) + '（人）；再减一次：' + (n.a + n.b) + ' − ' + n.c + ' = ' + n.t + '（人）。' },
        { tag: '验一验', text: '分三块数：只' + S.v + S.na + '的 ' + n.x + ' 人，都' + S.v + '的 ' + n.c + ' 人，只' + S.v + S.nb + '的 ' + n.y + ' 人，' + n.x + ' + ' + n.c + ' + ' + n.y + ' = ' + n.t + ' ✓' },
        { tag: '答', text: S.who + '一共有 ' + n.t + ' 人。' }
      ],
      key: 'both:' + n.a + ',' + n.b + ',' + n.c
    }
  }

  /* 纸条：每根比重叠长；重叠 1～6 厘米 */
  function strips(d) {
    var cap = { L1: 20, L2: 50, L3: 100 }[d], low = { L1: 8, L2: 20, L3: 40 }[d]
    for (var i = 0; i < 200; i++) {
      var c = U.randInt(1, d === 'L1' ? 4 : 8), t = U.randInt(low, cap)
      if (t - 2 * c < 4) continue
      var a = U.randInt(2 * c + 1, t - 1), b = t + c - a
      if (b <= 2 * c) continue
      return { a: a, b: b, c: c, t: t }
    }
    return null
  }

  /* ---------------- ② 粘纸条，问总长 ---------------- */
  function genPaper(s) {
    var d = s.difficulty || 'L1'
    if (d !== 'L1' && U.rand() < (d === 'L2' ? 0.35 : 0.5)) return genThree(d)
    var n = strips(d)
    if (!n) return null
    return {
      topic: 'chongdie', variant: 'paper', theme: 'two',
      stem: '两根纸条分别长 ' + n.a + ' 厘米和 ' + n.b + ' 厘米，粘成一根长纸条，中间重叠了 ' + n.c + ' 厘米。粘好后一共长多少厘米？',
      answer: n.t, unit: '厘米', ansLabel: '答：粘好后一共长', ansSuffix: '厘米。',
      diagramHTML: dia(stripSVG([n.a + ' 厘米', n.b + ' 厘米'], n.c, '一共 ' + n.t + ' 厘米', SH)),
      solution: [
        { tag: '想一想', text: '重叠的 ' + n.c + ' 厘米，两根纸条里都有，多算了一次。' },
        { tag: '列算式', text: '先加：' + n.a + ' + ' + n.b + ' = ' + (n.a + n.b) + '（厘米）；再减一次：' + (n.a + n.b) + ' − ' + n.c + ' = ' + n.t + '（厘米）。' },
        { tag: '验一验', text: '分三段量：左边露出 ' + (n.a - n.c) + '，重叠 ' + n.c + '，右边露出 ' + (n.b - n.c) + '，' + (n.a - n.c) + ' + ' + n.c + ' + ' + (n.b - n.c) + ' = ' + n.t + ' ✓' },
        { tag: '答', text: '粘好后一共长 ' + n.t + ' 厘米。' }
      ],
      key: 'paper:two:' + n.a + ',' + n.b + ',' + n.c
    }
  }
  function genThree(d) {
    var a = U.randInt(d === 'L2' ? 6 : 12, d === 'L2' ? 17 : 34), c = U.randInt(1, d === 'L2' ? 3 : 6)
    if (a <= 2 * c + 1) return genThree(d)
    var sum = a + a + a, t = sum - c - c
    return {
      topic: 'chongdie', variant: 'paper', theme: 'three',
      stem: '三根纸条都长 ' + a + ' 厘米，一根接一根粘成长纸条，每个粘的地方都重叠 ' + c + ' 厘米。粘好后一共长多少厘米？',
      answer: t, unit: '厘米', ansLabel: '答：粘好后一共长', ansSuffix: '厘米。',
      diagramHTML: dia(stripSVG([a + ' 厘米', a + ' 厘米', a + ' 厘米'], c, '一共 ' + t + ' 厘米', SH)),
      solution: [
        { tag: '想一想', text: '三根纸条粘起来，粘的地方有 2 处，每一处都多算了一次 ' + c + ' 厘米。' },
        { tag: '列算式', text: '先加：' + a + ' + ' + a + ' + ' + a + ' = ' + sum + '（厘米）；有 2 处重叠，减两次：' + sum + ' − ' + c + ' − ' + c + ' = ' + t + '（厘米）。' },
        { tag: '小心陷阱', text: '重叠有几处，就减几次；只减一次就错了。' },
        { tag: '答', text: '粘好后一共长 ' + t + ' 厘米。' }
      ],
      key: 'paper:three:' + a + ',' + c
    }
  }

  /* ---------------- ③ 知道一共，找重叠 ---------------- */
  function genFind(s) {
    var d = s.difficulty || 'L1'
    if (U.rand() < 0.35) {
      var p = strips(d)
      if (!p) return null
      return {
        topic: 'chongdie', variant: 'find', theme: 'paper',
        stem: '两根纸条分别长 ' + p.a + ' 厘米和 ' + p.b + ' 厘米，粘成一根长纸条，量一量，一共长 ' + p.t + ' 厘米。中间重叠了几厘米？',
        answer: p.c, unit: '厘米', ansLabel: '答：中间重叠了', ansSuffix: '厘米。',
        diagramHTML: dia(stripSVG([p.a + ' 厘米', p.b + ' 厘米'], p.c, '一共 ' + p.t + ' 厘米', SH)),
        solution: [
          { tag: '想一想', text: '两根不重叠的话，应该长 ' + p.a + ' + ' + p.b + ' = ' + (p.a + p.b) + '（厘米）。粘好后变短了，短掉的就是重叠的。' },
          { tag: '列算式', text: (p.a + p.b) + ' − ' + p.t + ' = ' + p.c + '（厘米）。' },
          { tag: '验一验', text: p.a + ' + ' + p.b + ' − ' + p.c + ' = ' + p.t + ' ✓' },
          { tag: '答', text: '中间重叠了 ' + p.c + ' 厘米。' }
        ],
        key: 'find:paper:' + p.a + ',' + p.b + ',' + p.t
      }
    }
    var n = blocks(d)
    if (!n) return null
    var S = U.pick(SCENES)
    return {
      topic: 'chongdie', variant: 'find', theme: 'people',
      stem: S.head + S.a + n.a + ' 人，' + S.b + n.b + ' 人，' + S.who + '一共只有 ' + n.t + ' 人。' + S.bothWord + '有几人？',
      answer: n.c, unit: '人', ansLabel: '答：' + S.bothWord + '有', ansSuffix: '人。',
      diagramHTML: dia(vennSVG(S.na, S.nb, n.x, n.c, n.y, VH)),
      solution: [
        { tag: '想一想', text: '两组加起来：' + n.a + ' + ' + n.b + ' = ' + (n.a + n.b) + '（人），比一共的 ' + n.t + ' 人多。多出来的，就是被数了两次的人。' },
        { tag: '列算式', text: (n.a + n.b) + ' − ' + n.t + ' = ' + n.c + '（人）。' },
        { tag: '验一验', text: '分三块数：只' + S.v + S.na + '的 ' + n.x + ' 人，都' + S.v + '的 ' + n.c + ' 人，只' + S.v + S.nb + '的 ' + n.y + ' 人，' + n.x + ' + ' + n.c + ' + ' + n.y + ' = ' + n.t + ' ✓' },
        { tag: '答', text: S.bothWord + '有 ' + n.c + ' 人。' }
      ],
      key: 'find:people:' + n.a + ',' + n.b + ',' + n.t
    }
  }

  var CHONGDIE = {
    id: 'chongdie',
    no: '48',
    stage: 'L1',
    name: '重叠问题',
    lesson: {
      v2: true,
      type: 'method',
      title: '重叠问题 · 方法讲解',
      goal: '知道两组里都有的会被数两次；会先加再减一次求一共，也会比一比总数，找出重叠了多少。',
      think: {
        q: '一个班有 20 人，借故事书的有 12 人，借画册的有 9 人，两样都借的有 5 人。两样都没借的有几人？',
        a: '4 人。先算借了书的一共几人：12 + 9 = 21，21 − 5 = 16（人）；全班 20 人，20 − 16 = 4（人）没借。'
      },
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '参加画画的举手，数到 5 人；参加唱歌的举手，数到 4 人。5 + 4 = 9，可是教室里只有 7 个小朋友，怎么回事？',
            '有 2 个小朋友两样都参加，举了两次手，被数了两次。两组里都有的，就叫「重叠」。'
          ],
          figHTML: vennSVG('画画', '唱歌', 3, 2, 2, 'height:23mm;width:auto')
        },
        {
          kind: 'move',
          name: '先加，再减一次',
          tip: '重叠的那一份被数了两次，加起来以后减掉一次。',
          steps: [
            '先把两组加起来：5 + 4 = 9。',
            '重叠的 2 人多数了一次，减掉一次：9 − 2 = 7。',
            '粘纸条也一样：重叠的那一段，两根里都有，减掉一次。'
          ],
          pitfall: '看清重叠有几处：三根纸条接着粘，粘了 2 处，就要减两次。',
          figHTML: stripSVG(['8 厘米', '6 厘米'], '2', '一共 12 厘米', 'height:20mm;width:auto'),
          variants: ['both', 'paper']
        },
        {
          kind: 'move',
          name: '比总数，找重叠',
          tip: '不知道重叠多少，就看两组加起来比总数多出几个：多几个，重叠就是几个。',
          steps: [
            '画画 7 人，唱歌 6 人，一共只有 10 人。',
            '先加：7 + 6 = 13，比 10 多。',
            '13 − 10 = 3，多出来的 3 人就是两样都参加的。'
          ],
          pitfall: '题里说「一共只有 10 人」，这个 10 是总数，不是重叠。先看清问的是一共，还是重叠。',
          figHTML: vennSVG('画画', '唱歌', 4, 3, 3, 'height:21mm;width:auto'),
          variants: ['find']
        },
        {
          kind: 'pick',
          rows: [
            ['知道重叠多少，问一共', '先加，再减一次', ['both', 'paper']],
            ['知道一共多少，问重叠', '比总数，找重叠', ['find']]
          ]
        },
        { kind: 'chant', chant: '两组加起来，重叠减一次；比比总数多几个，重叠就是几。' }
      ]
    },
    variants: [
      {
        id: 'both',
        setting: 'vCdBoth',
        label: '两样都有，求一共几人',
        idea: '把两组人数先加起来，两样都有的那些人被数了两次，减掉一次才是一共的人数。',
        gen: genBoth
      },
      {
        id: 'paper',
        setting: 'vCdPaper',
        label: '粘纸条，求总长',
        idea: '几根的长度先加起来，粘住的那一段两根里都有，多算了一次；粘了几处，就减几次。',
        lessonOk: function (q) { return q.theme === 'two' },
        gen: genPaper
      },
      {
        id: 'find',
        setting: 'vCdFind',
        label: '知道一共，求重叠多少',
        idea: '两组加起来一定比一共的多，多出来的就是被数了两次的那一份：加起来的数减去总数。',
        lessonOk: function (q) { return q.theme === 'people' },
        gen: genFind
      }
    ],
    generate: function (s) {
      return U.generateFrom(CHONGDIE.variants, s)
    },
    titleFor: function (s) {
      return '重叠问题练习'
    }
  }

  CHONGDIE._test = { vennSVG: vennSVG, stripSVG: stripSVG }
  root.SumSum.aoshu.topics.chongdie = CHONGDIE
  root.SumSum.aoshu.topicList.push(CHONGDIE)
})(typeof window !== 'undefined' ? window : globalThis)
