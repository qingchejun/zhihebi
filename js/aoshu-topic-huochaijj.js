/**
 * 知识点「火柴棒游戏（进阶）」（对照学而思大白本一年级第 3 讲 火柴棒趣题；拆题笔记 docs/dabaiben-1/03-火柴棒趣题.md）。
 * 普通课「火柴棒游戏」讲的是一排连着的图形用几根；这一课用火柴棒摆数字（七段式：1 两根、7 三根、4 四根，
 * 2 3 5 五根，0 6 9 六根，8 七根）。method，四招：
 *   第一招 先数根数：根数一定、全部用上，摆最大 / 最小的数，或者数一数能摆几个数。题型 shu。
 *   第二招 拿走、添上：拿走（添上）几根，从最高位起让每一位变大（变小），根数正好用完。题型 bian。
 *   第三招 移一移：移动 = 拿走 + 添上，拿出来几根就放进去几根。题型 yi。
 *   第四招 算式移火柴：先算一算差多少，再看哪一根能挪。题型 suan。
 * 答案全部穷举算出（每一位试 0～9）；「1」也可能摆在左边一竖，两种摆法答案不一样的题不出。
 * tools/check-aoshu-gen.js 的 checkHuochaijj 另写一套穷举，从 key 重算。
 */
(function (root) {
  'use strict'

  var U = root.SumSum.aoshu.util
  var R = U.randInt

  /* ---------------- 七段数字 ---------------- */
  /* 段名：a 上 b 右上 c 右下 d 下 e 左下 f 左上 g 中（和「火柴棒算式」板块同一套） */
  var SEG = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg']
  var BIT = { a: 1, b: 2, c: 4, d: 8, e: 16, f: 32, g: 64 }
  function mk(s) { var m = 0; for (var i = 0; i < s.length; i++) m |= BIT[s[i]]; return m }
  var M = SEG.map(mk)
  var M1L = mk('ef') // 1 摆在左边一竖
  function pop(m) { var n = 0; while (m) { n += m & 1; m >>= 1 } return n }
  var CNT = M.map(pop) // [6,2,5,5,4,5,6,3,7,6]
  function shapes(t, alt) { return t === 1 && alt ? [M[1], M1L] : [M[t]] }
  function sticksOf(str) { var n = 0; for (var i = 0; i < str.length; i++) n += CNT[+str[i]]; return n }

  /* ---------------- 拿走 / 添上 / 移动：每一位试 0～9 ---------------- */
  /* mode: rem 拿走 k 根 / add 添上 k 根 / move 移动 k 根；want: max / min。返回最好的数（字符串）和每位的变化 */
  function solveChange(src, k, mode, want, alt) {
    var ds = src.split('').map(Number)
    var n = ds.length
    var opt = ds.map(function (s) {
      var o = []
      for (var t = 0; t <= 9; t++) shapes(t, alt).forEach(function (m) {
        var rem = pop(M[s] & ~m), add = pop(m & ~M[s])
        if (mode === 'rem' && add) return
        if (mode === 'add' && rem) return
        if (rem > k || add > k) return
        o.push({ t: t, rem: rem, add: add })
      })
      return o
    })
    var best = null, bestPlan = null, cnt = 0
    var cur = [], plan = []
    function rec(i, r, a) {
      if (r > k || a > k) return
      if (i === n) {
        if (mode === 'rem' && r !== k) return
        if (mode === 'add' && a !== k) return
        if (mode === 'move' && (r !== k || a !== k)) return
        var s = cur.join('')
        if (s === src) return
        cnt++
        if (best === null || (want === 'max' ? s > best : s < best)) { best = s; bestPlan = plan.slice() }
        return
      }
      opt[i].forEach(function (o) {
        if (i === 0 && n > 1 && o.t === 0) return
        cur[i] = o.t; plan[i] = o
        rec(i + 1, r + o.rem, a + o.add)
      })
    }
    rec(0, 0, 0)
    return best === null ? null : { best: best, plan: bestPlan, count: cnt }
  }

  /* ---------------- 根数一定：全部用上 ---------------- */
  /* 位数 L、根数 n：最大 / 最小（从最高位起挑，剩下的要够摆、也不能多） */
  function greedy(L, n, want) {
    var out = '', rest = n, steps = []
    for (var i = 0; i < L; i++) {
      var left = L - 1 - i
      var order = want === 'max' ? [9, 8, 7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
      var got = -1, no = []
      for (var j = 0; j < 10; j++) {
        var d = order[j]
        if (i === 0 && L > 1 && d === 0) continue
        var r = rest - CNT[d]
        if (r >= 2 * left && r <= 7 * left) { got = d; break }
        /* 比它好、却放不下的：记下为什么（同样根数的只记一次） */
        if (!no.some(function (x) { return CNT[x.d] === CNT[d] })) no.push({ d: d, r: r, why: r < 2 * left ? 'few' : 'many' })
      }
      if (got < 0) return null
      steps.push({ d: got, used: CNT[got], rest: rest - CNT[got], left: left, no: no })
      out += got
      rest -= CNT[got]
    }
    return { num: out, steps: steps }
  }
  /* L 位数里正好用 n 根的全部（不以 0 开头；L = 1 时 0 也算） */
  function allWith(L, n) {
    var res = []
    var lo = L === 1 ? 0 : Math.pow(10, L - 1), hi = Math.pow(10, L)
    for (var x = lo; x < hi; x++) if (sticksOf(String(x)) === n) res.push(String(x))
    return res
  }

  /* ---------------- 算式 ---------------- */
  /* 记号：数字 {t:'d', m}，加减号 {t:'op', m}（1 = 横，2 = 竖；+ = 3，− = 1），等号 {t:'eq'} 不动 */
  function tokens(eq) {
    var out = []
    for (var i = 0; i < eq.length; i++) {
      var c = eq[i]
      if (c >= '0' && c <= '9') out.push({ t: 'd', m: M[+c] })
      else if (c === '+') out.push({ t: 'op', m: 3 })
      else if (c === '-') out.push({ t: 'op', m: 1 })
      else if (c === '=') out.push({ t: 'eq' })
    }
    return out
  }
  var DIG = {}
  M.forEach(function (m, d) { DIG[m] = String(d) })
  function untoken(tk) {
    var s = ''
    for (var i = 0; i < tk.length; i++) {
      var x = tk[i]
      if (x.t === 'eq') s += '='
      else if (x.t === 'op') { if (x.m === 3) s += '+'; else if (x.m === 1) s += '-'; else return null }
      else { if (DIG[x.m] == null) return null; s += DIG[x.m] }
    }
    return s
  }
  /* 算式对不对：数不以 0 开头（单个 0 可以），从左往右算，中间不能出负数 */
  function holds(eq) {
    var sides = eq.split('=')
    if (sides.length !== 2) return false
    function val(side) {
      var parts = side.split(/([+-])/)
      if (parts.some(function (p, i) { return i % 2 === 0 && (!p || (p.length > 1 && p[0] === '0')) })) return null
      var v = +parts[0]
      for (var i = 1; i < parts.length; i += 2) {
        v = parts[i] === '+' ? v + +parts[i + 1] : v - +parts[i + 1]
        if (v < 0) return null
      }
      return v
    }
    var l = val(sides[0]), r = val(sides[1])
    return l !== null && r !== null && l === r
  }
  /* 移动一根火柴能得到的全部算式（含错的），连同挪的是哪一根 */
  function oneMoves(eq) {
    var tk = tokens(eq)
    var out = []
    var BITS = [1, 2, 4, 8, 16, 32, 64]
    for (var i = 0; i < tk.length; i++) {
      if (tk[i].t === 'eq') continue
      var fromBits = tk[i].t === 'op' ? [2] : BITS
      fromBits.forEach(function (b) {
        if (!(tk[i].m & b)) return
        for (var j = 0; j < tk.length; j++) {
          if (tk[j].t === 'eq') continue
          var toBits = tk[j].t === 'op' ? [2] : BITS
          toBits.forEach(function (b2) {
            if (i === j && b === b2) return
            var mj = i === j ? (tk[j].m & ~b) : tk[j].m
            if (mj & b2) return
            var nt = tk.map(function (x) { return { t: x.t, m: x.m } })
            nt[i].m &= ~b
            nt[j].m |= b2
            var s = untoken(nt)
            if (s) out.push({ eq: s, from: i, to: j, fb: b, tb: b2 })
          })
        }
      })
    }
    return out
  }
  function fixes(eq) {
    var seen = {}
    return oneMoves(eq).filter(function (m) {
      if (m.eq === eq || !holds(m.eq) || seen[m.eq]) return false
      seen[m.eq] = 1
      return true
    })
  }
  function pretty(eq) { return eq.replace(/-/g, ' − ').replace(/\+/g, ' + ').replace(/=/g, ' = ') }

  /* ---------------- 画火柴 ---------------- */
  /* 数字格 14×26：左 x=2、右 x=12，上 y=2、中 y=13、下 y=24；加减号、等号格宽 12 */
  var GEO = {
    a: [2, 2, 12, 2], b: [12, 2, 12, 13], c: [12, 13, 12, 24], d: [2, 24, 12, 24],
    e: [2, 13, 2, 24], f: [2, 2, 2, 13], g: [2, 13, 12, 13]
  }
  var OPG = { 1: [1, 13, 11, 13], 2: [6, 8, 6, 18] }
  var EQG = [[1, 10, 11, 10], [1, 16, 11, 16]]
  var LET = 'abcdefg'
  function r2(n) { return Math.round(n * 100) / 100 }
  /* kind: '' 普通 / 'rm' 拿走的（虚线 + 叉）/ 'add' 添上的（底下垫灰带） */
  function stick(p, kind) {
    var x1 = p[0], y1 = p[1], x2 = p[2], y2 = p[3]
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy)
    var ux = dx / len, uy = dy / len
    var ax = r2(x1 + ux * 1.1), ay = r2(y1 + uy * 1.1), bx = r2(x2 - ux * 1.1), by = r2(y2 - uy * 1.1)
    var line = '<line x1="' + ax + '" y1="' + ay + '" x2="' + bx + '" y2="' + by + '"'
    if (kind === 'rm') {
      var mx = (ax + bx) / 2, my = (ay + by) / 2
      return line + ' stroke="#999" stroke-width="1.6" stroke-dasharray="2 1.6"/>' +
        '<path d="M' + r2(mx - 2.2) + ' ' + r2(my - 2.2) + 'L' + r2(mx + 2.2) + ' ' + r2(my + 2.2) + 'M' + r2(mx + 2.2) + ' ' + r2(my - 2.2) + 'L' + r2(mx - 2.2) + ' ' + r2(my + 2.2) + '" stroke="#000" stroke-width="1.2"/>'
    }
    var s = ''
    if (kind === 'add') s += line + ' stroke="#bbb" stroke-width="5.2" stroke-linecap="round"/>'
    return s + line + ' stroke="#000" stroke-width="2.3" stroke-linecap="round"/>' +
      '<circle cx="' + ax + '" cy="' + ay + '" r="1.55" fill="#000"/>'
  }
  /*
   * 一串数字 / 算式。marks：每个字符一项 {rm: 掩码, add: 掩码}（解析里标出动了哪几根）。
   * 字符：0～9、+、-（画成 −）、=、空格（窄空）。
   */
  function figSVG(str, opt) {
    opt = opt || {}
    var x = 0, body = '', marks = opt.marks || []
    for (var i = 0; i < str.length; i++) {
      var c = str[i], mk2 = marks[i] || {}, parts = ''
      if (c === ' ') { x += 6; continue }
      if (c >= '0' && c <= '9') {
        var m = M[+c] | (mk2.rm || 0)
        LET.split('').forEach(function (L, k) {
          var b = 1 << k
          if (m & b) parts += stick(GEO[L], (mk2.rm || 0) & b ? 'rm' : (mk2.add || 0) & b ? 'add' : '')
        })
        body += '<g transform="translate(' + x + ' 0)">' + parts + '</g>'
        x += 17
      } else if (c === '+' || c === '-') {
        var om = (c === '+' ? 3 : 1) | (mk2.rm || 0)
        ;[1, 2].forEach(function (b) {
          if (om & b) parts += stick(OPG[b], (mk2.rm || 0) & b ? 'rm' : (mk2.add || 0) & b ? 'add' : '')
        })
        body += '<g transform="translate(' + x + ' 0)">' + parts + '</g>'
        x += 15
      } else if (c === '=') {
        EQG.forEach(function (p) { parts += stick(p, '') })
        body += '<g transform="translate(' + x + ' 0)">' + parts + '</g>'
        x += 15
      }
    }
    var W = x
    return '<svg class="' + (opt.cls || 'fig-hc') + '"' + (opt.style ? ' style="' + opt.style + '"' : '') +
      ' viewBox="-1 0 ' + (W + 1) + ' 27" width="' + (W + 1) + '" height="27" aria-label="' + str + '">' + body + '</svg>'
  }
  /* 拿走 / 添上 / 移动后的样子：每位标出拿走（虚线）和添上（灰带）的 */
  function changeMarks(src, dst) {
    return dst.split('').map(function (c, i) {
      var a = M[+src[i]], b = M[+c]
      return { rm: a & ~b, add: b & ~a }
    })
  }
  function sol(sd) { return '<div class="sol-diagram">' + sd + '</div>' }
  var REF = '0123456789'

  /* ---------------- ① 先数根数 ---------------- */
  var WEI = ['', '一', '两', '三', '四']
  var POS = { 1: ['个位'], 2: ['十位', '个位'], 3: ['百位', '十位', '个位'], 4: ['千位', '百位', '十位', '个位'] }
  function genShu(s) {
    var d = s.difficulty || 'L1'
    var kind = U.pick({ L1: ['max', 'min', 'cnt'], L2: ['max', 'min', 'cnt', 'cnt3'], L3: ['cntall', 'maxany', 'diff', 'max4', 'min4'] }[d])
    var L = kind === 'cnt3' ? 3 : kind === 'max4' || kind === 'min4' ? 4 : d === 'L1' ? 2 : kind === 'cnt' ? 2 : 3
    if (kind === 'max4') kind = 'max'
    if (kind === 'min4') kind = 'min'
    if (kind === 'cnt3') kind = 'cnt'
    var n, ans, stem, sl = [], unit = '', label, suffix, ansText
    var head = '用火柴棒摆数字（摆法见下图），'
    if (kind === 'max' || kind === 'min') {
      n = R(2 * L + 1, 7 * L - 2)
      var all = allWith(L, n)
      if (all.length < 3) return null
      var g = greedy(L, n, kind)
      ans = +g.num
      var want = kind === 'max' ? all[all.length - 1] : all[0]
      if (g.num !== want) return null
      var w = kind === 'max' ? '最大' : '最小'
      stem = head + '用 ' + n + ' 根火柴，全部用上，摆一个' + w + '的' + WEI[L] + '位数。这个数是多少？'
      sl.push({ tag: '想一想', text: '每一位最少 2 根（1）、最多 7 根（8）。从' + POS[L][0] + '起，每一位挑' + (kind === 'max' ? '最大' : '最小') + '的数' + (kind === 'min' ? '（' + POS[L][0] + '不能是 0）' : '') + '，剩下的根数还要够摆后面几位，也不能多出来。' })
      g.steps.forEach(function (st, i) {
        if (!st.left) {
          var same = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(function (x) { return CNT[x] === st.used })
          sl.push({ tag: POS[L][i], text: '剩 ' + st.used + ' 根' + (same.length > 1 ? '，能摆 ' + same.join('、') + '，挑' + (kind === 'max' ? '最大' : '最小') + '的 ' + st.d : '，正好摆 ' + st.d) + '。' })
          return
        }
        var x = st.no[0]
        var why = x ? '放 ' + x.d + ' 剩 ' + Math.max(x.r, 0) + ' 根，' + (x.why === 'few' ? '后面 ' + st.left + ' 位不够摆' : '后面 ' + st.left + ' 位最多用 ' + 7 * st.left + ' 根，用不完') + '；' : ''
        sl.push({ tag: POS[L][i], text: why + '放 ' + st.d + '（' + st.used + ' 根），还剩 ' + st.rest + ' 根。' })
      })
      sl.push({ tag: '验一验', text: g.num.split('').map(function (c) { return CNT[+c] }).join(' + ') + ' = ' + n + '（根）✓' })
      label = '答：这个数是'; suffix = '。'; ansText = w + '的' + WEI[L] + '位数是 ' + ans + '。'
    } else if (kind === 'cnt' || kind === 'cntall') {
      var lens = kind === 'cntall' ? [1, 2, 3, 4] : [L]
      n = kind === 'cntall' ? R(7, 9) : L === 2 ? R(d === 'L1' ? 5 : 6, d === 'L1' ? 8 : 10) : R(7, 9)
      var lists = lens.map(function (l) { return { l: l, xs: allWith(l, n) } }).filter(function (o) { return o.xs.length })
      ans = 0
      lists.forEach(function (o) { ans += o.xs.length })
      if (ans < 3 || ans > 22) return null
      if (kind === 'cntall' && lists.some(function (o) { return o.l === 1 && o.xs.indexOf('0') >= 0 })) return null
      stem = head + '用 ' + n + ' 根火柴，全部用上，能摆出多少个不同的' + (kind === 'cntall' ? '数（一位数、两位数……都算）' : WEI[L] + '位数') + '？'
      sl.push({ tag: '想一想', text: '先记根数：1 是 2 根，7 是 3 根，4 是 4 根，2 3 5 是 5 根，0 6 9 是 6 根，8 是 7 根。把 ' + n + ' 根分到每一位上，再排一排。' })
      lists.forEach(function (o) {
        /* 按每位的根数分组：2+6、3+5…… */
        var grp = {}, order = []
        o.xs.forEach(function (x) {
          var k = x.split('').map(function (c) { return CNT[+c] }).sort(function (a, b) { return a - b }).join('+')
          if (!grp[k]) { grp[k] = []; order.push(k) }
          grp[k].push(x)
        })
        order.sort()
        sl.push({ tag: WEI[o.l] + '位数', text: order.map(function (k) { return k + '：' + grp[k].join('、') }).join('；') + '，共 ' + o.xs.length + ' 个。' })
      })
      if (lists.length > 1) sl.push({ tag: '加起来', text: lists.map(function (o) { return o.xs.length }).join(' + ') + ' = ' + ans + '（个）。' })
      sl.push({ tag: '小心陷阱', text: '最高位不能是 0；同样几根换个顺序是另一个数（' + (lists[lists.length - 1].xs.length > 1 ? '如 ' + lists[lists.length - 1].xs.slice(0, 2).join(' 和 ') : '要一个个排') + '）。' })
      unit = '个'; label = '答：能摆出'; suffix = '个。'; ansText = '能摆出 ' + ans + ' 个。'
    } else if (kind === 'maxany') {
      n = R(9, 13)
      var digits = Math.floor(n / 2)
      var num = (n % 2 ? '7' : '1') + new Array(digits).join('1')
      ans = num
      stem = head + '用 ' + n + ' 根火柴，全部用上，能摆出的最大的数是多少？（几位数都行）'
      sl.push({ tag: '想一想', text: '位数越多，数越大。每一位最少要 2 根（摆 1），' + n + ' 根最多摆 ' + digits + ' 位。' })
      sl.push({ tag: '摆一摆', text: n % 2 ? digits + ' 个 1 用 ' + 2 * digits + ' 根，还多 1 根；把最高位的 1 添 1 根变成 7（3 根）：' + num + '。' : digits + ' 个 1 正好用 ' + n + ' 根：' + num + '。' })
      sl.push({ tag: '验一验', text: num.split('').map(function (c) { return CNT[+c] }).join(' + ') + ' = ' + n + '（根）✓' })
      label = '答：最大的数是'; suffix = '。'; ansText = '最大的数是 ' + num + '。'
    } else { /* diff：最大的三位数 − 最小的三位数（大白本第 15 题） */
      n = R(13, 19)
      var gx = greedy(3, n, 'max'), gn = greedy(3, n, 'min')
      if (!gx || !gn || gx.num === gn.num) return null
      ans = +gx.num - +gn.num
      if (gn.num[1] === '1' && gn.num[2] === '1') return null
      stem = head + '用 ' + n + ' 根火柴，全部用上，先摆一个最大的三位数，再摆一个最小的三位数。这两个数相差多少？'
      sl.push({ tag: '想一想', text: '每一位 2～7 根。从百位起挑，剩下的根数要够摆后面两位（4～14 根）。' })
      sl.push({ tag: '最大', text: gx.steps.map(function (st, i) { return POS[3][i] + ' ' + st.d + '（' + st.used + ' 根）' }).join('，') + '：' + gx.num + '。' })
      sl.push({ tag: '最小', text: gn.steps.map(function (st, i) { return POS[3][i] + ' ' + st.d + '（' + st.used + ' 根）' }).join('，') + '：' + gn.num + '。' })
      sl.push({ tag: '算一算', text: gx.num + ' − ' + gn.num + ' = ' + ans + '。' })
      label = '答：相差'; suffix = '。'; ansText = '相差 ' + ans + '。'
    }
    return {
      topic: 'huochaijj', variant: 'shu', stem: stem,
      stemHTML: stem + '<div>' + figSVG(REF, { cls: 'fig-hcr' }) + '</div>',
      answer: ans, unit: unit, ansLabel: label, ansSuffix: suffix, workLabel: '分一分',
      solution: sl.concat([{ tag: '答', text: ansText }]), theme: kind,
      key: 'shu:' + kind + ':' + L + ':' + n
    }
  }

  /* ---------------- ② 拿走、添上  ③ 移一移 ---------------- */
  var VERB = { rem: '拿走', add: '添上', move: '移动' }
  function planText(src, res, mode) {
    var L = src.length, out = []
    res.plan.forEach(function (o, i) {
      var a = +src[i]
      if (o.t === a && !o.rem && !o.add) return
      var how = mode === 'rem' ? '拿掉 ' + o.rem + ' 根' : mode === 'add' ? '添上 ' + o.add + ' 根' :
        o.rem && o.add ? (o.rem === 1 && o.add === 1 ? '自己挪 1 根' : '拿出 ' + o.rem + ' 根、放进 ' + o.add + ' 根') : o.rem ? '拿出 ' + o.rem + ' 根' : '放进 ' + o.add + ' 根'
      out.push(POS[L][i] + ' ' + a + ' → ' + o.t + '（' + how + '）')
    })
    return out
  }
  function genChange(s, mode) {
    var d = s.difficulty || 'L1'
    var L = d === 'L1' ? 2 : d === 'L2' ? 3 : U.pick([3, 4, 4])
    var k
    if (mode === 'move') k = d === 'L1' ? 1 : d === 'L2' ? R(1, 2) : R(2, 3)
    else k = d === 'L1' ? R(1, 2) : d === 'L2' ? R(2, 3) : R(3, 5)
    var want = U.rand() < 0.6 ? 'max' : 'min'
    /* 拿走：多用根数多的数字；添上：多用根数少的 */
    var pool = mode === 'rem' ? [8, 8, 9, 6, 0, 9, 8, 3, 5, 2, 7] : mode === 'add' ? [1, 7, 4, 1, 7, 3, 5, 2, 0, 6] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 2, 3, 5, 6, 9]
    var src = ''
    for (var i = 0; i < L; i++) src += U.pick(pool)
    if (src[0] === '0') return null
    var r = solveChange(src, k, mode, want, false)
    if (!r || r.count < 2) return null
    var r2x = solveChange(src, k, mode, want, true)
    if (!r2x || r2x.best !== r.best) return null
    /* 不能是「什么都不想、最高位直接拉满」就完事：答案的最高位要和原来不同，或者别的位也动了 */
    if (mode !== 'move' && r.count < 3) return null
    if (d === 'L1' && mode === 'move' && r.count < 2) return null
    var w = want === 'max' ? '最大' : '最小'
    var ans = +r.best
    var stem = '用火柴棒摆了一个' + WEI[L] + '位数 ' + src + '（如图）。' +
      (mode === 'rem' ? '拿走 ' + k + ' 根火柴，剩下的还要是一个' + WEI[L] + '位数' :
        mode === 'add' ? '在这个数上添 ' + k + ' 根火柴（不另摆一位），变成一个新的' + WEI[L] + '位数' :
          '移动其中 ' + k + ' 根火柴（还放在这个数里，不另摆一位），变成一个新的' + WEI[L] + '位数') +
      '。这个数' + w + '是多少？'
    var sl = []
    if (mode === 'move') sl.push({ tag: '想一想', text: '移动 ' + k + ' 根 = 拿出 ' + k + ' 根 + 放进 ' + k + ' 根。从' + POS[L][0] + '起，看每一位能变成几，让' + (want === 'max' ? '高位先变大' : '高位先变小（' + POS[L][0] + '不能是 0）') + '。' })
    else sl.push({ tag: '想一想', text: (mode === 'rem' ? '拿走：变成的数字，火柴本来就在原来的数字里' : '添上：原来的火柴都留着，再添几根') + '。从' + POS[L][0] + '起，让' + (want === 'max' ? '高位先变大' : '高位先变小（' + POS[L][0] + '不能是 0）') + '，' + VERB[mode] + '的根数要正好 ' + k + ' 根。' })
    sl.push({ tag: '变一变', text: planText(src, r, mode).join('；') + '。' })
    var tr = 0, ta = 0
    r.plan.forEach(function (o) { tr += o.rem; ta += o.add })
    sl.push({ tag: '验一验', text: mode === 'rem' ? '一共拿掉 ' + tr + ' 根 ✓' : mode === 'add' ? '一共添上 ' + ta + ' 根 ✓' : '拿出 ' + tr + ' 根，放进 ' + ta + ' 根，一样多 ✓' })
    var ans2 = r.best
    return {
      topic: 'huochaijj', variant: mode === 'move' ? 'yi' : 'bian', stem: stem,
      stemHTML: stem + '<div>' + figSVG(src) + '</div>',
      diagramHTML: sol(figSVG(ans2, { marks: changeMarks(src, ans2), cls: 'fig-hcs' }) + '<span class="hc-note">虚线是拿走的，带灰边的是添上的</span>'),
      answer: ans, unit: '', ansLabel: '答：' + w + '是', ansSuffix: '。', workLabel: '变一变',
      solution: sl.concat([{ tag: '答', text: w + '是 ' + ans + '。' }]), theme: mode + want,
      key: (mode === 'move' ? 'yi' : 'bian') + ':' + mode + ':' + src + ':' + k + ':' + want
    }
  }
  function genBian(s) { return genChange(s, U.rand() < 0.5 ? 'rem' : 'add') }
  function genYi(s) { return genChange(s, 'move') }

  /* ---------------- ④ 算式移火柴 ---------------- */
  function tokPos(eq) {
    /* 第 i 个记号是哪个数的第几位，或者是哪个符号 */
    var out = [], num = '', start = 0, nums = []
    for (var i = 0; i <= eq.length; i++) {
      var c = eq[i]
      if (c >= '0' && c <= '9') { if (!num) start = out.length; num += c; out.push({ t: 'd', c: c }) } else {
        if (num) { for (var k = start; k < out.length; k++) { out[k].num = num; out[k].pos = k - start } nums.push(num); num = '' }
        if (c) out.push({ t: c === '=' ? 'eq' : 'op', c: c })
      }
    }
    return out
  }
  function moveText(from, to) {
    var a = tokPos(from), b = tokPos(to)
    var fi = -1, ti = -1
    for (var i = 0; i < a.length; i++) {
      var ma = tokens(from)[i].m, mb = tokens(to)[i].m
      if (ma & ~mb) fi = i
      if (mb & ~ma) ti = i
    }
    var eqAt = a.findIndex(function (x) { return x.t === 'eq' })
    function who(i, side) {
      var x = side[i]
      if (x.t === 'op') return x.c === '+' ? '加号' : '减号'
      /* 同一个数出现两次就说是等号哪边的；同一个数里有两个一样的数字就说哪一位 */
      var twice = side.filter(function (y, k) { return y.t === 'd' && y.pos === 0 && y.num === x.num && k !== i - x.pos }).length > 0
      var where = twice ? (i < eqAt ? '等号左边的 ' : '等号右边的 ') : ''
      var dup = x.num.split(x.c).length > 2
      var place = dup ? (x.num.length - x.pos === 2 ? '十位的 ' : x.num.length - x.pos === 1 ? '个位的 ' : '百位的 ') : ''
      return x.num.length > 1 ? where + x.num + ' ' + (place || '的 ') + x.c : where + x.c
    }
    if (fi === ti) return who(fi, a) + ' 自己挪 1 根，变成 ' + b[fi].c
    var p1 = a[fi].t === 'op' ? '加号竖的那根拿下来（加号变减号）' : who(fi, a) + ' 拿走 1 根变成 ' + b[fi].c
    var p2 = b[ti].t === 'op' ? '放到减号上变加号' : '放到 ' + who(ti, a) + ' 上变成 ' + b[ti].c
    return p1 + '，' + p2
  }
  function calcText(eq) {
    var sides = eq.split('=')
    var parts = sides[0].split(/([+-])/), v = +parts[0]
    for (var i = 1; i < parts.length; i += 2) v = parts[i] === '+' ? v + +parts[i + 1] : v - +parts[i + 1]
    return { v: v, r: +sides[1] }
  }
  function genSuan(s) {
    var d = s.difficulty || 'L1'
    var kind = d === 'L1' ? 'fix' : d === 'L2' ? U.pick(['fix', 'op', 'op']) : U.pick(['fix3', 'fix3', 'keep'])
    var T
    if (kind === 'fix3' || kind === 'keep') {
      var a = R(10, 79), b = R(10, 79), c = R(2, 9)
      if (U.rand() < 0.5) { var t = b; b = c; c = t }
      if (a + b + c > 99) return null
      T = a + '+' + b + '+' + c + '=' + (a + b + c)
    } else {
      var x = R(10, 89), y = R(10, 89)
      if (U.rand() < 0.5 && x + y <= 99) T = x + '+' + y + '=' + (x + y)
      else if (x - y >= 10) T = x + '-' + y + '=' + (x - y)
      else return null
    }
    var F, sol1
    if (kind === 'keep') {
      F = T
      var fx = fixes(F)
      if (fx.length !== 1) return null
      sol1 = fx[0].eq
    } else {
      var wrongs = oneMoves(T).filter(function (m) { return !holds(m.eq) })
      if (!wrongs.length) return null
      var w0 = U.pick(wrongs)
      F = w0.eq
      var fx2 = fixes(F)
      if (fx2.length !== 1 || fx2[0].eq !== T) return null
      sol1 = T
      var opMoved = F.replace(/\d/g, '') !== T.replace(/\d/g, '')
      if (kind === 'fix' && opMoved) return null
      if (kind === 'op' && !opMoved) return null
    }
    /* 错的算式也要每个数都像样（不以 0 开头） */
    if (/(^|[+\-=])0\d/.test(F)) return null
    var cf = calcText(F), cs = calcText(sol1)
    /* 错的算式左边也要算得出来（不出负数），孩子才能先算一算 */
    if (!/^\d+([+-]\d+)*=\d+$/.test(F) || cf.v < 0 || F.split('=')[0].split(/[+-]/).length !== sol1.split('=')[0].split(/[+-]/).length) return null
    var partsF = F.split('=')[0].split(/([+-])/), run = +partsF[0]
    for (var pi = 1; pi < partsF.length; pi += 2) { run = partsF[pi] === '+' ? run + +partsF[pi + 1] : run - +partsF[pi + 1]; if (run < 0) return null }
    var stem = kind === 'keep'
      ? '下面火柴棒摆的算式是对的。移动 1 根火柴，变成另一个也对的算式。新的算式是什么？'
      : '下面火柴棒摆的算式不对。移动 1 根火柴，让算式变对。改对的算式是什么？'
    var sl = []
    if (kind === 'keep') {
      sl.push({ tag: '想一想', text: '算式本来是对的，移一根还要对：一个数变小几，另一个数（或者等号右边）就要跟着变。' })
    } else {
      sl.push({ tag: '算一算', text: pretty(F.split('=')[0]) + ' = ' + cf.v + '，不是 ' + cf.r + '，' + (cf.v > cf.r ? '左边多了 ' + (cf.v - cf.r) : '左边少了 ' + (cf.r - cf.v)) + '。' })
      sl.push({ tag: '想一想', text: F.replace(/\d/g, '') !== sol1.replace(/\d/g, '') ? '一个数变一点补不上，看看加号、减号能不能变：加号拿走竖的那根就是减号。' : '加减号不用动：找一个数拿掉 1 根、另一个数添上 1 根（或者一个数字自己挪 1 根），让两边一样多。' })
    }
    sl.push({ tag: '移一移', text: moveText(F, sol1) + '：' + pretty(sol1) + '。' })
    sl.push({ tag: '验一验', text: pretty(sol1.split('=')[0]) + ' = ' + cs.v + ' ✓' })
    var marks = (function () {
      var a1 = tokens(F), b1 = tokens(sol1)
      return a1.map(function (t, i) { return t.t === 'eq' ? {} : { rm: t.m & ~b1[i].m, add: b1[i].m & ~t.m } })
    })()
    /* figSVG 按字符画，等号算一个字符，和 tokens 一一对应 */
    return {
      topic: 'huochaijj', variant: 'suan', stem: stem,
      stemHTML: stem + '<div>' + figSVG(F) + '</div>',
      diagramHTML: sol(figSVG(sol1, { marks: marks, cls: 'fig-hcs' }) + '<span class="hc-note">虚线是拿走的，带灰边的是放上去的</span>'),
      answer: pretty(sol1), unit: '', ansLabel: '答：', ansSuffix: '', workLabel: '算一算', ansFields: [['算一算', 'wide'], ['答：改对的算式', 'wide']],
      solution: sl.concat([{ tag: '答', text: pretty(sol1) + '。' }]), theme: kind,
      key: 'suan:' + kind + ':' + F
    }
  }

  function retry(f) {
    return function (s) {
      for (var i = 0; i < 200; i++) { var x = f(s); if (x) return x }
      return null
    }
  }

  /* ---------------- 讲解页 ---------------- */
  var LF = 'height:11mm;width:auto;max-width:100%'
  function cardFig(ds) { return figSVG(ds.split('').join(' '), { cls: 'fig-hcs', style: 'height:11mm;width:auto' }) }

  var TOPIC = {
    id: 'huochaijj',
    no: '34',
    stage: 'L1',
    name: '火柴棒游戏（进阶）',
    lesson: {
      v2: true,
      type: 'method',
      think: {
        q: '用火柴棒摆一个数，这个数比它用的火柴根数多 361。这个数是多少？（例：18 用 9 根火柴，18 比 9 多 9。）',
        a: '371。这个数比 361 大一点：三位数最多用 21 根，所以它在 362～382 之间，百位是 3（5 根）。试一试：371 用 5 + 3 + 2 = 10 根，371 − 10 = 361 ✓（380 用 18 根，多 362；375 用 13 根，多 362，都不对）。'
      },
      title: '火柴棒游戏（进阶）· 方法讲解',
      goal: '记住 0～9 各用几根，根数一定时分到每一位；拿走、添上、移动火柴时从最高位起变大变小；算式移火柴先算差多少。',
      sections: [
        {
          kind: 'hook',
          heading: '先想一想',
          paras: [
            '「火柴棒游戏」那一课数的是一排图形要几根火柴。今天用火柴棒摆数字。',
            '下面的 828 是火柴棒摆的。移动其中 2 根，还是一个三位数，最大能变成几？'
          ],
          figHTML: figSVG('828', { cls: 'fig-hcs', style: LF })
        },
        {
          kind: 'know',
          heading: '先认识：每个数字用几根',
          cards: [
            { title: '2 根', text: '1', figHTML: cardFig('1') },
            { title: '3 根', text: '7', figHTML: cardFig('7') },
            { title: '4 根', text: '4', figHTML: cardFig('4') },
            { title: '5 根', text: '2、3、5', figHTML: cardFig('235') },
            { title: '6 根', text: '0、6、9', figHTML: cardFig('069') },
            { title: '7 根', text: '8（最多）', figHTML: cardFig('8') }
          ]
        },
        {
          kind: 'move',
          name: '先数根数',
          tip: '告诉你一共几根、全部用上：先按上面的表，把根数分到每一位上。',
          steps: [
            '每一位最少 2 根（1），最多 7 根（8）。三位数要 6～21 根。',
            '要最大（最小）：从最高位起，挑能放的最大（最小）的数，剩下的根数还要够摆后面几位、也不能多。17 根：最大 995（6 + 6 + 5），最小 200（5 + 6 + 6）。',
            '问能摆几个数：先把根数拆开（7 根 = 2 + 5 = 3 + 4），每份能摆哪些数，再排一排：12、13、15、21、31、51、47、74，共 8 个。'
          ],
          pitfall: '最高位不能是 0；不限位数时，位数越多越大，多摆几个 1。',
          figHTML: figSVG('995 200', { cls: 'fig-hcs', style: LF }),
          variants: ['shu']
        },
        {
          kind: 'move',
          name: '拿走、添上',
          tip: '拿走几根：看每个数字拿掉几根能变成谁；添上几根：反过来看。',
          steps: [
            '记几个变身：8 拿掉 1 根变 0、6、9；9 拿掉 1 根变 3、5；7 拿掉 1 根变 1。反过来就是添上。',
            '要最大，从最高位起让高位先变大；要最小，让高位先变小（最高位不能变 0）。',
            '88 拿走 3 根变最小：十位 8 拿掉 2 根变 2，个位 8 拿掉 1 根变 0，一共 3 根：20。'
          ],
          pitfall: '拿走只能拿不能挪：拿完剩下的样子，火柴必须本来就在那儿。根数要正好用完。',
          figHTML: figSVG('20', { marks: changeMarks('88', '20'), cls: 'fig-hcs', style: LF }),
          variants: ['bian']
        },
        {
          kind: 'move',
          name: '移一移',
          tip: '移动 1 根 = 拿走 1 根 + 添上 1 根。拿出来几根，就要放进去几根。',
          steps: [
            '有的数字自己挪 1 根就变：2 ↔ 3、3 ↔ 5、0 ↔ 6、0 ↔ 9、6 ↔ 9。',
            '828 移 2 根变最大：百位 8 拿出 1 根变 9；十位 2 拿出 1 根、放进 2 根变 9。拿出 2 根、放进 2 根，一样多：998。',
            '还是从最高位起看能不能变大，最后数一数拿出来的和放进去的。'
          ],
          pitfall: '移动不是拿走：火柴还放在这个数里，一共的根数不变。',
          figHTML: figSVG('998', { marks: changeMarks('828', '998'), cls: 'fig-hcs', style: LF }),
          variants: ['yi']
        },
        {
          kind: 'move',
          name: '算式移火柴',
          tip: '先算一算错在哪、差多少，再找能挪的那一根。',
          steps: [
            '43 + 15 = 26：先算 43 + 15 = 58，差得太多，一个数变一点不够。',
            '把加号竖的那根拿下来变减号：43 − 15 = 28，正好把这根放到 6 上变 8：43 − 15 = 28 ✓。',
            '差得不多时，一个数拿掉 1 根、另一个数添上 1 根：7 变 1 少 6，3 变 9 多 6，一少一多就抵上了。'
          ],
          pitfall: '改完一定再算一遍；等号两边的数都可以动。',
          figHTML: figSVG('43-15=28', { marks: [{}, {}, { rm: 2 }, {}, {}, {}, {}, { add: 2 }], cls: 'fig-hcs', style: LF }),
          variants: ['suan']
        },
        {
          kind: 'pick',
          rows: [
            ['告诉你一共几根火柴、全部用上', '先数根数', ['shu']],
            ['拿走几根或添上几根，变最大、最小', '拿走、添上', ['bian']],
            ['移动几根，数变最大、最小', '移一移', ['yi']],
            ['火柴摆的算式，移一根变对', '算式移火柴', ['suan']]
          ]
        },
        { kind: 'chant', chant: '一二七四根数少，八用七根数最多；根数一定分到位，高位挑好再往后；拿走添上看变身，移动拿几放几个；算式先算差多少，加减一变或一多一少。' }
      ]
    },
    variants: [
      { id: 'shu', setting: 'vHcjShu', label: '先数根数', idea: '记住 0～9 各用几根，根数一定时从最高位起分到每一位，剩下的根数要够也不能多；数个数先拆根数再排一排。', gen: retry(genShu) },
      { id: 'bian', setting: 'vHcjBian', label: '拿走、添上', idea: '看每个数字拿掉（添上）几根能变成谁，从最高位起让高位先变大（变小），根数正好用完。', gen: retry(genBian) },
      { id: 'yi', setting: 'vHcjYi', label: '移一移', idea: '移动 = 拿走 + 添上，拿出来几根就放进去几根；从最高位起看能变成几。', gen: retry(genYi) },
      { id: 'suan', setting: 'vHcjSuan', label: '算式移火柴', idea: '先算一算差多少：差得多就看加号减号能不能变，差得少就一个数拿 1 根、另一个数添 1 根。', gen: retry(genSuan) }
    ],
    generate: function (s) {
      return U.generateFrom(TOPIC.variants, s)
    },
    titleFor: function (s) {
      return '火柴棒游戏（进阶）练习 · ' + U.DIFF_LABEL[s.difficulty || 'L1']
    }
  }

  TOPIC._test = {
    SEG: SEG, CNT: CNT, solveChange: solveChange, greedy: greedy, allWith: allWith, fixes: fixes, oneMoves: oneMoves,
    holds: holds, figSVG: figSVG, changeMarks: changeMarks, sticksOf: sticksOf, pretty: pretty
  }
  root.SumSum.aoshu.topics.huochaijj = TOPIC
  root.SumSum.aoshu.topicList.push(TOPIC)
})(typeof window !== 'undefined' ? window : globalThis)
