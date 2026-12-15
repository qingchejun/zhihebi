/**
 * 知识点「汉字数字谜」（一年级下 12，对照学而思秘籍 2 级第 14 讲好方法 3～6、第 6 讲好方法 4；拆题笔记 docs/xes-2ji/12-汉字数字谜.md）。
 * 上一课「竖式数字谜」藏的是方框，每个方框可以是不同的数。这课藏的是汉字、字母：相同的字是相同的数，不同的字是不同的数。
 * method，三招：
 *   第一招 从知道得多的数位入手：同一个字在两处出现，先找只有一个字不知道的那一位（han）。
 *   第二招 相同加数看奇偶：两个相同的数相加，每一位的和是偶数；哪一位得数是奇数，说明后一位进了 1；三个相同的数相加，个位最多进 2（tong）。
 *   第三招 先化简、定范围：横式里两边都有的字先划掉，再看几个字只能是哪几个数（heng）。
 * 答案穷举：所有字试 0～9（不同的字不同的数，最高位不为 0），问的那个只能是一个数。
 * key 带全部参数，tools/check-aoshu-gen.js 的 checkHanzimi 另写一套穷举。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var PAIRS = [['水', '城'], ['学', '习'], ['美', '丽'], ['狂', '欢'], ['春', '天'], ['红', '花']]

  function retry(f, n) {
    return function (s) {
      for (var i = 0; i < (n || 300); i++) { var x = f(s); if (x) return x }
      return null
    }
  }

  /* 竖式：rows 字符串（数字或汉字），op '+' / '−'，可以三行加数。穷举所有字 */
  function solve(rows, op, chars) {
    var out = []
    var v = {}
    ;(function rec(i, used) {
      if (i === chars.length) {
        var nums = rows.map(function (r) { return r.split('').map(function (ch) { return v[ch] != null ? v[ch] : +ch }) })
        if (nums.some(function (n) { return n.length > 1 && n[0] === 0 })) return
        var vals = nums.map(function (n) { return +n.join('') })
        var lhs = vals.slice(0, -1), res = vals[vals.length - 1]
        var t = op === '+' ? lhs.reduce(function (a, b) { return a + b }, 0) : lhs[0] - lhs[1]
        if (t === res) out.push(JSON.parse(JSON.stringify(v)))
        return
      }
      for (var dg = 0; dg <= 9; dg++) if (!used[dg]) { used[dg] = 1; v[chars[i]] = dg; rec(i + 1, used); used[dg] = 0 }
      delete v[chars[i]]
    })(0, {})
    return out
  }
  function vsvg(rows, op) {
    var cols = Math.max.apply(null, rows.map(function (r) { return r.length }))
    var CW = 28, RH = 30, x0 = 30
    var W = x0 + cols * CW + 8, H = RH * rows.length + 14
    var o = ['<svg class="fig-hzm" viewBox="0 0 ' + W + ' ' + H + '" width="' + Math.round(W * 1.3) + '" height="' + Math.round(H * 1.3) + '">']
    rows.forEach(function (r, i) {
      var last = i === rows.length - 1
      var y = 4 + i * RH + (last ? 8 : 0)
      r.split('').forEach(function (ch, j) {
        var cx = x0 + (cols - r.length + j) * CW + CW / 2
        o.push('<text x="' + cx + '" y="' + (y + 22) + '" font-size="20" text-anchor="middle">' + ch + '</text>')
      })
    })
    o.push('<text x="12" y="' + (4 + (rows.length - 2) * RH + 22) + '" font-size="20" text-anchor="middle">' + (op === '+' ? '+' : '−') + '</text>')
    var ly = (rows.length - 1) * RH + 8
    o.push('<line x1="4" y1="' + ly + '" x2="' + (W - 4) + '" y2="' + ly + '" stroke="#000" stroke-width="1.8"/>')
    o.push('</svg>')
    return o.join('')
  }
  var SAME = '相同的字代表相同的数字，不同的字代表不同的数字。'

  /* ================= ① 从知道得多的数位入手 ================= */
  function genHan(s) {
    var d = s.difficulty || 'L1'
    var op = U.pick(['+', '−'])
    var a = R(11, 98), b = d === 'L1' && U.rand() < 0.5 ? R(2, 9) : R(11, 98)
    var c = op === '+' ? a + b : a - b
    if (c < 1 || (d !== 'L3' && c > 99) || c > 198) return null
    var rows = [String(a), String(b), String(c)]
    var all = rows.join('')
    /* 找一个出现至少两次的数字换成第一个字，再挑另一个只出现一次的换成第二个字 */
    var cnt = {}
    all.split('').forEach(function (ch) { cnt[ch] = (cnt[ch] || 0) + 1 })
    var twice = Object.keys(cnt).filter(function (k) { return cnt[k] >= 2 })
    if (!twice.length) return null
    var p = U.pick(PAIRS)
    var dA = U.pick(twice)
    var once = Object.keys(cnt).filter(function (k) { return k !== dA })
    if (!once.length) return null
    var dB = U.pick(once)
    var mapD = {}; mapD[dA] = p[0]; mapD[dB] = p[1]
    var pat = rows.map(function (r) { return r.split('').map(function (ch) { return mapD[ch] || ch }).join('') })
    /* 至少留一个数字没换，不然没有突破口 */
    if (!/\d/.test(pat.join(''))) return null
    var sols = solve(pat, op, p)
    if (sols.length !== 1) return null
    var ask = U.pick(p)
    var v = sols[0]
    var sol = [
      { tag: '想一想', text: SAME + '先找只有一个字不知道的那一位，算出来，别处一样的字就都知道了。' },
      { tag: '算一算', text: p[0] + ' = ' + v[p[0]] + '，' + p[1] + ' = ' + v[p[1]] + '（' + (op === '+' ? '看清有没有进位' : '看清有没有借位') + '）。' },
      { tag: '验一验', text: a + ' ' + (op === '+' ? '+' : '−') + ' ' + b + ' = ' + c + '，对了。' },
      { tag: '答', text: ask + ' = ' + v[ask] }
    ]
    return {
      topic: 'hanzimi', variant: 'han',
      stem: SAME + '竖式里的' + ask + '代表几？',
      stemHTML: SAME + '竖式里的「' + ask + '」代表几？<div>' + vsvg(pat, op) + '</div>',
      answer: v[ask], unit: '', ansLabel: '答：', ansSuffix: '', ansFields: [ask + ' ='],
      solution: sol, key: 'han:' + pat.join('|') + ':' + op + ':' + ask
    }
  }

  /* ================= ② 相同加数看奇偶 ================= */
  function genTong(s) {
    var d = s.difficulty || 'L1'
    var k = d === 'L3' && U.rand() < 0.6 ? 3 : 2
    var len = d === 'L1' ? 2 : U.pick([2, 3])
    if (k === 3) len = 2
    var letters = ['A', 'B', 'C'].slice(0, len)
    var n = len === 2 ? R(12, 98) : R(102, 499)
    var ds = String(n).split('')
    if (new Set(ds).size !== ds.length) return null
    var sum = n * k
    var word = letters.join('')
    var rows = []; for (var i = 0; i < k; i++) rows.push(word)
    rows.push(String(sum))
    var sols = solve(rows, '+', letters)
    if (sols.length !== 1) return null
    var odd = String(sum).split('').some(function (ch) { return +ch % 2 })
    if (k === 2 && d !== 'L1' && !odd) return null /* 提高挑战要有奇数位（要想到进位） */
    var sol = [{ tag: '想一想', text: k === 2 ? '两个相同的数相加，每一位都是「一个数 + 它自己」，和是偶数；哪一位得数是奇数，说明后面一位进了 1。' : '三个相同的数相加：个位 3 个一样的数最多 27，可能进 1 也可能进 2。' }]
    var sd = String(sum).split('').reverse(), nd = ds.slice().reverse()
    var carry = 0, names = ['个位', '十位', '百位']
    for (var p = 0; p < nd.length; p++) {
      var t = +nd[p] * k + carry
      sol.push({ tag: names[p], text: Array(k + 1).join(letters[len - 1 - p] + ' + ').replace(/ \+ $/, '') + (carry ? ' + ' + carry + '（进位）' : '') + ' 的个位是 ' + sd[p] + '：' + letters[len - 1 - p] + ' = ' + nd[p] + (t >= 10 ? '（' + t + '，进 ' + Math.floor(t / 10) + '）' : '') + '。' })
      carry = Math.floor(t / 10)
    }
    sol.push({ tag: '验一验', text: Array(k + 1).join(n + ' + ').replace(/ \+ $/, '') + ' = ' + sum + '。' })
    sol.push({ tag: '答', text: word + ' = ' + n })
    return {
      topic: 'hanzimi', variant: 'tong',
      stem: '不同的字母代表不同的数字。' + word + ' 代表的数是几？',
      stemHTML: '不同的字母代表不同的数字。<div>' + vsvg(rows, '+') + '</div>' + word + ' 代表的数是几？',
      answer: n, unit: '', ansLabel: '答：' + word + ' =', ansSuffix: '', ansFields: [word + ' ='],
      solution: sol, key: 'tong:' + k + ':' + word + ':' + sum
    }
  }

  /* ================= ③ 先化简、定范围（横式） ================= */
  function genHeng(s) {
    var d = s.difficulty || 'L1'
    var form = d === 'L1' ? 'a' : U.pick(['a', 'b'])
    var chars, set, check, stemEq, ask, simp
    if (form === 'a') {
      /* 四个字是 {0, x, y, x + y}：A + B + C + C = C + D → A + B + C = D */
      var x = R(1, 4), y = R(x + 1, 5)
      if (x + y > 9) return null
      set = [0, x, y, x + y]
      chars = U.pick([['数', '学', '花', '园'], ['小', '明', '真', '棒'], ['春', '天', '来', '了']])
      stemEq = chars[0] + ' + ' + chars[1] + ' + ' + chars[2] + ' + ' + chars[2] + ' = ' + chars[2] + ' + ' + chars[3]
      check = function (v) { return v[chars[0]] + v[chars[1]] + 2 * v[chars[2]] === v[chars[2]] + v[chars[3]] }
      ask = chars[3]
      simp = '两边都有一个' + chars[2] + '，划掉：' + chars[0] + ' + ' + chars[1] + ' + ' + chars[2] + ' = ' + chars[3] + '。三个不同的数加起来还在这几个数里，' + chars[3] + ' 只能是最大的 ' + (x + y) + '（0 + ' + x + ' + ' + y + '）。'
    } else {
      /* 每 + 天 + 都 = 快乐（两位数），五个字是给定的 5 个数（有 1） */
      set = [1].concat(U.shuffled([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4)).sort(function (p1, p2) { return p1 - p2 })
      chars = U.pick([['每', '天', '都', '快', '乐'], ['我', '们', '爱', '数', '学']])
      stemEq = chars[0] + ' + ' + chars[1] + ' + ' + chars[2] + ' = ' + chars[3] + chars[4]
      check = function (v) { return v[chars[0]] + v[chars[1]] + v[chars[2]] === 10 * v[chars[3]] + v[chars[4]] }
      ask = chars[3] + chars[4]
      var mx = set.slice(-3).reduce(function (p1, p2) { return p1 + p2 }, 0)
      simp = '三个数加起来最多 ' + set.slice(-3).join(' + ') + ' = ' + mx + '，「' + ask + '」是两位数，十位不会大于 ' + Math.floor(mx / 10) + '：先定十位，再拿剩下的数试个位。'
    }
    /* 穷举 */
    var sols = []
    ;(function rec(i, used, v) {
      if (i === chars.length) { if (check(v)) sols.push(Object.assign({}, v)); return }
      set.forEach(function (x2) { if (!used[x2]) { used[x2] = 1; v[chars[i]] = x2; rec(i + 1, used, v); used[x2] = 0 } })
    })(0, {}, {})
    if (!sols.length) return null
    var askVal = function (v) { return ask.length === 1 ? v[ask] : 10 * v[ask[0]] + v[ask[1]] }
    var vals = new Set(sols.map(askVal))
    if (vals.size !== 1) return null
    var ans = askVal(sols[0])
    var stem = SAME + stemEq + '，' + chars.join('、') + ' 分别代表 ' + set.join('、') + ' 中的一个数。「' + ask + '」代表几？'
    var sol = [
      { tag: '想一想', text: '先化简：两边一样的划掉；再看这几个字只能是哪几个数，定下范围。' },
      { tag: '化简', text: simp },
      { tag: '试一试', text: '比如 ' + chars.map(function (ch) { return ch + ' = ' + sols[0][ch] }).join('，') + '，' + stemEq.replace(/[^\s=+]/g, function (ch) { return sols[0][ch] != null ? sols[0][ch] : ch }) + '。别的填法「' + ask + '」也都是 ' + ans + '。' },
      { tag: '答', text: ask + ' = ' + ans }
    ]
    return {
      topic: 'hanzimi', variant: 'heng', stem: stem,
      answer: ans, unit: '', ansLabel: '答：', ansSuffix: '', ansFields: [ask + ' ='],
      solution: sol, key: 'heng:' + form + ':' + chars.join('') + ':' + set.join(',')
    }
  }

  var TOPIC = {
    id: 'hanzimi',
    no: '12',
    stage: 'L1B',
    name: '汉字数字谜',
    lesson: {
      v2: true,
      type: 'method',
      think: { q: '爱学习 + 爱学习 + 爱学习 = 975，相同的字是相同的数字，不同的字是不同的数字。「爱学习」是几？', a: '325。个位 3 个习的个位是 5：习 = 5（15，进 1）；十位 3 个学 + 1 的个位是 7：学 = 2；百位 3 个爱 = 9，爱 = 3。' },
      title: '汉字数字谜 · 方法讲解',
      goal: '算式里的数字换成了汉字、字母：相同的字是相同的数，不同的字是不同的数。先找只差一个字的那一位；两个相同的数相加看奇偶；横式先化简、再定范围。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '「竖式数字谜」那一课的方框各填各的。换成汉字：2水 + 水城 = 81，两个「水」一定是同一个数。',
            '十位 2 + 水 得 8 或 7（个位进 1）：水 = 6 时个位 6 + 城 一定进位，不行；所以 水 = 5，个位 5 + 城 = 11，城 = 6。'
          ]
        },
        {
          kind: 'move',
          name: '从知道得多的数位入手',
          tip: '同一个字出现在两个地方：先找只有一个字不知道的那一位，求出来，另一处就跟着知道了。',
          steps: [
            '数一数每一位有几个不知道的字，先算只有一个的那一位。',
            '要分情况时（有没有进位）两种都试，看哪种和别处对得上。',
            '算出的字代回每一处，验算一遍。'
          ],
          pitfall: '狂狂 − 4欢 = 8：十位 狂 − 4 = 0 或 狂 − 1 − 4 = 0。狂 = 4 时个位不够减不行，狂 = 5、欢 = 7（55 − 47 = 8）。',
          variants: ['han']
        },
        {
          kind: 'move',
          name: '相同加数看奇偶',
          tip: '两个相同的数相加，每一位都是「自己加自己」，是偶数；得数哪一位是奇数，就是后一位进了 1。',
          steps: [
            '从个位看：A + A 的个位是几，A 有两种可能（比如个位 8：A = 4 或 9）。',
            '前一位的得数是奇数，说明这一位进了位，A 取大的那个。',
            '三个相同的数相加：个位最多 9 + 9 + 9 = 27，可能进 1 也可能进 2。'
          ],
          pitfall: 'AB + AB = 58：十位 5 是奇数，说明个位进了 1，B + B = 18，B = 9；A + A + 1 = 5，A = 2。',
          variants: ['tong']
        },
        {
          kind: 'move',
          name: '先化简、定范围',
          tip: '横式里两边都有的字先划掉；几个字只能是给定的几个数，用大小定下最关键的那个。',
          steps: [
            '两边一样的字划掉，式子变短。',
            '想：三个不同的数加起来，最大能到几、最小是几。',
            '先定最大（或最高位）的那个字，剩下的试一试。'
          ],
          pitfall: '数 + 学 + 花 + 花 = 花 + 园，四个字是 0～3：划掉一个花，数 + 学 + 花 = 园，园只能是 3（0 + 1 + 2）。',
          variants: ['heng']
        },
        {
          kind: 'pick',
          rows: [
            ['竖式里有汉字，同一个字出现两次', '从知道得多的数位入手', ['han']],
            ['几个一样的字母数相加', '相同加数看奇偶', ['tong']],
            ['横式，给了几个字能是哪几个数', '先化简、定范围', ['heng']]
          ]
        },
        { kind: 'chant', chant: '相同的字相同的数，先找只差一个字；两数相同和是偶，奇数位上有进位；横式两边先划掉，再看大小定范围。' }
      ]
    },
    variants: [
      { id: 'han', setting: 'vHzHan', label: '汉字竖式', idea: '先找只有一个字不知道的那一位算出来，一样的字到处都知道了；要分有没有进位时两种都试。', gen: retry(genHan) },
      { id: 'tong', setting: 'vHzTong', label: '相同加数', idea: '两个相同的数相加每一位是偶数，得数是奇数的那一位说明后面进了 1；三个相同的数个位可能进 2。', gen: retry(genTong) },
      { id: 'heng', setting: 'vHzHeng', label: '横式定范围', idea: '两边一样的字先划掉，再用「几个不同的数加起来最大最小」定下关键的字。', gen: retry(genHeng) }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '汉字数字谜练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    }
  }

  TOPIC._test = { solve: solve }
  root.SumSum.aoshu.topics.hanzimi = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
