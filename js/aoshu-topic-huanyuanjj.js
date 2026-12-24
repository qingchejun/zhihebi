/**
 * 知识点「倒推法（进阶）」（二年级上 11，对照学而思大白本二年级第 3 讲 6、7、9、11～16；拆题笔记 docs/l2/二上-11-倒推法进阶.md）。
 * 不说「倍」，说「和你一样多」。method 四招：每次变成两个那么多，倒着想（bei）；给你和你一样多，倒回去分一半（yi）；
 * 两个人列表倒推（liang）；三个人列表倒推（san）。状态表 states 从头正着走出来，解析倒着讲。
 * 独立自检 tools/check-aoshu-gen.js 的 checkHuanyuanjj（从题面读规则，正着重走一遍）。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('huanyuanjj', v, o) }

  /* 表格：head 列名，rows = [[行名, 数…], …] */
  function table(head, rows) {
    var A = 78, B = 40, H = 20, s = ''
    ;[[''].concat(head)].concat(rows).forEach(function (r, i) {
      r.forEach(function (c, j) {
        var x = j ? A + (j - 1) * B : 1, w = j ? B : A - 1
        s += '<rect x="' + x + '" y="' + (i * H + 1) + '" width="' + w + '" height="' + H + '" fill="' + (i && j ? '#fff' : '#eee') + '" stroke="#000" stroke-width="0.9"/><text x="' + (x + w / 2) + '" y="' + (i * H + 15) + '" font-size="11" text-anchor="middle">' + c + '</text>'
      })
    })
    return U.svgBox(A + head.length * B + 1, (rows.length + 1) * H + 2, 'fig-e3', 1.2, s)
  }

  /* ---------- 每次变成两个那么多 ---------- */
  function genBei(s) {
    var d = s.difficulty, form = d === 'L1' ? U.pick(['half', 'cnt']) : d === 'L2' ? U.pick(['half', 'quar', 'cnt']) : U.pick(['quar', 'two', 'ago'])
    var c = U.pick([{ a: '细菌', b: '瓶子', w: '1 个细菌', t: '分钟', u: '个', full: '装满瓶子' }, { a: '浮萍', b: '池塘', w: '1 片浮萍', t: '天', u: '片', full: '长满池塘' }]), n = R(6, 30)
    var rule = '每过 1 ' + c.t + '，每' + c.u + c.a + '都变成 2 ' + c.u + '。'
    if (form === 'half' || form === 'quar') {
      var back = form === 'half' ? 1 : 2, part = form === 'half' ? '一半' : '一半的一半'
      return mk('bei', {
        theme: form, stem: c.w + '放进' + c.b + '，' + rule + n + ' ' + c.t + '正好' + c.full + '。' + c.full.replace(c.b, c.b + '的' + part) + '要几' + c.t + '？', ans: n - back, unit: c.t, label: '要', suffix: c.t + '。', work: '倒着想',
        sol: [
          ['想一想', '最后 1 ' + c.t + '，从一半变成了满。倒回去 1 ' + c.t + '，就只有一半。'],
          ['倒着想', '第 ' + n + ' ' + c.t + '是满的，第 ' + (n - 1) + ' ' + c.t + '是一半' + (back === 2 ? '，第 ' + (n - 2) + ' ' + c.t + '是一半的一半' : '') + '。'],
          ['小心陷阱', '不是 ' + n + ' 的一半。前面长得慢，越到后面长得越快。']
        ], key: form + ':' + c.a + n
      })
    }
    if (form === 'two') {
      var st = U.pick([2, 4]), bk = st === 2 ? 1 : 2
      return mk('bei', {
        theme: form, stem: c.w + '放进' + c.b + '，' + rule + n + ' ' + c.t + '正好' + c.full + '。要是一开始就放 ' + st + ' ' + c.u + '，几' + c.t + '正好' + c.full + '？', ans: n - bk, unit: c.t, label: '要', suffix: c.t + '。', work: '想一想',
        sol: [
          ['想一想', '从 1 ' + c.u + '开始，过 ' + bk + ' ' + c.t + '就变成 ' + st + ' ' + c.u + '。'],
          ['比一比', '一开始就放 ' + st + ' ' + c.u + '，等于省掉了最前面的 ' + bk + ' ' + c.t + '，后面都一样。'],
          ['算一算', n + ' − ' + bk + ' = ' + (n - bk) + '（' + c.t + '）。'],
          ['小心陷阱', '不能把 ' + n + ' 分成 ' + st + ' 份，省下的只有开头这一点时间。']
        ], key: 'two:' + c.a + n + ',' + st
      })
    }
    var a = R(1, 5), k = R(3, d === 'L1' ? 4 : 5), T = a * Math.pow(2, k), list = [T], x = T
    if (T > 100) return null
    if (form === 'cnt') {
      while (x > a) { x /= 2; list.push(x) }
      return mk('bei', {
        theme: form, stem: '一些' + c.a + '，' + rule + k + ' ' + c.t + '以后有 ' + T + ' ' + c.u + '。一开始有几' + c.u + '？', ans: a, unit: c.u, label: '一开始有', suffix: c.u + '。', work: '倒着分一半',
        sol: [['想一想', '往后走是变成两个那么多，往回走就是分一半。' + k + ' ' + c.t + '，要分 ' + k + ' 次。'], ['倒着算', list.join(' → ') + '。'], ['验一验', '正着走：' + list.slice().reverse().join(' → ') + ' ✓']], key: 'cnt:' + c.a + T + ',' + k
      })
    }
    var g = R(2, 3), y = T; list = [T]
    for (var i = 0; i < g; i++) { y /= 2; list.push(y) }
    return mk('bei', {
      theme: form, stem: '一些' + c.a + '，' + rule + '现在有 ' + T + ' ' + c.u + '，几' + c.t + '前是 ' + y + ' ' + c.u + '？', ans: g, unit: c.t, label: '', suffix: c.t + '前。', work: '倒着分一半', last: g + ' ' + c.t + '前是 ' + y + ' ' + c.u + '。',
      sol: [['想一想', '往回走 1 ' + c.t + '，就分一半。看分几次能到 ' + y + '。'], ['倒着算', list.join(' → ') + '，分了 ' + g + ' 次，是 ' + g + ' ' + c.t + '前。']], key: 'ago:' + c.a + T + ',' + g
    })
  }

  /* ---------- 给来给去 ----------
     move = [给的人, [收的人…]]：给每个收的人「和他一样多」。正着走一遍，存每一步的数 */
  function run(start, moves) {
    var st = [start.slice()], c = start.slice()
    for (var i = 0; i < moves.length; i++) {
      var g = moves[i][0], give = moves[i][1].reduce(function (z, t) { return z + c[t] }, 0)
      if (c[g] - give < 1) return null
      c[g] -= give
      moves[i][1].forEach(function (t) { c[t] *= 2 })
      st.push(c.slice())
    }
    return st
  }
  /* 从最后往前推一步的话 */
  function backSay(names, mv, after, before, u) {
    var got = mv[1].map(function (t) { return names[t] + '分掉一半：' + after[t] + ' 变 ' + before[t] }).join('，'), g = mv[0], plus = mv[1].map(function (t) { return before[t] })
    return got + '；还给' + names[g] + '：' + [after[g]].concat(plus).join(' + ') + ' = ' + before[g] + '。'
  }
  function names(n) { return U.shuffled(U.NAMES.filter(function (x) { return !/哥|妹/.test(x) })).slice(0, n) }
  var THING = [['颗', '弹珠'], ['张', '卡片'], ['颗', '糖'], ['张', '贴纸']]
  function passing(v, s, N, moves, hi) {
    var P = names(N), it = U.pick(THING), start = [], i
    for (i = 0; i < N; i++) start.push(R(2, hi))
    var st = run(start, moves)
    if (!st) return null
    var end = st[st.length - 1], same = end.every(function (x) { return x === end[0] })
    if (Math.max.apply(null, end) > 60 || new Set(start).size < N) return null
    var ask = R(0, N - 1)
    var txt = moves.map(function (m, j) {
      var to = m[1].map(function (t) { return P[t] }), all = m[1].length > 1
      return (moves.length > 1 ? (j ? (j === moves.length - 1 ? '最后' : '然后') : '先是') : '') + P[m[0]] + '给' + to.join('、') + (all ? '，每人都给了和他们手里一样多的' : '一些，正好和' + to[0] + '手里的一样多')
    }).join('；')
    var res = same ? '这时每人都有 ' + end[0] + ' ' + it[0] : '这时' + P.map(function (p, j) { return p + '有 ' + end[j] + ' ' + it[0] }).join('，')
    var sol = [['想一想', '收到「和自己一样多」，手里就变成两个那么多。倒回去，把手里的分掉一半，那一半还给给的人。']]
    var rows = [['最后'].concat(end)]
    for (i = moves.length - 1; i >= 0; i--) {
      sol.push([moves.length > 1 ? '倒第 ' + (moves.length - i) + ' 步' : '倒回去', backSay(P, moves[i], st[i + 1], st[i])])
      rows.push([i ? '第 ' + i + ' 次以后' : '原来'].concat(st[i]))
    }
    var tot = start.reduce(function (a, b) { return a + b }, 0)
    sol.push(['验一验', '东西没多也没少：原来一共 ' + start.join(' + ') + ' = ' + tot + '，最后一共 ' + end.join(' + ') + ' = ' + tot + ' ✓'])
    return mk(v, {
      stem: P.slice(0, -1).join('、') + '和' + P[N - 1] + '都有一些' + it[1] + '。' + txt + '。' + res + '。原来' + P[ask] + '有几' + it[0] + '？',
      ans: start[ask], unit: it[0], label: '原来' + P[ask] + '有', suffix: it[0] + it[1] + '。', work: '列表倒推', sol: sol, dia: table(P, rows), theme: same ? 'same' : 'diff',
      rows: v === 'yi' ? 0 : v === 'liang' ? 2 : 3, key: moves.map(function (m) { return m[0] + '>' + m[1].join('') }).join(' ') + ':' + end.join(',') + ':' + ask
    })
  }
  function genYi(s) { return passing('yi', s, 2, [[0, [1]]], s.difficulty === 'L1' ? 20 : s.difficulty === 'L2' ? 40 : 60) }
  function genLiang(s) { var d = s.difficulty; return passing('liang', s, 2, d === 'L3' ? [[0, [1]], [1, [0]], [0, [1]]] : [[0, [1]], [1, [0]]], d === 'L1' ? 16 : 40) }
  function genSan(s) {
    var d = s.difficulty
    if (d === 'L1') return passing('san', s, 3, [[0, [1]], [1, [2]]], 24)
    if (d === 'L2') return passing('san', s, 3, [[0, [1]], [1, [2]], [2, [0]]], 30)
    /* 每人轮流给另外两人「和他们一样多」；大多数让最后一样多（13、7、4 这一族） */
    var mv = [[0, [1, 2]], [1, [0, 2]], [2, [0, 1]]]
    return passing('san', s, 3, U.rand() < 0.6 ? mv : mv.slice(0, 2), 40)
  }

  var TOPIC = {
    id: 'huanyuanjj',
    no: '11',
    stage: 'L2A',
    name: '倒推法（进阶）',
    adv: true,
    lesson: {
      v2: true,
      type: 'method',
      title: '倒推法（进阶） · 方法讲解',
      goal: '几个人把东西给来给去，会列一张表，从最后往前一步一步倒回去。',
      think: {
        q: '三个人轮流给另外两人「和他们手里一样多」的糖，三次以后每人都是 8 颗。原来最多的那个人有几颗？',
        a: '13 颗。从 8、8、8 倒着走：4、4、16 → 2、14、8 → 13、7、4。加起来都是 24 颗。'
      },
      sections: [
        {
          kind: 'hook',
          paras: ['「倒推法」那一课，一个数一步一步走，倒回来就行。要是两个人的东西给来给去，两个数都在变，怎么办？', '你有 5 颗糖，我给你「和你一样多」的，也就是 5 颗，你就有 10 颗。倒回去呢？把 10 颗分一半，还我 5 颗！'],
          figHTML: U.rowsSVG([['你原来', 'ooooo'], ['我给你', 'xxxxx', '和你一样多'], ['你现在', 'oooooxxxxx']])
        },
        {
          kind: 'move',
          name: '每次变成两个那么多，倒着想',
          tip: '往后走，1 个变 2 个；往回走，满的变一半。',
          steps: ['找到最后是满的，或者最后有几个。', '往回走 1 步，就分一半。', '数一数走了几步。'],
          pitfall: '20 分钟长满，长满一半不是 10 分钟，是 19 分钟。',
          variants: ['bei']
        },
        {
          kind: 'move',
          name: '给你和你一样多，倒回去分一半',
          tip: '收的人手里变成两份，一份是自己的，一份是别人给的。',
          steps: ['找收的人：他现在手里的分成两半。', '一半是他原来的。', '另一半还给给的人，加上去。'],
          pitfall: '别忘了把那一半加回给的人手里。一共有几个，一直没变。',
          variants: ['yi']
        },
        {
          kind: 'move',
          name: '两个人，列表倒推',
          tip: '给了好几次，脑子里记不住，就列一张表。',
          steps: ['第一行写最后两人各有几个。', '从最后一次开始倒：收的人分一半，还给给的人。', '一行一行往下写，写到原来。'],
          pitfall: '每倒一步都看清楚：这一次是谁收、谁给？收的人才分一半。',
          figHTML: table(['甲', '乙'], [['最后', 12, 8], ['第 1 次以后', 6, 14], ['原来', 13, 7]]),
          variants: ['liang']
        },
        {
          kind: 'move',
          name: '三个人，也列表倒推',
          tip: '人多了也不怕，没动的照抄。',
          steps: ['表里多一列，第一行还是写最后。', '收的人都分一半，几个一半全还给给的人。', '没参加这一次的人，数照抄。'],
          pitfall: '一个人给两个人时，两个人的一半都要还给他，别只还一份。',
          variants: ['san']
        },
        {
          kind: 'pick',
          rows: [
            ['每过一会儿，1 个变 2 个', '每次变成两个那么多，倒着想', ['bei']],
            ['只给了一次「一样多」', '给你和你一样多，倒回去分一半', ['yi']],
            ['两个人给来给去', '两个人，列表倒推', ['liang']],
            ['三个人传来传去', '三个人，也列表倒推', ['san']]
          ]
        },
        { kind: 'chant', chant: '给来给去别发愁，列张表格倒着走；谁收谁就分一半，还给那个给的手。' }
      ]
    },
    variants: [
      { id: 'bei', setting: 'vHjjBei', label: '1 个变 2 个', idea: '往后走变成两个那么多，往回走就分一半；满的往回走一步，正好是一半。', gen: U.retry(genBei) },
      { id: 'yi', setting: 'vHjjYi', label: '给了一次', idea: '收的人手里分成两半，一半是自己原来的，另一半还给给的人。', gen: U.retry(genYi) },
      { id: 'liang', setting: 'vHjjLiang', label: '两个人给来给去', idea: '列表写下最后两人各几个，从最后一次往回倒，收的人分一半还给给的人，一直倒到原来。', gen: U.retry(genLiang) },
      { id: 'san', setting: 'vHjjSan', label: '三个人传来传去', idea: '三列的表从最后往前倒，这一次收的人都分一半，全还给给的人，没动的照抄。', gen: U.retry(U.retry(genSan)) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '倒推法（进阶）练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  TOPIC._test = { table: table, run: run }
  root.SumSum.aoshu.topics.huanyuanjj = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
