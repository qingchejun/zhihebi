/**
 * 打印多份（2026-12-12 站长定）：带几个小朋友一起上课时，同一套题印几份，答案只印一份。
 *
 * 各板块照常只排一份纸，排完调 SumSum.printCopies.apply(容器, 份数)：
 * 题目页整套按人复制（第 1 个孩子的整套、第 2 个孩子的整套……），答案页 / 解析页 / 讲解页只留一份；
 * 顺序是 [讲解页] 第1份 第2份 … [答案页]，拿起来直接发。每份页脚标「第 几 份」。
 * 纸角二维码（js/sheets.js）在这之后放，只放进第 1 份的第一页：扫码打分记的是自己孩子那份。
 * 打印窗口里的份数保持 1；在那里改份数，答案也会跟着印好几份，网页管不到。
 *
 * 认答案页靠类名：*-ans、sheet-ans、sheet-sol，或奥数的 data-kind="sol" / "lesson"（和 sheets.js targetSheet 同一套）。
 */
;(function (root) {
  'use strict'

  var MAX = 6
  var ONCE = /-ans\b|\bsheet-ans\b|\bsheet-sol\b/

  function clamp(n) {
    n = Math.floor(Number(n))
    return n >= 1 ? Math.min(MAX, n) : 1
  }

  function isOnce(el) {
    var kind = el.getAttribute('data-kind')
    return ONCE.test(el.className) || kind === 'sol' || kind === 'lesson'
  }

  function label(el, c) {
    var foot = el.querySelector('.sheet-foot')
    if (!foot) return
    var tag = foot.querySelector('.copy-no')
    if (!tag) {
      tag = el.ownerDocument.createElement('span')
      tag.className = 'copy-no'
      foot.appendChild(tag)
    }
    tag.textContent = '　·　第 ' + c + ' 份'
  }

  /* 第 2 份起：去掉二维码，页脚标「第 几 份」 */
  function later(el, c) {
    Array.prototype.forEach.call(el.querySelectorAll('.sheet-qr'), function (q) { q.parentNode.removeChild(q) })
    var foot = el.querySelector('.sheet-foot.has-qr')
    if (foot) foot.classList.remove('has-qr')
    label(el, c)
    return el
  }

  function apply(container, n) {
    n = clamp(n)
    if (!container || n < 2) return
    var work = Array.prototype.filter.call(container.children, function (el) {
      return el.classList.contains('sheet') && !isOnce(el)
    })
    if (!work.length) return
    work.forEach(function (el) { label(el, 1) })
    var anchor = work[work.length - 1]
    for (var c = 2; c <= n; c++) {
      work.forEach(function (el) {
        var k = later(el.cloneNode(true), c)
        anchor.parentNode.insertBefore(k, anchor.nextSibling)
        anchor = k
      })
    }
  }

  /* 设置区「打印份数」下拉的选项：1 份、2 份 … 6 份 */
  function optionsHTML() {
    var out = ''
    for (var i = 1; i <= MAX; i++) out += '<option value="' + i + '">' + i + ' 份</option>'
    return out
  }

  root.SumSum = root.SumSum || {}
  root.SumSum.printCopies = { MAX: MAX, clamp: clamp, apply: apply, isOnce: isOnce, label: label, later: later, optionsHTML: optionsHTML }
})(window)
