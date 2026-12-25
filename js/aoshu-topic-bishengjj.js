/**
 * 知识点「必胜策略（进阶）」（二年级下 30，对照学而思秘籍 4 级第 20 讲例 6，练 15、16、巅，大白本二年级第 9 讲第 14 题；拆题笔记 docs/l2/二下-30-必胜策略进阶.md）。
 * method 三招，接「必胜策略」：只能拿几个固定的数，找出凑得成的一组（te）；两堆留一样多（dui）；凑不成一组就从头标输赢（biao）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkBishengjj。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('bishengjj', v, o) }
  var TH = [['小棒', '根'], ['棋子', '颗'], ['小球', '个'], ['糖', '颗']]
  function says(S, u) { return S.map(function (x) { return x + ' ' + u }).join('、').replace(/、([^、]*)$/, '或 $1') }
  /* W[n] = 还剩 n 个、轮到你，能赢的拿法；lose = 拿最后一个算输 */
  function solve(n, S, lose) { var W = [lose ? [0] : []]; for (var i = 1; i <= n; i++) W.push(S.filter(function (k) { return k <= i && !W[i - k].length })); return W }

  /* ---------- 第一招：固定的几个数，凑一组 ---------- */
  var SETS = [[2, [1, 3]], [2, [1, 3, 5]], [2, [1, 5]], [2, [1, 3, 7]], [3, [1, 2, 4]], [3, [1, 2, 5]], [3, [1, 2, 7]], [3, [1, 2, 4, 8]], [3, [1, 2, 4, 5]], [6, [2, 4]], [6, [2, 4, 8]], [6, [2, 4, 10]], [9, [3, 6]], [15, [5, 10]]]
  function genTe(s) {
    var d = s.difficulty, z = U.pick(d === 'L1' ? SETS.slice(0, 7) : d === 'L2' ? SETS.slice(1, 12) : SETS.slice(4)), g = z[0], S = z[1], t = U.pick(TH), u = t[1], st = S[0] === 1 ? 1 : S[0], n = d === 'L1' ? R(8, 20) : d === 'L2' ? R(15, 40) : R(30, 99), f = g === 2 ? 'huo' : U.pick(['ji', 'ji', 'huo', 'gen'])
    if (n % st || n < 2 * g || n < S[S.length - 1]) return null
    function pair(a) { return S.filter(function (b) { return (a + b) % g === 0 })[0] }
    var how = ['找一组', '对方' + S.map(function (a) { return '拿 ' + a + '，你拿 ' + pair(a) }).join('；') + '，合起来都是 ' + g + ' 的倍数。'], r = n % g, q = Math.floor(n / g), fen = ['分一分', n + ' ÷ ' + g + ' = ' + q + (r ? '……' + r : '，没有余数') + '。'], head = '有 ' + n + ' ' + u + t[0] + '，两人轮流拿，每次只能拿 ' + says(S, u) + '，谁拿到最后一' + u + '谁赢。'
    if (f === 'huo') {
      if (r && U.rand() < 0.5) return null
      return mk('te', { theme: f, stem: head + '你想一定赢，应该先拿还是后拿？', ans: r ? '先拿' : '后拿', label: '应该', suffix: '。', sol: [how, fen, r ? ['先拿', '你先拿 ' + S.filter(function (b) { return (n - b) % g === 0 })[0] + ' ' + u + '，剩下的是 ' + g + ' 的倍数，以后对方拿几，你就拿它的伴。'] : ['后拿', n + ' 已经是 ' + g + ' 的倍数，让对方先拿，他拿几' + u + '，你就拿它的伴。']], key: f + ':' + [n, S] + t[0] })
    }
    if (f === 'ji') {
      if (!r) return null; var k = S.filter(function (b) { return b <= n && (n - b) % g === 0 }), a = k[0]
      return mk('te', { theme: f, stem: head + '你先拿，想一定赢，第一次' + (k.length > 1 ? '最少' : '') + '要拿几' + u + '？', ans: a, unit: u, label: '第一次' + (k.length > 1 ? '最少' : '') + '拿', suffix: u + '。', sol: [how, fen, ['留下倍数', '先拿 ' + a + ' ' + u + '，剩 ' + n + ' − ' + a + ' = ' + (n - a) + '（' + u + '），正好是 ' + g + ' 的倍数。']], key: f + ':' + [n, S] + t[0] })
    }
    /* 对方先拿几个：只挑他拿得了、你也接得上的（总数 6 时不能让他拿 7） */
    n -= r; var o = U.pick(S.filter(function (a) { return S.some(function (b) { return (a + b) % g === 0 && a + b <= n }) })), m = S.filter(function (b) { return (o + b) % g === 0 && o + b <= n }), h2 = '有 ' + n + ' ' + u + t[0] + '，两人轮流拿，每次只能拿 ' + says(S, u) + '，谁拿到最后一' + u + '谁赢。'
    return mk('te', { theme: f, stem: h2 + '你让对方先拿，他拿了 ' + o + ' ' + u + '。你想一定赢，' + (m.length > 1 ? '最少' : '') + '该拿几' + u + '？', ans: m[0], unit: u, label: (m.length > 1 ? '最少' : '') + '该拿', suffix: u + '。', sol: [how, ['看总数', n + ' 是 ' + g + ' 的倍数，每次都要给对方留下 ' + g + ' 的倍数。'], ['现在', '对方拿 ' + o + '，你拿 ' + m[0] + '，合起来 ' + (o + m[0]) + '，剩 ' + (n - o - m[0]) + ' ' + u + '。']], key: f + ':' + [n, S, o] + t[0] })
  }

  /* ---------- 第二招：两堆留一样多 ---------- */
  function board(w, h) {
    var c = 13, s = ''
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) s += '<rect class="ge" x="' + (1 + x * c) + '" y="' + (1 + y * c) + '" width="' + c + '" height="' + c + '" fill="' + (x === w - 1 && y === h - 1 ? '#ccc' : '#fff') + '" stroke="#000" stroke-width="0.9"/>'
    return U.svgBox(w * c + 2, h * c + 2, 'fig-e3', 1.75, s + '<circle cx="' + (1 + c / 2) + '" cy="' + (1 + c / 2) + '" r="4.3" fill="#000"/>')
  }
  function genDui(s) {
    var d = s.difficulty, f = U.pick(d === 'L1' ? ['cha', 'cha', 'gen'] : d === 'L2' ? ['cha', 'qi', 'huo'] : ['qi', 'san', 'cha', 'huo']), hi = d === 'L1' ? 12 : d === 'L2' ? 20 : 40, a = R(3, hi), b = R(3, hi), t = U.pick(TH), u = t[1], rule = '两人轮流拿，每次只能从一堆里拿，拿几' + u + '都行（至少 1 ' + u + '），谁拿到最后一' + u + '谁赢。', da = a > b ? '一' : '二'
    if (f === 'cha') { if (a === b) return null; return mk('dui', { theme: f, stem: '有两堆' + t[0] + '，第一堆 ' + a + ' ' + u + '，第二堆 ' + b + ' ' + u + '。' + rule + '你先拿，想一定赢，第一次要从多的那堆拿几' + u + '？', ans: Math.abs(a - b), unit: u, label: '要拿', suffix: u + '。', sol: [['留一样多', '从第' + da + '堆拿走多出来的：' + Math.max(a, b) + ' − ' + Math.min(a, b) + ' = ' + Math.abs(a - b) + '（' + u + '），两堆都是 ' + Math.min(a, b) + ' ' + u + '。'], ['以后', '对方从一堆拿几' + u + '，你就从另一堆拿几' + u + '，总是留一样多，最后一' + u + '归你。']], key: f + ':' + [a, b] + t[0] }) }
    if (f === 'gen') { var k = R(1, a - 1); return mk('dui', { theme: f, stem: '有两堆' + t[0] + '，每堆都是 ' + a + ' ' + u + '。' + rule + '对方先拿，从第一堆拿走一些以后，第一堆还剩 ' + (a - k) + ' ' + u + '。你想一定赢，该从第二堆拿几' + u + '？', ans: k, unit: u, label: '该拿', suffix: u + '。', sol: [['留一样多', '对方拿了 ' + a + ' − ' + (a - k) + ' = ' + k + '（' + u + '）。'], ['学着拿', '你也从第二堆拿 ' + k + ' ' + u + '，两堆又一样多了。']], key: f + ':' + [a, k] + t[0] }) }
    if (f === 'huo') { if (U.rand() < 0.5) b = a; return mk('dui', { theme: f, stem: '有两堆' + t[0] + '，第一堆 ' + a + ' ' + u + '，第二堆 ' + b + ' ' + u + '。' + rule + '你想一定赢，应该先拿还是后拿？', ans: a === b ? '后拿' : '先拿', label: '应该', suffix: '。', sol: [['比一比', a === b ? '两堆已经一样多。' : '两堆不一样多，先从第' + da + '堆拿走 ' + Math.abs(a - b) + ' ' + u + '，就一样多了。'], ['所以', a === b ? '让对方先拿，他从一堆拿几' + u + '，你就从另一堆拿几' + u + '。' : '你先拿，以后每次都给对方留一样多。']], key: f + ':' + [a, b] + t[0] }) }
    if (f === 'san') { a = R(2, 15); b = R(1, 15); if (a === b || (a ^ b) < a) return null; var L = U.shuffled([a, a, b]), w = L.indexOf(b); return mk('dui', { theme: f, stem: '有三堆' + t[0] + '，分别是 ' + L.join(' ' + u + '、') + ' ' + u + '。' + rule + '你先拿，想一定赢，第一次要拿几' + u + '？', ans: b, unit: u, label: '第一次拿', suffix: u + '。', sol: [['找一样的', '有两堆都是 ' + a + ' ' + u + '，多出第' + '一二三'.charAt(w) + '堆。'], ['拿走多的一堆', '把 ' + b + ' ' + u + '的这堆全拿走，剩下的两堆一样多。'], ['以后', '对方从一堆拿几' + u + '，你就从另一堆拿几' + u + '。']], key: f + ':' + L + t[0] }) }
    var W = R(4, d === 'L2' ? 9 : 14), H = R(3, 8); if (W === H) return null
    return mk('dui', { theme: f, stem: '棋子在左上角的格子里。两人轮流走，每次只能往右或者往下直走，走几格都行（至少 1 格），谁走到右下角的灰格子谁赢。你先走，想一定赢，第一步要走几格？', fig: board(W, H), ans: Math.abs(W - H), unit: '格', label: '第一步走', suffix: '格。', sol: [['看成两堆', '到灰格子，往右还有 ' + (W - 1) + ' 格，往下还有 ' + (H - 1) + ' 格，就像两堆。'], ['留一样多', '往' + (W > H ? '右' : '下') + '走 ' + (Math.max(W, H) - 1) + ' − ' + (Math.min(W, H) - 1) + ' = ' + Math.abs(W - H) + '（格），往右和往下剩的就一样多。'], ['以后', '对方往一个方向走几格，你就往另一个方向走几格。']], key: f + ':' + [W, H] })
  }

  /* ---------- 第三招：从头标输赢 ---------- */
  function marks(W, n, cls) {
    var c = 17, h = 14, s = '', rows = Math.ceil(n / 10)
    for (var i = 1; i <= n; i++) { var x = 1 + (i - 1) % 10 * c, y = 1 + Math.floor((i - 1) / 10) * (2 * h + 5), w = W[i].length; s += '<rect x="' + x + '" y="' + y + '" width="' + c + '" height="' + h + '" fill="#fff" stroke="#000" stroke-width="0.9"/><rect x="' + x + '" y="' + (y + h) + '" width="' + c + '" height="' + h + '" fill="' + (w ? '#fff' : '#ccc') + '" stroke="#000" stroke-width="0.9"/><text x="' + (x + c / 2) + '" y="' + (y + 10.5) + '" font-size="10" text-anchor="middle">' + i + '</text><text x="' + (x + c / 2) + '" y="' + (y + h + 10.5) + '" font-size="10" text-anchor="middle">' + (w ? '赢' : '输') + '</text>' }
    return U.svgBox(Math.min(n, 10) * c + 2, rows * (2 * h + 5), cls || 'fig-e2', 1.35, s)
  }
  var BS = [[1, 4], [1, 3, 4], [1, 4, 5], [1, 3, 6], [1, 2, 6], [1, 3, 4, 6], [1, 5, 6], [1, 2, 3, 8]]
  function genBiao(s) {
    var d = s.difficulty, S = U.pick(BS.slice(0, d === 'L1' ? 4 : 8)), n = d === 'L1' ? R(5, 10) : d === 'L2' ? R(8, 15) : R(12, 20), lose = d === 'L3' && U.rand() < 0.4, W = solve(n, S, lose), t = U.pick(TH), u = t[1], f = U.pick(['ji', 'ji', 'huo', 'shu']), bad = [], i, k = W[n]
    for (i = 1; i <= n; i++) if (!W[i].length) bad.push(i)
    var rule = '两人轮流拿' + t[0] + '，每次只能拿 ' + says(S, u) + '，谁拿到最后一' + u + '谁' + (lose ? '输' : '赢') + '。', how = [['从头标', '从还剩 1 ' + u + '标起：拿一次能给对方留下「输」的，标「赢」；怎么拿都给对方留下「赢」的，标「输」' + (lose ? '（剩 1 ' + u + '只好拿走，是输）' : '（一次能拿完也是赢）') + '。'], ['标「输」的', bad.join('、') + '。']], pic = marks(W, n)
    if (f === 'shu') { if (bad.length < 2) return null; return mk('biao', { theme: f, stem: rule + '从还剩 1 ' + u + '到还剩 ' + n + ' ' + u + '，轮到谁拿谁一定输的有几种？（对方不会拿错）', ans: bad.length, unit: '种', label: '有', suffix: '种。', work: '标一标', rows: 2, sol: how, dia: pic, key: f + lose + ':' + [n, S] + t[0] }) }
    if (f === 'huo') { if (k.length && U.rand() < 0.6) return null; return mk('biao', { theme: f, stem: '有 ' + n + ' ' + u + t[0] + '。' + rule + '你想一定赢，应该先拿还是后拿？', ans: k.length ? '先拿' : '后拿', label: '应该', suffix: '。', work: '标一标', rows: 2, sol: how.concat([['看 ' + n, n + ' 标的是「' + (k.length ? '赢' : '输') + '」，' + (k.length ? '先拿的人赢，所以先拿。' : '先拿的人输，所以让对方先拿。')]]), dia: pic, key: f + lose + ':' + [n, S] + t[0] }) }
    if (k.length !== 1) return null
    return mk('biao', { theme: f, stem: '还剩 ' + n + ' ' + u + t[0] + '，轮到你拿。' + rule + '你想一定赢，这次该拿几' + u + '？', ans: k[0], unit: u, label: '该拿', suffix: u + '。', work: '标一标', rows: 2, sol: how.concat([['给对方留「输」', '拿 ' + k[0] + ' ' + u + '，剩 ' + n + ' − ' + k[0] + ' = ' + (n - k[0]) + '（' + u + '），' + (n - k[0] ? '正好标着「输」。' : '你拿完了，赢。')]]), dia: pic, key: f + lose + ':' + [n, S] + t[0] })
  }

  var TOPIC = {
    id: 'bishengjj',
    no: '30',
    stage: 'L2B',
    name: '必胜策略（进阶）',
    lesson: {
      v2: true,
      type: 'method',
      title: '必胜策略（进阶） · 方法讲解',
      goal: '会给几个固定的数找一组；会玩两堆，每次留一样多；凑不成一组的，会从头标输赢。',
      think: { q: '15 根小棒摆成一排，两人轮流拿，每次拿 1 根，或者拿挨着的 2 根（中间不能有空），谁拿到最后一根谁赢。你先拿，怎么赢？', a: '先拿正中间的 1 根，左边 7 根、右边 7 根，一样多。以后对方在一边怎么拿，你就在另一边照样拿，最后一根一定归你。' },
      sections: [
        { kind: 'hook', paras: ['「必胜策略」学过：每次最多拿几个，就用 1 加几凑成一组。', '要是只能拿 2 根、4 根或 8 根呢？对方拿 2，你拿 4；对方拿 4，你拿 2；对方拿 8，你拿几？'], figHTML: U.rowsSVG([['2 + 4', 'xx oooo'], ['4 + 2', 'xxxx oo'], ['8 + 4', 'xxxxxxxx oooo']]) },
        { kind: 'move', name: '给每个数找个伴', tip: '两个人合起来，总是同一个数的倍数。', steps: ['试一试：对方拿每一种，你拿几能凑成同一个数的倍数。', '总数是这个数的倍数：让对方先拿。', '不是倍数：你先拿，留下倍数给对方。'], pitfall: '不用每次凑得一样多，凑成 6 或者 12，都是 6 的倍数。', variants: ['te'] },
        { kind: 'move', name: '两堆，留一样多', tip: '对方拿这堆，你就拿那堆，拿一样多。', steps: ['两堆不一样多：先拿走多出来的。', '两堆一样多：让对方先拿。', '以后对方拿几个，你在另一堆也拿几个。', '走棋子也一样：往右几格、往下几格，就是两堆。'], pitfall: '棋子已经站着的那一格不算。', figHTML: board(6, 4), variants: ['dui'] },
        { kind: 'move', name: '从头标输赢', tip: '从剩 1 个想起，一个一个往后标。', steps: ['画一排格子，从还剩 1 个标起。', '拿一次能留下「输」给对方，标「赢」。', '怎么拿，对方都是「赢」，标「输」。', '轮到你时，挑一个能留下「输」的拿法。'], pitfall: '「输」「赢」说的是轮到拿的那个人。', figHTML: marks(solve(8, [1, 4]), 8, 'fig-e1'), variants: ['biao'] },
        { kind: 'pick', rows: [['只能拿几个固定的数，能凑成一组', '给每个数找个伴', ['te']], ['有两堆，或者棋子往右往下走', '两堆，留一样多', ['dui']], ['凑不成一组，个数又不多', '从头标输赢', ['biao']]] },
        { kind: 'chant', chant: '固定的数找个伴，两堆总留一样多；凑不成组从头标，输的留给对方挑。' }
      ]
    },
    variants: [
      { id: 'te', setting: 'vBjTe', label: '只能拿几个固定的数', idea: '对方拿哪个数，你都能拿一个数和它凑成同一个数的倍数，就留倍数给他。', gen: U.retry(genTe) },
      { id: 'dui', setting: 'vBjDui', label: '两堆留一样多', idea: '先拿走多出来的，让两堆一样多，以后对方拿几个，你在另一堆拿几个。', lessonOk: function (q) { return q.theme === 'cha' }, gen: U.retry(genDui) },
      { id: 'biao', setting: 'vBjBiao', label: '从头标输赢', idea: '从还剩一个标起，能给对方留下输的就是赢，不能的就是输。', gen: U.retry(genBiao) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '必胜策略（进阶）练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.bishengjj = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
