/**
 * 数学知识点闪卡（2026-11-28）：一张卡一个知识点，按课本单元排，另按孩子口算的错题挑卡。
 *
 *   at：在哪些课本的哪个单元教（'rj1a:5' = 人教一上下标 5 的单元，单元表见 js/kousuan-tags.js BOOKS）。
 *       内容只用到这个单元为止学过的东西（不超纲），单元是对着 2024 新版课本图片核过的。
 *   front / back：默认的例子。back.how 是「方法」（一步一步怎么算），rhyme 是口诀。
 *   make(q)：可选。孩子最近做错的一道口算题 q → 用这道题当例子的正面和背面（算式、拆数步骤都由程序算，不手写）。
 *
 * skillOf(key)：一道口算题（题面 key，如 '13 − 9'、'5 + 3 − 2'、'6 × 7'）→ 对应哪张卡；没有卡的（如两位数乘法）返回 null。
 * pick(opts)：一页挑哪些卡：错题对应的卡先放（最多半页）→ 这个单元的卡 → 剩下的错题卡 → 前面单元的卡轮着补满。
 * 纸样复用 js/pinyin-flash.js 的 sheets（对折卡，一页 6 张或 4 张）。tools/check-math-cards.js 校验。
 */
;(function (root) {
  'use strict'

  function T() { return root.SumSum.kousuanTags }

  function card(id, at, title, front, back, make) {
    return { id: id, at: at, title: title, front: front, back: back, make: make || null }
  }

  /* ---------- 用孩子的错题当例子 ---------- */

  function sign(op) { return op === '+' ? '+' : '−' }
  function calc(a, op, b) { return op === '+' ? a + b : a - b }
  function expr(q) { return q.tokens.join(' ') + ' = ？' }

  /* 凑十法：两个一位数相加、满十 */
  function makeMake10(q) {
    if (q.op !== '+' || q.a > 9 || q.b > 9 || q.ans <= 10) return null
    var big = Math.max(q.a, q.b)
    var small = Math.min(q.a, q.b)
    var need = 10 - big
    var rest = small - need
    return {
      front: { big: expr(q), ask: big + ' 还差几就是 10？把 ' + small + ' 拆一拆。' },
      back: { big: String(q.ans), rhyme: '看大数，拆小数，凑成十，加剩下的。',
        how: small + ' 拆成 ' + need + ' 和 ' + rest + '：' + big + ' + ' + need + ' = 10，10 + ' + rest + ' = ' + q.ans,
        pitfall: '凑成 10 以后，别忘了加剩下的 ' + rest + '。' }
    }
  }

  /* 破十法：十几（或 20）减一位数、个位不够减 */
  function makeBreak10(q) {
    if (q.op !== '−' || q.a < 11 || q.a > 20 || q.b > 9 || q.a % 10 >= q.b) return null
    var u = q.a - 10
    var d = 10 - q.b
    return {
      front: { big: expr(q), ask: '个位 ' + (q.a % 10) + ' 不够减 ' + q.b + '，怎么办？' },
      back: { big: String(q.ans), rhyme: '十几拆成十和几，用十去减，再把几加上。',
        how: q.a + ' 拆成 10 和 ' + u + '：10 − ' + q.b + ' = ' + d + '，' + d + ' + ' + u + ' = ' + q.ans,
        pitfall: '最后一步是加 ' + u + '，不是减 ' + u + '。' }
    }
  }

  /* 十几加减几（不进位不退位） */
  function makeTeen(q) {
    var big = q.op === '+' ? Math.max(q.a, q.b) : q.a
    var small = q.op === '+' ? Math.min(q.a, q.b) : q.b
    if (big < 11 || big > 19 || small > 9 || small < 1) return null
    var u = big % 10
    var x = calc(u, q.op, small)
    if (x < 0 || x > 9) return null
    return {
      front: { big: expr(q), ask: big + ' 是 1 个十和 ' + u + ' 个一，' + small + ' 和哪一位' + (q.op === '+' ? '加' : '减') + '？' },
      back: { big: String(q.ans), rhyme: '十几' + (q.op === '+' ? '加' : '减') + '几：十不动，只算个位。',
        how: '个位 ' + u + ' ' + q.op + ' ' + small + ' = ' + x + '，10 + ' + x + ' = ' + q.ans,
        pitfall: '十位上的 1 不能丢。' }
    }
  }

  /* 两位数加一位数，个位满十（含十几加几得 20） */
  function makeAddC(q) {
    if (q.op !== '+') return null
    var big = Math.max(q.a, q.b)
    var small = Math.min(q.a, q.b)
    if (big < 10 || small > 9 || (big % 10) + small < 10) return null
    var u = big % 10
    var t = big - u
    var x = u + small
    return {
      front: { big: expr(q), ask: '个位 ' + u + ' + ' + small + ' 满十了，怎么算？' },
      back: { big: String(q.ans), rhyme: '个位满十，向十位进 1。',
        how: u + ' + ' + small + ' = ' + x + '，' + t + ' + ' + x + ' = ' + q.ans,
        pitfall: '得数是 ' + q.ans + '，不是 ' + (q.ans - 10) + '：进上去的 1 个十别丢。' }
    }
  }

  /* 两位数减一位数，个位不够减（被减数 21 以上） */
  function makeSubB(q) {
    if (q.op !== '−' || q.a < 21 || q.b > 9 || q.a % 10 >= q.b) return null
    var u = q.a % 10
    var hi = q.a - u - 10
    var lo = 10 + u
    var x = lo - q.b
    return {
      front: { big: expr(q), ask: '个位 ' + u + ' 不够减 ' + q.b + '，怎么办？' },
      back: { big: String(q.ans), rhyme: '个位不够减，从十位拿 1 个十。',
        how: q.a + ' 分成 ' + hi + ' 和 ' + lo + '：' + lo + ' − ' + q.b + ' = ' + x + '，' + hi + ' + ' + x + ' = ' + q.ans,
        pitfall: '十位被拿走了 1 个十：得 ' + q.ans + '，不是 ' + (q.ans + 10) + '。' }
    }
  }

  /* 两位数加减一位数或整十，不进位不退位 */
  function makeAddNc(q) {
    var big = q.op === '+' ? Math.max(q.a, q.b) : q.a
    var small = q.op === '+' ? Math.min(q.a, q.b) : q.b
    if (big < 10 || (big < 20 && small < 10)) return null
    var how
    if (small < 10) {
      var u = big % 10
      var x = calc(u, q.op, small)
      if (x < 0 || x > 9) return null
      how = '个位 ' + u + ' ' + q.op + ' ' + small + ' = ' + x + '，十位不变，得 ' + q.ans
    } else if (small % 10 === 0) {
      var t = Math.floor(big / 10)
      var y = calc(t, q.op, small / 10)
      if (y < 1 || y > 9) return null
      how = '十位 ' + t + ' ' + q.op + ' ' + (small / 10) + ' = ' + y + '，个位不变，得 ' + q.ans
    } else {
      return null
    }
    return {
      front: { big: expr(q), ask: small + ' 要和 ' + big + ' 的哪一位' + (q.op === '+' ? '加' : '减') + '？' },
      back: { big: String(q.ans), rhyme: '相同数位对齐：个位和个位算，十位和十位算。', how: how,
        pitfall: small < 10 ? small + ' 是 ' + small + ' 个一，只动个位。' : small + ' 是 ' + (small / 10) + ' 个十，只动十位。' }
    }
  }

  /* 整十加减整十 */
  function makeTens(q) {
    if (q.a % 10 || q.b % 10 || q.a < 10 || q.b < 10) return null
    var word = q.op === '+' ? '加' : '减'
    return {
      front: { big: expr(q), ask: '想一想：几个十' + word + '几个十？' },
      back: { big: String(q.ans), rhyme: '整十' + word + '整十，看成几个十来算。',
        how: (q.a / 10) + ' 个十 ' + q.op + ' ' + (q.b / 10) + ' 个十 = ' + (q.ans / 10) + ' 个十，就是 ' + q.ans,
        pitfall: '别忘了得数后面的 0。' }
    }
  }

  /* 整十和一位数：40 + 8、48 − 8、48 − 40 */
  function makeTensOne(q) {
    var how
    if (q.op === '+') {
      var t = Math.max(q.a, q.b)
      var d = Math.min(q.a, q.b)
      if (t % 10 || d > 9 || d < 1) return null
      how = (t / 10) + ' 个十和 ' + d + ' 个一合起来是 ' + q.ans
    } else if (q.a % 10 && q.b === q.a % 10) {
      how = q.a + ' 去掉 ' + q.b + ' 个一，剩 ' + q.ans
    } else if (q.a % 10 && q.b === q.a - (q.a % 10)) {
      how = q.a + ' 去掉 ' + (q.b / 10) + ' 个十，剩 ' + q.ans
    } else {
      return null
    }
    return {
      front: { big: expr(q), ask: '想一想：几个十和几个一？' },
      back: { big: String(q.ans), rhyme: '几个十和几个一，合起来就是几十几。', how: how,
        pitfall: '十和一不能直接相加：40 + 8 是 48，不是 12。' }
    }
  }

  /* 两位数加减两位数（竖式），进位退位都行 */
  function makeVertical(q) {
    if (q.a < 10 || q.b < 10 || q.a % 10 === 0 && q.b % 10 === 0) return null
    var u1 = q.a % 10
    var u2 = q.b % 10
    var t1 = Math.floor(q.a / 10)
    var t2 = Math.floor(q.b / 10)
    var how
    var pit
    if (q.op === '+') {
      var x = u1 + u2
      if (x >= 10) {
        how = '个位 ' + u1 + ' + ' + u2 + ' = ' + x + '，写 ' + (x - 10) + '，向十位进 1；十位 ' + t1 + ' + ' + t2 + ' + 1 = ' + (t1 + t2 + 1)
        pit = '别忘了加进上来的 1。'
      } else {
        how = '个位 ' + u1 + ' + ' + u2 + ' = ' + x + '，十位 ' + t1 + ' + ' + t2 + ' = ' + (t1 + t2)
        pit = '两个数的个位要对齐。'
      }
    } else if (u1 < u2) {
      how = '个位 ' + u1 + ' 减 ' + u2 + ' 不够减，从十位退 1：' + (u1 + 10) + ' − ' + u2 + ' = ' + (u1 + 10 - u2) +
        '；十位 ' + t1 + ' − 1 − ' + t2 + ' = ' + (t1 - 1 - t2)
      pit = '十位退了 1，要先减掉这个 1。'
    } else {
      how = '个位 ' + u1 + ' − ' + u2 + ' = ' + (u1 - u2) + '，十位 ' + t1 + ' − ' + t2 + ' = ' + (t1 - t2)
      pit = '两个数的个位要对齐。'
    }
    return {
      front: { big: expr(q), ask: pit === '两个数的个位要对齐。' ? '个位和个位算，十位和十位算：先算哪一位？' : '用竖式算：个位' + (q.op === '+' ? '满十了' : '不够减') + '，怎么办？' },
      back: { big: String(q.ans), rhyme: '相同数位对齐，从个位算起。', how: how, pitfall: pit }
    }
  }

  /* 连加连减 */
  function makeChain(q) {
    if (q.tokens.length !== 5) return null
    var a = q.tokens[0]
    var v1 = calc(a, q.tokens[1], q.tokens[2])
    return {
      front: { big: expr(q), ask: '三个数，先算哪两个？' },
      back: { big: String(q.ans), rhyme: '从左往右，一步一步算。',
        how: a + ' ' + q.tokens[1] + ' ' + q.tokens[2] + ' = ' + v1 + '，' + v1 + ' ' + q.tokens[3] + ' ' + q.tokens[4] + ' = ' + q.ans,
        pitfall: '先算前两个数，得数再和第三个数算。' }
    }
  }

  /* ---------- 乘除（二年级，2026-11-30） ---------- */

  var HAN = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九']
  /* 乘法口诀：小的数在前；积不满 10 用「得」，10 读一十（二五一十） */
  function koujue(a, b) {
    var x = Math.min(a, b)
    var y = Math.max(a, b)
    var p = x * y
    var t = Math.floor(p / 10)
    var u = p % 10
    var num = p < 10 ? '得' + HAN[p] : (t === 1 ? (p === 10 ? '一十' : '十') : HAN[t] + '十') + HAN[u]
    return HAN[x] + HAN[y] + num
  }

  /* 乘法：用孩子错的那道题，背面写口诀，再写怎么从上一句推出来 */
  function makeKj(q) {
    if (q.op !== '×' || q.a < 1 || q.a > 9 || q.b < 1 || q.b > 9) return null
    var f = Math.min(q.a, q.b)
    var g = Math.max(q.a, q.b)
    return {
      front: { big: expr(q), ask: '想哪一句口诀？' },
      back: { big: String(q.ans), rhyme: koujue(f, g) + '。',
        words: q.a === q.b ? q.a + ' 个 ' + q.a + ' 相加' : q.b + ' 个 ' + q.a + ' 相加，也是 ' + q.a + ' 个 ' + q.b + ' 相加',
        pitfall: g > 1 && g - 1 >= f ? '记不住时往前推：' + koujue(f, g - 1) + '，再加 1 个 ' + f + ' 就是 ' + q.ans + '。' : '交换两个乘数，积不变。' }
    }
  }

  /* 除法（没有余数）：想乘法口诀求商 */
  function makeDivKj(q) {
    if (q.op !== '÷' || q.rem || q.b < 1 || q.b > 9 || q.ans < 1 || q.ans > 9) return null
    return {
      front: { big: expr(q), ask: '想哪一句口诀？' },
      back: { big: String(q.ans), rhyme: koujue(q.b, q.ans) + '，所以 ' + q.a + ' ÷ ' + q.b + ' = ' + q.ans + '。',
        words: '想：' + q.b + ' 乘几得 ' + q.a + '？', pitfall: '用 ' + q.b + ' 去乘商，正好等于 ' + q.a + '，就算对了。' }
    }
  }

  /* 有余数的除法：想口诀找最大的商，再用被除数减 */
  function makeDivRem(q) {
    if (q.op !== '÷' || !q.rem || q.b < 2 || q.b > 9 || q.ans < 1 || q.ans > 9) return null
    var p = q.b * q.ans
    return {
      front: { big: expr(q), ask: '想哪一句口诀，商最大是几？' },
      back: { big: q.ans + '……' + q.rem, rhyme: '余数一定比除数小。',
        how: koujue(q.b, q.ans) + '，' + q.a + ' − ' + p + ' = ' + q.rem,
        pitfall: '再多 1 个 ' + q.b + ' 就是 ' + (p + q.b) + '，比 ' + q.a + ' 大，所以商是 ' + q.ans + '，不是 ' + (q.ans + 1) + '。' }
    }
  }

  /* 整百、整十加减（360 + 400、340 − 90）：看成几个十、几个百 */
  function makeH100(q) {
    if ((q.op !== '+' && q.op !== '−') || q.tokens.length !== 3 || q.a % 10 || q.b % 10 || q.ans % 10) return null
    var hund = q.a % 100 === 0 && q.b % 100 === 0
    var d = hund ? 100 : 10
    var w = hund ? ' 个百' : ' 个十'
    return {
      front: { big: expr(q), ask: '想一想：几' + w.trim() + q.op + '几' + w.trim() + '？' },
      back: { big: String(q.ans), rhyme: '整百、整十加减，看成几个百、几个十来算。',
        how: (q.a / d) + w + ' ' + q.op + ' ' + (q.b / d) + w + ' = ' + (q.ans / d) + w + '，就是 ' + q.ans,
        pitfall: '算完数一数得数后面的 0，别多也别少。' }
    }
  }

  /* 三位数加减（竖式）：一位一位写出来，进位、退位都写明 */
  var PLACE = ['个位', '十位', '百位', '千位']
  function makeV3(q) {
    if ((q.op !== '+' && q.op !== '−') || q.tokens.length !== 3) return null
    var a = q.a
    var b = q.b
    if (q.op === '−' && a < b) return null
    var n = String(Math.max(a, b, q.ans)).length
    var steps = []
    var carry = 0
    var any = false
    for (var i = 0; i < n; i++) {
      var x = Math.floor(a / Math.pow(10, i)) % 10
      var y = Math.floor(b / Math.pow(10, i)) % 10
      if (q.op === '+') {
        if (i >= String(Math.max(a, b)).length && !carry) break
        var sum = x + y + carry
        steps.push(PLACE[i] + ' ' + x + ' + ' + y + (carry ? ' + 1' : '') + ' = ' + sum + (sum >= 10 ? '，写 ' + (sum % 10) + ' 进 1' : ''))
        if (sum >= 10) any = true
        carry = sum >= 10 ? 1 : 0
      } else {
        if (i >= String(a).length) break
        var top = x - carry
        var lend = top < y
        if (lend) any = true
        if (lend) top += 10
        if (i === String(a).length - 1 && i > 0 && top === 0 && y === 0) break
        steps.push(PLACE[i] + (carry ? '（退了 1）' : ' ') + top + ' − ' + y + ' = ' + (top - y))
        carry = lend ? 1 : 0
      }
    }
    var plus = q.op === '+'
    return {
      front: { big: expr(q), ask: plus ? '竖式怎么写？从哪一位加起？' : '竖式怎么写？个位不够减怎么办？' },
      back: { big: String(q.ans), rhyme: plus ? '相同数位对齐，从个位加起；哪一位满十，就向前一位进 1。' : '相同数位对齐，从个位减起；哪一位不够减，就从前一位退 1 当十。',
        how: steps.join('；'),
        pitfall: plus ? (any ? '进上去的 1 别忘了加。' : '这道没有进位，数位对齐就不会错。') : (any ? '退了 1 的那一位，要先减掉这个 1 再算。' : '这道不用退位，数位对齐就不会错。') }
    }
  }

  /* ---------- 卡 ---------- */

  var CARDS = [
    card('position', ['rj1a:0', 'bsd1a:2'], '左右是相对的',
      { big: '小猫在小狗的左边', ask: '那小狗在小猫的哪一边？' },
      { big: '右边', rhyme: '你在我左边，我就在你右边：位置是相对的。',
        words: '上和下、前和后、左和右，都是一对一对的', pitfall: '面对面站着时，你的左手对着别人的右手。' }),

    card('compare', ['rj1a:1', 'bsd1a:1'], '比大小',
      { big: '5 ○ 8', ask: '圈里填 >、< 还是 =？' },
      { big: '5 < 8', rhyme: '开口朝着大的数，尖尖对着小的数。',
        words: '9 > 6　7 = 7　2 < 4', pitfall: '先看哪个数大，再让开口朝它。' }),
    card('ordinal', ['rj1a:1', 'bsd1a:1'], '第几和几个',
      { big: '第 3 个　3 个', ask: '这两个说法一样吗？' },
      { big: '不一样', rhyme: '「几个」是一共有多少，「第几」是排在哪一个。',
        words: '小明排第 3，他前面有 2 个人', pitfall: '数第几，先看从哪一边数起。' }),
    card('split5', ['rj1a:1', 'bsd1a:2'], '5 的分与合',
      { big: '5 = 2 + □', ask: '5 可以分成 2 和几？' },
      { big: '3', rhyme: '5 可以分成 1 和 4、2 和 3，倒过来也一样。',
        words: '5 = 1+4 = 2+3 = 3+2 = 4+1', pitfall: '倒过来说也要会：2 和 3 合起来是 5。' }),
    card('meaning', ['rj1a:1', 'bsd1a:2'], '加法还是减法',
      { big: '一共？还剩？', ask: '求「一共」用加法还是减法？求「还剩」呢？' },
      { big: '一共用 +，还剩用 −', rhyme: '合起来用加法，拿走一部分用减法。',
        words: '3 只又来 2 只，一共 3 + 2 = 5 只', pitfall: '先看问的是合起来，还是拿走以后。' }),
    card('zero', ['rj1a:1', 'bsd1a:2'], '有 0 的加减法',
      { big: '5 + 0　5 − 5', ask: '这两道各得几？' },
      { big: '5　0', rhyme: '加 0、减 0 不变，自己减自己得 0。',
        words: '0 + 3 = 3　4 − 0 = 4', pitfall: '5 − 0 还是 5，不是 0。' }),

    card('split69', ['rj1a:2', 'bsd1a:4'], '6～9 的分与合',
      { big: '8 = 5 + □', ask: '8 可以分成 5 和几？' },
      { big: '3', rhyme: '8 可以分成 1 和 7、2 和 6、3 和 5、4 和 4。',
        words: '7 = 3 + 4　9 = 6 + 3', pitfall: '按顺序一对一对说，就不会漏。' }),
    card('split10', ['rj1a:2', 'bsd1a:4'], '10 的分与合',
      { big: '10 = 3 + □', ask: '10 可以分成 3 和几？' },
      { big: '7', rhyme: '一九、二八、三七、四六、五五，都是凑成 10 的好朋友。',
        words: '10 = 1+9 = 2+8 = 3+7 = 4+6 = 5+5', pitfall: '5 和 5 也是一对，别漏了。' }),
    card('addsub', ['rj1a:2', 'bsd1a:4'], '看加法算减法',
      { big: '3 + 7 = 10，10 − 3 = ？', ask: '看着前面的加法，减法得几？' },
      { big: '7', rhyme: '一图四式：3 + 7、7 + 3、10 − 3、10 − 7。',
        words: '4 + 5 = 9，所以 9 − 4 = 5', pitfall: '减法要从合起来的那个数减起。' }),
    card('chain', ['rj1a:2', 'bsd1a:4', 'bsd2b:0'], '连加连减',
      { big: '10 − 3 − 2 = ？', ask: '三个数，先算哪两个？' },
      { big: '5', rhyme: '从左往右，一步一步算。',
        how: '10 − 3 = 7，7 − 2 = 5', pitfall: '先算前两个数，得数再和第三个数算。' }, makeChain),

    card('sort', ['bsd1a:3'], '分一分',
      { big: '苹果　足球　香蕉　篮球', ask: '分成两堆，可以怎么分？' },
      { big: '水果一堆，球一堆', rhyme: '先定好按什么分，再一个一个放，不重复、不漏掉。',
        words: '还可以按颜色分、按大小分', pitfall: '同一次分，只能按一种方法分。' }),

    card('solids', ['rj1a:3', 'bsd1a:5'], '认识立体图形',
      { big: '长方体　正方体　圆柱　球', ask: '哪些能滚起来？' },
      { big: '圆柱和球', rhyme: '球往哪边都能滚；圆柱上下一样粗，躺着能滚，立着站得稳。',
        words: '牙膏盒是长方体，魔方是正方体，易拉罐是圆柱', pitfall: '圆柱立着放时不会滚。' }),
    card('cube', ['rj1a:3', 'bsd1a:5'], '正方体和长方体',
      { big: '正方体　长方体', ask: '这两个有什么不一样？' },
      { big: '正方体的面一样大', rhyme: '正方体的每个面都是一样大的正方形；长方体的面大多是长方形。',
        words: '魔方是正方体，牙膏盒是长方体', pitfall: '看面：每个面都一样大的才是正方体。' }),

    card('ten-ones', ['rj1a:4', 'bsd1b:0'], '10 个一是 1 个十',
      { big: '10 个一 = □ 个十', ask: '10 根小棒捆成一捆，是几个十？' },
      { big: '1 个十', rhyme: '10 个一捆成一捆，就是 1 个十。',
        words: '数出 10 根小棒，捆成 1 捆，再接着数', pitfall: '10 没有新数字，是用 1 和 0 写的。' }),
    card('teen-place', ['rj1a:4', 'bsd1b:0'], '十位和个位',
      { big: '14', ask: '14 里有几个十、几个一？' },
      { big: '1 个十，4 个一', rhyme: '从右往左数：第一位是个位，第二位是十位。',
        words: '17 是 1 个十和 7 个一　20 是 2 个十', pitfall: '十四写成 14，不是 104。' }),
    card('teen', ['rj1a:4', 'bsd1b:0'], '十几加减几',
      { big: '13 + 4 = ？', ask: '13 是 1 个十和 3 个一，4 和哪一位加？' },
      { big: '17', rhyme: '十几加减几：十不动，只算个位。',
        how: '个位 3 + 4 = 7，10 + 7 = 17', pitfall: '十位上的 1 不能丢。' }, makeTeen),
    card('neighbors', ['rj1a:4', 'bsd1b:0'], '前一个数、后一个数',
      { big: '□　15　□', ask: '15 前面一个数、后面一个数是几？' },
      { big: '14　16', rhyme: '前一个数少 1，后一个数多 1。',
        words: '19 后面是 20，10 前面是 9', pitfall: '一个一个数，别跳过。' }),

    card('make10', ['rj1a:5', 'bsd1b:0'], '凑十法',
      { big: '9 + 4 = ？', ask: '9 还差几就是 10？把 4 拆一拆。' },
      { big: '13', rhyme: '看大数，拆小数，凑成十，加剩下的。',
        how: '4 拆成 1 和 3：9 + 1 = 10，10 + 3 = 13', pitfall: '凑成 10 以后，别忘了加剩下的 3。' }, makeMake10),
    card('swap', ['rj1a:5', 'bsd1b:0'], '交换加数',
      { big: '3 + 9 = ？', ask: '小数在前面，怎么算快？' },
      { big: '12', rhyme: '两个数换个位置，和不变：3 + 9 = 9 + 3。',
        how: '算 9 + 3：3 拆成 1 和 2，9 + 1 = 10，10 + 2 = 12', pitfall: '换了位置，得数还是一样。' }),
    card('whole', ['rj1a:5'], '原来有多少',
      { big: '拿走 4 个，还剩 6 个', ask: '原来有几个？' },
      { big: '10 个', rhyme: '求原来有多少：拿走的和剩下的合起来，用加法。',
        words: '4 + 6 = 10（个）', pitfall: '看到「拿走」别急着用减法，先看问的是什么。' }),

    card('break10', ['rj1b:1', 'bsd1b:2'], '破十法',
      { big: '13 − 9 = ？', ask: '个位 3 不够减 9，怎么办？' },
      { big: '4', rhyme: '十几拆成十和几，用十去减，再把几加上。',
        how: '13 拆成 10 和 3：10 − 9 = 1，1 + 3 = 4', pitfall: '最后一步是加 3，不是减 3。' }, makeBreak10),
    card('think-add', ['rj1b:1', 'bsd1b:2'], '想加算减',
      { big: '15 − 8 = ？', ask: '想一想：8 加几等于 15？' },
      { big: '7', rhyme: '做减法，想加法。',
        how: '8 + 7 = 15，所以 15 − 8 = 7', pitfall: '20 以内的进位加法要背熟，减法才快。' }),
    card('flat10', ['rj1b:1', 'bsd1b:2'], '先减到 10',
      { big: '14 − 6 = ？', ask: '先减几，能正好得 10？' },
      { big: '8', rhyme: '先减到 10，再减剩下的。',
        how: '6 拆成 4 和 2：14 − 4 = 10，10 − 2 = 8', pitfall: '先减掉的是个位上的 4。' }),
    card('more-less', ['bsd1b:2', 'rj1b:5'], '多几、少几',
      { big: '13 比 6 多几？', ask: '用加法还是减法？' },
      { big: '7', rhyme: '求一个数比另一个数多几、少几，用大数减小数。',
        words: '13 − 6 = 7，也可以说 6 比 13 少 7', pitfall: '问「少几」也用减法。' }),

    card('shapes', ['rj1b:0', 'bsd1b:5'], '长方形和正方形',
      { big: '长方形　正方形', ask: '它们有什么不一样？' },
      { big: '正方形四条边一样长', rhyme: '长方形相对的边一样长，正方形四条边都一样长。',
        words: '还学过三角形、圆、平行四边形', pitfall: '正方形斜着放，还是正方形。' }),
    card('faces', ['bsd1b:1'], '从立体图形上找平面图形',
      { big: '圆柱的底面', ask: '用它印一印，能印出什么图形？' },
      { big: '圆', rhyme: '立体图形的一个面，印下来就是平面图形。',
        words: '正方体 → 正方形　长方体 → 长方形　圆柱 → 圆', pitfall: '长方体有的面也可能是正方形。' }),
    card('tangram', ['rj1b:0', 'bsd1b:5'], '七巧板',
      { big: '七巧板', ask: '一套有几块？都是什么图形？' },
      { big: '7 块', rhyme: '5 个三角形、1 个正方形、1 个平行四边形。',
        words: '三角形有 2 个大的、1 个中的、2 个小的', pitfall: '拼图时 7 块都要用上，不能重叠。' }),

    card('hundred', ['rj1b:2', 'bsd1b:3'], '认识 100',
      { big: '10 个十 = ？', ask: '10 捆小棒（每捆 10 根），一共几根？' },
      { big: '100', rhyme: '10 个十是一百；99 再添 1 就是 100。',
        words: '100 是三位数：百位上是 1', pitfall: '100 读作一百，写的时候是 1 后面两个 0。' }),
    card('place', ['rj1b:2', 'bsd1b:3'], '两位数的组成',
      { big: '47', ask: '4 和 7 各表示什么？' },
      { big: '4 个十，7 个一', rhyme: '从右边起，第一位是个位，第二位是十位，第三位是百位。',
        words: '74 是 7 个十和 4 个一', pitfall: '47 和 74 不一样：数字站的位置决定它表示多少。' }),
    card('read-write', ['rj1b:2', 'bsd1b:3'], '读数和写数',
      { big: '八十五　六十', ask: '写出来是多少？' },
      { big: '85　60', rhyme: '先写十位，再写个位；个位一个也没有，写 0。',
        words: '七十 → 70　九十九 → 99', pitfall: '六十写成 60，不是 6，也不是 610。' }),
    card('compare100', ['rj1b:2', 'bsd1b:3'], '100 以内比大小',
      { big: '58 ○ 62', ask: '圈里填 >、< 还是 =？' },
      { big: '58 < 62', rhyme: '先比十位，十位大的数就大；十位一样，再比个位。',
        words: '45 < 54　90 > 89', pitfall: '58 的个位 8 比 2 大，但十位 5 比 6 小，58 还是小。' }),
    card('estimate', ['rj1b:2', 'bsd1b:3'], '多一些、多得多',
      { big: '36 和 39', ask: '36 比 39 少一些，还是少得多？' },
      { big: '少一些', rhyme: '差得不多说多一些、少一些；差得很多说多得多、少得多。',
        words: '36 比 90 少得多', pitfall: '先看十位：十位差得多，就是「多得多」。' }),
    card('tens-one', ['rj1b:2', 'bsd1b:3'], '整十和几个一',
      { big: '40 + 8 = ？', ask: '想一想：几个十和几个一？' },
      { big: '48', rhyme: '几个十和几个一，合起来就是几十几。',
        how: '4 个十和 8 个一合起来是 48', pitfall: '十和一不能直接相加：40 + 8 是 48，不是 12。' }, makeTensOne),
    card('tens', ['rj1b:2', 'bsd1b:4'], '整十加减整十',
      { big: '40 + 30 = ？', ask: '想一想：几个十加几个十？' },
      { big: '70', rhyme: '整十加减整十，看成几个十来算。',
        how: '4 个十 + 3 个十 = 7 个十，就是 70', pitfall: '别忘了得数后面的 0。' }, makeTens),

    card('add-nc', ['rj1b:3', 'bsd1b:4'], '两位数加减一位数、整十',
      { big: '34 + 20 = ？', ask: '20 要和 34 的哪一位加？' },
      { big: '54', rhyme: '相同数位对齐：个位和个位算，十位和十位算。',
        how: '十位 3 + 2 = 5，个位不变，得 54', pitfall: '20 是 2 个十，只动十位：不是 36。' }, makeAddNc),
    card('add-c', ['rj1b:3', 'bsd2a:0'], '两位数加一位数（进位）',
      { big: '38 + 5 = ？', ask: '个位 8 + 5 满十了，怎么算？' },
      { big: '43', rhyme: '个位满十，向十位进 1。',
        how: '8 + 5 = 13，30 + 13 = 43', pitfall: '得数是 43，不是 33：进上去的 1 个十别丢。' }, makeAddC),
    card('sub-b', ['rj1b:3', 'bsd2a:0'], '两位数减一位数（退位）',
      { big: '36 − 8 = ？', ask: '个位 6 不够减 8，怎么办？' },
      { big: '28', rhyme: '个位不够减，从十位拿 1 个十。',
        how: '36 分成 20 和 16：16 − 8 = 8，20 + 8 = 28', pitfall: '十位被拿走了 1 个十：得 28，不是 38。' }, makeSubB),

    card('vertical', ['rj1b:3', 'bsd1b:4'], '两位数加减两位数',
      { big: '34 + 22 = ？', ask: '个位和个位算，十位和十位算：先算哪一位？' },
      { big: '56', rhyme: '相同数位对齐，从个位算起。',
        how: '个位 4 + 2 = 6，十位 3 + 2 = 5', pitfall: '两个数的个位要对齐。' }, makeVertical),
    card('vertical-c', ['rj1b:4', 'bsd2a:0'], '竖式加法（进位）',
      { big: '46 + 37 = ？', ask: '个位满十了，竖式怎么写？' },
      { big: '83', rhyme: '个位满十，向十位进 1，进位的 1 写小一点。',
        how: '个位 6 + 7 = 13，写 3，向十位进 1；十位 4 + 3 + 1 = 8', pitfall: '别忘了加进上来的 1。' }, makeVertical),
    card('vertical-b', ['rj1b:4', 'bsd2a:0'], '竖式减法（退位）',
      { big: '52 − 25 = ？', ask: '个位 2 减 5 不够减，竖式怎么算？' },
      { big: '27', rhyme: '个位不够减，从十位退 1，在十位上点个小点。',
        how: '个位 12 − 5 = 7；十位 5 − 1 − 2 = 2', pitfall: '十位退了 1，要先减掉这个 1。' }, makeVertical),

    card('relation', ['rj1b:5', 'bsd2a:0'], '比谁多几、少几',
      { big: '男生 24 人，女生比男生少 7 人', ask: '女生有几人？' },
      { big: '17 人', rhyme: '比谁少几，就从谁里减几；比谁多几，就在谁上加几。',
        words: '24 − 7 = 17（人）', pitfall: '先找出是和谁比。' }),

    card('money', ['rj1b:6', 'bsd2a:10'], '认识人民币',
      { big: '1 元 = □ 角', ask: '1 元能换几个 1 角？' },
      { big: '10 角', rhyme: '1 元 = 10 角，1 角 = 10 分。',
        words: '5 个 1 元是 5 元', pitfall: '元和角差 10 倍，不是 100 倍。' }),
    card('money-change', ['rj1b:6', 'bsd2a:10'], '换钱',
      { big: '1 张 20 元 = □ 张 5 元', ask: '20 元能换几张 5 元？' },
      { big: '4 张', rhyme: '换钱时总数不变：5 + 5 + 5 + 5 = 20。',
        words: '1 张 10 元 = 2 张 5 元 = 10 张 1 元', pitfall: '换成面额小的，张数就多。' }),
    card('money-pay', ['rj1b:6', 'bsd2a:10'], '找零钱',
      { big: '13 元的东西，付 20 元', ask: '要找回几元？' },
      { big: '7 元', rhyme: '找回的钱 = 付的钱 − 价钱。',
        words: '20 − 13 = 7（元）', pitfall: '用付的钱减价钱，别减反了。' }),

    /* ---------- 北师大二上（2026-11-30，对着 2025 年 7 月第 1 版课本页面文字识别核过） ---------- */
    card('guess', ['bsd2a:1'], '猜数游戏',
      { big: '我想好一个 100 以内的数', ask: '先问哪一句，一下子能排除差不多一半的数？' },
      { big: '「比 50 大吗？」', rhyme: '从中间的数猜起，每次排除大约一半，范围越来越小。',
        words: '1～100 里任意一个数，这样猜 7 次之内就能猜中', pitfall: '一个一个地猜，要猜很多次。' }),

    card('cm', ['bsd2a:2', 'rj2a:4'], '认识厘米',
      { big: '用尺子量铅笔', ask: '铅笔的一头要对准尺子上的哪里？' },
      { big: '对准 0', rhyme: '一头对准 0 刻度，另一头对着几，就是几厘米。',
        words: '厘米是常用的长度单位，也可以写作 cm', pitfall: '没有对准 0 时，用两头的数相减：从 2 量到 7 是 5 厘米。' }),
    card('meter', ['bsd2a:2'], '认识米',
      { big: '1 米 = □ 厘米', ask: '1 米里有多少个 1 厘米？' },
      { big: '100 厘米', rhyme: '1 米 = 100 厘米，米也可以写作 m。',
        words: '100 根 1 厘米的小棒接起来，才够 1 米', pitfall: '米和厘米差 100 倍，不是 10 倍。' }),
    card('unit-pick', ['bsd2a:2', 'rj2a:4'], '填厘米还是米',
      { big: '树高约 10 □　橡皮长约 3 □', ask: '分别填厘米还是米？' },
      { big: '米　厘米', rhyme: '比较短的东西用厘米，比较长、比较高的用米。',
        words: '门高约 2 米，黄瓜长约 20 厘米，一拃长约 15 厘米', pitfall: '填完读一读：「橡皮长约 3 米」就不对了。' }),

    card('mul-meaning', ['bsd2a:3', 'rj2a:1'], '乘法的意思',
      { big: '2 + 2 + 2 = 6', ask: '3 个 2 相加，用乘法怎么写？' },
      { big: '2 × 3 = 6', rhyme: '几个相同的数相加，可以用乘法表示。',
        words: '2 × 3 读作 2 乘 3；2 和 3 是乘数，6 是积', pitfall: '加的数不一样（如 6 + 4），不能直接写成乘法。' }),
    card('mul-two', ['bsd2a:3'], '一个乘法算式，两种意思',
      { big: '4 × 7', ask: '它可以表示什么？' },
      { big: '4 个 7 相加，或 7 个 4 相加', rhyme: '横着看、竖着看，结果一样。',
        words: '点子图每行 5 个，有 4 行：5 × 4 = 20 或 4 × 5 = 20', pitfall: '交换两个乘数的位置，积不变。' }),
    card('times', ['bsd2a:3', 'rj2b:2'], '认识倍',
      { big: '猴子 3 只，鹅有 2 个 3 只', ask: '鹅的只数是猴子的几倍？' },
      { big: '2 倍', rhyme: '有几个几，就是几的几倍。',
        words: '鹅有 3 × 2 = 6 只', pitfall: '「倍」不是「多几」：6 是 3 的 2 倍，6 比 3 多 3。' }),

    card('kj5', ['bsd2a:4'], '5 的乘法口诀',
      { big: '5 × 7 = ？', ask: '想哪一句口诀？' },
      { big: '35', rhyme: '五七三十五。',
        words: '5 的口诀，得数的最后一个字不是五就是十', pitfall: '记不住时：五六三十，再加 1 个 5 就是三十五。' }, makeKj),
    card('kj2', ['bsd2a:4'], '2 的乘法口诀',
      { big: '2 × 8 = ？', ask: '想哪一句口诀？' },
      { big: '16', rhyme: '二八十六。',
        words: '后一句口诀的得数，总比前一句多 2', pitfall: '二五一十：可以算 2 个 5 的和，也可以算 5 个 2 的和。' }, makeKj),
    card('kj34', ['bsd2a:4'], '3 和 4 的乘法口诀',
      { big: '4 × 4 = ？', ask: '想哪一句口诀？' },
      { big: '16', rhyme: '四四十六。',
        words: '根据三四十二，再加 1 个 4，就是四四十六', pitfall: '3 的口诀每句多 3，4 的口诀每句多 4。' }, makeKj),

    card('directions', ['bsd2a:5', 'rj2a:3'], '东、南、西、北',
      { big: '面向北站好', ask: '后面、左边、右边各是什么方向？' },
      { big: '后南、左西、右东', rhyme: '东和西相对，南和北相对。',
        words: '指南针能帮助我们辨认方向', pitfall: '人转了身，前后左右变了，东南西北不变。' }),

    card('share', ['bsd2a:6', 'rj2a:2'], '平均分',
      { big: '12 个桃子平均分给 3 只猴子', ask: '每只分到的一样多，每只分到几个？' },
      { big: '4 个', rhyme: '每份分得一样多，就是平均分。',
        words: '可以 1 个 1 个地分，也可以 2 个 2 个地分', pitfall: '分完检查：每份一样多，没有剩下的。' }),
    card('div-groups', ['bsd2a:6', 'rj2a:2'], '每几个一份',
      { big: '12 根香蕉，每 2 根一份', ask: '能分成几份？' },
      { big: '6 份', rhyme: '看 12 里面有几个 2，用除法：12 ÷ 2 = 6。',
        words: '12 ÷ 2 读作 12 除以 2', pitfall: '12 指 12 根香蕉，2 指每 2 根一份，6 是分成的份数。' }),
    card('div-kj', ['bsd2a:6', 'rj2a:2'], '用口诀求商',
      { big: '20 ÷ 5 = ？', ask: '想哪一句口诀？' },
      { big: '4', rhyme: '四五二十，所以 20 ÷ 5 = 4。',
        words: '想：5 乘几得 20？', pitfall: '用 5 去乘 4，正好等于 20，就算对了。' }, makeDivKj),
    card('times-div', ['bsd2a:6', 'rj2b:2'], '求几倍',
      { big: '蜻蜓 12 只，蝴蝶 4 只', ask: '蜻蜓的只数是蝴蝶的几倍？' },
      { big: '3 倍', rhyme: '求一个数是另一个数的几倍，看它里面有几个另一个数，用除法。',
        words: '12 ÷ 4 = 3', pitfall: '是 12 除以 4，不是 12 减 4。' }),

    card('fold', ['bsd2a:7'], '对折剪纸',
      { big: '把纸对折，画半个图案再剪', ask: '打开以后，图案的两边是什么样？' },
      { big: '两边一模一样', rhyme: '对折一定要对齐，沿着画的线剪。',
        words: '剪之前先想一想：怎么折、怎么画', pitfall: '贴着折痕的那一边不能剪断，不然打开就成了两半。' }),

    card('kj6', ['bsd2a:8'], '6 的乘法口诀',
      { big: '6 × 7 = ？', ask: '想哪一句口诀？' },
      { big: '42', rhyme: '六七四十二。',
        words: '6 × 7 = 6 × 5 + 6 × 2，30 + 12 = 42', pitfall: '后一句口诀的得数，总比前一句多 6。' }, makeKj),
    card('kj7', ['bsd2a:8', 'rj2a:6'], '7 的乘法口诀',
      { big: '7 × 7 = ？', ask: '想哪一句口诀？' },
      { big: '49', rhyme: '七七四十九。',
        words: '《西游记》里孙悟空在炼丹炉里炼了七七四十九天', pitfall: '记不住时往前推：六七四十二，再加 1 个 7 就是四十九。' }, makeKj),
    card('kj8', ['bsd2a:8', 'rj2a:6'], '8 的乘法口诀',
      { big: '7 × 8 = ？', ask: '想哪一句口诀？' },
      { big: '56', rhyme: '七八五十六。',
        words: '后一句口诀的得数，总比前一句多 8', pitfall: '五十六，不是五十四：六九才是五十四。' }, makeKj),
    card('kj9', ['bsd2a:8', 'rj2a:6'], '9 的乘法口诀',
      { big: '9 × 4 = ？', ask: '想哪一句口诀？' },
      { big: '36', rhyme: '四九三十六。',
        words: '9 × 4 = 40 − 4：几个 9，就是几个 10 再减几', pitfall: '9 的口诀，得数十位和个位上的数加起来都是 9。' }, makeKj),

    card('two-step', ['bsd2a:9'], '先算什么，再算什么',
      { big: '42 只小鸟，每 6 只住一间', ask: '一间房子要 7 块木板，一共要多少块木板？' },
      { big: '49 块', rhyme: '先算要几间房子，再算要几块木板。',
        words: '42 ÷ 6 = 7（间），7 × 7 = 49（块）', pitfall: '第一步算出的数，第二步还要用。' }),
    card('max-fill', ['bsd2a:9'], '括号里最大能填几',
      { big: '5 × （　） < 36', ask: '括号里最大能填几？' },
      { big: '7', rhyme: '想口诀：五七三十五比 36 小，五八四十比 36 大。',
        words: '8 × （　） < 39，最大填 4', pitfall: '乘出来要比 36 小：等于、大于都不行。' }),

    /* ---------- 北师大二下（2026-11-30，对着 2026 年 3 月平台上的课本页面文字识别核过） ---------- */
    card('mixed', ['bsd2b:0'], '加减混合',
      { big: '原有 52 人，走了 9 人，来了 15 人', ask: '合唱队现在有多少人？' },
      { big: '58 人', rhyme: '没有括号，从左往右一步一步算。',
        how: '52 − 9 = 43，43 + 15 = 58', pitfall: '来的比走的多，人数比原来多了：算之前可以先估一估。' }),
    card('sub-sum', ['bsd2b:0'], '连减的两种算法',
      { big: '90 − 45 − 25 = ？', ask: '除了一个一个减，还能先算什么？' },
      { big: '20', rhyme: '连着减去两个数，也可以先把这两个数加起来，再一次减掉。',
        how: '45 + 25 = 70，90 − 70 = 20', pitfall: '两种算法得数一样，挑好算的那种。' }),

    card('roll-solid', ['bsd2b:1'], '用纸做立体图形',
      { big: '把长方形纸卷一卷', ask: '能做出什么形状的水杯？' },
      { big: '圆柱', rhyme: '折一折、卷一卷，平平的纸就能变成立体的。',
        words: '做方凳时，每个面都是正方形', pitfall: '圆柱的上面和下面是圆，要另外剪。' }),
    card('box-faces', ['bsd2b:1'], '拆开长方体盒子',
      { big: '把长方体盒子拆开', ask: '一共能看到几个面？' },
      { big: '6 个面', rhyme: '长方体有 6 个面，相对的两个面一样大。',
        words: '拆开画好图案，再折回盒子', pitfall: '沿着边拆，别剪断，不然折不回去。' }),

    card('div-rem', ['bsd2b:2', 'rj2b:1'], '有余数的除法',
      { big: '13 根小棒，每 4 根搭一个正方形', ask: '能搭几个？还剩几根？' },
      { big: '3 个，还剩 1 根', rhyme: '剩下的不够再分一份，就是余数。',
        how: '三四十二，13 − 12 = 1，写成 13 ÷ 4 = 3……1', pitfall: '四四十六比 13 大，商不能是 4。' }, makeDivRem),
    card('rem-less', ['bsd2b:2', 'rj2b:1'], '余数比除数小',
      { big: '□ ÷ 6 = 2……□', ask: '余数可能是几？' },
      { big: '1、2、3、4、5', rhyme: '余数一定比除数小。',
        words: '除数是 6，余数最大是 5', pitfall: '余数是 6 的话，还能再分一份，就不是余数了。' }),
    card('round-up', ['bsd2b:2', 'rj2b:1'], '至少要几条船',
      { big: '22 人租船，每条船最多坐 4 人', ask: '至少要租几条船？' },
      { big: '6 条', rhyme: '剩下的人也要坐船，所以商再加 1。',
        words: '22 ÷ 4 = 5（条）……2（人），剩下 2 人再租 1 条', pitfall: '问「最多能买几个」时，剩下的钱不够买一个，就不加 1。' }),

    card('second', ['bsd2b:3', 'rj2b:0'], '认识秒',
      { big: '1 分 = □ 秒', ask: '1 分里有多少秒？' },
      { big: '60 秒', rhyme: '1 分 = 60 秒。',
        words: '90 秒就是 1 分 30 秒', pitfall: '跑 50 米、跳一会儿绳，用秒计时；时间长一些的用分。' }),

    card('thousand', ['bsd2b:4', 'rj2b:3'], '认识千和万',
      { big: '999 + 1 = ？', ask: '九百九十九再添 1 是多少？' },
      { big: '1000', rhyme: '10 个一百是一千，10 个一千是一万。',
        words: '9999 + 1 = 10000', pitfall: '一千写 1000（3 个 0），一万写 10000（4 个 0）。' }),
    card('place4', ['bsd2b:4', 'rj2b:3'], '万以内数的组成',
      { big: '2436', ask: '2、4、3、6 各表示多少？' },
      { big: '2 个千、4 个百、3 个十、6 个一', rhyme: '从右边起：个位、十位、百位、千位、万位。',
        words: '2436 = 2000 + 400 + 30 + 6', pitfall: '6009 里的两个 0 要占着位置：不能写成 69。' }),
    card('read-big', ['bsd2b:4', 'rj2b:3'], '读数和写数',
      { big: '六千零九　一千零七十二', ask: '写出来是多少？' },
      { big: '6009　1072', rhyme: '从高位起读、起写；中间不管有几个 0，只读一个「零」；末尾的 0 不读。',
        words: '1503 读作一千五百零三，2800 读作二千八百', pitfall: '六千零九写 6009，不是 609。' }),
    card('compare-big', ['bsd2b:4', 'rj2b:3'], '万以内比大小',
      { big: '957 ○ 1057', ask: '圈里填 > 还是 <？' },
      { big: '957 < 1057', rhyme: '数位多的数大；数位一样，从最高位比起。',
        words: '1533 > 1057：千位一样，百位 5 比 0 大', pitfall: '先数有几位，别只看第一个数字：957 的 9 大，但它只有三位。' }),
    card('estimate-big', ['bsd2b:4'], '估一估大数',
      { big: '1 本书约 50 张纸', ask: '10 本大约有多少张？' },
      { big: '约 500 张', rhyme: '大数不好数，先数一小份，再一份一份地估。',
        words: '56 本约 2800 张纸', pitfall: '估出来的是大概的数，要写「约」或「大约」。' }),

    card('parallelogram', ['bsd2b:5'], '平行四边形',
      { big: '把长方形框架向右拉', ask: '变成了什么图形？什么没变？' },
      { big: '平行四边形；边的长度没变', rhyme: '拉动以后越来越斜、也变矮了，四条边的长度不变。',
        words: '平行四边形相对的两条边一样长', pitfall: '平行四边形斜着放、倒过来放，还是平行四边形。' }),

    card('reason', ['bsd2b:6'], '有趣的推理',
      { big: '3 个人、3 个小组，每人一组', ask: '信息很多，先从哪一条想起？' },
      { big: '先从能确定的那一条想', rhyme: '先确定一个，再排除，剩下的就好推了。',
        words: '可以画一张表：确定的打 √，不是的打 ×', pitfall: '推完回头对一对，每一条信息都要符合。' }),

    card('h100', ['bsd2b:7', 'rj2b:3'], '整百、整十加减',
      { big: '360 + 400 = ？', ask: '400 是几个百？要和 360 的哪一位加？' },
      { big: '760', rhyme: '整百、整十加减，看成几个百、几个十来算。',
        how: '36 个十 + 40 个十 = 76 个十，就是 760', pitfall: '3 个百 + 4 个百 = 7 个百，十位上的 6 不动。' }, makeH100),
    card('add3', ['bsd2b:7', 'rj2b:4'], '三位数加法',
      { big: '146 + 547 = ？', ask: '竖式怎么写？从哪一位加起？' },
      { big: '693', rhyme: '相同数位对齐，从个位加起；哪一位满十，就向前一位进 1。',
        how: '个位 6 + 7 = 13，写 3 进 1；十位 4 + 4 + 1 = 9；百位 1 + 5 = 6', pitfall: '进上去的 1 别忘了加。' }, makeV3),
    card('sub3', ['bsd2b:7', 'rj2b:4'], '三位数减法',
      { big: '402 − 89 = ？', ask: '个位不够减，十位又是 0，怎么办？' },
      { big: '313', rhyme: '相同数位对齐，从个位减起；哪一位不够减，就从前一位退 1 当十。',
        how: '个位 12 − 9 = 3；十位（退了 1）9 − 8 = 1；百位（退了 1）3 − 0 = 3', pitfall: '十位是 0 时，要先从百位退 1，十位变成 10，再借给个位。' }, makeV3),
    card('verify', ['bsd2b:7', 'rj2b:4'], '验算',
      { big: '234 + 256 = 480', ask: '对吗？怎么检查？' },
      { big: '不对，是 490', rhyme: '加法用减法验算，减法用加法验算；也可以再细心算一遍。',
        how: '490 − 256 = 234，对上了', pitfall: '个位 4 + 6 满十，十位要多加 1。' }),
    card('same-road', ['bsd2b:7'], '画图想一想',
      { big: '学校到书店 360 米，家到书店 264 米', ask: '学校、书店、乐乐家在同一条路上，乐乐家离学校多远？' },
      { big: '624 米或 96 米', rhyme: '先画图：在书店的两边用加法，在同一边用减法。',
        how: '264 + 360 = 624，360 − 264 = 96', pitfall: '不画图，容易只想到一种情况。' }),

    card('classify', ['bsd2b:8'], '按标准分类',
      { big: '男生、女生分开体检', ask: '这是按什么分的？' },
      { big: '按性别分', rhyme: '先定好标准，再分一分、数一数。',
        words: '还可以按生日、按是不是走路上学分', pitfall: '分完把每一类加起来，要等于总数：不重复、不漏掉。' }),
    card('classify2', ['bsd2b:8'], '分了再分',
      { big: '圆扣子、方扣子，2 个眼、4 个眼', ask: '这一盒扣子，可以怎样分？' },
      { big: '先按形状分，再按扣眼数分', rhyme: '先按一种标准分，再按另一种标准分下去。',
        words: '分的顺序不同，最后分出的结果可以一样', pitfall: '每一次分，只能按一种标准。' }),

    /* ---------- 人教二上、二下（2026-12-01，对着 2024 版课本页面文字识别核过；和北师大讲法一样的卡直接共用，上面加了 rj2a / rj2b 的位置） ---------- */
    card('rj-classify', ['rj2a:0'], '分类',
      { big: '一堆气球，有圆的、心形的，有红的、黄的', ask: '可以按什么分？' },
      { big: '按形状分，或按颜色分', rhyme: '先想好按什么分，再分一分、数一数。',
        words: '按形状分：每种气球各有几个？哪种最多？哪种最少？', pitfall: '分一次只按一种标准，不然有的气球分不进去。' }),
    card('rj-show', ['rj2a:0'], '表示分的结果',
      { big: '圆气球 3 个，心形 4 个，长气球 5 个', ask: '分完以后，怎样把结果表示出来？' },
      { big: '画一画，或写数', rhyme: '可以先分再数，也可以边数边画。',
        words: '每种画一列 ○，一个 ○ 表示一个，一眼看出哪种最多', pitfall: '画的时候一个对一个，别多画、别漏画。' }),
    card('rj-mul-two', ['rj2a:1'], '一个乘法算式，两种意思',
      { big: '4 × 6', ask: '它可以表示什么？' },
      { big: '4 个 6 相加，或 6 个 4 相加', rhyme: '6 + 6 + 6 + 6 = 24，4 + 4 + 4 + 4 + 4 + 4 = 24，都能写成乘法。',
        words: '4 × 6 = 24，6 × 4 = 24', pitfall: '3 个 4 相加和 4 个 3 相加，结果一样，都是 12。' }),
    card('rj-kj15', ['rj2a:1'], '1～5 的乘法口诀',
      { big: '3 × 5 = ？', ask: '想哪一句口诀？' },
      { big: '15', rhyme: '三五十五。',
        words: '2 × 5 和 5 × 2 都用「二五一十」', pitfall: '后一句口诀的得数比前一句多一个乘数：三四十二，再加 3 就是三五十五。' }, makeKj),
    card('rj-kj6', ['rj2a:1'], '6 的乘法口诀',
      { big: '6 × 4 = ？', ask: '想哪一句口诀？' },
      { big: '24', rhyme: '四六二十四。',
        words: '6 的口诀这时学到六六三十六', pitfall: '后一句口诀的得数，总比前一句多 6：三六十八，四六二十四。' }, makeKj),
    card('mul-add', ['rj2a:1'], '乘加、乘减',
      { big: '3 × 4 − 1 = ？', ask: '先算什么？' },
      { big: '11', rhyme: '乘加、乘减，要先算乘法。',
        how: '3 × 4 = 12，12 − 1 = 11', pitfall: '3 个 3 再加 2 是 3 × 3 + 2；4 组都坐满少 1 人是 3 × 4 − 1。两种都等于 11。' }),
    card('rj-meter', ['rj2a:4'], '认识米',
      { big: '1 米 = □ 厘米', ask: '1 米里面有多少个 1 厘米？' },
      { big: '100 厘米', rhyme: '1 米 = 100 厘米。',
        words: '跳绳比 1 米长，小猫比 1 米矮', pitfall: '1 米里有 100 个 1 厘米，不是 10 个。' }),
    card('rj-segment', ['rj2a:4'], '线段',
      { big: '拉直的一根线', ask: '可以看作什么？' },
      { big: '一条线段', rhyme: '线段是直的，可以量出长度。',
        words: '黑板的边、桌子的边、书的边，都可以看作线段', pitfall: '弯的线不是线段，量不出它有几厘米。' }),
    card('rj-body', ['rj2a:5'], '身体尺',
      { big: '1 拃　1 庹　1 步', ask: '这些是什么？' },
      { big: '身体尺', rhyme: '拃、步是古代用过的长度单位，又叫「身体尺」。',
        words: '1 拃：手指用力张开，大拇指指尖到中指指尖；1 庹：两臂左右平伸，两个中指指尖之间', pitfall: '每个人的身体尺不一样长，量之前先用尺子量一量自己的。' }),
    card('rj-div9', ['rj2a:6'], '用 7～9 的口诀求商',
      { big: '56 ÷ 7 = ？', ask: '想哪一句口诀？' },
      { big: '8', rhyme: '七八五十六，所以 56 ÷ 7 = 8。',
        words: '一句口诀能算两道乘法、两道除法：7 × 8、8 × 7、56 ÷ 8、56 ÷ 7', pitfall: '用 7 乘 8，正好等于 56，就算对了。' }, makeDivKj),

    card('rj-clock', ['rj2b:0'], '时、分、秒',
      { big: '1 时 = □ 分', ask: '分针转 1 圈，过了多少分？' },
      { big: '60 分', rhyme: '时针转 1 大格是 1 时，分针转 1 小格是 1 分，秒针转 1 小格是 1 秒。',
        words: '钟面上有 12 个大格，每个大格有 5 个小格，一共 60 个小格；1 分 = 60 秒', pitfall: '分针转 1 圈是 60 分，也就是 1 时；时针这时只走 1 大格。' }),
    card('rj-div-parts', ['rj2b:1'], '被除数、除数、商、余数',
      { big: '13 ÷ 4 = 3……1', ask: '13、4、3、1 各叫什么？' },
      { big: '被除数、除数、商、余数', rhyme: '被除数 = 除数 × 商 + 余数。',
        how: '13 = 4 × 3 + 1', pitfall: '竖式里商写在被除数上面，4 × 3 的积 12 写在被除数下面，再减。' }),
    card('rj-rem-pattern', ['rj2b:1'], '按规律排，第几个是什么',
      { big: '小旗按 1 黄 2 红排下去', ask: '第 16 面小旗是什么颜色？' },
      { big: '黄色', rhyme: '3 面一组，看 16 里有几组，余几就是下一组的第几面。',
        how: '16 ÷ 3 = 5（组）……1（面），余 1 就是第 6 组的第 1 面', pitfall: '没有余数时，是一组里的最后一面。' }),
    card('rj-times-mul', ['rj2b:2'], '求一个数的几倍',
      { big: '小丽 6 岁，爸爸的年龄是她的 6 倍', ask: '爸爸今年多少岁？' },
      { big: '36 岁', rhyme: '求一个数的几倍是多少，就是求几个几，用乘法。',
        how: '6 × 6 = 36（岁）', pitfall: '可以画线段图：小丽是 1 份，爸爸有这样的 6 份。' }),
    card('rj-approx', ['rj2b:3'], '近似数',
      { big: '本月出生 6988 人', ask: '大约是多少人？' },
      { big: '大约 7000 人', rhyme: '6988 很接近 7000，7000 是 6988 的近似数。',
        words: '记作 6988 ≈ 7000，「≈」读作约等于', pitfall: '6988 是准确数，7000 是近似数：不需要很准时用近似数，好记。' }),

    card('body-ruler', ['bsd2b:9'], '身体上的尺子',
      { big: '没有尺子，想量教室有多宽', ask: '可以用身体上的哪把「尺子」？' },
      { big: '用步长，走一走', rhyme: '先量出自己一步、一拃有多长，再数一数有几步、几拃。',
        words: '李四光每走一步大约是 85 厘米', pitfall: '每一步要尽量走得一样长。' })
  ]

  var BY_ID = {}
  CARDS.forEach(function (c) { BY_ID[c.id] = c })

  /* ---------- 错题 → 卡 ---------- */

  /* 题面 key → { tokens, a, op, b, ans }；只认加减（两个数或三个数连加连减） */
  function parse(key) {
    var t = String(key || '').trim().split(/\s+/)
    if (t.length !== 3 && t.length !== 5) return null
    var tokens = []
    for (var i = 0; i < t.length; i++) {
      if (i % 2) {
        var op = t[i] === '-' ? '−' : t[i] === '*' || t[i] === 'x' ? '×' : t[i] === '/' ? '÷' : t[i]
        /* 乘加、乘减（a × b ± c，人教二上）：× 只能在第一个 */
        var mulAdd = t.length === 5 && i === 1 && op === '×'
        if (op !== '+' && op !== '−' && !((op === '×' || op === '÷') && t.length === 3) && !mulAdd) return null
        tokens.push(op)
      } else {
        if (!/^\d+$/.test(t[i])) return null
        tokens.push(Number(t[i]))
      }
    }
    if (tokens[1] === '×' && tokens.length === 5) {
      var v = calc(tokens[0] * tokens[2], tokens[3], tokens[4])
      return v < 0 ? null : { tokens: tokens, a: tokens[0], op: '×', b: tokens[2], ans: v, mulAdd: true }
    }
    if (tokens[1] === '×') return { tokens: tokens, a: tokens[0], op: '×', b: tokens[2], ans: tokens[0] * tokens[2] }
    if (tokens[1] === '÷') {
      if (!tokens[2]) return null
      return { tokens: tokens, a: tokens[0], op: '÷', b: tokens[2], ans: Math.floor(tokens[0] / tokens[2]), rem: tokens[0] % tokens[2] }
    }
    var ans = calc(tokens[0], tokens[1], tokens[2])
    if (tokens.length === 5) ans = calc(ans, tokens[3], tokens[4])
    if (ans < 0) return null
    return { tokens: tokens, a: tokens[0], op: tokens[1], b: tokens[2], ans: ans }
  }

  /* 人教二年级（rj2a、rj2b）的口诀按大的乘数编：1～5 的口诀、6 的口诀（第二单元），7、8、9 的口诀（第五单元）；
     北师大按小的乘数编（2、5、3、4 的口诀，每句编到 × 9）。book 不传时按北师大 */
  function rjKj(book) { return /^rj[2-9]/.test(String(book || '')) }
  function skillOf(key, book) {
    var q = parse(key)
    if (!q) return null
    if (q.tokens.length === 5) return q.mulAdd ? 'mul-add' : 'chain'
    var a = q.a
    var b = q.b
    /* 二年级：表内乘除（乘数、除数、商都在 1～9） */
    if (q.op === '×') {
      if (a < 1 || b < 1 || a > 9 || b > 9) return null
      var f = Math.min(a, b)
      if (f === 1) return 'mul-meaning'
      if (rjKj(book)) { var g = Math.max(a, b); return g <= 5 ? 'rj-kj15' : g === 6 ? 'rj-kj6' : 'kj' + g }
      return f === 2 ? 'kj2' : f <= 4 ? 'kj34' : 'kj' + f
    }
    if (q.op === '÷') {
      if (b < 1 || b > 9 || q.ans < 1 || q.ans > 9) return null
      if (q.rem) return 'div-rem'
      return rjKj(book) && Math.max(b, q.ans) >= 7 ? 'rj-div9' : 'div-kj'
    }
    /* 二下：万以内加减（得数或算式里有超过 100 的数） */
    if (a > 100 || b > 100 || (q.op === '+' && a + b > 100)) {
      if (a % 10 === 0 && b % 10 === 0) return 'h100'
      return q.op === '+' ? 'add3' : 'sub3'
    }
    if (q.op === '+') {
      var s = a + b
      if (a === 0 || b === 0) return 'zero'
      if (s <= 5) return 'split5'
      if (s <= 9) return 'split69'
      if (s === 10) return 'split10'
      var big = Math.max(a, b)
      var small = Math.min(a, b)
      if (big < 10) return 'make10'
      if (a % 10 === 0 && b % 10 === 0) return 'tens'
      if (big === 10 && s < 20) return 'teen-place'
      if (s <= 20) return (big % 10) + small >= 10 ? 'add-c' : 'teen'
      if (big % 10 === 0 && small < 10) return 'tens-one'
      var carry = (a % 10) + (b % 10) >= 10
      if (small < 10) return carry ? 'add-c' : 'add-nc'
      if (small % 10 === 0) return 'add-nc'
      return carry ? 'vertical-c' : 'vertical'
    }
    if (b === 0 || a === b) return 'zero'
    if (a <= 5) return 'split5'
    if (a <= 9) return 'split69'
    if (a === 10) return 'split10'
    if (a <= 20) {
      if (b < 10 && a % 10 < b) return 'break10'
      if (a % 10 === 0 && b % 10 === 0) return 'tens'
      if (b === 10) return 'teen-place'
      return b < 10 ? 'teen' : 'vertical'
    }
    if (a % 10 === 0 && b % 10 === 0) return 'tens'
    if (a % 10 && (b === a % 10 || b === a - (a % 10))) return 'tens-one'
    var borrow = a % 10 < b % 10
    if (b < 10) return borrow ? 'sub-b' : 'add-nc'
    if (b % 10 === 0) return 'add-nc'
    return borrow ? 'vertical-b' : 'vertical'
  }

  /* ---------- 教材里的位置 ---------- */

  function family(book) {
    var B = T().BOOKS
    return B[book] && B[book].prev ? [B[book].prev, book] : [book]
  }

  /* 这张卡在这一册（或上一册）哪个单元教：{ book, unit }，没有就 null */
  function placeIn(c, book) {
    var fam = family(book)
    var best = null
    c.at.forEach(function (s) {
      var p = s.split(':')
      var i = fam.indexOf(p[0])
      if (i < 0) return
      var rank = i * 100 + Number(p[1])
      if (!best || rank < best.rank) best = { book: p[0], unit: Number(p[1]), rank: rank }
    })
    return best
  }

  /* 学到 book 第 unit 单元时，这张卡学过没有（上一册的都算学过） */
  function learned(c, book, unit) {
    var p = placeIn(c, book)
    if (!p) return false
    return p.book !== book || p.unit <= unit
  }

  function unitShort(name) {
    var m = /^第.单元/.exec(name)
    return m ? m[0] : name
  }

  /* 卡角上的小字：「人教一上 · 第五单元 · 凑十法」；别的教材的卡（孩子错题带出来的）只写名字 */
  function tagOf(c, book) {
    var p = placeIn(c, book)
    if (!p) return c.title
    var b = T().BOOKS[p.book]
    return b.short + ' · ' + unitShort(b.units[p.unit][0]) + ' · ' + c.title
  }

  /* 一张卡 → 给纸样用的样子；q 是孩子做错的那道题（有 make 时换成这道题当例子） */
  function resolve(c, book, q) {
    var made = q && c.make ? c.make(q) : null
    return {
      id: c.id,
      tag: tagOf(c, book),
      title: c.title,
      front: made ? made.front : c.front,
      back: made ? made.back : c.back,
      from: made ? q.tokens.join(' ') : ''
    }
  }

  /* 这一册第 unit 单元教的卡 */
  function unitCards(book, unit) {
    return CARDS.filter(function (c) {
      var p = placeIn(c, book)
      return p && p.book === book && p.unit === unit
    })
  }

  function hash(text) {
    var h = 0
    for (var i = 0; i < text.length; i++) h = (Math.imul(h, 31) + text.charCodeAt(i)) >>> 0
    return h
  }

  /*
   * 错题：[{ key, at }]（at 是打分时间，新的在前也行、乱序也行）→ [{ id, n, q }]，按错的次数多到少，
   * q 是最近一次错的那道题。
   */
  function wrongCards(wrong, book) {
    var map = {}
    var list = []
    ;(wrong || []).slice().sort(function (x, y) { return (y.at || 0) - (x.at || 0) }).forEach(function (w) {
      var id = skillOf(w.key, book)
      if (!id || !BY_ID[id]) return
      if (!map[id]) {
        map[id] = { id: id, n: 0, q: parse(w.key) }
        list.push(map[id])
      }
      map[id].n++
    })
    return list.sort(function (x, y) { return y.n - x.n })
  }

  /*
   * 二年级起（有 drop 的册）：错题只带出这一册还在练的题型对应的卡。刚升年级的两周里，一年级的错题
   * （5 的分与合、十几加几）不再挑出来；20 以内进位加、退位减二年级口算还在练，凑十、破十照旧挑。
   * 做法：把学到这个单元为止的口算题型各抽一批题，看它们落到哪些卡。
   * 一年级的册返回 null（不筛）。
   */
  var LIVE = {}
  function liveCards(book, unit) {
    var K = T()
    var b = K.BOOKS[book]
    if (!b || !b.drop || !K.generate || !K.learnedTags) return null
    var k = book + ':' + unit
    if (LIVE[k]) return LIVE[k]
    var out = {}
    /* 这一册学到这个单元为止的卡都算；上一册的卡要在某个还在练的题型里占到一成以上（偶尔落进去的不算，
       比如两位数减一位数里碰巧出了 15 − 3） */
    CARDS.forEach(function (c) {
      var p = placeIn(c, book)
      if (p && p.book === book && p.unit <= unit) out[c.id] = true
    })
    K.learnedTags(book, unit).forEach(function (tag) {
      var w = {}
      w[tag] = 1
      var qs = (K.generate({ weights: w, count: 80, seed: 11 }) || {}).questions || []
      var n = {}
      qs.forEach(function (q) {
        var id = skillOf(q.key, book)
        if (id) n[id] = (n[id] || 0) + 1
      })
      Object.keys(n).forEach(function (id) { if (n[id] >= qs.length / 10) out[id] = true })
    })
    LIVE[k] = out
    return out
  }

  /*
   * 一页挑哪些卡。opts：{ book, unit, wrong: [{ key, at }], today 'YYYY-MM-DD', per }
   * 返回 [{ card（resolve 过的）, why: 'wrong' | 'unit' | 'review', n（错了几次） }]，最多 per 张。
   *   1. 错题对应的卡，先放最多半页；2. 这个单元的卡；3. 剩下的错题卡；4. 前面学过的卡，按日子轮着补满。
   */
  function pick(opts) {
    var book = opts.book
    var unit = opts.unit
    var per = opts.per || 6
    var out = []
    var used = {}
    function add(c, why, w) {
      if (out.length >= per || used[c.id]) return
      used[c.id] = true
      out.push({ card: resolve(c, book, w && w.q), why: why, n: w ? w.n : 0 })
    }
    var live = liveCards(book, unit)
    var wrong = wrongCards(opts.wrong, book).filter(function (w) { return !live || live[w.id] })
    var half = Math.ceil(per / 2)
    wrong.slice(0, half).forEach(function (w) { add(BY_ID[w.id], 'wrong', w) })
    unitCards(book, unit).forEach(function (c) { add(c, 'unit') })
    wrong.forEach(function (w) { add(BY_ID[w.id], 'wrong', w) })
    var before = CARDS.filter(function (c) {
      var p = placeIn(c, book)
      return p && learned(c, book, unit) && !(p.book === book && p.unit === unit)
    })
    if (before.length) {
      /* 离现在近的单元先复习，起点按日子轮转，隔天印出来不完全一样 */
      var rank = function (c) { return placeIn(c, book).rank }
      var rest = before.slice().sort(function (x, y) { return rank(y) - rank(x) })
      var start = hash(String(opts.today) + ':' + book + ':' + unit) % rest.length
      rest.slice(start).concat(rest.slice(0, start)).forEach(function (c) { add(c, 'review') })
    }
    return out
  }

  /* 这一册全套（按单元顺序） */
  function bookCards(book) {
    return CARDS.filter(function (c) {
      var p = placeIn(c, book)
      return p && p.book === book
    }).sort(function (x, y) { return placeIn(x, book).rank - placeIn(y, book).rank })
      .map(function (c) { return resolve(c, book, null) })
  }

  root.SumSum = root.SumSum || {}
  root.SumSum.mathCards = {
    CARDS: CARDS,
    BY_ID: BY_ID,
    parse: parse,
    skillOf: skillOf,
    placeIn: placeIn,
    learned: learned,
    tagOf: tagOf,
    resolve: resolve,
    unitCards: unitCards,
    wrongCards: wrongCards,
    pick: pick,
    bookCards: bookCards
  }
})(typeof window !== 'undefined' ? window : globalThis)
