/**
 * 写字页的「古诗」（2026-11-30 二年级第 8 步）：课本里要背的古诗，三种纸。
 *
 *   bei   背一背：整首诗照课本印（二上全文注音，二下只给生字注音），读熟了背给家长听
 *   tian  填一填：每一句空出两三个字（田字格），照着上下文把诗补全；「换一批」换空的位置
 *   mo    默写：只给题目和作者，每个字一个田字格，标点印好
 * 填一填、默写可附答案页（格子里填上字）。
 *
 * 诗来自 js/shizi-shi-data.js。课本和「学到哪一课」跟写字共用（xieBook / xieLesson）：
 * 「学过的」= 学到的那一课为止出现过的诗；也可以单挑一首（还没学的也能挑，提前背）。
 * 纯函数无 DOM 依赖，tools/check-shizi.js 在 node 里测。
 */
;(function (root) {
  'use strict'

  var PER_PAGE = { bei: 4, tian: 3, mo: 3 }

  function D() {
    return root.SumSum.shiziShiData
  }
  function Z() {
    return root.SumSum.shizi
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]
    })
  }

  function isHan(c) {
    return /[一-鿿]/.test(c)
  }

  function has(book) {
    return !!(D() && D().BOOKS[book])
  }

  /* 这一册的诗，带上所在课的课号 i（识字表编号）和课名，按课本顺序 */
  function poems(book) {
    if (!has(book)) return []
    var ls = Z().lessonsOf(book)
    return D().BOOKS[book].map(function (p) {
      var l = null
      for (var k = 0; k < ls.length; k++) if (ls[k].t === p.at) l = ls[k]
      return Object.assign({}, p, { i: l ? l.i : 0, label: Z().lessonLabel(l) || p.at, name: p.t + (p.sub ? '（' + p.sub + '）' : '') })
    })
  }

  /* 学到哪一课（识字表课号）：同写字——0 跟着「学校学到」，再没有就算整册学过 */
  function uptoFor(s) {
    if (s.xieLesson > 0) return s.xieLesson
    var learned = root.SumSum.shiziXie.learnedFor(s)
    return learned > 0 ? learned : 9999
  }

  function learned(book, upto) {
    return poems(book).filter(function (p) { return p.i <= upto })
  }

  /* 这次印哪几首：which = 'all'（学过的，一首没学过就给第一首）或诗名 */
  function pickFor(s) {
    var all = poems(s.xieBook)
    if (!all.length) return []
    if (s.shiWhich && s.shiWhich !== 'all') {
      var one = all.filter(function (p) { return p.name === s.shiWhich })
      if (one.length) return one
    }
    var got = learned(s.xieBook, uptoFor(s))
    return got.length ? got : [all[0]]
  }

  function rng(seed) {
    var a = seed >>> 0
    return function () {
      a = (a + 0x6d2b79f5) >>> 0
      var t = a
      t = Math.imul(t ^ (t >>> 15), t | 1)
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
  }

  /*
   * 填一填空哪几个字：每一行挑一个小句（逗号句号隔开的），在里面空一段连着的字——
   * 七个字的空 3 个，四到六个字的空 2 个，三个字的空 1 个。返回每行一个 {start, len}（按行里的位置，含标点）。
   */
  function blanks(poem, seed) {
    var r = rng(seed || 1)
    return poem.lines.map(function (line) {
      var chars = Array.from(line)
      var runs = []
      var st = -1
      chars.forEach(function (c, k) {
        if (isHan(c)) { if (st < 0) st = k }
        else if (st >= 0) { runs.push([st, k - st]); st = -1 }
      })
      if (st >= 0) runs.push([st, chars.length - st])
      var run = runs[Math.floor(r() * runs.length)]
      var len = run[1] >= 7 ? 3 : run[1] >= 4 ? 2 : 1
      var start = run[0] + Math.floor(r() * (run[1] - len + 1))
      return { start: start, len: len }
    })
  }

  /* 注音：py 一行里每个汉字一个音节，「-」是课本没注音 */
  function pyOf(poem, li) {
    return (poem.py && poem.py[li] ? poem.py[li].split(' ') : []).map(function (x) { return x === '-' ? '' : x })
  }

  function headOf(p) {
    return '<div class="sh-head"><b class="sh-t">' + esc(p.t) + (p.sub ? '<small>（' + esc(p.sub) + '）</small>' : '') + '</b>' +
      '<span class="sh-by">［' + esc(p.dyn) + '］' + esc(p.by) + '</span></div>'
  }

  function beiBlock(p) {
    var rows = p.lines.map(function (line, li) {
      var py = pyOf(p, li)
      var h = 0
      return '<div class="sh-line">' + Array.from(line).map(function (c) {
        if (!isHan(c)) return '<span class="sh-pu">' + esc(c) + '</span>'
        var y = py[h++] || ''
        return '<ruby>' + esc(c) + '<rt>' + esc(y) + '</rt></ruby>'
      }).join('') + '</div>'
    }).join('')
    return '<div class="sh-poem sh-bei">' + headOf(p) + '<div class="sh-body">' + rows + '</div>' +
      '<div class="sh-check">背会了 □　　　家长签字 ________</div></div>'
  }

  /* 填一填 / 默写：一行一排格子；空着的是田字格，给出的字印在没线的格子里 */
  function writeBlock(p, kind, seed, answer) {
    var bl = kind === 'tian' ? blanks(p, seed) : null
    var rows = p.lines.map(function (line, li) {
      return '<div class="sh-row">' + Array.from(line).map(function (c, k) {
        if (!isHan(c)) return '<span class="sh-pu">' + esc(c) + '</span>'
        var empty = kind === 'mo' || (k >= bl[li].start && k < bl[li].start + bl[li].len)
        if (!empty) return '<span class="sh-given">' + esc(c) + '</span>'
        return '<span class="sh-box">' + (answer ? esc(c) : '') + '</span>'
      }).join('') + '</div>'
    }).join('')
    return '<div class="sh-poem sh-' + kind + '">' + headOf(p) + '<div class="sh-body">' + rows + '</div></div>'
  }

  /*
   * 返回 HTML 字符串数组（一张纸一项）。s：{ copies, title, ans }；opts：{ list: pickFor 的结果, kind, seed, label }
   */
  function sheets(s, opts, headHTML) {
    var list = opts.list || []
    if (!list.length) return []
    var kind = PER_PAGE[opts.kind] ? opts.kind : 'bei'
    var per = PER_PAGE[kind]
    var word = { bei: '背一背', tian: '古诗填一填', mo: '古诗默写' }[kind]
    var title = s.title || word + ' · ' + (list.length === 1 ? list[0].name : '学过的 ' + list.length + ' 首')
    var pages = Math.ceil(list.length / per)
    var tip = { bei: '先跟着读熟，再合上书背给家长听；背会一首，在「背会了」后面打勾',
      tian: '想一想整句诗，把空着的字写在田字格里', mo: '先背一遍，再一个字一个字写下来' }[kind]
    var out = []
    function page(p, answer, c) {
      var chunk = list.slice(p * per, (p + 1) * per)
      var foot = list.map(function (x) { return x.name }).slice(p * per, (p + 1) * per).join('、') +
        (pages > 1 ? '　·　第 ' + (p + 1) + ' 页 / 共 ' + pages + ' 页' : '') +
        (answer ? '　·　答案' : '　·　' + tip) + (c > 1 ? '　·　第 ' + c + ' 份' : '')
      var body = chunk.map(function (x) { return kind === 'bei' ? beiBlock(x) : writeBlock(x, kind, (opts.seed || 1) + list.indexOf(x), answer) }).join('')
      return '<section class="sheet sheet-shi sheet-shi-' + kind + (answer ? ' sheet-ans' : '') + '">' + headHTML(answer ? title + '（答案）' : title) +
        '<div class="sh-stage">' + body + '</div>' +
        '<footer class="sheet-foot">' + esc(foot) + '</footer></section>'
    }
    for (var c = 1; c <= (s.copies || 1); c++) {
      for (var p = 0; p < pages; p++) out.push(page(p, false, c))
    }
    if (s.ans && kind !== 'bei') for (var q = 0; q < pages; q++) out.push(page(q, true, 1))
    return out
  }

  var api = {
    PER_PAGE: PER_PAGE,
    has: has,
    poems: poems,
    uptoFor: uptoFor,
    learned: learned,
    pickFor: pickFor,
    blanks: blanks,
    sheets: sheets
  }
  root.SumSum = root.SumSum || {}
  root.SumSum.shiziShi = api
  if (typeof module === 'object' && module.exports) module.exports = api
})(typeof window !== 'undefined' ? window : globalThis)
