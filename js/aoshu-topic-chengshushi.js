/**
 * 知识点「乘法竖式：乘一位数」（三年级上 01，对照学而思秘籍 5 级第 4 讲例 1、4、6，练 1、2、10；拆题笔记 docs/l3/三上-01-乘法竖式：乘一位数.md）。
 * method 三招：满几十进几（jin）；中间的 0 也要乘，再加进位（zhong）；末尾的 0 先放一边，乘完补上（mo）。改错题分在各招里。
 * 三年级竖式公用的画法也在这里（tools）：grid 按格子写竖式、mulRows 乘法竖式、room 空格子、words 应用题。
 * 独立自检 tools/check-aoshu-gen.js 的 checkChengshushi。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var ID = 'chengshushi'
  function mk(v, o) { return U.makeQ(ID, v, o) }

  /* ================= 竖式公用画法 =================
   * rows 一行一项：{ s: '每格一个字，空格不写，□ 画方框', sm: '小字（进位），写在这一格右下角', br: 除号的弯从第几格起 } 或 { l: [从第几格, 到第几格] } 画横线。
   * 几个竖式排一排：gridSVG([{ rows, label }, …]) */
  var CW = 17, RH = 23
  function pad(t, w) { t = String(t); while (t.length < w) t = ' ' + t; return t }
  function panel(p, x0) {
    var y = p.label ? 21 : 3, s = '', w = 0
    p.rows.forEach(function (r) { if (r.s) w = Math.max(w, r.s.length) })
    if (p.label) s += '<text class="vl" x="' + (x0 + w * CW / 2) + '" y="14" font-size="13" text-anchor="middle">' + p.label + '</text>'
    p.rows.forEach(function (r) {
      if (r.l) { s += '<line x1="' + (x0 + r.l[0] * CW + 1) + '" y1="' + (y + 2.5) + '" x2="' + (x0 + r.l[1] * CW - 1) + '" y2="' + (y + 2.5) + '" stroke="#000" stroke-width="1.5"/>'; y += 5; return }
      r.s.split('').forEach(function (c, i) {
        if (c === ' ') return
        if (c === '□') s += '<rect class="vb" x="' + (x0 + i * CW + 1.2) + '" y="' + (y + 1.5) + '" width="' + (CW - 2.4) + '" height="' + (RH - 3) + '" fill="none" stroke="#000" stroke-width="1"/>'
        else s += '<text class="vd" x="' + (x0 + (i + 0.5) * CW) + '" y="' + (y + 18) + '" font-size="' + (c > '\u4e00' ? 16 : 19) + '" text-anchor="middle">' + c + '</text>'
      })
      ;(r.sm || '').split('').forEach(function (c, i) {
        if (c !== ' ') s += '<text class="vc" x="' + (x0 + (i + 1) * CW - 0.5) + '" y="' + (y + RH) + '" font-size="10" text-anchor="middle">' + c + '</text>'
      })
      if (r.br != null) s += '<path d="M' + (x0 + r.br * CW - 3) + ' ' + (y + RH) + 'q6 -9 3 -' + (RH + 1) + 'H' + (x0 + r.s.length * CW + 2) + '" fill="none" stroke="#000" stroke-width="1.5"/>'
      y += RH
    })
    return { s: s, w: w * CW, h: y + 2 }
  }
  function gridSVG(ps, cls, k) {
    var x = 3, h = 0, s = ''
    ps.forEach(function (p) { var r = panel(p, x); s += r.s; x += r.w + 26; h = Math.max(h, r.h) })
    return U.svgBox(x - 20, h, cls || 'fig-vs', k || 0.78, s)
  }
  function zeros(n) { var z = 0; while (n && n % 10 === 0) { n /= 10; z++ } return z }
  /* 乘法竖式：末尾的 0 甩在外面；blank 只留方框（不写得数和进位） */
  function mulRows(a, b, o) {
    o = o || {}
    var za = zeros(a), zb = zeros(b), A = a / Math.pow(10, za), B = b / Math.pow(10, zb), res = String(o.res || a * b)
    var bs = String(B).split('').reverse().map(Number), W = Math.max(res.length, String(A).length + za + zb, String(B).length + za + zb) + 1, E = W - 1 - za - zb
    function at(n, end) { return pad(n, end + 1) }
    var rowB = at(B, E) + (zb ? new Array(zb + 1).join('0') : ''), sm = '', c = 0, i, ds = String(A).split('').reverse().map(Number)
    rowB = '×' + rowB.slice(1)
    if (bs.length === 1 && !o.blank && !o.noCarry) {
      var small = new Array(W).join(' ').split('')
      for (i = 0; i < ds.length - 1; i++) { c = Math.floor((ds[i] * B + c) / 10); if (c) small[E - i - 1] = String(c) }
      for (i = 0; i < W; i++) sm += small[i] || ' '
    }
    var rows = [{ s: at(A, E) + new Array(za + 1).join('0') }, { s: rowB, sm: sm }, { l: [0, W] }]
    if (bs.length > 1) {
      var ps = o.parts || bs.map(function (d, j) { return d ? [A * d, j] : null }).filter(Boolean)
      ps.forEach(function (p) { rows.push({ s: o.blank ? at(new Array(String(p[0]).length + 1).join('□'), E - p[1]) : at(p[0], E - p[1]) }) })
      rows.push({ l: [0, W] })
    }
    rows.push({ s: pad(o.blank ? new Array(res.length + 1).join('□') : res, W) })
    return rows
  }
  function mulSVG(a, b, k) { return gridSVG([{ rows: mulRows(a, b) }], 'fig-vs', k) }
  /* 卷子上的空格子：自己列竖式 */
  function room(cols, rows) {
    var C = 26, s = '', i
    for (i = 0; i <= cols; i++) s += '<path d="M' + (i * C + 1) + ' 1V' + (rows * C + 1) + '"/>'
    for (i = 0; i <= rows; i++) s += '<path d="M1 ' + (i * C + 1) + 'H' + (cols * C + 1) + '"/>'
    return U.svgBox(cols * C + 2, rows * C + 2, 'fig-room fig-r' + rows, 1, '<g stroke="#b5b5b5" stroke-width="0.7">' + s + '</g>')
  }
  var WEI = ['个位', '十位', '百位', '千位', '万位', '十万位']
  /* 乘一位数，一位一位怎么算 */
  function mulSteps(a, b) {
    var ds = String(a).split('').reverse().map(Number), c = 0
    return ds.map(function (d, i) {
      var p = d * b, t = p + c, top = i === ds.length - 1, g = Math.floor(t / 10)
      var x = d + ' × ' + b + ' = ' + p + (c ? '，加上进来的 ' + c + ' 是 ' + t : '')
      x += top ? '，直接写 ' + t + '。' : g ? '，写 ' + t % 10 + '，向' + WEI[i + 1] + '进 ' + g + '。' : '，写 ' + t + '。'
      c = g
      return [WEI[i], x]
    })
  }
  /* 估一估：看成接近的整十、整百 */
  function guess(a, b, p) {
    var t = a >= 1000 ? 1000 : a >= 100 ? 100 : 10, r = Math.round(a / t) * t
    if (t > 10 && Math.abs(r - a) > a * 0.12) { t /= 10; r = Math.round(a / t) * t }
    return r === a ? null : ['估一估', '把 ' + a + ' 看成 ' + r + '，' + r + ' × ' + b + ' = ' + r * b + '，和 ' + p + ' 差不多 ✓']
  }
  /* 应用题：n 每份几个（范围 lo～hi），m 份数 */
  var WORDS = [
    { t: '每箱装 {n} 个橙子，{m} 箱一共装多少个？', u: '个', lo: 24, hi: 160, l: '一共装' },
    { t: '一列火车有 {m} 节车厢，每节坐 {n} 人。一共能坐多少人？', u: '人', lo: 48, hi: 128, mh: 18, l: '一共能坐' },
    { t: '学校买 {m} 套桌椅，每套 {n} 元。一共要多少元？', u: '元', lo: 90, hi: 980, l: '一共要' },
    { t: '花店每天卖出 {n} 朵花，{m} 天一共卖出多少朵？', u: '朵', lo: 30, hi: 500, l: '一共卖出' },
    { t: '一个书架放 {n} 本书，{m} 个书架一共放多少本？', u: '本', lo: 60, hi: 700, l: '一共放' },
    { t: '一本故事书有 {n} 页，{m} 本这样的书一共有多少页？', u: '页', lo: 36, hi: 480, l: '一共有' },
    { t: '一台电脑 {n} 元，买 {m} 台要多少元？', u: '元', lo: 2000, hi: 8900, l: '要' }
  ]
  function word(n, m) {
    var ws = WORDS.filter(function (w) { return n >= w.lo && n <= w.hi && m > 1 && m <= (w.mh || 60) }), w
    if (!ws.length) return null
    w = U.pick(ws)
    return { stem: w.t.replace('{n}', n).replace('{m}', m), u: w.u, l: w.l }
  }

  /* ================= 出题 ================= */
  function carries(a, b) { var c = 0, k = 0; String(a).split('').reverse().forEach(function (d, i, all) { c = Math.floor((d * b + c) / 10); if (c && i < all.length - 1) k++ }); return k }
  /* 忘了加进位：每一位只写自己乘出来的个位，最高位照实写 */
  function noCarry(a, b) {
    var ds = String(a).split('').map(Number)
    return +ds.map(function (d, i) { return i ? d * b % 10 : d * b }).join('')
  }
  function calc(v, a, b, o) {
    var p = a * b, z = zeros(a), A = a / Math.pow(10, z), d = o.d, w, x = a + ' × ' + b, more = o.more
    var body = mulSteps(A, b), sol = [], tail = guess(a, b, p)
    if (z) {
      sol.push(['第 1 步', '先不看末尾的 0，算 ' + A + ' × ' + b + ' = ' + A * b + '。'])
      sol.push(['第 2 步', a + ' 的末尾有 ' + z + ' 个 0，就在后面补 ' + z + ' 个 0，得 ' + p + '。'])
      if (A * b % 10 === 0) sol.push(['小心陷阱', A + ' × ' + b + ' 自己乘出来的 0 也要留着，再补 ' + z + ' 个。'])
    } else sol = body
    if (o.f === 'suan') return mk(v, {
      theme: 'suan', stem: '用竖式算一算：' + x + ' = ？', fig: d === 'L1' ? gridSVG([{ rows: mulRows(a, b, { blank: true }) }], 'fig-vq', 1.3) : room(6, 4),
      ans: p, fields: ['得数'], sol: tail ? sol.concat([tail]) : sol, last: x + ' = ' + p, dia: mulSVG(a, b), key: 'suan:' + a + ',' + b
    })
    if (o.f === 'yy' || o.f === 'liang') {
      w = word(a, b)
      if (!w) return null
      if (o.f === 'yy') return mk(v, {
        theme: 'yy', stem: w.stem, fig: d === 'L1' ? null : room(6, 4), ans: p, unit: w.u, label: w.l, suffix: w.u + '。',
        sol: [['列算式', a + ' × ' + b + '，就是 ' + b + ' 个 ' + a + '。']].concat(sol), dia: mulSVG(a, b), key: 'yy:' + a + ',' + b + w.u
      })
      /* 两步：再添上零头，或者付钱找回 */
      var e = R(12, 95), yuan = w.u === '元', pay = Math.ceil((p + 1) / 100) * 100
      var st = w.stem.replace(/[^，。]*？$/, ''), kind = st.replace(/[，。]$/, '')
      if (yuan) return mk(v, {
        theme: 'liang', stem: kind + '。付了 ' + pay + ' 元，应该找回多少元？', fig: room(6, 4), ans: pay - p, unit: '元', label: '应该找回', suffix: '元。',
        sol: [['先算', '一共要多少元：' + a + ' × ' + b + ' = ' + p + '（元）。']].concat([['再算', '找回：' + pay + ' − ' + p + ' = ' + (pay - p) + '（元）。']]), dia: mulSVG(a, b), key: 'liang:' + a + ',' + b
      })
      if (w.u !== '个' && w.u !== '本') return null
      return mk(v, {
        theme: 'liang', stem: w.u === '个' ? '每箱装 ' + a + ' 个橙子，装满了 ' + b + ' 箱，还剩 ' + e + ' 个。一共有多少个橙子？' : '一个书架放 ' + a + ' 本书，放满了 ' + b + ' 个书架，还剩 ' + e + ' 本。一共有多少本书？',
        fig: room(6, 4), ans: p + e, unit: w.u, label: '一共有', suffix: w.u + '。',
        sol: [['先算', '装好、放好的：' + a + ' × ' + b + ' = ' + p + '（' + w.u + '）。'], ['再算', '加上剩下的：' + p + ' + ' + e + ' = ' + (p + e) + '（' + w.u + '）。']], dia: mulSVG(a, b), key: 'liang:' + a + ',' + b + ',' + e + w.u
      })
    }
    /* 改错 */
    var bad = o.bad
    if (bad === p) return null
    return mk(v, {
      theme: 'cuo', stem: '这道竖式算错了。找出错在哪里，正确的得数是多少？', fig: gridSVG([{ rows: mulRows(a, b, { res: bad, noCarry: true }) }], 'fig-vq', 1.05),
      ans: p, fields: ['正确的得数'], sol: [['找毛病', more]].concat(sol), last: x + ' = ' + p, dia: gridSVG([{ rows: mulRows(a, b, { res: bad, noCarry: true }), label: '原来' }, { rows: mulRows(a, b), label: '改正' }]), key: 'cuo:' + a + ',' + b
    })
  }
  function nz(n) { return String(n).indexOf('0') < 0 }

  function genJin(s) {
    var d = s.difficulty, f = U.pick(d === 'L1' ? ['suan', 'suan', 'yy'] : d === 'L2' ? ['suan', 'yy', 'cuo'] : ['suan', 'cuo', 'liang', 'liang'])
    var a = d === 'L1' ? R(13, 98) : d === 'L2' ? R(113, 489) : R(134, 987), b = d === 'L1' ? R(2, 8) : R(3, 9), k
    if (!nz(a)) return null
    k = carries(a, b)
    if (d === 'L1' ? k !== 1 : d === 'L2' ? k < 1 : k < 2) return null
    return calc('jin', a, b, { f: f, d: d, bad: noCarry(a, b), more: '满几十没有向前一位进几，进位的数丢了。' })
  }
  function genZhong(s) {
    var d = s.difficulty, f = U.pick(d === 'L1' ? ['suan', 'suan', 'yy'] : d === 'L2' ? ['suan', 'yy', 'cuo'] : ['suan', 'cuo', 'liang'])
    var h = R(1, 9), u = R(1, 9), b = R(2, 9), a = d === 'L3' && f === 'suan' ? U.pick([h * 1000 + u, h * 1000 + R(1, 9) * 10 + u, h * 1000 + R(1, 9) * 100 + u]) : h * 100 + u
    if (d !== 'L1' && u * b < 10) return null
    /* 错法一：0 乘几写 0，忘了加进位；错法二：0 干脆没乘，积少一位 */
    var skip = U.rand() < 0.5, g = Math.floor(u * b / 10), bad = skip ? +(String(h * b + g) + u * b % 10) : h * b * 100 + u * b % 10
    return calc('zhong', a, b, { f: f, d: d, bad: bad, more: skip ? '十位上的 0 没有乘，得数少了一位。' : '十位上 0 × ' + b + ' = 0，还要加上个位进来的 ' + g + '，这里忘了加。' })
  }
  function genMo(s) {
    var d = s.difficulty, f = U.pick(d === 'L1' ? ['suan', 'suan', 'yy'] : d === 'L2' ? ['suan', 'yy', 'cuo'] : ['ling', 'suan', 'liang', 'cuo'])
    var A = R(12, 98), z = d === 'L1' ? 1 : f === 'suan' ? R(1, 2) : 1, b = R(2, 9)
    if (d === 'L3' && f === 'suan') { A = R(1, 9) * 100 + R(1, 9); z = 1 } /* 中间、末尾都有 0 */
    if (d === 'L3' && f === 'ling') { A = R(12, 98); z = R(1, 2) }
    if (A % 10 === 0) return null
    var a = A * Math.pow(10, z)
    if (f === 'ling') {
      var p = a * b, n = zeros(p)
      return mk('mo', {
        theme: 'ling', stem: '不列竖式想一想：' + a + ' × ' + b + ' 的得数，末尾一共有几个 0？', ans: n, unit: '个', label: '末尾一共有', suffix: '个 0。', work: '想一想',
        sol: [['第 1 步', '先不看末尾的 0，算 ' + A + ' × ' + b + ' = ' + A * b + (n > z ? '，这里自己就带了 ' + (n - z) + ' 个 0。' : '，末尾没有 0。')], ['第 2 步', '再补上 ' + a + ' 末尾的 ' + z + ' 个 0，得 ' + p + '。'], ['小心陷阱', '不能只数 ' + a + ' 末尾的 0，要乘完再数。']], key: 'ling:' + a + ',' + b
      })
    }
    return calc('mo', a, b, { f: f, d: d, bad: A * b, more: a + ' 末尾的 0 忘了补上，得数少了一位。' })
  }

  var TOPIC = {
    id: ID,
    no: '01',
    stage: 'L3A',
    name: '乘法竖式：乘一位数',
    tools: { gridSVG: gridSVG, mulRows: mulRows, mulSVG: mulSVG, mulSteps: mulSteps, room: room, word: word, zeros: zeros, guess: guess, pad: pad, WEI: WEI },
    lesson: {
      v2: true,
      type: 'method',
      title: '乘法竖式（一）· 方法讲解',
      goal: '会用竖式算两三位数乘一位数；满几十会进几；中间有 0、末尾有 0 也不算错。',
      think: { q: '用 2、3、4 三张数字卡片，摆成「两位数 × 一位数」。怎样摆，得数最大？', a: '32 × 4 = 128。大的数放在一位数上，它要和十位、个位都乘一遍。比一比：42 × 3 = 126，43 × 2 = 86，都没有 128 大。' },
      sections: [
        { kind: 'hook', paras: ['38 × 3，就是 3 个 38。分开算：3 个 30 是 90，3 个 8 是 24，合起来 114。', '写成竖式，就不用记那么多数：从个位乘起，乘出来 24，只写 4，2 个十先记在十位旁边。'], figHTML: mulSVG(38, 3, 1) },
        { kind: 'move', name: '满几十，进几', tip: '一位数要和上面每一位都乘一遍，从个位乘起。', steps: ['数位对齐：一位数写在个位下面。', '从个位乘起，满几十就向前一位进几，记一个小数字。', '下一位先乘，再加上进来的数。'], pitfall: '先乘后加。十位是 3 × 3 = 9，再加进来的 2 是 11，不能先加再乘。', figHTML: mulSVG(276, 4, 1), variants: ['jin'] },
        { kind: 'move', name: '中间的 0 也要乘', tip: '0 乘几都是 0，可是个位进来的数还在等着加。', steps: ['0 也要乘，占住这一位。', '有进位，就写进位的数；没有进位，就写 0。'], pitfall: '304 × 2，十位没有进位，要写 0 占位，得 608，不能写成 68。', figHTML: gridSVG([{ rows: mulRows(306, 7), label: '有进位' }, { rows: mulRows(304, 2), label: '没进位' }], 'fig-vs', 1), variants: ['zhong'] },
        { kind: 'move', name: '末尾的 0 先放一边', tip: '240 是 24 个十，24 个十乘 3，得 72 个十。', steps: ['一位数对着末尾 0 前面的那个数写。', '先不看末尾的 0，乘完。', '末尾有几个 0，得数后面就补几个 0。'], pitfall: '250 × 4：25 × 4 = 100，自己带了两个 0，再补一个，得 1000。', figHTML: mulSVG(240, 3, 1), variants: ['mo'] },
        { kind: 'pick', rows: [['每一位都不是 0', '满几十，进几', ['jin']], ['0 在中间，像 306', '中间的 0 也要乘', ['zhong']], ['0 在末尾，像 240', '末尾的 0 先放一边', ['mo']]] },
        { kind: 'chant', chant: '从个位乘起，满几十进几；中间有 0 也要乘，末尾的 0 最后补。' }
      ]
    },
    variants: [
      { id: 'jin', setting: 'vCssJin', label: '满几十进几', idea: '一位数和每一位都乘一遍，从个位乘起；满几十向前一位进几，下一位先乘再加进位。', lessonOk: function (q) { return q.theme === 'suan' }, gen: U.retry(genJin) },
      { id: 'zhong', setting: 'vCssZhong', label: '中间有 0', idea: '0 乘几得 0，再加上进来的数；没有进位就写 0 占住这一位。', lessonOk: function (q) { return q.theme === 'suan' }, gen: U.retry(genZhong) },
      { id: 'mo', setting: 'vCssMo', label: '末尾有 0', idea: '先不看末尾的 0，乘完以后，末尾有几个 0 就补几个 0。', lessonOk: function (q) { return q.theme === 'suan' }, gen: U.retry(genMo) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '乘法竖式（一）· ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics[ID] = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
