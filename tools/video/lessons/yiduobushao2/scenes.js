/* 移多补少（提高篇）讲解视频分镜。约定同数字谜那版：at/out/dim 用 beat 序号或 [beat, 秒]。
 * 新增：row() 生成一排可移动的物品；move() 让物品沿弧线飞到另一排的某个位置。 */
var SCENES = (function () {
  var YA = 380, YB = 590, X0 = 480, G = 92
  var BOY = '#3f7fc4', GIRL = '#d9443a'

  function slotX(k) { return X0 + k * G }
  function rowY(r) { return r === 'A' ? YA : YB }

  /* 一排物品：返回元素数组；每个物品带 path（[时间, 排, 位]，第一项是出场位置） */
  function row(prefix, kind, r, n, at, stagger) {
    var els = []
    for (var k = 0; k < n; k++) {
      els.push({ t: 'item', id: prefix + k, k: kind, path: [[null, r, k]], at: [Array.isArray(at) ? at[0] : at, (Array.isArray(at) ? at[1] : 0) + k * (stagger || 0.06)] })
    }
    return els
  }
  function move(els, ids, r, slot0, beat, delay, gap) {
    ids.forEach(function (id, j) {
      var e = els.filter(function (x) { return x.id === id })[0]
      e.path.push([[beat, (delay || 0) + j * (gap || 0.35)], r, slot0 + j])
    })
  }
  function ids(prefix, from, to) {
    var a = []
    for (var k = from; k <= to; k++) a.push(prefix + k)
    return a
  }
  function names(a, b, ca, cb, at) {
    return [
      { t: 'name', x: 330, y: YA, s: a, color: ca, at: at },
      { t: 'name', x: 330, y: YB, s: b, color: cb, at: [at, 0.15] }
    ]
  }
  function counter(r, seq, unit, at) {
    return { t: 'counter', x: 1720, y: rowY(r), seq: seq, unit: unit, at: at }
  }
  /* 把第 from..to 位框起来（虚线框），label 写在框上方 */
  function dbox(r, from, to, label, color, at, out) {
    var x1 = slotX(from) - 38, x2 = slotX(to) + 38
    return { t: 'dbox', x: (x1 + x2) / 2, y: rowY(r), w: x2 - x1, h: 120, label: label, color: color || GIRL, at: at, out: out }
  }
  function brace(r, from, to, label, color, at, out) {
    var x1 = slotX(from) - 34, x2 = slotX(to) + 34
    return { t: 'brace', x: (x1 + x2) / 2, y: rowY(r) + 82, w: x2 - x1, label: label, color: color || GIRL, at: at, out: out }
  }

  var S = []

  var GREEN = '#3d9a5c'

  /* 0 开场 */
  S.push({
    tag: null,
    beats: [
      { sub: '小朋友，你好！', say: '小朋友，你好！' },
      { sub: '今天，我们再多想一层。', say: '今天，我们再多想一层。' }
    ],
    els: [
      { t: 'txt', x: 960, y: 285, s: '奥数 · 数与计算 · 提高篇', size: 40, color: '#8a7f72', font: 'kai', at: 0, anim: 'fade' },
      { t: 'tape', x: 960, y: 430, s: '移多补少', size: 130, at: [0, 0.2] },
      { t: 'stamp', x: 1370, y: 340, s: '提高篇', color: GIRL, size: 44, rot: -8, at: 1 },
      { t: 'item', k: 'candy', path: [[null, 'X', 0]], x: 640, y: 690, rot: -12, at: [0, 0.6], size: 1.5 },
      { t: 'item', k: 'candy2', path: [[null, 'X', 0]], x: 960, y: 715, rot: 8, at: [0, 0.75], size: 1.5 },
      { t: 'item', k: 'candy3', path: [[null, 'X', 0]], x: 1280, y: 690, rot: -6, at: [0, 0.9], size: 1.5 }
    ]
  })

  /* 1 两个秘密：移 1 颗差距缩小 2；总数不变 */
  var e1 = [].concat(
    names('小明', '小红', BOY, GIRL, 0),
    row('a', 'candy', 'A', 8, [0, 0.2], 0.03),
    row('b', 'candy2', 'B', 4, [0, 0.5], 0.03)
  )
  move(e1, ['a7'], 'B', 4, 1, 0.9)
  e1 = e1.concat([
    counter('A', [[[0, 0.2], '8'], [[1, 1.6], '7']], '颗', [0, 0.2]),
    counter('B', [[[0, 0.5], '4'], [[1, 1.6], '5']], '颗', [0, 0.5]),
    dbox('A', 4, 7, '差 4 颗', GIRL, [0, 2.4], 1),
    { t: 'pilltxt', x: 1560, y: YA, s: '−1', color: BOY, at: [2, 0.6], out: 4 },
    { t: 'pilltxt', x: 1560, y: YB, s: '+1', color: GIRL, at: [2, 1.4], out: 4 },
    dbox('A', 5, 6, '差 2 颗', GIRL, [2, 3.0], 4),
    { t: 'tape', x: 960, y: 800, s: '每移 1 个，差距缩小 2 个', size: 50, at: 3, out: 4 },
    { t: 'txt', x: 700, y: 790, s: '8 + 4 = 12', size: 60, font: 'num', at: [4, 3.6], out: 6 },
    { t: 'txt', x: 1110, y: 790, s: '7 + 5 = 12', size: 60, font: 'num', at: [4, 5.2], out: 6 },
    { t: 'stamp', x: 1480, y: 790, s: '总数不变', color: GREEN, size: 40, rot: -6, at: [4, 6.4], out: 6 },
    { t: 'card', x: 760, y: 805, title: '第一招', sub: '移过头', color: GIRL, at: [6, 0.6] },
    { t: 'card', x: 1160, y: 805, title: '第二招', sub: '先留下', color: BOY, at: [6, 1.6] }
  ])
  S.push({
    tag: '移多补少（提高）',
    beats: [
      { sub: '还记得吗？小明 8 颗，小红 4 颗，相差 4 颗。', say: '还记得吗？小明八颗，小红四颗，相差四颗。' },
      { sub: '现在，小明给小红 1 颗——', say: '现在，小明给小红一颗——' },
      { sub: '小明少了 1 颗，小红多了 1 颗，差距一下子从 4 变成了 2！', say: '小明少了一颗，小红多了一颗，差距一下子，从四变成了二！' },
      { sub: '这是第一个秘密：每移 1 个，差距缩小 2 个。', say: '这是第一个秘密：每移一个，差距缩小两个。' },
      { sub: '第二个秘密：移来移去，两人的总数不变。8 + 4 = 12，7 + 5 还是 12。', say: '第二个秘密：移来移去，两人的总数不变。八加四等于十二，七加五，还是十二。' },
      { sub: '有了这两个秘密，今天的题就难不倒你。', say: '有了这两个秘密，今天的题，就难不倒你。' },
      { sub: '今天教你两招：移过头怎么办，想留一点差怎么办。', say: '今天教你两招：移过头了怎么办，想留一点差，又怎么办。' }
    ],
    els: e1
  })

  /* 2 第一招：移过头（小明 10，小红 6，给 3 颗） */
  var e2 = [].concat(
    [{ t: 'big', x: 960, y: 470, title: '第一招', sub: '移过头', color: GIRL, at: 0, out: 1 }],
    names('小明', '小红', BOY, GIRL, 1),
    row('a', 'candy', 'A', 10, [1, 0.2], 0.03),
    row('b', 'candy2', 'B', 6, [1, 0.5], 0.03)
  )
  move(e2, ids('a', 7, 9), 'B', 6, 5, 1.0, 0.35)
  e2 = e2.concat([
    counter('A', [[[1, 0.2], '10'], [[5, 2.2], '7']], '颗', [1, 0.2]),
    counter('B', [[[1, 0.5], '6'], [[5, 2.2], '9']], '颗', [1, 0.5]),
    dbox('A', 6, 9, '多 4 颗', GIRL, 2, [5, 0.9]),
    { t: 'txt', x: 960, y: 790, s: '10 − 6 = 4', size: 64, font: 'num', at: [2, 0.8], out: 3 },
    { t: 'txt', x: 960, y: 790, s: '3 + 3 = 6', size: 64, font: 'num', at: 3, out: 6 },
    { t: 'stamp', x: 1330, y: 790, s: '6 比 4 大', color: '#e09a2b', size: 40, rot: -5, at: 4, out: 6 },
    { t: 'stamp', x: 1720, y: 485, s: '反超啦！', color: GIRL, size: 40, rot: -8, at: [5, 2.4] },
    dbox('B', 7, 8, '多 2 颗', BOY, [6, 0.4]),
    { t: 'txt', x: 960, y: 790, s: '6 − 4 = 2', size: 64, font: 'num', at: 6, out: 7 },
    { t: 'txt', x: 960, y: 790, s: '10 − 3 = 7　　6 + 3 = 9', size: 60, font: 'num', at: 7 },
    { t: 'check', x: 1330, y: 785, at: [7, 4.2] }
  ])
  S.push({
    tag: '第一招 | 移过头',
    beats: [
      { sub: '第一招：移过头。', say: '第一招，移过头。' },
      { sub: '小明有 10 颗糖，小红有 6 颗。小明给了小红 3 颗，现在谁多？多几颗？', say: '小明有十颗糖，小红有六颗。小明给了小红三颗，现在谁多？多几颗？' },
      { sub: '先算原来差多少：10 − 6 = 4，小明多 4 颗。', say: '先算原来差多少：十减六，等于四，小明多四颗。' },
      { sub: '给了 3 颗，差距就缩小两个 3：3 + 3 = 6。', say: '给了三颗，差距就缩小两个三：三加三，等于六。' },
      { sub: '可原来只差 4 颗呀，缩小的 6 比 4 还大！', say: '可原来只差四颗呀，缩小的六，比四还大！' },
      { sub: '说明移过头了，小红反超啦！', say: '说明移过头了，小红反超啦！' },
      { sub: '反超几颗？6 − 4 = 2，现在小红多 2 颗。', say: '反超几颗？六减四，等于二，现在小红多两颗。' },
      { sub: '验一验：10 − 3 = 7，6 + 3 = 9，小红比小明多 2 颗，对啦！', say: '验一验：十减三等于七，六加三等于九，小红比小明多两颗，对啦！' }
    ],
    els: e2
  })

  /* 3 第二招：先留下（多 10 颗，给几颗后还多 2 颗）。画一组 13 和 3 来演示 */
  var e3 = [].concat(
    [{ t: 'big', x: 960, y: 470, title: '第二招', sub: '先留下', color: BOY, at: 0, out: 1 }],
    names('小明', '小红', BOY, GIRL, 2),
    row('a', 'candy', 'A', 13, [2, 0.0], 0.03),
    row('b', 'candy2', 'B', 3, [2, 0.3], 0.03)
  )
  move(e3, ids('a', 9, 12), 'B', 3, 5, 1.0, 0.3)
  e3 = e3.concat([
    { t: 'txt', x: 960, y: 470, s: '小明比小红多 10 颗', size: 60, font: 'kl', color: '#3a332d', at: [1, 0.3], out: 2 },
    counter('A', [[[2, 0.0], '13'], [[5, 2.4], '9']], '颗', [2, 0.0]),
    counter('B', [[[2, 0.3], '3'], [[5, 2.4], '7']], '颗', [2, 0.3]),
    dbox('A', 3, 12, '多 10 颗', GIRL, [2, 1.0], 3),
    dbox('A', 3, 4, '留 2 颗', GREEN, 3, [5, 0.9]),
    dbox('A', 7, 8, '多 2 颗', GREEN, [7, 0.4]),
    dbox('A', 5, 12, '剩 8 颗', GIRL, [3, 2.4], [5, 0.9]),
    { t: 'txt', x: 960, y: 790, s: '10 − 2 = 8', size: 64, font: 'num', at: [3, 2.4], out: 4 },
    { t: 'vline', x: (slotX(8) + slotX(9)) / 2, y: YA, h: 96, color: GIRL, at: 4, out: [5, 0.9] },
    brace('A', 5, 8, '4', GIRL, [4, 0.6], 6),
    brace('A', 9, 12, '4', GIRL, [4, 0.9], [5, 0.9]),
    { t: 'txt', x: 960, y: 790, s: '8 = 4 + 4', size: 64, font: 'num', at: 4, out: 6 },
    { t: 'txt', x: 960, y: 790, s: '10 − 2 = 8　　8 = 4 + 4', size: 60, font: 'num', at: 6, out: 7 },
    { t: 'txt', x: 960, y: 790, s: '9 − 7 = 2', size: 64, font: 'num', at: 7 },
    { t: 'check', x: 1190, y: 785, at: [7, 3.0] },
    { t: 'stamp', x: 1500, y: 790, s: '不是 10 的一半！', color: GIRL, size: 38, rot: -5, at: 8 }
  ])
  S.push({
    tag: '第二招 | 先留下',
    beats: [
      { sub: '第二招：先留下。', say: '第二招，先留下。' },
      { sub: '小明比小红多 10 颗糖。小明给小红几颗以后，还比小红多 2 颗？', say: '小明比小红多十颗糖。小明给小红几颗以后，还比小红多两颗？' },
      { sub: '画出来看看：小明多出来的，是这 10 颗。', say: '画出来看看：小明多出来的，是这十颗。' },
      { sub: '最后还要多 2 颗，就先把这 2 颗留在小明这儿。剩下 10 − 2 = 8 颗。', say: '最后还要多两颗，就先把这两颗，留在小明这儿。剩下十减二，等于八颗。' },
      { sub: '剩下的 8 颗，像基础篇那样分成两半：4 和 4。', say: '剩下的八颗，像基础篇那样，分成两半：四和四。' },
      { sub: '把一半给小红，就是 4 颗。', say: '把一半给小红，就是四颗。' },
      { sub: '列式：10 − 2 = 8，8 = 4 + 4，小明给小红 4 颗。', say: '列式：十减二等于八，八分成四和四，小明给小红四颗。' },
      { sub: '看图验一验：小明 9 颗，小红 7 颗，还多 2 颗，对啦！', say: '看图验一验：小明九颗，小红七颗，还多两颗，对啦！' },
      { sub: '可别直接用 10 的一半哦！要先把想留的 2 颗拿出来。', say: '可别直接用十的一半哦！要先把想留的两颗，拿出来。' }
    ],
    els: e3
  })

  /* 4 口诀（与网站讲解页一致） */
  S.push({
    tag: '记住口诀',
    beats: [
      { sub: '记住这四句口诀：', say: '记住这四句口诀：' },
      { sub: '每移一个缩小二，', say: '每移一个，缩小二，' },
      { sub: '总数永远不会变；', say: '总数，永远不会变；' },
      { sub: '移超一半就反超，', say: '移超一半，就反超，' },
      { sub: '先算再移不慌乱。', say: '先算再移，不慌乱。' }
    ],
    els: [
      { t: 'paper', x: 960, y: 480, w: 1180, h: 460, at: 0 },
      { t: 'chant', x: 690, y: 410, s: '每移一个缩小二，', color: GIRL, at: 1, size: 58 },
      { t: 'chant', x: 1230, y: 410, s: '总数永远不会变；', color: GREEN, at: 2, size: 58 },
      { t: 'chant', x: 690, y: 560, s: '移超一半就反超，', color: GIRL, at: 3, size: 58 },
      { t: 'chant', x: 1230, y: 560, s: '先算再移不慌乱。', color: BOY, at: 4, size: 58 }
    ]
  })

  /* 5 小挑战 1：乐乐 11 颗弹珠，朵朵 5 颗，给 5 颗 */
  var e5 = [].concat(
    names('乐乐', '朵朵', BOY, GIRL, 1),
    row('a', 'marble', 'A', 11, [1, 0.2], 0.03),
    row('b', 'marble', 'B', 5, [1, 0.8], 0.03)
  )
  move(e5, ids('a', 6, 10), 'B', 5, 4, 1.8, 0.3)
  e5 = e5.concat([
    counter('A', [[[1, 0.4], '11'], [[4, 3.4], '6']], '颗', [1, 0.4]),
    counter('B', [[[1, 1.0], '5'], [[4, 3.4], '10']], '颗', [1, 1.0]),
    { t: 'think', x: 960, y: 800, at: 2, out: 3, from: 3, small: true },
    dbox('A', 5, 10, '多 6 颗', GIRL, 3, [4, 1.7]),
    { t: 'txt', x: 960, y: 790, s: '11 − 5 = 6　　5 + 5 = 10', size: 60, font: 'num', at: [3, 0.6], out: 4 },
    { t: 'txt', x: 960, y: 790, s: '10 − 6 = 4', size: 64, font: 'num', at: 4, out: 5 },
    dbox('B', 6, 9, '多 4 颗', BOY, [4, 4.0]),
    { t: 'txt', x: 960, y: 790, s: '11 − 5 = 6　　5 + 5 = 10', size: 60, font: 'num', at: 5 },
    { t: 'check', x: 1360, y: 785, at: [5, 4.0] }
  ])
  S.push({
    tag: '小挑战 | 第 1 题',
    beats: [
      { sub: '小挑战，第一题：', say: '小挑战，第一题：' },
      { sub: '乐乐有 11 颗弹珠，朵朵有 5 颗。乐乐给了朵朵 5 颗，现在谁多？多几颗？', say: '乐乐有十一颗弹珠，朵朵有五颗。乐乐给了朵朵五颗，现在谁多？多几颗？' },
      { sub: '想一想。', say: '想一想。', pause: 4 },
      { sub: '揭晓答案：原来差 11 − 5 = 6；给 5 颗，差距缩小 5 + 5 = 10。', say: '揭晓答案：原来差十一减五，等于六；给五颗，差距缩小五加五，等于十。' },
      { sub: '10 比 6 大，移过头了！朵朵反超：10 − 6 = 4。', say: '十比六大，移过头了！朵朵反超：十减六，等于四。' },
      { sub: '验一验：乐乐剩 6 颗，朵朵有 10 颗，朵朵多 4 颗，对啦！', say: '验一验：乐乐剩六颗，朵朵有十颗，朵朵多四颗，对啦！' }
    ],
    els: e5
  })

  /* 6 小挑战 2：哥哥比妹妹多 8 个气球，给几个后还多 2 个。画一组 10 和 2 */
  var e6 = [].concat(
    names('哥哥', '妹妹', BOY, GIRL, 0),
    row('a', 'balloon', 'A', 10, [0, 0.4], 0.04),
    row('b', 'balloon2', 'B', 2, [0, 0.7], 0.04)
  )
  move(e6, ids('a', 7, 9), 'B', 2, 3, 1.4, 0.4)
  e6 = e6.concat([
    counter('A', [[[0, 0.4], '10'], [[3, 2.6], '7']], '个', [0, 0.4]),
    counter('B', [[[0, 0.7], '2'], [[3, 2.6], '5']], '个', [0, 0.7]),
    dbox('A', 2, 9, '多 8 个', GIRL, [0, 2.0], 2),
    { t: 'think', x: 960, y: 800, at: [1, 1.4], out: 2, from: 3, small: true },
    dbox('A', 2, 3, '留 2 个', GREEN, 2, [3, 1.3]),
    dbox('A', 5, 6, '多 2 个', GREEN, [4, 0.6]),
    dbox('A', 4, 9, '剩 6 个', GIRL, [2, 1.6], [3, 1.3]),
    { t: 'txt', x: 960, y: 790, s: '8 − 2 = 6', size: 64, font: 'num', at: [2, 1.6], out: 3 },
    brace('A', 4, 6, '3', GIRL, [3, 0.3], 4),
    brace('A', 7, 9, '3', GIRL, [3, 0.5], [3, 1.3]),
    { t: 'txt', x: 960, y: 790, s: '6 = 3 + 3', size: 64, font: 'num', at: 3, out: 4 },
    { t: 'txt', x: 960, y: 790, s: '7 − 5 = 2', size: 64, font: 'num', at: 4 },
    { t: 'check', x: 1190, y: 785, at: [4, 2.2] }
  ])
  S.push({
    tag: '小挑战 | 第 2 题',
    beats: [
      { sub: '第二题：哥哥比妹妹多 8 个气球。哥哥给妹妹几个以后，还比妹妹多 2 个？', say: '第二题：哥哥比妹妹多八个气球。哥哥给妹妹几个以后，还比妹妹多两个？' },
      { sub: '这次，用哪一招呢？', say: '这次，用哪一招呢？', pause: 4 },
      { sub: '先留下：把想多的 2 个留给哥哥，8 − 2 = 6。', say: '先留下：把想多的两个，留给哥哥，八减二，等于六。' },
      { sub: '6 分成 3 和 3，哥哥给妹妹 3 个。', say: '六分成三和三，哥哥给妹妹三个。' },
      { sub: '看图验一验：哥哥 7 个，妹妹 5 个，还多 2 个，对啦！', say: '看图验一验：哥哥七个，妹妹五个，还多两个，对啦！' }
    ],
    els: e6
  })

  /* 7 结尾 */
  S.push({
    tag: '今天学会了',
    beats: [
      { sub: '今天，我们学会了两招：', say: '今天，我们学会了两招：' },
      { sub: '移过头，会反超；要留差，先留下。', say: '移过头，会反超；要留差，先留下。' },
      { sub: '快去练习纸上试试吧！', say: '快去练习纸上，试试吧！' }
    ],
    els: [
      { t: 'card', x: 760, y: 450, title: '第一招', sub: '移过头', color: GIRL, at: 0, glow: [1, 0] },
      { t: 'card', x: 1160, y: 450, title: '第二招', sub: '先留下', color: BOY, at: [0, 0.3], glow: [1, 1.6] },
      { t: 'tape', x: 960, y: 690, s: '去练习纸上试试吧！', size: 46, at: 2 },
      { t: 'item', k: 'candy', path: [[null, 'X', 0]], x: 1290, y: 680, rot: -10, at: [2, 0.4], size: 1.4 }
    ]
  })

  S.layout = { YA: YA, YB: YB, X0: X0, G: G }
  return S
})()
if (typeof module !== 'undefined') module.exports = SCENES
