/**
 * 知识点「逻辑推理（进阶）」（一年级下 16，对照学而思大白本一年级第 7 讲 9、10、14、15 题；拆题笔记 docs/xes-2ji/16-逻辑推理进阶.md）。
 * 普通课「比较推理」「条件推理」的话都是真的；这课有人说假话、话只对一半，还有比赛中途超车。
 * method，两招：
 *   第一招 假设谁说了假话：一个一个假设「他说的是假话」，其余都当真，看能不能排得通（jia）；
 *          每人两句只对一半：先假设某一句对，另一句就错，推下去碰到矛盾就换（ban）。
 *   第二招 名次跟着超车走：从开始的顺序出发，谁超了几个人就往前挪几位（chao）；只给「一共超过了几个人」时，
 *          从最后到终点倒着想：超过 0 个人的，前面的人还在他前面（挑战档）。
 * 全部穷举：所有排法里只有一种符合条件才出。key 带全部条件，自检另写穷举。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var NAMES = ['贝贝', '晶晶', '欢欢', '迎迎', '妮妮', '吉吉', '婧婧', '洋洋', '甲', '乙']
  var CN = ['一', '二', '三', '四', '五']

  function retry(f, n) {
    return function (s) {
      for (var i = 0; i < (n || 300); i++) { var x = f(s); if (x) return x }
      return null
    }
  }
  function perms(n) {
    var out = []
    ;(function rec(a) {
      if (a.length === n) { out.push(a.slice()); return }
      for (var i = 0; i < n; i++) if (a.indexOf(i) < 0) { a.push(i); rec(a); a.pop() }
    })([])
    return out
  }

  /* 名次：rk[p] = 第几名（0 起） */
  function evalSt(st, rk, n) {
    if (st.t === 'is') return rk[st.p] === st.k
    if (st.t === 'isnt') return rk[st.p] !== st.k
    if (st.t === 'ahead') return rk[st.p] < rk[st.q]
    if (st.t === 'between') return (rk[st.q] < rk[st.p] && rk[st.p] < rk[st.r]) || (rk[st.r] < rk[st.p] && rk[st.p] < rk[st.q])
    return false
  }
  function sayRank(st, nm) {
    var me = st.p === st.who ? '我' : nm[st.p]
    if (st.t === 'is') return me + '是第' + CN[st.k] + '名'
    if (st.t === 'isnt') return me + '不是第' + CN[st.k] + '名'
    if (st.t === 'ahead') return me + '的名次比' + nm[st.q] + '靠前'
    return me + '的名次在' + nm[st.q] + '和' + nm[st.r] + '之间'
  }
  function sigSt(st) { return st.t + st.p + (st.k != null ? 'k' + st.k : '') + (st.q != null ? 'q' + st.q : '') + (st.r != null ? 'r' + st.r : '') }

  /* ================= ① 一个人说了假话 ================= */
  function genJia(s) {
    var d = s.difficulty || 'L1'
    var n = d === 'L3' ? 5 : 4
    var nm = U.shuffled(NAMES.slice(0, 8)).slice(0, n)
    var rk = U.shuffled(nm.map(function (_, i) { return i }))
    var liar = R(0, n - 1)
    var sts = []
    for (var p = 0; p < n; p++) {
      var want = p !== liar
      var cands = []
      for (var k = 0; k < n; k++) { cands.push({ t: 'is', p: p, k: k }); if (d !== 'L1') cands.push({ t: 'isnt', p: p, k: k }) }
      for (var q = 0; q < n; q++) if (q !== p) {
        cands.push({ t: 'ahead', p: p, q: q })
        if (d === 'L3') for (var r = q + 1; r < n; r++) if (r !== p) cands.push({ t: 'between', p: p, q: q, r: r })
      }
      cands = cands.filter(function (c) { return evalSt(c, rk, n) === want })
      var c = U.pick(cands); c.who = p
      sts.push(c)
    }
    /* 穷举：只有一人说假话的排法 */
    var sols = perms(n).filter(function (r2) {
      return sts.filter(function (st) { return !evalSt(st, r2, n) }).length === 1
    })
    if (sols.length !== 1) return null
    /* 至少一句「是第几名」不然太散；全都是「是第几名」又太直白 */
    var nIs = sts.filter(function (x) { return x.t === 'is' }).length
    if (nIs === 0 || nIs === n) return null
    var lines = sts.map(function (st) { return nm[st.who] + '：「' + sayRank(st, nm) + '。」' })
    var q2 = nm.join('、') + ' ' + n + ' 人参加数学考试，成绩公布后（没有并列），他们说：' + lines.join('') + '他们中只有一个人说了假话。他们分别是第几名？'
    var ans = nm.map(function (_, i) { return rk[i] + 1 }).join(' ')
    var tryTxt = nm.map(function (x, i) {
      if (i === liar) return '假设' + x + '说假话，其余都当真：正好排得通'
      return null
    }).filter(Boolean)
    var wrong = nm.filter(function (_, i) { return i !== liar }).slice(0, 1).map(function (x) { return '假设' + x + '说假话：排不通（有两个人说的对不上，或者名次重了）' })
    var sol = [
      { tag: '想一想', text: '不知道谁说假话，就一个一个假设：假设某人说假话，其他人的话都当真，看能不能排出名次。' },
      { tag: '试一试', text: wrong.concat(tryTxt).join('；') + '。' },
      { tag: '排名次', text: '说假话的是' + nm[liar] + '。' + nm.slice().sort(function (a, b) { return rk[nm.indexOf(a)] - rk[nm.indexOf(b)] }).map(function (x, i) { return '第' + CN[i] + '名' + x }).join('，') + '。' },
      { tag: '答', text: nm.map(function (x, i) { return x + '第' + CN[rk[i]] + '名' }).join('，') + '。' }
    ]
    return {
      topic: 'tuilijj', variant: 'jia', stem: q2, answer: ans, unit: '', ansLabel: '答（填名次）：', ansSuffix: '',
      ansFields: nm.slice(), solution: sol,
      key: 'jia:' + n + ':' + sts.map(sigSt).join(',') + ':' + rk.join('')
    }
  }

  /* ================= ② 每人两句只对一半 ================= */
  var BAN = [
    { items: ['大老虎', '小白兔', '胡萝卜', '小猴子'], what: '卡片', verb: '拿到的是', cue: '老师给' },
    { items: ['红帽子', '黄帽子', '蓝帽子', '白帽子'], what: '帽子', verb: '戴的是', cue: '老师给' }
  ]
  function genBan(s) {
    var d = s.difficulty || 'L1'
    var n = d === 'L3' ? 4 : 3
    var st = U.pick(BAN)
    var items = st.items.slice(0, n)
    var nm = U.shuffled(NAMES.slice(0, 8)).slice(0, n)
    var perm = U.shuffled(items.map(function (_, i) { return i }))
    /* 每人两句：一句对一句错；话可以说自己也可以说别人 */
    var sts = []
    for (var p = 0; p < n; p++) {
      var tr = U.rand() < 0.5 ? p : R(0, n - 1)
      var t1 = { p: tr, c: perm[tr] }
      var fp = R(0, n - 1), fc = R(0, n - 1)
      if (perm[fp] === fc || fp === tr) return null
      var two = U.shuffled([t1, { p: fp, c: fc }])
      sts.push(two)
    }
    var sols = perms(n).filter(function (pm) {
      return sts.every(function (two) {
        var a = pm[two[0].p] === two[0].c, b = pm[two[1].p] === two[1].c
        return a !== b
      })
    })
    if (sols.length !== 1) return null
    var claim = function (c, who) { return (c.p === who ? '我' : nm[c.p]) + st.verb + items[c.c] }
    var lines = sts.map(function (two, p) { return nm[p] + '说：「' + claim(two[0], p) + '，' + claim(two[1], p) + '。」' })
    var q = st.cue + nm.join('、') + '每人一张' + st.what + '，分别是' + items.join('、') + '。' + lines.join('') + '老师说：「你们每个人都只说对了一半！」他们' + st.verb.replace('的是', '的') + '分别是什么？'
    var p0 = 0, first = sts[0][0]
    var sol = [
      { tag: '想一想', text: '每人两句话一对一错。从' + nm[p0] + '开始假设：「' + claim(first, p0) + '」对，那他的另一句就错，接着推别人；推出矛盾就换成另一句对。' },
      { tag: '打表格', text: '把推出的「是」打 √、「不是」打 ×，每行每列只有一个 √。' },
      { tag: '验一验', text: '每人的两句话都正好一对一错。' },
      { tag: '答', text: nm.map(function (x, i) { return x + '：' + items[perm[i]] }).join('，') + '。' }
    ]
    return {
      topic: 'tuilijj', variant: 'ban', stem: q, answer: nm.map(function (_, i) { return items[perm[i]] }).join(' '), unit: '', ansLabel: '答：', ansSuffix: '',
      ansFields: nm.slice(), solution: sol,
      key: 'ban:' + BAN.indexOf(st) + ':' + n + ':' + sts.map(function (two) { return two.map(function (c) { return c.p + '' + c.c }).join('') }).join(',') + ':' + perm.join('')
    }
  }

  /* ================= ③ 名次跟着超车走 ================= */
  var RUN = ['A', 'B', 'C', 'D', 'E']
  function genChao(s) {
    var d = s.difficulty || 'L1'
    var n = d === 'L1' ? 4 : 5
    var start = U.shuffled(RUN.slice(0, n))
    if (d !== 'L3') {
      var k = d === 'L1' ? 2 : 3
      var cur = start.slice(), ev = []
      for (var i = 0; i < k; i++) {
        var who = U.pick(cur.slice(1)), pos = cur.indexOf(who), m = R(1, pos)
        cur.splice(pos, 1); cur.splice(pos - m, 0, who)
        ev.push([who, m])
      }
      if (cur.join('') === start.join('')) return null
      var q = n + ' 名选手赛跑，跑到一半时的顺序（从前往后）是 ' + start.join('、') + '。后来' + ev.map(function (e, j) { return (j ? '接着' : '') + e[0] + '超过了 ' + e[1] + ' 名选手' }).join('，') + '，最后就这样跑到了终点。请按名次从前往后写出顺序。'
      var steps = [], c2 = start.slice()
      ev.forEach(function (e) {
        var p2 = c2.indexOf(e[0]); c2.splice(p2, 1); c2.splice(p2 - e[1], 0, e[0])
        steps.push(e[0] + '往前挪 ' + e[1] + ' 位：' + c2.join('、'))
      })
      var sol = [
        { tag: '想一想', text: '超过几名选手，就在队伍里往前挪几位，其他人往后让一位。一步一步写出新顺序。' },
        { tag: '挪一挪', text: steps.join('；') + '。' },
        { tag: '答', text: cur.join('、') + '。' }
      ]
      return {
        topic: 'tuilijj', variant: 'chao', stem: q, answer: cur.join('、'), unit: '', ansLabel: '答：', ansSuffix: '',
        ansFields: [['从前往后', 'wide']], solution: sol,
        key: 'chao:seq:' + start.join('') + ':' + ev.map(function (e) { return e[0] + e[1] }).join(',')
      }
    }
    /* 挑战：只说每人一共超过几名，没有人被超过后又反超 */
    var fin = U.shuffled(start)
    if (fin.join('') === start.join('')) return null
    var cnt = start.map(function (x) {
      var p0 = start.indexOf(x)
      return start.slice(0, p0).filter(function (y) { return fin.indexOf(y) > fin.indexOf(x) }).length
    })
    var sols = perms(n).filter(function (pm) {
      var f = pm.map(function (i) { return start[i] })
      return start.every(function (x, j) { return start.slice(0, j).filter(function (y) { return f.indexOf(y) > f.indexOf(x) }).length === cnt[j] })
    })
    if (sols.length !== 1) return null
    if (cnt.filter(function (c) { return c > 0 }).length < 2) return null
    var q3 = n + ' 名选手赛跑，第一圈结束时从前往后是 ' + start.join('、') + '。第二圈：' + start.map(function (x, j) { return cnt[j] ? x + '超过了 ' + cnt[j] + ' 名选手' : x + '没有超过任何选手' }).join('；') + '。没有人被超过后又反超回来，也没有并列。按名次从前往后写出终点的顺序。'
    var sol3 = [
      { tag: '想一想', text: '从排在最前面的选手开始，一个一个往队伍里插：谁超过了几名，就排到他原来前面那几个人的前面。' },
      { tag: '插一插', text: start.map(function (x, j) {
        var sub = start.slice(0, j + 1).slice().sort(function (a, b) { return fin.indexOf(a) - fin.indexOf(b) })
        return x + '超过 ' + cnt[j] + ' 名 → ' + sub.join('、')
      }).join('；') + '。' },
      { tag: '答', text: fin.join('、') + '。' }
    ]
    return {
      topic: 'tuilijj', variant: 'chao', stem: q3, answer: fin.join('、'), unit: '', ansLabel: '答：', ansSuffix: '',
      ansFields: [['从前往后', 'wide']], solution: sol3,
      key: 'chao:cnt:' + start.join('') + ':' + cnt.join('')
    }
  }

  var TOPIC = {
    id: 'tuilijj',
    no: '16',
    stage: 'L1B',
    name: '逻辑推理（进阶）',
    lesson: {
      v2: true,
      type: 'method',
      think: { q: '甲、乙、丙、丁赛跑（没有并列）。甲说：「我是第一名。」乙说：「我是第一名。」丙说：「我比甲跑得快。」丁说：「我是第三名。」只有一个人说了假话。他们分别是第几名？', a: '甲第四名，乙第一名，丙第二名，丁第三名。甲、乙不可能都是第一，假话在他俩里，丙、丁说的是真的。如果乙说假话，甲第一，可丙比甲快，矛盾；所以甲说假话：乙第一，丁第三，丙比甲快，丙第二、甲第四。' },
      title: '逻辑推理（进阶） · 方法讲解',
      goal: '「比较推理」「条件推理」里的话都是真的。这一课有人说假话、有人只说对一半，还有比赛中途超车：一个一个假设，推得通就对；超车就照着挪位置。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '吉吉、婧婧、洋洋各拿一张卡片：大老虎、小白兔、胡萝卜。每人说两句话，老师说：「你们每个人都只说对了一半！」',
            '不知道哪一句对，那就先假设一句对，另一句一定错，接着推；推出矛盾，说明假设错了，换另一句。'
          ]
        },
        {
          kind: 'move',
          name: '假设谁说了假话',
          tip: '一个一个假设「他说的是假话」，其余人的话都当真，排一排：排得通就是答案，排不通就换下一个人。',
          steps: [
            '先挑说得最肯定的话（「我是第一名」）当突破口。',
            '假设某人说假话，把他的话反过来，再用其他人的真话排名次。',
            '名次重了、互相矛盾就换人；只有一种能排通。'
          ],
          pitfall: '每人两句只对一半时，是每个人自己的两句一对一错，不是一共只有一句错。',
          variants: ['jia', 'ban']
        },
        {
          kind: 'move',
          name: '名次跟着超车走',
          tip: '谁超过了几名选手，就往前挪几位，被超的人各往后让一位；按事情发生的顺序一步一步挪。',
          steps: [
            '写出开始时从前往后的顺序。',
            '「X 超过了 2 名选手」：X 往前挪 2 位。',
            '只说每人一共超过几名、没有反超时：从最前面的人开始，一个一个插进队伍，超过几名就插到原来前面几个人的前面。'
          ],
          pitfall: '超过的是原来就在他前面的人；「没有超过任何人」的选手，原来在他前面的人最后还在他前面。',
          variants: ['chao']
        },
        {
          kind: 'pick',
          rows: [
            ['只有一个人说了假话', '假设谁说了假话', ['jia']],
            ['每人只说对一半', '假设谁说了假话', ['ban']],
            ['比赛中途谁超过了谁', '名次跟着超车走', ['chao']]
          ]
        },
        { kind: 'chant', chant: '真话假话分不清，一个一个来假设；排得通的才是真，矛盾出现就换人；超了几个挪几位，名次跟着顺序走。' }
      ]
    },
    variants: [
      { id: 'jia', setting: 'vTlJia', label: '只有一人说假话', idea: '一个一个假设谁说假话，其余当真排名次，只有一种排得通。', gen: retry(genJia, 600) },
      { id: 'ban', setting: 'vTlBan', label: '每人只对一半', idea: '每人两句一对一错：假设一句对、另一句就错，推出矛盾就换。', gen: retry(genBan, 600) },
      { id: 'chao', setting: 'vTlChao', label: '比赛超车', idea: '超过几名就往前挪几位；只给超过几名时，按原来顺序一个一个插进队伍。', gen: retry(genChao) }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '逻辑推理（进阶）练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    }
  }

  TOPIC._test = { perms: perms, evalSt: evalSt }
  root.SumSum.aoshu.topics.tuilijj = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
