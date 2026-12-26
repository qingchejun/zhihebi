/**
 * 奥数页交互：表单 ↔ 设置对象双向同步、按知识点动态渲染变式勾选、
 * 重新生成 / 打印。任何参数变化都会自动重新生成并渲染（所见即所得）。
 */
(function (root) {
  'use strict'

  var doc = root.document
  var S = root.SumSum

  function $(id) {
    return doc.getElementById(id)
  }

  var els = {
    difficulty: $('f-difficulty'),
    count: $('f-count'),
    lessonpage: $('f-lessonpage'),
    practice: $('f-practice'),
    anspage: $('f-anspage'),
    copies: $('f-copies'),
    review: $('f-review'),
    title: $('f-title')
  }

  /* 单课内页（2026-11-24 起：/kousuan/coushifa 凑十法，免登录、免费版都能用）：
     html 上 data-aoshu-fixed="知识点 id"，只出这一课；目录、综合复习收起；设置单独存，不动奥数页的。
     data-aoshu-preset：第一次打开时的题型勾选（JSON），之后按家长自己改的记着 */
  var FIXED = doc.documentElement.getAttribute('data-aoshu-fixed') || ''
  /* 同一课可以开几个内页（凑十法、破十法都是第 02 课）：data-aoshu-key 区分各页自己的设置 */
  if (FIXED) S.aoshu.settings.useKey('sumsum:aoshu:fixed:' + (doc.documentElement.getAttribute('data-aoshu-key') || FIXED) + ':v1')
  var firstFixed = FIXED && !S.aoshu.settings.hasStored()
  var settings = S.aoshu.settings.load()
  if (FIXED) {
    var preset = {}
    try { preset = firstFixed ? JSON.parse(doc.documentElement.getAttribute('data-aoshu-preset') || '{}') : {} } catch (e) { preset = {} }
    settings = S.aoshu.settings.sanitize(Object.assign({}, settings, preset, { topic: FIXED, review: false }))
  }

  /* 前五课、「数独」和二年级上、三年级上前三课公开（2026-11-25 站长定前三课，2026-12-06 改）：没登录、免费版只能出公开的几课，后面的课在目录里挂锁，点了说明怎么开通；
     综合复习卷要混好几课，也只给会员。服务器只认 /aoshu 整页放行，锁哪几课由这里管（视频另由 functions/v 把关） */
  var LOGGED_IN = !!root.__SUMSUM_PLAN
  var FULL = root.__SUMSUM_PLAN === 'full'
  /* 从错题本点进来的复习卷（?review=true&reviewTopics=…&cuoti=1）：记成错题卷，当天日常纸不再复习这几课。
     错题卷的设置不存、网址不改，见 refresh */
  var CUOTI = new URLSearchParams(root.location.search).get('cuoti') === '1'
  var FREE_IDS = S.aoshu.FREE || []
  function isOpen(id) {
    return FULL || !!FIXED || FREE_IDS.indexOf(id) >= 0
  }
  /* 试看（2026-11-25）：会员的课，免费版、没登录的人也能点开看——讲解页看全，练习只露前两道、解析只露第 1 题，不能打印。
     打开页面时不自动落在试看课上（上次看的是试看课就回第 01 课）；点目录、点「接着学」、打开带课号的网址才进试看 */
  var TRIAL_KEEP = 2
  if (!isOpen(settings.topic)) {
    var askedByUrl = new URLSearchParams(root.location.search).get('topic') === settings.topic
    if (!askedByUrl || !S.aoshu.topics[settings.topic]) {
      settings = S.aoshu.settings.sanitize(Object.assign({}, settings, { topic: FREE_IDS[0], title: '' }))
    }
  }
  if (!FULL && !FIXED) {
    var legend = doc.querySelector('.topic-legend')
    if (legend) legend.insertAdjacentHTML('afterend', '<p class="topic-legend topic-legend-lock"><svg class="lock" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/></svg>= 会员，点开可以试看</p>')
  }
  function inTrial(s) {
    return !s.review && !isOpen(s.topic)
  }
  if (!FULL && settings.review) settings = S.aoshu.settings.sanitize(Object.assign({}, settings, { review: false }))
  var reviewGroup = doc.querySelector('[data-review-group]')
  if (!FULL && !FIXED && reviewGroup) reviewGroup.style.display = 'none'


  /*
   * 「已学」标记：与设置分开存（不进 URL），value 是知识点 id 数组。
   * 用户可能跳着学，交互是清单式：目录每一行自带圆点，点圆点直接切换
   * 已学状态（不用先切换过去），点课名才是选中知识点。顶栏「标记为已学」管当前这一课。
   */
  var LEARNED_KEY = 'sumsum:aoshu:learned:v1'

  function loadLearned() {
    try {
      var arr = JSON.parse(root.SumSum.store.getString(LEARNED_KEY))
      return new Set(Array.isArray(arr) ? arr : [])
    } catch (e) {
      return new Set()
    }
  }

  function saveLearned(set) {
    try {
      root.SumSum.store.set(LEARNED_KEY, Array.from(set))
    } catch (e) {
      /* 隐私模式下写入失败可忽略 */
    }
  }

  var learned = loadLearned()

  /*
   * 复习卷范围（settings.reviewTopics）和「已学」是两回事：已学记进度，范围决定这张卷混哪几课。
   * 老用户以前的复习卷就是按已学出的，第一次没有范围记录时拿已学的课垫底，打开后看到的卷子不变；
   * 之后两边各管各的。
   */
  function hasSavedScope() {
    try {
      if (CUOTI) return true
      var stored = JSON.parse(root.SumSum.store.getString('sumsum:aoshu:v1'))
      return !!stored && Object.prototype.hasOwnProperty.call(stored, 'reviewTopics')
    } catch (e) {
      return false
    }
  }
  if (!hasSavedScope()) {
    settings = S.aoshu.settings.sanitize(
      Object.assign({}, settings, { reviewTopics: Array.from(learned).join(',') })
    )
  }

  /*
   * 知识点目录：顶上一排按钮选册（一上 / 一下 / 二上 / 二下，2026-12-24；二年级旧课单独一个小链接）+ 搜索框 + 按主题折叠的列表，
   * 默认只展开当前这一课所在的主题（themeOpen 记家长手动开合的，换课就清掉）。手机上目录平时只占一行（当前课名 + 「换课」）。
   * viewStage 是纯浏览状态（看哪一册），与当前选中的知识点无关；搜索框有字时跨册列出课名里带这几个字的课；
   * 未实现的知识点（OUTLINE 里有、topics 里没有）渲染为灰色不可点。
   */
  var viewStage = (S.aoshu.topics[settings.topic] || { stage: 'L1' }).stage

  /* 点课名 = 去上这一课：复习卷开着也直接退出（勾的混哪几课保留），哪怕点的就是原来那一课 */
  function selectTopic(id) {
    if (FIXED && id !== FIXED) return
    setNav(false)
    if (id === settings.topic && !settings.review) return
    settings = S.aoshu.settings.sanitize(
      Object.assign({}, settings, { topic: id, title: '', review: false })
    )
    refresh()
  }

  var autoScoped = {} /* 这次打开页面里标「已学」时自动加进综合卷的课：马上又取消的，跟着拿出来 */

  function toggleLearned(id) {
    learned = loadLearned() /* 手机打的分可能刚同步进来，先重读再改，别拿旧的整份写回 */
    var SC = S.sheetsCore
    if (learned.has(id)) {
      learned.delete(id)
      if (SC && autoScoped[id]) SC.scopeDrop(S.store, [id])
      delete autoScoped[id]
    } else {
      learned.add(id)
      /* 新学的课自动进综合卷（2026-12-23 站长定），规则在 sheets-core scopeAdd */
      if (SC && SC.scopeAdd(S.store, [id]).length) autoScoped[id] = 1
    }
    saveLearned(learned)
    pullScope()
    renderCatalog() // 只刷目录和顶栏按钮，不重新生成题目
    paintLearnedBtn()
  }

  /* 范围刚在存储里变过（标已学、打分）：内存里的设置跟上，不然下次保存又盖回去 */
  function pullScope() {
    if (FIXED || CUOTI) return
    var s = S.store.get('sumsum:aoshu:v1')
    if (!s || typeof s !== 'object' || !('reviewTopics' in s)) s = { reviewTopics: '' }
    settings = S.aoshu.settings.sanitize(Object.assign({}, settings, { reviewTopics: s.reviewTopics }))
    renderScope(settings)
  }

  /* 同步到新数据要自动刷新：综合复习卷平时不进网址（刷新回到那一课），这次记上，刷新完还在这张卷上 */
  root.addEventListener('sumsum:autoreload', function () {
    if (!settings.review || FIXED) return
    try {
      var q = new URLSearchParams(root.location.search)
      q.set('review', 'true')
      root.history.replaceState(null, '', root.location.pathname + '?' + q)
    } catch (e) { /* 改不了网址就算了 */ }
  })

  /* 抽屉里打完分：已学、综合卷范围可能都变了。只刷目录和范围，屏幕上这张纸不动 */
  root.addEventListener('sumsum:rated', function (e) {
    if (!e.detail || e.detail.module !== 'aoshu') return
    learned = loadLearned()
    pullScope()
    renderCatalog()
    paintLearnedBtn()
  })

  function outlineOf(id) {
    return S.aoshu.OUTLINE.filter(function (o) {
      return o.id === id
    })[0]
  }

  var CAM_SVG =
    '<svg class="cam" viewBox="0 0 24 24" aria-label="有讲解视频"><rect x="3" y="6" width="13" height="12" rx="2"/>' +
    '<path d="M16 10l5-3v10l-5-3z"/></svg>'
  var LOCK_SVG = '<svg class="lock" viewBox="0 0 24 24" aria-label="会员"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/></svg>'
  var FOLD_SVG = '<svg class="fold" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>'
  var TICK_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>'

  /* 进阶课课名自带「（进阶）」，不再另加标签（2026-12-08 站长：标签把课名挡住了） */
  var ADV_TAG = ''
  var query = ''

  function rowHTML(o, withStage) {
    var done = learned.has(o.id)
    var ready = !!S.aoshu.topics[o.id]
    var shut = ready && !isOpen(o.id)
    var cls = 'tp' + (done ? ' done' : '') + (shut ? ' shut' : '') + (ready && o.id === settings.topic && !settings.review ? ' cur' : '')
    var dot = ready && !shut
      ? '<button type="button" class="tp-dot" data-learn="' + o.id + '" title="' +
        (done ? '取消「已学」标记' : '标为已学') + '" aria-pressed="' + done + '">' + TICK_SVG + '</button>'
      : '<span class="tp-dot" aria-hidden="true"></span>'
    var name = '<span class="no">' + (withStage ? S.aoshu.lessonTag(o) : o.no) + '</span><span class="nm">' + o.name + '</span>' +
      (o.adv ? ADV_TAG : '') + (S.aoshuVideos.of(o.id) ? CAM_SVG : '') + (shut ? LOCK_SVG : '')
    var btn = ready
      ? '<button type="button" class="tp-name" data-pick="' + o.id + '">' + name + '</button>'
      : '<button type="button" class="tp-name" disabled title="还没做好，敬请期待">' + name + '</button>'
    return '<div class="' + cls + '">' + dot + btn + '</div>'
  }

  /* 选册按钮：只列有课的册；旧课（STAGES 里 old: true）不占按钮，下面放小链接，清空后自己消失 */
  function renderStagePick() {
    var list = S.aoshu.stagesWithLessons()
    function btn(st, cls, text) {
      return '<button type="button" class="' + cls + '" data-stage="' + st.code + '" title="' + st.name + '" aria-pressed="' + (st.code === viewStage) + '">' + text + '</button>'
    }
    $('stage-tabs').innerHTML = list.filter(function (st) { return !st.old }).map(function (st) { return btn(st, 'stage-tab' + (st.code === viewStage ? ' active' : ''), st.short) }).join('')
    $('stage-old').innerHTML = list.filter(function (st) { return st.old }).map(function (st) { return btn(st, 'linkish', st.name) }).join('')
    var rows = bookRows(viewStage)
    var n = rows.filter(function (o) { return learned.has(o.id) }).length
    $('stage-sum').textContent = '这一册 ' + rows.length + ' 课，已学 ' + n + ' 课'
    $('learned-bar').style.width = (rows.length ? (n / rows.length) * 100 : 0) + '%'
  }

  function bookRows(code) {
    return S.aoshu.OUTLINE.filter(function (o) { return o.stage === code })
  }

  var themeOpen = {}

  /* 目录文字全来自大纲常量（OUTLINE），没有用户输入，可以直接拼 HTML；搜索词只拿来比对，不进 HTML */
  function renderCatalog() {
    var wrap = $('topic-list')
    var q = query.replace(/\s+/g, '')
    if (q) {
      var hits = S.aoshu.OUTLINE.filter(function (o) { return o.name.replace(/\s+/g, '').indexOf(q) >= 0 })
      var lastStage = ''
      wrap.innerHTML = hits.length ? hits.map(function (o) {
        var head = o.stage !== lastStage ? '<div class="tp-theme">' + S.aoshu.stageOf(o.stage).name + '</div>' : ''
        lastStage = o.stage
        return head + rowHTML(o, false)
      }).join('') : '<p class="tp-none">没有课名里带这几个字的课</p>'
    } else {
      /* 按主题分组（2026-12-04 课程重排）、折叠（2026-12-24）；没写主题的旧课直接列出来 */
      var groups = []
      bookRows(viewStage).forEach(function (o) {
        var g = groups[groups.length - 1]
        if (!g || g.theme !== (o.theme || '')) groups.push(g = { theme: o.theme || '', rows: [] })
        g.rows.push(o)
      })
      /* 默认展开哪个主题：当前这一课在这一册就是它的主题，不在就是这一册接着学的那一课的 */
      var at = outlineOf(settings.topic)
      if (!at || at.stage !== viewStage) at = nextLesson(viewStage)
      if (!at || at.stage !== viewStage) at = bookRows(viewStage)[0]
      wrap.innerHTML = groups.map(function (g, i) {
        var html = g.rows.map(function (o) { return rowHTML(o, false) }).join('')
        if (!g.theme) return html
        var key = viewStage + ':' + g.theme
        var open = themeOpen[key] != null ? themeOpen[key] : at.theme === g.theme
        var n = g.rows.filter(function (o) { return learned.has(o.id) }).length
        return '<button type="button" class="tp-fold" data-theme-key="' + key + '" aria-expanded="' + open + '" aria-controls="tp-g' + i + '">' + FOLD_SVG +
          '<span class="nm">' + g.theme + '</span><span class="n" title="学了 ' + n + ' 课，一共 ' + g.rows.length + ' 课">' + n + ' / ' + g.rows.length + '</span></button>' +
          '<div class="tp-group" id="tp-g' + i + '"' + (open ? '' : ' hidden') + '>' + html + '</div>'
      }).join('')
    }
    var cur = outlineOf(settings.topic)
    $('nav-cur').textContent = settings.review || !cur ? '综合复习卷' : S.aoshu.lessonTag(cur) + ' ' + cur.name
    renderStagePick()
    renderNextHint()
  }

  /* 手机上目录展开 / 收起（电脑上一直摊着，见 css .topic-nav.open） */
  function setNav(open) {
    var nav = doc.querySelector('.topic-nav')
    nav.classList.toggle('open', open)
    $('btn-nav').setAttribute('aria-expanded', String(open))
    $('btn-nav').textContent = open ? '收起' : '换课'
    if (!open) return
    var cur = doc.querySelector('#topic-list .tp.cur')
    if (cur) cur.scrollIntoView({ block: 'nearest' })
  }
  $('btn-nav').addEventListener('click', function () {
    setNav(this.getAttribute('aria-expanded') !== 'true')
  })

  /* 点圆点：只标已学；点课名：切换知识点。委托绑一次，目录重绘不用重绑 */
  $('topic-list').addEventListener('click', function (ev) {
    var learn = ev.target.closest('[data-learn]')
    if (learn) return toggleLearned(learn.getAttribute('data-learn'))
    var fold = ev.target.closest('[data-theme-key]')
    if (fold) {
      /* 就地开合，不重画整个目录：键盘焦点还在这个按钮上 */
      var open = fold.getAttribute('aria-expanded') !== 'true'
      themeOpen[fold.getAttribute('data-theme-key')] = open
      fold.setAttribute('aria-expanded', String(open))
      $(fold.getAttribute('aria-controls')).hidden = !open
      return
    }
    var pick = ev.target.closest('[data-pick]')
    if (pick) selectTopic(pick.getAttribute('data-pick'))
  })

  /* 顶栏：当前这一课的「标记为已学」。综合复习卷不是某一课，藏起来 */
  function paintLearnedBtn() {
    var b = $('btn-learned')
    b.hidden = settings.review || inTrial(settings)
    var on = learned.has(settings.topic)
    b.classList.toggle('on', on)
    b.setAttribute('aria-pressed', String(on))
    b.querySelector('.txt').textContent = on ? '已学 ✓' : '标记为已学'
  }

  $('btn-learned').addEventListener('click', function () {
    toggleLearned(settings.topic)
  })

  /* 从这一册起第一个还没标已学的普通课（进阶课不进主线，2026-12-08）；这一册学完了往后一册找，后面都学完才从头找（2026-12-24） */
  function nextLesson(code) {
    var books = S.aoshu.stagesWithLessons().map(function (st) { return st.code })
    var i = Math.max(0, books.indexOf(code))
    books = books.slice(i).concat(books.slice(0, i))
    for (var k = 0; k < books.length; k++) {
      var hit = bookRows(books[k]).filter(function (o) { return S.aoshu.topics[o.id] && !o.adv && !learned.has(o.id) })[0]
      if (hit) return hit
    }
    return null
  }

  /* 「接着学」：只在当前选的册里找，省得自己翻目录（首页「今天学」照旧按整个大纲找，不走这里） */
  function renderNextHint() {
    var btn = $('btn-next')
    var next = nextLesson(viewStage)
    if (!next || (next.id === settings.topic && !settings.review)) {
      btn.hidden = true
    } else {
      btn.hidden = false
      btn.textContent = '接着学 → ' + S.aoshu.lessonTag(next) + ' ' + next.name + (isOpen(next.id) ? (S.aoshuVideos.of(next.id) ? '（有视频）' : '') : '（试看）')
      btn.onclick = function () {
        if (settings.review) {
          settings = S.aoshu.settings.sanitize(Object.assign({}, settings, { review: false }))
          if (next.id === settings.topic) return refresh()
        }
        selectTopic(next.id)
      }
    }
    /* 一个主题的普通课都学完了、这个主题还有进阶课没学：提示一句，点了才去 */
    var adv = S.aoshu.advReady(function (id) { return learned.has(id) }, function (id) { return !!S.aoshu.topics[id] })
    var hint = $('adv-hint')
    if (!adv || (adv.id === settings.topic && !settings.review)) {
      hint.hidden = true
      return
    }
    hint.hidden = false
    hint.innerHTML = '「' + adv.theme + '」学完了，可以挑战 <button type="button" class="linkish">' + adv.name + '</button>'
    hint.querySelector('button').onclick = function () {
      if (settings.review) settings = S.aoshu.settings.sanitize(Object.assign({}, settings, { review: false }))
      selectTopic(adv.id)
    }
  }

  /* ---------- 复习卷范围：混哪几课 ---------- */

  var scopeOpen = {} /* 综合复习范围里哪几课展开了题型（只是看，不记） */

  /* 家长勾着的全部课（存着的）；出题用 scopeIds：去掉暂不出题的课（js/aoshu-topics.js PAUSED） */
  function savedScope(s) {
    return s.reviewTopics ? s.reviewTopics.split(',') : []
  }
  function scopeIds(s) {
    return savedScope(s).filter(function (id) { return !S.aoshu.isPaused(id) })
  }
  /* 学了、却没混进综合卷的课 */
  function missedIds(s) {
    var on = savedScope(s)
    return learnedIds().filter(function (id) { return on.indexOf(id) < 0 && !S.aoshu.isPaused(id) })
  }

  /* 家长亲手改范围：当天定死的那张换掉（自动加进来的课本来不换，见 sheets-core compositeMatch） */
  function scopeTouched() {
    var f = S.store.get(DAY_KEY)
    if (f && f.grew) unfreezeComposite()
  }

  function setScope(ids) {
    scopeTouched()
    settings = S.aoshu.settings.sanitize(Object.assign({}, settings, { reviewTopics: ids.join(',') }))
    refresh()
  }

  /* 综合复习卷里出的题型：标了 review: false 的（太简单，如巧填算符「填一个算符」）不进综合卷、也不列在题型勾选里（2026-12-06） */
  function reviewVariants(t) {
    return t.variants.filter(function (v) { return v.review !== false })
  }

  /* 勾选清单按册分组；课名来自大纲常量，没有用户输入，可以直接拼 HTML */
  function renderScope(s) {
    var box = $('review-scope')
    box.hidden = !s.review
    if (!s.review) return
    var on = {}
    scopeIds(s).forEach(function (id) {
      on[id] = 1
    })
    var off = {}
    ;(s.reviewOff ? s.reviewOff.split(',') : []).forEach(function (k) { off[k] = 1 })
    var ready = S.aoshu.OUTLINE.filter(function (o) {
      return S.aoshu.topics[o.id]
    })
    var html = ''
    S.aoshu.STAGES.forEach(function (st) {
      var rows = ready.filter(function (o) {
        return o.stage === st.code
      })
      if (!rows.length) return
      html += '<div class="scope-stage">' + st.name + '</div>' + rows.map(function (o) {
        var vs = reviewVariants(S.aoshu.topics[o.id])
        var nOn = vs.filter(function (v) { return !off[o.id + ':' + v.id] }).length
        /* 题型（2026-12-02）：选上的课可以再去掉几种题型；文字来自注册表常量 */
        var sub = on[o.id] && vs.length > 1
          ? '<button type="button" class="scope-vbtn" data-scope-open="' + o.id + '" aria-expanded="' + !!scopeOpen[o.id] + '">题型 ' + nOn + '/' + vs.length + '</button>'
          : ''
        var list = on[o.id] && scopeOpen[o.id]
          ? '<div class="scope-vs">' + vs.map(function (v) {
            return '<label class="tick"><input type="checkbox" data-off="' + o.id + ':' + v.id + '"' +
              (off[o.id + ':' + v.id] ? '' : ' checked') + ' /><span>' + v.label + '</span></label>'
          }).join('') + '</div>'
          : ''
        if (S.aoshu.isPaused(o.id)) {
          return '<div class="scope-row"><label class="tick"><input type="checkbox" disabled /><span><span class="scope-no">' + o.no + '</span>' +
            o.name + '（先不出题）</span></label></div>'
        }
        return '<div class="scope-row"><label class="tick"><input type="checkbox" data-scope="' + o.id + '"' +
          (on[o.id] ? ' checked' : '') + ' /><span><span class="scope-no">' + o.no + '</span>' +
          o.name + (o.adv ? ADV_TAG : '') + '</span></label>' + sub + '</div>' + list
      }).join('')
    })
    $('scope-list').innerHTML = html
    var n = scopeIds(s).length
    $('scope-n').textContent = n ? '已选 ' + n + ' 课' : '还没选'
    var miss = missedIds(s)
    var tip = $('scope-miss')
    if (!tip) {
      tip = doc.createElement('p')
      tip.id = 'scope-miss'
      tip.className = 'scope-miss'
      $('scope-list').parentNode.insertBefore(tip, $('scope-list'))
    }
    tip.hidden = !miss.length
    tip.innerHTML = miss.length ? '有 ' + miss.length + ' 课学了没混进来，错题也不会出。<button type="button" class="link-btn" data-scope-act="missed">加进来</button>' : ''
  }

  function offList(s) {
    return s.reviewOff ? s.reviewOff.split(',') : []
  }

  $('scope-list').addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-scope-open]')
    if (!b) return
    var id = b.getAttribute('data-scope-open')
    scopeOpen[id] = !scopeOpen[id]
    renderScope(settings)
  })

  $('scope-list').addEventListener('change', function (ev) {
    var vbox = ev.target.closest('[data-off]')
    if (vbox) {
      var k = vbox.getAttribute('data-off')
      var tid = k.split(':')[0]
      var offs = offList(settings).filter(function (x) { return x !== k })
      if (!vbox.checked) offs.push(k)
      var allOff = S.aoshu.topics[tid].variants.every(function (v) { return offs.indexOf(tid + ':' + v.id) >= 0 })
      if (allOff) {
        /* 一课的题型全去掉 = 这课不出了：把课也取消，题型恢复成全选，下次勾回来是完整的 */
        offs = offs.filter(function (x) { return x.split(':')[0] !== tid })
        scopeTouched()
        settings = S.aoshu.settings.sanitize(Object.assign({}, settings, {
          reviewOff: offs.join(','),
          reviewTopics: savedScope(settings).filter(function (id) { return id !== tid }).join(',')
        }))
      } else {
        settings = S.aoshu.settings.sanitize(Object.assign({}, settings, { reviewOff: offs.join(',') }))
      }
      return refresh()
    }
    var box = ev.target.closest('[data-scope]')
    if (!box) return
    var ids = savedScope(settings).filter(function (id) {
      return id !== box.getAttribute('data-scope')
    })
    if (box.checked) ids.push(box.getAttribute('data-scope'))
    setScope(ids) // sanitize 会按大纲顺序重排
  })

  $('review-scope').addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-scope-act]')
    if (!b) return
    var act = b.getAttribute('data-scope-act')
    if (act === 'learned') setScope(learnedIds())
    else if (act === 'missed') setScope(savedScope(settings).concat(missedIds(settings)))
    else if (act === 'none') setScope([])
  })

  doc.querySelector('.topic-nav-head').addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-stage]')
    if (!b) return
    viewStage = b.getAttribute('data-stage')
    if (query) { query = ''; $('topic-q').value = '' }
    renderCatalog()
    $('topic-list').scrollTop = 0
    var again = doc.querySelector('.topic-nav-head [data-stage="' + viewStage + '"]')
    if (again) again.focus({ preventScroll: true }) /* 按钮重画过，键盘焦点接回来 */
  })
  $('topic-q').addEventListener('input', function () {
    query = $('topic-q').value
    renderCatalog()
  })

  /* 变式勾选区：由当前知识点的 variants 动态渲染，checkbox 对应设置字段 */
  var variantEls = {}
  var builtTopicId = null
  function buildVariantList(topic) {
    builtTopicId = topic.id
    var wrap = $('variant-list')
    wrap.innerHTML = ''
    variantEls = {}
    topic.variants.forEach(function (v) {
      var label = doc.createElement('label')
      label.className = 'tick'
      var box = doc.createElement('input')
      box.type = 'checkbox'
      var span = doc.createElement('span')
      span.textContent = v.label
      label.appendChild(box)
      label.appendChild(span)
      wrap.appendChild(label)
      box.addEventListener('change', onFormChange)
      variantEls[v.setting] = box
    })
  }

  function fillForm(s) {
    els.difficulty.value = s.difficulty
    els.count.value = s.count
    els.lessonpage.checked = s.lessonPage
    els.practice.checked = s.practicePage
    els.anspage.checked = s.answerPage
    els.copies.value = String(s.copies)
    els.review.checked = s.review
    els.title.value = s.title
    Object.keys(variantEls).forEach(function (k) {
      variantEls[k].checked = s[k]
    })
    /* 综合复习卷跨多个知识点，单个知识点的题型勾选与讲解页都不适用 */
    $('group-variants').hidden = s.review
    $('tick-lesson').hidden = s.review
  }

  /* 在当前 settings 上覆盖表单值——只覆盖当前知识点的勾选框，别的知识点的变式选择保持不动 */
  function readForm() {
    var raw = Object.assign({}, settings, {
      difficulty: els.difficulty.value,
      count: els.count.value,
      lessonPage: els.lessonpage.checked,
      practicePage: els.practice.checked,
      answerPage: els.anspage.checked,
      copies: els.copies.value,
      review: els.review.checked,
      title: els.title.value.trim()
    })
    Object.keys(variantEls).forEach(function (k) {
      raw[k] = variantEls[k].checked
    })
    return S.aoshu.settings.sanitize(raw)
  }

  /* 纸张区放不下一整张 A4 时整体缩小（见 js/shell.js 的 fit） */
  function fitPreview() {
    S.shell.fit()
  }

  /* ---------- 讲解视频 ---------- */

  /*
   * 小窗在设置区最上面；「放大播放」把同一个 <video> 所在的盒子铺满屏幕（CSS 的 .is-big），
   * 不换元素，所以放大、收起时进度和播放状态都不丢。
   * 只在换课时重建：refresh() 会被改难度、改题量触发，每次重建会把正在播的视频打断。
   */
  var videoFor = null

  function durText(dur) {
    var p = dur.split(':')
    return Number(p[0]) + ' 分 ' + Number(p[1]) + ' 秒'
  }

  /* 章节、倍速按钮在 js/video-player.js（数独游戏页也用同一个播放器，2026-12-06） */
  var VP = S.videoPlayer
  var chaptersHTML = VP.chaptersHTML, attachChapters = VP.attachChapters, rateHTML = VP.rateHTML, attachRate = VP.attachRate

  function setBig(on) {
    var box = $('video-box')
    if (!box) return
    box.classList.toggle('is-big', on)
    doc.body.classList.toggle('video-big', on)
  }

  function renderVideo(s) {
    var group = $('video-group')
    var vid = group.querySelector('video')
    if (s.review) {
      /* 复习卷混了好几课，没有讲解视频：留一行说明和回到原来那一课的按钮，别让视频凭空消失 */
      if (vid) vid.pause()
      videoFor = null
      var back = outlineOf(s.topic)
      group.innerHTML = '<p class="video-none">' + CAM_SVG + '复习卷混了好几课，没有讲解视频。</p>' +
        (back ? '<button type="button" class="btn btn-sm video-back" data-act="back">回到' + S.aoshu.lessonNo(back).replace(' · ', '') +
          (S.aoshuVideos.of(s.topic) ? '（有视频）' : '') + '</button>' : '')
      return
    }
    if (videoFor === s.topic || S.store.embed) return /* 藏在今天页里出题：不加载视频 */
    videoFor = s.topic
    if (vid) vid.pause()
    var v = S.aoshuVideos.of(s.topic)
    var o = outlineOf(s.topic)
    if (!v) {
      group.hidden = !!FIXED /* 单课内页没有视频就整块不显示 */
      group.innerHTML = '<p class="video-none">' + CAM_SVG + '这一课还没有讲解视频</p>'
      return
    }
    group.hidden = false
    if (!isOpen(s.topic) && !S.aoshuVideos.free(s.topic)) {
      /* 试看：视频只给会员（服务器 functions/v 也拦着），这里放封面和时长 */
      group.innerHTML =
        '<div class="row-between"><div class="group-title">讲解视频</div>' +
          '<span class="lbl">' + durText(v.dur) + ' · 会员可看</span></div>' +
        '<div class="video-locked">' + (v.poster ? '<img src="' + v.poster + '" alt="" loading="lazy">' : '') +
          '<span>' + LOCK_SVG + S.aoshu.lessonNo(o) + '讲解视频 · 开通会员后可看</span></div>'
      return
    }
    /* 文字来自大纲常量和视频登记表，没有用户输入 */
    group.innerHTML =
      '<div class="row-between"><div class="group-title">讲解视频</div>' +
        '<span class="lbl">' + durText(v.dur) + ' · 只在屏幕播放</span></div>' +
      '<div class="video-box" id="video-box">' +
        '<div class="video-top"><span>' + S.aoshu.lessonNo(o) + ' · ' + o.name + ' · 讲解视频</span>' +
          '<button type="button" class="btn" data-act="small">收起（Esc）</button></div>' +
        '<video controls preload="metadata" playsinline' + (v.poster ? ' poster="' + v.poster + '"' : '') + ' src="' + v.src + '"></video>' +
        chaptersHTML(v.chapters) +
        rateHTML() +
        '<p class="video-foot">视频只在屏幕上播放，不会打印。</p>' +
      '</div>' +
      '<button type="button" class="btn btn-sm" data-act="big">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>' +
        '放大播放（给孩子看）</button>'
    /* 看到哪儿记进孩子的练习记录（js/video-log.js，2026-12-01），站长在后台看播放情况；没登录不记 */
    if (LOGGED_IN && S.videoLog) S.videoLog.attach(group.querySelector('video'), s.topic)
    attachChapters(group)
    attachRate(group)
  }

  $('video-group').addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-act]')
    if (!b) return
    if (b.getAttribute('data-act') === 'back') return selectTopic(settings.topic)
    setBig(b.getAttribute('data-act') === 'big')
  })

  doc.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && doc.body.classList.contains('video-big')) setBig(false)
  })

  /* 顶栏：第几课叫什么、这一沓纸由哪几部分组成 */
  function paintHead(s, pages) {
    var o = outlineOf(s.topic)
    /* 单课内页、没登录时（搜索引擎看到的就是这样）H1 用网页里写死的；课名放进顶栏小字 */
    var lessonName = s.review ? '综合复习卷' : S.aoshu.lessonNo(o) + ' · ' + o.name
    if (!FIXED && LOGGED_IN) $('lesson-title').textContent = lessonName
    var parts = []
    if (pages.lesson) parts.push('讲解 ' + pages.lesson + ' 页')
    if (pages.practice) parts.push('练习 ' + pages.practice + ' 页' + (s.copies > 1 ? ' × ' + s.copies + ' 份' : ''))
    if (pages.answer) parts.push('解析 ' + pages.answer + ' 页')
    S.shell.summary(!FIXED && !LOGGED_IN ? [lessonName, parts.join(' + ')] : [parts.join(' + ')])
    paintLearnedBtn()
  }

  /* 已学且已实现的知识点，按大纲顺序 */
  function learnedIds() {
    return S.aoshu.OUTLINE.filter(function (o) {
      return learned.has(o.id) && S.aoshu.topics[o.id]
    }).map(function (o) {
      return o.id
    })
  }

  /*
   * 综合复习卷：从勾选范围里的知识点轮着抽题。每道题都走对应知识点自己的
   * 生成器（题型勾选、难度档都沿用），所以解析、图示一切照旧；
   * 额外记下知识点名字，解析页上标出来，方便家长知道这题在考什么。
   */
  /*
   * 综合复习卷：先用 planReview 排好每道题出自哪一课（5 道一组、每课至少 1 道、多的给最新的课），
   * 再按课出题。同一组里同一课要 2 道时一次出 2 道，走单课出题的轮题型规则，两道不会是同一种题型。
   */
  function generateReview(s) {
    var ids = scopeIds(s)
    if (!ids.length) return { questions: [], shortfall: s.count, noTopics: true }
    var U = S.aoshu.util
    var plan = U.planReview(ids, s.count)
    var out = []
    var seen = {}

    function labelOf(id) {
      var entry = S.aoshu.OUTLINE.filter(function (o) {
        return o.id === id
      })[0]
      return S.aoshu.lessonTag(entry) + ' ' + entry.name
    }

    /* 从某一课出 n 道全卷没出过的题；出不够就返回几道算几道 */
    function draw(id, n) {
      var got = []
      for (var t = 0; t < 6 && got.length < n; t++) {
        var sub = S.aoshu.settings.sanitize(Object.assign({}, s, { topic: id, count: n + t, review: false }))
        S.aoshu.topics[id].generate(sub).questions.forEach(function (q) {
          var k = id + '#' + q.key
          if (got.length < n && !seen[k]) {
            seen[k] = 1
            got.push(Object.assign({}, q, { topicLabel: labelOf(id), topicId: id }))
          }
        })
      }
      return got
    }

    for (var g = 0; g < plan.length; g += U.GROUP) {
      var slots = plan.slice(g, g + U.GROUP)
      var need = {}
      slots.forEach(function (id) {
        need[id] = (need[id] || 0) + 1
      })
      var pool = {}
      Object.keys(need).forEach(function (id) {
        pool[id] = draw(id, need[id])
      })
      slots.forEach(function (id) {
        var q = pool[id].shift()
        /* 这一课的题出完了（题库小），换一课顶上，不缺题 */
        for (var j = 0; !q && j < ids.length; j++) q = draw(ids[(ids.indexOf(id) + j + 1) % ids.length], 1)[0]
        if (q) out.push(q)
      })
    }
    return { questions: out, shortfall: s.count - out.length, topicCount: ids.length }
  }

  var firstPaint = true

  /* 扫码登记：练习页第一页印二维码，打印时记下这张。单课 → 这一课一个打分单位；
     复习卷 → 每课一个；题目按所属课登记，点错的题让那一课进「待复习」 */
  function topicLabel(id) {
    var entry = S.aoshu.OUTLINE.filter(function (o) { return o.id === id })[0]
    return entry ? S.aoshu.lessonTag(entry) + ' ' + entry.name : id
  }

  /* 错题复习（2026-12-02 站长定，替换 11-29 的「单课卷末尾挂复习题」）：
     周末学新课的单课卷只练新课；到期的错题全放到综合复习卷上，按「课 + 题型」排（js/aoshu-topics.js planComposite）。
     哪种题型到期按打分记录推算（sheets-core 模块 aoshuv：错了第二天、对了隔 3 天、再对过关、30 天抽查）；
     哪天没打印就是没做，到期的顺延到下一张。只给会员；错题本点进来的错题卷（cuoti=1）还走老的按课混出 */
  function ymd(d) {
    function p(n) { return (n < 10 ? '0' : '') + n }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate())
  }
  var NEW_DAYS = 7 /* 新课学后一周内，每张综合卷放 1 道 */

  /* 新学的课：最后标「已学」的那一课（已学清单按标的先后存）；它第一次上纸满一周后就不算新课了 */
  function newestLesson(seen, today, scope) {
    var arr = Array.from(learned).filter(function (id) { return S.aoshu.topics[id] && !S.aoshu.isPaused(id) })
    var id = arr[arr.length - 1]
    if (!id || scope.indexOf(id) < 0) return null
    var first = seen.first[id]
    return !first || S.sheetsCore.addDays(first, NEW_DAYS) > today ? id : null
  }

  function compositeUnits(s) {
    var off = {}
    ;(s.reviewOff ? s.reviewOff.split(',') : []).forEach(function (k) { off[k] = 1 })
    var units = []
    scopeIds(s).forEach(function (id) {
      reviewVariants(S.aoshu.topics[id]).forEach(function (v) {
        if (!off[id + ':' + v.id]) units.push({ topic: id, variant: v.id })
      })
    })
    return units
  }

  function useComposite(s) {
    var SC = S.sheetsCore
    return FULL && !CUOTI && s.review && !!(SC && SC.aoshuSeen && S.store)
  }

  function generateComposite(s) {
    var ids = scopeIds(s)
    var units = compositeUnits(s)
    if (!ids.length || !units.length) return { questions: [], shortfall: s.count, noTopics: true }
    var SC = S.sheetsCore
    var U = S.aoshu.util
    var recs = SC.records(S.store)
    var today = ymd(new Date())
    /* 只看今天以前的纸：今天这张打完分再打开，屏幕上还是孩子手里那张 */
    var before = recs.filter(function (r) { return r && r.date < today })
    var state = SC.reviewState(before, SC.AOSHU_V)
    var seen = SC.aoshuSeen(recs, today)
    var plan = U.planComposite({
      units: units,
      due: SC.reviewDue(before, SC.AOSHU_V, today, 99, SC.cuotiToday(recs, SC.AOSHU_V, today)),
      waiting: state.filter(function (x) { return x.due > today }).map(function (x) { return x.key }),
      last: seen.last,
      newest: newestLesson(seen, today, ids),
      count: s.count
    })
    var out = []
    var got = {}
    var allowed = {}
    units.forEach(function (u) { (allowed[u.topic] = allowed[u.topic] || []).push(u.variant) })
    /* 出一道指定题型的题，全卷不重复 */
    function one(topic, variant) {
      var q = U.drawVariant(s, topic, variant, got)
      return q && Object.assign(q, { topicLabel: topicLabel(topic), topicId: topic })
    }
    /* 这课勾着的题型里随便哪种出一道；家长去掉的题型绝不出 */
    function anyOf(topic, first) {
      var vs = (allowed[topic] || []).slice()
      if (first) vs = [first].concat(vs.filter(function (v) { return v !== first }))
      for (var i = 0; i < vs.length; i++) {
        var q = null
        try { q = one(topic, vs[i]) } catch (e) { q = null }
        if (q) return q
      }
      return null
    }
    plan.forEach(function (slot) {
      /* 出不来（题库小、出完了）就这课别的勾着的题型，再不行换一课顶上 */
      var q = anyOf(slot.topic, slot.variant)
      for (var j = 0; !q && j < ids.length; j++) q = anyOf(ids[(ids.indexOf(slot.topic) + j + 1) % ids.length])
      if (q) out.push(Object.assign(q, { isReview: slot.kind === 'review' }))
    })
    return { questions: out, shortfall: s.count - out.length, topicCount: ids.length }
  }

  /* 综合复习卷当天定死（2026-12-07 站长定）：当天第一次出的那张原样记下（题目、顺序、数字），当天再打开直接拿出来，
     去单课卷改题型勾选、开关来回切、当天打完分、网站更新都不变；只有点「重新生成」、或在综合卷里亲手改范围 / 去掉的题型 /
     题量 / 难度才换（换完的那张成为当天新的定死卷）；第二天自动换新。只存一份（今天的），存在本机 */
  var DAY_KEY = 'sumsum:aoshu:composite-day:v1'
  function compositeSig(s) {
    return JSON.stringify([s.difficulty, s.count, s.reviewTopics || '', s.reviewOff || ''])
  }
  function frozenComposite(s, genSeed) {
    var f = null
    try { f = S.store.get(DAY_KEY) } catch (e) { f = null }
    if (!f || f.date !== ymd(new Date()) || !S.sheetsCore.compositeMatch(f, compositeSig(s)) || !Array.isArray(f.questions) || !f.questions.length) return null
    if (f.questions.some(function (q) { return S.aoshu.isPaused(q.topicId) })) return null
    return { sig: f.sig, questions: f.questions, shortfall: f.shortfall || 0, topicCount: f.topicCount, genSeed: f.genSeed || genSeed }
  }
  function freezeComposite(s, genSeed, result) {
    if (!result.questions.length) return
    try {
      S.store.set(DAY_KEY, { date: ymd(new Date()), sig: compositeSig(s), genSeed: genSeed,
        questions: result.questions, shortfall: result.shortfall, topicCount: result.topicCount })
    } catch (e) { /* 存不下（隐私模式）就照旧每次现算 */ }
  }
  function unfreezeComposite() {
    /* 写空值，不删键：删了再存会被当成第一次写入（时间记 1），同步时又被云端早上那张盖回来（2026-12-23） */
    try { S.store.set(DAY_KEY, null) } catch (e) {}
  }

  function registerSheet(s, topic, result, seed) {
    if (!S.sheets || !s.practicePage || !result.questions.length || inTrial(s)) return
    var units = []
    var items = result.questions.map(function (q, i) {
      var tid = q.topicId || (s.review ? null : topic.id) /* 单课卷末尾的复习题算它自己那一课 */
      if (tid && !units.some(function (u) { return u.key === tid })) {
        units.push({ key: tid, label: topicLabel(tid) })
      }
      /* 题面和答案也记下（2026-11-29 第 3 期）：错题本里能看到孩子错的原题。带图的题只记文字，标 fig */
      var it = { key: String(i + 1), label: '第 ' + (i + 1) + ' 题', unit: tid }
      if (q.variant) it.v = String(q.variant) /* 题型：综合复习卷按「课 + 题型」排复习（2026-12-02） */
      if (q.stem) it.stem = String(q.stem).slice(0, 160)
      if (q.answer != null && String(q.answer).length <= 40) it.answer = String(q.answer) + (q.unit ? q.unit : '')
      if (q.stemHTML) it.fig = true
      return it
    }).filter(function (it) { return !!it.unit }) /* 不知道属于哪课的题点了也没地方记，不列出来 */
    S.sheets.use({
      module: 'aoshu',
      title: s.title || (s.review ? '综合复习' : topicLabel(topic.id)),
      /* 综合卷只拿它自己的设置算纸号：单课卷那边改了题型勾选，当天定死的这张纸号也不变 */
      idParts: JSON.stringify([useComposite(s) ? ['composite', result.sig || compositeSig(s)] : Object.assign({}, s, { copies: undefined }) /* 印几份不改纸号 */, seed, result.questions.length, items.map(function (it) { return it.unit })]),
      units: units,
      items: items,
      ref: CUOTI && s.review ? { review: true, cuoti: true } : { review: !!s.review }
    })
  }

  /* ---------- 试看条：纸张上方说明 + 两种开通方式 ---------- */
  var PRINT_HTML = $('btn-print').innerHTML
  var WANT_KEY = 'zhihebi:lk-want' /* 跟会员说明页同一个记号：弹框里注册完回来自动登记 */
  var trialTracked = {}
  function isGuest() {
    var A = S.account
    return !(A && A.state && A.state.loggedIn) && !LOGGED_IN
  }
  function wantCall(method) {
    return root.fetch('/api/auth/want', method === 'POST'
      ? { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: '{"want":true}' }
      : { credentials: 'same-origin' }).then(function (r) { return r.json() })
  }
  var wantEmail = ''
  function wantDone(email) {
    wantEmail = email
    var b = doc.querySelector('[data-trial-want]')
    var m = doc.querySelector('[data-trial-want-msg]')
    if (b) { b.disabled = true; b.textContent = '已登记' }
    if (m) { m.textContent = '付费开通上线那天，发邮件到 ' + email + ' 告诉你。'; m.hidden = false }
  }
  function wantRecord() {
    var m = doc.querySelector('[data-trial-want-msg]')
    wantCall('POST').then(function (d) {
      if (d && d.ok && d.wanted) return wantDone(d.email)
      if (m) { m.textContent = (d && d.error) || '没登记上，稍后再试一次。'; m.hidden = false }
    }).catch(function () {
      if (m) { m.textContent = '网络不太好，没登记上，稍后再试一次。'; m.hidden = false }
    })
  }
  var wantChecked = false
  function buildTrialBar(o) {
    var bar = $('trial-bar')
    if (!bar) {
      bar = doc.createElement('div')
      bar.id = 'trial-bar'
      bar.className = 'trial-bar'
      $('preview').parentNode.insertBefore(bar, $('preview'))
      bar.addEventListener('click', function (ev) {
        if (ev.target.closest('[data-trial-want]')) {
          if (isGuest()) {
            try { root.sessionStorage.setItem(WANT_KEY, '1') } catch (e) { /* 忽略 */ }
            if (S.accountUI && S.accountUI.open) S.accountUI.open('register', '注册一个免费账号，付费开通上线那天发邮件告诉你。')
          } else wantRecord()
        }
        if (ev.target.closest('[data-trial-login]') && S.accountUI && S.accountUI.open) S.accountUI.open('register', '先注册或登录，再填邀请码开通会员。')
      })
    }
    var guest = isGuest()
    var key = o.id + (guest ? ':g' : ':u')
    if (bar.getAttribute('data-key') === key) return /* 改难度、换一批不重画，别把填了一半的邀请码冲掉 */
    bar.setAttribute('data-key', key)
    /* 文字来自大纲常量，没有用户输入 */
    bar.innerHTML =
      '<div class="trial-head"><b>' + S.aoshu.lessonNo(o) + '「' + o.name + '」是会员内容，现在是试看</b>' +
        '<p>讲解页能看全；练习题只显示前 ' + TRIAL_KEEP + ' 道，解析只显示第 1 题。开通会员后，每一课都能整课打印，带讲解视频。</p></div>' +
      '<div class="trial-ways">' +
        '<div class="trial-way"><span>朋友给了邀请码</span>' +
          (guest
            ? '<button type="button" class="btn" data-trial-login>注册 / 登录后填码</button>'
            : '<form class="redeem-form" data-redeem novalidate><input class="input input-code" type="text" name="invite" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="9" placeholder="如 K7M2-QF9W" aria-label="邀请码">' +
              '<button type="submit" class="btn btn-primary">开通会员</button><p class="redeem-msg" data-redeem-msg role="alert" hidden></p></form>') +
        '</div>' +
        (S.pay && S.pay.on()
          /* 2026-11-28 付费开通上线（js/pay.js） */
          ? '<div class="trial-way" data-pay-scope><span>付费开通 · ' + S.pay.label() + '</span>' +
            '<button type="button" class="btn btn-primary" data-pay-buy>开通会员</button>' +
            '<p class="lk-want-msg" data-pay-msg role="status" hidden></p></div>'
          : '<div class="trial-way"><span>付费开通马上上线</span>' +
            '<button type="button" class="btn" data-trial-want>' + (guest ? '注册，开通时通知我' : '开通时通知我') + '</button>' +
            '<p class="lk-want-msg" data-trial-want-msg role="status" hidden></p></div>') +
      '</div>'
    if (guest || (S.pay && S.pay.on())) return
    if (wantEmail) return wantDone(wantEmail)
    if (wantChecked) return
    wantChecked = true
    var pending = false
    try { pending = root.sessionStorage.getItem(WANT_KEY) === '1'; root.sessionStorage.removeItem(WANT_KEY) } catch (e) { /* 忽略 */ }
    if (pending) wantRecord()
    else wantCall('GET').then(function (d) { if (d && d.ok && d.wanted) wantDone(d.email) }).catch(function () {})
  }
  function paintTrial(s) {
    var trial = inTrial(s)
    doc.documentElement.classList.toggle('aoshu-trial', trial)
    var bar = $('trial-bar')
    if (trial) buildTrialBar(outlineOf(s.topic))
    else if (bar) bar.remove()
    var pb = $('btn-print')
    var label = trial ? '开通会员' : '打印'
    if (pb.textContent !== label) {
      if (trial) pb.textContent = label
      else pb.innerHTML = PRINT_HTML
    }
    pb.title = trial ? '这一课是会员内容，试看不能打印' : ''
    var mark = $('btn-mark')
    if (mark) mark.hidden = trial
    /* 记一笔试看了哪一课（访问统计的自定义事件，只记课号，不记账号）：12-08 定收费时看家长最常点开哪几课 */
    if (trial && !trialTracked[s.topic]) {
      trialTracked[s.topic] = 1
      try { if (root.rybbit && root.rybbit.event) root.rybbit.event('aoshu_trial', { lesson: S.aoshu.lessonTag(outlineOf(s.topic)) }) } catch (e) { /* 统计没加载就算了 */ }
    }
  }
  /* 在弹框里注册、登录完（页面不刷新）：会员直接刷新；免费版把试看条换成登录后的样子 */
  doc.addEventListener('DOMContentLoaded', function () {
    var A = S.account
    if (!A || !A.onChange) return
    A.onChange(function () {
      if (!A.state.loggedIn) return
      if (A.state.plan === 'full' && !FULL) { root.location.reload(); return }
      if (inTrial(settings)) buildTrialBar(outlineOf(settings.topic))
    })
  })

  /* 主流程：保存设置 → 同步表单 → 生成题目 → 渲染练习纸 */
  function refresh() {
    var trial = inTrial(settings)
    if (CUOTI && !settings.review) {
      /* 从错题卷换去别的课：错题卷结束，综合卷范围恢复成家长自己勾的 */
      CUOTI = false
      pullScope()
    }
    /* 错题卷只是临时混这几课，不存：以前会把家长勾的综合卷范围盖成这几课（2026-12-23） */
    if (CUOTI) { /* 网址也原样留着，刷新还是这张错题卷 */ }
    else if (!trial) S.aoshu.settings.save(settings)
    else {
      /* 试看课不存进设置（下次打开回到能打印的课），网址带上课号，刷新、转发都还是这一课的试看 */
      try { root.history.replaceState(null, '', root.location.pathname + '?topic=' + encodeURIComponent(settings.topic)) } catch (e) { /* 忽略 */ }
    }
    var topic = S.aoshu.topics[settings.topic]
    var switched = builtTopicId !== topic.id
    if (switched) {
      buildVariantList(topic) // 切换知识点时重建变式勾选区
      viewStage = topic.stage // 并把目录切到该知识点所在的册
      themeOpen = {} // 只展开这一课所在的主题
    }
    renderCatalog()
    /* 从「今天」或「接着学」跳过来时，当前这一课可能在目录下半截，滚到看得见 */
    var cur = (switched || firstPaint) && doc.querySelector('#topic-list .tp.cur')
    if (cur) cur.scrollIntoView({ block: 'nearest' })
    firstPaint = false
    fillForm(settings)

    /* 出题走种子账本：同课同设置给同一个种子（走开再回来题目不变），
       改了影响题目的设置或点「重新生成」才滚新种子（见 js/aoshu-batch.js） */
    var batch = S.aoshu.batch
    var seed = batch.seedFor(batch.keyOf(settings), batch.sigOf(settings))
    var composite = useComposite(settings)
    /* 综合复习卷每天按到期的错题重排：种子再掺上日期，同一天不变、第二天自动换一批 */
    var genSeed = composite ? (String(seed) + '|' + ymd(new Date())).split('').reduce(function (h, c) {
      return (Math.imul(h ^ c.charCodeAt(0), 16777619)) >>> 0
    }, 2166136261) || 1 : seed
    var result = composite ? frozenComposite(settings, genSeed) : null
    if (result) genSeed = result.genSeed
    else {
      result = S.aoshu.util.withSeed(genSeed, function () {
        return composite ? generateComposite(settings) : settings.review ? generateReview(settings) : topic.generate(settings)
      })
      if (composite) freezeComposite(settings, genSeed, result)
    }
    var pages = S.aoshu.render.render($('preview'), settings, result.questions, {
      review: settings.review,
      topicCount: result.topicCount,
      trial: trial ? TRIAL_KEEP : 0
    })
    S.printCopies.apply($('preview'), settings.copies) /* 多份：练习题按人复制，讲解页、解析页只留一份；要在放二维码之前 */
    fitPreview()
    registerSheet(settings, topic, result, genSeed)
    renderVideo(settings)
    renderScope(settings)
    paintHead(settings, pages)
    paintTrial(settings)

    var notice = $('notice')
    if (result.noTopics) {
      notice.textContent =
        '综合复习卷还没选要混哪几课。在右边「综合复习」下面勾几课就能出题了。' +
        (savedScope(settings).length ? '（勾着的课现在先不出题）' : '')
      notice.hidden = false
    } else if (result.shortfall > 0) {
      notice.textContent = settings.review
        ? '选的这几课凑不出这么多不重复的题（只有 ' + result.questions.length +
          ' 道）。可以减少题量，或在右边多勾几课。'
        : '当前参数下不重复的题目只有 ' + result.questions.length +
          ' 道（少于设定的 ' + settings.count +
          ' 道）。可以减少题量、提高难度档，或多勾选几种题型。'
      notice.hidden = false
    } else {
      notice.hidden = true
    }
  }

  function onFormChange() {
    settings = readForm()
    refresh()
  }

  Object.keys(els).forEach(function (k) {
    els[k].addEventListener('change', onFormChange)
  })

  buildVariantList(S.aoshu.topics[settings.topic])

  /* 重新生成：参数不变也要换一批——滚新种子再刷新 */
  $('btn-regen').addEventListener('click', function () {
    var batch = S.aoshu.batch
    var seed = batch.roll(batch.keyOf(settings), batch.sigOf(settings))
    var old = S.store.embed && useComposite(settings) ? frozenComposite(settings, seed) : null
    if (old) {
      /* 今天页里重新生成：照今天定好的课和题型换新题（在奥数页点还是整张重排） */
      freezeComposite(settings, seed, Object.assign({}, old, {
        questions: S.aoshu.util.withSeed(seed, function () { return S.aoshu.util.redraw(old.questions, settings) })
      }))
    } else if (useComposite(settings)) unfreezeComposite()
    refresh()
  })

  $('btn-print').addEventListener('click', function () {
    if (inTrial(settings)) {
      var bar = $('trial-bar')
      if (bar) { bar.scrollIntoView({ block: 'nearest' }); bar.classList.remove('flash'); void bar.offsetWidth; bar.classList.add('flash') }
      return
    }
    root.print()
  })

  root.addEventListener('resize', fitPreview)

  /* 页面隔天未刷新直接打印（含浏览器菜单打印）时，日期仍保证是当天 */
  root.addEventListener('beforeprint', S.render.refreshDates)

  refresh()

  /* 完工标记：上面任何一步抛错都到不了这里；HTML 里的防护脚本据此判断并提示 */
  document.documentElement.setAttribute('data-sumsum-ready', '1')
})(window)
