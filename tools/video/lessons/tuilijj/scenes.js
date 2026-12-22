/* 一下 16 逻辑推理（进阶）· 讲解视频分镜 v1（method，两招；拆题笔记 docs/xes-2ji/16-逻辑推理进阶.md）
 * 先想一想：三张卡片，每人只说对一半 → 第一招后半揭晓（吉吉胡萝卜、欢欢大老虎、洋洋小白兔）。
 * 第一招 假设谁说了假话：例题两个第二名（妮妮 1、欢欢 2、迎迎 3、贝贝 4）；你来试（晶晶 1、吉吉 2、洋洋 3、妮妮 4）；每人只对一半（回到卡片）；小心「每人都有一句错」。
 * 第二招 名次跟着超车走：ABCD → C 超 2 → D 超 1 → CADB；小心「超过 2 名不是变第二名」；你来试 BDAEC；只给一共超过几名：一个一个插进队 → BDAEC。
 * 挑战：三顶帽子每人只对一半（贝贝蓝、晶晶红、妮妮黄）。
 * 画法：table() √× 表格；ranks() 四个名次格，put() 把人放进去；claim() 一人两句话，后面跟勾叉；track() 一排选手按步骤换位置（一份接一份，outDur 0.01）。
 * 读音：往前数 → 往前蜀。 */
