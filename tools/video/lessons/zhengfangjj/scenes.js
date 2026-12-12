/* 正方体展开图（进阶）· 讲解视频分镜 v1（2026-12-12，method 四招；对照学而思大白本一年级第 8 讲 立体图形前半，招式从案例篇视频板书总结）
 * 开场直接进题：2-3-1 型展开图，隔一个只找到 2 和 4，3 号的对面是谁？（第一招揭晓）
 * 第一招 Z 字两头是对面：3 → 4 → 5 → 6 拐两次弯，3 和 6；剩下 1 和 5。小心：只拐一次弯的 L 形，两头是邻居。
 *   例题 2-2-2 型（隔一个一个都没有）：2 → 3 → 4 → 5，2 和 5。你来试：2 号 → 5 号（Z 字 5 → 1 → 6 → 2）。
 * 第二招 对面不会一起看见：141 型带图案，○● ■× ＋◎ 三组对面，三个选项露出对面打叉，选 C。你来试 2-3-1 型（要用 Z 字），选 D。
 * 第三招 围着一个角，转的方向不变（冲突：排除完还剩两个）：L 角 ■ → × → ＋ 顺时针，正方体上 上 → 右 → 前 一样，选 B；
 *   ● ◎ ■ 那个反了。你来试：选 C（A 顺序反了）。
 * 第四招 对面凑 7，接力推（冲突：骰子没有展开图）：上面 2 点，下面 5 点；三块木块挨着凑 8：2 → 5 → 3 → 4 → 4 → 3。
 *   你来试：看不见的三个面 21 − 6 − 5 − 4 = 6。
 * 挑战「这次用哪一招？」：3-3 型，Z 字找到 ◎ 和 ×；排除三个，剩下的看顺序，选 D。
 * 拓展：3 个骰子叠一摞，最上面 5 点，挨着的面和贴桌子的面一共 16 点（讲解页 think）。
 * 所有展开图、选项都用出题器 js/aoshu-topic-zhengfangjj.js 的 _test（oppOf、kidScan、cornersOf、lCorners）核过。
 * 图案用转 90° 样子不变的 ○ ● ◎ ＋ × ■；有图案的一面朝外折。 */
