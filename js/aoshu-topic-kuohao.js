/**
 * 知识点「添括号和去括号」（二年级上 06，对照学而思秘籍 3 级第 11 讲例 3、4 和两节旧课；拆题笔记 docs/l2/二上-06-添括号和去括号.md）。
 * 旧课「加减法添去括号」（一）（二）合成一课。method 两招：减去一个和 = 连着减（chai 拆开、bao 打包）；减去一个差，多减的加回来（cha、fill 填符号、mist 小马虎）。
 * 三档：入门 100 以内；提高 200 以内；挑战 1000 以内、三个数。独立自检 tools/check-aoshu-gen.js 的 checkKuohao。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('kuohao', v, o) }
  function lv(s) { return s.difficulty === 'L3' ? 2 : s.difficulty === 'L2' ? 1 : 0 }

  /* a − (b + c)：a 和其中一个数尾巴一样，拆开先减它 */
  function genChai(s) {
    var k = lv(s), same = [R(12, 49), R(23, 89), R(123, 489)][k], round = [R(1, 4) * 10, R(5, 10) * 10, R(2, 5) * 100][k], a = same + round, c = [R(3, 9), R(12, 48), R(26, 98)][k]
    if (round - c < 2 || c % 10 === same % 10 || c === same) return null
    var x = U.rand() < 0.5 ? [same, c] : [c, same], ans = round - c
    return mk('chai', {
      stem: '巧算：' + a + ' − (' + x[0] + ' + ' + x[1] + ') = ？', ans: ans, label: '得数是', work: '巧算',
      sol: [
        ['想一想', '减去两个数的和，就是两个都要减，可以一个一个地减。' + a + ' 和 ' + same + ' 的尾巴一样，先减它最方便。'],
        ['拆括号', a + ' − (' + x[0] + ' + ' + x[1] + ') = ' + a + ' − ' + same + ' − ' + c + '。'],
        ['算一算', a + ' − ' + same + ' = ' + round + '，' + round + ' − ' + c + ' = ' + ans + '。'],
        ['小心陷阱', '拆开以后，两个数前面都是减号，不能写成 ' + a + ' − ' + x[0] + ' + ' + x[1] + '。']
      ], key: a + ',' + x.join(',')
    })
  }
  /* a − b − c（− d）：合起来是整十整百，打包一起减 */
  function genBao(s) {
    var k = lv(s), b = [R(3, 28), R(14, 78), R(116, 278)][k], T = [R(2, 5) * 10, R(5, 12) * 10, R(3, 6) * 100][k], c = T - b, e = 0
    var a = T + [R(5, 48), R(12, 90), R(26, 290)][k]
    if (b % 10 === 0 || c < 3 || c === b || a % 10 === b % 10 || a % 10 === c % 10) return null
    var t = [b, c]
    if (k === 2 && U.rand() < 0.5) { e = R(1, 2) * 100; t = [b, e, c] }
    var all = T + e, ans = a - all
    if (ans < 2) return null
    return mk('bao', {
      stem: '巧算：' + a + ' − ' + t.join(' − ') + ' = ？', ans: ans, label: '得数是', work: '巧算',
      sol: [
        ['想一想', '一个一个减很麻烦。看看要减的几个数，' + b + ' + ' + c + ' = ' + T + '，正好是整' + (T % 100 ? '十' : '百') + '数，打成一包一起减。'],
        ['添括号', a + ' − ' + t.join(' − ') + ' = ' + a + ' − (' + (e ? [b, c, e] : t).join(' + ') + ')。'],
        ['算一算', a + ' − ' + all + ' = ' + ans + '。'],
        ['小心陷阱', '外面都是减，括号里面要用加：两次拿走的合起来，是一共拿走的。']
      ], key: a + ',' + t.join(',')
    })
  }
  /* 减去一个差：a − (b − c)，a 和 b 同尾；或 a − b + c，b − c 是整十，打包 */
  function genCha(s) {
    var k = lv(s), form = k === 0 ? 'chai' : U.pick(['chai', 'bao']), a, b, c, ans
    if (form === 'chai') {
      b = [R(12, 39), R(23, 89), R(123, 389)][k]; var rd = [R(1, 5) * 10, R(3, 10) * 10, R(1, 5) * 100][k]
      a = b + rd; c = [R(2, 9), R(6, 19), R(17, 98)][k]
      if (c >= b || c % 10 === b % 10) return null
      ans = rd + c
      return mk('cha', {
        theme: form, stem: '巧算：' + a + ' − (' + b + ' − ' + c + ') = ？', ans: ans, label: '得数是', work: '巧算',
        sol: [
          ['想一想', '本来只要减「' + b + ' 少 ' + c + '」那么多。先痛快地减掉整个 ' + b + '，就多减了 ' + c + '，要加回来。'],
          ['拆括号', a + ' − (' + b + ' − ' + c + ') = ' + a + ' − ' + b + ' + ' + c + '。'],
          ['算一算', a + ' − ' + b + ' = ' + rd + '，' + rd + ' + ' + c + ' = ' + ans + '。'],
          ['验一验', '先算括号：' + b + ' − ' + c + ' = ' + (b - c) + '，' + a + ' − ' + (b - c) + ' = ' + ans + ' ✓']
        ], key: 'chai:' + [a, b, c]
      })
    }
    c = [0, R(6, 48), R(27, 98)][k]; var g = [0, R(2, 7) * 10, R(1, 4) * 100][k]
    b = c + g; a = g + [0, R(12, 88), R(26, 380)][k]; ans = a - g
    if (a < b || c % 10 === 0 || a % 10 === b % 10 || (a + c) % 10 === 0) return null
    return mk('cha', {
      theme: form, stem: '巧算：' + a + ' − ' + b + ' + ' + c + ' = ？', ans: ans, label: '得数是', work: '巧算',
      sol: [
        ['想一想', '减掉 ' + b + '，又加回 ' + c + '，其实一共只减了 ' + b + ' − ' + c + ' 这么多，正好是整' + (g % 100 ? '十' : '百') + '数。'],
        ['添括号', a + ' − ' + b + ' + ' + c + ' = ' + a + ' − (' + b + ' − ' + c + ')。'],
        ['算一算', b + ' − ' + c + ' = ' + g + '，' + a + ' − ' + g + ' = ' + ans + '。'],
        ['小心陷阱', '添上括号，里面的 + ' + c + ' 要变成 − ' + c + '。写成 ' + b + ' + ' + c + ' 就错了。']
      ], key: 'bao:' + [a, b, c]
    })
  }
  /* 填符号：去括号、添括号各两种，偶尔混进前面是加号的 */
  function genFill(s) {
    var k = lv(s), c = [R(2, 9), R(11, 39), R(27, 98)][k], b = c + [R(2, 9), R(12, 40), R(31, 150)][k], a = b + c + [R(5, 30), R(20, 70), R(60, 400)][k]
    var out = U.rand() < (k ? 0.25 : 0) ? '+' : '−', inn = U.pick(['+', '−']), add = U.rand() < 0.5
    var flip = out === '−' ? (inn === '+' ? '−' : '+') : inn
    /* 去括号：a − (b in c) = a − b ○ c，填 flip；添括号：a − b in c = a − (b ○ c)，也填 flip */
    var stem = add ? a + ' ' + out + ' ' + b + ' ' + inn + ' ' + c + ' = ' + a + ' ' + out + ' (' + b + ' ○ ' + c + ')' : a + ' ' + out + ' (' + b + ' ' + inn + ' ' + c + ') = ' + a + ' ' + out + ' ' + b + ' ○ ' + c
    var why = out === '+' ? '括号前面是加号，括号里外符号不变。' : add ? (inn === '−' ? '连着减两次，就是减去它们的和，括号里用加。' : '减掉 ' + b + ' 又加回 ' + c + '，其实少减了 ' + c + '，括号里用减。') : (inn === '+' ? '减去两个数的和，两个都要减，后面还是减。' : '整个 ' + b + ' 都减掉，多减了 ' + c + '，要加回来。')
    var v = calc(a, out, calc(b, inn === '+' && !add ? '+' : !add ? '−' : flip, c))
    return mk('fill', {
      theme: (add ? 'tian' : 'qu') + out + inn, stem: '○ 里填「+」还是「−」？　' + stem, ans: flip, label: '○ 里填', work: '想一想',
      sol: [['想一想', why], ['验一验', '两边都算一遍，得数都是 ' + v + ' ✓']], last: '○ 里填「' + flip + '」。', key: (add ? 't' : 'q') + out + inn + [a, b, c]
    })
  }
  function calc(x, op, y) { return op === '+' ? x + y : x - y }
  /* 小马虎：a − (b − c) 错算成 a − b − c；或 a − (b + c) 错算成 a − b + c。告诉错的得数，求对的 */
  function genMist(s) {
    var k = lv(s), c = [R(2, 9), R(6, 19), R(12, 45)][k], b = c + [R(3, 20), R(10, 40), R(20, 99)][k], a = b + c + [R(4, 30), R(8, 60), R(20, 200)][k]
    var cha = k === 0 || U.rand() < 0.6, right = cha ? a - (b - c) : a - (b + c), wrong = cha ? a - b - c : a - b + c, nm = U.pick(U.NAMES), hide = k > 0
    var e1 = '□ − (□ ' + (cha ? '−' : '+') + ' ' + c + ')', e2 = '□ − □ ' + (cha ? '− ' : '+ ') + c
    if (!hide) { e1 = a + ' − (' + b + ' − ' + c + ')'; e2 = a + ' − ' + b + ' − ' + c }
    return mk('mist', {
      theme: cha ? 'cha' : 'he', stem: nm + '把 ' + e1 + ' 算成了 ' + e2 + '，得 ' + wrong + '。' + (hide ? '（两个 □ 里的数没有抄错）' : '') + '正确的得数是多少？', ans: right, label: '正确的得数是', work: '算一算',
      sol: [
        ['想一想', cha ? '减去一个差，后面的 ' + c + ' 应该加回来，' + nm + '却又减了一次。该加的没加，少了 ' + c + '；不该减的减了，又少了 ' + c + '。' : '减去一个和，后面的 ' + c + ' 也要减，' + nm + '却加上了。该减的没减，多了 ' + c + '；不该加的加了，又多了 ' + c + '。'],
        ['第 1 步', '一共' + (cha ? '少' : '多') + '算了 ' + c + ' + ' + c + ' = ' + 2 * c + '。'],
        ['第 2 步', wrong + (cha ? ' + ' : ' − ') + 2 * c + ' = ' + right + '。'],
        ['小心陷阱', '差的是两个 ' + c + '，不是一个。']
      ], key: (cha ? 'c' : 'h') + (hide ? wrong + ',' + c : [a, b, c])
    })
  }

  /* 圆点小图：一共、拿走、加回 */
  var TOPIC = {
    id: 'kuohao',
    no: '06',
    stage: 'L2A',
    name: '添括号和去括号',
    lesson: {
      v2: true,
      type: 'method',
      title: '添括号和去括号 · 方法讲解',
      goal: '括号前面是减号时，会把括号拆开，也会把几个数打成一包，算得又快又对。',
      think: {
        q: '200 − (100 − 37) − 37 等于几？',
        a: '100。先拆括号：200 − 100 + 37 − 37，加 37 又减 37 抵消了，剩下 200 − 100 = 100。'
      },
      sections: [
        {
          kind: 'hook',
          paras: ['小明有 50 元，买一本书要 18 元，可以用一张 3 元的优惠券。他先付了 18 元，店员再退给他 3 元。', '写成 50 − 18 + 3。也可以说：书只要 18 − 3 元，写成 50 − (18 − 3)。两个算式一样大，可括号里外的符号怎么变了？'],
          figHTML: U.rowsSVG([['先付', '', '18 元'], ['退回', '', '3 元'], ['只花', '', '18 − 3 = 15 元']])
        },
        {
          kind: 'move',
          name: '减去一个和，连着减',
          tip: '一包里有两样，两样都要减。拆开一个一个减，或者打成一包一起减。',
          steps: ['看到括号里是加：拆开，两个数都减，挑好算的先减。', '看到连着减：两个数合起来正好是整十整百，就打成一包，83 − 8 − 42 = 83 − (8 + 42)。', '算出得数。'],
          pitfall: '176 − (32 + 76) 拆开是 176 − 32 − 76，两个都减。',
          figHTML: U.rowsSVG([['一起减', 'oooo(xxxxxx)'], ['分开减', 'oooo(xx)(xxxx)']]),
          variants: ['chai', 'bao']
        },
        {
          kind: 'move',
          name: '减去一个差，多减的加回来',
          tip: '先痛快地减掉大的，再把多减的加回来。',
          steps: ['看到 71 − (31 − 7)：先减掉整个 31。', '本来不该减那么多，多减了 7。', '把 7 加回来：71 − 31 + 7。'],
          pitfall: '括号前面是减号，拆括号时里面的 + 变 −、− 变 +；前面是加号就不用变。',
          figHTML: U.rowsSVG([['减 5', 'ooo(xxxxx)'], ['退 2', 'ooo oo(xxx)']]),
          variants: ['cha', 'fill', 'mist']
        },
        {
          kind: 'pick',
          rows: [
            ['减去（几 + 几），或者连着减', '减去一个和，连着减', ['chai', 'bao']],
            ['减去（几 − 几），或者减了又加', '减去一个差，多减的加回来', ['cha', 'fill', 'mist']]
          ]
        },
        { kind: 'chant', chant: '括号前面是减号，拆开添上都变号；减和就是连着减，减差多减要还掉。' }
      ]
    },
    variants: [
      { id: 'chai', setting: 'vKhChai', label: '减去一个和，拆开算', idea: '减去两个数的和就是两个都要减，拆开以后，先减尾巴一样的那个。', gen: U.retry(genChai) },
      { id: 'bao', setting: 'vKhBao', label: '连着减，打包算', idea: '连着减的几个数，合起来正好是整十整百，就用括号打成一包一起减。', gen: U.retry(genBao) },
      { id: 'cha', setting: 'vKhCha', label: '减去一个差', idea: '先把大的整个减掉，多减了几就加回几；倒过来，减了又加也能合成只减一个差。', lessonOk: function (q) { return q.theme === 'chai' }, gen: U.retry(genCha) },
      { id: 'fill', setting: 'vKhFill', label: '填符号', idea: '看括号前面：是减号，里面的加变减、减变加；是加号，符号不用变。', lessonOk: function (q) { return /−/.test(q.theme.slice(0, 5).replace(/^(tian|qu)/, '').charAt(0)) }, gen: U.retry(genFill) },
      { id: 'mist', setting: 'vKhMist', label: '小马虎忘了变号', idea: '符号弄反了，该加的减了，一来一去差了两个这个数，在错的得数上补回来。', gen: U.retry(genMist) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '添括号和去括号练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.kuohao = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
