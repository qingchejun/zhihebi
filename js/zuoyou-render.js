/**
 * 左右练习纸渲染。只用黑灰线条（打印清楚，不用彩色）。
 *
 * 每页题数按档不同（core 的 perPage）：小朋友 3×3、排排队 8 行、走格子 2×3。
 * 多份（copies，最多 6 份）按人分好、整套印完一份再印下一份；答案页把整套题的答案印在一页上。
 * buildHTML 是纯字符串函数（node 里可测），render 只做挂 DOM。
 */
(function (root) {
  'use strict'

  function P() {
    return root.SumSum.render.parts
  }
  function Z() {
    return root.SumSum.zuoyou
  }

  /* 东西的线条图：24 网格、描边，和侧栏图标同一个画法 */
  var ICONS = {
    apple: '<path d="M12 7.6c-1.7-1.2-5.1-1.3-6.4 1.4-1.4 2.9-.2 7.6 2.4 9.6 1.3 1 2.7.8 4 .2 1.3.6 2.7.8 4-.2 2.6-2 3.8-6.7 2.4-9.6-1.3-2.7-4.7-2.6-6.4-1.4z"/><path d="M12 7.6V4.2M12.4 5.4c.9-1.6 2.6-2 4-1.6-.5 1.5-2 2.4-4 1.9"/>',
    star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
    flower: '<circle cx="12" cy="8.5" r="1.8"/><circle cx="12" cy="4.6" r="2.1"/><circle cx="15.7" cy="7.3" r="2.1"/><circle cx="14.3" cy="11.6" r="2.1"/><circle cx="9.7" cy="11.6" r="2.1"/><circle cx="8.3" cy="7.3" r="2.1"/><path d="M12 13.7V21M12 18.2c-1.1-1.7-2.9-2.2-4.5-1.8.6 1.7 2.4 2.4 4.5 1.8"/>',
    umbrella: '<path d="M3.5 12.5a8.5 8.5 0 0 1 17 0z"/><path d="M12 4V2.8M12 12.5v6.2a1.9 1.9 0 0 0 3.8 0"/>',
    balloon: '<path d="M12 3c3.2 0 5.6 2.6 5.6 6 0 3.8-2.9 7-5.6 7s-5.6-3.2-5.6-7c0-3.4 2.4-6 5.6-6z"/><path d="M11 16.6l1-.6 1 .6zM12 16.6c0 1.6-1.4 2.4-.8 4.4"/>',
    ball: '<circle cx="12" cy="12" r="8.2"/><path d="M4.4 9.4c5 2.2 10.2 2.2 15.2 0M4.4 14.6c5-2.2 10.2-2.2 15.2 0"/>',
    bell: '<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.6 1.6H4.9z"/><path d="M10 20.3a2 2 0 0 0 4 0M12 3.8v1.7"/>',
    house: '<path d="M3.8 11.2L12 4l8.2 7.2M6 9.4V20h12V9.4"/><path d="M10 20v-5h4v5"/>',
    tree: '<path d="M12 2.8l4.6 5.6h-2.6l4.4 5.2h-3l3.6 4.6H5l3.6-4.6h-3l4.4-5.2H7.4z"/><path d="M12 18.2v3"/>',
    heart: '<path d="M12 19.6s-7.6-4.6-7.6-9.7A4 4 0 0 1 12 7.6a4 4 0 0 1 7.6 2.3c0 5.1-7.6 9.7-7.6 9.7z"/>',
    moon: '<path d="M15.2 3.8a8.3 8.3 0 1 0 5 12.9 7.2 7.2 0 0 1-5-12.9z"/>',
    mushroom: '<path d="M3.8 12.2a8.2 8.2 0 0 1 16.4 0z"/><path d="M9.4 12.2v6.4A1.6 1.6 0 0 0 11 20.2h2a1.6 1.6 0 0 0 1.6-1.6v-6.4M9 8.6h.01M15 9h.01M12 6.4h.01"/>'
  }

  function iconBody(k) {
    return ICONS[k] || ''
  }
  /* 文字里夹着的小图（题目里说「苹果」时孩子不一定认得字，所以配图） */
  function inlineIcon(k) {
    return '<svg class="zy-ic" viewBox="0 0 24 24" role="img" aria-label="' + P().esc(Z().THINGS[k] || '') + '">' + iconBody(k) + '</svg>'
  }
  function bigIcon(k) {
    return '<svg class="zy-big" viewBox="0 0 24 24" role="img" aria-label="' + P().esc(Z().THINGS[k] || '') + '">' + iconBody(k) + '</svg>'
  }
  /* 放进别的 SVG 里的东西：中心 (cx, cy)，边长 size */
  function placed(k, cx, cy, size) {
    var sc = size / 24
    return '<g class="zy-thing" transform="translate(' + r(cx - size / 2) + ' ' + r(cy - size / 2) + ') scale(' + r(sc) + ')">' + iconBody(k) + '</g>'
  }
  function r(n) {
    return Math.round(n * 100) / 100
  }

  var STAR_PATH = 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z'

  /* ---------- 小朋友 ----------
     viewBox 64×60。背影：头是一团头发、露两只耳朵；正面：有眼睛、笑脸、衣服扣子。
     「他的左边」在纸上哪边：背对你时就是你的左边，面对你时是你的右边。 */
  function onPaperLeft(face, side) {
    return face === 'back' ? side === 'L' : side === 'R'
  }

  function figureSVG(q) {
    var face = q.face
    var out = ''
    /* 腿和鞋 */
    out += '<path class="zy-line" d="M28 40.5l-1 12M36 40.5l1 12"/>'
    ;['L', 'R'].forEach(function (s) {
      var left = onPaperLeft(face, s)
      var cx = left ? 25.5 : 38.5
      out += '<ellipse class="zy-shoe" cx="' + cx + '" cy="54.6" rx="4.2" ry="2.3"/>'
      if (q.type === 'foot' && q.side === s) {
        out += '<path class="zy-solid zy-sticker" transform="translate(' + r(cx - 4.2) + ' 49.6) scale(0.35)" d="' + STAR_PATH + '"/>'
      }
    })
    /* 身子 */
    out += '<path class="zy-line" d="M25 22h14l2.2 18.5H22.8z"/>'
    if (face === 'front') out += '<path class="zy-line" d="M29.5 22l2.5 3 2.5-3"/><circle class="zy-solid" cx="32" cy="30" r=".8"/><circle class="zy-solid" cx="32" cy="35" r=".8"/>'
    /* 胳膊、手、手里的东西 */
    ;['L', 'R'].forEach(function (s) {
      var left = onPaperLeft(face, s)
      var sx = left ? 25.4 : 38.6
      var up = q.type === 'raise' && q.side === s
      var hx = up ? (left ? 17 : 47) : (left ? 14.5 : 49.5)
      var hy = up ? 6.5 : 33.5
      out += '<path class="zy-line" d="M' + sx + ' 24L' + hx + ' ' + hy + '"/><circle class="zy-hand" cx="' + hx + '" cy="' + hy + '" r="1.9"/>'
      var thing = q.held && q.held[s]
      if (thing && !up) out += placed(thing, left ? 12 : 52, 40.2, 12) /* 东西的顶挨着手 */
    })
    /* 头 */
    if (face === 'back') {
      out += '<circle class="zy-line" cx="24.6" cy="13.5" r="1.7"/><circle class="zy-line" cx="39.4" cy="13.5" r="1.7"/>' +
        '<circle class="zy-hair" cx="32" cy="12.6" r="7.3"/>'
    } else {
      out += '<circle class="zy-line zy-face" cx="32" cy="13" r="7.3"/>' +
        '<path class="zy-hair" d="M24.8 12a7.3 7.3 0 0 1 14.4 0c-1.8-2.4-12.6-2.4-14.4 0z"/>' +
        '<circle class="zy-solid" cx="29.3" cy="13.6" r=".85"/><circle class="zy-solid" cx="34.7" cy="13.6" r=".85"/>' +
        '<path class="zy-line" d="M29.6 16.4q2.4 2 4.8 0"/>'
    }
    var label = face === 'back' ? '背对着你的小朋友' : '面对着你的小朋友'
    return '<svg class="zy-fig" viewBox="0 0 64 60" role="img" aria-label="' + label + '">' + out + '</svg>'
  }

  /* 勾选框：左 □ 右 □ */
  function picks(word) {
    return '<p class="zy-picks"><span class="zy-pick"><i></i>左' + word + '</span><span class="zy-pick"><i></i>右' + word + '</span></p>'
  }
  function sideWord(side) {
    return '<b>' + Z().SIDE_TEXT[side] + '</b>'
  }

  function bodyQuestion(q) {
    if (q.type === 'hold') return '<p class="zy-q">圈出他' + sideWord(q.side) + '手拿的东西。</p>'
    if (q.type === 'which') return '<p class="zy-q">' + inlineIcon(q.thing) + '在他的哪只手上？</p>' + picks('手')
    if (q.type === 'raise') return '<p class="zy-q">他举起的是哪只手？</p>' + picks('手')
    return '<p class="zy-q"><svg class="zy-ic zy-ic-solid" viewBox="0 0 24 24" aria-label="星星"><path d="' + STAR_PATH + '"/></svg>贴在他的哪只脚上？</p>' + picks('脚')
  }

  function bodyItemHTML(e) {
    return '<div class="zy-item zy-body-item"><span class="zy-no">' + P().numLabel(e.idx) + '</span>' +
      figureSVG(e.q) + bodyQuestion(e.q) + '</div>'
  }

  /* ---------- 排排队 ---------- */
  function rowQuestion(q) {
    var d = sideWord(q.dir)
    if (q.type === 'nth') return '从' + d + '数，第 ' + q.n + ' 个是谁？圈出来。'
    if (q.type === 'next') return inlineIcon(q.row[q.at]) + d + '边挨着的是谁？圈出来。'
    if (q.type === 'count') return inlineIcon(q.row[q.at]) + '的' + d + '边有几样东西？'
    return inlineIcon(q.row[q.at]) + '在' + inlineIcon(q.row[q.ref]) + '的哪一边？'
  }

  function rowItemHTML(e) {
    var q = e.q
    var tail = ''
    if (q.type === 'count') tail = '<span class="zy-write"><i></i>个</span>'
    else if (q.type === 'side') tail = picks('边')
    return '<div class="zy-item zy-row-item"><span class="zy-no">' + P().numLabel(e.idx) + '</span>' +
      '<div class="zy-row-main"><p class="zy-q">' + rowQuestion(q) + '</p>' +
      '<div class="zy-row-line"><div class="zy-row">' + q.row.map(function (k) { return '<span class="zy-cell">' + bigIcon(k) + '</span>' }).join('') + '</div>' + tail + '</div>' +
      '</div></div>'
  }

  /* ---------- 走格子 ---------- */
  var DIR_TEXT = { L: '左', R: '右', U: '上', D: '下' }

  function stepsText(steps) {
    return steps.map(function (s, i) {
      return (i ? '再' : '') + '向<b>' + DIR_TEXT[s.dir] + '</b>走 ' + s.n + ' 格'
    }).join('，')
  }

  function gridSVG(q, opts) {
    opts = opts || {}
    var N = Z().GRID_N
    var out = '<rect class="zy-grid-box" x="0" y="0" width="' + N + '" height="' + N + '"/>'
    for (var i = 1; i < N; i++) {
      out += '<path class="zy-grid-line" d="M' + i + ' 0V' + N + 'M0 ' + i + 'H' + N + '"/>'
    }
    out += '<path class="zy-solid" transform="translate(' + (q.start[0] + 0.12) + ' ' + (q.start[1] + 0.12) + ') scale(' + r(0.76 / 24) + ')" d="' + STAR_PATH + '"/>'
    q.things.forEach(function (t) {
      out += '<g class="zy-grid-thing">' + placed(t.thing, t.x + 0.5, t.y + 0.5, 0.82) + '</g>'
    })
    if (opts.path) {
      var x = q.start[0] + 0.5
      var y = q.start[1] + 0.5
      var d = 'M' + x + ' ' + y
      q.steps.forEach(function (s) {
        x += Z().DIRS[s.dir][0] * s.n
        y += Z().DIRS[s.dir][1] * s.n
        d += 'L' + x + ' ' + y
      })
      out += '<path class="zy-path" d="' + d + '"/>'
    }
    return '<svg class="zy-grid' + (opts.small ? ' zy-grid-small' : '') + '" viewBox="-0.05 -0.05 ' + (N + 0.1) + ' ' + (N + 0.1) + '" aria-hidden="true">' + out + '</svg>'
  }

  function gridItemHTML(e) {
    var q = e.q
    return '<div class="zy-item zy-grid-item"><p class="zy-q"><span class="zy-no">' + P().numLabel(e.idx) + '</span>' +
      '从<svg class="zy-ic zy-ic-solid" viewBox="0 0 24 24" aria-label="星星"><path d="' + STAR_PATH + '"/></svg>出发，' + stepsText(q.steps) + '。到了谁那里？圈出来。</p>' +
      gridSVG(q) + '</div>'
  }

  var RULES = {
    L1: '图上的小朋友背对着你，和你朝同一个方向。他的左手、右手在哪边？看清楚再勾一勾、圈一圈。',
    L2: '左边、右边都按你看纸的方向说。圈的题直接在那一排里圈，勾的题在方框里打勾，数的题把数写在方框里。',
    L3: '从星星出发，一步一步数格子走，走到的那一格里是什么，就把它圈出来。',
    L4: '这一页的小朋友面对着你。他的右手在你的哪边？可以站起来和他朝同一个方向比一比。'
  }

  function headHTML(title) {
    return '<header class="sheet-head"><div class="sheet-title">' + P().esc(title) + '</div>' + P().metaHTML() + '</header>'
  }

  function itemHTML(e, lv) {
    if (lv.kind === 'body') return bodyItemHTML(e)
    if (lv.kind === 'row') return rowItemHTML(e)
    return gridItemHTML(e)
  }

  function sheetHTML(list, opts) {
    var lv = opts.lv
    var span = list.length > 1 ? '第 ' + list[0].idx + '~' + list[list.length - 1].idx + ' 题' : '第 ' + list[0].idx + ' 题'
    return (
      '<section class="sheet sheet-zuoyou sheet-zuoyou-' + lv.kind + '">' +
      headHTML(opts.title) +
      '<p class="zy-rule">' + P().esc(RULES[lv.key]) + '</p>' +
      '<div class="zy-list zy-list-' + lv.kind + '">' + list.map(function (e) { return itemHTML(e, lv) }).join('') + '</div>' +
      '<footer class="sheet-foot">' + span + ' / 共 ' + opts.total + ' 题' + (opts.copyNo ? '　·　第 ' + opts.copyNo + ' 份' : '') + '</footer>' +
      '</section>'
    )
  }

  function ansItemHTML(e, lv) {
    var a = Z().answerOf(e.q)
    var body = a.thing ? inlineIcon(a.thing) + P().esc(Z().THINGS[a.thing]) : P().esc(a.text)
    var extra = lv.kind === 'grid' ? gridSVG(e.q, { path: true, small: true }) : ''
    return '<div class="zy-ans-item"><span class="ans-no">' + P().numLabel(e.idx) + '</span><span class="zy-ans-text">' + body + '</span>' + extra + '</div>'
  }

  function answerSheetHTML(entries, opts) {
    return (
      '<section class="sheet sheet-zuoyou-ans">' +
      '<header class="sheet-head"><div class="sheet-title">' + P().esc(opts.title + '（答案）') + '</div></header>' +
      '<div class="zy-ans-wrap zy-ans-' + opts.lv.kind + '">' + entries.map(function (e) { return ansItemHTML(e, opts.lv) }).join('') + '</div>' +
      '<footer class="sheet-foot">答案</footer>' +
      '</section>'
    )
  }

  function buildHTML(s, result) {
    var lv = Z().levelOf(s.level)
    var title = s.title || Z().titleFor(s)
    var items = result.items
    var per = result.perPage
    var html = []
    var groups = []
    for (var start = 0; start < items.length; start += per) {
      var list = []
      for (var k = start; k < Math.min(start + per, items.length); k++) list.push({ q: items[k], idx: k + 1 })
      groups.push(list)
    }
    /* 多份（最多 6 份）：按人分好，整套印完一份再印下一份；答案页只印一份 */
    for (var c = 1; c <= s.copies; c++) {
      groups.forEach(function (list) {
        html.push(sheetHTML(list, { lv: lv, title: title, total: items.length, copyNo: s.copies > 1 ? c : 0 }))
      })
    }
    if (s.answerPage && items.length) {
      html.push(answerSheetHTML(items.map(function (q, i) { return { q: q, idx: i + 1 } }), { lv: lv, title: title }))
    }
    return html.join('')
  }

  function render(container, s, result) {
    container.innerHTML = buildHTML(s, result)
    root.document.body.classList.remove('landscape')
  }

  root.SumSum = root.SumSum || {}
  root.SumSum.zuoyouRender = {
    ICONS: ICONS,
    render: render,
    buildHTML: buildHTML,
    figureSVG: figureSVG,
    onPaperLeft: onPaperLeft
  }
})(typeof window !== 'undefined' ? window : globalThis)
