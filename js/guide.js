/**
 * 游戏页「玩法攻略」的难度标签（2026-11-29，内容由 tools/guides.py 生成）。
 * 跟着右边面板的难度走：<section data-guide data-guide-for="f-level"> 指向面板里的下拉框，
 * 下拉框变了（分段按钮点了会派发 change，见 js/shell.js）就换成对应那一档；家长也能自己点标签看别的难度。
 * 没有脚本时所有难度都显示（搜索引擎、打印前的预览都能看到全部）。
 */
;(function (root) {
  'use strict'
  var doc = root.document

  function init(box) {
    var sel = doc.getElementById(box.getAttribute('data-guide-for'))
    var tabs = box.querySelectorAll('[data-guide-tab]')
    var panels = box.querySelectorAll('[data-guide-panel]')
    function show(v) {
      var hit = false
      Array.prototype.forEach.call(panels, function (p) { if (p.getAttribute('data-guide-panel') === v) hit = true })
      if (!hit) v = tabs.length ? tabs[0].getAttribute('data-guide-tab') : ''
      Array.prototype.forEach.call(tabs, function (t) {
        var on = t.getAttribute('data-guide-tab') === v
        t.classList.toggle('on', on)
        t.setAttribute('aria-selected', String(on))
      })
      Array.prototype.forEach.call(panels, function (p) { p.hidden = p.getAttribute('data-guide-panel') !== v })
    }
    box.classList.add('guide-js')
    box.addEventListener('click', function (e) {
      var t = e.target.closest('[data-guide-tab]')
      if (t) show(t.getAttribute('data-guide-tab'))
    })
    if (sel) sel.addEventListener('change', function () { show(sel.value) })
    show(sel ? sel.value : '')
  }

  function boot() { Array.prototype.forEach.call(doc.querySelectorAll('[data-guide]'), init) }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot)
  else boot()
})(window)
