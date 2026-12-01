/**
 * 二年级数学复习卷（2026-11-30 起：北师大版二年级上册期中、期末）。
 *
 * 题型照近两年各地北师大版二上新书期末卷整理（docs/superpowers/specs/2026-11-30-grade2a-math-qimo.md），
 * 范围照课本（国家中小学智慧教育平台北师大版二上，2025 年 7 月第 1 版，逐页看过）：
 *   第一单元 100 以内加减（竖式、比多比少）、猜数游戏、测量（厘米、米）、数一数与乘法（几个几、几倍）、
 *   乘法口诀（一）（2～5）、画校园路线图（东南西北）、分一分与除法（平均分、几倍的除法）、图形的运动（对折剪纸、华容道）、
 *   乘法口诀（二）（6～9）、乘除法的应用（两步、最大能填几）、参加欢乐购物活动（元角分）。
 * 新书没有有余数的除法、钟表、观察物体、分米，都不出。对折剪纸要画图，这一版先不出。
 *
 * 和一年级卷（js/fuxi-core.js）同样的返回形状，js/fuxi-main.js 按课本挑用哪个。
 * 题目对象：{ kind, stem, answer, blanks?, opts?, fig?, score? }；kind 'shu' 是列竖式（下面留空算），
 * fig { type: 'seg', cm }：按真实长度印的线段（量一量）。
 *
 * 无 DOM 依赖，node 下由 tools/check-fuxi-g2.js 校验。
 */
