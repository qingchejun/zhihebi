/**
 * 知识点「B17 立体图形：柱体、锥体和球体」（L1 补充，对照学而思 1 级第 12 讲好方法 1、2、3、6，拆题笔记 docs/xes-1ji/12-有趣的立体图形.md）。
 * 课的类型：concept（认识几样东西，不说「招」）。
 * 变式：①找不同类（柱体 / 锥体 / 球体）②数一数有几个面 ③展开图配立体图形 ④判断题（def: false）。
 * 立体图形全是黑白内联 SVG：棱柱、棱锥用 3D 正投影画，背面的棱画虚线；圆柱、圆锥、球按椭圆画，背面那半圈画虚线。
 * 每个图形包在 <g class="it" data-s="<图形 id>"> 里，自检（check-aoshu-gen.js 的 checkLiti）对照 key 和 data-s 独立重算答案。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var CIRC = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧']
  var ABC = ['A', 'B', 'C', 'D']
  var SW = 1.8
  var DASH = ' stroke-dasharray="3.5 2.5"'

  function f2(x) { return Math.round(x * 100) / 100 }
  function txt(x, y, s, size, extra) {
    return '<text x="' + f2(x) + '" y="' + f2(y) + '" font-size="' + (size || 12) + '" text-anchor="middle"' + (extra || '') + '>' + s + '</text>'
  }
  function line(a, b, dash) {
    return '<line x1="' + f2(a[0]) + '" y1="' + f2(a[1]) + '" x2="' + f2(b[0]) + '" y2="' + f2(b[1]) + '" stroke="#000" stroke-width="' + (dash ? 1.2 : SW) + '" stroke-linecap="round"' + (dash ? DASH : '') + '/>'
  }

  /* ---------------- 图形清单 ---------------- */

  /*
   * cls：zhu 柱体 / zhui 锥体 / qiu 球体；faces：面数；net：展开图里各种形状几个（zk 题按它判）。
   * 名字照学而思：几棱柱、几棱锥按底面是几边形叫。
   */
  var SOLIDS = {
    cube: { name: '正方体', cls: 'zhu', faces: 6, net: { sq: 6 } },
    cuboid: { name: '长方体', cls: 'zhu', faces: 6, net: { rect: 4, sq: 2 } },
    triprism: { name: '三棱柱', cls: 'zhu', faces: 5, net: { tri: 2, rect: 3 } },
    pentprism: { name: '五棱柱', cls: 'zhu', faces: 7, net: { pent: 2, rect: 5 } },
    hexprism: { name: '六棱柱', cls: 'zhu', faces: 8, net: { hex: 2, rect: 6 } },
    cylinder: { name: '圆柱', cls: 'zhu', faces: 3, net: { circle: 2, rect: 1 } },
    cone: { name: '圆锥', cls: 'zhui', faces: 2, net: { circle: 1, sector: 1 } },
    tripyr: { name: '三棱锥', cls: 'zhui', faces: 4, net: { tri: 4 } },
    sqpyr: { name: '四棱锥', cls: 'zhui', faces: 5, net: { sq: 1, tri: 4 } },
    pentpyr: { name: '五棱锥', cls: 'zhui', faces: 6, net: { pent: 1, tri: 5 } },
    sphere: { name: '球', cls: 'qiu', faces: 1, net: null }
  }
  var CLS_NAME = { zhu: '柱体', zhui: '锥体', qiu: '球体' }
  var CLS_WHY = { zhu: '上下一样粗', zhui: '一头尖、一头平', qiu: '圆圆的，能随意滚动' }
  var SHAPE_NAME = { sq: '正方形', rect: '长方形', tri: '三角形', pent: '五边形', hex: '六边形', circle: '圆', sector: '扇形' }

  /* ---------------- 3D 正投影 ---------------- */

  var YAW = -32 * Math.PI / 180
  var PITCH = 22 * Math.PI / 180

  function rot(p, yaw, pitch) {
    var cy = Math.cos(yaw), sy = Math.sin(yaw)
    var x = p[0] * cy + p[2] * sy, z = -p[0] * sy + p[2] * cy, y = p[1]
    var cp = Math.cos(pitch), sp = Math.sin(pitch)
    return [x, y * cp - z * sp, y * sp + z * cp]
  }
  function vsub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]] }
  function vcross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]] }
  function vdot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] }
  function centroid(P) {
    var c = [0, 0, 0]
    P.forEach(function (p) { c[0] += p[0]; c[1] += p[1]; c[2] += p[2] })
    return [c[0] / P.length, c[1] / P.length, c[2] / P.length]
  }

  /* 凸多面体：看得见的面（法线朝人）上的棱画实线，两边的面都看不见的棱画虚线 */
  function polyhedronSVG(V, F, yaw, pitch, box) {
    var R = V.map(function (p) { return rot(p, yaw, pitch) })
    var C = centroid(R)
    var vis = F.map(function (f) {
      var n = vcross(vsub(R[f[1]], R[f[0]]), vsub(R[f[2]], R[f[0]]))
      var fc = centroid(f.map(function (i) { return R[i] }))
      if (vdot(n, vsub(fc, C)) < 0) n = [-n[0], -n[1], -n[2]]
      return n[2] > 1e-6
    })
    var E = {}
    F.forEach(function (f, fi) {
      for (var i = 0; i < f.length; i++) {
        var a = f[i], b = f[(i + 1) % f.length]
        var k = Math.min(a, b) + '-' + Math.max(a, b)
        E[k] = E[k] || { a: a, b: b, vis: false }
        if (vis[fi]) E[k].vis = true
      }
    })
    var S = fit(R.map(function (p) { return [p[0], -p[1]] }), box)
    var dashed = [], solid = []
    Object.keys(E).forEach(function (k) {
      var e = E[k]
      ;(e.vis ? solid : dashed).push(line(S[e.a], S[e.b], !e.vis))
    })
    return dashed.join('') + solid.join('')
  }

  /* 把投影后的点缩放、居中到 box = [x, y, w, h] */
  function fit(P, box) {
    var xs = P.map(function (p) { return p[0] }), ys = P.map(function (p) { return p[1] })
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys)
    var k = Math.min(box[2] / (x1 - x0 || 1), box[3] / (y1 - y0 || 1))
    var ox = box[0] + (box[2] - (x1 - x0) * k) / 2 - x0 * k
    var oy = box[1] + (box[3] - (y1 - y0) * k) / 2 - y0 * k
    return P.map(function (p) { return [ox + p[0] * k, oy + p[1] * k] })
  }

  function ngon(n, r, a0) {
    var P = []
    for (var i = 0; i < n; i++) {
      var a = a0 + i * 2 * Math.PI / n
      P.push([r * Math.cos(a), r * Math.sin(a)])
    }
    return P
  }
  /* 棱柱：底面多边形 B（二维），高 h；lying=true 时横躺（轴沿左右） */
  function prism(B, h, lying) {
    var n = B.length, V = []
    B.forEach(function (p) { V.push(lying ? [-h / 2, p[1], p[0]] : [p[0], -h / 2, p[1]]) })
    B.forEach(function (p) { V.push(lying ? [h / 2, p[1], p[0]] : [p[0], h / 2, p[1]]) })
    var F = [[], []]
    for (var i = 0; i < n; i++) { F[0].push(i); F[1].push(n + i) }
    for (var j = 0; j < n; j++) F.push([j, (j + 1) % n, n + (j + 1) % n, n + j])
    return { V: V, F: F }
  }
  function pyramid(B, h) {
    var n = B.length, V = []
    B.forEach(function (p) { V.push([p[0], -h / 2, p[1]]) })
    V.push([0, h / 2, 0])
    var F = [B.map(function (p, i) { return i })]
    for (var j = 0; j < n; j++) F.push([j, (j + 1) % n, n])
    return { V: V, F: F }
  }

  /* ---------------- 曲面立体（二维椭圆画法） ---------------- */

  var K_ELL = 0.34 // 水平的圆看过去变成椭圆，扁的程度

  function ellArc(cx, cy, rx, ry, t0, t1, dash) {
    /* 参数角 t：x = cx + rx cos t，y = cy + ry sin t（y 向下，sin t > 0 是前半圈） */
    var p0 = [cx + rx * Math.cos(t0), cy + ry * Math.sin(t0)], p1 = [cx + rx * Math.cos(t1), cy + ry * Math.sin(t1)]
    var large = Math.abs(t1 - t0) > Math.PI ? 1 : 0
    var sweep = t1 > t0 ? 1 : 0
    return '<path d="M' + f2(p0[0]) + ' ' + f2(p0[1]) + ' A' + f2(rx) + ' ' + f2(ry) + ' 0 ' + large + ' ' + sweep + ' ' + f2(p1[0]) + ' ' + f2(p1[1]) + '" fill="none" stroke="#000" stroke-width="' + (dash ? 1.2 : SW) + '"' + (dash ? DASH : '') + '/>'
  }
  function ellFull(cx, cy, rx, ry) {
    return '<ellipse cx="' + f2(cx) + '" cy="' + f2(cy) + '" rx="' + f2(rx) + '" ry="' + f2(ry) + '" fill="none" stroke="#000" stroke-width="' + SW + '"/>'
  }

  function cylinderSVG(o, box) {
    var cx = box[0] + box[2] / 2
    if (o.lying) {
      /* 横躺：轴左右，右端的圆面看得见；左端只看得见左半圈 */
      var L = Math.min(box[2] * 0.95, box[3] * 1.9), r = Math.min(box[3] * 0.42, L * 0.3)
      var ry = r, rx = r * K_ELL * 1.1
      var cy = box[1] + box[3] / 2
      var xl = cx - L / 2 + rx, xr = cx + L / 2 - rx
      return ellArc(xl, cy, rx, ry, -Math.PI / 2, Math.PI / 2, true) + arcV(xl, cy, rx, ry) +
        line([xl, cy - ry], [xr, cy - ry]) + line([xl, cy + ry], [xr, cy + ry]) + ellFull(xr, cy, rx, ry)
    }
    var w = Math.min(box[2] * 0.7, box[3] * (o.flat ? 1.1 : 0.66)), rx2 = w / 2, ry2 = rx2 * K_ELL
    var H = Math.min(box[3] - 2 * ry2, o.flat ? w * 0.45 : box[3])
    var top = box[1] + (box[3] - H - 2 * ry2) / 2 + ry2, bot = top + H
    return ellArc(cx, bot, rx2, ry2, Math.PI, 2 * Math.PI, true) + ellArc(cx, bot, rx2, ry2, 0, Math.PI, false) +
      line([cx - rx2, top], [cx - rx2, bot]) + line([cx + rx2, top], [cx + rx2, bot]) + ellFull(cx, top, rx2, ry2)
  }
  /* 竖着的椭圆左半圈（实线） */
  function arcV(cx, cy, rx, ry) {
    return ellArc(cx, cy, rx, ry, Math.PI / 2, 3 * Math.PI / 2, false)
  }

  function coneSVG(o, box) {
    var cx = box[0] + box[2] / 2
    var rx = Math.min(box[2] * 0.38, box[3] * 0.42), ry = rx * K_ELL
    var H = box[3] - ry - 2
    var apex = [cx, box[1] + 1], cy = apex[1] + H
    /* 从顶点到底面椭圆的切点：sin t = -ry / H（推导见拆题笔记） */
    var st = -ry / H, ct = Math.sqrt(1 - st * st)
    var tR = Math.atan2(st, ct), tL = Math.PI - tR
    var pR = [cx + rx * ct, cy + ry * st], pL = [cx - rx * ct, cy + ry * st]
    return ellArc(cx, cy, rx, ry, tL, tR + 2 * Math.PI, true) + ellArc(cx, cy, rx, ry, tR, tL, false) +
      line(apex, pR) + line(apex, pL)
  }

  function sphereSVG(o, box) {
    var cx = box[0] + box[2] / 2, cy = box[1] + box[3] / 2
    var r = Math.min(box[2], box[3]) * 0.44
    return '<circle cx="' + f2(cx) + '" cy="' + f2(cy) + '" r="' + f2(r) + '" fill="none" stroke="#000" stroke-width="' + SW + '"/>' +
      ellArc(cx, cy, r, r * K_ELL, Math.PI, 2 * Math.PI, true) + ellArc(cx, cy, r, r * K_ELL, 0, Math.PI, false)
  }

  /* ---------------- 一个立体图形 → SVG 片段 ---------------- */

  /* 图形的样子：{ s: 图形 id, lying?, flat?, tall? }；box = [x, y, w, h] */
  function solidSVG(o, box) {
    var s = o.s
    if (s === 'cylinder') return cylinderSVG(o, box)
    if (s === 'cone') return coneSVG(o, box)
    if (s === 'sphere') return sphereSVG(o, box)
    var M
    if (s === 'cube') M = prism([[-1, -1], [1, -1], [1, 1], [-1, 1]], 2, false)
    else if (s === 'cuboid') M = o.tall ? prism([[-0.8, -0.7], [0.8, -0.7], [0.8, 0.7], [-0.8, 0.7]], 3, false)
      : prism([[-1.7, -0.8], [1.7, -0.8], [1.7, 0.8], [-1.7, 0.8]], 1.2, false)
    else if (s === 'triprism') M = o.lying ? prism([[0, 1.0], [-1.15, -0.8], [1.15, -0.8]], 3.6, true) : prism(ngon(3, 1.1, Math.PI / 2 + 0.4), 2.6, false)
    else if (s === 'pentprism') M = prism(ngon(5, 1.1, 0.3), 2.2, false)
    else if (s === 'hexprism') M = prism(ngon(6, 1.1, 0.25), 2.2, false)
    else if (s === 'tripyr') M = pyramid(ngon(3, 1.25, 1.2), 2.4)
    else if (s === 'sqpyr') M = pyramid([[-1, -1], [1, -1], [1, 1], [-1, 1]], 2.4)
    else if (s === 'pentpyr') M = pyramid(ngon(5, 1.2, 0.3), 2.4)
    /* 躺着的三棱柱像帐篷：转大一点，看得见一头的三角形 */
    if (s === 'triprism' && o.lying) return polyhedronSVG(M.V, M.F, 35 * Math.PI / 180, 18 * Math.PI / 180, box)
    return polyhedronSVG(M.V, M.F, YAW, PITCH, box)
  }

  /* 一排立体图形，下面写编号（和名字） */
  function rowSVG(items, opt) {
    opt = opt || {}
    var CW = 74, CH = 70
    var lab = opt.labels || CIRC
    var H = CH + 16 + (opt.names ? 14 : 0)
    var W = items.length * CW
    var p = ['<svg class="' + (opt.cls || 'fig-big fig-mid') + '" viewBox="0 0 ' + W + ' ' + H + '" width="' + f2(W * 1.5) + '" height="' + f2(H * 1.5) + '">']
    items.forEach(function (o, i) {
      var ox = i * CW
      p.push('<g class="it" data-s="' + o.s + '">' + solidSVG(o, [ox + 12, 6, CW - 24, CH - 10]) + '</g>')
      if (opt.names) p.push(txt(ox + CW / 2, CH + 12, SOLIDS[o.s].name, 11))
      p.push(txt(ox + CW / 2, H - 4, lab[i], 13))
    })
    p.push('</svg>')
    return p.join('')
  }

  /* ---------------- 展开图（平面） ---------------- */

  function rectP(x, y, w, h) { return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]] }
  function polyStr(P) {
    return '<polygon points="' + P.map(function (p) { return f2(p[0]) + ',' + f2(p[1]) }).join(' ') + '" fill="none" stroke="#000" stroke-width="1.5" stroke-linejoin="round"/>'
  }
  function circ(cx, cy, r) { return '<circle cx="' + f2(cx) + '" cy="' + f2(cy) + '" r="' + f2(r) + '" fill="none" stroke="#000" stroke-width="1.5"/>' }

  /* 返回 { w, h, html }：坐标从 (0,0) 开始 */
  function netShape(s) {
    var p = []
    var u = 14
    if (s === 'cube' || s === 'cuboid') {
      var a = u, b = s === 'cube' ? u : u * 1.9, c = u // 正方体全是 u；长方体：前后左右是 b×c 长方形，上下 b×a
      /* 1-4-1：中间一排 [a, b, a, b] 宽，高 c；上下各一块接在第二块 */
      var xs = [0, a, a + b, a + b + a]
      var ws = [a, b, a, b]
      for (var i = 0; i < 4; i++) p.push(polyStr(rectP(xs[i], a, ws[i], c)))
      p.push(polyStr(rectP(a, 0, b, a)))
      p.push(polyStr(rectP(a, a + c, b, a)))
      return { w: 2 * a + 2 * b, h: 2 * a + c, html: p.join('') }
    }
    if (s === 'triprism') {
      var rw = u * 1.15, rh = u * 2
      for (var j = 0; j < 3; j++) p.push(polyStr(rectP(j * rw, rw * 0.87, rw, rh)))
      var t = rw * 0.87
      p.push(polyStr([[rw, t], [2 * rw, t], [1.5 * rw, 0]]))
      p.push(polyStr([[rw, t + rh], [2 * rw, t + rh], [1.5 * rw, 2 * t + rh]]))
      return { w: 3 * rw, h: 2 * t + rh, html: p.join('') }
    }
    if (s === 'sqpyr') {
      var q = u * 1.4, hh = q * 1.05
      p.push(polyStr(rectP(hh, hh, q, q)))
      p.push(polyStr([[hh, hh], [hh + q, hh], [hh + q / 2, 0]]))
      p.push(polyStr([[hh, hh + q], [hh + q, hh + q], [hh + q / 2, 2 * hh + q]]))
      p.push(polyStr([[hh, hh], [hh, hh + q], [0, hh + q / 2]]))
      p.push(polyStr([[hh + q, hh], [hh + q, hh + q], [2 * hh + q, hh + q / 2]]))
      return { w: 2 * hh + q, h: 2 * hh + q, html: p.join('') }
    }
    if (s === 'tripyr') {
      var L = u * 3.6, H = L * 0.866
      var A = [L / 2, 0], B = [0, H], C = [L, H]
      var mAB = [L / 4, H / 2], mAC = [3 * L / 4, H / 2], mBC = [L / 2, H]
      p.push(polyStr([A, B, C]))
      p.push(polyStr([mAB, mAC, mBC]))
      return { w: L, h: H, html: p.join('') }
    }
    if (s === 'cylinder') {
      var r = u * 0.8, rw2 = 2 * Math.PI * r * 0.75, rh2 = u * 1.8
      var cxx = rw2 / 2
      p.push(circ(cxx, r, r))
      p.push(polyStr(rectP(0, 2 * r, rw2, rh2)))
      p.push(circ(cxx, 3 * r + rh2, r))
      return { w: rw2, h: 4 * r + rh2, html: p.join('') }
    }
    if (s === 'cone') {
      var R = u * 2.4, span = 120 * Math.PI / 180, r3 = u * 0.8
      var a0 = Math.PI / 2 - span / 2, a1 = Math.PI / 2 + span / 2
      var O = [R * Math.sin(span / 2), 0]
      var P0 = [O[0] + R * Math.cos(a0), R * Math.sin(a0)], P1 = [O[0] + R * Math.cos(a1), R * Math.sin(a1)]
      p.push('<path d="M' + f2(O[0]) + ' 0 L' + f2(P0[0]) + ' ' + f2(P0[1]) + ' A' + f2(R) + ' ' + f2(R) + ' 0 0 1 ' + f2(P1[0]) + ' ' + f2(P1[1]) + ' Z" fill="none" stroke="#000" stroke-width="1.5" stroke-linejoin="round"/>')
      p.push(circ(O[0], R + r3, r3))
      return { w: 2 * O[0], h: R + 2 * r3, html: p.join('') }
    }
    return null
  }
  var NET_OK = ['cube', 'cuboid', 'triprism', 'sqpyr', 'tripyr', 'cylinder', 'cone']

  /* 把展开图缩放进 box */
  function netInBox(s, box) {
    var n = netShape(s)
    var k = Math.min(box[2] / n.w, box[3] / n.h)
    var ox = box[0] + (box[2] - n.w * k) / 2, oy = box[1] + (box[3] - n.h * k) / 2
    return '<g transform="translate(' + f2(ox) + ' ' + f2(oy) + ') scale(' + f2(k) + ')">' + n.html.replace(/stroke-width="1.5"/g, 'stroke-width="' + f2(1.5 / k) + '"') + '</g>'
  }

  /* ---------------- 变式①：找不同类 ---------------- */

  var POOL = {
    L1: { zhu: [{ s: 'cube' }, { s: 'cuboid' }, { s: 'cylinder' }, { s: 'triprism' }], zhui: [{ s: 'cone' }, { s: 'sqpyr' }], qiu: [{ s: 'sphere' }] },
    L2: {
      zhu: [{ s: 'cube' }, { s: 'cuboid' }, { s: 'cuboid', tall: true }, { s: 'cylinder' }, { s: 'cylinder', lying: true }, { s: 'cylinder', flat: true }, { s: 'triprism' }, { s: 'hexprism' }],
      zhui: [{ s: 'cone' }, { s: 'sqpyr' }, { s: 'tripyr' }],
      qiu: [{ s: 'sphere' }]
    },
    L3: {
      zhu: [{ s: 'cube' }, { s: 'cuboid', tall: true }, { s: 'cylinder', lying: true }, { s: 'cylinder', flat: true }, { s: 'triprism' }, { s: 'triprism', lying: true }, { s: 'pentprism' }, { s: 'hexprism' }],
      zhui: [{ s: 'cone' }, { s: 'sqpyr' }, { s: 'tripyr' }, { s: 'pentpyr' }],
      qiu: [{ s: 'sphere' }]
    }
  }
  function oKey(o) { return o.s + (o.lying ? 'L' : '') + (o.flat ? 'F' : '') + (o.tall ? 'T' : '') }

  function genFenlei(s) {
    var d = s.difficulty || 'L1'
    var n = d === 'L1' ? 4 : 5
    var pool = POOL[d]
    /* 大部分是哪一类、混进来的是哪一类：球只有一种样子，只当混进来的 */
    var major = U.pick(['zhu', 'zhu', 'zhui'])
    if (major === 'zhui' && d === 'L1') return null // 入门锥体只有两种样子，凑不出 3 个不同的
    var odd = U.pick(['zhu', 'zhui', 'qiu'].filter(function (c) { return c !== major }))
    var mm = U.shuffled(pool[major]).slice(0, n - 1)
    if (mm.length < n - 1) return null
    /* 挑战：混进来的和大多数「长得像」（躺着的三棱柱混在锥体里、三棱锥混在柱体里） */
    var oo = U.pick(pool[odd])
    if (d === 'L3' && odd === 'qiu') return null
    var items = mm.concat([oo])
    var keys = {}
    for (var i = 0; i < items.length; i++) { if (keys[oKey(items[i])]) return null; keys[oKey(items[i])] = 1 }
    items = U.shuffled(items)
    var at = items.indexOf(oo)
    var ans = CIRC[at] + '，' + CLS_NAME[SOLIDS[oo.s].cls]
    var stem = '下面的立体图形中，哪一个和其他的不是同一类？它是什么体？'
    var look = items.map(function (o, i) {
      return CIRC[i] + ' ' + SOLIDS[o.s].name + (o.lying ? '（躺着）' : '') + '，' + CLS_WHY[SOLIDS[o.s].cls] + '，是' + CLS_NAME[SOLIDS[o.s].cls]
    }).join('；')
    var trap = items.some(function (o) { return o.lying }) ? '躺着的圆柱、三棱柱还是柱体：把它竖起来看，上下一样粗。' :
      items.some(function (o) { return o.s === 'cube' || o.s === 'cuboid' }) ? '正方体、长方体上下一样粗，也是柱体（四棱柱）。' : '锥体不管底面是圆、三角形还是四边形，都是一头尖、一头平。'
    return {
      topic: 'liti',
      variant: 'fenlei',
      stem: stem,
      stemHTML: stem + '<div>' + rowSVG(items) + '</div>',
      answer: ans,
      unit: '',
      ansLabel: '答：',
      ansSuffix: '',
      ansFields: ['不同类的是', '它是'],
      solution: [
        { tag: '想一想', text: '柱体上下一样粗，锥体一头尖、一头平，球体能随意滚动。一个个看是哪一类。' },
        { tag: '看一看', text: look + '。' },
        { tag: '小心陷阱', text: trap },
        { tag: '答', text: '不同类的是 ' + CIRC[at] + '，它是' + CLS_NAME[SOLIDS[oo.s].cls] + '。' }
      ],
      theme: major + odd,
      key: 'fl:' + d + ':' + items.map(oKey).join(',')
    }
  }

  /* ---------------- 变式②：数一数有几个面 ---------------- */

  var MIAN_POOL = {
    L1: ['cube', 'cuboid', 'cylinder', 'cone', 'sphere', 'triprism'],
    L2: ['cube', 'cuboid', 'cylinder', 'cone', 'triprism', 'sqpyr', 'tripyr'],
    L3: ['triprism', 'sqpyr', 'tripyr', 'pentprism', 'hexprism', 'pentpyr', 'cylinder', 'cone']
  }
  function faceWhy(sid) {
    var o = SOLIDS[sid]
    if (sid === 'sphere') return '球只有 1 个弯弯的面'
    if (sid === 'cylinder') return '圆柱上下 2 个圆 + 1 个弯弯的侧面 = 3 个面'
    if (sid === 'cone') return '圆锥 1 个圆 + 1 个弯弯的侧面 = 2 个面'
    if (sid === 'cube' || sid === 'cuboid') return o.name + '上下 2 个 + 前后左右 4 个 = 6 个面'
    var m = o.cls === 'zhu' ? o.faces - 2 : o.faces - 1
    return o.name + (o.cls === 'zhu' ? '：上下 2 个底面 + ' + m + ' 个侧面 = ' : '：1 个底面 + ' + m + ' 个侧面 = ') + o.faces + ' 个面'
  }

  function genShumian(s) {
    var d = s.difficulty || 'L1'
    var pool = MIAN_POOL[d]
    var ids = U.shuffled(pool).slice(0, 3)
    var counts = ids.map(function (k) { return SOLIDS[k].faces })
    /* 送分题下限：三个面数不能都一样；挑战至少一个要用「底面几边形」来数 */
    if (counts[0] === counts[1] && counts[1] === counts[2]) return null
    if (d === 'L3' && !ids.some(function (k) { return /pent|hex/.test(k) })) return null
    if (d === 'L1' && ids.indexOf('sphere') >= 0 && ids.indexOf('cone') >= 0) return null
    var items = ids.map(function (k) { return { s: k } })
    var ans = ids.map(function (k, i) { return CIRC[i] + ' ' + SOLIDS[k].faces + ' 个' }).join('；')
    var stem = '下面的立体图形各有几个面？'
    return {
      topic: 'liti',
      variant: 'shumian',
      stem: stem,
      stemHTML: stem + '<div>' + rowSVG(items, { names: true }) + '</div>',
      answer: ans,
      unit: '',
      ansLabel: '答：',
      ansSuffix: '',
      ansFields: ids.map(function (k, i) { return CIRC[i] }),
      solution: [
        { tag: '想一想', text: '柱体：上下 2 个底面，再加侧面；锥体：下面 1 个底面，再加侧面。几棱柱、几棱锥就有几个侧面。' },
        { tag: '数一数', text: ids.map(function (k, i) { return CIRC[i] + ' ' + faceWhy(k) }).join('；') + '。' },
        { tag: '小心陷阱', text: '看不见的面（背面、底面）也要数上，虚线就是藏在后面的棱。' },
        { tag: '答', text: ans + '。' }
      ],
      key: 'sm:' + d + ':' + ids.join(',')
    }
  }

  /* ---------------- 变式③：展开图配立体图形 ---------------- */

  function sigOf(sid) {
    var n = SOLIDS[sid].net
    return Object.keys(n).sort().map(function (k) { return k + n[k] }).join('')
  }
  function netWords(sid) {
    var n = SOLIDS[sid].net
    return Object.keys(n).map(function (k) { return n[k] + ' 个' + SHAPE_NAME[k] }).join('、')
  }
  var CONFUSE = { cylinder: ['cone'], cone: ['cylinder', 'sqpyr'], cube: ['cuboid', 'sqpyr'], cuboid: ['cube', 'triprism'], triprism: ['tripyr', 'cuboid'], tripyr: ['triprism', 'sqpyr'], sqpyr: ['tripyr', 'cube'] }

  function genZhankai(s) {
    var d = s.difficulty || 'L1'
    var n = d === 'L1' ? 3 : 4
    var pool = d === 'L1' ? ['cube', 'cylinder', 'cone', 'sqpyr', 'triprism'] : NET_OK
    var right = U.pick(pool)
    var others = pool.filter(function (k) { return k !== right })
    var opts = [right]
    if (d !== 'L1') {
      var cf = CONFUSE[right].filter(function (k) { return pool.indexOf(k) >= 0 })
      opts.push(U.pick(cf))
    }
    var rest = U.shuffled(others.filter(function (k) { return opts.indexOf(k) < 0 }))
    while (opts.length < n) opts.push(rest.shift())
    opts = U.shuffled(opts)
    /* 答案唯一：只有一个选项的面和展开图对得上 */
    var hit = opts.filter(function (k) { return sigOf(k) === sigOf(right) })
    if (hit.length !== 1) return null
    var at = opts.indexOf(right)
    var reverse = d === 'L3' && U.rand() < 0.5
    var stem, fig
    var NW = 74, NH = 70
    if (!reverse) {
      stem = '左边的展开图能围成右边哪一个立体图形？'
      var W = NW * (n + 1) + 10, H = NH + 16
      var p = ['<svg class="fig-big fig-mid" viewBox="0 0 ' + W + ' ' + H + '" width="' + f2(W * 1.5) + '" height="' + f2(H * 1.5) + '">']
      p.push('<g class="net" data-s="' + right + '">' + netInBox(right, [6, 4, NW - 12, NH - 4]) + '</g>')
      p.push('<line x1="' + (NW + 5) + '" y1="6" x2="' + (NW + 5) + '" y2="' + (H - 6) + '" stroke="#000" stroke-width="0.8" stroke-dasharray="2 2"/>')
      opts.forEach(function (k, i) {
        var ox = NW + 10 + i * NW
        p.push('<g class="it" data-s="' + k + '">' + solidSVG({ s: k }, [ox + 12, 6, NW - 24, NH - 10]) + '</g>')
        p.push(txt(ox + NW / 2, H - 4, ABC[i], 13))
      })
      p.push('</svg>')
      fig = p.join('')
    } else {
      stem = '左边的立体图形，剪开铺平是右边哪一个展开图？'
      var W2 = NW * (n + 1) + 10, H2 = NH + 16
      var q = ['<svg class="fig-big fig-mid" viewBox="0 0 ' + W2 + ' ' + H2 + '" width="' + f2(W2 * 1.5) + '" height="' + f2(H2 * 1.5) + '">']
      q.push('<g class="net-solid" data-s="' + right + '">' + solidSVG({ s: right }, [12, 6, NW - 24, NH - 10]) + '</g>')
      q.push('<line x1="' + (NW + 5) + '" y1="6" x2="' + (NW + 5) + '" y2="' + (H2 - 6) + '" stroke="#000" stroke-width="0.8" stroke-dasharray="2 2"/>')
      opts.forEach(function (k, i) {
        var ox = NW + 10 + i * NW
        q.push('<g class="it" data-s="' + k + '">' + netInBox(k, [ox + 6, 4, NW - 12, NH - 4]) + '</g>')
        q.push(txt(ox + NW / 2, H2 - 4, ABC[i], 13))
      })
      q.push('</svg>')
      fig = q.join('')
    }
    var ans = ABC[at]
    var look = opts.map(function (k, i) { return ABC[i] + ' ' + SOLIDS[k].name + '：' + netWords(k) }).join('；')
    var trapTxt = {
      cylinder: '圆锥的展开图里也有圆，但侧面是扇形，不是长方形。',
      cone: '圆柱的展开图有 2 个圆、侧面是长方形；圆锥只有 1 个圆，侧面是扇形。',
      cube: '长方体的展开图里有长长的长方形；正方体 6 个面都是一样大的正方形。',
      cuboid: '正方体 6 个面都是正方形；这个展开图里有长方形，是长方体。',
      triprism: '三棱柱有 2 个三角形、3 个长方形；三棱锥全是三角形。',
      tripyr: '三棱锥 4 个面全是三角形，没有长方形。',
      sqpyr: '四棱锥 1 个正方形 + 4 个三角形；三棱锥没有正方形。'
    }[right]
    return {
      topic: 'liti',
      variant: 'zhankai',
      stem: stem,
      stemHTML: stem + '<div>' + fig + '</div>',
      answer: ans,
      unit: '',
      ansLabel: '答：是',
      ansSuffix: '。',
      workLabel: '数一数',
      solution: [
        { tag: '想一想', text: '展开图上的面，就是立体图形的面：数一数有哪些形状、各几个，和立体图形对一对。' },
        { tag: '数一数', text: (reverse ? '这个立体图形是' + SOLIDS[right].name + '，' : '展开图有') + netWords(right) + '。' + look + '。' },
        { tag: '小心陷阱', text: trapTxt },
        { tag: '答', text: '是 ' + ans + '（' + SOLIDS[right].name + '）。' }
      ],
      theme: right,
      key: 'zk:' + d + ':' + (reverse ? 'r' : 'n') + ':' + right + ':' + opts.join(',')
    }
  }

  /* ---------------- 变式④：判断题 ---------------- */

  /*
   * 句子：{ id, text, ok }。id 编码了判断依据（自检照 id 独立重算）：
   *   n:<图形>:<面数>  「X 有 N 个面」；c:<图形>:<类>  「X 是 Y 体」；
   *   k:<图形>:<形状>:<个数>  「X 的展开图里有 N 个某形」；f:<编号>  概念句（真假写在 FACTS 里）。
   */
  var FACTS = [
    { t: '圆和球是一样的图形。', ok: false, why: '圆是平平的平面图形，球是立体图形' },
    { t: '正方形和正方体是一样的图形。', ok: false, why: '正方形是平面图形，正方体是立体图形，它的每个面才是正方形' },
    { t: '圆柱和圆柱体是同一种立体图形。', ok: true, why: '圆柱就是圆柱体的简称' },
    { t: '球和球体是同一种立体图形。', ok: true, why: '球就是球体的简称' },
    { t: '正方体的 6 个面都是正方形。', ok: true, why: '正方体 6 个面是一样大的正方形' },
    { t: '球放在桌上能随意滚动。', ok: true, why: '球圆圆的，往哪边都能滚' },
    { t: '圆柱躺下来，就不是柱体了。', ok: false, why: '躺着、竖着都是圆柱，上下一样粗，是柱体' },
    { t: '长方体可能有 2 个面是正方形。', ok: true, why: '有的长方体两头是正方形，其余 4 个面是长方形' },
    { t: '锥体一头尖、一头平。', ok: true, why: '锥体就是一头尖、一头平' },
    { t: '正方体和长方体都是柱体。', ok: true, why: '它们上下一样粗，是四棱柱' }
  ]
  var PD_SOLIDS = { L1: ['cube', 'cylinder', 'cone', 'sphere'], L2: ['cube', 'cuboid', 'cylinder', 'cone', 'triprism', 'sqpyr'], L3: ['cylinder', 'cone', 'triprism', 'tripyr', 'sqpyr', 'hexprism', 'pentpyr'] }

  function stmt(d) {
    var kind = d === 'L1' ? U.pick(['n', 'c', 'f', 'f']) : U.pick(['n', 'c', 'k', 'f'])
    if (kind === 'f') {
      var i = U.randInt(0, FACTS.length - 1)
      return { id: 'f:' + i, text: FACTS[i].t, ok: FACTS[i].ok, why: FACTS[i].why }
    }
    var sid = U.pick(PD_SOLIDS[d])
    var o = SOLIDS[sid]
    if (kind === 'n') {
      var nn = o.faces + U.pick([0, 0, 1, -1, 2])
      if (nn < 1) return null
      return { id: 'n:' + sid + ':' + nn, text: o.name + '有 ' + nn + ' 个面。', ok: nn === o.faces, why: faceWhy(sid) }
    }
    if (kind === 'c') {
      var c = U.pick(['zhu', 'zhui', 'qiu'].filter(function (x) { return x !== o.cls }).concat([o.cls, o.cls]))
      return { id: 'c:' + sid + ':' + c, text: o.name + '是' + CLS_NAME[c] + '。', ok: c === o.cls, why: o.name + CLS_WHY[o.cls] + '，是' + CLS_NAME[o.cls] }
    }
    if (!o.net) return null
    var shapes = Object.keys(o.net)
    var sh = U.pick(shapes.concat(['circle', 'tri', 'rect']))
    var real = o.net[sh] || 0
    var k = real ? real + U.pick([0, 0, 1, -1]) : U.pick([1, 2])
    if (k < 1) return null
    return { id: 'k:' + sid + ':' + sh + ':' + k, text: o.name + '的展开图里有 ' + k + ' 个' + SHAPE_NAME[sh] + '。', ok: real === k, why: o.name + '的展开图有' + netWords(sid) }
  }

  function genPanduan(s) {
    var d = s.difficulty || 'L1'
    var L = []
    var seen = {}
    for (var t = 0; t < 40 && L.length < 3; t++) {
      var st = stmt(d)
      if (!st || seen[st.id]) continue
      var base = st.id.split(':').slice(0, 2).join(':')
      if (seen[base]) continue
      seen[st.id] = 1
      seen[base] = 1
      L.push(st)
    }
    if (L.length < 3) return null
    var nOk = L.filter(function (x) { return x.ok }).length
    if (nOk === 0 || nOk === 3) return null
    var marks = L.map(function (x) { return x.ok ? '√' : '×' })
    var ans = L.map(function (x, i) { return '(' + (i + 1) + ') ' + marks[i] }).join('　')
    var stem = '判断题：对的画「√」，错的画「×」。'
    var body = L.map(function (x, i) { return '<div class="pd-line">(' + (i + 1) + ') ' + x.text + '（　　）</div>' }).join('')
    return {
      topic: 'liti',
      variant: 'panduan',
      stem: stem + ' ' + L.map(function (x, i) { return '(' + (i + 1) + ') ' + x.text }).join(' '),
      stemHTML: stem + '<div class="pd-list">' + body + '</div>',
      answer: ans,
      unit: '',
      ansLabel: '答：',
      ansSuffix: '',
      ansFields: L.map(function (x, i) { return '(' + (i + 1) + ')' }),
      solution: [
        { tag: '想一想', text: '平面图形平平的，立体图形占地方；柱体上下一样粗，锥体一头尖、一头平；数面时看不见的面也要数。' },
        { tag: '看一看', text: L.map(function (x, i) { return '(' + (i + 1) + ') ' + marks[i] + '，' + x.why }).join('；') + '。' },
        { tag: '小心陷阱', text: '「圆」和「球」、「正方形」和「正方体」名字像，一个是平面图形，一个是立体图形。' },
        { tag: '答', text: ans + '。' }
      ],
      key: 'pd:' + d + ':' + L.map(function (x) { return x.id }).join('|')
    }
  }

  /* ---------------- 讲解页插图 ---------------- */

  function figRow(items, names, opt) {
    opt = opt || {}
    var CW = opt.cw || 64, CH = 58
    var W = items.length * CW, H = CH + (names ? 14 : 0)
    var k = opt.k || 1.15
    var p = ['<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + f2(W * k) + '" height="' + f2(H * k) + '">']
    items.forEach(function (o, i) {
      var ox = i * CW
      p.push(o.net ? netInBox(o.s, [ox + 6, 4, CW - 12, CH - 6]) : solidSVG(o, [ox + 10, 4, CW - 20, CH - 8]))
      if (names) p.push(txt(ox + CW / 2, CH + 10, names[i], 9))
    })
    p.push('</svg>')
    return p.join('')
  }
  var HOOK_FIG = figRow([{ s: 'cuboid' }, { s: 'cylinder' }, { s: 'cone' }, { s: 'sphere' }], ['积木盒', '茶叶罐', '冰淇淋筒', '皮球'])
  var ZHU_FIG = figRow([{ s: 'cube' }, { s: 'cuboid' }, { s: 'triprism' }, { s: 'cylinder' }], ['正方体', '长方体', '三棱柱', '圆柱'])
  var ZHUI_FIG = figRow([{ s: 'tripyr' }, { s: 'sqpyr' }, { s: 'cone' }, { s: 'sphere' }], ['三棱锥', '四棱锥', '圆锥', '球'])
  var M1_FIG = figRow([{ s: 'cylinder', lying: true }, { s: 'triprism', lying: true }, { s: 'cone' }, { s: 'sphere' }], ['躺着的圆柱', '躺着的三棱柱', '圆锥', '球'], { cw: 70 })
  var NAME_FIG = (function () {
    var W = 200, H = 74
    var p = ['<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W * 1.15 + '" height="' + H * 1.15 + '">']
    p.push(solidSVG({ s: 'triprism' }, [12, 4, 50, 52]) + txt(37, 70, '底面三角形 → 三棱柱', 8))
    p.push(solidSVG({ s: 'sqpyr' }, [112, 4, 50, 52]) + txt(137, 70, '底面四边形 → 四棱锥', 8))
    p.push('</svg>')
    return p.join('')
  })()
  var MIAN_FIG = figRow([{ s: 'triprism' }, { s: 'sqpyr' }, { s: 'cylinder' }], ['2 + 3 = 5 个面', '1 + 4 = 5 个面', '2 + 1 = 3 个面'], { cw: 76 })
  var NET_FIG = (function () {
    var W = 230, H = 70
    var p = ['<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W * 1.15 + '" height="' + H * 1.15 + '">']
    p.push(solidSVG({ s: 'cylinder' }, [6, 8, 40, 46]) + txt(26, 66, '圆柱', 8))
    p.push('<path d="M50 32 L64 32 M60 28 L64 32 L60 36" fill="none" stroke="#000" stroke-width="1.2"/>')
    p.push(netInBox('cylinder', [66, 2, 44, 60]) + txt(88, 66, '2 个圆 + 长方形', 8))
    p.push(solidSVG({ s: 'cone' }, [124, 8, 36, 46]) + txt(142, 66, '圆锥', 8))
    p.push('<path d="M164 32 L178 32 M174 28 L178 32 L174 36" fill="none" stroke="#000" stroke-width="1.2"/>')
    p.push(netInBox('cone', [180, 2, 48, 60]) + txt(204, 66, '圆 + 扇形', 8))
    p.push('</svg>')
    return p.join('')
  })()
  var PD_FIG = (function () {
    var W = 210, H = 66
    var p = ['<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W * 1.15 + '" height="' + H * 1.15 + '">']
    p.push(circ(30, 28, 20) + txt(30, 62, '圆（平面）', 8))
    p.push(solidSVG({ s: 'sphere' }, [58, 6, 44, 44]) + txt(80, 62, '球（立体）', 8))
    p.push('<rect x="120" y="12" width="32" height="32" fill="none" stroke="#000" stroke-width="1.5"/>' + txt(136, 62, '正方形', 8))
    p.push(solidSVG({ s: 'cube' }, [162, 8, 42, 42]) + txt(183, 62, '正方体', 8))
    p.push('</svg>')
    return p.join('')
  })()

  var TOPIC = {
    id: 'liti',
    no: 'B17',
    stage: 'L1B',
    name: '立体图形：柱体、锥体和球体',
    lesson: {
      v2: true,
      type: 'concept',
      think: { q: '一个六棱柱有几个面？一个六棱锥呢？', a: '六棱柱：上下 2 个底面 + 6 个侧面 = 8 个面；六棱锥：1 个底面 + 6 个侧面 = 7 个面。' },
      title: '立体图形 · 方法讲解',
      goal: '认识柱体、锥体、球体，会数立体图形有几个面，会看展开图找立体图形。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '积木盒、茶叶罐、冰淇淋筒、皮球，都是立体图形，能拿在手里、占地方。',
            '它们哪些上下一样粗？哪个一头是尖的？哪个能随便滚？'
          ],
          figHTML: HOOK_FIG
        },
        {
          kind: 'know',
          heading: '先认识',
          cards: [
            { title: '柱体', text: '上下一样粗。正方体、长方体、三棱柱、圆柱都是柱体；躺下来还是柱体。', figHTML: ZHU_FIG },
            { title: '锥体和球体', text: '锥体一头尖、一头平：三棱锥、四棱锥、圆锥。球体圆圆的，能随意滚动。', figHTML: ZHUI_FIG },
            { title: '怎么起名字', text: '看底面是几边形：底面是三角形的柱体叫三棱柱，底面是四边形的锥体叫四棱锥。', figHTML: NAME_FIG },
            { title: '平面和立体', text: '圆、正方形是平平的平面图形；球、正方体是立体图形。圆柱就是圆柱体，球就是球体。', figHTML: PD_FIG }
          ]
        },
        {
          kind: 'move',
          name: '看粗细，分三类',
          tip: '先看上下：一样粗是柱体，一头尖是锥体，圆圆的是球。',
          steps: [
            '把它竖起来看：上下一样粗，是柱体。',
            '一头尖、一头平，是锥体。',
            '圆圆的、能随意滚动，是球体。'
          ],
          pitfall: '躺着的圆柱、三棱柱还是柱体；正方体、长方体也是柱体。',
          figHTML: M1_FIG,
          variants: ['fenlei']
        },
        {
          kind: 'move',
          name: '底面加侧面，数面',
          tip: '柱体 2 个底面，锥体 1 个底面，再加侧面。',
          steps: [
            '柱体：上下 2 个底面，几棱柱就有几个侧面；圆柱 1 个弯弯的侧面。',
            '锥体：下面 1 个底面，几棱锥就有几个侧面；圆锥 1 个弯弯的侧面。',
            '加起来就是面数；球只有 1 个面。'
          ],
          pitfall: '虚线是藏在后面的棱，看不见的面也要数。',
          figHTML: MIAN_FIG,
          variants: ['shumian']
        },
        {
          kind: 'move',
          name: '展开图对面的形状',
          tip: '展开图上每一块，就是立体图形的一个面。',
          steps: [
            '数一数展开图有哪些形状、各几个。',
            '想一想哪个立体图形的面正好是这些。',
            '圆柱：2 个圆 + 长方形；圆锥：圆 + 扇形；三棱柱：2 个三角形 + 3 个长方形。'
          ],
          pitfall: '圆柱和圆锥都有圆：侧面是长方形的是圆柱，是扇形的是圆锥。',
          figHTML: NET_FIG,
          variants: ['zhankai']
        },
        {
          kind: 'move',
          name: '平面立体分清楚',
          tip: '名字像的，看是平平的还是占地方的。',
          steps: [
            '圆、正方形是平面图形；球、正方体是立体图形。',
            '说面数、说哪一类的句子，用前面学的方法算一算、看一看。'
          ],
          pitfall: '圆和球、正方形和正方体，不是一样的图形。',
          figHTML: PD_FIG,
          variants: ['panduan']
        },
        {
          kind: 'pick',
          rows: [
            ['哪个不是同一类', '看粗细，分三类', ['fenlei']],
            ['有几个面', '底面加侧面，数面', ['shumian']],
            ['展开图和立体图形连一连', '展开图对面的形状', ['zhankai']],
            ['判断对错', '平面立体分清楚', ['panduan']]
          ]
        },
        { kind: 'chant', chant: '上下一样粗是柱体，一头尖尖是锥体，随意滚动是球体；柱体两个底，锥体一个底，侧面加上就是面；展开图上数形状，圆和球、正方形和正方体，平面立体要分清。' }
      ]
    },
    variants: [
      {
        id: 'fenlei',
        setting: 'vLtFenlei',
        label: '哪个不是同一类',
        idea: '把每个图形竖起来看：上下一样粗是柱体，一头尖一头平是锥体，圆圆的能滚是球体；躺着的圆柱还是柱体。',
        gen: genFenlei
      },
      {
        id: 'shumian',
        setting: 'vLtShumian',
        label: '数一数有几个面',
        idea: '柱体上下 2 个底面、锥体 1 个底面，再加侧面：几棱柱、几棱锥就有几个侧面；圆柱、圆锥的侧面只有 1 个。',
        gen: genShumian
      },
      {
        id: 'zhankai',
        setting: 'vLtZhankai',
        label: '展开图配立体图形',
        idea: '展开图上每一块就是一个面：数清有几个圆、三角形、长方形、扇形，再找面正好对得上的立体图形。',
        gen: genZhankai
      },
      {
        id: 'panduan',
        setting: 'vLtPanduan',
        label: '判断题',
        def: false,
        idea: '先分清平面图形和立体图形，再用分类（看粗细）、数面（底面加侧面）、展开图（数形状）逐句判断。',
        gen: genPanduan
      }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '立体图形练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    },
    _test: { SOLIDS: SOLIDS, FACTS: FACTS, sigOf: sigOf, solidSVG: solidSVG, netInBox: netInBox, rowSVG: rowSVG }
  }

  root.SumSum.aoshu.topics.liti = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
