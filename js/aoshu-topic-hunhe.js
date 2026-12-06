/**
 * 知识点「加减混合运算」（对照学而思 1 级第 9 讲好方法 1～3、第 19 讲好方法 1～3；拆题笔记 docs/xes-1ji/09-巧算加减法初步.md）。
 * trap 课：方法「从左往右，两两计算」+ 陷阱一「不能先算后面的」+ 陷阱二「有括号，先算括号」。
 * 变式：①连加连减 lr ②加减混合 mix ③带括号 paren ④括号 + 多个数 paren2（def: false）。
 * 题目是一串记号（数、'+'、'−'、'('、')'），key = 变式 + 算式；tools/check-aoshu-gen.js 的 checkHunhe 自己解析算式重算。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util

  function cap(d) { return d === 'L1' ? 20 : d === 'L2' ? 30 : 50 }
  function txt(tk) {
    return tk.map(function (t, i) {
      if (t === '(') return (i ? ' ' : '') + '('
      if (t === ')') return ')'
      if (t === '+' || t === '−') return ' ' + t
      return (i && tk[i - 1] !== '(' ? ' ' : '') + t
    }).join('')
  }
  function apply(x, op, y) { return op === '+' ? x + y : x - y }
  /* 从左往右算一串没有括号的；返回 { v, steps:[[x,op,y,r]] } */
  function flat(tk) {
    var v = tk[0], st = []
    for (var i = 1; i < tk.length; i += 2) {
      var r = apply(v, tk[i], tk[i + 1])
      st.push([v, tk[i], tk[i + 1], r])
      v = r
    }
    return { v: v, steps: st }
  }
  /* 先算括号，再从左往右；steps 里括号那步标 paren */
  function evaluate(tk) {
    var out = [], steps = []
    for (var i = 0; i < tk.length; i++) {
      if (tk[i] === '(') {
        var j = tk.indexOf(')', i)
        var f = flat(tk.slice(i + 1, j))
        f.steps.forEach(function (s) { steps.push({ s: s, paren: true }) })
        out.push(f.v)
        i = j
      } else out.push(tk[i])
    }
    var g = flat(out)
    g.steps.forEach(function (s) { steps.push({ s: s }) })
    return { v: g.v, steps: steps }
  }
  function okSteps(r, M) { return r.steps.every(function (x) { return x.s[3] >= 0 && x.s[3] <= M }) }
  function stepTxt(x) { return x.s[0] + ' ' + x.s[1] + ' ' + x.s[2] + ' = ' + x.s[3] }

  function solve(tk, variant, extra) {
    var r = evaluate(tk)
    var sol = []
    var hasP = tk.indexOf('(') >= 0
    sol.push({ tag: '想一想', text: hasP ? '有括号，先算括号里的；再从左往右，两个两个地算。' : '没有括号，从左往右，两个两个地算。' })
    r.steps.forEach(function (x, i) {
      sol.push({ tag: i === 0 ? '算一算' : '再算', text: (x.paren ? '括号里：' : i === 0 ? '先算前两个数：' : '') + stepTxt(x) })
    })
    if (extra) sol.push(extra)
    sol.push({ tag: '答', text: txt(tk) + ' = ' + r.v })
    return { r: r, sol: sol }
  }
  function q(variant, tk, extra) {
    var o = solve(tk, variant, extra)
    return {
      topic: 'hunhe', variant: variant, stem: '计算：' + txt(tk) + ' = ？', answer: o.r.v, unit: '',
      ansLabel: '答：' + txt(tk) + ' =', ansSuffix: '', workLabel: '一步一步算', solution: o.sol,
      key: variant + ':' + tk.join('')
    }
  }

  /* ---------------- ①连加、连减 ---------------- */
  function genLr(s) {
    var d = s.difficulty || 'L1', M = cap(d)
    var n = d === 'L3' && U.rand() < 0.5 ? 4 : 3
    var op = U.pick(['+', '−'])
    var tk = [U.randInt(op === '+' ? 1 : Math.floor(M / 2), op === '+' ? Math.floor(M / 2) : M)]
    for (var i = 1; i < n; i++) tk.push(op, U.randInt(1, d === 'L1' ? 9 : Math.floor(M / 3)))
    var r = evaluate(tk)
    if (!okSteps(r, M) || r.v < 1) return null
    return q('lr', tk)
  }

  /* ---------------- ②加减混合（先减后加最容易错） ---------------- */
  function genMix(s) {
    var d = s.difficulty || 'L1', M = cap(d)
    var n = d === 'L3' && U.rand() < 0.5 ? 4 : 3
    var ops = []
    for (var i = 1; i < n; i++) ops.push(U.pick(['+', '−']))
    if (ops.indexOf('+') < 0 || ops.indexOf('−') < 0) return null
    /* 先减后加（a − b + c）才有「先算后面」的陷阱，多出一些 */
    if (ops[0] === '+' && U.rand() < 0.5) return null
    var tk = [U.randInt(5, M)]
    ops.forEach(function (op) { tk.push(op, U.randInt(2, d === 'L1' ? 9 : Math.floor(M / 2))) })
    for (var z = 2; z < tk.length; z += 2) if (tk[z] === tk[z - 2]) return null
    var r = evaluate(tk)
    if (!okSteps(r, M)) return null
    var extra = null
    /* 「a − b + c」先算 b + c 的错法 */
    var k = tk.indexOf('−')
    if (k > 0 && tk[k + 2] === '+') {
      var wrong = tk.slice(0, k + 1).concat(['(', tk[k + 1], '+', tk[k + 3], ')']).concat(tk.slice(k + 4))
      var w = evaluate(wrong).v
      extra = { tag: '小心陷阱', text: '不能先算后面的 ' + tk[k + 1] + ' + ' + tk[k + 3] + (w >= 0 ? '：那样会算成 ' + w + '，错了。' : '：那样连减都不够减。') }
    } else extra = { tag: '小心陷阱', text: '加减混在一起，也是从左往右，不挑着先算后面的。' }
    return q('mix', tk, extra)
  }

  /* ---------------- ③带括号 ---------------- */
  function genParen(s) {
    var d = s.difficulty || 'L1', M = cap(d)
    var form = U.pick(d === 'L1' ? ['a+(b-c)', 'a-(b+c)', 'a-(b-c)'] : ['a+(b-c)', 'a-(b+c)', 'a-(b-c)', 'a-(b-c)'])
    var a = U.randInt(5, M), b = U.randInt(2, Math.floor(M * 0.8)), c = U.randInt(1, 9)
    var tk = form === 'a+(b-c)' ? [a, '+', '(', b, '−', c, ')'] : form === 'a-(b+c)' ? [a, '−', '(', b, '+', c, ')'] : [a, '−', '(', b, '−', c, ')']
    var r = evaluate(tk)
    if (!okSteps(r, M)) return null
    var noP = tk.filter(function (t) { return t !== '(' && t !== ')' })
    var w = flat(noP).v
    var extra = form === 'a+(b-c)' ? null : { tag: '小心陷阱', text: '不先算括号，从左往右算' + (w >= 0 && w <= M ? '会得 ' + w + '，错了' : '，连减都不够减') + '：括号要先算。' }
    return q('paren', tk, extra)
  }

  /* ---------------- ④括号 + 多个数 ---------------- */
  function genParen2(s) {
    var d = s.difficulty || 'L1', M = cap(d)
    var two = d === 'L3' && U.rand() < 0.5
    var tk
    if (!two) {
      var a = U.randInt(5, M), b = U.randInt(5, M), c = U.randInt(1, 9), e = U.randInt(1, d === 'L1' ? 9 : 20)
      var form = U.pick(['a-(b-c)+e', 'a+(b-c)-e', 'a-(b+c)+e', 'a+e-(b-c)'])
      tk = form === 'a-(b-c)+e' ? [a, '−', '(', b, '−', c, ')', '+', e]
        : form === 'a+(b-c)-e' ? [a, '+', '(', b, '−', c, ')', '−', e]
        : form === 'a-(b+c)+e' ? [a, '−', '(', b, '+', c, ')', '+', e]
        : [a, '+', e, '−', '(', b, '−', c, ')']
    } else {
      var p = U.randInt(10, M), x = U.randInt(2, 9), y = U.randInt(2, 9), z = U.randInt(2, 9), w = U.randInt(2, 9)
      tk = U.rand() < 0.5 ? [p, '−', '(', x, '+', y, ')', '+', '(', z, '+', w, ')'] : [p, '+', '(', x, '+', y, ')', '−', '(', z, '+', w, ')']
    }
    var r = evaluate(tk)
    if (!okSteps(r, M)) return null
    return q('paren2', tk, { tag: '小心陷阱', text: '括号算完，剩下的还是从左往右，别又挑着算。' })
  }

  /* 讲解页小图：算式下面画线写先算的结果（递等）。marks: [[从第几个记号, 到第几个, 写的数]] */
  function lineSVG(tk, marks, style) {
    var xs = [], x = 8, W
    var parts = txt(tk).split(' ')
    var s = []
    parts.forEach(function (p) {
      var w = p.length * 13 + 6
      xs.push([x, x + w - 6])
      s.push('<text x="' + x + '" y="22" font-size="22" font-family="KL">' + p + '</text>')
      x += w + 6
    })
    W = x + 4
    marks.forEach(function (m) {
      var x1 = xs[m[0]][0], x2 = xs[m[1]][1]
      s.push('<path d="M' + x1 + ' 30H' + x2 + '" stroke="#000" stroke-width="1.6"/>')
      s.push('<text x="' + ((x1 + x2) / 2) + '" y="48" font-size="17" text-anchor="middle" font-family="KL">' + m[2] + '</text>')
    })
    return '<svg ' + (style ? 'style="' + style + '"' : '') + ' viewBox="0 0 ' + W + ' 54" width="' + W * 1.3 + '" height="70">' + s.join('') + '</svg>'
  }

  var TOPIC = {
    id: 'hunhe',
    no: '08',
    stage: 'L1',
    name: '加减混合运算',
    lesson: {
      v2: true,
      type: 'trap',
      think: { q: '18 − 7 + 5 和 18 − (7 + 5)，哪个得数大？大多少？', a: '18 − 7 + 5 = 16，18 − (7 + 5) = 6，前一个大 10。前一个是减 7 再加 5，后一个是减 7 再减 5，一个加、一个减，差了两个 5。' },
      title: '加减混合运算 · 方法讲解',
      goal: '会算三四个数的加减：没括号从左往右，两个两个地算；有括号先算括号。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '丁丁带了 13 元，买了 6 元的面包和 3 元的香肠，还剩几元？列出来是 13 − 6 − 3。',
            '三个数一起，怎么算？一次只能算两个数：先算 13 − 6 = 7，再算 7 − 3 = 4，还剩 4 元。'
          ],
          figHTML: lineSVG([13, '−', 6, '−', 3], [[0, 2, '7']], 'height:13mm;width:auto')
        },
        {
          kind: 'move',
          name: '从左往右，两两计算',
          tip: '没有括号，就从左往右，先算前两个数，结果再和下一个数算。',
          steps: [
            '先算前两个数，在下面画一条线，写上结果。',
            '用这个结果和下一个数接着算。',
            '一直算到最后一个数。'
          ],
          pitfall: '7 + 4 + 8：先算 7 + 4 = 11，再算 11 + 8 = 19。',
          figHTML: lineSVG([7, '+', 4, '+', 8], [[0, 2, '11']], 'height:13mm;width:auto'),
          variants: ['lr']
        },
        {
          kind: 'move',
          role: 'trap',
          name: '不能先算后面的',
          tip: '加和减混在一起，也是从左往右，不能挑后面的先算。',
          steps: [
            '15 − 7 + 9：先算 15 − 7 = 8，再算 8 + 9 = 17。',
            '要是先算 7 + 9 = 16，就成了 15 − 16，错了。'
          ],
          pitfall: '先减后加的算式，最容易被先算后面的「+」骗到。',
          figHTML: lineSVG([15, '−', 7, '+', 9], [[0, 2, '8']], 'height:13mm;width:auto'),
          variants: ['mix']
        },
        {
          kind: 'move',
          role: 'trap',
          name: '有括号，先算括号',
          tip: '括号是在说：这一块先算！算完括号，剩下的还是从左往右。',
          steps: [
            '圈出括号，先算括号里的。',
            '用括号的结果和外面的数接着算。',
            '括号外面还有几个数，就从左往右。'
          ],
          pitfall: '19 − (4 + 6)：先算 4 + 6 = 10，再算 19 − 10 = 9；从左往右算成 19 − 4 + 6 = 21 就错了。',
          figHTML: lineSVG([19, '−', '(', 4, '+', 6, ')'], [[2, 4, '10']], 'height:13mm;width:auto'),
          variants: ['paren', 'paren2']
        },
        {
          kind: 'pick',
          rows: [
            ['全是加，或全是减', '从左往右，两两计算', ['lr']],
            ['有加有减，没有括号', '不能先算后面的', ['mix']],
            ['有括号', '有括号，先算括号', ['paren', 'paren2']]
          ]
        },
        { kind: 'chant', chant: '没有括号从左往右，两个两个往下算；看见括号先算它，算完再往右边走。' }
      ]
    },
    variants: [
      { id: 'lr', setting: 'vHhLr', label: '连加、连减', idea: '从左往右，先算前两个数，用结果和下一个数接着算。', gen: genLr },
      { id: 'mix', setting: 'vHhMix', label: '加减混合', idea: '加减混在一起也是从左往右，不能先算后面的加法。', gen: genMix },
      { id: 'paren', setting: 'vHhParen', label: '带括号', idea: '先算括号里的，再用结果和外面的数算。', gen: genParen },
      { id: 'paren2', setting: 'vHhParen2', label: '括号和多个数', def: false, idea: '有括号先算括号里的，算完括号，剩下的几个数还是从左往右两个两个地算。', gen: genParen2 }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '加减混合运算练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    }
  }

  TOPIC._test = { evaluate: evaluate, txt: txt, lineSVG: lineSVG }
  root.SumSum.aoshu.topics.hunhe = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
