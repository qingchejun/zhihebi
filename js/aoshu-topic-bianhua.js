/**
 * 知识点「比多少的变化」（一年级下 08，对照学而思秘籍 2 级第 12 讲「加减法应用综合」好方法 3～6；拆题笔记 docs/xes-2ji/08-比多少的变化.md）。
 * 一上「加减法应用」讲了比多比少（谁比谁多几），「和不变与差不变」讲了一起加一样多差不变。这课把「比多少」和「变化」放在一起：
 * method，三招：
 *   第一招 先求现在，再倒回原来：走了几个以后还比另一种多几，先算现在有几个，再把走的加回来（zou）。
 *   第二招 各来几个看差：原来 A 比 B 多几，A 来了几个、B 来了几个 —— 来得多的那边把差拉近或拉开，算现在谁多多几（lai）。
 *   第三招 同样多，差不变：两边倒进（倒出）同样多，相差的不变；知道现在两边各有几个、原来的总数，还能倒推原来（tong）。
 * 答案程序算：按题意设原数正着走一遍。key 带全部参数，tools/check-aoshu-gen.js 的 checkBianhua 另写一套重算。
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
  var PAIRS = [
    { a: '男同学', b: '女同学', u: '名', place: '操场上', go: '离开', come: '跑来' },
    { a: '苹果', b: '橘子', u: '个', place: '桌子上', go: '被吃掉', come: '放上' },
    { a: '篮球', b: '足球', u: '个', place: '体育室里', go: '借走', come: '买来' },
    { a: '红花', b: '黄花', u: '朵', place: '花园里', go: '被摘走', come: '种上' }
  ]

  /* ================= ① 先求现在，再倒回原来 ================= */
  function genZou(s) {
    var d = s.difficulty || 'L1'
    var p = U.pick(PAIRS)
    var swap = U.rand() < 0.5
    var A = swap ? p.b : p.a, B = swap ? p.a : p.b
    var hi = d === 'L1' ? 30 : d === 'L2' ? 60 : 100
    var a = R(10, hi - 10)
    var act = d === 'L1' ? 'go' : U.pick(['go', 'go', 'come'])
    var rel = d === 'L3' ? U.pick(['more', 'less']) : U.pick(['more', 'more', 'less'])
    var k = R(2, d === 'L1' ? 9 : 15), dd = R(2, d === 'L1' ? 9 : 15)
    var now = rel === 'more' ? a + dd : a - dd
    var orig = act === 'go' ? now + k : now - k
    if (now < 2 || orig < 2 || orig > hi) return null
    var stem = p.place + '有 ' + a + ' ' + p.u + A + '和一些' + B + '。' + (act === 'go' ? p.go + ' ' + k + ' ' + p.u + B + '后' : '又' + p.come + ' ' + k + ' ' + p.u + B + '后') + '，' + B + '比' + A + (rel === 'more' ? '还多 ' : '少 ') + dd + ' ' + p.u + '。' + B + '原来有几' + p.u + '？'
    var sol = [
      { tag: '想一想', text: '先求现在：现在' + B + '比' + A + (rel === 'more' ? '多 ' : '少 ') + dd + '，' + A + '没变还是 ' + a + '，所以现在' + B + '有 ' + a + (rel === 'more' ? ' + ' : ' − ') + dd + ' = ' + now + ' ' + p.u + '。' },
      { tag: '倒回去', text: act === 'go' ? p.go + '的 ' + k + ' ' + p.u + '要加回来：' + now + ' + ' + k + ' = ' + orig + '。' : '后' + p.come + '的 ' + k + ' ' + p.u + '要减掉：' + now + ' − ' + k + ' = ' + orig + '。' },
      { tag: '小心陷阱', text: '「比' + A + (rel === 'more' ? '多' : '少') + ' ' + dd + '」说的是' + (act === 'go' ? p.go : p.come) + '以后，不是原来。' },
      { tag: '验一验', text: '原来 ' + orig + '，' + (act === 'go' ? '去掉 ' + k : '加上 ' + k) + ' 是 ' + now + '，和 ' + a + ' 比' + (rel === 'more' ? '多' : '少') + ' ' + dd + '，对了。' },
      { tag: '答', text: B + '原来有 ' + orig + ' ' + p.u }
    ]
    return {
      topic: 'bianhua', variant: 'zou', stem: stem,
      answer: orig, unit: p.u, ansLabel: '答：' + B + '原来有', ansSuffix: p.u + '。',
      solution: sol, key: 'zou:' + a + ':' + act + k + ':' + rel + dd
    }
  }

  /* ================= ② 各来几个看差 ================= */
  var MON = [['大眼怪', '树妖', '只'], ['男生', '女生', '人'], ['小鸡', '小鸭', '只'], ['白兔', '灰兔', '只']]
  function genLai(s) {
    var d = s.difficulty || 'L1'
    var m = U.pick(MON)
    var X = m[0], Y = m[1], u = m[2]
    var dd = R(2, d === 'L1' ? 9 : 15)
    var cx = R(1, d === 'L1' ? 9 : 15), cy = U.rand() < 0.7 ? cx + R(1, d === 'L1' ? 9 : 15) : R(1, d === 'L1' ? 9 : 15)
    var mu = u === '人' ? '名' : u
    var mode = d === 'L3' ? U.pick(['come', 'mix']) : 'come'
    var gx = cx, gy = cy, txt
    if (mode === 'mix') { gy = -cy; txt = '又来了 ' + cx + ' ' + mu + X + '，走了 ' + cy + ' ' + mu + Y }
    else txt = '又来了 ' + cy + ' ' + mu + Y + '和 ' + cx + ' ' + mu + X
    var diff = dd + gx - gy /* 现在 X − Y */
    if (diff === 0) return null
    if (d === 'L1' && diff < 0 && Math.abs(diff) > 9) return null
    var ans = (diff > 0 ? X : Y) + '多 ' + Math.abs(diff)
    var stem = X + '比' + Y + '多 ' + dd + ' ' + u + '。过了一会儿，' + txt + '。现在谁多？多几' + u + '？'
    var sol = [{ tag: '想一想', text: '不知道原来各有几' + u + '，只看相差：原来' + X + '比' + Y + '多 ' + dd + '。' }]
    if (mode === 'come') {
      if (cy > cx) sol.push({ tag: '比一比', text: '新来的' + Y + '比' + X + '多 ' + cy + ' − ' + cx + ' = ' + (cy - cx) + ' ' + u + '，把差拉近了 ' + (cy - cx) + '。' })
      else if (cx > cy) sol.push({ tag: '比一比', text: '新来的' + X + '比' + Y + '多 ' + cx + ' − ' + cy + ' = ' + (cx - cy) + ' ' + u + '，差又拉开了 ' + (cx - cy) + '。' })
      else sol.push({ tag: '比一比', text: '两边来的一样多，差不变。' })
    } else sol.push({ tag: '比一比', text: X + '多来了 ' + cx + '，差拉开 ' + cx + '；' + Y + '走了 ' + cy + '，差又拉开 ' + cy + '：一共拉开 ' + (cx + cy) + '。' })
    sol.push({ tag: '算一算', text: diff > 0 ? '现在' + X + '比' + Y + '多 ' + diff + ' ' + u + '。' : '原来的差 ' + dd + ' 不够拉近的 ' + (gy - gx) + '：现在反过来，' + Y + '比' + X + '多 ' + (gy - gx) + ' − ' + dd + ' = ' + (-diff) + ' ' + u + '。' })
    sol.push({ tag: '验一验', text: '假设' + Y + '原来只有 1 ' + u + '，' + X + '就是 ' + (1 + dd) + '；变完' + X + ' ' + (1 + dd + gx) + '，' + Y + ' ' + (1 + gy < 0 ? '?' : 1 + gy) + '，' + (diff > 0 ? X : Y) + '多 ' + Math.abs(diff) + '。' })
    if (1 + gy < 0) return null
    sol.push({ tag: '答', text: ans + ' ' + u })
    return {
      topic: 'bianhua', variant: 'lai', stem: stem,
      answer: ans, unit: u, ansLabel: '答：', ansSuffix: u + '。', ansFields: ['谁多', '多几'],
      solution: sol, key: 'lai:' + dd + ':' + gx + ':' + gy
    }
  }

  /* ================= ③ 同样多，差不变 ================= */
  function genTong(s) {
    var d = s.difficulty || 'L1'
    var big = R(8, d === 'L1' ? 30 : 60), small = R(3, big - 3)
    var add = U.pick(['in', 'out'])
    var form = d === 'L3' ? 'orig' : d === 'L2' ? U.pick(['diff', 'orig']) : 'diff'
    var sol = [], stem, ans, key
    if (form === 'diff') {
      stem = '大瓶里有 ' + big + ' 千克水，小瓶里有 ' + small + ' 千克水。往两个瓶里' + (add === 'in' ? '倒入' : '倒出') + '同样多的水后' + (add === 'in' ? '，都没有溢出' : '，都还有水') + '。现在大瓶比小瓶多几千克？'
      sol.push({ tag: '想一想', text: '不知道' + (add === 'in' ? '倒入' : '倒出') + '了多少，可两边' + (add === 'in' ? '加' : '减') + '的一样多，相差的不变。' })
      sol.push({ tag: '算一算', text: '原来相差 ' + big + ' − ' + small + ' = ' + (big - small) + ' 千克，现在还是相差 ' + (big - small) + ' 千克。' })
      sol.push({ tag: '验一验', text: '假设' + (add === 'in' ? '倒入' : '倒出') + ' 1 千克：' + (add === 'in' ? (big + 1) + ' − ' + (small + 1) : (big - 1) + ' − ' + (small - 1)) + ' = ' + (big - small) + '。' })
      ans = big - small
      key = 'tong:diff:' + big + ':' + small + ':' + add
    } else {
      var t = R(1, small - 1)
      var nb = add === 'out' ? big - t : big + t, ns = add === 'out' ? small - t : small + t
      var total = big + small
      stem = '大小两个桶一共装了 ' + total + ' 千克水。两个桶都' + (add === 'out' ? '倒出' : '倒进') + '同样多的水后，大桶有 ' + nb + ' 千克，小桶有 ' + ns + ' 千克。原来大桶有几千克？'
      sol.push({ tag: '想一想', text: '两边' + (add === 'out' ? '倒出' : '倒进') + '一样多，差不变：现在相差 ' + nb + ' − ' + ns + ' = ' + (nb - ns) + ' 千克，原来也相差 ' + (big - small) + ' 千克。' })
      sol.push({ tag: '算一算', text: '原来一共 ' + total + '，大的比小的多 ' + (big - small) + '：先去掉多的 ' + (big - small) + '，' + total + ' − ' + (big - small) + ' = ' + (2 * small) + '，平分是小桶 ' + small + '，大桶 ' + small + ' + ' + (big - small) + ' = ' + big + '。' })
      sol.push({ tag: '验一验', text: big + ' + ' + small + ' = ' + total + '；都' + (add === 'out' ? '倒出' : '倒进') + ' ' + t + ' 千克后是 ' + nb + ' 和 ' + ns + '，对了。' })
      ans = big
      key = 'tong:orig:' + total + ':' + nb + ':' + ns + ':' + add
    }
    sol.push({ tag: '答', text: form === 'diff' ? '现在大瓶比小瓶多 ' + ans + ' 千克' : '原来大桶有 ' + ans + ' 千克' })
    return {
      topic: 'bianhua', variant: 'tong', stem: stem,
      answer: ans, unit: '千克', ansLabel: '答：', ansSuffix: '千克。',
      solution: sol, key: key
    }
  }

  var TOPIC = {
    id: 'bianhua',
    no: '08',
    stage: 'L1B',
    name: '比多少的变化',
    lesson: {
      v2: true,
      type: 'method',
      think: { q: '教室里女生比男生多 4 人。又来了 7 名男生和 4 名女生。要让男生和女生一样多，还要再来几名男生？', a: '1 名。男生多来了 7 − 4 = 3 人，相差从 4 缩到 1，现在女生还多 1 人，再来 1 名男生就一样多。'},
      title: '比多少的变化 · 方法讲解',
      goal: '「谁比谁多几」一变化就容易乱：走了几个以后的比较，先求现在再倒回原来；两边各来几个，只看相差怎么变；两边倒进同样多，相差的不变。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '操场上有 56 名男同学和一些女同学。走了 8 名女同学后，女同学还比男同学多 10 名。操场上原来有几名女同学？',
            '「多 10 名」说的是走了以后：现在女同学 56 + 10 = 66 名，走掉的 8 名加回来，原来 74 名。'
          ]
        },
        {
          kind: 'move',
          name: '先求现在，再倒回原来',
          tip: '「还比……多几」说的是变化以后，先用它算出现在，再把变化倒回去。',
          steps: [
            '没变的那一样是几，「比它多几」就加，「比它少几」就减，得到现在。',
            '走了的加回来，来了的减掉，就是原来。',
            '正着走一遍验一验。'
          ],
          pitfall: '64 个女同学，跑掉 6 个男同学后男同学比女同学少 2 个：现在男同学 64 − 2 = 62，原来 62 + 6 = 68，不是 62 − 6。',
          variants: ['zou']
        },
        {
          kind: 'move',
          name: '各来几个看差',
          tip: '不知道原来各有几个，只知道谁比谁多几：盯着「相差」看，来了的把差拉近还是拉开。',
          steps: [
            '原来 A 比 B 多几，记下这个差。',
            '两边都来了：B 比 A 多来几个，差就缩小几个；A 多来，差就变大。',
            '差缩到 0 以下就反过来了：多的那一方换成另一方。'
          ],
          pitfall: '大眼怪比树妖多 8 只，来了 9 只树妖和 4 只大眼怪：树妖多来 5 只，差变成 8 − 5 = 3，还是大眼怪多 3 只。',
          variants: ['lai']
        },
        {
          kind: 'move',
          name: '同样多，差不变',
          tip: '两边倒进（倒出）同样多：两边一起变大（变小）一样多，相差的不变。',
          steps: [
            '不用管倒了多少，先算原来相差几。',
            '倒完以后还是相差这么多。',
            '知道现在各有几、原来一共几：差不变，用「总数去掉差再平分」倒推原来。'
          ],
          pitfall: '大瓶 19、小瓶 13，倒入同样多的水：现在大瓶还是多 6，不会因为倒了水就变。',
          variants: ['tong']
        },
        {
          kind: 'pick',
          rows: [
            ['走了 / 来了以后「还比……多几」，问原来', '先求现在，再倒回原来', ['zou']],
            ['两边都来了（走了）不一样多，问现在谁多', '各来几个看差', ['lai']],
            ['两边倒进（倒出）同样多', '同样多，差不变', ['tong']]
          ]
        },
        { kind: 'chant', chant: '多几说的是现在，先求现在再倒回；各来几个盯着差，多来的那边拉一拉；同样多来同样多走，相差永远不变。' }
      ]
    },
    variants: [
      { id: 'zou', setting: 'vBhZou', label: '变化后还多几，求原来', idea: '「还比……多几」说的是变化以后：先算现在有几个，再把走了的加回来、来了的减掉。', gen: retry(genZou) },
      { id: 'lai', setting: 'vBhLai', label: '各来几个，现在谁多', idea: '只看相差：另一方多来几个，差就缩小几个；自己多来几个，差就变大；缩过头了就换成另一方多。', gen: retry(genLai) },
      { id: 'tong', setting: 'vBhTong', label: '同样多，差不变', idea: '两边倒进或倒出同样多，相差的不变；知道总数和差，去掉差再平分就能倒推原来。', gen: retry(genTong) }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '比多少的变化练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    }
  }

  root.SumSum.aoshu.topics.bianhua = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
