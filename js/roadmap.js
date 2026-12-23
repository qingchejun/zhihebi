/**
 * 路线图（roadmap.html，2026-12-23）：「我想要」按钮。登录后每项点一次，再点一次取消；不显示票数。
 * 没登录点了：先弹注册框，回来（注册、登录后页面会刷新）自动把刚才点的那项记上。
 */
;(function (root) {
  'use strict'

  var doc = root.document
  var PENDING = 'zhihebi:roadmap-want'
  var msg = doc.querySelector('[data-rm-msg]')
  var rows = [].slice.call(doc.querySelectorAll('[data-item]'))
  var loaded = false

  function S() { return root.SumSum || {} }
  function loggedIn() {
    var A = S().account
    if (A && A.state && A.state.loggedIn) return true
    return !!(root.__SUMSUM_ME && root.__SUMSUM_ME.ok)
  }
  function say(t) { msg.textContent = t; msg.hidden = !t }
  function btnOf(row) { return row.querySelector('[data-rm-want]') }
  function paint(row, on) {
    var b = btnOf(row)
    b.setAttribute('aria-pressed', on ? 'true' : 'false')
    b.textContent = on ? '已点' : '我想要'
  }
  function call(body) {
    return root.fetch('/api/roadmap', body
      ? { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
      : { credentials: 'same-origin' }).then(function (r) {
      return r.json().then(function (d) { return { status: r.status, body: d } })
    })
  }
  function ask(id) {
    try { root.sessionStorage.setItem(PENDING, id) } catch (e) { /* 存不了就回来再点一次 */ }
    var ui = S().accountUI
    if (ui && ui.open) ui.open('register', '注册一个免费账号，就能告诉我们你想要哪个。')
  }
  function send(row, on) {
    var b = btnOf(row)
    var id = row.getAttribute('data-item')
    b.disabled = true
    say('')
    call({ item: id, on: on }).then(function (r) {
      b.disabled = false
      if (r.body && r.body.ok) paint(row, r.body.items.indexOf(id) >= 0)
      else if (r.status === 401) ask(id)
      else say((r.body && r.body.error) || '没记上，稍后再试一次。')
    }).catch(function () {
      b.disabled = false
      say('网络不太好，没记上，稍后再试一次。')
    })
  }

  rows.forEach(function (row) {
    btnOf(row).addEventListener('click', function () {
      if (!loggedIn()) { ask(row.getAttribute('data-item')); return }
      send(row, btnOf(row).getAttribute('aria-pressed') !== 'true')
    })
  })

  function settle() {
    if (loaded || !loggedIn()) return
    loaded = true
    var id = ''
    try { id = root.sessionStorage.getItem(PENDING) || ''; root.sessionStorage.removeItem(PENDING) } catch (e) { /* 读不了当没点过 */ }
    call().then(function (r) {
      if (!r.body || !r.body.ok) return
      rows.forEach(function (row) {
        var item = row.getAttribute('data-item')
        var on = r.body.items.indexOf(item) >= 0
        if (!on && item === id) send(row, true)
        else paint(row, on)
      })
    }).catch(function () { loaded = false })
  }
  settle()
  var A = S().account
  if (A && A.onChange) A.onChange(settle)
})(window)
