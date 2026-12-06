/**
 * 知识点「04 加减法应用」（对照学而思 1 级第 3 讲全讲 + 第 8 讲好方法 6 年龄推理；2026-12-06 新课）。
 * 三招（method）：
 *   第一招「分清部分和整体」：①部分和整体（求一共用加，求其中一部分用减）
 *                            ②变多变少（来了用加、走了用减，按事情先后一步步列；挑战档两种东西分开算）；
 *   第二招「先找谁多谁少」：③比多比少（求多的用加，求少的用减；「牛牛比我多 3 根」多的是牛牛，我要用减）；
 *   第三招「先填能确定的」：④年龄接力（先填直接说了岁数的，再顺着「比谁大 / 小」一个一个推，最后从大到小排）。
 * 答案一律按事情真算：part / bian / cmp 从数字和关系直接算，age 按关系一个一个推（resolveAges 导出给自检和视频用）。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util

  function lv(s) { return (s && s.difficulty) || 'L1' }
  function top(L) { return L === 'L1' ? 20 : L === 'L2' ? 50 : 100 }  /* 和右边难度按钮「20 / 50 / 100 以内」一致 */
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = U.randInt(0, i); var t = a[i]; a[i] = a[j]; a[j] = t }
    return a
  }

  /* ---------------- 点子图（黑白：实心 ● 和空心 ○） ---------------- */
  var R = 7, GAP = 18
  /* rows: [{ label, solid, hollow, dashed }]；hollow 画实线空心，dashed 画虚线空心（表示「没有」的那几个） */
  function dotsSVG(rows, opt) {
    opt = opt || {}
    var LW = 50
    var maxN = 0
    rows.forEach(function (r) { maxN = Math.max(maxN, (r.solid || 0) + (r.hollow || 0) + (r.dashed || 0)) })
    var W = LW + maxN * GAP + 70
    var rowH = 30
    var H = rows.length * rowH + (opt.brace ? 26 : 6)
    var p = ['<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + Math.round(W * 1.2) + '" height="' + Math.round(H * 1.2) + '"' + (opt.style ? ' style="' + opt.style + '"' : '') + '>']
    rows.forEach(function (r, ri) {
      var y = 16 + ri * rowH
      p.push('<text x="' + (LW - 6) + '" y="' + (y + 5) + '" font-size="13" text-anchor="end">' + r.label + '</text>')
      var k = 0
      for (var i = 0; i < (r.solid || 0); i++, k++) p.push('<circle cx="' + (LW + 9 + k * GAP) + '" cy="' + y + '" r="' + R + '" fill="#000"/>')
      for (i = 0; i < (r.hollow || 0); i++, k++) p.push('<circle cx="' + (LW + 9 + k * GAP) + '" cy="' + y + '" r="' + R + '" fill="none" stroke="#000" stroke-width="1.6"/>')
      for (i = 0; i < (r.dashed || 0); i++, k++) p.push('<circle cx="' + (LW + 9 + k * GAP) + '" cy="' + y + '" r="' + R + '" fill="none" stroke="#000" stroke-width="1.2" stroke-dasharray="2.5 2.5"/>')
      if (r.note) p.push('<text x="' + (LW + 9 + k * GAP + 4) + '" y="' + (y + 5) + '" font-size="13">' + r.note + '</text>')
    })
    if (opt.brace) {
      /* 大括号：从第 from 个点到第 to 个点（含），下面写字 */
      var b = opt.brace
      var x1 = LW + 9 + b.from * GAP - 8, x2 = LW + 9 + b.to * GAP + 8
      var yb = 16 + (rows.length - 1) * rowH + 12
      p.push('<path d="M' + x1 + ' ' + yb + ' Q' + x1 + ' ' + (yb + 6) + ' ' + (x1 + 6) + ' ' + (yb + 6) + ' L' + ((x1 + x2) / 2 - 4) + ' ' + (yb + 6) + ' L' + ((x1 + x2) / 2) + ' ' + (yb + 10) +
        ' L' + ((x1 + x2) / 2 + 4) + ' ' + (yb + 6) + ' L' + (x2 - 6) + ' ' + (yb + 6) + ' Q' + x2 + ' ' + (yb + 6) + ' ' + x2 + ' ' + yb + '" fill="none" stroke="#000" stroke-width="1.4"/>')
      p.push('<text x="' + ((x1 + x2) / 2) + '" y="' + (yb + 22) + '" font-size="13" text-anchor="middle">' + b.text + '</text>')
    }
    p.push('</svg>')
    return p.join('')
  }

  /* ---------------- 变式①部分和整体 ---------------- */
  var PCTX = [
    { where: '篮子里', thing: '苹果', u: '个', a: '红苹果', b: '青苹果' },
    { where: '花瓶里', thing: '花', u: '朵', a: '红花', b: '黄花' },
    { where: '操场上', thing: '小朋友', u: '个', a: '男孩', b: '女孩' },
    { where: '鱼缸里', thing: '鱼', u: '条', a: '金鱼', b: '小黑鱼' },
    { where: '笔筒里', thing: '铅笔', u: '支', a: '红铅笔', b: '蓝铅笔' },
    { where: '草地上', thing: '兔子', u: '只', a: '白兔', b: '灰兔' }
  ]
  function qty(c, n) { return n + ' ' + c.u }
  function askAll(c) { return '一共有几' + c.u + c.thing }

  function genPart(s) {
    var L = lv(s)
    var N = top(L)
    var lo = L === 'L1' ? 6 : L === 'L2' ? 15 : 30
    var n = U.randInt(lo, N)
    var a = U.randInt(2, n - 2)
    var b = n - a
    if (L !== 'L1' && (a < 3 || b < 3)) return null
    var c = U.pick(PCTX)
    var whole = U.rand() < 0.5
    var stem, answer, ansLabel, ansSuffix, sol
    if (whole) {
      stem = c.where + '有 ' + qty(c, a) + c.a + '和 ' + qty(c, b) + c.b + '，' + askAll(c) + '？'
      answer = n
      ansLabel = '答：一共有'
      ansSuffix = c.u + c.thing + '。'
      sol = [
        { tag: '想一想', text: c.a + '和' + c.b + '都是一部分，问一共，就是把两部分合起来：求整体用加法。' },
        { tag: '列算式', text: a + ' + ' + b + ' = ' + n + '（' + c.u + '）' },
        { tag: '验一验', text: '一共 ' + n + ' ' + c.u + '，去掉' + c.a + ' ' + a + ' ' + c.u + '，' + n + ' − ' + a + ' = ' + b + '，正好是' + c.b + '的数 ✓' },
        { tag: '答', text: '一共有 ' + n + ' ' + c.u + c.thing + '。' }
      ]
    } else {
      stem = c.where + '一共有 ' + qty(c, n) + c.thing + '，其中' + c.a + '有 ' + qty(c, a) + '，' + c.b + '有几' + c.u + '？'
      answer = b
      ansLabel = '答：' + c.b + '有'
      ansSuffix = c.u + '。'
      sol = [
        { tag: '想一想', text: '一共 ' + n + ' ' + c.u + '是整体，' + c.a + '是其中一部分，' + c.b + '是另一部分：求部分用减法，整体 − 一部分。' },
        { tag: '小心陷阱', text: '题里有「一共」两个字，可问的不是一共，别用加法。' },
        { tag: '列算式', text: n + ' − ' + a + ' = ' + b + '（' + c.u + '）' },
        { tag: '验一验', text: a + ' + ' + b + ' = ' + n + '，两部分合起来正好是一共的 ' + n + ' ' + c.u + ' ✓' },
        { tag: '答', text: c.b + '有 ' + b + ' ' + c.u + '。' }
      ]
    }
    return {
      topic: 'jiajian',
      variant: 'part',
      theme: whole ? 'whole' : 'part',
      stem: stem,
      answer: answer,
      unit: c.u,
      ansLabel: ansLabel,
      ansSuffix: ansSuffix,
      solution: sol,
      key: 'part:' + (whole ? 'W' : 'P') + ':' + n + ',' + a
    }
  }

  /* ---------------- 变式②变多变少 ---------------- */
  var BCTX = [
    { where: '池塘里', thing: '鱼', u: '条', come: '游来了', go: '游走了' },
    { where: '树上', thing: '小鸟', u: '只', come: '飞来了', go: '飞走了' },
    { where: '公交车上', thing: '乘客', u: '位', come: '上来了', go: '下去了' },
    { where: '草地上', thing: '小羊', u: '只', come: '跑来了', go: '跑走了' },
    { where: '盘子里', thing: '饼干', u: '块', come: '放进了', go: '吃掉了' }
  ]
  var B2CTX = [
    { where: '草地上', x: '白兔', y: '灰兔', all: '兔子', u: '只', come: '跑来了', go: '跑走了' },
    { where: '树上', x: '麻雀', y: '喜鹊', all: '鸟', u: '只', come: '飞来了', go: '飞走了' },
    { where: '停车场里', x: '小汽车', y: '大客车', all: '车', u: '辆', come: '开来了', go: '开走了' },
    { where: '池塘里', x: '鸭子', y: '大鹅', all: '鸭子和大鹅', u: '只', come: '游来了', go: '游走了' }
  ]

  function genBian(s) {
    var L = lv(s)
    if (L === 'L3' && U.rand() < 0.6) return genBian2(s)
    var N = top(L)
    var c = U.pick(BCTX)
    var steps /* [+b, -c] 之类，按先后 */
    var mv = L === 'L1' ? 4 : L === 'L2' ? 8 : 15
    if (L === 'L1') {
      var up = U.rand() < 0.5
      steps = [U.randInt(1, mv), U.randInt(1, mv)].map(function (x) { return up ? x : -x })
    } else if (L === 'L2') {
      steps = shuffle([U.randInt(2, mv), -U.randInt(2, mv)])
    } else {
      steps = shuffle([U.randInt(2, mv), -U.randInt(2, mv), U.pick([1, -1]) * U.randInt(2, mv)])
    }
    var a = U.randInt(L === 'L1' ? 6 : 8, N)
    var cur = a, path = [a]
    for (var i = 0; i < steps.length; i++) {
      cur += steps[i]
      if (cur < 1 || cur > N) return null
      path.push(cur)
    }
    if (steps[0] + steps[1] === 0 && steps.length === 2) return null /* 来几个走几个，等于没变，不出 */
    var allDown = steps.every(function (x) { return x < 0 })
    var parts = steps.map(function (x, k) {
      return (k ? (k === steps.length - 1 && steps.length > 2 ? '最后又' : '又') : '') + (x > 0 ? c.come : c.go) + ' ' + Math.abs(x) + ' ' + c.u
    })
    var ask = allDown ? '还剩几' + c.u + '？' : '现在' + c.where + '有几' + c.u + c.thing + '？'
    var stem = c.where + '原来有 ' + a + ' ' + c.u + c.thing + '，' + parts.join('，') + '。' + ask
    var expr = a + steps.map(function (x) { return x > 0 ? ' + ' + x : ' − ' + (-x) }).join('')
    var back = cur + steps.slice().reverse().map(function (x) { return x > 0 ? ' − ' + x : ' + ' + (-x) }).join('')
    var allUp = steps.every(function (x) { return x > 0 })
    var think = allUp ? c.thing + '越来越多，用加法：一个一个加上去。'
      : allDown ? c.thing + '越来越少，用减法：一个一个减下去。'
        : c.come + '就变多，用加；' + c.go + '就变少，用减。按事情先后一步步列。'
    return {
      topic: 'jiajian',
      variant: 'bian',
      theme: allUp ? 'up' : allDown ? 'down' : 'mix',
      stem: stem,
      answer: cur,
      unit: c.u,
      ansLabel: allDown ? '答：还剩' : '答：现在有',
      ansSuffix: c.u + '。',
      solution: [
        { tag: '想一想', text: think },
        { tag: '列算式', text: expr + ' = ' + cur + '（' + c.u + '）' },
        { tag: '算一算', text: path.slice(1).map(function (v, k) { return '第 ' + (k + 1) + ' 步：' + path[k] + (steps[k] > 0 ? ' + ' : ' − ') + Math.abs(steps[k]) + ' = ' + v }).join('；') + '。' },
        { tag: '验一验', text: '倒回去：' + back + ' = ' + a + '，正好是原来的 ' + a + ' ' + c.u + ' ✓' },
        { tag: '答', text: (allDown ? '还剩 ' : '现在有 ') + cur + ' ' + c.u + '。' }
      ],
      key: 'bian:' + a + ':' + steps.join(',')
    }
  }

  /* 挑战档：两种东西（学而思第 3 讲探索知识巅峰：白兔、灰兔，跑来的是灰兔、跑走的是白兔） */
  function genBian2(s) {
    var c = U.pick(B2CTX)
    var swap = U.rand() < 0.5
    var X = swap ? c.y : c.x, Y = swap ? c.x : c.y
    var x = U.randInt(6, 20), y = U.randInt(4, 15)
    var come = U.randInt(2, 9), go = U.randInt(2, 9)
    var comeKind = U.rand() < 0.5 ? 'X' : 'Y'
    var goKind = comeKind === 'X' ? 'Y' : 'X'
    var nx = x + (comeKind === 'X' ? come : 0) - (goKind === 'X' ? go : 0)
    var ny = y + (comeKind === 'Y' ? come : 0) - (goKind === 'Y' ? go : 0)
    if (nx < 1 || ny < 1) return null
    var Kc = comeKind === 'X' ? X : Y, Kg = goKind === 'X' ? X : Y
    var q = U.pick(['X', 'Y', 'all', 'all'])
    var stem = c.where + '原来有 ' + x + ' ' + c.u + X + '和 ' + y + ' ' + c.u + Y + '。后来' + c.come + ' ' + come + ' ' + c.u + Kc + '，又' + c.go + ' ' + go + ' ' + c.u + Kg + '。'
    var answer, ask, think, expr, check, ansLabel
    var isAllNoun = c.all === X + '和' + Y
    if (q === 'X' || q === 'Y') {
      var K = q === 'X' ? X : Y
      var orig = q === 'X' ? x : y
      var now = q === 'X' ? nx : ny
      var changed = (Kc === K ? ' + ' + come : '') + (Kg === K ? ' − ' + go : '')
      ask = '现在有几' + c.u + K + '？'
      answer = now
      ansLabel = '答：现在有'
      think = '只看' + K + '：' + (Kc === K ? c.come + '的是' + K + '，要加；' : c.come + '的是' + Kc + '，和' + K + '没关系；') + (Kg === K ? c.go + '的是' + K + '，要减。' : c.go + '的是' + Kg + '，和' + K + '没关系。')
      expr = orig + changed + ' = ' + now + '（' + c.u + '）'
      check = '倒回去：' + now + (Kc === K ? ' − ' + come : '') + (Kg === K ? ' + ' + go : '') + ' = ' + orig + '，正好是原来的 ' + orig + ' ' + c.u + K + ' ✓'
    } else if (U.rand() < 0.25) {
      ask = '原来一共有几' + c.u + (isAllNoun ? '' : c.all) + '？'
      answer = x + y
      ansLabel = '答：原来一共有'
      think = '问的是「原来」：后来' + c.come + '、' + c.go + '的都不用管，把原来两种合起来。'
      expr = x + ' + ' + y + ' = ' + (x + y) + '（' + c.u + '）'
      check = '原来' + X + ' ' + x + '、' + Y + ' ' + y + '，' + (x + y) + ' − ' + x + ' = ' + y + ' ✓'
      q = 'orig'
    } else {
      ask = '现在一共有几' + c.u + (isAllNoun ? '' : c.all) + '？'
      answer = nx + ny
      ansLabel = '答：现在一共有'
      think = '先算原来一共，再看变化：' + c.come + '的加上，' + c.go + '的减掉（不管是哪一种）。'
      expr = x + ' + ' + y + ' + ' + come + ' − ' + go + ' = ' + answer + '（' + c.u + '）'
      check = '分开算：' + X + '现在 ' + nx + '，' + Y + '现在 ' + ny + '，' + nx + ' + ' + ny + ' = ' + answer + ' ✓'
    }
    return {
      topic: 'jiajian',
      variant: 'bian',
      theme: 'two-' + q,
      stem: stem + ask,
      answer: answer,
      unit: c.u,
      ansLabel: ansLabel,
      ansSuffix: c.u + '。',
      solution: [
        { tag: '想一想', text: think },
        { tag: '小心陷阱', text: q === 'orig' ? '别把后来的变化也算进去。' : '两种东西分开看：' + c.come + '的是' + Kc + '，' + c.go + '的是' + Kg + '，别算错到另一种头上。' },
        { tag: '列算式', text: expr },
        { tag: '验一验', text: check },
        { tag: '答', text: ansLabel.replace('答：', '') + ' ' + answer + ' ' + c.u + '。' }
      ],
      key: 'bian2:' + q + ':' + x + ',' + y + ':' + comeKind + come + ':' + goKind + go + ':' + (swap ? 1 : 0) + c.where
    }
  }

  /* ---------------- 变式③比多比少 ---------------- */
  var CITEMS = [{ n: '小棒', u: '根' }, { n: '苹果', u: '个' }, { n: '贴纸', u: '张' }, { n: '花', u: '朵' }, { n: '弹珠', u: '颗' }, { n: '积木', u: '块' }]
  var CPAIRS = [['小狗', '青蛙', '池塘边'], ['小鸭', '小鸡', '院子里'], ['白兔', '灰兔', '草地上'], ['蝴蝶', '蜜蜂', '花园里']]

  /*
   * form：
   *   Bm  B 比 A 多 d（正说，求多的）      Bl  B 比 A 少 d（正说，求少的）
   *   Am  A 比 B 多 d（反说，B 是少的）    Al  A 比 B 少 d（反说，B 是多的）
   *   SAm B 说：「A 比我多 d。」（反说）    SAl B 说：「A 比我少 d。」（反说）
   *   SBm B 说：「我比 A 多 d。」（正说）
   */
  function genCmp(s) {
    var L = lv(s)
    var N = top(L)
    var forms = L === 'L1' ? ['Bm', 'Bl'] : L === 'L2' ? ['Bm', 'Bl', 'Am', 'Al', 'Am', 'Al'] : ['SAm', 'SAl', 'SBm', 'Am', 'Al', 'SAm']
    var form = U.pick(forms)
    var dMax = L === 'L1' ? 4 : L === 'L2' ? 9 : 15
    var a = U.randInt(L === 'L1' ? 3 : 8, N)
    var d = U.randInt(L === 'L1' ? 1 : 2, dMax)
    var bBig = form === 'Bm' || form === 'Al' || form === 'SAl' || form === 'SBm'
    var b = bBig ? a + d : a - d
    if (b < 1 || b > N || (L !== 'L1' && b < 3)) return null
    var animals = (form === 'Am' || form === 'Al') && L !== 'L1' && U.rand() < 0.4
    var A, B, n, u, stem, have
    if (animals) {
      var pr = U.pick(CPAIRS)
      A = pr[0]; B = pr[1]; u = '只'; n = ''
      stem = pr[2] + '有 ' + a + ' 只' + A + '，' + A + '比' + B + (form === 'Am' ? '多 ' : '少 ') + d + ' 只，' + B + '有几只？'
    } else {
      var who = U.pickTwoNames()
      var it = U.pick(CITEMS)
      A = who[0]; B = who[1]; u = it.u; n = it.n
      have = A + '有 ' + a + ' ' + u + n + '，'
      var mid = {
        Bm: B + '比' + A + '多 ' + d + ' ' + u + '，',
        Bl: B + '比' + A + '少 ' + d + ' ' + u + '，',
        Am: A + '比' + B + '多 ' + d + ' ' + u + '，',
        Al: A + '比' + B + '少 ' + d + ' ' + u + '，',
        SAm: B + '说：「' + A + '比我多 ' + d + ' ' + u + '。」',
        SAl: B + '说：「' + A + '比我少 ' + d + ' ' + u + '。」',
        SBm: B + '说：「我比' + A + '多 ' + d + ' ' + u + '。」'
      }[form]
      stem = form[0] === 'S' ? have.replace(/，$/, '。') + mid + B + '有几' + u + '？' : have + mid + B + '有几' + u + '？'
    }
    var big = bBig ? B : A, small = bBig ? A : B
    var rev = form === 'Am' || form === 'Al' || form === 'SAm' || form === 'SAl'
    var sentence = form === 'SAm' || form === 'SAl'
      ? '「' + A + '比我' + (form === 'SAm' ? '多' : '少') + '」：这里的「我」是' + B + '。'
      : form === 'SBm' ? '「我比' + A + '多」：「我」是' + B + '。' : ''
    var think = sentence + '先找谁多谁少：多的是' + big + '，少的是' + small + '。要求的' + B + '是' + (bBig ? '多的，用加法：少的 + 差 = 多的。' : '少的，用减法：多的 − 差 = 少的。')
    var trap = rev
      ? (form === 'Am' || form === 'SAm' ? '句子里有「多」，可多的是' + A + '，' + B + '是少的：不能加，要减。' : '句子里有「少」，可少的是' + A + '，' + B + '是多的：不能减，要加。')
      : null
    var diagram = null
    if (Math.max(a, b) <= 20) {
      var sm = Math.min(a, b)
      diagram = '<div class="sol-diagram">' + dotsSVG([
        { label: big, solid: sm, hollow: d },
        { label: small, solid: sm, dashed: 0 }
      ], { style: 'max-height:20mm;width:auto' }) + '<div class="dot-note">上下对齐：' + big + '多出来的 ' + d + ' 个画成空心。</div></div>'
    }
    var sol = [{ tag: '想一想', text: think }]
    if (trap) sol.push({ tag: '小心陷阱', text: trap })
    sol.push({ tag: '列算式', text: a + (bBig ? ' + ' : ' − ') + d + ' = ' + b + '（' + u + '）' })
    sol.push({ tag: '验一验', text: Math.max(a, b) + ' − ' + Math.min(a, b) + ' = ' + d + '，' + big + '正好比' + small + '多 ' + d + ' ' + u + ' ✓' })
    sol.push({ tag: '答', text: B + '有 ' + b + ' ' + u + '。' })
    return {
      topic: 'jiajian',
      variant: 'cmp',
      theme: rev ? 'rev' : 'fwd',
      stem: stem,
      answer: b,
      unit: u,
      ansLabel: '答：' + B + '有',
      ansSuffix: u + '。',
      diagramHTML: diagram,
      solution: sol,
      key: 'cmp:' + form + ':' + a + ',' + d + ':' + A + B
    }
  }

  /* ---------------- 变式④年龄接力 ---------------- */
  var ANIMALS = ['小猴', '小兔', '小熊', '小鹿', '小狗', '小猫', '小猪', '小羊']

  /* 按关系一个一个推出年龄：facts = [{ who, age }] 或 [{ who, ref, d }]（who = ref + d，d 可负）；推不出返回 null */
  function resolveAges(facts) {
    var age = {}, order = [], left = facts.slice(), guard = 0
    while (left.length && guard++ < 20) {
      left = left.filter(function (f) {
        if (f.age != null) { age[f.who] = f.age; order.push(f); return false }
        if (age[f.ref] != null) { age[f.who] = age[f.ref] + f.d; order.push(f); return false }
        return true
      })
    }
    return left.length ? null : { age: age, order: order }
  }

  function sayAge(f) {
    if (f.age != null) return f.who + '：「我 ' + f.age + ' 岁。」'
    var d = Math.abs(f.d)
    if (f.rev) return f.who + '：「' + f.ref + '比我' + (f.d > 0 ? '小 ' : '大 ') + d + ' 岁。」'
    return f.who + '：「我比' + f.ref + (f.d > 0 ? '大 ' : '小 ') + d + ' 岁。」'
  }

  function genAge(s) {
    var L = lv(s)
    var n = L === 'L1' ? 4 : L === 'L2' ? 5 : 6
    var lo = L === 'L1' ? 3 : 5, hi = L === 'L1' ? 20 : L === 'L2' ? 30 : 50
    var dMax = L === 'L1' ? 5 : L === 'L2' ? 9 : 12
    var names = shuffle(ANIMALS.slice()).slice(0, n)
    var facts = [], ages = {}
    /* 两个直接说岁数的 */
    for (var i = 0; i < 2; i++) {
      var g = U.randInt(lo, hi)
      if (Object.keys(ages).some(function (k) { return ages[k] === g })) return null
      ages[names[i]] = g
      facts.push({ who: names[i], age: g, depth: 0 })
    }
    for (i = 2; i < n; i++) {
      /* 入门只比直接说了的；提高、挑战多半接着最新推出来的往下接力 */
      var maxD = Math.max.apply(null, facts.map(function (f) { return f.depth }))
      var pool = L === 'L1' ? facts.filter(function (f) { return f.depth === 0 })
        : U.rand() < (L === 'L3' ? 0.7 : 0.5) ? facts.filter(function (f) { return f.depth === maxD }) : facts
      var ref = U.pick(pool)
      var d = U.randInt(1, dMax) * (U.rand() < 0.5 ? 1 : -1)
      var a = ages[ref.who] + d
      if (a < lo || a > hi) return null
      if (Object.keys(ages).some(function (k) { return ages[k] === a })) return null
      ages[names[i]] = a
      facts.push({ who: names[i], ref: ref.who, d: d, depth: ref.depth + 1 })
    }
    if (L === 'L2' && !facts.some(function (f) { return f.depth >= 2 })) return null
    if (L === 'L3' && !facts.some(function (f) { return f.depth >= 3 })) return null
    if (L === 'L3') U.pick(facts.filter(function (f) { return f.depth >= 1 })).rev = true
    /* 说话的顺序：入门先说岁数的，提高、挑战打乱（要自己先找能确定的） */
    var shown = L === 'L1' ? facts.slice() : shuffle(facts.slice())
    if (L !== 'L1' && shown[0].age != null && shown[1] && shown[1].age != null) return null /* 打乱了还是岁数开头两句，等于没打乱 */
    var res = resolveAges(shown)
    if (!res) return null
    var sorted = names.slice().sort(function (x, y) { return res.age[y] - res.age[x] })
    var answer = sorted.join(' > ')
    var lines = shown.map(sayAge)
    var steps = res.order.filter(function (f) { return f.age == null }).map(function (f) {
      var v = res.age[f.who], r = res.age[f.ref]
      var how = f.d > 0 ? r + ' + ' + f.d + ' = ' + v : r + ' − ' + (-f.d) + ' = ' + v
      return (f.rev ? f.who + '说' + f.ref + '比自己' + (f.d > 0 ? '小' : '大') + '，那' + f.who + '比' + f.ref + (f.d > 0 ? '大' : '小') + '：' : f.who + '比' + f.ref + (f.d > 0 ? '大，用加' : '小，用减') + '：') + how + ' 岁'
    })
    var revF = facts.filter(function (f) { return f.rev })[0]
    var sol = [
      { tag: '想一想', text: '先填直接说了岁数的：' + facts.filter(function (f) { return f.age != null }).map(function (f) { return f.who + ' ' + f.age + ' 岁' }).join('，') + '。再顺着「比谁大、比谁小」一个一个推：比谁大用加，比谁小用减。' }
    ]
    if (revF) sol.push({ tag: '小心陷阱', text: revF.who + '说「' + revF.ref + '比我' + (revF.d > 0 ? '小' : '大') + '」：小的是' + (revF.d > 0 ? revF.ref : revF.who) + '，别弄反了。' })
    sol.push({ tag: '推一推', text: steps.join('；') + '。' })
    sol.push({ tag: '验一验', text: '一共 ' + n + ' 只，' + sorted.map(function (x) { return x + ' ' + res.age[x] }).join('、') + '，每只都推出来了，岁数从大到小 ✓' })
    sol.push({ tag: '答', text: answer + '。' })
    return {
      topic: 'jiajian',
      variant: 'age',
      theme: L,
      stem: '几只小动物说自己的年龄：' + lines.join('　') + '先推出每只几岁，再从大到小排一排。',
      stemHTML: '几只小动物说自己的年龄：<div class="jj-say">' + lines.map(function (x) { return '<div>' + x + '</div>' }).join('') + '</div>先推出每只几岁，再从大到小排一排。',
      answer: answer,
      unit: '',
      ansLabel: '答：从大到小（写名字）：',
      ansSuffix: '',
      ansSlots: n,
      workLabel: '推一推',
      solution: sol,
      key: 'age:' + shown.map(function (f) { return f.age != null ? f.who + '=' + f.age : f.who + (f.rev ? '~' : ':') + f.ref + (f.d > 0 ? '+' : '') + f.d }).join(';')
    }
  }

  /* ---------------- 讲解页的图 ---------------- */
  var STICK = (function () {
    var p = ['<svg viewBox="0 0 250 56" width="300" height="67">']
    p.push('<text x="4" y="34" font-size="14">牛牛</text>')
    for (var i = 0; i < 8; i++) p.push('<rect x="' + (44 + i * 16) + '" y="14" width="7" height="30" rx="3" fill="#000"/>')
    p.push('<text x="180" y="34" font-size="14">8 根</text>')
    p.push('</svg>')
    return p.join('')
  })()
  var JJ_PART = dotsSVG([{ label: '', solid: 6, hollow: 3 }], { brace: { from: 0, to: 8, text: '一共（整体）' } })
  var JJ_CMP = dotsSVG([{ label: '牛牛', solid: 5, hollow: 3, note: '多 3 根' }, { label: '田田', solid: 5 }])
  var JJ_AGE = (function () {
    var box = function (x, t1, t2) {
      return '<rect x="' + x + '" y="8" width="76" height="44" rx="6" fill="#fff" stroke="#000" stroke-width="1.6"/>' +
        '<text x="' + (x + 38) + '" y="27" font-size="13" text-anchor="middle">' + t1 + '</text>' +
        '<text x="' + (x + 38) + '" y="45" font-size="13" text-anchor="middle">' + t2 + '</text>'
    }
    var arrow = function (x, t) {
      return '<line x1="' + x + '" y1="30" x2="' + (x + 40) + '" y2="30" stroke="#000" stroke-width="1.6"/>' +
        '<path d="M' + (x + 40) + ' 30 l-7 -4 l0 8 z" fill="#000"/>' +
        '<text x="' + (x + 20) + '" y="22" font-size="13" text-anchor="middle">' + t + '</text>'
    }
    return '<svg viewBox="0 0 330 60" width="380" height="69">' + box(2, '小熊', '9 岁') + arrow(80, '大 3') + box(124, '小猴', '9 + 3 = 12') + arrow(202, '小 5') + box(246, '小兔', '12 − 5 = 7') + '</svg>'
  })()

  var JIAJIAN_LESSON_V2 = {
    v2: true,
    type: 'method',
    think: {
      q: '小熊 10 岁。小猴说：「我比小熊小 2 岁。」小兔说：「我比小猴大 3 岁。」三只里谁最大？',
      a: '先填小熊 10 岁；小猴比小熊小 2 岁，10 − 2 = 8 岁；小兔比小猴大 3 岁，8 + 3 = 11 岁。11 > 10 > 8，小兔最大。'
    },
    title: '加减法应用 · 方法讲解',
    goal: '分清什么时候用加、什么时候用减：求一共、比多比少、几个人绕着说年龄，都不被题目里的「多」「少」带跑。',
    sections: [
      {
        kind: 'hook',
        heading: '先想一想',
        paras: ['牛牛有 8 根小棒。田田说：「牛牛比我多 3 根。」田田有几根？', '看到「多」就 8 + 3 = 11？错了！多的是牛牛，田田比牛牛少，是 8 − 3 = 5 根。今天就学怎么不被「多」「少」两个字带跑。'],
        figHTML: STICK
      },
      {
        kind: 'know',
        heading: '先认识',
        cards: [
          { title: '部分和整体', text: '6 个黑点和 3 个白点是两部分，合起来的 9 个是整体（一共）。一幅图能写四个算式：6 + 3 = 9，3 + 6 = 9，9 − 6 = 3，9 − 3 = 6。' },
          { title: '谁多谁少', text: '「牛牛比田田多 3 根」和「田田比牛牛少 3 根」说的是同一件事：牛牛多，田田少，相差 3 根。上下对齐摆，多出来的就是相差的。' }
        ]
      },
      {
        kind: 'move',
        name: '分清部分和整体',
        tip: '求一共（整体）用加，求其中一部分用减；事情一步步发生：变多用加，变少用减。',
        steps: ['先看问的是整体（一共）还是其中一部分。', '求一共：部分 + 部分；求一部分：整体 − 另一部分。', '有来有走：来了、放进了用加，走了、吃掉了用减，按先后一步步列。'],
        pitfall: '两种东西一起变（跑来的是灰兔、跑走的是白兔），问白兔时只看白兔那一步。',
        figHTML: JJ_PART,
        variants: ['part', 'bian']
      },
      {
        kind: 'move',
        name: '先找谁多谁少',
        tip: '看到「比」，先圈出多的是谁、少的是谁：求多的用加，求少的用减。',
        steps: ['找出比的是哪两个，句子里「A 比 B 多」，多的是 A。', '要求的那个是多的：少的 + 相差的；是少的：多的 − 相差的。', '算完上下比一比，差的数对得上才对。'],
        pitfall: '「牛牛比我多 3 根」：多的是牛牛，「我」是少的，要用减，不是看到「多」就加。',
        figHTML: JJ_CMP,
        variants: ['cmp']
      },
      {
        kind: 'move',
        name: '先填能确定的',
        tip: '好几个人绕着说年龄，先填直接说了岁数的，再顺着比较句一个一个往下推。',
        steps: ['先把直接说了「我几岁」的填上。', '找比的是已经知道的那句：比他大用加，比他小用减；推出一个，再用它推下一个。', '每个都推出来后，从大到小用「>」排好。'],
        pitfall: '「小狗比我大 2 岁」是我在说小狗：大的是小狗，我要用减。',
        figHTML: JJ_AGE,
        variants: ['age']
      },
      {
        kind: 'pick',
        rows: [
          ['求一共、求其中一部分；来了又走了', '分清部分和整体', ['part', 'bian']],
          ['谁比谁多几个、少几个，求一个人有几个', '先找谁多谁少', ['cmp']],
          ['好几个人绕着说岁数，要排大小', '先填能确定的', ['age']]
        ]
      },
      { kind: 'chant', chant: '一共用加，部分用减；先找谁多谁少，求多加、求少减；先填能定的，一个一个往下推。' }
    ]
  }

  var JIAJIAN = {
    id: 'jiajian',
    no: '04',
    stage: 'L1',
    name: '加减法应用',
    lesson: JIAJIAN_LESSON_V2,
    variants: [
      {
        id: 'part',
        setting: 'vJjPart',
        label: '求一共、求一部分',
        idea: '先看问的是一共（整体）还是其中一部分：求一共用加，部分 + 部分；求一部分用减，整体 − 另一部分。',
        gen: genPart
      },
      {
        id: 'bian',
        setting: 'vJjBian',
        label: '来了又走了（连加、连减、加减混合）',
        idea: '变多用加，变少用减，按事情先后一步步列算式；两种东西一起变时，只算问的那一种。',
        gen: genBian
      },
      {
        id: 'cmp',
        setting: 'vJjCmp',
        label: '比多比少（含反着说）',
        idea: '先找谁多谁少：「A 比 B 多」多的是 A；要求的是多的就用加，是少的就用减，别看到「多」字就加。',
        gen: genCmp
      },
      {
        id: 'age',
        setting: 'vJjAge',
        label: '年龄接力，从大到小排',
        idea: '先填直接说了岁数的，再顺着「比谁大用加、比谁小用减」一个一个推，最后从大到小排好。',
        gen: genAge
      }
    ],
    generate: function (s) {
      return U.generateFrom(JIAJIAN.variants, s)
    },
    titleFor: function (s) {
      return '加减法应用练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    },
    _test: { resolveAges: resolveAges, dotsSVG: dotsSVG, sayAge: sayAge }
  }

  root.SumSum.aoshu.topics.jiajian = JIAJIAN
  root.SumSum.aoshu.topicList.push(JIAJIAN)
})(typeof window !== 'undefined' ? window : globalThis)
