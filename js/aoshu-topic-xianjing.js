/**
 * 知识点「趣味陷阱题」（trap：一个方法 + 三个陷阱，2026-12-23 换新版讲解页；笔记 docs/xes-1ji/老课重做-等量代换和趣味陷阱题.md）：
 *   方法 先圈问题，再划捣乱的数（extra，题里有用不上的数）；
 *   陷阱一 一起长大，差不变（age）；陷阱二 分东西别忘了自己（share）；陷阱三 吹灭的留下来（candle）。
 * 「数上老师、司机」「碰杯」「一起做时间不变」「搬来搬去」在「趣味陷阱题（补充）」，这里不出。
 * key = 题型:形式:全部参数，tools/check-aoshu-gen.js 的 checkXianjing 从题干读数独立重算。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util

  /* 人名里的「哥哥、妹妹」本身带大小，比岁数会闹笑话（妹妹比哥哥大），这一课不用 */
  function names2() {
    return U.shuffled(U.NAMES.filter(function (n) { return n !== '哥哥' && n !== '妹妹' })).slice(0, 2)
  }
  function cap(d) { return d === 'L1' ? 20 : d === 'L2' ? 30 : 50 }
  function rep(n, k) { var a = []; for (var i = 0; i < k; i++) a.push(n); return a.join(' + ') }
  function pack(variant, form, o) {
    o.sol.push({ tag: '答', text: o.lab + ' ' + o.ans + ' ' + o.suf + '。' })
    return {
      topic: 'xianjing', variant: variant, theme: form, stem: o.stem, answer: o.ans, unit: o.unit,
      ansLabel: '答：' + o.lab, ansSuffix: o.suf + '。', diagramHTML: o.fig, solution: o.sol, key: variant + ':' + form + ':' + o.key.join(',')
    }
  }

  /* ---------- 图 ---------- */
  function f1(n) { return +n.toFixed(1) }
  function svg(W, H, style, s) { return '<svg style="' + style + '" viewBox="0 0 ' + f1(W) + ' ' + f1(H) + '" width="' + f1(W * 1.7) + '" height="' + f1(H * 1.7) + '">' + s + '</svg>' }
  function txt(x, y, s, size, a) { return '<text x="' + f1(x) + '" y="' + f1(y) + '" font-size="' + (size || 8) + '" text-anchor="' + (a || 'middle') + '">' + s + '</text>' }
  /* 蜡烛：前 n − m 支点着（到早上画成虚线，没了），后 m 支吹灭的留着 */
  function candlesSVG(n, m, style) {
    var u = 11, L = 40, W = L + n * u + 6, s = txt(4, 20, '晚上', 8, 'start') + txt(4, 48, '早上', 8, 'start')
    for (var i = 0; i < n; i++) {
      var x = L + (i + 0.5) * u, out = i >= n - m
      s += '<rect x="' + f1(x - 2.5) + '" y="11" width="5" height="14" fill="#fff" stroke="#000" stroke-width="1"/><path d="M' + f1(x) + ' 11V8.5" stroke="#000" stroke-width="0.9"/>'
      if (!out) s += '<path d="M' + f1(x) + ' 1.5C' + f1(x + 3.4) + ' 5 ' + f1(x + 2) + ' 8 ' + f1(x) + ' 8C' + f1(x - 2) + ' 8 ' + f1(x - 3.4) + ' 5 ' + f1(x) + ' 1.5Z" fill="#000"/>'
      s += out
        ? '<rect x="' + f1(x - 2.5) + '" y="39" width="5" height="14" fill="#fff" stroke="#000" stroke-width="1"/><path d="M' + f1(x) + ' 39V36.5" stroke="#000" stroke-width="0.9"/>'
        : '<rect x="' + f1(x - 2.5) + '" y="39" width="5" height="14" fill="none" stroke="#000" stroke-width="0.7" stroke-dasharray="1.5 1.5"/>'
    }
    return svg(W, 56, style, s)
  }
  /* 岁数条：今年和 x 年后各两条，多出来的那一截涂灰，两次一样长 */
  function ageSVG(A, B, a, b, x, style) {
    var k = 5.2, L = 58, W = L + (a + x) * k + 30, s = ''
    ;[['今年', a, b], [x + ' 年后', a + x, b + x]].forEach(function (r, i) {
      var y = 2 + i * 36
      s += txt(2, y + 17, r[0], 8, 'start') + txt(L - 3, y + 10, A, 7.5, 'end') + txt(L - 3, y + 24, B, 7.5, 'end')
      s += '<rect x="' + L + '" y="' + y + '" width="' + f1(r[1] * k) + '" height="11" fill="#fff" stroke="#000" stroke-width="1"/>'
      s += '<rect x="' + f1(L + r[2] * k) + '" y="' + y + '" width="' + f1((r[1] - r[2]) * k) + '" height="11" fill="#bbb" stroke="#000" stroke-width="1"/>'
      s += '<rect x="' + L + '" y="' + (y + 14) + '" width="' + f1(r[2] * k) + '" height="11" fill="#fff" stroke="#000" stroke-width="1"/>'
      s += txt(L + r[2] * k / 2, y + 8.6, r[1] + ' 岁', 7.5) + txt(L + r[2] * k / 2, y + 22.6, r[2] + ' 岁', 7.5) + txt(L + r[1] * k + 4, y + 8.6, '大 ' + (a - b), 7.5, 'start')
    })
    return svg(W, 66, style, s)
  }
  /* 一起分的人：第一个是自己（涂黑），头像下面写名字 */
  function peopleSVG(labels, per, style) {
    var u = 32, s = ''
    labels.forEach(function (t, i) {
      var x = 18 + i * u, fill = i ? '#fff' : '#000'
      s += '<circle cx="' + x + '" cy="7" r="5" fill="' + fill + '" stroke="#000" stroke-width="1.1"/><path d="M' + (x - 7) + ' 25Q' + x + ' 6 ' + (x + 7) + ' 25Z" fill="' + fill + '" stroke="#000" stroke-width="1.1"/>' + txt(x, 34, t, 7.5) + txt(x, 45, per, 8)
    })
    return svg(labels.length * u + 4, 48, style, s)
  }
  /* 题目怎么圈、怎么划：捣乱的数上画斜线，问题下面画圈 */
  function markSVG(style) {
    var s = txt(6, 13, '树上有 9 只小鸟，', 9, 'start') + txt(82, 13, '树下有 4 只小鸡。', 9, 'start') + txt(6, 31, '飞走 3 只小鸟，', 9, 'start') + txt(78, 31, '树上还剩几只小鸟？', 9, 'start')
    s += '<path d="M80 15L156 4" stroke="#000" stroke-width="1.3"/><ellipse cx="119" cy="28" rx="45" ry="9.5" fill="none" stroke="#000" stroke-width="1.3"/>'
    s += txt(84, 49, '9 − 3 = 6（只）', 9)
    return svg(168, 53, style, s)
  }

  /* ---------------- 方法：题里有用不上的数 ---------------- */
  function genExtra(s) {
    var d = s.difficulty || 'L1', M = cap(d)
    var form = U.pick(d === 'L1' ? ['bird', 'book', 'candy', 'rope'] : d === 'L2' ? ['bird', 'book', 'candy', 'rope', 'bus'] : ['book', 'candy', 'bus', 'bus', 'card', 'card'])
    var who = names2(), A = who[0], B = who[1]
    var lo = d === 'L1' ? 3 : 6
    var a = U.randInt(lo, M - 4), b = U.randInt(3, Math.floor(M / 2)), c = U.randInt(2, Math.floor(M / 2))
    var o, noise, used
    if (a === b || b === c || a === c) return null
    if (form === 'bird') {
      if (a + c > M) return null
      o = { stem: '树上有 ' + a + ' 只小鸟，树下有 ' + b + ' 只小鸡。又有 ' + c + ' 只小鸟飞到树上，现在树上有几只小鸟？', ans: a + c, unit: '只', lab: '现在树上有', suf: '只小鸟' }
      noise = '小鸡 ' + b + ' 只'; used = a + ' + ' + c
      o.ask = '树上有几只小鸟'
    } else if (form === 'book') {
      if (a - c < 2) return null
      o = { stem: '书架上有 ' + a + ' 本故事书和 ' + b + ' 本画册，借走了 ' + c + ' 本故事书。书架上还剩几本故事书？', ans: a - c, unit: '本', lab: '书架上还剩', suf: '本故事书' }
      noise = '画册 ' + b + ' 本'; used = a + ' − ' + c
      o.ask = '还剩几本故事书'
    } else if (form === 'candy') {
      if (a - c < 2) return null
      o = { stem: A + '有 ' + a + ' 颗糖，' + B + '有 ' + b + ' 颗糖。' + A + '吃了 ' + c + ' 颗，' + A + '还剩几颗糖？', ans: a - c, unit: '颗', lab: A + '还剩', suf: '颗糖' }
      noise = B + '有 ' + b + ' 颗'; used = a + ' − ' + c
      o.ask = A + '还剩几颗糖'
    } else if (form === 'rope') {
      if (a + b > M) return null
      o = { stem: a + ' 个男生和 ' + b + ' 个女生一起跳绳，每人跳了 ' + c + ' 下。一共有几个小朋友在跳绳？', ans: a + b, unit: '个', lab: '一共有', suf: '个小朋友在跳绳' }
      noise = '每人跳 ' + c + ' 下'; used = a + ' + ' + b
      o.ask = '有几个小朋友'
    } else if (form === 'bus') {
      var e = U.randInt(2, 12)
      if (a - c < 2 || a - c + e > M || e === c) return null
      o = { stem: b + ' 路公交车上有 ' + a + ' 个乘客，到站下去 ' + c + ' 个，又上来 ' + e + ' 个。现在车上有几个乘客？', ans: a - c + e, unit: '个', lab: '现在车上有', suf: '个乘客' }
      noise = b + ' 路是公交车的名字'; used = a + ' − ' + c + ' + ' + e
      o.ask = '车上有几个乘客'
      o.key = [a, b, c, e]
    } else {
      var y1 = U.randInt(6, 12), y2 = U.randInt(6, 12)
      if (a + c > M || y1 === y2) return null
      o = { stem: A + '今年 ' + y1 + ' 岁，有 ' + a + ' 张卡片；' + B + '今年 ' + y2 + ' 岁，有 ' + c + ' 张卡片。两人一共有几张卡片？', ans: a + c, unit: '张', lab: '两人一共有', suf: '张卡片' }
      noise = '两个岁数 ' + y1 + ' 和 ' + y2; used = a + ' + ' + c
      o.ask = '两人一共有几张卡片'
      o.key = [a, c, y1, y2]
    }
    o.key = o.key || [a, b, c]
    o.sol = [
      { tag: '想一想', text: '先圈问题：问的是' + o.ask + '。' },
      { tag: '小心陷阱', text: noise + '，和问题没关系，是来捣乱的，划掉。' },
      { tag: '列算式', text: used + ' = ' + o.ans + '（' + o.unit + '）。' }
    ]
    return pack('extra', form, o)
  }

  /* ---------------- 陷阱一：一起长大，差不变 ---------------- */
  function genAge(s) {
    var d = s.difficulty || 'L1'
    var form = U.pick(d === 'L1' ? ['later'] : d === 'L2' ? ['later', 'ago'] : ['mom', 'ago', 'reach', 'reach'])
    var who = names2(), A = who[0], B = who[1]
    var dif = U.randInt(d === 'L1' ? 1 : 2, d === 'L1' ? 6 : 8), b = U.randInt(d === 'L1' ? 3 : 5, 12), x = U.randInt(2, 10)
    if (form === 'mom') {
      A = '妈妈'; b = U.randInt(5, 9)
      var a0 = U.randInt(28, 39)
      if (a0 % 10 < b % 10) return null // 不出退位减，这一课考的是审题
      dif = a0 - b
    }
    var a = b + dif, o
    var now = '今年' + A + ' ' + a + ' 岁，' + B + ' ' + b + ' 岁。'
    if (form === 'reach') {
      var t = b + x
      return pack('age', form, {
        stem: now + '等' + B + ' ' + t + ' 岁的时候，' + A + '几岁？', ans: t + dif, unit: '岁', lab: A, suf: '岁', key: [a, b, x],
        sol: [
          { tag: '想一想', text: '两人一起长大，' + A + '永远比' + B + '大 ' + a + ' − ' + b + ' = ' + dif + '（岁）。' },
          { tag: '列算式', text: B + ' ' + t + ' 岁时，' + A + '：' + t + ' + ' + dif + ' = ' + (t + dif) + '（岁）。' },
          { tag: '小心陷阱', text: B + '长大了，' + A + '也在长大，不会还是 ' + a + ' 岁。' }
        ]
      })
    }
    if (form === 'ago') {
      if (x >= b - 1) return null
      o = { stem: now + x + ' 年以前，' + A + '比' + B + '大几岁？', when: x + ' 年以前', a2: a - x, b2: b - x }
    } else o = { stem: now + x + ' 年以后，' + A + '比' + B + '大几岁？', when: x + ' 年以后', a2: a + x, b2: b + x }
    o.ans = dif; o.unit = '岁'; o.lab = A + '比' + B + '大'; o.suf = '岁'; o.key = [a, b, x]
    if (form === 'later') o.fig = '<div class="sol-diagram">' + ageSVG(A, B, a, b, x, 'height:18mm;width:auto') + '</div>'
    o.sol = [
      { tag: '小心陷阱', text: '「' + o.when + '」是来捣乱的！过一年，两人都长 1 岁，相差的岁数永远不变。' },
      { tag: '列算式', text: a + ' − ' + b + ' = ' + dif + '（岁）。' },
      { tag: '验一验', text: o.when + A + ' ' + o.a2 + ' 岁、' + B + ' ' + o.b2 + ' 岁：' + o.a2 + ' − ' + o.b2 + ' = ' + dif + ' ✓' }
    ]
    return pack('age', form, o)
  }

  /* ---------------- 陷阱二：分东西别忘了自己 ---------------- */
  var FOOD = [['橘子', '个'], ['草莓', '个'], ['糖', '颗'], ['饼干', '块'], ['饺子', '个']]
  function genShare(s) {
    var d = s.difficulty || 'L1'
    var form = U.pick(d === 'L1' ? ['split', 'need'] : ['split', 'need', 'give'])
    var A = U.pick(U.NAMES), f = U.pick(FOOD), n = f[0], u = f[1]
    var k = U.randInt(2, d === 'L1' ? 3 : d === 'L2' ? 4 : 5) // 别人有几个
    var per = U.randInt(2, d === 'L1' ? 6 : 9)
    var P = form === 'give' ? k : k + 1, t = P * per
    if (t > { L1: 20, L2: 30, L3: 45 }[d]) return null
    var home = k === 2 && A !== '哥哥' && A !== '妹妹' && U.rand() < 0.6
    var others = home ? '爸爸、妈妈' : ' ' + k + ' 个好朋友'
    var count = home ? A + '、爸爸、妈妈，一共 3 个人' : k + ' 个好朋友，再加上' + A + '自己，一共 ' + P + ' 个人'
    var try1 = { tag: '试一试', text: P + ' 个几加起来是 ' + t + '？' + (per > 2 ? P + ' 个 ' + (per - 1) + ' 是 ' + P * (per - 1) + '，不够；' : '') + P + ' 个 ' + per + ' 正好是 ' + t + '。' }
    var fig = P <= 6 ? '<div class="sol-diagram">' + peopleSVG((form === 'give' ? [] : [A]).concat(home ? ['爸爸', '妈妈'] : Array.from({ length: k }, function (_, i) { return '朋友' + (i + 1) })), per + ' ' + u, 'height:14mm;width:auto') + '</div>' : undefined
    if (form === 'need') {
      return pack('share', form, {
        stem: A + '和' + others + '一起吃' + n + '，每人吃 ' + per + ' ' + u + '。一共要准备几' + u + n + '？', ans: t, unit: u, lab: '一共要准备', suf: u + n, key: [k, per], fig: fig,
        sol: [
          { tag: '小心陷阱', text: '数一数有几个人吃：' + count + '，别漏了' + A + '自己！' },
          { tag: '列算式', text: rep(per, P) + ' = ' + t + '（' + u + '）。' }
        ]
      })
    }
    if (form === 'give') {
      return pack('share', form, {
        stem: A + '把 ' + t + ' ' + u + n + '全部分给 ' + k + ' 个好朋友，自己一' + u + '也没留，每个好朋友分得同样多。每个好朋友分到几' + u + n + '？', ans: per, unit: u, lab: '每个好朋友分到', suf: u + n, key: [k, per],
        sol: [
          { tag: '小心陷阱', text: '这回' + A + '自己没有分，只有 ' + k + ' 个人分，不用加 1。先看清楚谁在分！' },
          try1,
          { tag: '验一验', text: rep(per, P) + ' = ' + t + '（' + u + '）✓' }
        ]
      })
    }
    return pack('share', form, {
      stem: A + '和' + others + '一起分 ' + t + ' ' + u + n + '，每人分得同样多。每人分到几' + u + '？', ans: per, unit: u, lab: '每人分到', suf: u + n, key: [k, per], fig: fig,
      sol: [
        { tag: '小心陷阱', text: '「一起分」的有几个人？' + count + '，别漏了' + A + '自己！' },
        try1,
        { tag: '验一验', text: rep(per, P) + ' = ' + t + '（' + u + '），正好分完 ✓' }
      ]
    })
  }

  /* ---------------- 陷阱三：吹灭的留下来 ---------------- */
  function genCandle(s) {
    var d = s.difficulty || 'L1'
    var form = U.pick(d === 'L1' ? ['left'] : d === 'L2' ? ['left', 'twice', 'burn'] : ['twice', 'twice', 'burn'])
    var n = U.randInt(d === 'L1' ? 5 : 8, d === 'L1' ? 12 : d === 'L2' ? 15 : 20)
    var m = U.randInt(1, n - 2), m2 = form === 'twice' ? U.randInt(1, 6) : 0, out = m + m2, on = n - out
    if (on < 1 || on === out || (form === 'twice' && m === m2)) return null
    var stem = '晚上，桌上点着 ' + n + ' 支蜡烛，一阵风吹灭了 ' + m + ' 支' + (m2 ? '，过了一会儿，又吹灭了 ' + m2 + ' 支' : '') + '。'
    var fig = '<div class="sol-diagram">' + candlesSVG(n, out, 'height:15mm;width:auto') + '</div>'
    var outs = m2 ? m + ' + ' + m2 + ' = ' + out + '（支）' : out + ' 支'
    if (form === 'burn') {
      return pack('candle', form, {
        stem: stem + '到第二天早上，烧光了几支蜡烛？', ans: on, unit: '支', lab: '烧光了', suf: '支蜡烛', key: [n, m, m2], fig: fig,
        sol: [
          { tag: '想一想', text: '问的是「烧光了几支」：吹灭的不会再烧，一直点着的才会烧光。' },
          { tag: '列算式', text: n + ' − ' + m + ' = ' + on + '（支）。' },
          { tag: '小心陷阱', text: '要是问「还剩几支」，答的就是吹灭的 ' + m + ' 支了。看清楚问什么！' }
        ]
      })
    }
    return pack('candle', form, {
      stem: stem + '到第二天早上，桌上还剩几支蜡烛？', ans: out, unit: '支', lab: '桌上还剩', suf: '支蜡烛', key: [n, m, m2], fig: fig,
      sol: [
        { tag: '小心陷阱', text: '别急着用 ' + n + ' 去减！点着的蜡烛一直烧，到早上就烧光了；吹灭的不烧了，反而留了下来。' },
        { tag: m2 ? '列算式' : '想一想', text: '吹灭的一共 ' + outs + (m2 ? '。' : '，都留在桌上。') },
        { tag: '验一验', text: '还点着的 ' + on + ' 支到早上没有了，剩下的就是吹灭的 ' + out + ' 支 ✓' }
      ]
    })
  }

  var XIANJING = {
    id: 'xianjing',
    no: '60',
    stage: 'L1',
    name: '趣味陷阱题',
    lesson: {
      v2: true,
      type: 'trap',
      title: '趣味陷阱题 · 方法讲解',
      goal: '动笔前先圈出问题，划掉捣乱的数；不掉进岁数、分东西、蜡烛这三个陷阱。',
      think: {
        q: '晚上，桌上点着 10 支蜡烛，一阵风吹灭了 4 支，妈妈又把其中 1 支重新点着了。到第二天早上，桌上还剩几支蜡烛？',
        a: '3 支。重新点着的那 1 支也会烧光，一直灭着的只有 4 − 1 = 3 支，它们留了下来。'
      },
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '晚上，桌上点着 8 支蜡烛，一阵风吹灭了 3 支。到第二天早上，桌上还剩几支？',
            '8 − 3 = 5？不对，掉进陷阱了！为什么不对，学到「陷阱三」就明白。这一课的题都不难算，难的是看清楚。'
          ]
        },
        {
          kind: 'move',
          name: '先圈问题，再划捣乱的数',
          tip: '题目读两遍：第一遍圈出问的是什么，第二遍把用不上的数划掉。',
          steps: [
            '圈问题：问的是树上还剩几只小鸟。',
            '划捣乱的：小鸡有 4 只，和小鸟没关系，划掉。',
            '用剩下的数列算式：9 − 3 = 6。'
          ],
          pitfall: '题里的数不一定都用得上，别看见数就加加减减。',
          figHTML: markSVG('height:20mm;width:auto'),
          variants: ['extra']
        },
        {
          kind: 'move',
          role: 'trap',
          name: '一起长大，差不变',
          tip: '过一年，每个人都长 1 岁，谁比谁大几岁，永远不变。',
          steps: [
            '用今年的岁数减一减：10 − 7 = 3。',
            '「5 年以后」是捣乱的，还是大 3 岁。'
          ],
          pitfall: '不能只给一个人加 5 岁：哥哥长大，小明也在长大。',
          figHTML: ageSVG('哥哥', '小明', 10, 7, 5, 'height:22mm;width:auto'),
          variants: ['age']
        },
        {
          kind: 'move',
          role: 'trap',
          name: '分东西，别忘了自己',
          tip: '先数清楚几个人分：「和爸爸、妈妈一起分」，自己也在里面，是 3 个人。',
          steps: [
            '把分东西的人一个一个数出来，自己也算上。',
            '3 个人分 12 个橘子：3 个几是 12？3 个 4，每人 4 个。'
          ],
          pitfall: '要是「全部分给好朋友，自己没留」，自己就不算了。先看清楚谁在分。',
          figHTML: peopleSVG(['自己', '爸爸', '妈妈'], '4 个', 'height:18mm;width:auto'),
          variants: ['share']
        },
        {
          kind: 'move',
          role: 'trap',
          name: '吹灭的，留下来',
          tip: '点着的蜡烛会一直烧，到早上就没了；吹灭的不烧了，留了下来。',
          steps: [
            '看问的是什么时候：不是晚上，是第二天早上。',
            '问还剩几支：答吹灭的那几支，3 支。',
            '问烧光了几支：答一直点着的那几支，8 − 3 = 5 支。'
          ],
          pitfall: '8 − 3 = 5 算的是晚上还亮着几支，不是早上剩几支。',
          figHTML: candlesSVG(8, 3, 'height:19mm;width:auto'),
          variants: ['candle']
        },
        {
          kind: 'pick',
          rows: [
            ['题里的数有点多', '先圈问题，再划捣乱的数', ['extra']],
            ['几年以后、几年以前，大几岁', '一起长大，差不变', ['age']],
            ['和谁一起分、一起吃', '分东西，别忘了自己', ['share']],
            ['蜡烛吹灭了，第二天早上', '吹灭的，留下来', ['candle']]
          ]
        },
        { kind: 'chant', chant: '题目先要读两遍，捣乱的数划一边；一起长大差不变，分时自己算里面。' }
      ]
    },
    variants: [
      {
        id: 'extra',
        setting: 'vXjExtra',
        label: '划掉捣乱的数',
        idea: '先圈出问的是什么，和问题没关系的数是来捣乱的，划掉它，再用剩下的数列算式。',
        gen: genExtra
      },
      {
        id: 'age',
        setting: 'vXjAge',
        label: '年龄差不变',
        idea: '两个人一起长大，每年各长 1 岁，差永远不变：不管几年以后还是几年以前，都用今年的岁数减一减。',
        gen: genAge
      },
      {
        id: 'share',
        setting: 'vXjShare',
        label: '分东西别忘了自己',
        idea: '先数清一共几个人分，说话的自己也得算进去；人数定了，再想几个几加起来正好是总数。',
        lessonOk: function (q) { return q.theme === 'split' },
        gen: genShare
      },
      {
        id: 'candle',
        setting: 'vXjCandle',
        label: '蜡烛陷阱',
        idea: '点着的会一直烧到没，吹灭的反倒留了下来：问早上还剩几支，答吹灭的；问烧光几支，答一直点着的。',
        lessonOk: function (q) { return q.theme !== 'burn' },
        gen: genCandle
      }
    ],
    generate: function (s) {
      return U.generateFrom(XIANJING.variants, s)
    },
    titleFor: function (s) {
      return '趣味陷阱题练习'
    }
  }

  XIANJING._test = { candlesSVG: candlesSVG, ageSVG: ageSVG }
  root.SumSum.aoshu.topics.xianjing = XIANJING
  root.SumSum.aoshu.topicList.push(XIANJING)
})(typeof window !== 'undefined' ? window : globalThis)
