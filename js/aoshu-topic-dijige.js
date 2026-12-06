/**
 * 知识点「02 第几个和摆数」（对照学而思 1 级第 8 讲好方法 1、5 和探索知识巅峰；2026-12-06 新课）。
 * 两招（method）：
 *   第一招「先定从哪边数」：①数第几个（一排图形里的 ★ 从左 / 从右数第几、倒数第几，从右数第几个是什么）
 *                          ②第几个和前几个（一串数：第几个数是几 / 前几个数的和）—— 分清「第 3 个」和「前 3 个」；
 *   第二招「大的往前放」：③摆两位数（最大 / 最小两位数，挑战档有 0：0 不能打头）
 *                          ④最大的数、最小的数（不限位数：最大用上所有卡片，最小只用最小的一张；最小三位数）。
 * 答案一律用「真算」得出：位置题按数组下标，摆数题把所有摆法枚举一遍取最大 / 最小（_test 里导出，自检和视频用）。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util

  /* ---------------- 图形一排（黑白：空心 ○ △ □，唯一的实心 ★） ---------------- */
  var SHAPE_NAME = { o: '圆', t: '三角形', s: '正方形', x: '五角星' }
  var CELL = 40
  function f2(n) { return Math.round(n * 100) / 100 }

  function shapeSVG(k, cx, cy) {
    var r = 12
    if (k === 'o') return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="#000" stroke-width="2"/>'
    if (k === 's') return '<rect x="' + (cx - 11) + '" y="' + (cy - 11) + '" width="22" height="22" fill="none" stroke="#000" stroke-width="2"/>'
    if (k === 't') return '<polygon points="' + cx + ',' + (cy - 13) + ' ' + (cx + 13) + ',' + (cy + 10) + ' ' + (cx - 13) + ',' + (cy + 10) + '" fill="none" stroke="#000" stroke-width="2" stroke-linejoin="round"/>'
    var pts = []
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5
      var rr = i % 2 ? 6 : 14
      pts.push(f2(cx + rr * Math.cos(a)) + ',' + f2(cy + 1 + rr * Math.sin(a)))
    }
    return '<polygon points="' + pts.join(' ') + '" fill="#000" stroke="#000" stroke-width="1" stroke-linejoin="round"/>'
  }

  /* row：图形代号数组；opt.nums = 'L' | 'R' 在下面从这一头标 1、2、3…；opt.hi = 框起来的下标 */
  function rowSVG(row, opt) {
    opt = opt || {}
    var W = row.length * CELL + 8
    var H = opt.nums ? 62 : 40
    var p = ['<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W * 1.4 + '" height="' + H * 1.4 + '"' + (opt.style ? ' style="' + opt.style + '"' : '') + '>']
    row.forEach(function (k, i) {
      var cx = 4 + i * CELL + CELL / 2
      if (opt.hi === i) p.push('<rect x="' + (cx - 18) + '" y="1" width="36" height="' + (H - 2) + '" rx="5" fill="none" stroke="#000" stroke-width="1.6" stroke-dasharray="4 3"/>')
      p.push(shapeSVG(k, cx, 20))
      if (opt.nums) {
        var n = opt.nums === 'L' ? i + 1 : row.length - i
        p.push('<text x="' + cx + '" y="54" font-size="14" text-anchor="middle"' + (opt.hi === i ? ' font-weight="bold"' : '') + '>' + n + '</text>')
      }
    })
    p.push('</svg>')
    return p.join('')
  }

  /* ---------------- 数字卡片 ---------------- */
  function cardsSVG(cards, style) {
    var W = cards.length * 46 + 4
    var p = ['<svg viewBox="0 0 ' + W + ' 50" width="' + W * 1.3 + '" height="65"' + (style ? ' style="' + style + '"' : '') + '>']
    cards.forEach(function (d, i) {
      var x = 4 + i * 46
      p.push('<rect x="' + x + '" y="3" width="38" height="44" rx="4" fill="#fff" stroke="#000" stroke-width="1.6"/>')
      p.push('<text x="' + (x + 19) + '" y="34" font-size="24" text-anchor="middle">' + d + '</text>')
    })
    p.push('</svg>')
    return p.join('')
  }

  /* 把卡片能摆出的数全部列出来（每张最多用一次，最高位不能是 0；len = null 不限位数） */
  function allNumbers(cards, len) {
    var out = []
    function go(used, s) {
      if (s.length && (len == null || s.length === len)) {
        if (!(s.length > 1 && s[0] === '0') && !(s === '0')) out.push(Number(s))
      }
      if (len != null && s.length === len) return
      for (var i = 0; i < cards.length; i++) {
        if (used[i]) continue
        used[i] = true
        go(used, s + cards[i])
        used[i] = false
      }
    }
    go([], '')
    return out
  }
  function bestNumber(cards, len, want) {
    var all = allNumbers(cards, len)
    if (!all.length) return null
    return want === 'max' ? Math.max.apply(null, all) : Math.min.apply(null, all)
  }

  /* 按「大的往前放 / 小的往前放，0 不打头」的讲法一步步摆（讲解用；自检拿它和 bestNumber 对） */
  function placeByRule(cards, len, want) {
    var c = cards.slice().sort(function (a, b) { return want === 'max' ? b - a : a - b })
    var take = c.slice(0, len)
    if (want === 'min' && take[0] === 0) {
      /* 最高位不能是 0：最高位换成最小的非 0 卡片，0 挪到第二位 */
      var nz = c.filter(function (d) { return d !== 0 })[0]
      var rest = c.filter(function (d, i) { return i !== c.indexOf(nz) }).slice(0, len - 1)
      take = [nz].concat(rest)
    }
    return Number(take.join(''))
  }

  var CN = ['', '一', '两', '三', '四']

  /* ---------------- 变式①数第几个 ---------------- */
  function genNth(s) {
    var L = s.difficulty || 'L1'
    var n = L === 'L1' ? U.randInt(6, 8) : L === 'L2' ? U.randInt(8, 10) : U.randInt(10, 12)
    var row = []
    for (var i = 0; i < n; i++) row.push(U.pick(['o', 't', 's']))
    var p = U.randInt(1, n - 2) /* ★ 的下标，不放两头（放两头一眼就看出） */
    row[p] = 'x'
    var fromL = p + 1
    var fromR = n - p
    var kinds = L === 'L1' ? ['L', 'R', 'R'] : L === 'L2' ? ['R', 'D', 'W', 'L'] : ['D', 'W', 'W', 'R']
    var kind = U.pick(kinds)
    var stem, answer, ansLabel, ansSuffix, think, count, dir, hi, check
    if (kind === 'L') {
      if (fromL < 3) return null
      stem = '数一数，★ 从左数排第几？'
      answer = fromL
      ansLabel = '答：★ 从左数排第'
      ansSuffix = '个。'
      think = '从左数，就从最左边那个开始数。'
      dir = 'L'
      hi = p
      count = '从左边起一个一个点着数：1、2、3……数到 ★ 是 ' + fromL + '。'
      check = '再从右边数一遍：★ 从右数是第 ' + fromR + ' 个，' + fromL + ' + ' + fromR + ' − 1 = ' + n + '，正好一共 ' + n + ' 个 ✓'
    } else if (kind === 'R' || kind === 'D') {
      if (fromL === fromR || fromR < 3) return null
      stem = kind === 'R' ? '数一数，★ 从右数排第几？' : '数一数，★ 排倒数第几？'
      answer = fromR
      ansLabel = kind === 'R' ? '答：★ 从右数排第' : '答：★ 排倒数第'
      ansSuffix = '个。'
      think = (kind === 'D' ? '倒数就是从右往左数，' : '') + '从最右边那个开始数，别从左边数。'
      dir = 'R'
      hi = p
      count = '从右边起一个一个点着数：1、2、3……数到 ★ 是 ' + fromR + '。'
      check = '从左数 ★ 是第 ' + fromL + ' 个，' + fromL + ' + ' + fromR + ' − 1 = ' + n + '，正好一共 ' + n + ' 个 ✓'
    } else {
      /* W：从右数（或倒数）第 k 个是什么图形 */
      var k = U.randInt(3, n - 1)
      var idx = n - k
      var nm = SHAPE_NAME[row[idx]]
      var dao = U.rand() < 0.5
      stem = (dao ? '倒数第 ' + k + ' 个' : '从右数第 ' + k + ' 个') + '是什么图形？'
      answer = nm
      ansLabel = '答：是'
      ansSuffix = '。'
      think = (dao ? '倒数就是从右往左数，' : '') + '从最右边那个开始数到 ' + k + '。'
      dir = 'R'
      hi = idx
      count = '从右边起数到 ' + k + '，是' + nm + '。'
      var fromLk = idx + 1
      /* 从左数到同一个：用「从左数是第几个」验，那个位置从左数要是 n − k + 1 */
      check = '从左数它是第 ' + fromLk + ' 个，' + fromLk + ' + ' + k + ' − 1 = ' + n + '，对得上 ✓'
      if (row.filter(function (x) { return x === row[idx] }).length < 2 && row[idx] !== 'x') return null /* 别让答案是全排唯一的形状，那样不用数 */
      if (k === idx + 1) return null /* 从左数第 k 个也是它，从哪边数都对，不考方向 */
    }
    return {
      topic: 'dijige',
      variant: 'nth',
      theme: kind === 'W' ? 'W' : 'pos',
      stem: '一排图形：' + stem,
      stemHTML: '一排图形：' + stem + '<div>' + rowSVG(row) + '</div>',
      answer: answer,
      unit: typeof answer === 'number' ? '个' : '',
      ansLabel: ansLabel,
      ansSuffix: ansSuffix,
      workLabel: '数一数',
      diagramHTML: '<div class="sol-diagram">' + rowSVG(row, { nums: dir, hi: hi, style: 'max-height:20mm;width:auto' }) +
        '<div class="dot-note">从' + (dir === 'L' ? '左' : '右') + '边标号，框起来的就是要找的那个。</div></div>',
      solution: [
        { tag: '想一想', text: think },
        { tag: '数一数', text: count },
        { tag: '验一验', text: check },
        { tag: '答', text: kind === 'W' ? stem.replace('是什么图形？', '') + '是' + answer + '。' : ansLabel.replace('答：', '') + ' ' + answer + ' 个。' }
      ],
      key: 'nth:' + kind + ':' + row.join('') + ':' + (kind === 'W' ? stem : '')
    }
  }

  /* ---------------- 变式②第几个和前几个（一串数） ---------------- */
  function genQian(s) {
    var L = s.difficulty || 'L1'
    var n = L === 'L1' ? 6 : L === 'L2' ? U.randInt(7, 8) : U.randInt(8, 10)
    var top = L === 'L1' ? 9 : L === 'L2' ? 20 : 50
    var sumMax = L === 'L1' ? 20 : L === 'L2' ? 50 : 100
    var list = []
    var guard = 0
    while (list.length < n && guard++ < 80) { var x = U.randInt(1, top); if (list.indexOf(x) < 0) list.push(x) } /* 不重复：同一个数出现两次，问「是几」就分不清是哪一个 */
    if (list.length < n) return null
    var kinds = L === 'L1' ? ['nL', 'nR', 'sL'] : ['nR', 'nD', 'sL', 'sR']
    var kind = U.pick(kinds)
    var k = U.randInt(2, L === 'L1' ? 3 : 4)
    var fromRight = kind === 'nR' || kind === 'nD' || kind === 'sR'
    var picked = fromRight ? list.slice(n - k) : list.slice(0, k)
    var dirWord = kind === 'nD' ? '倒数' : fromRight ? '从右数' : '从左数'
    var stem, answer, ansLabel, think, work, check
    if (kind[0] === 'n') {
      var v = fromRight ? list[n - k] : list[k - 1]
      /* 别让「第 k 个」从两边数是同一个数，也别让它和「前 k 个」里的数一样（分不出来） */
      if ((fromRight ? list[k - 1] : list[n - k]) === v) return null
      stem = '有一串数：' + list.join('，') + '。' + dirWord + '第 ' + k + ' 个数是几？'
      answer = v
      ansLabel = '答：' + dirWord + '第 ' + k + ' 个数是'
      think = '「第 ' + k + ' 个」只有一个数。' + (fromRight ? '从右往左' : '从左往右') + '数到第 ' + k + ' 个就停。'
      work = (fromRight ? '从右边起：' : '从左边起：') + (fromRight ? picked.slice().reverse() : picked).map(function (x, j) { return '第 ' + (j + 1) + ' 个是 ' + x }).join('，') + '。'
      check = '从' + (fromRight ? '左' : '右') + '边数它是第 ' + (n - k + 1) + ' 个，' + k + ' + ' + (n - k + 1) + ' − 1 = ' + n + '，一共 ' + n + ' 个数 ✓'
    } else {
      var sum = picked.reduce(function (a, b) { return a + b }, 0)
      if (sum > sumMax) return null
      stem = '有一串数：' + list.join('，') + '。' + dirWord + '前 ' + k + ' 个数的和是几？'
      answer = sum
      ansLabel = '答：' + dirWord + '前 ' + k + ' 个数的和是'
      think = '「前 ' + k + ' 个」是 ' + k + ' 个数，不是只有第 ' + k + ' 个。' + (fromRight ? '从右边' : '从左边') + '数 ' + k + ' 个，都加起来。'
      var seq = fromRight ? picked.slice().reverse() : picked
      work = '前 ' + k + ' 个是 ' + seq.join('、') + '，' + seq.join(' + ') + ' = ' + sum + '。'
      check = '数一数加了几个数：' + seq.length + ' 个，正好是前 ' + k + ' 个 ✓'
    }
    return {
      topic: 'dijige',
      variant: 'qian',
      theme: kind[0],
      stem: stem,
      answer: answer,
      unit: '',
      ansLabel: ansLabel,
      ansSuffix: '。',
      workLabel: '数一数',
      solution: [
        { tag: '想一想', text: think },
        { tag: kind[0] === 'n' ? '数一数' : '算一算', text: work },
        { tag: '验一验', text: check },
        { tag: '答', text: ansLabel.replace('答：', '') + ' ' + answer + '。' }
      ],
      key: 'qian:' + kind + ':' + k + ':' + list.join(',')
    }
  }

  /* ---------------- 变式③摆两位数 ---------------- */
  function drawCards(s, m, withZero) {
    var cards = [], guard = 0
    if (withZero) cards.push(0)
    while (cards.length < m && guard++ < 50) {
      var d = U.randInt(1, 9)
      if (cards.indexOf(d) < 0) cards.push(d)
    }
    if (cards.length < m) return null
    /* 打乱顺序：别按大小排好给出来 */
    for (var i = cards.length - 1; i > 0; i--) { var j = U.randInt(0, i); var t = cards[i]; cards[i] = cards[j]; cards[j] = t }
    var sorted = cards.slice().sort()
    if (cards.join() === sorted.join() || cards.join() === sorted.slice().reverse().join()) return null
    return cards
  }

  function placeText(cards, len, want) {
    var c = cards.slice().sort(function (a, b) { return want === 'max' ? b - a : a - b })
    var ans = placeByRule(cards, len, want)
    var ds = String(ans).split('')
    var pos = len === 2 ? ['十位', '个位'] : ['百位', '十位', '个位']
    var word = want === 'max' ? '大' : '小'
    var parts = ds.map(function (d, i) {
      return pos[i] + '放' + (i === 0 && want === 'min' && c[0] === 0 ? '最小的非 0 卡片 ' + d : (i === 0 ? '最' + word + '的 ' : '剩下最' + word + '的 ') + d)
    })
    return parts.join('，') + '，是 ' + ans + '。'
  }

  function genTwo(s) {
    var L = s.difficulty || 'L1'
    var m = L === 'L1' ? 3 : U.randInt(3, 4)
    var zero = L === 'L3' && U.rand() < 0.7
    var cards = drawCards(s, m, zero)
    if (!cards) return null
    var want = zero ? U.pick(['min', 'min', 'max']) : U.pick(['max', 'min'])
    var ans = bestNumber(cards, 2, want)
    if (ans !== placeByRule(cards, 2, want)) return null
    var w = want === 'max' ? '最大' : '最小'
    var trap = zero && want === 'min'
      ? '有 0：0 不能放在十位（0' + cards.filter(function (d) { return d }).sort()[0] + ' 不是两位数），十位放最小的非 0 卡片，0 放个位。'
      : want === 'max' ? '十位比个位重要：大的卡片放十位。' : '小的卡片放十位，十位越小，这个数越小。'
    var others = allNumbers(cards, 2).sort(function (a, b) { return a - b })
    return {
      topic: 'dijige',
      variant: 'two',
      theme: want + (zero ? '0' : ''),
      stem: '用下面的' + CN[m] + '张数字卡片（每张只能用一次），摆出的' + w + '两位数是几？',
      stemHTML: '用下面的' + CN[m] + '张数字卡片（每张只能用一次），摆出的' + w + '两位数是几？<div>' + cardsSVG(cards) + '</div>',
      answer: ans,
      unit: '',
      ansLabel: '答：' + w + '的两位数是',
      ansSuffix: '。',
      workLabel: '摆一摆',
      solution: [
        { tag: '想一想', text: '两位数只用两张卡片。摆' + w + '的：' + (want === 'max' ? '大' : '小') + '的往前放，十位放最' + (want === 'max' ? '大' : '小') + '的。' },
        { tag: '小心陷阱', text: trap },
        { tag: '摆一摆', text: placeText(cards, 2, want) },
        { tag: '验一验', text: '把能摆的两位数都写出来：' + others.join('、') + '，' + w + '的是 ' + ans + ' ✓' },
        { tag: '答', text: w + '的两位数是 ' + ans + '。' }
      ],
      key: 'two:' + want + ':' + cards.slice().sort().join('')
    }
  }

  /* ---------------- 变式④最大的数、最小的数（不限位数 / 最小三位数） ---------------- */
  function genAll(s) {
    var L = s.difficulty || 'L1'
    var zero = L === 'L3' && U.rand() < 0.6
    var cards = drawCards(s, 3, zero)
    if (!cards) return null
    var kinds = L === 'L1' ? ['max', 'min'] : zero ? ['max', 'min3', 'min3'] : ['max', 'min', 'min3']
    var kind = U.pick(kinds)
    var ans, ask, think, how, trap, len, want
    if (kind === 'max') {
      len = null; want = 'max'
      ans = bestNumber(cards, null, 'max')
      if (ans !== placeByRule(cards, 3, 'max')) return null
      ask = '最大的数'
      think = '没说几位数：位数越多数越大，三张卡片全用上，摆成三位数。'
      how = placeText(cards, 3, 'max')
      trap = '别只摆两位数：三位数比两位数大，卡片要全用上。'
    } else if (kind === 'min') {
      len = null; want = 'min'
      ans = bestNumber(cards, null, 'min')
      if (ans !== Math.min.apply(null, cards)) return null
      ask = '最小的数'
      think = '没说几位数：位数越少数越小，只用一张，挑最小的那张。'
      how = '三张里最小的是 ' + ans + '，最小的数就是 ' + ans + '。'
      trap = '别摆成三位数：一位数比两位数、三位数都小。'
    } else {
      len = 3; want = 'min'
      ans = bestNumber(cards, 3, 'min')
      if (ans !== placeByRule(cards, 3, 'min')) return null
      ask = '最小的三位数'
      think = '三位数三张都要用。小的往前放：百位放最小的' + (zero ? '非 0 卡片' : '') + '。'
      how = placeText(cards, 3, 'min')
      trap = zero ? '0 不能放在百位，放在百位就不是三位数了；0 放十位。' : '百位放最小的，不是把最小的放个位。'
    }
    var check = kind === 'min'
      ? '一位数有 ' + cards.slice().sort().join('、') + '，最小的是 ' + ans + '；两位数、三位数都比它大 ✓'
      : '把' + (len ? '三位数' : '能摆的三位数') + '都写出来：' + allNumbers(cards, 3).sort(function (a, b) { return a - b }).join('、') + '，' + (want === 'max' ? '最大' : '最小') + '的是 ' + ans + ' ✓'
    return {
      topic: 'dijige',
      variant: 'all',
      theme: kind,
      stem: '用下面的三张数字卡片（每张最多用一次），能摆出的' + ask + '是几？',
      stemHTML: '用下面的三张数字卡片（每张最多用一次），能摆出的' + ask + '是几？<div>' + cardsSVG(cards) + '</div>',
      answer: ans,
      unit: '',
      ansLabel: '答：' + ask + '是',
      ansSuffix: '。',
      workLabel: '摆一摆',
      solution: [
        { tag: '想一想', text: think },
        { tag: '小心陷阱', text: trap },
        { tag: '摆一摆', text: how },
        { tag: '验一验', text: check },
        { tag: '答', text: ask + '是 ' + ans + '。' }
      ],
      key: 'all:' + kind + ':' + cards.slice().sort().join('')
    }
  }

  /* ---------------- 讲解页的图 ---------------- */
  var HOOK_ROW = ['t', 'o', 'x', 's', 'o', 't', 's']
  var DJ_HOOK = rowSVG(HOOK_ROW, { hi: 2 })
  var DJ_LR = rowSVG(HOOK_ROW, { nums: 'R', hi: 2 })
  var DJ_QIAN = (function () {
    /* 第 3 个（框一个）和前 3 个（框三个） */
    var W = 7 * CELL + 8
    var p = ['<svg viewBox="0 0 ' + W + ' 84" width="' + W * 1.3 + '" height="' + 84 * 1.3 + '">']
    for (var r = 0; r < 2; r++) {
      var y = 20 + r * 42
      for (var i = 0; i < 7; i++) p.push(shapeSVG('o', 4 + i * CELL + CELL / 2, y))
      if (r === 0) p.push('<rect x="' + (4 + 2 * CELL + 2) + '" y="' + (y - 17) + '" width="' + (CELL - 4) + '" height="34" rx="5" fill="none" stroke="#000" stroke-width="2"/>')
      else p.push('<rect x="' + (4 + 2) + '" y="' + (y - 17) + '" width="' + (3 * CELL - 4) + '" height="34" rx="5" fill="none" stroke="#000" stroke-width="2"/>')
    }
    p.push('</svg>')
    return p.join('')
  })()
  var DJ_CARDS = cardsSVG([3, 5, 8])
  /* 讲解页那张图简单点：上一排 85（最大），下一排 35（最小） */
  var DJ_PLACE = (function () {
    var p = ['<svg viewBox="0 0 230 112" width="299" height="146">']
    function card(x, y, d) {
      return '<rect x="' + x + '" y="' + y + '" width="38" height="44" rx="4" fill="#fff" stroke="#000" stroke-width="1.6"/>' +
        '<text x="' + (x + 19) + '" y="' + (y + 31) + '" font-size="24" text-anchor="middle">' + d + '</text>'
    }
    p.push('<text x="24" y="13" font-size="12" text-anchor="middle">十位</text><text x="68" y="13" font-size="12" text-anchor="middle">个位</text>')
    p.push(card(5, 18, 8) + card(49, 18, 5) + '<text x="160" y="46" font-size="16" text-anchor="middle">最大 85</text>')
    p.push(card(5, 66, 3) + card(49, 66, 5) + '<text x="160" y="94" font-size="16" text-anchor="middle">最小 35</text>')
    p.push('</svg>')
    return p.join('')
  })()

  var DIJIGE_LESSON_V2 = {
    v2: true,
    type: 'method',
    think: {
      q: '用 0、6、2 三张数字卡片（每张只能用一次），能摆出的最小三位数是几？',
      a: '百位不能放 0，放最小的非 0 卡片 2；十位放剩下最小的 0；个位放 6。最小三位数是 206。'
    },
    title: '第几个和摆数 · 方法讲解',
    goal: '分清「几个」和「第几个」：从左数、从右数、倒数第几都不数错；会用数字卡片摆出最大、最小的数。',
    sections: [
      {
        kind: 'hook',
        heading: '先想一想',
        paras: ['★ 排第几？从左数，它是第 3 个。', '可从右边数，它是第 5 个！同一个 ★，从两头数不一样：说「第几个」，先要说清从哪边数。'],
        figHTML: DJ_HOOK
      },
      {
        kind: 'know',
        heading: '先认识',
        cards: [
          { title: '几个和第几个', text: '「一共 7 个」说的是有多少；「第 3 个」只指一个。「前 3 个」是从头数的 3 个，上面框一个是第 3 个，下面框三个是前 3 个。', figHTML: DJ_QIAN },
          { title: '倒数第几', text: '一排东西，倒数就是从右往左数：倒数第 1 个就是最右边那个。' },
          { title: '十位和个位', text: '两位数左边是十位，右边是个位。十位上的数越大，这个数就越大：85 比 58 大。', figHTML: DJ_CARDS }
        ]
      },
      {
        kind: 'move',
        name: '先定从哪边数',
        tip: '数第几个：先看从哪边数，再一个一个点着数。',
        steps: ['看清题目：从左数、从右数，还是倒数（倒数就是从右数）。', '从那一头的第一个开始，1、2、3……一个一个点着数。', '数到要找的那个就停；问「前几个」，就把从头到这儿的都算上。'],
        pitfall: '「第 3 个」只有一个，「前 3 个」有 3 个，别弄混。',
        figHTML: DJ_LR,
        variants: ['nth', 'qian']
      },
      {
        kind: 'move',
        name: '大的往前放',
        tip: '摆最大的数，大的卡片往前放；摆最小的数，小的往前放；0 不能放最前面。',
        steps: ['先定摆几位数：两位数用两张；「最大的数」三张全用上，「最小的数」只用最小的一张。', '摆最大：从最前面一位起，依次放最大的、第二大的……', '摆最小：依次放最小的、第二小的……最前面一位不能是 0。'],
        pitfall: '8、0、4 摆最小两位数：不是 04（0 打头就不是两位数了），是 40。',
        figHTML: DJ_PLACE,
        variants: ['two', 'all']
      },
      {
        kind: 'pick',
        rows: [
          ['问第几个、倒数第几、前几个', '先定从哪边数', ['nth', 'qian']],
          ['给几张卡片，摆最大、最小的数', '大的往前放', ['two', 'all']]
        ]
      },
      { kind: 'chant', chant: '第几个，先定从哪边数；摆最大，大的往前放；摆最小，小的往前放，0 不打头。' }
    ]
  }

  var DIJIGE = {
    id: 'dijige',
    no: '02',
    stage: 'L1',
    name: '第几个和摆数',
    lesson: DIJIGE_LESSON_V2,
    variants: [
      {
        id: 'nth',
        setting: 'vDjNth',
        label: '数第几个（从左、从右、倒数）',
        idea: '先看清从哪边数，倒数就是从右往左数；从那一头的第一个起一个一个点着数，数到要找的就停。',
        gen: genNth
      },
      {
        id: 'two',
        setting: 'vDjTwo',
        label: '摆最大、最小的两位数',
        idea: '两位数用两张卡片：摆最大的，十位放最大的卡片；摆最小的，十位放最小的；0 不能放十位。',
        gen: genTwo
      },
      {
        id: 'all',
        setting: 'vDjAll',
        label: '摆最大的数、最小的数',
        idea: '没说几位数时，最大的数要把卡片全用上、大的往前放；最小的数只用最小的那一张；最小的三位数百位不能放 0。',
        gen: genAll
      },
      {
        id: 'qian',
        setting: 'vDjQian',
        label: '第几个和前几个（一串数）',
        def: false,
        idea: '「第几个」只有一个数，「前几个」是从头数的那几个数；先定从哪边数，再数到第几个停下。',
        gen: genQian
      }
    ],
    generate: function (s) {
      return U.generateFrom(DIJIGE.variants, s)
    },
    titleFor: function (s) {
      return '第几个和摆数练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    },
    _test: { allNumbers: allNumbers, bestNumber: bestNumber, placeByRule: placeByRule, rowSVG: rowSVG, cardsSVG: cardsSVG, shapeSVG: shapeSVG, SHAPE_NAME: SHAPE_NAME }
  }

  root.SumSum.aoshu.topics.dijige = DIJIGE
  root.SumSum.aoshu.topicList.push(DIJIGE)
})(typeof window !== 'undefined' ? window : globalThis)
