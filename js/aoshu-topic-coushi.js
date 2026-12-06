/**
 * 知识点「02 凑十、平十和破十」：20 以内进退位计算的三把小钥匙。
 * 变式：①10 的好朋友（填空基本功）②凑十法（进位加）③破十法（退位减）④平十法（连减凑整）。
 * L1 限 20 以内；L2/L3 扩到几十几（如 29 + 6、25 − 9），拆分逻辑相同。
 * 讲解页 2026-12-05 升级成新版（lesson.v2，method）：凑十 → 破十 → 平十，配讲解视频。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util

  /* 变式①10 的好朋友：合起来是 10 的两个数，凑十法的基本功（不随难度变化） */
  var PAIR_TEXT = '1 和 9、2 和 8、3 和 7、4 和 6、5 和 5'
  function genFriend(s) {
    var a = U.pick([2, 3, 4, 6, 7, 8]) // 1+9、5+5 太顺口，不考
    var ans = 10 - a
    var form = U.pick(['sum', 'left', 'right'])
    var eq
    if (form === 'sum') eq = '10 = ' + a + ' + □'
    else if (form === 'left') eq = '□ + ' + a + ' = 10'
    else eq = a + ' + □ = 10'
    return {
      topic: 'coushi',
      variant: 'friend',
      theme: Math.min(a, ans), // 3+7 和 7+3 是同一对好朋友
      stem: '10 的好朋友，□ 里填几？　' + eq,
      answer: ans,
      unit: '',
      ansLabel: '答：□ 里填',
      ansSuffix: '。',
      workLabel: '算一算',
      solution: [
        { tag: '想一想', text: '合起来是 10 的两个数是「10 的好朋友」：' + PAIR_TEXT + '。' },
        { tag: '第 1 步', text: a + ' 的好朋友是 ' + ans + '：' + a + ' + ' + ans + ' = 10，所以 □ 里填 ' + ans + '。' },
        { tag: '验一验', text: '10 − ' + a + ' = ' + ans + '，正好 ✓' },
        { tag: '答', text: '□ 里填 ' + ans + '。' }
      ],
      key: 'friend:' + form + ',' + a
    }
  }

  /* 变式②凑十法：big + b（个位相加进位），把 b 拆成「凑整的」和「剩下的」 */
  function genCou(s) {
    var cap = U.diff(s).numMax
    var a = U.randInt(6, 9) // big 的个位
    var b = U.randInt(11 - a, 9) // 保证个位相加超过 10
    var maxT = Math.floor((cap - 9 - a) / 10)
    var t = s.difficulty === 'L1' ? 0 : U.randInt(0, Math.max(0, maxT))
    var big = t * 10 + a
    var split1 = 10 - a // 凑整需要的
    var split2 = b - split1 // 剩下的（≥1）
    var round = big + split1
    var ans = big + b
    return {
      topic: 'coushi',
      variant: 'cou',
      stem: '用凑十法算一算：' + big + ' + ' + b,
      answer: ans,
      unit: '',
      ansLabel: '答：' + big + ' + ' + b + ' =',
      ansSuffix: '。',
      workLabel: '分一分',
      solution: [
        { tag: '想一想', text: big + ' 差 ' + split1 + ' 就凑成 ' + round + '，先把它凑整。' },
        { tag: '第 1 步', text: '把 ' + b + ' 分成 ' + split1 + ' 和 ' + split2 + '。' },
        { tag: '第 2 步', text: big + ' + ' + split1 + ' = ' + round + '。' },
        { tag: '第 3 步', text: round + ' + ' + split2 + ' = ' + ans + '。' },
        { tag: '验一验', text: ans + ' − ' + b + ' = ' + big + '，倒回去正好 ✓' },
        { tag: '答', text: big + ' + ' + b + ' = ' + ans + '。' }
      ],
      key: 'cou:' + big + ',' + b
    }
  }

  /* 变式③破十法：M − d（个位不够减），把 M 拆出一个 10 来减 */
  function genPo(s) {
    var cap = U.diff(s).numMax
    var m = U.randInt(1, 8) // M 的个位
    var d = U.randInt(Math.max(m + 1, 6), 9) // 个位不够减；破十法减 6～9 这样的大数（和讲解页「用哪一招」一致）
    var maxT = Math.floor((cap - m) / 10)
    var t = s.difficulty === 'L1' ? 1 : U.randInt(1, Math.max(1, maxT))
    var M = t * 10 + m
    var left = M - 10
    var r1 = 10 - d
    var ans = M - d
    return {
      topic: 'coushi',
      variant: 'po',
      stem: '用破十法算一算：' + M + ' − ' + d,
      answer: ans,
      unit: '',
      ansLabel: '答：' + M + ' − ' + d + ' =',
      ansSuffix: '。',
      workLabel: '分一分',
      solution: [
        { tag: '想一想', text: '个位 ' + m + ' 不够减 ' + d + '，从 ' + M + ' 里拿出一个 10 来减——这就是破十法。' },
        { tag: '第 1 步', text: '把 ' + M + ' 分成 10 和 ' + left + '。' },
        { tag: '第 2 步', text: '10 − ' + d + ' = ' + r1 + '。' },
        { tag: '第 3 步', text: r1 + ' + ' + left + ' = ' + ans + '。' },
        { tag: '验一验', text: ans + ' + ' + d + ' = ' + M + '，加回去正好 ✓' },
        { tag: '答', text: M + ' − ' + d + ' = ' + ans + '。' }
      ],
      key: 'po:' + M + ',' + d
    }
  }

  /* 变式④平十法：M − d 连减凑整，先减掉 M 的个位到整十，再减剩下的 */
  function genPing(s) {
    var cap = U.diff(s).numMax
    var m = U.randInt(1, 8)
    var d = U.randInt(m + 1, Math.min(9, m + 3)) // 平十法：减数只比个位多 1～3（和讲解页「用哪一招」一致）
    var maxT = Math.floor((cap - m) / 10)
    var t = s.difficulty === 'L1' ? 1 : U.randInt(1, Math.max(1, maxT))
    var M = t * 10 + m
    var round = t * 10
    var rest = d - m
    var ans = round - rest
    return {
      topic: 'coushi',
      variant: 'ping',
      stem: '用平十法算一算：' + M + ' − ' + d,
      answer: ans,
      unit: '',
      ansLabel: '答：' + M + ' − ' + d + ' =',
      ansSuffix: '。',
      workLabel: '分一分',
      solution: [
        { tag: '想一想', text: '先把 ' + M + ' 减到整十，再减剩下的——这就是平十法（连减）。' },
        { tag: '第 1 步', text: '把 ' + d + ' 分成 ' + m + ' 和 ' + rest + '（先减的 ' + m + ' 正好是 ' + M + ' 的个位）。' },
        { tag: '第 2 步', text: M + ' − ' + m + ' = ' + round + '。' },
        { tag: '第 3 步', text: round + ' − ' + rest + ' = ' + ans + '。' },
        { tag: '验一验', text: ans + ' + ' + d + ' = ' + M + '，加回去正好 ✓' },
        { tag: '答', text: M + ' − ' + d + ' = ' + ans + '。' }
      ],
      key: 'ping:' + M + ',' + d
    }
  }


  /* ---------------- 讲解页的图（黑白内联 SVG） ---------------- */

  function svgOpen(w, h) {
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '">'
  }
  function txt(x, y, s, size) {
    return '<text x="' + x + '" y="' + y + '" font-size="' + (size || 16) + '" text-anchor="middle">' + s + '</text>'
  }

  /* 十格盒（2 行 × 5 格）：dots 个实心点，dash 里的格画虚线圈（要搬走 / 搬进来的那个） */
  function tenFrame(x0, y0, dots, dashAt, label) {
    var C = 18
    var o = []
    for (var i = 0; i < 10; i++) {
      var cx = x0 + (i % 5) * C
      var cy = y0 + Math.floor(i / 5) * C
      o.push('<rect x="' + cx + '" y="' + cy + '" width="' + C + '" height="' + C + '" fill="#fff" stroke="#000" stroke-width="1.2"/>')
      if (i < dots) o.push('<circle cx="' + (cx + C / 2) + '" cy="' + (cy + C / 2) + '" r="6" fill="#000"/>')
      if (dashAt.indexOf(i) >= 0) o.push('<circle cx="' + (cx + C / 2) + '" cy="' + (cy + C / 2) + '" r="6" fill="#fff" stroke="#000" stroke-width="1.4" stroke-dasharray="2.5 2"/>')
    }
    if (label) o.push(txt(x0 + 45, y0 + 52, label, 14))
    return o.join('')
  }
  /* 9 + 6：左盒 9 个、空 1 格；右盒 6 个里第 1 个（虚线）搬到左边 */
  var CS_HOOK = svgOpen(220, 70) +
    tenFrame(4, 4, 9, [9], '9') +
    '<g>' + tenFrame(124, 4, 0, [], '6') +
    [1, 2, 3, 4, 5].map(function (i) { return '<circle cx="' + (124 + (i % 5) * 18 + 9) + '" cy="' + (4 + Math.floor(i / 5) * 18 + 9) + '" r="6" fill="#000"/>' }).join('') +
    '<circle cx="133" cy="13" r="6" fill="#fff" stroke="#000" stroke-width="1.4" stroke-dasharray="2.5 2"/></g>' +
    '<path d="M128 30 Q110 50 88 32" fill="none" stroke="#000" stroke-width="1.4"/><path d="M88 32 l7 1 m-7 -1 l2 6" stroke="#000" stroke-width="1.4" fill="none"/>' +
    '</svg>'

  /* 分一分：上面一行算式，把第 at 个数拆成两块（分叉线），下面写两步算式 */
  function splitFig(tokens, at, parts, notes) {
    var X = []
    var x = 30
    tokens.forEach(function (t) { X.push(x + (t.length - 1) * 4.5); x += 20 + t.length * 9 })
    var w = Math.max(x + 10, 150)
    var o = [svgOpen(w, 70 + notes.length * 20)]
    tokens.forEach(function (t, i) { o.push(txt(X[i], 20, t, 18)) })
    var cx = X[at]
    ;[[-15, parts[0]], [15, parts[1]]].forEach(function (d) {
      o.push('<line x1="' + cx + '" y1="26" x2="' + (cx + d[0]) + '" y2="42" stroke="#000" stroke-width="1.4"/>')
      o.push(txt(cx + d[0], 58, d[1], 17))
    })
    notes.forEach(function (n, i) { o.push('<text x="4" y="' + (86 + i * 20) + '" font-size="14">' + n + '</text>') })
    return o.join('') + '</svg>'
  }
  var CS_SPLIT = splitFig(['6'], 0, ['1', '5'], [])
  var CS_COU = splitFig(['9', '+', '6', '=', '15'], 2, ['1', '5'], ['9 + 1 = 10', '10 + 5 = 15'])
  var CS_PO = splitFig(['15', '−', '9', '=', '6'], 0, ['10', '5'], ['10 − 9 = 1', '1 + 5 = 6'])
  var CS_PING = splitFig(['13', '−', '4', '=', '9'], 2, ['3', '1'], ['13 − 3 = 10', '10 − 1 = 9'])

  /*
   * 新版讲解页（lesson.v2，method）：凑十（加法）→ 破十（减法，减大数）→ 平十（减法，减数只比个位多一点）。
   * 破十、平十能算同一种题：第二招出场的理由是「破十要先减再加，绕一圈」，平十两步都是减，更顺。
   */
  var COUSHI_LESSON_V2 = {
    v2: true,
    type: 'method',
    think: {
      q: '不掰手指，算一算：38 + 5 = ?　43 − 5 = ?',
      a: '38 差 2 到 40：38 + 2 = 40，40 + 3 = 43。43 先减 3 到 40：43 − 3 = 40，40 − 2 = 38。几十几也能凑十、平十。'
    },
    title: '凑十、平十和破十 · 方法讲解',
    goal: '20 以内的进位加、退位减不掰手指：会用凑十、破十、平十把数拆一拆，先到 10，再算剩下的。',
    sections: [
      {
        kind: 'hook',
        heading: '先想一想',
        paras: [
          '9 + 6 等于几？掰手指要一个一个数 6 下，又慢又容易数错。',
          '看左边的盒子：9 个只差 1 个就装满 10 个。从 6 个里拿 1 个过去，一盒满了，还剩 5 个——一眼就知道是 15。'
        ],
        figHTML: CS_HOOK
      },
      {
        kind: 'know',
        heading: '先认识',
        cards: [
          { title: '10 的好朋友', text: '合起来是 10 的两个数：' + PAIR_TEXT + '。要背熟，凑十、破十都靠它。' },
          { title: '分一分', text: '一个数可以拆成两块：6 分成 1 和 5，画一个小叉，上面写 6，下面写 1 和 5。', figHTML: CS_SPLIT }
        ]
      },
      {
        kind: 'move',
        name: '凑十法',
        tip: '加法，个位加起来超过 10：先凑成 10，再加剩下的。',
        steps: [
          '看前面的数还差几到 10（找它的好朋友）。',
          '把后面的数分成「差的」和「剩下的」。',
          '先凑成 10，再加剩下的。'
        ],
        pitfall: '9 + 6：凑成 10 以后，别忘了还要加剩下的 5。',
        figHTML: CS_COU,
        variants: ['friend', 'cou']
      },
      {
        kind: 'move',
        name: '破十法',
        tip: '减法，个位不够减：拿出一个 10 来减。',
        steps: [
          '把前面的数分成 10 和几。',
          '先用 10 减去要减的数。',
          '再把差和剩下的几加起来。'
        ],
        pitfall: '15 − 9：10 − 9 = 1 以后，还要加上剩下的 5，答案是 6。',
        figHTML: CS_PO,
        variants: ['po']
      },
      {
        kind: 'move',
        name: '平十法',
        tip: '减法，个位不够减：先减到 10，再减剩下的。两步都是减。',
        steps: [
          '把要减的数分成「个位那么多」和剩下的。',
          '先减掉个位，正好退到 10。',
          '再从 10 里减掉剩下的。'
        ],
        pitfall: '13 − 4：先减 3 到 10，再减 1。第二步是减，不是加。',
        figHTML: CS_PING,
        variants: ['ping']
      },
      {
        kind: 'pick',
        rows: [
          ['加法，个位加起来超过 10', '凑十法', ['friend', 'cou']],
          ['减法，减 9、8 这样的大数', '破十法', ['po']],
          ['减法，减数只比个位多一点点', '平十法', ['ping']]
        ]
      },
      { kind: 'chant', chant: '加法凑成十，减法破十或平十；先到十，再算剩。' }
    ]
  }

  var COUSHI = {
    id: 'coushi',
    no: '03',
    stage: 'L1',
    name: '凑十、平十和破十',
    lesson: COUSHI_LESSON_V2,
    variants: [
      {
        id: 'friend',
        setting: 'vCsFriend',
        label: '10 的好朋友（凑十基本功）',
        idea: '不管空格在等号哪一边，都只问一件事：给出的这个数还差几就到 10 —— 想不起来就用 10 减它。',
        gen: genFriend
      },
      {
        id: 'cou',
        setting: 'vCsCou',
        label: '凑十法（进位加）',
        idea: '先看前面的数还差几就能凑成整十，把后面要加的数拆成这么多和剩下的，凑整以后再加剩下的。',
        gen: genCou
      },
      {
        id: 'po',
        setting: 'vCsPo',
        label: '破十法（退位减）',
        idea: '个位不够减，就从被减数里拿出一个 10 来减，减出来的差再和剩下的那部分合起来。',
        gen: genPo
      },
      {
        id: 'ping',
        setting: 'vCsPing',
        label: '平十法（连减凑整）',
        idea: '个位不够减，就把要减的数拆成两块：先减掉个位那么多退到整十，再从整十里减掉剩下的一块。',
        gen: genPing
      }
    ],
    generate: function (s) {
      return U.generateFrom(COUSHI.variants, s)
    },
    titleFor: function (s) {
      return '凑十平十破十练习 · ' + U.diff(s).numMax + '以内'
    }
  }

  root.SumSum.aoshu.topics.coushi = COUSHI
  root.SumSum.aoshu.topicList.push(COUSHI)
})(typeof window !== 'undefined' ? window : globalThis)
