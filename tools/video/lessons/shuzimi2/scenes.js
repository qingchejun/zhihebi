/* 一上 数字谜问题（提高篇）· 讲解视频分镜（重做，2026-12-23，method 两招，配新版讲解页）
 * 第一招 个位打头阵：越加越小有进位（29 + 43 = 72）、越减越大有借位（75 − 28 = 47）；
 * 第二招 划掉一样的：整个数都藏进符号里，没有个位可看（14 和 9；多出两个的 17 和 9）。
 * 你来试 □7 + 1□ = 45 → 2、8；□2 − 3□ = 45 → 8、7；△△○ = 13、△○ = 8 → ○ 3；挑战 9□ − □7 = 35 → 2、5。
 * 帮手：SS() 竖式（? 画成待填框，v 揭晓）、carry() 进位小 1、bdot() 借位点、band() 数位竖条；sym()/rowEq() 符号算式。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420', PURPLE = '#8a5cc4', PAPER = '#fffaf0'
  /* 配音读音：字后面加记号定读音（say、关键词里都不带记号）；没有记号的「数」一律读 shù */
  var MARK = { '数^': '蜀', '只~': '支', '长^': '常', '差^': '岔', '少^': '勺', '种^': '众', '间^': '建', '重^': '虫', '几^': '挤', '倒^': '到', '划^': '画', '长~': '涨', '差~': '插', '粘^': '沾' }
  function rd(s) {
    s = s.replace(/[\u4e00-\u9fa5][\^~]/g, function (m) { if (!MARK[m]) throw new Error('没登记的读音记号 ' + m + ' ' + s); return MARK[m] })
    return s.replace(/数/g, '树').replace(/圈/g, '悛')
  }
  function B(sub, say, o) {
    if (typeof say !== 'string') { o = say; say = sub }
    var clean = say.replace(/[\^~]/g, ''), b = { sub: sub.replace(/[\^~]/g, ''), say: clean }
    if (o) Object.keys(o).forEach(function (k) { b[k] = o[k] })
    if (rd(say) !== clean) b.tts = rd(say)
    return b
  }
  function add(at, dt) {
    if (!Array.isArray(at)) return [at, dt]
    if (typeof at[1] === 'string') return [at[0], at[1], (at[2] || 0) + dt]
    return [at[0], (at[1] || 0) + dt]
  }
  function dig(s) { return /</.test(s) ? s : s.replace(/\d+/g, function (n) { return '<span style="font-family:Num;font-weight:600">' + n + '</span>' }) }
  function lbl(x, y, s, color, at, o) {
    o = o || {}
    if (!o.font) s = dig(s)
    return { t: 'txt', id: o.id, x: x, y: y, s: s, size: o.size || 52, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, glow2: o.glow2, dim: o.dim, overlapOk: o.overlapOk, move: o.move, sfx: o.sfx }
  }
  function num(x, y, s, color, at, size, o) { o = o || {}; o.font = 'num'; o.size = size || 58; return lbl(x, y, s, color, at, o) }
  function svg(cx, cy, w, h, html, at, o) {
    o = o || {}
    return { t: 'svg', id: o.id, x: cx, y: cy, w: w, h: h, html: html, at: at, out: o.out, outDur: o.outDur, draw: o.draw, dur: o.dur, glow: o.glow, glow2: o.glow2, anim: o.anim, dim: o.dim, overlapOk: true, move: o.move }
  }
  function node(cx, cy, w, text, color, at, o) {
    o = o || {}
    var fs = o.size || 46, h = fs + 34
    return svg(cx, cy, w, h, '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="14" fill="' + PAPER + '" stroke="' + color + '" stroke-width="4"/>' +
      '<text x="' + w / 2 + '" y="' + (h / 2 + fs * 0.36) + '" font-family="KL" font-size="' + fs + '" text-anchor="middle" fill="' + INK + '">' + text.replace(/\d+/g, '<tspan font-family="Num" font-weight="600">$&</tspan>') + '</text>', at, { out: o.out, glow: o.glow, anim: 'pop', dim: o.dim })
  }
  function item(k, x, y, size, at, o) {
    o = o || {}
    return { t: 'item', k: k, x: x, y: y, size: size, at: at, out: o.out, outDur: o.outDur, move: o.move, glow: o.glow, glow2: o.glow2, dim: o.dim, anim: o.anim, overlapOk: true }
  }
  function cross(x, y, at, o) {
    o = o || {}
    var s = o.size || 60
    return svg(x, y, s, s, '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M' + s * 0.14 + ' ' + s * 0.14 + 'L' + s * 0.86 + ' ' + s * 0.86 + 'M' + s * 0.86 + ' ' + s * 0.14 + 'L' + s * 0.14 + ' ' + s * 0.86 + '" fill="none" stroke="' + RED + '" stroke-width="' + s * 0.13 + '" stroke-linecap="round"/>', at, { draw: true, dur: 0.35, out: o.out })
  }
  function check(x, y, at, o) { return { t: 'check', x: x, y: y, at: at, out: o && o.out, sfx: o && o.sfx, overlapOk: true } }
  function stamp(x, y, s, at, o) { return { t: 'stamp', x: x, y: y, s: dig(s), color: RED, size: (o && o.size) || 58, rot: -4, at: at, out: o && o.out } }
  function slot(id, x, y, at, o) { return { t: 'slot', id: id, x: x, y: y, size: (o && o.size) || 130, at: at, out: o && o.out } }
  function fill(id, at, val) { return { t: 'fill', id: id, at: at, val: val } }
  function small(s) { return '<span style="font-size:31%;line-height:1.35;text-align:center;font-family:KL;font-weight:400">' + s.replace(/\d+/g, '<span style="font-family:Num;font-weight:700">$&</span>') + '</span>' }
  function think(at, id) { return { t: 'think', x: 960, y: 790, at: at, from: 5, pulse: id } }
  function line(x1, y1, x2, y2, at, o) { o = o || {}; return { t: 'seg', x1: x1, y1: y1, x2: x2, y2: y2, color: o.color || GREY, sw: o.sw || 5, at: at, out: o.out, dashed: o.dashed } }
  function tn(x, y, s, size, color, o) { return '<text x="' + x + '" y="' + y + '" font-family="' + ((o && o.kl) ? 'KL' : 'Num') + '" font-weight="' + ((o && o.kl) ? 400 : 700) + '" font-size="' + size + '" text-anchor="' + ((o && o.a) || 'middle') + '" fill="' + (color || INK) + '">' + s + '</text>' }
  var UP = { pitch: '+5Hz' }, ASK = { rate: '-6%' }, HIT = { pitch: '+5Hz', pause: 1 }, Q5 = { rate: '-6%', pause: 5 }
  var S = []

  /* 知识地图：M = { x, w, top, sit, mov, say }；学会的打勾、没学的变淡 */
  function mapEls(M, at, lit, n) {
    var MC = [BLUE, RED, GREEN], e = [node(960, 230, 460, M.top, INK, at, { size: 50 })], kw = ['第一招', '第二招', '第三招']
    M.x.forEach(function (x, i) {
      var a = lit ? at : [i, i ? 0 : 0.2], b = lit ? at : [i, kw[i]], d = n !== undefined && i >= n ? [0, 0.3] : undefined
      e.push(line(960, 273, x, 377, a), node(x, 420, M.w, M.sit[i], MC[i], a, { size: 44 }), { t: 'varrow', x: x, y1: 466, y2: 556, color: GREY, at: b }, node(x, 605, M.w, M.mov[i], MC[i], b, { dim: d, size: 44 }))
      if (n !== undefined && i < n) e.push(check(x + 200, 700, [0, 0.3 + i * 0.25]))
    })
    return e
  }
  function mapScene(M, n, sub, say) { return { tag: '课 | 学到哪了', beats: [B(sub, say || sub, { pitch: '+5Hz', pause: 0.4 })], els: mapEls(M, 0, true, n) } }
  function chantScene(lines) {
    var C = [BLUE, RED, GREEN], gap = 150, y0 = 490 - (lines.length - 1) * gap / 2
    return { tag: '记住口诀', beats: lines.map(function (l, i) { return B(l[0], l[1], { rate: '-15%', pause: i === lines.length - 1 ? 0.6 : 0 }) }),
      els: [{ t: 'paper', x: 960, y: 490, w: 1560, h: 560, at: 0 }].concat(lines.map(function (l, i) { return { t: 'chant', x: 960, y: y0 + i * gap, s: l[0], color: C[i], size: 68, at: [i, i ? 0 : 0.2] } })) }
  }
  function title(theme, big, size) { return [{ t: 'txt', x: 960, y: 210, s: '奥数 · ' + theme, size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' }, { t: 'tape', x: 960, y: 340, s: big, size: size || 92, at: [0, 0.2] }] }
  function loop(x, y, w, h, color, at, o) { return { t: 'loop', x: x, y: y, w: w, h: h, color: color, at: at, out: o && o.out } }
  function row(k, n, x0, gap, y, size, at, dt, o) { var a = []; for (var i = 0; i < n; i++) a.push(item(k, x0 + i * gap, y, size, add(at, i * (dt === undefined ? 0.08 : dt)), typeof o === 'function' ? o(i) : o)); return a }
  function varrow(x, y1, y2, color, at, o) { return { t: 'varrow', x: x, y1: y1, y2: y2, color: color, at: at, out: o && o.out } }
  var NAME = '数字谜（提高）'
  /* 手写体里的数字换 Num 字体 */
  function num2(x, y, s, color, at, o) { o = o || {}; return num(x, y, s, color, at, o.size || 60, o) }
  var ONES = 'rgba(63,127,196,0.16)', TENS = 'rgba(217,68,58,0.13)'
  var UK = '<span style="display:inline-block;width:.74em;height:.74em;border:.08em dashed #d9443a;border-radius:.14em;vertical-align:-.08em;margin:0 .06em;box-sizing:border-box"></span>'
  function q(s) { return s.replace(/□/g, UK) }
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
  function carry(S, c, at, o) { o = o || {}; return num2(S.cx(c) + 60 * S.k, S.ys.b + 40 * S.k, '1', RED, at, { size: Math.round(50 * S.k), glow: o.glow, out: o.out }) }
  function bdot(S, c, at) { return svg(S.cx(c), S.ys.a - 66 * S.k, 34, 34, '<circle cx="17" cy="17" r="12" fill="' + RED + '"/>', at, { glow: [at[0], at[1], 0.2], anim: 'pop' }) }
  function band(S, c, color, at, out, n) {
    n = n || 1
    return { t: 'band', x: S.cx(c + (n - 1) / 2), y: (S.ys.a + S.ys.r) / 2, w: (120 * n - 8) * S.k, h: S.ys.r - S.ys.a + 130 * S.k, color: color, at: at, out: out }
  }


  /* 符号算式：ks = 'cctt'，c 圆 t 三角 s 方；v[i] = [锚点, 数] 揭晓；返回元素，xs 是每个符号的位置 */
  var KIND = { c: 'ci', t: 'tri', s: 'sq' }
  function rowEq(p, xs, y, ks, sum, at, v, o) {
    o = o || {}
    var e = [], last = xs[xs.length - 1]
    ks.split('').forEach(function (k, i) {
      e.push({ t: 'sym', id: p + i, k: KIND[k], x: xs[i], y: y, size: k === 't' ? 122 : 110, at: add(at, i * 0.12), glow: o.glow && o.glow[i], overlapOk: true })
      if (i) e.push(num((xs[i] + xs[i - 1]) / 2, y, '+', INK, add(at, i * 0.12), 76))
      if (v && v[i]) e.push(fill(p + i, v[i][0], v[i][1]))
    })
    return e.concat([num(last + 100, y, '=', INK, add(at, 0.4), 76), num(last + 205, y, String(sum), INK, add(at, 0.5), 96, { glow: o.sum })])
  }
  function strike(x1, x2, y, at, out) { return { t: 'seg', x1: x1, y1: y, x2: x2, y2: y, color: RED, sw: 10, at: at, out: out, overlapOk: true } }

  /* 0 开场 */
  S.push({ tag: null,
    beats: [B('小朋友，你好！', UP), B('今天，我们来玩更难的数字谜！', { pause: 0.4 })],
    els: title('数与计算 · 提高篇', '数字谜', 140).concat(SS(1020, 540, ['?9', '4?', '72'], '+', { k: 0.66, at: [1, 0] }).els) })

  /* 1 先想一想：滴了墨水的作业本 */
  function ink(x, y, at, out) { return svg(x, y, 170, 160, '<path d="M84 8C112 4 122 28 142 38C168 52 160 84 150 102C140 128 110 122 92 146C72 158 52 134 34 128C8 118 6 84 16 64C22 40 52 34 60 20C66 10 74 9 84 8Z" fill="#33405e"/><circle cx="152" cy="138" r="9" fill="#33405e"/><circle cx="14" cy="24" r="7" fill="#33405e"/>', at, { anim: 'pop', out: out }) }
  var s1 = SS(1010, 340, ['?9', '4?', '72'], '+', { at: [0, 0.2], g: { a0: [2, '九加'], r0: [2, '是二'] } })
  S.push({ tag: '先想一想',
    beats: [
      B('哎呀！作业本上，滴了两滴墨水！', { pitch: '+8Hz' }),
      B('两个数字不见了，还能找回来吗？', '两个数字不见了，还能找回来吗？', ASK),
      B('看个位：9 加几，个位怎么是 2？', '看个位：九加几，个位怎么是二？', ASK),
      B('奇怪，越加越小了！', { pitch: '+8Hz', pause: 0.6 })],
    els: [{ t: 'paper', x: 960, y: 480, w: 760, h: 580, at: 0 }, band(s1, 0, ONES, [2, 0.1])].concat(s1.els).concat([ink(890, 335, [0, '两滴'], [1, '两个']), ink(1012, 472, [0, '墨水'], [1, '两个']), lbl(1620, 420, '越加越小？', ORANGE, [3, 0.1], { size: 78 })]) })

  /* 2 地图 */
  var M = { x: [560, 1360], w: 620, top: '数字藏在哪里？', sit: ['有的数字还看得见', '整个数都藏起来了'], mov: ['① 个位打头阵', '② 划掉一样的'] }
  S.push({ tag: '今天学什么', beats: [B('有的数字还看得见：个位打头阵；', '有的数字还看得见：第一招，个位打头阵；'), B('整个数都藏起来了：划掉一样的。', '整个数都藏起来了：第二招，划^掉一样的。', { pause: 0.4 })], els: mapEls(M, 0, false) })

  /* 3 第一招：个位打头阵 */
  var FX = 1330
  var s3 = SS(620, 330, ['?9', '4?', '72'], '+', { at: 0, hdr: true, g: { a0: [2, '九加'], r0: [2, '是二'] } })
  S.push({ tag: '第一招 | 个位打头阵',
    beats: [
      B('第一招：个位打头阵！', UP),
      B('个位对个位，十位对十位，先看个位。', '个位对个位，十位对十位，先看个位。'),
      B('9 加几，个位是 2？2 比 9 还小！', '九加几，个位是二？二，比九还小！', ASK),
      B('越加越小，一定是满十了！', '越加越小，一定是满十了！', { pitch: '+5Hz', pause: 0.5 })],
    els: [band(s3, 0, ONES, [1, '先看'])].concat(s3.els).concat([
      node(FX, 300, 620, '个位：越加越小了吗？', INK, [2, '还小'], { size: 50 }), line(FX - 110, 342, FX - 200, 440, [3, 0]), line(FX + 110, 342, FX + 200, 440, [3, 0]),
      node(FX - 220, 485, 380, '没有：没满十', GREY, [3, 0.1], { size: 46 }), node(FX + 220, 485, 380, '变小：满十了', RED, [3, '一定'], { size: 46, glow: [3, '满十'] }), num(FX, 660, '9 + ? = 12', BLUE, [3, '满十'], 90)]) })

  /* 4 小棒：9 + 1 满十，再添 2 */
  function stick(c) { return '<rect x="3" y="3" width="14" height="194" rx="7" fill="' + c + '" stroke="' + INK + '" stroke-width="4"/>' }
  var X4 = function (i) { return 960 + i * 50 }, OLD = '#f0c36a', NEW = '#8fc3ea'
  var s4 = SS(560, 330, ['?9', '4?', '72'], '+', { at: 0, hdr: true, v: { b0: [[2, '填三'], '3'], a1: [[4, '是二'], '2'] } })
  S.push({ tag: '第一招 | 满十进一',
    beats: [
      B('摆小棒：先有 9 根，添 1 根，满十了！', '摆一摆小棒：先有九根，再添一根，满十了！'),
      B('捆成一捆，再添 2 根，个位就是 2。', '捆成一捆，再添两根，个位就是二。'),
      B('一共添了 3 根，方框填 3。', '一共添了三根，方框填三。'),
      B('一捆，送到十位，这就是进 1。', '这一捆，送到十位，这就是，进一。', UP),
      B('十位：几 + 4，再加 1，等于 7？是 2！', '十位：几加四，再加进来的一，等于七？是二！'),
      B('29 + 43 = 72，找回来啦！', '二十九加四十三，等于七十二，找回来啦！', HIT)],
    els: [band(s4, 0, ONES, 0, [3, 0]), band(s4, 1, TENS, [4, 0.1], [5, 0])].concat(s4.els).concat([carry(s4, 1, [3, '进一'], { glow: [4, '进来'] })],
      Array.from({ length: 10 }, function (_, i) { var x2 = 1000 + i * 19; return svg(x2, 360, 20, 200, stick(i < 9 ? OLD : NEW), i < 9 ? [0, '九根', i * 0.06 - 0.3] : [0, '添一'], { anim: 'pop', move: [[1, 0.1], X4(i) - x2, 0] }) }), [
        svg(1085, 370, 230, 36, '<rect x="3" y="4" width="224" height="26" rx="13" fill="' + RED + '" stroke="' + INK + '" stroke-width="4"/>', [1, '一捆'], { anim: 'pop' }), lbl(1085, 520, '1 捆 = 10 根', RED, [1, '一捆'], { size: 56, glow: [3, '这一捆'] }),
        svg(1360, 360, 20, 200, stick(NEW), [1, '添两'], { anim: 'pop' }), svg(1410, 360, 20, 200, stick(NEW), [1, '添两', 0.2], { anim: 'pop' }), lbl(1385, 520, '2 根', BLUE, [1, '添两', 0.2], { size: 56 }),
        num(1240, 615, '9 + 3 = 12', BLUE, [2, '三根'], 82), num(1240, 715, '2 + 4 + 1 = 7', RED, [4, '是二'], 82), stamp(1240, 838, '29 + 43 = 72', [5, 0.1], { size: 54 })]) })

  /* 5 小心 */
  var s5a = SS(500, 330, ['?9', '43', '72'], '+', { at: 0, hdr: true, p: 'L', v: { a1: [[1, '错填'], '3'] } })
  var s5b = SS(1350, 330, ['?3', '2?', '58'], '+', { at: [2, 0.05], hdr: true, p: 'R', g: { a0: [2, '三加'], r0: [2, '是八'] }, v: { b0: [[3, '填五'], '5'], a1: [[3, '十位'], '3'] } })
  S.push({ tag: '第一招 | 小心',
    beats: [
      B('小心！进上来的 1，别忘了加。', '小心！进上来的一，别忘了加。', UP),
      B('忘了它，就错填成 3：39 + 43 可是 82！', '忘了它，就会错填成三：三十九加四十三，可是八十二！', { pause: 0.4 }),
      B('也不是每次都进 1：3 加几，是 8？', '也不是每次都进一：三加几，是八？', ASK),
      B('没变小，就没满十：填 5，十位填 3。', '没有变小，就没满十：直接填五，十位填三。', { pause: 0.6 })],
    els: s5a.els.concat([carry(s5a, 1, 0, { glow: [0, '进上'] }), cross(s5a.cx(1) - 95, 270, [1, '三十九'], { size: 90 }), num(470, 815, '39 + 43 = 82', RED, [1, '三十九'], 70), line(930, 210, 930, 860, [2, 0])]).concat(s5b.els).concat([num(1690, 460, '3 + 5 = 8', BLUE, [3, '填五'], 60), lbl(1330, 815, '没变小，就没进 1', GREEN, [3, 0.1], { size: 62 })]) })

  /* 「你来试」 */
  function trySS(tag, rows, op, v, beats, extra) {
    var s = SS(560, 330, rows, op, { at: 0, hdr: true, v: v })
    return { tag: tag, beats: beats, els: [band(s, 0, ONES, [1, 0.1], [3, 0]), band(s, 1, TENS, [3, 0.1], [4, 0])].concat(s.els, [lbl(1370, 250, '两个方框各是几？', RED, 0.0, { size: 62 }), think([0, '各是', 0.6], 'a1')], extra(s)) }
  }
  S.push(trySS('第一招 | 你来试', ['?7', '1?', '45'], '+', { b0: [[2, '填八'], '8'], a1: [[3, '填二'], '2'] }, [
    B('你来试：两个方框，各是几？', '你来试：两个方框，各是几^？', Q5),
    B('个位：7 加几，是 5？变小，满十了！', '个位：七加几，个位是五？变小了，满十了！'),
    B('7 + 8 = 15，填 8，进 1。', '七加八，等于十五，填八，向十位进一。'),
    B('十位：2 + 1 + 1 = 4，填 2。', '十位：二加一，再加进来的一，等于四，填二。'),
    B('27 + 18 = 45，答案是 2 和 8！', '二十七加十八，等于四十五，答案是，二和八！', HIT)
  ], function (s) { return [lbl(1370, 370, '越加越小：满十了', BLUE, [1, '变小'], { size: 58 }), num(1370, 480, '7 + 8 = 15', BLUE, [2, '七加'], 78), carry(s, 1, [2, '进一']), num(1370, 600, '2 + 1 + 1 = 4', RED, [3, '二加'], 78), stamp(1370, 760, '2 和 8', [4, '答案'], { size: 74 })] }))

  /* 7 减法 75 − 28 = 47 */
  var s7 = SS(560, 340, ['?5', '2?', '47'], '−', { at: 0, hdr: true, g: { a0: [1, '五减'], r0: [1, '是七'] }, v: { b0: [[3, '填八'], '8'], a1: [[5, '是七'], '7'] } })
  S.push({ tag: '第一招 | 减法看借位',
    beats: [
      B('减法呢？还是个位打头阵。', '减法呢？还是，个位打头阵。'),
      B('5 减几，个位是 7？7 比 5 还大！', '五减几，个位是七？七，比五还大！', ASK),
      B('越减越大，一定向十位借了 1！', '越减越大，一定是向十位，借了一！', UP),
      B('借 1 当 10：15 − 8 = 7，填 8。', '借来一个十：十五减八，等于七，填八。'),
      B('十位：几 − 1 − 2 = 4？', '十位：几，先减借走的一，再减二，等于四？', ASK),
      B('是 7！75 − 28 = 47，对啦！', '是七！七十五减二十八，等于四十七，对啦！', HIT)],
    els: [band(s7, 0, ONES, [0, '个位'], [4, 0]), band(s7, 1, TENS, [4, 0.1], [5, '七十五'])].concat(s7.els).concat([
      node(FX, 250, 620, '个位：越减越大了吗？', INK, [1, '比五'], { size: 50 }), line(FX - 110, 292, FX - 200, 375, [2, 0]), line(FX + 110, 292, FX + 200, 375, [2, 0]),
      node(FX - 220, 420, 380, '没有：没借 1', GREY, [2, 0.1], { size: 46 }), node(FX + 220, 420, 380, '变大：借了 1', RED, [2, '一定'], { size: 46, glow: [2, '借了'] }),
      bdot(s7, 1, [2, '借了']), num(FX, 550, '15 − 8 = 7', BLUE, [3, '十五'], 82), num(FX, 670, '7 − 1 − 2 = 4', RED, [5, '是七'], 82), stamp(FX, 810, '75 − 28 = 47', [5, '七十五'], { size: 58 })]) })
  S.push(trySS('第一招 | 你来试', ['?2', '3?', '45'], '−', { b0: [[2, '填七'], '7'], a1: [[3, '填八'], '8'] }, [
    B('你来试：两个方框，各是几？', '你来试：两个方框，各是几^？', Q5),
    B('个位：2 减几，是 5？变大，借了 1！', '个位：二减几，个位是五？变大了，借了一！'),
    B('12 − 7 = 5，填 7。', '十二减七，等于五，填七。'),
    B('十位：8 − 1 − 3 = 4，填 8。', '十位：八减一，再减三，等于四，填八。'),
    B('82 − 37 = 45，答案是 8 和 7！', '八十二减三十七，等于四十五，答案是，八和七！', HIT)
  ], function (s) { return [lbl(1370, 370, '越减越大：借了 1', BLUE, [1, '变大'], { size: 58 }), bdot(s, 1, [1, '借了']), num(1370, 480, '12 − 7 = 5', BLUE, [2, '十二'], 78), num(1370, 600, '8 − 1 − 3 = 4', RED, [3, '八减'], 78), stamp(1370, 760, '8 和 7', [4, '答案'], { size: 74 })] }))

  S.push(mapScene(M, 1, '第一招会了！再看这道题。'))

  /* 10 没有个位可看 */
  var XA = [600, 800, 1000], XB = [800, 1000]
  S.push({ tag: '第二招 | 没有个位了',
    beats: [
      B('一样的图形，藏着一样的数。', '一样的图形，藏着一样的数。'),
      B('三角形是几呢？', '三角形，是几呢？', ASK),
      B('整个数都藏起来了，没有个位可看！', '整个数都藏起来了，没有个位可看！', { pitch: '+8Hz' }),
      B('每条都有两个不知道，算不动了！', '每一条，都有两个不知道，算不动了！', { pitch: '+8Hz', pause: 0.6 })],
    els: rowEq('a', XA, 360, 'cct', 14, [0, 0.2], null, { glow: [[0, '一样的图'], [0, '一样的图'], [1, '三角']] }).concat(rowEq('b', XB, 540, 'ct', 9, [0, 0.8], null, { glow: [[0, '一样的图'], [1, '三角']] }), [lbl(960, 215, '○ 一样大，△ 也一样大', GREY, [0, '藏着'], { font: 'kai', size: 46, out: [2, 0] }), lbl(960, 215, '没有个位、十位', ORANGE, [2, '没有'], { size: 60 }), stamp(960, 760, '算不动了！', [3, '算不'], { size: 68 })]) })

  /* 11 划掉一样的 */
  S.push({ tag: '第二招 | 划掉一样的',
    beats: [
      B('第二招：划掉一样的！', '第二招：划^掉一样的！', UP),
      B('上下对齐：这一块，两条都有，划掉！', '上下对齐：这一块，两条里都有，一起划^掉！'),
      B('第一条，只多出一个圆。', '第一条，只多出，一个圆。', UP),
      B('得数多了 14 − 9 = 5，圆就是 5！', '那边多了十四减九，等于五，圆，就是五！'),
      B('带回第二条：5 + △ = 9，三角形是 4。', '带回第二条：五加四，等于九，三角形，是四。'),
      B('验一验：5 + 5 + 4 = 14，对啦！', '验一验：五加五加四，等于十四，对啦！', HIT)],
    els: [{ t: 'band', x: 900, y: 450, w: 350, h: 330, color: 'rgba(63,127,196,0.16)', at: [1, '这一块'] }].concat(rowEq('a', XA, 360, 'cct', 14, 0, [[[3, '就是'], '5'], [[3, '就是'], '5'], [[4, '是四'], '4']], { sum: [3, '十四'] }), rowEq('b', XB, 540, 'ct', 9, [0, 0.3], [[[3, '就是'], '5'], [[4, '是四'], '4']], { sum: [3, '减九'] }), [
      strike(735, 1065, 360, [1, '一起'], [3, '就是']), strike(735, 1065, 540, [1, '一起', 0.3], [3, '就是']), { t: 'ring', x: 600, y: 360, r: 78, color: ORANGE, at: [2, '多出'] }, lbl(600, 495, '多出 1 个', ORANGE, [2, '多出'], { size: 52 }),
      num(1560, 360, '14 − 9 = 5', RED, [3, '十四减'], 72), num(1560, 540, '5 + 4 = 9', BLUE, [4, '五加'], 72), stamp(960, 760, '三角形是 4', [4, '是四'], { size: 62, out: [5, 0] }), num(900, 770, '5 + 5 + 4 = 14', GREEN, [5, '五加五'], 82), check(1290, 760, [5, '对啦'])]) })

  /* 12 小心：多出两个 */
  var XC = [440, 640, 840, 1040], XD = [840, 1040]
  S.push({ tag: '第二招 | 小心',
    beats: [
      B('小心！看清楚，多出来几个。', '小心！看清楚，多出来几个。', UP),
      B('划掉一样的，还多出两个方块！', '划^掉一样的，还多出，两个方块！'),
      B('17 − 9 = 8，8 是两个方块。', '十七减九，等于八，这是两个方块。'),
      B('4 + 4 = 8，一个方块是 4！', '四加四，等于八，一个方块，是四！', HIT)],
    els: [{ t: 'band', x: 940, y: 450, w: 350, h: 330, color: 'rgba(63,127,196,0.16)', at: [1, 0] }].concat(rowEq('a', XC, 360, 'sssc', 17, 0, [[[3, '是四'], '4'], [[3, '是四'], '4'], [[3, '是四'], '4']], { sum: [2, '十七'] }), rowEq('b', XD, 540, 'sc', 9, [0, 0.4], [[[3, '是四'], '4']], { sum: [2, '减九'] }), [
      strike(775, 1105, 360, [1, 0.3], [3, 0]), strike(775, 1105, 540, [1, 0.6], [3, 0]), loop(540, 360, 352, 200, ORANGE, [1, '多出']), lbl(540, 520, '多出 2 个', ORANGE, [1, '多出'], { size: 54 }),
      num(620, 740, '17 − 9 = 8', RED, [2, '十七'], 80), num(1140, 740, '4 + 4 = 8', BLUE, [3, '四加'], 80), stamp(1590, 735, '方块是 4', [3, '是四'], { size: 60 })]) })

  /* 13 你来试 */
  S.push({ tag: '第二招 | 你来试',
    beats: [
      B('你来试：圆是几？', '你来试：圆，是几^？', Q5),
      B('划掉一样的，多出一个三角形。', '划^掉一样的，多出一个三角形。'),
      B('13 − 8 = 5，三角形是 5。', '十三减八，等于五，三角形，是五。'),
      B('5 + 3 = 8，圆是 **3**！', '五加三，等于八，圆，是三！', HIT)],
    els: rowEq('a', XA, 360, 'ttc', 13, 0, [[[2, '是五'], '5'], [[2, '是五'], '5'], [[3, '是三'], '3']]).concat(rowEq('b', XB, 540, 'tc', 8, [0, 0.2], [[[2, '是五'], '5'], [[3, '是三'], '3']]), [
      lbl(1590, 250, '圆是几？', RED, [0, 0.2], { size: 70 }), think([0, '是', 0.5], 'a2'), { t: 'band', x: 900, y: 450, w: 350, h: 330, color: 'rgba(63,127,196,0.16)', at: [1, 0] }, strike(735, 1065, 360, [1, 0.3], [2, 0]), strike(735, 1065, 540, [1, 0.6], [2, 0]), { t: 'ring', x: 600, y: 360, r: 78, color: ORANGE, at: [1, '多出'] },
      num(1590, 400, '13 − 8 = 5', RED, [2, '十三'], 74), num(1590, 540, '5 + 3 = 8', BLUE, [3, '五加'], 74), stamp(960, 770, '圆是 3', [3, '是三'], { size: 72 })]) })

  S.push(mapScene(M, 2, '两招都学会了！来个挑战！'))

  /* 15 挑战 9□ − □7 = 35 */
  var s15 = SS(560, 340, ['9?', '?7', '35'], '−', { at: 0, hdr: true, v: { a0: [[3, '只写'], '2'], b1: [[4, '填五'], '5'] } })
  S.push({ tag: '挑战 | 这次用哪一招？',
    beats: [
      B('挑战：两个方框各是几？用哪一招？', '挑战：两个方框，各是几^？用哪一招？', Q5),
      B('有个位可看，用第一招！', '有个位可以看，用第一招！', UP),
      B('几减 7，是 5？12 − 7 = 5。', '个位：几减七，是五？十二减七，等于五。'),
      B('10 是借来的，方框里只写 2！', '十，是借来的，方框里，只写二！', { pitch: '+6Hz' }),
      B('十位：9 − 1 − 5 = 3，填 5。', '十位：九减一，再减五，等于三，填五。'),
      B('92 − 57 = 35，答案是 2 和 5！', '九十二减五十七，等于三十五，答案是，二和五！', HIT)],
    els: [band(s15, 0, ONES, [1, 0.1], [4, 0]), band(s15, 1, TENS, [4, 0.1], [5, 0])].concat(s15.els).concat([
      lbl(1370, 250, '两个方框各是几？', RED, 0, { size: 62 }), think([0, '哪一招', 0.6], 'a0'), lbl(1370, 370, '第一招：个位打头阵', BLUE, [1, '第一招'], { size: 58 }), num(1370, 475, '12 − 7 = 5', BLUE, [2, '十二'], 78), bdot(s15, 1, [3, 0.2]), lbl(1370, 575, '10 是借来的，只写 2', RED, [3, 0.2], { size: 56 }), num(1370, 685, '9 − 1 − 5 = 3', RED, [4, '九减'], 78), stamp(1370, 820, '2 和 5', [5, '答案'], { size: 70 })]) })

  S.push(chantScene([['个位打头阵，进一要加上，借一要减掉；', '口诀：个位打头阵，进一，要加上，借一，要减掉；'], ['两条比一比，一样的划掉。', '两条，比一比，一样的，划^掉。']]))

  /* 结尾：lesson.think，只问不答 */
  S.push({ tag: '今天学会了',
    beats: [B('两招都学会了！', UP), B('想一想：这两条，划掉一样的，', '想一想：这两条算式，划^掉一样的，', ASK), B('各剩下一个。圆和三角形，各是几？', '各剩下一个图形。圆和三角形，各是几^？', { rate: '-6%', pause: 1.5 }), B('快去练习纸上试试吧！')],
    els: mapEls(M, 0, true).map(function (e) { e.out = [1, 0]; return e }).concat(M.x.map(function (x) { return check(x + 200, 700, 0, { sfx: false, out: [1, 0] }) }), rowEq('a', [560, 760, 960], 370, 'cct', 15, [1, 0.3]), rowEq('b', [560, 760, 960], 560, 'ctt', 12, [1, 0.6]), [lbl(960, 760, '圆和三角形，各是几？', RED, [2, '圆和'], { size: 72 })]) })

  var c1 = SS(660, 560, ['?9', '4?', '72'], '+', { k: 0.82, at: 0, p: 'A' })
  S.cover = { tag: null, els: [
    { t: 'txt', x: 960, y: 130, s: '奥数 · 数与计算 · 提高篇 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
    { t: 'tape', x: 960, y: 280, s: '数字谜', size: 150, at: 0 },
    { t: 'txt', x: 960, y: 435, s: '个位打头阵 · 划掉一样的', size: 58, color: RED, font: 'kl', at: 0 }].concat(c1.els, rowEq('X', [1010, 1170, 1330], 610, 'cct', 14, 0), rowEq('Y', [1170, 1330], 780, 'ct', 9, 0)) }
  S.cover.els.forEach(function (e) { e.at = 0 })
  S.forEach(function (s) { if (s.tag) s.tag = s.tag.replace(/^课 /, NAME + ' ') })
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
