/**
 * 知识点「奇数和偶数（进阶）」（二年级下 04，对照学而思大白本二年级第 7 讲第 1～5、8～11、16 题；拆题笔记 docs/l2/二下-04-奇数和偶数进阶.md）。
 * method 四招，接一年级下「奇数和偶数」「奇偶应用：开关和往返」：相乘里有偶数，积就是偶数（ji）；加号换减号，奇偶不变（huan）；每次翻几张，算总次数（fan）；几个一轮数奇数（lun）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkJioushujj。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('jioushujj', v, o) }
  var CIRC = ['①', '②', '③', '④']
  function jo(n) { return n % 2 ? '奇数' : '偶数' }
  function opts(a) { return a.map(function (x, i) { return CIRC[i] + ' ' + x }).join('　') }

  /* ---------- 第一招：积的奇偶 ---------- */
  function genJi(s) {
    var d = s.difficulty, f = U.pick(d === 'L1' ? ['shu', 'shu', 'shi'] : d === 'L2' ? ['shu', 'shi', 'dui', 'jia'] : ['jia', 'jia', 'dui', 'shi']), i, j, list, c = 0
    function odd() { return 2 * R(1, 12) + 1 } function even() { return 2 * R(2, 14) }
    if (f === 'shu') { /* 几个乘法算式里，积是奇数的有几个 */
      var m = d === 'L1' ? 5 : 6, k = d === 'L1' ? 2 : 3, seen = {}
      list = []
      for (i = 0; i < m; i++) { var fs = []; for (j = 0; j < k; j++) fs.push(U.rand() < (k === 2 ? 0.65 : 0.78) ? odd() : even()); var t = fs.join(' × '); if (seen[t]) return null; seen[t] = 1; list.push(fs); if (fs.every(function (x) { return x % 2 })) c++ }
      if (c < 1 || c > m - 1) return null
      var ask = U.rand() < 0.5, ans = ask ? c : m - c, good = list.filter(function (x) { return x.every(function (y) { return y % 2 }) }).map(J)
      return mk('ji', { theme: f, stem: '不用算出得数。下面的算式里，积是' + (ask ? '奇' : '偶') + '数的有几个？　' + list.map(J).join('，　'), ans: ans, unit: '个', label: '有', suffix: '个。', work: '圈一圈偶数', sol: [['想一想', '相乘的数里只要有一个偶数，积就是偶数；全是奇数，积才是奇数。'], ['找一找', '全是奇数的有：' + good.join('，') + '，一共 ' + c + ' 个。']].concat(ask ? [] : [['算一算', '剩下的积都是偶数：' + m + ' − ' + c + ' = ' + (m - c) + '（个）。']]), key: f + ':' + ask + list.map(J).join(',') })
    }
    if (f === 'shi') { /* 一长串连乘 */
      var a = R(1, 9), n = R(4, d === 'L1' ? 6 : 9), run = U.rand() < 0.5, L = []
      for (i = 0; i < n; i++) L.push(run ? 2 * a - 1 + 2 * i : 2 * a - 1 + (i < n - 1 ? 2 * R(0, 9) : 1))
      if (!run) L = U.shuffled(L)
      if (new Set(L).size < n) return null
      var P = L.every(function (x) { return x % 2 }) ? 1 : 0, add = R(1, 9), sum = d !== 'L1'
      return mk('ji', { theme: f, stem: '不用算出得数，下面算式的结果是奇数还是偶数？　' + L.join(' × ') + (sum ? ' + ' + add : ''), ans: jo(P + (sum ? add : 0)), label: '是', suffix: '。', work: '想一想', fields: ['奇数还是偶数'], sol: [['看乘法', P ? '相乘的数全是奇数，积是奇数。' : '里面有偶数 ' + L.filter(function (x) { return x % 2 === 0 })[0] + '，积是偶数。']].concat(sum ? [['再加', jo(P) + '加' + (add % 2 ? '奇' : '偶') + '数 ' + add + '，结果是' + jo(P + add) + '。']] : [['小窍门', P ? '一个偶数都没有，积才是奇数。' : '只要有一个偶数，不管别的数是几，积都是偶数。']]), last: '结果是' + jo(P + (sum ? add : 0)) + '。', key: f + ':' + L.join('*') + '+' + (sum ? add : 0) })
    }
    if (f === 'dui') { /* 1～n 任意两个相乘 */
      var N = d === 'L2' ? R(4, 6) : R(6, 9), o = Math.ceil(N / 2), all = N * (N - 1) / 2, jj = o * (o - 1) / 2, qi = U.rand() < 0.5, st = []
      for (i = 1; i < o; i++) st.push(o - i)
      return mk('ji', { theme: f, stem: '从 1 到 ' + N + ' 这 ' + N + ' 个数里，每次选两个不同的数相乘（前后交换算一种）。积是' + (qi ? '奇' : '偶') + '数的有几种选法？', ans: qi ? jj : all - jj, unit: '种', label: '有', suffix: '种。', work: '写一写', rows: 1,
        sol: [['想一想', '两个都是奇数，积才是奇数。'], ['第 1 步', '奇数有 ' + o + ' 个，两个两个选：' + (st.length > 1 ? st.join(' + ') + ' = ' : '') + jj + '（种），积是奇数。']].concat(qi ? [] : [['第 2 步', '一共有 ' + Array.from({ length: N - 1 }, function (_, z) { return N - 1 - z }).join(' + ') + ' = ' + all + '（种）选法，' + all + ' − ' + jj + ' = ' + (all - jj) + '（种）。']]), key: f + ':' + N + qi })
    }
    /* 总价：偶数个一样的东西，一定是偶数 */
    var x = 2 * R(1, 3), y = 2 * R(1, 4), g = U.pick([['支钢笔', '个本子'], ['个皮球', '根跳绳'], ['盒彩笔', '把尺子']]), T0 = x * R(3, 8) + y * R(1, 5), T = [T0, T0 + U.pick([-3, 3, 5]), T0 + U.pick([-1, 1, 7])], o3 = U.shuffled([0, 1, 2])
    return mk('ji', { theme: f, stem: '乐乐买了 ' + x + ' ' + g[0] + '和 ' + y + ' ' + g[1] + '，每样东西的单价都是整元数。一共要付的钱，只可能是下面哪一个？　' + o3.map(function (z, q) { return CIRC[q] + ' ' + T[z] + ' 元' }).join('　'), ans: CIRC[o3.indexOf(0)], label: '只可能是', suffix: '。', work: '想一想', sol: [['想一想', x + ' ' + g[0] + '的钱是「几 × ' + x + '」，' + x + ' 是偶数，所以是偶数；' + y + ' ' + g[1] + '的钱也是偶数。'], ['加起来', '偶数加偶数还是偶数。'], ['选一选', '三个里只有 ' + T[0] + ' 是偶数。']], last: '只可能是 ' + CIRC[o3.indexOf(0)] + '，' + T[0] + ' 元。', key: f + ':' + [x, y, T[0], T[1], T[2]] })
  }
  function J(a) { return a.join(' × ') }

  /* ---------- 第二招：换符号奇偶不变 ---------- */
  /* 能凑出来的得数，只算中间不出现负数的 */
  function reach(L) { var S = new Set([L[0]]); for (var i = 1; i < L.length; i++) { var n = new Set(); S.forEach(function (x) { n.add(x + L[i]); if (x >= L[i]) n.add(x - L[i]) }); S = n } return S }
  function genHuan(s) {
    var d = s.difficulty, n = d === 'L1' ? R(4, 5) : d === 'L2' ? R(5, 7) : R(7, 9), a = d === 'L1' ? 1 : R(1, d === 'L2' ? 3 : 4), L = [], i, T = 0
    for (i = 0; i < n; i++) { L.push(a + i); T += a + i }
    var S = reach(L), f = d === 'L1' ? 'xuan' : U.pick(['xuan', 'xuan', 'cuo']), lo = d === 'L1' ? 1 : 2, box = L.join(' □ ')
    function other(p) { for (var k = 0; k < 60; k++) { var z = R(lo, Math.min(T - 2, 20)); if (z % 2 === p) return z } return -1 }
    var good = other(T % 2), b1 = other(1 - T % 2), b2 = other(1 - T % 2)
    if (!S.has(good) || b1 === b2 || good < 0 || b1 < 0 || b2 < 0) return null
    if (f === 'xuan') {
      var v = U.shuffled([good, b1, b2])
      return mk('huan', { theme: f, stem: '在 □ 里填「+」或「−」，得数只可能是下面哪一个？　' + box + '，　' + opts(v), ans: CIRC[v.indexOf(good)], label: '只可能是', suffix: '。', work: '想一想', sol: [['第 1 步', '先全部填「+」：' + L.join(' + ') + ' = ' + T + '，是' + jo(T) + '。'], ['第 2 步', '把一个「+」换成「−」，得数少了两个一样的数，少的是偶数，奇偶不变。'], ['第 3 步', '所以不管怎么填，得数都是' + jo(T) + '。三个数里只有 ' + good + ' 是' + jo(T) + '。'], ['验一验', way(L, good) + ' = ' + good + ' ✓']], last: '只可能是 ' + CIRC[v.indexOf(good)] + '，' + good + '。', key: f + ':' + a + ',' + n + ':' + v.slice().sort().join() })
    }
    var cnt = 0, five = []
    while (five.length < 5) { var z = R(1, Math.min(T, 20)); if (five.indexOf(z) < 0 && (z % 2 !== T % 2 || S.has(z))) five.push(z) }
    five.forEach(function (x) { if (S.has(x)) cnt++ })
    if (!cnt || cnt === 5) return null
    return mk('huan', { theme: f, stem: '在 □ 里填「+」或「−」，得数能是下面五个数里的几个？　' + box + '，　' + five.join('、'), ans: cnt, unit: '个', label: '能是其中', suffix: '个。', work: '想一想', sol: [['第 1 步', '先全部填「+」：' + L.join(' + ') + ' = ' + T + '，是' + jo(T) + '。'], ['第 2 步', '「+」换成「−」，奇偶不变，所以得数一定是' + jo(T) + '。'], ['第 3 步', '五个数里的' + jo(T) + '有：' + five.filter(function (x) { return x % 2 === T % 2 }).join('、') + '，一共 ' + cnt + ' 个，都凑得出来。'], ['举个例子', way(L, five.filter(function (x) { return S.has(x) })[0]) + ' = ' + five.filter(function (x) { return S.has(x) })[0] + '。']], key: f + ':' + a + ',' + n + ':' + five.slice().sort().join() })
  }
  function way(L, t) { /* 写一种填法，中间不出现负数 */
    for (var m = 0; m < 1 << (L.length - 1); m++) { var x = L[0], e = '' + L[0], ok = true; for (var i = 1; i < L.length; i++) { var p = !(m >> (i - 1) & 1); x += p ? L[i] : -L[i]; e += (p ? ' + ' : ' − ') + L[i]; if (x < 0) { ok = false; break } } if (ok && x === t) return e }
    return ''
  }

  /* ---------- 第三招：每次翻几张 ---------- */
  function flips(n, up, k) { var D = {}, q = [up]; D[up] = 0; while (q.length) { var u = q.shift(); if (!u) return D[u]; for (var x = Math.max(0, k - (n - u)); x <= Math.min(k, u); x++) { var v = u - x + (k - x); if (D[v] == null) { D[v] = D[u] + 1; q.push(v) } } } return -1 }
  function genFan(s) {
    var d = s.difficulty, f = d === 'L1' ? 'neng' : d === 'L2' ? U.pick(['neng', 'xuan', 'xuan']) : U.pick(['xuan', 'xuan', 'hun', 'hun']), n = R(d === 'L1' ? 3 : 5, d === 'L1' ? 7 : 11)
    var W = U.pick([{ n: '张扑克牌都是正面朝上', v: '翻', u: '张', g: '全部变成背面朝上', o: '每张牌要翻 1 次、3 次、5 次……才会变成背面' }, { n: '个杯子都是杯口朝上', v: '翻', u: '个', g: '全部变成杯口朝下', o: '每个杯子要翻 1 次、3 次、5 次……才会杯口朝下' }, { n: '盏灯都亮着', v: '按', u: '盏', g: '全部关掉', o: '每盏灯要按 1 次、3 次、5 次……才会关掉' }])
    var h = W.v === '按' ? '按一次开关，亮的变灭、灭的变亮，' : ''
    function why(z) { return ['看总数', z + ' ' + W.u + '，每' + W.u + '都是奇数次，' + z + ' 个奇数加起来是' + jo(z) + '。'] }
    if (f === 'neng') {
      var k = R(2, n - 1), can = flips(n, n, k) > 0
      if (can && U.rand() < 0.3) return null
      return mk('fan', { theme: f, stem: '有 ' + n + ' ' + W.n + '。' + h + '每次必须' + W.v + ' ' + k + ' ' + W.u + '。' + W.v + '几次以后，能不能' + W.g + '？', ans: can ? '能' : '不能', fields: ['能还是不能'], work: '想一想', sol: [['想一想', W.o + '，都是奇数次。'], why(n), ['比一比', '每次' + W.v + ' ' + k + ' ' + W.u + '，' + (k % 2 ? '总次数可以是奇数，也可以是偶数，凑得上。最少 ' + flips(n, n, k) + ' 次就行。' : '总次数是几个 ' + k + '，一定是偶数。' + (can ? '也是偶数，凑得上。最少 ' + flips(n, n, k) + ' 次就行。' : '一个奇数、一个偶数，对不上。'))]], last: (can ? '能。' : '不能。'), key: f + ':' + n + ',' + k + W.u })
    }
    if (f === 'xuan') {
      if (n % 2 === 0 || n < 5) return null
      var o3, odd, ev = [2, 4, 6, 8].filter(function (x) { return x < n }), od = [3, 5, 7, 9].filter(function (x) { return x < n }); if (ev.length < 2) return null
      odd = U.pick(od); o3 = U.shuffled([odd].concat(U.shuffled(ev).slice(0, 2)))
    }
    if (f === 'xuan') return mk('fan', { theme: f, stem: '有 ' + n + ' ' + W.n + '。' + h + '每次必须' + W.v + '同样多的' + W.u + '数。每次' + W.v + '几' + W.u + '，才能' + W.g + '？　' + o3.map(function (x, i) { return CIRC[i] + ' ' + x + ' ' + W.u }).join('　'), ans: CIRC[o3.indexOf(odd)], label: '每次' + W.v, suffix: '。', work: '想一想', sol: [['想一想', W.o + '，都是奇数次。'], why(n), ['比一比', '每次' + W.v + '偶数' + W.u + '，总次数一定是偶数，对不上。只能选奇数 ' + odd + '。'], ['验一验', '每次' + W.v + ' ' + odd + ' ' + W.u + '，最少 ' + flips(n, n, odd) + ' 次就能' + W.g + ' ✓']], last: '选 ' + CIRC[o3.indexOf(odd)] + '，每次' + W.v + ' ' + odd + ' ' + W.u + '。', key: f + ':' + n + ':' + o3.slice().sort().join() + W.u })
    /* 有亮有灭 */
    var up = R(2, n - 1), k2 = R(2, Math.min(n - 1, 6)), c2 = flips(n, up, k2) > 0
    if (c2 !== !(up % 2 && k2 % 2 === 0) || c2 && U.rand() < 0.45) return null
    return mk('fan', { theme: 'hun', stem: '有 ' + n + ' 盏灯，' + up + ' 盏亮着，' + (n - up) + ' 盏灭着。按一次开关，亮的变灭、灭的变亮，每次必须按 ' + k2 + ' 盏。按几次以后，能不能全部关掉？', ans: c2 ? '能' : '不能', fields: ['能还是不能'], work: '想一想', sol: [['想一想', '亮着的灯要按奇数次，灭着的灯要按偶数次（也可以不按）。'], ['看总数', up + ' 盏亮着的是 ' + up + ' 个奇数，加起来是' + jo(up) + '；灭着的加起来是偶数。总次数是' + jo(up) + '。'], ['比一比', '每次按 ' + k2 + ' 盏，' + (k2 % 2 ? '总次数可以是奇数，也可以是偶数，凑得上。' : '总次数一定是偶数，' + (c2 ? '凑得上。' : '对不上。')) + (c2 ? '最少 ' + flips(n, up, k2) + ' 次就行。' : '')]], last: c2 ? '能。' : '不能。', key: 'hun:' + [n, up, k2] })
  }

  /* ---------- 第四招：几个一轮数奇数 ---------- */
  function genLun(s) {
    var d = s.difficulty, f = d === 'L1' ? U.pick(['tu', 'jia']) : d === 'L2' ? U.pick(['tu', 'jia', 'he']) : U.pick(['tu', 'tu', 'he']), L, i, q = U.rand() < 0.6, say
    if (f === 'tu') { L = U.pick([[1, 1], [1, 3], [2, 1], [1, 2], [3, 4], [2, 5], [3, 1]]); L = L.slice(); say = '从第 3 个数起，每个数都是前面两个数的和' } else if (f === 'jia') { var a = R(1, 6), p = U.pick([3, 5, 7]); L = [a, a + p]; say = '每次加 ' + p }
    else { L = U.pick([[1, 1, 1], [1, 1, 2], [1, 2, 3], [2, 2, 1]]).slice(); say = '从第 4 个数起，每个数都是前面三个数的和' }
    var step = f === 'tu' ? 3 : f === 'jia' ? 2 : 4, N = d === 'L1' ? R(3, 5) * step : d === 'L2' ? R(4, 9) * step + R(0, step - 1) : R(8, Math.floor(100 / step)) * step + R(0, step - 1)
    if (N > 100) return null
    var par = L.map(function (x) { return x % 2 }), sh = L.slice()
    for (i = L.length; i < 100; i++) par.push(f === 'jia' ? 1 - par[i - 1] : f === 'tu' ? (par[i - 1] + par[i - 2]) % 2 : (par[i - 1] + par[i - 2] + par[i - 3]) % 2)
    for (i = sh.length; i < (f === 'jia' ? 6 : 8); i++) sh.push(f === 'jia' ? sh[i - 1] + (sh[1] - sh[0]) : f === 'tu' ? sh[i - 1] + sh[i - 2] : sh[i - 1] + sh[i - 2] + sh[i - 3])
    for (i = 0; i + step < 40; i++) if (par[i] !== par[i + step]) return null
    var one = par.slice(0, step), pw = q ? 1 : 0, w = one.filter(function (x) { return x === pw }).length, g = Math.floor(N / step), r = N % step, rest = par.slice(0, r).filter(function (x) { return x === pw }).length, ans = w * g + rest
    if (w === step || w === 0) return null
    var nm = q ? '奇数' : '偶数', oe = one.map(function (x) { return x ? '奇' : '偶' }).join('、')
    return mk('lun', { theme: f, stem: '一列数：' + sh.join('、') + '……（' + say + '）前 ' + N + ' 个数里，有几个' + nm + '？', ans: ans, unit: '个', label: '有', suffix: '个' + nm + '。', work: '找规律', sol: [['第 1 步', '只写奇、偶：' + par.slice(0, step * 2).map(function (x) { return x ? '奇' : '偶' }).join('、') + '……每 ' + step + ' 个一轮：' + oe + '。'], ['第 2 步', N + ' ÷ ' + step + ' = ' + g + '（轮）' + (r ? '……' + r + '（个）' : '') + '，每轮有 ' + w + ' 个' + nm + '：' + w + ' × ' + g + ' = ' + w * g + '（个）。']].concat(r ? [['第 3 步', '余下的 ' + r + ' 个是' + par.slice(0, r).map(function (x) { return x ? '奇' : '偶' }).join('、') + '，有 ' + rest + ' 个' + nm + '：' + w * g + ' + ' + rest + ' = ' + ans + '（个）。']] : []), key: f + ':' + L.slice(0, 3) + ':' + N + q })
  }

  var TOPIC = {
    id: 'jioushujj',
    no: '04',
    stage: 'L2B',
    name: '奇数和偶数（进阶）',
    lesson: {
      v2: true,
      type: 'method',
      title: '奇数和偶数（进阶） · 方法讲解',
      goal: '会看乘法的奇偶；知道换加减号奇偶不变；会用总次数判断翻不翻得完；会一轮一轮数奇数。',
      think: { q: '1 到 9 这九个数中间填「+」或「−」，得数能不能等于 10？能不能等于 11？', a: '不能等于 10，能等于 11。全部填「+」是 45，奇数，换几个「−」还是奇数。1 + 2 + 3 + 4 + 5 + 6 + 7 − 8 − 9 = 11。' },
      sections: [
        { kind: 'hook', paras: ['「奇数和偶数」学过加法：奇 + 奇 = 偶，奇 + 偶 = 奇。乘法呢？', '3 × 5 = 15，3 × 4 = 12，7 × 9 = 63，8 × 5 = 40。看一看，什么时候积是奇数？'] },
        { kind: 'move', name: '有一个偶数，积就是偶数', tip: '4 个 5，可以两个两个配对，一定是偶数。', steps: ['找一找相乘的数里有没有偶数。', '有一个偶数，积就是偶数。', '全是奇数，积才是奇数。'], pitfall: '和加法不一样：加法要数有几个奇数，乘法只看有没有偶数。', variants: ['ji'] },
        { kind: 'move', name: '加号换减号，奇偶不变', tip: '「+3」换成「−3」，少了两个 3，少的是偶数。', steps: ['先全部填「+」，算出得数，看是奇是偶。', '换几个「−」都不会变，得数永远是这个奇偶。', '奇偶对不上的，一定凑不出来。'], pitfall: '不用一种一种去试，先看奇偶。', variants: ['huan'] },
        { kind: 'move', name: '每次翻几张，算总次数', tip: '一张牌翻奇数次，才会变到另一面。', steps: ['每张要翻奇数次，几张就是几个奇数，加起来看奇偶。', '每次翻偶数张，总次数一定是偶数。', '两边奇偶对得上才能翻完。'], pitfall: '本来就灭着的灯，要按偶数次，加起来不影响奇偶。', variants: ['fan'] },
        { kind: 'move', name: '几个一轮，数奇数', tip: '不管数有多大，只写「奇、偶」。', steps: ['把前几个数写成奇、偶，找几个一轮。', '看一轮里有几个奇数，再乘有几轮。', '有余下的，从头数余下的那几个。'], pitfall: '余下的几个里可能也有奇数，别忘了加上。', variants: ['lun'] },
        { kind: 'pick', rows: [['一串乘法，问积是奇是偶', '有一个偶数，积就是偶数', ['ji']], ['填加减号，得数能是几', '加号换减号，奇偶不变', ['huan']], ['每次翻几张、按几盏', '每次翻几张，算总次数', ['fan']], ['一列数里有几个奇数', '几个一轮，数奇数', ['lun']]] },
        { kind: 'chant', chant: '乘法有偶就是偶；加换成减奇偶留；翻牌先算总次数；一长串数分轮走。' }
      ]
    },
    variants: [
      { id: 'ji', setting: 'vJsjJi', label: '积是奇是偶', idea: '相乘的数里只要有一个偶数，积就是偶数；全是奇数，积才是奇数。', gen: U.retry(genJi) },
      { id: 'huan', setting: 'vJsjHuan', label: '填加减号', idea: '先全填加号看奇偶，把加换成减，少的是两个一样的数，奇偶不会变。', gen: U.retry(genHuan) },
      { id: 'fan', setting: 'vJsjFan', label: '每次翻几张', idea: '每张要翻奇数次，加起来看总次数是奇是偶，再和每次翻几张比一比。', gen: U.retry(genFan) },
      { id: 'lun', setting: 'vJsjLun', label: '几个一轮数奇数', idea: '只写奇和偶，找到几个一轮，用一轮里的个数乘轮数，再加余下的。', gen: U.retry(genLun) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '奇数和偶数（进阶）练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.jioushujj = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
