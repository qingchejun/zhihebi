/**
 * 知识点「条件推理」（一年级下 15，对照学而思秘籍 2 级第 11 讲好方法 4～6、第 6 讲好方法 2；拆题笔记 docs/xes-2ji/15-条件推理.md）。
 * 一上「列表推理」是三个人三样东西、直接说「是 / 不是」。这课：四个人的大表格、名次和年龄，
 * 还有藏起来的条件（「穿白衣服的比警察矮」说明穿白衣服的不是警察）。method，两招：
 *   第一招 列表格打 √ ×：每行每列只能有一个 √，一行（一列）只剩一格就是 √（biao）。
 *   第二招 找藏起来的条件：「比……矮」「和……是好朋友」说明不是同一个人；「我看到 A、B 进了 1 号和 3 号」说明自己是 2 号；
 *          船有颜色、大小两样，「都是蓝色的」两个人就都不是白色的（yin、liang）。
 * 所有题都穷举全部对应方式，只有一种才出；key 带全部条件，自检另写穷举。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var NAMES = ['田田', '丁丁', '牛牛', '阿普', '宝宝', '贝贝', '小青', '小月', '小甜', '小兰']

  function retry(f, n) {
    return function (s) {
      for (var i = 0; i < (n || 300); i++) { var x = f(s); if (x) return x }
      return null
    }
  }
  function perms(n) {
    var out = []
    ;(function rec(a, used) {
      if (a.length === n) { out.push(a.slice()); return }
      for (var i = 0; i < n; i++) if (!used[i]) { used[i] = 1; a.push(i); rec(a, used); a.pop(); used[i] = 0 }
    })([], {})
    return out
  }

  /* 表格图：行 rows、列 cols，ans[i] = 第 i 行打 √ 的列 */
  function tableSVG(rows, cols, ans) {
    var cw = Math.max(44, Math.max.apply(null, cols.map(function (t) { return t.length })) * 10 + 8), rh = 20, hw = 40, W = hw + cw * cols.length + 2, H = rh * (rows.length + 1) + 2
    var o = ['<svg class="fig-tj" viewBox="0 0 ' + W + ' ' + H + '" width="' + W * 1.4 + '" height="' + H * 1.4 + '">']
    for (var r = 0; r <= rows.length + 1; r++) o.push('<line x1="1" y1="' + (1 + r * rh) + '" x2="' + (W - 1) + '" y2="' + (1 + r * rh) + '" stroke="#000" stroke-width="0.8"/>')
    o.push('<line x1="1" y1="1" x2="1" y2="' + (H - 1) + '" stroke="#000" stroke-width="0.8"/>')
    for (var c = 0; c <= cols.length; c++) o.push('<line x1="' + (1 + hw + c * cw) + '" y1="1" x2="' + (1 + hw + c * cw) + '" y2="' + (H - 1) + '" stroke="#000" stroke-width="0.8"/>')
    cols.forEach(function (t, c) { o.push('<text x="' + (1 + hw + c * cw + cw / 2) + '" y="' + (1 + rh - 6) + '" font-size="10" text-anchor="middle">' + t + '</text>') })
    rows.forEach(function (t, r) {
      var y = 1 + (r + 1) * rh
      o.push('<text x="' + (1 + hw / 2) + '" y="' + (y + rh - 6) + '" font-size="11" text-anchor="middle">' + t + '</text>')
      cols.forEach(function (_, c) {
        o.push('<text x="' + (1 + hw + c * cw + cw / 2) + '" y="' + (y + rh - 5) + '" font-size="12" text-anchor="middle">' + (ans[r] === c ? '√' : '×') + '</text>')
      })
    })
    o.push('</svg>')
    return '<div class="sol-diagram">' + o.join('') + '</div>'
  }

  /* 条件：{t:'not', p, c} p 不是 c；{t:'is', p, c}；{t:'ne', p, c}（藏起来：p 不是 c，说法另写）；
     {t:'saw', p, a, b, ca, cb}：p 看见 a、b 分别是 ca、cb → p 是剩下那个；{t:'both', ps:[..], f, v}：这几个人的东西某一样都是 v */
  function ok(perm, cl, items) {
    return cl.every(function (c) {
      if (c.t === 'not' || c.t === 'ne') return perm[c.p] !== c.c
      if (c.t === 'is') return perm[c.p] === c.c
      if (c.t === 'saw') return perm[c.a] === c.ca && perm[c.b] === c.cb
      if (c.t === 'both') return c.ps.every(function (p) { return items[perm[p]][c.f] === c.v })
      if (c.t === 'nboth') return items[perm[c.p]][c.f] !== c.v
      return true
    })
  }
  function count(n, cl, items) {
    var sols = perms(n).filter(function (p) { return ok(p, cl, items) })
    return sols
  }
  function sig(c) {
    if (c.t === 'saw') return 'saw' + c.p + c.a + c.b + c.ca + c.cb
    if (c.t === 'both') return 'both' + c.ps.join('') + c.f + c.v
    if (c.t === 'nboth') return 'nb' + c.p + c.f + c.v
    return c.t + c.p + c.c
  }

  /* ================= ① 列表格打 √ × ================= */
  var SET4 = [
    { cols: ['语文', '数学', '英语', '美术'], is: '教', isnt: '不教', ask: '分别教什么？', suf: '老师', cue: function (c) { return '分别教' + c + '，一人教一门。' } },
    { cols: ['第一名', '第二名', '第三名', '第四名'], is: '得了', isnt: '没得', ask: '分别得了第几名？', suf: '', cue: function (c) { return '参加跳远比赛，分别得了' + c + '。' } },
    { cols: ['跳绳', '踢毽', '拍球', '跑步'], is: '参加', isnt: '没参加', ask: '分别参加哪一项？', suf: '', cue: function (c) { return '参加运动会，' + c + '每项一人。' } },
    { cols: ['苹果', '香蕉', '梨', '桃'], is: '拿的是', isnt: '拿的不是', ask: '分别拿的是什么？', suf: '', cue: function (c) { return '每人拿了一样水果：' + c + '，各不相同。' } }
  ]
  function genBiao(s) {
    var d = s.difficulty || 'L1'
    var n = d === 'L1' ? 3 : 4
    var st = U.pick(SET4)
    var cols = st.cols.slice(0, n)
    if (n === 3 && st.cols[0] === '第一名') return null
    var ppl = U.shuffled(NAMES).slice(0, n)
    var perm = U.shuffled(cols.map(function (_, i) { return i }))
    /* 先只用「不是」，不够再加一个「是」（入门可以有） */
    var cl = [], tries = 0
    var nots = []
    ppl.forEach(function (_, p) { cols.forEach(function (_, c) { if (perm[p] !== c) nots.push({ t: 'not', p: p, c: c }) }) })
    nots = U.shuffled(nots)
    while (count(n, cl, null).length > 1 && tries++ < 30) {
      if (d === 'L1' && cl.length === 1 && U.rand() < 0.5) {
        var pp = R(0, n - 1); cl.push({ t: 'is', p: pp, c: perm[pp] })
      } else if (nots.length) cl.push(nots.pop())
    }
    if (count(n, cl, null).length !== 1) return null
    /* 去掉多余的条件 */
    for (var i = cl.length - 1; i >= 0; i--) {
      var c2 = cl.slice(0, i).concat(cl.slice(i + 1))
      if (count(n, c2, null).length === 1) cl = c2
    }
    if (cl.length < n - 1) return null
    var line = function (c) {
      var nm = ppl[c.p] + st.suf
      if (st.suf && c.t === 'not') return nm + '不教' + cols[c.c]
      return nm + (c.t === 'is' ? st.is : st.isnt) + cols[c.c]
    }
    var lines = U.shuffled(cl).map(line)
    var q = ppl.map(function (x) { return x + st.suf }).join('、') + st.cue(cols.join('、')) + '已知：' + lines.join('；') + '。他们' + st.ask
    var ans = ppl.map(function (x, p) { return cols[perm[p]] }).join(' ')
    var sol = [
      { tag: '想一想', text: '画表格：横着写' + cols.join('、') + '，竖着写' + ppl.join('、') + '。每行每列只有一个 √。' },
      { tag: '打 √ ×', text: '照条件先打 ×（「是」的打 √，同一行同一列其他格都打 ×）；一行或一列只剩一格没打 ×，那格就是 √，再接着排。' },
      { tag: '答', text: ppl.map(function (x, p) { return x + st.suf + '：' + cols[perm[p]] }).join('，') + '。' }
    ]
    return {
      topic: 'tiaojian', variant: 'biao', stem: q, answer: ans, unit: '', ansLabel: '答：', ansSuffix: '',
      ansFields: ppl.map(function (x) { return x + st.suf }), solution: sol, diagramHTML: tableSVG(ppl, cols, perm),
      key: 'biao:' + n + ':' + cl.map(sig).join(',') + ':' + perm.join('')
    }
  }

  /* ================= ② 藏起来的条件 ================= */
  function genYin(s) {
    var d = s.difficulty || 'L1'
    var kind = d === 'L1' ? 'lou' : d === 'L2' ? U.pick(['job', 'lou']) : 'job'
    var n = 3
    var perm = U.shuffled([0, 1, 2])
    var cl = [], lines = [], rows, cols, q, ansFields, ans
    if (kind === 'job') {
      cols = ['警察', '医生', '教师']
      rows = ['白衣服', '黄衣服', '黑衣服']
      /* 行 = 衣服颜色，列 = 职业 */
      var pool = []
      rows.forEach(function (_, p) {
        cols.forEach(function (_, c) {
          if (perm[p] === c) return
          pool.push({ t: 'ne', p: p, c: c, say: U.pick([
            '穿' + rows[p] + '的比' + cols[c] + '个子矮',
            '穿' + rows[p] + '的和' + cols[c] + '是好朋友',
            '穿' + rows[p] + '的和' + cols[c] + '个子不一样高',
            cols[c] + '借了穿' + rows[p] + '的人一支笔'
          ]) })
        })
      })
      pool = U.shuffled(pool)
      while (count(n, cl, null).length > 1 && pool.length) { var c0 = pool.pop(); cl.push(c0) }
      for (var i = cl.length - 1; i >= 0; i--) { var c2 = cl.slice(0, i).concat(cl.slice(i + 1)); if (count(n, c2, null).length === 1) cl = c2 }
      if (count(n, cl, null).length !== 1 || cl.length < 2) return null
      lines = U.shuffled(cl).map(function (c) { return c.say })
      q = '有三个人分别穿白衣服、黄衣服、黑衣服，一个是警察，一个是医生，一个是教师。已知：' + lines.map(function (l, k) { return '（' + (k + 1) + '）' + l }).join('；') + '。穿白、黄、黑衣服的人分别是什么职业？'
      ansFields = ['穿白的', '穿黄的', '穿黑的']
    } else {
      var ppl = U.shuffled(NAMES).slice(0, 3)
      rows = ppl; cols = ['1 号楼', '2 号楼', '3 号楼']
      /* 一句「我看到 A、B 进了 x 号和 y 号」+ 一两句「我进的不是」 */
      var me = R(0, 2), others = [0, 1, 2].filter(function (x) { return x !== me })
      var saw = { t: 'saw', p: me, a: others[0], b: others[1], ca: perm[others[0]], cb: perm[others[1]] }
      var sawSay = ppl[me] + '说：「我看到' + ppl[others[0]] + '和' + ppl[others[1]] + '进了 ' + cols[Math.min(perm[others[0]], perm[others[1]])] + '和 ' + cols[Math.max(perm[others[0]], perm[others[1]])] + '。」'
      /* 看见的只说了楼号没说谁进哪栋：条件实际是 {a, b} 占了这两栋 */
      saw.t = 'sawset'; saw.set = [perm[others[0]], perm[others[1]]].sort()
      var nots = []
      others.forEach(function (p) { cols.forEach(function (_, c) { if (perm[p] !== c && saw.set.indexOf(c) >= 0) nots.push({ t: 'not', p: p, c: c }) }) })
      cl = [saw]
      nots = U.shuffled(nots)
      var cnt = function (cc) { return perms(3).filter(function (pm) { return cc.every(function (c) { return c.t === 'sawset' ? [pm[c.a], pm[c.b]].sort().join() === c.set.join() : pm[c.p] !== c.c }) }).length }
      while (cnt(cl) > 1 && nots.length) cl.push(nots.pop())
      if (cnt(cl) !== 1) return null
      lines = [sawSay].concat(cl.filter(function (c) { return c.t === 'not' }).map(function (c) { return ppl[c.p] + '说：「我进的不是 ' + cols[c.c] + '。」' }))
      lines = U.shuffled(lines)
      q = '下雨了，' + ppl.join('、') + '分别跑进了 1 号、2 号、3 号三栋楼里躲雨，一人一栋。' + lines.map(function (l, k) { return '（' + (k + 1) + '）' + l }).join('') + '他们分别进了几号楼？'
      ansFields = ppl.slice()
      cl = cl.map(function (c) { return c.t === 'sawset' ? { t: 'sawset', p: c.p, a: c.a, b: c.b, set: c.set } : c })
    }
    ans = rows.map(function (_, p) { return cols[perm[p]].replace(' ', '') }).join(' ')
    var hid = kind === 'job'
      ? '每句说的都是两个不同的人，所以' + cl.map(function (c) { return '穿' + rows[c.p] + '的不是' + cols[c.c] }).join('，') + '，打 ×。'
      : rows[saw.p] + '看见另外两人进了 ' + cols[saw.set[0]] + '和 ' + cols[saw.set[1]] + '，自己就是剩下的 ' + cols[perm[saw.p]] + '。'
    var sol = [
      { tag: '想一想', text: '找藏起来的条件：' + hid },
      { tag: '打 √ ×', text: '画表格，把能确定的 × 和 √ 打上；每行每列只有一个 √，剩下的格子就能推出来。' },
      { tag: '答', text: rows.map(function (r, p) { return (kind === 'job' ? '穿' + r + '的是' : r + '进了 ') + cols[perm[p]] }).join('，') + '。' }
    ]
    return {
      topic: 'tiaojian', variant: 'yin', stem: q, answer: ans, unit: '', ansLabel: '答：', ansSuffix: '',
      ansFields: ansFields, solution: sol, diagramHTML: tableSVG(kind === 'job' ? ['白衣服', '黄衣服', '黑衣服'] : rows, cols, perm),
      key: 'yin:' + kind + ':' + cl.map(function (c) { return c.t === 'sawset' ? 'saw' + c.p + c.a + c.b + c.set.join('') : 'ne' + c.p + c.c }).join(',') + ':' + perm.join('')
    }
  }

  /* ================= ③ 两样特征（颜色 × 大小） ================= */
  var LIANG = [
    { verb: '坐的', f: [['白色', '蓝色'], ['大', '小']], w: [['白色的', '蓝色的'], ['大轮船', '小轮船']], name: function (a, b) { return a + b + '轮船' }, cue: '去海上旅行，分别坐上了不同的轮船' },
    { verb: '得到的', f: [['黄', '花'], ['公鸡', '母鸡']], w: [['黄色的', '花的'], ['公鸡', '母鸡']], name: function (a, b) { return a + b }, cue: '当评委，各得到一只小鸡玩偶，各不相同' }
  ]
  function genLiang(s) {
    var d = s.difficulty || 'L1'
    var st = U.pick(LIANG)
    var items = []
    st.f[0].forEach(function (a, i) { st.f[1].forEach(function (b, j) { items.push({ 0: i, 1: j, nm: st.name(a, b) }) }) })
    var ppl = U.shuffled(NAMES).slice(0, 4)
    var perm = U.shuffled([0, 1, 2, 3])
    /* 「都是」两人同一特征；入门两句 both 正好定；提高、挑战加「不是」 */
    var pool = []
    for (var f = 0; f < 2; f++) for (var a = 0; a < 4; a++) for (var b = a + 1; b < 4; b++) {
      if (items[perm[a]][f] === items[perm[b]][f]) pool.push({ t: 'both', ps: [a, b], f: f, v: items[perm[a]][f] })
    }
    for (var p = 0; p < 4; p++) for (var f2 = 0; f2 < 2; f2++) pool.push({ t: 'nboth', p: p, f: f2, v: 1 - items[perm[p]][f2] })
    pool = U.shuffled(pool)
    var cl = [], guard = 0
    /* 至少一句「都是」 */
    var b0 = pool.filter(function (c) { return c.t === 'both' })
    cl.push(b0[0])
    while (count(4, cl, items).length > 1 && guard++ < 20) {
      var nx = pool.filter(function (c) { return cl.indexOf(c) < 0 && (d !== 'L1' || c.t === 'both') })
      if (!nx.length) break
      cl.push(nx[0])
    }
    if (count(4, cl, items).length !== 1) return null
    for (var i = cl.length - 1; i >= 0; i--) { var c2 = cl.slice(0, i).concat(cl.slice(i + 1)); if (c2.some(function (c) { return c.t === 'both' }) && count(4, c2, items).length === 1) cl = c2 }
    if (cl.length < 2) return null
    var word = function (c) {
      if (c.t === 'both') return ppl[c.ps[0]] + '和' + ppl[c.ps[1]] + st.verb + '都是' + st.w[c.f][c.v]
      return ppl[c.p] + st.verb + '不是' + st.w[c.f][c.v]
    }
    var lines = U.shuffled(cl).map(word)
    var cols = items.map(function (t) { return t.nm })
    var q = ppl.join('、') + st.cue + '：' + cols.join('、') + '。已知：' + lines.map(function (l, k) { return '（' + (k + 1) + '）' + l }).join('；') + '。他们' + st.verb + '分别是什么？'
    var ans = ppl.map(function (_, p) { return cols[perm[p]] }).join(' ')
    var bc = cl.filter(function (c) { return c.t === 'both' })[0]
    var sol = [
      { tag: '想一想', text: '每样东西有两个特征（' + st.f[0].join('/') + '，' + st.f[1].join('/') + '）。「都是' + st.w[bc.f][bc.v] + '」：这两个人和不是' + st.f[bc.f][bc.v] + '的那两样都打 ×。' },
      { tag: '打 √ ×', text: '一句一句打 ×，每行每列只有一个 √，剩下的格子推出来。' },
      { tag: '答', text: ppl.map(function (x, p) { return x + '：' + cols[perm[p]] }).join('，') + '。' }
    ]
    return {
      topic: 'tiaojian', variant: 'liang', stem: q, answer: ans, unit: '', ansLabel: '答：', ansSuffix: '',
      ansFields: ppl.slice(), solution: sol, diagramHTML: tableSVG(ppl, cols, perm),
      key: 'liang:' + LIANG.indexOf(st) + ':' + cl.map(sig).join(',') + ':' + perm.join('')
    }
  }

  var TOPIC = {
    id: 'tiaojian',
    no: '15',
    stage: 'L1B',
    name: '条件推理',
    lesson: {
      v2: true,
      type: 'method',
      think: { q: '甲、乙、丙赛跑。得第一名的不是甲，得第二名的不是丙，乙看见甲和丙都在自己前面到了终点。甲、乙、丙分别得了第几名？', a: '甲第二名，乙第三名，丙第一名。乙看见两人在自己前面，乙是第三；第一不是甲，是丙；甲第二。' },
      title: '条件推理 · 方法讲解',
      goal: '人和东西一一对应、条件又多的时候，画表格打 √ ×：每行每列只能有一个 √。有的条件藏起来了：「比警察矮」说明不是警察，「看见别人进了 1 号和 3 号」说明自己在 2 号。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '下雨了，丁丁、田田、牛牛分别跑进 1 号、2 号、3 号楼。丁丁说：「我进的不是 1 号楼。」田田说：「我进的不是 2 号楼。」牛牛说：「我看到丁丁和田田进了 1 号和 3 号楼。」',
            '牛牛看到另外两人进了 1 号和 3 号，自己就是 2 号；丁丁不是 1 号，那就是 3 号；田田是 1 号。'
          ]
        },
        {
          kind: 'move',
          name: '列表格打 √ ×',
          tip: '横着写东西，竖着写人；每行每列只能有一个 √。',
          steps: [
            '「不是」的格子打 ×；「是」的打 √，同一行同一列的其他格子都打 ×。',
            '一行（或一列）只剩一个空格，它就是 √。',
            '打了新的 √，再把它这一列打 ×，接着找。'
          ],
          pitfall: '打出 √ 以后别忘了同一列也要打 ×：一样东西只能给一个人。',
          variants: ['biao']
        },
        {
          kind: 'move',
          name: '找藏起来的条件',
          tip: '有的话没直接说「不是」，但能推出来：说的是两个不同的人，就不是同一个。',
          steps: [
            '「穿白衣服的比警察矮」「和医生是好朋友」：穿白衣服的不是警察、不是医生。',
            '「我看到他俩进了 1 号和 3 号」：自己就是剩下的 2 号。',
            '东西有两样特征（颜色、大小）：「都是蓝色的」两个人，白色的那几样都打 ×。'
          ],
          pitfall: '「穿白衣服的比警察个子矮」不是在说谁高谁矮，要用的是：这是两个人。',
          variants: ['yin', 'liang']
        },
        {
          kind: 'pick',
          rows: [
            ['直接说「是」「不是」，四个人', '列表格打 √ ×', ['biao']],
            ['比谁矮、和谁是好朋友、看见别人', '找藏起来的条件', ['yin']],
            ['东西有颜色和大小两样', '找藏起来的条件', ['liang']]
          ]
        },
        { kind: 'chant', chant: '人和东西画表格，每行每列一个对；不是打叉是打勾，同行同列都打叉；藏起的话想一想，说的两人不一样。' }
      ]
    },
    variants: [
      { id: 'biao', setting: 'vTjBiao', label: '表格打 √ ×', idea: '画表格，「不是」打 ×，「是」打 √ 并把同行同列打 ×；一行一列只剩一格就是 √。', gen: retry(genBiao) },
      { id: 'yin', setting: 'vTjYin', label: '藏起来的条件', idea: '「比警察矮」「和医生是好朋友」说明不是同一个人；「看见他俩进了 1 号和 3 号」说明自己在 2 号。', gen: retry(genYin) },
      { id: 'liang', setting: 'vTjLiang', label: '颜色和大小', idea: '每样东西有两个特征，「都是蓝色的」两个人和白色的几样都打 ×，再排。', gen: retry(genLiang) }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '条件推理练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    }
  }

  TOPIC._test = { perms: perms }
  root.SumSum.aoshu.topics.tiaojian = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
