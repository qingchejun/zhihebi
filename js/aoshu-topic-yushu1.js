/**
 * 知识点「有余数的除法」（二年级下 01，对照学而思秘籍 4 级第 2 讲例 1～3、6，练 1～11；拆题笔记 docs/l2/二下-01-有余数的除法.md）。
 * 旧课「余数的应用（一）」翻新，id 不变；周期、星期移到二下 14、15。method 三招：余数一定比除数小（shang 求商和余数、zui 最大最小）；商乘除数再加余数（bei）；减去余数再除（chu）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkYushu1。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('yushu1', v, o) }
  var B = '（　）'
  /* 除数、商、余数：入门数小；余数至少 1 */
  function dqr(s) {
    var L1 = s.difficulty === 'L1', d = R(L1 ? 3 : 4, L1 ? 6 : 9), q = R(2, L1 ? 6 : 9), r = R(1, d - 1)
    return { d: d, q: q, r: r, N: d * q + r }
  }
  function eq(x) { return x.N + ' ÷ ' + x.d + ' = ' + x.q + '……' + x.r }
  function rings(N, d) { var s = '', k = Math.floor(N / d); for (var i = 0; i < k; i++) s += '(' + new Array(d + 1).join('o') + ')'; return U.rowsSVG([['', s + ' ' + new Array(N % d + 1).join('x')]]) }
  var PACK = [
    { u: '个', n: '苹果', c: '袋', v: '装' }, { u: '支', n: '铅笔', c: '盒', v: '装' }, { u: '块', n: '饼干', c: '包', v: '装' },
    { u: '朵', n: '花', c: '束', v: '扎' }, { u: '本', n: '书', c: '摞', v: '摆' }, { u: '颗', n: '珠子', c: '串', v: '穿' }
  ]

  /* ---------- 第一招：余数一定比除数小 ---------- */
  function genShang(s) {
    var x = dqr(s), d = s.difficulty, f = U.pick(d === 'L1' ? ['shi', 'zhuang', 'zhuang'] : d === 'L2' ? ['shi', 'zhuang', 'cuo'] : ['cuo', 'cuo', 'jian']), p = U.pick(PACK)
    if (d !== 'L1' && x.N < 20) return null
    var kou = '想 ' + x.d + ' 的口诀，积不超过 ' + x.N + '、又最接近的是「' + U.koujue(x.d, x.q) + '」，商 ' + x.q + '。'
    var yu = x.N + ' − ' + x.d * x.q + ' = ' + x.r + '，余 ' + x.r + '。' + x.r + ' 比 ' + x.d + ' 小，对了。'
    if (f === 'shi') return mk('shang', {
      theme: f, stem: '算一算，商是几，余数是几？　' + x.N + ' ÷ ' + x.d, ans: x.q + '……' + x.r, fields: ['商', '余数'], work: '想口诀',
      sol: [['第 1 步', kou], ['第 2 步', yu], ['验一验', x.d + ' × ' + x.q + ' + ' + x.r + ' = ' + x.N + ' ✓']], last: eq(x) + '，商是 ' + x.q + '，余数是 ' + x.r + '。', dia: x.N <= 18 ? rings(x.N, x.d) : null, key: 'shi:' + x.N + ',' + x.d
    })
    if (f === 'zhuang') {
      var ask = U.rand() < 0.5
      return mk('shang', {
        theme: ask ? 'ji' : 'sheng', stem: '有 ' + x.N + ' ' + p.u + p.n + '，每 ' + x.d + ' ' + p.u + p.v + '一' + p.c + '。' + (ask ? '能' + p.v + '满几' + p.c + '？' : p.v + '满以后，还剩几' + p.u + '？'), ans: ask ? x.q : x.r, unit: ask ? p.c : p.u, label: ask ? '能' + p.v + '满' : '还剩', suffix: (ask ? p.c : p.u + p.n) + '。',
        sol: [['想一想', '看 ' + x.N + ' 里面有几个 ' + x.d + '，还多几。'], ['列算式', x.N + ' ÷ ' + x.d + ' = ' + x.q + '（' + p.c + '）……' + x.r + '（' + p.u + '）。'], ['验一验', x.d + ' × ' + x.q + ' + ' + x.r + ' = ' + x.N + '，余数 ' + x.r + ' 比 ' + x.d + ' 小 ✓'], ['小心陷阱', ask ? '几' + p.c + '看商，不看余数。' : '还剩几' + p.u + '看余数，不看商。']],
        dia: x.N <= 18 ? rings(x.N, x.d) : null, key: 'zhuang:' + [x.N, x.d, ask ? 1 : 0]
      })
    }
    if (f === 'cuo') { /* 余数比除数还大：没分完 */
      var k = d === 'L3' ? R(1, 2) : 1, wq = x.q - k, wr = x.r + k * x.d
      if (wq < 1) return null
      return mk('shang', {
        theme: f, stem: '小马虎算 ' + x.N + ' ÷ ' + x.d + ' = ' + wq + '……' + wr + '。老师说他还没分完。正确的商和余数是几？', ans: x.q + '……' + x.r, fields: ['商', '余数'],
        sol: [['找毛病', '余数 ' + wr + ' 比除数 ' + x.d + ' 大，还能再分。'], ['接着分', wr + ' 里面还有 ' + k + ' 个 ' + x.d + '，再分走 ' + k * x.d + '，剩 ' + wr + ' − ' + k * x.d + ' = ' + x.r + '。'], ['改一改', '商变成 ' + wq + ' + ' + k + ' = ' + x.q + '，余数是 ' + x.r + '。'], ['验一验', x.d + ' × ' + x.q + ' + ' + x.r + ' = ' + x.N + ' ✓']],
        last: eq(x) + '，商是 ' + x.q + '，余数是 ' + x.r + '。', key: 'cuo:' + [x.N, x.d, wq]
      })
    }
    return mk('shang', {
      theme: f, stem: '从 ' + x.N + ' 里一次一次地减去 ' + x.d + '，减到不够减为止。最后剩下几？', ans: x.r, label: '最后剩下', suffix: '。',
      sol: [['想一想', '一次一次减去 ' + x.d + '，就是看 ' + x.N + ' 里面有几个 ' + x.d + '，用除法。'], ['列算式', eq(x) + '。'], ['看余数', '能减 ' + x.q + ' 次，最后剩下的就是余数 ' + x.r + '。']], key: 'jian:' + x.N + ',' + x.d
    })
  }

  function genZui(s) {
    var d = s.difficulty, f = U.pick(d === 'L1' ? ['yu', 'yu', 'da'] : d === 'L2' ? ['da', 'xiao', 'chu'] : ['chu', 'chu', 'yiyang', 'ji']), a = R(d === 'L1' ? 3 : 4, 9), q = R(2, 9), big = U.rand() < 0.5
    var rs = '余数一定比除数小，除数是 ' + a + '，余数最大是 ' + (a - 1) + '。'
    if (f === 'yu') return mk('zui', { theme: f, stem: '一个数除以 ' + a + '，商是 ' + q + '，有余数。余数最大是几？　' + B + ' ÷ ' + a + ' = ' + q + '……' + B, ans: a - 1, label: '余数最大是', suffix: '。', work: '想一想', sol: [['想一想', '余数一定比除数小。'], ['找最大', '比 ' + a + ' 小的数里，最大的是 ' + (a - 1) + '。'], ['小心陷阱', '余数和商没有关系，只和除数 ' + a + ' 比。']], key: f + ':' + a + ',' + q })
    if (f === 'da' || f === 'xiao') {
      var r = f === 'da' ? a - 1 : 1, N = a * q + r
      return mk('zui', {
        theme: f, stem: '被除数最' + (f === 'da' ? '大' : '小') + '是几？（余数不是 0）　' + B + ' ÷ ' + a + ' = ' + q + '……' + B, ans: N, label: '被除数最' + (f === 'da' ? '大' : '小') + '是', suffix: '。',
        sol: [['第 1 步', f === 'da' ? rs + '余数最大，被除数就最大。' : '余数不是 0，最小是 1。余数最小，被除数就最小。'], ['第 2 步', a + ' × ' + q + ' + ' + r + ' = ' + N + '。']], key: f + ':' + a + ',' + q
      })
    }
    if (f === 'chu') { /* 除数不知道，余数知道：除数最小是余数 + 1 */
      var y = R(2, 8), askN = d === 'L3' || U.rand() < 0.5, M = (y + 1) * q + y
      return mk('zui', {
        theme: askN ? 'chuN' : 'chu', stem: (askN ? '被除数最小是几？' : '除数最小是几？') + '　' + B + ' ÷ ' + B + ' = ' + q + '……' + y, ans: askN ? M : y + 1, label: askN ? '被除数最小是' : '除数最小是', suffix: '。', work: askN ? '列算式' : '想一想',
        sol: [['第 1 步', '余数是 ' + y + '，除数一定比 ' + y + ' 大，最小是 ' + (y + 1) + '。']].concat(askN ? [['第 2 步', '除数最小，被除数就最小：' + (y + 1) + ' × ' + q + ' + ' + y + ' = ' + M + '。']] : [['小心陷阱', '除数不能是 ' + y + '，那样就还能再分一次。']]), key: (askN ? 'chuN:' : 'chu:') + y + ',' + q
      })
    }
    if (f === 'yiyang') {
      var m = big ? a - 1 : 1, T = a * m + m
      return mk('zui', {
        theme: f, stem: '一个数除以 ' + a + '，商和余数一样，都不是 0。这个数最' + (big ? '大' : '小') + '是几？', ans: T, label: '这个数最' + (big ? '大' : '小') + '是', suffix: '。',
        sol: [['第 1 步', big ? rs + '商和它一样，也是 ' + m + '。' : '余数最小是 1，商和它一样，也是 1。'], ['第 2 步', a + ' × ' + m + ' + ' + m + ' = ' + T + '。']], key: f + ':' + a + (big ? 'd' : 'x')
      })
    }
    return mk('zui', {
      theme: f, stem: '有余数的除法里，被除数可以是哪几个数？一共有几个？　' + B + ' ÷ ' + a + ' = ' + q + '……' + B, ans: a - 1, unit: '个', label: '一共有', suffix: '个。', work: '写一写', rows: 1,
      sol: [['第 1 步', '余数比 ' + a + ' 小，又不是 0，可以是 1 到 ' + (a - 1) + '。'], ['第 2 步', '被除数从 ' + a + ' × ' + q + ' + 1 = ' + (a * q + 1) + ' 开始，一直到 ' + (a * q + a - 1) + '，一共 ' + (a - 1) + ' 个。']], key: f + ':' + a + ',' + q
    })
  }

  /* ---------- 第二招：求原来的数 ---------- */
  var GIVE = [['糖', '颗', '个小朋友'], ['练习本', '本', '个同学'], ['小红花', '朵', '个小朋友'], ['贴纸', '张', '个同学']]
  function genBei(s) {
    var x = dqr(s), d = s.difficulty, f = U.pick(d === 'L1' ? ['shi', 'fen'] : d === 'L2' ? ['fen', 'zhai', 'shi'] : ['cuo', 'huan', 'zhai']), g = U.pick(GIVE), N = x.N
    var two = x.d + ' × ' + x.q + ' + ' + x.r + ' = ' + N
    if (f === 'shi') return mk('bei', { theme: f, stem: '括号里填几？　' + B + ' ÷ ' + x.d + ' = ' + x.q + '……' + x.r, ans: N, label: '括号里填', suffix: '。', sol: [['第 1 步', '先算分走了多少：' + x.d + ' × ' + x.q + ' = ' + x.d * x.q + '。'], ['第 2 步', '再加上余下的：' + x.d * x.q + ' + ' + x.r + ' = ' + N + '。'], ['验一验', eq(x) + ' ✓']], key: f + ':' + N + ',' + x.d })
    if (f === 'fen') return mk('bei', {
      theme: f, stem: '老师有一些' + g[0] + '，每人分 ' + x.d + ' ' + g[1] + '，分给了 ' + x.q + ' ' + g[2] + '，还剩 ' + x.r + ' ' + g[1] + '。老师原来有几' + g[1] + '？', ans: N, unit: g[1], label: '原来有', suffix: g[1] + '。',
      sol: [['第 1 步', '先算分走了几' + g[1] + '：' + x.d + ' × ' + x.q + ' = ' + x.d * x.q + '（' + g[1] + '）。'], ['第 2 步', '加上剩下的：' + x.d * x.q + ' + ' + x.r + ' = ' + N + '（' + g[1] + '）。']], key: f + ':' + N + ',' + x.d + ',' + g[1]
    })
    if (f === 'zhai') { /* 分完还差几个就能再分一份 */
      var c = x.d - x.r
      return mk('bei', {
        theme: f, stem: '一些鸡蛋，每 ' + x.d + ' 个装一盒，装满了 ' + x.q + ' 盒。再添 ' + c + ' 个，正好又能装满一盒。原来有几个鸡蛋？', ans: N, unit: '个', label: '原来有', suffix: '个鸡蛋。',
        sol: [['第 1 步', '最后一盒差 ' + c + ' 个才满，里面有 ' + x.d + ' − ' + c + ' = ' + x.r + '（个），这就是余数。'], ['第 2 步', two + '（个）。'], ['小心陷阱', '添的 ' + c + ' 个不是原来就有的，不能加进去。']], key: f + ':' + N + ',' + x.d
      })
    }
    var e = R(3, 9), q2 = Math.floor(N / e), r2 = N % e
    if (e === x.d || q2 > 9 || q2 < 1) return null
    if (f === 'huan') return mk('bei', {
      theme: f, stem: '一堆' + g[0] + '，每 ' + x.d + ' ' + g[1] + '装一袋，装了 ' + x.q + ' 袋还剩 ' + x.r + ' ' + g[1] + '。改成每 ' + e + ' ' + g[1] + '装一袋，' + '装满以后还剩几' + g[1] + '？', ans: r2, unit: g[1], label: '还剩', suffix: g[1] + '。',
      sol: [['第 1 步', '先求一共有几' + g[1] + '：' + two + '（' + g[1] + '）。'], ['第 2 步', '再重新装：' + N + ' ÷ ' + e + ' = ' + q2 + '（袋）' + (r2 ? '……' + r2 + '（' + g[1] + '）' : '，正好装完，剩 0 ' + g[1]) + '。']], key: f + ':' + [N, x.d, e] + g[1]
    })
    if (!r2) return null
    return mk('bei', {
      theme: 'cuo', stem: '小马虎做除法，把除数 ' + e + ' 看成了 ' + x.d + '，算出来商是 ' + x.q + '，余数是 ' + x.r + '。正确的商和余数是几？', ans: q2 + '……' + r2, fields: ['商', '余数'],
      sol: [['第 1 步', '被除数没看错，先把它找回来：' + two + '。'], ['第 2 步', '用对的除数再算：' + N + ' ÷ ' + e + ' = ' + q2 + '……' + r2 + '。'], ['验一验', e + ' × ' + q2 + ' + ' + r2 + ' = ' + N + ' ✓']], last: '商是 ' + q2 + '，余数是 ' + r2 + '。', key: 'cuo:' + [N, x.d, e]
    })
  }

  /* ---------- 第三招：求除数 ---------- */
  function genChu(s) {
    var x = dqr(s), d = s.difficulty, f = U.pick(d === 'L1' ? ['shi', 'ren'] : d === 'L2' ? ['shi', 'ren', 'mei'] : ['yi', 'yi', 'cai']), M = x.N - x.r, g = U.pick(GIVE)
    var s1 = ['第 1 步', '先减去余下的，剩下的正好分完：' + x.N + ' − ' + x.r + ' = ' + M + '。']
    if (f === 'shi') return mk('chu', { theme: f, stem: '括号里填几？　' + x.N + ' ÷ ' + B + ' = ' + x.q + '……' + x.r, ans: x.d, label: '括号里填', suffix: '。', sol: [s1, ['第 2 步', M + ' ÷ ' + x.q + ' = ' + x.d + '。'], ['验一验', '余数 ' + x.r + ' 比 ' + x.d + ' 小，' + eq(x) + ' ✓']], key: f + ':' + x.N + ',' + x.d })
    if (f === 'ren') return mk('chu', {
      theme: f, stem: x.N + ' ' + g[1] + g[0] + '平均分给几' + g[2] + '，每人分到 ' + x.q + ' ' + g[1] + '，还剩 ' + x.r + ' ' + g[1] + '不够再分。一共有几' + g[2] + '？', ans: x.d, unit: '个', label: '一共有', suffix: g[2] + '。',
      sol: [['第 1 步', '先算分掉了几' + g[1] + '：' + x.N + ' − ' + x.r + ' = ' + M + '（' + g[1] + '）。'], ['第 2 步', '每人 ' + x.q + ' ' + g[1] + '：' + M + ' ÷ ' + x.q + ' = ' + x.d + '（个）。'], ['验一验', '剩的 ' + x.r + ' ' + g[1] + '比 ' + x.d + ' 个人少，真的不够再分 ✓']], key: f + ':' + x.N + ',' + x.d + g[1]
    })
    if (f === 'mei') return mk('chu', {
      theme: f, stem: '一根绳子长 ' + x.N + ' 米，剪了 ' + x.q + ' 根一样长的跳绳，还剩 ' + x.r + ' 米。每根跳绳长几米？', ans: x.d, unit: '米', label: '每根跳绳长', suffix: '米。',
      sol: [['第 1 步', '先算用掉了几米：' + x.N + ' − ' + x.r + ' = ' + M + '（米）。'], ['第 2 步', '平均分成 ' + x.q + ' 根：' + M + ' ÷ ' + x.q + ' = ' + x.d + '（米）。']], key: f + ':' + x.N + ',' + x.d
    })
    /* 商不知道：除数是一位数，比余数大，又正好能分完，只有一个 */
    var can = [], i
    for (i = x.r + 1; i <= 9; i++) if (M % i === 0) can.push(i)
    if (can.length !== 1 || x.q < 3) return null
    var no = [], j
    for (j = x.r + 1; j <= 9; j++) if (j !== x.d) no.push(j)
    if (no.length > 4) return null
    return mk('chu', {
      theme: f, stem: f === 'yi' ? '除数是一位数，除数是几？　' + x.N + ' ÷ ' + B + ' = ' + B + '……' + x.r : '老师把 ' + x.N + ' 块饼干平均分给几个小朋友，还剩 ' + x.r + ' 块不够再分。小朋友不到 10 个，一共有几个？', ans: x.d, unit: f === 'yi' ? '' : '个', label: f === 'yi' ? '除数是' : '一共有', suffix: f === 'yi' ? '。' : '个小朋友。',
      sol: [s1, ['第 2 步', (f === 'yi' ? '除数' : '人数') + '要比余数 ' + x.r + ' 大，又不到 10' + (no.length ? '，只能从 ' + (x.r + 1) + ' 到 9 里找' : '，只能是 9') + '。'], ['第 3 步', M + ' ÷ ' + x.d + ' = ' + M / x.d + '，正好分完' + (no.length ? '；' + no.join('、') + ' 都不行' : '') + '。']], key: f + ':' + x.N + ',' + x.r
    })
  }

  var TOPIC = {
    id: 'yushu1',
    no: '01',
    stage: 'L2B',
    name: '有余数的除法',
    lesson: {
      v2: true,
      type: 'method',
      title: '有余数的除法 · 方法讲解',
      goal: '会算有余数的除法；知道余数一定比除数小；会倒过来求原来的数、求除数。',
      think: { q: '一个数除以 5 余 3，除以 6 也余 3。这个数最小是几？（不能是 3）', a: '33。减去余下的 3，剩下的除以 5、除以 6 都正好分完，最小是 5 × 6 = 30，30 + 3 = 33。' },
      sections: [
        { kind: 'hook', paras: ['14 个苹果，每 4 个装一袋，能装满 3 袋，还剩 2 个不够一袋。', '这 2 个就叫「余数」，写成 14 ÷ 4 = 3（袋）……2（个）。余数会不会是 5 呢？'], figHTML: U.rowsSVG([['', '(oooo)(oooo)(oooo) xx']]) },
        { kind: 'move', name: '余数一定比除数小', tip: '余数要是和除数一样大，就能再分一次。', steps: ['想口诀：积不超过被除数，又最接近它，就是商。', '被除数减去这个积，就是余数。', '看一眼：余数比除数小吗？问最大的余数，就是除数减 1。'], pitfall: '8 ÷ 3 = 1……5 不对，5 里面还有 1 个 3，应该是 2……2。', figHTML: U.rowsSVG([['没分完', '(ooo) xxxxx'], ['分完了', '(ooo)(ooo) xx']]), variants: ['shang', 'zui'] },
        { kind: 'move', name: '商乘除数，再加余数', tip: '求原来有多少：分走的加上剩下的。', steps: ['分走的 = 除数 × 商。', '再加上余数，就是被除数。'], pitfall: '别忘了加余数；也别把余数乘进去。', figHTML: U.rowsSVG([['', '(oooo)(oooo)(oooo)'], ['', 'xx', '4 × 3 + 2 = 14']]), variants: ['bei'] },
        { kind: 'move', name: '减去余数再除', tip: '把余下的拿走，剩下的就正好分完。', steps: ['被除数 − 余数。', '再除以商，就是除数。', '验一验：余数要比算出来的除数小。'], pitfall: '23 ÷ （　） = 3……2，不能直接拿 23 去除，要先算 23 − 2 = 21。', variants: ['chu'] },
        { kind: 'pick', rows: [['求商和余数，或者问最大、最小', '余数一定比除数小', ['shang', 'zui']], ['不知道原来有多少', '商乘除数，再加余数', ['bei']], ['不知道分给几人、每份几个', '减去余数再除', ['chu']]] },
        { kind: 'chant', chant: '余数要比除数小，不够再分才算好；求总数，乘完加，求除数，先减掉。' }
      ]
    },
    variants: [
      { id: 'shang', setting: 'vYs1Shang', label: '求商和余数', idea: '想除数的口诀，找积最接近又不超过被除数的，相减得余数，余数要比除数小。', gen: U.retry(genShang) },
      { id: 'zui', setting: 'vYs1Zui', label: '最大最小能是几', idea: '余数最大是除数减 1，最小是 1；倒过来，除数最小是余数加 1。', gen: U.retry(genZui) },
      { id: 'bei', setting: 'vYs1Bei', label: '求原来的数', idea: '分走的是除数乘商，再加上剩下的余数，就是原来的数。', gen: U.retry(genBei) },
      { id: 'chu', setting: 'vYs1Chu', label: '求除数', idea: '先从被除数里减去余数，剩下的正好分完，再除以商就是除数。', gen: U.retry(genChu) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '有余数的除法练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.yushu1 = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
