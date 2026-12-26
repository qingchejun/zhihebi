/**
 * 知识点「认识小数」（三年级下 01，对照学而思秘籍 6 级第 9 讲例 1、3、6，练 1～9；拆题笔记 docs/l3/三下-01-认识小数.md）。
 * concept 三张卡：几元几角、几米几分米写成小数（yuan）；十分位、百分位（wei）；先比整数部分再一位一位比（bi、pai）。
 * 小数一律用「百分之一」的整数算（135 = 1.35），不碰浮点数。独立自检 tools/check-aoshu-gen.js 的 checkXiaoshu。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var ID = 'xiaoshu'
  function mk(v, th, o) { if (v !== 'yuan') o.work = o.work || '想一想'; o.theme = th; o.key = th + ':' + o.key; return U.makeQ(ID, v, o) }
  /* 百分之一的个数 → 小数。D 固定写几位，S 去掉末尾的 0 */
  function D(c, k) { var t = String(c % 100); if (t.length < 2) t = '0' + t; return Math.floor(c / 100) + (k ? '.' + t.slice(0, k) : '') }
  function S(c) { return D(c, c % 10 ? 2 : c % 100 ? 1 : 0) }

  /* 数位表：个位 . 十分位 百分位 */
  function tab(ds, cls) {
    var H = ['个位', '十分位', '百分位'], s = ''
    ds.forEach(function (d, i) { var x = 3 + i * 46 + (i ? 10 : 0); s += '<text x="' + (x + 20) + '" y="12" font-size="11" text-anchor="middle">' + H[i] + '</text><rect x="' + x + '" y="17" width="40" height="26" fill="#fff" stroke="#111" stroke-width="1.3"/><text x="' + (x + 20) + '" y="36" font-size="17" text-anchor="middle">' + d + '</text>' })
    return U.svgBox(ds.length * 46 + 12, 46, cls || 'fig-e1', 1.5, s + '<circle cx="51" cy="41" r="2.6"/>')
  }
  /* 数线：从 a 到 a + 10 格，箭头指第 k 格；a、step 都是百分之一的个数 */
  function line(a, step, k, cls) {
    var s = '<path d="M8 34H292" stroke="#111" stroke-width="1.4"/>', n = step === 10 ? 1 : 2
    for (var i = 0; i <= 10; i++) { var x = 15 + i * 27, b = i % 10 === 0; s += '<path class="tk" d="M' + x + ' ' + (b ? 25 : 29) + 'V34" stroke="#111" stroke-width="1.3"/>'; if (b) s += '<text x="' + x + '" y="48" font-size="13" text-anchor="middle">' + (step === 10 ? D(a + i * step, 0) : D(a + i * step, 1)) + '</text>' }
    var p = 15 + k * 27
    return U.svgBox(300, 52, cls || 'fig-e1', 1.4, s + '<path class="ar" data-n="' + n + '" d="M' + p + ' 4V20" stroke="#111" stroke-width="2"/><path d="M' + (p - 4.5) + ' 16L' + p + ' 25L' + (p + 4.5) + ' 16Z"/>')
  }

  /* ---------- 元角分、米分米厘米 ---------- */
  function genYuan(s) {
    var L = s.difficulty, f = U.pick(L === 'L1' ? ['yj', 'mf', 'fan'] : L === 'L2' ? ['yf', 'yjf', 'mc', 'fan'] : ['da', 'qian', 'huan', 'mfc']), a = R(1, 19), j = R(1, 9), e = R(1, 9), c, o
    var jin = U.pick(['一支笔', '一个本子', '一盒牛奶', '一块橡皮', '一袋饼干']), chang = U.pick(['一根绳子', '一条彩带', '一张桌子', '一块木板'])
    if (f === 'yj') { c = a * 100 + j * 10; o = { stem: jin + ' ' + a + ' 元 ' + j + ' 角，写成小数是几元？', u: '元', sol: [['先写整元', a + ' 元写在小数点左边。'], ['再写角', '1 角是 0.1 元，' + j + ' 角写在小数点后第一位。']] } }
    else if (f === 'mf') { a = R(1, 9); c = a * 100 + j * 10; o = { stem: chang + '长 ' + a + ' 米 ' + j + ' 分米，写成小数是几米？', u: '米', sol: [['先写整米', a + ' 米写在小数点左边。'], ['再写分米', '1 分米是 0.1 米，' + j + ' 分米写在小数点后第一位。']] } }
    else if (f === 'yf') { c = a * 100 + e; o = { stem: jin + ' ' + a + ' 元 ' + e + ' 分，写成小数是几元？', u: '元', sol: [['先写整元', a + ' 元写在小数点左边。'], ['小心陷阱', '没有角，小数点后第一位要写 0 占位。'], ['再写分', '1 分是 0.01 元，' + e + ' 分写在第二位。']] } }
    else if (f === 'yjf') { c = a * 100 + j * 10 + e; o = { stem: jin + ' ' + a + ' 元 ' + j + ' 角 ' + e + ' 分，写成小数是几元？', u: '元', sol: [['先写整元', a + ' 元写在小数点左边。'], ['再写角和分', j + ' 角写在小数点后第一位，' + e + ' 分写在第二位。']] } }
    else if (f === 'mc') { a = R(1, 9); c = a * 100 + e; o = { stem: chang + '长 ' + a + ' 米 ' + e + ' 厘米，写成小数是几米？', u: '米', sol: [['先写整米', a + ' 米写在小数点左边。'], ['小心陷阱', '没有整分米，小数点后第一位写 0 占位。'], ['再写厘米', '1 厘米是 0.01 米，' + e + ' 厘米写在第二位。']] } }
    else if (f === 'mfc') { a = R(0, 3); e = R(0, 9); j = e ? R(0, 9) : R(1, 9); c = a * 100 + j * 10 + e; if (c < 5) return null; o = { stem: (a ? U.pick(['小明跳远跳了', '妈妈的身高是', '一根竹竿长']) : '一支铅笔长')+ ' ' + c + ' 厘米，写成小数是几米？', u: '米', sol: [['先换单位', '1 米 = 100 厘米，' + c + ' 厘米是 ' + (a ? a + ' 米 ' + (c % 100) + ' 厘米。' : '不到 1 米，整数部分写 0。')], ['写成小数', c % 100 + ' 厘米是 ' + j + ' 个 0.1 米和 ' + e + ' 个 0.01 米，写成 ' + S(c) + ' 米。']] }; if (/妈妈/.test(o.stem) && (c < 150 || c > 175) || /小明/.test(o.stem) && (c < 105 || c > 260) || !a && (c > 19 || c < 8)) return null }
    else if (f === 'da') { c = R(3, 89) * 5 + R(0, 4); if (c % 100 === 0) return null; o = { stem: '存钱罐里全是 1 分的硬币，一共 ' + c + ' 枚。合起来是几元？', u: '元', sol: [['先换单位', '100 分是 1 元，' + c + ' 分是 ' + Math.floor(c / 100) + ' 元 ' + c % 100 + ' 分。'], ['再看角和分', c % 100 + ' 分是 ' + Math.floor(c % 100 / 10) + ' 角 ' + c % 10 + ' 分。'], ['写成小数', Math.floor(c / 100) + ' 元写左边，角写第一位，分写第二位。']] } }
    else if (f === 'qian') { a = R(1, 9); j = R(11, 29); e = R(0, 9); c = a * 100 + j * 10 + e; o = { stem: a + ' 张 1 元、' + j + ' 枚 1 角' + (e ? '、' + e + ' 枚 1 分' : '') + '，一共是几元？', u: '元', sol: [['角先换成元', '10 角是 1 元，' + j + ' 角 = ' + Math.floor(j / 10) + ' 元 ' + j % 10 + ' 角。'], ['合起来', a + ' + ' + Math.floor(j / 10) + ' = ' + (a + Math.floor(j / 10)) + '（元），一共 ' + D(c, 0) + ' 元 ' + j % 10 + ' 角' + (e ? ' ' + e + ' 分' : '') + '。']] } }
    else if (f === 'huan') { a = R(1, 9); c = a * 100 + j * 10; var n = c / 10; return mk('yuan', f, { stem: '用 ' + S(c) + ' 元去换 1 角的硬币，能换几枚？', ans: n, unit: '枚', label: '能换', suffix: '枚。', sol: [['看成几元几角', S(c) + ' 元是 ' + a + ' 元 ' + j + ' 角。'], ['都换成角', '1 元是 10 角：' + a + ' × 10 + ' + j + ' = ' + n + '（角）。']], key: c }) }
    else { /* 小数倒回去 */
      var m = U.rand() < 0.5, two = L === 'L2', z = two && U.rand() < 0.5; a = R(1, 9); if (!two) e = 0; if (z) j = 0; c = a * 100 + j * 10 + e
      var T = m ? ['米', '分米', '厘米'] : ['元', '角', '分'], ans = a + ' ' + T[0] + (j ? ' ' + j + ' ' + T[1] : '') + (e ? ' ' + e + ' ' + T[2] : '')
      return mk('yuan', f, { stem: S(c) + ' ' + T[0] + '是几' + T[0] + (j ? '几' + T[1] : '') + (e ? '几' + T[2] : '') + '？', ans: ans, label: '是', fields: [['是', 'wide']], sol: [['看小数点左边', '左边是 ' + a + '，就是 ' + a + ' ' + T[0] + '。'], ['看小数点后面', two ? (j ? '第一位是 ' + j + '，就是 ' + j + ' ' + T[1] + '；' : '第一位是 0，没有整' + T[1] + '；') + '第二位是 ' + e + '，就是 ' + e + ' ' + T[2] + '。' : '第一位是 ' + j + '，就是 ' + j + ' ' + T[1] + '。']], key: [m ? 'm' : 'y', c].join() })
    }
    return mk('yuan', f, { stem: o.stem, ans: S(c), unit: o.u, label: '是', suffix: o.u + '。', sol: o.sol, key: c })
  }

  /* ---------- 数位 ---------- */
  function genWei(s) {
    var L = s.difficulty, f = U.pick(L === 'L1' ? ['xian', 'he', 'du'] : L === 'L2' ? ['xian', 'he', 'xie', 'ge'] : ['xian', 'he', 'ka', 'mi']), a = R(0, 9), b = R(1, 9), e = R(1, 9), c
    if (f === 'xian') {
      var st = L === 'L1' ? 10 : 1, k = R(1, 9), A = st === 10 ? R(0, 9) * 100 : (R(0, 5) * 10 + R(0, 8)) * 10
      c = A + k * st
      return mk('wei', f, { stem: '箭头指的是哪个数？', fig: line(A, st, k), ans: S(c), label: '是', sol: [['一格是多少', st === 10 ? '从 ' + D(A, 0) + ' 到 ' + D(A + 100, 0) + ' 平均分成 10 格，一格是 0.1。' : '从 ' + D(A, 1) + ' 到 ' + D(A + 10, 1) + ' 相差 0.1，平均分成 10 格，一格是 0.01。'], ['数一数', '从 ' + D(A, st === 10 ? 0 : 1) + ' 往右 ' + k + ' 格，是 ' + S(c) + '。']], key: [A, st, k].join() })
    }
    if (f === 'he') {
      a = R(1, 9); if (L === 'L1') e = 0; if (L === 'L2' && U.rand() < 0.5) b = 0; if (L === 'L3') b = R(11, 29)
      c = a * 100 + b * 10 + e
      var P = [a + ' 个 1']; if (b) P.push(b + ' 个 0.1'); if (e) P.push(e + ' 个 0.01')
      return mk('wei', f, { stem: P.join(P.length > 2 ? '、' : ' 和 ').replace(/、(?=[^、]*$)/, ' 和 ') + ' 合起来，是多少？', ans: S(c), label: '是', sol: b > 9 ? [['满十先换', '10 个 0.1 是 1，' + b + ' 个 0.1 是 ' + S(b * 10) + '。'], ['再合起来', '个位是 ' + a + ' + ' + Math.floor(b / 10) + ' = ' + (a + Math.floor(b / 10)) + '，十分位是 ' + b % 10 + '，百分位是 ' + e + '。']] : [['一位一位写', '几个 1 写个位，几个 0.1 写十分位' + (e ? '，几个 0.01 写百分位。' : '。')]].concat(b ? [] : [['小心陷阱', '没有 0.1，十分位写 0 占位。']]), dia: b > 9 ? tab(D(c, 2).length > 4 ? [D(c, 0), Math.floor(c % 100 / 10), c % 10] : D(c, 2).replace('.', '').split('')) : tab(e ? [a, b, e] : [a, b]), key: [a, b, e].join() })
    }
    if (f === 'du') {
      var w = R(0, 1); a = R(1, 9); e = R(0, 1) ? R(1, 9) : 0; c = a * 100 + b * 10 + e; if (!e) w = 0; if (a === b || b === e || a === e) return null
      return mk('wei', f, { stem: S(c) + ' 的' + ['十分位', '百分位'][w] + '上是几？', ans: w ? e : b, label: '是', sol: [['从小数点往后数', '小数点后第一位是十分位，第二位是百分位。'], ['找到它', '第' + ['一', '二'][w] + '位上是 ' + (w ? e : b) + '。']], dia: tab(e ? [a, b, e] : [a, b]), key: [c, w].join() })
    }
    if (f === 'xie') {
      a = R(0, 9); b = R(0, 9); c = a * 100 + b * 10 + e
      return mk('wei', f, { stem: '一个小数，百分位上是 ' + e + '，个位上是 ' + a + '，十分位上是 ' + b + '。这个小数是多少？', ans: S(c), label: '是', sol: [['先写个位', '个位是 ' + a + '，后面点上小数点。'], ['再写后面', '第一位写十分位的 ' + b + '，第二位写百分位的 ' + e + '。']], dia: tab([a, b, e]), key: c })
    }
    if (f === 'ge') {
      a = R(0, 3); b = R(0, 9); if (!a && !b) return null; var t = R(0, 1); c = a * 100 + b * 10 + (t ? e : 0); if (!t && !b) return null
      return mk('wei', f, { stem: S(c) + ' 里面有几个 ' + (t ? '0.01' : '0.1') + '？', ans: t ? c : c / 10, unit: '个', label: '有', suffix: '个。', sol: [['1 里面有几个', '1 里面有 ' + (t ? '100 个 0.01，0.1 里面有 10 个 0.01。' : '10 个 0.1。')], ['合起来', (t ? [a ? a + ' × 100' : '', b ? b + ' × 10' : '', e] : [a ? a + ' × 10' : '', b]).filter(function (x) { return x !== '' }).join(' + ') + ' = ' + (t ? c : c / 10) + '（个）。']], key: [c, t].join() })
    }
    if (f === 'ka') {
      var ds = U.shuffled([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), up = ds.slice().sort(), big = R(0, 1), o = big ? up.slice().reverse() : up
      return mk('wei', f, { stem: '用 ' + ds.join('、') + ' 三张数字卡片和一个小数点，每张都用上，摆出一个小数点后面有两位的小数。最' + (big ? '大' : '小') + '是多少？', ans: o[0] + '.' + o[1] + o[2], label: '最' + (big ? '大' : '小') + '是', sol: [['先摆个位', '个位最要紧，放最' + (big ? '大' : '小') + '的 ' + o[0] + '。' + (o[0] === 0 ? '小数的个位可以是 0。' : '')], ['再摆十分位、百分位', '剩下的' + (big ? '大' : '小') + '的放前面：' + o[1] + ' 放十分位，' + o[2] + ' 放百分位。']], key: [up.join(''), big].join() })
    }
    b = R(1, 3); var kk = R(2, 3), d = R(1, 6), sum = b + kk * b + b + d
    if (b * kk > 9 || b + d > 9) return null
    return mk('wei', f, { stem: '一个小数，个位比十分位大 ' + d + '，百分位是十分位的 ' + kk + ' 倍，三个数字加起来是 ' + sum + '。这个小数是多少？', ans: (b + d) + '.' + b + b * kk, label: '是', sol: [['十分位当 1 份', '百分位是 ' + kk + ' 份，个位是 1 份多 ' + d + '。'], ['算 1 份', '一共 ' + (kk + 2) + ' 份多 ' + d + '：(' + sum + ' − ' + d + ') ÷ ' + (kk + 2) + ' = ' + b + '，十分位是 ' + b + '。'], ['算另外两位', '个位 ' + b + ' + ' + d + ' = ' + (b + d) + '，百分位 ' + b + ' × ' + kk + ' = ' + b * kk + '。']], key: [b, kk, d].join() })
  }

  /* ---------- 比大小 ---------- */
  /* 说清楚 x、y 在哪一位分出大小 */
  function why(x, y) {
    if (Math.floor(x / 100) !== Math.floor(y / 100)) return '整数部分 ' + D(x, 0) + ' 和 ' + D(y, 0) + ' 不一样，大的那个就大。'
    var p = Math.floor(x % 100 / 10), q = Math.floor(y % 100 / 10)
    if (p !== q) return '整数部分一样，比十分位：' + p + ' ' + (p > q ? '>' : '<') + ' ' + q + '，后面不用再看。'
    return '整数部分、十分位都一样，比百分位：' + x % 10 + ' ' + (x % 10 > y % 10 ? '>' : '<') + ' ' + y % 10 + (x % 10 && y % 10 ? '。' : '（没有写的那一位当 0）。')
  }
  function num(a, L) { return a * 100 + (U.rand() < (L === 'L1' ? 0.7 : 0.4) ? R(0, 9) * 10 : R(1, 99)) }
  /* 几个容易混的数：整数部分只有两种，位数有长有短 */
  function some(n, L) {
    var a = R(0, 8), out = [], i = 0
    while (out.length < n && i++ < 60) { var x = num(U.rand() < 0.7 ? a : a + 1, L); if (x && out.indexOf(x) < 0) out.push(x) }
    var len = out.map(function (y) { return S(y).length })
    if (out.length < n || L !== 'L1' && Math.min.apply(null, len) === Math.max.apply(null, len) || out.every(function (y) { return y % 100 === 0 })) return null
    return out
  }
  var SC = [
    { r: [105, 199], t: '跳远，A跳了 X 米，B跳了 Y 米。谁跳得远？', big: 1, n: '跳得远' },
    { r: [900, 1500], t: '跑 50 米，A用了 X 秒，B用了 Y 秒。谁跑得快？', big: 0, n: '跑得快' },
    { r: [110, 150], t: 'A身高 X 米，B身高 Y 米。谁高一些？', big: 1, n: '高一些' },
    { r: [500, 1200], t: '同样的本子，A花了 X 元，B花了 Y 元。谁买得便宜？', big: 0, n: '买得便宜' }
  ]
  function genBi(s) {
    var L = s.difficulty, f = U.pick(L === 'L1' ? ['shui', 'zui'] : L === 'L2' ? ['shui', 'zui', 'deng'] : ['kong', 'kong', 'zhong']), i
    if (f === 'shui') {
      var c = U.pick(SC), x = R(c.r[0], c.r[1]), y = R(c.r[0], c.r[1]), N = U.pickTwoNames()
      if (L === 'L1') { x -= x % 10; y -= y % 10 } else if (R(0, 1)) x -= x % 10; else y -= y % 10
      if (x === y || Math.abs(x - y) > (L === 'L1' ? 150 : 60) || L === 'L2' && (Math.floor(x / 100) !== Math.floor(y / 100) || S(x).length === S(y).length)) return null
      var win = x > y === !!c.big ? 0 : 1
      return mk('bi', f, { stem: c.t.replace('A', N[0]).replace('B', N[1]).replace('X', S(x)).replace('Y', S(y)), ans: N[win], suffix: c.n + '。', sol: [['先比整数，再一位一位比', why(x, y)], ['小心陷阱', c.big ? '位数多的不一定大。' : c.n === '跑得快' ? '用的时间少，才是跑得快。' : '花的钱少，才是便宜。'], ['比出来', S(Math.max(x, y)) + ' > ' + S(Math.min(x, y)) + '。']], key: [c.n, x, y].join() })
    }
    if (f === 'zui') {
      var a = some(L === 'L1' ? 3 : 4, L), big = R(0, 1); if (!a) return null
      var t = a.slice().sort(function (p, q) { return q - p }); if (!big) t.reverse()
      return mk('bi', f, { stem: '下面的数，哪个最' + (big ? '大' : '小') + '？　' + a.map(S).join('　'), ans: S(t[0]), label: '最' + (big ? '大' : '小') + '的是', sol: [['先比整数部分', '最' + (big ? '大' : '小') + '的整数部分是 ' + D(t[0], 0) + '，有 ' + t.filter(function (z) { return D(z, 0) === D(t[0], 0) }).map(S).join('、') + '。'], D(t[0], 0) === D(t[1], 0) ? ['再一位一位比', S(t[0]) + ' 和 ' + S(t[1]) + '：' + why(t[0], t[1])] : ['只有一个', '后面的位不用比了。']], key: [big, a.join()].join() })
    }
    if (f === 'deng') {
      var p = R(1, 9), q = R(1, 9), O = U.shuffled([[p + '.' + q + '0', 1], [p + '.0' + q, 0], ['' + p + q, 0], ['0.' + p + q, 0]]), C = '①②③④', at; if (p === q) return null
      O.forEach(function (z, k) { if (z[1]) at = k })
      return mk('bi', f, { stem: '哪个数和 ' + p + '.' + q + ' 一样大？　' + O.map(function (z, k) { return C[k] + ' ' + z[0] }).join('　'), ans: C[at], label: '是', sol: [['看数位', p + '.' + q + ' 的个位是 ' + p + '，十分位是 ' + q + '，百分位没有，当 0。'], ['找一样的', '末尾添上 0，大小不变：' + p + '.' + q + ' = ' + p + '.' + q + '0。'], ['小心陷阱', p + '.0' + q + ' 的 0 在中间，' + q + ' 被挤到了百分位，不一样大。']], key: [p, q, at].join() })
    }
    if (f === 'zhong') {
      var lo = R(1, 89), g = R(1, 1), hi = lo + g, md = R(1, 9), W = lo * 10 + md
      return mk('bi', f, { stem: '一个小数，小数点后面有两位，比 ' + S(lo * 10) + ' 大，比 ' + S(hi * 10) + ' 小，百分位上是 ' + md + '。这个小数是多少？', ans: S(W), label: '是', sol: [['都写成两位', S(lo * 10) + ' = ' + D(lo * 10, 2) + '，' + S(hi * 10) + ' = ' + D(hi * 10, 2) + '。'], ['夹在中间的', '前面两位只能是 ' + D(lo * 10, 1) + '，百分位是 1 到 9。'], ['看百分位', '百分位是 ' + md + '，就是 ' + S(W) + '。']], key: [lo, md].join() })
    }
    var A = R(1, 9), r = R(1, 9), u = R(1, 9), gt = R(0, 1), k1 = R(0, 2), ok = [], T = k1 ? r * 10 : r * 10 + R(1, 9)
    for (i = 0; i < 10; i++) { var v = i * 10 + u; if (gt ? v > T : v < T) ok.push(i) }
    if (ok.length < 2 || ok.length > 8 || T % 10 === u) return null
    return mk('bi', f, { stem: A + '.□' + u + ' ' + (gt ? '>' : '<') + ' ' + A + '.' + (T % 10 ? T : T / 10) + '，□ 里可以填的数字有几个？', ans: ok.length, unit: '个', label: '有', suffix: '个。', sol: [['整数部分一样', '看十分位：填比 ' + r + ' ' + (gt ? '大' : '小') + '的，一定行。'], ['正好填 ' + r, '十分位也一样，比百分位：' + u + ' ' + (u > T % 10 ? '>' : '<') + ' ' + T % 10 + '，' + (ok.indexOf(r) >= 0 ? '也行。' : '不行。')], ['数一数', '可以填 ' + ok.join('、') + '，一共 ' + ok.length + ' 个。']], key: [A, u, T, gt].join() })
  }

  function genPai(s) {
    var L = s.difficulty, n = L === 'L1' ? 3 : L === 'L2' ? 4 : 5, down = R(0, 1), a, shown, note = null
    if (L === 'L3' && U.rand() < 0.5) { /* 单位不一样，先都写成米 */
      a = []; while (a.length < 4) { var x = 100 + R(1, 99); if (a.indexOf(x) < 0) a.push(x) }
      a[1] = 100 + R(1, 9); a[2] = 100 + R(1, 9) * 10
      if (new Set(a).size < 4) return null
      shown = [S(a[0]) + ' 米', '1 米 ' + a[1] % 100 + ' 厘米', '1 米 ' + a[2] % 100 / 10 + ' 分米', a[3] + ' 厘米']
      note = ['都写成米', shown.slice(1).map(function (t, i) { return t + ' = ' + S(a[i + 1]) + ' 米' }).join('，') + '。']
    } else { a = some(n, L); if (!a) return null; shown = a.map(S) }
    var ix = a.map(function (_, i) { return i }), key = [down, a.join()].join()
    if (note) { ix = U.shuffled(ix); shown = ix.map(function (i) { return shown[i] }); a = ix.map(function (i) { return a[i] }) }
    var o = a.map(function (x, i) { return [x, shown[i]] }).sort(function (p, q) { return down ? q[0] - p[0] : p[0] - q[0] })
    var gs = {}; o.forEach(function (z) { var h = D(z[0], 0); (gs[h] = gs[h] || []).push(S(z[0])) })
    var hs = Object.keys(gs).sort(function (p, q) { return down ? q - p : p - q }), sg = down ? ' > ' : ' < '
    return mk('pai', note ? 'dw' : down ? 'da' : 'xiao', {
      stem: '从' + (down ? '大到小' : '小到大') + '排一排：　' + shown.join('　'), ans: o.map(function (z) { return z[1] }).join(sg), label: '', fields: [['从' + (down ? '大到小' : '小到大'), 'wide']],
      sol: (note ? [note] : []).concat(hs.length > 1 ? [['先看整数部分', hs.map(function (h) { return h + ' 点几的有 ' + gs[h].join('、') }).join('；') + '。']] : []).concat([['一位一位比', '整数部分一样的，先比十分位，十分位一样再比百分位；少写的那一位当 0。']]), key: key
    })
  }

  var TOPIC = {
    id: ID,
    no: '01',
    stage: 'L3B',
    name: '认识小数',
    tools: { D: D, S: S, tab: tab, line: line },
    lesson: {
      v2: true,
      type: 'concept',
      title: '认识小数 · 讲解',
      goal: '会把几元几角、几米几分米写成小数，知道每一位表示什么，会比小数的大小。',
      think: { q: '用 1、2、3 三张数字卡片和一个小数点，三张都用上，能摆出多少个不同的小数？', a: '12 个。三张卡片排队有 6 种排法，每种排法小数点能放在第一张后面，也能放在第二张后面，6 × 2 = 12。' },
      sections: [
        { kind: 'hook', paras: ['超市的价签上写着 3.50 元、12.80 元。中间的小圆点是什么意思？', '小圆点叫小数点，带小数点的数叫小数。3.5 读作三点五，就是 3 元 5 角。'], figHTML: line(300, 10, 5) },
        { kind: 'know', heading: '小数怎么写', cards: [
          { figHTML: tab([3, 5]), title: '小数点左边是整数部分', text: '3.5 里左边是 3，比 3 多，不到 4。' },
          { figHTML: tab([3, 0, 5]), title: '小数点后面的位', text: '第一位叫十分位，表示几个 0.1；第二位叫百分位，表示几个 0.01。' }
        ] },
        { kind: 'move', name: '几元几角，写成小数', tip: '1 角 = 0.1 元，1 分 = 0.01 元；1 分米 = 0.1 米，1 厘米 = 0.01 米。', steps: ['几元（几米）写在小数点左边。', '几角（几分米）写在后面第一位。', '几分（几厘米）写在后面第二位。'], pitfall: '3 元 5 分是 3.05 元，不是 3.5 元。没有角，第一位要写 0 占位。', figHTML: tab([3, 0, 5]), variants: ['yuan'] },
        { kind: 'move', name: '十分位、百分位', tip: '从小数点往后数：第一位十分位，第二位百分位。', steps: ['10 个 0.01 是 0.1，10 个 0.1 是 1。', '哪一位上是几，就有几个这样的数。', '哪一位一个也没有，写 0 占位。'], pitfall: '数线上先看一格是 0.1，还是 0.01，再数几格。', figHTML: line(210, 1, 4), variants: ['wei'] },
        { kind: 'move', name: '先比整数部分，再一位一位比', tip: '2.14 和 2.2 比，整数部分都是 2，十分位 1 < 2，所以 2.14 小。', steps: ['先比整数部分，大的就大。', '一样，再比十分位。', '还一样，再比百分位。少写的那一位当 0。'], pitfall: '位数多的不一定大，2.14 就比 2.2 小。跑步比谁快，要看谁用的时间少。', figHTML: line(210, 1, 4), variants: ['bi', 'pai'] },
        { kind: 'pick', heading: '看到什么，想到什么', rows: [['几元几角、几米几厘米', '几元几角，写成小数', ['yuan']], ['哪一位上是几、数线上的箭头', '十分位、百分位', ['wei']], ['谁大谁小，排一排', '先比整数部分，再一位一位比', ['bi', 'pai']]] },
        { kind: 'chant', chant: '小数点后第一位，十分位上写几角；第二位上写几分，没有就用 0 来补；比大小先比整数，一位一位往后找。' }
      ]
    },
    variants: [
      { id: 'yuan', setting: 'vXsYuan', label: '写成小数', idea: '整元写在小数点左边，几角写后面第一位，几分写第二位，没有角就写 0。', lessonOk: function (q) { return /^(yj|yf|qian)$/.test(q.theme) }, gen: U.retry(genYuan) },
      { id: 'wei', setting: 'vXsWei', label: '每一位表示什么', idea: '小数点后第一位是几个 0.1，第二位是几个 0.01，满十个就往前换一个。', lessonOk: function (q) { return q.theme === 'he' }, gen: U.retry(genWei) },
      { id: 'bi', setting: 'vXsBi', label: '比大小', idea: '先比整数部分，一样再比十分位，还一样比百分位，位数多的不一定大。', lessonOk: function (q) { return q.theme === 'shui' || q.theme === 'kong' }, gen: U.retry(genBi) },
      { id: 'pai', setting: 'vXsPai', label: '排一排', idea: '先按整数部分分成几堆，每堆里再从十分位开始一位一位比。', gen: U.retry(genPai) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '认识小数 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics[ID] = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
