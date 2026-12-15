/**
 * 知识点「竖式数字谜」（一年级下 11，对照学而思秘籍 2 级第 14 讲好方法 1～2、第 1 讲好方法 5～6；拆题笔记 docs/xes-2ji/11-竖式数字谜.md）。
 * 一上「数字谜问题（提高篇）」只有横式两个 □；「竖式加减和改错」学了进位借位。这课把竖式里的数字藏起来，一位一位找回来。
 * method，两招：
 *   第一招 从个位突破：个位最好算；加法越加越小说明有进位，减法越减越大说明有借位，标好进位借位再算下一位（ge）。
 *   第二招 从最高位突破：两位数加两位数得三位数，百位一定是 1；三位数减两位数得两位数，被减数百位是 1、十位要借（gao）。
 * 每列最多藏一个数字，答案是方框里的数，从上到下、从左到右依次写（如「8、5」）。
 * 答案穷举：每个方框试 0～9（最高位不是 0），竖式成立的填法恰好一种。key 带全部参数，tools/check-aoshu-gen.js 的 checkShushimi 另写一套穷举。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt

  function retry(f, n) {
    return function (s) {
      for (var i = 0; i < (n || 300); i++) { var x = f(s); if (x) return x }
      return null
    }
  }
  function calc(a, op, b) { return op === '+' ? a + b : a - b }

  /* 行：数字串（右对齐），hide：['r行c位'] —— 统一用 [行, 从右数第几位] */
  function rowsOf(a, op, b) { return [String(a), String(b), String(calc(a, op, b))] }
  /* 穷举：pattern = 三行字符串，'?' 是方框 */
  function solveAll(pat, op) {
    var qs = []
    pat.forEach(function (r, i) { r.split('').forEach(function (ch, j) { if (ch === '?') qs.push([i, j]) }) })
    var out = []
    var cur = pat.map(function (r) { return r.split('') })
    ;(function rec(k) {
      if (out.length > 1) return
      if (k === qs.length) {
        var nums = cur.map(function (r) { return r.join('') })
        if (nums.some(function (n) { return n.length > 1 && n[0] === '0' })) return
        if (calc(+nums[0], op, +nums[1]) === +nums[2]) out.push(qs.map(function (q) { return cur[q[0]][q[1]] }).join('、'))
        return
      }
      for (var dgt = 0; dgt <= 9; dgt++) { cur[qs[k][0]][qs[k][1]] = String(dgt); rec(k + 1) }
      cur[qs[k][0]][qs[k][1]] = '?'
    })(0)
    return out
  }

  /* 竖式 SVG：方框是空格子 */
  function svg(pat, op, cls, fill) {
    var cols = Math.max.apply(null, pat.map(function (r) { return r.length }))
    var CW = 26, RH = 30, x0 = 30
    var W = x0 + cols * CW + 8, H = RH * 3 + 14
    var o = ['<svg class="' + (cls || 'fig-ssm') + '" viewBox="0 0 ' + W + ' ' + H + '" width="' + Math.round(W * 1.3) + '" height="' + Math.round(H * 1.3) + '">']
    pat.forEach(function (r, i) {
      var y = 4 + i * RH + (i === 2 ? 8 : 0)
      r.split('').forEach(function (ch, j) {
        var c = cols - r.length + j
        var cx = x0 + c * CW + CW / 2
        if (ch === '?') {
          o.push('<rect x="' + (cx - 11) + '" y="' + (y + 2) + '" width="22" height="25" fill="none" stroke="#000" stroke-width="1.4"/>')
          if (fill) o.push('<text x="' + cx + '" y="' + (y + 22) + '" font-size="19" text-anchor="middle" font-weight="bold">' + fill.shift() + '</text>')
        } else o.push('<text x="' + cx + '" y="' + (y + 22) + '" font-size="20" text-anchor="middle">' + ch + '</text>')
      })
    })
    o.push('<text x="12" y="' + (4 + RH + 22) + '" font-size="20" text-anchor="middle">' + (op === '+' ? '+' : '−') + '</text>')
    o.push('<line x1="4" y1="' + (2 * RH + 8) + '" x2="' + (W - 4) + '" y2="' + (2 * RH + 8) + '" stroke="#000" stroke-width="1.8"/>')
    o.push('</svg>')
    return o.join('')
  }

  /* 每一列怎么推（从个位往高位），只在出题时用来写解析 */
  function explain(rows, op, hidden) {
    var cols = rows[2].length > rows[0].length ? rows[2].length : rows[0].length
    var lines = []
    var carry = 0
    var names = ['个位', '十位', '百位', '千位']
    for (var p = 0; p < cols; p++) {
      var dg = rows.map(function (r) { var j = r.length - 1 - p; return j >= 0 ? +r[j] : null })
      var hid = [0, 1, 2].filter(function (i) { return hidden.some(function (h) { return h[0] === i && h[1] === rows[i].length - 1 - p }) })
      var a = dg[0] || 0, b = dg[1] || 0, c = dg[2]
      var txt = ''
      if (op === '+') {
        var s = a + b + carry, out = s >= 10 ? 1 : 0
        if (dg[0] === null && dg[1] === null) { lines.push(names[p] + '：只有进上来的 ' + carry + '，所以和的' + names[p] + '是 ' + c + '。'); carry = 0; continue }
        var plus = (carry ? ' + 1（进位）' : '')
        if (hid.length) {
          var who = hid[0]
          if (who === 2) txt = names[p] + '：' + a + ' + ' + b + plus + ' = ' + s + '，方框填 ' + c + (out ? '，向前一位进 1' : '') + '。'
          else {
            var known = who === 0 ? b : a
            txt = names[p] + '：□ + ' + known + plus + ' 的个位是 ' + c + (out ? '，' + c + ' 比 ' + known + (carry ? ' + 1' : '') + ' 小（越加越小），一定进了位：□ + ' + known + plus + ' = ' + (c + 10) : '：□ + ' + known + plus + ' = ' + c) + '，□ = ' + dg[who] + '。'
          }
        } else txt = names[p] + '：' + a + ' + ' + b + plus + ' = ' + s + (out ? '，进 1' : '') + '。'
        lines.push(txt)
        carry = out
      } else {
        var top = a - carry, bor = top < b ? 1 : 0
        if (dg[1] === null && !hid.length) { lines.push(names[p] + '：' + a + (carry ? ' − 1（被借走）' : '') + ' = ' + (a - carry) + '。'); carry = 0; continue }
        var minus1 = carry ? ' − 1（被借走）' : ''
        if (hid.length) {
          var w2 = hid[0]
          if (w2 === 2) txt = names[p] + '：' + (bor ? '不够减，借 1 当 10，' + (a + 10) : a) + minus1 + ' − ' + b + ' = ' + c + '，方框填 ' + c + '。'
          else if (w2 === 1) txt = names[p] + '：' + a + minus1 + ' − □ = ' + c + (bor ? '，' + c + ' 比 ' + (a - carry) + ' 大（越减越大），一定借了位：' + (a - carry + 10) + ' − □ = ' + c : '') + '，□ = ' + b + '。'
          else txt = names[p] + '：□' + minus1 + ' − ' + b + ' = ' + c + (bor ? '，要借位：□ + 10' + minus1 + ' − ' + b + ' = ' + c : '') + '，□ = ' + a + '。'
        } else txt = names[p] + '：' + (bor ? (a + 10) : a) + minus1 + ' − ' + b + ' = ' + c + (bor ? '（借了位）' : '') + '。'
        lines.push(txt)
        carry = bor
      }
    }
    return lines
  }

  function build(variant, a, op, b, hidden) {
    var rows = rowsOf(a, op, b)
    var pat = rows.map(function (r, i) { return r.split('').map(function (ch, j) { return hidden.some(function (h) { return h[0] === i && h[1] === j }) ? '?' : ch }).join('') })
    if (!hidden.some(function (h) { return h[0] < 2 })) return null /* 方框都在得数里就只是算一算 */
    /* 每列最多一个方框 */
    var colsUsed = {}
    for (var k = 0; k < hidden.length; k++) { var col = rows[hidden[k][0]].length - 1 - hidden[k][1]; if (colsUsed[col]) return null; colsUsed[col] = 1 }
    var sols = solveAll(pat, op)
    if (sols.length !== 1) return null
    var ans = sols[0]
    var sol = [{ tag: '想一想', text: variant === 'ge' ? '从个位开始一位一位找：看清是加还是减，加法越加越小有进位，减法越减越大有借位。' : '先看最高位：两位数加两位数最多是 99 + 99 = 198，得三位数百位一定是 1；减法看被减数最高位。' }]
    explain(rows, op, hidden.map(function (h) { return h })).forEach(function (t, i) { sol.push({ tag: i ? '再算' : '算一算', text: t }) })
    sol.push({ tag: '验一验', text: a + ' ' + (op === '+' ? '+' : '−') + ' ' + b + ' = ' + calc(a, op, b) + '，对了。' })
    sol.push({ tag: '答', text: '方框里依次是 ' + ans })
    var stem = '在竖式的方框里填上合适的数字，使竖式成立。方框里的数从上到下、从左到右依次是几？'
    return {
      topic: 'shushimi', variant: variant, stem: stem,
      stemHTML: stem + '<div>' + svg(pat, op) + '</div>',
      diagramHTML: '<div class="sol-diagram">' + svg(pat, op, 'fig-ssms', ans.split('、')) + '</div>',
      answer: ans, unit: '', ansLabel: '答：', ansSuffix: '', ansFields: [['方框里依次填', 'wide']],
      solution: sol, key: variant + ':' + pat.join('|') + ':' + op
    }
  }
  function pickHidden(rows, n) {
    var cells = []
    rows.forEach(function (r, i) { for (var j = 0; j < r.length; j++) cells.push([i, j]) })
    return U.shuffled(cells).slice(0, n)
  }

  /* ================= ① 从个位突破 ================= */
  function genGe(s) {
    var d = s.difficulty || 'L1'
    var op = U.pick(['+', '−'])
    var a, b
    if (d === 'L1') { a = R(12, 89); b = R(11, 89) }
    else { a = R(23, 98); b = R(12, 89) }
    if (op === '+' && a + b > 99) return null
    if (op === '−' && a - b < 10) return null
    var needCarry = d !== 'L1' || U.rand() < 0.5
    var hasC = op === '+' ? a % 10 + b % 10 >= 10 : a % 10 < b % 10
    if (needCarry !== hasC) return null
    var rows = rowsOf(a, op, b)
    var n = 2
    /* 个位一定藏一个（从个位突破） */
    var hid = pickHidden(rows, n)
    if (!hid.some(function (h) { return h[1] === rows[h[0]].length - 1 })) return null
    if (d === 'L3') {
      /* 挑战：三位数 */
      a = R(102, 899); b = R(23, 499)
      if (op === '+' && a + b > 999) return null
      if (op === '−' && a - b < 100) return null
      rows = rowsOf(a, op, b)
      hid = pickHidden(rows, 3)
      if (!hid.some(function (h) { return h[1] === rows[h[0]].length - 1 })) return null
    }
    return build('ge', a, op, b, hid)
  }

  /* ================= ② 从最高位突破 ================= */
  function genGao(s) {
    var d = s.difficulty || 'L1'
    var op = d === 'L1' ? '+' : U.pick(['+', '−'])
    var a, b, rows, hid
    var n = 2
    if (op === '+' && d === 'L3') {
      /* 三位数加三位数得四位数（□4□ + 2□7 = 1070 这类），千位的 1 写出来 */
      a = R(400, 999); b = R(200, 999)
      if (a + b < 1000) return null
      n = 3
    } else if (op === '+') { a = R(20, 99); b = R(20, 99); if (a + b < 100) return null }
    else {
      a = R(100, d === 'L3' ? 199 : 150); b = R(12, 99)
      var c = a - b
      if (c < 10 || c > 99) return null
    }
    rows = rowsOf(a, op, b)
    var top = op === '+' ? [2, 0] : [0, 0]
    hid = pickHidden(rows, n + 2).filter(function (h) { return !(h[0] === top[0] && h[1] === top[1]) }).slice(0, n)
    if (hid.length < n) return null
    if (!hid.some(function (h) { return rows[h[0]].length - 1 - h[1] >= 1 })) return null
    return build('gao', a, op, b, hid)
  }

  var EX = svg(['?9', '7?', '135'], '+', 'fig-ssms')
  var TOPIC = {
    id: 'shushimi',
    no: '11',
    stage: 'L1B',
    name: '竖式数字谜',
    lesson: {
      v2: true,
      type: 'method',
      think: { q: '□ □ □ − □ □ = 1，方框里填的都是数字（三位数减两位数），差是 1。被减数和减数各是几？', a: '100 − 99 = 1。三位数最小是 100，两位数最大是 99，差 1 只能是 100 − 99。' },
      title: '竖式数字谜 · 方法讲解',
      goal: '竖式里有几个数字藏在方框里：先从个位突破，加法越加越小有进位，减法越减越大有借位；两位数加两位数得三位数，就从最高位突破，百位一定是 1。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '「竖式加减和改错」那一课学过满十进一、借一当十。把竖式里的数字藏起来，还能找回来吗？',
            '□9 + 7□ = 135：个位 9 + □ 得 5，越加越小，一定进了位，9 + 6 = 15，□ = 6；十位 □ + 7 + 1 = 13，□ = 5。'
          ],
          figHTML: EX
        },
        {
          kind: 'move',
          name: '从个位突破',
          tip: '个位前面没有进位借位，最好算：先算个位，再一位一位往前。',
          steps: [
            '看清是加还是减。',
            '个位：加法得数比加数小（越加越小），一定进了位；减法得数比被减数大（越减越大），一定借了位。',
            '标好进位的小 1、借位点，再算十位、百位；填完验算一遍。'
          ],
          pitfall: '9C − D6 = 58：个位 C − 6 = 8 越减越大，要借位，C = 14 − 6 = 4；十位别忘了被借走的 1：9 − 1 − D = 5，D = 3。',
          variants: ['ge']
        },
        {
          kind: 'move',
          name: '从最高位突破',
          tip: '个位推不动（藏在十位、百位）时，看最高位：两位数加两位数最多 198，得三位数，百位一定是 1。',
          steps: [
            '加法：和是三位数，十位一定进了 1 到百位。',
            '减法：三位数减两位数得两位数，被减数百位是 1，十位要借给百位那一个 1。',
            '定下最高位和进位，再从个位往前补全。'
          ],
          pitfall: '12□ − □7 = 34：个位 □ − 7 得 4，越减越大，要借位：□ + 10 − 7 = 4，□ = 1；十位 2 被借走 1 剩 1，不够减，再向百位借：11 − □ = 3，□ = 8。验算 121 − 87 = 34。',
          variants: ['gao']
        },
        {
          kind: 'pick',
          rows: [
            ['个位有方框', '从个位突破', ['ge']],
            ['得数比两个数都多一位，或者最高位有方框', '从最高位突破', ['gao']]
          ]
        },
        { kind: 'chant', chant: '数字谜，从个位，越加越小有进位，越减越大有借位；两位加两位得三位，百位一定是个 1。' }
      ]
    },
    variants: [
      { id: 'ge', setting: 'vSmGe', label: '从个位突破', idea: '先算个位：加法越加越小有进位，减法越减越大有借位；标好进位借位，再一位一位往前。', gen: retry(genGe) },
      { id: 'gao', setting: 'vSmGao', label: '从最高位突破', idea: '两位数加两位数得三位数，百位一定是 1，十位一定进了位；三位数减两位数得两位数，被减数百位是 1。', gen: retry(genGao) }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '竖式数字谜练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    }
  }

  TOPIC._test = { solveAll: solveAll, svg: svg }
  root.SumSum.aoshu.topics.shushimi = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
