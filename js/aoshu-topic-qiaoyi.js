/**
 * 知识点「巧移物体」（一年级下 04，对照学而思秘籍 2 级第 5 讲「巧移物体」好方法 4～6；拆题笔记 docs/xes-2ji/04-巧移物体.md）。
 * 一上「移多补少（基础篇）」「移多补少（提高篇）」已经讲了：移几个才一样多（差的一半）、移 n 个后一样多求原差、
 * 移过头反超、还想多几个、知总数倒推（第 5 讲好方法 1～3 已覆盖）。这课只讲它们没讲的：
 * method，三招：
 *   第一招 画图求原来：知道一边原来有几个、移了几个，求另一边原来有几个 —— 先画出一样多时有几个，
 *         移出去的一边「一样多 = 原来 − 移动数」，收到的一边「原来 = 一样多 − 移动数」（tu）。
 *   第二招 先找一样多的部分：三四个人变一样多，每人都有的那一份不用动，只把多出来的合起来平均分（san）。
 *   第三招 新来的先补齐：新来几个分给两三组，先补给少的补到一样多，剩下的再平均分（xin）。
 * 答案程序算：tu 按题意正着模拟一遍；san 总数平均；xin 枚举分法，只有一种能一样多。
 * key 带全部参数，tools/check-aoshu-gen.js 的 checkQiaoyi 另写一套重算。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt
  var NAMES4 = ['小明', '小红', '乐乐', '朵朵', '天天', '果果', '小华', '小丽']
  var ROWITEM = [{ n: '苹果', u: '个' }, { n: '小花', u: '朵' }, { n: '皮球', u: '个' }, { n: '五角星', u: '个' }, { n: '小旗', u: '面' }]

  function retry(f, n) {
    return function (s) {
      for (var i = 0; i < (n || 120); i++) { var x = f(s); if (x) return x }
      return null
    }
  }
  function sum(a) { return a.reduce(function (s, x) { return s + x }, 0) }
  function pickNames(k) { return U.shuffled(NAMES4).slice(0, k) }

  /* 题干里一排圆点（入门档照讲义画出来）：给出的一行画 ●，不知道的一行画横线 */
  function rowsSVG(rows) {
    var W = 22, H = 30, LW = 58
    var maxN = Math.max.apply(null, rows.map(function (r) { return r.n || 0 }).concat(8))
    var w = LW + maxN * W + 12, h = rows.length * H + 6
    var o = ['<svg class="fig-qy" viewBox="0 0 ' + w + ' ' + h + '" width="' + Math.round(w * 1.4) + '" height="' + Math.round(h * 1.4) + '">']
    rows.forEach(function (r, i) {
      var y = 4 + i * H + H / 2
      o.push('<text x="0" y="' + (y + 6) + '" font-size="16">' + r.label + '</text>')
      if (r.n) for (var k = 0; k < r.n; k++) o.push('<circle cx="' + (LW + k * W + 9) + '" cy="' + y + '" r="8" fill="#000"/>')
      else o.push('<line x1="' + LW + '" y1="' + (y + 8) + '" x2="' + (LW + 8 * W) + '" y2="' + (y + 8) + '" stroke="#000" stroke-width="1"/>')
    })
    o.push('</svg>')
    return o.join('')
  }

  /* ================= ① 画图求原来 ================= */
  /* known 原来有 K 个；known 给出 m（out）或收到 m（in）后一样多；挑战档还可能「还多 k 个」 */
  function genTu(s) {
    var d = s.difficulty || 'L1'
    var hi = d === 'L1' ? 14 : d === 'L2' ? 30 : 60
    var dir = U.pick(['out', 'in'])
    var m = R(2, d === 'L1' ? 4 : d === 'L2' ? 6 : 9)
    var extra = d === 'L3' && U.rand() < 0.5 ? R(1, 5) : 0
    var K = R(4, hi)
    /* 移完以后：known 一边 = K ∓ m，另一边 = other ± m；known 一边还比另一边多 extra（只在 out 时） */
    var other
    if (dir === 'out') other = K - m - m - extra
    else { if (extra) return null; other = K + m + m }
    if (other < 3 || other > hi) return null
    var form = d === 'L1' ? 'row' : 'story'
    var it = form === 'row' ? U.pick(ROWITEM) : U.pick(U.ITEMS)
    var sol = []
    var stem, stemHTML = null, ansLabel, key
    var same = dir === 'out' ? K - m : K + m
    if (form === 'row') {
      var kRow = U.pick(['第一行', '第二行'])
      var oRow = kRow === '第一行' ? '第二行' : '第一行'
      var verb = dir === 'out' ? '从' + kRow + '移 ' + m + ' ' + it.u + '到' + oRow : '从' + oRow + '移 ' + m + ' ' + it.u + '到' + kRow
      stem = verb + '，两行的' + it.n + '就同样多。' + oRow + '原来有几' + it.u + '？'
      var rows = kRow === '第一行' ? [{ label: '第一行', n: K }, { label: '第二行' }] : [{ label: '第一行' }, { label: '第二行', n: K }]
      stemHTML = stem + '<div>' + rowsSVG(rows) + '</div>'
      ansLabel = oRow + '原来有'
      sol.push({ tag: '想一想', text: kRow + '原来 ' + K + ' ' + it.u + '，' + (dir === 'out' ? '移走 ' + m + ' ' + it.u + '后剩 ' + K + ' − ' + m + ' = ' + same : '又收到 ' + m + ' ' + it.u + '，变成 ' + K + ' + ' + m + ' = ' + same) + ' ' + it.u + '，这时两行一样多，都是 ' + same + ' ' + it.u + '。' })
      sol.push({ tag: '画一画', text: oRow + '先画 ' + same + ' ' + it.u + '，再' + (dir === 'out' ? '去掉收到的 ' + m + ' ' + it.u : '添上移走的 ' + m + ' ' + it.u) + '，就是原来的样子。' })
      sol.push({ tag: '算一算', text: dir === 'out' ? same + ' − ' + m + ' = ' + other : same + ' + ' + m + ' = ' + other })
      key = 'tu:row:' + kRow + ':' + K + ':' + dir + ':' + m
    } else {
      var who = U.pickTwoNames()
      var A = who[0], B = who[1]
      var give = dir === 'out' ? A + '给' + B + ' ' + m + ' ' + it.u + it.n + '后' : B + '给' + A + ' ' + m + ' ' + it.u + it.n + '后'
      stem = A + '有 ' + K + ' ' + it.u + it.n + '，' + give + (extra ? '，' + A + '还比' + B + '多 ' + extra + ' ' + it.u : '，两人的' + it.n + '就同样多') + '。' + B + '原来有几' + it.u + '？'
      ansLabel = B + '原来有'
      sol.push({ tag: '想一想', text: A + (dir === 'out' ? '给出 ' + m + ' ' + it.u + '后剩 ' + K + ' − ' + m + ' = ' + same : '收到 ' + m + ' ' + it.u + '后有 ' + K + ' + ' + m + ' = ' + same) + ' ' + it.u + '。' })
      if (extra) sol.push({ tag: '想一想', text: '这时' + A + '还比' + B + '多 ' + extra + ' ' + it.u + '，所以' + B + '这时有 ' + same + ' − ' + extra + ' = ' + (same - extra) + ' ' + it.u + '。' })
      else sol.push({ tag: '想一想', text: '这时两人一样多，' + B + '也有 ' + same + ' ' + it.u + '。' })
      var now = same - extra
      sol.push({ tag: '倒回去', text: B + (dir === 'out' ? '收到的 ' + m + ' ' + it.u + '要去掉：' + now + ' − ' + m + ' = ' + other : '给出去的 ' + m + ' ' + it.u + '要加回来：' + now + ' + ' + m + ' = ' + other) })
      key = 'tu:story:' + K + ':' + dir + ':' + m + ':' + extra
    }
    if (!extra) sol.push({ tag: '小心陷阱', text: dir === 'out' ? '不是 ' + K + ' − ' + m + ' = ' + same + '，那是一样多时的个数；收到的那一边原来还要再少 ' + m + ' ' + it.u + '。' : '不是 ' + K + ' + ' + m + ' = ' + same + '，那是一样多时的个数；给出去的那一边原来还要再多 ' + m + ' ' + it.u + '。' })
    sol.push({ tag: '验一验', text: (dir === 'out' ? (K - m) + ' 和 ' + (other + m) : (K + m) + ' 和 ' + (other - m)) + (extra ? '，相差 ' + extra : '，一样多') + '，对了。' })
    sol.push({ tag: '答', text: ansLabel + ' ' + other + ' ' + it.u })
    var q = {
      topic: 'qiaoyi', variant: 'tu',
      stem: stem, answer: other, unit: it.u, ansLabel: '答：' + ansLabel, ansSuffix: it.u + '。',
      solution: sol, key: key,
      diagram: Math.max(K, other) + m <= 22 ? {
        rows: dir === 'out'
          ? [{ label: '给出的', groups: [{ type: 'solid', n: K - m }, { type: 'hollow', n: m }] }, { label: '收到的', groups: [{ type: 'solid', n: other }] }]
          : [{ label: '收到的', groups: [{ type: 'solid', n: K }] }, { label: '给出的', groups: [{ type: 'solid', n: other - m }, { type: 'hollow', n: m }] }],
        note: '○ 是移动的 ' + m + ' 个：给出的一边原来带着它们，收到的一边原来没有'
      } : undefined
    }
    if (stemHTML) q.stemHTML = stemHTML
    return q
  }

  /* ================= ② 先找一样多的部分 ================= */
  function genSan(s) {
    var d = s.difficulty || 'L1'
    var k = d === 'L1' ? 3 : U.pick([3, 4, 4])
    var hi = d === 'L1' ? 12 : d === 'L2' ? 20 : 40
    var avg = R(3, hi - 3)
    var nums = []
    for (var i = 0; i < k; i++) nums.push(R(1, hi))
    var diff = avg * k - sum(nums.slice(0, k - 1))
    nums[k - 1] = diff
    if (diff < 1 || diff > hi) return null
    if (new Set(nums).size < k) return null
    if (nums.indexOf(avg) >= 0 && d !== 'L3') return null
    var names = pickNames(k)
    var it = U.pick(U.ITEMS)
    var lo = Math.min.apply(null, nums)
    var over = nums.map(function (x) { return x - lo })
    var overSum = sum(over)
    var ask = d === 'L1' ? 'each' : d === 'L2' ? U.pick(['give', 'get']) : U.pick(['give', 'get', 'move'])
    var target
    if (ask === 'give') { target = nums.map(function (x, j) { return j }).filter(function (j) { return nums[j] > avg }); if (!target.length) return null; target = U.pick(target) }
    if (ask === 'get') { target = nums.map(function (x, j) { return j }).filter(function (j) { return nums[j] < avg }); if (!target.length) return null; target = U.pick(target) }
    var moveTotal = sum(nums.map(function (x) { return Math.max(0, x - avg) }))
    var ans = ask === 'each' ? avg : ask === 'give' ? nums[target] - avg : ask === 'get' ? avg - nums[target] : moveTotal
    if (ask === 'move' && moveTotal < 3) return null
    var have = names.map(function (n, j) { return n + '有 ' + nums[j] + ' ' + it.u }).join('，')
    var Q = ask === 'each' ? '最后每人有几' + it.u + '？' : ask === 'give' ? names[target] + '要拿出几' + it.u + '？' : ask === 'get' ? names[target] + '要得到几' + it.u + '？' : '一共至少要移动几' + it.u + '？'
    var stem = have + '。总数不变，要让' + (k === 3 ? '三' : '四') + '人的' + it.n + '同样多，' + Q
    var sol = [
      { tag: '想一想', text: '先找一样多的部分：每人都至少有 ' + lo + ' ' + it.u + '，这一份不用动。' },
      { tag: '多出来的', text: names.map(function (n, j) { return n + '多 ' + over[j] }).join('，') + '，合起来 ' + over.join(' + ') + ' = ' + overSum + ' ' + it.u + '。' },
      { tag: '平均分', text: overSum + ' 平均分给 ' + k + ' 人，每人 ' + (overSum / k) + ' ' + it.u + '，所以最后每人 ' + lo + ' + ' + (overSum / k) + ' = ' + avg + ' ' + it.u + '。' }
    ]
    if (ask === 'give') sol.push({ tag: '再算', text: names[target] + '有 ' + nums[target] + '，要剩 ' + avg + '：' + nums[target] + ' − ' + avg + ' = ' + ans })
    if (ask === 'get') sol.push({ tag: '再算', text: names[target] + '有 ' + nums[target] + '，要变成 ' + avg + '：' + avg + ' − ' + nums[target] + ' = ' + ans })
    if (ask === 'move') sol.push({ tag: '再算', text: '比 ' + avg + ' 多的人把多出的拿出来，就是要移动的：' + nums.filter(function (x) { return x > avg }).map(function (x) { return (x - avg) }).join(' + ') + ' = ' + ans + '（拿出来的正好补给少的人）' })
    sol.push({ tag: '验一验', text: '总数 ' + nums.join(' + ') + ' = ' + sum(nums) + '，' + k + ' 个 ' + avg + ' 也是 ' + sum(nums) + '，对了。' })
    sol.push({ tag: '答', text: ask === 'each' ? '每人 ' + ans + ' ' + it.u : ask === 'give' ? names[target] + '拿出 ' + ans + ' ' + it.u : ask === 'get' ? names[target] + '得到 ' + ans + ' ' + it.u : '至少移动 ' + ans + ' ' + it.u })
    return {
      topic: 'qiaoyi', variant: 'san',
      stem: stem, answer: ans, unit: it.u, ansLabel: '答：', ansSuffix: it.u + '。',
      diagram: Math.max.apply(null, nums) <= 20 ? {
        rows: names.map(function (n, j) { return { label: n, groups: [{ type: 'solid', n: lo }, { type: 'hollow', n: over[j] }] } }),
        note: '● 每人都有的一份（不用动），○ 多出来的，合起来平均分'
      } : undefined,
      solution: sol, key: 'san:' + nums.join(',') + ':' + ask + (target != null ? ':' + target : '')
    }
  }

  /* ================= ③ 新来的先补齐 ================= */
  function genXin(s) {
    var d = s.difficulty || 'L1'
    var k = d === 'L3' && U.rand() < 0.5 ? 3 : 2
    var hi = d === 'L1' ? 20 : 45
    var nums = []
    for (var i = 0; i < k; i++) nums.push(R(d === 'L1' ? 5 : 15, hi))
    if (new Set(nums).size < k) return null
    var top = Math.max.apply(null, nums)
    var fill = nums.map(function (x) { return top - x })
    var fillSum = sum(fill)
    var rest = k * R(1, d === 'L1' ? 3 : 5)
    var n = fillSum + rest
    if (n > (d === 'L1' ? 12 : 25)) return null
    var each = top + rest / k
    var names = k === 2 ? U.pick([['一班', '二班'], ['红队', '蓝队'], ['第一组', '第二组']]) : ['第一组', '第二组', '第三组']
    var cand = nums.map(function (x, j) { return j }).filter(function (j) { return nums[j] < top })
    var target = U.pick(cand)
    var ans = each - nums[target]
    var it = d === 'L1' ? U.pick([{ n: '本书', u: '本' }, { n: '面小旗', u: '面' }]) : { n: '名同学', u: '名' }
    var noun = it.u === '名' ? '同学' : it.n.slice(1)
    var have = names.map(function (nm, j) { return nm + '有 ' + nums[j] + ' ' + it.u + noun }).join('，')
    var stem = have + '。又来了 ' + n + (it.u === '名' ? ' 名同学' : ' ' + it.u + it.n.slice(1)) + '，要让' + (k === 2 ? '两边' : '三组') + '一样多，' + names[target] + '要分到几' + it.u + '？'
    var sol = [
      { tag: '想一想', text: '先补齐：' + names.filter(function (nm, j) { return fill[j] > 0 }).map(function (nm) { var j = names.indexOf(nm); return nm + '比' + names[nums.indexOf(top)] + '少 ' + fill[j] + '，先补 ' + fill[j] }).join('；') + '，一共用掉 ' + fillSum + ' ' + it.u + '，这时都是 ' + top + '。' },
      { tag: '平均分', text: '还剩 ' + n + ' − ' + fillSum + ' = ' + rest + ' ' + it.u + '，平均分给 ' + k + (it.u === '名' ? ' 边' : ' 组') + '，每' + (it.u === '名' ? '边' : '组') + ' ' + (rest / k) + '。' },
      { tag: '算一算', text: names[target] + '一共分到 ' + fill[target] + ' + ' + (rest / k) + ' = ' + ans + ' ' + it.u + '。' },
      { tag: '验一验', text: '分完每' + (it.u === '名' ? '边' : '组') + '都是 ' + each + '：' + nums.map(function (x, j) { return x + ' + ' + (each - x) }).join('，') + '，分出去 ' + nums.map(function (x) { return each - x }).join(' + ') + ' = ' + n + '，对了。' },
      { tag: '答', text: names[target] + '分到 ' + ans + ' ' + it.u }
    ]
    return {
      topic: 'qiaoyi', variant: 'xin',
      stem: stem, answer: ans, unit: it.u, ansLabel: '答：' + names[target] + '分到', ansSuffix: it.u + '。',
      solution: sol, key: 'xin:' + nums.join(',') + '+' + n + ':' + target
    }
  }

  var FIG = 'height:20mm;width:auto'
  var TOPIC = {
    id: 'qiaoyi',
    no: '04',
    stage: 'L1B',
    name: '巧移物体',
    lesson: {
      v2: true,
      type: 'method',
      think: { q: '小明、小红、乐乐分别有 5、9、16 张卡片。要让三人一样多，乐乐先给小明几张，再给小红几张？', a: '乐乐给小明 5 张，给小红 1 张。三人一共 30 张，每人 10 张：小明少 5，小红少 1，乐乐多 6，正好 6 = 5 + 1。' },
      title: '巧移物体 · 方法讲解',
      goal: '「移多补少」那两课学过移几个才一样多。今天会倒过来求原来有几个；三四个人变一样多，先找一样多的部分；新来的几个，先补齐再平均分。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '第一行有 10 个，从第一行移 3 个到第二行，两行就同样多。第二行原来有几个？',
            '移完第一行剩 10 − 3 = 7 个，这时第二行也是 7 个。可第二行的 7 个里有 3 个是刚收到的，原来只有 7 − 3 = 4 个。'
          ],
          figHTML: rowsSVG([{ label: '第一行', n: 10 }, { label: '第二行' }]).replace('class="fig-qy"', 'class="fig-qy" style="' + FIG + '"')
        },
        {
          kind: 'move',
          name: '画图求原来',
          tip: '知道一边原来有几个、移了几个，求另一边原来有几个：先画出一样多的时候，再倒回去。',
          steps: [
            '先算知道的那一边：移出去就减，收进来就加，得到一样多时的个数。',
            '另一边这时也是这么多。',
            '倒回原来：它收到了几个就去掉几个，给出去几个就加回几个。'
          ],
          pitfall: '一样多时的个数不是答案：移出 3 个后都是 7，收到的那一行原来是 7 − 3 = 4，不是 7。',
          variants: ['tu']
        },
        {
          kind: 'move',
          name: '先找一样多的部分',
          tip: '三四个人变一样多，光说「多的给少的」不知道给几个：先找每人都有的那一份，只分多出来的。',
          steps: [
            '找最少的那个人有几个，每人都有这么多，这一份不动。',
            '把每人多出来的合起来，平均分给几个人。',
            '每人最后有「一样多的一份 + 分到的」；比它多的拿出多的，比它少的补上少的。'
          ],
          pitfall: '田田 9、丁丁 4、牛牛 5：每人都有 4，多出来 5 + 0 + 1 = 6，三人平分每人 2，最后每人 6。不是把 9 和 4 平分。',
          variants: ['san']
        },
        {
          kind: 'move',
          name: '新来的先补齐',
          tip: '又来了几个要分：先补给少的，补到和多的一样，剩下的再平均分。',
          steps: [
            '少的比多的少几，就先分给少的几个，两边一样多。',
            '新来的减去补掉的，剩下的平均分。',
            '少的一边一共分到：补的 + 平分的。'
          ],
          pitfall: '36 人和 32 人来了 8 人：先补 4 人给 32 人的班，剩 4 人平分各 2，32 人的班一共分到 6 人，不是 4 人。',
          variants: ['xin']
        },
        {
          kind: 'pick',
          rows: [
            ['知道一边原来几个、移了几个，问另一边原来', '画图求原来', ['tu']],
            ['三四个人，要变得一样多', '先找一样多的部分', ['san']],
            ['又来了几个，要分得一样多', '新来的先补齐', ['xin']]
          ]
        },
        { kind: 'chant', chant: '求原来，先画一样多，收到的去掉、给出的加回；人多先找一样多，多的合起来再平分；新来的先补齐，剩下的再平分。' }
      ]
    },
    variants: [
      { id: 'tu', setting: 'vQyTu', label: '移完一样多，求原来', idea: '先算知道的一边移完有几个，那就是一样多时的个数；另一边收到的去掉、给出的加回，就是原来。', gen: retry(genTu) },
      { id: 'san', setting: 'vQySan', label: '三四个人变一样多', idea: '先找每人都有的那一份不动，把多出来的合起来平均分，就知道每人最后有几个、谁拿出谁得到。', gen: retry(genSan) },
      { id: 'xin', setting: 'vQyXin', label: '新来的怎么分', idea: '新来的先补给少的，补到和多的一样；剩下的再平均分，少的一边分到「补的 + 平分的」。', gen: retry(genXin) }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '巧移物体练习'
    }
  }

  TOPIC._test = { rowsSVG: rowsSVG }
  root.SumSum.aoshu.topics.qiaoyi = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
