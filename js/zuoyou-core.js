/**
 * 左右练习出题规则（纯函数，无 DOM；tools/check-zuoyou.js 校验）。
 *
 * 四档按孩子分左右的顺序（2026-12-08 站长定）：
 *   L1 我的左右：小朋友背对着你（和你同一个方向），他的左手就在你的左边
 *   L2 排排队  ：一排东西，从左数 / 从右数、谁挨着谁、谁在谁哪一边
 *   L3 走格子  ：5×5 方格，从星星出发按「向右 2 格、向上 1 格」走，到了谁那里
 *   L4 面对面  ：小朋友面对着你，他的右手在你的左边——换到对方的角度想，最难，放最后
 *
 * 「左 / 右」一律指图上那个小朋友自己的左右（L1、L4），或看纸的人的左右（L2、L3）。
 * 每张卷左、右两种答案大致各一半，防止孩子一路蒙同一个。
 */
(function (root) {
  'use strict'

  var DIFF = ['入门', '简单', '中等', '挑战']
  var LEVELS = {
    L1: { key: 'L1', no: 1, name: '我的左右', kind: 'body', face: 'back', perPage: 9 },
    L2: { key: 'L2', no: 2, name: '排排队', kind: 'row', perPage: 8 },
    L3: { key: 'L3', no: 3, name: '走格子', kind: 'grid', perPage: 6 },
    L4: { key: 'L4', no: 4, name: '面对面', kind: 'body', face: 'front', perPage: 9 }
  }
  var LEVEL_ORDER = ['L1', 'L2', 'L3', 'L4']

  /* 图上的东西（画法在 js/zuoyou-render.js 的 ICONS）。不用鱼、汽车这类有「朝向」的，免得和左右搅在一起 */
  var THINGS = {
    apple: '苹果', star: '星星', flower: '花', umbrella: '雨伞', balloon: '气球', ball: '皮球',
    bell: '铃铛', house: '房子', tree: '树', heart: '爱心', moon: '月亮', mushroom: '蘑菇'
  }
  var THING_KEYS = Object.keys(THINGS)
  /* 拿在手里的 */
  var HOLDABLE = ['apple', 'flower', 'umbrella', 'balloon', 'ball', 'bell', 'heart', 'mushroom', 'star']
  /* 走格子里星星是起点，不当东西摆 */
  var GRID_THINGS = THING_KEYS.filter(function (k) { return k !== 'star' })
  var GRID_N = 5
  var ROW_N = 6

  var SIDE_TEXT = { L: '左', R: '右' }

  function levelOf(key) {
    return LEVELS[key] || LEVELS.L1
  }

  /* 可复现随机源：与 migong-core / huochai-core 同一份 */
  function makeRandom(seed) {
    var t = seed >>> 0
    t = Math.imul(t ^ (t >>> 16), 0x85ebca6b)
    t = Math.imul(t ^ (t >>> 13), 0xc2b2ae35)
    t = (t ^ (t >>> 16)) >>> 0
    return function () {
      t = (t + 0x6d2b79f5) >>> 0
      var r = Math.imul(t ^ (t >>> 15), t | 1)
      r ^= r + Math.imul(r ^ (r >>> 7), r | 61)
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296
    }
  }

  function shuffle(arr, rnd) {
    var a = arr.slice()
    for (var k = a.length - 1; k > 0; k--) {
      var j = Math.floor(rnd() * (k + 1))
      var t = a[k]; a[k] = a[j]; a[j] = t
    }
    return a
  }
  function pick(arr, rnd) {
    return arr[Math.floor(rnd() * arr.length)]
  }
  function randInt(min, max, rnd) {
    return min + Math.floor(rnd() * (max - min + 1))
  }

  /* n 个「L / R」，各占一半（奇数时多出的那个随机），再打乱 */
  function balancedSides(n, rnd) {
    var out = []
    for (var i = 0; i < n; i++) out.push(i % 2 ? 'R' : 'L')
    if (n % 2 && rnd() < 0.5) out[n - 1] = 'R'
    return shuffle(out, rnd)
  }
  /* n 个题型轮着来，再打乱（每种题型数量差不超过 1） */
  function spreadTypes(types, n, rnd) {
    var base = shuffle(types, rnd)
    var out = []
    for (var i = 0; i < n; i++) out.push(base[i % base.length])
    return shuffle(out, rnd)
  }

  /* ---------- L1 / L4：小朋友身上的左右 ----------
     题型：hold 他右手拿着什么（圈出来）；which 苹果在他哪只手（勾左 / 右）；
          raise 他举起的是哪只手；foot 星星贴在他哪只脚上。side = 答案在他自己的哪一边。 */
  var BODY_TYPES = ['hold', 'which', 'raise', 'foot']

  function bodyItem(type, side, face, rnd) {
    var q = { kind: 'body', type: type, face: face, side: side }
    var two = shuffle(HOLDABLE, rnd).slice(0, 2)
    if (type === 'raise') {
      /* 举起的那只手空着，另一只手拿一样东西（同一张卷上的举手题才不会长得一模一样） */
      q.held = {}
      q.held[side === 'L' ? 'R' : 'L'] = two[0]
    } else {
      q.held = { L: two[0], R: two[1] }
    }
    if (type === 'hold' || type === 'which') q.thing = q.held[side]
    return q
  }

  /* ---------- L2：一排东西 ----------
     nth   从左 / 右数第 n 个是谁（圈）      ans: 下标
     next  X 右边 / 左边挨着的是谁（圈）      ans: 下标
     count X 左边 / 右边有几个（写数）        ans: 个数
     side  X 在 Y 的哪一边（勾）              ans: 'L' / 'R'
     dir 是题目里说的那个方向，整张卷 dir 左右各半。 */
  var ROW_TYPES = ['nth', 'next', 'count', 'side']

  function rowItem(type, dir, rnd) {
    var row = shuffle(THING_KEYS, rnd).slice(0, ROW_N)
    var q = { kind: 'row', type: type, dir: dir, row: row }
    var last = ROW_N - 1
    if (type === 'nth') {
      q.n = randInt(2, last, rnd) /* 第 2～5 个：第 1 个太容易，第 6 个就是另一头的第 1 个 */
      q.ans = dir === 'L' ? q.n - 1 : ROW_N - q.n
    } else if (type === 'next') {
      q.at = dir === 'R' ? randInt(0, last - 1, rnd) : randInt(1, last, rnd)
      q.ans = dir === 'R' ? q.at + 1 : q.at - 1
    } else if (type === 'count') {
      q.at = randInt(1, last - 1, rnd) /* 不在两头：数出来至少 1 个，不出 0 */
      q.ans = dir === 'L' ? q.at : last - q.at
    } else {
      /* side：问「X 在 Y 的哪一边」，答案就是 dir */
      var two = shuffle([0, 1, 2, 3, 4, 5], rnd).slice(0, 2)
      var lo = Math.min(two[0], two[1])
      var hi = Math.max(two[0], two[1])
      q.at = dir === 'L' ? lo : hi
      q.ref = dir === 'L' ? hi : lo
      q.ans = dir
    }
    return q
  }

  /* ---------- L3：走格子 ----------
     5×5，x 向右、y 向下（第 0 行在最上面）。走 2～3 步、横竖交替，至少一步是横着走，
     横向总位移不为 0（这样「左右弄反」会走到另一个格子）。
     终点放答案；左右弄反、上下弄反会到的格子也各放一样东西，孩子弄反了会圈错而不是落空。 */
  var DIRS = { R: [1, 0], L: [-1, 0], U: [0, -1], D: [0, 1] }

  function inGrid(x, y) {
    return x >= 0 && y >= 0 && x < GRID_N && y < GRID_N
  }

  function walk(start, steps) {
    var x = start[0]
    var y = start[1]
    steps.forEach(function (s) {
      x += DIRS[s.dir][0] * s.n
      y += DIRS[s.dir][1] * s.n
    })
    return [x, y]
  }

  function tryGrid(rnd) {
    var start = [randInt(0, GRID_N - 1, rnd), randInt(0, GRID_N - 1, rnd)]
    var count = rnd() < 0.5 ? 2 : 3
    var horiz = rnd() < 0.5
    var steps = []
    var x = start[0]
    var y = start[1]
    for (var i = 0; i < count; i++) {
      var opts = []
      ;(horiz ? ['L', 'R'] : ['U', 'D']).forEach(function (d) {
        for (var n = 1; n <= 3; n++) {
          if (inGrid(x + DIRS[d][0] * n, y + DIRS[d][1] * n)) opts.push({ dir: d, n: n })
        }
      })
      if (!opts.length) return null
      var s = pick(opts, rnd)
      steps.push(s)
      x += DIRS[s.dir][0] * s.n
      y += DIRS[s.dir][1] * s.n
      horiz = !horiz
    }
    var dx = x - start[0]
    var dy = y - start[1]
    if (dx === 0) return null
    var dest = [x, y]
    var cells = {}
    function key(p) { return p[0] + ',' + p[1] }
    cells[key(start)] = 'start'
    var things = shuffle(GRID_THINGS, rnd)
    var used = 0
    var items = []
    function put(p) {
      if (!inGrid(p[0], p[1]) || cells[key(p)]) return
      cells[key(p)] = things[used]
      items.push({ x: p[0], y: p[1], thing: things[used] })
      used++
    }
    put(dest)
    put([start[0] - dx, y])                 /* 左右弄反 */
    if (dy !== 0) put([x, start[1] - dy])  /* 上下弄反 */
    var guard = 0
    while (items.length < 6 && guard++ < 200) put([randInt(0, GRID_N - 1, rnd), randInt(0, GRID_N - 1, rnd)])
    return { kind: 'grid', start: start, steps: steps, dest: dest, things: items, thing: items[0].thing }
  }

  function gridItem(rnd) {
    for (;;) {
      var q = tryGrid(rnd)
      if (q) return q
    }
  }

  /* 同一张卷不出一模一样的题 */
  function sigOf(q) {
    return JSON.stringify(q)
  }

  function generate(s) {
    var lv = levelOf(s.level)
    var rnd = s.seed ? makeRandom(s.seed) : Math.random
    var n = lv.perPage * s.count
    var items = []
    var seen = {}
    function add(make) {
      for (var t = 0; t < 30; t++) {
        var q = make()
        var sig = sigOf(q)
        if (!seen[sig]) {
          seen[sig] = 1
          items.push(q)
          return
        }
      }
      items.push(make())
    }
    if (lv.kind === 'body') {
      var types = spreadTypes(BODY_TYPES, n, rnd)
      var sides = balancedSides(n, rnd)
      for (var i = 0; i < n; i++) add(bodyItem.bind(null, types[i], sides[i], lv.face, rnd))
    } else if (lv.kind === 'row') {
      var rtypes = spreadTypes(ROW_TYPES, n, rnd)
      var dirs = balancedSides(n, rnd)
      for (var k = 0; k < n; k++) add(rowItem.bind(null, rtypes[k], dirs[k], rnd))
    } else {
      for (var g = 0; g < n; g++) add(gridItem.bind(null, rnd))
    }
    return { items: items, perPage: lv.perPage }
  }

  /* 答案的文字（答案页用；东西另画小图） */
  function answerOf(q) {
    if (q.kind === 'body') {
      if (q.type === 'hold') return { thing: q.thing }
      return { text: SIDE_TEXT[q.side] + (q.type === 'foot' ? '脚' : '手') }
    }
    if (q.kind === 'row') {
      if (q.type === 'count') return { text: q.ans + ' 个' }
      if (q.type === 'side') return { text: SIDE_TEXT[q.ans] + '边' }
      return { thing: q.row[q.ans] }
    }
    return { thing: q.thing }
  }

  function titleFor(s) {
    var lv = levelOf(s.level)
    return '左右练习 · ' + DIFF[lv.no - 1] + ' · ' + lv.name
  }

  root.SumSum = root.SumSum || {}
  root.SumSum.zuoyou = {
    DIFF: DIFF,
    LEVELS: LEVELS,
    LEVEL_ORDER: LEVEL_ORDER,
    THINGS: THINGS,
    HOLDABLE: HOLDABLE,
    GRID_N: GRID_N,
    ROW_N: ROW_N,
    SIDE_TEXT: SIDE_TEXT,
    DIRS: DIRS,
    levelOf: levelOf,
    makeRandom: makeRandom,
    walk: walk,
    generate: generate,
    answerOf: answerOf,
    titleFor: titleFor
  }
})(typeof window !== 'undefined' ? window : globalThis)
