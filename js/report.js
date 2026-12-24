/**
 * 「有错？」（2026-12-24）：每页顶栏一个小字入口，登录的人点开选哪里不对、可以补一句话。
 * 自动带上当时是哪一处：识字卡片 = 哪一册哪个字；纸 = 标题、纸号、网址（含种子）和纸上的内容。
 * 纸上的内容去掉了页眉页脚，孩子的档案、打分都不带。入口和弹窗都不上纸（顶栏、.account-dialog 打印时隐藏）。
 * 由 tools/rail.py 以 defer 引入；存在哪、后台怎么看：server/report.js。
 */
;(function (root) {
  'use strict'

  var doc = root.document
  var S = root.SumSum || {}
  var head = doc.querySelector('.work-head')
  if (!head || (S.store && S.store.embed)) return /* 藏在今天页里出题的页面不用 */

  var KINDS = {
    sound: '读音不对', pinyin: '拼音不对', word: '词语或句子不合适', content: '内容写错了', question: '题目有错', answer: '答案错了',
    unclear: '看不懂', video: '讲解视频有错', look: '显示或打印不对', broken: '点了没反应', other: '其他'
  }
  var GAME = ['question', 'answer', 'unclear', 'look', 'other']
  var FLASH = ['content', 'unclear', 'look', 'other']
  var YUWEN = ['content', 'pinyin', 'look', 'other']
  var BY_MODULE = {
    '识字卡片': ['sound', 'pinyin', 'word', 'other'],
    '口算': GAME, '复习卷': GAME, '火柴': GAME, '密码': GAME, '迷宫': GAME, '数织': GAME, '左右': GAME,
    '奥数': ['question', 'answer', 'unclear', 'video', 'look', 'other'],
    '数独': ['question', 'answer', 'unclear', 'video', 'look', 'other'],
    '数学知识点': FLASH, '语文知识点': YUWEN, '识字': YUWEN, '写字': YUWEN, '拼音': YUWEN
  }
  var OTHER = ['content', 'look', 'broken', 'other']

  var dlg = null
  var at = null /* 点开那一刻是哪一处 */
  var busy = false

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    })
  }

  function where() {
    var url = root.location.pathname + root.location.search
    var card = S.shiziCard && S.shiziCard.current && S.shiziCard.current()
    if (card) return { module: '识字卡片', spot: card.book + ' · ' + card.ch, sounds: card.sounds, ref: { url: url, text: card.text } }

    var on = doc.querySelector('.rail-link.active')
    var module = on ? on.getAttribute('data-module') || on.getAttribute('title') : root.location.pathname.indexOf('/mark') === 0 ? '打分' : '其他'
    var cur = S.sheets && S.sheets.current && S.sheets.current()
    var sheets = Array.prototype.slice.call(doc.querySelectorAll('.sheet'))
    var title = doc.querySelector('.sheet .sheet-title')
    var sum = doc.getElementById('work-sum')
    var spot = (cur && cur.info.title) || (title && title.textContent) || (sheets.length && sum && sum.textContent) || ''
    var text = sheets.map(function (s) {
      return Array.prototype.filter.call(s.children, function (x) { return !x.matches('.sheet-head, .sheet-foot') })
        .map(function (x) { return x.textContent }).join(' ')
    }).join('\n').replace(/[ \t\n]+/g, ' ').trim()
    return {
      module: module, spot: spot.replace(/\s+/g, ' ').trim(), sounds: [],
      /* 奥数的网址里没有课和种子，把出题设置带上，才能重新出一张一样的 */
      ref: { url: url, sheet: cur ? cur.id : '', set: cur && module === '奥数' ? String(cur.info.idParts || '') : '', text: text.slice(0, 4000) }
    }
  }

  function radios(name, list) {
    return '<div class="rp-opts">' + list.map(function (x) {
      return '<label><input type="radio" name="' + name + '" value="' + esc(x[0]) + '"><span>' + esc(x[1]) + '</span></label>'
    }).join('') + '</div>'
  }

  function build() {
    dlg = doc.createElement('dialog')
    dlg.className = 'account-dialog rp'
    dlg.setAttribute('aria-labelledby', 'rp-title')
    doc.body.appendChild(dlg)
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg || e.target.closest('[data-rp-close]')) dlg.close()
    })
    dlg.addEventListener('change', paint)
    dlg.addEventListener('submit', function (e) { e.preventDefault(); send() })
  }
  function picked(name) {
    var x = dlg.querySelector('input[name="' + name + '"]:checked')
    return x ? x.value : ''
  }
  function paint() {
    var kind = picked('kind')
    var which = dlg.querySelector('.rp-which')
    if (which) which.hidden = kind !== 'sound'
    dlg.querySelector('[type="submit"]').disabled = busy || !kind
  }
  function say(t) {
    var m = dlg.querySelector('.rp-msg')
    m.textContent = t
    m.hidden = !t
  }

  function open() {
    var A = S.account
    var signedIn = A && A.state && A.state.loggedIn
    if (!signedIn && !(root.__SUMSUM_ME && root.__SUMSUM_ME.ok) && S.accountUI && S.accountUI.open) return S.accountUI.open('login')
    if (!dlg) build()
    at = where()
    busy = false
    dlg.innerHTML =
      '<div class="help-head"><h2 id="rp-title">哪里有错？</h2><button type="button" class="help-close" data-rp-close aria-label="关闭">×</button></div>' +
      '<form class="rp-body">' +
        '<p class="hint">' + esc(at.spot.indexOf(at.module) === 0 ? at.spot : at.module + (at.spot ? ' · ' + at.spot : '')) + '</p>' +
        radios('kind', (BY_MODULE[at.module] || OTHER).map(function (k) { return [k, KINDS[k]] })) +
        (at.sounds.length ? '<div class="rp-which" hidden><p>哪个读音？</p>' + radios('sound', at.sounds.map(function (x, i) { return [i, x.t] })) + '</div>' : '') +
        '<label class="rp-note"><span>补充一句（可以不写）</span><textarea name="note" rows="2" maxlength="200" placeholder="' +
          (at.module === '识字卡片' ? '例如：应该读第二声' : '例如：第 3 题，答案应该是 8') + '"></textarea></label>' +
        '<p class="rp-msg" role="alert" hidden></p>' +
        '<button type="submit" class="btn btn-primary btn-lg" disabled>提交</button>' +
      '</form>'
    dlg.showModal()
  }

  function send() {
    var kind = picked('kind')
    var note = dlg.querySelector('textarea').value.trim()
    if (busy || !kind) return
    var sound = kind === 'sound' ? at.sounds[picked('sound')] : null
    if (kind === 'sound' && at.sounds.length && !picked('sound')) return say('点一下是哪个读音。')
    if (kind === 'other' && !note) return say('写一句哪里不对。')
    busy = true
    say('')
    paint()
    var ref = { url: at.ref.url, sheet: at.ref.sheet, set: at.ref.set, text: at.ref.text, file: sound ? sound.f : '' }
    root.fetch('/api/report', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ module: at.module, spot: at.spot, kind: kind, word: sound ? sound.t : '', note: note, ref: ref })
    }).then(function (r) {
      return r.json().catch(function () { return {} }).then(function (b) {
        if (r.status !== 200 || !b.ok) throw new Error(b.error || '没提交成功，稍后再试。')
      })
    }, function () { throw new Error('网络不通，稍后再试。') }).then(function () {
      dlg.innerHTML = '<div class="rp-body rp-done" role="status"><h2 id="rp-title">收到了，谢谢</h2><p>我们核对后会改。</p>' +
        '<button type="button" class="btn btn-primary btn-lg" data-rp-close>好</button></div>'
      dlg.querySelector('[data-rp-close]').focus()
    }).catch(function (e) {
      busy = false
      say(e.message)
      paint()
    })
  }

  var btn = doc.createElement('button')
  btn.type = 'button'
  btn.className = 'head-report'
  btn.textContent = '有错？'
  btn.title = '发现读音、题目或答案有错，告诉我们'
  btn.setAttribute('aria-haspopup', 'dialog')
  btn.addEventListener('click', open)
  var grow = head.querySelector('.work-grow')
  if (grow) grow.insertAdjacentElement('afterend', btn)
  else head.appendChild(btn)
})(window)
