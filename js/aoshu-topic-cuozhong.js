/**
 * 知识点「错中求解」（二年级上 12，旧课「错中求解问题」翻新，id 不变，加上乘除；3 级第 18 讲练 3；拆题笔记 docs/l2/二上-12-错中求解.md）。
 * method 两招：先找回没看错的数，再重算（wrongnum 看错数字、wrongop 看错符号）；只比差了多少（swap 看错一位和抄反、gai 改了几）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkCuozhong（把没看错的数从 0 往上逐个试）。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('cuozhong', v, o) }
  function calc(a, op, b) { return op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : a / b }
  var INV = { '+': '−', '−': '+', '×': '÷', '÷': '×' }
  var WHO = ['小马虎', '粗心的小明', '粗心的乐乐', '粗心的朵朵']
  function okv(x, op, b) { var r = calc(x, op, b); return r >= 1 && r <= 100 && r % 1 === 0 && (op !== '×' || (x <= 9 && b <= 9)) && (op !== '÷' || r <= 9) }

  /* 看错数字：一个数 ○ b，b 看成了 bp */
  function genNum(s) {
    var d = s.difficulty, op = U.pick(d === 'L1' ? ['+', '−', '×'] : ['+', '−', '×', '÷', '×', '÷']), b, bp, x, rev = d !== 'L1' && op === '−' && U.rand() < 0.5, W = U.pick(WHO)
    if (d === 'L3' && U.rand() < 0.6) {
      /* 两步：先乘（除以）b，再加（减）c，b 看错了 */
      op = U.pick(['×', '÷']); b = R(2, 9); bp = R(2, 9)
      var c = R(2, 20), o2 = U.pick(['+', '−']), wd = op === '×' ? '乘' : '除以'
      x = op === '×' ? R(2, 9) : b * bp * R(1, 3)
      if (b === bp || x > 81 || !okv(x, op, b) || !okv(x, op, bp)) return null
      var m1 = calc(x, op, bp), y = calc(m1, o2, c), m2 = calc(x, op, b), r = calc(m2, o2, c)
      if (y < 1 || r < 1) return null
      return mk('wrongnum', {
        theme: 'lian', stem: '一个数，本来要先' + wd + ' ' + b + '，再' + (o2 === '+' ? '加' : '减') + ' ' + c + '。' + W + '把 ' + b + ' 看成了 ' + bp + '，得 ' + y + '。正确的得数是几？', ans: r, label: '正确的得数是', work: '先求没看错的数',
        sol: [['想一想', '那「一个数」没有看错，先从错的得数一步一步倒回去。'], ['第 1 步', '倒推：' + y + ' ' + INV[o2] + ' ' + c + ' = ' + m1 + '，' + m1 + ' ' + INV[op] + ' ' + bp + ' = ' + x + '。这个数是 ' + x + '。'], ['第 2 步', '换上对的数：' + x + ' ' + op + ' ' + b + ' = ' + m2 + '，' + m2 + ' ' + o2 + ' ' + c + ' = ' + r + '。']], key: 'lian' + [op, b, bp, o2, c, y].join('')
      })
    }
    if (op === '×' || op === '÷') { b = R(2, 9); bp = R(2, 9); x = op === '×' ? R(2, 9) : b * bp * R(1, 3) } else { b = R(3, d === 'L1' ? 20 : 50); bp = R(3, d === 'L1' ? 20 : 50); x = R(5, d === 'L1' ? 40 : 90) }
    if (b === bp) return null
    var word = { '+': '加', '−': '减', '×': '乘', '÷': '除以' }[op], stem, w, ans, l1, l2
    if (rev) {
      /* 被减数看错：b − x */
      if (b - x < 1 || bp - x < 1) return null
      w = bp - x; ans = b - x
      stem = W + '算「' + b + ' 减一个数」，把 ' + b + ' 看成了 ' + bp + '，得 ' + w + '。正确的得数是几？'
      l1 = '错的算式是 ' + bp + ' − □ = ' + w + '，□ = ' + bp + ' − ' + w + ' = ' + x + '。'; l2 = b + ' − ' + x + ' = ' + ans + '。'
    } else {
      if (!okv(x, op, b) || !okv(x, op, bp)) return null
      w = calc(x, op, bp); ans = calc(x, op, b)
      stem = W + '算「一个数' + word + ' ' + b + '」，把 ' + b + ' 看成了 ' + bp + '，得 ' + w + '。正确的得数是几？'
      l1 = '错的算式是 □ ' + op + ' ' + bp + ' = ' + w + '，□ = ' + w + ' ' + INV[op] + ' ' + bp + ' = ' + x + '。'; l2 = x + ' ' + op + ' ' + b + ' = ' + ans + '。'
    }
    if (ans === w) return null
    return mk('wrongnum', {
      theme: op + (rev ? 'r' : ''), stem: stem, ans: ans, label: '正确的得数是', work: '先求没看错的数',
      sol: [['想一想', '那「一个数」没有看错。先用错的算式把它找回来，再放进对的算式里。'], ['第 1 步', l1], ['第 2 步', '换上对的数：' + l2]], key: op + (rev ? 'r' : '') + [b, bp, w]
    })
  }
  /* 看错符号 */
  function genOp(s) {
    var d = s.difficulty, W = U.pick(WHO), op = U.pick(d === 'L1' ? ['+', '−'] : ['+', '−', '×', '÷', '×', '÷']), two = d === 'L3' && U.rand() < 0.6, x, b, w
    var word = { '+': '加', '−': '减', '×': '乘', '÷': '除以' }, bad = INV[op]
    if (op === '×' || op === '÷') { b = R(2, 3); x = b * R(1, 9) } else { b = R(4, d === 'L1' ? 20 : 40); x = R(b, 90) }
    if (two) {
      /* 先 op1 b，再 op2 c；两个符号都看反 */
      b = R(2, 3); x = b * R(1, 3); var c = R(2, 9), o1 = U.pick(['×', '÷']), o2 = U.pick(['+', '−']), t1 = calc(x, o1, b), r = calc(t1, o2, c), y1 = calc(x, INV[o1], b), y = calc(y1, INV[o2], c)
      if (r < 1 || y < 1 || y === r || t1 < 1 || y1 % 1 || t1 % 1) return null
      return mk('wrongop', {
        theme: 'two', stem: '一个数，本来要先' + word[o1] + ' ' + b + '，再' + word[o2] + ' ' + c + '。' + W + '两个符号都看反了，先' + word[INV[o1]] + ' ' + b + '，再' + word[INV[o2]] + ' ' + c + '，得 ' + y + '。正确的得数是几？', ans: r, label: '正确的得数是', work: '先求这个数',
        sol: [['想一想', '先用错的算式倒推，把这个数找回来，再按对的顺序算。'], ['第 1 步', '错的一串倒回去：' + y + ' ' + o2 + ' ' + c + ' = ' + y1 + '，' + y1 + ' ' + o1 + ' ' + b + ' = ' + x + '。这个数是 ' + x + '。'], ['第 2 步', '按对的算：' + x + ' ' + o1 + ' ' + b + ' = ' + t1 + '，' + t1 + ' ' + o2 + ' ' + c + ' = ' + r + '。']], key: 'two' + [o1, b, o2, c, y].join('')
      })
    }
    w = calc(x, bad, b); var ans = calc(x, op, b)
    if (w < 1 || ans < 1 || w % 1 || ans % 1 || w > 100 || ans > 100 || (op === '×' && x > 9 && bad === '÷' && x > 27) || w === ans) return null
    if ((op === '×' || bad === '×') && x > 9) return null
    return mk('wrongop', {
      theme: op, stem: W + '算「一个数' + word[op] + ' ' + b + '」，把「' + op + '」看成了「' + bad + '」，得 ' + w + '。正确的得数是几？', ans: ans, label: '正确的得数是', work: '先求这个数',
      sol: [['想一想', '这个数没有看错，先用错的算式把它找回来。'], ['第 1 步', '错的算式是 □ ' + bad + ' ' + b + ' = ' + w + '，□ = ' + w + ' ' + op + ' ' + b + ' = ' + x + '。'], ['第 2 步', '用对的符号再算：' + x + ' ' + op + ' ' + b + ' = ' + ans + '。'],
        ['小心陷阱', '算到 ' + x + ' 还没完，那只是原来的数，还要按对的符号再算一次。']], key: op + [b, w]
    })
  }

  /* ---------- 只比差了多少 ---------- */
  function genSwap(s) {
    var d = s.difficulty, W = U.pick(WHO), kind = U.pick(['add', 'sub', 'min']), form = d === 'L1' ? U.pick(['one', 'fan']) : d === 'L2' ? U.pick(['one', 'fan']) : 'both'
    var nm = { add: '加数', sub: '减数', min: '被减数' }[kind], opn = kind === 'add' ? '加' : '减', a, b, gap, say, how, t1, t2, o1, o2
    if (form === 'fan') {
      t1 = R(1, 9); o1 = R(1, 9); if (t1 === o1) return null
      a = t1 * 10 + o1; b = o1 * 10 + t1; say = '把' + nm + ' ' + a + ' 抄反了，写成 ' + b
      how = a + ' 抄成 ' + b + '，' + (b > a ? '大' : '小') + '了 ' + Math.max(a, b) + ' − ' + Math.min(a, b) + ' = ' + Math.abs(a - b) + '。'
    } else if (form === 'one') {
      var ten = d !== 'L1' && U.rand() < 0.5; o1 = R(0, 9); o2 = R(0, 9)
      if (o1 === o2 || (ten && (!o1 || !o2))) return null
      a = ten ? o1 * 10 : o1; b = ten ? o2 * 10 : o2; say = '把' + nm + (ten ? '十' : '个') + '位上的 ' + o1 + ' 看成了 ' + o2
      how = nm + (ten ? '十位上的 ' + o1 + ' 是 ' + a + '，' + o2 + ' 是 ' + b + '，' : '') + (b > a ? '大' : '小') + '了 ' + Math.max(a, b) + ' − ' + Math.min(a, b) + ' = ' + Math.abs(a - b) + '。'
    } else {
      t1 = R(1, 9); t2 = R(1, 9); o1 = R(0, 9); o2 = R(0, 9)
      if (t1 === t2 || o1 === o2) return null
      a = t1 * 10 + o1; b = t2 * 10 + o2; say = '把' + nm + '十位上的 ' + t1 + ' 看成 ' + t2 + '，个位上的 ' + o1 + ' 看成 ' + o2
      how = nm + '本来是 ' + a + '，看成了 ' + b + '，' + (b > a ? '大' : '小') + '了 ' + Math.max(a, b) + ' − ' + Math.min(a, b) + ' = ' + Math.abs(a - b) + '。'
    }
    gap = b - a
    var hi = d === 'L3' && kind !== 'min' ? 150 : 95, w = R(kind === 'min' ? 3 : 12, hi), up = kind === 'sub' ? gap < 0 : gap > 0, ans = up ? w - Math.abs(gap) : w + Math.abs(gap)
    if (ans < 2 || ans > hi + 20) return null
    /* 整个数都告诉了（抄反、两位都错）：另一个数要真的存在 */
    if (kind === 'add' && (w <= b + 1 || ans <= a + 1)) return null
    if (form !== 'one' && ((kind === 'add' && w <= Math.max(b, 0) + 1) || (kind === 'min' && w >= b - 1))) return null
    var law = { add: '加数大几，和就大几', sub: '减数大几，就多减了几，差反而小几', min: '被减数大几，差就大几' }[kind]
    return mk('swap', {
      theme: form + kind, stem: W + '算一道' + opn + '法题，' + say + '，得 ' + w + '。正确的得数是几？', ans: ans, label: '正确的得数是', work: '差了几',
      sol: [
        ['想一想', '另一个数没告诉我们，也不用求。只要看差了多少。'],
        ['差了几', how],
        ['大了小了', law + '。所以错的得数' + (up ? '大' : '小') + '了 ' + Math.abs(gap) + '，正确的是 ' + w + (up ? ' − ' : ' + ') + Math.abs(gap) + ' = ' + ans + '。']
      ].concat(kind === 'sub' ? [['小心陷阱', '减数看错时要反着想：减多了，得数就小了。']] : []), key: form + kind + [a, b, w]
    })
  }
  /* 一个数改了，另一个怎么改，得数才不变（或变几） */
  function genGai(s) {
    var d = s.difficulty, a = R(5, 30), t = d === 'L1' ? 0 : U.pick([0, R(2, 12), R(2, 12)]), add = U.rand() < 0.5, upA = U.rand() < 0.5, upT = U.rand() < 0.5
    var dT = t === 0 ? 0 : upT ? t : -t, dA = upA ? a : -a
    /* 加法：dA + dB = dT；减法（改被减数、问减数）：dA − dB = dT */
    var dB = add ? dT - dA : dA - dT
    if (!dB || Math.abs(dB) > 40) return null
    var want = t === 0 ? '不变' : (upT ? '增加 ' : '减少 ') + t, res = add ? '和' : '差', other = add ? '另一个加数' : '减数'
    return mk('gai', {
      theme: (add ? 'a' : 's') + (t ? 'c' : '0'), stem: add ? '两个数相加，一个加数' + (upA ? '增加' : '减少') + '了 ' + a + '。要让和' + want + '，另一个加数应该怎么变？' : '两个数相减，被减数' + (upA ? '增加' : '减少') + '了 ' + a + '。要让差' + want + '，减数应该怎么变？',
      ans: (dB > 0 ? '增加 ' : '减少 ') + Math.abs(dB), fields: [[other, 'wide']], last: other + '要' + (dB > 0 ? '增加 ' : '减少 ') + Math.abs(dB) + '。',
      sol: [
        ['先看变了几', (add ? '一个加数' : '被减数') + (upA ? '增加' : '减少') + ' ' + a + '，另一个不动的话，' + res + '就' + (upA ? '增加' : '减少') + ' ' + a + '。'],
        ['再看差几', '要让' + res + want + '，还要让' + res + (dT - dA > 0 ? '增加 ' : '减少 ') + Math.abs(dT - dA) + '。'],
        ['怎么改', add ? '加数' + (dB > 0 ? '增加' : '减少') + '几，和就' + (dB > 0 ? '增加' : '减少') + '几，所以另一个加数' + (dB > 0 ? '增加 ' : '减少 ') + Math.abs(dB) + '。' : '减数越大，差越小。要让差' + (dT - dA > 0 ? '增加' : '减少') + '，减数就要' + (dB > 0 ? '增加 ' : '减少 ') + Math.abs(dB) + '。'],
        ['举个例子', add ? '100 + 100 = 200，变成 ' + (100 + dA) + ' + ' + (100 + dB) + ' = ' + (200 + dT) + ' ✓' : '100 − 50 = 50，变成 ' + (100 + dA) + ' − ' + (50 + dB) + ' = ' + (50 + dT) + ' ✓']
      ], key: (add ? 'a' : 's') + dA + ',' + dT
    })
  }

  var TOPIC = {
    id: 'cuozhong',
    no: '06',
    stage: 'L2A',
    name: '错中求解',
    lesson: {
      v2: true,
      type: 'method',
      title: '错中求解 · 方法讲解',
      goal: '看错数、看错符号算出来的错得数也有用：能找回没看错的数，也能看出差了多少。',
      think: {
        q: '小马虎算一道减法，把减数 18 看成了 81，得 7。正确的得数是几？用两种办法算算看。',
        a: '70。办法一：被减数是 81 + 7 = 88，88 − 18 = 70。办法二：多减了 81 − 18 = 63，7 + 63 = 70。'
      },
      sections: [
        {
          kind: 'hook',
          paras: ['小马虎算「一个数乘 3」，看成了「一个数加 3」，得 9。老师说错了，可是题目擦掉了，还能算出正确的得数吗？', '别急着说不行：错的算式里，也藏着没看错的东西！']
        },
        {
          kind: 'move',
          name: '先找回没看错的数，再重算',
          tip: '错的算式也是真的算出来的，用它倒推。',
          steps: ['把错的算式写下来，没看错的数用 □ 表示。', '倒着算，求出 □。', '换上对的数、对的符号，再算一遍。'],
          pitfall: '求出 □ 还没完，题目问的是「正确的得数」，还要再算一步。',
          variants: ['wrongnum', 'wrongop']
        },
        {
          kind: 'move',
          name: '只比差了多少',
          tip: '另一个数没告诉你，也不用求，看差几就行。',
          steps: ['看错的数比对的数大了几、小了几。', '加数、被减数大几，得数就大几。', '减数大几，得数反而小几。'],
          pitfall: '十位上的 3 看成 8，差的不是 5，是 50。',
          variants: ['swap', 'gai']
        },
        {
          kind: 'pick',
          rows: [
            ['看错了数、看错了符号，另一个数能求', '先找回没看错的数，再重算', ['wrongnum', 'wrongop']],
            ['看错了一位、抄反了，另一个数不知道', '只比差了多少', ['swap', 'gai']]
          ]
        },
        { kind: 'chant', chant: '错的算式别扔掉，倒推先把原数找；数位看错看差几，减数要反着想好。' }
      ]
    },
    variants: [
      { id: 'wrongnum', setting: 'vCzWrongNum', label: '看错数字', idea: '用错的算式倒推，把没看错的那个数求出来，再换上对的数重新算。', gen: U.retry(genNum) },
      { id: 'wrongop', setting: 'vCzWrongOp', label: '看错符号', idea: '先按错的符号倒推求出原来的数，再用对的符号算一次，别停在半路。', gen: U.retry(genOp) },
      { id: 'swap', setting: 'vCzSwap', label: '看错一位、抄反了', idea: '不用求另一个数，看错的数大了几、小了几，得数就跟着差几，减数要反过来想。', gen: U.retry(genSwap) },
      { id: 'gai', setting: 'vCzGai', label: '改了几，怎么补', idea: '先看一个数变了几、得数会跟着变几，再让另一个数补回来，减数越大差越小。', gen: U.retry(genGai) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '错中求解练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.cuozhong = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
