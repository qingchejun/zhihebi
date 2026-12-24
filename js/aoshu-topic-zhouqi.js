/**
 * 知识点「周期问题：第几个是什么」（二年级下 13，对照学而思秘籍 4 级第 10 讲例 1、2、6，练 1～5、8、11、14、16；拆题笔记 docs/l2/二下-13-周期问题第几个是什么.md）。
 * 旧课「余数的应用（一）」的「第 N 个是什么」移到这一课。method 三招：几个一组，看余数（di）；每组几个 × 几组 + 余下的（ji，挑战：第几个红的排在第几）；两行各看各的（liang）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkZhouqi。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('zhouqi', v, o) }
  var CO = ['红', '黄', '蓝', '绿', '紫', '白']
  var SC = [['花坛边摆花', '盆', '花'], ['一串彩灯', '盏', '灯'], ['一串珠子', '颗', '珠子'], ['墙上插彩旗', '面', '旗']]
  /* 一组：segs = [[颜色, 个数], …] */
  function segs(d) { var n = d === 'L1' ? R(2, 3) : R(3, 4), c = U.shuffled(CO).slice(0, n), hi = d === 'L1' ? 2 : 3, a = c.map(function (x) { return [x, R(1, hi)] }), p = a.reduce(function (t, x) { return t + x[1] }, 0); return { a: a, p: p, one: a.reduce(function (o, x) { for (var i = 0; i < x[1]; i++) o.push(x[0]); return o }, []) } }
  function say(g, c) { return g.a.map(function (x) { return x[1] + ' ' + c[1] + x[0] + (c[2] === '珠子' ? '珠子' : c[2]) }).join('、') }
  function bigN(d, p) { return d === 'L1' ? R(2 * p + 1, Math.min(9 * p, 24)) : d === 'L2' ? R(3 * p + 1, Math.min(9 * p, 60)) : R(6 * p, Math.min(12 * p, 100)) }
  function chu(N, p, u) { var q = Math.floor(N / p), r = N % p; return N + ' ÷ ' + p + ' = ' + q + '（组）' + (r ? '……' + r + '（' + u + '）' : '') + '。' }
  function shape(c, x, y) {
    if (c === '●' || c === '○') return '<circle cx="' + x + '" cy="' + y + '" r="6" fill="' + (c === '●' ? '#000' : '#fff') + '" stroke="#000" stroke-width="1.3"/>'
    if (c === '△' || c === '▲') return '<path d="M' + x + ' ' + (y - 6.5) + 'L' + (x + 6.5) + ' ' + (y + 5.5) + 'H' + (x - 6.5) + 'Z" fill="' + (c === '▲' ? '#000' : '#fff') + '" stroke="#000" stroke-width="1.3"/>'
    return '<rect x="' + (x - 5.7) + '" y="' + (y - 5.7) + '" width="11.4" height="11.4" fill="' + (c === '■' ? '#000' : '#fff') + '" stroke="#000" stroke-width="1.3"/>'
  }
  function row(list, more) { var s = ''; list.forEach(function (c, i) { s += shape(c, 9 + i * 17, 9) }); if (more) s += '<text x="' + (6 + list.length * 17) + '" y="13" font-size="13">……</text>'; return U.svgBox(list.length * 17 + 26, 18, 'fig-e1', 1.25, s) }
  var POEM = ['我爱数学', '好好学习天天向上', '春夏秋冬', '北京欢迎你', '一起来跑步']

  function genDi(s) {
    var d = s.difficulty, f = U.pick(['duan', 'duan', 'tu', 'zi']), one, N, st, u, fig = null, lab, how
    if (f === 'duan') { var g = segs(d), c = U.pick(SC); one = g.one; u = c[1]; N = bigN(d, g.p); st = c[0] + '，按 ' + say(g, c) + '的顺序一组一组排下去。第 ' + N + ' ' + u + '是什么颜色？'; how = '一组有 ' + g.a.map(function (x) { return x[1] }).join(' + ') + ' = ' + g.p + '（' + u + '）。' }
    else if (f === 'tu') { var S = ['●', '○', '△', '▲', '□', '■'], n = d === 'L1' ? 3 : R(4, 6), kinds = U.shuffled(S).slice(0, d === 'L1' ? 2 : 3); one = []; for (var i = 0; i < n; i++) one.push(U.pick(kinds)); if (new Set(one).size < 2 || per(one) !== n) return null; u = '个'; N = bigN(d, n); fig = row(one.concat(one), true); st = '图形按规律一直排下去，第 ' + N + ' 个是什么图形？（画出来）'; how = '看图，' + n + ' 个一组：' + one.join('') + '。' }
    else { var w = U.pick(d === 'L1' ? [POEM[0], POEM[2]] : POEM); one = w.split(''); u = '个'; N = bigN(d, one.length); st = '把「' + w + '」这几个字一遍一遍地写下去：' + w + w + '……第 ' + N + ' 个字是什么？'; how = '一遍 ' + one.length + ' 个字，' + one.length + ' 个一组。' }
    var p = one.length, r = N % p, a = one[(r || p) - 1], q = Math.floor(N / p)
    return mk('di', { theme: f, stem: st, fig: fig, ans: a + (f === 'duan' ? '色' : ''), label: '第 ' + N + ' ' + u + (f === 'zi' ? '字' : '') + '是', suffix: '。', sol: [['分组', how], ['列算式', chu(N, p, u)], ['看余数', r ? '余 ' + r + '，就是下一组的第 ' + r + ' ' + u + '，和第一组的第 ' + r + ' ' + u + '一样，是' + a + (f === 'duan' ? '色' : '') + '。' : '没有余数，正好是第 ' + q + ' 组的最后一' + u + '，是' + a + (f === 'duan' ? '色' : '') + '。']].concat(r ? [] : [['小心陷阱', '没有余数时，看一组里最后一' + u + '，不是第一' + u + '。']]), key: f + ':' + one.join('') + N })
  }
  function per(a) { for (var k = 1; k < a.length; k++) if (a.length % k === 0 && a.every(function (x, i) { return x === a[i % k] })) return k; return a.length }

  function genJi(s) {
    var d = s.difficulty, g = segs(d), c = U.pick(SC), u = c[1], N = bigN(d, g.p), p = g.p, q = Math.floor(N / p), r = N % p, i = R(0, g.a.length - 1), co = g.a[i][0], w = g.a[i][1], f = d === 'L1' ? U.pick(['zheng', 'yu']) : d === 'L2' ? 'yu' : U.pick(['yu', 'wei', 'wei', 'cha'])
    if (f === 'zheng') { N = p * R(3, 6); q = N / p; r = 0 } else if (f === 'yu' && !r) return null
    var rest = g.one.slice(0, r), ex = rest.filter(function (x) { return x === co }).length, a = w * q + ex, th = c[2]
    var head = c[0] + '，按 ' + say(g, c) + '的顺序一组一组排下去'
    if (f === 'wei') { /* 第 k 个红的排在第几 */
      var k = R(4, 12), G = Math.floor((k - 1) / w), m = k - G * w, pos = 0, before = 0
      for (var j = 0; j < i; j++) before += g.a[j][1]
      pos = G * p + before + m; if (pos > 100 || G < 2) return null
      return mk('ji', { theme: f, stem: head + '。从头数，第 ' + k + ' ' + u + co + th + '是整串里的第几' + u + '？', ans: pos, unit: u, label: '是第', suffix: u + '。', sol: [['分组', '一组 ' + p + ' ' + u + '，里面有 ' + w + ' ' + u + co + th + '。'], ['第 1 步', '前面排完 ' + G + ' 组，有 ' + w + ' × ' + G + ' = ' + w * G + '（' + u + '）' + co + th + '，第 ' + k + ' ' + u + '在下一组里，是那一组的第 ' + m + ' ' + u + co + th + '。'], ['第 2 步', G + ' 组有 ' + p + ' × ' + G + ' = ' + p * G + '（' + u + '）。'], ['第 3 步', '下一组里它排第 ' + (before + m) + '：' + p * G + ' + ' + (before + m) + ' = ' + pos + '。']], key: f + ':' + g.one.join('') + i + ',' + k })
    }
    if (f === 'cha') {
      var i2 = (i + 1) % g.a.length, c2 = g.a[i2][0], w2 = g.a[i2][1], b = w2 * q + rest.filter(function (x) { return x === c2 }).length
      if (a <= b || q < 2) return null
      return mk('ji', { theme: f, stem: head + '，一共 ' + N + ' ' + u + '。' + co + th + '比' + c2 + th + '多几' + u + '？', ans: a - b, unit: u, label: '多', suffix: u + '。', sol: [['分组', chu(N, p, u) + '一组 ' + p + ' ' + u + '。'], ['第 1 步', co + th + '：' + w + ' × ' + q + (ex ? ' + ' + ex : '') + ' = ' + a + '（' + u + '）。'], ['第 2 步', c2 + th + '：' + w2 + ' × ' + q + (b - w2 * q ? ' + ' + (b - w2 * q) : '') + ' = ' + b + '（' + u + '）。'], ['第 3 步', a + ' − ' + b + ' = ' + (a - b) + '（' + u + '）。']], key: f + ':' + g.one.join('') + N + i })
    }
    return mk('ji', { theme: f, stem: head + '，一共 ' + N + ' ' + u + '。' + co + th + '有几' + u + '？', ans: a, unit: u, label: co + th + '有', suffix: u + '。', sol: [['分组', '一组有 ' + g.a.map(function (x) { return x[1] }).join(' + ') + ' = ' + p + '（' + u + '），里面有 ' + w + ' ' + u + co + th + '。'], ['列算式', chu(N, p, u) + '每组 ' + w + ' ' + u + '：' + w + ' × ' + q + ' = ' + w * q + '（' + u + '）。']].concat(r ? [['看余下的', '余下 ' + r + ' ' + u + '是' + rest.join('、') + '，' + (ex ? '里面还有 ' + ex + ' ' + u + co + th + '：' + w * q + ' + ' + ex + ' = ' + a + '（' + u + '）。' : '没有' + co + th + '，不用加。')]] : [['小窍门', '没有余数，正好 ' + q + ' 组。']]), key: f + ':' + g.one.join('') + N + i })
  }

  var TOP = ['小鸟飞', '花朵', '大中小', '猫狗兔羊', '春夏秋冬', '甲乙丙丁戊'], BOT = ['ABC', 'AB', 'ABCD', 'ABCDE', '123', '1234']
  function genLiang(s) {
    var d = s.difficulty, a = U.pick(TOP).split(''), b = U.pick(BOT).split(''), p = a.length, q = b.length, N
    if (p === q || d === 'L1' && (p > 3 || q > 3) || d !== 'L1' && p + q < 6) return null
    N = d === 'L1' ? R(10, 24) : d === 'L2' ? R(20, 50) : R(40, 99)
    var s1 = '', n = 9
    for (var i = 0; i < n; i++) s1 += '<text x="' + (13 + i * 19) + '" y="15" font-size="13" text-anchor="middle">' + a[i % p] + '</text><text x="' + (13 + i * 19) + '" y="35" font-size="13" text-anchor="middle">' + b[i % q] + '</text>'
    s1 += '<rect x="3.5" y="1.5" width="19" height="39" rx="4" fill="none" stroke="#000" stroke-width="1"/><text x="' + (8 + n * 19) + '" y="25" font-size="12">……</text>'
    var x = a[(N - 1) % p], y = b[(N - 1) % q], r1 = N % p, r2 = N % q
    function L(nm, w, r, z) { return nm + ' ' + w + ' 个一组：' + N + ' ÷ ' + w + ' = ' + Math.floor(N / w) + (r ? '……' + r + '，是一组里的第 ' + r + ' 个：' : '，没有余数，是一组里的最后一个：') + z + '。' }
    return mk('liang', { stem: '上下两行都按自己的规律排，上下对着的两个是一组，第 1 组是「' + a[0] + b[0] + '」。第 ' + N + ' 组是什么？', fig: U.svgBox(n * 19 + 24, 42, 'fig-e2', 1.3, s1), ans: x + y, label: '第 ' + N + ' 组是', suffix: '。', sol: [['想一想', '两行一组的个数不一样，要分开算。'], ['第 1 步', L('上面一行', p, r1, x)], ['第 2 步', L('下面一行', q, r2, y)], ['合起来', '第 ' + N + ' 组是「' + x + y + '」。']], key: a.join('') + b.join('') + N })
  }

  var TOPIC = {
    id: 'zhouqi',
    no: '13',
    stage: 'L2B',
    name: '周期问题：第几个是什么',
    lesson: {
      v2: true,
      type: 'method',
      title: '第几个是什么 · 方法讲解',
      goal: '会给排成一长串的东西分组，用除法看余数，算出第几个是什么、每样有几个。',
      think: { q: '小明把 1 到 100 按 1、2、3、4、5、6、7 一行 7 个地写下去，100 写在第几行、第几个？', a: '第 15 行第 2 个。100 ÷ 7 = 14……2，写满 14 行，还余 2 个，是下一行的第 2 个。' },
      sections: [
        { kind: 'hook', paras: ['●○○●○○●○○……这样排下去，第 26 个是黑的还是白的？', '「图形找规律」那一课我们是一个一个数。26 个还能数，100 个呢？'], figHTML: row(['●', '○', '○', '●', '○', '○', '●', '○', '○'], true) },
        { kind: 'move', name: '几个一组，看余数', tip: '每一组都一样，只要看余下几个。', steps: ['找到几个一组，把一组圈起来。', '用第几个 ÷ 一组几个。', '余几，就和第一组的第几个一样；没有余数，就是一组的最后一个。'], pitfall: '没有余数时是最后一个，别当成第一个。', figHTML: U.rowsSVG([['8 ÷ 3', '(xoo)(xoo) xo', '余 2']]), variants: ['di'] },
        { kind: 'move', name: '每组几个 × 几组，再加余下的', tip: '每组里的红花一样多。', steps: ['先看一组里有几个红的。', '一共排了几组：红的个数 × 组数。', '再看余下的那几个里，有没有红的。'], pitfall: '余下的几个是从一组的开头数起的，别忘了看。', variants: ['ji'] },
        { kind: 'move', name: '两行各看各的', tip: '上面 3 个一组，下面 4 个一组，分开除。', steps: ['上面一行：几个一组，除一次，看余数。', '下面一行：再除一次，看余数。', '两个合起来。'], pitfall: '两行不能用同一个除数。', variants: ['liang'] },
        { kind: 'pick', rows: [['问第几个是什么', '几个一组，看余数', ['di']], ['问某一样一共有几个', '每组几个 × 几组，再加余下的', ['ji']], ['上下两行，各有各的规律', '两行各看各的', ['liang']]] },
        { kind: 'chant', chant: '先圈一组数几个，总数除以这几个；余几就看第几个，没余就是最后一个。' }
      ]
    },
    variants: [
      { id: 'di', setting: 'vZqDi', label: '第几个是什么', idea: '找到几个一组，用第几除以一组的个数，余几就是一组里的第几个。', gen: U.retry(genDi) },
      { id: 'ji', setting: 'vZqJi', label: '一共有几个', idea: '每组里有几个就乘组数，再看余下的那几个里还有没有。', gen: U.retry(genJi) },
      { id: 'liang', setting: 'vZqLiang', label: '两行一起看', idea: '两行一组的个数不同，各自除一次、看各自的余数，再合起来。', gen: U.retry(genLiang) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '第几个是什么练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.zhouqi = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
