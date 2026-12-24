/**
 * 识字页「识字」页签：用卡片学字（2026-12-23）。规则在 js/shizi-card-core.js。
 * 内容：一上免费，在 js/shizi-card-data.js；其余几册是会员的，选到才从 /api/shizi/cards 取，服务器验会员（2026-12-24）。
 *
 * 只记两样：学过哪些课（一课一条）、上次学到哪课。不写错字集、不写今日卷、不改「学校学到」——
 * 学卡片和考字是两回事，tools/e2e-shizi-card-browser.py 盯着那三份数据一个字节不变。
 * 和「复习」只通过 js/shizi-main.js 给的 setView 相连。
 */
(function (root) {
  'use strict'

  var doc = root.document
  var S = root.SumSum
  var C = S.shiziCardCore
  var FREE = 'rj1a'
  var MEMBER = S.shiziCardMember /* 会员的册 → 内容指纹 */
  var HONGEN = S.shizi.HONGEN /* 某恩识字：不是课本，排在四册后面 */
  var BOOKS = Object.keys(S.shiziRjData.BOOKS).concat(HONGEN).filter(function (b) { return b === FREE || MEMBER[b] })
  var loaded = S.shiziCardData /* 册 → 字 → 卡片；会员的册取到了也放这里 */
  var BOOK = '' /* 正在学的册，第一次 show 时定 */
  var lessons = []
  var AUDIO = 'img/shizi/audio/'
  var SPEAKER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>'

  var box = doc.getElementById('learn')
  var panel = doc.getElementById('learn-panel')
  var app = null /* js/shizi-main.js 给的 { setView, settings } */
  var shown = false
  var group = null /* 'wrong' 或第几课 */
  var chars = []
  var round = null /* 空 = 卡片还没拿到，看 state */
  var state = '' /* loading 正在取 / fail 没取到 / lock 会员的册 */

  /* ---------- 哪一册 ---------- */

  function canUse(b) { return b === FREE || (!!MEMBER[b] && S.fullLock.isFull()) }
  function short(b) { return b === HONGEN ? '某恩识字' : S.shiziRjData.BOOKS[b].short }
  function fullName(b) { return b === HONGEN ? short(b) : S.shiziRjData.BOOKS[b].name }
  function lessonsOf(b) { return b === HONGEN ? C.screenLessons(S.shiziData.SCREENS) : S.shizi.lessonsOf(b) }
  /* 孩子该学哪册：复习里选了某恩就是某恩 → 档案 → 复习里选的课本 */
  function kidBook() {
    if (app.settings().book === HONGEN) return HONGEN
    var kid = S.profile && S.profile.get(S.store)
    var b = kid ? S.profile.yuwenBook(kid) : app.settings().book
    return S.shiziRjData.BOOKS[b] ? b : ''
  }
  function home() { return C.homeBook(kidBook(), canUse, FREE) }
  function use(b) {
    BOOK = b
    lessons = lessonsOf(b)
  }

  var where = {} /* 字 → 出现过的册 */
  BOOKS.forEach(function (b) {
    lessonsOf(b).forEach(function (l) {
      l.chars.forEach(function (ch) {
        where[ch] = where[ch] || []
        if (where[ch].indexOf(b) < 0) where[ch].push(b)
      })
    })
  })
  function bookOf(ch) { return C.bookFor(where[ch] || [], kidBook(), canUse) }
  function wrong() { return C.wrongGroup(S.shiziMark.all(), bookOf) }
  function cardOf(ch) { return loaded[group === 'wrong' ? bookOf(ch) : BOOK][ch] }

  function fetchBook(b) {
    var ctl = new root.AbortController()
    var timer = setTimeout(function () { ctl.abort() }, 30000)
    return root.fetch('/api/shizi/cards?book=' + b + '&v=' + MEMBER[b], { signal: ctl.signal }).then(function (r) {
      if (!r.ok) throw Object.assign(new Error(r.status), { locked: r.status === 403 })
      return r.json()
    }).then(function (x) {
      clearTimeout(timer)
      loaded[b] = x
    }, function (e) {
      clearTimeout(timer)
      throw e
    })
  }

  /* ---------- 进度 ---------- */

  function save(key, value) {
    var first = S.store.getString(key) == null
    S.store.set(key, value)
    /* store 把头一次写入当成「页面自己生成的默认值」，云端有就让云端赢；这里是孩子真学了 */
    if (first && key !== C.AT_KEY) S.store.stampNow([key]) /* 学到哪课除外：新设备还没同步完就翻了一张，别盖掉云端的 */
  }
  function doneAt(i) { return !!S.store.get(C.doneKey(BOOK, i)) }
  function lastAt() {
    var v = S.store.get(C.AT_KEY)
    return v && v.book === BOOK ? v.i : 0
  }
  function saveAt(i) {
    var v = S.store.get(C.AT_KEY)
    var h = home()
    if (lastAt() !== i || v.home !== h) save(C.AT_KEY, { book: BOOK, i: i, home: h })
  }
  function resumeLesson() {
    var s = app.settings()
    var done = 0 /* 换过册再换回来：「上次学到」记的是另一册，从学过的最后一课往后接 */
    lessons.forEach(function (l) { if (doneAt(l.i)) done = l.i })
    return C.startLesson(lessons, lastAt() || (done && (C.nextLesson(lessons, done) || done)), s.book === BOOK && BOOK !== HONGEN ? s.lesson : 0) /* 某恩下存着的「学校学到」是课本的 */
  }

  /* ---------- 声音 ----------
   * 先整个取下来再放（blob）：下一张能提前取好，翻面马上出声；取过的离线缓存（sw.js）也存得住。
   * 直接给网址的话浏览器是分段要的，离线缓存不存。还没取到时才直接给网址——
   * iPhone 要求在点按那一下里就开始放，等取完再放会被拦。 */
  var player = new Audio()
  var blobs = {} /* 文件名 → 取好的地址；null = 正在取 */
  var failed = {}
  var playing = 0

  function load(file) {
    if (!file || blobs[file] !== undefined) return
    blobs[file] = null
    root.fetch(AUDIO + file + '.mp3').then(function (r) {
      if (!r.ok) throw new Error(r.status)
      return r.blob()
    }).then(function (b) {
      blobs[file] = root.URL.createObjectURL(b)
      if (failed[file]) { delete failed[file]; paintSounds() }
    }).catch(function () {
      delete blobs[file]
      fail(file)
    })
  }
  function fail(file) {
    failed[file] = true
    paintSounds()
  }
  function stop() {
    playing++
    player.pause()
    mark('')
  }
  function play(file) {
    stop()
    if (!file) return
    var id = playing
    if (!blobs[file]) load(file)
    player.src = blobs[file] || AUDIO + file + '.mp3?live=1'
    mark(file)
    player.onended = function () { if (id === playing) mark('') }
    player.play().then(function () {
      if (failed[file]) { delete failed[file]; paintSounds() }
    }).catch(function (e) {
      if (id !== playing) return
      mark('')
      /* 浏览器不让自动出声：不是读音的问题，点一下喇叭就行 */
      if (e && (e.name === 'NotAllowedError' || e.name === 'AbortError')) return
      fail(file)
    })
  }
  function sayButtons() { return Array.prototype.slice.call(box.querySelectorAll('[data-say]')) }
  function mark(file) {
    sayButtons().forEach(function (b) { b.classList.toggle('on', b.dataset.say === file) })
  }
  function paintSounds() {
    var bad = 0
    sayButtons().forEach(function (b) {
      var x = !!failed[b.dataset.say]
      if (x) bad++
      b.classList.toggle('is-bad', x)
    })
    var note = box.querySelector('.lc-bad')
    if (note) note.hidden = !bad
  }

  /* ---------- 学 ---------- */

  /* g：'wrong'、第几课；0 = 选了会员的册但没开通。keepPick：手机上选课的弹层先别收 */
  var ticket = 0
  function begin(g, keepPick) {
    var id = ++ticket
    group = g
    round = null
    chars = g === 'wrong' ? wrong().chars : g ? lessons[g - 1].chars : []
    if (!keepPick) closePick()
    var miss = (g === 'wrong' ? chars.map(bookOf) : [BOOK]).filter(function (b, i, all) { return !loaded[b] && all.indexOf(b) === i })
    if (!g || miss.some(function (b) { return !canUse(b) })) state = 'lock'
    else if (miss.length) state = 'loading'
    else {
      state = ''
      round = C.start(chars)
    }
    draw()
    if (state !== 'loading') return
    Promise.all(miss.map(fetchBook)).then(function () {
      if (id === ticket) begin(g, true)
    }, function (e) {
      if (id !== ticket) return
      state = e.locked ? 'lock' : 'fail'
      draw()
    })
  }

  function pickBook(b) {
    use(b)
    begin(canUse(b) ? resumeLesson() : 0, canUse(b))
  }

  function act(name) {
    if (name === 'again') return begin(group)
    var ch = C.current(round)
    if (name === 'flip') {
      if (!ch || round.back) return
      C.flip(round)
      if (group !== 'wrong') saveAt(group)
      draw()
      play(C.voiceOf(cardOf(ch)))
    } else if (name === 'yes' || name === 'no') {
      if (!round.back) return
      C.answer(round, name === 'yes')
      if (!C.left(round) && group !== 'wrong') finish(group)
      draw()
    } else if (name === 'next') begin(group === 'wrong' ? resumeLesson() : C.nextLesson(lessons, group))
  }

  /* 学完一课：记上学过，下次打开从下一课接着学 */
  function finish(i) {
    var d = new Date()
    var p = function (n) { return (n < 10 ? '0' : '') + n }
    save(C.doneKey(BOOK, i), d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()))
    saveAt(C.nextLesson(lessons, i) || i)
  }

  /* ---------- 画 ---------- */

  function title() {
    return group === 'wrong' ? '没认出的 ' + chars.length + ' 个字' : short(BOOK) + (group ? ' · ' + S.shizi.lessonLabel(lessons[group - 1]) : '')
  }
  function top(count) {
    return '<div class="lc-bar"><button type="button" class="lc-where" data-pick aria-haspopup="true"><span>' + title() + '</span>' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button><span class="lc-count">' + count + '</span></div>'
  }
  function word(w, ch) {
    var text = Array.from(w[0]).map(function (x) { return x === ch ? x : '<s>' + x + '</s>' }).join('')
    var py = '<span class="lc-py">' + w[1] + '</span>'
    return w[2]
      ? '<button type="button" class="lc-word" data-say="' + C.wordFile(w[0]) + '" aria-label="听「' + w[0] + '」">' + py + '<b>' + text + SPEAKER + '</b></button>'
      : '<div class="lc-word">' + py + '<b>' + text + '</b></div>'
  }
  function backHTML(ch) {
    var c = cardOf(ch)
    return c.r.map(function (r) {
      var say = '<span class="lc-py">' + r[0] + '</span>'
      return '<div class="lc-read"><div class="lc-head"><b>' + ch + '</b>' +
        (r[1] ? '<button type="button" class="lc-say" data-say="' + r[1] + '" aria-label="听读音">' + say + SPEAKER + '</button>' : '<span class="lc-say">' + say + '</span>') +
        '</div><div class="lc-words">' + r[2].map(function (w) { return word(w, ch) }).join('') + '</div></div>'
    }).join('') +
      (c.s ? '<div class="lc-split">' + c.s.join('<i>+</i>') + '<i>→</i>' + ch + '</div>' : '') +
      '<p class="lc-line">' + c.t + '</p>'
  }

  /* 卡片还没拿到：正在取 / 没取到 / 要开通会员 */
  function waitHTML() {
    if (state === 'lock') {
      return top('') + S.fullLock.html((BOOK === FREE ? '这几个字' : short(BOOK)) + '的识字卡片是会员功能', '一年级上册的 280 个字免费学；会员还能学一年级下册、二年级上下册和某恩识字的字。')
    }
    return top('') + '<div class="lc-card lc-done" tabindex="-1" role="status"><p>' + (state === 'fail' ? '卡片没取到，看看网络，再试一次' : '正在取卡片…') + '</p></div>' +
      (state === 'fail' ? '<div class="lc-acts"><button type="button" class="p" data-act="again">再试一次</button></div>' : '')
  }

  function draw() {
    if (!shown) return
    stop()
    if (!round) {
      box.innerHTML = waitHTML()
      if (state === 'lock') S.fullLock.bind(box)
      return drawPanel()
    }
    var ch = C.current(round)
    /* 正按着键盘或读屏软件用：重画以后焦点还留在卡片上 */
    var had = box.contains(doc.activeElement)
    var html
    if (!ch) {
      var more = group === 'wrong' || C.nextLesson(lessons, group)
      html = top('学完了') +
        '<div class="lc-card lc-done" tabindex="-1"><h2>' + (more ? (group === 'wrong' ? '没认出的' : '这一课') + ' ' + chars.length + ' 个字学完了' : '这一册学完了') + '</h2>' +
        '<div class="lc-chars">' + chars.map(function (x) { return '<span>' + x + '</span>' }).join('') + '</div>' +
        '<p>' + (group === 'wrong' ? '之后的今日卷里还会再考' : '可以休息一下了') + '</p></div>' +
        '<div class="lc-acts"><button type="button" data-act="again">再来一遍</button>' +
        (more ? '<button type="button" class="p" data-act="next">' + (group === 'wrong' ? '学新课' : '下一课') + '</button>' : '') + '</div>'
    } else {
      var count = '认识 ' + (round.total - C.left(round)) + ' / ' + round.total
      if (round.back) {
        html = top(count) + '<div class="lc-card' + (cardOf(ch).r.length > 1 ? ' lc-two' : '') + '" tabindex="-1">' + backHTML(ch) + '<p class="lc-bad" role="status" hidden>读音没加载出来，点喇叭再试</p></div>' +
          '<div class="lc-acts"><button type="button" data-act="no">还不认识</button><button type="button" class="p" data-act="yes">认识</button></div>' +
          '<p class="lc-keys">键盘：← 还不认识　→ 认识　空格再听一遍</p>'
      } else {
        html = top(count) + '<button type="button" class="lc-card lc-front" data-act="flip" aria-label="' + ch + '，看答案">' + ch + '</button>' +
          '<div class="lc-acts"><button type="button" class="p" data-act="flip">念好了，看答案</button></div>' +
          '<p class="lc-keys">键盘：空格翻面</p>'
      }
    }
    box.innerHTML = html
    if (had) box.querySelector('.lc-card').focus({ preventScroll: true })
    paintSounds()
    if (panelFor !== BOOK + group || !ch) drawPanel()
    if (!ch) return
    load(C.voiceOf(cardOf(ch)))
    if (round.queue[1]) load(C.voiceOf(cardOf(round.queue[1])))
    if (round.back) sayButtons().forEach(function (b) { load(b.dataset.say) })
  }

  function rowHTML(g, name, note, done) {
    return '<button type="button" class="row-btn" data-group="' + g + '" aria-pressed="' + (group === g) + '"><span>' + name + '</span><small>' +
      (done ? '<svg class="lc-tick" viewBox="0 0 24 24" role="img" aria-label="学过"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' : '') + note + '</small></button>'
  }

  /* 给的不是孩子那一册：写明原因 */
  function whyThisBook() {
    var b = kidBook()
    if (BOOK !== FREE && !canUse(BOOK)) return '这一册是会员功能，免费版可以学一年级上册。'
    if (b && BOOK === FREE && !canUse(b)) return short(b) + '的卡片是会员功能，先学一年级上册。'
    return ''
  }

  /* 重画时家长自己展开的单元、键盘停在哪一行都留着；换了课才收起别的单元 */
  var panelFor = null
  function drawPanel() {
    var same = panelFor === BOOK + group
    var onBook = panel.contains(doc.activeElement) && doc.activeElement.matches('select')
    var open = Array.prototype.map.call(panel.querySelectorAll('.lc-unit'), function (d) { return d.open })
    var at0 = panel.contains(doc.activeElement) && doc.activeElement.dataset.group
    panelFor = BOOK + group
    var w = wrong()
    var html = '<div class="lc-sheet-head"><span>学哪些字</span><button type="button" data-pick-close>完成</button></div>'
    if (w.chars.length || w.locked || w.missing) {
      html += '<section class="group"><div class="group-title">先补这些</div>' +
        (w.chars.length ? rowHTML('wrong', '没认出的字', w.chars.length + ' 个') : '') +
        (w.locked ? '<p class="hint">另有 ' + w.locked + ' 个字的卡片是会员功能。</p>' : '') +
        (w.missing ? '<p class="hint">另有 ' + w.missing + ' 个字的卡片正在做。</p>' : '') + '</section>'
    }
    var why = whyThisBook()
    html += '<section class="group"><div class="group-title">学新字</div><label class="field"><span>来源</span><select class="input">' +
      BOOKS.map(function (b) {
        return '<option value="' + b + '"' + (b === BOOK ? ' selected>' : '>') + fullName(b) + (canUse(b) ? '' : '（会员）') + '</option>'
      }).join('') + '</select></label>' +
      (why ? '<p class="hint">' + why + '</p>' : '')
    var at = group > 0 ? group : resumeLesson()
    var unit = 0
    if (canUse(BOOK)) lessons.forEach(function (l) {
      if (l.unit !== unit) {
        var mates = lessons.filter(function (x) { return x.unit === l.unit })
        html += (unit ? '</details>' : '') + '<details class="lc-unit"' + (lessons[at - 1].unit === l.unit ? ' open' : '') + '><summary>' + l.unitName +
          '<small>' + (mates.every(function (x) { return doneAt(x.i) }) ? '学完了' : mates.length + ' 课') + '</small></summary>'
        unit = l.unit
      }
      html += rowHTML(l.i, S.shizi.lessonLabel(l), l.chars.length + ' 字', doneAt(l.i))
    })
    panel.innerHTML = html + (unit ? '</details>' : '') + '</section>'
    if (onBook) panel.querySelector('select').focus({ preventScroll: true })
    if (same) Array.prototype.forEach.call(panel.querySelectorAll('.lc-unit'), function (d, i) { d.open = open[i] })
    var row = at0 && panel.querySelector('[data-group="' + at0 + '"]')
    if (row) row.focus({ preventScroll: true })
  }

  /* ---------- 手机上从底部弹出的选课 ---------- */

  function openPick() {
    doc.documentElement.classList.add('learn-pick')
    var on = panel.querySelector('[aria-pressed="true"]')
    if (on) on.scrollIntoView({ block: 'center' })
    panel.querySelector('[data-pick-close]').focus({ preventScroll: true })
  }
  function closePick() { doc.documentElement.classList.remove('learn-pick') }

  box.addEventListener('click', function (e) {
    var b = e.target.closest('button')
    if (!b) return
    if (b.dataset.act) act(b.dataset.act)
    else if (b.dataset.say) play(b.dataset.say)
    else if ('pick' in b.dataset) openPick()
  })
  panel.addEventListener('click', function (e) {
    var b = e.target.closest('button')
    if (!b) return
    if ('pickClose' in b.dataset) closePick()
    else if (b.dataset.group) begin(b.dataset.group === 'wrong' ? 'wrong' : Number(b.dataset.group))
  })
  panel.addEventListener('change', function (e) {
    if (e.target.matches('select')) pickBook(e.target.value)
  })
  doc.getElementById('learn-shade').addEventListener('click', closePick)

  doc.addEventListener('keydown', function (e) {
    if (!shown || e.repeat || e.altKey || e.ctrlKey || e.metaKey || doc.querySelector('dialog[open], .rdrawer-wrap:not([hidden])')) return
    if (doc.documentElement.classList.contains('learn-pick')) {
      if (e.key === 'Escape') closePick()
      return
    }
    if (!round) return
    /* 焦点在卡片外面的控件上，或在某个喇叭上按空格：照那个控件自己的来 */
    var t = e.target
    if (t.closest('input, select, textarea, summary, a') || (t.closest('button') && !box.contains(t))) return
    var name = ''
    if (e.key === ' ') {
      if (t.closest('[data-say], [data-pick], [data-act="yes"], [data-act="no"], [data-act="again"], [data-act="next"]')) return
      name = round.back ? 'say' : 'flip'
    } else if (e.key === 'ArrowRight') name = 'yes'
    else if (e.key === 'ArrowLeft') name = 'no'
    if (!name || !C.current(round)) return
    e.preventDefault()
    if (name === 'say') play(C.voiceOf(cardOf(C.current(round))))
    else act(name)
  })

  S.shiziCard = {
    init: function (a) {
      app = a
      S.shiziMark.onChange(function () { if (shown) drawPanel() })
      S.store.onChange(function (k) { if (shown && k.indexOf('sumsum:shizi:card:') === 0) drawPanel() })
    },
    /* g = 'wrong'：从复习页点「去学没认出的字」来；不写就接着学 */
    show: function (g) {
      shown = true
      if (!BOOK) use(C.openBook(S.store.get(C.AT_KEY), home(), canUse))
      if (g === 'wrong' && wrong().chars.length) begin('wrong')
      else if (round || state) draw()
      else begin(wrong().chars.length ? 'wrong' : resumeLesson())
    },
    hide: function () {
      shown = false
      closePick()
      stop()
    },
    /* 屏幕上是哪张卡（js/report.js「有错？」用）；没在学卡片就是 null */
    current: function () {
      var ch = shown && round && C.current(round)
      if (!ch) return null
      var c = cardOf(ch)
      var sounds = []
      c.r.forEach(function (r) {
        if (r[1]) sounds.push({ t: ch + ' ' + r[0], f: r[1] })
        r[2].forEach(function (w) { if (w[2]) sounds.push({ t: w[0], f: C.wordFile(w[0]) }) })
      })
      return {
        book: short(group === 'wrong' ? bookOf(ch) : BOOK), ch: ch, sounds: sounds,
        text: c.r.map(function (r) { return r[0] + '：' + r[2].map(function (w) { return w[0] + ' ' + w[1] }).join('、') }).join('；') + '。' + c.t
      }
    },
    wrongCount: function () { return wrong().chars.length }
  }
})(window)
