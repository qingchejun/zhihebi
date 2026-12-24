/**
 * 知识点「图形找规律：几样一起变」（二年级上 13，对照学而思秘籍 3 级第 12 讲例 1、2、4、5，练 9、12、14、17；拆题笔记 docs/l2/二上-13-图形找规律几样一起变.md）。
 * method 两招：拆成几样，一样一样看（bian 一排图、sige 四格一起转、jiu 九宫格娃娃头）；挪位置，走一圈（nuo）。
 * 一个图存成几个数（方向、个数、外框、颜色……），每样各走各的规律；四个选项恰好一个每样都对，错的只错一两样。
 * key 里带全部图和选项，独立自检 tools/check-aoshu-gen.js 的 checkJiyang 从 key 重推，再数图上的元素。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var CIRC = ['①', '②', '③', '④']
  function mk(v, o) { return U.makeQ('jiyang', v, o) }
  function mod(a, n) { return ((a % n) + n) % n }

  /* ---------- 画图：每个小图占 44 × 48 ---------- */
  /* 陀螺图 f = [方向 0～7（45° 一格）, 下面几个点, 外框 0 圆 1 方 2 三角, 颜色 0 白 1 灰] */
  function top1(f, x, y) {
    var s = '', cx = x + 22, cy = y + 19, fill = f[3] ? '#c4c4c4' : '#fff', st = '" fill="' + fill + '" stroke="#000" stroke-width="1.4"/>'
    if (f[2] === 0) s += '<circle cx="' + cx + '" cy="' + cy + '" r="16' + st
    else if (f[2] === 1) s += '<rect x="' + (cx - 15) + '" y="' + (cy - 15) + '" width="30" height="30' + st
    else s += '<path d="M' + cx + ' ' + (cy - 18) + 'L' + (cx + 19) + ' ' + (cy + 14) + 'H' + (cx - 19) + 'z' + st
    var oy = f[2] === 2 ? 3 : 0
    s += '<g transform="translate(' + cx + ' ' + (cy + oy) + ') rotate(' + f[0] * 45 + ')"><path d="M0 7V-8M-3.6 -4L0 -9L3.6 -4" fill="none" stroke="#000" stroke-width="2"/></g>'
    for (var i = 0; i < f[1]; i++) s += '<circle class="d" cx="' + (cx + (i - (f[1] - 1) / 2) * 7) + '" cy="' + (y + 43) + '" r="2.5" fill="#000"/>'
    return s
  }
  /* 四格图 f = [左上, 右上, 右下, 左下, 每格箭头方向（没有箭头是 -1）]，格子里 0 空 1 ○ 2 ● 3 × */
  function four(f, x, y) {
    var s = '<rect x="' + (x + 5) + '" y="' + (y + 5) + '" width="36" height="36" fill="#fff" stroke="#000" stroke-width="1.5"/><path d="M' + (x + 23) + ' ' + (y + 5) + 'v36M' + (x + 5) + ' ' + (y + 23) + 'h36" stroke="#000" stroke-width="1"/>'
    ;[[14, 14], [32, 14], [32, 32], [14, 32]].forEach(function (p, i) {
      var cx = x + p[0], cy = y + p[1], c = f[i]
      if (c === 1 || c === 2) s += '<circle cx="' + cx + '" cy="' + cy + '" r="5" fill="' + (c === 2 ? '#000' : '#fff') + '" stroke="#000" stroke-width="1.4"/>'
      if (c === 3) s += '<path d="M' + (cx - 4) + ' ' + (cy - 4) + 'l8 8m0 -8l-8 8" stroke="#000" stroke-width="1.8"/>'
      if (c === 4) s += '<g transform="translate(' + cx + ' ' + cy + ') rotate(' + f[4] * 90 + ')"><path d="M0 6V-5M-3.4 -2L0 -6.5L3.4 -2" fill="none" stroke="#000" stroke-width="1.8"/></g>'
    })
    return s
  }
  /* 娃娃头 f = [脸 0 圆 1 方 2 尖, 嘴 0 笑 1 平 2 圆, 眼 0 点 1 圈 2 横, 头发 0 没有 1 三根 2 一片] */
  function face(f, x, y) {
    var cx = x + 22, cy = y + 26, s = '', st = ' fill="#fff" stroke="#000" stroke-width="1.4"/>'
    s += f[0] === 0 ? '<circle cx="' + cx + '" cy="' + cy + '" r="15"' + st : f[0] === 1 ? '<rect x="' + (cx - 14) + '" y="' + (cy - 14) + '" width="28" height="28"' + st : '<path d="M' + (cx - 15) + ' ' + (cy - 13) + 'h30l-15 30z"' + st
    var my = cy + (f[0] === 2 ? 4 : 7), ey = cy - (f[0] === 2 ? 6 : 4)
    s += f[1] === 0 ? '<path d="M' + (cx - 5) + ' ' + (my - 2) + 'q5 6 10 0" fill="none" stroke="#000" stroke-width="1.5"/>' : f[1] === 1 ? '<path d="M' + (cx - 5) + ' ' + my + 'h10" stroke="#000" stroke-width="1.5"/>' : '<circle cx="' + cx + '" cy="' + my + '" r="3" fill="#000"/>'
    ;[-5.5, 5.5].forEach(function (d) {
      s += f[2] === 0 ? '<circle cx="' + (cx + d) + '" cy="' + ey + '" r="1.7" fill="#000"/>' : f[2] === 1 ? '<circle cx="' + (cx + d) + '" cy="' + ey + '" r="2.8" fill="#fff" stroke="#000" stroke-width="1.2"/>' : '<path d="M' + (cx + d - 3) + ' ' + ey + 'h6" stroke="#000" stroke-width="1.5"/>'
    })
    var t = cy - (f[0] === 0 ? 15 : f[0] === 1 ? 14 : 13)
    if (f[3] === 1) s += '<path d="M' + (cx - 6) + ' ' + (t + 1) + 'l-3 -7M' + cx + ' ' + t + 'v-8M' + (cx + 6) + ' ' + (t + 1) + 'l3 -7" stroke="#000" stroke-width="1.5"/>'
    if (f[3] === 2) s += '<path d="M' + (cx - 12) + ' ' + (t + 3) + 'q12 -14 24 0z" fill="#000"/>'
    return s
  }
  function q1(x, y) { return '<rect x="' + (x + 5) + '" y="' + (y + 5) + '" width="34" height="34" rx="4" fill="#fff" stroke="#000" stroke-width="1.2" stroke-dasharray="4 3"/><text x="' + (x + 22) + '" y="' + (y + 28) + '" font-size="17" text-anchor="middle">?</text>' }
  function opts(draw, os, y0, W) {
    var s = ''
    os.forEach(function (f, i) { s += '<text x="' + (i * W + 2) + '" y="' + (y0 + 28) + '" font-size="14">' + CIRC[i] + '</text>' + draw(f, i * W + 19, y0) })
    return s
  }
  function seqFig(draw, fs, os) {
    var s = ''
    fs.forEach(function (f, i) { s += draw(f, i * 52, 0) })
    s += q1(fs.length * 52, 0) + '<path d="M0 55H' + ((fs.length + 1) * 52) + '" stroke="#999" stroke-width="0.8" stroke-dasharray="3 3"/>'
    return U.svgBox(Math.max((fs.length + 1) * 52, 4 * 70), 110, 'fig-e3', 1.6, s + opts(draw, os, 60, 70))
  }
  /* 正确答案旁边改一两样，凑四个不同的选项 */
  function options(ans, tweak) {
    var out = [ans], seen = {}
    seen[ans.join()] = 1
    for (var i = 0; i < 200 && out.length < 4; i++) { var w = tweak(ans.slice()); if (w && !seen[w.join()]) { seen[w.join()] = 1; out.push(w) } }
    return out.length === 4 ? U.shuffled(out) : null
  }
  function key(fs, os) { return fs.map(function (f) { return f.join('') }).join('.') + '/' + os.map(function (f) { return f.join('') }).join('.') }
  var DIR = ['上', '右上', '右', '右下', '下', '左下', '左', '左上']

  /* ---------- 一排图 ---------- */
  function genBian(s) {
    var d = s.difficulty, turn = d === 'L3' ? U.pick([1, -1, 2, -2, 3]) : U.pick([2, -2]), n = 4, add, dot, a0 = d === 'L3' ? R(0, 7) : R(0, 3) * 2
    add = d === 'L1' ? 1 : U.pick([1, -1, 1, d === 'L3' ? 2 : -1]); dot = add > 0 ? R(1, 2) : R(5, 6)
    var fill = d === 'L1' ? 0 : 1, shape = d === 'L3' ? U.pick([1, 2]) : 0, f0 = R(0, 1), sh0 = R(0, 2), fs = []
    for (var i = 0; i <= n; i++) fs.push([mod(a0 + turn * i, 8), dot + add * i, shape ? mod(sh0 + shape * i, 3) : sh0, fill ? (f0 + i) % 2 : 0])
    if (fs[n][1] < 1 || fs[n][1] > 9 || fs[n][1] > 6 && add < 2) return null
    var ans = fs.pop(), os = options(ans, function (w) {
      var ks = [0, 1].concat(fill ? [3] : []).concat(shape ? [2] : []), k = U.pick(ks)
      if (k === 0) w[0] = mod(w[0] + U.pick(d === 'L3' ? [turn, -turn, 4] : [2, 4, 6]), 8); else if (k === 1) w[1] += U.pick([1, -1]); else if (k === 2) w[2] = R(0, 2); else w[3] = 1 - w[3]
      if (U.rand() < 0.35 && fill) w[3] = 1 - w[3]
      return w[1] >= 1 && w[1] <= 9 ? w : null
    })
    if (!os) return null
    var deg = Math.abs(turn) * 45, look = [['箭头', '一次一次往' + (turn > 0 ? '顺' : '逆') + '时针转' + (deg === 90 ? '一个直角' : deg === 45 ? '半个直角' : '一个半直角') + '，下一个指向' + DIR[ans[0]] + '。'], ['下面的点', '每次' + (add > 0 ? '多 ' : '少 ') + Math.abs(add) + ' 个：' + fs.map(function (f) { return f[1] }).join('、') + '，下一个是 ' + ans[1] + ' 个。']]
    if (shape) look.push(['外框', fs.slice(0, 3).map(function (f) { return ['○', '□', '△'][f[2]] }).join('、') + ' 三种轮着来，下一个是' + ['圆', '正方形', '三角形'][ans[2]] + '。'])
    if (fill) look.push(['颜色', '白、灰一个隔一个，下一个是' + (ans[3] ? '灰' : '白') + '的。'])
    var no = CIRC[os.map(function (f) { return f.join() }).indexOf(ans.join())]
    return mk('bian', {
      stem: '「?」应该是哪一个？', fig: seqFig(top1, fs, os), ans: no, label: '是', work: '一样一样看',
      sol: [['想一想', '图里有' + ['', '', '两', '三', '四'][look.length] + '样东西在变，拆开来，一样一样看。']].concat(look, [['选一选', '每一样都对的只有 ' + no + '。']]), key: key(fs, os)
    })
  }

  /* ---------- 四格一起转 ---------- */
  function spin(f, k) { /* 整个图顺时针转 k 个直角：左上到右上；箭头跟着转 ad */
    var o = []
    for (var i = 0; i < 4; i++) o[mod(i + k, 4)] = f[i]
    return o
  }
  function genSige(s) {
    var d = s.difficulty, cw = U.rand() < 0.6 ? 1 : -1, arrow = d !== 'L1', ad = d === 'L3' ? U.pick([1, -1, 2]) * 1 : cw
    var cell = U.shuffled(arrow ? [4, U.pick([1, 2]), 3, 0] : U.pick([[1, 2, 3, 0], [1, 2, 0, 0], [2, 1, 1, 3]])), a0 = R(0, 3), fs = []
    if (d === 'L3' && ad === cw) return null
    for (var i = 0; i <= 3; i++) fs.push(spin(cell, cw * i).concat(arrow ? mod(a0 + ad * i, 4) : 0))
    var ans = fs.pop(), os = options(ans, function (w) {
      var r = U.rand()
      if (arrow && r < 0.45) { w[4] = mod(w[4] + R(1, 3), 4); return w }
      if (r < 0.75) return spin(w.slice(0, 4), R(1, 3)).concat(w[4])
      var p = R(0, 3), q = R(0, 3), z = w[p]; w[p] = w[q]; w[q] = z; return w
    })
    if (!os) return null
    var no = CIRC[os.map(function (f) { return f.join() }).indexOf(ans.join())], nm = { 1: '白圆', 2: '黑圆', 3: '叉', 4: '箭头' }, pos = ['左上', '右上', '右下', '左下'], pick1 = cell.filter(function (c) { return c })[0]
    var track = function (c) { return fs.concat([ans]).map(function (f) { return pos[f.indexOf(c)] }).join(' → ') }
    var uniq = cell.filter(function (c) { return c && cell.indexOf(c) === cell.lastIndexOf(c) }), who = uniq.indexOf(3) >= 0 ? 3 : uniq[0] || pick1
    var sol = [['想一想', '四格连成一圈，整个图在转。盯住一样东西，看它走到哪儿。'], ['盯住' + nm[who], track(who) + '，每次' + (cw > 0 ? '顺' : '逆') + '时针走一格。别的也一起走。']]
    if (arrow) sol.push(['箭头自己', '再看箭头指哪儿：' + fs.concat([ans]).map(function (f) { return DIR[f[4] * 2] }).join('、') + '，每次' + (Math.abs(ad) === 2 ? '掉个头' : (ad > 0 ? '顺' : '逆') + '时针转一个直角') + '。'])
    sol.push(['选一选', '位置' + (arrow ? '和箭头方向' : '') + '都对的是 ' + no + '。'])
    return mk('sige', { stem: '「?」应该是哪一个？', fig: seqFig(four, fs, os), ans: no, label: '是', work: '盯住一样看', sol: sol, key: key(fs, os) })
  }

  /* ---------- 九宫格娃娃头 ---------- */
  function genJiu(s) {
    var d = s.difficulty, nA = d === 'L1' ? 2 : d === 'L2' ? 3 : 4, rule = [], g = [], i, j, k
    /* 每样在第 i 行第 j 列是 b + p·i + q·j（除以 3 看余几），p、q 不为 0，每行每列三种各一个 */
    for (k = 0; k < 4; k++) rule.push(k < nA ? [R(0, 2), U.pick([1, 2]), U.pick([1, 2])] : [R(0, 2), 0, 0])
    for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) g.push(rule.map(function (r) { return mod(r[0] + r[1] * i + r[2] * j, 3) }))
    var at = R(0, 8), ans = g[at], os = options(ans, function (w) { var m = R(1, Math.min(2, nA - 1)); while (m--) w[R(0, nA - 1)] = R(0, 2); return w })
    if (!os) return null
    var sv = '', NM = [['圆脸', '方脸', '尖脸'], ['笑嘴', '平嘴', '圆嘴'], ['点点眼', '圈圈眼', '横线眼'], ['没头发', '三根头发', '一片头发']], T = ['脸', '嘴', '眼睛', '头发']
    for (i = 0; i < 9; i++) { var x = (i % 3) * 46, y = Math.floor(i / 3) * 46; sv += i === at ? q1(x, y + 2) : face(g[i], x, y) }
    os.forEach(function (f, n) { var x2 = 172 + (n % 2) * 66, y2 = 22 + Math.floor(n / 2) * 52; sv += '<text x="' + (x2 - 14) + '" y="' + (y2 + 30) + '" font-size="14">' + CIRC[n] + '</text>' + face(f, x2, y2) })
    var row = Math.floor(at / 3), rest = [0, 1, 2].map(function (c) { return row * 3 + c }).filter(function (z) { return z !== at }), no = CIRC[os.map(function (f) { return f.join() }).indexOf(ans.join())], sol = [['想一想', '每一行里，' + T.slice(0, nA).join('、') + '都是三种各出现一次。拆开来，一样一样找缺哪种。']]
    for (k = 0; k < nA; k++) sol.push([T[k], '这一行已经有' + rest.map(function (z) { return NM[k][g[z][k]] }).join('、') + '，缺' + NM[k][ans[k]] + '。'])
    sol.push(['选一选', no + ' 每一样都对。再用竖着的一列检查，也对 ✓'])
    return mk('jiu', { stem: '每行、每列都有规律。「?」应该是哪一个？', fig: U.svgBox(300, 142, 'fig-e3', 1.35, sv), ans: no, label: '是', work: '一样一样看', sol: sol, key: at + '/' + key(g, os) })
  }

  /* ---------- 挪位置 ---------- */
  var WORDS = ['春夏秋冬', '东南西北', '甲乙丙丁', '红黄蓝绿', '一二三四五', '我们爱数学', '金木水火土', '鼠牛虎兔龙', '东南西北中', '梅兰竹菊', '琴棋书画', '笔墨纸砚']
  function genNuo(s) {
    var d = s.difficulty, w = U.pick(WORDS.filter(function (x) { return d === 'L1' ? x.length === 4 : true })).split(''), n = w.length, form = d === 'L1' ? U.pick(['end', 'front']) : U.pick(['end', 'front', 'mid']), i
    if (form === 'mid' && n !== 5) return null
    /* 走一步：end 最后一个挪到最前面；front 第一个挪到最后；mid 中间不动，别的四个挪 */
    function step(a) {
      if (form === 'end') return [a[n - 1]].concat(a.slice(0, n - 1))
      if (form === 'front') return a.slice(1).concat(a[0])
      var o = [a[0], a[1], a[3], a[4]]; o = [o[3]].concat(o.slice(0, 3)); return [o[0], o[1], a[2], o[2], o[3]]
    }
    var rows = [w], cyc = form === 'mid' ? 4 : n
    for (i = 1; i < 30; i++) rows.push(step(rows[i - 1]))
    var ask = d === 'L3' ? R(7, 14) : d === 'L2' ? R(5, 7) : R(4, 5), sv = '', show = 3
    for (i = 0; i < show; i++) { sv += '<text x="0" y="' + (i * 21 + 16) + '" font-size="11">第 ' + (i + 1) + ' 行</text>'; rows[i].forEach(function (c, j) { sv += '<rect x="' + (44 + j * 22) + '" y="' + (i * 21 + 1) + '" width="20" height="19" fill="#fff" stroke="#000" stroke-width="1"/><text x="' + (54 + j * 22) + '" y="' + (i * 21 + 15.5) + '" font-size="13" text-anchor="middle">' + c + '</text>' }) }
    var say = { end: '最后一个挪到最前面，别的往后退一格', front: '第一个挪到最后面，别的往前走一格', mid: '中间的「' + w[2] + '」不动，旁边四个里最后一个挪到最前面' }[form], A = rows[ask - 1].join(' ')
    var sol = [['想一想', '一行一行比，看谁搬了家：' + say + '。']]
    if (ask <= cyc + 1 || d === 'L1') sol.push(['往下写', rows.slice(show, ask).map(function (r, j) { return '第 ' + (show + j + 1) + ' 行 ' + r.join('') }).join('，') + '。'])
    else {
      var eq = ((ask - 1) % cyc) + 1, list = []
      for (i = eq; i <= ask; i += cyc) list.push('第 ' + i + ' 行')
      sol.push(['找一圈', cyc + ' 个搬 ' + cyc + ' 次就回到原来的样子，所以第 ' + (cyc + 1) + ' 行和第 1 行一样，每 ' + cyc + ' 行转一圈。'])
      sol.push(['对一对', list.join('、') + '都一样，' + (eq <= show ? '看第 ' + eq + ' 行就行。' : '写到第 ' + eq + ' 行就行：' + rows[eq - 1].join('') + '。')])
    }
    return mk('nuo', { theme: form, stem: '照这样挪下去，第 ' + ask + ' 行是什么？按顺序写出来。', fig: U.svgBox(44 + n * 22, show * 21 + 2, 'fig-e2', 1.5, sv), ans: A, fields: [['第 ' + ask + ' 行', 'wide']], last: '第 ' + ask + ' 行是「' + rows[ask - 1].join('') + '」。', sol: sol, key: form + ':' + w.join('') + ':' + ask })
  }

  var demo = [[0, 1, 0, 0], [2, 2, 0, 1], [4, 3, 0, 0]]
  function row3(draw, fs) { return U.svgBox(fs.length * 50, 50, 'fig-e2', 1.4, fs.map(function (f, i) { return draw(f, i * 50, 0) }).join('')) }

  var TOPIC = {
    id: 'jiyang',
    no: '13',
    stage: 'L2A',
    name: '图形找规律：几样一起变',
    lesson: {
      v2: true,
      type: 'method',
      title: '几样一起变 · 方法讲解',
      goal: '一个图里好几样都在变时，会拆开来一样一样看；会找谁挪了位置、几次转一圈。',
      think: {
        q: '5 个字，每次把最后一个挪到最前面，第 1 行和第几行完全一样？',
        a: '第 6 行、第 11 行、第 16 行……5 个字挪 5 次转回来，所以每隔 5 行就一样。'
      },
      sections: [
        {
          kind: 'hook',
          paras: ['一年级找规律，常常只有一样东西在变。看看这排图：箭头在转，点子在多，颜色也在换！', '一眼看过去眼睛都花了。要是只盯着箭头看呢？'],
          figHTML: row3(top1, demo)
        },
        {
          kind: 'move',
          name: '拆成几样，一样一样看',
          tip: '一次只看一样，看完一样再看下一样。',
          steps: ['数一数：图里有几样在变？方向、个数、形状、颜色。', '只盯一样，找它的规律，记下来下一个是什么。', '每一样都找好，再去选，错一样的都划掉。'],
          pitfall: '选的时候别只对上一样就选，每一样都要对。',
          figHTML: row3(four, [[2, 0, 3, 0, 0], [0, 2, 0, 3, 0], [3, 0, 2, 0, 0]]),
          variants: ['bian', 'sige', 'jiu']
        },
        {
          kind: 'move',
          name: '挪位置，走一圈',
          tip: '东西没变，只是搬了家。看谁搬到了哪儿。',
          steps: ['上下两行比一比，找出搬家的那个。', '别的是一起往后退，还是一起往前走？有没有不动的？', '几个一起挪，挪几次就转回原来的样子。'],
          pitfall: '第 1 行还没挪；挪 1 次是第 2 行，挪 4 次是第 5 行。',
          variants: ['nuo']
        },
        {
          kind: 'pick',
          rows: [
            ['图里好几样都在变', '拆成几样，一样一样看', ['bian', 'sige', 'jiu']],
            ['东西都一样，位置在变', '挪位置，走一圈', ['nuo']]
          ]
        },
        { kind: 'chant', chant: '几样一起变，拆开单独看；谁在搬新家，几次转一圈。' }
      ]
    },
    variants: [
      { id: 'bian', setting: 'vJyBian', label: '方向、个数一起变', idea: '把箭头、点子、外框、颜色拆开，一次只看一样，每一样都找好再去选。', gen: U.retry(genBian) },
      { id: 'sige', setting: 'vJySige', label: '四格一起转', idea: '四格连成一圈，盯住一样东西看它走到哪一格，再单独看箭头自己有没有转。', gen: U.retry(genSige) },
      { id: 'jiu', setting: 'vJyJiu', label: '九宫格娃娃头', idea: '每一行里每一样都是三种各一个，脸、嘴、眼睛、头发分开找，缺哪种就是哪种。', gen: U.retry(genJiu) },
      { id: 'nuo', setting: 'vJyNuo', label: '挪位置', idea: '上下两行比一比，找出搬家的那个；几个一起挪，挪几次就回到原来的样子。', gen: U.retry(genNuo) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '几样一起变练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  TOPIC._test = { top1: top1, four: four, face: face }
  root.SumSum.aoshu.topics.jiyang = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
