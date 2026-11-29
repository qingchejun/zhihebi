/**
 * 复习卷（2026-11-29 会员方案第 5 期起步：先做一年级上册期中，北师大版优先，各版本都要有）。
 *
 * 题型照近两年各地一年级期中真卷整理（docs/superpowers/specs/2026-11-29-qizhong-real-papers.md），
 * 题目全部由这里现出，不搬任何原题。一张卷照真卷排：直接写得数、填一填、比大小、填 + −、选一选、
 * 看图列式、画一画 / 分一分、解决问题、附加题，满分 100 分左右（按范围增减大题）。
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
     chain：连加连减；sort：整理与分类；position：上下左右；solids：立体图形。
     期中默认考到哪：midterm */
  var SCOPES = {
    bsd1a: {
      name: '北师大版一年级上册',
      units: ['我上学啦', '第一单元 生活中的数', '第二单元 5 以内数加与减', '第三单元 整理与分类', '第四单元 10 以内数加与减', '第五单元 有趣的立体图形'],
      count: 1, calc5: 2, calc10: 4, chain: 4, sort: 3, position: 2, solids: 5,
      midterm: 3
    },
    rj1a: {
      name: '人教版一年级上册',
      units: ['数学游戏', '第一单元 5 以内数的认识和加、减法', '第二单元 6～10 的认识和加、减法', '第三单元 认识立体图形'],
      count: 1, calc5: 1, calc10: 2, chain: 2, sort: 99, position: 0, solids: 3,
      midterm: 2
    }
  }

  /* 某版本考到第 upTo 单元时的范围 */
  function scopeOf(book, upTo) {
    var s = SCOPES[book]
    if (!s) return null
    var u = Math.max(0, Math.min(s.units.length - 1, upTo == null ? s.midterm : upTo))
    var on = function (k) { return s[k] <= u }
    return {
      book: book, upTo: u, name: s.name, unitName: s.units[u],
      countMax: on('count') ? 10 : 5,
      calcMax: on('calc10') ? 10 : on('calc5') ? 5 : 0,
      chain: on('chain'), sort: on('sort'), position: on('position'), solids: on('solids')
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
  function secCalc(sc, n, must) {
    var out = []
    var seen = {}
    ;(must || []).forEach(function (key) {
      if (out.length >= 4) return
      var t = String(key).split(' ')
      if (t.length !== 3 || (t[1] !== '+' && t[1] !== '−')) return
      var a = Number(t[0])
      var b = Number(t[2])
      var ans = t[1] === '+' ? a + b : a - b
      if (!(a >= 0 && b >= 0 && ans >= 0) || Math.max(a, b, ans) > sc.calcMax || seen[key]) return
      seen[key] = 1
      out.push({ kind: 'calc', stem: key + ' =', answer: String(ans), review: true, key: key })
    })
    var tries = 0
    var zeros = 0
    while (out.length < n && tries++ < 500) {
      var q
      if (sc.chain && out.length >= n - 4) {
        var c = chainQ(sc.calcMax)
        if (!c) continue
        q = { kind: 'calc', stem: c.text + ' =', answer: String(c.ans), key: c.text }
      } else {
        var x = calcQ(sc.calcMax)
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

  /* 二、填一填：数的顺序、相邻数、最大最小、第几、分与合、括号里填数 */
  function secFill(sc) {
    var list = []
    var M = sc.countMax
    /* 按顺序填数（顺 / 倒） */
    var start = ri(0, M - 5)
    var run = [start, start + 1, start + 2, start + 3, start + 4, start + 5].filter(function (v) { return v <= M })
    if (rnd() < 0.4) run.reverse()
    var holes = [1, 3]
    list.push({ kind: 'fill', stem: '按顺序填数：' + run.map(function (v, i) { return holes.indexOf(i) >= 0 ? '{}' : String(v) }).join('、') + '。',
      answer: holes.map(function (i) { return run[i] }).join('、'), blanks: 2 })
    /* 相邻数 */
    var nb = ri(1, M - 1)
    list.push({ kind: 'fill', stem: '与 ' + nb + ' 相邻的两个数是 {} 和 {}。', answer: (nb - 1) + '、' + (nb + 1), blanks: 2 })
    /* 比几大比几小 */
    var lo = ri(0, M - 3)
    list.push({ kind: 'fill', stem: '比 ' + lo + ' 大、比 ' + (lo + 3) + ' 小的数是 {} 和 {}。', answer: (lo + 1) + '、' + (lo + 2), blanks: 2 })
    /* 最大最小 */
    var nums = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(function (v) { return v <= M })).slice(0, 4)
    list.push({ kind: 'fill', stem: '在 ' + nums.join('、') + ' 这几个数中，最大的是 {}，最小的是 {}。',
      answer: Math.max.apply(null, nums) + '、' + Math.min.apply(null, nums), blanks: 2 })
    /* 第几（从前、从后） */
    var total = ri(6, Math.min(10, Math.max(6, M)))
    var pos = ri(2, total - 1)
    list.push({ kind: 'fill', stem: total + ' 个小朋友排成一队。乐乐从前往后数排第 ' + pos + '，从后往前数排第 {}。',
      answer: String(total - pos + 1), blanks: 1 })
    if (sc.calcMax) {
      /* 分与合 */
      var whole = ri(Math.min(4, sc.calcMax), sc.calcMax)
      var part = ri(1, whole - 1)
      list.push({ kind: 'fill', stem: whole + ' 可以分成 ' + part + ' 和 {}；{} 和 ' + part + ' 合起来是 ' + whole + '。',
        answer: (whole - part) + '、' + (whole - part), blanks: 2 })
      /* 括号里填数 */
      var x1 = addQ(sc.calcMax)
      var x2 = subQ(sc.calcMax)
      for (var g = 0; g < 50 && (x1.a === 0 || x1.b === 0); g++) x1 = addQ(sc.calcMax)
      for (g = 0; g < 50 && (x2.b === 0 || x2.ans === 0 && x2.a === x2.b); g++) x2 = subQ(sc.calcMax)
      list.push({ kind: 'fill', stem: '{} + ' + x1.b + ' = ' + x1.ans + '　　' + x2.a + ' − {} = ' + x2.ans,
        answer: x1.a + '、' + x2.b, blanks: 2 })
    }
    return list
  }

  /* 三、在 ○ 里填 >、<、=。前一半比数，后一半比算式（学了加减以后） */
  function secCompare(sc, n) {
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
        var q = calcQ(sc.calcMax)
        lv = q.ans
        rv = rnd() < 0.3 ? lv : Math.max(0, Math.min(sc.calcMax, lv + pick([-1, 1, 2, -2])))
        left = exprText(q)
        right = String(rv)
      }
      var k = left + '|' + right
      if (seen[k]) continue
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
      var q = calcQ(sc.calcMax)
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
  function secChoose(sc) {
    var out = []
    var circled = ['①', '②', '③', '④']
    function opts(list) { return list.map(function (t, i) { return circled[i] + ' ' + t }) }
    /* 排队：前面有 a 人，后面有 b 人 */
    var a = ri(1, 4)
    var b = ri(1, 4)
    var right = a + b + 1
    var choices = shuffle([right, a + b, right + 1])
    out.push({ kind: 'choose', stem: '同学们排成一队，小明前面有 ' + a + ' 人，后面有 ' + b + ' 人。这一队一共有 {} 人。',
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
      out.push({ kind: 'choose', stem: '下面能用「' + x + ' + ' + y + '」解决的问题是 {}。',
        opts: opts(stories.map(function (s) { return s[0] })), answer: circled[stories.findIndex(function (s) { return s[1] })] })
      /* □ 里最大能填几 */
      var t = ri(4, sc.calcMax)
      var c = ri(1, t - 2)
      var best = t - c - 1
      var cs = shuffle([best, best + 1, Math.max(0, best - 1)].filter(function (v, i, arr) { return arr.indexOf(v) === i }))
      out.push({ kind: 'choose', stem: c + ' + □ < ' + t + '，□ 里最大能填 {}。',
        opts: opts(cs.map(String)), answer: circled[cs.indexOf(best)] })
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
  function secWord(sc, n) {
    var out = []
    var M = sc.calcMax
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

  /* 附加题：排队两头数；（ ）里最大能填几 */
  function secBonus(sc) {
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
   * opts：{ book, upTo（考到第几单元，下标）, seed, must（错题本里没过关的口算 key）,
   *         only（错题练习卷：只出这几种题型，见 TAGS；不凑 100 分、不带附加题） }
   * 返回 { scope, title, sections: [{ id, no, title, score, items }], bonus, total }
   * 每道题带 tag（= 所在大题的 id），打分时按它记错题（js/sheets-core.js 复习卷 fuxi）
   */
  var NO = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十']
  var TAGS = {
    calc: '直接写得数', fill: '填一填', cmp: '比大小', sign: '填符号', choose: '选一选',
    pic: '看图列式', draw: '画一画、分一分', word: '解决问题'
  }
  var FULL = 100
  function build(opts) {
    opts = opts || {}
    var sc = scopeOf(opts.book || 'bsd1a', opts.upTo)
    if (!sc) return null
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
       口算 16 道起，按一行 4 道加，最多 24 道（5 以内的题不够 24 道就到不了）；还差就多一道解决问题（5 分），最多 6 道；
       零头补比大小（都是一行 4 道，尽量凑整行）。错题练习卷（only）不凑分 */
    var fill = secFill(sc)
    var sign = sc.calcMax ? secSign(sc, 6) : []
    var choose = secChoose(sc)
    var pic = sc.calcMax ? secPicture(sc, 4) : []
    var draw = secDraw(sc)
    var words = sc.calcMax ? secWord(sc, 6) : []
    var calcPool = sc.calcMax ? secCalc(sc, 24, opts.must) : []
    var nCalc = Math.min(16, calcPool.length)
    var nWord = Math.min(4, words.length)
    var nCmp = 8
    if (!only && sc.calcMax) {
      var fixed = fill.reduce(function (t, q) { return t + (q.blanks || 1) }, 0) + sign.length + choose.length * 2 + pic.length * 3 + draw.length * 3
      var gap = FULL - fixed - nCalc - nWord * 5 - nCmp
      while (gap >= 4 && nCalc + 4 <= calcPool.length) { nCalc += 4; gap -= 4 }
      while (gap >= 5 && nWord < words.length) { nWord++; gap -= 5 }
      if (gap > 0) nCmp += Math.min(gap, 8)
    }
    /* 口算多出来的从后往前去掉普通题，错题本里的题留着 */
    var calc = calcPool.slice()
    for (var i = calc.length - 1; i >= 0 && calc.length > nCalc; i--) if (!calc[i].review) calc.splice(i, 1)
    if (sc.calcMax) add('calc', '直接写得数', calc, 1)
    add('fill', '填一填', fill, 'blank')
    add('cmp', '在 ○ 里填上「>」「<」或「=」', secCompare(sc, nCmp), 1)
    add('sign', '在 ○ 里填上「+」或「−」', sign, 1)
    add('choose', '选一选（把正确答案的序号填在括号里）', choose, 2)
    add('pic', '看图列式计算', pic, 3)
    add('draw', sc.sort ? '画一画，分一分' : '画一画', draw, 3)
    add('word', '解决问题', words.slice(0, nWord), 5)
    secs.forEach(function (s, i) { s.no = NO[i] })
    var bonus = only ? null : secBonus(sc)
    var total = secs.reduce(function (s, x) { return s + x.score }, 0)
    return {
      scope: sc,
      title: only ? '一年级数学上册 · 错题练习卷' : '一年级数学上册 · 期中复习卷',
      sub: sc.name + '　考到' + sc.unitName,
      sections: secs,
      bonus: bonus ? { id: 'bonus', title: '附加题', items: bonus, score: 10, note: '共 10 分，不计入总分' } : null,
      total: total
    }
  }

  root.SumSum = root.SumSum || {}
  root.SumSum.fuxi = { SCOPES: SCOPES, TAGS: TAGS, scopeOf: scopeOf, build: build }
})(typeof window !== 'undefined' ? window : globalThis)