;(function (root) {
  'use strict'

  /* ---------- 随机源 ---------- */
  function makeRandom(seed) {
    var t = seed >>> 0
    return function () {
      t = (t + 0x6d2b79f5) >>> 0
      var r = Math.imul(t ^ (t >>> 15), t | 1)
      r ^= r + Math.imul(r ^ (r >>> 7), r | 61)
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296
    }
  }
  var rnd = Math.random
  function ri(a, b) { return Math.floor(rnd() * (b - a + 1)) + a }
  function pick(arr) { return arr[ri(0, arr.length - 1)] }
  function shuffle(a) {
    a = a.slice()
    for (var i = a.length - 1; i > 0; i--) {
      var j = ri(0, i)
      var t = a[i]; a[i] = a[j]; a[j] = t
    }
    return a
  }

  /* ---------- 各单元考到什么 ----------
     units 下标就是第几项（0 空着：页面的下拉框从 1 开始列）。名字和 js/kousuan-tags.js 的北师大二上一致。
     add2：100 以内加减；guess：猜数游戏；measure：厘米、米；mul：乘法的意义、几倍；mul5：2～5 的口诀；dir：东南西北；
     div：平均分、除法；flip：对折剪纸；mul9：6～9 的口诀；app：乘除两步、最大能填几；money：元角分 */
  var SCOPES = {
    bsd2a: {
      name: '北师大版二年级上册',
      units: ['', '第一单元 100 以内数加与减（二）', '数学好玩 猜数游戏', '第二单元 测量（一）', '第三单元 数一数与乘法',
        '第四单元 乘法口诀（一）', '综合实践 画校园路线图', '第五单元 分一分与除法', '第六单元 图形的运动（一）',
        '第七单元 乘法口诀（二）', '第八单元 乘除法的应用（一）', '综合实践 参加欢乐购物活动', '总复习'],
      add2: 1, guess: 2, measure: 3, mul: 4, mul5: 5, dir: 6, div: 7, flip: 8, mul9: 9, app: 10, money: 11,
      times: 4, mulAdd: 9, kjFull: true, midterm: 5, final: 12
    },
    /* 人教二上（2024 年 7 月第 1 版，智慧教育平台课本逐页看过，2026-12-01）：两位数加减一年级下册学完，这册复习（第一单元练习、
       复习与关联里都有，竖式照出）；1～6 的口诀两个乘数都不超过 6（六六三十六为止），第二单元起就有乘加乘减；
       校园小导游学东南西北；厘米和米含线段；没有几倍、元角分、有余数的除法。 */
    rj2a: {
      name: '人教版二年级上册',
      units: ['', '第一单元 分类与整理', '第二单元 1～6 的表内乘法', '第三单元 1～6 的表内除法', '校园小导游',
        '第四单元 厘米和米', '身体上的尺子', '第五单元 7～9 的表内乘、除法', '第六单元 复习与关联'],
      add2: 1, classify: 1, mul: 2, mulT: 6, mulAdd: 2, div: 3, dir: 4, measure: 5, mul9: 7,
      midterm: 3, final: 8
    }
  }
  /* 另一个乘数最大到几：北师大每句口诀都编到 × 9（kjFull），人教 1～6 的口诀只到 6（build 里按课本设） */
  var otherMax = 9

  function scopeOf(book, upTo) {
    var s = SCOPES[book]
    if (!s) return null
    var u = Math.max(1, Math.min(s.units.length - 1, upTo == null ? s.midterm : upTo))
    var on = function (k) { return s[k] <= u }
    return {
      book: book, upTo: u, name: s.name, unitName: s.units[u],
      add2: on('add2'), guess: on('guess'), measure: on('measure'), mul: on('mul'), dir: on('dir'), div: on('div'),
      flip: on('flip'), app: on('app'), money: on('money'), times: on('times'), mulAdd: on('mulAdd'), classify: on('classify'),
      /* 口诀学到几：北师大第三单元只讲乘法的意义（几个几相加），算式里的数也不超过 5；人教第二单元学到 6 */
      mulMax: on('mul9') ? 9 : on('mul') ? (s.mulT || 5) : 0,
      kjFull: !!s.kjFull
    }
  }

  /* ---------- 小工具 ---------- */

  var CN = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九']
  function cnNum(n) {
    if (n < 10) return CN[n]
    var t = Math.floor(n / 10)
    var u = n % 10
    return (t === 1 ? '' : CN[t]) + '十' + (u ? CN[u] : '')
  }
  /* 乘法口诀：小数在前，积不满十带「得」（二三得六、三七二十一） */
  function koujue(a, b) {
    var x = Math.min(a, b)
    var y = Math.max(a, b)
    var p = x * y
    return CN[x] + CN[y] + (p < 10 ? '得' + CN[p] : p === 10 ? '一十' : cnNum(p)) /* 二五一十 */
  }
  /* 一道表内乘法：一个乘数 2～max，另一个 1～9（课本每句口诀都编到 ×9，例：五九四十五在第四单元） */
  function mulPair(max) {
    var a = ri(2, max)
    var b = ri(2, Math.max(max, otherMax))
    return rnd() < 0.5 ? [a, b] : [b, a]
  }
  function hasCarry(a, b) { return (a % 10) + (b % 10) >= 10 }
  function hasBorrow(a, b) { return (a % 10) < (b % 10) }
  /* 竖式用的两位数加减：要进位 / 要退位 */
  function addCarry() {
    for (;;) {
      var a = ri(12, 79)
      var b = ri(12, 89 - a + 10)
      if (a + b <= 100 && hasCarry(a, b) && b >= 10) return [a, b]
    }
  }
  function subBorrow() {
    for (;;) {
      var a = ri(31, 98)
      var b = ri(12, a - 10)
      if (hasBorrow(a, b)) return [a, b]
    }
  }
  /* 口算的两位数加减：两位数加减一位数（多半进退位）、整十加减、两位数加减整十 */
  function add2Q() {
    var r = rnd()
    var a, b
    if (r < 0.35) { a = ri(21, 89); b = ri(3, 9); if (a + b > 100) b = 100 - a; return { a: a, op: '+', b: b, ans: a + b } }
    if (r < 0.7) { a = ri(21, 95); b = ri(3, 9); return { a: a, op: '−', b: b, ans: a - b } }
    if (r < 0.85) {
      a = ri(1, 8) * 10
      b = ri(1, 9) * 10
      if (rnd() < 0.5 && a + b <= 100) return { a: a, op: '+', b: b, ans: a + b }
      a = Math.max(a, b); b = Math.min(a, b) === a ? ri(1, a / 10) * 10 : Math.min(a, b)
      return { a: a, op: '−', b: b, ans: a - b }
    }
    a = ri(12, 69)
    b = ri(1, Math.floor((99 - a) / 10)) * 10
    return rnd() < 0.5 ? { a: a, op: '+', b: b, ans: a + b } : { a: a + b, op: '−', b: b, ans: a }
  }
  function text(q) { return q.a + ' ' + q.op + ' ' + q.b }
  function calcItem(q) { var k = text(q); return { kind: 'calc', stem: k + ' =', answer: String(q.ans), key: k } }

  /* 错题本里的口算在不在范围里（只认一个运算符的） */
  function inScope(sc, a, op, b) {
    if (op === '+') return a + b <= 100
    if (op === '−') return a >= b && a <= 100
    var other = sc.kjFull ? 9 : sc.mulMax
    if (op === '×') return sc.mulMax > 0 && Math.min(a, b) >= 1 && Math.min(a, b) <= sc.mulMax && Math.max(a, b) <= other
    if (op === '÷') return sc.div && b >= 1 && b <= sc.mulMax && a % b === 0 && a / b <= other
    return false
  }

  /* ---------- 一、直接写得数 ---------- */

  function secCalc(sc, n, must, up) {
    var out = []
    var seen = {}
    ;(must || []).forEach(function (key) {
      if (out.length >= 3) return
      var t = String(key).split(' ')
      if (t.length !== 3) return
      var a = Number(t[0])
      var b = Number(t[2])
      if (!(a >= 0 && b >= 0) || !inScope(sc, a, t[1], b) || seen[key]) return
      var ans = t[1] === '+' ? a + b : t[1] === '−' ? a - b : t[1] === '×' ? a * b : a / b
      seen[key] = 1
      out.push({ kind: 'calc', stem: key + ' =', answer: String(ans), key: key, review: true })
    })
    var tries = 0
    while (out.length < n && tries++ < 800) {
      var r = rnd()
      var q
      if (sc.mulMax && r < (sc.div ? 0.35 : 0.5)) {
        var p = mulPair(sc.mulMax)
        q = calcItem({ a: p[0], op: '×', b: p[1], ans: p[0] * p[1] })
      } else if (sc.div && r < 0.62) {
        var d = mulPair(sc.mulMax)
        q = calcItem({ a: d[0] * d[1], op: '÷', b: d[0], ans: d[1] })
      } else if (up && sc.mulAdd && r < 0.74) {
        /* 乘加、乘减（北师大第七单元「能解决吗」、人教第二单元起）：4 × 6 + 4 */
        var m = mulPair(sc.mulMax)
        var plus = rnd() < 0.5
        var k = m[0] + ' × ' + m[1] + (plus ? ' + ' : ' − ') + m[0]
        q = { kind: 'calc', stem: k + ' =', answer: String(m[0] * m[1] + (plus ? m[0] : -m[0])), key: k }
      } else {
        q = calcItem(add2Q())
      }
      if (seen[q.key]) continue
      seen[q.key] = 1
      out.push(q)
    }
    var musts = out.filter(function (x) { return x.review })
    var rest = shuffle(out.filter(function (x) { return !x.review }))
    musts.forEach(function (m) { rest.splice(ri(0, rest.length), 0, m) })
    return rest
  }

  /* ---------- 二、列竖式计算 ---------- */

  function secShu(up) {
    var a = addCarry()
    var s = subBorrow()
    var out = [
      { kind: 'shu', stem: a[0] + ' + ' + a[1] + ' =', answer: String(a[0] + a[1]) },
      { kind: 'shu', stem: s[0] + ' − ' + s[1] + ' =', answer: String(s[0] - s[1]) }
    ]
    /* 100 减两位数（连续退位，真卷 7 套里 5 套有）；提高卷换成个位是 0 的两位数减（也要退位） */
    if (up) {
      var t = ri(5, 9) * 10
      var b = ri(11, t - 12)
      if (b % 10 === 0) b++
      out.push({ kind: 'shu', stem: t + ' − ' + b + ' =', answer: String(t - b) })
    } else {
      var c = ri(11, 89)
      if (c % 10 === 0) c++
      out.push({ kind: 'shu', stem: '100 − ' + c + ' =', answer: String(100 - c) })
    }
    return shuffle(out)
  }

  /* ---------- 三、填一填 ---------- */

  var LEN = [ /* [物体, 大约几, 单位]：课本「1 米有多长」「填厘米还是米」那几页的东西 */
    ['一支铅笔长约', 18, '厘米'], ['一块橡皮长约', 3, '厘米'], ['数学书长约', 26, '厘米'], ['一拃长约', 15, '厘米'],
    ['一根黄瓜长约', 20, '厘米'], ['一枚曲别针长约', 3, '厘米'], ['课桌高约', 70, '厘米'], ['杯子高约', 9, '厘米'],
    ['教室门高约', 2, '米'], ['李老师身高约', 175, '厘米'], ['一棵大树高约', 8, '米'], ['一根跳绳长约', 2, '米'],
    ['黑板长约', 4, '米'], ['教室长约', 9, '米'], ['一张床长约', 2, '米'], ['小明身高约', 125, '厘米']
  ]
  var THINGS = [['个', '苹果'], ['个', '桃'], ['块', '饼干'], ['支', '铅笔'], ['本', '练习本'], ['颗', '糖'], ['朵', '花'], ['个', '橘子']]

  function fillMakers(sc, up) {
    var mk = []
    /* 每个 maker 返回一道题；blanks 是空数 */
    mk.push(function () {
      var a = ri(25, 70)
      var b = ri(12, 29)
      var c = ri(40, 95)
      var d = ri(6, 29)
      return { stem: '比 ' + a + ' 多 ' + b + ' 的数是 {}；比 ' + c + ' 少 ' + d + ' 的数是 {}。', blanks: 2, answer: (a + b) + '、' + (c - d) }
    })
    mk.push(function () {
      var a = ri(12, 60)
      var s = a + ri(13, 39)
      return { stem: a + ' + {} = ' + s + '　　' + s + ' − {} = ' + a, blanks: 2, answer: (s - a) + '、' + (s - a) }
    })
    if (sc.guess) {
      mk.push(function () {
        var t = ri(2, 7)
        var d = ri(1, 9 - t)
        return { stem: '一个两位数，十位上是 ' + t + '，个位上的数比十位上的多 ' + d + '，这个数是 {}。', blanks: 1, answer: String(t * 10 + t + d) }
      })
    }
    if (sc.measure) {
      mk.push(function () {
        var two = shuffle(LEN).filter(function (x, i, arr) { return i === 0 || x[2] !== arr[0][2] }).slice(0, 2)
        return { stem: '填上合适的单位：' + two.map(function (x) { return x[0] + ' ' + x[1] + '{}' }).join('；') + '。', blanks: 2,
          answer: two.map(function (x) { return x[2] }).join('、') }
      })
      mk.push(function () {
        var c = ri(1, 9) * 5 + 10
        return up
          ? { stem: '1 米 − ' + c + ' 厘米 = {} 厘米　　' + (100 - c) + ' 厘米 + {} 厘米 = 1 米', blanks: 2, answer: (100 - c) + '、' + c }
          : { stem: '1 米 = {} 厘米　　1 米 − ' + c + ' 厘米 = {} 厘米', blanks: 2, answer: '100、' + (100 - c) }
      })
    }
    if (sc.mul) {
      mk.push(function () {
        var a = ri(2, sc.mulMax === 9 ? 9 : 5)
        var n = ri(3, 5)
        var adds = []
        for (var i = 0; i < n; i++) adds.push(a)
        return { stem: adds.join(' + ') + ' 写成乘法算式是 {}，读作 {}。', blanks: 2,
          answer: n + ' × ' + a + ' 或 ' + a + ' × ' + n + '，读作 ' + CN[n] + '乘' + CN[a] + '（或' + CN[a] + '乘' + CN[n] + '）' }
      })
      mk.push(function () {
        var p = mulPair(sc.mulMax || 5)
        return { stem: p[0] + ' × ' + p[1] + ' = ' + p[0] * p[1] + '，' + p[0] + ' 和 ' + p[1] + ' 都叫作 {}，' + p[0] * p[1] + ' 叫作 {}。', blanks: 2, answer: '乘数、积' }
      })
      if (sc.times) {
        mk.push(function () {
          var a = ri(2, 5)
          var n = ri(2, 5)
          return { stem: n + ' 个 ' + a + ' 是 ' + a + ' 的 {} 倍；' + a + ' 的 ' + n + ' 倍是 {}。', blanks: 2, answer: n + '、' + a * n }
        })
      } else {
        /* 人教：比几个几多（少）几（单元卷常考），和乘加乘减改写 */
        mk.push(function () {
          var a = ri(2, sc.mulMax)
          var n = ri(2, sc.mulMax)
          var d = ri(1, 3)
          return { stem: '比 ' + n + ' 个 ' + a + ' 多 ' + d + ' 的数是 {}；比 ' + n + ' 个 ' + a + ' 少 ' + d + ' 的数是 {}。', blanks: 2, answer: (n * a + d) + '、' + (n * a - d) }
        })
        mk.push(function () {
          var a = ri(3, sc.mulMax)
          var n = ri(3, 5)
          var adds = []
          for (var i = 0; i < n; i++) adds.push(a)
          return { stem: adds.join(' + ') + ' + 1 写成乘加算式是 {}，写成乘减算式是 {}。', blanks: 2,
            answer: n + ' × ' + a + ' + 1、' + (n + 1) + ' × ' + a + ' − ' + (a - 1) }
        })
      }
    }
    if (sc.mulMax) {
      mk.push(function () {
        var p = mulPair(sc.mulMax)
        var q = mulPair(sc.mulMax)
        var k1 = koujue(p[0], p[1])
        var k2 = koujue(q[0], q[1])
        /* 第一句空积前面的那个乘数，第二句空开头的乘数 */
        return { stem: '把口诀补完整：' + k1.slice(0, 1) + '{}' + k1.slice(2) + '，{}' + k2.slice(1) + '。', blanks: 2, answer: k1.slice(1, 2) + '、' + k2.slice(0, 1) }
      })
      mk.push(function () {
        var s = ri(2, sc.mulMax)
        var st = ri(1, 4)
        var seq = [0, 1, 2, 3, 4].map(function (i) { return s * (st + i) })
        if (up && rnd() < 0.5) seq.reverse()
        return { stem: '找规律填数：' + seq.slice(0, 3).join('、') + '、{}、{}', blanks: 2, answer: seq[3] + '、' + seq[4] }
      })
    }
    if (sc.div) {
      mk.push(function () {
        var p = mulPair(sc.mulMax)
        var th = pick(THINGS)
        return { stem: p[0] * p[1] + ' ' + th[0] + th[1] + '平均分给 ' + p[0] + ' 个小朋友，每人分到 {} ' + th[0] + '。', blanks: 1, answer: String(p[1]) }
      })
      mk.push(function () {
        var p = mulPair(sc.mulMax)
        var th = pick(THINGS)
        return { stem: p[0] * p[1] + ' ' + th[0] + th[1] + '，每 ' + p[0] + ' ' + th[0] + '装一袋，可以装 {} 袋。', blanks: 1, answer: String(p[1]) }
      })
      mk.push(function () {
        var p = mulPair(sc.mulMax)
        var q = p[0] * p[1]
        return { stem: '在 ' + q + ' ÷ ' + p[0] + ' = ' + p[1] + ' 中，' + q + ' 是 {}，' + p[0] + ' 是 {}，' + p[1] + ' 是 {}。', blanks: 3, answer: '被除数、除数、商' }
      })
      mk.push(function () {
        var p = mulPair(sc.mulMax)
        var q = mulPair(sc.mulMax)
        return { stem: '{} × ' + p[1] + ' = ' + p[0] * p[1] + '　　' + q[0] * q[1] + ' ÷ {} = ' + q[1], blanks: 2, answer: p[0] + '、' + q[0] }
      })
      if (sc.times) {
        mk.push(function () {
          var a = ri(2, sc.mulMax)
          var n = ri(2, 9)
          return { stem: a * n + ' 是 ' + a + ' 的 {} 倍；{} 的 ' + n + ' 倍是 ' + a * n + '。', blanks: 2, answer: n + '、' + a }
        })
      }
    }
    if (sc.classify) {
      /* 分类与整理（人教第一单元）：数一数，写出每种几个、哪种最多 */
      mk.push(function () {
        var kinds = shuffle(['苹果', '香蕉', '梨', '橘子']).slice(0, 3)
        var cnt = shuffle([ri(5, 7), ri(3, 4), ri(1, 2)])
        var list = []
        kinds.forEach(function (k, i) { for (var j = 0; j < cnt[i]; j++) list.push(k) })
        list = shuffle(list)
        var most = kinds[cnt.indexOf(Math.max.apply(null, cnt))]
        return { stem: '同学们最喜欢的水果：' + list.join('、') + '。喜欢' + kinds[0] + '的有 {} 人，喜欢的人最多的是 {}。', blanks: 2,
          answer: cnt[0] + '、' + most }
      })
    }
    if (sc.app) {
      mk.push(function () {
        var a = ri(4, 9)
        var t = a * ri(4, 8) + ri(1, a - 1)
        return { stem: a + ' × [] < ' + t + '，[] 里最大能填 {}。', blanks: 1,
          answer: String(Math.floor((t - 1) / a)) }
      })
    }
    if (sc.dir) {
      mk.push(function () {
        var face = pick([['早上面对太阳', '东'], ['傍晚面对太阳', '西']])
        var opp = { 东: '西', 西: '东' }[face[1]]
        var left = { 东: '北', 西: '南' }[face[1]]
        return { stem: face[0] + '，前面是 {} 面，后面是 {} 面，左面是 {} 面。', blanks: 3, answer: face[1] + '、' + opp + '、' + left }
      })
      mk.push(function () {
        var d = pick(['东', '南', '西', '北'])
        var opp = { 东: '西', 西: '东', 南: '北', 北: '南' }[d]
        return { stem: '与「' + d + '」相对的方向是 {}。', blanks: 1, answer: opp }
      })
    }
    if (sc.money) {
      mk.push(function () {
        var y = ri(2, 6)
        var j = ri(1, 9)
        return { stem: '1 元 = {} 角　　' + y + ' 元 ' + j + ' 角 = {} 角　　' + (ri(2, 9) * 10) + ' 角 = {} 元', blanks: 3,
          answer: null, _y: y, _j: j }
      })
    }
    return mk
  }
  /* 元角那道的答案要等题面定了才知道 */
  function fixMoney(q) {
    if (q._y == null) return q
    var m = /(\d+) 角 = \{\} 元/.exec(q.stem)
    q.answer = '10、' + (q._y * 10 + q._j) + '、' + (Number(m[1]) / 10)
    delete q._y; delete q._j
    return q
  }

  /* 挑 maker 凑够 target 个空：先每种轮一遍（顺序打乱），不够再轮第二遍 */
  function secFill(sc, up, target) {
    var mk = fillMakers(sc, up)
    var out = []
    var got = 0
    var seen = {}
    for (var round = 0; round < 4 && got < target; round++) {
      shuffle(mk).forEach(function (f) {
        if (got >= target) return
        for (var k = 0; k < 6; k++) {
          var q = fixMoney(f())
          if (seen[q.stem]) continue
          if (got + q.blanks > target) return
          seen[q.stem] = 1
          q.kind = 'fill'
          out.push(q)
          got += q.blanks
          return
        }
      })
    }
    /* 剩下一两个空用一空的题补 */
    var tries = 0
    while (got < target && tries++ < 50) {
      var a = ri(20, 60)
      var b = ri(11, 35)
      var q1 = { kind: 'fill', stem: '比 ' + a + ' 多 ' + b + ' 的数是 {}。', blanks: 1, answer: String(a + b) }
      if (seen[q1.stem]) continue
      seen[q1.stem] = 1
      out.push(q1)
      got++
    }
    return out
  }

  /* ---------- 四、比大小 ---------- */

  function cmpSign(x, y) { return x > y ? '>' : x < y ? '<' : '=' }
  function secCompare(sc, n) {
    var mk = []
    mk.push(function () {
      var q = add2Q()
      var v = q.ans + ri(-6, 6)
      return { s: text(q) + ' ○ ' + v, a: cmpSign(q.ans, v) }
    })
    if (sc.mulMax) {
      mk.push(function () {
        var p = mulPair(sc.mulMax)
        var v = p[0] * p[1] + pick([-2, -1, 0, 1, 3])
        return { s: p[0] + ' × ' + p[1] + ' ○ ' + v, a: cmpSign(p[0] * p[1], v) }
      })
      mk.push(function () {
        var p = mulPair(sc.mulMax)
        var q = mulPair(sc.mulMax)
        return { s: p[0] + ' × ' + p[1] + ' ○ ' + q[0] + ' × ' + q[1], a: cmpSign(p[0] * p[1], q[0] * q[1]) }
      })
      mk.push(function () {
        var a = ri(2, 6)
        var n = ri(2, 5)
        return { s: a + ' + ' + a + ' ○ ' + a + ' × ' + n, a: cmpSign(a * 2, a * n) }
      })
    }
    if (sc.div) {
      mk.push(function () {
        var p = mulPair(sc.mulMax)
        var v = p[1] + pick([-1, 0, 1])
        return { s: p[0] * p[1] + ' ÷ ' + p[0] + ' ○ ' + v, a: cmpSign(p[1], v) }
      })
    }
    if (sc.measure) {
      mk.push(function () {
        var c = pick([99, 100, 90, 101, 60])
        return { s: '1 米 ○ ' + c + ' 厘米', a: cmpSign(100, c) }
      })
      mk.push(function () {
        var c = ri(3, 9) * 10
        return { s: c + ' 厘米 ○ 1 米', a: cmpSign(c, 100) }
      })
    }
    if (sc.money) {
      mk.push(function () {
        var j = pick([9, 10, 12, 20])
        var y = j >= 20 ? 2 : 1
        return { s: y + ' 元 ○ ' + j + ' 角', a: cmpSign(y * 10, j) }
      })
    }
    var out = []
    var seen = {}
    var tries = 0
    while (out.length < n && tries++ < 300) {
      /* 先每种轮着来，不让一种占满 */
      var f = mk[out.length % mk.length]
      if (out.length >= mk.length) f = pick(mk)
      var x = f()
      if (seen[x.s]) continue
      seen[x.s] = 1
      out.push({ kind: 'cmp', stem: x.s, answer: x.a })
    }
    return shuffle(out)
  }

  /* ---------- 五、判断 ---------- */

  function secJudge(sc, n) {
    var mk = []
    mk.push(function () {
      var a = addCarry()
      var right = rnd() < 0.5
      var v = a[0] + a[1] - (right ? 0 : 10) /* 常见错：忘了进位 */
      return [a[0] + ' + ' + a[1] + ' = ' + v + '。', right]
    })
    mk.push(function () {
      var s = subBorrow()
      var right = rnd() < 0.5
      var v = s[0] - s[1] + (right ? 0 : 10) /* 常见错：退位后忘了减 1 */
      return [s[0] + ' − ' + s[1] + ' = ' + v + '。', right]
    })
    if (sc.measure) {
      mk.push(function () { return pick([['1 米和 100 厘米一样长。', true], ['量物体的长度时，要把尺子的「0」刻度对准物体的一端。', true],
        ['一根跳绳长约 2 厘米。', false], ['数学书长约 26 米。', false]]) })
    }
    if (sc.mul) {
      mk.push(function () {
        var a = ri(2, 5)
        var n = ri(3, 6)
        return pick([[n + ' 个 ' + a + ' 相加，可以写成 ' + n + ' + ' + a + '。', false], [n + ' 个 ' + a + ' 相加，可以写成 ' + n + ' × ' + a + '。', true]])
      })
      if (sc.times) {
        mk.push(function () {
          var a = ri(2, 5)
          var n = ri(2, 4)
          return pick([[a + ' 的 ' + n + ' 倍是 ' + (a + n) + '。', false], [a + ' 的 ' + n + ' 倍是 ' + a * n + '。', true]])
        })
      } else {
        mk.push(function () { return pick([['一个乘数是 1，另一个乘数是 9，积是 10。', false], ['2 × 3 和 3 × 2 用同一句口诀「二三得六」计算。', true]]) })
      }
    }
    if (sc.mulMax) {
      mk.push(function () {
        var a = ri(2, sc.mulMax)
        return pick([[a + ' × 1 = ' + a + ' + 1。', false], ['两个乘数都是 ' + a + '，积是 ' + a * 2 + '。', a === 2]])
      })
    }
    if (sc.div) {
      mk.push(function () {
        var p = mulPair(sc.mulMax)
        return [p[0] + ' × ' + p[1] + ' 和 ' + p[0] * p[1] + ' ÷ ' + p[0] + ' 用同一句乘法口诀计算。', true]
      })
      mk.push(function () {
        var n = ri(3, 4)
        return ['把 ' + n * 4 + ' 个苹果分成 ' + n + ' 份，每份一定是 4 个。', false]
      })
    }
    if (sc.dir) mk.push(function () { return pick([['早上面对太阳，后面是西面。', true], ['东和南是相对的方向。', false], ['地图上通常是上北下南、左西右东。', true]]) })
    if (sc.money) mk.push(function () { return pick([['1 元 = 100 角。', false], ['1 角 = 10 分。', true], ['5 张 1 元可以换 1 张 5 元。', true]]) })
    for (var k = 0; k < 50; k++) {
      var seen = {}
      var out = []
      shuffle(mk).concat(shuffle(mk)).forEach(function (f) {
        if (out.length >= n) return
        var x = f()
        if (seen[x[0]]) return
        seen[x[0]] = 1
        out.push(x)
      })
      var yes = out.filter(function (x) { return x[1] }).length
      /* 对错都要有，不能全对或全错 */
      if (out.length === n && yes >= 1 && yes <= n - 1) {
        return out.map(function (x) { return { kind: 'judge', stem: x[0] + '{}', answer: x[1] ? '√' : '×' } })
      }
    }
    return []
  }

  /* ---------- 六、选一选 ---------- */

  var CIRC = ['①', '②', '③']
  function choice(stem, opts, rightIdx) {
    var order = shuffle([0, 1, 2].slice(0, opts.length))
    /* 题面里的（　　）就是答题的括号；没有的（问句）放在句末 */
    stem = stem.indexOf('（　　）') >= 0 ? stem.replace('（　　）', '{}') : stem + '{}'
    return { kind: 'choose', stem: stem, opts: order.map(function (i, k) { return CIRC[k] + ' ' + opts[i] }), answer: CIRC[order.indexOf(rightIdx)] }
  }
  function secChoose(sc, n, up) {
    var mk = []
    mk.push(function () {
      var a = ri(23, 68)
      var b = ri(14, 29)
      return choice('比 ' + a + ' 多 ' + b + ' 的数是（　　）。', [String(a + b), String(a - b), String(a + b - 10)], 0)
    })
    if (sc.measure) {
      mk.push(function () {
        var x = pick(LEN)
        return choice(x[0] + ' ' + x[1] + '（　　）。', ['厘米', '米'], x[2] === '厘米' ? 0 : 1)
      })
    }
    if (sc.mul) {
      mk.push(function () {
        var a = ri(3, 5)
        var n = ri(2, 4)
        return choice('下面哪个算式表示 ' + n + ' 个 ' + a + ' 相加？', [n + ' × ' + a, n + ' + ' + a, a + ' + ' + n], 0)
      })
    }
    if (sc.mulMax && sc.div) {
      mk.push(function () {
        var p = mulPair(sc.mulMax)
        var x = Math.min(p[0], p[1])
        var y = Math.max(p[0], p[1])
        if (x === y) y = x + 1 > 9 ? x - 1 : x + 1
        return choice('不能用口诀「' + koujue(x, y) + '」计算的是（　　）。', [x + ' + ' + y, x + ' × ' + y, x * y + ' ÷ ' + x], 0)
      })
      mk.push(function () {
        var p = mulPair(sc.mulMax)
        var q = p[0] * p[1]
        return choice(q + ' 个桃，每 ' + p[0] + ' 个装一盘，能装几盘？列式正确的是（　　）。', [q + ' ÷ ' + p[0], q + ' − ' + p[0], q + ' + ' + p[0]], 0)
      })
    }
    if (sc.app) {
      mk.push(function () {
        var a = ri(5, 9)
        var t = a * ri(4, 8) + ri(1, a - 1)
        var m = Math.floor((t - 1) / a)
        return choice(a + ' × [] < ' + t + '，[] 里最大能填（　　）。', [String(m), String(m + 1), String(m - 1)], 0)
      })
    }
    if (sc.dir) {
      mk.push(function () {
        var f = pick([['北', '东', '西'], ['南', '西', '东']])
        return choice('小明面朝' + f[0] + '站着，他的右边是（　　）面。', [f[1], f[2], f[0] === '北' ? '南' : '北'], 0)
      })
    }
    if (sc.money) {
      mk.push(function () {
        var y = ri(1, 3)
        var j = ri(1, 9)
        var pay = 5
        var back = (pay * 10 - (y * 10 + j))
        var ok = Math.floor(back / 10) + ' 元 ' + (back % 10) + ' 角'
        return choice('买一本 ' + y + ' 元 ' + j + ' 角的练习本，付 ' + pay + ' 元，应找回（　　）。', [ok, Math.floor(back / 10) + 1 + ' 元 ' + (back % 10) + ' 角', (pay - y) + ' 元 ' + j + ' 角'], 0)
      })
    }
    if (up && sc.mulMax) {
      mk.push(function () {
        var a = ri(2, sc.mulMax)
        var b = ri(2, 9)
        return choice('[] × ' + a + ' = ' + a * b + '，[] + ' + b + ' = （　　）。', [String(b * 2), String(b + a), String(a * b + b)], 0)
      })
    }
    var out = []
    var seen = {}
    var tries = 0
    var list = shuffle(mk)
    while (out.length < n && tries++ < 100) {
      var f = list[out.length % list.length]
      if (out.length >= list.length) f = pick(list)
      var q = f()
      /* 三个选项要不一样 */
      var plain = q.opts.map(function (o) { return o.slice(2) })
      if (seen[q.stem] || plain.some(function (o, i) { return plain.indexOf(o) !== i })) continue
      seen[q.stem] = 1
      out.push(q)
    }
    return out
  }

  /* ---------- 七、量一量，画一画 ---------- */

  function secDraw(sc, up) {
    var out = []
    var a = ri(3, 8)
    var b = a
    while (b === a) b = ri(3, 9)
    out.push({ kind: 'fill', stem: '量一量，这条线段长 {} 厘米。', blanks: 1, fig: { type: 'seg', cm: a }, answer: a + ' 厘米', score: 2 })
    out.push({ kind: 'fill', stem: '量一量，这条线段长 {} 厘米。', blanks: 1, fig: { type: 'seg', cm: b }, answer: b + ' 厘米', score: 2 })
    if (up) {
      var c = ri(6, 9)
      var d = ri(2, c - 3)
      out.push({ kind: 'draw', stem: '画一条比 ' + c + ' 厘米短 ' + d + ' 厘米的线段。', answer: '画一条 ' + (c - d) + ' 厘米长的线段', score: 3 })
    } else {
      var e = ri(4, 9)
      out.push({ kind: 'draw', stem: '画一条长 ' + e + ' 厘米的线段。', answer: '画一条 ' + e + ' 厘米长的线段', score: 3 })
    }
    if (sc.mul && sc.times) {
      var n = ri(2, 4)
      var m = up ? ri(3, 4) : 2
      out.push({ kind: 'draw', stem: '先画 ' + n + ' 个 ○，再画 △，△ 的个数是 ○ 的 ' + m + ' 倍。', answer: '画 ' + n * m + ' 个 △', score: 3 })
    }
    return out
  }

  /* ---------- 八、解决问题 ---------- */

  var NAMES = ['淘气', '笑笑', '奇思', '妙想', '乐乐', '小明']
  function w(stem, ans) { return { kind: 'word', stem: stem, answer: ans } }
  function upMk(f) { f.up = true; return f }
  function wordMakers(sc, up) {
    var mk = []
    mk.push(function () {
      var a = ri(23, 56)
      var b = ri(15, 39)
      if (!hasCarry(a, b)) b++
      return w('图书角有 ' + a + ' 本故事书，又买来 ' + b + ' 本。现在有多少本故事书？', a + ' + ' + b + ' = ' + (a + b) + '（本）')
    })
    mk.push(function () {
      var a = ri(45, 88)
      var b = ri(13, 29)
      var n = pick(NAMES)
      var m = pick(NAMES.filter(function (x) { return x !== n }))
      return w(n + '跳绳跳了 ' + a + ' 下，' + m + '比' + n + '少跳 ' + b + ' 下。' + m + '跳了多少下？',
        a + ' − ' + b + ' = ' + (a - b) + '（下）')
    })
    if (sc.measure) {
      mk.push(function () {
        var c = ri(2, 8) * 5 + ri(1, 4)
        return w('一根绳子长 1 米，剪去 ' + c + ' 厘米，还剩多少厘米？', '1 米 = 100 厘米，100 − ' + c + ' = ' + (100 - c) + '（厘米）')
      })
    }
    if (sc.mulMax) {
      mk.push(function () {
        var p = mulPair(sc.mulMax)
        var th = pick([['盒', '个', '鸡蛋'], ['袋', '个', '面包'], ['盘', '个', '苹果'], ['排', '把', '椅子']])
        return w('每' + th[0] + '有 ' + p[0] + ' ' + th[1] + th[2] + '，' + p[1] + ' ' + th[0] + '一共有多少' + th[1] + '？', p[0] + ' × ' + p[1] + ' = ' + p[0] * p[1] + '（' + th[1] + '）')
      })
    }
    if (sc.mulAdd && !sc.times) {
      /* 人教：乘加两步（课本第二单元「解决问题」：先算几个几，再加上多出来的） */
      mk.push(function () {
        var a = ri(3, sc.mulMax)
        var n = ri(2, sc.mulMax)
        var c = ri(2, a - 1)
        return w('小丽买了 ' + n + ' 盒彩笔，每盒 ' + a + ' 支，她原来还有 ' + c + ' 支。现在一共有多少支彩笔？',
          n + ' × ' + a + ' + ' + c + ' = ' + (n * a + c) + '（支）')
      })
    }
    if (sc.times) {
      mk.push(function () {
        var a = ri(2, sc.mulMax === 9 ? 9 : 5)
        var n = ri(2, 5)
        return w('小兔采了 ' + a + ' 个蘑菇，小熊采的个数是小兔的 ' + n + ' 倍。小熊采了多少个蘑菇？', a + ' × ' + n + ' = ' + a * n + '（个）')
      })
    }
    if (sc.div) {
      mk.push(function () {
        var p = mulPair(sc.mulMax)
        return w('有 ' + p[0] * p[1] + ' 个桃，平均分给 ' + p[0] + ' 只小猴，每只小猴分到几个？', p[0] * p[1] + ' ÷ ' + p[0] + ' = ' + p[1] + '（个）')
      })
      mk.push(function () {
        var p = mulPair(sc.mulMax)
        return w('有 ' + p[0] * p[1] + ' 名同学去划船，每条船坐 ' + p[0] + ' 人，要几条船？', p[0] * p[1] + ' ÷ ' + p[0] + ' = ' + p[1] + '（条）')
      })
      if (sc.times) mk.push(function () {
        var a = ri(2, sc.mulMax)
        var n = ri(2, 9)
        return w('白兔有 ' + a * n + ' 只，灰兔有 ' + a + ' 只。白兔的只数是灰兔的几倍？', a * n + ' ÷ ' + a + ' = ' + n)
      })
    }
    if (sc.app) {
      mk.push(function () {
        var a = ri(6, 9)
        var n = ri(5, 9)
        var used = ri(2, n - 2)
        return w('有 ' + a * n + ' 只小鸟，每间房子住 ' + a + ' 只，已经住满了 ' + used + ' 间。还要几间房子？',
          a * n + ' ÷ ' + a + ' = ' + n + '（间），' + n + ' − ' + used + ' = ' + (n - used) + '（间）')
      })
      mk.push(function () {
        var a = ri(5, 8)
        var n = ri(3, 6)
        var need = a * n + pick([-3, -1, 1, 2])
        return w('每辆车最多坐 ' + a + ' 人，' + n + ' 辆车能坐下 ' + need + ' 人吗？',
          a + ' × ' + n + ' = ' + a * n + '（人），' + a * n + (a * n >= need ? ' > ' : ' < ') + need + '，' + (a * n >= need ? '能坐下' : '坐不下'))
      })
    }
    if (sc.money) {
      mk.push(function () {
        var a = ri(12, 38)
        var b = ri(6, 19)
        var pay = (a + b) < 50 ? 50 : 100
        return w('一个书包 ' + a + ' 元，一个文具盒 ' + b + ' 元。买这两样一共要多少元？付 ' + pay + ' 元，应找回多少元？',
          a + ' + ' + b + ' = ' + (a + b) + '（元），' + pay + ' − ' + (a + b) + ' = ' + (pay - a - b) + '（元）')
      })
      if (sc.mulMax) {
        mk.push(function () {
          var p = ri(3, 9)
          var n = ri(3, 9)
          var have = p * n + ri(-p + 1, 8)
          return w('一支钢笔 ' + p + ' 元，买 ' + n + ' 支，带 ' + have + ' 元够吗？',
            p + ' × ' + n + ' = ' + p * n + '（元），' + p * n + ' ' + cmpSign(p * n, have) + ' ' + have + '，' + (p * n <= have ? '够' : '不够'))
        })
      }
    }
    if (up && sc.mulMax) {
      mk.push(upMk(function () {
        var real = ri(6, 9)
        var seen = ri(2, real - 2)
        var x = ri(3, 9)
        return w('马虎算一道乘法时，把乘数 ' + real + ' 看成了 ' + seen + '，算得 ' + x * seen + '。正确的积是多少？',
          x * seen + ' ÷ ' + seen + ' = ' + x + '，' + x + ' × ' + real + ' = ' + x * real)
      }))
    }
    if (up && sc.div) {
      mk.push(upMk(function () {
        var g = ri(3, 8)
        var gap = pick([2, 3, 5])
        var len = gap * g
        return w('在一条长 ' + len + ' 米的小路一边种树，每隔 ' + gap + ' 米种一棵，两头都种。一共要种几棵树？',
          len + ' ÷ ' + gap + ' = ' + g + '（个间隔），' + g + ' + 1 = ' + (g + 1) + '（棵）')
      }))
    }
    return mk
  }
  function secWord(sc, n, up) {
    var all = wordMakers(sc, up)
    /* 提高卷的倒推、植树（wordMakers 最后两种）一定出，排在后面；别的打乱 */
    var nUp = up ? all.filter(function (f) { return f.up }).length : 0
    var mk = shuffle(all.filter(function (f) { return !f.up })).concat(all.filter(function (f) { return f.up }))
    if (nUp) mk = mk.slice(0, Math.max(0, n - nUp)).concat(mk.slice(mk.length - nUp))
    var out = []
    var seen = {}
    var tries = 0
    while (out.length < n && tries++ < 100) {
      var f = mk[out.length % mk.length]
      if (out.length >= mk.length) f = pick(mk)
      var q = f()
      if (seen[q.stem]) continue
      seen[q.stem] = 1
      out.push(q)
    }
    return out
  }

  /* ---------- 附加题 ---------- */

  function secBonus(sc, up) {
    var out = []
    if (sc.mulMax === 9 && up && sc.times) {
      var b = ri(2, 4)
      var k = ri(4, 8)
      out.push({ kind: 'word', stem: '白天鹅比黑天鹅多 ' + b * (k - 1) + ' 只，白天鹅的只数是黑天鹅的 ' + k + ' 倍。黑天鹅、白天鹅各有几只？',
        answer: '多出来的是黑天鹅的 ' + (k - 1) + ' 倍：' + b * (k - 1) + ' ÷ ' + (k - 1) + ' = ' + b + '（只），白天鹅 ' + b + ' × ' + k + ' = ' + b * k + '（只）' })
      var s = ri(3, 6)
      var t = ri(2, 4)
      out.push({ kind: 'fill', stem: '[] + [] + [] = ' + s * 3 + '，[] × △ = ' + s * t + '。[] = {}，△ = {}。', blanks: 2, answer: s + '、' + t })
      return out
    }
    var a = ri(3, 6)
    var c = ri(3, 6)
    out.push({ kind: 'word', stem: '同学们排成一队，从前往后数乐乐排第 ' + a + '，从后往前数乐乐排第 ' + c + '。这一队有多少人？',
      answer: a + ' + ' + c + ' − 1 = ' + (a + c - 1) + '（人）' })
    if (sc.mulMax) {
      var x = ri(2, sc.mulMax)
      out.push({ kind: 'fill', stem: '△ + △ = ' + x * 2 + '，△ × △ = {}。', blanks: 1, answer: String(x * x) })
    } else {
      var t1 = ri(2, 7) * 10 + ri(1, 9)
      out.push({ kind: 'fill', stem: '一个两位数，个位和十位上的数加起来是 ' + (Math.floor(t1 / 10) + t1 % 10) + '，十位上的数是 ' + Math.floor(t1 / 10) + '。这个数是 {}。', blanks: 1, answer: String(t1) })
    }
    return out
  }

  /* ---------- 组卷 ---------- */

  var NO = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十']
  var TAGS = {
    calc: '直接写得数', shu: '列竖式计算', fill: '填一填', cmp: '比大小', judge: '判断', choose: '选一选',
    draw: '量一量、画一画', word: '解决问题'
  }
  var KIND_NAME = { mid: '期中', final: '期末' }
  var LEVEL_NAME = { base: '（一）基础', up: '（二）提高' }
  var FULL = 100

  /* opts 同 js/fuxi-core.js build */
  function build(opts) {
    opts = opts || {}
    var book = opts.book || 'bsd2a'
    var S0 = SCOPES[book]
    if (!S0) return null
    var kind = opts.kind === 'final' ? 'final' : 'mid'
    var up = opts.level === 'up'
    var sc = scopeOf(book, opts.upTo == null ? (kind === 'final' ? S0.final : S0.midterm) : opts.upTo)
    rnd = opts.seed ? makeRandom(opts.seed) : Math.random
    otherMax = sc.kjFull ? 9 : Math.max(sc.mulMax, 2)
    var only = Array.isArray(opts.only) && opts.only.length ? opts.only : null
    var want = function (id) { return !only || only.indexOf(id) >= 0 }
    var secs = []
    function add(id, title, items, each, note) {
      if (!items.length || !want(id)) return
      items.forEach(function (q) { q.tag = id })
      var blanks = items.reduce(function (s, q) { return s + (q.blanks || 1) }, 0)
      var score = each === 'blank' ? blanks : each === 'item' ? items.reduce(function (s, q) { return s + q.score }, 0) : items.length * each
      secs.push({ id: id, title: title, items: items, each: each, score: score, note: note || (each === 'blank' ? '每空 1 分' : '每题 ' + each + ' 分') })
    }
    /* 分数固定的大题先出，填一填按剩下的分凑满 100 */
    var nCalc = up ? 9 : 12
    var calc = secCalc(sc, nCalc, opts.must, up)
    if (opts.avoid && opts.avoid.length) {
      var av = {}
      opts.avoid.forEach(function (k) { av[k] = 1 })
      var more = secCalc(sc, nCalc * 3, [], up).filter(function (q) { return !av[q.key] })
      calc = calc.filter(function (q) { return q.review || !av[q.key] })
      more.forEach(function (q) { if (calc.length < nCalc && !calc.some(function (x) { return x.key === q.key })) calc.push(q) })
    }
    var shu = secShu(up)
    var cmp = secCompare(sc, 6)
    var judge = up ? [] : secJudge(sc, 5)
    var choose = secChoose(sc, 5, up)
    var draw = sc.measure ? secDraw(sc, up) : []
    var nWord = up ? 6 : 5
    var words = secWord(sc, nWord, up)
    var fixed = calc.length + shu.length * 3 + cmp.length + judge.length + choose.length * 2 +
      draw.reduce(function (t, q) { return t + q.score }, 0) + words.length * 5
    var fill = secFill(sc, up, only ? 12 : Math.max(10, FULL - fixed))
    add('calc', '直接写得数', calc, 1)
    add('shu', '列竖式计算', shu, 3)
    add('fill', '填一填', fill, 'blank')
    add('cmp', '在 ○ 里填上「>」「<」或「=」', cmp, 1)
    add('judge', '判断（对的画「√」，错的画「×」）', judge, 1)
    add('choose', '选一选（把正确答案的序号填在括号里）', choose, 2)
    add('draw', '量一量，画一画', draw, 'item', '量一量每题 2 分，画一画每题 3 分')
    add('word', '解决问题', words, 5)
    secs.forEach(function (s, i) { s.no = NO[i] })
    var bonus = only ? null : secBonus(sc, up)
    var total = secs.reduce(function (s, x) { return s + x.score }, 0)
    return {
      scope: sc, kind: kind, level: up ? 'up' : 'base',
      title: only ? '二年级数学上册 · 错题练习卷' : '二年级数学上册 · ' + KIND_NAME[kind] + '复习卷' + LEVEL_NAME[up ? 'up' : 'base'],
      sub: sc.name + '　考到' + sc.unitName,
      sections: secs,
      bonus: bonus ? { id: 'bonus', title: '附加题', items: bonus, score: 10, note: '共 10 分，不计入总分', each: 5 } : null,
      total: total
    }
  }

  root.SumSum = root.SumSum || {}
  root.SumSum.fuxiG2 = { SCOPES: SCOPES, TAGS: TAGS, KIND_NAME: KIND_NAME, scopeOf: scopeOf, build: build, koujue: koujue }
  if (typeof module === 'object' && module.exports) module.exports = root.SumSum.fuxiG2
})(typeof window !== 'undefined' ? window : globalThis)
