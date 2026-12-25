/**
 * 错题本（2026-11-29 会员方案第 3 期，docs/superpowers/specs/2026-11-29-membership-plan.md 进度第 5 条）。
 *
 * 页签按学科（数学 / 语文），页签里按专题分块，一块一种整理法，不混：
 *   口算：按题型分组列原题（3 + 9 = 12），上面是最近两周每类题的错误率，错得多的那类新纸会加练；
 *   奥数：按课列，下面是孩子错过的原题（2026-11-29 起印的纸才记了题面）；
 *   识字：错字集里的字（js/shizi-mark.js，有自己的节奏）；
 *   拼音：按知识点列读错过的音节（拼音卷记录现算，js/pinyin-core.js derive）。
 *
 * 状态统一四种：待复习（错了，第二天出）/ 复查中（对过一次，隔 3 天再查）/ 已过关（30 天后抽查）/ 已过关。
 * 口算、奥数的状态由 sheets-core reviewBook 从打过分的纸现算，「不算错」挂在纸记录上（clearWrong），
 * 不另存可变的账本：同步按键「新的覆盖旧的」，另存会丢更新。
 *
 * 免费版：只看得到记了多少道，看不到明细，下面是开通按钮。
 */
;(function (root) {
  'use strict'

  var doc = root.document
  var S = root.SumSum
  var SC = S.sheetsCore
  var TAB_KEY = 'lianxizhi:cuoti-tab' /* 只存本机（不以 sumsum: 开头，不进云同步） */
  var BLOCK_TAB = { kousuan: 'math', aoshu: 'math', fuxi: 'math', fuxiyw: 'yuwen', shizi: 'yuwen', pinyin: 'yuwen' }

  function $(id) { return doc.getElementById(id) }

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]
    })
  }

  function pad(n) { return (n < 10 ? '0' : '') + n }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) }
  function md(d) {
    var p = String(d || '').split('-')
    return p.length === 3 ? Number(p[1]) + ' 月 ' + Number(p[2]) + ' 日' : ''
  }

  var today = ymd(new Date())
  var weekFrom = SC.addDays(today, -6)
  var showAll = false
  var undo = null /* { text, run } 最近一次「不算错」的撤销 */

  function free() {
    return root.__SUMSUM_PLAN === 'free'
  }

  /* ---------- 状态 ---------- */

  var STAGE = {
    1: ['s1', '待复习'],
    2: ['s2', '复查中'],
    3: ['s3', '已过关'],
    0: ['s0', '已过关']
  }

  /* 复习卷的题型不会自己回到日常的纸上，要家长打错题练习卷：说「可以练」不说「会出」 */
  function dueText(e, manual) {
    if (isOpen(e) && e.say) return e.say
    if (e.stage === 0) return e.cleared ? '标了不算错' : (e.passed ? md(e.passed) + '过关' : '')
    if (e.stage === 3) return md(e.passed) + '过关，' + md(e.due) + (manual ? '再练一次' : '抽查一次')
    if (manual) return e.due <= today ? '今天可以打错题练习卷' : md(e.due) + '起再练'
    return e.due <= today ? '今天的纸会出' : md(e.due) + '再出'
  }

  function chip(e, manual) {
    var s = STAGE[e.stage] || STAGE[1]
    return '<span class="ct-st ' + s[0] + '">' + s[1] + '</span><span class="ct-due">' + esc(dueText(e, manual)) + '</span>'
  }

  /* ---------- 数据 ---------- */

  function kousuanData(recs) {
    var book = SC.reviewBook(recs, 'kousuan')
    /* 今天到期的：排得上今天这张（按 20 题算，今天页固定 20 题）的才说会出，和 js/main.js 出题用同一套排法 */
    var used = SC.cuotiToday(recs, 'kousuan', today)
    var due = SC.kousuanDue(recs, today, 20, used)
    var fits = due.filter(kousuanFits())
    var max = SC.reviewQuota('kousuan', 20, due.length)
    book.forEach(function (e) {
      if (!isOpen(e) || e.due > today) return
      var at = fits.indexOf(e.key)
      e.say = used.indexOf(e.key) >= 0 ? '今天的错题卷上有'
        : at < 0 ? '现在的出题范围出不了，印错题卷能练'
        : at < max ? '今天的纸会出' : '排队中，过几天出'
    })
    return { book: book, stats: SC.kousuanCatStats(recs, today, 14), weak: SC.kousuanWeak(recs, today) }
  }

  /* 现在的难度放得下这道错题吗：按数的范围出题时，超出范围的题出不了；按教材、按题型出题都放得下 */
  function kousuanFits() {
    var KT = S.kousuanTags
    var plans = S.kousuanMode.readPlans(S.store)
    S.kousuanMode.withDefault(plans, S.store.get('sumsum:settings:v1'))
    var mode = S.kousuanMode.cleanMode(S.store.get('sumsum:kousuan:mode:v1'), plans)
    var plan = mode.kind === 'level' ? S.kousuanMode.planOf(mode, plans) : null
    if (!plan || plan.kind !== 'params') return function (k) { return !!KT.mustQuestion(k) }
    var s = S.settings.sanitize(Object.assign({}, S.store.get('sumsum:settings:v1'), plan.s))
    return function (k) { return !!S.generator.mustQuestion(k, s) }
  }

  var OUTLINE = (S.aoshu && S.aoshu.OUTLINE) || []
  function topicName(id) {
    var e = OUTLINE.filter(function (o) { return o.id === id })[0]
    return e ? S.aoshu.lessonTag(e) + ' ' + e.name : id
  }

  function aoshuData(recs) {
    var book = SC.reviewBook(recs, 'aoshu')
    var A = S.aoshu
    var s = S.store.get('sumsum:aoshu:v1') || {}
    var ids = String(s.reviewTopics || '').split(',').filter(Boolean)
    /* 没勾过范围：今天页拿全部已学的课出 */
    if (!ids.some(function (id) { return !A.isPaused(id) })) ids = S.store.get(SC.AOSHU_LEARNED) || []
    var off = String(s.reviewOff || '').split(',')
    var before = recs.filter(function (r) { return r.date < today })
    var used = SC.cuotiToday(recs, SC.AOSHU_V, today)
    var list = SC.reviewDue(before, SC.AOSHU_V, today, 99, used).filter(function (k) {
      return ids.indexOf(k.split(':')[0]) >= 0 && !A.isPaused(k.split(':')[0]) && off.indexOf(k) < 0
    })
    var next = list.slice(0, SC.reviewQuota('aoshu', Number(s.count) || 5))
    book.forEach(function (e) {
      if (!isOpen(e)) return
      e.paused = A.isPaused(e.key)
      if (e.paused) { e.say = '这课先不出题'; return }
      if (ids.indexOf(e.key) < 0) { e.say = '这课没混进综合卷，不会出'; return }
      if (e.due > today) return
      function mine(k) { return k.split(':')[0] === e.key }
      var due = (e.open || []).filter(function (v) { return v.due <= today }).map(function (v) { return v.key })
      e.say = next.some(mine) ? '今天的综合卷会出'
        : list.some(mine) ? '排队中，过几天出'
        : used.some(mine) ? '今天的错题卷上有'
        : due.length && due.every(function (k) { return off.indexOf(k) >= 0 }) ? '这种题型在综合卷里去掉了，不会出' : '排队中，过几天出'
    })
    return { book: book }
  }

  /* 识字错字集 → 同一种状态：在集红底 = 待复习，认出过一次 = 复查中，毕业 = 已过关 */
  function shiziData() {
    var M = S.shiziMark
    if (!M || !M.entries) return { book: [] }
    var all = M.entries()
    var book = Object.keys(all).map(function (ch) {
      var e = all[ch] || {}
      var n = e.n || 1
      var st = e.out ? 0 : (e.k || 0) >= 1 ? 2 : 1
      return {
        key: ch, n: n, stage: st, due: e.due || today, first: e.first || e.add || '',
        last: e.fail || e.add || e.first || '', passed: e.out || ''
      }
    })
    book.sort(function (a, b) { return a.stage === 0 && b.stage !== 0 ? 1 : b.stage === 0 && a.stage !== 0 ? -1 : b.n - a.n || (a.last < b.last ? 1 : -1) })
    return { book: book }
  }

  /* 拼音：每个知识点读错过哪些音节、几次、最近哪天；状态看 derive 的结果 */
  function pinyinData() {
    var P = S.pinyin
    var PS = S.pinyinStorage
    var D = S.pinyinData
    if (!P || !PS || !D) return { book: [] }
    var data = PS.read(S.store.asStorage())
    var state = P.derive(data.sheets, data.marks, today)
    var dirs = {}
    data.sheets.forEach(function (sheet) {
      /* 每日卷的错题都归到新课里按类考（pinyin-course book）；这里只剩专题、老课程的卷 */
      if (sheet.date > today || (sheet.plan && (sheet.plan.v === 2 || sheet.mode === 'daily'))) return
      sheet.groups.forEach(function (g) {
        g.items.forEach(function (it) {
          var m = data.marks[sheet.id] && data.marks[sheet.id][it.id]
          if (!m || (m.result !== 'miss' && m.result !== 'hint')) return
          var d = dirs[g.direction] || (dirs[g.direction] = { key: g.direction, n: 0, texts: [], first: sheet.date, last: sheet.date })
          d.n++
          /* 词语按字点过的（2026-12-13）只列错的那几个音 */
          var parts = Array.isArray(m.syl) && m.syl.length ? m.syl.map(function (i) { return it.text.split(' ')[i] }).filter(Boolean) : []
          ;(parts.length ? parts : [it.text]).forEach(function (t) { if (d.texts.indexOf(t) < 0) d.texts.push(t) })
          if (sheet.date < d.first) d.first = sheet.date
          if (sheet.date > d.last) d.last = sheet.date
        })
      })
    })
    var book = Object.keys(dirs).map(function (id) {
      var d = dirs[id]
      var st = state[id] || {}
      var dir = D.directions[id]
      d.label = dir ? dir.label : id
      d.stage = !st.due && (st.streak || 0) >= 2 ? 0 : (st.streak || 0) >= 1 ? 2 : 1
      d.due = st.due || today
      d.reason = st.reason || ''
      return d
    }).concat(S.pinyinCourse.book(data.sheets, data.marks, today))
      .sort(function (a, b) { return a.stage === 0 && b.stage !== 0 ? 1 : b.stage === 0 && a.stage !== 0 ? -1 : b.n - a.n })
    return { book: book }
  }

  function collect() {
    var recs = SC.records(S.store)
    var fx = SC.reviewBook(recs, 'fuxi')
    return { kousuan: kousuanData(recs), aoshu: aoshuData(recs), fuxi: { book: fx.filter(function (e) { return !isYw(e) }) }, fuxiyw: { book: fx.filter(isYw) }, shizi: shiziData(), pinyin: pinyinData(), recs: recs }
  }

  /* 没过关 = 待复习、复查中。已过关等 30 天抽查的（stage 3）算过关：不计数、默认不列、不进错题卷 */
  function isOpen(e) { return e.stage === 1 || e.stage === 2 }
  /* 暂不出题的课不计数，只在列表里写明 */
  function open(list) { return list.filter(function (e) { return isOpen(e) && !e.paused }) }

  /* ---------- 画各块 ---------- */

  function blockHead(id, name, count, action, unit) {
    return '<header class="ct-head"><h2 id="h-' + id + '">' + name +
      (count ? '<small>' + count + ' ' + (unit || '道') + '没过关</small>' : '') + '</h2>' + (action || '') + '</header>'
  }

  function emptyHTML(text, href, link) {
    return '<div class="ct-empty"><p>' + text + '</p>' + (href ? '<a class="btn" href="' + href + '">' + link + '</a>' : '') + '</div>'
  }

  var STEPS = '印一张纸，孩子做完，用手机扫纸角的二维码（或在电脑上点「打分」）点出做错的题，错题就记到这里。'

  function clearBtn(module, e) {
    if (e.stage === 0 && e.cleared) return '<button type="button" class="ct-x" data-unclear="' + module + '" data-key="' + esc(e.key) + '">撤销</button>'
    if (!isOpen(e)) return ''
    return '<button type="button" class="ct-x" data-clear="' + module + '" data-key="' + esc(e.key) + '" title="点错了，或者孩子其实会、只是粗心：这道直接算过关，不再出">不算错</button>'
  }

  /* 算式 + 答案。带余数的除法（17 ÷ 5）写成 3……2 */
  function answerOf(key) {
    var t = String(key).split(' ')
    if (t.length === 3 && t[1] === '÷' && Number(t[2]) > 0 && Number(t[0]) % Number(t[2])) {
      return key + ' = ' + Math.floor(Number(t[0]) / Number(t[2])) + '……' + (Number(t[0]) % Number(t[2]))
    }
    var KT = S.kousuanTags
    var q = KT && KT.mustQuestion ? KT.mustQuestion(key) : null
    return q ? key + ' = ' + q.answer : key
  }

  function kousuanHTML(d) {
    var list = showAll ? d.book : open(d.book)
    var n = open(d.book).length
    var act = n ? '<a class="btn btn-primary" href="/kousuan?cuoti=1">打印口算错题卷</a>' : ''
    var out = blockHead('kousuan', '口算', n, act)
    var st = d.stats
    if (st.total) {
      var cats = st.cats.filter(function (c) { return c.done }).map(function (c) {
        var w = d.weak.indexOf(c.cat) >= 0
        return '<span class="ct-cat' + (w ? ' weak' : '') + '">' + esc(c.label) + ' <b>' + c.wrong + '/' + c.done + '</b>' +
          (w ? '<i>加练中</i>' : '') + '</span>'
      }).join('')
      out += '<div class="ct-stats"><p>最近两周做了 <b>' + st.total + '</b> 道，错 <b>' + st.wrong + '</b> 道。' +
        (d.weak.length ? '错得最多的是' + d.weak.map(function (c) { return SC.CAT_LABEL[c] }).join('、') + '，新的纸会多出一些这类题（最多三成，总题数不变）。' : '各类题错得差不多，没有要专门加练的。') +
        '</p><div class="ct-cats">' + cats + '</div></div>'
    }
    if (!d.book.length) return out + emptyHTML('还没有口算错题。' + STEPS, '/kousuan', '去出口算')
    if (!list.length) return out + emptyHTML('口算的错题都过关了。勾上面「也看已过关的」能看到以前错过的。')
    var order = ['carry', 'borrow', 'plain', 'mixed', 'mul', 'div']
    var groups = {}
    list.forEach(function (e) {
      var c = e.cat || 'mixed'
      ;(groups[c] = groups[c] || []).push(e)
    })
    Object.keys(groups).forEach(function (c) { if (order.indexOf(c) < 0) order.push(c) })
    order.forEach(function (c) {
      var g = groups[c]
      if (!g) return
      out += '<h3 class="ct-group">' + esc(SC.CAT_LABEL[c] || c) + '<small>' + g.length + ' 道</small></h3><ul class="ct-list ct-calc">' +
        g.map(function (e) {
          return '<li class="ct-row' + (!isOpen(e) ? ' done' : '') + '"><span class="ct-q">' + esc(answerOf(e.key)) + '</span>' +
            '<span class="ct-n">错 ' + e.n + ' 次</span><span class="ct-when">最近 ' + esc(md(e.last)) + '</span>' +
            chip(e) + clearBtn('kousuan', e) + '</li>'
        }).join('') + '</ul>'
    })
    return out
  }

  function aoshuHTML(d) {
    var list = showAll ? d.book : d.book.filter(isOpen)
    var openIds = open(d.book).map(function (e) { return e.key }).slice(0, 6)
    var act = openIds.length
      ? '<a class="btn btn-primary" href="/aoshu?review=true&amp;reviewTopics=' + encodeURIComponent(openIds.join(',')) + '&amp;cuoti=1" title="这几课各出几道同类新题（换数字）">打印奥数复习卷</a>'
      : ''
    var out = blockHead('aoshu', '奥数', openIds.length ? open(d.book).length : 0, act)
    if (!d.book.length) return out + emptyHTML('还没有奥数错题。' + STEPS, '/aoshu', '去做奥数')
    if (!list.length) return out + emptyHTML('奥数的错题都过关了。勾上面「也看已过关的」能看到以前错过的。')
    out += '<ul class="ct-list ct-topics">' + list.map(function (e) {
      var items = (e.items || []).slice(-2).reverse()
      var orig = items.length ? '<ol class="ct-orig">' + items.map(function (x) {
        return '<li><span class="ct-date">' + esc(md(x.date)) + '</span>' + esc(x.stem) +
          (x.fig ? '<em>（原题带图，见当天的纸）</em>' : '') +
          (x.answer ? '<span class="ct-ans">答案：' + esc(x.answer) + '</span>' : '') + '</li>'
      }).join('') + '</ol>' : ''
      return '<li class="ct-row ct-topic' + (!isOpen(e) ? ' done' : '') + '"><div class="ct-line"><span class="ct-q">' + esc(topicName(e.key)) + '</span>' +
        '<span class="ct-n">错 ' + e.n + ' 次</span><span class="ct-when">最近 ' + esc(md(e.last)) + '</span>' +
        chip(e) + clearBtn('aoshu', e) + '</div>' + orig + '</li>'
    }).join('') + '</ul><p class="ct-note">奥数复习按课来：错过的这一课换数字出同类新题，不重复原题。</p>'
    return out
  }

  /* 复习卷（2026-11-29）：口算题已经算进上面的口算，这里是别的题，按题型（大题）列 */
  /* 语文复习卷（题型带 yw-，js/fuxi-yw.js）的错题放语文页签 */
  var TAGS = Object.assign({}, (S.fuxi && S.fuxi.TAGS) || {}, (S.fuxiG2 && S.fuxiG2.TAGS) || {}, (S.yingyong && S.yingyong.TAGS) || {}, (S.fuxiYw2 && S.fuxiYw2.TAGS) || {}, (S.fuxiYw && S.fuxiYw.TAGS) || {})
  function tagName(id) { return TAGS[id] || id }
  function isYw(e) { return /^yw-/.test(e.key) }
  function fuxiHTML(d, yw) {
    var list = showAll ? d.book : open(d.book)
    var openIds = open(d.book).map(function (e) { return e.key })
    var act = openIds.length
      ? '<a class="btn btn-primary" href="/fuxi?cuoti=1&amp;tags=' + encodeURIComponent(openIds.join(',')) + '" title="只出这几种题型，换一批新题">打印错题练习卷</a>'
      : ''
    var out = blockHead(yw ? 'fuxiyw' : 'fuxi', yw ? '语文复习卷' : '复习卷', openIds.length, act, '种题型')
    if (!d.book.length) {
      return out + (yw
        ? emptyHTML('还没有语文复习卷错题。打一张语文复习卷，孩子做完扫纸角的二维码点出做错的题，就按题型记到这里。', '/fuxi?subj=yw', '去出语文复习卷')
        : emptyHTML('还没有复习卷错题。打一张复习卷，孩子做完扫纸角的二维码点出做错的题，就记到这里（口算题记在上面的口算里）。', '/fuxi?subj=math', '去出复习卷'))
    }
    if (!list.length) return out + emptyHTML('复习卷的错题都过关了。勾上面「也看已过关的」能看到以前错过的。')
    out += '<ul class="ct-list ct-topics">' + list.map(function (e) {
      var items = (e.items || []).slice(-3).reverse()
      var orig = items.length ? '<ol class="ct-orig">' + items.map(function (x) {
        return '<li><span class="ct-date">' + esc(md(x.date)) + '</span>' + esc(x.stem) +
          (x.fig ? '<em>（原题带图，见当天的卷子）</em>' : '') +
          (x.answer ? '<span class="ct-ans">答案：' + esc(x.answer) + '</span>' : '') + '</li>'
      }).join('') + '</ol>' : ''
      return '<li class="ct-row ct-topic' + (!isOpen(e) ? ' done' : '') + '"><div class="ct-line"><span class="ct-q">' + esc(tagName(e.key)) + '</span>' +
        '<span class="ct-n">错 ' + e.n + ' 次</span><span class="ct-when">最近 ' + esc(md(e.last)) + '</span>' +
        chip(e, true) + clearBtn('fuxi', e) + '</div>' + orig + '</li>'
    }).join('') + '</ul><p class="ct-note">复习卷按题型来：错过的题型换一批新题再练，不重复原题。</p>'
    return out
  }

  function shiziHTML(d) {
    var list = showAll ? d.book : open(d.book)
    var n = open(d.book).length
    var act = n ? '<a class="btn btn-primary" href="/shizi?mode=wrong">打印错字整页</a>' : ''
    var out = blockHead('shizi', '识字', n, act)
    if (!d.book.length) return out + emptyHTML('还没有错字。印一张识字每日一卷，孩子念完，在打分里点出没认出的字，就会记到这里。', '/shizi?tab=review', '去识字')
    if (!list.length) return out + emptyHTML('错字都过关了。勾上面「也看已过关的」能看到以前错过的字。')
    out += '<ul class="ct-chars">' + list.map(function (e) {
      var s = STAGE[e.stage]
      return '<li class="ct-char ' + s[0] + '"><b>' + esc(e.key) + '</b><span>错 ' + e.n + ' 次</span><span class="ct-st ' + s[0] + '">' + s[1] + '</span>' +
        (isOpen(e) ? '<button type="button" class="ct-x" data-clear="shizi" data-key="' + esc(e.key) + '" title="点错了或者其实认识：这个字直接过关">不算错</button>' : '') + '</li>'
    }).join('') + '</ul><p class="ct-note">识字的错字每天会进每日一卷（20 个字里最多 10 个），认出两次（当场一次、隔 3 天复核一次）就过关。</p>'
    return out
  }

  function pinyinHTML(d) {
    var list = showAll ? d.book : open(d.book)
    var n = open(d.book).length
    var act = n ? '<a class="btn" href="/pinyin">去拼音页印今日卷</a>' : ''
    var out = blockHead('pinyin', '拼音', n, act)
    if (!d.book.length) return out + emptyHTML('还没有读错的拼音。印一张拼音今日卷，孩子读完，在打分里点出读错的，就会记到这里。', '/pinyin', '去拼音')
    if (!list.length) return out + emptyHTML('读错过的拼音都过关了。勾上面「也看已过关的」能看到以前的。')
    out += '<ul class="ct-list ct-topics">' + list.map(function (e) {
      return '<li class="ct-row' + (!isOpen(e) ? ' done' : '') + '"><div class="ct-line"><span class="ct-q">' + esc(e.label) + '</span>' +
        '<span class="ct-n">错 ' + e.n + ' 次</span><span class="ct-when">最近 ' + esc(md(e.last)) + '</span>' +
        '<span class="ct-st ' + STAGE[e.stage][0] + '">' + STAGE[e.stage][1] + '</span>' +
        (isOpen(e) ? '<span class="ct-due">' + (e.due <= today ? '今天的卷会练' : esc(md(e.due)) + '再练') + '</span>' : '') +
        '</div><p class="ct-py">读错过：' + e.texts.slice(0, 12).map(esc).join('　') + '</p></li>'
    }).join('') + '</ul><p class="ct-note">拼音按课和类别复习：第二天换题考一次，隔三天再考一次，两次都对就过关。</p>'
    return out
  }

  /* ---------- 免费版 ---------- */

  function freeHTML(data) {
    var n = data.kousuan.book.length + data.aoshu.book.length + data.fuxi.book.length + data.fuxiyw.book.length + data.shizi.book.length + data.pinyin.book.length
    var P = S.pay
    return '<section class="ct-free" data-pay-scope><h2>错题本是会员功能</h2>' +
      '<p>会员打分时点出的错题都记在这里：数学、语文各一本，每道错了几次、过关没有一眼看清。错了第二天再出，做对两次才算过关；还能印成错题卷，口算错题卷带兄弟题。</p>' +
      (n ? '<p class="ct-free-had">你体验期间记了 <b>' + n + '</b> 道错题，记录都还在，开通会员后接着用。</p>' : '') +
      '<div class="ct-free-demo" aria-hidden="true"><span>8 + 5 = 13</span><span>错 3 次</span><span class="ct-st s2">复查中</span>' +
      '<span>14 − 6 = 8</span><span>错 2 次</span><span class="ct-st s1">待复习</span></div>' +
      '<div class="pay-acts">' + (P && P.on && P.on() ? P.button() : '') + '<a class="btn" href="/huiyuan">看看会员能用什么</a>' +
      '<p class="lk-want-msg" data-pay-msg role="status" hidden></p></div></section>'
  }

  /* ---------- 页面 ---------- */

  var tab = 'math'
  ;(function () {
    var h = (root.location.hash || '').slice(1)
    if (BLOCK_TAB[h]) tab = BLOCK_TAB[h]
    else {
      try { if (root.localStorage.getItem(TAB_KEY) === 'yuwen') tab = 'yuwen' } catch (e) { /* 隐私模式 */ }
    }
  })()

  function weekLine(data) {
    var nw = 0
    var ps = 0
    ;['kousuan', 'aoshu', 'fuxi', 'fuxiyw', 'shizi', 'pinyin'].forEach(function (m) {
      data[m].book.forEach(function (e) {
        if (e.last && e.last >= weekFrom) nw++
        if (!isOpen(e) && e.passed && e.passed >= weekFrom) ps++
      })
    })
    return nw || ps ? '最近 7 天新错 <b>' + nw + '</b> 道，过关 <b>' + ps + '</b> 道。' : ''
  }

  function render() {
    var data = collect()
    var box = $('cuoti-body')
    if (free()) {
      $('cuoti-tabs').parentNode.hidden = true
      box.innerHTML = freeHTML(data)
      if (S.pay && S.pay.bind) S.pay.bind(box)
      return
    }
    var openN = {
      math: open(data.kousuan.book).length + open(data.aoshu.book).length + open(data.fuxi.book).length,
      yuwen: open(data.shizi.book).length + open(data.pinyin.book).length + open(data.fuxiyw.book).length
    }
    Array.prototype.forEach.call(doc.querySelectorAll('#cuoti-tabs [data-tab]'), function (b) {
      var on = b.getAttribute('data-tab') === tab
      b.classList.toggle('active', on)
      b.setAttribute('aria-selected', on ? 'true' : 'false')
    })
    Array.prototype.forEach.call(doc.querySelectorAll('#cuoti-tabs [data-n]'), function (s) {
      var k = openN[s.getAttribute('data-n')]
      s.textContent = k ? String(k) : ''
    })
    var sum = openN.math + openN.yuwen
    $('work-sum').textContent = sum ? '还有 ' + sum + ' 道没过关' : ''
    var wl = weekLine(data)
    $('cuoti-week').innerHTML = wl
    $('cuoti-week').hidden = !wl
    var html = tab === 'math'
      ? '<section class="ct-block" id="kousuan" aria-labelledby="h-kousuan">' + kousuanHTML(data.kousuan) + '</section>' +
        '<section class="ct-block" id="aoshu" aria-labelledby="h-aoshu">' + aoshuHTML(data.aoshu) + '</section>' +
        '<section class="ct-block" id="fuxi" aria-labelledby="h-fuxi">' + fuxiHTML(data.fuxi) + '</section>'
      : '<section class="ct-block" id="shizi" aria-labelledby="h-shizi">' + shiziHTML(data.shizi) + '</section>' +
        '<section class="ct-block" id="pinyin" aria-labelledby="h-pinyin">' + pinyinHTML(data.pinyin) + '</section>' +
        '<section class="ct-block" id="fuxiyw" aria-labelledby="h-fuxiyw">' + fuxiHTML(data.fuxiyw, true) + '</section>'
    if (undo) html = '<div class="ct-undo" role="status">' + esc(undo.text) + ' <button type="button" class="btn" data-undo>撤销</button></div>' + html
    box.innerHTML = html
  }

  $('cuoti-tabs').addEventListener('click', function (e) {
    var b = e.target.closest('[data-tab]')
    if (!b) return
    tab = b.getAttribute('data-tab')
    try { root.localStorage.setItem(TAB_KEY, tab) } catch (er) { /* 隐私模式 */ }
    undo = null
    render()
  })

  $('cuoti-all').addEventListener('change', function () {
    showAll = this.checked
    render()
  })

  $('cuoti-body').addEventListener('click', function (e) {
    var u = e.target.closest('[data-undo]')
    if (u && undo) {
      undo.run()
      undo = null
      render()
      return
    }
    var c = e.target.closest('[data-clear]')
    var uc = e.target.closest('[data-unclear]')
    var b = c || uc
    if (!b) return
    var module = b.getAttribute(c ? 'data-clear' : 'data-unclear')
    var key = b.getAttribute('data-key')
    var label = module === 'aoshu' ? topicName(key) : module === 'kousuan' ? answerOf(key) : module === 'fuxi' ? tagName(key) : key
    if (module === 'shizi') {
      var old = S.shiziMark.dismiss(key)
      if (old) undo = { text: '「' + key + '」算过关了，不再考。', run: function () { S.shiziMark.restore(key, old) } }
    } else if (c) {
      if (SC.clearWrong(S.store, SC.records(S.store), module, key, Date.now())) {
        undo = { text: '「' + label + '」算过关了，后面的纸不再出。', run: function () { SC.unclearWrong(S.store, SC.records(S.store), module, key) } }
      }
    } else {
      SC.unclearWrong(S.store, SC.records(S.store), module, key)
      undo = null
    }
    render()
  })

  render()
  /* 换设备同步拉下来新的打分、在别的页签打了分：跟着重画 */
  var later = null
  if (S.store && S.store.onChange) {
    S.store.onChange(function () {
      if (later) clearTimeout(later)
      later = setTimeout(render, 300)
    })
  }
  var h0 = (root.location.hash || '').slice(1)
  if (BLOCK_TAB[h0]) {
    var el = $(h0)
    if (el && el.scrollIntoView) el.scrollIntoView({ block: 'start' })
  }
  doc.documentElement.setAttribute('data-sumsum-ready', '1')
})(window)
