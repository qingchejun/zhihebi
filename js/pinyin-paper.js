/**
 * 拼音新课的纸（2026-12-25）：照站长看过的第 1、2 课样张画。题在 js/pinyin-course.js 里出，这里只管画。
 *   sheets(sheet) → [题目页, 给家长页]（一课一页给家长：字母表、怎么用、听力念什么、答案、错了怎么办）
 * 给家长页的类名带 -ans：打印多份只印一张，「今天」页不勾答案就不印（js/print-copies.js）。
 * 题目页上写拼音都在四线格里，一格 5mm。样式 css/pinyin-paper.css。
 */
;(function (root) {
  'use strict'

  const S = root.SumSum
  const C = S.pinyinCourse
  const L = S.pinyinLetters
  const esc = v => String(v == null ? '' : v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
  const T = s => '<span class="pk">' + esc(s) + '</span>'
  /* 汉字里夹着的字母换成拼音字体（单层 a、g） */
  const LATIN = /[A-Za-zÀ-ʯ\u0300-\u036f]+/g
  const mix = s => { let at = 0; let out = ''; for (const m of String(s).matchAll(LATIN)) { out += esc(s.slice(at, m.index)) + T(m[0]); at = m.index + m[0].length } return out + esc(String(s).slice(at)) }

  const G = 5
  /* 四线三格；marks：[字, 横向位置, 颜色] */
  function grid(w, marks) {
    let s = '<svg class="pys-grid" style="width:' + w + 'mm" viewBox="0 -5 ' + w * 10 + ' ' + (G * 3 + 1) * 10 + '" aria-hidden="true">'
    for (let i = 0; i < 4; i++) s += '<line x1="0" x2="' + w * 10 + '" y1="' + i * G * 10 + '" y2="' + i * G * 10 + '" stroke="' + (i === 2 ? '#333' : '#888') + '" stroke-width="' + (i === 2 ? 3 : 2) + '"/>'
    s += '<path d="M2 0V' + G * 30 + 'M' + (w * 10 - 2) + ' 0V' + G * 30 + '" stroke="#888" stroke-width="2"/>'
    ;(marks || []).forEach(m => { s += '<text x="' + m[1] * 10 + '" y="' + 2 * G * 10 + '" font-size="' + (G * 10 / 0.498).toFixed(1) + '" text-anchor="middle" fill="' + (m[2] || '#000') + '">' + esc(m[0]) + '</text>' })
    return s + '</svg>'
  }
  const ARC = '<svg class="pys-arc" viewBox="0 0 60 14" aria-hidden="true"><path d="M3 2Q30 20 57 2" fill="none" stroke="#999" stroke-width="2"/></svg>'
  const HAND = ['M4 10H37', 'M4 16L37 4', 'M4 6L18 17L37 4', 'M4 4L37 16']
  const HEADS = ['M36 6l7 4-7 4z', 'M34 1l9 1-6 7z', 'M34 1l9 1-6 7z', 'M34 19l9-1-6-7z']
  const hand = i => '<svg class="pys-hand" viewBox="0 0 46 20" aria-hidden="true"><path d="' + HAND[i] + '" fill="none" stroke="#777" stroke-width="2"/><path d="' + HEADS[i] + '" fill="#777"/></svg>'
  const BOX = '<b class="pys-box"></b>'
  const TONE = ['一声', '二声', '三声', '四声']

  function join(parts) { return '<span class="pys-join">' + parts.map(T).join(ARC) + '</span>' }

  const kai = (s, big) => '<span class="' + (big ? 'pys-han' : 'pys-kai') + '">' + esc(s) + '</span>'
  /* 汉字上面顶着拼音；标点跟着前一个字走 */
  function ruby(list) {
    const out = []
    list.forEach(([c, y]) => {
      if (y || !out.length || c === '“') out.push('<span class="pys-rb"><i>' + esc(y) + '</i><em>' + esc(c) + '</em></span>')
      else out[out.length - 1] = out[out.length - 1].replace(/<\/em><\/span>$/, esc(c) + '</em></span>')
    })
    /* 前引号和后一个字连着，不拆行 */
    return out.join('').replace(/<span class="pys-rb"><i><\/i><em>“<\/em><\/span><span class="pys-rb">(<i>[^<]*<\/i>)<em>/g, '<span class="pys-rb">$1<em>“')
  }
  const blank = w => '<u class="pys-u" style="width:' + w + 'mm"></u>'
  const dots = (a, b) => '<div class="pys-link is-du"><div>' + a.map(x => '<span>' + x + '<i></i></span>').join('') + '</div><div>' + b.map(x => '<span><i></i>' + x + '</span>').join('') + '</div></div>'

  /* 第 20～31 课的题 */
  function duInner(it, no, say, tag) {
    const all = () => it.text.split(' ').map(T).join('')
    const opts = list => '<span class="pys-opt">' + list.join('') + '</span>'
    switch (it.t) {
      case 'arc': return no + join(it.parts) + BOX
      case 'quick': case 'zheng': case 'dword': case 'zword': case 'soft': case 'erhua': return no + T(it.text) + BOX
      case 'mid': case 'zpair': return no + say('读') + '<span class="pys-opt is-pair">' + all() + '</span>' + BOX
      case 'zcirc': return no + '<span class="pys-row">' + all() + '</span>' + BOX
      case 'odd': return no + say('圈不同类的') + '<span class="pys-row">' + it.text.split(' ').map(x => T(x.replace(/\u00a0/g, ' '))).join('') + '</span>' + BOX
      case 'wlink': return no + dots(it.text.split(' ').map(x => T(x.replace(/\u00a0/g, ' '))), it.hans.map(h => kai(h))) + BOX
      case 'abl': return no + dots(it.text.split(' ').map(T), it.hans.map(T)) + BOX
      case 'third': return no + T(it.text.replace(/\u00a0/g, ' ')) + '<span class="pys-ar">→</span>' + opts(it.opts.map(T)) + BOX
      case 'yibu': return no + say('圈') + kai(it.han) + opts(it.opts.map(T)) + BOX
      case 'sent': return no + '<div class="pys-sent"><p class="pk">' + esc(it.text) + '</p><p class="pk is-q">' + esc(it.q) + '</p></div>' + BOX
      case 'riddle': return no + '<div class="pys-sent"><p class="pk">' + esc(it.text) + '</p></div>' + blank(26) + BOX
      case 'story': return '<div class="pys-story"><h4>' + no + T(it.title) + BOX + '</h4><p class="pk">' + esc(it.text) + '</p></div>'
      case 'ruby': return '<div class="pys-story is-ruby"><h4>' + no + '<span>' + ruby(it.titleRuby) + '</span>' + BOX + '</h4><p>' + ruby(it.ruby) + '</p></div>'
      case 'sq': return no + '<div class="pys-ask"><span class="' + (it.ruby ? 'pys-rl' : 'pk') + '">' + (it.ruby ? ruby(it.ruby) : esc(it.text)) + '</span>' +
        (it.judge ? '<span class="pys-yn"><b>对</b><b>错</b></span>' : opts(it.opts.map(o => it.ruby ? '<span class="pys-rl">' + ruby(o.ruby) + '</span>' : T(o.py)))) + '</div>' + BOX
      case 'tmark': case 'idot': return no + '<span class="pys-tone">' + T(it.show) + '<em>' + TONE[it.tone - 1] + '</em></span>' + grid(24) + BOX
      case 'fix': return no + say('改错') + '<span class="pys-bad">' + T(it.show) + '</span><span class="pys-ar">→</span>' + grid(21) + BOX
      case 'uzi': return no + join(it.parts) + '<span class="pys-ar">→</span>' + grid(21) + BOX
      case 'solo': return no + T(it.show) + '<span class="pys-ar">→</span>' + grid(22) + BOX
      case 'dsyl': return no + say('听写') + grid(tag ? 31 : 36) + BOX
      case 'dword2': return no + say('听写') + grid(62) + BOX
      case 'dsent': return no + '<div class="pys-lines">' + grid(158) + '</div>' + BOX
      case 'zw': return no + kai(it.han, true) + grid(30) + BOX
      case 'ww': return no + kai(it.han, true) + grid(48) + BOX
      case 'note': return no + '<div class="pys-note">' + Array.from(it.han).map(c => /[\u4e00-\u9fff]/.test(c) ? '<span>' + grid(23) + kai(c, true) + '</span>' : '').join('') + '</div>' + BOX
      case 'free': return no + '<div class="pys-lines"><p>' + T(it.py) + ' ……</p>' + grid(158) + grid(158) + '</div>' + BOX
      case 'abf': return no + '<span class="pys-cells">' + it.cells.map(x => '<b class="pk">' + x + '</b>').join('') + '</span>' + BOX
      case 'cnt': return no + say('几个音') + T(it.text) + '<span class="pys-yn"><b>一个</b><b>两个</b></span>' + BOX
      case 'sep': return no + say('连写') + T(it.text) + '<span class="pys-ar">→</span>' + grid(tag ? 27 : 38) + BOX
      case 'cap': return no + say('大写') + T(it.text) + '<em class="pys-tx">' + it.kind2 + '</em>' + grid(tag ? 28 : it.text.length > 7 ? 33 : 38) + BOX
      case 'caps': return no + '<div class="pys-lines"><p>' + T(it.text) + '</p>' + grid(158) + '</div>' + BOX
      case 'd1': return no + say('首字母') + kai(it.han, true) + T(it.py) + blank(11) + BOX
      case 'd2': return no + say('圈前面的') + opts(it.opts.map(T)) + BOX
      case 'd3': return no + '<div class="pys-dic"><div>' + it.table.map(x => '<span>' + T(x[0]) + '<b>' + x[1] + '</b></span>').join('') + '</div><p>' + kai(it.han) + T(it.py) + ' 在第 ' + blank(13) + ' 页</p></div>' + BOX
      case 'd4': return no + kai(it.han, true) + T(it.py) + '<span class="pys-tx">第 ' + blank(10) + ' 页</span>' + BOX
      case 'k1': return no + say('按哪些键') + T(it.text) + blank(tag ? 21 : 32) + BOX
      case 'k2': return no + '<span class="pys-key">' + esc(it.keys) + '</span>' + '<span class="pys-kai">' + esc(it.show.replace('＿', '（ ）')) + '</span><span class="pys-hans">' + it.hans.map(h => '<span>' + esc(h) + '</span>').join('') + '</span>' + BOX
      case 'k3': return no + '<span class="pys-kai">' + esc(it.han) + '</span>' + BOX
    }
    return ''
  }
  /* 12 列里占几列。组里混着别的题型时，前面多了小字，要宽一点 */
  const DU_SPAN = { arc: 4, quick: 3, mid: 4, zheng: 3, zpair: 4, zword: 4, dword: 4, soft: 4, erhua: 4, third: 6, yibu: 6, tmark: 4, idot: 4, fix: 4, uzi: 4, solo: 4, dsyl: 4, dword2: 6, zw: 4, ww: 6,
    abf: 12, cnt: 6, sep: 6, cap: 6, d1: 3, d2: 4, d3: 6, d4: 4, k1: 6, k2: 6, k3: 6 }

  /* 一道题里面画什么。tag：和别的题型混在一栏时，前面写清楚要做什么 */
  function inner(it, tag) {
    const no = '<i class="pys-no">' + esc(it.id) + '</i>'
    const say = t => tag ? '<span class="pys-tx">' + t + '</span>' : ''
    const all = () => it.text.split(' ').map(T).join('')
    if (it.lesson >= C.DU) return duInner(it, no, say, tag)
    switch (it.t) {
      case 'trace': {
        const wide = it.text.length > 1
        return no + '<span class="pk pys-big">' + esc(it.text) + '</span>' + grid(it.text.length > 2 ? 56 : wide ? 52 : 33, it.text.length > 2 ? [[it.text, 10, '#b5b5b5'], [it.text, 29, '#b5b5b5']] : wide ? [[it.text, 10, '#b5b5b5'], [it.text, 27, '#b5b5b5']] : [[it.text, 6, '#b5b5b5'], [it.text, 16.5, '#b5b5b5']])
      }
      case 'tone4': return no + '<span class="pys-four">' + it.text.split(' ').map((x, i) => '<span>' + T(x) + hand(i) + '</span>').join('') + '</span>' + BOX
      case 'join': return no + join(it.parts) + BOX
      case 'drop': return no + join([it.ini, 'ü']) + '<span class="pys-ar">→</span>' + grid(24) + BOX
      case 'pair': return it.lesson >= C.FEN ? no + say('读') + '<span class="pys-opt is-pair">' + all() + '</span>' + BOX : no + T(it.text) + BOX
      case 'word': return no + T(it.text) + BOX
      case 'circle': return no + '<span class="pys-aim">圈 <b class="pk">' + esc(it.target) + '</b></span><span class="pys-row is-tight">' + all() + '</span>' + BOX
      case 'frow': case 'srow': return no + '<span class="pys-row">' + all() + '</span>' + BOX
      case 'twist': return no + '<span class="pk pys-twist">' + esc(it.text) + '</span>' + BOX
      case 'mean': return no + say('圈字') + T(it.text.replace(/\u00a0/g, ' ')) + '<span class="pys-hans">' + it.hans.map(h => '<span>' + esc(h) + '</span>').join('') + '</span>' + BOX
      case 'hmark': return no + say('听，标') + (w => grid(w, [[it.show, w / 2]]))(it.show.includes(' ') ? 46 : it.show.length > 4 ? 33 : 27) + BOX
      case 'dletter': return no + say('默写') + grid(24) + BOX
      case 'link': return no + '<div class="pys-link"><div>' + it.text.split(' ').map(s => '<span>' + T(s) + '<i></i></span>').join('') + '</div><div>' + it.hans.map(h => '<span><i></i><em>' + esc(h) + '</em></span>').join('') + '</div></div>' + BOX
      case 'sort': return no + '<span class="pys-row">' + all() + '</span>' + BOX + '<div class="pys-home' + (it.cols.length === 2 ? ' is-two' : '') + '">' + it.cols.map(x => typeof x === 'number' ? '<div><b>' + TONE[x - 1] + '</b>' + hand(x - 1) + '</div>' : '<div><b>' + T(x) + '</b></div>').join('') + '</div>'
      case 'row': case 'mix': return no + '<span class="pys-row">' + all() + '</span>' + BOX
      case 'pick': return no + say('圈对的') + '<span class="pys-han">' + esc(it.han) + '</span><span class="pys-opt">' + it.opts.map(T).join('') + '</span>' + BOX
      case 'uvp': return no + T(it.text) + '<span class="pys-tx">读</span><span class="pys-opt">' + T('u') + T('ü') + '</span>' + BOX
      case 'ear': return no + say('听，圈') + '<span class="pys-opt">' + it.opts.map(T).join('') + '</span>' + BOX
      case 'dict': return no + say('听写') + grid(tag ? 40 : 50) + BOX
      case 'mark': return no + '<span class="pys-tone">' + T(it.show) + '<em>' + TONE[it.tone - 1] + '</em></span>' + grid(24) + BOX
      case 'fill': return no + say('补上') + '<span class="pys-fill"><span class="pk">' + it.syl.map(x => Array.isArray(x) ? esc(x[0]) + '<u class="is-' + (x[1] ? 's' : 'l') + '"></u>' + esc(x[1]) : esc(x)).join(' ') + '</span><em>' + esc(it.han) + '</em></span>' + BOX
      case 'home': return no + '<span class="pys-row">' + all() + '</span>' + BOX + '<div class="pys-home">' + TONE.map((x, i) => '<div><b>' + x + '</b>' + hand(i) + '</div>').join('') + '</div>'
      case 'uv': return no + '<span class="pys-row">' + all() + '</span>' + BOX + '<div class="pys-home is-two">' + ['u', 'ü'].map(x => '<div><b>读 ' + T(x) + '</b></div>').join('') + '</div>'
      default: return no + T(it.text) + BOX
    }
  }
  /* 12 列里占几列 */
  function span(it, group) {
    const t = it.t
    if (it.lesson >= C.DU) {
      const w = DU_SPAN[t] || 12
      return t === 'd1' ? (group.mixed ? 6 : 4) : w === 4 && (group.mixed && ['mid', 'zpair', 'd2', 'fix', 'solo', 'uzi'].includes(t) || ['dword', 'zword'].includes(t) && it.text.length > 13) ? 6 : w
    }
    if (t === 'hmark' && group.mixed && it.show.length > 4) return 6
    if (['frow', 'srow', 'sort', 'link', 'twist', 'row', 'mix', 'home', 'uv', 'tone4'].includes(t)) return 12
    if (t === 'trace') return it.text.length > 1 || group.items.length === 4 || group.items.length === 2 ? 6 : 4
    if (t === 'letter') return 3
    if (t === 'pair') return it.lesson >= C.FEN && !group.mixed ? 4 : 6
    if (t === 'hmark') return it.show.includes(' ') ? 6 : 4
    if (t === 'dletter') return group.mixed ? 6 : group.items.length === 2 ? 6 : 3
    if (t === 'mean') return it.hans[0].length > 1 || group.mixed ? 6 : 4
    if (t === 'syl' || t === 'whole') return group.items.length === 3 || group.items.length === 6 || group.items.some(x => x.t !== 'word' && x.text.length > 4) ? 4 : 3
    if (t === 'word') return it.text.length > 10 ? 6 : 4
    if (t === 'ear') return !group.mixed && it.text.length < 4 ? 3 : 6
    if (t === 'mark') return 4
    return 6
  }

  /* 字多的一格缩小一号 */
  const wide = it => (it.t === 'pair' && it.text.length > 7 && it.lesson >= C.FEN) || (it.t === 'mean' && it.text.length > 7) || (it.opts && it.opts.join('').length > 8) || (it.t === 'word' && [9, 10].includes(it.text.length)) || (it.t === 'syl' && it.text.length > 5) || (it.t === 'fill' && it.syl.flat().join('').length > 6) ? ' is-wide' : ''

/* [最大字号 pt, 字数放得下的总宽]：字多就按比例缩小 */
  const FIT = { dword: [25, 205], zword: [25, 205], soft: [25, 205], erhua: [25, 205], mid: [23, 178], zpair: [23, 178], third: [18, 112], yibu: [21, 165], d1: [22, 88], d4: [19, 66], cap: [18, 118], sep: [20, 136], solo: [20, 60], fix: [19, 60], d2: [22, 178], k1: [22, 230] }
  function fit(it, mixed) {
    const f = it.lesson >= C.DU && FIT[it.t]
    if (!f) return ''
    const n = it.t === 'third' ? it.text.length : it.t === 'solo' || it.t === 'fix' ? it.show.length : it.t === 'd1' || it.t === 'd4' ? it.py.length : it.text.length
    return Math.min(mixed && it.t === 'k1' ? 18 : f[0], f[1] / n).toFixed(1) + 'pt'
  }

  const long = it => (it.t === 'pair' && it.lesson >= C.FEN && it.text.length > 9) || (it.t === 'sort' && it.text.length > 35) ? ' is-long2' : ''

  function section(g, sheet) {
    const mixed = g.mixed
    let cells = ''
    if (g.demo) cells += '<li class="pys-s6 pys-demo"><em>示范</em>' + (g.demo.length > 1 ? join(g.demo) + '<span class="pys-ar">→</span>' + T(C.joined(g.demo)) : join([g.demo[0], 'ü']) + '<span class="pys-ar">→</span>' + T(g.demo[0] + 'u')) + '</li>'
    const items = g.items
    if (g.role === 'quiz') {
      /* 小测：前 4 题一行，后两题一行（样张的排法） */
      cells += items.map((it, i) => '<li class="pys-s' + (sheet.plan.lesson >= C.FEN ? 6 : it.t === 'dict' || it.t === 'word' || (i === 4) ? 6 : 3) + ' is-' + it.t + wide(it) + '">' + inner(it, true) + '</li>').join('')
    } else {
      cells += items.map(it => '<li class="pys-s' + span(it, g) + ' is-' + it.t + (fit(it, mixed) ? ' has-fit" style="--fit:' + fit(it, mixed) : it.lesson >= C.DU ? '' : wide(it) + long(it)) + '">' + inner(it, mixed) + '</li>').join('')
    }
    const step = (sheet.plan.stage === 'group' || sheet.plan.stage === 'paper') && g.half ? g.half + (sheet.plan.stage === 'paper' || g.label.startsWith(g.half.slice(2)) ? '' : ' · ' + g.label) : ''
    return (g.half && !step ? '<div class="pys-half"><span>' + mix(g.half) + '</span></div>' : '') +
      (g.role === 'quiz' ? '<div class="pys-half"><span>小测 · ' + mix(g.tip) + '</span></div>' : '') +
      '<section' + (step ? ' class="pys-step"' : '') + '>' + (g.role === 'quiz' ? '' : '<h3><span>' + mix(step || g.label) + '</span>' + (g.tip ? '<small>' + mix(g.tip) + '</small>' : '') + '</h3>') + '<ol>' + cells + '</ol></section>'
  }

  const TAG = { paper: '练习纸', quiz: '小测', group: '练习纸', first: '第一次学', known: '已经学过', start: '今天', practice: '今天', redo: '今天', keep: '今天', mix: '今天' }
  const mixed = plan => plan.stage === 'mix' || plan.stage === 'keep' /* 学过的混着练，不属于哪一课 */
  function page(sheet, cls, tag, body, right) {
    return '<article class="sheet pys ' + cls + (sheet.title.length > 24 ? ' is-long' : '') + '"><header class="sheet-head"><div class="sheet-title">' + mix(sheet.title) + '<span class="pys-tag">' + tag + '</span></div>' +
      '<div class="sheet-meta">' + right + '</div></header><div class="pys-body">' + body + '</div><div class="sheet-foot"><small>卷号 ' + esc(sheet.id) + '</small></div></article>'
  }

  /* ---------- 给家长 ---------- */

  function range(list) { return list.length > 1 && Number(list[list.length - 1]) - Number(list[0]) === list.length - 1 ? '第 ' + list[0] + (list.length > 2 ? '～' : '、') + list[list.length - 1] + ' 题' : '第 ' + list.join('、') + ' 题' }
  const line = (a, b) => '<p><b>' + mix(a) + '</b>' + b + '</p>'

  function answerOf(it) {
    if (it.lesson >= C.DU) {
      const h = esc(it.han)
      const read = T(it.text.replace(/\u00a0/g, ' '))
      switch (it.t) {
        case 'zword': case 'dword': case 'soft': case 'erhua': return read + ' ' + h
        case 'zcirc': return it.ans.split(' ').map(T).join(' ')
        case 'wlink': case 'abl': return it.t === 'abl' ? '' : it.pairs.map(p => T(p[0]) + ' ' + esc(p[1])).join('　')
        case 'odd': return T(it.ans) + ' ' + h + '（' + esc(it.why) + '）'
        case 'third': return T(it.ans) + ' ' + h
        case 'yibu': return h + ' ' + T(it.ans)
        case 'sent': return h + '（' + esc(it.a) + '）'
        case 'riddle': return h + '（' + esc(it.a) + '）'
        case 'story': return ''
        case 'sq': return esc(it.ans)
        case 'tmark': case 'idot': case 'fix': case 'uzi': case 'solo': case 'cap': case 'caps': return T(it.ans)
        case 'zw': case 'ww': return h + ' ' + T(it.ans)
        case 'note': return T(it.ans)
        case 'abf': return T(it.ans)
        case 'cnt': return esc(it.ans)
        case 'sep': return T(it.ans) + ' ' + h
        case 'd1': case 'd2': case 'd3': case 'k1': return T(it.ans)
        case 'k2': return esc(it.ans)
        case 'k3': return T(it.ans)
      }
      return ''
    }
    if (it.t === 'pick') return esc(it.han) + ' ' + T(it.ans)
    if (it.t === 'word') return T(it.text) + ' ' + esc(it.han)
    if (it.t === 'fill') return T(it.syl.map(x => Array.isArray(x) ? x[0] + it.ans + x[1] : x).join(' ')) + ' ' + esc(it.han)
    if (it.t === 'mark') return T(it.ans)
    if (it.t === 'uvp') return T(it.text) + ' 读 ' + T(it.ans)
    if (it.t === 'drop') return T(it.ans)
    if (it.t === 'twist') return T(it.text) + ' ' + esc(it.han)
    if (it.t === 'mean') return T(it.text.replace(/\u00a0/g, ' ')) + ' ' + esc(it.ans)
    if (it.t === 'link') return it.pairs.map(p => T(p[0]) + ' ' + esc(p[1])).join('　')
    if (it.t === 'sort') return it.cols.map(c => (typeof c === 'number' ? TONE[c - 1] : T(c)) + '：' + it.text.split(' ').filter(s => C.sideOf(C.groupOf(it.lesson, it.pt), s) === c).map(T).join(' ')).join('　')
    if (it.t === 'home') return TONE.map((x, i) => x + ' ' + it.text.split(' ').filter(s => C.toneOf(s) === i + 1).map(T).join(' ')).join('　')
    if (it.t === 'uv') return ['u', 'ü'].map(u => '读 ' + T(u) + '：' + it.text.split(' ').filter(s => C.parse(s).fin === u).map(T).join(' ')).join('　')
    return ''
  }
  /* 一组一行；听写和听一听的单独放，是要念的 */
  function lists(sheet) {
    const says = []
    const keys = []
    sheet.groups.forEach(g => {
      const by = []
      g.items.forEach(it => {
        if (it.say) { const last = says[says.length - 1]; if (last && last.g === g && last.t === it.t) { last.ids.push(it.id); last.out.push(mix(it.say)) } else says.push({ g, t: it.t, ids: [it.id], out: [mix(it.say)] }) }
        const a = answerOf(it)
        if (a) { const last = by[by.length - 1]; if (last && last.t === it.t) { last.ids.push(it.id); last.out.push(a) } else by.push({ t: it.t, ids: [it.id], out: [a] }) }
      })
      keys.push(...by)
    })
    return { says: says.map(x => line(range(x.ids), x.out.join('，'))).join(''), keys: keys.map(x => line(range(x.ids), x.out.join('　'))).join('') }
  }

  function parent(sheet) {
    const plan = sheet.plan
    if (plan.lesson >= C.DU && !mixed(plan)) return duParent(sheet)
    if (plan.lesson >= C.FEN && !mixed(plan)) return fenParent(sheet)
    const l = C.lessonFor(sheet)
    const isFirst = plan.stage === 'first'
    const letters = mixed(plan) ? [] : isFirst && l.pages.length > 1 ? l.pages[plan.page].flatMap(p => p.letters.split(' ')) : l.letters
    const w = letters.length > 8 ? 9 : letters.length > 6 ? 10.5 : 14
    const table = !letters.length ? '' : '<table class="' + (letters.length > 6 ? 'is-tight' : '') + '"><tr><th></th><th>像什么</th><th>嘴巴怎么摆</th><th>怎么写</th></tr>' + letters.map(id => {
      const x = L.byId[id]
      return '<tr><td>' + grid(id.length > 2 ? 20 : 16, [[id, id.length > 2 ? 10 : 8]]).replace(/width:\d+mm/, 'width:' + (id.length > 2 ? w * 1.25 : w) + 'mm') + '</td><td><b>' + esc(x.look) + '</b></td><td>' + mix(x.mouth) + '</td><td>' + mix(x.write) + '</td></tr>'
    }).join('') + '</table>'
    const whole = mixed(plan) ? [] : L.WHOLE.filter(x => (l.ns || [l.n]).includes(x.lesson) && (!isFirst || l.pages.length === 1 || l.pages[plan.page].some(p => (p.whole || '').split(' ').some(s => C.bare(s) === x.id))))
    const x = lists(sheet)
    const use = plan.stage === 'first' ? [['怎么教', '照上面的表，一个字母说三句：像什么、嘴怎么摆、跟我读。再做题。'], ['打分', '读不出、要提示的画 ×，别的不用标。']]
      : plan.stage === 'known' ? [['先做小测', '最上面 6 题全对，下面就不用做。没全对，照表讲一讲，再接着做。'], ['打分', '读不出、要提示的画 ×，别的不用标。']]
        : plan.stage === 'start' ? [['先做小测', '6 题全对，这课就过了。没全对，照表讲一讲，再接着做。'], ['一点没学过', '在网页上点「没学过」，换成从头学的那张。'], ['打分', '读不出、要提示的画 ×。']]
          : [['打分', '孩子自己做，读不出、要提示的画 ×，别的不用标。']]
    /* 每日一张：表和听力、答案必有；怎么讲只在开课那天印，后面几天只留「错了怎么办」 */
    const again = plan.stage === 'practice' || plan.stage === 'redo'
    const dense = sheet.mode === 'daily' && plan.stage !== 'first' && letters.length > 3
    const text = '<div class="pys-par' + (dense ? ' is-dense' : '') + '">' + '<h4>怎么用</h4>' + use.map(r => line(r[0], mix(r[1]))).join('') +
      (whole.length && !again ? '<h4>整个读，不拼</h4><p>' + whole.map(q => T(q.say) + ' ' + esc(q.look)).join('　') + '</p>' : '') +
      (x.says ? '<h4>听力念什么（每个念两遍）</h4>' + x.says : '') + (x.keys ? '<h4>答案</h4>' + x.keys : '') +
      (mixed(plan) ? fixes(sheet) : (again ? '' : '<h4>这一课怎么讲</h4>' + l.teach.map(r => line(r[0], mix(r[1]))).join('')) + '<h4>错了怎么办</h4>' + l.wrong.map(r => line(r[0], mix(r[1]))).join('')) + '</div>'
    return page(sheet, 'pys-ans', '给家长', table + text, '一次约 10 分钟')
  }

  /* 综合卷：今天再考的错题是哪几课的，就印那几课「错了怎么办」，最多 3 课，错得多的在前 */
  function fixes(sheet) {
    const by = {}
    sheet.groups.flatMap(g => g.items).filter(it => it.again).forEach(it => { (by[it.lesson] ||= []).push(it.pt) })
    const top = Object.keys(by).map(Number).sort((a, b) => by[b].length - by[a].length || a - b).slice(0, 3)
    if (!top.length) return ''
    return '<h4>错了怎么办</h4>' + top.map(n => {
      const l = C.LESSONS[n - 1]
      const list = l.fen ? l.groups.filter(g => by[n].includes(g.key)).slice(0, 2).map(g => [g.name, g.how]) : l.wrong.slice(0, 2)
      return list.map((r, i) => line((i ? '' : '第 ' + n + ' 课 · ') + r[0], mix(r[1]))).join('')
    }).join('')
  }

  /* 第 20～31 课 */
  function duParent(sheet) {
    const l = C.LESSONS[sheet.plan.lesson - 1]
    const x = lists(sheet)
    const all = sheet.groups.flatMap(g => g.items)
    const story = all.find(it => it.t === 'story')
    const use = [['这一课', l.one], ['打分', '读不出、写错、要提示的画 ×。错 2 题以内，这课就过了。']]
    if (l.time) use.push(['记时间', '读两遍，每遍用了几秒，记在纸的最下面。只和自己上一次比。网页上也能记。'])
    if (all.some(it => it.t === 'sent' || it.t === 'riddle')) use.push(['问答', '孩子读完，自己读下面的小问题，用嘴回答。'])
    if (l.n === 27) use.push(['怎么念', '点网页上的喇叭，或照下面的词念，每个念两遍。'])
    const body = '<div class="pys-par' + (sheet.mode === 'daily' ? ' is-dense' : '') + '"><h4>怎么用</h4>' + use.map(r => line(r[0], mix(r[1]))).join('') +
      (x.says ? '<h4>听力念什么（每个念两遍）</h4>' + x.says : '') +
      (story ? '<h4>短文写的是</h4><p><b>' + esc(story.name) + '</b>' + esc(story.han) + '</p>' : '') +
      (x.keys ? '<h4>答案</h4>' + x.keys : '') + (all.some(it => it.t === 'free') ? '<p>自己写的那句，读得懂就算对。</p>' : '') +
      '<h4>这一课怎么讲</h4>' + l.teach.map(r => line(r[0], mix(r[1]))).join('') + '<h4>错了怎么办</h4>' + l.wrong.map(r => line(r[0], mix(r[1]))).join('') + '</div>'
    return page(sheet, 'pys-ans', '给家长', body, '一次约 10 分钟')
  }
  const TIME = '<div class="pys-time">' + ['第一遍', '第二遍'].map(x => '<span><b>' + x + '</b>' + blank(16) + ' 秒　读错 ' + blank(12) + ' 个</span>').join('') + '</div>'

  /* 第 14～19 课：每组怎么分、怎么试；小测那张列全部组，一组的纸只列这一组 */
  function fenParent(sheet) {
    const plan = sheet.plan
    const l = C.LESSONS[plan.lesson - 1]
    const quiz = plan.stage === 'start' || plan.stage === 'quiz'
    const list = quiz ? l.groups : l.groups.filter(g => g.key === plan.group)
    const at = g => { const ids = sheet.groups.filter(x => x.role === 'quiz').flatMap(x => x.items).filter(it => it.pt === g.key).map(it => it.id); return ids.length ? range(ids) : '' }
    const x = lists(sheet)
    const use = quiz ? [['怎么用', '孩子做 8 题，读不出、弄混的画 ×。8 题全对，这课就过了。'], ['错了', sheet.mode === 'daily' ? '打完分，明天自动出混的那一组。' : '看下面：错在哪几题，就印哪一组的纸。没错的组不用练。']]
      : sheet.mode === 'daily' ? [['打分', '孩子自己做，读不出、弄混的画 ×。今天这组错 2 题以内，就算分清了。']]
        : [['一步一步来', '四步照顺序做，前一步读准了再做下一步。累了就停，剩下的改天做。'], ['打分', '读不出、弄混的画 ×。错 2 题以内，这组就算分清了。']]
    const body = '<div class="pys-par' + (quiz ? ' is-dense' : '') + '"><h4>怎么用</h4>' + use.map(r => line(r[0], mix(r[1]))).join('') +
      '<h4>怎么分</h4>' + list.map(g => (quiz ? line(g.name + (at(g) ? '（' + at(g) + '）' : ''), mix(g.how)) : line('记住', mix(g.how))) + line('试一试', mix(g.tip))).join('') +
      (x.says ? '<h4>听力念什么（每个念两遍）</h4>' + x.says : '') + (x.keys ? '<h4>答案</h4>' + x.keys : '') +
      (list.some(g => g.extra) ? '<h4>不用每家都练</h4><p>' + mix(list.filter(g => g.extra).map(g => g.name).join('、')) + ' 只有一部分孩子会混，测了不错就跳过。</p>' : '') + '</div>'
    return page(sheet, 'pys-ans', '给家长', body, '一次约 10 分钟')
  }

  function sheets(sheet) {
    const kid = '日期 <span class="line w-m"></span><span class="gap"></span>姓名 <span class="line w-l"></span>'
    const tag = TAG[sheet.plan.stage] + (sheet.plan.stage === 'first' && C.LESSONS[sheet.plan.lesson - 1].pages.length > 1 ? ' ' + (sheet.plan.page + 1) : '')
    return [page(sheet, 'is-' + sheet.plan.stage, tag, sheet.groups.map(g => section(g, sheet)).join('') + (C.LESSONS[sheet.plan.lesson - 1].time && !mixed(sheet.plan) ? TIME : ''), kid), parent(sheet)]
  }

  S.pinyinPaper = { sheets, mix, grid, T }
})(typeof window !== 'undefined' ? window : globalThis)
