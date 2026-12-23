/**
 * 识字卡片的规则（2026-12-23，纯函数，无 DOM；tools/check-shizi-card.js 校验）。
 *
 * 一轮：看正面 → 翻面 → 「认识」这个字这一轮就过了 /「还不认识」排到本轮最后，全认识才算学完。
 * 「认识 / 还不认识」只管这一轮的先后，不写错字集——考没考过只看复习卷。
 */
(function (root) {
  'use strict'

  var AT_KEY = 'sumsum:shizi:card:at:v1' /* 上次学到的课 { book, i } */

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

  /* 错字集里有卡片的字，和还没做卡片的个数 */
  function wrongGroup(chars, cards) {
    var has = chars.filter(function (ch) { return Object.prototype.hasOwnProperty.call(cards, ch) })
    return { chars: has, missing: chars.length - has.length }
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
    wrongGroup: wrongGroup, startLesson: startLesson, nextLesson: nextLesson, pickView: pickView
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = root.SumSum.shiziCardCore
})(typeof window !== 'undefined' ? window : globalThis)
