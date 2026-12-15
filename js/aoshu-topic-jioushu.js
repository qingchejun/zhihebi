/**
 * 知识点「奇数和偶数」（一年级下 09，对照学而思秘籍 2 级第 10 讲「奇数与偶数初步」好方法 1、5、6；拆题笔记 docs/xes-2ji/09-奇数和偶数.md）。
 * 二年级老课「奇数与偶数」（jiou）以后整合时合并。method，三招：
 *   第一招 数奇数的个数：一串数加加减减，只数里面有几个奇数 —— 奇数个奇数，结果是奇数；偶数个奇数，结果是偶数（ji）。
 *   第二招 奇偶对不上就分不成：要分的总数是奇数还是偶数，几份都是奇数加起来是奇是偶，对不上就办不到（fen）。
 *   第三招 挨着的三个数：三个挨着的数，中间那个是和的 1 / 3（三个数各和中间那个比，一个少几、一个多几正好抵消）（lian）。
 * 答案程序算：ji 直接算和的奇偶；fen 枚举所有分法看能不能；lian 枚举起点。
 * key 带全部参数，tools/check-aoshu-gen.js 的 checkJioushu 另写一套重算。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt

  function retry(f, n) {
    return function (s) {
      for (var i = 0; i < (n || 200); i++) { var x = f(s); if (x) return x }
      return null
    }
  }
  function par(n) { return n % 2 ? '奇数' : '偶数' }

  /* ================= ① 数奇数的个数 ================= */
  function genJi(s) {
    var d = s.difficulty || 'L1'
    var form = d === 'L1' ? U.pick(['list', 'run']) : d === 'L2' ? U.pick(['run', 'mix', 'basket']) : U.pick(['mix', 'basket', 'run'])
    var nums, ops, stem, total, sol = [], key
    if (form === 'list' || form === 'mix') {
      var k = form === 'list' ? R(4, 6) : R(5, 8)
      nums = []; for (var i = 0; i < k; i++) nums.push(R(form === 'list' ? 1 : 11, form === 'list' ? 20 : 99))
      ops = nums.map(function (x, j) { return j && form === 'mix' && U.rand() < 0.4 ? '−' : '+' })
      var v = 0; nums.forEach(function (x, j) { v += ops[j] === '−' ? -x : x })
      if (v < 0) return null
      var expr = nums.map(function (x, j) { return (j ? ' ' + ops[j] + ' ' : '') + x }).join('')
      stem = expr + ' 的得数是奇数还是偶数？（不用算出得数）'
      total = v
      var odd = nums.filter(function (x) { return x % 2 })
      sol.push({ tag: '想一想', text: '不用算出得数，只数有几个奇数：' + (odd.length ? odd.join('、') + '，' : '') + '一共 ' + odd.length + ' 个。' })
      sol.push({ tag: '奇偶', text: odd.length + ' 是' + par(odd.length) + '，' + par(odd.length) + '个奇数加加减减，结果是' + par(odd.length) + '；偶数怎么加减都不改变奇偶。' })
      sol.push({ tag: '验一验', text: expr + ' = ' + v + '，是' + par(v) + '。' })
      key = 'ji:e:' + nums.map(function (x, j) { return ops[j] + x }).join('')
    } else if (form === 'run') {
      var a = R(1, d === 'L1' ? 10 : 30), n = R(7, d === 'L1' ? 10 : 18)
      nums = []; for (var j2 = 0; j2 < n; j2++) nums.push(a + j2)
      total = nums.reduce(function (s2, x) { return s2 + x }, 0)
      stem = nums[0] + ' + ' + nums[1] + ' + ' + nums[2] + ' + … + ' + nums[n - 1] + ' 的和是奇数还是偶数？'
      var oc = nums.filter(function (x) { return x % 2 }).length
      sol.push({ tag: '想一想', text: '从 ' + nums[0] + ' 到 ' + nums[n - 1] + ' 一共 ' + n + ' 个数，奇数偶数一个隔一个：奇数有 ' + nums.filter(function (x) { return x % 2 }).join('、') + '，一共 ' + oc + ' 个。' })
      sol.push({ tag: '奇偶', text: oc + ' 个奇数，' + oc + ' 是' + par(oc) + '，所以和是' + par(oc) + '。' })
      key = 'ji:r:' + nums[0] + ':' + n
    } else if (form === 'basket') {
      var nb = R(6, d === 'L2' ? 15 : 25)
      total = nb * (nb + 1) / 2
      stem = '地上摆着 ' + nb + ' 个筐，第 1 个筐里有 1 朵花，第 2 个筐里有 2 朵，第 3 个筐里有 3 朵……每个筐都比前一个多 1 朵。花的总数是奇数还是偶数？'
      var oc2 = Math.ceil(nb / 2)
      sol.push({ tag: '想一想', text: '总数是 1 + 2 + 3 + … + ' + nb + '，只数奇数：1、3、5……到 ' + (nb % 2 ? nb : nb - 1) + '，一共 ' + oc2 + ' 个。' })
      sol.push({ tag: '奇偶', text: oc2 + ' 是' + par(oc2) + '，' + par(oc2) + '个奇数相加是' + par(oc2) + '。' })
      key = 'ji:b:' + nb
    } else {
      /* 账算错了吗：几样东西单价都是偶数，总价一定是偶数；找回的钱奇偶对不上 */
      var price = U.pick([2, 4, 6, 8]), cnt = R(4, 12), paid = U.pick([50, 100])
      var real = price * cnt
      if (real >= paid) return null
      var given = paid - real + U.pick([-1, 1, -3, 3])
      stem = '丁丁买了 ' + cnt + ' 枝花，每枝都是 ' + price + ' 元。他付了 ' + paid + ' 元，店主找回 ' + given + ' 元。丁丁马上说账算错了。花的总价应该是奇数还是偶数？'
      total = real
      sol.push({ tag: '想一想', text: '每枝 ' + price + ' 元，是偶数；几个偶数加起来还是偶数，总价一定是偶数。' })
      sol.push({ tag: '对一对', text: paid + ' − ' + given + ' = ' + (paid - given) + '，是奇数，和「总价是偶数」对不上，所以账错了（实际 ' + real + ' 元，该找 ' + (paid - real) + ' 元）。' })
      key = 'ji:p:' + price + ':' + cnt + ':' + paid + ':' + given
    }
    sol.push({ tag: '答', text: par(total) })
    return {
      topic: 'jioushu', variant: 'ji', stem: stem,
      answer: par(total), unit: '', ansLabel: '答：是', ansSuffix: '', ansFields: ['是奇数还是偶数'],
      solution: sol, key: key
    }
  }

  /* ================= ② 奇偶对不上就分不成 ================= */
  function genFen(s) {
    var d = s.difficulty || 'L1'
    var N = R(d === 'L1' ? 7 : 11, d === 'L1' ? 15 : 31)
    var k = d === 'L1' ? 2 : U.pick([2, 3, 4, 5])
    var nOdd = R(0, k) /* 几个人分到奇数个，其余偶数个 */
    var it = U.pick([{ n: '苹果', u: '个' }, { n: '鸡腿', u: '个' }, { n: '铅笔', u: '支' }, { n: '桉树叶', u: '堆' }])
    var minEach = 1
    /* 能不能：nOdd 个奇数（各至少 1）+ 其余偶数（各至少 2，L1 允许 0 吗？统一至少 2） */
    var can = (nOdd % 2) === (N % 2) && N >= nOdd * 1 + (k - nOdd) * 2
    var ans = can ? '能' : '不能'
    var desc = nOdd === k ? '每人都分到奇数' + it.u : nOdd === 0 ? '每人都分到偶数' + it.u : nOdd + ' 人分到奇数' + it.u + '，另外 ' + (k - nOdd) + ' 人分到偶数' + it.u
    var stem = N + ' ' + it.u + it.n + '全部分给 ' + k + ' 个小朋友，' + desc + '（每人都要分到），能办到吗？'
    var sol = [
      { tag: '想一想', text: '奇数用 1 代替、偶数用 0 代替：' + nOdd + ' 个奇数加 ' + (k - nOdd) + ' 个偶数，' + nOdd + ' 是' + par(nOdd) + '，加起来一定是' + par(nOdd) + '。' },
      { tag: '对一对', text: N + ' 是' + par(N) + '，' + (par(N) === par(nOdd) ? '对得上' : '对不上，怎么分都不行') + '。' }
    ]
    if (can) {
      var parts = []; for (var i = 0; i < nOdd; i++) parts.push(1); for (var j = 0; j < k - nOdd; j++) parts.push(2)
      parts[0] += N - parts.reduce(function (a, b) { return a + b }, 0)
      sol.push({ tag: '分一分', text: '比如 ' + parts.join(' + ') + ' = ' + N + '。' })
    }
    sol.push({ tag: '答', text: ans })
    if (!can && par(N) === par(nOdd)) return null /* 只因为太少分不成的不出 */
    return {
      topic: 'jioushu', variant: 'fen', stem: stem,
      answer: ans, unit: '', ansLabel: '答：', ansSuffix: '', ansFields: ['能还是不能'],
      solution: sol, key: 'fen:' + N + ':' + k + ':' + nOdd
    }
  }

  /* ================= ③ 挨着的三个数 ================= */
  function genLian(s) {
    var d = s.difficulty || 'L1'
    var kind = d === 'L1' ? 'int' : U.pick(['int', 'odd', 'even'])
    var cnt = d === 'L3' && U.rand() < 0.5 ? 5 : 3
    var step = kind === 'int' ? 1 : 2
    var a = kind === 'int' ? R(1, d === 'L1' ? 10 : 30) : kind === 'odd' ? 2 * R(0, 15) + 1 : 2 * R(1, 15)
    var nums = []; for (var i = 0; i < cnt; i++) nums.push(a + i * step)
    var S = nums.reduce(function (x, y) { return x + y }, 0)
    var mid = nums[(cnt - 1) / 2]
    var what = kind === 'int' ? '挨着的' + (cnt === 3 ? '三' : '五') + '个号码' : '挨着的' + (cnt === 3 ? '三' : '五') + '个' + (kind === 'odd' ? '奇数' : '偶数') + '号'
    var stem = '牛牛抽到的是' + what + '，加起来是 ' + S + '。最小的号码是几？'
    var sol = [
      { tag: '想一想', text: cnt + ' 个挨着的' + (kind === 'int' ? '数' : (kind === 'odd' ? '奇数' : '偶数')) + '，每个比前一个多 ' + step + '。拿中间那个比：前面的少、后面的多，正好抵消，所以和是 ' + cnt + ' 个中间数。' },
      { tag: '算一算', text: cnt + ' 个几是 ' + S + '？' + Array(cnt + 1).join(mid + ' + ').replace(/ \+ $/, '') + ' = ' + S + '，中间是 ' + mid + '。' },
      { tag: '再算', text: '这 ' + cnt + ' 个是 ' + nums.join('、') + '，最小的是 ' + a + '。' },
      { tag: '答', text: '最小的号码是 ' + a }
    ]
    return {
      topic: 'jioushu', variant: 'lian', stem: stem,
      answer: a, unit: '', ansLabel: '答：最小是', ansSuffix: '', ansFields: ['最小的号码'],
      solution: sol, key: 'lian:' + kind + ':' + cnt + ':' + S
    }
  }

  var TOPIC = {
    id: 'jioushu',
    no: '09',
    stage: 'L1B',
    name: '奇数和偶数',
    lesson: {
      v2: true,
      type: 'method',
      think: { q: '一本子第一页写 1，第二页写 2，从第三页起每页写的数都是前两页的和。第十页上的数是奇数还是偶数？', a: '奇数。只看奇偶：奇、偶、奇、奇、偶、奇、奇、偶、奇、奇……三个一轮（奇奇偶），第 10 页是奇数。' },
      title: '奇数和偶数 · 方法讲解',
      goal: '个位是 1、3、5、7、9 的数是奇数，是 0、2、4、6、8 的是偶数。一串数加加减减，只数有几个奇数就知道结果的奇偶；分东西对不上奇偶就分不成；挨着的几个数，中间那个最好求。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '1 + 2 + 3 + 4 + 5 的和是奇数还是偶数？算出来是 15，是奇数。',
            '不算行不行？奇数用 1 代替、偶数用 0 代替：1 + 0 + 1 + 0 + 1 = 3，还是奇数。'
          ]
        },
        {
          kind: 'know',
          heading: '先认识',
          cards: [
            { title: '奇数和偶数', text: '个位是 1、3、5、7、9 的是奇数；个位是 0、2、4、6、8 的是偶数。' },
            { title: '加减的奇偶', text: '偶 ± 偶 = 偶，奇 ± 奇 = 偶，奇 ± 偶 = 奇。' }
          ]
        },
        {
          kind: 'move',
          name: '数奇数的个数',
          tip: '一长串加加减减，不用算出得数：偶数不改变奇偶，只数有几个奇数。',
          steps: [
            '把里面的奇数挑出来，数一数有几个。',
            '奇数个奇数，结果是奇数；偶数个奇数，结果是偶数。',
            '减法也一样：减一个奇数和加一个奇数，对奇偶的影响一样。'
          ],
          pitfall: '11 + 12 + … + 19：奇数有 11、13、15、17、19 五个，和是奇数。别数成九个数。',
          variants: ['ji']
        },
        {
          kind: 'move',
          name: '奇偶对不上就分不成',
          tip: '问「能不能分」：先看要分的总数是奇是偶，再看几份奇数加起来是奇是偶。',
          steps: [
            '几个人分到奇数个，就有几个奇数相加，算出这个和的奇偶。',
            '和总数的奇偶比一比：对不上，怎么分都办不到。',
            '对得上，就试着分一种出来。'
          ],
          pitfall: '11 堆分给两人都分奇数堆：两个奇数加起来是偶数，11 是奇数，办不到。',
          variants: ['fen']
        },
        {
          kind: 'move',
          name: '挨着的三个数',
          tip: '三个挨着的数（或挨着的三个奇数号、偶数号）：和就是三个中间数。',
          steps: [
            '前一个比中间少几、后一个比中间多几，一少一多抵消。',
            '和是 3 个中间数：几个几相加试一试，找到中间数。',
            '往前、往后各数一个，就是三个数；五个数也一样。'
          ],
          pitfall: '挨着的三个奇数号，每个比前一个多 2 不是多 1：和是 15，中间是 5，三个是 3、5、7。',
          variants: ['lian']
        },
        {
          kind: 'pick',
          rows: [
            ['问加起来是奇数还是偶数', '数奇数的个数', ['ji']],
            ['问能不能分成奇数份、偶数份', '奇偶对不上就分不成', ['fen']],
            ['几个挨着的数，知道和', '挨着的三个数', ['lian']]
          ]
        },
        { kind: 'chant', chant: '不算得数数奇数，奇数个奇是奇数；分不分得成，奇偶对一对；挨着三个数，和是三个中间数。' }
      ]
    },
    variants: [
      { id: 'ji', setting: 'vJoJi', label: '和是奇数还是偶数', idea: '偶数不改变奇偶，只数有几个奇数：奇数个奇数结果是奇数，偶数个奇数结果是偶数。', gen: retry(genJi) },
      { id: 'fen', setting: 'vJoFen', label: '能不能分', idea: '几份奇数加起来是奇是偶，和要分的总数比一比，奇偶对不上就办不到。', gen: retry(genFen) },
      { id: 'lian', setting: 'vJoLian', label: '挨着的几个数', idea: '挨着的几个数，前后一少一多抵消，和就是几个中间数；先找中间数，再往两边数。', gen: retry(genLian) }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '奇数和偶数练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    }
  }

  root.SumSum.aoshu.topics.jioushu = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
