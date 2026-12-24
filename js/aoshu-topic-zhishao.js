/**
 * 知识点「至少和至多」（对照学而思 1 级第 7 讲好方法 6、练 16、练 18，第 18 讲好方法 6、练 12、16、17、巅峰；
 * 拆题笔记 docs/xes-1ji/18-左右脑开发2.md）。method 课，两招：
 *   第一招 挑最便宜、挑最贵：买几千克，至少（至多）付几元 —— 全买单价最低（最高）的。
 *   第二招 先想最倒霉的：拿走 t 个，至少有几个是 A —— 别的全拿光，剩下的才是 A；保证摸到 —— 不要的全摸完再 + 1；
 *     保证有 2 个（挑战 3 个）颜色一样 —— 每种颜色先各摸 1 个（2 个）再 + 1（2026-12-23 补，2 级第 16 讲好方法 6，2026-12-24 视频也补了）。
 * key 带全部参数，tools/check-aoshu-gen.js 的 checkZhishao 用枚举（不用公式）独立重算。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util

  function rep(v, n) { var a = []; for (var i = 0; i < n; i++) a.push(v); return a }
  function sumTxt(v, n) { return n === 1 ? String(v) : rep(v, n).join(' + ') + ' = ' + v * n }

  /* ---------------- ①买东西：至少 / 至多付几元 ---------------- */
  var GOODS = [
    { kind: '水果', list: ['西瓜', '草莓', '橘子', '菠萝', '桃子', '苹果', '香蕉', '梨'] },
    { kind: '糖果', list: ['奶糖', '水果糖', '什锦糖', '软糖', '巧克力糖'] }
  ]
  function priceSVG(items, style) {
    var W = items.length * 46 + 6
    var s = ['<svg ' + (style ? 'style="' + style + '"' : '') + ' viewBox="0 0 ' + W + ' 34" width="' + W * 1.5 + '" height="51">']
    items.forEach(function (it, i) {
      var x = 4 + i * 46
      s.push('<rect x="' + x + '" y="2" width="42" height="30" rx="3" fill="#fff" stroke="#000" stroke-width="' + (it.mark ? 2 : 0.9) + '"/>')
      s.push('<text x="' + (x + 21) + '" y="14" font-size="8.5" text-anchor="middle">' + it.n + '</text>')
      s.push('<text x="' + (x + 21) + '" y="27" font-size="7.5" text-anchor="middle">每千克 ' + it.p + ' 元</text>')
    })
    s.push('</svg>')
    return s.join('')
  }
  function genBuy(s) {
    var d = s.difficulty || 'L1'
    var k = d === 'L1' ? 3 : d === 'L2' ? 4 : 5
    var n = d === 'L1' ? 2 : d === 'L2' ? U.randInt(2, 3) : U.randInt(3, 4)
    var g = U.pick(GOODS)
    var names = U.shuffled(g.list).slice(0, k)
    var prices = U.shuffled([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, k)
    var items = names.map(function (nm, i) { return { n: nm, p: prices[i] } })
    var lo = Math.min.apply(null, prices), hi = Math.max.apply(null, prices)
    var ask = d === 'L3' ? U.pick(['min', 'max', 'diff']) : U.pick(['min', 'max'])
    var who = U.pick(['妈妈', '爸爸', '奶奶', '爷爷'])
    var listTxt = items.map(function (it) { return it.n + '每千克 ' + it.p + ' 元' }).join('，')
    var q = ask === 'min' ? who + '至少要付几元？' : ask === 'max' ? who + '至多要付几元？' : '至多比至少多付几元？'
    var stem = listTxt + '。' + who + '从这些' + g.kind + '里买了一共 ' + n + ' 千克（可以买一种，也可以买几种）。' + q
    var loN = items.filter(function (it) { return it.p === lo })[0].n
    var hiN = items.filter(function (it) { return it.p === hi })[0].n
    var sol = [], ans
    if (ask !== 'max') sol.push({ tag: '想一想', text: '要付得最少，' + n + ' 千克全买最便宜的' + loN + '（每千克 ' + lo + ' 元）。' })
    if (ask !== 'min') sol.push({ tag: '想一想', text: '要付得最多，' + n + ' 千克全买最贵的' + hiN + '（每千克 ' + hi + ' 元）。' })
    if (ask === 'min') { ans = lo * n; sol.push({ tag: '列算式', text: sumTxt(lo, n) + '（元）' }) }
    else if (ask === 'max') { ans = hi * n; sol.push({ tag: '列算式', text: sumTxt(hi, n) + '（元）' }) }
    else {
      ans = hi * n - lo * n
      sol.push({ tag: '列算式', text: '至少：' + sumTxt(lo, n) + '（元）；至多：' + sumTxt(hi, n) + '（元）；' + (hi * n) + ' − ' + (lo * n) + ' = ' + ans + '（元）' })
    }
    sol.push({ tag: '小心陷阱', text: '不是把' + (k === 3 ? '三' : k === 4 ? '四' : '五') + '种价钱加起来 —— ' + n + ' 千克全买一种就行，挑' + (ask === 'min' ? '最便宜' : ask === 'max' ? '最贵' : '最便宜和最贵') + '的。' })
    sol.push({ tag: '答', text: ask === 'diff' ? '至多比至少多付 ' + ans + ' 元。' : who + (ask === 'min' ? '至少' : '至多') + '要付 ' + ans + ' 元。' })
    items.forEach(function (it) { if (it.p === (ask === 'max' ? hi : lo) || (ask === 'diff' && it.p === hi)) it.mark = true })
    return {
      topic: 'zhishao', variant: 'buy', stem: stem,
      diagramHTML: '<div class="sol-diagram">' + priceSVG(items, 'height:12mm;width:auto') + '</div>',
      answer: ans, unit: '',
      ansLabel: ask === 'diff' ? '答：至多比至少多付' : '答：' + who + (ask === 'min' ? '至少' : '至多') + '要付',
      ansSuffix: '元。', workLabel: '列算式', solution: sol,
      key: 'buy:' + ask + ',' + n + ',' + prices.slice().sort(function (a, b) { return a - b }).join('-'),
      theme: ask
    }
  }

  /* ---------------- ②拿走 t 个，至少有几个是某一种 ---------------- */
  var TAKE2 = [
    { pre: '桌上有 {x} 块巧克力和 {y} 块软糖，{A}拿走了 {t} 块。', q: '{A}至少拿走了几块{T}？', a: ['巧克力', '软糖'], u: '块', act: '拿走' },
    { pre: '河里有 {x} 只鸭和 {y} 只鹅，游走了 {t} 只。', q: '游走的至少有几只{T}？', a: ['鸭', '鹅'], u: '只', act: '游走' },
    { pre: '书架上有 {x} 本故事书和 {y} 本漫画书，{A}拿走了 {t} 本。', q: '{A}至少拿走了几本{T}？', a: ['故事书', '漫画书'], u: '本', act: '拿走' }
  ]
  var TAKE3 = { pre: '桌上有 {x} 个香蕉、{y} 个苹果、{z} 个桃子，吃掉了 {t} 个。', q: '吃掉的至少有几个{T}？', a: ['香蕉', '苹果', '桃子'], u: '个', act: '吃掉' }
  function fill(tpl, o) { return tpl.replace(/\{(\w)\}/g, function (m, k) { return o[k] }) }
  function genTake(s) {
    var d = s.difficulty || 'L1'
    var three = d === 'L3' && U.rand() < 0.6
    var tp = three ? TAKE3 : U.pick(TAKE2)
    var M = d === 'L1' ? 10 : d === 'L2' ? 15 : 12
    var cnt = tp.a.map(function () { return U.randInt(2, M) })
    var ti = U.randInt(0, tp.a.length - 1)
    var others = 0
    cnt.forEach(function (c, i) { if (i !== ti) others += c })
    var total = others + cnt[ti]
    var t = U.randInt(others + 1, Math.min(total - 1, others + Math.min(cnt[ti], d === 'L1' ? 4 : 8)))
    if (t <= others) return null
    if (t > (d === 'L1' ? 20 : 30)) return null
    var ans = t - others
    var o = { x: cnt[0], y: cnt[1], z: cnt[2], t: t, A: U.pick(U.NAMES), T: tp.a[ti] }
    var stem = fill(tp.pre + tp.q, o)
    var oNames = tp.a.filter(function (x, i) { return i !== ti })
    var oTxt = oNames.map(function (nm) { return cnt[tp.a.indexOf(nm)] + ' ' + tp.u + nm }).join('、')
    var sol = [
      { tag: '想一想', text: '「至少」就是最少。要让' + o.T + '最少，就先让别的' + tp.act + '得最多：' + oTxt + '全被' + tp.act + '，一共 ' + others + ' ' + tp.u + '。' },
      { tag: '列算式', text: t + ' − ' + (oNames.length > 1 ? cnt[tp.a.indexOf(oNames[0])] + ' − ' + cnt[tp.a.indexOf(oNames[1])] : others) + ' = ' + ans + '（' + tp.u + '）：剩下的只能是' + o.T + '。' },
      { tag: '小心陷阱', text: '不是 0 ' + tp.u + '：别的' + tp.u + '数加起来只有 ' + others + '，不够 ' + t + ' ' + tp.u + '。' },
      { tag: '答', text: '至少' + tp.act + '了 ' + ans + ' ' + tp.u + o.T + '。' }
    ]
    return {
      topic: 'zhishao', variant: 'take', stem: stem, answer: ans, unit: '',
      ansLabel: '答：至少有', ansSuffix: tp.u + o.T + '。', workLabel: '列算式', solution: sol,
      key: 'take:' + cnt.join('-') + ',' + ti + ',' + t
    }
  }

  /* ---------------- ③摸球：至少摸几个才能保证 ---------------- */
  var BALL = ['红', '蓝', '黄', '绿', '白']
  /* 保证有 m 个颜色一样：最倒霉时每种颜色都先摸到 m − 1 个，再摸 1 个。球、手套、袜子换着出 */
  var SAME = [
    { pre: '{A}的口袋里有{D}，球的形状大小都一样。不看口袋，至少要摸出几个球，才能保证有 {m} 个球颜色一样？', c: '球', u: '个', v: '摸出', w: '摸' },
    { pre: '盒子里有{D}，积木的形状大小都一样。{A}闭着眼睛拿，至少要拿出几块积木，才能保证有 {m} 块颜色一样？', c: '积木', u: '块', v: '拿出', w: '拿' },
    { pre: '抽屉里有{D}，袜子只有颜色不一样。{A}闭着眼睛拿，至少要拿出几只袜子，才能保证有 {m} 只颜色一样？', c: '袜子', u: '只', v: '拿出', w: '拿' }
  ]
  function genSame(s) {
    var d = s.difficulty || 'L1'
    var k = d === 'L2' ? U.randInt(2, 4) : U.randInt(3, 5)
    var m = d === 'L2' ? 2 : U.pick([2, 3])
    var tp = U.pick(SAME)
    var cnt = BALL.slice(0, k).map(function () { return U.randInt(m, 8) })
    var ans = k * (m - 1) + 1
    var desc = BALL.slice(0, k).map(function (c, i) { return c + tp.c + ' ' + cnt[i] + ' ' + tp.u }).join('、')
    var stem = tp.pre.replace('{A}', U.pick(U.NAMES)).replace('{D}', desc).replace('{m}', m)
    var each = m - 1
    var sol = [
      { tag: '想一想', text: '最倒霉的时候，' + k + ' 种颜色每种都' + tp.w + '到 ' + each + ' ' + tp.u + '，一共 ' + sumTxt(each, k).replace(/^.* = /, '') + ' ' + tp.u + '，还没有 ' + m + ' ' + tp.u + '颜色一样的。' },
      { tag: '列算式', text: (m === 2 ? '' : rep(each, k).join(' + ') + ' = ' + k * each + '（' + tp.u + '），') + k * each + ' + 1 = ' + ans + '（' + tp.u + '）：再' + tp.w + ' 1 ' + tp.u + '，不管是什么颜色，都能凑成 ' + m + ' ' + tp.u + '一样的。' },
      { tag: '小心陷阱', text: '要看有几种颜色，不是看哪种颜色最多；每种有几' + tp.u + '，这里用不上。' },
      { tag: '答', text: '至少要' + tp.v + ' ' + ans + ' ' + tp.u + tp.c + '。' }
    ]
    return {
      topic: 'zhishao', variant: 'ball', stem: stem, answer: ans, unit: '',
      ansLabel: '答：至少要' + tp.v, ansSuffix: tp.u + tp.c + '。', workLabel: '列算式', solution: sol,
      key: 'ball:same' + m + ',' + cnt.join('-'), theme: 'same' + m
    }
  }
  function genBall(s) {
    var d = s.difficulty || 'L1'
    var k = d === 'L1' ? 2 : 3
    var kinds = d === 'L1' ? ['one'] : d === 'L2' ? ['one', 'two', 'same'] : ['one', 'two', 'all', 'same']
    var kind = U.pick(kinds)
    if (kind === 'same') return genSame(s)
    var cnt = BALL.slice(0, k).map(function () { return U.randInt(2, d === 'L1' ? 6 : 8) })
    var A = U.pick(U.NAMES), ans, q, sol, worst
    var desc = BALL.slice(0, k).map(function (c, i) { return c + '球 ' + cnt[i] + ' 个' }).join('、')
    var sorted = cnt.slice().sort(function (a, b) { return b - a })
    if (kind === 'one') {
      var others = cnt.slice(1).reduce(function (a, b) { return a + b }, 0)
      ans = others + 1
      q = '至少要摸出几个球，才能保证摸到 1 个红球？'
      worst = '最倒霉的时候，先把 ' + BALL.slice(1, k).map(function (c, i) { return cnt[i + 1] + ' 个' + c + '球' }).join('和 ') + '都摸出来了，一共 ' + others + ' 个，还没有红球。'
      sol = [{ tag: '想一想', text: worst }, { tag: '列算式', text: others + ' + 1 = ' + ans + '（个）：再摸 1 个，剩下的全是红球，一定是红的。' }]
    } else if (kind === 'two') {
      ans = sorted[0] + 1
      q = '至少要摸出几个球，才能保证摸到两种不同颜色的球？'
      var big = BALL[cnt.indexOf(sorted[0])]
      worst = '最倒霉的时候，先摸到的全是同一种颜色：最多的' + big + '球 ' + sorted[0] + ' 个全摸出来了。'
      sol = [{ tag: '想一想', text: worst }, { tag: '列算式', text: sorted[0] + ' + 1 = ' + ans + '（个）：再摸 1 个，一定是别的颜色。' }]
    } else {
      ans = sorted[0] + sorted[1] + 1
      q = '至少要摸出几个球，才能保证三种颜色的球都摸到？'
      worst = '最倒霉的时候，最多的两种颜色（' + sorted[0] + ' 个和 ' + sorted[1] + ' 个）全摸出来了，第三种一个也没有。'
      sol = [{ tag: '想一想', text: worst }, { tag: '列算式', text: sorted[0] + ' + ' + sorted[1] + ' + 1 = ' + ans + '（个）：再摸 1 个，一定是第三种颜色。' }]
    }
    sol.push({ tag: '小心陷阱', text: '「保证」要按最倒霉的情况算，不能想着运气好一下就摸到。' })
    sol.push({ tag: '答', text: '至少要摸出 ' + ans + ' 个球。' })
    var stem = A + '的口袋里有' + desc + '，球的形状大小都一样。不看口袋，' + q
    return {
      topic: 'zhishao', variant: 'ball', stem: stem, answer: ans, unit: '',
      ansLabel: '答：至少要摸出', ansSuffix: '个球。', workLabel: '列算式', solution: sol,
      key: 'ball:' + kind + ',' + cnt.join('-'), theme: kind
    }
  }

  var BUY_FIG = priceSVG([{ n: '西瓜', p: 5 }, { n: '草莓', p: 3, mark: true }, { n: '桃子', p: 6 }], 'height:12mm;width:auto')
  function takeFig(style) {
    /* 5 块巧克力（实心方块）+ 6 块软糖（空心圆）；拿走 6 块：先圈住 5 块巧克力，再 1 块软糖 */
    var s = ['<svg ' + (style ? 'style="' + style + '"' : '') + ' viewBox="0 0 252 46" width="378" height="69">']
    for (var i = 0; i < 5; i++) s.push('<rect x="' + (8 + i * 20) + '" y="8" width="13" height="13" fill="#000"/>')
    for (var j = 0; j < 6; j++) s.push('<circle cx="' + (126 + j * 20) + '" cy="14.5" r="7" fill="#fff" stroke="#000" stroke-width="1.3"/>')
    s.push('<rect x="3" y="3" width="104" height="24" rx="6" fill="none" stroke="#000" stroke-width="1.2" stroke-dasharray="3 2"/>')
    s.push('<text x="70" y="40" font-size="8" text-anchor="middle">拿走 6 块：先算 5 块巧克力全拿走</text>')
    s.push('<text x="188" y="40" font-size="8" text-anchor="middle">剩下的 1 块一定是软糖</text>')
    s.push('</svg>')
    return s.join('')
  }

  var TOPIC = {
    id: 'zhishao',
    no: '62',
    stage: 'L1',
    name: '至少和至多',
    lesson: {
      v2: true,
      type: 'method',
      think: { q: '妈妈在 5 个盘子里一共放了 15 块糖，每个盘子里都有糖，而且每盘的块数都不一样。每个盘子里各有几块糖？', a: '1、2、3、4、5 块。块数都不一样，最少也要 1 + 2 + 3 + 4 + 5 = 15（块），正好用完，只能这样放。' },
      title: '至少和至多 · 方法讲解',
      goal: '会想「至少」「至多」：买东西挑最便宜、最贵的；问至少有几个，先想最倒霉的情况。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '西瓜每千克 5 元，草莓每千克 3 元，桃子每千克 6 元。妈妈买了一共 2 千克，可能付了多少钱？',
            '买法有好多种：全买草莓最省，3 + 3 = 6 元；全买桃子最贵，6 + 6 = 12 元。'
          ],
          figHTML: BUY_FIG
        },
        {
          kind: 'know',
          heading: '先认识',
          cards: [
            { title: '至少、至多', text: '「至少」就是最少，「至多」就是最多。题目里的情况有好几种，问至少就找最少的那一种，问至多就找最多的那一种。' },
            { title: '保证', text: '「保证摸到」是说不管运气多坏都一定摸到，所以要按最倒霉的情况想。' }
          ]
        },
        {
          kind: 'move',
          name: '挑最便宜、挑最贵',
          tip: '要付得最少，全买最便宜的；要付得最多，全买最贵的。',
          steps: [
            '找出每千克最便宜（或最贵）的那一种。',
            '买几千克，就把它的价钱加几次。'
          ],
          pitfall: '不是把几种价钱都加起来：2 千克全买一种就够了。',
          figHTML: BUY_FIG,
          variants: ['buy']
        },
        {
          kind: 'move',
          name: '先想最倒霉的',
          tip: '问「至少拿了几块软糖」，就先让别的拿得最多：巧克力全拿光，剩下的一定是软糖。',
          steps: [
            '先算别的一共有几个，假设它们全被拿走了。',
            '拿走的总数 − 别的个数 = 至少有几个。',
            '摸球要「保证」：不要的全摸出来，再摸 1 个就一定有。',
            '要保证有 2 个颜色一样：每种颜色先各摸 1 个，再摸 1 个就一定重样。3 种颜色，3 + 1 = 4 个。'
          ],
          pitfall: '5 块巧克力、6 块软糖拿走 6 块：至少有 1 块软糖，不是 0 块 —— 巧克力只有 5 块。',
          figHTML: takeFig('height:15mm;width:auto'),
          variants: ['take', 'ball']
        },
        {
          kind: 'pick',
          rows: [
            ['买几千克，至少（至多）付多少钱', '挑最便宜、挑最贵', ['buy']],
            ['拿走几个，至少有几个是某一种', '先想最倒霉的', ['take']],
            ['摸球，至少摸几个才能保证', '先想最倒霉的', ['ball']]
          ]
        },
        { kind: 'chant', chant: '至少就是最少，至多就是最多；买得便宜付得少，问至少，先倒霉：别的拿光剩下它。' }
      ]
    },
    variants: [
      { id: 'buy', setting: 'vZsBuy', label: '买东西至少、至多付几元', idea: '要付得最少，全买每千克最便宜的；要付得最多，全买最贵的；买几千克就把价钱加几次。', gen: genBuy },
      { id: 'take', setting: 'vZsTake', label: '拿走几个，至少有几个', idea: '先让别的全被拿走（最倒霉），拿走的总数减去别的个数，剩下的一定是要问的那种。', gen: genTake },
      { id: 'ball', setting: 'vZsBall', label: '摸球保证摸到', idea: '按最倒霉的情况想：不要的颜色全摸出来，再摸 1 个就一定能摸到；要两个颜色一样，就每种颜色先各摸 1 个，再加 1 个。', gen: genBall }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '至少和至多练习'
    }
  }

  root.SumSum.aoshu.topics.zhishao = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
