/**
 * 写字页的「词语」：看拼音写词语（2026-11-30 二年级第 7 步）。
 *
 * 词来自课本书末的「词语表」（js/shizi-ci-data.js），课本和「练哪一课」跟写字共用同一个设置
 * （xieBook / xieLesson），家长不用再选一遍。
 *
 * 两种出法：
 *   one  这一课：这一课的词全出
 *   mix  学过的混着出：这一课的词全出，再从这册前面学过的课里抽，凑满 MIX 个；「换一批」换 seed
 * 一个词一组：上面一行拼音，下面每个字一个田字格；可附答案页（格子里填上字）。
 *
 * 纯函数（lessons / pick / neighbor / words / sheets）无 DOM 依赖，tools/check-shizi.js 在 node 里测。
 */
;(function (root) {
  'use strict'

  var MIX = 24
  var PER_PAGE = 40

  function D() {
    return root.SumSum.shiziCiData
  }
  function Z() {
    return root.SumSum.shizi
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]
    })
  }

  function has(book) {
    return !!(D() && D().BOOKS[book])
  }

  /* 词语表按课列出，每课带上它在识字表里的课号 i（同写字），没有词的课（古诗、语文园地）不在里面 */
  function lessons(book) {
    if (!has(book)) return []
    var ls = Z().lessonsOf(book)
    return D().BOOKS[book].map(function (row) {
      var l = null
      for (var k = 0; k < ls.length; k++) if (ls[k].t === row[0]) l = ls[k]
      return {
        i: l ? l.i : 0, t: row[0], label: Z().lessonLabel(l) || row[0], unitName: l ? l.unitName : '',
        words: row[1].split('|').map(function (x) {
          var p = x.split('=')
          return { w: p[0], py: p[1] }
        })
      }
    })
  }

  /* 练哪一课：同写字（js/shizi-xie.js pick）——指定的课没有词，取它前面最近的一课 */
  function pick(book, xieLesson, learned) {
    var ls = lessons(book)
    if (!ls.length) return null
    var want = xieLesson > 0 ? xieLesson : learned > 0 ? learned : 9999
    var hit = ls[0]
    ls.forEach(function (l) { if (l.i <= want) hit = l })
    return hit
  }

  function pickFor(s) {
    return pick(s.xieBook, s.xieLesson, root.SumSum.shiziXie.learnedFor(s))
  }

  function neighbor(book, i, delta) {
    var ls = lessons(book)
    for (var k = 0; k < ls.length; k++) {
      if (ls[k].i === i) {
        var n = ls[k + delta]
        return n ? n.i : 0
      }
    }
    return 0
  }

  /* 小随机数（mulberry32）：同一个 seed 出同一批，「换一批」才变 */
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

  /* 这次出哪些词：one = 这一课；mix = 这一课 + 前面学过的抽，凑满 MIX 个，打乱顺序 */
  function words(book, lesson, range, seed) {
    if (!lesson) return []
    if (range !== 'mix') return lesson.words.slice()
    var r = rng(seed || 1)
    var cur = lesson.words.slice(0, MIX)
    var pool = []
    lessons(book).forEach(function (l) { if (l.i < lesson.i) pool = pool.concat(l.words) })
    for (var k = pool.length - 1; k > 0; k--) {
      var j = Math.floor(r() * (k + 1))
      var t = pool[k]; pool[k] = pool[j]; pool[j] = t
    }
    var all = cur.concat(pool.slice(0, Math.max(0, MIX - cur.length)))
    for (var m = all.length - 1; m > 0; m--) {
      var n = Math.floor(r() * (m + 1))
      var u = all[m]; all[m] = all[n]; all[n] = u
    }
    return all
  }

  function wordBlock(x, n, answer) {
    var chars = Array.from(x.w)
    return '<div class="ci-word"><span class="ci-n">' + n + '</span><div class="ci-body">' +
      '<div class="ci-py">' + esc(x.py) + '</div><div class="ci-boxes">' +
      chars.map(function (c) { return '<span class="ci-box">' + (answer ? esc(c) : '') + '</span>' }).join('') +
      '</div></div></div>'
  }

  /*
   * 返回 HTML 字符串数组（一张纸一项）。s：{ copies, title, ans }；opts：{ book, lesson, range, seed }。
   */
  function sheets(s, opts, headHTML) {
    var lesson = opts.lesson
    if (!lesson) return []
    var list = words(opts.book, lesson, opts.range, opts.seed)
    var mix = opts.range === 'mix'
    /* 标题用短课号（课文 11），不带课名：长了会挤到日期姓名那一栏 */
    var title = s.title || (mix ? '看拼音写词语 · 复习到' + lesson.t : '看拼音写词语 · ' + lesson.t)
    var pages = Math.ceil(list.length / PER_PAGE)
    var foot0 = lesson.unitName + '　·　' + lesson.label + (mix ? ' 和前面学过的' : '') + '　·　' + list.length + ' 个词'
    var out = []
    function page(p, answer, c) {
      var chunk = list.slice(p * PER_PAGE, (p + 1) * PER_PAGE)
      var foot = foot0 + (pages > 1 ? '　·　第 ' + (p + 1) + ' 页 / 共 ' + pages + ' 页' : '') +
        (answer ? '　·　答案' : '　·　看拼音，把词语写在田字格里') + (c > 1 ? '　·　第 ' + c + ' 份' : '')
      return '<section class="sheet sheet-ci' + (answer ? ' sheet-ans' : '') + '">' + headHTML(answer ? title + '（答案）' : title) +
        '<div class="ci-stage">' + chunk.map(function (x, k) { return wordBlock(x, p * PER_PAGE + k + 1, answer) }).join('') + '</div>' +
        '<footer class="sheet-foot">' + esc(foot) + '</footer></section>'
    }
    for (var c = 1; c <= (s.copies || 1); c++) {
      for (var p = 0; p < pages; p++) out.push(page(p, false, c))
    }
    if (s.ans) for (var q = 0; q < pages; q++) out.push(page(q, true, 1))
    return out
  }

  var api = {
    MIX: MIX,
    has: has,
    lessons: lessons,
    pick: pick,
    pickFor: pickFor,
    neighbor: neighbor,
    words: words,
    sheets: sheets
  }
  root.SumSum = root.SumSum || {}
  root.SumSum.shiziCi = api
  if (typeof module === 'object' && module.exports) module.exports = api
})(typeof window !== 'undefined' ? window : globalThis)
