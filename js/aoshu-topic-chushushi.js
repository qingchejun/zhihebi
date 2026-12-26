/**
 * 知识点「除法竖式」（三年级上 03，除以一位数；对照学而思秘籍 5 级第 5 讲例 2、3、5、6，练 1～9、13、15、16；拆题笔记 docs/l3/三上-03-除法竖式.md）。
 * method 三招：商、乘、减、落（suan）；不够商 1 写 0（ling）；看首位，知道商是几位数（wei）。
 * 除法竖式公用画法在 tools：divRows、divSteps、blank（卷子上留的空白框）、divWord。独立自检 tools/check-aoshu-gen.js 的 checkChushushi。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util, V = root.SumSum.aoshu.topics.chengshushi.tools
  var R = U.randInt
  var ID = 'chushushi'
  function mk(v, o) { return U.makeQ(ID, v, o) }

  /* 一位一位除：[{ i 除到第几位, cur 这时的数, q 商几 }]，开头不够除的不算 */
  function walk(n, d) {
    var out = [], cur = 0
    String(n).split('').forEach(function (c, i) {
      cur = cur * 10 + +c
      if (cur >= d || out.length) { var q = Math.floor(cur / d); out.push({ i: i, cur: cur, q: q }); cur -= q * d }
    })
    return out
  }
  /* 除法竖式的行；blank = 只留方框；qs = 商照这个写（改错用） */
  function divRows(n, d, o) {
    o = o || {}
    var N = String(n), D = String(d), b = D.length, st = walk(n, d), L = b + N.length, rows
    function box(t) { return o.blank ? String(t).replace(/\d/g, '□') : String(t) }
    var q = String(Math.floor(n / d))
    rows = [{ s: V.pad(box(q), L) }, { s: D + N, br: b }]
    var first = true, prod, s0
    st.forEach(function (x) {
      if (!x.q) return
      prod = String(x.q * d)
      if (!first) rows.push({ s: V.pad(box(x.cur), b + x.i + 1) })
      rows.push({ s: V.pad(box(prod), b + x.i + 1) })
      s0 = b + x.i + 1 - Math.max(prod.length, String(x.cur).length)
      rows.push({ l: [s0, L] })
      first = false
    })
    rows.push({ s: V.pad(box(n % d), L) })
    return rows
  }
  function divSVG(n, d, k) { return V.gridSVG([{ rows: divRows(n, d) }], 'fig-vs', k || 0.7) }
  /* 一步一步怎么除 */
  function divSteps(n, d) {
    var N = String(n), st = walk(n, d), out = []
    function wei(i) { return V.WEI[N.length - 1 - i] }
    st.forEach(function (x, k) {
      var head
      if (!k) head = x.i ? '最高位不够除，看前' + ['', '', '两', '三', '四'][x.i + 1] + '位 ' + x.cur + '，' : '先看最高位的 ' + x.cur + '，'
      else head = '落下 ' + N[x.i] + '，' + (st[k - 1].cur - st[k - 1].q * d ? '和前面剩的合成 ' + x.cur + '，' : '')
      if (!x.q) { out.push([wei(x.i), head + x.cur + ' 不够除以 ' + d + '，写 0 占位。']); return }
      out.push([wei(x.i), head + '商 ' + x.q + '：' + d + ' × ' + x.q + ' = ' + d * x.q + '，' + x.cur + ' − ' + d * x.q + ' = ' + (x.cur - d * x.q) + '。'])
    })
    return out
  }
  function yan(n, d) { var q = Math.floor(n / d), r = n % d; return ['验一验', d + ' × ' + q + (r ? ' + ' + r : '') + ' = ' + n + (r ? '，余数 ' + r + ' 比 ' + d + ' 小' : '') + ' ✓'] }
  function res(n, d) { return Math.floor(n / d) + (n % d ? '……' + n % d : '') }
  /* 卷子上留给孩子列竖式的空白框，rows 对应 css 的 fig-r5～r8 */
  function blank(rows, w) {
    var h = rows * 26 + 2; w = w || 160
    return U.svgBox(w, h, 'fig-room fig-r' + rows, 1, '<rect x="1" y="1" width="' + (w - 2) + '" height="' + (h - 2) + '" rx="5" fill="none" stroke="#aaa" stroke-width="0.8" stroke-dasharray="4 3"/><text x="8" y="16" font-size="11" fill="#777">竖式</text>')
  }
  /* 应用题：正好分完 / 有剩 */
  var EVEN = [
    { t: '{n} 本练习本平均分给 {d} 个班，每班分到多少本？', u: '本', l: '每班分到', lo: 24, hi: 400, dh: 30 },
    { t: '老师用 {n} 元买了 {d} 个一样的足球，每个多少元？', u: '元', l: '每个', lo: 38, hi: 180, dh: 30 },
    { t: '{n} 棵树苗平均种成 {d} 行，每行多少棵？', u: '棵', l: '每行', lo: 12, hi: 150, dh: 40 },
    { t: '一本书有 {n} 页，小红每天看 {d} 页，多少天能看完？', u: '天', l: '看完要', lo: 11, hi: 60, dh: 40 },
    { t: '{n} 箱货物，{d} 辆车一次正好运完，平均每辆车运多少箱？', u: '箱', l: '每辆车运', lo: 15, hi: 260, dh: 30 },
    { t: '一根绳子长 {n} 厘米，剪成一样长的 {d} 段，每段多少厘米？', u: '厘米', l: '每段', lo: 12, hi: 320, dh: 12 }
  ]
  var REST = [
    { t: '有 {n} 个鸡蛋，每 {d} 个装一盒。能装满多少盒？还剩几个？', f: ['装满几盒', '还剩几个'], a: '盒', b: '个', dl: 4, dh: 36 },
    { t: '{n} 朵花，每 {d} 朵扎一束。能扎满多少束？还剩几朵？', f: ['扎满几束', '还剩几朵'], a: '束', b: '朵', dl: 3, dh: 24 },
    { t: '{n} 颗珠子，每 {d} 颗穿一串。能穿满多少串？还剩几颗？', f: ['穿满几串', '还剩几颗'], a: '串', b: '颗', dl: 5, dh: 60 },
    { t: '{n} 张彩纸平均分给 {d} 个小组。每组分到多少张？还剩几张？', f: ['每组几张', '还剩几张'], a: '张', b: '张', dl: 3, dh: 30 }
  ]
  function divWord(n, d) {
    var q = Math.floor(n / d), r = n % d, ts = r ? REST.filter(function (t) { return d >= t.dl && d <= t.dh }) : EVEN.filter(function (t) { return q >= t.lo && q <= t.hi && d <= t.dh })
    return ts.length ? U.pick(ts) : null
  }
  /* 按写法拼题：f = suan / yy / dao / cuo */
  function make(topic, v, n, d, f, o) {
    var q = Math.floor(n / d), r = n % d, x = n + ' ÷ ' + d, steps = (o.steps || divSteps)(n, d), dia = o.dia || divSVG(n, d), fig = o.fig, last = x + ' = ' + res(n, d)
    function mk2(p) { p.key = f + ':' + n + ',' + d; p.theme = f; p.dia = dia; return U.makeQ(topic, v, p) }
    if (f === 'suan') return mk2({ stem: '用竖式算一算：' + x + ' = ？', fig: fig, ans: res(n, d), fields: r ? ['商', '余数'] : ['得数'], sol: steps.concat([yan(n, d)]), last: last })
    if (f === 'yy') {
      var w = divWord(n, d)
      if (!w) return null
      var st = w.t.replace('{n}', n).replace('{d}', d)
      return r ? mk2({ stem: st, fig: fig, ans: res(n, d), fields: w.f, sol: [['列算式', x + ' = ' + q + '（' + w.a + '）……' + r + '（' + w.b + '）。']].concat(steps, [yan(n, d)]), last: w.f[0].replace('几', ' ' + q + ' ') + '，' + w.f[1].replace('几', ' ' + r + ' ') + '。' })
        : mk2({ stem: st, fig: fig, ans: q, unit: w.u, label: w.l, suffix: w.u + '。', sol: [['列算式', x + ' = ' + q + '（' + w.u + '）。']].concat(steps, [yan(n, d)]) })
    }
    /* 倒过来求被除数 */
    if (f === 'dao') return U.makeQ(topic, v, {
      theme: f, stem: '括号里填几？　（　） ÷ ' + d + ' = ' + res(n, d), fig: V.room(6, d > 9 ? 6 : 4), ans: n, label: '括号里填', suffix: '。',
      sol: [['想一想', '被除数 = 除数 × 商' + (r ? '，再加余数。' : '。')], ['列算式', d + ' × ' + q + (r ? ' + ' + r : '') + ' = ' + n + '。']], dia: V.mulSVG(q, d), key: f + ':' + n + ',' + d
    })
    return mk2({ stem: o.stem, fig: fig, ans: res(n, d), fields: r ? ['商', '余数'] : ['正确的得数'], sol: o.why.concat(steps, [yan(n, d)]), last: last })
  }

  function has0(q) { return /0/.test(String(q)) }
  function figFor(d, n, dv) { return d === 'L1' ? V.gridSVG([{ rows: divRows(n, dv, { blank: true }) }], 'fig-vq fig-r' + Math.min(8, divRows(n, dv).length - 1), 0.95) : blank(6) }

  function genSuan(s) {
    var L = s.difficulty, f = U.pick(L === 'L1' ? ['suan', 'suan', 'yy'] : L === 'L2' ? ['suan', 'yy', 'yy', 'cuo'] : ['suan', 'yy', 'dao', 'cuo']), d = R(L === 'L1' ? 2 : 3, 9)
    var n = L === 'L1' ? R(32, 98) : L === 'L2' ? R(112, 989) : f === 'suan' ? R(1112, 6989) : R(234, 989), q = Math.floor(n / d), r = n % d
    if (has0(q) || q < 12) return null
    if (L === 'L1' && n % 10 === 0) return null
    if (L === 'L3' && f === 'suan' && q > 999) return null
    var o = { fig: f === 'yy' && L === 'L1' ? blank(5) : figFor(L, n, d) }
    if (f === 'cuo') {
      if (q % 10 < 2) return null
      o.stem = '小马虎算 ' + n + ' ÷ ' + d + '，得 ' + (q - 1) + '……' + (r + d) + '。他还没有除完，正确的得数是多少？'
      o.why = [['找毛病', '余数 ' + (r + d) + ' 比除数 ' + d + ' ' + (r ? '还大' : '小才行，现在一样大') + '，还能再分 1 次，个位商小了。']]
      if (!r) o.why[0][1] = '余数 ' + d + ' 和除数一样大，还能再分 1 次，个位商小了。'
    }
    return make(ID, 'suan', n, d, f, o)
  }
  function genLing(s) {
    var L = s.difficulty, f = U.pick(L === 'L1' ? ['suan', 'suan', 'yy'] : L === 'L2' ? ['suan', 'yy', 'cuo'] : ['suan', 'yy', 'cuo', 'dao']), d = R(2, 9), q
    var mid = U.rand() < 0.5
    q = mid ? R(1, L === 'L3' ? 9 : 4) * 100 + R(1, 9) : R(1, L === 'L1' ? 9 : 49) * 10
    if (L === 'L3' && f === 'suan' && mid) q = R(1, 9) * 100 + R(1, 9)
    var r = L === 'L1' ? 0 : R(0, d - 1), n = d * q + r
    if (n > (L === 'L3' ? 8999 : 999) || q < 20) return null
    if (L !== 'L1' && q % 100 === 0) return null
    var o = { fig: f === 'yy' && L === 'L1' ? blank(5) : figFor(L, n, d) }
    if (f === 'cuo') {
      var w = String(q).replace('0', '')
      o.stem = '小马虎用竖式算 ' + n + ' ÷ ' + d + '，写的得数是 ' + w + (r ? '……' + r : '') + '。正确的得数是多少？'
      o.why = [['找毛病', '用乘法验一验：' + d + ' × ' + w + (r ? ' + ' + r : '') + ' = ' + (d * w + r) + '，离 ' + n + ' 差得远，商少写了一个 0。']]
    }
    return make(ID, 'ling', n, d, f, o)
  }
  function genWei(s) {
    var L = s.difficulty, f = U.pick(L === 'L1' ? ['wei', 'wei', 'da'] : L === 'L2' ? ['da', 'xiao', 'wei4', 'ji'] : ['ge', 'ge', 'ling0', 'ji']), d = R(3, 9), T = R(1, 9) * 10 + R(0, 9), a, big = U.rand() < 0.5
    if (f === 'wei' || f === 'wei4') {
      a = f === 'wei' ? R(112, 989) : R(1112, 9789)
      var h = +String(a)[0], len = String(a).length, k = h >= d ? len : len - 1
      return mk('wei', {
        theme: 'wei' + k, stem: '先不算出得数：' + a + ' ÷ ' + d + ' 的商是几位数？', ans: k, label: '商是', suffix: '位数。', work: '想一想',
        sol: [['看最高位', '最高位是 ' + h + '，' + (h >= d ? '够除以 ' + d + '，商从' + V.WEI[len - 1] + '写起，是 ' + len + ' 位数。' : '不够除以 ' + d + '，要看前两位 ' + String(a).slice(0, 2) + '，商从' + V.WEI[len - 2] + '写起，是 ' + (len - 1) + ' 位数。')], ['算出来看看', a + ' ÷ ' + d + ' = ' + res(a, d) + ' ✓']], key: 'wei:' + a + ',' + d
      })
    }
    if (f === 'da' || f === 'xiao' || f === 'ji') {
      var two = f === 'da' || f === 'ji' && big, ans = f === 'da' ? d - 1 : f === 'xiao' ? d : two ? d - 1 : 10 - d
      return mk('wei', {
        theme: f, stem: '□' + T + ' ÷ ' + d + ' 的商是' + (two ? '两' : '三') + '位数。□ 里' + (f === 'ji' ? '有几种填法？' : '最' + (f === 'da' ? '大' : '小') + '填几？'), ans: ans, unit: f === 'ji' ? '种' : '', label: f === 'ji' ? '有' : '最' + (f === 'da' ? '大' : '小') + '填', suffix: f === 'ji' ? '种填法。' : '。', work: '想一想',
        sol: [['看首位', '商是' + (two ? '两位数，百位就不够除，□ 要比 ' + d + ' 小' : '三位数，百位就够除，□ 要等于 ' + d + ' 或者比 ' + d + ' 大') + '。'], ['找一找', two ? (d === 3 ? '可以填 1、2。' : '可以填 1 到 ' + (d - 1) + '。') : d === 9 ? '只能填 9。' : d === 8 ? '可以填 8、9。' : '可以填 ' + d + ' 到 9。'], ['小心陷阱', two ? '最高位不能是 0。' : '填 ' + d + ' 正好够商 1，也是三位数。']], key: f + ':' + T + ',' + d + (two ? 'L' : 'S')
      })
    }
    if (f === 'ge') { /* 一个数除以一位数，商是几位数，除数能是几 */
      var h2 = R(2, 8), len2 = R(3, 5), n = h2; while (String(n).length < len2) n = n * 10 + R(0, 9)
      var more = big, c = more ? h2 : 9 - h2
      return mk('wei', {
        theme: 'ge' + (more ? 1 : 0), stem: n + ' 除以一个一位数，商是' + ['', '', '两', '三', '四', '五'][more ? len2 : len2 - 1] + '位数。这个一位数可以是几？一共有几个？', ans: c, unit: '个', label: '一共有', suffix: '个。', work: '写出来',
        sol: [['看首位', '最高位是 ' + h2 + '。商是 ' + (more ? len2 : len2 - 1) + ' 位数，' + (more ? '说明最高位就够除，除数不能比 ' + h2 + ' 大。' : '说明最高位不够除，除数要比 ' + h2 + ' 大。')], ['数一数', '可以是' + (more ? (h2 === 2 ? ' 1、2' : ' 1 到 ' + h2) : h2 === 8 ? ' 9' : h2 === 7 ? ' 8、9' : ' ' + (h2 + 1) + ' 到 9') + '，一共 ' + c + ' 个。'], ['小心陷阱', more ? '1 也是一位数，别漏了。' : '除数正好是 ' + h2 + ' 时，最高位就够商 1，不算。']], key: 'ge:' + n + (more ? 'm' : 'l')
      })
    }
    /* 商的十位是 0：首位正好除完，□ 比除数小 */
    var m = R(1, Math.floor(9 / d)), u = R(0, 9)
    return mk('wei', {
      theme: f, stem: m * d + '□' + u + ' ÷ ' + d + ' 的商，十位上是 0。□ 里最大填几？', ans: d - 1, label: '最大填', suffix: '。', work: '想一想',
      sol: [['看百位', '百位 ' + m * d + ' ÷ ' + d + ' = ' + m + '，正好除完，没有剩。'], ['看十位', '落下 □，不够商 1 才写 0，所以 □ 要比 ' + d + ' 小，最大是 ' + (d - 1) + '。'], ['验一验', (m * d * 100 + (d - 1) * 10 + u) + ' ÷ ' + d + ' = ' + res(m * d * 100 + (d - 1) * 10 + u, d) + '，十位是 0 ✓']], key: 'ling0:' + [m, u, d]
    })
  }

  var TOPIC = {
    id: ID,
    no: '03',
    stage: 'L3A',
    name: '除法竖式',
    tools: { walk: walk, divRows: divRows, divSVG: divSVG, divSteps: divSteps, blank: blank, make: make, res: res, yan: yan, divWord: divWord },
    lesson: {
      v2: true,
      type: 'method',
      title: '除法竖式 · 方法讲解',
      goal: '会用竖式算除以一位数：从最高位除起，一位一位来；不够商 1 写 0；看首位就知道商是几位数。',
      think: { q: '一个三位数除以 7，商是两位数，还有余数。这个三位数最大是多少？', a: '699。商是两位数，百位就不够除以 7，百位最大是 6，先看 699：699 ÷ 7 = 99……6，商是两位数，也有余数，正好。' },
      sections: [
        { kind: 'hook', paras: ['72 张贴纸平均分给 3 个人，每人几张？', '先分整十的：7 个十，每人 2 个十，用掉 6 个十，剩 1 个十。剩的 1 个十和 2 张合成 12 张，每人再分 4 张。每人 24 张。竖式写的就是这件事。'], figHTML: divSVG(72, 3, 1) },
        { kind: 'move', name: '商、乘、减、落', tip: '加、减、乘从个位算起，除法要从最高位除起。', steps: ['商：看最高位够不够除，不够就看前两位。除到哪一位，商就写在哪一位上面。', '乘：除数乘刚写的商。', '减：减完剩下的，要比除数小。', '落：把下一位落下来，再接着商。'], pitfall: '剩下的数如果比除数大，或者一样大，就是商小了。', figHTML: divSVG(257, 4, 0.95), variants: ['suan'] },
        { kind: 'move', name: '不够商 1，写 0', tip: '商里的每一位都要写，不够除就写 0 占住位置。', steps: ['落下一位，不够除，就在这一位上写 0。', '再落下一位，合起来接着除。', '最后一位不够除，也要在个位写 0，剩下的就是余数。'], pitfall: '612 ÷ 3 得 204，漏写 0 就成了 24。用乘法验一验，马上能发现。', figHTML: V.gridSVG([{ rows: divRows(612, 3), label: '0 在中间' }, { rows: divRows(842, 4), label: '0 在末尾' }], 'fig-vs', 0.9), variants: ['ling'] },
        { kind: 'move', name: '看首位，定位数', tip: '不用算完，先看最高位够不够除。', steps: ['最高位够除（一样大也够）：商和被除数的位数一样多。', '最高位不够除：商少一位。'], pitfall: '首位和除数一样大，也够商 1。425 ÷ 4 的商是三位数。', variants: ['wei'] },
        { kind: 'pick', rows: [['直接算得数', '商、乘、减、落', ['suan']], ['落下来不够除', '不够商 1，写 0', ['ling']], ['只问商是几位数，或者 □ 能填几', '看首位，定位数', ['wei']]] },
        { kind: 'chant', chant: '除法从高位起，商乘减再落；不够商 1 就写 0，余数要比除数小。' }
      ]
    },
    variants: [
      { id: 'suan', setting: 'vCus1Suan', label: '除以一位数', idea: '从最高位除起，商、乘、减、落一位一位来，每次剩下的都要比除数小。', lessonOk: function (q) { return q.theme === 'suan' }, gen: U.retry(genSuan) },
      { id: 'ling', setting: 'vCus1Ling', label: '商里有 0', idea: '落下一位不够除，就在商的这一位写 0，再落下一位接着除。', lessonOk: function (q) { return q.theme === 'suan' }, gen: U.retry(genLing) },
      { id: 'wei', setting: 'vCus1Wei', label: '商是几位数', idea: '最高位够除，商和被除数位数一样多；最高位不够除，商就少一位。', gen: U.retry(genWei) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '除法竖式练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics[ID] = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