var SCENES = (function () {
  function rd(s) { return s.replace(/往前数/g, '往前蜀').replace(/([每同一])行/g, '$1航') }
  var KID = { 贝贝: 3, 欢欢: 5, 迎迎: 0, 妮妮: 1, 吉吉: 2, 洋洋: 4, 晶晶: 5 }
  var MAP = { name: '逻辑推理（进阶）', w: 560, sit: ['有人说假话、只说对一半', '比赛中途有人超车'], mov: ['① 假设谁说了假话', '② 名次跟着超车走'], kw: [[0, '一个一个'], [1, '名次']],
    next: [['第一招学会了！比赛里有人超车呢？', '第一招学会了！要是比赛里，有人超车呢？'], ['第二招也学会了！来个挑战！', '第二招也学会了！来个挑战！']] }
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420'

  function B(sub, say, o) {
    var b = { sub: sub, say: say }
    if (o) Object.keys(o).forEach(function (k) { b[k] = o[k] })
    if (rd(say) !== say) b.tts = rd(say)
    return b
  }
  /* 锚点往后推 dt 秒 */
  function add(at, dt) {
    if (!Array.isArray(at)) return [at, dt]
    if (typeof at[1] === 'string') return [at[0], at[1], (at[2] || 0) + dt]
    return [at[0], (at[1] || 0) + dt]
  }
  function cat() { return Array.prototype.concat.apply([], arguments) }
  function lbl(x, y, s, color, at, o) {
    o = o || {}
    return { t: 'txt', id: o.id, x: x, y: y, s: s, size: o.size || 44, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, outDur: o.outDur, anim: o.anim, glow: o.glow, glow2: o.glow2, dim: o.dim, overlapOk: true, move: o.move }
  }
  function svg(x0, y0, w, h, html, at, o) {
    o = o || {}
    return { t: 'svg', id: o.id, x: x0 + w / 2, y: y0 + h / 2, w: w, h: h, html: html, at: at, out: o.out, outDur: o.outDur, draw: o.draw, dur: o.dur, glow: o.glow, glow2: o.glow2, anim: o.anim, dim: o.dim, overlapOk: true, move: o.move, sfx: o.sfx }
  }
  function N(s) { return String(s).replace(/\d+|[A-E]/g, '<tspan font-family="Num" font-weight="600">$&</tspan>') }
  function node(cx, cy, w, text, color, at, o) {
    o = o || {}
    var fs = o.size || 40, h = fs + 34
    return svg(cx - w / 2, cy - h / 2, w, h, '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="14" fill="' + (o.bg || '#fffaf0') + '" stroke="' + color + '" stroke-width="4"/>' +
      '<text x="' + w / 2 + '" y="' + (h / 2 + fs * 0.36) + '" font-family="KL" font-size="' + fs + '" text-anchor="middle" fill="' + (o.ink || INK) + '">' + N(text) + '</text>', at, { out: o.out, glow: o.glow, glow2: o.glow2, anim: o.anim || 'pop', dim: o.dim, move: o.move })
  }
  function flowArrow(x, y1, y2, at, o) { return { t: 'varrow', x: x, y1: y1, y2: y2, color: (o && o.color) || GREY, at: at, out: (o || {}).out } }
  function line2(x1, y1, x2, y2, at, o) { return { t: 'seg', x1: x1, y1: y1, x2: x2, y2: y2, color: (o && o.color) || GREY, sw: 5, at: at, out: (o || {}).out } }
  function AP(d, c, sw) { return '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round"/>' }
  function cross(x, y, at, o) { o = o || {}; return svg(x - 40, y - 40, 80, 80, AP('M12 12 L68 68 M68 12 L12 68', RED, 10), at, { draw: true, dur: 0.4, out: o.out, glow: o.glow }) }
  function stamp(x, y, s, at, o) { return { t: 'stamp', x: x, y: y, s: s, color: (o && o.color) || RED, size: (o && o.size) || 56, rot: -4, at: at, out: o && o.out } }
  function check(x, y, at, o) { return { t: 'check', x: x, y: y, at: at, sfx: o && o.sfx, out: o && o.out } }
  function think(at, id) { return { t: 'think', x: 960, y: 790, at: at, from: 5, pulse: id } }
  var UP = { pitch: '+5Hz' }, ASK = { rate: '-6%' }, HIT = { pitch: '+5Hz', pause: 1 }
  var S = []
  /* 头像 + 名字（名字在下面） */
  function kid(n, x, y, size, at, o) {
    o = o || {}
    return { t: 'item', k: 'kid' + KID[n], x: x, y: y, size: size, at: at, out: o.out, outDur: o.outDur, glow: o.glow, glow2: o.glow2, dim: o.dim, move: o.move, anim: o.anim, overlapOk: true }
  }
  function who(n, x, y, size, at, o) {
    o = o || {}
    var c = {}; Object.keys(o).forEach(function (k) { c[k] = o[k] }); c.size = o.fs || 42
    return [kid(n, x, y, size, at, o), lbl(x, y + size / 2 + 32, n, o.c || INK, at, c)]
  }
  /* 说话：头像在左，气泡在右（x 是头像中心，w 是气泡宽） */
  function talk(n, x, y, w, text, at, o) {
    o = o || {}
    var fs = o.size || 44, h = fs + 44, L = text.split('|'), hh = h + (L.length - 1) * (fs + 10), sz = o.kid || 110
    var html = '<path d="M34 3 H' + (w - 14) + ' Q' + (w - 3) + ' 3 ' + (w - 3) + ' 16 V' + (hh - 16) + ' Q' + (w - 3) + ' ' + (hh - 3) + ' ' + (w - 16) + ' ' + (hh - 3) + ' H34 Q22 ' + (hh - 3) + ' 22 ' + (hh - 16) + ' V' + (hh / 2 + 14) + ' L3 ' + hh / 2 + ' L22 ' + (hh / 2 - 14) + ' V16 Q22 3 34 3 Z" fill="#fffaf0" stroke="' + (o.c || GREY) + '" stroke-width="4" stroke-linejoin="round"/>' +
      L.map(function (s, i) { return '<text x="' + (w / 2 + 10) + '" y="' + (h / 2 + fs * 0.36 + i * (fs + 10)) + '" font-family="KL" font-size="' + fs + '" text-anchor="middle" fill="' + INK + '">' + N(s) + '</text>' }).join('')
    return [kid(n, x, y - 14, sz, at, { glow: o.glow, dim: o.dim }), lbl(x, y + sz / 2 + 8, n, INK, at, { size: 36, dim: o.dim }),
      svg(x + sz / 2 + 14, y - hh / 2, w, hh, html, o.say || at, { anim: 'pop', glow: o.glow, glow2: o.glow2, dim: o.dim })]
  }
  /* √× 表格：每个勾叉单独一个元素。o = { x, y, hw 左边表头宽, cw, hh 上边表头高, rh, rows, cols, row(x,y,r,at) 画左边表头, col(x,y,c,at) 画上边表头 } */
  function table(o) {
    var T = o, W = o.hw + o.cw * o.cols.length, H = o.hh + o.rh * o.rows.length
    T.cx = function (c) { return o.x + o.hw + (c + 0.5) * o.cw }
    T.ry = function (r) { return o.y + o.hh + (r + 0.5) * o.rh }
    T.W = W; T.H = H
    T.base = function (at) {
      var h = '<rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="10" fill="#fffdf6"/><rect x="2" y="2" width="' + (W - 4) + '" height="' + o.hh + '" fill="#f3e6c8"/><rect x="2" y="2" width="' + o.hw + '" height="' + (H - 4) + '" fill="#f3e6c8"/>', i
      for (i = 1; i <= o.rows.length; i++) h += '<path d="M2 ' + (o.hh + (i - 1) * o.rh) + ' H' + (W - 2) + '" stroke="' + INK + '" stroke-width="3"/>'
      for (i = 0; i < o.cols.length; i++) h += '<path d="M' + (o.hw + i * o.cw) + ' 2 V' + (H - 2) + '" stroke="' + INK + '" stroke-width="3"/>'
      return svg(o.x, o.y, W, H, h + '<rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="10" fill="none" stroke="' + INK + '" stroke-width="5"/>', at, { anim: 'fade' })
    }
    T.rows_ = function (at) { return cat.apply(null, o.rows.map(function (n, r) { return o.row ? o.row(o.x + o.hw / 2, T.ry(r), r, add(at, r * 0.1)) : [kid(n, o.x + 50, T.ry(r) - 2, Math.min(82, o.rh - 18), add(at, r * 0.1)), lbl(o.x + 50 + (o.hw - 40) / 2 + 8, T.ry(r) + 6, n, INK, add(at, r * 0.1), { size: 42 })] })) }
    T.cols_ = function (at) { return cat.apply(null, o.cols.map(function (s, c) { return o.col ? o.col(T.cx(c), o.y + o.hh / 2, c, add(at, c * 0.1)) : [lbl(T.cx(c), o.y + o.hh / 2 + 6, s, INK, add(at, c * 0.1), { size: 42 })] })) }
    T.all = function (at) { return cat([T.base(at)], T.rows_(at), T.cols_(at)) }
    /* k: 'v' 打勾、'x' 打叉 */
    T.m = function (k, r, c, at, q) {
      q = q || {}
      var x = T.cx(c), y = T.ry(r)
      return k === 'v' ? svg(x - 38, y - 36, 76, 72, AP('M8 38 L30 60 L68 10', GREEN, 12), at, { draw: true, dur: 0.4, glow: q.glow, sfx: q.sfx === undefined ? 'ding' : q.sfx, out: q.out })
        : svg(x - 30, y - 30, 60, 60, AP('M10 10 L50 50 M50 10 L10 50', q.c || RED, 8), at, { draw: true, dur: 0.35, glow: q.glow, out: q.out })
    }
    /* 一串：'x01 v12' 依次隔 gap 秒出现 */
    T.ms = function (spec, at, gap, q) { return spec.split(' ').map(function (s, i) { return T.m(s[0], +s[1], +s[2], gap === undefined ? at : add(at, i * gap), s[0] === 'v' && q && q.sfx === false ? { sfx: false } : q) }) }
    T.hlR = function (r, at, out, c) { return svg(o.x + o.hw + 5, o.y + o.hh + r * o.rh + 5, W - o.hw - 10, o.rh - 10, '<rect width="' + (W - o.hw - 10) + '" height="' + (o.rh - 10) + '" rx="10" fill="' + (c || '#fbe08a') + '" opacity="0.6"/>', at, { anim: 'fade', out: out }) }
    T.hlC = function (cc, at, out, c) { return svg(o.x + o.hw + cc * o.cw + 5, o.y + o.hh + 5, o.cw - 10, H - o.hh - 10, '<rect width="' + (o.cw - 10) + '" height="' + (H - o.hh - 10) + '" rx="10" fill="' + (c || '#fbe08a') + '" opacity="0.6"/>', at, { anim: 'fade', out: out }) }
    T.q = function (r, c, at, out) { return lbl(T.cx(c), T.ry(r), '?', RED, at, { font: 'num', size: 64, out: out }) }
    return T
  }
  /* 把一条条件写成小卡片 */
  function cond(x, y, w, s, at, o) { o = o || {}; return node(x, y, w, s, o.c || GREY, at, { size: o.size || 44, glow: o.glow, glow2: o.glow2, dim: o.dim, out: o.out }) }
  /* 知识地图 */
  var MX = [530, 1390], MC = [BLUE, RED]
  function mapEls(at, lit) {
    var e = [node(960, 230, MAP.w || 420, MAP.name, INK, at, { size: 50 })], sits = [], movs = []
    for (var i = 0; i < 2; i++) {
      var a = lit ? at : [i, 0], b = lit ? at : MAP.kw[i]
      e.push(line2(960, 273, MX[i], 377, a))
      var sn = node(MX[i], 420, 640, MAP.sit[i], MC[i], a, { size: 48 }); sits.push(sn); e.push(sn)
      e.push(flowArrow(MX[i], 466, 556, b))
      var mn = node(MX[i], 605, 640, MAP.mov[i], MC[i], b, { size: 48 }); movs.push(mn); e.push(mn)
    }
    e.sits = sits; e.movs = movs
    return e
  }
  function mapScene(n) {
    var e = mapEls(0, true)
    e.movs.forEach(function (m, k) {
      if (k === n - 1) m.glow = [0, '学会', 0.3]
      if (k >= n) { m.dim = 0; e.sits[k].dim = 0 }
    })
    for (var k = 0; k < n; k++) e.push(check(MX[k] + 285, 680, k === n - 1 ? [0, '学会', 0.3] : 0, { sfx: k === n - 1 ? undefined : false }))
    var t = MAP.next[n - 1]
    return { tag: MAP.name + ' | 学到哪了', beats: [B(t[0], t[1], { pitch: '+5Hz', pause: 0.4 })], els: e }
  }
  function chantScene(L) {
    return {
      tag: '记住口诀',
      beats: L.map(function (l, i) { return B(l[0], l[1], { rate: '-15%', pause: i === L.length - 1 ? 0.6 : 0 }) }),
      els: [{ t: 'paper', x: 960, y: 500, w: 1500, h: 560, at: 0 }].concat(L.map(function (l, i) { return { t: 'chant', x: 960, y: 350 + i * 150, s: l[0], color: [BLUE, RED, GREEN][i], size: 66, at: i ? i : [0, 0.1] } }))
    }
  }

  /* ---------- 帮手 ---------- */
  /* 名次格：一排 n 个台子，上面放人 */
  var CN = ['一', '二', '三', '四', '五']
  function ranks(xs, y, at, o) {
    o = o || {}
    return xs.map(function (x, i) { return svg(x - 95, y - 80, 190, 220, '<rect x="4" y="4" width="182" height="212" rx="16" fill="#fffdf6" stroke="' + INK + '" stroke-width="4"/><path d="M4 162 H186" stroke="' + INK + '" stroke-width="3"/><path d="M4 162 H186 V200 Q186 216 170 216 H20 Q4 216 4 200 Z" fill="#f3e6c8" stroke="' + INK + '" stroke-width="4"/><text x="95" y="204" font-family="KL" font-size="40" text-anchor="middle" fill="' + INK + '">第' + CN[i] + '名</text>', add(at, i * 0.08), { anim: 'fade', out: o.out }) })
  }
  function put(n, x, y, at, o) { o = o || {}; return who(n, x, y - 24, 90, at, { fs: 38, out: o.out, glow: o.glow, anim: o.anim, move: o.move, dim: o.dim }) }
  /* 一人两句：头像、两个气泡 */
  var CW = 310
  function claim(n, y, a, b, at, o) {
    o = o || {}
    return [kid(n, 100, y - 12, 92, at[0]), lbl(100, y + 48, n, INK, at[0], { size: 34 }), node(320, y, CW, a, GREY, at[1], { size: 46, glow: o.ga }), node(720, y, CW, b, GREY, at[2], { size: 46, glow: o.gb })]
  }
  function mk(k, x, y, at, out) { return k === 'v' ? svg(x - 32, y - 32, 64, 64, AP('M8 34 L26 52 L56 10', GREEN, 11), at, { draw: true, dur: 0.35, out: out, sfx: 'ding' }) : svg(x - 27, y - 27, 54, 54, AP('M8 8 L46 46 M46 8 L8 46', RED, 9), at, { draw: true, dur: 0.35, out: out }) }
  function m1(k, y, at, out) { return mk(k, 518, y, at, out) }
  function m2(k, y, at, out) { return mk(k, 918, y, at, out) }
  /* 选手：小朋友加字母 */
  var RC = { A: 0, B: 1, C: 2, D: 3, E: 4 }
  function runner(L, x, y, at, o) {
    o = o || {}
    return [{ t: 'item', k: 'kid' + RC[L], x: x, y: y, size: 120, at: at, out: o.out, outDur: o.outDur, move: o.move, anim: o.anim, glow: o.glow, overlapOk: true },
      lbl(x, y + 98, L, o.c || INK, at, { font: 'num', size: 58, out: o.out, outDur: o.outDur, move: o.move, anim: o.anim, glow: o.glow })]
  }
  /* 一排选手按步骤换位置：steps = [[锚点, 'ABCD'], …]；没到场的人就在它第一次出现那步从上面滑下来 */
  function track(xs, y, steps, o) {
    o = o || {}
    var out = []
    'ABCDE'.split('').forEach(function (L) {
      var segs = [], prev = -1
      steps.forEach(function (s) {
        var p = s[1].indexOf(L)
        if (p < 0 || p === prev) return
        segs.push({ at: s[0], p: p, from: prev }); prev = p
      })
      segs.forEach(function (g, i) {
        var q = { out: segs[i + 1] ? segs[i + 1].at : undefined, outDur: 0.01 }
        if (g.from >= 0) { q.anim = 'none'; q.move = [g.at, xs[g.from] - xs[g.p], 0] } else if (o.fly && i === 0 && !(g.at === 0)) { q.move = [g.at, 0, -170]; q.anim = 'fade' }
        if (o.glow && o.glow[L] && i === (o.gi && o.gi[L] || 0)) q.glow = o.glow[L]
        out = out.concat(runner(L, xs[g.p], y, g.at, q))
      })
    })
    return out
  }
  function road(x1, x2, y, at) { return [svg(x1, y - 8, x2 - x1, 16, '<path d="M6 8 H' + (x2 - x1 - 6) + '" stroke="' + GREY + '" stroke-width="7" stroke-linecap="round" stroke-dasharray="34 18"/>', at, { anim: 'fade' }), lbl(x1 - 50, y - 90, '前', RED, at, { size: 54 }), lbl(x2 + 50, y - 90, '后', BLUE, at, { size: 54 })] }
  /* 从后往前的弧线箭头 */
  function leap(x1, x2, y, s, at, out) {
    var w = x1 - x2, h = 80
    return [svg(x2, y - h, w, h, AP('M' + (w - 6) + ' ' + (h - 2) + ' Q' + w / 2 + ' ' + (-h * 0.8) + ' 8 ' + (h - 6), RED, 6) + '<path d="M8 ' + (h - 34) + ' L8 ' + (h - 4) + ' L36 ' + (h - 16) + '" fill="none" stroke="' + RED + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>', at, { draw: true, out: out }), lbl(x2 + w / 2, y - h - 22, s, RED, at, { size: 44, out: out })]
  }

  /* ---------- 0 开场 ---------- */
  function lineup(y, at) {
    return cat.apply(null, [['吉吉', '真话？', GREEN], ['欢欢', '假话？', RED], ['洋洋', '对一半？', ORANGE]].map(function (q, i) { return cat([node(480 + i * 480, y - 150, 300, q[1], q[2], add(at, 0.3 + i * 0.2), { size: 54 })], who(q[0], 480 + i * 480, y, 170, add(at, i * 0.12), { fs: 46 })) }))
  }
  S.push({
    tag: null,
    beats: [
      B('小朋友，你好！', '小朋友，你好！', UP),
      B('今天学逻辑推理的进阶课！', '今天，我们来学，逻辑推理的进阶课！')
    ],
    els: [
      { t: 'txt', x: 960, y: 200, s: '奥数 · 比较与代换 · 进阶', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 345, s: '逻辑推理（进阶）', size: 110, at: [0, 0.2] }
    ].concat(lineup(700, [0, 0.4]))
  })

  /* ---------- 1 先想一想 ---------- */
  var IT = ['大老虎', '小白兔', '胡萝卜'], IC = [ORANGE, GREY, RED]
  S.push({
    tag: '先想一想',
    beats: [
      B('三人各拿一张：大老虎、小白兔、胡萝卜。', '三个人，各拿一张卡片：大老虎，小白兔，胡萝卜。', ASK),
      B('吉吉：我是大老虎，洋洋是小白兔。', '吉吉说：我是大老虎，洋洋是小白兔。', ASK),
      B('欢欢：我是大老虎，洋洋是胡萝卜。', '欢欢说：我是大老虎，洋洋是胡萝卜。', ASK),
      B('洋洋：我是大老虎，吉吉是胡萝卜。', '洋洋说：我是大老虎，吉吉是胡萝卜。', ASK),
      B('老师笑了：你们每个人，都只说对了一半！', '老师笑了：你们每个人，都只说对了一半！', { pitch: '+5Hz', pause: 0.3 }),
      B('哪句真，哪句假？乱了！', '哪句真？哪句假？乱了！', UP)
    ],
    els: cat(IT.map(function (s, i) { return node(1370, 270 + i * 110, 340, s, IC[i], [0, s], { size: 58 }) }),
      claim('吉吉', 270, '我是大老虎', '洋洋是小白兔', [[0, 0.1], [1, '我是'], [1, '洋洋']]), claim('欢欢', 420, '我是大老虎', '洋洋是胡萝卜', [[0, 0.2], [2, '我是'], [2, '洋洋']]), claim('洋洋', 570, '我是大老虎', '吉吉是胡萝卜', [[0, 0.3], [3, '我是'], [3, '吉吉']]),
      [node(700, 760, 1000, '老师：你们每个人都只说对了一半！', RED, [4, '你们'], { size: 56 }), { t: 'mess', x: 1420, y: 700, at: [5, '乱了'] }, lbl(1420, 810, '乱了！', GREY, [5, '乱了'], { size: 52 })])
  })

  /* ---------- 2 知识地图 ---------- */
  S.push({
    tag: '今天学什么',
    beats: [
      B('有人说假话：一个一个来假设；', '有人说假话，或者只说对一半：一个一个，来假设；'),
      B('有人超车：名次跟着往前挪。', '比赛中途，有人超车：名次，跟着往前挪。', { pause: 0.4 })
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 第一招：题目 ---------- */
  function claims4(L, ats, o) { o = o || {}; return cat.apply(null, L.map(function (q, i) { return talk(q[0], 120, 270 + i * 140, 560, q[1], o.at || [0, 0.1 + i * 0.1], { say: ats[i], size: 48, kid: 96, glow: (o.glow || [])[i] }) })) }
  var Q3 = [['贝贝', '我是第二名'], ['欢欢', '我是第二名'], ['迎迎', '我比贝贝靠前'], ['妮妮', '我是第一名']]
  S.push({
    tag: '第一招 | 假设谁说了假话',
    beats: [
      B('第一招：假设谁说了假话！', '第一招：假设，谁说了假话！', UP),
      B('四人考试，没有并列，只有一人说假话。', '四个人考试，没有并列，只有一个人，说了假话。', ASK),
      B('贝贝：我是第二名。欢欢：我是第二名。', '贝贝说：我是第二名。欢欢说：我是第二名。', ASK),
      B('迎迎：我比贝贝靠前。妮妮：我是第一名。', '迎迎说：我比贝贝靠前。妮妮说：我是第一名。', { rate: '-6%', pause: 0.3 }),
      B('两个第二名？假话就在他俩里！', '两个第二名？假话，就在贝贝和欢欢里！', { pitch: '+8Hz', pause: 0.4 })
    ],
    els: cat(claims4(Q3, [[2, '我是'], [2, '我是#2'], [3, '我比'], [3, '我是']], { glow: [[4, 0], [4, 0]] }),
      [node(1310, 290, 760, '只有一个人说了假话', RED, [1, '只有'], { size: 56 }), lbl(1310, 400, '他们分别是第几名？', INK, [3, '我是'], { size: 50 }),
        svg(770, 235, 50, 220, '<path d="M8 8 Q32 8 32 40 V80 Q32 110 46 110 Q32 110 32 140 V180 Q32 212 8 212" fill="none" stroke="' + ORANGE + '" stroke-width="6" stroke-linecap="round"/>', [4, 0]), node(1180, 530, 680, '不能有两个第二名！', ORANGE, [4, 0.2], { size: 54 }), node(1180, 660, 680, '假话在贝贝、欢欢里', RED, [4, '就在'], { size: 54 })])
  })

  /* ---------- 4 第一招：假设 ---------- */
  var RX = [930, 1150, 1370, 1590], RY = 460
  S.push({
    tag: '第一招 | 排不通就换人',
    beats: [
      B('先假设欢欢说假话，别人都说真话。', '先假设，欢欢说假话，别人，都说真话。'),
      B('妮妮第一，贝贝第二；', '妮妮第一，贝贝第二；'),
      B('迎迎要比贝贝靠前，没位置了！不通！', '迎迎，要比贝贝靠前，没有位置了！排不通！', { pitch: '+5Hz', pause: 0.3 }),
      B('换人！假设贝贝说假话：', '那就换人！假设，贝贝说假话：', UP),
      B('妮妮第一，欢欢第二；', '妮妮第一，欢欢第二；'),
      B('迎迎比贝贝靠前：迎迎第三，贝贝第四。', '迎迎比贝贝靠前：迎迎第三，贝贝第四。'),
      B('排通了！说假话的就是贝贝！', '排通了！说假话的，就是贝贝！', HIT)
    ],
    els: cat(claims4(Q3, [0, 0, 0, 0], { at: 0, glow: [null, null, [2, 0], null] }),
      [cross(682, 410, [0, '说假话'], { out: [3, 0] }), cross(682, 270, [3, '说假话'])],
      [node(1260, 260, 760, '假设欢欢说假话', BLUE, [0, 0.1], { size: 54, out: [3, 0] }), node(1260, 260, 760, '假设贝贝说假话', GREEN, [3, '假设'], { size: 54 })],
      ranks(RX, RY, [0, '别人']),
      put('妮妮', RX[0], RY, [1, 0], { out: [3, 0] }), put('贝贝', RX[1], RY, [1, '贝贝'], { out: [3, 0], glow: [2, '贝贝'] }),
      who('迎迎', 835, 700, 100, [2, 0], { fs: 40, out: [3, 0] }), [lbl(1050, 690, '前面没位置了', RED, [2, '没有'], { size: 50, out: [3, 0] }), stamp(1450, 700, '排不通', [2, '排不通'], { size: 62, out: [3, 0], color: GREY })],
      put('妮妮', RX[0], RY, [4, 0]), put('欢欢', RX[1], RY, [4, '欢欢']), put('迎迎', RX[2], RY, [5, '迎迎#2']), put('贝贝', RX[3], RY, [5, '贝贝#2']),
      [stamp(1260, 730, '排通了！贝贝说假话', [6, 0], { size: 60 })])
  })

  /* ---------- 5 第一招：怎么走 ---------- */
  S.push({
    tag: '第一招 | 往哪边走',
    beats: [
      B('假设一人说假话，别人都说真话，排一排；', '假设一个人说假话，别人，都说真话，排一排；'),
      B('排不通，就换一个人；', '排不通，就换一个人；'),
      B('排得通，就是答案！', '排得通，就是答案！', { pitch: '+5Hz', pause: 0.4 })
    ],
    els: [
      node(960, 260, 760, '假设一个人说假话', ORANGE, [0, 0], { size: 56, glow: [1, '换一个'] }), flowArrow(960, 310, 392, [0, '别人']), node(960, 445, 760, '别人都说真话，排一排', INK, [0, '别人'], { size: 54 }),
      line2(820, 490, 560, 590, [1, 0]), node(530, 640, 560, '排不通 → 换一个人', RED, [1, 0], { size: 54 }),
      line2(1100, 490, 1360, 590, [2, 0]), node(1390, 640, 560, '排得通 → 就是答案', GREEN, [2, 0], { size: 54 })
    ]
  })

  /* ---------- 6 第一招 你来试 ---------- */
  var Q6 = [['妮妮', '我是第一名'], ['洋洋', '我比妮妮靠前'], ['吉吉', '我是第二名'], ['晶晶', '我比吉吉靠前']]
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('妮妮：我是第一名。洋洋：我比妮妮靠前。', '你来试：妮妮说：我是第一名。洋洋说：我比妮妮靠前。', ASK),
      B('吉吉：我是第二名。晶晶：我比吉吉靠前。', '吉吉说：我是第二名。晶晶说：我比吉吉靠前。', ASK),
      B('只有一人说假话。他们各是第几名？', '只有一个人说假话。他们各是第几名？', { rate: '-6%', pause: 5 }),
      B('妮妮和洋洋对不上，假话在他俩里！', '妮妮和洋洋的话，对不上，假话，就在他们俩里！', UP),
      B('假设洋洋假：妮妮第一，吉吉第二，', '假设洋洋说假话：妮妮第一，吉吉第二，'),
      B('晶晶没位置了，不通！', '晶晶，没有位置了，不通！', { pause: 0.3 }),
      B('假设妮妮假：晶晶第一，吉吉第二，', '假设妮妮说假话：晶晶第一，吉吉第二，'),
      B('洋洋第三，妮妮第四，对了！', '洋洋第三，妮妮第四，对了！', HIT)
    ],
    els: cat(claims4(Q6, [[0, '我是'], [0, '我比'], [1, '我是'], [1, '我比']], { glow: [[3, 0], [3, 0], null, [5, 0]] }),
      [cross(682, 410, [4, '说假话'], { out: [6, 0] }), cross(682, 270, [6, '说假话'])],
      [node(1260, 260, 760, '只有一个人说假话', RED, [2, 0], { size: 54, out: [4, 0] }), node(1260, 260, 760, '假设洋洋说假话', BLUE, [4, 0.1], { size: 54, out: [6, 0] }), node(1260, 260, 760, '假设妮妮说假话', GREEN, [6, 0.1], { size: 54 })],
      ranks(RX, RY, [2, '他们']), [think([2, '第几名', 0.7])],
      put('妮妮', RX[0], RY, [4, '妮妮'], { out: [6, 0] }), put('吉吉', RX[1], RY, [4, '吉吉'], { out: [6, 0] }),
      who('晶晶', 835, 710, 100, [5, 0], { fs: 40, out: [6, 0] }), [stamp(1260, 710, '排不通', [5, '不通'], { size: 62, out: [6, 0], color: GREY })],
      put('晶晶', RX[0], RY, [6, '晶晶']), put('吉吉', RX[1], RY, [6, '吉吉']), put('洋洋', RX[2], RY, [7, '洋洋']), put('妮妮', RX[3], RY, [7, '妮妮']),
      [stamp(1260, 730, '晶晶、吉吉、洋洋、妮妮', [7, '对了'], { size: 58 })])
  })

  /* ---------- 7 第一招：只对一半 ---------- */
  var CY = [270, 420, 570]
  function claims3(o) { return cat(claim('吉吉', CY[0], '我是大老虎', '洋洋是小白兔', [0, 0, 0], o[0]), claim('欢欢', CY[1], '我是大老虎', '洋洋是胡萝卜', [0, 0, 0], o[1]), claim('洋洋', CY[2], '我是大老虎', '吉吉是胡萝卜', [0, 0, 0], o[2])) }
  var AX = 1420
  function ans(n, i, s, c, at, out) { return [kid(n, AX - 190, CY[i] - 12, 92, at, { out: out }), lbl(AX - 190, CY[i] + 48, n, INK, at, { size: 34, out: out }), node(AX + 60, CY[i], 340, s, c, at, { size: 54, out: out })] }
  S.push({
    tag: '第一招 | 每人只对一半',
    beats: [
      B('回到卡片！每人两句：一句对，一句错。', '回到那三张卡片！每个人两句话：一句对，一句错。', UP),
      B('先假设吉吉第一句对：吉吉是大老虎；', '先假设，吉吉第一句对：吉吉是大老虎；'),
      B('那第二句就错：洋洋不是小白兔。', '那第二句，就错：洋洋不是小白兔。'),
      B('欢欢不是大老虎，洋洋就是胡萝卜！', '欢欢，不是大老虎，那第二句对，洋洋，就是胡萝卜！'),
      B('可洋洋两句全错了！不通！', '可是洋洋，两句，全错了！不通！', { pitch: '+8Hz', pause: 0.6 })
    ],
    els: cat(claims3([{ ga: [1, 0] }, { ga: [3, 0] }, { ga: [4, 0], gb: [4, '全错'] }]),
      [node(AX, 755, 640, '每人：一句对，一句错', ORANGE, [0, '每个人'], { size: 54 })],
      [m1('v', CY[0], [1, '第一句']), m2('x', CY[0], [2, '就错'])], ans('吉吉', 0, '大老虎', ORANGE, [1, '吉吉是']),
      [m1('x', CY[1], [3, '不是']), m2('v', CY[1], [3, '对'])], ans('洋洋', 2, '胡萝卜', RED, [3, '就是']),
      [m1('x', CY[2], [4, '两句']), m2('x', CY[2], [4, '全错']), stamp(530, 755, '排不通', [4, '不通'], { size: 62, color: GREY })])
  })
  S.push({
    tag: '第一招 | 每人只对一半',
    beats: [
      B('换一句！第一句错，第二句对：', '那就换一句！吉吉第一句错，第二句对：', UP),
      B('洋洋就是小白兔！', '洋洋，就是小白兔！'),
      B('欢欢说洋洋是胡萝卜，错！', '欢欢说，洋洋是胡萝卜，错！'),
      B('那第一句就对：欢欢是大老虎！', '那第一句，就对：欢欢，是大老虎！'),
      B('剩下的胡萝卜，就是吉吉的！', '剩下的胡萝卜，就是吉吉的！'),
      B('验洋洋：一句错，一句对，正好一半！', '验一验洋洋：第一句错，第二句对，正好一半！', HIT)
    ],
    els: cat(claims3([{ gb: [1, 0] }, { gb: [2, 0] }, { ga: [5, 0], gb: [5, '第二句'] }]),
      [m1('x', CY[0], [0, '第一句错']), m2('v', CY[0], [0, '第二句对']), m2('x', CY[1], [2, '错']), m1('v', CY[1], [3, '就对']), m1('x', CY[2], [5, '第一句错']), m2('v', CY[2], [5, '第二句对'])],
      ans('洋洋', 2, '小白兔', GREY, [1, 0]), ans('欢欢', 1, '大老虎', ORANGE, [3, '欢欢']), ans('吉吉', 0, '胡萝卜', RED, [4, 0]),
      [stamp(AX, 755, '正好都对一半', [5, '正好'], { size: 60 })])
  })
  S.push({
    tag: '第一招 | 小心',
    beats: [
      B('小心！「一个人说假话」，只有一句错；', '小心！一个人说假话，是大家的话里，只有一句错；', UP),
      B('「每人对一半」，是人人都有一句错！', '每人对一半，是每个人，都有一句错！', { pitch: '+5Hz', pause: 0.5 })
    ],
    els: cat([node(500, 250, 680, '只有一个人说假话', BLUE, [0, 0.1], { size: 54 }), node(1420, 250, 680, '每人只说对一半', RED, [1, 0], { size: 54 })],
      cat.apply(null, [0, 1, 2].map(function (i) { var y = 380 + i * 130, n = ['吉吉', '欢欢', '洋洋'][i]; return [kid(n, 330, y, 100, [0, 0.2 + i * 0.1]), node(530, y, 220, '一句', GREY, [0, 0.2 + i * 0.1], { size: 46 }), mk(i === 1 ? 'x' : 'v', 700, y, [0, '只有', i * 0.12]), kid(n, 1130, y, 100, [1, 0.1 + i * 0.1]), node(1300, y, 160, '一句', GREY, [1, 0.1 + i * 0.1], { size: 46 }), mk(i === 1 ? 'x' : 'v', 1420, y, [1, '都有', i * 0.12]), node(1560, y, 160, '一句', GREY, [1, 0.1 + i * 0.1], { size: 46 }), mk(i === 1 ? 'v' : 'x', 1680, y, [1, '都有', i * 0.12])] })),
      [lbl(500, 790, '一共只有一句错', BLUE, [0, '只有'], { size: 56 }), lbl(1420, 790, '人人都有一句错', RED, [1, '都有'], { size: 56 })])
  })

  /* ---------- 10 第二招：按顺序挪 ---------- */
  var X4 = [510, 810, 1110, 1410], X5 = [440, 700, 960, 1220, 1480]
  S.push({
    tag: '第二招 | 名次跟着超车走',
    beats: [
      B('第二招：名次跟着超车走！', '第二招：名次，跟着超车走！', UP),
      B('四人赛跑，从前往后是 A、B、C、D。', '四个人赛跑，从前往后，是A，B，C，D。', ASK),
      B('C 超过了 2 名选手：往前挪两位！', 'C，超过了两名选手：往前，挪两位！'),
      B('A 和 B，各往后让一位。', 'A和B，各往后，让一位。'),
      B('接着 D 超过了 1 名：往前挪一位！', '接着，D，超过了一名选手：往前，挪一位！'),
      B('最后是 C、A、D、B！', '最后，从前往后，是C，A，D，B！', HIT)
    ],
    els: cat(road(400, 1520, 640, [1, 0]), track(X4, 500, [[[1, '从前'], 'ABCD'], [[2, '挪两位'], 'CABD'], [[4, '挪一位'], 'CADB']]),
      [node(620, 230, 640, '① C 超过 2 名选手', BLUE, [2, 0], { size: 54 }), node(1300, 230, 640, '② 接着 D 超过 1 名选手', ORANGE, [4, 0], { size: 54 })],
      leap(X4[2], X4[0], 420, '挪 2 位', [2, '挪两位'], [4, 0]), leap(X4[3], X4[2], 420, '挪 1 位', [4, '挪一位'], [5, 0]),
      [lbl(960, 720, '超过几名，就往前挪几位', RED, [3, 0], { size: 56 }), { t: 'stamp', x: 960, y: 820, s: '排好了', color: RED, size: 56, rot: -4, at: [5, '从前', 1.6] }])
  })

  /* ---------- 11 第二招：小心 ---------- */
  S.push({
    tag: '第二招 | 小心',
    beats: [
      B('小心！第五名超过 2 名，是第二名吗？', '小心！第五名的E，超过了两名选手，就是第二名吗？', { rate: '-6%', pause: 0.5 }),
      B('不对！往前挪两位，是第三名！', '不对！往前挪两位，是第三名！', HIT)
    ],
    els: cat(road(330, 1590, 620, 0), track(X5, 480, [[0, 'ABCDE'], [[1, '往前'], 'ABECD']]),
      X5.map(function (x, i) { return lbl(x, 665, '第' + CN[i] + '名', GREY, 0, { size: 42, glow: i === 2 ? [1, '第三'] : undefined }) }),
      [node(960, 222, 760, 'E 超过了 2 名选手', BLUE, [0, 'E'], { size: 56 }), lbl(700, 770, '第二名？', GREY, [0, '第二名'], { size: 56 }), cross(860, 770, [1, 0]), stamp(1220, 780, '是第三名', [1, '第三'], { size: 62 })],
      leap(X5[4], X5[2], 416, '挪 2 位', [1, '往前']))
  })

  /* ---------- 12 第二招 你来试 ---------- */
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('五人赛跑，从前往后是 B、D、A、E、C。', '你来试：五个人赛跑，从前往后，是B，D，A，E，C。', ASK),
      B('A 超过 1 名，接着 C 超过 3 名，', 'A超过一名选手，接着，C超过三名选手，', ASK),
      B('接着 D 超过 2 名。最后怎么排？', '接着，D超过两名选手。最后，怎么排？', { rate: '-6%', pause: 5 }),
      B('A 挪一位；C 挪三位；', 'A，往前挪一位；C，往前挪三位；'),
      B('D 挪两位：B、D、C、A、E，对了！', 'D，往前挪两位：B，D，C，A，E，对了！', HIT)
    ],
    els: cat(road(330, 1590, 620, 0), track(X5, 480, [[[0, '从前'], 'BDAEC'], [[3, '往前'], 'BADEC'], [[3, '往前#2'], 'BCADE'], [[4, '往前'], 'BDCAE']]),
      [node(400, 218, 500, '① A 超过 1 名', BLUE, [1, 0], { size: 50, glow: [3, 0] }), node(960, 218, 540, '② 接着 C 超过 3 名', GREEN, [1, '接着'], { size: 50, glow: [3, '往前#2'] }), node(1520, 218, 540, '③ 接着 D 超过 2 名', ORANGE, [2, 0], { size: 50, glow: [4, 0] }), think([2, '怎么排', 0.7]), lbl(560, 780, '最后怎么排？', RED, [2, '最后'], { size: 54, out: [3, 0] })],
      leap(X5[2], X5[1], 416, '挪 1 位', [3, '往前'], [3, '往前#2']), leap(X5[4], X5[1], 416, '挪 3 位', [3, '往前#2'], [4, 0]), leap(X5[3], X5[1], 416, '挪 2 位', [4, '往前'], [4, '对了']),
      [stamp(960, 790, '排好了', [4, '对了'], { size: 62 })])
  })

  /* ---------- 13 第二招：一个一个插进队 ---------- */
  var CNT = [['A', 0], ['B', 1], ['C', 0], ['D', 2], ['E', 1]]
  function cntRow(ats, gl) { return CNT.map(function (q, i) { return node(440 + i * 260, 250, 240, q[0] + '：' + q[1] + ' 名', q[1] ? RED : GREY, ats(i), { size: 50, glow: gl && gl[i] }) }) }
  S.push({
    tag: '第二招 | 只说一共超过几名',
    beats: [
      B('更难的来了！开始是 A、B、C、D、E。', '更难的来了！开始时，从前往后，是A，B，C，D，E。', UP),
      B('只告诉你，每人一共超过了几名，', '只告诉你，每个人，一共超过了几名，', ASK),
      B('被超过的人，没有再反超回来。', '而且，被超过的人，没有再反超回来。', ASK),
      B('谁先超、谁后超，不知道，怎么挪？', '谁先超？谁后超？都不知道，怎么挪呢？', { pitch: '+5Hz', pause: 0.4 })
    ],
    els: cat(road(330, 1590, 620, [0, 0.2]), track(X5, 480, [[[0, '从前'], 'ABCDE']]), cntRow(function (i) { return [1, '一共', i * 0.15] }),
      [lbl(960, 335, '一共超过了几名', INK, [1, '一共'], { size: 44 }), node(960, 720, 760, '没有人反超回来', BLUE, [2, '没有'], { size: 54 }), lbl(960, 820, '先后顺序不知道，怎么挪？', RED, [3, '都不'], { size: 54 })])
  })
  S.push({
    tag: '第二招 | 一个一个插进队',
    beats: [
      B('从最前面的人开始，一个一个插进队！', '办法是：从最前面的人开始，一个一个，插进队！', UP),
      B('A 先站好；B 超过 1 名，插到 A 前面；', 'A先站好；B，超过一名，插到A前面；'),
      B('C 没超过别人，站到最后；', 'C，没有超过别人，站到最后；'),
      B('D 超过 2 名：往前数两个，插进去；', 'D，超过两名：从队尾往前数两个，插进去；'),
      B('E 超过 1 名：插到 C 前面；', 'E，超过一名：插到C前面；'),
      B('B、D、A、E、C，排好了！', 'B，D，A，E，C，排好了！', HIT)
    ],
    els: cat(road(330, 1590, 740, 0), cntRow(function () { return 0 }, [[1, 0], [1, 'B'], [2, 0], [3, 0], [4, 0]]),
      track(X5, 600, [[[1, 0], 'A'], [[1, '插到'], 'BA'], [[2, '站到'], 'BAC'], [[3, '插进去'], 'BDAC'], [[4, '插到'], 'BDAEC']], { fly: true }),
      [lbl(960, 350, '从最前面的人开始，一个一个插', BLUE, [0, '从最'], { size: 52 }), svg(X5[1] - 80, 520, 420, 210, '<rect x="4" y="4" width="412" height="202" rx="18" fill="none" stroke="' + ORANGE + '" stroke-width="6" stroke-dasharray="18 12"/>', [3, '往前'], { out: [3, '插进去'] }), stamp(960, 840, '排好了', [5, '排好'], { size: 56 })])
  })

  /* ---------- 挑战 ---------- */
  function hat(x, y, c, s, at, o) { o = o || {}; return svg(x - s / 2, y - s / 2, s, s, '<g transform="scale(' + s / 100 + ')"><path d="M22 66 C22 30 36 20 52 20 C70 20 80 34 80 66 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/><path d="M20 66 H98 Q96 78 78 76 H24 Q16 76 20 66 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/><circle cx="51" cy="18" r="5" fill="' + INK + '"/></g>', at, { anim: 'pop', out: o.out, glow: o.glow }) }
  var HC = { 红: '#e8574a', 黄: '#f5cf4a', 蓝: '#5b95d6' }
  function hatAns(n, i, c, at) { return [kid(n, AX - 150, CY[i] - 12, 92, at), lbl(AX - 150, CY[i] + 48, n, INK, at, { size: 34 }), hat(AX + 10, CY[i], HC[c], 110, at), lbl(AX + 130, CY[i], c + '帽', INK, at, { size: 52 })] }
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('红、黄、蓝三顶帽子，每人只说对一半。', '红，黄，蓝，三顶帽子，每个人，都只说对了一半。', ASK),
      B('贝贝：我是黄的，晶晶是红的。', '贝贝说：我是黄的，晶晶是红的。', ASK),
      B('晶晶：我是黄的，贝贝是蓝的。', '晶晶说：我是黄的，贝贝是蓝的。', ASK),
      B('妮妮：我是蓝的，晶晶是红的。', '妮妮说：我是蓝的，晶晶是红的。', ASK),
      B('用哪一招？他们各戴什么颜色？', '用哪一招？他们各戴什么颜色？', { rate: '-6%', pause: 5 }),
      B('第一招！假设贝贝第一句对，贝贝是黄的，', '用第一招！假设贝贝第一句对，贝贝是黄的，', UP),
      B('晶晶的两句就全错了，不通！', '那晶晶的两句，就全错了，不通！', { pause: 0.3 }),
      B('换！第二句对：晶晶是红的；', '换一句！贝贝第二句对：晶晶是红的；'),
      B('晶晶第一句错，第二句对：贝贝是蓝的；', '晶晶第一句错，第二句对：贝贝是蓝的；'),
      B('妮妮是黄的，一错一对，正好！', '妮妮，就是黄的，她也是一句错，一句对，对了！', HIT)
    ],
    els: cat(claim('贝贝', CY[0], '我是黄的', '晶晶是红的', [[0, 0.1], [1, '我是'], [1, '晶晶']], { ga: [5, '第一句'], gb: [7, '第二句'] }), claim('晶晶', CY[1], '我是黄的', '贝贝是蓝的', [[0, 0.2], [2, '我是'], [2, '贝贝']], { ga: [8, 0], gb: [8, '第二句'] }), claim('妮妮', CY[2], '我是蓝的', '晶晶是红的', [[0, 0.3], [3, '我是'], [3, '晶晶']], { ga: [9, '一句错'], gb: [9, '一句对'] }),
      ['红', '黄', '蓝'].map(function (c, i) { return hat(AX - 200 + i * 200, 420, HC[c], 150, [0, c], { out: [5, 0] }) }), [lbl(AX, 560, '每人只说对一半', RED, [0, '每个'], { size: 54, out: [5, 0] }), lbl(AX, 650, '各戴什么颜色？', INK, [4, '他们'], { size: 50, out: [5, 0] })],
      [think([4, '颜色', 0.7]), node(AX, 755, 640, '第一招：假设一句对', BLUE, [5, 0], { size: 52, out: [9, '对了'] })],
      [m1('v', CY[0], [5, '第一句'], [7, 0]), m1('x', CY[1], [6, '两句'], [7, 0]), m2('x', CY[1], [6, '两句', 0.3], [7, 0]), stamp(530, 755, '排不通', [6, '不通'], { size: 60, color: GREY, out: [7, 0] })],
      [m1('x', CY[0], [7, 0]), m2('v', CY[0], [7, '第二句']), m1('x', CY[1], [8, '错']), m2('v', CY[1], [8, '第二句']), m1('x', CY[2], [9, '一句错']), m2('v', CY[2], [9, '一句对'])],
      hatAns('晶晶', 1, '红', [7, '晶晶']), hatAns('贝贝', 0, '蓝', [8, '贝贝']), hatAns('妮妮', 2, '黄', [9, 0]),
      [stamp(AX, 760, '正好都对一半', [9, '对了'], { size: 60 })])
  })

  /* ---------- 口诀（讲解页原文） ---------- */
  S.push(chantScene([
    ['真话假话分不清，一个一个来假设；', '口诀：真话假话，分不清，一个一个，来假设；'],
    ['排得通的才是真，矛盾出现就换人；', '排得通的，才是真，矛盾出现，就换人；'],
    ['超了几个挪几位，名次跟着顺序走。', '超了几个，挪几位，名次，跟着顺序走。']
  ]))

  /* ---------- 结尾 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      B('两招都学会了！', '两招都学会了！', UP),
      B('想一想：甲、乙都说自己是第一名，', '想一想：四个人赛跑，甲和乙，都说自己是第一名，', ASK),
      B('丙说我比甲快，丁说我是第三名。', '丙说，我比甲跑得快，丁说，我是第三名。', ASK),
      B('只有一人说假话，他们各是第几名？', '只有一个人说假话，他们各是第几名？', { rate: '-6%', pause: 1 }),
      B('快去练习纸上试试吧！', '快去练习纸上，试试吧！')
    ],
    els: mapEls(0, true).concat(MX.map(function (x) { return check(x + 285, 680, 0, { sfx: false }) })).concat([
      lbl(300, 760, '甲：我是第一名', INK, [1, '甲'], { size: 44, out: [4, 0] }), lbl(730, 760, '乙：我是第一名', INK, [1, '乙'], { size: 44, out: [4, 0] }),
      lbl(1160, 760, '丙：我比甲快', INK, [2, 0], { size: 44, out: [4, 0] }), lbl(1580, 760, '丁：我是第三名', INK, [2, '丁'], { size: 44, out: [4, 0] }),
      lbl(960, 840, '只有一人说假话，各是第几名？', RED, [3, 0], { size: 50, out: [4, 0] }),
      { t: 'tape', x: 960, y: 790, s: '快去练习纸上试试吧！', size: 50, at: [4, '练习纸'] }
    ])
  })

  function at(tag) { return S.findIndex(function (s) { return s.tag && s.tag.indexOf(tag) === 0 }) }
  S.splice(at('挑战'), 0, mapScene(2))
  S.splice(at('第二招'), 0, mapScene(1))

  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 比较与代换 · 进阶 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 275, s: '逻辑推理（进阶）', size: 120, at: 0 },
      { t: 'txt', x: 960, y: 415, s: '假设谁说了假话 · 名次跟着超车走', size: 56, color: RED, font: 'kl', at: 0 }
    ].concat(lineup(690, 0)).concat([lbl(960, 895, '每人只说对一半，到底谁是真？', BLUE, 0, { size: 54 })])
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
