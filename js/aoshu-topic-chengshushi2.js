/**
 * 知识点「乘法竖式：乘两位数」（三年级上 02，对照学而思秘籍 5 级第 4 讲例 2、5、6，练 3～6、9、11、13～18；拆题笔记 docs/l3/三上-02-乘法竖式：乘两位数.md）。
 * method 三招：分两次乘，第二行错一位（cuo）；中间有 0（zhong）；末尾有 0 先乘再补（mo）。竖式画法用 chengshushi 的 tools。
 * 独立自检 tools/check-aoshu-gen.js 的 checkChengshushi2。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util, V = root.SumSum.aoshu.topics.chengshushi.tools
  var R = U.randInt
  var ID = 'chengshushi2'
  function mk(v, o) { return U.makeQ(ID, v, o) }
  function strip(n) { return n / Math.pow(10, V.zeros(n)) }
  function nz(n) { return String(n).indexOf('0') < 0 }

  /* 一行一行怎么乘：A、B 末尾没有 0 */
  function rowsOf(A, B) {
    var ds = String(B).split('').reverse().map(Number), out = [], n = 0, add = []
    var CN = ['一', '二', '三']
    ds.forEach(function (d, i) {
      if (!d) { out.push([V.WEI[i], '这一位是 0，乘出来都是 0，这一行不用写。']); return }
      var p = A * d, full = p * Math.pow(10, i)
      add.push(full)
      out.push(['第' + CN[n++] + '行', i ? '用' + V.WEI[i] + '上的 ' + d + ' 去乘：' + A + ' × ' + d + ' = ' + p + '，末位对着' + V.WEI[i] + '写，它表示 ' + full + '。' : '用个位上的 ' + d + ' 去乘：' + A + ' × ' + d + ' = ' + p + '，末位对着个位写。'])
    })
    out.push(['加起来', add.join(' + ') + ' = ' + A * B + '。'])
    return out
  }
  function guess(a, b, p) {
    function r(n) { var t = n >= 100 ? 100 : 10; return Math.max(t, Math.round(n / t) * t) }
    var x = r(a), y = r(b)
    if ((x === a && y === b) || Math.abs(x * y - p) > p * 0.12) return []
    return [['估一估', '看成 ' + x + ' × ' + y + ' = ' + x * y + '，和 ' + p + ' 差不多 ✓']]
  }
  function steps(a, b) {
    var za = V.zeros(a), zb = V.zeros(b), A = strip(a), B = strip(b), p = a * b, z = za + zb
    if (!z) return rowsOf(A, B).concat(guess(a, b, p))
    var out = [['第 1 步', '先不看末尾的 0，算 ' + A + ' × ' + B + ' = ' + A * B + '。'], ['第 2 步', (za && zb ? '两个数的末尾一共有 ' : '末尾有 ') + z + ' 个 0，就在后面补 ' + z + ' 个 0，得 ' + p + '。']]
    if (A * B % 10 === 0) out.push(['小心陷阱', A + ' × ' + B + ' 自己乘出来的 0 要留着，再补 ' + z + ' 个。'])
    return out
  }
  var TWO = [
    { t: '电影院有 {m} 排座位，每排 {n} 个。来了 {e} 人看电影，还空着多少个座位？', u: '个', lo: 18, hi: 36, l: '还空着', s: '一共有几个座位', k: '减去坐了的' },
    { t: '仓库里有 {m} 箱牛奶，每箱 {n} 瓶。运走 {e} 瓶，还剩多少瓶？', u: '瓶', lo: 12, hi: 48, l: '还剩', s: '一共有几瓶', k: '减去运走的' },
    { t: '学校买了 {m} 套桌椅，每套 {n} 元。付了 {q} 元，应该找回多少元？', u: '元', lo: 105, hi: 480, l: '应该找回', s: '一共要几元', q: 1 },
    { t: '果园里有 {m} 行苹果树，每行 {n} 棵，还有 {e} 棵梨树。果园里一共有多少棵树？', u: '棵', lo: 14, hi: 65, l: '一共有', s: '苹果树有几棵', add: 1 }
  ]
  function make(v, a, b, f, d, o) {
    o = o || {}
    var p = a * b, x = a + ' × ' + b, big = String(p).length > 5 || String(b).length > 2
    var room = function () { return V.room(big ? 7 : 6, V.zeros(b) || V.zeros(a) ? (String(strip(b)).length > 1 ? 5 : 4) : 5) }
    if (f === 'suan') return mk(v, {
      theme: f, stem: '用竖式算一算：' + x + ' = ？', fig: d === 'L1' ? V.gridSVG([{ rows: V.mulRows(a, b, { blank: true }) }], 'fig-vq fig-r' + (String(strip(b)).length > 1 ? 5 : 4), 1.08) : room(),
      ans: p, fields: ['得数'], sol: steps(a, b), last: x + ' = ' + p, dia: V.mulSVG(a, b), key: f + ':' + a + ',' + b
    })
    if (f === 'yy') {
      var w = V.word(a, b)
      if (!w) return null
      return mk(v, { theme: f, stem: w.stem, fig: room(), ans: p, unit: w.u, label: w.l, suffix: w.u + '。', sol: [['列算式', x + '，就是 ' + b + ' 个 ' + a + '。']].concat(steps(a, b)), dia: V.mulSVG(a, b), key: f + ':' + a + ',' + b + w.u })
    }
    if (f === 'liang') {
      var ts = TWO.filter(function (t) { return a >= t.lo && a <= t.hi && b < 60 })
      if (!ts.length) return null
      var t = U.pick(ts), e = t.add ? R(25, 180) : R(Math.ceil(p * 0.4), Math.floor(p * 0.9)), q = Math.ceil((p + 1) / 1000) * 1000, ans = t.q ? q - p : t.add ? p + e : p - e
      return mk(v, {
        theme: f, stem: t.t.replace('{m}', b).replace('{n}', a).replace('{e}', e).replace('{q}', q), fig: room(), ans: ans, unit: t.u, label: t.l, suffix: t.u + '。',
        sol: [['先算', t.s + '：' + x + ' = ' + p + '（' + t.u + '）。'], ['再算', t.q ? '付的钱减去用掉的：' + q + ' − ' + p + ' = ' + ans + '（元）。' : t.add ? '加上梨树：' + p + ' + ' + e + ' = ' + ans + '（棵）。' : t.k + '：' + p + ' − ' + e + ' = ' + ans + '（' + t.u + '）。']], dia: V.mulSVG(a, b), key: f + ':' + a + ',' + b + ',' + e + t.u
      })
    }
    /* 改错：错成 o.res，竖式照错的写 */
    var bad = { rows: V.mulRows(a, b, { res: o.res, parts: o.parts, noCarry: true }) }
    return mk(v, {
      theme: 'cuo', stem: '这道竖式算错了。找出错在哪里，正确的得数是多少？', fig: V.gridSVG([bad], 'fig-vq fig-r5', 1), ans: p, fields: ['正确的得数'],
      sol: [['找毛病', o.why]].concat(steps(a, b)), last: x + ' = ' + p, dia: V.gridSVG([{ rows: bad.rows, label: '原来' }, { rows: V.mulRows(a, b), label: '改正' }]), key: 'cuo:' + a + ',' + b
    })
  }

  /* 第一招：两行，第二行错一位 */
  function genCuo(s) {
    var d = s.difficulty, f = U.pick(d === 'L1' ? ['suan', 'suan', 'yisi'] : d === 'L2' ? ['suan', 'yy', 'cuo', 'yisi'] : ['suan', 'yy', 'liang', 'liang', 'cuo'])
    var a = d === 'L1' ? R(12, 49) : d === 'L2' || f === 'liang' && U.rand() < 0.5 ? R(23, 98) : R(112, 687), b = d === 'L1' ? R(12, 39) : R(13, 58)
    if (!nz(a) || !nz(b) || a === b) return null
    var b0 = b % 10, b1 = Math.floor(b / 10)
    if (f === 'yisi') return mk('cuo', {
      theme: f, stem: '算 ' + a + ' × ' + b + ' 时，用十位上的 ' + b1 + ' 去乘，写下来的是 ' + a * b1 + '。它其实表示多少？', ans: a * b1 * 10, label: '它表示', suffix: '。', work: '想一想',
      sol: [['想一想', '十位上的 ' + b1 + ' 是 ' + b1 + ' 个十，就是 ' + b1 * 10 + '。'], ['算一算', a + ' × ' + b1 * 10 + ' = ' + a * b1 * 10 + '，所以末位要对着十位写。'], ['小心陷阱', '写下来的是 ' + a * b1 + '，后面省掉了一个 0，不是真的只有 ' + a * b1 + '。']], dia: V.mulSVG(a, b), key: f + ':' + a + ',' + b
    })
    return make('cuo', a, b, f, d, { parts: [[a * b0, 0], [a * b1, 0]], res: a * (b0 + b1), why: '用十位上的 ' + b1 + ' 去乘，得的是 ' + a * b1 + ' 个十，末位要对着十位写。这里没有错开一位。' })
  }
  /* 第二招：中间有 0 */
  function genZhong(s) {
    var d = s.difficulty, f = U.pick(d === 'L1' ? ['suan'] : d === 'L2' ? ['suan', 'yy', 'cuo'] : ['suan', 'suan', 'cuo', 'yy'])
    var a = R(1, 9) * 100 + R(2, 9), b = d === 'L1' ? R(11, 34) : R(12, 58), h
    if (d === 'L3' && f !== 'yy') { h = R(1, 3); a = R(12, 98); b = h * 100 + R(2, 9) }
    if (!nz(b % 10) || (d !== 'L3' || f === 'yy') && !nz(b)) return null
    if (d === 'L3' && f !== 'yy') {
      if (!nz(a)) return null
      return make('zhong', a, b, f, d, { parts: [[a * (b % 10), 0], [a * h, 1]], res: a * (b % 10) + a * h * 10, why: b + ' 的百位是 ' + h + '，乘出来是 ' + a * h + ' 个百，末位要对着百位写。这里只错开了一位。' })
    }
    var u = a % 10, g = Math.floor(a / 100), b0 = b % 10, b1 = Math.floor(b / 10)
    if (f === 'cuo' && u * b0 < 10) return null
    var wrong = g * b0 * 100 + u * b0 % 10
    return make('zhong', a, b, f, d, { parts: [[wrong, 0], [a * b1, 1]], res: wrong + a * b1 * 10, why: '第一行里，十位的 0 × ' + b0 + ' = 0，还要加上个位进来的 ' + Math.floor(u * b0 / 10) + '，这里忘了加。' })
  }
  /* 第三招：末尾有 0 */
  function genMo(s) {
    var d = s.difficulty, f = U.pick(d === 'L1' ? ['suan', 'suan', 'yy'] : d === 'L2' ? ['suan', 'yy', 'cuo'] : ['suan', 'cuo', 'liang', 'ling']), a, b
    if (d === 'L1') { a = R(12, 89); b = R(2, 9) * 10 } else if (d === 'L2') { a = f === 'yy' ? R(12, 98) * (U.rand() < 0.5 ? 1 : 10) : R(12, 68) * 10; b = f === 'yy' || U.rand() < 0.5 ? R(2, 5) * 10 : R(12, 48) } else { a = R(12, 48) * 10; b = R(12, 48) * (f === 'liang' ? 1 : 10) }
    if (!nz(strip(a)) || !nz(strip(b)) || !(V.zeros(a) + V.zeros(b))) return null
    var A = strip(a), B = strip(b), p = a * b
    if (f === 'ling') return mk('mo', {
      theme: f, stem: '不写竖式，先想一想：' + a + ' × ' + b + ' 的得数，末尾一共有几个 0？', ans: V.zeros(p), unit: '个', label: '末尾一共有', suffix: '个 0。', work: '想一想',
      sol: [['第 1 步', '先算 ' + A + ' × ' + B + ' = ' + A * B + (A * B % 10 ? '，末尾没有 0。' : '，自己就带着 ' + V.zeros(A * B) + ' 个 0。')], ['第 2 步', '再补上两个数末尾的 ' + (V.zeros(a) + V.zeros(b)) + ' 个 0，得 ' + p + '，一共 ' + V.zeros(p) + ' 个 0。']], key: f + ':' + a + ',' + b
    })
    return make('mo', a, b, f, d, { res: p / 10, why: '两个数的末尾一共有 ' + (V.zeros(a) + V.zeros(b)) + ' 个 0，得数后面少补了一个。' })
  }

  var TOPIC = {
    id: ID,
    no: '02',
    stage: 'L3A',
    name: '乘法竖式：乘两位数',
    lesson: {
      v2: true,
      type: 'method',
      title: '乘法竖式（二）· 方法讲解',
      goal: '会用竖式算乘两位数：分两次乘，第二行错开一位，再加起来；中间有 0、末尾有 0 也会算。',
      think: { q: '用 1、2、3、4 摆成「两位数 × 两位数」，每个数字用一次。怎样摆，得数最大？', a: '41 × 32 = 1312。大的 4 和 3 放在十位；剩下的 2 给小的 3，1 给大的 4，两个数才最接近。比一比：42 × 31 = 1302，小一点。' },
      sections: [
        { kind: 'hook', paras: ['每盒 23 支彩笔，14 盒一共多少支？', '先算 4 盒：23 × 4 = 92。再算 10 盒：23 × 10 = 230。加起来 322。写成竖式，就是上下两行。'], figHTML: V.mulSVG(23, 14, 1) },
        { kind: 'move', name: '分两次乘，第二行错一位', tip: '个位乘一遍，十位再乘一遍，然后加起来。', steps: ['用个位上的数去乘，末位对着个位写。', '用十位上的数去乘，得的是几个十，末位对着十位写，往左错开一位。', '两行加起来。'], pitfall: '第二行不错开，就把几个十当成了几个一，得数会小很多。', figHTML: V.mulSVG(46, 37, 1), variants: ['cuo'] },
        { kind: 'move', name: '中间有 0，看清对着哪一位', tip: '上面的 0 也要乘；下面的 0 乘出来都是 0，那一行不写。', steps: ['上面中间有 0：0 乘几得 0，再加进位。', '下面中间有 0：跳过这一行，百位那一行对着百位写。'], pitfall: '56 × 102：百位的 1 乘出来是 56 个百，要往左错开两位，不是一位。', figHTML: V.gridSVG([{ rows: V.mulRows(203, 32), label: '0 在上面' }, { rows: V.mulRows(56, 102), label: '0 在下面' }], 'fig-vs', 1), variants: ['zhong'] },
        { kind: 'move', name: '末尾的 0，乘完再补', tip: '先把末尾的 0 都放在一边，两个数里不是 0 的部分对齐。', steps: ['不看末尾的 0，先乘。', '数一数两个数的末尾一共有几个 0。', '得数后面就补几个 0。'], pitfall: '两个数的 0 都要数。320 × 40 要补两个 0，得 12800。', figHTML: V.mulSVG(320, 40, 1), variants: ['mo'] },
        { kind: 'pick', rows: [['两个数里都没有 0', '分两次乘，第二行错一位', ['cuo']], ['0 夹在中间，像 203、102', '中间有 0，看清对着哪一位', ['zhong']], ['末尾有 0，像 320 × 40', '末尾的 0，乘完再补', ['mo']]] },
        { kind: 'chant', chant: '个位乘一行，十位乘一行，左边错一位，两行加一加；末尾几个 0，最后补上它。' }
      ]
    },
    variants: [
      { id: 'cuo', setting: 'vCs2Cuo', label: '乘两位数', idea: '个位、十位各乘一遍，十位乘出来的是几个十，末位对着十位写，两行加起来。', lessonOk: function (q) { return q.theme === 'suan' }, gen: U.retry(genCuo) },
      { id: 'zhong', setting: 'vCs2Zhong', label: '中间有 0', idea: '上面的 0 照样乘再加进位；下面的 0 那一行不写，百位那一行对着百位写。', lessonOk: function (q) { return q.theme === 'suan' }, gen: U.retry(genZhong) },
      { id: 'mo', setting: 'vCs2Mo', label: '末尾有 0', idea: '先不看末尾的 0，乘完数一数两个数末尾一共几个 0，就在后面补几个。', lessonOk: function (q) { return q.theme === 'suan' }, gen: U.retry(genMo) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '乘法竖式（二）· ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics[ID] = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
