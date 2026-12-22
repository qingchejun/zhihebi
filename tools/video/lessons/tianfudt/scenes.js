/* 一下 03 巧填算符：倒推和抵消 · 讲解视频分镜 v1（method，两招；拆题笔记 docs/xes-2ji/03-巧填算符倒推和抵消.md）
 * 开场直接进题（不提上一课、结尾不预告）。
 * 先想一想：1 ○ 2 ○ 3 ○ 4 ○ 5 = 7，16 种填法，一个一个试太慢（第一招揭晓）。
 * 知识地图：四五个数、写出填法 → ① 从后往前推；一长串数、问有几种 → ② 加减抵消。
 * 第一招：1 ○ 2 ○ 3 ○ 4 ○ 5 = 7（5 填 +，4 填 −，1 + 2 + 3 = 6），分支框里写「结果 − 它 / 结果 + 它」；
 *   小心「两边都有可能」：8 ○ 3 ○ 6 ○ 2 = 3，两边都再推一步；你来试 7 ○ 4 ○ 6 ○ 8 = 1（− + −）。
 * 第二招（冲突：问一共有几种，倒着推说不清）：1～6 = 3，总和 21，多 18，一半 9；
 *   先看小秘密 6 + 2 → 6 − 2（去掉两个 2）；有序找 3 + 6、4 + 5、2 + 3 + 4，3 种；
 *   小心：第一个数前面没有圆圈（1 + 3 + 5 不行）；1 − 2 不够减就先加后减；
 *   你来试 1～7 = 8（减号的数和 10）。
 * 挑战：6 ○ 4 ○ 7 ○ 2 = 1（+ − −）；5 ○ 5 ○ 5 ○ 5 = 10 有几种（3 种）。
 * 数都用 js/aoshu-topic-tianfudt.js 的 _test（allSigns / value / nonneg / subsets）核过。
 * 口诀（讲解页原文）→ 地图全亮 → 拓展想一想（lesson.think，只问不答）→ 去练习纸。
 * 读音：「数」全是名词 → 树；「先当全是加号」→ 荡；「圈」→ 悛、「倒推、倒着推」dào → 到（rd()）；「要得几」说成「要等于几」，「少了」说成「去掉」。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'

  function rd(s) { return s.replace(/数/g, '树').replace(/当/g, '荡').replace(/圈/g, '悛').replace(/倒/g, '到') }
  function B(sub, say, o) {
    var b = { sub: sub, say: say }
    if (o) Object.keys(o).forEach(function (k) { b[k] = o[k] })
    if (/[数当圈倒]/.test(say)) b.tts = rd(say)
    return b
  }

  function lbl(x, y, s, color, at, o) {
    o = o || {}
    return { t: 'txt', id: o.id, x: x, y: y, s: s, size: o.size || 44, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, glow2: o.glow2, dim: o.dim, overlapOk: true, move: o.move }
  }
  function fill(id, at, val) { return { t: 'fill', id: id, at: at, val: val } }
  function svg(x0, y0, w, h, html, at, o) {
    o = o || {}
    return { t: 'svg', id: o.id, x: x0 + w / 2, y: y0 + h / 2, w: w, h: h, html: html, at: at, out: o.out, draw: o.draw, dur: o.dur, glow: o.glow, anim: o.anim, dim: o.dim, overlapOk: true, move: o.move }
  }
  function node(cx, cy, w, text, color, at, o) {
    o = o || {}
    var fs = o.size || 40
    var h = fs + 34
    var html = '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="14" fill="#fffaf0" stroke="' + color + '" stroke-width="4"/>' +
      '<text x="' + w / 2 + '" y="' + (h / 2 + fs * 0.36) + '" font-family="KL" font-size="' + fs + '" text-anchor="middle" fill="' + INK + '">' + text + '</text>'
    var e = svg(cx - w / 2, cy - h / 2, w, h, html, at, { out: o.out, glow: o.glow, anim: 'pop', dim: o.dim })
    e.overlapOk = false
    return e
  }
  function flowArrow(x, y1, y2, at, o) { return { t: 'varrow', x: x, y1: y1, y2: y2, color: (o && o.color) || GREY, at: at, out: (o || {}).out } }
  function harrow(x1, x2, y, s, color, at, o) { return { t: 'harrow', x1: x1, x2: x2, y: y, s: s || '', color: color || GREY, at: at, out: (o || {}).out } }
  function line2(x1, y1, x2, y2, at, o) { return { t: 'seg', x1: x1, y1: y1, x2: x2, y2: y2, color: (o && o.color) || GREY, sw: 5, at: at, out: (o || {}).out } }
  function cross(x, y, at, o) {
    var html = '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M12 12 L68 68 M68 12 L12 68" fill="none" stroke="' + RED + '" stroke-width="10" stroke-linecap="round"/>'
    return svg(x - 40, y - 40, 80, 80, html, at, { draw: true, dur: 0.4, out: (o || {}).out })
  }
  function stamp(x, y, s, at, o) { return { t: 'stamp', x: x, y: y, s: s, color: (o && o.color) || RED, size: (o && o.size) || 56, rot: -5, at: at, out: o && o.out } }
  function check(x, y, at, o) { return { t: 'check', x: x, y: y, at: at, sfx: o && o.sfx, out: o && o.out } }

  function num(x, y, s, color, at, size, o) { o = o || {}; o.font = 'num'; o.size = size || 60; return lbl(x, y, s, color, at, o) }

  /* ===== 带圆圈的算式 =====
   * nums 几个数，r 结果（null 不写）；o.sg = '+-' 这样的符号串，o.ats[i] 第 i 个圆圈揭晓的时间；
   * o.glow = { 第几个数: 锚点 }（'r' 是结果）；o.p 圆圈 id 前缀（倒计时 pulse 用）。
   * 返回 els、xs（数的中心）、cs（圆圈中心）、rx（结果中心） */
  function CQ(cx, y, nums, r, at, o) {
    o = o || {}
    var S = o.size || 90, D = 0.86 * S, g = 0.2 * S
    var toks = []
    nums.forEach(function (n, i) { if (i) toks.push({ c: i - 1, w: D }); toks.push({ n: i, s: String(n), w: 0.56 * S * String(n).length }) })
    if (r !== null) { toks.push({ s: '=', w: 0.6 * S }); toks.push({ r: 1, s: String(r), w: 0.56 * S * String(r).length }) }
    var W = toks.reduce(function (a, t) { return a + t.w }, 0) + g * (toks.length - 1), x = cx - W / 2
    var out = { els: [], xs: [], cs: [], y: y, D: D, x0: x, x1: x + W }
    toks.forEach(function (t) {
      var c = x + t.w / 2
      if (t.c !== undefined) {
        out.cs.push(c)
        out.els.push(svg(c - D / 2, y - D / 2, D, D, '<circle cx="' + D / 2 + '" cy="' + D / 2 + '" r="' + (D / 2 - 4) + '" fill="#fffdf6" stroke="' + ORANGE + '" stroke-width="5"/>', at, { id: (o.p || 'c') + t.c, anim: 'pop' }))
        var a = o.ats && o.ats[t.c]
        if (a !== undefined && a !== null) {
          var m = o.sg[t.c] === '-'
          var h = D / 2, L = 0.24 * D
          out.els.push({ t: 'svg', x: c, y: y, w: D, h: D, at: a, anim: 'pop', overlapOk: true, sfx: o.quiet ? undefined : 'reveal',
            html: '<path d="M' + (h - L) + ' ' + h + ' H' + (h + L) + (m ? '' : ' M' + h + ' ' + (h - L) + ' V' + (h + L)) + '" stroke="' + (m ? RED : BLUE) + '" stroke-width="' + Math.max(7, 0.1 * S) + '" stroke-linecap="round" fill="none"/>' })
        }
      } else {
        var k = t.r ? 'r' : t.n
        if (t.r) out.rx = c; else if (t.n !== undefined) out.xs.push(c)
        out.els.push(num(c, y, t.s, t.s === '=' ? GREY : INK, at, S, { glow: o.glow && o.glow[k], glow2: o.glow2 && o.glow2[k] }))
      }
      x += t.w + g
    })
    return out
  }
  /* 前 k 个数下面画大括号，写「要等于几」 */
  function front(q, k, label, color, at, o) {
    var a = q.xs[0] - 40, b = q.xs[k - 1] + 40
    return { t: 'brace', x: (a + b) / 2, y: q.y + q.D / 2 + 58, w: b - a, label: label, color: color, at: at, out: (o || {}).out }
  }
  /* 一支：填 + / 填 − 的方框，下面一行算式、一行理由 */
  function branch(cx, y, sign, calc, why, ok, a1, a2) {
    var plus = sign === '+'
    var e = [
      node(cx, y, 430, '填 ' + sign + '：结果 ' + (plus ? '−' : '+') + ' 它', plus ? BLUE : RED, a1, { size: 44 }),
      num(cx, y + 92, calc, INK, [].concat(a1).concat(0.5), 54),
      lbl(cx, y + 172, why, ok ? GREEN : GREY, a2, { size: 44 })
    ]
    e.push(ok ? check(cx + 280, y, a2) : cross(cx + 280, y, a2))
    return e
  }

  var S = []

  /* ---------- 0 开场 ---------- */
  var q0 = CQ(960, 620, [1, 2, 3, 4, 5], 7, [1, '巧填'])
  S.push({
    tag: null,
    beats: [
      B('小朋友，你好！', '小朋友，你好！', { pitch: '+5Hz' }),
      B('今天学巧填算符：倒推和抵消！', '今天，我们来学巧填算符：倒推和抵消！')
    ],
    els: [
      { t: 'txt', x: 960, y: 230, s: '奥数 · 数与计算', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 370, s: '巧填算符：倒推和抵消', size: 100, at: [0, 0.2] }
    ].concat(q0.els)
  })

  /* ---------- 1 先想一想 ---------- */
  var q1 = CQ(960, 300, [1, 2, 3, 4, 5], 7, [0, '一、二'], { size: 100 })
  S.push({
    tag: '先想一想',
    beats: [
      B('○ 里填加号或减号，让算式等于 7。', '一、二、三、四、五，填上加号或减号，要等于七。', { rate: '-6%' }),
      B('全填加号，是 15，太大了！', '全填加号，是十五，太大了！'),
      B('一共有 16 种填法，一个一个试，太慢了！', '一共有十六种填法，一个一个试，太慢了！', { pitch: '+5Hz', pause: 0.5 })
    ],
    els: q1.els.concat([
      num(760, 480, '1 + 2 + 3 + 4 + 5 = 15', GREY, [1, '是十五'], 60),
      lbl(1290, 480, '太大了', RED, [1, '太大'], { size: 50 }),
      lbl(760, 610, '一共 16 种填法', GREY, [2, '十六'], { size: 54 }),
      stamp(1290, 620, '太慢了！', [2, '太慢了'], { color: ORANGE })
    ])
  })

  /* ---------- 2 知识地图 ---------- */
  var MX = [560, 1360], MC = [BLUE, RED]
  var SIT = ['四五个数，写出填法', '一长串数，问有几种填法']
  var MOV = ['① 从后往前推', '② 加减抵消']
  function mapEls(at, lit) {
    var e = [node(960, 230, 420, '巧填算符', INK, at, { size: 50 })], sits = [], movs = []
    var kw = [[0, '四五个'], [1, '一长串']], kw2 = [[0, '从后往前'], [1, '加减抵消']]
    for (var i = 0; i < 2; i++) {
      var a = lit ? at : kw[i], b = lit ? at : kw2[i]
      e.push(line2(960, 273, MX[i], 377, a))
      var sn = node(MX[i], 420, 620, SIT[i], MC[i], a, { size: 44 }); sits.push(sn); e.push(sn)
      e.push(flowArrow(MX[i], 466, 556, b))
      var mn = node(MX[i], 605, 480, MOV[i], MC[i], b, { size: 50 }); movs.push(mn); e.push(mn)
    }
    e.sits = sits; e.movs = movs
    return e
  }
  S.push({
    tag: '今天学什么',
    beats: [
      B('四五个数，要写出填法：从后往前推；', '四五个数，要写出填法：从后往前推；'),
      B('一长串数，问有几种填法：加减抵消。', '一长串数，问有几种填法：加减抵消。', { pause: 0.4 })
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 第一招：看最后一个数 ---------- */
  var q3 = CQ(960, 300, [1, 2, 3, 4, 5], 7, 0, { size: 96, sg: '+++++'.slice(0, 4), ats: [null, null, null, [4, '填加号']], glow: { 4: [0, '最后一个'] } })
  S.push({
    tag: '第一招 | 从后往前推',
    beats: [
      B('第一招：从后往前推。先看最后一个数 5。', '第一招：从后往前推。先看最后一个数，五。'),
      B('填 +，前面几个数要等于 7 − 5 = 2；', '填加号，前面几个数要等于七减五，是二；'),
      B('填 −，前面几个数要等于 7 + 5 = 12。', '填减号，前面几个数要等于七加五，是十二。'),
      B('可前面全加起来才 10，到不了 12，不行！', '可前面全加起来才十，到不了十二，不行！', { pitch: '+5Hz' }),
      B('所以填加号，前面要等于 2。', '所以填加号，前面要等于二。', { pause: 0.4 })
    ],
    els: q3.els.concat([
      lbl(960, 200, '第一招：从后往前推', BLUE, [0, '第一招'], { size: 40 }),
      front(q3, 4, '要等于 2', BLUE, [4, '要等于二'])
    ]).concat(branch(560, 560, '+', '7 − 5 = 2', '前面要等于 2，可以', true, [1, '填加号'], [4, '所以']))
      .concat(branch(1360, 560, '−', '7 + 5 = 12', '全加起来才 10，不行', false, [2, '填减号'], [3, '不行']))
  })

  /* ---------- 4 第一招：再往前推 ---------- */
  var q4 = CQ(960, 300, [1, 2, 3, 4], 2, 0, { size: 96, sg: '++-', ats: [[3, '正好是六'], [3, '正好是六', 0.25], [2, '填减号']], glow: { 3: [0, '看四'] } })
  S.push({
    tag: '第一招 | 再往前推',
    beats: [
      B('接着推：1 ○ 2 ○ 3 ○ 4 = 2，看 4。', '接着推：一、二、三、四，要等于二，看四。'),
      B('填 +：2 − 4，不够减，不行！', '填加号，二减四，不够减，不行！'),
      B('那就填 −：前面要等于 2 + 4 = 6。', '那就填减号，前面要等于二加四，是六。'),
      B('1 + 2 + 3 正好是 6，都填加号！', '一加二加三，正好是六！', { pitch: '+5Hz' }),
      B('验一验：1 + 2 + 3 − 4 + 5 = 7，对了！', '验一验：一加二加三，减四，加五，等于七，对了！', { pause: 1 })
    ],
    els: q4.els.concat([
      front(q4, 3, '要等于 6', RED, [2, '是六'])
    ]).concat(branch(460, 540, '+', '2 − 4 = ？', '不够减，不行', false, [1, '填加号'], [1, '不够减']))
      .concat(branch(1460, 540, '−', '2 + 4 = 6', '1 + 2 + 3 = 6', true, [2, '填减号'], [3, '正好是六']))
      .concat([stamp(960, 800, '1 + 2 + 3 − 4 + 5 = 7 ✓', [4, '对了'])])
  })

  /* ---------- 6 小心：两边都像行 ---------- */
  var q6 = CQ(960, 270, [8, 3, 6, 2], 3, [0, '八、三'], { size: 92, sg: '+--', ats: [[4, '正好'], [4, '填减号'], [4, '正好', 0.3]] })
  S.push({
    tag: '第一招 | 两边都有可能？',
    beats: [
      B('小心！看这道：8 ○ 3 ○ 6 ○ 2 = 3。', '小心！看这道：八、三、六、二，等于三。'),
      B('2 填 +，前面要等于 1；填 −，要等于 5。', '二填加号，前面要等于一；填减号，前面要等于五。'),
      B('两边都有可能！那就都再推一步，看 6。', '两边都有可能！那就都再推一步，看六。', { pitch: '+5Hz' }),
      B('要等于 1：6 只能填 −，8 和 3 凑不出 7！', '要等于一：六只能填减号，八和三，凑不出七，不行！'),
      B('要等于 5：6 填 −，8 + 3 = 11，正好！', '要等于五：六填减号，八加三，十一，正好！', { pitch: '+5Hz', pause: 1.2 })
    ],
    els: q6.els.concat([
      node(520, 420, 480, '2 填 +：前面 = 1', BLUE, [1, '要等于一'], { size: 42 }),
      node(1400, 420, 480, '2 填 −：前面 = 5', RED, [1, '要等于五'], { size: 42 }),
      flowArrow(520, 462, 532, [3, '六只能']), flowArrow(1400, 462, 532, [4, '六填']),
      node(520, 575, 560, '6 填 −：8 ○ 3 = 1 + 6 = 7', GREY, [3, '六只能'], { size: 40 }),
      node(1400, 575, 560, '6 填 −：8 ○ 3 = 5 + 6 = 11', GREEN, [4, '六填'], { size: 40 }),
      lbl(500, 680, '11 或 5，凑不出 7', GREY, [3, '凑不出'], { size: 44 }), cross(760, 680, [3, '不行']),
      lbl(1380, 680, '8 + 3 = 11', GREEN, [4, '八加三'], { size: 48 }), check(1590, 675, [4, '正好']),
      stamp(960, 800, '8 + 3 − 6 − 2 = 3 ✓', [4, '正好', 0.5])
    ])
  })

  /* ---------- 7 第一招 你来试：7 ○ 4 ○ 6 ○ 8 = 1 ---------- */
  var q7 = CQ(960, 310, [7, 4, 6, 8], 1, [0, '七、四'], { size: 100, p: 't', sg: '-+-', ats: [[4, '七减四'], [3, '填加号'], [2, '填减号']], glow: { 3: [2, '看八'], 2: [3, '看六'] } })
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('你来试：7 ○ 4 ○ 6 ○ 8 = 1。', '你来试：七、四、六、八，要等于一。', { rate: '-6%' }),
      B('想一想。', '想一想。', { pause: 5 }),
      B('看 8：填 +，不够减；填 −，前面要等于 9。', '看八：填加号，不够减；填减号，前面要等于九。'),
      B('看 6：填 − 要 15，太大了；填 +，要 3。', '看六：填减号要十五，凑不到；填加号，前面要等于三。'),
      B('7 − 4 = 3，填减号，成了！', '七减四，正好是三，成了！', { pitch: '+5Hz' }),
      B('验一验：7 − 4 + 6 − 8 = 1，对了！', '验一验：七减四加六减八，等于一，对了！', { pause: 1 })
    ],
    els: q7.els.concat([
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 't2' },
      lbl(960, 450, '8 填 −：前面 = 1 + 8 = 9', RED, [2, '填减号'], { size: 48 }),
      lbl(960, 545, '6 填 +：前面 = 9 − 6 = 3', BLUE, [3, '填加号'], { size: 48 }),
      lbl(960, 640, '4 填 −：7 − 4 = 3', RED, [4, '七减四'], { size: 48 }),
      stamp(960, 770, '7 − 4 + 6 − 8 = 1 ✓', [5, '对了'])
    ])
  })

  /* ---------- 8 第二招：先当全是加号 ---------- */
  var N6 = [1, 2, 3, 4, 5, 6]
  var q8 = CQ(960, 300, N6, 3, [0, '一到六'], { size: 90, glow: { r: [3, '只有三'] } })
  S.push({
    tag: '第二招 | 加减抵消',
    beats: [
      B('从 1 到 6，要等于 3，一共有几种填法？', '一到六，要等于三，一共有几种填法？', { rate: '-6%' }),
      B('倒着推找到一种，还有没有别的？说不清了！', '倒着推，找到一种，还有没有别的？说不清了！', { pitch: '+5Hz' }),
      B('第二招：加减抵消。先当全是加号：和是 21。', '第二招：加减抵消。先当全是加号，加起来是二十一。'),
      B('可结果只有 3，多出了 21 − 3 = 18！', '可结果只有三，多出了十八！'),
      B('要靠减号去掉。一个减号能去掉多少呢？', '要靠减号去掉。一个减号，能去掉多少呢？', { pause: 0.3 })
    ],
    els: q8.els.concat([
      lbl(960, 200, '第二招：加减抵消', RED, [2, '第二招'], { size: 40 }),
      lbl(960, 440, '1 + 2 − 3 + 4 + 5 − 6 = 3，还有吗？', GREY, [1, '找到'], { size: 46, out: [2, 0] }),
      num(960, 450, '1 + 2 + 3 + 4 + 5 + 6 = 21', BLUE, [2, '加起来'], 64),
      /* 21 = 3 + 18 长条 */
      svg(330, 560, 180, 80, '<rect x="3" y="3" width="174" height="74" rx="10" fill="#bcd6f0" stroke="' + INK + '" stroke-width="4"/><text x="90" y="55" font-family="Num" font-weight="700" font-size="44" text-anchor="middle" fill="' + INK + '">3</text>', [3, '只有三'], { anim: 'wipe' }),
      svg(510, 560, 1080, 80, '<rect x="3" y="3" width="1074" height="74" rx="10" fill="#f6d3cf" stroke="' + INK + '" stroke-width="4"/><text x="540" y="55" font-family="Num" font-weight="700" font-size="44" text-anchor="middle" fill="' + RED + '">18</text>', [3, '多出了'], { anim: 'wipe', glow: [4, '去掉'] }),
      { t: 'brace', x: 960, y: 690, w: 1260, label: '全是加号：21', color: GREY, at: [3, '多出了'] },
      lbl(960, 810, '一个减号能去掉多少？', RED, [4, '一个减号'], { size: 52 })
    ])
  })

  /* ---------- 9 第二招：加改成减，去掉两个它 ---------- */
  function sq(x, y, c, at, o) { return svg(x, y, 70, 70, '<rect x="4" y="4" width="62" height="62" rx="10" fill="' + c + '" stroke="' + INK + '" stroke-width="4"/>', at, o) }
  var s9 = []
  for (var i9 = 0; i9 < 6; i9++) {
    var gone = i9 >= 4
    s9.push(sq(560 + i9 * 80, 480, '#bcd6f0', [0, '六加二'], {}))
    if (gone) s9.push(cross(595 + i9 * 80, 515, [2, '再减掉']))
  }
  for (var j9 = 0; j9 < 2; j9++) { s9.push(sq(1060 + j9 * 80, 480, '#f5e1a4', [0, '六加二'], {})); s9.push(cross(1095 + j9 * 80, 515, [2, '没加上'])) }
  S.push({
    tag: '第二招 | 减号的小秘密',
    beats: [
      B('看个小的：6 + 2 = 8；', '看个小的：六加二，等于八；'),
      B('改成减号：6 − 2 = 4。', '改成减号：六减二，等于四。'),
      B('这个 2 没加上，还要再减掉一个 2，', '这个二没加上，还要再减掉一个二，'),
      B('一共去掉两个 2！', '一共去掉两个二！', { pitch: '+5Hz' }),
      B('所以，一个数 + 改成 −，去掉两个它。', '所以，一个数，加号改成减号，就去掉两个它。', { pause: 0.5 })
    ],
    els: [
      num(620, 290, '6 + 2 = 8', BLUE, [0, '六加二'], 84),
      harrow(840, 1080, 290, '', GREY, [1, '改成']),
      num(1300, 290, '6 − 2 = 4', RED, [1, '六减二'], 84)
    ].concat(s9).concat([
      { t: 'brace', x: 1035, y: 608, w: 310, label: '去掉两个 2', color: RED, at: [3, '两个二'] },
      node(960, 780, 900, '一个数 + 改成 −，去掉两个它', RED, [4, '一个数'], { size: 48 })
    ])
  })

  /* ---------- 10 第二招：一半 ---------- */
  var q10 = CQ(960, 290, N6, 3, 0, { size: 84 })
  function bar10(x, w, c, t, at, o) { return svg(x, 430, w, 84, '<rect x="3" y="3" width="' + (w - 6) + '" height="78" rx="10" fill="' + c + '" stroke="' + INK + '" stroke-width="4"/><text x="' + w / 2 + '" y="58" font-family="Num" font-weight="700" font-size="46" text-anchor="middle" fill="' + RED + '">' + t + '</text>', at, o || { anim: 'wipe' }) }
  S.push({
    tag: '第二招 | 一半要减',
    beats: [
      B('多出来的 18，就是减号那些数的两倍。', '多出来的十八，就是减号那些数的两倍。'),
      B('一半是 9：减号那几个数，加起来是 9！', '一半是九：减号那几个数，加起来是九！', { pitch: '+5Hz' }),
      B('总和减结果，一半要减。', '总和减结果，一半要减。', { rate: '-6%', pause: 0.6 })
    ],
    els: q10.els.concat([
      bar10(420, 1080, '#f6d3cf', '18', 0, { anim: 'fade', out: [0, '两倍'] }),
      bar10(420, 540, '#f6d3cf', '9', [0, '两倍']), bar10(960, 540, '#f6d3cf', '9', [0, '两倍', 0.2]),
      stamp(960, 600, '减号的数加起来 = 9', [1, '加起来是九']),
      node(500, 770, 420, '总和 21 − 结果 3', INK, [2, '总和'], { size: 42 }),
      harrow(725, 815, 770, '', GREY, [2, '一半']),
      node(960, 770, 260, '一半：9', ORANGE, [2, '一半'], { size: 42 }),
      harrow(1105, 1195, 770, '', GREY, [2, '要减']),
      node(1420, 770, 420, '这些数前面填 −', RED, [2, '要减'], { size: 42 })
    ])
  })

  /* ---------- 11 第二招：有序地找 ---------- */
  function cards(cx, y, ns, at, o) {
    var step = o.step, x0 = cx - (ns.length - 1) * step / 2
    return ns.map(function (n, i) { return { t: 'dcard', x: x0 + i * step, y: y, s: String(n), size: 96, color: INK, at: at, glow: o.glow && o.glow[n], glow2: o.glow2 && o.glow2[n] } })
  }
  var Y11 = [440, 560, 680]
  S.push({
    tag: '第二招 | 有几种填法',
    beats: [
      B('从第二个数起挑：哪几个加起来是 9？', '从第二个数起挑，哪几个加起来是九？', { rate: '-6%' }),
      B('先挑两个：3 + 6 = 9，前面填减号；', '先挑两个：三加六，前面填减号；'),
      B('4 + 5 = 9，前面填减号；', '四加五，前面填减号；'),
      B('再挑三个：2 + 3 + 4 = 9，也行。', '再挑三个：二加三加四，也行。'),
      B('没有别的了，一共 3 种填法！', '没有别的了，一共三种填法！', { pitch: '+5Hz', pause: 0.8 })
    ],
    els: cards(960, 280, [2, 3, 4, 5, 6], 0, { step: 150, glow: { 2: [3, '二加三'], 3: [1, '三加六'], 6: [1, '三加六'], 4: [2, '四加五'], 5: [2, '四加五'] }, glow2: { 3: [3, '二加三'], 4: [3, '二加三'] } }).concat([
      lbl(500, 280, '凑成 9', RED, [0, '加起来'], { size: 52 }),
      num(500, Y11[0], '3 + 6', RED, [1, '三加六'], 60), harrow(680, 780, Y11[0], '', GREY, [1, '前面填']),
      num(1140, Y11[0], '1 + 2 − 3 + 4 + 5 − 6 = 3', INK, [1, '前面填'], 56),
      num(500, Y11[1], '4 + 5', RED, [2, '四加五'], 60), harrow(680, 780, Y11[1], '', GREY, [2, '前面填']),
      num(1140, Y11[1], '1 + 2 + 3 − 4 − 5 + 6 = 3', INK, [2, '前面填'], 56),
      num(500, Y11[2], '2 + 3 + 4', RED, [3, '二加三'], 60), harrow(680, 780, Y11[2], '', GREY, [3, '也行']),
      num(1140, Y11[2], '1 − 2 − 3 − 4 + 5 + 6 = 3', INK, [3, '也行'], 56),
      stamp(960, 810, '一共 3 种填法', [4, '三种'])
    ])
  })

  /* ---------- 12 第二招：小心 ---------- */
  var q12 = CQ(960, 380, N6, 3, [0, '也是九'], { size: 76, glow: { 0: [1, '第一个数'] } })
  S.push({
    tag: '第二招 | 两个小心',
    beats: [
      B('小心！1 + 3 + 5 也是 9，行吗？', '小心！一加三加五，也是九，行吗？', { rate: '-6%' }),
      B('不行！第一个数前面没有圆圈，不能填减号。', '不行！第一个数前面，没有圆圈，不能填减号。', { pitch: '+5Hz' }),
      B('那 1 − 2 不够减，怎么办？', '那一减二，不够减，怎么办？', { rate: '-6%' }),
      B('带着符号搬家，先加后减，正好是 3！', '带着符号搬家，先加，后减，正好是三！', { pitch: '+5Hz', pause: 0.8 })
    ],
    els: [
      num(860, 250, '1 + 3 + 5 = 9 ？', INK, [0, '一加三'], 68), cross(1230, 250, [1, '不行'])
    ].concat(q12.els).concat([
      lbl(q12.xs[0] - 10, 470, '前面没有 ○', RED, [1, '没有圆圈'], { size: 40 }),
      line2(360, 535, 1560, 535, [2, 0]),
      num(960, 610, '1 − 2 − 3 − 4 + 5 + 6 = 3', INK, [2, '一减二'], 64),
      num(960, 720, '1 + 5 + 6 − 2 − 3 − 4 = 3', GREEN, [3, '搬家'], 64),
      lbl(960, 820, '先加：12，再减：9', GREY, [3, '先加'], { size: 46 }),
      check(1500, 715, [3, '正好'])
    ])
  })

  /* ---------- 13 第二招 你来试：1～7 = 8 ---------- */
  var q13 = CQ(960, 300, [1, 2, 3, 4, 5, 6, 7], 8, [0, '一到七'], { size: 86, sg: '+-+++-', ats: [0, 1, 2, 3, 4, 5].map(function (k) { return [4, '三和七', k * 0.12] }) })
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('你来试：1 到 7，要等于 8。', '你来试：一到七，要等于八。', { rate: '-6%' }),
      B('填减号的那几个数，加起来是多少？', '填减号的那几个数，加起来是多少？', { rate: '-6%', pause: 5 }),
      B('和是 28，多出 28 − 8 = 20；', '全加起来是二十八，多出了二十；'),
      B('一半是 10：加起来是 10！', '一半是十，加起来是十！', { pitch: '+5Hz' }),
      B('比如 3 和 7 前面填减号，正好是 8，对了！', '比如，三和七前面填减号，正好是八，对了！', { pause: 1 })
    ],
    els: q13.els.concat([
      lbl(960, 430, '填 − 的数，加起来是多少？', RED, [1, '填减号'], { size: 48 }),
      { t: 'think', x: 960, y: 790, at: [1, '多少', 0.4], from: 5, pulse: 'a13' },
      { t: 'slot', id: 'a13', x: 1420, y: 440, size: 110, at: [1, '填减号'] },
      num(960, 550, '28 − 8 = 20', INK, [2, '多出了'], 64),
      num(960, 650, '20 的一半是 10', ORANGE, [3, '一半'], 58),
      fill('a13', [3, '加起来是十'], '10'),
      stamp(960, 780, '3 + 7 = 10 ✓', [4, '对了'])
    ])
  })

  /* ---------- 15 挑战 ---------- */
  var c1 = CQ(700, 270, [6, 4, 7, 2], 1, [0, '两道题'], { size: 74, p: 'k', sg: '+--', ats: [[2, '六加四'], [2, '填减号'], [1, '填减号']] })
  var c2 = CQ(700, 480, [5, 5, 5, 5], 10, [0, '两道题', 0.3], { size: 74, p: 'm' })
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('挑战！① 写出填法，② 有几种填法？', '挑战！两道题：第一道写出填法；第二道，有几种填法？', { rate: '-6%', pause: 5 }),
      B('① 倒着推：2 填 +，不够减；填 −，要等于 3；', '第一道，从后往前推：二填加号，不够减；填减号，前面要等于三；'),
      B('7 填 −，要等于 10，6 + 4 正好，成了！', '七填减号，前面要等于十，六加四，正好，成了！', { pitch: '+5Hz', pause: 0.4 }),
      B('② 加减抵消：多出 10，一半是 5，只减一个 5。', '第二道，加减抵消：总和二十，多出了十，一半是五，只要减一个五。'),
      B('减第二个、第三个、第四个，一共 3 种！', '减第二个，第三个，第四个，一共三种！', { pitch: '+5Hz', pause: 1 })
    ],
    els: c1.els.concat(c2.els).concat([
      lbl(180, 270, '①', GREY, [0, '两道题'], { size: 50, font: 'kai' }),
      lbl(180, 480, '②', GREY, [0, '两道题', 0.3], { size: 50, font: 'kai' }),
      lbl(1480, 270, '写出填法', GREY, [0, '写出'], { size: 46, out: [1, 0] }),
      lbl(1480, 480, '有几种填法？', GREY, [0, '有几种'], { size: 46, out: [3, 0] }),
      { t: 'think', x: 960, y: 790, at: [0, '填法？', 0.6], from: 5 },
      node(1480, 270, 380, '从后往前推', BLUE, [1, '从后往前'], { size: 42 }),
      lbl(700, 370, '6 + 4 − 7 − 2 = 1 ✓', GREEN, [2, '成了'], { size: 50 }),
      node(1480, 480, 380, '加减抵消', RED, [3, '加减抵消'], { size: 42 }),
      lbl(700, 580, '20 − 10 = 10，一半是 5', ORANGE, [3, '多出了'], { size: 48 }),
      num(700, 665, '5 − 5 + 5 + 5 = 10', INK, [4, '第二个'], 50),
      num(700, 745, '5 + 5 − 5 + 5 = 10', INK, [4, '第三个'], 50),
      num(700, 825, '5 + 5 + 5 − 5 = 10', INK, [4, '第四个'], 50),
      stamp(1480, 730, '3 种填法', [4, '三种'])
    ])
  })

  /* ---------- 16 口诀（讲解页原文） ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      B('记住这句口诀：', '记住这句口诀：'),
      B('数多别乱试，最后一个先推起；', '数多别乱试，最后一个先推起；', { rate: '-15%' }),
      B('全加算总和，多出来的一半要减去。', '全加算总和，多出来的，一半要减去。', { rate: '-15%', pause: 0.6 })
    ],
    els: [
      { t: 'paper', x: 960, y: 480, w: 1460, h: 440, at: 0 },
      { t: 'chant', x: 960, y: 400, s: '数多别乱试，最后一个先推起；', color: BLUE, size: 68, at: 1 },
      { t: 'chant', x: 960, y: 560, s: '全加算总和，多出来的一半要减去。', color: RED, size: 68, at: 2 }
    ]
  })

  /* ---------- 17 结尾 ---------- */
  var q17 = CQ(960, 735, N6, 10, [1, '一到六'], { size: 66 })
  q17.els.forEach(function (e) { e.out = [3, 0] })
  S.push({
    tag: '今天学会了',
    beats: [
      B('学会了两招：从后往前推，加减抵消！', '今天学会了两招：从后往前推，还有加减抵消！', { pitch: '+5Hz' }),
      B('想一想：从 1 到 6，要等于 10，', '想一想：一到六，要等于十，', { rate: '-6%' }),
      B('能不能填成？', '能不能填成呢？', { rate: '-6%', pause: 1 }),
      B('快去练习纸上试试吧！', '快去练习纸上，试试吧！')
    ],
    els: mapEls(0, true).concat(MX.map(function (x) { return check(x + 290, 605, 0, { sfx: false }) })).concat(q17.els).concat([
      lbl(960, 835, '能不能填成？', RED, [2, '能不能'], { size: 46, out: [3, 0] }),
      { t: 'tape', x: 960, y: 780, s: '快去练习纸上试试吧！', size: 50, at: [3, '练习纸'] }
    ])
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    e.movs.forEach(function (m, k) {
      if (k === n - 1) m.glow = [0, '学会', 0.3]
      if (k >= n) { m.dim = 0; e.sits[k].dim = 0 }
    })
    for (var k = 0; k < n; k++) e.push(check(MX[k] + 290, 605, k === n - 1 ? [0, '学会', 0.3] : 0, { sfx: k === n - 1 ? undefined : false }))
    var t = [
      ['第一招学会了！要是问你，一共有几种填法呢？', '第一招学会了！可要是问你，一共有几种填法呢？'],
      ['两招都学会了！来个挑战！', '两招都学会了！来个挑战！']
    ][n - 1]
    return { tag: '巧填算符 | 学到哪了', beats: [B(t[0], t[1], { pitch: '+5Hz', pause: 0.4 })], els: e }
  }
  /* 0 开场 1 先想一想 2 地图 3～6 第一招 | 7～12 第二招 | 13 挑战 14 口诀 15 结尾 */
  S.splice(13, 0, mapScene(2))
  S.splice(7, 0, mapScene(1))

  /* 封面 */
  var cv = CQ(960, 590, [1, 2, 3, 4, 5], 7, 0, { size: 130, sg: '++-+', ats: [null, null, 0, 0], quiet: true })
  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 数与计算 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 270, s: '巧填算符：倒推和抵消', size: 105, at: 0 },
      { t: 'txt', x: 960, y: 410, s: '从后往前推 · 加减抵消', size: 58, color: RED, font: 'kl', at: 0 }
    ].concat(cv.els).concat([lbl(960, 780, '总和 − 结果，一半要减', BLUE, 0, { size: 56 })])
  }

  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
