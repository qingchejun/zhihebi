/**
 * 知识点「立体图形计数（进阶）」（一年级下 21，对照学而思大白本一年级第 8 讲 2～4 题；拆题笔记 docs/xes-2ji/21-立体图形计数进阶.md）。
 * 普通课「立体图形计数」会分层数、按列数；这课三种常见的大堆：
 *   tai 台阶堆：从侧面看是 1、2、3……的台阶，往后有几片一样的，一片的块数 × 片数（连加）。
 *   jiao 墙角堆：墙角堆成小塔，每层是 1、3、6、10……（上一层再加一排）。
 *   bu 补成大正方体：一个大正方体每层几块、几层，减去已经有的，就是还差的。
 * 画法借「立体图形计数」的斜着看的正方体堆（_test.stackSVG），所以 aoshu.html 里这课排在它后面。
 * key 带每摞高度，自检另算。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var LT = function () { return root.SumSum.aoshu.topics.litishu._test }

  function retry(f, n) {
    return function (s) {
      for (var i = 0; i < (n || 300); i++) { var x = f(s); if (x) return x }
      return null
    }
  }
  function rep(n, k) { var a = []; for (var i = 0; i < k; i++) a.push(n); return a.join(' + ') }
  function sum(h) { return h.reduce(function (s, r) { return s + r.reduce(function (a, b) { return a + b }, 0) }, 0) }
  function hkey(h) { return h.map(function (r) { return r.join('') }).join('/') }

  /* ================= ① 台阶堆 ================= */
  function genTai(s) {
    var d = s.difficulty || 'L1'
    var k = d === 'L1' ? R(2, 4) : R(3, 5), dep = d === 'L1' ? R(1, 3) : d === 'L2' ? R(2, 3) : R(2, 4)
    var b = d === 'L1' ? 0 : d === 'L2' ? R(0, 1) : R(1, 2) /* 台阶下面垫着几层平台 */
    if (b + k > 5) return null
    var h = []
    for (var y = 0; y < dep; y++) { var r = []; for (var x = 0; x < k; x++) r.push(b + k - x); h.push(r) }
    var steps = []; for (var i = 1; i <= k; i++) steps.push(b + i)
    var one = steps.reduce(function (a, c) { return a + c }, 0), tot = one * dep
    var q = '下面的台阶是由多少个小正方体堆成的？（看不见的地方下面都垫着小正方体。）'
    var sol = [
      { tag: '想一想', text: '从侧面看是一级一级的台阶：' + steps.join('、') + ' 块；往后一共有 ' + dep + ' 片一样的。' },
      { tag: '一片', text: steps.join(' + ') + ' = ' + one + ' 块。' },
      { tag: '几片', text: dep > 1 ? rep(one, dep) + ' = ' + tot + '（每片 ' + one + ' 块，' + dep + ' 片）。' : '只有 1 片，就是 ' + tot + ' 块。' },
      { tag: '答', text: tot + ' 个。' }
    ]
    return mk('tai', q, LT().stackSVG(h), tot, sol, 'tai:' + hkey(h))
  }

  /* ================= ② 墙角堆 ================= */
  function genJiao(s) {
    var d = s.difficulty || 'L1'
    var n = d === 'L1' ? R(2, 4) : d === 'L2' ? R(3, 4) : R(3, 5)
    var sq = d !== 'L1' && U.rand() < 0.5 /* 方塔：每层是 1、4、9、16（几行几列的正方形） */
    var h = []
    if (sq) for (var y0 = 0; y0 < n; y0++) { var r0 = []; for (var x0 = 0; x0 < n; x0++) r0.push(n - Math.max(x0, y0)); h.push(r0) }
    else for (var y = 0; y < n; y++) { var r = []; for (var x = 0; x < n - y; x++) r.push(n - x - y); h.push(r) }
    var lay = []; for (var z = 1; z <= n; z++) lay.push(sq ? z * z : z * (z + 1) / 2) /* 从上往下 */
    var lw = sq ? '方塔从上往下每层是 1、4、9、16……（第几层就是几行几列）' : '墙角的塔从上往下每层是 1、3、6、10、15……（下一层比上一层多一排，这一排的块数就是第几层）'
    var tot = lay.reduce(function (a, b) { return a + b }, 0)
    var q, ans = tot, sol
    if (d !== 'L3' && U.rand() < 0.4) {
      var kk = R(2, n)
      q = '在墙角用小正方体堆了一个 ' + n + ' 层的' + (sq ? '方' : '小') + '塔（如图）。从上往下数，第 ' + kk + ' 层有多少块？'
      sol = [
        { tag: '想一想', text: lw + '。' },
        { tag: '分层', text: lay.slice(0, kk).map(function (c, i) { return '第 ' + (i + 1) + ' 层 ' + c + ' 块' }).join('，') + '。' },
        { tag: '答', text: lay[kk - 1] + ' 块。' }
      ]
      return mk('jiao', q, LT().stackSVG(h), lay[kk - 1], sol, 'jiao:' + (sq ? 'sq' : 'tri') + ':' + hkey(h) + ':c' + kk, '块。')
    }
    if ((d === 'L3' && U.rand() < 0.5) || (d === 'L1' && U.rand() < 0.4)) {
      var m = d === 'L1' ? 1 : R(1, 2)
      var left = lay.slice(m).reduce(function (a, b) { return a + b }, 0)
      q = '在墙角用小正方体堆了一个 ' + n + ' 层的' + (sq ? '方' : '小') + '塔（如图）。拿走最上面的 ' + m + ' 层，还剩多少块？'
      ans = left
      sol = [
        { tag: '想一想', text: lw + '。' },
        { tag: '分层', text: lay.map(function (c, i) { return '第 ' + (i + 1) + ' 层 ' + c + ' 块' }).join('，') + '。' },
        { tag: '拿走', text: m + 1 === n ? '只剩第 ' + n + ' 层，就是 ' + left + ' 块。' : '剩下第 ' + (m + 1) + ' 层到第 ' + n + ' 层：' + lay.slice(m).join(' + ') + ' = ' + left + '。' },
        { tag: '答', text: left + ' 块。' }
      ]
      return mk('jiao', q, LT().stackSVG(h), ans, sol, 'jiao:' + (sq ? 'sq' : 'tri') + ':' + hkey(h) + ':' + m, '块。')
    }
    q = '在墙角用小正方体堆成一个' + (sq ? '方' : '小') + '塔（如图，看不见的地方下面都垫着）。一共用了多少块？'
    sol = [
      { tag: '想一想', text: '分层数：' + lw + '。' },
      { tag: '分层', text: lay.map(function (c, i) { return '第 ' + (i + 1) + ' 层 ' + c + ' 块' }).join('，') + '。' },
      { tag: '加起来', text: lay.join(' + ') + ' = ' + tot + '。' },
      { tag: '答', text: tot + ' 块。' }
    ]
    return mk('jiao', q, LT().stackSVG(h), ans, sol, 'jiao:' + (sq ? 'sq' : 'tri') + ':' + hkey(h) + ':0', '块。')
  }

  /* ================= ③ 补成大正方体 ================= */
  function genBu(s) {
    var d = s.difficulty || 'L1'
    var n = d === 'L3' ? R(3, 4) : 3
    var h = LT().randStack(n, n, n)
    h[0][0] = n
    /* 要看得出是 n×n×n：最后一排、最右一列至少有 1 块；不能已经满了 */
    if (!h[n - 1].some(function (v) { return v }) && d !== 'L1') return null
    var have = sum(h), big = n * n * n
    if (have === big || big - have < 3) return null
    if (d === 'L1' && have > 12) return null
    if (d === 'L2' && (have < 10 || have > 18)) return null
    var q = '乐乐想用小正方体搭一个大正方体：每层 ' + n + ' 行 ' + n + ' 列，一共 ' + n + ' 层。已经搭了一部分（如图，看不见的地方下面都垫着）。还差多少块？'
    var per = n * n
    var sol = [
      { tag: '想一想', text: '还差的 = 大正方体一共的 − 已经有的。' },
      { tag: '大正方体', text: '每层 ' + rep(n, n) + ' = ' + per + ' 块，' + n + ' 层：' + rep(per, n) + ' = ' + big + ' 块。' },
      { tag: '已经有', text: '一摞一摞数：' + h.map(function (r) { return r.join('、') }).join('；') + '，一共 ' + have + ' 块。' },
      { tag: '算一算', text: big + ' − ' + have + ' = ' + (big - have) + '。' },
      { tag: '答', text: (big - have) + ' 块。' }
    ]
    return mk('bu', q, LT().stackSVG(h), big - have, sol, 'bu:' + n + ':' + hkey(h), '块。')
  }

  function mk(v, q, svg, ans, sol, key, suf) {
    return { topic: 'litishujj', variant: v, stem: q, stemHTML: q + '<div>' + svg + '</div>', answer: ans, unit: '个', ansLabel: '答：', ansSuffix: suf || '个。', solution: sol, key: key }
  }

  var fig = function (h) { return root.SumSum.aoshu.topics.litishu ? LT().stackSVG(h) : '' }

  var TOPIC = {
    id: 'litishujj',
    no: '21',
    stage: 'L1B',
    name: '立体图形计数（进阶）',
    lesson: {
      v2: true,
      type: 'method',
      think: { q: '用小正方体在墙角堆一个 5 层的小塔（最上面 1 块，往下每层多一排）。要把它补成一个 5 行 5 列 5 层的大正方体，还差多少块？', a: '90 块。塔：1 + 3 + 6 + 10 + 15 = 35 块；大正方体每层 25 块，5 层 125 块；125 − 35 = 90。' },
      title: '立体图形计数（进阶） · 方法讲解',
      goal: '「立体图形计数」会分层数、按列数。这课三种大堆：台阶堆先算一片再乘片数，墙角的塔每层是 1、3、6、10，补成大正方体用「一共 − 已有」。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '一堆台阶，一块一块数很容易乱。从侧面看，它是 1、2、3 的台阶，往后有好几片一模一样的。',
            '先数一片：1 + 2 + 3 = 6；有 3 片就是 6 + 6 + 6 = 18。'
          ],
          figHTML: fig([[3, 2, 1], [3, 2, 1], [3, 2, 1]])
        },
        {
          kind: 'move',
          name: '台阶堆：一片乘片数',
          tip: '从侧面看是一级一级的台阶，往后每一片都一样：先数一片，再几片连加。',
          steps: ['从侧面数一片：1 + 2 + 3 + ……', '往后数有几片。', '一片的块数连加几次。'],
          pitfall: '片数看最上面那一级有几块长：上面一排 3 块，就是 3 片。',
          variants: ['tai']
        },
        {
          kind: 'move',
          name: '墙角的塔：1、3、6、10',
          tip: '墙角的小塔从上往下每层是 1、3、6、10、15……，下一层比上一层多一排，这一排的块数就是第几层。',
          steps: ['最上面第 1 层 1 块。', '第 2 层 1 + 2 = 3，第 3 层 3 + 3 = 6，第 4 层 6 + 4 = 10。', '几层加起来。'],
          pitfall: '墙角挡住了后面，下面的层看起来少，其实一块不少。',
          figHTML: fig([[3, 2, 1], [2, 1], [1]]),
          variants: ['jiao']
        },
        {
          kind: 'move',
          name: '补成大正方体：一共减已有',
          tip: '先算大正方体一共几块（每层几块、几层），再减去已经搭好的。',
          steps: ['大正方体：每层 3 + 3 + 3 = 9 块，3 层 9 + 9 + 9 = 27 块。', '已经搭好的：一摞一摞数出来。', '一共 − 已有 = 还差。'],
          pitfall: '已经有的也要把看不见、垫在下面的算进去。',
          variants: ['bu']
        },
        {
          kind: 'pick',
          rows: [
            ['一级一级的台阶', '台阶堆：一片乘片数', ['tai']],
            ['墙角堆的小塔', '墙角的塔：1、3、6、10', ['jiao']],
            ['还差几块补成大正方体', '补成大正方体：一共减已有', ['bu']]
          ]
        },
        { kind: 'chant', chant: '台阶先数一片来，片数连加就出来；墙角小塔一三六十，补成大块一共减已有。' }
      ]
    },
    variants: [
      { id: 'tai', setting: 'vLjTai', label: '台阶堆', idea: '从侧面数一片（1 + 2 + 3 + ……），再几片连加。', gen: retry(genTai) },
      { id: 'jiao', setting: 'vLjJiao', label: '墙角的塔', idea: '从上往下每层 1、3、6、10、15，加起来。', gen: retry(genJiao) },
      { id: 'bu', setting: 'vLjBu', label: '补成大正方体', idea: '大正方体每层几块、几层，先算一共几块，再减去已经搭好的（看不见、垫在下面的也算）。', gen: retry(genBu) }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '立体图形计数（进阶）练习'
    }
  }

  root.SumSum.aoshu.topics.litishujj = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
