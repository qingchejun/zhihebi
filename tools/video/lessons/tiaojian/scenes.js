/* 一下 15 条件推理 · 讲解视频分镜 v1（method，两招；拆题笔记 docs/xes-2ji/15-条件推理.md）
 * 先想一想：躲雨三栋楼，牛牛没说自己进了几号 → 第二招揭晓（牛牛 2、丁丁 3、田田 1）。
 * 第一招 列表格打勾打叉：三人拿水果（丁丁梨、田田桃、牛牛苹果）；小心忘了同一列打叉；四人四项全是「不是」（贝贝跑步、丁丁踢毽、牛牛拍球、田田跳绳）；你来试跳远名次（小青 1、小月 2、阿普 3、宝宝 4）。
 * 第二招 找藏起来的条件：看见别人；「比警察矮、和医生是好朋友、借了一支笔」说的是两个人（白教师、黄医生、黑警察）；你来试同类（白医生、黄警察、黑教师）；船有颜色大小两样（田田小蓝、丁丁大蓝、牛牛大白、贝贝小白）。
 * 挑战：小鸡玩偶（宝宝黄公鸡、小青黄母鸡、阿普花公鸡、小月花母鸡）。
 * 画法：table() √× 表格，每个勾叉单独一个元素（T.m / T.ms），hlR / hlC 高亮一行一列；talk() 头像加气泡；house() 楼、shirt() 衣服、ship() 轮船、hen() 公鸡母鸡。
 * 读音：每行、同行、一行 → 航；两只 → 两支；「没得第一」的得读不稳，改说「不是第一」；「只剩」「得第一名」读得对（cmp.py 量过）。 */
