/**
 * 复习卷（2026-11-29 会员方案第 5 期起步：先做一年级上册期中，北师大版优先，各版本都要有）。
 *
 * 题型照近两年各地一年级期中真卷整理（docs/superpowers/specs/2026-11-29-qizhong-real-papers.md），
 * 题目全部由这里现出，不搬任何原题。一张卷照真卷排：直接写得数、填一填、比大小、填 + −、选一选、
 * 看图列式、画一画 / 分一分、解决问题、附加题，满分 100 分左右（按范围增减大题）。
 *
 * 2026-11-30 起有期末（docs/superpowers/specs/2026-11-30-qimo-real-papers.md），每种卷两套（站长定）：
 * 卷一 · 基础（照真卷难度）、卷二 · 提高（数不变大，题要多想一步：倒推、符号代数、给几个一样多、间隔、两步题）。
 *
 * 多版本：每个版本只描述「第几单元起考到什么」（SCOPES），题型本身各版本共用。
 * 加一个版本 = 在 SCOPES 里加一条，不用改题型。
 *
 * 题目对象：{ sec, kind, stem, blanks, answer, fig?, opts?, lines? }
 *   stem 里的 {} 是一个括号空（渲染成「（　　）」），[] 是一个方框空，( ) 不用；
 *   fig 是图：{ type: 'rows', rows: [{ sym, n, cross? }] } 或 { type: 'seq', items: [...] }；
 *   answer 是答案页上的文字。
 *
 * 无 DOM 依赖，node 下由 tools/check-fuxi.js 校验。
 */
