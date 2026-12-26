/**
 * 知识点「时间的计算：经过多长时间」（一年级下 18，对照学而思秘籍 2 级第 17 讲好方法 4～6；拆题笔记 docs/xes-2ji/18-时间的计算经过多长时间.md）。
 * 接着「时间的计算：再过多久」：知道开始和结束，求经过了多久。method，两招：
 *   第一招 结束 − 开始：时减时、分减分，分不够减向时借 1 当 60 分（jian：文字题；zhong：看两个钟面）。
 *     jian 的挑战档还有「等下一班车」：先列发车时刻找到下一班，再减（2026-12-23 补，练习 12，视频里没有）。
 *   第二招 分段算再加：中间有一段不算（回家吃饭、课间），一段一段求再加起来（duan）。
 * 都在一个上午或一个下午之内（不跨 12 时），下午的时刻按钟面写 1:30、3:30。
 * key 带全部时刻（分钟数），tools/check-aoshu-gen.js 的 checkJingguo 另算、量钟面针的角度。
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
  function fmt(M) { var h = Math.floor(M / 60), m = M % 60; return h + ':' + (m < 10 ? '0' : '') + m }
  function dur(d) { var h = Math.floor(d / 60), m = d % 60; return h ? h + ' 时' + (m ? ' ' + m + ' 分' : '') : m + ' 分' }
  /* 减法过程 */
  function subLine(a, b) {
    var ha = Math.floor(a / 60), ma = a % 60, hb = Math.floor(b / 60), mb = b % 60
    if (mb >= ma) return hb + ' 时 ' + mb + ' 分 − ' + ha + ' 时 ' + ma + ' 分 = ' + dur(b - a)
    return mb + ' 分不够减 ' + ma + ' 分，借 1 时当 60 分：' + (hb - 1) + ' 时 ' + (mb + 60) + ' 分 − ' + ha + ' 时 ' + ma + ' 分 = ' + dur(b - a)
  }

  /* ---------- 钟面（和「再过多久」同一种画法） ---------- */
  var RR = 52, CELL = 124
  function pt(cx, cy, len, deg) { var a = deg * Math.PI / 180; return [+(cx + len * Math.sin(a)).toFixed(2), +(cy - len * Math.cos(a)).toFixed(2)] }
  function face(cx, cy, M) {
    var p = ['<circle cx="' + cx + '" cy="' + cy + '" r="' + RR + '" fill="#fff" stroke="#000" stroke-width="2.6"/>']
    for (var i = 0; i < 60; i++) {
      var big = i % 5 === 0, a = pt(cx, cy, RR - 2, i * 6), b = pt(cx, cy, RR - (big ? 8 : 5), i * 6)
      p.push('<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" stroke="#000" stroke-width="' + (big ? 1.8 : 0.8) + '"/>')
    }
    for (var n = 1; n <= 12; n++) { var q = pt(cx, cy, RR - 18, n * 30); p.push('<text x="' + q[0] + '" y="' + (q[1] + 4.3) + '" font-size="12" text-anchor="middle">' + n + '</text>') }
    var h = Math.floor(M / 60) % 12, m = M % 60
    var mh = pt(cx, cy, RR * 0.8, m * 6), hh = pt(cx, cy, RR * 0.48, (h + m / 60) * 30)
    p.push('<line class="mh" x1="' + cx + '" y1="' + cy + '" x2="' + mh[0] + '" y2="' + mh[1] + '" stroke="#000" stroke-width="2.2" stroke-linecap="round"/>')
    p.push('<line class="hh" x1="' + cx + '" y1="' + cy + '" x2="' + hh[0] + '" y2="' + hh[1] + '" stroke="#000" stroke-width="5.5" stroke-linecap="round"/>')
    p.push('<circle cx="' + cx + '" cy="' + cy + '" r="3.4" fill="#000"/>')
    return p.join('')
  }
  function clocks(times, caps) {
    var W = times.length * CELL + (times.length - 1) * 40, H = CELL + 20
    var p = ['<svg class="fig-sj" viewBox="0 0 ' + W + ' ' + H + '" width="' + W * 1.6 + '" height="' + H * 1.6 + '">']
    times.forEach(function (M, i) {
      var x0 = i * (CELL + 40)
      p.push(face(x0 + CELL / 2, CELL / 2, M))
      p.push('<text x="' + (x0 + CELL / 2) + '" y="' + (CELL + 15) + '" font-size="14" text-anchor="middle">' + caps[i] + '</text>')
      if (i < times.length - 1) p.push('<path d="M' + (x0 + CELL + 4) + ' ' + CELL / 2 + ' h30 m-7 -4 l7 4 l-7 4" fill="none" stroke="#000" stroke-width="1.6"/>')
    })
    p.push('</svg>')
    return p.join('')
  }
  function clear(M) {
    var h = Math.floor(M / 60) % 12, m = M % 60
    var d = Math.abs((h + m / 60) * 30 - m * 6) % 360
    return Math.min(d, 360 - d) >= 15
  }
  function mk(v, stem, html, a, b, sol, key, label) {
    var o = { topic: 'jingguo', variant: v, stem: stem, answer: dur(b - a).replace(/ /g, ''), unit: '', ansLabel: '答：', ansSuffix: '', ansFields: [label || '经过了'], solution: sol, key: key }
    if (html) o.stemHTML = html
    return o
  }

  /* ================= ① 结束 − 开始（文字题） ================= */
  var STORY = [
    { s: '电影下午 {a} 开映，{b} 结束。这部电影放映了多长时间？', am: false, lab: '放映了', min: 80, max: 170 },
    { s: '爸爸每天早上 {a} 上班，中午 {b} 下班。爸爸上午工作了多长时间？', am: true, lab: '工作了' },
    { s: '考试上午 {a} 开始，{b} 交卷。考试用了多长时间？', am: true, lab: '用了', min: 30, max: 120 },
    { s: '妈妈下午 {a} 把面包放进烤箱，{b} 拿出来。面包烤了多长时间？', am: false, lab: '烤了', min: 20, max: 90 }
  ]
  /* 等下一班车：第一班 f，每 g 分一班，a 到站，下一班 b；答案 b − a。key 带 f、g、a */
  var BUS = [
    { who: '公交车', q: '公交车早上 {f} 发第一班，以后每隔 {g} 分钟发一班。{A} {a} 到车站，还要等多少分钟，下一班车才开？' },
    { who: '游船', q: '公园的游船上午 {f} 开第一班，以后每隔 {g} 分钟开一班。{A} {a} 到码头，还要等多少分钟，下一班船才开？' }
  ]
  function genDeng() {
    var tp = U.pick(BUS)
    var f = (tp.who === '公交车' ? R(6, 7) : R(8, 9)) * 60 + U.pick([0, 10, 20, 30])
    var g = U.pick([15, 20, 25, 30, 40])
    var n = R(2, 4) /* 下一班是第 n + 1 班 */
    var b = f + n * g, a = b - R(3, g - 3)
    if (b >= 12 * 60) return null
    var list = []
    for (var i = 0; i <= n; i++) list.push(fmt(f + i * g))
    var q = tp.q.replace('{f}', fmt(f)).replace('{g}', g).replace('{A}', U.pick(['妈妈', '爷爷', '小明', '小红'])).replace('{a}', fmt(a))
    var it = tp.who === '公交车' ? '车' : '船'
    var o = mk('jian', q, null, a, b, [
      { tag: '想一想', text: '先找出下一班是几时几分，再用开' + it + '的时刻减去到的时刻。' },
      { tag: '列一列', text: '每隔 ' + g + ' 分钟一班，一班一班往下写：' + list.join('，') + '。' },
      { tag: '找一找', text: fmt(a) + ' 到，' + list[n - 1] + ' 那班已经开走了，下一班是 ' + list[n] + '。' },
      { tag: '算一算', text: subLine(a, b) + '。' },
      { tag: '答', text: '还要等 ' + (b - a) + ' 分钟。' }
    ], 'deng:' + f + ':' + g + ':' + a, '还要等')
    o.answer = (b - a) + '分'
    o.theme = 'deng'
    return o
  }
  function genJian(s) {
    var d = s.difficulty || 'L1'
    if (d === 'L3' && U.rand() < 0.35) return genDeng()
    var st = U.pick(STORY)
    var a, b
    if (st.am) { a = R(7, 9) * 60 + R(0, 11) * 5; b = R(10, 11) * 60 + R(0, 11) * 5 } else { a = R(1, 3) * 60 + R(0, 11) * 5; b = a + R(4, 34) * 5 }
    if (/中午/.test(st.s)) b = R(11, 11) * 60 + U.pick([0, 15, 30, 45])
    if (st.max) b = a + R(st.min / 5, st.max / 5) * 5 /* 考试、烤面包、放电影都有个常理的长短 */
    if (b <= a || b >= 12 * 60) return null
    var borrow = (b % 60) < (a % 60)
    if (d === 'L1' && borrow) return null
    if (d !== 'L1' && !borrow) return null
    if (d === 'L3' && (b - a) % 5 === 0 && U.rand() < 0.7) { a += R(1, 4); if (a % 60 <= b % 60) return null }
    var q = st.s.replace('{a}', fmt(a)).replace('{b}', fmt(b))
    if (/中午/.test(st.s) && b < 11 * 60) return null
    var sol = [
      { tag: '想一想', text: '经过多长时间 = 结束 − 开始：时减时，分减分。' },
      { tag: '算一算', text: subLine(a, b) + '。' },
      { tag: '答', text: dur(b - a) + '。' }
    ]
    return mk('jian', q, null, a, b, sol, 'jian:' + a + ':' + b, st.lab)
  }

  /* ================= ① 看两个钟面 ================= */
  function genZhong(s) {
    var d = s.difficulty || 'L1'
    var a = R(1, 8) * 60 + (d === 'L1' ? U.pick([0, 30]) : R(0, 11) * 5)
    var b = a + (d === 'L1' ? U.pick([60, 90, 120, 150, 180]) : R(4, 40) * 5)
    if (b >= 12 * 60 || !clear(a) || !clear(b)) return null
    var borrow = (b % 60) < (a % 60)
    if (d === 'L3' && !borrow) return null
    var caps = [['出门', '到家'], ['出发', '到达'], ['放进烤箱', '拿出烤箱'], ['开始写作业', '写完']]
    var cap = U.pick(b - a > 90 ? caps.slice(0, 2) : caps) /* 烤面包、写作业不超过一个半小时 */
    var q = '下面是' + (cap[0] === '出门' ? '小熊出门和回到家' : cap[0] === '出发' ? '汽车出发和到达' : cap[0] === '放进烤箱' ? '面包放进烤箱和拿出来' : '开始写作业和写完') + '的时刻（同一个上午或下午），经过了多长时间？'
    var sol = [
      { tag: '读钟面', text: cap[0] + ' ' + fmt(a) + '，' + cap[1] + ' ' + fmt(b) + '。' },
      { tag: '算一算', text: subLine(a, b) + '。' },
      { tag: '答', text: dur(b - a) + '。' }
    ]
    return mk('zhong', q, q + '<div>' + clocks([a, b], cap) + '</div>', a, b, sol, 'zhong:' + a + ':' + b + ':clk=' + a + ',' + b)
  }

  /* ================= ② 分段算再加 ================= */
  function genDuan(s) {
    var d = s.difficulty || 'L1'
    var form = d === 'L1' ? 'ke' : U.pick(['xue', 'kao'])
    var segs, q, lab = '一共'
    if (form === 'ke') {
      /* 两节课中间休息，求上课一共多长 */
      var a0 = R(7, 9) * 60 + U.pick([0, 10, 20, 30]), L = U.pick([30, 35, 40, 45]), rest = U.pick([5, 10, 15])
      segs = [[a0, a0 + L], [a0 + L + rest, a0 + 2 * L + rest]]
      q = '第一节课 ' + fmt(segs[0][0]) + '～' + fmt(segs[0][1]) + '，第二节课 ' + fmt(segs[1][0]) + '～' + fmt(segs[1][1]) + '。两节课一共上了多长时间？'
      lab = '一共上了'
    } else if (form === 'xue') {
      /* 上午在校 + 下午在校（下午按钟面 1:30） */
      var am = [R(7, 8) * 60 + U.pick([0, 30, 45]), R(11, 11) * 60 + U.pick([30, 45])]
      var pm = [R(1, 2) * 60 + U.pick([0, 30]), R(3, 4) * 60 + U.pick([0, 15, 30])]
      segs = [am, pm]
      q = '牛牛上午 ' + fmt(am[0]) + ' 到学校，' + fmt(am[1]) + ' 回家吃午饭；下午 ' + fmt(pm[0]) + ' 到学校，' + fmt(pm[1]) + ' 放学。牛牛一天在学校多长时间？'
      lab = '在学校'
    } else {
      /* 三场考试，中间有休息，问答卷一共多少分 */
      var t = 8 * 60, out = []
      for (var i = 0; i < 3; i++) { var len = U.pick([30, 40, 50, 60]); out.push([t, t + len]); t += len + U.pick([10, 15, 20]) }
      segs = out
      q = '考试安排：' + segs.map(function (x) { return fmt(x[0]) + '～' + fmt(x[1]) }).join('，') + '（中间是休息）。在考场答卷的时间一共有多少分？'
      lab = '一共'
    }
    var parts = segs.map(function (x) { return x[1] - x[0] })
    var tot = parts.reduce(function (p, c) { return p + c }, 0)
    var sol = [
      { tag: '想一想', text: '中间有不算的时间，不能直接用最后减最前。一段一段算，再加起来。' },
      { tag: '分段', text: segs.map(function (x) { return fmt(x[1]) + ' − ' + fmt(x[0]) + ' = ' + dur(x[1] - x[0]) }).join('；') + '。' },
      { tag: '加起来', text: parts.map(dur).join(' + ') + ' = ' + dur(tot) + (tot >= 60 && form === 'kao' ? '（= ' + tot + ' 分）' : '') + '。' },
      { tag: '答', text: form === 'kao' ? tot + ' 分。' : dur(tot) + '。' }
    ]
    var o = mk('duan', q, null, 0, tot, sol, 'duan:' + form + ':' + segs.map(function (x) { return x.join('-') }).join(','), lab)
    if (form === 'kao') o.answer = tot + '分'
    return o
  }

  var TOPIC = {
    id: 'jingguo',
    no: '18',
    stage: 'L1B',
    name: '时间的计算：经过多长时间',
    lesson: {
      v2: true,
      type: 'method',
      think: { q: '一部电影放映了 2 时 15 分，下午 4:50 结束。电影是几时几分开始的？', a: '2:35。往前倒着算：4 时 50 分 − 2 时 15 分 = 2 时 35 分。验一验：2:35 再过 2 时 15 分是 4:50。' },
      title: '时间的计算：经过多长时间 · 方法讲解',
      goal: '知道开始和结束，求经过了多久：结束减开始，时减时、分减分，分不够减借 1 时当 60 分；中间有一段不算的，分段算再加。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '电影下午 2 时开场，4 时 45 分结束，放映了多长时间？',
            '4 时 45 分 − 2 时 = 2 时 45 分。经过多长时间，用减法：结束减开始。'
          ]
        },
        {
          kind: 'move',
          name: '结束减开始',
          tip: '时减时，分减分；分不够减，向时借 1，当 60 分。',
          steps: [
            '读出开始和结束的时刻（看钟面的先读钟）。',
            '分减分：够减直接减。',
            '不够减：10:00 写成 9 时 60 分，再减 8 时 45 分 = 1 时 15 分。',
            '问「还要等几分钟」：先一班一班写出发车时刻，找到下一班，再减去到站的时刻。'
          ],
          pitfall: '借来的 1 时是 60 分，不是 100 分：10:05 − 9:50 是 15 分，不是 55 分。',
          variants: ['jian', 'zhong']
        },
        {
          kind: 'move',
          name: '分段算再加',
          tip: '中间有一段不算（回家吃饭、休息），不能最后减最前；一段一段求，再加起来。',
          steps: [
            '把要算的几段分开写：上午一段、下午一段。',
            '每一段用「结束减开始」。',
            '几段加起来，满 60 分进 1 时。'
          ],
          pitfall: '下午 1:30 到 3:30 是 2 时；上午 7:30 到中午 12:00 是 4 时 30 分；中间回家那段不算。',
          variants: ['duan']
        },
        {
          kind: 'pick',
          rows: [
            ['知道开始和结束的时刻，或者等下一班车', '结束减开始', ['jian']],
            ['两个钟面', '结束减开始', ['zhong']],
            ['中间有休息、回家', '分段算再加', ['duan']]
          ]
        },
        { kind: 'chant', chant: '经过多久用减法，结束减去开始时；分不够减借一时，一时就是六十分；中间断开分段算，段段加起是总和。' }
      ]
    },
    variants: [
      { id: 'jian', setting: 'vJgJian', label: '结束减开始', idea: '时减时、分减分，分不够减向时借 1 当 60 分；等下一班车，先找到下一班的时刻再减。', gen: retry(genJian) },
      { id: 'zhong', setting: 'vJgZhong', label: '看钟面求经过', idea: '先把两个钟读成几时几分，再结束减开始。', gen: retry(genZhong) },
      { id: 'duan', setting: 'vJgDuan', label: '分段算再加', idea: '中间有不算的时间，一段一段减，再加起来。', gen: retry(genDuan) }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '经过多长时间练习'
    }
  }

  TOPIC._test = { fmt: fmt, dur: dur }
  root.SumSum.aoshu.topics.jingguo = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
