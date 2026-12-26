/**
 * 奥数知识点注册表 + 公共工具 + 首个知识点「03 移多补少（基础篇）」
 * （无 DOM 依赖，可在 node 中直接测试）。
 *
 * 新增知识点时：新建 js/aoshu-topic-<id>.js（在本文件之后、aoshu-settings.js 之前加载），
 * 用 SumSum.aoshu.util 里的工具写生成器，往 SumSum.aoshu.topics / topicList 注册即可。
 * 知识点对象：{ id, no(本册里的课号,如'03'), stage(册:'L1'一年级上|'L1B'一年级下|'L2'二年级), name(与大纲一致),
 *              lesson(讲解页内容), variants: [{id, setting, label, def?, gen}], generate, titleFor }
 *
 * 奥数题对象（文字应用题，与口算的 tokens 模型不同）：
 *  - topic:     知识点 id
 *  - variant:   变式 id
 *  - stem:      题干文字（人名/物品/数字已代入）
 *  - answer:    数值答案
 *  - unit:      量词（如「颗」）
 *  - ansLabel:  答句前缀（如「答：小明给小红」），后接挖空
 *  - ansSuffix: 答句后缀（如「颗糖，两人就一样多。」）
 *  - solution:  分步解析 [{ tag: '想一想', text: '…' }, ...]
 *  - diagram:   可选圆点图 { rows: [{label, groups: [{type:'solid'|'hollow', n}]}], note }
 *  - key:       去重键 = 变式 + 参与数字（人名物品不参与：数字相同即视为同一道题）
 */
