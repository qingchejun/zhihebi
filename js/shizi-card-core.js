/**
 * 识字卡片的规则（2026-12-23，纯函数，无 DOM；tools/check-shizi-card.js 校验）。
 *
 * 哪册用哪张卡、打开时进哪册也在这里（2026-12-24）。
 * 一轮：看正面 → 翻面 → 「认识」这个字这一轮就过了 /「还不认识」排到本轮最后，全认识才算学完。
 * 「认识 / 还不认识」只管这一轮的先后，不写错字集——考没考过只看复习卷。
 */
(function (root) {
  'use strict'

  var AT_KEY = 'sumsum:shizi:card:at:v1' /* 上次学到的课 { book, i, home }，home 见 openBook */

  /* 学过的课一课一条：两台设备同时学，按键合并也不会互相盖掉 */
  function doneKey(book, i) { return 'sumsum:shizi:card:v1:' + book + ':' + i }

  /* 词的录音名用字码：文件名里不放汉字，免得各系统编码不一样 */
  function wordFile(w) {
    return 'w-' + Array.from(w).map(function (c) { return c.codePointAt(0).toString(16) }).join('-')
  }

  /* 翻面自动读什么：单字录音；没有就读第一个有录音的词（么 → 什么）；都没有就不出声 */
  function voiceOf(card) {
    if (card.r[0][1]) return card.r[0][1]
    var w = card.r[0][2].filter(function (x) { return x[2] })[0]
    return w ? wordFile(w[0]) : ''
  }

  function start(chars) {
    return { queue: chars.slice(), total: chars.length, back: false }
  }
  function current(r) { return r.queue[0] || '' }
  function left(r) { return r.queue.length }
  function flip(r) { if (r.queue.length) r.back = true }
  function answer(r, ok) {
    if (!r.back) return
    var ch = r.queue.shift()
    if (!ok) r.queue.push(ch)
    r.back = false
  }

  /* 一个字用哪一册的卡片：books 是它出现过的册（从低到高）。先用孩子正在学的那册，再用最早学的；
   * 只有会员册才有、又不是会员 → 'locked'；哪册都没有 → '' */
  function bookFor(books, prefer, canUse) {
    var ok = books.filter(canUse)
    if (!ok.length) return books.length ? 'locked' : ''
    return ok.indexOf(prefer) >= 0 ? prefer : ok[0]
  }

  /* 错字分三堆：能学的字、会员册才有的个数、还没做卡片的个数 */
  function wrongGroup(chars, bookOf) {
    var out = { chars: [], locked: 0, missing: 0 }
    chars.forEach(function (ch) {
      var b = bookOf(ch)
      if (!b) out.missing++
      else if (b === 'locked') out.locked++
      else out.chars.push(ch)
    })
    return out
  }

  /* 打开时学哪一册：跟孩子档案走；免费版只有一上。
   * 自己另选过册（at.home 记着当时该学哪册）就接着那册；换了学期或开通了会员，该学的册变了，就跟着换 */
  function homeBook(want, canUse, free) { return want && canUse(want) ? want : free }
  function openBook(at, home, canUse) {
    return at && at.home === home && at.book && canUse(at.book) ? at.book : home
  }

  /* 某恩识字没有课：照原字表一行 15 个字当一课，一屏 12 行当一单元。标题带前三个字，好和孩子学的对上 */
  function screenLessons(screens) {
    var out = []
    screens.forEach(function (rows, u) {
      rows.forEach(function (row) {
        var chars = Array.from(row)
        var from = u * rows.length * chars.length
        out.push({ i: out.length + 1, unit: u + 1, unitName: '第 ' + (from + 1) + '–' + (from + rows.length * chars.length) + ' 字',
          t: '第 ' + (out.length + 1) + ' 课 ' + chars.slice(0, 3).join(''), name: '', chars: chars })
      })
    })
    return out
  }

  function valid(lessons, i) {
    return Number.isInteger(i) && i >= 1 && i <= lessons.length
  }
  /* 从哪课开始：上次学到的 → 学校学到的 → 第一课 */
  function startLesson(lessons, at, school) {
    return valid(lessons, at) ? at : valid(lessons, school) ? school : 1
  }
  function nextLesson(lessons, i) { return i < lessons.length ? i + 1 : 0 }

  /*
   * 打开识字页进哪个页签：手机（≤ 900）进识字，其余进复习；?tab= 直达。
   * 带卷子参数的链接、今天页藏着出题的、从今天页来打印的，都是冲着卷子来的，一律进复习。
   */
  function pickView(o) {
    var q = new URLSearchParams(o.search || '')
    if (o.embed || q.get('embed') === '1' || o.hash === '#print') return 'review'
    if (o.paperKeys.some(function (k) { return q.has(k) })) return 'review'
    var tab = q.get('tab')
    if (tab === 'learn' || tab === 'review') return tab
    return o.width <= 900 ? 'learn' : 'review'
  }

  root.SumSum = root.SumSum || {}
  root.SumSum.shiziCardCore = {
    AT_KEY: AT_KEY, doneKey: doneKey, wordFile: wordFile, voiceOf: voiceOf,
    start: start, current: current, left: left, flip: flip, answer: answer,
    bookFor: bookFor, wrongGroup: wrongGroup, homeBook: homeBook, openBook: openBook, screenLessons: screenLessons, startLesson: startLesson, nextLesson: nextLesson, pickView: pickView
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = root.SumSum.shiziCardCore
})(typeof window !== 'undefined' ? window : globalThis)
