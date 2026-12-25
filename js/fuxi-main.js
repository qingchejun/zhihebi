/**
 * 复习卷页面（/fuxi，2026-11-29 会员方案第 5 期起步）：选课本和考到第几单元 → 出一张期中复习卷 → 打印（可附答案页）。
 * 题目由 js/fuxi-core.js 出；这里只管排版（按 A4 一页一页量着放，大题放不下就接到下一页）和设置。
 * 错题本里口算没过关的题（sheets-core reviewBook）混进「直接写得数」。
 * 打分（2026-11-29）：纸角二维码，按题点错。口算题算进口算的错题复习，别的题按题型记进错题本「复习卷」那一块。
 * 应用题（2026-12-26，js/yingyong.js，只有二年级数学）：第三种卷 kind 'word'，一页 5 道、不打分数，课本和单元单独记（wBook / wUpTo），
 *   打分按题型（yy-…）进错题本，会员下一张先出错过的题型。
 * ?cuoti=1&tags=fill,word：错题本点进来的错题练习卷，只出这几种题型（换一批新题），不凑 100 分、不带附加题。
 */
;(function (root) {
  'use strict'

  var doc = root.document
  var S = root.SumSum
  var F = S.fuxi
  /* 语文复习卷：一年级上册 js/fuxi-yw.js（2026-11-29），二年级上册 js/fuxi-yw2.js（2026-11-30）；Y 是当前选的那本 */
  var Y1 = S.fuxiYw
  var Y2 = S.fuxiYw2
  var Y = Y1 || Y2
  function ywOf(book) { return book === 'rj2a' && Y2 ? Y2 : Y1 || Y2 }
  var G = S.fuxiG2 /* 二年级数学（js/fuxi-g2.js，2026-11-30 起北师大二上） */
  var W = S.yingyong /* 二年级应用题（js/yingyong.js） */
  var KEY = 'sumsum:fuxi:v1'
  /* 数学课本：一年级的在 fuxi-core，二年级的在 fuxi-g2，按课本挑出题的模块 */
  var SCOPES = Object.assign({}, F.SCOPES, G ? G.SCOPES : {})
  function M(book) { return G && G.SCOPES[book] ? G : F }
  function tagName(t) { return F.TAGS[t] || (G && G.TAGS[t]) || (W && W.TAGS[t]) || (Y && Y.TAGS[t]) || (Y1 && Y1.TAGS[t]) || (Y2 && Y2.TAGS[t]) || t }
  function $(id) { return doc.getElementById(id) }
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]
    })
  }

  /* ---------- 设置 ---------- */

  function defUpTo(book, kind) { return kind === 'final' ? SCOPES[book].final : SCOPES[book].midterm }
  function load() {
    var s = (S.store && S.store.get(KEY)) || {}
    var PF = S.profile
    var kid = PF && PF.get ? PF.get(S.store) : null
    var fromKid = kid && PF.mathBook ? PF.mathBook(kid, 'fuxi') : ''
    var book = SCOPES[s.book] ? s.book : SCOPES[fromKid] ? fromKid : 'bsd1a'
    var kind = s.kind === 'final' || (s.kind === 'word' && W) ? s.kind : 'mid'
    var upTo = typeof s.upTo === 'number' && s.book === book && (s.kind || 'mid') === kind ? s.upTo : defUpTo(book, kind)
    var level = s.level === 'up' || s.level === 'both' ? s.level : 'base'
    var subj = s.subj === 'yw' && Y ? 'yw' : 'math'
    /* 语文课本：存过的照旧，没存过按孩子档案（二年级用二上的卷） */
    var ywBook = s.ywBook === 'rj2a' || s.ywBook === 'tb1a' ? s.ywBook : kid && kid.grade >= 2 ? 'rj2a' : 'tb1a'
    Y = ywOf(ywBook)
    return { subj: subj, book: book, ywBook: ywBook,
      /* 应用题：没自己选过就空着，每次照孩子档案和月份来 */
      wBook: W && W.SCOPES[s.wBook] ? s.wBook : '', wUpTo: W && W.SCOPES[s.wBook] && typeof s.wUpTo === 'number' ? s.wUpTo : 0, wType: W && W.TYPES[s.wType] ? s.wType : '',
      kind: kind, level: level, upTo: upTo, seed: s.seed || (Date.now() % 100000) + 1, ans: s.ans !== false,
      copies: S.printCopies ? S.printCopies.clamp(s.copies) : 1 /* 打印几份：卷子按人印几份、答案页只印一份（2026-12-12） */ }
  }
  var st = load()
  function save() { if (S.store) S.store.set(KEY, st) }

  /* 应用题用哪本课本、学到第几单元 */
  function wordBook() {
    if (st.wBook) return st.wBook
    var kid = S.profile && S.profile.get ? S.profile.get(S.store) : null
    var m = new Date().getMonth() + 1
    var id = kid ? kid.math + '2' + (kid.grade === 2 ? kid.term : 'a') : ''
    return W.SCOPES[id] ? id : m >= 3 && m <= 8 ? 'bsd2b' : 'bsd2a'
  }
  function wordUpTo() { return st.wUpTo || W.guessUnit(wordBook()) }
  function isYy(t) { return /^yy-/.test(t) }

  /* 错题练习卷：只认 TAGS 里有的题型 */
  var QS = new root.URLSearchParams(root.location.search)
  var CUOTI = QS.get('cuoti') === '1'
  /* 今天页的考前提醒带 ?kind=final / mid：直接打开那种卷 */
  var wantKind = QS.get('kind')
  /* 切学科、切期中期末后重算考到第几单元：语文期中第四单元、期末全册；数学按课本（不然会带着另一科的数） */
  function fixUpTo() {
    if (st.subj === 'yw') ywFix()
    else st.upTo = defUpTo(st.book, st.kind)
  }
  function setSubj(subj) {
    if (subj === st.subj) return
    st.subj = subj
    fixUpTo()
  }
  if (QS.get('subj') === 'yw' && Y) setSubj('yw')
  else if (QS.get('subj') === 'math') setSubj('math')
  if (wantKind === 'word' && W && QS.get('subj') !== 'yw') {
    setSubj('math')
    st.kind = 'word'
  } else if ((wantKind === 'final' || wantKind === 'mid') && wantKind !== st.kind) {
    st.kind = wantKind
    fixUpTo()
  }
  var ONLY = CUOTI ? String(QS.get('tags') || '').split(',').filter(function (t) { return F.TAGS[t] || (G && G.TAGS[t]) || (W && W.TAGS[t]) || (Y1 && Y1.TAGS[t]) || (Y2 && Y2.TAGS[t]) }) : []
  /* 语文、数学的题型不混在一张错题卷上：带 yw- 的是语文 */
  if (CUOTI && ONLY.length) {
    setSubj(/^yw-/.test(ONLY[0]) ? 'yw' : 'math')
    /* 语文错题：题型只有二年级卷有（查字典、写话……）就用二年级的卷，只有一年级卷有就用一年级的 */
    if (st.subj === 'yw' && Y1 && Y2) {
      if (ONLY.some(function (t) { return Y2.TAGS[t] && !Y1.TAGS[t] })) st.ywBook = 'rj2a'
      else if (ONLY.some(function (t) { return Y1.TAGS[t] && !Y2.TAGS[t] })) st.ywBook = 'tb1a'
      Y = ywOf(st.ywBook)
      ONLY = ONLY.filter(function (t) { return !/^yw-/.test(t) || Y.TAGS[t] })
    }
    ONLY = ONLY.filter(function (t) { return /^yw-/.test(t) === (st.subj === 'yw') })
  }
  if (CUOTI && !ONLY.length) CUOTI = false
  /* 现在这页是不是应用题（错题练习卷看题型，不看存着的 kind） */
  function wordNow() { return !!W && st.subj === 'math' && (CUOTI ? ONLY.every(isYy) : st.kind === 'word') }
  /* 语文：期中考到第四单元、期末考全册，不让选 */
  function ywFix() {
    if (st.subj !== 'yw') return
    if (!Y.BOOK.choices[st.kind] || !Y.BOOK.choices[st.kind].length) st.kind = 'mid'
    st.upTo = Y.BOOK.choices[st.kind][0]
  }
  ywFix()
  /* 错题练习卷用自己的种子（不存）：和刚做错的那张复习卷同种子会出一模一样的题，纸号也会撞上那张 */
  var cuotiSeed = (Date.now() % 99991) + 1

  function openWrong() {
    var SC = S.sheetsCore
    if (!SC || !S.store || root.__SUMSUM_PLAN === 'free' || st.subj === 'yw') return []
    return SC.reviewBook(SC.records(S.store), 'kousuan').filter(function (e) { return e.stage === 1 || e.stage === 2 })
      .map(function (e) { return e.key })
  }

  /* 应用题：错题本里还没过关的题型，下一张先出（会员） */
  function openWord() {
    var SC = S.sheetsCore
    if (!SC || !S.store || root.__SUMSUM_PLAN === 'free') return []
    return SC.reviewBook(SC.records(S.store), 'fuxi').filter(function (e) { return isYy(e.key) && (e.stage === 1 || e.stage === 2) })
      .map(function (e) { return e.key })
  }

  /* ---------- 一道题的 HTML ---------- */

  var PAREN = '<span class="fx-paren">（　　　）</span>'
  var BOX = '<span class="fx-box"></span>'
  var PAREN1 = '<span class="fx-paren">（　）</span>'
  var SXG = '<span class="fx-sxg" aria-label="四线格"><i></i><i></i></span>'
  function stemHTML(s) {
    return esc(s).replace(/\{4\}/g, SXG).replace(/\{_\}/g, '<span class="fx-uline"></span>').replace(/\{1\}/g, PAREN1).replace(/\{\}/g, PAREN).replace(/\[\]/g, BOX)
      .replace(/【(.)】/g, '<em class="fx-dot">$1</em>').replace(/○/g, '<span class="fx-ring">○</span>')
  }
  /* 语文：拼音 + 田字格 */
  function tzgHTML(q, n) {
    var cells = q.py.map(function (p) { return '<span class="fx-tzg-c"><span class="fx-tzg-py">' + esc(p) + '</span><span class="fx-tzg"></span></span>' }).join('')
    return '<div class="fx-cell fx-tzg-w"><span class="fx-n">' + n + '.</span>' + cells + '</div>'
  }
  /* 注音短文：一个字一个 ruby */
  function passageHTML(pre) {
    var paras = pre.paras.map(function (p) {
      var k = 0
      var groups = []
      var lead = ''
      var punct = function (c) { return '<span class="fx-zy fx-punct"><i></i><b>' + esc(c) + '</b></span>' }
      for (var i = 0; i < p.text.length; i++) {
        var c = p.text[i]
        /* 一个字一格：拼音在上、字在下，格宽跟着拼音走（课本的排法），标点跟在前一格后面。
           字和它后面的标点（前引号和它后面的字）包在一个不换行的组里：换行时标点不会跑到行首（2026-11-30，二年级的课文段落长） */
        if (/[一-鿿]/.test(c)) {
          var y = p.py[k++] || ''
          groups.push(lead + '<span class="fx-zy"><i>' + esc(y === '_' ? '' : y) + '</i><b>' + esc(c) + '</b></span>')
          lead = ''
        } else if (/[“‘《（]/.test(c)) lead += punct(c)
        else if (groups.length) groups[groups.length - 1] += punct(c)
        else groups.push(punct(c))
      }
      if (lead) groups.push(lead)
      return '<p>' + groups.map(function (g) { return '<span class="fx-zyg">' + g + '</span>' }).join('') + '</p>'
    }).join('')
    /* 行数多的儿歌分两栏排，省一页 */
    var cols = pre.poem && pre.paras.length > 6 ? ' fx-poem-2' : ''
    return '<div class="fx-passage' + (pre.poem ? ' fx-poem' : '') + cols + '"><div class="fx-passage-t">' + esc(pre.title) + '</div><div class="fx-passage-b">' + paras + '</div></div>'
  }
  function preHTML(pre) {
    if (!pre) return ''
    if (pre.type === 'bank') return '<div class="fx-bank">' + pre.words.map(esc).join('　　') + '</div>'
    if (pre.type === 'text') return '<div class="fx-bank fx-bank-py">' + esc(pre.text) + '</div>'
    if (pre.type === 'passage') return passageHTML(pre)
    return ''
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
    if (fig.type === 'lian') {
      var row = function (arr, cls) { return '<div class="fx-lian-row ' + cls + '">' + arr.map(function (x) { return '<span><b>' + esc(x) + '</b><i></i></span>' }).join('') + '</div>' }
      /* 长的（俗语前后半句）左右两列连 */
      if (fig.v) {
        return '<div class="fx-lian fx-lian-v">' + fig.top.map(function (x, i) {
          return '<span class="l">' + esc(x) + '<i></i></span><span></span><span class="r"><i></i>' + esc(fig.bottom[i]) + '</span>'
        }).join('') + '</div>'
      }
      return '<div class="fx-lian">' + row(fig.top, 'top') + row(fig.bottom, 'bot') + '</div>'
    }
    /* 量一量：按真实长度印的线段（打印时选「实际大小」才准），两头有短竖线 */
    if (fig.type === 'seg') {
      return '<div class="fx-fig fx-fig-seg"><svg style="width:' + fig.cm + 'cm;height:4mm" viewBox="0 0 ' + fig.cm * 10 + ' 4" preserveAspectRatio="none" aria-label="线段">' +
        '<line x1="0" y1="2" x2="' + fig.cm * 10 + '" y2="2"/><line x1="0.3" y1="0" x2="0.3" y2="4"/><line x1="' + (fig.cm * 10 - 0.3) + '" y1="0" x2="' + (fig.cm * 10 - 0.3) + '" y2="4"/></svg></div>'
    }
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
    if (q.kind === 'tzg') return tzgHTML(q, n)
    /* 写话、留言条：题目下面留几行横线写 */
    if (q.kind === 'xh') {
      var ls = ''
      for (var li = 0; li < (q.lines || 6); li++) ls += '<div class="fx-xh-l"></div>'
      return '<div class="fx-item fx-xh"><div class="fx-stem">' + stemHTML(q.stem) + '</div>' + ls + '</div>'
    }
    if (q.kind === 'lian') return '<div class="fx-item fx-lian-item">' + figHTML(q.fig) + '</div>'
    if (q.tag && YW_GRID[q.tag]) return '<div class="fx-cell fx-yw-cell"><span class="fx-n">' + n + '.</span>' + stemHTML(q.stem) + '</div>'
    if (q.kind === 'calc') return '<div class="fx-cell">' + esc(q.stem) + '<span class="fx-line"></span></div>'
    /* 列竖式：算式下面留出写竖式的地方 */
    if (q.kind === 'shu') return '<div class="fx-cell fx-shu"><span class="fx-n">' + n + '.</span>' + esc(q.stem) + '<div class="fx-shu-space"></div></div>'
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

  /* 语文里排成格子的大题：一行几道（格子里也带题号，打分时好数） */
  var YW_GRID = { 'yw-xing': 4, 'yw-cy4': 4, 'yw-dui': 4, 'yw-se': 4, 'yw-sm': 2, 'yw-pin': 3, 'yw-tone': 3, 'yw-pick': 4, 'yw-xie': 4, 'yw-zi': 2, 'yw-bi': 2, 'yw-liang': 4, 'yw-cy': 3, 'yw-fan': 6, 'yw-jia': 3 }

  /* 一个大题拆成可以分页的小块：标题块 + 题目块（表格类的题一行一块） */
  function blocksOf(sec, isBonus) {
    var note = sec.note || ''
    var head = '<h3 class="fx-sec">' + esc(sec.no ? sec.no + '、' : '') + esc(sec.title) +
      '<small>（' + esc(note) + (isBonus ? '' : (note ? '，' : '') + '共 ' + sec.score + ' 分') + '）</small></h3>'
    var grid = { calc: 4, cmp: 4, sign: 3, clock: 3, shu: 3 }[sec.items[0] && sec.items[0].kind] || YW_GRID[sec.id]
    /* 提高卷选读音是「【数】学（shù　shǔ）」这样的词，一行放三个 */
    if (sec.id === 'yw-pick' && sec.items[0] && sec.items[0].stem.indexOf('【') >= 0) grid = 3
    var blocks = []
    if (grid) {
      var cls = YW_GRID[sec.id] ? ' fx-yw-grid' : ''
      for (var i = 0; i < sec.items.length; i += grid) {
        blocks.push('<div class="fx-grid' + cls + '" style="--c:' + grid + '">' + sec.items.slice(i, i + grid).map(function (q, j) { return itemHTML(q, i + j + 1) }).join('') + '</div>')
      }
    } else {
      sec.items.forEach(function (q, i) { blocks.push(itemHTML(q, i + 1)) })
    }
    if (sec.pre && sec.pre.type === 'passage') blocks.unshift(preHTML(sec.pre)) /* 短文自己一块，太长时题目可以接到下一页 */
    else if (sec.pre) blocks[0] = preHTML(sec.pre) + blocks[0]
    blocks[0] = head + blocks[0] /* 标题不和第一块分开 */
    return blocks
  }

  /* 应用题：不分大题，题目下面留空画图、列式，最后一行写答句 */
  function plainBlocks(paper) {
    return paper.sections[0].items.map(function (q, i) {
      return '<div class="fx-item fx-yy"><div class="fx-stem"><span class="fx-n">' + (i + 1) + '.</span>' + esc(q.stem) + '</div>' +
        '<div class="fx-yy-space"></div><div class="fx-yy-ans"><span>答：</span><span class="fx-yy-line"></span></div></div>'
    })
  }

  function metaHTML(paper) {
    if (paper.plain) return '<div class="sheet-meta"><span>日期</span><span class="line w-m"></span><span class="gap"></span>姓名<span class="line w-l"></span></div>'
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
  function paginate(box, blocks, title, sub, meta, ans, qr, space) {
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
      if (space) page.style.setProperty('--yy', space + 'mm')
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
    if (paper.plain) {
      return paper.sections[0].items.map(function (q, i) {
        return '<div class="fx-ans-yy"><b>' + (i + 1) + '. ' + esc(q.label) + '</b><p>' + esc(q.answer) + '</p><p>答：' + esc(q.say) + '</p>' +
          (q.tip ? '<p class="fx-yy-tip">讲给孩子听：' + esc(q.tip) + '</p>' : '') + '</div>'
      })
    }
    var parts = paper.sections.concat(paper.bonus ? [paper.bonus] : []).map(function (s) {
      return '<div class="fx-ans-sec"><b>' + esc(s.no ? s.no + '、' : '') + esc(s.title) + '</b>' +
        s.items.map(function (q, i) { return '<span>' + (i + 1) + '. ' + esc(q.answer) + '</span>' }).join('') + '</div>'
    })
    return parts
  }

  /* ---------- 打分：登记这张纸（js/sheets.js 印二维码、打分抽屉） ---------- */

  function plain(stem) {
    return String(stem || '').replace(/\{4\}|\{_\}/g, '＿＿').replace(/\{1?\}/g, '（　）').replace(/\[\]/g, '□').replace(/【(.)】/g, '$1').slice(0, 160)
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
        if (!paper.plain && !units.some(function (u) { return u.key === sec.id })) units.push({ key: sec.id, label: tagName(sec.id) || sec.title })
        sec.items.forEach(function (q, i) {
          /* 应用题按题型记，错题本里看得出是「几倍」不会还是「有余数」不会 */
          if (paper.plain && !units.some(function (u) { return u.key === q.unit })) units.push({ key: q.unit, label: tagName(q.unit) })
          if (sec.id === 'calc') {
            if (seen[q.key]) return
            seen[q.key] = 1
            items.push({ key: q.key, unit: 'calc', ks: true, label: q.stem, cat: calcCat(q.key) })
            return
          }
          /* 比大小、填符号在纸上是不带题号的格子：打分按钮直接写题面，免得家长数格子点错 */
          var grid = sec.id === 'cmp' || sec.id === 'sign'
          var it = { key: (multi ? (pi ? 'B' : 'A') : '') + (paper.plain ? 'yy' : sec.no) + (i + 1), unit: paper.plain ? q.unit : sec.id, label: pre + (grid ? plain(q.stem) : '第 ' + (i + 1) + ' 题') }
          if (q.stem) it.stem = plain(q.stem)
          if (q.fig) it.fig = true
          if (q.answer != null && String(q.answer).length <= 40) it.answer = String(q.answer)
          items.push(it)
        })
      })
    })
    var word = wordNow()
    var name = word ? '应用题练习' : (st.subj === 'yw' ? '语文' : '') + F.KIND_NAME[CUOTI && st.kind === 'word' ? 'mid' : st.kind] + '复习卷'
    var bookId = word ? wordBook() : st.book
    var upTo = word ? wordUpTo() : st.upTo
    S.sheets.use({
      module: 'fuxi',
      title: CUOTI ? '错题练习卷' : multi ? name + '（基础 + 提高）' : name + (papers[0].level === 'up' ? '（提高）' : '（基础）'),
      idParts: JSON.stringify([st.subj === 'yw' ? (Y.BOOK.id === 'tb1a' ? 'yw' : 'yw-' + Y.BOOK.id) : bookId, st.kind, st.level, upTo, CUOTI ? cuotiSeed : st.seed, ONLY, items.map(function (it) { return it.key })]),
      units: units,
      items: items,
      ref: { subj: st.subj, kind: CUOTI ? 'cuoti' : st.kind, level: st.level, book: st.subj === 'yw' ? Y.BOOK.id : bookId, upTo: upTo, cuoti: CUOTI }
    })
  }

  /* ---------- 画 ---------- */

  function papersNow() {
    if (st.subj === 'yw') {
      var yb = { kind: st.kind, upTo: st.upTo }
      if (CUOTI) return [Y.build(Object.assign(yb, { seed: cuotiSeed, only: ONLY }))]
      if (st.level !== 'both') return [Y.build(Object.assign(yb, { seed: st.seed, level: st.level }))]
      var y1 = Y.build(Object.assign({}, yb, { seed: st.seed, level: 'base' }))
      var yd = y1.sections.filter(function (x) { return x.id === 'yw-yd' })[0]
      return [y1, Y.build(Object.assign({}, yb, { seed: st.seed * 13 + 7, level: 'up', avoid: yd && yd.pre ? yd.pre.id : '' }))]
    }
    var wb = W ? { book: wordBook(), upTo: wordUpTo() } : null
    if (wordNow() && !CUOTI) {
      wb.type = W.scopeOf(wb.book, wb.upTo).types.indexOf(st.wType) >= 0 ? st.wType : ''
      wb.must = openWord()
      if (st.level !== 'both') return [W.build(Object.assign(wb, { seed: st.seed, level: st.level }))]
      return [W.build(Object.assign({}, wb, { seed: st.seed, level: 'base' })), W.build(Object.assign({}, wb, { seed: st.seed * 13 + 7, level: 'up' }))]
    }
    var base = { book: st.book, kind: st.kind, upTo: st.upTo, must: openWrong() }
    var B = M(st.book)
    if (CUOTI) {
      /* 应用题的题型另出一张，和复习卷的题型各是各的纸 */
      var yy = W ? ONLY.filter(isYy) : []
      var rest = ONLY.filter(function (t) { return !isYy(t) })
      return (rest.length ? [B.build(Object.assign(base, { seed: cuotiSeed, only: rest }))] : [])
        .concat(yy.length ? [W.build(Object.assign(wb, { seed: cuotiSeed, only: yy }))] : [])
    }
    if (st.level !== 'both') return [B.build(Object.assign(base, { seed: st.seed, level: st.level }))]
    var one = B.build(Object.assign({}, base, { seed: st.seed, level: 'base' }))
    var calc = one.sections.filter(function (x) { return x.id === 'calc' })[0]
    var two = B.build(Object.assign({}, base, { seed: st.seed * 13 + 7, level: 'up', must: [], avoid: calc ? calc.items.map(function (q) { return q.key }) : [] }))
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
      if (paper.plain) blocks = plainBlocks(paper)
      else paper.sections.forEach(function (s) { blocks = blocks.concat(blocksOf(s)) })
      if (paper.bonus) blocks = blocks.concat(blocksOf(paper.bonus, true))
      var qr = pi === 0 && root.__SUMSUM_PLAN !== 'free'
      var made = null
      /* 应用题：题下的空从大到小试，5 道正好一页（长题多的时候空小一点） */
      ;(paper.plain ? [25, 22, 19, 16, 13] : [0]).some(function (mm) {
        if (made) made.forEach(function (p) { p.remove() })
        made = paginate(box, blocks, paper.title, paper.sub, metaHTML(paper), false, qr, mm)
        return made.length === 1
      })
      pages = pages.concat(made) /* 免费版（12-01 起能用复习卷）纸上不印二维码，不留空 */
    })
    var ansPages = []
    if (st.ans) papers.forEach(function (paper) { ansPages = ansPages.concat(paginate(box, answerHTML(paper), paper.title + ' · 答案', '', '', true)) })
    var all = pages.concat(ansPages)
    all.forEach(function (p, i) {
      p.querySelector('.sheet-foot').textContent = (i < pages.length ? '' : '答案 · ') + '第 ' + (i + 1) + ' 页 / 共 ' + all.length + ' 页'
    })
    S.printCopies.apply(box, st.copies) /* 多份：卷子按人复制，答案页只留一份；要在放二维码（registerSheet）之前 */
    var paper = papers[0]
    var calc = paper.sections.filter(function (s) { return s.id === 'calc' })[0]
    var nReview = calc ? calc.items.filter(function (q) { return q.review }).length : 0
    var word = wordNow()
    $('work-sum').textContent = paper.scope.name + (word ? ' · 学到' : ' · 考到') + (st.subj === 'yw' ? paper.scope.unitName.replace(/ .*/, '') : paper.scope.unitName.replace(/^第.单元 /, '')) +
      (st.copies > 1 ? ' · ' + st.copies + ' 份' : '')
    $('fx-tag').textContent = CUOTI ? ' · 错题练习卷' : word ? ' · 二年级应用题' : ' · ' + (st.subj === 'yw' ? '语文' : '数学') + F.KIND_NAME[st.kind] + '复习卷'
    var note = $('notice')
    var msg = []
    if (CUOTI) {
      msg.push('错题练习卷：只出错题本里还没过关的题型（' + ONLY.map(tagName).join('、') + '），每种换一批新题，打对了算复习。' +
        '<a href="/fuxi">出完整的复习卷</a>')
    }
    if (nReview) msg.push('「直接写得数」里有 ' + nReview + ' 道是错题本里还没过关的口算，混在中间。')
    if (word && !CUOTI) {
      var sc = paper.scope
      var back = openWord().filter(function (t) { return paper.sections[0].items.some(function (q) { return q.unit === t }) })
      if (st.wType && sc.types.indexOf(st.wType) < 0) msg.push('学到这个单元还没教「' + esc(W.TYPES[st.wType].label) + '」，先混着出。')
      else if (!st.wType && back.length) msg.push('错过的题型先出：' + back.map(function (t) { return esc(W.TYPES[t].label) }).join('、') + '。')
    }
    if (!CUOTI && papers.length > 1) msg.push('两套一起打：卷一基础在前、卷二提高在后，共用第一页上的二维码打分。')
    note.hidden = !msg.length
    note.innerHTML = msg.join(' ')
    registerSheet(papers)
    if (S.shell && S.shell.fit) S.shell.fit()
    paintPanel()
  }

  function paintPanel() {
    var yw = st.subj === 'yw'
    var word = wordNow()
    $('fx-type-row').hidden = !word || CUOTI
    if (word) {
      var wb = wordBook()
      var wu = wordUpTo()
      var ws = W.scopeOf(wb, wu)
      $('fx-book').innerHTML = Object.keys(W.SCOPES).map(function (b) {
        return '<option value="' + b + '"' + (b === wb ? ' selected' : '') + '>' + esc(W.SCOPES[b].name) + '</option>'
      }).join('')
      $('fx-upto').innerHTML = W.SCOPES[wb].units.map(function (u, i) {
        return i ? '<option value="' + i + '"' + (i === wu ? ' selected' : '') + '>' + esc(u) + '</option>' : ''
      }).join('')
      $('fx-type').innerHTML = '<option value="">混着练（正在学的多出）</option>' + ws.types.map(function (t) {
        return '<option value="' + t + '"' + (t === st.wType ? ' selected' : '') + '>只练：' + esc(W.TYPES[t].label) + '</option>'
      }).join('')
    } else if (yw) {
      $('fx-book').innerHTML = [Y1, Y2].filter(Boolean).map(function (m) {
        return '<option value="' + m.BOOK.id + '"' + (m === Y ? ' selected' : '') + '>' + esc(m.BOOK.name) + '</option>'
      }).join('')
      $('fx-upto').innerHTML = Y.BOOK.choices[st.kind].map(function (i) {
        return '<option value="' + i + '" selected>' + esc(Y.BOOK.units[i].replace(/（.*）/, '')) + (st.kind === 'final' ? '（期末考全册）' : '（期中一般考到这里）') + '</option>'
      }).join('')
    } else {
      $('fx-book').innerHTML = Object.keys(SCOPES).map(function (b) {
        return '<option value="' + b + '"' + (b === st.book ? ' selected' : '') + '>' + esc(SCOPES[b].name) + '</option>'
      }).join('')
      var sc = SCOPES[st.book]
      $('fx-upto').innerHTML = sc.units.map(function (u, i) {
        var hint = st.kind === 'final' ? (i === sc.final ? '（期末考全册）' : '') : (i === sc.midterm ? '（期中一般考到这里）' : '')
        return i ? '<option value="' + i + '"' + (i === st.upTo ? ' selected' : '') + '>' + esc(u) + hint + '</option>' : ''
      }).join('')
    }
    $('fx-book').disabled = yw && !(Y1 && Y2)
    $('fx-upto').disabled = yw
    $('fx-book-label').textContent = yw ? '语文课本' : '数学课本'
    $('fx-upto-label').textContent = word ? '学校学到' : '考到'
    var yw2 = yw && Y === Y2
    $('fx-scope-hint').textContent = word ? '只出课本已经教过的：正在学的单元至少 3 道，其余是前面学过的。一年级的应用题在复习卷的「解决问题」里。'
      : yw2 ? '语文全国都用统编版。期中卷考第一到第四单元，期末卷考全册。'
      : yw ? '语文全国都用统编版。期中卷考第一到第四单元（识字和全部拼音），期末卷考全册。'
      : '期中各校考的范围不一样，按孩子学校实际考到的单元选。'
    $('fx-level-hint').textContent = word ? '卷一是课本上最常见的问法；卷二同样的知识多想一步：分两步算、倒着想、带用不上的条件。'
      : yw2 ? '卷一照学校真卷的难度，看会不会；卷二同样的字词要多想一步（查字典加上音序、句子多一种改法、课文多问一层为什么），看掌握得牢不牢。'
      : yw ? '卷一照学校真卷的难度，看会不会；卷二同样的字和拼音要多想一步（多音字放进词里、一个字变出两个新字、短文多问一层），看掌握得牢不牢。'
      : '卷一照学校真卷的难度，看会不会；卷二题型一样，要多想一步（倒着想、用符号代替数、两步才算完），看掌握得牢不牢。'
    $('fx-foot-hint').textContent = word ? '一页 5 道，题目下面留了空，可以画图、列式。答案页写着算式、答句，还有一句怎么讲给孩子听。会员扫码点出错题，下一张先出错过的那种。'
      : yw2 ? '题型照各地二年级上册语文期末卷整理：看拼音写词语、选读音、部首查字法、选字填空、补全词语、句子练习、古诗和日积月累背诵、读课文、留言条、写话。字词、古诗、课文都出自统编课本；真卷里的课外短文换成课文，看图写话换成课本里的写话题目。每次「换一张」题目都不一样。'
      : yw ? '题型照各地一年级语文期中、期末卷整理：拼音、看拼音写字词、笔画笔顺、加一笔、反义词、量词、连一连、背诵填空、读短文，期末提高卷还有句子练习。字和课文都出自统编课本，短文用课本里的课文和故事。每次「换一张」题目都不一样。'
      : st.book === 'rj2a' ? '题型照各地人教版二年级上册新教材单元卷、期末卷整理：直接写得数（含乘加乘减）、列竖式（复习一年级下册的两位数加减）、填一填、比大小、判断、选一选、量一量画一画、解决问题，最后是附加题。人教版二上没有「几倍」和元角，卷子里也不出。「量一量」的线段按真实长度印，打印时选「实际大小」（不要「适合页面」）。每次「换一张」题目都不一样。'
      : G && G.SCOPES[st.book] ? '题型照各地北师大版二年级上册新书期末卷整理：直接写得数、列竖式、填一填、比大小、判断、选一选、量一量画一画、解决问题，最后是附加题。「量一量」的线段按真实长度印，打印时选「实际大小」（不要「适合页面」）。对折剪纸要看图，这一版还没有。每次「换一张」题目都不一样。'
      : '题型照近两年各地一年级期中卷整理：直接写得数、填一填、比大小、选一选、看图列式、画一画、解决问题，最后一道附加题。每次「换一张」题目都不一样。'
    Array.prototype.forEach.call(doc.querySelectorAll('[data-fx-subj]'), function (b) {
      var on = b.getAttribute('data-fx-subj') === st.subj
      b.classList.toggle('active', on)
      b.setAttribute('aria-pressed', on ? 'true' : 'false')
      b.disabled = CUOTI
    })
    $('fx-ans').checked = st.ans
    $('fx-copies').value = String(st.copies)
    Array.prototype.forEach.call(doc.querySelectorAll('[data-fx-kind]'), function (b) {
      var on = b.getAttribute('data-fx-kind') === st.kind
      b.classList.toggle('active', on)
      b.setAttribute('aria-pressed', on ? 'true' : 'false')
      b.disabled = false
    })
    Array.prototype.forEach.call(doc.querySelectorAll('[data-fx-level]'), function (b) {
      var on = b.getAttribute('data-fx-level') === st.level
      b.classList.toggle('active', on)
      b.setAttribute('aria-pressed', on ? 'true' : 'false')
      b.disabled = CUOTI
    })
  }

  $('fx-book').addEventListener('change', function () {
    if (wordNow()) {
      st.wBook = this.value
      st.wUpTo = 0
      save(); render()
      return
    }
    if (st.subj === 'yw') {
      st.ywBook = this.value
      Y = ywOf(st.ywBook)
      ywFix()
      save(); render()
      return
    }
    st.book = this.value
    st.upTo = defUpTo(st.book, st.kind)
    save(); render()
  })
  $('fx-pick').addEventListener('click', function (e) {
    var k = e.target.closest('[data-fx-kind]')
    var l = e.target.closest('[data-fx-level]')
    var sj = e.target.closest('[data-fx-subj]')
    if (sj && !sj.disabled) {
      setSubj(sj.getAttribute('data-fx-subj') === 'yw' && Y ? 'yw' : 'math')
    } else if (k && !k.disabled) {
      st.kind = k.getAttribute('data-fx-kind')
      if (st.kind === 'word') setSubj('math') /* 语文没有应用题 */
      fixUpTo()
    } else if (l && !l.disabled) {
      st.level = l.getAttribute('data-fx-level')
    } else return
    save(); render()
  })
  $('fx-upto').addEventListener('change', function () {
    if (wordNow()) { st.wBook = wordBook(); st.wUpTo = Number(this.value) } else st.upTo = Number(this.value)
    save(); render()
  })
  $('fx-type').addEventListener('change', function () { st.wType = this.value; save(); render() })
  $('fx-ans').addEventListener('change', function () { st.ans = this.checked; save(); render() })
  $('fx-copies').addEventListener('change', function () { st.copies = S.printCopies.clamp(this.value); save(); render() })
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