;(function (root) {
  'use strict'

  /* ---------- 随机源（同一个种子出同一张卷） ---------- */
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

  /* ---------- 各版本各单元考到什么 ----------
     units：单元名（和 js/kousuan-tags.js BOOKS 一致，下标就是第几单元）；
     count：认数到几（第几单元起）；calc5 / calc10：5 以内、10 以内加减从第几单元起；
     chain：连加连减；sort：整理与分类；position：上下左右；solids：立体图形；
     teen：11～20 的认识（十加几、十几加减几，不进位不退位）；carry：20 以内进位加法；clock：认整时、半时。
     期中、期末默认考到哪：midterm / final */
  var SCOPES = {
    bsd1a: {
      name: '北师大版一年级上册',
      units: ['我上学啦', '第一单元 生活中的数', '第二单元 5 以内数加与减', '第三单元 整理与分类', '第四单元 10 以内数加与减', '第五单元 有趣的立体图形'],
      count: 1, calc5: 2, calc10: 4, chain: 4, sort: 3, position: 2, solids: 5,
      teen: 99, carry: 99, clock: 5, /* 认整时半时在「综合实践 · 淘气的一天」，期末考；11～20、进位加法在下册 */
      midterm: 3, final: 5
    },
    rj1a: {
      name: '人教版一年级上册',
      units: ['数学游戏', '第一单元 5 以内数的认识和加、减法', '第二单元 6～10 的认识和加、减法', '第三单元 认识立体图形',
        '第四单元 11～20 的认识', '第五单元 20 以内的进位加法', '第六单元 复习与关联'],
      count: 1, calc5: 1, calc10: 2, chain: 2, sort: 99, position: 0, solids: 3,
      teen: 4, carry: 5, clock: 99, /* 人教一上不教钟表；没有退位减法（在下册） */
      midterm: 2, final: 6
    }
  }

  /* 某版本考到第 upTo 单元时的范围 */
  function scopeOf(book, upTo) {
    var s = SCOPES[book]
    if (!s) return null
    var u = Math.max(0, Math.min(s.units.length - 1, upTo == null ? s.midterm : upTo))
    var on = function (k) { return s[k] <= u }
    /* calcMax 是 10 以内加减的上限；teen / carry 另外放开到 20（只有十几加减几、进位加法，没有退位减法） */
    return {
      book: book, upTo: u, name: s.name, unitName: s.units[u],
      countMax: on('teen') ? 20 : on('count') ? 10 : 5,
      calcMax: on('calc10') ? 10 : on('calc5') ? 5 : 0,
      numMax: on('teen') || on('carry') ? 20 : on('calc10') ? 10 : on('calc5') ? 5 : 0,
      chain: on('chain'), sort: on('sort'), position: on('position'), solids: on('solids'),
      teen: on('teen'), carry: on('carry'), clock: on('clock')
    }
  }

  /* ---------- 小工具 ---------- */

  function addQ(max) {
    var s = ri(1, max)
    var a = ri(0, s)
    return { a: a, op: '+', b: s - a, ans: s }
  }
  function subQ(max) {
    var a = ri(1, max)
    var b = ri(0, a)
    return { a: a, op: '−', b: b, ans: a - b }
  }
  function calcQ(max) { return rnd() < 0.5 ? addQ(max) : subQ(max) }
  function exprText(q) { return q.a + ' ' + q.op + ' ' + q.b }

  /* 十几加减几（11～20 的认识）：10 + 4、14 − 4、13 + 5、17 − 3，不进位不退位 */
  function teenQ() {
    var r = rnd()
    var u = ri(1, 9)
    if (r < 0.25) return { a: 10, op: '+', b: u, ans: 10 + u }
    if (r < 0.45) return { a: 10 + u, op: '−', b: u, ans: 10 }
    if (r < 0.75) {
      var x = ri(1, 8)
      var y = ri(1, 9 - x)
      return { a: 10 + x, op: '+', b: y, ans: 10 + x + y }
    }
    var z = ri(2, 9)
    var w = ri(1, z)
    return { a: 10 + z, op: '−', b: w, ans: 10 + z - w }
  }
  /* 20 以内进位加法：两个一位数，和 11～18 */
  function carryQ() {
    var a = ri(2, 9)
    var b = ri(Math.max(2, 11 - a), 9)
    return rnd() < 0.5 ? { a: a, op: '+', b: b, ans: a + b } : { a: b, op: '+', b: a, ans: a + b }
  }
  /* 按范围出一道：考到进位加法时四成是进位加法，考到 11～20 时三成多是十几加减几 */
  function mixQ(sc) {
    if (sc.carry && rnd() < 0.4) return carryQ()
    if (sc.teen && rnd() < 0.35) return teenQ()
    return calcQ(sc.calcMax)
  }
  /* 错题本里的一道口算在不在这个范围里 */
  function inScope(sc, a, op, b) {
    var ans = op === '+' ? a + b : a - b
    if (!(a >= 0 && b >= 0 && ans >= 0)) return false
    if (Math.max(a, b, ans) <= sc.calcMax) return true
    if (sc.carry && op === '+' && a <= 9 && b <= 9 && ans <= 18) return true
    if (sc.teen && a >= 10 && a <= 19 && ans <= 20) {
      if (op === '+') return b <= 9 && (a === 10 || (a % 10) + b <= 9)
      return b === a - 10 || b <= a % 10
    }
    return false
  }

  /* 一道连加连减：每一步都在 0..max，不出 0 结果、不抵消 */
  function chainQ(max) {
    for (var k = 0; k < 200; k++) {
      var a = ri(1, max)
      var o1 = rnd() < 0.5 ? '+' : '−'
      var b = ri(1, max)
      var v1 = o1 === '+' ? a + b : a - b
      if (v1 < 1 || v1 > max) continue
      var o2 = rnd() < 0.5 ? '+' : '−'
      var c = ri(1, max)
      var v2 = o2 === '+' ? v1 + c : v1 - c
      if (v2 < 0 || v2 > max || (o1 !== o2 && b === c)) continue
      return { text: a + ' ' + o1 + ' ' + b + ' ' + o2 + ' ' + c, ans: v2 }
    }
    return null
  }

  /* ---------- 各大题 ---------- */

  /* 一、直接写得数。must：错题本里没过关的口算（只取范围内的、最多 4 道），每题 1 分 */
  function secCalc(sc, n, must, up) {
    var out = []
    var seen = {}
    ;(must || []).forEach(function (key) {
      if (out.length >= 4) return
      var t = String(key).split(' ')
      if (t.length !== 3 || (t[1] !== '+' && t[1] !== '−')) return
      var a = Number(t[0])
      var b = Number(t[2])
      var ans = t[1] === '+' ? a + b : a - b
      if (!inScope(sc, a, t[1], b) || seen[key]) return
      seen[key] = 1
      out.push({ kind: 'calc', stem: key + ' =', answer: String(ans), review: true, key: key })
    })
    var tries = 0
    var zeros = 0
    while (out.length < n && tries++ < 500) {
      var q
      if (sc.chain && out.length >= n - (up ? 8 : 4)) { /* 提高卷连加连减多一倍 */
        var c = chainQ(sc.calcMax)
        if (!c) continue
        q = { kind: 'calc', stem: c.text + ' =', answer: String(c.ans), key: c.text }
      } else {
        var x = mixQ(sc)
        q = { kind: 'calc', stem: exprText(x) + ' =', answer: String(x.ans), key: exprText(x) }
      }
      if (seen[q.key]) continue
      /* 带 0 的（3 + 0、4 − 0、0 + 2）一张最多 2 道，真卷里也就一两道 */
      var hasZero = / 0( |$)|^0 /.test(q.key) || q.answer === '0'
      if (hasZero && zeros >= 2) continue
      if (hasZero) zeros++
      seen[q.key] = 1
      out.push(q)
    }
    var musts = out.filter(function (q) { return q.review })
    var rest = shuffle(out.filter(function (q) { return !q.review }))
    /* 复习题散在中间，不扎堆在开头 */
    musts.forEach(function (m) { rest.splice(ri(0, rest.length), 0, m) })
    return rest
  }

  var ANIMALS = ['小猫', '小狗', '小兔', '小鸡', '小羊', '小鸭']

  /* 二、填一填：数的顺序、相邻数、最大最小、第几、分与合、括号里填数；考到 11～20 加「几个十几个一」，
     有位置时加一排小动物的左右第几。提高卷换成要多想一步的：符号代数、找规律、两人中间几人、倒推填数 */
  function secFill(sc, up) {
    var list = []
    var M = sc.countMax
    /* 按顺序填数（顺 / 倒）；提高卷是隔一个数（2、4、6…） */
    if (up) {
      var step = pick([2, 2, 3])
      while (step > 1 && step * 4 > M) step-- /* 五个数都要在范围里 */
      var st0 = ri(0, M - step * 4)
      var seq = [0, 1, 2, 3, 4].map(function (i) { return st0 + i * step })
      if (rnd() < 0.4) seq.reverse()
      list.push({ kind: 'fill', stem: '找规律填数：' + seq.slice(0, 3).join('、') + '、{}、{}。', answer: seq[3] + '、' + seq[4], blanks: 2 })
    } else {
      var start = ri(0, M - 5)
      var run = [start, start + 1, start + 2, start + 3, start + 4, start + 5].filter(function (v) { return v <= M })
      if (rnd() < 0.4) run.reverse()
      var holes = [1, 3]
      list.push({ kind: 'fill', stem: '按顺序填数：' + run.map(function (v, i) { return holes.indexOf(i) >= 0 ? '{}' : String(v) }).join('、') + '。',
        answer: holes.map(function (i) { return run[i] }).join('、'), blanks: 2 })
    }
    if (sc.teen) {
      /* 几个十几个一 */
      var tn = ri(11, 19)
      list.push(rnd() < 0.5
        ? { kind: 'fill', stem: tn + ' 里面有 {} 个十和 {} 个一。', answer: '1、' + (tn - 10), blanks: 2 }
        : { kind: 'fill', stem: '1 个十和 ' + (tn - 10) + ' 个一合起来是 {}；20 里面有 {} 个十。', answer: tn + '、2', blanks: 2 })
    }
    /* 相邻数 */
    var nb = ri(1, M - 1)
    list.push({ kind: 'fill', stem: '与 ' + nb + ' 相邻的两个数是 {} 和 {}。', answer: (nb - 1) + '、' + (nb + 1), blanks: 2 })
    if (up && sc.calcMax) {
      /* 符号代数：○ + ○ = 6，○ + △ = 9 */
      var o = ri(1, Math.floor(sc.calcMax / 2))
      var tr = ri(1, sc.calcMax - o)
      list.push({ kind: 'fill', stem: '○ + ○ = ' + (o * 2) + '，○ = {}；○ + △ = ' + (o + tr) + '，△ = {}。', answer: o + '、' + tr, blanks: 2 })
    } else {
      /* 比几大比几小 */
      var lo = ri(0, M - 3)
      list.push({ kind: 'fill', stem: '比 ' + lo + ' 大、比 ' + (lo + 3) + ' 小的数是 {} 和 {}。', answer: (lo + 1) + '、' + (lo + 2), blanks: 2 })
    }
    if (!up) {
      /* 最大最小 */
      var pool = []
      for (var v = 0; v <= M; v++) pool.push(v)
      var nums = shuffle(pool).slice(0, 4)
      list.push({ kind: 'fill', stem: '在 ' + nums.join('、') + ' 这几个数中，最大的是 {}，最小的是 {}。',
        answer: Math.max.apply(null, nums) + '、' + Math.min.apply(null, nums), blanks: 2 })
    }
    /* 第几：基础卷从前数、从后数；提高卷问两人中间几人 */
    var total = ri(6, Math.min(10, Math.max(6, M)))
    if (up) {
      var p1 = ri(1, total - 3)
      var p2 = ri(p1 + 2, total)
      list.push({ kind: 'fill', stem: total + ' 个小朋友排成一队，小红排第 ' + p1 + '，小林排第 ' + p2 + '，她们中间有 {} 人。',
        answer: String(p2 - p1 - 1), blanks: 1 })
    } else {
      var pos = ri(2, total - 1)
      list.push({ kind: 'fill', stem: total + ' 个小朋友排成一队。乐乐从前往后数排第 ' + pos + '，从后往前数排第 {}。',
        answer: String(total - pos + 1), blanks: 1 })
    }
    if (sc.position && sc.clock) {
      /* 期末（北师大）：一排小动物，左右第几 */
      var row = shuffle(ANIMALS).slice(0, 5)
      var k = ri(1, 3)
      list.push({ kind: 'fill', stem: '从左往右排着：' + row.join('、') + '。' + row[k] + '从左数排第 {}，从右数排第 {}；它右边的是 {}。',
        answer: (k + 1) + '、' + (5 - k) + '、' + row[k + 1], blanks: 3 })
    }
    if (sc.calcMax) {
      /* 分与合 */
      var whole = ri(Math.min(4, sc.calcMax), sc.calcMax)
      var part = ri(1, whole - 1)
      list.push({ kind: 'fill', stem: whole + ' 可以分成 ' + part + ' 和 {}；{} 和 ' + part + ' 合起来是 ' + whole + '。',
        answer: (whole - part) + '、' + (whole - part), blanks: 2 })
      if (up) {
        /* 倒推：□ 在中间的连减 */
        for (var g0 = 0; g0 < 100; g0++) {
          var A = ri(5, sc.calcMax)
          var X = ri(1, A - 2)
          var C = ri(1, A - X - 1)
          if (A - X - C < 1) continue
          var E = ri(1, Math.min(9, sc.calcMax - 1))
          var F0 = ri(E + 1, sc.numMax)
          list.push({ kind: 'fill', stem: A + ' − {} − ' + C + ' = ' + (A - X - C) + '　　{} + ' + E + ' = ' + F0,
            answer: X + '、' + (F0 - E), blanks: 2 })
          break
        }
      } else {
        /* 括号里填数 */
        var x1 = addQ(sc.calcMax)
        var x2 = subQ(sc.calcMax)
        for (var g = 0; g < 50 && (x1.a === 0 || x1.b === 0); g++) x1 = addQ(sc.calcMax)
        for (g = 0; g < 50 && (x2.b === 0 || x2.ans === 0 && x2.a === x2.b); g++) x2 = subQ(sc.calcMax)
        list.push({ kind: 'fill', stem: '{} + ' + x1.b + ' = ' + x1.ans + '　　' + x2.a + ' − {} = ' + x2.ans,
          answer: x1.a + '、' + x2.b, blanks: 2 })
      }
    }
    return list
  }

  /* 认钟表（北师大期末）：画三个钟，写几时 / 几时半。提高卷最后一个问「再过 1 小时」 */
  function clockText(h, m) { return h + ' 时' + (m ? '半' : '') }
  function secClock(sc, up) {
    var out = []
    var seen = {}
    var half = ri(0, 2)
    for (var i = 0; i < 3; i++) {
      var h, m
      do { h = ri(1, 12); m = i === half ? 30 : (rnd() < 0.3 ? 30 : 0) } while (seen[h + ':' + m])
      seen[h + ':' + m] = 1
      if (up && i === 2) {
        var h2 = h % 12 + 1
        out.push({ kind: 'clock', fig: { type: 'clock', h: h, m: m }, stem: '再过 1 小时是 {}', answer: clockText(h2, m) })
      } else {
        out.push({ kind: 'clock', fig: { type: 'clock', h: h, m: m }, stem: '{}', answer: clockText(h, m) })
      }
    }
    return out
  }

  /* 判断（期末）：对的打 √，错的打 × */
  var SOLID_FACTS = [
    ['球可以滚动。', '√'], ['圆柱放倒了可以滚动。', '√'], ['正方体的每个面都一样大。', '√'],
    ['长方体的每个面都是正方形。', '×'], ['球有平平的面。', '×'], ['圆柱上下两个面一样大。', '√']
  ]
  function secJudge(sc, n) {
    var makers = [
      function () {
        var q = mixQ(sc)
        var right = rnd() < 0.5
        var shown = right ? q.ans : q.ans + pick([-1, 1])
        if (shown < 0) { shown = q.ans; right = true }
        return [exprText(q) + ' = ' + shown + '。', right]
      },
      function () {
        var x = ri(3, sc.numMax || 10)
        var y = ri(1, x - 1)
        var right = rnd() < 0.5
        return [x + ' 比 ' + y + ' 大 ' + (right ? x - y : x - y + 1) + '。', right]
      },
      function () {
        var a = ri(1, 4)
        var b = ri(a + 1, Math.min(9, a + 4, (sc.numMax || 10) - a))
        if (rnd() < 0.5) return [a + ' + ' + b + ' 和 ' + b + ' + ' + a + ' 的得数一样。', true]
        var right = rnd() < 0.5
        return [a + ' + ' + b + ' = ' + (a + b) + '，所以 ' + (a + b) + ' − ' + a + ' = ' + (right ? b : b + 1) + '。', right]
      },
      function () {
        var t = ri(5, 9)
        var p0 = ri(2, t - 1)
        var right = rnd() < 0.5
        return [t + ' 个小朋友排一队，从前数第 ' + p0 + ' 个，从后数是第 ' + (right ? t - p0 + 1 : t - p0) + ' 个。', right]
      }
    ]
    if (sc.solids) makers.push(function () { var f = pick(SOLID_FACTS); return [f[0], f[1] === '√'] })
    if (sc.teen) makers.push(function () {
      var u = ri(1, 9)
      var right = rnd() < 0.5
      return ['1 个十和 ' + u + ' 个一组成 ' + (right ? 10 + u : u * 10 + 1) + '。', right]
    })
    if (sc.clock) makers.push(function () {
      var h = ri(1, 11)
      var right = rnd() < 0.5
      return right ? ['分针指着 12，时针指着 ' + h + '，是 ' + h + ' 时。', true] : ['时针指着 12，分针指着 ' + h + '，是 ' + h + ' 时。', false]
    })
    for (var tries = 0; tries < 50; tries++) {
      var out = shuffle(makers).slice(0, n).map(function (f) { return f() })
      var yes = out.filter(function (x) { return x[1] }).length
      if (yes >= 2 && n - yes >= 2) {
        return out.map(function (x) { return { kind: 'judge', stem: x[0] + '{}', answer: x[1] ? '√' : '×' } })
      }
    }
    return []
  }

  /* 三、在 ○ 里填 >、<、=。前一半比数，后一半比算式（学了加减以后） */
  function secCompare(sc, n, up) {
    var out = []
    var seen = {}
    var cz = 0
    var tries = 0
    while (out.length < n && tries++ < 300) {
      var left, right, lv, rv
      if (!sc.calcMax || out.length < n / 2) {
        lv = ri(0, sc.countMax)
        rv = rnd() < 0.2 ? lv : ri(0, sc.countMax)
        left = String(lv)
        right = String(rv)
      } else {
        var q = mixQ(sc)
        lv = q.ans
        if (up && rnd() < 0.7) {
          /* 提高卷：两边都是算式 */
          var q2 = mixQ(sc)
          rv = q2.ans
          right = exprText(q2)
        } else {
          rv = rnd() < 0.3 ? lv : Math.max(0, Math.min(sc.numMax, lv + pick([-1, 1, 2, -2])))
          right = String(rv)
        }
        left = exprText(q)
      }
      var k = left + '|' + right
      if (seen[k] || left === right) continue
      if (/(^| )0( |$)/.test(left + ' ' + right)) { if (cz >= 1) continue; cz++ }
      seen[k] = 1
      out.push({ kind: 'cmp', stem: left + ' ○ ' + right, answer: lv > rv ? '>' : lv < rv ? '<' : '=' })
    }
    return out
  }

  /* 四、在 ○ 里填 + 或 − */
  function secSign(sc, n) {
    var out = []
    var seen = {}
    var sz = 0
    var tries = 0
    while (out.length < n && tries++ < 300) {
      var q = mixQ(sc)
      if (q.b === 0) continue /* 加 0 减 0 两个都对，不出 */
      if (q.a === 0 || q.ans === 0) { if (sz >= 1) continue; sz++ }
      var k = q.a + '|' + q.b + '|' + q.ans
      if (seen[k]) continue
      seen[k] = 1
      out.push({ kind: 'sign', stem: q.a + ' ○ ' + q.b + ' = ' + q.ans, answer: q.op === '+' ? '+' : '−' })
    }
    return out
  }

  var CATS = [
    ['水果', ['苹果', '香蕉', '梨', '桃子', '葡萄', '西瓜']],
    ['蔬菜', ['白菜', '萝卜', '黄瓜', '茄子', '土豆']],
    ['动物', ['小猫', '小狗', '小兔', '小鸡', '小羊']],
    ['文具', ['铅笔', '橡皮', '尺子', '书包', '本子']],
    ['交通工具', ['汽车', '火车', '飞机', '轮船', '自行车']]
  ]

  /* 五、选一选（每题 2 分） */
  var SOLID_THINGS = [['足球', '球'], ['易拉罐', '圆柱'], ['魔方', '正方体'], ['牙膏盒', '长方体'], ['乒乓球', '球'],
    ['茶叶罐', '圆柱'], ['骰子', '正方体'], ['砖块', '长方体']]
  function secChoose(sc, up) {
    var out = []
    var circled = ['①', '②', '③', '④']
    function opts(list) { return list.map(function (t, i) { return circled[i] + ' ' + t }) }
    if (up) {
      /* 提高卷：锯木头、给几个就一样多，再加上和基础卷共用的几道 */
      var seg = ri(3, 6)
      var cs0 = shuffle([seg - 1, seg, seg + 1])
      out.push({ kind: 'choose', stem: '把一根木头锯成 ' + seg + ' 段，要锯 {} 次。', opts: opts(cs0.map(String)), answer: circled[cs0.indexOf(seg - 1)] })
      if (sc.calcMax >= 10) {
        var kk = ri(1, 3)
        var big = ri(2 * kk + 1, 10)
        var cs1 = shuffle([kk, 2 * kk, kk === 1 ? 3 : kk + 1])
        out.push({ kind: 'choose', stem: '哥哥有 ' + big + ' 颗糖，弟弟有 ' + (big - 2 * kk) + ' 颗。哥哥给弟弟 {} 颗，两人就一样多。',
          opts: opts(cs1.map(String)), answer: circled[cs1.indexOf(kk)] })
      }
    }
    /* 排队：前面有 a 人，后面有 b 人（提高卷已有锯木头、一样多，这道和下面「哪个问题」不出） */
    var a = ri(1, 4)
    var b = ri(1, 4)
    var right = a + b + 1
    var choices = shuffle([right, a + b, right + 1])
    if (!up) out.push({ kind: 'choose', stem: '同学们排成一队，小明前面有 ' + a + ' 人，后面有 ' + b + ' 人。这一队一共有 {} 人。',
      opts: opts(choices.map(String)), answer: circled[choices.indexOf(right)] })
    if (sc.calcMax) {
      /* 哪个问题能用 a + b 解决 */
      var x = ri(2, Math.min(5, sc.calcMax - 1))
      var y = ri(1, sc.calcMax - x)
      var stories = shuffle([
        ['树上有 ' + x + ' 只小鸟，又飞来 ' + y + ' 只。一共有几只？', true],
        ['树上有 ' + (x + y) + ' 只小鸟，飞走了 ' + y + ' 只。还剩几只？', false],
        ['鱼缸里有 ' + (x + y) + ' 条鱼，捞走 ' + x + ' 条。还剩几条？', false]
      ])
      if (!up) out.push({ kind: 'choose', stem: '下面能用「' + x + ' + ' + y + '」解决的问题是 {}。',
        opts: opts(stories.map(function (s) { return s[0] })), answer: circled[stories.findIndex(function (s) { return s[1] })] })
      /* □ 里最大能填几 */
      var t = ri(4, sc.calcMax)
      var c = ri(1, t - 2)
      var best = t - c - 1
      var cs = shuffle([best, best + 1, Math.max(0, best - 1)].filter(function (v, i, arr) { return arr.indexOf(v) === i }))
      out.push({ kind: 'choose', stem: c + ' + □ < ' + t + '，□ 里最大能填 {}。',
        opts: opts(cs.map(String)), answer: circled[cs.indexOf(best)] })
    }
    if (sc.solids && (sc.clock || sc.teen || up)) {
      /* 立体图形（期末）：像什么形状 */
      var th = pick(SOLID_THINGS)
      var four = shuffle(['长方体', '正方体', '圆柱', '球'])
      out.push({ kind: 'choose', stem: '像' + th[0] + '这样的物体，形状是 {}。', opts: opts(four), answer: circled[four.indexOf(th[1])] })
    }
    if (sc.sort) {
      /* 不同类的是哪个 */
      var two = shuffle(CATS).slice(0, 2)
      var same = shuffle(two[0][1]).slice(0, 3)
      var odd = pick(two[1][1])
      var items = shuffle(same.concat([odd]))
      out.push({ kind: 'choose', stem: '下面哪一个和另外三个不是同一类？{}',
        opts: opts(items), answer: circled[items.indexOf(odd)] })
    }
    return out
  }

  /* 六、看图列式（每题 3 分）：一组和另一组合起来；或一共几个、划掉几个 */
  function secPicture(sc, n) {
    var out = []
    var syms = ['●', '▲', '■', '★']
    for (var i = 0; i < n; i++) {
      var sym = syms[i % syms.length]
      if (i % 2 === 0) {
        var a = ri(1, sc.calcMax - 1)
        var b = ri(1, sc.calcMax - a)
        out.push({ kind: 'pic', fig: { type: 'rows', rows: [{ sym: sym, n: a }, { sym: sym, n: b }], ask: '一共有几个？' },
          stem: '[] ○ [] = []（个）', answer: a + ' + ' + b + ' = ' + (a + b) + '（个）' })
      } else {
        var t = ri(2, sc.calcMax)
        var c = ri(1, t - 1)
        out.push({ kind: 'pic', fig: { type: 'rows', rows: [{ sym: sym, n: t, cross: c }], ask: '划掉 ' + c + ' 个，还剩几个？' },
          stem: '[] ○ [] = []（个）', answer: t + ' − ' + c + ' = ' + (t - c) + '（个）' })
      }
    }
    return out
  }

  /* 七、画一画 / 分一分（北师大：整理与分类；上下左右） */
  function secDraw(sc) {
    var out = []
    var base = ri(2, 5)
    var more = ri(1, 3)
    var less = rnd() < 0.5
    out.push({ kind: 'draw', fig: { type: 'rows', rows: [{ sym: '△', n: base }] },
      stem: less ? '画 ○，○ 比 △ 少 ' + Math.min(more, base - 1) + ' 个。' : '画 ○，○ 比 △ 多 ' + more + ' 个。',
      answer: '画 ' + (less ? base - Math.min(more, base - 1) : base + more) + ' 个 ○', lines: 1 })
    if (sc.position) {
      var sides = shuffle([['左边', '右边'], ['上面', '下面']])[0]
      var marks = shuffle(['☆', '○', '△'])
      out.push({ kind: 'draw', fig: { type: 'box' },
        stem: '在 □ 的' + sides[0] + '画 ' + marks[0] + '，' + sides[1] + '画 ' + marks[1] + '。',
        answer: marks[0] + ' 在' + sides[0] + '，' + marks[1] + ' 在' + sides[1], lines: 0 })
    }
    if (sc.sort) {
      var shapes = []
      var cnt = { '○': ri(2, 4), '△': ri(1, 4), '□': ri(1, 3) }
      Object.keys(cnt).forEach(function (k) { for (var i = 0; i < cnt[k]; i++) shapes.push(k) })
      shapes = shuffle(shapes)
      out.push({ kind: 'fill', fig: { type: 'seq', items: shapes },
        stem: '分一分，数一数：○ 有 {} 个，△ 有 {} 个，□ 有 {} 个。', blanks: 3,
        answer: cnt['○'] + '、' + cnt['△'] + '、' + cnt['□'] })
    }
    return out
  }

  var NAMES = ['乐乐', '淘气', '笑笑', '小明', '丁丁', '冬冬']
  var THINGS = [['个', '苹果'], ['支', '铅笔'], ['本', '故事书'], ['朵', '小红花'], ['颗', '糖'], ['个', '气球']]

  /* 八、解决问题（每题 5 分） */
  function secWord(sc, n, up) {
    var out = []
    var M = sc.calcMax
    if (up) return wordUp(sc, n)
    var makers = [
      function () {
        var who = pick(NAMES)
        var th = pick(THINGS)
        var a = ri(1, M - 1)
        var b = ri(1, M - a)
        return { stem: who + '有 ' + a + ' ' + th[0] + th[1] + '，妈妈又给了 ' + b + ' ' + th[0] + '。现在一共有几' + th[0] + '？',
          answer: a + ' + ' + b + ' = ' + (a + b) + '（' + th[0] + '）' }
      },
      function () {
        var a = ri(2, M)
        var b = ri(1, a - 1)
        return { stem: '树上有 ' + a + ' 只小鸟，飞走了 ' + b + ' 只。还剩几只？', answer: a + ' − ' + b + ' = ' + (a - b) + '（只）' }
      },
      function () {
        var a = ri(3, M)
        var left = ri(1, a - 1)
        return { stem: '草地上原来有 ' + a + ' 个小朋友在玩，走了几个以后，还剩 ' + left + ' 个。走了几个？',
          answer: a + ' − ' + left + ' = ' + (a - left) + '（个）' }
      },
      function () {
        var need = ri(3, M)
        var have = ri(1, need - 1)
        return { stem: '小兔要拔 ' + need + ' 个萝卜，已经拔了 ' + have + ' 个。还要拔几个？', answer: need + ' − ' + have + ' = ' + (need - have) + '（个）' }
      },
      function () {
        var a = ri(1, M - 1)
        var b = ri(1, M - a)
        return { stem: '小明有 ' + a + ' 支铅笔，小红有 ' + b + ' 支铅笔。两人一共有几支铅笔？', answer: a + ' + ' + b + ' = ' + (a + b) + '（支）' }
      }
    ]
    if (sc.carry) {
      /* 进位加法的应用题 */
      makers.unshift(function () {
        var q = carryQ()
        return { stem: '一年级一班有 ' + q.a + ' 个同学参加跳绳比赛，二班有 ' + q.b + ' 个同学参加。两个班一共有几个同学参加？',
          answer: q.a + ' + ' + q.b + ' = ' + q.ans + '（个）' }
      })
    }
    if (sc.chain) {
      makers.push(function () {
        for (var k = 0; k < 100; k++) {
          var a = ri(3, M)
          var down = ri(1, a - 1)
          var up = ri(1, M - (a - down))
          if (up === down) continue
          return { stem: '车上原来有 ' + a + ' 人，下去 ' + down + ' 人，又上来 ' + up + ' 人。车上现在有几人？',
            answer: a + ' − ' + down + ' + ' + up + ' = ' + (a - down + up) + '（人）' }
        }
        return null
      })
    }
    var order = shuffle(makers)
    if (sc.chain) order.unshift(order.splice(order.length - 1, 1)[0]) /* 有连加连减时保证出一道 */
    for (var i = 0; i < order.length && out.length < n; i++) {
      var w = order[i]()
      if (w) out.push({ kind: 'word', stem: w.stem, answer: w.answer, lines: 2 })
    }
    return out
  }

  /* 解决问题 · 提高卷：倒推、两步（先比再合）、先送后得、排队两头数、给几个一样多 */
  function wordUp(sc, n) {
    var M = sc.calcMax
    var makers = [
      function () {
        var b = ri(1, M - 2)
        var c = ri(1, M - b)
        return { stem: '小明送给同学 ' + b + ' 张卡片后，还剩 ' + c + ' 张。小明原来有几张卡片？', answer: c + ' + ' + b + ' = ' + (b + c) + '（张）' }
      },
      function () {
        var cap = Math.max(M, sc.numMax)
        var a, b
        do { a = ri(3, M); b = ri(1, a - 1) } while (a + (a - b) > cap) /* 两人一共也不超范围 */
        var c = a - b
        return { stem: '哥哥有 ' + a + ' 本书，弟弟比哥哥少 ' + b + ' 本。弟弟有几本？两人一共有几本？',
          answer: a + ' − ' + b + ' = ' + c + '（本），' + a + ' + ' + c + ' = ' + (a + c) + '（本）' }
      },
      function () {
        for (var k = 0; k < 100; k++) {
          var a = ri(3, M)
          var b = ri(1, a - 1)
          var c = ri(1, M - (a - b))
          if (b === c) continue
          return { stem: '笑笑有 ' + a + ' 朵小红花，送给淘气 ' + b + ' 朵，老师又奖给她 ' + c + ' 朵。笑笑现在有几朵？',
            answer: a + ' − ' + b + ' + ' + c + ' = ' + (a - b + c) + '（朵）' }
        }
        return null
      },
      function () {
        var a = ri(2, Math.min(6, M - 1))
        var b = ri(2, Math.min(6, M + 1 - a))
        return { stem: '小朋友排队，丁丁从前往后数排第 ' + a + '，从后往前数排第 ' + b + '。这一队一共有几人？',
          answer: a + ' + ' + b + ' − 1 = ' + (a + b - 1) + '（人）' }
      },
      function () {
        var k = ri(1, 3)
        var big = ri(2 * k + 1, M)
        return { stem: '盘子里有 ' + big + ' 个桃，篮子里有 ' + (big - 2 * k) + ' 个。从盘子里拿几个放进篮子，两边就一样多？',
          answer: big + ' − ' + (big - 2 * k) + ' = ' + (2 * k) + '，' + (2 * k) + ' = ' + k + ' + ' + k + '，拿 ' + k + ' 个' }
      },
      function () {
        var need = ri(5, M)
        var have = ri(1, need - 2)
        var more = ri(1, need - have - 1)
        return { stem: '要折 ' + need + ' 只纸鹤，已经折了 ' + have + ' 只，又折了 ' + more + ' 只。还要折几只？',
          answer: need + ' − ' + have + ' − ' + more + ' = ' + (need - have - more) + '（只）' }
      }
    ]
    var out = []
    var order = shuffle(makers)
    for (var i = 0; i < order.length && out.length < n; i++) {
      var w = order[i]()
      if (w) out.push({ kind: 'word', stem: w.stem, answer: w.answer, lines: 2 })
    }
    return out
  }

  /* 附加题：排队两头数；（ ）里最大能填几。提高卷：1、2、3、4 填等式；符号代数 */
  function secBonus(sc, up) {
    if (up && sc.calcMax >= 10) {
      var st = ri(1, 3)
      var s1 = ri(2, 3)
      return [
        { kind: 'fill', stem: '把 ' + [st, st + 1, st + 2, st + 3].join('、') + ' 各用一次，填成等式：{} + {} = {} + {}', blanks: 4,
          answer: st + ' + ' + (st + 3) + ' = ' + (st + 1) + ' + ' + (st + 2) + '（答案不唯一）' },
        { kind: 'fill', stem: '☆ + ☆ + ☆ = ' + (s1 * 3) + '，☆ + △ = ' + (s1 + 5) + '。☆ = {}，△ = {}。', blanks: 2, answer: s1 + '、5' }
      ]
    }
    var a = ri(2, 5)
    var b = ri(2, 5)
    var out = [{ kind: 'word', stem: '小朋友排队做操，丽丽从前往后数排第 ' + a + '，从后往前数排第 ' + b + '。这一队一共有几个小朋友？',
      answer: a + ' + ' + b + ' − 1 = ' + (a + b - 1) + '（个）', lines: 2 }]
    if (sc.calcMax) {
      var t = ri(4, sc.calcMax)
      var c = ri(1, t - 2)
      var t2 = ri(4, sc.calcMax)
      var c2 = ri(1, t2 - 2)
      out.push({ kind: 'fill', stem: '括号里最大能填几？　' + c + ' + {} < ' + t + '　　' + t2 + ' − {} > ' + c2, blanks: 2,
        answer: (t - c - 1) + '、' + (t2 - c2 - 1) })
    }
    return out
  }

  /* ---------- 组卷 ---------- */

  /*
   * opts：{ book, kind（'mid' 期中 / 'final' 期末）, level（'base' 卷一基础 / 'up' 卷二提高）, upTo（考到第几单元，下标；
   *         不给就按 kind 取 SCOPES 的 midterm / final）, seed, must（错题本里没过关的口算 key）, avoid（不要出的口算 key，
   *         两套一起打时卷二避开卷一的口算）, only（错题练习卷：只出这几种题型，见 TAGS；不凑 100 分、不带附加题） }
   * 返回 { scope, kind, level, title, sub, sections: [{ id, no, title, score, items }], bonus, total }
   * 每道题带 tag（= 所在大题的 id），打分时按它记错题（js/sheets-core.js 复习卷 fuxi）
   */
  var NO = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二']
  var TAGS = {
    calc: '直接写得数', fill: '填一填', clock: '认钟表', cmp: '比大小', sign: '填符号', judge: '判断', choose: '选一选',
    pic: '看图列式', draw: '画一画、分一分', word: '解决问题'
  }
  var KIND_NAME = { mid: '期中', final: '期末' }
  var LEVEL_NAME = { base: '（一）基础', up: '（二）提高' }
  var FULL = 100
  function build(opts) {
    opts = opts || {}
    var book = opts.book || 'bsd1a'
    var S0 = SCOPES[book]
    if (!S0) return null
    var kind = opts.kind === 'final' ? 'final' : 'mid'
    var up = opts.level === 'up'
    var sc = scopeOf(book, opts.upTo == null ? (kind === 'final' ? S0.final : S0.midterm) : opts.upTo)
    rnd = opts.seed ? makeRandom(opts.seed) : Math.random
    var only = Array.isArray(opts.only) && opts.only.length ? opts.only : null
    var want = function (id) { return !only || only.indexOf(id) >= 0 }
    var secs = []
    function add(id, title, items, each, note) {
      if (!items.length || !want(id)) return
      items.forEach(function (q) { q.tag = id })
      var blanks = items.reduce(function (s, q) { return s + (q.blanks || 1) }, 0)
      var score = each === 'blank' ? blanks : items.length * each
      secs.push({ id: id, title: title, items: items, each: each, score: score, note: note || (each === 'blank' ? '每空 1 分' : '每题 ' + each + ' 分') })
    }
    /* 先出分数固定的大题，再定口算、解决问题、比大小的题数，凑满 100 分（和学校的卷子一样）：
       口算基础卷 16 道起、提高卷 12 道起，按一行 4 道加（提高卷最多 16 道、基础卷最多 24 道）；
       还差就多一道解决问题（5 分），最多 6 道；零头补比大小（都是一行 4 道，尽量凑整行）。错题练习卷（only）不凑分 */
    var fill = secFill(sc, up)
    var clock = sc.clock ? secClock(sc, up) : []
    var sign = sc.calcMax && kind !== 'final' ? secSign(sc, up ? 4 : 6) : [] /* 期末真卷不出填符号 */
    var judge = kind === 'final' ? secJudge(sc, 5) : []
    var choose = secChoose(sc, up)
    var pic = sc.calcMax ? secPicture(sc, up || kind === 'final' ? 2 : 4) : []
    var draw = secDraw(sc)
    var words = sc.calcMax ? secWord(sc, 6, up) : []
    var calcPool = sc.calcMax ? secCalc(sc, 24, opts.must, up) : []
    if (opts.avoid && opts.avoid.length) {
      var av = {}
      opts.avoid.forEach(function (k) { av[k] = 1 })
      calcPool = calcPool.filter(function (q) { return q.review || !av[q.key] })
    }
    var calcMin = up ? 12 : 16
    var calcCap = Math.min(up ? 16 : 24, calcPool.length)
    var nCalc = Math.min(calcMin, calcPool.length)
    var nWord = Math.min(up ? 5 : 4, words.length)
    var nCmp = 8
    if (!only && sc.calcMax) {
      var fixed = fill.reduce(function (t, q) { return t + (q.blanks || 1) }, 0) + clock.length * 2 + sign.length + judge.length +
        choose.length * 2 + pic.length * 3 + draw.reduce(function (t, q) { return t + (q.kind === 'fill' ? (q.blanks || 1) : 3) }, 0)
      var gap = FULL - fixed - nCalc - nWord * 5 - nCmp
      while (gap >= 4 && nCalc + 4 <= calcCap) { nCalc += 4; gap -= 4 }
      while (gap >= 5 && nWord < words.length) { nWord++; gap -= 5 }
      if (gap > 0) { var addC = Math.min(gap, 8); nCmp += addC; gap -= addC }
      if (gap > 0) { var addK = Math.min(gap, calcPool.length - nCalc); nCalc += addK; gap -= addK }
      if (gap > 0) nCmp += gap /* 考到前面几个单元、口算题不够时，零头都给比大小 */
      /* 多出来了（提高卷大题多）：先减比大小，再减口算 */
      while (gap < 0 && nCmp > 4) { nCmp--; gap++ }
      while (gap < 0 && nCalc > 8) { nCalc--; gap++ }
    }
    /* 口算多出来的从后往前去掉普通题，错题本里的题留着 */
    var calc = calcPool.slice()
    for (var i = calc.length - 1; i >= 0 && calc.length > nCalc; i--) if (!calc[i].review) calc.splice(i, 1)
    if (sc.calcMax) add('calc', '直接写得数', calc, 1)
    add('fill', '填一填', fill, 'blank')
    add('clock', '认一认，写出钟面上的时间', clock, 2)
    add('cmp', '在 ○ 里填上「>」「<」或「=」', secCompare(sc, nCmp, up), 1)
    add('sign', '在 ○ 里填上「+」或「−」', sign, 1)
    add('judge', '判断（对的画「√」，错的画「×」）', judge, 1)
    add('choose', '选一选（把正确答案的序号填在括号里）', choose, 2)
    add('pic', '看图列式计算', pic, 3)
    add('draw', sc.sort ? '画一画，分一分' : '画一画', draw, 3, draw.some(function (q) { return q.kind === 'fill' }) ? '画一画每题 3 分，分一分每空 1 分' : null)
    add('word', '解决问题', words.slice(0, nWord), 5)
    /* 画一画、分一分混着两种计分：按实际算 */
    secs.forEach(function (x) {
      if (x.id === 'draw') x.score = x.items.reduce(function (t, q) { return t + (q.kind === 'fill' ? (q.blanks || 1) : 3) }, 0)
    })
    secs.forEach(function (s, i) { s.no = NO[i] })
    var bonus = only ? null : secBonus(sc, up)
    var total = secs.reduce(function (s, x) { return s + x.score }, 0)
    return {
      scope: sc, kind: kind, level: up ? 'up' : 'base',
      title: only ? '一年级数学上册 · 错题练习卷' : '一年级数学上册 · ' + KIND_NAME[kind] + '复习卷' + LEVEL_NAME[up ? 'up' : 'base'],
      sub: sc.name + '　考到' + sc.unitName,
      sections: secs,
      bonus: bonus ? { id: 'bonus', title: '附加题', items: bonus, score: 10, note: '共 10 分，不计入总分' } : null,
      total: total
    }
  }

  root.SumSum = root.SumSum || {}
  root.SumSum.fuxi = { SCOPES: SCOPES, TAGS: TAGS, KIND_NAME: KIND_NAME, scopeOf: scopeOf, build: build }
})(typeof window !== 'undefined' ? window : globalThis)
