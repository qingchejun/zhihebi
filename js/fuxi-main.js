/**
 * 复习卷页面（/fuxi，2026-11-29 会员方案第 5 期起步）：选课本和考到第几单元 → 出一张期中复习卷 → 打印（可附答案页）。
 * 题目由 js/fuxi-core.js 出；这里只管排版（按 A4 一页一页量着放，大题放不下就接到下一页）和设置。
 * 错题本里口算没过关的题（sheets-core reviewBook）混进「直接写得数」。
 * 打分（2026-11-29）：纸角二维码，按题点错。口算题算进口算的错题复习，别的题按题型记进错题本「复习卷」那一块。
 * ?cuoti=1&tags=fill,word：错题本点进来的错题练习卷，只出这几种题型（换一批新题），不凑 100 分、不带附加题。
 */
;(function (root) {
  'use strict'

  var doc = root.document
  var S = root.SumSum
  var F = S.fuxi
  var KEY = 'sumsum:fuxi:v1'
  function $(id) { return doc.getElementById(id) }
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]
    })
  }

  /* ---------- 设置 ---------- */

  function defUpTo(book, kind) { return kind === 'final' ? F.SCOPES[book].final : F.SCOPES[book].midterm }
  function load() {
    var s = (S.store && S.store.get(KEY)) || {}
    var PF = S.profile
    var kid = PF && PF.get ? PF.get(S.store) : null
    var fromKid = kid && PF.mathBook ? PF.mathBook(kid) : ''
    var book = F.SCOPES[s.book] ? s.book : F.SCOPES[fromKid] ? fromKid : 'bsd1a'
    var kind = s.kind === 'final' ? 'final' : 'mid'
    var upTo = typeof s.upTo === 'number' && s.book === book && (s.kind || 'mid') === kind ? s.upTo : defUpTo(book, kind)
    var level = s.level === 'up' || s.level === 'both' ? s.level : 'base'
    return { book: book, kind: kind, level: level, upTo: upTo, seed: s.seed || (Date.now() % 100000) + 1, ans: s.ans !== false }
  }
  var st = load()
  function save() { if (S.store) S.store.set(KEY, st) }

  /* 错题练习卷：只认 TAGS 里有的题型 */
  var QS = new root.URLSearchParams(root.location.search)
  var CUOTI = QS.get('cuoti') === '1'
  /* 今天页的考前提醒带 ?kind=final / mid：直接打开那种卷 */
  var wantKind = QS.get('kind')
  if ((wantKind === 'final' || wantKind === 'mid') && wantKind !== st.kind) {
    st.kind = wantKind
    st.upTo = defUpTo(st.book, st.kind)
  }
  var ONLY = CUOTI ? String(QS.get('tags') || '').split(',').filter(function (t) { return F.TAGS[t] }) : []
  if (CUOTI && !ONLY.length) CUOTI = false
  /* 错题练习卷用自己的种子（不存）：和刚做错的那张复习卷同种子会出一模一样的题，纸号也会撞上那张 */
  var cuotiSeed = (Date.now() % 99991) + 1

  function openWrong() {
    var SC = S.sheetsCore
    if (!SC || !S.store || root.__SUMSUM_PLAN === 'free') return []
    return SC.reviewBook(SC.records(S.store), 'kousuan').filter(function (e) { return e.stage === 1 || e.stage === 2 })
      .map(function (e) { return e.key })
  }

  /* ---------- 一道题的 HTML ---------- */

  var PAREN = '<span class="fx-paren">（　　　）</span>'
  var BOX = '<span class="fx-box"></span>'
  function stemHTML(s) {
    return esc(s).replace(/\{\}/g, PAREN).replace(/\[\]/g, BOX).replace(/○/g, '<span class="fx-ring">○</span>')
  }

  /* 图形用 SVG 画，○ △ □ 一样大（字体里的三个符号大小不一） */
  var SHAPE = {
    '○': '<circle cx="12" cy="12" r="9"/>',
    '△': '<path d="M12 3.5L21 20H3z"/>',
    '□': '<rect x="4" y="4" width="16" height="16"/>',
    '☆': '<path d="M12 3l2.6 6 6.4.5-4.9 4.2 1.5 6.3L12 16.6 6.4 20l1.5-6.3L3 9.5 9.4 9z"/>'
  }
  function shape(ch, cls) {
    return SHAPE[ch] ? '<svg class="fx-shape' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-label="' + ch + '">' + SHAPE[ch] + '</svg>' : esc(ch)
  }

  /* 钟面：12 个数、时针短粗、分针长细（整时、半时） */
  function clockSVG(h, m) {
    var out = '<svg class="fx-clock" viewBox="0 0 100 100" aria-label="钟面"><circle cx="50" cy="50" r="46" class="rim"/>'
    for (var i = 1; i <= 12; i++) {
      var a = i * Math.PI / 6
      out += '<text x="' + (50 + 36 * Math.sin(a)).toFixed(1) + '" y="' + (50 - 36 * Math.cos(a) + 4).toFixed(1) + '">' + i + '</text>'
    }
    for (var k = 0; k < 60; k += 5) {
      var b = k * Math.PI / 30
      out += '<line x1="' + (50 + 43 * Math.sin(b)).toFixed(1) + '" y1="' + (50 - 43 * Math.cos(b)).toFixed(1) +
        '" x2="' + (50 + 46 * Math.sin(b)).toFixed(1) + '" y2="' + (50 - 46 * Math.cos(b)).toFixed(1) + '" class="tick"/>'
    }
    var ha = ((h % 12) + m / 60) * Math.PI / 6
    var ma = m * Math.PI / 30
    out += '<line x1="50" y1="50" x2="' + (50 + 22 * Math.sin(ha)).toFixed(1) + '" y2="' + (50 - 22 * Math.cos(ha)).toFixed(1) + '" class="hh"/>'
    out += '<line x1="50" y1="50" x2="' + (50 + 34 * Math.sin(ma)).toFixed(1) + '" y2="' + (50 - 34 * Math.cos(ma)).toFixed(1) + '" class="mh"/>'
    return out + '<circle cx="50" cy="50" r="2.5" class="pin"/></svg>'
  }

  function figHTML(fig) {
    if (!fig) return ''
    if (fig.type === 'clock') return clockSVG(fig.h, fig.m)
    if (fig.type === 'box') return '<div class="fx-fig fx-fig-box">' + shape('□', 'big') + '</div>'
    if (fig.type === 'seq') {
      return '<div class="fx-fig fx-fig-seq">' + fig.items.map(function (x) { return shape(x) }).join('') + '</div>'
    }
    var rows = fig.rows.map(function (r) {
      var out = ''
      for (var i = 0; i < r.n; i++) {
        var x = r.cross && i >= r.n - r.cross
        out += '<span class="fx-sym' + (x ? ' x' : '') + '">' + (SHAPE[r.sym] ? shape(r.sym) : esc(r.sym)) + '</span>'
      }
      return '<span class="fx-group">' + out + '</span>'
    }).join('<span class="fx-gap"></span>')
    return '<div class="fx-fig">' + rows + (fig.ask ? '<span class="fx-ask">' + esc(fig.ask) + '</span>' : '') + '</div>'
  }

  function itemHTML(q, n) {
    var num = '<span class="fx-n">' + n + '.</span>'
    if (q.kind === 'calc') return '<div class="fx-cell">' + esc(q.stem) + '<span class="fx-line"></span></div>'
    if (q.kind === 'cmp' || q.kind === 'sign') return '<div class="fx-cell">' + stemHTML(q.stem) + '</div>'
    if (q.kind === 'clock') return '<div class="fx-cell fx-clock-cell">' + figHTML(q.fig) + '<div>' + stemHTML(q.stem) + '</div></div>'
    var stem = '<div class="fx-stem">' + num + stemHTML(q.stem) + '</div>'
    /* 画一画：先读题，下面是图和留着画的地方；看图题、分一分：图在上 */
    var body = q.kind === 'draw' ? stem + figHTML(q.fig) : figHTML(q.fig) + stem
    if (q.opts) body += '<div class="fx-opts">' + q.opts.map(function (o) { return '<span>' + esc(o) + '</span>' }).join('') + '</div>'
    if (q.kind === 'word') body += '<div class="fx-work"><span>列式：</span><span class="fx-long"></span><span>答：</span><span class="fx-short"></span></div>'
    if (q.kind === 'draw' && !(q.fig && q.fig.type === 'box')) body += '<div class="fx-drawline"></div>'
    return '<div class="fx-item fx-' + q.kind + '">' + body + '</div>'
  }

  /* 一个大题拆成可以分页的小块：标题块 + 题目块（表格类的题一行一块） */
  function blocksOf(sec, isBonus) {
    var head = '<h3 class="fx-sec">' + esc(sec.no ? sec.no + '、' : '') + esc(sec.title) +
      '<small>（' + esc(sec.note || '') + (isBonus ? '' : '，共 ' + sec.score + ' 分') + '）</small></h3>'
    var grid = { calc: 4, cmp: 4, sign: 3, clock: 3 }[sec.items[0] && sec.items[0].kind]
    var blocks = []
    if (grid) {
      for (var i = 0; i < sec.items.length; i += grid) {
        blocks.push('<div class="fx-grid" style="--c:' + grid + '">' + sec.items.slice(i, i + grid).map(function (q) { return itemHTML(q) }).join('') + '</div>')
      }
    } else {
      sec.items.forEach(function (q, i) { blocks.push(itemHTML(q, i + 1)) })
    }
    blocks[0] = head + blocks[0] /* 标题不和第一块分开 */
    return blocks
  }

  function metaHTML(paper) {
    return '<div class="sheet-meta"><span>满分 ' + paper.total + ' 分</span><span class="gap"></span>姓名<span class="line w-l"></span>' +
      '<span class="gap"></span>得分<span class="line w-m"></span></div>'
  }

  function sheetShell(title, sub, meta, ans) {
    var el = doc.createElement('section')
    el.className = 'sheet fx-sheet' + (ans ? ' sheet-ans' : '') /* 答案页带 sheet-ans：二维码只放第一张题目页（js/sheets.js targetSheet） */
    el.innerHTML = '<header class="sheet-head"><div class="sheet-title">' + esc(title) +
      (sub ? '<small class="fx-sub">' + esc(sub) + '</small>' : '') + '</div>' + (meta || '') + '</header>' +
      '<div class="fx-body"></div><footer class="sheet-foot">第 1 页 / 共 1 页</footer>' /* 先放一行页码占高度，排完再改成真页码 */
    return el
  }

  /* 按 A4 一页一页放：放进去超高了就拿出来、另起一页 */
  /* qr：第一页页脚先按有二维码的高度留出来（js/sheets.js 等排完版才把二维码放进页脚，不留会把满页撑出 A4） */
  function paginate(box, blocks, title, sub, meta, ans, qr) {
    var probe = doc.createElement('div')
    probe.style.cssText = 'width:210mm;height:297mm;position:absolute;visibility:hidden'
    doc.body.appendChild(probe)
    var limit = probe.offsetHeight + 1
    probe.remove()
    var pages = []
    var page = null
    function newPage(first) {
      page = sheetShell(title, first ? sub : '', first ? meta : '', ans)
      if (first && qr) page.querySelector('.sheet-foot').classList.add('has-qr')
      box.appendChild(page)
      pages.push(page)
    }
    newPage(true)
    blocks.forEach(function (html) {
      var body = page.querySelector('.fx-body')
      var holder = doc.createElement('div')
      holder.className = 'fx-block'
      holder.innerHTML = html
      body.appendChild(holder)
      if (page.offsetHeight > limit && body.children.length > 1) {
        body.removeChild(holder)
        newPage(false)
        page.querySelector('.fx-body').appendChild(holder)
      }
    })
    return pages
  }

  function answerHTML(paper) {
    var parts = paper.sections.concat(paper.bonus ? [paper.bonus] : []).map(function (s) {
      return '<div class="fx-ans-sec"><b>' + esc(s.no ? s.no + '、' : '') + esc(s.title) + '</b>' +
        s.items.map(function (q, i) { return '<span>' + (i + 1) + '. ' + esc(q.answer) + '</span>' }).join('') + '</div>'
    })
    return parts
  }

  /* ---------- 打分：登记这张纸（js/sheets.js 印二维码、打分抽屉） ---------- */

  function plain(stem) {
    return String(stem || '').replace(/\{\}/g, '（　）').replace(/\[\]/g, '□').slice(0, 160)
  }
  function calcCat(key) {
    var t = String(key).split(' ').map(function (x) { return /^\d+$/.test(x) ? Number(x) : x })
    return S.sheetsCore && S.sheetsCore.kousuanCat ? S.sheetsCore.kousuanCat({ tokens: t }) : 'mixed'
  }
  /* papers：一张或两张（两套一起打）。两套一起时共用一个二维码：第二套的题号前加「卷二」，口算卷二已避开卷一的题 */
  function registerSheet(papers) {
    if (!S.sheets || !S.sheets.use) return
    var multi = papers.length > 1
    var units = []
    var items = []
    var seen = {}
    papers.forEach(function (paper, pi) {
      var pre = multi ? (pi ? '卷二 ' : '卷一 ') : ''
      paper.sections.forEach(function (sec) {
        if (!units.some(function (u) { return u.key === sec.id })) units.push({ key: sec.id, label: F.TAGS[sec.id] || sec.title })
        sec.items.forEach(function (q, i) {
          if (sec.id === 'calc') {
            if (seen[q.key]) return
            seen[q.key] = 1
            items.push({ key: q.key, unit: 'calc', ks: true, label: q.stem, cat: calcCat(q.key) })
            return
          }
          /* 比大小、填符号在纸上是不带题号的格子：打分按钮直接写题面，免得家长数格子点错 */
          var grid = sec.id === 'cmp' || sec.id === 'sign'
          var it = { key: (multi ? (pi ? 'B' : 'A') : '') + sec.no + (i + 1), unit: sec.id, label: pre + (grid ? plain(q.stem) : '第 ' + (i + 1) + ' 题') }
          if (q.stem) it.stem = plain(q.stem)
          if (q.fig) it.fig = true
          if (q.answer != null && String(q.answer).length <= 40) it.answer = String(q.answer)
          items.push(it)
        })
      })
    })
    var name = F.KIND_NAME[st.kind] + '复习卷'
    S.sheets.use({
      module: 'fuxi',
      title: CUOTI ? '错题练习卷' : multi ? name + '（基础 + 提高）' : name + (papers[0].level === 'up' ? '（提高）' : '（基础）'),
      idParts: JSON.stringify([st.book, st.kind, st.level, st.upTo, CUOTI ? cuotiSeed : st.seed, ONLY, items.map(function (it) { return it.key })]),
      units: units,
      items: items,
      ref: { kind: CUOTI ? 'cuoti' : st.kind, level: st.level, book: st.book, upTo: st.upTo, cuoti: CUOTI }
    })
  }

  /* ---------- 画 ---------- */

  function papersNow() {
    var base = { book: st.book, kind: st.kind, upTo: st.upTo, must: openWrong() }
    if (CUOTI) return [F.build(Object.assign(base, { seed: cuotiSeed, only: ONLY }))]
    if (st.level !== 'both') return [F.build(Object.assign(base, { seed: st.seed, level: st.level }))]
    var one = F.build(Object.assign({}, base, { seed: st.seed, level: 'base' }))
    var calc = one.sections.filter(function (x) { return x.id === 'calc' })[0]
    var two = F.build(Object.assign({}, base, { seed: st.seed * 13 + 7, level: 'up', must: [], avoid: calc ? calc.items.map(function (q) { return q.key }) : [] }))
    return [one, two]
  }

  function render() {
    var papers = papersNow()
    var box = $('preview')
    box.innerHTML = ''
    box.style.zoom = '' /* 量高度要在 1:1 下量，量完 shell.fit 再缩 */
    var pages = []
    papers.forEach(function (paper, pi) {
      var blocks = []
      paper.sections.forEach(function (s) { blocks = blocks.concat(blocksOf(s)) })
      if (paper.bonus) blocks = blocks.concat(blocksOf(paper.bonus, true))
      pages = pages.concat(paginate(box, blocks, paper.title, paper.sub, metaHTML(paper), false, pi === 0))
    })
    var ansPages = []
    if (st.ans) papers.forEach(function (paper) { ansPages = ansPages.concat(paginate(box, answerHTML(paper), paper.title + ' · 答案', '', '', true)) })
    var all = pages.concat(ansPages)
    all.forEach(function (p, i) {
      p.querySelector('.sheet-foot').textContent = (i < pages.length ? '' : '答案 · ') + '第 ' + (i + 1) + ' 页 / 共 ' + all.length + ' 页'
    })
    var paper = papers[0]
    var calc = paper.sections.filter(function (s) { return s.id === 'calc' })[0]
    var nReview = calc ? calc.items.filter(function (q) { return q.review }).length : 0
    $('work-sum').textContent = paper.scope.name + ' · 考到' + paper.scope.unitName.replace(/^第.单元 /, '')
    $('fx-tag').textContent = CUOTI ? ' · 错题练习卷' : ' · ' + F.KIND_NAME[st.kind] + '复习卷'
    var note = $('notice')
    var msg = []
    if (CUOTI) {
      msg.push('错题练习卷：只出错题本里还没过关的题型（' + ONLY.map(function (t) { return F.TAGS[t] }).join('、') + '），每种换一批新题，打对了算复习。' +
        '<a href="/fuxi">出完整的复习卷</a>')
    }
    if (nReview) msg.push('「直接写得数」里有 ' + nReview + ' 道是错题本里还没过关的口算，混在中间。')
    if (!CUOTI && papers.length > 1) msg.push('两套一起打：卷一基础在前、卷二提高在后，共用第一页上的二维码打分。')
    note.hidden = !msg.length
    note.innerHTML = msg.join(' ')
    registerSheet(papers)
    if (S.shell && S.shell.fit) S.shell.fit()
    paintPanel()
  }

  function paintPanel() {
    $('fx-book').innerHTML = Object.keys(F.SCOPES).map(function (b) {
      return '<option value="' + b + '"' + (b === st.book ? ' selected' : '') + '>' + esc(F.SCOPES[b].name) + '</option>'
    }).join('')
    var sc = F.SCOPES[st.book]
    $('fx-upto').innerHTML = sc.units.map(function (u, i) {
      var hint = st.kind === 'final' ? (i === sc.final ? '（期末考全册）' : '') : (i === sc.midterm ? '（期中一般考到这里）' : '')
      return i ? '<option value="' + i + '"' + (i === st.upTo ? ' selected' : '') + '>' + esc(u) + hint + '</option>' : ''
    }).join('')
    $('fx-ans').checked = st.ans
    Array.prototype.forEach.call(doc.querySelectorAll('[data-fx-kind]'), function (b) {
      var on = b.getAttribute('data-fx-kind') === st.kind
      b.classList.toggle('active', on)
      b.setAttribute('aria-pressed', on ? 'true' : 'false')
    })
    Array.prototype.forEach.call(doc.querySelectorAll('[data-fx-level]'), function (b) {
      var on = b.getAttribute('data-fx-level') === st.level
      b.classList.toggle('active', on)
      b.setAttribute('aria-pressed', on ? 'true' : 'false')
      b.disabled = CUOTI
    })
  }

  $('fx-book').addEventListener('change', function () {
    st.book = this.value
    st.upTo = defUpTo(st.book, st.kind)
    save(); render()
  })
  $('fx-pick').addEventListener('click', function (e) {
    var k = e.target.closest('[data-fx-kind]')
    var l = e.target.closest('[data-fx-level]')
    if (k && !k.disabled) {
      st.kind = k.getAttribute('data-fx-kind')
      st.upTo = defUpTo(st.book, st.kind)
    } else if (l && !l.disabled) {
      st.level = l.getAttribute('data-fx-level')
    } else return
    save(); render()
  })
  $('fx-upto').addEventListener('change', function () { st.upTo = Number(this.value); save(); render() })
  $('fx-ans').addEventListener('change', function () { st.ans = this.checked; save(); render() })
  $('btn-regen').addEventListener('click', function () {
    if (CUOTI) cuotiSeed = (cuotiSeed * 7 + 13) % 100000 + 1
    else { st.seed = (st.seed * 7 + 13) % 100000 + 1; save() }
    render()
  })
  $('btn-print').addEventListener('click', function () { root.print() })
  root.addEventListener('resize', function () { if (S.shell && S.shell.fit) S.shell.fit() })

  render()
  save()
  doc.documentElement.setAttribute('data-sumsum-ready', '1')
})(window)
