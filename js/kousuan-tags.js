/**
 * 口算「按教材」「按难度」（2026-11-28）：题型标签 + 权重 → 一批题。无 DOM 依赖，node 下由 tools/check-kousuan-tags.js 校验。
 * 方案见 docs/superpowers/specs/2026-11-27-rating-kousuan-flashcards.md 第二节。
 *
 *   按教材：选教材 + 学到第几单元，只出已经教过的题型，绝不超出课本。当前单元约六成、之前学过的约四成。
 *   按难度：跟年级无关。加减 / 乘法 / 除法各 1–5 级预设；家长自定义的难度是一组题型（存在 sumsum:kousuan:plans:v1）。
 *
 * 教材单元的题型来自国家中小学智慧教育平台的课本页面图片（2022 版课标修订本），逐页 OCR 后对着每单元出现的算式定的：
 *   北师大版一上：5 以内（第二单元）、10 以内与连加连减（第四单元），20 以内在一下；
 *   北师大版一下：20 以内进位加（一）、退位减（三）、整十加一位（四）、100 以内不进位不退位（五，「（一）」只到不进位）；
 *   人教版一上：5 以内（一）、10 以内与连加连减（二）、十几加减几不进退位（四）、20 以内进位加（五）；
 *   人教版一下：退位减（二）、整十加减（三）、两位数加减一位数和整十含进退位、两位数加减两位数不进退位（四）、
 *               两位数加减两位数进退位（五，课本是笔算，题目范围就是这些）。
 * 只做算式题；比大小、看图列式不做。
 */