var SCENES = (function () {
  function rd(s) { return s.replace(/([每同一])行/g, '$1航').replace(/两只/g, '两支') }
  var KID = { 田田: 0, 丁丁: 2, 牛牛: 4, 阿普: 2, 宝宝: 0, 贝贝: 3, 小月: 1, 小青: 5 }
  var MAP = { name: '条件推理', sit: ['直接说「是」「不是」', '有的话没有直说'], mov: ['① 列表格打勾打叉', '② 找藏起来的条件'], kw: [[0, '列表格'], [1, '找藏']],
    next: [['第一招学会了！可有的话，没直接说呢？', '第一招学会了！可有的话，没有直接说，怎么办？'], ['第二招也学会了！来个挑战！', '第二招也学会了！来个挑战！']] }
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

  /* ---------- 图案 ---------- */
  function house(x, y, n, at, o) {
    o = o || {}
    var c = ['#f2c9a0', '#bcd6ee', '#c5e0b8'][n - 1], w = 230, h = 260, win = ''
    for (var r = 0; r < 2; r++) for (var k = 0; k < 3; k++) win += '<rect x="' + (38 + k * 56) + '" y="' + (88 + r * 50) + '" width="36" height="32" rx="3" fill="#fffaf0" stroke="' + INK + '" stroke-width="4"/>'
    return svg(x - w / 2, y - h / 2, w, h, '<path d="M18 74 L115 8 L212 74 Z" fill="#c8685a" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/><rect x="22" y="74" width="186" height="182" fill="' + c + '" stroke="' + INK + '" stroke-width="5"/>' + win +
      '<rect x="72" y="192" width="86" height="64" rx="4" fill="#fffaf0" stroke="' + INK + '" stroke-width="4"/><text x="115" y="240" font-family="Num" font-weight="600" font-size="46" text-anchor="middle" fill="' + RED + '">' + n + '</text>', at, { anim: 'pop', glow: o.glow, glow2: o.glow2, out: o.out, dim: o.dim })
  }
  var SC = { 白: '#ffffff', 黄: '#f5cf4a', 黑: '#4a4440' }
  function shirt(x, y, c, s, at, o) {
    o = o || {}
    return svg(x - s / 2, y - s / 2, s, s, '<g transform="scale(' + s / 100 + ')"><path d="M34 12 L10 26 L20 50 L30 45 V90 H70 V45 L80 50 L90 26 L66 12 Q50 28 34 12 Z" fill="' + SC[c] + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/></g>', at, { anim: 'pop', glow: o.glow, glow2: o.glow2, out: o.out })
  }
  function shipG(c, k) { return '<g transform="translate(' + 50 * (1 - k) + ',' + 78 * (1 - k) + ') scale(' + k + ')"><rect x="54" y="6" width="14" height="24" fill="' + RED + '" stroke="' + INK + '" stroke-width="4"/><rect x="26" y="28" width="50" height="24" rx="3" fill="#fffaf0" stroke="' + INK + '" stroke-width="4"/><circle cx="38" cy="40" r="4" fill="' + INK + '"/><circle cx="51" cy="40" r="4" fill="' + INK + '"/><circle cx="64" cy="40" r="4" fill="' + INK + '"/><path d="M4 52 H96 L82 78 H18 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="4.5" stroke-linejoin="round"/></g>' }
  var SHIP = [['大白船', '#ffffff', 1], ['小白船', '#ffffff', 0.62], ['大蓝船', '#6ba3de', 1], ['小蓝船', '#6ba3de', 0.62]]
  function ship(x, y, i, s, at, o) { o = o || {}; return svg(x - s / 2, y - s * 0.42, s, s * 0.84, '<g transform="scale(' + s / 100 + ')">' + shipG(SHIP[i][1], SHIP[i][2]) + '<path d="M0 82 Q8 76 16 82 T32 82 T48 82 T64 82 T80 82 T98 82" fill="none" stroke="' + BLUE + '" stroke-width="3"/></g>', at, { anim: 'pop', glow: o.glow, glow2: o.glow2 }) }
  var HEN = [['黄公鸡', '#f7d64a', 1], ['黄母鸡', '#f7d64a', 0], ['花公鸡', '#fdf6ea', 1], ['花母鸡', '#fdf6ea', 0]]
  function hen(x, y, i, s, at, o) {
    o = o || {}
    var c = HEN[i][1], cock = HEN[i][2], dots = i > 1 ? '<circle cx="46" cy="56" r="5" fill="#a8713e"/><circle cx="60" cy="66" r="5" fill="#a8713e"/><circle cx="42" cy="72" r="4.5" fill="#a8713e"/><circle cx="62" cy="50" r="4" fill="#a8713e"/>' : ''
    var tail = cock ? '<path d="M68 54 C78 40 74 20 88 14 C98 26 96 54 78 66 Z" fill="#3d9a5c" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/><path d="M74 58 C86 48 88 34 92 26" fill="none" stroke="' + INK + '" stroke-width="3"/>' : '<path d="M72 52 L88 40 L84 62 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>'
    var comb = cock ? '<path d="M20 22 C16 10 24 6 28 12 C30 2 40 4 38 13 C46 8 48 18 40 24 Z" fill="' + RED + '" stroke="' + INK + '" stroke-width="3.5"/>' : '<path d="M26 20 C24 13 32 12 34 19 Z" fill="' + RED + '" stroke="' + INK + '" stroke-width="3"/>'
    return svg(x - s / 2, y - s / 2, s, s, '<g transform="scale(' + s / 100 + ')">' + tail + comb + '<path d="M18 34 C18 18 42 16 44 34 C48 44 66 42 76 52 C84 74 66 86 50 86 C30 86 20 72 24 52 C20 48 18 42 18 34 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="4.5"/><path d="M18 32 L6 38 L19 42 Z" fill="' + ORANGE + '" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/><circle cx="29" cy="32" r="3.5" fill="' + INK + '"/>' + dots + '<path d="M42 86 V96 M56 86 V96" stroke="' + ORANGE + '" stroke-width="5" stroke-linecap="round"/></g>', at, { anim: 'pop', glow: o.glow })
  }
  function imgCol(f, L) { return function (x, y, c, at) { return [f(x, y - 22, c, 84, at), lbl(x, y + 46, L[c][0], INK, at, { size: 36 })] } }
  var FR = [['苹果', 'apple'], ['梨', 'pear'], ['桃', 'peach']]
  function frCol(x, y, c, at) { return [{ t: 'item', k: FR[c][1], x: x - 44, y: y, size: 66, at: at, overlapOk: true }, lbl(x + 38, y + 6, FR[c][0], INK, at, { size: 42 })] }
  function T3(x, y) { return table({ x: x, y: y, hw: 200, cw: 200, hh: 90, rh: 116, rows: ['田田', '丁丁', '牛牛'], cols: FR, col: frCol }) }

  /* ---------- 0 开场 ---------- */
  function openTable(y, at, k) {
    var t = table({ x: 545, y: y, hw: 200, cw: 210, hh: 86, rh: 86 * (k || 1), rows: ['田田', '丁丁', '牛牛'], cols: FR, col: frCol })
    return cat(t.all(at), t.ms('v02 x00 x01 v11 x10 x12 v20 x21 x22', add(at, 0.5), 0.12, { sfx: false }))
  }
  S.push({
    tag: null,
    beats: [
      B('小朋友，你好！', '小朋友，你好！', UP),
      B('今天学条件推理！', '今天，我们来学，条件推理！')
    ],
    els: [
      { t: 'txt', x: 960, y: 200, s: '奥数 · 比较与代换', size: 40, color: GREY, font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 345, s: '条件推理', size: 120, at: [0, 0.2] }
    ].concat(openTable(500, [0, 0.4]))
  })

  /* ---------- 1 先想一想 ---------- */
  S.push({
    tag: '先想一想',
    beats: [
      B('下雨了，三个小朋友，各躲进一栋楼。', '下雨了，三个小朋友，各躲进一栋楼。', ASK),
      B('丁丁说：「我进的不是 1 号楼。」', '丁丁说：我进的，不是一号楼。', ASK),
      B('牛牛说：「我看到他俩进了 1 号和 3 号楼。」', '牛牛说：我看到他们俩，进了一号和三号楼。', { rate: '-6%', pause: 0.3 }),
      B('咦，牛牛自己呢？他可没说！', '咦，牛牛自己呢？他可没说！', { pitch: '+8Hz', pause: 0.3 })
    ],
    els: cat(
      [1, 2, 3].map(function (n) { return house(440 + n * 260, 330, n, [0, n * 0.12]) }),
      who('田田', 330, 330, 120, [0, '三个']), [],
      talk('丁丁', 400, 575, 700, '我进的不是 1 号楼', [0, '三个', 0.15], { say: [1, '我进的'], size: 50 }),
      talk('牛牛', 400, 740, 900, '我看到他俩进了 1 号和 3 号楼', [0, '三个', 0.3], { say: [2, '我看到'], size: 50, glow: [3, '牛牛'] }),
      [lbl(1580, 740, '你自己呢？', RED, [3, '自己'], { size: 60 })]
    )
  })

  /* ---------- 2 知识地图 ---------- */
  S.push({
    tag: '今天学什么',
    beats: [
      B('直接说「是」「不是」：列表格，打勾打叉；', '直接说，是，不是：列表格，打勾打叉；'),
      B('有的话没有直说：找藏起来的条件。', '有的话，没有直说：找藏起来的条件。', { pause: 0.4 })
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 第一招：画表格 ---------- */
  var TA = T3(1000, 220)
  function condA(at, g) { return [cond(500, 290, 720, '① 丁丁拿的是梨', at[0], { size: 52, glow: g[0] }), cond(500, 400, 720, '② 田田拿的不是苹果', at[1], { size: 52, glow: g[1] })] }
  S.push({
    tag: '第一招 | 列表格',
    beats: [
      B('第一招：列表格，打勾打叉！', '第一招：列表格，打勾，打叉！', UP),
      B('三人各拿一样水果。丁丁拿的是梨，', '三个人，各拿一样水果。丁丁拿的是梨，', ASK),
      B('田田拿的不是苹果。', '田田拿的，不是苹果。', { rate: '-6%', pause: 0.3 }),
      B('横着写水果，竖着写人。', '横着，写水果；竖着，写人。'),
      B('一人一样：每行每列，只有一个勾！', '一人一样：每行，每列，都只有一个勾！', { pitch: '+5Hz', pause: 0.4 })
    ],
    els: cat(
      [lbl(500, 195, '田田、丁丁、牛牛各拿一样', INK, [1, 0], { size: 46 })], condA([[1, '丁丁'], [2, 0]], []), [lbl(500, 500, '三人各拿什么？', RED, [2, '不是'], { size: 52 })],
      [TA.base([3, 0])], TA.cols_([3, '写水果']), TA.rows_([3, '写人']),
      [TA.hlR(1, [4, '每行'], [4, '每列']), TA.hlC(1, [4, '每列'], [4, '都只有']), node(1400, 740, 700, '每行每列，只有一个勾', ORANGE, [4, '都只有'], { size: 52 })]
    )
  })

  /* ---------- 4 第一招：打勾打叉 ---------- */
  S.push({
    tag: '第一招 | 打勾打叉',
    beats: [
      B('丁丁拿的是梨，打勾！', '丁丁拿的是梨，打勾！'),
      B('同一行、同一列，别的格子都打叉！', '同一行，同一列，别的格子，都打叉！', UP),
      B('田田不是苹果，打叉；', '田田不是苹果，打叉；'),
      B('田田这一行，只剩一格，就是桃！', '看，田田这一行，只剩一格，就是桃！', UP),
      B('桃有人了，打叉；牛牛只剩苹果！', '桃，有人拿了，打叉；牛牛，只剩苹果！', HIT)
    ],
    els: cat(
      condA([0, 0], [[0, 0], [2, 0]]), TA.all(0),
      [TA.hlR(1, [1, '同一行'], [2, 0]), TA.hlC(1, [1, '同一列'], [2, 0], '#f7c9a8'), TA.hlR(0, [3, '田田'], [4, 0]), TA.hlR(2, [4, '牛牛'], [4, 99])],
      [TA.m('v', 1, 1, [0, '打勾'])], TA.ms('x10 x12', [1, '同一行', 0.3], 0.15), TA.ms('x01 x21', [1, '同一列', 0.3], 0.15),
      [TA.m('x', 0, 0, [2, '打叉']), TA.m('v', 0, 2, [3, '就是']), TA.m('x', 2, 2, [4, '打叉']), TA.m('v', 2, 0, [4, '只剩'])],
      [lbl(500, 530, '丁丁：梨', INK, [0, '打勾'], { size: 56 }), lbl(500, 620, '田田：桃', INK, [3, '就是', 0.2], { size: 56 }), lbl(500, 710, '牛牛：苹果', INK, [4, '苹果'], { size: 56 }),
        stamp(1400, 760, '都找到了', [4, '苹果', 0.4])]
    )
  })

  /* ---------- 5 第一招：小心 ---------- */
  S.push({
    tag: '第一招 | 小心',
    beats: [
      B('小心！要是同一列忘了打叉，', '小心！要是同一列，忘了打叉，', UP),
      B('田田就剩两格，定不下来了！', '田田，就剩两格，定不下来了！', { pause: 0.3 }),
      B('打一个勾，同行同列马上打叉；', '记住，打一个勾，同行同列，马上打叉；', UP),
      B('哪里只剩一格，就再打勾！', '哪里，只剩一格，就再打勾！', HIT)
    ],
    els: cat(
      TA.all(0), [TA.hlC(1, [0, '同一列'], [1, 0], '#f7c9a8'), TA.hlR(0, [1, 0], [2, 0]), TA.hlR(1, [2, '同行'], [3, 0]), TA.hlC(1, [2, '同列'], [3, 0], '#f7c9a8'), TA.hlR(0, [3, 0], [3, 99])],
      TA.ms('v11 x10 x12 x00', 0, undefined, { sfx: false }), [TA.q(0, 1, [1, '两格'], [2, '同行']), TA.q(0, 2, [1, '两格', 0.15], [2, '同行'])],
      TA.ms('x01 x21', [2, '马上'], 0.15), [TA.m('v', 0, 2, [3, '再打勾'])],
      [node(500, 320, 760, '打了勾，忘了同一列', GREY, [0, '忘了'], { size: 52 }), lbl(500, 420, '梨？桃？定不下来', RED, [1, '定不'], { size: 52, out: [2, 0] }),
        node(500, 530, 760, '打一个勾', GREEN, [2, '打一个'], { size: 54 }), flowArrow(500, 578, 632, [2, '同行']), node(500, 680, 760, '同行同列，马上打叉', RED, [2, '同行'], { size: 54 }), flowArrow(500, 728, 782, [3, 0]), node(500, 830, 760, '只剩一格，再打勾', GREEN, [3, '只剩'], { size: 54 })]
    )
  })

  /* ---------- 6 第一招：全是「不是」 ---------- */
  var TB = table({ x: 960, y: 190, hw: 200, cw: 165, hh: 80, rh: 105, rows: ['田田', '丁丁', '牛牛', '贝贝'], cols: ['跳绳', '踢毽', '拍球', '跑步'] })
  function condB(at, g) {
    return [['田田、丁丁、牛牛没参加跑步', 280], ['丁丁没参加跳绳，也没参加拍球', 390], ['牛牛没参加跳绳', 500]].map(function (q, i) { return cond(480, q[1], 800, '①②③'[i] + ' ' + q[0], at[i], { size: 46, glow: g[i] }) })
  }
  S.push({
    tag: '第一招 | 全是「不是」',
    beats: [
      B('四个人，四个项目，每项一人。', '四个人，参加四个项目，每项一人。', ASK),
      B('田田、丁丁、牛牛都没参加跑步；', '田田，丁丁，牛牛，都没参加跑步；', ASK),
      B('丁丁没参加跳绳，也没参加拍球；', '丁丁没参加跳绳，也没参加拍球；', ASK),
      B('牛牛没参加跳绳。一个「是」都没有！', '牛牛，没参加跳绳。哎呀，一个，是，都没有！', { pause: 0.3 })
    ],
    els: cat([lbl(480, 192, '谁参加哪一项？', RED, [0, 0], { size: 50 })], condB([[1, 0], [2, 0], [3, 0]], []), TB.all([0, 0.2]),
      TB.ms('x03 x13 x23', [1, '都没'], 0.2), TB.ms('x10', [2, '跳绳']), TB.ms('x12', [2, '拍球']), TB.ms('x20', [3, '跳绳']),
      [lbl(480, 640, '一个「是」都没有！', RED, [3, '一个'], { size: 58 })])
  })
  S.push({
    tag: '第一招 | 只剩一格就打勾',
    beats: [
      B('别怕！跑步这一列，只剩贝贝，打勾！', '别怕！跑步这一列，只剩贝贝，打勾！', UP),
      B('丁丁这一行，只剩踢毽，打勾！', '丁丁这一行，只剩踢毽，打勾！', UP),
      B('牛牛只剩拍球，田田就是跳绳！', '牛牛，只剩拍球；田田，就是跳绳！', HIT)
    ],
    els: cat(TB.all(0), [TB.hlC(3, [0, '跑步'], [1, 0]), TB.hlR(1, [1, 0], [2, 0]), TB.hlR(2, [2, 0], [2, '田田']), TB.hlR(0, [2, '田田'], [2, 99])],
      TB.ms('x03 x13 x23 x10 x12 x20', 0), [TB.m('v', 3, 3, [0, '打勾'])], TB.ms('x30 x31 x32', [0, '打勾', 0.45], 0.12), [TB.m('v', 1, 1, [1, '打勾'])], TB.ms('x01 x21', [1, '打勾', 0.45], 0.12),
      [TB.m('v', 2, 2, [2, '只剩']), TB.m('x', 0, 2, [2, '只剩', 0.3]), TB.m('v', 0, 0, [2, '就是'])],
      [['贝贝：跑步', [0, '打勾']], ['丁丁：踢毽', [1, '打勾']], ['牛牛：拍球', [2, '只剩']], ['田田：跳绳', [2, '就是']]].map(function (q, i) { return node(480, 260 + i * 105, 520, q[0], BLUE, q[1], { size: 56 }) }),
      [stamp(480, 740, '全推出来了', [2, '就是', 0.7])])
  })

  /* ---------- 9 第一招 你来试 ---------- */
  var TC = table({ x: 960, y: 185, hw: 200, cw: 165, hh: 80, rh: 105, rows: ['阿普', '小月', '宝宝', '小青'], cols: ['第一', '第二', '第三', '第四'] })
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('四人跳远。阿普不是第一、第二、第四；', '你来试：四个人比跳远。阿普不是第一，第二，第四；', ASK),
      B('小月不是第一、第四；宝宝不是第一。', '小月不是第一，第四；宝宝不是第一。', ASK),
      B('他们分别得了第几名？', '他们分别得了第几名？', { rate: '-6%', pause: 5 }),
      B('先打叉。阿普只剩第三，打勾！', '先打叉。阿普，只剩第三，打勾！', UP),
      B('第三有人了，小月只剩第二；', '第三有人了，小月，只剩第二；'),
      B('宝宝只剩第四，小青第一，对了！', '宝宝，只剩第四；小青第一，对了！', HIT)
    ],
    els: cat([lbl(480, 200, '四人跳远，没有并列', INK, [0, 0], { size: 48 }), cond(480, 300, 800, '① 阿普不是第一、第二、第四', [0, '阿普'], { size: 48 }), cond(480, 405, 800, '② 小月不是第一、第四', [1, 0], { size: 48 }), cond(480, 510, 800, '③ 宝宝不是第一', [1, '宝宝'], { size: 48 }), lbl(480, 610, '分别是第几名？', RED, [2, 0], { size: 54 })],
      TC.all([0, 0.2]), [think([2, '第几名', 0.7])],
      [TC.hlR(0, [3, '阿普'], [4, 0]), TC.hlC(2, [4, 0], [4, '小月']), TC.hlR(1, [4, '小月'], [5, 0]), TC.hlR(2, [5, 0], [5, '小青']), TC.hlR(3, [5, '小青'], [5, 99])],
      TC.ms('x00 x01 x03 x10 x13 x20', [3, 0.1], 0.1), [TC.m('v', 0, 2, [3, '打勾'])], TC.ms('x12 x22 x32', [4, 0.1], 0.1), [TC.m('v', 1, 1, [4, '只剩'])], TC.ms('x21 x31', [4, '第二', 0.4], 0.15), [TC.m('v', 2, 3, [5, '只剩']), TC.m('x', 3, 3, [5, '只剩', 0.35]), TC.m('v', 3, 0, [5, '第一'])],
      [stamp(960, 800, '小青、小月、阿普、宝宝', [5, '对了'], { size: 58 })])
  })

  /* ---------- 10 第二招：看见别人 ---------- */
  var TD = table({ x: 1000, y: 230, hw: 200, cw: 200, hh: 90, rh: 116, rows: ['田田', '丁丁', '牛牛'], cols: ['一号楼', '二号楼', '三号楼'], col: function (x, y, c, at) { return [lbl(x - 14, y, String(c + 1), RED, at, { font: 'num', size: 52 }), lbl(x + 30, y, '号', INK, at, { size: 42 })] } })
  S.push({
    tag: '第二招 | 看见别人',
    beats: [
      B('第二招：找藏起来的条件！', '第二招：找藏起来的条件！', UP),
      B('牛牛看到他俩，进了 1 号和 3 号楼，', '还记得躲雨吗？牛牛看到他们俩，进了一号和三号楼，'),
      B('那他自己，就只能是 2 号！打勾！', '那他自己，就只能是二号！打勾！', { pitch: '+8Hz', pause: 0.3 }),
      B('丁丁不是 1 号，打叉，只剩 3 号；', '丁丁不是一号，打叉，只剩三号；'),
      B('田田就是 1 号，都找到了！', '田田，就是一号，都找到了！', HIT)
    ],
    els: cat(talk('牛牛', 160, 300, 700, '我看到他俩进了|1 号和 3 号楼', [1, 0], { size: 50, glow: [2, '自己'] }), talk('丁丁', 160, 480, 700, '我进的不是 1 号楼', [1, 0.2], { size: 50, glow: [3, 0] }),
      [node(520, 650, 760, '藏着：牛牛自己在 2 号！', RED, [2, '只能'], { size: 54 })],
      TD.all([1, 0.3]), [TD.hlR(2, [2, '自己'], [3, 0]), TD.hlR(1, [3, 0], [4, 0]), TD.hlR(0, [4, 0], [4, 99])],
      [TD.m('v', 2, 1, [2, '打勾'])], TD.ms('x20 x22 x01 x11', [2, '打勾', 0.4], 0.12), [TD.m('x', 1, 0, [3, '打叉']), TD.m('v', 1, 2, [3, '只剩']), TD.m('x', 0, 2, [3, '只剩', 0.4]), TD.m('v', 0, 0, [4, '就是'])],
      [stamp(1400, 770, '都找到了', [4, '都找'])])
  })

  /* ---------- 11 第二招：说的是两个人 ---------- */
  function stick(x, y, h, c, at, o) { /* 站着的人：只画身子，衣服上色 */
    return svg(x - 70, y - h, 140, h, '<path d="M44 ' + (h - 4) + ' V' + (h * 0.62) + ' M96 ' + (h - 4) + ' V' + (h * 0.62) + '" stroke="' + INK + '" stroke-width="16" stroke-linecap="round"/><path d="M34 ' + h * 0.68 + ' V104 Q70 84 106 104 V' + h * 0.68 + ' Z" fill="' + c + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/><circle cx="70" cy="50" r="38" fill="#f8dcbc" stroke="' + INK + '" stroke-width="5"/><circle cx="57" cy="50" r="4" fill="' + INK + '"/><circle cx="83" cy="50" r="4" fill="' + INK + '"/><path d="M58 64 Q70 74 82 64" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>' + (o || ''), at, { anim: 'pop' })
  }
  var CAP = '<path d="M28 34 Q30 6 70 6 Q110 6 112 34 Z" fill="' + BLUE + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/><path d="M22 36 H118" stroke="' + INK + '" stroke-width="9" stroke-linecap="round"/><circle cx="70" cy="22" r="7" fill="#f7d64a" stroke="' + INK + '" stroke-width="3"/>'
  S.push({
    tag: '第二招 | 说的是两个人',
    beats: [
      B('三种衣服，三种职业：警察、医生、教师。', '三个人，穿三种衣服，是三种职业：警察，医生，教师。', ASK),
      B('穿白衣服的比警察个子矮。', '第一句，穿白衣服的，比警察，个子矮。', ASK),
      B('谁高谁矮，用不上！', '谁高谁矮，用不上！', { pause: 0.2 }),
      B('藏着的是：这是两个不同的人！', '藏着的是：这是，两个不同的人！', { pitch: '+8Hz', pause: 0.2 }),
      B('所以，穿白衣服的，不是警察！', '所以，穿白衣服的，不是警察！', HIT)
    ],
    els: cat([['白', 480], ['黄', 620], ['黑', 760]].map(function (q) { return shirt(q[1], 250, q[0], 120, [0, '三种']) }),
      [node(1060, 250, 200, '警察', BLUE, [0, '警察'], { size: 52 }), node(1280, 250, 200, '医生', BLUE, [0, '医生'], { size: 52 }), node(1500, 250, 200, '教师', BLUE, [0, '教师'], { size: 52 }),
        node(960, 385, 900, '① 穿白衣服的比警察个子矮', INK, [1, 0], { size: 56 }),
        stick(620, 800, 270, '#ffffff', [1, '穿白']), stick(860, 800, 330, '#7fb2e5', [1, '警察'], CAP), lbl(620, 845, '穿白衣服', INK, [1, '穿白'], { size: 42 }), lbl(860, 845, '警察', INK, [1, '警察'], { size: 42 }),
        node(1320, 520, 560, '谁高谁矮', GREY, [2, 0], { size: 54 }), cross(1540, 520, [2, '用不上']),
        node(1320, 640, 560, '是两个不同的人', ORANGE, [3, '两个'], { size: 54 }), flowArrow(1320, 688, 748, [4, 0]), node(1320, 800, 560, '白衣服不是警察', RED, [4, '穿白'], { size: 54 })])
  })

  function shRow(x, y, r, at) { var c = '白黄黑'[r]; return [shirt(x - 60, y, c, 84, at), lbl(x + 42, y, c + '衣服', INK, at, { size: 40 })] }
  function TS(x) { return table({ x: x, y: 200, hw: 230, cw: 190, hh: 90, rh: 116, rows: [0, 1, 2], cols: ['警察', '医生', '教师'], row: shRow }) }
  var TE = TS(1010)
  S.push({
    tag: '第二招 | 说的是两个人',
    beats: [
      B('穿白衣服的，和医生是好朋友：', '第二句，穿白衣服的，和医生是好朋友：', ASK),
      B('也是两个人，白的不是医生，是教师！', '也是两个人，白的不是医生，那就是教师！', UP),
      B('警察借了穿黄衣服的人一支笔：', '第三句，警察，借了穿黄衣服的人一支笔：', ASK),
      B('黄的不是警察，是医生；黑的是警察！', '黄的不是警察，那就是医生；黑的，是警察！', HIT)
    ],
    els: cat([cond(480, 250, 820, '① 白衣服的比警察个子矮', 0, { size: 48 }), cond(480, 360, 820, '② 白衣服的和医生是好朋友', [0, 0.1], { size: 48, glow: [1, 0] }), cond(480, 470, 820, '③ 警察借了黄衣服的人一支笔', [2, 0], { size: 48, glow: [3, 0] }), node(480, 600, 820, '说的都是两个不同的人', ORANGE, [1, '两个'], { size: 52, glow: [3, 0] })],
      TE.all(0), [TE.hlR(0, [1, 0], [2, 0]), TE.hlR(1, [3, 0], [3, '黑的']), TE.hlR(2, [3, '黑的'], [3, 99])],
      [TE.m('x', 0, 0, 0), TE.m('x', 0, 1, [1, '不是']), TE.m('v', 0, 2, [1, '那就'])], TE.ms('x12 x22', [1, '教师', 0.4], 0.15), [TE.m('x', 1, 0, [3, '不是']), TE.m('v', 1, 1, [3, '那就']), TE.m('x', 2, 1, [3, '那就', 0.4]), TE.m('v', 2, 0, [3, '是警察'])],
      [stamp(960, 770, '白教师、黄医生、黑警察', [3, '是警察', 0.5], { size: 58 })])
  })

  /* ---------- 13 第二招 你来试 ---------- */
  var TF = TS(1010)
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('穿黄衣服的和教师是好朋友；', '你来试：穿黄衣服的，和教师是好朋友；', ASK),
      B('医生比穿黄衣服的个子高；', '医生，比穿黄衣服的，个子高；', ASK),
      B('教师借了穿白衣服的人一支笔。', '教师，借了穿白衣服的人一支笔。', ASK),
      B('三个人分别是什么职业？', '三个人，分别是什么职业？', { rate: '-6%', pause: 5 }),
      B('黄的不是教师、不是医生，就是警察！', '黄的，不是教师，也不是医生，那就是警察！', UP),
      B('白的不是教师，是医生；黑的是教师！', '白的不是教师，就是医生；黑的，是教师，对了！', HIT)
    ],
    els: cat([cond(480, 250, 820, '① 黄衣服的和教师是好朋友', [0, '穿黄'], { size: 48, glow: [4, 0] }), cond(480, 360, 820, '② 医生比黄衣服的个子高', [1, 0], { size: 48, glow: [4, '也不是'] }), cond(480, 470, 820, '③ 教师借了白衣服的人一支笔', [2, 0], { size: 48, glow: [5, 0] }), lbl(480, 580, '分别是什么职业？', RED, [3, 0], { size: 54 })],
      TF.all([0, 0.2]), [think([3, '职业', 0.7])],
      [TF.hlR(1, [4, 0], [5, 0]), TF.hlR(0, [5, 0], [5, '黑的']), TF.hlR(2, [5, '黑的'], [5, 99])],
      [TF.m('x', 1, 2, [4, '不是']), TF.m('x', 1, 1, [4, '也不是']), TF.m('v', 1, 0, [4, '那就'])], TF.ms('x00 x20', [4, '那就', 0.4], 0.15), [TF.m('x', 0, 2, [5, '不是']), TF.m('v', 0, 1, [5, '就是']), TF.m('x', 2, 1, [5, '就是', 0.4]), TF.m('v', 2, 2, [5, '是教师#2'])],
      [stamp(960, 780, '白医生、黄警察、黑教师', [5, '对了'], { size: 58 })])
  })

  /* ---------- 14 第二招：两样特征 ---------- */
  var TG = table({ x: 930, y: 185, hw: 200, cw: 175, hh: 140, rh: 96, rows: ['田田', '丁丁', '牛牛', '贝贝'], cols: SHIP, col: imgCol(ship, SHIP) })
  S.push({
    tag: '第二招 | 颜色和大小',
    beats: [
      B('四人坐四艘船，有白有蓝，有大有小。', '四个人，坐四艘船，有白有蓝，有大有小。', ASK),
      B('田田和丁丁坐的，都是蓝色的；', '田田和丁丁坐的，都是蓝色的；', ASK),
      B('丁丁和牛牛坐的，都是大船。', '丁丁和牛牛坐的，都是大船。', { rate: '-6%', pause: 0.3 })
    ],
    els: cat([node(290, 240, 330, '白 / 蓝', BLUE, [0, '有白'], { size: 54 }), node(650, 240, 330, '大 / 小', RED, [0, '有大'], { size: 54 }),
      cond(470, 390, 820, '① 田田和丁丁的都是蓝色的', [1, 0], { size: 48, c: BLUE }), cond(470, 500, 820, '② 丁丁和牛牛的都是大船', [2, 0], { size: 48, c: RED }), lbl(470, 610, '他们分别坐哪艘船？', RED, [2, '都是'], { size: 52 })],
      TG.all([0, 0.1]))
  })
  S.push({
    tag: '第二招 | 颜色和大小',
    beats: [
      B('都是蓝色的：两艘白船，都打叉！', '都是蓝色的，藏着什么？两艘白船，都打叉！', UP),
      B('都是大船：两艘小船，都打叉！', '都是大船：两艘小船，都打叉！', UP),
      B('丁丁只剩大蓝船，打勾！', '丁丁，只剩大蓝船，打勾！'),
      B('田田小蓝船，牛牛大白船，贝贝小白船！', '田田是小蓝船，牛牛是大白船，贝贝，是小白船！', HIT)
    ],
    els: cat([cond(470, 250, 820, '① 田田和丁丁的都是蓝色的', 0, { size: 48, c: BLUE, glow: [0, 0] }), node(470, 345, 820, '→ 两艘白船都打叉', BLUE, [0, '两艘'], { size: 48 }), cond(470, 480, 820, '② 丁丁和牛牛的都是大船', 0, { size: 48, c: RED, glow: [1, 0] }), node(470, 575, 820, '→ 两艘小船都打叉', RED, [1, '两艘'], { size: 48 })],
      TG.all(0), [TG.hlR(0, [0, 0.1], [1, 0]), TG.hlR(1, [0, 0.1], [1, 0]), TG.hlR(1, [1, 0.1], [2, 0]), TG.hlR(2, [1, 0.1], [2, 0]), TG.hlR(1, [2, 0.1], [3, 0]), TG.hlR(0, [3, 0], [3, '牛牛']), TG.hlR(2, [3, '牛牛'], [3, '贝贝']), TG.hlR(3, [3, '贝贝'], [3, 99])],
      TG.ms('x00 x01 x10 x11', [0, '都打叉'], 0.12), TG.ms('x13 x21 x23', [1, '都打叉'], 0.12), [TG.m('v', 1, 2, [2, '打勾'])], TG.ms('x02 x22 x32', [2, '打勾', 0.45], 0.12),
      [TG.m('v', 0, 3, [3, '小蓝']), TG.m('x', 3, 3, [3, '小蓝', 0.35]), TG.m('v', 2, 0, [3, '大白']), TG.m('x', 3, 0, [3, '大白', 0.35]), TG.m('v', 3, 1, [3, '小白'])],
      [stamp(960, 790, '每人一艘，正好', [3, '小白', 0.5])])
  })

  /* ---------- 挑战 ---------- */
  var TH = table({ x: 930, y: 185, hw: 200, cw: 175, hh: 140, rh: 92, rows: ['阿普', '宝宝', '小月', '小青'], cols: HEN, col: imgCol(hen, HEN) })
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('四人分到小鸡玩偶，阿普和小月的都是花的；', '四个人，分到不一样的小鸡玩偶。阿普和小月的，都是花的；', ASK),
      B('宝宝得到的不是母鸡，小月的不是公鸡。', '宝宝得到的，不是母鸡；小月得到的，不是公鸡。', ASK),
      B('用哪一招？他们分别得到什么？', '用哪一招？他们分别得到什么？', { rate: '-6%', pause: 5 }),
      B('「都是花的」：两只黄的打叉，第二招！', '都是花的，藏着，两只黄的，都打叉，用第二招！', UP),
      B('小月不是公鸡，就是花母鸡，阿普花公鸡；', '小月不是公鸡，就是花母鸡；阿普，是花公鸡；'),
      B('宝宝不是母鸡，是黄公鸡；小青黄母鸡！', '宝宝不是母鸡，是黄公鸡；小青，是黄母鸡，对了！', HIT)
    ],
    els: cat([cond(470, 250, 820, '① 阿普和小月的都是花的', [0, '阿普'], { size: 48, glow: [3, 0] }), cond(470, 355, 820, '② 宝宝的不是母鸡', [1, 0], { size: 48, glow: [5, 0] }), cond(470, 460, 820, '③ 小月的不是公鸡', [1, '小月'], { size: 48, glow: [4, 0] }), lbl(470, 570, '用哪一招？分别得到什么？', RED, [2, 0], { size: 52, out: [3, 0] }), node(470, 575, 700, '第二招：找藏起来的条件', RED, [3, '用第二'], { size: 50 })],
      TH.all([0, 0.1]), [think([2, '什么', 0.7])],
      [TH.hlR(2, [4, 0], [4, '阿普']), TH.hlR(0, [4, '阿普'], [5, 0]), TH.hlR(1, [5, 0], [5, '小青']), TH.hlR(3, [5, '小青'], [5, 99])],
      TH.ms('x00 x01 x20 x21', [3, '都打叉'], 0.12), [TH.m('x', 2, 2, [4, '不是']), TH.m('v', 2, 3, [4, '就是'])], TH.ms('x03 x13 x33', [4, '就是', 0.35], 0.1), [TH.m('v', 0, 2, [4, '是花公鸡'])], TH.ms('x12 x32', [4, '是花公鸡', 0.35], 0.1),
      [TH.m('x', 1, 1, [5, '不是']), TH.m('v', 1, 0, [5, '是黄公鸡']), TH.m('x', 3, 0, [5, '是黄公鸡', 0.35]), TH.m('v', 3, 1, [5, '是黄母鸡'])],
      [stamp(960, 790, '每人一只，正好', [5, '对了'])])
  })

  /* ---------- 口诀（讲解页原文） ---------- */
  S.push(chantScene([
    ['人和东西画表格，每行每列一个对；', '口诀：人和东西，画表格，每行每列，一个对；'],
    ['不是打叉是打勾，同行同列都打叉；', '不是，打叉，是，打勾，同行同列，都打叉；'],
    ['藏起的话想一想，说的两人不一样。', '藏起的话，想一想，说的两人，不一样。']
  ]))

  /* ---------- 结尾 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      B('两招都学会了！', '两招都学会了！', UP),
      B('想一想：甲、乙、丙赛跑。', '想一想：甲，乙，丙，三个人赛跑。', ASK),
      B('得第一名的不是甲，得第二名的不是丙，', '得第一名的，不是甲，得第二名的，不是丙，', ASK),
      B('乙看见甲和丙，都在自己前面到了终点。', '乙看见，甲和丙，都在自己前面，到了终点。', ASK),
      B('甲、乙、丙分别得了第几名？', '甲，乙，丙，分别得了第几名？', { rate: '-6%', pause: 1 }),
      B('快去练习纸上试试吧！', '快去练习纸上，试试吧！')
    ],
    els: mapEls(0, true).concat(MX.map(function (x) { return check(x + 285, 680, 0, { sfx: false }) })).concat([
      lbl(420, 755, '第一名不是甲', INK, [2, 0], { size: 46, out: [5, 0] }), lbl(420, 825, '第二名不是丙', INK, [2, '得第二'], { size: 46, out: [5, 0] }),
      lbl(1150, 755, '乙看见甲和丙都在自己前面到终点', INK, [3, 0], { size: 46, out: [5, 0] }), lbl(1150, 830, '分别得了第几名？', RED, [4, 0], { size: 50, out: [5, 0] }),
      { t: 'tape', x: 960, y: 790, s: '快去练习纸上试试吧！', size: 50, at: [5, '练习纸'] }
    ])
  })

  function at(tag) { return S.findIndex(function (s) { return s.tag && s.tag.indexOf(tag) === 0 }) }
  S.splice(at('挑战'), 0, mapScene(2))
  S.splice(at('第二招'), 0, mapScene(1))

  S.cover = {
    tag: null,
    els: [
      { t: 'txt', x: 960, y: 130, s: '奥数 · 比较与代换 · 讲解视频', size: 44, color: GREY, font: 'kai', at: 0 },
      { t: 'tape', x: 960, y: 270, s: '条件推理', size: 130, at: 0 },
      { t: 'txt', x: 960, y: 420, s: '列表格打勾打叉 · 找藏起来的条件', size: 56, color: RED, font: 'kl', at: 0 }
    ].concat(openTable(490, 0)).concat([lbl(960, 900, '「比警察矮」，藏着什么？', BLUE, 0, { size: 54 })])
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
