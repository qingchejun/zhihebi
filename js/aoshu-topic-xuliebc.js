/**
 * 知识点「数列找规律（补充）」（对照学而思 1 级第 14 讲好方法 4、5；拆题笔记 docs/xes-1ji/14-数列规律初步.md）。
 * 原课「数列找规律」（相邻比一比、隔一个看、加的数每次多 1）不动，这里只放原课没有的：
 *   第一招 隔两个看：三串数交叉在一起（第 1、4、7 个一串……）（sanchong）。
 *   第二招 一个图里算一算：三角形上面的数 = 下面两个数的和 / 差，信封上面 = 下面三个数的和（tuxin）。
 *   第三招 同一个位置连起来看：每个三角形同一个位置上的数各是一串（weizhi）。
 * key 带全部数字，tools/check-aoshu-gen.js 的 checkXuliebc 独立重算并查「另一种看法也说得通」的题没出。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util

  var STEP_MAX = { L1: 4, L2: 6, L3: 9 }
  function cap(s) { return U.diff(s).numMax }
  function stepMax(s) { return STEP_MAX[s.difficulty] || STEP_MAX.L1 }

  /* 一串数是不是每次加（减）一样多 */
  function isArith(a) {
    if (a.length < 3) return true
    for (var i = 2; i < a.length; i++) if (a[i] - a[i - 1] !== a[1] - a[0]) return false
    return true
  }
  function every(a, k, r) {
    var out = []
    for (var i = r; i < a.length; i += k) out.push(a[i])
    return out
  }
  /* 隔两个看以前，别的看法（挨着比、加的数有规律、隔一个看）都说不通才出 */
  function otherRuleFits(t) {
    if (isArith(t)) return true
    var d = []
    for (var i = 1; i < t.length; i++) d.push(t[i] - t[i - 1])
    if (isArith(d)) return true
    if (isArith(every(t, 2, 0)) && isArith(every(t, 2, 1))) return true
    return false
  }

  function stemOf(terms, blank) {
    return '找规律，填一填：' + terms.map(function (t, i) { return i === blank ? '（　）' : String(t) }).join('、')
  }

  /* ---------------- ①隔两个看（三串数交叉） ---------------- */
  function genSanchong(s) {
    var c = cap(s), sm = stepMax(s), d0 = s.difficulty || 'L1'
    var rounds = d0 === 'L1' ? 3 : 4
    var starts = [], steps = [], zero = 0
    for (var g = 0; g < 3; g++) {
      var st = U.rand() < 0.25 && zero === 0 ? 0 : U.randInt(2, sm) * (d0 !== 'L1' && U.rand() < 0.35 ? -1 : 1)
      if (st === 0) zero++
      var lo = st < 0 ? -st * (rounds - 1) : 0
      var hi = st > 0 ? c - st * (rounds - 1) : c
      if (hi < lo + 1) return null
      starts.push(U.randInt(Math.max(lo, 1), hi))
      steps.push(st)
    }
    var terms = []
    for (var r = 0; r < rounds; r++) for (var k = 0; k < 3; k++) terms.push(starts[k] + steps[k] * r)
    if (otherRuleFits(terms)) return null
    /* 三串得能分得开：不能有两串一模一样 */
    if ((starts[0] === starts[1] && steps[0] === steps[1]) || (starts[1] === starts[2] && steps[1] === steps[2]) || (starts[0] === starts[2] && steps[0] === steps[2])) return null
    var blank = U.randInt(6, terms.length - 1)
    var gi = blank % 3, stepHere = steps[gi]
    if (stepHere === 0 && U.rand() < 0.7) return null // 空少挖在不变的那串
    function list(g) {
      var a = []
      for (var i = g; i < terms.length; i += 3) a.push(i === blank ? '（　）' : String(terms[i]))
      return a.join('、')
    }
    function rule(g) { return steps[g] === 0 ? '都是 ' + starts[g] : steps[g] > 0 ? '每次加 ' + steps[g] : '每次减 ' + (-steps[g]) }
    var posName = ['第 1、4、7' + (rounds > 3 ? '、10' : '') + ' 个', '第 2、5、8' + (rounds > 3 ? '、11' : '') + ' 个', '第 3、6、9' + (rounds > 3 ? '、12' : '') + ' 个']
    var prev = terms[blank - 3]
    var calc = stepHere === 0 ? '这一串都是 ' + terms[blank] + '。' :
      '接在 ' + prev + ' 后面：' + prev + (stepHere > 0 ? ' + ' + stepHere : ' − ' + (-stepHere)) + ' = ' + terms[blank] + '。'
    return {
      topic: 'xuliebc',
      variant: 'sanchong',
      stem: stemOf(terms, blank),
      answer: terms[blank],
      unit: '',
      ansLabel: '答：括号里填',
      ansSuffix: '。',
      workLabel: '规律',
      solution: [
        { tag: '想一想', text: '挨着比忽大忽小，隔一个看也没规律 —— 试试隔两个看：' + posName.join('一串，') + '一串。' },
        { tag: '找规律', text: [0, 1, 2].map(function (g) { return posName[g] + '：' + list(g) + '，' + rule(g) }).join('；') + '。' },
        { tag: '算一算', text: '括号是第 ' + (blank + 1) + ' 个，在' + posName[gi] + '这一串，' + calc },
        { tag: '验一验', text: '填进去三串分开读：' + [0, 1, 2].map(function (g) { return every(terms, 3, g).join('、') }).join('｜') + '，每串规律都对 ✓' },
        { tag: '答', text: '括号里填 ' + terms[blank] + '。' }
      ],
      key: 'sanchong:' + terms.join(',') + ':' + blank
    }
  }

  /* ---------------- 三角形 / 信封图 ---------------- */
  function f2(n) { return +n.toFixed(2) }
  function num(x, y, v, size) {
    var q = v === null
    return '<text x="' + f2(x) + '" y="' + f2(y) + '" font-size="' + (size || 13) + '" text-anchor="middle"' + (q ? ' font-weight="bold"' : '') + '>' + (q ? '?' : v) + '</text>'
  }
  /* figs: [{t, l, r}] 或 [{t, l, b, r}]（信封）；值为 null 的位置画 ? */
  function figsSVG(figs, style, labels) {
    var env = figs[0].b !== undefined
    var W = 66, H = 58
    var s = ['<svg class="fig-tall"' + (style ? ' style="' + style + '"' : '') + ' viewBox="0 0 ' + (W * figs.length + 4) + ' ' + (labels ? H + 12 : H) + '" width="' + (W * figs.length + 4) * 1.4 + '" height="' + (labels ? H + 12 : H) * 1.4 + '">']
    figs.forEach(function (f, i) {
      var x = 4 + i * W
      if (env) {
        s.push('<rect x="' + x + '" y="6" width="58" height="46" fill="none" stroke="#000" stroke-width="1.4"/>')
        s.push('<path d="M' + x + ' 6L' + (x + 29) + ' 29L' + (x + 58) + ' 6M' + x + ' 52L' + (x + 29) + ' 29L' + (x + 58) + ' 52" fill="none" stroke="#000" stroke-width="0.8"/>')
        s.push(num(x + 29, 21, f.t, 12), num(x + 10, 34, f.l, 11), num(x + 48, 34, f.r, 11), num(x + 29, 48, f.b, 11))
      } else {
        s.push('<path d="M' + (x + 29) + ' 3L' + (x + 58) + ' 54L' + x + ' 54Z" fill="none" stroke="#000" stroke-width="1.4"/>')
        s.push('<path d="M' + (x + 12.6) + ' 32H' + (x + 45.4) + 'M' + (x + 29) + ' 32V54" fill="none" stroke="#000" stroke-width="0.8"/>')
        s.push(num(x + 29, 28, f.t, 12), num(x + 17, 49, f.l, 12), num(x + 41, 49, f.r, 12))
      }
      if (labels) s.push('<text x="' + (x + 29) + '" y="' + (H + 9) + '" font-size="8" text-anchor="middle">' + labels[i] + '</text>')
    })
    s.push('</svg>')
    return s.join('')
  }

  var POS = { t: '上面', l: '左下', r: '右下', b: '下面' }

  /* ---------------- ②一个图里算一算 ---------------- */
  function genTuxin(s) {
    var c = cap(s), d0 = s.difficulty || 'L1'
    var op = d0 === 'L1' ? 'sum' : d0 === 'L2' ? U.pick(['sum', 'sum', 'diff']) : U.pick(['sum', 'diff', 'sum3'])
    var lo = d0 === 'L1' ? 2 : 3
    var figs = []
    for (var i = 0; i < 4; i++) {
      var f
      if (op === 'sum3') {
        var a = U.randInt(lo, Math.floor(c / 3)), b = U.randInt(lo, Math.floor(c / 3)), e = U.randInt(lo, Math.floor(c / 3))
        f = { t: a + b + e, l: a, b: b, r: e }
      } else if (op === 'sum') {
        var x = U.randInt(lo, c - lo), y = U.randInt(lo, c - x)
        if (x + y < 5) return null
        f = { t: x + y, l: x, r: y }
      } else {
        var big = U.randInt(lo + 2, c), small = U.randInt(lo, big - 2)
        f = { t: big - small, l: big, r: small }
      }
      figs.push(f)
    }
    var fi = d0 === 'L3' ? U.randInt(1, 3) : 3
    var keys = op === 'sum3' ? ['t', 'l', 'b', 'r'] : ['t', 'l', 'r']
    var pos = d0 === 'L1' ? (U.rand() < 0.7 ? 't' : U.pick(['l', 'r'])) : U.pick(keys)
    var ans = figs[fi][pos]
    /* 同一个位置连起来要是也成一串，就有两种看法，丢掉 */
    var others = figs.filter(function (_, i) { return i !== fi }).map(function (f) { return f[pos] })
    if (isArith(others)) return null
    var shown = figs.map(function (f, i) {
      var o = {}
      keys.forEach(function (k) { o[k] = i === fi && k === pos ? null : f[k] })
      return o
    })
    var f0 = figs[0], f1 = figs[1]
    function eq(f) {
      return op === 'sum' ? f.l + ' + ' + f.r + ' = ' + f.t : op === 'diff' ? f.l + ' − ' + f.r + ' = ' + f.t : f.l + ' + ' + f.b + ' + ' + f.r + ' = ' + f.t
    }
    var ruleTxt = op === 'sum' ? '上面的数 = 左下 + 右下' : op === 'diff' ? '上面的数 = 左下 − 右下' : '上面的数 = 左、下、右三个数的和'
    var g = figs[fi], calc
    if (pos === 't') calc = eq(g).replace(/= \d+$/, '= ' + ans)
    else if (op === 'sum') calc = g.t + ' − ' + (pos === 'l' ? g.r : g.l) + ' = ' + ans + '（上面是两个数的和，知道和、知道一个，用减法）'
    else if (op === 'diff') calc = pos === 'l' ? g.t + ' + ' + g.r + ' = ' + ans + '（左下 − ' + g.r + ' = ' + g.t + '，倒过来用加法）' : g.l + ' − ' + g.t + ' = ' + ans + '（' + g.l + ' 减几等于 ' + g.t + '）'
    else {
      var rest = ['l', 'b', 'r'].filter(function (k) { return k !== pos }).map(function (k) { return g[k] })
      calc = g.t + ' − ' + rest[0] + ' − ' + rest[1] + ' = ' + ans
    }
    var stem = '找规律，在「?」处填数。'
    return {
      topic: 'xuliebc',
      variant: 'tuxin',
      stem: stem,
      stemHTML: stem + '<div>' + figsSVG(shown) + '</div>',
      answer: ans,
      unit: '',
      ansLabel: '答：「?」处填',
      ansSuffix: '。',
      workLabel: '算一算',
      solution: [
        { tag: '想一想', text: '数在图形里，先看一个图形里面的几个数有什么关系。' },
        { tag: '找规律', text: '第 1 个：' + eq(f0) + '；第 2 个：' + eq(f1) + ' —— ' + ruleTxt + '。' },
        { tag: '算一算', text: '「?」在第 ' + (fi + 1) + ' 个的' + POS[pos] + '：' + calc + '。' },
        { tag: '验一验', text: '填进去：' + eq(g) + ' ✓' },
        { tag: '答', text: '「?」处填 ' + ans + '。' }
      ],
      key: 'tuxin:' + op + ':' + figs.map(function (f) { return keys.map(function (k) { return f[k] }).join('-') }).join(',') + ':' + fi + pos
    }
  }

  /* ---------------- ③同一个位置连起来看 ---------------- */
  function genWeizhi(s) {
    var c = cap(s), sm = stepMax(s), d0 = s.difficulty || 'L1'
    var seq = {}
    var keys = ['t', 'l', 'r']
    for (var k = 0; k < 3; k++) {
      var st = U.randInt(2, sm) * (d0 !== 'L1' && U.rand() < 0.4 ? -1 : 1)
      var lo = st < 0 ? -st * 3 + 1 : 1, hi = st > 0 ? c - st * 3 : c
      if (hi < lo) return null
      var a0 = U.randInt(lo, hi)
      seq[keys[k]] = [a0, a0 + st, a0 + 2 * st, a0 + 3 * st]
    }
    if (seq.t[1] - seq.t[0] === seq.l[1] - seq.l[0] && seq.l[1] - seq.l[0] === seq.r[1] - seq.r[0] && d0 === 'L1' && U.rand() < 0.6) return null
    var figs = [0, 1, 2, 3].map(function (i) { return { t: seq.t[i], l: seq.l[i], r: seq.r[i] } })
    var fi = d0 === 'L3' ? U.randInt(1, 3) : 3
    var pos = U.pick(keys)
    /* 一个图里加一加、减一减要是也说得通（哪怕只是看得见的三个），就有两种看法，丢掉 */
    var full = figs.filter(function (_, i) { return i !== fi })
    function allHold(fn) { return full.every(fn) }
    if (allHold(function (f) { return f.t === f.l + f.r }) || allHold(function (f) { return f.t === f.l - f.r }) || allHold(function (f) { return f.t === f.r - f.l }) ||
      allHold(function (f) { return f.l === f.t + f.r }) || allHold(function (f) { return f.r === f.t + f.l })) return null
    var ans = figs[fi][pos]
    var shown = figs.map(function (f, i) { return { t: i === fi && pos === 't' ? null : f.t, l: i === fi && pos === 'l' ? null : f.l, r: i === fi && pos === 'r' ? null : f.r } })
    var sq = seq[pos], st2 = sq[1] - sq[0]
    var row = sq.map(function (v, i) { return i === fi ? '（　）' : String(v) }).join('、')
    var nb = fi > 0 ? sq[fi - 1] : sq[fi + 1]
    var calc = fi > 0 ? nb + (st2 > 0 ? ' + ' + st2 : ' − ' + (-st2)) + ' = ' + ans : nb + (st2 > 0 ? ' − ' + st2 : ' + ' + (-st2)) + ' = ' + ans
    var f0 = figs[0]
    var stem = '找规律，在「?」处填数。'
    return {
      topic: 'xuliebc',
      variant: 'weizhi',
      stem: stem,
      stemHTML: stem + '<div>' + figsSVG(shown) + '</div>',
      answer: ans,
      unit: '',
      ansLabel: '答：「?」处填',
      ansSuffix: '。',
      workLabel: '规律',
      solution: [
        { tag: '想一想', text: '先在一个图里算：第 1 个 ' + f0.l + ' + ' + f0.r + ' = ' + (f0.l + f0.r) + '，不是 ' + f0.t + '，减也不对 —— 一个图里算不出来，就把同一个位置的数连起来看。' },
        { tag: '找规律', text: '每个图的' + POS[pos] + '：' + row + '，' + (st2 > 0 ? '每次加 ' + st2 : '每次减 ' + (-st2)) + '。' },
        { tag: '算一算', text: calc + '。' },
        { tag: '验一验', text: '连起来读：' + sq.join('、') + '，每次都' + (st2 > 0 ? '多 ' + st2 : '少 ' + (-st2)) + ' ✓' },
        { tag: '答', text: '「?」处填 ' + ans + '。' }
      ],
      key: 'weizhi:' + figs.map(function (f) { return f.t + '-' + f.l + '-' + f.r }).join(',') + ':' + fi + pos
    }
  }

  var XULIEBC = {
    id: 'xuliebc',
    no: '15',
    stage: 'L1',
    name: '数列找规律（补充）',
    lesson: {
      v2: true,
      type: 'method',
      title: '数列找规律补充 · 方法讲解',
      goal: '会隔两个看三串数，会在图形里找数的规律：先在一个图里算，算不出就连同一个位置。',
      think: {
        q: '找规律填数：三角形（上 3，下 1、2）、（上 6，下 2、4）、（上 9，下 3、6）、（上 ?，下 4、?）。',
        a: '右下是 8，上面是 12。右下连起来 2、4、6、8（同一个位置每次加 2）；再在这个图里算：4 + 8 = 12。两招一起用。'
      },
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '「数列找规律」那一课学过：挨着比，比不出就隔一个看。今天学两种新的：',
            '1、5、20、1、7、18、1、9、16…… 隔一个看也不对，要隔两个看；数还会藏在三角形里，上下的数有关系。'
          ],
          figHTML: figsSVG([{ t: 9, l: 4, r: 5 }, { t: null, l: 8, r: 6 }], 'height:14mm;width:auto')
        },
        {
          kind: 'move',
          name: '隔两个看',
          tip: '隔一个看还没规律，就隔两个看：三串数交叉在一起。',
          steps: [
            '挨着比、隔一个看，都看不出规律。',
            '第 1、4、7 个一串，第 2、5、8 个一串，第 3、6、9 个一串，各找各的规律（有的一串一直不变）。',
            '括号是第几个，就在哪一串里算。'
          ],
          pitfall: '数括号是第几个时一个一个点着数，别数错了串。',
          variants: ['sanchong']
        },
        {
          kind: 'move',
          name: '一个图里算一算',
          tip: '数在图形里，先看一个图形里面：上面的数和下面的数有什么关系。',
          steps: [
            '拿第 1 个图试：下面两个数加一加、减一减，看是不是等于上面的数。',
            '再拿第 2 个图验一验，每个图都对，规律才算找到。',
            '「?」在上面就照着算；在下面就倒过来算（知道和求一个数，用减法）。'
          ],
          pitfall: '只看一个图就下结论不行，至少验两个。',
          figHTML: figsSVG([{ t: 9, l: 4, r: 5 }], 'height:16mm;width:auto'),
          variants: ['tuxin']
        },
        {
          kind: 'move',
          name: '同一个位置连起来看',
          tip: '一个图里加不出、减不出，就把每个图同一个位置的数连成一串。',
          steps: [
            '上面的数连起来一串，左下的数一串，右下的数一串。',
            '「?」在哪个位置，就看那一串：每次加几、减几。',
            '照规律算出「?」，再连起来读一遍。'
          ],
          pitfall: '先试第二招：一个图里能算出来，就不用连位置。',
          variants: ['weizhi']
        },
        {
          kind: 'pick',
          heading: '用哪一招？',
          rows: [
            ['一排数，挨着比、隔一个看都不行', '隔两个看', ['sanchong']],
            ['数在图形里，一个图里能加出来、减出来', '一个图里算一算', ['tuxin']],
            ['数在图形里，一个图里算不出来', '同一个位置连起来看', ['weizhi']]
          ]
        },
        { kind: 'chant', chant: '隔一个不行隔两个；图里先算加和减，算不出来连位置。' }
      ]
    },
    variants: [
      {
        id: 'sanchong',
        setting: 'vXbSan',
        label: '隔两个看（三串数）',
        idea: '挨着比、隔一个看都没规律，就隔两个看：第 1、4、7 个一串，第 2、5、8 个一串，第 3、6、9 个一串，括号在哪串就照哪串算。',
        gen: genSanchong
      },
      {
        id: 'tuxin',
        setting: 'vXbTu',
        label: '一个图里算一算',
        idea: '先看一个图里面：下面的数加一加、减一减是不是等于上面的数，验过两个图再算「?」，在下面就倒过来用减法。',
        gen: genTuxin
      },
      {
        id: 'weizhi',
        setting: 'vXbWei',
        label: '同一个位置连起来看',
        idea: '一个图里算不出关系，就把每个图同一个位置的数连成一串，看每次加几、减几。',
        gen: genWeizhi
      }
    ],
    generate: function (s) {
      return U.generateFrom(XULIEBC.variants, s)
    },
    titleFor: function (s) {
      return '数列找规律补充练习 · ' + U.diff(s).numMax + '以内'
    }
  }

  XULIEBC._figsSVG = figsSVG
  root.SumSum.aoshu.topics.xuliebc = XULIEBC
  root.SumSum.aoshu.topicList.push(XULIEBC)
})(typeof window !== 'undefined' ? window : globalThis)