;(function (root) {
  'use strict'

  /* ---------- 随机源（同 generator.js：同一个种子出同一批题） ---------- */

  function makeRandom(seed) {
    var t = seed >>> 0
    return function () {
      t = (t + 0x6d2b79f5) >>> 0
      var r = Math.imul(t ^ (t >>> 15), t | 1)
      r ^= r + Math.imul(r ^ (r >>> 7), r | 61)
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296
    }
  }
  var rnd = Math.random
  function ri(a, b) { return Math.floor(rnd() * (b - a + 1)) + a }
  function coin() { return rnd() < 0.5 }

  function carry(a, b) {
    while (a > 0 || b > 0) {
      if ((a % 10) + (b % 10) >= 10) return true
      a = Math.floor(a / 10)
      b = Math.floor(b / 10)
    }
    return false
  }
  function borrow(a, b) {
    while (b > 0) {
      if (a % 10 < b % 10) return true
      a = Math.floor(a / 10)
      b = Math.floor(b / 10)
    }
    return false
  }

  function q(a, op, b, ans) {
    var tokens = [a, op, b]
    return { tokens: tokens, answer: ans, remainder: 0, blank: 'ans', key: tokens.join(' ') }
  }
  function add(a, b) { return q(a, '+', b, a + b) }
  function sub(a, b) { return q(a, '−', b, a - b) }
  function mul(a, b) { return q(a, '×', b, a * b) }
  function div(a, b) { return q(a, '÷', b, a / b) }
  function tens() { return ri(1, 9) * 10 }
  function twoDigit() { var n; do { n = ri(11, 99) } while (n % 10 === 0); return n } /* 两位数，不是整十 */

  /* 三个数连加连减：每一步结果都在 0..cap，ok(a, op, b) 给每一步额外的约束（不进位等） */
  function chain(cap, pickNum, ok) {
    var a = pickNum()
    var tokens = [a]
    var v = a
    for (var i = 0; i < 2; i++) {
      var op = coin() ? '+' : '−'
      var b = pickNum()
      var nv = op === '+' ? v + b : v - b
      if (nv <= 0 || nv > cap || b === 0) return null /* 中间、最后得 0 的（8 − 8 + 5）也不出 */
      if (ok && !ok(v, op, b)) return null
      /* 一加一减抵消的（5 + 4 − 4、8 − 3 + 3、5 + 1 − 5）算不上两步 */
      if (i === 1 && tokens[1] !== op && (b === tokens[2] || (op === '−' && b === a))) return null
      tokens.push(op, b)
      v = nv
    }
    return { tokens: tokens, answer: v, remainder: 0, blank: 'ans', key: tokens.join(' ') }
  }
  /* 乘加、乘减：a × b ± c，先乘后加减（从左往右算正好对）；c 不超过 40，得数在 1～100 */
  function mulAdd(max) {
    var a = ri(2, max)
    var b = ri(2, max)
    var p = a * b
    var c = coin() ? ri(1, 9) : ri(10, 40)
    if (coin()) return p + c <= 100 ? { tokens: [a, '×', b, '+', c], answer: p + c, remainder: 0, blank: 'ans', key: [a, '×', b, '+', c].join(' ') } : null
    return c < p ? { tokens: [a, '×', b, '−', c], answer: p - c, remainder: 0, blank: 'ans', key: [a, '×', b, '−', c].join(' ') } : null
  }
  function noCarryStep(v, op, b) { return op === '+' ? !carry(v, b) : !borrow(v, b) }

  /*
   * 题型表：id → [给家长看的名字, 所属（加减 as / 乘法 mul / 除法 div）, 出一道题（不合格返回 null，外面重试）]
   * 送分题（+0、−0、×1、÷1、自己减自己）一律不出。
   */
  var TAGS = {
    add5: ['5 以内加法', 'as', function () { var s = ri(2, 5); var a = ri(1, s - 1); return add(a, s - a) }],
    sub5: ['5 以内减法', 'as', function () { var a = ri(2, 5); return sub(a, ri(1, a - 1)) }],
    add10: ['10 以内加法', 'as', function () { var s = ri(3, 10); var a = ri(1, s - 1); return add(a, s - a) }],
    sub10: ['10 以内减法', 'as', function () { var a = ri(3, 10); return sub(a, ri(1, a - 1)) }],
    chain10: ['10 以内连加连减', 'as', function () { return chain(10, function () { return ri(1, 9) }) }],
    add20n: ['十几加几（不进位）', 'as', function () {
      var a = ri(10, 18)
      var b = ri(1, 9 - (a % 10) || 9)
      if (a % 10 + b > 9) return null
      return coin() ? add(a, b) : add(b, a)
    }],
    sub20n: ['十几减几（不退位）', 'as', function () {
      var a = ri(11, 19)
      return coin() || a % 10 === 0 ? sub(a, 10) : sub(a, ri(1, a % 10))
    }],
    chain20n: ['20 以内连加连减（不进位不退位）', 'as', function () {
      return chain(20, function () { return ri(1, 10) }, noCarryStep)
    }],
    add20c: ['20 以内进位加法', 'as', function () {
      var a = ri(2, 9)
      var b = ri(Math.max(2, 11 - a), 9)
      return add(a, b)
    }],
    sub20b: ['20 以内退位减法', 'as', function () {
      var a = ri(11, 18)
      var b = ri(a % 10 + 1, 9)
      return b < 2 ? null : sub(a, b)
    }],
    chain20: ['20 以内连加连减', 'as', function () { return chain(20, function () { return ri(2, 9) }) }],
    tens1: ['整十加一位数和相应的减法', 'as', function () {
      var t = tens()
      var o = ri(1, 9)
      var k = ri(0, 3)
      return k === 0 ? add(t, o) : k === 1 ? add(o, t) : k === 2 ? sub(t + o, o) : sub(t + o, t)
    }],
    tens: ['整十加减整十', 'as', function () {
      var a = tens()
      var b = tens()
      if (coin()) return a + b <= 100 ? add(a, b) : null
      return a > b ? sub(a, b) : null
    }],
    add100n: ['两位数加一位数、整十（不进位）', 'as', function () {
      var a = twoDigit()
      if (coin()) {
        var b = ri(1, 9)
        return a % 10 + b <= 9 ? (coin() ? add(a, b) : add(b, a)) : null
      }
      var t = tens()
      return a + t <= 99 ? (coin() ? add(a, t) : add(t, a)) : null
    }],
    sub100n: ['两位数减一位数、整十（不退位）', 'as', function () {
      var a = twoDigit()
      if (coin()) return a % 10 >= 2 ? sub(a, ri(1, a % 10)) : null
      var t = tens()
      return t < a ? sub(a, t) : null
    }],
    add2d: ['两位数加两位数（不进位）', 'as', function () {
      var a = twoDigit()
      var b = twoDigit()
      return a + b <= 99 && !carry(a, b) ? add(a, b) : null
    }],
    sub2d: ['两位数减两位数（不退位）', 'as', function () {
      var a = twoDigit()
      var b = twoDigit()
      return a > b && !borrow(a, b) ? sub(a, b) : null
    }],
    add100c: ['两位数加一位数（进位）', 'as', function () {
      var a = twoDigit()
      var b = ri(2, 9)
      return a % 10 + b >= 10 && a + b <= 100 ? (coin() ? add(a, b) : add(b, a)) : null
    }],
    sub100b: ['两位数减一位数（退位）', 'as', function () {
      var a = ri(20, 99)
      var b = ri(2, 9)
      return a % 10 < b ? sub(a, b) : null
    }],
    add2dc: ['两位数加两位数（进位）', 'as', function () {
      var a = twoDigit()
      var b = twoDigit()
      return a + b <= 100 && carry(a, b) ? add(a, b) : null
    }],
    sub2db: ['两位数减两位数（退位）', 'as', function () {
      var a = ri(20, 99)
      var b = twoDigit()
      return a > b && borrow(a, b) ? sub(a, b) : null
    }],
    chain100: ['100 以内连加连减', 'as', function () {
      return chain(100, function () { return coin() ? ri(2, 9) : twoDigit() })
    }],
    /* 北师大二下第六单元：整百、整十加减（360 + 400、340 − 90）和三位数加减（课本列竖式，题目范围就是这些） */
    h100: ['整百、整十加减（1000 以内）', 'as', function () {
      var k = ri(0, 2)
      var a, b
      if (k === 0) { a = ri(1, 9) * 100; b = ri(1, 9) * 100 }
      else {
        a = ri(11, 99) * 10
        if (a % 100 === 0) return null
        b = k === 1 ? ri(1, 9) * 100 : ri(1, 9) * 10
      }
      if (coin()) return a + b <= 1000 ? (coin() || k === 0 ? add(a, b) : add(b, a)) : null
      return a > b ? sub(a, b) : null
    }],
    add3d: ['三位数加法（和在 1000 以内）', 'as', function () {
      var a = ri(101, 899)
      var b = coin() ? ri(101, 899) : ri(11, 99)
      if (a % 10 === 0 || b % 10 === 0 || a + b >= 1000) return null
      return coin() ? add(a, b) : add(b, a)
    }],
    sub3d: ['三位数减法', 'as', function () {
      var a = coin() ? ri(2, 9) * 100 : ri(201, 999)
      var b = coin() ? ri(101, a - 1) : ri(11, 99)
      if (b % 10 === 0 || b >= a || (a % 100 !== 0 && a % 10 === 0)) return null
      return sub(a, b)
    }],
    /* 人教二下第三单元：整十、整百、整千加减（180 + 50、1500 − 600、3000 + 6000）；第四单元：三位数加减，和可以过千（459 + 635、1000 − 439） */
    h10k: ['整十、整百、整千加减（万以内）', 'as', function () {
      var k = ri(0, 2)
      var unit = [10, 100, 1000][k]
      var a = k === 0 ? ri(11, 99) * 10 : ri(1, 9) * unit
      var b = ri(1, 9) * unit
      if (k === 0 && a % 100 === 0) return null
      if (coin()) return a + b <= 10000 ? add(a, b) : null
      var s = a + b /* 减法照课本「1500 − 600」：从和里减回去 */
      return k === 2 && a === b ? null : sub(k === 2 ? Math.max(a, b) : s, k === 2 ? Math.min(a, b) : b)
    }],
    addW: ['三位数加法（和可以过千）', 'as', function () {
      var a = ri(101, 999)
      var b = rnd() < 0.75 ? ri(101, 999) : ri(11, 99)
      if (a % 10 === 0 || b % 10 === 0) return null
      return coin() ? add(a, b) : add(b, a)
    }],
    subW: ['三位数减法（含整百、1000 减几）', 'as', function () {
      var k = ri(0, 3)
      var a = k === 0 ? 1000 : k === 1 ? ri(2, 9) * 100 : ri(201, 999)
      var b = rnd() < 0.75 ? ri(101, a - 1) : ri(11, 99)
      if (b % 10 === 0 || b >= a || (k > 1 && a % 10 === 0)) return null
      return sub(a, b)
    }],
    mulP20: ['乘法（积在 20 以内）', 'mul', function () { var a = ri(2, 9); var b = ri(2, 9); return a * b <= 20 ? mul(a, b) : null }],
    mulP50: ['乘法（积在 50 以内）', 'mul', function () { var a = ri(2, 9); var b = ri(2, 9); return a * b <= 50 ? mul(a, b) : null }],
    mulTable: ['表内乘法（九九乘法表）', 'mul', function () { return mul(ri(2, 9), ri(2, 9)) }],
    mulTens: ['整十数乘一位数', 'mul', function () { var t = tens(); var b = ri(2, 9); return coin() ? mul(t, b) : mul(b, t) }],
    mul2x1: ['两位数乘一位数', 'mul', function () { var a = twoDigit(); var b = ri(2, 9); return a * b <= 200 ? mul(a, b) : null }],
    /* 2026-11-28 站长加：两位数乘两位数。20 以内 = 11～19 互乘（10、20 这种整十不出）；100 以内 = 11～99，两个都是整十的不出 */
    mul2x2s: ['两位数乘两位数（20 以内的数）', 'mul', function () { return mul(ri(11, 19), ri(11, 19)) }],
    mul2x2: ['两位数乘两位数（100 以内的数）', 'mul', function () {
      var a = ri(11, 99)
      var b = ri(11, 99)
      return a % 10 === 0 && b % 10 === 0 ? null : mul(a, b)
    }],
    /* 二年级（2026-11-30）：北师大二上先学 1～5 的口诀（第四单元）、用它求商（第五单元），再学 6～9（第七单元） */
    mulT5: ['1～5 的乘法口诀', 'mul', function () {
      var a = ri(1, 5)
      var b = ri(1, 9)
      if (a === 1 && b === 1) return null
      return coin() ? mul(a, b) : mul(b, a)
    }],
    divT5: ['用 1～5 的口诀求商', 'div', function () {
      var a = ri(2, 5)
      var b = ri(1, 9)
      return coin() ? div(a * b, a) : div(a * b, b)
    }],
    /* 人教二上（2024 版）：1～6 的表内乘法（第二单元，6 的口诀只到六六三十六）、用它求商（第三单元）；
       乘加、乘减（3 × 4 − 1、5 × 4 + 30）课本每个口诀单元都有口算练习 */
    mulT6: ['1～6 的表内乘法', 'mul', function () {
      var a = ri(2, 6) /* × 1 是送分题，不出 */
      var b = ri(2, 6)
      return coin() ? mul(a, b) : mul(b, a)
    }],
    divT6: ['用 1～6 的口诀求商', 'div', function () {
      var a = ri(2, 6)
      var b = ri(2, 6) /* ÷ 1、自己除自己是送分题，不出 */
      return coin() ? div(a * b, a) : div(a * b, b)
    }],
    mulAdd6: ['乘加、乘减（1～6 的口诀）', 'mul', function () { return mulAdd(6) }],
    mulAdd: ['乘加、乘减', 'mul', function () { return mulAdd(9) }],
    /* 北师大二下：有余数的除法（第三单元）；答案写成「商……余数」（js/render.js 认 remainder） */
    divRem: ['有余数的除法', 'div', function () {
      var b = ri(2, 9)
      var k = ri(1, 9)
      var r = ri(1, b - 1)
      var o = q(b * k + r, '÷', b, k)
      o.remainder = r
      return o
    }],
    divP20: ['除法（被除数在 20 以内）', 'div', function () { var d = ri(2, 9); var k = ri(2, 9); return d * k <= 20 ? div(d * k, d) : null }],
    divP50: ['除法（被除数在 50 以内）', 'div', function () { var d = ri(2, 9); var k = ri(2, 9); return d * k <= 50 ? div(d * k, d) : null }],
    divTable: ['表内除法', 'div', function () { var d = ri(2, 9); return div(d * ri(2, 9), d) }],
    divTens: ['整十数除以一位数', 'div', function () {
      var n = ri(2, 9) * 10
      var d = ri(2, 9)
      return n % d === 0 && n / d >= 10 ? div(n, d) : null
    }],
    div2x1: ['两位数除以一位数', 'div', function () {
      var d = ri(2, 9)
      var k = ri(10, 49)
      var n = d * k
      return n <= 99 && (n % 10 !== 0 || k % 10 !== 0) ? div(n, d) : null
    }]
  }
  var ORDER = Object.keys(TAGS)
  var GROUP_LABEL = { as: '加减', mul: '乘法', div: '除法' }

  function tagLabel(id) { return TAGS[id] ? TAGS[id][0] : id }
  function tagGroup(id) { return TAGS[id] ? TAGS[id][1] : '' }
  function isChain(id) { return /^chain/.test(id) }

  /* ---------- 教材 ---------- */

  var BOOKS = {
    bsd1a: { name: '北师大版一年级上册', short: '北师大一上', units: [
      ['我上学啦', []],
      ['第一单元 生活中的数', []],
      ['第二单元 5 以内数加与减', ['add5', 'sub5']],
      ['第三单元 整理与分类', []],
      ['第四单元 10 以内数加与减', ['add10', 'sub10', 'chain10']],
      ['第五单元 有趣的立体图形', []]
    ] },
    bsd1b: { name: '北师大版一年级下册', short: '北师大一下', prev: 'bsd1a', units: [
      ['第一单元 20 以内数与加法', ['add20n', 'add20c']],
      ['第二单元 图形大变身（一）', []],
      ['第三单元 20 以内数与减法', ['sub20n', 'sub20b']],
      ['第四单元 100 以内数的认识', ['tens1']],
      ['第五单元 100 以内数加与减（一）', ['tens', 'add100n', 'sub100n', 'add2d', 'sub2d']],
      ['第六单元 有趣的平面图形（一）', []]
    ] },
    /* 北师大二上：智慧教育平台 2025 年 7 月第 1 版（2026 年 7 月印）课本页面图片，逐页文字识别后对着每单元的算式定。
       第一单元起列竖式（两位数加减两位数进位退位、加减一位数进位退位）；第三单元学乘法的意思（连加改写，不出口算）；
       第八单元用 6～9 的口诀求商，「括号里最大能填几」不出。
       drop：二年级不再出的一年级题型（太容易，混进来浪费题量） */
    bsd2a: { name: '北师大版二年级上册', short: '北师大二上', prev: 'bsd1b', drop: ['add5', 'sub5', 'add10', 'sub10', 'chain10', 'add20n', 'sub20n', 'tens1'], units: [
      ['第一单元 100 以内数加与减（二）', ['add100c', 'sub100b', 'add2dc', 'sub2db']],
      ['数学好玩 猜数游戏', []],
      ['第二单元 测量（一）', []],
      ['第三单元 数一数与乘法', []],
      ['第四单元 乘法口诀（一）', ['mulT5']],
      ['综合实践 画校园路线图', []],
      ['第五单元 分一分与除法', ['divT5']],
      ['第六单元 图形的运动（一）', []],
      ['第七单元 乘法口诀（二）', ['mulTable']],
      ['第八单元 乘除法的应用（一）', ['divTable']],
      ['综合实践 参加欢乐购物活动', []],
      ['总复习', []]
    ] },
    /* 北师大二下：同一平台课本页面图片逐页识别。第一单元连加连减、加减混合；第三单元有余数的除法；
       第四单元认识万以内的数（拆数，不出口算）；第六单元整百整十加减、三位数加减（竖式） */
    bsd2b: { name: '北师大版二年级下册', short: '北师大二下', prev: 'bsd2a', drop: ['tens', 'add100n', 'sub100n', 'add2d', 'sub2d'], units: [
      ['第一单元 100 以内数加与减（三）', ['chain100']],
      ['第二单元 图形大变身（二）', []],
      ['第三单元 除法的应用', ['divRem']],
      ['综合实践 参加趣味运动会', []],
      ['第四单元 生活中的大数', []],
      ['第五单元 有趣的平面图形（二）', []],
      ['数学好玩 有趣的推理', []],
      ['第六单元 大数加与减（一）', ['h100', 'add3d', 'sub3d']],
      ['第七单元 分类', []],
      ['综合实践 发现身体上的尺子', []],
      ['总复习', []]
    ] },
    rj1a: { name: '人教版一年级上册', short: '人教一上', units: [
      ['数学游戏', []],
      ['第一单元 5 以内数的认识和加、减法', ['add5', 'sub5']],
      ['第二单元 6～10 的认识和加、减法', ['add10', 'sub10', 'chain10']],
      ['第三单元 认识立体图形', []],
      ['第四单元 11～20 的认识', ['add20n', 'sub20n', 'chain20n']],
      ['第五单元 20 以内的进位加法', ['add20c']],
      ['第六单元 复习与关联', []]
    ] },
    rj1b: { name: '人教版一年级下册', short: '人教一下', prev: 'rj1a', units: [
      ['第一单元 认识平面图形', []],
      ['第二单元 20 以内的退位减法', ['sub20b', 'chain20']],
      ['第三单元 100 以内数的认识', ['tens1', 'tens']],
      ['第四单元 100 以内的口算加、减法', ['add100n', 'sub100n', 'add100c', 'sub100b', 'add2d', 'sub2d']],
      ['第五单元 100 以内的笔算加、减法', ['add2dc', 'sub2db', 'chain100']],
      ['第六单元 数量间的加减关系', []],
      ['欢乐购物街', []],
      ['第七单元 复习与关联', []]
    ] },
    /* 人教二上（2024 年 7 月第 1 版，智慧教育平台课本页面图片逐页识别，2026-12-01）：两位数加减一年级下册已学完，
       这一册的口算只有表内乘除。第二单元 1～6 的口诀（两个乘数都不超过 6）和乘加乘减；第三单元用它求商；
       第五单元 7～9 的口诀、表内除法、乘加乘减。「校园小导游」「身体上的尺子」是主题活动。 */
    rj2a: { name: '人教版二年级上册', short: '人教二上', prev: 'rj1b', drop: ['add5', 'sub5', 'add10', 'sub10', 'chain10', 'add20n', 'sub20n', 'chain20n', 'tens1'], units: [
      ['第一单元 分类与整理', []],
      ['第二单元 1～6 的表内乘法', ['mulT6', 'mulAdd6']],
      ['第三单元 1～6 的表内除法', ['divT6']],
      ['校园小导游', []],
      ['第四单元 厘米和米', []],
      ['身体上的尺子', []],
      ['第五单元 7～9 的表内乘、除法', ['mulTable', 'divTable', 'mulAdd']],
      ['第六单元 复习与关联', []]
    ] },
    /* 人教二下：第一单元有余数的除法；第三单元整十、整百、整千加减；第四单元三位数加减（课本列竖式，和可以过千）。
       「时间在哪里」「数学连环画」是主题活动。 */
    rj2b: { name: '人教版二年级下册', short: '人教二下', prev: 'rj2a', drop: ['tens', 'add100n', 'sub100n', 'add2d', 'sub2d', 'mulT6', 'divT6', 'mulAdd6'], units: [
      ['时间在哪里', []],
      ['第一单元 有余数的除法', ['divRem']],
      ['第二单元 数量间的乘除关系', []],
      ['第三单元 万以内数的认识', ['h10k']],
      ['第四单元 万以内的加法和减法', ['addW', 'subW']],
      ['数学连环画', []],
      ['第五单元 复习与关联', []]
    ] }
  }
  var BOOK_ORDER = ['rj1a', 'rj1b', 'bsd1a', 'bsd1b', 'rj2a', 'rj2b', 'bsd2a', 'bsd2b']

  function uniq(arr) {
    var seen = {}
    return arr.filter(function (x) { if (seen[x]) return false; seen[x] = true; return true })
  }

  /* 学到这一册第 unit 个单元（下标从 0 起）时学过的全部题型：本册前面各单元 + 上一册整册 */
  function learnedTags(book, unit) {
    var b = BOOKS[book]
    if (!b) return []
    var out = []
    if (b.prev) out = out.concat(learnedTags(b.prev, BOOKS[b.prev].units.length - 1))
    b.units.slice(0, unit + 1).forEach(function (u) { out = out.concat(u[1]) })
    var drop = b.drop || []
    return uniq(out).filter(function (t) { return drop.indexOf(t) < 0 })
  }

  /*
   * 按教材的权重：学到的这个单元有算式 → 它的题型合占六成，之前学过的合占四成；
   * 这个单元没有算式（图形、整理复习）→ 学过的一视同仁。一个都没学过 → 空（界面上提示）。
   */
  function bookWeights(book, unit) {
    var b = BOOKS[book]
    if (!b) return {}
    unit = Math.max(0, Math.min(b.units.length - 1, unit | 0))
    var cur = b.units[unit][1]
    var all = learnedTags(book, unit)
    var before = all.filter(function (t) { return cur.indexOf(t) < 0 })
    var w = {}
    /* 二年级起（有 drop 的册）：之前学过的四成里，本册前面单元占两成半、以前各册占一成半——
       不然学到第八单元时，几个星期前刚学的口诀和十几种一年级题型平分，一张纸只轮到一两道 */
    var mine = []
    if (b.drop) b.units.slice(0, unit).forEach(function (u) { mine = mine.concat(u[1]) })
    var fresh = before.filter(function (t) { return mine.indexOf(t) >= 0 })
    var old = before.filter(function (t) { return mine.indexOf(t) < 0 })
    if (cur.length && fresh.length && old.length) {
      cur.forEach(function (t) { w[t] = 0.6 / cur.length })
      fresh.forEach(function (t) { w[t] = 0.25 / fresh.length })
      old.forEach(function (t) { w[t] = 0.15 / old.length })
    } else if (cur.length && before.length) {
      cur.forEach(function (t) { w[t] = 0.6 / cur.length })
      before.forEach(function (t) { w[t] = 0.4 / before.length })
    } else {
      all.forEach(function (t) { w[t] = 1 / all.length })
    }
    return w
  }

  /* ---------- 难度预设 ---------- */

  var LEVELS = {
    as: [
      ['10 以内加减', ['add10', 'sub10']],
      ['20 以内不进位不退位', ['add20n', 'sub20n']],
      ['20 以内进位退位', ['add20c', 'sub20b']],
      ['100 以内不进位不退位', ['tens1', 'tens', 'add100n', 'sub100n', 'add2d', 'sub2d']],
      ['100 以内进位退位', ['add100c', 'sub100b', 'add2dc', 'sub2db']]
    ],
    mul: [
      ['积在 20 以内', ['mulP20']],
      ['积在 50 以内', ['mulP50']],
      ['九九乘法表', ['mulTable']],
      ['整十数乘一位数', ['mulTens']],
      ['两位数乘一位数', ['mul2x1']]
    ],
    div: [
      ['被除数在 20 以内', ['divP20']],
      ['被除数在 50 以内', ['divP50']],
      ['表内除法', ['divTable']],
      ['整十数除以一位数', ['divTens']],
      ['两位数除以一位数', ['div2x1']]
    ]
  }
  /* 「两步」开关：加减各级换成同范围的连加连减（约一半的题） */
  var LEVEL_CHAIN = ['chain10', 'chain20n', 'chain20', 'chain100', 'chain100']

  /* 预设 id：as3 = 加减 3 级 */
  function levelId(group, n) { return group + n }
  function parseLevel(id) {
    var m = /^(as|mul|div)([1-5])$/.exec(String(id || ''))
    return m ? { group: m[1], n: Number(m[2]) } : null
  }
  function levelName(id) {
    var l = parseLevel(id)
    return l ? GROUP_LABEL[l.group] + ' ' + l.n + ' 级 · ' + LEVELS[l.group][l.n - 1][0] : ''
  }
  function levelPlan(id, chainOn) {
    var l = parseLevel(id)
    if (!l) return null
    var tags = LEVELS[l.group][l.n - 1][1].slice()
    if (chainOn && l.group === 'as') tags.push(LEVEL_CHAIN[l.n - 1])
    return { tags: tags }
  }

  /* 题型列表 → 均分权重；带连加连减时它合占一半（「两步」开关的意思） */
  function evenWeights(tags) {
    var w = {}
    var list = uniq(tags.filter(function (t) { return TAGS[t] }))
    var chains = list.filter(isChain)
    var plain = list.filter(function (t) { return !isChain(t) })
    if (chains.length && plain.length) {
      chains.forEach(function (t) { w[t] = 0.5 / chains.length })
      plain.forEach(function (t) { w[t] = 0.5 / plain.length })
    } else {
      list.forEach(function (t) { w[t] = 1 / list.length })
    }
    return w
  }

  /* ---------- 出题 ---------- */

  /* 按权重把 count 道题分给各题型：先按比例取整，余下的按小数部分大小补（同分随种子） */
  function allocate(weights, count) {
    var ids = Object.keys(weights).filter(function (k) { return weights[k] > 0 })
    var total = ids.reduce(function (s, k) { return s + weights[k] }, 0)
    var out = {}
    if (!ids.length || !total) return out
    var left = count
    var rest = ids.map(function (k) {
      var exact = (weights[k] / total) * count
      out[k] = Math.floor(exact)
      left -= out[k]
      return { k: k, f: exact - out[k] + rnd() * 1e-6 }
    }).sort(function (a, b) { return b.f - a.f })
    for (var i = 0; left > 0; i = (i + 1) % rest.length, left--) out[rest[i].k]++
    return out
  }

  /* 上一张点过的错题（题面 key）原样再出：「a 运算 b」和三个数的连加连减 */
  function mustQuestion(key) {
    var t = String(key).split(' ')
    if (t.length === 5) {
      var n = [Number(t[0]), Number(t[2]), Number(t[4])]
      if (!n.every(function (x) { return x >= 0 && x === Math.floor(x) })) return null
      if (!/^[+−]$/.test(t[1]) || !/^[+−]$/.test(t[3])) return null
      var v1 = t[1] === '+' ? n[0] + n[1] : n[0] - n[1]
      var v2 = t[3] === '+' ? v1 + n[2] : v1 - n[2]
      if (v1 < 0 || v2 < 0) return null
      var tk = [n[0], t[1], n[1], t[3], n[2]]
      return { tokens: tk, answer: v2, remainder: 0, blank: 'ans', key: tk.join(' ') }
    }
    if (t.length !== 3) return null
    var a = Number(t[0])
    var b = Number(t[2])
    if (!(a >= 0) || !(b >= 0) || a !== Math.floor(a) || b !== Math.floor(b)) return null
    var op = t[1]
    if (op === '+') return add(a, b)
    if (op === '−') return a >= b ? sub(a, b) : null
    if (op === '×') return mul(a, b)
    if (op === '÷') {
      if (!(b > 0)) return null
      if (a % b === 0) return div(a, b)
      var o = q(a, '÷', b, Math.floor(a / b)) /* 有余数的除法（二下）：错题原样再出 */
      o.remainder = a % b
      return o
    }
    return null
  }

  /*
   * 今天页「重新生成」（2026-12-23 站长定：只换题，不换知识点）：排好的复习错题换成同一类的新题。
   * 同一类 = 算法一样、进不进位（退不退位）一样、几位数一样、得数在同一个范围里。
   * 先从这张纸在出的题型（opts.weights）里找，找不到再从全部题型里找；实在没有（或认不出的题）就留原题。
   */
  var BANDS = [5, 10, 20, 100, 1000]
  function kindOf(x) {
    var t = x.tokens
    var ops = t.filter(function (v) { return typeof v === 'string' })
    var nums = t.filter(function (v) { return typeof v === 'number' })
    var top = ops[0] === '÷' || ops[0] === '−' ? nums[0] : x.answer
    var shape = nums.map(function (v) { return String(v).length + (v >= 10 && v % 10 === 0 ? 'z' : '') })
    if (ops.length === 1 && (ops[0] === '+' || ops[0] === '×')) shape.sort()
    if (ops.length > 1) shape = [Math.max.apply(null, nums) >= 10 ? 2 : 1]
    var hard = ops.length === 1 ? (ops[0] === '+' ? carry(nums[0], nums[1]) : ops[0] === '−' ? borrow(nums[0], nums[1]) : !!x.remainder) : /[×÷]/.test(ops.join(''))
    return [ops.length === 1 ? ops[0] : 'chain', hard, BANDS.filter(function (b) { return top > b }).length, shape.join()].join('|')
  }
  function likeKeys(keys, opts) {
    rnd = makeRandom(opts.seed)
    var weights = opts.weights || {}
    var ids = ORDER.filter(function (t) { return weights[t] > 0 }).concat(ORDER.filter(function (t) { return !(weights[t] > 0) }))
    var used = {}
    keys.forEach(function (k) { used[k] = 1 })
    return keys.map(function (k) {
      var x = mustQuestion(k)
      if (!x) return k
      var want = kindOf(x)
      for (var i = 0; i < ids.length; i++) {
        for (var n = 0, hit = 0; n < 200; n++) {
          var y = TAGS[ids[i]][2]()
          if (!y || kindOf(y) !== want) { if (n > 60 && !hit) break; continue }
          hit++
          if (!used[y.key]) { used[y.key] = 1; return y.key }
        }
      }
      return k
    })
  }

  /*
   * opts：{ weights, count, seed, blankMid, mustInclude }
   * planSeed：各题型出几道由它定（今天页重新生成时不变，只换题）；不给就跟着 seed。
   * blankMid：「空在中间」——两数一算的题约一半挖掉一个数（填加数、减数、因数……），连加连减只挖结果。
   * 返回 { questions, shortfall }，题目对象同 generator.js。
   */
  function generate(opts) {
    rnd = opts.seed ? makeRandom(opts.seed) : Math.random
    var count = Math.max(1, opts.count | 0)
    var seen = {}
    var musts = []
    var mustMax = opts.mustMax == null ? Infinity : opts.mustMax /* 最多放几道错题（见 generator.js 同名参数） */
    ;(opts.mustInclude || []).forEach(function (k) {
      if (musts.length >= mustMax) return
      var m = mustQuestion(k)
      if (m && !seen[m.key]) { seen[m.key] = true; musts.push(m) }
    })
    if (opts.planSeed) rnd = makeRandom(opts.planSeed)
    var plan = allocate(opts.weights || {}, Math.max(0, count - musts.length))
    if (opts.planSeed) rnd = makeRandom(opts.seed)
    var list = []
    Object.keys(plan).forEach(function (id) {
      var gen = TAGS[id] && TAGS[id][2]
      var need = plan[id]
      var cap = need * 60 + 400
      for (var tries = 0; need > 0 && tries < cap; tries++) {
        var x = gen()
        if (!x || seen[x.key]) continue
        seen[x.key] = true
        list.push(x)
        need--
      }
      /* 题库太小（5 以内加法只有 10 道）：允许重复，凑满一张纸 */
      for (tries = 0; need > 0 && tries < cap; tries++) {
        var y = gen()
        if (!y) continue
        list.push(y)
        need--
      }
    })
    /* 打乱（随种子固定），错题散插进去 */
    for (var i = list.length - 1; i > 0; i--) {
      var j = ri(0, i)
      var t = list[i]; list[i] = list[j]; list[j] = t
    }
    /* 重复的题别挨着 */
    for (var k = 1; k < list.length; k++) {
      if (list[k].key !== list[k - 1].key) continue
      for (var z = k + 1; z < list.length; z++) {
        if (list[z].key !== list[k - 1].key && (z + 1 >= list.length || list[z + 1].key !== list[k].key)) {
          var tmp = list[k]; list[k] = list[z]; list[z] = tmp
          break
        }
      }
    }
    musts.forEach(function (m) { list.splice(ri(0, list.length), 0, m) })
    if (opts.blankMid) {
      list = list.map(function (x) {
        if (x.tokens.length !== 3 || !coin()) return x
        return Object.assign({}, x, { blank: coin() ? 0 : 2 })
      })
    }
    return { questions: list, shortfall: count - list.length }
  }

  root.SumSum = root.SumSum || {}
  root.SumSum.kousuanTags = {
    TAGS: TAGS,
    ORDER: ORDER,
    GROUP_LABEL: GROUP_LABEL,
    BOOKS: BOOKS,
    BOOK_ORDER: BOOK_ORDER,
    LEVELS: LEVELS,
    tagLabel: tagLabel,
    tagGroup: tagGroup,
    isChain: isChain,
    learnedTags: learnedTags,
    bookWeights: bookWeights,
    levelId: levelId,
    parseLevel: parseLevel,
    levelName: levelName,
    levelPlan: levelPlan,
    evenWeights: evenWeights,
    allocate: function (w, n, seed) { rnd = seed ? makeRandom(seed) : Math.random; return allocate(w, n) },
    generate: generate,
    mustQuestion: mustQuestion,
    likeKeys: likeKeys,
    _carry: carry,
    _borrow: borrow
  }
})(typeof window !== 'undefined' ? window : globalThis)
