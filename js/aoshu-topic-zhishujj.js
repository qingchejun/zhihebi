/**
 * 知识点「植树问题（进阶）」（二年级上 27，对照学而思大白本二年级第 4 讲 3、9、11、13、14、16，秘籍 3 级第 14 讲练 3、10；拆题笔记 docs/l2/二上-27-植树进阶.md）。
 * method 四招：四个角别多算（fang）；先求几排、几段，再求队长（dui）；两层间隔一层一层算（ceng）；两种间隔碰到一起，列出来找（peng）。
 * 独立自检 tools/check-aoshu-gen.js 的 checkZhishujj。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  function mk(v, o) { return U.makeQ('zhishujj', v, o) }
  function sum(x, k) { var o = []; for (var i = 0; i < k; i++) o.push(x); return o.join(' + ') }

  /* 边上种：k 边形每边 n 棵，角上都有 */
  function polyFig(k, n) {
    var P = k === 3 ? [[40, 6], [74, 66], [6, 66]] : [[8, 8], [68, 8], [68, 68], [8, 68]], s = '', m = Math.min(n, 9)
    for (var i = 0; i < k; i++) { var a = P[i], b = P[(i + 1) % k]; for (var j = 0; j < m - 1; j++) s += '<circle class="tr" cx="' + (a[0] + (b[0] - a[0]) * j / (m - 1)).toFixed(1) + '" cy="' + (a[1] + (b[1] - a[1]) * j / (m - 1)).toFixed(1) + '" r="' + (j ? 2.8 : 4.4) + '" fill="' + (j ? '#000' : '#fff') + '" stroke="#000" stroke-width="1.4"/>' }
    return U.svgBox(80, 76, 'fig-e2', 1.05, '<path d="M' + P.map(function (p) { return p.join(' ') }).join('L') + 'Z" fill="none" stroke="#000" stroke-width="1"/>' + s)
  }
  function genFang(s) {
    var d = s.difficulty, k = d === 'L1' ? 4 : U.pick([3, 4, 4, 5]), n = d === 'L1' ? R(3, 9) : R(5, d === 'L2' ? 12 : 20), T = k * (n - 1), nm = { 3: '三角形', 4: '正方形', 5: '五边形' }[k], CN = { 3: '三', 4: '四', 5: '五' }[k], f = d === 'L1' ? 'zong' : U.pick(['zong', 'dao', 'ju']), pl = U.pick([['操场', '棵树', '种', '棵'], ['花坛', '盆花', '摆', '盆'], ['池塘', '盏灯', '装', '盏']]), dia = k < 5 ? polyFig(k, n) : ''
    var mul = n - 1 > 9 ? sum(n - 1, k) : (n - 1) + ' × ' + k
    if (f === 'zong') return mk('fang', {
      theme: 'zong', stem: '一个' + nm + pl[0] + '，' + CN + '个角上都' + pl[2] + '了，每边都有 ' + n + ' ' + pl[1] + '。一共' + pl[2] + '了几' + pl[3] + '？', ans: T, unit: pl[3], label: '一共', suffix: pl[3] + '。',
      sol: [['想一想', '每个角上的那' + pl[3] + '，两条边都数到了它，不能算两次。'], ['第 1 步', '每边只管从这个角开始、不到下个角：' + n + ' − 1 = ' + (n - 1) + '（' + pl[3] + '）。'], ['第 2 步', k + ' 条边：' + mul + ' = ' + T + '（' + pl[3] + '）。'], ['小心陷阱', '不是 ' + k + ' 个 ' + n + '，那样每个角多算了一次，要减去 ' + k + '。']], dia: dia, key: 'zong:' + k + ',' + n + pl[0]
    })
    if (f === 'dao') {
      if (n > 10) return null
      return mk('fang', {
        theme: 'dao', stem: '沿一个' + nm + pl[0] + '的边一共' + pl[2] + '了 ' + T + ' ' + pl[1] + '，' + CN + '个角上都有，每边一样多。每边有几' + pl[3] + '？', ans: n, unit: pl[3], label: '每边有', suffix: pl[3] + '。',
        sol: [['第 1 步', '一圈平均分给 ' + k + ' 条边：' + T + ' ÷ ' + k + ' = ' + (n - 1) + '（' + pl[3] + '）。'], ['第 2 步', '这样分，每边只有一头的角。数一条边时两头的角都算：' + (n - 1) + ' + 1 = ' + n + '（' + pl[3] + '）。']], dia: dia, key: 'dao:' + k + ',' + n + pl[0]
      })
    }
    var g = R(2, 6), m = R(2, 7), T2 = k * m
    return mk('fang', {
      theme: 'ju', stem: '一个' + nm + pl[0] + '，每条边长 ' + g * m + ' 米。沿着边每隔 ' + g + ' 米' + pl[2] + '一' + pl[3] + '，' + CN + '个角上都要' + pl[2] + '。一共' + pl[2] + '几' + pl[3] + '？', ans: T2, unit: pl[3], label: '一共', suffix: pl[3] + '。',
      sol: [['第 1 步', '每条边 ' + g * m + ' ÷ ' + g + ' = ' + m + '（段）。'], ['第 2 步', k + ' 条边一共 ' + m + ' × ' + k + ' = ' + T2 + '（段）。'], ['第 3 步', '围成一圈，' + pl[3] + '数和段数一样，' + T2 + ' ' + pl[3] + '。']], dia: k < 5 ? polyFig(k, m + 1) : '', key: 'ju:' + k + ',' + g + ',' + m + pl[0]
    })
  }

  function genDui(s) {
    var d = s.difficulty, f = U.pick(d === 'L1' ? ['pai', 'pai', 'che'] : d === 'L2' ? ['pai', 'che', 'ren'] : ['ren', 'qiao', 'che'])
    if (f === 'pai' || f === 'ren') {
      var p = R(2, 6), r = R(3, 9), g = R(1, d === 'L1' ? 2 : 4)
      if (f === 'pai') return mk('dui', {
        theme: f, stem: p * r + ' 个小朋友排队去春游，每排 ' + p + ' 人，前后两排相距 ' + g + ' 米。从第一排到最后一排，队伍长几米？', ans: (r - 1) * g, unit: '米', label: '长', suffix: '米。',
        sol: [['第 1 步', '先求几排：' + p * r + ' ÷ ' + p + ' = ' + r + '（排）。'], ['第 2 步', r + ' 排中间有 ' + r + ' − 1 = ' + (r - 1) + '（段）。'], ['第 3 步', g + ' × ' + (r - 1) + ' = ' + g * (r - 1) + '（米）。'], ['小心陷阱', '算的是排和排中间的距离，不是人和人。']], key: f + ':' + [p, r, g]
      })
      return mk('dui', {
        theme: f, stem: '一队小朋友，每排 ' + p + ' 人，前后两排相距 ' + g + ' 米，从第一排到最后一排长 ' + (r - 1) * g + ' 米。这队一共有几人？', ans: p * r, unit: '人', label: '一共有', suffix: '人。',
        sol: [['第 1 步', '先求几段：' + (r - 1) * g + ' ÷ ' + g + ' = ' + (r - 1) + '（段）。'], ['第 2 步', (r - 1) + ' + 1 = ' + r + '（排）。'], ['第 3 步', '每排 ' + p + ' 人：' + p + ' × ' + r + ' = ' + p * r + '（人）。']], key: f + ':' + [p, r, g]
      })
    }
    var n = R(3, 8), w = R(3, 9), h = R(2, 6), L = n * w + (n - 1) * h, c = U.pick([['辆卡车', '辆', '车'], ['节玩具火车厢', '节', '车厢'], ['栋一样的楼房', '栋', '楼']])
    if (L > 100) return null
    if (f === 'che') return mk('dui', {
      theme: f, stem: n + ' ' + c[0] + '排成一行，每' + c[1] + '长 ' + w + ' 米，相邻两' + c[1] + '之间空 ' + h + ' 米。从头到尾一共长几米？', ans: L, unit: '米', label: '一共长', suffix: '米。',
      sol: [['第 1 步', c[2] + '本身的长：' + w + ' × ' + n + ' = ' + w * n + '（米）。'], ['第 2 步', '中间空 ' + n + ' − 1 = ' + (n - 1) + '（段），' + h + ' × ' + (n - 1) + ' = ' + h * (n - 1) + '（米）。'], ['第 3 步', w * n + ' + ' + h * (n - 1) + ' = ' + L + '（米）。'], ['小心陷阱', '两样长都要算，别只算空的。']], key: f + ':' + [n, w, h] + c[1]
    })
    /* qiao：纸条粘起来 */
    var e = R(1, 3), z = R(4, 9)
    L = n * z - (n - 1) * e
    return mk('dui', {
      theme: f, stem: n + ' 张一样长的纸条粘成一条，每个接头的地方叠在一起 ' + e + ' 厘米，粘好后长 ' + L + ' 厘米。每张纸条长几厘米？', ans: z, unit: '厘米', label: '每张长', suffix: '厘米。',
      sol: [['第 1 步', n + ' 张纸条有 ' + n + ' − 1 = ' + (n - 1) + '（个）接头，叠掉了 ' + e + ' × ' + (n - 1) + ' = ' + e * (n - 1) + '（厘米）。'], ['第 2 步', '没粘以前一共长 ' + L + ' + ' + e * (n - 1) + ' = ' + n * z + '（厘米）。'], ['第 3 步', n * z + ' ÷ ' + n + ' = ' + z + '（厘米）。']], key: f + ':' + [n, z, e]
    })
  }

  function genCeng(s) {
    var d = s.difficulty, n = R(3, d === 'L1' ? 6 : 9), k = R(2, d === 'L1' ? 3 : 5), quan = d !== 'L1' && U.rand() < 0.4, seg = quan ? n : n - 1, f = d === 'L1' ? 'zhong' : U.pick(['zhong', 'mi', 'zong']), T = seg * k, a = U.pick([['柳树', '月季', '棵', '株', '种'], ['路灯', '花盆', '盏', '个', '摆'], ['大旗', '小旗', '面', '面', '插'], ['梧桐树', '香樟树', '棵', '棵', '种']])
    var where = quan ? '圆形湖边一圈有 ' + n + ' ' + a[2] + a[0] : '路的一边从头到尾有 ' + n + ' ' + a[2] + a[0] + '，两头都有', S1 = quan ? '围成一圈，' + n + ' ' + a[2] + '有 ' + n + ' 段。' : '两头都有，段数是 ' + n + ' − 1 = ' + seg + '（段）。'
    if (f === 'mi') { /* 楼间种树：两栋楼间每隔 g 米一棵 */
      var g = R(2, 6), m = R(3, 7), t = m - 1, L = g * m
      if (quan) return null
      return mk('ceng', {
        theme: f, stem: '一排有 ' + n + ' 栋楼，相邻两栋楼相距 ' + L + ' 米。在楼和楼中间种树，每隔 ' + g + ' 米种一棵（紧挨着楼的地方不种）。一共种几棵？', ans: t * seg, unit: '棵', label: '一共种', suffix: '棵。',
        sol: [['第 1 步', '先看两栋楼中间：' + L + ' ÷ ' + g + ' = ' + m + '（段），两头是楼不种，' + m + ' − 1 = ' + t + '（棵）。'], ['第 2 步', '再看楼：' + n + ' 栋楼中间有 ' + n + ' − 1 = ' + seg + '（处）。'], ['第 3 步', t + ' × ' + seg + ' = ' + t * seg + '（棵）。']], key: f + ':' + [n, g, m]
      })
    }
    if (f === 'zong') return mk('ceng', {
      theme: f, stem: where + '，每两' + a[2] + a[0] + '中间' + a[4] + ' ' + k + ' ' + a[3] + a[1] + '。' + a[0] + '和' + a[1] + '一共有多少？（只写数）', ans: T + n, label: '一共有', suffix: '。',
      sol: [['第 1 步', S1], ['第 2 步', '每段 ' + k + ' ' + a[3] + '，' + a[1] + '有 ' + k + ' × ' + seg + ' = ' + T + '（' + a[3] + '）。'], ['第 3 步', '加上' + a[0] + '：' + T + ' + ' + n + ' = ' + (T + n) + '。']], key: f + ':' + [n, k, quan ? 1 : 0] + a[0]
    })
    return mk('ceng', {
      theme: f, stem: where + '，每两' + a[2] + a[0] + '中间' + a[4] + ' ' + k + ' ' + a[3] + a[1] + '。一共要' + a[4] + '几' + a[3] + a[1] + '？', ans: T, unit: a[3], label: '一共要' + a[4], suffix: a[3] + '。',
      sol: [['第 1 步', S1], ['第 2 步', '每段' + a[4] + ' ' + k + ' ' + a[3] + '：' + k + ' × ' + seg + ' = ' + T + '（' + a[3] + '）。']], key: f + ':' + [n, k, quan ? 1 : 0] + a[0]
    })
  }

  function mult(a, L) { var o = []; for (var x = 0; x <= L; x += a) o.push(x); return o }
  function lcm(a, b) { for (var x = a; ; x += a) if (x % b === 0) return x }
  function genPeng(s) {
    var d = s.difficulty, a = R(2, d === 'L1' ? 5 : 9), b = R(3, d === 'L1' ? 6 : 10), m = lcm(a, b), f = d === 'L1' ? 'yi' : d === 'L2' ? U.pick(['yi', 'ji', 'bu']) : U.pick(['ji', 'bu', 'mu', 'mu'])
    if (a >= b || m > (d === 'L1' ? 24 : 45)) return null
    var c = U.pick([['路灯', '垃圾桶', '盏', '个', '装'], ['彩旗', '花', '面', '盆', '摆'], ['柳树', '长椅', '棵', '把', '放']]), A, B, L, both
    var line = function (A, B, L) { /* 数轴图：上面一种、下面一种 */
      var g = Math.min(8, 240 / L), v = ''
      A.forEach(function (x) { v += '<path d="M' + (8 + x * g).toFixed(1) + ' 16V8" stroke="#000" stroke-width="1.5"/>' })
      B.forEach(function (x) { v += '<path d="M' + (8 + x * g).toFixed(1) + ' 16V24" stroke="#000" stroke-width="1.5"/>' })
      A.forEach(function (x) { if (B.indexOf(x) >= 0) v += '<circle cx="' + (8 + x * g).toFixed(1) + '" cy="16" r="3.6" fill="#000"/>' })
      return U.svgBox(L * g + 16, 30, 'fig-e1', 1.15, '<path d="M8 16H' + (8 + L * g).toFixed(1) + '" stroke="#000" stroke-width="1"/>' + v)
    }
    if (f === 'yi') {
      A = mult(a, m); B = mult(b, m)
      return mk('peng', {
        theme: f, rows: 2, stem: '从路口开始，路边每隔 ' + a + ' 米有一' + c[2] + c[0] + '，每隔 ' + b + ' 米有一' + c[3] + c[1] + '，路口两样都有。离路口至少几米的地方，两样又在同一处？', ans: m, unit: '米', label: '至少', suffix: '米。',
        sol: [[c[0], A.slice(1).join('、') + ' 米。'], [c[1], B.slice(1).join('、') + ' 米。'], ['找一样的', '第一个两边都有的数是 ' + m + '。']], dia: line(A, B, m), key: f + ':' + [a, b] + c[0]
      })
    }
    if (f === 'mu') {
      /* 木棒：左边起每 a 厘米一记号，每 b 厘米一记号；L 是 a 的几个那么多，从两头量 */
      L = R(12, 40); var both2 = U.rand() < 0.5
      A = []; for (var x = a; x < L; x += a) A.push(x)
      B = []; for (x = b; x < L; x += b) B.push(both2 ? L - x : x)
      if (A.length > 9 || B.length < 2) return null
      both = A.filter(function (x) { return B.indexOf(x) >= 0 })
      var N = A.length + B.length - both.length
      if (!both.length) return null
      return mk('peng', {
        theme: f, rows: 3, stem: '一根木棒长 ' + L + ' 厘米。从左边开始，每隔 ' + a + ' 厘米画一个记号；再从' + (both2 ? '右' : '左') + '边开始，每隔 ' + b + ' 厘米画一个记号（两头不画）。在有记号的地方都锯开，锯成几段？', ans: N + 1, unit: '段', label: '锯成', suffix: '段。',
        sol: [['第一种', A.join('、') + '，' + A.length + ' 个。'], ['第二种', (both2 ? '从右边量，换成离左边：' : '') + B.slice().sort(function (p, q) { return p - q }).join('、') + '，' + B.length + ' 个。'], ['画重的', both.join('、') + ' 两次都画了，只算一个：' + A.length + ' + ' + B.length + ' − ' + both.length + ' = ' + N + '（个）记号。'], ['锯几段', '锯 ' + N + ' 处，' + N + ' + 1 = ' + (N + 1) + '（段）。']], dia: line(A, B, L), key: f + ':' + [a, b, L, both2 ? 1 : 0]
      })
    }
    var t = R(2, 4); L = m * t
    if (L > 72) return null
    A = mult(a, L); B = mult(b, L); both = A.filter(function (x) { return B.indexOf(x) >= 0 })
    if (f === 'ji') return mk('peng', {
      theme: f, rows: 2, stem: '一条路长 ' + L + ' 米，从头到尾每隔 ' + a + ' 米有一' + c[2] + c[0] + '，每隔 ' + b + ' 米有一' + c[3] + c[1] + '，两头两样都有。有几处两样在一起？（两头也算）', ans: both.length, unit: '处', label: '有', suffix: '处。',
      sol: [['第 1 步', '从头开始，第一次又在一起是 ' + m + ' 米的地方（' + mult(a, m).slice(1).join('、') + ' 里第一个能被 ' + b + ' 除尽的）。'], ['第 2 步', '以后每隔 ' + m + ' 米碰一次：' + both.join('、') + ' 米。'], ['第 3 步', '一共 ' + both.length + ' 处。'], ['小心陷阱', '开头 0 米的地方也要算。']], dia: line(A, B, L), key: f + ':' + [a, b, L] + c[0]
    })
    if (A.length > 25) return null
    return mk('peng', {
      theme: f, rows: 2, stem: '一条路长 ' + L + ' 米，原来从头到尾每隔 ' + a + ' 米插一面旗，两头都插。现在改成每隔 ' + b + ' 米插一面。有几面旗不用动？', ans: both.length, unit: '面', label: '有', suffix: '面不用动。',
      sol: [['想一想', '不用动的旗，原来和现在都正好在那里。'], ['第 1 步', '每隔 ' + a + ' 米和每隔 ' + b + ' 米，第一次碰到一起是 ' + m + ' 米。'], ['第 2 步', '在 ' + both.join('、') + ' 米的旗不用动，一共 ' + both.length + ' 面。']], dia: line(A, B, L), key: f + ':' + [a, b, L]
    })
  }

  var TOPIC = {
    id: 'zhishujj',
    no: '27',
    stage: 'L2A',
    adv: true,
    name: '植树问题（进阶）',
    lesson: {
      v2: true,
      type: 'method',
      title: '植树问题（进阶） · 方法讲解',
      goal: '会算四条边上种树，角不多算；会一层一层算间隔；会找两种间隔在哪里碰上。',
      think: {
        q: '正方形操场每边 17 棵树，四个角都有。每两棵树中间再放 1 个垃圾桶，一共放几个？',
        a: '64 个。四条边一共 16 + 16 + 16 + 16 = 64（棵）树，围成一圈，段数也是 64，每段放 1 个。'
      },
      sections: [
        {
          kind: 'hook',
          paras: ['「植树问题：四种种法」学过：先求几段，再看两头。', '正方形操场，每边 5 棵树，四个角都有。一共几棵？有人说 5 × 4 = 20。画一画，数一数，真的是 20 棵吗？'],
          figHTML: polyFig(4, 5)
        },
        {
          kind: 'move',
          name: '角上的树只算一次',
          tip: '每条边少管一个角，正好一圈。',
          steps: ['每边的棵数先减 1。', '再乘有几条边。', '倒过来求每边几棵：先除以边数，再加 1。'],
          pitfall: '直接乘，每个角都多算了一次。',
          variants: ['fang']
        },
        {
          kind: 'move',
          name: '先求几排，再求多长',
          tip: '有宽有空，两样分开算。',
          steps: ['给的是人数，先求排了几排。', '几排中间有「排数 − 1」段空。', '东西自己有长度，还要加上自己的长。'],
          pitfall: '问队伍多长，空的地方比排数少一段。',
          variants: ['dui']
        },
        {
          kind: 'move',
          name: '一层一层算',
          tip: '先看大的隔成几段，再看每段里有几个。',
          steps: ['大的先数段数：一排少 1，一圈一样。', '再算一段里种几棵。', '每段的棵数 × 段数。'],
          pitfall: '两栋楼中间种树，两头是楼，棵数比段数少 1。',
          variants: ['ceng']
        },
        {
          kind: 'move',
          name: '两样都列出来，找一样的',
          tip: '第一次碰上在几米，以后每隔几米又碰上一次。',
          steps: ['各写各的位置，一个一个往后加。', '圈出两边都有的数。', '问锯几段，画重的记号只算一个。'],
          pitfall: '开头那一处也是在一起的，别漏掉。',
          variants: ['peng']
        },
        {
          kind: 'pick',
          rows: [
            ['沿着方形、三角形的边种，角上都有', '角上的树只算一次', ['fang']],
            ['问队伍、一排车、纸条有多长', '先求几排，再求多长', ['dui']],
            ['每两棵树中间再放几盆花', '一层一层算', ['ceng']],
            ['两种间隔，问哪里在一起', '两样都列出来，找一样的', ['peng']]
          ]
        },
        { kind: 'chant', chant: '角上只算一次数，每边减一再相乘；先求段数再求长，两样间隔列出来，一样的数碰上了。' }
      ]
    },
    variants: [
      { id: 'fang', setting: 'vZsjFang', label: '沿着边种', idea: '每个角被两条边都数到，所以每边先减 1 再乘边数；倒过来先除再加 1。', gen: U.retry(genFang) },
      { id: 'dui', setting: 'vZsjDui', label: '队伍有多长', idea: '先求有几排，中间的空比排数少 1；东西自己有长度的，还要加上自己的长。', gen: U.retry(genDui) },
      { id: 'ceng', setting: 'vZsjCeng', label: '中间再种', idea: '先看大的分成几段，再看每一段里种几棵，每段的棵数乘段数就是一共几棵。', gen: U.retry(genCeng) },
      { id: 'peng', setting: 'vZsjPeng', label: '两种间隔碰一起', idea: '把两种位置各自列出来，圈出两边都有的数，就是碰在一起的地方。', gen: U.retry(genPeng) }
    ],
    generate: function (s) { return U.generateFrom(TOPIC.variants, s) },
    titleFor: function (s) { return '植树问题（进阶）练习 · ' + (U.DIFF_LABEL[s.difficulty] || '入门') }
  }

  root.SumSum.aoshu.topics.zhishujj = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
