/**
 * 知识点「趣味陷阱题（补充）」（对照学而思 1 级第 7 讲好方法 1、第 18 讲好方法 1、2；
 * 拆题笔记 docs/xes-1ji/18-左右脑开发2.md）。原课「趣味陷阱题」（年龄差、蜡烛、分东西别忘了自己）不动，这里只放原课没有的：
 * 变式：①数清楚有谁（老师、老鹰、鸡妈妈、找人的、司机售票员）②别忘了数上自己（碰杯握手、进门看见、说没说话）
 *       ③一起做时间不变 ④搬来搬去总数不变 ⑤看数字不用算（def: false）。
 * key 带全部参数，tools/check-aoshu-gen.js 的 checkXianjingbc 独立重算。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util

  function cap(d) { return d === 'L1' ? 20 : d === 'L2' ? 30 : 50 }
  function f2(n) { return +n.toFixed(2) }

  /* 一排小人：kinds 是每个人的记号（''普通、'★'自己、'×'不算），画成圆头 + 身子，黑白能分清 */
  function peopleSVG(list, style) {
    var W = list.length * 20 + 8
    var s = ['<svg ' + (style ? 'style="' + style + '"' : '') + ' viewBox="0 0 ' + W + ' 44" width="' + W * 1.4 + '" height="62">']
    list.forEach(function (p, i) {
      var cx = 14 + i * 20
      var fill = p.mark === '★' ? '#000' : '#fff'
      s.push('<circle cx="' + cx + '" cy="10" r="5" fill="' + fill + '" stroke="#000" stroke-width="1.2"/>')
      s.push('<path d="M' + (cx - 6) + ' 30Q' + cx + ' 12 ' + (cx + 6) + ' 30Z" fill="' + fill + '" stroke="#000" stroke-width="1.2"/>')
      if (p.mark === '×') s.push('<path d="M' + (cx - 8) + ' 2L' + (cx + 8) + ' 30M' + (cx + 8) + ' 2L' + (cx - 8) + ' 30" stroke="#000" stroke-width="1.4"/>')
      if (p.label) s.push('<text x="' + cx + '" y="41" font-size="7" text-anchor="middle">' + p.label + '</text>')
    })
    s.push('</svg>')
    return s.join('')
  }

  /* ---------------- ①数清楚有谁 ---------------- */
  function genWho(s) {
    var d = s.difficulty || 'L1', M = cap(d)
    var kinds = d === 'L1' ? ['eagle', 'teacher'] : d === 'L2' ? ['eagle', 'teacher', 'hide'] : ['eagle', 'teacher', 'hide', 'bus']
    var kind = U.pick(kinds)
    var two = U.pickTwoNames(), A = two[0], B = two[1]
    var stem, ans, sol, key, label, suf
    if (kind === 'eagle') {
      var N = U.randInt(6, M)
      ans = N - 2
      stem = N + ' 个小朋友一起玩老鹰捉小鸡，' + A + '当老鹰，' + B + '当鸡妈妈，其他小朋友都当小鸡。有几个小朋友当小鸡？'
      sol = [
        { tag: '想一想', text: N + ' 个小朋友里，老鹰' + A + '和鸡妈妈' + B + '都不是小鸡，两个人都要减掉。' },
        { tag: '列算式', text: N + ' − 1 − 1 = ' + ans + '（个）' },
        { tag: '小心陷阱', text: '只减老鹰得 ' + (N - 1) + '，把鸡妈妈也算成小鸡了。' },
        { tag: '答', text: '有 ' + ans + ' 个小朋友当小鸡。' }
      ]
      key = 'who:eagle,' + N
      label = '答：有'; suf = '个小朋友当小鸡。'
    } else if (kind === 'teacher') {
      var a = U.randInt(2, Math.floor(M / 2)), b = U.randInt(2, Math.floor(M / 2))
      if (a + b + 1 > M) return null
      ans = a + b + 1
      stem = U.pick(['王', '李', '张', '刘']) + '老师带着 ' + a + ' 个男生和 ' + b + ' 个女生去看电影，每人一张票。一共要买几张票？'
      sol = [
        { tag: '想一想', text: '看电影的不只是男生和女生，带队的老师也要一张票。' },
        { tag: '列算式', text: a + ' + ' + b + ' + 1 = ' + ans + '（张）' },
        { tag: '小心陷阱', text: a + ' + ' + b + ' = ' + (a + b) + ' 漏了老师。' },
        { tag: '答', text: '一共要买 ' + ans + ' 张票。' }
      ]
      key = 'who:teacher,' + a + ',' + b
      label = '答：一共要买'; suf = '张票。'
    } else if (kind === 'hide') {
      var N2 = U.randInt(8, M), c = U.randInt(2, N2 - 4)
      ans = N2 - 1 - c
      stem = N2 + ' 个小朋友一起玩捉迷藏，' + A + '负责找，其他人都藏起来。' + A + '已经找到了 ' + c + ' 个小朋友，还有几个小朋友没被找到？'
      sol = [
        { tag: '想一想', text: '藏起来的不是 ' + N2 + ' 个：负责找的' + A + '没有藏，先减掉' + A + '，再减掉已经找到的 ' + c + ' 个。' },
        { tag: '列算式', text: N2 + ' − 1 − ' + c + ' = ' + ans + '（个）' },
        { tag: '小心陷阱', text: N2 + ' − ' + c + ' = ' + (N2 - c) + ' 把' + A + '自己也算成没被找到的了。' },
        { tag: '答', text: '还有 ' + ans + ' 个小朋友没被找到。' }
      ]
      key = 'who:hide,' + N2 + ',' + c
      label = '答：还有'; suf = '个小朋友没被找到。'
    } else {
      var N3 = U.randInt(12, M), m = U.randInt(3, N3 - 6)
      ans = N3 - 2 - m
      stem = '公交车上一共有 ' + N3 + ' 个人，其中有 1 个司机和 1 个售票员。到站下去了 ' + m + ' 个乘客，现在车上有几个乘客？'
      sol = [
        { tag: '想一想', text: N3 + ' 个人里司机和售票员不是乘客，乘客原来有 ' + N3 + ' − 1 − 1 = ' + (N3 - 2) + '（个）。' },
        { tag: '列算式', text: (N3 - 2) + ' − ' + m + ' = ' + ans + '（个）' },
        { tag: '小心陷阱', text: N3 + ' − ' + m + ' = ' + (N3 - m) + ' 算的是车上还有几个人，问的是乘客。' },
        { tag: '答', text: '现在车上有 ' + ans + ' 个乘客。' }
      ]
      key = 'who:bus,' + N3 + ',' + m
      label = '答：现在车上有'; suf = '个乘客。'
    }
    return {
      topic: 'xianjingbc', variant: 'who', stem: stem, answer: ans, unit: '',
      ansLabel: label, ansSuffix: suf, workLabel: '列算式', solution: sol, key: key, theme: kind
    }
  }

  /* ---------------- ②别忘了数上自己 ---------------- */
  function genSelf(s) {
    var d = s.difficulty || 'L1', M = cap(d)
    var kinds = d === 'L1' ? ['clink', 'see'] : d === 'L2' ? ['clink', 'see', 'talk'] : ['clink', 'see', 'talk', 'leave']
    var kind = U.pick(kinds)
    var A = U.pick(U.NAMES), P = U.pron(A)
    var stem, ans, sol, key, label, suf
    if (kind === 'clink') {
      var k = U.randInt(4, M - 1)
      var act = U.pick([['聚会', '和来的每个人都碰了一次杯', '碰杯'], ['唱歌比赛', '和其他每个选手都握了一次手', '握手']])
      ans = k + 1
      stem = A + '参加' + act[0] + '，' + act[1] + '，一共' + (act[2] === '碰杯' ? '碰了 ' : '握了 ') + k + ' 次。参加' + act[0] + '的一共有几个人？'
      sol = [
        { tag: '想一想', text: A + '和每个别人' + act[2] + '一次，' + k + ' 次就是 ' + k + ' 个别人；' + A + '自己也参加了，要加上。' },
        { tag: '列算式', text: k + ' + 1 = ' + ans + '（个）' },
        { tag: '小心陷阱', text: '答 ' + k + ' 个就把' + A + '自己漏了。' },
        { tag: '答', text: '一共有 ' + ans + ' 个人。' }
      ]
      key = 'self:clink,' + k
      label = '答：一共有'; suf = '个人。'
    } else if (kind === 'see') {
      var k2 = U.randInt(4, M - 1)
      ans = k2 + 1
      stem = A + '走进教室，看见教室里有 ' + k2 + ' 个小朋友。现在教室里一共有几个小朋友？'
      sol = [
        { tag: '想一想', text: A + '看见的 ' + k2 + ' 个是别人，' + P + '自己进了教室，也在教室里。' },
        { tag: '列算式', text: k2 + ' + 1 = ' + ans + '（个）' },
        { tag: '小心陷阱', text: '答 ' + k2 + ' 个就把' + A + '自己漏了。' },
        { tag: '答', text: '教室里一共有 ' + ans + ' 个小朋友。' }
      ]
      key = 'self:see,' + k2
      label = '答：一共有'; suf = '个小朋友。'
    } else if (kind === 'talk') {
      var a = U.randInt(3, Math.floor(M / 2)), b = U.randInt(3, Math.floor(M / 2)), w = U.randInt(2, 5)
      ans = a + b + 1
      if (ans > M || w === a || w === b) return null
      stem = A + '参加舞蹈队，今天和队里的 ' + a + ' 名队员每人说了 ' + w + ' 句话，还有 ' + b + ' 名队员没和' + P + '说过话。舞蹈队一共有几名队员？'
      sol = [
        { tag: '想一想', text: '「每人说了 ' + w + ' 句话」是来捣乱的。队员分三种：说过话的 ' + a + ' 名、没说过的 ' + b + ' 名，还有' + A + '自己。' },
        { tag: '列算式', text: a + ' + ' + b + ' + 1 = ' + ans + '（名）' },
        { tag: '小心陷阱', text: a + ' + ' + b + ' = ' + (a + b) + ' 漏了' + A + '自己。' },
        { tag: '答', text: '舞蹈队一共有 ' + ans + ' 名队员。' }
      ]
      key = 'self:talk,' + a + ',' + b + ',' + w
      label = '答：一共有'; suf = '名队员。'
    } else {
      var k3 = U.randInt(8, M - 1), m = U.randInt(2, k3 - 3)
      ans = k3 + 1 - m
      stem = A + '走进教室，看见教室里有 ' + k3 + ' 个小朋友。过了一会儿，走了 ' + m + ' 个小朋友（' + A + '没走）。现在教室里有几个小朋友？'
      sol = [
        { tag: '想一想', text: A + '进来以后，教室里是 ' + k3 + ' + 1 = ' + (k3 + 1) + '（个）；再走掉 ' + m + ' 个。' },
        { tag: '列算式', text: k3 + ' + 1 − ' + m + ' = ' + ans + '（个）' },
        { tag: '小心陷阱', text: k3 + ' − ' + m + ' = ' + (k3 - m) + ' 漏了' + A + '自己。' },
        { tag: '答', text: '现在教室里有 ' + ans + ' 个小朋友。' }
      ]
      key = 'self:leave,' + k3 + ',' + m
      label = '答：现在教室里有'; suf = '个小朋友。'
    }
    return {
      topic: 'xianjingbc', variant: 'self', stem: stem, answer: ans, unit: '',
      ansLabel: label, ansSuffix: suf, workLabel: '列算式', solution: sol, key: key, theme: kind
    }
  }

  /* ---------------- ③一起做，时间不变 ---------------- */
  function genSame(s) {
    var d = s.difficulty || 'L1'
    var kinds = d === 'L3' ? ['sing', 'ball', 'cake', 'two'] : ['sing', 'ball', 'cake']
    var kind = U.pick(kinds)
    var N = U.randInt(2, d === 'L1' ? 6 : 10)
    var t = U.randInt(2, d === 'L1' ? 10 : 20)
    if (t === N) return null
    var stem, ans = t, sol, key = 'same:' + kind + ',' + N + ',' + t
    if (kind === 'sing') {
      stem = N + ' 个小朋友一起唱一首歌，唱完用了 ' + t + ' 分钟。每个小朋友唱了几分钟？'
      sol = [{ tag: '想一想', text: N + ' 个人是一起唱的，不是一个接一个唱：大家同时开始、同时唱完，每人都唱了整整 ' + t + ' 分钟。' }]
    } else if (kind === 'ball') {
      var game = U.pick(['打篮球', '踢足球', '跳绳'])
      stem = N + ' 个小朋友一起' + game + '，一共玩了 ' + t + ' 分钟。每个小朋友玩了几分钟？'
      sol = [{ tag: '想一想', text: '大家在同一段时间里一起玩，每个人都玩了这 ' + t + ' 分钟。' }]
    } else if (kind === 'cake') {
      stem = '1 个小朋友吃 1 块蛋糕要 ' + t + ' 分钟。' + N + ' 个小朋友同时开始，每人吃 1 块同样的蛋糕，要几分钟才能吃完？'
      sol = [{ tag: '想一想', text: '每人吃自己的那一块，' + N + ' 个人同时吃，谁也不用等谁，一起用 ' + t + ' 分钟吃完。' }]
    } else {
      var b = U.randInt(2, 15)
      ans = t + b
      key = 'same:two,' + N + ',' + t + ',' + b
      stem = N + ' 个小朋友先一起唱了 ' + t + ' 分钟歌，又一起跳了 ' + b + ' 分钟舞。每个小朋友一共唱歌跳舞几分钟？'
      sol = [
        { tag: '想一想', text: '唱歌、跳舞都是大家一起做的，每人唱了 ' + t + ' 分钟、跳了 ' + b + ' 分钟。人数 ' + N + ' 是来捣乱的。' },
        { tag: '列算式', text: t + ' + ' + b + ' = ' + ans + '（分钟）' }
      ]
    }
    if (kind !== 'two') sol.push({ tag: '小心陷阱', text: '别去分：时间不是分给 ' + N + ' 个人的，「一起」做的事每人都做满了。' })
    var verb = { sing: '每个小朋友唱了', ball: '每个小朋友玩了', cake: '要', two: '每个小朋友一共唱歌跳舞' }[kind]
    var tail = kind === 'cake' ? '分钟吃完。' : '分钟。'
    sol.push({ tag: '答', text: verb + ' ' + ans + ' ' + tail })
    return {
      topic: 'xianjingbc', variant: 'same', stem: stem, answer: ans, unit: '',
      ansLabel: '答：' + verb, ansSuffix: tail,
      workLabel: '想一想', solution: sol, key: key, theme: kind
    }
  }

  /* ---------------- ④搬来搬去，总数不变 ---------------- */
  function genMove(s) {
    var d = s.difficulty || 'L1', M = cap(d)
    var kinds = d === 'L3' ? ['basket', 'bird', 'card', 'back'] : ['basket', 'bird', 'card']
    var kind = U.pick(kinds)
    var two = U.pickTwoNames(), A = two[0], B = two[1]
    var stem, ans, sol, key, label, suf
    if (kind === 'bird') {
      var n = U.randInt(8, M), c = U.randInt(2, n - 3)
      ans = n
      stem = '两棵树上一共有 ' + n + ' 只小鸟，有 ' + c + ' 只从第一棵树飞到了第二棵树上。现在两棵树上一共有几只小鸟？'
      sol = [{ tag: '想一想', text: '飞走的 ' + c + ' 只没有飞远，落在了第二棵树上：第一棵少了 ' + c + ' 只，第二棵多了 ' + c + ' 只，合起来还是 ' + n + ' 只。' }]
      key = 'move:bird,' + n + ',' + c
      label = '答：两棵树上一共有'; suf = '只小鸟。'
    } else if (kind === 'card') {
      var x = U.randInt(4, Math.floor(M / 2)), y = U.randInt(4, Math.floor(M / 2)), g = U.randInt(2, x - 1)
      ans = x + y
      stem = A + '有 ' + x + ' 张卡片，' + B + '有 ' + y + ' 张卡片。' + A + '送给' + B + ' ' + g + ' 张。现在两人一共有几张卡片？'
      sol = [
        { tag: '想一想', text: A + '少了 ' + g + ' 张，' + B + '多了 ' + g + ' 张，卡片还在两个人手里，一共的不变。' },
        { tag: '列算式', text: x + ' + ' + y + ' = ' + ans + '（张）' }
      ]
      key = 'move:card,' + x + ',' + y + ',' + g
      label = '答：两人一共有'; suf = '张卡片。'
    } else {
      var a = U.randInt(4, Math.floor(M / 2)), b = U.randInt(4, Math.floor(M / 2))
      var c1 = U.randInt(2, a - 1), c2 = kind === 'back' ? U.randInt(2, Math.min(b + c1 - 1, 12)) : 0
      if (kind === 'back' && c2 === c1) return null
      ans = a + b
      stem = '一个筐里有 ' + a + ' 个苹果，另一个筐里有 ' + b + ' 个梨。从苹果筐里拿出 ' + c1 + ' 个苹果放进梨筐' +
        (kind === 'back' ? '，又从梨筐里拿出 ' + c2 + ' 个水果放回苹果筐' : '') + '。现在两个筐里一共有几个水果？'
      sol = [
        { tag: '想一想', text: '水果只是从一个筐换到另一个筐，没有拿走，也没有添进来：一共的个数不变。' },
        { tag: '列算式', text: a + ' + ' + b + ' = ' + ans + '（个）' }
      ]
      key = 'move:' + kind + ',' + a + ',' + b + ',' + c1 + (kind === 'back' ? ',' + c2 : '')
      label = '答：两个筐里一共有'; suf = '个水果。'
    }
    sol.push({ tag: '小心陷阱', text: '不用减，也不用加：' + (kind === 'bird' ? '' : '题里拿过去的数是来捣乱的，') + '东西只是换了地方。' })
    sol.push({ tag: '答', text: label.replace('答：', '') + ' ' + ans + ' ' + suf.replace('。', '') + '。' })
    return {
      topic: 'xianjingbc', variant: 'move', stem: stem, answer: ans, unit: '',
      ansLabel: label, ansSuffix: suf, workLabel: '想一想', solution: sol, key: key, theme: kind
    }
  }

  /* ---------------- ⑤看数字不用算 ---------------- */
  var COLORS = ['红色', '绿色', '黄色']
  function permDiff(p) { return p[0] !== 0 && p[1] !== 1 && p[2] !== 2 }
  function genDigit(s) {
    var tens = U.shuffled([1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 3)
    var ones = U.shuffled([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3)
    /* 第二个人：十位、个位数字各换一下位置（每种颜色都不一样） */
    var pt = U.shuffled([0, 1, 2]), po = U.shuffled([0, 1, 2])
    if (!permDiff(pt) && !permDiff(po)) return null
    var A1 = [0, 1, 2].map(function (i) { return tens[i] * 10 + ones[i] })
    var o2 = po.map(function (i) { return ones[i] })
    var same = U.rand() < 0.5
    if (!same) {
      /* 改一个个位数字：大 1 或小 1，不和别的个位数字撞 */
      var j = U.randInt(0, 2), dlt = U.pick([1, -1]), nv = o2[j] + dlt
      if (nv < 0 || nv > 9 || o2.indexOf(nv) >= 0) return null
      o2[j] = nv
    }
    var A2 = [0, 1, 2].map(function (i) { return tens[pt[i]] * 10 + o2[i] })
    for (var i = 0; i < 3; i++) if (A1[i] === A2[i]) return null
    var two = U.pickTwoNames(), A = two[0], B = two[1]
    var s1 = A1[0] + A1[1] + A1[2], s2 = A2[0] + A2[1] + A2[2]
    var ans = s1 === s2 ? '一样多' : (s1 > s2 ? A : B) + '多'
    var list = function (arr) { return ' ' + arr.map(function (v, i) { return v + ' 张' + COLORS[i] }).join('、') }
    var stem = A + '有' + list(A1) + '的彩纸，' + B + '有' + list(A2) + '的彩纸。谁的彩纸多？还是一样多？（想一想，不用算出一共几张）'
    var ts = function (arr) { return arr.map(function (v) { return Math.floor(v / 10) }).sort().join('、') }
    var os = function (arr) { return arr.map(function (v) { return v % 10 }).sort().join('、') }
    var sol = [
      { tag: '想一想', text: '先看十位：' + A + '是 ' + ts(A1) + '，' + B + '是 ' + ts(A2) + '，一样（只是换了位置）。' },
      { tag: '想一想', text: '再看个位：' + A + '是 ' + os(A1) + '，' + B + '是 ' + os(A2) + (s1 === s2 ? '，也一样。' : '，只有一个数差 1：' + (s1 > s2 ? A : B) + '的多 1。') }
    ]
    sol.push({ tag: '验一验', text: A + '：' + A1.join(' + ') + ' = ' + s1 + '；' + B + '：' + A2.join(' + ') + ' = ' + s2 + (s1 === s2 ? '，一样多 ✓' : ' ✓') })
    sol.push({ tag: '答', text: ans + '。' })
    return {
      topic: 'xianjingbc', variant: 'digit', stem: stem, answer: ans, unit: '',
      ansLabel: '答：', ansSuffix: '。', workLabel: '比一比', solution: sol,
      key: 'digit:' + A1.join('-') + '/' + A2.join('-')
    }
  }

  /* 灯：10 盏，3 盏画成关掉的（空心）、7 盏亮（实心光芒） */
  function lampsSVG(style) {
    var s = ['<svg ' + (style ? 'style="' + style + '"' : '') + ' viewBox="0 0 212 44" width="318" height="66">']
    for (var i = 0; i < 10; i++) {
      var cx = 12 + i * 20.5, off = i >= 7
      s.push('<path d="M' + cx + ' 0V8" stroke="#000" stroke-width="1"/>')
      s.push('<circle cx="' + cx + '" cy="15" r="6.5" fill="' + (off ? '#fff' : '#000') + '" stroke="#000" stroke-width="1.2"/>')
      if (!off) s.push('<path d="M' + f2(cx - 10) + ' 15H' + f2(cx - 8) + 'M' + f2(cx + 8) + ' 15H' + f2(cx + 10) + 'M' + cx + ' 24V27" stroke="#000" stroke-width="1"/>')
      else s.push('<text x="' + cx + '" y="34" font-size="7" text-anchor="middle">关</text>')
    }
    s.push('<text x="106" y="43" font-size="7.5" text-anchor="middle">关了 3 盏，灯还挂在屋里：还是 10 盏</text>')
    s.push('</svg>')
    return s.join('')
  }
  var SELF_FIG = peopleSVG([{ mark: '★', label: '自己' }, { label: '1' }, { label: '2' }, { label: '3' }, { label: '4' }], 'height:14mm;width:auto')
  var WHO_FIG = peopleSVG([{ mark: '×', label: '老鹰' }, { mark: '×', label: '鸡妈妈' }, { label: '小鸡' }, { label: '小鸡' }, { label: '小鸡' }, { label: '小鸡' }], 'height:14mm;width:auto')
  function basketsSVG(style) {
    /* 两个筐：左 12 右 8，箭头从左到右拿 5 个；下面写「12 + 8 = 20，拿完还是 20」 */
    var s = ['<svg ' + (style ? 'style="' + style + '"' : '') + ' viewBox="0 0 200 50" width="300" height="75">']
    ;[[10, '苹果 12 → 7'], [120, '梨 8 → 13']].forEach(function (b) {
      s.push('<path d="M' + b[0] + ' 10H' + (b[0] + 70) + 'L' + (b[0] + 62) + ' 34H' + (b[0] + 8) + 'Z" fill="#fff" stroke="#000" stroke-width="1.3"/>')
      s.push('<text x="' + (b[0] + 35) + '" y="26" font-size="8" text-anchor="middle">' + b[1] + '</text>')
    })
    s.push('<path d="M84 16H114M108 12L114 16L108 20" fill="none" stroke="#000" stroke-width="1.2"/><text x="99" y="10" font-size="7" text-anchor="middle">拿 5 个</text>')
    s.push('<text x="100" y="47" font-size="8" text-anchor="middle">一共：12 + 8 = 20，拿完 7 + 13 还是 20</text>')
    s.push('</svg>')
    return s.join('')
  }

  var TOPIC = {
    id: 'xianjingbc',
    no: '57',
    stage: 'L1',
    name: '趣味陷阱题（补充）',
    lesson: {
      v2: true,
      type: 'trap',
      think: { q: '公交车上一共有 20 个人，其中有 1 个司机和 1 个售票员。到站下去 5 个人，又上来 3 个人。现在车上有几个乘客？', a: '16 个。20 个人里司机和售票员不是乘客，乘客是 20 − 1 − 1 = 18（个）；下去 5 个、上来 3 个：18 − 5 + 3 = 16（个）。' },
      title: '趣味陷阱题补充 · 方法讲解',
      goal: '列算式前先把人数清楚：别漏了自己和带队的人；一起做的时间不用分；东西换了地方，总数不变。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '「趣味陷阱题」那一课我们学过年龄差、蜡烛、分东西别忘了自己。今天再学几种。',
            '屋里有 10 盏灯，关了 3 盏，还剩几盏灯？10 − 3 = 7？不对：关掉的灯还挂在屋里，还是 10 盏。题里藏着陷阱，读两遍再算。'
          ],
          figHTML: lampsSVG('height:15mm;width:auto')
        },
        {
          kind: 'move',
          name: '数清楚有谁',
          tip: '列算式前，先把题里的人一个一个数清楚：带队的老师、司机、当老鹰的、负责找的……',
          steps: [
            '圈出题里所有的人。',
            '看问的是哪一些人：一共？还是其中的一种？',
            '多出来的人要加上，不算的人要减掉。'
          ],
          pitfall: '12 个人玩老鹰捉小鸡：老鹰和鸡妈妈都不是小鸡，12 − 1 − 1 = 10。',
          figHTML: WHO_FIG,
          variants: ['who']
        },
        {
          kind: 'move',
          role: 'trap',
          name: '别忘了数上自己',
          tip: '和每人碰一次杯、握一次手，进门看见几个人 —— 说的都是别人，自己要另加 1。',
          steps: [
            '碰了几次杯，就有几个别人。',
            '再加上自己：一共 = 次数 + 1。'
          ],
          pitfall: '进门看见 20 个小朋友，加上自己，教室里是 21 个。',
          figHTML: SELF_FIG,
          variants: ['self']
        },
        {
          kind: 'move',
          role: 'trap',
          name: '一起做，时间不变',
          tip: '大家同时做，每个人用的时间就是一共的时间。',
          steps: [
            '看清楚：是「一起、同时」，还是「一个接一个」？',
            '同时做：每人用的时间 = 一共用的时间，不用分。'
          ],
          pitfall: '4 个人一起唱 4 分钟，每人唱的也是 4 分钟，不是 1 分钟。',
          variants: ['same']
        },
        {
          kind: 'move',
          role: 'trap',
          name: '先看再算',
          tip: '有时候不用算：东西只是换了地方，或者数字一模一样只是换了位置。',
          steps: [
            '东西从这里拿到那里：这边少几个、那边多几个，合起来不变。',
            '几个两位数，十位上的数字一样、个位上的数字也一样，加起来就一样多。'
          ],
          pitfall: '两筐一共 20 个，拿 5 个过去还是 20 个，不是 20 − 5。',
          figHTML: basketsSVG('height:15mm;width:auto'),
          variants: ['move', 'digit']
        },
        {
          kind: 'pick',
          rows: [
            ['题里有老师、司机、老鹰、负责找的……', '数清楚有谁', ['who']],
            ['碰杯、握手、进门看见几个人', '别忘了数上自己', ['self']],
            ['几个人一起做，每人做了多久', '一起做，时间不变', ['same']],
            ['拿来拿去还有几个、谁的多', '先看再算', ['move', 'digit']]
          ]
        },
        { kind: 'chant', chant: '先数清楚有几人，别忘自己和老师；一起做的不用分，搬来搬去总不变。' }
      ]
    },
    variants: [
      { id: 'who', setting: 'vXbWho', label: '数清楚有谁', idea: '先圈出题里所有的人：带队的老师要加上，老鹰、鸡妈妈、负责找的、司机售票员不算在要求的人里，要减掉。', gen: genWho },
      { id: 'self', setting: 'vXbSelf', label: '别忘了数上自己', idea: '碰杯、握手、看见的都是别人，问一共几人，再加上自己：次数 + 1。', gen: genSelf },
      { id: 'same', setting: 'vXbSame', label: '一起做，时间不变', idea: '大家同时做，每人用的时间就是一共的时间，不用分给几个人。', gen: genSame },
      { id: 'move', setting: 'vXbMove', label: '搬来搬去总数不变', idea: '东西只是从这里换到那里，一边少几个、一边多几个，合起来的总数不变。', gen: genMove },
      { id: 'digit', setting: 'vXbDigit', label: '看数字不用算', def: false, idea: '十位上的数字一样、个位上的数字也一样（只是换了位置），加起来就一样多；有一个数字大 1，那边就多 1。', gen: genDigit }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '趣味陷阱题补充练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    }
  }

  root.SumSum.aoshu.topics.xianjingbc = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
