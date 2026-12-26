/**
 * 知识点「巧填算符（进阶）」（二年级上 08，对照学而思大白本二年级第 6 讲 1、5、10～15，3 级第 16 讲例 4、6；拆题笔记 docs/l2/二上-08-巧填算符进阶.md）。
 * method 四招：24 点凑 3×8、4×6（dian）；几个一样的数先凑最接近的（tong）；挨着的数字拼成两位数（pin）；让得数最大、最小（zui）。
 * 24 点、一样的数算法不止一种，答案给一种，解析写明别的也对。独立自检 tools/check-aoshu-gen.js 的 checkTianfujj。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('tianfujj', v, o) }
  function val(e) { return Function('return ' + e.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-'))() }

  /* ---------- 24 点 ---------- */
  /* 用两个 1～9 的数凑出 t：[算式, 数, 数] */
  function pair(t) {
    var out = [], a, b
    for (a = 1; a <= 9; a++) for (b = 1; b <= 9; b++) {
      if (a >= b && a + b === t) out.push([a + ' + ' + b, a, b])
      if (a - b === t) out.push([a + ' − ' + b, a, b])
      if (b > 1 && a > 1 && a / b === t) out.push([a + ' ÷ ' + b, a, b, 1])
    }
    return out
  }
  function genDian(s) {
    var d = s.difficulty, f = U.pick([[3, 8], [4, 6], [8, 3], [6, 4]]), x = f[0], y = f[1], ns, e, say
    if (d === 'L1') {
      var p = U.pick(pair(x))
      ns = [p[1], p[2], y]; e = (p[3] ? p[0] : '(' + p[0] + ')') + ' × ' + y
      say = '有 ' + y + '，就想 ' + x + ' × ' + y + ' = 24。剩下的 ' + p[1] + ' 和 ' + p[2] + ' 正好凑 ' + x + '：' + p[0] + ' = ' + x + '。'
    } else {
      if (d === 'L3' || U.rand() < 0.3) {
        var p1 = U.pick(pair(x)), p2 = U.pick(pair(y))
        ns = [p1[1], p1[2], p2[1], p2[2]]
        if (ns.indexOf(x) >= 0 || ns.indexOf(y) >= 0) return null
        e = '(' + p1[0] + ') × (' + p2[0] + ')'
        say = '两个凑 ' + x + '，另外两个凑 ' + y + '：' + p1[0] + ' = ' + x + '，' + p2[0] + ' = ' + y + '。'
      } else {
        /* 一个数就是 y，另外三个凑 x */
        var q = U.pick(pair(U.pick([x + 1, x + 2, x + 3, x + 4, x + 5]))), c = val(q[0]) - x
        ns = [q[1], q[2], c, y]; e = '(' + q[0] + ' − ' + c + ') × ' + y
        if (q[3] || c === y) return null
        say = '有 ' + y + '，就想 ' + x + ' × ' + y + ' = 24。另外三个凑 ' + x + '：' + q[0] + ' − ' + c + ' = ' + x + '。'
      }
      if (d === 'L2' && ns.indexOf(1) >= 0 && ns.lastIndexOf(1) !== ns.indexOf(1)) return null
    }
    if (val(e) !== 24) return null
    var sorted = ns.slice().sort(function (a, b) { return a - b })
    return mk('dian', {
      stem: '用 ' + sorted.join('、') + ' 这 ' + ns.length + ' 个数算出 24。每个数都要用、只能用一次，可以用 +、−、×、÷ 和括号。',
      ans: e + ' = 24', fields: [['算式', 'wide']],
      sol: [
        ['想一想', '24 = 3 × 8 = 4 × 6。看看能不能凑出 3 和 8，或者 4 和 6。'],
        ['凑一凑', say],
        ['列算式', e + ' = 24。'],
        ['说明', '算 24 的办法常常不止一种，别的算式只要每个数用一次、得 24，也对。']
      ], last: e + ' = 24（别的算法得 24 也对）。', key: sorted.join(',')
    })
  }

  /* ---------- 几个一样的数 ---------- */
  function genTong(s) {
    var d = s.difficulty, k = R(2, 9), n = d === 'L1' ? 3 : d === 'L2' ? 4 : 5
    var near = [[2, k + ' × ' + k, k * k], [1, String(k), k], [2, k + ' + ' + k, 2 * k]]
    if (n > 3) near.push([3, k + ' + ' + k + ' + ' + k, 3 * k])
    var rest = [[1, String(k), k, 1], [2, k + ' ÷ ' + k, 1, 1], [2, k + ' + ' + k, 2 * k, 0], [3, k + ' + ' + k + ' ÷ ' + k, k + 1, 0], [3, k + ' − ' + k + ' ÷ ' + k, k - 1, 0], [2, k + ' × ' + k, k * k, 1]]
    var a = U.pick(near), c = U.pick(rest)
    if (a[0] + c[0] !== n) return null
    var plus = !c[3] || U.rand() < 0.5, e = a[1] + (plus ? ' + ' : ' − ') + c[1], T = val(e)
    if (T < 1 || T > 90 || T === k * n || c[2] > a[2] + 40 || c[2] === 0) return null
    if (!plus && c[2] > a[2]) return null
    if (a[2] < c[2]) return null
    var row = []; for (var i = 0; i < n; i++) row.push(k)
    return mk('tong', {
      stem: '在 ○ 里填上 +、−、×、÷，让等式成立（可以重复用，不添括号）：　' + row.join(' ○ ') + ' = ' + T,
      ans: e + ' = ' + T, fields: [['填好的算式', 'wide']],
      sol: [
        ['想一想', '先用前面几个 ' + k + ' 凑一个靠近 ' + T + ' 的数：' + (a[0] > 1 ? a[1] + ' = ' + a[2] : k) + '。'],
        ['还差几', a[2] + (plus ? ' 比 ' + T + ' 少 ' : ' 比 ' + T + ' 多 ') + c[2] + '。剩下 ' + c[0] + ' 个 ' + k + '，要凑出 ' + c[2] + '：' + (c[0] > 1 ? c[1] + ' = ' + c[2] : '正好就是 ' + k) + '。'],
        ['合起来', e + ' = ' + T + '。'],
        ['说明', '有时不止一种填法，按「先乘除、后加减」算出来得 ' + T + ' 就对。']
      ], last: e + ' = ' + T + '（别的填法算出来对也可以）。', key: k + 'x' + n + '=' + T
    })
  }

  /* ---------- 拼成两位数，只填加号 ---------- */
  function cuts(ds) {
    var out = [], n = ds.length
    for (var m = 0; m < 1 << (n - 1); m++) {
      var parts = [String(ds[0])]
      for (var i = 1; i < n; i++) if (m >> (i - 1) & 1) parts.push(String(ds[i])); else parts[parts.length - 1] += ds[i]
      out.push(parts)
    }
    return out
  }
  function sum(p) { return p.reduce(function (a, b) { return a + Number(b) }, 0) }
  function genPin(s) {
    var d = s.difficulty, n = d === 'L1' ? 4 : d === 'L2' ? 5 : R(6, 7), a = R(1, 10 - n), ds = [], i
    for (i = 0; i < n; i++) ds.push(a + i)
    if (U.rand() < 0.4) ds.reverse()
    var all = cuts(ds), want = U.pick(all.filter(function (p) { var two = p.filter(function (x) { return x.length === 2 }).length; return p.every(function (x) { return x.length < 3 }) && two >= 1 && two <= (d === 'L3' ? 3 : 2) }))
    var T = sum(want), S = sum(ds)
    if (T > 150 || all.filter(function (p) { return sum(p) === T }).length !== 1) return null
    var lead = want.filter(function (x) { return x.length === 2 }), D = T - S, x9 = D / 9, e = want.join(' + ')
    return mk('pin', {
      stem: '在合适的地方填「+」，让等式成立（挨着的两个数字中间不填，就拼成一个两位数）：　' + ds.join('　') + ' = ' + T,
      ans: e + ' = ' + T, fields: [['填好的算式', 'wide']],
      sol: [
        ['第 1 步', '每个空都填「+」，得 ' + ds.join(' + ') + ' = ' + S + '，比 ' + T + ' 少 ' + D + '。'],
        ['第 2 步', '把两个数字拼起来会变大。像 ' + lead[0].split('').join(' + ') + ' 拼成 ' + lead[0] + '，' + lead[0].charAt(0) + ' 变成 ' + lead[0].charAt(0) + ' 个十，多了 ' + lead[0].charAt(0) + ' 个 9。'],
        ['第 3 步', '差 ' + D + '，就是差 ' + x9 + ' 个 9，所以拼起来的' + (lead.length > 1 ? '几个十位数字加起来是 ' + x9 + '：' + lead.map(function (x) { return x.charAt(0) }).join(' + ') + ' = ' + x9 : '十位数字是 ' + x9) + '。'],
        ['验一验', e + ' = ' + T + ' ✓']
      ], last: e + ' = ' + T + '。', key: ds.join('') + '=' + T
    })
  }

  /* ---------- 最大最小 ---------- */
  var TPL = { L1: ['□ × □ + □', '□ × □ − □'], L2: ['□ × □ − □ + □', '□ × (□ + □)', '□ × □ + □ − □'], L3: ['□ × □ − □ × □', '□ × □ + □ × □', '(□ + □) × □ − □', '□ × (□ − □) + □'] }
  function perms(a) { if (a.length < 2) return [a]; var o = []; a.forEach(function (x, i) { perms(a.slice(0, i).concat(a.slice(i + 1))).forEach(function (p) { o.push([x].concat(p)) }) }); return o }
  function put(tpl, p) { var i = 0; return tpl.replace(/□/g, function () { return p[i++] }) }
  /* 二年级没学负数：括号里、加最后一个数之前，每一步都要够减 */
  function gou(e) {
    var kh = /\((.*?)\)/.exec(e), qian = / \+ \d+$/.test(e) ? e.slice(0, e.lastIndexOf(' + ')) : e
    return (!kh || val(kh[1]) >= 0) && val(qian) >= 0
  }
  function genZui(s) {
    var d = s.difficulty, tpl = U.pick(TPL[d]), n = tpl.split('□').length - 1, ds = U.shuffled([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, n).sort(), max = U.rand() < 0.6
    if (d === 'L1' && ds[0] === 1) return null
    var got = perms(ds).map(function (p) { var e = put(tpl, p); return [val(e), e] }).filter(function (x) { return x[0] >= 0 && gou(x[1]) })
    got.sort(function (a, b) { return max ? b[0] - a[0] : a[0] - b[0] })
    var best = got[0], next = got.filter(function (x) { return x[0] !== best[0] })[0]
    if (!next || (!max && /−/.test(tpl) && d !== 'L1' && perms(ds).some(function (p) { return val(put(tpl, p)) < 0 }) && best[0] === 0)) return null
    var tip = max ? '想要最大：乘号两边放大的数，减号后面放小的数' : '想要最小：' + (/ − □/.test(tpl) ? '减号后面放大的数，乘号两边放小的数' : '乘号两边放小的数')
    return mk('zui', {
      stem: '把 ' + ds.join('、') + ' 填进 □ 里，每个数用一次，得数最' + (max ? '大' : '小') + '是几？' + (max || !/−/.test(tpl) ? '' : '（要够减）') + '　' + tpl, ans: best[0], label: '最' + (max ? '大' : '小') + '是', work: '算式',
      sol: [
        ['想一想', tip + '。' + (/\(/.test(tpl) ? '有括号的，要多试两种，看哪个数在括号外面合算。' : '')],
        ['填一填', best[1] + ' = ' + best[0] + '。'],
        ['比一比', '换个填法看看：' + next[1] + ' = ' + next[0] + '，没有它' + (max ? '大' : '小') + '。']
      ], key: tpl + ':' + ds.join('') + (max ? 'max' : 'min')
    })
  }

  var TOPIC = {
    id: 'tianfujj',
    no: '08',
    stage: 'L2A',
    name: '巧填算符（进阶）',
    lesson: {
      v2: true,
      type: 'method',
      title: '巧填算符（进阶） · 方法讲解',
      goal: '会算 24 点，会用几个一样的数凑得数，会把数字拼成两位数，还会让得数最大、最小。',
      think: {
        q: '用 4 个 4，加上 +、−、×、÷ 和括号，能不能分别得到 1、2、3？',
        a: '能。4 ÷ 4 + 4 − 4 = 1；4 ÷ 4 + 4 ÷ 4 = 2；(4 + 4 + 4) ÷ 4 = 3。别的办法算对也行。'
      },
      sections: [
        {
          kind: 'hook',
          paras: ['「巧填算符：加减乘除」那一课，我们会找能除的、会看得数大小。今天的题更像闯关：符号、括号、数的位置都由你定。', '先来一关：用 2、3、5、7，每个数用一次，算出 24。从哪儿下手？']
        },
        {
          kind: 'move',
          name: '24 点，凑 3 × 8 和 4 × 6',
          tip: '先别乱试，24 最常见的样子是 3 × 8 和 4 × 6。',
          steps: ['看有没有 3、4、6、8，有就先留着它。', '用剩下的数凑它的搭档：3 找 8，4 找 6。', '都没有，就两个凑一个、另外两个凑一个。'],
          pitfall: '每个数都要用上，而且只能用一次；先算的加减要加括号。',
          variants: ['dian']
        },
        {
          kind: 'move',
          name: '一样的数，先凑最接近的',
          tip: '先用两三个凑到得数旁边，再用剩下的补上差的。',
          steps: ['想一想 5 × 5、5 + 5 哪个最靠近得数。', '看还差几、多几。', '一样的两个数：相除得 1，相减得 0，用来补零头。'],
          pitfall: '5 ÷ 5 = 1 是补「差 1」的好帮手，别忘了它。',
          variants: ['tong']
        },
        {
          kind: 'move',
          name: '数字拼一拼，变成两位数',
          tip: '全填「+」不够大，就把两个数字拼成两位数。',
          steps: ['先全填「+」，看差多少。', '1 和 2 拼成 12，比 1 + 2 多 9；3 和 4 拼成 34，比 3 + 4 多 27，是 3 个 9。', '差几个 9，拼起来的十位数字加起来就是几。'],
          pitfall: '一个数字只能拼一次：2 已经拼进 12，就不能再拼成 23。',
          variants: ['pin']
        },
        {
          kind: 'move',
          name: '让得数最大、最小',
          tip: '乘号两边最重要，先安排它。',
          steps: ['要最大：两个大数放在乘号两边，减号后面放最小的。', '要最小：小的放在乘号两边，减号后面放大的。', '有括号的多试两种，比一比。'],
          pitfall: '不能凭感觉，填好以后换一换位置再算一次。',
          variants: ['zui']
        },
        {
          kind: 'pick',
          rows: [
            ['给几个数，算 24', '24 点，凑 3 × 8 和 4 × 6', ['dian']],
            ['好几个一样的数', '一样的数，先凑最接近的', ['tong']],
            ['一串数字，只填「+」', '数字拼一拼，变成两位数', ['pin']],
            ['问最大、最小是几', '让得数最大、最小', ['zui']]
          ]
        },
        { kind: 'chant', chant: '三八四六二十四，一样的数凑近些；差几个九拼几十，乘号两边先安排。' }
      ]
    },
    variants: [
      { id: 'dian', setting: 'vTjDian', label: '24 点', idea: '先想 3 × 8 和 4 × 6：手里有其中一个，就用剩下的数去凑它的搭档。', gen: U.retry(genDian) },
      { id: 'tong', setting: 'vTjTong', label: '几个一样的数', idea: '先用两三个凑出最靠近得数的数，看差几，再用剩下的几个去补，相除得 1 很有用。', gen: U.retry(genTong) },
      { id: 'pin', setting: 'vTjPin', label: '拼成两位数', idea: '先全填加号看差多少，两个数字拼成两位数，会多出「十位数字」个 9，用差多少来决定拼哪里。', gen: U.retry(genPin) },
      { id: 'zui', setting: 'vTjZui', label: '得数最大最小', idea: '先安排乘号两边：要最大放大的数，要最小放小的数；减号后面正好反过来，再换一换比一比。', gen: U.retry(genZui) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '巧填算符（进阶）练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.tianfujj = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
