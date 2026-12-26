/**
 * 「今天」页：左边是今天要打的真纸，右边是清单，点「打印」一次打完（2026-12-23 站长定，
 * 见 docs/superpowers/specs/2026-12-23-today-print-list-design.md）。规则都在 js/today-list.js。
 *
 * 怎么出纸：每样各开一个藏着的板块页（iframe，名字 zhb-embed:板块，网址带 ?embed=1），板块页照自己的规则出题，
 * 这里把 #preview 里的纸搬进各自的 shadow DOM（带那个板块的样式，互不串味）。
 * 板块页知道自己是藏着的（js/store.js 嵌入模式）：设置只留在它自己内存里，进度交给本页的 store 写。
 * 种子由日期、孩子、板块、重新生成的次数算出来，刷新、换设备都是同一张。
 *
 * 份数 0 = 今天不打：不开板块页，不出纸、不记录、进度不动。
 */
;(function (root) {
  'use strict'

  var doc = root.document
  var S = root.SumSum
  var L = S.todayList
  var PC = S.printCopies
  var NC = S.newcomer
  function $(id) { return doc.getElementById(id) }

  function storage() {
    try {
      /* 多孩子：读当前孩子的记录（js/store.js），不能直接给 localStorage（那是大宝的键名） */
      return S.store.asStorage()
    } catch (e) {
      return { getItem: function () { return null } }
    }
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    })
  }
  function z2(n) { return (n < 10 ? '0' : '') + n }
  function todayKey() {
    var d = new Date()
    return d.getFullYear() + '-' + z2(d.getMonth() + 1) + '-' + z2(d.getDate())
  }

  var FREE = root.__SUMSUM_PLAN === 'free'
  var NEW = root.__SUMSUM_NEW === true /* 新手引导上线后注册的账号 */
  var TODAY = todayKey()
  var KID = S.store.kid()
  var data, cfg, day
  function readAll() {
    data = S.today.build(storage(), new Date())
    var who = NEW && S.profile ? S.profile.get(S.store) : null
    cfg = L.read(S.store.get(L.LIST_KEY), FREE, NEW ? NC.starter(who && who.grade) : null)
    day = L.readDay(S.store.get(L.DAY_KEY), TODAY)
  }
  /* 用户动手改的：第一次写也要盖「现在」（store.set 首次写记成播种，会被云端旧的盖掉） */
  function put(key, v) {
    S.store.set(key, v)
    S.store.stampNow([key])
  }
  function saveCfg(next) {
    cfg = next
    put(L.LIST_KEY, { order: cfg.order, on: cfg.on, ans: cfg.ans })
  }
  function saveDay(next) {
    day = next
    put(L.DAY_KEY, day)
  }
  readAll()
  $('today-date').textContent = data.date

  /* ---------- 藏着的板块页 ---------- */

  var frames = {} /* 板块 → iframe */
  var got = {}    /* 板块 → { css, work: [题目纸], once: [答案纸] } | { rest } | { fail } */
  var busy = {}   /* 正在重新生成 */

  function learnedAoshu() {
    var v = S.store.get('sumsum:aoshu:learned:v1')
    return Array.isArray(v) ? v.filter(function (x) { return typeof x === 'string' }) : []
  }
  function aoshuState() {
    var s = S.store.get(L.storeKey('aoshu'))
    return { learned: L.inUse(learnedAoshu()), scope: L.inUse(String((s && s.reviewTopics) || '').split(',')).length > 0, first: S.aoshu.OUTLINE[0].id }
  }
  function isLesson(k) { return k === 'aoshu' && L.isLesson(aoshuState()) }
  function nameOf(k) { return isLesson(k) ? '奥数第 1 课' : L.ITEMS[k].name }

  /* 板块页一打开就来问：设置盖哪几项、今天第一张的种子（js/store.js 嵌入模式） */
  S.todayEmbed = function (k) {
    var stored = {}
    stored[L.storeKey(k)] = S.store.get(L.storeKey(k))
    return { overlay: L.overlay(k, stored, learnedAoshu()), base: L.seed(TODAY, KID, k, 0) }
  }

  function wait(fn, ms) {
    return new Promise(function (ok, no) {
      var t0 = Date.now()
      ;(function go() {
        var v = null
        try { v = fn() } catch (e) { /* 还没加载好 */ }
        if (v) return ok(v)
        if (Date.now() - t0 > ms) return no(new Error('timeout'))
        root.setTimeout(go, 60)
      })()
    })
  }

  var cssText = {} /* 样式表网址 → 内容。用文字塞进去，打印前能同步拼好，不用等样式表加载 */
  function css(url) {
    if (!cssText[url]) {
      cssText[url] = root.fetch(url).then(function (r) {
        if (!r.ok) throw new Error('css ' + r.status)
        return r.text()
      }).then(function (t) { return t.replace(/url\((["']?)\.\.\//g, 'url($1/') })
      cssText[url].catch(function () { delete cssText[url] })
    }
    return cssText[url]
  }

  function win(k) { return frames[k] && frames[k].contentWindow }

  function collect(k) {
    var d = win(k).document
    var sheets = Array.prototype.slice.call(d.querySelectorAll('#preview .sheet'))
    if (!sheets.length) {
      got[k] = { rest: true }
      return Promise.resolve()
    }
    /* 手机楷体（css/kai.css）只有字体声明，今天页自己带了，影子节点里也不认，不用再塞 */
    var links = Array.prototype.filter.call(d.querySelectorAll('link[rel=stylesheet]'), function (l) { return !/\/kai\.css/.test(l.href) }).map(function (l) { return l.href })
    return Promise.all(links.map(css)).then(function (texts) {
      var o = { css: texts.join('\n'), work: [], once: [] }
      sheets.forEach(function (el) {
        if (el.getAttribute('data-kind') === 'lesson') return /* 奥数讲解页不印 */
        o[PC.isOnce(el) ? 'once' : 'work'].push(doc.importNode(el, true))
      })
      got[k] = o
    })
  }

  /* 种子换成第 roll 次的，再点板块页自己的「换一批」 */
  function useSeed(k, roll) {
    var w = win(k)
    w.SumSum[L.ITEMS[k].settings].newSeed = function () { return L.seed(TODAY, KID, k, roll) }
    w.document.getElementById('btn-regen').click()
  }

  function load(k) {
    var f = frames[k] = doc.createElement('iframe')
    f.name = 'zhb-embed:' + k
    f.tabIndex = -1
    f.title = L.ITEMS[k].name
    f.src = L.src(k, aoshuState())
    $('td-frames').appendChild(f)
    return wait(function () {
      return frames[k] !== f || f.contentDocument.documentElement.getAttribute('data-sumsum-ready') === '1'
    }, 30000).then(function () {
      if (frames[k] !== f) return
      if (L.ITEMS[k].settings) useSeed(k, L.rollOf(day, k))
      return collect(k)
    }).catch(function () {
      if (frames[k] === f) got[k] = { fail: true }
    }).then(function () {
      /* 出题的这会儿份数被调成了 0 */
      if (frames[k] === f && L.using(cfg, day).indexOf(k) < 0) unload(k)
      paint()
    })
  }
  function unload(k) {
    if (frames[k]) frames[k].remove()
    delete frames[k]
    delete got[k]
  }

  /* 等同步的时候先把要用的板块页一起取回来，离线缓存（sw.js）留着，真打开时不用再等一趟网。
     国内一趟要一两秒，排队取就是好几秒。没装离线缓存的浏览器留不住，就不取 */
  function warm() {
    try {
      if (!root.navigator.serviceWorker.controller) return
      L.using(cfg, day).forEach(function (k) {
        root.fetch(L.src(k, aoshuState())).catch(function () { /* 真打开时会再取 */ })
      })
    } catch (e) { /* 没有离线缓存：照常打开 */ }
  }

  /* 一次最多开四个，按清单先后（出题一样只要几十毫秒，慢在等网） */
  var running = 0
  var started = false
  function pump() {
    if (!started) return
    L.using(cfg, day).forEach(function (k) {
      if (running >= 4 || frames[k]) return
      running++
      load(k).then(function () { running--; pump() })
    })
  }

  /* 份数调成 0、或从清单里去掉：识字、拼音当天那张没打印过就收回去，进度不动 */
  function drop(k) {
    var w = win(k)
    if (w && got[k] && w.SumSum && w.SumSum.embedAct) w.SumSum.embedAct.drop()
    unload(k)
  }

  function regen(k) {
    if (busy[k] || !win(k)) return
    var w = win(k)
    busy[k] = true
    try {
      if (w.SumSum.embedAct) w.SumSum.embedAct.regen()
      else if (L.ITEMS[k].settings) useSeed(k, L.rollOf(day, k) + 1)
      else w.document.getElementById('btn-regen').click()
      saveDay(L.reroll(day, k))
    } catch (e) {
      got[k] = { fail: true }
    }
    paint()
    collect(k).catch(function () { got[k] = { fail: true } }).then(function () {
      delete busy[k]
      paint()
      go(k)
    })
  }

  /* ---------- 每样现在什么情况 ---------- */

  function current(k) {
    var w = win(k)
    return (got[k] && got[k].work && w.SumSum.sheets && w.SumSum.sheets.current()) || null
  }
  function stateOf(k) {
    var cur = current(k)
    var rec = cur && S.store.get(S.sheetsCore.keyOf(cur.id))
    return { id: cur && cur.id, printed: !!rec || !!day.printed[k], rated: !!rec && !rec.skipped && S.sheetsCore.isDone(rec) }
  }
  /* 识字：打印过、还没打分的旧卷，出新的之前先问家长 */
  function oldShizi(k) {
    var w = win(k)
    if (k !== 'shizi' || !got[k] || !got[k].work) return null
    var M = w.SumSum.shiziMark
    var p = M.paperAt(M.paperCount() - 1)
    return p && !p.settled && p.d < TODAY ? p : null
  }

  var TITLES = { kousuan: data.kousuan.title, shudu: data.shudu.title }
  var MINS = { pinyin: data.pinyin.minutes || 10, aoshu: data.aoshu.minutes, kousuan: 5, shizi: data.shizi.minutes, shudu: data.shudu.minutes } /* 口算固定 20 题 */
  data.games.forEach(function (g) {
    TITLES[g.key] = g.title
    MINS[g.key] = g.minutes
  })

  /* ---------- 画纸 ---------- */

  /* 口算 10 行撑满一页（站长定）；拼音的纸在板块页里只有打印时才显示 */
  var MORE = {
    kousuan: '.sheet:not(.sheet-ans) .sheet-grid{grid-auto-rows:22mm}',
    pinyin: '.pinyin-print.sheet{display:flex}@media print{.pinyin-print.sheet{display:block}}'
  }
  /* 拼音答案跟题目在同一张纸上：不印答案、或是第 2 份以后，去掉那一行 */
  function dropPinyinAns(el) {
    Array.prototype.forEach.call(el.querySelectorAll('.py-parent p'), function (p) {
      var b = p.querySelector('b')
      if (b && b.textContent === '答案') p.remove()
    })
  }
  function host(k, sheets, copy, of) {
    var h = doc.createElement('div')
    h.className = 'td-host'
    var r = h.attachShadow({ mode: 'open' })
    var s = doc.createElement('style')
    s.textContent = got[k].css + '\n#preview{gap:16px;zoom:1}' + (MORE[k] || '')
    r.appendChild(s)
    var box = doc.createElement('div')
    box.id = 'preview'
    sheets.forEach(function (x) {
      var c = x.cloneNode(true)
      if (copy > 1) PC.later(c, copy)
      else if (of > 1) PC.label(c, 1)
      if (k === 'pinyin' && (copy > 1 || !L.ansOn(cfg, k))) dropPinyinAns(c)
      box.appendChild(c)
    })
    r.appendChild(box)
    return h
  }

  function sizes() {
    var out = {}
    Object.keys(got).forEach(function (k) {
      if (got[k].work) out[k] = { work: got[k].work.length, once: got[k].once.length }
    })
    return out
  }

  function metaOf(k) {
    var g = got[k]
    if (!L.num(day, k)) return '今天不打'
    if (!g) return '正在出题'
    if (g.fail) return '没出成。<button type="button" class="link-btn" data-retry="' + k + '">再试一次</button>'
    if (g.rest) return k === 'pinyin' ? '今天可以休息，明天再练' : '现在的设置出不了题，<a href="' + (L.ITEMS[k].set || L.ITEMS[k].page) + '">去改一下</a>'
    var st = stateOf(k)
    var bits = []
    if (st.printed) bits.push('<span class="td-state">' + (st.rated ? '今天已打分' : '今天已打印') + '</span>')
    if (TITLES[k]) bits.push(esc(TITLES[k]))
    bits.push(g.work.length * L.num(day, k) + ' 页', '约 ' + MINS[k] + ' 分钟')
    if (L.hasAns(k)) bits.push(L.ansOn(cfg, k) ? '带答案' : '不带答案')
    return bits.join(' · ')
  }
  function dayText(d) { return Number(d.slice(5, 7)) + ' 月 ' + Number(d.slice(8)) + ' 日' }

  function rowHTML(k) {
    var n = L.num(day, k)
    var name = nameOf(k)
    var ok = n && got[k] && got[k].work
    var old = n ? oldShizi(k) : null
    /* 拼音、识字一天一张，打过分就定了 */
    var fixed = ok && L.ITEMS[k].settings === undefined && k !== 'aoshu' && stateOf(k).rated
    return '<li class="' + (n ? '' : 'off') + '"><button type="button" class="td-name" data-go="' + k + '"' + (n ? '' : ' disabled') + '>' + name + '</button>' +
      (ok && !fixed ? '<button type="button" class="btn btn-sm td-re" data-regen="' + k + '" aria-label="' + name + '重新生成"' + (busy[k] ? ' disabled' : '') + '>重新生成</button>' : '<span></span>') +
      '<span class="td-step"><button type="button" data-step="-1" data-k="' + k + '" aria-label="' + name + '少印一份"' + (n ? '' : ' disabled') + '>−</button>' +
      '<output>' + n + '</output>' +
      '<button type="button" data-step="1" data-k="' + k + '" aria-label="' + name + '多印一份"' + (n < L.MAX ? '' : ' disabled') + '>＋</button></span>' +
      '<span class="td-meta">' + metaOf(k) + '</span>' +
      (old ? '<p class="td-old"><span>这是 ' + dayText(old.d) + '的卷，打印过还没打分。打完分再出新的；不要了就重新生成。</span>' +
        (FREE ? '' : '<a href="mark?module=shizi">去打分</a>') + '</p>' : '') +
      '</li>'
  }

  function paperSection(id, tag, body) {
    var s = doc.createElement('section')
    s.className = 'td-paper'
    if (id) s.id = id
    s.innerHTML = '<div class="td-tag">' + tag + '</div>'
    if (typeof body === 'string') s.insertAdjacentHTML('beforeend', '<div class="td-wait">' + body + '</div>')
    else s.appendChild(body)
    return s
  }

  function paint() {
    var act = L.active(cfg)
    var use = L.using(cfg, day)
    $('td-list').innerHTML = act.map(rowHTML).join('') || '<li><span class="td-meta">清单还是空的，点下面的按钮选几样。</span></li>'

    var wrap = $('td-wrap')
    var top = wrap.scrollTop
    var box = $('td-papers')
    box.textContent = ''
    use.forEach(function (k) {
      var g = got[k]
      var n = L.num(day, k)
      var tag = '<b>' + nameOf(k) + '</b>' + (n > 1 ? '<span class="n">× ' + n + ' 份</span>' : '') +
        '<a href="' + (L.ITEMS[k].set || L.ITEMS[k].page) + '">去' + (k === 'aoshu' ? '奥数' : L.ITEMS[k].name) + '页调设置</a>'
      var body = g && g.work ? host(k, g.work, 1, n) : !g ? '正在出题' : g.fail ? '这份没出成' : k === 'pinyin' ? '拼音今天可以休息' : '现在的设置出不了题'
      var sec = paperSection('p-' + k, tag, body)
      if (busy[k]) sec.classList.add('busy')
      box.appendChild(sec)
    })
    use.forEach(function (k) {
      if (!L.ansOn(cfg, k) || !got[k] || !got[k].work || !got[k].once.length) return
      box.appendChild(paperSection('', '<b>' + nameOf(k) + ' · 答案</b><span>只印一份，排在最后</span>', host(k, got[k].once, 1, 1)))
    })
    if (!use.length) box.innerHTML = '<p class="td-none">今天没有要打的。在清单里把份数调到 1，或者调整日常清单。</p>'
    fit()
    wrap.scrollTop = top

    var ready = use.every(function (k) { return got[k] }) && !Object.keys(busy).length
    var can = use.filter(function (k) { return got[k] && got[k].work })
    var mins = can.reduce(function (t, k) { return t + MINS[k] }, 0)
    $('td-total').textContent = !use.length ? '' : !ready ? '正在出题' : can.length ? '共 ' + L.pages(cfg, day, sizes()) + ' 页 · 约 ' + mins + ' 分钟' : ''
    $('td-print').disabled = !ready || !can.length
  }
  /* 纸张区放不下一整张 A4 时整体缩小 */
  function fit() {
    var w = $('td-wrap')
    var cs = root.getComputedStyle(w)
    var z = Math.min(1, (w.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) / 794)
    Array.prototype.forEach.call(doc.querySelectorAll('#td-papers .td-host'), function (h) { h.style.zoom = z })
  }
  function go(k) {
    var e = $('p-' + k)
    if (e) e.scrollIntoView({ block: 'start' })
  }

  /* ---------- 打印 ---------- */

  /* 把要打的纸按顺序拼进 #td-out（只有打印时看得见）。全同步：Ctrl/Cmd+P 也来得及。
     打完不清空，下次再拼：iOS 在打印完成的事件之后才真正取内容，清早了会打出白纸 */
  function build() {
    var out = $('td-out')
    out.textContent = ''
    var size = sizes()
    L.jobs(cfg, day, function (k) { return size[k] ? size[k].once : 0 }).forEach(function (j) {
      if (!size[j.k]) return
      out.appendChild(j.ans ? host(j.k, got[j.k].once, 1, 1) : host(j.k, got[j.k].work, j.copy, j.of))
    })
  }
  root.addEventListener('beforeprint', function () {
    build()
    var printed = L.using(cfg, day).filter(function (k) { return got[k] && got[k].work })
    printed.forEach(function (k) {
      var cur = current(k)
      if (cur) S.sheets.save(cur, false) /* 练习类记下这张纸，手机才扫得到；游戏没有纸号 */
    })
    if (printed.length) {
      saveDay(L.markPrinted(day, printed))
      guideNote('printed')
    }
  })
  root.addEventListener('afterprint', function () {
    paint()
    paintGuide()
    paintMarks()
  })
  /* 拼音的字体在外层网页也要先备好，不然第一次打印字母会用别的字体 */
  if (doc.fonts && doc.fonts.load) doc.fonts.load('30pt "Pinyin Kids"', 'ɑ').catch(function () { /* 退回系统字体 */ })

  /* ---------- 日常清单 ---------- */

  function paintCfg() {
    $('td-cfg').innerHTML = cfg.order.map(function (k, i) {
      var name = L.ITEMS[k].name
      var lock = L.locked(cfg, k)
      var on = cfg.on.indexOf(k) >= 0 && !lock
      return '<li><label class="check"><input type="checkbox" data-pick="' + k + '"' + (on ? ' checked' : '') + (lock ? ' disabled' : '') + '><span>' + name + '</span></label>' +
        (lock ? '<small><a href="/huiyuan">会员才有</a></small>'
          : L.hasAns(k) ? '<label class="td-ans"><input type="checkbox" data-ans="' + k + '"' + (L.ansOn(cfg, k) ? ' checked' : '') + (on ? '' : ' disabled') + '>印答案</label>'
            : '<span class="td-ans">没有答案</span>') +
        '<button type="button" class="mv" data-mv="-1" data-k="' + k + '" aria-label="' + name + '往前挪"' + (i ? '' : ' disabled') + '>↑</button>' +
        '<button type="button" class="mv" data-mv="1" data-k="' + k + '" aria-label="' + name + '往后挪"' + (i < cfg.order.length - 1 ? '' : ' disabled') + '>↓</button></li>'
    }).join('')
  }
  function config(open) {
    $('td-config').hidden = !open
    $('td-today').hidden = open
    if (open) paintCfg()
  }
  /* 重画之后焦点放回刚才那个按钮，键盘操作不断 */
  function refocus(sel) {
    var e = doc.querySelector(sel)
    if (e && !e.disabled) e.focus({ preventScroll: true })
  }

  $('today').addEventListener('click', function (e) {
    var b = e.target.closest('button')
    if (!b) return
    var x = b.dataset
    if (x.step) {
      var n = L.num(day, x.k) + Number(x.step)
      saveDay(L.setNum(day, x.k, n))
      if (n <= 0 && got[x.k]) drop(x.k)
      paint()
      pump()
      refocus('[data-k="' + x.k + '"][data-step="' + x.step + '"]')
    } else if (x.go) go(x.go)
    else if (x.regen) regen(x.regen)
    else if (x.retry) {
      unload(x.retry)
      paint()
      pump()
    } else if (x.mv) {
      saveCfg(L.move(cfg, x.k, Number(x.mv)))
      paintCfg()
      paint()
      refocus('[data-k="' + x.k + '"][data-mv="' + x.mv + '"]')
    } else if (b.id === 'td-edit') config(true)
    else if (b.id === 'td-save') config(false)
  })
  $('today').addEventListener('change', function (e) {
    var x = e.target.dataset || {}
    if (x.ans) {
      saveCfg(L.setAns(cfg, x.ans, e.target.checked))
      paint()
    } else if (x.pick) {
      saveCfg(L.toggle(cfg, x.pick, e.target.checked))
      if (!e.target.checked && got[x.pick]) drop(x.pick)
      paintCfg()
      paint()
      paintMarks()
      pump()
      refocus('[data-pick="' + x.pick + '"]')
    }
  })
  $('td-print').addEventListener('click', function () {
    if (stale()) return
    build()
    var fonts = doc.fonts && doc.fonts.ready ? doc.fonts.ready : Promise.resolve()
    fonts.then(function () { root.print() })
  })
  root.addEventListener('resize', fit)

  /* 页面开着过了夜、或从板块页按「后退」回来（设置可能刚改过）：重新打开 */
  function stale() {
    if (todayKey() === TODAY) return false
    root.location.reload()
    return true
  }
  doc.addEventListener('visibilitychange', function () { if (!doc.hidden) stale() })
  root.addEventListener('pageshow', function (e) { if (e.persisted) root.location.reload() })

  /* ---------- 多孩子、提醒 ---------- */

  /* 多孩子（2026-11-29）：两个以上孩子时顶上一排页签，点一下就看那个孩子今天的纸（会员才能切） */
  var kidsBox = doc.getElementById('today-kids')
  if (kidsBox && S.profile && S.profile.kids && S.store) {
    var kl = S.profile.kids(S.store)
    if (kl.length > 1 && root.__SUMSUM_PLAN === 'full') {
      kidsBox.innerHTML = kl.map(function (k) {
        return '<button type="button" class="' + (k.cur ? 'on' : '') + '" data-kid="' + esc(k.id) + '"' + (k.cur ? ' aria-current="true"' : '') + '>' +
          '<b>' + esc(k.name) + '</b><small>' + esc(k.summary) + '</small></button>'
      }).join('')
      kidsBox.hidden = false
      kidsBox.addEventListener('click', function (e) {
        var b = e.target.closest('[data-kid]')
        if (b && !b.classList.contains('on')) S.profile.switchTo(b.getAttribute('data-kid'))
      })
    }
  }
  var marksBox = doc.getElementById('today-marks')
  var guideReady = false
  var guideNow = null /* 引导这会儿显示什么（newcomer.view） */
  /* 7 天体验的提醒：中间层写进网页的登录信息，account.js 还没把它清掉（本脚本在 account.js 前面） */
  var ME = root.__SUMSUM_ME || {}
  var trial = S.today.trialNote ? S.today.trialNote(root.__SUMSUM_ME, Date.now()) : null
  function paintMarks() {
    if (!marksBox || !S.today.markNotes || !S.store) return
    var n = S.today.markNotes(S.store, todayKey())
    var rows = []
    if (trial && trial.left) {
      rows.push('<p><span>' + (trial.member ? '会员' : '会员体验') + '还剩 <b>' + trial.left + '</b> 天。到期后识字每日一卷、写字、复习卷、拼音今日卷、口算和游戏照常免费；' +
        '奥数第 4 课以后、识字错字卷、拼音第 4 课以后要开通会员。孩子的记录都会留着。</span></p>')
    } else if (trial && trial.ended) {
      rows.push('<p><span>' + (trial.member ? '会员已经到期' : '会员体验已结束') + '。识字每日一卷、写字、复习卷、拼音今日卷、口算和游戏照常免费，孩子的记录都在；' +
        '有邀请码可以在账号里填；<a href="/invite">邀请 5 位朋友</a>，也能换一年会员。</span></p>')
    }
    /* 体验快到期、还没试过打分：提醒一次（引导那一行还在时写在那一行里） */
    var warn = guideReady && !guideNow ? NC.warnDays(guideRaw(), guideFacts(), ME.full_until, Date.now()) : 0
    if (warn) {
      rows.push('<p><span>会员还剩 <b>' + warn + '</b> 天，还没试过扫码打分。孩子做完一张，扫纸角的二维码，点出错题，后面的纸就照着出。</span>' +
        '<a class="btn btn-sm" href="/help#mark">怎么打分</a><button type="button" class="btn btn-sm" data-guide-warned>知道了</button></p>')
    }
    /* 孩子档案（js/profile.js）：「学到哪」三周没改，问一声还在不在这儿 */
    var PF = S.profile
    /* 老用户：口算已经按教材出题的，悄悄推出档案（不弹框） */
    if (PF && !PF.get(S.store)) {
      var guess = PF.infer(S.store)
      if (guess.kid) PF.save(S.store, guess.kid)
    }
    /* 还没填档案：各板块不知道按哪本课本出 */
    if (PF && !PF.get(S.store) && !(guideNow && guideNow.mode === 'card' && guideNow.cur === 'profile')) {
      rows.push('<p><span>先填一下孩子上几年级、用哪本课本，纸才出得准。</span>' +
        '<button type="button" class="btn btn-sm" data-profile-open>填孩子档案</button></p>')
    }
    /* 自动换学期、升年级那天记下的提醒（js/profile.js get 里换课本时记的） */
    var nt = PF && PF.notice ? PF.notice(S.store) : null
    if (nt) {
      rows.push('<p><span>' + esc(nt.text) + '</span>' +
        (PF.anyReady(nt.kid) ? '<button type="button" class="btn btn-sm" data-profile-open>去选学到哪</button>' : '') +
        '<button type="button" class="btn btn-sm" data-pf-seen>知道了</button></p>')
    }
    ;(PF ? PF.stale(S.store, Date.now()) : []).forEach(function (sub) {
      var where = ''
      var go = ''
      if (sub === 'math') {
        var km = S.store.get('sumsum:kousuan:mode:v1') || {}
        var KT = S.kousuanTags
        var b = KT && KT.BOOKS[km.book]
        var u = b && b.units[Number(km.unit) || 0]
        where = '数学还在「' + (u ? esc(u[0]) : '原来的单元') + '」吗？'
        go = '/kousuan'
      } else {
        where = '语文还在「' + esc((data.shizi && data.shizi.lessonLabel) || '原来那一课') + '」吗？'
        go = '/shizi?tab=review'
      }
      rows.push('<p><span>' + where + '三周没改过「学校学到」了，跟上学校进度，纸上的题才不超纲也不太简单。</span>' +
        '<a class="btn btn-sm" href="' + go + '">去改</a><button type="button" class="btn btn-sm" data-pf-keep="' + sub + '">还在这儿</button></p>')
    })
    /* 快考试了：提一句复习卷（2026-12-01 起免费版也提；最近 14 天印过就不提） */
    if (S.today.examNote && PF && S.sheetsCore) {
      var ex = S.today.examNote(PF.get(S.store), todayKey(), S.sheetsCore.records(S.store))
      if (ex) {
        rows.push('<p><span>' + ex.name + '快到了，打一张复习卷看看孩子掌握得怎么样：照学校真卷的题型出，满分 100 分，有基础、提高两套。</span>' +
          '<a class="btn btn-sm" href="' + ex.href + '">去出复习卷</a></p>')
      }
    }
    /* 打分是会员功能（2026-11-29）：免费版不催打分 */
    if (n.pending && root.__SUMSUM_PLAN === 'full' && !(guideNow && guideNow.mode === 'line')) {
      rows.push('<p><span>还有纸没打分：' + n.pendingBy.map(function (x) {
        return '<a href="mark?module=' + x.module + '">' + esc(x.label) + ' <b>' + x.n + '</b> 张</a>'
      }).join('、') + '。孩子做完后，手机扫纸角的二维码就能打分。</span></p>')
    }
    if (n.kousuanUp) {
      rows.push('<p><span>口算连续两张都全对或只错 1 题，可以升到「' + esc(n.kousuanUpName || n.kousuanUp) + '」。' +
        '</span><button type="button" class="btn btn-sm" data-ks-up="' + esc(n.kousuanUp) + '">换到这一档</button></p>')
    }
    if (n.aoshuRetry) {
      rows.push('<p><span>奥数「' + esc(n.aoshuRetry.label) + '」上次错了一半以上，可以换一批题再练一张。' +
        '</span><button type="button" class="btn btn-sm" data-ao-retry="' + esc(n.aoshuRetry.id) + '">再练一张</button></p>')
    }
    /* 奥数：清单里天天是综合卷，新课提醒家长去学；一个主题的普通课学完了提一句进阶课 */
    var ao = data.aoshu
    if (root.__SUMSUM_PLAN === 'full' && L.active(cfg).indexOf('aoshu') >= 0) {
      if (ao.next && ao.learned) {
        rows.push('<p><span>奥数下一课：' + esc(ao.next.lessonNo) + ' · ' + esc(ao.next.name) + '</span>' +
          '<a class="btn btn-sm" href="aoshu.html?topic=' + encodeURIComponent(ao.next.id) + '&review=false">去学</a></p>')
      }
      if (ao.adv) {
        rows.push('<p><span>奥数「' + esc(ao.adv.theme) + '」学完了，可以挑战「' + esc(ao.adv.name) + '」。</span>' +
          '<a class="btn btn-sm" href="aoshu.html?topic=' + encodeURIComponent(ao.adv.id) + '&review=false">去看看</a></p>')
      }
    }
    marksBox.innerHTML = rows.join('')
    marksBox.hidden = !rows.length
  }

  /* ---------- 新手引导（2026-12-26，规则在 js/newcomer.js） ---------- */

  var guideBox = $('today-guide')
  function guideRaw() { return S.store.get(NC.KEY) }
  function guideSave(v) { put(NC.KEY, v) }
  function guideFacts() {
    var recs = S.sheetsCore.records(S.store)
    return {
      isNew: NEW, full: !FREE, trial: ME.trial === true,
      profile: !!(S.profile && S.profile.get(S.store)),
      printed: recs.some(function (r) { return !!r.printedAt }),
      rated: recs.some(function (r) { return !r.skipped && S.sheetsCore.isDone(r) })
    }
  }
  /* 打印过、打过分：记进引导状态（纸记录 60 天会清，后台也看这个）。没在引导的老用户不写 */
  function guideNote(what) {
    if (!NEW && !NC.read(guideRaw()).again) return
    var s = NC.read(guideRaw())
    if (s[what]) return
    s[what] = Date.now()
    guideSave(s)
  }
  function guideDay(ms) {
    var d = new Date(ms)
    return (d.getFullYear() === new Date().getFullYear() ? '' : d.getFullYear() + ' 年 ') + (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日'
  }
  var OFF_BTN = '<button type="button" class="link-btn tg-off" data-guide="off">不再显示</button>'
  function guideStep(x, i, cur) {
    var on = x.id === cur
    var T = {
      profile: ['填孩子档案', '选年级和数学课本，题才出得准。',
        '<button type="button" class="btn btn-primary btn-sm" data-profile-open>填档案</button>'],
      print: ['打印第一份', NEW && !S.store.get(L.LIST_KEY)
        ? '先开了两样，第一天够用。奥数、游戏在<button type="button" class="link-btn" data-guide="list">日常清单</button>里加。'
        : '想换几样，去<button type="button" class="link-btn" data-guide="list">日常清单</button>里选。',
        '<button type="button" class="btn btn-primary btn-sm" data-guide="print">打印</button><a href="/help?guide=1#print">没有打印机？</a>'],
      mark: ['扫码打分', '孩子做完，手机扫纸角的二维码，点出错题。手机要登录同一个账号。',
        '<a class="btn btn-primary btn-sm" href="/help?guide=1#mark">怎么打分</a>']
    }[x.id]
    var tag = x.st === 'done' ? '<i class="tg-tag ok">已完成</i>' : x.st === 'skip' ? '<i class="tg-tag">已跳过</i>' : ''
    var act = on ? T[2] + '<button type="button" class="link-btn quiet" data-guide="skip" data-step="' + x.id + '">跳过这步</button>'
      : x.st === 'skip' ? '<button type="button" class="link-btn" data-guide="back" data-step="' + x.id + '">现在做</button>' : ''
    /* 打分那步还没轮到也能先看怎么做：有的家长想先弄明白再打印（2026-12-26 站长试用提的） */
    if (x.id === 'mark' && !on && x.st !== 'done') act += '<a href="/help?guide=1#mark">先看看怎么打分</a>'
    return '<li class="' + x.st + (on ? ' on' : '') + '"' + (on ? ' aria-current="step"' : '') + '><span class="tg-n" aria-hidden="true">' + (x.st === 'done' ? '✓' : i + 1) + '</span>' +
      '<b>' + T[0] + tag + '</b><p>' + T[1] + '</p>' + (act ? '<div class="tg-act">' + act + '</div>' : '') + '</li>'
  }
  function paintGuide() {
    if (!guideReady) return
    var f = guideFacts()
    var v = guideNow = NC.view(guideRaw(), f)
    guideBox.hidden = !v
    if (!v) return
    guideBox.className = 'today-guide is-' + v.mode
    if (v.mode === 'line') {
      var left = NC.warnDays(guideRaw(), f, ME.full_until, Date.now())
      guideBox.innerHTML = '<p><b>孩子做完了？</b>手机扫纸角的二维码打分，错的题过几天再练。' + (left ? '会员还剩 ' + left + ' 天，记得试一次。' : '') + '</p>' +
        '<div class="tg-act"><a class="btn btn-sm" href="/help?guide=1#mark">怎么打分</a>' + OFF_BTN + '</div>'
      return
    }
    if (v.mode === 'done') {
      guideBox.innerHTML = '<p><b>第一次打分完成。</b>有做错的题，后面的纸会再出，错题本里也能看到。</p>' +
        '<div class="tg-act"><button type="button" class="btn btn-sm" data-guide="fin">知道了</button></div>'
      return
    }
    var until = Number(ME.full_until) || 0
    guideBox.innerHTML = '<div class="tg-head"><h2>欢迎来到纸和笔</h2>' + OFF_BTN + '</div>' +
      '<p>每天打几页，孩子在纸上做，错的题过几天再练。' + (NEW && !FREE && until > Date.now() ? (ME.trial ? '已送你会员，到 ' : '会员已开通，到 ') + guideDay(until) + '。' : '') + '</p>' +
      '<ol class="tg-steps">' + v.steps.map(function (x, i) { return guideStep(x, i, v.cur) }).join('') + '</ol>' +
      '<p class="tg-foot"><a href="/help?guide=1">看完整使用说明</a></p>'
  }
  /* 手机上纸排在清单下面，引导要放到最前面 */
  var narrow = root.matchMedia('(max-width: 900px)')
  function placeGuide() {
    (narrow.matches ? doc.querySelector('#today > .panel') : $('td-wrap')).prepend(guideBox)
  }
  placeGuide()
  if (narrow.addEventListener) narrow.addEventListener('change', placeGuide)
  guideBox.addEventListener('click', function (e) {
    var b = e.target.closest('[data-guide]')
    if (!b) return
    var act = b.dataset.guide
    var now = Date.now()
    if (act === 'print') {
      if ($('td-print').disabled) $('td-total').scrollIntoView({ block: 'nearest' }) /* 还在出题：顶栏写着「正在出题」 */
      else $('td-print').click()
      return
    }
    if (act === 'list') {
      config(true)
      $('td-config').scrollIntoView({ block: 'start' })
      return
    }
    if (act === 'skip') guideSave(NC.skip(guideRaw(), b.dataset.step, now))
    else if (act === 'back') {
      var s = NC.read(guideRaw())
      var k = Object.assign({}, s.skip)
      delete k[b.dataset.step]
      guideSave(Object.assign(s, { skip: k }))
    } else if (act === 'fin') guideSave(Object.assign(NC.read(guideRaw()), { fin: now }))
    else if (act === 'off') guideSave(NC.off(guideRaw(), guideNow && guideNow.cur, now))
    paintGuide()
    paintMarks()
    if (act === 'off') {
      guideBox.className = 'today-guide is-line'
      guideBox.innerHTML = '<p role="status">已关掉。以后想看，在<a href="/help#start">使用说明</a>里能重新打开。</p>'
      guideBox.hidden = false
    }
  })
  /* 等同步完再显示：换了新设备，云端的「不再显示」还没下来时别先冒出来。
     自动记的打印、打分只在真同步完以后写，免得盖掉云端那份 */
  function startGuide(synced) {
    guideReady = true
    if (synced) {
      if (/[?&]guide=1\b/.test(root.location.search)) {
        guideSave(NC.again(guideRaw(), Date.now()))
        root.history.replaceState(null, '', root.location.pathname)
      }
      var f = guideFacts()
      if (f.printed) guideNote('printed')
      if (f.rated) guideNote('rated')
    }
    paintGuide()
    paintMarks()
  }

  if (marksBox) {
    marksBox.addEventListener('click', function (e) {
      var b = e.target.closest('button')
      if (!b) return
      if (b.hasAttribute('data-guide-warned')) {
        guideSave(Object.assign(NC.read(guideRaw()), { warned: Date.now() }))
        paintMarks()
      } else if (b.hasAttribute('data-pf-seen')) {
        S.profile.dismiss(S.store)
        paintMarks()
      } else if (b.dataset.pfKeep) {
        S.profile.touch(S.store, b.dataset.pfKeep)
        paintMarks()
      } else if (b.dataset.ksUp) {
        var km = S.store.get('sumsum:kousuan:mode:v1') || {}
        S.store.set('sumsum:kousuan:mode:v1', Object.assign({}, km, { kind: 'level', pick: b.dataset.ksUp }))
        root.location.reload()
      } else if (b.dataset.aoRetry) {
        S.today.rollAoshu(S.store, b.dataset.aoRetry)
        root.location.href = 'aoshu.html?topic=' + encodeURIComponent(b.dataset.aoRetry) + '&review=false#print'
      }
    })
    paintMarks()
  }


  /* 最近更新：只摆最近一次，全部的在使用说明页 */
  var news = $('today-news')
  var log = (S.changelog && S.changelog.list) || []
  if (news && log.length) {
    news.innerHTML = '<div class="group-title" id="tn-title">最近更新</div>' +
      '<time datetime="' + esc(log[0].date) + '">' + dayText(log[0].date) + '</time>' +
      log[0].items.map(function (t) { return '<p>' + esc(t) + '</p>' }).join('') +
      '<p><a href="help.html#changelog">全部更新记录</a></p>'
    news.hidden = false
  }
  if (FREE) {
    $('td-today').insertAdjacentHTML('beforeend', '<p class="hint" id="td-vip">会员（付费或填邀请码开通）还能打分、出错题本，奥数全部 184 课都能打。<a href="/huiyuan">看看会员有什么</a></p>')
  }

  /* ---------- 开始 ---------- */

  paint()
  warm()
  /* 等登录同步：别的设备上今天已经出过的识字、拼音卷要先拉下来，免得同一天出两张。网慢最多等 2.5 秒。
     account-ui.js 在本脚本后面，等整页脚本跑完再看 */
  function begin() {
    var sync = S.accountUI && S.accountUI.initialSync
    Promise.race([sync, new Promise(function (r) { root.setTimeout(r, 2500) })]).catch(function () { /* 照本机的出 */ }).then(function () {
      readAll()
      started = true
      paint()
      startGuide(false)
      pump()
    })
    Promise.resolve(sync).then(function () { startGuide(true) }, function () { startGuide(true) })
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', begin)
  else begin()

  /* 完工标记：上面任何一步抛错都到不了这里；HTML 里的防护脚本据此判断并提示 */
  document.documentElement.setAttribute('data-sumsum-ready', '1')
})(window)
