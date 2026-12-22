/* 一下 11 竖式数字谜 · 讲解视频分镜 v1（2026-12-22，method 两招；拆题笔记 docs/xes-2ji/11-竖式数字谜.md）
 * 先想一想：□6 + 2□ = 64，「6 加几，个位怎么是 4？」→ 第一招揭晓（36 + 28）。
 * 第一招 从个位突破：加法越加越小有进位；小心 忘了小 1（填成 4，46 + 28 = 74）、没变小就没进位（36 + 2□ = 59）；
 *   你来试 4□ + □7 = 82 → 5、3；减法越减越大有借位 □3 − 2□ = 37 → 6、6；小心 被减数个位藏起来 9□ − □6 = 58 → 4、3（讲解页 pitfall）；
 *   你来试 □2 − 1□ = 36 → 5、6。
 * 第二招 从最高位突破（冲突：百位藏起来，上面什么都没有）：99 + 99 = 198，百位一定是 1；□9 + 7□ = □35 → 59 + 76；
 *   你来试 6□ + □8 = 153 → 5、8；减法 □2□ − □7 = 34 → 121 − 87。
 * 挑战：□4□ + 2□7 = 1070 → 8、3、2（两招都用）。拓展：lesson.think（□□□ − □□ = 1，只问不答）。
 * 每道题都用出题器 _test.solveAll 核过，只有一种填法。
 * 帮手：SS() 竖式，行里的 ? 画成待填框，o.v = { a0: [锚点, '3'] } 揭晓；carry() 小 1；bdot() 借位点；band() 数位竖条（可跨两列）。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'

  /* 读音：这一课的「数」全是名词 → 树；「得」全是 dé → 德；锚点关键词避开这两个字 */
  function rd(s) { return s.replace(/奇数/g, '基树').replace(/偶数/g, '偶树').replace(/奇(?!怪)/g, '基').replace(/数/g, '树').replace(/得/g, '德').replace(/倒过来/g, '到过来') }
  function B(sub, say, o) {
    var b = { sub: sub, say: say }
    if (o) Object.keys(o).forEach(function (k) { b[k] = o[k] })
    if (/[数得奇倒]/.test(say)) b.tts = rd(say)
    return b
  }
  /* 文字里的 □ 画成红色小方框；手写体里的数字换 Num 字体（KL 的 0 像方框） */
  var BX = '<span style="display:inline-block;width:.74em;height:.74em;border:.08em dashed #d9443a;border-radius:.14em;vertical-align:-.1em;margin:0 .06em;box-sizing:border-box"></span>'
  function N0(s) { return String(s).replace(/\d+/g, '<span style="font-family:Num;font-weight:700;font-size:.92em">$&</span>') }
  function lbl(x, y, s, color, at, o) {
    o = o || {}
    if (!o.font || o.font === 'kl') s = N0(s)
    return { t: 'txt', id: o.id, x: x, y: y, s: String(s).replace(/□/g, BX), size: o.size || 44, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, glow2: o.glow2, dim: o.dim, move: o.move, overlapOk: true }
  }
  function w(x, y, s, color, at, o) { o = o || {}; o.font = 'num'; o.size = o.size || 60; return lbl(x, y, s, color, at, o) }
  function fill(id, at, val) { return { t: 'fill', id: id, at: at, val: val } }
  function svgc(cx, cy, W, H, html, at, o) {
    o = o || {}
    return { t: 'svg', id: o.id, x: cx, y: cy, w: W, h: H, html: html, at: at, out: o.out, glow: o.glow, glow2: o.glow2, anim: o.anim, dim: o.dim, move: o.move, draw: o.draw, dur: o.dur, overlapOk: true }
  }
  function node(cx, cy, W, text, color, at, o) {
    o = o || {}
    var fs = o.size || 42, h = fs + 34
    var html = '<rect x="3" y="3" width="' + (W - 6) + '" height="' + (h - 6) + '" rx="14" fill="#fffaf0" stroke="' + color + '" stroke-width="4"/>' +
      '<text x="' + W / 2 + '" y="' + (h / 2 + fs * 0.36) + '" font-family="KL" font-size="' + fs + '" text-anchor="middle" fill="' + INK + '">' + text.replace(/\d+/g, '<tspan font-family="Num" font-weight="700">$&</tspan>') + '</text>'
    var e = svgc(cx, cy, W, h, html, at, { out: o.out, glow: o.glow, anim: 'pop', dim: o.dim })
    e.overlapOk = false
    return e
  }
  function va(x, y1, y2, at, o) { return { t: 'varrow', x: x, y1: y1, y2: y2, color: GREY, at: at, out: (o || {}).out } }
  function ln(x1, y1, x2, y2, at, o) { o = o || {}; return { t: 'seg', x1: x1, y1: y1, x2: x2, y2: y2, color: o.color || GREY, sw: o.sw || 5, at: at, out: o.out } }
  function cross(x, y, at, o) { return svgc(x, y, 80, 80, '<path d="M10 10L70 70M70 10L10 70" stroke="' + RED + '" stroke-width="10" stroke-linecap="round"/>', at, { anim: 'pop', out: (o || {}).out }) }
  function think(id, at) { return { t: 'think', x: 960, y: 790, at: at, from: 5, pulse: id } }
  function stamp(x, y, s, at, o) { o = o || {}; return { t: 'stamp', x: x, y: y, s: N0(s), color: o.color || RED, size: o.size || 60, rot: -5, at: at, out: o.out } }
  function check(x, y, at, sfx) { return { t: 'check', x: x, y: y, at: at, sfx: sfx } }
  function box(cx, cy, W, H, color, at, o) { return svgc(cx, cy, W, H, '<rect x="4" y="4" width="' + (W - 8) + '" height="' + (H - 8) + '" rx="20" fill="none" stroke="' + color + '" stroke-width="6" stroke-dasharray="16 11"/>', at, o) }
  var ONES = 'rgba(63,127,196,0.16)', TENS = 'rgba(217,68,58,0.13)', HUND = 'rgba(61,154,92,0.16)'

  /* X 个位列中心，Y 第一行中心；行：a、b、r；数字 id = p + 行 + 列号（0 个位、1 十位、2 百位、3 千位） */
  function SS(X, Y, rows, op, o) {
    o = o || {}
    var k = o.k || 1, CW = 120 * k, RH = 130 * k, FS = Math.round(110 * k), p = o.p || ''
    var ys = { a: Y, b: Y + RH, r: Y + 2 * RH + 36 * k }
    var cols = Math.max(rows[0].length, rows[1].length, rows[2].length), els = []
    var S = { X: X, k: k, ys: ys, p: p, cols: cols, els: els }
    S.cx = function (c) { return X - c * CW }
    if (o.hdr) for (var c = 0; c < cols; c++) els.push(lbl(S.cx(c), Y - 112 * k, ['个位', '十位', '百位', '千位'][c], [BLUE, RED, GREEN, GREY][c], o.at, { size: Math.round(36 * k), font: 'kai' }))
    ;['a', 'b', 'r'].forEach(function (row, i) {
      rows[i].split('').forEach(function (d, j) {
        var c = rows[i].length - 1 - j, id = p + row + c, g = (o.g || {})[row + c]
        if (d === '?') {
          els.push({ t: 'slot', id: id, x: S.cx(c), y: ys[row], size: Math.round(96 * k), at: o.at, glow: g })
          var v = (o.v || {})[row + c]
          if (v) els.push(fill(id, v[0], '<span style="font-size:165%">' + v[1] + '</span>'))
        } else els.push({ t: 'txt', id: id, x: S.cx(c), y: ys[row], s: d, size: FS, font: 'num', color: INK, at: o.at, glow: g, overlapOk: true })
      })
    })
    var L = Math.max(rows[0].length, rows[1].length)
    els.push({ t: 'txt', x: X - L * CW - (L === cols ? 0 : 0), y: ys.b, s: op === '+' ? '+' : '−', size: FS, font: 'num', color: INK, at: o.at, overlapOk: true })
    els.push({ t: 'seg', x1: X - Math.max(L, cols - 1) * CW - 55 * k, y1: Y + RH + 70 * k, x2: X + 65 * k, y2: Y + RH + 70 * k, color: INK, sw: Math.max(4, Math.round(7 * k)), at: o.at })
    return S
  }
  /* 进位小 1：写在第 c 列第二行的右下角（两列中间的空隙里） */
  function carry(S, c, at, o) { o = o || {}; return w(S.cx(c) + 60 * S.k, S.ys.b + 40 * S.k, '1', RED, at, { size: Math.round(50 * S.k), glow: o.glow, out: o.out }) }
  function bdot(S, c, at) { return svgc(S.cx(c), S.ys.a - 66 * S.k, 34, 34, '<circle cx="17" cy="17" r="12" fill="' + RED + '"/>', at, { glow: [at[0], at[1], 0.2], anim: 'pop' }) }
  function band(S, c, color, at, out, n) {
    n = n || 1
    return { t: 'band', x: S.cx(c + (n - 1) / 2), y: (S.ys.a + S.ys.r) / 2, w: (120 * n - 8) * S.k, h: S.ys.r - S.ys.a + 130 * S.k, color: color, at: at, out: out }
  }

  var S = []

  /* ---------- 开场 ---------- */
  var s0 = SS(1050, 540, ['?6', '2?', '64'], '+', { k: 0.62, at: [1, '竖式'] })
  S.push({
    tag: null,
    beats: [
      B('小朋友，你好！', '小朋友，你好！', { pitch: '+5Hz' }),
      B('今天，我们来玩竖式数字谜！', '今天，我们来玩，竖式数字谜！')
    ],
    els: [
      { t: 'txt', x: 960, y: 230, s: '奥数 · 数与计算', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 370, s: '竖式数字谜', size: 120, at: [0, 0.2] }
    ].concat(s0.els)
  })

  /* ---------- 先想一想 ---------- */
  var s1 = SS(560, 320, ['?6', '2?', '64'], '+', { at: 0, hdr: true, g: { a1: [1, '方框'], b0: [1, '方框', 0.3], a0: [2, '六加'], r0: [2, '是四'] } })
  S.push({
    tag: '先想一想',
    beats: [
      B('这个竖式里，有两个数字不见了，', '这个竖式里，有两个数字不见了，'),
      B('藏到方框里去了。还能找回来吗？', '藏到方框里去了。还能找回来吗？'),
      B('看个位：6 加几，个位怎么是 4？', '看个位：六加几，个位怎么是四？', { rate: '-6%' }),
      B('奇怪，越加越小了！', '奇怪，越加越小了！', { pitch: '+8Hz', pause: 0.6 })
    ],
    els: [band(s1, 0, ONES, [2, '看个位'])].concat(s1.els).concat([
      w(1330, 380, '6 + □ → 4 ？', INK, [2, '六加'], { size: 92 }),
      lbl(1330, 540, '越加越小了？', ORANGE, [3, '越加'], { size: 84 })
    ])
  })

  /* ---------- 知识地图 ---------- */
  var MX = [560, 1360], MC = [BLUE, RED], SIT = ['个位有方框', '得数多一位，最高位藏起来'], MOV = ['① 从个位突破', '② 从最高位突破']
  function mapEls(at, lit) {
    var e = [node(960, 240, 420, '竖式数字谜', INK, at, { size: 52 })], sits = [], movs = []
    var kw = [[0, '个位'], [1, '最高位']], kw2 = [[0, '突破'], [1, '突破']]
    for (var i = 0; i < 2; i++) {
      var a = lit ? at : kw[i], b = lit ? at : kw2[i]
      e.push(ln(960, 285, MX[i], 385, a))
      var sn = node(MX[i], 430, 640, SIT[i], MC[i], a, { size: 46 }); sits.push(sn); e.push(sn)
      e.push(va(MX[i], 480, 575, b))
      var mn = node(MX[i], 628, 480, MOV[i], MC[i], b, { size: 52 }); movs.push(mn); e.push(mn)
    }
    e.sits = sits; e.movs = movs
    return e
  }
  S.push({
    tag: '今天学什么',
    beats: [
      B('个位有方框：从个位突破；', '个位有方框，就从个位突破；'),
      B('最高位藏起来了：从最高位突破。', '最高位藏起来了，就从最高位突破。'),
      B('今天就学这两招！', '今天，就学这两招！', { pause: 0.4 })
    ],
    els: mapEls(0, false)
  })

  /* ---------- 第一招：加法 ---------- */
  var FX = 1370
  var s3 = SS(520, 320, ['?6', '2?', '64'], '+', { at: 0, hdr: true, g: { r0: [1, '四比六'] }, v: { b0: [[3, '填八'], '8'], a1: [[4, '是三'], '3'] } })
  S.push({
    tag: '第一招 | 从个位突破',
    beats: [
      B('第一招：从个位突破。个位最好算！', '第一招：从个位突破。个位，最好算！'),
      B('6 加几，个位是 4？4 比 6 还小！', '六加几，个位是四？四比六还小！'),
      B('越加越小，一定进了位：6 + 8 = 14。', '越加越小，一定进了位：六加八，等于十四。', { pitch: '+5Hz' }),
      B('方框填 8，十位标上小 1。', '方框填八，十位，标上小一。'),
      B('十位：几 + 2 + 1，等于 6？是 3！', '十位：几加二，再加小一，等于六？是三！'),
      B('验一验：36 + 28 = 64，对！', '验一验：三十六加二十八，等于六十四，对！', { pause: 0.8 })
    ],
    els: [band(s3, 0, ONES, [0, '个位，'], [4, 0]), band(s3, 1, TENS, [4, 0.1], [5, 0])].concat(s3.els).concat([
      carry(s3, 1, [3, '标上'], { glow: [3, '标上', 0.2] }),
      node(FX, 235, 520, '个位：越加越小了吗？', INK, [1, '四比六']),
      ln(FX - 80, 275, FX - 190, 335, [2, 0]), ln(FX + 80, 275, FX + 190, 335, [2, 0]),
      node(FX - 215, 375, 330, '没有：没进位', GREY, [2, 0], { size: 38 }),
      node(FX + 205, 375, 360, '变小了：进了位', RED, [2, '一定'], { size: 38, glow: [2, '一定', 0.2] }),
      w(FX, 490, '6 + 8 = 14', BLUE, [2, '六加八'], { size: 70 }),
      va(FX, 545, 600, [4, 0]),
      node(FX, 645, 500, '带上小 1，再算十位', RED, [4, 0.1]),
      w(FX, 750, '3 + 2 + 1 = 6', RED, [4, '是三'], { size: 66 }),
      stamp(520, 790, '36 + 28 = 64', [5, '三十六'], { size: 52 })
    ])
  })

  /* ---------- 小心 ---------- */
  var s4a = SS(480, 330, ['?6', '28', '64'], '+', { at: 0, hdr: true, p: 'L', v: { a1: [[1, '错填'], '4'] } })
  var s4b = SS(1360, 330, ['36', '2?', '59'], '+', { at: [2, 0.1], hdr: true, p: 'R', g: { r0: [3, '九比六'], a0: [3, '九比六'] }, v: { b0: [[3, '填三'], '3'] } })
  S.push({
    tag: '第一招 | 小心',
    beats: [
      B('小心！标好的小 1，别忘了加。', '小心！标好的小一，别忘了加。'),
      B('忘了它，就错填成 4：46 + 28 可是 74！', '忘了它，就会错填成四：四十六加二十八，可是七十四！', { pitch: '+5Hz', pause: 0.4 }),
      B('也不是每次都进位。6 加几，是 9？', '也不是每次都进位。你看，六加几，是九？'),
      B('9 比 6 大，没变小，没进位，填 3。', '九比六大，没有变小，就没有进位，直接填三。', { pause: 0.6 })
    ],
    els: s4a.els.concat([carry(s4a, 1, 0, { glow: [0, '小一'] }), cross(s4a.cx(1) - 90, 270, [1, '四十六']), w(440, 780, '46 + 28 = 74', RED, [1, '四十六'], { size: 62 }), ln(900, 210, 900, 850, [2, 0])]).concat(s4b.els).concat([
      w(1700, 420, '6 + 3 = 9', BLUE, [3, '填三'], { size: 58 }), lbl(1330, 780, '没变小 → 没进位', GREEN, [3, '就没有'], { size: 60 })
    ])
  })

  /* 「你来试」：左边竖式，右边一步一步写；qs = 倒计时跟着跳的那个框 */
  function tryScene(tag, rows, op, vals, beats, extra, first) {
    var s = SS(rows[2].length > 2 || rows[0].length > 2 ? 600 : 540, 320, rows, op, { at: 0, hdr: true, v: vals })
    return { tag: tag, beats: beats, els: (extra.bands ? extra.bands(s) : []).concat(s.els).concat([
      lbl(1370, 235, '从上到下，依次填几？', RED, 0, { size: 56, font: 'kl' }),
      think(first, [0, '依次', 0.7])
    ]).concat(extra.els(s)) }
  }
  function askSay(p) { return B('你来试：方框里，依次填几？', '你来试：方框里，从上到下，依次填几？', { rate: '-6%', pause: 5 }) }

  S.push(tryScene('第一招 | 你来试', ['4?', '?7', '82'], '+', { a0: [[2, '填五'], '5'], b1: [[3, '填三'], '3'] }, [
    askSay(),
    B('个位：几 + 7 得 2，越加越小，进了位；', '个位：几加七，个位是二，越加越小，进了位；'),
    B('5 + 7 = 12，填 5，标上小 1。', '五加七，十二，填五，标上小一。'),
    B('十位：4 + 3 + 1 = 8，填 3。', '十位：四加三加一，等于八，填三。'),
    B('45 + 37 = 82，答案是 5、3！', '答案是，五，三！', { pause: 1 })
  ], {
    bands: function (s) { return [band(s, 0, ONES, [1, 0.1], [3, 0]), band(s, 1, TENS, [3, 0.1], [4, 0])] },
    els: function (s) { return [
      lbl(1370, 350, '个位越加越小：进了位', BLUE, [1, '越加越小'], { size: 52 }),
      w(1370, 450, '5 + 7 = 12', BLUE, [2, '五加七'], { size: 66 }), carry(s, 1, [2, '标上']),
      w(1370, 560, '4 + 3 + 1 = 8', RED, [3, '四加三'], { size: 66 }),
      stamp(1370, 710, '答：5、3', [4, '答案'], { size: 68 })
    ] }
  }, 'a0'))

  /* ---------- 第一招：减法 ---------- */
  var s6 = SS(520, 330, ['?3', '2?', '37'], '−', { at: 0, hdr: true, g: { r0: [1, '七比三'], a0: [1, '七比三'] }, v: { b0: [[2, '填六'], '6'], a1: [[4, '是六'], '6'] } })
  S.push({
    tag: '第一招 | 减法看借位',
    beats: [
      B('减法呢？也先看个位：3 减几，是 7？', '减法呢？也先看个位：三减几，是七？'),
      B('7 比 3 还大！越减越大，一定借了位。', '七比三还大！越减越大，一定借了位。', { pitch: '+5Hz' }),
      B('13 − 6 = 7，方框填 6。', '借一个十，十三减六，等于七，方框填六。'),
      B('十位头上，点个借位点。', '十位头上，点个借位点。'),
      B('十位：几 − 1 − 2，等于 3？是 6！', '十位：几，先减借走的一，再减二，等于三？是六！'),
      B('63 − 26 = 37，对！', '六十三减二十六，等于三十七，对！', { pause: 0.8 })
    ],
    els: [band(s6, 0, ONES, [0, '看个位'], [3, 0]), band(s6, 1, TENS, [3, 0.1], [5, 0])].concat(s6.els).concat([
      node(FX, 235, 520, '个位：越减越大了吗？', INK, [1, 0.1]),
      ln(FX - 80, 275, FX - 190, 335, [1, '越减']), ln(FX + 80, 275, FX + 190, 335, [1, '越减']),
      node(FX - 215, 375, 330, '没有：没借位', GREY, [1, '越减'], { size: 38 }),
      node(FX + 205, 375, 360, '变大了：借了位', RED, [1, '一定'], { size: 38, glow: [1, '一定', 0.2] }),
      w(FX, 490, '13 − 6 = 7', BLUE, [2, '十三'], { size: 70 }),
      bdot(s6, 1, [3, '借位点']),
      va(FX, 545, 600, [4, 0]),
      node(FX, 645, 540, '先减借走的 1，再算十位', RED, [4, 0.1]),
      w(FX, 750, '6 − 1 − 2 = 3', RED, [4, '是六'], { size: 66 }),
      stamp(520, 800, '63 − 26 = 37', [5, '六十三'], { size: 52 })
    ])
  })

  var s7 = SS(520, 330, ['9?', '?6', '58'], '−', { at: 0, hdr: true, g: { a0: [0, '藏起来'] }, v: { a0: [[2, '只写四'], '4'], b1: [[3, '填三'], '3'] } })
  S.push({
    tag: '第一招 | 小心借来的十',
    beats: [
      B('上面的个位藏起来了：几减 6，是 8？', '要是上面的个位藏起来了呢？几减六，是八？'),
      B('借来一个 10，才够减：14 − 6 = 8。', '借来一个十，才够减：十四减六，等于八。'),
      B('小心！10 是借来的，方框里只写 4！', '小心！十是借来的，方框里，只写四！', { pitch: '+6Hz' }),
      B('十位：9 − 1 − 3 = 5，填 3。', '十位：九被借走一，再减三，等于五，填三。'),
      B('94 − 36 = 58，对！', '九十四减三十六，等于五十八，对！', { pause: 0.8 })
    ],
    els: [band(s7, 0, ONES, [0, '几减'], [3, 0]), band(s7, 1, TENS, [3, 0.1], [4, 0])].concat(s7.els).concat([
      w(1330, 290, '□ − 6 = 8 ？', INK, [0, '几减'], { size: 76 }),
      w(1330, 410, '14 − 6 = 8', BLUE, [1, '十四'], { size: 76 }), bdot(s7, 1, [1, '借来']),
      lbl(1330, 530, '10 是借来的，只写 4', RED, [2, '十是借来'], { size: 58 }),
      w(1330, 650, '9 − 1 − 3 = 5', RED, [3, '九被'], { size: 70 }),
      stamp(1330, 780, '94 − 36 = 58', [4, '九十四'], { size: 56 })
    ])
  })

  S.push(tryScene('第一招 | 你来试', ['?2', '1?', '36'], '−', { b0: [[2, '填六'], '6'], a1: [[3, '填五'], '5'] }, [
    askSay(),
    B('个位：2 减几是 6？越减越大，借了位；', '个位：二减几是六？越减越大，借了位；'),
    B('12 − 6 = 6，填 6，点上借位点。', '十二减六，等于六，填六，点借位点。'),
    B('十位：5 − 1 − 1 = 3，填 5。', '十位：五减一减一，等于三，填五。'),
    B('52 − 16 = 36，答案是 5、6！', '答案是，五，六！', { pause: 1 })
  ], {
    bands: function (s) { return [band(s, 0, ONES, [1, 0.1], [3, 0]), band(s, 1, TENS, [3, 0.1], [4, 0])] },
    els: function (s) { return [
      lbl(1370, 350, '个位越减越大：借了位', BLUE, [1, '越减越大'], { size: 52 }),
      w(1370, 450, '12 − 6 = 6', BLUE, [2, '十二'], { size: 66 }), bdot(s, 1, [2, '点借']),
      w(1370, 560, '5 − 1 − 1 = 3', RED, [3, '五减'], { size: 66 }),
      stamp(1370, 710, '答：5、6', [4, '答案'], { size: 68 })
    ] }
  }, 'b0'))

  /* ---------- 第二招 ---------- */
  var s9 = SS(560, 330, ['?9', '7?', '?35'], '+', { at: 0, hdr: true, g: { r2: [0, '百位'] }, v: { r2: [[4, '一定是一'], '1'] } })
  var s9b = SS(1390, 300, ['99', '99', '198'], '+', { k: 0.72, at: [2, '九十九'], p: 'M', g: { r2: [4, '一定是一'] } })
  S.push({
    tag: '第二招 | 从最高位突破',
    beats: [
      B('得数多了一位，百位还藏起来了！', '得数，多了一位，百位还藏起来了！', { pitch: '+5Hz' }),
      B('百位上面什么都没有，怎么填？', '百位上面，什么都没有，怎么填？'),
      B('第二招：从最高位突破。最大的 99 + 99，', '第二招：从最高位突破。最大的，九十九加九十九，'),
      B('也只有 198！', '也只有一百九十八！'),
      B('所以，百位一定是 **1**！', '所以，两位数加两位数，得三位数，百位一定是一！', { pause: 0.8 })
    ],
    els: [band(s9, 2, HUND, [0, '百位'])].concat(s9.els).concat(s9b.els).concat([
      lbl(1340, 660, '最多 198，不到 200', BLUE, [3, '一百'], { size: 56 }),
      lbl(1340, 770, '百位一定是 1', RED, [4, '一定是一'], { size: 76 })
    ])
  })

  var s10 = SS(560, 330, ['?9', '7?', '135'], '+', { at: 0, hdr: true, g: { r2: [0, '百位'] }, v: { b0: [[1, '填六'], '6'], a1: [[3, '填五'], '5'] } })
  S.push({
    tag: '第二招 | 补全别的方框',
    beats: [
      B('百位的 1，是十位满十，进上来的。', '百位的一，是十位满十，进上来的。'),
      B('再从个位补：9 + 6 = 15，填 6，标小 1。', '再从个位补：九加六，等于十五，填六，标上小一。'),
      B('十位和百位连着看，是 13：', '十位和百位，连着看，是十三：'),
      B('几 + 7 + 1 = 13？填 5！', '几加七，再加一，等于十三？填五！'),
      B('59 + 76 = 135，对！', '五十九加七十六，等于一百三十五，对！', { pause: 0.8 })
    ],
    els: [band(s10, 0, ONES, [1, 0.1], [2, 0]), band(s10, 1, TENS, [2, 0.1], [4, 0], 2)].concat(s10.els).concat([
      carry(s10, 2, [0, '进上来'], { glow: [0, '进上来', 0.2] }), carry(s10, 1, [1, '标上']),
      lbl(1340, 280, '十位满十，才有百位的 1', GREEN, [0, '十位'], { size: 56 }),
      w(1340, 400, '9 + 6 = 15', BLUE, [1, '九加六'], { size: 72 }),
      lbl(1340, 520, '十位和百位连着看：13', RED, [2, '连着'], { size: 56 }),
      w(1340, 630, '5 + 7 + 1 = 13', RED, [3, '填五'], { size: 72 }),
      stamp(1340, 770, '59 + 76 = 135', [4, '五十九'], { size: 56 })
    ])
  })

  S.push(tryScene('第二招 | 你来试', ['6?', '?8', '153'], '+', { a0: [[1, '填五'], '5'], b1: [[3, '填八'], '8'] }, [
    askSay(),
    B('个位：5 + 8 = 13，填 5，标小 1。', '个位：五加八，等于十三，填五，标上小一。'),
    B('十位连着百位看，是 15：', '十位，连着百位看，是十五：'),
    B('6 + 8 + 1 = 15，填 8。', '六加八加一，等于十五，填八。'),
    B('65 + 88 = 153，答案是 5、8！', '答案是，五，八！', { pause: 1 })
  ], {
    bands: function (s) { return [band(s, 0, ONES, [1, 0.1], [2, 0]), band(s, 1, TENS, [2, 0.1], [4, 0], 2)] },
    els: function (s) { return [
      w(1370, 350, '5 + 8 = 13', BLUE, [1, '五加八'], { size: 66 }), carry(s, 1, [1, '标上']),
      lbl(1370, 450, '十位连着百位看：15', RED, [2, '连着'], { size: 52 }),
      w(1370, 560, '6 + 8 + 1 = 15', RED, [3, '六加八'], { size: 66 }),
      stamp(1370, 710, '答：5、8', [4, '答案'], { size: 68 })
    ] }
  }, 'a0'))

  /* ---------- 第二招：减法 ---------- */
  var s12 = SS(600, 330, ['?2?', '?7', '34'], '−', { at: 0, hdr: true, g: { a2: [0, '百位'] }, v: { a2: [[1, '也是一'], '1'], a0: [[2, '填一'], '1'], b1: [[4, '填八'], '8'] } })
  S.push({
    tag: '第二招 | 减法也看最高位',
    beats: [
      B('三位数减两位数，百位不见了！', '三位数减两位数，百位不见了！'),
      B('倒过来：34 + 两位数，百位也是 1！', '倒过来想：三十四加两位数，得三位数，百位，也是一！'),
      B('个位：11 − 7 = 4，填 1，借走 1。', '个位：十一减七，等于四，填一；十位被借走一。'),
      B('十位只剩 1，不够减，向百位借：', '十位只剩一，又不够减，向百位借：'),
      B('11 − 8 = 3，填 8。', '十一减八，等于三，填八。'),
      B('121 − 87 = 34，对！', '一百二十一减八十七，等于三十四，对！', { pause: 0.8 })
    ],
    els: [band(s12, 2, HUND, [0, '百位'], [2, 0]), band(s12, 0, ONES, [2, 0.1], [3, 0]), band(s12, 1, TENS, [3, 0.1], [5, 0], 2)].concat(s12.els).concat([
      w(1370, 270, '34 + □□ = □2□', INK, [1, '三十四'], { size: 64 }),
      lbl(1370, 370, '百位一定是 1', GREEN, [1, '也是一'], { size: 60 }),
      w(1370, 475, '11 − 7 = 4', BLUE, [2, '十一'], { size: 68 }), bdot(s12, 1, [2, '借走']),
      lbl(1370, 575, '2 − 1 剩 1，向百位借', RED, [3, '只剩'], { size: 54 }), bdot(s12, 2, [3, '向百位']),
      w(1370, 680, '11 − 8 = 3', RED, [4, '十一'], { size: 68 }),
      stamp(1370, 800, '121 − 87 = 34', [5, '一百'], { size: 54 })
    ])
  })

  /* ---------- 挑战 ---------- */
  var s14 = SS(690, 320, ['?4?', '2?7', '1070'], '+', { at: 0, hdr: true, v: { a0: [[2, '填三'], '3'], b1: [[3, '填二'], '2'], a2: [[4, '填八'], '8'] } })
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('挑战：三位数加三位数！', '挑战：三位数，加三位数！', { pitch: '+5Hz' }),
      B('方框里依次填几？用哪一招？', '方框里，依次填几？用哪一招？', { rate: '-6%', pause: 5 }),
      B('从个位突破：3 + 7 = 10，填 3，标小 1。', '从个位突破：三加七，等于十，填三，标上小一。'),
      B('十位：4 + 2 + 1 = 7，填 2，没进位。', '十位：四加二加一，等于七，填二，没有进位。'),
      B('百位连着千位看，是 10：8 + 2，填 8。', '百位连着千位看，是十：八加二，填八。'),
      B('对啦！843 + 227，两招都用上了！', '对啦！八百四十三，加二百二十七，两招都用上了！', { pause: 1 })
    ],
    els: [band(s14, 0, ONES, [2, 0.1], [3, 0]), band(s14, 1, TENS, [3, 0.1], [4, 0]), band(s14, 2, HUND, [4, 0.1], [5, 0], 2)].concat(s14.els).concat([
      lbl(1420, 235, '从上到下、从左到右，依次填几？', RED, [1, 0], { size: 50 }),
      think('a0', [1, '哪一招', 0.5]),
      w(1420, 350, '3 + 7 = 10', BLUE, [2, '三加七'], { size: 66 }), carry(s14, 1, [2, '标上']),
      w(1420, 460, '4 + 2 + 1 = 7', RED, [3, '四加二'], { size: 66 }),
      w(1420, 570, '8 + 2 = 10', GREEN, [4, '八加二'], { size: 66 }), carry(s14, 3, [4, '填八'], { glow: [4, '填八', 0.2] }),
      stamp(1420, 720, '答：8、3、2', [5, '八百'], { size: 68 })
    ])
  })

  /* ---------- 口诀（讲解页原文） ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      B('记住这句口诀：', '记住这句口诀：'),
      B('数字谜，从个位，', '数字谜，从个位，', { rate: '-15%' }),
      B('越加越小有进位，越减越大有借位；', '越加越小有进位，越减越大有借位；', { rate: '-15%' }),
      B('两位加两位得三位，百位一定是个 1。', '两位加两位，得三位，百位一定是个一。', { rate: '-15%' })
    ],
    els: [
      { t: 'paper', x: 960, y: 490, w: 1500, h: 540, at: 0 },
      { t: 'chant', x: 960, y: 340, s: '数字谜，从个位，', color: BLUE, size: 62, at: 1 },
      { t: 'chant', x: 960, y: 485, s: '越加越小有进位，越减越大有借位；', color: BLUE, size: 62, at: 2 },
      { t: 'chant', x: 960, y: 630, s: N0('两位加两位得三位，百位一定是个 1。'), color: RED, size: 62, at: 3 }
    ]
  })

  /* ---------- 结尾（lesson.think，只问不答） ---------- */
  function gone(e) { e.out = [1, 0]; return e }
  S.push({
    tag: '今天学会了',
    beats: [
      B('从个位突破、从最高位突破，都学会了！', '从个位突破，从最高位突破，两招都学会了！', { pitch: '+5Hz' }),
      B('想一想：三位数减两位数，等于 1。', '想一想：一个三位数，减一个两位数，等于一。', { rate: '-6%' }),
      B('这两个数，各是几？', '这两个数，各是几？', { rate: '-6%', pause: 1.5 }),
      B('快去练习纸上试试吧！', '快去练习纸上，试试吧！')
    ],
    els: mapEls(0, true).map(gone).concat(MX.map(function (x) { return gone(check(x + 270, 628, 0, false)) })).concat([
      w(960, 380, '□ □ □ − □ □ = 1', INK, [1, 0.3], { size: 130 }),
      lbl(960, 570, '这两个数各是几？', RED, [2, 0.1], { size: 68 }),
      { t: 'tape', x: 960, y: 740, s: '快去练习纸上试试吧！', size: 56, at: [3, '练习纸'] }
    ])
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    e.movs[n - 1].glow = [0, '学会']
    for (var k = 0; k < 2; k++) {
      if (k >= n) { e.movs[k].dim = 0; e.sits[k].dim = 0 }
      else e.push(check(MX[k] + 270, 628, k === n - 1 ? [0, '学会'] : 0, k === n - 1 ? undefined : false))
    }
    var say = ['第一招学会了！要是最高位藏起来呢？', '两招都学会了！来个挑战！'][n - 1]
    return { tag: '竖式数字谜 | 学到哪了', beats: [B(say, say, { pitch: '+5Hz', pause: 0.3 })], els: e }
  }
  function at(tag) { return S.findIndex(function (s) { return s.tag && s.tag.indexOf(tag) === 0 }) }
  S.splice(at('挑战'), 0, mapScene(2))
  S.splice(at('第二招'), 0, mapScene(1))

  var c1 = SS(760, 540, ['?6', '2?', '64'], '+', { k: 0.8, at: 0, p: 'A' }), c2 = SS(1420, 540, ['?2?', '?7', '34'], '−', { k: 0.8, at: 0, p: 'B' })
  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 数与计算 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 275, s: '竖式数字谜', size: 130, at: 0 },
      { t: 'txt', x: 960, y: 415, s: '把藏起来的数字找回来！', size: 58, color: RED, font: 'kl', at: 0 },
      { t: 'txt', x: 960, y: 930, s: '从个位突破 · 从最高位突破', size: 56, color: GREEN, font: 'kl', at: 0 }
    ].concat(c1.els).concat(c2.els)
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
