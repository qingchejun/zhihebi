/**
 * 知识点「时间的计算：再过多久」（一年级下 17，对照学而思秘籍 2 级第 17 讲好方法 1～3；拆题笔记 docs/xes-2ji/17-时间的计算再过多久.md）。
 * 一上「认识钟表」会看几时几分；这课往后算：再过几分钟是几时几分。method，两招：
 *   第一招 时加时、分加分，满 60 分进 1 时（jia：发车、上课、手表快慢）。
 *   第二招 钟面找规律：相邻两个钟差多少时间，照着往下加（gui）。
 * 时刻一律用电子计时法写（8:05），一天之内、不跨中午 12 时。
 * key 带全部参数和钟面时刻（clk=…），tools/check-aoshu-gen.js 的 checkShijian 另算答案、量钟面针的角度。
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
  /* 分钟数 ↔ 时刻（一天里的第几分钟，只在 1:00～11:59 之间） */
  function fmt(M) { var h = Math.floor(M / 60), m = M % 60; return h + ':' + (m < 10 ? '0' : '') + m }
  function word(M) { var h = Math.floor(M / 60), m = M % 60; return h + ' 时' + (m ? ' ' + m + ' 分' : '') }
  function dur(d) { var h = Math.floor(d / 60), m = d % 60; return h ? h + ' 时' + (m ? ' ' + m + ' 分' : '') : m + ' 分' }
  function inDay(M) { return M >= 60 && M < 12 * 60 }

  /* ---------- 钟面（画法和「认识钟表」两课一样） ---------- */
  var RR = 52, CELL = 124
  function pt(cx, cy, len, deg) { var a = deg * Math.PI / 180; return [+(cx + len * Math.sin(a)).toFixed(2), +(cy - len * Math.cos(a)).toFixed(2)] }
  function face(cx, cy, M) {
    var p = ['<circle cx="' + cx + '" cy="' + cy + '" r="' + RR + '" fill="#fff" stroke="#000" stroke-width="2.6"/>']
    for (var i = 0; i < 60; i++) {
      var big = i % 5 === 0, a = pt(cx, cy, RR - 2, i * 6), b = pt(cx, cy, RR - (big ? 8 : 5), i * 6)
      p.push('<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" stroke="#000" stroke-width="' + (big ? 1.8 : 0.8) + '"/>')
    }
    for (var n = 1; n <= 12; n++) { var q = pt(cx, cy, RR - 18, n * 30); p.push('<text x="' + q[0] + '" y="' + (q[1] + 4.3) + '" font-size="12" text-anchor="middle">' + n + '</text>') }
    if (M != null) {
      var h = Math.floor(M / 60) % 12, m = M % 60
      var mh = pt(cx, cy, RR * 0.8, m * 6), hh = pt(cx, cy, RR * 0.48, (h + m / 60) * 30)
      p.push('<line class="mh" x1="' + cx + '" y1="' + cy + '" x2="' + mh[0] + '" y2="' + mh[1] + '" stroke="#000" stroke-width="2.2" stroke-linecap="round"/>')
      p.push('<line class="hh" x1="' + cx + '" y1="' + cy + '" x2="' + hh[0] + '" y2="' + hh[1] + '" stroke="#000" stroke-width="5.5" stroke-linecap="round"/>')
    }
    p.push('<circle cx="' + cx + '" cy="' + cy + '" r="3.4" fill="#000"/>')
    return p.join('')
  }
  /* times 里 null 画空钟；caps 钟下面的字 */
  function clocks(times, caps, style) {
    var bottom = caps ? 20 : 0, W = times.length * CELL, H = CELL + bottom
    var p = ['<svg ' + (style ? 'style="' + style + '"' : 'class="fig-sj"') + ' viewBox="0 0 ' + W + ' ' + H + '" width="' + W * 1.6 + '" height="' + H * 1.6 + '">']
    times.forEach(function (M, i) {
      p.push(face(i * CELL + CELL / 2, CELL / 2, M))
      if (caps) p.push('<text x="' + (i * CELL + CELL / 2) + '" y="' + (CELL + 15) + '" font-size="14" text-anchor="middle">' + caps[i] + '</text>')
    })
    p.push('</svg>')
    return p.join('')
  }
  function clear(M) {
    var h = Math.floor(M / 60) % 12, m = M % 60
    var d = Math.abs((h + m / 60) * 30 - m * 6) % 360
    return Math.min(d, 360 - d) >= 15
  }
  /* 加法过程：满 60 进 1 */
  function addLine(M, d) {
    var h = Math.floor(M / 60), m = M % 60, dh = Math.floor(d / 60), dm = d % 60
    var s = (dh ? h + ' 时 + ' + dh + ' 时 = ' + (h + dh) + ' 时，' : '') + m + ' 分 + ' + dm + ' 分 = ' + (m + dm) + ' 分'
    if (m + dm >= 60) s += '，满 60 分进 1 时：' + (m + dm) + ' 分 = 1 时 ' + (m + dm - 60) + ' 分'
    return s + '，是 ' + fmt(M + d) + '。'
  }

  /* ================= ① 时加时、分加分 ================= */
  function genJia(s) {
    var d = s.difficulty || 'L1'
    var form = d === 'L1' ? U.pick(['ke', 'che']) : d === 'L2' ? U.pick(['ke', 'che', 'che']) : U.pick(['jie', 'chefan', 'biao'])
    var q, ans, sol, key
    if (form === 'ke') {
      var st = R(7, 10) * 60 + R(0, 11) * 5, len = d === 'L1' ? U.pick([30, 35, 40]) : U.pick([40, 45, 50, 70, 80, 95])
      if (d === 'L1' && (st % 60) + len >= 60 && U.rand() < 0.3) return null
      if (d !== 'L1' && (st % 60) + (len % 60) < 60) return null
      ans = st + len
      q = (len >= 60 ? '一场活动' : '一节课') + '要 ' + dur(len) + '，从 ' + fmt(st) + ' 开始，结束是几时几分？'
      sol = [{ tag: '想一想', text: '再过多久，用加法：时加时，分加分，满 60 分进 1 时。' }, { tag: '算一算', text: fmt(st) + ' 再过 ' + dur(len) + '：' + addLine(st, len) }]
      key = 'jia:ke:' + st + ':' + len
    } else if (form === 'che') {
      var f0 = R(6, 10) * 60 + R(0, 11) * 5, gap = U.pick(d === 'L1' ? [5, 6, 10, 15] : [12, 15, 20, 25]), k = d === 'L1' ? 3 : R(3, 4)
      if ((f0 % 60) + gap * (k - 1) < 60 && d !== 'L1') return null
      ans = f0 + gap * (k - 1)
      var seq = []; for (var i = 0; i < k; i++) seq.push(fmt(f0 + gap * i))
      q = '去郊区的长途车每隔 ' + gap + ' 分钟发一辆，第一辆 ' + fmt(f0) + ' 发车。第' + ['', '一', '二', '三', '四'][k] + '辆几时几分发车？'
      sol = [{ tag: '想一想', text: '后一辆比前一辆晚 ' + gap + ' 分，一辆一辆往后加。' }, { tag: '算一算', text: seq.join(' → ') + '（每次加 ' + gap + ' 分，满 60 分进 1 时）。' }]
      key = 'jia:che:' + f0 + ':' + gap + ':' + k
    } else if (form === 'chefan') {
      /* 知道第二辆，求第一辆和第三辆：问第三辆 */
      var s2 = R(8, 10) * 60 + U.pick([0, 5, 50, 55]), g2 = U.pick([15, 20, 25])
      ans = s2 + g2
      q = '长途车每隔 ' + g2 + ' 分钟发一辆，第二辆 ' + fmt(s2) + ' 发车。第一辆是几时几分发车？第三辆呢？（先写第一辆再写第三辆）'
      var first = s2 - g2
      ans = fmt(first) + ' ' + fmt(s2 + g2)
      sol = [{ tag: '想一想', text: '第一辆比第二辆早 ' + g2 + ' 分（往前减），第三辆比第二辆晚 ' + g2 + ' 分（往后加）。' },
        { tag: '第一辆', text: fmt(s2) + ' 往前 ' + g2 + ' 分是 ' + fmt(first) + '（分不够减，借 1 时当 60 分）。' },
        { tag: '第三辆', text: addLine(s2, g2) }]
      sol.push({ tag: '答', text: '第一辆 ' + fmt(first) + '，第三辆 ' + fmt(s2 + g2) + '。' })
      return mk('jia', q, null, ans, ['第一辆', '第三辆'], sol, 'jia:chefan:' + s2 + ':' + g2)
    } else if (form === 'jie') {
      var s0 = 8 * 60 + U.pick([0, 10, 20, 30]), L = U.pick([35, 40]), rest = U.pick([10, 15]), n = R(3, 4)
      ans = s0 + n * L + (n - 1) * rest
      var steps = [], cur = s0
      for (var j = 1; j <= n; j++) { steps.push('第' + ['', '一', '二', '三', '四'][j] + '节 ' + fmt(cur) + '～' + fmt(cur + L)); cur += L + rest }
      q = '上午 ' + fmt(s0) + ' 上第一节课，每节课 ' + L + ' 分，课间休息 ' + rest + ' 分。上午上 ' + n + ' 节课，第' + ['', '一', '二', '三', '四'][n] + '节下课就放学。几时几分放学？'
      sol = [{ tag: '想一想', text: '一节课加 ' + L + ' 分，下课再加 ' + rest + ' 分是下一节上课，列个表一节一节往后推。' }, { tag: '列表推', text: steps.join('；') + '。' }]
      key = 'jia:jie:' + s0 + ':' + L + ':' + rest + ':' + n
    } else {
      /* 手表快慢：标准 X，A 的表比标准慢 a，B 的表比 A 的快 b，B 的表显示几时几分 */
      var X = R(7, 10) * 60 + R(0, 11) * 5, a = R(2, 9), b = R(2, 12)
      if (a === b) return null
      ans = X - a + b
      q = '标准时间是 ' + fmt(X) + '。爸爸的手表比标准时间慢 ' + a + ' 分，田田的手表比爸爸的手表快 ' + b + ' 分。这时田田的手表显示几时几分？'
      sol = [{ tag: '想一想', text: '先算爸爸的表：慢 ' + a + ' 分就是往前 ' + a + ' 分；再算田田的表：比爸爸快 ' + b + ' 分就是往后加 ' + b + ' 分。' },
        { tag: '算一算', text: '爸爸的表 ' + fmt(X - a) + '，田田的表 ' + fmt(X - a) + ' + ' + b + ' 分 = ' + fmt(ans) + '。' }]
      key = 'jia:biao:' + X + ':' + a + ':' + b
    }
    if (!inDay(ans)) return null
    sol.push({ tag: '答', text: fmt(ans) + '。' })
    return mk('jia', q, null, fmt(ans), ['时刻'], sol, key)
  }

  /* ================= ② 钟面找规律 ================= */
  function genGui(s) {
    var d = s.difficulty || 'L1'
    var gap = d === 'L1' ? U.pick([30, 60]) : d === 'L2' ? U.pick([15, 45, 90]) : U.pick([75, 90, 105, 135])
    var st = R(1, 6) * 60 + (d === 'L1' ? U.pick([0, 30]) : R(0, 3) * 15)
    var ts = [st, st + gap, st + 2 * gap, st + 3 * gap]
    if (!inDay(ts[3]) || !ts.every(clear)) return null
    var q = '找规律：前三个钟按规律走，第四个钟应该是几时几分？'
    var sol = [
      { tag: '想一想', text: '先把前三个钟读出来：' + ts.slice(0, 3).map(fmt).join('、') + '。' },
      { tag: '找规律', text: '每一个都比前一个多 ' + dur(gap) + '。' },
      { tag: '算一算', text: addLine(ts[2], gap) },
      { tag: '答', text: fmt(ts[3]) + '。' }
    ]
    var html = q + '<div>' + clocks([ts[0], ts[1], ts[2], null]) + '</div>'
    var o = mk('gui', q, html, fmt(ts[3]), ['第四个钟'], sol, 'gui:' + st + ':' + gap + ':clk=' + ts.slice(0, 3).join(','))
    o.diagramHTML = '<div class="sol-diagram">' + clocks([ts[3]], null, 'height:20mm;width:auto') + '</div>'
    return o
  }

  function mk(v, stem, html, ans, fields, sol, key) {
    var o = { topic: 'shijian', variant: v, stem: stem, answer: ans, unit: '', ansLabel: '答：', ansSuffix: '', ansFields: fields, solution: sol, key: key }
    if (html) o.stemHTML = html
    return o
  }

  var TOPIC = {
    id: 'shijian',
    no: '17',
    stage: 'L1B',
    name: '时间的计算：再过多久',
    lesson: {
      v2: true,
      type: 'method',
      think: { q: '田田的新手表比爸爸的手表快 5 分，可是爸爸的手表比标准时间慢 5 分。田田的手表准不准？', a: '准。爸爸的表比标准时间往前 5 分，田田的表又比爸爸的往后 5 分，正好回到标准时间。' },
      title: '时间的计算：再过多久 · 方法讲解',
      goal: '会看几时几分以后，往后算：再过几分钟是几时几分。时加时、分加分，满 60 分进 1 时；一排钟按规律走，就先找出每次多多少。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '长途车每隔 6 分钟发一辆，第一辆 8:00 发车，第二辆、第三辆几点发车？',
            '8:00 再过 6 分是 8:06，再过 6 分是 8:12。再过多久，就是往后加。'
          ]
        },
        {
          kind: 'move',
          name: '时加时、分加分，满 60 进 1',
          tip: '再过几时几分：时和时相加，分和分相加；分加起来满 60，就进 1 时。',
          steps: [
            '写成电子计时法：8 时 50 分写 8:50。',
            '分加分：50 分 + 15 分 = 65 分，满 60 分进 1 时，剩 5 分。',
            '时加时（加上进的 1）：8 + 1 = 9，是 9:05。'
          ],
          pitfall: '65 分不能写成 8:65：60 分就是 1 时，要进到时上。',
          variants: ['jia']
        },
        {
          kind: 'move',
          name: '钟面找规律',
          tip: '先把每个钟读成电子计时法，算出相邻两个钟差多少，照着往下加。',
          steps: [
            '一个一个读：2:30、4:00、5:30。',
            '比一比：每次多 1 时 30 分。',
            '最后一个再加 1 时 30 分：5:30 → 7:00，在钟面上画出来。'
          ],
          pitfall: '时针快到下一个数时还是这一时：时针在 4 和 5 中间偏 5、分针指 9，是 4:45，不是 5:45。',
          variants: ['gui']
        },
        {
          kind: 'pick',
          rows: [
            ['从几时几分开始，过了多久', '时加时、分加分，满 60 进 1', ['jia']],
            ['一排钟，问下一个', '钟面找规律', ['gui']]
          ]
        },
        { kind: 'chant', chant: '再过多久用加法，时加时来分加分；分满六十进一时，一排钟面找规律。' }
      ]
    },
    variants: [
      { id: 'jia', setting: 'vSjJia', label: '再过几分是几时几分', idea: '时加时、分加分，满 60 分进 1 时；发车、上课一个一个往后推。', gen: retry(genJia) },
      { id: 'gui', setting: 'vSjGui', label: '钟面找规律', idea: '读出前几个钟，算出每次多多少，再往后加。', gen: retry(genGui) }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '再过多久练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    }
  }

  TOPIC._test = { fmt: fmt, clocks: clocks }
  root.SumSum.aoshu.topics.shijian = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