(function (root) {
  'use strict'

  /*
   * 随机源。默认就是 Math.random，出题时跟以前完全一样。
   *
   * 之所以要能换掉它：讲解页的例题是【从题型自己的生成器里现取的】——
   * 同一套代码产出的例题，绝不会教出一套卷子上不考的方法（讲解和出题脱节，
   * 正是这个板块此前最大的一个毛病：三种题型只讲第一种）。
   * 但例题必须【钉死】：点一次「重新生成一批」讲解页就换一道例题，
   * 孩子刚看懂的那道题没了，卷子也不再是同一张。所以取例题时用 withSeed
   * 换成定死的伪随机序列，出题时再换回来。
   *
   * 【所有知识点都必须走这个口子】：js/aoshu-topic-*.js 里一律用 U.rand()，
   * 不许再直接写 Math.random() —— 漏一处，那一处的例题就会每次都变。
   * tools/check-aoshu-lesson.js 里有一条专门盯着这件事。
   */
  var rnd = Math.random

  function rand() {
    return rnd()
  }

  /* mulberry32：与口算 js/generator.js 里用的是同一个，种子相同结果相同 */
  function makeRandom(seed) {
    var a = seed >>> 0
    return function () {
      a = (a + 0x6d2b79f5) | 0
      var t = Math.imul(a ^ (a >>> 15), 1 | a)
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
  }

  /*
   * 用定死的种子跑一段代码，跑完【无论如何】都换回原来的随机源。
   * 生成器里到处是 return null 的拒绝采样，try/finally 不能省。
   */
  function withSeed(seed, fn) {
    var prev = rnd
    rnd = makeRandom(seed)
    try {
      return fn()
    } finally {
      rnd = prev
    }
  }

  function randInt(min, max) {
    return Math.floor(rnd() * (max - min + 1)) + min
  }

  function pick(arr) {
    return arr[randInt(0, arr.length - 1)]
  }

  /* 随机抽两个不同人名 */
  function pickTwoNames() {
    var a = pick(NAMES)
    var b = pick(NAMES)
    while (b === a) b = pick(NAMES)
    return [a, b]
  }

  var NAMES = ['小明', '小红', '小华', '小丽', '乐乐', '天天', '果果', '朵朵', '哥哥', '妹妹']

  /* 人名 → 代词（题干里「他/她」要跟人名性别一致） */
  var PRONOUN = {
    小明: '他', 小红: '她', 小华: '他', 小丽: '她', 乐乐: '他',
    天天: '他', 果果: '她', 朵朵: '她', 哥哥: '他', 妹妹: '她'
  }

  function pron(name) {
    return PRONOUN[name] || '他'
  }

  var ITEMS = [
    { n: '糖', u: '颗' },
    { n: '苹果', u: '个' },
    { n: '贴纸', u: '张' },
    { n: '弹珠', u: '颗' },
    { n: '积木', u: '块' },
    { n: '铅笔', u: '支' },
    { n: '气球', u: '个' },
    { n: '卡片', u: '张' }
  ]

  /* 难度分档：numMax 数量上限，moveMax 移动数上限 */
  var DIFFICULTY = {
    L1: { numMax: 20, moveMax: 4 },
    L2: { numMax: 50, moveMax: 9 },
    L3: { numMax: 100, moveMax: 15 }
  }

  function diff(s) {
    return DIFFICULTY[s.difficulty] || DIFFICULTY.L1
  }

  /* 难度档的文字标签，供不适合用「N 以内」描述的知识点拼标题 */
  var DIFF_LABEL = { L1: '入门', L2: '提高', L3: '挑战' }

  /*
   * 讲解页例题：从题型【自己的生成器】里取一道当范例。
   *
   * 不手写例题，是因为手写的那一份会和生成器悄悄走散 —— 生成器改了措辞或口径，
   * 讲解页还停在老版本，孩子照着做就是错的。同一套代码产出，这种事不可能发生。
   *
   * 挑法：先用一批固定种子各取一道，再挑出【数字最典型】的那一道 ——
   * 取的是这些候选里「最大数字」的中位数，不是最小的那个。
   *
   * 【刻意不挑最小】：挑最小会得到 4 和 2 这种退化的例子（差 2、移 1），
   * 孩子看完并不知道方法长什么样，一上卷子就懵。例题要的是「典型」，
   * 既不是这一档里最难的，也不能是送分的。同样大小时挑题干短的。
   *
   * 种子固定 ⇒ 例题固定：点「重新生成一批」换的是卷子上的题，讲解页不跟着变，
   * 孩子刚看懂的那道范例不会在下一次打印时消失。
   *
   * 逐个试而不是只试一个，是因为不少生成器用拒绝采样，单个种子常常返回 null
   *（实测 357 组里有 18 组在种子 7 上取不出题）。
   */
  var LESSON_SEEDS = 24

  /* 题干里最大的那个数：衡量这道题「有多大」最省事也最贴近孩子的感受 */
  function stemMax(q) {
    var max = 0
    ;(String(q.stem).match(/\d+/g) || []).forEach(function (t) {
      max = Math.max(max, Number(t))
    })
    return max
  }

  function lessonExample(variant, s) {
    var cand = []
    for (var seed = 1; seed <= LESSON_SEEDS; seed++) {
      var q = null
      try {
        q = withSeed(seed, function () {
          return variant.gen(s)
        })
      } catch (e) {
        q = null // 个别生成器在极端参数下会抛，跳过这个种子即可
      }
      if (q && (!variant.lessonOk || variant.lessonOk(q))) cand.push(q) /* lessonOk：题型可选，挑掉不适合当示范的（如两个数相等） */
    }
    if (!cand.length) return null
    var mid = cand
      .map(stemMax)
      .sort(function (a, b) {
        return a - b
      })[Math.floor(cand.length / 2)]
    var best = null
    var bestScore = Infinity
    cand.forEach(function (q) {
      /* 离中位数越近越好；一样近时取题干短的 */
      var sc = Math.abs(stemMax(q) - mid) * 1000 + String(q.stem).length
      if (sc < bestScore) {
        bestScore = sc
        best = q
      }
    })
    return best
  }

  /*
   * 通用生成循环：按设置过滤勾选的变式 → 拒绝采样 + key 去重。
   * 所有知识点的 generate 都是它的薄封装。
   */
  /*
   * 勾选了哪几种题型。出题和讲解页【必须走同一个函数】——
   * 两边各写一份 filter，迟早出现「卷子上考了第三种、讲解页没讲第三种」，
   * 而这正是这个板块修过的那个毛病本身。
   */
  function selectedVariants(variants, s) {
    var on = variants.filter(function (v) {
      return s[v.setting]
    })
    return on.length ? on : [variants[0]] // sanitize 已兜底，这里再防御一层
  }

  /*
   * 出题按【5 道一组】排：家长的用法是先做 5 道，错一道就再做下一组 5 道。
   * 所以每一组都要尽量把勾选的题型轮一遍、互不撞车：
   *   - 题型轮着出：每组开头把勾选的题型洗一次牌依次出，出完一轮再洗，
   *     5 道里每种题型至少出现一次（题型不超过 5 种时）；
   *     某种题型的题出完了（范围小、题库只有几道），就由别的题型顶上，不缺题；
   *   - 组内不撞车：同一组里尽量不出答案相同的题，也尽量不出同一个「小主题」
   *    （生成器可在题目上写 theme，比如同一种规律、同一个情景），
   *     做不到就退而求其次，不会因此少出题；
   *   - 第二组重新计算，和第一组题型分布一样、题目不重复（key 全卷去重）；
   *   - 出完再把每组排成从易到难（见 sortEasyFirst）。
   */
  var GROUP = 5
  var TRIES_PER_SLOT = 150 // 不少生成器拒绝采样，一种题型要多试几次才出得来

  function shuffled(arr) {
    var a = arr.slice()
    for (var i = a.length - 1; i > 0; i--) {
      var j = randInt(0, i)
      var t = a[i]
      a[i] = a[j]
      a[j] = t
    }
    return a
  }

  /*
   * 讲解页的小图：一行一行摆圆点和图形。rows = [[左边的字, 摆什么, 右边的字], …]
   * 摆什么：o 空心圆、x 实心圆、d 虚线圆、空格隔开一点、( ) 圈成一组；别的字（○□△ 或数字）照写。
   */
  function rowsSVG(rows) {
    var H = 24, G = 17, s = '', W = 0
    function tw(t) { return t.replace(/[\x00-\x7f]{2}/g, '一').length * 12 }
    var lw = Math.max.apply(null, rows.map(function (r) { return tw(r[0] || '') }))
    if (lw) lw += 8
    function txt(x, y, t, size, a) { return '<text x="' + x + '" y="' + y + '" font-size="' + size + '"' + (a ? ' text-anchor="' + a + '"' : '') + '>' + t + '</text>' }
    rows.forEach(function (r, i) {
      var y = i * H + 13, x = lw + 3, open = 0
      if (r[0]) s += txt(0, y + 4.2, r[0], 12)
      r[1].split('').forEach(function (c) {
        if (c === ' ') { x += 9; return }
        if (c === '(') { open = x; x += 4; return }
        if (c === ')') { x += 4; s += '<rect x="' + open + '" y="' + (y - 10.5) + '" width="' + (x - open) + '" height="21" rx="10" fill="none" stroke="#000" stroke-width="1.1"/>'; x += 5; return }
        var cx = x + G / 2
        if (c === 'o' || c === 'x' || c === 'd') s += '<circle cx="' + cx + '" cy="' + y + '" r="6.2" fill="' + (c === 'x' ? '#000' : '#fff') + '" stroke="#000" stroke-width="1.2"' + (c === 'd' ? ' stroke-dasharray="2.4 2"' : '') + '/>'
        else s += txt(cx, y + 5.3, c, 15, 'middle')
        x += G
      })
      if (r[2]) { s += txt(x + 7, y + 4.2, r[2], 12); x += 7 + tw(r[2]) }
      W = Math.max(W, x)
    })
    var h = rows.length * H + 2
    return '<svg viewBox="0 0 ' + (W + 3) + ' ' + h + '" width="' + Math.round((W + 3) * 1.1) + '" height="' + Math.round(h * 1.1) + '">' + s + '</svg>'
  }

  /*
   * 拼一道题（二年级起的课用，少写重复的字段）。o = {
   *   stem 题干, fig 题干图（svg，可选）, ans 答案, unit, label 答句前半（不写「答：」）, suffix 答句后半,
   *   work 演算栏名, sol [[标签, 文字], …]（不写最后的「答」）, last 答句整句（默认 label + ans + suffix）,
   *   key（自动带题型前缀）, theme, rows 列一列几行, dia 解析图（svg）, fields 自定义答题栏 }
   */
  function makeQ(topic, variant, o) {
    var suf = o.suffix == null ? '。' : o.suffix
    var q = {
      topic: topic, variant: variant, stem: o.stem, answer: o.ans, unit: o.unit || '',
      ansLabel: '答：' + (o.label || ''), ansSuffix: suf,
      solution: o.sol.concat([['答', o.last || ((o.label || '') + ' ' + o.ans + (/^[。，]/.test(suf) ? '' : ' ') + suf).trim()]]).map(function (x) { return { tag: x[0], text: x[1] } }),
      key: variant + ':' + o.key
    }
    if (o.theme != null) q.theme = o.theme
    if (o.work) q.workLabel = o.work
    if (o.rows) q.listRows = o.rows
    if (o.fields) q.ansFields = o.fields
/* 题干长、末尾是「：　算式」的，算式单独占一行，免得折断（孩子要在里面填） */
    var esc = function (t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') }
    var eq = o.stem.length > 30 && /^(.*?[：？）])　([^\u4e00-\u9fa5]{7,})$/.exec(o.stem)
    if (o.fig || eq) q.stemHTML = (eq ? esc(eq[1]) + '<div class="aq-eq">' + esc(eq[2]) + '</div>' : esc(o.stem)) + (o.fig ? '<div>' + o.fig + '</div>' : '')
    if (o.dia) q.diagramHTML = '<div class="sol-diagram">' + o.dia + '</div>'
    return q
  }
  /* 出题器里碰到不合适的就 return null 时套一层：自己多试几次，外面单独调 gen 也总能拿到题 */
  function retry(fn) {
    return function (s) {
      for (var i = 0; i < 400; i++) { var q = fn(s); if (q) return q }
      return null
    }
  }
  /* svg 外壳：k 定实际大小（1 单位 = k 像素），cls 用 fig-e1 / e2 / e3（小 / 中 / 大，css/aoshu.css 管三处的高度上限） */
  function svgBox(w, h, cls, k, body) {
    return '<svg class="' + cls + '" viewBox="0 0 ' + w + ' ' + h + '" width="' + Math.round(w * k) + '" height="' + Math.round(h * k) + '">' + body + '</svg>'
  }
  /*
   * 线段图（和差、倍、年龄这些课用）：rows = [{ l: 左边的名字, s: [[多长, 写什么, 样子], …], r: 右边的字 }, …]，sum = 大括号旁边的字。
   * 样子：不写 = 白的，'x' = 灰的，'d' = 虚线（要减掉、要添上的）。长短按比例画，cls 用 fig-e1 / e2 / e3。
   */
  function barsSVG(rows, sum, cls) {
    function tw(t) { return String(t || '').replace(/[\x00-\x7f]{2}/g, '一').length * 11 }
    function txt(x, y, t, a) { return '<text x="' + x + '" y="' + y + '" font-size="11"' + (a ? ' text-anchor="' + a + '"' : '') + '>' + t + '</text>' }
    var lw = Math.max.apply(null, rows.map(function (r) { return tw(r.l) })) + 5, W = 180, s = '', right = lw
    var top = Math.max.apply(null, rows.map(function (r) { return r.s.reduce(function (a, g) { return a + g[0] }, 0) }))
    rows.forEach(function (r, i) {
      var y = i * 23 + 3, x = lw
      s += txt(0, y + 12, r.l || '')
      r.s.forEach(function (g) {
        var w = Math.round(g[0] * W / top * 10) / 10
        s += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="16" fill="' + (g[2] === 'x' ? '#ddd' : '#fff') + '" stroke="#000" stroke-width="1.2"' + (g[2] === 'd' ? ' stroke-dasharray="3 2"' : '') + '/>'
        if (g[1] !== '' && g[1] != null) s += txt(x + w / 2, y + 12, g[1], 'middle')
        x += w
      })
      if (r.r) { s += txt(x + 5, y + 12, r.r); x += 5 + tw(r.r) }
      right = Math.max(right, x)
    })
    var H = rows.length * 23
    if (sum) { var m = H / 2; s += '<path d="M' + (right + 5) + ' 4q5 0 5 5V' + (m - 4) + 'q0 4 4 4q-4 0 -4 4V' + (H - 9) + 'q0 5 -5 5" fill="none" stroke="#000" stroke-width="1.1"/>' + txt(right + 18, m + 4, sum); right += 20 + tw(sum) }
    return svgBox(Math.round(right) + 3, H, cls || 'fig-e2', 1.25, s)
  }
  /* 乘法口诀的一句：koujue(8, 7) → 「七八五十六」 */
  var CN = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九']
  function koujue(a, b) {
    var x = Math.min(a, b), y = Math.max(a, b), p = x * y
    return CN[x] + CN[y] + (p < 10 ? '得' + CN[p] : (p < 20 && p !== 10 ? '' : CN[Math.floor(p / 10)]) + '十' + (p % 10 ? CN[p % 10] : ''))
  }

  function generateFrom(variants, s) {
    var vs = selectedVariants(variants, s)
    var seen = new Set()
    var questions = []
    var budget = s.count * 300
    var tries = 0
    var order = []
    var last = null
    var groupAns = new Set()
    var groupThemes = new Set()

    while (questions.length < s.count && tries < budget) {
      if (questions.length % GROUP === 0) {
        groupAns.clear()
        groupThemes.clear()
        order = [] // 每组从头轮一遍题型，不接着上一组没轮完的
      }
      if (!order.length) {
        order = shuffled(vs)
        /* 新一轮的第一个别和上一道撞同一种题型 */
        if (order.length > 1 && order[0] === last) order.push(order.shift())
      }
      var v = order.shift()
      var best = null
      var bestScore = -1
      for (var k = 0; k < TRIES_PER_SLOT && tries < budget; k++) {
        tries++
        var q = v.gen(s)
        if (!q || seen.has(q.key)) continue
        var theme = q.theme == null ? null : q.variant + ':' + q.theme
        var score = (groupAns.has(JSON.stringify(q.answer)) ? 0 : 2) + (theme && groupThemes.has(theme) ? 0 : 1)
        if (score > bestScore) {
          best = q
          bestScore = score
          if (score === 3) break
        }
      }
      if (!best) continue // 这种题型实在出不来新题，让给下一种
      seen.add(best.key)
      groupAns.add(JSON.stringify(best.answer))
      if (best.theme != null) groupThemes.add(best.variant + ':' + best.theme)
      questions.push(best)
      last = v
    }
    return { questions: sortEasyFirst(questions, variants), shortfall: s.count - questions.length }
  }

  /*
   * 每 5 道一组从易到难（2026-11-29 站长定）：孩子第一题就卡住会有阻力，
   * 所以每组先出简单的题型、后出难的；同一种题型里数小的在前。
   * 题型难易 = 变式自己写的 level，没写就按 variants 里的排列顺序（多数课就是讲课顺序、从易到难）。
   * 只换顺序不换题：同一个种子出的还是那几道题。
   */
  function variantRank(variants) {
    var rank = {}
    variants.forEach(function (v, i) {
      rank[v.id] = v.level != null ? v.level : i
    })
    return rank
  }

  function sizeOf(q) {
    var ns = (String(q.stem || '').match(/\d+/g) || []).map(Number)
    return ns.length ? Math.max.apply(null, ns) : 0
  }

  function sortEasyFirst(questions, variants) {
    var rank = variantRank(variants)
    var out = []
    for (var g = 0; g < questions.length; g += GROUP) {
      var grp = questions.slice(g, g + GROUP).map(function (q, i) {
        return { q: q, r: rank[q.variant] != null ? rank[q.variant] : 99, n: sizeOf(q), i: i }
      })
      grp.sort(function (a, b) {
        return a.r - b.r || a.n - b.n || a.i - b.i
      })
      grp.forEach(function (x) {
        out.push(x.q)
      })
    }
    return out
  }

  /*
   * 综合复习卷每道题出自哪一课（只排课，不出题）。ids 已按大纲顺序排好，越靠后越新。
   *
   * 同样按【5 道一组】：
   *   - 选的课不超过 5 课：每课至少 1 道，多出来的名额从最新的课往前分
   *    （选 4 课 → 最新那课 2 道；选 3 课 → 最新两课各 2 道；选 2 课 → 3 + 2）；
   *   - 选的课超过 5 课：最新那课每组必出，其余 4 个名额在剩下的课里轮着来，
   *     一组里不重复，几组下来每课都轮得到；
   *   - 组内打乱顺序，但同一课的两道不挨着（跨组的接缝也不挨着）。
   */
  function planReview(ids, count) {
    var plan = []
    var newest = ids[ids.length - 1]
    var newestFirst = ids.slice().reverse()
    var queue = []
    while (plan.length < count) {
      var g = Math.min(GROUP, count - plan.length)
      var slots = []
      if (ids.length <= g) {
        for (var i = 0; i < g; i++) slots.push(newestFirst[i % ids.length])
      } else {
        slots.push(newest)
        while (slots.length < g) {
          if (!queue.length) queue = shuffled(ids.slice(0, -1))
          var next = queue.shift()
          if (slots.indexOf(next) < 0) slots.push(next)
        }
      }
      plan = plan.concat(spread(slots, plan[plan.length - 1]))
    }
    return plan
  }

  /*
   * 综合复习卷（会员，2026-12-02 站长定）：按「课 + 题型」排每道题出自哪里，错题优先、遗忘曲线。
   * o = {
   *   units:   勾选范围里的 [{ topic, variant }]（课按大纲顺序）
   *   due:     今天到期要复习的 key（sheets-core reviewDue，模块 aoshuv）：'课:题型'，老纸是整课 '课'；今天刚到期的在前
   *   waiting: 还在复习节奏里、没到期的 key（刚错过或刚做对，等复查）—— 轮换时往后放
   *   last:    { '课:题型' / '课': 最近一次上纸的日期 }（打印了就算，不含今天）
   *   newest:  新学的课（最后标「已学」的那课，学后一周内）；没有就 null
   *   count:   题量
   * }
   * 每 5 道：① 到期错题最多 3 道（同题型换数字）② 新课 1 道 ③ 其余最久没上纸的题型先出，等复查的往后。
   * 返回 [{ topic, variant, kind: 'review' | 'new' | 'rotate' }]，同一课尽量不挨着。
   */
  function planComposite(o) {
    var count = o.count
    var units = o.units || []
    if (!units.length || count < 1) return []
    var last = o.last || {}
    var inScope = {}
    var byTopic = {}
    units.forEach(function (u) {
      inScope[u.topic + ':' + u.variant] = u
      ;(byTopic[u.topic] = byTopic[u.topic] || []).push(u)
    })
    var waiting = {}
    ;(o.waiting || []).forEach(function (k) { waiting[k] = 1 })
    function keyOf(u) { return u.topic + ':' + u.variant }
    function isWaiting(u) { return !!(waiting[keyOf(u)] || waiting[u.topic]) }
    /* 越久没上纸越靠前：先看这种题型，再看这一课（老纸只记到课）；从没上过纸的最前 */
    function staler(a, b) {
      var x = last[keyOf(a)] || ''
      var y = last[keyOf(b)] || ''
      if (x !== y) return x < y ? -1 : 1
      x = last[a.topic] || ''
      y = last[b.topic] || ''
      return x < y ? -1 : x > y ? 1 : 0
    }
    /* 同样久的打乱（随机源走 rand，跟着这批题的种子） */
    function ordered(list) {
      return shuffled(list).sort(staler)
    }

    var slots = []
    var used = {}
    function take(u, kind) {
      used[keyOf(u)] = 1
      slots.push({ topic: u.topic, variant: u.variant, kind: kind })
    }

    /* ① 到期错题 */
    var reviewMax = Math.floor(count * 3 / GROUP)
    ;(o.due || []).forEach(function (k) {
      if (slots.length >= reviewMax) return
      var u = inScope[k]
      if (!u && k.indexOf(':') < 0 && byTopic[k]) {
        /* 老纸整课一条：挑这课里最久没上纸的题型 */
        u = ordered(byTopic[k].filter(function (x) { return !used[keyOf(x)] }))[0]
      }
      if (u && !used[keyOf(u)]) take(u, 'review')
    })

    /* ② 新课：每 5 道 1 道，已经有它的复习题就少放 */
    if (o.newest && byTopic[o.newest]) {
      var want = Math.ceil(count / GROUP) - slots.filter(function (x) { return x.topic === o.newest }).length
      ordered(byTopic[o.newest].filter(function (x) { return !used[keyOf(x)] })).slice(0, Math.max(0, want)).forEach(function (u) {
        if (slots.length < count) take(u, 'new')
      })
    }

    /* ③ 其余轮着来：最久没上纸的先出，等复查的往后；每 5 道里同一课尽量只出一次 */
    var pool = ordered(units.filter(function (u) { return !used[keyOf(u)] && !isWaiting(u) }))
      .concat(ordered(units.filter(function (u) { return !used[keyOf(u)] && isWaiting(u) })))
    while (slots.length < count) {
      if (!pool.length) pool = ordered(units) /* 范围比题量还小：从头再轮一遍 */
      var g0 = Math.floor(slots.length / GROUP) * GROUP
      var inGroup = {}
      slots.slice(g0).forEach(function (x) { inGroup[x.topic] = (inGroup[x.topic] || 0) + 1 })
      /* 这一组里出得最少的课优先（没出过的最先）；一样少就按池子顺序（最久没练的在前） */
      var at = 0
      for (var i = 1; i < pool.length; i++) {
        if ((inGroup[pool[i].topic] || 0) < (inGroup[pool[at].topic] || 0)) at = i
      }
      take(pool.splice(at, 1)[0], 'rotate')
    }

    /* 排顺序：每 5 道一组打乱，同一课不挨着 */
    var out = []
    for (var g = 0; g < slots.length; g += GROUP) {
      var grp = slots.slice(g, g + GROUP)
      var prev = out.length ? out[out.length - 1].topic : null
      var best = grp
      var bestBad = Infinity
      for (var t = 0; t < 30; t++) {
        var a = shuffled(grp)
        var bad = a[0].topic === prev ? 1 : 0
        for (var j = 1; j < a.length; j++) if (a[j].topic === a[j - 1].topic) bad++
        if (bad < bestBad) { best = a; bestBad = bad; if (!bad) break }
      }
      out = out.concat(best)
    }
    return out
  }

  /* 打乱一组课，尽量让相同的课不挨着、也不和上一组最后一道挨着 */
  function spread(slots, prev) {
    var best = slots
    var bestBad = Infinity
    for (var t = 0; t < 30; t++) {
      var a = shuffled(slots)
      var bad = a[0] === prev ? 1 : 0
      for (var i = 1; i < a.length; i++) if (a[i] === a[i - 1]) bad++
      if (bad < bestBad) {
        best = a
        bestBad = bad
        if (!bad) break
      }
    }
    return best
  }

  /* 移多补少的圆点对比图：●是共同的部分，○是多出来的部分 */
  function moveDiagram(A, B, b, gap, m, u) {
    return {
      rows: [
        { label: A, groups: [{ type: 'solid', n: b }, { type: 'hollow', n: gap }] },
        { label: B, groups: [{ type: 'solid', n: b }] }
      ],
      note: '○ 是多出来的 ' + gap + ' ' + u + '，移走一半（' + m + ' ' + u + '）给' + B + '，两人就一样多'
    }
  }

  /*
   * 变式①「移几个才一样多」：已知两人数量，求移动数。
   * 反向构造：先取移动数 m → 差 d = 2m（差必为偶数，否则移不平）→
   * 取小数 b → 大数 a = b + d，天然满足全部数学约束，几乎不拒绝。
   */
  /* 移 1 个就一样多 = 送分题（8 个和 6 个）；最少移 2 个，难度越高下限越高 */
  function moveMin(d0) {
    return Math.max(2, Math.floor(d0.moveMax / 3))
  }

  function genMove(s) {
    var d0 = diff(s)
    var m = randInt(moveMin(d0), d0.moveMax)
    var gap = 2 * m
    if (d0.numMax - gap < 1) return null
    var b = randInt(1, d0.numMax - gap)
    var a = b + gap
    var who = pickTwoNames()
    var it = pick(ITEMS)
    var A = who[0]
    var B = who[1]
    var u = it.u
    var half =
      '多的分一半：' + gap + ' = ' + m + ' + ' + m + '，把多出的 ' + gap + ' ' + u +
      '平分成两份，给' + B + '一份，就是 ' + m + ' ' + u +
      (s.difficulty === 'L1' ? '。' : '（也就是 ' + gap + ' ÷ 2 = ' + m + '）。')
    return {
      topic: 'yiduobushao',
      variant: 'move',
      stem:
        A + '有 ' + a + ' ' + u + it.n + '，' + B + '有 ' + b + ' ' + u + it.n + '。' +
        A + '给' + B + '几' + u + it.n + '，两人的' + it.n + '就一样多？',
      answer: m,
      unit: u,
      ansLabel: '答：' + A + '给' + B,
      ansSuffix: u + it.n + '，两人就一样多。',
      /* 解析页的圆点对比图（一年级看图最直观）；数字大了画不下，只在 ≤20 时给 */
      diagram: a <= 20 ? moveDiagram(A, B, b, gap, m, u) : null,
      solution: [
        { tag: '想一想', text: '要让两人一样多，就要把' + A + '「多出来的部分」分一半给' + B + '。' },
        { tag: '第 1 步', text: '先算多多少：' + a + ' − ' + b + ' = ' + gap + '（' + u + '），' + A + '比' + B + '多 ' + gap + ' ' + u + it.n + '。' },
        { tag: '第 2 步', text: half },
        { tag: '验一验', text: A + ' ' + a + ' − ' + m + ' = ' + (a - m) + '（' + u + '），' + B + ' ' + b + ' + ' + m + ' = ' + (b + m) + '（' + u + '），两人都是 ' + (a - m) + ' ' + u + '，一样多 ✓' },
        { tag: '答', text: A + '给' + B + ' ' + m + ' ' + u + it.n + '。' }
      ],
      key: 'move:' + a + ',' + b
    }
  }

  /*
   * 变式②「移 n 个后一样多，求原来多多少」：答案 = 2n。
   * 暗取一组 b、a = b + 2n，只用于解析里「假设」的验算文案。
   */
  function genOrigDiff(s) {
    var d0 = diff(s)
    var n = randInt(moveMin(d0), d0.moveMax)
    var gap = 2 * n
    if (d0.numMax - gap < 1) return null
    var b = randInt(1, d0.numMax - gap)
    var a = b + gap
    var who = pickTwoNames()
    var it = pick(ITEMS)
    var A = who[0]
    var B = who[1]
    var u = it.u
    /* 另一种问法（2026-12-24 补题量）：告诉少的那人原来有几个，问多的那人原来有几个，还是「差两个 n」 */
    if (rand() < 0.5) {
      return {
        topic: 'yiduobushao',
        variant: 'origDiff',
        theme: 'has',
        stem:
          A + '给了' + B + ' ' + n + ' ' + u + it.n + '以后，两人的' + it.n + '正好一样多。' +
          B + '原来有 ' + b + ' ' + u + it.n + '，' + A + '原来有几' + u + it.n + '？',
        answer: a,
        unit: u,
        ansLabel: '答：' + A + '原来有',
        ansSuffix: u + it.n + '。',
        solution: [
          { tag: '想一想', text: '给出 ' + n + ' ' + u + '就一样多，' + n + ' 是差的一半，原来' + A + '比' + B + '多两个 ' + n + '。' },
          { tag: '第 1 步', text: '先算原来差几' + u + '：' + n + ' + ' + n + ' = ' + gap + '（' + u + '）。' },
          { tag: '第 2 步', text: B + '有 ' + b + ' ' + u + '，' + A + '多 ' + gap + ' ' + u + '：' + b + ' + ' + gap + ' = ' + a + '（' + u + '）。' },
          { tag: '验一验', text: A + ' ' + a + ' − ' + n + ' = ' + (a - n) + '（' + u + '），' + B + ' ' + b + ' + ' + n + ' = ' + (b + n) + '（' + u + '），一样多 ✓' },
          { tag: '小心陷阱', text: '不是 ' + b + ' + ' + n + ' = ' + (b + n) + '，那是给完以后的个数。' },
          { tag: '答', text: A + '原来有 ' + a + ' ' + u + it.n + '。' }
        ],
        key: 'origDiff:has,' + n + ',' + b
      }
    }
    return {
      topic: 'yiduobushao',
      variant: 'origDiff',
      theme: 'gap',
      stem:
        A + '给了' + B + ' ' + n + ' ' + u + it.n + '以后，两人的' + it.n + '正好一样多。' +
        '原来' + A + '比' + B + '多几' + u + it.n + '？',
      answer: gap,
      unit: u,
      ansLabel: '答：原来' + A + '比' + B + '多',
      ansSuffix: u + it.n + '。',
      solution: [
        { tag: '想一想', text: A + '给出 ' + n + ' ' + u + '，自己少了 ' + n + ' ' + u + '，' + B + '同时多了 ' + n + ' ' + u + '——一给一收，差距缩小的是「两个 ' + n + '」。' },
        { tag: '列算式', text: n + ' + ' + n + ' = ' + gap + '（' + u + '）。' },
        { tag: '验一验', text: '假设原来' + A + '有 ' + a + ' ' + u + '、' + B + '有 ' + b + ' ' + u + '，正好相差 ' + gap + ' ' + u + '；' + A + '给 ' + n + ' ' + u + '后，两人都是 ' + (a - n) + ' ' + u + ' ✓' },
        { tag: '答', text: '原来' + A + '比' + B + '多 ' + gap + ' ' + u + it.n + '。' }
      ],
      key: 'origDiff:' + n
    }
  }

  /*
   * 变式③「移了几个后，还多几个」：原差 d、移 n 个，答案 r = d − 2n。
   * 反向构造：取 n ≥ 1、剩余差 r ≥ 1（即答案），d = 2n + r，保证不出「反超」题。
   */
  function genAfterDiff(s) {
    var d0 = diff(s)
    var n = randInt(1, d0.moveMax)
    if (d0.numMax - 2 * n < 1) return null
    var r = randInt(1, d0.numMax - 2 * n)
    var gap = 2 * n + r
    if (d0.numMax - gap < 1) return null
    var b = randInt(1, d0.numMax - gap)
    var a = b + gap
    var who = pickTwoNames()
    var it = pick(ITEMS)
    var A = who[0]
    var B = who[1]
    var u = it.u
    return {
      topic: 'yiduobushao',
      variant: 'afterDiff',
      stem:
        A + '的' + it.n + '比' + B + '多 ' + gap + ' ' + u + '。' +
        A + '给了' + B + ' ' + n + ' ' + u + it.n + '，现在' + A + '还比' + B + '多几' + u + it.n + '？',
      answer: r,
      unit: u,
      ansLabel: '答：现在' + A + '还比' + B + '多',
      ansSuffix: u + it.n + '。',
      solution: [
        { tag: '想一想', text: A + '给出 ' + n + ' ' + u + '，自己少 ' + n + ' ' + u + '、' + B + '多 ' + n + ' ' + u + '，差距一下子缩小了 ' + n + ' + ' + n + ' = ' + 2 * n + ' ' + u + '。' },
        { tag: '列算式', text: gap + ' − ' + 2 * n + ' = ' + r + '（' + u + '）。' },
        { tag: '验一验', text: '假设' + A + '有 ' + a + ' ' + u + '、' + B + '有 ' + b + ' ' + u + '（相差 ' + gap + '）；给 ' + n + ' ' + u + '后是 ' + (a - n) + ' ' + u + '和 ' + (b + n) + ' ' + u + '，还差 ' + r + ' ' + u + ' ✓' },
        { tag: '答', text: '现在还是' + A + '多，多 ' + r + ' ' + u + it.n + '。' }
      ],
      key: 'afterDiff:' + gap + ',' + n
    }
  }

  /*
   * 新版讲解页（2026-12-04，lesson.v2，课型 trap）：第 03 课对所有人公开，是新家长看到的第一课，按新标准重做。
   * 这一课只有一个道理「移 1 个，差缩小 2 个 → 差的一半」，三种问法里两种是在同一个坑上换着考（以为只差 n），
   * 所以是「一个方法 + 两个陷阱」，不硬凑「两招」。旧版讲解页（这是什么问题 → 怎么想 → 例题 → 口诀）已删，要看去 git 历史。
   */
  function ydDots(rows, w, k) {
    /* rows: [{ label, solid, hollow, give, get }]：solid 实心（一样多的部分）、hollow 空心（多出来的）、
       give 多的那边要移走的个数（画虚线圈）、get 少的那边收到的（画虚线圆点） */
    var R = 8, G = 20, X0 = 34, H = rows.length * 28 + 6
    var out = []
    rows.forEach(function (r, i) {
      var y = 16 + i * 28
      out.push('<text x="2" y="' + (y + 4) + '" font-size="11">' + r.label + '</text>')
      var k = 0
      for (var a = 0; a < r.solid; a++, k++) out.push('<circle cx="' + (X0 + k * G) + '" cy="' + y + '" r="' + R + '" fill="#000"/>')
      for (var b = 0; b < (r.hollow || 0); b++, k++) {
        var moved = b >= (r.hollow || 0) - (r.give || 0)
        out.push('<circle cx="' + (X0 + k * G) + '" cy="' + y + '" r="' + R + '" fill="#fff" stroke="#000" stroke-width="1.6"' + (moved ? ' stroke-dasharray="3 2"' : '') + '/>')
      }
      for (var c = 0; c < (r.get || 0); c++, k++) out.push('<circle cx="' + (X0 + k * G) + '" cy="' + y + '" r="' + R + '" fill="#fff" stroke="#000" stroke-width="1.6" stroke-dasharray="3 2"/>')
    })
    k = k || 1.2
    return '<svg viewBox="0 0 ' + w + ' ' + H + '" width="' + w * k + '" height="' + H * k + '">' + out.join('') + '</svg>'
  }
  var YD_HOOK = ydDots([{ label: '小明', solid: 6, hollow: 4 }, { label: '小红', solid: 6 }], 236)
  var YD_M1 = ydDots([{ label: '多的', solid: 6, hollow: 4, give: 2 }, { label: '少的', solid: 6, get: 2 }], 236, 1)
  var YD_T1 = ydDots([{ label: '多的', solid: 3, hollow: 6, give: 3 }, { label: '少的', solid: 3, get: 3 }], 216, 1)
  var YD_T2 = ydDots([{ label: '多的', solid: 2, hollow: 10, give: 3 }, { label: '少的', solid: 2, get: 3 }], 276, 0.85)

  var YIDUOBUSHAO_LESSON_V2 = {
    v2: true,
    type: 'trap',
    think: { q: '小明有 9 颗糖，小红有 6 颗糖。能不能只移整颗的糖，让两人一样多？', a: '不能。差 3 颗，3 分不成两个一样的一半；除非把一颗糖掰成两半。' },
    title: '移多补少 · 方法讲解',
    goal: '两个人不一样多，会算移几个就一样多；还会倒过来想，不掉进「只差 n 个」的坑。',
    sections: [
      {
        kind: 'hook',
        heading: '先想一想',
        paras: [
          '小明有 10 颗糖，小红有 6 颗，小明多 4 颗。',
          '小明给小红 4 颗，两人就一样多了吗？给完一数：小明 6 颗，小红 10 颗，反过来了！'
        ],
        figHTML: YD_HOOK
      },
      {
        kind: 'move',
        name: '差的一半',
        tip: '移 1 个，多的少 1 个、少的多 1 个，差一下子缩小 2 个。',
        steps: [
          '先算差多少：多的 − 少的。',
          '把差分成一样的两半。',
          '移走一半，两人就一样多（差 ÷ 2）。'
        ],
        pitfall: '差是 4，只要移 2 个，不是移 4 个。',
        figHTML: YD_M1,
        variants: ['move']
      },
      {
        kind: 'move',
        role: 'trap',
        name: '倒过来问：原来差几个？',
        tip: '「给了 3 个以后一样多」，原来差的不是 3 个。',
        steps: [
          '给了 n 个才一样多，n 就是差的一半。',
          '原来的差是两个 n：n + n。'
        ],
        pitfall: '给了 3 个，原来差 3 + 3 = 6 个。',
        figHTML: YD_T1,
        variants: ['origDiff']
      },
      {
        kind: 'move',
        role: 'trap',
        name: '给了还没平：还差几个？',
        tip: '给了 n 个，差少的也是两个 n，不是 n。',
        steps: [
          '先算差少了多少：n + n。',
          '原来的差减去它，就是现在还差的。'
        ],
        pitfall: '差 10，给了 3 个，还差 10 − 3 − 3 = 4，不是 7。',
        figHTML: YD_T2,
        variants: ['afterDiff']
      },
      {
        kind: 'pick',
        rows: [
          ['给几个就一样多？', '差的一半', ['move']],
          ['给了几个以后一样多，原来差几个？', '倒过来问：原来差几个？', ['origDiff']],
          ['给了几个，现在还多几个？', '给了还没平：还差几个？', ['afterDiff']]
        ]
      },
      { kind: 'chant', chant: '先算差多少，再分一半移；一减一加后，两人一样多。' }
    ]
  }

  var YIDUOBUSHAO = {
    id: 'yiduobushao',
    no: '05',
    stage: 'L1',
    name: '移多补少（基础篇）',
    lesson: YIDUOBUSHAO_LESSON_V2,
    variants: [
      {
        id: 'move',
        setting: 'vMove',
        label: '移几个才一样多',
        idea: '先算出两人相差多少，再把这个差分成两半，移走一半就补平了 —— 差 ÷ 2。',
        gen: genMove
      },
      {
        id: 'origDiff',
        setting: 'vOrigDiff',
        label: '移 n 个后一样多，求原差',
        idea: '倒过来想：移走的那 n 个是「差的一半」，所以原来的差是两个 n —— n + n。',
        lessonOk: function (q) { return q.theme === 'gap' },
        gen: genOrigDiff
      },
      {
        id: 'afterDiff',
        setting: 'vAfterDiff',
        label: '移了几个后，还多几个',
        idea: '没移平，只是拉近了。移 n 个会让差缩小 2 个 n，剩下的差 = 原来的差 − n − n。',
        gen: genAfterDiff
      }
    ],
    generate: function (s) {
      return generateFrom(YIDUOBUSHAO.variants, s)
    },
    titleFor: function (s) {
      return '移多补少练习 · ' + diff(s).numMax + '以内'
    }
  }

  /*
   * 完整课程大纲（序号、名称与博主目录逐字一致）。
   * id 是每个知识点的固定标识：实现某个知识点时必须用这里的 id 注册，
   * 目录胶囊按钮按此渲染，未实现的显示为灰色「即将上线」。
   */
  var OUTLINE = [
    { no: '01', stage: 'L1', theme: '数与计算', id: 'daxiao', name: '数的大小比较' },
    { no: '02', stage: 'L1', theme: '数与计算', id: 'dijige', name: '第几个和摆数' },
    { no: '03', stage: 'L1', theme: '数与计算', id: 'coushi', name: '凑十、平十和破十' },
    { no: '04', stage: 'L1', theme: '数与计算', id: 'jiajian', name: '加减法应用' },
    { no: '05', stage: 'L1', theme: '数与计算', id: 'yiduobushao', name: '移多补少（基础篇）' },
    { no: '06', stage: 'L1', theme: '数与计算', id: 'yiduobushao2', name: '移多补少（提高篇）' },
    { no: '07', stage: 'L1', theme: '数与计算', id: 'hebubian', name: '和不变与差不变' },
    { no: '08', stage: 'L1', theme: '数与计算', id: 'hunhe', name: '加减混合运算' },
    { no: '09', stage: 'L1', theme: '数与计算', id: 'qiaosuan', name: '巧算加减法' },
    { no: '10', stage: 'L1', theme: '数与计算', id: 'qiaosuanjj', name: '巧算加减法（进阶）', adv: true },
    { no: '11', stage: 'L1', theme: '数与计算', id: 'tianfu', name: '巧填算符' },
    { no: '12', stage: 'L1', theme: '数与计算', id: 'shuzimi', name: '数字谜问题（基础篇）' },
    { no: '13', stage: 'L1', theme: '数与计算', id: 'shuzimi2', name: '数字谜问题（提高篇）' },
    { no: '14', stage: 'L1', theme: '找规律', id: 'xulie', name: '数列找规律' },
    { no: '15', stage: 'L1', theme: '找规律', id: 'xuliebc', name: '数列找规律（补充）' },
    { no: '16', stage: 'L1', theme: '找规律', id: 'tuxing', name: '图形找规律' },
    { no: '17', stage: 'L1', theme: '找规律', id: 'tuxingbc', name: '图形找规律（补充）' },
    { no: '18', stage: 'L1', theme: '找规律', id: 'guilvjj', name: '找规律（进阶）', adv: true },
    { no: '19', stage: 'L1', theme: '比较与代换', id: 'bichang', name: '推理比较：比长短' },
    { no: '20', stage: 'L1', theme: '比较与代换', id: 'bizhong', name: '推理比较：比轻重' },
    { no: '21', stage: 'L1', theme: '比较与代换', id: 'dengliang', name: '等量代换' },
    { no: '22', stage: 'L1', theme: '比较与代换', id: 'dengliangbc', name: '等量代换（补充）' },
    { no: '23', stage: 'L1', theme: '比较与代换', id: 'dengliangjj', name: '等量代换（进阶）', adv: true },
    { no: '24', stage: 'L1', theme: '认识钟表', id: 'zhongbiao', name: '认识钟表：整时和半时' },
    { no: '25', stage: 'L1', theme: '认识钟表', id: 'zhongbiao2', name: '认识钟表：几时几分' },
    { no: '26', stage: 'L1', theme: '线与图形', id: 'renxian', name: '线角初步：认识线' },
    { no: '27', stage: 'L1', theme: '线与图形', id: 'renjiao', name: '线角初步：认识角' },
    { no: '28', stage: 'L1', theme: '线与图形', id: 'sanjiao', name: '平面图形：认识三角形' },
    { no: '29', stage: 'L1', theme: '线与图形', id: 'sibian', name: '平面图形：认识四边形' },
    { no: '30', stage: 'L1', theme: '线与图形', id: 'shutu', name: '图形计数：线段、三角形和长方形' },
    { no: '31', stage: 'L1', theme: '线与图形', id: 'shutu2', name: '图形计数：按大小分类' },
    { no: '32', stage: 'L1', theme: '线与图形', id: 'shutujj', name: '图形计数（进阶）', adv: true },
    { no: '33', stage: 'L1', theme: '线与图形', id: 'huochai', name: '火柴棒游戏' },
    { no: '34', stage: 'L1', theme: '线与图形', id: 'huochaijj', name: '火柴棒游戏（进阶）', adv: true },
    { no: '35', stage: 'L1', theme: '线与图形', id: 'tujian', name: '图形的加减' },
    { no: '36', stage: 'L1', theme: '对称与空间', id: 'duichen', name: '轴对称图形' },
    { no: '37', stage: 'L1', theme: '对称与空间', id: 'jingzi', name: '镜子里的对称' },
    { no: '38', stage: 'L1', theme: '对称与空间', id: 'diefang', name: '叠加覆盖：叠放顺序' },
    { no: '39', stage: 'L1', theme: '对称与空间', id: 'fanzhuan', name: '叠加覆盖：翻转问题' },
    { no: '40', stage: 'L1', theme: '对称与空间', id: 'liti', name: '立体图形：柱体、锥体和球体' },
    { no: '41', stage: 'L1', theme: '对称与空间', id: 'zhengfang', name: '立体图形：正方体展开图' },
    { no: '42', stage: 'L1', theme: '对称与空间', id: 'zhengfangjj', name: '正方体展开图（进阶）', adv: true },
    { no: '43', stage: 'L1', theme: '方格游戏', id: 'shudufa', name: '数独' },
    { no: '44', stage: 'L1', theme: '方格游戏', id: 'shudujj', name: '数独（进阶）', adv: true },
    { no: '45', stage: 'L1', theme: '方格游戏', id: 'qiefang', name: '切方块' },
    { no: '46', stage: 'L1', theme: '方格游戏', id: 'pinfen', name: '图形的拼和分' },
    { no: '47', stage: 'L1', theme: '方格游戏', id: 'pinfenjj', name: '图形的拼和分（进阶）', adv: true },
    { no: '48', stage: 'L1', theme: '计数与枚举', id: 'chongdie', name: '重叠问题' },
    { no: '49', stage: 'L1', theme: '计数与枚举', id: 'meiju', name: '枚举法初步' },
    { no: '50', stage: 'L1', theme: '计数与枚举', id: 'meijujj', name: '枚举（进阶）', adv: true },
    { no: '51', stage: 'L1', theme: '计数与枚举', id: 'fendui', name: '分堆与枚举' },
    { no: '52', stage: 'L1', theme: '计数与枚举', id: 'fenzu', name: '合理分组问题' },
    { no: '53', stage: 'L1', theme: '生活中的数学', id: 'jiange', name: '间隔问题' },
    { no: '54', stage: 'L1', theme: '生活中的数学', id: 'jiangebc', name: '间隔问题（补充）' },
    { no: '55', stage: 'L1', theme: '生活中的数学', id: 'paidui', name: '排队问题' },
    { no: '56', stage: 'L1', theme: '生活中的数学', id: 'paiduibc', name: '排队问题（补充）' },
    { no: '57', stage: 'L1', theme: '生活中的数学', id: 'woniu', name: '蜗牛爬井' },
    { no: '58', stage: 'L1', theme: '生活中的数学', id: 'kongping', name: '空瓶换水' },
    { no: '59', stage: 'L1', theme: '生活中的数学', id: 'kongpingbc', name: '空瓶换水（补充）' },
    { no: '60', stage: 'L1', theme: '生活中的数学', id: 'xianjing', name: '趣味陷阱题' },
    { no: '61', stage: 'L1', theme: '生活中的数学', id: 'xianjingbc', name: '趣味陷阱题（补充）' },
    { no: '62', stage: 'L1', theme: '生活中的数学', id: 'zhishao', name: '至少和至多' },
    { no: '01', stage: 'L1B', theme: '数与计算', id: 'shushi', name: '竖式加减和改错' },
    { no: '02', stage: 'L1B', theme: '数与计算', id: 'tianshu', name: '括号里填几' },
    { no: '03', stage: 'L1B', theme: '数与计算', id: 'tianfudt', name: '巧填算符：倒推和抵消' },
    { no: '04', stage: 'L1B', theme: '数与计算', id: 'qiaoyi', name: '巧移物体' },
    { no: '05', stage: 'L1B', theme: '数与计算', id: 'tuwen', name: '图文代换' },
    { no: '06', stage: 'L1B', theme: '数与计算', id: 'tuwenjj', name: '图文代换（进阶）', adv: true },
    { no: '07', stage: 'L1B', theme: '数与计算', id: 'daotui', name: '倒推法' },
    { no: '08', stage: 'L1B', theme: '数与计算', id: 'bianhua', name: '比多少的变化' },
    { no: '09', stage: 'L1B', theme: '数与计算', id: 'jioushu', name: '奇数和偶数' },
    { no: '10', stage: 'L1B', theme: '数与计算', id: 'kaiguan', name: '奇偶应用：开关和往返' },
    { no: '11', stage: 'L1B', theme: '数与计算', id: 'shushimi', name: '竖式数字谜' },
    { no: '12', stage: 'L1B', theme: '数与计算', id: 'hanzimi', name: '汉字数字谜' },
    { no: '13', stage: 'L1B', theme: '找规律', id: 'dianzhen', name: '巧数点阵' },
    { no: '14', stage: 'L1B', theme: '比较与代换', id: 'bijiao', name: '比较推理' },
    { no: '15', stage: 'L1B', theme: '比较与代换', id: 'tiaojian', name: '条件推理' },
    { no: '16', stage: 'L1B', theme: '比较与代换', id: 'tuilijj', name: '逻辑推理（进阶）', adv: true },
    { no: '17', stage: 'L1B', theme: '认识钟表', id: 'shijian', name: '时间的计算：再过多久' },
    { no: '18', stage: 'L1B', theme: '认识钟表', id: 'jingguo', name: '时间的计算：经过多长时间' },
    { no: '19', stage: 'L1B', theme: '线与图形', id: 'jianpin', name: '剪拼和七巧板' },
    { no: '20', stage: 'L1B', theme: '对称与空间', id: 'litishu', name: '立体图形计数' },
    { no: '21', stage: 'L1B', theme: '对称与空间', id: 'litishujj', name: '立体图形计数（进阶）', adv: true },
    { no: '22', stage: 'L1B', theme: '方格游戏', id: 'shuzhenfs', name: '数阵图：辐射型' },
    { no: '23', stage: 'L1B', theme: '方格游戏', id: 'shuzhenfb', name: '数阵图：封闭型' },
    { no: '24', stage: 'L1B', theme: '计数与枚举', id: 'chaifen', name: '数的拆分' },
    { no: '25', stage: 'L1B', theme: '计数与枚举', id: 'kenengxing', name: '可能性' },
    { no: '26', stage: 'L1B', theme: '生活中的数学', id: 'fuqian', name: '付钱的方法：怎样最简便' },
    { no: '27', stage: 'L1B', theme: '生活中的数学', id: 'fuqian2', name: '付钱的方法：有几种付法' },
    { no: '28', stage: 'L1B', theme: '生活中的数学', id: 'zhishu', name: '间隔问题：敲钟和植树' },
    { no: '01', stage: 'L2A', theme: '数与计算', id: 'chengfa', name: '乘法的意义' },
    { no: '02', stage: 'L2A', theme: '数与计算', id: 'chufa', name: '除法的意义' },
    { no: '03', stage: 'L2A', theme: '数与计算', id: 'size', name: '四则混合运算' },
    { no: '04', stage: 'L2A', theme: '数与计算', id: 'chengfajs', name: '乘法计数' },
    { no: '05', stage: 'L2A', theme: '数与计算', id: 'huajia', name: '化加为乘：找基准数' },
    { no: '06', stage: 'L2A', theme: '数与计算', id: 'kuohao', name: '添括号和去括号' },
    { no: '07', stage: 'L2A', theme: '数与计算', id: 'tianfucc', name: '巧填算符：加减乘除' },
    { no: '08', stage: 'L2A', theme: '数与计算', id: 'tianfujj', name: '巧填算符（进阶）', adv: true },
    { no: '09', stage: 'L2A', theme: '解决问题', id: 'chengchuyy', name: '乘除应用题' },
    { no: '10', stage: 'L2A', theme: '解决问题', id: 'huanyuan', name: '倒推法：乘除和一半少几' },
    { no: '11', stage: 'L2A', theme: '解决问题', id: 'huanyuanjj', name: '倒推法（进阶）', adv: true },
    { no: '12', stage: 'L2A', theme: '解决问题', id: 'cuozhong', name: '错中求解' },
    { no: '13', stage: 'L2A', theme: '找规律', id: 'jiyang', name: '图形找规律：几样一起变' },
    { no: '14', stage: 'L2A', theme: '找规律', id: 'fanbei', name: '数列找规律：翻倍和兔子数列' },
    { no: '15', stage: 'L2A', theme: '比较与代换', id: 'dengshi', name: '等式加减' },
    { no: '16', stage: 'L2A', theme: '线与图形', id: 'shutucf', name: '图形计数：用乘法数' },
    { no: '17', stage: 'L2A', theme: '线与图形', id: 'yibihua', name: '一笔画' },
    { no: '18', stage: 'L2A', theme: '线与图形', id: 'yibihua2', name: '一笔画：添线和过桥' },
    { no: '19', stage: 'L2A', theme: '线与图形', id: 'yibihuajj', name: '一笔画（进阶）', adv: true },
    { no: '20', stage: 'L2A', theme: '线与图形', id: 'huochaigy', name: '火柴棒：共用一条边' },
    { no: '21', stage: 'L2A', theme: '线与图形', id: 'jianpinzf', name: '剪拼成正方形' },
    { no: '22', stage: 'L2A', theme: '对称与空间', id: 'zhezhijj', name: '折纸和剪纸（进阶）', adv: true },
    { no: '23', stage: 'L2A', theme: '计数与枚举', id: 'shuwei', name: '数位里的枚举' },
    { no: '24', stage: 'L2A', theme: '计数与枚举', id: 'zucheng', name: '能组成几种' },
    { no: '25', stage: 'L2A', theme: '计数与枚举', id: 'zoufa', name: '走法：上楼梯和走格子' },
    { no: '26', stage: 'L2A', theme: '生活中的数学', id: 'zhishu2', name: '植树问题：四种种法' },
    { no: '27', stage: 'L2A', theme: '生活中的数学', id: 'zhishujj', name: '植树问题（进阶）', adv: true },
    { no: '28', stage: 'L2A', theme: '生活中的数学', id: 'fangzhen', name: '方阵问题' },
    { no: '29', stage: 'L2A', theme: '生活中的数学', id: 'tongchou', name: '合理安排：沏茶和烙饼' },
    { no: '30', stage: 'L2A', theme: '生活中的数学', id: 'tongchou2', name: '合理安排：排队和过河' },
    { no: '01', stage: 'L2B', theme: '数与计算', id: 'yushu1', name: '有余数的除法' },
    { no: '02', stage: 'L2B', theme: '数与计算', id: 'yushu2', name: '余数的应用：进一和去尾' },
    { no: '03', stage: 'L2B', theme: '数与计算', id: 'chengchujj', name: '乘除巧算（进阶）', adv: true },
    { no: '04', stage: 'L2B', theme: '数与计算', id: 'jioushujj', name: '奇数和偶数（进阶）', adv: true },
    { no: '05', stage: 'L2B', theme: '数与计算', id: 'chengchujj2', name: '乘除巧算二（进阶）', adv: true },
    { no: '06', stage: 'L2B', theme: '解决问题', id: 'hecha', name: '和差问题' },
    { no: '07', stage: 'L2B', theme: '解决问题', id: 'beishu', name: '认识倍：几倍多几' },
    { no: '08', stage: 'L2B', theme: '解决问题', id: 'hebei', name: '和倍问题' },
    { no: '09', stage: 'L2B', theme: '解决问题', id: 'chabei', name: '差倍问题' },
    { no: '10', stage: 'L2B', theme: '解决问题', id: 'nianling', name: '年龄问题' },
    { no: '11', stage: 'L2B', theme: '解决问题', id: 'yingkui', name: '画线段图：盈亏和连筐重' },
    { no: '12', stage: 'L2B', theme: '解决问题', id: 'jitu', name: '鸡兔同笼：列表和画图' },
    { no: '13', stage: 'L2B', theme: '解决问题', id: 'jitu2', name: '鸡兔同笼：假设法' },
    { no: '14', stage: 'L2B', theme: '找规律', id: 'zhouqi', name: '周期问题：第几个是什么' },
    { no: '15', stage: 'L2B', theme: '找规律', id: 'zhouqi2', name: '周期问题：求和与日历' },
    { no: '16', stage: 'L2B', theme: '找规律', id: 'zhouqijj', name: '周期问题（进阶）', adv: true },
    { no: '17', stage: 'L2B', theme: '找规律', id: 'shuchuan', name: '自然数串：有几个数、剩几号' },
    { no: '18', stage: 'L2B', theme: '比较与代换', id: 'zhenhua', name: '真话和假话：找相反的两句' },
    { no: '19', stage: 'L2B', theme: '比较与代换', id: 'cipin', name: '找次品' },
    { no: '20', stage: 'L2B', theme: '比较与代换', id: 'cipinjj', name: '找次品（进阶）', adv: true },
    { no: '21', stage: 'L2B', theme: '线与图形', id: 'zhouchang', name: '周长：一圈有多长' },
    { no: '22', stage: 'L2B', theme: '线与图形', id: 'zhouchang2', name: '巧求周长' },
    { no: '23', stage: 'L2B', theme: '线与图形', id: 'zhouchangjj', name: '巧求周长（进阶）', adv: true },
    { no: '24', stage: 'L2B', theme: '对称与空间', id: 'tuse', name: '涂色的正方体' },
    { no: '25', stage: 'L2B', theme: '方格游戏', id: 'shuzhenjj', name: '数阵图（进阶）', adv: true },
    { no: '26', stage: 'L2B', theme: '计数与枚举', id: 'chongdie2', name: '重叠问题：都没有的和只有一样的' },
    { no: '27', stage: 'L2B', theme: '计数与枚举', id: 'bisai', name: '比赛和握手' },
    { no: '28', stage: 'L2B', theme: '生活中的数学', id: 'daoshui', name: '倒水问题' },
    { no: '29', stage: 'L2B', theme: '生活中的数学', id: 'bisheng', name: '必胜策略' },
    { no: '30', stage: 'L2B', theme: '生活中的数学', id: 'bishengjj', name: '必胜策略（进阶）', adv: true },
    { no: '01', stage: 'L3A', theme: '数与计算', id: 'chengshushi', name: '乘法竖式：乘一位数' },
    { no: '02', stage: 'L3A', theme: '数与计算', id: 'chengshushi2', name: '乘法竖式：乘两位数' },
    { no: '03', stage: 'L3A', theme: '数与计算', id: 'chushushi', name: '除法竖式' },
    { no: '04', stage: 'L3A', theme: '数与计算', id: 'chushushi2', name: '除法竖式：除以两位数' },
    { no: '05', stage: 'L3A', theme: '数与计算', id: 'fenshu', name: '认识分数' },
    { no: '06', stage: 'L3A', theme: '数与计算', id: 'fenshu2', name: '分数的加减和比大小' },
    { no: '07', stage: 'L3A', theme: '数与计算', id: 'chengqiao', name: '乘法巧算：拆开凑整' },
    { no: '08', stage: 'L3A', theme: '数与计算', id: 'chuqiao', name: '除法巧算：商不变和分开除' },
    { no: '09', stage: 'L3A', theme: '数与计算', id: 'chengqiaojj', name: '乘法巧算（进阶）', adv: true },
    { no: '10', stage: 'L3A', theme: '数与计算', id: 'shushimi2', name: '竖式数字谜：黄金三角' },
    { no: '11', stage: 'L3A', theme: '数与计算', id: 'chengchumi', name: '乘除法竖式谜' },
    { no: '12', stage: 'L3A', theme: '数与计算', id: 'zimumi', name: '汉字和字母数字谜' },
    { no: '13', stage: 'L3A', theme: '解决问题', id: 'guiyi', name: '归一和归总' },
    { no: '14', stage: 'L3A', theme: '解决问题', id: 'guiyi2', name: '双归一：1 人 1 天算 1 份' },
    { no: '15', stage: 'L3A', theme: '解决问题', id: 'pingjun', name: '平均数' },
    { no: '16', stage: 'L3A', theme: '解决问题', id: 'pingjun2', name: '平均数：变一变' },
    { no: '17', stage: 'L3A', theme: '解决问题', id: 'pingjunjj', name: '平均数（进阶）', adv: true },
    { no: '18', stage: 'L3A', theme: '解决问题', id: 'bianbei', name: '变倍问题：什么没变' },
    { no: '19', stage: 'L3A', theme: '解决问题', id: 'bianbeijj', name: '和差倍（进阶）', adv: true },
    { no: '20', stage: 'L3A', theme: '解决问题', id: 'jitu3', name: '鸡兔同笼：分组法' },
    { no: '21', stage: 'L3A', theme: '解决问题', id: 'jitujj', name: '鸡兔同笼（进阶）', adv: true },
    { no: '22', stage: 'L3A', theme: '解决问题', id: 'yingkui2', name: '盈亏问题：两次分法比一比' },
    { no: '23', stage: 'L3A', theme: '解决问题', id: 'yingkuijj', name: '盈亏问题（进阶）', adv: true },
    { no: '24', stage: 'L3A', theme: '找规律', id: 'suanshigl', name: '算式找规律' },
    { no: '25', stage: 'L3A', theme: '找规律', id: 'zhouqi3', name: '日历里的周期：跨月和跨年' },
    { no: '26', stage: 'L3A', theme: '线与图形', id: 'zhouchang3', name: '巧求周长：找长和宽的关系' },
    { no: '27', stage: 'L3A', theme: '线与图形', id: 'mianji', name: '认识面积' },
    { no: '28', stage: 'L3A', theme: '线与图形', id: 'mianji2', name: '巧求面积' },
    { no: '29', stage: 'L3A', theme: '线与图形', id: 'mianjijj', name: '巧求面积（进阶）', adv: true },
    { no: '30', stage: 'L3A', theme: '方格游戏', id: 'huanfang', name: '幻方' },
    { no: '31', stage: 'L3A', theme: '方格游戏', id: 'huanfangjj', name: '幻方（进阶）', adv: true },
    { no: '32', stage: 'L3A', theme: '计数与枚举', id: 'zushu', name: '枚举：组数和比赛' },
    { no: '33', stage: 'L3A', theme: '计数与枚举', id: 'zushujj', name: '枚举二（进阶）', adv: true },
    { no: '01', stage: 'L3B', theme: '数与计算', id: 'xiaoshu', name: '认识小数' }
  ]

  /*
   * 分册（2026-12-08 站长定）：目录按「一年级上 / 一年级下 / 二年级上 / 二年级下」分册，一排按钮切换；
   * 课号每册各自从 01 编起（插课只影响本册）。stage 是册的代号：L1 = 一年级上（学而思 1 级等），
   * L1B = 一年级下（学而思 2 级），L2A / L2B = 二年级上 / 下（学而思 3、4 级，2026-12-24 起，课表 docs/l2/README.md），
   * L3A / L3B = 三年级上 / 下（学而思 5、6 级，2026-12-26 起，课表 docs/l3/README.md；三下没有课时按钮自己不出现），
   * 二年级旧课 2026-12 全部换成新课，原来的 L2 册已去掉；没有课的册不在目录里出现。
   * 进阶课（大白本）在大纲里写 adv: true，课名带「（进阶）」，插在同主题普通课后面；
   * 「接着学」只沿普通课走，进阶课由家长自己点（主题的普通课学完后会提示一句）。
   * 网页上一册里写「第 12 课」；打印、跨册的地方（复习卷题目出处、首页卡片、错题本）写「一上 12」。
   */
  var STAGES = [
    { code: 'L1', name: '一年级上', short: '一上' },
    { code: 'L1B', name: '一年级下', short: '一下' },
    { code: 'L2A', name: '二年级上', short: '二上' },
    { code: 'L2B', name: '二年级下', short: '二下' },
    { code: 'L3A', name: '三年级上', short: '三上' },
    { code: 'L3B', name: '三年级下', short: '三下' }
  ]
  function stageOf(code) {
    return STAGES.filter(function (x) { return x.code === code })[0] || STAGES[0]
  }
  /* 「一上 12」：跨册也分得清的短课号 */
  function lessonTag(o) {
    return stageOf(o.stage).short + ' ' + o.no
  }
  /* 「一上 · 第 12 课」 */
  function lessonNo(o) {
    return stageOf(o.stage).short + ' · 第 ' + o.no + ' 课'
  }
  /* 有课的册（一下还没课时不出现在下拉里） */
  function stagesWithLessons() {
    return STAGES.filter(function (x) {
      return OUTLINE.some(function (o) { return o.stage === x.code })
    })
  }
  /*
   * 进阶提示：从头数，排在「接着学」那节普通课前面、还没学的第一节进阶课（它前面的普通课自然都学完了）。
   * 2026-12-13 站长定：课程重排后早先学过的课散在后面，只看「本主题普通课学完」会越过前面没学的课
   * 去提示后面主题的进阶课，所以改成按大纲顺序、不越过没学的普通课。
   * learned(id) → 是否已学；ready(id) → 课是否已上线（可选，只用来跳过没上线的进阶课）。
   */
  /*
   * 暂不出题的课（2026-12-23 站长定：「巧算加减法（进阶）」对孩子有点难，学了也先不出，要打开时站长会说）。
   * 综合复习卷、今天页、奥数错题卷都跳过，也不提示去挑战；目录、讲解、视频照常，单独点进这一课仍能出它的练习。
   * 已学标记、打分记录、家长勾的范围都留着：从名单里删掉就恢复。
   */
  var PAUSED = ['qiaosuanjj']
  function isPaused(id) { return PAUSED.indexOf(id) >= 0 }

  function advReady(learned, ready) {
    for (var i = 0; i < OUTLINE.length; i++) {
      var o = OUTLINE[i]
      if (learned(o.id) || isPaused(o.id)) continue
      if (!o.adv) return null /* 碰到第一节没学的普通课：前面没有待挑战的进阶课 */
      if (!ready || ready(o.id)) return o
    }
    return null
  }

  root.SumSum = root.SumSum || {}
  root.SumSum.aoshu = root.SumSum.aoshu || {}
  root.SumSum.aoshu.OUTLINE = OUTLINE
  root.SumSum.aoshu.STAGES = STAGES
  root.SumSum.aoshu.stageOf = stageOf
  /* 出一道指定课、指定题型的题（只开这一种题型）；got 记着全卷出过的，不重复。出不来返回 null */
  function drawVariant(s, topic, variant, got) {
    var A = root.SumSum.aoshu
    var t = A.topics[topic]
    var only = {}
    t.variants.forEach(function (v) { only[v.setting] = v.id === variant })
    for (var k = 0; k < 4; k++) {
      var sub = A.settings.sanitize(Object.assign({}, s, only, { topic: topic, count: 1 + k, review: false }))
      var qs = t.generate(sub).questions
      for (var i = 0; i < qs.length; i++) {
        var key = topic + '#' + qs[i].key
        if (!got[key]) {
          got[key] = 1
          return Object.assign({}, qs[i])
        }
      }
    }
    return null
  }

  /* 今天页「重新生成」（2026-12-23 站长定：只换题，不换知识点）：每道换成同一课、同一题型的新题，
     顺序、哪几道是错题复习都不变；题库太小换不出来的留原题。走 rand()，外面套 withSeed */
  function redraw(questions, s) {
    var A = root.SumSum.aoshu
    var got = {}
    questions.forEach(function (q) { got[q.topicId + '#' + q.key] = 1 })
    return questions.map(function (q) {
      if (!A.topics[q.topicId]) return q
      var x = null
      try { x = drawVariant(s, q.topicId, q.variant, got) } catch (e) { x = null }
      return x && x.variant === q.variant ? Object.assign(x, { topicId: q.topicId, topicLabel: q.topicLabel, isReview: q.isReview }) : q
    })
  }

  root.SumSum.aoshu.lessonTag = lessonTag
  root.SumSum.aoshu.lessonNo = lessonNo
  root.SumSum.aoshu.stagesWithLessons = stagesWithLessons
  root.SumSum.aoshu.advReady = advReady
  root.SumSum.aoshu.PAUSED = PAUSED
  root.SumSum.aoshu.isPaused = isPaused
  /* 免费公开的课（2026-11-25 站长定前三课；2026-12-06 插入 02 第几个和摆数后改成前四课 + 数独；同日插入 04 加减法应用，原来免费的移多补少（基础篇）顺延到 05 仍免费，成了前五课 + 数独；2026-12-24 起二年级上前三课、2026-12-26 起三年级上前三课也免费）：没登录、免费版都能出题打印，有视频的也公开（functions/v 的 FREE_VIDEO_IDS）。
     服务器那边各有一份：server/gate.js 放行 /aoshu，functions/v 放行这几课的视频 */
  root.SumSum.aoshu.FREE = ['daxiao', 'dijige', 'coushi', 'jiajian', 'yiduobushao', 'shudufa', 'chengfa', 'chufa', 'size', 'chengshushi', 'chengshushi2', 'chushushi']
  root.SumSum.aoshu.DIFFICULTY = DIFFICULTY
  /* 公共工具，供各知识点文件（js/aoshu-topic-*.js）复用 */
  root.SumSum.aoshu.util = {
    randInt: randInt,
    rand: rand,
    withSeed: withSeed,
    lessonExample: lessonExample,
    selectedVariants: selectedVariants,
    pick: pick,
    pickTwoNames: pickTwoNames,
    pron: pron,
    NAMES: NAMES,
    ITEMS: ITEMS,
    diff: diff,
    DIFF_LABEL: DIFF_LABEL,
    shuffled: shuffled,
    GROUP: GROUP,
    moveMin: moveMin,
    generateFrom: generateFrom,
    rowsSVG: rowsSVG,
    makeQ: makeQ,
    retry: retry,
    svgBox: svgBox,
    barsSVG: barsSVG,
    koujue: koujue,
    planReview: planReview,
    planComposite: planComposite,
    drawVariant: drawVariant,
    redraw: redraw
  }
  root.SumSum.aoshu.topics = { yiduobushao: YIDUOBUSHAO }
  root.SumSum.aoshu.topicList = [YIDUOBUSHAO]
})(typeof window !== 'undefined' ? window : globalThis)
