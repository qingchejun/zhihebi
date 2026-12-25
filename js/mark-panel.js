/**
 * 打分面板（2026-11-27 打分统一）：手机扫码打分页（/mark，js/mark-main.js）和各练习页右侧「打分」抽屉
 * （js/rate-drawer.js）共用同一个组件。设计稿 docs/superpowers/specs/2026-11-27-rating-kousuan-flashcards.md。
 *
 *   上面：扫的这一张 / 屏幕上这一张；
 *   中间：同一个板块里还没打分的（打印后 2 天内）；
 *   下面：这个板块的历史（60 天内的纸），点一行展开补打 / 改一下；
 *   最后（只有打分页）：其他板块还有几张没打分。
 *
 * 每张纸只有一种打法：选「全对」或点错题 → 提交（js/rate.js）。提交后：
 *   口算 / 奥数 → sheetsCore.submit（档位按错题比例自动算，改分先撤回再作用）；
 *   识字 → shiziMark.settle（规则不动）；改一下 = 先 undoSettle 再重新结算，只有今天最后打分的那张能改；
 *   拼音 → sheetsCore.pinyinResults 换成每题结果写 pinyin:mark。
 * 游戏不打分。
 */
;(function (root) {
  'use strict'

  var S = root.SumSum
  function SC() { return S.sheetsCore }
  function R() { return S.rate }

  function esc(s) { return R().esc(s) }

  function md(d) {
    var p = String(d).split('-')
    return Number(p[1]) + ' 月 ' + Number(p[2]) + ' 日'
  }

  function today() {
    if (S.sheets && S.sheets.today) return S.sheets.today()
    var d = new Date()
    var p = function (n) { return (n < 10 ? '0' : '') + n }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate())
  }

  function load(id) {
    return SC().parse(S.store.getString(SC().keyOf(id)))
  }

  /* 识字每日卷：按日期 + 字找回那张卷（shizi-mark 的 papers）。只按日期会认错：
     同一天换过一张的卷日期一样、字不一样，打旧纸的分不能结到新卷上 */
  function shiziPaper(rec) {
    var M = S.shiziMark
    if (!M || !rec.ref || rec.ref.kind !== 'daily') return null
    var chars = (rec.items || []).map(function (it) { return it.key }).join('')
    for (var i = M.paperCount() - 1; i >= 0; i--) {
      var p = M.paperAt(i)
      if (p && p.d === rec.ref.d && Array.from(p.chars).join('') === chars) return p
    }
    return null
  }

  /* 拼音这张卷每题的结果（sumsum:pinyin:mark:v1:<卷号>:<题号>） */
  var PY_MARK = 'sumsum:pinyin:mark:v1:'
  function pinyinMarks(sheetId, field) {
    var out = {}
    var pre = PY_MARK + sheetId + ':'
    S.store.keys().forEach(function (k) {
      if (k.indexOf(pre) !== 0 || k.charAt(pre.length) === '_') return /* _sec：读了几秒，不是题 */
      var v = S.store.get(k)
      if (v && v[field || 'result'] != null) out[k.slice(pre.length)] = v[field || 'result']
    })
    return out
  }
  function pinyinSheetHere(rec) {
    return !!S.store.getString('sumsum:pinyin:sheet:v1:' + rec.ref.date + ':' + rec.ref.sheetId)
  }

  /* 拼音的老纸记录（2026-11-27 前打印的）没有题目清单 */
  function pinyinLegacy(rec) {
    return rec.module === 'pinyin' && !(rec.items && rec.items.length)
  }

  /* 打过分没有，以板块自己的数据为准：识字每日卷看那张卷 settled（考过又重新打印的另算，见 sheets-core shiziDone）；拼音看这张卷有没有每题结果 */
  function withDone(rec) {
    if (rec.module === 'shizi' && rec.ref && rec.ref.kind === 'daily') {
      var p = shiziPaper(rec)
      if (p) return p.settled ? SC().shiziDone(rec, SC().records(S.store)) : Object.assign({}, rec, { done: false })
      return rec
    }
    if (rec.module === 'pinyin' && rec.ref && rec.ref.sheetId && !pinyinLegacy(rec)) {
      var mk = pinyinMarks(rec.ref.sheetId)
      var syl = pinyinMarks(rec.ref.sheetId, 'syl') /* 题号 → 错的是词里第几个音 */
      var keys = Object.keys(mk)
      return Object.assign({}, rec, {
        done: keys.length > 0,
        /* 点了词里某几个音的（2026-12-13），错题键还原成 '题号.第几个音'，改一下时亮的还是那几个音 */
        wrong: keys.filter(function (k) { return mk[k] === 'miss' || mk[k] === 'hint' }).reduce(function (a, k) {
          return a.concat(Array.isArray(syl[k]) && syl[k].length ? syl[k].map(function (i) { return k + '.' + i }) : [k])
        }, []),
        draftId: 'py-' + rec.ref.sheetId
      })
    }
    return rec
  }

  var enrichFn = null /* 拼音页给老纸记录补上题目清单（setEnrich） */
  function prep(rec) {
    if (!rec) return null
    if (enrichFn) rec = enrichFn(rec) || rec
    return withDone(rec)
  }

  function allRecords() {
    /* 打分页是边同步边开的：识字卷在同步完成前就读进了内存，画之前重读一遍，
       不然手机第一次扫当天的卷会说「在这台设备上找不到了」（2026-12-23） */
    if (S.shiziMark && S.shiziMark.reread) S.shiziMark.reread()
    return SC().records(S.store).map(prep)
  }

  /* 某板块两天内还没打分的张数（顶栏「打分」按钮的角标） */
  function pendingCount(module) {
    return SC().pending(allRecords(), today(), module).length
  }

  /* 识字能不能改一下：只有今天最后打分的那张（下一张卷是照着它出的），而且它之后的卷还没打印 */
  function shiziEdit(rec, recs) {
    var M = S.shiziMark
    var no = '识字只能改今天最后打分的那一张：下一张卷是照着它出的。'
    if (!M) return no
    var kind = rec.ref && rec.ref.kind === 'daily' ? 'daily' : 'sheet'
    if (!M.canUndo(kind)) return no
    var latest = null
    recs.forEach(function (r) {
      if (r.module === 'shizi' && SC().isDone(r) && (!latest || (r.doneAt || 0) > (latest.doneAt || 0))) latest = r
    })
    if (!latest || latest.id !== rec.id) return no
    if (kind === 'daily' && recs.some(function (r) {
      return r.module === 'shizi' && r.ref && r.ref.kind === 'daily' && r.ref.d > rec.ref.d
    })) return '这张之后的卷已经打印了，不能再改。'
    return ''
  }

  /* ---------- 提交 ---------- */

  /* 提交后马上推上云，不等普通同步的 2 秒：家长打完分常常立刻关页（2026-12-23）。
     这次提交改了哪些键由 store 的通知收集；推不上会自动重试（js/sync.js pushNow） */
  var touched = null
  S.store.onChange(function (key) {
    if (touched && touched.indexOf(key) < 0) touched.push(key)
  })
  function submit(rec, wrong) {
    touched = []
    try {
      apply(rec, wrong)
    } finally {
      var keys = touched
      touched = null
      if (keys.length && S.sync && S.sync.pushNow && S.account && S.account.state && S.account.state.loggedIn) S.sync.pushNow(keys)
    }
  }

  function apply(rec, wrong) {
    var now = Date.now()
    /* 屏幕上这张还没打印过（识字、拼音的卷是固定的，可以先做后打分）：先把纸记录存下来 */
    if (!load(rec.id) && S.sheets && S.sheets.current && S.sheets.current() && S.sheets.current().id === rec.id) {
      S.sheets.ensureSaved(true)
    }
    if (rec.module === 'kousuan' || rec.module === 'aoshu' || rec.module === 'fuxi') {
      SC().submit(S.store, load(rec.id) || rec, wrong, now)
      return
    }
    if (rec.module === 'shizi') {
      var M = S.shiziMark
      if (!M) return
      /* 改一下：先整笔撤回，再按这次点的重新结算 */
      if (SC().isDone(rec)) M.undoSettle()
      var chars = (rec.items || []).map(function (it) { return it.key })
      M.clearPicks(chars)
      wrong.forEach(function (ch) { if (!M.picked(ch)) M.togglePick(ch) })
      M.settle(chars, shiziPaper(rec) || undefined)
      /* 同一张卷打分之前印过两次（纸号不同）：另一张一起标成已打分，今天页才不会一直催 */
      if (rec.ref && rec.ref.kind === 'daily') {
        SC().records(S.store).forEach(function (r) {
          if (r.id === rec.id || r.module !== 'shizi' || !r.ref || r.ref.kind !== 'daily' || r.ref.d !== rec.ref.d) return
          if ((r.items || []).map(function (it) { return it.key }).join('') !== chars.join('')) return
          /* 早就单独打过分的那张不动；改一下时，上回一起标的跟着改 */
          if (r.done && r.doneAt !== rec.doneAt) return
          S.store.set(SC().keyOf(r.id), Object.assign({}, r, { done: true, doneAt: now, wrong: wrong.slice() }))
        })
      }
    } else if (rec.module === 'pinyin') {
      if (!pinyinSheetHere(rec)) return
      var res = SC().pinyinResults(rec, wrong)
      /* 2026-12-13 词语按字点：记下错的是词里哪几个音（pinyin-core missLesson 按它定位到课） */
      var syl = SC().pinyinSyllables(rec, wrong)
      var sheet = { id: rec.ref.sheetId, date: rec.ref.date }
      Object.keys(res).forEach(function (k) {
        S.pinyinStorage.saveMark(sheet, k, syl[k] && res[k] === 'miss' ? { result: res[k], syl: syl[k] } : { result: res[k] })
      })
      /* 同一张卷隔天重印过（纸号不同）：那几条纸记录一起标成已打分 */
      SC().records(S.store).forEach(function (r) {
        if (r.id === rec.id || r.module !== 'pinyin' || !r.ref || r.ref.sheetId !== rec.ref.sheetId) return
        S.store.set(SC().keyOf(r.id), Object.assign({}, r, { done: true, doneAt: now, wrong: wrong.slice() }))
      })
    }
    var fresh = load(rec.id)
    if (!fresh) return
    fresh.done = true
    fresh.doneAt = now
    fresh.wrong = wrong.slice()
    delete fresh.skipped
    S.store.set(SC().keyOf(rec.id), fresh)
  }

  function isParamsPlan(id) {
    var raw = S.store.get('sumsum:kousuan:plans:v1')
    var list = raw && Array.isArray(raw.plans) ? raw.plans : []
    return list.some(function (p) { return p && p.id === id && p.kind === 'params' })
  }

  /* ---------- 面板 ---------- */

  /*
   * mount(el, opts)：
   *   module：板块（打分页可以为空，由扫的那张决定）
   *   mainId：扫的那张纸号（打分页）
   *   current()：屏幕上这张（抽屉用）：已打印的纸记录，或识字 / 拼音还没打印的卷（临时记录，提交时才存）
   *   top(ctx)：打分页在最上面放提示（找不到纸、还在上传……），返回 { html, module } 或 null
   *   others：是否列出其他板块
   *   onSubmit(rec)：提交之后
   *   onRender(info)：画完之后 { module, label, total }
   */
  function mount(el, opts) {
    opts = opts || {}
    var opened = {} /* 历史里展开的纸 */
    var listIds = [] /* 列过的纸：打完分留在原位显示「已打分」，不会一点就消失 */
    var tip = 0 /* 要不要提一句邀请朋友：打过分的张数，0 = 不提 */
    /* 打过 5 张分以后，提交完提一句；30 天最多一次，点了「不再提示」就再也不出（只记在这台设备） */
    var TIP_KEY = 'zhihebi:invite-tip'
    function tipDue() {
      if (!(S.account && S.account.state && S.account.state.loggedIn)) return 0
      try {
        var v = root.localStorage.getItem(TIP_KEY)
        if (v === 'off' || Number(v) > Date.now() - 30 * 86400000) return 0
        var n = allRecords().filter(function (r) { return SC().isDone(r) && !r.skipped }).length
        if (n < 5) return 0
        root.localStorage.setItem(TIP_KEY, String(Date.now()))
        return n
      } catch (e) { return 0 }
    }
    function tipHTML() {
      if (!tip) return ''
      return '<p class="mp-tip">已经打过 ' + tip + ' 张纸的分了。觉得有用，请朋友一起来：<a href="/invite">邀请 5 位朋友，换一年会员</a>。 <button type="button" class="link-btn" data-tip-off>不再提示</button></p>'
    }
    var extra = {} /* 还没存的临时记录（屏幕上这张） */
    el.classList.add('mpanel')

    function find(id) {
      var r = load(id)
      if (r) return prep(r)
      return extra[id] ? prep(extra[id]) : null
    }

    /* 2026-11-29 第 3 期：有错题时带一个去错题本的链接（打开对应学科页签、定位到这一块） */
    function effectHTML(rec) {
      var t = effectText(rec) || (rec.module === 'shizi' ? '没认出的字会自动安排复习。' : rec.module === 'pinyin' ? '卡住的内容会安排到后面的卷里再练。' : '')
      var nw = Array.isArray(rec.wrong) ? rec.wrong.length : 0
      if (!nw || !SC().isPractice(rec.module)) return t
      return t + (t ? ' ' : '') + '<a class="mp-cuoti" href="/cuoti#' + rec.module + '">看错题本</a>'
    }

    function effectText(rec) {
      if (!SC().rated(rec)) return ''
      if (rec.module === 'kousuan') {
        /* 按教材 / 题型出题时没有「多出进位退位」这一调，只再出错题 */
        var km = S.store.get('sumsum:kousuan:mode:v1')
        var paramsPlan = !km || (km.kind === 'level' && /^p:/.test(km.pick || '') && isParamsPlan(km.pick.slice(2)))
        var nx = SC().kousuanNext(rec, paramsPlan ? S.store.get('sumsum:settings:v1') || { carryMode: 'random' } : { carryMode: 'carryonly' })
        /* 2026-11-29 第 2 期：错题第二天回到纸上，做对了隔 3 天再查，再对过关（sheets-core reviewState） */
        var nw = Array.isArray(rec.wrong) ? rec.wrong.length : 0
        var parts = []
        if (nx.carryOverride) parts.push('下一张口算多出进位、退位的题')
        if (nw) parts.push('这 ' + nw + ' 道错题明天起' + (nw > 5 ? '陆续' : '') + '回到纸上，做对了隔 3 天再查一次，再对就过关')
        return parts.length ? parts.join('；') + '。' : '下一张口算照常出。'
      }
      if (rec.module === 'fuxi') {
        /* 复习卷：口算错题算进口算的复习，别的按题型进错题本 */
        var w = {}
        ;(Array.isArray(rec.wrong) ? rec.wrong : []).forEach(function (k) { w[k] = 1 })
        var bad = (rec.items || []).filter(function (it) { return w[it.key] })
        if (!bad.length) return '全对，这张复习卷没有要再练的。'
        var ks = bad.filter(function (it) { return it.ks }).length
        var tags = []
        bad.forEach(function (it) {
          if (it.ks) return
          var u = (rec.units || []).filter(function (x) { return x.key === it.unit })[0]
          var name = u ? u.label : it.unit
          if (tags.indexOf(name) < 0) tags.push(name)
        })
        var parts = []
        if (ks) parts.push(ks + ' 道口算明天起回到口算纸上')
        if (tags.length) parts.push(tags.join('、') + '记进错题本，可以打一张错题练习卷再练')
        return parts.join('；') + '。'
      }
      if (rec.module === 'aoshu') {
        return (rec.units || []).map(function (u) {
          var lv = SC().levelOf(rec, u.key)
          if (!lv) return ''
          return esc(u.label) + '：' + (lv === 'good' ? '记为学会了' : lv === 'ok' ? '记为学过，过几天复习' : '还没学会，「今天」页可以再练一张')
        }).filter(Boolean).join('；') + '。'
      }
      return ''
    }

    /* 识字：错的是哪几个字（纸记录的 wrong 就是字本身）。历史每行、展开的卡片里都印出来，方便几天对比（2026-12-07 站长要） */
    function wrongChars(rec) {
      if (rec.module !== 'shizi' || !SC().isDone(rec) || rec.skipped || !Array.isArray(rec.wrong)) return []
      var seen = {}
      return rec.wrong.filter(function (ch) {
        if (!ch || seen[ch]) return false
        seen[ch] = 1
        return true
      })
    }

    /* 拼音：卡住的是哪几个音（点了词里某个字的只列那个音，整题点的列整题） */
    function wrongPinyin(rec) {
      if (rec.module !== 'pinyin' || !SC().isDone(rec) || rec.skipped || !Array.isArray(rec.wrong)) return []
      var text = {}
      ;(rec.items || []).forEach(function (it) { text[it.key] = it.label })
      var out = []
      rec.wrong.forEach(function (k) {
        var p = String(k).split('.')
        var t = text[p[0]]
        if (t == null) return
        var s = p.length === 2 ? t.split(' ')[Number(p[1])] : t
        if (s && out.indexOf(s) < 0) out.push(s)
      })
      return out
    }

    function bodyHTML(rec, recs) {
      var kind = SC().MODULE_KIND[rec.module]
      var done = SC().isDone(rec)
      if (pinyinLegacy(rec)) {
        return done ? '<p class="rule">这张卷已经打过分了。</p>'
          : '<p class="rule">这张是 11 月 27 日改版前打印的拼音卷，纸上的题目没记下来。到电脑上的拼音页，打开这张卷再点「打分」。</p>'
      }
      if (rec.module === 'shizi' && !done && rec.ref && rec.ref.kind === 'daily' && !shiziPaper(rec)) {
        return '<p class="rule">这张每日卷在这台设备上找不到了（可能换过一张）。到识字页看看。</p>'
      }
      if (rec.module === 'pinyin' && !done && !pinyinSheetHere(rec)) {
        return '<p class="rule">这张拼音卷还没同步到这台设备。稍等一会儿刷新，或者在出卷的那台电脑上打分。</p>'
      }
      /* 识字今天已经点过的字带过来，别在这里提交时被清掉 */
      if (rec.module === 'shizi' && !done && S.shiziMark) {
        var d0 = R().draft(rec)
        var picked = S.shiziMark.pickedIn((rec.items || []).map(function (it) { return it.key }))
        if (!d0.all && !d0.wrong.length && picked.length) R().setDraft(R().keyOf(rec), { all: false, wrong: picked, editing: false })
      }
      var why = rec.module === 'shizi' && done ? shiziEdit(rec, recs) : ''
      return R().body(rec, {
        kind: kind,
        done: done,
        result: SC().resultText(rec),
        canEdit: !why,
        editHint: why,
        extra: wrongChars(rec).length
          ? '<p class="rate-wrongs">没认出的字：<span class="rate-wrong-chars">' + wrongChars(rec).map(esc).join(' ') + '</span></p>'
          : wrongPinyin(rec).length
            ? '<p class="rate-wrongs">卡住的音：<span class="pinyin-text">' + wrongPinyin(rec).map(esc).join('、') + '</span></p>' : '',
        effect: effectHTML(rec)
      })
    }

    function cardHTML(rec, recs, main) {
      var done = SC().isDone(rec)
      return '<section class="mcard' + (main ? ' mcard-main' : '') + '" data-card="' + esc(rec.id) + '">' +
        '<header class="mcard-head"><span class="tag">' + esc(SC().MODULE_LABEL[rec.module] || '') + '</span>' +
        '<b class="mcard-title">' + esc(rec.title) + '</b>' +
        '<span class="mcard-date">' + md(rec.date) + (done ? ' · <span class="ok">已打分</span>' : main && opts.current ? ' · 屏幕上这张' : '') + '</span></header>' +
        bodyHTML(rec, recs) + '</section>'
    }

    function histRow(rec, recs) {
      var r = SC().resultText(rec)
      var open = opened[rec.id]
      var wc = wrongChars(rec)
      return '<li class="hrow' + (open ? ' is-open' : '') + '">' +
        '<button type="button" class="hrow-btn" data-open="' + esc(rec.id) + '" aria-expanded="' + !!open + '">' +
          '<span class="hrow-date">' + md(rec.date) + '</span><span class="hrow-title' + (wc.length ? ' has-chars' : '') + '">' + esc(rec.title) + '</span>' +
          (wc.length ? '<span class="hrow-chars">' + wc.map(esc).join(' ') + '</span>' : '') +
          '<span class="hrow-st' + (r === '没打分' ? ' is-none' : r === '全对' ? ' is-ok' : ' is-bad') + '">' + r + '</span></button>' +
        (open ? cardHTML(rec, recs) : '') + '</li>'
    }

    function render() {
      var recs = allRecords()
      var byId = {}
      recs.forEach(function (r) { byId[r.id] = r })
      extra = {}
      var mainId = opts.mainId || ''
      var cur = !mainId && opts.current ? opts.current() : null
      if (cur) {
        mainId = cur.id
        if (!byId[cur.id]) {
          extra[cur.id] = cur
          var c = prep(cur)
          byId[cur.id] = c
          recs.push(c)
        }
      }
      var main = SC().validId(mainId) ? byId[mainId] || null : null
      var module = main ? main.module : SC().isPractice(opts.module) ? opts.module : ''
      var html = ''

      var top = opts.top ? opts.top({ main: main, mainId: mainId }) : null
      if (top) {
        html += top.html
        if ('module' in top) module = top.module
        if (top.hideMain) main = null
      }
      if (main && module && main.module !== module) main = null
      html += tipHTML()
      if (main) html += cardHTML(main, recs, true)
      /* 抽屉里屏幕上这张打完分，页面可能换了卷（识字出下一张）：刚打的那张留在下面「刚打过分的」里 */
      if (main && opts.current && listIds.indexOf(main.id) < 0) listIds.unshift(main.id)

      var label = SC().MODULE_LABEL[module] || ''
      if (module) {
        var pend = SC().pending(recs, today(), module).filter(function (r) { return !main || r.id !== main.id })
        pend.forEach(function (r) { if (listIds.indexOf(r.id) < 0) listIds.push(r.id) })
        var rest = listIds.map(function (id) { return byId[id] }).filter(function (r) { return r && (!main || r.id !== main.id) })
        var left = rest.filter(function (r) { return !SC().isDone(r) }).length
        if (rest.length) {
          html += '<h2 class="mark-sub">' + (left ? label + (main ? '还有' : '') + '没打分的纸 · ' + left + ' 张' : '刚打过分的') + '</h2>' +
            rest.map(function (r) { return cardHTML(r, recs) }).join('')
        } else if (!main) {
          html += '<p class="mark-all">' + label + '最近两天打印的纸都打好分了。</p>'
        }
        var shown = {}
        if (main) shown[main.id] = true
        rest.forEach(function (r) { shown[r.id] = true })
        /* 打过分的纸 2026-11-29 起留一年（错题本用），历史这里仍只列 60 天内的；满 60 天瘦过身的纸也打不开了 */
        var since = Date.now() - SC().KEEP_DAYS * 86400000
        var hist = SC().history(recs, module).filter(function (r) {
          return !shown[r.id] && !extra[r.id] && !r.slim && SC().lastTouched(r) >= since
        })
        if (hist.length) {
          html += '<h2 class="mark-sub">' + label + '历史<small>60 天内打印的纸，点开可以补打分、改一下</small></h2>' +
            '<ul class="hist">' + hist.map(function (r) { return histRow(r, recs) }).join('') + '</ul>'
        }
      } else if (!mainId) {
        html += '<p class="mark-all">选一个板块打分。</p>'
      }

      if (opts.others) {
        var links = SC().PRACTICE.filter(function (m) { return m !== module }).map(function (m) {
          return { m: m, n: SC().pending(recs, today(), m).length }
        }).filter(function (o) { return o.n || !module }).map(function (o) {
          return '<a class="omod" href="/mark?module=' + o.m + '"><b>' + SC().MODULE_LABEL[o.m] + '</b>' +
            '<span>' + (o.n ? o.n + ' 张没打分' : '去看历史') + '</span></a>'
        })
        if (links.length) html += '<h2 class="mark-sub">' + (module ? '其他板块' : '板块') + '</h2><div class="omods">' + links.join('') + '</div>'
      }

      el.innerHTML = html
      var total = (main && !SC().isDone(main) ? 1 : 0) +
        (module ? SC().pending(recs, today(), module).filter(function (r) { return !main || r.id !== main.id }).length : 0)
      if (opts.onRender) opts.onRender({ module: module, label: label, total: total })
    }

    el.addEventListener('click', function (e) {
      if (e.target.closest('[data-tip-off]')) {
        tip = 0
        try { root.localStorage.setItem(TIP_KEY, 'off') } catch (err) { /* 存不了就下次再关一次 */ }
        render()
        return
      }
      var o = e.target.closest('[data-open]')
      if (o && el.contains(o)) {
        var id = o.getAttribute('data-open')
        opened[id] = !opened[id]
        render()
        return
      }
      var hit = false
      R().click(e, {
        load: find,
        submit: function (rec, wrong) {
          submit(rec, wrong)
          hit = rec
          tip = tip || tipDue()
        },
        render: render
      })
      if (hit && opts.onSubmit) opts.onSubmit(hit)
    })

    return {
      render: render,
      /* 抽屉重新打开：收起历史、忘掉上次列过的纸 */
      reset: function () { opened = {}; listIds = []; tip = 0 }
    }
  }

  S.markPanel = {
    mount: mount,
    pendingCount: pendingCount,
    setEnrich: function (fn) { enrichFn = typeof fn === 'function' ? fn : null },
    shiziEdit: shiziEdit,
    submit: submit
  }
})(window)
