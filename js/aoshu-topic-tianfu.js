/**
 * 知识点「05 巧填算符」：在 ○ 里填 + 或 −，让等式成立。
 * 核心正确性约束：生成器枚举全部算符组合，恰好一个解才出题（多解/无解丢弃重出）。
 * 变式：①填一个算符（2026-12-06 起默认关、不进综合复习卷：太简单）②填两个算符 ③填三个算符（稍难默认关）
 *       ④填加减等号（三个数）⑤填加减等号（四个数）：等号也藏进 ○ 里，一个 ○ 填 =、其余填 + 或 −
 *       （2026-12-06 站长孩子说学校已经在填加减等号了，这一课往难里加）。
 * 讲解页 2026-12-06 升级成新版（lesson.v2，method 两招：先看大小一个一个试 → 等号分两边），配讲解视频。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util

  /* 参与数字的上限（结果仍受 diff(s).numMax 约束） */
  var NUM_MAX = { L1: 9, L2: 20, L3: 30 }

  function numMax(s) {
    return NUM_MAX[s.difficulty] || NUM_MAX.L1
  }

  /* 从左往右求值（只有 +−，无优先级问题）；中间出现负数返回 null */
  function evalSteps(nums, ops) {
    var v = nums[0]
    var vals = []
    for (var i = 0; i < ops.length; i++) {
      v = ops[i] === '+' ? v + nums[i + 1] : v - nums[i + 1]
      if (v < 0) return null
      vals.push(v)
    }
    return { vals: vals, final: v }
  }

  /* 长度为 n 的全部 +− 组合（固定顺序，解析「试一试」按此顺序讲） */
  function combos(n) {
    var out = []
    for (var m = 0; m < 1 << n; m++) {
      var ops = []
      for (var i = 0; i < n; i++) ops.push(m & (1 << i) ? '−' : '+')
      out.push(ops)
    }
    return out
  }

  /* 把「6 − 3 + 2」拼成字符串 */
  function exprText(nums, ops) {
    var parts = [nums[0]]
    ops.forEach(function (op, i) {
      parts.push(op)
      parts.push(nums[i + 1])
    })
    return parts.join(' ')
  }

  /* 目标值下恰好一个组合成立才算合法题（孩子会试所有组合，中间为负视为不通） */
  function uniqueSolution(nums, target) {
    var hit = null
    var count = 0
    combos(nums.length - 1).forEach(function (ops) {
      var r = evalSteps(nums, ops)
      if (r && r.final === target) {
        count++
        hit = ops
      }
    })
    return count === 1 ? hit : null
  }

  /* 变式①：a ○ b = c 填一个算符。b ≥ 1 保证 +− 结果不同，天然唯一 */
  function genOne(s) {
    var n = numMax(s)
    var cap = U.diff(s).numMax
    var op = U.pick(['+', '−'])
    /* 一位数配一位数（5 ○ 3 = 2）跟口算没区别：第一个数用两位数，第二个数不取 1 */
    var b = U.randInt(2, Math.max(2, Math.min(n, cap - 10)))
    var a = U.randInt(10, Math.max(10, op === '+' ? cap - b : cap - 1)) // 加法先留出 b 的位置，免得 + 号总被丢掉
    if (op === '−' && a < b) {
      var t = a
      a = b
      b = t
    }
    var c = op === '+' ? a + b : a - b
    if (c > cap) return null
    if (!uniqueSolution([a, b], c)) return null
    var other = op === '+' ? '−' : '+'
    var otherResult = op === '+' ? a - b : a + b
    var bigger = c > a
    /* 另一个符号的排除说明：a < b 时减法「不够减」，不能写出负数算式 */
    var checkText =
      op === '+' && a < b
        ? '要是填 −：' + a + ' 比 ' + b + ' 小，不够减——只有 + 行。'
        : '要是填 ' + other + '：' + a + ' ' + other + ' ' + b + ' = ' + otherResult + '，不是 ' + c + '——只有 ' + op + ' 行。'
    return {
      topic: 'tianfu',
      variant: 'one',
      stem: '在 ○ 里填上 + 或 −：' + a + ' ○ ' + b + ' = ' + c,
      answer: op,
      unit: '',
      ansLabel: '答：○ 里填',
      ansSuffix: '。',
      workLabel: '算式',
      solution: [
        { tag: '想一想', text: '结果 ' + c + ' 比 ' + a + (bigger ? ' 大' : ' 小') + '——要变' + (bigger ? '大，先试加法' : '小，先试减法') + '。' },
        { tag: '试一试', text: a + ' ' + op + ' ' + b + ' = ' + c + ' ✓' },
        { tag: '验一验', text: checkText },
        { tag: '答', text: '○ 里填 ' + op + '。' }
      ],
      key: 'one:' + a + ',' + b + '=' + c
    }
  }

  /* 变式②③共用：k 个算符的组合题。试一试列 1~2 个真实的错误尝试再给正确解 */
  function genCombo(s, k, variant) {
    var n = numMax(s)
    var cap = U.diff(s).numMax
    var nums = []
    for (var i = 0; i <= k; i++) nums.push(U.randInt(1, n))
    var ops = U.pick(combos(k))
    var r = evalSteps(nums, ops)
    if (!r || r.final > cap) return null
    if (r.vals.some(function (v) { return v > cap })) return null
    var target = r.final
    var hit = uniqueSolution(nums, target)
    if (!hit) return null

    /* 错误尝试：按固定顺序挑最多 2 个「算得通但结果不对」的组合 */
    var wrong = []
    combos(k).forEach(function (o) {
      if (o.join('') === ops.join('')) return
      var w = evalSteps(nums, o)
      if (w && wrong.length < 2) {
        wrong.push('试 ' + exprText(nums, o) + ' = ' + w.final + '，不对')
      }
    })
    var tryText =
      (wrong.length ? wrong.join('；') + '；再试 ' : '试 ') +
      exprText(nums, ops) + ' = ' + target + ' ✓'

    /* 验一验：按顺序一步步再算一遍 */
    var checkParts = []
    var acc = nums[0]
    ops.forEach(function (op, i) {
      var next = op === '+' ? acc + nums[i + 1] : acc - nums[i + 1]
      checkParts.push(acc + ' ' + op + ' ' + nums[i + 1] + ' = ' + next)
      acc = next
    })
    var opsCn = ops.join('、')
    return {
      topic: 'tianfu',
      variant: variant,
      stem: '在 ○ 里填上 + 或 −：' + nums.join(' ○ ') + ' = ' + target,
      answer: ops.join('、'),
      unit: '',
      ansLabel: '答：○ 里从左到右填',
      ansSuffix: '。',
      workLabel: '算式',
      solution: [
        { tag: '想一想', text: '每个 ○ 都可能是 + 或 −，从左往右一个一个试，不对就换。' },
        { tag: '试一试', text: tryText },
        { tag: '验一验', text: '按顺序再算一遍：' + checkParts.join('，') + ' ✓' },
        { tag: '答', text: '从左到右填 ' + opsCn + '。' }
      ],
      key: variant + ':' + nums.join(',') + '=' + target
    }
  }

  /* ---------- 填加减等号（2026-12-06）：k 个 ○，恰好一个填 =，其余填 + 或 − ---------- */

  /* 一边的算式从左往右算；中间出现负数或超过上限返回 null */
  function sideValue(nums, ops, cap) {
    var v = nums[0]
    for (var i = 0; i < ops.length; i++) {
      v = ops[i] === '+' ? v + nums[i + 1] : v - nums[i + 1]
      if (v < 0 || v > cap) return null
    }
    return v
  }

  /* 一种填法（ops 里恰好一个 '='）两边各算多少；算不通返回 null */
  function sides(nums, ops, cap) {
    var e = ops.indexOf('=')
    var l = sideValue(nums.slice(0, e + 1), ops.slice(0, e), cap)
    var r = sideValue(nums.slice(e + 1), ops.slice(e + 1), cap)
    return l == null || r == null ? null : { l: l, r: r, e: e }
  }

  /* 长度为 k、恰好一个 '=' 的全部填法（固定顺序：等号从左往右挪，另外的 ○ 先 + 后 −，解析「试一试」按这个顺序讲） */
  function eqCombos(k) {
    var out = []
    for (var e = 0; e < k; e++) {
      combos(k - 1).forEach(function (rest) {
        var ops = rest.slice()
        ops.splice(e, 0, '=')
        out.push(ops)
      })
    }
    return out
  }

  function genEq(s, k, variant) {
    var cap = U.diff(s).numMax
    var top = Math.min(cap, { L1: 12, L2: 30, L3: 50 }[s.difficulty] || 12) /* 单个数的上限：L1 不超过 12，和不超过 20 */
    var e = U.randInt(0, k - 1) /* 等号在第几个 ○ */
    var ln = e + 1
    var rn = k + 1 - ln
    var nums = []
    var ops = []
    /* 左边随便出 */
    for (var i = 0; i < ln; i++) nums.push(U.randInt(1, top))
    for (i = 0; i < ln - 1; i++) ops.push(U.pick(['+', '−']))
    var L = sideValue(nums, ops, cap)
    if (L == null || L < 1) return null
    ops.push('=')
    /* 右边：前面几个随便出，最后一个数凑成和左边一样大 */
    var right = []
    var rops = []
    for (i = 0; i < rn - 1; i++) right.push(U.randInt(1, top))
    for (i = 0; i < rn - 1; i++) rops.push(U.pick(['+', '−']))
    if (rn === 1) right.push(L)
    else {
      var part = sideValue(right, rops.slice(0, rn - 2), cap)
      if (part == null) return null
      var lastOp = rops[rn - 2]
      var last = lastOp === '+' ? L - part : part - L
      if (last < 1 || last > top) return null
      right.push(last)
    }
    nums = nums.concat(right)
    ops = ops.concat(rops)
    /* 同一个数重复太多（5 ○ 5 ○ 5 ○ 5）没意思 */
    if (new Set(nums).size < nums.length - 1) return null
    /* 恰好一种填法成立 */
    /* 判唯一不看上限：孩子会试所有填法，中间超过 20 的算式也是对的（检查脚本抓到过 25 = 22 + 29 − 26 这种第二解） */
    var hits = eqCombos(k).filter(function (o) {
      var r = sides(nums, o, Infinity)
      return r && r.l === r.r
    })
    if (hits.length !== 1 || hits[0].join('') !== ops.join('')) return null

    /* 试一试：按固定顺序挑最多 2 个「算得通、两边不一样大」的填法 */
    var wrong = []
    eqCombos(k).forEach(function (o) {
      if (wrong.length >= 2 || o.join('') === ops.join('')) return
      var r = sides(nums, o, Infinity)
      if (r) wrong.push('试 ' + exprText(nums, o) + '：左边是 ' + r.l + '，右边是 ' + r.r + '，不一样大')
    })
    var lt = exprText(nums.slice(0, ln), ops.slice(0, e))
    var rt = exprText(nums.slice(ln), ops.slice(ln))
    var big = Math.max.apply(null, nums)
    var bigAlone = (ln === 1 && nums[0] === big) || (rn === 1 && nums[nums.length - 1] === big)
    return {
      topic: 'tianfu',
      variant: variant,
      stem: '在 ○ 里填上 +、− 或 =（只有一个 =）：' + nums.join(' ○ '),
      answer: ops.join('、'),
      unit: '',
      ansLabel: '答：○ 里从左到右填',
      ansSuffix: '。',
      workLabel: '算式',
      solution: [
        { tag: '想一想', text: '一个 ○ 填 =，把算式分成左右两边，两边要一样大；其余的 ○ 填 + 或 −。' +
          (bigAlone ? '最大的数 ' + big + ' 常常自己站一边，看看别的数能不能凑成它。' : '先试等号放在哪个 ○，再试别的 ○ 填 + 还是 −。') },
        { tag: '试一试', text: (wrong.length ? wrong.join('；') + '；再试 ' : '试 ') + exprText(nums, ops) + ' ✓' },
        { tag: '验一验', text: '左边 ' + lt + (ln > 1 ? ' = ' + L : '') + '，右边 ' + rt + (rn > 1 ? ' = ' + L : '') + '，两边都是 ' + L + ' ✓' },
        { tag: '答', text: '从左到右填 ' + ops.join('、') + '。' }
      ],
      key: variant + ':' + nums.join(',')
    }
  }

  function genEq3(s) {
    return genEq(s, 2, 'eq')
  }

  function genEq4(s) {
    return genEq(s, 3, 'eq4')
  }

  function genTwo(s) {
    return genCombo(s, 2, 'two')
  }

  function genThree(s) {
    return genCombo(s, 3, 'three')
  }


  /* ---------- 讲解页（2026-12-06 升级成 lesson.v2，method 两招，配讲解视频） ---------- */
  function figText(lines, w) {
    var h = lines.length * 34 + 10
    var o = ['<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '">']
    lines.forEach(function (ln, i) {
      o.push('<text x="' + w / 2 + '" y="' + (32 + i * 34) + '" font-size="' + (ln.size || 22) + '" text-anchor="middle"' + (ln.bold ? ' font-weight="bold"' : '') + '>' + ln.s + '</text>')
    })
    o.push('</svg>')
    return o.join('')
  }
  var TF_HOOK = figText([{ s: '5 ○ 3 = 8', size: 26, bold: true }, { s: '8 比 5 大 → 填 +', size: 16 }], 200)
  var TF_EQ = figText([{ s: '7 = 3 + 4', size: 24, bold: true }, { s: '左边 7，右边也是 7', size: 15 }], 200)
  var TF_M1 = figText([{ s: '12 ○ 5 ○ 3 = 10', size: 22, bold: true }, { s: '10 比 12 小 → 得有 −', size: 15 }, { s: '12 − 5 + 3 = 10 ✓', size: 17 }], 220)
  var TF_M2 = figText([{ s: '4 ○ 7 ○ 11', size: 22, bold: true }, { s: '最大的 11 自己站一边', size: 15 }, { s: '4 + 7 = 11 ✓', size: 17 }], 220)

  var TIANFU_LESSON_V2 = {
    v2: true,
    type: 'method',
    think: {
      q: '在 ○ 里填上 +、− 或 =（只有一个 =）：1 ○ 2 ○ 3 ○ 4 ○ 8',
      a: '1 = 2 + 3 + 4 − 8：右边 2 + 3 + 4 = 9，9 − 8 = 1，两边都是 1。'
    },
    title: '巧填算符 · 方法讲解',
    goal: '会在 ○ 里填 + 或 −，让等式成立；等号也藏起来时，会找出等号放在哪儿。',
    sections: [
      {
        kind: 'hook',
        heading: '先想一想',
        paras: ['5 ○ 3 = 8，○ 里填什么？', '8 比 5 大，变大了，填 +。先看一眼结果的大小，就知道往哪边想。'],
        figHTML: TF_HOOK
      },
      {
        kind: 'know',
        heading: '先认识',
        cards: [
          { title: '加让数变大，减让数变小', text: '加上一个数，得数比原来大；减去一个数，得数比原来小。' },
          { title: '等号两边一样大', text: '「=」把算式分成左右两边，左边算出来和右边算出来要一样大。', figHTML: TF_EQ }
        ]
      },
      {
        kind: 'move',
        name: '先看大小，一个一个试',
        tip: '只填 + 或 −：先拿结果和开头的数比一比，定好方向，再从左往右一个一个试。',
        steps: ['比一比：结果比开头的数大，多半要加；比开头的数小，就得有减。', '从左往右试：算出来不对，就换一个 ○ 里的符号再算。', '填完从左往右完整算一遍，对上结果才算填好。'],
        pitfall: '从左往右一步一步算；中间不够减的填法不行。',
        figHTML: TF_M1,
        variants: ['one', 'two', 'three']
      },
      {
        kind: 'move',
        name: '等号分两边',
        tip: '等号也藏在 ○ 里：一个 ○ 填 =，左右两边要一样大，其余的 ○ 填 + 或 −。',
        steps: ['先看最大的数：它常常自己站一边，看别的数能不能凑成它。', '凑不成，就把等号从左往右挪着试。', '填好后左边、右边各算一遍，一样大才对。'],
        pitfall: '等号不一定在最后：3 ○ 9 ○ 6 要填成 3 = 9 − 6。',
        figHTML: TF_M2,
        variants: ['eq', 'eq4']
      },
      {
        kind: 'pick',
        rows: [
          ['后面已经写好「= 结果」', '先看大小，一个一个试', ['one', 'two', 'three']],
          ['等号也藏在 ○ 里', '等号分两边', ['eq', 'eq4']]
        ]
      },
      { kind: 'chant', chant: '比大小，定加减；等号分两边，两边一样大；一个一个试，填完再验算。' }
    ]
  }

  var TIANFU = {
    id: 'tianfu',
    no: '11',
    stage: 'L1',
    name: '巧填算符',
    lesson: TIANFU_LESSON_V2,
    variants: [
      {
        id: 'one',
        setting: 'vTfOne',
        label: '填一个算符',
        def: false,
        review: false, /* 太简单（10 ○ 7 = 3 一眼看出来），不进综合复习卷（2026-12-06） */
        idea: '先拿结果和前面那个数比一比：结果变大就填加号，变小就填减号，填完再完整算一遍。',
        gen: genOne
      },
      {
        id: 'two',
        setting: 'vTfTwo',
        label: '填两个算符',
        idea: '两个 ○ 加减搭配一共四种，从全填加号开始挨个试，得数不对就换个符号再算，直到等式正好成立。',
        gen: genTwo
      },
      {
        id: 'three',
        setting: 'vTfThree',
        label: '填三个算符',
        def: false,
        idea: '三个 ○ 一共八种填法，别乱跳着猜：先全填加号，再从头一个一个改成减号，每改一次就从左往右算完整。',
        gen: genThree
      },
      {
        id: 'eq',
        setting: 'vTfEq',
        label: '填加减等号',
        idea: '一个 ○ 填等号、一个填 + 或 −。先看最大的数：它常常自己站在等号一边，另外两个数加起来（或相减）正好是它。',
        gen: genEq3
      },
      {
        id: 'eq4',
        setting: 'vTfEq4',
        label: '填加减等号（四个数）',
        idea: '三个 ○ 里一个填等号。等号从左往右挪着试：放在第一个 ○、第二个 ○、第三个 ○，每放一次算算两边，一样大就对了。',
        gen: genEq4
      }
    ],
    generate: function (s) {
      return U.generateFrom(TIANFU.variants, s)
    },
    titleFor: function (s) {
      return '巧填算符练习 · ' + U.DIFF_LABEL[s.difficulty]
    }
  }

  root.SumSum.aoshu.topics.tianfu = TIANFU
  root.SumSum.aoshu.topicList.push(TIANFU)
})(typeof window !== 'undefined' ? window : globalThis)
