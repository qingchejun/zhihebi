/**
 * 知识点「倒推法」（一年级下 07，对照学而思秘籍 2 级第 12 讲「加减法应用综合」好方法 1～2、第 6 讲「左右脑开发（3）」好方法 1；
 * 拆题笔记 docs/xes-2ji/07-倒推法.md）。
 * 一上「加减法应用」讲了来了又走（顺着算）；这课是知道最后的结果，倒回去求原来。method，三招：
 *   第一招 从后往前倒着算：最后一步是走了几个，倒回去就加上；是来了几个，倒回去就减掉（dao）。
 *   第二招 「一半」画方框：剩下的是一半，倒回去就是两个它；先吃一个再分一半，倒回去先乘回两个、再加上那一个（yiban）。
 *   第三招 列表格倒推：几个笼子之间飞来飞去，从最后一行往上一行一行倒回去，谁给出的加回去、谁收到的减掉（biao）。
 * 答案：按题意正着走一遍验证（中间都是整数、不出负数）。key 带全部参数，tools/check-aoshu-gen.js 的 checkDaotui 另写一套正着模拟。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt

  function retry(f, n) {
    return function (s) {
      for (var i = 0; i < (n || 200); i++) { var x = f(s); if (x) return x }
      return null
    }
  }

  /* 一步变化：{ t: 'add' | 'sub' | 'half' | 'halfAdd'（给出一半多 k）, k } —— 作用在「手里还剩的」上 */
  function apply(n, st) {
    if (st.t === 'add') return n + st.k
    if (st.t === 'sub') return n - st.k
    if (st.t === 'half') return n % 2 ? NaN : n / 2
    if (st.t === 'halfAdd') return n % 2 ? NaN : n / 2 - st.k
    return NaN
  }
  function back(r, st) {
    if (st.t === 'add') return r - st.k
    if (st.t === 'sub') return r + st.k
    if (st.t === 'half') return 2 * r
    return 2 * (r + st.k)
  }

  /* ================= ① 从后往前倒着算 ================= */
  var STORIES = [
    { obj: '公交车上', u: '人', add: function (k) { return '上来 ' + k + ' 人' }, sub: function (k) { return '下去 ' + k + ' 人' }, end: function (r) { return '车上还有 ' + r + ' 人' }, q: '车上原来有几人？', ans: '原来有' },
    { obj: '书架上', u: '本', add: function (k) { return '放上 ' + k + ' 本' }, sub: function (k) { return '借走 ' + k + ' 本' }, end: function (r) { return '还剩 ' + r + ' 本' }, q: '书架上原来有几本书？', ans: '原来有' },
    { obj: '盘子里', u: '个', add: function (k) { return '放进 ' + k + ' 个' }, sub: function (k) { return '吃掉 ' + k + ' 个' }, end: function (r) { return '还剩 ' + r + ' 个' }, q: '盘子里原来有几个饺子？', ans: '原来有' }
  ]
  /* 一盘饺子最多三十个；数大的两档换成一大筐苹果 */
  var KUANG = { obj: '大筐里', u: '个', add: function (k) { return '放进 ' + k + ' 个' }, sub: function (k) { return '拿走 ' + k + ' 个' }, end: function (r) { return '还剩 ' + r + ' 个' }, q: '大筐里原来有几个苹果？', ans: '原来有' }
  function genDao(s) {
    var d = s.difficulty || 'L1'
    var nSteps = d === 'L1' ? 2 : d === 'L2' ? 3 : 4
    var hi = d === 'L1' ? 30 : d === 'L2' ? 60 : 100
    var st = U.pick(d === 'L1' ? STORIES : [STORIES[0], STORIES[1], KUANG])
    var steps = []
    for (var i = 0; i < nSteps; i++) steps.push({ t: i % 2 === (U.rand() < 0.5 ? 0 : 1) ? 'sub' : 'add', k: R(2, d === 'L1' ? 9 : 25) })
    if (steps.every(function (x) { return x.t === steps[0].t })) return null
    var N = R(10, hi)
    var v = N, path = [N]
    for (var j = 0; j < steps.length; j++) { v = apply(v, steps[j]); if (!(v >= 1) || v > hi) return null; path.push(v) }
    var r = v
    var stem = st.obj + '先' + steps.map(function (x) { return x.t === 'add' ? st.add(x.k) : st.sub(x.k) }).join('，又') + '，' + st.end(r) + '。' + st.q
    var sol = [{ tag: '想一想', text: '知道最后的结果，从最后一步往前倒着算：走了的加回来，来了的减掉。' }]
    var cur = r
    for (var b = steps.length - 1; b >= 0; b--) {
      var x = steps[b], pre = back(cur, x)
      sol.push({ tag: b === steps.length - 1 ? '倒着算' : '再倒', text: (x.t === 'add' ? st.add(x.k) + '之前：' + cur + ' − ' + x.k + ' = ' + pre : st.sub(x.k) + '之前：' + cur + ' + ' + x.k + ' = ' + pre) + '。' })
      cur = pre
    }
    sol.push({ tag: '小心陷阱', text: '倒着算，加减要反过来：走了 ' + (steps.filter(function (y) { return y.t === 'sub' })[0] || { k: 0 }).k + ' ' + st.u + '，倒回去是加，不是减。' })
    sol.push({ tag: '验一验', text: '正着走一遍：' + path.join(' → ') + '，对了。' })
    sol.push({ tag: '答', text: st.ans + ' ' + N + ' ' + st.u })
    return {
      topic: 'daotui', variant: 'dao', stem: stem,
      answer: N, unit: st.u, ansLabel: '答：' + st.ans, ansSuffix: st.u + '。',
      solution: sol, key: 'dao:' + steps.map(function (x) { return x.t + x.k }).join(',') + '=' + r
    }
  }

  /* ================= ② 「一半」画方框 ================= */
  /* eat：自己花掉那一步的动词，要和东西配得上（贴纸不能「吃」） */
  var HALF = [
    { thing: '糖', u: '颗', eat: '吃', who: ['乐乐', '天天', '果果'] },
    { thing: '饼干', u: '块', eat: '吃', who: ['妹妹', '哥哥', '小明'] },
    { thing: '贴纸', u: '张', eat: '用', who: ['小红', '朵朵', '小华'] }
  ]
  function genYiban(s) {
    var d = s.difficulty || 'L1'
    var h = U.pick(HALF)
    var steps
    if (d === 'L1') steps = U.pick([[{ t: 'half' }, { t: 'half' }], [{ t: 'half' }, { t: 'sub', k: R(2, 6) }], [{ t: 'sub', k: R(1, 3) }, { t: 'half' }]])
    else if (d === 'L2') steps = U.pick([[{ t: 'sub', k: 1 }, { t: 'half' }, { t: 'sub', k: 1 }, { t: 'half' }], [{ t: 'half' }, { t: 'half' }, { t: 'sub', k: R(2, 5) }], [{ t: 'half' }, { t: 'sub', k: R(2, 9) }, { t: 'half' }]])
    else steps = U.pick([[{ t: 'halfAdd', k: 1 }, { t: 'halfAdd', k: 1 }], [{ t: 'halfAdd', k: R(1, 3) }, { t: 'half' }, { t: 'sub', k: R(1, 4) }], [{ t: 'sub', k: 1 }, { t: 'half' }, { t: 'halfAdd', k: 2 }]])
    var r = R(2, d === 'L1' ? 8 : 12)
    var cur = r, lines = []
    for (var b = steps.length - 1; b >= 0; b--) {
      var x = steps[b], pre = back(cur, x)
      if (x.t === 'half') lines.push('分走一半以后剩 ' + cur + '，剩下的是一半，分之前是两个 ' + cur + '：' + cur + ' + ' + cur + ' = ' + pre + '。')
      else if (x.t === 'halfAdd') lines.push('给出一半多 ' + x.k + ' ' + h.u + '以后剩 ' + cur + '：先把多给的 ' + x.k + ' ' + h.u + '加回来，' + cur + ' + ' + x.k + ' = ' + (cur + x.k) + '，这是一半，原来 ' + (cur + x.k) + ' + ' + (cur + x.k) + ' = ' + pre + '。')
      else lines.push(h.eat + '掉 ' + x.k + ' ' + h.u + '以后剩 ' + cur + '，' + h.eat + '之前：' + cur + ' + ' + x.k + ' = ' + pre + '。')
      cur = pre
    }
    var N = cur
    if (N > (d === 'L1' ? 40 : d === 'L2' ? 80 : 100)) return null
    var v = N, path = [N]
    for (var j = 0; j < steps.length; j++) { v = apply(v, steps[j]); if (!(v >= 1)) return null; path.push(v) }
    if (v !== r) return null
    var wi = 0
    var parts = steps.map(function (x) {
      if (x.t === 'half') return '把' + (wi ? '剩下的' : '') + '一半分给了' + h.who[Math.min(wi++, 2)]
      if (x.t === 'halfAdd') return '把' + (wi ? '剩下的' : '') + '一半多 ' + x.k + ' ' + h.u + '给了' + h.who[Math.min(wi++, 2)]
      return '自己' + h.eat + '了 ' + x.k + ' ' + h.u
    })
    var stem = '妈妈拿来一些' + h.thing + '，' + parts.join('，又') + '，最后还剩 ' + r + ' ' + h.u + '。妈妈拿来多少' + h.u + h.thing + '？'
    var sol = [{ tag: '想一想', text: '从最后剩下的往前倒推。画个方框分一半：剩下的那一半和分走的那一半一样多。' }]
    lines.forEach(function (t, i) { sol.push({ tag: i ? '再倒推' : '倒推', text: t }) })
    sol.push({ tag: '验一验', text: '正着走一遍：' + path.join(' → ') + '，对了。' })
    sol.push({ tag: '答', text: '妈妈拿来 ' + N + ' ' + h.u })
    return {
      topic: 'daotui', variant: 'yiban', stem: stem,
      answer: N, unit: h.u, ansLabel: '答：妈妈拿来', ansSuffix: h.u + '。',
      solution: sol, key: 'yiban:' + steps.map(function (x) { return x.t + (x.k || '') }).join(',') + '=' + r
    }
  }

  /* ================= ③ 列表格倒推 ================= */
  function genBiao(s) {
    var d = s.difficulty || 'L1'
    var k = d === 'L1' ? 2 : 3
    var nm = k === 2 ? ['甲笼', '乙笼'] : ['第一个笼子', '第二个笼子', '第三个笼子']
    var short = k === 2 ? ['甲', '乙'] : ['一', '二', '三']
    var nMoves = d === 'L1' ? 2 : d === 'L2' ? 2 : 3
    var moves = []
    for (var i = 0; i < nMoves; i++) {
      var a = R(0, k - 1), b = R(0, k - 1)
      if (a === b) return null
      moves.push({ from: a, to: b, n: R(1, d === 'L3' ? 8 : 5) })
    }
    var same = d !== 'L3' || U.rand() < 0.5
    var fin = []
    var e = R(6, 15)
    for (var j = 0; j < k; j++) fin.push(same ? e : R(5, 18))
    /* 倒推 */
    var rows = [fin.slice()]
    var cur = fin.slice()
    for (var m = moves.length - 1; m >= 0; m--) {
      var mv = moves[m]
      cur = cur.slice()
      cur[mv.from] += mv.n
      cur[mv.to] -= mv.n
      if (cur[mv.to] < 1) return null
      rows.unshift(cur.slice())
    }
    var orig = rows[0]
    /* 正着走一遍：给出时手里够 */
    var f = orig.slice()
    for (var q = 0; q < moves.length; q++) { if (f[moves[q].from] < moves[q].n) return null; f[moves[q].from] -= moves[q].n; f[moves[q].to] += moves[q].n }
    if (f.join() !== fin.join()) return null
    for (var z = 1; z < moves.length; z++) if (moves[z].from === moves[z - 1].to && moves[z].to === moves[z - 1].from) return null
    var ask = R(0, k - 1)
    if (orig[ask] === fin[ask]) return null
    var mvTxt = moves.map(function (x) { return '从' + nm[x.from] + '飞 ' + x.n + ' 只到' + nm[x.to] }).join('，再')
    var stem = (k === 2 ? '两' : '三') + '个笼子里有一些鸽子。先' + mvTxt + '，这时' + (same ? '每个笼子里都是 ' + e + ' 只' : fin.map(function (x, j2) { return nm[j2] + ' ' + x + ' 只' }).join('，')) + '。' + nm[ask] + '原来有几只？'
    var sol = [{ tag: '想一想', text: '列个表，最后一行写现在各有几只，从下往上一步一步倒回去：飞出去的加回来，飞进来的减掉。' }]
    sol.push({ tag: '最后', text: short.map(function (x, j3) { return x + ' ' + fin[j3] }).join('，') })
    for (var t = moves.length - 1; t >= 0; t--) {
      var mv2 = moves[t]
      sol.push({ tag: '倒回去', text: '「' + nm[mv2.from] + '飞 ' + mv2.n + ' 只到' + nm[mv2.to] + '」之前：' + short[mv2.from] + ' 加回 ' + mv2.n + '，' + short[mv2.to] + ' 减去 ' + mv2.n + ' → ' + short.map(function (x, j4) { return x + ' ' + rows[t][j4] }).join('，') })
    }
    sol.push({ tag: '验一验', text: '鸽子总数不变：' + orig.join(' + ') + ' = ' + fin.join(' + ') + ' = ' + fin.reduce(function (a2, b2) { return a2 + b2 }, 0) + '。' })
    sol.push({ tag: '答', text: nm[ask] + '原来有 ' + orig[ask] + ' 只' })
    return {
      topic: 'daotui', variant: 'biao', stem: stem,
      answer: orig[ask], unit: '只', ansLabel: '答：' + nm[ask] + '原来有', ansSuffix: '只。',
      solution: sol, key: 'biao:' + moves.map(function (x) { return x.from + '>' + x.to + ':' + x.n }).join(',') + '=' + fin.join(',') + ':' + ask
    }
  }

  var TOPIC = {
    id: 'daotui',
    no: '07',
    stage: 'L1B',
    name: '倒推法',
    lesson: {
      v2: true,
      type: 'method',
      think: { q: '乐乐把糖的一半多 1 颗给了天天，又把剩下的一半多 1 颗给了果果，最后自己还剩 1 颗。乐乐原来有几颗糖？', a: '10 颗。倒推：剩 1，加回多给的 1 是 2，这是一半，给果果之前 4；加回 1 是 5，这是一半，原来 10。验一验：10 的一半多 1 是 6，剩 4；4 的一半多 1 是 3，剩 1。' },
      title: '倒推法 · 方法讲解',
      goal: '知道最后剩几个，求原来有几个：从最后一步往前倒着算，加减反过来；遇到「一半」，剩下的一半有几个，原来就是两个它；几个笼子飞来飞去，就列表一行一行倒回去。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '车上先下去 5 人，又上来 3 人，现在有 10 人。车上原来有几人？',
            '倒着想：上来 3 人之前是 10 − 3 = 7 人；下去 5 人之前是 7 + 5 = 12 人。从最后往前推，加减反过来。'
          ]
        },
        {
          kind: 'move',
          name: '从后往前倒着算',
          tip: '知道最后的结果，就从最后一步往前倒：每一步都反过来做。',
          steps: [
            '把事情按先后排好，从最后一步看起。',
            '最后是走了（用了、下去了）几个，倒回去就加上；是来了几个，倒回去就减掉。',
            '一步一步倒到最前面，再正着走一遍验一验。'
          ],
          pitfall: '倒着算加减要反过来：下去 5 人，倒回去是 + 5，不是 − 5。',
          variants: ['dao']
        },
        {
          kind: 'move',
          name: '「一半」画方框',
          tip: '题里有「一半」：画一个方框分成两半，剩下的那一半有几个，分走的那一半也有几个。',
          steps: [
            '从最后剩下的看起：分走一半后剩 4，原来就是 4 + 4 = 8。',
            '先吃了 1 个再分一半：倒回去先变回两个它，再加上吃掉的 1 个。',
            '给出「一半多 1 个」：先把多给的 1 个加回来，再变回两个。'
          ],
          pitfall: '顺序别倒错：「先吃 1 个，再分一半」剩 4，倒回去是 4 + 4 = 8，再 8 + 1 = 9，不是 (4 + 1) + (4 + 1)。',
          variants: ['yiban']
        },
        {
          kind: 'move',
          name: '列表格倒推',
          tip: '几个笼子之间飞来飞去：列一张表，一行写一步，从最后一行往上倒回去。',
          steps: [
            '最下面一行写现在各有几只。',
            '倒回最后那一步：从谁飞出去的，给谁加回来；飞进了谁，从谁减掉。',
            '一行一行往上倒，最上面一行就是原来；总数从头到尾不变，正好用来检查。'
          ],
          pitfall: '每倒一步只动两个笼子：一个加、一个减，加的减的一样多。',
          variants: ['biao']
        },
        {
          kind: 'pick',
          rows: [
            ['一样东西来来去去，知道最后剩几个', '从后往前倒着算', ['dao']],
            ['题里有「一半」', '「一半」画方框', ['yiban']],
            ['几个笼子（几个人）之间给来给去', '列表格倒推', ['biao']]
          ]
        },
        { kind: 'chant', chant: '知道结果求原来，从后往前倒着来；走了加回来，来了减回去；剩一半就翻一倍，多给的先加回来；几个笼子列个表，一行一行往上倒。' }
      ]
    },
    variants: [
      { id: 'dao', setting: 'vDtDao', label: '从后往前倒着算', idea: '从最后一步往前倒：走了几个倒回去就加上，来了几个就减掉，一步步倒到最前面。', gen: retry(genDao) },
      { id: 'yiban', setting: 'vDtYiban', label: '「一半」倒推', idea: '剩下的是一半，原来就是两个它；先吃了再分的，倒回去先翻一倍再加；一半多几个，先加回多给的再翻一倍。', gen: retry(genYiban) },
      { id: 'biao', setting: 'vDtBiao', label: '列表格倒推', idea: '最后一行写现在的，从下往上一步步倒：飞出去的加回来，飞进来的减掉，最上面一行就是原来。', gen: retry(genBiao) }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '倒推法练习'
    }
  }

  TOPIC._test = { apply: apply, back: back }
  root.SumSum.aoshu.topics.daotui = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
