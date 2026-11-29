/**
 * 复习卷页面（/fuxi，2026-11-29 会员方案第 5 期起步）：选课本和考到第几单元 → 出一张期中复习卷 → 打印（可附答案页）。
 * 题目由 js/fuxi-core.js 出；这里只管排版（按 A4 一页一页量着放，大题放不下就接到下一页）和设置。
 * 错题本里口算没过关的题（sheets-core reviewBook）混进「直接写得数」。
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

  function load() {
    var s = (S.store && S.store.get(KEY)) || {}
    var PF = S.profile
    var kid = PF && PF.get ? PF.get(S.store) : null
    var fromKid = kid && PF.mathBook ? PF.mathBook(kid) : ''
    var book = F.SCOPES[s.book] ? s.book : F.SCOPES[fromKid] ? fromKid : 'bsd1a'
    var upTo = typeof s.upTo === 'number' && s.book === book ? s.upTo : F.SCOPES[book].midterm
    return { book: book, upTo: upTo, seed: s.seed || (Date.now() % 100000) + 1, ans: s.ans !== false }
  }
  var st = load()
  function save() { if (S.store) S.store.set(KEY, st) }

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

  function figHTML(fig) {
    if (!fig) return ''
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
    var grid = { calc: 4, cmp: 4, sign: 3 }[sec.items[0] && sec.items[0].kind]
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

  function sheetShell(title, sub, meta) {
    var el = doc.createElement('section')
    el.className = 'sheet fx-sheet'
    el.innerHTML = '<header class="sheet-head"><div class="sheet-title">' + esc(title) +
      (sub ? '<small class="fx-sub">' + esc(sub) + '</small>' : '') + '</div>' + (meta || '') + '</header>' +
      '<div class="fx-body"></div><footer class="sheet-foot"></footer>'
    return el
  }

  /* 按 A4 一页一页放：放进去超高了就拿出来、另起一页 */
  function paginate(box, blocks, title, sub, meta) {
    var probe = doc.createElement('div')
    probe.style.cssText = 'width:210mm;height:297mm;position:absolute;visibility:hidden'
    doc.body.appendChild(probe)
    var limit = probe.offsetHeight + 1
    probe.remove()
    var pages = []
    var page = null
    function newPage(first) {
      page = sheetShell(title, first ? sub : '', first ? meta : '')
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
    var parts = paper.sections.concat([paper.bonus]).map(function (s) {
      return '<div class="fx-ans-sec"><b>' + esc(s.no ? s.no + '、' : '') + esc(s.title) + '</b>' +
        s.items.map(function (q, i) { return '<span>' + (i + 1) + '. ' + esc(q.answer) + '</span>' }).join('') + '</div>'
    })
    return parts
  }

  /* ---------- 画 ---------- */

  function render() {
    var paper = F.build({ book: st.book, upTo: st.upTo, seed: st.seed, must: openWrong() })
    var box = $('preview')
    box.innerHTML = ''
    box.style.zoom = '' /* 量高度要在 1:1 下量，量完 shell.fit 再缩 */
    var blocks = []
    paper.sections.forEach(function (s) { blocks = blocks.concat(blocksOf(s)) })
    blocks = blocks.concat(blocksOf(paper.bonus, true))
    var pages = paginate(box, blocks, paper.title, paper.sub, metaHTML(paper))
    var ansPages = st.ans ? paginate(box, answerHTML(paper), paper.title + ' · 答案', '', '') : []
    var all = pages.concat(ansPages)
    all.forEach(function (p, i) {
      p.querySelector('.sheet-foot').textContent = (i < pages.length ? '' : '答案 · ') + '第 ' + (i + 1) + ' 页 / 共 ' + all.length + ' 页'
    })
    var nReview = paper.sections[0] && paper.sections[0].items.filter(function (q) { return q.review }).length
    $('work-sum').textContent = paper.scope.name + ' · 考到' + paper.scope.unitName.replace(/^第.单元 /, '')
    var note = $('notice')
    note.hidden = !nReview
    if (nReview) note.textContent = '「直接写得数」里有 ' + nReview + ' 道是错题本里还没过关的口算，混在中间。'
    if (S.shell && S.shell.fit) S.shell.fit()
    paintPanel()
  }

  function paintPanel() {
    $('fx-book').innerHTML = Object.keys(F.SCOPES).map(function (b) {
      return '<option value="' + b + '"' + (b === st.book ? ' selected' : '') + '>' + esc(F.SCOPES[b].name) + '</option>'
    }).join('')
    var sc = F.SCOPES[st.book]
    $('fx-upto').innerHTML = sc.units.map(function (u, i) {
      return i ? '<option value="' + i + '"' + (i === st.upTo ? ' selected' : '') + '>' + esc(u) + (i === sc.midterm ? '（期中一般考到这里）' : '') + '</option>' : ''
    }).join('')
    $('fx-ans').checked = st.ans
  }

  $('fx-book').addEventListener('change', function () {
    st.book = this.value
    st.upTo = F.SCOPES[st.book].midterm
    save(); render()
  })
  $('fx-upto').addEventListener('change', function () { st.upTo = Number(this.value); save(); render() })
  $('fx-ans').addEventListener('change', function () { st.ans = this.checked; save(); render() })
  $('btn-regen').addEventListener('click', function () { st.seed = (st.seed * 7 + 13) % 100000 + 1; save(); render() })
  $('btn-print').addEventListener('click', function () { root.print() })
  root.addEventListener('resize', function () { if (S.shell && S.shell.fit) S.shell.fit() })

  render()
  save()
  doc.documentElement.setAttribute('data-sumsum-ready', '1')
})(window)
