/**
 * 左右练习页交互：表单 ↔ 设置对象双向同步、重新生成 / 打印。
 * 与火柴、密码一致——任何参数变化都会自动重新生成并渲染（所见即所得）。
 */
(function (root) {
  'use strict'

  var doc = root.document
  var S = root.SumSum

  function $(id) {
    return doc.getElementById(id)
  }

  var els = {
    level: $('f-level'),
    count: $('f-count'),
    copies: $('f-copies'),
    anspage: $('f-anspage'),
    title: $('f-title')
  }

  var settings = S.zuoyouSettings.load()

  var LEVEL_HINTS = {
    L1: '小朋友背对着你，和你朝同一个方向，他的左手就在你的左边。先把自己身上的左右分清。',
    L2: '一排东西，按看纸的方向说左右：从左数第几个、谁挨着谁、谁在谁的哪一边。',
    L3: '从星星出发，照着「向右走 2 格，再向上走 1 格」一格一格走。走错方向会走到别的东西上。',
    L4: '小朋友面对着你，他的右手在你的左边。要换到对方的角度想，最难，自己身上的左右分清了再练。'
  }

  function fillForm(s) {
    els.level.value = s.level
    els.count.value = s.count
    els.copies.value = String(s.copies)
    els.anspage.checked = s.answerPage
    els.title.value = s.title
  }

  function readForm() {
    return S.zuoyouSettings.sanitize({
      level: els.level.value,
      count: els.count.value,
      copies: els.copies.value,
      answerPage: els.anspage.checked,
      seed: settings.seed, // 种子不是表单项，改参数时沿用，只有「重新生成」才换
      title: els.title.value.trim()
    })
  }

  function pagesHint(s, perPage) {
    var pages = s.count * s.copies + (s.answerPage ? 1 : 0)
    var parts = ['共 ' + pages + ' 张纸', '每页 ' + perPage + ' 题']
    if (s.copies > 1) parts.push('印 ' + s.copies + ' 份')
    if (s.answerPage) parts.push('含 1 张答案页')
    return parts.join(' · ')
  }

  function refresh() {
    S.zuoyouSettings.save(settings)
    fillForm(settings)

    var result = S.zuoyou.generate(settings)
    S.zuoyouRender.render($('preview'), settings, result)
    S.shell.fit()

    $('level-hint').textContent = LEVEL_HINTS[settings.level] || ''
    $('pages-hint').textContent = pagesHint(settings, result.perPage)
    S.shell.summary([
      S.zuoyou.levelOf(settings.level).name,
      result.items.length + ' 题',
      settings.copies > 1 ? settings.copies + ' 份' : ''
    ])
  }

  function onFormChange() {
    settings = readForm()
    refresh()
  }

  Object.keys(els).forEach(function (k) {
    if (k === 'level') return
    els[k].addEventListener('change', onFormChange)
  })

  /* 换档等于换一整批题，顺手换个种子（与火柴、密码同一条规矩） */
  els.level.addEventListener('change', function () {
    settings = S.zuoyouSettings.sanitize(Object.assign({}, settings, {
      level: els.level.value,
      seed: S.zuoyouSettings.newSeed()
    }))
    refresh()
  })

  $('btn-regen').addEventListener('click', function () {
    settings = Object.assign({}, settings, { seed: S.zuoyouSettings.newSeed() })
    refresh()
  })

  $('btn-print').addEventListener('click', function () {
    root.print()
  })

  root.addEventListener('resize', S.shell.fit)
  root.addEventListener('beforeprint', S.render.refreshDates)

  refresh()

  document.documentElement.setAttribute('data-sumsum-ready', '1')
})(window)
