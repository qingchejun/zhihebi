/**
 * 知识点「等量代换（补充）」（对照学而思 1 级第 16 讲好方法 3～6；拆题笔记 docs/xes-1ji/16-天平代换.md）。
 * 原课「等量代换」（一个换几个、一层一层换、○△ 求值）不动，这里只放原课没有的：
 *   第一招 几个换几个：先变成 1 个（duo）；问「还要再放几个」（bu）；两样都和同一样一样重（gong，默认不出）。
 *   第二招 盘里有两样：先换成同一样，一样的拿掉还平（mix）。
 * key 带全部数字，tools/check-aoshu-gen.js 的 checkDengliangbc 给每样东西定个重量独立重算。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util

  /* 从重到轻排好的水果（量词都是「个」） */
  var SIZE = ['西瓜', '哈密瓜', '菠萝', '柚子', '芒果', '梨', '苹果', '桃子', '石榴', '橘子', '李子', '草莓', '樱桃']
  /* 从重到轻挑 k 样（下标递增） */
  function pickChain(k) {
    /* 挑的几样别差得太远（西瓜和樱桃一起出现就不像了）：都在连着的 6 样里 */
    var st = U.randInt(0, SIZE.length - 6)
    var idx = U.shuffled([0, 1, 2, 3, 4, 5]).slice(0, k).sort(function (a, b) { return a - b })
    return idx.map(function (i) { return SIZE[st + i] })
  }
  function cap(s) { return { L1: 12, L2: 24, L3: 40 }[s.difficulty || 'L1'] }
  function plusChain(q, m) {
    var a = []
    for (var i = 0; i < m; i++) a.push(q)
    return a.join(' + ') + ' = ' + q * m
  }
  /* 「a 个 X 和 b 个 Y 一样重」→ 先变成 1 个：b 平分成 a 份 */
  function toOne(a, b, X, Y) {
    if (a === 1) return '1 个' + X + '和 ' + b + ' 个' + Y + '一样重。'
    var parts = []
    for (var i = 0; i < a; i++) parts.push(b / a)
    return b + ' 个' + Y + '平分成 ' + a + ' 份（' + parts.join(' + ') + ' = ' + b + '），1 个' + X + '和 ' + (b / a) + ' 个' + Y + '一样重。'
  }

  /* ---------------- ①几个换几个 ---------------- */
  function genDuo(s) {
    var d0 = s.difficulty || 'L1'
    var kind = d0 === 'L1' ? U.pick(['one', 'one', 'chain']) : d0 === 'L2' ? U.pick(['one', 'chain', 'chain']) : 'chain'
    var a = d0 === 'L1' ? 2 : U.randInt(2, 3)
    var q = U.randInt(2, d0 === 'L1' ? 3 : 4)
    var b = a * q
    var f, stem, ans, sol, key, lab
    if (kind === 'one') {
      f = pickChain(2)
      var c = U.randInt(a + 1, d0 === 'L1' ? 5 : 7)
      ans = c * q
      if (ans > cap(s)) return null
      stem = a + ' 个' + f[0] + '和 ' + b + ' 个' + f[1] + '一样重。' + c + ' 个' + f[0] + '和几个' + f[1] + '一样重？'
      sol = [
        { tag: '想一想', text: '「' + a + ' 个换 ' + b + ' 个」不能直接用，先变成 1 个：' + toOne(a, b, f[0], f[1]) },
        { tag: '列算式', text: c + ' 个' + f[0] + '，每个换 ' + q + ' 个' + f[1] + '：' + plusChain(q, c) + '（个）。' },
        { tag: '验一验', text: '倒回去：' + ans + ' 个' + f[1] + '，每 ' + q + ' 个换 1 个' + f[0] + '，正好换 ' + c + ' 个 ✓' },
        { tag: '答', text: c + ' 个' + f[0] + '和 ' + ans + ' 个' + f[1] + '一样重。' }
      ]
      lab = [c + ' 个' + f[0] + '和', '个' + f[1] + '一样重。']
      key = 'duo:one,' + a + ',' + b + ',' + c
    } else {
      f = pickChain(3)
      var m = U.randInt(2, d0 === 'L1' ? 3 : 4)
      var k = d0 === 'L3' && U.rand() < 0.5 ? 2 : 1
      ans = k * m * q
      if (ans > cap(s)) return null
      stem = '1 个' + f[0] + '和 ' + m + ' 个' + f[1] + '一样重，' + a + ' 个' + f[1] + '和 ' + b + ' 个' + f[2] + '一样重。' + k + ' 个' + f[0] + '和几个' + f[2] + '一样重？'
      sol = [
        { tag: '想一想', text: f[1] + '是桥，可「' + a + ' 个' + f[1] + '换 ' + b + ' 个' + f[2] + '」不是 1 个换，先变成 1 个：' + toOne(a, b, f[1], f[2]) },
        { tag: '第 1 步', text: '1 个' + f[0] + ' = ' + m + ' 个' + f[1] + ' = ' + plusChain(q, m) + ' 个' + f[2] + '。' },
        k === 2 ? { tag: '第 2 步', text: '2 个' + f[0] + '：' + m * q + ' + ' + m * q + ' = ' + ans + '（个）。' } : { tag: '验一验', text: m + ' 个' + f[1] + '，每个换 ' + q + ' 个' + f[2] + '，一共 ' + ans + ' 个 ✓' },
        { tag: '答', text: k + ' 个' + f[0] + '和 ' + ans + ' 个' + f[2] + '一样重。' }
      ]
      key = 'duo:chain,' + m + ',' + a + ',' + b + ',' + k
      lab = [k + ' 个' + f[0] + '和', '个' + f[2] + '一样重。']
    }
    return {
      topic: 'dengliangbc', variant: 'duo', stem: stem, answer: ans, unit: '个',
      ansLabel: '答：' + lab[0], ansSuffix: lab[1], workLabel: '列算式', solution: sol, key: key
    }
  }

  /* ---------------- ①还要再放几个 ---------------- */
  function genBu(s) {
    var d0 = s.difficulty || 'L1'
    var f = pickChain(3)
    var m = U.randInt(2, 3)
    var a = d0 === 'L1' ? 1 : U.pick([1, 2, 2])
    var q = U.randInt(2, d0 === 'L1' ? 3 : 4)
    var b = a * q
    var total = m * q
    if (total > cap(s)) return null
    var have = U.randInt(Math.max(1, Math.floor(total / 4)), total - 2)
    var ans = total - have
    var rel2 = a + ' 个' + f[1] + '和 ' + b + ' 个' + f[2] + '一样重'
    var stem = '1 个' + f[0] + '和 ' + m + ' 个' + f[1] + '一样重，' + rel2 + '。天平左边放 1 个' + f[0] + '，右边已经放了 ' + have + ' 个' + f[2] + '，还要再放几个' + f[2] + '才平？'
    return {
      topic: 'dengliangbc', variant: 'bu', stem: stem, answer: ans, unit: '个',
      ansLabel: '答：还要再放', ansSuffix: '个' + f[2] + '。', workLabel: '列算式',
      solution: [
        { tag: '想一想', text: '先算 1 个' + f[0] + '一共和几个' + f[2] + '一样重' + (a > 1 ? '：' + toOne(a, b, f[1], f[2]) : '。') },
        { tag: '第 1 步', text: '1 个' + f[0] + ' = ' + m + ' 个' + f[1] + ' = ' + plusChain(q, m) + ' 个' + f[2] + '。' },
        { tag: '第 2 步', text: '已经放了 ' + have + ' 个：' + total + ' − ' + have + ' = ' + ans + '（个）。' },
        { tag: '小心陷阱', text: total + ' 是一共要放的，问的是「还要再放几个」，要减去已经放的 ' + have + ' 个。' },
        { tag: '答', text: '还要再放 ' + ans + ' 个' + f[2] + '。' }
      ],
      key: 'bu:' + m + ',' + a + ',' + b + ',' + have
    }
  }

  /* ---------------- ①都和同一样一样重 ---------------- */
  function genGong(s) {
    var d0 = s.difficulty || 'L1'
    var f = pickChain(3) // f[0] 最重，是共同的那样
    var n = d0 === 'L3' ? U.randInt(1, 2) : 1
    var p = U.randInt(n + 1, 3), r = U.randInt(2, d0 === 'L1' ? 3 : 4)
    var q = p * r
    var c = d0 === 'L3' ? U.randInt(1, 3) : 1
    if (c === p) return null
    var ans = c * r
    if (q > cap(s) || ans > cap(s)) return null
    var stem = n + ' 个' + f[0] + '和 ' + p + ' 个' + f[1] + '一样重，' + n + ' 个' + f[0] + '也和 ' + q + ' 个' + f[2] + '一样重。' + c + ' 个' + f[1] + '和几个' + f[2] + '一样重？'
    return {
      topic: 'dengliangbc', variant: 'gong', stem: stem, answer: ans, unit: '个',
      ansLabel: '答：' + c + ' 个' + f[1] + '和', ansSuffix: '个' + f[2] + '一样重。', workLabel: '列算式',
      solution: [
        { tag: '想一想', text: f[1] + '和' + f[2] + '都和 ' + n + ' 个' + f[0] + '一样重，所以 ' + p + ' 个' + f[1] + '和 ' + q + ' 个' + f[2] + '也一样重（' + f[0] + '是中间那座桥）。' },
        { tag: '第 1 步', text: '先变成 1 个：' + toOne(p, q, f[1], f[2]) },
        c > 1 ? { tag: '第 2 步', text: c + ' 个' + f[1] + '：' + plusChain(r, c) + '（个）。' } : { tag: '验一验', text: p + ' 个' + f[1] + '，每个换 ' + r + ' 个，一共 ' + q + ' 个' + f[2] + '，和题目对得上 ✓' },
        { tag: '答', text: c + ' 个' + f[1] + '和 ' + ans + ' 个' + f[2] + '一样重。' }
      ],
      key: 'gong:' + n + ',' + p + ',' + q + ',' + c
    }
  }

  /* ---------------- ②盘里有两样 ---------------- */
  function genMix(s) {
    var d0 = s.difficulty || 'L1'
    var kind = d0 === 'L1' ? 'add' : d0 === 'L2' ? U.pick(['add', 'sub', 'sub']) : 'sub'
    var f, stem, ans, sol, key, lab
    if (kind === 'add') {
      f = pickChain(3) // 梨 > 香蕉位 > 苹果位
      var q = U.randInt(2, d0 === 'L1' ? 4 : 5), r = d0 === 'L1' ? 1 : U.randInt(1, 3)
      ans = q + r
      stem = '1 个' + f[0] + '和「1 个' + f[1] + '、' + r + ' 个' + f[2] + '」合起来一样重，1 个' + f[1] + '和 ' + q + ' 个' + f[2] + '一样重。1 个' + f[0] + '和几个' + f[2] + '一样重？'
      sol = [
        { tag: '想一想', text: '盘里有两样东西（' + f[1] + '和' + f[2] + '），先把' + f[1] + '换成' + f[2] + '，变成同一样再数。' },
        { tag: '第 1 步', text: '1 个' + f[1] + '换成 ' + q + ' 个' + f[2] + '，盘里就是 ' + q + ' 个' + f[2] + '和 ' + r + ' 个' + f[2] + '。' },
        { tag: '第 2 步', text: q + ' + ' + r + ' = ' + ans + '（个）。' },
        { tag: '小心陷阱', text: '别只算换出来的 ' + q + ' 个，盘里原来的 ' + r + ' 个' + f[2] + '也要加上。' },
        { tag: '答', text: '1 个' + f[0] + '和 ' + ans + ' 个' + f[2] + '一样重。' }
      ]
      key = 'mix:add,' + q + ',' + r + ',1'
      lab = ['1 个' + f[0] + '和', '个' + f[2] + '一样重。']
    } else {
      f = pickChain(3) // 哈密瓜 > 柚子 > 石榴
      var p = U.randInt(2, 3), q2 = U.randInt(2, d0 === 'L3' ? 4 : 3), r2 = d0 === 'L3' ? U.randInt(1, 2) : 1
      var w = d0 === 'L3' && U.rand() < 0.5 ? 2 : 1 // 问几个哈密瓜
      var one = p * q2 - r2
      ans = w * one
      if (one < 2 || ans > cap(s)) return null
      stem = '1 个' + f[0] + '和 ' + r2 + ' 个' + f[2] + '放在一边，和 ' + p + ' 个' + f[1] + '一样重；1 个' + f[1] + '和 ' + q2 + ' 个' + f[2] + '一样重。' + w + ' 个' + f[0] + '和几个' + f[2] + '一样重？'
      sol = [
        { tag: '想一想', text: '左边有两样（' + f[0] + '和' + f[2] + '），右边全换成' + f[2] + '，再把两边一样的' + f[2] + '拿掉，天平还平。' },
        { tag: '第 1 步', text: p + ' 个' + f[1] + '换成' + f[2] + '：' + plusChain(q2, p) + '（个）。现在 1 个' + f[0] + '和 ' + r2 + ' 个' + f[2] + '，与 ' + p * q2 + ' 个' + f[2] + '一样重。' },
        { tag: '第 2 步', text: '两边各拿掉 ' + r2 + ' 个' + f[2] + '：' + p * q2 + ' − ' + r2 + ' = ' + one + '（个），1 个' + f[0] + '和 ' + one + ' 个' + f[2] + '一样重。' + (w === 2 ? '2 个' + f[0] + '：' + one + ' + ' + one + ' = ' + ans + '（个）。' : '') },
        { tag: '小心陷阱', text: '左边的 ' + r2 + ' 个' + f[2] + '不是' + f[0] + '，要拿掉，答案不是 ' + p * q2 * w + '。' },
        { tag: '答', text: w + ' 个' + f[0] + '和 ' + ans + ' 个' + f[2] + '一样重。' }
      ]
      key = 'mix:sub,' + p + ',' + q2 + ',' + r2 + ',' + w
      lab = [w + ' 个' + f[0] + '和', '个' + f[2] + '一样重。']
    }
    return {
      topic: 'dengliangbc', variant: 'mix', stem: stem, answer: ans, unit: '个',
      ansLabel: '答：' + lab[0], ansSuffix: lab[1], workLabel: '列算式', solution: sol, key: key
    }
  }

  /* ---------------- 讲解页的天平小图（文字写在盘里） ---------------- */
  function balSVG(L, R, style) {
    return '<svg' + (style ? ' style="' + style + '"' : '') + ' viewBox="0 0 160 70" width="240" height="105">' +
      '<path d="M80 22V58M60 62H100M80 58L70 62M80 58L90 62" stroke="#000" stroke-width="2" fill="none"/>' +
      '<path d="M18 22H142" stroke="#000" stroke-width="2.4"/>' +
      '<path d="M8 40H62L50 52H20Z M98 40H152L140 52H110Z" fill="none" stroke="#000" stroke-width="1.4"/>' +
      '<path d="M35 22V40M125 22V40" stroke="#000" stroke-width="0.8"/>' +
      '<text x="35" y="36" font-size="10" text-anchor="middle">' + L + '</text>' +
      '<text x="125" y="36" font-size="10" text-anchor="middle">' + R + '</text>' +
      '</svg>'
  }

  var DENGLIANGBC = {
    id: 'dengliangbc',
    no: '21',
    stage: 'L1',
    name: '等量代换（补充）',
    lesson: {
      v2: true,
      type: 'method',
      title: '等量代换补充 · 方法讲解',
      goal: '会把「几个换几个」先变成「1 个换几个」，会把盘里的两样东西换成同一样。',
      think: {
        q: '1 个西瓜和 2 个哈密瓜一样重；1 个哈密瓜和 1 个石榴放一边，和 3 个柚子一样重；1 个柚子和 2 个石榴一样重。1 个西瓜和几个石榴一样重？',
        a: '10 个。3 个柚子 = 6 个石榴，拿掉一边一个石榴，1 个哈密瓜 = 5 个石榴；1 个西瓜 = 2 个哈密瓜 = 5 + 5 = 10 个石榴。'
      },
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '「等量代换」那一课学过：一个换几个，一层一层换。',
            '可要是天平告诉我们：2 个苹果和 6 个草莓一样重 —— 1 个苹果换几个草莓？还有的天平一边放了两样东西，又该怎么换？'
          ],
          figHTML: balSVG('2 苹果', '6 草莓', 'height:16mm;width:auto')
        },
        {
          kind: 'move',
          name: '几个换几个，先变成 1 个',
          tip: '「几个换几个」先平分，变成「1 个换几个」，再照老办法换。',
          steps: [
            '2 个苹果换 6 个草莓：6 平分成 2 份，3 + 3 = 6，1 个苹果换 3 个草莓。',
            '变成 1 个换几个以后，要几个就加几次。',
            '两样东西都和同一样东西一样重，它俩也能互相换。'
          ],
          pitfall: '问「还要再放几个」，算出一共要几个以后，别忘了减去已经放的。',
          figHTML: balSVG('1 苹果', '3 草莓', 'height:16mm;width:auto'),
          variants: ['duo', 'bu', 'gong']
        },
        {
          kind: 'move',
          name: '盘里两样，换成同一样',
          tip: '一边放了两样东西，就不能「1 个换几个」了：先把其中一样换掉，变成同一样。',
          steps: [
            '找能换的那一样，把它换成另一样。',
            '同一样的东西加在一起数。',
            '两边都有同样的东西，一起拿掉，天平还平。'
          ],
          pitfall: '盘里原来那几个别忘了：要加的加上，要拿掉的拿掉。',
          figHTML: balSVG('1 梨 + 1 苹果', '3 苹果', 'height:16mm;width:auto'),
          variants: ['mix']
        },
        {
          kind: 'pick',
          heading: '用哪一招？',
          rows: [
            ['几个和几个一样重 / 还要再放几个 / 都和同一样一样重', '几个换几个，先变成 1 个', ['duo', 'bu', 'gong']],
            ['一边放了两样东西', '盘里两样，换成同一样', ['mix']]
          ]
        },
        { kind: 'chant', chant: '几个换几个，先分成一个；两样放一起，换成同一样，一样的拿掉还平衡。' }
      ]
    },
    variants: [
      { id: 'duo', setting: 'vDbDuo', label: '几个换几个', idea: '「几个换几个」先平分成「1 个换几个」，再要几个就加几次，有桥就一层一层换。', gen: genDuo },
      { id: 'bu', setting: 'vDbBu', label: '还要再放几个', idea: '先算一共要放几个，再减去已经放了的，才是还要再放的。', gen: genBu },
      { id: 'mix', setting: 'vDbMix', label: '盘里有两样', idea: '一边放了两样，先把一样换成另一样；同样的加起来，两边都有的拿掉。', gen: genMix },
      { id: 'gong', setting: 'vDbGong', label: '都和同一样一样重', idea: '两样东西都和同一样东西一样重，它俩也一样重；再先变成 1 个换几个。', def: false, gen: genGong }
    ],
    generate: function (s) {
      return U.generateFrom(DENGLIANGBC.variants, s)
    },
    titleFor: function (s) {
      return '等量代换补充练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    }
  }

  DENGLIANGBC._balSVG = balSVG
  root.SumSum.aoshu.topics.dengliangbc = DENGLIANGBC
  root.SumSum.aoshu.topicList.push(DENGLIANGBC)
})(typeof window !== 'undefined' ? window : globalThis)
