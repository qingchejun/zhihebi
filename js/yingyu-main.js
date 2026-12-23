/* 2026-12-03 换指纹：边缘缓存曾存到旧内容 */
/* 英语单词（/yingyu）页面：孩子自己在电脑上点。规则在 yingyu-core.js，这里只管显示、声音、存取。
 * 存储（SumSum.store：自动按孩子分开、同步、进备份）：
 *   sumsum:yingyu:words:v1     词 → { ting, shuo }
 *   sumsum:yingyu:day:v1       今天这一组（冻住）
 *   sumsum:yingyu:settings:v1  { perDay, slow } */
(function (root) {
  'use strict'
  var doc = root.document
  var SumSum = root.SumSum
  var C = SumSum.yingyuCore
  var D = SumSum.yingyuData
  var store = SumSum.store
  var K_WORDS = 'sumsum:yingyu:words:v1'
  var K_DAY = 'sumsum:yingyu:day:v1'
  var K_SET = 'sumsum:yingyu:settings:v1'
  var AUDIO = 'img/yingyu/audio/'
  var PIC = 'img/yingyu/pic/'
  var byId = {}
  D.words.forEach(function (w) { byId[w.id] = w })
  var unitTitle = {}
  D.units.forEach(function (u) { unitTitle[u.id] = u.title })

  var stage = doc.getElementById('yy-stage')
  var sumEl = doc.getElementById('work-sum')

  function settings() {
    var s = store.get(K_SET) || {}
    var per = Number(s.perDay)
    return { perDay: per >= 0 && per <= 10 ? per : 4, cap: 25, slow: !!s.slow }
  }
  function words() { return store.get(K_WORDS) || {} }

  /* 今天这一组：存着的是今天的就接着做，不是就重新组 */
  function loadDay() {
    var t = C.today()
    var d = store.get(K_DAY)
    if (d && d.date === t && Array.isArray(d.items)) return d
    d = C.buildDay(D, words(), settings(), t)
    store.set(K_DAY, d)
    return d
  }

  /* ---- 声音：同一时间只放一个 ---- */
  var player = new Audio()
  function play(file) {
    try {
      player.onended = null
      player.pause()
      player.src = AUDIO + file + '.mp3'
      var p = player.play()
      if (p && p.catch) p.catch(function () {})
    } catch (e) {}
  }
  function sayWord(w, slow) { play(w.id + (slow ? '-slow' : '')) }
  /* 换题时要作废的定时器（自动播放、录音 4 秒自动停）：快点「下一个」不会把上一题的声音放到新卡上 */
  var timers = []
  function later(fn, ms) { timers.push(setTimeout(fn, ms)) }
  function clearLater() { timers.forEach(clearTimeout); timers = [] }

  function el(tag, cls, text) {
    var e = doc.createElement(tag)
    if (cls) e.className = cls
    if (text != null) e.textContent = text
    return e
  }
  function picOrWord(w, big) {
    if (w.pic) {
      var img = el('img', big ? 'yy-pic yy-pic-big' : 'yy-pic')
      img.src = PIC + w.id + '.png'
      img.alt = ''
      img.draggable = false
      return img
    }
    return el('span', big ? 'yy-word yy-word-big' : 'yy-word', w.en)
  }
  /* 例句里把这个词加粗（a (an) 找 a；不分大小写；整词匹配） */
  function sentence(w) {
    var span = el('span')
    var key = w.en.replace(/\s*\(.*\)$/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/'/g, "['’]")
    var re = new RegExp('(^|[^A-Za-z\'’])(' + key + '(?:e?s)?)(?![A-Za-z])', 'i')
    var m = re.exec(w.s)
    if (!m) { span.textContent = w.s; return span }
    var at = m.index + m[1].length
    span.appendChild(doc.createTextNode(w.s.slice(0, at)))
    span.appendChild(el('b', 'yy-hit', m[2]))
    span.appendChild(doc.createTextNode(w.s.slice(at + m[2].length)))
    return span
  }
  function speakBtn(label, onClick, cls) {
    var b = el('button', 'yy-speak' + (cls ? ' ' + cls : ''))
    b.type = 'button'
    b.title = label
    b.setAttribute('aria-label', label)
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>'
    b.addEventListener('click', onClick)
    return b
  }

  /* ---- 跟读录音：只在内存里，回放完就丢 ---- */
  var rec = { stream: null, mr: null, url: '', gen: 0 }
  function recordUI(w) {
    var box = el('div', 'yy-rec')
    var go = el('button', 'btn yy-rec-go', '跟读录音')
    go.type = 'button'
    var back = el('button', 'btn yy-rec-back', '听我读的')
    back.type = 'button'
    back.hidden = true
    var tip = el('span', 'yy-rec-tip')
    box.appendChild(go)
    box.appendChild(back)
    box.appendChild(tip)
    if (!(root.navigator.mediaDevices && root.MediaRecorder)) { go.disabled = true; tip.textContent = '这台电脑录不了音'; return box }
    go.addEventListener('click', function () {
      if (rec.mr && rec.mr.state === 'recording') { rec.mr.stop(); return }
      var gen = rec.gen
      root.navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        /* 等麦克风授权的时候已经换题了：立刻关掉，不在旧卡上录 */
        if (gen !== rec.gen) { stream.getTracks().forEach(function (t) { t.stop() }); return }
        rec.stream = stream
        var chunks = []
        var mr = rec.mr = new root.MediaRecorder(stream)
        mr.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data) }
        mr.onstop = function () {
          clearTimeout(rec.timer)
          stream.getTracks().forEach(function (t) { t.stop() })
          if (gen !== rec.gen) return
          if (rec.url) root.URL.revokeObjectURL(rec.url)
          rec.url = root.URL.createObjectURL(new Blob(chunks, { type: mr.mimeType || 'audio/webm' }))
          go.textContent = '再录一次'
          go.classList.remove('is-rec')
          back.hidden = false
          tip.textContent = ''
          playMine()
        }
        mr.start()
        go.textContent = '读完了'
        go.classList.add('is-rec')
        tip.textContent = '正在录音…'
        clearTimeout(rec.timer)
        rec.timer = setTimeout(function () { if (mr.state === 'recording') mr.stop() }, 4000)
      }).catch(function () { tip.textContent = '没拿到麦克风（浏览器里允许一下）' })
    })
    function playMine() {
      /* 先放标准音，再放自己的，听差别 */
      if (!rec.url) return
      sayWord(w, settings().slow)
      player.onended = function () {
        player.onended = null
        try { player.src = rec.url; player.play() } catch (e) {}
      }
    }
    back.addEventListener('click', playMine)
    return box
  }
  function stopRec() {
    rec.gen++
    clearTimeout(rec.timer)
    if (rec.mr && rec.mr.state === 'recording') { rec.mr.onstop = null; rec.mr.stop() }
    if (rec.stream) rec.stream.getTracks().forEach(function (t) { t.stop() })
    if (rec.url) root.URL.revokeObjectURL(rec.url)
    rec.mr = null
    rec.stream = null
    rec.url = ''
    player.onended = null
  }

  /* ---- 画面 ---- */
  var day
  function counts(d) {
    var c = { rev: 0, fresh: 0, quiz: 0 }
    d.items.forEach(function (it) {
      if (it.type === 'ting' || it.type === 'shuo') c.rev++
      else if (it.type === 'new') c.fresh++
    })
    return c
  }
  function progress() {
    var bar = el('div', 'yy-progress')
    var fill = el('span')
    fill.style.width = Math.round(day.pos / Math.max(1, day.items.length) * 100) + '%'
    bar.appendChild(fill)
    return bar
  }
  function known() {
    var w = words()
    return Object.keys(w).filter(function (id) { return w[id].ting && (w[id].ting.out || w[id].ting.lv >= 1) }).length
  }

  var shownAt = 0
  function render() {
    stopRec()
    clearLater()
    shownAt = Date.now()
    stage.innerHTML = ''
    sumEl.textContent = '认得 ' + known() + ' 个词'
    if (day.pos >= day.items.length) return renderDone()
    if (!renderStart.seen) return renderStart() /* 打开页面先点一下：浏览器要有一次点击才肯自动放声音（做到一半刷新也一样） */
    var it = day.items[day.pos]
    var w = byId[it.id]
    if (!w) { next(true); return }
    stage.appendChild(progress())
    if (it.type === 'new') renderNew(w)
    else if (it.type === 'shuo') renderSay(w, it)
    else renderListen(w, it)
  }

  function renderStart() {
    var c = counts(day)
    var card = el('div', 'yy-card yy-start')
    var resume = day.pos > 0
    card.appendChild(el('div', 'yy-hello', resume ? '接着学今天的单词' : '今天的英语单词'))
    var line = el('div', 'yy-plan')
    if (c.rev) line.appendChild(el('span', '', '复习 ' + c.rev + ' 个'))
    if (c.fresh) line.appendChild(el('span', '', '新词 ' + c.fresh + ' 个'))
    if (!c.rev && !c.fresh) line.appendChild(el('span', '', '今天没有要学的'))
    card.appendChild(line)
    if (day.onlyReview) card.appendChild(el('p', 'yy-note', '要复习的词比较多，今天只复习，不学新词。'))
    if (resume) { line.innerHTML = ''; line.appendChild(el('span', '', '还剩 ' + (day.items.length - day.pos) + ' 题')) }
    var go = el('button', 'btn btn-primary btn-lg yy-go', resume ? '接着做' : '开始')
    go.type = 'button'
    go.addEventListener('click', function () { renderStart.seen = true; if (!resume) play('zh-start'); render() })
    card.appendChild(go)
    stage.appendChild(card)
    if (!day.items.length) go.hidden = true
  }

  function renderNew(w) {
    var card = el('div', 'yy-card yy-new')
    card.appendChild(el('span', 'yy-tag', '新单词 · ' + (unitTitle[w.unit] || '')))
    if (w.pic) card.appendChild(picOrWord(w, true)) /* 没图的词不再单独放一个大字（原来同一个词上下写了两遍） */
    var row = el('div', 'yy-row' + (w.pic ? '' : ' yy-row-big'))
    row.appendChild(el('span', 'yy-en', w.en))
    row.appendChild(speakBtn('听单词', function () { sayWord(w, false) }))
    row.appendChild(speakBtn('慢慢读', function () { sayWord(w, true) }, 'yy-slow'))
    card.appendChild(row)
    var sent = el('div', 'yy-sent')
    sent.appendChild(sentence(w))
    sent.appendChild(speakBtn('听句子', function () { play(w.sa) }, 'yy-small'))
    card.appendChild(sent)
    var zh = el('button', 'yy-zh', '中文？')
    zh.type = 'button'
    zh.addEventListener('click', function () { zh.textContent = w.zh; zh.classList.add('is-open') })
    card.appendChild(zh)
    card.appendChild(recordUI(w))
    var go = el('button', 'btn btn-primary btn-lg yy-go', '记住了')
    go.type = 'button'
    go.addEventListener('click', function () { if (fresh()) return; next(true) })
    card.appendChild(go)
    stage.appendChild(card)
    later(function () { sayWord(w, settings().slow) }, 250)
  }

  function renderListen(w, it) {
    var card = el('div', 'yy-card yy-listen')
    var big = speakBtn('再听一遍', function () { sayWord(w, settings().slow) }, 'yy-speak-big')
    card.appendChild(big)
    card.appendChild(el('p', 'yy-ask', w.pic ? '听一听，点出你听到的' : '听一听，点出你听到的单词'))
    var grid = el('div', 'yy-grid' + (w.pic ? '' : ' yy-grid-words'))
    var opts = C.options(D, words(), w.id, day.date + ':' + day.pos)
    var done = false
    opts.forEach(function (id) {
      var o = byId[id]
      var b = el('button', 'yy-opt')
      b.type = 'button'
      b.appendChild(picOrWord(o, false))
      b.addEventListener('click', function () {
        if (done) return
        done = true
        var ok = id === w.id
        b.classList.add(ok ? 'is-right' : 'is-wrong')
        if (!ok) grid.querySelectorAll('.yy-opt')[opts.indexOf(w.id)].classList.add('is-right')
        reveal(card, w, ok)
        record(ok)
      })
      grid.appendChild(b)
    })
    card.appendChild(grid)
    stage.appendChild(card)
    later(function () { sayWord(w, settings().slow) }, 250)
  }

  function renderSay(w) {
    var card = el('div', 'yy-card yy-say')
    card.appendChild(el('p', 'yy-ask', '看图，说出英文'))
    card.appendChild(picOrWord(w, true))
    var show = el('button', 'btn btn-lg yy-go', '说完了，听答案')
    show.type = 'button'
    show.addEventListener('click', function () {
      show.remove()
      var row = el('div', 'yy-row')
      row.appendChild(el('span', 'yy-en', w.en))
      row.appendChild(speakBtn('再听一遍', function () { sayWord(w, false) }))
      card.appendChild(row)
      sayWord(w, false)
      var judge = el('div', 'yy-judge')
      var yes = el('button', 'btn btn-lg yy-yes', '我说对了')
      var no = el('button', 'btn btn-lg yy-no', '没说对')
      yes.type = no.type = 'button'
      function pick(ok) { judge.remove(); record(ok, true); reveal(card, w, ok, true) }
      yes.addEventListener('click', function () { pick(true) })
      no.addEventListener('click', function () { pick(false) })
      judge.appendChild(yes)
      judge.appendChild(no)
      card.appendChild(judge)
    })
    card.appendChild(show)
    stage.appendChild(card)
    later(function () { play('zh-say') }, 250)
  }

  /* 答完：对了一句「对啦」，错了再读一遍正确的；然后「下一个」 */
  function reveal(card, w, ok, quiet) {
    var box = el('div', 'yy-reveal ' + (ok ? 'is-right' : 'is-wrong'))
    box.appendChild(el('span', 'yy-mark', ok ? '对啦！' : '是这个：'))
    box.appendChild(el('span', 'yy-en', w.en))
    box.appendChild(el('span', 'yy-zh-inline', w.zh))
    card.appendChild(box)
    if (!quiet) {
      if (ok) play('zh-right')
      else later(function () { sayWord(w, true) }, 150)
    }
    shownAt = Date.now()
    var go = el('button', 'btn btn-primary btn-lg yy-go', '下一个')
    go.type = 'button'
    go.addEventListener('click', function () { if (fresh()) return; render() })
    card.appendChild(go)
    try { go.focus({ preventScroll: true }) } catch (e) {}
    go.scrollIntoView({ block: 'nearest' })
  }

  /* 新画面刚出来 0.4 秒内的点击不算：连点两下「下一个」不会把下一张卡跳过去 */
  function fresh() { return Date.now() - shownAt < 400 }

  function record(ok) {
    var st = C.answer(day, words(), day.pos, ok, C.today())
    store.set(K_WORDS, st.words)
    day = st.day
    store.set(K_DAY, day)
    sumEl.textContent = '认得 ' + known() + ' 个词'
  }
  function next() {
    var st = C.answer(day, words(), day.pos, true, C.today())
    day = st.day
    store.set(K_DAY, day)
    render()
  }

  function renderDone() {
    var c = counts(day)
    var card = el('div', 'yy-card yy-done')
    card.appendChild(el('div', 'yy-hello', day.items.length ? '今天的单词学完啦！' : '今天没有要学的'))
    var big = el('div', 'yy-big')
    big.appendChild(el('b', '', String(known())))
    big.appendChild(el('span', '', '个词你听得懂了'))
    card.appendChild(big)
    if (c.fresh) card.appendChild(el('p', 'yy-note', '今天学了 ' + c.fresh + ' 个新词，明天会再考考你。'))
    stage.appendChild(card)
    if (day.items.length) play('zh-done')
  }

  /* ---- 家长设置（页头右边） ---- */
  function bindSettings() {
    var per = doc.getElementById('yy-per')
    var slow = doc.getElementById('yy-slowset')
    var s = settings()
    per.value = String(s.perDay)
    slow.checked = s.slow
    per.addEventListener('change', function () {
      var v = store.get(K_SET) || {}
      v.perDay = Number(per.value)
      store.set(K_SET, v)
      /* 今天还没开始做就按新的数量重组 */
      if (day.pos === 0) { store.set(K_DAY, null); day = loadDay(); render() } /* 写空值，不删键：删除不会同步 */
    })
    /* 重置：清空这个孩子的单词记录、今天重新组（设置保留）。
       不用 remove：删除不会同步，云端的旧记录下次会被拉回来；写一个空记录（新的时间）才能盖过去 */
    doc.getElementById('yy-reset').addEventListener('click', function () {
      if (!root.confirm('清空这个孩子的英语单词记录，从第一个词重新开始？\n（每天新词数、慢速发音这些设置保留）')) return
      store.set(K_WORDS, {})
      day = C.buildDay(D, {}, settings(), C.today())
      store.set(K_DAY, day)
      renderStart.seen = false
      render()
    })
    slow.addEventListener('change', function () {
      var v = store.get(K_SET) || {}
      v.slow = slow.checked
      store.set(K_SET, v)
    })
  }

  day = loadDay()
  bindSettings()
  render()
  doc.documentElement.setAttribute('data-sumsum-ready', '1')
})(window)
