/**
 * 知识点「巧算加减法」（对照学而思 1 级第 9 讲好方法 4～6、练 12、15、18，第 19 讲好方法 4～6、巅峰；
 * 拆题笔记 docs/xes-1ji/09-巧算加减法初步.md）。method 课，三招：
 *   第一招 凑整先加：个位凑十的两个数（好朋友数）先加成整十（7 + 9 + 13 → 7 + 13 = 20）。
 *   第二招 同尾先减：和被减数个位相同的减数先减（27 − 9 − 17 → 27 − 17 = 10）。
 *   第三招 带着符号搬家：数连着前面的符号一起挪（19 + 5 − 9 → 19 − 9 + 5；3 − 10 + 17 → 3 + 17 − 10）。
 * 算式存成带符号的数 [[符号, 数], …]（第一个符号是 '+'），配对 pairs 是先算的两个数的位置。
 * key = 变式 + 算式；tools/check-aoshu-gen.js 的 checkQiaosuan 从左往右（允许中间不够减）重算，并核对配对真能凑成整十。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util

  function txt(terms) {
    return terms.map(function (t, i) { return (i ? ' ' + t[0] + ' ' : '') + t[1] }).join('')
  }
  function total(terms) { return terms.reduce(function (s, t) { return t[0] === '+' ? s + t[1] : s - t[1] }, 0) }
  function pairVal(terms, p) {
    var a = terms[p[0]], b = terms[p[1]]
    return (a[0] === '+' ? a[1] : -a[1]) + (b[0] === '+' ? b[1] : -b[1])
  }
  function tens(v) { return v !== 0 && v % 10 === 0 }

  /* 解析：先算每对（写成整十），剩下的和整十从左往右 */
  function build(variant, terms, pairs, why, trap) {
    var ans = total(terms)
    var used = {}
    var sol = [{ tag: '想一想', text: why }]
    var parts = []
    pairs.forEach(function (p) {
      used[p[0]] = used[p[1]] = true
      var a = terms[p[0]], b = terms[p[1]], v = pairVal(terms, p)
      var expr = (p[0] === 0 ? '' : a[0] === '−' ? '−' : '') + a[1] + ' ' + b[0] + ' ' + b[1]
      if (a[0] === '−') expr = b[1] + ' − ' + a[1]
      sol.push({ tag: '搭小桥', text: expr + ' = ' + v })
      parts.push(['+', v])
    })
    terms.forEach(function (t, i) { if (!used[i]) parts.push(t[0] === '+' ? ['+', t[1]] : ['−', t[1]]) })
    /* 整十放前面，再从左往右 */
    var run = parts[0][1], line = String(parts[0][1])
    for (var i = 1; i < parts.length; i++) { run = parts[i][0] === '+' ? run + parts[i][1] : run - parts[i][1]; line += ' ' + parts[i][0] + ' ' + parts[i][1] }
    if (parts.length > 1) sol.push({ tag: '再算', text: line + ' = ' + run })
    if (trap) sol.push({ tag: '小心陷阱', text: trap })
    sol.push({ tag: '答', text: txt(terms) + ' = ' + ans })
    return {
      topic: 'qiaosuan', variant: variant, stem: '巧算：' + txt(terms) + ' = ？', answer: ans, unit: '',
      ansLabel: '答：' + txt(terms) + ' =', ansSuffix: '', workLabel: '巧算', solution: sol,
      key: variant + ':' + terms.map(function (t) { return t[0] + t[1] }).join('') + '|' + pairs.map(function (p) { return p.join('-') }).join(',')
    }
  }
  /* 一对好朋友数：个位凑十；small 时两个都是一位数 */
  function friendPair(d) {
    var u = U.randInt(1, 9), v = 10 - u
    if (d === 'L1') return [u, v]
    var tu = U.pick([0, 0, 1, 2]), tv = U.pick([0, 1, 1, 2])
    if (d === 'L2') { tu = Math.min(tu, 1); tv = Math.min(tv, 1) }
    return [tu * 10 + u, tv * 10 + v]
  }

  /* ---------------- ①凑整先加 ---------------- */
  function genAdd(s) {
    var d = s.difficulty || 'L1'
    var many = d === 'L3' && U.rand() < 0.6
    if (!many) {
      var p = friendPair(d), o = U.randInt(2, d === 'L1' ? 9 : 19)
      /* 另一个数不能和配对的任何一个也凑十，前两个不能就是这一对 */
      if ((o + p[0]) % 10 === 0 || (o + p[1]) % 10 === 0 || o === p[0] || o === p[1] || p[0] === p[1]) return null
      var first = U.rand() < 0.5
      var terms = (first ? [p[0], o, p[1]] : [o, p[0], p[1]]).map(function (x) { return ['+', x] })
      var pi = first ? [0, 2] : [1, 2]
      if (d === 'L1' && total(terms) > 20) return null
      return build('add', terms, [pi], '看个位：' + p[0] + ' 和 ' + p[1] + ' 个位合起来是 10，是一对好朋友数，先加凑成整十。',
        '不用从左往右硬算：' + terms[0][1] + ' + ' + terms[1][1] + ' 凑不成整十，不好算。')
    }
    /* 挑战：两三对好朋友数打乱 */
    var k = U.pick([2, 3]), nums = [], units = {}
    for (var i = 0; i < k; i++) {
      var u = U.randInt(1, 9)
      if (units[u] || units[10 - u] || u === 5) return null
      units[u] = units[10 - u] = true
      nums.push([u, 10 - u])
    }
    if (U.rand() < 0.5) nums[0] = [nums[0][0] + 10, nums[0][1]]
    var flatN = U.shuffled([].concat.apply([], nums))
    if ((flatN[0] + flatN[1]) % 10 === 0) return null
    var terms2 = flatN.map(function (x) { return ['+', x] })
    var pairs = nums.map(function (pr) { return [flatN.indexOf(pr[0]), flatN.indexOf(pr[1])].sort(function (a, b) { return a - b }) })
    return build('add', terms2, pairs, '看个位，两个两个配成好朋友数：' + nums.map(function (pr) { return pr[0] + ' 和 ' + pr[1] }).join('、') + '，各凑成整十，再加起来。')
  }

  /* ---------------- ②同尾先减 ---------------- */
  function genSub(s) {
    var d = s.difficulty || 'L1'
    var a = d === 'L1' ? U.randInt(11, 19) : U.randInt(21, d === 'L2' ? 39 : 59)
    var drop = d === 'L1' ? 10 : U.pick([10, 20].filter(function (x) { return x < a }))
    var c = a - drop
    var b = U.randInt(2, 9)
    if (b > drop || b % 10 === a % 10 || c < 1 || a % 10 === 0) return null
    var terms = [['+', a], ['−', b], ['−', c]]
    return build('sub', terms, [[0, 2]], '看个位：' + a + ' 和 ' + c + ' 个位一样，是同尾数，先算 ' + a + ' − ' + c + ' = ' + drop + '，减成整十。',
      '从左往右要先算 ' + a + ' − ' + b + ' = ' + (a - b) + '，再减 ' + c + '，难算多了。')
  }

  /* ---------------- ③带着符号搬家 ---------------- */
  function genMix(s) {
    var d = s.difficulty || 'L1'
    var many = d === 'L3' && U.rand() < 0.5
    if (!many) {
      var form = U.pick(['tail', 'friend'])
      var terms, pair, why, trap
      if (form === 'tail') {
        /* a + b − c，a、c 同尾 */
        var a = d === 'L1' ? U.randInt(11, 19) : U.randInt(11, d === 'L2' ? 29 : 49)
        var c = a - (a > 20 && U.rand() < 0.5 ? 20 : 10)
        var b = U.randInt(2, 9)
        if (c < 1 || b % 10 === a % 10 || (b + c) % 10 === 0) return null
        if (d === 'L1' && a + b > 20) return null
        terms = [['+', a], ['+', b], ['−', c]]
        pair = [0, 2]
        why = '「− ' + c + '」带着减号搬到 ' + a + ' 后面：' + a + ' − ' + c + ' + ' + b + '，' + a + ' 和 ' + c + ' 同尾，先减成整十。'
        trap = '搬家要连着前面的符号一起搬：搬走的是「− ' + c + '」，不是「' + c + '」。'
      } else {
        /* a − b + c，a + c 凑整（常常从左往右不够减） */
        var p = friendPair(d === 'L1' ? 'L2' : d)
        var a2 = p[0], c2 = p[1], sum = a2 + c2
        var b2 = U.randInt(Math.max(2, a2 - 5), sum)
        if (b2 > sum || b2 % 10 === a2 % 10 || (d === 'L1' && sum > 20)) return null
        terms = [['+', a2], ['−', b2], ['+', c2]]
        pair = [0, 2]
        why = '「+ ' + c2 + '」带着加号搬到 ' + a2 + ' 后面：' + a2 + ' + ' + c2 + ' − ' + b2 + '，' + a2 + ' 和 ' + c2 + ' 是好朋友数，先加成整十。'
        trap = a2 < b2 ? '从左往右先算 ' + a2 + ' − ' + b2 + '，不够减！搬个家就好算了。' : '搬家要连着前面的符号一起搬。'
      }
      return build('mix', terms, [pair], why, trap)
    }
    /* 挑战：五六个数，同尾的一加一减配对、好朋友数配对 */
    var k = U.pick([2, 3]), list = [], pairsDef = [], usedU = {}
    for (var i = 0; i < k; i++) {
      var kind = U.pick(['friend', 'tail'])
      var x = U.randInt(1, 9)
      if (usedU[x] || usedU[10 - x]) return null
      usedU[x] = usedU[10 - x] = true
      if (kind === 'friend') pairsDef.push([['+', x + U.pick([0, 10])], ['+', 10 - x]])
      else pairsDef.push([['+', x + 10], ['−', x]])
    }
    list = U.shuffled([].concat.apply([], pairsDef))
    if (list[0][0] !== '+') return null
    if (total(list) < 0) return null
    /* 从左往右也别算出负数（挑战档也是一年级） */
    var run = 0
    for (var j = 0; j < list.length; j++) { run += list[j][0] === '+' ? list[j][1] : -list[j][1]; if (run < 0) return null }
    var pairs = pairsDef.map(function (pr) { return [list.indexOf(pr[0]), list.indexOf(pr[1])].sort(function (a, b) { return a - b }) })
    return build('mix', list, pairs, '带着符号搬家，把能凑成整十的两个两个放一起：' + pairsDef.map(function (pr) { return pr[0][1] + ' ' + pr[1][0] + ' ' + pr[1][1] }).join('、') + '。')
  }

  /* 讲解页小图：算式上面搭小桥，桥上写整十 */
  function bridgeSVG(terms, pair, label, style) {
    var parts = txt(terms).split(' '), xs = [], x = 8, s = []
    parts.forEach(function (p) {
      var w = p.length * 13 + 6
      xs.push((x + x + w - 6) / 2)
      s.push('<text x="' + x + '" y="44" font-size="22" font-family="KL">' + p + '</text>')
      x += w + 6
    })
    var i1 = pair[0] * 2, i2 = pair[1] * 2
    var x1 = xs[i1], x2 = xs[i2]
    s.push('<path d="M' + x1 + ' 24V14H' + x2 + 'V24" fill="none" stroke="#000" stroke-width="1.6"/>')
    s.push('<text x="' + ((x1 + x2) / 2) + '" y="11" font-size="15" text-anchor="middle" font-family="KL">' + label + '</text>')
    return '<svg ' + (style ? 'style="' + style + '"' : '') + ' viewBox="0 0 ' + (x + 4) + ' 52" width="' + (x + 4) * 1.3 + '" height="68">' + s.join('') + '</svg>'
  }

  var TOPIC = {
    id: 'qiaosuan',
    no: '09',
    stage: 'L1',
    name: '巧算加减法',
    lesson: {
      v2: true,
      type: 'method',
      think: { q: '1 + 2 + 3 + 4 + 5 + 6 + 7 + 8 + 9 = ？', a: '45。1 + 9、2 + 8、3 + 7、4 + 6 是四对好朋友数，各凑成 10，一共 40，再加中间的 5，是 45。' },
      title: '巧算加减法 · 方法讲解',
      goal: '会挑两个数先算出整十：加法找好朋友数，减法找同尾数，隔开了就带着符号搬家。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '7 + 9 + 13，从左往右要先算 7 + 9 = 16，再算 16 + 13，有点难。',
            '换个顺序：7 和 13 个位合起来是 10，先算 7 + 13 = 20，再加 9，一下就是 29！整十最好算。'
          ],
          figHTML: bridgeSVG([['+', 7], ['+', 9], ['+', 13]], [0, 2], '20', 'height:13mm;width:auto')
        },
        {
          kind: 'move',
          name: '凑整先加',
          tip: '连加的时候，看个位：哪两个数个位合起来是 10，就是一对好朋友数，先加。',
          steps: [
            '看每个数的个位，找合起来是 10 的两个。',
            '在它们上面搭一座小桥，写上凑成的整十。',
            '整十再和剩下的数相加。'
          ],
          pitfall: '12 + 9 + 8：个位 2 和 8 是好朋友，先算 12 + 8 = 20，再加 9 是 29。',
          figHTML: bridgeSVG([['+', 12], ['+', 9], ['+', 8]], [0, 2], '20', 'height:13mm;width:auto'),
          variants: ['add']
        },
        {
          kind: 'move',
          name: '同尾先减',
          tip: '连减的时候，找和第一个数个位一样的减数（同尾数），先减掉，正好剩整十。',
          steps: [
            '看减数的个位，哪个和第一个数个位一样。',
            '搭小桥先减它，减成整十。',
            '整十再减剩下的数。'
          ],
          pitfall: '27 − 9 − 17：先算 27 − 17 = 10，再算 10 − 9 = 1。',
          figHTML: bridgeSVG([['+', 27], ['−', 9], ['−', 17]], [0, 2], '10', 'height:13mm;width:auto'),
          variants: ['sub']
        },
        {
          kind: 'move',
          name: '带着符号搬家',
          tip: '加减混在一起，能凑整的两个数中间隔着别的数：把数连着它前面的符号一起搬过来。',
          steps: [
            '数和它前面的「+」「−」是一家，搬家要一起搬。',
            '把能凑整（好朋友数）或同尾的两个数搬到一起，先算出整十。',
            '整十再和剩下的数加减。'
          ],
          pitfall: '3 − 10 + 17：从左往右 3 − 10 不够减！把「+ 17」搬到 3 后面：3 + 17 − 10 = 20 − 10 = 10。',
          figHTML: bridgeSVG([['+', 3], ['−', 10], ['+', 17]], [0, 2], '20', 'height:13mm;width:auto'),
          variants: ['mix']
        },
        {
          kind: 'pick',
          rows: [
            ['全是加，有两个数个位凑十', '凑整先加', ['add']],
            ['全是减，有减数和第一个数同尾', '同尾先减', ['sub']],
            ['有加有减，能凑整的数被隔开了', '带着符号搬家', ['mix']]
          ]
        },
        { kind: 'chant', chant: '加法凑整找朋友，减法同尾先减掉；隔开了就带着符号搬个家，凑成整十最好算。' }
      ]
    },
    variants: [
      { id: 'add', setting: 'vQsAdd', label: '凑整先加', idea: '看个位，合起来是 10 的两个数是好朋友数，先加凑成整十，再加剩下的。', gen: genAdd },
      { id: 'sub', setting: 'vQsSub', label: '同尾先减', idea: '找和第一个数个位一样的减数，先减掉得整十，再减剩下的。', gen: genSub },
      { id: 'mix', setting: 'vQsMix', label: '带着符号搬家', idea: '数连着前面的符号一起搬，把能凑整或同尾的两个数放一起先算。', gen: genMix }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '巧算加减法练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    }
  }

  TOPIC._test = { total: total, pairVal: pairVal, txt: txt, bridgeSVG: bridgeSVG }
  root.SumSum.aoshu.topics.qiaosuan = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
