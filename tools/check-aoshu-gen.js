/**
 * 奥数出题校验。用法：
 *   node tools/check-aoshu-gen.js             全量，110 课约 13 分钟。每天夜里 GitHub Actions 自动跑（check-aoshu-full.yml）
 *   node tools/check-aoshu-gen.js --changed   只查和 origin/main 比改过的课，和用到它们图形工具的课；上线前跑这个。
 *                                             改到公用代码（render.js、aoshu-topics.js 大纲以外的部分）会自动改跑全量
 *   node tools/check-aoshu-gen.js --only=chongdie,shuzimi2   只查点名的课
 * 改了本脚本公用的部分（each、sample、checkGroups 这些）要自己跑一次全量，--changed 看不出来。
 *
 * 盯两件事：
 * 1.【5 道一组】家长的用法是先做 5 道、错了再做下一组 5 道。每组都要把勾选的题型轮一遍，
 *   组内从易到难（先易的题型、同题型数小的在前），第二组和第一组题目不重复。
 * 2.【不出送分题】「5、6、7、8、9、（　）」「3 个点数线段」这种跟 1+1 没区别的题，
 *   按知识点逐条压住下限；顺带用独立算法把这些题的答案重算一遍（报错先怀疑本脚本，手算一两道再动生成器）。
 */
'use strict'

globalThis.window = globalThis
globalThis.document = {
  getElementById: function () { return null },
  querySelectorAll: function () { return [] },
  body: { classList: { remove: function () {}, add: function () {} } }
}

var fs = require('fs')
var path = require('path')
var JS = path.join(__dirname, '..', 'js')

require(path.join(JS, 'render.js'))
require(path.join(JS, 'aoshu-topics.js'))
fs.readdirSync(JS)
  .filter(function (f) { return /^aoshu-topic-/.test(f) })
  .forEach(function (f) { require(path.join(JS, f)) })

var A = globalThis.SumSum.aoshu
var U = A.util
var DIFFS = ['L1', 'L2', 'L3']

/* ---------- 只查一部分课（2026-12-23）：ONLY = null 是全量，否则是 { 课 id: true } ---------- */
var ONLY = pickOnly()

function pickOnly() {
  var arg = process.argv.slice(2)
  var bad = arg.filter(function (a) { return a !== '--changed' && !/^--only=./.test(a) })
  if (bad.length) { console.error('✗ 不认识的参数：' + bad.join(' ')); process.exit(2) }
  var only = arg.filter(function (a) { return /^--only=/.test(a) })[0]
  var ids
  if (only) {
    ids = only.slice(7).split(',')
    var no = ids.filter(function (id) { return !A.topics[id] })
    if (no.length) { console.error('✗ 没有这一课：' + no.join('、')); process.exit(2) }
  } else if (arg.indexOf('--changed') >= 0) {
    ids = changedIds()
    if (!ids) return null
  } else return null
  /* 借别的课的图形工具（topics.<id>）的课，跟着一起查；借的借也算 */
  var set = {}
  ids.forEach(function (id) { set[id] = true })
  for (var more = true; more;) {
    more = false
    A.topicList.forEach(function (t) {
      var f = path.join(JS, 'aoshu-topic-' + t.id + '.js')
      if (set[t.id] || !fs.existsSync(f)) return
      var src = fs.readFileSync(f, 'utf8'), m, re = /topics\.(\w+)/g
      while ((m = re.exec(src))) if (set[m[1]]) { set[t.id] = more = true; break }
    })
  }
  console.log('只查 ' + Object.keys(set).length + ' 课：' + Object.keys(set).join('、'))
  return set
}

/* 和 origin/main 分叉以后改过的课（含没提交的、新加的文件）；要跑全量时返回 null */
function changedIds() {
  var ROOT = path.join(__dirname, '..')
  function git(args) { return require('child_process').execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }) }
  try {
    var base = git(['merge-base', 'HEAD', 'origin/main']).trim()
    var files = (git(['diff', '--name-only', base, '--', 'js']) + git(['ls-files', '-o', '--exclude-standard', '--', 'js'])).split('\n').filter(Boolean)
    if (files.indexOf('js/render.js') >= 0) { console.log('改了 js/render.js，跑全量'); return null }
    if (files.indexOf('js/aoshu-topics.js') >= 0) {
      /* 只动了大纲里的行（插课、改课号）不算公用代码 */
      var lines = git(['diff', '-U0', base, '--', 'js/aoshu-topics.js']).split('\n').filter(function (l) { return /^[+-](?![+-]{2} )/.test(l) })
      if (lines.some(function (l) { return !/^[+-]\s*(\{ no: '\d+', stage: .*\},?)?$/.test(l) })) { console.log('改了 js/aoshu-topics.js 的公用部分，跑全量'); return null }
    }
    return files.map(function (f) { return (/^js\/aoshu-topic-(\w+)\.js$/.exec(f) || [])[1] }).filter(function (id) { return id && A.topics[id] })
  } catch (e) {
    console.log('比不出改了哪些课（' + String(e.message).split('\n')[0] + '），跑全量')
    return null
  }
}

/* 只查一部分课时：出卷检查只看这些课；各课自己的 checkXxx 里，each 跳过别的课 */
if (ONLY) A.topicList.splice(0, A.topicList.length, ...A.topicList.filter(function (t) { return ONLY[t.id] }))

/* 各课的检查：源码里没提到要查的课就整个不跑 */
function run(fn) {
  if (ONLY) {
    var src = fn.toString()
    if (!Object.keys(ONLY).some(function (id) { return new RegExp("['.]" + id + "\\b").test(src) })) return
  }
  fn()
}

var problems = []
function bad(msg) {
  if (problems.length < 60) problems.push(msg)
}

/* 默认勾选（def !== false）的设置 */
function defaults(t, d, count) {
  var s = { difficulty: d, count: count }
  t.variants.forEach(function (v) { s[v.setting] = v.def !== false })
  return s
}

/* 某个题型单独出 n 道（直接调生成器，拒绝采样） */
function sample(t, vid, d, n) {
  var v = t.variants.filter(function (x) { return x.id === vid })[0]
  var out = []
  for (var i = 0; out.length < n && i < n * 300; i++) {
    var q = v.gen({ difficulty: d })
    if (q) out.push(q)
  }
  return out
}

function nums(stem) {
  return (String(stem).match(/\d+/g) || []).map(Number)
}

/* ---------- 1. 5 道一组 ---------- */

function checkGroups() {
  A.topicList.forEach(function (t) {
    DIFFS.forEach(function (d) {
      for (var seed = 1; seed <= 30; seed++) {
        var s = defaults(t, d, 10)
        var on = U.selectedVariants(t.variants, s).length
        /* 某种题型自己就凑不出 10 道不重样的（如入门档「求原差」只有 3 道），轮到它就只能让别的题型顶上，不考核 */
        var thin = U.selectedVariants(t.variants, s).some(function (v) {
          var only = { difficulty: d, count: 10 }
          only[v.setting] = true
          return U.withSeed(seed, function () { return U.generateFrom([v], only) }).shortfall > 0
        })
        if (thin) continue
        var r = U.withSeed(seed, function () { return t.generate(s) })
        var qs = r.questions
        var keys = new Set(qs.map(function (q) { return q.key }))
        if (keys.size !== qs.length) bad(t.no + ' ' + d + ' 种子 ' + seed + '：一张卷子里有重复的题')
        if (r.shortfall) continue // 题库本来就不够的（比如只勾一种、范围很小）不考核分组
        for (var g = 0; g < qs.length; g += U.GROUP) {
          var grp = qs.slice(g, g + U.GROUP)
          var kinds = new Set(grp.map(function (q) { return q.variant }))
          var want = Math.min(on, grp.length)
          if (kinds.size < want) {
            bad(t.no + ' ' + t.name + ' ' + d + ' 种子 ' + seed + '：第 ' + (g / U.GROUP + 1) + ' 组只出了 ' +
              kinds.size + ' 种题型（勾了 ' + on + ' 种）：' + grp.map(function (q) { return q.variant }).join(','))
          }
        }
        /* 每组从易到难（2026-11-29）：题型按 level（没写按排列顺序）不往回退；同一种题型里数不往小退 */
        var rank = {}
        t.variants.forEach(function (v, i) { rank[v.id] = v.level != null ? v.level : i })
        for (var i = 1; i < qs.length; i++) {
          if (i % U.GROUP === 0) continue
          var a = qs[i - 1], b = qs[i]
          var back = rank[b.variant] < rank[a.variant] ||
            (b.variant === a.variant && Math.max.apply(null, nums(b.stem).concat(0)) < Math.max.apply(null, nums(a.stem).concat(0)))
          if (back) {
            bad(t.no + ' ' + t.name + ' ' + d + ' 种子 ' + seed + '：第 ' + i + '、' + (i + 1) + ' 道没有从易到难')
            break
          }
        }
      }
    })
  })
}

/* 组内尽量不撞答案：拿只有一种题型、答案又很集中的知识点看 */
function checkGroupAnswers() {
  var t = A.topics.xianjing
  var s = { difficulty: 'L1', count: 5, vXjExtra: false, vXjAge: false, vXjCandle: true, vXjShare: false }
  if (!t.variants.some(function (v) { return v.setting === 'vXjCandle' })) return
  for (var seed = 1; seed <= 20; seed++) {
    var qs = U.withSeed(seed, function () { return t.generate(s) }).questions
    var ans = new Set(qs.map(function (q) { return JSON.stringify(q.answer) }))
    if (ans.size < qs.length) bad('趣味陷阱 只勾蜡烛 种子 ' + seed + '：5 道里答案有重复 ' + qs.map(function (q) { return q.answer }).join(','))
  }
}

/* 综合复习卷排课：每组每课至少 1 道、多的给最新的课、同一课不挨着 */
function checkReviewPlan() {
  function counts(arr) {
    var c = {}
    arr.forEach(function (x) { c[x] = (c[x] || 0) + 1 })
    return c
  }
  var cases = [
    { ids: ['a', 'b', 'c', 'd'], want: { a: 1, b: 1, c: 1, d: 2 } },
    { ids: ['a', 'b', 'c'], want: { a: 1, b: 2, c: 2 } },
    { ids: ['a', 'b'], want: { a: 2, b: 3 } },
    { ids: ['a'], want: { a: 5 } },
    { ids: ['a', 'b', 'c', 'd', 'e'], want: { a: 1, b: 1, c: 1, d: 1, e: 1 } }
  ]
  for (var seed = 1; seed <= 50; seed++) {
    cases.forEach(function (cs) {
      var plan = U.withSeed(seed, function () { return U.planReview(cs.ids, 10) })
      if (plan.length !== 10) bad('复习排课出了 ' + plan.length + ' 道')
      for (var g = 0; g < 10; g += 5) {
        var c = counts(plan.slice(g, g + 5))
        Object.keys(cs.want).forEach(function (id) {
          if (c[id] !== cs.want[id]) bad('复习排课 ' + cs.ids.join('') + ' 第 ' + (g / 5 + 1) + ' 组：' + plan.slice(g, g + 5).join(','))
        })
      }
      if (cs.ids.length > 2) {
        for (var i = 1; i < plan.length; i++) {
          if (plan[i] === plan[i - 1]) bad('复习排课 ' + cs.ids.join('') + ' 同一课挨着：' + plan.join(','))
        }
      }
    })
    /* 超过 5 课：最新的课每组都有，组内不重复，两组合起来尽量覆盖 */
    var many = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
    var plan = U.withSeed(seed, function () { return U.planReview(many, 10) })
    for (var g = 0; g < 10; g += 5) {
      var grp = plan.slice(g, g + 5)
      if (grp.indexOf('h') < 0) bad('复习排课 8 课：最新的课这一组没出：' + grp.join(','))
      if (new Set(grp).size !== 5) bad('复习排课 8 课：组内有重复的课：' + grp.join(','))
    }
    if (new Set(plan).size < 8) bad('复习排课 8 课：两组下来还有课没轮到：' + plan.join(','))
  }
  /* 题量不是 5 的倍数：最后一组照样先保证每课 1 道 */
  var odd = U.withSeed(3, function () { return U.planReview(['a', 'b', 'c'], 8) })
  if (odd.length !== 8 || new Set(odd.slice(5)).size !== 3) bad('复习排课 8 道：最后 3 道应各来自一课：' + odd.join(','))
}

/* ---------- 2. 不出送分题 + 独立重算答案 ---------- */

var N = 200

function each(id, vid, fn) {
  if (ONLY && !ONLY[id]) return
  var t = A.topics[id]
  DIFFS.forEach(function (d) {
    sample(t, vid, d, N).forEach(function (q) { fn(q, d) })
  })
}

function sym(a, b) { return a > b ? '>' : a < b ? '<' : '=' }

/* B01 比长短：从 key 独立重算（不调生成器里的任何函数），再核对「只靠讲解页的方法能判断」 */
function checkBichang() {
  if (!A.topics.bichang) return
  each('bichang', 'rope', function (q, d) {
    var parts = q.key.split(':')
    var rods = parts[1].split(',').map(function (x) { var a = x.split('/'); return { th: +a[0], n: +a[1] } })
    var len = rods.map(function (r) { return r.n * (r.th ? 1.6 : 1) })
    var want = parts[2] === 'L' ? Math.max.apply(null, len) : Math.min.apply(null, len)
    if (len.filter(function (l) { return l === want }).length !== 1) bad('B01 绕绳子答案不唯一：' + q.key)
    if (len.indexOf(want) + 1 !== q.answer) bad('B01 绕绳子答案错：' + q.key + ' 给的 ' + q.answer)
    if (rods.every(function (r) { return r.n < 3 })) bad('B01 绕绳子圈数太少：' + q.key)
  })
  each('bichang', 'grid', function (q, d) {
    var bars = q.key.split(':')[1].split(',').map(function (x) { return +x.replace(/t$/, '').split('.').slice(2).join('.') })
    var idx = bars.map(function (l, i) { return i })
    idx.sort(function (a, b) { return bars[a] - bars[b] })
    if (d === 'L1') {
      var want = /最长/.test(q.stem) ? idx[idx.length - 1] + 1 : idx[0] + 1
      if (q.answer !== want) bad('B01 方格最长最短答错：' + q.key + ' 给的 ' + q.answer)
    } else {
      var asc = /短到长/.test(q.stem)
      var seq = (asc ? idx : idx.slice().reverse()).map(function (i) { return (i + 1) + ' 号' }).join(' → ')
      if (q.answer !== seq) bad('B01 方格排序答错：' + q.key + ' 给的 ' + q.answer + ' 应为 ' + seq)
    }
    if (new Set(bars).size !== bars.length) bad('B01 方格有两支一样长：' + q.key)
  })
  each('bichang', 'route', function (q, d) {
    var mv = q.key.split(':')[2].split('|')
    var c = mv.map(function (m) {
      var dg = (m.match(/[RF]/g) || []).length
      return { dg: dg, st: m.length - dg, len: m.length - dg + dg * Math.SQRT2 }
    })
    var names = q.stem.match(/^(.+?)和(.+?)走得/)
    var want = Math.abs(c[0].len - c[1].len) < 1e-9 ? '两人同时到' : (c[0].len < c[1].len ? names[1] : names[2]) + '先到'
    if (q.answer !== want) bad('B01 路线答错：' + q.key + ' 给的 ' + q.answer + ' 应为 ' + want)
    var ok = (c[0].dg >= c[1].dg && c[0].st >= c[1].st) || (c[1].dg >= c[0].dg && c[1].st >= c[0].st)
    if (!ok) bad('B01 路线要算 1.4 倍才比得出：' + q.key)
    if (d !== 'L1' && c[0].dg + c[1].dg === 0) bad('B01 提高档路线没有斜线：' + q.key)
  })
}

/* B02 比轻重：从 key 独立枚举（每样东西 1～6 的重量全试一遍），和天平都对得上的组合，答案必须都一样且等于给的答案 */
function checkBizhong() {
  if (!A.topics.bizhong) return
  function parse(q) {
    var p = q.key.split(':')
    var names = p[1].split('/')
    var scales = p[2].split(',').map(function (x) {
      var m = x.match(/^([\d+]+)([<>=])([\d+]+)$/)
      return { L: m[1].split('+').map(Number), R: m[3].split('+').map(Number), op: m[2] }
    })
    return { names: names, scales: scales, ask: p[3] }
  }
  function answerFor(k, w) {
    var a = k.ask
    var n = k.names
    var m = a.match(/^cmp([HL])(\d)-(\d)$/)
    if (m) {
      var i = +m[2], j = +m[3]
      if (w[i] === w[j]) return '一样重'
      var heavy = w[i] > w[j] ? i : j
      return m[1] === 'H' ? n[heavy] : n[i + j - heavy]
    }
    var idx = w.map(function (x, i) { return i })
    if (a === 'max' || a === 'min') {
      var best = a === 'max' ? Math.max.apply(null, w) : Math.min.apply(null, w)
      var who = idx.filter(function (i) { return w[i] === best })
      return who.length === 1 ? n[who[0]] : '并列'
    }
    if (new Set(w).size !== w.length) return '有一样重的'
    idx.sort(function (x, y) { return w[y] - w[x] })
    if (a === 'asc') idx.reverse()
    return idx.map(function (i) { return n[i] }).join(' → ')
  }
  function solve(k) {
    var n = k.names.length
    var outs = new Set()
    var w = []
    ;(function rec(d) {
      if (d === n) {
        var ok = k.scales.every(function (sc) {
          var l = sc.L.reduce(function (s, i) { return s + w[i] }, 0)
          var r = sc.R.reduce(function (s, i) { return s + w[i] }, 0)
          return sc.op === '>' ? l > r : sc.op === '<' ? l < r : l === r
        })
        if (ok) outs.add(answerFor(k, w))
        return
      }
      for (var x = 1; x <= 6; x++) { w[d] = x; rec(d + 1) }
    })(0)
    return outs
  }
  ;['scale', 'sort', 'cancel'].forEach(function (vid) {
    each('bizhong', vid, function (q, d) {
      var k = parse(q)
      var outs = solve(k)
      if (outs.size !== 1) bad('B02 ' + vid + ' 光看天平推不出唯一答案：' + q.key + ' → ' + Array.from(outs).join(' / '))
      /* 入门档看天平答「小熊重 / 小狗轻」，比对时去掉末尾的重、轻 */
      var got = vid === 'scale' && d === 'L1' && q.answer !== '一样重' ? String(q.answer).replace(/[重轻]$/, '') : q.answer
      if (outs.size === 1 && Array.from(outs)[0] !== got) bad('B02 ' + vid + ' 答案错：' + q.key + ' 给的 ' + q.answer + ' 应为 ' + Array.from(outs)[0])
      if (vid === 'scale' && d === 'L1' && q.answer !== '一样重' && !/^.+(重|轻)$/.test(q.answer)) bad('B02 入门看天平答案要带重/轻：' + q.answer)
      var N = k.names.length
      if (vid === 'scale') {
        if (d !== 'L1' && k.scales.length < 2) bad('B02 看天平提高档只有一个天平：' + q.key)
        var cm = k.ask.match(/^cmp[HL](\d)-(\d)$/)
        if (d === 'L3' && cm && k.scales.some(function (sc) { return sc.L.concat(sc.R).indexOf(+cm[1]) >= 0 && sc.L.concat(sc.R).indexOf(+cm[2]) >= 0 })) bad('B02 看天平挑战档问的两样放在同一个天平上，一眼看穿：' + q.key)
      }
      if (vid === 'sort') {
        var want = d === 'L1' ? 3 : d === 'L2' ? 4 : 5
        if (N !== want || k.scales.length !== want - 1) bad('B02 排顺序数量不对：' + q.key)
      }
      if (vid === 'cancel' && !k.scales.every(function (sc) { return sc.L.length + sc.R.length >= 3 })) bad('B02 拿掉一样的：天平两边只有一对一，不用拿：' + q.key)
    })
  })
}

/*
 * B03 认识钟表：从 key 的时刻独立重算答案；再把题干 SVG 里每个钟两根针的终点量出来，
 * 换成角度和 key 的时刻对得上（分针 = 分 × 6°，时针 = (时 + 分/60) × 30°），长针必须比短针长。
 */
function checkZhongbiao() {
  if (!A.topics.zhongbiao) return
  var CI = ['①', '②', '③', '④']
  function tm(x) { var m = x.split(':'); return { h: +m[0], m: +m[1] } }
  function show(t) { return t.h + ':' + (t.m < 10 ? '0' : '') + t.m }
  function hands(html) {
    var out = []
    var re = /<line class="(mh|hh)" x1="([\d.]+)" y1="([\d.]+)" x2="([-\d.]+)" y2="([-\d.]+)"/g
    var m
    while ((m = re.exec(html))) {
      var dx = +m[4] - +m[2], dy = +m[5] - +m[3]
      var deg = (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360
      out.push({ k: m[1], deg: deg, len: Math.hypot(dx, dy) })
    }
    return out
  }
  function angOk(a, b) { var d = Math.abs(a - b) % 360; return Math.min(d, 360 - d) < 0.6 }
  function checkFace(q, times) {
    var hs = hands(q.stemHTML)
    if (hs.length !== times.length * 2) { bad('B03 题干里针的数量不对：' + q.key); return }
    times.forEach(function (t, i) {
      var mh = hs[i * 2], hh = hs[i * 2 + 1]
      if (mh.k !== 'mh' || hh.k !== 'hh') bad('B03 针的顺序不对：' + q.key)
      if (!angOk(mh.deg, t.m * 6)) bad('B03 分针角度和时刻对不上：' + q.key + ' 第 ' + (i + 1) + ' 个')
      if (!angOk(hh.deg, ((t.h % 12) + t.m / 60) * 30)) bad('B03 时针角度和时刻对不上：' + q.key + ' 第 ' + (i + 1) + ' 个')
      if (!(mh.len > hh.len * 1.4)) bad('B03 分针不比时针长：' + q.key)
    })
  }
  each('zhongbiao', 'read', function (q, d) {
    var times = q.key.split(':').slice(1).join(':').split(',').map(tm)
    var want = times.length > 1 ? times.map(function (t, i) { return CI[i] + ' ' + show(t) }).join('　') : show(times[0])
    if (q.answer !== want) bad('B03 看钟答案错：' + q.key + ' 给的 ' + q.answer)
    times.forEach(function (t) { if (t.m !== 0 && t.m !== 30) bad('B03 本课只出整时半时：' + q.key) })
    if (d === 'L1' && times.some(function (t) { return t.m !== 0 })) bad('B03 入门看钟出了半时：' + q.key)
    if (d === 'L3' && times.length !== 2) bad('B03 挑战看钟应是两个钟：' + q.key)
    checkFace(q, times)
  })
  each('zhongbiao', 'pick', function (q, d) {
    var parts = q.key.slice(5).split('|')
    var target = tm(parts[0])
    var opts = parts.slice(1).map(tm)
    var hit = []
    opts.forEach(function (o, i) { if (o.h === target.h && o.m === target.m) hit.push(i) })
    if (hit.length !== 1) bad('B03 选一选正确的钟不是正好一个：' + q.key)
    else if (q.answer !== CI[hit[0]]) bad('B03 选一选答案错：' + q.key + ' 给的 ' + q.answer)
    if (new Set(parts.slice(1)).size !== opts.length) bad('B03 选项有重复：' + q.key)
    if (opts.length !== (d === 'L3' ? 4 : 3)) bad('B03 选项个数不对：' + q.key)
    if (d === 'L1' && target.m !== 0) bad('B03 入门选一选出了半时：' + q.key)
    checkFace(q, opts)
  })
  each('zhongbiao', 'draw', function (q, d) {
    var times = q.key.split(':').slice(1).join(':').split(',').map(tm)
    var want = times.length > 1 ? times.map(function (t, i) { return CI[i] + ' ' + show(t) }).join('　') : show(times[0])
    if (q.answer !== want) bad('B03 画钟答案错：' + q.key + ' 给的 ' + q.answer)
    if (hands(q.stemHTML).length) bad('B03 画钟的题干钟面上已经有针：' + q.key)
    var ah = hands(q.diagramHTML)
    if (ah.length !== times.length * 2) bad('B03 画钟解析里缺答案图：' + q.key)
    if (/重在一起/.test(q.stem) && q.answer !== '12:00') bad('B03 两针重叠应是 12:00：' + q.stem)
    if (/一条直线/.test(q.stem) && q.answer !== '6:00') bad('B03 连成直线应是 6:00：' + q.stem)
  })
}

/*
 * B04 几时几分：从 key 的时刻独立重算答案（不调生成器），量题干两根针的角度；
 * 选一选正好一个对、选项不重复；排一排按「12 时最早、再 1 时、2 时……」重排；各档范围。
 */
function checkZhongbiao2() {
  if (!A.topics.zhongbiao2) return
  var CI = ['①', '②', '③', '④']
  function tm(x) { var m = x.split(':'); return { h: +m[0], m: +m[1] } }
  function show(t) { return t.h + ':' + (t.m < 10 ? '0' : '') + t.m }
  function list(q) { return q.key.split('|')[0].replace(/^[a-z]+:/, '').split(',').map(tm) }
  function hands(html) {
    var out = []
    var re = /<line class="(mh|hh)" x1="([\d.]+)" y1="([\d.]+)" x2="([-\d.]+)" y2="([-\d.]+)"/g
    var m
    while ((m = re.exec(html))) {
      var dx = +m[4] - +m[2], dy = +m[5] - +m[3]
      out.push({ k: m[1], deg: (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360, len: Math.hypot(dx, dy) })
    }
    return out
  }
  function gap(a, b) { var d = Math.abs(a - b) % 360; return Math.min(d, 360 - d) }
  function checkFace(q, times, html) {
    var hs = hands(html || q.stemHTML)
    if (hs.length !== times.length * 2) { bad('B04 针的数量不对：' + q.key); return }
    times.forEach(function (t, i) {
      var mh = hs[i * 2], hh = hs[i * 2 + 1]
      if (mh.k !== 'mh' || hh.k !== 'hh') bad('B04 针的顺序不对：' + q.key)
      if (gap(mh.deg, t.m * 6) > 0.6) bad('B04 分针角度对不上：' + q.key)
      if (gap(hh.deg, ((t.h % 12) + t.m / 60) * 30) > 0.6) bad('B04 时针角度对不上：' + q.key)
      if (gap(mh.deg, hh.deg) < 14) bad('B04 两根针挨太近，小格数不清：' + q.key)
      if (!(mh.len > hh.len * 1.4)) bad('B04 分针不比时针长：' + q.key)
    })
  }
  function notB03(q, times) {
    times.forEach(function (t) { if (t.m === 0 || t.m === 30) bad('B04 出了整时半时（B03 的）：' + q.key) })
  }
  function joined(times) {
    return times.length > 1 ? times.map(function (t, i) { return CI[i] + ' ' + show(t) }).join('　') : show(times[0])
  }
  each('zhongbiao2', 'read', function (q, d) {
    var times = list(q)
    if (q.answer !== joined(times)) bad('B04 看钟答案错：' + q.key + ' 给的 ' + q.answer)
    notB03(q, times)
    if (d === 'L1' && times.some(function (t) { return t.m % 5 })) bad('B04 入门看钟分针不在数上：' + q.key)
    if (d === 'L3') {
      var s = times.slice().sort(function (a, b) { return b.m - a.m })
      if (times.length !== 2 || s[0].m < 45 || s[1].m > 14 || s[1].h !== s[0].h % 12 + 1) bad('B04 挑战看钟应是快到整时和刚过整时：' + q.key)
    }
    checkFace(q, times)
  })
  each('zhongbiao2', 'pick', function (q, d) {
    var parts = q.key.slice(5).split('|')
    var target = tm(parts[0])
    var opts = parts.slice(1).map(tm)
    var hit = []
    opts.forEach(function (o, i) { if (o.h === target.h && o.m === target.m) hit.push(i) })
    if (hit.length !== 1) bad('B04 选一选正确的钟不是正好一个：' + q.key)
    else if (q.answer !== CI[hit[0]]) bad('B04 选一选答案错：' + q.key + ' 给的 ' + q.answer)
    if (new Set(parts.slice(1)).size !== opts.length) bad('B04 选项有重复：' + q.key)
    if (opts.length !== (d === 'L3' ? 4 : 3)) bad('B04 选项个数不对：' + q.key)
    notB03(q, opts)
    var name = q.stem.match(/表示 (.+)？/)[1]
    if (name !== show(target) && name !== target.h + ' 时 ' + target.m + ' 分') bad('B04 选一选题干和 key 对不上：' + q.stem)
    checkFace(q, opts)
  })
  each('zhongbiao2', 'draw', function (q, d) {
    var times = list(q)
    if (q.answer !== joined(times)) bad('B04 画钟答案错：' + q.key)
    notB03(q, times)
    if (hands(q.stemHTML).length) bad('B04 画钟题干钟面上已经有针：' + q.key)
    checkFace(q, times, q.diagramHTML)
  })
  each('zhongbiao2', 'order', function (q, d) {
    var times = list(q)
    var idx = times.map(function (t, i) { return i })
    idx.sort(function (a, b) { var x = times[a], y = times[b]; return (x.h === 12 ? 0 : x.h) * 60 + x.m - ((y.h === 12 ? 0 : y.h) * 60 + y.m) })
    var want = idx.map(function (i) { return CI[i] }).join(' → ')
    if (q.answer !== want) bad('B04 排一排答案错：' + q.key + ' 给的 ' + q.answer)
    if (times.length !== 3) bad('B04 排一排不是三件事：' + q.key)
    if (new Set(times.map(show)).size !== 3) bad('B04 排一排有同一时刻：' + q.key)
    if (d !== 'L1' && !times.some(function (t) { return t.h === 12 })) bad('B04 提高、挑战的排一排应有中午 12 时：' + q.key)
    if (d === 'L3' && !times.some(function (t) { return t.m >= 45 && times.some(function (u) { return u.h === t.h % 12 + 1 && u.m <= 14 }) })) bad('B04 挑战排一排缺快到整时的一对：' + q.key)
    notB03(q, times)
    checkFace(q, times)
  })
}

/*
 * B05 轴对称：从 key 的方格编码独立重算（不调生成器）：哪几个对称、轴的条数、哪组成轴对称、补全后几格；
 * 标准图形的对称轴条数单独列表核对；方格图要连成一块。
 */
function checkDuichen() {
  if (!A.topics.duichen) return
  var CI = ['①', '②', '③', '④']
  function dec(s) {
    var p = s.split('.'), w = +p[0], h = +p[1], c = []
    for (var r = 0; r < h; r++) c.push(p[2].slice(r * w, r * w + w).split('').map(Number))
    return { w: w, h: h, c: c }
  }
  function cellsOf(g) { var o = []; g.c.forEach(function (row, r) { row.forEach(function (v, k) { if (v) o.push([r, k]) }) }); return o }
  /* 用坐标集合判断对称：先算外框，再看每个格子的对称位置是否也有格子 */
  function axes(g) {
    var cs = cellsOf(g)
    var r0 = Math.min.apply(null, cs.map(function (x) { return x[0] })), r1 = Math.max.apply(null, cs.map(function (x) { return x[0] }))
    var k0 = Math.min.apply(null, cs.map(function (x) { return x[1] })), k1 = Math.max.apply(null, cs.map(function (x) { return x[1] }))
    var set = {}
    cs.forEach(function (x) { set[x[0] + ',' + x[1]] = 1 })
    function ok(f) { return cs.every(function (x) { var y = f(x[0], x[1]); return set[y[0] + ',' + y[1]] }) }
    var n = 0
    if (ok(function (r, k) { return [r, k0 + k1 - k] })) n++
    if (ok(function (r, k) { return [r0 + r1 - r, k] })) n++
    if (r1 - r0 === k1 - k0) {
      if (ok(function (r, k) { return [r0 + (k - k0), k0 + (r - r0)] })) n++
      if (ok(function (r, k) { return [r0 + (k1 - k), k0 + (r1 - r)] })) n++
    }
    return n
  }
  function conn(g) {
    var cs = cellsOf(g), set = {}, seen = {}
    cs.forEach(function (x) { set[x.join()] = 1 })
    var st = [cs[0]], m = 0
    seen[cs[0].join()] = 1
    while (st.length) {
      var x = st.pop(); m++
      ;[[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var y = [x[0] + d[0], x[1] + d[1]].join()
        if (set[y] && !seen[y]) { seen[y] = 1; st.push(y.split(',').map(Number)) }
      })
    }
    return m === cs.length
  }
  function mirror(g, dir) {
    return g.c.map(function (row, r) { return row.map(function (v, k) { return dir === 'v' ? g.c[r][g.w - 1 - k] : g.c[g.h - 1 - r][k] }) }).map(function (r) { return r.join('') }).join('')
  }
  var TABLE = { square: 4, rect: 2, circle: '无数条', iso: 1, heart: 1, semi: 1, equi: 3, trap: 1, rhombus: 2, seg: 2, angle: 1, para: 0, right: 0, hexa: 6, star5: 5, star4: 4 }
  function txt(n) { return typeof n === 'string' ? n : n + ' 条' }
  each('duichen', 'judge', function (q, d) {
    var gs = q.key.slice(6).split('|').map(dec)
    var yes = []
    gs.forEach(function (g, i) { if (axes(g) > 0) yes.push(CI[i]); if (!conn(g)) bad('B05 判断题的图没连成一块：' + q.key) })
    if (q.answer !== yes.join('')) bad('B05 判断题答案错：' + q.key + ' 给的 ' + q.answer + ' 算出 ' + yes.join(''))
    if (gs.length !== (d === 'L1' ? 3 : 4) || yes.length !== (d === 'L3' ? 2 : 1)) bad('B05 判断题个数不对：' + q.key)
  })
  each('duichen', 'axes', function (q, d) {
    var items = q.key.slice(5).split('|')
    var want = items.map(function (it, i) {
      var n = it[0] === 'g' ? axes(dec(it.slice(1))) : TABLE[it]
      if (n === undefined) bad('B05 不认识的图形：' + it)
      return CI[i] + ' ' + txt(n)
    }).join('　')
    if (q.answer !== want) bad('B05 对称轴条数错：' + q.key + ' 给的 ' + q.answer + ' 算出 ' + want)
    if (items[0] === items[1]) bad('B05 两个图形一样：' + q.key)
  })
  each('duichen', 'pair', function (q, d) {
    var parts = q.key.slice(5).split('|')
    var dir = parts[0]
    var prs = parts.slice(1).map(function (x) { return x.split('~').map(dec) })
    var ok = []
    prs.forEach(function (pr, i) { if (mirror(pr[0], dir) === pr[1].c.map(function (r) { return r.join('') }).join('')) ok.push(CI[i]) })
    if (ok.length !== 1) bad('B05 成轴对称的不是正好一组：' + q.key)
    else if (q.answer !== ok[0]) bad('B05 成轴对称答案错：' + q.key)
    if (prs.length !== (d === 'L3' ? 4 : 3)) bad('B05 组数不对：' + q.key)
    if (d !== 'L3' && dir !== 'v') bad('B05 入门提高应是左右成对：' + q.key)
    if (axes(prs[0][0]) !== 0) bad('B05 成对题左边的图自己就对称：' + q.key)
  })
  each('duichen', 'fill', function (q, d) {
    var parts = q.key.slice(5).split('|')
    var dir = parts[0], g = dec(parts[1])
    if (mirror(g, dir) !== g.c.map(function (r) { return r.join('') }).join('')) bad('B05 补全的图不对称：' + q.key)
    var n = cellsOf(g).length
    if (q.answer !== n) bad('B05 补全格数错：' + q.key + ' 给的 ' + q.answer + ' 算出 ' + n)
    if (!conn(g)) bad('B05 补全的图没连成一块：' + q.key)
    if (d !== 'L3' && (dir !== 'v' || g.w % 2)) bad('B05 入门提高应是竖轴在格线上：' + q.key)
  })
}

/*
 * B06 镜子：从 key 独立重算：钟 = 12 时 − 镜子里的时间，并量题干两根针对上镜子里的时间；
 * 数 / 选一选用七段编码逐段左右（上下）互换、镜子再倒序，和题图（key）对上。
 */
function checkJingzi() {
  if (!A.topics.jingzi) return
  var CI = ['①', '②', '③', '④']
  var SEG = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg']
  var M = { a: 'a', b: 'f', c: 'e', d: 'd', e: 'c', f: 'b', g: 'g' }
  var W = { a: 'd', b: 'c', c: 'b', d: 'a', e: 'f', f: 'e', g: 'g' }
  function tr(s, m) { return s.split('').map(function (c) { return m[c] }).sort().join('') }
  function img(num, how) {
    var d = num.split('').map(function (c) { return SEG[+c] })
    if (how === 'mirror') return d.map(function (x) { return tr(x, M) }).reverse().join('.')
    return d.map(function (x) { return tr(x, W) }).join('.')
  }
  function hm(s) { var p = s.split(':'); return (+p[0] % 12) * 60 + +p[1] }
  each('jingzi', 'clock', function (q, d) {
    var p = q.key.slice(6).split('|')
    if (q.answer !== p[0]) bad('B06 钟答案和 key 不一致：' + q.key)
    if ((hm(p[0]) + hm(p[1])) % 720 !== 0) bad('B06 镜子钟两个时间合起来不是 12 时：' + q.key)
    if (p[0] === p[1]) bad('B06 镜子钟翻过来不变：' + q.key)
    var m = +p[0].split(':')[1]
    if (d === 'L1' && m !== 0) bad('B06 入门应是整时：' + q.key)
    if (d === 'L2' && m !== 30) bad('B06 提高应是半时：' + q.key)
    if (d === 'L3' && (m === 0 || m === 30 || m % 5)) bad('B06 挑战应是几时几分（5 的倍数）：' + q.key)
    /* 量题干两根针 = 镜子里的时间 */
    var lines = []
    var re = /<line class="(mh|hh)" x1="([\d.]+)" y1="([\d.]+)" x2="([-\d.]+)" y2="([-\d.]+)"/g, mm
    while ((mm = re.exec(q.stemHTML))) lines.push((Math.atan2(+mm[4] - +mm[2], -(+mm[5] - +mm[3])) * 180 / Math.PI + 360) % 360)
    var seen = p[1].split(':').map(Number)
    function gap(a, b) { var x = Math.abs(a - b) % 360; return Math.min(x, 360 - x) }
    if (lines.length !== 2 || gap(lines[0], seen[1] * 6) > 0.6 || gap(lines[1], ((seen[0] % 12) + seen[1] / 60) * 30) > 0.6) bad('B06 题干钟面和镜子里的时间对不上：' + q.key)
  })
  each('jingzi', 'num', function (q, d) {
    var p = q.key.slice(4).split('|')
    if (q.answer !== +p[1]) bad('B06 镜子数答案错：' + q.key)
    var len = p[1].length
    if ((d === 'L1' && len !== 2) || (d === 'L2' && (len < 3 || len > 4)) || (d === 'L3' && len !== 5)) bad('B06 镜子数位数不对：' + q.key)
    var shown = img(p[1], p[0]).split('.')
    if (shown.every(function (x) { return SEG.indexOf(x) >= 0 })) bad('B06 镜子里的数能直接读，太容易：' + q.key)
    var rects = (q.stemHTML.match(/<rect x="[\d.]+" y="[\d.]+" width="[\d.]+" height="[\d.]+" rx="2"/g) || []).length
    var want = shown.reduce(function (n, x) { return n + x.length }, 0)
    if (rects !== want) bad('B06 镜子数题图段数对不上：' + q.key)
  })
  each('jingzi', 'pick', function (q, d) {
    var p = q.key.slice(5).split('|')
    var how = p[0], real = p[1], opts = p.slice(2)
    var right = img(real, how)
    var hit = []
    opts.forEach(function (o, i) { if (o === right) hit.push(i) })
    if (hit.length !== 1) bad('B06 选一选对的不是正好一个：' + q.key)
    else if (q.answer !== CI[hit[0]]) bad('B06 选一选答案错：' + q.key)
    if (new Set(opts).size !== opts.length) bad('B06 选项重复：' + q.key)
    if (opts.length !== (d === 'L1' ? 3 : 4)) bad('B06 选项个数不对：' + q.key)
    if (q.stem.indexOf(real) < 0) bad('B06 题干没写真实号码：' + q.key)
  })
}

/*
 * B07 叠放顺序：从 key 独立重算（自己逐点算遮挡，不调生成器）。
 * 排顺序 / 摆的顺序：每个图形露出一块；按「叠住处露出来的是谁」推出的先后，所有排法里只有一种对得上，且就是答案。
 * 至少拿几张：★ 纸往上倒推的张数 + 1；要拿的纸和 ★ 纸的压着关系都看得见；有一张在上面却不用拿。
 * 取铅笔：重算交叉，每个交叉都指定了谁在上；模拟每步只有一支能取，最后剩 ≥ 3 支卡住，轮到的人输。
 */
function checkDiefang() {
  if (!A.topics.diefang) return
  var CI = ['①', '②', '③', '④', '⑤']
  function poly(t, x, y, s, r) {
    var o = [], i, a
    if (t === 'square') return [[x - s / 2, y - s / 2], [x + s / 2, y - s / 2], [x + s / 2, y + s / 2], [x - s / 2, y + s / 2]]
    if (t === 'rect') { var w = r ? s * 0.75 : s * 1.4, h = r ? s * 1.4 : s * 0.75; return [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]] }
    if (t === 'tri') return [[x, y - s * 0.55], [x + s * 0.58, y + s * 0.45], [x - s * 0.58, y + s * 0.45]]
    if (t === 'diamond') return [[x, y - s * 0.62], [x + s * 0.48, y], [x, y + s * 0.62], [x - s * 0.48, y]]
    if (t === 'hex') { for (i = 0; i < 6; i++) { a = i * Math.PI / 3; o.push([x + s * 0.56 * Math.cos(a), y + s * 0.56 * Math.sin(a)]) } return o }
    if (t === 'star') { for (i = 0; i < 10; i++) { a = -Math.PI / 2 + i * Math.PI / 5; var q = i % 2 ? s * 0.3 : s * 0.66; o.push([x + q * Math.cos(a), y + q * Math.sin(a)]) } return o }
    if (t === 'trap') return [[x - s * 0.33, y - s * 0.38], [x + s * 0.33, y - s * 0.38], [x + s * 0.66, y + s * 0.38], [x - s * 0.66, y + s * 0.38]]
    if (t === 'paper') { var hh = s / 2; return r ? [[x, y - hh * 1.3], [x + hh * 1.3, y], [x, y + hh * 1.3], [x - hh * 1.3, y]] : [[x - hh, y - hh], [x + hh, y - hh], [x + hh, y + hh], [x - hh, y + hh]] }
    return null
  }
  function hit(sh, px, py) {
    if (sh.t === 'circle') return (px - sh.x) * (px - sh.x) + (py - sh.y) * (py - sh.y) <= sh.s * sh.s / 4
    var v = sh.v, c = false
    for (var i = 0, j = v.length - 1; i < v.length; j = i++) {
      if ((v[i][1] > py) !== (v[j][1] > py) && px < (v[j][0] - v[i][0]) * (py - v[i][1]) / (v[j][1] - v[i][1]) + v[i][0]) c = !c
    }
    return c
  }
  /* 步长 1 逐点：面积、露出、叠住、叠住处露出的是上面那个 */
  function scan(sh, W, H) {
    var n = sh.length, area = [], vis = [], ov = [], ev = []
    for (var i = 0; i < n; i++) { area.push(0); vis.push(0); ov.push(new Array(n).fill(0)); ev.push(new Array(n).fill(0)) }
    for (var y = 0.5; y < H; y += 1) for (var x = 0.5; x < W; x += 1) {
      var c = []
      for (i = 0; i < n; i++) if (hit(sh[i], x, y)) c.push(i)
      if (!c.length) continue
      vis[c[0]]++
      for (var a = 0; a < c.length; a++) { area[c[a]]++; for (var b = a + 1; b < c.length; b++) { ov[c[a]][c[b]]++; if (a === 0) ev[c[a]][c[b]]++ } }
    }
    return { area: area, vis: vis, ov: ov, ev: ev }
  }
  function perms(a) {
    if (a.length <= 1) return [a]
    var out = []
    a.forEach(function (x, i) { perms(a.slice(0, i).concat(a.slice(i + 1))).forEach(function (p) { out.push([x].concat(p)) }) })
    return out
  }
  ;['order', 'build'].forEach(function (vid) {
    each('diefang', vid, function (q, d) {
      var items = q.key.slice(vid.length + 1).split('|').map(function (it) {
        var f = it.split(',')
        var sh = { t: f[0], x: +f[1], y: +f[2], s: +f[3], r: +f[4], p: f[5], lab: f[6] }
        sh.v = poly(sh.t, sh.x, sh.y, sh.s, sh.r)
        return sh
      })
      var n = items.length
      if (n !== (d === 'L1' ? 3 : d === 'L2' ? 4 : 5)) bad('B07 图形个数不对：' + q.key)
      if (new Set(items.map(function (x) { return x.t })).size !== n || new Set(items.map(function (x) { return x.p })).size !== n) bad('B07 图形或图案重复：' + q.key)
      var R = scan(items, 140, 120)
      var seen = []
      for (var i = 0; i < n; i++) {
        if (R.vis[i] < R.area[i] * 0.25) bad('B07 有图形露得太少：' + q.key)
        for (var j = i + 1; j < n; j++) if (R.ov[i][j] > 0) {
          if (R.ov[i][j] < 30) bad('B07 两个图形只碰到一点点：' + q.key)
          if (R.ev[i][j] < 30) bad('B07 叠住处看不出谁在上：' + q.key)
          seen.push([i, j])
        }
      }
      /* 按看得见的先后，所有排法里只能有一种 */
      var ok = perms(items.map(function (_, i) { return i })).filter(function (p) {
        return seen.every(function (e) { return p.indexOf(e[0]) < p.indexOf(e[1]) })
      })
      if (ok.length !== 1) bad('B07 排法不唯一（' + ok.length + ' 种）：' + q.key)
      var down = items.map(function (x) { return x.lab }).join('、')
      var want = vid === 'order' ? down : items.map(function (x) { return x.lab }).reverse().join('、')
      if (q.answer !== want) bad('B07 ' + vid + ' 答案错：' + q.key + ' 给的 ' + q.answer + ' 算出 ' + want)
      if (vid === 'build' && q.answer === down) bad('B07 摆的顺序和从上到下一样：' + q.key)
      var labs = items.map(function (x) { return x.lab }).sort().join('')
      if (labs !== CI.slice(0, n).join('')) bad('B07 编号不全：' + q.key)
      if ((q.stemHTML.replace(/<defs>.*?<\/defs>/g, '').match(/<(polygon|circle) /g) || []).length !== n * 2) bad('B07 题图图形个数不对：' + q.key)
    })
  })
  each('diefang', 'take', function (q, d) {
    var parts = q.key.slice(5).split('|')
    var wh = parts[0].split(',').map(Number), ti = +parts[1]
    var ps = parts.slice(2).map(function (it) {
      var f = it.split(',').map(Number)
      var sh = { t: 'paper', x: f[0], y: f[1], s: 40, r: f[2] }
      sh.v = poly('paper', sh.x, sh.y, 40, sh.r)
      return sh
    })
    var n = ps.length
    if (n !== (d === 'L1' ? 5 : d === 'L2' ? 7 : 9)) bad('B07 纸的张数不对：' + q.key)
    var R = scan(ps, wh[0], wh[1])
    var need = {}, stack = [ti], depth = {}
    depth[ti] = 0
    while (stack.length) {
      var b = stack.pop()
      for (var a = 0; a < b; a++) if (R.ov[a][b] > 0 && !(a in need)) { need[a] = true; depth[a] = depth[b] + 1; stack.push(a) }
    }
    var ks = Object.keys(need).map(Number)
    if (q.answer !== ks.length + 1) bad('B07 拿几张答案错：' + q.key + ' 给的 ' + q.answer + ' 算出 ' + (ks.length + 1))
    var lo = d === 'L1' ? 2 : d === 'L2' ? 3 : 4, hi = d === 'L1' ? 3 : d === 'L2' ? 5 : 6
    if (q.answer < lo || q.answer > hi) bad('B07 拿几张超出本档范围：' + q.key)
    if (d === 'L3' && !ks.some(function (k) { return depth[k] >= 2 })) bad('B07 挑战档没有「压着压着它的」：' + q.key)
    var spare = false
    for (var i = 0; i < ti; i++) if (!need[i]) spare = true
    if (!spare) bad('B07 ★ 上面没有不用拿的纸：' + q.key)
    var S = ks.concat([ti])
    for (i = 0; i < n; i++) {
      if (R.vis[i] < R.area[i] * 0.18) bad('B07 有纸露得太少：' + q.key)
      for (var j = i + 1; j < n; j++) {
        if (R.ov[i][j] > 0 && (S.indexOf(i) >= 0 || S.indexOf(j) >= 0) && R.ev[i][j] < 40) bad('B07 要拿的纸压着关系看不清：' + q.key)
      }
    }
  })
  var wins = { first: 0, second: 0 }
  each('diefang', 'game', function (q, d) {
    var parts = q.key.slice(5).split('|')
    var who = parts[0].split(',')
    var segs = {}, L = []
    parts.slice(1, -1).forEach(function (it) { var f = it.split(':'); segs[f[0]] = f[1].split(',').map(Number); L.push(f[0]) })
    var over = {}
    parts[parts.length - 1].split(',').forEach(function (e) { over[e] = true })
    function cross(a, b) {
      var r = [a[2] - a[0], a[3] - a[1]], s2 = [b[2] - b[0], b[3] - b[1]], den = r[0] * s2[1] - r[1] * s2[0]
      if (!den) return false
      var t = ((b[0] - a[0]) * s2[1] - (b[1] - a[1]) * s2[0]) / den, u = ((b[0] - a[0]) * r[1] - (b[1] - a[1]) * r[0]) / den
      return t > 0 && t < 1 && u > 0 && u < 1
    }
    var pairs = 0
    L.forEach(function (a) {
      L.forEach(function (b) {
        if (a >= b) return
        var c = cross(segs[a], segs[b])
        var o = (over[a + b] ? 1 : 0) + (over[b + a] ? 1 : 0)
        if (c && o !== 1) bad('B07 交叉没指定谁在上：' + a + b + ' ' + q.key)
        if (!c && o) bad('B07 不交叉却写了谁压谁：' + a + b + ' ' + q.key)
        if (c) {
          pairs++
          var t1 = Math.atan2(segs[a][3] - segs[a][1], segs[a][2] - segs[a][0]), t2 = Math.atan2(segs[b][3] - segs[b][1], segs[b][2] - segs[b][0])
          var x = Math.abs(t1 - t2) % Math.PI
          if (Math.min(x, Math.PI - x) < Math.PI / 6 - 1e-9) bad('B07 两支铅笔交叉太斜：' + q.key)
        }
      })
    })
    var left = L.slice(), taken = 0
    while (true) {
      var free = left.filter(function (a) { return !left.some(function (b) { return over[b + a] }) })
      if (!free.length) break
      if (free.length > 1) { bad('B07 有一步能取的不止一支：' + q.key); break }
      left.splice(left.indexOf(free[0]), 1)
      taken++
    }
    if (left.length < 3) bad('B07 最后没卡住 3 支以上：' + q.key)
    var lo = d === 'L1' ? 1 : d === 'L2' ? 2 : 3
    if (taken < lo || taken > lo + 1) bad('B07 被迫取走的支数不在本档范围：' + q.key)
    var winner = taken % 2 ? who[0] : who[1]
    if (q.answer !== winner) bad('B07 取铅笔答案错：' + q.key + ' 给的 ' + q.answer + ' 算出 ' + winner)
    wins[taken % 2 ? 'first' : 'second']++
    if (q.stem.indexOf(who[0] + '先取') < 0) bad('B07 题干没写谁先取：' + q.key)
  })
  var tot = wins.first + wins.second
  if (tot && (wins.first < tot * 0.3 || wins.second < tot * 0.3)) bad('B07 取铅笔先取 / 后取赢得太偏：' + JSON.stringify(wins))
}

/*
 * B08 翻转问题：从 key 独立重做变换。
 * key = 模式:方向|第一段前后+入口边+出口边|洞的顺序|四个选项各用哪种变换（0 = 正确）。
 * 检查：洞相邻、不重复；答案字母 = 正确变换所在位置；四张两两不同、也都和图 1 不同；
 * 正确变换：翻一次 = 那个方向反 + 前后换，翻两次 = 左右上下都反 + 前后不变。
 */
function checkFanzhuan() {
  if (!A.topics.fanzhuan) return
  var LETTERS = 'ABCD'
  function flip(r, mx, my, sw) {
    var fs = { L: mx ? 'R' : 'L', R: mx ? 'L' : 'R', T: my ? 'B' : 'T', B: my ? 'T' : 'B' }
    return { p: r.p.map(function (q) { return [my ? 2 - q[0] : q[0], mx ? 2 - q[1] : q[1]] }), f: sw ? 1 - r.f : r.f, a: fs[r.a], b: fs[r.b] }
  }
  /* 画出来的样子：每段（端点 + 前后），不管正着倒着走 */
  function look(r) {
    var pts = ['E' + r.a + r.p[0].join('')].concat(r.p.map(function (q) { return q.join('') })).concat(['E' + r.b + r.p[r.p.length - 1].join('')])
    var out = []
    for (var i = 0; i + 1 < pts.length; i++) out.push([pts[i], pts[i + 1]].sort().join('-') + '/' + ((r.f + i) % 2))
    return out.sort().join(' ')
  }
  ;['lr', 'ud', 'twice'].forEach(function (vid) {
    var cnt = {}
    each('fanzhuan', vid, function (q, d) {
      var f = q.key.slice(vid.length + 1).split('|')
      var dir = f[0], r = { f: +f[1][0], a: f[1][1], b: f[1][2], p: f[2].split(',').map(function (t) { return [+t[0], +t[1]] }) }
      var order = f[3].split('').map(Number)
      var k = r.p.length
      var lo = d === 'L1' ? 3 : d === 'L2' ? 4 : 6, hi = d === 'L1' ? 3 : d === 'L2' ? 5 : 7
      if (k < lo || k > hi) bad('B08 洞数不在本档范围：' + q.key)
      var seen = {}
      r.p.forEach(function (q2, i) {
        if (seen[q2.join()]) bad('B08 洞重复：' + q.key)
        seen[q2.join()] = true
        if (i && (Math.abs(q2[0] - r.p[i - 1][0]) > 1 || Math.abs(q2[1] - r.p[i - 1][1]) > 1)) bad('B08 洞不相邻：' + q.key)
      })
      var mx, my, sw
      if (vid === 'twice') { mx = 1; my = 1; sw = 0; if (!/^[LR][UD]$/.test(dir)) bad('B08 翻两次方向不对：' + q.key) }
      else { mx = vid === 'lr' ? 1 : 0; my = 1 - mx; sw = 1; if (vid === 'lr' ? !/^[LR]$/.test(dir) : !/^[UD]$/.test(dir)) bad('B08 方向不对：' + q.key) }
      var rightLook = look(flip(r, mx, my, sw))
      var looks = [look(r)]
      /* 四个选项的变换（和生成器的约定独立写一遍） */
      var kinds = vid === 'twice' ? [[1, 1, 0], [1, 1, 1], [1, 0, 1], [0, 1, 1]] : [[mx, my, 1], [mx, my, 0], [0, 0, 1], [my, mx, 1]]
      var hit = []
      order.forEach(function (kk, i) {
        var L = look(flip(r, kinds[kk][0], kinds[kk][1], kinds[kk][2]))
        looks.push(L)
        if (L === rightLook) hit.push(LETTERS[i])
      })
      if (new Set(looks).size !== 5) bad('B08 选项画出来有一样的：' + q.key)
      if (hit.length !== 1 || q.answer !== hit[0]) bad('B08 答案错：' + q.key + ' 给的 ' + q.answer + ' 算出 ' + hit.join(''))
      cnt[q.answer] = (cnt[q.answer] || 0) + 1
      if ((q.stemHTML.match(/<rect /g) || []).length !== 5) bad('B08 题图卡片数不对：' + q.key)
    })
    var tot = Object.keys(cnt).reduce(function (a, b) { return a + cnt[b] }, 0)
    'ABCD'.split('').forEach(function (L) { if ((cnt[L] || 0) < tot * 0.15) bad('B08 ' + vid + ' 答案 ' + L + ' 太少：' + JSON.stringify(cnt)) })
  })
}

/* B09 蜗牛爬井：从 key 一天一天模拟（白天加、到顶就出去、晚上减），过河一趟一趟模拟，独立重算答案 */
function checkWoniu() {
  if (!A.topics.woniu) return
  function climb(H, a, b) { var h = 0; for (var d = 1; d < 500; d++) { h += a; if (h >= H) return d; h -= b } return -1 }
  each('woniu', 'well', function (q, d) {
    var f = q.key.slice(5).split(','), H = +f[1], a = +f[2], b = +f[3]
    if (!(a > b && b > 0 && H > a)) bad('B09 爬井参数不对：' + q.key)
    var want = climb(H, a, b)
    if (q.answer !== want) bad('B09 几天爬出答案错：' + q.key + ' 给的 ' + q.answer + ' 算出 ' + want)
    if (H % (a - b) === 0 && H / (a - b) === want) bad('B09 陷阱不成立（直接除也对）：' + q.key)
    if (d === 'L1' && H > 8) bad('B09 入门井太深：' + q.key)
  })
  each('woniu', 'where', function (q, d) {
    var f = q.key.slice(6).split(','), H = +f[1], a = +f[2], b = +f[3], n = +f[4], eve = +f[5]
    var h = 0, at = null
    for (var day = 1; day <= n; day++) {
      h += a
      if (h >= H) { bad('B09 问的那天已经爬出去了：' + q.key); return }
      if (day === n && eve) at = h
      h -= b
      if (day === n && !eve) at = h
    }
    if (q.answer !== at) bad('B09 第几天在哪答案错：' + q.key + ' 给的 ' + q.answer + ' 算出 ' + at)
    if (d === 'L1' && eve) bad('B09 入门不问傍晚：' + q.key)
  })
  each('woniu', 'boat', function (q) {
    var f = q.key.slice(5).split(','), N = +f[0], k = +f[1]
    var left = N, t = 0
    while (left > 0) { t++; if (left <= k) break; left = left - k + 1 }
    if (q.answer !== t) bad('B09 过河答案错：' + q.key + ' 给的 ' + q.answer + ' 算出 ' + t)
    if (Math.ceil(N / k) === t) bad('B09 过河陷阱不成立：' + q.key)
  })
}

/* B10 间隔问题（补充）：页数按一页一页数，夹子按一块一块挂上去数，剪绳子把绳子展开一个个找剪口，独立重算 */
function checkJiangebc() {
  if (!A.topics.jiangebc) return
  each('jiangebc', 'page', function (q, d) {
    var f = q.key.slice(5).split(','), kind = f[0], a = +f[1], want
    if (kind === 'count') { var b = +f[2], c = 0; for (var p = a; p <= b; p++) c++; want = c }
    else if (kind === 'left') { var b2 = +f[2], N = +f[3], seen = 0; for (var p2 = a; p2 <= b2; p2++) seen++; want = N - seen; if (b2 > N) bad('B10 看过的页超出计划：' + q.key) }
    else { var n = +f[2], last = a; for (var i = 1; i < n; i++) last++; want = last }
    if (q.answer !== want) bad('B10 页数答案错：' + q.key + ' 给的 ' + q.answer + ' 算出 ' + want)
    if (d === 'L1' && kind !== 'count') bad('B10 入门只问一共几页：' + q.key)
  })
  each('jiangebc', 'clip', function (q) {
    var f = q.key.slice(5).split(','), kind = f[0], v = +f[1], want
    function together(n) { var c = 0; for (var i = 0; i < n; i++) c += i ? 1 : 2; return c }
    if (kind === 'min') want = together(v)
    else if (kind === 'max') { want = 0; for (var i = 0; i < v; i++) want += 2 }
    else { want = 0; while (together(want + 1) <= v) want++ }
    if (q.answer !== want) bad('B10 夹子答案错：' + q.key + ' 给的 ' + q.answer + ' 算出 ' + want)
  })
  each('jiangebc', 'fold', function (q, d) {
    var f = q.key.slice(5).split(','), k = +f[0], xs = f[1].split('-').map(Number)
    /* 折好的绳子长 12，展开后第 j 股：偶数股正着、奇数股倒着；剪口去重后数段 */
    var st = 1; for (var i = 0; i < k; i++) st *= 2
    var pts = {}
    for (var j = 0; j < st; j++) xs.forEach(function (x) { if (x <= 0 || x >= 12) bad('B10 剪在折弯上：' + q.key); pts[j % 2 ? (j + 1) * 12 - x : j * 12 + x] = true })
    var want = Object.keys(pts).length + 1
    if (q.answer !== want) bad('B10 剪绳子答案错：' + q.key + ' 给的 ' + q.answer + ' 算出 ' + want)
    if (d === 'L1' && k !== 1) bad('B10 入门只对折一次：' + q.key)
  })
}

/*
 * B11 认识线：不看 key，直接量题干 SVG 重算答案。
 * 每个编号一个 <g class="it">；直的线 <line class="ln">，折线 <polyline>，曲线 <path>，端点 <circle class="dot">，小板凳 <polyline class="mk">。
 */
function checkRenxian() {
  if (!A.topics.renxian) return
  var CIRC = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧']
  function groups(html) {
    return html.split('<g class="it"').slice(1).map(function (g) { return g.split('</g>')[0] })
  }
  function lines(g) {
    var out = []
    g.replace(/<line class="ln" x1="([-\d.]+)" y1="([-\d.]+)" x2="([-\d.]+)" y2="([-\d.]+)"/g, function (m, a, b, c, d) {
      out.push([[+a, +b], [+c, +d]])
    })
    return out
  }
  function dots(g) {
    var out = []
    g.replace(/<circle class="dot" cx="([-\d.]+)" cy="([-\d.]+)"/g, function (m, a, b) { out.push([+a, +b]) })
    return out
  }
  function ang(l) { var a = Math.atan2(l[1][1] - l[0][1], l[1][0] - l[0][0]) * 180 / Math.PI; return ((a % 180) + 180) % 180 }
  function adiff(a, b) { var d = Math.abs(a - b) % 180; return Math.min(d, 180 - d) }
  function len(l) { return Math.hypot(l[1][0] - l[0][0], l[1][1] - l[0][1]) }
  function cr(a, b) { return a[0] * b[1] - a[1] * b[0] }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1]] }
  /* 两条直线 a、b 的交点参数（a 上 t，b 上 s；0～1 是画出来的部分） */
  function inter(a, b) {
    var da = sub(a[1], a[0]), db = sub(b[1], b[0]), den = cr(da, db)
    if (Math.abs(den) < 1e-6) return null
    var w = sub(b[0], a[0])
    return { t: cr(w, db) / den, s: cr(w, da) / den }
  }
  function nums(arr) { return arr.map(function (i) { return CIRC[i] }).join('') || '没有' }
  function near(p, q) { return Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.05 }

  each('renxian', 'kind', function (q, d) {
    var by = { line: [], ray: [], seg: [] }
    var other = 0, shortLine = false, longSeg = false, dotted = false
    groups(q.stemHTML).forEach(function (g, i) {
      var ls = lines(g), ds = dots(g)
      if (ls.length === 1 && !/<polyline|<path/.test(g)) {
        var k = ['line', 'ray', 'seg'][ds.length]
        ds.forEach(function (p) { if (!near(p, ls[0][0]) && !near(p, ls[0][1])) bad('B11 认线：端点不在线头上 ' + q.key) })
        by[k].push(i)
        if (k === 'line' && len(ls[0]) < 35) shortLine = true
        if (k === 'seg' && len(ls[0]) > 58) longSeg = true
      } else {
        other++
        if (ds.length) dotted = true
      }
    })
    var want = '直线 ' + nums(by.line) + '；射线 ' + nums(by.ray) + '；线段 ' + nums(by.seg)
    if (q.answer !== want) bad('B11 认线答案错：给的 ' + q.answer + ' 应为 ' + want)
    if (!by.line.length || !by.ray.length || !by.seg.length) bad('B11 认线缺了一类：' + q.answer)
    if (d === 'L1' && other) bad('B11 认线入门出了折线曲线')
    if (d !== 'L1' && !other) bad('B11 认线 ' + d + ' 没有折线曲线干扰')
    if (d === 'L3' && !(shortLine && longSeg && dotted)) bad('B11 认线挑战缺陷阱（短直线 / 长线段 / 带点折线）：' + q.key)
  })

  each('renxian', 'rel', function (q, d) {
    var by = { par: [], perp: [], cross: [], conv: [] }
    groups(q.stemHTML).forEach(function (g, i) {
      var ls = lines(g)
      if (ls.length !== 2) { bad('B11 平行垂直：一格里不是两条线 ' + q.key); return }
      var df = adiff(ang(ls[0]), ang(ls[1]))
      var x = inter(ls[0], ls[1])
      var touch = x && x.t >= 0 && x.t <= 1 && x.s >= 0 && x.s <= 1
      var mk = /class="mk"/.test(g)
      if (df < 0.3) {
        by.par.push(i)
        var gap = Math.abs(cr(sub(ls[1][0], ls[0][0]), sub(ls[0][1], ls[0][0]))) / len(ls[0])
        if (gap < 12) bad('B11 平行线挨得太近：' + gap.toFixed(1))
      } else if (Math.abs(df - 90) < 0.3) {
        if (!mk || !touch) bad('B11 垂直没画小板凳或没交上：' + q.key)
        by.perp.push(i)
      } else if (touch) {
        if (mk) bad('B11 不垂直却画了小板凳')
        if (Math.abs(df - 90) < 39.5) bad('B11 斜着交叉的太像直角：' + df.toFixed(1) + '°')
        by.cross.push(i)
      } else {
        if (df < 18) bad('B11 没碰到的两条线太像平行：' + df.toFixed(1) + '°')
        by.conv.push(i)
      }
    })
    var want = '平行 ' + nums(by.par) + '；垂直 ' + nums(by.perp)
    if (d === 'L3') want += '；相交 ' + nums(by.perp.concat(by.cross).sort(function (a, b) { return a - b }))
    if (q.answer !== want) bad('B11 平行垂直答案错：给的 ' + q.answer + ' 应为 ' + want)
    if (!by.par.length || !by.perp.length) bad('B11 平行垂直缺了一类：' + q.answer)
    if (d === 'L3' && by.conv.length) bad('B11 挑战问相交时出了没碰到的（有歧义）')
    if (d === 'L2' && !by.conv.length) bad('B11 提高档没有「没碰到但不平行」')
  })

  each('renxian', 'meet', function (q, d) {
    var yes = []
    var types = {}
    groups(q.stemHTML).forEach(function (g, i) {
      var ds = dots(g)
      var ps = lines(g).map(function (l) {
        var dp = ds.some(function (p) { return near(p, l[0]) }), dq = ds.some(function (p) { return near(p, l[1]) })
        /* 有点的那头当起点：射线从起点往另一头延长 */
        var l2 = dq && !dp ? [l[1], l[0]] : l
        var type = dp && dq ? 'seg' : dp || dq ? 'ray' : 'line'
        return { l: l2, type: type, lo: type === 'line' ? -Infinity : 0, hi: type === 'seg' ? 1 : Infinity }
      })
      types[ps.map(function (p) { return p.type }).sort().join('-')] = 1
      /* 坐标取了两位小数，平行的两条量出来会差一丝丝，0.5° 以内都当平行 */
      if (adiff(ang(ps[0].l), ang(ps[1].l)) < 0.5) return // 平行：永远碰不到
      var x = inter(ps[0].l, ps[1].l)
      var m0 = Math.min((x.t - ps[0].lo) * len(ps[0].l), (ps[0].hi - x.t) * len(ps[0].l))
      var m1 = Math.min((x.s - ps[1].lo) * len(ps[1].l), (ps[1].hi - x.s) * len(ps[1].l))
      if (x.t >= 0 && x.t <= 1 && x.s >= 0 && x.s <= 1) bad('B11 能相交：画出来就已经交叉了 ' + q.key)
      if (m0 >= 0 && m1 >= 0) {
        yes.push('ABCD'[i])
        if (Math.min(m0, m1) < 5) bad('B11 能相交：交点太贴近端点 ' + q.key)
      } else if (Math.min(m0, m1) > -13) bad('B11 能相交：差一点点就碰到，看不准 ' + q.key)
    })
    var want = yes.length === 1 ? yes[0] : yes.slice(0, -1).join('、') + ' 和 ' + yes[yes.length - 1]
    if (!yes.length || yes.length === 4) bad('B11 能相交：全对或全错 ' + q.key)
    else if (q.answer !== want) bad('B11 能相交答案错：给的 ' + q.answer + ' 应为 ' + want)
    if (d === 'L1' && types['ray-ray'] + types['line-ray'] + types['ray-seg']) bad('B11 能相交入门出了射线')
  })

  each('renxian', 'par', function (q, d) {
    var fam = {}
    lines(q.stemHTML).forEach(function (l) {
      var a = Math.round(ang(l) * 2) / 2 % 180
      fam[a] = (fam[a] || 0) + 1
    })
    var total = 0
    Object.keys(fam).forEach(function (a) { var n = fam[a]; total += n * (n - 1) / 2 })
    if (q.answer !== total) bad('B11 数平行线答案错：给的 ' + q.answer + ' 应为 ' + total + ' ' + q.key)
    if (total < (d === 'L1' ? 3 : d === 'L2' ? 3 : 4)) bad('B11 数平行线太少：' + total)
    var dirs = Object.keys(fam).map(Number)
    dirs.forEach(function (a, i) { dirs.slice(i + 1).forEach(function (b) { if (adiff(a, b) < 15) bad('B11 不平行的线方向太接近：' + a + '° / ' + b + '°') }) })
  })
}

/*
 * B12 认识角：不看 key，直接量题干 SVG 重算答案。
 * 每个编号一个 <g class="it">；直的边 <line class="ln">，弯的边 <path>，小板凳 <polyline class="mk">。
 */
function checkRenjiao() {
  if (!A.topics.renjiao) return
  var CIRC = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧']
  function groups(html) {
    return html.split('<g class="it"').slice(1).map(function (g) { return g.split('</g>')[0] })
  }
  function lines(g) {
    var out = []
    g.replace(/<line class="ln" x1="([-\d.]+)" y1="([-\d.]+)" x2="([-\d.]+)" y2="([-\d.]+)"/g, function (m, a, b, c, d) {
      out.push([[+a, +b], [+c, +d]])
    })
    return out
  }
  function near(p, q) { return Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.05 }
  function len(l) { return Math.hypot(l[1][0] - l[0][0], l[1][1] - l[0][1]) }
  /* 两条边共用的端点（顶点）；没有就 null */
  function vertex(a, b) {
    for (var i = 0; i < 2; i++) for (var j = 0; j < 2; j++) if (near(a[i], b[j])) return [a[i], a[1 - i], b[1 - j]]
    return null
  }
  function angAt(V, P, Q) {
    var u = [P[0] - V[0], P[1] - V[1]], v = [Q[0] - V[0], Q[1] - V[1]]
    return Math.acos((u[0] * v[0] + u[1] * v[1]) / (Math.hypot(u[0], u[1]) * Math.hypot(v[0], v[1]))) * 180 / Math.PI
  }
  function cls(g) { return Math.abs(g - 90) < 0.5 ? 'zhi' : g < 90 ? 'rui' : 'dun' }
  function nums(arr) { return arr.map(function (i) { return CIRC[i] }).join('') || '没有' }

  each('renjiao', 'isjiao', function (q, d) {
    var yes = [], no = 0
    groups(q.stemHTML).forEach(function (g, i) {
      var ls = lines(g)
      var bent = /<path/.test(g)
      var v = ls.length === 2 && vertex(ls[0], ls[1])
      if (v && !bent) yes.push(i)
      else {
        no++
        /* 不是角的：没碰到的两条边，端点之间要离得够远，一年级看得出来 */
        if (ls.length === 2 && !bent) {
          var gap = Math.min.apply(null, [0, 1].map(function (a) { return Math.min(Math.hypot(ls[0][a][0] - ls[1][0][0], ls[0][a][1] - ls[1][0][1]), Math.hypot(ls[0][a][0] - ls[1][1][0], ls[0][a][1] - ls[1][1][1])) }))
          if (gap < 8) bad('B12 认角：没碰到的两条边离得太近 ' + gap.toFixed(1) + ' ' + q.key)
        }
      }
    })
    if (q.answer !== nums(yes)) bad('B12 认角答案错：给的 ' + q.answer + ' 应为 ' + nums(yes))
    if (yes.length < 2 || no < 2) bad('B12 认角：是角 / 不是角太少 ' + q.key)
  })

  each('renjiao', 'kind', function (q, d) {
    var by = { rui: [], zhi: [], dun: [] }
    groups(q.stemHTML).forEach(function (g, i) {
      var ls = lines(g)
      var v = ls.length === 2 && vertex(ls[0], ls[1])
      if (!v) { bad('B12 锐直钝：一格里不是一个角 ' + q.key); return }
      var a = angAt(v[0], v[1], v[2])
      var k = cls(a)
      if (k !== 'zhi' && Math.abs(a - 90) < 29.5) bad('B12 锐直钝：离直角太近 ' + a.toFixed(1))
      if (d === 'L1' && k === 'zhi' && !/class="mk"/.test(g)) bad('B12 锐直钝入门：直角没画小板凳')
      if (d !== 'L1' && /class="mk"/.test(g)) bad('B12 锐直钝 ' + d + '：不该画小板凳')
      by[k].push(i)
    })
    var want = '锐角 ' + nums(by.rui) + '；直角 ' + nums(by.zhi) + '；钝角 ' + nums(by.dun)
    if (q.answer !== want) bad('B12 锐直钝答案错：给的 ' + q.answer + ' 应为 ' + want)
    if (!by.rui.length || !by.zhi.length || !by.dun.length) bad('B12 锐直钝缺了一类：' + q.answer)
  })

  function fanOf(q) {
    var ls = lines(q.stemHTML.split('<svg')[1])
    var V = ls[0][0]
    ls.forEach(function (l) { if (!near(l[0], V)) bad('B12 数角：边不是从同一个顶点出发 ' + q.key) })
    var dirs = ls.map(function (l) { return (Math.atan2(V[1] - l[1][1], l[1][0] - V[0]) * 180 / Math.PI + 360) % 360 }).sort(function (a, b) { return a - b })
    /* 方向绕一圈排好后，从最大的空档后面那条开始，展开成从小到大（避免跨过 0°） */
    var gi = 0, gmax = -1
    dirs.forEach(function (x, i) { var gap = (i ? x - dirs[i - 1] : x + 360 - dirs[dirs.length - 1]); if (gap > gmax) { gmax = gap; gi = i } })
    dirs = dirs.slice(gi).concat(dirs.slice(0, gi).map(function (x) { return x + 360 }))
    return { V: V, dirs: dirs, n: ls.length, html: q.stemHTML }
  }
  each('renjiao', 'count', function (q, d) {
    var F = fanOf(q)
    var want = F.n * (F.n - 1) / 2
    if (q.answer !== want) bad('B12 数角答案错：给的 ' + q.answer + ' 应为 ' + want)
    for (var i = 1; i < F.n; i++) if (F.dirs[i] - F.dirs[i - 1] < 20) bad('B12 数角：两条边挨得太近 ' + (F.dirs[i] - F.dirs[i - 1]).toFixed(1))
    if (F.dirs[F.n - 1] - F.dirs[0] >= 175) bad('B12 数角：张开快成平角了')
  })
  each('renjiao', 'sortcount', function (q, d) {
    var F = fanOf(q)
    var c = { rui: 0, zhi: 0, dun: 0 }
    for (var i = 0; i < F.n; i++) for (var j = i + 1; j < F.n; j++) {
      var g = F.dirs[j] - F.dirs[i]
      var k = cls(g)
      c[k]++
      if (k !== 'zhi' && Math.abs(g - 90) < 14.5) bad('B12 数角分类：有个角离直角太近 ' + g.toFixed(1))
      if (k === 'zhi' && j !== i + 1) bad('B12 数角分类：不相邻的两条边成了直角（没法画小板凳）')
    }
    var marks = (F.html.match(/class="mk"/g) || []).length
    if (marks !== c.zhi) bad('B12 数角分类：小板凳 ' + marks + ' 个，直角 ' + c.zhi + ' 个')
    var want = '锐角 ' + c.rui + ' 个；直角 ' + c.zhi + ' 个；钝角 ' + c.dun + ' 个'
    if (q.answer !== want) bad('B12 数角分类答案错：给的 ' + q.answer + ' 应为 ' + want)
  })
}

/*
 * B13 认识三角形：不看 key，直接量题干 SVG 重算答案。
 * 钉子板上的三角形 <polygon class="tri"> 的顶点要落在钉子 <circle class="dot"> 上；
 * 标边长的三角形读 <text class="len">，再量三条边，比例要和数对得上。
 */
function checkSanjiao() {
  if (!A.topics.sanjiao) return
  var CIRC = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧']
  var CN = { rui: '锐角', zhi: '直角', dun: '钝角' }
  function groups(html) {
    return html.split('<g class="it"').slice(1).map(function (g) { return g.split('</g>')[0] })
  }
  function polyPts(g) {
    var m = g.match(/<polygon class="tri" points="([^"]+)"/)
    return m ? m[1].split(' ').map(function (t) { return t.split(',').map(Number) }) : null
  }
  function dots(g) {
    var out = []
    g.replace(/<circle class="dot" cx="([-\d.]+)" cy="([-\d.]+)"/g, function (m, x, y) { out.push([+x, +y]) })
    return out
  }
  function onDot(p, ds) { return ds.some(function (q) { return Math.abs(p[0] - q[0]) < 0.01 && Math.abs(p[1] - q[1]) < 0.01 }) }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1]] }
  function L2(a, b) { var v = sub(a, b); return v[0] * v[0] + v[1] * v[1] }
  function angs(T) {
    return [0, 1, 2].map(function (i) {
      var u = sub(T[(i + 1) % 3], T[i]), v = sub(T[(i + 2) % 3], T[i])
      var dt = u[0] * v[0] + u[1] * v[1]
      return { deg: Math.acos(dt / Math.sqrt((u[0] * u[0] + u[1] * u[1]) * (v[0] * v[0] + v[1] * v[1]))) * 180 / Math.PI, dot: dt, u: u, v: v }
    })
  }
  function kind(T) {
    var a = angs(T)
    if (a.some(function (x) { return Math.abs(x.dot) < 0.01 })) return 'zhi'
    return a.some(function (x) { return x.dot < 0 }) ? 'dun' : 'rui'
  }
  function maxA(T) { return Math.max.apply(null, angs(T).map(function (x) { return x.deg })) }
  function eqLen(a, b) { return Math.abs(a - b) < 0.01 }
  function anyEq(T) { var a = L2(T[0], T[1]), b = L2(T[1], T[2]), c = L2(T[2], T[0]); return eqLen(a, b) || eqLen(b, c) || eqLen(a, c) }
  function seenIso(T) {
    for (var i = 0; i < 3; i++) {
      var P = T[i], Q = T[(i + 1) % 3], R = T[(i + 2) % 3]
      var b = sub(R, Q)
      var nice = Math.abs(b[0]) < 0.01 || Math.abs(b[1]) < 0.01 || Math.abs(Math.abs(b[0]) - Math.abs(b[1])) < 0.01
      if (eqLen(L2(P, Q), L2(P, R)) && nice) return true
    }
    return false
  }
  function scalene(T) {
    var l = [L2(T[0], T[1]), L2(T[1], T[2]), L2(T[2], T[0])].map(Math.sqrt).sort(function (a, b) { return a - b })
    return l[1] / l[0] >= 1.149 && l[2] / l[1] >= 1.149
  }
  function axisLegs(T) {
    var a = angs(T).filter(function (x) { return Math.abs(x.dot) < 0.01 })[0]
    return a && (Math.abs(a.u[0]) < 0.01 || Math.abs(a.u[1]) < 0.01)
  }
  function clear(T, d, tag) {
    var k = kind(T), m = maxA(T)
    if (k === 'rui' && m > (d === 'L1' ? 70.5 : 72.5)) bad(tag + '：锐角三角形最大角 ' + m.toFixed(1) + '° 太接近直角')
    if (k === 'dun' && m < (d === 'L1' ? 124.5 : 114.5)) bad(tag + '：钝角三角形最大角 ' + m.toFixed(1) + '° 太接近直角')
    if (Math.min.apply(null, angs(T).map(function (x) { return x.deg })) < 17.5) bad(tag + '：三角形太扁')
  }
  function nums(arr) { return arr.map(function (i) { return CIRC[i] }).join('') || '没有' }

  each('sanjiao', 'bian', function (q, d) {
    var by = { bu: [], yao: [], deng: [] }
    groups(q.stemHTML).forEach(function (g, i) {
      var P = polyPts(g)
      var labs = []
      g.replace(/<text x="([-\d.]+)" y="([-\d.]+)"[^>]*class="len">(\d+)</g, function (m, x, y, v) { labs.push({ p: [+x, +y - 4], v: +v }) })
      if (!P || P.length !== 3 || labs.length !== 3) { bad('B13 按边分：一格里不是一个标了三条边的三角形 ' + q.key); return }
      var ratio = []
      for (var e = 0; e < 3; e++) {
        var a = P[e], b = P[(e + 1) % 3]
        var mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
        var best = labs.slice().sort(function (x, y) { return L2(x.p, mid) - L2(y.p, mid) })[0]
        ratio.push(Math.sqrt(L2(a, b)) / best.v)
      }
      var rs = ratio.slice().sort(function (x, y) { return x - y })
      if (rs[2] / rs[0] > 1.03) bad('B13 按边分：画的边长和数对不上 ' + q.key)
      var v = labs.map(function (l) { return l.v })
      var t = v[0] === v[1] && v[1] === v[2] ? 'deng' : v[0] === v[1] || v[1] === v[2] || v[0] === v[2] ? 'yao' : 'bu'
      by[t].push(i)
    })
    var yao = by.yao.concat(by.deng).sort()
    var f = q.ansFields.join(',')
    var want = f === '等腰' ? '等腰 ' + nums(yao) : f === '等腰,等边' ? '等腰 ' + nums(yao) + '；等边 ' + nums(by.deng) : '不等边 ' + nums(by.bu) + '；等腰 ' + nums(yao) + '；等边 ' + nums(by.deng)
    if (q.answer !== want) bad('B13 按边分答案错：给的 ' + q.answer + ' 应为 ' + want)
    if (!by.bu.length || !by.yao.length) bad('B13 按边分：缺不等边或等腰 ' + q.key)
    if (d !== 'L1' && !by.deng.length) bad('B13 按边分 ' + d + ' 没有等边（等边也是等腰的陷阱）')
    if (d === 'L1' && f !== '等腰') bad('B13 按边分入门只问等腰')
  })

  each('sanjiao', 'jiao', function (q, d) {
    var by = { rui: [], zhi: [], dun: [] }
    var tilted = false
    groups(q.stemHTML).forEach(function (g, i) {
      var P = polyPts(g), ds = dots(g)
      if (!P || P.length !== 3 || !P.every(function (p) { return onDot(p, ds) })) { bad('B13 按角分：顶点不在钉子上 ' + q.key); return }
      var k = kind(P)
      clear(P, d, 'B13 按角分')
      if (k === 'zhi' && !axisLegs(P)) { tilted = true; if (d !== 'L3') bad('B13 按角分 ' + d + '：直角斜着放') }
      by[k].push(i)
    })
    var want = '锐角 ' + nums(by.rui) + '；直角 ' + nums(by.zhi) + '；钝角 ' + nums(by.dun)
    if (q.answer !== want) bad('B13 按角分答案错：给的 ' + q.answer + ' 应为 ' + want)
    if (!by.rui.length || !by.zhi.length || !by.dun.length) bad('B13 按角分缺了一类：' + q.answer)
    if (d === 'L3' && !tilted) bad('B13 按角分挑战没有斜着的直角')
  })

  each('sanjiao', 'pan', function (q, d) {
    var says = []
    q.stemHTML.split('<div class="sj-says">')[1].replace(/<div>([^<]+)<\/div>/g, function (m, t) { says.push(t) })
    var yes = []
    var gs = groups(q.stemHTML)
    if (says.length !== gs.length) bad('B13 判断：句子和图数不一样 ' + q.key)
    gs.forEach(function (g, i) {
      var P = polyPts(g), ds = dots(g)
      if (!P || !P.every(function (p) { return onDot(p, ds) })) { bad('B13 判断：顶点不在钉子上'); return }
      clear(P, d, 'B13 判断')
      var k = kind(P), iso = seenIso(P)
      var t = says[i].slice(1)
      var edge = /等腰|边/.test(t)
      if (edge && anyEq(P) && !iso) bad('B13 判断：两条边一样长但看不出来 ' + q.key)
      if (edge && !anyEq(P) && !scalene(P)) bad('B13 判断：不等腰却有两条边差不多长 ' + q.key)
      if (d !== 'L3' && k === 'zhi' && !axisLegs(P)) bad('B13 判断 ' + d + '：直角斜着放')
      var truth
      var m1 = t.match(/^是(锐角|直角|钝角)三角形。$/)
      var m2 = t.match(/^既是等腰三角形，又是(锐角|直角|钝角)三角形。$/)
      if (t === '是等腰三角形。') truth = iso
      else if (m1) truth = CN[k] === m1[1]
      else if (m2) truth = iso && CN[k] === m2[1]
      else if (t === '有一个锐角，所以它是锐角三角形。') { truth = k === 'rui'; if (k === 'rui') bad('B13 判断：「有一个锐角」配了锐角三角形（理由不对、结论对，有歧义）') }
      else if (t === '有两条边相等，所以它是等腰直角三角形。') { truth = iso && k === 'zhi'; if (!iso || k === 'zhi') bad('B13 判断：「两条边相等所以等腰直角」配错了图') }
      else { bad('B13 判断：认不出的句子 ' + t); return }
      if (truth) yes.push(i)
    })
    if (q.answer !== nums(yes)) bad('B13 判断答案错：给的 ' + q.answer + ' 应为 ' + nums(yes))
    if (!yes.length || yes.length === gs.length) bad('B13 判断：全对或全错 ' + q.key)
  })

  each('sanjiao', 'dian', function (q, d) {
    var svg = q.stemHTML
    function pts(cls) { var o = []; svg.replace(new RegExp('<circle class="' + cls + '" cx="([-\\d.]+)" cy="([-\\d.]+)"', 'g'), function (m, x, y) { o.push([+x, +y]) }); return o }
    var AB = pts('pa'), C = pts('pc'), ds = pts('dot')
    if (AB.length !== 2) { bad('B13 选点：A、B 没画好'); return }
    AB.concat(C).forEach(function (p) { if (!onDot(p, ds)) bad('B13 选点：点不在钉子上') })
    var hit = { '直角': [], '钝角': [], '等腰': [] }
    C.forEach(function (c, i) {
      var T = [AB[0], AB[1], c]
      var k = kind(T)
      clear(T, d === 'L1' ? 'L1' : 'L2', 'B13 选点')
      if (k === 'zhi') hit['直角'].push(i)
      if (k === 'dun') hit['钝角'].push(i)
      if (anyEq(T)) { hit['等腰'].push(i); if (q.ansFields.indexOf('等腰') >= 0 && !seenIso(T)) bad('B13 选点：等腰看不出来') }
      else if (q.ansFields.indexOf('等腰') >= 0 && !scalene(T)) bad('B13 选点：不等腰的点两条边差不多长')
    })
    for (var i = 0; i < C.length; i++) for (var j = i + 1; j < C.length; j++) if (Math.max(Math.abs(C[i][0] - C[j][0]), Math.abs(C[i][1] - C[j][1])) < 35) bad('B13 选点：两个圈出的点挨着')
    var parts = q.ansFields.map(function (f) {
      if (hit[f].length !== 1) bad('B13 选点：' + f + '三角形不是正好一个点（' + hit[f].length + '）' + q.key)
      return f + ' ' + nums(hit[f])
    })
    if (q.answer !== parts.join('；')) bad('B13 选点答案错：给的 ' + q.answer + ' 应为 ' + parts.join('；'))
  })
}

/*
 * B14 认识四边形：不看 key，直接量题干 SVG 重算答案。
 * 钉子板上的图形 <polygon class="qd">、选点题的 <polyline class="abc"> 和圈出的 <circle class="pc"> 都换算成格点坐标再用整数判断平行。
 */
function checkSibian() {
  if (!A.topics.sibian) return
  var CIRC = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧']
  function groups(html) { return html.split('<g class="it"').slice(1).map(function (g) { return g.split('</g>')[0] }) }
  function ptsOf(str) { return str.trim().split(/\s+/).map(function (t) { return t.split(',').map(Number) }) }
  function circles(html, cls) {
    var o = []
    html.replace(new RegExp('<circle class="' + cls + '" cx="([-\\d.]+)" cy="([-\\d.]+)"', 'g'), function (m, x, y) { o.push([+x, +y]) })
    return o
  }
  /* 像素 → 格点：以最左上的钉子为原点，间距用相邻钉子量 */
  function lattice(html) {
    var ds = circles(html, 'dot')
    var x0 = Math.min.apply(null, ds.map(function (p) { return p[0] })), y0 = Math.min.apply(null, ds.map(function (p) { return p[1] }))
    var xs = ds.map(function (p) { return p[0] }).filter(function (x) { return x > x0 + 0.01 })
    var sp = Math.min.apply(null, xs) - x0
    return function (p) {
      var gx = (p[0] - x0) / sp, gy = (p[1] - y0) / sp
      if (Math.abs(gx - Math.round(gx)) > 0.01 || Math.abs(gy - Math.round(gy)) > 0.01) bad('B14：顶点不在钉子上')
      return [Math.round(gx), Math.round(gy)]
    }
  }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1]] }
  function cr(u, v) { return u[0] * v[1] - u[1] * v[0] }
  function dt(u, v) { return u[0] * v[0] + u[1] * v[1] }
  function deg(u, v) { var a = Math.abs(Math.atan2(cr(u, v), dt(u, v))) * 180 / Math.PI; return a > 90 ? 180 - a : a }
  function kind(Q, tag) {
    var s = [0, 1, 2, 3].map(function (i) { return sub(Q[(i + 1) % 4], Q[i]) })
    var sg = 0
    for (var i = 0; i < 4; i++) { var c = cr(s[i], s[(i + 1) % 4]); if (!c || (sg && Math.sign(c) !== sg)) bad(tag + '：四边形不凸 / 自交'); sg = Math.sign(c) }
    var p1 = cr(s[0], s[2]) === 0, p2 = cr(s[1], s[3]) === 0
    if (!p1 && deg(s[0], s[2]) < 13.5) bad(tag + '：一组对边差一点平行，看不准')
    if (!p2 && deg(s[1], s[3]) < 13.5) bad(tag + '：一组对边差一点平行，看不准')
    if (p1 && p2) {
      var r = dt(s[0], s[1]) === 0, e = dt(s[0], s[0]) === dt(s[1], s[1])
      return r && e ? 'zf' : r ? 'cf' : e ? 'lx' : 'px'
    }
    if (p1 || p2) {
      var o = p1 ? [s[0], s[2]] : [s[1], s[3]]
      if (dt(o[0], o[0]) === dt(o[1], o[1])) bad(tag + '：梯形两条平行边一样长')
      return 'ti'
    }
    return 'qt'
  }
  var PX = { px: 1, cf: 1, zf: 1, lx: 1 }
  function nums(arr) { return arr.map(function (i) { return CIRC[i] }).join('') || '没有' }
  function norm(P) {
    var mx = Math.min.apply(null, P.map(function (p) { return p[0] })), my = Math.min.apply(null, P.map(function (p) { return p[1] }))
    return P.map(function (p) { return (p[0] - mx) + '.' + (p[1] - my) }).sort().join('_')
  }

  each('sibian', 'yuan', function (q, d) {
    var by = { yc: [], ye: [], ys: [] }
    groups(q.stemHTML).forEach(function (g, i) {
      if (/<circle class="yc"/.test(g)) by.yc.push(i)
      else if (/<ellipse class="ye"/.test(g)) {
        var m = g.match(/rx="([\d.]+)" ry="([\d.]+)"/)
        var r = +m[1] / +m[2]
        if (r < 1.25) bad('B14 圆椭圆：椭圆太接近圆 ' + r.toFixed(2))
        by.ye.push(i)
      } else if (/<path class="ys"/.test(g)) {
        var dd = g.match(/<path class="ys"[^>]* d="([^"]+)"/)[1]
        if (!/^M[-\d. ]+L[-\d. ]+A[-\d. ]+Z$/.test(dd)) bad('B14 扇形路径不对：' + dd)
        by.ys.push(i)
      } else if (!/class="oth"/.test(g)) bad('B14 圆椭圆：认不出的图形')
    })
    var want = '圆 ' + nums(by.yc) + '；椭圆 ' + nums(by.ye) + '；扇形 ' + nums(by.ys)
    if (q.answer !== want) bad('B14 圆椭圆答案错：给的 ' + q.answer + ' 应为 ' + want)
    if (!by.yc.length || !by.ye.length || !by.ys.length) bad('B14 圆椭圆缺一类')
  })

  each('sibian', 'sibian', function (q, d) {
    var by = { ti: [], px: [], lx: [] }
    groups(q.stemHTML).forEach(function (g, i) {
      var L = lattice(g)
      var Q = ptsOf(g.match(/<polygon class="qd" points="([^"]+)"/)[1]).map(L)
      var k = kind(Q, 'B14 梯形平行四边形')
      if (k === 'ti') {
        by.ti.push(i)
        if (d === 'L1') {
          var s = [0, 1, 2, 3].map(function (j) { return sub(Q[(j + 1) % 4], Q[j]) })
          var pv = cr(s[0], s[2]) === 0 ? s[0] : s[1]
          if (pv[1] !== 0) bad('B14 梯形入门：平行边不是横的')
        }
      }
      if (PX[k]) by.px.push(i)
      if (k === 'lx' || k === 'zf') by.lx.push(i)
      if (k === 'lx') {
        var d1 = sub(Q[2], Q[0]), d2 = sub(Q[3], Q[1])
        if (!((d1[0] === 0 && d2[1] === 0) || (d1[1] === 0 && d2[0] === 0))) bad('B14 菱形对角线不是一横一竖')
      }
    })
    var want = '梯形 ' + nums(by.ti) + '；平行四边形 ' + nums(by.px) + (q.ansFields.length === 3 ? '；菱形 ' + nums(by.lx) : '')
    if (q.answer !== want) bad('B14 梯形平行四边形答案错：给的 ' + q.answer + ' 应为 ' + want)
    if (!by.ti.length || !by.px.length) bad('B14 梯形平行四边形缺一类')
    if (d === 'L3' && q.ansFields.length !== 3) bad('B14 挑战档没问菱形')
  })

  each('sibian', 'pingyi', function (q, d) {
    var gs = groups(q.stemHTML)
    var P = gs.map(function (g) { return ptsOf(g.match(/<polygon class="qd" points="([^"]+)"/)[1]).map(lattice(g)) })
    var yes = []
    P.forEach(function (Q, i) { if (i && norm(Q) === norm(P[0])) yes.push(i) })
    if (q.answer !== nums(yes)) bad('B14 平移答案错：给的 ' + q.answer + ' 应为 ' + nums(yes))
    if (!yes.length || yes.length === P.length - 1) bad('B14 平移：全能重合或全不能 ' + q.key)
    var pos = {}
    P.forEach(function (Q) { var k = Q.map(function (p) { return p.join('.') }).sort().join('_'); if (pos[k]) bad('B14 平移：两个图形位置一样'); pos[k] = 1 })
  })

  each('sibian', 'huasi', function (q, d) {
    var L = lattice(q.stemHTML)
    var abc = ptsOf(q.stemHTML.match(/<polyline class="abc" points="([^"]+)"/)[1]).map(L)
    var C = circles(q.stemHTML, 'pc').map(L)
    var hit = { '梯形': [], '平行四边形': [] }
    C.forEach(function (D, i) {
      var k = kind([abc[0], abc[1], abc[2], D], 'B14 选点')
      if (k === 'ti') hit['梯形'].push(i)
      if (PX[k]) hit['平行四边形'].push(i)
    })
    var parts = q.ansFields.map(function (f) {
      if (hit[f].length !== 1) bad('B14 选点：' + f + '不是正好一个点（' + hit[f].length + '）')
      return f + ' ' + nums(hit[f])
    })
    if (q.answer !== parts.join('；')) bad('B14 选点答案错：给的 ' + q.answer + ' 应为 ' + parts.join('；'))
  })
}

/* 趣味陷阱题（补充）：从 key 独立重算；数字题从题干读出六个数真加起来比 */
function checkXianjingbc() {
  if (!A.topics.xianjingbc) return
  each('xianjingbc', 'who', function (q, d) {
    var f = q.key.slice(4).split(','), k = f[0], v = f.slice(1).map(Number), want
    /* 一个一个人数：列出每个人，划掉不算的 */
    var people = []
    if (k === 'eagle') { for (var i = 0; i < v[0]; i++) people.push(i === 0 ? '鹰' : i === 1 ? '妈' : '鸡'); want = people.filter(function (p) { return p === '鸡' }).length }
    else if (k === 'teacher') { want = 0; for (var a = 0; a < v[0]; a++) want++; for (var b = 0; b < v[1]; b++) want++; want++ }
    else if (k === 'hide') { want = 0; for (var h = 0; h < v[0]; h++) if (h !== 0 && h > v[1]) want++ }
    else { want = 0; for (var u = 0; u < v[0]; u++) if (u >= 2 + v[1]) want++ }
    if (q.answer !== want) bad('趣味陷阱补充 数清楚有谁答案错：' + q.key + ' 给的 ' + q.answer + ' 算出 ' + want)
    if (want < 1) bad('趣味陷阱补充 数清楚有谁答案不是正数：' + q.key)
    if (d === 'L1' && (k === 'hide' || k === 'bus')) bad('趣味陷阱补充 入门出了捉迷藏 / 公交车：' + q.key)
  })
  each('xianjingbc', 'self', function (q, d) {
    var f = q.key.slice(5).split(','), k = f[0], v = f.slice(1).map(Number)
    var want = k === 'talk' ? v[0] + v[1] + 1 : k === 'leave' ? v[0] + 1 - v[1] : v[0] + 1
    if (q.answer !== want) bad('趣味陷阱补充 数上自己答案错：' + q.key + ' 给的 ' + q.answer + ' 算出 ' + want)
    if (d === 'L1' && (k === 'talk' || k === 'leave')) bad('趣味陷阱补充 入门出了说话 / 走人：' + q.key)
    if (d === 'L1' && want > 20) bad('趣味陷阱补充 入门数太大：' + q.key)
  })
  each('xianjingbc', 'same', function (q) {
    var f = q.key.slice(5).split(','), k = f[0], v = f.slice(1).map(Number)
    var want = k === 'two' ? v[1] + v[2] : v[1]
    if (q.answer !== want) bad('趣味陷阱补充 一起做答案错：' + q.key + ' 给的 ' + q.answer + ' 算出 ' + want)
    if (v[0] === v[1]) bad('趣味陷阱补充 一起做人数和时间一样：' + q.key)
  })
  each('xianjingbc', 'move', function (q) {
    var f = q.key.slice(5).split(','), k = f[0], v = f.slice(1).map(Number), want
    if (k === 'bird') { var t1 = v[0] - v[1], t2 = v[1]; want = t1 + t2; if (v[1] >= v[0]) bad('趣味陷阱补充 飞走的比总数多：' + q.key) }
    else { var x = v[0], y = v[1]; x -= v[2]; y += v[2]; if (k === 'back') { y -= v[3]; x += v[3]; if (y < 0) bad('趣味陷阱补充 梨筐不够拿：' + q.key) } if (x < 0) bad('趣味陷阱补充 不够拿：' + q.key); want = x + y }
    if (q.answer !== want) bad('趣味陷阱补充 搬来搬去答案错：' + q.key + ' 给的 ' + q.answer + ' 算出 ' + want)
  })
  each('xianjingbc', 'digit', function (q) {
    var n = nums(q.stem).filter(function (x) { return x >= 10 })
    if (n.length !== 6) return bad('趣味陷阱补充 彩纸题读不出六个数：' + q.stem)
    var s1 = n[0] + n[1] + n[2], s2 = n[3] + n[4] + n[5]
    var names = /^(.+?)有 /.exec(q.stem)[1], other = /彩纸，(.+?)有 /.exec(q.stem)[1]
    var want = s1 === s2 ? '一样多' : (s1 > s2 ? names : other) + '多'
    if (q.answer !== want) bad('趣味陷阱补充 彩纸答案错：' + q.stem + ' 给的 ' + q.answer + ' 应为 ' + want)
    if (Math.abs(s1 - s2) > 1) bad('趣味陷阱补充 彩纸差得多，不用看数字也行：' + q.stem)
    /* 十位数字一定一样（只是换了位置） */
    var t1 = n.slice(0, 3).map(function (x) { return Math.floor(x / 10) }).sort().join(), t2 = n.slice(3).map(function (x) { return Math.floor(x / 10) }).sort().join()
    if (t1 !== t2) bad('趣味陷阱补充 彩纸十位数字不一样：' + q.stem)
  })
}

/* 至少和至多：枚举所有买法 / 拿法 / 摸法（不用公式） */
function checkZhishao() {
  if (!A.topics.zhishao) return
  each('zhishao', 'buy', function (q, d) {
    var f = q.key.slice(4).split(','), ask = f[0], n = +f[1], ps = f[2].split('-').map(Number)
    /* 每千克挑一种，枚举全部买法 */
    var lo = Infinity, hi = -Infinity
    ;(function go(k, sum) {
      if (k === n) { lo = Math.min(lo, sum); hi = Math.max(hi, sum); return }
      ps.forEach(function (p) { go(k + 1, sum + p) })
    })(0, 0)
    var want = ask === 'min' ? lo : ask === 'max' ? hi : hi - lo
    if (q.answer !== want) bad('至少至多 买东西答案错：' + q.key + ' 给的 ' + q.answer + ' 算出 ' + want)
    if (new Set(ps).size !== ps.length) bad('至少至多 单价有重复：' + q.key)
    if (d !== 'L3' && ask === 'diff') bad('至少至多 入门 / 提高出了差价：' + q.key)
  })
  each('zhishao', 'take', function (q, d) {
    var f = q.key.slice(5).split(','), cnt = f[0].split('-').map(Number), ti = +f[1], t = +f[2]
    /* 枚举每种拿几个，总数是 t 的所有拿法里，第 ti 种最少拿几个 */
    var best = Infinity
    ;(function go(i, left, mine) {
      if (i === cnt.length) { if (left === 0) best = Math.min(best, mine); return }
      for (var c = 0; c <= Math.min(cnt[i], left); c++) go(i + 1, left - c, i === ti ? c : mine)
    })(0, t, 0)
    if (q.answer !== best) bad('至少至多 拿走答案错：' + q.key + ' 给的 ' + q.answer + ' 算出 ' + best)
    if (best < 1) bad('至少至多 拿走答案是 0：' + q.key)
    if (d !== 'L3' && cnt.length > 2) bad('至少至多 入门 / 提高出了三种：' + q.key)
  })
  each('zhishao', 'ball', function (q, d) {
    var f = q.key.slice(5).split(','), kind = f[0], cnt = f[1].split('-').map(Number)
    /* 最倒霉：枚举所有「还没达成」的摸法，最多能摸几个；答案 = 它 + 1 */
    var worst = 0
    ;(function go(i, take) {
      if (i === cnt.length) {
        var tot = take.reduce(function (a, b) { return a + b }, 0), kinds = take.filter(function (x) { return x > 0 }).length
        var ok = kind.indexOf('same') === 0 ? take.some(function (x) { return x >= +kind[4] }) : kind === 'one' ? take[0] > 0 : kind === 'two' ? kinds >= 2 : kinds === cnt.length
        if (!ok) worst = Math.max(worst, tot)
        return
      }
      for (var c = 0; c <= cnt[i]; c++) go(i + 1, take.concat([c]))
    })(0, [])
    if (q.answer !== worst + 1) bad('至少至多 摸球答案错：' + q.key + ' 给的 ' + q.answer + ' 算出 ' + (worst + 1))
    if (d === 'L1' && cnt.length !== 2) bad('至少至多 入门不是两种颜色：' + q.key)
    if (kind.indexOf('same') === 0) {
      if (d === 'L1') bad('至少至多 入门出了「颜色一样」：' + q.key)
      if (nums(q.stem).slice(0, cnt.length).join('-') !== f[1] || q.stem.indexOf('有 ' + kind[4] + ' ') < 0) bad('至少至多 颜色一样题干和 key 对不上：' + q.stem)
      if (Math.min.apply(null, cnt) < +kind[4]) bad('至少至多 有的颜色不够 ' + kind[4] + ' 个：' + q.key)
    }
  })
  if (A.topics.zhishao.lesson.think.a.indexOf('1、2、3、4、5') < 0) bad('至少至多 拓展想一想答案不对')
}

/* 空瓶换水（补充）：一瓶一瓶地喝、换、借（借的空瓶喝完就还） */
function checkKongpingbc() {
  if (!A.topics.kongpingbc) return
  function drinkAll(empties, r) {
    var drank = 0, e = empties, owe = 0
    for (var guard = 0; guard < 500; guard++) {
      if (e >= r) { e -= r; drank++; e++; continue } // 换 1 瓶喝掉，多 1 个空瓶
      if (owe === 0 && e + 1 >= r) { e += 1; owe = 1; continue } // 借 1 个
      break
    }
    if (owe) { if (e < 1) return -1; e -= 1 } // 还回去
    return drank
  }
  each('kongpingbc', 'buy', function (q, d) {
    var f = q.key.slice(4).split(',').map(Number), r = f[0], m = f[1]
    var want = m + drinkAll(m, r)
    if (q.answer !== want) bad('空瓶补充 买几瓶答案错：' + q.key + ' 给的 ' + q.answer + ' 算出 ' + want)
    if (d === 'L1' && r > 4) bad('空瓶补充 入门兑换数太大：' + q.key)
  })
  each('kongpingbc', 'empty', function (q) {
    var f = q.key.slice(6).split(',').map(Number), r = f[0], k = f[1]
    var want = drinkAll(k, r)
    if (q.answer !== want) bad('空瓶补充 空瓶答案错：' + q.key + ' 给的 ' + q.answer + ' 算出 ' + want)
  })
  each('kongpingbc', 'least', function (q, d) {
    var f = q.key.slice(6).split(',').map(Number), r = f[0], D = f[1]
    var m = 0
    while (m + drinkAll(m, r) < D) m++
    if (q.answer !== m) bad('空瓶补充 至少买几瓶答案错：' + q.key + ' 给的 ' + q.answer + ' 算出 ' + m)
    if (d === 'L1' && r !== 3) bad('空瓶补充 入门不是 3 个换 1 瓶：' + q.key)
  })
}

/* 加减混合运算：自己解析算式（先括号、再从左往右），每一步都不能出现负数 */
function checkHunhe() {
  if (!A.topics.hunhe) return
  function calc(str) {
    var tk = str.match(/\d+|[+−()]/g), steps = []
    function run(list) {
      var v = list[0]
      for (var i = 1; i < list.length; i += 2) { v = list[i] === '+' ? v + list[i + 1] : v - list[i + 1]; steps.push(v) }
      return v
    }
    var out = []
    for (var i = 0; i < tk.length; i++) {
      if (tk[i] === '(') { var j = tk.indexOf(')', i); out.push(run(tk.slice(i + 1, j).map(function (x) { return /\d/.test(x) ? +x : x }))); i = j }
      else out.push(/\d/.test(tk[i]) ? +tk[i] : tk[i])
    }
    return { v: run(out), steps: steps, tk: tk }
  }
  var CAP = { L1: 20, L2: 30, L3: 50 }
  ;['lr', 'mix', 'paren', 'paren2'].forEach(function (vid) {
    each('hunhe', vid, function (q, d) {
      var expr = q.key.slice(vid.length + 1), r = calc(expr)
      if (q.answer !== r.v) bad('加减混合 答案错：' + q.key + ' 给的 ' + q.answer + ' 算出 ' + r.v)
      if (r.steps.some(function (x) { return x < 0 || x > CAP[d] })) bad('加减混合 中间不够减或超出范围：' + q.key)
      var hasP = expr.indexOf('(') >= 0
      if ((vid === 'paren' || vid === 'paren2') !== hasP) bad('加减混合 括号和题型对不上：' + q.key)
      if (vid === 'lr' && expr.indexOf('+') >= 0 && expr.indexOf('−') >= 0) bad('加减混合 连加连减里混了加减：' + q.key)
      if (vid === 'mix' && !(expr.indexOf('+') >= 0 && expr.indexOf('−') >= 0)) bad('加减混合 混合题不混：' + q.key)
      if (q.stem.indexOf(expr.replace(/([+−])/g, ' $1 ').replace(/\( /g, '(').replace(/ \)/g, ')').replace(/\s+/g, ' ').trim()) < 0) bad('加减混合 题干和 key 对不上：' + q.stem + ' / ' + expr)
    })
  })
}

/* 巧算加减法：从左往右（允许中间不够减）算总和；标的配对真能凑成整十 */
function checkQiaosuan() {
  if (!A.topics.qiaosuan) return
  ;['add', 'sub', 'mix'].forEach(function (vid) {
    each('qiaosuan', vid, function (q) {
      var body = q.key.slice(vid.length + 1).split('|')
      var terms = body[0].match(/[+−]\d+/g).map(function (t) { return [t[0], +t.slice(1)] })
      var sum = 0
      terms.forEach(function (t) { sum += t[0] === '+' ? t[1] : -t[1] })
      if (q.answer !== sum) bad('巧算 答案错：' + q.key + ' 给的 ' + q.answer + ' 算出 ' + sum)
      if (sum < 0) bad('巧算 得数是负数：' + q.key)
      var seen = {}
      body[1].split(',').forEach(function (p) {
        var ij = p.split('-').map(Number)
        ij.forEach(function (k) { if (seen[k]) bad('巧算 一个数配了两次：' + q.key); seen[k] = true })
        var v = ij.reduce(function (s, k) { return s + (terms[k][0] === '+' ? terms[k][1] : -terms[k][1]) }, 0)
        if (!(v > 0 && v % 10 === 0)) bad('巧算 配对凑不成整十：' + q.key)
      })
      if (vid === 'add' && terms.some(function (t) { return t[0] !== '+' })) bad('巧算 凑整先加里有减号：' + q.key)
      if (vid === 'sub' && (terms[1][0] !== '−' || terms[2][0] !== '−')) bad('巧算 同尾先减不是连减：' + q.key)
      if (vid === 'add' && terms.length === 3 && body[1] === '0-1') bad('巧算 好朋友数就是前两个，用不着巧算：' + q.key)
    })
  })
}

/* 巧算加减法（进阶）：独立解析题干——省略号按前后的规律展开（步长看前两个数，符号按一周期 1 / 2 / 4 延续），括号照算 */
function qjExpand(expr) {
  var segs = expr.split(' … ')
  function toks(seg, lead) {
    var m = (lead ? lead + ' ' : '') + seg
    var out = [], sign = '+'
    m = m.replace(/^\s*/, '')
    var parts = m.split(' ')
    parts.forEach(function (p) { if (p === '+' || p === '−') sign = p; else if (p) { out.push([sign, +p]); sign = '+' } })
    return out
  }
  var all = toks(segs[0])
  for (var k = 1; k < segs.length; k++) {
    var seg = segs[k].trim()
    var nextSign = seg[0]
    var right = toks(seg.slice(2), nextSign)
    var signs = all.map(function (t) { return t[0] })
    var per = signs.every(function (x) { return x === '+' }) ? 1 : signs[1] === '−' && signs[2] === '−' ? 4 : 2
    var a = all[all.length - 1][1], step = a - all[all.length - 2][1]
    var target = right[0][1], guard = 0
    var x = a + step
    while (x !== target) {
      if (guard++ > 100000 || step === 0) return null
      var idx = all.length
      all.push([per === 1 ? '+' : signs[idx % per], x])
      x += step
    }
    var broke = false
    right.forEach(function (t) {
      var want = per === 1 ? '+' : signs[all.length % per]
      if (want !== t[0]) broke = true
      all.push(t)
    })
    if (broke) return null
  }
  return all
}
function qjEval(expr) {
  /* 括号：去掉括号前的符号对里面变号 */
  var parts = expr.replace(/\(/g, ' ( ').replace(/\)/g, ' ) ').split(/\s+/).filter(Boolean)
  var stack = [1], sign = 1, sum = 0
  parts.forEach(function (p) {
    if (p === '+') sign = 1
    else if (p === '−') sign = -1
    else if (p === '(') { stack.push(stack[stack.length - 1] * sign); sign = 1 }
    else if (p === ')') stack.pop()
    else { sum += stack[stack.length - 1] * sign * +p; sign = 1 }
  })
  return sum
}
function checkQiaosuanjj() {
  if (!A.topics.qiaosuanjj) return
  ;['cou', 'jin', 'kuo', 'zu', 'pei'].forEach(function (vid) {
    each('qiaosuanjj', vid, function (q, d) {
      var m = /^巧算：(.+) = ？$/.exec(q.stem)
      if (!m) return bad('巧算进阶 题干读不出：' + q.stem)
      var expr = m[1], v
      if (expr.indexOf('…') >= 0) {
        var list = qjExpand(expr)
        if (!list) return bad('巧算进阶 省略号展不开：' + q.stem)
        if (list.length < 10) bad('巧算进阶 省略号里没几个数：' + q.stem)
        v = list.reduce(function (s, t) { return s + (t[0] === '+' ? t[1] : -t[1]) }, 0)
      } else v = qjEval(expr)
      if (q.answer !== v) bad('巧算进阶 答案错：' + q.stem + ' 给的 ' + q.answer + ' 算出 ' + v)
      if (!(v > 0)) bad('巧算进阶 得数不是正数：' + q.stem)
      if ((vid === 'zu' || (vid === 'pei' && d === 'L3')) && expr.indexOf('…') < 0) bad('巧算进阶 分组题没有省略号：' + q.stem)
      if (vid === 'kuo' && expr.indexOf('(') < 0) bad('巧算进阶 去括号题没有括号：' + q.stem)
      if (vid === 'kuo' && /\((\d+) − (\d+)\)/.test(expr)) {
        var re = /\((\d+) − (\d+)\)/g, mm
        while ((mm = re.exec(expr))) if (+mm[1] <= +mm[2]) bad('巧算进阶 括号里不够减：' + q.stem)
      }
      if (vid === 'jin' && !/^10+ − /.test(expr)) {
        var ns = expr.match(/\d+/g).map(Number)
        var near = ns.filter(function (n) { return [10, 100, 1000].some(function (b) { var r = Math.round(n / b) * b; return r > 0 && Math.abs(n - r) <= 5 && Math.abs(n - r) > 0 }) })
        if (near.length < (/ \+ /.test(expr) ? ns.length : ns.length - 1)) bad('巧算进阶 找补题里有不接近整数的数：' + q.stem)
      }
      if (vid === 'cou' || vid === 'kuo') {
        /* 去掉括号后，至少一对能凑成整百（加加、两个减数）或同尾差整百 */
        var flat = [], st = [1], sg = 1
        expr.replace(/\(/g, ' ( ').replace(/\)/g, ' ) ').split(/\s+/).filter(Boolean).forEach(function (p) {
          if (p === '+') sg = 1; else if (p === '−') sg = -1; else if (p === '(') { st.push(st[st.length - 1] * sg); sg = 1 } else if (p === ')') st.pop(); else { flat.push(st[st.length - 1] * sg * +p); sg = 1 }
        })
        var ok = false
        for (var i = 0; i < flat.length; i++) for (var j = i + 1; j < flat.length; j++) {
          var s2 = flat[i] + flat[j]
          if (s2 !== 0 && s2 % 100 === 0 && flat[i] % 100 !== 0) ok = true
        }
        if (!ok) bad('巧算进阶 凑不出整百整千：' + q.stem)
      }
    })
  })
}

/* 找规律（进阶）：从 key 独立重算（不调生成器里的函数）；火柴图数一数每个图的 <line> 根数 */
function checkGuilvjj() {
  if (!A.topics.guilvjj) return
  var STICK = { tri: function (n) { return 2 * n + 1 }, sq: function (n) { return 3 * n + 1 }, house: function (n) { return 5 * n + 1 }, ladder: function (n) { return 5 * n + 2 } }
  var SEAT = { fang: function (n) { return 2 * n + 2 }, liu: function (n) { return 4 * n + 2 }, chang: function (n) { return 6 * n + 2 } }
  each('guilvjj', 'duo', function (q, d) {
    var k = q.key.split(':'), kind = k[1], n = +k[2], fwd = k[3] === 'f'
    var figs = String(q.stemHTML).split('<g class="gl-fig">').slice(1)
    if (figs.length !== 3) return bad('找规律进阶 火柴图不是 3 个：' + q.key)
    figs.forEach(function (g, i) {
      var c = (g.split('</g>')[0].match(/<line /g) || []).length
      if (c !== STICK[kind](i + 1)) bad('找规律进阶 第 ' + (i + 1) + ' 个火柴图画了 ' + c + ' 根，应是 ' + STICK[kind](i + 1) + '：' + q.key)
    })
    var shown = (String(q.stemHTML).match(/>(\d+) 根<\/text>/g) || []).map(function (x) { return +x.replace(/\D/g, '') })
    if (shown.length && shown.join() !== [1, 2, 3].map(STICK[kind]).join()) bad('找规律进阶 火柴图下面标的根数不对：' + shown + ' ' + q.key)
    if (d === 'L1' && shown.length !== 3) bad('找规律进阶 入门火柴图要标根数：' + q.key)
    var want = fwd ? STICK[kind](n) : n
    if (q.answer !== want) bad('找规律进阶 火柴答案错：' + q.key + ' 给 ' + q.answer + ' 应 ' + want)
    if (!fwd && nums(q.stem).indexOf(STICK[kind](n)) < 0) bad('找规律进阶 倒过来问的根数不在题干里：' + q.stem)
    if (d === 'L1' && n < 6) bad('找规律进阶 入门第几个太小：' + q.key)
    if (d !== 'L1' && n < 12) bad('找规律进阶 提高/挑战第几个太小：' + q.key)
  })
  each('guilvjj', 'ci', function (q, d) {
    var k = q.key.split(':'), want
    if (k[1] === 'si') {
      var m = +k[2], n = +k[3], pieces = 1
      for (var i = 0; i < n; i++) pieces += m - 1
      want = k[4] === 'f' ? pieces : n
      if (k[4] === 'r' && q.stem.indexOf('正好有 ' + pieces + ' 片') < 0) bad('找规律进阶 撕纸片数不在题干里：' + q.stem)
    } else if (k[1] === 'zhuo') {
      var nz = +k[3]
      want = k[4] === 'f' ? SEAT[k[2]](nz) : nz
      if (k[4] === 'r' && q.stem.indexOf('正好坐 ' + SEAT[k[2]](nz) + ' 人') < 0) bad('找规律进阶 拼桌子人数不在题干里：' + q.stem)
    } else {
      var a = +k[2], st = +k[3], b = +k[4], cnt = 0, dig = 0
      for (var v = a; v <= b; v += st) { cnt++; dig += String(v).length }
      if ((b - a) % st) bad('找规律进阶 最后一个数不在这串数里：' + q.key)
      want = k[1] === 'ge' ? cnt : dig
    }
    if (q.answer !== want) bad('找规律进阶 撕纸/拼桌/写数答案错：' + q.key + ' 给 ' + q.answer + ' 应 ' + want)
  })
  each('guilvjj', 'bi', function (q, d) {
    if (/天天天/.test(q.stem)) bad('找规律（进阶）bi 人名连着「第几天」读不通：' + q.stem)
    var p = q.key.split(':')[1].split(',').map(Number)
    var A0 = p[0], dA = p[1], B0 = p[2], e = p[3], tri = p[4], show = p[5]
    var a = A0, b = B0, inc = e, t = 1, colsA = [a], colsB = [b]
    while (b <= a && t < 60) { t++; a += dA; b += inc; if (tri) inc++; colsA.push(a); colsB.push(b) }
    if (q.answer !== t) bad('找规律进阶 列表比一比答案错：' + q.key + ' 给 ' + q.answer + ' 应 ' + t)
    if (t <= show) bad('找规律进阶 表里已经看得到答案：' + q.key)
    var cells = (String(q.stemHTML).match(/>(\d+)<\/text>/g) || []).map(function (x) { return +x.replace(/\D/g, '') })
    for (var i = 0; i < show; i++) if (cells.indexOf(colsA[i]) < 0 || cells.indexOf(colsB[i]) < 0) bad('找规律进阶 表里的数和规律对不上：' + q.key)
  })
  each('guilvjj', 'lun', function (q, d) {
    var k = q.key.split(':')
    if (k[1] === 'zu3') {
      var T = +k[2], N = +k[3], seq = [1, T]
      while (seq.length < N) seq.push(Math.abs(seq[seq.length - 1] - seq[seq.length - 2]))
      if (q.answer !== seq[N - 1]) bad('找规律进阶 三个一组答案错：' + q.key + ' 给 ' + q.answer + ' 应 ' + seq[N - 1])
      if (seq.some(function (x) { return x <= 0 })) bad('找规律进阶 三个一组算出 0：' + q.key)
      return
    }
    var style = k[1], cols = +k[2], a0 = +k[3], st = +k[4], V = +k[5]
    /* 一行一行地排：full 每行 cols 个，skip 每行 cols − 1 个、第一行从 B 起，下一行从倒数第二列往回 */
    var row = 0, col = style === 'full' ? 0 : 1, dir = 1, x = a0, where = null
    var perRow = style === 'full' ? cols : cols - 1, inRow = 0
    while (x <= V) {
      if (x === V) where = 'ABCDEF'[col]
      inRow++
      x += st
      if (inRow === perRow) {
        inRow = 0; row++; dir = -dir
        col = style === 'full' ? (dir > 0 ? 0 : cols - 1) : (dir > 0 ? 1 : cols - 2)
      } else col += dir
    }
    if (q.answer !== where) bad('找规律进阶 蛇形表答案错：' + q.key + ' 给 ' + q.answer + ' 应 ' + where)
  })
  each('guilvjj', 'zhen', function (q, d) {
    var k = q.key.split(':'), want
    if (k[1] === 'pyr') {
      var n = +k[2], g = k[3] ? k[3].split('.').length : 0
      var drawn = (String(q.stemHTML).match(/<circle /g) || []).length
      var black = (String(q.stemHTML).match(/fill="#000"/g) || []).length
      if (drawn !== n * n || black !== g) bad('找规律进阶 金字塔画的人数不对：' + q.key)
      want = n * n - g
    } else if (k[1] === 'pyrT') { var s1 = 0; for (var i = 1; i <= +k[2]; i++) s1 += 2 * i - 1; want = s1 }
    else if (k[1] === 'pyrR') { want = 2 * +k[2] - 1 }
    else if (k[1] === 'xie') {
      var r = +k[2], c = +k[3], v = 0, D = r + c - 1
      for (var dd = 1; dd <= D; dd++) {
        for (var j = 0; j < dd; j++) {
          v++
          var rr = dd % 2 === 0 ? 1 + j : dd - j, cc = dd + 1 - rr
          if (rr === r && cc === c) want = v
        }
      }
    } else {
      var rows = [[1]]
      while (rows.length < +k[2]) { var pr = rows[rows.length - 1], nx = [1]; for (var t = 1; t < pr.length; t++) nx.push(pr[t - 1] + pr[t]); nx.push(1); rows.push(nx) }
      want = rows[+k[2] - 1][+k[3] - 1]
    }
    if (q.answer !== want) bad('找规律进阶 数阵答案错：' + q.key + ' 给 ' + q.answer + ' 应 ' + want)
  })
}

function checkFloors() {
  each('daxiao', 'num', function (q) {
    var n = nums(q.stem)
    var a = n[0], b = n[1]
    if (q.answer !== sym(a, b)) bad('01 比大小答案错：' + q.stem)
    var swapped = String(a).split('').reverse().join('') === String(b)
    var sameUnit = a % 10 === b % 10
    if (Math.abs(a - b) > 3 && !swapped && !sameUnit) bad('01 两个数差得太远，一眼看穿：' + q.stem)
  })
  /* 01 挑一挑：从题干解析「不大于 / 不小于 / 大于 / 小于 N」和那串数，独立重算；不大于、不小于时 N 自己必须在里面 */
  each('daxiao', 'pick', function (q) {
    var m = /挑出(不大于|不小于|大于|小于) (\d+) 的数，有几个写几个：(.+)$/.exec(q.stem)
    if (!m) return bad('01 挑一挑题干读不出：' + q.stem)
    var n = +m[2]
    var list = m[3].split('，').map(Number)
    var ok = { 不大于: function (x) { return x <= n }, 不小于: function (x) { return x >= n }, 大于: function (x) { return x > n }, 小于: function (x) { return x < n } }[m[1]]
    var hit = list.filter(ok)
    if (q.answer !== hit.join('、')) bad('01 挑一挑答案错：给的 ' + q.answer + ' 应为 ' + hit.join('、') + '：' + q.stem)
    if (hit.length < 2 || list.length - hit.length < 2) bad('01 挑一挑挑出的太多或太少：' + q.stem)
    if (/^不/.test(m[1]) && list.indexOf(n) < 0) bad('01 不大于 / 不小于题里没放 ' + n + ' 自己：' + q.stem)
    if (new Set(list).size !== list.length) bad('01 挑一挑有重复的数：' + q.stem)
  })
  /* 01 排一排：从题干读出那串数，独立排序；答题行括号数 = 数的个数；不能本来就排好 */
  each('daxiao', 'pai', function (q, d) {
    var list = q.stem.split('：')[1].split('，').map(Number), left = list.slice(), out = []
    while (left.length) { var m = Math.max.apply(null, left); out.push(m); left.splice(left.indexOf(m), 1) }
    if (q.answer !== out.join(' > ')) bad('01 排一排答案错：给的 ' + q.answer + ' 应为 ' + out.join(' > '))
    if (q.ansSlots !== list.length || list.length !== { L1: 4, L2: 5, L3: 6 }[d]) bad('01 排一排个数不对：' + d + ' ' + q.stem)
    if (new Set(list).size !== list.length) bad('01 排一排有重复的数：' + q.stem)
    if (list.join() === out.join() || list.join() === out.slice().reverse().join()) bad('01 排一排本来就排好了：' + q.stem)
    if (out[0] > { L1: 20, L2: 50, L3: 120 }[d]) bad('01 排一排超范围：' + d + ' ' + q.stem)
  })
  each('daxiao', 'expr', function (q, d) {
    /* 两边都是算式（挑战档）：两边各算一遍；没有相同的数（有相同的是巧比） */
    if (q.key.indexOf('expr2:') === 0) {
      var e = q.stem.split('：')[1].split(' ○ ').map(function (t) { var z = nums(t); return { z: z, v: /\+/.test(t) ? z[0] + z[1] : z[0] - z[1] } })
      if (d !== 'L3') bad('01 两边算式出在了 ' + d + '：' + q.stem)
      if (e.length !== 2 || q.answer !== sym(e[0].v, e[1].v)) bad('01 两边算式答案错：' + q.stem)
      if (Math.abs(e[0].v - e[1].v) > 2) bad('01 两边算式差得太远：' + q.stem)
      if (e[0].z.some(function (x) { return e[1].z.indexOf(x) >= 0 })) bad('01 两边算式有相同的数，该归巧比：' + q.stem)
      if (e.some(function (x) { return x.v < 1 || x.v > 100 || Math.max.apply(null, x.z) > 100 })) bad('01 两边算式超出 100：' + q.stem)
      return
    }
    var n = nums(q.stem)
    var left = /\+/.test(q.stem) ? n[0] + n[1] : n[0] - n[1]
    if (q.answer !== sym(left, n[2])) bad('01 算式比大小答案错：' + q.stem)
    if (Math.abs(left - n[2]) > 2) bad('01 算式和数差得太远：' + q.stem)
  })
  each('coushi', 'friend', function (q) {
    var a = nums(q.stem).filter(function (x) { return x !== 10 })[0]
    if ([1, 5, 9].indexOf(a) >= 0) bad('02 好朋友出了顺口的 ' + a + '：' + q.stem)
    if (a + q.answer !== 10) bad('02 好朋友答案错：' + q.stem)
  })
  /* 02 凑十 / 破十 / 平十：从题干独立重算；破十减大数（6～9），平十减数只比个位多 1～3（和讲解页「用哪一招」一致） */
  each('coushi', 'cou', function (q) {
    var n = nums(q.stem)
    if (q.answer !== n[0] + n[1]) bad('02 凑十答案错：' + q.stem)
    if ((n[0] % 10) + n[1] <= 10) bad('02 凑十没有进位：' + q.stem)
  })
  each('coushi', 'po', function (q) {
    var n = nums(q.stem)
    if (q.answer !== n[0] - n[1]) bad('02 破十答案错：' + q.stem)
    if (n[0] % 10 >= n[1]) bad('02 破十不用退位：' + q.stem)
    if (n[1] < 6) bad('02 破十减了小数：' + q.stem)
  })
  each('coushi', 'ping', function (q) {
    var n = nums(q.stem)
    if (q.answer !== n[0] - n[1]) bad('02 平十答案错：' + q.stem)
    var m = n[0] % 10
    if (m >= n[1] || n[1] - m > 3) bad('02 平十减数不是只比个位多一点：' + q.stem)
  })
  ;['move', 'origDiff'].forEach(function (vid) {
    each('yiduobushao', vid, function (q, d) {
      var n = nums(q.stem)
      var m = vid === 'move' ? (n[0] - n[1]) / 2 : n[0]
      if (m < 2) bad('03 移 1 个就一样多：' + q.stem)
      if (vid === 'move' && q.answer !== m) bad('03 移多补少答案错：' + q.stem)
      if (vid !== 'origDiff') return
      /* 两种问法：原来多几个；告诉少的那人原来几个，问多的那人 */
      if (n.length > 1) {
        if (q.answer - m !== n[1] + m || q.answer > { L1: 20, L2: 50, L3: 100 }[d]) bad('03 求原来几个答案错：' + q.stem)
      } else if (q.answer !== 2 * m) bad('03 求原差答案错：' + q.stem)
    })
  })
  each('yiduobushao', 'afterDiff', function (q) {
    var n = nums(q.stem)
    if (q.answer !== n[0] - n[1] - n[1] || q.answer < 1) bad('03 还多几个答案错：' + q.stem)
  })
  each('yiduobushao2', 'target', function (q) {
    var n = nums(q.stem)
    if (q.answer !== (n[0] - n[1]) / 2) bad('04 还多几个答案错：' + q.stem)
    if (q.answer < 2) bad('04 只移 1 个：' + q.stem)
  })
  each('tianfu', 'one', function (q) {
    var n = nums(q.stem)
    if (n[0] < 10) bad('05 一位数配一位数：' + q.stem)
    var ok = (q.answer === '+' && n[0] + n[1] === n[2]) || (q.answer === '−' && n[0] - n[1] === n[2])
    if (!ok) bad('05 填算符答案错：' + q.stem)
  })
  /* 填加减等号（2026-12-06）：独立枚举全部填法（恰好一个 =、其余 +−，每边从左往右算、中间不许负），只有一种成立、就是答案 */
  ;['eq', 'eq4'].forEach(function (vid) {
    each('tianfu', vid, function (q, d) {
      var n = nums(q.stem)
      var k = n.length - 1
      if (k !== (vid === 'eq' ? 2 : 3)) bad('填加减等号数字个数不对：' + q.stem)
      function side(xs, os) {
        var v = xs[0]
        for (var i = 0; i < os.length; i++) { v = os[i] === '+' ? v + xs[i + 1] : v - xs[i + 1]; if (v < 0) return null }
        return v
      }
      var ok = []
      for (var m = 0; m < Math.pow(3, k); m++) {
        var os = []
        for (var i = 0, x = m; i < k; i++, x = Math.floor(x / 3)) os.push(['+', '−', '='][x % 3])
        if (os.filter(function (o) { return o === '=' }).length !== 1) continue
        var e = os.indexOf('=')
        var l = side(n.slice(0, e + 1), os.slice(0, e))
        var r = side(n.slice(e + 1), os.slice(e + 1))
        if (l != null && r != null && l === r) ok.push(os.join('、'))
      }
      if (ok.length !== 1) bad('填加减等号不是唯一解（' + ok.join(' / ') + '）：' + q.stem)
      else if (ok[0] !== q.answer) bad('填加减等号答案错：' + q.stem + ' → ' + q.answer + '（应为 ' + ok[0] + '）')
      if (d === 'L1' && n.some(function (v) { return v > 20 })) bad('填加减等号 L1 出了 20 以上的数：' + q.stem)
    })
  })
  ;['dengcha', 'jiaoti'].forEach(function (vid) {
    each('xulie', vid, function (q, d) {
      var parts = q.stem.split('：')[1].split('、')
      var blank = parts.indexOf('（　）')
      var terms = parts.map(Number)
      terms[blank] = q.answer
      var gap = vid === 'dengcha' ? 1 : 2
      for (var i = 0; i < gap; i++) {
        var steps = new Set()
        for (var j = i + gap; j < terms.length; j += gap) steps.add(terms[j] - terms[j - gap])
        if (steps.size !== 1) bad('08 数列规律不一致：' + q.stem + ' → ' + q.answer)
      }
      if (vid === 'dengcha') {
        var step = Math.abs(terms[1] - terms[0])
        if (step < (d === 'L1' ? 2 : 3)) bad('08 每次只差 ' + step + '（等于数数）：' + q.stem)
      } else {
        var g = blank % 2
        if (terms[g + 2] === terms[g]) bad('08 挖空挖在一直不变的那组：' + q.stem)
      }
    })
  })
  each('xulie', 'dizeng', function (q) {
    var parts = q.stem.split('：')[1].split('、')
    var terms = parts.map(Number)
    terms[parts.indexOf('（　）')] = q.answer
    var gaps = terms.slice(1).map(function (v, i) { return v - terms[i] })
    if (!gaps.every(function (g, i) { return g > 0 && (i === 0 || g === gaps[i - 1] + 1) })) bad('数列找规律 加的数不是每次多 1：' + q.stem + ' → ' + q.answer)
  })
  each('tuxing', 'repeat', function (q) {
    var seq = Array.from(q.stem.split('：')[1].replace('（　）', ''))
    var p = 1
    while (p < seq.length && !seq.every(function (c, i) { return c === seq[i % p] })) p++
    if (p < 3) bad('09 两个一换：' + q.stem)
    if (seq[seq.length % p] !== q.answer) bad('09 接着画答案错：' + q.stem)
  })
  each('tuxing', 'grow', function (q) {
    var groups = q.stem.split('：')[1].split('、').slice(0, 3).map(function (g) { return Array.from(g).length })
    var d0 = groups[1] - groups[0]
    if (d0 < 2) bad('09 每组只多 1 个：' + q.stem)
    if (groups[2] - groups[1] !== d0 || q.answer !== groups[2] + d0) bad('09 递增答案错：' + q.stem)
  })
  each('meiju', 'digit', function (q) {
    var cards = q.stem.match(/卡片 ([\d、]+) 摆/)[1].split('、').map(Number)
    var reuse = /重复用/.test(q.stem)
    var set = new Set()
    cards.forEach(function (a, i) {
      cards.forEach(function (b, j) {
        if (a !== 0 && (reuse || i !== j)) set.add(a * 10 + b)
      })
    })
    if (set.size !== q.answer) bad('12 摆两位数答案错（应为 ' + set.size + '）：' + q.stem)
  })
  var digitAnswers = new Set()
  each('meiju', 'digit', function (q) { digitAnswers.add(q.answer) })
  if ((!ONLY || ONLY.meiju) && digitAnswers.size < 3) bad('12 摆两位数答案只有 ' + Array.from(digitAnswers).join('、') + '，背下来就会')
  each('meiju', 'pay', function (q) {
    var n = nums(q.stem), c = 0
    for (var x = 0; x * n[0] <= n[2]; x++) for (var y = 0; y <= n[2]; y++) if (x * n[0] + y * n[1] === n[2]) c++
    if (c !== q.answer) bad('枚举法 凑钱答案错（应为 ' + c + '）：' + q.stem)
    if (q.solution[1].text.split('；').length !== c) bad('枚举法 凑钱列出的行数不对：' + q.stem)
  })
  var shakeKinds = new Set()
  each('meiju', 'shake', function (q) {
    var kd = q.key.split(':')[1], n = nums(q.stem)[0]
    shakeKinds.add(kd)
    if (n < 4 || n !== Number(q.key.split(':')[2])) bad('枚举法 配对个数不对：' + q.stem)
    var pairs = new Set()
    for (var a = 0; a < n; a++) for (var b = 0; b < n; b++) if (a !== b) pairs.add([Math.min(a, b), Math.max(a, b)].join())
    if (q.answer !== pairs.size) bad('枚举法 配对答案错：' + q.stem)
    /* 列一列里写出来的每一对都要不一样，正好这么多对 */
    var listed = q.solution[1].text.match(/[①-⑦]{2}/g) || []
    var norm = new Set(listed.map(function (t) { return Array.from(t).sort().join('') }))
    if (listed.length !== q.answer || norm.size !== q.answer) bad('枚举法 列出的对数不对：' + q.stem)
    if (/水果|彩笔/.test(q.stem) && q.stem.split('这')[0].split('、').length !== n) bad('枚举法 选两样：列的东西和个数对不上 ' + q.stem)
  })
  if ((!ONLY || ONLY.meiju) && shakeKinds.size !== 5) bad('枚举法 配对的场景只有 ' + shakeKinds.size + ' 种')
  each('kongping', 'drink', function (q, d) {
    if (d === 'L1' && nums(q.stem)[2] < 5) bad('14 空瓶太少：' + q.stem)
  })
  each('jiange', 'saw', function (q) {
    /* 一次一次锯：每锯一次多一段 */
    var n = nums(q.stem), pieces = 1, cuts = 0
    if (/锯成 \d+ 段/.test(q.stem)) {
      while (pieces < n[0]) { pieces++; cuts++ }
      if (q.answer !== cuts) bad('间隔 锯木头次数错：' + q.stem)
    } else {
      while (cuts < n[0]) { pieces++; cuts++ }
      if (q.answer !== pieces) bad('间隔 锯木头段数错：' + q.stem)
    }
  })
  var rowForms = {}
  each('jiange', 'row', function (q, d) {
    /* 照题干把队伍一个一个摆出来再数：A = 排队的，b = 放在中间的 */
    var f = /一共(有几个小朋友|挂了几个灯笼|穿了几颗珠子)/.test(q.stem) ? 'all' : /正好用了/.test(q.stem) ? 'back' : /两头也各/.test(q.stem) ? 'ends' : 'mid'
    ;(rowForms[d] = rowForms[d] || new Set()).add(f)
    if (f !== q.key.split(':')[1]) bad('间隔 排一排形式对不上 ' + q.key)
    function line(n) { var t = f === 'ends' ? 'b' : ''; for (var i = 0; i < n; i++) t += (i ? 'b' : '') + 'A'; return f === 'ends' ? t + 'b' : t }
    function cnt(t, c) { return t.split(c).length - 1 }
    var v = nums(q.stem.replace(/[放挂插站穿] 1 /g, '')), want
    if (f === 'back') { want = 1; while (cnt(line(want), 'b') < v[0]) want++ }
    else { var t = line(v[0]); want = f === 'all' ? t.length : cnt(t, 'b') }
    if (q.answer !== want) bad('间隔 排一排答案错（应为 ' + want + '）：' + q.stem)
    var wh = (q.diagramHTML.match(/fill="#fff"/g) || []).length, bl = (q.diagramHTML.match(/fill="#000"/g) || []).length
    var len = f === 'back' ? want : v[0]
    if (!/…/.test(q.diagramHTML) && (wh !== len || bl !== cnt(line(len), 'b'))) bad('间隔 排一排图上个数不对：' + q.stem)
  })
  if ((!ONLY || ONLY.jiange) && (!rowForms.L1.has('back') || !rowForms.L2.has('ends') || !rowForms.L3.has('all'))) bad('间隔 排一排三档没拉开')
  each('jiange', 'stairs', function (q) {
    var n = nums(q.stem)
    if (q.answer !== n[1] - n[0]) bad('16 爬楼梯答案错：' + q.stem)
    if (q.answer < 3) bad('16 只走一两层：' + q.stem)
  })
  each('paidui', 'behind', function (q) {
    var n = nums(q.stem)
    if (q.answer !== n[0] - n[1] || q.answer < 2) bad('17 后面几人：' + q.stem)
  })
  each('paidui', 'both', function (q) {
    var n = nums(q.stem)
    if (n[0] < 2 || n[1] < 2) bad('17 前后只有 1 个人：' + q.stem)
  })
}

/*
 * B15 数独（四宫 / 六宫标准数独）：不用出题器和 shudu-core 的代码，从 key 读回题面和标记格，
 * 另写一个回溯数出满足行、列、宫的解【只有 1 个】、核对答案，再查「这一步只靠这一招」：
 *   缺几填几 ★ 真的只空一格（挑战档：先填一格再只空一格）；宫排除 别的字母格都被行或列里的这个数挡住，
 *   答案格自己不是只空一格、也不是只剩一个数；唯一余数 ★ 的行列宫都空两格以上、只剩一个数；先填哪一格 只有答案那格剩一个数。
 * 最后读题干 SVG 的数字、字母和 key 对上。
 */
function checkShudufa() {
  if (!A.topics.shudufa) return
  function geo(n) {
    var bw = n === 6 ? 3 : 2, bh = 2
    var units = []
    var r, c, k
    for (r = 0; r < n; r++) { var u = []; for (c = 0; c < n; c++) u.push(r * n + c); units.push(u) }
    for (c = 0; c < n; c++) { var u2 = []; for (r = 0; r < n; r++) u2.push(r * n + c); units.push(u2) }
    for (var br = 0; br < n; br += bh) for (var bc = 0; bc < n; bc += bw) {
      var u3 = []
      for (r = br; r < br + bh; r++) for (c = bc; c < bc + bw; c++) u3.push(r * n + c)
      units.push(u3)
    }
    var of = []
    for (k = 0; k < n * n; k++) of.push(units.filter(function (u) { return u.indexOf(k) >= 0 }))
    return { n: n, units: units, of: of }
  }
  var GEO = { s4: geo(4), s6: geo(6) }
  function cands(G, g, i) {
    var used = {}
    G.of[i].forEach(function (u) { u.forEach(function (x) { if (g[x]) used[g[x]] = 1 }) })
    var o = []
    for (var v = 1; v <= G.n; v++) if (!used[v]) o.push(v)
    return o
  }
  function solve(G, puz) {
    var g = puz.slice(), sols = []
    ;(function rec() {
      if (sols.length > 1) return
      var best = -1, bc = null
      for (var i = 0; i < g.length; i++) {
        if (g[i]) continue
        var cs = cands(G, g, i)
        if (!cs.length) return
        if (!bc || cs.length < bc.length) { best = i; bc = cs }
      }
      if (best < 0) { sols.push(g.slice()); return }
      bc.forEach(function (v) { g[best] = v; rec(); g[best] = 0 })
    })()
    return sols
  }
  function oneEmpty(G, puz, i) { return G.of[i].map(function (u) { return u.filter(function (x) { return !puz[x] }).length === 1 }) }
  function svgTexts(html, cls) {
    var o = {}
    html.replace(new RegExp('<text class="' + cls + '" data-i="(\\d+)"[^>]*>([^<]*)</text>', 'g'), function (m, i, v) { o[i] = v })
    return o
  }
  ;['queji', 'gongpai', 'yushu', 'xian'].forEach(function (vid) {
    DIFFS.forEach(function (d) {
      sample(A.topics.shudufa, vid, d, 30).forEach(function (q) {
        var k = q.key.split(':')
        var tag = 'B15 ' + vid + ' ' + d + ' ' + q.key
        if (k[1] !== d) bad(tag + '：key 的难度不对')
        var shape = k[2]
        var want = d === 'L1' ? ['s4'] : d === 'L3' ? ['s6'] : ['s4', 's6']
        if (want.indexOf(shape) < 0) bad(tag + '：盘型不对')
        var G = GEO[shape]
        var n = G.n
        var puz = k[3].split('').map(Number)
        if (puz.length !== n * n) { bad(tag + '：题面长度不对'); return }
        var gv = svgTexts(q.stemHTML, 'd')
        for (var i = 0; i < n * n; i++) if (String(puz[i] || '') !== (gv[i] || '')) bad(tag + '：题干图上第 ' + i + ' 格的数和 key 不一样')
        var sols = solve(G, puz)
        if (sols.length !== 1) { bad(tag + '：解有 ' + sols.length + ' 个'); return }
        var S = sols[0]
        var mk = svgTexts(q.stemHTML, 'mk')
        if (vid === 'queji' || vid === 'yushu') {
          var star = +k[4]
          if (mk[star] !== '★' || Object.keys(mk).length !== 1) bad(tag + '：★ 画的位置不对')
          if (q.answer !== S[star]) bad(tag + '：答案 ' + q.answer + '，应为 ' + S[star])
          var oe = oneEmpty(G, puz, star)
          if (vid === 'queji') {
            if (d === 'L1' && !oe[0]) bad(tag + '：入门档 ★ 的行不是只空一格')
            if (d === 'L2' && (oe[0] || !(oe[1] || oe[2]))) bad(tag + '：提高档应是列或宫只空一格、行空两格以上')
            if (d === 'L3') {
              if (oe.some(Boolean)) bad(tag + '：挑战档 ★ 一步就能缺几填几')
              var two = G.of[star].some(function (u) {
                var em = u.filter(function (x) { return !puz[x] })
                if (em.length !== 2) return false
                var j = em[0] === star ? em[1] : em[0]
                return oneEmpty(G, puz, j).some(Boolean)
              })
              if (!two) bad(tag + '：挑战档不是「先填一格再缺几填几」')
            }
          } else {
            if (oe.some(Boolean)) bad(tag + '：唯一余数题缺几填几就能做')
            var cs = cands(G, puz, star)
            if (cs.length !== 1 || cs[0] !== S[star]) bad(tag + '：★ 排除以后不是只剩答案一个数')
          }
          return
        }
        var cells = k[4].split(',').map(Number)
        cells.forEach(function (x, j) { if (mk[x] !== 'ABCDEF'[j]) bad(tag + '：字母格画错了'); if (puz[x]) bad(tag + '：字母格不是空格') })
        if (Object.keys(mk).length !== cells.length) bad(tag + '：图上字母多了')
        if (vid === 'gongpai') {
          var v = +k[5]
          var box = G.units.slice(2 * n).filter(function (u) { return u.indexOf(cells[0]) >= 0 })[0]
          if (!cells.every(function (x) { return box.indexOf(x) >= 0 })) bad(tag + '：字母格不在同一个宫')
          if (box.some(function (x) { return puz[x] === v })) bad(tag + '：宫里已经有 ' + v)
          if (box.filter(function (x) { return !puz[x] }).length !== cells.length) bad(tag + '：宫里的空格没全标上字母')
          var hit = cells.filter(function (x) { return S[x] === v })
          if (hit.length !== 1) { bad(tag + '：' + v + ' 不在字母格里'); return }
          var tgt = hit[0]
          if (q.answer !== 'ABCDEF'[cells.indexOf(tgt)]) bad(tag + '：答案「' + q.answer + '」不对')
          cells.forEach(function (x) {
            if (x === tgt) return
            var r = Math.floor(x / n), c = x % n
            var blocked = G.units[r].some(function (y) { return puz[y] === v }) || G.units[n + c].some(function (y) { return puz[y] === v })
            if (!blocked) bad(tag + '：' + x + ' 号格的行、列里都没有 ' + v + '，划不掉')
          })
          if (G.units[Math.floor(tgt / n)].some(function (y) { return puz[y] === v }) || G.units[n + tgt % n].some(function (y) { return puz[y] === v })) bad(tag + '：答案格的行或列里已经有 ' + v)
          if (oneEmpty(G, puz, tgt).some(Boolean)) bad(tag + '：答案格缺几填几就能填，不是宫排除')
          if (cands(G, puz, tgt).length === 1) bad(tag + '：答案格唯一余数就能填，不是宫排除')
          return
        }
        /* xian */
        var gi = +k[5]
        cells.forEach(function (x) {
          if (oneEmpty(G, puz, x).some(Boolean)) bad(tag + '：' + x + ' 号格缺几填几就能填')
          var cs2 = cands(G, puz, x)
          if (x === gi && (cs2.length !== 1 || cs2[0] !== S[x])) bad(tag + '：答案格排除以后不是只剩一个')
          if (x !== gi && cs2.length < 2) bad(tag + '：非答案格也只剩一个数')
        })
        var w2 = 'ABCDEF'[cells.indexOf(gi)] + ' 格，填 ' + S[gi]
        if (q.answer !== w2) bad(tag + '：答案「' + q.answer + '」应为「' + w2 + '」')
      })
    })
  })
}

/*
 * B16 切方块：不用出题器的代码，从 key 读回盘和标记格，另写一套「每个数列出所有长方形 → 回溯铺满」，
 * 数出切法只有 1 种；qie 核对 ★ 所在块的数；xian 只有答案那个数的放法是 1 种；zhongfa 圆圈里那个数的放法数 = 答案。
 * 再读题干 SVG 的数和 key 对上。
 */
function checkQiefang() {
  if (!A.topics.qiefang) return
  function opts(R, C, cells, p) {
    var k = cells[p], pr = Math.floor(p / C), pc = p % C, out = []
    for (var h = 1; h <= R; h++) for (var w = 1; w <= C; w++) {
      if (h * w !== k) continue
      for (var r0 = Math.max(0, pr - h + 1); r0 <= Math.min(pr, R - h); r0++) for (var c0 = Math.max(0, pc - w + 1); c0 <= Math.min(pc, C - w); c0++) {
        var set = [], bad2 = false
        for (var r = r0; r < r0 + h; r++) for (var c = c0; c < c0 + w; c++) { var q = r * C + c; if (q !== p && cells[q]) bad2 = true; set.push(q) }
        if (!bad2) out.push(set)
      }
    }
    return out
  }
  function solveAll(R, C, cells) {
    var nums = []
    cells.forEach(function (v, i) { if (v) nums.push(i) })
    var O = nums.map(function (p) { return opts(R, C, cells, p) })
    var owner = cells.map(function () { return -1 }), sols = []
    ;(function rec(k) {
      if (sols.length > 1) return
      if (k === nums.length) { if (owner.every(function (x) { return x >= 0 })) sols.push(owner.slice()); return }
      O[k].forEach(function (set) {
        if (set.some(function (q) { return owner[q] >= 0 })) return
        set.forEach(function (q) { owner[q] = nums[k] })
        rec(k + 1)
        set.forEach(function (q) { owner[q] = -1 })
      })
    })(0)
    return sols
  }
  ;['qie', 'xian', 'zhongfa'].forEach(function (vid) {
    DIFFS.forEach(function (d) {
      sample(A.topics.qiefang, vid, d, 30).forEach(function (q) {
        var k = q.key.split(':')
        var tag = 'B16 ' + vid + ' ' + d + ' ' + q.key
        var RC = k[2].split('x').map(Number), R = RC[0], C = RC[1]
        var cells = k[3].split(',').map(Number)
        var mark = +k[4]
        if (cells.length !== R * C) { bad(tag + '：盘的格数不对'); return }
        if (cells.reduce(function (a, b) { return a + b }, 0) !== R * C) bad(tag + '：数加起来不等于格数')
        var want = { L1: ['4x4'], L2: ['4x4', '4x5'], L3: ['5x5'] }[d]
        if (want.indexOf(k[2]) < 0) bad(tag + '：盘的大小不对')
        var seen = {}
        q.stemHTML.replace(/<text class="n" data-i="(\d+)"[^>]*>(\d+)<\/text>/g, function (m, i, v) { seen[i] = +v })
        cells.forEach(function (v, i) { if ((seen[i] || 0) !== v) bad(tag + '：题干图上第 ' + i + ' 格的数和 key 不一样') })
        var sols = solveAll(R, C, cells)
        if (sols.length !== 1) { bad(tag + '：切法有 ' + sols.length + ' 种'); return }
        var own = sols[0]
        if (vid === 'qie') {
          if (cells[mark]) bad(tag + '：★ 落在数上')
          if (!new RegExp('<text class="mk" data-i="' + mark + '"').test(q.stemHTML)) bad(tag + '：★ 画的位置不对')
          if (q.answer !== cells[own[mark]]) bad(tag + '：答案 ' + q.answer + '，应为 ' + cells[own[mark]])
        } else if (vid === 'xian') {
          var ones = []
          cells.forEach(function (v, i) { if (v && opts(R, C, cells, i).length === 1) ones.push(i) })
          if (ones.length !== 1 || ones[0] !== mark) bad(tag + '：只有一种切法的数不止一个或不是答案那个')
          if (q.answer !== cells[mark]) bad(tag + '：答案不对')
          if (cells.filter(function (v) { return v === cells[mark] }).length !== 1) bad(tag + '：答案的数在盘上不止一个')
        } else {
          if (!cells[mark]) bad(tag + '：圈的不是数')
          var n = opts(R, C, cells, mark).length
          if (q.answer !== n) bad(tag + '：答案 ' + q.answer + '，应为 ' + n)
          if (!/class="cc"/.test(q.stemHTML)) bad(tag + '：没画圆圈')
        }
      })
    })
  })
}

/* B17 立体图形：面数、类别、展开图的形状都用这里自己的表独立重算（不读出题器的 SOLIDS） */
function checkLiti() {
  if (!A.topics.liti) return
  var CLS = { cube: 'zhu', cuboid: 'zhu', triprism: 'zhu', pentprism: 'zhu', hexprism: 'zhu', cylinder: 'zhu', cone: 'zhui', tripyr: 'zhui', sqpyr: 'zhui', pentpyr: 'zhui', sphere: 'qiu' }
  var CN = { zhu: '柱体', zhui: '锥体', qiu: '球体' }
  /* 面数：柱体 = 底面边数 + 2，锥体 = 底面边数 + 1 */
  var SIDES = { cube: 4, cuboid: 4, triprism: 3, pentprism: 5, hexprism: 6, tripyr: 3, sqpyr: 4, pentpyr: 5 }
  function faces(id) {
    if (id === 'cylinder') return 3
    if (id === 'cone') return 2
    if (id === 'sphere') return 1
    return SIDES[id] + (CLS[id] === 'zhu' ? 2 : 1)
  }
  var NET = { cube: 'sq6', cuboid: 'rect4sq2', triprism: 'rect3tri2', tripyr: 'tri4', sqpyr: 'sq1tri4', cylinder: 'circle2rect1', cone: 'circle1sector1', hexprism: 'hex2rect6', pentprism: 'pent2rect5', pentpyr: 'pent1tri5' }
  function netCount(id, sh) {
    var m = (NET[id] || '').match(new RegExp(sh + '(\\d+)'))
    return m ? +m[1] : 0
  }
  var FACT_OK = [false, false, true, true, true, true, false, true, true, true]
  var CIRC = '①②③④⑤⑥⑦⑧'
  function dataS(html, cls) {
    var out = []
    html.replace(new RegExp('<g class="' + cls + '" data-s="([a-z]+)"', 'g'), function (m, x) { out.push(x) })
    return out
  }
  DIFFS.forEach(function (d) {
    sample(A.topics.liti, 'fenlei', d, 40).forEach(function (q) {
      var tag = 'B17 fenlei ' + d + ' ' + q.key
      var ids = q.key.split(':')[2].split(',').map(function (x) { return x.match(/^[a-z]+/)[0] })
      if (dataS(q.stemHTML, 'it').join(',') !== ids.join(',')) bad(tag + '：题干图和 key 对不上')
      var c = {}
      ids.forEach(function (id) { c[CLS[id]] = (c[CLS[id]] || 0) + 1 })
      var odd = ids.filter(function (id) { return c[CLS[id]] === 1 })
      if (Object.keys(c).length !== 2 || odd.length !== 1) { bad(tag + '：不是「只有一个不同类」'); return }
      var at = ids.indexOf(odd[0])
      if (q.answer !== CIRC[at] + '，' + CN[CLS[odd[0]]]) bad(tag + '：答案 ' + q.answer)
      if (ids.length !== (d === 'L1' ? 4 : 5)) bad(tag + '：个数不对')
    })
    sample(A.topics.liti, 'shumian', d, 40).forEach(function (q) {
      var tag = 'B17 shumian ' + d + ' ' + q.key
      var ids = q.key.split(':')[2].split(',')
      if (dataS(q.stemHTML, 'it').join(',') !== ids.join(',')) bad(tag + '：题干图和 key 对不上')
      var want = ids.map(function (id, i) { return CIRC[i] + ' ' + faces(id) + ' 个' }).join('；')
      if (q.answer !== want) bad(tag + '：答案 ' + q.answer + '，应为 ' + want)
      var f = ids.map(faces)
      if (f[0] === f[1] && f[1] === f[2]) bad(tag + '：三个面数一样')
    })
    sample(A.topics.liti, 'zhankai', d, 40).forEach(function (q) {
      var tag = 'B17 zhankai ' + d + ' ' + q.key
      var k = q.key.split(':')
      var right = k[3], opts = k[4].split(',')
      var hit = opts.filter(function (o) { return NET[o] === NET[right] })
      if (hit.length !== 1) bad(tag + '：和展开图对得上的选项有 ' + hit.length + ' 个')
      if (q.answer !== 'ABCD'[opts.indexOf(right)]) bad(tag + '：答案 ' + q.answer)
      if (dataS(q.stemHTML, 'it').join(',') !== opts.join(',')) bad(tag + '：选项图和 key 对不上')
      var lead = dataS(q.stemHTML, k[2] === 'n' ? 'net' : 'net-solid')
      if (lead.join() !== right) bad(tag + '：左边的图不是 ' + right)
      if (k[2] === 'r' && d !== 'L3') bad(tag + '：反着问只在挑战档')
    })
    sample(A.topics.liti, 'panduan', d, 40).forEach(function (q) {
      var tag = 'B17 panduan ' + d + ' ' + q.key
      var L = q.key.split(':').slice(2).join(':').split('|')
      var marks = L.map(function (id) {
        var a = id.split(':')
        if (a[0] === 'f') return FACT_OK[+a[1]]
        if (a[0] === 'n') return faces(a[1]) === +a[2]
        if (a[0] === 'c') return CLS[a[1]] === a[2]
        if (a[0] === 'k') return netCount(a[1], a[2]) === +a[3]
        bad(tag + '：不认识的句子 ' + id)
        return null
      })
      var want = marks.map(function (m, i) { return '(' + (i + 1) + ') ' + (m ? '√' : '×') }).join('　')
      if (q.answer !== want) bad(tag + '：答案 ' + q.answer + '，应为 ' + want)
      var nOk = marks.filter(Boolean).length
      if (nOk === 0 || nOk === 3) bad(tag + '：三句全对或全错')
    })
  })
}

/* B18 正方体展开图：用三维法向量「真的折一折」独立重算对面（不用出题器的滚动表） */
function checkZhengfang() {
  if (!A.topics.zhengfang) return
  function cellsOf(k) { return k.split('_').map(function (p) { return p.split('.').map(Number) }) }
  function at(S, x, y) { for (var i = 0; i < S.length; i++) if (S[i][0] === x && S[i][1] === y) return i; return -1 }
  function neg(v) { return [-v[0], -v[1], -v[2]] }
  function eq(a, b) { return a[0] === b[0] && a[1] === b[1] && a[2] === b[2] }
  /* 每格贴着纸那面朝哪：n 法向，e 纸上往右，s 纸上往下 */
  function normals(S) {
    var fr = S.map(function () { return null })
    fr[0] = { n: [0, 0, -1], e: [1, 0, 0], s: [0, 1, 0] }
    var Q = [0]
    while (Q.length) {
      var i = Q.shift(), f = fr[i]
      ;[[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (dd) {
        var j = at(S, S[i][0] + dd[0], S[i][1] + dd[1])
        if (j < 0 || fr[j]) return
        var g
        if (dd[0] === 1) g = { n: f.e, e: neg(f.n), s: f.s }
        else if (dd[0] === -1) g = { n: neg(f.e), e: f.n, s: f.s }
        else if (dd[1] === 1) g = { n: f.s, e: f.e, s: neg(f.n) }
        else g = { n: neg(f.s), e: f.e, s: f.n }
        fr[j] = g
        Q.push(j)
      })
    }
    var N = fr.map(function (f) { return f.n })
    for (var a = 0; a < 6; a++) for (var b = a + 1; b < 6; b++) if (eq(N[a], N[b])) return null
    return N
  }
  function opp(S) {
    var N = normals(S)
    if (!N) return null
    var o = []
    for (var a = 0; a < 6; a++) for (var b = 0; b < 6; b++) if (a !== b && eq(N[a], neg(N[b]))) o[a] = b
    return o
  }
  function line3(S) {
    var out = []
    S.forEach(function (p, i) {
      ;[[1, 0], [0, 1]].forEach(function (dd) {
        var m = at(S, p[0] + dd[0], p[1] + dd[1]), j = at(S, p[0] + 2 * dd[0], p[1] + 2 * dd[1])
        if (m >= 0 && j >= 0) out.push([i, j])
      })
    })
    return out
  }
  function svgLabels(html) {
    var o = {}
    html.replace(/<text class="lb" data-i="(\d)"[^>]*>(\d)<\/text>/g, function (m, i, v) { o[i] = v })
    return o
  }
  DIFFS.forEach(function (d) {
    ;['ge', 'sheng', 'sanzu'].forEach(function (vid) {
      sample(A.topics.zhengfang, vid, d, 40).forEach(function (q) {
        var tag = 'B18 ' + vid + ' ' + d + ' ' + q.key
        var k = q.key.split(':')
        var S = cellsOf(k[2]), lab = k[3].split(''), t = +k[4]
        var o = opp(S)
        if (!o) { bad(tag + '：这个图折不成正方体'); return }
        var sl = svgLabels(q.stemHTML)
        lab.forEach(function (l, i) { if (sl[i] !== l) bad(tag + '：图上第 ' + i + ' 格写的不是 ' + l) })
        var L = line3(S)
        L.forEach(function (pr) { if (o[pr[0]] !== pr[1]) bad(tag + '：隔一个的两格不是对面（招教错了）') })
        if (L.length < 2) bad(tag + '：隔一个找不到两对，孩子用课上的招做不出来')
        if (d === 'L1' && !(Math.max.apply(null, S.map(function (p) { return p[0] })) === 3 && Math.max.apply(null, S.map(function (p) { return p[1] })) === 2)) bad(tag + '：入门不是 1-4-1 横放')
        if (vid === 'sanzu') {
          var ws = []
          for (var a = 0; a < 6; a++) if (o[a] > a) ws.push(lab[a] < lab[o[a]] ? lab[a] + ' 和 ' + lab[o[a]] : lab[o[a]] + ' 和 ' + lab[a])
          if (q.answer !== ws.sort().join('；')) bad(tag + '：答案 ' + q.answer)
          return
        }
        if (q.answer !== +lab[o[t]]) bad(tag + '：答案 ' + q.answer + '，应为 ' + lab[o[t]])
        var inLine = L.some(function (pr) { return pr[0] === t || pr[1] === t })
        if (vid === 'ge' && !inLine) bad(tag + '：问的格不在「隔一个」的两头')
        if (vid === 'sheng' && (inLine || L.length !== 2)) bad(tag + '：问的格不是剩下的那两个')
      })
    })
    sample(A.topics.zhengfang, 'panduan', d, 40).forEach(function (q) {
      var tag = 'B18 panduan ' + d + ' ' + q.key
      var shapes = q.key.split(':')[2].split(',').map(cellsOf)
      var got = []
      q.stemHTML.replace(/<g class="it" data-k="([0-9._]+)"/g, function (m, x) { got.push(x) })
      if (got.join(',') !== q.key.split(':')[2]) bad(tag + '：题干图和 key 对不上')
      var marks = shapes.map(function (S) {
        var ok = !!opp(S)
        var L = line3(S), cnt = {}
        L.forEach(function (pr) { cnt[pr[0]] = (cnt[pr[0]] || 0) + 1; cnt[pr[1]] = (cnt[pr[1]] || 0) + 1 })
        var two = Object.keys(cnt).some(function (x) { return cnt[x] > 1 })
        var tian = S.some(function (p) { return at(S, p[0] + 1, p[1]) >= 0 && at(S, p[0], p[1] + 1) >= 0 && at(S, p[0] + 1, p[1] + 1) >= 0 })
        if (ok && (two || tian || L.length < 2)) bad(tag + '：能折的图孩子用课上的招判断不出来')
        if (!ok && !two && !tian) bad(tag + '：折不成的图孩子用课上的招看不出来')
        return ok
      })
      var want = marks.map(function (m, i) { return '(' + (i + 1) + ') ' + (m ? '√' : '×') }).join('　')
      if (q.answer !== want) bad(tag + '：答案 ' + q.answer + '，应为 ' + want)
      if (marks.every(Boolean) || !marks.some(Boolean)) bad(tag + '：三个全能折或全不能折')
    })
  })
}

/* B19 图形计数：拼图数 SVG 里的图形、线段 / 三角形 / 长方形按端点、块枚举，独立于出题器重算 */
function checkShutu() {
  if (!A.topics.shutu) return
  var KN = { sq: '正方形', rect: '长方形', tri: '三角形', circ: '圆', para: '平行四边形' }
  function tri(n) { return n * (n + 1) / 2 }
  DIFFS.forEach(function (d) {
    sample(A.topics.shutu, 'pin', d, 40).forEach(function (q) {
      var tag = 'B19 pin ' + d + ' ' + q.key
      var c = {}
      q.stemHTML.replace(/class="s-(\w+)"/g, function (m, k) { c[k] = (c[k] || 0) + 1 })
      var want = ['sq', 'rect', 'tri', 'circ', 'para'].filter(function (k) { return c[k] }).map(function (k) { return KN[k] + ' ' + c[k] + ' 个' }).join('；')
      if (q.answer !== want) bad(tag + '：答案 ' + q.answer + '，图上数出来是 ' + want)
    })
    sample(A.topics.shutu, 'xianduan', d, 40).forEach(function (q) {
      var tag = 'B19 xianduan ' + d + ' ' + q.key
      var k = q.key.split(':'), gaps = k[2].split('.'), bend = k[3] === '1'
      var n = gaps.length + 1, cnt = 0
      for (var a = 0; a < n; a++) for (var b = a + 1; b < n; b++) cnt++
      if (bend) cnt++
      if (q.answer !== cnt) bad(tag + '：答案 ' + q.answer + '，应为 ' + cnt)
      var pts = (q.stemHTML.match(/class="pt"/g) || []).length
      if (pts !== n + (bend ? 1 : 0)) bad(tag + '：图上点数不对')
      if (cnt < 6) bad(tag + '：线段太少，送分')
      if (bend && d !== 'L3') bad(tag + '：拐弯只在挑战档')
    })
    sample(A.topics.shutu, 'sanjiao', d, 40).forEach(function (q) {
      var tag = 'B19 sanjiao ' + d + ' ' + q.key
      var m = q.key.split(':')[2].split('.').length + 1
      var cnt = 0
      for (var a = 0; a < m; a++) for (var b = a + 1; b < m; b++) cnt++
      if (q.answer !== cnt) bad(tag + '：答案 ' + q.answer + '，应为 ' + cnt)
      var lines = (q.stemHTML.match(/<line /g) || []).length
      if (lines !== m + 1) bad(tag + '：图上线数 ' + lines + '，应为 ' + (m + 1))
      if (cnt < 6) bad(tag + '：三角形太少，送分')
    })
    sample(A.topics.shutu, 'changfang', d, 40).forEach(function (q) {
      var tag = 'B19 changfang ' + d + ' ' + q.key
      var k = q.key.split(':'), b = k[2].split('.').length, L = k[3] === '1'
      var C = {}
      for (var i = 0; i < b; i++) C[i + '.1'] = 1
      if (L) C[(b - 1) + '.0'] = 1
      var cnt = 0
      for (var x1 = 0; x1 < b; x1++) for (var x2 = x1; x2 < b; x2++) for (var y1 = 0; y1 < 2; y1++) for (var y2 = y1; y2 < 2; y2++) {
        var ok = true
        for (var x = x1; x <= x2; x++) for (var y = y1; y <= y2; y++) if (!C[x + '.' + y]) ok = false
        if (ok) cnt++
      }
      if (q.answer !== cnt) bad(tag + '：答案 ' + q.answer + '，应为 ' + cnt)
      if (cnt < 6) bad(tag + '：长方形太少，送分')
    })
  })
}

/* B20 按大小分类：正方形、田字按格子枚举；三角形用坐标「重心在不在里面」另算一遍 */
function checkShutu2() {
  if (!A.topics.shutu2) return
  function cellsOf(key) { var o = {}; key.split('_').forEach(function (c) { o[c] = 1 }); return o }
  function squares(C, only) {
    var L = Object.keys(C).map(function (k) { return k.split('.').map(Number) }), n = 0
    for (var s = 1; s <= 6; s++) {
      if (only && s !== only) continue
      L.forEach(function (p) {
        for (var dx = 0; dx < s; dx++) for (var dy = 0; dy < s; dy++) if (!C[(p[0] + dx) + '.' + (p[1] + dy)]) return
        n++
      })
    }
    return n
  }
  DIFFS.forEach(function (d) {
    ;['zheng', 'tian'].forEach(function (vid) {
      sample(A.topics.shutu2, vid, d, 40).forEach(function (q) {
        var tag = 'B20 ' + vid + ' ' + d + ' ' + q.key
        var C = cellsOf(q.key.split(':')[2])
        var want = squares(C, vid === 'tian' ? 2 : 0)
        if (q.answer !== want) bad(tag + '：答案 ' + q.answer + '，应为 ' + want)
        var cells = (q.stemHTML.match(/class="cell"/g) || []).length
        if (cells !== Object.keys(C).length) bad(tag + '：图上格数和 key 对不上')
        if (vid === 'zheng' && squares(C, 2) < 1) bad(tag + '：没有大一号的正方形，送分')
        if (vid === 'tian' && want < 2) bad(tag + '：田字太少')
      })
    })
    sample(A.topics.shutu2, 'sanjiao', d, 40).forEach(function (q) {
      var tag = 'B20 sanjiao ' + d + ' ' + q.key
      var T = q.key.split(':')[2].split('_')
      var R3 = Math.sqrt(3) / 2
      function P(x, y) { return [x + y / 2, y * R3] }
      var cents = T.map(function (k) {
        var ab = k.slice(1).split('.').map(Number), a = ab[0], b = ab[1]
        var V = k[0] === 'U' ? [P(a, b), P(a + 1, b), P(a, b + 1)] : [P(a + 1, b), P(a, b + 1), P(a + 1, b + 1)]
        return [(V[0][0] + V[1][0] + V[2][0]) / 3, (V[0][1] + V[1][1] + V[2][1]) / 3]
      })
      function inside(p, A2, B2, C2) {
        function sg(p1, p2, p3) { return (p1[0] - p3[0]) * (p2[1] - p3[1]) - (p2[0] - p3[0]) * (p1[1] - p3[1]) }
        var d1 = sg(p, A2, B2), d2 = sg(p, B2, C2), d3 = sg(p, C2, A2)
        return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))
      }
      var cnt = 0
      for (var s = 1; s <= 5; s++) for (var i = -6; i <= 6; i++) for (var j = -6; j <= 6; j++) {
        ;[[P(i, j), P(i + s, j), P(i, j + s)], [P(i + s, j), P(i, j + s), P(i + s, j + s)]].forEach(function (V) {
          var inn = cents.filter(function (c) { return inside(c, V[0], V[1], V[2]) }).length
          if (inn === s * s) cnt++
        })
      }
      if (q.answer !== cnt) bad(tag + '：答案 ' + q.answer + '，应为 ' + cnt)
      var pieces = (q.stemHTML.match(/class="tc"/g) || []).length
      if (pieces !== T.length) bad(tag + '：图上小三角形数和 key 对不上')
      if (cnt <= T.length) bad(tag + '：没有大一号的三角形，送分')
    })
  })
}

/* ---------- 3. 题库够不够：默认勾选至少出满一组 5 道 ---------- */

/*
 * 个别知识点的题本来就只有几种（数线段只看点数、火柴棒只看个数），凑不满 10 道是题目本身的限制，
 * 不算错，列出来心里有数；但连一组 5 道都出不满就不行了。
 */
var thinTopics = []

/* 分堆与枚举：从题干读数和条件，把每颗东西放进哪一堆全试一遍（不按顺序列），排好序去重，再数；不调出题器的函数 */
function checkFendui() {
  function norm(p) { return p.slice().sort(function (a, b) { return a - b }) }
  function split(n, k) {
    var set = {}
    ;(function rec(left, cur) {
      if (cur.length === k - 1) { if (left > 0) set[norm(cur.concat(left)).join('-')] = 1; return }
      for (var x = left; x >= 1; x--) rec(left - x, cur.concat(x))
    })(n, [])
    return Object.keys(set).map(function (t) { return t.split('-').map(Number) })
  }
  function rowsIn(t) { return (t.match(/\d+ 和 \d+/g) || t.match(/\d+、\d+、\d+/g) || []).map(function (x) { return x.match(/\d+/g).map(Number) }) }
  function uniq(list) { return new Set(list.map(function (p) { return norm(p).join('-') })).size }
  var forms = {}
  ;['two', 'differ', 'three'].forEach(function (vid) {
    each('fendui', vid, function (q, d) {
      var s = q.stem, k = vid === 'three' ? 3 : 2, m, want, ok = null
      ;(forms[vid + d] = forms[vid + d] || new Set()).add(q.theme)
      if (/undefined|NaN|[×÷]/.test(s + JSON.stringify(q.solution))) bad('分堆 文字有错或写了乘除号：' + q.key)
      if (q.solution[q.solution.length - 1].tag !== '答' || q.solution[q.solution.length - 1].text.indexOf(String(q.answer)) < 0) bad('分堆 答句和答案不一样：' + q.key)
      if ((m = /正好有 (\d+) 种分法。这些.+最(多|少)有几/.exec(s))) {
        var hit = []
        for (var t = 2; t < 40; t++) if (split(t, 2).length === +m[1]) hit.push(t)
        want = m[2] === '多' ? Math.max.apply(null, hit) : Math.min.apply(null, hit)
        if (q.answer !== want) bad('分堆 倒推答案错（应为 ' + want + '）：' + s)
        return
      }
      m = /把 (\d+) /.exec(s)
      if (!m) return bad('分堆 题干读不出：' + s)
      var n = +m[1], all = split(n, k)
      if (n < 6 || n > 20) bad('分堆 总数超范围：' + s)
      if ((m = /写了 \d+ 种：(.+)。还漏了哪一种？$/.exec(s))) {
        var got = rowsIn(m[1])
        if (+/写了 (\d+) 种/.exec(s)[1] !== got.length || uniq(got) !== got.length || got.length !== all.length - 1) return bad('分堆 漏一种：写的行数不对 ' + s)
        var have = got.map(function (p) { return norm(p).join('-') })
        want = all.filter(function (p) { return have.indexOf(norm(p).join('-')) < 0 })
        if (want.length !== 1 || norm(q.answer.match(/\d+/g).map(Number)).join('-') !== want[0].join('-')) bad('分堆 漏的不是这一种：' + s + ' 给的 ' + q.answer)
        return
      }
      if ((m = /按顺序写：(.+?)。(.*)$/.exec(s))) {
        var rows = rowsIn(m[1]), seen = {}, drop = 0, noEq = /不能一样多/.test(m[2])
        rows.forEach(function (p) {
          var key = norm(p).join('-')
          if (p[0] + p[1] !== n) bad('分堆 写的行合起来不对：' + s)
          if (seen[key] || (noEq && p[0] === p[1])) drop++
          seen[key] = 1
        })
        if (q.answer !== drop || drop < 1) bad('分堆 多写几行答案错（应为 ' + drop + '）：' + s)
        return
      }
      if ((m = /随手写了 (\d+) 行：(.+?)。/.exec(s))) {
        var r = rowsIn(m[2])
        if (r.length !== +m[1] || r.some(function (p) { return p.length !== 3 || p[0] + p[1] + p[2] !== n }) || new Set(r.map(String)).size !== r.length) bad('分堆 随手写的行不对：' + s)
        if (q.answer !== uniq(r) || q.answer === r.length) bad('分堆 其实几种答案错（应为 ' + uniq(r) + '）：' + s)
        return
      }
      ok = all
      if (/不能一样多|都不一样多/.test(s)) ok = ok.filter(function (p) { return new Set(p).size === k })
      if ((m = /每堆至少 (\d+) /.exec(s))) { var lo = +m[1]; ok = ok.filter(function (p) { return p[0] >= lo }) }
      if ((m = /至少要比少的那堆多 (\d+) /.exec(s))) { var g = +m[1]; ok = ok.filter(function (p) { return p[1] - p[0] >= g }) }
      if ((m = /第一堆是 (\d+) /.exec(s))) { var a = +m[1]; ok = ok.filter(function (p) { return p[0] === a }) }
      if (/多的那堆最少有几/.test(s)) want = Math.min.apply(null, ok.map(function (p) { return p[1] }))
      else if (/少的那堆最多有几/.test(s)) want = Math.max.apply(null, ok.map(function (p) { return p[0] }))
      else if (/有几种分法？$/.test(s)) {
        want = ok.length
        if (want < 2 || want > 8) bad('分堆 种数太少或太多：' + s)
        /* 列一列写全：「。」以前正好这么多行，行行都合条件 */
        var li = rowsIn(q.solution.filter(function (x) { return x.tag === '列一列' })[0].text.split('。')[0]).map(function (p) { return norm(p).join('-') }).sort().join()
        if (li !== ok.map(function (p) { return p.join('-') }).sort().join()) bad('分堆 列一列和答案对不上：' + q.key)
      } else return bad('分堆 问句读不出：' + s)
      if (q.answer !== want) bad('分堆 答案错（应为 ' + want + '）：' + s + ' 给的 ' + q.answer)
    })
  })
  var need = { twoL1: 3, twoL2: 4, twoL3: 4, differL1: 4, differL2: 6, differL3: 6, threeL1: 4, threeL2: 6, threeL3: 6 }
  Object.keys(need).forEach(function (x) { if (forms[x] && forms[x].size !== need[x]) bad('分堆 ' + x + ' 只出了 ' + Array.from(forms[x]).join('、')) })
}

/* 火柴棒游戏：一个图形一个图形往上摆，两个图形共用的那根只记一次；再数卷子图上的火柴 */
function checkHuochai() {
  function need(sides, n) {
    /* 第 i 个图形的边：和前一个共用的那条记同一个名字 */
    var set = {}
    for (var i = 0; i < n; i++) { set['share' + i] = 1; set['share' + (i + 1)] = 1; for (var j = 0; j < sides - 2; j++) set['own' + i + '-' + j] = 1 }
    return Object.keys(set).length
  }
  var forms = {}
  ;['tri', 'squ', 'compare'].forEach(function (vid) {
    each('huochai', vid, function (q, d) {
      var s = q.stem, sd = /三角形/.test(s) ? 3 : 4, m, want, fig, i
      ;(forms[vid + d] = forms[vid + d] || new Set()).add(q.key.split(':').length > (vid === 'compare' ? 3 : 2) ? q.key.split(':')[1] : 'all')
      if ((vid === 'tri' && sd !== 3) || (vid === 'squ' && sd !== 4)) bad('火柴 图形和题型对不上：' + s)
      if (/undefined|NaN|[×÷]/.test(s + JSON.stringify(q.solution))) bad('火柴 文字有错或写了乘除号：' + q.key)
      if (q.solution[q.solution.length - 1].text.indexOf(' ' + q.answer + ' ') < 0) bad('火柴 答句和答案不一样：' + q.key)
      var v = nums(s)
      if (/^用火柴棒摆 \d+ 个连在一起/.test(s)) { want = need(sd, v[0]); fig = Math.min(v[0], 4) }
      else if (/一个一个分开摆，比连排着摆/.test(s)) { want = sd * v[0] - need(sd, v[0]); fig = Math.min(v[0], 4) }
      else if (/已经连着摆好了/.test(s)) { want = need(sd, v[0] + v[1]) - need(sd, v[0]); fig = v[0]; if (v[0] > 4) bad('火柴 如图画不全：' + s) }
      else if (/正好用完，能摆几个/.test(s)) { for (i = 1; need(sd, i) < v[0]; i++); if (need(sd, i) !== v[0]) bad('火柴 用不完：' + s); want = i; fig = 2 }
      else if (/最多能摆几个/.test(s)) { for (i = 1; need(sd, i + 1) <= v[0]; i++); if (need(sd, i) === v[0]) bad('火柴 正好用完了：' + s); want = i; fig = 2 }
      else if (/还差几根/.test(s)) { want = need(sd, v[1]) - v[0]; fig = 2; if (want < 1) bad('火柴 不差：' + s) }
      else if (/省了 \d+ 根火柴/.test(s)) { for (i = 1; sd * i - need(sd, i) < v[0]; i++); want = i; fig = 2 }
      else return bad('火柴 题干读不出：' + s)
      if (q.answer !== want) bad('火柴 答案错（应为 ' + want + '）：' + s + ' 给的 ' + q.answer)
      var ls = (q.stemHTML.match(/<line [^>]+>/g) || []).map(function (t) { return t.match(/[xy][12]="[-\d.]+"/g).join(' ') })
      if (ls.length !== need(sd, fig) || new Set(ls).size !== ls.length) bad('火柴 图上 ' + ls.length + ' 根，应画 ' + need(sd, fig) + ' 根：' + s)
    })
  })
  var cnt = { triL1: 4, triL2: 5, triL3: 5, squL1: 4, squL2: 5, squL3: 5, compareL1: 2, compareL2: 2, compareL3: 2 }
  Object.keys(cnt).forEach(function (x) { if (forms[x] && forms[x].size !== cnt[x]) bad('火柴 ' + x + ' 只出了 ' + Array.from(forms[x]).join('、')) })
}

/* 题干里的算式求值（× ÷ − 换成程序认的） */
function evalStem(x) { return Function('return ' + x.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-'))() }

/* 二上 01 乘法的意义：从题干读算式直接算；填几、几种填法用 0～99 逐个试 */
function checkChengfa() {
  each('chengfa', 'mean', function (q, d) {
    var m, want
    if (q.theme === 'pic') { want = (q.stemHTML.match(/<circle/g) || []).length; m = (q.stemHTML.match(/<rect/g) || []).length; if (m < 3) bad('乘法 图太少 ' + q.key) }
    else if (q.theme === 'he') { m = nums(q.stem); want = m[0] * m[1] + m[2] * m[3]; if (m[1] !== m[3]) bad('乘法 he ' + q.stem) }
    else want = evalStem(q.stem.match(/把 (.*) 写成/)[1])
    if (want !== q.answer) bad('乘法 mean 答案 ' + q.answer + ' 应 ' + want + '：' + q.stem)
    if (d === 'L1' && want > 25) bad('乘法 mean 入门数太大 ' + q.stem)
  })
  each('chengfa', 'kou', function (q) {
    var eq = q.stem.split('？　')[1], ok = []
    for (var x = 0; x <= 99; x++) if (evalStem(eq.replace('（　）', x).replace(' = ', ' == '))) ok.push(x)
    var want = /最大/.test(q.stem) ? ok[ok.length - 1] : ok[0]
    if (q.answer !== want || want < 2 || want > 9 || (!/最/.test(q.stem) && ok.length !== 1)) bad('乘法 kou ' + q.stem + ' 答案 ' + q.answer)
  })
  each('chengfa', 'ji', function (q) {
    var n = nums(q.stem), a, b, hit = []
    if (q.theme === 'all') { for (a = 1; a <= 9; a++) for (b = 1; b <= 9; b++) if (a * b === n[0]) hit.push(1); if (hit.length !== q.answer || hit.length < 2) bad('乘法 ji ' + q.stem) }
    else { for (a = 0; a <= 9; a++) for (b = a + 1; b <= 9; b++) if (a * b === n[1] && a + b === n[2]) hit.push(b); if (hit.length !== 1 || hit[0] !== q.answer) bad('乘法 sp ' + q.stem) }
  })
  each('chengfa', 'bu', function (q) {
    if (evalStem(q.stem.match(/：(.*) = /)[1]) !== q.answer) bad('乘法 bu ' + q.stem + ' 答案 ' + q.answer)
  })
}

/* 二上 02 除法的意义：从题干的数一个一个地分（减），不用除法 */
function checkChufa() {
  function cnt(t, x) { var n = 0; while (t >= x) { t -= x; n++ } return t === 0 ? n : -1 }
  ;['share', 'group'].forEach(function (v) {
    each('chufa', v, function (q) {
      var n = nums(q.stem), T = q.theme === 'one' ? n[0] : q.theme === 'left' ? n[0] - n[1] : n[0] * n[1]
      if (cnt(T, n[n.length - 1]) !== q.answer || q.answer < 2) bad('除法 ' + v + ' 答案 ' + q.answer + '：' + q.stem)
      if ((v === 'share') !== /平均/.test(q.stem)) bad('除法 ' + v + ' 问法不对：' + q.stem)
    })
  })
  each('chufa', 'qing', function (q) {
    if (q.theme === 'yi') {
      var n = nums(q.stem), eq = evalStem(q.stem.match(/算式 (.*) 求的/)[1]), want = eq === n[0] ? /每.几/ : eq === n[1] ? /[了给]几/ : /一共几/
      var o = q.stem.split('？')[1].split('　')['①②③'.indexOf(q.answer)]
      if (!want.test(o)) bad('除法 yi ' + q.stem + ' ' + q.answer)
      return
    }
    var e = q.answer.split('；')
    if (e.length !== 2 || e[0] === e[1] || !e.every(function (x) { var y = x.split(' = '); return evalStem(y[0]) === Number(y[1]) })) bad('除法 qing ' + q.answer)
    if (q.theme === 'tu' && (q.stemHTML.match(/<circle/g) || []).length !== nums(q.answer)[0]) bad('除法 点子图个数 ' + q.key)
  })
  each('chufa', 'qiu', function (q) {
    var n = nums(q.stem), hit = [], x
    if (q.theme === 'ji') { for (x = 1; x <= 9; x++) for (var y = 1; y <= 9; y++) if (x * y === n[0]) hit.push(x); if (hit.length !== q.answer) bad('除法 ji ' + q.stem); return }
    var eq = q.stem.split('？　')[1].replace(' = ', ' == ')
    for (x = 1; x <= 99; x++) if (evalStem(eq.replace('（　）', x))) hit.push(x)
    if (hit.length !== 1 || hit[0] !== q.answer) bad('除法 qiu ' + q.stem + ' 答案 ' + q.answer)
  })
}

/* 二上 03 四则混合运算：算式直接求值；抵消题从左往右每一步都得是整数 */
function checkSize() {
  ;['order', 'paren', 'di'].forEach(function (v) {
    each('size', v, function (q, d) {
      var e = q.stem.split(/：|？　/)[1], w = evalStem(e)
      if (w !== q.answer || w < 2 || w % 1) bad('混合 ' + v + ' ' + q.stem + ' 答案 ' + q.answer + ' 应 ' + w)
      if ((v === 'paren') !== /\(/.test(e)) bad('混合 ' + v + ' 括号不对 ' + q.stem)
      if (v === 'di') {
        if (/[×÷]/.test(e) && /[+−]/.test(e)) bad('混合 抵消混了乘除和加减 ' + e)
        var t = e.split(' ')
        for (var i = 3; i <= t.length; i += 2) { var p = evalStem(t.slice(0, i).join(' ')); if (p < 0 || p % 1) bad('混合 抵消中间不是整数 ' + e) }
      }
      if (v === 'order' && d !== 'L1' && nums(e).length < 3) bad('混合 太短 ' + e)
    })
  })
  each('size', 'compare', function (q) {
    var e = q.stem.split('：　')[1].split(' ○ '), a = evalStem(e[0]), b = evalStem(e[1])
    if (q.answer !== (a > b ? '>' : a < b ? '<' : '=')) bad('混合 比大小 ' + q.stem + ' ' + q.answer)
    if (e[0].replace(/[()]/g, '') !== e[1].replace(/[()]/g, '')) bad('混合 比大小 两边数不一样 ' + q.stem)
  })
}

/* 二上 04 乘法计数：照图一个一个数（点子数圆、小棒数边、一条和 L 逐个位置试） */
function checkChengfajs() {
  function circles(h) { return (h.match(/<circle/g) || []).length }
  function gridOf(h) { var p = h.match(/<path d="M2 \d+h(\d+)"/g); var c = +/h(\d+)/.exec(p[0])[1] / 18; return [p.length - 1, c] }
  each('chengfajs', 'bu', function (q) {
    if (circles(q.stemHTML) !== q.answer) bad('乘法计数 bu ' + q.key + ' 图上 ' + circles(q.stemHTML) + ' 答案 ' + q.answer)
    if (circles(q.diagramHTML) !== evalStem(q.key.split(':')[1].replace(',', '*'))) bad('乘法计数 bu 补满图不对 ' + q.key)
  })
  each('chengfajs', 'bang', function (q, d) {
    var g = d === 'L3' ? nums(q.stem).slice(0, 2).reverse() : gridOf(q.stemHTML), n = 0, i, j
    for (i = 0; i <= g[0]; i++) for (j = 0; j <= g[1]; j++) { if (j < g[1]) n++; if (i < g[0]) n++ }
    if (n !== q.answer) bad('乘法计数 bang ' + q.key + ' 应 ' + n + ' 答案 ' + q.answer)
  })
  each('chengfajs', 'tiao', function (q) {
    var g = gridOf(q.stemHTML), n = 0, i, j
    for (i = 0; i < g[0]; i++) for (j = 0; j < g[1]; j++) {
      if (q.theme === 'L') { [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (v) { if (i + v[0] >= 0 && i + v[0] < g[0] && j + v[1] >= 0 && j + v[1] < g[1]) n++ }) }
      else { var k = +q.theme; if (j + k <= g[1]) n++; if (i + k <= g[0]) n++ }
    }
    if (n !== q.answer) bad('乘法计数 tiao ' + q.key + ' 应 ' + n + ' 答案 ' + q.answer)
    if ((q.stemHTML.match(/<rect/g) || []).length !== (q.theme === 'L' ? 3 : +q.theme)) bad('乘法计数 小样子不对 ' + q.key)
  })
  each('chengfajs', 'kuai', function (q) {
    var n, i, t = 0
    if (q.theme === 'feng') { if (circles(q.stemHTML) !== q.answer || new Set(q.stemHTML.match(/<circle cx="[^"]+" cy="[^"]+"/g)).size !== q.answer) bad('乘法计数 feng ' + q.key) }
    else if (q.theme === 'fang') { n = nums(q.stem)[0]; for (i = 1; i <= n; i++) t = /比/.test(q.stem) ? 2 * i - 1 : t + 2 * i - 1; if (t !== q.answer) bad('乘法计数 fang ' + q.stem) }
    else { n = q.theme === 'san' ? nums(q.stem)[0] : q.answer; for (i = 1; i <= n; i++) t += i; if (t !== (q.theme === 'san' ? q.answer : nums(q.stem)[0])) bad('乘法计数 三角 ' + q.stem) }
  })
}

/* 二上 05 化加为乘：直接连加 */
function checkHuajia() {
  ;['jizhun', 'even', 'lian'].forEach(function (v) {
    each('huajia', v, function (q) {
      if (q.theme === 'dao') {
        var n = nums(q.stem), k = n[0], step = n[1], T = n[2], hit = [], a, i
        for (a = 1; a <= T; a++) { var t = 0; for (i = 0; i < k; i++) t += a + i * step; if (t === T) hit.push(/最大/.test(q.stem) ? a + (k - 1) * step : a) }
        if (hit.length !== 1 || hit[0] !== q.answer) bad('化加为乘 dao ' + q.stem + ' ' + q.answer)
        return
      }
      var e = q.stem.match(/：(.*) = /)[1]
      if (evalStem(e) !== q.answer || nums(e).some(function (x) { return x < 1 })) bad('化加为乘 ' + v + ' ' + q.stem + ' 答案 ' + q.answer)
      if (v === 'even') { var u = nums(e), m = q.answer / u.length; if (m % 1 || m > 9) bad('化加为乘 匀不平 ' + q.stem) }
    })
  })
}

/* 二上 06 添括号和去括号：直接求值；填符号两种都试，只能一种对；小马虎把两个 □ 都试一遍 */
function checkKuohao() {
  ;['chai', 'bao', 'cha'].forEach(function (v) {
    each('kuohao', v, function (q, d) {
      var e = q.stem.match(/：(.*) = /)[1], x = evalStem(e), top = d === 'L1' ? 100 : d === 'L2' ? 230 : 1100
      if (x !== q.answer || x < 2 || nums(e)[0] > top) bad('括号 ' + v + ' ' + q.stem + ' 答案 ' + q.answer)
      var t = e.replace(/[()]/g, '')
      if (evalStem(t.split(' ').slice(0, 3).join(' ')) < 0) bad('括号 中间不够减 ' + e)
    })
  })
  each('kuohao', 'fill', function (q) {
    var e = q.stem.split('？　')[1].split(' = '), ok = ['+', '−'].filter(function (c) { return evalStem(e[0].replace('○', c)) === evalStem(e[1].replace('○', c)) })
    if (ok.length !== 1 || ok[0] !== q.answer || evalStem(e[0]) < 0) bad('括号 fill ' + q.stem + ' ' + q.answer)
  })
  each('kuohao', 'mist', function (q) {
    var m = q.stem.match(/把 (.*) 算成了 (.*)，得 (\d+)。/), got = {}
    if (!/□/.test(m[1])) { if (evalStem(m[2]) !== +m[3] || evalStem(m[1]) !== q.answer) bad('括号 mist ' + q.stem); return }
    for (var b = 50; b < 60; b++) for (var a = 50; a < 700; a++) if (evalFast(m[2], a, b) === +m[3]) got[evalFast(m[1], a, b)] = 1
    if (Object.keys(got).join() !== String(q.answer)) bad('括号 mist ' + q.stem + ' 答案 ' + q.answer + ' 试出 ' + Object.keys(got))
  })
  function evalFast(e, a, b) { var c = +/(\d+)\)?$/.exec(e)[1], p = /\(/.test(e), mi = /− \d+\)?$/.test(e); return p ? a - (mi ? b - c : b + c) : a - b + (mi ? -c : c) }
}

/* 二上 07 巧填算符：所有填法、所有加括号的办法都试一遍，只能有一种对 */
function fillAll(tpl, ops) {
  var out = [tpl]
  while (/○/.test(out[0])) { var nx = []; out.forEach(function (t) { ops.forEach(function (o) { nx.push(t.replace('○', o)) }) }); out = nx }
  return out
}
function checkTianfucc() {
  var OP = ['+', '−', '×', '÷'], near = function (a, b) { return Math.abs(a - b) < 1e-9 }
  ;['tian', 'liang'].forEach(function (v) {
    each('tianfucc', v, function (q) {
      var e = q.stem.split('：　')[1], hit = fillAll(e, OP).filter(function (x) { var y = x.split(' = '); return near(evalStem(y[0]), evalStem(y[1])) })
      if (hit.length !== 1 || hit[0] !== q.answer) bad('填算符 ' + v + ' ' + q.stem + ' 答案 ' + q.answer + ' 有 ' + hit.length + ' 种')
    })
  })
  each('tianfucc', 'da', function (q) {
    var use = q.stem.match(/填上 (.*?)，/)[1].split('、').sort().join(), best = -1
    fillAll(q.stem.split('？　')[1], OP).forEach(function (x) {
      if (x.match(/[+−×÷]/g).sort().join() !== use) return
      var w = evalStem(x); if (w % 1 === 0 && w > best && (x.match(/\d+( [×÷] \d+)+/g) || []).every(function (m) { var t = m.split(' '), c = +t[0]; for (var i = 1; i < t.length; i += 2) { c = t[i] === '×' ? c * t[i + 1] : c / t[i + 1]; if (c % 1) return false } return true })) best = w
    })
    if (best !== q.answer) bad('填算符 da ' + q.stem + ' 答案 ' + q.answer + ' 应 ' + best)
  })
  each('tianfucc', 'kuo', function (q) {
    var y = q.stem.split('：　')[1].split(' = '), t = y[0].split(' '), hit = []
    for (var i = 0; i < t.length; i += 2) for (var j = i + 2; j < t.length; j += 2) {
      if (i === 0 && j === t.length - 1) continue
      var e = t.map(function (x, k) { return (k === i ? '(' : '') + x + (k === j ? ')' : '') }).join(' ')
      if (near(evalStem(e), +y[1])) hit.push(e + ' = ' + y[1])
    }
    if (hit.length !== 1 || hit[0] !== q.answer) bad('填算符 kuo ' + q.stem + ' 答案 ' + q.answer + ' 有 ' + hit.length + ' 种')
    if (near(evalStem(y[0]), +y[1])) bad('填算符 kuo 不添也对 ' + q.stem)
  })
}

/* 二上 08 巧填算符（进阶） */
function checkTianfujj() {
  function permute(a) { if (a.length < 2) return [a]; var o = []; a.forEach(function (x, i) { permute(a.slice(0, i).concat(a.slice(i + 1))).forEach(function (p) { o.push([x].concat(p)) }) }); return o }
  each('tianfujj', 'dian', function (q) {
    var e = q.answer.split(' = ')[0], have = q.stem.match(/用 (.*?) 这/)[1].split('、').sort().join()
    if (evalStem(e) !== 24 || nums(e).map(String).sort().join() !== have) bad('24 点 ' + q.stem + ' ' + q.answer)
  })
  each('tianfujj', 'tong', function (q) {
    var y = q.stem.split('：　')[1].split(' = '), e = q.answer.split(' = ')
    if (evalStem(e[0]) !== +y[1] || e[0].replace(/[+−×÷]/g, '○') !== y[0]) bad('一样的数 ' + q.stem + ' ' + q.answer)
  })
  each('tianfujj', 'pin', function (q) {
    var y = q.stem.split('）：　')[1].split(' = '), ds = y[0].split('　'), hit = []
    ;(function go(i, cur, sum, parts) {
      if (i === ds.length) { if (sum + +cur === +y[1]) hit.push(parts.concat(cur).join(' + ')); return }
      go(i + 1, cur + ds[i], sum, parts); go(i + 1, ds[i], sum + +cur, parts.concat(cur))
    })(1, ds[0], 0, [])
    if (hit.length !== 1 || hit[0] + ' = ' + y[1] !== q.answer) bad('拼两位数 ' + q.stem + ' ' + q.answer + ' ' + hit.length)
  })
  each('tianfujj', 'zui', function (q) {
    var ds = q.stem.match(/把 (.*?) 填/)[1].split('、'), tpl = q.stem.split('　')[1], max = /最大/.test(q.stem)
    /* 每一步都要够减：括号里、加最后一个数之前，都不许是负的（2026-12-26：2 × 3 − 7 + 5 = 4） */
    var vs = permute(ds).map(function (p) { var i = 0; return tpl.replace(/□/g, function () { return p[i++] }) }).filter(function (e) {
      var kh = /\((.*?)\)/.exec(e), qian = / \+ \d+$/.test(e) ? e.slice(0, e.lastIndexOf(' + ')) : e
      return (!kh || evalStem(kh[1]) >= 0) && evalStem(qian) >= 0
    }).map(evalStem)
    if (Math[max ? 'max' : 'min'].apply(null, vs) !== q.answer) bad('最大最小 ' + q.stem + ' ' + q.answer)
  })
}

/* 二上 09 乘除应用题：按题干里的数和问法重算 */
function checkChengchuyy() {
  each('chengchuyy', 'tiao', function (q) {
    var k = q.key.split(':'), n = nums(q.stem), w
    if (k[1] === 'duo') {
      w = eval(k[3])
      if (!k[3].split(/[*/]/).every(function (x) { return n.indexOf(+x) >= 0 }) || n.indexOf(+k[4]) < 0) bad('应用题 duo 数对不上 ' + q.stem)
    } else {
      var t = q.stem
      w = /大字/.test(t) ? n[0] * 7 : /青蛙/.test(t) ? n[0] * 4 : /三轮车/.test(t) ? n[0] * 3 : /袜子/.test(t) ? n[0] * 2 : /饺子/.test(t) ? n[0] * 5 : /跳绳/.test(t) ? n[0] / 7
        : /蜘蛛/.test(t) ? n[1] * 8 - n[2] * 6 : /口算/.test(t) ? n[0] * 7 + n[1] * 7 : /周末/.test(t) ? n[0] * 5 + n[1] * 2 : n[0] * 4 + n[1] * 2
    }
    if (w !== q.answer) bad('应用题 tiao ' + q.stem + ' 答案 ' + q.answer + ' 应 ' + w)
  })
  each('chengchuyy', 'yi', function (q) {
    var n = nums(q.stem).filter(function (x, i, a) { return true }), w
    n = nums(q.stem.replace(/每辆车运得一样多/, ''))
    w = q.theme === 'fan' ? n[2] * n[0] / n[1] : n[1] * n[2] / n[0]
    if (/辆车一次运/.test(q.stem) && n[1] % n[0]) bad('应用题 yi 每辆车运得一样多却分不匀 ' + q.stem)
    if (w !== q.answer) bad('应用题 yi ' + q.stem + ' 答案 ' + q.answer + ' 应 ' + w)
  })
  each('chengchuyy', 'zhong', function (q) {
    var i = +q.key.split(':')[1], n = nums(q.stem.replace(/二（\d）/g, '')), w = [
      function () { return n[0] * n[1] - n[2] }, function () { return n[0] * n[1] + n[2] }, function () { return n[0] - n[1] * n[2] }, function () { return (n[0] + n[1]) / n[2] },
      function () { return (n[0] - n[1]) / n[2] }, function () { return n[0] * n[1] / n[2] }, function () { return n[4] - n[0] * n[2] - n[1] * n[3] }, function () { return (n[0] * n[1] - n[2]) / n[3] },
      function () { return n[0] * n[1] - n[2] * n[3] }, function () { return n[2] / (n[0] + n[1]) }][i]()
    if (w !== q.answer) bad('应用题 zhong ' + q.stem + ' 答案 ' + q.answer + ' 应 ' + w)
  })
  each('chengchuyy', 'ban', function (q) {
    var n = nums(q.stem), a = n[0], b = n[1], t = 0
    while (a > b) { a -= n[2]; b += n[2]; t++ }
    if (a !== b || t !== q.answer) bad('应用题 ban ' + q.stem + ' ' + q.answer)
  })
}

/* 二上 10 倒推法：从题面读出每一步，把 1～100 都当开头试一遍，只能有一个对 */
function checkHuanyuan() {
  function go(x, ops) { for (var i = 0; i < ops.length; i++) { x = evalStem(x + ' ' + ops[i]); if (x < 0 || x % 1) return -1 } return x }
  function only(f, q) { var hit = []; for (var x = 1; x <= 100; x++) if (f(x)) hit.push(x); if (hit.length !== 1 || hit[0] !== q.answer) bad('倒推 ' + q.key + ' 答案 ' + q.answer + ' 试出 ' + hit) }
  each('huanyuan', 'chuan', function (q) {
    var t = (q.stemHTML.match(/<text[^>]*>([^<]*)</g) || []).map(function (x) { return x.replace(/.*>([^<]*)</, '$1') }), ops = t.filter(function (x) { return /^[+−×÷]/.test(x) }), end = +t.filter(function (x) { return /^\d+$/.test(x) })[0]
    if (!/[×÷]/.test(ops.join())) bad('倒推 没有乘除 ' + q.key)
    only(function (x) { return go(x, ops) === end }, q)
  })
  each('huanyuan', 'story', function (q) {
    var m = { '加上': '+', '减去': '−', '乘': '×', '除以': '÷' }, ops = (q.stem.match(/(加上|减去|乘|除以) \d+/g) || []).map(function (x) { var y = x.split(' '); return m[y[0]] + ' ' + y[1] }), end = +/正好是 (\d+)/.exec(q.stem)[1]
    only(function (x) { return go(x, ops) === end }, q)
  })
  each('huanyuan', 'ban', function (q) {
    var ps = (q.stem.match(/一半(少 \d+|多 \d+)?/g) || []).map(function (x) { var n = nums(x)[0] || 0; return /多/.test(x) ? -n : n }), end = +/还剩 (\d+)/.exec(q.stem)[1]
    only(function (x) { for (var i = 0; i < ps.length; i++) { if (x % 2) return false; x -= x / 2 - ps[i] } return x === end }, q)
  })
  each('huanyuan', 'fang', function (q) {
    var n = nums(q.stem), k = { 两: 2, 三: 3, 四: 4 }[(/拿了(.)次/.exec(q.stem) || [])[1]] || 1
    only(function (x) { for (var i = 0; i < k; i++) { if (x % 2) return false; x = x / 2 + n[0] } return x === n[1] }, q)
  })
}

/* 二上 11 倒推法（进阶）：从题面读谁给谁，用答案和总数正着重走 */
function checkHuanyuanjj() {
  each('huanyuanjj', 'bei', function (q) {
    var n = nums(q.stem.replace(/每过 1 .*?变成 2 .。/, '')), w
    if (q.theme === 'half') w = n[1] - 1; else if (q.theme === 'quar') w = n[1] - 2
    else if (q.theme === 'two') { var a = 1, t = 0; while (a < n[2]) { a *= 2; t++ } w = n[1] - t }
    else if (q.theme === 'cnt') { w = n[1]; for (var i = 0; i < n[0]; i++) w /= 2 } else { w = 0; for (var y = n[0]; y > n[1]; y /= 2) w++ }
    if (w !== q.answer) bad('倒推进阶 bei ' + q.stem + ' 答案 ' + q.answer + ' 应 ' + w)
  })
  ;['yi', 'liang', 'san'].forEach(function (v) {
    each('huanyuanjj', v, function (q) {
      var P = q.stem.split('都有一些')[0].split(/、|和/), k = P.length, body = q.stem.split('。')[1].split('；'), same = /每人都有 (\d+)/.exec(q.stem)
      var end = P.map(function (p) { return same ? +same[1] : +new RegExp('这时.*?' + p + '有 (\\d+)').exec(q.stem)[1] })
      var mv = body.map(function (b) { var m = /^(?:先是|然后|最后)?(..)给(.*?)(一些|，每人)/.exec(b); return [P.indexOf(m[1]), m[2].split('、').map(function (z) { return P.indexOf(z) })] })
      var tot = end.reduce(function (a, b) { return a + b }, 0), ask = P.indexOf(/原来(..)有几/.exec(q.stem)[1]), hit = []
      function tryIt(c) {
        var s0 = c[ask]; c = c.slice()
        for (var i = 0; i < mv.length; i++) { var g = mv[i][1].reduce(function (z, t) { return z + c[t] }, 0); if (c[mv[i][0]] <= g) return; c[mv[i][0]] -= g; mv[i][1].forEach(function (t) { c[t] *= 2 }) }
        if (c.join() === end.join()) hit.push(s0)
      }
      for (var a = 1; a < tot; a++) { if (k === 2) tryIt([a, tot - a]); else for (var b = 1; a + b < tot; b++) tryIt([a, b, tot - a - b]) }
      if (hit.length !== 1 || hit[0] !== q.answer) bad('倒推进阶 ' + v + ' ' + q.stem + ' 答案 ' + q.answer + ' 试出 ' + hit)
    })
  })
}

/* 二上 12 错中求解：没看错的数从 0 逐个试 */
function checkCuozhong() {
  var OP = { 加: '+', 减: '−', 乘: '×', 除以: '÷' }
  function uniq(f, q) { var hit = new Set(); for (var x = 0; x <= 300; x++) { var r = f(x); if (r != null) hit.add(r) } if (hit.size !== 1 || !hit.has(q.answer)) bad('错中求解 ' + q.stem + ' 答案 ' + q.answer + ' 试出 ' + Array.from(hit)) }
  each('cuozhong', 'wrongnum', function (q) {
    if (q.theme === 'lian') {
      var z = nums(q.stem), o = OP[/先(乘|除以)/.exec(q.stem)[1]], p = /再加/.test(q.stem) ? '+' : '−'
      return uniq(function (x) { return evalStem(x + o + z[3] + p + z[1]) === z[4] ? evalStem(x + o + z[2] + p + z[1]) : null }, q)
    }
    var m = /算「(.*?)」，把 (\d+) 看成了 (\d+)，得 (\d+)/.exec(q.stem), rev = /^\d/.test(m[1]), op = OP[/(加|减|乘|除以)/.exec(m[1])[1]]
    function f(x, b) { return rev ? b - x : evalStem(x + op + b) }
    uniq(function (x) { return f(x, +m[3]) === +m[4] ? f(x, +m[2]) : null }, q)
  })
  each('cuozhong', 'wrongop', function (q) {
    var n = nums(q.stem), g = q.stem.match(/(加|减|乘|除以)了? \d+/g).map(function (x) { return OP[/(加|减|乘|除以)/.exec(x)[1]] + ' ' + nums(x)[0] })
    var good = q.theme === 'two' ? g.slice(0, 2) : g, wrong = q.theme === 'two' ? g.slice(2) : [/看成了「(.)」/.exec(q.stem)[1] + ' ' + n[0]], y = n[n.length - 1]
    function f(x, o) { return o.reduce(function (c, p) { return evalStem(c + ' ' + p) }, x) }
    uniq(function (x) { return f(x, wrong) === y ? f(x, good) : null }, q)
  })
  each('cuozhong', 'swap', function (q) {
    var n = nums(q.stem), t = q.stem, a, b, w = n[n.length - 1]
    if (/抄反/.test(t)) { a = n[0]; b = n[1] } else if (/十位.*个位/.test(t)) { a = n[0] * 10 + n[2]; b = n[1] * 10 + n[3] } else { a = n[0]; b = n[1]; if (/十位/.test(t)) { a *= 10; b *= 10 } }
    var min = /被减数/.test(t), sub = !min && /减数/.test(t), want = sub ? w + b - a : w - (b - a)
    if (want !== q.answer || want < 1) bad('错中求解 swap ' + t + ' 答案 ' + q.answer + ' 应 ' + want)
    if (!min && !sub && w <= b) bad('错中求解 swap 和比加数还小 ' + t)
    if (/抄反|十位.*个位/.test(t)) { var x = sub ? w + b : min ? b - w : w - b; if (x < 1 || (sub ? x < a : min && x > a)) bad('错中求解 swap 另一个数不存在 ' + t) }
  })
  each('cuozhong', 'gai', function (q) {
    var n = nums(q.stem), dA = (/(加数|被减数)增加了/.test(q.stem) ? 1 : -1) * n[0], dT = /不变/.test(q.stem) ? 0 : (/要让[和差]增加/.test(q.stem) ? 1 : -1) * n[1], hit = []
    for (var z = -60; z <= 60; z++) if (/相加/.test(q.stem) ? 500 + dA + 300 + z === 800 + dT : 500 + dA - (300 + z) === 200 + dT) hit.push((z > 0 ? '增加 ' : '减少 ') + Math.abs(z))
    if (hit.length !== 1 || hit[0] !== q.answer) bad('错中求解 gai ' + q.stem + ' ' + q.answer)
  })
}

/* 二上 13 几样一起变：从 key 读出每个图的各样，另推下一个；选项只能有一个对；再数图上的点 */
function checkJiyang() {
  function parse(q) { var k = q.key.split(':')[1].split('/'), p = k[k.length - 2].split('.'), o = k[k.length - 1].split('.'); return { at: k.length > 2 ? +k[0] : -1, fs: p, os: o, pick: o['①②③④'.indexOf(q.answer)] } }
  function same(z, tag) { if (new Set(z.os).size !== 4) bad('几样一起变 ' + tag + ' 选项重复') }
  each('jiyang', 'bian', function (q) {
    var z = parse(q), M = [8, 0, 3, 2], want = [0, 1, 2, 3].map(function (i) {
      var v = z.fs.map(function (f) { return +f[i] }), st = v.slice(1).map(function (x, j) { return M[i] ? (x - v[j] + M[i]) % M[i] : x - v[j] })
      if (new Set(st).size !== 1) bad('几样一起变 bian 规律不匀 ' + q.key)
      return M[i] ? (v[v.length - 1] + st[0]) % M[i] : v[v.length - 1] + st[0]
    }).join('')
    same(z, q.key); if (z.pick !== want) bad('几样一起变 bian ' + q.key + ' 答案 ' + q.answer + ' 应 ' + want)
    var dots = (q.stemHTML.match(/class="d"/g) || []).length, exp = z.fs.concat(z.os).reduce(function (a, f) { return a + +f[1] }, 0)
    if (dots !== exp) bad('几样一起变 bian 图上点数不对 ' + q.key)
  })
  each('jiyang', 'sige', function (q) {
    var z = parse(q), rot = function (f, cw) { return cw ? f[3] + f[0] + f[1] + f[2] : f[1] + f[2] + f[3] + f[0] }, hit = [true, false].filter(function (cw) { return z.fs.slice(1).every(function (f, i) { return rot(z.fs[i], cw) === f.slice(0, 4) }) })
    if (!hit.length) return bad('几样一起变 sige 不是整体转 ' + q.key)
    var a = z.fs.map(function (f) { return +f[4] }), ad = (a[1] - a[0] + 4) % 4, L = z.fs[z.fs.length - 1], w = hit.map(function (cw) { return rot(L, cw) + (a[a.length - 1] + ad) % 4 })
    if ((a[2] - a[1] + 4) % 4 !== ad || new Set(w).size !== 1 || w[0] !== z.pick) bad('几样一起变 sige ' + q.key + ' ' + q.answer)
    same(z, q.key)
  })
  each('jiyang', 'jiu', function (q) {
    var z = parse(q), r = Math.floor(z.at / 3), c = z.at % 3, want = ''
    for (var k = 0; k < 4; k++) {
      var g = z.fs.map(function (f) { return +f[k] })
      if (new Set(g).size === 1) { want += g[0]; continue }
      for (var i = 0; i < 3; i++) if (new Set([g[i * 3], g[i * 3 + 1], g[i * 3 + 2]]).size !== 3 || new Set([g[i], g[i + 3], g[i + 6]]).size !== 3) bad('几样一起变 jiu 行列不全 ' + q.key)
      want += 3 - [0, 1, 2].filter(function (x) { return x !== c }).reduce(function (a, x) { return a + g[r * 3 + x] }, 0)
    }
    if (z.fs[z.at] !== want || z.pick !== want) bad('几样一起变 jiu ' + q.key + ' ' + q.answer)
    same(z, q.key)
  })
  each('jiyang', 'nuo', function (q) {
    var t = (q.stemHTML.match(/text-anchor="middle">(.)</g) || []).map(function (x) { return x.slice(-2, -1) }), n = t.length / 3, R1 = t.slice(0, n), R2 = t.slice(n, 2 * n), R3 = t.slice(2 * n), P = R2.map(function (x) { return R1.indexOf(x) })
    var go = function (r) { return P.map(function (i) { return r[i] }) }, cur = R1
    if (go(R2).join() !== R3.join() || new Set(R1).size !== n) bad('几样一起变 nuo 第 3 行不对 ' + q.key)
    for (var i = 1; i < +q.key.split(':')[3]; i++) cur = go(cur)
    if (cur.join(' ') !== q.answer) bad('几样一起变 nuo ' + q.key + ' ' + q.answer)
  })
}

/* 二上 14 翻倍和兔子数列：把答案填回去，用另一套规律判断 */
function checkFanbei() {
  function full(q) { return q.stem.split('？　')[1].replace('（　）', q.answer).split('、').map(Number) }
  each('fanbei', 'bei', function (q) {
    var t = full(q), ok = false
    for (var k = 2; k <= 4; k++) for (var c = -3; c <= 3; c++) if (t.slice(1).every(function (x, i) { return x === t[i] * k + c })) ok = c || 'x'
    if (!ok) { var r = t.slice().reverse(); for (k = 2; k <= 4; k++) if (r.slice(1).every(function (x, i) { return x === r[i] * k })) ok = 'c' }
    if (!ok) bad('翻倍 bei ' + q.stem + ' ' + q.answer)
  })
  each('fanbei', 'tu', function (q) {
    if (q.theme === 'gu') { var a = 1, b = 1; for (var i = 3; i <= nums(q.stem.split('……')[1])[0]; i++) { var z = a + b; a = b; b = z } if (b !== q.answer) bad('兔子 ' + q.stem); return }
    var t = full(q), m = q.theme === 'san' ? 3 : 2
    for (i = m; i < t.length; i++) { var s = 0; for (var j = 1; j <= m; j++) s += t[i - j]; if ((q.theme === 'ge' ? s % 10 : s) !== t[i]) return bad('兔子 ' + q.stem + ' ' + q.answer) }
  })
  each('fanbei', 'fang', function (q) {
    if (q.theme === 'biao') { var n = nums(q.stem.split('……')[1]), v = 0; for (var r = 1; r <= n[0]; r++) for (var c = 1; c <= r; c++) { v++; if (r === n[0] && c === n[1] && v !== q.answer) bad('三角形数表 ' + q.stem + ' ' + q.answer) } return }
    var t = full(q), ok = [-1, 0, 1, 2].some(function (p) { var s = t.map(function (x) { return Math.sqrt(x - p) }); return s.every(function (x) { return x % 1 === 0 }) && s.slice(1).every(function (x, i) { return x - s[i] === s[1] - s[0] }) })
    if (!ok) bad('平方数 ' + q.stem + ' ' + q.answer)
  })
}

/* 二上 15 等式加减：每样值几逐个试 */
function checkDengshi() {
  ;['bi', 'hu'].forEach(function (v) {
    each('dengshi', v, function (q) {
      var n = nums(q.stem), hit = new Set(), tail = q.stem.split('。')[1], w = q.stem.match(/^(?:买 )?\d+ .([^和]+)和 \d+ .([^，]+)，/)
      for (var a = 1; a < 100; a++) for (var b = 1; b < 100; b++) if (n[0] * a + n[1] * b === n[2] && n[3] * a + n[4] * b === n[5]) hit.add(/和/.test(tail) ? a + b : tail.indexOf(w[1]) >= 0 ? a : b)
      if (hit.size !== 1 || !hit.has(q.answer)) bad('等式 ' + v + ' ' + q.stem + ' 答案 ' + q.answer + ' 试出 ' + Array.from(hit))
    })
  })
  each('dengshi', 'liang', function (q) {
    var k = q.key.replace('liang:', ''), e = k.match(/\d\d=\d+/g).map(function (x) { return [+x[0], +x[1], +x.slice(3)] }), hit = new Set(), n = nums(q.stem)
    if (e.map(function (x) { return x[2] }).join() !== n.slice(0, 3).join()) bad('等式 liang 数不对 ' + q.stem)
    for (var a = 1; a < 80; a++) for (var b = 1; b < 80; b++) { var f = e.filter(function (x) { return x[0] === 0 && x[1] === 1 })[0]; if (a + b !== f[2]) continue; for (var c = 1; c < 80; c++) { var x = [a, b, c]; if (e.every(function (z) { return x[z[0]] + x[z[1]] === z[2] })) hit.add(/S$/.test(k) ? a + b + c : x[+k.slice(-1)]) } }
    if (hit.size !== 1 || !hit.has(q.answer)) bad('等式 liang ' + q.stem + ' 答案 ' + q.answer)
  })
}

/* 二上 16 图形计数：用乘法数。三角形数「挑两条射线、一条横线」，长方形挑两竖两横，方格逐个大小逐个位置试 */
function checkShutucf() {
  function n(q, re) { return (q.stemHTML.match(re) || []).length }
  each('shutucf', 'san', function (q) {
    var r = n(q, /class="ray"/g), m = n(q, /class="lay"/g), t = 0
    for (var a = 0; a < r; a++) for (var b = a + 1; b < r; b++) for (var l = 0; l < (q.theme === 'add' ? m + 1 : m); l++) if (q.theme !== 'add' || l === m) t++
    if (t !== q.answer) bad('乘法数图 san ' + q.key + ' 答案 ' + q.answer + ' 应 ' + t)
  })
  each('shutucf', 'chang', function (q) {
    var x = nums(q.stem), v = q.theme === 'xian' ? x[0] : n(q, /class="v"/g), h = q.theme === 'xian' ? x[1] : n(q, /class="h"/g), t = 0
    for (var a = 0; a < v; a++) for (var b = a + 1; b < v; b++) for (var c = 0; c < h; c++) for (var d = c + 1; d < h; d++) if (q.theme !== 'fei' || b - a !== d - c) t++
    if (t !== q.answer) bad('乘法数图 chang ' + q.key + ' 答案 ' + q.answer + ' 应 ' + t)
  })
  ;['star', 'die'].forEach(function (vid) {
    each('shutucf', vid, function (q) {
      var set = {}, st = null, t = 0
      ;(q.stemHTML.match(/<rect class="c" x="\d+" y="\d+"/g) || []).forEach(function (x) { var m = nums(x); set[(m[1] - 2) / 18 + ',' + (m[0] - 2) / 18] = 1 })
      var sm = /class="st" x="(\d+)" y="([\d.]+)"/.exec(q.stemHTML)
      if (sm) st = [Math.floor(sm[2] / 18) - (sm[2] % 18 < 2 ? 1 : 0), Math.floor(sm[1] / 18)]
      for (var r = 0; r < 10; r++) for (var c = 0; c < 10; c++) for (var h = 1; h < 8; h++) for (var w = 1; w < 8; w++) {
        if (q.theme !== 'rect' && h !== w) continue
        if (st && !(r <= st[0] && st[0] < r + h && c <= st[1] && st[1] < c + w)) continue
        var ok = true
        for (var i = 0; i < h && ok; i++) for (var j = 0; j < w && ok; j++) if (!set[(r + i) + ',' + (c + j)]) ok = false
        if (ok) t++
      }
      if (t !== q.answer) bad('乘法数图 ' + vid + ' ' + q.key + ' 答案 ' + q.answer + ' 应 ' + t)
    })
  })
}

/* 一笔画：从 svg 重建图，再用搜索真的走一遍（不用单数点的结论），得出能从哪些点出发走完 */
function svgGraph(h) {
  var P = {}, L = [], E = []
  ;(h.match(/<circle cx="([\d.]+)" cy="([\d.]+)"/g) || []).forEach(function (x) { var m = x.match(/"([\d.]+)"/g).map(function (y) { return y.slice(1, -1) }); P[m.join(',')] = L.length; L.push(m) })
  ;(h.match(/class="e" d="M[\d.]+ [\d.]+L[\d.]+ [\d.]+"/g) || []).forEach(function (x) { var m = /M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)/.exec(x); E.push([P[m[1] + ',' + m[2]], P[m[3] + ',' + m[4]]]) })
  return { n: L.length, E: E }
}
function walkFrom(n, E) {
  var out = []
  for (var s = 0; s < n; s++) {
    var dead = {}
    if ((function go(v, mask, left) {
      if (!left) return true
      var k = v + ':' + mask
      if (dead[k]) return false
      for (var i = 0; i < E.length; i++) if (!(mask >> i & 1)) { var t = E[i][0] === v ? E[i][1] : E[i][1] === v ? E[i][0] : -1; if (t >= 0 && go(t, mask | 1 << i, left - 1)) return true }
      dead[k] = 1; return false
    })(s, 0, E.length)) out.push(s)
  }
  return out
}
var AZ12 = 'ABCDEFGHIJKL'
function checkYibihua() {
  ;['can', 'start', 'xian'].forEach(function (v) {
    each('yibihua', v, function (q) {
      var g = svgGraph(q.stemHTML), from = walkFrom(g.n, g.E), d = new Array(g.n).fill(0); g.E.forEach(function (e) { d[e[0]]++; d[e[1]]++ })
      var odd = d.filter(function (x) { return x % 2 }).length
      if (v === 'can' && q.answer !== odd + ' 个；' + (from.length ? '能' : '不能')) bad('一笔画 can ' + q.key + ' ' + q.answer)
      if (v === 'start' && (from.length !== 2 || q.answer !== from.map(function (i) { return AZ12[i] }).join(' 和 '))) bad('一笔画 start ' + q.key + ' ' + q.answer)
      if (v === 'xian') {
        var m = /^(..)从 (.) 出发，(..)从 (.) 出发/.exec(q.stem), a = from.indexOf(AZ12.indexOf(m[2])) >= 0, b = from.indexOf(AZ12.indexOf(m[4])) >= 0
        if (a === b || q.answer !== (a ? m[1] : m[3])) bad('一笔画 xian ' + q.stem + ' ' + q.answer)
      }
    })
  })
}
function checkYibihua2() {
  each('yibihua2', 'tian', function (q) {
    var g = svgGraph(q.stemHTML), ok = [], os = q.stem.split('？')[1].split('　').map(function (x) { return x.match(/[A-L]/g).map(function (c) { return AZ12.indexOf(c) }) })
    if (walkFrom(g.n, g.E).length) bad('添线 本来就能画 ' + q.key)
    os.forEach(function (p, i) {
      var E = q.theme === 'qu' ? g.E.filter(function (e) { return !(e[0] === p[0] && e[1] === p[1] || e[0] === p[1] && e[1] === p[0]) }) : g.E.concat([p])
      if (q.theme === 'qu' && E.length !== g.E.length - 1) bad('添线 没有这条线 ' + q.stem)
      if (walkFrom(g.n, E).length) ok.push('①②③④'[i])
    })
    if (ok.join() !== q.answer) bad('添线 ' + q.stem + ' ' + q.key + ' 答案 ' + q.answer + ' 应 ' + ok)
  })
  each('yibihua2', 'shao', function (q) {
    var g = svgGraph(q.stemHTML), d = new Array(g.n).fill(0); g.E.forEach(function (e) { d[e[0]]++; d[e[1]]++ })
    var n = d.filter(function (x) { return x % 2 }).length, t = 0
    while (n > (q.theme === 'back' ? 0 : 2)) { n -= 2; t++ }
    if (t !== q.answer || !t) bad('至少添几条 ' + q.key + ' ' + q.answer)
  })
  function route(q, n, E, nm, any) {
    var f = walkFrom(n, E), want = !f.length ? '不能' : f.length > 2 ? '能，' + any : '能，' + f.map(nm).join(' 或 ')
    if (f.length > 2 && f.length !== n) want = '?'
    if (want !== q.answer) bad('过桥过门 ' + q.key + ' 答案 ' + q.answer + ' 应 ' + want)
  }
  each('yibihua2', 'qiao', function (q) {
    var E = (q.stemHTML.match(/data-b="\d\d"/g) || []).map(function (x) { return [+x[8], +x[9]] })
    route(q, (q.stemHTML.match(/<ellipse/g) || []).length, E, function (i) { return AZ12[i] }, '哪个岛都行')
  })
  each('yibihua2', 'men', function (q) {
    var m = /men:(\d)x(\d)/.exec(q.key), r = +m[1], c = +m[2], out = r * c, at = function (i, j) { return i < 0 || j < 0 || i >= r || j >= c ? out : i * c + j }
    var E = (q.stemHTML.match(/data-d="[hv]\d\d"/g) || []).map(function (x) { var a = +x[9], b = +x[10]; return x[8] === 'h' ? [at(a - 1, b), at(a, b)] : [at(b, a - 1), at(b, a)] })
    route(q, out + 1, E, function (i) { return i === out ? '外面' : AZ12[i] }, '哪里都行')
  })
}

/* 二上 19 一笔画（进阶）：最短回家路 = 每条边走 1 或 2 次、点点都双数，全部试；最长爬法直接搜索 */
function checkYibihuajj() {
  each('yibihuajj', 'bi', function (q) {
    var g = svgGraph(q.stemHTML), d = new Array(g.n).fill(0); g.E.forEach(function (e) { d[e[0]]++; d[e[1]]++ })
    if (d.filter(function (x) { return x % 2 }).length !== 2 * q.answer || q.answer < 2) bad('至少几笔 ' + q.key + ' ' + q.answer)
  })
  var memo = {}
  each('yibihuajj', 'you', function (q) {
    if (memo[q.key]) return; memo[q.key] = 1
    var g = svgGraph(q.stemHTML), m = /横的每小段 (\d+) 千米，竖的每小段 (\d+)/.exec(q.stem) || [0, /都是 (\d+)/.exec(q.stem)[1], /都是 (\d+)/.exec(q.stem)[1]], P = (q.stemHTML.match(/<circle cx="([\d.]+)" cy="([\d.]+)"/g) || []).map(function (x) { return x.match(/[\d.]+/g) })
    var L = g.E.map(function (e) { return P[e[0]][1] === P[e[1]][1] ? +m[1] : +m[2] }), best = 1e9, par0 = 0
    g.E.forEach(function (e) { par0 ^= 1 << e[0]; par0 ^= 1 << e[1] })
    for (var k = 0; k < 1 << g.E.length; k++) { var p = par0, z = 0; for (var i = 0; i < g.E.length; i++) if (k >> i & 1) { p ^= 1 << g.E[i][0]; p ^= 1 << g.E[i][1]; z += L[i]; if (z >= best) break } if (!p && z < best) best = z }
    var tot = L.reduce(function (a, b) { return a + b }, 0) + best
    if (tot !== q.answer) bad('走遍街道 ' + q.stem + ' ' + q.key + ' 答案 ' + q.answer + ' 应 ' + tot)
  })
  each('yibihuajj', 'leng', function (q) {
    if (memo[q.key]) return; memo[q.key] = 1
    var k = q.key.split(':'), v = k[2].split(',').map(Number), E = [], i, j
    if (k[1] === 'chang' || k[1] === 'zheng') { for (i = 0; i < 8; i++) for (j = 0; j < 3; j++) if (!(i >> j & 1)) E.push([i, i | 1 << j, v[j]]) }
    else if (k[1] === 'zhu') { for (i = 0; i < 3; i++) E.push([i, (i + 1) % 3, v[0]], [i + 3, (i + 1) % 3 + 3, v[0]], [i, i + 3, v[2]]) }
    else for (i = 0; i < 4; i++) E.push([i, (i + 1) % 4, v[0]], [i, 4, v[2]])
    var seen = {}
    function go(p, mask) { var z = p + ':' + mask; if (seen[z] != null) return seen[z]; var b = 0; E.forEach(function (e, x) { if (mask >> x & 1) return; var t = e[0] === p ? e[1] : e[1] === p ? e[0] : -1; if (t >= 0) b = Math.max(b, e[2] + go(t, mask | 1 << x)) }); return seen[z] = b }
    var best = 0; for (i = 0; i < 8; i++) best = Math.max(best, go(i, 0))
    if (best !== q.answer) bad('沿棱爬 ' + q.stem + ' 答案 ' + q.answer + ' 应 ' + best)
  })
}

/* 二上 20 火柴棒：共用一条边。小棒从图上读，正方形用「四条边都在」重数 */
function hcSquares(ks) {
  var S = new Set(ks), n = 0
  for (var r = 0; r < 5; r++) for (var c = 0; c < 5; c++) for (var k = 1; k < 5; k++) { var ok = true; for (var i = 0; i < k; i++) if (!S.has('h' + r + (c + i)) || !S.has('h' + (r + k) + (c + i)) || !S.has('v' + (r + i) + c) || !S.has('v' + (r + i) + (c + k))) ok = false; if (ok) n++ }
  return n
}
function checkHuochaigy() {
  function keys(h) { return (h.match(/class="s" data-k="[hv]\d\d"/g) || []).map(function (x) { return x.slice(-4, -1) }) }
  each('huochaigy', 'pai', function (q) {
    var n = nums(q.stem)[0], e = /三角形/.test(q.stem) ? 3 : 4, used = e, k = 1
    if (q.theme === 'back') { while (used < n) { used += e - 1; k++ } if (used !== n || k !== q.answer) bad('摆一排 ' + q.stem) } else { while (k < n) { used += e - 1; k++ } if (used !== q.answer) bad('摆一排 ' + q.stem) }
  })
  each('huochaigy', 'sheng', function (q) {
    if (q.theme === 'text') { var n = nums(q.stem.replace('每边 1 根', '')); if (4 * n[1] - n[0] !== q.answer || q.answer < 1) bad('共用 ' + q.stem); return }
    var ks = keys(q.stemHTML), cs = q.key.split(':')[2].split('.'), sh = 0
    cs.forEach(function (c) { if (cs.indexOf(c[0] + (+c[1] + 1)) >= 0) sh++; if (cs.indexOf(+c[0] + 1 + c[1]) >= 0) sh++ })
    if (new Set(ks).size !== ks.length || (q.theme === 'gen' ? ks.length : sh) !== q.answer || ks.length !== 4 * cs.length - sh) bad('共用 ' + q.key + ' ' + q.answer)
  })
  each('huochaigy', 'na', function (q) {
    var ks = keys(q.stemHTML), t = (q.stemHTML.match(/text-anchor="middle">(\d+)</g) || []).map(function (x) { return +x.match(/\d+/)[0] }), at = {}, want = nums(q.stem)[2]
    ks.forEach(function (k, i) { at[t[i]] = k })
    var ok = q.stem.split('？')[1].split('　').map(function (o) { var rm = nums(o).map(function (x) { return at[x] }), left = ks.filter(function (k) { return rm.indexOf(k) < 0 }); if (left.length + rm.length !== ks.length) bad('拿掉 编号不对 ' + q.stem)
      var n = hcSquares(left); return n === want && left.every(function (k) { return hcSquares(left.filter(function (x) { return x !== k })) < n }) })
    if (ok.filter(Boolean).length !== 1 || '①②③④'[ok.indexOf(true)] !== q.answer) bad('拿掉 ' + q.stem + ' ' + q.key + ' 答案 ' + q.answer + ' 对的 ' + ok)
  })
  each('huochaigy', 'yi', function (q) {
    var parts = q.stemHTML.split('<text'), A = keys(parts[0]), os = parts.slice(2).map(keys), n = nums(q.stem)
    if (hcSquares(A) !== n[0] || os.length !== 4) return bad('移动 原图不对 ' + q.key)
    var ok = os.map(function (o) { return o.length === A.length && hcSquares(o) === n[2] && A.filter(function (k) { return o.indexOf(k) < 0 }).length === n[1] })
    if (ok.filter(Boolean).length !== 1 || '①②③④'[ok.indexOf(true)] !== q.answer) bad('移动 ' + q.stem + ' ' + q.key + ' 答案 ' + q.answer + ' 对的 ' + ok)
  })
}

/* 二上 21 剪拼成正方形。拼法：把两块的 8 种摆法都放进 n × n 的位图里（一个整数），看能不能正好盖满 */
function checkJianpinzf() {
  function poses(cs, n) { /* 每种摆法在 n × n 里的位图 */
    var set = new Set()
    for (var k = 0; k < 8; k++) {
      var t = cs.map(function (c) { var r = c[0], q = c[1]; if (k & 4) q = -q; for (var i = 0; i < (k & 3); i++) { var z = r; r = q; q = -z } return [r, q] })
      var a = Math.min.apply(null, t.map(function (x) { return x[0] })), b = Math.min.apply(null, t.map(function (x) { return x[1] }))
      for (var dr = 0; dr < n; dr++) for (var dc = 0; dc < n; dc++) {
        var g = 0, ok = t.every(function (x) { var r = x[0] - a + dr, q = x[1] - b + dc; if (r >= n || q >= n) return false; g += Math.pow(2, r * n + q); return true })
        if (ok) set.add(g)
      }
    }
    return set
  }
  each('jianpinzf', 'jian', function (q) {
    var k = q.key.split(':'), n = +k[1], X = k[2].split(' ').map(function (x) { return x.split(',').map(Number) }), ok = k[3].split('/').map(function (p) {
      var A = X.filter(function (c, i) { return p[i] === '0' }), B = X.filter(function (c, i) { return p[i] === '1' }), pb = poses(B, n)
      return Array.from(poses(A, n)).some(function (g) { return pb.has(Math.pow(2, n * n) - 1 - g) })
    })
    if (X.length !== n * n || ok.length !== 4 || ok.filter(Boolean).length !== 1 || '①②③④'[ok.indexOf(true)] !== q.answer) bad('剪拼 jian ' + q.key + ' 答案 ' + q.answer + ' 对的 ' + ok)
    var grey = (q.stemHTML.match(/#cfcfcf/g) || []).length, exp = k[3].replace(/[^1]/g, '').length
    if (grey !== exp) bad('剪拼 jian 图和 key 对不上 ' + q.key)
  })
  each('jianpinzf', 'shu', function (q) {
    var n = nums(q.stem), a = q.theme === 'tu' ? (q.stemHTML.match(/class="c"/g) || []).length : n[0] * n[1]
    if (q.answer * q.answer !== a) bad('剪拼 shu ' + q.stem + ' ' + q.answer)
  })
  each('jianpinzf', 'zi', function (q) {
    var k = q.key.split(':'), rc = k[1].split('x').map(Number), t = k[2].split(''), want = q.stem.match(/「(.*)」/)[1].split('').sort().join(''), ok = k[3].split('/').map(function (g) {
      var by = {}; g.split('').forEach(function (x, i) { (by[x] = by[x] || []).push(i) })
      var shapes = new Set(Object.keys(by).map(function (x) { var cs = by[x].map(function (i) { return [Math.floor(i / rc[1]), i % rc[1]] }), all = Array.from(poses(cs, 7)); return Math.max.apply(null, all) }))
      if (shapes.size !== 1) bad('剪拼 zi 各块形状不一样 ' + q.key)
      return Object.keys(by).every(function (x) { return by[x].map(function (i) { return t[i] }).sort().join('') === want })
    })
    if (ok.filter(Boolean).length !== 1 || '①②③④'[ok.indexOf(true)] !== q.answer) bad('剪拼 zi ' + q.key + ' ' + q.answer)
  })
}

/* 二上 22 折纸和剪纸（进阶）。展开：用坐标算每个小三角的重心，沿折痕翻过去，比集合；字母：从折好的样子倒着打开，看能不能变回那个字母 */
function checkZhezhijj() {
  function ctr(t) { var k = +t[2]; return [+t[1] + 0.5 + [0, 0.3, 0, -0.3][k], +t[0] + 0.5 + [-0.3, 0, 0.3, 0][k]] }
  function S(a) { return Array.from(new Set(a.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1) }))).sort().join(' ') }
  each('zhezhijj', 'zhan', function (q) {
    var k = q.key.split(':'), f = +k[1], cut = k[2].split('.').map(ctr), all = []
    cut.forEach(function (p) { all.push(p, [6 - p[0], p[1]]); if (f === 2) all.push([p[0], 6 - p[1]], [6 - p[0], 6 - p[1]]) })
    var os = k[3].split('/').map(function (o) { return S(o.split('.').map(ctr)) }), a = S(all)
    if ((q.stem.indexOf('再从下往上') >= 0) !== (f === 2) || new Set(os).size !== 4 || '①②③④'[os.indexOf(a)] !== q.answer) bad('折纸 zhan ' + q.key + ' ' + q.answer)
    var n = (q.stemHTML.match(/class="cut"/g) || []).length, e = cut.length + k[3].split('/').reduce(function (x, o) { return x + o.split('.').length }, 0)
    if (n !== e) bad('折纸 zhan 图上剪掉的数不对 ' + q.key)
  })
  each('zhezhijj', 'ceng', function (q) {
    var n = nums(q.stem), t = q.theme, a, L = 1, c = 0
    if (t === 'ceng') { a = 1; for (c = 0; c < n[0]; c++) a += a }
    if (t === 'chang') { a = n[0]; for (c = 0; c < n[1]; c++) a /= 2 }
    if (t === 'yuan') { a = n[1]; for (c = 0; c < n[0]; c++) a += a }
    if (t === 'hen') { a = 0; for (c = 0; c < n[0]; c++) { a += L; L *= 2 } }
    if (t === 'daohen') { a = 0; for (c = 0; c < n[0]; a++) { c += L; L *= 2 } if (c !== n[0]) bad('折痕数不对 ' + q.stem) }
    if (t === 'dao') { a = 0; for (; L < n[0]; a++) L *= 2; if (L !== n[0]) bad('层数不对 ' + q.stem) }
    if (t === 'hou') { a = n[0]; for (c = 0; c < n[1]; c++) a += a }
    if (a !== q.answer) bad('折纸 ceng ' + q.stem + ' ' + q.answer + ' 应 ' + a)
  })
  each('zhezhijj', 'jian', function (q) {
    var k = q.key.split(':')[2].split(',').map(Number), pts = [0, 1000], n = nums(q.stem)
    for (var i = 1; i <= k[1]; i++) pts.push(1000 * i / (k[1] + 1) + 1) /* 折好的绳子上剪的位置，打开一次翻倍 */
    var cut = pts.slice(2), len = 1000
    for (i = 0; i < k[0]; i++) { cut = cut.concat(cut.map(function (x) { return 2 * len - x })); len *= 2 }
    var seg = new Set(cut).size + 1
    if (n[0] !== k[0] || (q.theme === 'zheng' ? q.answer !== seg || n[1] !== k[1] : q.answer !== k[1] || n[1] !== seg)) bad('折纸 jian ' + q.stem + ' ' + q.answer)
  })
  var W = { C: 'f888f', E: 'f8f8f', F: 'f8e88', H: '99f99', L: '8888f', O: 'f999f', P: 'f9f88', U: '9999f', J: '1119f', Z: 'f1f8f', A: 'f9f99' }
  function let_(ch) { return ch === 'T' ? [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [2, 2], [3, 2], [4, 2]] : ch === 'I' ? [[0, 0], [0, 1], [0, 2], [1, 1], [2, 1], [3, 1], [4, 0], [4, 1], [4, 2]] : W[ch].split('').reduce(function (o, h, r) { for (var c = 0; c < 4; c++) if (parseInt(h, 16) >> (3 - c) & 1) o.push([r, c]); return o }, []) }
  function canon(cs) { var best = null; for (var k = 0; k < 8; k++) { var t = cs.map(function (c) { var r = c[0], q = c[1]; if (k & 4) q = -q; for (var i = 0; i < (k & 3); i++) { var z = r; r = q; q = -z } return [r, q, c[2] || 1] }), a = Math.min.apply(null, t.map(function (x) { return x[0] })), b = Math.min.apply(null, t.map(function (x) { return x[1] })), s = t.map(function (x) { return [x[0] - a, x[1] - b, x[2]].join() }).sort().join(' '); if (best === null || s < best) best = s } return best }
  var memo = {}
  function can(ch, tgt) {
    if (!memo[ch]) {
      memo[ch] = new Set(); var cs = let_(ch)
      for (var ax = 0; ax < 2; ax++) for (var at = 1; at < 5; at++) for (var dir = 0; dir < 2; dir++) {
        var m = {}, mv = 0
        cs.forEach(function (c) { var p = c.slice(); if ((p[ax] < at) === !dir) { p[ax] = 2 * at - 1 - p[ax]; mv++ } m[p.join()] = (m[p.join()] || 0) + 1 })
        if (mv && mv < cs.length) memo[ch].add(canon(Object.keys(m).map(function (k) { return k.split(',').map(Number).concat(m[k]) })))
      }
    }
    return memo[ch].has(tgt)
  }
  each('zhezhijj', 'zimu', function (q) {
    var k = q.key.split(':'), cs = k[2].split(' ').map(function (x) { return x.split(',').map(Number) }), t = canon(cs), ok = k[3].split('').map(function (ch) { return can(ch, t) })
    if (ok.length !== 4 || ok.filter(Boolean).length !== 1 || '①②③④'[ok.indexOf(true)] !== q.answer) bad('折纸 zimu ' + q.key + ' ' + q.answer + ' ' + ok)
    if ((q.stemHTML.match(/class="c2"/g) || []).length !== cs.filter(function (c) { return c[2] > 1 }).length) bad('折纸 zimu 深色格数不对')
  })
}

/* 二上 23 数位里的枚举：按题面文字，把范围里的数当字符串一个个看 */
function checkShuwei() {
  function cnt(a, b, f) { var o = []; for (var x = a; x <= b; x++) if (f(String(x).split('').map(Number), x)) o.push(x); return o }
  function rev(x) { return Number(String(x).split('').reverse().join('')) }
  each('shuwei', 'guan', function (q) {
    var n = nums(q.stem), t = q.theme, xs
    if (t === 'da') xs = cnt(10, 99, function (g) { return g[0] === g[1] + n[0] })
    if (t === 'xiao') xs = cnt(10, 99, function (g) { return g[1] === g[0] + n[0] })
    if (t === 'he') xs = cnt(10, 99, function (g) { return g[0] + g[1] === n[0] })
    if (t === 'cha') xs = cnt(10, 99, function (g) { return Math.abs(g[0] - g[1]) === n[0] })
    if (t === 'nei') { var up = q.stem.indexOf('十位上的数字比个位大') >= 0; xs = cnt(n[0], n[1], function (g) { return up ? g[0] > g[1] : g[1] > g[0] }) }
    if (t === 'san' || t === 'san1') {
      var m = q.stem.match(/十位比百位(大|小) (\d)，个位比十位(大|小) (\d)/), a = m[1] === '大' ? +m[2] : -m[2], b = m[3] === '大' ? +m[4] : -m[4]
      xs = cnt(100, 999, function (g) { return g[1] - g[0] === a && g[2] - g[1] === b })
      if (t === 'san1') { if (xs.length !== 1 || xs[0] !== q.answer) bad('数位 san1 ' + q.stem + q.answer); return }
    }
    if (!xs || xs.length !== q.answer) bad('数位 guan ' + q.stem + q.answer)
  })
  each('shuwei', 'xie', function (q) {
    var n = nums(q.stem), s = ''
    for (var x = n[0]; x <= n[1]; x++) s += x
    var a = q.theme === 'gong' ? s.length : s.split(String(n[2])).length - 1
    if (a !== q.answer) bad('数位 xie ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('shuwei', 'dao', function (q) {
    var n = nums(q.stem), t = q.theme, a
    if (t === 'dui') a = cnt(10, 99, function (g, x) { return g[1] > g[0] && x + rev(x) === n[2] }).length
    if (t === 'zhao') { var z = cnt(10, 99, function (g, x) { return g[1] && g[0] === n[1] && x + rev(x) === n[0] }); if (z.length !== 1) bad('数位 zhao 不唯一 ' + q.stem); a = z[0] }
    if (t === 'cha') { var y = cnt(10, 99, function (g, x) { return g[0] + g[1] === n[0] && rev(x) - x === n[1] && g[1] > 0 }); if (y.length !== 1) bad('数位 cha 不唯一 ' + q.stem); a = y[0] }
    if (t === 'hui') a = cnt(n[1], n[2], function (g, x) { return x === rev(x) }).length
    if (t === 'huihe') a = cnt(100, 999, function (g, x) { return x === rev(x) && g[0] + g[1] + g[2] === n[1] }).length
    if (a !== q.answer) bad('数位 dao ' + q.stem + q.answer + ' 应 ' + a)
  })
}

/* 二上 24 能组成几种：把每张、每个都当成单独的一个，全部拿法跑一遍放进集合 */
function checkZucheng() {
  function sums(list) { var s = new Set([0]); list.forEach(function (w) { Array.from(s).forEach(function (x) { s.add(x + w) }) }); s.delete(0); return s }
  function many(a, x) { return Array(a).fill(x) }
  each('zucheng', 'you', function (q) {
    var n = nums(q.stem), a
    if (q.theme === 'tiao') a = sums(many(n[0], 1).concat(many(n[1], 100))).size
    else a = sums(many(n[0], n[1]).concat(many(n[2], n[3]))).size
    if (/(^|\D)1 .一样的/.test(q.stem)) bad('组成 you 只有 1 个还说一样的 ' + q.stem)
    if (a !== q.answer) bad('组成 you ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('zucheng', 'cheng', function (q) {
    var n = nums(q.stem.split('克的砝码')[0]), S = sums(n), mx = n.reduce(function (a, b) { return a + b }, 0), a = S.size
    if (new Set(n).size !== n.length) bad('砝码重复 ' + q.stem)
    if (q.theme === 'bu') { var no = []; for (var i = 1; i <= mx; i++) if (!S.has(i)) no.push(i); if (nums(q.stem.split('从 1 克到')[1])[0] !== mx) bad('砝码总和不对 ' + q.stem); a = q.stem.indexOf('是几克') >= 0 ? (no.length === 1 ? no[0] : -1) : no.length }
    if (a !== q.answer) bad('组成 cheng ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('zucheng', 'pei', function (q) {
    var h = q.stem.split('；'), A = nums(h[0]).slice(1), B = nums(h[1].split('。')[0]).slice(1), s = new Set()
    A.forEach(function (x) { B.forEach(function (y) { s.add(x + y) }) })
    if (nums(h[0])[0] !== A.length || nums(h[1])[0] !== B.length || s.size !== q.answer) bad('组成 pei ' + q.stem + q.answer)
  })
  each('zucheng', 'pin', function (q) {
    var n = nums(q.stem), a = 0, b, c = 0
    if (q.theme === 'zhao') { for (b = 1; b <= n[0]; b++) for (var x = b; x <= n[0]; x++) if (b * x === n[0] && (q.stem.indexOf('相加') >= 0 ? b + x : x - b) === n[1]) { a = x; c++ } if (c !== 1) bad('组成 pin 不唯一 ' + q.stem) }
    if (q.theme === 'ge') for (b = 1; b <= n[0]; b++) for (x = 1; x <= b; x++) if (b * x === n[0]) a++
    if (q.theme === 'dui') for (b = 2; b <= n[0]; b++) for (x = 2; x <= n[0]; x++) if (b * x === n[0]) a++
    if (a !== q.answer) bad('组成 pin ' + q.stem + q.answer + ' 应 ' + a)
  })
}

/* 二上 25 走法：真的一条一条走完 */
function checkZoufa() {
  each('zoufa', 'lou', function (q) {
    var k = q.key.split(':'), n = +k[2], st = k[3].split('').map(Number), no = +k[4], c = 0
    ;(function go(x) { if (x === n) { c++; return } st.forEach(function (a) { if (x + a <= n && x + a !== no) go(x + a) }) })(0)
    var m = nums(q.stem)
    if (c !== q.answer || m.indexOf(n) < 0 || no && m.indexOf(no) < 0 || st.some(function (a) { return m.indexOf(a) < 0 })) bad('走法 lou ' + q.stem + q.answer + ' 应 ' + c)
  })
  each('zoufa', 'ge', function (q) {
    /* 从图上读线段，再走 */
    var E = {}, m, re = /class="e" d="M(\d+) (\d+)([hv])(\d+)"/g, mx = 0, my = 0, st = q.stemHTML.match(/class="stop" d="M(\d+) (\d+)/), via = q.stemHTML.match(/class="via" cx="(\d+)" cy="(\d+)"/), c = 0
    while ((m = re.exec(q.stemHTML))) { var x = +m[1], y = +m[2], g = +m[4], to = m[3] === 'h' ? [x + g, y] : [x, y + g]; (E[x + ',' + y] = E[x + ',' + y] || []).push(to); mx = Math.max(mx, to[0]); my = Math.max(my, to[1]) }
    var no = st && (+st[1] + 5) + ',' + (+st[2] + 5), v = via && via[1] + ',' + via[2]
    ;(function go(p, ok) { var k = p.join(); if (k === no) return; if (k === v) ok = true; if (k === mx + ',' + my) { if (ok) c++; return } (E[k] || []).forEach(function (t) { go(t, ok) }) })([14, 14], !v)
    if (c !== q.answer || !!st !== (q.stem.indexOf('修路') >= 0) || !!via !== (q.stem.indexOf('经过 C') >= 0)) bad('走法 ge ' + q.key + ' ' + q.answer + ' 应 ' + c)
  })
}

/* 二上 26 植树四种种法：按题面，把树真的一棵一棵种下去（位置放进集合） */
function checkZhishu2() {
  function plant(L, g, kind) { var o = new Set(); for (var x = 0; x <= L; x += g) o.add(kind === 'quan' ? x % L : x); if (kind === 'bu' || kind === 'yi') o.delete(0); if (kind === 'bu') o.delete(L); return o.size }
  function kindOf(t) { return /圆形|三角形|一圈/.test(t) ? 'quan' : /两头都(种|摆|插|装)/.test(t) ? 'dou' : /家门口|紧挨楼房的一头不摆|只有一头/.test(t) ? 'yi' : /不种|不插|不装|没(种|摆|插|装)|两栋楼/.test(t) ? 'bu' : '' }
  each('zhishu2', 'ke', function (q) {
    var n = nums(q.stem), t = q.stem, a
    if (n[0] % n[1]) bad('植树 除不尽 ' + t)
    if (q.theme === 'gai') a = plant(n[0], n[1], 'dou') - plant(n[0], n[1], t.indexOf('都不种') >= 0 ? 'bu' : t.indexOf('只种一头') >= 0 ? 'yi' : 'quan')
    else { if (kindOf(t) !== q.theme) bad('植树 题面看不出种法 ' + t); a = plant(n[0], n[1], q.theme); var c = (q.solution.map(function (x) { return x.text || '' }).join('') + JSON.stringify(q)).match(/class=\\?"tr\\?"/g); if (c && c.length !== a) bad('植树 图上棵数不对 ' + t) }
    if (a !== q.answer) bad('植树 ke ' + t + q.answer + ' 应 ' + a)
  })
  each('zhishu2', 'chang', function (q) {
    var n = nums(q.stem), k = kindOf(q.stem), ju = q.stem.indexOf('相距几米') >= 0 && q.theme.slice(0, 2) === 'ju', L = ju ? n[1] : q.answer, g = ju ? q.answer : n[1]
    if ('ju' + k !== q.theme && 'chang' + k !== q.theme) bad('植树 题面看不出种法 ' + q.stem)
    if (L % g || plant(L, g, k) !== n[0]) bad('植树 chang ' + q.stem + q.answer)
  })
  each('zhishu2', 'liang', function (q) {
    var n = nums(q.stem), k = /两头都(不|没)/.test(q.stem) ? 'bu' : 'dou', T, L, g
    if (q.theme.slice(0, 2) === 'ke') { L = n[0]; g = n[1]; T = q.answer } else if (q.theme.slice(0, 2) === 'ju') { T = n[0]; L = n[1]; g = q.answer } else { T = n[0]; g = n[1]; L = q.answer }
    if (L % g || plant(L, g, k) * 2 !== T) bad('植树 liang ' + q.stem + q.answer)
  })
}

/* 二上 27 植树（进阶）：角、位置都放进集合数 */
function checkZhishujj() {
  function poly(k, n) { var o = new Set(); for (var e = 0; e < k; e++) for (var j = 0; j < n; j++) o.add(j === n - 1 ? (e + 1) % k + ':0' : e + ':' + j); return o.size }
  each('zhishujj', 'fang', function (q) {
    var n = nums(q.stem), k = q.stem.indexOf('三角形') >= 0 ? 3 : q.stem.indexOf('正方形') >= 0 ? 4 : 5, a
    if (q.theme === 'zong') a = poly(k, n[0])
    if (q.theme === 'dao') { for (a = 2; poly(k, a) < n[0]; a++); if (poly(k, a) !== n[0]) bad('进阶植树 dao ' + q.stem) }
    if (q.theme === 'ju') { if (n[0] % n[1]) bad('除不尽 ' + q.stem); a = poly(k, n[0] / n[1] + 1) }
    if (a !== q.answer) bad('进阶植树 fang ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('zhishujj', 'dui', function (q) {
    var n = nums(q.stem), a = 0, i, x
    if (q.theme === 'pai') { for (i = n[0] - n[1]; i > 0; i -= n[1]) a += n[2]; if (i !== 0) bad('排不满 ' + q.stem) }
    if (q.theme === 'ren') { a = n[0]; for (x = 0; x < n[2]; x += n[1]) a += n[0]; if (x !== n[2]) bad('不整 ' + q.stem) }
    if (q.theme === 'che') for (i = 0; i < n[0]; i++) a += n[1] + (i ? n[2] : 0)
    if (q.theme === 'qiao') { for (a = 1; a < 50; a++) { x = a; for (i = 1; i < n[0]; i++) x += a - n[1]; if (x === n[2]) break } if (a <= n[1]) bad('叠得比纸条还长 ' + q.stem) }
    if (a !== q.answer) bad('进阶植树 dui ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('zhishujj', 'ceng', function (q) {
    var n = nums(q.stem), quan = q.stem.indexOf('圆形') >= 0, a = 0, i, x
    if (q.theme === 'mi') { for (i = 1; i < n[0]; i++) for (x = n[2]; x < n[1]; x += n[2]) a++; if (n[1] % n[2]) bad('除不尽 ' + q.stem) }
    else { for (i = 0; i < n[0]; i++) if (quan || i < n[0] - 1) a += n[1]; if (q.theme === 'zong') a += n[0] }
    if (a !== q.answer) bad('进阶植树 ceng ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('zhishujj', 'peng', function (q) {
    var n = nums(q.stem), a = 0, x
    if (q.theme === 'yi') { for (x = 1; x % n[0] || x % n[1]; x++); a = x }
    if (q.theme === 'ji' || q.theme === 'bu') { for (x = 0; x <= n[0]; x++) if (x % n[1] === 0 && x % n[2] === 0) a++; if (n[0] % n[1] || n[0] % n[2]) bad('末端没有 ' + q.stem) }
    if (q.theme === 'mu') { var S = new Set(), r = q.stem.indexOf('再从右边') >= 0; for (x = 1; x < n[0]; x++) if (x % n[1] === 0 || (r ? n[0] - x : x) % n[2] === 0) S.add(x); a = S.size + 1 }
    if (a !== q.answer) bad('进阶植树 peng ' + q.stem + q.answer + ' 应 ' + a)
  })
}

/* 二上 28 方阵：真的摆出点阵再数 */
function checkFangzhen() {
  function ring(h, w) { var c = 0; for (var i = 0; i < h; i++) for (var j = 0; j < w; j++) if (!i || !j || i === h - 1 || j === w - 1) c++; return c }
  each('fangzhen', 'hang', function (q) {
    var n = nums(q.stem), a
    if (q.theme === 'zhuan') a = q.stem.indexOf('向右转') >= 0 ? n[3] : n[2]
    else {
      var h = 0, w = 0, x
      if (q.theme === 'fang') { for (x = 1; x < n[0]; x++) h++; for (x = 1; x < n[1]; x++) h++; h++; w = h }
      else if (q.theme === 'you') { h = n[0] + n[1] + 1; w = n[2] + n[3] + 1 } else { h = n[0] - 1 + n[1]; w = n[2] - 1 + n[3] }
      a = 0; for (x = 0; x < h; x++) a += w
      if (h > 9 || w > 9) bad('方阵超出口诀 ' + q.stem)
    }
    if (a !== q.answer) bad('方阵 hang ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('fangzhen', 'shizi', function (q) {
    var n = nums(q.stem), a, S = new Set()
    function cross(f, b, l, r) { for (var i = -f; i <= b; i++) S.add(i + ',0'); for (i = -l; i <= r; i++) S.add('0,' + i); return S.size }
    if (q.theme === 'deng') a = cross(n[0] - 1, n[0] - 1, n[0] - 1, n[0] - 1)
    if (q.theme === 'bu') a = cross(n[0] - 1, n[1] - 1, n[2] - 1, n[3] - 1)
    if (q.theme === 'liang') a = cross(0, n[1] - 1, 0, n[0] - 1)
    if (q.theme === 'dao') { var k = q.answer - 1; if (cross(k, k, k, k) !== n[0]) bad('方阵 dao ' + q.stem); return }
    if (/小红|小丽/.test(q.stem) && /他/.test(q.stem)) bad('方阵 小红小丽要写她 ' + q.stem)
    if (a !== q.answer) bad('方阵 shizi ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('fangzhen', 'wai', function (q) {
    var n = nums(q.stem), a, k
    if (q.theme === 'quan') a = ring(n[0], n[0])
    else if (q.theme === 'chang') a = ring(n[1], n[0])
    else { for (k = 2; ring(k, k) < n[0]; k++); if (ring(k, k) !== n[0]) bad('方阵 wai 不整 ' + q.stem); a = q.theme === 'dao' ? k : q.theme === 'zong' ? k * k : k * k - n[0] }
    if (a !== q.answer) bad('方阵 wai ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('fangzhen', 'jia', function (q) {
    var n = nums(q.stem), a, k
    if (q.theme === 'jia') a = (n[0] + 1) * (n[0] + 1) - n[0] * n[1]
    if (q.theme === 'jian') a = n[0] * n[1] - (n[0] - 1) * (n[0] - 1)
    if (q.theme === 'dao') { for (k = 1; (k + 1) * (k + 1) - k * k < n[0]; k++); a = k * k }
    if (q.theme === 'que') { var hit = []; for (var T = 1; T < 150; T++) for (k = 1; k < 12; k++) if (T - k * k === n[0] && (k + 1) * (k + 1) - T === n[2]) hit.push(T); if (hit.length !== 1) bad('方阵 que 不唯一 ' + q.stem); a = hit[0] }
    if (a !== q.answer) bad('方阵 jia ' + q.stem + q.answer + ' 应 ' + a)
  })
}

/* 二上 29 沏茶和烙饼：小事的先后全排一遍，按分钟走；烙饼从 0 开始一锅一锅搜 */
function checkTongchou() {
  function perms(a) { return a.length < 2 ? [a] : a.reduce(function (o, x, i) { return o.concat(perms(a.slice(0, i).concat(a.slice(i + 1))).map(function (p) { return [x].concat(p) })) }, []) }
  /* 手做的事按顺序做：0 = 开机器前要做的 pre，-1 = 最后的 after，其余小事 */
  function best(pre, w, aft, sm) {
    var hand = sm.map(function (t, i) { return i }).concat(['P', 'A']), m = 1e9
    perms(hand).forEach(function (o) {
      if (o[o.length - 1] !== 'A' || o.indexOf('P') > o.indexOf('A')) return
      var t = 0, ready = 1e9
      o.forEach(function (x) { if (x === 'P') { t += pre; ready = t + w } else if (x === 'A') t = Math.max(t, ready) + aft; else t += sm[x] })
      m = Math.min(m, t)
    })
    return m
  }
  each('tongchou', 'tea', function (q) {
    var k = q.key.split(':'), h = k[1].split(',').map(Number), sm = k[2].split(',').map(Number), a = best(h[1], h[2], h[3], sm), all = h[1] + h[2] + h[3] + sm.reduce(function (x, y) { return x + y }, 0), n = nums(q.stem)
    if (n.reduce(function (x, y) { return x + y }, 0) !== all) bad('统筹 tea 题面的数和 key 不一样 ' + q.stem)
    if ((q.theme === 'sheng' ? all - a : a) !== q.answer) bad('统筹 tea ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('tongchou', 'lian', function (q) {
    var n = nums(q.stem), a
    if (q.theme === 'liang') { a = best(0, n[0], n[1], [n[2], n[3]]); if (a !== q.answer) bad('统筹 lian ' + q.stem + q.answer + ' 应 ' + a) } else {
      var T = best(n[0], n[1], n[4], [n[2], n[3]]) + n[5], at = n[6] * 60 + (n[7] || 0), m = String(q.answer).match(/(\d+) 时(?: (\d+) 分)?/)
      if (+m[1] * 60 + +(m[2] || 0) + T !== at) bad('统筹 wan ' + q.stem + q.answer)
    }
  })
  /* 一锅 k 张，每张剩几面：状态排序后广搜 */
  var memo = {}
  function pan(n, k) {
    var key = n + ',' + k; if (memo[key]) return memo[key]
    var lay = [new Array(n).fill(2).join('')], c = 0
    while (!lay.some(function (x) { return !/[12]/.test(x) })) {
      c++; var nx = {}
      lay.forEach(function (x) { for (var m = 1; m < 1 << n; m++) { var u = x.split('').map(Number), p = 0, ok = true; for (var i = 0; i < n; i++) if (m >> i & 1) { p++; if (!u[i]) ok = false; u[i]-- } if (ok && p <= k) nx[u.sort().join('')] = 1 } })
      lay = Object.keys(nx)
    }
    return memo[key] = c
  }
  each('tongchou', 'pan', function (q) {
    var n = nums(q.stem), a
    if (q.theme === 'dao') { var t = n[2] / n[1]; a = 0; while (pan(a + 1, n[0]) <= t) a++ } else if (q.theme === 'guo') a = pan(n[1], n[0]); else a = pan(n[2], n[0]) * n[1]
    if (a !== q.answer) bad('统筹 pan ' + q.stem + q.answer + ' 应 ' + a)
  })
}

/* 二上 30 排队和过河：排队全排列；过河按状态搜最短时间 */
function checkTongchou2() {
  function perms(a) { return a.length < 2 ? [a] : a.reduce(function (o, x, i) { return o.concat(perms(a.slice(0, i).concat(a.slice(i + 1))).map(function (p) { return [x].concat(p) })) }, []) }
  function tot(p) { var t = 0, s = 0; p.forEach(function (x) { t += x; s += t }); return s }
  each('tongchou2', 'shui', function (q) {
    var T = q.key.split(':')[2].match(/\d+/g).map(Number), n = nums(q.stem), P = perms(T), a, v = P.map(tot), sm = T.reduce(function (x, y) { return x + y }, 0)
    if (n[0] !== T.length || T.some(function (x, i) { return n[i + 1] !== x })) bad('排队 题面的数不对 ' + q.stem)
    if (q.theme === 'he') a = Math.min.apply(null, v)
    if (q.theme === 'deng') a = Math.min.apply(null, v) - sm
    if (q.theme === 'cha') a = Math.max.apply(null, v) - Math.min.apply(null, v)
    if (q.theme === 'liang') a = Math.min.apply(null, P.reduce(function (o, p) { return o.concat([0, 1, 2, 3, 4].map(function (c) { return tot(p.slice(0, c)) + tot(p.slice(c)) })) }, []))
    if (a !== q.answer) bad('排队 shui ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('tongchou2', 'qiao', function (q) {
    var T = q.key.split(':')[2].split(',').map(Number), n = T.length, full = (1 << n) - 1, D = {}, todo = [[0, full, 0]], st = nums(q.stem).slice(-n)
    if (st.join() !== T.join()) bad('过河 题面的数不对 ' + q.stem)
    while (todo.length) { /* 边界：[时间, 还在这边的人, 船在哪边] */
      todo.sort(function (x, y) { return y[0] - x[0] })
      var c = todo.pop(), k = c[1] + ',' + c[2]; if (D[k] !== undefined) continue; D[k] = c[0]
      var side = c[2] ? full & ~c[1] : c[1]
      for (var i = 0; i < n; i++) for (var j = i; j < n; j++) if (side >> i & 1 && side >> j & 1) { if (c[2] && q.key.indexOf('niu') === 0 && i !== j) continue; todo.push([c[0] + Math.max(T[i], T[j]), c[1] ^ (1 << i | 1 << j), 1 - c[2]]) }
    }
    if (D['0,1'] !== q.answer) bad('过河 qiao ' + q.stem + q.answer + ' 应 ' + D['0,1'])
  })
  each('tongchou2', 'chuan', function (q) {
    var n = nums(q.stem), t = q.theme
    function trips(p, k) { var c = 0; while (p > 0) { c++; p -= Math.min(p, k); if (p > 0) p++ } return c }
    var a
    if (t === 'qu') a = trips(n[0], n[2])
    if (t === 'fen') a = (2 * trips(n[0], n[2]) - 1) * n[4]
    if (t === 'dao') { a = 1; while (trips(a + 1, n[1]) <= n[3]) a++ }
    if (t === 'bu') { a = n[0]; for (var i = 0; i < n[4]; i++) a = a - n[2] + 1 }
    if (a !== q.answer) bad('过河 chuan ' + q.stem + q.answer + ' 应 ' + a)
  })
}

function checkSupply() {
  A.topicList.forEach(function (t) {
    DIFFS.forEach(function (d) {
      var r5 = U.withSeed(7, function () { return t.generate(defaults(t, d, U.GROUP)) })
      if (r5.shortfall) bad(t.no + ' ' + t.name + ' ' + d + '：默认勾选连一组 5 道都出不满')
      var r10 = U.withSeed(7, function () { return t.generate(defaults(t, d, 10)) })
      if (r10.shortfall) thinTopics.push(t.no + t.name + ' ' + d + ' 只有 ' + r10.questions.length + ' 道')
    })
  })
}

/* 02 第几个和摆数：从题干（stemHTML 里的图、卡片）独立重算，不调生成器里的函数 */
function checkDijige() {
  if (!A.topics.dijige) return
  /* 图形一排：按出现顺序读出 circle / rect / 空心 polygon（三角形）/ 实心 polygon（★） */
  function readRow(html) {
    var svg = html.slice(html.indexOf('<svg'))
    var re = /<(circle|rect|polygon)[^>]*?(fill="[^"]*")/g, m, row = []
    while ((m = re.exec(svg))) row.push(m[1] === 'circle' ? 'o' : m[1] === 'rect' ? 's' : m[2] === 'fill="#000"' ? 'x' : 't')
    return row
  }
  var NAME = { o: '圆', t: '三角形', s: '正方形', x: '五角星' }
  each('dijige', 'nth', function (q, d) {
    var row = readRow(q.stemHTML)
    var n = row.length
    var lim = { L1: [6, 8], L2: [8, 10], L3: [10, 12] }[d]
    if (n < lim[0] || n > lim[1]) bad('02 数第几个图形个数不对（' + d + '）：' + n)
    var star = row.indexOf('x')
    if (star < 0 || row.lastIndexOf('x') !== star) bad('02 数第几个 ★ 不是正好一个：' + q.key)
    var m = /(从左数|从右数|倒数)第 (\d+) 个是什么图形/.exec(q.stem)
    if (m) {
      var k = +m[2]
      var idx = m[1] === '从左数' ? k - 1 : n - k
      if (q.answer !== NAME[row[idx]]) bad('02 第 k 个是什么图形答案错：' + q.stem + ' 给的 ' + q.answer)
      if (row[n - k] === row[k - 1] && k - 1 === n - k) bad('02 从两边数是同一个：' + q.key)
      return
    }
    var want = /从左数/.test(q.stem) ? star + 1 : n - star
    if (q.answer !== want) bad('02 ★ 第几个答案错：' + q.stem + ' 给的 ' + q.answer + ' 应为 ' + want)
    if (q.answer < 3) bad('02 ★ 第几个答案太小（一眼看出）：' + q.key)
  })
  each('dijige', 'qian', function (q, d) {
    var m = /有一串数：(.+?)。(从左数|从右数|倒数)(前|第) (\d+) 个数(的和)?是几/.exec(q.stem)
    if (!m) return bad('02 第几个和前几个题干读不出：' + q.stem)
    var list = m[1].split('，').map(Number)
    var k = +m[4]
    if (new Set(list).size !== list.length) bad('02 一串数有重复：' + q.stem)
    var right = m[2] !== '从左数'
    var seg = right ? list.slice(list.length - k) : list.slice(0, k)
    var want = m[3] === '前' ? seg.reduce(function (a, b) { return a + b }, 0) : (right ? list[list.length - k] : list[k - 1])
    if (q.answer !== want) bad('02 第几个和前几个答案错：' + q.stem + ' 给的 ' + q.answer + ' 应为 ' + want)
    if (q.answer > { L1: 20, L2: 50, L3: 100 }[d]) bad('02 前几个的和超出这一档：' + q.stem)
  })
  /* 卡片题：自己把所有摆法枚举一遍 */
  function readCards(html) {
    return (html.slice(html.indexOf('<svg')).match(/>(\d)<\/text>/g) || []).map(function (x) { return +x.replace(/\D/g, '') })
  }
  function nums2(cards, len) {
    var out = []
    function go(used, str) {
      if (str && (!len || str.length === len) && !(str[0] === '0')) out.push(+str)
      if (len && str.length === len) return
      cards.forEach(function (c, i) { if (!used[i]) { used[i] = 1; go(used, str + c); used[i] = 0 } })
    }
    go([], '')
    return out
  }
  each('dijige', 'two', function (q, d) {
    var c = readCards(q.stemHTML)
    if (c.length < 3 || new Set(c).size !== c.length) bad('02 摆两位数卡片不对：' + q.key)
    if (d !== 'L3' && c.indexOf(0) >= 0) bad('02 摆两位数 ' + d + ' 出了 0：' + q.key)
    var all = nums2(c, 2)
    var want = /最大/.test(q.stem) ? Math.max.apply(null, all) : Math.min.apply(null, all)
    if (q.answer !== want) bad('02 摆两位数答案错：' + q.stem + c + ' 给的 ' + q.answer + ' 应为 ' + want)
  })
  each('dijige', 'all', function (q, d) {
    var c = readCards(q.stemHTML)
    if (c.length !== 3) bad('02 摆数卡片不是三张：' + q.key)
    var len = /三位数/.test(q.stem) ? 3 : 0
    if (!len && /最小/.test(q.stem) && c.indexOf(0) >= 0) bad('02 有 0 还问最小的数：' + q.key)
    var all = nums2(c, len)
    var want = /最大/.test(q.stem) ? Math.max.apply(null, all) : Math.min.apply(null, all)
    if (q.answer !== want) bad('02 摆数答案错：' + q.stem + c + ' 给的 ' + q.answer + ' 应为 ' + want)
  })
  /* 讲解页拓展想一想：0、6、2 最小三位数 */
  var th = nums2([0, 6, 2], 3)
  if (Math.min.apply(null, th) !== 206 || A.topics.dijige.lesson.think.a.indexOf('206') < 0) bad('02 拓展想一想答案不是 206')
}

/* 04 加减法应用：从题干独立重算（不调生成器里的函数） */
function checkJiajian() {
  if (!A.topics.jiajian) return
  var TOP = { L1: 20, L2: 50, L3: 100 }
  each('jiajian', 'part', function (q, d) {
    var n = nums(q.stem)
    var want = /一共有几/.test(q.stem) ? n[0] + n[1] : n[0] - n[1]
    if (q.answer !== want) bad('04 部分和整体答案错：' + q.stem + ' 给的 ' + q.answer)
    if (Math.max.apply(null, n.concat(want)) > TOP[d]) bad('04 部分和整体超出这一档：' + q.stem)
    if (Math.min(n[1], want) < 2) bad('04 部分和整体有一部分太小：' + q.stem)
  })
  each('jiajian', 'bian', function (q, d) {
    if (/原来有 \d+ \S+?和 \d+/.test(q.stem)) {
      /* 两种东西：原来 x 个 X 和 y 个 Y，来了 c 个 K1，又走了 g 个 K2 */
      var m = /原来有 (\d+) (\S)(\S+?)和 (\d+) \S(\S+?)。后来\S+?了 (\d+) \S(\S+?)，又\S+?了 (\d+) \S(\S+?)。(.+)$/.exec(q.stem)
      if (!m) return bad('04 两种东西题干读不出：' + q.stem)
      var cnt = {}; cnt[m[3]] = +m[1]; cnt[m[5]] = +m[4]
      var orig = +m[1] + +m[4]
      cnt[m[7]] += +m[6]; cnt[m[9]] -= +m[8]
      if (m[7] === m[9]) bad('04 两种东西来的和走的是同一种：' + q.stem)
      var ask = m[10], want
      if (/原来一共/.test(ask)) want = orig
      else if (/现在一共/.test(ask)) want = cnt[m[3]] + cnt[m[5]]
      else want = cnt[/现在有几\S(\S+?)？/.exec(ask)[1]]
      if (q.answer !== want) bad('04 两种东西答案错：' + q.stem + ' 给的 ' + q.answer + ' 应为 ' + want)
      if (cnt[m[3]] < 1 || cnt[m[5]] < 1) bad('04 两种东西减成 0 以下：' + q.stem)
      return
    }
    var mm = /原来有 (\d+) /.exec(q.stem)
    var cur = +mm[1], re = /(来了|进了|上来了|走了|掉了|下去了) (\d+) /g, x, k = 0
    while ((x = re.exec(q.stem))) {
      cur += /走了|掉了|下去了/.test(x[1]) ? -x[2] : +x[2]
      k++
      if (cur < 1 || cur > TOP[d]) bad('04 变多变少中间出界：' + q.stem)
    }
    if (k < 2) bad('04 变多变少不到两步：' + q.stem)
    if (q.answer !== cur) bad('04 变多变少答案错：' + q.stem + ' 给的 ' + q.answer + ' 应为 ' + cur)
  })
  each('jiajian', 'cmp', function (q, d) {
    /* 找出「谁比谁多 / 少 d」，把「我」换成说话的人 */
    var st = q.stem.replace(/([^，。\s]+?)说：「(.*?)」/, function (all, who, said) { return said.replace(/我/g, who) })
    var m = /有 (\d+) \S/.exec(st), a = +m[1]
    var ask = /([^，。」\s]+?)有几\S？$/.exec(st)[1]
    var c = /([^，。「」]+?)比([^，。「」]+?)(多|少) (\d+) /.exec(st)
    if (!c) return bad('04 比多比少题干读不出：' + q.stem)
    var X = c[1], Y = c[2], dd = +c[4]
    var big = c[3] === '多' ? X : Y
    var want = big === ask ? a + dd : a - dd
    if (q.answer !== want) bad('04 比多比少答案错：' + q.stem + ' 给的 ' + q.answer + ' 应为 ' + want)
    if ([X, Y].indexOf(ask) < 0) bad('04 比多比少问的不是比的两个之一：' + q.stem)
    if (Math.max(a, want) > TOP[d] || want < 1) bad('04 比多比少超出这一档：' + q.stem)
    if (d === 'L1' && big !== ask && X !== ask) bad('04 入门出了反着说：' + q.stem)
  })
  each('jiajian', 'age', function (q, d) {
    var lines = (q.stemHTML.match(/<div>([^<]+)<\/div>/g) || []).map(function (x) { return x.replace(/<\/?div>/g, '') })
    var n = { L1: 4, L2: 5, L3: 6 }[d]
    if (lines.length !== n) bad('04 年龄接力只数到 ' + lines.length + ' 句：' + q.key)
    var age = {}, rel = [], rev = 0
    lines.forEach(function (l) {
      var m
      if ((m = /^(\S+?)：「我 (\d+) 岁。」$/.exec(l))) age[m[1]] = +m[2]
      else if ((m = /^(\S+?)：「我比(\S+?)(大|小) (\d+) 岁。」$/.exec(l))) rel.push([m[1], m[2], m[3] === '大' ? +m[4] : -m[4]])
      else if ((m = /^(\S+?)：「(\S+?)比我(大|小) (\d+) 岁。」$/.exec(l))) { rel.push([m[1], m[2], m[3] === '大' ? -m[4] : +m[4]]); rev++ }
      else bad('04 年龄接力读不出：' + l)
    })
    for (var g = 0; g < 10; g++) rel.forEach(function (r) { if (age[r[1]] != null && age[r[0]] == null) age[r[0]] = age[r[1]] + r[2] })
    var names = Object.keys(age)
    if (names.length !== n) return bad('04 年龄接力推不完：' + q.key)
    var vals = names.map(function (k) { return age[k] })
    if (Math.max.apply(null, vals) > 20) bad('04 小动物年龄太大：' + q.key)
    if (new Set(vals).size !== n) bad('04 年龄接力有同岁的：' + q.key)
    if (Math.min.apply(null, vals) < 1) bad('04 年龄接力出了 0 岁以下：' + q.key)
    var want = names.sort(function (x, y) { return age[y] - age[x] }).join(' > ')
    if (q.answer !== want) bad('04 年龄接力答案错：' + q.key + ' 给的 ' + q.answer + ' 应为 ' + want)
    if (d === 'L3' && rev !== 1) bad('04 挑战档要有一句反着说：' + q.key)
    if (d !== 'L3' && rev) bad('04 入门 / 提高出了反着说：' + q.key)
  })
  /* 拓展想一想：小熊 10，小猴 8，小兔 11 → 小兔最大 */
  if (A.topics.jiajian.lesson.think.a.indexOf('小兔最大') < 0) bad('04 拓展想一想答案不是小兔')
}

/* 数列找规律（补充）：三串数、图形里的数，从 key 独立重算；另一种看法说得通的题不许出 */
function checkXuliebc() {
  if (!A.topics.xuliebc) return
  function ar(a) { for (var i = 2; i < a.length; i++) if (a[i] - a[i - 1] !== a[1] - a[0]) return false; return true }
  function ev(a, k, r) { var o = []; for (var i = r; i < a.length; i += k) o.push(a[i]); return o }
  each('xuliebc', 'sanchong', function (q, d) {
    var f = q.key.split(':'), t = f[1].split(',').map(Number), b = +f[2]
    if (![0, 1, 2].every(function (g) { return ar(ev(t, 3, g)) })) bad('数列补充 三串不是各自等差：' + q.key)
    if (q.answer !== t[b]) bad('数列补充 三串答案错：' + q.key)
    var dd = []; for (var i = 1; i < t.length; i++) dd.push(t[i] - t[i - 1])
    if (ar(t) || ar(dd) || (ar(ev(t, 2, 0)) && ar(ev(t, 2, 1)))) bad('数列补充 三串题用别的看法也说得通：' + q.key)
    if (t.some(function (x) { return x < 0 || x > U.diff({ difficulty: d }).numMax })) bad('数列补充 三串数超范围：' + q.key)
    var shown = (q.stem.match(/\d+|（　）/g) || [])
    if (shown.length !== t.length || shown[b] !== '（　）') bad('数列补充 三串题干和 key 对不上：' + q.stem)
    if (ev(t, 3, b % 3).every(function (x) { return x === t[b] }) && ev(t, 3, b % 3).length < 3) bad('数列补充 空挖在太短的串：' + q.key)
  })
  function figs(str) { return str.split(',').map(function (x) { return x.split('-').map(Number) }) }
  each('xuliebc', 'tuxin', function (q) {
    var f = q.key.split(':'), op = f[1], F = figs(f[2]), fi = +f[3][0], pos = f[3][1]
    var keys = op === 'sum3' ? ['t', 'l', 'b', 'r'] : ['t', 'l', 'r']
    F.forEach(function (x) {
      var ok = op === 'sum' ? x[0] === x[1] + x[2] : op === 'diff' ? x[0] === x[1] - x[2] : x[0] === x[1] + x[2] + x[3]
      if (!ok || x.some(function (v) { return v < 1 })) bad('数列补充 图里算一算有个图不合规律：' + q.key)
    })
    var pi = keys.indexOf(pos)
    if (q.answer !== F[fi][pi]) bad('数列补充 图里算一算答案错：' + q.key)
    if (ar(F.filter(function (_, i) { return i !== fi }).map(function (x) { return x[pi] }))) bad('数列补充 图里算一算按位置看也说得通：' + q.key)
    if ((q.stemHTML.match(/>\?</g) || []).length !== 1) bad('数列补充 图里算一算问号不是一个：' + q.key)
  })
  each('xuliebc', 'weizhi', function (q) {
    var f = q.key.split(':'), F = figs(f[1]), fi = +f[2][0], pi = ['t', 'l', 'r'].indexOf(f[2][1])
    ;[0, 1, 2].forEach(function (k) { if (!ar(F.map(function (x) { return x[k] }))) bad('数列补充 位置不是等差：' + q.key) })
    if (q.answer !== F[fi][pi]) bad('数列补充 位置答案错：' + q.key)
    var vis = F.filter(function (_, i) { return i !== fi })
    var rules = [function (x) { return x[0] === x[1] + x[2] }, function (x) { return x[0] === x[1] - x[2] }, function (x) { return x[0] === x[2] - x[1] }, function (x) { return x[1] === x[0] + x[2] }, function (x) { return x[2] === x[0] + x[1] }]
    if (rules.some(function (r) { return vis.every(r) })) bad('数列补充 位置题在一个图里也算得出：' + q.key)
  })
}

/* 图形找规律（补充）：转一转 / 缺谁填谁 / 叠一叠，从 key 重算，再量题干 SVG 里的角度 */
function checkTuxingbc() {
  if (!A.topics.tuxingbc) return
  each('tuxingbc', 'rotate', function (q) {
    var f = q.key.split(':'), p = f[1].split(','), N = +p[1], k0 = +p[2], st = +p[3], n = +p[4]
    var opts = f[2].split('-').map(Number)
    var right = (((k0 + n * st) % N) + N) % N
    if (q.answer !== opts.indexOf(right) + 1 || opts.indexOf(right) < 0) bad('图形补充 转一转答案错：' + q.key)
    if (new Set(opts).size !== 4) bad('图形补充 转一转选项重复：' + q.key)
    var angs = (q.stemHTML.match(/rotate\(([\d.]+) 20 20\)/g) || []).map(function (x) { return +x.match(/[\d.]+/)[0] })
    var want = []
    for (var i = 0; i < n; i++) want.push(((((k0 + i * st) % N) + N) % N) * 360 / N)
    opts.forEach(function (k) { want.push(k * 360 / N) })
    if (angs.join(',') !== want.join(',')) bad('图形补充 转一转画的角度和 key 不一致：' + q.key + ' 画了 ' + angs.join(','))
    if (n < 3) bad('图形补充 转一转给的图太少：' + q.key)
  })
  var CH = { o: '○', t: '△', s: '□', d: '◇', b: '●', x: '×' }
  each('tuxingbc', 'latin', function (q) {
    var f = q.key.split(':'), rows = f[1].split(','), br = +f[2][0], bc = +f[2][1]
    var set = rows[0].split('').sort().join('')
    rows.forEach(function (r, i) {
      if (r.split('').sort().join('') !== set) bad('图形补充 缺谁填谁有一行不齐：' + q.key)
      var col = rows.map(function (x) { return x[i] }).sort().join('')
      if (col !== set) bad('图形补充 缺谁填谁有一列不齐：' + q.key)
    })
    if (br < 1) bad('图形补充 缺谁填谁空在第一行：' + q.key)
    if (q.answer !== CH[rows[br][bc]]) bad('图形补充 缺谁填谁答案错：' + q.key)
  })
  each('tuxingbc', 'overlay', function (q) {
    var f = q.key.split(':'), rows = f[1].split(',').map(function (r) { return r.split('-').map(Number) }), br = +f[2][0], bc = +f[2][1], opts = f[3].split('-').map(Number)
    rows.forEach(function (r) { if ((r[0] & r[1]) || (r[0] | r[1]) !== r[2] || !r[0] || !r[1]) bad('图形补充 叠一叠有一行叠不对：' + q.key) })
    var right = rows[br][bc]
    if (opts.filter(function (m) { return m === right }).length !== 1 || q.answer !== opts.indexOf(right) + 1) bad('图形补充 叠一叠答案错：' + q.key)
    if (new Set(opts).size !== 4) bad('图形补充 叠一叠选项重复：' + q.key)
  })
}

/* 等量代换：从题干读出每句「1 大的 和 r 小的」，给最小的定重量 1，两边称一称，不看出题器怎么算 */
function checkDengliang() {
  var CAP = { L1: 12, L2: 20, L3: 30 }
  ;['one', 'two'].forEach(function (vid) {
    each('dengliang', vid, function (q, d) {
      var parts = q.stem.split('。'), w = {}, facts = []
      function th(s) { var m = /^(\d+) (.+)$/.exec(s.trim()); return m && [+m[1], m[2]] }
      parts[0].split('，').forEach(function (f) {
        var m = /^(.+?)和 (\d+ .+?)(一样重|一样多|可以互相换)$/.exec(f), x = m && th(m[1]), y = m && th(m[2])
        if (!x || !y) return bad('等量代换 题干读不出：' + q.stem)
        facts.push([x, y])
      })
      if (facts.length !== (vid === 'one' ? 1 : 2)) return bad('等量代换 ' + vid + ' 句数不对：' + q.stem)
      w[facts[facts.length - 1][1][1]] = 1
      for (var i = facts.length - 1; i >= 0; i--) w[facts[i][0][1]] = facts[i][1][0] * w[facts[i][1][1]] / facts[i][0][0]
      var a = /^(\d+) (.+?)(和|能换)几(.+?)(一样重|一样多)?？$/.exec(parts[1])
      if (!a || w[a[2]] == null || w[a[4]] == null) return bad('等量代换 问句读不出：' + q.stem)
      if (+a[1] * w[a[2]] !== q.answer * w[a[4]]) bad('等量代换 两边不一样重：' + q.stem + ' 给的 ' + q.answer)
      if (vid === 'two' && facts.some(function (f) { return [f[0][1], f[1][1]].indexOf(a[2]) >= 0 && [f[0][1], f[1][1]].indexOf(a[4]) >= 0 })) bad('等量代换 两层的题一句话就能换：' + q.stem)
      if (Math.max(+a[1], q.answer) > CAP[d] || q.answer < 2) bad('等量代换 超范围：' + d + ' ' + q.stem)
      if (/[×÷]/.test(JSON.stringify(q.solution))) bad('等量代换 解析写了乘除号：' + q.key)
      /* 图：圆圈数 = 组数 × 每组几个（两层的只画 1 个大的） */
      var k = q.key.split(':')[2].split(',').map(Number)
      if ((q.diagramHTML.match(/<circle/g) || []).length !== k[0] * k[1]) bad('等量代换 图里圆圈数不对：' + q.key)
    })
  })
}

/* 趣味陷阱题：从题干读数，按事情真算一遍（年龄一年一年过、分东西一轮一轮发、蜡烛一支一支看） */
function checkXianjing() {
  var CAP = { L1: 20, L2: 30, L3: 50 }
  each('xianjing', 'extra', function (q, d) {
    var s = q.stem, m, want
    if ((m = /^树上有 (\d+) 只小鸟，树下有 (\d+) 只小鸡。又有 (\d+) 只小鸟飞到树上，现在树上有几只小鸟？$/.exec(s))) want = +m[1] + +m[3]
    else if ((m = /^书架上有 (\d+) 本故事书和 (\d+) 本画册，借走了 (\d+) 本故事书。书架上还剩几本故事书？$/.exec(s))) want = m[1] - m[3]
    else if ((m = /^(\S+?)有 (\d+) 颗糖，(\S+?)有 (\d+) 颗糖。(\S+?)吃了 (\d+) 颗，(\S+?)还剩几颗糖？$/.exec(s))) { if (m[1] !== m[5] || m[5] !== m[7] || m[1] === m[3]) bad('陷阱 糖的主人不对：' + s); want = m[2] - m[6] }
    else if ((m = /^(\d+) 个男生和 (\d+) 个女生一起跳绳，每人跳了 (\d+) 下。一共有几个小朋友在跳绳？$/.exec(s))) want = +m[1] + +m[2]
    else if ((m = /^(\d+) 路公交车上有 (\d+) 个乘客，到站下去 (\d+) 个，又上来 (\d+) 个。现在车上有几个乘客？$/.exec(s))) want = m[2] - m[3] + +m[4]
    else if ((m = /^\S+?今年 \d+ 岁，有 (\d+) 张卡片；\S+?今年 \d+ 岁，有 (\d+) 张卡片。两人一共有几张卡片？$/.exec(s))) want = +m[1] + +m[2]
    else return bad('陷阱 捣乱的数 题干读不出：' + s)
    if (q.answer !== want || want < 2 || Math.max.apply(null, nums(s).concat(want)) > CAP[d]) bad('陷阱 捣乱的数 答案或范围错：' + d + ' ' + s + ' 给的 ' + q.answer + ' 应为 ' + want)
  })
  each('xianjing', 'age', function (q) {
    var m = /^今年(\S+?) (\d+) 岁，(\S+?) (\d+) 岁。(.+)$/.exec(q.stem)
    if (!m) return bad('陷阱 年龄题干读不出：' + q.stem)
    var a = +m[2], b = +m[4], r = m[5], t, i
    if (/哥哥|妹妹/.test(q.stem)) bad('陷阱 年龄用了自带大小的称呼：' + q.stem)
    if ((t = /^(\d+) 年以(后|前)，/.exec(r))) {
      for (i = 0; i < +t[1]; i++) { a += t[2] === '后' ? 1 : -1; b += t[2] === '后' ? 1 : -1 }
      if (b < 1 || q.answer !== a - b || r.indexOf(m[1] + '比' + m[3] + '大几岁？') < 0) bad('陷阱 年龄差答案错：' + q.stem + ' 给的 ' + q.answer)
    } else if ((t = /^等(\S+?) (\d+) 岁的时候，(\S+?)几岁？$/.exec(r)) && t[1] === m[3] && t[3] === m[1]) {
      while (b < +t[2]) { a++; b++ }
      if (b !== +t[2] || q.answer !== a) bad('陷阱 等到几岁答案错：' + q.stem + ' 给的 ' + q.answer)
    } else bad('陷阱 年龄问句读不出：' + q.stem)
  })
  each('xianjing', 'share', function (q, d) {
    var s = q.stem, m = / (\d+) 个好朋友/.exec(s), P = m ? +m[1] : /爸爸、妈妈/.test(s) ? 2 : 0, all
    if (!P) return bad('陷阱 分东西人数读不出：' + s)
    if (!/自己一.也没留/.test(s)) P++ // 自己也在分
    if ((m = /每人吃 (\d+) /.exec(s))) { all = 0; for (var i = 0; i < P; i++) all += +m[1]; if (q.answer !== all) bad('陷阱 要准备几个答案错：' + s + ' 给的 ' + q.answer) }
    else {
      m = /(?:一起分|把) (\d+) /.exec(s); all = +m[1]
      var each1 = 0, left = all
      while (left >= P) { left -= P; each1++ }
      if (left || q.answer !== each1) bad('陷阱 分东西答案错：' + s + ' 给的 ' + q.answer)
    }
    if (all > { L1: 20, L2: 30, L3: 45 }[d]) bad('陷阱 分东西超范围：' + s)
  })
  each('xianjing', 'candle', function (q) {
    var n = nums(q.stem), lit = [], i
    for (i = 0; i < n[0]; i++) lit.push(true)
    n.slice(1).forEach(function (k) { for (var j = 0; j < lit.length && k; j++) if (lit[j]) { lit[j] = false; k-- } })
    var gone = lit.filter(function (x) { return x }).length
    if (!gone) bad('陷阱 蜡烛全吹灭了：' + q.stem)
    if (q.answer !== (/烧光了几支/.test(q.stem) ? gone : n[0] - gone)) bad('陷阱 蜡烛答案错：' + q.stem + ' 给的 ' + q.answer)
    /* 图：点着的火苗数、早上留下的（晚上 n 支 + 早上 吹灭的 实线，烧光的虚线） */
    if ((q.diagramHTML.match(/dasharray/g) || []).length !== gone) bad('陷阱 蜡烛图不对：' + q.key)
  })
}

/* 重叠问题：从题干读数。人：真排一份名单（先放两样都有的，再补只有一样的）数人头；纸条：一厘米一格铺上去数格子 */
function checkChongdie() {
  var CAP = { L1: 20, L2: 50, L3: 100 }
  function people(a, b, c) { var set = {}, i; for (i = 0; i < a; i++) set['p' + i] = 1; for (i = a - c; i < a - c + b; i++) set['p' + i] = 1; return Object.keys(set).length }
  function tape(lens, c) { var set = {}, at = 0; lens.forEach(function (l) { for (var i = 0; i < l; i++) set[at + i] = 1; at += l - c }); return Object.keys(set).length }
  function basic(q, d, total) {
    if (total > CAP[d]) bad('重叠 超范围：' + d + ' ' + q.stem)
    if (/[×÷]/.test(JSON.stringify(q.solution))) bad('重叠 解析写了乘除号：' + q.key)
  }
  function venn(q, a, b, c) {
    var t = (q.diagramHTML.match(/font-weight="bold">(\d+)</g) || []).map(function (x) { return +/>(\d+)</.exec(x)[1] })
    if (t.join() !== [a - c, c, b - c].join() || a <= c || b <= c || c < 2) bad('重叠 圈图三块不对：' + q.stem + ' 图 ' + t)
  }
  each('chongdie', 'both', function (q, d) {
    var m = /^(?:一群小朋友，每人至少[带会借]了?一样(?:水果|本领|书)：)?\S+的有 (\d+) 人，\S+的有 (\d+) 人，两样都\S+的有 (\d+) 人。(?:参加活动的|这群小朋友)一共有几人？$/.exec(q.stem)
    if (!m) return bad('重叠 题干读不出：' + q.stem)
    var a = +m[1], b = +m[2], c = +m[3], t = people(a, b, c)
    if (q.answer !== t) bad('重叠 一共几人答案错：' + q.stem + ' 给的 ' + q.answer)
    venn(q, a, b, c); basic(q, d, t)
  })
  each('chongdie', 'paper', function (q, d) {
    var m = /^两根纸条分别长 (\d+) 厘米和 (\d+) 厘米，.*重叠了 (\d+) 厘米。粘好后一共长多少厘米？$/.exec(q.stem), L, c
    if (m) { L = [+m[1], +m[2]]; c = +m[3] } else if ((m = /^三根纸条都长 (\d+) 厘米，.*每个粘的地方都重叠 (\d+) 厘米。粘好后一共长多少厘米？$/.exec(q.stem))) { L = [+m[1], +m[1], +m[1]]; c = +m[2]; if (d === 'L1') bad('重叠 入门出了三根纸条') } else return bad('重叠 纸条题干读不出：' + q.stem)
    if (L.some(function (l) { return l <= 2 * c })) bad('重叠 重叠得比纸条一半还多：' + q.stem)
    var t = tape(L, c)
    if (q.answer !== t) bad('重叠 纸条总长错：' + q.stem + ' 给的 ' + q.answer)
    if ((q.diagramHTML.match(/#bbb/g) || []).length !== L.length - 1) bad('重叠 纸条图粘的处数不对：' + q.key)
    basic(q, d, t)
  })
  each('chongdie', 'find', function (q, d) {
    var m = /的有 (\d+) 人，\S+的有 (\d+) 人，\S+一共只有 (\d+) 人。两样都\S+的有几人？$/.exec(q.stem), f = people
    var p = m ? null : /^两根纸条分别长 (\d+) 厘米和 (\d+) 厘米，.*一共长 (\d+) 厘米。中间重叠了几厘米？$/.exec(q.stem)
    if (p) { m = p; f = function (a, b, c) { return tape([a, b], c) } }
    if (!m) return bad('重叠 找重叠题干读不出：' + q.stem)
    var a = +m[1], b = +m[2], t = +m[3], ok = []
    for (var c = 0; c <= Math.min(a, b); c++) if (f(a, b, c) === t) ok.push(c)
    if (ok.length !== 1 || ok[0] !== q.answer) bad('重叠 找重叠答案错：' + q.stem + ' 给的 ' + q.answer + ' 应 ' + ok)
    if (!p) venn(q, a, b, q.answer)
    basic(q, d, t)
  })
}

/* 数字谜（基础）：从题干读算式，所有符号穷举，问的那个答案唯一；解析里的算式逐条验 */
function checkShuzimi() {
  ;['one', 'same', 'chain', 'pair'].forEach(function (vid) {
    each('shuzimi', vid, function (q, d) {
      var m = /^(.+)。([○△□]) 是几？$/.exec(q.stem)
      if (!m) return bad('数字谜基础 题干读不出：' + q.stem)
      var cap = { L1: 20, L2: 50, L3: 100 }[d]
      var eqs = m[1].split('，').map(function (e) { var h = e.split(' = '); return { t: h[0].split(' '), r: +h[1] } })
      var syms = ['○', '△', '□'].filter(function (c) { return eqs.some(function (e) { return e.t.indexOf(c) >= 0 }) })
      function val(e, v) { return e.t.reduce(function (a, k, i) { return i % 2 ? a : a + (e.t[i - 1] === '−' ? -1 : 1) * (k in v ? v[k] : +k) }, 0) }
      var ok = {}, n = 0, v = {}
      ;(function go(i) {
        if (i === syms.length) { if (eqs.every(function (e) { return val(e, v) === e.r })) { ok[v[m[2]]] = 1; n++ } return }
        for (var x = 0; x <= cap; x++) {
          v[syms[i]] = x
          /* 已经定下来的算式先查，剪枝 */
          var dead = eqs.some(function (e) { return e.t.every(function (k) { return '○△□'.indexOf(k) < 0 || syms.indexOf(k) <= i }) && val(e, v) !== e.r })
          if (!dead) go(i + 1)
        }
        delete v[syms[i]]
      })(0)
      if (n !== 1 || !ok[q.answer]) bad('数字谜基础 答案错或不唯一：' + q.stem + ' 给的 ' + q.answer + ' 应 ' + Object.keys(ok))
      if (eqs.some(function (e) { return e.r > cap })) bad('数字谜基础 超范围：' + d + ' ' + q.stem)
      /* 招和题要对得上：几条算式里只含一种符号 */
      var single = eqs.filter(function (e) { return syms.filter(function (c) { return e.t.indexOf(c) >= 0 }).length === 1 }).length
      if ((vid === 'pair' ? 0 : 1) !== single) bad('数字谜基础 题型和招对不上：' + q.stem)
      var sol = q.solution.map(function (t) { return t.text }).join('。'), re = /(\d+(?: [+−] \d+)+) = (\d+)/g, x
      while ((x = re.exec(sol))) if (val({ t: x[1].split(' ') }, {}) !== +x[2]) bad('数字谜基础 解析算错：' + x[0] + ' ' + q.stem)
      if (/[×÷]/.test(sol)) bad('数字谜基础 解析写了乘除号：' + q.key)
    })
  })
}

/* 数字谜（提高篇）：把题干里的算式当字符串，方框 0～9、符号 0～100 全部试一遍，恰好一种填法 */
function checkShuzimi2() {
  ;['digit', 'sub'].forEach(function (vid) {
    each('shuzimi2', vid, function (q) {
      var m = /：([\d□]{2}) ([+−]) ([\d□]{2}) = (\d{2})。两个 □ 各是几？$/.exec(q.stem), ok = []
      if (!m || (m[2] === '+') !== (vid === 'digit')) return bad('数字谜提高 题干读不出：' + q.stem)
      for (var x = 0; x < 10; x++) for (var y = 0; y < 10; y++) {
        var A = m[1].replace('□', x), B = m[3].replace('□', y)
        if (A[0] === '0' || B[0] === '0') continue
        if ((vid === 'digit' ? +A + +B : A - B) === +m[4]) ok.push(x + '、' + y)
      }
      if (ok.length !== 1 || ok[0] !== q.answer) bad('数字谜提高 答案错或不唯一：' + q.stem + ' 给的 ' + q.answer + ' 应 ' + ok)
      if (m[1].indexOf('□') === m[3].indexOf('□')) bad('数字谜提高 两个方框在同一列：' + q.stem)
      var sol = q.solution.map(function (t) { return t.text }).join(''), g = q.answer.split('、')
      var a = m[1].replace('□', g[0]), b = m[3].replace('□', g[1]), cross = vid === 'digit' ? +a[1] + +b[1] > 9 : +a[1] < +b[1]
      if (cross !== /1 是(进上来|借走)的/.test(sol)) bad('数字谜提高 进位借位讲错：' + q.stem + ' ' + sol)
    })
  })
  each('shuzimi2', 'three', function (q, d) {
    var p = q.stem.split('。'), eqs = p[0].split('，').map(function (e) { var h = e.split(' = '); return { l: h[0].split(' + '), r: +h[1] } })
    var syms = ['○', '△', '□'].filter(function (c) { return eqs.some(function (e) { return e.l.indexOf(c) >= 0 }) }), ask = p[1][0], ok = {}, n = 0
    var top = eqs[0].r
    for (var i = 0; i <= top; i++) for (var j = 0; i + j <= top; j++) {
      var v = {}; v[syms[0]] = i; v[syms[1]] = j; if (syms[2]) v[syms[2]] = top - i - j
      if (eqs.every(function (e) { return e.l.reduce(function (a, c) { return a + v[c] }, 0) === e.r })) { ok[v[ask]] = 1; n++ }
    }
    if (n !== 1 || !ok[q.answer]) bad('数字谜提高 符号答案错或不唯一：' + q.stem + ' 给的 ' + q.answer + ' 应 ' + Object.keys(ok))
    if (eqs.some(function (e) { return e.r > { L1: 20, L2: 50, L3: 100 }[d] })) bad('数字谜提高 符号超范围：' + d + ' ' + q.stem)
    if (/[×÷]/.test(JSON.stringify(q.solution))) bad('数字谜提高 解析写了乘除号：' + q.key)
  })
}

/* 等量代换（补充）：给每样东西定重量（最轻的那样算 1）独立重算 */
function checkDengliangbc() {
  if (!A.topics.dengliangbc) return
  function ints(k) { return k.split(':')[1].split(',').slice(1).map(Number) }
  each('dengliangbc', 'duo', function (q) {
    var kind = q.key.split(':')[1].split(',')[0], v = ints(q.key), want
    if (kind === 'one') { var a = v[0], b = v[1], c = v[2]; if (b % a) bad('等量补充 几个换几个除不尽：' + q.key); want = c * b / a }
    else { var m = v[0], a2 = v[1], b2 = v[2], k = v[3]; if (b2 % a2) bad('等量补充 几个换几个除不尽：' + q.key); var Y = 1, X = b2 / a2 * Y, Z = m * X; want = k * Z }
    if (q.answer !== want) bad('等量补充 几个换几个答案错：' + q.key + ' 给 ' + q.answer + ' 算出 ' + want)
  })
  each('dengliangbc', 'bu', function (q) {
    var v = q.key.split(':')[1].split(',').map(Number), m = v[0], a = v[1], b = v[2], have = v[3]
    var total = m * (b / a)
    if (b % a || q.answer !== total - have || q.answer < 1 || have < 1) bad('等量补充 还要放几个答案错：' + q.key)
  })
  each('dengliangbc', 'gong', function (q) {
    var v = q.key.split(':')[1].split(',').map(Number), n = v[0], p = v[1], qq = v[2], c = v[3]
    if (qq % p || p <= n || q.answer !== c * qq / p) bad('等量补充 都和同一样答案错：' + q.key)
  })
  each('dengliangbc', 'mix', function (q) {
    var p = q.key.split(':')[1].split(','), kind = p[0], v = p.slice(1).map(Number)
    var want = kind === 'add' ? v[0] + v[1] : v[3] * (v[0] * v[1] - v[2])
    if (q.answer !== want || want < 2) bad('等量补充 盘里两样答案错：' + q.key)
  })
}

/* 等量代换（进阶）：从 key 独立重算（分数重量 / 单价连乘 / 解两个天平；zui 枚举 1～9 的全部重量） */
function checkDengliangjj() {
  if (!A.topics.dengliangjj) return
  function pairs(t) { return t.split('.').map(function (x) { return x.split('-').map(Number) }) }
  each('dengliangjj', 'lian', function (q, d) {
    var k = q.key.split(':'), links = pairs(k[2]), kk = +k[3], nx = +k[4]
    /* 最后一样重 1，往前推：a 个 S[i] = b 个 S[i+1] → S[i] = b/a × S[i+1] */
    var w = 1
    for (var i = links.length - 1; i >= 0; i--) w = w * links[i][1] / links[i][0]
    var want = kk * w
    if (Math.abs(want - Math.round(want)) > 1e-9) return bad('等量进阶 凑一样多答案不是整数：' + q.key)
    if (q.answer !== Math.round(want)) bad('等量进阶 凑一样多答案错：' + q.key + ' 给 ' + q.answer + ' 应 ' + want)
    /* 不能是补充课「先变成 1 个」就做完的：至少有一层要凑 */
    var need = links.some(function (l, j) { return (l[0] > 1 && l[1] % l[0]) || (j + 1 < links.length && l[1] % links[j + 1][0]) })
    if (!need) bad('等量进阶 凑一样多没有要凑的：' + q.key)
    if (k[1] === 'cut' && (nx < 1 || (q.stem.match(/◆/g) || []).length !== 2)) bad('等量进阶 两边都有的东西没画对：' + q.stem)
    if (d === 'L1' && k[1] !== 'two1') bad('等量进阶 入门出了难的：' + q.key)
  })
  each('dengliangjj', 'qian', function (q, d) {
    var k = q.key.split(':'), want
    if (k[1] === 'lu') {
      var links = pairs(k[2]), r = +k[3], kk = +k[4], c = kk
      links.forEach(function (l) { c = c * l[1] / l[0] })
      want = c * r
      if (Math.abs(c - Math.round(c)) > 1e-9) bad('等量进阶 换成钱个数不是整数：' + q.key)
    } else {
      var v = k[2].split('-').map(Number), x = v[0], a = v[1], y = v[2], b = v[3]
      want = +k[3] * (x / a) / (y / b)
      if (x % a === 0 || y % b === 0) bad('等量进阶 钱凑一样多单价是整数，用不着凑：' + q.key)
      if (d === 'L1') bad('等量进阶 入门出了钱凑一样多：' + q.key)
    }
    if (Math.abs(q.answer - want) > 1e-9) bad('等量进阶 换成钱答案错：' + q.key + ' 给 ' + q.answer + ' 应 ' + want)
  })
  each('dengliangjj', 'chai', function (q, d) {
    var k = q.key.split(':'), c = k[2].split('.').map(function (x) { return x.split('-').map(Number) })
    /* 两个天平：左 − 右 = 0，Z 当 1，解 X、Y */
    function row(L, Rr) { return [L[0] - Rr[0], L[1] - Rr[1], Rr[2] - L[2]] }
    var e1 = row(c[0], c[1]), e2 = row(c[2], c[3])
    var det = e1[0] * e2[1] - e1[1] * e2[0]
    if (!det) return bad('等量进阶 拆一块两个天平推不出唯一答案：' + q.key)
    var X = (e1[2] * e2[1] - e1[1] * e2[2]) / det, Y = (e1[0] * e2[2] - e1[2] * e2[0]) / det
    if (X <= 0 || Y <= 0) bad('等量进阶 拆一块重量不是正的：' + q.key)
    var T = c[4], want = T[0] * X + T[1] * Y + T[2]
    if (Math.abs(q.answer - want) > 1e-9) bad('等量进阶 拆一块答案错：' + q.key + ' 给 ' + q.answer + ' 应 ' + want)
    /* 要的那一堆不能就是某个天平的一边 */
    if ([c[0], c[2]].some(function (s) { return s.join() === T.join() })) bad('等量进阶 拆一块要的就是现成的一边：' + q.key)
  })
  each('dengliangjj', 'zui', function (q, d) {
    var k = q.key.split(':'), names = k[1].split('/'), n = names.length, ask = k[3]
    var sc = k[2].split(',').map(function (t) {
      var m = t.match(/^([\d+]+)([<>])([\d+]+)$/)
      return { L: m[1].split('+').map(Number), R: m[3].split('+').map(Number), s: m[2] === '>' ? 1 : -1 }
    })
    var w = [], found = 0, okAll = true
    function rec(i) {
      if (i === n) {
        for (var t = 0; t < sc.length; t++) {
          var l = 0, r = 0
          sc[t].L.forEach(function (x) { l += w[x] }); sc[t].R.forEach(function (x) { r += w[x] })
          if ((l > r ? 1 : l < r ? -1 : 0) !== sc[t].s) return
        }
        found++
        var best = 0
        for (var j = 1; j < n; j++) if (ask === 'max' ? w[j] > w[best] : w[j] < w[best]) best = j
        for (var j2 = 0; j2 < n; j2++) if (j2 !== best && w[j2] === w[best]) best = -1
        if (best < 0 || names[best] !== q.answer) okAll = false
        return
      }
      for (var v = 1; v <= 9; v++) { w[i] = v; rec(i + 1) }
    }
    rec(0)
    if (!found || !okAll) bad('等量进阶 找最重推不出唯一答案：' + q.key + ' 给 ' + q.answer)
    var drawn = (String(q.stemHTML).match(/<circle /g) || []).length
    if (drawn !== sc.length) bad('等量进阶 找最重画的天平数不对：' + q.key)
  })
}

/* 火柴棒游戏（进阶）：另写一套七段穷举（数字按「每根火柴的位置」画成 7 位 0/1 串），从 key 重算 */
function checkHuochaijj() {
  if (!A.topics.huochaijj) return
  var SH = ['1111110', '0110000', '1101101', '1111001', '0110011', '1011011', '1011111', '1110000', '1111111', '1111011']
  var ONE_L = '0000110' // 1 摆在左边一竖
  function cnt(str) { return str.split('').reduce(function (a, c) { return a + SH[+c].split('1').length - 1 }, 0) }
  function diff(x, y) { var r = 0, a = 0; for (var i = 0; i < 7; i++) { if (x[i] === '1' && y[i] === '0') r++; if (x[i] === '0' && y[i] === '1') a++ } return [r, a] }
  /* 把 src 的每一位都换成 0～9 试一遍（位数不变，不以 0 开头），看拿走 / 添上 / 移动 k 根能得到的全部数 */
  function reach(src, k, mode, alt) {
    var n = src.length, out = []
    var top = Math.pow(10, n), lo = n > 1 ? Math.pow(10, n - 1) : 0
    for (var x = lo; x < top; x++) {
      var t = String(x)
      if (t.length !== n || t === src) continue
      /* 每一位可能有两种摆法（1），任选一种 */
      var combos = [[0, 0]]
      for (var i = 0; i < n; i++) {
        var cs = [SH[+t[i]]]
        if (alt && t[i] === '1') cs.push(ONE_L)
        var nx = []
        combos.forEach(function (c) { cs.forEach(function (sh) { var d = diff(SH[+src[i]], sh); nx.push([c[0] + d[0], c[1] + d[1]]) }) })
        combos = nx
      }
      if (combos.some(function (c) { return mode === 'rem' ? c[0] === k && c[1] === 0 : mode === 'add' ? c[1] === k && c[0] === 0 : c[0] === k && c[1] === k })) out.push(t)
    }
    return out
  }
  function evalEq(eq) {
    var s = eq.replace(/ /g, '').replace(/−/g, '-').split('=')
    if (s.length !== 2) return null
    function v(x) {
      var toks = x.match(/\d+|[+-]/g), r = null, op = '+'
      for (var i = 0; i < toks.length; i++) {
        if (i % 2) { op = toks[i]; continue }
        if (toks[i].length > 1 && toks[i][0] === '0') return null
        r = r === null ? +toks[i] : op === '+' ? r + +toks[i] : r - +toks[i]
        if (r < 0) return null
      }
      return r
    }
    var l = v(s[0]), r = v(s[1])
    return l !== null && l === r
  }
  /* 算式每个字符的火柴：数字 7 位，加号 2 位（横、竖），减号 = 横 + 空竖，等号不动 */
  function sticks(eq) {
    return eq.split('').map(function (c) {
      if (c === '+') return '11'
      if (c === '-') return '10'
      if (c === '=') return '='
      return SH[+c]
    })
  }
  function unsticks(arr) {
    var s = ''
    for (var i = 0; i < arr.length; i++) {
      var x = arr[i]
      if (x === '=') { s += '='; continue }
      if (x.length === 2) { if (x === '11') s += '+'; else if (x === '10') s += '-'; else return null; continue }
      var d = SH.indexOf(x)
      if (d < 0) return null
      s += d
    }
    return s
  }
  function allOneMoveTrue(eq) {
    var st = sticks(eq), out = {}
    for (var i = 0; i < st.length; i++) for (var p = 0; p < st[i].length; p++) {
      if (st[i] === '=' || st[i][p] !== '1') continue
      if (st[i].length === 2 && p === 0) continue // 加减号的横不动
      for (var j = 0; j < st.length; j++) for (var q2 = 0; q2 < st[j].length; q2++) {
        if (st[j] === '=' || (st[j].length === 2 && q2 === 0)) continue
        var c = st.slice()
        c[i] = c[i].slice(0, p) + '0' + c[i].slice(p + 1)
        if (c[j][q2] !== '0') continue
        if (i === j && p === q2) continue
        c[j] = c[j].slice(0, q2) + '1' + c[j].slice(q2 + 1)
        var e = unsticks(c)
        if (e && e !== eq && evalEq(e)) out[e] = 1
      }
    }
    return Object.keys(out)
  }
  each('huochaijj', 'shu', function (q, d) {
    var k = q.key.split(':'), kind = k[1], L = +k[2], n = +k[3]
    function list(l) { var r = []; for (var x = l === 1 ? 0 : Math.pow(10, l - 1); x < Math.pow(10, l); x++) if (cnt(String(x)) === n) r.push(x); return r }
    var want
    if (kind === 'max' || kind === 'min') { var xs = list(L); want = kind === 'max' ? xs[xs.length - 1] : xs[0]; if (xs.length < 3) bad('火柴进阶 根数一定可摆的太少：' + q.key) }
    else if (kind === 'cnt') want = list(L).length
    else if (kind === 'cntall') want = [1, 2, 3, 4].reduce(function (a, l) { return a + list(l).length }, 0)
    else if (kind === 'maxany') { var best = ''; for (var l = 1; l <= 6; l++) { var ys = list(l); if (ys.length) best = String(ys[ys.length - 1]) } want = best }
    else if (kind === 'diff') { var zs = list(3); want = zs[zs.length - 1] - zs[0] }
    if (String(q.answer) !== String(want)) bad('火柴进阶 根数答案错：' + q.key + ' 给 ' + q.answer + ' 应 ' + want)
    if (d === 'L1' && L !== 2) bad('火柴进阶 入门出了不是两位数的：' + q.key)
  })
  ;['bian', 'yi'].forEach(function (vid) {
    each('huochaijj', vid, function (q, d) {
      var k = q.key.split(':'), mode = k[1], src = k[2], kk = +k[3], want = k[4]
      var r1 = reach(src, kk, mode, false), r2 = reach(src, kk, mode, true)
      if (!r1.length) return bad('火柴进阶 变不出来：' + q.key)
      var a1 = want === 'max' ? r1[r1.length - 1] : r1[0]
      var a2 = want === 'max' ? r2[r2.length - 1] : r2[0]
      if (String(q.answer) !== String(+a1)) bad('火柴进阶 拿添移答案错：' + q.key + ' 给 ' + q.answer + ' 应 ' + a1)
      if (a1 !== a2) bad('火柴进阶 1 摆左边答案不一样：' + q.key)
      if ((vid === 'yi') !== (mode === 'move')) bad('火柴进阶 题型和 key 对不上：' + q.key)
      if (q.stem.indexOf(' ' + src + '（如图）') < 0 || (q.stemHTML.match(/<circle /g) || []).length !== cnt(src)) bad('火柴进阶 图和题对不上：' + q.key)
    })
  })
  each('huochaijj', 'suan', function (q, d) {
    var k = q.key.split(':'), kind = k[1], F = k.slice(2).join(':')
    var sols = allOneMoveTrue(F)
    if (sols.length !== 1) return bad('火柴进阶 算式改法不唯一：' + q.key + ' → ' + sols.join(' / '))
    var got = String(q.answer).replace(/ /g, '').replace(/−/g, '-')
    if (got !== sols[0]) bad('火柴进阶 算式答案错：' + q.key + ' 给 ' + q.answer + ' 应 ' + sols[0])
    if (kind === 'keep' ? !evalEq(F) : evalEq(F)) bad('火柴进阶 算式对错和题干对不上：' + q.key)
    var nNum = F.split(/[+\-=]/).length
    if ((kind === 'fix3' || kind === 'keep') !== (nNum === 4)) bad('火柴进阶 算式几个数不对：' + q.key)
    if (d === 'L1' && kind !== 'fix') bad('火柴进阶 入门出了难的算式：' + q.key)
  })
}

/* 排队问题（补充）：照 key 摆一整队，一个一个数 */
function checkPaiduibc() {
  if (!A.topics.paiduibc) return
  each('paiduibc', 'dao', function (q) {
    var p = q.key.split(':')[1].split(','), kind = p[0], N = +p[1], m = +p[2]
    var line = []; for (var i = 1; i <= N; i++) line.push(i)
    var who = kind === 'prev' ? m - 1 : m
    var fromBack = line.slice().reverse().indexOf(who) + 1
    if (q.answer !== fromBack) bad('排队补充 倒过来数答案错：' + q.key)
  })
  each('paiduibc', 'liang', function (q) {
    var p = q.key.split(':')[1].split(','), kind = p[0], N = +p[1], m = +p[2], n = +p[3]
    var a = m, b = N - n + 1
    if (b <= a + 1) bad('排队补充 两个人挨得太近或顺序反了：' + q.key)
    var cnt = 0; for (var i = 1; i <= N; i++) if (kind === 'between' ? i > a && i < b : i >= a && i <= b) cnt++
    if (q.answer !== cnt) bad('排队补充 两个人答案错：' + q.key)
  })
  each('paiduibc', 'aizhe', function (q) {
    var v = q.key.split(':')[1].split(',').map(Number), m = v[0], n = v[1], g = v[2]
    var pB = m + g, N = pB + n - 1
    if (q.answer !== N || pB < 1 || m > N) bad('排队补充 挨着答案错：' + q.key)
    if (q.answer === m + n - 1) bad('排队补充 挨着题直接两头相加也对（没考到换主角）：' + q.key)
  })
}

/* 图形的加减、图形的拼和分：方格图形另写一套（转、翻、比形状、铺满），不调出题器里的函数 */
var PG = (function () {
  function parse(k) { return k ? k.split(';').map(function (x) { return x.split(',').map(Number) }) : [] }
  function nm(c) {
    var r0 = Math.min.apply(null, c.map(function (p) { return p[0] })), c0 = Math.min.apply(null, c.map(function (p) { return p[1] }))
    return c.map(function (p) { return [p[0] - r0, p[1] - c0] }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1] })
  }
  function str(c) { return nm(c).map(function (p) { return p.join(',') }).join(';') }
  var M = [[1, 0, 0, 1], [0, 1, -1, 0], [-1, 0, 0, -1], [0, -1, 1, 0], [1, 0, 0, -1], [0, 1, 1, 0], [-1, 0, 0, 1], [0, -1, -1, 0]]
  function all(c) {
    var seen = {}, out = []
    M.forEach(function (m) {
      var t = nm(c.map(function (p) { return [m[0] * p[0] + m[1] * p[1], m[2] * p[0] + m[3] * p[1]] }))
      var k = str(t)
      if (!seen[k]) { seen[k] = 1; out.push(t) }
    })
    return out
  }
  function same(a, b) { var kb = str(b); return a.length === b.length && all(a).some(function (t) { return str(t) === kb }) }
  function has(c) { var o = {}; c.forEach(function (p) { o[p.join(',')] = 1 }); return o }
  /* 把 b（各种朝向）放进 big 里，剩下的是否能和 want 一样 */
  function minusTo(big, b, want) {
    var H = has(big), ok = false
    all(b).forEach(function (t) {
      for (var dr = -6; dr <= 6 && !ok; dr++) for (var dc = -6; dc <= 6 && !ok; dc++) {
        var pl = t.map(function (p) { return [p[0] + dr, p[1] + dc] })
        if (!pl.every(function (p) { return H[p.join(',')] })) continue
        var P = has(pl)
        var rest = big.filter(function (p) { return !P[p.join(',')] })
        if (rest.length && same(rest, want)) ok = true
      }
    })
    return ok
  }
  /* 用 pieces（各种朝向）铺满 target；stars 每块正好一个 */
  function tiles(target, pieces, stars) {
    var left = has(target), n = target.length, used = pieces.map(function () { return 0 })
    if (pieces.reduce(function (a, p) { return a + p.length }, 0) !== n) return false
    function go(rem) {
      if (!rem) return true
      var e = null
      Object.keys(left).forEach(function (k) { if (!left[k]) return; var p = k.split(',').map(Number); if (!e || p[0] < e[0] || (p[0] === e[0] && p[1] < e[1])) e = p })
      for (var i = 0; i < pieces.length; i++) {
        if (used[i]) continue
        var ts = all(pieces[i])
        for (var j = 0; j < ts.length; j++) {
          var t = ts[j], dr = e[0] - t[0][0], dc = e[1] - t[0][1]
          var ks = t.map(function (p) { return (p[0] + dr) + ',' + (p[1] + dc) })
          if (!ks.every(function (k) { return left[k] })) continue
          if (stars && ks.filter(function (k) { return stars[k] }).length !== 1) continue
          ks.forEach(function (k) { left[k] = 0 }); used[i] = 1
          if (go(rem - t.length)) return true
          ks.forEach(function (k) { left[k] = 1 }); used[i] = 0
        }
      }
      return false
    }
    return go(n)
  }
  function conn(c) {
    var H = has(c), seen = {}, st = [c[0]], n = 0
    seen[c[0].join(',')] = 1
    while (st.length) { var p = st.pop(); n++; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var k = (p[0] + d[0]) + ',' + (p[1] + d[1]); if (H[k] && !seen[k]) { seen[k] = 1; st.push(k.split(',').map(Number)) } }) }
    return n === c.length
  }
  return { parse: parse, same: same, minusTo: minusTo, tiles: tiles, conn: conn }
})()

function checkTujian() {
  if (!A.topics.tujian) return
  each('tujian', 'fuhao', function (q, d) {
    var f = q.key.split(':'), rows = f[2].split(','), bc = +f[3], opts = f[4].split('-')
    var g = rows[2].slice(0, 2), op = rows[2][2]
    var right = bc === 2 ? g + (op === '+' ? 'd' : 'h') : g + 'w'
    if (opts.filter(function (o) { return o === right }).length !== 1 || q.answer !== opts.indexOf(right) + 1) bad('图形的加减 看符号答案错：' + q.key)
    if (new Set(opts).size !== 4) bad('图形的加减 看符号选项重复：' + q.key)
    if (d === 'L1' ? (rows[0][2] !== op && rows[1][2] !== op) : rows[0][2] === rows[1][2]) bad('图形的加减 看符号前两行看不出规律：' + q.key)
    if (new Set(rows.map(function (r) { return r.slice(0, 2) })).size !== 3) bad('图形的加减 看符号三行形状重复：' + q.key)
  })
  ;['jian', 'bu'].forEach(function (vid) {
    each('tujian', vid, function (q, d) {
      var f = q.key.split(':'), Ac = PG.parse(f[2]), Bc = PG.parse(f[3]), Rc = PG.parse(f[4]), opts = f[5].split('|').map(PG.parse)
      if (Rc.length !== Ac.length - Bc.length || !PG.conn(Rc) || !PG.minusTo(Ac, Bc, Rc)) bad('图形的加减 剩下的不是 A − B：' + q.key)
      var ok = opts.map(function (o) { return vid === 'jian' ? PG.minusTo(Ac, Bc, o) : PG.minusTo(o, Bc, Rc) })
      if (ok.filter(Boolean).length !== 1 || q.answer !== ok.indexOf(true) + 1) bad('图形的加减 ' + vid + ' 答案不唯一或错：' + q.key + ' ' + ok)
      var want = vid === 'jian' ? Rc.length : Ac.length
      var wrong = opts.filter(function (o) { return o.length !== want }).length
      if ((d === 'L1' && wrong !== 2) || (d === 'L2' && wrong !== 1) || (d === 'L3' && wrong !== 0)) bad('图形的加减 ' + vid + ' 格数不对的选项个数不合难度：' + q.key)
      for (var i = 0; i < 4; i++) for (var j = i + 1; j < 4; j++) if (PG.same(opts[i], opts[j])) bad('图形的加减 选项有两个一样的形状：' + q.key)
    })
  })
}

function checkPinfen() {
  if (!A.topics.pinfen) return
  each('pinfen', 'pin', function (q, d) {
    var f = q.key.split(':'), k = +f[2], groups = f[3].split('|').map(function (g) { return g.split('+').map(PG.parse) })
    var sq = []
    for (var r = 0; r < k; r++) for (var c = 0; c < k; c++) sq.push([r, c])
    var ok = groups.map(function (g) { return PG.tiles(sq, g) })
    if (ok.filter(Boolean).length !== 1 || q.answer !== ok.indexOf(true) + 1) bad('图形的拼和分 拼一拼答案不唯一或错：' + q.key + ' ' + ok)
    var wrong = groups.filter(function (g) { return g.reduce(function (a, p) { return a + p.length }, 0) !== k * k }).length
    if ((d === 'L1' && wrong !== 2) || (d === 'L2' && wrong !== 1) || (d === 'L3' && wrong !== 0)) bad('图形的拼和分 拼一拼格数不对的组数不合难度：' + q.key)
  })
  ;['fen', 'fenxing'].forEach(function (vid) {
    each('pinfen', vid, function (q, d) {
      var f = q.key.split(':'), k = +f[2], cells = PG.parse(f[3]), stars = null, opts = f[5].split('|').map(PG.parse)
      if (f[4]) { stars = {}; f[4].split(';').forEach(function (s) { stars[s] = 1 }) }
      if (vid === 'fenxing' && (!stars || Object.keys(stars).length !== k)) bad('图形的拼和分 ★ 个数不对：' + q.key)
      if (!PG.conn(cells)) bad('图形的拼和分 图形没连成一片：' + q.key)
      var many = function (p) { var a = []; for (var i = 0; i < k; i++) a.push(p); return a }
      var ok = opts.map(function (o) { return PG.tiles(cells, many(o), stars) })
      if (ok.filter(Boolean).length !== 1 || q.answer !== ok.indexOf(true) + 1) bad('图形的拼和分 ' + vid + ' 答案不唯一或错：' + q.key + ' ' + ok)
      if (stars && !opts.some(function (o, i) { return !ok[i] && PG.tiles(cells, many(o)) })) bad('图形的拼和分 每块一个 ★ 的题，★ 没起作用：' + q.key)
      var size = cells.length / k
      var wrong = opts.filter(function (o) { return o.length !== size }).length
      if (vid === 'fen' && ((d === 'L1' && wrong !== 2) || (d === 'L2' && wrong !== 1) || (d === 'L3' && wrong !== 0))) bad('图形的拼和分 分一分格数不对的选项个数不合难度：' + q.key)
    })
  })
}

/* 图形的拼和分（进阶）：从 key 另算一遍（不调出题器的函数） */
/* 枚举（进阶）：从 key 独立重算（暴力数一遍，不调生成器），再核对卡片张数、树形图打勾数、答句 */
function checkMeijujj() {
  if (!A.topics.meijujj) return
  function ticks(h) { return (String(h).match(/l2 2\.4l3\.8 -5/g) || []).length }
  function ansOk(q, d) { if (!/答/.test(q.solution[q.solution.length - 1].tag) || q.solution[q.solution.length - 1].text.indexOf(' ' + q.answer + ' ') < 0) bad('meijujj 答句里没有答案 ' + q.key) }
  each('meijujj', 'kapian', function (q, d) {
    var f = q.key.split(':'), N = +f[1], k = +f[2], S = +f[3], c = 0
    for (var m = 0; m < (1 << N); m++) {
      var bits = 0, sum = 0
      for (var i = 0; i < N; i++) if (m & (1 << i)) { bits++; sum += i + 1 }
      if (bits === k && sum === S) c++
    }
    if (c !== q.answer) bad('meijujj kapian 答案 ' + q.answer + ' 应为 ' + c + ' ' + q.key)
    var lim = { L1: [2, 4], L2: [4, 7], L3: [3, 10] }[d]
    if (c < lim[0] || c > lim[1]) bad('meijujj kapian ' + d + ' 答案越档 ' + c)
    if ((q.stemHTML.match(/<rect/g) || []).length !== N) bad('meijujj kapian 卡片张数不对 ' + q.key)
    ansOk(q, d)
  })
  each('meijujj', 'shengjiang', function (q, d) {
    var f = q.key.split(':'), up = f[1] === 'up', ds = f[2].split(',').map(Number), lens = f[3]
    var seen = {}
    function go(cur, used) {
      if (cur.length >= 2) {
        var okLen = lens === 'all' || cur.length === +lens
        var mono = true
        for (var i = 1; i < cur.length; i++) if (up ? cur[i] <= cur[i - 1] : cur[i] >= cur[i - 1]) mono = false
        if (okLen && mono && cur[0] !== 0) seen[cur.join('')] = 1
      }
      for (var j = 0; j < ds.length; j++) if (!used[j]) { used[j] = 1; cur.push(ds[j]); go(cur, used); cur.pop(); used[j] = 0 }
    }
    go([], [])
    var c = Object.keys(seen).length
    if (c !== q.answer) bad('meijujj shengjiang 答案 ' + q.answer + ' 应为 ' + c + ' ' + q.key)
    if (c < 2) bad('meijujj shengjiang 送分 ' + q.key)
    if ((q.stemHTML.match(/<rect/g) || []).length !== ds.length) bad('meijujj shengjiang 卡片张数不对 ' + q.key)
    if (q.stem.indexOf(up ? '上升数' : '下降数') < 0) bad('meijujj shengjiang 题干和 key 对不上 ' + q.key)
    ansOk(q, d)
  })
  each('meijujj', 'lvxing', function (q, d) {
    var f = q.key.split(':'), c = 0
    if (f[0] === 'route') {
      var legs = f[1].split(',').map(Number), direct = +f[2]
      c = legs.reduce(function (a, b) { return a * b }, 1) + direct
      var paths = (q.stemHTML.match(/<path/g) || []).length
      var want = legs.reduce(function (a, b) { return a + b }, 0) + direct
      if (paths !== want) bad('meijujj route 图上路数 ' + paths + ' 应为 ' + want + ' ' + q.key)
      if (direct && d !== 'L3') bad('meijujj route 直达路只在挑战档 ' + q.key)
    } else {
      var D = +f[1], P = +f[2], fl = f[3]
      var tot = Math.pow(P, D)
      for (var x = 0; x < tot; x++) {
        var seq = [], y = x
        for (var t = 0; t < D; t++) { seq.push(y % P); y = Math.floor(y / P) }
        var ok = true
        for (var t2 = 1; t2 < D; t2++) if (seq[t2] === seq[t2 - 1]) ok = false
        if (fl.indexOf('f') >= 0 && seq[0] !== 0) ok = false
        if (fl.indexOf('l') >= 0 && seq[D - 1] === 0) ok = false
        if (fl.indexOf('a') >= 0) for (var pp = 0; pp < P; pp++) if (seq.indexOf(pp) < 0) ok = false
        if (ok) c++
      }
      if (q.stem.indexOf('用 ' + D + ' 天') < 0) bad('meijujj lvxing 天数对不上 ' + q.key)
    }
    if (c !== q.answer) bad('meijujj lvxing 答案 ' + q.answer + ' 应为 ' + c + ' ' + q.key)
    var tk = ticks(q.diagramHTML)
    if (f[0] === 'route' || /[la]$/.test(q.key)) { if (tk !== c) bad('meijujj lvxing 树形图打勾 ' + tk + ' 应为 ' + c + ' ' + q.key) }
    if (c > 14 || c < 4) bad('meijujj lvxing 答案越界 ' + q.key)
    ansOk(q, d)
  })
  each('meijujj', 'paidui', function (q, d) {
    var f = q.key.split(':'), n = +f[1], ban = f[2].split(',').map(function (x) { return x ? x.split('').map(Number) : [] })
    var c = 0, tot = Math.pow(n, n)
    for (var x = 0; x < tot; x++) {
      var pos = [], y = x
      for (var t = 0; t < n; t++) { pos.push(y % n); y = Math.floor(y / n) }
      var dup = pos.some(function (v, i) { return pos.indexOf(v) !== i })
      if (dup) continue
      if (pos.every(function (who, j) { return ban[who].indexOf(j) < 0 })) c++
    }
    if (c !== q.answer) bad('meijujj paidui 答案 ' + q.answer + ' 应为 ' + c + ' ' + q.key)
    ban.forEach(function (b, w) { b.forEach(function (j) { if (q.stem.indexOf('第 ' + (j + 1) + ' 个') < 0) bad('meijujj paidui 题干漏了条件 ' + q.key) }) })
    if (n === 3 && ticks(q.diagramHTML) !== c) bad('meijujj paidui 树形图打勾 ' + ticks(q.diagramHTML) + ' 应为 ' + c + ' ' + q.key)
    ansOk(q, d)
  })
  if (A.topics.meijujj._test.frog(3, 4) !== 6) bad('meijujj 拓展想一想青蛙跳应是 6 种')
}

function checkPinfenjj() {
  if (!A.topics.pinfenjj) return
  function kk(p) { return p[0] + ',' + p[1] }
  /* 所有和 seed 连着、n 格的格子组（只在 free 里） */
  function grow(seed, free, n) {
    var res = {}, out = []
    function go(set) {
      var ks = Object.keys(set).sort().join(';')
      if (res[ks]) return
      res[ks] = 1
      var arr = Object.keys(set).map(function (k) { return k.split(',').map(Number) })
      if (arr.length === n) { out.push(arr); return }
      arr.forEach(function (p) {
        ;[[0, 1], [1, 0], [0, -1], [-1, 0]].forEach(function (d) {
          var k = (p[0] + d[0]) + ',' + (p[1] + d[1])
          if (free[k] && !set[k]) { var s2 = Object.assign({}, set); s2[k] = 1; go(s2) }
        })
      })
    }
    var s0 = {}; s0[kk(seed)] = 1
    go(s0)
    return out
  }
  each('pinfenjj', 'hefen', function (q, d) {
    var f = q.key.split(':'), k = +f[2], m = +f[3], S = +f[4], ask = f[6]
    var lab = {}, cells = []
    f[5].split(';').forEach(function (x) { var a = x.split('='), p = a[0].split(',').map(Number); cells.push(p); lab[a[0]] = /^\d+$/.test(a[1]) ? +a[1] : a[1] })
    if (cells.length !== k * m) bad('拼和分进阶 和一样 格数不对：' + q.key)
    var tot = 0
    cells.forEach(function (p) { if (typeof lab[kk(p)] === 'number') tot += lab[kk(p)] })
    if (tot !== S * k) bad('拼和分进阶 和一样 总和不是 ' + k + ' 个 ' + S + '：' + q.key)
    function count(useSum) {
      var found = [], free = {}
      cells.forEach(function (p) { free[kk(p)] = 1 })
      function go(blocks) {
        if (found.length > 1) return
        var left = Object.keys(free).filter(function (x) { return free[x] }).map(function (x) { return x.split(',').map(Number) })
        if (!left.length) { found.push(blocks.slice()); return }
        left.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1] })
        grow(left[0], free, m).forEach(function (B) {
          if (blocks.length && !PG.same(blocks[0], B)) return
          var L = B.filter(function (p) { return typeof lab[kk(p)] === 'string' }).length
          var sm = B.reduce(function (a, p) { var v = lab[kk(p)]; return a + (typeof v === 'number' ? v : 0) }, 0)
          if (L !== 1 || (useSum && sm !== S)) return
          B.forEach(function (p) { free[kk(p)] = 0 })
          blocks.push(B); go(blocks); blocks.pop()
          B.forEach(function (p) { free[kk(p)] = 1 })
        })
      }
      go([])
      return found
    }
    var full = count(true)
    if (full.length !== 1) { bad('拼和分进阶 和一样 分法不唯一：' + q.key + ' ' + full.length); return }
    if (count(false).length < 2) bad('拼和分进阶 和一样 不看和也只有一种分法：' + q.key)
    var blk = full[0].filter(function (B) { return B.some(function (p) { return lab[kk(p)] === ask }) })[0]
    var mx = Math.max.apply(null, blk.map(function (p) { return lab[kk(p)] }).filter(function (v) { return typeof v === 'number' }))
    if (q.answer !== mx) bad('拼和分进阶 和一样 答案错：' + q.key + ' 应为 ' + mx)
  })
  each('pinfenjj', 'xiaoge', function (q, d) {
    var f = q.key.split(':'), k = +f[2], cells = PG.parse(f[3]), opts = f[4].split('|').map(PG.parse)
    var R = []
    cells.forEach(function (p) { R.push([2 * p[0], 2 * p[1]], [2 * p[0] + 1, 2 * p[1]], [2 * p[0], 2 * p[1] + 1], [2 * p[0] + 1, 2 * p[1] + 1]) })
    if (cells.length % k === 0) bad('拼和分进阶 切小格 原来就分得匀：' + q.key)
    var many = function (o) { var a = []; for (var i = 0; i < k; i++) a.push(o); return a }
    var ok = opts.map(function (o) { return PG.tiles(R, many(o)) })
    if (ok.filter(Boolean).length !== 1 || q.answer !== ok.indexOf(true) + 1) bad('拼和分进阶 切小格 答案不唯一或错：' + q.key + ' ' + ok)
    var wrong = opts.filter(function (o) { return o.length * k !== R.length }).length
    if ((d === 'L1' && wrong < 2) || (d === 'L2' && wrong !== 1) || (d === 'L3' && wrong !== 0)) bad('拼和分进阶 切小格 小格数不对的选项个数不合难度：' + q.key)
    for (var i = 0; i < 4; i++) for (var j = i + 1; j < 4; j++) if (PG.same(opts[i], opts[j])) bad('拼和分进阶 切小格 选项重复：' + q.key)
  })
  each('pinfenjj', 'sanjiao', function (q, d) {
    var f = q.key.split(':'), shade = +f[2]
    var pcs = f[3].split('|').map(function (x) {
      var m = /^(\w+)\((.*)\)$/.exec(x)
      return { t: m[1], p: m[2].split(' ').map(function (y) { return y.split(',').map(Number) }) }
    })
    function ar(P) { var a = 0; for (var i = 0; i < P.length; i++) { var u = P[i], v = P[(i + 1) % P.length]; a += u[0] * v[1] - v[0] * u[1] } return Math.abs(a) / 2 }
    function inside(P, x, y) {
      var sg = 0
      for (var i = 0; i < P.length; i++) {
        var u = P[i], v = P[(i + 1) % P.length], c = (v[0] - u[0]) * (y - u[1]) - (v[1] - u[1]) * (x - u[0])
        if (c === 0) return false
        if (!sg) sg = c > 0 ? 1 : -1; else if ((c > 0 ? 1 : -1) !== sg) return false
      }
      return true
    }
    var sum = 0
    pcs.forEach(function (pc) {
      sum += ar(pc.p)
      if (!pc.p.every(function (v) { return v.every(Number.isInteger) })) bad('拼和分进阶 三角形 顶点不在格点：' + q.key)
      if (pc.t === 'tri') {
        var A0 = pc.p[0], B0 = pc.p[1], C0 = pc.p[2]
        var u = [B0[0] - A0[0], B0[1] - A0[1]], v = [C0[0] - A0[0], C0[1] - A0[1]]
        if (u[0] * v[0] + u[1] * v[1] !== 0 || u[0] * u[0] + u[1] * u[1] !== v[0] * v[0] + v[1] * v[1]) bad('拼和分进阶 三角形 不是等腰直角：' + q.key)
      }
    })
    if (ar(pcs[shade].p) !== 0.5 || pcs[shade].t !== 'tri') bad('拼和分进阶 三角形 阴影不是最小的三角形：' + q.key)
    /* 不重叠：在细点阵上数每点被几块盖住，盖住的点数和面积对得上 */
    var xs = [], ys = []
    pcs.forEach(function (pc) { pc.p.forEach(function (v) { xs.push(v[0]); ys.push(v[1]) }) })
    var cov = 0, step = 0.125
    for (var x = Math.min.apply(null, xs) + step / 2 + 0.003; x < Math.max.apply(null, xs); x += step)
      for (var y = Math.min.apply(null, ys) + step / 2 + 0.001; y < Math.max.apply(null, ys); y += step) {
        var c = pcs.filter(function (pc) { return inside(pc.p, x, y) }).length
        if (c > 1) { bad('拼和分进阶 三角形 块重叠：' + q.key); return }
        cov += c
      }
    if (Math.abs(cov * step * step - sum) > 0.3) bad('拼和分进阶 三角形 面积对不上：' + q.key)
    if (q.answer !== sum * 2) bad('拼和分进阶 三角形 答案错：' + q.key + ' 应为 ' + sum * 2)
  })
  each('pinfenjj', 'jianchang', function (q, d) {
    var f = q.key.split(':'), W = +f[2], H = +f[3], a = +f[4], b = +f[5]
    /* 另一套回溯：按格子顺序，这格空着或者放一块 */
    var grid = [], best = 0
    for (var r = 0; r < H; r++) { grid.push([]); for (var c = 0; c < W; c++) grid[r].push(0) }
    var bound = Math.floor(W * H / (a * b))
    function fits(r, c, h, w) {
      if (r + h > H || c + w > W) return false
      for (var i = 0; i < h; i++) for (var j = 0; j < w; j++) if (grid[r + i][c + j]) return false
      return true
    }
    function put(r, c, h, w, v) { for (var i = 0; i < h; i++) for (var j = 0; j < w; j++) grid[r + i][c + j] = v }
    function go(i, cnt, emptyLeft) {
      if (best >= bound) return
      if (cnt + Math.floor(emptyLeft / (a * b)) <= best) return
      while (i < W * H && grid[Math.floor(i / W)][i % W]) i++
      if (i >= W * H) { best = Math.max(best, cnt); return }
      var r = Math.floor(i / W), c = i % W
      ;[[a, b], [b, a]].forEach(function (o) {
        if (fits(r, c, o[0], o[1])) { put(r, c, o[0], o[1], 1); go(i + 1, cnt + 1, emptyLeft - a * b); put(r, c, o[0], o[1], 0) }
      })
      grid[r][c] = 2
      go(i + 1, cnt, emptyLeft - 1)
      grid[r][c] = 0
    }
    go(0, 0, W * H)
    if (q.answer !== best || best !== bound) bad('拼和分进阶 剪长方形 答案错：' + q.key + ' 回溯 ' + best + ' 格数 ' + bound)
    var one = Math.max(Math.floor(W / a) * Math.floor(H / b), Math.floor(W / b) * Math.floor(H / a))
    if (d === 'L1' ? one !== bound : one >= bound) bad('拼和分进阶 剪长方形 横竖混放的要求不合难度：' + q.key)
  })
}

var t0 = Date.now()
function checkShutujj() {
  var T = A.topics.shutujj
  if (!T) return
  var X = T._test
  /* 另一套：点和点之间连着 = 中间均匀取点，每个都落在某条画出的线段上 */
  function onSeg(p, s) {
    var a = s[0], b = s[1]
    var cr = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])
    var len = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (Math.abs(cr) / len > 1e-4) return false
    var t = ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / (len * len)
    return t > -1e-6 && t < 1 + 1e-6
  }
  function joined(segs, p, q) {
    for (var i = 0; i <= 24; i++) {
      var r = [p[0] + (q[0] - p[0]) * i / 24, p[1] + (q[1] - p[1]) * i / 24]
      if (!segs.some(function (s) { return onSeg(r, s) })) return false
    }
    return true
  }
  function points(segs) {
    var P = []
    function add(p) { if (!P.some(function (q) { return Math.hypot(q[0] - p[0], q[1] - p[1]) < 1e-4 })) P.push(p) }
    segs.forEach(function (s) { add(s[0]); add(s[1]) })
    for (var i = 0; i < segs.length; i++) for (var j = i + 1; j < segs.length; j++) {
      var a = segs[i][0], b = segs[i][1], c = segs[j][0], d = segs[j][1]
      var den = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0])
      if (Math.abs(den) < 1e-9) continue
      var t = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / den
      var p = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]
      if (onSeg(p, segs[i]) && onSeg(p, segs[j])) add(p)
    }
    return P
  }
  /* sides：只数三边（×10 取整）是这个的 */
  function tris(segs, sides) {
    var P = points(segs), n = 0
    for (var i = 0; i < P.length; i++) for (var j = i + 1; j < P.length; j++) {
      if (!joined(segs, P[i], P[j])) continue
      for (var k = j + 1; k < P.length; k++) {
        var ar = (P[j][0] - P[i][0]) * (P[k][1] - P[i][1]) - (P[k][0] - P[i][0]) * (P[j][1] - P[i][1])
        if (Math.abs(ar) < 1e-6) continue
        if (!joined(segs, P[i], P[k]) || !joined(segs, P[j], P[k])) continue
        if (sides) {
          var len = [[i, j], [j, k], [i, k]].map(function (e) { return Math.round(10 * Math.hypot(P[e[0]][0] - P[e[1]][0], P[e[0]][1] - P[e[1]][1])) })
          if (len.sort(function (a, b) { return a - b }).join('-') !== sides) continue
        }
        n++
      }
    }
    return n
  }
  function angs(segs) {
    var P = points(segs), n = 0
    P.forEach(function (p) {
      var dirs = []
      P.forEach(function (q) {
        if (q === p || !joined(segs, p, q)) return
        var a = Math.atan2(q[1] - p[1], q[0] - p[0])
        if (!dirs.some(function (b) { return Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) < 1e-4 })) dirs.push(a)
      })
      for (var i = 0; i < dirs.length; i++) for (var j = i + 1; j < dirs.length; j++) {
        var g = Math.abs(Math.atan2(Math.sin(dirs[i] - dirs[j]), Math.cos(dirs[i] - dirs[j])))
        if (Math.abs(g - Math.PI) > 1e-4) n++
      }
    })
    return n
  }
  function sqDots(c, r) {
    var P = []
    for (var x = 0; x < c; x++) for (var y = 0; y < r; y++) P.push([x, y])
    var n = 0
    function d2(a, b) { return (a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]) }
    for (var a = 0; a < P.length; a++) for (var b = a + 1; b < P.length; b++) for (var e = b + 1; e < P.length; e++) for (var f = e + 1; f < P.length; f++) {
      var Q = [P[a], P[b], P[e], P[f]], D = []
      for (var i = 0; i < 4; i++) for (var j = i + 1; j < 4; j++) D.push(d2(Q[i], Q[j]))
      D.sort(function (u, v) { return u - v })
      if (D[0] > 0 && D[0] === D[3] && D[4] === D[5] && D[4] === 2 * D[0]) n++
    }
    return n
  }
  var memo = {}
  var RANGE = { L1: [4, 30], L2: [9, 60], L3: [15, 100] }
  DIFFS.forEach(function (d) {
    for (var t = 0; t < 40; t++) {
      T.variants.forEach(function (v) {
        var q = v.gen({ difficulty: d })
        if (!q) { bad('shutujj ' + v.id + ' ' + d + ' 出不来题'); return }
        var k = q.key, m = k.split(':'), want = memo[k]
        if (want === undefined) {
          if (m[0] === 'fa') {
            var cr = m[1].split('x').map(Number), n = 0
            for (var s = 1; s <= 10; s++) for (var x = 0; x + s <= cr[0]; x++) for (var y = 0; y + s <= cr[1]; y++) n++
            want = n
          } else if (m[0] === 'di') {
            var dr = m[1].split('x').map(Number)
            /* :up 只要正着的（按格子放），:tilt 只要斜着的（全部减正着的） */
            var up = 0
            for (var s1 = 1; s1 < 10; s1++) for (var x1 = 0; x1 + s1 < dr[0]; x1++) for (var y1 = 0; y1 + s1 < dr[1]; y1++) up++
            want = m[2] === 'up' ? up : sqDots(dr[0], dr[1]) - (m[2] === 'tilt' ? up : 0)
          } else if (m[0] === 'xi') {
            want = tris(X.starFig(m[1]).segs, m[2])
          } else if (m[0] === 'ji') {
            var mm = m[1].match(/^([a-z]+)(\d)$/)
            if (mm[1] === 'top') { want = 0; for (var c0 = 1; c0 <= +mm[2] + 1; c0++) want += c0 }
            else want = angs(X.angleFig(mm[1], +mm[2]))
          } else if (m[0] === 'xd') {
            /* 数线段：两两点之间连得上的有几对 */
            var sg = X.xianFig(m[1]).segs, PP = points(sg)
            want = 0
            for (var u = 0; u < PP.length; u++) for (var w = u + 1; w < PP.length; w++) if (joined(sg, PP[u], PP[w])) want++
          }
          memo[k] = want
        }
        if (q.answer !== want) bad('shutujj ' + k + ' 答案 ' + q.answer + '，重算 ' + want)
        var R = RANGE[d]
        if (q.answer < (q.theme === 'one' || q.theme === 'tilt' ? 2 : q.theme === 'top' ? 3 : R[0]) || q.answer > R[1]) bad('shutujj ' + k + ' ' + d + ' 答案 ' + q.answer + ' 超出 ' + R)
        /* 图和题对得上 */
        var html = q.stemHTML
        if (m[0] === 'fa') {
          var c2 = m[1].split('x').map(Number)
          if ((html.match(/class="gl"/g) || []).length !== c2[0] + c2[1] + 2) bad('shutujj ' + k + ' 方格线条数不对')
        } else if (m[0] === 'di') {
          var c3 = m[1].split('x').map(Number)
          if ((html.match(/class="nail"/g) || []).length !== c3[0] * c3[1]) bad('shutujj ' + k + ' 钉子个数不对')
          if (q.stem.indexOf(String(c3[0] * c3[1])) < 0) bad('shutujj ' + k + ' 题干钉子数不对')
        } else if (m[0] === 'xi') {
          if ((html.match(/<line /g) || []).length !== X.starFig(m[1]).segs.length) bad('shutujj ' + k + ' 线条数不对')
        } else if (m[0] === 'xd') {
          if ((html.match(/<line /g) || []).length !== X.xianFig(m[1]).segs.length) bad('shutujj ' + k + ' 线条数不对')
        } else if (m[0] === 'ji') {
          var mm2 = m[1].match(/^([a-z]+)(\d)$/)
          if (mm2[1] === 'top' && (html.match(/class="top"/g) || []).length !== 1) bad('shutujj ' + k + ' 没画黑点')
          if ((html.match(/<line /g) || []).length !== X.angleFig(mm2[1] === 'top' ? 'tri' : mm2[1], +mm2[2]).length) bad('shutujj ' + k + ' 线条数不对')
        }
        if (q.solution.join && q.solution.map(function (z) { return z.text }).join('').indexOf('undefined') >= 0) bad('shutujj ' + k + ' 解析有 undefined')
      })
    }
  })
}

/* 正方体展开图（进阶）：另写一套折一折（法向量）重算对面和「从外面看三个面顺时针」，不调出题器的函数 */
function checkZhengfangjj() {
  var T = A.topics.zhengfangjj
  if (!T) return
  function cellsOf(k) { return k.split('_').map(function (p) { return p.split('.').map(Number) }) }
  function at(S, x, y) { for (var i = 0; i < S.length; i++) if (S[i][0] === x && S[i][1] === y) return i; return -1 }
  function neg(v) { return [-v[0], -v[1], -v[2]] }
  function eq(a, b) { return a[0] === b[0] && a[1] === b[1] && a[2] === b[2] }
  function dt(a, b, c) { return a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]) }
  /* 纸平放、屏幕右 = x、屏幕下 = y、朝上 = z（这套坐标是左手的），立方体在纸上滚，再把印着图案的一面翻到外面（又镜像一次）：
     两次镜像抵消，所以印花朝外的正方体上「上 → 右 → 前」顺时针 ⇔ 这套坐标里 det < 0 */
  function normals(S) {
    var fr = S.map(function () { return null })
    fr[0] = { n: [0, 0, -1], e: [1, 0, 0], s: [0, 1, 0] }
    var Q = [0]
    while (Q.length) {
      var i = Q.shift(), f = fr[i]
      ;[[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (dd) {
        var j = at(S, S[i][0] + dd[0], S[i][1] + dd[1])
        if (j < 0 || fr[j]) return
        var g
        if (dd[0] === 1) g = { n: f.e, e: neg(f.n), s: f.s }
        else if (dd[0] === -1) g = { n: neg(f.e), e: f.n, s: f.s }
        else if (dd[1] === 1) g = { n: f.s, e: f.e, s: neg(f.n) }
        else g = { n: neg(f.s), e: f.e, s: f.n }
        fr[j] = g
        Q.push(j)
      })
    }
    var N = fr.map(function (f) { return f.n })
    for (var a = 0; a < 6; a++) for (var b = a + 1; b < 6; b++) if (eq(N[a], N[b])) return null
    return N
  }
  function isOpp(N, a, b) { return eq(N[a], neg(N[b])) }
  function viewOk(N, v) {
    if (isOpp(N, v[0], v[1]) || isOpp(N, v[1], v[2]) || isOpp(N, v[0], v[2])) return false
    return dt(N[v[0]], N[v[1]], N[v[2]]) < 0
  }
  /* L 角：三个面在展开图上拐成 L（两个都挨着同一格、一横一竖） */
  function inL(S, v) {
    var ok = false
    ;[0, 1, 2].forEach(function (k) {
      var p = S[v[k]], q = S[v[(k + 1) % 3]], r = S[v[(k + 2) % 3]]
      var dq = [q[0] - p[0], q[1] - p[1]], dr = [r[0] - p[0], r[1] - p[1]]
      if (Math.abs(dq[0]) + Math.abs(dq[1]) === 1 && Math.abs(dr[0]) + Math.abs(dr[1]) === 1 && dq[0] * dr[0] + dq[1] * dr[1] === 0) ok = true
    })
    return ok
  }
  function zEnds(S) {
    var o = []
    var D = [[1, 0], [-1, 0], [0, 1], [0, -1]]
    S.forEach(function (p, i) {
      D.forEach(function (u) {
        D.forEach(function (w) {
          if (u[0] * w[0] + u[1] * w[1] !== 0) return
          if (at(S, p[0] + u[0], p[1] + u[1]) >= 0 && at(S, p[0] + u[0] + w[0], p[1] + u[1] + w[1]) >= 0) {
            var j = at(S, p[0] + 2 * u[0] + w[0], p[1] + 2 * u[1] + w[1])
            if (j >= 0) o.push([i, j])
          }
        })
      })
    })
    return o
  }
  function geEnds(S) {
    var o = []
    S.forEach(function (p, i) {
      ;[[1, 0], [0, 1]].forEach(function (dd) {
        var j = at(S, p[0] + 2 * dd[0], p[1] + 2 * dd[1])
        if (at(S, p[0] + dd[0], p[1] + dd[1]) >= 0 && j >= 0) o.push([i, j])
      })
    })
    return o
  }
  function touches(P, t) { return P.some(function (x) { return x[0] === t || x[1] === t }) }
  DIFFS.forEach(function (d) {
    T.variants.forEach(function (v) {
      sample(T, v.id, d, 40).forEach(function (q) {
        var k = q.key.split(':'), tag = 'zhengfangjj ' + q.key
        if (q.solution.map(function (z) { return z.text }).join('').indexOf('undefined') >= 0) bad(tag + ' 解析有 undefined')
        if (v.id === 'zfind') {
          var S = cellsOf(k[2]), lab = k[3].split(''), t = +k[4], N = normals(S)
          if (!N) { bad(tag + ' 折不成'); return }
          var o = -1
          for (var j = 0; j < 6; j++) if (j !== t && isOpp(N, t, j)) o = j
          if (q.answer !== +lab[o]) bad(tag + ' 答案 ' + q.answer + '，重算 ' + lab[o])
          var Z = zEnds(S), G = geEnds(S)
          if (touches(G, t)) bad(tag + ' 问的格隔一个就能找到')
          if (d !== 'L3' && !Z.some(function (x) { return (x[0] === t && x[1] === o) || (x[1] === t && x[0] === o) })) bad(tag + ' 不是 Z 字两头')
          if (d === 'L3' && touches(Z, t)) bad(tag + ' 挑战应该是剩下两个')
          Z.concat(G).forEach(function (x) { if (!isOpp(N, x[0], x[1])) bad(tag + ' 孩子的招找错对面') })
          var lb = {}
          q.stemHTML.replace(/<text class="lb" data-i="(\d)"[^>]*>(\d)<\/text>/g, function (m, i, x) { lb[i] = x })
          lab.forEach(function (l, i) { if (lb[i] !== l) bad(tag + ' 图上数字不对') })
        } else if (v.id === 'zbad') {
          var list = k[2].split(',').map(cellsOf)
          var badIdx = []
          list.forEach(function (S, i) { if (!normals(S)) badIdx.push(i + 1) })
          if (badIdx.length !== 1 || q.answer !== badIdx[0]) bad(tag + ' 答案 ' + q.answer + '，折不成的是 ' + badIdx)
          var got = []
          q.stemHTML.replace(/<g class="it" data-k="([0-9._]+)"/g, function (m, x) { got.push(x) })
          if (got.join(',') !== k[2]) bad(tag + ' 图和 key 对不上')
          var B = list[badIdx[0] - 1]
          var cnt = {}
          zEnds(B).concat(geEnds(B)).forEach(function (x) { cnt[x[0]] = cnt[x[0]] || {}; cnt[x[0]][x[1]] = 1; cnt[x[1]] = cnt[x[1]] || {}; cnt[x[1]][x[0]] = 1 })
          var two = Object.keys(cnt).some(function (i) { return Object.keys(cnt[i]).length > 1 })
          var tian = B.some(function (p) { return at(B, p[0] + 1, p[1]) >= 0 && at(B, p[0], p[1] + 1) >= 0 && at(B, p[0] + 1, p[1] + 1) >= 0 })
          if (!two && !tian) bad(tag + ' 折不成的图孩子看不出来')
        } else if (v.id === 'xuanmian' || v.id === 'xuanxu') {
          var S2 = cellsOf(k[2]), syms = k[3].split('.'), opts = k[4].split(',').map(function (x) { return x.split('').map(Number) })
          var N2 = normals(S2)
          var oks = opts.map(function (o2) { return viewOk(N2, o2) })
          var nOk = oks.filter(Boolean).length
          if (nOk !== 1 || q.answer !== 'ABCD'[oks.indexOf(true)]) bad(tag + ' 答案 ' + q.answer + '，重算 ' + oks)
          opts.forEach(function (o2, i) {
            if (oks[i]) { if (v.id === 'xuanxu' && !inL(S2, o2)) bad(tag + ' 对的选项展开图上不是 L 角'); return }
            var hasO = isOpp(N2, o2[0], o2[1]) || isOpp(N2, o2[1], o2[2]) || isOpp(N2, o2[0], o2[2])
            if (v.id === 'xuanmian' && !hasO) bad(tag + ' 错的选项没有露出对面')
            if (v.id === 'xuanxu' && !hasO && !inL(S2, o2)) bad(tag + ' 顺序反的选项展开图上不是 L 角，孩子没法对')
          })
          var gs = []
          q.stemHTML.replace(/class="opt" data-v="([\d,]+)"/g, function (m, x) { gs.push(x.split(',').join('')) })
          if (gs.join(',') !== k[4]) bad(tag + ' 选项图和 key 对不上')
          var ss = {}
          q.stemHTML.replace(/class="sym" data-i="(\d)" data-s="(\w+)"/g, function (m, i, x) { ss[i] = x })
          syms.forEach(function (x, i) { if (ss[i] !== x) bad(tag + ' 展开图图案不对') })
          if (d === 'L1' && (zEnds(S2).length || geEnds(S2).length < 2)) bad(tag + ' 入门应该是 141 型')
        } else if (v.id === 'shaizi') {
          var tv = k[2].split('').map(Number), want
          var m3 = q.stemHTML.match(/class="die" data-v="(\d),(\d),(\d)"/)
          if (!m3 || +m3[1] !== tv[0] || +m3[2] !== tv[1] || +m3[3] !== tv[2]) bad(tag + ' 骰子图不对')
          if (d === 'L1') want = 7 - ({ xia: tv[0], hou: tv[2], zuo: tv[1] })[k[4]]
          else if (d === 'L2') want = 21 - tv[0] - tv[1] - tv[2]
          else {
            var s1 = +k[4], s2 = +k[5], bot = s1 - tv[0], left = s2 - tv[1]
            var used = [tv[0], bot, tv[1], left, tv[2]]
            var rest = [1, 2, 3, 4, 5, 6].filter(function (x) { return used.indexOf(x) < 0 })
            if (rest.length !== 1 || new Set(used).size !== 5) bad(tag + ' 特别骰子推不出唯一')
            want = rest[0]
          }
          if (d !== 'L3' && [[0, 1], [0, 2], [1, 2]].some(function (pp) { return tv[pp[0]] + tv[pp[1]] === 7 || tv[pp[0]] === tv[pp[1]] })) bad(tag + ' 看得见的面里有对面')
          if (q.answer !== want) bad(tag + ' 答案 ' + q.answer + '，重算 ' + want)
        } else if (v.id === 'jieli') {
          var n = +k[2], Sm = +k[3], x = +k[4]
          for (var b2 = 0; b2 < n; b2++) {
            if (x < 1 || x > 6) bad(tag + ' 中间出现 ' + x)
            var r = 7 - x
            if (b2 < n - 1) x = Sm - r
            else if (q.answer !== r) bad(tag + ' 答案 ' + q.answer + '，重算 ' + r)
          }
          if ((q.stemHTML.match(/class="blk"/g) || []).length !== n) bad(tag + ' 木块个数不对')
        }
      })
    })
  })
}

/* 数独（进阶）：另写一套从 key 重建规则、按格子顺序回溯数解，核对唯一、答案、图上的数，以及 ★ 只靠普通排除定不下来 */
function checkShudujj() {
  var T = A.topics.shudujj
  if (!T) return
  function build(n, o) {
    var groups = []
    for (var r = 0; r < n; r++) { var a = []; for (var c = 0; c < n; c++) a.push(r * n + c); groups.push(a) }
    for (var c2 = 0; c2 < n; c2++) { var b = []; for (var r2 = 0; r2 < n; r2++) b.push(r2 * n + c2); groups.push(b) }
    var basic = groups.length
    if (o.box) {
      var bh = 2, bw = n === 4 ? 2 : 3
      for (var by = 0; by < n / bh; by++) for (var bx = 0; bx < n / bw; bx++) {
        var g = []
        for (var y = 0; y < bh; y++) for (var x = 0; x < bw; x++) g.push((by * bh + y) * n + bx * bw + x)
        groups.push(g)
      }
      basic = groups.length
    }
    if (o.regions) for (var k = 0; k < n; k++) groups.push(o.regions.map(function (v, i) { return v === k ? i : -1 }).filter(function (i) { return i >= 0 }))
    if (o.diag) {
      var d1 = [], d2 = []
      for (var t = 0; t < n; t++) { d1.push(t * n + t); d2.push(t * n + n - 1 - t) }
      groups.push(d1, d2)
    }
    return { n: n, groups: groups, basic: basic, cages: o.cages || [], lt: o.lt || [], sky: o.sky || null }
  }
  function seen(vals) { var m = 0, c = 0; vals.forEach(function (v) { if (v > m) { m = v; c++ } }); return c }
  function skyLine(n, side, k) {
    var o = []
    for (var d = 0; d < n; d++) o.push(side === 0 ? d * n + k : side === 1 ? (n - 1 - d) * n + k : side === 2 ? k * n + d : k * n + n - 1 - d)
    return o
  }
  function valid(B, g) {
    var n = B.n
    for (var a = 0; a < B.groups.length; a++) {
      var got = {}
      for (var b = 0; b < B.groups[a].length; b++) { var v = g[B.groups[a][b]]; if (v && got[v]) return false; got[v] = 1 }
    }
    for (var c = 0; c < B.cages.length; c++) {
      var cg = B.cages[c], s = 0, full = true, gg = {}
      cg.cells.forEach(function (x) { if (g[x]) { s += g[x]; if (gg[g[x]]) s = 1e9; gg[g[x]] = 1 } else full = false })
      if (s > cg.sum || (full && s !== cg.sum)) return false
    }
    for (var e = 0; e < B.lt.length; e++) { var p = B.lt[e]; if (g[p[0]] && g[p[1]] && !(g[p[0]] < g[p[1]])) return false }
    if (B.sky) for (var sd = 0; sd < 4; sd++) for (var k = 0; k < n; k++) {
      var cl = B.sky[sd][k]
      if (!cl) continue
      var vals = skyLine(n, sd, k).map(function (x) { return g[x] })
      if (vals.indexOf(0) < 0 && seen(vals) !== cl) return false
    }
    return true
  }
  function solve(B, p) {
    var g = p.slice(), n = B.n, out = [], cnt = 0
    if (!valid(B, g)) return { cnt: 0 }
    /* 每次挑能填的数最少的空格（不然六宫要试很久） */
    ;(function rec() {
      if (cnt > 1) return
      var best = -1, bv = null
      for (var i = 0; i < n * n; i++) {
        if (g[i]) continue
        var vs = []
        for (var v = 1; v <= n; v++) { g[i] = v; if (valid(B, g)) vs.push(v); g[i] = 0 }
        if (!bv || vs.length < bv.length) { best = i; bv = vs }
        if (!vs.length) return
      }
      if (best < 0) { cnt++; out = g.slice(); return }
      for (var t = 0; t < bv.length; t++) { g[best] = bv[t]; rec(); g[best] = 0 }
    })()
    return { cnt: cnt, sol: out }
  }
  function basicCand(B, g, i, upto) {
    var o = []
    for (var v = 1; v <= B.n; v++) {
      var hit = false
      for (var a = 0; a < upto; a++) if (B.groups[a].indexOf(i) >= 0 && B.groups[a].some(function (x) { return x !== i && g[x] === v })) hit = true
      if (!hit) o.push(v)
    }
    return o
  }
  function digitsOf(html) {
    var o = {}
    html.replace(/<text class="d" data-i="(\d+)"[^>]*>(\d)<\/text>/g, function (m, i, x) { o[i] = +x })
    return o
  }
  var SIZE = { zu: { L1: 4, L2: 5, L3: 6 }, jiafa: { L1: 4, L2: 4, L3: 6 }, budeng: { L1: 4, L2: 5, L3: 6 }, loushu: { L1: 4, L2: 4, L3: 4 } }
  DIFFS.forEach(function (d) {
    T.variants.forEach(function (v) {
      sample(T, v.id, d, 30).forEach(function (q) {
        var k = q.key.split(':'), tag = 'shudujj ' + q.key
        if (/undefined|NaN/.test(q.solution.map(function (z) { return z.text }).join('') + q.stemHTML)) bad(tag + ' 有 undefined')
        var B, p, star = -1, n
        if (v.id === 'zu') {
          n = +k[2]
          var kind = k[3]
          B = build(n, { box: kind === 'boxdiag', diag: kind !== 'jig', regions: kind === 'jig' ? k[4].split('').map(Number) : null })
          p = k[5].split('').map(Number); star = +k[6]
          if (kind === 'jig' && (q.stemHTML.match(/stroke-width="1.8"/g) || []).length !== 1) bad(tag + ' 拐弯宫的粗线没画')
          if (kind !== 'jig' && (q.stemHTML.match(/class="dg"/g) || []).length !== 1) bad(tag + ' 对角线没画')
        } else if (v.id === 'jiafa') {
          n = +k[2]
          var cages = k[4].split(',').map(function (c) { var z = c.split('='); return { cells: z[0].split('.').map(Number), sum: +z[1] } })
          B = build(n, { box: true, cages: cages })
          p = k[3].split('').map(Number); star = +k[5]
          if ((q.stemHTML.match(/class="cg"/g) || []).length !== cages.length) bad(tag + ' 框数不对')
          var sums = []
          q.stemHTML.replace(/<text class="cs"[^>]*>(\d+)<\/text>/g, function (m, x) { sums.push(+x) })
          if (sums.sort().join() !== cages.map(function (c) { return c.sum }).sort().join()) bad(tag + ' 框里的和画错')
          /* ★ 只看行列宫定不下来；★ 的框只有一种拆法 */
          if (basicCand(B, p, star, B.basic).length < 2) bad(tag + ' ★ 不用拆和也能定')
          var cg = cages.filter(function (c) { return c.cells.indexOf(star) >= 0 })[0]
          var ways = 0
          ;(function rec(start, left, sum) { if (!left) { if (sum === cg.sum) ways++; return } for (var x = start; x <= n; x++) rec(x + 1, left - 1, sum + x) })(1, cg.cells.length, 0)
          if (ways !== 1) bad(tag + ' ★ 的框不止一种拆法')
          cages.forEach(function (c) { c.cells.forEach(function (x) { if (p[x]) bad(tag + ' 框里给了数') }) })
        } else if (v.id === 'budeng') {
          n = +k[2]
          var lt = k[4].split(',').map(function (z) { return z.split('<').map(Number) })
          B = build(n, { lt: lt })
          p = k[3].split('').map(Number); star = +k[5]
          if ((q.stemHTML.match(/class="iq"/g) || []).length !== lt.length) bad(tag + ' 大小号个数不对')
          /* 尖头朝小的：data-a 是小的那格 */
          q.stemHTML.replace(/class="iq" data-a="(\d+)" data-b="(\d+)"/g, function (m, a, b2) { if (!lt.some(function (z) { return z[0] === +a && z[1] === +b2 })) bad(tag + ' 尖头画反') })
          lt.forEach(function (z) { var dd = Math.abs(z[0] - z[1]); if (dd !== 1 && dd !== n) bad(tag + ' 大小号不挨着') })
          if (basicCand(B, p, star, B.basic).length < 2) bad(tag + ' ★ 不用大小号也能定')
        } else {
          n = 4
          var sk = k[3].split('-').map(function (z) { return z.split('').map(Number) })
          B = build(4, { sky: sk })
          p = k[2].split('').map(Number)
          var nums = 0
          q.stemHTML.replace(/class="sk"/g, function () { nums++ })
          if (nums !== sk.reduce(function (a, z) { return a + z.filter(Boolean).length }, 0)) bad(tag + ' 边上的数个数不对')
          if (d === 'L3' && nums > 12) bad(tag + ' 挑战档边上的数太多')
          if (d !== 'L3' && nums !== 16) bad(tag + ' 边上的数不齐')
        }
        if (n !== SIZE[v.id][d]) bad(tag + ' 盘的大小不对')
        var dg = digitsOf(q.stemHTML)
        p.forEach(function (x, i) { if ((dg[i] || 0) !== x) bad(tag + ' 图上的数和题面对不上') })
        var r = solve(B, p)
        if (r.cnt !== 1) { bad(tag + ' 解的个数 ' + r.cnt); return }
        if (v.id === 'loushu') {
          var row = +k[4]
          var want = r.sol.slice(row * 4, row * 4 + 4).join('')
          if (q.answer !== want) bad(tag + ' 答案 ' + q.answer + '，重算 ' + want)
          if (q.stem.indexOf('第 ' + (row + 1) + ' 行') < 0) bad(tag + ' 问的行不对')
        } else {
          if (p[star]) bad(tag + ' ★ 格给了数')
          if (q.answer !== r.sol[star]) bad(tag + ' 答案 ' + q.answer + '，重算 ' + r.sol[star])
          if ((q.stemHTML.match(/>★<\/text>/g) || []).length !== 1) bad(tag + ' ★ 不是一个')
          if (v.id === 'zu') {
            if (basicCand(B, p, star, B.basic).length < 2) bad(tag + ' ★ 不看拐弯宫 / 对角线也能定')
            if (basicCand(B, p, star, B.groups.length).indexOf(r.sol[star]) < 0) bad(tag + ' 排除排掉了答案')
          }
        }
      })
    })
  })
}

/* 一下 01 竖式加减和改错：从 key 独立重算（不调出题器的函数），再读 SVG 里画的数、进位小 1、借位点对不对 */
function checkShushi() {
  if (!A.topics.shushi) return
  function ev(e) {
    var m = /^(\d+)([+−])(\d+)$/.exec(e)
    return m ? (m[2] === '+' ? +m[1] + +m[3] : +m[1] - +m[3]) : NaN
  }
  /* 每个竖式面板里画的数：第一行、第二行、得数行（按 class 收集） */
  function panels(html) {
    return String(html).split('<g class="ss-panel">').slice(1).map(function (g) {
      g = g.split('</g>')[0]
      function row(cls) {
        var re = new RegExp('class="' + cls + '"[^>]*>(\\d)<', 'g'), m, out = ''
        while ((m = re.exec(g))) out += m[1]
        return out
      }
      var op = (/class="ss-op"[^>]*>([+−])</.exec(g) || [])[1] || ''
      return { a: row('ss-a'), b: row('ss-b'), r: row('ss-r'), op: op, carry: (g.match(/class="ss-carry"/g) || []).length, dot: (g.match(/class="ss-dot"/g) || []).length }
    })
  }
  /* 一个错法下「错成什么」，独立再写一遍 */
  function wrongOf(a, op, b, kind) {
    if (kind === 'jin') return a + b - 10
    if (kind === 'jie') return a - b + 10
    if (kind === 'fuA') return a - b
    if (kind === 'fuS') return a + b
    if (kind === 'dao') return (Math.floor(a / 10) - Math.floor(b / 10)) * 10 + (b % 10 - a % 10)
    return op === '+' ? a + b : a - b
  }
  function carries(a, b) { var n = 0, c = 0; while (a || b) { c = (a % 10 + b % 10 + c) >= 10 ? 1 : 0; n += c; a = Math.floor(a / 10); b = Math.floor(b / 10) } return n }
  function okDiagram(tag, p, a, op, b) {
    var v = op === '+' ? a + b : a - b
    if (p.a !== String(a) || p.b !== String(b) || p.r !== String(v) || p.op !== op) bad(tag + ' 解析竖式画的不对：' + JSON.stringify(p))
    if (op === '+' && p.carry !== carries(a, b)) bad(tag + ' 进位小 1 个数不对：' + p.carry)
    if (op === '−' && p.dot !== (a % 10 < b % 10 ? 1 : 0)) bad(tag + ' 借位点不对')
  }
  ;['jia', 'jian'].forEach(function (vid) {
    each('shushi', vid, function (q, d) {
      var k = q.key.split(':'), e = k[1], m = /^(\d+)([+−])(\d+)$/.exec(e)
      var a = +m[1], op = m[2], b = +m[3], v = ev(e)
      var tag = '竖式 ' + vid + ' ' + d + ' ' + q.key
      if (q.answer !== v) bad(tag + ' 答案 ' + q.answer + ' 应 ' + v)
      if (q.stem.indexOf(a + ' ' + op + ' ' + b) < 0) bad(tag + ' 题干和 key 对不上')
      if (vid === 'jia' && a % 10 + b % 10 < 10 && !(d === 'L3' && v >= 100)) bad(tag + ' 加法哪一位都没有满十')
      if (vid === 'jian' && a % 10 >= b % 10) bad(tag + ' 减法个位够减')
      if (v <= 0) bad(tag + ' 得数不是正数')
      if (vid === 'jia' && (d === 'L3' ? v < 100 || v > 198 : v > 99)) bad(tag + ' 和的范围不对')
      if (vid === 'jian' && (a > 99 || (d === 'L1' && v < 10))) bad(tag + ' 减法范围不对')
      if ((d === 'L1') !== (k[2] === 'f')) bad(tag + ' 入门要摆好竖式，提高挑战要自己列')
      var st = panels(q.stemHTML)
      if (st.length !== 1) return bad(tag + ' 题干竖式不是一个')
      if (k[2] === 'f' && (st[0].a !== String(a) || st[0].b !== String(b) || st[0].r !== '' || st[0].op !== op)) bad(tag + ' 题干竖式摆的数不对')
      if (k[2] === 'g' && (st[0].a + st[0].b + st[0].r) !== '') bad(tag + ' 空格子里有数')
      var dg = panels(q.diagramHTML)
      if (dg.length !== 1) return bad(tag + ' 解析竖式不是一个')
      okDiagram(tag, dg[0], a, op, b)
    })
  })
  each('shushi', 'gai', function (q, d) {
    var m = /^gai:(\d+)([+−])(\d+)=(\d+):(\w+)$/.exec(q.key)
    if (!m) return bad('竖式改错 key 读不出：' + q.key)
    var a = +m[1], op = m[2], b = +m[3], w = +m[4], kind = m[5], v = ev(a + op + b)
    var tag = '竖式改错 ' + d + ' ' + q.key
    if (wrongOf(a, op, b, kind) !== w) bad(tag + ' 错法和写的得数对不上')
    if (w === v) bad(tag + ' 写的得数其实是对的')
    if (q.answer !== v) bad(tag + ' 答案 ' + q.answer + ' 应 ' + v)
    if (d === 'L1' && ['jin', 'jie'].indexOf(kind) < 0) bad(tag + ' 入门只出忘进位、忘借位')
    if (kind === 'dao' && d !== 'L3') bad(tag + ' 倒着减只放挑战')
    if (kind === 'jin' && a % 10 + b % 10 < 10) bad(tag + ' 忘进位的题个位没满十')
    if ((kind === 'jie' || kind === 'dao') && a % 10 >= b % 10) bad(tag + ' 忘借位的题个位够减')
    var st = panels(q.stemHTML)
    if (st.length !== 1 || st[0].a !== String(a) || st[0].b !== String(b) || st[0].r !== String(w) || st[0].op !== op) bad(tag + ' 题干竖式画的不对')
    if (st[0] && (st[0].carry || st[0].dot)) bad(tag + ' 算错的竖式不该有进位、借位记号')
    var dg = panels(q.diagramHTML)
    if (dg.length !== 2) return bad(tag + ' 解析不是原来 + 改正两个竖式')
    okDiagram(tag, dg[1], a, op, b)
  })
  each('shushi', 'zhao', function (q, d) {
    var items = q.key.replace(/^zhao:/, '').split('|').map(function (x) {
      var m = /^(\d+)([+−])(\d+)=(\d+)\/(\w+)$/.exec(x)
      return m ? { a: +m[1], op: m[2], b: +m[3], w: +m[4], kind: m[5] } : null
    })
    var tag = '竖式挑错 ' + d + ' ' + q.key
    if (items.length !== 4 || items.some(function (x) { return !x })) return bad(tag + ' key 读不出')
    var wrong = ''
    items.forEach(function (x, i) {
      var v = x.op === '+' ? x.a + x.b : x.a - x.b
      if (x.w !== wrongOf(x.a, x.op, x.b, x.kind)) bad(tag + ' 第 ' + (i + 1) + ' 个错法对不上')
      if (x.w !== v) wrong += '①②③④'[i]
      if (x.kind === 'ok' && (x.op === '+' ? x.a % 10 + x.b % 10 < 10 : x.a % 10 >= x.b % 10)) bad(tag + ' 算对的那个没有进位借位，一眼排除')
    })
    if (q.answer !== wrong) bad(tag + ' 答案 ' + q.answer + ' 应 ' + wrong)
    if (wrong.length !== (d === 'L3' ? 2 : 1)) bad(tag + ' 算错的个数不对')
    var st = panels(q.stemHTML)
    if (st.length !== 4) return bad(tag + ' 题干不是 4 个竖式')
    st.forEach(function (p, i) {
      var x = items[i]
      if (p.a !== String(x.a) || p.b !== String(x.b) || p.r !== String(x.w) || p.op !== x.op) bad(tag + ' 第 ' + (i + 1) + ' 个竖式画的不对')
    })
    var dg = panels(q.diagramHTML)
    if (dg.length !== 4) return bad(tag + ' 解析不是 4 个竖式')
    dg.forEach(function (p, i) { var x = items[i]; if (x.kind !== 'ok') okDiagram(tag + ' 第 ' + (i + 1) + ' 个', p, x.a, x.op, x.b); else if (p.r !== String(x.w)) bad(tag + ' 算对的那个解析画错') })
  })
}

/* 一下 02 括号里填几：从 key 独立重算（自己解析算式、试 0～200、枚举填法），不调出题器的函数 */
function checkTianshu() {
  if (!A.topics.tianshu) return
  /* 'a+x−b' → 值（x 代入），中间出负数返回 NaN */
  function ev(str, x) {
    var toks = str.match(/\d+|x|[+−]/g), v = null, op = '+'
    for (var i = 0; i < toks.length; i++) {
      var t = toks[i]
      if (t === '+' || t === '−') { op = t; continue }
      var n = t === 'x' ? x : +t
      v = v === null ? n : op === '+' ? v + n : v - n
      if (v < 0) return NaN
    }
    return v
  }
  function nonX(str) { return (str.match(/\d+/g) || []).map(Number) }
  var LIM = { L1: 20, L2: 50, L3: 100 }
  each('tianshu', 'hu', function (q, d) {
    var e = q.key.replace(/^hu:/, ''), sides = e.split('=')
    var tag = '括号里填几 hu ' + d + ' ' + e
    if (sides.length !== 2) return bad(tag + ' 不是一个等号')
    var xs = sides[0].indexOf('x') >= 0 ? 0 : 1
    var other = ev(sides[1 - xs])
    var sol = []
    for (var y = 0; y <= 200; y++) if (ev(sides[xs], y) === other) sol.push(y)
    if (sol.length !== 1) return bad(tag + ' 能填的数有 ' + sol.length + ' 个')
    if (q.answer !== sol[0]) bad(tag + ' 答案 ' + q.answer + ' 应 ' + sol[0])
    var ns = nonX(e)
    if (new Set(ns).size !== ns.length) bad(tag + ' 有重样的数')
    if (Math.max.apply(null, ns.concat(sol[0])) > LIM[d]) bad(tag + ' 数超出范围')
    if (q.stem.replace(/ /g, '').indexOf(e.replace('x', '(　)')) < 0) bad(tag + ' 题干和 key 对不上')
  })
  each('tianshu', 'bu', function (q, d) {
    var m = /^bu:(.+?)([<>])(.+):(max|min)$/.exec(q.key)
    if (!m) return bad('括号里填几 bu key 读不出 ' + q.key)
    var L = m[1], sym = m[2], Rr = m[3], ask = m[4]
    var tag = '括号里填几 bu ' + d + ' ' + q.key
    var ok = [], eq = []
    for (var y = 0; y <= 200; y++) {
      var a = ev(L, y), b = ev(Rr, y)
      if (isNaN(a) || isNaN(b)) continue
      if (sym === '>' ? a > b : a < b) ok.push(y)
      if (a === b) eq.push(y)
    }
    if (!ok.length || eq.length !== 1) return bad(tag + ' 能填的数不对 / 相等的点不唯一')
    var want = ask === 'max' ? Math.max.apply(null, ok) : Math.min.apply(null, ok)
    if (q.answer !== want) bad(tag + ' 答案 ' + q.answer + ' 应 ' + want)
    if (Math.abs(want - eq[0]) !== 1) bad(tag + ' 问的那一头不是「当成等号」挪一个')
    if (want < 2) bad(tag + ' 答案太小')
    if (q.stem.indexOf(ask === 'max' ? '最大' : '最小') < 0) bad(tag + ' 题干问法对不上')
  })
  each('tianshu', 'he', function (q, d) {
    var m = /^he:([\d,]+):(\d)=(\d+):(\d)$/.exec(q.key)
    if (!m) return bad('括号里填几 he key 读不出 ' + q.key)
    var nums = m[1].split(',').map(Number), gp = +m[2], gv = +m[3], ap = +m[4]
    var tag = '括号里填几 he ' + d + ' ' + q.key
    var vals = new Set()
    nums.forEach(function (a) { nums.forEach(function (b) { nums.forEach(function (c) { nums.forEach(function (e) {
      var f = [a, b, c, e]
      if (new Set(f).size < 4) return
      if (a + b - c !== e) return
      if (f[gp] === gv) vals.add(f[ap])
    }) }) }) })
    if (vals.size !== 1) return bad(tag + ' 问的位置能填 ' + vals.size + ' 种数')
    if (q.answer !== Array.from(vals)[0]) bad(tag + ' 答案 ' + q.answer + ' 应 ' + Array.from(vals)[0])
    if (nums.length !== (d === 'L3' ? 5 : 4)) bad(tag + ' 给的数的个数不对')
    if (d === 'L1' && nums[3] - nums[0] !== 3) bad(tag + ' 入门要连着的四个数')
    nums.forEach(function (n) { if (q.stem.indexOf(n + '') < 0) bad(tag + ' 题干里少了 ' + n) })
  })
}

/* 一下 03 巧填算符：倒推和抵消：从 key 独立重算（自己枚举 + − 填法），不调出题器的函数 */
function checkTianfudt() {
  if (!A.topics.tianfudt) return
  function parse(k) {
    var m = /^\w+:([\d,]+)=(\d+)$/.exec(k)
    return m ? { nums: m[1].split(',').map(Number), r: +m[2] } : null
  }
  /* 所有填法：返回 [{ s: 填好的算式, ok: 从左往右不出负数 }] */
  function fills(nums, r) {
    var out = []
    var n = nums.length
    for (var m = 0; m < (1 << (n - 1)); m++) {
      var v = nums[0], str = String(nums[0]), neg = false
      for (var i = 1; i < n; i++) {
        var minus = (m >> (i - 1)) & 1
        v += minus ? -nums[i] : nums[i]
        if (v < 0) neg = true
        str += (minus ? ' − ' : ' + ') + nums[i]
      }
      if (v === r) out.push({ s: str + ' = ' + r, ok: !neg })
    }
    return out
  }
  each('tianfudt', 'dao', function (q, d) {
    var k = parse(q.key), tag = '倒推抵消 dao ' + d + ' ' + q.key
    if (!k) return bad(tag + ' key 读不出')
    var f = fills(k.nums, k.r).filter(function (x) { return x.ok })
    if (f.length !== 1) return bad(tag + ' 从左往右能算的填法有 ' + f.length + ' 种')
    if (q.answer !== f[0].s) bad(tag + ' 答案 ' + q.answer + ' 应 ' + f[0].s)
    if (k.nums.length !== { L1: 4, L2: 5, L3: 6 }[d]) bad(tag + ' 数的个数不对')
    if (q.stem.indexOf(k.nums.join(' ○ ') + ' = ' + k.r) < 0) bad(tag + ' 题干和 key 对不上')
  })
  each('tianfudt', 'di', function (q, d) {
    var k = parse(q.key), tag = '倒推抵消 di ' + d + ' ' + q.key
    if (!k) return bad(tag + ' key 读不出')
    var f = fills(k.nums, k.r)
    if (!f.length) return bad(tag + ' 填不成')
    /* 每种填法里减号的数加起来都一样，就是答案 */
    var hs = new Set(f.map(function (x) {
      return x.s.split(' = ')[0].split(' ').reduce(function (acc, t, i, arr) { return arr[i - 1] === '−' ? acc + +t : acc }, 0)
    }))
    if (hs.size !== 1) return bad(tag + ' 减号的数的和不唯一')
    var h = Array.from(hs)[0]
    if (q.answer !== h) bad(tag + ' 答案 ' + q.answer + ' 应 ' + h)
    if (h < 3) bad(tag + ' 减号的数太少')
  })
  each('tianfudt', 'zhong', function (q, d) {
    var k = parse(q.key), tag = '倒推抵消 zhong ' + d + ' ' + q.key
    if (!k) return bad(tag + ' key 读不出')
    var f = fills(k.nums, k.r)
    var uniq = new Set(f.map(function (x) { return x.s }))
    if (q.answer !== uniq.size) bad(tag + ' 答案 ' + q.answer + ' 应 ' + uniq.size)
    if (uniq.size < 2) bad(tag + ' 只有一种填法')
    /* 解析里把每种填法都列出来了 */
    var listed = q.solution.filter(function (z) { return /^第 \d+ 种$/.test(z.tag) }).map(function (z) { return z.text })
    if (listed.length !== uniq.size || listed.some(function (t) { return !uniq.has(t) })) bad(tag + ' 解析列的填法不对')
  })
}

/* 一下 04 巧移物体：从 key 独立重算（正着模拟一遍、平均、枚举分法），不调出题器的函数 */
function checkQiaoyi() {
  if (!A.topics.qiaoyi) return
  each('qiaoyi', 'tu', function (q, d) {
    var k = q.key.split(':'), tag = '巧移物体 tu ' + d + ' ' + q.key
    var K, dir, m, extra = 0
    if (k[1] === 'row') { K = +k[3]; dir = k[4]; m = +k[5] } else { K = +k[2]; dir = k[3]; m = +k[4]; extra = +k[5] }
    /* 试另一边原来是几，正着移一遍看对不对 */
    var hits = []
    for (var o = 0; o <= 100; o++) {
      var a = dir === 'out' ? K - m : K + m, b = dir === 'out' ? o + m : o - m
      if (b < 0 || a < 0) continue
      if (a - b === extra) hits.push(o)
    }
    if (hits.length !== 1) return bad(tag + ' 能对上的原来个数有 ' + hits.length + ' 个')
    if (q.answer !== hits[0]) bad(tag + ' 答案 ' + q.answer + ' 应 ' + hits[0])
    if (hits[0] < 3) bad(tag + ' 原来太少')
    if (k[1] === 'row') {
      if (d !== 'L1') bad(tag + ' 画图题只在入门')
      var dots = (q.stemHTML.match(/<circle /g) || []).length
      if (dots !== K) bad(tag + ' 图上画了 ' + dots + ' 个，应是 ' + K)
    }
    if (q.stem.indexOf(K + '') < 0 && k[1] !== 'row') bad(tag + ' 题干里没有 ' + K)
  })
  each('qiaoyi', 'san', function (q, d) {
    var k = q.key.split(':'), nums = k[1].split(',').map(Number), ask = k[2], t = +k[3]
    var tag = '巧移物体 san ' + d + ' ' + q.key
    var tot = nums.reduce(function (s, x) { return s + x }, 0)
    if (tot % nums.length) return bad(tag + ' 分不平')
    var avg = tot / nums.length, want
    if (ask === 'each') want = avg
    else if (ask === 'give') want = nums[t] - avg
    else if (ask === 'get') want = avg - nums[t]
    else want = nums.reduce(function (s, x) { return s + Math.max(0, x - avg) }, 0)
    if (q.answer !== want) bad(tag + ' 答案 ' + q.answer + ' 应 ' + want)
    if (!(want > 0)) bad(tag + ' 答案不是正数')
    nums.forEach(function (x) { if (q.stem.indexOf('有 ' + x + ' ') < 0) bad(tag + ' 题干里少了 ' + x) })
  })
  each('qiaoyi', 'xin', function (q, d) {
    var m = /^xin:([\d,]+)\+(\d+):(\d)$/.exec(q.key)
    if (!m) return bad('巧移物体 xin key 读不出 ' + q.key)
    var nums = m[1].split(',').map(Number), n = +m[2], t = +m[3]
    var tag = '巧移物体 xin ' + d + ' ' + q.key
    /* 枚举每组分到几个（加起来是 n），只有一种分法能一样多 */
    var ways = []
    function rec(i, left, arr) {
      if (i === nums.length - 1) { arr = arr.concat(left); var v = nums.map(function (x, j) { return x + arr[j] }); if (v.every(function (z) { return z === v[0] })) ways.push(arr); return }
      for (var g = 0; g <= left; g++) rec(i + 1, left - g, arr.concat(g))
    }
    rec(0, n, [])
    if (ways.length !== 1) return bad(tag + ' 分法有 ' + ways.length + ' 种')
    if (q.answer !== ways[0][t]) bad(tag + ' 答案 ' + q.answer + ' 应 ' + ways[0][t])
    if (ways[0][t] === 0) bad(tag + ' 问的那组分到 0')
  })
}

/* 一下 05 图文代换：从 key 独立解析几条式子，每个图形试 1～40，只能有一组解，答案是问的那个 */
function checkTuwen() {
  if (!A.topics.tuwen) return
  function sideVal(str, v) {
    var toks = str.trim().split(' '), s = 0, sg = 1
    toks.forEach(function (t, i) {
      if (t === '+') { sg = 1; return }
      if (t === '−') { sg = -1; return }
      s += sg * (/^\d+$/.test(t) ? +t : v[t])
      sg = 1
    })
    return s
  }
  ;['dai', 'huan', 'bao'].forEach(function (vid) {
    each('tuwen', vid, function (q, d) {
      var k = q.key.split(':'), eqs = k[1].split(';'), ask = k[2]
      var tag = '图文代换 ' + vid + ' ' + d + ' ' + q.key
      var letters = ['A', 'B', 'C'].filter(function (L) { return k[1].indexOf(L) >= 0 })
      if (letters.length !== (d === 'L3' ? 3 : 2)) bad(tag + ' 图形个数不对')
      var sols = [], v = {}
      ;(function rec(i) {
        if (sols.length > 1) return
        if (i === letters.length) {
          if (eqs.every(function (e) { var p = e.split(' = '); return sideVal(p[0], v) === sideVal(p[1], v) })) sols.push(Object.assign({}, v))
          return
        }
        for (var x = 1; x <= 40; x++) { v[letters[i]] = x; rec(i + 1) }
      })(0)
      if (sols.length !== 1) return bad(tag + ' 解有 ' + sols.length + ' 组')
      if (q.answer !== sols[0][ask]) bad(tag + ' 答案 ' + q.answer + ' 应 ' + sols[0][ask])
      var vals = letters.map(function (L) { return sols[0][L] })
      if (new Set(vals).size !== vals.length) bad(tag + ' 不同的图形是同一个数')
      if (q.stem.split('；').length !== eqs.length) bad(tag + ' 题干式子条数不对')
      if (vid === 'huan' && !eqs.some(function (e) { return /^[ABC] = [ABC]( \+ [ABC])+$/.test(e) })) bad(tag + ' 没有「一个换几个」的式子')
    })
  })
}

/* 一下 06 图文代换（进阶）：从 key 独立重算（试 1～20、枚举 1～9 / 0～9 的不同数字），不调出题器的函数 */
function checkTuwenjj() {
  if (!A.topics.tuwenjj) return
  each('tuwenjj', 'si', function (q, d) {
    var k = q.key.split(':'), tag = '图文代换进阶 si ' + d + ' ' + q.key, want = null, hits = []
    for (var x = 1; x <= 30; x++) {
      if (k[1] === 'as' && 2 * x + 0 + +k[3] === +k[2]) hits.push(x)
      if (k[1] === 'four' && 2 * x + 0 + x * x + 1 === +k[2]) hits.push(x)
      if (k[1] === 'mul' && +k[2] * x === +k[3]) hits.push(+k[4] - x)
      if (k[1] === 'sq' && x * x === +k[2] * x) hits.push(x + +k[3])
    }
    if (hits.length !== 1) return bad(tag + ' 解有 ' + hits.length + ' 个')
    if (q.answer !== hits[0]) bad(tag + ' 答案 ' + q.answer + ' 应 ' + hits[0])
    if (d === 'L1' && /[×÷]/.test(q.stem)) bad(tag + ' 入门出了乘除')
    if (hits[0] < 1) bad(tag + ' 答案不是正数')
  })
  each('tuwenjj', 'zi', function (q, d) {
    var k = q.key.split(':'), ws = k[1].split(''), s1 = +k[2], s2 = +k[3], pat = k[4].split(''), mx = k[5] === 'max'
    var tag = '图文代换进阶 zi ' + d + ' ' + q.key, best = null
    ;(function rec(i, used, v) {
      if (i === 5) {
        if (v[0] + v[1] + v[2] !== s1 || v[3] + v[4] !== s2) return
        var m = {}; ws.forEach(function (c, j) { m[c] = v[j] })
        var n = +pat.map(function (c) { return m[c] }).join('')
        if (best === null || (mx ? n > best : n < best)) best = n
        return
      }
      for (var x = 1; x <= 9; x++) if (used.indexOf(x) < 0) rec(i + 1, used.concat(x), v.concat(x))
    })(0, [], [])
    if (q.answer !== best) bad(tag + ' 答案 ' + q.answer + ' 应 ' + best)
    if ([6, 24].indexOf(s1) < 0) bad(tag + ' 三个字的和定不了范围')
  })
  each('tuwenjj', 'biao', function (q, d) {
    var k = q.key.split(':'), g = k[1].split('/').map(function (r) { return r.split('').map(Number) })
    var rs = k[2].split(',').map(Number), cs = k[3].split(',').map(Number), order = k[4].split('').map(Number)
    var n = g.length, tag = '图文代换进阶 biao ' + d + ' ' + q.key, sols = []
    ;(function rec(i, v) {
      if (sols.length > 1) return
      if (i === n) {
        for (var a = 0; a < n; a++) { var t = 0; for (var c = 0; c < n; c++) t += v[g[a][c]]; if (t !== rs[a]) return }
        for (var c2 = 0; c2 < n; c2++) { var t2 = 0; for (var b = 0; b < n; b++) t2 += v[g[b][c2]]; if (t2 !== cs[c2]) return }
        sols.push(v.slice()); return
      }
      for (var x = 0; x <= 9; x++) if (v.indexOf(x) < 0) rec(i + 1, v.concat(x))
    })(0, [])
    if (sols.length !== 1) return bad(tag + ' 解有 ' + sols.length + ' 组')
    var want = +order.map(function (i) { return sols[0][i] }).join('')
    if (q.answer !== want) bad(tag + ' 答案 ' + q.answer + ' 应 ' + want)
    if (String(want).length !== n) bad(tag + ' 组成的数位数不对（最高位是 0）')
    var cells = (q.stemHTML.match(/<rect /g) || []).length
    if (cells !== n * n) bad(tag + ' 表格画了 ' + cells + ' 格')
  })
}

/* 一下 07 倒推法：从 key 独立正着模拟，试原来是 0～200，只有一个能走到最后的结果 */
function checkDaotui() {
  if (!A.topics.daotui) return
  function step(n, t, k) {
    if (t === 'add') return n + k
    if (t === 'sub') return n - k
    if (t === 'half') return n % 2 ? NaN : n / 2
    if (t === 'halfAdd') return n % 2 ? NaN : n / 2 - k
  }
  ;['dao', 'yiban'].forEach(function (vid) {
    each('daotui', vid, function (q, d) {
      var m = /^\w+:(.+)=(\d+)$/.exec(q.key), tag = '倒推法 ' + vid + ' ' + d + ' ' + q.key
      var steps = m[1].split(',').map(function (x) { var mm = /^([a-zA-Z]+)(\d*)$/.exec(x); return [mm[1], +mm[2] || 0] })
      var hits = []
      for (var N = 0; N <= 200; N++) {
        var v = N, ok = true
        steps.forEach(function (s2) { v = step(v, s2[0], s2[1]); if (!(v >= 0)) ok = false })
        if (ok && v === +m[2]) hits.push(N)
      }
      if (hits.length !== 1) return bad(tag + ' 能走到结果的原数有 ' + hits.length + ' 个')
      if (q.answer !== hits[0]) bad(tag + ' 答案 ' + q.answer + ' 应 ' + hits[0])
      if (vid === 'yiban' && !steps.some(function (s2) { return /half/.test(s2[0]) })) bad(tag + ' 没有一半')
      if (/饺子/.test(q.stem) && /(\d+)( →|，对了)/.test(JSON.stringify(q.solution)) && Math.max.apply(null, JSON.stringify(q.solution).match(/正着走一遍：([\d → ]+)/)[1].split(' → ').map(Number)) > 30) bad(tag + ' 一盘饺子太多')
      if (/贴纸/.test(q.stem) && /吃/.test(q.stem + JSON.stringify(q.solution))) bad(tag + ' 贴纸不能吃：' + q.stem)
    })
  })
  each('daotui', 'biao', function (q, d) {
    var m = /^biao:(.+)=([\d,]+):(\d)$/.exec(q.key), tag = '倒推法 biao ' + d + ' ' + q.key
    var moves = m[1].split(',').map(function (x) { var mm = /(\d)>(\d):(\d+)/.exec(x); return [+mm[1], +mm[2], +mm[3]] })
    var fin = m[2].split(',').map(Number), ask = +m[3]
    /* 试原来各笼子 0～40，正着飞一遍 */
    var hits = []
    var k = fin.length
    ;(function rec(i, o) {
      if (i === k) {
        var v = o.slice(), ok = true
        moves.forEach(function (mv) { if (v[mv[0]] < mv[2]) ok = false; v[mv[0]] -= mv[2]; v[mv[1]] += mv[2] })
        if (ok && v.join() === fin.join()) hits.push(o.slice())
        return
      }
      for (var x = 0; x <= 40; x++) rec(i + 1, o.concat(x))
    })(0, [])
    if (hits.length !== 1) return bad(tag + ' 原来的分法有 ' + hits.length + ' 种')
    if (q.answer !== hits[0][ask]) bad(tag + ' 答案 ' + q.answer + ' 应 ' + hits[0][ask])
  })
}

/* 一下 08 比多少的变化：从 key 独立重算（设原数正着走一遍） */
function checkBianhua() {
  if (!A.topics.bianhua) return
  each('bianhua', 'zou', function (q, d) {
    var k = q.key.split(':'), a = +k[1], act = k[2].slice(0, k[2].search(/\d/)), n = +k[2].replace(/\D/g, ''), rel = k[3].replace(/\d/g, ''), dd = +k[3].replace(/\D/g, '')
    var tag = '比多少 zou ' + d + ' ' + q.key, hits = []
    for (var o = 0; o <= 200; o++) {
      var now = act === 'go' ? o - n : o + n
      if (now < 0) continue
      if ((rel === 'more' ? now - a : a - now) === dd) hits.push(o)
    }
    if (hits.length !== 1) return bad(tag + ' 解有 ' + hits.length + ' 个')
    if (q.answer !== hits[0]) bad(tag + ' 答案 ' + q.answer + ' 应 ' + hits[0])
  })
  each('bianhua', 'lai', function (q, d) {
    var k = q.key.split(':').map(Number), tag = '比多少 lai ' + d + ' ' + q.key
    /* 设 Y 原来 30 个、X = 30 + 差，各自变化后比 */
    var x = 30 + k[1] + k[2], y = 30 + k[3]
    var m = /^(\S+?)多 (\d+)$/.exec(q.answer)
    if (!m || x === y) return bad(tag + ' 答案格式不对 ' + q.answer)
    var moreIsX = x > y
    var names = q.stem.match(/^(\S+?)比(\S+?)多 /)
    if (!names) return bad(tag + ' 题干读不出')
    if (m[1] !== (moreIsX ? names[1] : names[2]) || +m[2] !== Math.abs(x - y)) bad(tag + ' 答案 ' + q.answer + ' 应 ' + (moreIsX ? names[1] : names[2]) + '多 ' + Math.abs(x - y))
  })
  each('bianhua', 'tong', function (q, d) {
    var k = q.key.split(':'), tag = '比多少 tong ' + d + ' ' + q.key
    if (k[1] === 'diff') { if (q.answer !== +k[2] - +k[3]) bad(tag + ' 答案 ' + q.answer + ' 应 ' + (+k[2] - +k[3])) ; return }
    var total = +k[2], nb = +k[3], ns = +k[4], out = k[5] === 'out', hits = []
    for (var t = 1; t <= 100; t++) { var b = out ? nb + t : nb - t, s2 = out ? ns + t : ns - t; if (b > 0 && s2 > 0 && b + s2 === total) hits.push(b) }
    if (hits.length !== 1) return bad(tag + ' 解有 ' + hits.length + ' 个')
    if (q.answer !== hits[0]) bad(tag + ' 答案 ' + q.answer + ' 应 ' + hits[0])
  })
}

/* 一下 09 奇数和偶数：从 key 独立重算 */
function checkJioushu() {
  if (!A.topics.jioushu) return
  function par(n) { return n % 2 ? '奇数' : '偶数' }
  each('jioushu', 'ji', function (q, d) {
    var k = q.key.split(':'), tag = '奇偶 ji ' + d + ' ' + q.key, v
    if (k[1] === 'e') { v = 0; (k[2].match(/[+−]\d+/g) || []).forEach(function (t) { v += t[0] === '−' ? -t.slice(1) : +t.slice(1) }) }
    else if (k[1] === 'r') { v = 0; for (var i = 0; i < +k[3]; i++) v += +k[2] + i }
    else if (k[1] === 'b') { v = 0; for (var j = 1; j <= +k[2]; j++) v += j }
    else return bad(tag + ' 不认识的题型')
    if (q.answer !== par(v)) bad(tag + ' 答案 ' + q.answer + ' 应 ' + par(v))
  })
  each('jioushu', 'fen', function (q, d) {
    var k = q.key.split(':').map(Number), N = k[1], n = k[2], odd = k[3], tag = '奇偶 fen ' + d + ' ' + q.key
    /* 枚举：每人 1～N，前 odd 人奇数、后面偶数，和为 N */
    var ok = false
    ;(function rec(i, left) {
      if (ok) return
      if (i === n) { if (left === 0) ok = true; return }
      for (var x = 1; x <= left; x++) if ((x % 2 === 1) === (i < odd)) rec(i + 1, left - x)
    })(0, N)
    if (q.answer !== (ok ? '能' : '不能')) bad(tag + ' 答案 ' + q.answer + ' 应 ' + (ok ? '能' : '不能'))
  })
  each('jioushu', 'lian', function (q, d) {
    var k = q.key.split(':'), kind = k[1], cnt = +k[2], S = +k[3], step = kind === 'int' ? 1 : 2, hits = []
    for (var a = 1; a <= 60; a++) {
      if (kind === 'odd' && a % 2 === 0) continue
      if (kind === 'even' && a % 2 === 1) continue
      var t = 0; for (var i = 0; i < cnt; i++) t += a + i * step
      if (t === S) hits.push(a)
    }
    if (hits.length !== 1 || q.answer !== hits[0]) bad('奇偶 lian ' + d + ' ' + q.key + ' 答案 ' + q.answer + ' 应 ' + hits)
  })
}

/* 一下 10 开关和往返：从 key 一次一次模拟 */
function checkKaiguan() {
  if (!A.topics.kaiguan) return
  var S = { 灯: ['亮', '不亮'], 杯子: ['朝上', '朝下'], 小旗: ['举着', '放下'] }
  each('kaiguan', 'deng', function (q, d) {
    var k = q.key.split(':'), st = S[k[1]], flip = +k[2], n = k[3].split('+').reduce(function (a, b) { return a + +b }, 0)
    var cur = flip
    for (var i = 0; i < n; i++) cur = 1 - cur
    if (/来电以后/.test(q.stem) && !/停电/.test(q.stem)) bad('开关 deng 没停电却来电 ' + q.stem)
    if (/一个\S*(小旗|灯)，/.test(q.stem)) bad('开关 deng 量词不对 ' + q.stem)
    if (q.answer !== st[cur]) bad('开关 deng ' + d + ' ' + q.key + ' 答案 ' + q.answer + ' 应 ' + st[cur])
  })
  var T = { 一辆车: ['东站', '西站'], 小袋鼠: ['左岸', '右岸'], 丁丁: ['家', '学校'] }
  each('kaiguan', 'wang', function (q, d) {
    var k = q.key.split(':'), want
    if (k[1] === 'ball') { var p = 0; for (var i = 0; i < +k[2]; i++) p = 1 - p; want = p ? '西边' : '东边' }
    else { var pos = +k[2]; for (var j = 0; j < +k[3]; j++) pos = 1 - pos; want = T[k[1]][pos] }
    if (q.answer !== want) bad('往返 wang ' + d + ' ' + q.key + ' 答案 ' + q.answer + ' 应 ' + want)
  })
  each('kaiguan', 'ni', function (q, d) {
    var k = q.key.split(':'), want
    if (k[1] === 'back') want = '偶数'
    else if (k[1] === 'other') want = '奇数'
    else if (k[1] === 'shoe') want = +k[2] ? '在' : '不在'
    else {
      /* 试田田按 1～20 下，看灯最后对不对 */
      var ok = { 奇数: 0, 偶数: 0 }
      for (var b = 1; b <= 20; b++) { var on = 1; for (var i = 0; i < +k[2] + b; i++) on = 1 - on; if (on === +k[3]) ok[b % 2 ? '奇数' : '偶数']++ }
      want = ok.奇数 && !ok.偶数 ? '奇数' : ok.偶数 && !ok.奇数 ? '偶数' : '?'
    }
    if (q.answer !== want) bad('倒看次数 ni ' + d + ' ' + q.key + ' 答案 ' + q.answer + ' 应 ' + want)
  })
}

/* 一下 11 竖式数字谜：从 key 的图案独立穷举（每个方框 0～9、最高位不为 0），只能有一种填法 */
function checkShushimi() {
  if (!A.topics.shushimi) return
  ;['ge', 'gao'].forEach(function (vid) {
    each('shushimi', vid, function (q, d) {
      var k = q.key.split(':'), rows = k[1].split('|'), op = k[2], tag = '竖式谜 ' + vid + ' ' + d + ' ' + q.key
      var holes = []
      rows.forEach(function (r, i) { for (var j = 0; j < r.length; j++) if (r[j] === '?') holes.push([i, j]) })
      var sols = []
      var n = holes.length
      for (var m = 0; m < Math.pow(10, n); m++) {
        var ds = String(m).padStart(n, '0').split('')
        var g = rows.map(function (r) { return r.split('') })
        holes.forEach(function (h, t) { g[h[0]][h[1]] = ds[t] })
        var nums = g.map(function (r) { return r.join('') })
        if (nums.some(function (x) { return x.length > 1 && x[0] === '0' })) continue
        if ((op === '+' ? +nums[0] + +nums[1] : +nums[0] - +nums[1]) === +nums[2]) sols.push(ds.join('、'))
      }
      if (sols.length !== 1) return bad(tag + ' 填法有 ' + sols.length + ' 种')
      if (q.answer !== sols[0]) bad(tag + ' 答案 ' + q.answer + ' 应 ' + sols[0])
      var boxes = (q.stemHTML.match(/<rect /g) || []).length
      if (boxes !== n) bad(tag + ' 图上方框 ' + boxes + ' 个，应 ' + n)
      var cols = {}
      holes.forEach(function (h) { var c = rows[h[0]].length - 1 - h[1]; if (cols[c]) bad(tag + ' 一列里两个方框'); cols[c] = 1 })
      if (vid === 'ge' && !holes.some(function (h) { return h[1] === rows[h[0]].length - 1 })) bad(tag + ' 个位没有方框')
    })
  })
}

/* 一下 12 汉字数字谜：从 key 独立穷举（不同的字不同的数、最高位不为 0），问的那个只能是一个值 */
function checkHanzimi() {
  if (!A.topics.hanzimi) return
  function brute(rows, op, digits) {
    var chars = Array.from(new Set(rows.join('').replace(/\d/g, '').split('')))
    var out = []
    ;(function rec(i, v, used) {
      if (i === chars.length) {
        var nums = rows.map(function (r) { return r.split('').map(function (c) { return /\d/.test(c) ? c : String(v[c]) }).join('') })
        if (nums.some(function (n) { return n.length > 1 && n[0] === '0' })) return
        var vals = nums.map(Number), res = vals.pop()
        if ((op === '+' ? vals.reduce(function (a, b) { return a + b }, 0) : vals[0] - vals[1]) === res) out.push(Object.assign({}, v))
        return
      }
      for (var x = 0; x <= 9; x++) if (!used[x] && (!digits || digits.indexOf(x) >= 0)) { used[x] = 1; v[chars[i]] = x; rec(i + 1, v, used); used[x] = 0 }
    })(0, {}, {})
    return out
  }
  each('hanzimi', 'han', function (q, d) {
    var k = q.key.split(':'), rows = k[1].split('|'), op = k[2], ask = k[3], tag = '汉字谜 han ' + d + ' ' + q.key
    var sols = brute(rows, op)
    if (sols.length !== 1) return bad(tag + ' 解有 ' + sols.length + ' 组')
    if (q.answer !== sols[0][ask]) bad(tag + ' 答案 ' + q.answer + ' 应 ' + sols[0][ask])
  })
  each('hanzimi', 'tong', function (q, d) {
    var k = q.key.split(':'), n = +k[1], w = k[2], sum = k[3], rows = []
    for (var i = 0; i < n; i++) rows.push(w)
    rows.push(sum)
    var sols = brute(rows, '+'), tag = '汉字谜 tong ' + d + ' ' + q.key
    if (sols.length !== 1) return bad(tag + ' 解有 ' + sols.length + ' 组')
    var want = +w.split('').map(function (c) { return sols[0][c] }).join('')
    if (q.answer !== want) bad(tag + ' 答案 ' + q.answer + ' 应 ' + want)
  })
  each('hanzimi', 'heng', function (q, d) {
    var k = q.key.split(':'), form = k[1], ch = k[2].split(''), set = k[3].split(',').map(Number), tag = '汉字谜 heng ' + d + ' ' + q.key
    var vals = new Set()
    ;(function rec(i, v, used) {
      if (i === ch.length) {
        if (form === 'a' ? v[ch[0]] + v[ch[1]] + 2 * v[ch[2]] === v[ch[2]] + v[ch[3]] : v[ch[0]] + v[ch[1]] + v[ch[2]] === 10 * v[ch[3]] + v[ch[4]])
          vals.add(form === 'a' ? v[ch[3]] : 10 * v[ch[3]] + v[ch[4]])
        return
      }
      set.forEach(function (x) { if (!used[x]) { used[x] = 1; v[ch[i]] = x; rec(i + 1, v, used); used[x] = 0 } })
    })(0, {}, {})
    if (vals.size !== 1) return bad(tag + ' 问的值有 ' + vals.size + ' 种')
    if (q.answer !== Array.from(vals)[0]) bad(tag + ' 答案 ' + q.answer + ' 应 ' + Array.from(vals)[0])
  })
}

/* 一下 13 巧数点阵：数 SVG 里的圆点 + 从 key 用公式重算 */
function checkDianzhen() {
  if (!A.topics.dianzhen) return
  function circles(q) { return ((q.stemHTML || '').match(/<circle/g) || []).length }
  each('dianzhen', 'ceng', function (q, d) {
    var k = q.key.split(':'), tag = '点阵 ceng ' + d + ' ' + q.key, want
    if (k[1] === 'back') { var t = +k[2], n = 0, acc = 0; while (acc < t) { n++; acc += n } if (acc !== t) return bad(tag + ' 总数不是 1 加到几'); want = n }
    else if (k[1] === 'tang') { var kk = +k[2], nd = kk * (kk + 1) / 2; if (+k[3] >= nd) bad(tag + ' 糖够了'); want = nd - +k[3] }
    else {
      var rows = k[2].split(',').map(Number)
      want = rows.reduce(function (a, b) { return a + b }, 0)
      var df = rows.slice(1).map(function (r, i) { return r - rows[i] })
      if (df.some(function (x) { return x !== df[0] })) bad(tag + ' 每排差不一样')
      if (k[1] !== 'story' && circles(q) !== want) bad(tag + ' 图里 ' + circles(q) + ' 个点')
    }
    if (q.answer !== want) bad(tag + ' 答案 ' + q.answer + ' 应 ' + want)
  })
  each('dianzhen', 'xie', function (q, d) {
    var k = q.key.split(':'), m = +k[1], n = +k[2], h = k[3] === '-' ? null : k[3].split(',').map(Number), tag = '点阵 xie ' + d + ' ' + q.key
    var want = m * n - (h ? h[2] * h[3] : 0)
    if (h && (h[0] < 1 || h[1] < 1 || h[0] + h[2] > m - 1 || h[1] + h[3] > n - 1)) bad(tag + ' 洞贴边')
    if (circles(q) !== want) bad(tag + ' 图里 ' + circles(q) + ' 个点，应 ' + want)
    if (q.answer !== want) bad(tag + ' 答案 ' + q.answer + ' 应 ' + want)
  })
  each('dianzhen', 'bu', function (q, d) {
    var k = q.key.split(':'), tag = '点阵 bu ' + d + ' ' + q.key, want
    if (k[1] === 'kuang') { var n = +k[2]; want = n * n - (n - 2) * (n - 2) }
    else if (k[1] === 'liang') { var n2 = +k[2]; want = n2 * n2 - (n2 - 4) * (n2 - 4) }
    else { var p = k[2].split(',').map(Number); want = p[0] * p[1] - p[2] * p[3]; if (p[4] < 1 || p[5] < 1 || p[4] + p[2] > p[0] - 1 || p[5] + p[3] > p[1] - 1) bad(tag + ' 洞贴边') }
    if (circles(q) !== want) bad(tag + ' 图里 ' + circles(q) + ' 个点，应 ' + want)
    if (q.answer !== want) bad(tag + ' 答案 ' + q.answer + ' 应 ' + want)
  })
}

/* 一下 14 比较推理：tong 穷举排列唯一；cha、wei 从关系树重新摆位置 */
function checkBijiao() {
  if (!A.topics.bijiao) return
  function perm(a) { if (a.length < 2) return [a]; var o = []; a.forEach(function (x, i) { perm(a.slice(0, i).concat(a.slice(i + 1))).forEach(function (p) { o.push([x].concat(p)) }) }); return o }
  each('bijiao', 'tong', function (q, d) {
    var k = q.key.split(':'), ask = k[2], pr = k[3].split(',').map(function (s) { return s.split('>') }), tag = '比较 tong ' + d + ' ' + q.key
    var people = []
    pr.forEach(function (p) { p.forEach(function (x) { if (people.indexOf(x) < 0) people.push(x) }) })
    var sols = perm(people).filter(function (p) { return pr.every(function (c) { return p.indexOf(c[0]) < p.indexOf(c[1]) }) })
    var outs = new Set(sols.map(function (p) { return ask === 'order' ? p.join('、') : ask === 'top' ? p[0] : p[p.length - 1] }))
    if (outs.size !== 1) return bad(tag + ' 结论有 ' + outs.size + ' 种')
    if (q.answer !== Array.from(outs)[0]) bad(tag + ' 答案 ' + q.answer + ' 应 ' + Array.from(outs)[0])
    pr.forEach(function (c) { if (q.stem.indexOf(c[0]) < 0 || q.stem.indexOf(c[1]) < 0) bad(tag + ' 题干缺人') })
  })
  function place(rels) {
    var pos = {}, first = rels[0][1]; pos[first] = 0
    for (var g = 0; g < 10; g++) rels.forEach(function (r) {
      var dv = +r[2]
      if (pos[r[1]] != null && pos[r[0]] == null) pos[r[0]] = pos[r[1]] + dv
      if (pos[r[0]] != null && pos[r[1]] == null) pos[r[1]] = pos[r[0]] - dv
    })
    return pos
  }
  each('bijiao', 'cha', function (q, d) {
    var k = q.key.split(':'), rels = k[2].split(',').map(function (s) { return s.split('/') }), tag = '比较 cha ' + d + ' ' + q.key
    var pos = place(rels), v = Object.keys(pos).map(function (x) { return pos[x] })
    if (v.length !== rels.length + 1) return bad(tag + ' 有人没放上')
    var want = Math.max.apply(null, v) - Math.min.apply(null, v)
    if (q.answer !== want) bad(tag + ' 答案 ' + q.answer + ' 应 ' + want)
    rels.forEach(function (r) { var dv = Math.abs(+r[2]); if (+r[2] !== 0 && q.stem.indexOf(dv + ' ') < 0) bad(tag + ' 题干没有 ' + dv) })
  })
  each('bijiao', 'wei', function (q, d) {
    var k = q.key.split(':'), rels = k[2].split(',').map(function (s) { return s.split('/') }), tag = '比较 wei ' + d + ' ' + q.key
    var pos = place(rels), names = Object.keys(pos), want
    if (names.length !== rels.length + 1) return bad(tag + ' 有人没放上')
    if (k[1] === 'ends') { var v = names.map(function (x) { return pos[x] }); want = Math.max.apply(null, v) - Math.min.apply(null, v) }
    else { var ab = k[1].split('-'); want = Math.abs(pos[ab[0]] - pos[ab[1]]) }
    if (q.answer !== want) bad(tag + ' 答案 ' + q.answer + ' 应 ' + want)
  })
}

/* 一下 15 条件推理：从 key 的条件独立穷举对应，只有一种且等于答案 */
function checkTiaojian() {
  if (!A.topics.tiaojian) return
  function perm(n) { var o = []; (function r(a) { if (a.length === n) return o.push(a.slice()); for (var i = 0; i < n; i++) if (a.indexOf(i) < 0) { a.push(i); r(a); a.pop() } })([]); return o }
  function solve(n, test) { return perm(n).filter(test) }
  each('tiaojian', 'biao', function (q, d) {
    var k = q.key.split(':'), n = +k[1], cs = k[2].split(','), tag = '条件 biao ' + d + ' ' + q.key
    var sols = solve(n, function (p) { return cs.every(function (c) { var a = +c[c.length - 2], b = +c[c.length - 1]; return c.indexOf('is') === 0 ? p[a] === b : p[a] !== b }) })
    if (sols.length !== 1 || sols[0].join('') !== k[3]) return bad(tag + ' 解 ' + sols.length + ' 组')
    if (q.answer.split(' ').length !== n) bad(tag + ' 答案个数')
  })
  each('tiaojian', 'yin', function (q, d) {
    var k = q.key.split(':'), cs = k[2].split(','), tag = '条件 yin ' + d + ' ' + q.key
    var sols = solve(3, function (p) { return cs.every(function (c) {
      if (c.indexOf('saw') === 0) { var me = +c[3], a = +c[4], b = +c[5], set = [+c[6], +c[7]]; return [p[a], p[b]].sort().join() === set.join() && set.indexOf(p[me]) < 0 }
      return p[+c[2]] !== +c[3]
    }) })
    if (sols.length !== 1 || sols[0].join('') !== k[3]) return bad(tag + ' 解 ' + sols.length + ' 组')
    var cols = k[1] === 'job' ? ['警察', '医生', '教师'] : ['1号楼', '2号楼', '3号楼']
    if (q.answer !== sols[0].map(function (c) { return cols[c] }).join(' ')) bad(tag + ' 答案 ' + q.answer)
  })
  each('tiaojian', 'liang', function (q, d) {
    var k = q.key.split(':'), cs = k[2].split(','), tag = '条件 liang ' + d + ' ' + q.key
    /* 东西编号 = 特征0 × 2 + 特征1 */
    function feat(it, f) { return f === 0 ? Math.floor(it / 2) : it % 2 }
    var sols = solve(4, function (p) { return cs.every(function (c) {
      if (c.indexOf('both') === 0) { var a = +c[4], b = +c[5], f = +c[6], v = +c[7]; return feat(p[a], f) === v && feat(p[b], f) === v }
      var pp = +c[2], f2 = +c[3], v2 = +c[4]; return feat(p[pp], f2) !== v2
    }) })
    if (sols.length !== 1 || sols[0].join('') !== k[3]) return bad(tag + ' 解 ' + sols.length + ' 组')
    if (!cs.some(function (c) { return c.indexOf('both') === 0 })) bad(tag + ' 没有「都是」')
  })
}

/* 一下 16 逻辑推理（进阶）：从 key 独立穷举 */
function checkTuilijj() {
  if (!A.topics.tuilijj) return
  function perm(n) { var o = []; (function r(a) { if (a.length === n) return o.push(a.slice()); for (var i = 0; i < n; i++) if (a.indexOf(i) < 0) { a.push(i); r(a); a.pop() } })([]); return o }
  each('tuilijj', 'jia', function (q, d) {
    var k = q.key.split(':'), n = +k[1], tag = '推理 jia ' + d + ' ' + q.key
    var sts = k[2].split(',').map(function (x) { var m = x.match(/^([a-z]+)(\d)(?:k(\d))?(?:q(\d))?(?:r(\d))?$/); return { t: m[1], p: +m[2], k: m[3] == null ? null : +m[3], q: m[4] == null ? null : +m[4], r: m[5] == null ? null : +m[5] } })
    function tr(st, rk) {
      if (st.t === 'is') return rk[st.p] === st.k
      if (st.t === 'isnt') return rk[st.p] !== st.k
      if (st.t === 'ahead') return rk[st.p] < rk[st.q]
      var a = rk[st.q], b = rk[st.r], x = rk[st.p]; return Math.min(a, b) < x && x < Math.max(a, b)
    }
    var sols = perm(n).filter(function (rk) { return sts.filter(function (st) { return !tr(st, rk) }).length === 1 })
    if (sols.length !== 1) return bad(tag + ' 解 ' + sols.length + ' 组')
    if (q.answer !== sols[0].map(function (x) { return x + 1 }).join(' ')) bad(tag + ' 答案 ' + q.answer)
  })
  each('tuilijj', 'ban', function (q, d) {
    var k = q.key.split(':'), n = +k[2], tw = k[3].split(','), tag = '推理 ban ' + d + ' ' + q.key
    var sols = perm(n).filter(function (pm) { return tw.every(function (w) { return (pm[+w[0]] === +w[1]) !== (pm[+w[2]] === +w[3]) }) })
    if (sols.length !== 1 || sols[0].join('') !== k[4]) bad(tag + ' 解 ' + sols.length + ' 组')
  })
  each('tuilijj', 'chao', function (q, d) {
    var k = q.key.split(':'), st = k[2].split(''), tag = '推理 chao ' + d + ' ' + q.key, want
    if (k[1] === 'seq') {
      var cur = st.slice()
      k[3].split(',').forEach(function (e) { var w = e[0], m = +e.slice(1), p = cur.indexOf(w); if (m > p) bad(tag + ' 超过的人数太多'); cur.splice(p, 1); cur.splice(p - m, 0, w) })
      want = cur.join('、')
    } else {
      var cnt = k[3].split('').map(Number)
      var sols = perm(st.length).map(function (pm) { return pm.map(function (i) { return st[i] }) }).filter(function (f) {
        return st.every(function (x, j) { return st.slice(0, j).filter(function (y) { return f.indexOf(y) > f.indexOf(x) }).length === cnt[j] })
      })
      if (sols.length !== 1) return bad(tag + ' 解 ' + sols.length + ' 组')
      want = sols[0].join('、')
    }
    if (q.answer !== want) bad(tag + ' 答案 ' + q.answer + ' 应 ' + want)
  })
}

/* 一下 17、18 时间的计算：从 key 另算，量钟面两根针 */
function sjHands(html) {
  var out = [], re = /<line class="(mh|hh)" x1="([\d.]+)" y1="([\d.]+)" x2="([-\d.]+)" y2="([-\d.]+)"/g, m
  while ((m = re.exec(html))) { var dx = +m[4] - +m[2], dy = +m[5] - +m[3]; out.push({ k: m[1], deg: (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360, len: Math.hypot(dx, dy) }) }
  return out
}
function sjFace(q, tag) {
  var mm = q.key.match(/clk=([\d,]+)/); if (!mm) return
  var ts = mm[1].split(',').map(Number), hs = sjHands(q.stemHTML || '')
  if (hs.length !== ts.length * 2) return bad(tag + ' 钟面针数不对')
  function ok(a, b) { var d = Math.abs(a - b) % 360; return Math.min(d, 360 - d) < 0.6 }
  ts.forEach(function (M, i) {
    var h = Math.floor(M / 60) % 12, m = M % 60
    if (!ok(hs[2 * i].deg, m * 6) || !ok(hs[2 * i + 1].deg, (h + m / 60) * 30)) bad(tag + ' 第 ' + (i + 1) + ' 个钟针不对')
  })
}
function sjF(M) { var h = Math.floor(M / 60), m = M % 60; return h + ':' + (m < 10 ? '0' : '') + m }
function sjD(d) { var h = Math.floor(d / 60), m = d % 60; return h ? h + '时' + (m ? m + '分' : '') : m + '分' }
function checkShijian() {
  if (!A.topics.shijian) return
  each('shijian', 'jia', function (q, d) {
    var k = q.key.split(':'), f = k[1], p = k.slice(2).map(Number), tag = '再过多久 ' + d + ' ' + q.key, want
    if (f === 'ke') want = sjF(p[0] + p[1])
    else if (f === 'che') want = sjF(p[0] + p[1] * (p[2] - 1))
    else if (f === 'chefan') want = sjF(p[0] - p[1]) + ' ' + sjF(p[0] + p[1])
    else if (f === 'jie') want = sjF(p[0] + p[1] * p[3] + p[2] * (p[3] - 1))
    else want = sjF(p[0] - p[1] + p[2])
    if (q.answer !== want) bad(tag + ' 答案 ' + q.answer + ' 应 ' + want)
    q.answer.split(' ').forEach(function (x) { var h = +x.split(':')[0]; if (h < 1 || h > 11) bad(tag + ' 超出上午') })
  })
  each('shijian', 'gui', function (q, d) {
    var k = q.key.split(':'), st = +k[1], g = +k[2], tag = '再过多久 gui ' + d + ' ' + q.key
    if (q.answer !== sjF(st + 3 * g)) bad(tag + ' 答案 ' + q.answer)
    if (k[3] !== 'clk=' + [st, st + g, st + 2 * g].join(',')) bad(tag + ' 钟面不是等差')
    sjFace(q, tag)
  })
}
function checkJingguo() {
  if (!A.topics.jingguo) return
  ;['jian', 'zhong'].forEach(function (v) {
    each('jingguo', v, function (q, d) {
      var k = q.key.split(':'), a = +k[1], b = +k[2], tag = '经过 ' + v + ' ' + d + ' ' + q.key
      if (k[0] === 'deng') {
        /* 等下一班：从到站那一分钟起，一分钟一分钟往后走，走到有车为止 */
        var f0 = a, g = b, at = +k[3], w = 0
        while (((at + w - f0) % g + g) % g !== 0 || at + w < f0) w++
        if (w < 3 || at <= f0 || at + w >= 720) bad(tag + ' 时刻不对')
        if (d !== 'L3') bad(tag + ' 等车只在挑战档')
        if (q.answer !== w + '分') bad(tag + ' 答案 ' + q.answer + ' 应 ' + w + '分')
        if (q.stem.indexOf(sjF(f0)) < 0 || q.stem.indexOf(sjF(at)) < 0 || q.stem.indexOf('每隔 ' + g + ' 分钟') < 0) bad(tag + ' 题干时刻不对')
        return
      }
      if (!(b > a) || b >= 720) bad(tag + ' 时刻不对')
      if (q.answer !== sjD(b - a)) bad(tag + ' 答案 ' + q.answer + ' 应 ' + sjD(b - a))
      if (v === 'jian' && (q.stem.indexOf(sjF(a)) < 0 || q.stem.indexOf(sjF(b)) < 0)) bad(tag + ' 题干时刻不对')
      if (/考试|烤箱|作业/.test(q.stem) && b - a > 120) bad(tag + ' 时间长得不合常理：' + q.stem)
      if (/电影/.test(q.stem) && b - a < 60) bad(tag + ' 电影太短：' + q.stem)
      if (v === 'zhong') sjFace(q, tag)
    })
  })
  each('jingguo', 'duan', function (q, d) {
    var k = q.key.split(':'), segs = k[2].split(',').map(function (x) { return x.split('-').map(Number) }), tag = '经过 duan ' + d + ' ' + q.key
    var tot = 0; segs.forEach(function (x) { if (x[1] <= x[0]) bad(tag + ' 段反了'); tot += x[1] - x[0]; if (q.stem.indexOf(sjF(x[0])) < 0 || q.stem.indexOf(sjF(x[1])) < 0) bad(tag + ' 题干缺时刻') })
    if (k[1] !== 'xue') for (var i = 1; i < segs.length; i++) if (segs[i][0] - segs[i - 1][1] < 5) bad(tag + ' 说中间休息，其实没有空')
    var want = k[1] === 'kao' ? tot + '分' : sjD(tot)
    if (q.answer !== want) bad(tag + ' 答案 ' + q.answer + ' 应 ' + want)
  })
}

/* 一下 19 剪拼和七巧板：七巧板按面积另算；小三角形数 SVG 多边形并按格子重算；拼长方形另写穷举 */
function checkJianpin() {
  if (!A.topics.jianpin) return
  var AR = [4, 4, 2, 1, 1, 2, 2]
  each('jianpin', 'qq', function (q, d) {
    var k = q.key.split(':'), tag = '七巧板 qq ' + d + ' ' + q.key, want
    var fixed = { kuai: 5, dasan: 4, zhengfang: 2, zhong: 2, ping: 2, quan: 7, liangda: 8, dazheng: 2 }
    if (k.length === 2) want = fixed[k[1]]
    else {
      var sum = k[2].split('').reduce(function (s, i) { return s + AR[+i] }, 0)
      want = k[1] === 'sum' ? sum : k[1] === 'qu' ? 16 - sum : sum / 2
    }
    if (q.answer !== want) bad(tag + ' 答案 ' + q.answer + ' 应 ' + want)
    if ((q.stemHTML.match(/<polygon/g) || []).length !== 7) bad(tag + ' 七巧板不是 7 块')
  })
  each('jianpin', 'san', function (q, d) {
    var k = q.key.split(':'), cells = k[1].split('_'), hv = k[2] === '-' ? [] : k[2].split('_'), tag = '七巧板 san ' + d + ' ' + q.key
    var want = cells.length * 2 + hv.length
    var n = (q.stemHTML.match(/<polygon/g) || []).length
    if (n !== want || q.answer !== want) bad(tag + ' 图 ' + n + ' 答 ' + q.answer + ' 应 ' + want)
  })
  each('jianpin', 'pin', function (q, d) {
    var k = q.key.split(':'), ps = k[1].split('|').map(function (p) { return p.split('_').map(function (c) { return c.split('.').map(Number) }) }), tag = '七巧板 pin ' + d + ' ' + q.key
    function orients(cs) {
      var o = []
      for (var f = 0; f < 2; f++) for (var r = 0; r < 4; r++) {
        var t = cs.map(function (c) { var x = f ? -c[0] : c[0], y = c[1]; for (var i = 0; i < r; i++) { var z = x; x = -y; y = z } return [x, y] })
        var mx = Math.min.apply(null, t.map(function (c) { return c[0] })), my = Math.min.apply(null, t.map(function (c) { return c[1] }))
        o.push(t.map(function (c) { return [c[0] - mx, c[1] - my] }))
      }
      return o
    }
    function tiles(a, b) {
      var n = a.length + b.length
      for (var w = 1; w <= n; w++) if (n % w === 0) {
        var h = n / w
        var ok = orients(a).some(function (oa) {
          for (var dx = 0; dx < w; dx++) for (var dy = 0; dy < h; dy++) {
            var grid = {}, fit = oa.every(function (c) { var x = c[0] + dx, y = c[1] + dy; if (x >= w || y >= h) return false; grid[x + ',' + y] = 1; return true })
            if (!fit) continue
            /* 剩下的格子是不是 b 的某个摆法 */
            var rest = []; for (var x = 0; x < w; x++) for (var y = 0; y < h; y++) if (!grid[x + ',' + y]) rest.push([x, y])
            if (rest.length !== b.length) continue
            var mx = Math.min.apply(null, rest.map(function (c) { return c[0] })), my = Math.min.apply(null, rest.map(function (c) { return c[1] }))
            var key = rest.map(function (c) { return (c[0] - mx) + ',' + (c[1] - my) }).sort().join(' ')
            if (orients(b).some(function (ob) { return ob.map(function (c) { return c.join(',') }).sort().join(' ') === key })) return true
          }
          return false
        })
        if (ok) return true
      }
      return false
    }
    var CI = ['①', '②', '③', '④'], good = []
    for (var a = 0; a < 4; a++) for (var b = a + 1; b < 4; b++) if (tiles(ps[a], ps[b])) good.push(CI[a] + CI[b])
    if (good.length !== 1 || q.answer !== good[0]) bad(tag + ' 能拼的有 ' + good.join(','))
  })
}

/* 一下 20、21 立体图形计数：从 key 的每摞高度另加；查往右往前不变高（顶都看得见）；画出来的面 = 块数 × 3 */
function ltParse(s) { return s.split('/').map(function (r) { return r.split('').map(Number) }) }
function ltMono(h) {
  for (var y = 0; y < h.length; y++) for (var x = 0; x < h[y].length; x++) {
    if (x && h[y][x] > h[y][x - 1]) return false
    if (y && h[y][x] > (h[y - 1][x] || 0)) return false
  }
  return true
}
function ltSum(h) { var s = 0; h.forEach(function (r) { r.forEach(function (n) { s += n }) }); return s }
function checkLitishu() {
  if (!A.topics.litishu) return
  ;['ceng', 'lie'].forEach(function (v) {
    each('litishu', v, function (q, d) {
      var h = ltParse(q.key.split(':')[1]), tag = '立体计数 ' + v + ' ' + d + ' ' + q.key
      if (!ltMono(h)) bad(tag + ' 有一摞被挡住看不见顶')
      var want = ltSum(h)
      if (q.answer !== want) bad(tag + ' 答案 ' + q.answer + ' 应 ' + want)
      if ((q.stemHTML.match(/<polygon/g) || []).length !== want * 3) bad(tag + ' 画的方块数不对')
    })
  })
  each('litishu', 'fu', function (q, d) {
    var k = q.key.split(':'), g = ltParse(k[2]), tag = '立体计数 fu ' + d + ' ' + q.key
    var nums = (q.stemHTML.match(/class="lt-n"[^>]*>(\d+)</g) || []).map(function (x) { return +x.match(/>(\d+)</)[1] })
    var sum = ltSum(g), cells = 0, mx = 0
    g.forEach(function (r) { r.forEach(function (n) { if (n) { cells++; mx = Math.max(mx, n) } }) })
    if (nums.length !== cells || nums.reduce(function (a, b) { return a + b }, 0) !== sum) bad(tag + ' 图上的数不对')
    var want = k[1] === 'sum' ? sum : g.length * g[0].length * mx - sum
    if (q.answer !== want) bad(tag + ' 答案 ' + q.answer + ' 应 ' + want)
  })
}

function checkLitishujj() {
  if (!A.topics.litishujj) return
  each('litishujj', 'tai', function (q, d) {
    var h = ltParse(q.key.split(':')[1]), tag = '立体进阶 tai ' + d + ' ' + q.key
    if (!ltMono(h)) bad(tag + ' 顶看不见')
    if (q.answer !== ltSum(h)) bad(tag + ' 答案 ' + q.answer)
    if ((q.stemHTML.match(/<polygon/g) || []).length !== ltSum(h) * 3) bad(tag + ' 画的块数不对')
  })
  each('litishujj', 'jiao', function (q, d) {
    var k = q.key.split(':'), sq = k[1] === 'sq', h = ltParse(k[2]), tag = '立体进阶 jiao ' + d + ' ' + q.key, n = h.length, want
    /* 墙角塔：第 y 行第 x 摞高 n − x − y；方塔：n − max(x, y) */
    h.forEach(function (r, y) { r.forEach(function (v, x) { if (v !== (sq ? n - Math.max(x, y) : n - x - y)) bad(tag + ' 不是' + (sq ? '方塔' : '墙角塔')) }) })
    if (!ltMono(h)) bad(tag + ' 顶看不见')
    /* 从上往下第 t 层：高度 ≥ n − t + 1 的摞数 */
    function lay(t) { var c = 0; h.forEach(function (r) { r.forEach(function (v) { if (v >= n - t + 1) c++ }) }); return c }
    if (k[3][0] === 'c') want = lay(+k[3].slice(1))
    else { want = 0; for (var t = +k[3] + 1; t <= n; t++) want += lay(t) }
    if (q.answer !== want) bad(tag + ' 答案 ' + q.answer + ' 应 ' + want)
  })
  each('litishujj', 'bu', function (q, d) {
    var k = q.key.split(':'), n = +k[1], h = ltParse(k[2]), tag = '立体进阶 bu ' + d + ' ' + q.key
    if (!ltMono(h)) bad(tag + ' 顶看不见')
    h.forEach(function (r) { r.forEach(function (v) { if (v > n) bad(tag + ' 超出大正方体') }) })
    if (h.length > n || h.some(function (r) { return r.length > n })) bad(tag + ' 超出大正方体')
    if (q.answer !== n * n * n - ltSum(h)) bad(tag + ' 答案 ' + q.answer)
  })
}

/* 一下 22 辐射型数阵：从 key 另写穷举（所有排列），问的位置只有一个值 */
function checkShuzhenfs() {
  if (!A.topics.shuzhenfs) return
  function perm(a) { if (a.length < 2) return [a.slice()]; var o = []; a.forEach(function (x, i) { perm(a.slice(0, i).concat(a.slice(i + 1))).forEach(function (p) { o.push([x].concat(p)) }) }); return o }
  ;['xian', 'zhong', 'suan'].forEach(function (v) {
    each('shuzhenfs', v, function (q, d) {
      var k = q.key.split(':'), n = +k[1], nums = k[2].split(',').map(Number), S = +k[3], fx = k[4].split(','), ask = +k[5], tag = '辐射数阵 ' + v + ' ' + d + ' ' + q.key
      var free = [], pool = nums.slice()
      fx.forEach(function (x, i) { if (x === '_') free.push(i); else pool.splice(pool.indexOf(+x), 1) })
      if (pool.length !== free.length) return bad(tag + ' 已填的数不对')
      if (pool.length > 7) return /* 九个全空太慢：中间数用线和数和另算 */ (function () {
        var tot = nums.reduce(function (a, b) { return a + b }, 0), c = (n * S - tot) / (n - 1)
        if (q.answer !== c) bad(tag + ' 中间应 ' + c)
      })()
      var vals = {}
      perm(pool).forEach(function (pm) {
        var a = fx.map(function (x) { return x === '_' ? null : +x })
        free.forEach(function (p, i) { a[p] = pm[i] })
        for (var j = 0; j < n; j++) if (a[1 + 2 * j] + a[0] + a[2 + 2 * j] !== S) return
        vals[a[ask]] = 1
      })
      var ks = Object.keys(vals)
      if (ks.length !== 1 || +ks[0] !== q.answer) bad(tag + ' 可能的值 ' + ks.join(','))
    })
  })
}

/* 一下 23 封闭型数阵：从 key 另写全排列穷举 */
function checkShuzhenfb() {
  if (!A.topics.shuzhenfb) return
  var SH = { tri: [[0, 3, 1], [1, 4, 2], [2, 5, 0]], sq: [[0, 4, 1], [1, 5, 2], [2, 6, 3], [3, 7, 0]], ring: [[0, 1, 2, 3], [2, 3, 4, 5]] }
  function perm(a) { if (a.length < 2) return [a.slice()]; var o = []; a.forEach(function (x, i) { perm(a.slice(0, i).concat(a.slice(i + 1))).forEach(function (p) { o.push([x].concat(p)) }) }); return o }
  function sols(sh, nums, S, fixed) {
    return perm(nums).filter(function (a) {
      for (var p in fixed) if (a[p] !== fixed[p]) return false
      return SH[sh].every(function (l) { return l.reduce(function (s, p) { return s + a[p] }, 0) === S })
    })
  }
  function run(v, sh) {
    each('shuzhenfb', v, function (q, d) {
      var k = q.key.split(':'), tag = '封闭数阵 ' + v + ' ' + d + ' ' + q.key
      if (v === 'quan') {
        var nums = k[1].split(',').map(Number), S = +k[2], g = k[3].split('='), fx = {}; fx[+g[0]] = +g[1]
        var ss = sols('ring', nums, S, fx), ask = +g[0] === 2 ? 3 : 2, vs = {}
        ss.forEach(function (a) { vs[a[ask]] = 1 })
        var ks = Object.keys(vs); if (ks.length !== 1 || +ks[0] !== q.answer) bad(tag + ' 可能 ' + ks.join(','))
        return
      }
      var nums2 = k[2].split(',').map(Number), S2 = +k[3]
      if (k[1] === 'sum') {
        var all = sols(sh, nums2, S2, {}), cs = sh === 'tri' ? [0, 1, 2] : [0, 1, 2, 3], vv = {}
        all.forEach(function (a) { vv[cs.reduce(function (s, c) { return s + a[c] }, 0)] = 1 })
        var kk = Object.keys(vv); if (kk.length !== 1 || +kk[0] !== q.answer) bad(tag + ' 角和可能 ' + kk.join(','))
      } else {
        var vals = k[4].split(','), fx2 = {}, askP = -1
        vals.forEach(function (x, i) { if (x === '?') askP = i; else if (x !== '_') fx2[i] = +x })
        var s2 = sols(sh, nums2, S2, fx2), v2 = {}
        s2.forEach(function (a) { v2[a[askP]] = 1 })
        var k2 = Object.keys(v2); if (k2.length !== 1 || +k2[0] !== q.answer) bad(tag + ' 可能 ' + k2.join(','))
      }
    })
  }
  run('jiao', 'tri'); run('fang', 'sq'); run('quan', 'ring')
}

/* 一下 24 数的拆分：另写一套（数组计数）枚举 */
function checkChaifen() {
  if (!A.topics.chaifen) return
  function count(n, k, lo, mode) {
    /* 枚举所有不减序列：用整数分拆的另一种写法——从大到小 */
    var c = 0
    ;(function rec(rest, max, arr) {
      if (rest === 0) {
        if (arr.length < 2 || (k && arr.length !== k)) return
        if (mode === 'diff' && new Set(arr).size !== arr.length) return
        if (mode === 'notsame' && arr.every(function (x) { return x === arr[0] })) return
        c++; return
      }
      for (var x = Math.min(rest, max); x >= lo; x--) rec(rest - x, x, arr.concat([x]))
    })(n, n, [])
    return c
  }
  ;['quan', 'tiao', 'ying'].forEach(function (v) {
    each('chaifen', v, function (q, d) {
      var k = q.key.split(':'), n = +k[1], kk = k[2] === 'any' ? 0 : +k[2], lo = +k[3], mode = k[4]
      var want = count(n, kk, lo, mode)
      if (q.answer !== want) bad('拆分 ' + v + ' ' + d + ' ' + q.key + ' 答案 ' + q.answer + ' 应 ' + want)
      if (q.stem.indexOf(String(n)) < 0) bad('拆分 题干没有 ' + n)
    })
  })
}

/* 一下 25 可能性：从 key 另判 */
function checkKenengxing() {
  if (!A.topics.kenengxing) return
  var FA = ['一定', '不可能', '可能', '一定', '不可能', '一定', '可能', '不可能']
  each('kenengxing', 'ding', function (q, d) {
    var k = q.key.split(':'), tag = '可能性 ding ' + d + ' ' + q.key, want
    if (k[1] === 'fact') want = FA[+k[2]]
    else if (k[1] === 'bag') {
      var cs = {}; k[2].split(',').forEach(function (x) { cs[x[0]] = +x.slice(1) })
      var tot = 0; Object.keys(cs).forEach(function (c) { tot += cs[c] })
      var t = cs[k[3]] || 0
      want = t === tot ? '一定' : t === 0 ? '不可能' : '可能'
    } else {
      var f = +k[2], kk = +k[4]
      want = k[3] === 'buneng' ? '一定' : (kk >= 1 && kk <= f ? '可能' : '不可能')
    }
    if (q.answer !== want) bad(tag + ' 答案 ' + q.answer + ' 应 ' + want)
  })
  each('kenengxing', 'da', function (q, d) {
    var k = q.key.split(':'), tag = '可能性 da ' + d + ' ' + q.key, cnt = {}
    if (k[1] === 'pie') k[2].split('').forEach(function (c) { cnt[c] = (cnt[c] || 0) + 1 })
    else k[2].split(',').forEach(function (x) { cnt[x[0]] = +x.slice(1) })
    var cs = Object.keys(cnt), vs = cs.map(function (c) { return cnt[c] })
    var tgt = k[3] === 'da' ? Math.max.apply(null, vs) : Math.min.apply(null, vs)
    var who = cs.filter(function (c) { return cnt[c] === tgt })
    if (who.length !== 1 || q.answer !== who[0] + '色') bad(tag + ' 答案 ' + q.answer)
    if (/个.卡片|摸一个.*卡片/.test(q.stem) || /卡片/.test(q.stem) && /\d 个/.test(JSON.stringify(q.solution))) bad(tag + ' 卡片要说张：' + q.stem)
    if (k[1] === 'pie' && (q.stemHTML.match(/<text/g) || []).length !== k[2].length) bad(tag + ' 转盘格数不对')
  })
  each('kenengxing', 'jie', function (q, d) {
    var k = q.key.split(':'), a = +k[1], b = +k[2], n = +k[3], c = 0
    for (var x = 0; x <= n; x++) if (x <= a && n - x <= b) c++
    if (q.answer !== c) bad('可能性 jie ' + q.key + ' 答案 ' + q.answer + ' 应 ' + c)
  })
}

/* 一下 26 付钱：另写 DP 算最少张数、另加钱数 */
function checkFuqian() {
  if (!A.topics.fuqian) return
  var V = [500, 200, 100, 50, 10, 5, 1]
  function yuanS(j) { var y = Math.floor(j / 10), a = j % 10; return (y ? y + '元' : '') + (a ? a + '角' : '') || '0元' }
  function minCoins(total, lim) {
    /* 有界背包 DP */
    var INF = 1e9, dp = [0]; for (var t = 1; t <= total; t++) dp.push(INF)
    V.forEach(function (v, i) {
      var c = lim[i]
      for (var u = 0; u < c && u < 200; u++) for (var t2 = total; t2 >= v; t2--) if (dp[t2 - v] + 1 < dp[t2]) dp[t2] = dp[t2 - v] + 1
    })
    return dp[total]
  }
  each('fuqian', 'huan', function (q, d) {
    var u = q.key.split(':')[1].split(',').map(Number), tot = 0
    u.forEach(function (k, i) { tot += k * V[i] })
    if (q.answer !== yuanS(tot)) bad('付钱 huan ' + q.key + ' 答案 ' + q.answer + ' 应 ' + yuanS(tot))
  })
  each('fuqian', 'shao', function (q, d) {
    var p = +q.key.split(':')[1], want = minCoins(p, [99, 99, 99, 99, 99, 99, 99])
    if (q.answer !== want) bad('付钱 shao ' + q.key + ' 答案 ' + q.answer + ' 应 ' + want)
  })
  each('fuqian', 'you', function (q, d) {
    var k = q.key.split(':'), p = +k[1], lim = k[2].split(',').map(Number), want = minCoins(p, lim)
    if (q.answer !== want) bad('付钱 you ' + q.key + ' 答案 ' + q.answer + ' 应 ' + want)
  })
}

/* 一下 27 有几种付法：另算 */
function checkFuqian2() {
  if (!A.topics.fuqian2) return
  function yS(j) { var y = Math.floor(j / 10), a = j % 10; return (y ? y + '元' : '') + (a ? a + '角' : '') || '0元' }
  each('fuqian2', 'fa', function (q, d) {
    var k = q.key.split(':'), v = k[1].split(',').map(Number), l = k[2].split(',').map(Number), T = +k[3], c = 0
    /* 逐个面额递推计数 */
    var ways = [1]; for (var t = 1; t <= T; t++) ways.push(0)
    v.forEach(function (val, i) {
      var nw = ways.map(function () { return 0 })
      for (var t2 = 0; t2 <= T; t2++) if (ways[t2]) for (var u = 0; u <= l[i] && t2 + u * val <= T; u++) nw[t2 + u * val] += ways[t2]
      ways = nw
    })
    c = ways[T]
    if (q.answer !== c) bad('付法 fa ' + q.key + ' 答案 ' + q.answer + ' 应 ' + c)
  })
  each('fuqian2', 'mai', function (q, d) {
    var k = q.key.split(':'), pr = k[1].split(',').map(Number), S = +k[2], hit = []
    for (var m = 1; m < 1 << pr.length; m++) { var t = 0; for (var j = 0; j < pr.length; j++) if (m >> j & 1) t += pr[j]; if (t === S) hit.push(m) }
    if (hit.length !== 1) return bad('付法 mai ' + q.key + ' 买法 ' + hit.length + ' 种')
    var idx = []; for (var j2 = 0; j2 < pr.length; j2++) if (hit[0] >> j2 & 1) idx.push(j2)
    if (idx.join('') !== k[3]) bad('付法 mai ' + q.key + ' 买的不对')
  })
  each('fuqian2', 'zhao', function (q, d) {
    var k = q.key.split(':'), p = +k[1], m = +k[2], n = 0
    while ((n + 1) * p <= m) n++
    var want = n + ' ' + yS(m - n * p)
    if (q.answer !== want) bad('付法 zhao ' + q.key + ' 答案 ' + q.answer + ' 应 ' + want)
  })
}

/* 一下 28 敲钟和植树：从 key 另算 */
function checkZhishu() {
  if (!A.topics.zhishu) return
  each('zhishu', 'dao', function (q, d) {
    var k = q.key.split(':'), p = k.slice(2).map(Number), want
    if (k[1] === 'one') want = (p[0] - 1) * p[1]
    else { if (p[1] % (p[0] - 1)) bad('敲钟 dao 除不尽 ' + q.key); want = p[1] / (p[0] - 1) * (p[2] - 1) }
    if (q.answer !== want) bad('敲钟 dao ' + q.key + ' 答案 ' + q.answer + ' 应 ' + want)
  })
  each('zhishu', 'jian', function (q, d) {
    var k = q.key.split(':'), p = k.slice(2).map(Number), want
    if (k[1] === 'jieti') want = (p[0] - 1) * p[1]
    else { if (p[1] % (p[0] - 1)) bad('敲钟 jian 除不尽 ' + q.key); want = p[1] / (p[0] - 1) * (p[2] - 1) }
    if (q.answer !== want) bad('敲钟 jian ' + q.key + ' 答案 ' + q.answer + ' 应 ' + want)
  })
  each('zhishu', 'shu', function (q, d) {
    var k = q.key.split(':'), n = +k[2], g = +k[3], want = { hua: n - 1, liang: n + 1, chang: (n - 1) * g, qi: (n - 1) * g }[k[1]]
    if (q.answer !== want) bad('敲钟 shu ' + q.key + ' 答案 ' + q.answer + ' 应 ' + want)
  })
}

function checkJianpinJian() {
  if (!A.topics.jianpin) return
  each('jianpin', 'jian', function (q, d) {
    var k = q.key.split(':'), w = +k[2], h = +k[3], s = +k[4]
    if (q.answer !== w + ' ' + h) bad('剪拼 jian ' + q.key + ' 答案 ' + q.answer)
    /* 从卷子上那张图量：四边形面积 = 长 × 宽，两腰一样斜（梯形）或同方向斜（平行四边形），高 = 宽 */
    var pg = /<polygon points="([^"]+)"/.exec(q.stemHTML)[1].trim().split(/\s+/).map(function (t) { return t.split(',').map(Number) })
    var ar = 0
    pg.forEach(function (p, i) { var z = pg[(i + 1) % 4]; ar += p[0] * z[1] - z[0] * p[1] })
    var ys = pg.map(function (p) { return p[1] }), cell = (Math.max.apply(null, ys) - Math.min.apply(null, ys)) / h
    if (pg.length !== 4 || Math.abs(Math.abs(ar) / 2 / cell / cell - w * h) > 0.01) bad('剪拼 jian ' + q.key + ' 图的面积和长方形对不上')
    if (d !== 'L3' && w <= h) bad('剪拼 jian ' + q.key + ' 长不比宽长')
    if (k[1] === 'T' || k[1] === 'D') {
      var top = Math.abs(pg[1][0] - pg[0][0]) / cell, bot = Math.abs(pg[2][0] - pg[3][0]) / cell
      if (Math.abs(Math.abs(top - bot) - 2 * s) > 0.01 || Math.abs(pg[0][0] + pg[1][0] - pg[2][0] - pg[3][0]) > 0.01) bad('剪拼 jian ' + q.key + ' 梯形两腰不一样斜')
      if (d === 'L1' || q.stem.indexOf('梯形') < 0) bad('剪拼 jian ' + q.key + ' 梯形档位或题干不对')
      return
    }
    if (s < 1 || s >= w) bad('剪拼 jian ' + q.key + ' 错开太多，一刀剪不出')
    if (d === 'L3' && w !== h) bad('剪拼 jian 挑战应是正方形 ' + q.key)
  })
}

/* 二下 01 有余数的除法：被除数、除数一个一个试，用连减算商和余数 */
function checkYushu1() {
  function dm(N, d) { var q = 0; while (N >= d) { N -= d; q++ } return q + '……' + N }
  each('yushu1', 'shang', function (q) {
    var n = nums(q.stem), a = dm(n[0], n[1]), p = a.split('……').map(Number)
    if (q.theme === 'ji') a = p[0]; if (q.theme === 'sheng' || q.theme === 'jian') a = p[1]
    if (q.theme === 'cuo' && (n[1] * n[2] + n[3] !== n[0] || n[3] < n[1])) bad('余数 cuo 错得不对 ' + q.stem)
    if (!p[1] || a !== q.answer) bad('余数 shang ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('yushu1', 'zui', function (q) {
    var n = nums(q.stem.replace('（余数不是 0）', '').replace('都不是 0', '')), t = q.theme, ok = [], N, d
    if (t === 'chu' || t === 'chuN') { for (d = 1; d < 30; d++) for (N = 0; N < 300; N++) if (dm(N, d) === n[0] + '……' + n[1]) ok.push(t === 'chu' ? d : N) } else {
      for (N = 1; N < 200; N++) { var p = dm(N, n[0]).split('……').map(Number); if (p[1] && (t === 'yiyang' ? p[0] === p[1] : p[0] === n[1])) ok.push(t === 'yu' ? p[1] : N) }
    }
    var a = t === 'ji' ? ok.length : /最大/.test(q.stem) ? Math.max.apply(null, ok) : Math.min.apply(null, ok)
    if (a !== q.answer) bad('余数 zui ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('yushu1', 'bei', function (q) {
    var n = nums(q.stem), t = q.theme, d = n[0], k = n[1], r = n[2], a = 0
    if (t === 'zhai') r = d - n[2]
    if (t === 'cuo') { d = n[1]; k = n[2]; r = n[3] }
    while (dm(a, d) !== k + '……' + r) if (++a > 200) break
    if (t === 'huan') a = +dm(a, n[3]).split('……')[1]
    if (t === 'cuo') a = dm(a, n[0])
    if (r >= d || a !== q.answer) bad('余数 bei ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('yushu1', 'chu', function (q) {
    var n = nums(q.stem), t = q.theme, ok = []
    for (var d = 1; d <= (t === 'yi' || t === 'cai' ? 9 : 100); d++) { var p = dm(n[0], d).split('……').map(Number); if (t === 'yi' || t === 'cai' ? p[1] === n[1] : p[0] === n[1] && p[1] === n[2]) ok.push(d) }
    if (ok.length !== 1 || ok[0] !== q.answer) bad('余数 chu ' + q.stem + q.answer + ' 应 ' + ok)
  })
}

/* 二下 02 余数的应用：一个一个发、一条一条坐，数出来 */
function checkYushu2() {
  function bags(T, k) { var o = []; while (T > 0) { o.push(Math.min(k, T)); T -= k } return o }
  function deal(T, k) { var p = Array(k).fill(0); while (T >= k) { for (var i = 0; i < k; i++) p[i]++; T -= k } return [p[0], T] }
  each('yushu2', 'jin', function (q) {
    var n = nums(q.stem), b = q.theme === 'he' ? bags(n[0] + n[1], n[2]) : bags(n[0], n[1]), k = n[n.length - 1], z = b[b.length - 1], a = q.theme === 'zui' ? z : q.theme === 'kong' ? k - z : b.length
    if (z === k || a !== q.answer) bad('余用 jin ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('yushu2', 'qu', function (q) {
    var n = nums(q.stem), a, t = q.theme
    if (t === 'tao') { a = 0; while (n[2] >= n[0] && n[3] >= n[1]) { n[2] -= n[0]; n[3] -= n[1]; a++ } }
    else if (t === 'cha') { var b0 = deal(n[0], n[1])[0]; a = 1; while (deal(n[0] + a, n[1])[0] === b0) a++ }
    else a = t === 'yong' ? deal(n[0] - n[1], n[2])[0] : deal(n[0], n[1])[0]
    if (a !== q.answer) bad('余用 qu ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('yushu2', 'duo', function (q) {
    var n = nums(q.stem), t = q.theme, a = 0, ok = [], N, p
    if (t === 'tian') while (deal(n[0] + a, n[1])[1]) a++
    else if (t === 'na') while (deal(n[0] - a, n[1])[1]) a++
    else if (t === 'shuang') { for (N = n[1] + 1; N < n[0]; N++) if (deal(N, n[2])[1] === n[4] && deal(N, n[5])[1] === n[4]) ok.push(N); if (ok.length !== 1 || n[7] !== n[4]) bad('余用 shuang 不唯一 ' + q.stem + ok); a = ok[0] }
    else { for (N = 1; N < 200; N++) { p = deal(N, n[0]); if (p[0] === n[1] && p[1]) ok.push(N) } a = t === 'cha' ? ok.length : t === 'duo' ? ok[ok.length - 1] : ok[0] }
    if (a !== q.answer) bad('余用 duo ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('yushu2', 'zi', function (q) {
    var n = nums(q.stem), t = q.theme, p, a
    if (t === 'liu') a = deal(n[0], n[1])[1]
    if (t === 'dou') { p = deal(n[1], n[0]); a = p[0] + p[1] }
    if (t === 'shi' || t === 'shisheng') a = deal(n[1], n[0] + 1)[t === 'shi' ? 0 : 1]
    if (t === 'lai') a = deal(n[1], n[0] + 1 + n[2])[0]
    if (a !== q.answer) bad('余用 zi ' + q.stem + q.answer + ' 应 ' + a)
  })
}

/* 二下 03 乘除巧算（进阶）：从左往右老老实实算；解析里每一串等号两边也都重算 */
function checkChengchujj() {
  function ev(e) { e = e.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-'); if (!/^[\d\s*\/+()-]+$/.test(e)) return NaN; return Function('return ' + e)() }
  ;['cou', 'bu', 'ti', 'huan'].forEach(function (v) {
    each('chengchujj', v, function (q, d) {
      var e = q.stem.match(/　(.*) =$/)[1], a = ev(e)
      if (a !== q.answer || a % 1 || a > 100000) bad('乘除巧算 ' + v + ' ' + e + ' ' + q.answer + ' 应 ' + a)
      if (d === 'L1' && a > 10000) bad('乘除巧算 入门太大 ' + e)
      q.solution.forEach(function (x) {
        (x.text.match(/[\d()][\d\s()×÷+−=]*=[\d\s()×÷+−=]*\d/g) || []).forEach(function (l) { var p = l.split('=').map(ev); if (p.some(function (z) { return z !== p[0] })) bad('乘除巧算 解析算错 ' + e + ' | ' + l) })
      })
    })
  })
}

/* 二下 04 奇数和偶数（进阶）：真的乘出来、每种加减都填一遍、真的翻、真的把数列写出来 */
function checkJioushujj() {
  function word(b) { return b ? '奇数' : '偶数' }
  each('jioushujj', 'ji', function (q) {
    var t = q.theme, n = nums(q.stem), a, m
    function prod(e) { return e.split('+').reduce(function (z, p) { return z + nums(p).reduce(function (x, y) { return BigInt(x) * BigInt(y) }, 1n) }, 0n) % 2n === 1n }
    if (t === 'shu') { m = q.stem.split('？　')[1].split('，　').filter(prod).length; a = q.stem.indexOf('积是奇数') >= 0 ? m : q.stem.split('，　').length - m }
    if (t === 'shi') a = word(prod(q.stem.split('？　')[1]))
    if (t === 'dui') { a = 0; for (var i = 1; i <= n[1]; i++) for (var j = i + 1; j <= n[1]; j++) if ((i * j % 2 === 1) === (q.stem.indexOf('积是奇数') >= 0)) a++ }
    if (t === 'jia') { var T = nums(q.stem.split('？　')[1]), ok = []; T.forEach(function (x, i) { for (var p = 1; p < 60; p++) for (var r = 1; r < 60; r++) if (n[0] * p + n[1] * r === x) { ok[i] = 1 } }); a = ['①', '②', '③'].filter(function (_, i) { return ok[i] }).join('') }
    if (a !== q.answer) bad('奇偶进阶 ji ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('jioushujj', 'huan', function (q) {
    var p = q.stem.split('　'), L = nums(p[1]), S = new Set(), i, x, m, c = nums(p.slice(2).join(' ')), a
    for (m = 0; m < 1 << (L.length - 1); m++) { x = L[0]; for (i = 1; i < L.length; i++) x += m >> (i - 1) & 1 ? L[i] : -L[i]; S.add(x) }
    a = q.theme === 'xuan' ? c.map(function (y, i) { return S.has(y) ? '①②③'[i] : '' }).join('') : c.filter(function (y) { return S.has(y) }).length
    var yan = q.solution.filter(function (y) { return /验一验|举个例子/.test(y.tag) })[0].text.replace(/−/g, '-').replace(/[ ✓。]/g, '').split('=')
    if (a !== q.answer || Function('return ' + yan[0])() !== +yan[1]) bad('奇偶进阶 huan ' + q.stem + q.answer + ' 应 ' + a)
  })
  /* 状态写成一串 0/1，广搜 */
  var memo = {}
  function can(n, up, k) {
    var key = [n, up, k].join(); if (key in memo) return memo[key]
    var s = (1 << up) - 1, seen = {}, qq = [s], ms = [], m
    for (m = 1; m < 1 << n; m++) { var c = 0; for (var b = m; b; b &= b - 1) c++; if (c === k) ms.push(m) }
    seen[s] = 1
    while (qq.length) { var u = qq.pop(); if (!u) return memo[key] = true; for (var i = 0; i < ms.length; i++) { var v = u ^ ms[i]; if (!seen[v]) { seen[v] = 1; qq.push(v) } } }
    return memo[key] = false
  }
  each('jioushujj', 'fan', function (q) {
    var n = nums(q.stem), a
    if (q.theme === 'xuan') a = n.slice(1).map(function (k, i) { return can(n[0], n[0], k) ? '①②③'[i] : '' }).join('')
    else if (q.theme === 'hun') { if (n[1] + n[2] !== n[0]) bad('奇偶进阶 灯数不对 ' + q.stem); a = can(n[0], n[1], n[3]) ? '能' : '不能' } else a = can(n[0], n[0], n[1]) ? '能' : '不能'
    if (a !== q.answer) bad('奇偶进阶 fan ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('jioushujj', 'lun', function (q) {
    var L = nums(q.stem.split('……')[0]).map(BigInt), N = nums(q.stem.split('）前')[1])[0], k = q.theme === 'tu' ? 2 : 3, i, sh = L.length, B = L.slice(0, q.theme === 'jia' ? 2 : k)
    for (i = B.length; i < Math.max(N, sh); i++) B.push(q.theme === 'jia' ? B[i - 1] + B[1] - B[0] : B[i - 1] + B[i - 2] + (k === 3 ? B[i - 3] : 0n))
    L.forEach(function (x, i) { if (x !== B[i]) bad('奇偶进阶 lun 数列写错 ' + q.stem) })
    var od = B.slice(0, N).filter(function (x) { return x % 2n === 1n }).length, a = q.stem.indexOf('几个奇数') >= 0 ? od : N - od
    if (a !== q.answer) bad('奇偶进阶 lun ' + q.stem + q.answer + ' 应 ' + a)
  })
}

/* 二下 06 和差问题：每人几个，一个一个试 */
function checkHecha() {
  function find(ok) { var h = []; for (var a = 0; a <= 120; a++) for (var b = 0; b <= 120; b++) if (ok(a, b)) h.push([a, b]); return h }
  function one(q, h, i, w) { if (h.length !== 1 || h[0][i] !== q.answer || q.answer < 1) bad('和差 ' + w + ' ' + q.stem + q.answer + ' 应 ' + JSON.stringify(h.slice(0, 3))) }
  each('hecha', 'qiu', function (q) {
    var n = nums(q.stem), t = q.theme
    if (t === 'geng') return one(q, find(function (a, b) { return a + b === n[0] && a + n[1] - b === n[2] }), 1, t)
    var m = q.stem.match(/^(..)和(..)一共/), w = q.stem.match(/。(..)有几/)[1]
    one(q, find(function (a, b) { return a + b === n[0] && a - b === n[1] }), w === m[1] ? 0 : 1, t)
  })
  each('hecha', 'cang', function (q) {
    var n = nums(q.stem), t = q.theme, m = q.stem.match(/^(..)和(..)/), B = q.stem.match(/。(?:原来)?(..)(?:有几|每天[^。]*几)[^。]*？$/)
    var h = t === 'yi' ? find(function (a, b) { return a + b === n[0] && a - n[1] === b + n[1] }) : t === 'haiduo' ? find(function (a, b) { return a + b === n[0] && a - n[1] - b - n[1] === n[2] }) : t === 'ping' ? find(function (a, b) { return a + b === 2 * n[0] && a - b === n[1] }) : find(function (a, b) { return (a + b) * n[0] === n[1] && a - b === n[2] })
    one(q, h, B[1] === m[1] ? 0 : 1, t)
  })
  each('hecha', 'san', function (q) {
    var n = nums(q.stem), t = q.theme, h = [], i = q.stem.split('。')[1].match(/^(一组|第一)/) ? 0 : 2
    for (var c = 1; c < 60; c++) { var a, b; if (t === 'yi') { b = c; a = b + n[1] } if (t === 'er') a = b = c + n[1]; if (t === 'lian') { b = c + n[2]; a = b + n[1] } if (t === 'zhong') { a = c + n[1]; b = c + n[2] } if (a + b + c === n[0]) h.push([a, b, c]) }
    one(q, h, i, t)
  })
}

/* 二下 07 认识倍：一份从 1 试起，用连加代替乘 */
function checkBeishu() {
  function ti(b, k) { var t = 0; while (k-- > 0) t += b; return t }
  function first(ok) { var h = []; for (var x = 0; x <= 200; x++) if (ok(x)) h.push(x); return h.length === 1 ? h[0] : 'x' + h }
  each('beishu', 'cheng', function (q) {
    var n = nums(q.stem), t = q.theme, b = n[0], a = ti(b, n[1])
    if (t === 'duo') a += n[2]; if (t === 'shao') a -= n[2]; if (t === 'he') a += b; if (t === 'cha') a -= b; if (t === 'lian') a = ti(a, n[2])
    if ((t === 'shao') !== /倍少/.test(q.stem) || a !== q.answer) bad('倍 cheng ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('beishu', 'ji', function (q) {
    var n = nums(q.stem), t = q.theme, A = t === 'yu' ? n[0] - n[1] : t === 'bian' ? (q.stem.indexOf('得到') >= 0 ? n[0] + n[2] : n[0] - n[2]) : n[0]
    var a = first(function (k) { return ti(n[1], k) === A }); if (a !== q.answer) bad('倍 ji ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('beishu', 'chu', function (q) {
    var n = nums(q.stem), t = q.theme, m = t === 'zheng' ? 0 : n[2] * (/倍少/.test(q.stem) ? -1 : 1), a = first(function (x) { return ti(x, n[1]) + m === n[0] })
    if (t === 'lian') a = first(function (x) { return ti(ti(x, n[3]), n[1]) + n[2] === n[0] })
    if (a !== q.answer || t !== 'lian' && t !== 'zheng' && m < 0 && -m >= a) bad('倍 chu ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('beishu', 'zai', function (q) {
    var n = nums(q.stem), t = q.theme, a = first(function (x) { return t === 'lai' ? n[0] + x === ti(n[1], n[2]) : t === 'na' ? n[0] - x === ti(n[1], n[2]) : n[1] > x && n[0] === ti(n[1] - x, n[2]) })
    if (a !== q.answer) bad('倍 zai ' + q.stem + q.answer + ' 应 ' + a)
  })
}

/* 二下 08 和倍问题：小的从 1 试起 */
function checkHebei() {
  function first(ok) { var h = []; for (var x = 0; x <= 120; x++) if (ok(x)) h.push(x); return h.length === 1 ? h[0] : 'x' + h }
  function nm(q) { return q.stem.match(/。([^。，]+?)(?:原来)?有几[^。]*？$/) }
  each('hebei', 'he', function (q) {
    var n = nums(q.stem), t = q.theme, a, x
    if (t === 'gei') { var m = q.stem.match(/^(..)和(..)一共/), bk = q.stem.indexOf('。' + m[2] + '给了') >= 0 ? -1 : 1; a = first(function (b) { var b1 = b + bk * n[1], a1 = n[0] - b1; return b1 > 0 && a1 === b1 * n[2] }) }
    else if (t === 'chi') a = first(function (b) { return b > 0 && n[0] - b - n[1] === b * n[2] })
    else { x = first(function (b) { return b > 0 && n[0] - b === b * n[1] }); a = t === 'fen' ? x : t === 'da' ? n[0] - x : n[0] - 2 * x }
    if (a !== q.answer) bad('和倍 he ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('hebei', 'duo', function (q) {
    var n = nums(q.stem), m = n[2] * (/倍少/.test(q.stem) ? -1 : 1), b = first(function (b) { return n[0] - b === b * n[1] + m }), who = nm(q)[1], a = q.stem.indexOf(who) === 0 ? n[0] - b : b
    if (a !== q.answer) bad('和倍 duo ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('hebei', 'san', function (q) {
    var n = nums(q.stem), t = q.theme, L = q.stem.split('，')[0].replace(/^.*(有|了)/, '').split(/、|和/), h = []
    for (var c = 1; c < 60; c++) { var b, a; if (t === 'ge' || t === 'geduo') { a = c * n[1]; b = c * n[2] + (n[3] || 0) } if (t === 'lian') { b = c * n[1]; a = b * n[2] } if (t === 'he') { b = c * n[1]; a = b + c } if (a + b + c === n[0]) h.push([a, b, c]) }
    var i = L.indexOf(nm(q)[1])
    if (L.length !== 3 || i < 0 || h.length !== 1 || h[0][i] !== q.answer) bad('和倍 san ' + q.stem + q.answer + ' 应 ' + JSON.stringify(h) + i)
  })
}

/* 二下 09 差倍问题：两个数从小到大试，按题面真的给一给、剪一剪 */
function checkChabei() {
  function find(ok) { var h = []; for (var a = 1; a <= 130; a++) for (var b = 1; b <= 130; b++) if (ok(a, b)) h.push([a, b]); return h }
  function res(q, h, get, w) { var a = h.length === 1 ? get(h[0][0], h[0][1]) : 'x' + h.length; if (a !== q.answer) bad('差倍 ' + w + ' ' + q.stem + q.answer + ' 应 ' + a) }
  each('chabei', 'cha', function (q) {
    var n = nums(q.stem), t = q.theme, m = t === 'duo' ? n[1] : t === 'shao' ? -n[1] : 0, df = n[n.length - 1]
    res(q, find(function (a, b) { return a === b * n[0] + m && a - b === df }), function (a, b) { return t === 'he' ? a + b : t === 'da' ? a : b }, 'cha')
  })
  each('chabei', 'yi', function (q) {
    var n = nums(q.stem), t = q.theme, x = t === 'duo' ? n.shift() : 0
    res(q, find(function (a, b) { return a - b === x && b > n[0] && a + n[0] === (b - n[0]) * n[1] }), function (a, b) { return t === 'xian' ? a + n[0] : b }, 'yi')
  })
  each('chabei', 'bian', function (q) {
    var n = nums(q.stem), t = q.theme, h = [], x
    for (x = 1; x < 130; x++) if (t === 'jian' ? x > n[0] && x === (x - n[0]) * n[1] : t === 'jie' ? x > n[0] && x + n[1] === (x - n[0]) * n[2] : t === 'tong' ? x < n[1] && n[0] - x === (n[1] - x) * n[2] : n[0] + x === (n[1] + x) * n[2]) h.push(x)
    if (h.length !== 1 || h[0] !== q.answer) bad('差倍 bian ' + q.stem + q.answer + ' 应 ' + h)
  })
}

/* 二下 10 年龄问题：一年一年地过 */
function checkNianling() {
  function one(q, h, w) { if (h.length !== 1 || h[0] !== q.answer) bad('年龄 ' + w + ' ' + q.stem + q.answer + ' 应 ' + h.slice(0, 4)) }
  each('nianling', 'cha', function (q) {
    var n = nums(q.stem), t = q.theme, h = [], y, a, b
    if (t === 'nian') { a = n[0]; b = a * n[1]; return one(q, [b - a], t) }
    if (t === 'xian') return one(q, [n[2] - n[1] + n[0]], t)
    a = n[0]; b = n[1]
    if (t === 'dang') { while (a < n[2]) { a++; b++ } h = [b] }
    if (t === 'sui') { while (b < n[2]) { a++; b++ } h = [a] }
    if (t === 'bei') for (y = 1; y < 60; y++) if (b + y === (a + y) * n[2]) h.push(y)
    if (t === 'qian') for (y = 1; y < a; y++) if (b - y === (a - y) * n[2]) h.push(y)
    one(q, h, t)
  })
  each('nianling', 'he', function (q) {
    var n = nums(q.stem), t = q.theme, h = [], y
    if (t === 'hou') h = [n[0] + n[1] + n[1]]
    if (t === 'ji') for (y = 1; y < 40; y++) if (n[0] + y + n[1] + y === n[2]) h.push(y)
    if (t === 'jiq') for (y = 1; y < 40; y++) if (n[0] > y && n[1] > y && n[0] - y + n[1] - y === n[2]) h.push(y)
    if (t === 'san') { var g = q.stem.indexOf('几年前') >= 0 ? -1 : 1; for (y = 1; y < 40; y++) if (n[0] + g * y > 0 && n[0] + n[1] + n[2] + 3 * g * y === n[3]) h.push(y) }
    if (t === 'cha') for (y = 1; y < 60; y++) if (y + y + n[2] === n[0]) h.push(y)
    if (t === 'cha' && q.answer <= n[1]) bad('年龄 还没出生 ' + q.stem)
    one(q, h, t)
  })
  each('nianling', 'xian', function (q) {
    var n = nums(q.stem), t = q.theme, h = [], a, b
    if (t === 'cha2') return one(q, [n[0]], t)
    if (t === 'xiang') { for (a = 1; a < 100; a++) for (b = 1; b < a; b++) if (b - (a - b) === n[0] && a + (a - b) === n[1]) h.push(/(哥哥|姐姐|老师|叔叔)今年几岁/.test(q.stem) ? a : b); return one(q, h, t) }
    for (a = 1; a < 80; a++) for (b = 1; b < 80; b++) { if (a - n[0] !== b + n[1]) continue; if (t === 'cha' && b === 9) h.push(a - b); if (t === 'sui' && b === n[2]) h.push(a); if (t === 'he' && a + b === n[2]) h.push(b) }
    one(q, h, t)
  })
}

/* 二下 11 画线段图：价钱、人数、筐重从 1 试起 */
function checkYingkui() {
  function one(q, h, w) { if (h.length !== 1 || h[0] !== q.answer) bad('盈亏 ' + w + ' ' + q.stem + q.answer + ' 应 ' + h.slice(0, 4)) }
  each('yingkui', 'ying', function (q) {
    var n = nums(q.stem), t = q.theme, h = [], p
    for (p = 1; p < 60; p++) {
      if (t === 'fen') { if (n[0] * p + n[1] === n[2] * p - n[3]) h.push(/几个小朋友/.test(q.stem) ? p : n[0] * p + n[1]) }
      else if (n[0] * p + n[1] === n[2] * p + (t === 'shuang' ? n[3] : -n[3])) h.push(t === 'qian' ? n[0] * p + n[1] : p)
    }
    if (/本本子/.test(q.stem)) bad('盈亏 每本本子 ' + q.stem)
    if (t !== 'fen' && t !== 'shuang' && n[1] >= h[0]) { if (t !== 'qian') bad('盈亏 剩的够再买一份 ' + q.stem) }
    one(q, h, t)
  })
  each('yingkui', 'kuang', function (q) {
    var n = nums(q.stem), t = q.theme, h = [], c, g
    for (c = 1; c < 60; c++) for (g = 1; g < 100; g++) { /* c 空筐；g 一份货 */
      if (t === 'bei') { if (g + c === n[0] && 2 * g + c === n[1]) h.push(c) }
      else if (t === 'bu') { if (n[0] * g + c === n[1] && n[2] * g + c === n[3]) h.push(c) }
      else if (t === 'si') { if (4 * g + c === n[0] && 4 * g / 2 / 2 + c === n[1]) h.push(4 * g) }
      else if (2 * g + c === n[0] && g + c === n[1]) h.push(t === 'kong' ? c : 2 * g)
    }
    one(q, h, t)
  })
  each('yingkui', 'gou', function (q) {
    var n = nums(q.stem), t = q.theme, h = [], p, m = t === 'duo' ? n[2] : t === 'cha' ? -n[2] : 0
    for (p = 1; p < 100; p++) if (p > n[0] && p > n[1] && p - n[0] + p - n[1] === p + m) h.push(t === 'ren' ? p - n[1] : p)
    one(q, h, t)
  })
}

/* 二下 12 鸡兔同笼（一）：两样的只数全部试一遍；图上的头和腿数一遍 */
function checkJitu() {
  var LEG = { 鸡: 2, 兔: 4, 自行车: 2, 三轮车: 3, 小汽车: 4, 蛐蛐: 6, 蜘蛛: 8 }
  function solve(q, N, T, a, b, ask, w) {
    var h = []
    for (var i = 0; i <= N; i++) { var t = 0, j; for (j = 0; j < i; j++) t += a[1]; for (j = i; j < N; j++) t += b[1]; if (t === T) h.push({ [a[0]]: i, [b[0]]: N - i }) }
    if (h.length !== 1 || h[0][ask] !== q.answer || q.answer < 1 || q.answer >= N) bad('鸡兔 ' + w + ' ' + q.stem + q.answer + ' 应 ' + JSON.stringify(h))
    return h[0]
  }
  ;['lie', 'tian'].forEach(function (v) {
    each('jitu', v, function (q) {
      var m = q.stem.match(/有(.+?)和(.+?)，一共 (\d+) .*?(\d+) [条个](腿|轮子)/), ask = q.stem.match(/([鸡兔]|自行车|三轮车|小汽车|蛐蛐|蜘蛛)有几[只辆]？/)[1]
      var z = solve(q, +m[3], +m[4], [m[1], LEG[m[1]]], [m[2], LEG[m[2]]], ask, v)
      if (v === 'tian' && z) { var c = function (k) { return (q.diagramHTML.match(new RegExp('class="' + k + '"', 'g')) || []).length }; if (c('tou') !== +m[3] || c('tui') + c('tian') !== +m[4]) bad('鸡兔 图上头或腿不对 ' + q.stem) }
    })
  })
  each('jitu', 'bi', function (q) {
    var m = q.stem.match(/(\d+) [元角]/g), n = nums(q.stem), ask = nums(q.stem.split('。')[1])[0], buy = q.stem.indexOf('买了') >= 0, a = buy ? n[1] : n[0], b = buy ? n[2] : n[1], N = buy ? n[0] : n[2], T = n[3]
    solve(q, N, T, ['x' + a, a], ['x' + b, b], 'x' + ask, 'bi')
  })
}

/* 二下 13 鸡兔同笼（二）：个数从 0 试到底 */
function checkJitu2() {
  function one(q, h, w) { if (h.length !== 1 || h[0] !== q.answer || q.answer < 1) bad('鸡兔二 ' + w + ' ' + q.stem + q.answer + ' 应 ' + h) }
  each('jitu2', 'she', function (q) {
    var n = nums(q.stem), lo = 2, hi = 4, h = [], nm = q.stem.match(/有?([^，。有]+)和([^，。]+)一共/)
    if (n.length > 2) { lo = n[2]; hi = n[3] }
    var ask = q.stem.match(/([^。]+)有几[^。]*？$/)[1]
    for (var i = 0; i <= n[0]; i++) if (i * hi + (n[0] - i) * lo === n[1]) h.push(ask === nm[2] ? i : n[0] - i)
    if (ask !== nm[2] && nm[1].indexOf(ask) < 0) bad('鸡兔二 问的不认识 ' + q.stem)
    one(q, h, 'she')
  })
  each('jitu2', 'tai', function (q) {
    var n = nums(q.stem), N = q.theme === 'yan' ? n[0] / 2 : n[0], h = [], four = /(兔|大象|猪|羊)有几只？/.test(q.stem)
    for (var i = 0; i <= N; i++) if (i * 4 + (N - i) * 2 === n[1]) h.push(four ? i : N - i)
    one(q, h, 'tai')
  })
  each('jitu2', 'fen', function (q) {
    var n = nums(q.stem), t = q.theme, N, a, c, h = []
    if (t === 'hua') { a = n[0]; c = n[1]; N = n[2] } else { N = n[0]; a = n[1]; c = n[2] }
    for (var i = 0; i <= N; i++) if ((N - i) * a - i * c === n[3]) h.push(/(做错|折坏|打碎)了几/.test(q.stem) ? i : N - i)
    one(q, h, 'fen')
  })
}

/* 二下 14 周期（一）：从题干把一组读出来，真的排出一长串再数 */
function checkZhouqi() {
  function group(st) { var o = [], m, re = /(\d+) [盆盏颗面](红|黄|蓝|绿|紫|白)/g, h = st.split('按 ')[1].split('的顺序')[0]; while ((m = re.exec(h))) for (var i = 0; i < +m[1]; i++) o.push(m[2]); return o }
  function long(g, n) { var o = []; while (o.length < n) o = o.concat(g); return o.slice(0, n) }
  each('zhouqi', 'di', function (q) {
    var N = nums(q.stem.split('第 ').pop())[0], g, a
    if (q.theme === 'duan') a = long(group(q.stem), N)[N - 1] + '色'
    else if (q.theme === 'zi') a = long(q.stem.match(/「(.+?)」/)[1].split(''), N)[N - 1]
    else {
      g = []; var m, re = /<(circle|path|rect)[^>]*?fill="(#000|#fff)"/g; while ((m = re.exec(q.stemHTML))) g.push({ circle: '○●', path: '△▲', rect: '□■' }[m[1]][m[2] === '#000' ? 1 : 0])
      var p = g.length / 2; for (var i = 0; i < p; i++) if (g[i] !== g[i + p]) bad('周期 图上两组不一样 ' + q.key); a = long(g.slice(0, p), N)[N - 1]
    }
    if (a !== q.answer) bad('周期 di ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('zhouqi', 'ji', function (q) {
    var g = group(q.stem), t = q.theme, tail = q.stem.split('一组一组排下去')[1], a, N
    function cnt(L, c) { return L.filter(function (x) { return x === c }).length }
    if (t === 'wei') { var m = tail.match(/第 (\d+) .(红|黄|蓝|绿|紫|白)/), L = long(g, 300), k = 0; for (a = 0; k < +m[1]; a++) if (L[a] === m[2]) k++ }
    else { N = nums(tail)[0]; var c = tail.split('。')[1].match(/红|黄|蓝|绿|紫|白/g), M = long(g, N); a = cnt(M, c[0]) - (t === 'cha' ? cnt(M, c[1]) : 0) }
    if (a !== q.answer) bad('周期 ji ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('zhouqi', 'liang', function (q) {
    var T = (q.stemHTML.match(/y="15"[^>]*>(.)</g) || []).map(function (x) { return x.slice(-2, -1) }), B = q.stemHTML.match(/y="35"[^>]*>(.)</g).map(function (x) { return x.slice(-2, -1) }), N = nums(q.stem.split('。').pop())[0]
    function pd(L) { for (var k = 1; k < L.length; k++) if (L.every(function (x, i) { return x === L[i % k] })) return L.slice(0, k) }
    var a = long(pd(T), N)[N - 1] + long(pd(B), N)[N - 1]
    if (a !== q.answer) bad('周期 liang ' + q.stem + q.answer + ' 应 ' + a)
  })
}

/* 二下 15 周期（二）：数一个一个写、日子一天一天过、球一次一次传 */
function checkZhouqi2() {
  var W = '一二三四五六日', DAYS = { 3: 31, 4: 30, 5: 31, 6: 30, 7: 31, 8: 31, 9: 30, 10: 31, 11: 30, 12: 31 }
  each('zhouqi2', 'he', function (q) {
    var g = nums(q.stem.split('……')[0]), p = g.length / 2, n = nums(q.stem.split('……')[1]), t = q.theme, a = 0, i
    for (i = 0; i < p; i++) if (g[i] !== g[i + p]) bad('周期二 两组不一样 ' + q.stem)
    if (t === 'he') for (i = 0; i < n[0]; i++) a += g[i % p]
    if (t === 'ci') for (i = 0; i < n[0]; i++) if (g[i % p] === n[1]) a++
    if (t === 'dao') { var S = 0; while (S < n[1]) S += g[a++ % p]; if (S !== n[1]) a = -1 }
    if (a !== q.answer) bad('周期二 he ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('zhouqi2', 'xing', function (q) {
    var w = W.indexOf(q.stem.match(/是星期(.)/)[1]), n = nums(q.stem), t = q.theme, i
    function go(k) { var x = w; for (; k > 0; k--) x = x === 6 ? 0 : x + 1; for (; k < 0; k++) x = x ? x - 1 : 6; return '星期' + W[x] }
    var a = t === 'guo' ? go(n[0]) : t === 'suan' ? go(n[0] - 1) : t === 'qian' ? go(-n[0]) : t === 'yue' ? go(n[2] - n[1]) : 0
    if (t === 'yue' && n[2] > DAYS[n[0]]) bad('周期二 没有这一天 ' + q.stem)
    if (t === 'kua') { if (n[2] !== n[0] + 1 || n[5] !== DAYS[n[0]]) bad('周期二 月份不对 ' + q.stem); var k = 0, m = n[0], dd = n[1]; while (!(m === n[2] && dd === n[3])) { dd++; k++; if (dd > DAYS[m]) { dd = 1; m++ } } a = go(k) }
    if (t === 'ji') { var ask = W.indexOf(q.stem.match(/几个星期(.)/)[1]); a = 0; for (i = 0; i < n[0]; i++) if ((w + i) % 7 === ask) a++ }
    if (a !== q.answer) bad('周期二 xing ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('zhouqi2', 'quan', function (q) {
    var n = nums(q.stem), t = q.theme, x, i, p
    if (t === 'zhong') { x = n[0]; for (i = 0; i < n[1]; i++) x = x === 12 ? 1 : x + 1 }
    else {
      p = n[0]; x = n[3]; if (n[2] !== p) bad('周期二 号数不对 ' + q.stem)
      var up = function () { x = x === p ? 1 : x + 1 }, dn = function () { x = x === 1 ? p : x - 1 }
      if (t === 'chuan') for (i = 0; i < n[5]; i++) up()
      if (t === 'ge') for (i = 0; i < n[4] * n[5]; i++) up()
      if (t === 'hui') { for (i = 0; i < n[4]; i++) up(); for (i = 0; i < n[5]; i++) dn() }
    }
    if (x !== q.answer) bad('周期二 quan ' + q.stem + q.answer + ' 应 ' + x)
  })
}

/* 二下 16 周期（进阶）：全部一步一步模拟 */
function checkZhouqijj() {
  each('zhouqijj', 'qu', function (q) {
    var t = q.theme, n = nums(q.stem), a = 0, i
    if (t === 'ye') { for (i = n[1] + 1; i <= n[0]; i++) if ((i - n[1] - 1) % (n[3] + n[4]) >= n[3]) a++; if (n[2] !== n[1] + 1) bad('周期进阶 页码不对 ' + q.stem) }
    else {
      var L = nums(q.stem.split('……')[0]), N = nums(q.stem.split('……')[1]), k = q.key.split(':')[2].split('|')[0].split(',').length, p = (L.length - k) / 2, full = L.slice()
      while (full.length < 120) full.push(full[full.length - p])
      for (i = k; i < k + p; i++) if (L[i] !== L[i + p]) bad('周期进阶 qu 两组不一样 ' + q.stem)
      a = t === 'shu' ? full[N[0] - 1] : full.slice(0, N[0]).filter(function (x) { return x === N[1] }).length
    }
    if (a !== q.answer) bad('周期进阶 qu ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('zhouqijj', 'lai', function (q) {
    var t = q.theme, n = nums(q.stem), F = ['大拇指', '食指', '中指', '无名指', '小指'], m = t === 'zhi' ? 5 : n[0], N = t === 'zhi' ? n[n.length - 1] : t === 'ci' ? n[n.length - 2] : n[n.length - 1], x = 1, dir = 1, cnt = 0, ask = n[n.length - 1]
    for (var i = 1; i <= N; i++) { if (i > 1) { if (x === m) dir = -1; if (x === 1) dir = 1; x += dir } if (x === ask) cnt++ }
    var a = t === 'ci' ? cnt : t === 'zhi' ? F[x - 1] : x
    if (a !== q.answer) bad('周期进阶 lai ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('zhouqijj', 'yi', function (q) {
    var t = q.theme, n = nums(q.stem), d, a = 0
    if (t === 'zi') { var A = q.stem.match(/一行 ([A-G]+)/)[1].length, B = q.stem.match(/一行 (\d+)/)[1].length; for (d = 2; (d - 1) % A || (d - 1) % B; d++); a = d }
    else if (t === 'cishu') { for (d = 1; d <= n[2]; d++) if (d % n[0] === 0 && d % n[1] === 0) a++ }
    else { for (d = 1; d % n[0] || d % n[1]; d++); a = d; if (t === 'xing') { var W = '一二三四五六日'; a = '星期' + W[(W.indexOf(q.stem.match(/今天是星期(.)/)[1]) + d) % 7] } }
    if (a !== q.answer) bad('周期进阶 yi ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('zhouqijj', 'lie', function (q) {
    var t = q.theme, n = nums(q.stem), L, i, a
    if (t === 'cheng') { L = [n[1]]; for (i = 1; i < 120; i++) L.push(+String(L[i - 1] * n[2]).slice(-1)); if (L[1] !== n[4] || L[2] !== n[5]) bad('周期进阶 写错 ' + q.stem); a = L[n[6] - 1] }
    if (t === 'yu') { L = [n[0], n[1]]; for (i = 2; i < 120; i++) { var z = L[i - 1] + L[i - 2]; if (z >= n[2]) z -= n[2]; L.push(z) } if (L[4] !== n[8]) bad('周期进阶 写错 ' + q.stem); a = L[n[9] - 1] }
    if (t === 'huan') {
      var S = {}, tx = q.stemHTML.match(/font-size="14"[^>]*>(.)</g).map(function (x) { return x.slice(-2, -1) }); tx.forEach(function (x, i) { S[x] = [Math.floor(i / 2), i % 2] })
      var up = q.stem.indexOf('第一次上下') >= 0, N = n[n.length - 1], w = q.stem.match(/次，(.)坐在/)[1]; for (i = 0; i < N; i++) { if ((i % 2 === 0) === up) S[w][0] = 1 - S[w][0]; else S[w][1] = 1 - S[w][1] } a = S[w][0] * 2 + S[w][1] + 1
    }
    if (a !== q.answer) bad('周期进阶 lie ' + q.stem + q.answer + ' 应 ' + a)
  })
}

/* 二下 17 自然数串：一个一个数、一个一个报 */
function checkShuchuan() {
  each('shuchuan', 'ge', function (q) {
    var n = nums(q.stem.replace('按 1、2、3……', '').replace('从 1 号开始，', '')), t = q.theme, a = 0, i
    if (t === 'zui') { a = n[0]; for (i = 1; i < n[1]; i++) a++ } else if (t === 'qian') { a = n[1]; for (i = 1; i < n[0]; i++) a-- }
    else { for (i = n[0]; i <= n[1]; i++) a++; if (t === 'hao') a -= n[2]; if (t === 'zhong') a -= 2 }
    if (a !== q.answer) bad('数串 ge ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('shuchuan', 'jian', function (q) {
    var n = nums(q.stem), t = q.theme, a = 0, i
    if (t === 'zhijian') { for (i = n[0]; i <= n[1]; i++) if (i % n[2] === 0) a++ }
    else if (t === 'di') { a = n[0]; for (i = 1; i < n[4]; i++) a += n[1] - n[0] }
    else { for (i = n[0]; i < n[3]; i += n[1] - n[0]) a++; a++; if (i !== n[3]) bad('数串 末尾不对 ' + q.stem) }
    if (a !== q.answer || t !== 'zhijian' && n[2] - n[1] !== n[1] - n[0]) bad('数串 jian ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('shuchuan', 'pai', function (q) {
    var N = nums(q.stem)[0], k = q.theme === 'san' ? 3 : 2, L = Array.from({ length: N }, function (_, i) { return i + 1 }); if (q.theme === 'you') L.reverse()
    if ((q.theme === 'you') !== (q.stem.indexOf('从右边') >= 0)) bad('数串 左右 ' + q.stem)
    while (L.length > 1) { var o = [], c = 0; L.forEach(function (x) { c = c === k ? 1 : c + 1; if (c === k) o.push(x) }); L = o }
    if (L[0] !== q.answer) bad('数串 pai ' + q.stem + q.answer + ' 应 ' + L[0])
  })
  each('shuchuan', 'quan', function (q) {
    var N = nums(q.stem)[0], out = +q.stem.match(/报 (\d) 的退出/)[1], Q = Array.from({ length: N }, function (_, i) { return i + 1 }), c = 1
    while (Q.length > 1) { var x = Q.shift(); if (c !== out) Q.push(x); c = c === 1 ? 2 : 1 }
    if (Q[0] !== q.answer || (q.stemHTML.match(/<circle/g) || []).length !== N) bad('数串 quan ' + q.stem + q.answer + ' 应 ' + Q[0])
  })
}

/* 二下 18 真话和假话：从题面把话读出来，每种可能都试一遍 */
function checkZhenhua() {
  function parse(st) { var o = [], m, re = /([^。「」：]{1,2})说：「(.+?)。」/g; while ((m = re.exec(st))) o.push([m[1], m[2]]); return o }
  each('zhenhua', 'shui', function (q) {
    var P = parse(q.stem), N = P.map(function (x) { return x[0] }), nt = /一句是真话/.test(q.stem) ? 1 : P.length - 1, h = []
    N.forEach(function (w) {
      var c = 0; P.forEach(function (x) { var t = x[1], who = t.indexOf('我') >= 0 ? x[0] : N.filter(function (y) { return t.indexOf(y) >= 0 })[0], no = t.indexOf('不是') >= 0; if ((who === w) !== no) c++ })
      if (c === nt) h.push(w)
    })
    if (P.length < 3 || h.length !== 1 || h[0] !== q.answer) bad('真假 shui ' + q.stem + q.answer + ' 应 ' + h)
  })
  each('zhenhua', 'he', function (q) {
    var T = q.stemHTML.match(/>([^<>]+)<\/text>/g).map(function (x) { return x.slice(1, -7) }), B = T.filter(function (_, i) { return i % 2 === 0 }), S = T.filter(function (_, i) { return i % 2 }), nt = /写的是真话/.test(q.stem) ? 1 : B.length - 1, h = []
    B.forEach(function (w) { var c = 0; S.forEach(function (t, i) { var who = t.indexOf('这里') >= 0 ? B[i] : B.filter(function (b) { return t.indexOf(b) >= 0 })[0]; if ((who === w) !== (t.indexOf('不在') >= 0)) c++ }); if (c === nt) h.push(w) })
    if (h.length !== 1 || h[0] !== q.answer) bad('真假 he ' + S + q.answer + ' 应 ' + h)
  })
  function truth(t) { return { '1 + 1 = 2': 1, '一个星期有 7 天': 1, '三角形有 4 条边': 0, '5 比 8 大': 0, '一年有 12 个月': 1, '兔子有 2 条腿': 0, '10 是偶数': 1, '7 是偶数': 0 }[t] }
  function isle(st) {
    var P = parse(st), N = P.map(function (x) { return x[0] }), h = []
    for (var m = 0; m < 1 << N.length; m++) if (P.every(function (x, i) { var me = m >> i & 1, j = N.indexOf(x[1].charAt(0)), v = truth(x[1]); if (v === undefined) v = (m >> j & 1) === (x[1].indexOf('老实人') >= 0 ? 1 : 0) ? 1 : 0; return me === v })) h.push(m)
    return { N: N, h: h }
  }
  each('zhenhua', 'dao', function (q) {
    var t = q.theme, n, good, all, ask = /有几个老实人？$/.test(q.stem)
    if (t === 'lian') { var z = isle(q.stem); if (z.h.length !== 1) return bad('真假 dao 不唯一 ' + q.stem); all = z.N.length; good = z.h[0].toString(2).replace(/0/g, '').length }
    else {
      n = nums(q.stem); all = n[0]
      if (t === 'quan') { good = -1; [0, 1].forEach(function (f) { var c = f, x = f; for (var i = 1; i < all; i++) { x = 1 - x; c += x } if (1 - x === f) good = c }) }
      if (t === 'dui') good = all / 2
      if (t === 'er') { good = n[1] / 2 + n[2]; if (n[1] + n[2] + n[6] !== all) bad('真假 人数不对 ' + q.stem) }
    }
    var a = ask ? good : all - good; if (a !== q.answer) bad('真假 dao ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('zhenhua', 'ren', function (q) {
    var z = isle(q.stem), w = q.stem.match(/(.)是老实人还是骗子？$/)[1], a = z.h.length === 1 ? (z.h[0] >> z.N.indexOf(w) & 1 ? '老实人' : '骗子') : 'x'
    if (a !== q.answer) bad('真假 ren ' + q.stem + q.answer + ' 应 ' + a)
  })
}

/* 二下 19 找次品：每个号当一次次品，看哪几个和天平对得上；次数从小往大推 */
function checkCipin() {
  function list(t) { var m = t.split('～').map(Number); if (m.length === 2) { var o = []; for (var i = m[0]; i <= m[1]; i++) o.push(i); return o } return t.split('、').map(Number) }
  function fit(q, need) {
    var N = nums(q.stem)[0], light = q.stem.indexOf('轻一点') >= 0, re = /([\d～、]+) 号放(?:在天平)?左边，([\d～、]+) 号放(?:在)?右边，(天平平了|左边低|右边低)/g, m, st = q.stem.replace(/把 /g, ''), W = [], c = []
    while ((m = re.exec(st))) W.push([list(m[1]), list(m[2]), m[3]])
    if (W.length !== need || W.some(function (w) { return w[0].length !== w[1].length })) bad('次品 读不出 ' + q.stem)
    for (var x = 1; x <= N; x++) if (W.every(function (w) { var g = function (L) { return L.reduce(function (t, y) { return t + (y === x ? (light ? 9 : 11) : 10) }, 0) }, a = g(w[0]), b = g(w[1]); return w[2] === (a === b ? '天平平了' : a > b ? '左边低' : '右边低') })) c.push(x)
    return { c: c, W: W }
  }
  each('cipin', 'yi', function (q) {
    var z = fit(q, 1), t = +q.stemHTML.match(/data-t="(-?\d)"/)[1]
    if (z.c.join() !== list(q.answer).join()) bad('次品 yi ' + q.stem + q.answer + ' 应 ' + z.c)
    if (['左边低', '天平平了', '右边低'][t + 1] !== z.W[0][2]) bad('次品 图和话不一样 ' + q.stem)
  })
  each('cipin', 'er', function (q) { var z = fit(q, 2); if (z.c.length !== 1 || z.c[0] !== q.answer) bad('次品 er ' + q.stem + q.answer + ' 应 ' + z.c) })
  /* f[n] = 运气最不好时的最少次数 */
  var f = [0, 0]; for (var n = 2; n <= 90; n++) { f[n] = 99; for (var a = 1; 2 * a <= n; a++) f[n] = Math.min(f[n], 1 + Math.max(f[a], n - 2 * a ? f[n - 2 * a] : 0)) }
  each('cipin', 'ci', function (q) {
    var m = nums(q.stem), a = 0, i, t = q.theme
    if (t === 'ci') a = f[m[0]]
    if (t === 'duo') { for (i = 1; i <= 90; i++) if (f[i] <= m[1]) a = i }
    if (t === 'dui') { a = Math.round(m[0] / 3); if (Math.abs(m[0] - 2 * a - a) > 1) bad('次品 分得不匀 ' + q.stem) }
    if (a !== q.answer) bad('次品 ci ' + q.stem + q.answer + ' 应 ' + a)
  })
}

/* 二下 21 周长：从图上读每条边（像素长短和标的数要成比例），再一条一条加 */
function checkZhouchang() {
  function sides(h) { var P = h.match(/class="bian" d="M([^Z]+)Z"/)[1].split('L').map(function (p) { return p.split(' ').map(Number) }); return P.map(function (p, i) { var q = P[(i + 1) % P.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) }) }
  function texts(h) { return (h.match(/<text[^>]*>([^<]+)</g) || []).map(function (t) { return t.replace(/.*>([^<]+)<$/, '$1') }) }
  each('zhouchang', 'liang', function (q) {
    var L = sides(q.stemHTML), T = texts(q.stemHTML), n = L.length, sum = 0, k = null, a
    if (T.length !== n) bad('周长 边没标全 ' + q.key)
    T.forEach(function (t, i) { if (t !== '？') { var r = L[i] / +t; if (k === null) k = r; if (Math.abs(r / k - 1) > 0.05) bad('周长 图上长短不对 ' + q.key + i); sum += +t } })
    a = q.theme === 'que' ? nums(q.stem)[0] - sum : sum
    if (q.theme === 'que') { var i = T.indexOf('？'); if (Math.abs(L[i] / k / a - 1) > 0.05) bad('周长 缺的边图上不对 ' + q.key) }
    if (a !== q.answer) bad('周长 liang ' + q.key + q.answer + ' 应 ' + a)
  })
  function round(a, b) { return a + b + a + b }
  each('zhouchang', 'zheng', function (q) {
    var n = nums(q.stem), t = q.theme, a = t === 'chang' ? round(n[0], n[1]) : t === 'fang' ? round(n[0], n[0]) : t === 'bi' ? Math.abs(round(n[0], n[0]) - round(n[1], n[2])) : t === 'duo' ? round(n[0], n[0] + n[1]) : 0
    if (t === 'quan') for (var i = 0; i < n[2]; i++) a += round(n[0], n[1])
    if (a !== q.answer) bad('周长 zheng ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('zhouchang', 'dao', function (q) {
    var n = nums(q.stem), t = q.theme, h = []
    for (var a = 1; a < 80; a++) for (var b = 1; b <= a; b++) {
      if (t === 'fang') { if (a === b && round(a, a) === n[0]) h.push(a) }
      else if (t === 'gai') { if (a === b && round(a, a) === round(n[0], n[1])) h.push(a) }
      else if (round(a, b) !== n[0]) continue
      else if (t === 'kuan' && a === n[1]) h.push(b); else if (t === 'chang' && b === n[1]) h.push(a)
      else if (t === 'cha' && a - b === n[1]) h.push(/长是几厘米？$/.test(q.stem) ? a : b); else if (t === 'bei' && a === b * n[1]) h.push(a)
    }
    if (h.length !== 1 || h[0] !== q.answer) bad('周长 dao ' + q.stem + q.answer + ' 应 ' + h)
  })
  each('zhouchang', 'qiang', function (q) {
    var n = nums(q.stem), t = q.theme, a, x, y
    if (t === 'fang') a = round(n[0], n[0]) - n[0]
    if (t === 'chang' || t === 'sheng') a = round(n[0], n[1]) - n[0]
    if (t === 'duan') a = round(n[0], n[1]) - n[1]
    if (t === 'dao') { for (x = 1; x < 90; x++) { if (/长是几米？$/.test(q.stem) && x + n[1] + n[1] === n[0]) a = x; if (/宽是几米？$/.test(q.stem) && n[1] + x + x === n[0]) a = x } }
    if (a !== q.answer) bad('周长 qiang ' + q.stem + q.answer + ' 应 ' + a)
  })
}

/* 二下 22 巧求周长：读图上的折线，按标着的数换算出真实长度，一条一条加；拼和剪用格子数边 */
function checkZhouchang2() {
  function path(h) { return h.match(/class="bian" d="M([^Z]+)Z"/)[1].split('L').map(function (p) { return p.split(' ').map(Number) }) }
  function per(P) { return P.reduce(function (t, p, i) { var q = P[(i + 1) % P.length]; if (Math.abs(p[0] - q[0]) > 0.01 && Math.abs(p[1] - q[1]) > 0.01) bad('巧周长 有斜边'); return t + Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) }, 0) }
  each('zhouchang2', 'ping', function (q) {
    var P = path(q.stemHTML), xs = P.map(function (p) { return p[0] }), ys = P.map(function (p) { return p[1] }), W = Math.max.apply(null, xs) - Math.min.apply(null, xs), H = Math.max.apply(null, ys) - Math.min.apply(null, ys)
    var T = (q.stemHTML.match(/<text[^>]*>[^<]+</g) || []).map(function (t) { return t.replace(/^.*>([^<]+)<$/, '$1') }).filter(function (t) { return t !== '？' }).map(Number).sort(function (x, y) { return y - x }), px = per(P), k
    /* 比例尺：每个标的数都要能在图上找到这么长的一条边 */
    var L = P.map(function (p, i) { var r = P[(i + 1) % P.length]; return Math.abs(p[0] - r[0]) + Math.abs(p[1] - r[1]) })
    k = L.map(function (l) { return l / T[0] }).filter(function (k) { return T.every(function (t) { return L.some(function (l) { return Math.abs(l - t * k) < 0.35 }) }) && Math.abs(px / k - Math.round(px / k)) < 0.12 })
    var A = q.theme === 'dao' ? k.filter(function (k) { return Math.abs(px / k - nums(q.stem)[0]) < 0.3 }).map(function (k) { return Math.round(W / k) === T[0] ? Math.round(H / k) : Math.round(W / k) }) : k.map(function (k) { return Math.round(px / k) })
    if (A.indexOf(q.answer) < 0) bad('巧周长 ping ' + q.key + q.answer + ' 应 ' + A)
  })
  /* 格子图：r 行 c 列，数外面的边 */
  function outer(r, c) { var n = 0; for (var i = 0; i < r; i++) for (var j = 0; j < c; j++) n += (i === 0) + (i === r - 1) + (j === 0) + (j === c - 1); return n }
  each('zhouchang2', 'pin', function (q) {
    var n = nums(q.stem), t = q.theme, a, x
    if (t === 'pai') a = outer(1, n[0]) * n[1]
    if (t === 'shao') a = n[0] * 4 * n[1] - outer(1, n[0]) * n[1]
    if (t === 'kuai') { a = outer(n[2], n[3]) * n[1]; if (n[2] * n[3] !== n[0]) bad('巧周长 个数不对 ' + q.stem) }
    if (t === 'chang') a = 4 * (n[0] + n[1]) - 2 * (q.stem.indexOf('长边对长边') >= 0 ? n[0] : n[1])
    if (t === 'dao') { for (x = 1; x < 60; x++) if (outer(1, n[0]) * x === n[1]) a = q.stem.indexOf('边长') >= 0 ? x : 4 * x }
    if (a !== q.answer) bad('巧周长 pin ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('zhouchang2', 'jian', function (q) {
    var n = nums(q.stem), t = q.theme, a, x
    if (t === 'duo' || t === 'he') { var m = q.stemHTML.match(/d="M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)" stroke="#000" stroke-width="1.2"/), v = m[1] === m[3]; a = v ? 2 * (n[0] / 2 + n[1]) * 2 : 2 * (n[0] + n[1] / 2) * 2; if (t === 'duo') a -= 2 * (n[0] + n[1]) }
    if (t === 'tiao') { a = n[2] * 2 * (n[0] / n[2] + n[1]) - 2 * (n[0] + n[1]); if (n[0] % n[2]) bad('巧周长 分不匀 ' + q.stem) }
    if (t === 'zheng') for (x = 1; x < 60; x++) if (n[0] * 4 * x - outer(1, n[0]) * x === n[1]) a = q.stem.indexOf('边长是') >= 0 ? x : outer(1, n[0]) * x
    if (a !== q.answer) bad('巧周长 jian ' + q.stem + q.answer + ' 应 ' + a)
  })
}

/* 二下 23 巧求周长（进阶）：图上量折线、把方块真的摆出来数边、长和宽从 1 试起 */
function checkZhouchangjj() {
  function path(h) { return h.match(/class="bian" d="M([^Z]+)Z"/)[1].split('L').map(function (p) { return p.split(' ').map(Number) }) }
  function texts(h) { return (h.match(/<text[^>]*>[^<]+</g) || []).map(function (t) { return t.replace(/^.*>([^<]+)<$/, '$1') }) }
  each('zhouchangjj', 'wan', function (q) {
    var P = path(q.stemHTML), n = P.length, dn = 0, up = 0, hz = 0, T = texts(q.stemHTML).map(Number), W = 0
    P.forEach(function (p, i) { var r = P[(i + 1) % n], y = r[1] - p[1], x = Math.abs(r[0] - p[0]); W = Math.max(W, x); hz += x; if (y > 0) dn += y; else up -= y })
    var k = W / T.filter(function (t) { return true }).reduce(function (m, t, i) { return i === T.length - 2 ? t : m }, 0), a = q.theme === 'bu' ? Math.round(dn / k) : Math.round((hz + up + dn) / k)
    if (T.reduce(function (x, y) { return x + y }, 0) !== Math.round((W + up) / k)) bad('周长进阶 往上的没标全 ' + q.key)
    if (a !== q.answer) bad('周长进阶 wan ' + q.key + q.answer + ' 应 ' + a)
  })
  each('zhouchangjj', 'liang', function (q) {
    /* 同一个走向、别的边长随便换几十次：量的几条一样时，周长也一定一样，才算够 */
    var P = path(q.stemHTML), n = P.length, T = texts(q.stemHTML), D = P.map(function (p, i) { var r = P[(i + 1) % n]; return [Math.sign(Math.round(r[0] - p[0])), Math.sign(Math.round(r[1] - p[1]))] })
    var o = q.stem.split('？　')[1].split('　').map(function (t) { return t.replace(/^.\u00a0/, '').split('、').map(function (c) { return T.indexOf(c) }) })
    function vary(set) { /* 找一组边长变化：量的不变、走一圈还能回来、周长变了 */
      for (var t = 0; t < 4000; t++) { var v = D.map(function (_, i) { return set.indexOf(i) >= 0 ? 0 : Math.floor(Math.random() * 5) - 2 }), x = 0, y = 0, s = 0; v.forEach(function (e, i) { x += e * D[i][0]; y += e * D[i][1]; s += e }); if (!x && !y && s) return true }
      return false
    }
    var ok = o.map(function (s, i) { return s.indexOf(-1) < 0 && !vary(s) ? '①②③'[i] : '' }).join('')
    if (ok !== q.answer) bad('周长进阶 liang ' + q.key + q.answer + ' 应 ' + ok)
  })
  each('zhouchangjj', 'ceng', function (q) {
    var n = nums(q.stem.split('（看图')[0]), a = n[n.length - 1], k = q.theme.replace('2', ''), tail = nums(q.stem.split('往下都这样）')[1])[0]
    function per(N) { var S = {}, c = 0; for (var i = 1; i <= N; i++) { var w = k === 'lou' ? i : k === 'ta' ? 2 * i - 1 : 2 * i, x0 = k === 'lou' ? 0 : -i; for (var j = 0; j < w; j++) S[i + ',' + (x0 + j)] = 1 } Object.keys(S).forEach(function (z) { var p = z.split(',').map(Number); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { if (!S[(p[0] + d[0]) + ',' + (p[1] + d[1])]) c++ }) }); return c * a }
    var r; if (/2$/.test(q.theme)) { for (r = 1; per(r) < tail; r++); if (per(r) !== tail) r = -1 } else r = per(tail)
    if (r !== q.answer) bad('周长进阶 ceng ' + q.stem + q.answer + ' 应 ' + r)
  })
  each('zhouchangjj', 'dao', function (q) {
    var n = nums(q.stem), t = q.theme, h = [], a, b, zh = /周长是几厘米？$/.test(q.stem)
    if (t === 'ban' || t === 'san') { for (a = 1; a < 200; a++) if (Math.abs(2 * (a + a / n[0]) - n[1]) < 1e-9) h.push(zh ? 4 * a : a) }
    else if (t === 'cha') { for (a = 1; a < 60; a++) for (b = 1; b < a; b++) if (2 * (2 * a + b) === n[0] && 2 * (a + 2 * b) === n[1]) h.push(a - b) }
    else if (t === 'zui') { for (a = 1; a < 60; a++) for (b = 1; b < 60; b++) if (4 * a === n[0] && 2 * (a + b) === n[1]) h.push(zh ? 2 * (a + b + a) : a + b) }
    else { for (a = 1; a < 60; a++) for (b = 2; b < 60; b++) if (2 * (b + 2 * a) === n[0] && 2 * (b + a) === n[1]) h.push(t === 'zhong1' ? b : a) } /* a 重合的边，b 两段长加起来 */
    if (h.length !== 1 || h[0] !== q.answer) bad('周长进阶 dao ' + q.stem + q.answer + ' 应 ' + h.slice(0, 4))
  })
}

/* 二下 24 涂色的正方体：把小方块一个一个放进空间，逐面看外面有没有挨着别的 */
function checkTuse() {
  var D = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]
  function open(S, k) { var p = k.split(',').map(Number); return D.filter(function (d) { return !S.has([p[0] + d[0], p[1] + d[1], p[2] + d[2]].join()) }).length }
  function box(l, w, h) { var S = new Set(); for (var x = 0; x < l; x++) for (var y = 0; y < w; y++) for (var z = 0; z < h; z++) S.add([x, y, z].join()); return S }
  function drawn(q) { return (q.stemHTML.match(/class="fk"/g) || []).length }
  each('tuse', 'qie', function (q) {
    var a
    if (q.theme === 'dao') { var t = nums(q.stem)[0]; for (var e = 2; e < 10; e++) { var B = box(e, e, e), c = 0; B.forEach(function (k) { if (open(B, k) === 2) c++ }); if (c === t) a = e } }
    else { var n = nums(q.stem), S = box(n[0], n[1], n[2]), f = +q.theme; a = 0; S.forEach(function (k) { if (open(S, k) === f) a++ }); if (drawn(q) !== S.size) bad('涂色 图上块数不对 ' + q.key); if (q.stem.indexOf(['一面都没涂', '一面涂红', '两面涂红', '三面涂红'][f]) < 0) bad('涂色 问法不对 ' + q.stem) }
    if (a !== q.answer) bad('涂色 qie ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('tuse', 'zhan', function (q) {
    var S = new Set(), o = 0, H = q.key.replace(/^zhan:/, '').replace(/(true|false)$/, '').split('/')
    H.forEach(function (r, y) { r.split('').forEach(function (h, x) { for (var z = 0; z < +h; z++) S.add([x, y, z].join()) }) })
    S.forEach(function (k) { o += open(S, k) })
    /* 连成一块，并且每一摞的顶都没被前面、右边挡住 */
    var seen = {}, st = [S.values().next().value]; while (st.length) { var k = st.pop(); if (seen[k]) continue; seen[k] = 1; var p = k.split(',').map(Number); D.forEach(function (d) { var m = [p[0] + d[0], p[1] + d[1], p[2] + d[2]].join(); if (S.has(m)) st.push(m) }) }
    if (Object.keys(seen).length !== S.size) bad('涂色 没连在一起 ' + q.key)
    H.forEach(function (r, y) { r.split('').forEach(function (h, x) { if (x && +h > +r[x - 1] || y && +h > +H[y - 1][x]) bad('涂色 挡住了 ' + q.key) }) })
    var a = /tu$/.test(q.theme) ? o : 6 * S.size - o
    if (nums(q.stem)[0] !== S.size || drawn(q) !== S.size || a !== q.answer) bad('涂色 zhan ' + q.key + q.answer + ' 应 ' + a)
  })
  each('tuse', 'kong', function (q) {
    var n = nums(q.stem), t = q.theme, S = box(n[0], n[1], n[2]), a = 0
    S.forEach(function (k) { var p = k.split(',').map(Number), ex = p[0] === 0 || p[0] === n[0] - 1 || p[1] === 0 || p[1] === n[1] - 1, ez = p[2] === 0 || p[2] === n[2] - 1; if (t === 'huan' ? ex : t === 'xiang' ? ex || ez : !(ex || ez)) a++ })
    if (t === 'huan' && drawn(q) !== a) bad('涂色 方框图不对 ' + q.key)
    if (a !== q.answer) bad('涂色 kong ' + q.stem + q.answer + ' 应 ' + a)
  })
}

/* 二下 25 数阵图（进阶）：从图上读数，再试或者解方程 */
function checkShuzhenjj() {
  function cells(h, c) { return (h.match(new RegExp('<text class="' + c + '"[^>]*>[^<]*<', 'g')) || []).map(function (t) { return t.replace(/^.*>([^<]*)<$/, '$1') }) }
  /* 线性方程组：最后一列是右边；返回第 k 个未知数（定不下来就 null） */
  function solve(M, n, k) { var r = 0, at = []; for (var c = 0; c < n; c++) { var p = -1; for (var i = r; i < M.length; i++) if (Math.abs(M[i][c]) > 1e-9) { p = i; break } if (p < 0) continue; var t = M[p]; M[p] = M[r]; M[r] = t; var q = M[r][c]; M[r] = M[r].map(function (v) { return v / q }); for (i = 0; i < M.length; i++) if (i !== r) { var f = M[i][c]; if (f) M[i] = M[i].map(function (v, j) { return v - f * M[r][j] }) } at[c] = r++ } if (at[k] == null) return null; for (c = 0; c < n; c++) if (c !== k && Math.abs(M[at[k]][c]) > 1e-9) return null; return Math.round(M[at[k]][n] * 1000) / 1000 }
  each('shuzhenjj', 'ta', function (q) {
    var L = cells(q.stemHTML, 'ta'), n = L.length, M = [], k = L.indexOf('？'), rows = Math.round((Math.sqrt(8 * n + 1) - 1) / 2), id = function (r, c) { return r * (r + 1) / 2 + c }
    function row(o, b) { var a = new Array(n + 1).fill(0); Object.keys(o).forEach(function (i) { a[i] = o[i] }); a[n] = b; M.push(a) }
    L.forEach(function (t, i) { if (t !== '' && t !== '？') { var o = {}; o[i] = 1; row(o, +t) } })
    for (var r = 0; r < rows - 1; r++) for (var c = 0; c <= r; c++) { var o = {}; o[id(r, c)] = 1; o[id(r + 1, c)] = -1; o[id(r + 1, c + 1)] = -1; row(o, 0) }
    var a = solve(M, n, k); if (a !== q.answer) bad('数阵进阶 ta ' + L + ' ' + q.answer + ' 应 ' + a)
  })
  each('shuzhenjj', 'quan', function (q) {
    var a
    if (/^huan/.test(q.theme)) { var E = cells(q.stemHTML, 'he').map(Number), n = E.length, T = (q.stemHTML.match(/<circle[^>]*>(<text[^>]*>[^<]*<\/text>)?/g) || []).map(function (t) { return t.indexOf('？') >= 0 }), k = T.indexOf(true); for (var x = 0; x < 80; x++) { var v = x, i; for (i = 0; i < n; i++) v = E[(k + i) % n] - v; if (v === x) a = x } if (T.length !== n) bad('数阵进阶 圈数不对') }
    else { var m = nums(q.stem), lo = m[0], cnt = m[2], S = m[4], c = cnt / 2, N = [], seen = new Set(); for (var j = lo; j <= m[1]; j++) N.push(j); (function go(C) { if (C.length === c) { var u = C.slice(); for (var i = 0; i < c; i++) { var y = S - C[i] - C[(i + 1) % c]; if (N.indexOf(y) < 0 || u.indexOf(y) >= 0) return; u.push(y) } seen.add(C.reduce(function (p, z) { return p + z }, 0)); return } N.forEach(function (z) { if (C.indexOf(z) < 0) go(C.concat(z)) }) })([]); a = seen.size === 1 ? seen.values().next().value : 'x' + seen.size }
    if (a !== q.answer) bad('数阵进阶 quan ' + q.key + q.answer + ' 应 ' + a)
  })
  each('shuzhenjj', 'huan', function (q) {
    var L = cells(q.stemHTML, 'ge'), M = [], k = L.indexOf('？'), S = nums(q.stem)[4], line = [], i, j /* 第 17 个未知数是每条线的和 */
    function row(ix, neg, b) { var a = new Array(18).fill(0); ix.forEach(function (z) { a[z] = 1 }); if (neg) a[16] = -1; a[17] = b; M.push(a) }
    if (L.length !== 16) return bad('数阵进阶 幻方格数 ' + q.key)
    L.forEach(function (t, i) { if (t !== '' && t !== '？') row([i], false, +t) })
    for (i = 0; i < 4; i++) { line.push([0, 1, 2, 3].map(function (j) { return 4 * i + j }), [0, 1, 2, 3].map(function (j) { return 4 * j + i })) } line.push([0, 5, 10, 15], [3, 6, 9, 12]); line.forEach(function (z) { row(z, true, 0) })
    var m = q.stem.match(/和都是 (\d+)/); if (m) row([16], false, +m[1])
    var a = solve(M, 17, k); if (a !== q.answer) bad('数阵进阶 huan ' + L + ' ' + q.answer + ' 应 ' + a)
  })
  each('shuzhenjj', 'he', function (q) {
    var n = nums(q.stem), t = q.theme, T = 0, a, i; for (i = 1; i <= (t === 'jiao' ? n[0] : n[1]); i++) T += i
    if (t === 'qu') a = T - 2 * n[2]; if (t === 'zu') a = T - n[4] - n[6]; if (t === 'duo') a = n[2] - T; if (t === 'lou') a = T - n[2]; if (t === 'jiao') a = (n[4] - T) / n[3]
    if (t === 'qu') { var R1 = [], ok = false; for (i = 1; i <= n[1]; i++) if (i !== a) R1.push(i); for (var m = 0; m < 1 << R1.length; m++) if (R1.reduce(function (z, x, j) { return z + (m >> j & 1 ? x : 0) }, 0) === n[2]) ok = true; if (!ok) bad('数阵进阶 分不成两组 ' + q.stem) }
    if (a !== q.answer || a < 1) bad('数阵进阶 he ' + q.stem + q.answer + ' 应 ' + a)
  })
}

/* 二下 26 重叠（二）：四块人数从 0 试起，和题面都对得上的才算 */
function checkChongdie2() {
  function clause(q) { /* 把题面拆成「哪一块 = 几」：a 只有第一样，b 只有第二样，m 都有，o 都没有 */
    var o = [], A = /(带了水壶|报了画画|做对第一题|参加跑步)/, B = /(带了水果|报了跳绳|做对第二题|参加跳远)/, ask = null
    q.stem.split(/[，。]/).forEach(function (c) {
      var n = nums(c), f = null
      if (/至少有一样|至少做对一题/.test(c)) { o.push([function (z) { return z.o }, 0]); return }
      if (/都没/.test(c)) f = function (z) { return z.o }
      else if (/^两[样题]都/.test(c)) f = function (z) { return z.m }
      else if (/^只有一样|^只做对一题/.test(c)) f = function (z) { return z.a + z.b }
      else if (/^只/.test(c) && A.test(c)) f = function (z) { return z.a }
      else if (/^只/.test(c) && B.test(c)) f = function (z) { return z.b }
      else if (A.test(c)) f = function (z) { return z.a + z.m }
      else if (B.test(c)) f = function (z) { return z.b + z.m }
      else if (/全班|一共|一个班有/.test(c)) f = function (z) { return z.a + z.b + z.m + z.o }
      if (!f) return
      if (/几人/.test(c)) ask = f; else if (n.length) o.push([f, n[0]])
    })
    return { o: o, ask: ask }
  }
  ;['wu', 'zhi', 'ling'].forEach(function (v) {
    each('chongdie2', v, function (q, d) {
      var c = clause(q), S = new Set(), hi = 26
      if (!c.ask || c.o.length < 3) return bad('重叠二 读不出 ' + q.stem)
      for (var a = 0; a < hi; a++) for (var b = 0; b < hi; b++) for (var m = 0; m < 13; m++) for (var o = 0; o < 13; o++) { var z = { a: a, b: b, m: m, o: o }, ok = true; for (var i = 0; i < c.o.length; i++) if (c.o[i][0](z) !== c.o[i][1]) { ok = false; break } if (ok) S.add(c.ask(z)) }
      if (S.size !== 1 || !S.has(q.answer)) bad('重叠二 ' + v + ' ' + q.stem + q.answer + ' 应 ' + Array.from(S))
    })
  })
  each('chongdie2', 'jie', function (q) {
    var n = nums(q.stem), t = q.theme, h = [], x
    function len(k, L, c) { var e = L; for (var i = 1; i < k; i++) e += L - c; return e }
    for (x = 1; x < 90; x++) { if (t === 'mei' && x > n[1] && len(n[0], x, n[1]) === n[2]) h.push(x); if (t === 'chu' && x < n[1] && len(n[0], n[1], x) === n[2]) h.push(x); if (t === 'zong' && n[0] + x - n[1] === n[2]) h.push(x) }
    var k = t === 'zong' ? 2 : n[0]
    if (h.length !== 1 || h[0] !== q.answer || (q.stemHTML.match(/class="tiao"/g) || []).length !== k) bad('重叠二 jie ' + q.stem + q.answer + ' 应 ' + h)
  })
}

/* 二下 27 比赛和握手：真的比一遍、真的两两数一遍、把所有连法都试一遍 */
function checkBisai() {
  function play(n, stop) { var c = 0; while (n > stop) { var g = Math.min(Math.floor(n / 2), n - stop); c += g; n -= g } return c }
  function pairs(n, both) { var c = 0; for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) if (both ? i !== j : i < j) c++; return c }
  each('bisai', 'tao', function (q) {
    var n = nums(q.stem), t = q.theme, a
    if (t === 'zheng') a = play(n[0], 1); if (t === 'fan') { a = 1; while (play(a, 1) !== n[0]) a++ } if (t === 'zhong') a = play(n[0], n[1]); if (t === 'san') a = play(n[0], 1) + 1; if (t === 'liang') a = play(n[0], 1) + play(n[1], 1)
    if (a !== q.answer) bad('比赛 tao ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('bisai', 'dan', function (q) {
    var n = nums(q.stem), t = q.theme, a
    if (t === 'wo' || t === 'sai' || t === 'piaod') a = pairs(n[0], false); if (t === 'song' || t === 'piaol') a = pairs(n[0], true); if (t === 'fan') { a = 1; while (pairs(a, false) !== n[0]) a++ } if (t === 'liang') a = n[0] * n[1]; if (t === 'zu') { a = 0; for (var i = 0; i < n[0]; i++) for (var j = i + 1; j < n[0]; j++) if (i % n[1] === j % n[1]) a++ }
    if (a !== q.answer) bad('比赛 dan ' + q.stem + q.answer + ' 应 ' + a)
  })
  var M = {}
  ;[4, 5, 6].forEach(function (n) { var E = []; for (var i = 0; i < n; i++) for (var j = i + 1; j < n; j++) E.push([i, j]); for (var m = 0; m < 1 << E.length; m++) { var d = new Array(n).fill(0); E.forEach(function (e, k) { if (m >> k & 1) { d[e[0]]++; d[e[1]]++ } }); var k = d.slice(0, n - 1).join(''); (M[k] = M[k] || new Set()).add(d[n - 1]) } })
  each('bisai', 'lian', function (q) { var n = nums(q.stem), k = n.slice(1).join(''), S = M[k]; if (n[0] !== +q.theme || n.length !== n[0] || !S || S.size !== 1 || !S.has(q.answer)) bad('比赛 lian ' + q.stem + q.answer) })
}

/* 二下 28 倒水问题：照题面的字一步步倒；最少步数用一层一层扩出去重算 */
function checkDaoshui() {
  function layers(start, next, goal) { var cur = [start], seen = new Set([start.join()]), n = 0; while (cur.length && n < 30) { if (cur.some(goal)) return n; var nx = []; cur.forEach(function (z) { next(z).forEach(function (m) { if (!seen.has(m.join())) { seen.add(m.join()); nx.push(m) } }) }); cur = nx; n++ } return -1 }
  function moves(cap, free) { return function (z) { var o = []; for (var i = 0; i < cap.length; i++) { if (free) { var f = z.slice(); f[i] = cap[i]; o.push(f); var e = z.slice(); e[i] = 0; o.push(e) } for (var j = 0; j < cap.length; j++) if (i !== j) { var w = z.slice(); while (w[i] > 0 && w[j] < cap[j]) { w[i]--; w[j]++ } o.push(w) } } return o } }
  each('daoshui', 'cou', function (q) {
    var n = nums(q.stem), a = layers([0], function (z) { return [[z[0] + n[0]], [z[0] + n[1]], [z[0] - n[0]], [z[0] - n[1]]].filter(function (v) { return v[0] >= 0 && v[0] < 200 }) }, function (z) { return z[0] === n[2] })
    if (a !== q.answer) bad('倒水 cou ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('daoshui', 'zuo', function (q) {
    var n = nums(q.stem), A = n[0], B = n[1], x = 0, y = 0, L = q.stem.split('照着做：')[1].split('。')[0].split('；')
    L.forEach(function (t) {
      if (/大桶装满/.test(t)) x = A; else if (/小桶装满/.test(t)) y = B; else if (/大桶倒空/.test(t)) x = 0; else if (/小桶倒空/.test(t)) y = 0
      else if (/大桶里剩下的都倒进小桶/.test(t)) { y += x; x = 0; if (y > B) bad('倒水 溢出 ' + q.stem) }
      else if (/小桶里的都倒进大桶/.test(t)) { x += y; y = 0; if (x > A) bad('倒水 溢出 ' + q.stem) }
      else if (/大桶往小桶倒，小桶满了/.test(t)) { x -= B - y; y = B; if (x < 0) bad('倒水 不够倒 ' + q.stem) }
      else if (/小桶往大桶倒，大桶满了/.test(t)) { y -= A - x; x = A; if (y < 0) bad('倒水 不够倒 ' + q.stem) }
      else bad('倒水 看不懂 ' + t)
    })
    var a = /这时大桶/.test(q.stem) ? x : y; if (a !== q.answer) bad('倒水 zuo ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('daoshui', 'shao', function (q) {
    var n = nums(q.stem), a
    if (q.theme === 'liang') a = layers([0, 0], moves([n[0], n[1]], true), function (z) { return z[0] === n[2] || z[1] === n[2] })
    else a = layers([n[0], 0, 0], moves([n[0], n[1], n[2]], false), q.theme === 'ping' ? function (z) { return z.slice().sort(function (a, b) { return a - b }).join() === [0, n[3], n[3]].join() } : function (z) { return z.indexOf(n[3]) >= 0 })
    if (a !== q.answer) bad('倒水 shao ' + q.stem + q.answer + ' 应 ' + a)
  })
}

/* 二下 29 必胜策略：把每个局面谁赢都推一遍，不用除法 */
function checkBisheng() {
  /* W[n] = 轮到你、还剩 n 个，能赢的拿法 */
  function table(n, m, lose) { var W = [lose ? [0] : []]; for (var i = 1; i <= n; i++) { W[i] = []; for (var k = 1; k <= m && k <= i; k++) if (!W[i - k].length) W[i].push(k) } return W }
  function one(q, L, a, what) { if (L.length !== 1 || L[0] !== a) bad('必胜 ' + what + ' ' + q.stem + q.answer + ' 能赢的 ' + L) }
  each('bisheng', 'gen', function (q) { var n = nums(q.stem); if (q.theme === 'zu') { var m = n[2], W = table(n[0], m); if (W[n[0]].length) bad('必胜 让先拿不对 ' + q.stem); one(q, W[n[0] - n[3]], q.answer, 'gen') } else one(q, table(n[2], n[1])[n[2]], q.answer, 'gen') })
  ;['xian', 'shu'].forEach(function (v) { each('bisheng', v, function (q) { var n = nums(q.stem), lose = /谁输/.test(q.stem), L = table(n[0], n[2], lose)[n[0]]; if (lose !== (v === 'shu')) bad('必胜 输赢写反 ' + q.stem); if (q.theme === 'huo') { if (q.answer !== (L.length ? '先拿' : '后拿')) bad('必胜 先后 ' + q.stem + q.answer) } else one(q, L, q.answer, v); var c = ((q.stemHTML || "").match(/class="gun"/g) || []).length; if (c && c !== n[0]) bad('必胜 图上根数 ' + q.stem) }) })
  each('bisheng', 'bao', function (q) {
    var n = nums(q.stem), m = n[2], N = n[3], W = table(N, m)
    if (q.theme === 'ji') one(q, W[N], q.answer, 'bao')
    if (q.theme === 'jie') { var now = n[5]; if (n[5] - n[4] < 1 || n[5] - n[4] > m) bad('必胜 报多了 ' + q.stem); one(q, W[N - now].map(function (k) { return now + k }), q.answer, 'bao') }
    if (q.theme === 'qian') { var K = []; for (var i = 1; i < N; i++) if (!W[N - i].length) K.push(i); var a = K[K.length - (n.length > 5 ? 2 : 1)]; if (a !== q.answer || n.length > 5 && n[5] !== K[K.length - 1]) bad('必胜 qian ' + q.stem + q.answer + ' 应 ' + a) }
  })
}

/* 二下 30 必胜策略（进阶）：从题面读规则，每个局面往下试到底，看能赢的拿法 */
function checkBishengjj() {
  function set(q) { return nums(q.stem.match(/只能拿 (.*?)，谁/)[1]) }
  function wins(n, S, lose, M) { M = M || {}; if (n === 0) return lose ? [0] : []; if (M[n]) return M[n]; var o = []; S.forEach(function (k) { if (k <= n && !wins(n - k, S, lose, M).length) o.push(k) }); return (M[n] = o) }
  var P = {}
  function heaps(L) { var k = L.slice().sort(function (a, b) { return a - b }).join(); if (P[k]) return P[k]; var o = []; P[k] = o; for (var i = 0; i < L.length; i++) for (var t = 1; t <= L[i]; t++) { var c = L.slice(); c[i] -= t; if (!heaps(c).length) o.push(t) } return o }
  each('bishengjj', 'te', function (q) {
    var S = set(q), n = nums(q.stem)[0], w, a
    if (q.theme === 'huo') a = wins(n, S).length ? '先拿' : '后拿'
    else { if (q.theme === 'gen') { var o = nums(q.stem.split('他拿了')[1])[0]; if (wins(n, S).length) bad('必胜进阶 不该让先拿 ' + q.stem); w = wins(n - o, S) } else w = wins(n, S); a = Math.min.apply(null, w); if ((w.length > 1) !== /最少/.test(q.stem.split('谁赢。')[1])) bad('必胜进阶 最少 ' + q.stem) }
    if (a !== q.answer) bad('必胜进阶 te ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('bishengjj', 'dui', function (q) {
    var n = nums(q.stem), t = q.theme, w, a
    if (t === 'cha' || t === 'huo') w = heaps([n[0], n[1]]); if (t === 'gen') w = heaps([n[0], n[n.length - 1]]); if (t === 'san') w = heaps(n.slice(0, 3))
    if (t === 'qi') { var X = new Set(), Y = new Set(); (q.stemHTML.match(/class="ge" x="[\d.]+" y="[\d.]+"/g) || []).forEach(function (m) { var v = nums(m); X.add(v[0]); Y.add(v[1]) }); w = heaps([X.size - 1, Y.size - 1]) }
    a = t === 'huo' ? (w.length ? '先拿' : '后拿') : w.length === 1 ? w[0] : 'x' + w
    if (a !== q.answer) bad('必胜进阶 dui ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('bishengjj', 'biao', function (q) {
    var S = set(q), lose = /谁输/.test(q.stem), n = q.theme === 'shu' ? nums(q.stem.split('到还剩')[1])[0] : nums(q.stem)[0], w = wins(n, S, lose), a, i
    if (q.theme === 'huo') a = w.length ? '先拿' : '后拿'; if (q.theme === 'ji') a = w.length === 1 ? w[0] : 'x' + w; if (q.theme === 'shu') { a = 0; for (i = 1; i <= n; i++) if (!wins(i, S, lose).length) a++ }
    if (a !== q.answer) bad('必胜进阶 biao ' + q.stem + q.answer + ' 应 ' + a)
  })
  /* 对方拿的不能比总数还多（2026-12-26：6 颗糖他拿了 7 颗，答案是空的）。约 600 道才碰上 1 道，单独多抽 */
  var many = 0
  for (var i = 0; i < 20000; i++) A.topics.bishengjj.generate({ difficulty: 'L1', types: ['te'], count: 1 }).questions.forEach(function (q) {
    if (q.theme !== 'gen') return
    many++
    var n = nums(q.stem)[0], o = nums(q.stem.split('他拿了')[1])[0]
    if (o > n || !(q.answer > 0) || o + q.answer > n) bad('必胜进阶 拿得比总数多 ' + q.stem + q.answer)
  })
  if (many < 1000) bad('必胜进阶 多抽的那批没抽到题：' + many)
}

/* 二下 20 找次品（进阶）：假设每一箱（每几箱）是次品，真的称一遍，看哪种和题面对得上 */
function checkCipinjj() {
  function pic(q) { return (q.stemHTML || '').match(/class="qu"[^>]*>(\d+)/g) }
  function tk(q, n, T) { var p = pic(q); if (p && p.map(function (t) { return +t.match(/(\d+)$/)[1] }).join() !== T.join()) bad('次品进阶 图不对 ' + q.stem); if (T.length !== n) bad('次品进阶 箱数 ' + q.stem) }
  ;['hao', 'zong'].forEach(function (v) { each('cipinjj', v, function (q) { var m = /第 (\d+) .取 \d+ .……第 (\d+) /.exec(q.stem); if (m && +m[2] - m[1] < 2) bad('次品进阶 省略号没省东西 ' + q.stem) }) })
  function weigh(T, badSet, g, e) { var w = 0; T.forEach(function (t, i) { for (var j = 0; j < t; j++) w += badSet.indexOf(i + 1) >= 0 ? g + e : g }); return w }
  each('cipinjj', 'hao', function (q) {
    var n = nums(q.stem), N = n[0], e = n[2], t = q.theme, T = [], i, a = []
    for (i = 1; i <= N; i++) T.push(/^(ling|qu0)/.test(t) ? i - 1 : i)
    if (/^qu/.test(t)) { a = [T.reduce(function (x, y) { return x + y }, 0)] } else {
      tk(q, N, T); var sg = /都比合格的轻/.test(q.stem) ? -1 : 1, all = weigh(T, [], 1000, 0), m
      if (/^dao/.test(t)) { m = +q.stem.match(/如果第 (\d+)/)[1]; a = [Math.abs(weigh(T, [m], 1000, sg * e) - all)] }
      else { m = q.stem.match(/时(少|多)了 (\d+) 克/); var D = m ? (m[1] === '少' ? -1 : 1) * +m[2] : 0; for (i = 1; i <= N; i++) if (weigh(T, [i], 1000, sg * e) - all === D) a.push(i) }
    }
    if (a.length !== 1 || a[0] !== q.answer) bad('次品进阶 hao ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('cipinjj', 'zong', function (q) {
    var n = nums(q.stem), N = n[0], g = n[1], B = +q.stem.match(/一共重 (\d+)/)[1], es = q.theme === 'liang' ? [n[3], -n[3]] : [n[3] - g], T = [], a = [], i
    for (i = 1; i <= N; i++) T.push(i); tk(q, N, T)
    es.forEach(function (e) { for (i = 1; i <= N; i++) if (weigh(T, [i], g, e) === B) a.push(i) })
    if (a.length !== 1 || a[0] !== q.answer) bad('次品进阶 zong ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('cipinjj', 'bei', function (q) {
    var N = nums(q.stem)[0], e = +q.stem.match(/都轻 (\d+)/)[1], D = +q.stem.match(/少了 (\d+)/)[1], T = nums(q.stem.match(/分别取 (.*?)，/)[1]), a = [], m, i; tk(q, N, T)
    for (m = 1; m < 1 << N; m++) { var S = []; for (i = 0; i < N; i++) if (m >> i & 1) S.push(i + 1); if (weigh(T, [], 1000, 0) - weigh(T, S, 1000, -e) === D) a.push(S) }
    if (a.length !== 1 || (q.theme === 'na' ? a[0].join('、') : a[0].length) !== q.answer) bad('次品进阶 bei ' + q.stem + q.answer + ' 应 ' + JSON.stringify(a))
  })
}

/* 二下 05 乘除巧算（二）：算式按分数老老实实算；末尾的 0 用大整数乘出来数 */
function checkChengchujj2() {
  function gcd(a, b) { return b ? gcd(b, a % b) : a }
  function ev(t) { /* 分数计算：只有 × ÷ + 和括号 */
    var k = t.match(/\d+|[×÷+()]/g), i = 0
    function atom() { if (k[i] === '(') { i++; var v = add(); i++; return v } return [+k[i++], 1] }
    function mul() { var a = atom(); while (k[i] === '×' || k[i] === '÷') { var o = k[i++], b = atom(); a = o === '×' ? [a[0] * b[0], a[1] * b[1]] : [a[0] * b[1], a[1] * b[0]]; var g = gcd(a[0], a[1]); a = [a[0] / g, a[1] / g] } return a }
    function add() { var a = mul(); while (k[i] === '+') { i++; var b = mul(); a = [a[0] * b[1] + b[0] * a[1], a[1] * b[1]] } return a }
    var r = add(); return r[1] === 1 ? r[0] : 'x' + r
  }
  ;['tou', 'te', 'kuo'].forEach(function (v) {
    each('chengchujj2', v, function (q) {
      var a, n = nums(q.stem)
      if (q.theme === 'dao') { a = []; for (var y = n[0] * 10; y < n[0] * 10 + 10; y++) if (y % 10 + n[2] % 10 === 10) a.push(y * n[2]); a = a.length === 1 && Math.floor(n[2] / 10) === n[0] ? a[0] : 'x' }
      else if (q.theme === 'yao') { a = 1; while (37 * a < n[4]) a++; if (37 * a !== n[4]) a = 'x' }
      else a = ev(q.stem.replace(/^巧算：/, '').replace(/= ？$/, ''))
      if (a !== q.answer) bad('巧算二 ' + v + ' ' + q.stem + q.answer + ' 应 ' + a)
    })
  })
  each('chengchujj2', 'ling', function (q) {
    var n = nums(q.stem.replace(/的得数，.*$/, '').replace(/几个 0/g, '')), p = BigInt(1), i
    if (q.theme === 'ji') n.forEach(function (x) { p *= BigInt(x) }); else for (i = n[0]; i <= n[n.length - 1]; i++) p *= BigInt(i)
    var a = String(p).match(/0*$/)[0].length; if (a !== q.answer) bad('巧算二 ling ' + q.stem + q.answer + ' 应 ' + a)
  })
}

/* ---------- 三年级公用 ---------- */
/* 从图上把竖式读回来：按 y 分行、按 x 排，每个竖式一组（两个竖式中间隔得开） */
function vsRead(html) {
  var out = [], re = /<text class="(vd)" x="([\d.]+)" y="([\d.]+)"[^>]*>([^<]+)<|<rect class="(vb)" x="([\d.]+)" y="([\d.]+)"/g, m, all = []
  while ((m = re.exec(html))) all.push(m[1] ? { x: +m[2], y: +m[3], c: m[4] } : { x: +m[6] + 7.3, y: +m[7] + 16.5, c: '□' })
  var ys = all.map(function (t) { return t.y }).filter(function (y, i, a) { return a.indexOf(y) === i }).sort(function (a, b) { return a - b })
  ys.forEach(function (y) { var last = null, k = -1, row = all.filter(function (t) { return t.y === y }).sort(function (a, b) { return a.x - b.x }); out.push(row.map(function (t) { return t.c }).join('')) })
  return out
}
/* 解析里每一串「… = …」两边都重算一遍；带余数的按「商……余数」对。中文写进来的等式（单位、图形）跳过 */
function evalZ(e) {
  e = e.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').trim()
  if (!/^[\d\s*\/+().-]+$/.test(e) || !/\d/.test(e)) return NaN
  try { return Function('return ' + e)() } catch (x) { return NaN }
}
function eqOK(q, tag) {
  q.solution.forEach(function (x) {
    var t = x.text.replace(/（[^（）\d]*）/g, '').replace(/(\d+)⁄(\d+)/g, '($1/$2)')
    ;(t.match(/[\d(][\d\s()×÷+−=….\/]*=[\d\s()×÷+−=….\/]*[\d)]/g) || []).forEach(function (l) {
      var p = l.split('='), r = /^(.*)……(.*)$/.exec(p[p.length - 1])
      if (r && p.length === 2) { var n = p[0].split('÷').map(evalZ), k = evalZ(r[1]), y = evalZ(r[2]); if (!(n[0] === n[1] * k + y && y < n[1] && y >= 0)) bad(tag + ' 解析余数算错 ' + q.stem + ' | ' + l); return }
      var v = p.map(evalZ)
      if (v.some(function (z) { return !(Math.abs(z - v[0]) < 1e-9) })) bad(tag + ' 解析算错 ' + q.stem + ' | ' + l)
    })
    if (/undefined|NaN|null/.test(x.text)) bad(tag + ' 解析有坏字 ' + x.text)
  })
  if (/undefined|NaN|null/.test(q.stem)) bad(tag + ' 题干有坏字 ' + q.stem)
}

/* 三上 01 乘一位数：用连加算；图上的竖式读回来对 */
function checkChengshushi() {
  function add(a, b) { var s = 0; while (b--) s += a; return s }
  ;['jin', 'zhong', 'mo'].forEach(function (v) {
    each('chengshushi', v, function (q, d) {
      var k = q.key.split(':'), n = k[2].match(/\d+/g).map(Number), a = n[0], b = n[1], p = add(a, b), t = q.theme, w = nums(q.stem), z = String(a)
      eqOK(q, '乘一位 ' + v)
      if (b < 2 || b > 9) bad('乘一位 乘数不是一位 ' + q.key)
      if (v === 'jin' && /0/.test(z) || v === 'zhong' && !/^\d0|^\d\d0\d/.test(z) || v === 'zhong' && /0$/.test(z) || v === 'mo' && !/0$/.test(z)) bad('乘一位 数不合这一招 ' + v + a)
      if (d === 'L1' && p > 9999) bad('乘一位 入门太大 ' + q.stem)
      if (t === 'suan' || t === 'ling') { if (w[0] !== a || w[1] !== b) bad('乘一位 题干和 key 不一样 ' + q.stem) }
      if (t === 'yy' && w.slice().sort().join() !== [a, b].sort().join()) bad('乘一位 应用题的数不对 ' + q.stem)
      var ans = t === 'ling' ? /0*$/.exec(String(p))[0].length : t === 'liang' ? (w.length !== 3 ? NaN : /找回/.test(q.stem) ? w[2] - p : p + w[2]) : p
      if (ans !== q.answer || ans < 0) bad('乘一位 ' + v + ' ' + q.stem + q.answer + ' 应 ' + ans)
      if (t === 'ling') return
      var g = vsRead(q.diagramHTML), z0 = t === 'cuo' ? null : g
      if (z0 && (z0[0] !== String(a) || z0[1].replace(/0*$/, '') !== '×' + b || z0[2] !== String(p))) bad('乘一位 解析竖式不对 ' + q.key + g)
      if (t === 'cuo') { var s = vsRead(q.stemHTML); if (s[0] !== String(a) || s[1] !== '×' + b || +s[2] === p) bad('乘一位 改错题的竖式不对 ' + q.key + s) }
    })
  })
}

/* 三上 02 乘两位数：拆成一位一位乘再加；竖式每一行都读回来核对，第二行要真的错开 */
function checkChengshushi2() {
  function mul(a, b) { var s = 0; while (b) { if (b % 2) s += a; a += a; b = (b - b % 2) / 2 } return s }
  ;['cuo', 'zhong', 'mo'].forEach(function (v) {
    each('chengshushi2', v, function (q) {
      var k = q.key.split(':'), n, a, b, p, t = q.theme, w = nums(q.stem), tag = '乘两位 ' + v + ' ' + q.key
      n = k[2].match(/\d+/g).map(Number); a = n[0]; b = n[1]; p = mul(a, b)
      eqOK(q, '乘两位')
      if (b < 10) bad(tag + ' 乘数太小')
      if (v === 'cuo' && /0/.test('' + a + b) || v === 'zhong' && !/\d0\d/.test(a + ' ' + b) || v === 'mo' && !/0 |0$/.test(a + ' ' + b)) bad(tag + ' 数不合这一招')
      if (t !== 'cuo' && (w.indexOf(a) < 0 || w.indexOf(b) < 0)) bad(tag + ' 题干和 key 不一样')
      var o = w.slice(); o.splice(o.indexOf(a), 1); o.splice(o.indexOf(b), 1)
      var ans = t === 'yisi' ? a * (b - b % 10) : t === 'ling' ? /0*$/.exec('' + p)[0].length : t === 'liang' ? (o.length !== 1 ? NaN : /找回/.test(q.stem) ? o[0] - p : /一共有/.test(q.stem) ? p + o[0] : p - o[0]) : p
      if (ans !== q.answer || ans < 0) bad(tag + q.stem + ' ' + q.answer + ' 应 ' + ans)
      if (t === 'yisi' && w[3] * 10 !== ans) bad(tag + ' 题里写的那一行不对')
      if (t === 'ling' || t === 'cuo') { if (t === 'cuo') { var s = vsRead(q.stemHTML); if (+s[s.length - 1] === p || s[0] !== '' + a || s[1] !== '×' + b) bad(tag + ' 改错竖式不对 ' + s) } return }
      var g = vsRead(q.diagramHTML), A = +('' + a).replace(/0+$/, ''), B = ('' + b).replace(/0+$/, '')
      if (g[0] !== '' + a || g[1] !== '×' + b || g[g.length - 1] !== '' + p) bad(tag + ' 竖式头尾不对 ' + g)
      var want = B.length > 1 ? B.split('').reverse().filter(function (c) { return c !== '0' }).map(function (c) { return '' + A * c }) : []
      if (g.slice(2, -1).join() !== want.join()) bad(tag + ' 竖式中间几行不对 ' + g)
      /* 每一行末位的 x：错开几位 */
      if (want.length) {
        var xs = {}, re = /<text class="vd" x="([\d.]+)" y="([\d.]+)"/g, m
        while ((m = re.exec(q.diagramHTML))) xs[m[2]] = Math.max(xs[m[2]] || 0, +m[1])
        var ys = Object.keys(xs).map(Number).sort(function (x, y) { return x - y }), pos = B.split('').reverse().map(function (c, i) { return c === '0' ? -1 : i }).filter(function (i) { return i >= 0 })
        pos.forEach(function (i, j) { if (Math.abs(xs[ys[2]] - xs[ys[2 + j]] - 17 * i) > 0.1) bad(tag + ' 第 ' + (j + 1) + ' 行没错开 ' + i + ' 位') })
      }
    })
  })
}

/* 除法题公用：用连减（几百倍几百倍地减）算商和余数，核对答案、竖式 */
function dmZ(n, d) { var q = 0; [1000, 100, 10, 1].forEach(function (k) { while (n >= d * k) { n -= d * k; q += k } }); return [q, n] }
function divChk(id, v, q) {
  var k = q.key.split(':'), t = k[1], n = k[2].match(/\d+/g).map(Number), a = n[0], d = n[1], p = dmZ(a, d), w = nums(q.stem), tag = id + ' ' + q.key + ' ' + q.stem
  eqOK(q, id)
  var ans = p[0] + (p[1] ? '……' + p[1] : '')
  if (t === 'dao') { if (w[0] !== d || w[1] !== p[0] || (w[2] || 0) !== p[1] || q.answer !== a) bad(tag + ' 倒推不对'); return p }
  if (String(q.answer) !== ans) bad(tag + ' 答案 ' + q.answer + ' 应 ' + ans)
  if (w.indexOf(a) < 0 || w.indexOf(d) < 0) bad(tag + ' 题干的数和 key 不一样')
  if (t === 'cuo') { var i = w.length - (p[1] || /没有除完/.test(q.stem) ? 2 : 1); if (w[i] === p[0]) bad(tag + ' 改错题写的其实是对的') }
  /* 竖式：第一行商，第二行「除数被除数」，中间每次乘的数加起来（带位置）等于除数 × 商，最后一行余数 */
  var g = vsRead(q.diagramHTML)
  if (g[0] !== '' + p[0] || g[1] !== '' + d + a || g[g.length - 1] !== '' + p[1] || g.length % 2) bad(tag + ' 竖式不对 ' + g)
  var want = [], cur = 0, st = false
  String(a).split('').forEach(function (c) { cur = cur * 10 + +c; var z = dmZ(cur, d); if (z[0]) { if (st) want.push(cur); want.push(z[0] * d); st = true } cur = z[1] })
  if (g.slice(2, -1).join() !== want.join()) bad(tag + ' 竖式中间不对 ' + g + ' 应 ' + want)
  return p
}
/* 三上 03 除法竖式 */
function checkChushushi() {
  each('chushushi', 'suan', function (q) { var p = divChk('除法竖式', 'suan', q); if (/0/.test('' + p[0])) bad('除法竖式 suan 商里不该有 0 ' + q.stem) })
  each('chushushi', 'ling', function (q) { var p = divChk('除法竖式', 'ling', q); if (!/0/.test('' + p[0])) bad('除法竖式 ling 商里没有 0 ' + q.stem) })
  each('chushushi', 'wei', function (q) {
    var t = q.key.split(':')[1], w = nums(q.stem), a, i, c = [], z, CN = { 两: 2, 三: 3, 四: 4, 五: 5 }, m = /商是(.)位数。/.exec(q.stem)
    eqOK(q, '商几位')
    function len(n, d) { return String(dmZ(n % 100000, d)[0]).length }
    if (t === 'wei') a = String(Math.floor(w[0] / w[1])).length
    else if (t === 'ge') { for (i = 1; i <= 9; i++) if (String(Math.floor(w[0] / i)).length === CN[m[1]]) c.push(i); a = c.length }
    else {
      z = q.stem.split(' ÷ ')[0]
      var d = +/÷ (\d)/.exec(q.stem)[1]
      for (i = /^□/.test(z) ? 1 : 0; i <= 9; i++) { var Q = String(Math.floor(+z.replace('□', i) / d)); if (t === 'ling0' ? Q.length === 3 && Q[1] === '0' : Q.length === CN[m[1]]) c.push(i) }
      a = t === 'ji' ? c.length : t === 'xiao' ? c[0] : c[c.length - 1]
    }
    if (a !== q.answer) bad('商几位 ' + q.stem + q.answer + ' 应 ' + a)
  })
}

/* 三上 04 除以两位数 */
function checkChushushi2() {
  /* 每一位先按整十数试，看要不要改商 */
  function gai(n, d) { var T = Math.floor((d + 5) / 10) * 10, cur = 0, g = 0, on = 0; String(n).split('').forEach(function (c) { cur = cur * 10 + +c; var z = dmZ(cur, d); if (z[0]) { on = 1; var t = Math.min(9, Math.floor(cur / T)) || 1; if (t !== z[0]) g = 1 } cur = z[1] }); return g }
  ;['zheng', 'shi', 'tiao'].forEach(function (v) {
    each('chushushi2', v, function (q) {
      divChk('除以两位数', v, q)
      var n = q.key.split(':')[2].split(',').map(Number), all = q.solution.map(function (x) { return x.text }).join('')
      if ((v === 'zheng') !== (n[1] % 10 === 0)) bad('除以两位数 除数不对 ' + q.stem)
      if (gai(n[0], n[1]) !== +(v === 'tiao') || /改商/.test(all) !== (v === 'tiao')) bad('除以两位数 试商要不要改和题型不合 ' + q.stem)
    })
  })
  each('chushushi2', 'yan', function (q) {
    var t = q.key.split(':')[1], w = nums(q.stem), i, a
    if (t === 'cuo' || t === 'dao') { divChk('除以两位数', 'yan', q); return }
    eqOK(q, '除以两位数')
    if (t === 'tian') { for (a = 1; dmZ(w[0] + a, w[1])[1]; a++); if (!dmZ(w[0], w[1])[1]) bad('除以两位数 本来就没有剩 ' + q.stem) }
    else { var c = []; for (i = 1; i < 9999; i++) { var z = dmZ(i, w[0]); if (z[0] === w[1] && z[1]) c.push(i) } a = t === 'zuida' ? c[c.length - 1] : t === 'zuixiao' ? c[0] : dmZ(c[c.length - 1], w[0])[1] }
    if (a !== q.answer) bad('除以两位数 ' + q.stem + q.answer + ' 应 ' + a)
  })
}

/* 三上 05 认识分数：从题干、图上重新数 */
function checkFenshu() {
  function ons(html) { return (html.match(/data-on="\d"/g) || []).map(function (x) { return +x[9] }) }
  /* 一幅图里每一份的大小（长条、方格量宽 × 高，圆量两条边的夹角），看是不是平均分 */
  function areas(g) {
    var out = [], m, re = /<rect class="fp" x="[-\d.]+" y="[-\d.]+" width="([\d.]+)" height="([\d.]+)"|<path class="fp" d="M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)A\S+ \S+ 0 \d 1 ([\d.]+) ([\d.]+)Z"/g
    while ((m = re.exec(g))) { if (m[1]) out.push(m[1] * m[2]); else { var a = Math.atan2(m[6] - m[4], m[5] - m[3]), b = Math.atan2(m[8] - m[4], m[7] - m[3]); out.push(((b - a) * 180 / Math.PI + 720) % 360) } }
    return out
  }
  function even(a) { return Math.max.apply(null, a) - Math.min.apply(null, a) < Math.max.apply(null, a) * 0.02 }
  function sum(a) { return a.reduce(function (x, y) { return x + y }, 0) }
  each('fenshu', 'kan', function (q) {
    var t = q.key.split(':')[1], w = nums(q.stem), a
    eqOK(q, '认识分数')
    if (t === 'zhe') { a = [w[1], Math.pow(2, w[0])] }
    else {
      var o = ons(q.stemHTML), ar = areas(q.stemHTML)
      if (!even(ar)) bad('认识分数 图没有平均分 ' + q.key)
      if (t === 'tao') { var big = +/class="fb"[^>]* width="([\d.]+)" height="24"/.exec(q.stemHTML)[1] * 24; if (Math.abs(sum(ar) - big) > 1 || (q.stemHTML.match(/class="fb"/g) || []).length !== 3 || w[1] !== o.length) bad('认识分数 套着的图不对'); a = [sum(o), o.length * 4] }
      else a = [t === 'bai' ? o.length - sum(o) : sum(o), o.length]
    }
    if (q.answer !== a.join('⁄')) bad('认识分数 kan ' + q.key + q.answer + ' 应 ' + a)
  })
  each('fenshu', 'pan', function (q) {
    var t = q.key.split(':')[1], C = '①②③④', F = /(\d+)⁄(\d+)/, m
    if (t === 'tu') {
      m = F.exec(q.stem)
      var ok = q.stemHTML.split('<g class="fo">').slice(1).map(function (g) { var o = ons(g); return even(areas(g)) && sum(o) * m[2] === m[1] * o.length }), want = /不能/.test(q.stem) ? false : true
      if (ok.filter(function (x) { return x === want }).length !== 1 || C[ok.indexOf(want)] !== q.answer) bad('认识分数 选图 ' + q.stem + q.answer + ok)
      return
    }
    var ps = q.stem.replace(/^.*？/, '').replace(/。$/, '').split('；'), n = 0
    ps.forEach(function (p) {
      var x = p.slice(1).trim(), f = F.exec(x), w = nums(x), r
      if (/取/.test(x)) r = /平均分/.test(x) && +f[1] === w[1] && +f[2] === w[0]
      else if (/^把/.test(x)) r = /平均分/.test(x)
      else if (/就是 1$/.test(x)) r = f[1] === f[2]
      else if (/写成/.test(x)) r = +f[1] === w[1] && +f[2] === w[0]
      else if (/没涂/.test(x)) { var g = x.split('，').map(function (y) { return F.exec(y) }); r = +g[0][1] + +g[1][1] === +g[0][2] }
      else if (/^1 里面/.test(x)) r = w[1] === +f[2]
      else if (/里有/.test(x)) r = w[2] === +f[1]
      else if (/的分子是/.test(x)) r = w[2] === +f[1]
      else { bad('认识分数 没见过的话 ' + x); r = 0 }
      if (r) n++
    })
    if (n !== q.answer) bad('认识分数 判断 ' + q.stem + q.answer + ' 应 ' + n)
  })
  each('fenshu', 'ge', function (q) {
    var t = q.key.split(':')[1].replace(/\d+$/, ''), w = nums(q.stem), a
    eqOK(q, '认识分数')
    if (/fen2/.test(q.key)) { for (var k = 1; k < 40; k++) if (k + k + w[1] === w[0]) a = k + '⁄' + (k + w[1]) }
    else a = t === 'he' ? w[0] + '⁄' + w[2] : t === 'li' ? w[0] : t === 'yi' ? w[2] : t === 'tian' ? w[1] - w[0] : t === 'fen' ? (w[0] - w[1]) + '⁄' + w[0] : t === 'qu' ? w[0] - w[2] : w[0] * w[1]
    if (a !== q.answer) bad('认识分数 ge ' + q.stem + q.answer + ' 应 ' + a)
  })
  each('fenshu', 'dui', function (q, d) {
    var t = q.key.split(':')[1], w = nums(q.stem), a, i
    eqOK(q, '认识分数')
    if (t === 'dan') { a = { '1 小时': 60, '1 米': 100, '1 分': 60, '1 分米': 10 }[q.stem.split('的')[0]] * w[1] / w[2] }
    else if (t === 'dao') { for (i = 1; i < 200; i++) if (i * w[0] === w[2] * w[1]) a = i }
    else { a = w[0] * w[1] / w[2]; if (t === 'sheng') a = w[0] - a; if (d === 'L1' && (q.stemHTML.match(/<circle/g) || []).length !== w[0]) bad('认识分数 圆点数不对 ' + q.stem) }
    if (a !== q.answer) bad('认识分数 dui ' + q.stem + q.answer + ' 应 ' + a)
  })
}

/* 三上 06 分数的加减和比大小：分数都换成整数份再算 */
function checkFenshu2() {
  function fs(t) { return (t.match(/\d+⁄\d+/g) || []).map(function (x) { return x.split('⁄').map(Number) }) }
  function cmp(a, b) { return sym(a[0] * b[1], b[0] * a[1]) }
  function no(q, a) { if (a !== q.answer) bad('分数加减 ' + q.stem + q.answer + ' 应 ' + a) }
  function fr(k, n) { return k === n ? 1 : k + '⁄' + n }
  each('fenshu2', 'jia', function (q) {
    eqOK(q, '分数加减')
    var t = q.key.split(':')[1], F = fs(q.stem), n = F[0][1], i, c = []
    if (F.some(function (x) { return x[1] !== n || x[0] >= x[1] })) bad('分数加减 分母不一样或者不是小于 1 ' + q.stem)
    if (/^kong/.test(t)) { var r = / = 1$/.test(q.stem) ? n : F[F.length - 1][0]; for (i = 0; i <= n; i++) if ((t === 'kong' ? F[0][0] + i : F[0][0] - i) === r) c.push(i); no(q, c.length === 1 ? c[0] : 'x'); return }
    var v = F[0][0], s = q.stem.match(/ [+−] /g); s.forEach(function (o, j) { v += o === ' + ' ? F[j + 1][0] : -F[j + 1][0] })
    if (v <= 0 || v > n) bad('分数加减 得数出界 ' + q.stem)
    no(q, fr(v, n))
  })
  each('fenshu2', 'sheng', function (q) {
    eqOK(q, '分数加减')
    var t = q.key.split(':')[1], F = fs(q.stem), w = nums(q.stem), n = F.length ? F[0][1] : w[0], a = F.map(function (x) { return x[0] }), v
    if (F.some(function (x) { return x[1] !== n })) bad('分数加减 分母不一样 ' + q.stem)
    v = t === 'yi' ? n - a[0] : t === 'er' || t === 'yi2' ? n - a[0] - a[1] : t === 'san' ? n - a[0] - a[1] - a[2] : t === 'duo' ? a[0] + a[1] : t === 'duo2' ? n - 2 * a[0] - a[1] : w[0] - w[1] - w[2]
    if (v <= 0) bad('分数加减 不够减 ' + q.stem)
    no(q, fr(v, n))
  })
  each('fenshu2', 'bi', function (q) {
    eqOK(q, '分数加减')
    var t = q.key.split(':')[1], F = fs(q.stem), i, c = []
    if (t === 'mu' || t === 'zi') no(q, cmp(F[0], F[1]))
    else if (t === 'yi') { var x = F[0][0] + F[1][0] - F[0][1]; no(q, x > 0 ? '小红' : x < 0 ? '小明' : '一样多') }
    else if (/^pai/.test(t)) {
      var g = q.answer.split('').map(function (z) { return F['①②③④'.indexOf(z)] }), want = t === 'pai' ? '>' : '<'
      if (g.length !== F.length) bad('分数排队 个数不对 ' + q.stem)
      for (i = 1; i < g.length; i++) if (cmp(g[i - 1], g[i]) !== want) bad('分数排队 不对 ' + q.stem + q.answer)
    } else if (t === 'tian') { for (i = 1; i < 60; i++) if (cmp(F[0], [F[0][0], i]) === '<' && cmp([F[0][0], i], F[1]) === '<') c.push(i); no(q, c.length) }
    else if (t === 'tian2') { for (i = 0; i < 60; i++) if (F[0][0] + i < F[0][1]) c.push(i); no(q, c.pop()) }
    else { var nm = /^(.+?)和(.+?)有两根/.exec(q.stem); no(q, cmp(F[0], F[1]) === '<' ? nm[1] : nm[2]) }
  })
}

/* 巧算课公用：直接算原式；解析里真的用上了巧办法 */
function qiaoVal(q) { return Math.round(evalZ(q.stem.split('　')[1].replace(/ =.*$/, '')) * 1e6) / 1e6 }
/* 三上 07 乘法巧算 */
function checkChengqiao() {
  ;['chai', 'fen', 'yi'].forEach(function (v) {
    each('chengqiao', v, function (q) {
      var t = q.key.split(':')[1], w = nums(q.stem), all = q.solution.map(function (x) { return x.text }).join(''), a, i
      eqOK(q, '乘法巧算')
      if (t === 'fan') { for (i = 1; i < 999; i++) if (w[0] * w[1] * i === w[2]) a = i }
      else if (t === 'dao') { for (i = 1; i < 999; i++) if (i * w[0] === w[1]) a = i }
      else if (t === 'tao') a = w[0] * w[1] + w[0] * w[2]
      else a = qiaoVal(q)
      if (a !== q.answer) bad('乘法巧算 ' + q.stem + q.answer + ' 应 ' + a)
      if (v === 'chai' && !/× 4 = 100|× 8 = 1000|100 × 1000|25 要 4|朋友/.test(all)) bad('乘法巧算 没用上好朋友 ' + q.stem)
    })
  })
}

/* 三上 08 除法巧算 */
function checkChuqiao() {
  ;['bian', 'fen', 'lian'].forEach(function (v) {
    each('chuqiao', v, function (q) {
      var t = q.key.split(':')[1], w = nums(q.stem), a, st = q.stem
      eqOK({ stem: q.stem, solution: q.solution.filter(function (x) { return x.tag !== '比一比' }) }, '除法巧算')
      if (t === 'wen') { /* 造一道真的除法试一试 */ var y = 48, x = y * w[0], k = w[1]; if (/都乘/.test(st)) a = (x * k) / (y * k); else if (/都除以/.test(st)) a = (x / k) / (y / k); else if (/被除数乘/.test(st)) a = x * k / y; else a = x / (y * k) }
      else if (t === 'yu') { var z = dmZ(w[0], w[1]); a = z[0] + '……' + z[1]; if (!z[1]) bad('除法巧算 没有余数 ' + st) }
      else if (t === 'tao') { a = (w[0] + w[1]) / w[2]; if (w[0] % w[2] === 0) bad('除法巧算 男生自己就分完了 ' + st) }
      else a = qiaoVal(q)
      if (a !== q.answer || (typeof a === 'number' && a % 1)) bad('除法巧算 ' + st + q.answer + ' 应 ' + a)
    })
  })
}

/* 三上 09 乘法巧算（进阶） */
function checkChengqiaojj() {
  ;['zao', 'chai', 'chong', 'di'].forEach(function (v) {
    each('chengqiaojj', v, function (q) {
      eqOK(q, '乘法巧算进阶')
      var a = qiaoVal(q), e = q.stem.split('　')[1], big = Math.max.apply(null, nums(e))
      if (a !== q.answer || a % 1) bad('乘法巧算进阶 ' + q.stem + q.answer + ' 应 ' + a)
      if (v === 'chong' && !(/^(\d\d)\1(\1)?$/.test('' + big) || Math.abs(big % 10000 - Math.floor(big / 10000)) === 1 || Math.abs(big % 1000 - Math.floor(big / 1000)) === 1 || Math.abs(big % 100 - Math.floor(big / 100)) === 1)) bad('乘法巧算进阶 不是重复的数 ' + q.stem)
    })
  })
}

/* 三上 10 黄金三角：把卷子上的竖式读回来，从头枚举，全部格子只有一种填法 */
function checkShushimi2() {
  function mat(p, n) { n = '' + n; if (p.length !== n.length) return false; for (var i = 0; i < p.length; i++) if (p[i] !== '□' && p[i] !== n[i]) return false; return true }
  function box(ps, ns) { var s = 0; ps.forEach(function (p, i) { p.split('').forEach(function (c, j) { if (c === '□') s += +('' + ns[i])[j] }) }); return s }
  function rng(p) { var a = [], i; for (i = Math.pow(10, p.length - 1); i < Math.pow(10, p.length); i++) if (mat(p, i)) a.push(i); return a }
  ;['jin', 'jian', 'san'].forEach(function (v) {
    each('shushimi2', v, function (q) {
      eqOK(q, '黄金三角')
      var g = vsRead(q.stemHTML), op = g.map(function (r) { return /^[+−]/.test(r) ? r[0] : '' }), p = g.map(function (r) { return r.replace(/^[+−]/, '') }), sols = []
      if (g.length === 5) {
        rng(p[2]).forEach(function (c) { var A = [], B = []; rng(p[0]).forEach(function (a) { if (mat(p[1], c - a)) A.push(a) }); rng(p[3]).forEach(function (b) { if (c - b > 0 && mat(p[4], c - b)) B.push(b) }); A.forEach(function (a) { B.forEach(function (b) { sols.push([a, c - a, c, b, c - b]) }) }) })
      } else if (g.length === 4) { rng(p[0]).forEach(function (a) { rng(p[1]).forEach(function (b) { rng(p[2]).forEach(function (c) { if (mat(p[3], a + b + c)) sols.push([a, b, c, a + b + c]) }) }) }) }
      else rng(p[0]).forEach(function (a) { rng(p[1]).forEach(function (b) { var c = op[1] === '−' ? a - b : a + b; if (c > 0 && mat(p[2], c)) sols.push([a, b, c]) }) })
      if (sols.length !== 1) { bad('黄金三角 有 ' + sols.length + ' 种填法 ' + q.key); return }
      if (box(p, sols[0]) !== q.answer) bad('黄金三角 ' + q.key + q.answer + ' 应 ' + box(p, sols[0]))
      if (vsRead(q.diagramHTML).map(function (r) { return +r.replace(/^[+−]/, '') }).join() !== sols[0].join()) bad('黄金三角 解析图不对 ' + q.key)
      if ((g.join('').match(/□/g) || []).length !== nums(q.stem)[0]) bad('黄金三角 方框个数不对 ' + q.key)
    })
  })
}

/* 三上 11 乘除法竖式谜：竖式读回来，不管出题时的想法，全部枚举 */
function checkChengchumi() {
  function mat(p, n) { return new RegExp('^' + p.replace(/□/g, '\\d') + '$').test('' + n) }
  function rng(p) { var a = [], i; for (i = p.length > 1 ? Math.pow(10, p.length - 1) : 0; i < Math.pow(10, p.length); i++) if (mat(p, i)) a.push(i); return a }
  function box(ps, ns) { var s = 0; ps.forEach(function (p, i) { p.split('').forEach(function (c, j) { if (c === '□') s += +('' + ns[i])[j] }) }); return s }
  function see(q, ps, sols, dia) {
    if (sols.length !== 1) { bad('乘除竖式谜 有 ' + sols.length + ' 种填法 ' + q.key); return }
    if (box(ps, sols[0]) !== q.answer) bad('乘除竖式谜 ' + q.key + q.answer + ' 应 ' + box(ps, sols[0]))
    if (dia && vsRead(q.diagramHTML).map(function (r) { return r.replace('×', '') }).join() !== dia(sols[0]).join()) bad('乘除竖式谜 解析图不对 ' + q.key)
    if ((ps.join('').match(/□/g) || []).length !== nums(q.stem)[0]) bad('乘除竖式谜 方框个数不对 ' + q.key)
  }
  function id(x) { return x }
  each('chengchumi', 'mo', function (q) {
    eqOK(q, '乘除竖式谜')
    var p = vsRead(q.stemHTML).map(function (r) { return r.replace('×', '') }), S = []
    rng(p[0]).forEach(function (a) { rng(p[1]).forEach(function (b) { if (mat(p[2], a * b)) S.push([a, b, a * b]) }) })
    see(q, p, S, id)
  })
  each('chengchumi', 'hang', function (q) {
    eqOK(q, '乘除竖式谜')
    var p = vsRead(q.stemHTML).map(function (r) { return r.replace('×', '') }), S = []
    rng(p[0]).forEach(function (a) { rng(p[1]).forEach(function (b) { var x = a * (b % 10), y = a * Math.floor(b / 10); if (mat(p[2], x) && mat(p[3], y) && mat(p[4], a * b)) S.push([a, b, x, y, a * b]) }) })
    see(q, p, S, id)
  })
  each('chengchumi', 'chu', function (q) {
    eqOK({ stem: q.stem, solution: q.solution.filter(function (x) { return !/□/.test(x.text) }) }, '乘除竖式谜')
    var t = q.key.split(':')[1], w = nums(q.stem), S = [], p, i
    if (t === 'yu') { for (i = w[1] + 1; i < (w[1] > 9 ? 100 : 10); i++) S.push(i * w[0] + w[1]); if (S.length !== 1 || S[0] !== q.answer) bad('乘除竖式谜 余数 ' + q.stem + q.answer); return }
    if (t === 'heng') {
      var m = /　(\S+) ÷ (\d) = ([\d□]+)(?:……(\d))?$/.exec(q.stem); p = [m[1], m[3]]
      rng(p[1]).forEach(function (x) { var n = x * m[2] + +(m[4] || 0); if (mat(p[0], n)) S.push([n, x]) })
      see(q, p, S); return
    }
    var g = vsRead(q.stemHTML); p = [g[0], g[1][0], g[1].slice(1)].concat(g.slice(2))
    rng(p[2]).forEach(function (n) { rng(p[1]).forEach(function (d) {
      if (d < 1) return
      var z = dmZ(n, d); if (!mat(p[0], z[0]) || !mat(p[6], z[1])) return
      var h = Math.floor(z[0] / 10) * d, mid = n - h * 10, u = z[0] % 10 * d
      if (u && h && Math.floor(n / 100) < d && mat(p[3], h) && mat(p[4], mid) && mat(p[5], u)) S.push([z[0], d, n, h, mid, u, z[1]])
    }) })
    see(q, p, S, function (s) { return [s[0], '' + s[1] + s[2]].concat(s.slice(3)) })
  })
}

/* 三上 12 汉字和字母数字谜：竖式读回来，从个位起一个字一个字试遍，必须只有一种 */
function checkZimumi() {
  var memo = {}
  function solve(rows, sum, mul) { /* rows、sum 是字串；数字照原样 */
    var key = rows.join() + '=' + sum + '*' + mul; if (memo[key]) return memo[key]
    var all = rows.concat(sum), L = Math.max.apply(null, all.map(function (r) { return r.length })), order = [], need = [], S = [], m = {}
    for (var i = 0; i < L; i++) { all.forEach(function (r) { var c = r[r.length - 1 - i]; if (c && !/\d/.test(c) && order.indexOf(c) < 0) order.push(c) }); need.push(order.length) }
    function low(r, k) { return +r.slice(-k).replace(/\D/g, function (c) { return m[c] }) }
    function ok(k) { var t = 0; rows.forEach(function (r) { t += low(r, k) }); return (t * mul - low(sum, k)) % Math.pow(10, k) === 0 }
    ;(function rec(j) {
      for (var k = 0; k < L; k++) if (need[k] === j && !ok(k + 1)) return
      if (j === order.length) { var t = 0; rows.forEach(function (r) { t += low(r, 9) }); if (t * mul === low(sum, 9)) S.push(Object.assign({}, m)); return }
      for (var d = 0; d < 10; d++) {
        if (order.slice(0, j).some(function (c) { return m[c] === d })) continue
        if (d === 0 && all.some(function (r) { return r[0] === order[j] && r.length > 0 })) continue
        m[order[j]] = d; rec(j + 1)
      }
    })(0)
    return (memo[key] = S)
  }
  function go(q) {
    var g = vsRead(q.stemHTML), mul = 1, sum = g.pop()
    if (g[g.length - 1][0] === '×') mul = +g.pop().slice(1)
    g = g.map(function (r) { return r.replace('+', '') })
    var S = solve(g, sum, mul), w = /(?:「(.+)」|([A-K]+)) ?代表的(.)位数/.exec(q.stem), ask = w[1] || w[2]
    if (S.length !== 1) { bad('字谜 有 ' + S.length + ' 种 ' + q.key); return }
    function p(r) { return r.replace(/[^\d×+]/g, function (c) { return S[0][c] }) }
    if (+p(ask) !== q.answer || '零一两三四'[ask.length] !== w[3]) bad('字谜 ' + q.key + q.answer)
    if (vsRead(q.diagramHTML).join() !== vsRead(q.stemHTML).map(p).join()) bad('字谜 解析图 ' + q.key)
    /* 解析里最后定下来的每个字母都要对 */
    eqOK(q, '字谜')
    q.solution.forEach(function (x) { if (/✓/.test(x.text) || (x.tag === '往下推')) (x.text.match(/[A-K] = \d/g) || []).forEach(function (t) { if (S[0][t[0]] !== +t[4]) bad('字谜 解析推错 ' + q.key + x.text) }) })
  }
  each('zimumi', 'jie', go); each('zimumi', 'zm', go); each('zimumi', 'cheng', go)
}

/* 三上 13 归一和归总：只从题干里的数，一天一天做过去数出来 */
function checkGuiyi() {
  function days(tot, per) { var d = 0; while (tot > 0) { tot -= per; d++ } return tot === 0 ? d : NaN }
  function one(tot, n) { var x = 0; while (x * n < tot) x++; return x * n === tot ? x : NaN }
  function sum(per, n) { var t = 0; while (n-- > 0) t += per; return t }
  function go(q) {
    eqOK(q, '归一归总')
    var w = nums(q.stem), t = q.theme, r, o
    if (t === 'shun') r = sum(one(w[1], w[0]), w[2])
    else if (t === 'dao') r = days(w[2], one(w[1], w[0]))
    else if (t === 'zai') r = w[1] + sum(one(w[1], w[0]), w[2])
    else if (t === 'hai') r = days(w[0] - w[2], one(w[2], w[1]))
    else if (t === 'duo' && q.variant === 'yi') r = sum(one(w[1], w[0]), w[2]) - w[1]
    else {
      o = sum(w[0], w[1])
      if (t === 'ge') r = one(o, w[2])
      else if (t === 'tian') r = days(o, w[2])
      else if (t === 'duo') r = days(o, w[0] + w[2])
      else if (t === 'bei') r = days(o - sum(w[0], w[2]), w[0] + w[3])
      else if (t === 'fen2') { r = o + w[2]; while (r >= w[0] + w[3]) r -= w[0] + w[3]; if (!r) r = NaN }
      else if (t === 'zao') r = one(o, w[1] - w[2]) - w[0]
      else if (t === 'wan') r = w[0] - one(o, w[1] + w[2])
      else if (t === 'qian') r = w[1] - days(o, /比原计划多/.test(q.stem) ? w[0] + w[2] : w[2])
      else if (t === 'yong') r = days(o, w[0] - w[2]) - w[1]
    }
    if (r !== q.answer || !(r > 0)) bad('归一归总 ' + t + ' ' + q.stem + q.answer + ' 应 ' + r)
  }
  each('guiyi', 'yi', go); each('guiyi', 'zong', go); each('guiyi', 'ti', go)
}

/* 三上 14 双归一：从题干的数，一天一天地干，看哪天干完 */
function checkGuiyi2() {
  function find(f) { for (var i = 1; i < 400; i++) if (f(i)) return i; return NaN }
  function go(q) {
    eqOK(q, '双归一')
    var w = nums(q.stem), t = q.theme, v = q.variant, r, tot = w[0] * w[1], e
    if (v === 'ci') {
      e = find(function (i) { return i * w[0] * w[1] === w[2] })
      if (t === 'yi') r = e
      else if (t === 'shun') r = e * w[3] * w[4]
      else if (t === 'ren') r = find(function (i) { return i * w[3] * e === w[4] })
      else if (t === 'jiaren') r = find(function (i) { return (i + w[0]) * w[3] * e === w[4] })
      else if (t === 'shi') r = find(function (i) { return i * w[3] * e === w[4] })
      else if (t === 'jiashi') r = find(function (i) { return i * (w[0] + w[3]) * e === w[4] })
    } else if (t === 'ren' || t === 'tian') r = find(function (i) { return i * w[2] === tot })
    else if (t === 'san') r = find(function (i) { return i * w[3] * w[4] === tot * w[2] })
    else if (t === 'qian') r = w[1] - find(function (i) { return i * (w[0] + w[2]) === tot })
    else if (t === 'qian2') r = find(function (i) { return (w[0] + i) * (w[1] - w[2]) === tot })
    else if (t === 'zhong2') r = find(function (i) { return w[0] * w[2] + (w[0] + i) * w[3] === tot })
    else r = find(function (i) { return w[0] * w[2] + (t === 'zou' ? w[0] - w[3] : w[0] + w[3]) * i === tot })
    if (r !== q.answer) bad('双归一 ' + t + ' ' + q.stem + q.answer + ' 应 ' + r)
  }
  each('guiyi2', 'ci', go); each('guiyi2', 'fen', go); each('guiyi2', 'jia', go)
}

/* 三上 15 平均数：把答案放回题里，重新加一遍 */
function checkPingjun() {
  function add(a) { return a.reduce(function (x, y) { return x + y }, 0) }
  function go(q) {
    eqOK(q, '平均数')
    var w = nums(q.stem), t = q.theme, a = q.answer, ok, n, l
    if (t === 'shu') { l = w.slice(1); ok = l.length === w[0] && add(l) === a * l.length }
    else if (t === 'gong') { n = /三人一共/.test(q.stem) ? 3 : /两人一共/.test(q.stem) ? 2 : NaN; ok = add(w) === a * (w.length - 1 + n) && (q.stem.match(/[甲乙丙丁戊己]/g) || []).length === w.length - 1 + n }
    else if (t === 'zu') ok = w[0] * w[1] + w[2] * w[3] === a * (w[0] + w[2])
    else if (t === 'tang') { var m = 0, k = 0; for (var i = 0; i < w.length; i += 2) { m += w[i] * w[i + 1]; k += w[i] } ok = m === a * k }
    else if (t === 'ji') { l = w.slice(1); ok = l.length === w[0] && add(l) === a * l.length }
    else if (t === 'yi') { l = w.slice(3); ok = l.length === w[0] - 1 && w[2] === w[0] - 1 && add(l) + a === w[0] * w[1] }
    else if (t === 'kao') { l = w.slice(3); ok = l.length === w[0] - 1 && w[2] === w[0] - 1 && add(l) + a === w[0] * w[1] && a <= 100 && l.every(function (x) { return x <= 100 }) }
    else if (t === 'duan') ok = w[2] + w[4] === w[0] && w[2] * w[3] + w[4] * a === w[0] * w[1]
    else { /* 连着的数：从 1 起一个一个试 */
      var st = /自然数/.test(q.stem) ? 1 : 2, c = []
      for (var f = 1; f < 400; f++) { var s = 0; for (var j = 0; j < w[0]; j++) s += f + j * st; if (s === w[1] && (st === 1 || f % 2 === (/单数/.test(q.stem) ? 1 : 0))) c.push(/最大/.test(q.stem) ? f + (w[0] - 1) * st : f) }
      ok = c.length === 1 && c[0] === a
    }
    if (!ok) bad('平均数 ' + t + ' ' + q.stem + a)
  }
  ;['zong', 'ji', 'que', 'lian'].forEach(function (v) { each('pingjun', v, go) })
}

/* 三上 16 平均数变一变：把答案放回去，按「总数 ÷ 份数」重新核对 */
function checkPingjun2() {
  function go(q) {
    eqOK(q, '平均数变')
    var w = nums(q.stem), t = q.theme, x = q.answer, up, ok, b
    if (t === 'ke') { up = /提高/.test(q.stem); ok = w[0] * w[1] + x === (w[0] + 1) * (w[1] + (up ? w[2] : -w[2])) && x <= 100 }
    else if (t === 'xin' && q.variant === 'jia') ok = w[0] * w[1] + w[3] === (w[0] + 1) * x && w[2] === 1
    else if (t === 'yao') ok = w[0] * w[1] + x === w[2] * w[3] && w[2] === w[0] + 1 && w[4] === w[2] && x <= 100
    else if (t === 'jici') ok = (x - 1) * w[0] + w[1] === x * w[2] && x > 2
    else if (t === 'ai') { up = /高 \d+ 厘米。这/.test(q.stem); b = x + (up ? -w[4] : w[4]); ok = w[0] * w[1] + x === b * w[3] && w[3] === w[0] + 1 }
    else if (t === 'xin') ok = w[0] * w[1] - w[2] + w[3] === w[0] * x
    else if (t === 'yuan') ok = w[0] * w[1] - x + w[2] === w[0] * w[3]
    else if (t === 'cuo') ok = w[0] * x - w[1] + w[2] === w[0] * w[3]
    else if (t === 'jige') ok = (w[1] - w[0]) * (/平均分多/.test(q.stem) ? 1 : -1) === w[2] * x
    else if (t === 'he') ok = w[1] + w[3] === w[0] && w[1] * w[2] + w[3] * w[4] === w[0] * x
    else if (t === 'zhong') ok = w[2] + w[4] === w[0] + 1 && w[6] === w[2] && w[2] * w[3] + w[4] * w[5] - x === w[0] * w[1]
    else if (t === 'hou') ok = w[2] + w[6] === w[0] + 1 && w[4] === w[2] && w[7] === w[2] && w[2] * w[3] + w[6] * x - w[5] === w[0] * w[1]
    else if (t === 'quan') ok = w[1] + w[3] === w[0] + 1 && w[5] === w[1] && w[1] * w[2] + w[3] * w[4] - w[6] === w[0] * x
    if (!ok) bad('平均数变 ' + t + ' ' + q.stem + x)
  }
  ;['jia', 'gai', 'die'].forEach(function (v) { each('pingjun2', v, go) })
}

/* 三上 17 平均数（进阶）：把答案放回去按总分核对；两两平均的倒着试出原来的数 */
function checkPingjunjj() {
  function add(a) { return a.reduce(function (x, y) { return x + y }, 0) }
  function go(q) {
    eqOK(q, '平均数进阶')
    var w = nums(q.stem), t = q.theme, x = q.answer, ok, i, l
    if (t === 'fen') ok = w[0] * w[1] + w[2] * x === (w[0] + w[2]) * w[3]
    else if (t === 'ren') ok = w[0] * w[1] + x * w[2] === (w[0] + x) * w[3]
    else if (t === 'ren2') ok = w[0] * w[2] === w[1] * x
    else if (t === 'nan') ok = w[0] * w[1] === x * (w[0] + w[2])
    else if (t === 'gong') { l = []; for (i = 1; i < w[0]; i++) if (i * w[1] === (w[0] - i) * w[2]) l.push(i); ok = l.length === 1 && l[0] === x }
    else if (t === 'gao') ok = w[1] * x + w[2] * (x - w[3]) === (w[1] + w[2]) * w[0]
    else if (t === 'san') { l = [w[0] + w[2] - w[1], w[0] + w[1] - w[2], w[1] + w[2] - w[0]]; ok = l['甲乙丙'.indexOf(q.stem[q.stem.length - 5])] === x }
    else if (t === 'liu') { /* 六个平均数里最小两个、最大两个能定出四个数，再配一遍 */
      ok = w.length === 6 && [w[2], w[3]].some(function (e) { /* a+b、a+c 最小，b+c 是第三或第四 */
        var A = w[0] + w[1] - e, B = 2 * w[0] - A, C = 2 * w[1] - A, D = 2 * w[5] - C, s = [A + B, A + C, A + D, B + C, B + D, C + D].map(function (z) { return z / 2 }).sort(function (p, r) { return p - r })
        return s.join() === w.join() && A + B + C + D === x
      })
    } else if (t === 'qu3') { l = w.slice(-4); var T = add(l); var v = l.map(function (z) { return T - 3 * z }); ok = (/最大/.test(q.stem) ? Math.max.apply(null, v) : Math.min.apply(null, v)) === x && l.every(function (z, j) { return z * 3 === add(v) - v[j] }) }
    else if (t === 'cha') ok = x === (w[2] - w[1]) * (w[0] - 1)
    else if (t === 'zuida') ok = w[0] * w[1] - x === (w[0] - 1) * w[2] && x > w[1]
    else if (t === 'yiren') ok = x + w[0] * w[3] === (w[0] + 1) * w[1] && w[2] === w[0]
    else if (t === 'jiren') ok = w[0] + x * w[2] === (x + 1) * w[1]
    else if (t === 'pingwei') ok = w[1] * (w[0] - 2) + x === w[2] * (w[0] - 1) && (/最高分是多少/.test(q.stem) ? x > w[1] : x < w[1]) && x <= 100
    else if (t === 'erren') ok = w[0] * w[1] - x === (w[0] - 2) * w[3]
    if (!ok) bad('平均数进阶 ' + t + ' ' + q.stem + x)
  }
  ;['bu', 'liang', 'qu'].forEach(function (v) { each('pingjunjj', v, go) })
}

/* 三上 18 变倍：从题干的数一个一个试，只能有一个答案 */
function checkBianbei() {
  function go(q) {
    eqOK(q, '变倍')
    var w = nums(q.stem), t = q.theme, S = [], i, b, up
    for (i = 1; i < 700; i++) {
      var ok = false
      if (t === 'jian') ok = w[1] - i > 0 && w[0] - i === (w[1] - i) * w[2]
      else if (t === 'jia') ok = w[0] + i === (w[1] + i) * w[2]
      else if (t === 'an') ok = i > w[0] && i + w[1] === (i - w[0]) * w[2]
      else if (t === 'duo') ok = i > w[0] && i + w[1] === (i - w[0]) * (w[2] + 1)
      else if (t === 'tian') ok = w[1] - w[2] * i > 0 && w[0] - w[2] * i === (w[1] - w[2] * i) * w[3]
      else if (t === 'gei') ok = w[1] - i > 0 && w[0] + i === (w[1] - i) * w[2]
      else if (t === 'huan') ok = w[0] - i > 0 && w[1] + i === (w[0] - i) * w[2]
      else if (t === 'laihui') ok = i > w[1] && i + 2 * w[0] + w[1] === (i - w[1]) * w[2]
      else if (t === 'tian2') { b = w[1] + (w[2] - w[3]) * i; ok = b > 0 && w[0] + (w[3] - w[2]) * i === b * w[4] }
      else { /* 前后两次倍数：i 当小的那个试 */
        var k2 = /一样多/.test(q.stem) ? 1 : w[2]
        if (t === 'cha2') { up = /又各|再各/.test(q.stem) ? 1 : -1; b = i + up * w[1]; ok = b > 0 && i * w[0] + up * w[1] === b * k2 }
        else { up = q.stem.split('给')[0].split('，').pop() === q.stem.split('的')[0] ? 1 : -1; b = i + up * w[1]; ok = b > 0 && i * w[0] - up * w[1] === b * k2 }
        if (ok) { var big = q.stem.split('原来').pop().indexOf(q.stem.split('是')[0].split('的')[0]) === 0; S.push(big ? i * w[0] : i) }
        continue
      }
      if (ok) S.push(i)
    }
    if (S.length !== 1 || S[0] !== q.answer) bad('变倍 ' + t + ' ' + q.stem + q.answer + ' 应 ' + S)
  }
  ;['cha', 'he', 'bian'].forEach(function (v) { each('bianbei', v, go) })
}

/* 三上 19 和差倍（进阶）：一个数一个数试，只能有一个答案 */
function checkBianbeijj() {
  function go(q) {
    eqOK(q, '和差倍进阶')
    var w = nums(q.stem), t = q.theme, S = [], i, j, m
    function pick(v, names) { return v[names.indexOf(/。([^。]+?)(?:原来)?是多少/.exec(q.stem)[1])] }
    var J = ['甲', '乙', '丙', '丁']
    if (t === 'kuai') for (i = 1; i < w[0]; i++) { var b = i + w[2], a = i + b + w[1]; if (a + b + i === w[0]) S.push(pick([a, b, i], J)) }
    if (t === 'ban') for (i = 2; i < 200; i++) if ((w[0] - i) + (w[1] - i) === i + w[2]) S.push(w[0] + w[1] - i)
    if (t === 'dui') for (i = w[0] + 1; i < 400; i++) if (i * w[1] - (i - w[0]) === w[2]) S.push(pick([i, i - w[0], i * w[1]], J))
    if (t === 'yang') for (i = 1; i < 800; i++) {
      if (i % w[3] || i <= w[1]) continue
      var v = [i - w[1], i + w[2], i / w[3]]; if (/丁/.test(q.stem)) v.push(i * w[4])
      if (v.reduce(function (x, y) { return x + y }, 0) === w[0]) S.push(pick(v, J))
    }
    if (t === 'jia') { m = w.length === 5 ? w[1] : 0; var z = w.slice(-3); for (i = 1; i < 200; i++) if (z[1] * i * w[0] + m - z[0] * i === z[2]) S.push(/多少(天|次)/.test(q.stem) ? i : q.stem.split('原来有多少')[1].slice(1, 3) === q.stem.split('是')[1].slice(0, 2) ? z[1] * i : z[1] * i * w[0] + m) }
    if (/^(he|cha|si)$/.test(t)) for (i = w[1] + 1; i < 400; i++) { j = i * w[0] + w[1]; if ((t === 'he' ? i + j : t === 'cha' ? j - i : i + j + w[0] + w[1]) === w[2]) S.push(pick([j, i], ['被除数', '除数'])) }
    if (t === 'jian') for (i = 1; i < 400; i++) if (2 * (i + i * w[1]) === w[0]) S.push(pick([i + i * w[1], i * w[1], i], ['被减数', '减数', '差']))
    if (t === 'ling') for (i = 1; i < 400; i++) if ((/和乙数的和/.test(q.stem) ? 11 : 9) * i === w[2]) S.push(pick([10 * i, i], ['甲数', '乙数']))
    if (S.length !== 1 || S[0] !== q.answer) bad('和差倍进阶 ' + t + ' ' + q.stem + q.answer + ' 应 ' + S)
  }
  ;['zheng', 'yang', 'jia', 'shang'].forEach(function (v) { each('bianbeijj', v, go) })
}

/* 三上 20 分组法：两样各从 1 只起试遍，只能有一种 */
function checkJitu3() {
  var LEG = { 鸡: 2, 兔: 4, 鹤: 2, 龟: 4, 自行车: 2, 三轮车: 3, 小汽车: 4, 蜻蜓: 6, 蜘蛛: 8 }
  function go(q) {
    eqOK(q, '分组法')
    var w = nums(q.stem), t = q.theme, nm = /一些(.+?)和(.+?)，/.exec(q.stem).slice(1), S = [], a, b
    var big = /，([^，]+?)(?:比|的只数是|的辆数是|的腿数是)/.exec(q.stem.replace(/一共 \d+ 只。/, '')), more = q.stem.indexOf(nm[0] + '比') > 0 || q.stem.indexOf(nm[0] + '的') > 0 && q.stem.indexOf(nm[0] + '的') < (q.stem.indexOf(nm[1] + '的') + 1 || 1e9)
    var x = LEG[nm[0]], y = LEG[nm[1]], sg = /倍少/.test(q.stem) ? -1 : 1, off = /倍[多少]/.test(q.stem)
    for (a = 1; a < 220; a++) for (b = 1; b < 220; b++) {
      var B = more ? a : b, m = more ? b : a, la = a * x, lb = b * y, ok
      if (q.variant === 'cha') ok = B - m === w[0] && (t === 'duo' ? la + lb === w[1] : (more ? la - lb : lb - la) === w[1])
      else if (t === 'jiao') ok = a + b === w[0] && la === lb * w[1] + (off ? sg * w[2] : 0)
      else ok = B === m * w[0] + (off ? sg * w[1] : 0) && la + lb === w[w.length - 1]
      if (ok) S.push(/一共有多少/.test(q.stem) ? a + b : q.stem.split('。')[q.stem.split('。').length - 1].indexOf(nm[0]) === 0 ? a : b)
    }
    if (S.length !== 1 || S[0] !== q.answer) bad('分组法 ' + t + ' ' + q.stem + q.answer + ' 应 ' + S)
  }
  each('jitu3', 'cha', go); each('jitu3', 'bei', go)
}

/* 三上 21 鸡兔同笼（进阶）：每种从 0 起试遍，只能有一种 */
function checkJitujj() {
  function go(q) {
    eqOK(q, '鸡兔进阶')
    var w = nums(q.stem), t = q.theme, S = [], a, b, c, last = q.stem.replace(/？$/, '').split('。').pop()
    if (t === 'jt') { for (a = 0; a < 80; a++) for (b = 0; b < 80; b++) if (2 * a + 4 * b === w[0] && 4 * a + 2 * b === w[1]) S.push(/一共/.test(last) ? a + b : /^鸡/.test(last) ? a : b) }
    else if (t === 'jia') { for (a = 0; a < 80; a++) for (b = 0; b < 80; b++) if (w[0] * a + w[1] * b === w[2] && w[1] * a + w[0] * b === w[3]) S.push(last.slice(-2) === q.stem.split('每')[0].slice(-2) ? a : b) }
    else if (t === 'tu' || t === 'ji') { for (a = 0; a <= w[0]; a++) { b = w[0] - a; if ((t === 'tu' ? 4 * b - 2 * a : 2 * a - 4 * b) === w[1]) S.push(/^鸡/.test(last) ? a : b) } }
    else if (t === 'fen') { for (a = 0; a <= w[2]; a++) if (a * w[0] - (w[2] - a) * w[1] === w[3]) S.push(a) }
    else if (t === 'deng') { for (a = 0; 2 * a <= w[3]; a++) if (a * (w[0] + w[1]) + (w[3] - 2 * a) * w[2] === w[4]) S.push(last.slice(-2) === q.stem.split('每')[0].slice(-2) ? a : w[3] - 2 * a) }
    else {
      var z = w.slice(-3), P = t === 'chong' ? [[8, 0], [6, 2], [6, 1]] : [[2, 0], [4, 1], [4, 2]], nm = t === 'chong' ? ['蜘蛛', '蜻蜓', '蝉'] : ['孔雀', '犀牛', '羚羊']
      for (a = 0; a <= z[0]; a++) for (b = 0; a + b <= z[0]; b++) { c = z[0] - a - b; if (a * P[0][0] + b * P[1][0] + c * P[2][0] === z[1] && a * P[0][1] + b * P[1][1] + c * P[2][1] === z[2]) S.push([a, b, c][nm.findIndex(function (x) { return last.indexOf(x) === 0 })]) }
    }
    if (S.length !== 1 || S[0] !== q.answer) bad('鸡兔进阶 ' + t + ' ' + q.stem + q.answer + ' 应 ' + S)
  }
  ;['huan', 'cha', 'san'].forEach(function (v) { each('jitujj', v, go) })
}

/* 三上 22 盈亏问题：份数从 1 试到 300，两次分法算出来的总数要一样，只能有一种 */
function checkYingkui2() {
  function go(q) {
    eqOK(q, '盈亏二')
    var m = q.stem.split('；'), S = [], n, pay = q.theme === 'qian'
    function tot(t, n) {
      var w = nums(t), x
      if (/没分到|空着|没人坐/.test(t)) return w[1] >= n ? NaN : w[0] * (n - w[1])
      if (/再添/.test(t)) return w[0] * (n + w[1])
      x = /，多 /.test(t) ? w[1] : /，少 /.test(t) ? -w[1] : NaN
      return w[0] * n + (pay ? -x : x)
    }
    for (n = 1; n < 300; n++) { var a = tot(m[0], n), b = tot(m[1], n); if (a > 0 && a === b) S.push(/一共有多少|多少元/.test(q.stem) ? a : n) }
    if (S.length !== 1 || S[0] !== q.answer) bad('盈亏二 ' + q.stem + q.answer + ' 应 ' + S)
  }
  ;['yi', 'tong', 'huan'].forEach(function (v) { each('yingkui2', v, go) })
}

/* 三上 23 盈亏问题（进阶）：人数（井深）从 1 试起，两次分法的总数要一样，只能有一种 */
function checkYingkuijj() {
  function sg(t) { var m = t.match(/(多|少|差|多出) (\d+)/); return m ? (/多/.test(m[1]) ? 1 : -1) * m[2] : 0 }
  function go(q) {
    eqOK(q, '盈亏进阶')
    var t = q.stem, m = t.split('；'), a = nums(m[0]), b = nums(m[1] || ''), S = [], n, v = q.key.split(':')[0], x, y, T
    for (n = 1; n < 400; n++) {
      if (/xiao|da/.test(q.theme)) { x = a[0] * n + sg(m[0]); y = b[0] * b[1] + (n - b[0]) * b[2] + sg(m[1]); if (n > b[0] && x === y && x > 0) S.push(/一共/.test(t) ? x : n) }
      else if (v === 'zu' || q.theme === 'zu') { if (n % a[0] || n % b[0]) continue; x = n / a[0] * a[1] + sg(m[0]); y = n / b[0] * b[1] + sg(m[1].split('。')[0]); if (x === y) S.push(/一共/.test(t) ? x : n) }
      else if (/^(bei|duo)$/.test(q.theme)) {
        var p = t.split('。'), r = nums(p[0]), g = p[1].split('，'), h = nums(g[0])
        T = h[0] * n + sg(g[1]); y = h[1] * n + sg(g[2]); if (y === T * r[0] + (r[1] || 0)) S.push(/多少个小朋友/.test(t) ? n : T)
      } else {
        x = /对折/.test(m[0]) ? 2 : +m[0].match(/(\d+) 股/)[1]; y = +m[1].match(/(\d+) 股/)[1]
        T = x * (n + sg(m[0])); if (T === y * (n + sg(m[1])) && T > 0) S.push(/绳子长多少/.test(t) ? T : n)
      }
    }
    if (S.length !== 1 || S[0] !== q.answer) bad('盈亏进阶 ' + t + q.answer + ' 应 ' + S)
  }
  ;['bu', 'zu', 'bei', 'jing'].forEach(function (v) { each('yingkuijj', v, go) })
}

/* 三上 24 算式找规律：用大整数老老实实算一遍，图里每一行也都算 */
function checkSuanshigl() {
  function val(e) { /* 只有 × + −，先乘后加减 */
    var t = e.replace(/−/g, '+ -').split('+').map(function (p) { var m = 1n, neg = /-/.test(p); p.replace('-', '').split('×').forEach(function (x) { m *= BigInt(x.trim()) }); return neg ? -m : m })
    return t.reduce(function (a, b) { return a + b }, 0n)
  }
  function go(q) {
    eqOK(q, '算式规律')
    var L = ((q.stemHTML || '').replace(/<\/?tspan[^>]*>/g, '').match(/<text[^>]*>([^<]*)</g) || []).map(function (x) { return x.replace(/.*>([^<]*)</, '$1') }), a = String(q.answer), want
    if (/^已知/.test(q.stem)) { L.push(q.stem.match(/已知 ([^。]+)。/)[1]); var e = q.stem.split('　')[1]; L.push(/=$/.test(e.trim()) ? e.trim() + ' ?' : e) }
    L.forEach(function (x) {
      if (x === '……') return
      var p = x.replace(/□/g, a).replace('?', a).split('=')
      if (val(p[0]) !== BigInt(p[1].trim())) bad('算式规律 不相等 ' + x + ' ' + a)
    })
    var seen = {}; L.forEach(function (x) { var k = x.replace(/□/g, a).replace('?', a); if (x !== '……' && seen[k]) bad('算式规律 答案露在上面 ' + x); seen[k] = 1 })
    var m = q.stem.match(/再想：([0-9 ×+]+) 的得数(里有几个 (\d)|是几位数|，每)/)
    if (m) { want = String(val(m[1])); want = m[3] ? want.split(m[3]).length - 1 : /位数/.test(m[2]) ? want.length : want.split('').reduce(function (x, y) { return x + +y }, 0) ; if (want !== q.answer) bad('算式规律 ' + q.stem + a + ' 应 ' + want) }
    else if (!/[?□]/.test(L.join(''))) bad('算式规律 没查到 ' + q.stem)
    if (q.answer > 9007199254740991) bad('算式规律 数太大 ' + a)
  }
  ;['ta', 'kan', 'que', 'zhuan'].forEach(function (v) { each('suanshigl', v, go) })
}

/* 三上 25 跨月和跨年：用电脑自己的日历重算 */
function checkZhouqi3() {
  var W = '日一二三四五六', DAY = 86400000
  function D(y, m, d) { return new Date(Date.UTC(y, m - 1, d)) }
  function go(q) {
    eqOK(q, '跨月跨年')
    var t = q.stem, m, a, b, w
    if (q.variant === 'tian') {
      m = t.match(/今天是 (\d+) 年 (\d+) 月 (\d+) 日/); a = D(+m[1], +m[2], +m[3])
      if (q.theme === 'guo') { b = new Date(+a + DAY * +t.match(/再过 (\d+) 天/)[1]); w = b.getUTCMonth() + 1 + ' 月 ' + b.getUTCDate() + ' 日' }
      else {
        var e = t.match(/（(\d+) 月 (\d+) 日）/), y = +m[1] + (/第二年/.test(t) ? 1 : 0); b = D(y, +e[1], +e[2])
        w = Math.round((b - a) / DAY); if (w <= 0 || w > 366) bad('跨月跨年 先后反了 ' + t)
        if (q.theme === 'xing') { if (W[a.getUTCDay()] !== t.match(/星期(.)。/)[1]) bad('跨月跨年 题里星期不对 ' + t); w = '星期' + W[b.getUTCDay()] }
      }
    } else {
      m = t.match(/^(\d+) 年 (\d+) 月 (\d+) 日是星期(.)，(?:(\d+) 年 |这一年的 )(\d+) 月 (\d+) 日是星期几？$/)
      if (!m) return bad('跨月跨年 读不懂 ' + t)
      a = D(+m[1], +m[2], +m[3]); b = D(+(m[5] || m[1]), +m[6], +m[7])
      if (W[a.getUTCDay()] !== m[4]) bad('跨月跨年 题里星期不对 ' + t)
      w = '星期' + W[b.getUTCDay()]
    }
    if (w !== q.answer) bad('跨月跨年 ' + t + q.answer + ' 应 ' + w)
  }
  ;['yue', 'nian', 'tian'].forEach(function (v) { each('zhouqi3', v, go) })
}

/* 三上 26 找长和宽的关系：图是按比例画的，从图上量出每样多长，再按题里给的那个数换算 */
function checkZhouchang3() {
  function go(q) {
    eqOK(q, '长宽关系')
    var h = q.stemHTML || '', t = q.stem, re = /<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g, m, P = [], w, ans
    while ((m = re.exec(h))) P.push(m.slice(1).map(Number))
    if (!P.length) return bad('长宽关系 没有图 ' + t)
    if (q.variant === 'jian') {
      var k = P[0][2] / nums(t)[0], pt = h.match(/points="([^"]+)"/)[1].split(' ').map(function (p) { return p.split(',').map(Number) }), H = 0, c = 0, i
      if (Math.abs(P[0][3] / k - nums(t)[1]) > 0.1) bad('长宽关系 图的比例不对 ' + t)
      for (i = 1; i < pt.length; i++) { var dx = Math.abs(pt[i][0] - pt[i - 1][0]), dy = Math.abs(pt[i][1] - pt[i - 1][1]); if (dx > 0.05 && dy > 0.05) bad('长宽关系 折线斜了 ' + t); H += dx; c += dx + dy }
      if (Math.abs(pt[0][1] - P[0][1]) > 0.1 || Math.abs(pt[pt.length - 1][1] - P[0][1] - P[0][3]) > 0.1) bad('长宽关系 折线没到边 ' + t)
      H = Math.round(H / k); c = Math.round(c / k); w = nums(t)
      var T = 2 * (w[0] + w[1]) + 2 * c, g = w[2]
      if (q.theme === 'gei' && g !== c || /fan|kuan/.test(q.theme) && g !== T) bad('长宽关系 题里的数和图不合 ' + t)
      ans = q.theme === 'fan' ? c : q.theme === 'kuan' ? H : T
    } else {
      var X = Math.max.apply(null, P.map(function (p) { return p[0] + p[2] })) - 2, Y = Math.max.apply(null, P.map(function (p) { return p[1] + p[3] })) - 2, s0 = Math.min(P[0][2], P[0][3]), l0 = Math.max(P[0][2], P[0][3]), area = 0
      P.forEach(function (p) { area += p[2] * p[3]; if (Math.abs(Math.min(p[2], p[3]) - s0) > 0.05 || Math.abs(Math.max(p[2], p[3]) - l0) > 0.05) bad('长宽关系 小长方形不一样大 ' + t) })
      if (Math.abs(area - X * Y) > area * 0.01) bad('长宽关系 没铺满 ' + t)
      if (P.length !== nums(t)[0]) bad('长宽关系 个数不对 ' + t)
      if (q.variant === 'jie' && Math.abs(X - Y) > 0.1) bad('长宽关系 不是正方形 ' + t)
      var xp = 2 * (s0 + l0), dp = 2 * (X + Y), last = t.split(/[，。]/).filter(function (x) { return /多少/.test(x) })[0], gv = nums(t)[1], bf = t.slice(0, t.lastIndexOf(last))
      var G = /少 \d+ 厘米/.test(t) ? dp - xp : /多 \d+ 厘米/.test(t) ? xp * P.length - dp : /加起来是 \d/.test(bf) ? xp * P.length : /小长方形的宽是/.test(bf) ? s0 : /小长方形的长是/.test(bf) ? l0 : /小长方形的周长是/.test(bf) ? xp : /边长是/.test(bf) ? X : dp
      var A = /加起来/.test(last) ? xp * P.length : /小长方形的周长/.test(last) ? xp : dp
      ans = Math.round(gv * A / G); if (Math.abs(gv * A / G - ans) > 0.3) bad('长宽关系 不是整数 ' + t)
    }
    if (ans !== q.answer) bad('长宽关系 ' + q.theme + ' ' + t + q.answer + ' 应 ' + ans)
  }
  ;['pin', 'jie', 'jian'].forEach(function (v) { each('zhouchang3', v, go) })
}

/* 三上 27 认识面积：格子图用坐标算，比大小把所有整数边试一遍，应用题按条件从小试到大 */
function checkMianji() {
  function go(q) {
    eqOK(q, '面积')
    var t = q.stem, w = nums(t), S = [], a, b, f = q.theme, ans
    if (q.variant === 'shu') {
      var T = 0; (q.stemHTML.match(/<polygon points="([^"]+)"/g) || []).forEach(function (p) {
        var c = p.match(/points="([^"]+)"/)[1].split(' ').map(function (x) { return x.split(',').map(Number) }), s = 0
        c.forEach(function (e, i) { var g = c[(i + 1) % c.length]; s += e[0] * g[1] - e[1] * g[0] }); T += Math.abs(s) / 2
      }); ans = T / 324
    } else if (q.variant === 'huan') {
      var K = { 平方米: 10000, 平方分米: 100, 平方厘米: 1 }, u = q.stem.match(/平方(?:米|分米|厘米)/g)
      if (f === 'da') ans = (w[0] * K[u[0]] + (w[1] || 0) * K[u[1]]) / K[u[u.length - 1]]
      else if (f === 'xiao') ans = w[0] * K[u[0]] / K[u[1]]
      else { var Y = { 米: 100, 分米: 10, 厘米: 1 }, l = t.match(/(\d+) (米|分米|厘米)/g).map(function (x) { return +x.split(' ')[0] * Y[x.split(' ')[1]] }); ans = f === 'hun' ? l[0] * l[1] / K[u[0]] : l[0] * l[1] / l[2] / l[2]; if (f === 'zhuan' && (l[0] % l[2] || l[1] % l[2])) bad('面积 砖铺不满 ' + t) }
    } else {
      for (a = 1; a <= 400; a++) for (b = 1; b <= Math.min(a, 60); b++) {
        var ok = f === 'mian' || f === 'wei' && q.variant === 'suan' ? a === w[0] && b === w[1] : f === 'fang' ? a === b && a === w[0] : f === 'fangzhou' ? a === b && 4 * a === w[0] : f === 'qiu' ? a * b === w[0] && (/宽是 \d/.test(t) ? b : a) === w[1] : f === 'zhou' ? 2 * (a + b) === w[0] && a === w[1] : f === 'qiuzhou' ? a * b === w[0] && b === w[1] : f === 'bei' ? a === b * w[0] && 2 * (a + b) === w[1] : f === 'wei' ? 2 * (a + b) === w[0] && b === w[1] : f === 'da' ? 2 * (a + b) === w[0] : f === 'duan' ? a * b === w[0] : f === 'qiang' ? a + 2 * b === w[0] && b === w[1] : f === 'cha' ? 2 * (a + b) === w[0] : false
        if (ok) S.push([a, b])
      }
      if (f === 'cha') { var m = S.filter(function (e) { return e[1] === w[1] })[0], n = S.filter(function (e) { return /正方形/.test(t) ? e[0] === e[1] : e[1] === w[2] })[0]; ans = n[0] * n[1] - m[0] * m[1] }
      else if (f === 'da') ans = Math.max.apply(null, S.map(function (e) { return e[0] * e[1] }))
      else if (f === 'duan') ans = Math.min.apply(null, S.map(function (e) { return 2 * (e[0] + e[1]) }))
      else { if (S.length !== 1) return bad('面积 ' + t + ' 有 ' + S.length + ' 种'); a = S[0][0]; b = S[0][1]; ans = f === 'wei' && q.variant === 'suan' || f === 'qiuzhou' ? 2 * (a + b) : f === 'qiu' ? (/宽是 \d/.test(t) ? a : b) : a * b }
    }
    if (ans !== q.answer) bad('面积 ' + f + ' ' + t + q.answer + ' 应 ' + ans)
  }
  ;['shu', 'suan', 'bi', 'huan'].forEach(function (v) { each('mianji', v, go) })
}

/* 图里的多边形（board 画的）换回真实长度：[[x, y], …]，fill 一起带上 */
function readPolys(h) {
  var out = [], re = /<polygon data-k="([\d.]+)" points="([^"]+)" fill="([^"]+)"/g, m
  while ((m = re.exec(h))) { var k = +m[1]; out.push({ fill: m[3], p: m[2].split(' ').map(function (t) { var q = t.split(',').map(Number); return [Math.round((q[0] - 20) / k * 10) / 10, Math.round((q[1] - 16) / k * 10) / 10] }) }) }
  return out
}
function shoe(p) { var s = 0; p.forEach(function (e, i) { var g = p[(i + 1) % p.length]; s += e[0] * g[1] - e[1] * g[0] }); return Math.abs(s) / 2 }
/* 图上标的数，每个都要是某条边的真实长短（几条边接起来的「全长」除外） */
function dimsOK(q, tag, more) {
  var P = readPolys(q.stemHTML), L = {}
  P.forEach(function (o) { o.p.forEach(function (e, i) { var g = o.p[(i + 1) % o.p.length]; L[Math.round(Math.abs(e[0] - g[0]) + Math.abs(e[1] - g[1]))] = 1 }) })
  ;(more || []).forEach(function (x) { L[x] = 1 })
  ;(q.stemHTML.match(/class="dim"[^>]*>\d+</g) || []).forEach(function (t) { var n = +t.match(/>(\d+)</)[1]; if (!L[n]) bad(tag + ' 标的数图上没有 ' + n + ' ' + q.key) })
}
/* 三上 28 巧求面积：从图上量出面积再比 */
function checkMianji2() {
  function go(q) {
    eqOK(q, '巧求面积')
    var P = readPolys(q.stemHTML), ans, f = q.theme, w = nums(q.stem), A = P.map(function (o) { return shoe(o.p) })
    if (!P.length) return bad('巧求面积 没有图 ' + q.stem)
    if (q.variant === 'fen') { ans = f === 'dong' ? A[0] - A[1] : A[0]; dimsOK(q, '巧求面积', f === 'shi' ? w.concat([P[0].p[0][0], P[0].p[2][1]]) : []) }
    else if (q.variant === 'die') {
      var bx = P.slice(0, 2).map(function (o) { var X = o.p.map(function (e) { return e[0] }), Y = o.p.map(function (e) { return e[1] }); return [Math.min.apply(null, X), Math.max.apply(null, X), Math.min.apply(null, Y), Math.max.apply(null, Y)] })
      var ov = (Math.min(bx[0][1], bx[1][1]) - Math.max(bx[0][0], bx[1][0])) * (Math.min(bx[0][3], bx[1][3]) - Math.max(bx[0][2], bx[1][2])), T = A[0] + A[1] - ov
      if (w[0] * w[1] !== Math.round(A[0]) || w[2] * w[3] !== Math.round(A[1])) bad('巧求面积 布的大小不对 ' + q.stem)
      if (f === 'dao' && w[4] !== Math.round(T) || f === 'jiao' && (w.length === 5 ? w[4] : w[4] * w[5]) !== Math.round(ov)) bad('巧求面积 重叠不对 ' + q.stem)
      ans = f === 'dao' ? ov : T; dimsOK(q, '巧求面积')
    } else {
      var W = P[0].p[1][0], H = P[0].p[2][1], road = 0, y, st = 0.25
      if (W !== w[0] || H !== w[1]) bad('巧求面积 草地大小不对 ' + q.stem)
      for (y = st / 2; y < H; y += st) { /* 一条横线一条横线量小路盖住多长 */
        var I = []
        P.slice(1).forEach(function (o) { var c = []; o.p.forEach(function (e, i) { var g = o.p[(i + 1) % o.p.length]; if ((e[1] <= y) !== (g[1] <= y)) c.push(e[0] + (g[0] - e[0]) * (y - e[1]) / (g[1] - e[1])) }); c.sort(function (a, b) { return a - b }); if (c.length === 2) I.push(c) })
        I.sort(function (a, b) { return a[0] - b[0] }); var end = -1; I.forEach(function (c) { road += Math.max(0, c[1] - Math.max(c[0], end)) * st; end = Math.max(end, c[1]) })
      }
      if (P.slice(1).some(function (o) { return o.p.some(function (e) { return e[0] < 0 || e[0] > W + 0.1 }) })) bad('巧求面积 小路画出去了 ' + q.stem)
      ans = f === 'qiulu' ? road : W * H - road
      if (f === 'dao') { var nv = 1, nh = 1, r = w[2]; ans = 2 * (W - nv * r + H - nh * r); if (Math.abs((W - r) * (H - r) - (W * H - road)) > 1) bad('巧求面积 dao ' + q.stem) }
      dimsOK(q, '巧求面积')
    }
    if (Math.abs(ans - q.answer) > (q.variant === 'lu' ? 0.45 * Math.max(1, q.answer / 400) : 0.6)) bad('巧求面积 ' + f + ' ' + q.stem + q.answer + ' 应 ' + ans + ' ' + q.key)
  }
  ;['fen', 'die', 'lu'].forEach(function (v) { each('mianji2', v, go) })
}

/* 三上 29 巧求面积（进阶）：边长从 1 试起只能有一种；切块、重叠从图上量 */
function checkMianjijj() {
  function go(q) {
    eqOK(q, '面积进阶')
    var w = nums(q.stem), f = q.theme, S = [], a, b, t = q.stem, P = readPolys(q.stemHTML), A = P.map(function (o) { return Math.round(shoe(o.p)) }), ans, mian = /面积是多少/.test(t)
    if (!P.length) return bad('面积进阶 没有图 ' + t)
    if (/^(jia|jian|bian)$/.test(f)) {
      for (a = 1; a < 200; a++) {
        if (f === 'jia' && (a + w[0]) * (a + w[0]) - a * a === w[1]) S.push(mian ? a * a : a)
        if (f === 'jian' && a > w[0] && a * a - (a - w[0]) * (a - w[0]) === w[1]) S.push(mian ? a * a : a)
        if (f === 'bian' && (a + w[0]) * (a + w[1]) - a * a === w[2]) S.push((a + w[0]) * (a + w[1]))
      }
      if (A[1] + A[2] + A[3] !== w[w.length - 1]) bad('面积进阶 图和数不合 ' + t)
    } else if (f === 'shun' || f === 'ni') {
      for (a = 1; a < 200; a++) { b = (a + 2 * w[0]) * (a + 2 * w[0]) - a * a; if (f === 'shun' ? a === w[1] : b === w[1]) S.push(f === 'shun' ? b : mian ? a * a : a) }
      if (A[0] - A[1] !== (f === 'shun' ? S[0] : w[1])) bad('面积进阶 图和数不合 ' + t)
    } else if (f === 'che') {
      for (a = 1; a < 40; a++) for (b = 1; b < a; b++) if ((a + b) * (a + b) === w[1] && (a - b) * (a - b) === w[2]) S.push(/周长/.test(t) ? 2 * (a + b) : /长方形的长/.test(t) ? a : b)
      if (A[4] !== w[2] || 4 * A[0] + A[4] !== w[1]) bad('面积进阶 图和数不合 ' + t)
    } else if (/^(si|liu|jiu)$/.test(f)) {
      var T = q.stemHTML.match(/<text[^>]*>[^<]*</g).map(function (e) { return e.replace(/.*>([^<]*)</, '$1') }), nk = 0
      if (T.length !== P.length) bad('面积进阶 格子数不对 ' + q.key)
      T.forEach(function (e, i) { if (/^\d+$/.test(e)) { nk++; if (+e !== A[i]) bad('面积进阶 标的数不对 ' + e + ' ' + A[i]) } if (e === '？') S.push(A[i]) })
      if (nk !== (f === 'jiu' ? 5 : w[1])) bad('面积进阶 知道几块不对 ' + q.key)
      if (f === 'jiu') S = [A.reduce(function (x, y) { return x + y }, 0)]
    } else {
      if (f === 'dao') { for (a = 1; a < w[0]; a++) if (w[0] * w[0] - a * a === w[1]) S.push(a) } else S.push(f === 'fang' ? w[0] * w[0] - w[1] * w[1] : Math.abs(w[0] * w[1] - w[2] * w[3]))
      if (Math.abs(A[0] - A[1]) !== (f === 'dao' ? w[1] : S[0])) bad('面积进阶 图和数不合 ' + t)
    }
    if (S.length !== 1 || S[0] !== q.answer) bad('面积进阶 ' + f + ' ' + t + q.answer + ' 应 ' + S)
  }
  ;['zeng', 'hui', 'shizi', 'cha'].forEach(function (v) { each('mianjijj', v, go) })
}

/* 三上 30 幻方：幻方只由三个数定（中间 e、左上 e+a、右上 e+b），把中间和两个差试遍，★ 只能有一种 */
function checkHuanfang() {
  var CO = [[1, 1, 0], [1, -1, -1], [1, 0, 1], [1, -1, 1], [1, 0, 0], [1, 1, -1], [1, 0, -1], [1, 1, 1], [1, -1, 0]]
  function go(q) {
    eqOK(q, '幻方')
    var t = q.stem, w = nums(t), S = {}, e, a, b
    if (!q.stemHTML || !/<rect/.test(q.stemHTML)) {
      if (q.theme === 'zong') e = w[1] / 9
      else { var l = t.match(/把 ([\d、]+) 这九/)[1].split('、').map(Number); if (l.length !== 9 || l.some(function (x, i) { return i && x - l[i - 1] !== l[1] - l[0] })) bad('幻方 九个数不对 ' + t); e = l.reduce(function (x, y) { return x + y }, 0) / 9 }
      S[/和是多少/.test(t) ? 3 * e : e] = 1
    } else {
      var C = [], re = /<rect[^>]*\/>(?:<text[^>]*>([^<]*)<\/text>)?/g, m; while ((m = re.exec(q.stemHTML))) C.push(m[1] || '')
      if (C.length !== 9) return bad('幻方 不是九格 ' + q.key)
      var star = C.indexOf('★'), sum = /每行三个数的和是 (\d+)/.exec(t)
      var k0 = C.findIndex(function (c) { return /^\d+$/.test(c) }) /* 中间的数由第一个给出的数倒算，少一层循环 */
      { for (a = -59; a < 60; a++) for (b = -59; b < 60; b++) {
        e = +C[k0] - CO[k0][1] * a - CO[k0][2] * b
        if (e < 1 || e > 60 || (sum && 3 * e !== +sum[1])) continue
        var ok = true; for (var i = 0; i < 9 && ok; i++) if (/^\d+$/.test(C[i]) && e + CO[i][1] * a + CO[i][2] * b !== +C[i]) ok = false
        if (ok) S[star < 0 ? 3 * e : e + CO[star][1] * a + CO[star][2] * b] = 1
      } }
      if (q.diagramHTML) { var D = (q.diagramHTML.match(/>(\d+)</g) || []).map(function (x) { return +x.slice(1, -1) }); [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]].forEach(function (l) { if (D[l[0]] + D[l[1]] + D[l[2]] !== 3 * D[4]) bad('幻方 答案图不是幻方 ' + q.key) }); C.forEach(function (c, i) { if (/^\d+$/.test(c) && +c !== D[i]) bad('幻方 答案图对不上 ' + q.key) }) }
    }
    S = Object.keys(S).map(Number)
    if (S.length !== 1 || S[0] !== q.answer) bad('幻方 ' + q.key + ' ' + q.answer + ' 应 ' + S.slice(0, 5))
  }
  ;['zhong', 'dui', 'jian'].forEach(function (v) { each('huanfang', v, go) })
}

/* 幻方（进阶）：圈的题枚举没给的格；乘法幻方取对数解线性方程；5×5 另写补格 */
function checkHuanfangjj() {
  var CO = [[1, 1, 0], [1, -1, -1], [1, 0, 1], [1, -1, 1], [1, 0, 0], [1, 1, -1], [1, 0, -1], [1, 1, 1], [1, -1, 0]]
  function cells(h) { var C = [], re = /<rect[^>]*\/>(?:<text[^>]*>([^<]*)<\/text>)?/g, m; while ((m = re.exec(h))) C.push(m[1] || ''); return C }
  function det(a, b, c) { return a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]) }
  function quan(q) {
    var C = cells(q.stemHTML), O = [null, null, null, null], m, re = /<circle cx="([\d.]+)" cy="([\d.]+)"[^>]*\/><text[^>]*>(\d+)</g, S = {}, nine = /1～9/.test(q.stem)
    while ((m = re.exec(q.stemHTML))) O[(+m[1] > 60 ? 1 : 0) + (+m[2] > 60 ? 2 : 0)] = +m[3]
    var CC = [[0, 1, 3, 4], [1, 2, 4, 5], [3, 4, 6, 7], [4, 5, 7, 8]], star = C.indexOf('★'), v = C.map(function (c) { return /^\d+$/.test(c) ? +c : 0 })
    var hi = nine ? 9 : 24
    ;(function go(i, w) { /* 圈都填满就验；圈里只剩一格直接算，不够就枚举 */
      w = w.slice()
      for (var ch = true; ch;) { ch = false; for (var k = 0; k < 4; k++) if (O[k] != null) { var e = CC[k].filter(function (p) { return !w[p] }), t = O[k] - CC[k].reduce(function (s, p) { return s + w[p] }, 0); if (!e.length) { if (t) return } else if (e.length === 1) { if (t < 1 || (nine && (t > 9 || w.indexOf(t) >= 0))) return; w[e[0]] = t; ch = true } else if (t < e.length) return } }
      if (nine) { var un = w.indexOf(0); if (un < 0) { S[/四个 ★/.test(q.stem) ? w[1] + w[3] + w[5] + w[7] : w[star]] = 1; return } for (var x = 1; x <= hi; x++) if (w.indexOf(x) < 0) { w[un] = x; go(0, w); w[un] = 0 } return }
      if (w[star]) { S[w[star]] = 1; return }
      var u = [1, 3, 4, 5, 7].filter(function (p) { return p !== star && !w[p] && CC.some(function (c, k) { return O[k] != null && c.indexOf(p) >= 0 }) })[0]; if (u == null) { S.x = 1; return }
      for (x = 1; x <= hi; x++) { w[u] = x; go(0, w); w[u] = 0 }
    })(0, v)
    var K = Object.keys(S); if (K.length !== 1 || +K[0] !== q.answer) bad('幻方进阶 圈 ' + q.key + ' ' + q.answer + ' 应 ' + K.slice(0, 5))
  }
  function cheng(q) {
    var C = cells(q.stemHTML), star = C.indexOf('★'), G = [], P = /乘起来都是 (\d+)/.exec(q.stem), r = null; if (C.length !== 9) return bad('幻方进阶 不是九格')
    if (P) G.push([[3, 0, 0], Math.log(+P[1])]); C.forEach(function (c, i) { if (/^\d+$/.test(c)) G.push([CO[i], Math.log(+c)]) })
    var n = G.length; G = G.concat([[[1, 0, 0], null], [[0, 1, 0], null], [[0, 0, 1], null]])
    for (var i = 0; i < n; i++) for (var j = i + 1; j < G.length; j++) for (var k = j + 1; k < G.length; k++) { var d = det(G[i][0], G[j][0], G[k][0]); if (!d) continue; var t = CO[star], c = [det(t, G[j][0], G[k][0]) / d, det(G[i][0], t, G[k][0]) / d, det(G[i][0], G[j][0], t) / d], g = [G[i], G[j], G[k]], ok = true, s = 0; g.forEach(function (x, y) { if (Math.abs(c[y]) < 1e-9) return; if (x[1] == null) ok = false; else s += c[y] * x[1] }); if (ok) { s = Math.exp(s); if (r != null && Math.abs(r - s) > 1e-6) bad('幻方进阶 给的数矛盾 ' + q.key); r = s } }
    if (r == null || Math.abs(r - q.answer) > 1e-6) bad('幻方进阶 乘 ' + q.key + ' ' + q.answer + ' 应 ' + r)
    if (q.diagramHTML) { var D = cells(q.diagramHTML).map(Number); [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]].forEach(function (l) { if (D[l[0]] * D[l[1]] * D[l[2]] !== Math.pow(D[4], 3)) bad('幻方进阶 答案图积不等 ' + q.key) }); C.forEach(function (c, i) { if (/^\d+$/.test(c) && +c !== D[i]) bad('幻方进阶 答案图对不上 ' + q.key) }) }
  }
  function wu(q) {
    var C = cells(q.stemHTML), D = cells(q.diagramHTML).map(Number), w = nums(q.stem), a = w[0], S = 0, L = [[], []], i, j; for (i = a; i <= a + 24; i++) S += i; S /= 5
    if (C.length !== 25 || w[1] !== a + 24 || (/都是/.test(q.stem) && w[3] !== S && w.indexOf(S) < 0)) bad('幻方进阶 五阶题面 ' + q.stem)
    for (i = 0; i < 5; i++) { L[0].push(i * 6); L[1].push(4 + 4 * i); var r = [], c = []; for (j = 0; j < 5; j++) { r.push(5 * i + j); c.push(5 * j + i) } L.push(r, c) }
    if (new Set(D).size !== 25 || Math.min.apply(null, D) !== a || L.some(function (l) { return l.reduce(function (s, p) { return s + D[p] }, 0) !== S })) bad('幻方进阶 答案图不是五阶幻方 ' + q.key)
    var v = C.map(function (c) { return /^\d+$/.test(c) ? +c : 0 }), go = true; v.forEach(function (x, i) { if (x && x !== D[i]) bad('幻方进阶 五阶答案图对不上') })
    while (go) { go = false; L.forEach(function (l) { var e = l.filter(function (p) { return !v[p] }); if (e.length === 1) { v[e[0]] = S - l.reduce(function (s, p) { return s + v[p] }, 0); go = true } }) }
    if (v[C.indexOf('★')] !== q.answer) bad('幻方进阶 五阶 ' + q.key)
  }
  var F = { quan: quan, cheng: cheng, wu: wu }
  Object.keys(F).forEach(function (v) { each('huanfangjj', v, function (q) { eqOK(q, '幻方进阶'); F[v](q) }) })
}

/* 枚举：组数和比赛：从题面读数字，把数一个个试出来；比赛把每局胜负全列出来、赢够就截断去重 */
function checkZushu() {
  function shu(q) {
    var t = q.stem, D = t.match(/\d(?:、\d)+/)[0].split('、').map(Number), n = /两位/.test(t) ? 2 : /四位/.test(t) ? 4 : 3, rep = /重复用/.test(t), lock = /密码/.test(t), i, A = [], lo = lock ? 0 : Math.pow(10, n - 1), hi = Math.pow(10, n)
    if (new Set(D).size !== D.length) bad('组数 卡片重了 ' + t)
    for (i = lo; i < hi; i++) { var d = String(i).padStart(n, '0').split('').map(Number); if (d.some(function (x) { return D.indexOf(x) < 0 })) continue; var dif = new Set(d).size === n; if (!rep && !dif) continue; if (/有相同数字/.test(t) && dif) continue; if (/单数/.test(t) && i % 2 === 0) continue; if (/双数/.test(t) && i % 2) continue; A.push(i) }
    var k = /第 (\d+) 个数/.exec(t), want = k ? A[+k[1] - 1] : A.length
    if (want !== q.answer) bad('组数 ' + q.key + ' ' + q.answer + ' 应 ' + want)
  }
  function sai(q) {
    var t = q.stem, W = +/先赢 (\d) 局/.exec(t)[1], a = +(/甲队赢了 (\d)/.exec(t) || [0, 0])[1], b = +(/乙队赢了 (\d)/.exec(t) || [0, 0])[1], S = {}, i, left = 2 * W - 1 - a - b
    if (t.indexOf(['', '', '三局两胜', '五局三胜', '七局四胜'][W]) < 0) bad('比赛 局数不对 ' + t)
    for (i = 0; i < 1 << left; i++) { var x = a, y = b, p = ''; for (var j = 0; j < left && x < W && y < W; j++) if (i >> j & 1) { x++; p += '甲' } else { y++; p += '乙' } if (x < W && y < W) bad('比赛 没分胜负'); if (/最后甲队胜/.test(t) && x < W) continue; if (/最后乙队胜/.test(t) && y < W) continue; if (/正好打满/.test(t) && x + y !== 2 * W - 1) continue; S[p] = 1 }
    if (Object.keys(S).length !== q.answer) bad('比赛 ' + q.key + ' ' + q.answer + ' 应 ' + Object.keys(S).length)
    var ends = (q.diagramHTML.match(/[甲乙]胜</g) || []).length; if (/每局谁赢/.test(t) && ends !== q.answer && ends * 2 !== q.answer) bad('比赛 树形图末尾 ' + q.key)
  }
  each('zushu', 'zu', function (q) { eqOK(q, '组数'); shu(q) }); each('zushu', 'chong', function (q) { eqOK(q, '组数'); shu(q) }); each('zushu', 'sai', function (q) { eqOK(q, '比赛'); sai(q) })
}

/* 枚举（进阶）：全部排列、全部三位数、每种张数、每条传球路线，从题面读条件一个个数 */
function checkZushujj() {
  function perms(n) { var o = []; (function go(c) { if (c.length === n) { o.push(c); return } for (var i = 0; i < n; i++) if (c.indexOf(i) < 0) go(c.concat(i)) })([]); return o }
  var PM = { 3: perms(3), 4: perms(4), 5: perms(5) }
  var F = {
    tie: function (q) { var t = q.stem, n = +/^\d/.exec(t)[0], m = /(恰好|至少)有 (\d)/.exec(t); if (!m && !/全部.*错/.test(t)) bad('枚举进阶 题面 ' + t); return PM[n].filter(function (p) { var w = p.filter(function (x, i) { return x !== i }).length; return !m ? w === n : m[1] === '恰好' ? w === +m[2] : w >= +m[2] }).length },
    xuan: function (q) {
      var t = q.stem, he = /加起来是 (\d+)/.exec(t), cha = /至少相差 (\d)/.exec(t), bi = /一个比一个大 (\d)/.exec(t), fr = /从 (\d)～(\d) 里选/.exec(t), n = 0
      for (var i = 100; i < 1000; i++) { var d = String(i).split('').map(Number), o = d.slice().sort(), a = o[1] - o[0], b = o[2] - o[1]; if (he ? a && b && d[0] + d[1] + d[2] === +he[1] && o[0] >= +fr[1] && o[2] <= +fr[2] : cha ? a >= +cha[1] && b >= +cha[1] : a === (bi ? +bi[1] : 1) && b === a) n++ }
      return n
    },
    fu: function (q) { var m = /用 (\d+) 元、(\d+) 元、(\d+) 元的纸币付 (\d+) 元.*不超过 (\d+) 张/.exec(q.stem).map(Number), n = 0; for (var a = 0; a <= m[5]; a++) for (var b = 0; a + b <= m[5]; b++) for (var c = 0; a + b + c <= m[5]; c++) if (a * m[1] + b * m[2] + c * m[3] === m[4]) n++; return n },
    chuan: function (q) { var t = q.stem, n = { 三: 3, 四: 4, 五: 5 }[/([三四五])(片|个人)/.exec(t)[1]], k = +/了 (\d) 次/.exec(t)[1], to = /又回到/.test(t) ? 0 : 1, c = 0; (function go(p, l) { if (!l) { if (p === to) c++; return } for (var i = 0; i < n; i++) if (i !== p) go(i, l - 1) })(0, k); return c }
  }
  Object.keys(F).forEach(function (v) { each('zushujj', v, function (q) { eqOK(q, '枚举进阶'); var w = F[v](q); if (w !== q.answer) bad('枚举进阶 ' + q.key + ' ' + q.answer + ' 应 ' + w + ' ' + q.stem) }) })
}

/* 三下 01 认识小数：从题面读数，全用「百分之一」的整数重算，不碰浮点 */
function xsC(t) { var m = /^(\d+)(?:\.(\d{1,2}))?$/.exec(String(t).trim()); return m ? +m[1] * 100 + +((m[2] || '') + '00').slice(0, 2) : NaN }
function checkXiaoshu() {
  function U1(t) { /* 「1 米 2 分米」「3 元 5 分」「136 厘米」「1.3 米」→ 百分之一 */
    var c = 0, m, re = /(\d+(?:\.\d+)?) (厘米|分米|米|元|角|分)(?!米)/g, n = 0
    while ((m = re.exec(t))) { n++; c += /^(米|元)$/.test(m[2]) ? xsC(m[1]) : m[1] * (/^(分米|角)$/.test(m[2]) ? 10 : 1) }
    return n ? c : NaN
  }
  function tidy(q) { if (/^\d+\.\d*0$/.test(q.answer) && !/每张都用上/.test(q.stem)) bad('小数 答案末尾有 0 ' + q.stem + q.answer) }
  each('xiaoshu', 'yuan', function (q) {
    var t = q.stem, th = q.theme, want, m, got = xsC(q.answer)
    eqOK(q, '小数'); tidy(q)
    if (th === 'fan') { want = xsC(/^[\d.]+/.exec(t)[0]); got = U1(q.answer + ' ') ; if (/ 0 /.test(q.answer)) bad('小数 写了 0 ' + q.answer) }
    else if (th === 'huan') { want = xsC(/用 ([\d.]+) 元/.exec(t)[1]); got = q.answer * 10 }
    else if (th === 'da') want = +/一共 (\d+) 枚/.exec(t)[1]
    else if (th === 'qian') { want = 0; m = t.match(/(\d+) [张枚] 1 [元角分]/g); m.forEach(function (x) { want += parseInt(x, 10) * (/元/.test(x) ? 100 : /角/.test(x) ? 10 : 1) }) }
    else want = U1(t)
    if (!(got === want)) bad('小数 yuan ' + t + q.answer + ' 应 ' + want)
  })
  each('xiaoshu', 'wei', function (q) {
    var t = q.stem, th = q.theme, a = xsC(q.answer), w, m, i
    eqOK(q, '小数'); tidy(q)
    if (th === 'xian') {
      var tk = (q.stemHTML.match(/class="tk" d="M(\d+)/g) || []).map(function (x) { return +/M(\d+)/.exec(x)[1] }), ar = +/class="ar"[^>]* d="M(\d+)/.exec(q.stemHTML)[1], lb = q.stemHTML.match(/>[\d.]+<\/text>/g).map(function (x) { return xsC(x.slice(1, -7)) })
      if (tk.length !== 11 || tk.indexOf(ar) < 0) bad('小数 数线 ' + q.key)
      w = lb[0] + (lb[1] - lb[0]) * tk.indexOf(ar) / 10
    } else if (th === 'he') { w = 0; t.replace(/(\d+) 个 ([\d.]+)/g, function (_, n, v) { w += n * xsC(v) }) }
    else if (th === 'du') { m = /^(\d+)\.(\d)(\d?)/.exec(t); w = +(/十分位/.test(t) ? m[2] : m[3]) * 100 }
    else if (th === 'xie') { m = function (p) { return +new RegExp('[，、]' + p + '上是 (\\d)').exec(t)[1] }; w = m('个位') * 100 + m('十分位') * 10 + m('百分位') }
    else if (th === 'ge') w = xsC(/^[\d.]+/.exec(t)[0]) / xsC(/几个 ([\d.]+)/.exec(t)[1]) * 100
    else if (th === 'ka') { var d = nums(t).slice(0, 3), A = []; [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].forEach(function (p) { A.push(d[p[0]] * 100 + d[p[1]] * 10 + d[p[2]]) }); w = Math[/最大/.test(t) ? 'max' : 'min'].apply(null, A) }
    else { m = nums(t); var S = []; for (i = 0; i < 1000; i++) { var x = Math.floor(i / 100), y = Math.floor(i / 10) % 10, z = i % 10; if (x - y === m[0] && z === y * m[1] && x + y + z === m[2]) S.push(i) } if (S.length !== 1) bad('小数 谜不唯一 ' + t + S); w = S[0] }
    if (a !== w) bad('小数 wei ' + t + q.answer + ' 应 ' + w)
  })
  each('xiaoshu', 'bi', function (q) {
    var t = q.stem, th = q.theme, m, w, v
    eqOK(q, '小数')
    q.solution.forEach(function (x) { (x.text.match(/[\d.]*\d [<>] [\d.]*\d/g) || []).forEach(function (l) { var p = l.split(' '); if (p[1] === '>' ? xsC(p[0]) <= xsC(p[2]) : xsC(p[0]) >= xsC(p[2])) bad('小数 解析比错 ' + l + t) }) })
    if (th === 'shui') { m = /，?(..)(?:跳了|用了|身高|花了) ([\d.]+) .*?，(..)(?:跳了|用了|身高|花了) ([\d.]+)/.exec(t); v = [xsC(m[2]), xsC(m[4])]; w = m[/快|便宜/.test(t) === v[0] < v[1] ? 1 : 3]; if (v[0] === v[1]) bad('小数 一样大'); if (w !== q.answer) bad('小数 谁 ' + t + q.answer) }
    else if (th === 'zui') { v = t.split('？')[1].trim().split(/\s+/).map(xsC); w = Math[/最大/.test(t) ? 'max' : 'min'].apply(null, v); if (w !== xsC(q.answer) || new Set(v).size !== v.length) bad('小数 最 ' + t + q.answer) }
    else if (th === 'deng') { v = xsC(/和 ([\d.]+) 一样/.exec(t)[1]); m = t.split('？')[1].trim().split(/\s+/); w = []; for (var i = 0; i < m.length; i += 2) if (xsC(m[i + 1]) === v) w.push(m[i]); if (w.length !== 1 || w[0] !== q.answer) bad('小数 一样大 ' + t + q.answer) }
    else if (th === 'zhong') { m = /比 ([\d.]+) 大，比 ([\d.]+) 小，百分位上是 (\d)/.exec(t); w = []; for (v = 1; v < 1000; v++) if (v > xsC(m[1]) && v < xsC(m[2]) && v % 10 === +m[3]) w.push(v); if (w.length !== 1 || w[0] !== xsC(q.answer)) bad('小数 夹中间 ' + t + q.answer) }
    else { m = /^(\d)\.□(\d) ([<>]) ([\d.]+)，/.exec(t); w = 0; for (v = 0; v < 10; v++) { var x = xsC(m[1] + '.' + v + m[2]), y = xsC(m[4]); if (m[3] === '>' ? x > y : x < y) w++ } if (w !== q.answer) bad('小数 填几个 ' + t + q.answer) }
  })
  each('xiaoshu', 'pai', function (q) {
    var it = q.stem.split('：')[1].trim().split('　'), sg = /大到小/.test(q.stem) ? '>' : '<', an = q.answer.split(' ' + sg + ' ')
    function v(x) { return /[米]/.test(x) ? U1(x + ' ') : xsC(x) }
    if (an.slice().sort().join() !== it.slice().sort().join()) bad('小数 排队漏了 ' + q.stem + q.answer)
    for (var i = 1; i < an.length; i++) if (sg === '>' ? !(v(an[i - 1]) > v(an[i])) : !(v(an[i - 1]) < v(an[i]))) bad('小数 排队错 ' + q.stem + q.answer)
  })
}

checkGroups()
checkGroupAnswers()
checkReviewPlan()
run(checkFloors)
run(checkFendui)
run(checkHuochai)
run(checkDijige)
run(checkJiajian)
run(checkBichang)
run(checkBizhong)
run(checkZhongbiao)
run(checkZhongbiao2)
run(checkDuichen)
run(checkJingzi)
run(checkDiefang)
run(checkFanzhuan)
run(checkWoniu)
run(checkJiangebc)
run(checkXianjingbc)
run(checkZhishao)
run(checkKongpingbc)
run(checkHunhe)
run(checkQiaosuan)
run(checkQiaosuanjj)
run(checkGuilvjj)
run(checkXuliebc)
run(checkTuxingbc)
run(checkTujian)
run(checkPinfen)
run(checkPinfenjj)
run(checkMeijujj)
run(checkDengliang)
run(checkXianjing)
run(checkChongdie)
run(checkShuzimi)
run(checkShuzimi2)
run(checkDengliangbc)
run(checkDengliangjj)
run(checkHuochaijj)
run(checkShutujj)
run(checkPaiduibc)
run(checkRenxian)
run(checkRenjiao)
run(checkSanjiao)
run(checkSibian)
run(checkShudufa)
run(checkShudujj)
run(checkQiefang)
run(checkLiti)
run(checkZhengfang)
run(checkZhengfangjj)
run(checkShutu)
run(checkShutu2)
run(checkShushi)
run(checkTianshu)
run(checkTianfudt)
run(checkQiaoyi)
run(checkTuwen)
run(checkTuwenjj)
run(checkDaotui)
run(checkBianhua)
run(checkJioushu)
run(checkKaiguan)
run(checkShushimi)
run(checkHanzimi)
run(checkDianzhen)
run(checkBijiao)
run(checkTiaojian)
run(checkTuilijj)
run(checkShijian)
run(checkJingguo)
run(checkJianpin)
run(checkLitishu)
run(checkLitishujj)
run(checkShuzhenfs)
run(checkShuzhenfb)
run(checkChaifen)
run(checkKenengxing)
run(checkFuqian)
run(checkFuqian2)
run(checkZhishu)
run(checkJianpinJian)
run(checkChengfa)
run(checkChufa)
run(checkSize)
run(checkChengfajs)
run(checkHuajia)
run(checkKuohao)
run(checkTianfucc)
run(checkTianfujj)
run(checkChengchuyy)
run(checkHuanyuan)
run(checkHuanyuanjj)
run(checkCuozhong)
run(checkJiyang)
run(checkFanbei)
run(checkDengshi)
run(checkShutucf)
run(checkYibihua)
run(checkYibihua2)
run(checkYibihuajj)
run(checkHuochaigy)
run(checkJianpinzf)
run(checkZhezhijj)
run(checkShuwei)
run(checkZucheng)
run(checkZoufa)
run(checkZhishu2)
run(checkZhishujj)
run(checkFangzhen)
run(checkTongchou)
run(checkTongchou2)
run(checkYushu1)
run(checkYushu2)
run(checkChengchujj)
run(checkJioushujj)
run(checkHecha)
run(checkBeishu)
run(checkHebei)
run(checkChabei)
run(checkNianling)
run(checkYingkui)
run(checkJitu)
run(checkJitu2)
run(checkZhouqi)
run(checkZhouqi2)
run(checkZhouqijj)
run(checkShuchuan)
run(checkZhenhua)
run(checkCipin)
run(checkZhouchang)
run(checkZhouchang2)
run(checkZhouchangjj)
run(checkTuse)
run(checkShuzhenjj)
run(checkChongdie2)
run(checkBisai)
run(checkDaoshui)
run(checkBisheng)
run(checkBishengjj)
run(checkCipinjj)
run(checkChengchujj2)
run(checkChengshushi)
run(checkChengshushi2)
run(checkChushushi)
run(checkChushushi2)
run(checkFenshu)
run(checkFenshu2)
run(checkChengqiao)
run(checkChuqiao)
run(checkChengqiaojj)
run(checkShushimi2)
run(checkChengchumi)
run(checkZimumi)
run(checkGuiyi)
run(checkGuiyi2)
run(checkPingjun)
run(checkPingjun2)
run(checkPingjunjj)
run(checkBianbei)
run(checkBianbeijj)
run(checkJitu3)
run(checkJitujj)
run(checkYingkui2)
run(checkYingkuijj)
run(checkSuanshigl)
run(checkZhouqi3)
run(checkZhouchang3)
run(checkMianji)
run(checkMianji2)
run(checkMianjijj)
run(checkHuanfang)
run(checkHuanfangjj)
run(checkZushu)
run(checkZushujj)
run(checkXiaoshu)
checkSupply()

if (problems.length) {
  console.log('✗ ' + problems.length + ' 处问题（最多列 60 条）：')
  problems.forEach(function (p) { console.log('  - ' + p) })
  process.exit(1)
}
console.log('✓ 奥数出题' + (ONLY ? '（只查了 ' + A.topicList.length + ' 课）' : '（全量 ' + A.topicList.length + ' 课）') + '：5 道一组轮题型 / 组内少撞答案 / 复习卷排课 / 送分题下限 + 答案重算 / 默认至少出满一组 全部通过（' + (Date.now() - t0) + 'ms）')
if (thinTopics.length) console.log('  （题目本身种类少、凑不满 10 道：' + thinTopics.join('；') + '）')
