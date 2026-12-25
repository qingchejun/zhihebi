/* 鸡兔同笼：列表和画图 · 讲解视频分镜（2026-12-25，method 两招，招名和口诀照讲解页）
 * 先想一想：5 个头、14 条腿，头看不出是谁，腿能告诉我们。
 * 第一招 列表，一个一个换：5 只 14 条腿；小心鸡兔一起变；三轮车和小汽车（每换一辆多 1 个）；2 元和 5 元的本子（先算换一本多几元）；你来试 1 元和 5 元纸币。
 * 第二招 先全画成鸡，再添腿：7 只 20 条腿；小心只添 2 条；你来试 自行车和三轮车。
 * 挑战：蛐蛐和蜘蛛（6 条、8 条，问腿少的）；5 元和 10 元（问 5 元的）。拓展：lesson.think，只问不答。
 * 本课自己的画法：beast() 动物、car() 车（腿和轮子数得清）；tab() 一列一列填的表；tou() 圆圈头 + tui() 先画的腿和红色添的腿；bill() 示意纸币。 */
var SCENES = (function () {
  var H = typeof HELPERS !== 'undefined' ? HELPERS : require('./helpers.js')
  var RED = H.RED, BLUE = H.BLUE, GREEN = H.GREEN, INK = H.INK
  var B = H.B, Q = H.Q, Q5 = H.Q5, UP = H.UP, OK = H.OK, cat = H.cat, rep = H.rep, add = H.add, lbl = H.lbl, num = H.num, fill = H.fill, svg = H.svg
  var cross = H.cross, stamp = H.stamp, check = H.check, slot = H.slot, think = H.think, ask = H.ask, E = H.E, flat = H.flat, pic = H.pic
  var brace = H.brace
  var ASK = { rate: '-6%', pause: 0.8 }
  var S = []
  function ttl(s, size) { return lbl(960, 230, s, INK, [0, 0.2], { size: size || 56 }) }
  var M = {
    name: '鸡兔同笼', w: 420, bw: 760,
    sit: ['一共几个、一共多少', '几条腿、几个轮子'],
    mov: ['① 列表，一个一个换', '② 先全画成鸡，再添腿'],
    kw: [[0, 0.2], [1, 0]], kw2: [[0, '列表'], [1, '先全画']]
  }
  S.jiang = {
    'lie:鸡': '第 3 场例题',
    'lie:自行车': '同 lie:三轮车（每换一辆多 1 个轮子）',
    'lie:三轮车': '第 5 场例题',
    'lie:蛐蛐': '同 lie:鸡（每换一只也多 2 条腿）',
    'bi:纸币1 元': '第 7 场你来试',
    'bi:硬币1 角': '同 bi:纸币1 元',
    'bi:花2 元': '同 bi:本子2 元',
    'bi:本子2 元': '第 6 场例题',
    'bi:纸币5 元': '第 14 场挑战二',
    'tian:鸡': '第 9 场例题',
    'tian:自行车': '第 11 场你来试',
    'tian:三轮车': '同 tian:自行车（每辆添 1 个轮子）',
    'tian:蛐蛐': '第 13 场挑战一'
  }
  /* ---------- 动物和车（jitu、jitu2 各带一份）：腿、轮子都能数得清 ---------- */
  function P2(html) { return '<g stroke="' + INK + '" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">' + html + '</g>' }
  function leg1(x, c, up) { return up ? '<path d="M' + x + ' 70 q9 4 4 11 l-8 1" fill="none" stroke="' + INK + '" stroke-width="10"/><path d="M' + x + ' 70 q9 4 4 11 l-8 1" fill="none" stroke="' + c + '" stroke-width="4.5"/>' : '<path d="M' + x + ' 70 V93 h-5" fill="none" stroke="' + INK + '" stroke-width="10"/><path d="M' + x + ' 70 V93 h-5" fill="none" stroke="' + c + '" stroke-width="4.5"/>' }
  var LEGX = { ji: [44, 60], ya: [44, 60], tu: [38, 50, 70, 82], zhu: [32, 45, 68, 81] }, LEGC = { ji: '#f0a04b', ya: '#f0a04b', tu: '#fffaf0', zhu: '#f6b3cf' }
  function bird(c, bill, comb, tail) { return tail + comb + '<path d="M18 30 C18 14 42 12 44 30 C48 38 66 36 78 44 C86 64 68 74 52 74 C32 74 22 62 25 46 C20 42 18 37 18 30 Z" fill="' + c + '"/>' + bill + '<circle cx="30" cy="27" r="3" fill="' + INK + '"/><path d="M44 52 Q56 66 70 52" fill="none" stroke-width="3.5"/>' }
  var BODY = {
    ji: bird('#f5cf7a', '<path d="M18 28 L6 34 L19 38 Z" fill="#e09a2b"/>', '<path d="M22 17 C18 7 26 4 29 9 C32 1 40 4 38 13 Z" fill="#d9443a"/>', '<path d="M74 46 C82 34 80 24 88 20 C98 30 94 48 80 56 Z" fill="#e8574a"/>'),
    ya: bird('#fffaf0', '<path d="M18 28 Q4 28 4 34 Q10 40 19 37 Z" fill="#f0a04b"/>', '', '<path d="M74 46 L92 38 L80 58 Z" fill="#fffaf0"/>'),
    tu: '<path d="M24 28 C14 6 22 0 28 6 C33 12 32 20 32 28 Z" fill="#fffaf0"/><path d="M34 28 C32 6 42 0 45 8 C47 16 42 24 40 30 Z" fill="#fffaf0"/><circle cx="92" cy="50" r="7" fill="#fffaf0"/><ellipse cx="62" cy="55" rx="31" ry="20" fill="#fffaf0"/><circle cx="31" cy="42" r="18" fill="#fffaf0"/><circle cx="25" cy="39" r="3" fill="' + INK + '"/><circle cx="33" cy="48" r="4" fill="#f6b3cf" stroke="none"/><path d="M13 44 h5" stroke="#e8574a" stroke-width="5"/>',
    zhu: '<path d="M88 46 q8 -6 6 4 q-2 6 4 6" fill="none"/><path d="M24 26 L22 12 L36 22 Z M40 24 L48 12 L50 28 Z" fill="#f28fa0"/><ellipse cx="60" cy="52" rx="33" ry="23" fill="#f6b3cf"/><circle cx="32" cy="43" r="20" fill="#f6b3cf"/><ellipse cx="19" cy="49" rx="9" ry="7" fill="#f28fa0"/><circle cx="17" cy="49" r="1.5" fill="' + INK + '"/><circle cx="22" cy="49" r="1.5" fill="' + INK + '"/><circle cx="31" cy="38" r="3" fill="' + INK + '"/>'
  }
  /* k = ji 鸡、tu 兔、ya 鸭、zhu 猪；up 抬起几条腿 */
  function beastHTML(k, up) { var X = LEGX[k]; return '<g stroke-linejoin="round" stroke-linecap="round">' + X.map(function (x, i) { return leg1(x, LEGC[k], up && i % 2 === 0) }).join('') + '</g>' + P2(BODY[k]) }
  function beast(k, x, y, s, at, o) { return pic(beastHTML(k, (o || {}).up), x, y, s, at, o) }
  /* 车：n 个轮子排一排；2 自行车、3 三轮车、4 小汽车、6 大卡车 */
  function wheels(L, y, r) { return L.map(function (x) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#6b6259"/><circle cx="' + x + '" cy="' + y + '" r="' + r * 0.35 + '" fill="#fffaf0" stroke-width="2"/>' }).join('') }
  var CAR = {
    2: '<path d="M24 70 L42 40 H66 L76 70 M42 40 L52 68 L66 40 M52 68 H24 M66 40 L62 28 H74 M36 36 H48" fill="none" stroke="#3f7fc4" stroke-width="6"/>' + wheels([24, 76], 70, 16),
    3: '<path d="M48 30 H94 V64 H48 Z" fill="#a9d6a0"/><path d="M18 74 L28 38 H20 M28 38 L48 60" fill="none" stroke-width="6"/>' + wheels([18, 58, 86], 76, 12),
    4: '<path d="M4 66 V50 Q6 44 18 43 L32 24 H66 L80 43 Q95 44 96 52 V66 Z" fill="#e8574a"/><path d="M27 42 L36 30 H48 V42 Z M53 30 H63 L73 42 H53 Z" fill="#cfe5f5"/>' + wheels([16, 38, 62, 84], 70, 10),
    6: '<path d="M30 18 H97 V62 H30 Z" fill="#f5cf7a"/><path d="M3 62 V42 L12 30 H28 V62 Z" fill="#5b95d6"/><path d="M9 43 L15 35 H23 V43 Z" fill="#cfe5f5"/><path d="M3 62 H97" stroke-width="6"/>' + wheels([12, 27, 42, 57, 72, 87], 71, 7.5)
  }
  function car(n, x, y, s, at, o) { return pic(P2(CAR[n]), x, y, s, at, o) }
  function cage(x, y, w, h, at) { return svg(x - w / 2, y - h / 2, w, h, '<path d="M8 ' + (h - 8) + ' V70 Q' + w / 2 + ' -30 ' + (w - 8) + ' 70 V' + (h - 8) + ' Z" fill="none" stroke="#8a5a2a" stroke-width="9"/>' + rep(Math.floor(w / 85) - 1, function (i) { var X = (i + 1) * w / Math.floor(w / 85), t = Math.abs(X / w - 0.5) * 2; return '<path d="M' + X + ' ' + (22 + 42 * t * t) + ' V' + (h - 8) + '" stroke="#8a5a2a" stroke-width="4" opacity="0.55"/>' }).join('') + '<path d="M4 ' + (h - 8) + ' H' + (w - 4) + '" stroke="#8a5a2a" stroke-width="14"/>', at, { anim: 'fade' }) }
  /* 表：names 左边表头，cols 一列一列的数，ats 每列时刻；plus [字, [每次换的时刻]]；hit [第几列, 时刻]；n 一共画几列空格 */
  function tab(names, cols, ats, o) {
    var L = o.L || 150, w = o.w || 130, h = o.h || 80, n = o.n || cols.length, x = o.x, y = o.y, e = []
    function cell(X, Y, W, f) { return '<rect x="' + (X + 2) + '" y="' + (Y + 2) + '" width="' + W + '" height="' + h + '" fill="' + f + '" stroke="' + INK + '" stroke-width="4"/>' }
    e.push(svg(x, y, L + n * w + 4, 3 * h + 4, flat(names.map(function (s, i) { return [cell(0, i * h, L, '#f3e6c8'), '<text x="' + (L / 2 + 2) + '" y="' + (i * h + h * 0.68) + '" font-family="KL" font-size="' + (o.fs || 46) + '" text-anchor="middle" fill="' + INK + '">' + s.replace(/\d+/g, '<tspan font-family="Num" font-weight="600">$&</tspan>') + '</text>'].concat(rep(n, function (j) { return cell(L + j * w, i * h, w, '#fffdf6') })) })).join(''), o.at, { anim: 'fade' }))
    if (o.hit) e.push(svg(x + L + o.hit[0] * w, y, w + 4, 3 * h + 4, '<rect x="5" y="5" width="' + (w - 6) + '" height="' + (3 * h - 6) + '" fill="rgba(245,207,74,0.45)" stroke="' + RED + '" stroke-width="7"/>', o.hit[1], { anim: 'pop' }))
    cols.forEach(function (c, j) { c.forEach(function (v, i) { e.push(num(x + L + (j + 0.5) * w + 2, y + (i + 0.5) * h + 2, String(v), i === 2 ? RED : INK, add(ats[j], i * 0.15), 56)) }) })
    if (o.plus) o.plus[1].forEach(function (a, j) { var X = x + L + (j + 0.5) * w + 2; e.push(svg(X, y + 3 * h + 8, w, 26, '<path d="M8 2 Q' + w / 2 + ' 40 ' + (w - 8) + ' 2" fill="none" stroke="' + BLUE + '" stroke-width="5"/>', a, { anim: 'fade' }), num(X + w / 2, y + 3 * h + 56, o.plus[0], BLUE, a, 40)) })
    return e
  }
  /* 圆圈头；腿按 all 条排位置，先画中间 lo 条，添的画两边（红色粗的）；wheel 时画成小圆轮子 */
  function tou(x, y, r, at, o) { return svg(x - r - 5, y - r - 5, 2 * r + 10, 2 * r + 10, '<circle cx="' + (r + 5) + '" cy="' + (r + 5) + '" r="' + r + '" fill="#fffaf0" stroke="' + INK + '" stroke-width="5"/>', at, o || { anim: 'pop' }) }
  function tui(x, y, r, lo, hi, which, at, o) {
    o = o || {}
    var W = o.w || r * 2.9, h = r * 1.5, L = rep(hi, function (i) { return (i - (hi - 1) / 2) * W / hi }), side = (hi - lo) / 2, col = which === 'tian' ? RED : INK
    var idx = L.map(function (v, i) { return i }).filter(function (i) { var added = side % 1 ? i === (hi - 1) / 2 : i < side || i >= hi - side; return which === 'tian' ? added : !added })
    return svg(x - W / 2, y + r - 2, W, h + 14, idx.map(function (i) { var X = L[i] + W / 2, a = W / 2 + L[i] * 0.55; return o.wheel ? '<path d="M' + a + ' 2 L' + X + ' ' + h * 0.5 + '" stroke="' + col + '" stroke-width="5"/><circle cx="' + X + '" cy="' + h * 0.72 + '" r="' + r * 0.36 + '" fill="' + (which === 'tian' ? '#f7c5be' : '#ddd5c6') + '" stroke="' + col + '" stroke-width="5"/>' : '<path d="M' + a + ' 3 L' + X + ' ' + h + '" fill="none" stroke="' + col + '" stroke-width="' + (which === 'tian' ? 9 : 6) + '" stroke-linecap="round"/>' }).join(''), at, { anim: which === 'tian' ? 'pop' : 'fade', out: o.out })
  }
  function bill(v, x, y, w, at, o) { var h = w * 0.5, C = { 1: '#a9d6a0', 5: '#d8b4e2', 10: '#abc9ea' }; return svg(x - w / 2, y - h / 2, w, h, '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="8" fill="' + C[v] + '" stroke="' + INK + '" stroke-width="4"/><text x="' + w / 2 + '" y="' + h * 0.68 + '" text-anchor="middle" font-family="KL" font-size="' + h * 0.5 + '" fill="' + INK + '"><tspan font-family="Num" font-weight="700">' + v + '</tspan> 元</text>', at, o || { anim: 'pop' }) }
  function book(v, x, y, s, at, o) { return pic(P2('<rect x="20" y="8" width="62" height="84" rx="6" fill="' + (v === 5 ? '#f2b8a0' : '#7fb3e0') + '"/><path d="M32 8 V92"/>') + '<text x="57" y="58" text-anchor="middle" font-family="Num" font-weight="700" font-size="30" fill="' + INK + '">' + v + '</text>', x, y, s, at, o) }
  /* 一排东西，后面几个到时刻换成另一种；sw = { 第几个: 时刻 } */
  function swap(n, X, y, s, at, f, g, sw, o) { return flat(rep(n, function (i) { var x = X(i), a = add(at, i * 0.08), z = {}; for (var k in o || {}) z[k] = o[k]; if (sw[i] === undefined) return [f(x, y, s, a, z)]; var p = {}; for (k in z) p[k] = z[k]; p.out = sw[i]; p.outDur = 0.01; return [f(x, y, s, a, p), g(x, y, s, sw[i], z)] })) }
  function JI(x, y, s, a, o) { return beast('ji', x, y, s, a, o) } function TU(x, y, s, a, o) { return beast('tu', x, y, s, a, o) }
  function C(n) { return function (x, y, s, a, o) { return car(n, x, y, s, a, o) } }
  function row(x0, g) { return function (i) { return x0 + i * g } }

  /* 0 开场 */
  S.push(H.opening('解决问题', '鸡兔同笼：列表和画图', [JI(640, 690, 190, [0, 0.4]), TU(860, 690, 200, [0, 0.6]), JI(1080, 690, 190, [0, 0.8]), TU(1300, 690, 200, [1, 0]), cage(970, 665, 960, 330, [1, '鸡兔'])], { size: 100, sub: '今天，我们来学鸡兔同笼！', say: '今天，我们用列表和画图，来学鸡兔同笼！' }))

  /* 1 先想一想 */
  S.push({
    tag: '先想一想',
    beats: [
      B('笼子里有鸡和兔，数头有 5 个，', '笼子里有鸡和兔，数^头，有五个，'),
      B('数腿有 14 条。鸡和兔各有几只？', '数^腿，有十四条。鸡和兔，各有几只~？', ASK),
      B('一个头，看不出是鸡还是兔；', '一个头，看不出是鸡，还是兔；'),
      B('可是鸡 2 条腿，兔 4 条腿，腿会告诉我们！', '可是，鸡两条腿，兔四条腿，腿的条数~会告诉我们！', { pitch: '+5Hz', pause: 0.4 })
    ],
    els: cat([ttl('笼子里有鸡和兔，5 个头，14 条腿')], flat(rep(5, function (i) { var x = 480 + i * 240; return [tou(x, 370, 48, [0, '数头', i * 0.12]), num(x, 370, '?', RED, [2, 0], 60)] })), [
      svg(330, 440, 1260, 110, '<path d="M4 4 H1256 V88 Q1204 118 1151 88 T1046 88 T941 88 T836 88 T731 88 T626 88 T521 88 T416 88 T311 88 T206 88 T101 88 Q50 118 4 88 Z" fill="#cdb7dc" stroke="' + INK + '" stroke-width="5"/>', [0, 0.3], { anim: 'fade' }), lbl(960, 488, '帘子遮住了', INK, [0, 0.5], { size: 44 })],
      rep(14, function (i) { return svg(392 + i * 86, 545, 34, 90, '<path d="M20 4 V80 H4" fill="none" stroke="' + INK + '" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>', [1, '有十四', i * 0.05], { anim: 'fade' }) }), [
        JI(620, 780, 170, [3, '鸡两']), lbl(800, 780, '2 条腿', BLUE, [3, '鸡两'], { size: 60 }), TU(1120, 780, 180, [3, '兔四']), lbl(1310, 780, '4 条腿', RED, [3, '兔四'], { size: 60 })])
  })

  /* 2 地图 */
  S.push({
    tag: '今天学什么',
    beats: [
      B('知道一共几个、一共多少：列表，一个一个换；', '知道一共几个，一共多少：列表，一个一个换；'),
      B('几条腿、几个轮子：先全画成鸡，再添腿。', '几条腿，几个轮子：还可以先全画成鸡，再添腿。', { pause: 0.4 })
    ],
    els: H.map(M, 0, false)
  })

  /* 3 第一招 */
  S.push({
    tag: '第一招 | 列表，一个一个换',
    beats: [
      B('第一招：列表。先当全是鸡，', '第一招：列表。先当^成五只~全是鸡，'),
      B('2 × 5 = 10 条腿，不够 14 条。', '二乘五，十条腿，不够十四条。'),
      B('把 1 只鸡换成兔：腿多了 2 条，12 条；', '把一只~鸡，换成兔：腿就多了两条，十二条，还不够；'),
      B('再换 1 只：14 条，正好！', '再换一只~：又多两条，十四条，正好！', UP),
      B('鸡 3 只，兔 2 只！', '所以，鸡有三只~，兔有两只~！', OK),
      B('验一验：4 × 2 + 2 × 3 = 14。', '验一验：四乘二，加上二乘三，正好十四。', { pause: 0.4 })
    ],
    els: cat([ttl('鸡和兔一共 5 只，14 条腿')], swap(5, row(480, 240), 375, 185, [0, '五只'], JI, TU, { 4: [2, '换成兔'], 3: [3, '再换'] }), tab(['鸡', '兔', '腿'], [[5, 0, 10], [4, 1, 12], [3, 2, 14]], [[0, '全是鸡'], [2, '换成兔'], [3, '再换']].map(function (a, j) { return j ? a : a }), { x: 300, y: 510, w: 160, h: 78, at: [0, 0.4], plus: ['+2', [[2, '腿就'], [3, '又多']]], hit: [2, [3, '正好']] }), [
      num(1380, 560, '2 × 5 = 10', BLUE, [1, 0], 88, { out: [4, 0] }), lbl(1380, 670, '不够 14 条', RED, [1, '不够'], { size: 56, out: [4, 0] }), stamp(1380, 600, '鸡 3 只，兔 2 只', [4, '三只'], { size: 62 }), num(1380, 770, '4 × 2 + 2 × 3 = 14', GREEN, [5, '四乘'], 76)])
  })

  /* 4 小心 */
  S.push({
    tag: '第一招 | 小心',
    beats: [
      B('小心！兔多了 1 只，鸡忘了少 1 只：', '小心！兔多了一只~，可是鸡忘了减掉一只~：'),
      B('5 加 1，变成 6 个头了，不对！', '五加一，变成六个头了，不对！', UP),
      B('鸡少 1 只，兔才多 1 只，头总是 5 个。', '鸡减一只~，兔加一只~，头总是五个。'),
      B('为什么换 1 只，多 2 条腿？', '那为什么换一只~，就多两条腿呢？', ASK),
      B('兔 4 条，鸡 2 条，4 − 2 = 2！', '兔四条，鸡两条，四减二，多两条！', { pitch: '+5Hz', pause: 0.6 })
    ],
    els: cat([ttl('鸡和兔一共 5 只')], rep(5, function (i) { return JI(330 + i * 170, 380, 150, [0, 0.3 + i * 0.05], i === 4 ? { out: [2, '鸡减'] } : {}) }), [TU(1210, 380, 160, [0, '兔多'], { out: [2, '兔加'], outDur: 0.01 }), beast('tu', 1010, 380, 160, [2, '兔加']), lbl(1540, 380, '6 个头', RED, [1, '六个'], { size: 72, out: [2, 0] }), cross(1700, 380, [1, '不对'], 90, { out: [2, 0] }), lbl(1540, 380, '还是 5 个头', GREEN, [2, '总是'], { size: 66 }),
      TU(620, 690, 240, [3, 0]), lbl(620, 840, '4 条腿', RED, [4, 0], { size: 56 }), JI(1010, 690, 230, [3, 0.2]), lbl(1010, 840, '2 条腿', BLUE, [4, '鸡两'], { size: 56 })], E('4 − 2 = 2', 690, [4, '四减'], [4, '多两条'], { x: 1480, size: 110 }))
  })

  /* 5 三轮车和小汽车 */
  S.push({
    tag: '第一招 | 三轮车和小汽车',
    beats: [
      B('三轮车和小汽车一共 5 辆，18 个轮子。', '停车场里，三轮车和小汽车一共五辆，十八个轮子。', Q),
      B('三轮车有几辆？', '三轮车有几辆？', ASK),
      B('先当全是三轮车：3 × 5 = 15 个；', '先当^成全是三轮车：三乘五，十五个轮子；'),
      B('换 1 辆小汽车，只多 1 个：16、17、18！', '换成一辆小汽车，只多一个轮子：十六，十七，十八，正好！', UP),
      B('看清楚问的是谁：三轮车有 2 辆！', '看清楚，问的是三轮车：有两辆！', OK)
    ],
    els: cat([ttl('三轮车和小汽车一共 5 辆，18 个轮子，三轮车有几辆？')], [car(3, 680, 480, 290, [0, 0.3], { out: [2, 0] }), lbl(680, 670, '3 个轮子', BLUE, [0, 0.5], { size: 56, out: [2, 0] }), car(4, 1240, 480, 290, [0, '小汽车'], { out: [2, 0] }), lbl(1240, 670, '4 个轮子', RED, [0, '小汽车', 0.2], { size: 56, out: [2, 0] })], swap(5, row(480, 240), 380, 190, [2, 0.1], C(3), C(4), { 4: [3, '十六'], 3: [3, '十七'], 2: [3, '十八'] }), tab(['三轮车', '小汽车', '轮子'], [[5, 0, 15], [4, 1, 16], [3, 2, 17], [2, 3, 18]], [[2, '全是'], [3, '十六'], [3, '十七'], [3, '十八']], { x: 240, y: 520, L: 190, w: 145, h: 78, at: [2, 0], plus: ['+1', [[3, '十六'], [3, '十七'], [3, '十八']]], hit: [3, [3, '正好']] }), [
      num(1430, 580, '3 × 5 = 15', BLUE, [2, '三乘'], 88), stamp(1430, 720, '三轮车 2 辆', [4, '有两辆'], { size: 66 })])
  })

  /* 6 本子 */
  S.push({
    tag: '第一招 | 换一本多几元',
    beats: [
      B('买 6 本本子，有 2 元一本、5 元一本，', '买六本本子，有的两元一本，有的五元一本，', Q),
      B('一共 24 元。5 元的买了几本？', '一共花了二十四元。五元的，买了几本？', ASK),
      B('先当全是 2 元的：2 × 6 = 12 元；', '先当^成全是两元的：二乘六，十二元；'),
      B('换 1 本 5 元的，多 5 − 2 = 3 元。', '换一本五元的，多几元？五减二，多三元。'),
      B('3 元 3 元地加：15、18、21、24！', '三元三元地^加：十五，十八，二十一，二十四，正好！', UP),
      B('换了 4 次，5 元的有 4 本！', '换了四次，五元的，就有四本！', OK)
    ],
    els: cat([ttl('买 6 本本子，2 元和 5 元的，一共 24 元，5 元的有几本？', 54)], [book(2, 700, 480, 260, [0, 0.3], { out: [2, 0] }), lbl(700, 670, '2 元一本', BLUE, [0, '两元'], { size: 56, out: [2, 0] }), book(5, 1220, 480, 260, [0, '五元'], { out: [2, 0] }), lbl(1220, 670, '5 元一本', RED, [0, '五元'], { size: 56, out: [2, 0] })], swap(6, row(435, 210), 375, 165, [2, 0.1], function (x, y, s, a, o) { return book(2, x, y, s, a, o) }, function (x, y, s, a, o) { return book(5, x, y, s, a, o) }, { 5: [4, '十五'], 4: [4, '十八'], 3: [4, '二十一'], 2: [4, '二十四'] }), tab(['2 元', '5 元', '共几元'], [[6, 0, 12], [5, 1, 15], [4, 2, 18], [3, 3, 21], [2, 4, 24]], [[2, '全是'], [4, '十五'], [4, '十八'], [4, '二十一'], [4, '二十四']], { x: 200, y: 510, L: 180, w: 135, h: 78, at: [2, 0], plus: ['+3', [[4, '十五'], [4, '十八'], [4, '二十一'], [4, '二十四']]], hit: [4, [4, '正好']] }), [
      num(1450, 545, '2 × 6 = 12', BLUE, [2, '二乘'], 84), num(1450, 660, '5 − 2 = 3', RED, [3, '五减'], 84), stamp(1450, 780, '5 元的 4 本', [5, '四本'], { size: 62 })])
  })

  /* 7 你来试 */
  S.push({
    tag: '第一招 | 你来试',
    beats: [
      B('你来试：1 元和 5 元的纸币，一共 5 张，', '你来试：一元和五元的纸币，一共五张，', Q),
      B('合起来是 13 元。5 元的有几张？', '合起来是十三元。五元的，有几张？', Q5),
      B('先当全是 1 元的：5 元，不够。', '先当^成全是一元的：五张，五元，不够。'),
      B('换 1 张，多 5 − 1 = 4 元：9 元、13 元！', '换一张五元的，多四元：九元，十三元，正好！', UP),
      B('5 元的有 2 张！', '换了两次，五元的，有两张！', OK)
    ],
    els: cat(ask('1 元和 5 元的纸币一共 5 张，合起来 13 元', [0, 0.2], '5 元的有几张？', [1, '五元的']), [bill(1, 420, 390, 150, [0, '一元'], { out: [2, 0], anim: 'pop' }), bill(5, 620, 390, 150, [0, '五元'], { out: [2, 0], anim: 'pop' })],
      swap(5, row(290, 165), 390, 145, [2, 0], function (x, y, s, a, o) { return bill(1, x, y, s, a, o) }, function (x, y, s, a, o) { return bill(5, x, y, s, a, o) }, { 4: [3, '九元'], 3: [3, '十三元'] }, { anim: 'pop' }), tab(['1 元', '5 元', '共几元'], [[5, 0, 5], [4, 1, 9], [3, 2, 13]], [[2, '全是'], [3, '九元'], [3, '十三元']], { x: 160, y: 470, L: 180, w: 115, n: 6, h: 74, at: [0, 0.5], plus: ['+4', [[3, '九元'], [3, '十三元']]], hit: [2, [3, '正好']] }), [
        slot('a7', 1400, 480, [1, '五元的'], 170), lbl(1540, 480, '张', INK, [1, '五元的'], { size: 60 }), think('a7', [1, '几张', 0.4]), fill('a7', [4, '两张'], '2'), num(1400, 700, '5 − 1 = 4', RED, [3, 0], 92)])
  })

  S.push(H.mapScene(M, 1, '第一招学会了！能不能一下看出换几只？', '第一招学会了！可是一个一个换，有点慢。能不能一下看出，要换几只~？'))

  /* 9 第二招 */
  var X9 = row(300, 220)
  S.push({
    tag: '第二招 | 先全画成鸡，再添腿',
    beats: [
      B('鸡和兔一共 7 只，20 条腿。兔有几只？', '鸡和兔一共七只~，二十条腿。兔有几只~？', ASK),
      B('第二招：先画 7 个头，每个头画 2 条腿，', '第二招：先画七个头，每个头下面，画两条腿，'),
      B('全当成鸡，画了 14 条，还差 6 条。', '全当^成鸡，画了十四条。二十减十四，还差^六条。'),
      B('2 条 2 条地添：1 只、2 只、3 只，添完了！', '两条两条地^添：添一只~，添两只~，添三只~，六条添完了！', UP),
      B('添过的就是兔：6 ÷ 2 = 3，3 只！', '添过腿的，就是兔：六除以二，兔有三只~！', OK),
      B('没添的是鸡，7 − 3 = 4 只。', '没添的是鸡，七减三，四只~。', { pause: 0.4 })
    ],
    els: cat([ttl('鸡和兔一共 7 只，20 条腿，兔有几只？')], [JI(720, 460, 240, [0, 0.3], { out: [1, 0] }), TU(1200, 460, 250, [0, 0.5], { out: [1, 0] })], flat(rep(7, function (i) { return [tou(X9(i), 370, 46, [1, '七个头', i * 0.1]), tui(X9(i), 370, 46, 2, 4, 'tui', [1, '画两条', i * 0.12])] })), rep(3, function (i) { return tui(X9(i), 370, 46, 2, 4, 'tian', [3, ['添一只', '添两只', '添三只'][i]]) }), [
      brace(X9(0) - 70, X9(2) + 70, 560, '兔 3 只', RED, [4, '就是兔']), brace(X9(3) - 60, X9(6) + 60, 560, '鸡 4 只', BLUE, [5, 0]),
      num(520, 690, '2 × 7 = 14', BLUE, [2, '画了'], 92), num(1380, 690, '20 − 14 = 6', RED, [2, '二十减'], 92), num(520, 820, '6 ÷ 2 = 3', RED, [4, '六除'], 92), num(1380, 820, '7 − 3 = 4', BLUE, [5, '七减'], 92)])
  })

  /* 10 小心 */
  S.push({
    tag: '第二招 | 小心，只添两条',
    beats: [
      B('小心！兔 4 条腿，就添 4 条吗？', '小心！兔有四条腿，那就添四条吗？', ASK),
      B('不对！本来就有 2 条，再添 4 条，变 6 条了！', '不对！本来就有两条，再添四条，变成六条腿的怪物啦！', { pitch: '+8Hz' }),
      B('一只只添 2 条，添到够 4 条！', '每一只~，只要添两条，添到够四条，就是兔！', { pitch: '+5Hz', pause: 0.6 })
    ],
    els: cat([ttl('兔有 4 条腿，每只添几条？'), tou(560, 440, 80, [0, 0.3]), tui(560, 440, 80, 2, 6, 'tui', [0, 0.4]), tui(560, 440, 80, 2, 6, 'tian', [0, '添四条']), lbl(560, 700, '添 4 条', RED, [0, '添四条'], { size: 60 }), lbl(560, 795, '6 条腿的怪物！', RED, [1, '六条'], { size: 60 }), cross(770, 440, [1, 0], 120),
      tou(1360, 440, 80, [2, 0]), tui(1360, 440, 80, 2, 4, 'tui', [2, 0]), tui(1360, 440, 80, 2, 4, 'tian', [2, '添两条']), lbl(1360, 700, '添 2 条', GREEN, [2, '添两条'], { size: 60 }), lbl(1360, 795, '4 条腿，是兔', GREEN, [2, '就是兔'], { size: 60 }), check(1580, 440, [2, '就是兔'])])
  })

  /* 11 你来试 */
  var X11 = row(230, 190)
  S.push({
    tag: '第二招 | 你来试',
    beats: [
      B('你来试：自行车和三轮车一共 6 辆，', '你来试：自行车和三轮车，一共六辆，', Q),
      B('16 个轮子。三轮车有几辆？', '十六个轮子。三轮车有几辆？', Q5),
      B('全画成自行车：2 × 6 = 12 个轮子，', '先全画成自行车，每辆两个轮子，十二个，'),
      B('还差 16 − 12 = 4 个。', '十六减十二，还差^四个。'),
      B('每辆只添 1 个，三轮车有 4 辆！', '每辆只添一个，就变成三轮车，正好添四辆！', OK)
    ],
    els: cat(ask('自行车和三轮车一共 6 辆，16 个轮子', [0, 0.2], '三轮车有几辆？', [1, '三轮车']), [car(2, 520, 490, 210, [0, '自行车'], { out: [2, 0] }), car(3, 860, 490, 210, [0, '三轮车'], { out: [2, 0] })], flat(rep(6, function (i) { return [tou(X11(i), 440, 44, [2, 0.1 + i * 0.05]), tui(X11(i), 440, 44, 2, 3, 'tui', [2, '每辆', i * 0.08], { wheel: true, w: 150 })] })), rep(4, function (i) { return tui(X11(i), 440, 44, 2, 3, 'tian', [4, '添一个', i * 0.3], { wheel: true, w: 150 }) }), [
      slot('a11', 1520, 480, [1, '三轮车'], 170), lbl(1660, 480, '辆', INK, [1, '三轮车'], { size: 60 }), think('a11', [1, '几辆', 0.4]), fill('a11', [4, '四辆'], '4'), num(400, 780, '2 × 6 = 12', BLUE, [2, '十二'], 92), num(1420, 780, '16 − 12 = 4', RED, [3, 0], 92)])
  })

  S.push(H.mapScene(M, 2, '两招都学会了！来个挑战！', '两招都学会了！来个挑战！'))

  /* 13 挑战一 */
  var X13 = row(230, 215)
  S.push({
    tag: '挑战 | 蛐蛐和蜘蛛',
    beats: [
      B('挑战一：蛐蛐 6 条腿，蜘蛛 8 条腿，', '挑战一：蛐蛐六条腿，蜘蛛八条腿，', Q),
      B('一共 5 只，36 条腿。蛐蛐有几只？', '一共五只~，三十六条腿。蛐蛐有几只~？', Q5),
      B('先全画成蛐蛐：6 × 5 = 30 条，还差 6 条；', '先全画成蛐蛐，每只~六条，一共三十条，还差^六条；'),
      B('每只添 2 条变蜘蛛，6 ÷ 2 = 3 只蜘蛛；', '每只~添两条，就变成蜘蛛，六除以二，三只~蜘蛛；'),
      B('问的是蛐蛐：5 − 3 = 2 只！', '问的是蛐蛐：五减三，两只~！', OK)
    ],
    els: cat(ask('蛐蛐 6 条腿，蜘蛛 8 条腿，一共 5 只，36 条腿', [0, 0.2], '蛐蛐有几只？', [1, '蛐蛐']), flat(rep(5, function (i) { return [tou(X13(i), 430, 44, [0, 0.4 + i * 0.1]), tui(X13(i), 430, 44, 6, 8, 'tui', [2, '每只', i * 0.1], { w: 180 })] })), rep(3, function (i) { return tui(X13(i), 430, 44, 6, 8, 'tian', [3, '添两条', i * 0.35], { w: 180 }) }), [
      brace(X13(0) - 90, X13(2) + 90, 625, '蜘蛛 3 只', RED, [3, '三只']), brace(X13(3) - 90, X13(4) + 90, 625, '蛐蛐', BLUE, [4, 0]),
      slot('a13', 1520, 480, [1, '蛐蛐'], 170), lbl(1660, 480, '只', INK, [1, '蛐蛐'], { size: 60 }), think('a13', [1, '几只', 0.4]), fill('a13', [4, '两只'], '2'), num(380, 800, '36 − 30 = 6', BLUE, [2, '还差'], 84), num(960, 800, '6 ÷ 2 = 3', RED, [3, '六除'], 84), num(1500, 800, '5 − 3 = 2', GREEN, [4, '五减'], 84)])
  })

  /* 14 挑战二 */
  S.push({
    tag: '挑战 | 五元和十元',
    beats: [
      B('挑战二：5 元和 10 元的纸币一共 7 张，', '挑战二：五元和十元的纸币，一共七张，', Q),
      B('合起来 50 元。5 元的有几张？', '合起来是五十元。五元的，有几张？', Q5),
      B('先当全是 5 元的：5 × 7 = 35 元；', '先当^成全是五元的：五乘七，三十五元；'),
      B('换 1 张多 5 元：40、45、50，换了 3 张。', '换一张十元的，多五元：四十，四十五，五十，换了三张。'),
      B('10 元的 3 张，5 元的 4 张！', '十元的三张，剩下五元的，有四张！', OK)
    ],
    els: cat(ask('5 元和 10 元的纸币一共 7 张，合起来 50 元', [0, 0.2], '5 元的有几张？', [1, '五元的']), [bill(5, 420, 390, 150, [0, '五元'], { out: [2, 0], anim: 'pop' }), bill(10, 620, 390, 150, [0, '十元'], { out: [2, 0], anim: 'pop' })],
      swap(7, row(190, 142), 390, 132, [2, 0], function (x, y, s, a, o) { return bill(5, x, y, s, a, o) }, function (x, y, s, a, o) { return bill(10, x, y, s, a, o) }, { 6: [3, '四十，'], 5: [3, '四十五'], 4: [3, '五十，'] }, { anim: 'pop' }), tab(['5 元', '10 元', '共几元'], [[7, 0, 35], [6, 1, 40], [5, 2, 45], [4, 3, 50]], [[2, '全是'], [3, '四十，'], [3, '四十五'], [3, '五十，']], { x: 160, y: 470, L: 180, w: 115, n: 7, h: 74, at: [0, 0.5], plus: ['+5', [[3, '四十，'], [3, '四十五'], [3, '五十，']]], hit: [3, [4, 0]] }), [
        slot('a14', 1450, 480, [1, '五元的'], 170), lbl(1590, 480, '张', INK, [1, '五元的'], { size: 60 }), think('a14', [1, '几张', 0.4]), fill('a14', [4, '四张'], '4'), num(1450, 700, '7 − 3 = 4', GREEN, [4, '剩下'], 92)])
  })

  S.push(H.chant([['先当全是鸡，', '先当^全是鸡，'], ['数腿差几条；', '数^腿，差^几条；'], ['添上两条变成兔，', '添上两条，变成兔，'], ['添完一数就知道。', '添完一数^，就知道。']]))
  S.push(H.ending(M, [['想一想：鸡和兔一共 6 只，', '想一想：鸡和兔一共六只~，', '鸡和兔一共 6 只，腿会是 15 条吗？'], ['腿会是 15 条吗？', '腿，会是十五条吗？'], ['最多几条？最少几条？', '最多几条？最少几条？', '最多几条？最少几条？']]))

  S.cover = H.cover('解决问题', '鸡兔同笼：列表和画图', '5 个头，14 条腿，各有几只？', [JI(560, 690, 230, 0), TU(830, 690, 240, 0), JI(1100, 690, 230, 0), TU(1370, 690, 240, 0), cage(965, 655, 1180, 400, 0)])
  S.cover.els[1].size = 120
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
