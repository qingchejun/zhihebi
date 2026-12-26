/**
 * 知识点「除法竖式：除以两位数」（三年级上 04，对照学而思秘籍 5 级第 5 讲例 4、5，练 10～15；拆题笔记 docs/l3/三上-04-除法竖式：除以两位数.md）。
 * method 三招：看成整十数来试（zheng、shi）；大了减 1，小了加 1（tiao）；余数要比除数小（yan）。竖式画法用 chushushi 的 tools。
 * 独立自检 tools/check-aoshu-gen.js 的 checkChushushi2。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util, D = root.SumSum.aoshu.topics.chushushi.tools, V = root.SumSum.aoshu.topics.chengshushi.tools
  var R = U.randInt
  var ID = 'chushushi2'

  function near(d) { return Math.round(d / 10) * 10 }
  /* 试商：看成整十数，第一次试几 */
  function first(cur, d) { return Math.max(1, Math.min(9, Math.floor(cur / near(d)))) }
  /* 每一位差几次才试准，最多的那一位 */
  function off(n, d) { return Math.max.apply(null, D.walk(n, d).map(function (x) { return x.q ? Math.abs(first(x.cur, d) - x.q) : 0 })) }
  function trial(cur, d, q) {
    var T = near(d), e = first(cur, d), s = '', g = e
    if (T > cur) s = cur + ' 够 1 个 ' + d + '，商 1：'
    else if (e === 9 && Math.floor(cur / T) > 9) s = '一位最多商 9，商 9：'
    else s = cur + ' 里有 ' + e + ' 个 ' + T + '，' + (T === d ? '商 ' : '试 ') + e + '：'
    for (;;) {
      s += d + ' × ' + g + ' = ' + d * g
      if (g === q) return s + '，' + cur + ' − ' + d * g + ' = ' + (cur - d * g) + '。'
      if (g > q) { s += '，比 ' + cur + ' 大，商大了，改商 ' + (g - 1) + '：'; g-- }
      else { s += '，' + cur + ' − ' + d * g + ' = ' + (cur - d * g) + '，还够 1 个 ' + d + '，商小了，改商 ' + (g + 1) + '：'; g++ }
    }
  }
  function steps(n, d) {
    var N = String(n), st = D.walk(n, d), CN = ['', '', '两', '三', '四'], out = near(d) === d ? [] : [['先看除数', '把 ' + d + ' 看成 ' + near(d) + ' 来试商。']]
    st.forEach(function (x, k) {
      var h
      if (!k) h = (x.i > 1 ? '前两位 ' + N.slice(0, 2) + ' 不够除，看前' + CN[x.i + 1] + '位 ' + x.cur : '看前两位 ' + x.cur) + '，'
      else h = '落下 ' + N[x.i] + (st[k - 1].cur - st[k - 1].q * d ? '，合成 ' + x.cur : '') + '，'
      out.push([V.WEI[N.length - 1 - x.i], h + (x.q ? trial(x.cur, d, x.q) : x.cur + ' 不够除以 ' + d + '，写 0 占位。')])
    })
    return out
  }
  function mk(v, n, d, f, o) {
    o = o || {}; o.steps = steps
    o.fig = D.blank(Math.floor(n / d) < 10 ? 5 : 6)
    return D.make(ID, v, n, d, f, o)
  }
  /* 按档定商的大小：入门一位，提高两位，挑战被除数四位 */
  function pickN(L, d) {
    var q = L === 'L1' ? R(2, 9) : L === 'L2' ? R(11, 39) : R(21, 420), n = d * q + (U.rand() < 0.3 ? 0 : R(1, d - 1))
    return n < 60 || n > (L === 'L3' ? 9899 : 999) || (L === 'L3' && n < 1000) ? 0 : n
  }
  function form(L) { return U.pick(L === 'L1' ? ['suan', 'suan', 'yy'] : ['suan', 'yy', 'yy']) }

  function genZheng(s) {
    var d = R(2, 9) * 10, n = pickN(s.difficulty, d)
    return n ? mk('zheng', n, d, form(s.difficulty)) : null
  }
  function genShi(s) {
    var d = R(12, 89), n = pickN(s.difficulty, d)
    return n && d % 10 && off(n, d) === 0 ? mk('shi', n, d, form(s.difficulty)) : null
  }
  function genTiao(s) {
    var L = s.difficulty, d = R(13, 88), n = pickN(L, d), o = n && d % 10 ? off(n, d) : 0
    return o && o <= (L === 'L3' ? 2 : 1) ? mk('tiao', n, d, form(L)) : null
  }

  var BOX = [
    { a: '{n} 个乒乓球，每 {d} 个装一盒，最后一盒没装满。', b: '个', c: '盒' },
    { a: '{n} 本书，每 {d} 本捆成一包，最后剩下几本不够一包。', b: '本', c: '包' },
    { a: '{n} 枝花，每 {d} 枝扎一束，最后剩下几枝不够一束。', b: '枝', c: '束' }
  ]
  function genYan(s) {
    var L = s.difficulty, f = U.pick(L === 'L1' ? ['yumax', 'dao', 'cuo'] : L === 'L2' ? ['cuo', 'cuo', 'dao', 'tian'] : ['zuida', 'tian', 'cuo', 'zuixiao']), d = R(12, L === 'L1' ? 40 : 60), q, r, n
    if (d % 10 === 0) return null
    q = L === 'L1' ? R(2, 9) : L === 'L2' ? R(11, 30) : R(12, 90); r = R(1, d - 1); n = d * q + r
    function out(o) { o.theme = f; o.key = f + ':' + [n, d]; return U.makeQ(ID, 'yan', o) }
    if (f === 'cuo') {
      if (n > (L === 'L3' ? 4999 : 999) || q % 10 < 2) return null
      return mk('yan', n, d, f, {
        stem: '小马虎算 ' + n + ' ÷ ' + d + '，得 ' + (q - 1) + '……' + (r + d) + '。他还没有除完，正确的得数是多少？',
        why: [['找毛病', '余数 ' + (r + d) + ' 比除数 ' + d + ' 大，还能再分 1 次，个位的商小了。']]
      })
    }
    if (f === 'dao') return D.make(ID, 'yan', n, d, 'dao', {})
    if (f === 'yumax') return out({ stem: '一个数除以 ' + d + '，商是 ' + q + '，还有余数。余数最大是几？', ans: d - 1, label: '余数最大是', work: '想一想', sol: [['想一想', '余数一定比除数小。除数是 ' + d + '，余数可以是 1 到 ' + (d - 1) + '。'], ['小心陷阱', '余数要是等于 ' + d + '，就还能再分 1 次。余数最大是几，和商是几没有关系。']] })
    if (f === 'zuida' || f === 'zuixiao') {
      var big = f === 'zuida', rr = big ? d - 1 : 1, a = d * q + rr
      n = a
      return out({ stem: '一个数除以 ' + d + '，商是 ' + q + '，还有余数。这个数最' + (big ? '大' : '小') + '是多少？', fig: V.room(6, 5), ans: a, label: '最' + (big ? '大' : '小') + '是', sol: [['先定余数', big ? '余数要比 ' + d + ' 小，最大是 ' + (d - 1) + '。' : '题里说有余数，最小是 1。'], ['乘回去', d + ' × ' + q + ' + ' + rr + ' = ' + a + '。']], dia: V.mulSVG(q, d) })
    }
    if (n > 999) return null
    var t = U.pick(BOX)
    return out({
      stem: t.a.replace('{n}', n).replace('{d}', d) + '至少再添几' + t.b + '，就正好没有剩？', fig: D.blank(6), ans: d - r, unit: t.b, label: '至少再添', suffix: t.b + '。',
      sol: [['先除一除', n + ' ÷ ' + d + ' = ' + q + '（' + t.c + '）……' + r + '（' + t.b + '）。'], ['再想一想', '剩下的 ' + r + ' ' + t.b + '要凑够 ' + d + ' ' + t.b + '，才是 1 ' + t.c + '：' + d + ' − ' + r + ' = ' + (d - r) + '（' + t.b + '）。'], ['验一验', n + ' + ' + (d - r) + ' = ' + (n + d - r) + '，' + (n + d - r) + ' ÷ ' + d + ' = ' + (q + 1) + ' ✓']], dia: D.divSVG(n, d)
    })
  }
  function basic(q) { return q.theme === 'suan' }

  var TOPIC = {
    id: ID,
    no: '04',
    stage: 'L3A',
    name: '除法竖式：除以两位数',
    tools: { steps: steps, off: off },
    lesson: {
      v2: true,
      type: 'method',
      title: '除以两位数 · 方法讲解',
      goal: '会用竖式算除以两位数：把除数看成整十数来试商，试大了减 1、试小了加 1，最后看余数是不是比除数小。',
      think: { q: '一个三位数除以 32，商和余数一样大。这个三位数最大是多少？', a: '990。余数比 32 小，最大是 31。商和余数都是 31 时，32 × 31 + 31 = 1023，是四位数，太大了；都是 30 时，32 × 30 + 30 = 990，正好是三位数。' },
      sections: [
        { kind: 'hook', paras: ['187 支铅笔，每 30 支装一盒，能装满几盒？', '想一想 187 里有几个 30：5 个是 150，6 个是 180，7 个是 210，太多了。能装满 6 盒，还剩 7 支。除以两位数，就是想「里面有几个」。'], figHTML: D.divSVG(187, 30, 1) },
        { kind: 'move', name: '看成整十数来试', tip: '除数是两位数，先看前两位；前两位不够除，就看前三位。', steps: ['把除数看成最近的整十数：21 看成 20，39 看成 40。', '想里面有几个整十数，就试几。', '乘的时候要用原来的除数，不能用整十数。', '除到哪一位，商就写在哪一位上面，再落下一位接着除。'], pitfall: '整十数只用来猜商。真正乘的是原来的除数。', figHTML: D.divSVG(672, 21, 0.95), variants: ['zheng', 'shi'] },
        { kind: 'move', name: '大了减 1，小了加 1', tip: '看成整十数是猜的，有时会差一点，改一下就好。', steps: ['乘出来比上面的数大：商大了，减 1 再乘。', '减完剩下的还够 1 个除数：商小了，加 1 再乘。'], pitfall: '除数看小了（24 看成 20），商容易试大；除数看大了（27 看成 30），商容易试小。', figHTML: V.gridSVG([{ rows: D.divRows(91, 24), label: '试 4 大了' }, { rows: D.divRows(82, 27), label: '试 2 小了' }], 'fig-vs', 0.9), variants: ['tiao'] },
        { kind: 'move', name: '余数要比除数小', tip: '除完先看余数，再乘回去验一验。', steps: ['余数和除数一样大，或者更大，说明还能再分。', '验算：除数 × 商 + 余数 = 被除数。', '余数最大是「除数减 1」。'], pitfall: '833 ÷ 27 得 29……50，乘回去也对得上，可是 50 比 27 大，还能再分 1 次，应该是 30……23。', variants: ['yan'] },
        { kind: 'pick', rows: [['除以整十数，或者一次就试准', '看成整十数来试', ['zheng', 'shi']], ['乘出来太大，或者剩下的太多', '大了减 1，小了加 1', ['tiao']], ['问余数、问原来的数、找错', '余数要比除数小', ['yan']]] },
        { kind: 'chant', chant: '除数看成整十数，试出商来乘一乘；大了减 1 小加 1，余数要比除数小。' }
      ]
    },
    variants: [
      { id: 'zheng', setting: 'vCus2Zheng', label: '除以整十数', idea: '想被除数的前几位里有几个整十数，有几个就商几，写在除到的那一位上面。', lessonOk: basic, gen: U.retry(genZheng) },
      { id: 'shi', setting: 'vCus2Shi', label: '除以两位数', idea: '把除数看成最近的整十数来试商，乘的时候还用原来的除数。', lessonOk: basic, gen: U.retry(genShi) },
      { id: 'tiao', setting: 'vCus2Tiao', label: '试商要改', idea: '乘出来太大就把商减 1，剩下的还够 1 个除数就把商加 1。', lessonOk: basic, gen: U.retry(genTiao) },
      { id: 'yan', setting: 'vCus2Yan', label: '余数和验算', idea: '余数一定比除数小；除数乘商，再加余数，能回到被除数。', gen: U.retry(genYan) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '除以两位数练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics[ID] = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
