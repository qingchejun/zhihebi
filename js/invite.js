/**
 * 邀请朋友页（invite.html，2026-12-24）：积分和兑换、发给朋友的话、邀请记录、兑换记录。
 * 数据和规则都在服务器（/api/invite，server/points-core.js），这里只管显示。
 */
;(function (root) {
  'use strict'

  var doc = root.document
  var box = doc.querySelector('[data-iv]')
  var data = null
  var note = ''
  /* 兑换编号：网断了再点，还是同一个编号，服务器不会扣两次；换成了才换新的 */
  var tryId = newId()

  function newId() {
    var b = root.crypto.getRandomValues(new Uint8Array(16))
    return Array.prototype.map.call(b, function (x) { return (x < 16 ? '0' : '') + x.toString(16) }).join('')
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    })
  }
  function md(t) { var d = new Date(t); return (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日' }
  function ymd(t) { return new Date(t).getFullYear() + ' 年 ' + md(t) }
  function squares(n, of, big) {
    var out = ''
    for (var i = 0; i < of; i++) out += '<i' + (i < n ? ' class="on"' : '') + '></i>'
    return '<span class="iv-sq' + (big ? ' big' : '') + '" role="img" aria-label="' + of + ' 格，勾了 ' + n + ' 格">' + out + '</span>'
  }
  function showCode(c) { return c.slice(0, 4) + '-' + c.slice(4) }
  function message() {
    return '我家孩子在用「纸和笔」的练习纸：每天打印一页，做完扫码点出错题，第二天接着练错的。从这里注册，送 14 天会员：' + data.link +
      '\n换到电脑上注册，就填推荐码 ' + data.code + '。'
  }

  function stateText(enough) {
    if (data.next_at > Date.now()) return '一年里最多换 2 次，' + ymd(data.next_at) + '以后能再换。积分不会过期。'
    if (data.forever) return '你已经是永久会员，换到的是邀请码，可以送给朋友。码会留在这一页，用没用掉都看得到。'
    if (data.full_until > Date.now()) return '会员用到 ' + ymd(data.full_until) + '，' + (enough ? '换了' : '满 ' + data.cost + ' 分就能换，') + '接在后面加一年。'
    return enough ? '换了马上生效，从今天起一年。' : '满 ' + data.cost + ' 分就能换，从换的那天起一年。'
  }
  function friendRow(f) {
    var ok = f.state === 'credited'
    var end = ok ? '<span class="iv-ok">+' + data.per + ' 到账</span>' + (f.bonus ? '<br><span class="iv-ok">+' + f.bonus + ' 付费奖励</span>' : '')
      : f.state === 'no' ? '<span class="iv-no">没达到条件</span>'
      : f.state === 'unverified' ? '还没验证邮箱'
      : '还差 ' + (2 - f.days) + ' 天，' + md(f.until) + '前'
    return '<tr><td><b>' + esc(f.mail) + '</b></td><td>' + squares(f.days, 2) + '</td><td>' + end + '</td></tr>'
  }
  function table(rows, head) {
    return '<table class="iv-table">' + (head ? '<thead><tr>' + head.map(function (h) { return '<th scope="col">' + h + '</th>' }).join('') + '</tr></thead>' : '') + '<tbody>' + rows.join('') + '</tbody></table>'
  }

  function render() {
    var left = Math.max(0, data.cost - data.points)
    var can = !left && !(data.next_at > Date.now())
    var codes = data.log.filter(function (x) { return x.code })
    box.innerHTML =
      '<div class="hy-box"><div class="iv-top"><div class="iv-n">' + data.points + '<small>分可以用</small></div>' +
        '<div class="iv-five">' + squares(Math.max(0, Math.min(5, Math.floor(data.points / data.per))), 5, true) +
        '<p>每 ' + data.per + ' 分打一个勾，满 5 个换一年' + (left ? '，还差 ' + left + ' 分' : '') + '</p></div></div>' +
        '<div class="iv-acts"><button type="button" class="btn' + (can ? ' btn-primary' : '') + '" data-iv-redeem' + (can ? '' : ' disabled') + '>' +
          data.cost + (data.forever ? ' 分换一张一年的邀请码' : ' 分换一年会员') + '</button></div>' +
        '<p class="iv-hint" data-iv-note role="status">' + esc(note || stateText(!left)) + '</p></div>' +
      (codes.length ? '<h3>换到的邀请码</h3>' + table(codes.map(function (x) {
        return '<tr><td><span class="iv-code">' + esc(showCode(x.code)) + '</span></td><td>一年 · ' + (x.used ? '已经用掉' : x.revoked ? '已作废' : '还没用') + '</td><td>' +
          (x.used || x.revoked ? '' : '<button type="button" class="btn btn-sm" data-iv-copy="' + esc(showCode(x.code)) + '">复制</button>') + '</td></tr>'
      })) : '') +
      '<h3>发给朋友</h3><p class="iv-msg">' + esc(message()).replace('\n', '<br>') + '</p>' +
      '<div class="iv-acts"><button type="button" class="btn btn-primary" data-iv-copy="msg">复制整段，去微信粘贴</button>' +
        '<button type="button" class="btn" data-iv-copy="' + esc(data.link) + '">只复制链接</button></div>' +
      '<p class="iv-hint">你的推荐码：<span class="iv-code">' + esc(data.code) + '</span></p>' +
      '<h3>邀请记录</h3>' + (data.friends.length ? table(data.friends.map(friendRow), ['朋友', '用过几天', '积分'])
        : '<p class="iv-hint">还没有朋友注册。发出去以后，朋友走到哪一步会写在这里。</p>') +
      (data.log.length ? '<h3>兑换记录</h3>' + table(data.log.map(function (x) {
        return '<tr><td>' + ymd(x.at) + '</td><td>' + (x.kind === 'paid-cancel' ? '收回付费奖励' : x.kind !== 'redeem' ? '取消一笔邀请' : x.code ? '换一张一年的邀请码' : '换一年会员') + '</td><td><b>' + x.delta + '</b></td></tr>'
      })) : '')
  }

  function copy(text) {
    if (root.navigator.clipboard && root.navigator.clipboard.writeText) return root.navigator.clipboard.writeText(text).catch(function () { return old(text) })
    return Promise.resolve(old(text))
  }
  /* 微信里的浏览器常常不给用新的复制接口 */
  function old(text) {
    var t = doc.createElement('textarea')
    t.value = text
    t.style.cssText = 'position:fixed;top:0;opacity:0'
    doc.body.appendChild(t)
    t.select()
    var ok = false
    try { ok = doc.execCommand('copy') } catch (e) { /* 下面按没复制上处理 */ }
    t.remove()
    if (!ok) throw new Error('copy')
  }

  function call(body) {
    return root.SumSum.account.request('/api/invite', body)
  }
  function load() {
    call().then(function (r) {
      if (r.status === 401) { root.location.href = '/?next=%2Finvite'; return }
      if (r.status !== 200) throw new Error('load')
      data = r.body
      render()
    }).catch(function () {
      box.innerHTML = '<p class="iv-hint">没打开，可能是网络不好。<button type="button" class="link-btn" data-iv-load>再试一次</button></p>'
    })
  }

  box.addEventListener('click', function (e) {
    var b = e.target.closest('button')
    if (!b) return
    if (b.hasAttribute('data-iv-load')) return load()
    var c = b.getAttribute('data-iv-copy')
    if (c) {
      var was = b.textContent
      new Promise(function (ok) { ok(copy(c === 'msg' ? message() : c)) }).then(function () { b.textContent = '复制好了' }, function () { b.textContent = '没复制上，长按文字复制' })
        .then(function () { root.setTimeout(function () { b.textContent = was }, 2000) })
      return
    }
    if (!b.hasAttribute('data-iv-redeem')) return
    b.disabled = true
    call({ id: tryId }).then(function (r) {
      if (r.status === 200) {
        tryId = newId()
        data = r.body
        note = data.forever ? '换好了，邀请码在下面，复制了发给朋友。' : '换好了，会员用到 ' + ymd(data.full_until) + '。'
        render()
        var A = root.SumSum.account
        if (!data.forever) A.setLogin(A.state.email, A.state.admin, 'full', 'free', data.full_until, false)
        return
      }
      b.disabled = false
      box.querySelector('[data-iv-note]').textContent = r.body.error || '没换成，稍后再试一次。'
    }).catch(function () {
      b.disabled = false
      box.querySelector('[data-iv-note]').textContent = '网络不好，再点一次。不会重复扣分。'
    })
  })

  load()
})(window)
