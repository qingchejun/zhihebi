/**
 * 知识点「余数的应用：进一和去尾」（二年级下 02，对照学而思秘籍 4 级第 2 讲例 4、5，练 9～18；拆题笔记 docs/l2/二下-02-余数的应用进一和去尾.md）。
 * 旧课「余数的应用（二）」翻新，id 不变。trap：先除，再看余下的怎么办——都要装下就多一份（jin）；不够一份就不算（qu）；最少余 1、最多差 1（duo）；有没有数上自己（zi）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkYushu2。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('yushu2', v, o) }
  /* 除数 k、商 q、余数 r */
  function kqr(s, lo) {
    var L1 = s.difficulty === 'L1', k = R(L1 ? 3 : 4, L1 ? 6 : 9), q = R(lo || 2, L1 ? 6 : 9), r = R(1, k - 1)
    return { k: k, q: q, r: r, T: k * q + r }
  }
  function P(a, b) { return a + ' + ' + b + ' = ' + (a + b) }
  var JIN = [
    { a: '同学去划船，每条船最多坐 ', b: ' 人。大家都要上船，至少要租几条船？', u: '人', c: '条', l: '至少要租', s: '条船。', y: '剩下的人也要上船', z: '一条船' },
    { a: '同学坐小客车去春游，每辆车最多坐 ', b: ' 人。至少要几辆车才能坐下所有人？', u: '人', c: '辆', l: '至少要', s: '辆车。', y: '剩下的人也要坐车', z: '一辆车' },
    { a: '同学去露营，每顶帐篷最多住 ', b: ' 人。至少要搭几顶帐篷才够住？', u: '人', c: '顶', l: '至少要搭', s: '顶帐篷。', y: '剩下的人也要有地方住', z: '一顶帐篷' },
    { t: 1, a: '个鸡蛋，每个盒子最多装 ', b: ' 个。要全部装进盒子，至少要几个盒子？', u: '个', c: '个', l: '至少要', s: '个盒子。', y: '剩下的鸡蛋也要装进盒子', z: '一个盒子' },
    { t: 1, a: '张照片，相册每页最多放 ', b: ' 张。全部放好，至少要用几页？', u: '张', c: '页', l: '至少要用', s: '页。', y: '剩下的照片也要放进去', z: '一页' },
    { t: 1, a: '页的故事书，乐乐每天看 ', b: ' 页。他第几天能看完？', u: '页', c: '天', l: '第', s: '天能看完。', y: '剩下的几页也要看', z: '一天', p: '一本 ' }
  ]
  function genJin(s) {
    var x = kqr(s), d = s.difficulty, f = U.pick(d === 'L1' ? ['zhi'] : d === 'L2' ? ['zhi', 'he'] : ['he', 'kong', 'zui']), w = R(0, f === 'zhi' ? 5 : 2), c = JIN[w], a = x.q + 1
    var chu = x.T + ' ÷ ' + x.k + ' = ' + x.q + '（' + c.c + '）……' + x.r + '（' + c.u + '）。'
    var jia = ['第 2 步', c.y + '，再加' + c.z + '：' + x.q + ' + 1 = ' + a + '（' + c.c + '）。']
    if (f === 'zhi') return mk('jin', { theme: 'zhi' + w, stem: (c.t ? c.p || '有 ' : '有 ') + x.T + ' ' + (c.t ? '' : '个') + c.a + x.k + c.b, ans: a, unit: c.c, label: c.l, suffix: c.s, sol: [['第 1 步', chu], jia, ['小心陷阱', '答案不是 ' + x.q + '，余下的 ' + x.r + ' ' + c.u + '不能丢掉。']], key: 'zhi' + w + ':' + x.T + ',' + x.k })
    if (f === 'he') {
      var t = R(2, Math.min(5, x.T - 6)), S = x.T - t
      return mk('jin', { theme: f, stem: S + ' 个同学和 ' + t + ' 位老师一起' + (w === 0 ? '去划船，每条船最多坐 ' : w === 1 ? '坐小客车去春游，每辆车最多坐 ' : '去露营，每顶帐篷最多住 ') + x.k + ' 人。' + (w === 0 ? '至少要租几条船？' : w === 1 ? '至少要几辆车？' : '至少要搭几顶帐篷？'), ans: a, unit: c.c, label: c.l, suffix: c.s, sol: [['第 1 步', '老师也要算上，一共 ' + P(S, t) + '（人）。'], ['第 2 步', chu], ['第 3 步', jia[1]]], key: 'he' + w + ':' + [S, t, x.k] })
    }
    var kong = f === 'kong'
    return mk('jin', {
      theme: f, stem: x.T + ' 个同学去划船，每条船最多坐 ' + x.k + ' 人。租的船尽量少，先把前面的船都坐满，最后一条船' + (kong ? '上还空几个座位？' : '上坐了几人？'), ans: kong ? x.k - x.r : x.r, unit: kong ? '个' : '人', label: kong ? '还空' : '坐了', suffix: kong ? '个座位。' : '人。',
      sol: [['第 1 步', chu], ['第 2 步', '坐满 ' + x.q + ' 条，剩下的 ' + x.r + ' 人坐最后一条船。']].concat(kong ? [['第 3 步', '最后一条船空着 ' + x.k + ' − ' + x.r + ' = ' + (x.k - x.r) + '（个）座位。']] : [['小心陷阱', '最后一条船没坐满，不是 ' + x.k + ' 人。']]), key: f + ':' + x.T + ',' + x.k
    })
  }

  var QU = [
    { a: ' 米布做衣服，每件要用 ', u: '米', b: ' 米。最多能做几件？', c: '件', l: '最多能做', n: '布', no: '不够做一件' },
    { a: ' 元钱买本子，每本 ', u: '元', b: ' 元。最多能买几本？', c: '本', l: '最多能买', n: '钱', no: '不够买一本' },
    { a: ' 米彩带剪开扎礼盒，每个礼盒用 ', u: '米', b: ' 米。最多能扎几个礼盒？', c: '个', l: '最多能扎', s: '个礼盒。', n: '彩带', no: '不够扎一个' },
    { a: ' 朵花扎花束，每束要 ', u: '朵', b: ' 朵。最多能扎几束？', c: '束', l: '最多能扎', n: '花', no: '不够扎一束' },
    { a: ' 颗珠子穿手链，每条要 ', u: '颗', b: ' 颗。最多能穿几条？', c: '条', l: '最多能穿', n: '珠子', no: '不够穿一条' }
  ]
  function genQu(s) {
    var x = kqr(s), d = s.difficulty, f = U.pick(d === 'L1' ? ['zhi'] : d === 'L2' ? ['zhi', 'yong'] : ['yong', 'tao', 'cha']), w = R(0, 4), c = QU[w], suf = c.s || c.c + '。'
    var chu = x.T + ' ÷ ' + x.k + ' = ' + x.q + '（' + c.c + '）……' + x.r + '（' + c.u + '）。', no = '剩下的 ' + x.r + ' ' + c.u + c.no + '，不能算。'
    if (f === 'zhi') return mk('qu', { theme: 'zhi' + w, stem: '用 ' + x.T + c.a + x.k + c.b, ans: x.q, unit: c.c, label: c.l, suffix: suf, sol: [['第 1 步', chu], ['第 2 步', no], ['小心陷阱', '不能加 1，加 1 就要 ' + x.k * (x.q + 1) + ' ' + c.u + '，不够用。']], key: 'zhi' + w + ':' + x.T + ',' + x.k })
    if (f === 'yong') {
      var y = R(3, 20), A = x.T + y
      return mk('qu', { theme: f, stem: '有 ' + A + ' ' + c.u + c.n + '，先用掉 ' + y + ' ' + c.u + '，剩下的' + { 米0: '做衣服，每件要用 ', 元1: '买本子，每本 ', 米2: '扎礼盒，每个礼盒用 ', 朵3: '扎花束，每束要 ', 颗4: '穿手链，每条要 ' }[c.u + w] + x.k + c.b, ans: x.q, unit: c.c, label: c.l, suffix: suf, sol: [['第 1 步', '先算剩下多少：' + A + ' − ' + y + ' = ' + x.T + '（' + c.u + '）。'], ['第 2 步', chu], ['第 3 步', no]], key: 'yong' + w + ':' + [A, y, x.k] })
    }
    if (f === 'cha') return mk('qu', { theme: f, stem: '乐乐有 ' + x.T + ' 元，每本漫画书 ' + x.k + ' 元，他想尽量多买。再有几元，就能多买一本？', ans: x.k - x.r, unit: '元', label: '再有', suffix: '元。', sol: [['第 1 步', x.T + ' ÷ ' + x.k + ' = ' + x.q + '（本）……' + x.r + '（元）。能买 ' + x.q + ' 本，剩 ' + x.r + ' 元。'], ['第 2 步', '再买一本要 ' + x.k + ' 元，已经有 ' + x.r + ' 元，还差 ' + x.k + ' − ' + x.r + ' = ' + (x.k - x.r) + '（元）。']], key: f + ':' + x.T + ',' + x.k })
    /* 配套：两样都要够 */
    var a = R(2, 5), b = R(2, 6), n = R(3, 8), m = n + R(1, 3), A2 = a * n + R(0, a - 1), B2 = b * m + R(0, b - 1)
    if (a === b || A2 === B2) return null
    var sw = U.rand() < 0.5, g = U.pick([['花瓶', '朵红花', '朵黄花', '插'], ['果盘', '个苹果', '个橘子', '放'], ['玩具车', '个轮子', '颗螺丝', '用']])
    if (g[0] === '玩具车' && !sw && a < 3) return null
    var N1 = sw ? B2 : A2, N2 = sw ? A2 : B2, k1 = sw ? b : a, k2 = sw ? a : b, q1 = Math.floor(N1 / k1), q2 = Math.floor(N2 / k2)
    function yu(N, k) { var q = Math.floor(N / k); return N + ' ÷ ' + k + ' = ' + q + (N % k ? '……' + N % k : '') }
    return mk('qu', {
      theme: f, stem: '每个' + g[0] + '要' + g[3] + ' ' + k1 + ' ' + g[1] + '和 ' + k2 + ' ' + g[2] + '。现在有 ' + N1 + ' ' + g[1] + '、' + N2 + ' ' + g[2] + '，最多能配好几个' + g[0] + '？', ans: n, unit: '个', label: '最多能配好', suffix: '个' + g[0] + '。',
      sol: [['第 1 步', '只看' + g[1].slice(1) + '：' + yu(N1, k1) + '，够配 ' + q1 + ' 个。'], ['第 2 步', '只看' + g[2].slice(1) + '：' + yu(N2, k2) + '，够配 ' + q2 + ' 个。'], ['第 3 步', '两样都要够，看少的那个，最多 ' + n + ' 个。']], key: f + ':' + [k1, k2, N1, N2]
    })
  }

  var FEN = [['糖', '颗'], ['饼干', '块'], ['贴纸', '张'], ['练习本', '本']]
  function lcm(a, b) { var i = a; while (i % b) i += a; return i }
  function genDuo(s) {
    var x = kqr(s), d = s.difficulty, f = U.pick(d === 'L1' ? ['tian', 'na', 'duo'] : d === 'L2' ? ['duo', 'shao', 'tian'] : ['shuang', 'shuang', 'duo', 'cha']), g = U.pick(FEN), u = g[1], T = x.k * x.q
    var chu = x.T + ' ÷ ' + x.k + ' = ' + x.q + '（' + u + '）……' + x.r + '（' + u + '）。'
    if (f === 'tian' || f === 'na') {
      var ti = f === 'tian'
      return mk('duo', { theme: f, stem: '把 ' + x.T + ' ' + u + g[0] + '平均分给 ' + x.k + ' 个小朋友，' + (ti ? '至少再添几' + u + '，才能正好分完？' : '至少拿走几' + u + '，才能正好分完？'), ans: ti ? x.k - x.r : x.r, unit: u, label: ti ? '至少再添' : '至少拿走', suffix: u + '。', sol: [['第 1 步', chu], ['第 2 步', ti ? '还多 ' + x.r + ' ' + u + '，凑够 ' + x.k + ' ' + u + '就能每人再分 1 ' + u + '。' : '把多出来的 ' + x.r + ' ' + u + '拿走，就正好分完。']].concat(ti ? [['第 3 步', x.k + ' − ' + x.r + ' = ' + (x.k - x.r) + '（' + u + '）。']] : []), key: f + ':' + x.T + ',' + x.k + u })
    }
    if (f === 'duo' || f === 'shao') {
      var mx = f === 'duo', y = mx ? x.k - 1 : 1
      return mk('duo', { theme: f, stem: '一些' + g[0] + '平均分给 ' + x.k + ' 个小朋友，每人分到 ' + x.q + ' ' + u + '，还有剩，但不够每人再分 1 ' + u + '。这些' + g[0] + '最' + (mx ? '多' : '少') + '有几' + u + '？', ans: T + y, unit: u, label: '最' + (mx ? '多' : '少') + '有', suffix: u + '。', sol: [['第 1 步', '分掉的：' + x.q + ' × ' + x.k + ' = ' + T + '（' + u + '）。'], ['第 2 步', mx ? '剩下的不够 ' + x.k + ' 人每人 1 ' + u + '，最多剩 ' + x.k + ' − 1 = ' + y + '（' + u + '）。' : '还有剩，最少剩 1 ' + u + '。'], ['第 3 步', T + ' + ' + y + ' = ' + (T + y) + '（' + u + '）。']], key: f + ':' + x.k + ',' + x.q + u })
    }
    if (f === 'cha') return mk('duo', { theme: f, stem: '一些' + g[0] + '平均分给 ' + x.k + ' 个小朋友，每人分到 ' + x.q + ' ' + u + '，还有剩，但不够每人再分 1 ' + u + '。这些' + g[0] + '有几种可能的' + u + '数？', ans: x.k - 1, unit: '种', label: '有', suffix: '种可能。', sol: [['想一想', '剩下的比 ' + x.k + ' 少，又不是 0，可能剩 1 到 ' + (x.k - 1) + ' ' + u + '。'], ['数一数', '最少 ' + T + ' + 1 = ' + (T + 1) + '，最多 ' + T + ' + ' + (x.k - 1) + ' = ' + (T + x.k - 1) + '，一共 ' + (x.k - 1) + ' 种。']], key: f + ':' + x.k + ',' + x.q + u })
    var a = R(3, 9), b = R(3, 9), r = R(1, Math.min(a, b) - 1), L = lcm(a, b), N = L + r, hi = (Math.floor(N / 10) + 1) * 10
    if (a >= b || L === b && L < 12 || L > 72 || hi > 2 * L + r) return null
    var li = []; for (var i = b; i <= L; i += b) li.push(i + r)
    return mk('duo', { theme: f, stem: '一篮鸡蛋不到 ' + hi + ' 个，比 ' + Math.max(a, b) + ' 个多。' + a + ' 个 ' + a + ' 个地数，最后剩 ' + r + ' 个；' + b + ' 个 ' + b + ' 个地数，最后也剩 ' + r + ' 个。这篮鸡蛋有几个？', ans: N, unit: '个', label: '有', suffix: '个。', sol: [['第 1 步', '先拿走剩下的 ' + r + ' 个，剩下的 ' + a + ' 个一数、' + b + ' 个一数都正好数完。'], ['第 2 步', '从 ' + b + ' 的口诀里找能被 ' + a + ' 分完的：' + li.map(function (z) { return z - r }).join('、') + '，' + L + ' ÷ ' + a + ' = ' + L / a + '，找到了。'], ['第 3 步', '把拿走的加回来：' + L + ' + ' + r + ' = ' + N + '（个）。']], key: f + ':' + [a, b, r] })
  }

  function genZi(s) {
    var x = kqr(s), d = s.difficulty, f = U.pick(d === 'L1' ? ['liu', 'dou'] : d === 'L2' ? ['dou', 'shi', 'liu'] : ['shi', 'shisheng', 'dou', 'lai']), A = U.pick(U.NAMES), g = U.pick(FEN), u = g[1], k = x.k
    var chu = function (y) { return x.T + ' ÷ ' + k + ' = ' + x.q + '（' + y + '）……' + x.r + '（' + y + '）。' }
    if (f === 'liu') return mk('zi', { theme: f, stem: A + '把 ' + x.T + ' ' + u + g[0] + '平均分给 ' + k + ' 个同学，每人分得一样多，自己先不要；剩下不够分的，' + U.pron(A) + '自己留着。' + A + '留了几' + u + '？', ans: x.r, unit: u, label: '留了', suffix: u + '。', sol: [['想一想', A + '不在这 ' + k + ' 个人里，只拿剩下的。'], ['列算式', chu(u)], ['看余数', '留下的就是余数 ' + x.r + ' ' + u + '。']], key: f + ':' + x.T + ',' + k + u })
    if (f === 'dou') {
      var w = U.pick([['块玻璃', '擦', '块'], ['张桌子', '擦', '张'], ['棵小树', '浇', '棵']])
      return mk('zi', { theme: f, stem: k + ' 个同学一起' + (w[1] === '擦' ? '擦' : '给') + ' ' + x.T + ' ' + w[0] + (w[1] === '擦' ? '' : '浇水') + '，先平均分，剩下不够分的都由组长' + A + '来' + w[1] + '。' + A + '也是这 ' + k + ' 个人里的，' + U.pron(A) + '一共' + w[1] + '几' + w[2] + '？', ans: x.q + x.r, unit: w[2], label: '一共' + w[1], suffix: w[2] + '。', sol: [['第 1 步', chu(w[2])], ['第 2 步', A + '自己分到 ' + x.q + ' ' + w[2] + '，还要加上剩下的 ' + x.r + ' ' + w[2] + '：' + P(x.q, x.r) + '（' + w[2] + '）。'], ['小心陷阱', '别只算剩下的 ' + x.r + ' ' + w[2] + '，' + U.pron(A) + '自己那份也要' + w[1] + '。']], key: f + ':' + x.T + ',' + k + w[2] })
    }
    if (f === 'lai') { /* 又来了一个人 */
      var k2 = k + 1, q2 = Math.floor(x.T / k2), r2 = x.T % k2
      if (k2 > 9 || !r2) return null
      return mk('zi', { theme: f, stem: A + '和 ' + (k - 1) + ' 个好朋友平均分 ' + x.T + ' ' + u + g[0] + '。正要分，又来了 1 个好朋友，大家一起平均分。每人分到几' + u + '？', ans: q2, unit: u, label: '每人分到', suffix: u + '。', sol: [['第 1 步', '先数一共几人：' + A + ' 1 人，好朋友 ' + (k - 1) + ' 人，又来 1 人，1 + ' + (k - 1) + ' + 1 = ' + k2 + '（人）。'], ['第 2 步', x.T + ' ÷ ' + k2 + ' = ' + q2 + '（' + u + '）……' + r2 + '（' + u + '）。'], ['小心陷阱', A + '自己也要分，别漏了' + U.pron(A) + '。']], key: f + ':' + x.T + ',' + k + u })
    }
    var sh = f === 'shisheng'
    return mk('zi', { theme: f, stem: '老师和 ' + (k - 1) + ' 个同学一起，平均分 ' + x.T + ' ' + u + g[0] + '，老师也要分。' + (sh ? '分完还剩几' + u + '？' : '每人分到几' + u + '？'), ans: sh ? x.r : x.q, unit: u, label: sh ? '还剩' : '每人分到', suffix: u + '。', sol: [['第 1 步', '老师也算一个，一共 ' + (k - 1) + ' + 1 = ' + k + '（人）。'], ['第 2 步', chu(u)], ['小心陷阱', '除以 ' + (k - 1) + ' 就把老师漏掉了。']], key: f + ':' + x.T + ',' + k + u })
  }

  var TOPIC = {
    id: 'yushu2',
    no: '02',
    stage: 'L2B',
    name: '余数的应用：进一和去尾',
    lesson: {
      v2: true,
      type: 'trap',
      title: '余数的应用：进一和去尾 · 方法讲解',
      goal: '算出商和余数以后，会看余下的该怎么办：加一份、不算，还是归别人。',
      think: { q: '一条船最多坐 6 人，来回要有 1 个人划船。25 个人过河，船要过几次河才能把大家都送到对岸？（只数去的次数）', a: '5 次。每次去 6 人，要有 1 人划回来，只送过去 5 人；最后一次 6 人都不用回来。25 − 6 = 19，19 ÷ 5 = 3……4，还要 4 次，再加最后一次，一共 5 次。' },
      sections: [
        { kind: 'hook', paras: ['14 个同学去划船，每条船最多坐 4 人。14 ÷ 4 = 3……2，租 3 条船行不行？', '14 米布做衣服，每件 4 米。14 ÷ 4 = 3……2，能做 4 件吗？算式一样，答案却不一样。'], figHTML: U.rowsSVG([['3 条船', '(oooo)(oooo)(oooo) xx']]) },
        { kind: 'move', name: '都要装下，就多一份', tip: '剩下 1 个人，也要一条船。', steps: ['先除，算出商和余数。', '剩下的也要有地方去，商 + 1。', '问最后一条空几个座位：每条坐几人 − 余数。'], pitfall: '只写商，剩下的几个人就没船坐了。', figHTML: U.rowsSVG([['4 条船', '(oooo)(oooo)'], ['', '(oooo)(oodd)']]), variants: ['jin'] },
        { kind: 'move', role: 'trap', name: '不够一份，就不算', tip: '剩下的布不够做一件，加 1 就错了。', steps: ['先除，算出商和余数。', '问「最多能做几件」，余下的不够一件，只看商。', '两样东西配一套：分别算，看少的那个。'], pitfall: '看到余数就加 1 是错的，要想一想剩下的够不够一份。', figHTML: U.rowsSVG([['3 件', '(oooo)(oooo)'], ['', '(oooo) xx']]), variants: ['qu'] },
        { kind: 'move', name: '最少剩 1，最多差 1', tip: '还有剩，又不够每人再分 1 个。', steps: ['先算分掉了多少：每人几个 × 几人。', '最少：剩 1 个；最多：剩的比人数少 1。', '要正好分完：拿走余数，或者添上「人数 − 余数」。'], pitfall: '最多剩的不能和人数一样，那样每人还能再分 1 个。', variants: ['duo'] },
        { kind: 'move', role: 'trap', name: '数一数，有没有算上自己', tip: '「老师和 6 个同学」是 7 个人。', steps: ['先数清楚一共几个人分。', '再除，算出商和余数。', '剩下的归谁：归组长，组长 = 自己那份 + 剩下的。'], pitfall: '自己不分、只留剩下的，才是只看余数。', variants: ['zi'] },
        { kind: 'pick', rows: [['至少要几条船、几个盒子', '都要装下，就多一份', ['jin']], ['最多能做几件、买几本', '不够一份，就不算', ['qu']], ['最多、最少有几个，再添几个', '最少剩 1，最多差 1', ['duo']], ['老师和同学一起分，剩下的归谁', '数一数，有没有算上自己', ['zi']]] },
        { kind: 'chant', chant: '先除再看余下的：人要上船多一条，布不够做就不要；自己别忘数进去，剩的归谁问清楚。' }
      ]
    },
    variants: [
      { id: 'jin', setting: 'vYs2Jin', label: '都要装下（多一份）', idea: '余下的也要有船坐、有盒子装，所以商要再加 1。', lessonOk: function (q) { return /^zhi/.test(q.theme) || q.theme === 'kong' }, gen: U.retry(genJin) },
      { id: 'qu', setting: 'vYs2Qu', label: '不够一份不算', idea: '余下的不够做一件、买一本，不能算，只看商；配套看少的那样。', lessonOk: function (q) { return /^zhi/.test(q.theme) || q.theme === 'tao' }, gen: U.retry(genQu) },
      { id: 'duo', setting: 'vYs2Duo', label: '最多最少有几个', idea: '余数最少是 1，最多比人数少 1；要正好分完，就拿走余数或者补上差的。', gen: U.retry(genDuo) },
      { id: 'zi', setting: 'vYs2Zi', label: '有没有算上自己', idea: '先数清楚一共几个人分，再除；剩下的归谁，就给谁加上。', gen: U.retry(genZi) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '余数的应用：进一和去尾练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.yushu2 = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