var SCENES = (function () {
  var RED = '#d9443a', BLUE = '#3f7fc4', GREEN = '#3d9a5c', GREY = '#8a7f72', ORANGE = '#e09a2b', INK = '#2b2420', PURPLE = '#8a5cc4'
  var HL = 'rgba(246,196,70,0.45)', HLB = 'rgba(63,127,196,0.26)', HLR = 'rgba(217,68,58,0.22)', HLG = 'rgba(61,154,92,0.26)', HLO = 'rgba(224,154,43,0.30)'

  /* 配音读音：「数」这一课只有名词（点数、1～6 的数 shù）；「转的方向」的转读 zhuàn */
  function rd(s) {
    return s.replace(/数/g, '树').replace(/转的方向/g, '赚的方向')
  }
  function B(sub, say, o) {
    o = o || {}
    var b = { sub: sub, say: say }
    if (/数|转的方向/.test(say)) b.tts = rd(say)
    if (o.tts) b.tts = o.tts
    ;['pause', 'rate', 'pitch', 'polyOk'].forEach(function (k) { if (o[k] !== undefined) b[k] = o[k] })
    return b
  }

  function lbl(x, y, s, color, at, o) {
    o = o || {}
    return { t: 'txt', id: o.id, x: x, y: y, s: s, size: o.size || 40, font: o.font || 'kl', color: color || GREY, at: at, out: o.out, anim: o.anim, glow: o.glow, glow2: o.glow2, dim: o.dim, overlapOk: true }
  }
  function fill(id, at, val) { return { t: 'fill', id: id, at: at, val: val } }
  function svg(x0, y0, w, h, html, at, o) {
    o = o || {}
    return { t: 'svg', id: o.id, x: x0 + w / 2, y: y0 + h / 2, w: w, h: h, html: html, at: at, out: o.out, glow: o.glow, glow2: o.glow2, anim: o.anim, dim: o.dim, draw: o.draw, dur: o.dur, move: o.move, overlapOk: true }
  }
  function node(cx, cy, w, text, color, at, o) {
    o = o || {}
    var fs = o.size || 42, h = fs + 34
    var html = '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="14" fill="#fffaf0" stroke="' + color + '" stroke-width="4"/>' +
      '<text x="' + w / 2 + '" y="' + (h / 2 + fs * 0.36) + '" font-family="KL" font-size="' + fs + '" text-anchor="middle" fill="' + INK + '">' + text + '</text>'
    var e = svg(cx - w / 2, cy - h / 2, w, h, html, at, { out: o.out, glow: o.glow, anim: 'pop', dim: o.dim })
    e.overlapOk = false
    return e
  }
  function cross(x, y, at, o) {
    var r = (o && o.r) || 60
    var html = '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M' + (r * 0.23) + ' ' + (r * 0.23) + ' L' + (r * 1.77) + ' ' + (r * 1.77) + ' M' + (r * 1.77) + ' ' + (r * 0.23) + ' L' + (r * 0.23) + ' ' + (r * 1.77) + '" fill="none" stroke="' + RED + '" stroke-width="11" stroke-linecap="round"/>'
    return svg(x - r, y - r, 2 * r, 2 * r, html, at, { draw: true, dur: 0.45, out: (o || {}).out })
  }

  /* ---------- 图案（0～1 小方块里画，线宽不跟着缩放） ---------- */
  function symHTML(s, sw) {
    sw = sw || 7
    var st = ' fill="none" stroke="' + INK + '" stroke-width="' + sw + '" vector-effect="non-scaling-stroke" stroke-linecap="round"'
    if (s === 'yuan') return '<circle cx=".5" cy=".5" r=".27"' + st + '/>'
    if (s === 'dian') return '<circle cx=".5" cy=".5" r=".25" fill="' + INK + '"/>'
    if (s === 'shuang') return '<circle cx=".5" cy=".5" r=".31"' + st + '/><circle cx=".5" cy=".5" r=".13"' + st + '/>'
    if (s === 'shi') return '<path d="M.5 .2 V.8 M.2 .5 H.8"' + st.replace('"' + sw + '"', '"' + sw * 1.3 + '"') + '/>'
    if (s === 'cha') return '<path d="M.26 .26 L.74 .74 M.74 .26 L.26 .74"' + st.replace('"' + sw + '"', '"' + sw * 1.3 + '"') + '/>'
    if (s === 'fang') return '<rect x=".27" y=".27" width=".46" height=".46" fill="' + INK + '"/>'
    return ''
  }
  var PIPS = {
    1: [[.5, .5]], 2: [[.27, .27], [.73, .73]], 3: [[.25, .25], [.5, .5], [.75, .75]],
    4: [[.27, .27], [.73, .27], [.27, .73], [.73, .73]], 5: [[.25, .25], [.75, .25], [.5, .5], [.25, .75], [.75, .75]],
    6: [[.28, .22], [.72, .22], [.28, .5], [.72, .5], [.28, .78], [.72, .78]]
  }
  function pipHTML(n) {
    return PIPS[n].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (n === 1 ? .13 : .09) + '" fill="' + (n === 1 ? RED : INK) + '"/>' }).join('')
  }
  function faceHTML(f) {
    if (f === null || f === undefined) return ''
    if (typeof f === 'number') return pipHTML(f)
    if (f.charAt(0) === '#') return '<text x=".5" y=".68" font-family="Num" font-size=".5" text-anchor="middle" fill="' + INK + '">' + f.slice(1) + '</text>'
    return symHTML(f)
  }

  /* ---------- 展开图：N = { x, y, c, cells } 左上角 (x, y)，每格 c ---------- */
  function N(x, y, c, cells) { return { x: x, y: y, c: c, cells: cells } }
  function cxy(n, i) { return [n.x + (n.cells[i][0] + 0.5) * n.c, n.y + (n.cells[i][1] + 0.5) * n.c] }
  function netEl(n, at, o) {
    o = o || {}
    var w = 0, h = 0
    n.cells.forEach(function (p) { w = Math.max(w, p[0] + 1); h = Math.max(h, p[1] + 1) })
    var c = n.c, p = []
    n.cells.forEach(function (q) { p.push('<rect x="' + (6 + q[0] * c) + '" y="' + (6 + q[1] * c) + '" width="' + c + '" height="' + c + '" fill="#fffaf0" stroke="' + INK + '" stroke-width="7"/>') })
    return svg(n.x - 6, n.y - 6, w * c + 12, h * c + 12, p.join(''), at, { anim: o.anim || 'pop', out: o.out, dim: o.dim })
  }
  function labs(n, lab, at, o) {
    o = o || {}
    return lab.map(function (s, i) {
      var q = cxy(n, i), size = n.c * 0.46
      return lbl(q[0], q[1] + size * 0.36, s, INK, at, { size: size, font: 'num', glow: o.glow && o.glow[i], glow2: o.glow2 && o.glow2[i] })
    })
  }
  /* 每格一个图案（单独的元素，好一个个亮） */
  function syms(n, ss, at, o) {
    o = o || {}
    return ss.map(function (s, i) {
      var q = cxy(n, i), c = n.c * 0.86
      return svg(q[0] - c / 2, q[1] - c / 2, c, c, '<g transform="scale(' + c + ')">' + symHTML(s) + '</g>', at, { anim: 'fade', glow: o.glow && o.glow[i], glow2: o.glow2 && o.glow2[i] })
    })
  }
  /* 涂格子：同一个颜色的两格是对面 */
  function shade(n, idx, color, at, o) {
    o = o || {}
    var xs = [], ys = []
    idx.forEach(function (i) { xs.push(n.cells[i][0]); ys.push(n.cells[i][1]) })
    var x0 = Math.min.apply(null, xs), y0 = Math.min.apply(null, ys), x1 = Math.max.apply(null, xs), y1 = Math.max.apply(null, ys)
    var c = n.c
    var html = idx.map(function (i) {
      return '<rect x="' + ((n.cells[i][0] - x0) * c + 5) + '" y="' + ((n.cells[i][1] - y0) * c + 5) + '" width="' + (c - 10) + '" height="' + (c - 10) + '" fill="' + color + '"/>'
    }).join('')
    return svg(n.x + x0 * c, n.y + y0 * c, (x1 - x0 + 1) * c, (y1 - y0 + 1) * c, html, at, { anim: 'fade', out: o.out })
  }
  /* 沿格子中心走一条线（Z 字、L 形），一笔画出 */
  function walk(n, idx, color, at, o) {
    o = o || {}
    var pts = idx.map(function (i) { return cxy(n, i) })
    var xs = pts.map(function (p) { return p[0] }), ys = pts.map(function (p) { return p[1] })
    var x0 = Math.min.apply(null, xs) - 20, y0 = Math.min.apply(null, ys) - 20
    var w = Math.max.apply(null, xs) - x0 + 20, h = Math.max.apply(null, ys) - y0 + 20
    var d = 'M' + pts.map(function (p) { return (p[0] - x0) + ' ' + (p[1] - y0) }).join(' L')
    var end = pts[pts.length - 1]
    var html = '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="' + d + '" fill="none" stroke="' + color + '" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>' +
      '<circle cx="' + (pts[0][0] - x0) + '" cy="' + (pts[0][1] - y0) + '" r="13" fill="' + color + '"/><circle cx="' + (end[0] - x0) + '" cy="' + (end[1] - y0) + '" r="13" fill="' + color + '"/>'
    return svg(x0, y0, w, h, html, at, { draw: true, dur: o.dur || 1.2, out: o.out })
  }
  /* 两格之间画一道弧：隔一个的两头 */
  function arcLink(n, i, j, color, at, o) {
    var a = cxy(n, i), b = cxy(n, j)
    var horiz = Math.abs(a[1] - b[1]) < 1
    var bend = (o && o.bend) || n.c * 0.6
    var x0 = Math.min(a[0], b[0]) - 20, y0 = Math.min(a[1], b[1]) - 20
    var mx = (a[0] + b[0]) / 2 - x0, my = (a[1] + b[1]) / 2 - y0
    var c = horiz ? [mx, my - bend] : [mx + bend, my]
    var w = Math.abs(a[0] - b[0]) + 40 + (horiz ? 0 : bend), h = Math.abs(a[1] - b[1]) + 40
    var oy = horiz ? bend : 0
    var html = '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M' + (a[0] - x0) + ' ' + (a[1] - y0 + oy) + ' Q' + c[0] + ' ' + (c[1] + oy) + ' ' + (b[0] - x0) + ' ' + (b[1] - y0 + oy) + '" fill="none" stroke="' + color + '" stroke-width="7" stroke-linecap="round"/>'
    return svg(x0, y0 - oy, w, h + oy, html, at, { draw: true, dur: 0.6, out: o && o.out })
  }
  /* 顺时针箭头圈（屏幕上） */
  function cwHTML(cx, cy, r, color) {
    var a0 = -150 * Math.PI / 180, a1 = 125 * Math.PI / 180
    var x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0), x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1)
    var tx = -Math.sin(a1), ty = Math.cos(a1), hx = x1 - 22 * tx, hy = y1 - 22 * ty
    return '<path class="ap" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M' + x0 + ' ' + y0 + ' A' + r + ' ' + r + ' 0 1 1 ' + x1 + ' ' + y1 + '" fill="none" stroke="' + color + '" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M' + (hx + 14 * ty) + ' ' + (hy - 14 * tx) + ' L' + x1 + ' ' + y1 + ' L' + (hx - 14 * ty) + ' ' + (hy + 14 * tx) + '" fill="none" stroke="' + color + '" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>'
  }
  /* 展开图上 L 角的顺时针箭头：vx、vy 是角在格子坐标里的位置（格线交点） */
  function cwNet(n, gx, gy, color, at) {
    var cx = n.x + gx * n.c, cy = n.y + gy * n.c, r = n.c * 0.3
    return svg(cx - r - 20, cy - r - 20, 2 * r + 40, 2 * r + 40, cwHTML(r + 20, r + 20, r, color), at, { draw: true, dur: 0.9 })
  }

  /* ---------- 正方体（斜着看：上、右、前），x0、y0 左上角，前面边长 s ---------- */
  function cubeHTML(s, f) {
    var d = s * 0.6, P = 8
    var st = ' fill="#fffaf0" stroke="' + INK + '" stroke-width="7" stroke-linejoin="round"'
    return '<polygon points="' + P + ',' + (P + d) + ' ' + (P + s) + ',' + (P + d) + ' ' + (P + s) + ',' + (P + d + s) + ' ' + P + ',' + (P + d + s) + '"' + st + '/>' +
      '<polygon points="' + P + ',' + (P + d) + ' ' + (P + d) + ',' + P + ' ' + (P + d + s) + ',' + P + ' ' + (P + s) + ',' + (P + d) + '"' + st + '/>' +
      '<polygon points="' + (P + s) + ',' + (P + d) + ' ' + (P + d + s) + ',' + P + ' ' + (P + d + s) + ',' + (P + s) + ' ' + (P + s) + ',' + (P + d + s) + '"' + st + '/>' +
      '<g transform="matrix(' + s + ' 0 0 ' + s + ' ' + P + ' ' + (P + d) + ')">' + faceHTML(f.front) + '</g>' +
      '<g transform="matrix(' + s + ' 0 ' + d + ' ' + (-d) + ' ' + P + ' ' + (P + d) + ')">' + faceHTML(f.top) + '</g>' +
      '<g transform="matrix(' + d + ' ' + (-d) + ' 0 ' + s + ' ' + (P + s) + ' ' + (P + d) + ')">' + faceHTML(f.right) + '</g>'
  }
  function cubeW(s) { return s * 1.6 + 16 }
  function cubeEl(x0, y0, s, f, at, o) {
    o = o || {}
    var W = cubeW(s)
    return svg(x0, y0, W, W, cubeHTML(s, f), at, { anim: o.anim || 'pop', glow: o.glow, glow2: o.glow2, out: o.out, dim: o.dim })
  }
  /* 正方体上「上 → 右 → 前」顺时针箭头：围着前、上、右三个面碰在一起的那个角 */
  function cwCube(x0, y0, s, color, at) {
    var d = s * 0.6, cx = x0 + 8 + s, cy = y0 + 8 + d, r = s * 0.3
    return svg(cx - r - 20, cy - r - 20, 2 * r + 40, 2 * r + 40, cwHTML(r + 20, r + 20, r, color), at, { draw: true, dur: 0.9 })
  }

  /* 四个选项：2×2 摆在右边 */
  var OS = 130, OW = cubeW(OS)
  var OPOS = [[1150, 185], [1480, 185], [1150, 520], [1480, 520]]
  function optEls(views, symOf, at, o) {
    o = o || {}
    var e = []
    views.forEach(function (v, k) {
      var x0 = OPOS[k][0], y0 = OPOS[k][1]
      e.push(cubeEl(x0, y0, OS, { top: symOf(v[0]), right: symOf(v[1]), front: symOf(v[2]) }, at, { glow: o.glow && o.glow[k], dim: o.dim && o.dim[k] }))
      e.push(lbl(x0 - 18, y0 + OW - 30, 'ABCD'.charAt(k), GREY, at, { size: 46, font: 'num' }))
    })
    return e
  }
  function optCross(k, at) { return cross(OPOS[k][0] + OW / 2 - 6, OPOS[k][1] + OW / 2 + 4, at, { r: 70 }) }
  function optCheck(k, at) { return { t: 'check', x: OPOS[k][0] + OW - 10, y: OPOS[k][1] + OW - 40, at: at } }

  var S = []

  /* ========== 这一课的展开图（对面、角都核过，见文件头） ========== */
  var HOOK = [[0, 0], [0, 1], [1, 1], [2, 1], [2, 2], [3, 2]]           /* 1~6：2-4 隔一个，3-6 Z 字，1-5 剩下 */
  var STAIR = [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]]          /* 1-4、2-5、3-6 全是 Z 字 */
  var TRY1 = [[1, 0], [0, 1], [1, 1], [2, 1], [2, 2], [3, 2]]           /* 5 3 1 6 2 4：3-6 隔一个，5-2、1-4 Z 字 */
  var M2N = [[0, 1], [1, 1], [2, 1], [3, 1], [1, 0], [2, 2]]            /* ○ ■ ● × ＋ ◎：○●、■× 隔一个，＋◎ Z 字 */
  var M2S = ['yuan', 'fang', 'dian', 'cha', 'shi', 'shuang']
  var T2N = [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [3, 2]]            /* ◎ ○ ■ ＋ ● ×：■● 隔一个，◎＋ Z 字，○× 剩下 */
  var T2S = ['shuang', 'yuan', 'fang', 'shi', 'dian', 'cha']
  var M3N = [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [3, 2]]            /* ● ○ ◎ ■ × ＋：○■、◎× 隔一个，●＋ 剩下 */
  var M3S = ['dian', 'yuan', 'shuang', 'fang', 'cha', 'shi']
  var T3S = ['dian', 'yuan', 'shi', 'fang', 'cha', 'shuang']           /* 用 HOOK 的形状：○■ 隔一个，＋◎ Z 字，●× 剩下 */
  var CHN = [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [4, 1]]            /* ■ ◎ ○ ● × ＋：■○、●＋ 隔一个，◎× Z 字 */
  var CHS = ['fang', 'shuang', 'yuan', 'dian', 'cha', 'shi']
  function of(ss) { return function (i) { return ss[i] } }

  /* ---------- 0 开场 ---------- */
  var n0 = N(560, 470, 100, STAIR)
  S.push({
    tag: null,
    beats: [
      B('小朋友，你好！', '小朋友，你好！', { pitch: '+5Hz' }),
      B('今天，我们挑战正方体展开图的进阶题！', '今天，我们挑战正方体展开图的进阶题！')
    ],
    els: [
      lbl(960, 200, '奥数 · 对称与空间 · 进阶', GREY, 0, { font: 'kai', size: 40, anim: 'fade' }),
      { t: 'tape', x: 960, y: 330, s: '正方体展开图（进阶）', size: 96, at: [0, 0.2] },
      netEl(n0, [1, '展开图']),
      cubeEl(1080, 470, 140, { top: 'shi', right: 'dian', front: 'fang' }, [1, '进阶'])
    ]
  })

  /* ---------- 1 先想一想 ---------- */
  var n1 = N(330, 250, 140, HOOK)
  S.push({
    tag: '先想一想',
    beats: [
      B('先用学过的「隔一个」找对面：', '先用学过的隔一个找对面：'),
      B('2、3、4 连成一排，2 和 4 是对面。', '二、三、四连成一排，二和四是对面。'),
      B('别的呢？横着竖着，再也找不到隔一个的了！', '别的呢？横着竖着，再也找不到隔一个的了！', { pitch: '+6Hz' }),
      B('3 号的对面是谁？', '三号的对面是谁？', { rate: '-6%', pause: 0.8 })
    ],
    els: [
      netEl(n1, 0),
      shade(n1, [1, 2, 3], HLB, [1, '连成一排'], { out: [2, 0] }),
      arcLink(n1, 1, 3, BLUE, [1, '是对面'])
    ].concat(labs(n1, ['1', '2', '3', '4', '5', '6'], 0, { glow: [null, null, [3, '三号'], null, null, null] })).concat([
      lbl(1480, 420, '3 号的对面', INK, [3, '三号'], { size: 64 }),
      lbl(1480, 560, '？', ORANGE, [3, '是谁'], { size: 140 })
    ])
  })

  /* ---------- 2 知识地图 ---------- */
  var MX = [270, 730, 1190, 1650]
  var SIT = ['隔一个找不到', '折成哪个正方体', '还剩好几个', '骰子没展开图']
  var MV = ['① Z 字两头', '② 对面不一起见', '③ 角上看顺序', '④ 对面凑 7']
  var MC = [BLUE, RED, GREEN, PURPLE]
  var MA = [[0, '隔一个'], [1, '折成'], [2, '还剩'], [3, '骰子']]
  var MB = [[0, 'Z 字'], [1, '对面不会'], [2, '顺序'], [3, '凑七']]
  function mapEls(at, lit) {
    var e = [node(960, 200, 500, '正方体展开图（进阶）', INK, at, { size: 42 })]
    MX.forEach(function (x, k) { e.push({ t: 'seg', x1: 960, y1: 240, x2: x, y2: 360, color: GREY, sw: 5, at: lit ? at : MA[k] }) })
    MX.forEach(function (x, k) { e.push(node(x, 405, 420, SIT[k], MC[k], lit ? at : MA[k], { size: 38 })) })
    MX.forEach(function (x, k) { e.push({ t: 'varrow', x: x, y1: 452, y2: 540, color: GREY, at: lit ? at : MB[k] }) })
    MX.forEach(function (x, k) { e.push(node(x, 595, 420, MV[k], MC[k], lit ? at : MB[k], { size: 38 })) })
    return e
  }
  S.push({
    tag: '今天学什么',
    beats: [
      B('隔一个找不到：第一招，Z 字两头是对面；', '隔一个找不到：第一招，Z 字两头是对面；'),
      B('问折成哪个正方体：第二招，对面不会一起看见；', '问折成哪个正方体：第二招，对面不会一起看见；'),
      B('还剩好几个：第三招，围着一个角看顺序；', '还剩好几个：第三招，围着一个角看顺序；'),
      B('骰子没有展开图：第四招，对面凑七，接力推。', '骰子没有展开图：第四招，对面凑七，接力推。')
    ],
    els: mapEls(0, false)
  })

  /* ---------- 3 第一招：Z 字两头 ---------- */
  var n3 = N(300, 250, 140, HOOK)
  S.push({
    tag: '第一招 | Z 字两头是对面',
    beats: [
      B('第一招：找 Z 字！', '第一招：找 Z 字！', { pitch: '+5Hz' }),
      B('从 3 往右到 4，往下到 5，再往右到 6：', '从三往右到四，往下到五，再往右到六：'),
      B('4 格拐了两次弯，像个 Z 字，', '四格拐了两次弯，像个 Z 字，'),
      B('Z 字的两头 3 和 6，就是对面！', 'Z 字的两头，三和六，就是对面！', { pitch: '+5Hz' }),
      B('找到两对，剩下的 1 和 5，是第三对。', '找到两对，剩下的一和五，是第三对。'),
      B('小心：只拐一次弯的 L 形，两头是邻居，不是对面！', '小心：只拐一次弯的 L 形，两头是邻居，不是对面！', { pause: 0.6 })
    ],
    els: [
      netEl(n3, 0),
      shade(n3, [1, 3], HLB, 0),
      walk(n3, [2, 3, 4, 5], RED, [1, '从三']),
      shade(n3, [2, 5], HLR, [3, '两头']),
      shade(n3, [0, 4], HLG, [4, '剩下'])
    ].concat(labs(n3, ['1', '2', '3', '4', '5', '6'], 0, { glow: [[4, '一和五'], null, [3, '三和六'], null, [4, '一和五'], [3, '三和六']] })).concat([
      lbl(1420, 330, 'Z 字两头是对面', RED, [2, '像个'], { size: 60 }),
      netEl(N(1240, 520, 110, [[0, 0], [0, 1], [1, 1]]), [5, '小心']),
      walk(N(1240, 520, 110, [[0, 0], [0, 1], [1, 1]]), [0, 1, 2], ORANGE, [5, 'L 形']),
      lbl(1620, 690, '邻居', ORANGE, [5, '邻居'], { size: 56 })
    ])
  })

  /* ---------- 4 第一招 · 例题 ---------- */
  var n4 = N(300, 230, 140, STAIR)
  S.push({
    tag: '第一招 | 例题',
    beats: [
      B('这个展开图，一个隔一个的都没有。', '这个展开图，一个隔一个的都没有。'),
      B('2 号和几号相对？', '二号和几号相对？', { rate: '-6%' }),
      B('从 2 往下到 3，往右到 4，再往下到 5：Z 字！', '从二往下到三，往右到四，再往下到五：Z 字！'),
      B('2 号和 **5** 号相对！', '二号和五号相对！', { pitch: '+5Hz', pause: 1 })
    ],
    els: [
      netEl(n4, [0, 0.2]),
      walk(n4, [1, 2, 3, 4], RED, [2, '从二']),
      shade(n4, [1, 4], HLR, [3, '相对'])
    ].concat(labs(n4, ['1', '2', '3', '4', '5', '6'], [0, 0.2], { glow: [null, [1, '二号'], null, null, [3, '五号'], null] })).concat([
      { t: 'stamp', x: 1450, y: 560, s: '2 和 5 相对', color: RED, size: 64, rot: -3, at: [3, '相对'] }
    ])
  })

  /* ---------- 5 第一招 · 你来试 ---------- */
  var n5 = N(330, 200, 140, TRY1)
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('你来试：2 号和几号相对？', '你来试：二号和几号相对？', { rate: '-6%' }),
      B('想一想。', '想一想。', { pause: 5 }),
      B('5 → 1 → 6 → 2 拐两次弯：2 号和 **5** 号相对！', '五往下一、往右六、再往下二，Z 字：二号和五号相对！', { pause: 1 })
    ],
    els: [
      netEl(n5, [0, 0.2]),
      walk(n5, [0, 2, 3, 4], RED, [2, '五往下'])
    ].concat(labs(n5, ['5', '3', '1', '6', '2', '4'], [0, 0.2], { glow: [[2, '五号'], null, null, null, [0, '二号'], null] })).concat([
      { t: 'slot', id: 'q5', x: 1480, y: 400, size: 220, at: [0, '几号'] },
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q5' },
      fill('q5', [2, '五号相对'], '5')
    ])
  })

  /* ---------- 7 第二招：对面不会一起看见 ---------- */
  var n7 = N(150, 300, 130, M2N)
  var V7 = [[0, 4, 2], [3, 1, 5], [4, 2, 1], [5, 4, 0]]                /* C 对；A ○●、B ■×、D ＋◎ 露出对面 */
  S.push({
    tag: '第二招 | 对面不会一起看见',
    beats: [
      B('有图案的一面朝外，折成正方体，是哪一个？', '有图案的一面朝外，折成正方体，是哪一个？', { rate: '-6%' }),
      B('先找三组对面：○和●、■和×隔一个，', '先找三组对面：圆圈和黑点、方块和叉，隔一个，'),
      B('＋和◎，Z 字两头。', '加号和双圈，Z 字两头。'),
      B('第二招：正方体斜着看，只看得见挨着的 3 个面，', '第二招：正方体斜着看，只看得见挨着的三个面，'),
      B('对面不会一起看见！', '对面不会一起看见！', { pitch: '+5Hz' }),
      B('A 有○和●，B 有■和×，D 有＋和◎：都不对！', 'A 有圆圈和黑点，B 有方块和叉，D 有加号和双圈：都不对！'),
      B('选 **C**！', '选 C！', { pitch: '+5Hz', pause: 1 })
    ],
    els: [
      netEl(n7, [0, 0.2]),
      shade(n7, [0, 2], HLB, [1, '圆圈和黑点']),
      shade(n7, [1, 3], HLR, [1, '方块和叉']),
      shade(n7, [4, 5], HLG, [2, '加号']),
      walk(n7, [4, 1, 2, 5], GREEN, [2, 'Z 字'], { dur: 0.8 })
    ].concat(syms(n7, M2S, [0, 0.2])).concat(optEls(V7, of(M2S), [0, 0.4], { glow: [null, null, [6, '选'], null] })).concat([
      optCross(0, [5, 'A 有']), optCross(1, [5, 'B 有']), optCross(3, [5, 'D 有']),
      optCheck(2, [6, '选'])
    ])
  })

  /* ---------- 8 第二招 · 你来试 ---------- */
  var n8 = N(140, 280, 130, T2N)
  var V8 = [[2, 3, 4], [0, 1, 3], [5, 4, 1], [1, 2, 0]]                /* D 对 */
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('你来试：折成的正方体是哪一个？', '你来试：折成的正方体是哪一个？', { rate: '-6%' }),
      B('想一想。', '想一想。', { pause: 5 }),
      B('■和●隔一个，◎和＋是 Z 字两头，剩下○和×。', '方块和黑点隔一个，双圈和加号是 Z 字两头，剩下圆圈和叉。'),
      B('A、B、C 都露出对面，选 **D**！', 'A、B、C 都露出对面，选 D！', { pause: 1 })
    ],
    els: [
      netEl(n8, [0, 0.2]),
      shade(n8, [2, 4], HLR, [2, '方块和黑点']),
      shade(n8, [0, 3], HLG, [2, '双圈']),
      shade(n8, [1, 5], HLB, [2, '剩下'])
    ].concat(syms(n8, T2S, [0, 0.2])).concat(optEls(V8, of(T2S), [0, 0.4])).concat([
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5 },
      optCross(0, [3, 'A、B、C']), optCross(1, [3, 'A、B、C', 0.3]), optCross(2, [3, 'A、B、C', 0.6]),
      optCheck(3, [3, '选'])
    ])
  })

  /* ---------- 10 第三招：角上看顺序 ---------- */
  var n10 = N(150, 300, 130, M3N)
  var V10 = [[1, 0, 3], [3, 4, 5], [2, 5, 4], [0, 2, 3]]               /* B 对；A ○■、C ◎× 露出对面；D 顺序反了 */
  S.push({
    tag: '第三招 | 角上看顺序',
    beats: [
      B('这道题：A 露出○和■，C 露出◎和×，排除。', '这道题：A 露出圆圈和方块，C 露出双圈和叉，排除。'),
      B('可 B 和 D 都没有对面，还剩两个！', '可 B 和 D 都没有对面，还剩两个！', { pitch: '+6Hz' }),
      B('第三招：看 B 的三个面，■、×、＋，', '第三招：看 B 的三个面，方块、叉、加号，'),
      B('在展开图上拐成 L 形，围着一个角。', '在展开图上拐成 L 形，围着一个角。'),
      B('顺时针读一圈：■、×、＋。', '顺时针读一圈：方块、叉、加号。', { rate: '-6%' }),
      B('正方体上，围着这个角，上、右、前，顺时针读：', '正方体上，围着这个角，上、右、前，顺时针读：'),
      B('■、×、＋，顺序一样：B 对！', '方块、叉、加号，顺序一样：B 对！', { pitch: '+5Hz' }),
      B('D 是●、◎、■，展开图上是●、■、◎：反了！', 'D 是黑点、双圈、方块，展开图上是黑点、方块、双圈：反了！', { pause: 1 })
    ],
    els: [
      netEl(n10, 0),
      shade(n10, [3, 4, 5], HL, [3, 'L 形'], { out: [7, 0] }),
      cwNet(n10, 3, 2, RED, [4, '顺时针']),
      shade(n10, [0, 2, 3], HLB, [7, '展开图上'])
    ].concat(syms(n10, M3S, 0, { glow: [null, null, null, [4, '方块'], [4, '叉'], [4, '加号']] })).concat(optEls(V10, of(M3S), 0, { glow: [null, [6, 'B 对'], null, [7, 'D 是']] })).concat([
      optCross(0, [0, 'A 露出']), optCross(2, [0, 'C 露出']),
      cwCube(OPOS[1][0], OPOS[1][1], OS, RED, [5, '顺时针读']),
      optCheck(1, [6, 'B 对']),
      optCross(3, [7, '反了'])
    ])
  })

  /* ---------- 11 第三招 · 你来试 ---------- */
  var n11 = N(140, 280, 130, HOOK)
  var V11 = [[0, 1, 2], [1, 5, 3], [3, 4, 2], [4, 2, 0]]               /* C 对；A 顺序反了；B ○■、D ●× 露出对面 */
  S.push({
    tag: '第三招 | 你来试',
    beats: [
      B('你来试：折成的正方体是哪一个？', '你来试：折成的正方体是哪一个？', { rate: '-6%' }),
      B('想一想。', '想一想。', { pause: 5 }),
      B('B、D 露出对面。A：L 角上顺时针是＋、○、●，', 'B、D 露出对面。A：L 角上顺时针是加号、圆圈、黑点，'),
      B('A 上顺时针是●、○、＋，反了。选 **C**！', 'A 上顺时针是黑点、圆圈、加号，反了。选 C！', { pause: 1 })
    ],
    els: [
      netEl(n11, [0, 0.2]),
      shade(n11, [0, 1, 2], HL, [2, 'L 角'])
    ].concat(syms(n11, T3S, [0, 0.2])).concat(optEls(V11, of(T3S), [0, 0.4])).concat([
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5 },
      optCross(1, [2, 'B、D']), optCross(3, [2, 'B、D', 0.3]),
      cwNet(n11, 1, 1, RED, [2, '顺时针']),
      optCross(0, [3, '反了']),
      optCheck(2, [3, '选'])
    ])
  })

  /* ---------- 13 第四招：骰子 ---------- */
  S.push({
    tag: '第四招 | 对面凑 7',
    beats: [
      B('骰子没有展开图，怎么知道对面？', '骰子没有展开图，怎么知道对面？', { rate: '-6%' }),
      B('骰子有个秘密：对面的点数加起来，都是 7！', '骰子有个秘密：对面的点数加起来，都是七！', { pitch: '+5Hz' }),
      B('1 对 6，2 对 5，3 对 4。', '一对六，二对五，三对四。'),
      B('上面是 2 点，下面是几点？', '上面是二点，下面是几点？', { rate: '-6%' }),
      B('下面是上面的对面：7 − 2 = **5** 点！', '下面是上面的对面：七减二，等于五点！', { pitch: '+5Hz', pause: 0.8 })
    ],
    els: [
      cubeEl(260, 260, 240, { top: 2, right: 3, front: 1 }, 0, { glow: [3, '上面'] }),
      lbl(1270, 300, '对面加起来 = 7', RED, [1, '秘密'], { size: 64 }),
      lbl(1270, 420, '1 ↔ 6', INK, [2, '一对六'], { size: 60, font: 'num' }),
      lbl(1270, 510, '2 ↔ 5', INK, [2, '二对五'], { size: 60, font: 'num' }),
      lbl(1270, 600, '3 ↔ 4', INK, [2, '三对四'], { size: 60, font: 'num' }),
      lbl(450, 760, '下面：7 − 2 = 5', RED, [4, '七减二'], { size: 58 })
    ]
  })

  /* ---------- 14 第四招 · 接力推 ---------- */
  var BS = 170, BD = BS * 0.6, BX = 560, BY = 330
  function blocksHTML(n) {
    var p = []
    for (var i = 0; i < n; i++) p.push('<g transform="translate(' + i * BS + ' 0)">' + cubeHTML(BS, {}) + '</g>')
    return p.join('')
  }
  function seamTxt(k, side, v, color, at) {
    /* 第 k 块的左面（side -1）或右面（side 1）：数字写在前面靠缝的地方 */
    var x = BX + 8 + k * BS + (side < 0 ? 30 : BS - 30), y = BY + 8 + BD + BS / 2 + 18
    return lbl(x, y, v, color, at, { size: 50, font: 'num' })
  }
  S.push({
    tag: '第四招 | 接力推',
    beats: [
      B('3 块木块排成一排，挨着的两个面加起来都是 8。', '三块木块排成一排，挨着的两个面，加起来都是八。'),
      B('最左边的左面是 2，最右边的右面是几？', '最左边的左面是二，最右边的右面是几？', { rate: '-6%' }),
      B('一块里面，左右是对面，凑 7：2 对 5；', '一块里面，左右是对面，凑七：二对五；'),
      B('挨着的凑 8：5 挨着 3；3 对 4；', '挨着的凑八：五挨着三；三对四；'),
      B('4 挨着 4；4 对 **3**！', '四挨着四；四对三！', { pitch: '+5Hz' }),
      B('对面凑 7，挨着凑 8，一块一块接力推！', '对面凑七，挨着凑八，一块一块接力推！', { pause: 0.8 })
    ],
    els: [
      svg(BX, BY, 3 * BS + BD + 16, BS + BD + 16, blocksHTML(3), 0, { anim: 'pop' }),
      { t: 'harrow', x1: BX - 130, x2: BX - 10, y: BY + 8 + BD + BS / 2, color: GREY, at: [1, '最左边'] },
      lbl(BX - 80, BY + BD + BS / 2 - 20, '2', BLUE, [1, '最左边'], { size: 60, font: 'num' }),
      seamTxt(0, 1, '5', BLUE, [2, '二对五']),
      seamTxt(1, -1, '3', RED, [3, '五挨着三']),
      seamTxt(1, 1, '4', BLUE, [3, '三对四']),
      seamTxt(2, -1, '4', RED, [4, '四挨着四']),
      { t: 'slot', id: 'q14', x: BX + 8 + 3 * BS + BD / 2, y: BY + BD / 2 + BS / 2, size: 120, at: [1, '是几'] },
      fill('q14', [4, '四对三'], '3'),
      lbl(BX + 280, BY + BS + BD + 120, '对面凑 7 · 挨着凑 8', PURPLE, [5, '接力推'], { size: 56 })
    ]
  })

  /* ---------- 15 第四招 · 你来试 ---------- */
  S.push({
    tag: '第四招 | 你来试',
    beats: [
      B('你来试：看不见的三个面，一共几点？', '你来试：看不见的三个面，一共几点？', { rate: '-6%' }),
      B('想一想。', '想一想。', { pause: 5 }),
      B('下 7 − 6 = 1，后 7 − 4 = 3，左 7 − 5 = 2，', '下面七减六等于一，后面七减四等于三，左面七减五等于二，'),
      B('1 + 3 + 2 = **6** 点！', '一加三加二，一共六点！', { pause: 1 })
    ],
    els: [
      cubeEl(250, 230, 240, { top: 6, right: 5, front: 4 }, [0, 0.2]),
      { t: 'slot', id: 'q15', x: 1480, y: 380, size: 220, at: [0, '几点'] },
      { t: 'think', x: 960, y: 790, at: [1, '想一想', 0.5], from: 5, pulse: 'q15' },
      lbl(1350, 640, '1 + 3 + 2 = 6', RED, [3, '一加三'], { size: 60, font: 'num' }),
      fill('q15', [3, '六点'], '6')
    ]
  })

  /* ---------- 17 挑战 ---------- */
  var n17 = N(110, 330, 120, CHN)
  var V17 = [[0, 1, 2], [2, 3, 4], [1, 4, 5], [2, 3, 1]]               /* D 对；A ■○、C ◎× 露出对面；B 顺序反了 */
  S.push({
    tag: '挑战 | 这次用哪一招？',
    beats: [
      B('挑战：折成的正方体是哪一个？', '挑战：折成的正方体是哪一个？', { rate: '-6%' }),
      B('这次，用哪几招？', '这次，用哪几招？', { rate: '-6%', pause: 5 }),
      B('■和○、●和＋隔一个；◎和×，Z 字两头。', '方块和圆圈、黑点和加号，隔一个；双圈和叉，Z 字两头。'),
      B('A 露出■和○，C 露出◎和×，排除。', 'A 露出方块和圆圈，C 露出双圈和叉，排除。'),
      B('D 的三个面在 L 角上，顺时针是○、●、◎，', 'D 的三个面在 L 角上，顺时针是圆圈、黑点、双圈，'),
      B('D 上也一样：选 **D**！B 的顺序反了。', 'D 上也一样：选 D！B 的顺序反了。', { pitch: '+5Hz', pause: 1 })
    ],
    els: [
      netEl(n17, [0, 0.2]),
      shade(n17, [0, 2], HLB, [2, '方块和圆圈']),
      shade(n17, [3, 5], HLR, [2, '黑点']),
      shade(n17, [1, 4], HLG, [2, 'Z 字']),
      walk(n17, [1, 2, 3, 4], GREEN, [2, 'Z 字'], { dur: 0.8 }),
      cwNet(n17, 2, 1, RED, [4, '顺时针'])
    ].concat(syms(n17, CHS, [0, 0.2])).concat(optEls(V17, of(CHS), [0, 0.4])).concat([
      { t: 'think', x: 960, y: 790, at: [1, '哪几招', 0.6], from: 5 },
      optCross(0, [3, 'A 露出']), optCross(2, [3, 'C 露出']),
      optCheck(3, [5, '选']), optCross(1, [5, 'B 的顺序'])
    ])
  })

  /* ---------- 18 口诀 ---------- */
  S.push({
    tag: '记住口诀',
    beats: [
      B('记住口诀：隔一个找不到，Z 字两头是对面；', '记住口诀：隔一个找不到，Z 字两头是对面；', { rate: '-15%' }),
      B('对面不会一起见；L 角顺时针，折起来不会变；', '对面不会一起见；L 角顺时针，折起来不会变；', { rate: '-15%' }),
      B('骰子对面凑成 7，一块一块往下推。', '骰子对面凑成七，一块一块往下推。', { rate: '-15%' })
    ],
    els: [
      { t: 'paper', x: 960, y: 470, w: 1700, h: 520, at: 0 },
      { t: 'chant', x: 960, y: 320, s: '隔一个找不到，Z 字两头是对面；', color: BLUE, size: 54, at: [0, '隔一个'] },
      { t: 'chant', x: 960, y: 460, s: '对面不会一起见；L 角顺时针，折起来不会变；', color: RED, size: 50, at: 1 },
      { t: 'chant', x: 960, y: 600, s: '骰子对面凑成 7，一块一块往下推。', color: PURPLE, size: 54, at: 2 }
    ]
  })

  /* ---------- 19 结尾 ---------- */
  S.push({
    tag: '今天学会了',
    beats: [
      B('今天学会了四招！', '今天学会了四招！', { pitch: '+5Hz' }),
      B('想一想：3 个骰子叠一摞，最上面是 5 点，', '想一想：三个骰子叠一摞，最上面是五点，', { rate: '-6%' }),
      B('挨着的面和贴着桌子的面，一共几点？', '挨着的面和贴着桌子的面，一共几点？', { rate: '-6%', pause: 1.5 }),
      B('快去练习纸上试试吧！', '快去练习纸上，试试吧！')
    ],
    els: mapEls(0, true).concat(MX.map(function (x, k) { return { t: 'check', x: x + 175, y: 595, at: 0, sfx: false } })).concat([
      lbl(960, 730, '3 个骰子叠一摞，最上面 5 点：', RED, [1, '想一想'], { size: 48, out: [3, 0] }),
      lbl(960, 800, '挨着的面和贴桌子的面，一共几点？', RED, [2, '挨着'], { size: 48, out: [3, 0] }),
      { t: 'tape', x: 960, y: 790, s: '去练习纸上试试吧！', size: 50, at: [3, '练习纸'] }
    ])
  })

  function mapScene(n) {
    var e = mapEls(0, true)
    var sits = e.slice(5, 9), moves = e.slice(13, 17)
    moves.forEach(function (m, k) {
      if (k === n - 1) m.glow = [0, 0.5]
      if (k >= n) { m.dim = 0; sits[k].dim = 0 }
    })
    for (var k = 0; k < n; k++) e.push({ t: 'check', x: MX[k] + 175, y: 595, at: k === n - 1 ? [0, 0.5] : 0, sfx: k === n - 1 ? undefined : false })
    var say = ['第一招学会了！对面找齐了，折成哪个正方体呢？', '第二招也学会了！可有时候，排除完还剩两个……', '第三招也学会了！最后，没有展开图的骰子。', '四招都学会了！来个挑战！'][n - 1]
    return { tag: '今天学什么 | 学到哪了', beats: [B(say, say, { pitch: '+5Hz', pause: 0.3 })], els: e }
  }
  /* 0 开场 1 引入 2 地图 3 第一招 4 例题 5 你来试 | 6 第二招 7 你来试 | 8 第三招 9 你来试 | 10 骰子 11 接力 12 你来试 | 13 挑战 14 口诀 15 结尾 */
  S.splice(13, 0, mapScene(4))
  S.splice(10, 0, mapScene(3))
  S.splice(8, 0, mapScene(2))
  S.splice(6, 0, mapScene(1))

  var nCov = N(200, 500, 110, STAIR)
  S.cover = {
    tag: null,
    els: [
      lbl(960, 130, '奥数 · 对称与空间 · 进阶', GREY, 0, { font: 'kai', size: 44 }),
      { t: 'tape', x: 960, y: 270, s: '正方体展开图（进阶）', size: 104, at: 0 },
      lbl(960, 410, 'Z 字两头是对面 · 对面凑 7', RED, 0, { size: 56 }),
      netEl(nCov, 0),
      walk(nCov, [1, 2, 3, 4], RED, 0)
    ].concat(labs(nCov, ['1', '2', '3', '4', '5', '6'], 0)).concat([
      cubeEl(820, 520, 170, { top: 'shi', right: 'dian', front: 'fang' }, 0),
      cubeEl(1250, 520, 170, { top: 2, right: 3, front: 1 }, 0)
    ])
  }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
