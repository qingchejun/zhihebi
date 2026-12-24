/**
 * 知识点「涂色的正方体」（二年级下 24，对照学而思秘籍 4 级第 9 讲例 3、5、6，练 7、8、12、13、18；拆题笔记 docs/l2/二下-24-涂色的正方体.md）。
 * method 三招：切开以后按位置数（qie）；粘住的地方少两个面（zhan）；空心的 = 整个 − 空的（kong）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkTuse。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('tuse', v, o) }
  function X(a) { return [].slice.call(arguments).join(' × ') }
  /* 斜着看的方块堆：H[r][c] = 这一格摞几个，r 从后往前，c 从左往右 */
  function pile(H, cls, k) {
    var g = 15, e = 6.5, R0 = H.length, C = Math.max.apply(null, H.map(function (r) { return r.length })), T = Math.max.apply(null, H.map(function (r) { return Math.max.apply(null, r) })), s = '', oy = T * g + (R0 - 1) * e + e + 1
    for (var r = 0; r < R0; r++) for (var c = 0; c < H[r].length; c++) for (var z = 0; z < H[r][c]; z++) {
      var x = 1 + c * g + (R0 - 1 - r) * e, y = oy - (z + 1) * g - (R0 - 1 - r) * e
      s += '<path class="fk" d="M' + x + ' ' + y + 'h' + g + 'v' + g + 'h-' + g + 'z" fill="#fff" stroke="#000" stroke-width="1"/><path d="M' + x + ' ' + y + 'l' + e + ' -' + e + 'h' + g + 'l-' + e + ' ' + e + 'z" fill="#fff" stroke="#000" stroke-width="1"/><path d="M' + (x + g) + ' ' + y + 'l' + e + ' -' + e + 'v' + g + 'l-' + e + ' ' + e + 'z" fill="#ddd" stroke="#000" stroke-width="1"/>'
    }
    return U.svgBox(C * g + R0 * e + 3, oy + 2, cls || 'fig-e2', k || 1.35, s)
  }
  function box(l, w, h) { var H = []; for (var i = 0; i < w; i++) H.push(new Array(l).fill(h)); return H }

  /* ---------- 第一招：切开按位置数 ---------- */
  var NAME = ['一面都没涂', '一面涂', '两面涂', '三面涂']
  function genQie(s) {
    var d = s.difficulty, z = U.pick(d === 'L1' ? [[3, 3, 3], [3, 3, 3], [4, 3, 3], [4, 4, 3]] : d === 'L2' ? [[4, 4, 4], [5, 3, 3], [5, 4, 3], [4, 4, 3], [6, 3, 3], [4, 3, 3]] : [[5, 5, 5], [5, 4, 4], [6, 4, 3], [5, 5, 3], [5, 5, 4], [6, 3, 3], [6, 5, 3]]), l = z[0], w = z[1], h = z[2], k = R(0, 3), n = [(l - 2) * (w - 2) * (h - 2), 2 * ((l - 2) * (w - 2) + (l - 2) * (h - 2) + (w - 2) * (h - 2)), 4 * (l + w + h - 6), 8], fang = l === w && w === h
    if (k === 3 && U.rand() < 0.6) return null
    if (d === 'L3' && U.rand() < 0.3) { /* 知道两面涂的有几个，求一共 */
      var e = R(3, 6), t = 12 * (e - 2)
      return mk('qie', { theme: 'dao', stem: '一个大正方体，外面全部涂上红色，再切成一样大的小正方体。两面涂红的小正方体有 ' + t + ' 个。大正方体的每条棱上有几个小正方体？', ans: e, unit: '个', label: '每条棱上有', suffix: '个。', sol: [['想位置', '两面涂红的在棱上，不算两头。大正方体有 12 条棱。'], ['第 1 步', '每条棱上（不算两头）：' + t + ' ÷ 12 = ' + (e - 2) + '（个）。'], ['第 2 步', '加上两头：' + (e - 2) + ' + 2 = ' + e + '（个）。']], key: 'dao:' + e })
    }
    var how = k === 3 ? [['想位置', '三面涂红的都在角上。'], ['数一数', '不管切成多少块，都有 8 个角，所以是 8 个。']]
      : k === 2 ? [['想位置', '两面涂红的在棱上，不算两头的角。'], fang ? ['列算式', '每条棱 ' + l + ' − 2 = ' + (l - 2) + '（个），12 条棱：' + X(l - 2, 12) + ' = ' + n[2] + '（个）。'] : ['列算式', '长、宽、高三种棱各 4 条，去掉两头：' + (l - 2) + ' + ' + (w - 2) + ' + ' + (h - 2) + ' = ' + (l + w + h - 6) + '，' + X(l + w + h - 6, 4) + ' = ' + n[2] + '（个）。']]
        : k === 1 ? [['想位置', '一面涂红的在每个面的中间，去掉四周一圈。'], fang ? ['列算式', '每个面中间 ' + X(l - 2, l - 2) + ' = ' + (l - 2) * (l - 2) + '（个），6 个面：' + X((l - 2) * (l - 2), 6) + ' = ' + n[1] + '（个）。'] : ['列算式', '上下、前后、左右三对面：' + [[l, w], [l, h], [w, h]].map(function (p) { return X(p[0] - 2, p[1] - 2) + ' = ' + (p[0] - 2) * (p[1] - 2) }).join('，') + '；加起来乘 2：' + n[1] / 2 + ' × 2 = ' + n[1] + '（个）。']]
          : [['想位置', '一面都没涂的藏在最里面，外面剥掉一层就看见了。'], ['列算式', '长、宽、高都少 2：' + X(l - 2, w - 2, h - 2) + ' = ' + n[0] + '（个）。']]
    return mk('qie', { theme: '' + k, stem: '一个大' + (fang ? '正方体' : '长方体') + '，外面全部涂上红色（底面也涂），再照图切成一样大的小正方体。长、宽、高各切成 ' + l + '、' + w + '、' + h + ' 块。' + NAME[k] + (k ? '红' : '') + '的小正方体有几个？', fig: pile(box(l, w, h)), ans: n[k], unit: '个', label: '有', suffix: '个。', sol: how, key: z + ':' + k })
  }

  /* ---------- 第二招：粘住的地方 ---------- */
  function joins(H) { var j = 0, r, c; for (r = 0; r < H.length; r++) for (c = 0; c < H[r].length; c++) { j += Math.max(0, H[r][c] - 1); if (c) j += Math.min(H[r][c], H[r][c - 1]); if (r) j += Math.min(H[r][c], H[r - 1][c]) } return j }
  function count(H) { return H.reduce(function (t, r) { return t + r.reduce(function (a, b) { return a + b }, 0) }, 0) }
  /* 越往前、越往右越矮，每一摞都看得见顶 */
  function hill(rows, cols, top) { var H = []; for (var r = 0; r < rows; r++) { H.push([]); for (var c = 0; c < cols; c++) { var m = Math.min(r ? H[r - 1][c] : top, c ? H[r][c - 1] : top); H[r].push(m ? R(r + c ? 0 : 1, m) : 0) } } return H }
  function genZhan(s) {
    var d = s.difficulty, H, tu = U.rand() < 0.5
    if (d === 'L1') { if (U.rand() < 0.6) H = [new Array(R(2, 6)).fill(1)]; else H = hill(1, R(2, 3), 3) } else H = d === 'L2' ? hill(2, R(2, 3), 2) : hill(R(2, 3), 3, 3)
    var n = count(H), j = joins(H), flat = H.length === 1 && H[0].every(function (x) { return x === 1 })
    if (n < 3 || n > (d === 'L3' ? 12 : 7) || d === 'L2' && n < 4 || d === 'L3' && n < 6) return null
    var gx = ['找粘住的', '一个一个找，两个小正方体粘在一起的地方有 ' + j + ' 处。'], a = tu ? 6 * n - 2 * j : 2 * j
    return mk('zhan', { theme: (flat ? 'pai' : 'dui') + (tu ? 'tu' : 'mei'), stem: '用 ' + n + ' 个一样的小正方体粘成这个样子（没有藏起来的），再把露在外面的面全部涂上红色，底面也涂。' + (tu ? '一共涂了几个小正方形的面？' : '拆开以后，没涂到颜色的面一共有几个？'), fig: pile(H), ans: a, unit: '个', label: tu ? '涂了' : '有', suffix: '个面。', sol: [['想一想', '粘在一起的地方涂不到。每粘 1 处，就有 2 个面没涂到。'], gx].concat(flat ? [['小窍门', n + ' 个排成一排，粘 ' + n + ' − 1 = ' + j + '（处）。']] : [], [['没涂到的', X(2, j) + ' = ' + 2 * j + '（个）。']], tu ? [['涂到的', '一共 ' + X(6, n) + ' = ' + 6 * n + '（个）面，' + 6 * n + ' − ' + 2 * j + ' = ' + a + '（个）。']] : [['小心陷阱', '一处粘住，两边各有 1 个面涂不到，要乘 2。']]), key: H.map(function (r) { return r.join('') }).join('/') + tu })
  }

  /* ---------- 第三招：空心 ---------- */
  function ringH(l, w, a, b, h) { var H = box(l, w, h), r0 = (w - b) / 2, c0 = (l - a) / 2; for (var r = 0; r < b; r++) for (var c = 0; c < a; c++) H[r0 + r][c0 + c] = 0; return H }
  function genKong(s) {
    var d = s.difficulty, f = d === 'L1' ? 'huan' : d === 'L2' ? U.pick(['huan', 'xiang']) : U.pick(['xiang', 'xiang', 'dao', 'huan']), l = R(3, d === 'L1' ? 5 : 6), w = R(3, d === 'L1' ? 5 : 6), h = d === 'L1' ? R(1, 2) : R(2, 5)
    if (w > l) return null
    if (f === 'huan') {
      var a = l - 2, b = w - 2, one = l * w - a * b; if (h > w) return null
      return mk('kong', { theme: f, stem: '用小正方体搭一个「回」字形的方框（中间是空的，从上到下都通），长、宽、高各是 ' + l + '、' + w + '、' + h + ' 块，边框只有 1 块厚。一共用了几块？', fig: pile(ringH(l, w, a, b, h)), ans: h * one, unit: '块', label: '一共用了', suffix: '块。', sol: [['先填满', '要是中间不空，每层 ' + X(l, w) + ' = ' + l * w + '（块）。'], ['空的', '两边各去掉 1 块厚的边框，中间空了 ' + X(a, b) + ' = ' + a * b + '（块）。'], ['每层', l * w + ' − ' + a * b + ' = ' + one + '（块）' + (h > 1 ? '，' + h + ' 层：' + X(one, h) + ' = ' + h * one + '（块）' : '') + '。'], ['小心陷阱', '不能用 4 条边直接相加，角上的块会数两次。']], key: f + ':' + [l, w, h] })
    }
    h = R(3, d === 'L2' ? 4 : 6); if (h > w) return null
    var all = l * w * h, inn = (l - 2) * (w - 2) * (h - 2); if (all > 216) return null
    if (f === 'dao') return mk('kong', { theme: f, stem: '用小正方体搭成一个长、宽、高各是 ' + l + '、' + w + '、' + h + ' 块的实心长方体。从里面最多能拿走几块，外面还是看不出来（外面那一层不动）？', fig: pile(box(l, w, h)), ans: inn, unit: '块', label: '最多能拿走', suffix: '块。', sol: [['剥一层', '前后、左右、上下各剥掉 1 层，长、宽、高都少 2。'], ['列算式', X(l - 2, w - 2, h - 2) + ' = ' + inn + '（块）。']], key: f + ':' + [l, w, h] })
    return mk('kong', { theme: f, stem: '用小正方体搭一个空心的箱子，外面看长、宽、高各是 ' + l + '、' + w + '、' + h + ' 块，六个面都封好，每面只有 1 块厚，里面是空的。一共用了几块？', fig: pile(box(l, w, h)), ans: all - inn, unit: '块', label: '一共用了', suffix: '块。', sol: [['先当实心', X(l, w, h) + ' = ' + all + '（块）。'], ['里面空的', '长、宽、高各少 2：' + X(l - 2, w - 2, h - 2) + ' = ' + inn + '（块）。'], ['减一减', all + ' − ' + inn + ' = ' + (all - inn) + '（块）。']], key: f + ':' + [l, w, h] })
  }

  var TOPIC = {
    id: 'tuse',
    no: '24',
    stage: 'L2B',
    name: '涂色的正方体',
    lesson: {
      v2: true,
      type: 'method',
      title: '涂色的正方体 · 方法讲解',
      goal: '知道涂了色的方块切开以后，哪些位置涂几面；会数没涂到的面；会数空心的有几块。',
      think: { q: '把 27 块小正方体搭成大正方体，外面涂红。27 块一共有多少个面？涂红的有多少个？', a: '一共 27 × 6 = 162（个）面。涂红的是外面 6 个大面，每面 9 个，9 × 6 = 54（个），正好是全部的三分之一。' },
      sections: [
        { kind: 'hook', paras: ['一块大蛋糕，外面都抹了奶油，切成 27 小块。', '角上的一块有 3 面奶油，最中间的一块一点奶油也没有。每种各有几块呢？'], figHTML: pile(box(3, 3, 3)) },
        { kind: 'move', name: '按位置数', tip: '看小方块在哪：角、棱、面中间、最里面。', steps: ['角上的涂 3 面，一共 8 个。', '棱上的涂 2 面，每条棱去掉两头再数。', '面中间的涂 1 面，去掉四周一圈。', '最里面的一面都没涂，长、宽、高各少 2 再相乘。'], pitfall: '棱上的要去掉两头，两头是角，涂了 3 面。', variants: ['qie'] },
        { kind: 'move', name: '粘一处，少两个面', tip: '两个方块贴在一起，两边都涂不到。', steps: ['找一找有几处粘在一起：左右、前后、上下都要看。', '没涂到的面 = 粘的处数 × 2。', '涂到的面 = 每个 6 面 × 几个 − 没涂到的。'], pitfall: '粘 1 处是 2 个面，不是 1 个面。', figHTML: pile([[1, 1, 1]], 'fig-e1'), variants: ['zhan'] },
        { kind: 'move', name: '整个减空的', tip: '先当成实心，再把空的减掉。', steps: ['先算实心有几块：长 × 宽 × 高。', '空的有几块：封死的箱子，长、宽、高各少 2；上下通的方框，只有长和宽少 2。', '实心的 − 空的。'], pitfall: '少的是 2，不是 1，因为两边都有一层。', figHTML: pile(ringH(4, 4, 2, 2, 1), 'fig-e1'), variants: ['kong'] },
        { kind: 'pick', rows: [['涂了色再切开，问涂几面的有几个', '按位置数', ['qie']], ['先粘好再涂色', '粘一处，少两个面', ['zhan']], ['中间是空的', '整个减空的', ['kong']]] },
        { kind: 'chant', chant: '角上三，棱上二，面上中间只涂一；粘住一处少两面，空心要用整块减。' }
      ]
    },
    variants: [
      { id: 'qie', setting: 'vTsQie', label: '涂色再切开', idea: '角上涂三面、棱上涂两面、面中间涂一面、最里面没涂，按位置分开数。', gen: U.retry(genQie) },
      { id: 'zhan', setting: 'vTsZhan', label: '粘住再涂色', idea: '每粘住一处，两边各有一个面涂不到，数出几处再乘 2。', gen: U.retry(genZhan) },
      { id: 'kong', setting: 'vTsKong', label: '空心的有几块', idea: '先当成实心算一共几块，再减去中间空着的，两边都有一层所以少 2。', gen: U.retry(genKong) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '涂色的正方体练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.tuse = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
